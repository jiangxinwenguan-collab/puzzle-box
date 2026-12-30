"""Blender 做人物共用的工具：排圈成面、髮束、布料模擬、環境陰影、骨頭權重反推。給 swordsman.py 用。
座標：x 往右（角色的左手邊是 +x）、y 往上、z 往前，單位公尺，姿勢是「手微微張開站著」（rig.json）。"""
import bpy, json, math, base64
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D = math.pi / 180; TAU = 2 * math.pi
def ss(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def nz(v): v = np.asarray(v, float); return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def lerp(a, b, t): return a + (b - a) * t
def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def interp(x, xs, ys): return np.interp(x, xs, ys)

class M:
    """一塊網格：p 點、f 三角形或四邊形、c 顏色、w 骨頭權重 {名字: 每點權重}"""
    def __init__(s, p, f, uv=None): s.p = np.asarray(p, float); s.f = [tuple(map(int, q)) for q in f]; s.uv = uv; s.n = None; s.c = None; s.w = None; s.two = False
    def tri(s):
        o = []
        for q in s.f:
            for i in range(1, len(q) - 1): o.append((q[0], q[i], q[i + 1]))
        return np.array(o, int)
    def normals(s):
        T = s.tri(); a, b, c = s.p[T[:, 0]], s.p[T[:, 1]], s.p[T[:, 2]]; n = np.cross(b - a, c - a); N = np.zeros_like(s.p)
        for k in range(3): np.add.at(N, T[:, k], n)
        return nz(N)

def grid(nu, nv, fn, cu=False, flip=False):
    U = np.arange(nu) / (nu if cu else nu - 1); Vv = np.arange(nv) / (nv - 1); uu, vv = np.meshgrid(U, Vv, indexing='ij')
    p = np.array(fn(uu.ravel(), vv.ravel()), float)
    if p.shape[0] == 3 and p.shape[1] != 3: p = p.T
    f = []
    for i in range(nu if cu else nu - 1):
        for j in range(nv - 1): a = i * nv + j; b = ((i + 1) % nu) * nv + j; q = (a, b, b + 1, a + 1); f.append(q[::-1] if flip else q)
    return M(p, f, np.stack([uu.ravel(), vv.ravel()], 1))

def frames(P, ref):
    P = np.asarray(P, float); T = nz(np.gradient(P, axis=0)); n = nz(ref - T[0] * np.dot(ref, T[0])); N = [n]
    for i in range(1, len(P)): n = nz(N[-1] - T[i] * np.dot(N[-1], T[i])); N.append(n)
    N = np.array(N); return T, N, np.cross(T, N)
def spline(C, n):
    """Catmull-Rom 過點"""
    C = np.asarray(C, float); Q = np.vstack([2 * C[0] - C[1], C, 2 * C[-1] - C[-2]]); o = []
    for t in np.linspace(0, len(C) - 1 - 1e-9, n):
        i = int(t); u = t - i; a, b, c, d = Q[i:i + 4]; o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(o)
def tube(C, R, k=16, n=14, ref=(0, 0, 1), disp=None, capa=True, capb=True):
    """沿著一條線的管子。R(t)->(寬, 厚)；disp(t, 角度)->往外多少"""
    P = spline(C, n); T, N, B = frames(P, np.array(ref, float)); t = np.linspace(0, 1, n); a = np.arange(k) / k * TAU; V = []; uv = []
    for i in range(n):
        rx, ry = R(t[i]); d = disp(t[i], a) if disp else 0; V.append(P[i] + np.outer(np.cos(a) * (rx + d), B[i]) + np.outer(np.sin(a) * (ry + d), N[i])); uv += [(x / TAU, t[i]) for x in a]
    V = np.vstack(V); f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]
    if capa: V = np.vstack([V, P[0]]); uv.append((0, 0)); f += [((j + 1) % k, j, len(V) - 1) for j in range(k)]
    if capb: V = np.vstack([V, P[-1]]); uv.append((0, 1)); f += [((n - 1) * k + j, (n - 1) * k + (j + 1) % k, len(V) - 1) for j in range(k)]
    return M(V, f, np.array(uv))
def ellip(c, r, k=16, n=10, rot=None):
    m = grid(k, n, lambda u, v: np.stack([r[0] * np.sin(u * TAU) * np.cos((v - .5) * math.pi), r[1] * np.sin((v - .5) * math.pi), r[2] * np.cos(u * TAU) * np.cos((v - .5) * math.pi)], 1), True)
    if rot is not None: m.p = m.p @ np.array(rot).T
    m.p = m.p + np.array(c); return m
def join(L):
    p, f, uv, o = [], [], [], 0
    for m in L: p.append(m.p); f += [tuple(i + o for i in q) for q in m.f]; uv.append(m.uv if m.uv is not None else np.zeros((len(m.p), 2))); o += len(m.p)
    r = M(np.vstack(p), f, np.vstack(uv))
    if all(m.c is not None for m in L): r.c = np.vstack([m.c for m in L])
    if all(m.w is not None for m in L):
        ks = {k for m in L for k in m.w}; r.w = {k: np.concatenate([np.broadcast_to(m.w.get(k, 0.), len(m.p)) for m in L]) for k in ks}
    if all(m.n is not None for m in L): r.n = np.vstack([m.n for m in L])
    return r

# ---------- Blender ----------
def obj(m, name='o'):
    me = bpy.data.meshes.new(name); me.from_pydata(m.p.tolist(), [], m.f); me.update(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; return ob
def back(ob, uv=True):
    me = ob.data; p = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', p); r = M(p.reshape(-1, 3), [tuple(q.vertices) for q in me.polygons]); return r
def subd(m, lv=1):
    ob = obj(m); at = ob.data.attributes.new('uvv', 'FLOAT_VECTOR', 'POINT')
    if m.uv is not None: at.data.foreach_set('vector', np.hstack([m.uv, np.zeros((len(m.p), 1))]).astype(np.float32).ravel())
    k = ob.modifiers.new('s', 'SUBSURF'); k.levels = lv; bpy.ops.object.modifier_apply(modifier='s'); r = back(ob); a = np.zeros(len(r.p) * 3, np.float32); ob.data.attributes['uvv'].data.foreach_get('vector', a); r.uv = a.reshape(-1, 3)[:, :2]; bpy.data.objects.remove(ob); return r
def smooth(m, f=.5, it=2):
    ob = obj(m); k = ob.modifiers.new('s', 'SMOOTH'); k.factor = f; k.iterations = it; bpy.ops.object.modifier_apply(modifier='s'); r = back(ob); bpy.data.objects.remove(ob); r.uv = m.uv; return r

SC = 8.0
def cloth(m, pin, coll, frames_=50, bend=.6, mass=.25, stiff=12, damp=6, thick=.004, grav=1.0, wind=None, shrink=None, self_=True, goal=None):
    """布料模擬：pin 每點固定程度 0～1，coll 會撞到的東西。放大 SC 倍再算，布才不會像鐵片"""
    import hashlib, tempfile, os
    key = os.path.join(tempfile.gettempdir(), 'mistcloth2_' + hashlib.md5(b''.join([np.round(q.p, 5).tobytes() for q in [m] + coll]) + repr((frames_, bend, mass, stiff, damp, thick, grav, wind, shrink, self_, np.round(pin, 3).tobytes())).encode()).hexdigest() + '.npy')
    if os.path.exists(key): return M(np.load(key), m.f, m.uv)   # 參數沒變就用算過的
    sc = bpy.context.scene; sc.gravity = (0, -9.81 * grav, 0); ob = obj(M(m.p * SC, m.f)); vg = ob.vertex_groups.new(name='pin')
    for i, w in enumerate(np.broadcast_to(pin, len(m.p))):
        if w > 0: vg.add([i], float(w), 'REPLACE')
    cs = []
    for c in coll:
        if np.mean(np.sum(c.normals() * (c.p - c.p.mean(0)), 1)) < 0: c = M(c.p, [q[::-1] for q in c.f])   # 碰撞看法線方向，一定要朝外
        o = obj(M(c.p * SC, c.f)); k = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = thick * SC; o.collision.cloth_friction = 12; cs.append(o)
    k = ob.modifiers.new('cl', 'CLOTH'); s = k.settings; s.quality = 8; s.mass = mass; s.tension_stiffness = s.compression_stiffness = stiff; s.shear_stiffness = stiff * .5; s.bending_stiffness = bend; s.air_damping = 2.5; s.tension_damping = s.compression_damping = damp; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1
    if shrink is not None: s.shrink_min = shrink
    k.collision_settings.distance_min = thick * SC; k.collision_settings.collision_quality = 4; k.collision_settings.use_self_collision = self_; k.collision_settings.self_distance_min = thick * SC * .8
    k.point_cache.frame_start = 1; k.point_cache.frame_end = frames_; sc.frame_start = 1; sc.frame_end = frames_
    if wind: bpy.ops.object.effector_add(type='WIND', location=(0, 0, 0)); w = bpy.context.object; w.rotation_euler = wind[1]; w.field.strength = wind[0]
    for fr in range(1, frames_ + 1): sc.frame_set(fr)
    dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg); me = e.to_mesh(); p = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', p); e.to_mesh_clear()
    r = M(p.reshape(-1, 3) / SC, m.f, m.uv)
    np.save(key, r.p)
    for o in cs + [ob] + ([w] if wind else []): bpy.data.objects.remove(o)
    return r

def bvh(L):
    m = join([M(q.p, q.f) for q in L]); return BVHTree.FromPolygons([Vector(v) for v in m.p], [tuple(map(int, t)) for t in m.tri()])
def ao(m, tree, n=40, dist=.16, two=False, seed=3):
    """環境陰影：每個點往外射 n 條線，被擋住越多越暗"""
    r = np.random.default_rng(seed); N = m.n if m.n is not None else m.normals(); o = np.zeros(len(m.p)); z = 1 - (np.arange(n) + .5) / n * .98; ph = np.arange(n) * 2.39996; R = np.sqrt(1 - z * z); H = np.stack([R * np.cos(ph), R * np.sin(ph), z], 1)
    for i in range(len(m.p)):
        nn = N[i]; a = nz(np.cross(nn, [0, 1, 0] if abs(nn[1]) < .9 else [1, 0, 0])); b = np.cross(nn, a); best = 0
        for q in ((nn, -nn) if two else (nn,)):
            s = 0; P = Vector(m.p[i] + q * .0025)
            for h in H:
                d = a * h[0] + b * h[1] + q * h[2]; t = tree.ray_cast(P, Vector(d), dist)
                if t[0] is None: s += h[2]
                else: s += h[2] * (t[3] / dist) ** 1.5 * .8
            best = max(best, s / H[:, 2].sum())
        o[i] = best
    return o

class Rig:
    def __init__(s, path):
        o = json.load(open(path)); s.j = {k: np.array(v) for k, v in o['j'].items()}; s.C = np.array(o['C']); s.BI = o['BI']; s.BI.update(skL=38, skR=39); s.B = np.array(o['B'], float).reshape(-1, 3, 4)
    def rest(s, m):
        """把擺好姿勢的點換回遊戲的休息姿勢，每點最多三根骨頭"""
        ks = list(m.w); W = np.stack([np.broadcast_to(m.w[k], len(m.p)) for k in ks], 1).astype(float); W = np.clip(W, 0, 1); idx = np.argsort(-W, axis=1)[:, :3]; w = np.take_along_axis(W, idx, 1)
        if w.shape[1] < 3: w = np.hstack([w, np.zeros((len(w), 3 - w.shape[1]))]); idx = np.hstack([idx, np.zeros((len(idx), 3 - idx.shape[1]), int)])
        w /= w.sum(1, keepdims=True); q = np.round(w * 255).astype(int); q[:, 0] += 255 - q.sum(1); bi = np.array([s.BI[k] for k in ks])[idx]; ww = q / 255
        A = (s.B[bi] * ww[:, :, None, None]).sum(1); Ai = np.linalg.inv(A[:, :, :3]); p = np.einsum('nij,nj->ni', Ai, m.p - A[:, :, 3]); n = nz(np.einsum('nij,nj->ni', Ai, m.n)); return p, n, bi, q
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
