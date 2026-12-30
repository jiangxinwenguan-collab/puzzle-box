"""主角的零件（Blender 從零做）。用法：pip 裝 bpy 之後  python mist/tools/blender/hero.py
每個零件一個檔，放在 mist/src/actor/29zy9m1～（不要手改，改這支再跑一次）：
  body_f 臉、耳朵、前臂、手    hair_* 髮型，可以互換    wear_* 衣服    arm_* 武器和鞘
顏色不寫死：每個點記「哪種材質、深淺 0～3、環境陰影」，髮色、膚色、衣服顏色由遊戲裡的 29zy9e 的 PALS 決定。
做法：頭用一圈圈控制點細分曲面；衣服裁成布片做布料模擬；頭髮一束一束排；最後算環境陰影。"""
import os, sys, json, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../src/actor/'); RG = Rig(os.path.join(HERE, 'rig.json')); J = RG.j; C = RG.C
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = np.random.default_rng(7)
MATS = ['skin', 'hair', 'coat', 'cream', 'accent', 'leather', 'boot', 'pant', 'gold', 'lining', 'steel', 'gem', 'ribbon']   # 跟 29zy9e 的 MATS 同順序
SKIN, HAIR, BLUE, CREAM, RED, LEA, BOOT, PANT, GOLDS, DARK, STEEL, GEM, RIB = MATS
def ramp(mat, t): t = np.clip(np.atleast_1d(np.asarray(t, float)), 0, 3); return np.stack([np.full(len(t), MATS.index(mat), float), t, np.ones(len(t))], 1)
def flat(m, mat, t=2.): m.c = ramp(mat, np.full(len(m.p), t)); return m
def shade(m, k): m.c[:, 2] *= k
def side(m): q = M(m.p * [-1, 1, 1], [f[::-1] for f in m.f], m.uv); q.c = None if m.c is None else m.c.copy(); q.w = None if m.w is None else {(k[:-1] + 'R' if k.endswith('L') else k): v for k, v in m.w.items()}; return q

# ---------- 軀幹的輪廓：高度 → 半寬、半厚、前後中心 ----------
TY = [-.33, -.29, -.24, -.20, -.165, -.13, -.08, -.03, .015, .045, .070, .095]
TW_ = [.072, .082, .080, .067, .054, .058, .069, .077, .076, .063, .043, .036]; TD = [.056, .066, .066, .056, .049, .052, .060, .062, .058, .050, .040, .036]; TZ = [-.006, -.008, -.008, -.006, -.004, -.002, .001, .002, .000, -.003, -.003, .000]
prof = lambda y: (interp(y, TY, TW_), interp(y, TY, TD), interp(y, TY, TZ))
def torso(y0, y1, off, k=40, n=20, a0=0, a1=TAU, cu=True):
    def fn(u, v): y = lerp(y0, y1, v); w, d, z = prof(y); a = a0 + (a1 - a0) * u; return np.stack([np.sin(a) * (w + off), y, z + np.cos(a) * (d + off)], 1)
    return grid(k, n, fn, cu)
def wt_torso(p):
    y = p[:, 1]; c = ss(-.17, -.09, y); h = 1 - ss(-.26, -.19, y); return {'chest': c, 'spine': (1 - c) * (1 - h), 'hip': h}

# ---------- 手臂、腿的骨頭線 ----------
uL, eL, wL = J['uaL'], J['laL'], J['haL']; ud, fd = nz(eL - uL), nz(wL - eL); hd_ = nz(J['eL'] - wL)
hL, kL, aL = J['ulL'], J['llL'], J['ftL']
def limb_w(p, a, b, c, names, r=.03):
    """關節兩邊慢慢換骨頭"""
    d1, d2 = nz(b - a), nz(c - b); n = nz(d1 + d2); t = (p - b) @ n; k = ss(-r, r, t); return {names[0]: 1 - k, names[1]: k}

def collider():
    leg = tube([hL + [0, .02, 0], (hL + kL) / 2, kL, (kL + aL) / 2, aL], lambda t: (interp(t, [0, .5, 1], [.048, .046, .048]),) * 2, 14, 14); arm = tube([uL + ud * -.01, eL, wL], lambda t: (.034, .034), 12, 10)
    slv = tube([uL - ud * .012 + [0, .006, 0], lerp(uL, eL, .5), eL], lambda t: (interp(t, [0, .12, .35, .8, 1], [.034, .045, .053, .058, .040]),) * 2, 16, 12)
    return [slv, side(slv), torso(-.34, .095, 0, 32, 18), leg, side(leg), arm, side(arm)]

# ---------- 頭 ----------
N_ = 13; JAW = 12
def ring(yf, F, W, B, zm=.0, e=2.2, yb=None, ye=None):
    ye = yf if ye is None else ye; yb = ye if yb is None else yb; P = []
    for i in range(N_):
        a = i / (N_ - 1) * math.pi; s, c = math.sin(a), math.cos(a); ex = e if c > 0 else 2.0; P.append((W * s ** (2 / ex), ye + ((yf if c > 0 else yb) - ye) * abs(c) ** 1.25, zm + (F - zm if c > 0 else -(B + zm)) * abs(c) ** (2 / ex)))
    return P
RINGS = [(.139, .040, .040, .044, -.004, 2), (.127, .078, .074, .082, -.004, 2), (.100, .112, .102, .114, -.004, 2.05), (.062, .136, .120, .136, -.002, 2.1), (.022, .1445, .1265, .145, .0, 2.15), (-.012, .1425, .1255, .144, .0, 2.25),
    (-.040, .1375, .1225, .137, .002, 2.35, -.046, -.038), (-.064, .1375, .1195, .121, .004, 2.35, -.074, -.058), (-.086, .1355, .1145, .102, .006, 2.3, -.097, -.074), (-.105, .1300, .1055, .083, .008, 2.2, -.114, -.087), (-.122, .1235, .0930, .072, .008, 2.10, -.126, -.095),
    (-.137, .1165, .0760, .062, .006, 1.95, -.137, -.103), (-.147, .103, .0635, .055, .004, 1.90, -.146, -.1085), (-.1485, .085, .053, .050, .002, 1.90, -.154, -.1115), (-.1450, .057, .0420, .045, .0, 2, -.162, -.1165), (-.1480, .038, .0350, .042, -.002, 2, -.172, -.130), (-.166, .0330, .0335, .040, -.003, 2, -.186, -.158), (-.195, .0325, .034, .040, -.004, 2, -.204, -.190), (-.235, .0350, .0370, .042, -.004, 2)]
def head():
    R = [ring(*r) for r in RINGS]; V, F = [(0, .1435, -.004)], []; Q = 2 * (N_ - 1)
    for r in R: full = r + [(-x, y, z) for x, y, z in r[-2:0:-1]]; V += [(0 if i % (N_ - 1) == 0 else p[0], p[1], p[2]) for i, p in enumerate(full)]
    F += [(0, 1 + i, 1 + (i + 1) % Q) for i in range(Q)]
    for k in range(len(R) - 1): a, b = 1 + k * Q, 1 + (k + 1) * Q; F += [(a + i, b + i, b + (i + 1) % Q, a + (i + 1) % Q) for i in range(Q)]
    m = M(V, F); m.uv = np.zeros((len(V), 2)); m.uv[1:, 1] = np.repeat(np.arange(len(R)), Q); m = subd(m, 2); row = m.uv[:, 1]
    P = m.p; x, y, z = P.T; ax = np.abs(x); fr = ss(.02, .07, z); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) * fr
    nzz = np.where(y > -.078, np.exp(-((y + .078) / .018) ** 2), np.exp(-((y + .078) / .0080) ** 2))
    dz = -.0065 * g(.058, -.040, .030, .026) - .0028 * g(0, -.048, .016, .018) + .003 * g(.060, -.006, .040, .014) + .0125 * np.exp(-(ax / .0100) ** 2) * nzz * fr + .003 * np.exp(-(ax / .021) ** 2) * nzz * fr - .002 * g(0, -.0925, .012, .006) + .0026 * g(0, -.1025, .016, .005) + .0018 * g(0, -.1105, .013, .005) - .004 * g(0, -.1195, .022, .007) + .0035 * g(0, -.1350, .020, .010)
    ch = np.exp(-((ax - .080) / .030) ** 2 - ((y + .082) / .028) ** 2) * ss(-.01, .05, z); P[:, 0] += np.sign(x) * .005 * ch; P[:, 2] += dz + .005 * ch
    m = smooth(M(P, m.f, m.uv), .4, 1); n0 = m.normals(); n1 = smooth(m, .5, 24).normals(); P = m.p
    k = np.maximum(np.exp(-(np.abs(P[:, 0]) / .016) ** 2 - ((P[:, 1] + .081) / .019) ** 2) * (P[:, 2] > .1), ss(JAW - .1 - 1, JAW + .5 - 1, row)); k = (.08 + .92 * k)[:, None]; m.n = nz(n0 * k + n1 * (1 - k))
    dark = ss(JAW - .8, JAW - .2, row) * .8; m.c = ramp(SKIN, 2 - dark)
    # 耳朵：一圈捲邊、中間凹
    n, kk = 20, 6; V, F, dk = [], [], []
    for i in range(n):
        t = i / n * TAU; u, v = math.cos(t), math.sin(t); ry = .030 * (1 + .10 * v); rz = .019 * (1 + .22 * max(0, v))
        for q, h, e in [(1.0, -.012, 0), (1.06, .0, 0), (1.0, .0085, 0), (.84, .010, .1), (.62, .003, .8), (0, .001, 1)]: V.append((h + .004 * v * q - .006 * u * q, v * ry * q, u * rz * q)); dk.append(e)
    for i in range(n): F += [(i * kk + j, i * kk + j + 1, ((i + 1) % n) * kk + j + 1, ((i + 1) % n) * kk + j) for j in range(kk - 1)]
    e = M(V, F); c, s = math.cos(16 * D), math.sin(16 * D); X, Y, Z = e.p.T; Y, Z = Y * c + Z * s, -Y * s + Z * c; c, s = math.cos(20 * D), math.sin(20 * D); X, Z = X * c - Z * s, X * s + Z * c; e.p = np.stack([X + .122, Y - .038, Z - .012], 1)
    if (np.sum(e.normals()[:, 0]) < 0): e.f = [q[::-1] for q in e.f]
    e.c = ramp(SKIN, 2 - .9 * np.array(dk)); r = side(e); e.n, r.n = e.normals(), r.normals()
    tree = bvh([M(m.p, m.f)]); tab = []
    for el in range(-90, 91, 6):
        for az in range(0, 181, 6):
            d = Vector((math.sin(az * D) * math.cos(el * D), math.sin(el * D), math.cos(az * D) * math.cos(el * D))); q = tree.ray_cast(d * .5, -d); tab.append(min(q[0].length if q[0] else .16, .155 if el < -40 else .2))
    nh = len(m.p); o = join([m, e, r]); o.w = {'head': np.ones(len(o.p))}; return o, np.array(tab).reshape(31, 31), nh
HEAD, TAB, NH = head()
def rad(az, el): e = np.clip((el + 90) / 6, 0, 29.999); a = np.clip(np.abs((az + 180) % 360 - 180) / 6, 0, 29.999); i, j = int(e), int(a); x, y = e - i, a - j; return (TAB[i, j] * (1 - y) + TAB[i, j + 1] * y) * (1 - x) + (TAB[i + 1, j] * (1 - y) + TAB[i + 1, j + 1] * y) * x
def sph(az, el, k=1.0): r = rad(az, el) * k; return np.array([math.sin(az * D) * math.cos(el * D), math.sin(el * D), math.cos(az * D) * math.cos(el * D)]) * r
HEAD.p += C

# ---------- 頭髮：一束一束，粗的打底、細的蓋上面 ----------
def lock(P, w, th, tone=0., tip=.0, k=10, n=16, out=None, prof_=None):
    """髮束：剖面像一片厚葉子，中間有稜；P 是頭中心座標的控制點"""
    P = spline(P, n); T = nz(np.gradient(P, axis=0)); V = []; uv = []; t = np.linspace(0, 1, n); W = prof_(t) if prof_ else np.sin(np.pi * (.16 + .84 * t) ** .9) ** .75 * (1 - .15 * t) + tip * (1 - t); W[-1] = .02
    for i in range(n):
        o = nz(P[i] * [1, .55, 1] + [0, .02, 0]) if out is None else np.array(out, float); o = nz(o - T[i] * np.dot(o, T[i])); b = np.cross(T[i], o)
        for q in range(k): a = q / k * TAU; c, s = math.cos(a), math.sin(a); V.append(P[i] + b * c * w * W[i] + o * (np.sign(s) * abs(s) ** 1.35) * th * (W[i] ** .7) * (1 if s > 0 else .5)); uv.append((q / k, t[i]))
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]; m = M(V, f, np.array(uv)); N = m.normals()
    if np.mean(np.sum(N * nz(m.p - P.repeat(k, 0)), 1)) < 0: m.f = [q[::-1] for q in f]
    tt = np.array(uv)[:, 1]; r = nz(m.p); lift = np.exp(-((np.degrees(np.arcsin(np.clip(r[:, 1], -1, 1))) - 42) / 15) ** 2) * ss(.225, .175, np.linalg.norm(m.p, axis=1)); s = np.sin(np.array(uv)[:, 0] * TAU); m.c = ramp(HAIR, 1.85 + tone * 1.1 + .9 * lift + .30 * s - .75 * ss(.30, .0, tt) * (1 - lift) + .34 * np.sin(np.array(uv)[:, 0] * TAU * 2 + tone * 9) + .45 * ss(.72, 1, tt)); return m
def bow(at, w, h, up=.35, dep=.022, tails=.12, tilt=0.):
    """大蝴蝶結：左右兩個鼓鼓的圈、中間的結、兩條垂下來的帶子"""
    L = []; at = np.array(at, float)
    for s_ in (-1, 1):
        def loop(u, v): a = u * TAU; x = v; hh = h * (.22 + .78 * np.sin(np.clip(x * 1.12, 0, 1) * math.pi * .62)) * (1 - ss(.86, 1, x) * .55); d = dep * (.3 + np.sin(x * math.pi * .9)); return np.stack([s_ * (.006 + x * w), np.sin(a) * hh + up * x * w, np.cos(a) * d + .004 * np.sin(a * 3) * x - .16 * x * x * w], 1)
        m = grid(18, 12, loop, True); m = join([m, M([m.p[k * 12 + 11] for k in range(18)] + [m.p[[k * 12 + 11 for k in range(18)]].mean(0) - [s_ * .012, 0, 0]], [(k, (k + 1) % 18, 18) for k in range(18)], np.ones((19, 2)))]); pal(m, RIB, 1.7, 1.2); L.append(m)
        t = tube([[s_ * .004, -.004, .004], [s_ * .022, -tails * .4, -.012], [s_ * .030, -tails * .75, -.006], [s_ * .046, -tails, -.016]], lambda t: (interp(t, [0, .5, 1], [.008, .0165, .0215]), .0035), 10, 12, (0, 0, 1)); pal(t, RIB, 1.5, 1.2); L.append(t)
    k = ellip([0, 0, .004], [.0145, .0175, .0165], 12, 8); pal(k, RIB, 1.9, 1); L.append(k)
    for m in L: m.p = m.p + at; m.w = {'head': np.ones(len(m.p))}
    return L
def hair_cap():
    qa = lambda a: abs((a + 180) % 360 - 180)
    def cap(u, v):
        o = []
        for a, t in zip(u, v): az = a * 360; th = (52 + 42 * float(ss(20, 80, qa(az))) + 40 * float(ss(99, 118, qa(az)))) * t; o.append(sph(az, 90 - th, 1.075 - .06 * float(ss(.7, 1, t))))
        return np.array(o)
    c = grid(48, 12, cap, True); c.c = ramp(HAIR, np.full(len(c.p), .55)); return c
def fall(az, e0, yb, w, th, k0=1.10, bulge=.02, tone=0, flip=.02, zb=-.125, n=14):
    s = math.sin(az * D); a = sph(az, e0, k0); b = sph(az, e0 * .45, k0 + .07); c = sph(az, -14, k0 + .06) * [1 + bulge * 4, 1, 1 + bulge * 4]; x = c[0] * .92; sd = abs(s) >= .8; return lock([a, b, c, [x * 1.02, lerp(c[1], yb, .45), c[2] * .9 + zb * .1 if sd else min(c[2], zb * .92)], [x * .86, lerp(c[1], yb, .80), c[2] * .7 + zb * .3 if sd else zb], [x + flip * np.sign(x + 1e-6), yb, (c[2] * .6 + zb * .4 if sd else zb) - .022]], w, th, tone, n=n)
def crown(): return [lock([sph(az, 66, 1.08), sph(az * .5 + a2 * .5, 74, 1.17), sph(a2, 40, 1.17), sph(a2, 6, 1.16), sph(a2, -22, 1.13)], w, .020, tn, n=14) for az, a2, w, tn in [(30, 150, .050, .3), (-20, -160, .052, .15), (-62, -128, .050, .3), (74, 122, .048, .1), (5, 176, .044, .4), (48, 112, .056, .2), (36, 134, .054, .1), (62, 84, .046, -.05), (-74, -96, .046, .1)]]
BANGS = [(26, -64, -20, .046, .020, -.05, 1.22), (28, -42, -9, .044, .021, .2, 1.24), (28, -22, -3, .038, .020, .05, 1.23), (30, -3, 4, .032, .018, .35, 1.20), (32, 14, 9, .026, .016, .15, 1.17), (34, 44, -4, .036, .019, .1, 1.21), (36, 62, -18, .038, .019, .3, 1.20)]
COVERS = [(30, 70, 2, .046, .018, .0, 1.16), (24, 84, 20, .050, .018, -.1, 1.14), (-6, -78, 4, .050, .019, .05, 1.16), (-20, -92, 14, .052, .019, .2, 1.15)]
def bangs(B=None): return [lock([sph(a0, 70, 1.08), sph(lerp(a0, a1, .35), lerp(70, e1, .30), 1.17), sph(lerp(a0, a1, .78), lerp(70, e1, .66), bw), sph(a1, e1, 1.15)], w, th, tn, n=14) for a0, a1, e1, w, th, tn, bw in (B or BANGS) + COVERS]
def side_locks(T, wv=0.):
    L = []
    for s in (-1, 1):
        for az, e0, yb, w, tn, fl in T: a = sph(s * az, e0, 1.12); b = sph(s * az, 8, 1.15); c_ = sph(s * az, -26, 1.13); L.append(lock([a, b, c_] + ([[c_[0] + s * wv, lerp(c_[1], yb, .3), c_[2]], [c_[0] - s * wv * .8, lerp(c_[1], yb, .62), c_[2] * .95 + wv * .4]] if wv else [[c_[0] * .98, lerp(c_[1], yb, .6), c_[2] * .95]]) + [[c_[0] + s * fl, yb, c_[2] * .95 + .006]], w, .017, tn + .1 * s, n=20 if wv else 14))
    return L
def ahoge(): return [lock([sph(20, 78, 1.08), np.array([.035, .190, .010]), np.array([.005, .212, .045]), np.array([-.030, .198, .070])], .013, .008, .5, k=6, n=10), lock([sph(-10, 82, 1.08), np.array([-.02, .182, -.03]), np.array([-.035, .196, -.065])], .011, .008, .3, k=6, n=8)]
def fin(L, k): m = join(L); m.n = nz(m.normals() * (1 - k) + nz(m.p * [1, .75, 1]) * k); m.p += C; m.w = {'head': np.ones(len(m.p))}; return m
def hair_tail():
    """低馬尾：蓬鬆短髮，後頸綁一條長的"""
    L = [hair_cap()]; T = []
    for az, yb, w, tn in [(180, -.185, .050, -.45), (150, -.180, .048, -.5), (-150, -.185, .048, -.45), (122, -.165, .042, -.55), (-122, -.170, .042, -.5)]: L.append(fall(az, 30, yb, w, .024, 1.05, .0, tn, .012, -.105))
    for az, yb, w, tn in [(166, -.150, .042, .05), (-168, -.165, .044, .2), (138, -.150, .040, -.1), (-138, -.155, .040, .0), (112, -.140, .036, -.15), (-112, -.145, .036, -.1)]: L.append(fall(az, 52, yb, w, .023, 1.10, .015, tn, .012, -.122))
    for az, yb, w, tn in [(178, -.120, .038, .35), (152, -.095, .036, .15), (-152, -.110, .036, .3), (126, -.100, .034, .2), (-126, -.110, .034, .1)]: L.append(fall(az, 72, yb, w, .021, 1.13, .02, tn, .012, -.150))
    for dx, ln, w, tn, ph in [(0, .44, .046, .0, 0), (.026, .38, .036, -.4, 1), (-.027, .40, .036, .3, 2), (.006, .31, .034, .5, 3), (-.012, .49, .026, -.2, 4)]: T.append(lock([[dx * .4, -.120, -.118], [dx, -.160, -.150], [dx * 1.8 + .008 * math.sin(ph), -.160 - ln * .35, -.168], [dx * 1.7 - .010, -.160 - ln * .7, -.165], [dx * 1.2 + .016, -.160 - ln, -.150]], w, .030, tn, out=[0, 0, -1], prof_=lambda t: np.sin(np.pi * (.12 + .86 * t)) ** .7))
    L += crown() + bangs() + side_locks([(66, 40, -.19, .030, .1, .016), (84, 44, -.23, .034, -.15, .026), (98, 40, -.17, .030, .15, .034)]) + ahoge()
    t = tube([[0, -.128, -.128], [0, -.146, -.142], [0, -.162, -.150]], lambda t: (.024, .022), 14, 6); t.w = {'head': np.ones(len(t.p))}; pal(t, RIB, 1.6, 1); return L, T, [t]
def hair_long():
    """公主頭長髮：上半部往後收，後面紮一個大蝴蝶結，長髮大波浪披到腰"""
    L = [hair_cap()]; T = []
    for az, yb, w, tn in [(180, -.150, .054, -.4), (146, -.150, .052, -.45), (-146, -.150, .052, -.4), (118, -.150, .044, -.5), (-118, -.150, .044, -.45)]: L.append(fall(az, 30, yb, w, .024, 1.06, .0, tn, .004, -.115))
    # 披在背後的長髮：從頭頂順著後腦下來，一束一束左右彎，髮尾捲起來
    for az, ln, w, tn, ph, a_, k0 in [(180, .54, .060, -.30, 0, .012, 0), (157, .52, .056, -.2, .6, .016, 0), (-157, .53, .056, -.25, 2.4, .016, 0), (134, .48, .050, -.05, 1.2, .022, 0), (-134, .49, .050, 0, 3.0, .022, 0), (112, .42, .042, .1, 1.9, .026, 0), (-112, .43, .042, .15, 3.7, .026, 0),
            (168, .47, .046, .2, 1.4, .020, .05), (-168, .48, .046, .3, 3.3, .020, .05), (145, .43, .042, .35, 2.2, .024, .05), (-145, .44, .042, .15, .4, .024, .05), (123, .37, .036, .25, 5.0, .026, .05), (-123, .37, .036, .3, 1.0, .026, .05)]:
        P = [sph(az, 80, 1.06), sph(az, 52, 1.14 + k0), sph(az, 22, 1.18 + k0), sph(az, -6, 1.17 + k0)]; b = P[-1]
        for i in range(1, 7): t = i / 6; sp = 1 + .26 * math.sin(math.pi * min(1, t * 1.05)) - .05 * t; P.append([b[0] * sp + a_ * math.sin(t * 7.6 + ph) * (.4 + t), b[1] - ln * t, b[2] * (1 + .06 * math.sin(math.pi * t)) + .012 * math.cos(t * 7.6 + ph) * t - .012 * t])
        T.append(lock(P, w, .024, tn, n=26, prof_=lambda t: (.45 + .55 * ss(0, .3, t)) * (1 - ss(.74, 1, t) ** 1.3 * .97)))
    # 兩側往後收到蝴蝶結的頭髮
    for a0, e0, a1, e1, w, tn in [(30, 68, 60, 60, .046, .25), (34, 66, 78, 46, .046, .05), (-20, 70, -58, 58, .048, .2), (-30, 66, -80, 46, .048, .35), (52, 54, 92, 32, .042, .2), (-58, 52, -96, 32, .044, .1), (4, 76, 170, 74, .046, .4), (60, 76, 150, 62, .044, .15)]:
        z_ = 1 if a1 > 0 else -1; L.append(lock([sph(a0, e0, 1.08), sph(a1, e1, 1.19), sph(z_ * max(138, abs(a1)), lerp(e1, 34, .6), 1.235), sph(z_ * 178, 31, 1.20)], w, .019, tn, n=16, prof_=lambda t: (.5 + .5 * ss(0, .3, t)) * (1 - .55 * ss(.55, 1, t))))
    L += bangs() + side_locks([(64, 40, -.24, .029, .15, .010), (84, 44, -.33, .036, -.05, .014), (102, 40, -.37, .038, .1, .018)], .013)
    return L, T, bow([0, .074, -.196], .134, .058, .42, .024, .17)

# ---------- 衣服 ----------
def pal(m, cols, base=1.6, amp=1.0, a=None, extra=0):
    """顏色照環境陰影和皺褶高低取：凹的暗、凸的亮"""
    m.shade = (cols, base, amp, extra); return m
def rough(m, it=6):
    """皺褶高低：跟磨平過的自己比，凸出來是正的"""
    s = smooth(m, .5, it); return np.sum((m.p - s.p) * m.normals(), 1)
def skirt(coll):
    """長背心的下襬：腰上抓細褶，前面開衩，布模擬垂下來。先算粗的布再細分，皺褶才會大塊好看"""
    k, n = 62, 10; Y0 = -.158
    def fn(u, v):
        o = .16 + .86 * v ** .8; a = o + (TAU - 2 * o) * u; L = .235 + .150 * ss(.05, .42, np.minimum(u, 1 - u)); w, d, z = prof(np.full_like(u, Y0)); r = .010 + .066 * ss(0, .35, v) + .112 * v; f = (.004 + .022 * v) * np.sin(a * 9 + .8 * np.sin(a * 2)); return np.stack([np.sin(a) * (w + r + f), Y0 - L * v * .93, z + np.cos(a) * (d + r * .95 + f)], 1)
    m = grid(k, n, fn); m = cloth(m, np.where(m.uv[:, 1] < .05, 1., 0.), coll, 26, bend=1.5, stiff=25, mass=.3, thick=.004, self_=False, grav=.7)
    return subd(m, 1)
def shawl(coll):
    """披肩：斜斜一大片，蓋住左肩、左上臂和背後，前面收到右胸"""
    k, n = 38, 11; A0, A1 = -.30 * math.pi, 1.30 * math.pi
    def fn(u, v):
        a = A0 + (A1 - A0) * u; L = interp(u, [0, .10, .30, .55, .80, 1], [.09, .16, .24, .34, .33, .16]); q = v * L; o = np.clip(q / .105, 0, 1); dn = np.maximum(0, q - .105); sx = np.abs(np.sin(a)); r = .050 + (.078 - .044 * ss(.20, .04, u) + .040 * sx) * np.sin(o * math.pi / 2) + .22 * dn; f = (.003 + .026 * v ** .8 * ss(.08, .25, u)) * np.sin(a * 6.5 + 2.6 * v + .7 * np.sin(a * 2.3)); return np.stack([np.sin(a) * (r + f), .090 - (.030 - .012 * sx) * o ** 2 - .96 * dn, -.004 + np.cos(a) * (r + f)], 1)
    m = grid(k, n, fn); return subd(cloth(m, np.where(m.uv[:, 1] < .05, 1., np.where(m.uv[:, 1] < .12, .3, np.clip(.8 * (1 - (m.uv[:, 0] - .04) / .22), 0, .8))), coll, 26, bend=2.0, stiff=25, mass=.3, thick=.011, self_=False, grav=.7), 1)
def sleeve(sl=1.):
    """襯衫袖：上臂蓬、肘上綁緊。長度多給，讓布自己擠出橫褶"""
    a, b = uL - ud * .012 + [0, .006, 0], eL + ud * .012
    def disp(t, an): return .0055 * np.sin(an * 9 + 1.3 * np.sin(t * 7)) * ss(.0, .25, t) * (.35 + ss(.45, .95, t)) + .0035 * np.sin(t * 24 + 2.2 * np.sin(an)) * ss(.1, .4, t)
    m = tube([a, lerp(a, b, .35), lerp(a, b, .7), b], lambda t: (sl * interp(t, [0, .12, .35, .62, .82, .93, 1], [.030, .041, .049, .056, .054, .040, .034]),) * 2, 30, 20, (0, 0, 1), disp, capa=True, capb=True); return m

def weight_arm(m, s='L'):
    p = m.p; t = (p - uL) @ ud; k = ss(-.02, .035, t); w = limb_w(p, uL, eL, wL, ('u', 'l'), .022); return {'chest': (1 - k), 'ubL': k * w['u'], 'laL': k * w['l']}

PARTS = {'skin': [], 'cloth': [], 'cloak': [], 'gear': [], 'hair': []}
def put(g, m, w, both=False):
    m.w = w; PARTS[g].append(m)
    if both: q = side(m); q.shade = getattr(m, 'shade', None); q.nk = getattr(m, 'nk', None); PARTS[g].append(q)
    return m

def PETTI():
    w, d, z = [float(q) for q in prof(-.155)]; g = lambda t: .012 + .028 * ss(0, .3, t) + .058 * t + (.003 + .013 * t)
    return tube([[0, -.155, z], [0, -.230, z], [0, -.310, z], [0, -.391, z]], lambda t: (w + g(t), d + g(t) * .95), 32, 14, (0, 0, 1))
def build():
    coll = collider()
    # 上身：長背心，領口開 V、露出襯衫
    m = torso(-.10, .075, .004, 40, 14); pal(m, CREAM, 1.8, 1.1); put('cloth', m, wt_torso(m.p))
    open_ = lambda y: .10 + 1.05 * ss(-.095, .075, y) ** .9   # 前襟開到多寬（角度）
    def vest(u, v): y = lerp(-.178, .070, v); w, d, z = prof(y); o = open_(y); a = o + (TAU - 2 * o) * u; q = .0115 + .0035 * np.sin(a * 7 + y * 40) * ss(.02, -.12, y); return np.stack([np.sin(a) * (w + q), y, z + np.cos(a) * (d + q)], 1)
    m = grid(46, 14, vest); pal(m, BLUE, 1.15, 1.2); m.two = True; m.lining = DARK; put('cloth', m, wt_torso(m.p))
    for s in (-1, 1):   # 領邊
        yy = np.linspace(-.150, .070, 14); w, d, z = prof(yy); P = np.stack([s * np.sin(open_(yy)) * (w + .013), yy, z + np.cos(open_(yy)) * (d + .013)], 1); t = tube(P, lambda t: (.0060, .0042), 8, 22, (0, 0, 1)); pal(t, GOLDS, 1.7, .6); put('cloth', t, wt_torso(t.p))
    # 下襬
    sk = skirt([tube([[0, -.150, -.004], [0, -.25, -.004], [0, -.40, .004], [0, -.60, .010]], lambda t: (interp(t, [0, .1, .3, 1], [.066, .076, .112, .128]), interp(t, [0, .1, .3, 1], [.054, .062, .066, .074])), 28, 20, (0, 0, 1)), PETTI()]); pal(sk, BLUE, 1.15, 1.3); sk.two = True; sk.lining = DARK; sk.hem = [(sk.uv[:, 1] > .935, GOLDS)]; y = sk.p[:, 1]; x = sk.p[:, 0]; k = ss(-.19, -.33, y); l = ss(-.07, .07, x); put('cloth', sk, {'hip': 1 - k, 'skL': k * l, 'skR': k * (1 - l)})
    # 外套底下的百褶裙：奶油色，下緣一條紅線
    def pleat(u, v): a = u * TAU; Y = -.155; w, d, z = prof(np.full_like(u, Y)); q = (a * 15 / TAU * 1.0) % 1; f = (.003 + .013 * v) * (np.where(q < .72, q / .72, (1 - q) / .28) - .5) * 2; r_ = .012 + .028 * ss(0, .3, v) + .058 * v; return np.stack([np.sin(a) * (w + r_ + f), Y - .236 * v, z + np.cos(a) * (d + r_ * .95 + f)], 1)
    ps = grid(120, 18, pleat, True); pal(ps, CREAM, 1.75, 1.2); ps.two = True; ps.lining = DARK; ps.hem = [((ps.uv[:, 1] > .83) & (ps.uv[:, 1] < .92), RED)]; y = ps.p[:, 1]; k = ss(-.19, -.33, y); l = ss(-.07, .07, ps.p[:, 0]); put('cloth', ps, {'hip': 1 - k, 'skL': k * l, 'skR': k * (1 - l)})
    # 腰帶：寬皮帶、扣環、斜掛的細帶和腰包
    def belt(y0, y1, off, tilt=0, k=48, base=1.5, cols=LEA):
        def fn(u, v): a = u * TAU; t = v * TAU; h = (y1 - y0) / 2; y = (y0 + y1) / 2 + np.sin(t) * h * 1.0 + tilt * np.sin(a - .6); w, d, z = prof((y0 + y1) / 2 + tilt * np.sin(a - .6)); o = off + .0045 * np.cos(t); return np.stack([np.sin(a) * (w + o), y, z + np.cos(a) * (d + o)], 1)
        m = grid(k, 9, fn, True); pal(m, cols, base, .9); put('cloth', m, wt_torso(m.p)); return m
    belt(-.190, -.144, .018)
    g = ellip([0, -.167, prof(-.167)[1] + .024], [.0165, .0185, .006], 14, 8); flat(g, GOLDS); put('gear', g, wt_torso(g.p)); g = ellip([0, -.167, prof(-.167)[1] + .028], [.008, .0095, .005], 10, 6); flat(g, LEA, .4); put('cloth', g, wt_torso(g.p)); g.shade = None
    pz = [-.098, -.236, .018]; g = ellip(pz, [.024, .034, .032], 14, 10); pal(g, LEA, 1.9, .9); put('cloth', g, {'hip': np.ones(len(g.p))}); g = ellip([pz[0] - .003, pz[1] + .014, pz[2]], [.026, .022, .035], 14, 8); pal(g, LEA, 1.3, .8); put('cloth', g, {'hip': np.ones(len(g.p))})
    # 袖子、前臂、護腕、手
    s = sleeve(); pal(s, CREAM, 1.95, 1.2); put('cloth', s, weight_arm(s)); s = sleeve(.74); s.w = weight_arm(s); q = side(s); pal(q, CREAM, 1.95, 1.2); put('cloth', q, q.w)   # 披肩底下那邊的袖子收小，手舉起來才不會穿出來
    c = tube([eL - ud * .004, eL + (ud + fd) * .006, eL + fd * .012], lambda t: (.0365, .0365), 18, 5); pal(c, CREAM, 1.6, .6); put('cloth', c, weight_arm(c), True)
    f = tube([eL - ud * .01, lerp(eL, wL, .35), wL], lambda t: (interp(t, [0, .3, 1], [.0290, .0300, .0215]),) * 2, 14, 10); flat(f, SKIN); put('skin', f, {'laL': np.ones(len(f.p))}, True)
    g = tube([lerp(eL, wL, .34), lerp(eL, wL, .65), lerp(eL, wL, .97)], lambda t: (interp(t, [0, .08, .5, .92, 1], [.0325, .0370, .0330, .0305, .0265]),) * 2, 18, 12); pal(g, LEA, 1.55, .9); put('cloth', g, {'laL': np.ones(len(g.p))}, True)
    for q in (.42, .62, .82): c0 = lerp(eL, wL, q); b_ = tube([c0 - fd * .004, c0, c0 + fd * .004], lambda t, r=interp(q, [.34, .65, .97], [.0385, .0345, .0320]): (r, r), 16, 3); pal(b_, LEA, .6, .5); put('cloth', b_, {'laL': np.ones(len(b_.p))}, True)
    # 腿：深色褲子塞進長靴，靴口反摺
    th = tube([hL + [0, .02, 0], lerp(hL, kL, .4), kL, kL + (aL - kL) * .25], lambda t: (interp(t, [0, .25, .6, .85, 1], [.036, .039, .037, .036, .033]),) * 2, 22, 22, disp=lambda t, an: .0035 * np.sin(t * 30 + 1.8 * np.sin(an)) * ss(.45, .9, t)); pal(th, PANT, 1.7, 1); put('cloth', th, limb_w(th.p, hL, kL, aL, ('ulL', 'llL'), .035), True)
    kd = nz(aL - kL); bt = tube([kL + kd * .055, lerp(kL, aL, .55), lerp(kL, aL, .85), aL + [0, -.006, 0]], lambda t: (interp(t, [0, .3, .7, 1], [.041, .044, .034, .038]),) * 2, 22, 18, disp=lambda t, an: .0028 * np.sin(t * 26 + 1.6 * np.sin(an + 1)) * ss(.4, .8, t)); pal(bt, BOOT, 1.6, 1); w_ = limb_w(bt.p, kL, aL, aL + [0, -.05, .0], ('llL', 'ftL'), .03); put('cloth', bt, w_, True)
    cu = tube([kL + kd * .040, kL + kd * .062, kL + kd * .088], lambda t: (interp(t, [0, .15, 1], [.044, .0500, .0520]),) * 2, 22, 8, capb=True, disp=lambda t, an: .0015 * np.sin(an * 5)); pal(cu, LEA, 2.1, .9); put('cloth', cu, {'llL': np.ones(len(cu.p))}, True)
    st = tube([lerp(kL, aL, .72), lerp(kL, aL, .76), lerp(kL, aL, .80)], lambda t: (.0415, .0415), 18, 4); pal(st, LEA, .8, .5); put('cloth', st, {'llL': np.ones(len(st.p))}, True)
    ax, ay, az = aL; ft = tube([[ax, ay - .012, az - .040], [ax + .001, ay - .012, az], [ax + .004, ay - .020, az + .045], [ax + .007, ay - .024, az + .088]], lambda t: (interp(t, [0, .12, .4, .75, .93, 1], [.020, .036, .038, .043, .034, .016]), interp(t, [0, .12, .4, .75, .93, 1], [.018, .032, .032, .022, .016, .008])), 20, 18, (0, 1, 0)); ft.p[:, 1] = np.maximum(ft.p[:, 1], ay - .036); pal(ft, BOOT, 1.5, 1); put('cloth', ft, {'ftL': np.ones(len(ft.p))}, True)
    so = tube([[ax, ay - .036, az - .046], [ax + .001, ay - .036, az], [ax + .004, ay - .036, az + .045], [ax + .007, ay - .035, az + .092]], lambda t: (interp(t, [0, .12, .4, .75, .93, 1], [.022, .039, .040, .046, .037, .018]), .0065), 18, 14, (0, 1, 0)); pal(so, BOOT, .2, .3); put('cloth', so, {'ftL': np.ones(len(so.p))}, True)
    # 披肩和圍巾
    sh = shawl(coll + [M(x.p, x.f) for x in PARTS['cloth'] if x is not sk]); pal(sh, RED, 1.75, 1.3); sh.two = True; sh.lining = RED; sh.hem = [(sh.uv[:, 1] > .935, CREAM)]
    t = (sh.p - uL) @ ud; k = ss(.0, .09, t) * ss(.06, .12, sh.p[:, 0]) * ss(-.09, -.02, sh.p[:, 2]) * .75; sh.w = {'chest': 1 - k, 'ubL': k}; q = side(sh); q.shade, q.two, q.lining, q.hem = sh.shade, True, RED, sh.hem; put('cloak', q, q.w)   # 劍在 +x 那隻手，披肩蓋另一邊，揮劍才不會卡到
    for y0, r, th_, ph, bs in [(.070, .052, .0245, 0., 1.55), (.100, .046, .0215, 2.1, 1.9)]:
        def fn(u, v): a = u * TAU; b = v * TAU; q = th_ * (1 + .17 * np.sin(a * 3 + b * 2 + ph) + .09 * np.sin(a * 7 - b * 3 + ph * 2)); w = r + q * np.cos(b); return np.stack([np.sin(a) * w * 1.08, y0 + q * .82 * np.sin(b) - .014 * np.cos(a) + .005 * np.sin(a * 2 + ph), -.001 + np.cos(a) * w], 1)
        m = grid(56, 14, fn, True); pal(m, RED, bs, 1.3); put('cloth', m, {'chest': np.ones(len(m.p))})
    g = ellip([-.052, .046, .058], [.0135, .0135, .007], 12, 8); flat(g, GOLDS); put('gear', g, {'chest': np.ones(len(g.p))})
build()
def smv(m, v, it=6):
    """每點的數字跟鄰居平均，去掉髒髒的斑點"""
    T = m.tri(); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); n = np.bincount(E.ravel(), minlength=len(v))
    for _ in range(it): q = np.bincount(E[:, 0], v[E[:, 1]], len(v)) + np.bincount(E[:, 1], v[E[:, 0]], len(v)); v = .4 * v + .6 * q / np.maximum(n, 1)
    return v
def fix(m):
    """法線朝外"""
    n = m.normals(); c = m.p.mean(0)
    if not m.two and np.mean(np.sum(n * (m.p - c), 1)) < 0: m.f = [q[::-1] for q in m.f]
def finish(L, tree):
    """一組布或皮革：算陰影、取深淺，布片補上裡布"""
    for m in L:
        A = smv(m, ao(m, tree, 32, .14), 2)
        if getattr(m, 'shade', None):
            cols, b, amp, ex = m.shade; rg = np.clip(rough(m) / .0025, -1, 1) if len(m.p) > 100 else np.zeros(len(m.p)); t = b + ex + amp * (2.3 * (A - .62) + .75 * rg); m.c = ramp(cols, t); h = getattr(m, 'hem', None)
            if h:
                for v, c2 in h: m.c = np.where(v[:, None], ramp(c2, t + .3), m.c)
        else: shade(m, .62 + .38 * np.clip(A / .8, 0, 1))
        if m.two: li = M(m.p - m.n * .0035, [q[::-1] for q in m.f], m.uv); li.n = -m.n; li.w = m.w; A2 = ao(li, tree, 20, .14); li.c = ramp(m.lining, 1.1 + 1.6 * (A2 - .6)); m.lin = li
    return join([q for m in L for q in ([m, m.lin] if m.two else [m])]) if L else None
def orient(L):
    for m in L:
        fix(m)
        if m.two:
            n = m.normals(); a = np.arctan2(m.p[:, 0], m.p[:, 2]); r = np.stack([np.sin(a), 0 * a, np.cos(a)], 1)
            if np.mean(np.sum(n * r, 1)) < 0: m.f = [q[::-1] for q in m.f]
        m.n = m.normals()
allm = [m for L in PARTS.values() for m in L]; orient(allm)
def hands():
    """手：直接用遊戲的休息姿勢座標做（手骨頭會放大縮小）。open 自然垂手、grip 握劍；手指和手掌用體素重新包成一整塊"""
    R = {k: np.array(v) for k, v in json.load(open(os.path.join(HERE, 'rig.json')))['J'].items()}; ha = R['haL']; w = nz(R['eL'] - ha); td = nz(R['thL'] - ha); nn = nz(np.cross(w, td)); lat = nz(np.cross(nn, w)); pm = nn * (1 if nn[0] < 0 else -1); tl = 1 if td @ lat > 0 else -1; at = lambda x, y, z: ha + w * x + lat * y + pm * z
    out = {}
    for kind in ('open', 'grip'):
        L = [tube([at(-.030, 0, 0), at(-.004, 0, 0), at(.022, 0, .001), at(.050, 0, .001)], lambda t: (interp(t, [0, .2, .6, .9, 1], [.026, .028, .041, .042, .036]), interp(t, [0, .3, .7, 1], [.021, .020, .020, .015])), 16, 12, pm)]
        for i in range(4):
            y = (i - 1.5) * .0208
            if kind == 'open': l = [.030, .035, .033, .026][i]; P = [at(.036, y, 0), at(.044 + l * .55, y * 1.05, .005), at(.044 + l * 1.05, y * 1.06, .016), at(.044 + l * 1.45, y * 1.05, .032)]
            else: P = [at(.036, y, .002), at(.062, y, .014), at(.0660, y, .038), at(.050, y, .0565), at(.032, y, .0550)]
            L.append(tube(P, lambda t: (interp(t, [0, .7, .95, 1], [.0118, .0110, .0088, .004]),) * 2, 10, 12, lat))
        P = [at(.000, tl * .022, .004), at(.022, tl * .044, .012), at(.044, tl * .050, .022), at(.060, tl * .048, .030)] if kind == 'open' else [at(.000, tl * .022, .006), at(.022, tl * .040, .026), at(.042, tl * .030, .056), at(.050, tl * .008, .0690)]
        L.append(tube(P, lambda t: (interp(t, [0, .5, .9, 1], [.0165, .0140, .0112, .005]),) * 2, 10, 12, pm)); m = join(L); ob = obj(m); k = ob.modifiers.new('r', 'REMESH'); k.mode = 'VOXEL'; k.voxel_size = .0042; k = ob.modifiers.new('s', 'SMOOTH'); k.factor = .5; k.iterations = 3; k = ob.modifiers.new('d', 'DECIMATE'); k.ratio = .30
        bpy.context.view_layer.update(); e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); p = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', p); m = M(p.reshape(-1, 3), [tuple(q.vertices) for q in me.polygons]); e.to_mesh_clear(); bpy.data.objects.remove(ob)
        m.n = m.normals(); A = ao(m, bvh([m]), 32, .05); m.c = ramp(SKIN, 2 - np.clip(1.15 - A * 1.2, 0, 1)); out[kind] = m
    return out
def weapons():
    """劍和劍鞘：握把中心在原點、劍尖朝 +y、護手沿 x"""
    def blade(u, v):
        y = .052 + v * .650; t = v; w = (.0215 + .0060 * np.sin(np.clip((t - .30) / .70, 0, 1) * math.pi)) * (1 - ss(.80, 1.0, t) ** 1.4 * .985); a = u * TAU; c = np.cos(a); return np.stack([np.sign(c) * np.abs(c) ** .8 * w, y, np.sin(a) * (.0062 - .0022 * np.exp(-(c / .22) ** 2)) * np.minimum(1, w / .014)], 1)
    b = grid(16, 30, blade, True); c = np.abs(np.cos(b.uv[:, 0] * TAU)); b.c = ramp(STEEL, .9 + 1.6 * ss(.55, .95, c) - .9 * np.exp(-(c / .25) ** 2) * (b.uv[:, 1] < .7) + .35 * (np.sin(b.uv[:, 0] * TAU) > 0))
    L = [b]; G = []
    for s in (-1, 1): G.append(tube([[0, .040, 0], [s * .030, .038, 0], [s * .064, .046, 0], [s * .086, .072, 0]], lambda t: (interp(t, [0, .4, .8, 1], [.0125, .0085, .0100, .002]), interp(t, [0, .5, 1], [.0125, .0085, .002])), 10, 16, (0, 0, 1)))
    G += [ellip([0, .044, 0], [.0195, .0215, .0145], 14, 10), ellip([0, -.096, 0], [.0165, .0150, .0165], 12, 8), tube([[0, .062, 0], [0, .074, 0]], lambda t: (.0215 - .006 * t, .0100), 12, 4)]
    for g in G: g.c = ramp(GOLDS, 1.7 + 14 * (g.p[:, 1] - g.p[:, 1].mean()))
    gem = [ellip([0, .044, z], [.0095, .0125, .0055], 10, 8) for z in (-.0125, .0125)]
    for g in gem: g.c = ramp(GEM, .8 + 60 * (g.p[:, 1] - .044) + .3)
    h = tube([[0, .030, 0], [0, -.030, 0], [0, -.086, 0]], lambda t: (.0118, .0118), 12, 26, disp=lambda t, a: .0012 * np.sin(t * 60 + a * 2)); h.c = ramp(RED, .5 + 1.0 * (.5 + .5 * np.sin(h.uv[:, 1] * 60 + h.uv[:, 0] * TAU * 2)))
    L += G + gem + [h]
    y = lambda a, b: [[0, a, 0], [0, (a + b) / 2, 0], [0, b, 0]]
    sc = tube(y(.066, .735), lambda t: (interp(t, [0, .5, .9, 1], [.0315, .0330, .0270, .012]), interp(t, [0, .9, 1], [.0165, .0145, .006])), 18, 24); sc.c = ramp(LEA, .75 + .9 * ss(.2, 1, np.abs(np.sin(sc.uv[:, 0] * TAU))) + .25 * np.sin(sc.uv[:, 1] * 9)); Q = [sc]
    for a_, b_, r_ in [(.058, .108, .0365), (.255, .275, .0350), (.330, .346, .0350), (.655, .742, .0300)]: g = tube(y(a_, b_), lambda t, r_=r_, e=(b_ > .7): ((r_ - .017 * t * t * e), (r_ * .56 - .008 * t * t * e)), 18, 10); g.c = ramp(GOLDS, 1.5 + .9 * np.cos(g.uv[:, 0] * TAU * 2)); Q.append(g)
    for a_ in (.150, .166, .182): g = tube(y(a_, a_ + .012), lambda t: (.0352, .0200), 18, 5); g.c = ramp(RED, np.full(len(g.p), 1.7)); Q.append(g)
    out = {}
    for k, l in (('w_sword', L), ('w_sheath', Q)):
        for g in l: fix(g)
        m = join(l); m.n = m.normals(); A = ao(m, bvh([m]), 24, .04); shade(m, .6 + .42 * np.clip(A, 0, 1)); out[k] = m
    return out
def pack(m, hand=False):
    """點、法線、顏色、骨頭、三角形：同一種數字排在一起、只記差值，再壓縮"""
    if hand: p, n, bi, bw = m.p, m.n, None, None
    else: p, n, bi, bw = RG.rest(m)
    T = m.tri().astype(int); lo, hi = p.min(0), p.max(0); dl = lambda a: np.diff(a.astype(np.int64), axis=0, prepend=0).T.ravel()
    q = dl(np.round((p - lo) / (hi - lo) * 65535)) & 65535; t = np.diff(T.ravel(), prepend=0) & 65535
    B = [q & 255, q >> 8, dl(np.round(n * 127)) & 255, dl(np.clip(np.round(m.c * [1, 80, 200]), 0, 255)) & 255, t & 255, t >> 8]
    if bi is not None: B += [dl(bi) & 255, dl(bw) & 255]
    raw = b''.join(x.astype('u1').tobytes() for x in B)
    return {'lo': [round(float(v), 5) for v in lo], 'hi': [round(float(v), 5) for v in hi], 'n': len(p), 't': len(T), 's': int(bi is not None), 'z': base64.b64encode(zlib.compress(raw, 9)).decode()}, len(p), len(T)
def write(n, name, parts, extra=None):
    o = dict(extra or {})
    for g, m in parts.items():
        if m is not None: o[g], a, b = pack(m, g[:2] in ('h_', 'w_')); print(name, g, a, b)
    p = os.path.join(OUT, f'29zy9m{n}-{name.replace("_", "-")}.js'); open(p, 'w').write('/* 主角的零件：由 mist/tools/blender/hero.py 用 Blender 產生，不要手改 */\n(window.AVP=window.AVP||{}).' + name + '=' + json.dumps(o, separators=(',', ':')) + ';\n'); print('  KB', os.path.getsize(p) // 1024)
STY = {}
for k, fn in (('long', hair_long), ('tail', hair_tail)):
    L, T, X = fn(); orient(X); STY[k] = (fin(L, .38), fin(T, .15), [M(m.p + C, m.f, m.uv) for m in X], X)
    for m in X: m.p = m.p + C
base = allm + [HEAD]
for i, (k, (h, p, _, X)) in enumerate(STY.items()):
    tr = bvh(base + [h, p] + X)
    for q in (h, p): A = ao(q, tr, 24, .10); shade(q, .62 + .42 * smv(q, np.clip(A / .7, 0, 1)))
    write(2 + i, 'hair_' + k, {'hair': h, 'pony': p, 'tie': finish(X, tr)})
tree = bvh(base + [STY['long'][0]]); A = ao(HEAD, tree, 32, .12); A[:NH] = smv(M(HEAD.p, HEAD.f), A, 12)[:NH]; q = np.clip(A / .72, 0, 1); q = np.maximum(q, ss(-.05, .45, HEAD.n[:, 2]) * (np.arange(len(q)) < NH) * (HEAD.p[:, 1] > C[1] - .15)); HEAD.c[:, 1] -= .8 * (1 - q)
body = {'skin': join([HEAD, finish(PARTS['skin'], tree)])}; body.update({'h_' + k: m for k, m in hands().items()})
ys = np.linspace(-.31, .095, 16); d = M(np.stack([0 * ys, ys, 0 * ys], 1), []); d.n = np.tile([0, 1., 0], (16, 1)); d.w = wt_torso(d.p); ry = RG.rest(d)[0][:, 1]
write(1, 'body_f', body, {'nh': NH, 'tab': b64(np.round(TAB * 1e5).astype('<u2')), 'prof': [[round(float(a), 4), round(float(b), 4)] for a, b in zip(ry, prof(ys)[0])]})
write(4, 'wear_sword_f', {k: finish(PARTS[k], tree) for k in ('cloth', 'gear', 'cloak')})
write(5, 'arm_sword', weapons())
