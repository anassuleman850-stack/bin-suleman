#!/usr/bin/env python3
"""
Builds VU study-pack PDFs (one per course) from the data modules in ./data/.

Layout: cover, how-to-use + paper pattern, where to get the material (books),
syllabus map (lecture by lecture), topic summaries, important questions,
exam strategy, sources.
"""
import importlib
import os
import sys

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (BaseDocTemplate, Frame, KeepTogether, PageBreak,
                                PageTemplate, Paragraph, Spacer, Table, TableStyle)

# ---------------------------------------------------------------- palette
PRIMARY = colors.HexColor("#16233F")
ACCENT = colors.HexColor("#0E7490")
ACCENT2 = colors.HexColor("#B45309")
INK = colors.HexColor("#1F2937")
GRAY = colors.HexColor("#5B6472")
LINE = colors.HexColor("#C9D0DB")
BAND = colors.HexColor("#EEF1F6")
BAND2 = colors.HexColor("#F7F9FC")
OK = colors.HexColor("#0F5132")
OKBG = colors.HexColor("#E7F4EC")

PAGE_W, PAGE_H = A4
LM = RM = 17 * mm
TM = 21 * mm
BM = 17 * mm
CONTENT_W = PAGE_W - LM - RM

# ---------------------------------------------------------------- styles
S = {}
S["body"] = ParagraphStyle("body", fontName="Helvetica", fontSize=9.3, leading=13.2,
                           textColor=INK, spaceAfter=4)
S["body_c"] = ParagraphStyle("body_c", parent=S["body"], alignment=TA_CENTER)
S["small"] = ParagraphStyle("small", fontName="Helvetica", fontSize=7.8, leading=10.6,
                            textColor=GRAY)
S["cell"] = ParagraphStyle("cell", fontName="Helvetica", fontSize=8.3, leading=11.2,
                           textColor=INK)
S["cell_b"] = ParagraphStyle("cell_b", parent=S["cell"], fontName="Helvetica-Bold")
S["cell_c"] = ParagraphStyle("cell_c", parent=S["cell"], alignment=TA_CENTER)
S["cell_h"] = ParagraphStyle("cell_h", fontName="Helvetica-Bold", fontSize=8.3,
                             leading=11, textColor=colors.white)
S["h1"] = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=15.5, leading=19,
                         textColor=colors.white, leftIndent=2)
S["h2"] = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=11.4, leading=14,
                         textColor=PRIMARY, spaceBefore=2, spaceAfter=3)
S["h3"] = ParagraphStyle("h3", fontName="Helvetica-Bold", fontSize=9.6, leading=12,
                         textColor=ACCENT, spaceBefore=4, spaceAfter=2)
S["mod"] = ParagraphStyle("mod", fontName="Helvetica-Bold", fontSize=9.3, leading=12,
                          textColor=colors.white)


import re

SUP_PAREN = re.compile(r"\^\(([^()^]*)\)")
SUP_NUM = re.compile(r"\^(-?\d+)")
SUB = re.compile(r"_([A-Za-z0-9]{1,3})\b")


def esc(t):
    """Escape for reportlab markup, then turn ^2 / ^(n) into superscripts and
    _x into subscripts so maths reads as maths."""
    s = str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    s = SUP_PAREN.sub(r"<super>\1</super>", s)
    s = SUP_NUM.sub(r"<super>\1</super>", s)
    s = SUB.sub(r"<sub>\1</sub>", s)
    return s


def P(text, style="body"):
    return Paragraph(esc(text), S[style])


def section(title, num=None):
    """Coloured full-width section bar."""
    label = f"{num}.  {title}" if num else title
    t = Table([[Paragraph(esc(label), S["h1"])]], colWidths=[CONTENT_W])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), PRIMARY),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    return [Spacer(1, 5), t, Spacer(1, 7)]


def callout(title, lines, fill=OKBG, border=OK):
    rows = [[Paragraph(esc(title), ParagraphStyle("ct", fontName="Helvetica-Bold",
                                                  fontSize=8.6, leading=11, textColor=border))]]
    for ln in lines:
        rows.append([Paragraph(esc(ln), S["cell"])])
    t = Table(rows, colWidths=[CONTENT_W])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), fill),
        ("BOX", (0, 0), (-1, -1), 0.7, border),
        ("LINEBELOW", (0, 0), (0, 0), 0.5, border),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    return [t, Spacer(1, 7)]


def bullets(items, style="body"):
    out = []
    for it in items:
        out.append(Paragraph("&bull;&nbsp;&nbsp;" + esc(it), S[style]))
    return out


def grid(header, rows, widths, zebra=True, align_center=(), font_hdr=None):
    data = [[Paragraph(esc(h), S["cell_h"]) for h in header]]
    for r in rows:
        cells = []
        for i, c in enumerate(r):
            st = S["cell_c"] if i in align_center else S["cell"]
            cells.append(c if isinstance(c, Paragraph) else Paragraph(esc(c), st))
        data.append(cells)
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    cmds = [
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.4, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3.2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.2),
    ]
    if zebra:
        for i in range(1, len(data)):
            if i % 2 == 0:
                cmds.append(("BACKGROUND", (0, i), (-1, i), BAND2))
    t.setStyle(TableStyle(cmds))
    return t


class Pack:
    def __init__(self, d, outdir):
        self.d = d
        self.code = d["code"]
        self.title = d["title"]
        self.path = os.path.join(outdir, f"{d['code']}-{d['slug']}-Study-Pack.pdf")

    # -------------------------------------------------- page furniture
    def decorate(self, canv, doc):
        canv.saveState()
        if doc.page > 1:
            canv.setStrokeColor(LINE)
            canv.setLineWidth(0.7)
            canv.line(LM, PAGE_H - 15 * mm, PAGE_W - RM, PAGE_H - 15 * mm)
            canv.setFont("Helvetica-Bold", 7.6)
            canv.setFillColor(PRIMARY)
            canv.drawString(LM, PAGE_H - 12.6 * mm, f"{self.code}  ·  {self.title}")
            canv.setFont("Helvetica", 7.6)
            canv.setFillColor(GRAY)
            canv.drawRightString(PAGE_W - RM, PAGE_H - 12.6 * mm, "VU Study Pack")
            canv.line(LM, 14 * mm, PAGE_W - RM, 14 * mm)
            canv.setFont("Helvetica", 7.2)
            canv.drawString(LM, 10 * mm,
                            "Independent study aid — not an official Virtual University publication")
            canv.drawRightString(PAGE_W - RM, 10 * mm, f"Page {doc.page}")
        canv.restoreState()

    # -------------------------------------------------- cover
    def cover(self):
        d = self.d
        story = [Spacer(1, 22 * mm)]
        top = Table([[Paragraph("VIRTUAL UNIVERSITY OF PAKISTAN", ParagraphStyle(
                        "k", fontName="Helvetica-Bold", fontSize=8.2, leading=10,
                        textColor=colors.HexColor("#9FB3C8"), alignment=TA_CENTER))]],
                    colWidths=[CONTENT_W])
        top.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), PRIMARY),
                                 ("TOPPADDING", (0, 0), (-1, -1), 9),
                                 ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
        mid = Table([[Paragraph(esc(self.code), ParagraphStyle(
                        "code", fontName="Helvetica-Bold", fontSize=34, leading=38,
                        textColor=colors.white, alignment=TA_CENTER))],
                     [Paragraph(esc(self.title), ParagraphStyle(
                        "ti", fontName="Helvetica-Bold", fontSize=17, leading=21,
                        textColor=colors.HexColor("#DCE6F0"), alignment=TA_CENTER))],
                     [Paragraph(esc(d["semester_line"]), ParagraphStyle(
                        "sem", fontName="Helvetica", fontSize=9.4, leading=13,
                        textColor=colors.HexColor("#9FB3C8"), alignment=TA_CENTER))]],
                    colWidths=[CONTENT_W])
        mid.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), PRIMARY),
                                 ("TOPPADDING", (0, 0), (-1, 0), 10),
                                 ("BOTTOMPADDING", (0, 0), (-1, 0), 0),
                                 ("TOPPADDING", (0, 1), (-1, 1), 2),
                                 ("BOTTOMPADDING", (0, 2), (-1, 2), 16)]))
        story += [top, mid, Spacer(1, 12 * mm)]

        story.append(Paragraph(esc(d["tagline"]), ParagraphStyle(
            "tag", fontName="Helvetica-Oblique", fontSize=10.6, leading=15,
            textColor=ACCENT, alignment=TA_CENTER)))
        story.append(Spacer(1, 9 * mm))

        inside = [["", "What is inside this pack"]]
        for item in d["cover_items"]:
            inside.append(["", item])
        t = Table([[Paragraph(esc(a), S["cell"]), Paragraph(esc(b), S["cell_b"] if i == 0 else S["cell"])]
                   for i, (a, b) in enumerate(inside)], colWidths=[6 * mm, CONTENT_W - 6 * mm])
        t.setStyle(TableStyle([
            ("LINEBEFORE", (0, 1), (0, -1), 2.2, ACCENT),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ]))
        story.append(t)
        story.append(Spacer(1, 10 * mm))
        story += callout("Read this before you start", [
            "This pack is a study aid built from Virtual University's own published sources: the "
            "official handout table of contents for this course, the reference-book list on VU Open "
            "Courseware, and VU's published paper pattern. It does not contain the text of any "
            "copyrighted textbook or the handout itself — it tells you exactly where to get those "
            "and what to read.",
            "Lecture numbers and titles follow the official course calendar/handout. Always confirm "
            "the current scope in your VULMS course announcement before the exam.",
        ], fill=BAND, border=PRIMARY)
        story.append(Spacer(1, 4 * mm))
        story.append(Paragraph(esc(f'Prepared 14 December 2026  ·  {d["pages_estimate"]}'), S["small"]))
        story.append(PageBreak())
        return story

    # -------------------------------------------------- section 1
    def how_to_use(self):
        d = self.d
        st = section("Read this first: how to use the pack", 1)
        st.append(P("A 45-lecture course has roughly 500 pages of handout. You cannot read it all "
                    "twice in the week before the exam, and you do not need to. Use the four layers "
                    "below in order — each one is a smaller, sharper version of the one before it."))
        st.append(Spacer(1, 2))
        rows = [
            ["1", "Syllabus map (page 3)", "See the whole course on one page and mark the lectures you have not studied. Every lecture is tagged Mid or Final."],
            ["2", "Topic summaries", "Two-minute version of each module. Read these first; they tell you what a topic is for, not just what it says."],
            ["3", "Important questions", "The question types VU actually sets, with answers. Try each one closed-book, then read the answer."],
            ["4", "Strategy + sprint plan", "How to spend the last days, and the scoring order that maximises marks."],
        ]
        st.append(grid(["Layer", "Where", "What you do"], rows, [12 * mm, 38 * mm, CONTENT_W - 50 * mm],
                       align_center=(0,)))
        st.append(Spacer(1, 8))

        st += section("The paper you are actually sitting", 2)
        st.append(P("VU publishes a marks distribution before each exam period and can change it, so "
                    "confirm it in your course announcement. The patterns below are the most recent "
                    "published ones and have been stable for several semesters."))
        st.append(Spacer(1, 2))
        rows = [
            ["Midterm", "30", "50 min", "14 MCQs x 1 mark, 2 short questions x 3 marks, 2 long questions x 5 marks", "Lectures 1–22"],
            ["Final term", "60", "90 min", "33 MCQs x 1 mark, 4 short questions x 3 marks, 3 long questions x 5 marks", "Lectures 23–45"],
        ]
        st.append(grid(["Paper", "Marks", "Time", "Breakdown", "Usual scope"], rows,
                       [22 * mm, 13 * mm, 15 * mm, CONTENT_W - 22 * mm - 13 * mm - 15 * mm - 24 * mm, 24 * mm],
                       align_center=(1, 2)))
        st.append(Spacer(1, 6))
        st += callout("Three things the pattern tells you", [
            "Every question is compulsory. There is no choice between questions, so skipping a topic "
            "is not a gamble you can take — it is a guaranteed lost question.",
            "If the midterm is lectures 1–22, then half of the course carries 30 of the 90 exam marks. "
            "Do not spend the first week on the second half.",
            "MCQs are 14 of 30 marks in the midterm and 33 of 60 in the final. They are all one mark "
            "each, so MCQs are worth more per minute than long questions. Attempt them first.",
        ])
        st.append(Spacer(1, 6))
        st += callout("Fall 2026 timing", [
            "VU's Fall 2026 midterm window opened on 7 December 2026, and the final term is "
            "scheduled from 25 January 2027. If you are reading this during exams, treat the "
            "midterm sprint plan on the last pages as your schedule.",
        ], fill=colors.HexColor("#FDF3E3"), border=ACCENT2)
        st.append(PageBreak())
        return st

    # -------------------------------------------------- section 3: books
    def books(self):
        d = self.d
        st = section("Where to get the material", 3)
        st.append(P("This is the part most students get wrong: they collect files instead of "
                    "reading one book. Below is what VU itself prescribes for this course, what each "
                    "one is genuinely good for, and a free fallback if the book is not in your hands "
                    "yet. The handout is the closest thing to the exam paper — the textbooks explain "
                    "the same material with more examples."))
        st.append(Spacer(1, 2))

        st.append(P("The official handout (free)", "h3"))
        rows = [[Paragraph(esc(d["handout_note"]), S["cell"])]]
        t = Table(rows, colWidths=[CONTENT_W])
        t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), BAND),
                               ("BOX", (0, 0), (-1, -1), 0.5, LINE),
                               ("LEFTPADDING", (0, 0), (-1, -1), 7),
                               ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                               ("TOPPADDING", (0, 0), (-1, -1), 6),
                               ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
        st += [t, Spacer(1, 7)]

        st.append(P("Reference books prescribed on VU Open Courseware", "h3"))
        rows = []
        for b in d["books"]:
            rows.append([b["title"], b["author"], b["ed"], b["use"]])
        st.append(grid(["Book", "Author / edition", "ID", "What to use it for"], rows,
                       [50 * mm, 42 * mm, 26 * mm, CONTENT_W - 118 * mm]))
        st.append(Spacer(1, 7))

        st.append(P("Free, legal alternatives (no piracy required)", "h3"))
        rows = [[a["name"], a["url"], a["note"]] for a in d["free"]]
        st.append(grid(["Resource", "Where", "Why it works"], rows,
                       [42 * mm, 46 * mm, CONTENT_W - 88 * mm]))
        st.append(Spacer(1, 6))
        st += callout("How to use the book without reading the book", [
            "Most VU handouts cite a chapter and section number at the start of every lecture "
            "(e.g. \"Reading Material: Chapter 3, 3.2.3\"). Read the handout first, then open only "
            "that section of the book if the idea is still unclear. Never read a textbook "
            "front-to-back for this course; you have 45 lectures to cover, not 45 chapters.",
            "Where a book is not free and you cannot buy it, use it from a university or public "
            "library, or ask a senior for a borrowed copy for the semester. Do not buy four books "
            "for one course — pick one and use the handout as the spine.",
        ], fill=BAND, border=PRIMARY)
        st.append(PageBreak())
        return st

    # -------------------------------------------------- section 4: syllabus map
    def syllabus(self):
        d = self.d
        st = section("Syllabus map — all 45 lectures", 4)
        st.append(P("Left column is the official lecture number. The tag tells you which paper the "
                    "lecture belongs to under the usual 1–22 / 23–45 split. Tick a lecture only when "
                    "you can answer a short question on it without notes."))
        st.append(Spacer(1, 3))

        mid = [l for l in d["lectures"] if l[0] <= 22]
        fin = [l for l in d["lectures"] if l[0] > 22]

        def block(title, items, tier_color):
            rows = [[f"{it[0]:02d}", it[1], "[   ]"] for it in items]
            hdr = Table([[Paragraph(esc(title), ParagraphStyle(
                "bt", fontName="Helvetica-Bold", fontSize=9, leading=11.5,
                textColor=colors.white))]], colWidths=[CONTENT_W])
            hdr.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), tier_color),
                                     ("LEFTPADDING", (0, 0), (-1, -1), 7),
                                     ("TOPPADDING", (0, 0), (-1, -1), 4),
                                     ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
            return [Spacer(1, 3), hdr,
                    grid(["#", "Lecture topic", "Done"], rows,
                         [10 * mm, CONTENT_W - 10 * mm - 26 * mm, 26 * mm], align_center=(0, 2))]

        st += block("Lectures 1-22  ·  midterm scope  ·  30 marks", mid, ACCENT)
        st.append(Spacer(1, 6))
        st += block("Lectures 23-45  ·  final term scope  ·  60 marks", fin, ACCENT2)
        st.append(PageBreak())
        return st

    # -------------------------------------------------- section 5: summaries
    def summaries(self):
        d = self.d
        st = section("Topic summaries", 5)
        st.append(P("One block per module, in lecture order. Each summary is deliberately short: "
                    "enough to rebuild the idea from memory, not enough to replace practice. If a "
                    "block reads as unfamiliar, that module is your priority."))
        st.append(Spacer(1, 3))
        for i, m in enumerate(d["modules"]):
            head = Table([[Paragraph(esc(f"{i + 1}.  {m['title']}"), S["mod"]),
                           Paragraph(esc(f"Lectures {m['lec']}"), ParagraphStyle(
                               "ml", fontName="Helvetica-Bold", fontSize=8, leading=10.5,
                               textColor=colors.HexColor("#DCE6F0"), alignment=2))]],
                         colWidths=[CONTENT_W - 34 * mm, 34 * mm])
            head.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), PRIMARY),
                                      ("LEFTPADDING", (0, 0), (-1, -1), 7),
                                      ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                                      ("TOPPADDING", (0, 0), (-1, -1), 4),
                                      ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                                      ("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
            body = Table([[Paragraph(esc(m["summary"]), S["cell"])],
                          [Paragraph(esc("Exam value: " + m["weight"]), S["small"])]],
                         colWidths=[CONTENT_W])
            body.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), BAND2),
                ("BOX", (0, 0), (-1, -1), 0.5, LINE),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 2),
                ("BOTTOMPADDING", (0, 1), (-1, 1), 5),
            ]))
            st.append(KeepTogether([head, body, Spacer(1, 6)]))

        st.append(Spacer(1, 4))
        st.append(P("Recall check: ten things to be able to state without thinking", "h3"))
        st.append(P("If you cannot produce one of these in five seconds, that lecture moves up "
                    "your priority list. The right-hand column tells you where to re-read."))
        st.append(grid(["Fact", "Lecture"],
                       [[f, w] for f, w in d["facts"]],
                       [CONTENT_W - 20 * mm, 20 * mm], align_center=(1,)))
        st.append(PageBreak())
        return st

    # -------------------------------------------------- section 6: questions
    def questions(self):
        d = self.d
        st = section("Important questions, with answers", 6)
        st.append(P("These are written to match the question types and mark values VU uses — MCQs of "
                    "one mark, short questions of three, long questions of five — and they target the "
                    "topics that recur across past papers. They are original practice questions, not "
                    "reproductions of a specific past paper. Work each one closed-book first."))
        st.append(Spacer(1, 3))

        st.append(P("A.  One-mark MCQs", "h3"))
        rows = []
        for i, (q, opts, ans, note) in enumerate(d["mcq"], start=1):
            pairs = [(f"<b>({'ABCD'[j]})</b>&nbsp;{esc(o)}") for j, o in enumerate(opts)]
            opts_txt = "<br/>".join(
                "&nbsp;&nbsp;&nbsp;".join(pairs[i:i + 2]) for i in range(0, len(pairs), 2))
            body = Paragraph(esc(q) + "<br/>" + opts_txt, S["cell"])
            answer = Paragraph(f"<b>{'ABCD'[ans]}</b><br/>" + esc(note), S["cell"])
            rows.append([str(i), body, answer])
        st.append(grid(["#", "Question and options", "Key"], rows,
                       [8 * mm, CONTENT_W - 8 * mm - 40 * mm, 40 * mm], align_center=(0,)))
        st.append(Spacer(1, 8))

        st.append(P("B.  Three-mark short questions", "h3"))
        rows = [[str(i), Paragraph(esc(q), S["cell"]), Paragraph(esc(a), S["cell"])]
                for i, (q, a) in enumerate(d["shorts"], start=1)]
        st.append(grid(["#", "Question", "Answer must contain"], rows,
                       [8 * mm, (CONTENT_W - 8 * mm) * 0.42, (CONTENT_W - 8 * mm) * 0.58],
                       align_center=(0,)))
        st.append(Spacer(1, 8))

        st.append(P("C.  Five-mark long questions", "h3"))
        rows = [[str(i), Paragraph(esc(q), S["cell"]), Paragraph(esc(a), S["cell"])]
                for i, (q, a) in enumerate(d["longs"], start=1)]
        st.append(grid(["#", "Question", "Solution outline"], rows,
                       [8 * mm, (CONTENT_W - 8 * mm) * 0.40, (CONTENT_W - 8 * mm) * 0.60],
                       align_center=(0,)))
        st.append(Spacer(1, 10))
        return st

    # -------------------------------------------------- section 7: strategy
    def strategy(self):
        d = self.d
        st = section("Exam strategy and sprint plan", 7)
        st.append(P("Marks in these papers are lost in predictable places. The list below is what "
                    "actually separates a 70 from a 50 in this course."))
        st.append(Spacer(1, 3))
        st.append(grid(["Where marks are lost", "What to do instead"],
                       [[a, b] for a, b in d["traps"]],
                       [CONTENT_W * 0.4, CONTENT_W * 0.6]))
        st.append(Spacer(1, 8))

        st.append(P("Seven-day midterm sprint (lectures 1–22)", "h3"))
        st.append(grid(["Day", "Focus", "Output by tonight"],
                       [[a, b, c] for a, b, c in d["plan"]],
                       [16 * mm, CONTENT_W * 0.42, CONTENT_W - 16 * mm - CONTENT_W * 0.42],
                       align_center=(0,)))
        st.append(Spacer(1, 7))
        st += callout("Scoring order in the exam hall", [
            "1. Attempt every MCQ first. Fourteen MCQs are 14 of 30 marks — nearly half — and they "
            "cost seconds each. Mark uncertain ones and move on.",
            "2. Then the two short questions of 3 marks. Two or three precise lines each; no essays.",
            "3. Then the long questions, biggest structure first: given data, formula or diagram, "
            "substitution, result. A correct method with a wrong final number still earns most of "
            "the five marks — an empty answer earns none.",
            "4. If time is short, write the method and the formula for every remaining question. "
            "Examiners mark what is on the page.",
        ])
        st.append(Spacer(1, 10))
        return st

    # -------------------------------------------------- sources
    def sources(self):
        d = self.d
        st = section("Sources and how to check me", 8)
        st.append(P("Everything specific in this pack — lecture titles, book titles and editions, "
                    "paper pattern — comes from the sources below. If VU changes a book list or a "
                    "pattern, these pages will be the first to show it, not this PDF."))
        st.append(Spacer(1, 3))
        rows = [[a, b] for a, b in d["sources"]]
        st.append(grid(["What it is", "Where to find it"], rows,
                       [CONTENT_W * 0.34, CONTENT_W * 0.66]))
        st.append(Spacer(1, 8))
        st += callout("Honest limits of this document", [
            "It is not affiliated with Virtual University and carries no official status. Marks "
            "distribution, lecture scope and book lists are VU's to change without notice.",
            "The questions are practice questions written to the VU pattern and to the topics that "
            "recur in past papers. They are not leaked or reproduced past-paper content, and "
            "practising them is not a substitute for working actual past papers — which are widely "
            "available in student archives for free.",
            "Where a lecture title is genuinely generic in the official table of contents (for "
            "example a lecture titled only 'Examples'), the title is kept as-is rather than "
            "invented. Check the handout for the exact content of those lectures.",
        ], fill=BAND, border=PRIMARY)
        return st

    # -------------------------------------------------- assemble
    def build(self):
        doc = BaseDocTemplate(self.path, pagesize=A4,
                              leftMargin=LM, rightMargin=RM, topMargin=TM, bottomMargin=BM,
                              title=f"{self.code} {self.title} — VU Study Pack",
                              author="Study pack", subject=f"{self.code} syllabus, books, questions")
        frame = Frame(LM, BM, CONTENT_W, PAGE_H - TM - BM, id="main",
                      leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        doc.addPageTemplates([PageTemplate(id="main", frames=[frame], onPage=self.decorate)])
        story = []
        story += self.cover()
        story += self.how_to_use()
        story += self.books()
        story += self.syllabus()
        story += self.summaries()
        story += self.questions()
        story += self.strategy()
        story += self.sources()
        doc.build(story)
        return self.path


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    outdir = here
    os.makedirs(outdir, exist_ok=True)
    sys.path.insert(0, here)
    mods = sys.argv[1:] or ["cs301", "cs302", "mth301", "sta301"]
    for m in mods:
        data = importlib.import_module(f"data.{m}").COURSE
        path = Pack(data, outdir).build()
        print("built", path, os.path.getsize(path) // 1024, "KB")


if __name__ == "__main__":
    main()
