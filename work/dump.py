import sys, json
from rapidocr_onnxruntime import RapidOCR
from PIL import Image
eng = RapidOCR()
for p in sys.argv[1:]:
    im = Image.open(p)
    print("="*90); print(p, im.size)
    res, _ = eng(p)
    if not res:
        print("NO TEXT"); continue
    for box, text, conf in res:
        xs=[pt[0] for pt in box]; ys=[pt[1] for pt in box]
        print(f"y0={min(ys):6.0f} y1={max(ys):6.0f} x0={min(xs):6.0f} x1={max(xs):6.0f} h={max(ys)-min(ys):4.0f} c={conf:.2f} | {text}")
