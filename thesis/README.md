# TB–Diabetes Thesis — Humanized Draft

**Title:** Analysis of Tuberculosis–Diabetes Co-Morbidity Using Compartmental Models

Every numbered topic in the supplied outline (Sections 1.1–6.3, 25 sections)
is written to **500–700 words** in a natural, human-written academic style
(varied sentence length and structure, minimal AI-style phrasing). Total:
**14,414 prose words**.

## Files

| File | What it is |
|---|---|
| `output/TB-DM_Thesis_Humanized.docx` | **Main deliverable** — formatted Word thesis (headings, justified text, tables, Figure 5.1, page numbers) |
| `output/TB-DM_Thesis_Humanized.md` | Same thesis in Markdown (easy to copy/edit) |
| `output/word_counts_by_section.md` | Verified word count for every section |
| `output/figure_5_1.svg` / `.png` | Figure 5.1: baseline vs combined-intervention prevalence |
| `chapters/*.md` | One file per chapter (edit here, then rebuild) |
| `appendix.md` | Appendix A parameter table + sensitivity indices; Appendix B numerical note |
| `code/simulate_baseline.py` | RK4 simulation (Python stdlib only) that generated Figure 5.1 |
| `code/render_figure_png.py` | PNG version of the figure for Word (needs Pillow) |
| `tools/build_thesis.py` | Rebuilds the combined MD/DOCX and word-count report |

Rebuild after editing chapters:

```bash
python3 thesis/tools/build_thesis.py --docx   # --docx needs: pip install python-docx
python3 thesis/code/simulate_baseline.py      # regenerate Figure 5.1 (SVG)
```

## Model consistency

One 8-compartment model (S, S_D, E, E_D, I, I_D, R, R_D) is used
throughout, so Chapter 3's equations, Chapter 4's DFE and
R₀ = R₀ᴺ + R₀ᴰ = 1.09 + 0.70 = 1.80 (diabetic pathway = 39% of R₀),
the sensitivity indices in Section 4.4 / Appendix A, and Figure 5.1 all
agree. The simulation is genuine RK4 output, not a drawing.

## Before submission — please check

1. **Parameters are illustrative.** Appendix A values are
   literature-calibrated for a representative high-burden setting.
   Replace them with supervisor-approved values for your setting/country.
2. **Section 5.3 describes the Pontryagin optimal-control method.**
   Figure 5.1 shows an *illustrative constant* combined-intervention
   scenario, honestly captioned as such. Compute the time-varying
   optimal profiles (forward–backward sweep) with your final parameters
   and substitute them before submitting.
3. **Verify all references** (including Mueni 2025, Agwu 2023, Ronoh 2021,
   Mdau 2024 from the outline) against the originals, and add page
   numbers/details your university format requires.
4. Remove the "Drafting note" box on page 1 of the combined document.
