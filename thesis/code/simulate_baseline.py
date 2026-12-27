#!/usr/bin/env python3
"""RK4 simulation of the TB-diabetes model in Chapter 3.

Stdlib only (no numpy needed).  Produces:
  thesis/output/figure_5_1.svg   baseline vs illustrative combined intervention
  prints R0 decomposition and endemic prevalence for both scenarios.

Baseline parameters are the literature-calibrated values in Appendix A.
The 'intervention' run is an ILLUSTRATIVE constant combined scenario
(intensified treatment + preventive therapy + better glycaemic control
switched on from t=0).  It is not the time-varying Pontryagin-optimal
profile of Section 5.3; that profile must be computed with the
forward-backward sweep described there before submission.
"""
import math, os

# --- baseline parameters (per year) : Appendix A ---
P = dict(
    Lambda=1500.0, mu=0.015, mu_D=0.006, theta=0.005, theta_R=0.005,
    beta=2.8, alpha=1.5, phi=1.2,
    sigma=0.05, sigma_D=0.12,
    gamma=1.5, gamma_D=1.0,
    d=0.08, d_D=0.15,
    omega=0.05, omega_D=0.05,
)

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

def run(p, years=25, h=0.02):
    S0 = p['Lambda'] / (p['mu'] + p['theta'])
    SD0 = p['theta'] * S0 / (p['mu'] + p['mu_D'])
    # start at DFE perturbed by infectious individuals in both pathways
    y = [S0-1370, SD0-330, 1000, 300, 50, 15, 0.0, 0.0]
    series = [(0.0, (y[4]+y[5])/sum(y)*100000)]
    steps_per_year = int(round(1/h)); t = 0.0
    for yr in range(years):
        for _ in range(steps_per_year):
            y = rk4_step(y, p, h); t += h
            assert min(y) > -1e-6, f"negativity at t={t:.2f}: {y}"
        series.append((t, (y[4]+y[5])/sum(y)*100000))
    return series, y

def R0(p):
    S0 = p['Lambda'] / (p['mu'] + p['theta'])
    SD0 = p['theta'] * S0 / (p['mu'] + p['mu_D']); N0 = S0 + SD0
    a1, b1 = p['sigma']+p['mu'], p['gamma']+p['mu']+p['d']
    a2, b2 = p['sigma_D']+p['mu']+p['mu_D'], p['gamma_D']+p['mu']+p['mu_D']+p['d_D']
    RN = p['beta'] * S0/N0 * p['sigma']/(a1*b1)
    RD = p['beta'] * p['phi'] * p['alpha'] * SD0/N0 * p['sigma_D']/(a2*b2)
    return RN, RD, RN+RD

def intervention_params():
    q = dict(P)
    # combined constant scenario: treatment intensified, preventive therapy
    # lowers progression, glycaemic programme lowers onset/susceptibility
    q.update(beta=P['beta']*0.85, theta=P['theta']*0.7, theta_R=P['theta_R']*0.7,
             alpha=P['alpha']*0.9, sigma=P['sigma']*0.8, sigma_D=P['sigma_D']*0.6,
             gamma=P['gamma']*1.8, gamma_D=P['gamma_D']*1.8)
    return q

def svg_chart(series_list, path):
    W, H = 920, 540; L, Rr, T, B = 90, 30, 55, 80
    ymax = max(v for s in series_list for _, v in s) * 1.15
    def X(t): return L + t/25*(W-L-Rr)
    def Y(v): return H-B - v/ymax*(H-B-T)
    colors = ['#b42318', '#175cd3']; labels = ['Baseline (no added intervention)',
                                              'Combined intervention scenario (constant)']
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
           f'viewBox="0 0 {W} {H}" font-family="DejaVu Sans, sans-serif">',
           '<rect width="100%" height="100%" fill="white"/>',
           f'<text x="{W/2}" y="30" text-anchor="middle" font-size="20" font-weight="bold">'
           f'Active TB prevalence (I + I_D) per 100,000, 25 years</text>']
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
    for name, p in [('baseline', P), ('intervention', intervention_params())]:
        rn, rd, r0 = R0(p)
        print(f"{name:14s} R0_N={rn:.3f}  R0_D={rd:.3f}  R0={r0:.3f}  "
              f"diabetic share of R0 = {100*rd/r0:.1f}%")
    base, yb = run(P); inter, yi = run(intervention_params())
    for name, s in [('baseline', base), ('intervention', inter)]:
        prev = [v for _, v in s]
        print(f"{name:14s} prevalence/100k: start={prev[0]:.0f}  peak={max(prev):.0f}  "
              f"year25={prev[-1]:.0f}")
    path = os.path.join(outdir, 'figure_5_1.svg')
    svg_chart([base, inter], path)
    print('wrote', path)
