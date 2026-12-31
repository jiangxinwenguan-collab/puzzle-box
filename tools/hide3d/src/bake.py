# 烘光＋打包：python bake.py m0 [samples]
import sys;sys.path.insert(0,__file__.replace('\\','/').rsplit('/',1)[0])
from hk import *
import importlib,time
T0=time.time();log=lambda *a:print(f'[{time.time()-T0:5.0f}s]',*a,flush=True)
# 第三個參數隨便給一個：只換道具，光照沿用上次算好的
name=sys.argv[1];SPP=int(sys.argv[2]) if len(sys.argv)>2 else 1024;LM=4096;FAST=len(sys.argv)>3;OUT=ROOT+'/out/'+name+'/';os.makedirs(OUT,exist_ok=True)
SM=name.endswith('s');os.environ['SIZE']='s' if SM else '';MD=importlib.import_module(name[:-1] if SM else name);w=MD.build();S=w.S   # mNs＝小場地
HL=getattr(MD,'HALLS',None)                       # m8 以後的場景自己分廳：小場地由場景程式自己封門
if HL:import kx;kx.face_out(w,HL)
if SM and not HL:import crop;crop.crop(w,name[:-1]);LM=3072
log('場景好了',len(w.lay),'層')
bpy.context.view_layer.update()
def act(o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in (o if isinstance(o,list) else [o]):x.select_set(True)
    bpy.context.view_layer.objects.active=o[0] if isinstance(o,list) else o
# ---- 1. 光照貼圖 UV：每個面群一塊長方形 ----
rects=[]  # (寬m,高m,obj,loop索引,uv 0..1)
for o in w.static:
    if o.get('smart'):                            # 曲面多的造型：自動攤平，每一面都有自己的格子
        me=o.data;act(o);me.uv_layers.new(name='SM');me.uv_layers.active=me.uv_layers['SM'];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.008);bpy.ops.object.mode_set(mode='OBJECT')
        n=len(me.loops);u0=np.empty(n*2,np.float32);me.uv_layers['SM'].data.foreach_get('uv',u0);u0=u0.reshape(-1,2);me.uv_layers.remove(me.uv_layers['SM']);me.uv_layers.active=me.uv_layers[0];ar=sum(p.area for p in me.polygons)*o.scale[0]**2;z=math.sqrt(ar/.55);rects.append([z,z,o,np.arange(n),np.clip(u0,0,1),.8*o.get('lw',1.)]);continue
    if 'LMU' in o.data.uv_layers:                       # 一批商品：每件自己一塊，展開圖已經附在 LMU
        me=o.data;n=len(me.loops);u0=np.empty(n*2,np.float32);me.uv_layers['LMU'].data.foreach_get('uv',u0);u0=u0.reshape(-1,2);rs=list(o['rs']);m=len(rs)//2;nl=n//m;me.uv_layers.remove(me.uv_layers['LMU'])
        for i in range(m):rects.append([rs[i*2],rs[i*2+1],o,np.arange(i*nl,(i+1)*nl),u0[i*nl:(i+1)*nl],o.get('lw',.5)])
        continue
    me=o.data;n=len(me.loops);u0=np.empty(n*2,np.float32);me.uv_layers[0].data.foreach_get('uv',u0);u0=u0.reshape(-1,2);M=o.matrix_world
    emi=any(m.get('e',0) for m in me.materials)
    if o.get('shell') and not o.name.startswith('curtain'):
        P=np.empty(len(me.polygons)*3,np.float32);me.polygons.foreach_get('normal',P);P=P.reshape(-1,3);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi)
        # 貼著牆、地板看不到的面丟掉
        import bmesh
        kill=[]
        for p in me.polygons:
            c=M@p.center;nn=M.to_3x3()@p.normal
            if len(me.polygons)>1 and ((c.x<.004 and nn.x<-.9)or(c.x>w.X-.004 and nn.x>.9)or(c.y<.004 and nn.y<-.9 and c.y>-.02)or(c.y>w.Y-.004 and nn.y>.9)or(c.z<.004 and nn.z<-.9)or(c.z>w.Z-.004 and nn.z>.9)):kill.append(p.index)
        if kill:
            bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.faces[i] for i in kill],context='FACES');bm.to_mesh(me);bm.free()
            n=len(me.loops);P=np.empty(len(me.polygons)*3,np.float32);me.polygons.foreach_get('normal',P);P=P.reshape(-1,3);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi)
        k=np.argmax(np.abs(P)+np.array([0,1e-3,2e-3]),1)*2+(P[np.arange(len(P)),np.argmax(np.abs(P)+np.array([0,1e-3,2e-3]),1)]>0);pl=np.repeat(np.arange(len(P)),[p.loop_total for p in me.polygons])
        if o.name.startswith('goods'):kk,k=k,np.arange(len(P))   # 一堆小盒子會互相疊到，每一面各給一塊
        else:kk=None
        for g in np.unique(k):
            Ls=[np.nonzero(k[pl]==g)[0]]
            if kk is None and len(P)>6:                # 同方向、投影會疊到、但不相連的面（例如水池的外壁和內壁）分開放，不然會互相蓋掉變黑
                fs=np.nonzero(k==g)[0];pa={}
                def fd(i):
                    while pa.setdefault(i,i)!=i:pa[i]=pa[pa[i]];i=pa[i]
                    return i
                vs=[list(me.polygons[int(j)].vertices) for j in fs]
                for v in vs:
                    for i in v[1:]:pa[fd(i)]=fd(v[0])
                cm=np.array([fd(v[0]) for v in vs]);cu=np.unique(cm)
                if 1<len(cu)<=40:
                    ax=[i for i in range(3) if i!=g//2];bb=[]
                    for c_ in cu:q=co[sorted({i for v,m_ in zip(vs,cm) if m_==c_ for i in v})][:,ax];bb.append((q.min(0)+1e-4,q.max(0)-1e-4))
                    if any((bb[a_][0]<bb[b_][1]).all() and (bb[b_][0]<bb[a_][1]).all() for a_ in range(len(bb)) for b_ in range(a_)):Ls=[np.nonzero(np.isin(pl,fs[cm==c_]))[0] for c_ in cu]
            for L in Ls:
                ga=(g if kk is None else kk[g])//2;ax=[i for i in range(3) if i!=ga];q=co[vi[L]][:,ax];lo,hi=q.min(0),q.max(0);d=np.maximum(hi-lo,1e-4);rects.append([d[0],d[1],o,L,(q-lo)/d,.05 if emi else o.get('lw',1.) if kk is None else .55])
    else:
        fc=len(me.polygons)                             # 樹葉、花：每一片的展開圖都一樣，疊在一起會整棵變黑，所以每片各給一小格
        if n==fc*4 and fc>=9:
            q=u0.reshape(fc,4,2);ex=q.max(1)-q.min(1)
            if (ex[:,0]*ex[:,1]).sum()>2*max(1e-6,np.prod(u0.max(0)-u0.min(0))):
                m=math.ceil(math.sqrt(fc));cx=np.stack([np.arange(fc)%m,np.arange(fc)//m],-1)[:,None];rects.append([1,1,o,np.arange(n),((cx+.15+.7*(q-q.min(1,keepdims=True))/np.maximum(ex[:,None],1e-6))/m).reshape(-1,2),1,m*5]);continue
        ar=sum(p.area for p in me.polygons)*o.scale[0]**2;lo,hi=u0.min(0),u0.max(0);d=hi-lo
        if not o.name.startswith('curtain') and d.max()<=1.02:lo,d=np.zeros(2),np.ones(2)
        z=math.sqrt(ar/(.62 if o['shell']==0 else 1));rects.append([z,z,o,np.arange(n),np.clip((u0-lo)/d,0,1),.72 if o['shell']==0 else .6])
def pack(D):
    it=[]
    for i,r in enumerate(rects):a,b=(r[6]+4,r[6]+4) if len(r)>6 else (max(2,math.ceil(r[0]*D*r[5]))+4,max(2,math.ceil(r[1]*D*r[5]))+4);rot=b>a;it.append((min(a,b),max(a,b),i,rot))
    it.sort(reverse=True);sky=np.zeros(LM,np.int32);pos={}
    for h,wd,i,rot in it:
        if wd>LM:return None
        # 天際線：每 8 像素試一次
        xs=np.arange(0,LM-wd+1,4);
        mx=np.lib.stride_tricks.sliding_window_view(sky,wd)[::4].max(1);j=int(np.argmin(mx));y=int(mx[j]);x=int(xs[j])
        if y+h>LM:return None
        sky[x:x+wd]=y+h;pos[i]=(x,y,wd,h,rot)
    return pos
lo,hi=40,480;best=None
for _ in range(9):
    m=(lo+hi)/2;p=pack(m)
    if p:best,lo=(m,p),m
    else:hi=m
D,pos=best;log(f'光照圖密度 {D:.0f} 像素/公尺，{len(rects)} 塊')
for o in w.static:
    me=o.data
    while len(me.uv_layers)>1:me.uv_layers.remove(me.uv_layers[1])
    me.uv_layers.new(name='LM')
acc={}
for i,(a,b,o,L,uv,*_) in enumerate(rects):
    x,y,W,H,rot=pos[i];q=uv if not rot else uv[:,::-1];A=acc.setdefault(o.name,np.zeros((len(o.data.loops),2),np.float32));A[L]=(np.array([x+2,y+2])+q*np.array([W-4,H-4]))/LM
w.static[:]=[o for o in w.static if o.name in acc]   # 整片都貼在場地外緣、看不到的，已經被丟光了
for o in w.static:o.data.uv_layers['LM'].data.foreach_set('uv',acc[o.name].ravel())
# ---- 2. 合併靜態 ----
for o in w.static:
    if o.name in w.nocol:o['nc']=1
colv=[]
def tris(o):
    me=o.data;me.calc_loop_triangles();t=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',t);c=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',c);c=c.reshape(-1,3);R=np.array(o.matrix_world);return (c@R[:3,:3].T+R[:3,3])[t].reshape(-1,3,3)
TS=[tris(o) for o in w.static if o.name not in w.nocol];TP=[tris(o) for _,o in w.inst]
skyobj=[o for o in w.static if o.get('sky')]
for o in w.static:                                # 每一面記住自己屬於哪一件物品，合併以後還分得出來
    a=o.data.attributes.new('gid','INT','FACE');a.data.foreach_set('value',np.full(len(o.data.polygons),int(o.get('g',0)),np.int32))
main=[o for o in w.static if o not in skyobj]
ob=main[0];act(main);bpy.ops.object.join();ob=bpy.context.view_layer.objects.active;log('靜態面數',sum(len(p.vertices)-2 for p in ob.data.polygons),'頂點',len(ob.data.vertices))
def target(o,im):
    for m in o.data.materials:
        t=m.node_tree;n=t.nodes.get('BK') or t.nodes.new('ShaderNodeTexImage');n.name='BK';n.image=im;t.nodes.active=n
        for x in t.nodes:x.select=x==n
def bake(o,im,typ,spp,margin=4,**k):
    target(o,im);act(o);S.cycles.samples=spp;S.cycles.use_denoising=False;S.cycles.use_adaptive_sampling=False;S.render.bake.margin=margin;S.render.bake.margin_type='EXTEND'
    S.render.bake.use_pass_direct=S.render.bake.use_pass_indirect=True;S.render.bake.use_pass_color=False;bpy.ops.object.bake(type=typ,**k)
def arr(im):a=np.empty(im.size[0]*im.size[1]*4,np.float32);im.pixels.foreach_get(a);return a.reshape(im.size[1],im.size[0],4)
for _,o in w.inst:o.hide_render=True
# 探針（一起放在場景裡一次烘）
gs=.55;gn=[int(math.ceil(v/gs))+1 for v in(w.X,w.Y,w.Z)];gp=[np.linspace(.12,v-.12,n) for v,n in zip((w.X,w.Y,w.Z),gn)];AX=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float);NP=gn[0]*gn[1]*gn[2];pw=gn[0]*gn[1];ph=gn[2]*6
V,F,U=[],[],[];e=.0015
for iz in range(gn[2]):
    for iy in range(gn[1]):
        for ix in range(gn[0]):
            P=np.array([gp[0][ix],gp[1][iy],gp[2][iz]])
            for a in range(6):
                n=AX[a];t=np.roll(n,1);b=np.cross(n,t);i=len(V);c=P+n*.004;V+=[c-t*e-b*e,c+t*e-b*e,c+t*e+b*e,c-t*e+b*e];F.append((i,i+1,i+2,i+3));px,py=ix+iy*gn[0],iz*6+a
                U+=[(px/pw,py/ph),((px+1)/pw,py/ph),((px+1)/pw,(py+1)/ph),(px/pw,(py+1)/ph)]
me=bpy.data.meshes.new('probe');me.from_pydata([tuple(v) for v in V],[],F);me.uv_layers.new(name='UV0').data.foreach_set('uv',np.asarray(U,np.float32).ravel());pm=bpy.data.materials.new('pm');pm.use_nodes=True;me.materials.append(pm);pr=bpy.data.objects.new('probe',me);S.collection.objects.link(pr);pr.visible_shadow=pr.visible_diffuse=pr.visible_glossy=pr.visible_camera=False
ip=bpy.data.images.new('ip',pw,ph,float_buffer=True,alpha=False);
if FAST:pb=np.load(OUT+'pb.npy')
else:bake(pr,ip,'DIFFUSE',2048,0);pb=arr(ip)[...,:3].reshape(gn[2],6,gn[1],gn[0],3).transpose(0,2,3,1,4).copy();np.save(OUT+'pb.npy',pb)
1;log('探針',gn,'平均',pb.mean().round(3))
# 埋在家具或牆裡的探針：用射線數背面判斷，改用鄰居的值
A=np.concatenate(TS);bvh=BVHTree.FromPolygons([tuple(v) for v in A.reshape(-1,3)],[(i*3,i*3+1,i*3+2) for i in range(len(A))]);r=np.random.default_rng(0);DR=r.normal(size=(24,3));DR/=np.linalg.norm(DR,axis=1,keepdims=True);ok=np.ones(gn[::-1],bool)
for iz in range(gn[2]):
    for iy in range(gn[1]):
        for ix in range(gn[0]):
            P=Vector((gp[0][ix],gp[1][iy],gp[2][iz]));bk=0;nr=9
            for d in DR:
                h=bvh.ray_cast(P,Vector(d))
                if h[0] is None:continue
                bk+=h[1].dot(Vector(d))>0;nr=min(nr,h[3])
            ok[iz,iy,ix]=bk<7 and nr>.02 and pb[iz,iy,ix].mean()>1e-3
log('埋住的探針',(~ok).sum(),'/',NP);o2=ok.copy()
while not o2.all():
    s=np.zeros_like(pb);c=np.zeros(ok.shape);
    for ax in range(3):
        for sh in(1,-1):
            q=np.roll(pb*o2[...,None,None],sh,ax);m=np.roll(o2,sh,ax).astype(float);ix=[slice(None)]*3;ix[ax]=0 if sh==1 else -1;q[tuple(ix)]=0;m[tuple(ix)]=0;s+=q;c+=m
    f=(~o2)&(c>0);pb[f]=(s/np.maximum(c,1)[...,None,None])[f];o2=o2|f
bpy.data.objects.remove(pr)
# ---- 3. 光照圖 ----
im=bpy.data.images.new('lm',LM,LM,float_buffer=True,alpha=False);ob.data.uv_layers.active=ob.data.uv_layers['LM'];ob.data.uv_layers['UV0'].active_render=True
for m in ob.data.materials:                      # 材質的貼圖固定吃 UV0
    t=m.node_tree;uvn=t.nodes.new('ShaderNodeUVMap');uvn.uv_map='UV0'
    for n in t.nodes:
        if n.type=='TEX_IMAGE' and n.name!='BK':t.links.new(uvn.outputs[0],n.inputs[0])

for m in ob.data.materials:
    b=m.node_tree.nodes.get('Principled BSDF');m['mt']=b.inputs['Metallic'].default_value;b.inputs['Metallic'].default_value=0
if not FAST:bake(ob,im,'DIFFUSE',SPP,9)
for m in ob.data.materials:m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=m['mt']
lm=np.load(OUT+'lm.npy') if FAST else arr(im)[...,:3].copy();log('光照圖 平均',lm.mean().round(3),'99%',np.percentile(lm,99).round(2));np.save(OUT+'lm.npy',lm)
# ---- 4. 反射環境（全景） ----
for _,o in w.inst:o.hide_render=False
c=bpy.data.cameras.new('e');c.type='PANO';c.panorama_type='EQUIRECTANGULAR';co=bpy.data.objects.new('e',c);S.collection.objects.link(co);co.location=w.env;co.rotation_euler=(math.pi/2,0,0);S.camera=co;S.render.resolution_x,S.render.resolution_y=1024,512;S.cycles.samples=512;S.cycles.use_denoising=True;S.render.image_settings.file_format='OPEN_EXR';S.render.filepath=OUT+'env.exr';FAST or bpy.ops.render.render(write_still=True)
ei=bpy.data.images.load(OUT+'env.exr');env=arr(ei)[...,:3].copy();np.save(OUT+'env.npy',env);log('環境圖')
# ---- 5. 道具：頂點 AO、地上的影子 ----
S.world=bpy.data.worlds.new('b') ;S.world.light_settings.distance=.7
for o in list(S.objects):
    if o.type in('MESH','LIGHT'):o.hide_render=True
PO={};AOZ=64
gm=bpy.data.materials.new('g');gm.use_nodes=True
for i,(k,p) in enumerate(w.props.items()):
    me=p['me'].copy();o=bpy.data.objects.new('q',me);S.collection.objects.link(o);o.location=(0,0,0)
    sz=float(max(p['dim'][:2])*1.35+.5);gme=bpy.data.meshes.new('g');h=sz/2;gme.from_pydata([(-h,-h,-.001),(h,-h,-.001),(h,h,-.001),(-h,h,-.001)],[],[(0,1,2,3)]);gme.uv_layers.new(name='u').data.foreach_set('uv',[0,0,1,0,1,1,0,1]);gme.materials.append(gm);g=bpy.data.objects.new('g',gme);S.collection.objects.link(g);bpy.context.view_layer.update()
    ia=bpy.data.images.new('a',AOZ,AOZ,float_buffer=True,alpha=False);S.world.light_settings.distance=.45;bake(g,ia,'AO',256,0);p['foot']=(arr(ia)[...,0].copy(),sz)
    # 道具自己的凹處陰影：烘成圖，直接乘進顏色
    S.world.light_settings.distance=.35;act(o);S.cycles.samples=160;AI=[]
    for m in me.materials:
        z=B_SZ;a=bpy.data.images.new('ao',z,z,float_buffer=True,alpha=False);t=m.node_tree;n=t.nodes.get('BK') or t.nodes.new('ShaderNodeTexImage');n.name='BK';n.image=a;t.nodes.active=n;AI.append((m['L'],a))
    S.render.bake.margin=10;S.cycles.use_denoising=False;S.cycles.use_adaptive_sampling=False;bpy.ops.object.bake(type='AO')
    for l,a in AI:
        L=[x for x in w.lay.values() if x.id==l][0];v=arr(a)[::-1,:,0]
        if L.a is None and not p.get('noao'):L.d=L.d*(.30+.70*np.clip(v,0,1)**.8)[...,None]
    p['ao']=np.ones(len(me.loops),np.float32);p['me2']=me;bpy.data.objects.remove(o);bpy.data.objects.remove(g)
log('道具',len(w.props))
# ---- 6. 打包 ----
blob=[];off=0
def add(a):
    global off
    b=a.tobytes();b+=b'\0'*(-len(b)%4);blob.append(b);r=[off,len(a.ravel())];off+=len(b);return r
def octn(n):
    n=n/np.maximum(np.abs(n).sum(1,keepdims=True),1e-9);x,y=n[:,0].copy(),n[:,1].copy();m=n[:,2]<0;x2=(1-np.abs(y))*np.where(x>=0,1,-1);y2=(1-np.abs(x))*np.where(y>=0,1,-1);x[m]=x2[m];y[m]=y2[m];return np.round(np.stack([x,y],1)*127).astype(np.int8)
used={}
def geo(me,R,uv1=None,ao=None,split=False):
    me.calc_loop_triangles();n=len(me.loops);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)@R[:3,:3].T+R[:3,3];vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi);nn=np.empty(n*3,np.float32);me.corner_normals.foreach_get('vector',nn);nn=nn.reshape(-1,3)@np.linalg.inv(R[:3,:3]);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
    u=np.empty(n*2,np.float32);me.uv_layers['UV0'].data.foreach_get('uv',u);u=u.reshape(-1,2);t=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',t);
    if split:t=chunks(me,co,t)
    mi=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('material_index',mi);lt=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('loop_total',lt);LL=np.array([m['L'] for m in me.materials]);EE=np.array([float(m.get('e',0)) for m in me.materials]);ml=np.repeat(mi,lt)
    P=co[vi];lo,hi=P.min(0)-1e-4,P.max(0)+1e-4;q=np.round((P-lo)/(hi-lo)*65535).astype(np.uint16);h=(u*np.array([1,1])).astype(np.float16);h[:,1]=(1-u[:,1]).astype(np.float16)
    rec=np.zeros(n,dtype=[('p','<u2',3),('l','u1'),('e','u1'),('n','i1',2),('a','u1',2),('u','<f2',2),('v','<u2',2)]);rec['p']=q;rec['l']=LL[ml];rec['e']=np.clip(EE[ml]*20,0,255);rec['n']=octn(nn);rec['a'][:,0]=255 if ao is None else np.clip(ao*255,0,255);rec['u']=h
    if uv1 is not None:rec['v']=np.clip(np.round(uv1*65535),0,65535)
    U,inv=np.unique(rec,return_inverse=True);first=np.full(len(U),1<<30);tt=inv[t];np.minimum.at(first,tt,np.arange(len(tt)));order=np.argsort(first,kind='stable');rk=np.empty_like(order);rk[order]=np.arange(len(order));keep=int((first<(1<<30)).sum());idx=rk[tt];U=U[order][:keep]
    return dict(v=add(np.frombuffer(U.tobytes(),np.uint8)),n=keep,i=add(idx.astype(np.uint32)),lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi])
uv1=np.empty(len(ob.data.loops)*2,np.float32);ob.data.uv_layers['LM'].data.foreach_get('uv',uv1);uv1=uv1.reshape(-1,2)
def chunks(me,co,t):
    # 三角形照「區塊、物品」排好：畫的時候一區一區略過看不到的，物品也變成連續的一段
    n=len(me.loop_triangles);pi=np.empty(n,np.int32);me.loop_triangles.foreach_get('polygon_index',pi);g=np.empty(len(me.polygons),np.int32);me.attributes['gid'].data.foreach_get('value',g);g=g[pi];tv=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('vertices',tv);P=co[tv].reshape(-1,3,3);c=P.mean(1)
    N=len(w.objs)+1;cen=np.stack([np.bincount(g,c[:,k],N)/np.maximum(np.bincount(g,minlength=N),1) for k in range(3)],1);c=np.where((g>0)[:,None],cen[g],c);cs=3.;k=np.floor(c[:,0]/cs).astype(int)*64+np.floor(c[:,1]/cs).astype(int);o=np.lexsort((np.arange(n),g,k));k,g,P=k[o],g[o],P[o]
    b=np.flatnonzero(np.r_[True,k[1:]!=k[:-1],True]);J['ch']=[[int(a),int(z-a),*[round(float(x),2) for x in P[a:z].min((0,1))],*[round(float(x),2) for x in P[a:z].max((0,1))]] for a,z in zip(b[:-1],b[1:])]
    J['objs']=[]
    for i,q in enumerate(w.objs):
        s=np.flatnonzero(g==i+1)
        if not len(s):continue
        assert s[-1]-s[0]+1==len(s),q
        r=[q['name'],int(s[0]),int(len(s)),round(q['rot']-90,1)]
        if q['rots']:assert len(s)%len(q['rots'])==0,(q['name'],len(s),len(q['rots']));r.append(q['rots'])
        J['objs'].append(r)
    log('可變的靜態物品',sum(len(r[4]) if len(r)>4 else 1 for r in J['objs']),'區塊',len(J['ch']));return t.reshape(-1,3)[o].ravel()
J={};J.update(size=[w.X,w.Y,w.Z],sky=[geo(o.data,np.array(o.matrix_world)) for o in skyobj],props=[],inst=[],grid=gn,g0=.12,env=list(w.env),spawn=getattr(w,'spawn',None));J['ml']=getattr(w,'ml',0);J['halls']=getattr(w,'halls',None);J['doors']=getattr(w,'doors',None);J['st']=geo(ob.data,np.array(ob.matrix_world),uv1,None,True)
for k,p in w.props.items():
    g=geo(p['me2'],np.eye(4),None,p['ao']);g.update(k=k,name=p['label'],dim=[round(x,3) for x in p['dim']],foot=add((np.clip(p['foot'][0],0,1)*255).astype(np.uint8)),fz=round(p['foot'][1],3));J['props'].append(g)
ks=list(w.props)
for k,o in w.inst:J['inst'].append([ks.index(k),*[round(v,3) for v in o.location],round(o.rotation_euler[2],3)])
c0=pb.mean(3);c1=np.stack([(pb[...,0,:]-pb[...,1,:])/2,(pb[...,2,:]-pb[...,3,:])/2,(pb[...,4,:]-pb[...,5,:])/2],-1)  # [z,y,x,rgb,(xyz)]
sh=np.concatenate([c0[...,None],c1],-1);J['sh']=add(sh.transpose(3,0,1,2,4).astype(np.float16))   # r,g,b 各一張 3D（c0,cx,cy,cz）
# 體素（走路用 0.1m）
vs=.1;vn=[int(round(w.X/vs)),int(round(w.Y/vs)),int(math.ceil(w.Z/vs))];VX=np.zeros(vn[::-1],bool)
def vox(T):
    a=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2;n=np.clip((a*2200).astype(int)+4,4,3000000);ix=np.repeat(np.arange(len(T)),n);r=np.random.default_rng(1).random((len(ix),2));s=np.sqrt(r[:,0]);P=T[ix,0]*(1-s)[:,None]+T[ix,1]*(s*(1-r[:,1]))[:,None]+T[ix,2]*(s*r[:,1])[:,None];c=np.floor(P/vs+1e-6).astype(int);m=np.all((c>=0)&(c<vn),1)&(P[:,2]>.035)
    cnt=np.zeros(vn[::-1],np.int32);np.add.at(cnt,(c[m,2],c[m,1],c[m,0]),1);return cnt>2
for T in TS:VX|=vox(T)
J['ivx']=[add(np.flatnonzero(vox(T).ravel()).astype(np.uint32)) for T in TP]   # 每個可搬走的道具各佔哪些格
J['vox']=add(np.packbits(VX.ravel(),bitorder='little'));J['vn']=vn;J['np']=len(TP)
# 層：大圖 A、小圖 B
LA=[L for L in w.lay.values() if L.big];LB=[L for L in w.lay.values() if not L.big]
used_ids=set(m['L'] for o in [ob]+skyobj+[bpy.data.objects.new('x',p['me2']) for p in w.props.values()] for m in o.data.materials);LA=[L for L in LA if L.id in used_ids];LB=[L for L in LB if L.id in used_ids]
rm=np.full(256,255);
for i,L in enumerate(LA+LB):rm[L.id]=i
J['remap']=[int(x) for x in rm[:len(w.lay)]];J['nA']=len(LA);J['nB']=len(LB);J['keys']=[L.key for L in LA+LB]
def sheet(Ls,z,f,q,cols=4):
    rows=math.ceil(len(Ls)/cols);D=np.zeros((rows*z,cols*z,4),np.float32);D[...,3]=1;N=np.zeros((rows*z,cols*z,3),np.float32)
    for i,L in enumerate(Ls):
        y,x=i//cols*z,i%cols*z;D[y:y+z,x:x+z,:3]=L.d
        if L.a is not None:D[y:y+z,x:x+z,3]=L.a
        N[y:y+z,x:x+z,0]=L.n[...,0];N[y:y+z,x:x+z,1]=L.n[...,1];N[y:y+z,x:x+z,2]=np.where(L.m>.5,.5+.5*L.r,.5*L.r)
    u8=lambda a:(np.clip(a,0,1)*255+.5).astype(np.uint8);hasA=any(L.a is not None for L in Ls);I=Image.fromarray(u8(D) if hasA else u8(D[...,:3]));I.save(OUT+f+'d.webp',quality=q,method=6,exact=True,alpha_quality=80);n=Image.fromarray(u8(N));n=n.resize((n.width//2,n.height//2),Image.LANCZOS) if z==1024 else n.resize((n.width*3//4,n.height*3//4),Image.LANCZOS) if 0 else n;n.save(OUT+f+'n.webp',quality=q-8,method=6)
sheet(LA,1024,'a',80);sheet(LB,512,'b',80)
hd=json.dumps(J,separators=(',',':')).encode();hd+=b' '*(-len(hd)%4);raw=struct.pack('<I',len(hd))+hd+b''.join(blob);z=zlib.compressobj(9,zlib.DEFLATED,-15);open(OUT+'geo.bin','wb').write(z.compress(raw)+z.flush());log('幾何',len(raw)//1024,'KB →',os.path.getsize(OUT+'geo.bin')//1024,'KB');log('完成')
