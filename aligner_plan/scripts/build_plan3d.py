"""Build data for the interactive 3D treatment plan:
   - per-tooth crown point clouds (local coords + normals), decimated
   - per-stage per-tooth movement deltas (the treatment staging design)
   - measurement tables + plan facts
Writes plan_data.js (const PLAN_DATA = {...}) consumed by plan3d_template.html.
"""
import numpy as np, json, base64, trimesh, os

d = '/home/user/bin-suleman/aligner_plan/data'
out = '/home/user/bin-suleman/aligner_plan'

MEAS = json.load(open(f'{d}/measurements.json'))

TEETH = {a['name'] if False else k: v for k, v in []}  # placeholder
TEETH = {
    'lower': [('47', -53.0, -42.8), ('46', -42.8, -32.0), ('45', -32.0, -23.4),
              ('44', -23.4, -17.0), ('43', -17.0, -12.0), ('42', -12.0, -6.9), ('41', -6.9, -0.85), ('31', -0.85, 5.2), ('32', 5.2, 10.5),
              ('33', 10.5, 16.0), ('34', 16.0, 22.2), ('35', 22.2, 30.6), ('36', 30.6, 41.3), ('37', 41.3, 52.0)],
    'upper': [('16', -46.5, -35.9), ('15', -35.9, -30.0), ('14', -30.0, -22.8),
              ('13', -22.8, -15.6), ('12', -15.6, -9.6), ('11', -9.6, -1.5), ('21', -1.5, 6.8), ('22', 6.8, 12.2),
              ('23', 12.2, 20.6), ('24', 20.6, 27.8), ('25', 27.8, 33.9), ('26', 33.9, 45.5)],
}
# clinical crown heights by tooth type (visual readings from grid_*_front.png)
H = {('lower', 'inc'): 8.0, ('lower', 'can'): 8.5, ('lower', 'pre'): 7.0, ('lower', 'mol'): 6.5,
     ('upper', 'inc'): 8.5, ('upper', 'can'): 9.0, ('upper', 'pre'): 7.5, ('upper', 'mol'): 7.0}


def ttype(fdi):
    d_ = int(fdi[-1])
    return 'inc' if d_ in (1, 2) else 'can' if d_ == 3 else 'pre' if d_ in (4, 5) else 'mol'


def load_arch(nm):
    z = np.load(f'{d}/unwrap_{nm}.npz')
    cl, sp = z['centerline'], z['s_psi']
    tx = np.gradient(cl[:, 0]); tz = np.gradient(cl[:, 1])
    tl = np.hypot(tx, tz); tx /= tl; tz /= tl
    nx, nz = -tz, tx
    m = trimesh.load(f'{d}/{nm}_dental.stl')
    V = np.asarray(m.vertices, float)
    Nrm = np.asarray(m.vertex_normals, float)
    V2 = V[:, [0, 2]]
    idx = np.empty(len(V), int)
    for i in range(0, len(V), 15000):
        j = min(len(V), i + 15000)
        dd = ((V2[i:j, None, :] - cl[None, :, :]) ** 2).sum(-1)
        idx[i:j] = dd.argmin(1)
    sv = sp[idx]
    tv = ((V2 - cl[idx]) * np.stack([nx, nz], 1)[idx]).sum(1)
    return dict(V=V, N=Nrm, s=sv, t=tv, cl=cl, sp=sp, nx=nx, nz=nz)


def decimate(P, N, vox=0.25):
    """Keep one point per voxel (first occurrence)."""
    key = np.round(P / vox).astype(np.int64)
    _, first = np.unique(key, axis=0, return_index=True)
    return np.sort(first)


clouds = {}
origins = {}
for nm in ['lower', 'upper']:
    A = load_arch(nm)
    rows = MEAS[nm]['teeth']
    by = {r['fdi']: r for r in rows}
    clouds[nm] = []
    for fdi, s0, s1 in TEETH[nm]:
        r = by[fdi]
        cy = r['crown_y']
        h = H[(nm, ttype(fdi))]
        slab = (A['s'] >= s0 + 0.5) & (A['s'] <= s1 - 0.5) & (np.abs(A['t']) <= 7.5)
        if nm == 'lower':
            keep = slab & (A['V'][:, 1] >= cy - h)
        else:
            keep = slab & (A['V'][:, 1] <= cy + h)
        P = A['V'][keep]; Nn = A['N'][keep]
        if len(P) < 60:                      # fallback: relax the y-cut
            keep = slab
            P = A['V'][keep]; Nn = A['N'][keep]
        sel = decimate(P, Nn)
        P, Nn = P[sel], Nn[sel]
        c = P.mean(0)
        pl = P - c
        clouds[nm].append(dict(fdi=fdi, n=len(P),
                               pos=pl.astype(np.float32),
                               nrm=Nn.astype(np.float32),
                               c=c.astype(np.float64)))
        print(nm, fdi, len(P), 'pts')

# ---------- staging design ----------
# per-tooth total movement design; directions from the arch geometry
def arch_dirs(nm, s_c):
    z = np.load(f'{d}/unwrap_{nm}.npz')
    cl, sp = z['centerline'], z['s_psi']
    tx = np.gradient(cl[:, 0]); tz = np.gradient(cl[:, 1])
    tl = np.hypot(tx, tz); tx /= tl; tz /= tl
    nx, nz = -tz, tx
    return (float(np.interp(s_c, sp, nx)), float(np.interp(s_c, sp, nz)),   # buccal (+t)
            float(np.interp(s_c, sp, tx)), float(np.interp(s_c, sp, tz)))   # +s


# expansion amplitudes (buccal, mm) by tooth
EXP = {'lower': {'41': 0.6, '31': 0.6, '42': 0.8, '32': 0.8, '43': 1.2, '33': 1.2,
                 '44': 0.7, '34': 0.7, '45': 0.3, '35': 0.3},
       'upper': {'11': 0.3, '21': 0.3, '12': 0.4, '22': 0.4, '13': 0.4, '23': 0.4,
                 '14': 0.2, '24': 0.2}}
# irregularity corrections: target = arc + expansion; move = exp - residual(t)
IRREG = {nm: {r['fdi']: r for r in MEAS[nm]['teeth']} for nm in ('lower', 'upper')}
IRREG_T = {}
for nm in ('lower', 'upper'):
    irr = MEAS[nm].get('anterior_irregularity') or {}
    res = irr.get('residuals', {})
    IRREG_T[nm] = {k: -v for k, v in res.items()}     # move in t = -residual

# distal slides (midline correction + left-segment Class III):
#   upper: left quadrant slides distally (+s) -- progressive
#   lower: right quadrant slides distally (-s) -- progressive
SLIDE_U = {'21': 1.5, '22': 1.2, '23': 0.9, '24': 0.6, '25': 0.3}      # mm along +s
SLIDE_L = {'41': 0.8, '42': 0.64, '43': 0.48, '44': 0.32, '45': 0.16}  # mm along -s

# small derotations (deg, schematic) and vertical settling (mm)
ROT = {'lower': {'42': 4.0, '41': -3.0, '31': 3.5, '32': -3.0, '43': -2.5, '34': 2.5},
       'upper': {'12': -4.0, '11': 3.0, '21': -3.0, '22': 3.5, '24': -2.5, '25': 2.5}}
SETTLE_MOL = 0.3   # posterior extrusion in the last stages

# stage windows (0 = setup, 1..16 = aligner stages)
WINDOWS = dict(expand=(1, 6), align=(1, 5), slideU=(3, 9), slideL=(5, 9),
               detail=(8, 12), settle=(13, 16))


def stage_weights(w0, w1, n=16):
    """triangular-ish weight distribution over stages w0..w1 (1-based)"""
    w = np.zeros(n + 1)
    ks = np.arange(w0, w1 + 1)
    # smooth bump: half-cosine
    if len(ks) == 1:
        w[ks[0]] = 1.0
    else:
        x = (ks - w0) / (w1 - w0)
        wv = 0.5 - 0.5 * np.cos(2 * np.pi * np.clip(x, 0, 1))
        wv = np.maximum(wv, 0.15)
        wv = wv / wv.sum()
        w[ks] = wv
    return w


W = {k: stage_weights(*v) for k, v in WINDOWS.items()}

N_STAGES = 16
stage_delta = {nm: {t[0]: np.zeros((N_STAGES + 1, 6)) for t in TEETH[nm]}
               for nm in ('lower', 'upper')}

for nm in ('lower', 'upper'):
    for fdi, s0, s1 in TEETH[nm]:
        s_c = 0.5 * (s0 + s1)
        nx, nz, tx, tz = arch_dirs(nm, s_c)
        tot = np.zeros(6)   # dx,dy,dz (world) accumulated per movement type, applied per window
        movs = []           # (window, vector xyz, rot_y deg)
        exp = EXP[nm].get(fdi, 0.0)
        if exp:
            movs.append(('expand', np.array([nx * exp, 0.0, nz * exp]), 0.0))
        rt = IRREG_T[nm].get(fdi, 0.0)
        if abs(rt) > 0.05:
            movs.append(('align', np.array([nx * rt, 0.0, nz * rt]), 0.0))
        if nm == 'upper' and fdi in SLIDE_U:
            movs.append(('slideU', np.array([tx * SLIDE_U[fdi], 0.0, tz * SLIDE_U[fdi]]), 0.0))
        if nm == 'lower' and fdi in SLIDE_L:
            # distal on the right = -s direction
            movs.append(('slideL', np.array([-tx * SLIDE_L[fdi], 0.0, -tz * SLIDE_L[fdi]]), 0.0))
        # midline follow: the opposite quadrant shifts rigidly to keep the midline contact
        if nm == 'upper' and int(fdi[0]) == 1:      # upper right quadrant (11..16): +s follow
            movs.append(('slideU', np.array([tx * 1.5, 0.0, tz * 1.5]), 0.0))
        if nm == 'lower' and int(fdi[0]) == 3:      # lower left quadrant (31..37): -s follow
            movs.append(('slideL', np.array([-tx * 0.8, 0.0, -tz * 0.8]), 0.0))
        ry = ROT[nm].get(fdi, 0.0)
        if ry:
            movs.append(('detail', np.zeros(3), ry))
        if ttype(fdi) == 'mol' and fdi[-1] in '6':
            dy = SETTLE_MOL if nm == 'lower' else -SETTLE_MOL   # extrude toward occlusal
            movs.append(('settle', np.array([0.0, dy, 0.0]), 0.0))
        for win, vec, rot in movs:
            wv = W[win]
            for st in range(1, N_STAGES + 1):
                if wv[st]:
                    stage_delta[nm][fdi][st, :3] += vec * wv[st]
                    stage_delta[nm][fdi][st, 5] += rot * wv[st]   # rot about y (index5)

# pack clouds to base64 int16 (0.01 mm) + int8 normals
def b16(a, scale=100.0):
    q = np.clip(np.round(a * scale), -32768, 32767).astype('<i2')
    return base64.b64encode(q.tobytes()).decode()


def b8(a):
    q = np.clip(np.round(a * 127), -127, 127).astype('i1')
    return base64.b64encode(q.tobytes()).decode()


data = dict(n_stages=N_STAGES, arches={}, measurements=MEAS, windows={k: list(v) for k, v in WINDOWS.items()})
for nm in ('lower', 'upper'):
    teeth = []
    for i, cd in enumerate(clouds[nm]):
        fdi = cd['fdi']
        teeth.append(dict(fdi=fdi, n=cd['n'],
                          pos=b16(cd['pos']), nrm=b8(cd['nrm']),
                          c=[round(float(x), 3) for x in cd['c']],
                          delta=[[round(float(x), 4) for x in row]
                                 for row in stage_delta[nm][fdi]]))
    data['arches'][nm] = teeth

# staging table text (per stage, both arches)
STAGE_TEXT = {
    0: 'Setup — as-scanned positions (records verified).',
    1: 'Lower: begin anterior expansion + alignment. Upper: leveling begins.',
    2: 'Lower: expansion/derotation continue. Upper: anterior alignment.',
    3: 'Upper: start left-segment distal slide (midline + left Class III correction, IPR 0.4 mm).',
    4: 'Lower: expansion ~60 %. Upper: left distal slide continues.',
    5: 'Lower: begin right-quadrant distal slide (midline correction, IPR 0.4 mm).',
    6: 'Lower: expansion complete. Upper: left slide in progress.',
    7: 'Upper: left segment ~1 mm distalized. Lower: right slide continues.',
    8: 'Detailing begins — small derotations (schematic) both arches.',
    9: 'Midline correction ~70 % complete (target ≤ 1 mm residual).',
    10: 'Upper: left segment ~1.5 mm distalized (Class III tendency corrected).',
    11: 'Lower: anterior alignment finishing; arch coordination.',
    12: 'Detailing — final derotations and arch form refinement.',
    13: 'Finishing: posterior settling begins (light extrusion ~0.3 mm).',
    14: 'Settling continues; check occlusal contacts.',
    15: 'Final detailing; overjet 2–2.4 mm / overbite ~1.75 mm maintained.',
    16: 'Stage 16 — records for refinement; then retention.',
}
data['stage_text'] = {str(k): v for k, v in STAGE_TEXT.items()}

with open(f'{out}/plan_data.js', 'w') as f:
    f.write('const PLAN_DATA = ')
    json.dump(data, f, separators=(',', ':'))
    f.write(';\n')
sz = os.path.getsize(f'{out}/plan_data.js')
print('plan_data.js', round(sz / 1e6, 2), 'MB')
