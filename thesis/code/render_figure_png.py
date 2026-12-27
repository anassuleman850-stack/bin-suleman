#!/usr/bin/env python3
"""Render Figure 5.1 as PNG (for the DOCX) using PIL. Same RK4 series
as figure_5_1.svg. Requires Pillow:  pip install pillow"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from simulate_pakistan import P, intervention_params, run, equilibrium

def main():
    from PIL import Image, ImageDraw, ImageFont
    y0 = equilibrium(P, years=300, h=0.05)['state']
    base, _ = run(P, y0=y0); inter, _ = run(intervention_params(), y0=y0)
    W, H, L, Rr, T, B = 1840, 1080, 180, 60, 110, 160
    ymax = max(v for _, v in base) * 1.15
    def X(t): return L + t / 25 * (W - L - Rr)
    def Y(v): return H - B - v / ymax * (H - B - T)
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    f_title = ImageFont.truetype(FB, 40); f = ImageFont.truetype(F, 28); f_ax = ImageFont.truetype(F, 30)
    img = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(img)
    title = 'Active TB prevalence (I + I_D) per 100,000, 25 years (Pakistan)'
    d.text(((W - d.textlength(title, font=f_title)) / 2, 36), title, fill='black', font=f_title)
    for i in range(6):
        x = X(i * 5)
        d.line([x, T, x, H - B], fill=(229, 231, 235), width=2)
        s = str(i * 5); d.text((x - d.textlength(s, font=f) / 2, H - B + 16), s, fill='black', font=f)
    for frac in (0, .25, .5, .75, 1.0):
        v = ymax * frac; y = Y(v); s = f'{v:.0f}'
        d.line([L, y, W - Rr, y], fill=(229, 231, 235), width=2)
        d.text((L - 14 - d.textlength(s, font=f), y - 18), s, fill='black', font=f)
    d.text(((L + W - Rr) / 2 - d.textlength('Years', font=f_ax) / 2, H - 56), 'Years', fill='black', font=f_ax)
    d.line([L, T, L, H - B], fill='black', width=2); d.line([L, H - B, W - Rr, H - B], fill='black', width=2)
    for s, c in ((base, (180, 35, 24)), (inter, (23, 92, 211))):
        pts = [(X(t), Y(v)) for t, v in s]
        d.line(pts, fill=c, width=6, joint='curve')
    for i, (s, c) in enumerate((('Baseline (no added intervention)', (180, 35, 24)),
                                ('Combined intervention scenario (constant)', (23, 92, 211)))):
        y = T + 30 + i * 52
        d.line([L + 30, y + 12, L + 105, y + 12], fill=c, width=6)
        d.text((L + 120, y), s, fill='black', font=f)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'output', 'figure_5_1.png')
    img.save(out); print('wrote', out)

if __name__ == '__main__':
    main()
