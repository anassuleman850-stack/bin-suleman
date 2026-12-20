import sys
from rapidocr_onnxruntime import RapidOCR
eng = RapidOCR()
for p in sys.argv[1:]:
    print("="*80); print(p)
    res,_ = eng(p)
    for box,t,c in res or []:
        ys=[q[1] for q in box]; xs=[q[0] for q in box]
        print(f"  y={min(ys):5.0f} x={min(xs):5.0f} c={c:.2f} | {t}")
