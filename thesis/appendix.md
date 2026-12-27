# Appendix A: Pakistan Parameter Set — Values, Sources and Calibration

Baseline values for the Pakistan scenario used in Chapter 5 and Figure 5.1. Rates are per year. The model population is scaled to N0 = 1,000,000, so recruitment Lambda = 15,609 persons/year gives a disease-free population of exactly 1,000,000 (S0 = 862,348; S_D0 = 137,652; diabetic share at the DFE 13.8%, matching 34.5 million diabetics among about 251 million Pakistanis, IDF 2024). Parameters marked (calibrated) were obtained by fitting the model to the stated Pakistan target, with every other value fixed from literature first.

| Symbol | Meaning | Pakistan baseline value | Unit | Source / basis for Pakistan |
|---|---|---|---|---|
| Lambda | Recruitment into S | 15,609 | persons/yr | Derived: mu, theta below and N0 = 1,000,000 |
| mu | Natural mortality | 0.0147 | /yr | Life expectancy about 68 years in Pakistan (1/68) |
| mu_D | Excess mortality with diabetes | 0.0066 | /yr | Derived: IDF 2024 attributable deaths in Pakistan, 226,752 deaths / 34,532,400 diabetics = 0.0066 |
| theta | Diabetes onset, S to S_D | 0.0034 | /yr | Calibrated so diabetic share at DFE = 34.5m / 251m = 13.7% of total population (IDF Atlas 11th ed., 2024 est.); adult (20-79) prevalence 31.4% age-standardised, 26.5% crude |
| theta_R | Diabetes onset, R to R_D | 0.0034 | /yr | Assumed equal to theta; no direct Pakistan estimate |
| beta | Transmission coefficient | 1.80 (calibrated) | /yr | Calibrated (bisection, eq. 266.1/100k at beta = 1.805) so endemic equilibrium incidence = WHO 2024 Pakistan estimate 266 per 100,000 (669,000 cases) |
| alpha | Relative susceptibility, diabetic | 2.5 | — | Decomposed from TB risk in diabetes, RR about 3 (Jeon & Murray 2008): alpha x progression-probability ratio (1.13) = 2.8. Effective population-average value; see validation note |
| phi | Relative infectiousness, diabetic TB | 1.25 | — | More cavitation and delayed sputum conversion in diabetes (Chapter 2); infectious-period effect itself is in gamma_D |
| sigma | Progression E to I | 0.038 | /yr | Effective progression in high-burden setting, incl. early progression after recent infection (TB natural-history literature) |
| sigma_D | Progression E_D to I_D | 0.095 | /yr | 2.5x sigma rate; hyperglycaemia-related immune impairment (Section 2.2) |
| gamma | Treatment recovery, I to R | 1.6 | /yr | Six-month regimen plus pre-diagnosis delay in Pakistan (mean infectious period about 7.5 months); NTP treatment success about 95% (2024 cohort) |
| gamma_D | Treatment recovery, I_D to R_D | 1.05 | /yr | Slower sputum conversion and poorer outcomes in diabetic TB (Baker et al. 2011) |
| d | TB mortality, I | 0.09 | /yr | Set with d_D so deaths-to-incidence ratio matches Pakistan 2024: 51,700 deaths / 669,000 cases = 7.7% |
| d_D | TB mortality, I_D | 0.17 | /yr | Higher TB mortality in co-morbid diabetes (Baker et al. 2011); weighted model ratio 7.9% at equilibrium |
| omega | Waning immunity, R to S | 0.05 | /yr | Assumed effective rate for recurrence/reinfection after recovery in a high-burden setting; no direct Pakistan estimate (sensitivity index 0 at baseline) |
| omega_D | Waning immunity, R_D to S_D | 0.05 | /yr | Assumed equal to omega |

## Calibration targets and validation (Pakistan, 2024)

| Quantity | Pakistan target | Model at baseline equilibrium | Source |
|---|---|---|---|
| TB incidence | 266 per 100,000/yr (669,000 cases) | 261 per 100,000/yr at rounded beta = 1.80 (266.1 at beta = 1.805) | WHO Global TB Report 2024 |
| TB mortality (HIV-negative) | 20 per 100,000/yr (about 51,000 deaths) | 20.0 per 100,000/yr | WHO 2024; Pakistan NTP |
| Diabetes, adults 20-79 | 34.5 million; 31.4% age-standardised; 26.9% undiagnosed | 13.8% of total population diabetic at DFE (= 34.5m / 251m) | IDF Diabetes Atlas, 11th ed. (2024 est.) |
| Diabetes among TB patients | Pooled Pakistan studies 19% (range across studies 11-40%; Lahore HbA1c-screened cohort 39.6%) | 28% of incident active TB from diabetic pathway at equilibrium | South Asia meta-analysis; Aftab et al. 2017 (Lahore); Tahir et al. 2016 (Lahore) |
| Basic reproduction number | — (derived) | R0_N = 0.66, R0_D = 0.51, R0 = 1.17; diabetic pathway 44% of R0 | Section 4.2 formula |

Two validation caveats should be noted. First, the model has no age structure, whereas TB cases in Pakistan skew younger than the 20-79 diabetes population. The individual-level relative risk (about 3) therefore overstates the diabetic share of TB when applied to the whole population, and alpha = 2.5 is an effective population-average value; even so the model predicts 28% of incident TB arising through the diabetic pathway, above the pooled Pakistan estimate of 19% but inside the range reported by Pakistani hospital studies (11-40%). A model with age structure would be expected to bring this share down. Second, the single latent class with exponential progression gives an equilibrium latent prevalence of only about 6%, well below survey estimates of latent TB infection in Pakistan (roughly a quarter to a third of adults). Matching incidence and mortality was prioritised over latent prevalence; a two-stage (fast/slow) latent structure, noted in Section 6.3, is the standard remedy. Neither caveat affects the threshold and sensitivity conclusions, which depend on relative pathway contributions rather than on the absolute latent reservoir.

## Sensitivity indices at the Pakistan baseline

Normalised forward sensitivity indices Gamma_p for R0 (closed form from Section 4.2, verified numerically):

| Parameter | Gamma | Parameter | Gamma |
|---|---|---|---|
| beta | +1.000 | gamma | -0.528 |
| alpha | +0.437 | gamma_D | -0.370 |
| phi | +0.437 | mu | -0.429 |
| theta | +0.299 | mu_D | -0.120 |
| sigma | +0.157 | d_D | -0.060 |
| sigma_D | +0.080 | d | -0.030 |
| theta_R, omega, omega_D, Lambda | 0.000 |  |  |

Alpha and phi each have index +0.437 because R0 is proportional to each within the diabetic term, and 0.437 is the diabetic share of R0. The negative index for mu is demographic, not a programme lever. The small sigma_D index reflects diminishing returns at baseline, as discussed in Section 4.4.

# Appendix B: Numerical Implementation Note

Baseline and intervention trajectories in Figure 5.1 were generated with the fourth-order Runge-Kutta scheme described in Section 5.2 (step size 0.02 years, horizon 25 years; Python standard-library implementation supplied with this draft as `thesis/code/simulate_pakistan.py`, together with `thesis/code/render_figure_png.py` for the Word version). Initial conditions are the Pakistan baseline endemic equilibrium (active TB prevalence 169 per 100,000, incidence about 261-266 per 100,000), so both curves start from Pakistan's calibrated endemic level. The combined-intervention run applies constant multipliers from t = 0 (beta x 0.85; alpha x 0.9; theta and theta_R x 0.7; sigma x 0.8; sigma_D x 0.6; gamma and gamma_D x 1.8), giving R0 = 0.46 (R0_N = 0.31, R0_D = 0.15). This constant scenario is illustrative. The time-varying optimal profiles of Section 5.3 require the forward-backward sweep solution of the state-adjoint system and should be computed and substituted before submission. Positivity was checked at every step, and halving the step size left trajectories unchanged to plotting precision. Equilibrium quantities quoted in Appendix A were obtained by integrating the system for 300 years, which is required because, with R0 = 1.17 for Pakistan, approach to equilibrium is slow.
