"""棋子、方塊、道具的立體造型工具：一個造型算一張去背小圖，再由 sheets.py 併成 scene/s-*.webp。
座標跟遊戲裡的 SOLID 一樣：x 向右、y 向上、z 朝觀眾，畫面範圍 -ext～ext；主光從左上方來。
要能換顏色的造型用 tint() 材質：會算兩張，一張只有明暗（遊戲裡乘上顏色）、一張只有反光和其他零件（再疊上去）。"""
import bpy,bmesh,math,os,sys,random
from mathutils import Vector,Matrix,noise
import fetch,kit
from kit import R,_imp
PASS=None; MC={}
def scene(px,ext=1,tilt=0,cy=0,sm=40,up='z',sun=3.2,env=.55,fill=.35,warm=(1,.93,.82),hd='studio_small_08',floor=True,soft=14):
    """新場景。up='y'：站著的東西（天在上面）；'z'：躺在桌上、從正上方看"""
    global MC
    MC={}; kit.CA.clear(); bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=sm; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=7; c.diffuse_bounces=2; c.glossy_bounces=4; c.transmission_bounces=7; c.transparent_max_bounces=6; c.caustics_reflective=c.caustics_refractive=False; c.use_adaptive_sampling=True; c.adaptive_threshold=.04
    s.render.resolution_x=s.render.resolution_y=px; s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.render.threads_mode='FIXED'; s.render.threads=int(os.environ.get('TH','1'))
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree; b=n.nodes.get('Background') or n.nodes.new('ShaderNodeBackground'); o=n.nodes.get('World Output') or n.nodes.new('ShaderNodeOutputWorld'); n.links.new(b.outputs[0],o.inputs[0]); b.inputs[1].default_value=env
    e=n.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(fetch.hdri(hd)); m=n.nodes.new('ShaderNodeMapping'); t=n.nodes.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value=(R(90),0,R(30)) if up=='y' else (0,0,R(140)); n.links.new(t.outputs['Generated'],m.inputs[0]); n.links.new(m.outputs[0],e.inputs[0]); n.links.new(e.outputs[0],b.inputs[0])
    kit.sun(d=(-.4767,.6992,.5328),col=warm,st=sun,soft=soft)
    a=kit.area((-2.6,3.4,4.2),(0,0,0),(1,.97,.92),150*fill,2.2,2.2); a=kit.area((3.5,.8,2.2),(0,0,0),(.75,.85,1),60*fill,1,3)
    if up=='z': a=kit.area((-1.2,2.2,9),(.4,-.6,0),(1,.98,.95),260*fill,5,7)   # 天花板柔光：平的金屬、釉面才有亮面可以反射
    k=bpy.data.cameras.new('c'); q=bpy.data.objects.new('c',k); s.collection.objects.link(q); s.camera=q; k.type='ORTHO'; k.ortho_scale=ext*2; ti=tilt; U=Vector((0,math.cos(ti),-math.sin(ti))); F=Vector((0,math.sin(ti),math.cos(ti))); q.location=F*12+U*cy; q.rotation_euler=Matrix((Vector((1,0,0)),U,F)).transposed().to_euler()
    if floor: p=kit.plane(30,30,cm((.16,.12,.10),.9),(0,0,-.62)) if up=='z' else kit.plane(30,30,cm((.16,.13,.11),.9),(0,-1.02,0),(-90,0,0)); p.visible_camera=False; p.visible_shadow=False
    return s
def shoot(name):
    s=bpy.context.scene; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath='/tmp/bl/p/'+name+'.png'; bpy.ops.render.render(write_still=True)
# ---------- 材質 ----------
def _new(n='m'):
    m=bpy.data.materials.new(n); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes['Principled BSDF']
def _set(b,k,v): b.inputs[k].default_value=v
def cm(c,ro=.5,me=0,coat=0,em=0,sss=0,spec=.5,bump=0,bs=8,tr=0,ior=1.45):
    """單色材質。bump：表面起伏強度、bs：起伏密度"""
    m,n,b=_new(); _set(b,'Base Color',(*c,1)); _set(b,'Roughness',ro); _set(b,'Metallic',me); _set(b,'Coat Weight',coat); _set(b,'Coat Roughness',.06); _set(b,'Specular IOR Level',spec); _set(b,'Transmission Weight',tr); _set(b,'IOR',ior)
    if em: _set(b,'Emission Color',(*c,1)); _set(b,'Emission Strength',em)
    if sss: _set(b,'Subsurface Weight',sss); _set(b,'Subsurface Radius',(.5,.3,.2)); _set(b,'Subsurface Scale',.3)
    if bump: _bump(n,b,bump,bs)
    if ro>.03 and not tr: _wear(n,b,ro)
    return _black(m) if PASS=='D' else m
def _wear(n,b,ro,k=.5,sc=3.2):
    """粗糙度不均勻：手摸過、擦過的痕跡，才不會像塑膠"""
    t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=8; t.inputs['Roughness'].default_value=.7; c=n.nodes.new('ShaderNodeTexCoord'); n.links.new(c.outputs['Object'],t.inputs['Vector'])
    r=n.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.3; r.inputs['From Max'].default_value=.7; r.inputs['To Min'].default_value=ro*(1-k); r.inputs['To Max'].default_value=min(1,ro*(1+k)); n.links.new(t.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Roughness'])
    if b.inputs['Coat Weight'].default_value: n.links.new(r.outputs[0],b.inputs['Coat Roughness'])
def _bump(n,b,k,sc,src=None):
    q=n.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value=k; q.inputs['Distance'].default_value=.05
    if src is None: t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=5; c=n.nodes.new('ShaderNodeTexCoord'); n.links.new(c.outputs['Object'],t.inputs['Vector']); src=t.outputs[0]
    n.links.new(src,q.inputs['Height']); n.links.new(q.outputs[0],b.inputs['Normal'])
def _black(m):
    m,n,b=_new(); _set(b,'Base Color',(0,0,0,1)); _set(b,'Specular IOR Level',0); _set(b,'Roughness',1); return m
def _img(n,t,k,cs,sc,rot,off):
    f=fetch.tex(t,'1k'); i=n.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f[k],check_existing=True); i.image.colorspace_settings.name=cs; i.projection='BOX'; i.projection_blend=.15
    c=n.nodes.new('ShaderNodeTexCoord'); m=n.nodes.new('ShaderNodeMapping'); m.inputs['Scale'].default_value=(1/sc,)*3; m.inputs['Rotation'].default_value=[R(a) for a in rot]; m.inputs['Location'].default_value=off; n.links.new(c.outputs['Object'],m.inputs[0]); n.links.new(m.outputs[0],i.inputs[0]); return i.outputs[0]
def tm(t,sc=2,tint=None,gain=1,sat=1,ro=None,me=0,coat=0,bump=.35,rot=(0,0,0),off=(0,0,0),con=1,sss=0,em=0):
    """實拍材質（Poly Haven 代號），不用管貼圖座標"""
    m,n,b=_new(); d=_img(n,t,'d','sRGB',sc,rot,off); h=n.nodes.new('ShaderNodeHueSaturation'); _hs(h,sat,gain); n.links.new(d,h.inputs['Color']); o=h.outputs[0]
    if con!=1: q=n.nodes.new('ShaderNodeBrightContrast'); q.inputs['Contrast'].default_value=con-1; n.links.new(o,q.inputs[0]); o=q.outputs[0]
    if tint: o=_mul(n,o,tint)
    n.links.new(o,b.inputs['Base Color']); _set(b,'Metallic',me); _set(b,'Coat Weight',coat); _set(b,'Coat Roughness',.08)
    if ro is None and 'r' in fetch.tex(t,'1k'): n.links.new(_img(n,t,'r','Non-Color',sc,rot,off),b.inputs['Roughness'])
    else: _set(b,'Roughness',.5 if ro is None else ro)
    if bump: _bump(n,b,bump,1,d)
    if em: n.links.new(o,b.inputs['Emission Color']); _set(b,'Emission Strength',em)
    if sss: _set(b,'Subsurface Weight',sss); _set(b,'Subsurface Scale',.2)
    return _black(m) if PASS=='D' else m
def _hs(h,s,v): h.inputs['Saturation'].default_value=s; h.inputs['Value'].default_value=v
def _mul(n,o,c):
    x=n.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; n.links.new(o,x.inputs[6]); x.inputs[7].default_value=(*c,1); return x.outputs[2]
def tint(ro=.3,coat=0,t=None,sc=2,rot=(0,0,0),k=.35,gain=1,bump=.25,me=0,sss=0,lv=.86,em=0,nb=0,ns=8,off=(0,0,0)):
    """可換色的材質。t：疊一層實拍紋理的深淺（k＝多明顯）"""
    m,n,b=_new('tint')
    if PASS=='S': _set(b,'Base Color',(0,0,0,1)) if not me else _set(b,'Base Color',(.25,.25,.25,1))
    else: _set(b,'Base Color',(lv,lv,lv,1))
    _set(b,'Roughness',ro); _set(b,'Coat Weight',coat); _set(b,'Coat Roughness',.05); _set(b,'Metallic',me if PASS=='S' else 0)
    if PASS=='D': _set(b,'Specular IOR Level',0); _set(b,'Coat Weight',0)
    if sss and PASS!='S': _set(b,'Subsurface Weight',sss); _set(b,'Subsurface Radius',(1,1,1)); _set(b,'Subsurface Scale',.35)
    if em and PASS!='S': _set(b,'Emission Color',(1,1,1,1)); _set(b,'Emission Strength',em)
    if t:
        d=_img(n,t,'d','sRGB',sc,rot,off); h=n.nodes.new('ShaderNodeHueSaturation'); _hs(h,0,gain); n.links.new(d,h.inputs['Color'])
        if PASS!='S': x=n.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[0].default_value=k; x.inputs[6].default_value=(lv,lv,lv,1); n.links.new(h.outputs[0],x.inputs[7]); n.links.new(x.outputs[2],b.inputs['Base Color'])
        if bump: _bump(n,b,bump,1,d)
    elif nb: _bump(n,b,nb,ns)
    if PASS!='D': _wear(n,b,ro)
    return m
def gold(ro=.22,c=(1,.68,.16)): return cm(c,max(ro,.2),.6,bump=.05,bs=14,coat=.25)  # 全金屬在小圖上會發黑，留四成本色
def brass(ro=.30): return cm((.95,.62,.20),ro,.6,bump=.10,bs=9,coat=.2)
def steel(ro=.3): return cm((.66,.69,.74),ro,.7,bump=.08,bs=12)
def iron(ro=.5): return cm((.10,.10,.115),ro,.9,bump=.25,bs=7)
def glass(c=(1,1,1),ro=.02,ior=1.45,bump=0,bs=3): return cm(c,ro,tr=1,ior=ior,bump=bump,bs=bs)
def under(c=(.95,.95,1),z=-.5,w=1.2,em=.5):
    """玻璃類底下墊一片亮板，光才透得出來（板子本身拍不到）"""
    p=kit.plane(w,w,cm(c,.6,em=em),(0,0,z)); p.visible_camera=False; p.visible_shadow=False; return p
def leaves(n,r,m,at=(0,0,0),s=.16,sq=(1,1,1),seed=1,bend=.35,w=.45):
    """一叢葉子：沿著球面長出來的小葉片"""
    q=random.Random(seed); me=bpy.data.meshes.new('lv'); bm=bmesh.new(); ms=m if isinstance(m,list) else [m]
    for i in range(n):
        d=Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1))).normalized(); c=Vector((d.x*sq[0],d.y*sq[1],d.z*sq[2]))*r*q.uniform(.72,1.0); t=(d+Vector((q.uniform(-.9,.9),q.uniform(-.9,.9),q.uniform(-.9,.9)))).normalized(); b=t.cross(Vector((q.random(),q.random(),q.random()))).normalized(); k=t.cross(b); L=s*q.uniform(.6,1.25); g=q.randrange(len(ms)); P=[]
        for u,v in ((0,0),(.3,.8),(.65,.75),(1,0),(.65,-.75),(.3,-.8),(.33,0),(.67,0)): P.append(bm.verts.new(c+t*L*u+b*L*w*v+k*L*(-bend*u*u+.14*abs(v))))
        for f in((0,1,6),(1,2,7,6),(2,3,7),(3,4,7),(4,5,6,7),(5,0,6)): e=bm.faces.new([P[j] for j in f]); e.material_index=g
    bm.to_mesh(me); bm.free(); o=_link(me,ms); o.location=at; return o
# ---------- 造型 ----------
def _link(me,mats,sm=True):
    o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o)
    for m in mats: me.materials.append(m)
    if sm:
        for p in me.polygons: p.use_smooth=True
    return o
def rr(w,h,r,n=8):
    """圓角長方形外框；回傳 f(off)：往內縮 off 的點"""
    def f(o):
        W,H,q=w-o,h-o,max(.004,r-o); L=[]
        for cx,cy,a in((W-q,H-q,0),(-W+q,H-q,90),(-W+q,-H+q,180),(W-q,-H+q,270)):
            for i in range(n+1): t=R(a+90*i/n); L.append((cx+q*math.cos(t),cy+q*math.sin(t)))
        return L
    return f
def circ(r,n=64,w=0,k=0,ph=0): return lambda o:[((r-o)*(1+w*math.cos(k*2*math.pi*i/n+ph))*math.cos(2*math.pi*i/n),(r-o)*(1+w*math.cos(k*2*math.pi*i/n+ph))*math.sin(2*math.pi*i/n)) for i in range(n)]
def ngon(r,k=6,a=90,rd=.10,m=5):
    """圓角正多邊形，r＝中心到頂點"""
    def f(o):
        rr_=r-o/math.cos(math.pi/k); q=max(.003,rd-o*.5); L=[]
        for i in range(k):
            c=R(a+360*i/k); d=rr_-q/math.cos(math.pi/k)
            for j in range(m+1): t=c-math.pi/k+2*math.pi/k*j/m; L.append((d*math.cos(c)+q*math.cos(t),d*math.sin(c)+q*math.sin(t)))
        return L
    return f
def loft(f,pr,mats,cap=True,at=(0,0,0),back=True):
    """沿外框一圈圈往內收：pr＝[(內縮,高度,材質編號),…]，由外下往內上。最後一圈封口"""
    me=bpy.data.meshes.new('l'); bm=bmesh.new(); L=[]
    for o,z,*_ in pr: L.append([bm.verts.new((x+at[0],y+at[1],z+at[2])) for x,y in f(o)])
    N=len(L[0])
    for k in range(1,len(L)):
        mi=pr[k][2] if len(pr[k])>2 else 0
        for i in range(N): q=bm.faces.new((L[k-1][i],L[k-1][(i+1)%N],L[k][(i+1)%N],L[k][i])); q.material_index=mi
    if cap:   # 頂點另外開，平面才不會被斜面的法線帶歪
        q=bm.faces.new([bm.verts.new(v.co) for v in L[-1]]); q.material_index=pr[-1][3] if len(pr[-1])>3 else (pr[-1][2] if len(pr[-1])>2 else 0); bmesh.ops.triangulate(bm,faces=[q]) if N>4 else 0
    if back: bm.faces.new(L[0][::-1])
    bm.to_mesh(me); bm.free(); o=_link(me,mats); md=o.modifiers.new('e','EDGE_SPLIT'); md.split_angle=R(42); return o
def arc(o0,z0,o1,z1,n=5,m=0,conv=True):
    """兩點之間的圓弧倒角"""
    L=[]
    for i in range(1,n+1):
        t=math.pi/2*i/n; a,b=(1-math.cos(t),math.sin(t)) if conv else (math.sin(t),1-math.cos(t)); L.append((o0+(o1-o0)*a,z0+(z1-z0)*b,m))
    return L
def tile(w=.93,h=.93,r=.17,z0=-.42,z1=.24,bv=.13,mats=None,dish=0,rec=None):
    """圓角方塊。dish：中間微凹；rec＝(框寬,深度,材質)：內凹面"""
    pr=[(.06,z0),(0,z0+.06,0),(0,z1-bv,0)]+arc(0,z1-bv,bv,z1,6)
    if rec: a,d,mi=rec; pr+=[(a,z1,0)]+arc(a,z1,a+.035,z1-d,4,mi,False)
    o=loft(rr(w,h,r),pr,mats)
    return o
def lathe(pr,mats,n=72,ax='y',at=(0,0,0)):
    """車床造型：pr＝[(半徑,高度,材質)]"""
    me=bpy.data.meshes.new('l'); bm=bmesh.new(); L=[]
    for r,z,*_ in pr:
        L.append([bm.verts.new((max(r,1e-4)*math.cos(2*math.pi*i/n),)+((z,-max(r,1e-4)*math.sin(2*math.pi*i/n)) if ax=='y' else (max(r,1e-4)*math.sin(2*math.pi*i/n),z))) for i in range(n)])
    for k in range(1,len(L)):
        for i in range(n): q=bm.faces.new((L[k-1][i],L[k-1][(i+1)%n],L[k][(i+1)%n],L[k][i])); q.material_index=pr[k][2] if len(pr[k])>2 else 0
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-3); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=_link(me,mats); o.location=at; md=o.modifiers.new('e','EDGE_SPLIT'); md.split_angle=R(50); return o
def ball(r,m,at=(0,0,0),s=(1,1,1)): return kit.ball(at,r,m,s)
def ico(r,m,at=(0,0,0),s=(1,1,1),sub=5,d=0,ds=1,seed=0,rg=.8,sm=True):
    """石頭、泥土、雪：球面加起伏"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=(0,0,0)); o=bpy.context.object
    if d:
        for v in o.data.vertices: v.co+=v.co.normalized()*d*noise.fractal(v.co/ds+Vector((seed*7.3,seed*3.1,seed)),rg,2,5)
    o.scale=s; o.location=at
    if sm:
        for p in o.data.polygons: p.use_smooth=True
    o.data.materials.append(m); return o
def rough(o,d,ds,seed=0,rg=.8,sub=0):
    """把現成造型的表面弄得凹凸（石磚、木頭）"""
    bpy.context.view_layer.objects.active=o
    for x in bpy.data.objects: x.select_set(x==o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    md=o.modifiers.new('r','REMESH'); md.mode='VOXEL'; md.voxel_size=sub or .03; bpy.ops.object.modifier_apply(modifier='r'); o.data.update(); N=[v.normal.copy() for v in o.data.vertices]
    for v,k in zip(o.data.vertices,N): v.co+=k*d*noise.fractal(v.co/ds+Vector((seed*7.3,seed*3.1,seed)),rg,2,5)
    for p in o.data.polygons: p.use_smooth=True
    return o
def prism(P,z0,z1,bv,m,holes=(),rs=3,smooth=False):
    """平面圖形（點列）拉出厚度、倒圓角"""
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'
    for L in (P,*holes):
        s=c.splines.new('BEZIER' if smooth else 'POLY')
        if smooth:
            s.bezier_points.add(len(L)-1)
            for q,p in zip(s.bezier_points,L): q.co=(*p,0); q.handle_left_type=q.handle_right_type='AUTO'
        else:
            s.points.add(len(L)-1)
            for q,p in zip(s.points,L): q.co=(*p,0,1)
        s.use_cyclic_u=True
    c.extrude=max(0,(z1-z0)/2-bv); c.bevel_depth=bv; c.offset=-bv; c.bevel_resolution=rs; o=bpy.data.objects.new('p',c); bpy.context.scene.collection.objects.link(o); o.location=(0,0,(z0+z1)/2); c.materials.append(m); return o
def tube(P,r,m,cyc=False,rs=None,smooth=True):
    """沿著點列的圓管；rs：每點粗細倍數"""
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('NURBS' if smooth and len(P)>2 else 'POLY'); s.points.add(len(P)-1)
    for i,(q,p) in enumerate(zip(s.points,P)): q.co=(*p,1); q.radius=rs[i] if rs else 1
    s.use_cyclic_u=cyc
    if s.type=='NURBS': s.order_u=3; s.use_endpoint_u=not cyc; s.resolution_u=8
    o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def ring(R_,r,m,at=(0,0,0),rot=(0,0,0)): return kit.torus(at,R_,r,m,rot)
def box(c,s,m,bev=.03,rot=(0,0,0)): return kit.box(c,s,m,bev,rot)
def cyl(c,r,h,m,rot=(0,0,0),bev=.02): return kit.cyl(c,r,h,m,rot,bev)
def star(r=.9,q=.5,k=5,a=90): return [((r if i%2==0 else r*q)*math.cos(R(a+180*i/k)),(r if i%2==0 else r*q)*math.sin(R(a+180*i/k))) for i in range(k*2)]
def obj(a,size,at=(0,0,0),rot=(0,0,0),by=None,only=None,up='y',fit=None,tint=None):
    """放 Poly Haven 模型。up='y' 站起來（模型原本 z 朝上）。fit：中心對齊而不是底部對齊"""
    P,lo,hi=_imp(a)
    if only is not None: P=[P[i] for i in only]; L=[m@v.co for d,m in P for v in d.vertices]; lo=Vector([min(v[i] for v in L) for i in range(3)]); hi=Vector([max(v[i] for v in L) for i in range(3)])
    D=hi-lo; k=size/({'z':D.z,'x':D.x,'y':D.y}[by] if by else max(D)); mid=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,(lo.z+hi.z)/2 if fit else lo.z))
    B=Matrix.Rotation(R(-90),4,'X') if up=='y' else Matrix.Identity(4); RT=Matrix.Rotation(R(rot[2]),4,'Z')@Matrix.Rotation(R(rot[1]),4,'Y')@Matrix.Rotation(R(rot[0]),4,'X'); M=Matrix.Translation(Vector(at))@RT@B@Matrix.Scale(k,4)@Matrix.Translation(-mid); r=[]
    for d,m in P: o=bpy.data.objects.new(a,d); bpy.context.scene.collection.objects.link(o); o.matrix_world=M@m; r.append(o)
    if PASS=='D':
        for o in r:
            for i in range(len(o.data.materials)): o.data.materials[i]=_black(None)
    return r
