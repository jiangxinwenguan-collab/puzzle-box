"""立體遊戲佈景、平面遊戲物件共用的 Blender 小工具：材質、拼零件、載入 Poly Haven 模型、正交取景算圖、烘貼圖。
用法都是 python3 x.py（pip install bpy pillow numpy；素材自動下載到 /tmp/bl/a，見 ../scene3d/fetch.py）"""
import bpy,bmesh,math,os,sys,random
import numpy as np
from mathutils import Vector as V,Matrix,noise
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../scene3d'))
import fetch
TAU=math.tau;R=math.radians
def rgb(h):
    h=h.lstrip('#');h=h if len(h)>3 else ''.join(c*2 for c in h);f=lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))
def reset(sm=40,w=320,h=320,world='studio',rot=0,st=.55,bounce=5):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;MT.clear();s.render.engine='CYCLES';c=s.cycles;c.samples=sm;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=bounce;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=5;c.transparent_max_bounces=24;c.caustics_reflective=c.caustics_refractive=False
    s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Punchy';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;n=wd.node_tree;b=n.nodes['Background'];b.inputs[1].default_value=st
    hd={'studio':'brown_photostudio_02','day':'kloofendal_48d_partly_cloudy_puresky'}.get(world,world)
    e=n.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(fetch.hdri(hd));m=n.nodes.new('ShaderNodeMapping');t=n.nodes.new('ShaderNodeTexCoord');m.inputs['Rotation'].default_value[2]=R(rot);n.links.new(t.outputs['Generated'],m.inputs[0]);n.links.new(m.outputs[0],e.inputs[0]);n.links.new(e.outputs[0],b.inputs[0]);return s
def sun(d=(-.55,-.60,.75),col=(1,.94,.84),st=3.4,soft=6):
    l=bpy.data.lights.new('s','SUN');l.energy=st;l.color=col;l.angle=R(soft);o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.rotation_euler=V(d).to_track_quat('Z','Y').to_euler();return o
MT={}
def mat(c='#888888',ro=.5,me=0,tex=None,sc=1,bump=1,coat=0,ss=0,em=0,tr=0,noise_=0,nsc=6,dirt=0,sheen=0,sat=1,mix=0,key=None,bevel=0):
    """c 顏色；tex Poly Haven 材質（盒狀投影，sc＝一張鋪幾公尺）；mix＝貼圖保留多少自己的顏色（0＝只取深淺再染成 c，1＝原色）；dirt 凹處變髒；noise_ 顏色深淺不均"""
    k=key or (c,ro,me,tex,sc,bump,coat,ss,em,tr,noise_,nsc,dirt,sheen,sat,mix,bevel)
    if k in MT:return MT[k]
    m=bpy.data.materials.new('m');MT[k]=m;m.use_nodes=True;n=m.node_tree;L=n.links.new;b=n.nodes['Principled BSDF'];I=b.inputs;C=(*rgb(c),1);I['Base Color'].default_value=C;I['Roughness'].default_value=ro;I['Metallic'].default_value=me;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08
    if ss:I['Subsurface Weight'].default_value=ss;I['Subsurface Radius'].default_value=(.12,.05,.03);I['Subsurface Scale'].default_value=.6
    if sheen:I['Sheen Weight'].default_value=sheen
    if em:I['Emission Color'].default_value=C;I['Emission Strength'].default_value=em
    if tr:I['Transmission Weight'].default_value=tr;I['IOR'].default_value=1.45
    nd=lambda t:n.nodes.new('ShaderNode'+t);col=None
    def mx(a,b_,f,bt='MULTIPLY'):
        x=nd('Mix');x.data_type='RGBA';x.blend_type=bt
        for i,v in((0,f),(6,a),(7,b_)):
            if hasattr(v,'links'):L(v,x.inputs[i])
            else:x.inputs[i].default_value=v
        return x.outputs[2]
    nrm=None
    if bevel:q=nd('Bevel');q.inputs[0].default_value=bevel;q.samples=6;nrm=q.outputs[0]
    if tex:
        f=fetch.tex(tex,'1k');tc=nd('TexCoord');mp=nd('Mapping');mp.inputs['Scale'].default_value=(1/sc,)*3;L(tc.outputs['Object'],mp.inputs[0])
        def im(k_,cs):
            i=nd('TexImage');i.image=bpy.data.images.load(f[k_],check_existing=True);i.image.colorspace_settings.name=cs;i.projection='BOX';i.projection_blend=.25;L(mp.outputs[0],i.inputs[0]);return i
        d=im('d','sRGB');a=np.empty(4*d.image.size[0]*d.image.size[1],np.float32);d.image.pixels.foreach_get(a);lm=float((a.reshape(-1,4)[:,:3]@[.3,.59,.11]).mean());lm=lm if lm<=0 else (lm/12.92 if lm<.04 else ((lm+.055)/1.055)**2.4)
        bw=nd('RGBToBW');L(d.outputs[0],bw.inputs[0]);mr=nd('Math');mr.operation='MULTIPLY';mr.inputs[1].default_value=1/max(lm,.02);L(bw.outputs[0],mr.inputs[0]);cb=nd('CombineColor');[L(mr.outputs[0],cb.inputs[i]) for i in range(3)]
        tint=mx(cb.outputs[0],C,1.);col=mx(tint,d.outputs[0],mix,'MIX') if mix else tint
        if sat!=1:h=nd('HueSaturation');h.inputs['Saturation'].default_value=sat;L(col,h.inputs['Color']);col=h.outputs[0]
        if 'n' in f and bump:
            bp=nd('Bump');bp.inputs['Strength'].default_value=min(1,.55*bump);bp.inputs['Distance'].default_value=.05*sc*bump;L(bw.outputs[0],bp.inputs['Height'])
            if nrm:L(nrm,bp.inputs['Normal'])
            nrm=bp.outputs[0]
        if 'r' in f and ro is None:L(im('r','Non-Color').outputs[0],I['Roughness'])
    if noise_:
        z=nd('TexNoise');z.inputs['Scale'].default_value=nsc;z.inputs['Detail'].default_value=5;tc=nd('TexCoord');L(tc.outputs['Object'],z.inputs['Vector']);r=nd('MapRange');r.inputs[3].default_value=1-noise_;r.inputs[4].default_value=1+noise_*.6;r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;L(z.outputs[0],r.inputs[0]);cb=nd('CombineColor');[L(r.outputs[0],cb.inputs[i]) for i in range(3)];col=mx(col or C,cb.outputs[0],1.)
    if dirt:
        a=nd('AmbientOcclusion');a.inputs['Distance'].default_value=.35;a.samples=6;r=nd('MapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.95;r.inputs[3].default_value=1-dirt;L(a.outputs['AO'],r.inputs[0]);cb=nd('CombineColor');[L(r.outputs[0],cb.inputs[i]) for i in range(3)];col=mx(col or C,cb.outputs[0],1.)
    if col:
        L(col,I['Base Color'])
        if em:L(col,I['Emission Color'])
    if nrm:L(nrm,I['Normal'])
    return m
def link(me,m,smooth=True,name='o'):
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def xf(o,c=(0,0,0),rot=(0,0,0),s=None):
    o.location=c;o.rotation_euler=[R(a) for a in rot]
    if s is not None:o.scale=s if hasattr(s,'__len__') else (s,)*3
    return o
def bev(o,w,seg=3,sub=0,ang=30):
    if w:b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=R(ang);b.harden_normals=False
    if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def box(c,s,m,b=.02,rot=(0,0,0),top=(1,1),sub=0):
    """長方體：c 中心、s 長寬高、top 頂面縮放"""
    me=bpy.data.meshes.new('b');x,y,z=[q/2 for q in s];tx,ty=top
    me.from_pydata([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*tx,-y*ty,z),(x*tx,-y*ty,z),(x*tx,y*ty,z),(-x*tx,y*ty,z)],[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);return bev(xf(link(me,m),c,rot),min(b,min(s)*.48),3,sub)
def lathe(pr,m,c=(0,0,0),rot=(0,0,0),s=None,n=40,wob=None,smooth=True,cap=True):
    """旋轉體：pr=[(半徑,高),…]；wob(角度,i)→半徑倍率"""
    vs=[];fs=[]
    for i,(r,z) in enumerate(pr):
        for j in range(n):a=j/n*TAU;k=r*(wob(a,i) if wob else 1);vs.append((math.cos(a)*k,math.sin(a)*k,z))
    for i in range(len(pr)-1):
        for j in range(n):k=(j+1)%n;fs.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    if cap and pr[0][0]>.001:fs.append(tuple(range(n))[::-1])
    if cap and pr[-1][0]>.001:fs.append(tuple((len(pr)-1)*n+j for j in range(n)))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);o=xf(link(me,m,smooth),c,rot,s)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bm.to_mesh(me);bm.free()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=R(50))
    return o
def cyl(c,r,h,m,rot=(0,0,0),b=.02,r2=None,n=40):r2=r if r2 is None else r2;return bev(lathe([(0,-h/2),(r,-h/2),(r2,h/2),(0,h/2)],m,c,rot,n=n),min(b,r*.45,h*.45))
def ball(c,r,m,rot=(0,0,0),n=32,disp=0,ds=1,seed=0):
    r=r if hasattr(r,'__len__') else (r,)*3;me=bpy.data.meshes.new('s');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n*2//3,radius=1)
    if disp:
        for v in bm.verts:v.co*=1+disp*noise.fractal(v.co/ds+V((seed,seed*.7,0)),.7,2.,4)
    bm.to_mesh(me);bm.free();return xf(link(me,m),c,rot,r)
def torus(c,ra,rb,m,rot=(0,0,0),n=48,k=16):
    vs=[((ra+rb*math.cos(j/k*TAU))*math.cos(i/n*TAU),(ra+rb*math.cos(j/k*TAU))*math.sin(i/n*TAU),rb*math.sin(j/k*TAU)) for i in range(n) for j in range(k)];fs=[(i*k+j,(i+1)%n*k+j,(i+1)%n*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)]
    me=bpy.data.meshes.new('t');me.from_pydata(vs,[],fs);return xf(link(me,m),c,rot)
def tube(P,r,m,n=12,cap=True):
    """沿著點連成的管子；r 可以是一串"""
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';sp=cu.splines.new('POLY');sp.points.add(len(P)-1);r=r if hasattr(r,'__len__') else [r]*len(P)
    for q,p,k in zip(sp.points,P,r):q.co=(*p,1);q.radius=k
    cu.bevel_depth=1;cu.bevel_resolution=n//4;cu.use_fill_caps=cap;cu.materials.append(m);sp.use_smooth=True;o=bpy.data.objects.new('c',cu);bpy.context.collection.objects.link(o);return o
def poly(P,m,th=.02,c=(0,0,0),rot=(0,0,0),b=.005,sub=0):
    """平面多邊形（xz 平面）擠出厚度 th（y 方向）"""
    n=len(P);me=bpy.data.meshes.new('p');me.from_pydata([(x,-th/2,z) for x,z in P]+[(x,th/2,z) for x,z in P],[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return bev(xf(link(me,m),c,rot),b,2,sub)
def sheet(f,nu,nv,m,th=0):
    """曲面：f(u,v)→點"""
    me=bpy.data.meshes.new('g');me.from_pydata([tuple(f(i/nu,j/nv)) for i in range(nu+1) for j in range(nv+1)],[],[(i*(nv+1)+j,(i+1)*(nv+1)+j,(i+1)*(nv+1)+j+1,i*(nv+1)+j+1) for i in range(nu) for j in range(nv)]);o=link(me,m)
    if th:s=o.modifiers.new('k','SOLIDIFY');s.thickness=th;s.offset=0
    return o
def model(a,c=(0,0,0),rot=0,h=None,w=None,pick=None,hue=None,sat=1,val=1,snow=0,leaf=None):
    """載入 Poly Haven 模型，底部放在 c，縮放到高 h 或寬 w；pick 只留名字裡有這串的"""
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=fetch.model(a));N=[o for o in bpy.data.objects if o not in old]
    if pick is not None:
        ms=sorted([o for o in N if o.type=='MESH'],key=lambda o:o.name);keep=ms[pick%len(ms)] if isinstance(pick,int) else [o for o in ms if pick in o.name][0]
        for o in ms:
            if o is not keep:bpy.data.objects.remove(o)
        N=[o for o in bpy.data.objects if o not in old]
    bpy.context.view_layer.update();P=[o.matrix_world@V(k) for o in N if o.type=='MESH' for k in o.bound_box];lo=V([min(p[i] for p in P) for i in range(3)]);hi=V([max(p[i] for p in P) for i in range(3)])
    s=h/(hi.z-lo.z) if h else (w/max(hi.x-lo.x,hi.y-lo.y) if w else 1);M=Matrix.Translation(c)@Matrix.Rotation(R(rot),4,'Z')@Matrix.Scale(s,4)@Matrix.Translation((-(lo.x+hi.x)/2,-(lo.y+hi.y)/2,-lo.z))
    for o in N:
        if o.parent is None or o.parent not in N:o.matrix_world=M@o.matrix_world
    if hue is not None or sat!=1 or val!=1 or snow:
        for mt in {sl.material for o in N if o.type=='MESH' for sl in o.material_slots if sl.material}:
            if leaf and not any(q in mt.name.lower() for q in leaf):continue
            n=mt.node_tree;b=[q for q in n.nodes if q.type=='BSDF_PRINCIPLED'][0];I=b.inputs['Base Color'];src=I.links[0].from_socket if I.links else None
            if not src:continue
            h_=n.nodes.new('ShaderNodeHueSaturation');h_.inputs['Hue'].default_value=.5+(hue or 0);h_.inputs['Saturation'].default_value=sat;h_.inputs['Value'].default_value=val;n.links.new(src,h_.inputs['Color']);o_=h_.outputs[0]
            if snow:
                g=n.nodes.new('ShaderNodeNewGeometry');sp=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(g.outputs['Normal'],sp.inputs[0]);a=n.nodes.new('ShaderNodeMath');a.operation='ABSOLUTE';n.links.new(sp.outputs[2],a.inputs[0]);r=n.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.75-snow;r.inputs[2].default_value=1.05-snow;n.links.new(a.outputs[0],r.inputs[0]);x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';n.links.new(r.outputs[0],x.inputs[0]);n.links.new(o_,x.inputs[6]);x.inputs[7].default_value=(.9,.94,1,1);o_=x.outputs[2]
            n.links.new(o_,I)
    return N
def bounds(view=None,ob=None):
    dg=bpy.context.evaluated_depsgraph_get();P=[]
    for o in ob or bpy.context.scene.objects:
        if o.type not in('MESH','CURVE'):continue
        e=o.evaluated_get(dg);me=e.to_mesh();a=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',a);a=a.reshape(-1,3);M=np.array(o.matrix_world);P.append(a@M[:3,:3].T+M[:3,3]);e.to_mesh_clear()
    P=np.concatenate(P)
    if view is not None:P=P@np.array(view)
    return P.min(0),P.max(0)
def cam(tilt=15,ext=None,cy=0,yaw=0,pad=1.03,c=None,asp=1):
    """正交相機，從前方（-y）往下看 tilt 度。ext＝半高（固定取景，中心在 (0,0,cy)）；不給就自動框住，回傳 (寬,高,腳底到圖底的比例,左右偏移)"""
    s=bpy.context.scene;t,y=R(tilt),R(yaw);f=V((math.sin(y)*math.cos(t),math.cos(y)*math.cos(t),-math.sin(t)));r=V((math.cos(y),-math.sin(y),0));u=r.cross(f);cd=bpy.data.cameras.new('c');cd.type='ORTHO';o=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(o);s.camera=o;cd.clip_end=500
    bpy.context.view_layer.update();M=Matrix((r,u,-f)).transposed().to_4x4()
    if ext:o.matrix_world=Matrix.Translation(V(c or (0,0,0))+u*cy-f*60)@M;cd.ortho_scale=2*ext*max(1,asp);return None
    lo,hi=bounds([(r[i],u[i],f[i]) for i in range(3)]);w,h=(hi[0]-lo[0])*pad,(hi[1]-lo[1])*pad;k=max(w,h);o.matrix_world=Matrix.Translation(r*((lo[0]+hi[0])/2)+u*((lo[1]+hi[1])/2)-f*80)@M;cd.ortho_scale=k;cd.clip_end=800
    q=s.render.resolution_y if h>=w else s.render.resolution_x;s.render.resolution_x=max(16,round(q*w/k));s.render.resolution_y=max(16,round(q*h/k));return w,h,((lo[1]+hi[1])/2-h/2),(lo[0]+hi[0])/2
def shot(p):
    bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
