"""把 Ajian Motion（MIT）的 BVH 走路、跑步、騰空，轉成共用動作 GAIT 的係數，寫進 app/26q8-gait-data.js。
用法：python3 -I run_cycle.py <ajian-motion 資料夾> <輸出.js>
做法：正向運動學 → 取穩定的幾個循環 → 左右鏡射平均 → 依運動會選手（真人比例）的腿長、臂長換算手腳位置，其他角色再由 GAIT 縮放 → 傅立葉係數（頭尾自動相接）。"""
import sys
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
TH, CA, UA, FA, SH, HP, H = .435, .43, .285, .265, .2, .092, 7   # 選手骨頭長度（同 ATH）、諧波數
# 名稱：檔案、起訖影格、目標一個循環跑幾公尺（0＝照原本）、往前的手抬高多少、膝蓋抬高多少
AIR = ('flight/AirFast.bvh', 6)   # 一次騰空取幾格：離地 → 落地
CLIPS = [('walk', 'move/firstwalk.bvh', 106, 265, 0, 0, 0), ('jog', 'move/naturalRun.bvh', 0, 200, 0, .45, 0), ('fast', 'move/Cruise.bvh', 0, 229, 4.2, .75, .15), ('drive', 'move/HardBrake.bvh', 10, 110, 0, .5, .07)]
CH = ['hy', 'hz', 'lean', 'tw', 'py', 'side', 'nod', 'fx', 'fy', 'fz', 'fp', 'ax', 'ay', 'az']


def load(f):
    J, st, L, i = [], [], open(f).read().split('\n'), 0
    while 'MOTION' not in L[i]:
        w = L[i].split()
        if w and w[0] in ('ROOT', 'JOINT'):
            J.append([w[1], next((s for s in reversed(st) if s is not None), -1), None, None]); cur = len(J) - 1
        elif w and w[0] == 'End': cur = None
        elif w and w[0] == '{': st.append(cur)
        elif w and w[0] == '}': st.pop()
        elif w and w[0] == 'OFFSET' and st[-1] is not None: J[st[-1]][2] = np.array(w[1:], float)
        elif w and w[0] == 'CHANNELS': J[st[-1]][3] = w[2:]
        i += 1
    return J, float(L[i + 2].split()[-1]), np.array([l.split() for l in L[i + 3:] if l.strip()], float)


def rot(a, t):
    t = np.radians(np.asarray(t, float)); c, s, o = np.cos(t), np.sin(t), np.zeros_like(t); e = o + 1
    return np.moveaxis(np.array({'X': [[e, o, o], [o, c, -s], [o, s, c]], 'Y': [[c, o, s], [o, e, o], [-s, o, c]], 'Z': [[c, -s, o], [s, c, o], [o, o, e]]}[a]), (0, 1), (-2, -1))


def fk(J, D):
    k, P, Q = 0, [], []
    for n, p, o, c in J:
        r, t = np.tile(np.eye(3), (len(D), 1, 1)), np.tile(o, (len(D), 1))
        for h in c:
            v = D[:, k]; k += 1
            if h.endswith('position'): t[:, 'XYZ'.index(h[0])] = v
            else: r = r @ rot(h[0], v)
        if p >= 0: t = P[p] + np.einsum('nij,nj->ni', Q[p], t); r = Q[p] @ r
        P.append(t); Q.append(r)
    return np.array(P) / 100


def clip(f, a, b, want, lift, knee, air=0):
    J, dt, D = load(f); N = [j[0] for j in J]; P = fk(J, D)[:, a:b]
    d = P[0, -1] - P[0, 0]; P = P @ rot('Y', -np.degrees(np.arctan2(d[0], d[2]))).T
    g = lambda n: P[N.index(n)]
    off = lambda n: np.linalg.norm(J[N.index(n)][2]) / 100
    z = (g('leftFoot') - g('rightFoot'))[:, 2]; z = z - z.mean(); ks = np.arange(20, 76, .05); t = np.arange(len(z))
    T = 1 if air else ks[np.argmax([np.corrcoef(z[t + k < len(z) - 1], np.interp(t[t + k < len(z) - 1] + k, t, z))[0, 1] for k in ks])]
    n = np.arange(len(t)); mid = (g('leftUpperLeg') + g('rightUpperLeg')) / 2
    vel = np.polyfit(n, mid[:, 2], 1); base = np.stack([np.polyval(np.polyfit(n, mid[:, 0], 1), n), 0 * n, np.polyval(vel, n)], 1)
    K = (TH + CA) / (off('leftLowerLeg') + off('leftFoot')); KA = (UA + FA) / (off('leftLowerArm') + off('leftHand'))
    rest = J[N.index('leftToes')][2]; rp = np.arctan2(-rest[1], np.hypot(rest[0], rest[2]))
    S = {}
    for m, A, B in ((-1, 'left', 'right'), (1, 'right', 'left')):        # 來源的左邊在 -x；兩邊都翻到 +x 側各算一次再平均
        M = np.array([m, 1, 1]); q = lambda nm: (g(nm) - base) * M
        hip = (q(A + 'UpperLeg') + q(B + 'UpperLeg')) / 2; sh = (q(A + 'UpperArm') + q(B + 'UpperArm')) / 2
        sl, pl = q(A + 'UpperArm') - q(B + 'UpperArm'), q(A + 'UpperLeg') - q(B + 'UpperLeg'); tr = sh - hip
        foot, toe = q(A + 'Foot'), q(A + 'Toes'); ft = toe - foot
        c = dict(hy=hip[:, 1] * K, hz=hip[:, 2] * K, lean=np.arctan2(tr[:, 2], tr[:, 1]), tw=np.arctan2(-sl[:, 2], sl[:, 0]), py=np.arctan2(-pl[:, 2], pl[:, 0]),
                 side=np.arctan2(tr[:, 0], tr[:, 1]))
        hd = q('head') - q('neck'); c['nod'] = np.arctan2(hd[:, 2], hd[:, 1])
        c['fx'] = (foot - q(A + 'UpperLeg'))[:, 0] * K + HP; c['fy'] = foot[:, 1] * K; c['fz'] = foot[:, 2] * K
        c['fp'] = np.arctan2(-ft[:, 1], np.hypot(ft[:, 0], ft[:, 2])) - rp
        ar = (q(A + 'Hand') - q(A + 'UpperArm')) * KA
        c['ax'], c['ay'], c['az'] = ar.T
        ph0 = (n / T) % 1; S[m] = (ph0, c)
    if air:   # 騰空：左右各存一份，腳的高度改成相對髖部
        out = []
        for i in np.linspace(0, len(n) - 1, air).round().astype(int):
            r, l = S[1][1], S[-1][1]
            out.append([r[k][i] for k in CH[:7]] + [c[k][i] - (c['hy'][i] if k == 'fy' else 0) for c in (r, l) for k in CH[7:]])
        return out
    # 左腳落地（腳到最低的前緣）當 0
    u = np.arange(256) / 256
    def res(ph, v):
        W = np.stack([np.ones_like(ph)] + [f(2 * np.pi * k * ph) for k in range(1, H + 4) for f in (np.cos, np.sin)], 1)
        co = np.linalg.lstsq(W, v, rcond=None)[0]
        return co[0] + sum(co[2 * k - 1] * np.cos(2 * np.pi * k * u) + co[2 * k] * np.sin(2 * np.pi * k * u) for k in range(1, H + 4))
    C = {k: (res(S[1][0], S[1][1][k]) + np.roll(res(S[-1][0], S[-1][1][k]), 128)) / 2 for k in CH}   # 右腳晚半圈
    cyc = vel[0] * T * K
    vz = (np.roll(C['fz'], -1) - np.roll(C['fz'], 1)) * 128; gr = (C['fy'] < C['fy'].min() + .045) & (vz < -.6 * cyc)
    idx = np.flatnonzero(gr & ~np.roll(gr, 1))[0]; C = {k: np.roll(v, -idx) for k, v in C.items()}; gr = np.roll(gr, -idx); st = np.flatnonzero(~gr)[0] / 256
    C['fy'] += .08 - C['fy'][gr].min()
    if want:   # 步伐拉大到短跑：著地時間縮短、騰空變長，腳踩地時才不會在跑道上滑
        k = want / cyc; amp = 1.08; C['fz'] = C['hz'] + (C['fz'] - C['hz']) * amp; s2 = st * amp / k
        half = lambda x: np.where(x < s2, x * st / s2, st + (x - s2) * (.5 - st) / (.5 - s2))   # 半圈一組，左右一起變
        src = np.where(u < .5, half(u % .5), .5 + half(u % .5))
        C = {q: np.interp(src, np.arange(257) / 256, np.append(v, v[0])) for q, v in C.items()}; st, cyc = s2, want
    # 修飾：來源是輕裝快跑，手擺得平、膝蓋抬得低；往前的手抬到胸口到下巴、短跑的膝蓋再抬高（人工調的，不是來源動作）
    az = np.maximum(0, C['az']); C['ay'] = C['ay'] + lift * az; C['az'] = np.where(C['az'] > 0, C['az'] * (.82 if lift else 1), C['az'])
    b = np.where((u > .5) & (u < .94), np.sin(np.pi * (u - .5) / .44) ** 2, 0); C['fy'] = C['fy'] + knee * b; C['fz'] = C['fz'] + knee * .45 * b
    F = {q: np.array([v.mean()] + [2 * np.mean(v * f(2 * np.pi * k * u)) for k in range(1, H + 1) for f in (np.cos, np.sin)]) for q, v in C.items()}
    bk = {q: c[0] + sum(c[2 * k - 1] * np.cos(2 * np.pi * k * u) + c[2 * k] * np.sin(2 * np.pi * k * u) for k in range(1, H + 1)) for q, c in F.items()}
    on = u < st; sl = np.ptp((bk['fz'] + cyc * u)[on][2:-2]); reach = np.sqrt((bk['fz'] - bk['hz'])**2 + (bk['hy'] - .04 - bk['fy'])**2).max()
    print(f"{f[-20:]:22} 影格/圈 {T:.1f} 一圈 {cyc:.2f}m 著地 {st:.2f} 踩地滑動 {sl*100:.1f}cm 腳最低 {bk['fy'].min():.3f} 髖 {bk['hy'].min():.3f}-{bk['hy'].max():.3f} 腿長用到 {reach:.3f}/{TH+CA:.3f} 前傾 {np.degrees(bk['lean'].mean()):.0f} 腿倍率 {K:.3f}")
    return F


R = {n: clip(f'{SRC}/Motions/BVH/{f}', *r) for n, f, *r in CLIPS}


def airborne(f):   # 兩腳都離地最久的一段
    J, dt, D = load(f); N = [j[0] for j in J]; P = fk(J, D); y = np.minimum(P[N.index('leftToes')][:, 1], P[N.index('rightToes')][:, 1])
    hi = np.r_[0, y > y.min() + .05, 0]; e = np.flatnonzero(np.diff(hi.astype(int))).reshape(-1, 2); a, b = e[np.argmax([y[i:j].max() * (j - i) for i, j in e])]
    print('騰空', f[-20:], a, b, f'{(b - a) * dt:.2f}s 最高 {y[a:b].max():.2f}m'); return max(0, a - 2), b + 2


af, an = AIR; af = f'{SRC}/Motions/BVH/{af}'; R_air = clip(af, *airborne(af), 0, 0, 0, an)
I = lambda v: '[' + ','.join(str(int(round(x * 1e4))) for x in v) + ']'
js = ',\n'.join(n + ':[' + ','.join(I(F[c]) for c in CH) + ']' for n, F in R.items()) + ',\nair:[' + ','.join(I(v) for v in R_air) + ']'
open(OUT, 'w').write(f'''/* 走路、慢跑、快跑、起跑、騰空的動作係數。由 tools/motion/run_cycle.py 產生，不要手改；用法在 26q9-gait.js。
   動作來源 Ajian Motion（https://github.com/Ajian-Motion/ajian-motion），已換算成運動會選手的比例。
   動作資料 MIT License, Copyright (c) 2026 Ajian Motion contributors，全文見 tools/motion/LICENSE-ajian-motion
   每列一個量（萬分之一）：{' '.join(CH)}；每列＝平均、cos1、sin1、cos2、sin2…
   air：騰空從離地到落地的幾格，每格＝前 7 個量、右邊手腳 7 個量、左邊手腳 7 個量（腳的高度相對髖部） */
const GAITD={{lic:'Motion data: Ajian Motion, MIT License, Copyright (c) 2026 Ajian Motion contributors. See tools/motion/LICENSE-ajian-motion',H:{H},
{js}}};
''')
