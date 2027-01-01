"""主角的零件（Blender 從零做）。用法：pip 裝 bpy 之後  python mist/tools/blender/hero.py
每個零件一個檔，放在 mist/src/actor/29zy9m1～（不要手改，改這支再跑一次）：
  body_f／body_m 臉、耳朵、前臂、手    hair_* 髮型，男女都能換    wear_*_f／_m 衣服    arm_* 武器和鞘
男女各跑一次（骨架比例不同：rig.json、rig_m.json）；頭蓋骨同一個形狀，髮型和帽子才能共用，只有下顎、脖子不同。
顏色不寫死：每個點記「哪種材質、深淺 0～3、環境陰影」，髮色、膚色、衣服顏色由遊戲裡的 29zy9e 的 PALS 決定。
做法：頭用一圈圈控制點細分曲面；衣服裁成布片做布料模擬；頭髮一束一束排；最後算環境陰影。"""
import os, sys, json, zlib
if len(sys.argv) < 2: import subprocess; sys.exit(max(subprocess.call([sys.executable, os.path.abspath(__file__), k]) for k in 'fm'))
MALE = sys.argv[1] == 'm'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../src/actor/'); RG = Rig(os.path.join(HERE, 'rig_m.json' if MALE else 'rig.json')); HD = 1.10 if MALE else 1.12; J = RG.j; C = RG.C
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
TW_ = [.090, .094, .088, .078, .070, .066, .072, .079, .078, .064, .043, .036]; TD = [.068, .072, .070, .062, .056, .053, .059, .062, .058, .050, .040, .036]; TZ = [-.006, -.008, -.008, -.006, -.004, -.002, .001, .002, .000, -.003, -.003, .000]
if MALE: TW_ = [.080, .083, .081, .078, .075, .080, .092, .102, .100, .078, .050, .042]; TD = [.061, .067, .065, .062, .061, .065, .074, .075, .068, .056, .045, .041]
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
if MALE:   # 下顎寬而方、下巴長一點、脖子粗；耳朵以上不動
    def _jaw(q): y = q[0]; k = float(interp(-y, [.05, .09, .125, .147, .150, .170, .24], [0, .5, 1, 1, .9, 1, 1])); W = q[2] * (1 + k * (.0 if y > -.1484 or y == -.1485 else .20)); d = -.004 * float(interp(-y, [.08, .137, .149, .17, .20], [0, .8, 1, .4, 0])); return (y + d, q[1] + .002 * k, W, q[3] * (1 + .10 * k), q[4], q[5] + (.10 * k if y > -.1484 else 0)) + tuple(v + d for v in q[6:])
    RINGS = [_jaw(q) for q in RINGS]
else: RINGS = [(q[0], q[1] - .003, q[2] * .86, q[3] - .006) + q[4:] if q[1] < .039 and q[0] < 0 else q for q in RINGS]   # 脖子細一點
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
    if 1:   # 照設計圖：臉頰圓、下巴收成小小的尖
        f0 = P[:, 2] > .02; yb_ = np.linspace(-.150, -.04, 23); w0 = np.array([np.abs(P[f0 & (np.abs(P[:, 1] - b) < .006), 0]).max() for b in yb_]); w1 = interp(-yb_, [.04, .064, .086, .105, .122, .137, .147, .151], [.1245, .1205, .111, .093, .069, .044, .024, .015] if MALE else [.1245, .1185, .106, .086, .061, .036, .018, .011]); k_ = interp(P[:, 1], yb_, np.minimum(1, w1 / w0)); P[:, 0] *= 1 - (1 - k_) * ss(-.03, .035, P[:, 2]) * ss(-.158, -.147, P[:, 1])
    m = smooth(M(P, m.f, m.uv), .4, 1); n0 = m.normals(); n1 = smooth(m, .5, 24).normals(); P = m.p
    k = np.maximum(np.exp(-(np.abs(P[:, 0]) / .016) ** 2 - ((P[:, 1] + .081) / .019) ** 2) * (P[:, 2] > .1), ss(JAW - .1 - 1, JAW + .5 - 1, row) * ss(-.02, .05, P[:, 2])); k = (.08 + .92 * k)[:, None]; m.n = nz(n0 * k + n1 * (1 - k))
    kk = (ss(.120, .045, P[:, 2]) * ss(-.050, -.110, P[:, 1]))[:, None] * .95; m.n = nz(m.n * (1 - kk) + nz(P * [1, 0, .45] + [0, .03, .02]) * kk)   # 下顎兩側到脖子：光線均勻，只留一條乾淨的下顎線
    dark = ss(JAW - .8, JAW - .2, row) * .5 * np.maximum(ss(.05, .55, -n1[:, 1]), ss(-.165, -.185, m.p[:, 1])) * ss(.0, .06, m.p[:, 2]); m.c = ramp(SKIN, 2 - dark)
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
HEAD.p = HEAD.p * HD + C

# ---------- 頭髮：一束一束，粗的打底、細的蓋上面 ----------
EDGE = 0.   # 髮束兩側加深，束和束之間才分得開
def lock(P, w, th, tone=0., tip=.0, k=10, n=16, out=None, prof_=None):
    """髮束：剖面像一片厚葉子，中間有稜；P 是頭中心座標的控制點"""
    P = spline(P, n); T = nz(np.gradient(P, axis=0)); V = []; uv = []; t = np.linspace(0, 1, n); W = prof_(t) if prof_ else np.sin(np.pi * (.16 + .84 * t) ** .9) ** .75 * (1 - .15 * t) + tip * (1 - t); W[-1] = .02
    for i in range(n):
        o = nz(P[i] * [1, .55, 1] + [0, .02, 0]) if out is None else np.array(out, float); o = nz(o - T[i] * np.dot(o, T[i])); b = np.cross(T[i], o)
        for q in range(k): a = q / k * TAU; c, s = math.cos(a), math.sin(a); V.append(P[i] + b * c * w * W[i] + o * (np.sign(s) * abs(s) ** 1.35) * th * (W[i] ** .7) * (1 if s > 0 else .5)); uv.append((q / k, t[i]))
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]; m = M(V, f, np.array(uv)); N = m.normals()
    if np.mean(np.sum(N * nz(m.p - P.repeat(k, 0)), 1)) < 0: m.f = [q[::-1] for q in f]
    tt = np.array(uv)[:, 1]; r = nz(m.p); lift = np.exp(-((np.degrees(np.arcsin(np.clip(r[:, 1], -1, 1))) - 42) / 15) ** 2) * ss(.225, .175, np.linalg.norm(m.p, axis=1)); s = np.sin(np.array(uv)[:, 0] * TAU); m.c = ramp(HAIR, 1.85 + tone * 1.1 + .9 * lift + .30 * s - .75 * ss(.30, .0, tt) * (1 - lift) + .34 * np.sin(np.array(uv)[:, 0] * TAU * 2 + tone * 9) + .45 * ss(.72, 1, tt) - EDGE * ss(.72, 1, np.abs(np.cos(np.array(uv)[:, 0] * TAU)))); return m
def bow(at, w, h, up=.35, dep=.022, tails=.12, mat=None, trim=True, tw=.021, spread=.046, back=-1, bone='head'):
    """大蝴蝶結：左右兩個鼓鼓的圈（外面是敞開的口，滾金邊）、中間的結、兩條往外張的帶子"""
    L = []; at = np.array(at, float); mat = mat or RIB
    for s_ in (-1, 1):
        def loop(u, v):
            a = u * TAU; x = np.interp(v * 15, np.arange(16), [0, .05, .12, .2, .3, .4, .5, .6, .7, .79, .86, .90, .905, .96, .965, 1]); hh = h * (.30 + .76 * np.sin(np.clip(x * 1.02, 0, 1) * math.pi * .52) ** 1.2); d = dep * (.35 + .95 * np.sin(np.clip(x, 0, 1) * math.pi * .60)); cr = .10 * h * np.sin(a * 4 + 1) * (1 - x) ** 1.5
            return np.stack([s_ * (.006 + x * w - .10 * w * x * np.cos(a * 2)), np.sin(a) * hh + cr + up * x * w * .5, np.cos(a) * d + back * .16 * x * x * w], 1)
        m = grid(24, 16, loop, True); m.cen = np.stack([0 * m.p[:, 0], m.p[:, 1] - np.repeat(m.p[:, 1].reshape(24, 16).mean(0)[None], 24, 0).ravel(), m.p[:, 2] - np.repeat(m.p[:, 2].reshape(24, 16).mean(0)[None], 24, 0).ravel()], 1); pal(m, mat, 1.55, 1.2); m.two = True; m.lining = DARK; 
        if trim: m.hem = [(m.uv[:, 1] * 15 > 11.5, GOLDS)]
        L.append(m)
        def tail(u, v):
            x = np.interp(v * 9, np.arange(10), [0, .15, .32, .5, .66, .80, .88, .885, .95, 1]); c = (u - .5) * 2; hw = tw * (.35 + .95 * x ** .8); q = np.stack([s_ * (.006 + spread * x ** .9), -tails * x, back * (.010 + (.085 if trim else .012) * x ** .8)], 1); return q + np.stack([c * hw, -.018 * (tails / .12) * x * (s_ * c) * .9 - .012 * (tails / .12) * x * (np.abs(c) < .01), back * .010 * np.sin(c * 4 + x * 5) * x], 1)
        m = grid(9, 10, tail); m.cen = np.tile([0, 0, float(back)], (90, 1)); pal(m, mat, 1.5, 1.2); m.two = True; m.lining = DARK
        if trim: m.hem = [(m.uv[:, 1] * 9 > 6.5, GOLDS)]
        L.append(m)
    k = ellip([0, 0, back * .004], [w * .125, h * .36, dep * .85], 14, 10); pal(k, mat, 1.95, 1); L.append(k)
    for m in L: m.p = m.p + at; m.w = {bone: np.ones(len(m.p))}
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
def fin(L, k): m = join(L); m.n = nz(m.normals() * (1 - k) + nz(m.p * [1, .75, 1]) * k); m.p = m.p * HD + C; k = (.38 + .57 * ss(-.07, .03, m.p[:, 2])) * ss(.10, -.02, m.p[:, 1]); m.w = {'head': 1 - k, 'chest': k}; return m   # 垂到肩膀以下的頭髮跟著胸口走，轉頭、扭腰時才不會插進肩膀。背後那片只跟四成，彎腰時才不會擠成一團
def hair_short():
    """照設計圖的短刺髮：頭型圓、髮尾一撮撮往外翹一點，耳朵和後頸露出來，頭頂兩三根豎起來"""
    global EDGE; EDGE = .6; L = [hair_cap()]; tip = lambda t, a, p: 1 - np.clip((t - a) / (1 - a), 0, 1) ** p * .985
    for az, yb, w, tn in [(180, -.150, .044, -.4), (156, -.142, .042, -.45), (-156, -.146, .042, -.4), (132, -.122, .038, -.5), (-132, -.124, .038, -.5)]: L.append(fall(az, 26, yb, w, .020, 1.04, .0, tn, .006, -.098))
    for az, yb, w in [(104, -.088, .030), (116, -.108, .034), (128, -.124, .036), (142, -.134, .038)]:
        for s_ in (-1, 1): q = sph(s_ * az, -12, 1.05); L.append(lock([sph(s_ * az, 30, 1.05), sph(s_ * az, 6, 1.09), q, [q[0] * .80, yb, q[2] * .86 - .004]], w, .014, -.35, n=12))   # 耳後到後頸
    sp = lambda t: (.50 + .50 * ss(0, .3, t)) * tip(t, .42, 1.5)
    for az, e0, e1, k1, w, tn in [(176, 34, -36, 1.26, .048, .0), (-158, 32, -34, 1.28, .046, .2), (152, 32, -35, 1.27, .046, .1), (-136, 34, -27, 1.30, .044, -.05), (130, 34, -28, 1.30, .044, .25), (112, 36, -10, 1.46, .038, .0), (-112, 36, -11, 1.46, .038, .15),
            (170, 56, -14, 1.42, .050, .25), (-172, 54, -18, 1.38, .050, .05), (146, 56, -8, 1.52, .046, -.05), (-148, 56, -7, 1.53, .046, .2), (122, 58, 4, 1.60, .044, .2), (-122, 58, 5, 1.61, .044, .0), (98, 60, 9, 1.56, .040, .1), (-98, 60, 8, 1.56, .040, .3)]:
        L.append(lock([sph(az, min(80, e0 + 28), 1.06), sph(az, e0, 1.20), sph(az, lerp(e0, e1, .6), 1.245), sph(az + 5 * np.sign(az), e1, k1)], w, .024, tn, n=16, prof_=sp))
    for az, e, k1, w, tn in [(165, 52, 1.34, .056, .2), (-160, 50, 1.36, .056, .1), (120, 54, 1.44, .052, .05), (-118, 54, 1.46, .052, .25), (84, 40, 1.50, .046, .15), (-84, 40, 1.52, .046, .3), (62, 50, 1.32, .046, .0), (-64, 48, 1.36, .046, .15)]:
        L.append(lock([sph(az * .4, 80, 1.09), sph(az * .8, 72, 1.20), sph(az, e + 10, 1.28), sph(az, e, k1)], w, .026, tn, n=16, prof_=sp))
    for P, w, tn in [([sph(20, 80, 1.1), [.006, .182, -.004], [-.002, .208, .010], [-.030, .222, .022]], .017, .5), ([sph(-30, 78, 1.1), [-.026, .176, -.016], [-.050, .198, -.022], [-.088, .196, -.020]], .020, .3), ([sph(60, 78, 1.1), [.032, .176, -.014], [.056, .196, -.020], [.090, .186, -.020]], .020, .2)]: L.append(lock(P, w, .011, tn, k=8, n=14, prof_=lambda t: .9 * tip(t, .25, 1.5)))   # 豎起來的幾根
    pf = lambda t: (.40 + .60 * ss(0, .35, t)) * tip(t, .36, 1.3)   # 瀏海：從右上往左下掃，中間一束最長
    for a0, e0, am, a1, e1, w, tn, bw in [(16, 70, 56, 47, -8, 0.044, 0.25, 1.21), (14, 72, 41, 30, 1, 0.046, 0.0, 1.235), (8, 75, 25, 13, -7, 0.046, 0.2, 1.26), (2, 75, 7, -4, -8, 0.044, 0.05, 1.265), (-5, 75, -12, -23, -6, 0.044, 0.3, 1.25), (-10, 73, -34, -42, -1, 0.044, 0.05, 1.23), (-14, 70, -52, -56, -11, 0.036, 0.2, 1.2), (6, 75, 13, 1, 0, 0.014, 0.55, 1.285)]:
        L.append(lock([sph(a0, e0, 1.09), sph(lerp(a0, am, .6), lerp(e0, e1, .28), bw), sph(am, lerp(e0, e1, .66), bw - .01), sph(a1, e1, 1.165)], w, .021, tn, n=18, prof_=pf))
    for s in (-1, 1):   # 鬢角：耳朵前面一小撮
        for az, yb, w, tn in [(66, -.078, .020, .1), (78, -.040, .026, -.1)]: q = sph(s * az, -8, 1.10); L.append(lock([sph(s * az, 50, 1.10), sph(s * az, 20, 1.18), [q[0], -.016, q[2]], [q[0] * .97, yb, q[2] + .010]], w, .015, tn, n=14, prof_=sp))
    return L, [], []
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
    """照設計圖的長捲髮：中間分線、瀏海一束束往中間收尖、兩側長束框住臉，上半部往後綁大蝴蝶結，髮尾大波浪往外捲"""
    global EDGE; EDGE = .75; L = [hair_cap()]; T = []
    tip = lambda t, a, p: 1 - np.clip((t - a) / (1 - a), 0, 1) ** p * .985
    wav = lambda t: (.50 + .50 * ss(0, .25, t)) * tip(t, .45, 1.9)
    for az, yb, w, tn in [(180, -.170, .060, -.4), (148, -.170, .056, -.45), (-148, -.170, .056, -.4), (120, -.165, .048, -.5), (-120, -.165, .048, -.45)]: L.append(fall(az, 30, yb, w, .026, 1.06, .0, tn, .004, -.120))
    # 背後：一大片往外張的波浪，髮尾往外翹
    for az, yt, w, tn, ph, out_, k0 in [(180, -.345, .062, -.25, .2, .01, 0), (160, -.350, .060, -.15, 1.1, .05, 0), (-160, -.350, .060, -.2, 2.6, .05, 0), (140, -.335, .056, -.05, 2.0, .08, 0), (-140, -.335, .056, 0, .5, .08, 0), (122, -.315, .050, .05, .3, .10, 0), (-122, -.315, .050, .1, 3.4, .10, 0),
            (172, -.290, .050, .25, 2.9, .03, .07), (-170, -.295, .050, .3, 1.3, .03, .07), (150, -.285, .048, .3, .7, .07, .07), (-150, -.290, .048, .2, 3.9, .07, .07), (128, -.265, .044, .3, 1.8, .10, .06), (-128, -.265, .044, .35, 4.6, .10, .06)]:
        P = [sph(az, 44, 1.04), sph(az, 30, 1.10), sph(az, 12, 1.18 + k0 * .7), sph(az, -8, 1.20 + k0)]; b = P[-1]; dx, dz = math.sin(az * D), math.cos(az * D)
        for i in range(1, 9): t = i / 8; o = .055 * math.sin(math.pi * .5 * t) + out_ * t ** 1.5; q = .020 * math.sin(t * 9.4 + ph) * (.35 + t); P.append([b[0] + dx * o * 1.15 + q * abs(dz) + .006 * math.sin(ph), lerp(b[1], yt, t) + .012 * max(0, t - .85) / .15, b[2] + dz * o * .75 - q * .55 * abs(dx)])
        T.append(lock(P, w, .027, tn, n=32, prof_=wav))
    # 兩側：耳後往外張的大波浪、垂到胸前的捲束
    for s in (-1, 1):
        for P, w, tn, tk in [([[.098, .050, -.080], [.128, -.010, -.078], [.140, -.070, -.070], [.176, -.125, -.058], [.204, -.180, -.040], [.182, -.235, -.022], [.200, -.290, -.004]], .037, .05, 0), ([[.104, .030, -.060], [.130, -.030, -.056], [.136, -.085, -.044], [.160, -.135, -.026], [.172, -.180, -.006], [.150, -.225, .012], [.162, -.272, .026]], .033, .3, 0),
                         ([[.116, .040, .046], [.126, -.030, .050], [.118, -.085, .056], [.108, -.125, .066], [.124, -.165, .078], [.102, -.205, .088], [.110, -.250, .090]], .026, .1, 1), ([[.110, .020, .062], [.118, -.050, .066], [.102, -.100, .074], [.088, -.140, .082], [.096, -.180, .090], [.078, -.222, .094]], .018, .35, 1)]:
            j_ = 1 + .03 * s; L.append(lock([[s * x, y * (1 if y > -.1 else j_), z] for x, y, z in P], w, w * .62, tn + .06 * s, n=34, out=None, prof_=wav))
    # 往後收到蝴蝶結的頭髮：從分線兩邊順著耳朵上面往後
    for a0, e0, a1, e1, w, tn in [(20, 74, 74, 58, .050, .25), (28, 66, 84, 44, .050, .05), (-20, 74, -74, 58, .050, .2), (-28, 66, -84, 44, .050, .3), (50, 54, 94, 28, .046, .15), (-50, 54, -94, 28, .046, .1), (8, 80, 166, 74, .052, .35), (-8, 80, -166, 72, .052, .2), (16, 78, 118, 68, .054, .0), (-16, 78, -118, 68, .054, .15), (12, 80, 142, 72, .052, .2), (-12, 80, -142, 72, .052, .05), (66, 40, 100, 16, .044, .3), (-66, 40, -100, 16, .044, .35), (72, 24, 104, 6, .034, -.1), (-72, 24, -104, 6, .034, -.05)]:
        z_ = 1 if a1 > 0 else -1; L.append(lock([sph(a0, e0, 1.08), sph(a1, e1, 1.215), sph(z_ * max(140, abs(a1)), lerp(e1, 28, .6), 1.27), sph(z_ * 177, 26, 1.24)], w, .020, tn, n=18, prof_=lambda t: (.5 + .5 * ss(0, .3, t)) * (1 - .55 * ss(.55, 1, t))))
    # 瀏海：每一束上寬下尖，中間的壓在兩邊上面
    pf = lambda t: (.36 + .64 * ss(0, .40, t)) * tip(t, .36, 1.3)
    for a0, e0, a1, am, e1, w, tn, bw in [(-12, 70, -39, -43, -2.5, 0.04, -0.05, 1.2), (12, 70, 42, 43, -4.5, 0.04, 0.15, 1.2), (-10, 72, -24, -33, -2.5, 0.04, 0.3, 1.225), (10, 72, 27, 34, -0.5, 0.04, 0.0, 1.225), (-6, 74, -10, -21, -6.5, 0.04, 0.05, 1.24), (-3, 74, 3, -7, -10.5, 0.036, 0.2, 1.255), (6, 74, 15, 21, -4.5, 0.04, 0.35, 1.24), (2, 73, 6, 5, -5.5, 0.044, -0.1, 1.2), (3, 74, 11, -5, -1.5, 0.012, 0.6, 1.285)]:
        L.append(lock([sph(a0, e0, 1.09), sph(lerp(a0, am, .55), lerp(e0, e1, .28), bw - .02), sph(am, lerp(e0, e1, .64), bw), sph(lerp(am, a1, .6), lerp(e0, e1, .86), bw - .03), sph(a1, e1, 1.165)], w, .021, tn, n=20, prof_=pf))
    # 分線兩邊拱起來、框住臉的長束
    for s in (-1, 1):
        for P, w, tn, th in [([sph(s * 3, 80, 1.08), sph(s * 24, 68, 1.25), sph(s * 50, 40, 1.27), sph(s * 60, 8, 1.24), [s * .126, -.045, .066], [s * .098, -.092, .084]], .040, .1, .022), ([sph(s * 4, 82, 1.09), sph(s * 34, 72, 1.24), sph(s * 66, 42, 1.26), sph(s * 74, 8, 1.23), [s * .142, -.040, .040], [s * .134, -.080, .056]], .036, -.05, .022)]:
            L.append(lock(P, w, th, tn + .05 * s, n=24, prof_=lambda t: (.34 + .66 * ss(0, .40, t)) * tip(t, .48, 1.8)))
    return L, T, bow([0, .076, -.196], .140, .074, .30, .042, .195, tw=.034, spread=.060)

# ---------- 衣服 ----------
def pal(m, cols, base=1.6, amp=1.0, a=None, extra=0):
    """顏色照環境陰影和皺褶高低取：凹的暗、凸的亮"""
    m.shade = (cols, base, amp, extra); return m
def rough(m, it=6):
    """皺褶高低：跟磨平過的自己比，凸出來是正的"""
    s = smooth(m, .5, it); return np.sum((m.p - s.p) * m.normals(), 1)
def weight_arm(m, s='L'):
    p = m.p; t = (p - uL) @ ud; k = ss(-.02, .035, t); w = limb_w(p, uL, eL, wL, ('u', 'l'), .022); return {'chest': (1 - k), 'ubL': k * w['u'], 'laL': k * w['l']}

PARTS = {'skin': [], 'cloth': [], 'cloak': [], 'gear': [], 'hair': [], 'flow': []}
def put(g, m, w, both=False):
    m.w = w; PARTS[g].append(m)
    if both: q = side(m); q.shade = getattr(m, 'shade', None); q.nk = getattr(m, 'nk', None); PARTS[g].append(q)
    return m

def build_m():
    """照設計圖：米白短外套、深藍翻領和後肩片、金滾邊，深藍腰封、分片下襬，斜背帶，紅圍巾，單邊鐵肩甲，深藍長褲塞進棕色翻摺長靴"""
    A_ = lambda a: np.abs((a + math.pi) % TAU - math.pi) / D
    def surf(a, y, o=0): w, d, z = prof(y); return np.stack([np.sin(a) * (w + o), y, z + np.cos(a) * (d + o)], 1)
    def sheet(k, n, a0, a1, yb, yt, o, mat, base, two=True, hem=None):
        m = grid(k, n, lambda u, v: (lambda a: surf(a, lerp(yb(a), yt(a), v), o(lerp(yb(a), yt(a), v), v)))(lerp(a0, a1, u) * D)); pal(m, mat, base, 1.15); m.two = two; m.lining = DARK; put('cloth', m, wt_torso(m.p)); return m
    def pipe(A, Y, o=.005, r=.0036, mat=GOLDS): A, Y = np.asarray(A, float), np.asarray(Y, float); t = tube(surf(A, Y, o), lambda t: (r, r * .85), 7, max(8, len(A) * 2), (0, 0, 1)); pal(t, mat, 1.6, .6); put('gear', t, wt_torso(t.p))
    c_ = lambda v: (lambda a: 0 * a + v)
    # 襯衫和中間的金邊門襟
    m = torso(-.175, .085, .003, 40, 20); pal(m, CREAM, 1.55, 1.); put('cloth', m, wt_torso(m.p))
    yy = np.linspace(.030, -.140, 12)
    for x in (-5, 5): pipe(0 * yy + x * D, yy, .004, .0030)
    # 腰封、皮帶、扣環
    sheet(48, 6, 0, 360, c_(-.165), c_(-.110), lambda y, v: .009, BLUE, 1.35)
    def belt(y0, y1, off, tilt=0, base=1.3, mat=LEA):
        def fn(u, v): a = u * TAU; t = v * TAU; h = (y1 - y0) / 2; c = (y0 + y1) / 2 + tilt * np.sin(a - .6); w, d, z = prof(c); o = off + .0045 * np.cos(t); return np.stack([np.sin(a) * (w + o), c + np.sin(t) * h, z + np.cos(a) * (d + o)], 1)
        m = grid(48, 9, fn, True); pal(m, mat, base, .9); put('cloth', m, wt_torso(m.p))
    belt(-.190, -.150, .016); belt(-.222, -.198, .036, .018, 1.1)
    zb = prof(-.170)[1] + .018
    for q in ([[-.019, -.187], [.019, -.187]], [[-.019, -.153], [.019, -.153]], [[-.019, -.190], [-.019, -.150]], [[.019, -.190], [.019, -.150]], [[0, -.170], [.019, -.170]]): P = np.array([[x, y, zb] for x, y in q]); t = tube([P[0], P.mean(0), P[1]], lambda t: (.0038, .0038), 7, 5); flat(t, GOLDS, 1.9); put('gear', t, wt_torso(t.p))
    # 下襬：一片白一片藍，前後開衩，金邊
    HV = [0, .3, .6, .84, .845, 1]
    def tail(u, v, a0, a1, L): x = rowsv(v, HV); a = lerp(a0, a1, u) * D; yy = -.178 - L * x - .022 * x * np.exp(-((u - .5) / .35) ** 2) * (a1 - a0 < 60); w, d, z = prof(np.full_like(u, -.178)); o = .012 + .040 * x; return np.stack([np.sin(a) * (w + o), yy, z + np.cos(a) * (d + o)], 1)
    for a0, a1, mat in [(3, 30, CREAM), (30, 74, BLUE), (74, 112, CREAM), (112, 146, BLUE), (146, 178, CREAM)]:
        for s in (1, -1):
            m = grid(14, 6, lambda u, v: tail(u, v, s * a0, s * a1, .088)); pal(m, mat, 1.6 if mat == CREAM else 1.35, 1.1); m.two = True; m.lining = DARK; m.hem = [(m.uv[:, 1] * 5 > 3.5, GOLDS)]; k = ss(-.19, -.30, m.p[:, 1]) * .8; l = ss(-.05, .05, m.p[:, 0]); put('cloth', m, {'hip': 1 - k, 'skL': k * l, 'skR': k * (1 - l)})
            P = tail(np.full(8, 1.), np.linspace(0, 1, 8), s * a0, s * a1, .088); t = tube(P, lambda t: (.0030, .0030), 6, 10, (0, 0, 1)); pal(t, GOLDS, 1.6, .5); k = ss(-.19, -.30, t.p[:, 1]) * .8; l = ss(-.05, .05, t.p[:, 0]); put('gear', t, {'hip': 1 - k, 'skL': k * l, 'skR': k * (1 - l)})
    # 短外套：前面敞開
    op = lambda y: interp(y, [-.122, -.02, .065], [30, 24, 15]); jo = lambda y, v: .0165 + .006 * ss(.35, 0, v)
    m = grid(56, 14, lambda u, v: (lambda y: surf(lerp(op(y), 360 - op(y), u) * D, y, jo(y, v)))(lerp(-.122, .072, v))); pal(m, CREAM, 1.55, 1.25); m.two = True; m.lining = DARK; put('cloth', m, wt_torso(m.p))
    aa = np.linspace(30, 330, 60) * D; pipe(aa, 0 * aa - .121, .0235, .0042); pipe(aa[2:-2], 0 * aa[2:-2] - .106, .0222, .0022)
    for s in (-1, 1):   # 翻領：上寬下尖
        yl = np.linspace(-.118, .066, 14); pipe(s * op(yl) * D, yl, .020, .0036)
        W = lambda y: interp(y, [-.085, -.03, .030, .034, .068], [0, 17, 31, 25, 27])
        m = grid(7, 14, lambda u, v: (lambda y: surf(s * (op(y) + W(y) * u) * D, y, .0225 + .003 * np.sin(u * math.pi)))(lerp(-.085, .068, v))); pal(m, BLUE, 1.4, 1.1); m.two = True; m.lining = DARK; put('cloth', m, wt_torso(m.p)); yl = np.linspace(-.084, .066, 22); pipe(s * (op(yl) + W(yl)) * D, yl, .0245, .0030)
        for y_ in (.012, -.040): p = surf(np.array([s * (op(y_) + W(y_) * .55) * D]), np.array([y_]), .027)[0]; g = ellip(p, [.0062, .0062, .0045], 8, 6); flat(g, GOLDS, 2.); put('gear', g, wt_torso(g.p))
    yk = lambda a: interp(A_(a), [100, 140, 180], [.030, .018, -.020]); m = sheet(36, 8, 104, 256, yk, c_(.073), lambda y, v: .0205, BLUE, 1.4); aa = np.linspace(104, 256, 31) * D; pipe(aa, yk(aa), .0225, .0034)   # 後肩片
    for dx, dy in ((0, .010), (0, -.008), (.010, 0), (-.010, 0)): g = ellip([dx, .022 + dy, prof(.022)[2] - prof(.022)[1] - .022], [.0045 + abs(dx) * .4, .0045 + abs(dy) * .5, .003], 8, 6); flat(g, GOLDS, 1.9); put('gear', g, wt_torso(g.p))
    # 斜背帶：從鐵肩甲那邊的肩膀到另一邊腰
    P = []
    for t in np.linspace(0, 1, 16): x = lerp(-.088, .072, t); y = lerp(.040, -.142, t); w, d, z = prof(y); o = lerp(.030, .020, t); P.append([x, y, z + (d + o) * math.sqrt(max(.05, 1 - (x / (w + o)) ** 2))])
    t = tube(P, lambda t: (.0125, .0035), 10, 26, (0, 0, 1)); pal(t, LEA, 1.35, .9); put('cloth', t, wt_torso(t.p)); c = np.array(P[7])
    for q in ((-.014, .006, .010, .016), (.006, -.014, .014, .010)): g = tube([c + [q[0], q[1], .006], c + [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, .006], c + [q[2], q[3], .006]], lambda t: (.0032, .0032), 6, 4); flat(g, GOLDS, 1.9); put('gear', g, wt_torso(g.p))
    arms_(LEA)
    # 長褲：膝蓋下面蓬一點塞進靴口
    hp = ellip([0, -.262, -.006], [.086, .056, .068], 24, 14); pal(hp, PANT, 1.5, .8); put('cloth', hp, {'hip': np.ones(len(hp.p))})
    th = tube([hL + [0, .03, 0], lerp(hL, kL, .45), kL, lerp(kL, aL, .24)], lambda t: (interp(t, [0, .25, .6, .85, 1], [.054, .0545, .0485, .0490, .042]),) * 2, 24, 26, disp=lambda t, an: .0034 * np.sin(t * 30 + 1.9 * np.sin(an)) * ss(.4, .8, t)); pal(th, PANT, 1.55, 1.1); put('cloth', th, limb_w(th.p, hL, kL, aL, ('ulL', 'llL'), .035), True)
    boots_(BOOT, LEA)
    # 立領：米白、金邊，前面開一個小口，圍巾上面看得見
    LV = [0, .3, .6, .80, .805, 1]
    def coll_(u, v): x = rowsv(v, LV); a = lerp(12, 348, u) * D; r_ = interp(x, [0, 1], [.050, .0485]); return np.stack([np.sin(a) * r_, .070 + .062 * x - .010 * np.cos(a) * x, .000 + np.cos(a) * r_], 1)
    m = grid(40, 6, coll_); pal(m, CREAM, 1.7, 1.); m.two = True; m.lining = CREAM; m.hem = [(m.uv[:, 1] * 5 > 3.5, GOLDS)]; put('cloth', m, one(m, 'chest'))
    # 鐵肩甲：三片往外疊，蓋在沒拿劍的那邊
    ax_ = nz(np.array([.80, .62, 0.])); e2 = np.array([0, 0, 1.]); e1 = np.cross(e2, ax_)
    for i, (at_, R_, h, t0) in enumerate([(-.006, .079, .053, 0), (.026, .074, .038, .46), (.052, .070, .032, .50)]):
        cc = uL + ud * at_ + np.array([.002, .010, -.002]); dirn = nz(ax_ * (1 - .28 * i) + ud * (.30 * i)); q1 = nz(np.cross(e2, dirn))
        def dome(u, v): a = u * TAU; e = lerp(math.pi / 2, .10, v if i == 0 else t0 + (1 - t0) * v); return cc + np.outer(np.sin(e), dirn) * h + np.outer(np.cos(e) * np.cos(a), q1) * R_ + np.outer(np.cos(e) * np.sin(a), e2) * R_ * 1.02
        m = grid(28, 12, dome, True); m.two = True; m.lining = LEA; pal(m, STEEL, .42 - .08 * i, 1.); m.hem = [(m.uv[:, 1] > .84, GOLDS)]; k = np.full(len(m.p), [.35, .55, .75][i]); m.w = {'chest': 1 - k, 'ubL': k}; q = side(m); q.shade, q.two, q.lining, q.hem = m.shade, True, LEA, m.hem; put('gear', q, q.w)
    # 圍巾：鬆鬆繞兩圈，壓低，下巴和領子看得見；背後一長一短的尾巴
    for y0, r_, th_, ph, bs in [(.046, .078, .0270, 0., 1.45), (.083, .068, .0235, 2.1, 1.7)]:
        def fn(u, v): a = u * TAU; b = v * TAU; q = th_ * (1 + .15 * np.sin(a * 3 + b * 2 + ph) + .08 * np.sin(a * 7 - b * 3 + ph * 2)); w = r_ + q * np.cos(b); return np.stack([np.sin(a) * w * 1.10, y0 + q * .80 * np.sin(b) - .016 * np.cos(a) + .005 * np.sin(a * 2 + ph), .002 + np.cos(a) * w], 1)
        m = grid(56, 14, fn, True); pal(m, RED, bs, 1.3); put('cloth', m, one(m, 'chest'))
    for s, L_, w0, ph in [(.45, .215, .036, 0), (1.15, .120, .026, 1.4)]:
        m = tube([[s * .050, .070, -.078], [s * .052, .020, -.108], [s * .058, -.02 - L_ * .3, -.118], [s * .062, .05 - L_, -.124]], lambda t: (interp(t, [0, .2, .9, 1], [.016, w0 * .8, w0, w0 * .96]), .0050), 14, 22, (0, 0, 1), disp=lambda t, an: .0045 * np.sin(np.cos(an) * 5 + ph + t * 3) * ss(.1, .5, t)); pal(m, RED, 1.6, 1.2); put('flow', m, one(m, 'chest'))
def rowsv(v, t): n = len(t) - 1; return np.interp(v * n, np.arange(n + 1), t)
def one(m, b): return {b: np.ones(len(m.p))}
def arms_(mat):
    # 袖子：貼身，手肘有幾條折痕；手套：喇叭口反摺、金邊
    a, b = uL - ud * .010 + [0, .004, 0], lerp(eL, wL, .62)
    m = tube([a, lerp(uL, eL, .5), eL - ud * .012, eL + fd * .012, b], lambda t: (interp(t, [0, .1, .3, .55, .75, 1], [.030, .038, .0385, .0345, .0320, .0285]),) * 2, 24, 34, (0, 0, 1), lambda t, an: .0024 * np.sin(t * 46 + 2.2 * np.sin(an)) * (.25 + np.exp(-((t - .58) / .13) ** 2)), capa=True); pal(m, CREAM, 1.53, 1.2); put('cloth', m, weight_arm(m), True)
    f_ = lambda t, x, y: interp(t, x, y)
    GV = [0, .25, .5, .62, .7, .74, .745, .93, .935, 1]
    def glove(u, v): x = rowsv(v, GV); an = u * TAU; n1 = nz(np.cross(fd, [0, 0, 1])); n2 = np.cross(fd, n1); r_ = interp(x, [0, .25, .5, 1], [.0250, .0275, .0315, .0455]); c = lerp(eL, wL, 1.02)[None] + np.outer(-(x * .072 + .010 * x ** 4 * np.maximum(0, np.cos(an * 2))), fd); return c + np.outer(np.cos(an) * r_, n1) + np.outer(np.sin(an) * r_, n2)
    m = grid(28, 10, glove, True); pal(m, mat, 1.68, 1.1); m.two = True; m.lining = DARK; m.hem = [(m.uv[:, 1] * 9 > 7.5, GOLDS)]; put('cloth', m, one(m, 'laL'), True)
def boots_(mat, sole):
    kd = nz(aL - kL); at = lambda q: lerp(kL, aL, q)
    bt = tube([at(.20), at(.50), at(.80), aL + [0, -.008, 0]], lambda t: (interp(t, [0, .3, .65, .85, 1], [.0425, .0430, .0365, .0355, .0375]),) * 2, 24, 22, disp=lambda t, an: .0020 * np.sin(t * 34 + 1.8 * np.sin(an + 1)) * ss(.55, .8, t)); pal(bt, mat, 1.48, 1.1); put('cloth', bt, limb_w(bt.p, kL, aL, aL + [0, -.05, .0], ('llL', 'ftL'), .03), True)
    sm = tube([at(.34) + [0, 0, .044], at(.60) + [0, 0, .042], at(.84) + [0, 0, .038]], lambda t: (.0018, .0018), 6, 12); pal(sm, mat, .9, .3); put('cloth', sm, one(sm, 'llL'), True)
    CV = [0, .3, .6, .74, .745, .92, .925, 1]
    def cuff(u, v): x = rowsv(v, CV); an = u * TAU; c = at(.13)[None] + np.outer(x * (.064 - .016 * np.exp(-((an - .0) % TAU / .22) ** 2) - .016 * np.exp(-((TAU - an) / .22) ** 2)), kd); r_ = .0455 + .0095 * np.sin(x * 2.2); return c + np.stack([np.sin(an) * r_, 0 * an, np.cos(an) * r_], 1)
    m = grid(36, 8, cuff, True); pal(m, mat, 1.73, 1.1); m.two = True; m.lining = DARK; m.hem = [(m.uv[:, 1] * 7 > 5.5, GOLDS)]; put('cloth', m, one(m, 'llL'), True)
    st = tube([at(.385), at(.41), at(.435)], lambda t: (.0455, .0455), 20, 4); pal(st, mat, 1.1, .6); put('cloth', st, one(st, 'llL'), True); g = ellip(at(.41) + [.030, 0, .036], [.009, .009, .006], 8, 6); flat(g, GOLDS, 1.9); put('gear', g, one(g, 'llL'), True)
    ax, ay, az = aL; ft = tube([[ax, ay - .010, az - .040], [ax + .001, ay - .008, az], [ax + .003, ay - .016, az + .042], [ax + .006, ay - .020, az + .084]], lambda t: (interp(t, [0, .12, .4, .75, .93, 1], [.021, .036, .037, .0395, .030, .014]), interp(t, [0, .12, .4, .75, .93, 1], [.018, .034, .032, .023, .017, .008])), 22, 18, (0, 1, 0)); ft.p[:, 1] = np.maximum(ft.p[:, 1], ay - .032); pal(ft, mat, 1.48, 1.1); put('cloth', ft, one(ft, 'ftL'), True)
    so = tube([[ax + .001, ay - .034, az + .004], [ax + .003, ay - .035, az + .042], [ax + .006, ay - .035, az + .088]], lambda t: (interp(t, [0, .1, .6, .9, 1], [.026, .037, .0415, .033, .016]), .0050), 18, 12, (0, 1, 0)); pal(so, sole, 1.0, .4); put('cloth', so, one(so, 'ftL'), True); he = tube([[ax, ay - .026, az - .026], [ax, ay - .040, az - .026]], lambda t: (.030, .026), 16, 4); pal(he, sole, 1.0, .5); put('cloth', he, one(he, 'ftL'), True)
def build():
    """照設計圖：米白金邊短披肩、白背心深藍側片、白藍百褶裙加荷葉邊、手套、翻摺長靴"""
    hip_w = lambda p: (lambda k, l: {'hip': 1 - k, 'skL': k * l, 'skR': k * (1 - l)})(ss(-.20, -.34, p[:, 1]), ss(-.07, .07, p[:, 0]))
    # 襯衫、胸前打褶的前襟、小扣子
    m = torso(-.10, .085, .003, 40, 14); pal(m, CREAM, 1.53, 1.); put('cloth', m, wt_torso(m.p))
    for x in (-.013, 0, .013): yy = np.linspace(.060, -.030, 8); w, d, z = prof(yy); t = tube(np.stack([0 * yy + x, yy, z + d * np.sqrt(1 - (x / w) ** 2) + .003], 1), lambda t: (.0062, .0040), 8, 10, (0, 0, 1)); pal(t, CREAM, 1.68, .9); put('cloth', t, wt_torso(t.p))
    # 背心：下緣前面兩個尖角、後面一個尖角
    hem = lambda a: interp(np.abs((a + math.pi) % TAU - math.pi) / D, [0, 4, 18, 40, 62, 110, 150, 180], [-.206, -.210, -.250, -.212, -.203, -.208, -.220, -.248]); top = lambda a: interp(np.abs((a + math.pi) % TAU - math.pi) / D, [0, 3, 26, 50, 180], [-.022, -.020, .030, .055, .055])
    def surf(a, y, o=0): w, d, z = prof(y); q = .011 + o + .034 * ss(-.150, -.25, y) + .004 * ss(-.06, .0, y) * np.exp(-((np.abs((a + math.pi) % TAU - math.pi) - .55) / .35) ** 2); return np.stack([np.sin(a) * (w + q), y, z + np.cos(a) * (d + q)], 1)
    def panel(a0, a1, k, mat, o, base): m = grid(k, 16, lambda u, v: (lambda a: surf(a, lerp(hem(a), top(a), v), o))(lerp(a0, a1, u) * D)); pal(m, mat, base, 1.15); m.two = True; m.lining = DARK; put('cloth', m, wt_torso(m.p)); return m
    panel(30, 330, 56, BLUE, 0, 1.45); panel(-36, 36, 26, CREAM, .0035, 1.95); panel(146, 214, 20, CREAM, .0035, 1.9)
    def pipe(A, Y, r=.0042, o=.005): P = surf(np.asarray(A, float), np.asarray(Y, float), o); t = tube(P, lambda t: (r, r * .8), 7, len(P) * 2, (0, 0, 1)); pal(t, GOLDS, 1.8, .6); put('gear', t, wt_torso(t.p))
    for a in (-36, 36, 146, 214): yy = np.linspace(float(hem(a * D)), float(top(a * D)), 14); pipe(0 * yy + a * D, yy, .0034)
    aa = np.linspace(0, TAU, 73); P = surf(aa, hem(aa), .005); t = tube(surf(aa, hem(aa), .008), lambda t: (.0052, .0046), 7, 150, (0, 1, 0)); pal(t, GOLDS, 1.6, .6); put('gear', t, wt_torso(t.p))
    yy = np.linspace(-.024, -.206, 12); pipe(0 * yy + 7 * D, yy, .0034, .0065); aa = np.linspace(-50, 50, 21) * D; pipe(aa, top(aa), .0040)
    for y in (-.050, -.092, -.134, -.176): p = surf(np.array([-1. * D]), np.array([y]), .008)[0]; g = ellip(p, [.0078, .0078, .0045], 10, 6); flat(g, GOLDS, 2.1); put('gear', g, wt_torso(g.p))
    for s in (-1, 1): p = surf(np.array([s * 36 * D]), np.array([-.160]), .007)[0]; g = ellip(p, [.0075, .0075, .005], 10, 6); flat(g, GOLDS, 2.1); put('gear', g, wt_torso(g.p))
    # 百褶裙：箱形褶，左右前後各夾一片深藍；下緣兩條金線，再接荷葉邊
    NP = 16; VS = [0, .12, .25, .40, .55, .68, .78, .785, .815, .82, .86, .865, .925, .93, 1]; Y0, LS = -.172, .212
    def skr_(a, v, o=0): w, d, z = prof(np.full_like(a, Y0)); r_ = .008 + .118 * v ** 1.1; q = (a / TAU * NP + .5) % 1; f = (.002 + .010 * v) * (1 - 2.0 * np.exp(-((q - .5) / .16) ** 2)) * 1.; f = (.002 + .0095 * v) * np.where(np.minimum(q, 1 - q) < .10, -1.3, 1 - .5 * np.abs(q - .5)); return np.stack([np.sin(a) * (w + r_ + f + o), Y0 - LS * v, z + np.cos(a) * (d + r_ * .96 + f + o)], 1)
    ps = grid(224, len(VS), lambda u, v: skr_(u * TAU, rowsv(v, VS)), True); pal(ps, CREAM, 1.53, 1.3); ps.two = True; ps.lining = DARK; a_ = ps.uv[:, 0] * 360; q = (ps.uv[:, 0] * NP + .5) % 1; vv = rowsv(ps.uv[:, 1], VS); navy = np.zeros(len(a_), bool)
    for c in (1.5, 4.5, 6.5, 9.5, 11.5, 14.5): dd = np.abs((ps.uv[:, 0] * NP - c + NP / 2) % NP - NP / 2); navy |= dd < .05 + .24 * vv
    ps.hem = [(navy, BLUE), (((vv > .782) & (vv < .818)) | ((vv > .862) & (vv < .928)), GOLDS)]; put('cloth', ps, hip_w(ps.p))
    def fr(u, v): a = u * TAU; b = skr_(a, np.full_like(a, .97), -.004); f = .0085 * np.sin(a * 40) * v ** .7; rr = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); return b + rr * (f + .010 * v)[:, None] + np.stack([0 * a, -.031 * v + .003 * np.cos(a * 40) * v, 0 * a], 1)
    m = grid(240, 5, fr, True); pal(m, CREAM, 1.73, 1.4); m.two = True; m.lining = DARK; put('cloth', m, hip_w(m.p))
    # 斜掛的劍帶
    aa = np.linspace(-180, 180, 48) * D; P = []
    for a in aa: y = interp(a / D, [-180, -105, -10, 90, 180], [-.224, -.262, -.196, -.190, -.224]); w, d, z = prof(Y0); v = (Y0 - y) / LS; rr = .008 + .118 * v ** 1.1 + .016 - .050 * float(ss(95, 60, abs(((a / D - 30) + 180) % 360 - 180))); P.append([math.sin(a) * (w + rr), y, z + math.cos(a) * (d + rr)])
    t = tube(P, lambda t: (.0035, .0095), 8, 50, (0, 1, 0)); pal(t, LEA, 1.5, .9); put('cloth', t, one(t, 'hip'))
    arms_(CREAM)
    # 腿：露出膝蓋；長靴、反摺靴口、扣帶、鞋跟
    th = tube([hL + [0, .02, 0], lerp(hL, kL, .45), kL, lerp(kL, aL, .4)], lambda t: (interp(t, [0, .25, .55, .72, .85, 1], [.050, .0500, .0420, .0385, .0380, .0350]), interp(t, [0, .25, .55, .72, .85, 1], [.050, .0495, .0415, .0390, .0370, .0350])), 24, 22); flat(th, SKIN, 2.); th.c = None; pal(th, SKIN, 2.0, .35); put('cloth', th, limb_w(th.p, hL, kL, aL, ('ulL', 'llL'), .035), True)
    boots_(BOOT, LEA)
    # 短披肩：前面敞開，蓋過肩膀到上臂中間
    CS = [0, .08, .18, .30, .42, .54, .66, .76, .84, .845, .87, .875, .915, .92, 1]; US = np.concatenate([[0, .0075, .008, .016], np.linspace(.026, .974, 53), [.984, .992, .9925, 1]])
    def cape(u, v):
        x = rowsv(v, CS); uu = np.interp(u * (len(US) - 1), np.arange(len(US)), US); a = lerp(15 + 5 * x, 345 - 5 * x, uu) * D; sx = np.abs(np.sin(a)); f = (.0015 + .0085 * x ** 1.3) * np.sin(a * 8 + .5) * ss(0, .09, np.minimum(uu, 1 - uu))
        rx = interp(x, [0, .15, .35, .6, 1], [.050, .098, .142, .176, .212]); rz = interp(x, [0, .15, .35, .6, 1], [.048, .084, .104, .116, .134]); y = interp(x, [0, .15, .35, .6, 1], [.098, .080, .044, -.014, -.098]) + .006 * np.sin(x * 3) * (1 - sx); y = y - .010 * x * ss(.10, 0, np.minimum(uu, 1 - uu)); return np.stack([np.sin(a) * (rx + f), y, -.002 + np.cos(a) * (rz + f)], 1)
    sh = grid(len(US), len(CS), cape); pal(sh, CREAM, 1.58, 1.25); sh.two = True; sh.lining = DARK; iu = np.round(sh.uv[:, 0] * (len(US) - 1)); iu = np.minimum(iu, len(US) - 1 - iu); iv = np.round(sh.uv[:, 1] * (len(CS) - 1)); sh.hem = [((iv >= 13) | ((iv >= 9) & (iv <= 10)) | (iu <= 1), GOLDS)]
    WK = lambda p: (lambda kl, kr: {'chest': 1 - kl - kr, 'ubL': kl, 'ubR': kr})(*[.72 * ss(.0, .10, (p * [s, 1, 1] - uL) @ ud) * ss(.05, .17, s * p[:, 0]) * np.exp(-((p[:, 2] - .005) / .075) ** 2) for s in (1, -1)])   # 只有手臂外側那一片跟著上臂走，前襟和背後跟胸口
    put('cloak', sh, WK(sh.p))
    for s in (-1, 1):   # 前下角的金線捲葉
        for dx, dy, rt, ln in [(.0, .0, 20, .024), (.006, .002, 75, .022), (-.002, .010, -35, .016)]:
            x0 = np.array([.087 + dx, -.058 + dy]); tt = np.linspace(0, 1, 6); ax_ = x0[0] + ln * tt * math.cos(rt * D) + .004 * np.sin(tt * 5); ay_ = x0[1] + ln * tt * math.sin(rt * D); v_ = interp(-ay_, [.018, .096], [.6, 1]); rx = interp(v_, [.6, 1], [.176, .212]); rz = interp(v_, [.6, 1], [.116, .134]); t = tube(np.stack([s * ax_, ay_, -.002 + rz * np.sqrt(np.maximum(0, 1 - (ax_ / rx) ** 2)) + .009], 1), lambda t: (.0024 * math.sin(.3 + 2.6 * t) + .0005, .0012), 6, 10, (0, 0, 1)); pal(t, GOLDS, 1.9, .4); put('cloak', t, WK(t.p))
    # 襯衫領：往外翻、前面兩個尖角、金邊
    LV = [0, .2, .4, .55, .7, .84, .845, 1]
    def coll_(u, v): x = rowsv(v, LV); a = lerp(9, 351, u) * D; e = np.minimum(u, 1 - u); pt = np.exp(-(e / .055) ** 2); r_ = interp(x, [0, .4, 1], [.041, .044, .068]) + .006 * x * pt; y = interp(x, [0, .4, 1], [.088, .126, .088]) - .024 * pt * ss(.4, 1, x) - .012 * np.cos(a) * ss(.1, .4, x); return np.stack([np.sin(a) * r_, y, .002 + np.cos(a) * r_], 1)
    m = grid(50, 8, coll_); pal(m, CREAM, 1.68, 1.1); m.two = True; m.lining = CREAM; m.hem = [(m.uv[:, 1] * 7 > 5.5, GOLDS)]; put('cloth', m, one(m, 'chest'))
    # 領口蝴蝶結、琥珀胸針
    for m in bow([0, .050, .104], .050, .024, -.45, .011, .062, CREAM, False, .0135, .022, 1, 'chest'): PARTS['cloth'].append(m)
    g = ellip([0, .054, .118], [.0140, .0175, .0070], 16, 10); flat(g, GOLDS, 1.8); put('gear', g, one(g, 'chest')); g = ellip([0, .054, .122], [.0098, .0130, .0062], 14, 10); g.c = ramp(GEM, 1.2 + 70 * (g.p[:, 1] - .050)); put('gear', g, one(g, 'chest'))
build_m() if MALE else build()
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
                for v, c2 in h: m.c = np.where(v[:, None], ramp(c2, t - .2 if c2 == GOLDS else t + .3), m.c)
        else: shade(m, .62 + .38 * np.clip(A / .8, 0, 1))
        if m.two: li = M(m.p - m.n * .0035, [q[::-1] for q in m.f], m.uv); li.n = -m.n; li.w = m.w; A2 = ao(li, tree, 20, .14); li.c = ramp(m.lining, 1.1 + 1.6 * (A2 - .6)); m.lin = li
    return join([q for m in L for q in ([m, m.lin] if m.two else [m])]) if L else None
def orient(L):
    for m in L:
        fix(m)
        if getattr(m, 'cen', None) is not None:
            if np.mean(np.sum(m.normals() * m.cen, 1)) < 0: m.f = [q[::-1] for q in m.f]
        elif m.two:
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
        y = .060 + v * .640; t = v; w = interp(t, [0, .06, .12, .80, 1], [.030, .037, .0305, .0265, .0265]) * (1 - ss(.82, 1.0, t) ** 1.2 * .985); a = u * TAU; c = np.cos(a); return np.stack([np.sign(c) * np.abs(c) ** .8 * w, y, np.sin(a) * (.0072 - .0026 * np.exp(-(c / .20) ** 2)) * np.minimum(1, w / .014)], 1)
    b = grid(16, 32, blade, True); c = np.abs(np.cos(b.uv[:, 0] * TAU)); b.c = ramp(STEEL, .9 + 1.6 * ss(.55, .95, c) - .9 * np.exp(-(c / .25) ** 2) * (b.uv[:, 1] < .8) + .35 * (np.sin(b.uv[:, 0] * TAU) > 0))
    L = [b]; G = []
    for s in (-1, 1):   # 護手：往外變寬、末端像小十字
        G.append(tube([[0, .042, 0], [s * .035, .044, 0], [s * .070, .052, 0], [s * .092, .060, 0]], lambda t: (interp(t, [0, .3, .7, 1], [.0165, .0100, .0105, .0135]), .0110), 10, 14, (0, 0, 1))); e = np.array([s * .096, .061, 0])
        for d_, l_ in (((s * .9, .35, 0), .020), ((-.35 * s, .9, 0), .022), ((.35 * s, -.9, 0), .022)): q = nz(np.array(d_)); G.append(tube([e, e + q * l_ * .5, e + q * l_], lambda t: (interp(t, [0, .5, 1], [.0085, .0095, .0015]), interp(t, [0, 1], [.0090, .002])), 8, 8, (0, 0, 1)))
    for s in (-1, 1): G.append(tube([[0, .050, s * .0035], [0, .100, s * .0055], [0, .150, s * .0045], [0, .185, s * .0030]], lambda t: (interp(t, [0, .25, .5, .75, 1], [.021, .013, .018, .010, .001]), .0045), 8, 16, (0, 0, 1)))
    G += [ellip([0, .046, 0], [.0215, .0235, .0155], 14, 10), ellip([0, -.100, 0], [.0175, .0185, .0155], 6, 8), tube([[0, -.074, 0], [0, -.088, 0]], lambda t: (.0155, .0150), 12, 4)]
    for g in G: g.c = ramp(GOLDS, 1.7 + 10 * (g.p[:, 1] - g.p[:, 1].mean()))
    gem = [ellip([0, .046, z], [.0100, .0130, .0055], 10, 8) for z in (-.0135, .0135)]
    for g in gem: g.c = ramp(GEM, .8 + 60 * (g.p[:, 1] - .046) + .3)
    h = tube([[0, .030, 0], [0, -.030, 0], [0, -.086, 0]], lambda t: (.0122, .0122), 12, 26, disp=lambda t, a: .0010 * np.sin(t * 60 + a * 2)); h.c = ramp(LEA, .7 + .9 * (.5 + .5 * np.sin(h.uv[:, 1] * 60 + h.uv[:, 0] * TAU * 2)))
    L += G + gem + [h]
    y = lambda a, b: [[0, a, 0], [0, (a + b) / 2, 0], [0, b, 0]]
    sc = tube(y(.066, .735), lambda t: (interp(t, [0, .5, .9, 1], [.0330, .0325, .0285, .012]), interp(t, [0, .9, 1], [.0175, .0150, .006])), 18, 24); sc.c = ramp(LEA, .95 + .9 * ss(.2, 1, np.abs(np.sin(sc.uv[:, 0] * TAU)))); Q = [sc]
    for a_, b_, r_ in [(.052, .112, .0385), (.650, .745, .0320)]: g = tube(y(a_, b_), lambda t, r_=r_, e=(b_ > .7): ((r_ - .020 * t * t * e), (r_ * .56 - .010 * t * t * e)), 18, 10); g.c = ramp(GOLDS, 1.5 + .9 * np.cos(g.uv[:, 0] * TAU * 2)); Q.append(g)
    for a_, mt in ((.135, GOLDS), (.215, LEA), (.235, GOLDS)): g = tube(y(a_, a_ + .012), lambda t: (.0352, .0200), 18, 5); g.c = ramp(mt, np.full(len(g.p), 1.5)); Q.append(g)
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
for k, fn in ((('short', hair_short),) if MALE else (('long', hair_long), ('tail', hair_tail))):
    L, T, X = fn(); orient(X); STY[k] = (fin(L, .38), fin(T, .15) if T else None, X)
    for m in X: m.p = m.p * HD + C
base = allm + [HEAD]
for i, (k, (h, p, X)) in enumerate(STY.items()):
    G_ = [q for q in (h, p) if q]; tr = bvh(base + G_ + X)
    for q in G_: A = ao(q, tr, 24, .10); shade(q, .62 + .42 * smv(q, np.clip(A / .7, 0, 1)))
    write(7 if MALE else 2 + i, 'hair_' + k, {'hair': h, 'pony': p, 'tie': finish(X, tr)})
tree = bvh(base + [STY['short' if MALE else 'long'][0]]); A = ao(HEAD, tree, 32, .12); A[:NH] = smv(M(HEAD.p, HEAD.f), A, 12)[:NH]; q = np.clip(A / .72, 0, 1); q = np.maximum(q, ss(-.05, .45, HEAD.n[:, 2]) * (np.arange(len(q)) < NH) * (HEAD.p[:, 1] > C[1] - .15)); HEAD.c[:, 1] -= .8 * (1 - q)
body = {'skin': join([q for q in (HEAD, finish(PARTS['skin'], tree)) if q])}; body.update({} if MALE else {'h_' + k: m for k, m in hands().items()})
ys = np.linspace(-.31, .095, 16); d = M(np.stack([0 * ys, ys, 0 * ys], 1), []); d.n = np.tile([0, 1., 0], (16, 1)); d.w = wt_torso(d.p); ry = RG.rest(d)[0][:, 1]
write(*((6, 'body_m') if MALE else (1, 'body_f')), body, {'nh': NH, 'tab': b64(np.round(TAB * 1e5).astype('<u2')), 'prof': [[round(float(a), 4), round(float(b), 4)] for a, b in zip(ry, prof(ys)[0])]})
write(*((8, 'wear_sword_m') if MALE else (4, 'wear_sword_f')), {k: finish(PARTS[k], tree) for k in ('cloth', 'gear', 'cloak', 'flow')})
if not MALE: write(5, 'arm_sword', weapons())
