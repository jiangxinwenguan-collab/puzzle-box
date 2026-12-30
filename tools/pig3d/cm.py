import bpy, math, sys, os, random
from mathutils import Vector, Matrix, Euler
C=bpy.context; D=bpy.data; pi=math.pi
def hexc(h,a=1):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v)+(a,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global C,D; C=bpy.context; D=bpy.data
    s=C.scene; s.render.engine='CYCLES'; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.max_bounces=4; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.05; s.cycles.transparent_max_bounces=8; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def world(col,st):
    b=C.scene.world.node_tree.nodes.get('Background') or C.scene.world.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=hexc(col); b.inputs[1].default_value=st
def link(o):
    C.scene.collection.objects.link(o); return o
def cam(cx,cz,w,h,tilt=6,dist=30,dof=None,px=100,yaw=0,cy=0):
    c=D.cameras.new('c'); o=link(D.objects.new('c',c)); c.type='ORTHO'; c.ortho_scale=max(w,h); c.clip_end=200
    t=math.radians(tilt); d=Vector((0,-math.cos(t),math.sin(t)))*dist
    o.location=Vector((cx,cy,cz))+d; o.rotation_euler=(pi/2-t,0,0)
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dist+dof[0]; c.dof.aperture_fstop=dof[1]
    s=C.scene; s.camera=o; s.render.resolution_x=round(w*px); s.render.resolution_y=round(h*px); return o
def area(loc,to,size,power,col='#ffffff',shape=None):
    l=D.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=hexc(col)[:3]; o=link(D.objects.new('a',l)); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def sun(rot,power,angle=8,col='#ffffff'):
    l=D.lights.new('s','SUN'); l.energy=power; l.angle=math.radians(angle); l.color=hexc(col)[:3]; o=link(D.objects.new('s',l)); o.rotation_euler=[math.radians(r) for r in rot]; return o
def point(loc,power,col,r=.2):
    l=D.lights.new('p','POINT'); l.energy=power; l.color=hexc(col)[:3]; l.shadow_soft_size=r; o=link(D.objects.new('p',l)); o.location=loc; return o
def render(path,spp=64,transp=True):
    s=C.scene; s.cycles.samples=spp; s.render.film_transparent=transp; s.render.filepath=path; bpy.ops.render.render(write_still=True)
# ---- 材質 ----
class M:
    def __init__(s,name,col='#ffffff',rough=.5,metal=0,sss=0,ssc=None,coat=0,emit=0,trans=0,ior=1.45,alpha=1,sheen=0):
        s.m=D.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.l=s.t.links
        s.b=next((q for q in s.n if q.type=='BSDF_PRINCIPLED'),None)
        if not s.b:
            s.b=s.n.new('ShaderNodeBsdfPrincipled'); o=s.n.new('ShaderNodeOutputMaterial'); s.l.new(s.b.outputs[0],o.inputs[0])
        i=s.b.inputs; i['Base Color'].default_value=hexc(col); i['Roughness'].default_value=rough; i['Metallic'].default_value=metal
        if sss: i['Subsurface Weight'].default_value=sss; i['Subsurface Radius'].default_value=(1,.35,.25); i['Subsurface Scale'].default_value=ssc or .12
        if coat: i['Coat Weight'].default_value=coat; i['Coat Roughness'].default_value=.12
        if emit: i['Emission Color'].default_value=hexc(col); i['Emission Strength'].default_value=emit
        if trans: i['Transmission Weight'].default_value=trans; i['IOR'].default_value=ior
        if sheen: i['Sheen Weight'].default_value=sheen
        i['Alpha'].default_value=alpha; s.c=None
    def tc(s,sc=(1,1,1),kind='Object',rnd=False):
        t=s.n.new('ShaderNodeTexCoord'); m=s.n.new('ShaderNodeMapping'); m.inputs['Scale'].default_value=sc; s.l.new(t.outputs[kind],m.inputs[0])
        if rnd:
            oi=s.n.new('ShaderNodeObjectInfo'); mu=s.n.new('ShaderNodeVectorMath'); mu.operation='SCALE'; mu.inputs[0].default_value=(37,91,53); s.l.new(oi.outputs['Random'],mu.inputs['Scale']); s.l.new(mu.outputs[0],m.inputs[1])
        return m.outputs[0]
    def noise(s,scale=5,det=4,rough=.55,sc=(1,1,1),dist=0,rnd=False,kind='Object'):
        n=s.n.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=rough; n.inputs['Distortion'].default_value=dist; s.l.new(s.tc(sc,kind,rnd),n.inputs['Vector']); return n.outputs[0]
    def ramp(s,f,*stops):
        r=s.n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
        for i,(p,c) in enumerate(stops):
            q=e[i] if i<2 else e.new(p); q.position=p; q.color=hexc(c)
        s.l.new(f,r.inputs[0]); return r.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        m=s.n.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type=mode
        F=m.inputs[0]; A=m.inputs[6]; B=m.inputs[7]
        for sock,v in((F,f),(A,a),(B,b)):
            if isinstance(v,str): sock.default_value=hexc(v)
            elif isinstance(v,(int,float)): sock.default_value=v
            else: s.l.new(v,sock)
        return m.outputs[2]
    def math(s,op,a,b=0,c=None):
        m=s.n.new('ShaderNodeMath'); m.operation=op
        for i,v in enumerate((a,b)+((c,) if c is not None else ())):
            if isinstance(v,(int,float)): m.inputs[i].default_value=v
            else: s.l.new(v,m.inputs[i])
        return m.outputs[0]
    def spot(s,p,r,soft=.6,sc=(1,1,1)):
        """物件座標 p 附近 r 內為 1，外面 0"""
        t=s.n.new('ShaderNodeTexCoord'); v=s.n.new('ShaderNodeVectorMath'); v.operation='SUBTRACT'; v.inputs[1].default_value=p; s.l.new(t.outputs['Object'],v.inputs[0])
        k=s.n.new('ShaderNodeVectorMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=sc; s.l.new(v.outputs[0],k.inputs[0])
        l=s.n.new('ShaderNodeVectorMath'); l.operation='LENGTH'; s.l.new(k.outputs[0],l.inputs[0])
        m=s.n.new('ShaderNodeMapRange'); m.interpolation_type='SMOOTHSTEP'; m.inputs[1].default_value=r; m.inputs[2].default_value=r*soft; s.l.new(l.outputs['Value'],m.inputs[0]); return m.outputs[0]
    def axis(s,ax,kind='Object'):
        t=s.n.new('ShaderNodeTexCoord'); x=s.n.new('ShaderNodeSeparateXYZ'); s.l.new(t.outputs[kind],x.inputs[0]); return x.outputs['XYZ'.index(ax)]
    def col(s,sock): s.l.new(sock,s.b.inputs['Base Color']); return s
    def rou(s,sock): s.l.new(sock,s.b.inputs['Roughness']); return s
    def bump(s,sock,st=.2,dist=.02):
        b=s.n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=dist; s.l.new(sock,b.inputs['Height'])
        if s.b.inputs['Normal'].is_linked: s.l.new(s.b.inputs['Normal'].links[0].from_socket,b.inputs['Normal'])
        s.l.new(b.outputs[0],s.b.inputs['Normal']); return s
def wood(name,a='#b9793c',b='#e0a862',c='#7a4618',ax='X',rough=.5,sc=1,coat=.15):
    m=M(name,rough=rough,coat=coat); st={'X':(.25*sc,3*sc,3*sc),'Z':(3*sc,3*sc,.25*sc),'Y':(3*sc,.25*sc,3*sc)}[ax]
    g=m.noise(1.6,6,.6,st,1.2,rnd=True); f=m.noise(9,8,.7,st,.3,rnd=True)
    q=m.ramp(g,(.3,c),(.48,a),(.68,b)); q=m.mix(m.ramp(f,(.35,'#000000'),(.62,'#ffffff')),m.mix(.45,q,c),q)
    m.col(q).bump(f,.25,.02); return m
def metal(name,col='#c8ccd4',rough=.28,brush='X'):
    m=M(name,col,rough,1); st={'X':(.3,30,30),'Z':(30,30,.3),'0':(6,6,6)}[brush]
    f=m.noise(6,4,.6,st); m.rou(m.math('MULTIPLY_ADD',f,.28,rough-.1)); m.bump(f,.06,.01); return m
HOLD=None
def holdout():
    m=D.materials.new('hold'); m.use_nodes=True; m.node_tree.nodes.clear(); h=m.node_tree.nodes.new('ShaderNodeHoldout'); o=m.node_tree.nodes.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(h.outputs[0],o.inputs[0]); return m
# ---- 造型 ----
def setm(o,m,smooth=True):
    if m is not None: o.data.materials.clear(); o.data.materials.append(m.m if isinstance(m,M) else m)
    if smooth and hasattr(o.data,'polygons'):
        for p in o.data.polygons: p.use_smooth=True
    return o
def sub(o,n=2):
    q=o.modifiers.new('s','SUBSURF'); q.levels=n; q.render_levels=n; return o
def sph(p,r,m,rot=(0,0,0),seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=p,rotation=[math.radians(a) for a in rot]); o=C.object
    o.scale=(r,r,r) if isinstance(r,(int,float)) else r; return setm(o,m)
def box(p,s,m,bev=.05,rot=(0,0,0),seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=[math.radians(a) for a in rot]); o=C.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(s)*.49); b.segments=seg
    setm(o,m); w=o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def cyl(p,r,h,m,rot=(0,0,0),bev=.03,seg=64,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=seg,radius=r,depth=h,location=p,rotation=[math.radians(a) for a in rot])
    else: bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r2,depth=h,location=p,rotation=[math.radians(a) for a in rot])
    o=C.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    setm(o,m); o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def tor(p,R,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=20,location=p,rotation=[math.radians(a) for a in rot]); return setm(C.object,m)
def mesh(v,f,m,smooth=True):
    me=D.meshes.new('m'); me.from_pydata(v,[],f); me.update(); return setm(link(D.objects.new('m',me)),m,smooth)
def lathe(prof,m,p=(0,0,0),seg=64,rot=(0,0,0),subd=0,sc=(1,1,1)):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*pi*i/seg
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for j in range(n-1): a=i*n+j; b=((i+1)%seg)*n+j; f.append((a,b,b+1,a+1))
    o=mesh(v,f,m); o.location=p; o.rotation_euler=[math.radians(a) for a in rot]; o.scale=sc
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    if subd: sub(o,subd)
    return o
def tube(pts,r,m,cyc=False,rad=None,kind='NURBS',res=16):
    c=D.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True; c.resolution_u=res
    s=c.splines.new('NURBS' if kind=='NURBS' else 'POLY'); s.points.add(len(pts)-1)
    for i,q in enumerate(pts): s.points[i].co=(*q,1); s.points[i].radius=rad[i] if rad else 1
    if kind=='NURBS': s.order_u=min(4,len(pts)); s.use_endpoint_u=not cyc
    s.use_cyclic_u=cyc; o=link(D.objects.new('t',c)); o.data.materials.append(m.m if isinstance(m,M) else m); return o
def extr(poly,th,m,bev=.03,y=0,subd=0,rot=None,loc=(0,0,0)):
    """x,z 平面的外形往 y 方向長厚度"""
    c=D.curves.new('e','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(.001,th/2-bev); c.bevel_depth=bev; c.bevel_resolution=4; c.offset=-bev
    s=c.splines.new('POLY'); s.points.add(len(poly)-1)
    for i,(x,z) in enumerate(poly): s.points[i].co=(x,z,0,1)
    s.use_cyclic_u=True; o=link(D.objects.new('e',c)); o.rotation_euler=(pi/2,0,0) if rot is None else rot; o.location=(loc[0],loc[1]+y,loc[2]); o.data.materials.append(m.m if isinstance(m,M) else m); return o
def bez(*segs,n=14):
    """[(p0,c1,c2,p1),...] 變成點列"""
    P=[]
    for a,b,c,d in segs:
        for i in range(n):
            t=i/n; u=1-t; P.append(tuple(u**3*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k] for k in range(len(a))))
    return P
def parent(objs,loc=(0,0,0),rot=(0,0,0),sc=1):
    e=link(D.objects.new('e',None))
    for o in objs: o.parent=e
    e.location=loc; e.rotation_euler=[math.radians(a) for a in rot]; e.scale=(sc,)*3 if isinstance(sc,(int,float)) else sc; return e
def studio(tilt=6):
    world('#f0e6ea',.75); area((-3.2,-4,5.5),(0,0,.4),3,330,'#fff1dc'); area((4,-3,2),(0,0,.4),3,70,'#cfe0ff'); area((1.5,4,4),(0,0,.6),2.5,220,'#ffe2ee')
def envw(st=1.0,cols=('#5a5668','#e8dcd8','#ffffff')):
    """有明有暗的攝影棚環境，金屬才有反光"""
    t=C.scene.world.node_tree; n=t.nodes; l=t.links; b=n.get('Background') or n.new('ShaderNodeBackground'); o=next((q for q in n if q.type=='OUTPUT_WORLD'),None) or n.new('ShaderNodeOutputWorld'); l.new(b.outputs[0],o.inputs[0])
    tc=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'],s.inputs[0])
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; 
    for i,(p,c) in enumerate(((.0,'#3a3444'),(.42,'#8f8894'),(.50,'#f4ecec'),(.60,'#a8a4b4'),(.78,'#ffffff'),(1,'#c8d4ea'))):
        q=e[i] if i<2 else e.new(p); q.position=p; q.color=hexc(c)
    m=n.new('ShaderNodeMath'); m.operation='MULTIPLY_ADD'; m.inputs[1].default_value=.5; m.inputs[2].default_value=.5; l.new(s.outputs[2],m.inputs[0]); w=n.new('ShaderNodeMath'); w.operation='SINE'; k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=7; l.new(s.outputs[0],k.inputs[0]); l.new(k.outputs[0],w.inputs[0]); a=n.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.07; l.new(w.outputs[0],a.inputs[0]); l.new(m.outputs[0],a.inputs[2]); l.new(a.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs[0]); b.inputs[1].default_value=st
def studio(tilt=6):
    envw(.95); area((-3.2,-4,5.5),(0,0,.4),3,300,'#fff1dc'); area((4,-3,2),(0,0,.4),3,70,'#cfe0ff'); area((1.5,4,4),(0,0,.6),2.5,220,'#ffe2ee')
