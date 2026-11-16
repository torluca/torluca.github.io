#!/usr/bin/env Rscript
# Export the ProSpect (Robotham et al. 2020) template data used by the
# in-browser SED playground (sps.html).
#
#   Rscript tools/export_prospect_templates.R
#
# Writes to assets/data/sps/:
#   ssp_bc03lr.u16  BC03lr SSP spectra, log10-quantised to uint16 (little endian)
#                   order: metallicity -> age -> wavelength
#   dale.f32        Dale+14 dust emission templates (AGN fraction 0, "NormTot")
#                   resampled on the output wavelength grid, float32
#                   order: alpha_SF -> wavelength
#   meta.json       grids, quantisation constants, filter curves
suppressMessages(library(ProSpect))
suppressMessages(library(jsonlite))

outdir <- file.path("assets", "data", "sps")
dir.create(outdir, recursive = TRUE, showWarnings = FALSE)

SPARSE <- 2  # keep every 2nd BC03lr wavelength (ProSpectSED itself defaults to 5)

data(BC03lr); data(Dale_NormTot)
wsel <- seq(1, length(BC03lr$Wave), by = SPARSE)
wave <- BC03lr$Wave[wsel]

# ---- SSPs: log10 quantisation, 0 is reserved for exactly zero flux ----
allv <- unlist(lapply(BC03lr$Zspec, function(m) m[, wsel]))
lmin <- floor(log10(min(allv[allv > 0])) * 10) / 10
lmax <- ceiling(log10(max(allv)) * 10) / 10
lstep <- (lmax - lmin) / 65534
con <- file(file.path(outdir, "ssp_bc03lr.u16"), "wb")
for (iz in seq_along(BC03lr$Z)) {
  m <- BC03lr$Zspec[[iz]][, wsel]
  code <- ifelse(m > 0, 1 + round((log10(m) - lmin) / lstep), 0)
  writeBin(as.integer(as.vector(t(code))), con, size = 2, endian = "little")
}
close(con)

# ---- Output wavelength grid: stellar grid below 2.5 micron, then 0.01 dex ----
wave_out <- c(wave[wave < 2.5e4], 10^seq(log10(2.5e4), 7, by = 0.01))

# ---- Dale templates on the output grid (log-log interpolation) ----
dale <- Dale_NormTot$Aspec[[1]]   # AGN fraction = 0
con <- file(file.path(outdir, "dale.f32"), "wb")
for (ia in seq_along(Dale_NormTot$alpha_SF)) {
  y <- dale[ia, ]
  ok <- y > 0
  yi <- 10^approx(log10(Dale_NormTot$Wave[ok]), log10(y[ok]), xout = log10(wave_out))$y
  yi[is.na(yi)] <- 0
  writeBin(as.numeric(yi), con, size = 4, endian = "little")
}
close(con)

# ---- Filters ----
filt_names <- c("FUV_GALEX", "NUV_GALEX", "u_LSST", "g_LSST", "r_LSST", "i_LSST",
                "z_LSST", "y_LSST", "J_VISTA", "H_VISTA", "Ks_VISTA", "W1_WISE", "W2_WISE")
data(cenwave)
filters <- lapply(filt_names, function(n) {
  f <- getfilt(n)
  if (nrow(f) > 150) {            # thin very finely sampled curves
    xo <- seq(min(f[, 1]), max(f[, 1]), length.out = 150)
    f <- cbind(xo, approx(f[, 1], f[, 2], xout = xo)$y)
  }
  list(name = n, cenwave = cenwave$cenwave[cenwave$filter == n],
       wave = signif(f[, 1], 6), response = signif(abs(f[, 2]) / max(abs(f[, 2])), 4))
})

meta <- list(
  source = paste0("ProSpect ", packageVersion("ProSpect"), " (BC03lr, Dale_NormTot)"),
  sparse = SPARSE,
  Z = BC03lr$Z, age = BC03lr$Age, ageWeights = BC03lr$AgeWeights,
  wave = wave, waveOut = signif(wave_out, 7),
  sspLogMin = lmin, sspLogStep = lstep,
  smstar = lapply(BC03lr$Zevo, function(e) signif(e$SMstar, 5)),
  daleAlpha = Dale_NormTot$alpha_SF,
  filters = filters
)
write(toJSON(meta, auto_unbox = TRUE, digits = 10), file.path(outdir, "meta.json"))
cat("wrote", outdir, ": nZ", length(BC03lr$Z), "nAge", length(BC03lr$Age),
    "nWave", length(wave), "nWaveOut", length(wave_out), "\n")
