# TB–Diabetes Thesis — Humanized Draft (Pakistan calibration)

**Title:** Analysis of Tuberculosis–Diabetes Co-Morbidity Using Compartmental Models

Every numbered topic in the supplied outline (Sections 1.1–6.3, 25 sections)
is written topic-wise in a natural, human-written academic style, expanded
so that **every chapter runs to at least 20 pages** in the double-spaced
PDF (Ch1 22 pp., Ch2 22 pp., Ch3 21 pp., Ch4 21 pp., Ch5 22 pp., Ch6 21 pp.;
138 pages total). Total: **36,300 prose words** (1,060–1,998 per section).
Parameters are **calibrated to Pakistan**:
WHO 2024 TB incidence 266/100,000 and mortality 20/100,000 (model
equilibrium: 261/100,000 and 20.0/100,000), IDF Atlas 2024 diabetes
(34.5 million adults; 13.8% of total population diabetic at the DFE).

## Files

| File | What it is |
|---|---|
| `output/Pakistan_Parameter_Set_TB-DM.pdf` | **Pakistan parameter set (5 pp.)** — targets, full parameter table with sources, R₀ decomposition, validation, sensitivity indices, intervention multipliers, Figure 5.1, limitations, references |
| `output/TB-DM_Thesis_Pakistan.pdf` | Full thesis as PDF (138 pp., double-spaced; every chapter 21–22 pp.), Pakistan calibration throughout |
| `output/TB-DM_Thesis_Humanized.docx` | Same thesis in Word (regenerated with Pakistan values) |
| `output/TB-DM_Thesis_Humanized.md` | Same thesis in Markdown |
| `output/word_counts_by_section.md` | Verified word count for every section (1,060–1,998 words each) |
| `output/figure_5_1.svg` / `.png` | Figure 5.1 (Pakistan): baseline endemic equilibrium vs combined intervention |
| `chapters/*.md` | One file per chapter (edit here, then rebuild) |
| `appendix.md` | Appendix A Pakistan parameter table + validation + sensitivity; Appendix B numerical note |
| `code/simulate_pakistan.py` | Pakistan RK4 simulation + beta calibration (stdlib only) |
| `code/render_figure_png.py` | PNG version of Figure 5.1 for Word/PDF (needs Pillow) |
| `code/simulate_baseline.py` | Earlier generic (pre-Pakistan) simulation, kept for reference |
| `tools/build_thesis.py` | Rebuilds combined MD/DOCX and word-count report |
| `tools/build_pdfs.py` | Rebuilds both PDFs (needs reportlab + pillow) |

Rebuild after editing:

```bash
python3 thesis/tools/build_thesis.py --docx      # pip install python-docx
python3 thesis/code/simulate_pakistan.py         # regenerate Figure 5.1 SVG
python3 thesis/tools/build_pdfs.py               # pip install reportlab pillow
```

## Key Pakistan results

- R₀ = R₀ᴺ + R₀ᴰ = 0.66 + 0.51 = **1.17**; diabetic pathway = **44%** of R₀
- Sensitivity: β +1.00, γ −0.53, α/φ +0.44, γ_D −0.37, θ +0.30, σ +0.16, σ_D +0.08
- Model equilibrium validates against WHO 2024 Pakistan: incidence
  261 vs 266/100,000, TB deaths 20.0 vs 20/100,000, diabetes share of
  incident TB 28% (Pakistan studies: pooled 19%, range 11–40%)
- Combined-intervention scenario R₀ = 0.46 (below threshold)

## Before submission — please check

1. Confirm the Pakistan values in Appendix A with your supervisor;
   recalibrate provincially (Punjab/Sindh/KP/Balochistan) if your thesis
   is province-focused — instructions in the parameter-set PDF, Section 1.
2. Section 5.3 describes the Pontryagin method; Figure 5.1 shows an
   *illustrative constant* intervention scenario. Compute the
   time-varying optimal profiles (forward–backward sweep) before submitting.
3. Verify all references (incl. Mueni 2025, Agwu 2023, Ronoh 2021,
   Mdau 2024 from the outline) against the originals.
4. Remove the "Drafting note" box on page 1.
