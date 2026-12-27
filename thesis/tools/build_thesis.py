#!/usr/bin/env python3
"""Assemble the chapter files into one thesis document (Markdown + DOCX)
and write a per-section word-count report.

Usage (from repo root):
    python3 thesis/tools/build_thesis.py [--docx]
--docx requires python-docx (pip install python-docx) and a PNG of
Figure 5.1; if the PNG is missing the figure is left as a placeholder.
"""
import re, os, sys, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # thesis/
OUT = os.path.join(ROOT, 'output')
CH = ['01_introduction.md', '02_literature_review.md', '03_model_formulation.md',
      '04_mathematical_analysis.md', '05_simulations_control.md', '06_conclusion.md']

def word_counts(text):
    rows = []
    # only numbered thesis sections (1.1 ... 6.3); a section ends at the
    # next heading of any level, so References/Appendices are excluded
    chunks = re.split(r'(?m)^(#{1,2}) ', text)
    for i in range(1, len(chunks) - 1, 2):
        title = chunks[i + 1].split('\n')[0].strip()
        if not re.match(r'^\d+\.\d+\s', title):
            continue
        body = chunks[i + 1]
        body = re.split(r'(?m)^#{1,2} ', body)[0]
        body = '\n'.join(body.split('\n')[1:])
        prose = re.sub(r'```.*?```', '', body, flags=re.S)
        prose = re.sub(r'!\[.*?\]\(.*?\)', '', prose)  # image alt/links excluded from prose
        wp = len(re.findall(r"[A-Za-z0-9][A-Za-z0-9\-']*", prose))
        wa = len(re.findall(r"[A-Za-z0-9][A-Za-z0-9\-']*", title + ' ' + body))
        t = re.sub(r'\[.*?\]\(.*?\)', '', title)
        rows.append((t, wp, wa))
    return rows

def build_md():
    parts = []
    for f in CH:
        parts.append(open(os.path.join(ROOT, 'chapters', f)).read().strip())
    body = '\n\n'.join(parts)
    body = body.replace('../output/figure_5_1.svg', 'figure_5_1.svg')
    appendix = open(os.path.join(ROOT, 'appendix.md')).read().strip()
    header = """# Analysis of Tuberculosis-Diabetes Co-Morbidity Using Compartmental Models

### Thesis draft — all sections written in natural, humanized academic wording

> Drafting note (remove before submission): each chapter below runs to at
> least 20 double-spaced pages, written topic-wise. Parameter values in
> Appendix A are calibrated
> to Pakistan (WHO 2024 TB estimates; IDF Diabetes Atlas 2024); confirm
> them with your supervisor, compute the time-varying optimal-control
> profiles of Section 5.3 with the forward-backward sweep, and verify
> every reference against the original source before submission.

## Contents

- Chapter 1: Introduction — 1.1 Background; 1.2 Problem Statement; 1.3 Objectives; 1.4 Significance; 1.5 Justification
- Chapter 2: Literature Review — 2.1 Epidemiology; 2.2 Biological Interaction; 2.3 Mathematical Models; 2.4 TB-DM Models; 2.5 Gap
- Chapter 3: Model Formulation — 3.1 Assumptions; 3.2 Diagram; 3.3 Equations; 3.4 Preliminaries
- Chapter 4: Mathematical Analysis — 4.1 DFE; 4.2 R0; 4.3 Stability; 4.4 Sensitivity
- Chapter 5: Simulations and Control — 5.1 Estimation; 5.2 Schemes; 5.3 Control; 5.4 Discussion
- Chapter 6: Conclusion — 6.1 Findings; 6.2 Recommendations; 6.3 Future Work
- References; Appendix A: Parameters and Sensitivity Indices; Appendix B: Numerical Implementation Note

"""
    return header + body + '\n\n' + appendix + '\n'

def write_report(md):
    rows = word_counts(md)
    lines = ['# Word counts by section (expanded thesis: each chapter at least 20 pages double-spaced)', '',
             '| Section | Prose words | Incl. heading/code | Status |',
             '|---|---:|---:|---|']
    tot = 0
    for t, wp, wa in rows:
        ok = 1000 <= wp <= 2500
        lines.append(f'| {t} | {wp} | {wa} | {"OK" if ok else "CHECK"} |')
        tot += wp
    lines.append('')
    lines.append(f'Sections: {len(rows)} &nbsp;|&nbsp; Total prose words: {tot}')
    path = os.path.join(OUT, 'word_counts_by_section.md')
    open(path, 'w').write('\n'.join(lines) + '\n')
    return path, rows

def build_docx(md, png):
    from docx import Document
    from docx.shared import Pt, Inches, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    doc = Document()
    st = doc.styles['Normal']; st.font.name = 'Cambria'; st.font.size = Pt(12)
    st.paragraph_format.line_spacing = 2.0; st.paragraph_format.space_after = Pt(0)
    for nm, sz in [('Heading 1', 16), ('Heading 2', 13), ('Heading 3', 12)]:
        s = doc.styles[nm]; s.font.name = 'Calibri'; s.font.size = Pt(sz)
        s.font.color.rgb = RGBColor(0x1F, 0x3A, 0x5F)
    # footer with page number field
    footer_p = doc.sections[0].footer.paragraphs[0]
    footer_p.text = 'TB-Diabetes Co-Morbidity — Thesis Draft   |   Page '
    run = footer_p.add_run()
    from docx.oxml import parse_xml
    from docx.oxml.ns import nsdecls
    fld = parse_xml(f'<w:fldSimple {nsdecls("w")} w:instr=" PAGE "/>')
    run._r.append(fld)

    def clean(s):
        s = re.sub(r'\*\*(.+?)\*\*', r'\1', s)
        s = re.sub(r'\*(.+?)\*', r'\1', s)
        s = re.sub(r'`([^`]+)`', r'\1', s)
        s = re.sub(r'\[([^\]]+)\]\(.*?\)', r'\1', s)
        return s.strip()

    in_code = False; code_buf = []; table_buf = []
    def flush_table():
        nonlocal table_buf
        if not table_buf: return
        rows = []
        for ln in table_buf:
            cells = [clean(c) for c in ln.strip().strip('|').split('|')]
            if all(set(c) <= set('-: ') for c in cells): continue
            rows.append(cells)
        if rows:
            t = doc.add_table(rows=len(rows), cols=len(rows[0]))
            try: t.style = 'Light Grid Accent 1'
            except Exception: pass
            for i, r in enumerate(rows):
                for j, c in enumerate(r):
                    cell = t.cell(i, j); cell.text = c
                    for p in cell.paragraphs:
                        for rn in p.runs: rn.font.size = Pt(9)
        table_buf = []

    for line in md.split('\n'):
        if line.strip().startswith('```'):
            if in_code:
                p = doc.add_paragraph()
                r = p.add_run('\n'.join(code_buf)); r.font.name = 'Consolas'; r.font.size = Pt(8.5)
                code_buf = []; in_code = False
            else:
                flush_table(); in_code = True
            continue
        if in_code:
            code_buf.append(line); continue
        if line.strip().startswith('|'):
            table_buf.append(line); continue
        flush_table()
        s = line.strip()
        if not s: continue
        if s.startswith('!['):
            if png and os.path.exists(png):
                doc.add_picture(png, width=Inches(6.0))
                doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                doc.add_paragraph('[Figure 5.1: see figure_5_1.svg]', style='Normal')
            continue
        if s.startswith('# '):
            doc.add_heading(clean(s[2:]), level=1)
        elif s.startswith('## '):
            doc.add_heading(clean(s[3:]), level=2)
        elif s.startswith('### '):
            doc.add_heading(clean(s[4:]), level=3)
        elif s.startswith('- ') or s.startswith('* '):
            doc.add_paragraph(clean(s[2:]), style='List Bullet')
        elif s.startswith('> '):
            p = doc.add_paragraph(clean(s.lstrip('> ')))
            for rn in p.runs: rn.italic = True; rn.font.size = Pt(10)
        else:
            p = doc.add_paragraph(clean(s))
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    flush_table()
    path = os.path.join(OUT, 'TB-DM_Thesis_Humanized.docx')
    doc.save(path)
    return path

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    md = build_md()
    mdpath = os.path.join(OUT, 'TB-DM_Thesis_Humanized.md')
    open(mdpath, 'w').write(md)
    print('wrote', mdpath)
    rpath, rows = write_report(md)
    print('wrote', rpath)
    bad = [r for r in rows if not (1000 <= r[1] <= 2500)]
    print(f'sections={len(rows)} total_prose={sum(r[1] for r in rows)} out_of_range={[r[0] for r in bad]}')
    if '--docx' in sys.argv:
        svg = os.path.join(OUT, 'figure_5_1.svg'); png = os.path.join(OUT, 'figure_5_1.png')
        if os.path.exists(svg) and not os.path.exists(png):
            subprocess.run(['convert', '-density', '150', svg, png], check=False,
                           capture_output=True, text=True)
        path = build_docx(md, png if os.path.exists(png) else None)
        print('wrote', path)
