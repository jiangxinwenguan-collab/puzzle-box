"""把 Ajian Motion（MIT）的 BVH 跑步，轉成全能運動會 ATH 用的跑步係數，寫進 app/26s-race-spo0-run.js。
用法：python3 -I run_cycle.py <ajian-motion 資料夾> <輸出.js>
做法：正向運動學 → 取穩定的幾個循環 → 左右鏡射平均 → 依我們選手的腿長、臂長換算手腳位置 → 傅立葉係數（頭尾自動相接）。"""
import sys
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
TH, CA, UA, FA, SH, HP, H = .435, .43, .285, .265, .2, .092, 7   # 選手骨頭長度（同 ATH）、諧波數
# 名稱：檔案、起訖影格、目標一個循環跑幾公尺（0＝照原本）、往前的手抬高多少、膝蓋抬高多少
CLIPS = [('jog', 'move/naturalRun.bvh', 0, 200, 0, .45, 0), ('fast', 'move/Cruise.bvh', 0, 229, 4.2, .75, .15), ('drive', 'move/HardBrake.bvh', 10, 110, 0, .5, .07)]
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


def clip(f, a, b, want, lift, knee):
    J, dt, D = load(f); N = [j[0] for j in J]; P = fk(J, D)[:, a:b]
    d = P[0, -1] - P[0, 0]; P = P @ rot('Y', -np.degrees(np.arctan2(d[0], d[2]))).T
    g = lambda n: P[N.index(n)]
    off = lambda n: np.linalg.norm(J[N.index(n)][2]) / 100
    z = (g('leftFoot') - g('rightFoot'))[:, 2]; z = z - z.mean(); ks = np.arange(20, 60, .05); t = np.arange(len(z))
    T = ks[np.argmax([np.corrcoef(z[t + k < len(z) - 1], np.interp(t[t + k < len(z) - 1] + k, t, z))[0, 1] for k in ks])]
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
    az = np.maximum(0, C['az']); C['ay'] = C['ay'] + lift * az; C['az'] = np.where(C['az'] > 0, C['az'] * .82, C['az'])
    b = np.where((u > .5) & (u < .94), np.sin(np.pi * (u - .5) / .44) ** 2, 0); C['fy'] = C['fy'] + knee * b; C['fz'] = C['fz'] + knee * .45 * b
    F = {q: np.array([v.mean()] + [2 * np.mean(v * f(2 * np.pi * k * u)) for k in range(1, H + 1) for f in (np.cos, np.sin)]) for q, v in C.items()}
    bk = {q: c[0] + sum(c[2 * k - 1] * np.cos(2 * np.pi * k * u) + c[2 * k] * np.sin(2 * np.pi * k * u) for k in range(1, H + 1)) for q, c in F.items()}
    on = u < st; sl = np.ptp((bk['fz'] + cyc * u)[on][2:-2]); reach = np.sqrt((bk['fz'] - bk['hz'])**2 + (bk['hy'] - .04 - bk['fy'])**2).max()
    print(f"{f[-20:]:22} 影格/圈 {T:.1f} 一圈 {cyc:.2f}m 著地 {st:.2f} 踩地滑動 {sl*100:.1f}cm 腳最低 {bk['fy'].min():.3f} 髖 {bk['hy'].min():.3f}-{bk['hy'].max():.3f} 腿長用到 {reach:.3f}/{TH+CA:.3f} 前傾 {np.degrees(bk['lean'].mean()):.0f} 腿倍率 {K:.3f}")
    return F


R = {n: clip(f'{SRC}/Motions/BVH/{f}', *r) for n, f, *r in CLIPS}
js = ',\n'.join(n + ':[' + ','.join('[' + ','.join(str(int(round(x * 1e4))) for x in F[c]) + ']' for c in CH) + ']' for n, F in R.items())
open(OUT, 'w').write(f'''/* 全能運動會跑步動作的係數。由 tools/motion/run_cycle.py 產生，不要手改。
   動作來源 Ajian Motion（https://github.com/Ajian-Motion/ajian-motion），已換算成我們選手的比例。
   動作資料 MIT License, Copyright (c) 2026 Ajian Motion contributors，全文見 tools/motion/LICENSE-ajian-motion
   每列一個量（萬分之一）：{' '.join(CH)}；每列＝平均、cos1、sin1、cos2、sin2… */
const SPRUN={{lic:'Run motion data: Ajian Motion, MIT License, Copyright (c) 2026 Ajian Motion contributors. See tools/motion/LICENSE-ajian-motion',H:{H},
{js}}};
''')
