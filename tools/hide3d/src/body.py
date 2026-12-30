# 主角「麻糬人」：膠囊融合成一體，算好骨頭權重與攤平座標。臉朝 +X，z 朝上
import sys;sys.path.insert(0,__file__.replace('\\','/').rsplit('/',1)[0])
from hk import *
import bmesh
reset();S=bpy.context.scene
J=np.array([[0,0,.34],[0,0,.47],[0,0,.60],[0,.135,.545],[0,.275,.50],[0,-.135,.545],[0,-.275,.50],[0,.085,.27],[.0,.10,.145],[0,-.085,.27],[.0,-.10,.145]],float)
E=np.array([[0,0,.47],[0,0,.60],[.0,0,.83],[0,.275,.50],[0,.415,.455],[0,-.275,.50],[0,-.415,.455],[.0,.10,.145],[.035,.11,.035],[.0,-.10,.145],[.035,-.11,.035]],float)
R=[(.150,.150),(.150,.12),(.19,.165),(.068,.058),(.058,.072),(.068,.058),(.058,.072),(.088,.072),(.072,.062),(.088,.072),(.072,.062)]
bm=bmesh.new()
def cap(a,b,r0,r1,sc=(1,1,1)):
    for k in range(9):
        t=k/8;p=a+(b-a)*t;m=Matrix.Translation(p)@Matrix.Diagonal((*sc,1));bmesh.ops.create_icosphere(bm,subdivisions=3,radius=r0+(r1-r0)*t,matrix=m)
for i in range(11):
    if i==2:cap(np.array([0,0,.71]),np.array([0,0,.765]),.205,.198,(.95,1.06,.98))
    elif i<2:cap(J[i],E[i],*R[i],(.86,1.06,1))
    else:cap(J[i],E[i],*R[i])
for s in(1,-1):cap(np.array([.0,s*.11,.045]),np.array([.075,s*.115,.04]),.058,.05)   # 腳掌
me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('b',me);S.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
def mod(t,**k):
    m=o.modifiers.new('m',t)
    for a,b in k.items():setattr(m,a,b)
    bpy.ops.object.modifier_apply(modifier='m')
mod('REMESH',mode='VOXEL',voxel_size=.011);mod('SMOOTH',factor=.5,iterations=22);n=len(o.data.polygons)*2;mod('DECIMATE',ratio=6400/n,use_collapse_triangulate=True,use_symmetry=True,symmetry_axis='Y');mod('SMOOTH',factor=.3,iterations=2);o.data.shade_smooth()
z=min(v.co.z for v in o.data.vertices);o.data.transform(Matrix.Translation((0,0,-z)));J[:,2]-=z;E[:,2]-=z
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(72),island_margin=.014,area_weight=.6,correct_aspect=True);bpy.ops.object.mode_set(mode='OBJECT')
me=o.data;V=np.array([v.co[:] for v in me.vertices]);D=np.zeros((len(V),11))
rr=np.array([.135,.13,.19,.07,.07,.07,.07,.08,.07,.08,.07])
for i in range(11):
    a,b=J[i],E[i];
    if i==2:a=np.array([0,0,.66-z]);b=np.array([0,0,.80-z])
    d=b-a;t=np.clip(((V-a)@d)/(d@d),0,1);D[:,i]=np.linalg.norm(V-(a+d*t[:,None]),axis=1)/rr[i]
for i in range(11):                               # 左右不互相影響
    s=1 if i in(3,4,7,8) else -1 if i in(5,6,9,10) else 0
    if s:D[:,i]+=np.clip(-s*V[:,1]*30,0,20)
W=np.exp(-(D/.30)**2*1.0+(D.min(1,keepdims=True)/.30)**2);ix=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,ix,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
n=len(me.loops);vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi);nn=np.empty(n*3,np.float32);me.corner_normals.foreach_get('vector',nn);nn=nn.reshape(-1,3);u=np.empty(n*2,np.float32);me.uv_layers[0].data.foreach_get('uv',u);u=u.reshape(-1,2);me.calc_loop_triangles();t=np.array([l for q in me.loop_triangles for l in q.loops])
rec=np.zeros(n,dtype=[('p','<i2',3),('_','<i2'),('n','i1',4),('u','<u2',2),('b','u1',4),('w','u1',4)]);rec['p']=np.round(V[vi]*16384);rec['n'][:,:3]=np.round(nn*127);rec['u']=np.round(np.clip(u,0,1)*65535);rec['b']=ix[vi];rec['w']=w8[vi]
U,inv=np.unique(rec,return_inverse=True);idx=inv[t].astype(np.uint16);print('頂點',len(U),'面',len(t)//3,'高',V[:,2].max().round(3))
hd=json.dumps(dict(n=len(U),ni=len(idx),J=J.round(4).tolist()),separators=(',',':')).encode();hd+=b' '*(-len(hd)%4);b=U.tobytes();b+=b'\0'*(-len(b)%4);raw=struct.pack('<I',len(hd))+hd+b+idx.tobytes();z=zlib.compressobj(9,zlib.DEFLATED,-15);os.makedirs(ROOT+'/out',exist_ok=True);open(ROOT+'/out/body.bin','wb').write(z.compress(raw)+z.flush());print(os.path.getsize(ROOT+'/out/body.bin')//1024,'KB')
