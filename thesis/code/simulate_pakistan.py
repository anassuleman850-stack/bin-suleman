#!/usr/bin/env python3
"""Pakistan-calibrated TB-diabetes model (Chapter 3 system).

Stdlib only.  Baseline parameters are the Pakistan parameter set in
Appendix A, calibrated so the endemic equilibrium reproduces the WHO
2024 Pakistan estimates: TB incidence 266 per 100,000 and TB mortality
about 20 per 100,000.  beta is the calibration parameter (see
calibrate_beta); every other value is taken from, or derived from,
published Pakistan / TB-diabetes literature as documented in Appendix A.

Outputs thesis/output/figure_5_1.svg (baseline vs illustrative constant
combined-intervention scenario) and prints R0 decomposition, sensitivity
indices and equilibrium validation quantities.
"""
import os

# --- Pakistan baseline parameters (per year), population scale N0 = 1,000,000
MU, MU_D, THETA = 0.0147, 0.0066, 0.0034
N0_TARGET = 1_000_000
LAMBDA = N0_TARGET * (MU + THETA) / (1 + THETA / (MU + MU_D))  # = 15,609 /yr

P = dict(
    Lambda=LAMBDA, mu=MU, mu_D=MU_D, theta=THETA, theta_R=THETA,
    beta=1.80, alpha=2.5, phi=1.25,
    sigma=0.038, sigma_D=0.095,
    gamma=1.6, gamma_D=1.05,
    d=0.09, d_D=0.17,
    omega=0.05, omega_D=0.05,
)
TARGET_INCIDENCE = 266.0   # per 100,000/yr, WHO Global TB Report 2024 (2024 est.)

def derivatives(y, p):
    S, SD, E, ED, I, ID, R, RD = y
    N = S + SD + E + ED + I + ID + R + RD
    lam = p['beta'] * (I + p['phi'] * ID) / N if N > 0 else 0.0
    return [
        p['Lambda'] - lam * S - p['theta'] * S - p['mu'] * S + p['omega'] * R,
        p['theta'] * S + p['theta_R'] * R - p['alpha'] * lam * SD
            - (p['mu'] + p['mu_D']) * SD + p['omega_D'] * RD,
        lam * S - (p['sigma'] + p['mu']) * E,
        p['alpha'] * lam * SD - (p['sigma_D'] + p['mu'] + p['mu_D']) * ED,
        p['sigma'] * E - (p['gamma'] + p['mu'] + p['d']) * I,
        p['sigma_D'] * ED - (p['gamma_D'] + p['mu'] + p['mu_D'] + p['d_D']) * ID,
        p['gamma'] * I - (p['omega'] + p['mu'] + p['theta_R']) * R,
        p['gamma_D'] * ID - (p['omega_D'] + p['mu'] + p['mu_D']) * RD,
    ]

def rk4_step(y, p, h):
    k1 = derivatives(y, p)
    k2 = derivatives([y[i] + h/2*k1[i] for i in range(8)], p)
    k3 = derivatives([y[i] + h/2*k2[i] for i in range(8)], p)
    k4 = derivatives([y[i] + h*k3[i] for i in range(8)], p)
    return [y[i] + h/6*(k1[i] + 2*k2[i] + 2*k3[i] + k4[i]) for i in range(8)]

def dfe(p):
    S0 = p['Lambda'] / (p['mu'] + p['theta'])
    SD0 = p['theta'] * S0 / (p['mu'] + p['mu_D'])
    return S0, SD0, S0 + SD0

def R0(p):
    S0, SD0, N0 = dfe(p)
    a1, b1 = p['sigma']+p['mu'], p['gamma']+p['mu']+p['d']
    a2, b2 = p['sigma_D']+p['mu']+p['mu_D'], p['gamma_D']+p['mu']+p['mu_D']+p['d_D']
    RN = p['beta'] * S0/N0 * p['sigma']/(a1*b1)
    RD = p['beta'] * p['phi'] * p['alpha'] * SD0/N0 * p['sigma_D']/(a2*b2)
    return RN, RD, RN+RD

def sensitivity_indices(p):
    out = {}
    for k in p:
        if p[k] == 0: continue
        h = abs(p[k]) * 1e-6
        up, dn = dict(p), dict(p); up[k] += h; dn[k] -= h
        out[k] = p[k] / R0(p)[2] * (R0(up)[2] - R0(dn)[2]) / (2*h)
    return out

def initial_state(p):
    S0, SD0, N0 = dfe(p)
    # DFE perturbed by latent/infectious seeds in both pathways
    return [S0-0.0145*N0, SD0-0.0034*N0, 0.01075*N0, 0.00322*N0,
            0.00054*N0, 0.00016*N0, 0.0, 0.0]

def run(p, years=25, h=0.02, y0=None):
    y = list(y0) if y0 is not None else initial_state(p); t = 0.0
    series = [(0.0, (y[4]+y[5])/sum(y)*100000)]
    for _ in range(int(years/h)):
        y = rk4_step(y, p, h); t += h
        assert min(y) > -1e-6, f"negativity at t={t:.2f}"
        if abs(t - round(t)) < h/2:
            series.append((round(t), (y[4]+y[5])/sum(y)*100000))
    return series, y

def equilibrium(p, years=300, h=0.1):
    y = initial_state(p)
    for _ in range(int(years/h)):
        y = rk4_step(y, p, h)
    N = sum(y)
    inc = (p['sigma']*y[2] + p['sigma_D']*y[3]) / N * 100000
    return dict(
        incidence=inc,
        deaths=(p['d']*y[4] + p['d_D']*y[5]) / N * 100000,
        active_prevalence=(y[4]+y[5]) / N * 100000,
        dm_share_incidence=p['sigma_D']*y[3] / (p['sigma']*y[2] + p['sigma_D']*y[3]) * 100,
        latent_prevalence=(y[2]+y[3]) / N * 100,
        dm_prevalence=(y[1]+y[3]+y[5]+y[7]) / N * 100,
        state=y, N=N)

def calibrate_beta(target=TARGET_INCIDENCE, lo=0.5, hi=5.0, tol=0.5):
    """Bisection on beta so equilibrium incidence matches the WHO target."""
    for _ in range(40):
        mid = (lo + hi) / 2
        p = dict(P, beta=mid)
        inc = equilibrium(p)['incidence']
        if abs(inc - target) < tol:
            return mid, inc
        if inc < target: lo = mid
        else: hi = mid
    return (lo + hi) / 2, equilibrium(dict(P, beta=(lo+hi)/2))['incidence']

def intervention_params(base=None):
    p = dict(P if base is None else base)
    q = dict(p)
    q.update(beta=p['beta']*0.85, theta=p['theta']*0.7, theta_R=p['theta_R']*0.7,
             alpha=p['alpha']*0.9, sigma=p['sigma']*0.8, sigma_D=p['sigma_D']*0.6,
             gamma=p['gamma']*1.8, gamma_D=p['gamma_D']*1.8)
    return q

def svg_chart(series_list, path):
    W, H = 920, 540; L, Rr, T, B = 90, 30, 55, 80
    ymax = max(v for s in series_list for _, v in s) * 1.15
    def X(t): return L + t/25*(W-L-Rr)
    def Y(v): return H-B - v/ymax*(H-B-T)
    colors = ['#b42318', '#175cd3']
    labels = ['Baseline (no added intervention)', 'Combined intervention scenario (constant)']
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
           f'viewBox="0 0 {W} {H}" font-family="DejaVu Sans, sans-serif">',
           '<rect width="100%" height="100%" fill="white"/>',
           f'<text x="{W/2}" y="30" text-anchor="middle" font-size="20" font-weight="bold">'
           f'Active TB prevalence (I + I_D) per 100,000, 25 years (Pakistan)</text>']
    for i in range(6):
        x = X(i*5)
        out.append(f'<line x1="{x:.0f}" y1="{T}" x2="{x:.0f}" y2="{H-B}" stroke="#e5e7eb"/>')
        out.append(f'<text x="{x:.0f}" y="{H-B+24}" text-anchor="middle" font-size="13">{i*5}</text>')
    for frac in (0, .25, .5, .75, 1.0):
        v = ymax*frac; y = Y(v)
        out.append(f'<line x1="{L}" y1="{y:.0f}" x2="{W-Rr}" y2="{y:.0f}" stroke="#e5e7eb"/>')
        out.append(f'<text x="{L-10}" y="{y+4:.0f}" text-anchor="end" font-size="13">{v:.0f}</text>')
    out.append(f'<text x="{(L+W-Rr)/2:.0f}" y="{H-18}" text-anchor="middle" font-size="15">Years</text>')
    out.append(f'<text x="24" y="{(T+H-B)/2:.0f}" text-anchor="middle" font-size="15" '
               f'transform="rotate(-90 24 {(T+H-B)/2:.0f})">Cases per 100,000 population</text>')
    for s, c in zip(series_list, colors):
        pts = ' '.join(f'{X(t):.1f},{Y(v):.1f}' for t, v in s)
        out.append(f'<polyline fill="none" stroke="{c}" stroke-width="3" points="{pts}"/>')
    for i, c in enumerate(colors):
        y = T + 18 + i*26
        out.append(f'<line x1="{L+16}" y1="{y}" x2="{L+52}" y2="{y}" stroke="{c}" stroke-width="3"/>')
        out.append(f'<text x="{L+60}" y="{y+5}" font-size="14">{labels[i]}</text>')
    out.append('</svg>')
    open(path, 'w').write('\n'.join(out))

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    outdir = os.path.join(here, '..', 'output'); os.makedirs(outdir, exist_ok=True)
    beta, inc = calibrate_beta()
    print(f"calibrated beta = {beta:.3f}  (equilibrium incidence {inc:.1f} per 100,000; target {TARGET_INCIDENCE:.0f})")
    P['beta'] = round(beta, 2)  # value reported in Appendix A; recomputed quantities below use rounded beta
    eq = equilibrium(P)
    print(f"rounded beta = {P['beta']:.2f}: incidence {eq['incidence']:.1f}/100k, "
          f"TB deaths {eq['deaths']:.1f}/100k, active prevalence {eq['active_prevalence']:.0f}/100k, "
          f"DM share of incident TB {eq['dm_share_incidence']:.1f}%, "
          f"latent prevalence {eq['latent_prevalence']:.1f}%, DM prevalence {eq['dm_prevalence']:.1f}%")
    rn, rd, r0 = R0(P)
    print(f"baseline R0_N={rn:.3f} R0_D={rd:.3f} R0={r0:.3f} diabetic share {100*rd/r0:.1f}%")
    q = intervention_params()
    rn2, rd2, r02 = R0(q)
    print(f"intervention R0_N={rn2:.3f} R0_D={rd2:.3f} R0={r02:.3f}")
    sens = sensitivity_indices(P)
    print("sensitivity:", {k: round(v, 3) for k, v in sens.items()})
    eq_state = equilibrium(P, years=300, h=0.05)['state']
    base, _ = run(P, y0=eq_state); inter, _ = run(q, y0=eq_state)
    print("baseline yearly prevalence/100k:", [round(v) for _, v in base])
    print("intervention yearly prevalence/100k:", [round(v) for _, v in inter])
    path = os.path.join(outdir, 'figure_5_1.svg')
    svg_chart([base, inter], path)
    print('wrote', path)
