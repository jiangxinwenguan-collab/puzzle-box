# 尋寶小鎮的房子、樹、攤位、路燈、橋：python -I town.py 名稱,名稱 模式(d 白天|s 雪|n 夜) 輸出資料夾 [格子大小] [取樣]
import bpy,bmesh,sys,math,random,os
from mathutils import Vector as V,Matrix
import numpy as np
NM=sys.argv[1].split(',');MODE=sys.argv[2];OUT=sys.argv[3];PX=int(sys.argv[4]) if len(sys.argv)>4 else 352;SP=int(sys.argv[5]) if len(sys.argv)>5 else 48
T=os.environ.get('TXD','/tmp/bl/');os.makedirs(OUT,exist_ok=True)
SNOW=MODE=='s';NIGHT=MODE=='n'
def rgb(h):
    h=h.lstrip('#');return tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))
class B:
    """每種材質一個網格；面會自動算貼圖座標（公尺）"""
    def __init__(s):s.m={}
    def poly(s,mat,P,out=None):
        P=[V(p) for p in P];n=(P[1]-P[0]).cross(P[2]-P[0]).normalized()
        if out is not None and n.dot(V(out))<0:P.reverse();n=-n
        t=V((0,0,1)).cross(n);t=V((1,0,0)) if t.length<.05 else t.normalized();b=n.cross(t)
        d=s.m.setdefault(mat,([],[],[]));i=len(d[0]);d[0].extend(P);d[1].append(list(range(i,i+len(P))));d[2].extend((p.dot(t),p.dot(b)) for p in P)
    def box(s,mat,c,h,M=None,top=None):
        M=M or Matrix.Identity(4);c=V(c);h=V(h)
        v=lambda a,b,d:M@(c+V((a*h.x,b*h.y,d*h.z)))
        F=[((-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)),((1,1,-1),(-1,1,-1),(-1,1,1),(1,1,1)),((1,-1,-1),(1,1,-1),(1,1,1),(1,-1,1)),((-1,1,-1),(-1,-1,-1),(-1,-1,1),(-1,1,1)),((-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)),((-1,1,-1),(1,1,-1),(1,-1,-1),(-1,-1,-1))]
        for i,f in enumerate(F):s.poly(top if top and i==4 else mat,[v(*q) for q in f])
    def cyl(s,mat,a,b,r,r2=None,n=14,cap=True):
        a=V(a);b=V(b);r2=r if r2 is None else r2;d=(b-a).normalized();u=d.cross(V((0,0,1)) if abs(d.z)<.9 else V((1,0,0))).normalized();w=d.cross(u)
        R=lambda o,q,i:o+(u*math.cos(i/n*6.2832)+w*math.sin(i/n*6.2832))*q
        for i in range(n):
            m=(a+b)/2;o=R(V((0,0,0)),1,i+.5)
            if r2<.001:s.poly(mat,[R(a,r,i),R(a,r,i+1),b],o)
            else:s.poly(mat,[R(a,r,i),R(a,r,i+1),R(b,r2,i+1),R(b,r2,i)],o)
        if cap:
            s.poly(mat,[R(a,r,i) for i in range(n)],-d)
            if r2>.001:s.poly(mat,[R(b,r2,i) for i in range(n)],d)
    def ball(s,mat,c,r,n=10):
        c=V(c);r=V((r,r,r)) if not hasattr(r,'__len__') else V(r)
        p=lambda i,j:c+V((math.sin(i/n*math.pi)*math.cos(j/n*math.pi)*r.x,math.sin(i/n*math.pi)*math.sin(j/n*math.pi)*r.y,math.cos(i/n*math.pi)*r.z))
        for i in range(n):
            for j in range(2*n):
                q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];q=q[1:] if i==0 else q[:3] if i==n-1 else q
                s.poly(mat,q,(sum(q,V((0,0,0)))/len(q)-c))
    def leaves(s,mat,c,r,n,sz,rn):
        c=V(c);r=V(r)
        for _ in range(n):
            d=V((rn.gauss(0,1),rn.gauss(0,1),rn.gauss(0,1))).normalized();p=c+V((d.x*r.x,d.y*r.y,d.z*r.z))*(.55+.5*rn.random()**.5);a=(d+V((rn.gauss(0,.6),rn.gauss(0,.6),rn.gauss(0,.6)+.3))).normalized();u=a.orthogonal().normalized();w=a.cross(u);t=rn.random()*6.28;e=u*math.cos(t)+w*math.sin(t);f=a.cross(e);k=sz*(.7+.6*rn.random())
            s.poly(mat,[p-e*k,p+f*k*.55,p+e*k,p-f*k*.55])
    def done(s,M=None):
        L=[]
        for k,(v,f,uv) in s.m.items():
            me=bpy.data.meshes.new(k);me.from_pydata([tuple(p) for p in v],[],f);l=me.uv_layers.new();l.data.foreach_set('uv',np.array([uv[i] for q in f for i in q],'f').ravel());me.materials.append(mat(k))
            o=bpy.data.objects.new(k,me);bpy.context.collection.objects.link(o)
            if M:o.matrix_world=M
            if k.startswith('@'):
                bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005);bm.to_mesh(me);bm.free()
                for p in me.polygons:p.use_smooth=True
            L.append(o)
        return L
MATS={}
# 名稱寫法：貼圖名:顏色:每公尺幾張:保留原色比例；純色寫 =顏色:粗糙度:金屬；發光寫 *顏色:亮度
def mat(k0):
    if k0 in MATS:return MATS[k0]
    k=k0.lstrip('@');m=bpy.data.materials.new(k0);m.use_nodes=True;N=m.node_tree.nodes;K=m.node_tree.links;b=N['Principled BSDF'];MATS[k0]=m
    if k[0]=='*':
        q=k[1:].split(':');c=rgb(q[0]);b.inputs['Base Color'].default_value=(*c,1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=float(q[1]);return m
    bc=b.inputs['Base Color']
    if k[0]=='=':
        q=k[1:].split(':');col=N.new('ShaderNodeRGB');col.outputs[0].default_value=(*rgb(q[0]),1);src=col.outputs[0];b.inputs['Roughness'].default_value=float(q[1]) if len(q)>1 else .6;b.inputs['Metallic'].default_value=float(q[2]) if len(q)>2 else 0
        if len(q)>3:  # 葉子：每片深淺不一、透光
            g=N.new('ShaderNodeNewGeometry');h=N.new('ShaderNodeHueSaturation');r=N.new('ShaderNodeMapRange');r.inputs[3].default_value=.55;r.inputs[4].default_value=1.5;K.new(g.outputs['Random Per Island'],r.inputs[0]);K.new(r.outputs[0],h.inputs['Value']);r2=N.new('ShaderNodeMapRange');r2.inputs[3].default_value=.47;r2.inputs[4].default_value=.53;K.new(g.outputs['Random Per Island'],r2.inputs[0]);K.new(r2.outputs[0],h.inputs['Hue']);K.new(src,h.inputs['Color']);src=h.outputs[0];b.inputs['Transmission Weight'].default_value=0;b.inputs['Subsurface Weight'].default_value=.25;b.inputs['Subsurface Radius'].default_value=(.05,.05,.02)
    else:
        t,c,sc,keep=(k.split(':')+['#ffffff','1','1'])[:4] if k.count(':')<3 else k.split(':');sc=float(sc);keep=float(keep);uv=N.new('ShaderNodeUVMap');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc,sc,1);K.new(uv.outputs[0],mp.inputs[0])
        def im(s,nc):
            p=f'{T}tx/{t}-{s}.jpg'
            if not os.path.exists(p):return None
            i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(p,check_existing=True)
            if nc:i.image.colorspace_settings.name='Non-Color'
            K.new(mp.outputs[0],i.inputs[0]);return i
        d=im('Diffuse',0);h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=keep;K.new(d.outputs[0],h.inputs['Color'])
        import PIL.Image as PI
        a=np.asarray(PI.open(f'{T}tx/{t}-Diffuse.jpg').convert('RGB').resize((64,64)),'f')/255;av=max(.02,float((a**2.2).mean()));h.inputs['Value'].default_value=1 if keep>=1 else .62/av*.8
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;K.new(h.outputs[0],x.inputs[6]);x.inputs[7].default_value=(*rgb(c),1);src=x.outputs[2]
        n=im('nor_gl',1)
        if n:nm=N.new('ShaderNodeNormalMap');nm.inputs[0].default_value=1.2;K.new(n.outputs[0],nm.inputs[1]);K.new(nm.outputs[0],b.inputs['Normal'])
        r=im('Rough',1)
        if r:K.new(r.outputs[0],b.inputs['Roughness'])
    if SNOW:
        g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');K.new(g.outputs['True Normal'],s.inputs[0]);no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3;no.inputs['Detail'].default_value=6;tc=N.new('ShaderNodeTexCoord');K.new(tc.outputs['Object'],no.inputs['Vector']);a=N.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.55;K.new(no.outputs[0],a.inputs[0]);K.new(s.outputs[2],a.inputs[2]);r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=.72;r.inputs[2].default_value=.8;K.new(a.outputs[0],r.inputs[0]);x=N.new('ShaderNodeMix');x.data_type='RGBA';K.new(r.outputs[0],x.inputs[0]);K.new(src,x.inputs[6]);x.inputs[7].default_value=(.86,.9,.97,1);src=x.outputs[2]
    K.new(src,bc);return m
GL='*#ff9434:3.2' if NIGHT else '=#1c2c3c:.06:.3'
class Fr:
    """牆面座標：u 向右、z 向上、o 向外"""
    def __init__(s,b,o,r):s.b=b;o=V(o);r=V(r).normalized();z=V((0,0,1));n=r.cross(z);s.M=Matrix(((r.x,-n.x,z.x,o.x),(r.y,-n.y,z.y,o.y),(r.z,-n.z,z.z,o.z),(0,0,0,1)))
    def box(s,m,u,z,w,h,o0,o1):s.b.box(m,(u,-(o0+o1)/2,z),(w/2,(o1-o0)/2,h/2),s.M)
    def p(s,u,z,o):return s.M@V((u,-o,z))
WH='=#f2ede0:.5'
def win(F,u,z,w,h,rn,sh=None,fl=None,fr=WH,arch=0,sur=None,nx=2,nz=3):
    if sur:F.box(sur,u,z,w+.3,h+.26,0,.05)
    F.box(fr,u,z,w+.14,h+.14,0,.07);F.box(GL,u,z,w,h,.0,.075)
    for i in range(1,nx):F.box(fr,u-w/2+w*i/nx,z,.035,h,.0,.1)
    for i in range(1,nz):F.box(fr,u,z-h/2+h*i/nz,w,.03,0,.095)
    if not NIGHT:  # 窗簾
        for s in(-1,1):F.box('=#e8dcc4:.9',u+s*w*.36,z,w*.2,h*.98,.0,.078)
    F.box(fr,u,z-h/2-.1,w+.3,.07,0,.17)
    if sh:
        for s in(-1,1):
            F.box(sh,u+s*(w/2+.07+w*.27),z,w*.5,h+.1,.02,.08)
            for i in range(7):F.box(sh,u+s*(w/2+.07+w*.27),z-h/2+h*(i+.5)/7,w*.4,h/7*.55,.08,.1)
    if fl:
        F.box('=#6a3c20:.8',u,z-h/2-.24,w+.2,.2,.06,.34);p=F.p(u,z-h/2-.1,.22);R=(F.M.to_3x3()@V((w/2+.12,.16,.16)));R=(abs(R.x),abs(R.y),.17)
        F.b.leaves('=#3f7a2c:.6:0:1',p,R,170,.05,rn);F.b.leaves(f'={fl}:.5:0:1',p+V((0,0,.06)),R,120,.045,rn)
def door(F,u,w,h,rn,col='#7a3a22',sur='=#d8cfc0:.8',arch=0,lamp=1,z0=.12):
    F.box(sur,u,z0+h/2,w+.34,h+.3,0,.07);F.box(f'weathered_planks:{col}:1.2:.2',u,z0+h/2,w,h,0,.11)
    for i in range(3):F.box(f'={col}:.5',u,z0+h*(.2+.3*i),w*.72,h*.2,.1,.13)
    F.box(GL,u,z0+h*.86,w*.6,h*.14,.1,.14);F.box('=#d8b050:.3:1',u+w*.36,z0+h*.46,.06,.06,.12,.2)
    F.box('=#b8b0a4:.9',u,.06,w+.7,.14,0,.55);F.box('=#a8a094:.9',u,.02,w+1,.08,0,.85)
    if lamp:
        x=u+w/2+.38;F.box('=#1a1a1e:.4:.8',x,z0+h*.86,.05,.05,0,.22);F.box('=#1a1a1e:.4:.8',x,z0+h*.86+.02,.16,.04,.14,.3);F.box('*#ffc060:'+('30' if NIGHT else '1.2'),x,z0+h*.86-.1,.11,.18,.165,.275)
def gable(b,W,D,z,h,rm,wm,ov=.28,ax='x',th=.11,tr='=#f2ede0:.5',sn=True):
    """人字屋頂。ax='x' 屋脊左右走（正面看到屋面）；'y' 屋脊前後走（正面看到三角牆）"""
    X,Y=(W,D) if ax=='x' else (D,W);R=lambda x,y,q:(x,y,q) if ax=='x' else (-y,x,q);k=h/(Y/2)
    for s in(-1,1):b.poly(wm,[R(s*X/2,-Y/2,z),R(s*X/2,Y/2,z),R(s*X/2,0,z+h)],R(s,0,0))
    e=ov;tr='=#8a6a38:.9' if 'thatch' in rm else tr
    for s in(-1,1):
        a=[R(-X/2-e,s*(Y/2+e),z-k*e),R(X/2+e,s*(Y/2+e),z-k*e),R(X/2+e,0,z+h),R(-X/2-e,0,z+h)];n=V(R(0,s*k,1)).normalized();up=[tuple(V(p)+n*th) for p in a];b.poly(rm,up,n);b.poly('=#5a3a24:.8',a,-n)
        for i in range(4):j=(i+1)%4;b.poly(tr if i!=0 else '=#5a3a24:.8',[a[i],a[j],up[j],up[i]],V(a[i])+V(a[j])-V(a[(i+2)%4])-V(a[(i+3)%4]))
        if SNOW and sn:
            q=[V(p)+n*th for p in a];c=sum(q,V((0,0,0)))/4;slab(b,[c+(p-c)*.95 for p in q],n,.13)
    b.cyl('=#8a3a22:.8' if 'clay' in rm else '=#3a4048:.7' if 'thatch' not in rm else '=#8a6a38:.9',R(-X/2-e,0,z+h+th*.9),R(X/2+e,0,z+h+th*.9),.09)
def slab(b,q,n,t):
    N=14;rn=random.Random(5);g=[[None]*(N+1) for _ in range(N+1)]
    for i in range(N+1):
        for j in range(N+1):
            u,v=i/N,j/N;p=(q[0]*(1-u)+q[1]*u)*(1-v)+(q[3]*(1-u)+q[2]*u)*v;e=min(u,1-u,v,1-v)*N;g[i][j]=p+n*(t*min(1,(e/1.6)**.5)*(1+.25*rn.gauss(0,.5))if e>0 else 0)
    for i in range(N):
        for j in range(N):b.poly('@=#eef3fb:.7',[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]],n)
def chim(b,x,y,z,h,m='brick_wall_10:#ffffff:.6:1'):
    b.box(m,(x,y,z+h/2),(.26,.26,h/2));b.box('=#b0a698:.9',(x,y,z+h),(.33,.33,.06))
    for s in(-.11,.11):b.cyl('=#a8522e:.8',(x+s,y,z+h),(x+s,y,z+h+.3),.08)
    if SNOW:b.ball('@=#eef3fb:.7',(x,y,z+h+.07),(.33,.33,.12))
def walls(b,m,W,D,z0,z1,cx=0,cy=0):b.box(m,(cx,cy,(z0+z1)/2),(W/2,D/2,(z1-z0)/2))
def dorm(b,x,y,z,w,h,d,rm,wm,rn,sh=None):
    """老虎窗"""
    F=Fr(b,(x,y,0),(1,0,0));b.box(wm,(x,y+d/2,z+h/2),(w/2,d/2,h/2));win(F,0,z+h*.5,w*.56,h*.66,rn,nz=2);k=w*.42
    for s in(-1,1):
        a=[(x+s*(w/2+.14),y-.16,z+h-.1),(x+s*(w/2+.14),y+d,z+h-.1),(x,y+d,z+h+k),(x,y-.16,z+h+k)];n=V((s*k,0,w/2)).normalized();up=[tuple(V(p)+n*.08) for p in a];b.poly(rm,up,n);b.poly('=#5a3a24:.8',a,-n);b.poly(WH,[a[0],a[3],up[3],up[0]],(0,-1,0));b.poly(WH,[a[0],a[1],up[1],up[0]],(s,0,-.3))
        if SNOW:q=[V(p) for p in up];c=sum(q,V((0,0,0)))/4;slab(b,[c+(p-c)*.95 for p in q],n,.09)
    b.poly(wm,[(x-w/2,y,z+h),(x+w/2,y,z+h),(x,y,z+h+k)],(0,-1,0))
def timber(F,W,z0,z1,n,c='#4a2c1a',diag=1):
    m=f'weathered_planks:{c}:.9:.2';t=.13
    for z in(z0+t/2,z1-t/2):F.box(m,0,z,W+.06,t+.03,0,.06)
    for i in range(n+1):F.box(m,-W/2+W*i/n,(z0+z1)/2,t,z1-z0,0,.05)
def stones(b,W,D,h=.45,m='old_stone_wall_02:#ffffff:.4:1'):b.box(m,(0,0,h/2),(W/2+.06,D/2+.06,h/2))
def bush(b,x,y,r,rn,fl=None,c='#3c7028'):
    b.ball('=#22401a:.9',(x,y,r*.7),(r*.8,r*.8,r*.66),8);b.leaves(f'={c}:.6:0:1',(x,y,r*.75),(r,r,r*.85),int(900*r),.075,rn)
    if fl:b.leaves(f'={fl}:.5:0:1',(x,y,r*.8),(r*1.02,r*1.02,r*.87),int(200*r),.055,rn)
def ivy(F,u0,u1,z0,z1,n,rn,fl=None):
    for _ in range(n):
        u=u0+(u1-u0)*rn.random();z=z0+(z1-z0)*rn.random()**1.4;p=F.p(u+.3*math.sin(z*3),z,.1);F.b.leaves('=#3c7028:.6:0:1',p,(.16,.16,.16),16,.065,rn)
        if fl and rn.random()<.5:F.b.leaves(f'={fl}:.5:0:1',p+V((0,-.06,0)),(.15,.1,.15),6,.055,rn)
def awn(F,u,z,w,d,c1,c2='#f6f0e2',n=10,h=.55):
    for i in range(n):
        a=u-w/2+w*i/n;e=a+w/n;m=f'={(c1,c2)[i%2]}:.85';F.b.poly(m,[F.p(a,z,.05),F.p(e,z,.05),F.p(e,z-h,d),F.p(a,z-h,d)],(0,0,1))
        k=5;q=[F.p(a+(e-a)*j/k,z-h-.16*math.sin(j/k*math.pi)-.06,d) for j in range(k+1)];F.b.poly(m,[F.p(a,z-h,d)]+q+[F.p(e,z-h,d)])
def crate(b,x,y,z,w,d,c,rn,n=14,r=.075):
    m='weathered_planks:#c89a64:1.4:.4';b.box(m,(x,y,z+.03),(w/2,d/2,.03))
    for s in(-1,1):
        for k in(.06,.17):b.box(m,(x,y+s*d/2,z+k),(w/2,.015,.045));b.box(m,(x+s*w/2,y,z+k),(.015,d/2,.045))
    for i in range(n):b.ball(f'@={c}:.35',(x+(rn.random()-.5)*(w-.16),y+(rn.random()-.5)*(d-.16),z+.14+.06*rn.random()),r*(.85+.3*rn.random()),7)
CLAY='clay_roof_tiles_02:#f0d4bc:.42:1';SLATE='roof_slates_02:#c8d4e8:.42:1';THATCH='thatch_roof_angled:#fff0cc:.4:1.1';GREY='grey_roof_tiles:#ffffff:.42:1'
PL=lambda c:f'painted_plaster_wall:{c}:.35:.15'
STONE='old_stone_wall_02:#fff4e4:.38:1';BRICK='brick_wall_10:#ffffff:.42:1'
def house(k):
    b=B();rn=random.Random(k*7+3)
    if k==0: # 半木造，人字正面
        W,D=4.2,4.4;wm=PL('#fff0d0');stones(b,W,D,.6);walls(b,wm,W,D,0,2.4);walls(b,wm,W+.4,D+.3,2.4,4.5);gable(b,W+.4,D+.3,4.5,2.7,CLAY,wm,.34,'y')
        F=Fr(b,(0,-D/2,0),(1,0,0));G=Fr(b,(0,-D/2-.15,0),(1,0,0));S=Fr(b,(W/2,0,0),(0,1,0));S2=Fr(b,(W/2+.2,0,0),(0,1,0))
        timber(G,W+.4,2.4,4.55,5);timber(S2,D+.3,2.4,4.55,5);timber(S,D,.6,2.4,4);timber(F,W,.6,2.4,4)
        m='weathered_planks:#4a2c1a:.9:.2'
        for s in(-1,1):
            F.b.box(m,(0,0,0),(.07,.05,1.35),G.M@Matrix.Translation((s*.95,-.05,5.45))@Matrix.Rotation(s*-.62,4,'Y'))
        G.box(m,0,5.2,3.3,.13,0,.07);door(F,-1,1.05,1.95,rn,'#3a6a4a');win(F,1.05,1.55,1.2,1,rn,fl='#e0344a');win(G,-1.15,3.5,.9,1.05,rn,'=#3a6a4a:.6','#ff5a7a');win(G,1.15,3.5,.9,1.05,rn,'=#3a6a4a:.6','#ff5a7a');win(G,0,5.75,.6,.7,rn,nz=2);win(S2,-.9,3.5,.9,1,rn);win(S2,1.1,3.5,.9,1,rn);win(S,0,1.6,1,1,rn);chim(b,-1.2,.9,5.6,1.7);bush(b,2.5,-2.2,.42,rn,'#ff7ab0');bush(b,.3,-2.6,.3,rn,'#ffd040')
    if k==1: # 紅磚排屋、老虎窗
        W,D=5.2,3.8;wm=BRICK;walls(b,wm,W,D,0,4.6);stones(b,W,D,.5,'=#cfc6b6:.9');gable(b,W,D,4.6,2.2,SLATE,wm,.25,'x');F=Fr(b,(0,-D/2,0),(1,0,0));S=Fr(b,(W/2,0,0),(0,1,0))
        F.box(WH,0,4.5,W+.2,.16,0,.14);F.box('=#d8cfc0:.8',0,2.45,W,.14,0,.06);door(F,0,1.1,2,rn,'#1f3f6a',WH)
        for u in(-1.7,1.7):win(F,u,1.5,1.05,1.2,rn,sur='=#d8cfc0:.8',fl='#ffffff');win(F,u,3.5,.95,1.15,rn,sur='=#d8cfc0:.8')
        win(F,0,3.5,.95,1.15,rn,sur='=#d8cfc0:.8');win(S,0,3.5,.9,1.1,rn,sur='=#d8cfc0:.8');win(S,0,1.5,.9,1.1,rn,sur='=#d8cfc0:.8')
        for u in(-1.35,1.35):dorm(b,u,-D/2+.25,5.0,1.1,1,1.3,SLATE,PL('#f4f0e6'),rn)
        chim(b,-2.1,0,6.2,1.2);chim(b,2.1,0,6.2,1.2);ivy(F,-2.6,-1.9,.3,4.3,46,rn)
        for s in(-1,1):bush(b,s*.95,-2.35,.27,rn)
    if k==2: # 茅草石屋
        W,D=5,4;wm=STONE;walls(b,wm,W,D,0,2.9);gable(b,W,D,2.9,2.3,THATCH,wm,.38,'x',.34);dorm(b,.1,-D/2+.35,3.1,1.3,.85,1.2,THATCH,wm,rn);F=Fr(b,(0,-D/2,0),(1,0,0));S=Fr(b,(W/2,0,0),(0,1,0));door(F,.1,1.05,1.9,rn,'#4a7ab0','=#e8dcc4:.9')
        for u in(-1.6,1.75):win(F,u,1.45,1,.9,rn,'=#4a7ab0:.6','#f04a8a',nx=3,nz=2)
        win(S,0,1.4,.9,.9,rn);win(S,0,3.3,.7,.7,rn,nz=2);chim(b,1.7,.2,4.4,1.5,STONE);ivy(F,-.75,-.45,.2,2.5,26,rn,'#ff6a9a');ivy(F,.8,1.05,.2,2.5,26,rn,'#ff6a9a');ivy(F,-.7,1,2.3,2.6,24,rn,'#ff6a9a');bush(b,-2.3,-2.4,.4,rn,'#b070e0');bush(b,1.9,-2.5,.36,rn,'#ffd040')
    if k==3: # 地中海白牆
        W,D=4.8,4.2;wm=PL('#fffdf4');walls(b,wm,W,D,0,4.3);walls(b,wm,2,2.2,0,2.6,-2.9,-.4);hip(b,W,D,4.3,1.25,CLAY);hip(b,2,2.2,2.6,.7,CLAY,-2.9,-.4);F=Fr(b,(0,-D/2,0),(1,0,0));S=Fr(b,(W/2,0,0),(0,1,0));A=Fr(b,(-2.9,-1.5,0),(1,0,0));c='=#2a7ab8:.5'
        door(F,-.3,1.1,1.95,rn,'#2a7ab8','=#f0d8a8:.9');win(F,1.5,1.5,.9,1.1,rn,c,'#ff4a6a');win(F,-1.2,3.3,.85,1,rn,c);win(F,1.3,3.25,1,1.5,rn,c,nz=4);win(A,0,1.4,.8,.9,rn,c,'#ff4a6a');win(S,0,3.3,.9,1,rn,c);win(S,0,1.5,.9,1,rn,c)
        F.box('=#d8cfc0:.8',1.3,2.42,2.1,.12,0,.75)
        for i in range(12):F.box('=#1e1e22:.4:.8',.3+i*2/11,2.85,.03,.75,.68,.71)
        F.box('=#1e1e22:.4:.8',1.3,3.22,2.05,.05,.66,.73);ivy(F,-2.3,-1.7,.2,3.9,46,rn,'#e040b0');ivy(F,-2.2,.2,3.95,4.2,24,rn,'#e040b0')
        for x in(.55,-1.25):b.cyl('=#b85a34:.8',(x,-2.45,0),(x,-2.45,.4),.17,.24);bush2(b,x,-2.45,.4,rn)
    if k==4: # 麵包店
        W,D=5.2,4;wm=PL('#ffc98a');walls(b,wm,W,D,0,4.5);stones(b,W,D,.45,'=#8a5a3a:.8');gable(b,W,D,4.5,2.1,'clay_roof_tiles_02:#c8b0a0:.42:.9',wm,.28,'x');F=Fr(b,(0,-D/2,0),(1,0,0));S=Fr(b,(W/2,0,0),(0,1,0));gr='=#1f5a4a:.5'
        F.box(gr,0,1.35,W-.2,2.3,0,.06);win(F,-1.35,1.35,2,1.35,rn,fr=gr,nx=3,nz=2);win(F,1.9,1.35,.9,1.35,rn,fr=gr,nz=2);door(F,.65,1,1.95,rn,'#1f5a4a',gr,lamp=0);F.box('=#163f34:.5',0,2.62,W-.1,.42,0,.12);F.box('=#e8c060:.3:1',-.1,2.62,2.2,.14,.1,.14);awn(F,0,2.42,W,1.15,'#d83a3a')
        for i in range(9):b.ball('@=#c8803a:.6',(-2.15+i*.2,-D/2-.1,.86+.05*(i%2)),(.1,.07,.07),7)
        for u in(-1.6,0,1.6):win(F,u,3.6,.85,1.05,rn,'=#8a3a2a:.6','#ffffff' if u else '#ff8a3a')
        win(S,0,3.6,.9,1,rn,'=#8a3a2a:.6');dorm(b,0,-D/2+.3,4.95,1.2,.95,1.3,'clay_roof_tiles_02:#c8b0a0:.42:.9',wm,rn);chim(b,1.7,.3,5.8,1.2)
        crate(b,-1.9,-2.75,.25,.8,.5,'#c8803a',rn,16,.09);b.box('weathered_planks:#8a5a34:1:.3',(-1.9,-2.75,.12),(.42,.27,.12));crate(b,2,-2.7,0,.7,.5,'#e0a04a',rn,14,.09)
        F.box('=#1e1e22:.4:.8',-2.5,3.0,.05,.05,0,.8);b.cyl('=#e8c060:.4:.6',(-2.5,-D/2-.6,2.62),(-2.45,-D/2-.6,2.62),.28,.28,20)
    if k==5: # 圓塔
        W,D=3.9,3.8;wm=PL('#e8dcf4');walls(b,wm,W,D,0,4.2,.5);gable2(b,W,D,4.2,2.5,GREY,wm,.5);b.cyl('@'+wm,(-1.7,-1.5,0),(-1.7,-1.5,5.6),1.15,n=28);b.cyl('=#d8cfc0:.8',(-1.7,-1.5,0),(-1.7,-1.5,.5),1.22,n=28);b.cyl('=#d8cfc0:.8',(-1.7,-1.5,5.5),(-1.7,-1.5,5.66),1.26,n=28);cone(b,-1.7,-1.5,5.66,1.5,2.9,GREY);b.cyl('=#e8c060:.3:1',(-1.7,-1.5,8.4),(-1.7,-1.5,9),.03);b.ball('@=#e8c060:.3:1',(-1.7,-1.5,8.65),.1)
        F=Fr(b,(.5,-D/2,0),(1,0,0));S=Fr(b,(W/2+.5,0,0),(0,1,0));door(F,.35,1.05,1.95,rn,'#6a3a8a');win(F,1.45,1.5,.7,1.1,rn);win(F,.3,3.3,.85,1.05,rn,'=#6a3a8a:.6','#ffd040');win(F,1.45,3.3,.6,1.05,rn);win(S,0,3.3,.9,1,rn,'=#6a3a8a:.6');win(S,0,1.5,.9,1,rn)
        for z in(1.6,3.2,4.75):
            for a in(-.5,.55):Q=Fr(b,(-1.7+1.12*math.sin(a),-1.5-1.12*math.cos(a),0),(math.cos(a),math.sin(a),0));win(Q,0,z,.5,.85,rn,nz=3)
        chim(b,1.6,.6,5.6,1.5);bush(b,-2.9,-2.3,.35,rn,'#ff7ab0');bush(b,2.5,-2.2,.38,rn)
    if k==6: # 階梯山牆（運河屋）
        W,D=3.9,4.2;wm=PL('#9ad8c8');walls(b,wm,W,D,0,5.1);stones(b,W,D,.5,'=#cfc6b6:.9');gable(b,W-.2,D-.2,5.1,2.5,CLAY,wm,0,'y');F=Fr(b,(0,-D/2,0),(1,0,0));S=Fr(b,(W/2,0,0),(0,1,0))
        for i in range(5):w=W-i*.78;F.box(wm,0,5.1+i*.56+.28,w,.56,-.12,.1);F.box(WH,0,5.1+i*.56+.6,w+.14,.1,-.16,.15)
        F.box(WH,0,5.1+2.86,.5,.1,-.16,.15);door(F,-.95,1.05,2,rn,'#c04a2a',WH);win(F,.85,1.55,1.3,1.25,rn,nx=3,fl='#ff5a3a');
        for z in(3.1,4.6):
            for u in(-1.05,0,1.05):win(F,u,z+.2,.68,1.05,rn)
        win(F,0,6.3,.7,.9,rn);F.box(WH,0,2.55,W+.05,.12,0,.1);win(S,-.9,3.3,.8,1.05,rn);win(S,.9,3.3,.8,1.05,rn);win(S,-.9,4.8,.8,1,rn);win(S,.9,4.8,.8,1,rn);win(S,0,1.5,.9,1.1,rn);F.box('=#1e1e22:.4:.8',0,7.35,.08,.08,0,.5);bush(b,1.7,-2.5,.34,rn,'#ffffff')
    if k==7: # 紅木屋、折腰屋頂
        W,D=4.8,4.2;c='#c03a2a';wm=f'white_planks_clean:{c}:.5:.1';walls(b,wm,W,D,0,2.7);stones(b,W,D,.4);gamb(b,W,D,2.7,GREY,wm);F=Fr(b,(0,-D/2,0),(1,0,0));S=Fr(b,(W/2,0,0),(0,1,0))
        for s in(-1,1):F.box(WH,s*W/2,1.4,.16,2.8,-.05,.07);
        door(F,0,1.2,2,rn,'#f2ede0',WH);win(F,-1.6,1.5,.9,1,rn,'=#2a3a2a:.6','#ffd040');win(F,1.6,1.5,.9,1,rn,'=#2a3a2a:.6','#ffd040');win(F,-.75,3.7,.8,1,rn);win(F,.75,3.7,.8,1,rn);win(F,0,5.2,.6,.6,rn,nz=2);win(S,-.9,1.5,.9,1,rn);win(S,.9,1.5,.9,1,rn);F.box(WH,0,2.75,W+.1,.14,0,.1)
        # 門廊
        b.box(WH,(0,-D/2-.7,2.5),(1.4,.75,.06));[b.cyl(WH,(s*1.25,-D/2-1.3,0),(s*1.25,-D/2-1.3,2.45),.07) for s in(-1,1)];b.poly(GREY,[(-1.5,-D/2-1.55,2.56),(1.5,-D/2-1.55,2.56),(1.5,-D/2,3),(-1.5,-D/2,3)],(0,-.3,1));chim(b,1.5,.6,4.9,1.4);bush(b,-2.1,-2.5,.36,rn,'#ff6a4a');bush(b,2.1,-2.5,.36,rn,'#ff6a4a')
    return b
def bush2(b,x,y,z,rn):b.leaves('=#4a8a30:.6:0:1',(x,y,z+.2),(.24,.24,.26),150,.06,rn);b.leaves('=#ffb030:.5:0:1',(x,y,z+.25),(.25,.25,.24),50,.05,rn)
def hip(b,W,D,z,h,rm,cx=0,cy=0,ov=.35):
    X,Y=W/2+ov,D/2+ov;r=max(.05,X-Y)
    c=[(cx-X,cy-Y,z),(cx+X,cy-Y,z),(cx+X,cy+Y,z),(cx-X,cy+Y,z)];a=(cx-r,cy,z+h);e=(cx+r,cy,z+h);b.box('=#e8dcc4:.8',(cx,cy,z-.06),(X-.05,Y-.05,.07))
    for q,n in(([c[0],c[1],e,a],(0,-1,1)),([c[1],c[2],e],(1,0,1)),([c[2],c[3],a,e],(0,1,1)),([c[3],c[0],a],(-1,0,1))):
        b.poly(rm,q,n)
        if SNOW:
            p=[V(v) for v in q];p=p if len(p)==4 else [p[0],p[1],p[2],p[2]];m=sum(p,V((0,0,0)))/4;nn=(p[1]-p[0]).cross(p[2]-p[0]).normalized();nn=nn if nn.z>0 else -nn;slab(b,[m+(v-m)*.95 for v in p],nn,.1)
    for p in c:b.cyl('=#9a4426:.8',p,a if p[0]<cx else e,.07)
def gable2(b,W,D,z,h,rm,wm,cx):
    t=B();gable(t,W,D,z,h,rm,wm,.28,'x')
    for k,(v,f,uv) in t.m.items():
        d=b.m.setdefault(k,([],[],[]));i=len(d[0]);d[0].extend(p+V((cx,0,0)) for p in v);d[1].extend([[j+i for j in q] for q in f]);d[2].extend(uv)
def cone(b,x,y,z,r,h,m,n=28):
    K=m
    d=b.m.setdefault('@'+K,([],[],[]))
    for i in range(n):
        for j in range(8):
            f=lambda q,w:V((x+math.sin(q/n*6.2832)*r*(1-w)**1.12,y-math.cos(q/n*6.2832)*r*(1-w)**1.12,z+h*w-.1*(1-w)**6));a,c=j/8,(j+1)/8;s=math.hypot(r,h);k=len(d[0]);P=[f(i,a),f(i+1,a),f(i+1,c),f(i,c)];d[0].extend(P);d[1].append([k,k+1,k+2,k+3]);d[2].extend([(i*.34,a*s),((i+1)*.34,a*s),((i+1)*.34,c*s),(i*.34,c*s)])
    if SNOW:
        for i in range(n):
            for j in range(3,8):
                g=lambda q,w:V((x+math.sin(q/n*6.2832)*(r*(1-w)**1.12+.07),y-math.cos(q/n*6.2832)*(r*(1-w)**1.12+.07),z+h*w+.04));a,c=j/8,(j+1)/8;b.poly('@=#eef3fb:.7',[g(i,a),g(i+1,a),g(i+1,c),g(i,c)],(math.sin(i/n*6.28),-math.cos(i/n*6.28),.3))
def gamb(b,W,D,z,rm,wm):
    o=.3;P=[(-W/2-.25,z-.15),(-W/2+.55,z+1.75),(0,z+2.75),(W/2-.55,z+1.75),(W/2+.25,z-.15)];b.poly(wm,[(-W/2,-D/2,z),(W/2,-D/2,z),(W/2-.5,-D/2,z+1.72),(0,-D/2,z+2.7),(-W/2+.5,-D/2,z+1.72)],(0,-1,0))
    for (x0,z0),(x1,z1) in zip(P,P[1:]):
        n=V((-(z1-z0),0,x1-x0)).normalized();a=[(x0,-D/2-o,z0),(x0,D/2+o,z0),(x1,D/2+o,z1),(x1,-D/2-o,z1)];u=[tuple(V(p)+n*.1) for p in a];b.poly(rm,u,n);b.poly('=#5a3a24:.8',a,-n);b.poly(WH,[a[0],a[3],u[3],u[0]],(0,-1,0));b.poly(WH,[a[0],a[1],u[1],u[0]])
        if SNOW:q=[V(p) for p in u];c=sum(q,V((0,0,0)))/4;slab(b,[c+(p-c)*.96 for p in q],n,.11)
def stall(k):
    b=B();rn=random.Random(k+40);c=['#d83a3a','#2a8a5a','#e0902a'][k];w='weathered_planks:#a8703c:1:.35'
    for x in(-1.5,1.5):
        for y in(-.75,.75):b.cyl(w,(x,y,0),(x,y,2.5 if y>0 else 2.1),.055)
    b.box(w,(0,-.1,.85),(1.6,.65,.05));b.box(w,(0,-.72,.45),(1.6,.03,.42));b.box(w,(0,.5,.45),(1.6,.03,.42));F=Fr(b,(0,.8,2.6),(1,0,0));awn(F,0,0,3.5,1.95,c,n=11,h=.6)
    C=[['#d83020','#f0a020','#7ab030','#e8c838'],['#e07a20','#58a038','#b02838','#f0d040'],['#c8803a','#e0a85a','#a85a2a','#f0c878']][k]
    for i in range(4):crate(b,-1.15+i*.77,-.28,.92,.68,.62,C[i],rn,20,.085)
    crate(b,-1.1,-1.15,0,.75,.55,C[1],rn,16,.09);crate(b,1.05,-1.2,0,.7,.55,C[2],rn,16,.09);b.cyl('=#8a6a3a:.9',(.1,-1.15,0),(.1,-1.15,.42),.26,.32);[b.ball(f'@={C[3]}:.4',(.1+.17*math.sin(i*2.4),-1.15+.17*math.cos(i*2.4),.45+.02*i),.1,7) for i in range(7)]
    if NIGHT:b.ball('*#ffc060:26',(0,-.3,1.85),.09)
    return b
def lamp():
    b=B();i='=#1c2420:.45:.7';b.cyl(i,(0,0,0),(0,0,.35),.2,.15);b.cyl(i,(0,0,.35),(0,0,.5),.11);b.cyl(i,(0,0,.5),(0,0,3.1),.055,.045);b.cyl(i,(0,0,1),(0,0,1.08),.09);b.cyl(i,(-.4,0,2.75),(.4,0,2.75),.03);b.cyl(i,(0,0,3.1),(0,0,3.2),.14,.2,6);b.cyl('*#ffd890:'+('40' if NIGHT else '1.6'),(0,0,3.2),(0,0,3.62),.15,.21,6);b.cyl(i,(0,0,3.62),(0,0,3.9),.3,.05,6);b.ball(i,(0,0,3.93),.05)
    for k in range(6):a=k*1.0472;b.cyl(i,(.17*math.cos(a),.17*math.sin(a),3.2),(.23*math.cos(a),.23*math.sin(a),3.62),.018,n=5)
    b.cyl('=#6a3c20:.8',(-.36,0,2.35),(-.36,0,2.5),.1,.15);rn=random.Random(3);b.leaves('=#4a8a30:.6:0:1',(-.36,0,2.55),(.18,.18,.14),90,.05,rn);b.leaves('=#ff5a8a:.5:0:1',(-.36,0,2.6),(.18,.18,.13),60,.045,rn);return b
def bridge():
    # 橋往畫面深處走；長度用俯角換算
    b=B();rn=random.Random(8);L=5.4;n=19
    hz=lambda y:.55*math.cos(y/L*math.pi)
    for i in range(n):
        y=-L/2+L*(i+.5)/n;z=hz(y)+.12;c=['#b8804a','#a87040','#c89058','#9a6438'][rn.randrange(4)];b.box(f'weathered_planks:{c}:.8:.35',(0,0,0),(1.25,L/n*.46,.05),Matrix.Translation((rn.gauss(0,.02),y,z))@Matrix.Rotation(rn.gauss(0,.012),4,'Z')@Matrix.Rotation(-.55*math.pi/L*math.sin(y/L*math.pi),4,'X'))
    for s in(-1,1):
        for i in range(6):y=-L/2+L*i/5;z=hz(y);b.cyl('weathered_planks:#7a4a28:1:.35',(s*1.25,y,z-.7),(s*1.25,y,z+.85),.08);b.ball('=#7a4a28:.7',(s*1.25,y,z+.88),.1)
        for h in(.42,.75):
            for i in range(10):
                y0,y1=-L/2+L*i/10,-L/2+L*(i+1)/10;b.cyl('weathered_planks:#8a5830:1:.35',(s*1.25,y0,hz(y0)+h),(s*1.25,y1,hz(y1)+h),.045,n=8)
    return b
def leafy(k):
    b=B();rn=random.Random(k*11+5);bark='weathered_planks:#7a5638:1:.25';L,F=[('#4c8a2c',None),('#e0822a',None),('#6aa83a','#ffa8cc'),('#2f6a3c',None)][k]
    if k==3:
        b.cyl(bark,(0,0,0),(0,0,5.2),.2,.05)
        for i in range(11):
            z=.9+i*.43;R=1.65*(1-i/11.5)
            n=int(9+R*7)
            for j in range(n):
                a=j/n*6.283+i*.7+rn.gauss(0,.08);e=V((math.cos(a)*R,math.sin(a)*R,z-.28*R))
                for q in range(6):t=(q+.7)/6;b.leaves(f'={L}:.6:0:1',(e.x*t,e.y*t,z+(e.z-z)*t*t+.05),(.17,.17,.1),9,.1,rn)
        b.leaves(f'={L}:.6:0:1',(0,0,5.6),(.12,.12,.35),60,.08,rn);return b
    b.cyl(bark,(0,0,0),(.05,0,1.7),.24,.15);C=[(0,0,3.3,1.25)]
    for i in range(7):a=i*.9+rn.random()*.4;C.append((math.cos(a)*1.02,math.sin(a)*1.02,2.55+.9*rn.random(),.78+.22*rn.random()))
    for i in range(4):a=i*1.57+.5;C.append((math.cos(a)*.6,math.sin(a)*.6,4.05+.25*rn.random(),.72))
    for x,y,z,R in C:
        b.cyl(bark,(.05,0,1.5),(x*.7,y*.7,z-.3),.1,.04,n=7);b.ball('=#1e3a14:.9' if k!=1 else '=#6a3410:.9',(x,y,z),R*.74,8);b.leaves(f'={L}:.6:0:1',(x,y,z),(R,R,R*.88),int(1500*R*R),.085,rn)
        if F:b.leaves(f'={F}:.5:0:1',(x,y,z),(R*1.04,R*1.04,R*.92),int(900*R*R),.07,rn)
    return b
def tree(k):
    if k<4:return leafy(k)
    f,o,tint,H=[('tree_small_02','tree_small_02_LOD1',None,5.2),('island_tree_01','island_tree_01_LOD1',(.47,1.15,1.25),5.2),('island_tree_02','island_tree_02_LOD1',(.40,1.5,1.5),4.8),('fir_tree_01','fir_tree_01_b_LOD1',None,7),('quiver_tree_02',None,None,4.8)][k]
    p=f'{T}md/{f}/{f}.blend'
    with bpy.data.libraries.load(p) as (a,b):
        n=o if o and o in a.objects else sorted([x for x in a.objects if 'LOD1' in x] or a.objects,key=len)[0];b.objects=[n]
    ob=b.objects[0];bpy.context.collection.objects.link(ob);ob.location=(0,0,0);ob.rotation_euler=(0,0,.6);s=H/max(ob.dimensions.z,.1);ob.scale=(s,s,s);print('tree',n,tuple(ob.dimensions))
    for sl in ob.material_slots:
        m=sl.material
        if not m or not m.use_nodes:continue
        N=m.node_tree.nodes;K=m.node_tree.links
        for b in [q for q in N if q.type=='BSDF_PRINCIPLED']:
            i=b.inputs['Base Color']
            if not i.links:continue
            src=i.links[0].from_socket
            if tint and any(w in m.name.lower() for w in('leaf','leaves','twig','foliage')):h=N.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=tint;K.new(src,h.inputs['Color']);src=h.outputs[0]
            else:h=N.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=1.35;K.new(src,h.inputs['Color']);src=h.outputs[0]
            if SNOW:
                g=N.new('ShaderNodeNewGeometry');z=N.new('ShaderNodeSeparateXYZ');K.new(g.outputs['Normal'],z.inputs[0]);no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.5;ad=N.new('ShaderNodeMath');ad.operation='ADD';K.new(z.outputs[2],ad.inputs[0]);K.new(no.outputs[0],ad.inputs[1]);r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=.55;r.inputs[2].default_value=.8;K.new(ad.outputs[0],r.inputs[0]);x=N.new('ShaderNodeMix');x.data_type='RGBA';K.new(r.outputs[0],x.inputs[0]);K.new(src,x.inputs[6]);x.inputs[7].default_value=(.85,.9,.97,1);src=x.outputs[2]
            K.new(src,i)
# 名稱 -> (做法, 公尺寬度, 地面在格子裡的高度 0 底 1 頂, 轉角)
DEF={**{f'h{i}':(lambda i=i:house(i),7.6,.15,(-.42 if i%2==0 else .42) if i not in(3,5) else -.36) for i in range(8)},**{f't{i}':(lambda i=i:tree(i),6.6,.14,0) for i in range(5)},**{f's{i}':(lambda i=i:stall(i),5,.3,-.25) for i in range(3)},'l0':(lamp,4.6,.1,-.3),'b0':(bridge,5.2,None,0)}
HX={0:9.9,1:9.4,2:8.7,3:9.6,4:9.2,5:10.2,6:10,7:9.2}
def main():
    for nm in NM:
        bpy.ops.wm.read_factory_settings(use_empty=True);MATS.clear();f,wd,gy,ry=DEF[nm]
        if nm[0]=='h':wd=HX[int(nm[1])];gy=.1+1.5/wd
        r=f()
        if r:r.done(Matrix.Rotation(ry,4,'Z'))
        S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.resolution_x=S.render.resolution_y=PX;S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
        el=math.radians(36);cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.ortho_scale=wd;d=V((0,-math.cos(el),math.sin(el)));up=V((0,math.sin(el),math.cos(el)));c=V((0,0,0))+up*((.5-gy)*wd if gy is not None else 0)
        cam.location=c+d*40;cam.rotation_euler=(math.pi/2-el,0,0);cd.clip_end=200
        # 接影子的地面
        bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.75 if nm=='b0' else 0));bpy.context.object.is_shadow_catcher=True
        L=bpy.data.lights.new('s','SUN');lo=bpy.data.objects.new('s',L);S.collection.objects.link(lo);lo.rotation_euler=(math.radians(50),math.radians(-8),math.radians(-38));L.angle=.03
        W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;bg=W.node_tree.nodes['Background']
        if NIGHT:L.energy=.55;L.color=(.55,.68,1);bg.inputs[0].default_value=(.16,.22,.5,1);bg.inputs[1].default_value=.32;S.view_settings.exposure=1
        elif SNOW:L.energy=3.2;L.color=(1,.93,.84);bg.inputs[0].default_value=(.62,.76,1,1);bg.inputs[1].default_value=.75
        else:L.energy=4.6;L.color=(1,.9,.74);bg.inputs[0].default_value=(.6,.76,1,1);bg.inputs[1].default_value=.8;S.view_settings.exposure=.25
        S.render.filepath=f'{OUT}/{nm}.png';bpy.ops.render.render(write_still=True);print('OK',nm,flush=True)
main()
