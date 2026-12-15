# VU Semester 3 — Study Packs

Four PDFs, one per course, built for **BS Computer Science, Semester 3** at Virtual University
of Pakistan:

| File | Course |
|---|---|
| `CS301-Data-Structures-Study-Pack.pdf` | CS301 Data Structures |
| `CS302-Digital-Logic-Design-Study-Pack.pdf` | CS302 Digital Logic Design |
| `MTH301-Calculus-II-Study-Pack.pdf` | MTH301 Calculus II |
| `STA301-Statistics-and-Probability-Study-Pack.pdf` | STA301 Statistics and Probability |

Each pack is about 12 pages and contains the same eight sections:

1. **How to use the pack** — four layers, from the one-page map down to the question bank.
2. **The paper** — VU's marks distribution (midterm 30 marks / 50 min: 14 MCQs + 2x3 + 2x5;
   final 60 marks / 90 min: 33 MCQs + 4x3 + 3x5), the 1–22 / 23–45 scope split, and what it implies.
3. **Where to get the material** — the official handout, the reference books VU lists on its
   Open Courseware site, what each book is actually good for, and free legal alternatives.
4. **Syllabus map** — all 45 lectures in official order, tagged midterm or final, with tick boxes.
5. **Topic summaries** — 10–12 modules condensed to what must be rebuildable from memory,
   followed by a ten-fact recall check with lecture references.
6. **Important questions, with answers** — 14 one-mark MCQs, 8 three-mark shorts and 5–6
   five-mark questions, each with the key or a full solution outline.
7. **Exam strategy** — where marks are lost, a seven-day midterm sprint, and the scoring order.
8. **Sources** — every page the content was checked against.

## What this is not

* It does not contain the text of any textbook or of VU's handout. Those are copyrighted; the packs
  tell you where to get them (VULMS → course → Downloads) and which sections to read.
* The questions are **original practice questions** written to VU's question types, mark values and
  recurring topics. They are not leaked or reproduced past papers. Practise real past papers too.
* It is not affiliated with or endorsed by Virtual University. VU can change the paper pattern,
  the lecture scope and the book list; check your course announcement before an exam.

## Sources used

- VU Open Courseware reference-book lists — `ocw.vu.edu.pk/ReferenceBooks.aspx?cat=...&course=...`
- VU Open Courseware course calendars (45-lecture titles) and the official handout tables of contents
- VU's published paper-pattern notices (`vu.edu.pk` → NewsDetails, Spring 2023 final-term pattern)
  and the current pattern summary at `vubuddy.com/guide/vu-paper-pattern`
- Free companions referenced in the books sections: OpenStax, Paul's Online Math Notes, VisuAlgo,
  Open Data Structures, Lessons In Electric Circuits

## Rebuilding the PDFs

Requires Python 3 and `reportlab` (installed in the sandbox at `/home/user/.pdfenv`):

```bash
cd study-packs
/home/user/.pdfenv/bin/python build_packs.py            # all four
/home/user/.pdfenv/bin/python build_packs.py cs302      # just one
```

- `build_packs.py` — the layout engine (cover, section bars, tables, headers, footers).
- `data/cs301.py`, `data/cs302.py`, `data/mth301.py`, `data/sta301.py` — one Python dict per course
  holding books, modules, lecture list, questions, traps, plan and sources.

To add another course, copy a data file, change the fields, and add its module name to the list in
`main()`.

## Arithmetic checks

The numerical answers were verified rather than eyeballed: the mod-6 counter next-state equations
were derived from the full next-state table (D2 = Q1Q0 + Q2Q0', D1 = Q2'(Q1 XOR Q0), D0 = Q0'),
the double integral over the region between y = x² and y = x was recomputed symbolically (3/20),
and the statistics numericals (grouped mean 27.8, median 28, mode 27, s = 12.34; F = 3 with
critical value 5.14; t = 2.5 against 2.064) were checked against the formulas quoted.
