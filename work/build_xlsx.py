"""Merge per-screenshot OCR results and build the deliverable .xlsx workbook.

Sheet 1  Master Data      - one row per unique Record ID (16 required columns)
Sheet 2  Extraction Issues - every incomplete / cropped / low-confidence /
                             conflicting / unreadable item, with its source
                             screenshot and the action taken.
Yellow fill = value is incomplete, cropped, truncated on screen, low
confidence, or in conflict between screenshots.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

PER_IMAGE = Path(sys.argv[1] if len(sys.argv) > 1 else "work/per_image.json")
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else
           "PowerApps_ServiceRecords_Extract.xlsx")

COLUMNS = [
    ("Sr. No.", 8, "num"),
    ("Record ID", 24, "text"),
    ("Contact Name", 24, "text"),
    ("Is Project Asset", 14, "text"),
    ("Account Type", 18, "text"),
    ("First Dispatched Date", 18, "text"),
    ("First Dispatched Time", 18, "text"),
    ("Appointment Date", 17, "text"),
    ("Appointment Time", 16, "text"),
    ("Reject Reason", 22, "text"),
    ("Satisfaction Code", 16, "text"),
    ("Without S-Code Reason", 22, "text"),
    ("Reopen Reason", 22, "text"),
    ("Mobile Phone", 15, "text"),
    ("Alternative Phone", 16, "text"),
    ("Detailed Address", 46, "text"),
]
FIELD_ORDER = [c[0] for c in COLUMNS][1:]
KEYMAP = {
    "Record ID": ("record_id",),
    "Contact Name": ("contact_name",),
    "Is Project Asset": ("is_project_asset",),
    "Account Type": ("account_type",),
    "First Dispatched Date": ("first_dispatched@date",),
    "First Dispatched Time": ("first_dispatched@time",),
    "Appointment Date": ("appointment@date",),
    "Appointment Time": ("appointment@time",),
    "Reject Reason": ("reject_reason",),
    "Satisfaction Code": ("satisfaction_code",),
    "Without S-Code Reason": ("without_scode_reason",),
    "Reopen Reason": ("reopen_reason",),
    "Mobile Phone": ("mobile_phone",),
    "Alternative Phone": ("alternative_phone",),
    "Detailed Address": ("detailed_address",),
}
PHONE_COLS = {"Mobile Phone", "Alternative Phone"}

YELLOW = PatternFill("solid", fgColor="FFFF00")
HDR_FILL = PatternFill("solid", fgColor="1F3864")
HDR_FONT = Font(bold=True, color="FFFFFF", size=11)
THIN = Side(style="thin", color="BFBFBF")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)


def clean_labelled(key, val):
    """Drop icon noise that Power Apps icons merge into the OCR line."""
    if key in ("contact_name", "account_type", "satisfaction_code") and val:
        toks = val.split()
        while toks and len(toks[0]) <= 2 and not toks[0].isalnum():
            toks.pop(0)
        while toks and len(toks[-1]) <= 2 and not toks[-1].isalnum():
            toks.pop()
        val = " ".join(toks)
    return val.strip()


def get_val(fields, spec):
    if "@" in spec:
        base, sub = spec.split("@")
        f = fields.get(base) or {}
        return str(f.get(sub, "") or "")
    f = fields.get(spec) or {}
    return str(f.get("v", "") or "")


def flags_for(fields, spec):
    base = spec.split("@")[0]
    f = fields.get(base) or {}
    out = []
    if f.get("lowconf"):
        out.append("low OCR confidence")
    if f.get("truncated"):
        out.append("truncated on screen")
    if f.get("cropped"):
        out.append("value at screen edge")
    if "@" in spec and not f.get("v") and f.get("state"):
        out.append("label visible, value not visible")
    return out


def main():
    per_image = json.load(open(PER_IMAGE))
    per_image.sort(key=lambda e: e["file"])
    groups = defaultdict(list)
    for e in per_image:
        rid = e.get("record_id") or f"UNKNOWN::{e['file']}"
        groups[rid].append(e)

    issues = []          # rows for the Extraction Issues sheet
    rows = []            # Master Data rows
    for rid, shots in sorted(groups.items(),
                             key=lambda kv: kv[1][0]["file"]):
        unknown = rid.startswith("UNKNOWN::")
        merged = {"Record ID": "" if unknown else rid}
        seen_vals = defaultdict(list)
        for col in FIELD_ORDER[1:]:
            specs = KEYMAP[col]
            best, best_q, flags = "", -1, []
            for spec in specs:
                for s in shots:
                    raw = clean_labelled(spec.split("@")[0], get_val(s["fields"], spec))
                    if not raw:
                        continue
                    f = s["fields"].get(spec.split("@")[0]) or {}
                    conf = f.get("conf", 1.0) or 0.0
                    penalty = (0.25 if f.get("lowconf") else 0) + \
                              (0.15 if f.get("truncated") else 0)
                    q = conf + min(len(raw), 90) / 400 - penalty
                    if q > best_q:
                        best, best_q = raw, q
                        flags = flags_for(s["fields"], spec)
                    seen_vals[col].append(raw)
            merged[col] = best
            merged[col + "__flags"] = flags

        # ---- conflict detection between screenshots of the same record
        for col, vals in seen_vals.items():
            uniq = {re.sub(r"\s+", " ", v).strip().lower() for v in vals}
            if len(uniq) > 1:
                keep = merged[col]
                others = [v for v in vals if v != keep]
                issues.append({
                    "rid": "" if unknown else rid,
                    "file": ", ".join(s["file"] for s in shots),
                    "field": col,
                    "issue": "Different values for the same Record ID across screenshots",
                    "observed": f"kept: {keep!r} | other: {others[0]!r}",
                    "action": "Kept the highest-confidence reading; verify in Power Apps",
                    "flag": True,
                })
                merged[col + "__flags"] = merged[col + "__flags"] + ["conflict"]
        # ---- per-screenshot issues (unreadable images, cropped fields, ids)
        for s in shots:
            for i in s.get("issues") or []:
                m = re.match(r"(\w+) (value sits|value is|truncated|looks)", i)
                fld = ""
                for col, specs in KEYMAP.items():
                    if any(spec.split("@")[0] == m.group(1) for spec in specs if m):
                        fld = col
                issues.append({
                    "rid": "" if unknown else (s.get("record_id") or ""),
                    "file": s["file"],
                    "field": fld or "-",
                    "issue": i,
                    "observed": (get_val(s["fields"], KEYMAP[fld][0]) if fld else "-"),
                    "action": "Highlighted in Master Data / left blank - not guessed",
                    "flag": True,
                })
        if unknown:
            merged["Record ID__flags"] = merged.get("Record ID__flags", []) + \
                ["record id not readable"]
        if unknown and not any(merged[c] for c in FIELD_ORDER[1:]):
            issues.append({"rid": "", "file": ", ".join(s["file"] for s in shots),
                           "field": "all",
                           "issue": "Screenshot contains no readable record data",
                           "observed": "-",
                           "action": "Skipped from Master Data - nothing verifiable",
                           "flag": True})
            continue
        # ---- rows whose labels were never visible at all stay blank; note the
        #      fields that no screenshot of this record ever showed.
        never = [c for c in FIELD_ORDER[1:]
                 if not merged[c] and not any(
                     (s["fields"].get(KEYMAP[c][0].split("@")[0]) or {}) for s in shots)]
        merged["_never"] = never
        merged["_shots"] = [s["file"] for s in shots]
        merged["_unknown"] = unknown
        rows.append(merged)

    # ============================================================ workbook
    wb = Workbook()
    ws = wb.active
    ws.title = "Master Data"
    ws.append([c[0] for c in COLUMNS])
    for i, (title, width, _k) in enumerate(COLUMNS, start=1):
        cell = ws.cell(row=1, column=i)
        cell.fill, cell.font = HDR_FILL, HDR_FONT
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = BORDER
        ws.column_dimensions[get_column_letter(i)].width = width
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = "A2"

    for n, m in enumerate(rows, start=1):
        vals = [n] + [m[c] for c in FIELD_ORDER]
        ws.append(vals)
        r = ws.max_row
        for i, (title, width, kind) in enumerate(COLUMNS, start=1):
            cell = ws.cell(row=r, column=i)
            cell.border = BORDER
            if kind == "text" and i > 1:
                cell.number_format = "@"                      # keep as text
            if title == "Detailed Address":
                cell.alignment = Alignment(wrap_text=True, vertical="top")
            elif title in ("Record ID", "Contact Name", "Reject Reason",
                           "Satisfaction Code", "Without S-Code Reason",
                           "Reopen Reason", "Account Type"):
                cell.alignment = Alignment(wrap_text=True, vertical="top")
            else:
                cell.alignment = Alignment(horizontal="center" if i == 1 else "left",
                                           vertical="top")
            if m.get(f"{title}__flags"):
                cell.fill = YELLOW
        if m["_unknown"]:
            ws.cell(row=r, column=2).fill = YELLOW

    # ---- automatic column width adjustment from actual content
    for i, (title, width, kind) in enumerate(COLUMNS, start=1):
        mx = len(title)
        for r in range(2, ws.max_row + 1):
            v = ws.cell(row=r, column=i).value
            if v is None:
                continue
            longest = max(len(x) for x in str(v).split("\n"))
            mx = max(mx, longest)
        wrap = title in ("Detailed Address", "Reject Reason", "Without S-Code Reason",
                         "Reopen Reason", "Contact Name", "Satisfaction Code",
                         "Account Type")
        ws.column_dimensions[get_column_letter(i)].width = min(mx + 3, 58 if wrap else 34)

    ws.auto_filter.ref = f"A1:{get_column_letter(len(COLUMNS))}{ws.max_row}"

    wis = wb.create_sheet("Extraction Issues")
    heads = ["Record ID", "Screenshot file(s)", "Field", "Issue type",
             "Observed value", "Action taken"]
    wis.append(heads)
    for i, h in enumerate(heads, start=1):
        c = wis.cell(row=1, column=i)
        c.fill, c.font = HDR_FILL, HDR_FONT
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = BORDER
    for it in sorted(issues, key=lambda x: (x["rid"], x["file"], x["field"])):
        wis.append([it["rid"], it["file"], it["field"], it["issue"],
                    it["observed"], it["action"]])
        for i in range(1, len(heads) + 1):
            c = wis.cell(row=wis.max_row, column=i)
            c.alignment = Alignment(wrap_text=True, vertical="top")
            c.border = BORDER
        wis.cell(row=wis.max_row, column=4).fill = YELLOW
    wis.auto_filter.ref = f"A1:F{wis.max_row}"
    wis.freeze_panes = "A2"
    for i, w in enumerate([24, 42, 20, 40, 42, 42], start=1):
        wis.column_dimensions[get_column_letter(i)].width = w

    wb.save(OUT)

    # ---------------- console summary + auto column widths pass
    print(f"records: {len(rows)}   screenshots: {len(per_image)}   "
          f"issues: {len(issues)}")
    filled = defaultdict(int)
    for m in rows:
        for c in FIELD_ORDER:
            if m[c]:
                filled[c] += 1
    for c in FIELD_ORDER:
        print(f"  {c:24s} {filled[c]:>4d} / {len(rows)}")
    dup = [m for m in rows if len(m["_shots"]) > 1]
    print(f"records covered by more than one screenshot: {len(dup)}")


if __name__ == "__main__":
    main()
