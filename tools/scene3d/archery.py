# 射箭對決三種遠景：python -I archery.py 場景 輸出 [寬] [取樣]；先算光照與位置兩張，再用 archery_mix.py 合成天空與霧
import bpy,sys,math,os
import numpy as np
from mathutils import Vector as V
K=sys.argv[1];OUT=sys.argv[2];WD=int(sys.argv[3]) if len(sys.argv)>3 else 400;SP=int(sys.argv[4]) if len(sys.argv)>4 else 24
T=os.environ.get('TXD','/tmp/bl/');HT=round(WD*ASP) if (ASP:=float(os.environ.get('ASP','1.8'))) else 0
os.makedirs(OUT,exist_ok=True);rg=np.random.default_rng(4)
P=rg.permutation(512);P=np.concatenate([P,P,P])
def ns(x,y):
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);xf=x-xi;yf=y-yi;u=xf*xf*xf*(xf*(xf*6-15)+10);v=yf*yf*yf*(yf*(yf*6-15)+10)
    def g(a,b,dx,dy):h=P[(P[a&511]+b)&511]*(2*np.pi/512);return np.cos(h)*dx+np.sin(h)*dy
    return ((g(xi,yi,xf,yf)*(1-u)+g(xi+1,yi,xf-1,yf)*u)*(1-v)+(g(xi,yi+1,xf,yf-1)*(1-u)+g(xi+1,yi+1,xf-1,yf-1)*u)*v)*1.5
def fb(x,y,o=6,g=.5):
    a=1;s=0
    for i in range(o):s=s+a*ns(x*2**i+i*17.3,y*2**i-i*9.1);a*=g
    return s
def rid(x,y,o=7):
    a=1;s=0;w=1
    for i in range(o):n=1-np.abs(ns(x*2**i+i*31.7,y*2**i+i*11.3));n=n*n*w;w=np.clip(n*1.8,0,1);s=s+n*a;a*=.5
    return s
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
NR,NC=(1100,900) if WD>600 else (700,600)
r=np.exp(np.linspace(math.log(30),math.log(5200 if K!='0' else 3600),NR))[:,None];a=np.linspace(-.42,.42,NC)[None];X=r*a*1.25;Y=r*np.ones_like(a)
def height(X,Y):
    if K=='0':  # 紅岩台地，中間一條河
        wx=X+40*fb(X/160,Y/160,4);wy=Y+40*fb(X/160+9,Y/160+3,4);n=fb(wx/330+2.2,wy/330+5.1,3)+.18*fb(wx/60,wy/60,4);riv=np.abs(X-(.02*Y+70*np.sin(Y/260)-10));b=n*.9+.22-.95*np.exp(-(riv/(38+Y*.055))**2)+.42*S(60,300,riv)*S(160,420,Y)
        h=0
        for lv,hh,w in((.05,16,.10),(.20,34,.035),(.36,58,.03),(.55,44,.028)):h=h+hh*S(lv,lv+w,b+.03*fb(wx/14,wy/14,3))
        h=h+5*np.clip(b,0,1)+2.2*fb(X/22,Y/22,5)+1.1*rid(X/30,Y/30,4)*S(.05,.3,b);return h-5*np.exp(-(riv/13)**2)-1
    if K=='1':  # 月夜雪山與湖
        m=S(380,1500,Y)+.35*S(150,420,np.abs(X))*S(150,500,Y);h=(rid(X/900+3.3,Y/900+1.2,8)**1.6)*205*m*(.55+.45*S(200,1600,Y))*(1-.66*np.exp(-((X-.05*Y)/(.17*Y+30))**2))+14*fb(X/70,Y/70,5);lake=S(1.15,.75,((X+10)/(90+Y*.20))**2+((Y-330)/300)**2)
        return h*(1-.96*lake)-9*lake+12*S(.1,1,1-lake)
    # 霧中石林
    h=8*fb(X/60,Y/60,5)-4;rn=np.random.default_rng(11)
    for i in range(150):
        y=300*(1.018**i);x=(rn.random()-.5)*y*1.0
        if i<50:x=np.sign(x)*(abs(x)*.45+y*(.19 if i>12 else .26))
        R=(13+21*rn.random())*(1+y/2400);H=(60+120*rn.random()**1.6)*(1+y/1300)*(.72 if abs(x)<y*.14 else 1);d=np.hypot(X-x,(Y-y))
        if y>5000:break
        q=d/R+.22*fb(X/26+i,Y/26,4)+.10*fb(X/8,Y/8+i,3);h=np.maximum(h,H*(1-S(.62,1.02,q))*(1-.5*np.clip(q,0,1)**1.7)+h*.4)
    return h
Z=height(X,Y)
me=bpy.data.meshes.new('t')
bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('t');ob=bpy.data.objects.new('t',me);C=bpy.context.collection;C.objects.link(ob)
v=np.stack([X,Y,Z],-1).reshape(-1,3).astype('f');i=np.arange((NR-1)*NC).reshape(NR-1,NC)[:,:-1].ravel();f=np.stack([i,i+1,i+NC+1,i+NC],1)
me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.ravel().astype('i'));me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i'));me.update();me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
M=bpy.data.materials.new('m');M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;bs=N['Principled BSDF'];bs.inputs['Roughness'].default_value=.95;bs.inputs['Specular IOR Level'].default_value=.15
geo=N.new('ShaderNodeNewGeometry');sep=N.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Position'],sep.inputs[0]);nz=N.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Normal'],nz.inputs[0])
def math_(op,a,b=None,c=None):
    n=N.new('ShaderNodeMath');n.operation=op
    for k,x in enumerate((a,b,c)):
        if x is None:continue
        if isinstance(x,(int,float)):n.inputs[k].default_value=x
        else:L.new(x,n.inputs[k])
    return n.outputs[0]
def noise(s,d=6,v=None):
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1;n.inputs['Detail'].default_value=d;m=N.new('ShaderNodeMapping');m.inputs['Scale'].default_value=s if hasattr(s,'__len__') else (s,s,s);L.new(geo.outputs['Position'],m.inputs[0]);L.new(m.outputs[0],n.inputs['Vector']);return n.outputs[0]
def ramp(x,cs):
    n=N.new('ShaderNodeValToRGB');e=n.color_ramp.elements
    while len(e)<len(cs):e.new(.5)
    for q,(p,c) in zip(e,cs):q.position=p;q.color=(*[((int(c[j:j+2],16)/255)**2.2) for j in(1,3,5)],1)
    L.new(x,n.inputs[0]);return n.outputs[0]
def mix(t,a,b,mode='MIX'):
    n=N.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=mode
    for k,x in((0,t),(6,a),(7,b)):
        if isinstance(x,(int,float)):n.inputs[k].default_value=x
        elif isinstance(x,str):n.inputs[k].default_value=(*[((int(x[j:j+2],16)/255)**2.2) for j in(1,3,5)],1)
        else:L.new(x,n.inputs[k])
    return n.outputs[2]
def rng_(x,a,b):
    n=N.new('ShaderNodeMapRange');L.new(x,n.inputs[0]);n.inputs[1].default_value=a;n.inputs[2].default_value=b;n.interpolation_type='SMOOTHSTEP';return n.outputs[0]
def tx(name,sc,p='/tmp/bl/tx/'):
    i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'{p}{name}-Diffuse.jpg');i.projection='BOX';i.projection_blend=.3;m=N.new('ShaderNodeMapping');m.inputs['Scale'].default_value=(sc,sc,sc);L.new(geo.outputs['Position'],m.inputs[0]);L.new(m.outputs[0],i.inputs[0]);b=N.new('ShaderNodeRGBToBW');L.new(i.outputs[0],b.inputs[0]);return i.outputs[0],b.outputs[0]
steep=rng_(nz.outputs[2],.86,.62);rk,rb=tx('cliff_side',1/26 if K!='1' else 1/90);rk2,rb2=tx('rock_face_03',1/90)
if K=='0':
    band=math_('ADD',math_('MULTIPLY',sep.outputs[2],1/170),math_('MULTIPLY',noise(.012,4),.10));bn=noise((.004,.004,.16),5);c=ramp(band,[(0,'#7a3a24'),(.16,'#b85a34'),(.3,'#8e3c24'),(.42,'#d07a48'),(.55,'#a84a2c'),(.7,'#e09a64'),(1,'#c86a40')]);c=mix(.7,c,ramp(bn,[(.3,'#5a3026'),(.5,'#c0c0c0'),(.68,'#ffe2c0')]),'MULTIPLY');c=mix(1,c,ramp(rb,[(.05,'#5a5050'),(.5,'#f0f0f0')]),'MULTIPLY');c=mix(1,c,'#ffffff','MULTIPLY');fl=mix(rng_(noise(.05,5),.42,.6),'#b0704a','#7a7a3c');col=mix(steep,fl,c)
elif K=='1':
    c=mix(rng_(rb,.1,.55),'#3a4048','#8a94a0');sn=math_('ADD',math_('MULTIPLY',sep.outputs[2],1/240),math_('MULTIPLY',noise(.02,6),.5));c=mix(math_('MULTIPLY',rng_(sn,.48,.68),rng_(nz.outputs[2],.45,.68)),c,'#eef4ff');gr=mix(rng_(noise(.06,5),.4,.6),'#1f3324','#34482c');col=mix(rng_(math_('ADD',sep.outputs[2],math_('MULTIPLY',noise(.03,4),40)),38,70),gr,c)
else:
    c=mix(rng_(rb,.1,.6),'#4c5048','#b4b0a0');c=mix(.6,c,ramp(noise((.03,.03,.004),5),[(.35,'#5a6058'),(.65,'#ffffff')]),'MULTIPLY');gr=mix(rng_(noise(.12,6),.38,.62),'#2c4a24','#5c7a34');col=mix(math_('MULTIPLY',rng_(nz.outputs[2],.66,.44),rng_(noise(.06,5),.3,.5)),gr,c)
L.new(col,bs.inputs['Base Color']);bu=N.new('ShaderNodeBump');bu.inputs['Distance'].default_value=3 if K!='1' else 9;bu.inputs['Strength'].default_value=.7;L.new(math_('ADD',rb,math_('MULTIPLY',rb2,.6)),bu.inputs['Height']);L.new(bu.outputs[0],bs.inputs['Normal']);me.materials.append(M)
# 水
if K in '01':
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,2600,-.6));w=bpy.context.object;w.scale=(4000,5400,1);m=bpy.data.materials.new('w');m.use_nodes=True;n=m.node_tree.nodes;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(.02,.05,.06,1) if K=='1' else (.05,.05,.05,1);b.inputs['Roughness'].default_value=.06;b.inputs['Specular IOR Level'].default_value=.8;t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1;t.inputs['Detail'].default_value=3;g=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.25,.07,1);l=m.node_tree.links;l.new(g.outputs['Position'],mp.inputs[0]);l.new(mp.outputs[0],t.inputs['Vector']);q=n.new('ShaderNodeBump');q.inputs['Strength'].default_value=.12;q.inputs['Distance'].default_value=1;l.new(t.outputs[0],q.inputs['Height']);l.new(q.outputs[0],b.inputs['Normal']);w.data.materials.append(m)
# 樹
def append(f,o):
    with bpy.data.libraries.load(f'{T}md/{f}/{f}.blend') as (a,b):b.objects=[o]
    q=b.objects[0]
    for s in q.material_slots:
        for e in [e for e in s.material.node_tree.nodes if e.type=='BSDF_PRINCIPLED']:
            i=e.inputs['Base Color']
            if i.links:h=s.material.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=1.6;s.material.node_tree.links.new(i.links[0].from_socket,h.inputs['Color']);s.material.node_tree.links.new(h.outputs[0],i)
    return q
tr=[append('fir_tree_01',f'fir_tree_01_{c}_LOD2') for c in 'abc'] if K in '1' else [append('tree_small_02','tree_small_02_LOD1'),append('fir_tree_01','fir_tree_01_c_LOD2')] if K=='2' else [append('shrub_04',None) if 0 else append('tree_small_02','tree_small_02_LOD1')]
dz=np.hypot(*np.gradient(Z)[0:1],0)/np.gradient(r[:,0])[:,None]
want={'0':900,'1':7000,'2':5200}[K];n=0
ri=(rg.random(want*12)**.8*NR*(.8 if K!='1' else .62)).astype(int);ci=(rg.random(want*12)*NC).astype(int);dn=fb(X/70+5,Y/70+2,4)
for i,j in zip(ri,ci):
    z=Z[i,j];g=dz[i,j]
    if K=='0' and (z<0 or z>24 or g>.5 or dn[i,j]<-.05):continue
    if K=='1' and (Y[i,j]<170 or z<1.5 or z>75+30*dn[i,j] or g>1.3 or dn[i,j]<-.25):continue
    if K=='2' and (g>1.5 or dn[i,j]<-.45):continue
    t=tr[int(rg.integers(len(tr)))];o=t.copy();C.objects.link(o);sc={'0':1.1,'1':1,'2':1.5 if 'small' in t.name else .55}[K]*(.6+.8*rg.random());o.location=(X[i,j],Y[i,j],z-.3);o.rotation_euler=(0,0,rg.random()*6.28);o.scale=(sc,sc,sc);n+=1
    if n>=want:break
print('trees',n)
CAM={'0':(0,-20,62,8.3),'1':(0,-10,34,9.5),'2':(0,-20,92,8)}[K]
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);R=bpy.context.scene;R.camera=cam;cd.sensor_fit='VERTICAL';cd.angle=math.radians(52);cd.clip_end=9000;cam.location=CAM[:3];cam.rotation_euler=(math.radians(90+CAM[3]),0,0)
# 太陽方向：畫面 (214/400, 250) 的位置
SUN=V((.045,1,{'0':.24,'1':.30,'2':.28}[K])).normalized()
li=bpy.data.lights.new('s','SUN');lo=bpy.data.objects.new('s',li);C.objects.link(lo);ld={'0':V((-.8,-.12,.5)),'1':V((.55,.35,.62)),'2':V((-.8,-.05,.6))}[K];lo.rotation_euler=ld.normalized().to_track_quat('Z','Y').to_euler();li.energy={'0':5,'1':3.4,'2':3.6}[K];li.color={'0':(1,.62,.34),'1':(.62,.76,1),'2':(1,.9,.72)}[K];li.angle=.02
W=bpy.data.worlds.new('w');R.world=W;W.use_nodes=True;b=W.node_tree.nodes['Background'];b.inputs[0].default_value={'0':(.62,.42,.55,1),'1':(.16,.26,.55,1),'2':(.62,.76,.82,1)}[K];b.inputs[1].default_value={'0':.75,'1':.5,'2':.9}[K]
R.render.engine='CYCLES';R.cycles.device='CPU';R.cycles.samples=SP;R.cycles.use_denoising=True;R.cycles.max_bounces=3;R.render.resolution_x=WD;R.render.resolution_y=HT;R.render.film_transparent=True;R.render.image_settings.file_format='OPEN_EXR';R.render.image_settings.color_mode='RGBA';R.render.image_settings.color_depth='16';R.view_settings.view_transform='Raw'
R.render.filepath=f'{OUT}/a{K}.exr';bpy.ops.render.render(write_still=True)
pm=bpy.data.materials.new('p');pm.use_nodes=True;n=pm.node_tree.nodes;g=n.new('ShaderNodeNewGeometry');e=n.new('ShaderNodeEmission');o=[q for q in n if q.type=='OUTPUT_MATERIAL'][0];pm.node_tree.links.new(g.outputs['Position'],e.inputs[0]);pm.node_tree.links.new(e.outputs[0],o.inputs[0]);bpy.context.view_layer.material_override=pm;R.cycles.samples=4;R.cycles.use_denoising=False;R.render.filepath=f'{OUT}/p{K}.exr';R.render.image_settings.color_depth='32';bpy.ops.render.render(write_still=True)
for s in 'ap':
    i=bpy.data.images.load(f'{OUT}/{s}{K}.exr');q=np.empty(WD*HT*4,'f');i.pixels.foreach_get(q);np.save(f'{OUT}/{s}{K}.npy',q.reshape(HT,WD,4)[::-1])
print('OK',K)
