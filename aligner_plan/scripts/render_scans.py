#!/usr/bin/env python3
"""render_scans.py — orthographic splat renders of the 4 raw STLs (v2).

Dense point splatting: 1.2M samples x 2x2 px, depth-sorted z-buffer,
two-sided Lambert shading.

Views (raw frame: y occlusal-ish, z anterior, +x = patient's LEFT):
  occUp : from +y   occDn : from -y   front : from +z
  latL  : from +x   latR  : from -x

Outputs: aligner_plan/renders/{name}_{view}.png
"""
import os
import numpy as np
import trimesh
from PIL import Image, ImageDraw

ROOT = "/home/user/bin-suleman"
SRC = os.path.join(ROOT, "google_drive")
OUT = os.path.join(ROOT, "aligner_plan", "renders")
os.makedirs(OUT, exist_ok=True)

MESHES = [
    ("upper", "ANAS HAFIZUDIN ALIGNER UpperJawScan.stl", (255, 247, 226)),
    ("lower", "ANAS HAFIZUDIN ALIGNER LowerJawScan.stl", (243, 235, 255)),
    ("bite1", "ANAS HAFIZUDIN ALIGNER BiteScan.stl", (222, 246, 227)),
    ("bite2", "ANAS HAFIZUDIN ALIGNER BiteScan2.stl", (255, 235, 224)),
]

# view -> (image-right, image-up, eye-direction toward viewer)
VIEWS = {
    "occUp": (np.array([1.0, 0, 0]), np.array([0, 0, 1.0]), np.array([0, 1.0, 0])),
    "occDn": (np.array([1.0, 0, 0]), np.array([0, 0, -1.0]), np.array([0, -1.0, 0])),
    "front": (np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])),
    "latL": (np.array([0, 0, -1.0]), np.array([0, 1.0, 0]), np.array([1.0, 0, 0])),
    "latR": (np.array([0, 0, 1.0]), np.array([0, 1.0, 0]), np.array([-1.0, 0, 0])),
}
W = H = 760
MARGIN = 36
N_SPLAT = 1_200_000

def shade(normals, eye, base, key):
    L2 = np.array([0.5, -0.15, 0.65]); L2 /= np.linalg.norm(L2)
    facing = normals @ eye
    n = np.where(facing[:, None] >= 0, normals, -normals)   # two-sided
    d1 = np.clip(n @ key, 0, None)                          # view-relative key
    d2 = np.abs(n @ L2)
    head = np.clip(n @ eye, 0, None)                        # headlight fill
    lum = (0.34 + 0.60 * d1 + 0.16 * d2 + 0.10 * head) * 0.90
    lum *= np.where(facing >= 0, 1.0, 0.88)                 # slight depth cue
    col = np.array(base, dtype=np.float64)[None, :] * lum[:, None]
    return np.clip(col, 0, 255).astype(np.uint8)

def render(mesh, name, base, view, tag):
    pts, fidx = trimesh.sample.sample_surface(mesh, N_SPLAT)
    nrm = mesh.face_normals[fidx]
    R, U, E = VIEWS[view]
    x, y, depth = pts @ R, pts @ U, pts @ E
    x0, x1 = np.percentile(x, [0.3, 99.7])
    y0, y1 = np.percentile(y, [0.3, 99.7])
    span = max(x1 - x0, y1 - y0) * 1.05
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    sc = (W - 2 * MARGIN) / span
    px = ((x - cx) * sc + W / 2).astype(np.int32)
    py = ((cy - y) * sc + H / 2).astype(np.int32)
    ok = (px >= 1) & (px < W - 2) & (py >= 1) & (py < H - 2)
    px, py, depth, nrm = px[ok], py[ok], depth[ok], nrm[ok]
    key = 0.62 * E + 0.55 * U - 0.42 * R                   # raking key, upper-left of camera
    key = key / np.linalg.norm(key)
    cols = shade(nrm, E, base, key)
    order = np.argsort(depth)               # far first, near overwrites
    px, py, cols = px[order], py[order], cols[order]
    img = np.full((H, W, 3), 250, dtype=np.uint8)
    # 2x2 splat
    for ox in (0, 1):
        for oy in (0, 1):
            img[py + oy, px + ox] = cols
    im = Image.fromarray(img)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W - 1, H - 1], outline=(55, 55, 65), width=2)
    d.rectangle([6, 6, 8 + 7 * len(f"{name} - {tag}") + 60, 30],
                fill=(255, 255, 255), outline=(55, 55, 65))
    d.text((12, 11), f"{name} - {tag}", fill=(20, 20, 30))
    path = os.path.join(OUT, f"{name}_{view}.png")
    im.save(path)
    print("wrote", path, flush=True)

def main():
    for name, fn, base in MESHES:
        p = os.path.join(SRC, fn)
        if not os.path.exists(p):
            print("MISSING", fn, flush=True); continue
        mesh = trimesh.load(p, force="mesh")
        # per-mesh occlusal side: upper faces -y, lower faces +y, bites are records
        if name == "upper":
            occ = {"occUp": "basal side (+y)", "occDn": "occlusal side (-y)"}
        elif name == "lower":
            occ = {"occUp": "occlusal side (+y)", "occDn": "basal side (-y)"}
        else:
            occ = {"occUp": "from above (+y)", "occDn": "from below (-y)"}
        for view, tag in (( "occUp", occ["occUp"]),
                          ( "occDn", occ["occDn"]),
                          ("front", "front / anterior (+z)"),
                          ("latL", "patient's left (+x)"),
                          ("latR", "patient's right (-x)")):
            render(mesh, name, base, view, tag)

if __name__ == "__main__":
    main()
