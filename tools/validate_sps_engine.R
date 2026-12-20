#!/usr/bin/env Rscript
# Reference SEDs from ProSpect for validating assets/js/sps-engine.js.
#   Rscript tools/validate_sps_engine.R > /tmp/prospect_reference.json
#   node tools/validate_sps_engine.js /tmp/prospect_reference.json
suppressMessages(library(ProSpect)); suppressMessages(library(jsonlite))
filt_names <- c("FUV_GALEX", "NUV_GALEX", "u_LSST", "g_LSST", "r_LSST", "i_LSST",
                "z_LSST", "y_LSST", "J_VISTA", "H_VISTA", "Ks_VISTA", "W1_WISE", "W2_WISE")
cases <- list(
  list(z = 0.1, mSFR = 10, mpeak = 5, mperiod = 2, mskew = 0.3, Zfinal = 0.02, tau_birth = 1, tau_screen = 0.3, alpha_SF_birth = 1, alpha_SF_screen = 3),
  list(z = 0.5, mSFR = 30, mpeak = 1, mperiod = 1, mskew = -0.5, Zfinal = 0.01, tau_birth = 2, tau_screen = 0.6, alpha_SF_birth = 1.5, alpha_SF_screen = 2.5),
  list(z = 0.05, mSFR = 5, mpeak = 11, mperiod = 1.5, mskew = 0, Zfinal = 0.03, tau_birth = 0.5, tau_screen = 0.05, alpha_SF_birth = 1, alpha_SF_screen = 3),
  list(z = 2, mSFR = 100, mpeak = 0.5, mperiod = 0.8, mskew = 0.5, Zfinal = 0.008, tau_birth = 1.5, tau_screen = 0.4, alpha_SF_birth = 0.8, alpha_SF_screen = 2),
  list(z = 1, mSFR = 20, mpeak = 3, mperiod = 3, mskew = 1, Zfinal = 0.004, tau_birth = 0, tau_screen = 0, alpha_SF_birth = 1, alpha_SF_screen = 3)
)
out <- lapply(cases, function(p) {
  agemax <- 13.8 - celestial::cosdistTravelTime(z = p$z, H0 = 67.8, OmegaM = 0.308, OmegaL = 1 - 0.308)
  sed <- ProSpectSED(massfunc = massfunc_snorm_trunc, mSFR = p$mSFR, mpeak = p$mpeak,
    mperiod = p$mperiod, mskew = p$mskew, magemax = agemax,
    Z = Zfunc_massmap_lin, Zstart = 1e-4, Zfinal = p$Zfinal,
    z = p$z, tau_birth = p$tau_birth, tau_screen = p$tau_screen,
    alpha_SF_birth = p$alpha_SF_birth, alpha_SF_screen = p$alpha_SF_screen,
    sparse = 2, filters = filt_names, unimax = 13.8e9, H0 = 67.8, OmegaM = 0.308)
  list(params = p, magemax = agemax,
    restWave = sed$Stars$wave_lum, lumAtten = sed$Stars$lum_atten,
    masstot = sed$Stars$masstot, lumtotBirth = sed$Stars$lumtot_birth,
    lumtotScreen = sed$Stars$lumtot_screen, SFRburst = sed$Stars$SFRburst,
    finalWave = sed$FinalFlux$wave, finalFlux = sed$FinalFlux$flux,
    photom = as.numeric(sed$Photom))
})
cat(toJSON(out, auto_unbox = TRUE, digits = 12))
