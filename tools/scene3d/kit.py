import bpy,math,os,sys,random
from mathutils import Vector,Matrix
import fetch
R=math.radians
def reset(sm=48,w=800,h=1800):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; c=s.cycles; c.samples=sm; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=5; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=5; c.caustics_reflective=c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.threads_mode='AUTO'; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; return s
def amb(col=(.5,.6,.8),st=.4,hd=None,rot=0):
    n=bpy.context.scene.world.node_tree; b=n.nodes.get('Background') or n.nodes.new('ShaderNodeBackground')
    o=n.nodes.get('World Output') or n.nodes.new('ShaderNodeOutputWorld'); n.links.new(b.outputs[0],o.inputs[0]); b.inputs[1].default_value=st
    if hd:
        e=n.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(fetch.hdri(hd)); m=n.nodes.new('ShaderNodeMapping'); t=n.nodes.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value[2]=R(rot)
        n.links.new(t.outputs['Generated'],m.inputs[0]); n.links.new(m.outputs[0],e.inputs[0]); n.links.new(e.outputs[0],b.inputs[0])
    else: b.inputs[0].default_value=(*col,1)
def sun(d=(-.49,.61,.62),col=(1,.9,.75),st=4,soft=3):
    l=bpy.data.lights.new('s','SUN'); l.energy=st; l.color=col; l.angle=R(soft); o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o)
    o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); return o
def spot(p,to,col=(1,.8,.5),st=300,size=.5,ang=60,blend=.7):
    l=bpy.data.lights.new('p','SPOT'); l.energy=st; l.color=col; l.shadow_soft_size=size; l.spot_size=R(ang); l.spot_blend=blend; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o)
    o.location=p; o.rotation_euler=(Vector(p)-Vector(to)).to_track_quat('Z','Y').to_euler(); return o
def pt(p,col=(1,.6,.25),st=30,size=.1):
    l=bpy.data.lights.new('p','POINT'); l.energy=st; l.color=col; l.shadow_soft_size=size; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=p; return o
def area(p,to,col=(1,1,1),st=100,sx=2,sy=2):
    l=bpy.data.lights.new('p','AREA'); l.energy=st; l.color=col; l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o)
    o.location=p; o.rotation_euler=(Vector(p)-Vector(to)).to_track_quat('Z','Y').to_euler(); return o
def mat(t,sc=1,rot=0,tint=None,gain=1,rough=None,metal=0,bump=1,coat=0,sat=1,res='2k'):
    """t：Poly Haven 材質代號，sc：一張貼圖鋪幾單位；用世界座標鋪（uv 由 pl/box 給）"""
    m=bpy.data.materials.new(t or 'c'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if t:
        f=fetch.tex(t,res); tc=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/sc,)*3; mp.inputs['Rotation'].default_value[2]=R(rot); n.links.new(tc.outputs['UV'],mp.inputs[0])
        def im(k,cs):
            i=n.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f[k],check_existing=True); i.image.colorspace_settings.name=cs; n.links.new(mp.outputs[0],i.inputs[0]); return i
        h=n.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=gain; n.links.new(im('d','sRGB').outputs[0],h.inputs['Color']); o=h.outputs[0]
        if tint:
            x=n.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; n.links.new(o,x.inputs[6]); x.inputs[7].default_value=(*tint,1); o=x.outputs[2]
        n.links.new(o,b.inputs['Base Color'])
        if 'n' in f: q=n.nodes.new('ShaderNodeNormalMap'); q.inputs[0].default_value=bump; n.links.new(im('n','Non-Color').outputs[0],q.inputs[1]); n.links.new(q.outputs[0],b.inputs['Normal'])
        if 'r' in f and rough is None: n.links.new(im('r','Non-Color').outputs[0],b.inputs['Roughness'])
        elif rough is not None: b.inputs['Roughness'].default_value=rough
    else: b.inputs['Base Color'].default_value=(*(tint or (.5,.5,.5)),1); b.inputs['Roughness'].default_value=.5 if rough is None else rough
    return m
def glow(col,st):
    m=bpy.data.materials.new('g'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=st; b.inputs['Base Color'].default_value=(*col,1); return m
def glass(col=(1,1,1),ro=.02,ior=1.45):
    m=bpy.data.materials.new('gl'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value=1; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ro; b.inputs['IOR'].default_value=ior; return m
def box(c,s,m,bev=.02,rot=(0,0,0),uvo=(0,0)):
    """長方體，uv 依世界尺寸（每面各自投影）"""
    bpy.ops.mesh.primitive_cube_add(size=1,location=c); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='NONE'; bpy.ops.object.modifier_apply(modifier='b')
    uv=o.data.uv_layers[0].data
    for p in o.data.polygons:
        a=[abs(v) for v in p.normal]; k=a.index(max(a))
        for li in p.loop_indices:
            v=o.data.vertices[o.data.loops[li].vertex_index].co; q=((v.y,v.z),(v.x,v.z),(v.x,v.y))[k]; uv[li].uv=(q[0]+uvo[0],q[1]+uvo[1])
        p.use_smooth=bool(bev)
    o.rotation_euler=[R(a) for a in rot]; o.data.materials.append(m); return o
def plane(w,h,m,c=(0,0,0),rot=(0,0,0),uvo=(0,0),sub=0,disp=0,ds=1,seed=0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=c); o=bpy.context.object; o.scale=(w,h,1); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if sub:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=sub); bpy.ops.object.mode_set(mode='OBJECT')
    for l in o.data.loops: v=o.data.vertices[l.vertex_index].co; o.data.uv_layers[0].data[l.index].uv=(v.x+uvo[0],v.y+uvo[1])
    if disp:
        from mathutils import noise
        for v in o.data.vertices: v.co.z+=disp*noise.fractal(Vector((v.co.x/ds+seed,v.co.y/ds,seed*1.7)),.8,2.,4)
        for p in o.data.polygons: p.use_smooth=True
    o.rotation_euler=[R(a) for a in rot]; o.data.materials.append(m); return o
def cyl(c,r,h,m,rot=(0,0,0),bev=.02,v=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=c,vertices=v); o=bpy.context.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'
    for p in o.data.polygons: p.use_smooth=True
    for l in o.data.loops: q=o.data.vertices[l.vertex_index].co; o.data.uv_layers[0].data[l.index].uv=(q.x+q.y*.3,q.z if abs(o.data.polygons[0].normal.z)<.5 else q.y)
    o.rotation_euler=[R(a) for a in rot]; o.data.materials.append(m); return o
def ball(c,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=c,segments=40,ring_count=24); o=bpy.context.object; o.scale=s
    for p in o.data.polygons: p.use_smooth=True
    o.data.materials.append(m); return o
def torus(c,r,q,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=q,location=c,major_segments=72,minor_segments=18); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    o.rotation_euler=[R(a) for a in rot]; o.data.materials.append(m); return o
CA={}
def _imp(a):
    if a in CA: return CA[a]
    b0=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=fetch.model(a)); ob=[o for o in bpy.data.objects if o not in b0]; bpy.context.view_layer.update()
    ms=[o for o in ob if o.type=='MESH']; L=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box]; lo=Vector([min(v[i] for v in L) for i in range(3)]); hi=Vector([max(v[i] for v in L) for i in range(3)])
    P=[(o.data,o.matrix_world.copy()) for o in ms]
    for o in ob: bpy.data.objects.remove(o)
    CA[a]=(P,lo,hi); return CA[a]
def obj(a,p,size=1,rot=(0,0,0),by=None,only=None):
    """放一個 Poly Haven 模型。size：最長邊（by='z' 就是高）；底部貼在 p。only：只要第幾個零件"""
    P,lo,hi=_imp(a)
    if only is not None:
        P=[P[i] for i in only]; L=[m@v.co for d,m in P for v in d.vertices]; lo=Vector([min(v[i] for v in L) for i in range(3)]); hi=Vector([max(v[i] for v in L) for i in range(3)])
    D=hi-lo; k=size/(D.z if by=='z' else max(D)); mid=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)); RT=Matrix.Rotation(R(rot[2]),4,'Z')@Matrix.Rotation(R(rot[1]),4,'Y')@Matrix.Rotation(R(rot[0]),4,'X')
    M0=RT@Matrix.Scale(k,4)@Matrix.Translation(-mid); zmin=min((M0@Vector((x,y,z))).z for x in(lo.x,hi.x) for y in(lo.y,hi.y) for z in(lo.z,hi.z)) if rot[0] or rot[1] else 0
    M=Matrix.Translation(Vector(p)-Vector((0,0,zmin)))@M0; r=[]
    for d,m in P: o=bpy.data.objects.new(a,d); bpy.context.collection.objects.link(o); o.matrix_world=M@m; r.append(o)
    return r
def window(x=0,y=0,z=6,w=2.2,h=3,nx=2,ny=3,bar=.14,rot=0,d=(-.49,.61,.62)):
    """窗框遮光板：陽光穿過它，在桌面留下窗格光影。中心是光落在桌面的位置"""
    m=mat(None,tint=(0,0,0)); D=Vector(d); c=Vector((x,y,0))+D*(z/D.z); S=30; RT=Matrix.Rotation(R(rot),4,'Z')
    def bx(cx,cy,sx,sy): o=box(c+RT@Vector((cx,cy,0)),(sx,sy,.02),m,0); o.rotation_euler[2]=R(rot); o.visible_camera=False; o.visible_glossy=False
    bx(-w/2-S/2,0,S,S*2); bx(w/2+S/2,0,S,S*2); bx(0,h/2+S/2,w,S); bx(0,-h/2-S/2,w,S)
    for i in range(1,nx): bx(-w/2+w*i/nx,0,bar,h)
    for i in range(1,ny): bx(0,-h/2+h*i/ny,w,bar)
def leaves(x,y,n=60,sp=2.5,z=5,s=.5,seed=1,d=(-.49,.61,.62)):
    """樹葉影子"""
    q=random.Random(seed); m=mat(None,tint=(0,0,0)); D=Vector(d); c=Vector((x,y,0))+D*(z/D.z)
    for i in range(n):
        bpy.ops.mesh.primitive_circle_add(radius=1,vertices=12,fill_type='NGON',location=c+Vector((q.gauss(0,sp),q.gauss(0,sp),q.uniform(-.6,.6)))); o=bpy.context.object; o.scale=(s*.34,s,1); o.rotation_euler=(q.uniform(-.6,.6),q.uniform(-.6,.6),q.uniform(0,6.3)); o.data.materials.append(m); o.visible_camera=False; o.visible_glossy=False
def camtop(h=9,f=22):
    """正上方鏡頭：畫面寬 4 單位、高 h 單位（一單位＝遊戲裡 100 點）"""
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; c.sensor_fit='VERTICAL'; c.sensor_height=24; c.lens=24*f/h; o.location=(0,0,f); return o
def cam(p,to,fov=45):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; c.sensor_fit='VERTICAL'; c.angle=R(fov); o.location=p; o.rotation_euler=(Vector(p)-Vector(to)).to_track_quat('Z','Y').to_euler(); return o
def out(name,exp=0,alpha=False,q=80):
    s=bpy.context.scene; s.view_settings.exposure=exp; s.render.film_transparent=alpha; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; p='/tmp/bl/o/'+name+'.png'; s.render.filepath=p; bpy.ops.render.render(write_still=True)
    from PIL import Image
    Image.open(p).save('/tmp/bl/o/'+name+'.webp',quality=q,method=6); print('OK',name,os.path.getsize('/tmp/bl/o/'+name+'.webp')//1024,'KB',flush=True)
