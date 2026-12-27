# Appendix A: Parameter Values and Sensitivity Indices

The table below lists the baseline parameter values used for the simulations in Chapter 5 and Figure 5.1. Values are literature-calibrated for a representative high-burden setting (see Section 5.1); they are illustrative and should be replaced with setting-specific estimates, agreed with supervisors, before any country-specific use. Rates are per year. Recruitment Lambda is in persons per year for a population of roughly 93,000 at the disease-free equilibrium.

| Symbol | Meaning | Baseline value | Basis |
|---|---|---|---|
| Lambda | Recruitment into S | 1500 /yr | Chosen so N0 is about 93,000 with mu below |
| mu | Natural mortality | 0.015 /yr | Life expectancy about 65 years |
| mu_D | Excess mortality with diabetes | 0.006 /yr | Diabetes mortality studies, IDF |
| theta | Diabetes onset, S to S_D | 0.005 /yr | Calibrated to adult diabetes prevalence (IDF) |
| theta_R | Diabetes onset, R to R_D | 0.005 /yr | Assumed equal to theta |
| beta | Transmission coefficient | 2.8 /yr | Calibrated with progression rates to endemic TB range (WHO), giving R0 = 1.80 |
| alpha | Relative susceptibility, diabetic | 1.5 | Relative risk of TB in diabetes (Jeon and Murray 2008) |
| phi | Relative infectiousness, diabetic TB | 1.2 | Longer infectious period and delayed sputum conversion |
| sigma | Progression E to I | 0.05 /yr | TB natural-history literature |
| sigma_D | Progression E_D to I_D | 0.12 /yr | Faster progression in diabetes (Chapter 2) |
| gamma | Treatment recovery, I to R | 1.5 /yr | Standard regimen duration under programme conditions |
| gamma_D | Treatment recovery, I_D to R_D | 1.0 /yr | Slower conversion and poorer outcomes in diabetes |
| d | TB mortality, I | 0.08 /yr | WHO TB mortality in treated/untreated mix |
| d_D | TB mortality, I_D | 0.15 /yr | Higher mortality in co-morbid TB |
| omega | Waning immunity, R to S | 0.05 /yr | Assumed; small sensitivity at baseline |
| omega_D | Waning immunity, R_D to S_D | 0.05 /yr | Assumed; small sensitivity at baseline |

At these values the disease-free equilibrium is S0 = 75,000 and S_D0 = 17,857 (N0 = 92,857), so about 19% of the disease-free population lives with diabetes. The next-generation calculation of Section 4.2 gives R0_N = 1.09, R0_D = 0.70 and R0 = 1.80, with the diabetic pathway contributing 39% of R0.

Normalised forward sensitivity indices Gamma_p for R0 at baseline (computed from the closed-form expression in Section 4.2; verified numerically):

| Parameter | Gamma | Parameter | Gamma |
|---|---|---|---|
| beta | +1.000 | gamma | -0.571 |
| alpha | +0.392 | gamma_D | -0.335 |
| phi | +0.392 | mu | -0.336 |
| theta | +0.200 | mu_D | -0.076 |
| sigma | +0.140 | d_D | -0.050 |
| sigma_D | +0.058 | d | -0.030 |
| theta_R, omega, omega_D | 0.000 | Lambda | 0.000 |

Note that alpha and phi each have index +0.392 because R0 is proportional to each within the diabetic term, and 0.392 is the diabetic share of R0. The negative index for mu is a demographic effect (faster turnover shrinks both susceptible pools), not a programme lever. The small index for sigma_D reflects diminishing returns at baseline, as discussed in Section 4.4.

# Appendix B: Numerical Implementation Note

Baseline and intervention trajectories in Figure 5.1 were generated with the fourth-order Runge-Kutta scheme described in Section 5.2 (step size 0.02 years, horizon 25 years, Python standard library implementation supplied with this draft as `thesis/code/simulate_baseline.py`). Initial conditions are the disease-free equilibrium perturbed by latent and infectious seeds in both pathways (E = 1000, E_D = 300, I = 50, I_D = 15). The combined-intervention run applies constant multipliers from t = 0 (beta x 0.85; alpha x 0.9; theta and theta_R x 0.7; sigma x 0.8; sigma_D x 0.6; gamma and gamma_D x 1.8), giving R0 = 0.75. This constant scenario is illustrative. The time-varying optimal profiles of Section 5.3 require the forward-backward sweep solution of the state-adjoint system and should be computed and substituted before submission, with the student's own calibrated parameters. Positivity was checked at every step (no compartment fell below zero), and halving the step size left trajectories unchanged to plotting precision.
