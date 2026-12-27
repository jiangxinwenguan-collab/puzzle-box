#!/usr/bin/env python3
"""彈珠砲台的音樂與音效產生器（全部用算的，原創，沒有用任何外部錄音或素材）。
用法：python3 tools/snd/pin.py   （需要 numpy、scipy、ffmpeg；改完再跑 node tools/build.js）
輸出：snd/pin-s.mp3（所有音效接成一條）、snd/pin-1.mp3（底層音樂）、pin-2（開戰加上去）、pin-3（頭目加上去），
並把每個音效的位置寫進 app/26w0-pin-snd.js 的 /*MAP*/。三層音樂同長度、同拍子，可以疊著放。"""
import numpy as np, scipy.signal as sg, subprocess, json, re, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SR = 44100
rs = np.random.RandomState(7)
def T(d): return np.arange(int(d * SR)) / SR
def N(d): return rs.randn(int(d * SR))
def bp(x, lo, hi, o=2): return sg.sosfilt(sg.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'high', fs=SR, output='sos'), x)
def ex(t, k): return np.exp(-t / k)
def fade(x, a=.001, b=.01):
    x = x.copy(); n = max(1, int(a * SR)); m = min(len(x), max(1, int(b * SR)))
    x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def sweep(f): return 2 * np.pi * np.cumsum(f) / SR
def mix(*p):
    """p：(聲音, 音量, 延遲秒)"""
    n = max(int(d * SR) + len(x) for x, g, d in p); o = np.zeros(n)
    for x, g, d in p: i = int(d * SR); o[i:i + len(x)] += x * g
    return o
def sat(x, k): return np.tanh(x * k) / np.tanh(k)
def norm(x, p=1.): return x * p / (np.abs(x).max() + 1e-9)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def hz(s): return 440 * 2 ** ((NOTE[s[0]] + (1 if '#' in s else 0) + 12 * int(s[-1]) - 57) / 12)

# ---------- 樂器 ----------
def modal(f, d, P, hit=.0, hc=2500):
    t = T(d); x = sum(a * np.sin(2 * np.pi * f * r * t + i) * ex(t, k) for i, (r, a, k) in enumerate(P) if f * r < 17000)
    if hit: x[:int(.02 * SR)] += hit * lp(N(.02), hc) * np.linspace(1, 0, int(.02 * SR))
    return fade(x, .0015, .05)
def marimba(f, d=.9): s = (440 / f) ** .35; return modal(f, d, [(1, 1, .28 * s), (3.98, .28, .07 * s), (9.6, .10, .025), (2.01, .05, .1)], .12)
def kalimba(f, d=1.1): return modal(f, d, [(1, 1, .34), (2.0, .12, .2), (5.4, .20, .05), (8.9, .08, .03)], .10, 5000)
def glock(f, d=1.4): return modal(f, d, [(1, 1, .45), (2.76, .35, .18), (5.4, .16, .07), (8.9, .06, .03)], .04, 9000)
def pluck(f, d=.8, br=.5, damp=.994):
    n = int(SR / f); b = lp(N((n + 2) / SR), 1500 + 6000 * br, 1)[:n]; b -= b.mean()
    # 撥弦：延遲線加平均濾波，用 lfilter 一次算完
    x = np.zeros(int(d * SR)); x[:n] = b; a = np.zeros(n + 2); a[0] = 1; a[n] = -damp * .5; a[n + 1] = -damp * .5
    return fade(norm(sg.lfilter([1], a, x)), .0008, .08)
def saw(f, d, det=0, vib=0):
    t = T(d); fr = f * 2 ** (det / 1200) * (1 + vib * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - .12) * 6, 0, 1))
    ph = sweep(fr) + rs.rand() * 6.28; x = np.zeros_like(t)
    for k in range(1, min(40, int(9000 / f)) + 1): x += np.sin(ph * k) / k
    return x * .6
def env(n, a, d, s, r):
    a, d, r = int(a * SR), int(d * SR), int(r * SR); h = max(0, n - a - d - r)
    return np.concatenate([np.linspace(0, 1, a), np.linspace(1, s, d), np.full(h, s), np.linspace(s, 0, r)])[:n]
def en(x, *a): e = env(len(x), *a); return x[:len(e)] * e
def strs(f, d): x = lp(saw(f, d, -7) + saw(f, d, 6) + saw(f, d, 1), 3200, 1); return hp(en(x, .02, .06, .55, min(.09, d / 2)), 180) * .4
def pad(f, d): x = sum(saw(f, d, c) for c in (-9, -3, 4, 10)); return en(lp(x, 900, 2), .35, .3, .8, .5) * .22
def brass(f, d):
    t = T(d); x = saw(f, d, -5) + saw(f, d, 5); b = lp(x, 900, 2); h = lp(x, 3200, 2); e = np.clip(t / .05, 0, 1) * ex(t, .25)
    return en(sat(b + h * e * .8, 1.3), .025, .1, .7, min(.1, d / 2)) * .45
def reed(f, d):
    """主旋律：像口哨和木笛混在一起"""
    t = T(d); v = 1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .15) * 5, 0, 1); ph = sweep(f * v * (1 - .02 * ex(t, .018)))
    x = np.sin(ph) + .32 * np.sin(2 * ph) + .22 * np.sin(3 * ph) + .07 * np.sin(4 * ph) + .06 * np.sin(5 * ph)
    return en(x + .05 * bp(N(d)[:len(t)], f * .9, min(15000, f * 3)), .018, .08, .72, min(.07, d / 2)) * .6
def bass(f, d):
    t = T(d); x = np.sin(2 * np.pi * f * t) + .5 * sg.sawtooth(2 * np.pi * f * t) * ex(t, .09); return en(sat(lp(x, 900, 2), 1.4), .004, .08, .7, .04)
def kick(): t = T(.32); return fade(sat(np.sin(sweep(48 + 130 * ex(t, .028))) * ex(t, .11) * 1.2 + .12 * hp(N(.32), 2000) * ex(t, .004), 1.4), .0005)
def snare(): t = T(.24); return fade(norm(.6 * np.sin(sweep(196 + 60 * ex(t, .02))) * ex(t, .05) + .55 * bp(N(.24), 900, 9000) * ex(t, .065)), .0005)
def rim(): t = T(.08); return fade(norm(np.sin(2 * np.pi * 820 * t) * ex(t, .012) + .5 * np.sin(2 * np.pi * 1650 * t) * ex(t, .008) + .2 * hp(N(.08), 2000) * ex(t, .006)), .0004)
def hat(k=.022): t = T(k * 7); return fade(hp(N(k * 7), 7500, 4) * ex(t, k) * .5, .0004)
def shaker(): t = T(.09); return bp(N(.09), 5000, 12000) * np.sin(np.pi * np.clip(t / .09, 0, 1)) ** 2 * .5
def tom(f): t = T(.4); return fade(np.sin(sweep(f * (1 + .6 * ex(t, .03)))) * ex(t, .13) + .1 * bp(N(.4), 300, 3000) * ex(t, .02), .0008)
def taiko(f=70): t = T(.8); return fade(sat(np.sin(sweep(f * (1 + .8 * ex(t, .03)))) * ex(t, .24) + .35 * np.sin(2 * np.pi * f * 1.5 * t) * ex(t, .12) + .3 * bp(N(.8), 200, 2500) * ex(t, .02), 1.3), .0008)
def crash(): t = T(1.8); return fade(hp(N(1.8), 4000, 2) * ex(t, .5) * .5, .001, .3)
def rev(d, k, bright=6000):
    """假的房間回音：左右不同的漸弱雜音，高音先消失"""
    t = T(d); o = []
    for _ in range(2):
        n = N(d); o.append(lp(n, 1200, 1) * ex(t, k) * 1.4 + bp(n, 1200, bright, 1) * ex(t, k * .55))
    o = np.array(o); o[:, :int(.008 * SR)] = 0; return o / np.sqrt((o ** 2).sum(1, keepdims=True))

# ---------- 音樂：C 大調／A 小調，120 拍，24 小節＝48 秒 ----------
BPM, BARS = 120, 24; S16 = 60 / BPM / 4; L = int(BARS * 16 * S16 * SR)
class Tr:
    """環狀音軌：超過尾巴的聲音繞回開頭，所以循環沒有接縫"""
    def __init__(s): s.b = np.zeros((2, L)); s.w = np.zeros((2, L)); s.c = {}
    def add(s, x, at, g=1., pan=0., wet=.2, jit=.004):
        i = (int(at * S16 * SR) + int(rs.rand() * jit * SR)) % L; x = x[:L]; g *= 1 + (rs.rand() - .5) * .16; a = (pan + 1) * np.pi / 4
        for c, k in ((0, np.cos(a)), (1, np.sin(a))):
            n = min(len(x), L - i); y = x * g * k; s.b[c, i:i + n] += y[:n]; s.b[c, :len(x) - n] += y[n:]; s.w[c, i:i + n] += y[:n] * wet; s.w[c, :len(x) - n] += y[n:] * wet
    def out(s, k=.5):
        r = rev(2.2, k); o = [s.b[c] + np.fft.irfft(np.fft.rfft(s.w[c]) * np.fft.rfft(r[c], L), L) for c in (0, 1)]; return np.array(o)
CH = 'Am F C G Am F Dm G Am F C G Am F Dm G F G Em Am Dm G C G'.split()
TONES = {'Am': ('A2', 'A3 C4 E4 A4 C5'), 'F': ('F2', 'A3 C4 F4 A4 C5'), 'C': ('C3', 'G3 C4 E4 G4 C5'), 'G': ('G2', 'G3 B3 D4 G4 B4'), 'Dm': ('D3', 'A3 D4 F4 A4 D5'), 'Em': ('E2', 'G3 B3 E4 G4 B4')}
MEL = '''E5:3 D5:3 C5:2 A4:4 C5:4|F5:3 E5:3 C5:2 A4:6 r:2|G5:3 E5:3 C5:2 E5:4 G5:4|D5:6 B4:2 D5:4 r:4|E5:3 D5:3 C5:2 A4:4 C5:4|A5:3 G5:3 F5:2 C5:4 F5:4|E5:3 D5:3 F5:2 A5:4 G5:2 F5:2|G5:8 D5:4 r:4|
E5:3 D5:3 C5:2 A4:2 C5:2 E5:4|F5:3 E5:3 C5:2 A4:6 r:2|G5:3 E5:3 C5:2 E5:2 G5:2 C6:4|B5:6 G5:2 D5:4 r:4|E5:3 D5:3 C5:2 A4:4 C5:4|A5:3 G5:3 F5:2 C5:4 F5:4|F5:3 E5:3 D5:2 E5:4 D5:4|D5:6 E5:2 D5:4 B4:4|
A5:6 G5:2 F5:4 C5:4|B5:6 A5:2 G5:4 D5:4|G5:3 E5:3 B4:2 E5:4 G5:4|A5:8 E5:4 C5:4|F5:3 E5:3 D5:2 F5:4 A5:4|G5:3 F5:3 D5:2 G5:4 B5:4|C6:8 G5:4 E5:4|D5:4 E5:2 D5:2 B4:4 r:4'''.replace('\n', '').split('|')
def music():
    A, B, C = Tr(), Tr(), Tr()
    ARP = [[0, 2, 1, 3, 2, 4, 3, 2], [0, 2, 3, 1, 4, 2, 3, 1]]
    for b, ch in enumerate(CH):
        o = b * 16; root, up = TONES[ch]; up = up.split(); r = hz(root); sec = b // 8
        # 底層：木琴分解和弦、撥弦低音、柔和弦樂墊、鐵琴零星回應
        for i, k in enumerate(ARP[b % 2]):
            if b % 8 == 7 and i > 5: continue
            A.add(marimba(hz(up[k])), o + i * 2, .30 if i % 4 else .38, -.25 + .1 * (i % 3), .22)
        for s, g, m in ((0, .55, 1), (6, .34, 1), (8, .45, 1.5 if ch != 'G' else 1), (14, .26, 1)): A.add(pluck(r * m, .7, .22, .99), o + s, g, 0, .06)
        for i, n in enumerate(up[:3]): A.add(pad(hz(n), 2.3), o, .20, (-.6, 0, .6)[i], .4, 0)
        G = {0: [(6, 4), (10, 3)], 2: [(4, 4), (12, 3)], 3: [(6, 4), (8, 3), (10, 2)], 5: [(6, 4), (10, 3)], 6: [(2, 3), (6, 4)], 7: [(4, 2), (6, 3), (8, 4)]}.get(b % 8, [])
        for s, k in G: A.add(glock(hz(up[k]) * 2), o + s, .10, .45, .5)
        for i in range(8): A.add(shaker(), o + i * 2, .10 if i % 2 else .05, .35, .1)
        if sec: 
            for s in (4, 12): A.add(rim(), o + s, .10, -.3, .25)
        # 開戰層：鼓、低音、主旋律、短弓弦樂
        fill = b % 8 == 7
        for s in ((0, 6, 8) if b % 2 == 0 else (0, 8, 11)): B.add(kick(), o + s, .75, 0, .03, 0)
        for s in ((4, 12) if not fill else (4,)): B.add(snare(), o + s, .40, .05, .16, .002)
        if fill:
            for i, f in enumerate((220, 220, 164.8, 164.8, 130.8, 130.8)): B.add(tom(f), o + 10 + i, .36 + .03 * i, -.4 + .15 * i, .15)
        for i in range(16):
            B.add(hat(.06 if i % 8 == 6 else .018), o + i, (.17, .06, .13, .07)[i % 4], .3, .05)
        if b % 8 == 0: B.add(crash(), o, .22, -.3, .3)
        for i in range(8): B.add(bass(r * (2 if i in (3, 7) else 1), S16 * 1.7), o + i * 2, .34, 0, .02)
        for i, k in enumerate((3, 1, 2, 3, 1, 2, 3, 2)):
            if i in (0, 3, 4, 6): B.add(strs(hz(up[k]), .16), o + i * 2, .16, -.5, .3); B.add(strs(hz(up[k - 1]), .16), o + i * 2, .12, .5, .3)
        p = o
        for z in MEL[b].split():
            n, d = z.split(':'); d = int(d)
            if n != 'r':
                B.add(reed(hz(n), d * S16 * .96), p, .30, .08, .32); B.add(kalimba(hz(n), .7), p, .17, -.15, .3)
                if sec == 2: B.add(reed(hz(n) / 2, d * S16 * .96), p, .13, -.3, .3)
            p += d
        # 頭目層：太鼓、低音銅管、急促的弦樂
        for s, g in ((0, .8), (3, .45), (6, .6), (10, .5), (12, .7), (14, .4)): C.add(taiko(65.4 if g > .55 else 98), o + s, g * .7, 0, .22)
        lo = r if r < 100 else r / 2
        for s, d in ((0, 2.6), (3, 2.6), (6, 5)): C.add(brass(lo * 2, d * S16), o + s, .42, -.2, .25); C.add(brass(lo * 3 if ch not in ('Em',) else lo * 3, d * S16), o + s, .22, .25, .25)
        for s, k in ((12, 1), (14, 2)): C.add(brass(hz(up[k]), 1.6 * S16), o + s, .26, .2, .3)
        for i in range(16): C.add(strs(hz(up[(1, 1, 2, 1)[i % 4]]), .10), o + i, .15 if i % 4 == 0 else .10, .4 - .8 * (i % 2), .2)
    a, b, c = A.out(.5), B.out(.4), C.out(.55)
    glue = lambda x, k, d: np.tanh(sg.sosfiltfilt(sg.butter(1, 35, 'high', fs=SR, output='sos'), x) * d) * k
    k = .5 / np.sqrt((a ** 2).mean()) * .2  # 三層用同一把尺，疊起來比例才對
    return glue(a * k, .8, 1.), glue(b * k * .62, .8, 1.), glue(c * k * .5, .8, 1.)

# ---------- 音效 ----------
def room(x, wet=.2, k=.12, d=.5):
    r = rev(d, k)[0]; return np.concatenate([x, np.zeros(int(d * SR))]) + wet * np.concatenate([sg.fftconvolve(x, r), [0]])[:len(x) + int(d * SR)]
def boom(d=.9, f=60, k=.22, nz=900, cr=.4):
    t = T(d); x = 1.1 * np.sin(sweep(f * (.6 + 1.8 * ex(t, .05)))) * ex(t, k) + .9 * lp(N(d), nz) * ex(t, k * .8) * 2 + .35 * bp(N(d), 900, 6000) * ex(t, .05)
    c = N(d) * (rs.rand(len(t)) < .004) * 5; x += cr * bp(c, 600, 5000, 1) * ex(t, k * 1.6); return fade(sat(norm(x), 2.2), .0006, .15)
def whoosh(d, a, b, q=.5, pk=.35):
    """掃過去的風聲：一格一格換濾波中心"""
    n = int(d * SR); x = N(d); o = np.zeros(n); H = 512; w = np.hanning(H * 2)
    for i in range(0, n - H * 2, H):
        u = i / n; f = a * (b / a) ** u; F = np.fft.rfft(x[i:i + H * 2] * w); fr = np.fft.rfftfreq(H * 2, 1 / SR) + 1; F *= np.exp(-(np.log2(fr / f) / q) ** 2); o[i:i + H * 2] += np.fft.irfft(F)
    t = np.linspace(0, 1, n); e = np.where(t < pk, (t / pk) ** 1.5, ((1 - t) / (1 - pk)) ** 1.8); return norm(o * e)
def shot(f, d, k, br):
    t = T(d); return fade(sat(norm(np.sin(sweep(f * (.7 + 1.6 * ex(t, .014)))) * ex(t, k) + .7 * bp(N(d), 500, br) * ex(t, k * .5) + .5 * hp(N(d), 2500) * ex(t, .004)), 1.8), .0004)
def chime(ns, gap, ins, d=1.2, g=None): return mix(*[(ins(hz(n), d), (g or [1] * 9)[i], i * gap) for i, n in enumerate(ns)])
def bub(f, d=.09, up=1.9): t = T(d); return fade(np.sin(sweep(f * (1 + (up - 1) * t / d))) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .7, .002)
def chunk(P, d, k): t = T(d); return fade(sum(np.sin(2 * np.pi * f * t + i) * a * ex(t, q * k) for i, (f, a, q) in enumerate(P)), .0004)
def stone(f=1., d=.35): return mix((chunk([(140 * f, 1, .06), (310 * f, .6, .03), (720 * f, .3, .015)], d, 1), 1, 0), (bp(N(d), 300 * f, 3500 * f) * ex(T(d), .03), .8, 0), (bp(N(d), 1500, 6000) * ex(T(d), .02), .15, .03))
def growl(f, d, dn=.75):
    t = T(d); ph = sweep(f * (dn + (1 - dn) * ex(t, d * .4)) * (1 + .05 * np.sin(2 * np.pi * 27 * t))); x = sg.sawtooth(ph) + .6 * sg.sawtooth(ph * .5); y = bp(x, 180, 520) + .7 * bp(x, 700, 1300) + .15 * bp(N(d), 400, 3000)
    return fade(sat(norm(y) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .6, 2), .01, .08)
def glass(d=.7, n=14, lo=1800, hi=7000):
    t = T(d); x = .7 * hp(N(d), 3000) * ex(t, .02)
    for _ in range(n): i = int(abs(rs.randn()) * .09 * SR); f = rs.uniform(lo, hi); q = T(d)[:len(t) - i]; x[i:] += rs.uniform(.1, .5) * np.sin(2 * np.pi * f * q) * ex(q, rs.uniform(.03, .12))
    return fade(x, .0005, .1)
def zap(d=.24):
    t = T(d); x = np.zeros_like(t); f = 900 + 1400 * np.repeat(rs.rand(int(d * 160) + 2), SR // 160)[:len(t)]; x = np.sign(np.sin(sweep(f * (.4 + ex(t, .1))))) * .5 + .8 * hp(N(d), 2500)
    gate = np.repeat(rs.rand(int(d * 90) + 2) > .3, SR // 90)[:len(t)]; return fade(bp(x * (.3 + .7 * gate) * ex(t, .09), 500, 9000), .0006, .04)
def brs(ns, gap, d=.5): return mix(*[(brass(hz(n), d if i < len(ns) - 1 else d * 2.2), .9, i * gap) for i, n in enumerate(ns)])
def sfx():
    S = {}; A = lambda k, x, p=.8: S.__setitem__(k, norm(np.trim_zeros(x, 'f'), p))
    A('hit', mix((kalimba(hz('C5'), .75), 1, 0), (glock(hz('C6'), .3), .10, 0), (rim(), .10, 0)))           # 彈珠撥到撥桿：音樂盒的一格
    A('tri', mix((modal(hz('C6'), .32, [(1, 1, .07), (2.4, .5, .04), (4.1, .3, .02)]), 1, 0), (chunk([(330, 1, .02), (900, .5, .01)], .08, 1), .7, 0)))
    A('tok', chunk([(420, 1, .022), (1130, .45, .010), (2300, .15, .005)], .12, 1))
    for i in range(2): A(f'gun{i}', shot(170 + 20 * i, .22, .05, 4200))
    A('quick', shot(330, .1, .022, 6000)); A('bomb', mix((shot(95, .35, .10, 1500), 1, 0), (bub(150, .1, .5), .6, .01)))
    A('mis', mix((whoosh(.6, 500, 2600, .8, .2), 1, 0), (lp(N(.5), 700) * ex(T(.5), .15) * 2, .5, 0)))
    A('log', mix(*[(chunk([(95 + rs.rand() * 30, 1, .05), (240 + rs.rand() * 60, .7, .03), (610, .3, .015)], .2, 1), .9 - i * .13, i * .085 + rs.rand() * .015) for i in range(6)]))
    A('zap', zap()); A('ice', mix((whoosh(.3, 3000, 1400, .7, .2), .5, 0), (glock(hz('E6'), .5), .5, .02), (glock(hz('B6'), .5), .35, .05)))
    t = T(.7); A('fire', mix((bp(N(.7), 180, 2200, 1) * (1 + .5 * np.interp(t, np.arange(0, .72, .03), rs.rand(24))) * np.clip(t / .04, 0, 1) * ex(t, .22), 1, 0), (whoosh(.3, 300, 1200, .9, .2), .5, 0)))
    A('kun', mix((whoosh(.18, 2500, 7000, .5, .15), 1, 0), (modal(3100, .4, [(1, .5, .08), (1.51, .35, .06), (2.3, .2, .04)]), .5, 0)))
    A('boom', mix(*[(whoosh(.13, 700, 1700, .6, .5), 1 - i * .22, i * .11) for i in range(4)]))
    A('toss', mix((whoosh(.22, 500, 1500, .7, .3), .7, 0), (bub(210, .08, 1.7), .8, 0)))
    A('mag', mix((np.sin(sweep(170 + 260 * T(.4) / .4 + 40 * np.sin(2 * np.pi * 22 * T(.4)))) * np.sin(np.pi * T(.4) / .4), 1, 0)))
    for i in range(2): A(f'bang{i}', boom(.8, 62 - 8 * i, .16, 1100, .4), .9)
    A('big', room(boom(1.5, 46, .38, 800, .7), .25, .3, .9), .95)
    A('shat', room(glass(), .2)); A('splat', mix((bp(N(.3), 250, 1800) * ex(T(.3), .05), 1, 0), (bub(260, .1, .45), .9, .01), (bub(420, .06, .5), .5, .09), (bub(340, .06, .6), .4, .15)))
    t = T(.9); A('hole', np.sin(sweep(160 * ex(t, .35) + 34)) * np.sin(np.pi * np.clip(t / .9, 0, 1)) ** .5 + .4 * whoosh(.9, 1800, 200, .8, .4))
    for i in range(3): f = (380, 300, 470)[i]; A(f'pop{i}', mix((bub(f, .10, .45), 1, 0), (bp(N(.09), 400, 2600) * ex(T(.09), .014), .7, 0), (bub(f * 1.6, .05, 1.5), .35, .05)))
    A('bdie', room(mix((boom(1.6, 42, .4, 700, .8), 1, 0), (growl(105, .8, .45), .7, .02), (boom(.8, 60, .2, 1200, .5), .6, .28), (chime(['C5', 'E5', 'G5', 'C6'], .07, glock), .32, .45)), .3, .35, 1.), .95)
    A('coin', mix((glock(hz('E6'), .5), 1, 0), (glock(hz('A6'), .8), .9, .06))); A('heal', chime(['G4', 'C5', 'E5'], .06, kalimba, .8))
    A('call', room(growl(125, .75, .8), .25, .2)); A('wall', room(stone(), .18)); A('thud', stone(1.5, .2)); A('crack', mix((stone(1.1, .3), 1, 0), (stone(1.9, .2), .5, .06), (stone(2.4, .15), .35, .12), (modal(900, .4, [(1, .4, .08), (2.7, .3, .05)]), .4, 0)))
    A('go', room(mix((taiko(78), 1, 0), (brs(['G4', 'C5'], .13, .13), .75, .02), (taiko(70), .8, .13)), .25, .2))
    A('boss', room(mix((taiko(52), 1, 0), (taiko(52), .9, .28), (taiko(48), 1, .56), (growl(78, 1.1, .7), .7, .5), (brass(hz('A2'), 1.2), .8, .56), (brass(hz('E3'), 1.2), .5, .56)), .3, .35, 1.), .95)
    A('clear', room(mix((chime(['C5', 'E5', 'G5', 'C6'], .09, marimba, 1.), .7, 0), (chime(['C6', 'E6', 'G6', 'C7'], .09, glock), .22, 0), (brs(['G4', 'C5'], .27, .22), .5, 0), (crash(), .15, .27)), .25, .25))
    A('win', room(mix((brs(['C5', 'C5', 'C5', 'E5', 'G5'], .14, .11), .7, 0), (brs(['E4', 'E4', 'E4', 'G4', 'C5'], .14, .11), .5, 0), (chime(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], .07, glock), .3, .56), (taiko(75), .8, 0), (taiko(65), .9, .56), (crash(), .3, .56)), .3, .3, 1.))
    A('lose', room(mix((boom(1.2, 45, .35, 600, .9), .7, 0), *[(brass(hz(n), .32 if i < 3 else .9), .7, .25 + i * .26) for i, n in enumerate(('E4', 'D4', 'C4', 'A3'))], (stone(.8, .4), .6, .15), (stone(1.2, .3), .5, .3)), .3, .3, 1.))
    A('put', mix((chunk([(190, 1, .035), (520, .5, .018), (1400, .2, .008)], .2, 1), 1, 0), (marimba(hz('G4'), .4), .35, .01)))
    A('merge', room(mix((chime(['C5', 'E5', 'G5', 'C6'], .055, kalimba, .9), .8, 0), (whoosh(.4, 900, 5000, .7, .6), .25, 0), (glock(hz('C7'), .9), .22, .22), (chunk([(160, 1, .05)], .2, 1), .5, 0)), .25))
    A('sell', mix((glock(hz('C6'), .4), .8, 0), (glock(hz('E6'), .4), .8, .055), (glock(hz('G6'), .7), .7, .11), (bp(N(.12), 3000, 9000) * ex(T(.12), .03), .25, 0)))
    A('ball', mix((chunk([(1900, 1, .05), (4300, .5, .025), (6900, .25, .012)], .3, 1), .7, 0), (chunk([(2100, 1, .04), (4700, .4, .02)], .25, 1), .45, .12), (chunk([(2200, 1, .03)], .2, 1), .25, .2), (kalimba(hz('A5'), .7), .5, 0)))
    A('roll', mix(*[(rim(), .4 + .1 * i, i * .035) for i in range(5)], (kalimba(hz('D5'), .5), .5, .17))); A('pick', mix((chunk([(700, 1, .014), (1500, .4, .007)], .07, 1), .8, 0), (marimba(hz('E5'), .25), .4, 0)))
    A('click', chunk([(900, 1, .010), (2100, .4, .005)], .06, 1)); A('no', mix((marimba(hz('D3') * 1.06, .3), 1, 0), (marimba(hz('C3'), .4), 1, .08)))
    A('perk', room(chime(['E5', 'A5', 'D6', 'G6'], .06, glock, 1.), .25)); A('mar', marimba(hz('C5'), 1.))
    A('cast', room(mix((whoosh(.35, 400, 3000, .8, .7), .5, 0), (brs(['C5', 'G5'], .09, .1), .5, .1), (chime(['C6', 'G6'], .08, glock), .3, .1)), .25))
    A('anvil', room(mix(*[(modal(1180, .7, [(1, .7, .14), (2.76, .5, .09), (4.1, .3, .05), (.42, .6, .05)], .3, 7000), 1 - .15 * i, i * .16) for i in range(2)]), .2))
    A('frost', room(mix((whoosh(.6, 5000, 900, .9, .3), .6, 0), (glass(.8, 20, 2200, 8000), .7, .12)), .25)); A('fw', mix((np.sin(sweep(700 + 1700 * T(.55) / .55)) * np.sin(np.pi * T(.55) / .55) ** .5, .35, 0), (whoosh(.55, 900, 3000, .6, .6), .5, 0), (boom(.8, 55, .2, 1400, .9), .9, .5)))
    A('charge', mix((np.sin(sweep(130 * 6 ** (T(.7) / .7))) * np.clip(T(.7) / .1, 0, 1) * ex(np.maximum(0, T(.7) - .55), .05), .5, 0), (zap(.4), .3, .3)))
    # 公雞：咕—咕咕—（音高有折）
    def cock(P, d): t = T(d); f = np.interp(t, [p[0] for p in P], [p[1] for p in P]) * (1 + .015 * np.sin(2 * np.pi * 31 * t)); x = sg.sawtooth(sweep(f)); return fade(sat(bp(x, 900, 1700) + .8 * bp(x, 2300, 3600) + .2 * lp(x, 900), 1.5), .015, .05)
    A('roo', room(mix((cock([(0, 520), (.10, 640)], .11), .7, 0), (cock([(0, 560), (.09, 700)], .10), .8, .15), (cock([(0, 620), (.12, 980), (.4, 930), (.62, 600)], .62), 1, .29)), .2))
    return S

def enc(x, name, sr, br):
    x = np.atleast_2d(x); f = os.path.join(ROOT, 'snd', name)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(len(x)), '-i', '-', '-map_metadata', '-1', '-ar', str(sr), '-b:a', br, f], input=x.T.astype('<f4').tobytes(), check=True)
    print(name, round(x.shape[1] / SR, 1), '秒', os.path.getsize(f) // 1024, 'KB', '最大', round(float(np.abs(x).max()), 2), '均方', round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), 'dB')
def main():
    P = int(.25 * SR)  # 前後各多錄 0.25 秒，循環點放在中間，避開壓縮檔頭尾的空白
    for i, m in enumerate(music()): enc(np.concatenate([m[:, -P:], m, m[:, :P]], 1), f'pin-{i + 1}.mp3', 32000, '80k' if i < 2 else '64k')
    S = sfx(); cur = int(.3 * SR); parts = [np.zeros(cur)]; parts[0][int(.1 * SR)] = .9; parts[0][int(.1 * SR) + 1] = -.9; M = {}  # 0.1 秒處的一聲「答」用來對準時間
    for k, x in S.items():
        a = np.abs(x); e = len(x) - np.argmax(a[::-1] > .004); x = fade(x[:e], .0004, .02); M[k] = [round(cur / SR - .1, 4), round(len(x) / SR + .01, 3)]; g = int(.06 * SR); parts += [x, np.zeros(g)]; cur += len(x) + g
    enc(np.concatenate(parts), 'pin-s.mp3', 44100, '96k')
    f = os.path.join(ROOT, 'app', '26w0-pin-snd.js')
    if os.path.exists(f): s = open(f, encoding='utf8').read(); s = re.sub(r'/\*MAP\*/.*?/\*MAP_END\*/', lambda _: '/*MAP*/' + json.dumps(M, separators=(',', ':')) + '/*MAP_END*/', s, flags=re.S); open(f, 'w', encoding='utf8').write(s)
if __name__ == '__main__': main()
