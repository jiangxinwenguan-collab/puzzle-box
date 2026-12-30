# 「假裝我不在」場景產生工具（共用）：擺場景 → 烘光 → 打包成 hide/*.bin、*.webp
# 座標：公尺，z 朝上。靜態物件吃光照貼圖，可變身的道具（prop）吃光探針。
import bpy, os, sys, math, json, zlib, struct, hashlib
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AS = ROOT + '/assets/'
A_SZ, B_SZ = 1024, 512

def reset(quality=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'GPU'
    s.cycles.max_bounces = 12; s.cycles.diffuse_bounces = 8; s.cycles.sample_clamp_indirect = 8
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    return s

def srgb2lin(c):
    c = np.asarray(c, dtype=np.float32); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def hexc(h): return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))

NAMES = dict(Sofa_01='沙發', chinese_tea_table='茶几', GothicCabinet_01='雕花櫃', ClassicConsole_01='玄關桌', vintage_grandfather_clock_01='落地鐘', chinese_cabinet='中式櫃', chinese_screen_panels='屏風', wooden_bookshelf_worn='書架', chinese_console_table='長案', round_wooden_table_01='圓桌', chinese_armchair='太師椅', WoodenTable_03='木桌', steel_frame_shelves_01='鐵架', treasure_chest='寶箱', mantel_clock_01='座鐘', horse_statue_01='銅馬', book_encyclopedia_set_01='一排書', ornate_mirror_01='鏡子', fancy_picture_frame_01='掛畫', fancy_picture_frame_02='掛畫', Chandelier_01='水晶燈', chinese_chandelier='宮燈', hanging_industrial_lamp='吊燈', CashRegister_01='收銀機', wall_clock='時鐘', electric_stove='電爐', painted_wooden_cabinet='櫥櫃', WoodenTable_01='木桌', painted_wooden_bench='長凳', ceiling_fan='吊扇', food_apple_01='蘋果', bananas='香蕉', marble_bust_01='石膏像', antique_ceramic_vase_01='青花瓷瓶', brass_vase_01='銅花瓶', brass_vase_02='銅壺', brass_vase_03='銅瓶', brass_vase_04='銅水罐', brass_goblets='金酒杯', brass_candleholders='燭台', ceramic_vase_04='白瓷瓶', lion_head='銅獅頭', horse_head='銅馬頭', bull_head='銅牛頭', gothic_statue='國王銅像', kite_shield='盾牌', ornate_medieval_dagger='短劍', dutch_ship_medium='帆船模型', Chandelier_03='水晶吊燈', security_camera_01='監視器')
class Lay:                       # 一層貼圖：顏色 d、法線 n、粗糙 r、金屬 m
    def __init__(s, key, big): s.key, s.big, s.d, s.n, s.r, s.m, s.a, s.id = key, big, None, None, None, None, None, 0

class World:
    def __init__(w, name, size, seed=1):
        w.name = name; w.X, w.Y, w.Z = size; w.S = reset(); w.lay = {}; w.static = []; w.props = {}; w.inst = []; w.emi = []; w.cache = {}; w.mats = {}; w.rng = np.random.default_rng(seed); w.nocol = set(); w.glow = {}; w.solid = []; w.objs = []; w.cur = None
        w.C = bpy.data.collections.new('st'); w.S.collection.children.link(w.C)
        w.CP = bpy.data.collections.new('pr'); w.S.collection.children.link(w.CP)

    # ---------- 物品分組：玩家點得到、變得成的東西 ----------
    def obj(w, label, rot=0., n=1, rots=None):
        """with w.obj('貨架', 角度): 裡面做出來的靜態物件算同一件物品。rot 是正面朝 -Y 時轉的角度"""
        class G:
            def __enter__(g): g.p = w.cur; w.objs.append(dict(name=label, rot=rot, rots=rots)); w.cur = len(w.objs); return g
            def __exit__(g, *a): w.cur = g.p
        return G()
    def reg(w, o):
        w.static.append(o); o['g'] = w.cur or 0

    # ---------- 材質 ----------
    def layer(w, key, big, d, n=None, r=.6, m=0., tint=None, a=None, blur=0):
        if key in w.lay: return w.lay[key]
        L = Lay(key, big); z = A_SZ if big else B_SZ
        op = lambda x, mode: (x if isinstance(x, Image.Image) else Image.open(x)).convert(mode).resize((z, z), Image.LANCZOS)
        if isinstance(d, tuple): D = np.ones((z, z, 3), np.float32) * np.array(d, np.float32)
        else: D = np.asarray(op(d, 'RGB'), np.float32) / 255
        if tint is not None:
            if callable(tint): D = tint(D)
            else: D = D * np.array(tint, np.float32)
        L.d = np.clip(D, 0, 1)
        L.n = np.asarray(op(n, 'RGB'), np.float32) / 255 if n is not None else np.ones((z, z, 3), np.float32) * np.array([.5, .5, 1], np.float32)
        L.r = np.asarray(op(r, 'L'), np.float32) / 255 if not isinstance(r, (int, float)) else np.full((z, z), float(r), np.float32)
        L.m = np.full((z, z), float(m), np.float32) if isinstance(m, (int, float)) else np.asarray(op(m, 'L'), np.float32) / 255
        if a is not None: L.a = np.asarray(op(a, 'L'), np.float32) / 255
        L.id = len(w.lay); w.lay[key] = L; return L

    def tex(w, name, tint=None, big=True, rough=None, key=None):
        p = AS + 't/' + name + '/'
        return w.layer(key or name, big, p + 'd.jpg', p + 'n.jpg' if os.path.exists(p + 'n.jpg') else None, rough if rough is not None else (p + 'r.jpg' if os.path.exists(p + 'r.jpg') else .6), 0., tint)

    def mat(w, L, emit=0):       # 給 Cycles 用的材質
        k = (L.key, emit)
        if k in w.mats: return w.mats[k]
        m = bpy.data.materials.new('L%d_%s' % (L.id, L.key)); m.use_nodes = True; t = m.node_tree; b = t.nodes.get('Principled BSDF')
        z = L.d.shape[0]; im = bpy.data.images.new('d_' + L.key, z, z, alpha=True)
        px = np.ones((z, z, 4), np.float32); px[..., :3] = L.d; px[..., 3] = L.a if L.a is not None else 1
        im.pixels.foreach_set(px[::-1].ravel()); im.pack()
        n = t.nodes.new('ShaderNodeTexImage'); n.image = im; t.links.new(n.outputs[0], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = float(np.clip(L.r.mean(), .25, 1)); b.inputs['Metallic'].default_value = float(L.m.mean() > .5)
        if L.a is not None: t.links.new(n.outputs[1], b.inputs['Alpha'])
        if emit: t.links.new(n.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
        m['L'] = L.id; m['e'] = emit; w.mats[k] = m; return m

    # ---------- 自己做的形狀 ----------
    def mesh(w, V, F, UV, L, emit=0, smooth=False, name='s', col=True, coll=None):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); u = me.uv_layers.new(name='UV0')
        u.data.foreach_set('uv', np.asarray(UV, np.float32).ravel()); me.materials.append(w.mat(L, emit)); me.shade_smooth() if smooth else me.shade_flat()
        o = bpy.data.objects.new(name, me); (coll or w.C).objects.link(o); o['shell'] = 1
        if coll is None: w.reg(o)
        if not col: w.nocol.add(o.name)
        return o

    def quad(w, p, a, b, L, sc=1., off=(0, 0), emit=0, col=True, uv=None):
        """p 起點、a b 兩邊向量，法線 a×b；uv 用公尺除以 sc"""
        p, a, b = map(Vector, (p, a, b)); la, lb = a.length, b.length
        UV = uv or [(off[0], off[1]), (off[0] + la / sc, off[1]), (off[0] + la / sc, off[1] + lb / sc), (off[0], off[1] + lb / sc)]
        return w.mesh([p, p + a, p + a + b, p + b], [(0, 1, 2, 3)], UV, L, emit, col=col)

    def wall(w, p, a, b, L, sc=1., off=(0, 0), uv=None):
        """直立的牆面：法線 b×a（朝左手邊）"""
        p, a, b = map(Vector, (p, a, b)); la, lb = a.length, b.length; UV = uv or [(off[0], off[1]), (off[0] + la / sc, off[1]), (off[0] + la / sc, off[1] + lb / sc), (off[0], off[1] + lb / sc)]
        return w.mesh([p, p + a, p + a + b, p + b], [(0, 3, 2, 1)], [UV[0], UV[3], UV[2], UV[1]], L)

    def box(w, c, s, L, sc=1., rot=0, bev=.006, emit=0, col=True, grain=None, coll=None, off=None):
        """有倒角的方塊。grain：紋路沿著哪一軸（預設最長的）"""
        import bmesh
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts)
        if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(s) * .45), segments=1, affect='EDGES', profile=.6)
        g = grain if grain is not None else int(np.argmax(s)); uvl = bm.loops.layers.uv.new('UV0'); o0 = off if off is not None else w.rng.random(2)
        for f in bm.faces:
            n = f.normal; k = max(range(3), key=lambda i: abs(n[i])); ax = [i for i in range(3) if i != k]
            if g in ax: ax = [g] + [i for i in ax if i != g]
            for l in f.loops: q = l.vert.co; l[uvl].uv = (q[ax[1]] / sc + o0[0], q[ax[0]] / sc + o0[1])
        me = bpy.data.meshes.new('box'); bm.to_mesh(me); bm.free(); me.materials.append(w.mat(L, emit)); me.shade_smooth()
        o = bpy.data.objects.new('box', me); (coll or w.C).objects.link(o); o.location = c; o.rotation_euler = (0, 0, math.radians(rot)); o['shell'] = 1
        if coll is None: w.reg(o)
        if not col: w.nocol.add(o.name)
        return o

    def lathe(w, c, pr, L, seg=28, sc=.5, emit=0, col=True, coll=None):
        V, F, UV = [], [], []; n = len(pr); per = 0
        for i, (r, z) in enumerate(pr):
            if i: per += math.hypot(r - pr[i - 1][0], z - pr[i - 1][1])
            for j in range(seg + 1): a = j / seg * math.tau; V.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a), c[2] + z))
        R = max(p[0] for p in pr); per = 0
        for i in range(n - 1):
            d = math.hypot(pr[i + 1][0] - pr[i][0], pr[i + 1][1] - pr[i][1])
            for j in range(seg):
                a = i * (seg + 1) + j; F.append((a, a + 1, a + seg + 2, a + seg + 1)); u0, u1 = j / seg * math.tau * R / sc, (j + 1) / seg * math.tau * R / sc
                UV += [(u0, per / sc), (u1, per / sc), (u1, (per + d) / sc), (u0, (per + d) / sc)]
            per += d
        return w.mesh(V, F, UV, L, emit, True, col=col, coll=coll)

    # ---------- Poly Haven 模型 ----------
    def asset(w, name, pick=None, tri=4000, drop=(), tint=None, big=False):
        key = (name, pick, tri, str(tint))
        if key in w.cache: return w.cache[key]
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{AS}m/{name}/{name}.gltf'); bpy.context.view_layer.update()
        new = [o for o in bpy.data.objects if o not in before]; O = [o for o in new if o.type == 'MESH' and (not pick or any(p in o.name for p in pick.split('|')))]
        if not O: print('!! 找不到', name, pick, [o.name for o in new]); O = [o for o in new if o.type == 'MESH']
        V, N, U, T, M = [], [], [], [], []; mats = []; base = 0
        for o in O:
            me = o.data; me = me.copy(); me.transform(o.matrix_world)
            if o.matrix_world.determinant() < 0: me.flip_normals()
            for i, sl in enumerate(o.material_slots):
                m = sl.material
                if m and m not in mats: mats.append(m)
            if not me.uv_layers: continue
            tmp = bpy.data.objects.new('t', me); w.S.collection.objects.link(tmp); V.append((tmp, [mats.index(s.material) for s in o.material_slots]))
        # 合併
        bpy.ops.object.select_all(action='DESELECT')
        for t, _ in V: t.select_set(True)
        bpy.context.view_layer.objects.active = V[0][0]
        for t, _ in V:
            while len(t.data.uv_layers) > 1: t.data.uv_layers.remove(t.data.uv_layers[-1])
            t.data.uv_layers[0].name = 'UV0'
        if len(V) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; me = o.data
        # 玻璃之類的面丟掉
        import bmesh
        gl = [i for i, m in enumerate(me.materials) if m and any(k in m.name.lower() for k in ('glass', 'dust') + tuple(drop))]
        if gl and len(gl) < len(me.materials):
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in gl], context='FACES'); bm.to_mesh(me); bm.free()
        nt = sum(len(p.vertices) - 2 for p in me.polygons)
        if nt > tri:
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
            if me.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
            if me.shape_keys: o.shape_key_clear()
            me = o.data; md = o.modifiers.new('d', 'DECIMATE'); md.ratio = tri / nt; md.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
            me = o.data; me.shade_smooth(); bpy.ops.object.shade_auto_smooth(angle=math.radians(38)) if False else None
            me.set_sharp_from_angle(angle=math.radians(40))
        bpy.ops.object.material_slot_remove_unused(); me = o.data
        # 材質換成我們的層
        for i, m in enumerate(me.materials):
            L = w.gltfmat(name, m, tint, big); me.materials[i] = w.mat(L, next((e for k, e in w.glow.items() if k in L.key), 0))
        co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); lo, hi = co.min(0), co.max(0)
        me.transform(Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); me.name = name
        w.S.collection.objects.unlink(o); [bpy.data.objects.remove(x) for x in new if x.name in bpy.data.objects]
        w.cache[key] = (me, hi - lo); print(f'  {name}: {nt}→{sum(len(p.vertices)-2 for p in me.polygons)} 面  {np.round(hi-lo,2)}  層 {[x.name for x in me.materials]}'); return w.cache[key]

    def gltfmat(w, name, m, tint, big):
        k = name + ':' + m.name.split('.')[0] + (':' + str(tint) if tint else '')
        if k in w.lay: return w.lay[k]
        im = {}
        def src(node, depth=0):          # 往回找影像
            if node.type == 'TEX_IMAGE': return node.image
            for i in node.inputs:
                for l in i.links:
                    r = src(l.from_node, depth + 1)
                    if r: return r
        b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None); g = lambda s: next((src(l.from_node) for l in b.inputs[s].links), None)
        def pil(i):
            z = i.size[:]; a = np.empty(z[0] * z[1] * 4, np.float32); i.pixels.foreach_get(a); return Image.fromarray((np.clip(a.reshape(z[1], z[0], 4)[::-1], 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
        D = g('Base Color'); N = g('Normal'); R = g('Roughness'); A = b.inputs['Alpha'].links; bc = b.inputs['Base Color'].default_value
        d = pil(D) if D else tuple(float(x) ** (1 / 2.2) for x in bc[:3]); arm = pil(R).split() if R else None
        al = None
        if A and D:
            q = d.split()[3]
            if np.asarray(q).min() < 200: al = q
        if al is not None:               # 透明處往外補色，邊緣才不會黑
            from PIL import ImageFilter
            rgb = np.asarray(d.convert('RGB'), np.float32); a = np.asarray(al, np.float32)[..., None] / 255; c, wt = rgb * a, a
            for r in (2, 6, 20, 60):
                bl = lambda x: np.stack([np.asarray(Image.fromarray(x[..., i]).filter(ImageFilter.GaussianBlur(r))) for i in range(x.shape[2])], -1)
                C, W = bl(c), bl(wt); f = C / np.maximum(W, 1e-4); c = np.where(wt > .5, c, f * np.minimum(1, W * 1e3)); wt = np.where(wt > .5, wt, np.minimum(1, W * 1e3))
            d = Image.fromarray(np.clip(c / np.maximum(wt, 1e-3), 0, 255).astype(np.uint8))
        return w.layer(k, big, d if isinstance(d, tuple) else d.convert('RGB'), pil(N) if N else None, arm[1] if arm else float(b.inputs['Roughness'].default_value), arm[2] if arm and b.inputs['Metallic'].links else float(b.inputs['Metallic'].default_value), tint, al)

    def put(w, name, x, y, rot=0, z=0., s=1., pick=None, tri=4000, col=True, tint=None, big=False, drop=(), rx=0, ry=0):
        me, d = w.asset(name, pick, tri, drop, tint, big); o = bpy.data.objects.new(name, me.copy()); w.C.objects.link(o)
        o.location = (x, y, z); o.rotation_euler = (math.radians(rx), math.radians(ry), math.radians(rot)); o.scale = (s,) * 3; o['shell'] = 0
        if w.cur: w.reg(o)
        else:
            with w.obj(NAMES.get(name, '擺設'), rot): w.reg(o)
        if not col: w.nocol.add(o.name)
        return o

    def prop(w, name, places, s=1., pick=None, tri=2200, label='', key=None, tint=None, drop=(), make=None):
        """可以變身的道具：places=[(x,y,rot,z?)...]"""
        me, d = make() if make else w.asset(name, pick, tri, drop, tint)
        k = key or name; me = me.copy(); me.transform(Matrix.Scale(s, 4)); w.props[k] = dict(noao=bool(make and label), me=me, dim=[float(v) * s for v in d], label=label, i=len(w.props))
        for p in places:
            o = bpy.data.objects.new('p_' + k, me); w.CP.objects.link(o); o.location = (p[0], p[1], p[3] if len(p) > 3 else 0); o.rotation_euler = (0, 0, math.radians(p[2])); w.inst.append((k, o))

    def goods(w, L, items, n=4, name='goods', col=False):
        """一批小盒子（一個物件）：items=[(中心x,y,底z,寬,深,高,轉幾度,第幾格)]，正面貼 n×n 圖集的一格，側面用那格最左邊的底色"""
        V, F, UV = [], [], []
        for x, y, z, sx, sy, sz, r, c in items:
            a = math.radians(r); ca, sa = math.cos(a), math.sin(a); b = len(V)
            for dz in (0, sz):
                for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): X, Y = dx * sx / 2, dy * sy / 2; V.append((x + X * ca - Y * sa, y + X * sa + Y * ca, z + dz))
            u0, v0 = (c % n) / n, 1 - (c // n + 1) / n; e = .012 / n; q = 1 / n
            fr = [(u0 + e, v0 + e), (u0 + q - e, v0 + e), (u0 + q - e, v0 + q - e), (u0 + e, v0 + q - e)]; sd = [(u0 + e, v0 + e), (u0 + .05 / n, v0 + e), (u0 + .05 / n, v0 + q - e), (u0 + e, v0 + q - e)]
            for f, uv in (((0, 1, 5, 4), fr), ((2, 3, 7, 6), fr), ((1, 2, 6, 5), sd), ((3, 0, 4, 7), sd), ((4, 5, 6, 7), sd)): F.append([b + i for i in f]); UV += uv
        c = w.cur; w.cur = None
        with w.obj('飲料' if name == 'goods_d' else '零食', 0, rots=[round(float(i[6]) - 90, 1) for i in items]): o = w.mesh(V, F, UV, L, name=name, col=col)
        w.cur = c; return o

    def tool(w):
        """清潔員手上的泡沫噴瓶（握把在原點、噴嘴朝 +X），不能變身"""
        c = bpy.data.collections.new('tool'); w.S.collection.children.link(c); Bz = w.layer('t_soap', False, (.30, .72, .86), r=.16); W = w.layer('t_white', False, (.95, .94, .90), r=.35); Y = w.layer('t_yel', False, (.98, .77, .20), r=.4); G = w.layer('t_glove', False, (.95, .42, .45), r=.55); K = w.layer('t_dark', False, (.12, .16, .2), r=.4)
        w.lathe((0, 0, -.165), [(.001, 0), (.034, .001), (.040, .006), (.041, .075), (.036, .095), (.020, .118), (.017, .126)], Bz, 28, coll=c)
        w.lathe((0, 0, -.135), [(.0415, 0), (.0422, .002), (.0422, .038), (.0415, .04)], Y, 28, coll=c); w.lathe((0, 0, -.045), [(.019, 0), (.021, .002), (.021, .018), (.014, .022), (.013, .034)], W, 22, coll=c)
        w.box((.012, 0, .004), (.074, .030, .030), W, .5, bev=.009, coll=c); w.box((.060, 0, .006), (.030, .020, .020), Y, .5, bev=.006, coll=c); w.box((.078, 0, .006), (.008, .012, .012), K, .5, bev=.002, coll=c); w.box((.030, 0, -.026), (.010, .014, .040), Y, .5, bev=.004, coll=c); w.box((-.022, 0, -.004), (.03, .024, .024), W, .5, bev=.008, coll=c)
        import bmesh
        bm = bmesh.new()
        def ball(p, r, s=(1, 1, 1)): bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation(p) @ Matrix.Diagonal((*s, 1)))
        ball((-.012, 0, -.052), .040, (1, .95, 1.05)); ball((-.05, 0, -.062), .036); ball((-.09, 0, -.075), .040); ball((-.125, 0, -.088), .043)
        for i, z in enumerate((-.035, -.056, -.076)):
            for k in range(6): a = -1.9 + k * .52; ball((.010 + .030 * math.cos(a) * 1.05, .032 * math.sin(a), z), .0145)
        ball((.0, .034, -.028), .015); ball((.02, .03, -.016), .013)
        me = bpy.data.meshes.new('gl'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('gl', me); c.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
        for t, k in (('REMESH', dict(mode='VOXEL', voxel_size=.0036)), ('SMOOTH', dict(factor=.5, iterations=16)), ('DECIMATE', dict(ratio=.16)), ('SMOOTH', dict(factor=.5, iterations=6))):
            m = o.modifiers.new('m', t); [setattr(m, a, b) for a, b in k.items()]; bpy.ops.object.modifier_apply(modifier='m')
        o.data.shade_smooth(); u = o.data.uv_layers.new(name='UV0'); o.data.materials.append(w.mat(G)); u.data.foreach_set('uv', np.random.default_rng(0).random(len(o.data.loops) * 2).astype(np.float32) * .01 + .5)
        L = list(c.objects); bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); me = o.data.copy(); bpy.data.objects.remove(o); w.S.collection.children.unlink(c)
        return me, [.24, .1, .22]

    def light(w, kind, loc, power, color=(1, 1, 1), size=.1, rot=(0, 0, 0), size_y=None, spot=None):
        l = bpy.data.lights.new('l', kind); l.energy = power; l.color = color
        if kind == 'AREA':
            l.size = size
            if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
        elif kind == 'SUN': l.angle = size
        else: l.shadow_soft_size = size
        if spot: l.spot_size = math.radians(spot); l.spot_blend = .8
        o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = tuple(math.radians(a) for a in rot); w.S.collection.objects.link(o); return o

    def sky(w, color, k):
        W = bpy.data.worlds.new('w'); w.S.world = W; W.use_nodes = True; b = W.node_tree.nodes['Background']; b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = k

    def preview(w, path, loc, look, fov=75, res=(1280, 800), spp=96, exp=0.):
        S = w.S; c = bpy.data.cameras.new('c'); c.angle = math.radians(fov); c.clip_start = .02; o = bpy.data.objects.new('c', c); S.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o; S.render.resolution_x, S.render.resolution_y = res; S.cycles.samples = spp; S.cycles.use_denoising = True
        S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = exp; S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 90; S.render.filepath = path; bpy.ops.render.render(write_still=True)
