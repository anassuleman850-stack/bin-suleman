#!/usr/bin/env python3
"""Build PDFs with ReportLab:
  1) output/Pakistan_Parameter_Set_TB-DM.pdf  (standalone parameter-set document)
  2) output/TB-DM_Thesis_Pakistan.pdf         (full thesis, Pakistan calibration)

Requires: pip install reportlab pillow
Run from repo root:  python3 thesis/tools/build_pdfs.py
"""
import os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'code'))
from simulate_pakistan import P, R0, dfe, sensitivity_indices, equilibrium, intervention_params

from xml.sax.saxutils import escape
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph,
                                Spacer, Table, TableStyle, Image, PageBreak, Preformatted)

FD = '/usr/share/fonts/truetype/dejavu'
pdfmetrics.registerFont(TTFont('Serif', f'{FD}/DejaVuSerif.ttf'))
pdfmetrics.registerFont(TTFont('Serif-Bold', f'{FD}/DejaVuSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Sans', f'{FD}/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('Sans-Bold', f'{FD}/DejaVuSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Mono', f'{FD}/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('Mono-Bold', f'{FD}/DejaVuSansMono-Bold.ttf'))
pdfmetrics.registerFontFamily('Serif', normal='Serif', bold='Serif-Bold',
                              italic='Serif', boldItalic='Serif-Bold')
pdfmetrics.registerFontFamily('Sans', normal='Sans', bold='Sans-Bold',
                              italic='Sans', boldItalic='Sans-Bold')

NAVY = colors.HexColor('#1F3A5F'); LIGHT = colors.HexColor('#EAF0F7')
GREYBG = colors.HexColor('#F3F4F6'); RULE = colors.HexColor('#C9D4E3')

def st(name, **kw):
    base = dict(name=name, fontName='Serif', fontSize=10.5, leading=15,
                alignment=TA_JUSTIFY, spaceAfter=6)
    base.update(kw); return ParagraphStyle(**base)

BODY = st('Body')
BODY_SM = st('BodySm', fontSize=9.5, leading=13.5)
# Thesis manuscript style: 12pt double-spaced (standard thesis format)
BODY_T = st('BodyT', fontSize=12, leading=24, spaceAfter=0)
H1 = st('H1', fontName='Sans-Bold', fontSize=16, leading=20, textColor=NAVY,
        alignment=0, spaceBefore=10, spaceAfter=8)
H2 = st('H2', fontName='Sans-Bold', fontSize=13, leading=17, textColor=NAVY,
        alignment=0, spaceBefore=12, spaceAfter=6)
H3 = st('H3', fontName='Sans-Bold', fontSize=11.5, leading=15, textColor=NAVY,
        alignment=0, spaceBefore=10, spaceAfter=5)
TITLE = st('Title', fontName='Sans-Bold', fontSize=21, leading=26, textColor=NAVY,
           alignment=TA_CENTER, spaceAfter=8)
SUBT = st('Subt', fontName='Sans', fontSize=12, leading=16, alignment=TA_CENTER,
          textColor=colors.HexColor('#475467'), spaceAfter=10)
CAP = st('Cap', fontSize=9, leading=12.5, alignment=TA_JUSTIFY, spaceBefore=4, spaceAfter=10)
CELL = st('Cell', fontSize=8.3, leading=10.8, spaceAfter=0, alignment=0)
CELLB = st('CellB', fontName='Sans-Bold', fontSize=8.3, leading=10.8, textColor=colors.white, spaceAfter=0, alignment=0)
REF = st('Ref', fontSize=9.3, leading=13, leftIndent=10, firstLineIndent=-10, spaceAfter=4)
MONO = st('MonoS', fontName='Mono', fontSize=8.2, leading=10.5, alignment=0, spaceAfter=0)

def inline(s):
    # hard-coded ReportLab tags in the parameter document (<b>, <i>, <sub>,
    # <sup>) must survive escaping; markdown emphasis is handled below.
    s = s.strip().replace('&nbsp;', ' ').replace('\u00a0', ' ').replace('&amp;', '&')
    s = escape(s)
    s = s.replace('&amp;nbsp;', ' ')
    for tag in ('b', 'i', 'sub', 'sup'):
        s = s.replace(f'&lt;{tag}&gt;', f'<{tag}>').replace(f'&lt;/{tag}&gt;', f'</{tag}>')
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\*(.+?)\*', r'<i>\1</i>', s)
    s = re.sub(r'`([^`]+)`', r'<font face="Mono" size="8">\1</font>', s)
    s = re.sub(r'\[([^\]]+)\]\(.*?\)', r'\1', s)
    return s

def P_(s, style=BODY): return Paragraph(inline(s), style)

def make_table(rows, widths, header=True, fontsize=None):
    data = []
    for i, row in enumerate(rows):
        cs = CELLB if (header and i == 0) else CELL
        data.append([Paragraph(inline(str(c)), cs) for c in row])
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    style = [('GRID', (0, 0), (-1, -1), 0.4, RULE),
             ('VALIGN', (0, 0), (-1, -1), 'TOP'),
             ('LEFTPADDING', (0, 0), (-1, -1), 4), ('RIGHTPADDING', (0, 0), (-1, -1), 4),
             ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3)]
    if header:
        style.append(('BACKGROUND', (0, 0), (-1, 0), NAVY))
    for r in range(1 if header else 0, len(rows)):
        if r % 2 == 0:
            style.append(('BACKGROUND', (0, r), (-1, r), LIGHT))
    t.setStyle(TableStyle(style))
    return t

def doc_with_footer(path, footer_text, margin_mm=15):
    m = margin_mm * mm
    doc = BaseDocTemplate(path, pagesize=A4, leftMargin=m, rightMargin=m,
                          topMargin=m, bottomMargin=m,
                          title=footer_text, author='TB-Diabetes thesis')
    def on_page(canv, d):
        canv.saveState()
        canv.setStrokeColor(RULE); canv.setLineWidth(0.6)
        canv.line(m, 12*mm, A4[0]-m, 12*mm)
        canv.setFont('Sans', 8); canv.setFillColor(colors.HexColor('#475467'))
        canv.drawString(m, 8*mm, footer_text)
        canv.drawRightString(A4[0]-m, 8*mm, f'Page {canv.getPageNumber()}')
        canv.restoreState()
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')
    doc.addPageTemplates([PageTemplate(id='all', frames=[frame], onPage=on_page)])
    return doc

# ---------------------------------------------------------------- parameter PDF
def build_parameter_pdf(outpath):
    eq = equilibrium(P, years=300, h=0.05)
    rn, rd, r0 = R0(P); q = intervention_params(); rn2, rd2, r02 = R0(q)
    S0, SD0, N0 = dfe(P); sens = sensitivity_indices(P)
    sens_sorted = sorted(((k, v) for k, v in sens.items() if k != 'Lambda'),
                         key=lambda kv: -abs(kv[1]))
    W = 180*mm
    story = []
    story.append(Spacer(1, 16*mm))
    story.append(Paragraph('Pakistan Parameter Set', TITLE))
    story.append(Paragraph('Tuberculosis–Diabetes Co-Morbidity Compartmental Model', SUBT))
    story.append(Paragraph('Pakistan-calibrated values, sources, calibration targets and validation<br/>'
                           'Companion document to Chapters 3–5 and Appendix A of the thesis<br/>'
                           '<i>Analysis of Tuberculosis–Diabetes Co-Morbidity Using Compartmental Models</i>', SUBT))
    story.append(Spacer(1, 6*mm))
    key_rows = [
        ['Derived quantity', 'Pakistan baseline value'],
        ['Basic reproduction number R<sub>0</sub>', f'{r0:.2f} &nbsp;(non-diabetic pathway {rn:.2f} + diabetic pathway {rd:.2f}; diabetic share {100*rd/r0:.0f}%)'],
        ['Disease-free equilibrium (model scale 1,000,000)', f'S<sub>0</sub> = {S0:,.0f}; &nbsp;S<sub>D</sub><sup>0</sup> = {SD0:,.0f}; &nbsp;diabetic share {100*SD0/N0:.1f}% of total population'],
        ['Endemic equilibrium at baseline', f'incidence {eq["incidence"]:.0f}/100,000/yr; TB deaths {eq["deaths"]:.1f}/100,000/yr; active TB prevalence {eq["active_prevalence"]:.0f}/100,000'],
        ['Combined-intervention scenario R<sub>0</sub>', f'{r02:.2f} &nbsp;(below threshold 1; see Section 5)'],
    ]
    story.append(make_table(key_rows, [62*mm, 118*mm]))
    story.append(Spacer(1, 5*mm))

    story.append(Paragraph('1 &nbsp; Purpose and how to use this set', H1))
    story.append(P_('This document gives a single, ready-to-use parameter set for the eight-compartment '
                    'TB–diabetes model in Chapter 3 (susceptible, latently infected, infectious and recovered '
                    'people, each split by diabetes status), calibrated to Pakistan. Every value is either taken '
                    'from a published Pakistan or TB–diabetes source, derived arithmetically from such a source, '
                    'assumed with a stated range where no Pakistan estimate exists, or calibrated to a stated '
                    'WHO target. The table in Section 3 can be copied directly into model code or a thesis '
                    'appendix. Sections 2 and 4 record what the values were calibrated to and how well the '
                    'model reproduces Pakistan\'s published TB and diabetes figures, so that a reader can judge '
                    'the calibration instead of having to trust it.'))
    story.append(P_('Rates are per year. The population is scaled to 1,000,000 so that all counts in the thesis '
                    'simulations and Figure 5.1 refer to that scale; prevalence and incidence per 100,000 are '
                    'scale-free. To recalibrate for a province (for example Punjab), replace the incidence and '
                    'diabetes targets in Section 2 with provincial estimates, re-solve theta from the diabetic '
                    'share and beta by bisection on equilibrium incidence (code: <i>thesis/code/simulate_pakistan.py</i>, '
                    'function <i>calibrate_beta</i>), and recompute R<sub>0</sub> and the sensitivity indices from the '
                    'closed-form expressions in Section 4.'))

    story.append(Paragraph('2 &nbsp; Pakistan calibration targets', H1))
    trows = [
        ['Target quantity', 'Pakistan value used', 'Source'],
        ['TB incidence', '266 per 100,000/yr; about 669,000 cases/yr', 'WHO Global TB Report (2024 estimates), Pakistan'],
        ['TB mortality (HIV-negative)', '20 per 100,000/yr; about 51,000–51,700 deaths/yr', 'WHO (2024 estimates); Pakistan National TB Programme'],
        ['TB notifications / treatment success', 'about 497,700 notified (missing cases about 26%); treatment success about 95% (2024 cohort)', 'Pakistan NTP, cited in national TB guidelines (2024)'],
        ['Diabetes, adults 20–79', '34.5 million people; 31.4% age-standardised prevalence; 26.9% undiagnosed', 'IDF Diabetes Atlas, 11th edition (2024 estimates)'],
        ['Diabetes, crude adult prevalence', '26.5% of adults 20–79 (34.5m / 130.4m); 13.7% of total population (34.5m / about 251m)', 'IDF Atlas 11th ed. derived quantities'],
        ['Diabetes-attributable deaths', '226,752 deaths/yr (20–79)', 'IDF Diabetes Atlas, 11th edition'],
        ['Diabetes among TB patients', 'pooled Pakistan estimate 19%; study range 11–40% (Lahore HbA1c cohort 39.6%)', 'South Asia systematic review; Aftab et al. 2017; Tahir et al. 2016'],
        ['Life expectancy', 'about 68 years', 'Pakistan demographic estimates (mu = 1/68)'],
        ['TB risk in diabetes (relative)', 'about 3-fold risk of active TB', 'Jeon &amp; Murray 2008; Baker et al. 2011'],
    ]
    story.append(make_table(trows, [42*mm, 62*mm, 76*mm]))

    story.append(Paragraph('3 &nbsp; Parameter set (Pakistan baseline)', H1))
    def fv(v):
        return f'{v:,.0f}' if v >= 1000 else (f'{v:g}' if v >= 0.01 or v == 0 else f'{v:g}')
    prows = [
        ['Symbol', 'Meaning', 'Value', 'Unit', 'Source / basis'],
        ['Lambda', 'Recruitment into S', fv(P['Lambda']), 'persons/yr', 'Derived: mu, theta and N<sub>0</sub> = 1,000,000'],
        ['mu', 'Natural mortality', fv(P['mu']), '/yr', 'Life expectancy about 68 years in Pakistan'],
        ['mu_D', 'Excess mortality with diabetes', fv(P['mu_D']), '/yr', 'Derived: IDF attributable deaths 226,752 / 34,532,400 diabetics'],
        ['theta', 'Diabetes onset S to S_D', fv(P['theta']), '/yr', 'Calibrated: diabetic share at DFE = 13.7% of total population (IDF 2024)'],
        ['theta_R', 'Diabetes onset R to R_D', fv(P['theta_R']), '/yr', 'Assumed equal to theta (no direct Pakistan estimate)'],
        ['beta', 'Transmission coefficient', '1.80', '/yr', '<b>Calibrated</b> so equilibrium incidence = 266/100,000 (WHO 2024); unrounded 1.805'],
        ['alpha', 'Relative susceptibility (diabetic)', fv(P['alpha']), '—', 'Decomposed from RR ≈ 3 for active TB in diabetes: alpha × progression-probability ratio 1.13 ≈ 2.8 (Jeon &amp; Murray)'],
        ['phi', 'Relative infectiousness (diabetic TB)', fv(P['phi']), '—', 'Greater cavitation / delayed sputum conversion in diabetes'],
        ['sigma', 'Progression E to I', fv(P['sigma']), '/yr', 'Effective progression incl. early progression after recent infection (high-burden literature)'],
        ['sigma_D', 'Progression E_D to I_D', fv(P['sigma_D']), '/yr', '2.5 × sigma; hyperglycaemia-related immune impairment'],
        ['gamma', 'Treatment recovery I to R', fv(P['gamma']), '/yr', '6-month regimen + diagnostic delay (mean infectious period ≈ 7.5 months); NTP success ≈ 95%'],
        ['gamma_D', 'Treatment recovery I_D to R_D', fv(P['gamma_D']), '/yr', 'Slower sputum conversion, poorer outcomes in diabetic TB (Baker 2011)'],
        ['d', 'TB mortality, I', fv(P['d']), '/yr', 'Set with d_D for Pakistan deaths-to-incidence ratio 51,700/669,000 = 7.7%'],
        ['d_D', 'TB mortality, I_D', fv(P['d_D']), '/yr', 'Higher TB mortality in co-morbid diabetes (Baker 2011)'],
        ['omega', 'Waning immunity R to S', fv(P['omega']), '/yr', 'Assumed (recurrence/reinfection); sensitivity index 0 at baseline'],
        ['omega_D', 'Waning immunity R_D to S_D', fv(P['omega_D']), '/yr', 'Assumed equal to omega'],
    ]
    story.append(make_table(prows, [17*mm, 42*mm, 16*mm, 16*mm, 89*mm]))
    story.append(P_('Suggested uncertainty ranges for sensitivity work: alpha 1.5–3.0, phi 1.0–1.5, '
                    'theta ±50%, sigma_D/sigma ratio 2–3, gamma_D 0.8–1.3, beta recalibrated to incidence '
                    'within each sampled set so that range reflects structural rather than calibration uncertainty.', BODY_SM))

    story.append(Paragraph('4 &nbsp; Derived quantities and validation', H1))
    story.append(Paragraph('4.1 &nbsp; Reproduction number and equilibrium', H2))
    story.append(P_(f'With a<sub>1</sub> = sigma + mu, b<sub>1</sub> = gamma + mu + d, a<sub>2</sub> = sigma_D + mu + mu_D and '
                    f'b<sub>2</sub> = gamma_D + mu + mu_D + d_D (Section 4.2 of the thesis), R<sub>0</sub> = R<sub>0</sub><sup>N</sup> + R<sub>0</sub><sup>D</sup> '
                    f'= <b>{r0:.2f}</b> at the Pakistan baseline, split {rn:.2f} (non-diabetic pathway) + {rd:.2f} (diabetic pathway). '
                    f'The diabetic pathway therefore contributes {100*rd/r0:.0f}% of transmission potential, through the '
                    f'combined effects of alpha = {P["alpha"]:g}, phi = {P["phi"]:g}, faster progression (sigma_D = {P["sigma_D"]:g} vs '
                    f'sigma = {P["sigma"]:g}) and slower recovery (gamma_D = {P["gamma_D"]:g} vs gamma = {P["gamma"]:g}), partly offset by '
                    f'higher mortality in the diabetic classes.'))
    vrows = [
        ['Quantity (equilibrium)', 'Pakistan target', 'Model (Pakistan baseline)', 'Assessment'],
        ['TB incidence /100,000/yr', '266', f'{eq["incidence"]:.0f}', 'calibrated (261 at rounded beta; 266 at beta = 1.805)'],
        ['TB deaths /100,000/yr', '20', f'{eq["deaths"]:.1f}', 'matches without further tuning'],
        ['Active TB prevalence /100,000', '— (survey-based estimates higher)', f'{eq["active_prevalence"]:.0f}', 'infectious prevalence; see caveat 2'],
        ['Diabetes share of incident TB', 'pooled 19%; range 11–40%', f'{eq["dm_share_incidence"]:.0f}%', 'inside Pakistan study range; see caveat 1'],
        ['Diabetes prevalence, total pop.', '13.7% (34.5m / 251m)', f'{eq["dm_prevalence"]:.1f}% at endemic eq.', '13.8% at DFE by construction'],
        ['Latent TB prevalence', 'roughly 25–35% (adults)', f'{eq["latent_prevalence"]:.1f}%', 'underestimated; see caveat 2'],
    ]
    story.append(make_table(vrows, [48*mm, 44*mm, 44*mm, 44*mm]))

    story.append(Paragraph('4.2 &nbsp; Sensitivity indices for R<sub>0</sub>', H2))
    story.append(P_('Normalised forward sensitivity indices (Chitnis et al. 2008) at the Pakistan baseline, '
                    'from the closed-form R<sub>0</sub> expression and verified numerically. A value of +0.44 means a '
                    '1% increase in that parameter raises R<sub>0</sub> by about 0.44%.'))
    srows = [['Parameter', 'Gamma', 'Parameter', 'Gamma']]
    evens = sens_sorted[0::2]; odds = sens_sorted[1::2]
    for i in range(max(len(evens), len(odds))):
        row = []
        for part in (evens, odds):
            if i < len(part): row += [part[i][0], f'{part[i][1]:+.3f}']
            else: row += ['', '']
        srows.append(row)
    story.append(make_table(srows, [45*mm, 45*mm, 45*mm, 45*mm]))
    story.append(P_('Reading: transmission (beta, +1.00) and treatment rates (gamma −0.53, gamma_D −0.37) dominate; '
                    'alpha and phi (+0.44 each, equal to the diabetic share of R<sub>0</sub>) and diabetes onset theta '
                    '(+0.30) follow. The negative mu index (−0.43) is demographic, not a lever. Progression '
                    'sigma_D (+0.08) is small <i>at the margin</i> because most latent diabetic infections already '
                    'progress eventually at baseline rates; it remains large in absolute terms. Full interpretation: thesis Section 4.4.', BODY_SM))

    story.append(Paragraph('5 &nbsp; Intervention scenario used in Figure 5.1', H1))
    story.append(P_('Figure 5.1 of the thesis compares the baseline equilibrium with a constant combined-intervention '
                    'scenario (multipliers applied from t = 0, R<sub>0</sub> = '
                    f'{r02:.2f}). It is illustrative: the time-varying Pontryagin-optimal profiles of thesis Section 5.3 '
                    'must still be computed by forward–backward sweep for submission.'))
    irows = [
        ['Lever (thesis Section 5.3)', 'Parameters affected', 'Multiplier', 'Rationale'],
        ['Treatment intensification & adherence (u<sub>1</sub>)', 'gamma, gamma_D', '× 1.8', 'shorter infectious period, better completion incl. diabetic patients'],
        ['Joint screening & preventive therapy (u<sub>2</sub>)', 'sigma, sigma_D', '× 0.8, × 0.6', 'preventive therapy for latent infection, diabetics prioritised'],
        ['Glycaemic control (u<sub>3</sub>)', 'theta, theta_R, alpha', '× 0.7, × 0.7, × 0.9', 'slower diabetes onset; moderated susceptibility'],
        ['Earlier diagnosis (transmission)', 'beta', '× 0.85', 'reduced community infectious time'],
    ]
    story.append(make_table(irows, [52*mm, 42*mm, 30*mm, 56*mm]))
    png = os.path.join(os.path.dirname(outpath), 'figure_5_1.png')
    if os.path.exists(png):
        from PIL import Image as PILImage
        iw, ih = PILImage.open(png).size
        story.append(Spacer(1, 3*mm))
        story.append(Image(png, width=172*mm, height=172*mm*ih/iw))
        story.append(Paragraph('<b>Figure 5.1 (Pakistan).</b> Active TB prevalence (I + I_D) per 100,000 over 25 years '
                               'from the calibrated endemic equilibrium (169/100,000; incidence about 261–266/100,000/yr): '
                               'baseline (red, R<sub>0</sub> = '
                               f'{r0:.2f}) vs illustrative constant combined intervention (blue, R<sub>0</sub> = {r02:.2f}). '
                               'The first-year fall under intervention reflects faster treatment exit of prevalent cases.', CAP))

    story.append(Paragraph('6 &nbsp; Limitations — read before citing numbers', H1))
    story.append(P_('<b>1. No age structure.</b> TB cases in Pakistan skew younger than the diabetic population, so applying '
                    'an individual-level relative risk of about 3 at whole-population level overstates the diabetic share '
                    'of TB (model 28% vs pooled Pakistan estimate 19%, though inside the 11–40% study range). Alpha here '
                    'is therefore an effective population-average value.'))
    story.append(P_('<b>2. Single latent class.</b> Exponential progression understates the latent reservoir (model about 6% vs '
                    'roughly a quarter to a third of adults in surveys). Incidence, mortality and R<sub>0</sub> decomposition were '
                    'prioritised; a fast/slow two-stage latent structure is the standard extension (thesis Section 6.3).'))
    story.append(P_('<b>3. National, not provincial.</b> Values are Pakistan-national. Punjab, Sindh, Khyber Pakhtunkhwa and '
                    'Balochistan differ in TB notifications and diabetes prevalence; recalibrate per Section 1 before '
                    'provincial use. HIV and drug-resistant TB are not represented (WHO 2024 estimates for Pakistan '
                    'include about 14,000 MDR/RR-TB cases).'))
    story.append(P_('<b>4. Near-threshold R<sub>0</sub>.</b> R<sub>0</sub> = '
                    f'{r0:.2f} is modest for a high-burden country because treatment already removes most infectiousness '
                    'within months in this model. The policy content is the decomposition (44% via the diabetic pathway) '
                    'and the ranking of levers, not elimination timing, which is slow and latent-driven.'))

    story.append(Paragraph('References', H1))
    refs = [
        'World Health Organization (2025). <i>Global Tuberculosis Report 2025</i> (2024 estimates): Pakistan incidence 266 per 100,000, about 669,000 cases; TB deaths about 51,700. Geneva: WHO. Country profile: who.int — Global TB Report.',
        'National TB Programme, Pakistan (2024). National TB estimates and treatment outcomes (notifications about 497,700; treatment success about 95%), via national TB guidelines, Pakistan Chest Society.',
        'International Diabetes Federation (2025). <i>IDF Diabetes Atlas, 11th edition</i> (2024 estimates): Pakistan — 34.5 million adults (20–79) with diabetes, 31.4% age-standardised prevalence, 26.9% undiagnosed, 226,752 attributable deaths. diabetesatlas.org/data-by-location/country/pakistan',
        'Basit A, Fawwad A, Qureshi H, Shera AS, et al. (2018). Prevalence of diabetes, prediabetes and associated risk factors: National Diabetes Survey of Pakistan (NDSP 2016–2017). <i>BMJ Open</i> 8:e020961.',
        'Jeon CY, Murray MB (2008). Diabetes mellitus increases the risk of active tuberculosis: a systematic review of 13 observational studies. <i>PLoS Medicine</i> 5(7):e152.',
        'Baker MA, Harries AD, Jeon CY, et al. (2011). The impact of diabetes on tuberculosis treatment outcomes: a systematic review. <i>BMC Medicine</i> 9:81.',
        'Aftab H, Ambreen A, Jamil M, et al. (2017). High prevalence of diabetes and anthropometric heterogeneity among tuberculosis patients in Pakistan. <i>Tropical Medicine &amp; International Health</i> 22:465–473 (Lahore; diabetes in 39.6% with HbA1c screening).',
        'Tahir Z, Ahmad M-U-D, Akhtar AM, et al. (2016). Diabetes mellitus among tuberculosis patients: a cross sectional study from Pakistan. <i>African Health Sciences</i> 16(3):671–676 (Lahore; 14.8%).',
        'Systematic review and meta-analysis of diabetes among tuberculosis patients in South Asia (Pakistan subgroup pooled prevalence 19%, 95% CI 11–27; study range 8–40%).',
        'Chitnis N, Hyman JM, Cushing JM (2008). Determining important parameters in the spread of disease through the sensitivity analysis of the basic reproduction number. <i>Journal of Mathematical Biology</i> 57:367–386.',
        'van den Driessche P, Watmough J (2002). Reproduction numbers and sub-threshold endemic equilibria for compartmental models of disease transmission. <i>Mathematical Biosciences</i> 180:29–48.',
    ]
    for i, r in enumerate(refs, 1):
        story.append(Paragraph(f'[{i}] &nbsp;{r}', REF))
    story.append(Spacer(1, 4*mm))
    story.append(P_('Reproducibility: <i>thesis/code/simulate_pakistan.py</i> (RK4, Python standard library) regenerates '
                    'every number in Sections 4–5 of this document, including beta calibration by bisection on '
                    'equilibrium incidence. Full thesis text, word-count report and Word document accompany this set '
                    'in the same folder.', BODY_SM))

    doc = doc_with_footer(outpath, 'Pakistan TB–DM Parameter Set')
    doc.build(story)
    return outpath

# ---------------------------------------------------------------- thesis PDF
def build_thesis_pdf(md_path, outpath, png_path):
    text = open(md_path).read()
    story = []; table_buf = []; code_buf = []; quote_buf = []
    first_h1 = [True]
    def flush_table():
        nonlocal table_buf
        if not table_buf: return
        rows = []
        for ln in table_buf:
            cells = [c.strip() for c in ln.strip().strip('|').split('|')]
            if all(set(c) <= set('-: ') for c in cells): continue
            rows.append(cells)
        if rows:
            n = len(rows[0]); w = 160*mm/n
            story.append(make_table(rows, [w]*n))
            story.append(Spacer(1, 3*mm))
        table_buf = []
    def flush_code():
        nonlocal code_buf
        if not code_buf: return
        inner = Preformatted('\n'.join(code_buf), MONO)
        t = Table([[inner]], colWidths=[160*mm])
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), GREYBG),
                                ('BOX', (0, 0), (-1, -1), 0.4, RULE),
                                ('LEFTPADDING', (0, 0), (-1, -1), 6),
                                ('TOPPADDING', (0, 0), (-1, -1), 5),
                                ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]))
        story.append(t); story.append(Spacer(1, 3*mm)); code_buf = []
    def flush_quote():
        nonlocal quote_buf
        if not quote_buf: return
        p = Paragraph(inline(' '.join(quote_buf)),
                      st('Quote', fontSize=9.5, leading=13.5, leftIndent=8, rightIndent=8,
                         textColor=colors.HexColor('#344054')))
        t = Table([[p]], colWidths=[160*mm])
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), LIGHT),
                                ('BOX', (0, 0), (-1, -1), 0.5, NAVY),
                                ('LEFTPADDING', (0, 0), (-1, -1), 8),
                                ('TOPPADDING', (0, 0), (-1, -1), 6),
                                ('BOTTOMPADDING', (0, 0), (-1, -1), 6)]))
        story.append(t); story.append(Spacer(1, 3*mm)); quote_buf = []

    in_code = False
    for line in text.split('\n'):
        s = line.strip()
        if s.startswith('```'):
            if in_code: flush_code(); in_code = False
            else: flush_table(); flush_quote(); in_code = True
            continue
        if in_code:
            code_buf.append(line); continue
        if s.startswith('|'):
            flush_quote(); table_buf.append(s); continue
        flush_table()
        if not s:
            flush_quote(); continue
        if s.startswith('!['):
            flush_quote()
            if png_path and os.path.exists(png_path):
                from PIL import Image as PILImage
                iw, ih = PILImage.open(png_path).size
                story.append(Image(png_path, width=172*mm, height=172*mm*ih/iw))
            continue
        if s.startswith('# '):
            flush_quote(); title = s[2:]
            if first_h1[0]:
                story.append(Spacer(1, 10*mm)); story.append(Paragraph(inline(title), TITLE)); first_h1[0] = False
            else:
                if re.match(r'(Chapter \d|References|Appendix)', title):
                    story.append(PageBreak())
                story.append(Paragraph(inline(title), H1))
            continue
        if s.startswith('### '):
            flush_quote(); story.append(Paragraph(inline(s[4:]), H3)); continue
        if s.startswith('## '):
            flush_quote(); story.append(Paragraph(inline(s[3:]), H2)); continue
        if s.startswith('> '):
            quote_buf.append(s[2:]); continue
        flush_quote()
        if s.startswith('- ') or s.startswith('* '):
            story.append(Paragraph(inline(s[2:]), st('Bul', fontSize=12, leading=24, spaceAfter=0, leftIndent=14, firstLineIndent=0, bulletIndent=4),
                                   bulletText='•'))
        else:
            story.append(Paragraph(inline(s), BODY_T))
    flush_table(); flush_code(); flush_quote()
    doc = doc_with_footer(outpath, 'Analysis of Tuberculosis–Diabetes Co-Morbidity Using Compartmental Models',
                          margin_mm=25)
    doc.build(story)
    return outpath

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    outdir = os.path.join(here, '..', 'output')
    os.makedirs(outdir, exist_ok=True)
    p1 = build_parameter_pdf(os.path.join(outdir, 'Pakistan_Parameter_Set_TB-DM.pdf'))
    print('wrote', p1)
    p2 = build_thesis_pdf(os.path.join(outdir, 'TB-DM_Thesis_Humanized.md'),
                          os.path.join(outdir, 'TB-DM_Thesis_Pakistan.pdf'),
                          os.path.join(outdir, 'figure_5_1.png'))
    print('wrote', p2)
