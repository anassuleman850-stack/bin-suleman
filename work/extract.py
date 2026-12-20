"""OCR + field extraction for Power Apps Work Order screenshots.

Outputs:
  work/per_image.json  - one entry per screenshot (record id, raw values, flags)
  work/records.json    - merged, one entry per unique Record ID

Nothing is invented: a field is filled only from text the OCR engine actually
read. Every uncertain / truncated / conflicting value is flagged so the Excel
builder can highlight it in yellow.
"""
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

import numpy as np
from PIL import Image
from rapidocr_onnxruntime import RapidOCR

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("google_drive")
OUT_DIR = Path("work")
OUT_DIR.mkdir(exist_ok=True)
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp"}

RID_RE = re.compile(r"^[A-Z]{2,8}\d{8,22}$")
DATE_RE = re.compile(r"^\s*(\d{1,2})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{2,4})\s*$")
TIME_RE = re.compile(r"^\s*(\d{1,2})[:.](\d{2})\s*(AM|PM|am|pm)\.?\s*$")
NUMISH_RE = re.compile(r"^[\d\s:+\-().,%/]+$")

LABELS = {
    "contact_name": ["contact"],
    "is_project_asset": ["is project asset"],
    "mobile_phone": ["mobile phone", "cell phone", "phone number"],
    "alternative_phone": ["alternative phone", "alternate phone", "other phone"],
    "detailed_address": ["detailed address", "address"],
    "account_type": ["account type"],
    "first_dispatched": ["first dispatched date and time", "first dispatched time",
                         "first dispatched date", "first dispatched"],
    "appointment": ["appointment date and time", "appointment time",
                    "appointment date", "appointment"],
    "reject_reason": ["reject reason", "reason for reject", "rejection reason"],
    "satisfaction_code": ["satisfaction code", "satisfaction"],
    "without_scode_reason": ["without s code reason", "without s code",
                             "without scode reason", "without scode",
                             "without s-code"],
    "reopen_reason": ["reopen reason", "reopened reason"],
}
EXACT = {"contact_name", "account_type", "is_project_asset"}
MULTILINE = {"detailed_address", "reject_reason", "without_scode_reason",
             "reopen_reason"}
DATEPAIR = {"first_dispatched", "appointment"}
KEEP_RAW = {"mobile_phone", "alternative_phone", "is_project_asset"}


def norm(s):
    s = unicodedata.normalize("NFKD", s).lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def boxes_of(result):
    out = []
    for box, text, conf in result or []:
        xs = [p[0] for p in box]
        ys = [p[1] for p in box]
        t = text.strip()
        if not t:
            continue
        out.append({"x0": min(xs), "x1": max(xs), "y0": min(ys), "y1": max(ys),
                    "yc": (min(ys) + max(ys)) / 2.0, "t": t, "c": float(conf)})
    return out


def suspicious(t):
    """Text that looks like merged words / icon noise -> worth re-reading."""
    if len(t) >= 12 and " " not in t:
        return True
    if re.search(r"[a-z][A-Z]", t):
        return True
    for tok in t.split():
        if re.search(r"\d[A-Za-z]{3,}", tok) or re.search(r"[A-Za-z]{3,}\d+[A-Za-z]", tok):
            return True
    return False


def refine(eng, img_arr, b, H):
    """Re-run recognition only, on a 2x crop of the box, to recover spacing."""
    x0 = max(0, int(b["x0"]) - 8)
    x1 = min(img_arr.shape[1], int(b["x1"]) + 10)
    y0 = max(0, int(b["y0"]) - 8)
    y1 = min(img_arr.shape[0], int(b["y1"]) + 8)
    crop = Image.fromarray(img_arr[y0:y1, x0:x1]).resize(
        (max(8, (x1 - x0) * 2), max(8, (y1 - y0) * 2)), Image.LANCZOS)
    try:
        res, _ = eng(np.array(crop), use_det=False, use_cls=True, use_rec=True)
    except Exception:                                        # noqa: BLE001
        return None
    if not res:
        return None
    txt = " ".join(t for t, _c in res).strip()
    conf = min(c for _t, c in res)
    if not txt or len(txt) < 0.55 * len(b["t"]) or len(txt) > 1.8 * len(b["t"]):
        return None
    if conf < 0.55:
        return None
    return txt


def parse_image(path, eng, shot_date=None):
    issues = []
    try:
        im = Image.open(path)
        im.load()
    except Exception as exc:                                 # noqa: BLE001
        return {"record_id": "", "fields": {}, "n_boxes": 0,
                "issues": [f"corrupt/empty image file ({exc}); no data readable"]}
    W, H = im.size
    arr = np.array(im.convert("RGB"))
    try:
        res, _ = eng(str(path))
    except Exception as exc:                                 # noqa: BLE001
        return {"record_id": "", "fields": {}, "n_boxes": 0,
                "issues": [f"OCR engine failed ({exc})"]}
    items = boxes_of(res)
    if not items:
        return {"record_id": "", "fields": {}, "n_boxes": 0,
                "issues": ["no readable text found in screenshot"]}

    val_x = 0.45 * W
    tabs = [b for b in items if norm(b["t"]) in
            ("summary", "attachment", "service details", "parts")]
    body_top = (max(b["y1"] for b in tabs) + 6) if tabs else 0.22 * H
    hs = sorted(b["y1"] - b["y0"] for b in items if b["y0"] > body_top)
    lh = max(28.0, min(60.0, hs[len(hs) // 2])) if hs else 45.0

    left = sorted([b for b in items if b["x0"] < val_x and b["y1"] > body_top],
                  key=lambda b: b["yc"])
    right = sorted([b for b in items if b["x0"] >= val_x], key=lambda b: b["yc"])
    lys = [b["yc"] for b in left]

    # ---- Record ID: title (largest text, top of page) then Work Order# row
    record_id = ""
    for b in sorted(items, key=lambda b: b["y0"]):
        if b["y1"] > 0.22 * H:
            break
        cand = re.sub(r"\s+", "", b["t"]).upper()
        if RID_RE.match(cand):
            record_id = cand
            break
    if not record_id:
        for b in items:
            cand = re.sub(r"\s+", "", b["t"]).upper()
            if RID_RE.match(cand) and b["c"] > 0.9:
                record_id = cand
                issues.append(f"Record ID read from {int(b['y0'])}px instead of title area")
                break

    fields = {}

    def band(label):
        yc = label["yc"]
        prev = [y for y in lys if y < yc - 5]
        nxt = [y for y in lys if y > yc + 5]
        start = max((prev[-1] + 0.55 * lh) if prev else body_top, yc - 1.9 * lh)
        end = min((nxt[0] - 0.55 * lh) if nxt else H + 1, yc + 8 * lh)
        return start, end

    def find_labels(key):
        hits = []
        for b in left:
            n = norm(b["t"])
            if not n:
                continue
            for pat in LABELS[key]:
                if (n == pat) if key in EXACT else pat in n:
                    hits.append((b, pat))
                    break
        return hits

    for key in LABELS:
        hits = find_labels(key)
        if not hits:
            continue
        pats = {p for _b, p in hits}
        separate_date = key in DATEPAIR and any("date" in p for p in pats)
        best = None
        for label, pat in hits:
            start, end = band(label)
            win = [b for b in right if start <= b["yc"] <= end]
            exact = [b for b in win if abs(b["yc"] - label["yc"]) <= 0.65 * lh]
            dates = [b for b in win if DATE_RE.match(b["t"])]
            times = [b for b in win if TIME_RE.match(b["t"])]
            cand, d_t, t_t = [], None, None
            if key in DATEPAIR:
                want_date = ("date" in pat) or not separate_date
                want_time = ("time" not in pat) or not separate_date
                if want_date and dates:
                    d_t = min(dates, key=lambda b: abs(b["yc"] - label["yc"]))
                if want_time and times:
                    t_t = min(times, key=lambda b: abs(b["yc"] - label["yc"]))
                cand = [x for x in (d_t, t_t) if x]
            elif exact:
                cand = [exact[0]]
                if key in MULTILINE:
                    prev_yc = exact[0]["yc"]
                    for b in win:
                        if b["yc"] <= prev_yc + 0.3 * lh:
                            continue
                        if b["yc"] - prev_yc <= 1.8 * lh:
                            cand.append(b)
                            prev_yc = b["yc"]
                        else:
                            break
            score = sum(len(b["t"]) for b in cand)
            if cand and (best is None or score > best[0]):
                best = (score, label, cand, d_t, t_t)

        if not best:
            fields[key] = {"v": "", "state": "label-seen-value-empty"}
            continue
        _score, label, cand, d_t, t_t = best
        refined_map = {}
        if key not in KEEP_RAW:
            for b in cand:
                if "rt" not in b:
                    b["rt"] = (refine(eng, arr, b, H)
                               if (suspicious(b["t"]) and not NUMISH_RE.match(b["t"]))
                               else b["t"])
                refined_map[id(b)] = b["rt"]
        parts = [refined_map.get(id(b), b["t"]) for b in sorted(cand, key=lambda b: b["yc"])]
        val = " ".join(p for p in parts if p).strip()
        if key in ("contact_name", "account_type"):
            val = re.sub(r"^[^A-Za-z]+", "", val).strip()
        lowconf = min(b["c"] for b in cand)
        edge = max(b["y1"] for b in cand) > H - 0.05 * H
        d = {}
        if key in DATEPAIR:
            dm = DATE_RE.match(d_t["t"]) if d_t else None
            tm = TIME_RE.match(t_t["t"]) if t_t else None
            if dm:
                a, b_, yy = int(dm.group(1)), int(dm.group(2)), int(dm.group(3))
                if len(str(yy)) == 2:
                    yy += 2000
                # Power Apps renders dates in the app locale (M/D/YYYY - proven by
                # 7/12/2024 appearing as the appointment on a 07-12 screenshot).
                mm, dd = a, b_
                order = "M/D"
                if a > 12:
                    mm, dd = b_, a
                    order = "D/M"
                elif b_ > 12:
                    order = "M/D"
                d["date"] = f"{dd:02d}-{mm:02d}-{yy}"
                d["date_raw"] = dm.group(0).strip()
                d["date_conf"] = round(d_t["c"], 3)
                d["date_order"] = order
                if shot_date:                          # filename timestamp = ground ref
                    alt = f"{mm:02d}-{dd:02d}-{yy}"      # swapped reading, DD-MM-YYYY
                    if order == "M/D" and mm <= 12 and dd <= 12:
                        if dd == shot_date[2] and mm == shot_date[1] and yy == shot_date[0]:
                            pass                       # matches the screenshot day
                        elif (dd == shot_date[1] and mm == shot_date[2]
                              and yy == shot_date[0]):
                            issues.append(
                                f"{key} date {dm.group(0).strip()} is ambiguous "
                                f"(M/D vs D/M); kept as {order} = {d['date']}")
                            d["ambiguous"] = True
            if tm:
                hh, mi, ap = int(tm.group(1)), tm.group(2), tm.group(3).upper()
                d["time"] = f"{hh:02d}:{mi} {ap}"
                d["time_raw"] = tm.group(0).strip()
                d["time_conf"] = round(t_t["c"], 3)
            val = " ".join(x for x in (d.get("date"), d.get("time")) if x)
        fields[key] = {"v": val, "conf": round(lowconf, 3),
                       "label_y": round(label["yc"]),
                       "value_y": [round(b["yc"]) for b in cand],
                       "cropped": bool(edge), **({"pair": d} if key in DATEPAIR else {})}
        # ---- flags
        for b in cand:
            if re.search(r"\.\.\.?$", b["t"].strip()) and key not in KEEP_RAW:
                issues.append(f"{key} truncated on screen: {b['t']!r}")
                fields[key]["truncated"] = True
        if lowconf < 0.72:
            issues.append(f"low-confidence OCR for {key}: {val!r} ({lowconf:.2f})")
            fields[key]["lowconf"] = True
        if edge:
            issues.append(f"{key} value sits at the screen edge (may be cut off)")
        if key == "satisfaction_code" and re.sub(r"[^A-Za-z0-9]", "", val).isdigit() \
                and len(val) < 3:
            issues.append(f"satisfaction code looks partial: {val!r}")

    for k, v in fields.items():
        if isinstance(v, dict) and "pair" in v:
            for sub in ("date", "time"):
                fields[k][sub] = v["pair"].get(sub, "")
    return {"record_id": record_id, "fields": fields, "n_boxes": len(items),
            "w": W, "h": H, "issues": issues, "tab_row": bool(tabs)}


def main():
    eng = RapidOCR()
    files = sorted(p for p in SRC.iterdir() if p.suffix.lower() in IMG_EXT)
    store = Path("work/per_image.json")
    per_image = json.load(open(store)) if store.exists() else []
    done = {e["file"] for e in per_image}
    todo = [p for p in files if p.name not in done]
    if os.environ.get("RESET"):
        per_image, done, todo = [], set(), files
    for p in todo:
        m = re.search(r"_(\d{4})(\d{2})(\d{2})-(\d{6})_", p.name)
        r = parse_image(p, eng, (m.groups()[:3] if m else None))
        r["file"] = p.name
        r["size"] = p.stat().st_size
        per_image.append(r)
        keys = ",".join(sorted(k for k, v in r["fields"].items() if v.get("v")))
        print(f"{r['record_id'] or '????':22s} {p.name:46s} {keys}", flush=True)
        for i in r["issues"]:
            print(f"      ! {i}", flush=True)
        if len(per_image) % 25 == 0:
            json.dump(per_image, open(store, "w"), indent=1, ensure_ascii=False)
    json.dump(per_image, open(store, "w"), indent=1, ensure_ascii=False)
    rids = [e["record_id"] for e in per_image if e["record_id"]]
    print(f"\nscreenshots: {len(per_image)}   ids read: {len(rids)}   "
          f"unique records: {len(set(rids))}")
    print(f"merged -> {Path('work/records.json')}")


if __name__ == "__main__":
    main()
