"""劍士的頭（Blender）。用法：pip 裝 bpy 之後  python mist/tools/blender/head.py [看圖資料夾]
產出 mist/src/actor/29zy9m1-head-sword.js（模型資料，不要手改，改這支再跑一次）。
座標：x 往右、y 往上、z 往前，原點是頭的中心，單位公尺。只做左半邊再鏡射。
步驟：排一圈一圈的控制點（額頭、臉、下顎線、下巴底、喉嚨、脖子連在一起）→ 細分曲面 → 局部捏鼻子、眼窩、臉頰、嘴 → 平滑 → 接耳朵。"""
import bpy, bmesh, sys, os, math, base64, json
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../src/actor/29zy9m1-head-sword.js'); VIEW = sys.argv[1] if len(sys.argv) > 1 else None
D = math.pi / 180
N = 13  # 半圈幾個控制點（0 正前方，12 正後方）

JAW = 12  # R 裡哪一圈是下顎線（0 起算）
def ring(yf, F, W, B, zm=.0, e=2.2, yb=None, ye=None, eb=2.0):
    """一圈：yf/ye/yb 是正前、耳朵、正後的高度；F 往前、W 半寬、B 往後；e 前半的方圓程度"""
    ye = yf if ye is None else ye; yb = ye if yb is None else yb; P = []
    for i in range(N):
        a = i / (N - 1) * math.pi; s, c = math.sin(a), math.cos(a)
        ex = e if c > 0 else eb
        x = W * s ** (2 / ex); z = zm + (F - zm if c > 0 else B + zm) * (1 if c > 0 else -1) * abs(c) ** (2 / ex)
        y = ye + ((yf if c > 0 else yb) - ye) * abs(c) ** 1.25
        P.append((x, y, z))
    return P

R = [
    ring(.139, .040, .040, .044, -.004, 2),
    ring(.127, .078, .074, .082, -.004, 2),
    ring(.100, .112, .102, .114, -.004, 2.05),
    ring(.062, .136, .120, .136, -.002, 2.1),
    ring(.022, .1445, .1265, .145, .0, 2.15),
    ring(-.012, .1425, .1255, .144, .0, 2.25),
    ring(-.040, .137, .121, .137, .002, 2.35, ye=-.038, yb=-.046),
    ring(-.066, .137, .1175, .121, .004, 2.35, ye=-.060, yb=-.076),
    ring(-.090, .1345, .1125, .102, .006, 2.3, ye=-.078, yb=-.101),
    ring(-.112, .1290, .1045, .083, .008, 2.2, ye=-.092, yb=-.120),
    ring(-.131, .1235, .0935, .072, .008, 2.10, ye=-.100, yb=-.134),   # 嘴下
    ring(-.147, .1175, .0775, .063, .006, 1.95, ye=-.108, yb=-.145),  # 下顎線：下巴低、往耳下升
    ring(-.158, .104, .064, .056, .004, 1.90, ye=-.1135, yb=-.154),  # 下巴底
    ring(-.1590, .086, .054, .051, .002, 1.90, ye=-.1165, yb=-.162), # 下顎底下，往內收
    ring(-.1550, .058, .0435, .047, .0, 2, ye=-.1215, yb=-.170),
    ring(-.1580, .0405, .0375, .0445, -.002, 2, ye=-.136, yb=-.180), # 喉嚨
    ring(-.176, .0355, .0365, .0435, -.003, 2, ye=-.166, yb=-.194),
    ring(-.200, .0350, .0370, .0435, -.004, 2, ye=-.196, yb=-.210),
    ring(-.235, .0370, .0390, .0450, -.004, 2),
]

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    V, F = [(0, .1435, -.004)], []
    M = 2 * (N - 1)
    for r in R:
        full = r + [(-x, y, z) for x, y, z in r[-2:0:-1]]
        full = [(0 if i % (N - 1) == 0 else p[0], p[1], p[2]) for i, p in enumerate(full)]
        V += full
    for i in range(M): F.append((0, 1 + i, 1 + (i + 1) % M))
    for k in range(len(R) - 1):
        a, b = 1 + k * M, 1 + (k + 1) * M
        for i in range(M): j = (i + 1) % M; F.append((a + i, b + i, b + j, a + j))
    me = bpy.data.meshes.new('head'); me.from_pydata(V, [], F); me.update()
    ob = bpy.data.objects.new('head', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    # row：記每個點在第幾圈，細分後還查得到（下顎線以下要壓暗）；下顎線那圈的兩側加銳利度，才有稜角
    g = ob.vertex_groups.new(name='row'); g.add([0], 0, 'REPLACE')
    for k in range(len(R)):
        for i in range(M): g.add([1 + k * M + i], (k + 1) / 20, 'REPLACE')
    cr = me.attributes.new('crease_edge', 'FLOAT', 'EDGE'); a0 = 1 + JAW * M
    for ed in me.edges:
        u, v = sorted(ed.vertices)
        if u >= a0 and v < a0 + M: i = min((u - a0) % (N - 1) if u - a0 < N else M - (u - a0), N); cr.data[ed.index].value = .55 if 2 <= i <= 8 else .25
    m = ob.modifiers.new('sub', 'SUBSURF'); m.levels = 2; bpy.ops.object.modifier_apply(modifier='sub')
    return ob

def co(ob): a = np.zeros(len(ob.data.vertices) * 3, np.float32); ob.data.vertices.foreach_get('co', a); return a.reshape(-1, 3).astype(float)
def put(ob, a): ob.data.vertices.foreach_set('co', a.astype(np.float32).ravel()); ob.data.update()
def nor(ob): a = np.zeros(len(ob.data.vertices) * 3, np.float32); ob.data.vertices.foreach_get('normal', a); return a.reshape(-1, 3).astype(float)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def sculpt(ob):
    P = co(ob); x, y, z = P.T; ax = np.abs(x); fr = ss(.02, .07, z)
    g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) * fr
    dz = np.zeros(len(P)); dx = np.zeros(len(P)); dy = np.zeros(len(P))
    dz -= .0065 * g(.058, -.040, .030, .026)                 # 眼窩
    dz -= .0030 * g(0, -.048, .016, .020)                    # 鼻根
    dz += .0030 * g(.060, -.006, .040, .014)                 # 眉骨
    nz = np.where(y > -.080, np.exp(-((y + .080) / .020) ** 2), np.exp(-((y + .080) / .0085) ** 2))
    dz += .0135 * np.exp(-(ax / .0105) ** 2) * nz * fr       # 鼻尖
    dz += .0035 * np.exp(-(ax / .022) ** 2) * nz * fr        # 鼻翼往臉頰的過渡
    dz -= .0022 * g(0, -.0975, .012, .006)                   # 人中
    dz += .0032 * g(0, -.1085, .017, .0055)                  # 上唇
    dz += .0022 * g(0, -.1175, .014, .005)                   # 下唇
    dz -= .0045 * g(0, -.1275, .024, .0075)                  # 下唇底下的凹
    dz += .0040 * g(0, -.1450, .020, .011)                   # 下巴尖
    ch = np.exp(-((ax - .078) / .030) ** 2 - ((y + .086) / .030) ** 2) * ss(-.01, .05, z)
    dx += np.sign(x) * .0050 * ch; dz += .0050 * ch          # 臉頰的肉
    tm = np.exp(-((ax - .115) / .03) ** 2 - ((y + .020) / .030) ** 2 - ((z - .060) / .030) ** 2)
    dx -= np.sign(x) * .0035 * tm                            # 太陽穴收一點
    P[:, 0] += dx; P[:, 1] += dy; P[:, 2] += dz; put(ob, P)
    m = ob.modifiers.new('s', 'SMOOTH'); m.factor = .4; m.iterations = 1; bpy.ops.object.modifier_apply(modifier='s')

def ear():
    """左耳：外圈一條捲邊、中間凹下去"""
    n, k = 22, 7; V, F = [], []
    for i in range(n):
        a = i / n * 2 * math.pi; u, v = math.cos(a), math.sin(a)
        ry = .0300 * (1 + .10 * v); rz = .0190 * (1 + .22 * max(0, v))
        for j in range(k):
            q, h = [(1.0, -.012), (1.06, .000), (1.0, .0085), (.84, .0100), (.66, .0040), (.40, .0015), (.0, .0010)][j]
            V.append((h + .004 * v * q - .006 * u * q, v * ry * q, u * rz * q))
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, ((i + 1) % n) * k + j; F.append((a, a + 1, b + 1, b))
    me = bpy.data.meshes.new('ear'); me.from_pydata(V, [], F); me.update()
    ob = bpy.data.objects.new('ear', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    ob.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    return ob

def tris(ob): ob.data.calc_loop_triangles(); return np.array([t.vertices[:] for t in ob.data.loop_triangles])

def smooth_normals(ob, it):
    """大塊的明暗用磨平過的頭來算，臉上才不會東一塊西一塊髒髒的陰影"""
    c = ob.copy(); c.data = ob.data.copy(); bpy.context.scene.collection.objects.link(c); bpy.context.view_layer.objects.active = c
    m = c.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = it; bpy.ops.object.modifier_apply(modifier='s'); n = nor(c); bpy.data.objects.remove(c); return n

def main():
    h = build(); sculpt(h); P = co(h); T = tris(h); n0 = nor(h); n1 = smooth_normals(h, 24)
    # 鼻子保留自己的明暗，其餘用磨平的
    k = np.exp(-(np.abs(P[:, 0]) / .016) ** 2 - ((P[:, 1] + .084) / .020) ** 2) * (P[:, 2] > .1); row = np.array([v.groups[0].weight * 20 - 1 if len(v.groups) else 0 for v in h.data.vertices]); k = np.maximum(k, ss(JAW - .1, JAW + .5, row)); k = (.08 + .92 * k)[:, None]
    n = n0 * k + n1 * (1 - k); n /= np.linalg.norm(n, axis=1)[:, None]
    e = ear(); eP = co(e); eN = nor(e); eT = tris(e)
    bv = BVHTree.FromPolygons([Vector(p) for p in P], [tuple(map(int, t)) for t in T])
    hit = bv.ray_cast(Vector((.3, -.040, -.012)), Vector((-1, 0, 0)))[0]; print('ear at', hit)
    a = 16 * D; c, s = math.cos(a), math.sin(a)      # 耳朵上緣往後倒
    b = 20 * D; cb, sb = math.cos(b), math.sin(b)     # 後緣往外開
    def pl(v, o):
        x_, y_, z_ = v.T; y2, z2 = y_ * c + z_ * s, -y_ * s + z_ * c; x3, z3 = x_ * cb - z2 * sb, x_ * sb + z2 * cb
        return np.stack([x3 + o[0], y2 + o[1], z3 + o[2]], 1)
    eP = pl(eP, (hit.x + .003, hit.y, hit.z)); eN = pl(eN, (0, 0, 0))
    m = np.array([-1, 1, 1]); off = len(P); L = len(eP)
    P2 = np.concatenate([P, eP, eP * m]); N2 = np.concatenate([n, eN, eN * m]); T2 = np.concatenate([T, eT + off, eT[:, ::-1] + off + L])
    hol = np.zeros(len(P2))
    # 下巴底和脖子壓暗
    hol[:off] = ss(JAW + .15, JAW + .75, row) * .75
    # 耳窩壓暗：離耳朵中心近、又凹進去的點
    ctr = np.array([hit.x, hit.y, hit.z]); rr = np.linalg.norm((eP - ctr)[:, 1:] / np.array([.030, .021]), axis=1); dk = np.clip(1.25 - rr * 1.5, 0, 1); hol[off:off + L] = dk; hol[off + L:] = dk
    # 每個方向離中心多遠（頭髮靠這張表貼著頭長）
    tab = []
    hd = [t for t in T if P[t].mean(0)[1] > -.170]
    for el in range(-90, 91, 6):
        for az in range(0, 181, 6):
            d = Vector((math.sin(az * D) * math.cos(el * D), math.sin(el * D), math.cos(az * D) * math.cos(el * D))); q = bv.ray_cast(d * .5, -d)
            r = q[0].length if q[0] else .16; tab.append(min(r, .168 if el < -40 else .2))
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    o = {'p': b64(np.round(P2 / .26 * 32767).astype('<i2')), 'n': b64(np.round(N2 * 127).astype('i1')), 'k': b64(np.round(hol * 255).astype('u1')), 'f': b64(T2.astype('<u2')), 'r': b64(np.round(np.array(tab) * 1e5).astype('<u2')), 'nh': off}
    open(OUT, 'w').write('/* 劍士的頭：由 mist/tools/blender/head.py 用 Blender 產生，不要手改 */\nwindow.AVHEAD=' + json.dumps(o) + ';\n'); print('verts', len(P2), 'tris', len(T2), 'bytes', os.path.getsize(OUT))
    if VIEW: np.savez(os.path.join(VIEW, 'head.npz'), P=P2, N=N2, T=T2)
main()
