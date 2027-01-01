"""滿壘時刻的球員：athlete.py 的真人選手穿上球衣、釘鞋、帽子、護具，擺好姿勢算成貼圖。
python3 ninth_men.py 輸出資料夾 [取樣] [只算哪幾張,…]  → 每張 名稱.png（顏色）＋名稱.m.png（換色遮罩：紅＝球衣主色、綠＝帽子配色、藍＝膚色）
再跑 python3 ninth_men.py --pack 輸出資料夾 → scene/nb-men.webp、scene/nb-menm.webp，並印出 26va1 要用的格子表。
座標：y 朝上、正面 +z、左手在 +x。"""
import sys,os,json,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);ROOT=os.path.join(H,'../..')
PPM=dict(hub=200,mnd=176,bat=112,near=600)
if sys.argv[1]=='--pack':
    from PIL import Image
    D=sys.argv[2];W=2048;N=sorted(f[:-4] for f in os.listdir(D) if f.endswith('.png') and not f.endswith('.m.png'));L=[]
    for n in N:
        a=Image.open(f'{D}/{n}.png');m=Image.open(f'{D}/{n}.m.png');c=json.load(open(f'{D}/{n}.json'));b=a.getchannel('A').point(lambda v:255*(v>6)).getbbox();b=(b[0]//2*2,b[1]//2*2,min(a.width,b[2]+2)//2*2,min(a.height,b[3]+2)//2*2);L.append((n,a.crop(b),m.crop(b),c['ax']-b[0],c['ay']-b[1],c['ppm']))
    L.sort(key=lambda t:-t[1].height);x=y=h=0;P=[];J={}
    for n,a,m,ax,ay,pp in L:
        if x+a.width>W:x=0;y+=h+4;h=0
        P.append((a,m,x,y));J[n]=[x,y,a.width,a.height,round(ax),round(ay),pp];x+=a.width+4;h=max(h,a.height);x+=x%2;y+=y%2
    S=Image.new('RGBA',(W,y+h+(y+h)%2));M=Image.new('RGB',S.size)
    for a,m,x,y in P:S.paste(a,(x,y));M.paste(m.convert('RGB'),(x,y))
    S.save(f'{ROOT}/scene/nb-men.webp',quality=86,method=6,alpha_quality=90);M.resize((S.width//2,S.height//2)).save(f'{ROOT}/scene/nb-menm.webp',quality=80,method=6)
    print(json.dumps(J,separators=(',',':')).replace('"',''),S.size,[os.path.getsize(f'{ROOT}/scene/{k}.webp')//1024 for k in('nb-men','nb-menm')]);sys.exit()
import athlete as T
from athlete import A,L as LN,rc,su,sm,el,ss,mir,limbs,torso,pelvis,fold,joints,skull,rot
from pk import *
import pk
OUT=sys.argv[1];SPL=int(sys.argv[2]) if len(sys.argv)>2 else 40;ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None;os.makedirs(OUT,exist_ok=True)
# ---- 球衣、褲子、帽子、護具（距離場）----
def jersey(p):
    sh,e,w,d,hj,k,an=joints(1);y=p[...,1];D=su(torso(p)-.016,pelvis(p)-.014,.04);s=rc(p,sh+A([-.03,-.004,0]),sh+d*.235,.074,.071);s=np.maximum(s,(p-sh)@d-.215);D=su(D,s,.03)+fold(p,15,.014)*sm(1.5,1.3,y)+fold(p+3,22,.008)
    D=np.maximum(D,-rc(p,sh+d*.16,sh+d*.3,.058,.064));D=np.maximum(D,-rc(p,[0,1.56,.03],[0,1.66,.05],.066,.09));return np.maximum(np.maximum(D,1.0-y),y-1.535)
def piping(p):return np.maximum(np.maximum(jersey(p)-.0025,np.abs(p[...,0])-.006),-p[...,2])
def pants(p):
    sh,e,w,d,hj,k,an=joints(1);y=p[...,1];D=pelvis(p)-.017;g=rc(p,hj+A([.014,.0,-.006]),k+A([.004,.0,0]),.1,.07);g=su(g,rc(p,k,an+A([0,.05,-.004]),.069,.053),.04);g=np.maximum(g,np.where(y<.88,.014-p[...,0],-1));D=su(D,g,.035)
    D=D+fold(p+9,13,.017)*sm(1.0,.9,y)+.005*np.sin(y*120+p[...,0]*30)*(sm(.16,.06,np.abs(y-k[1]))*.6+sm(.28,.12,y));return np.maximum(np.maximum(D,an[1]+.012-y),y-1.01)
def belt(p):return np.maximum(su(torso(p)-.017,pelvis(p)-.021,.03),np.abs(p[...,1]-1.004)-.017)
def cap(q0):
    q=mir(q0);x,y,z=q0[...,0],q0[...,1],q0[...,2];c=skull(q,.0125);c=su(c,el(q,[0,.2,-.004],[.078,.062,.092]),.02);b=.158-.02*sm(.02,-.08,z);D=np.maximum(c,b-y)
    yb=.163-x*x*5.5-.12*np.maximum(z-.09,0);r=np.sqrt((x/.074)**2+((z-.07)/.098)**2);B=np.maximum(np.maximum(np.abs(y-yb)-.0034,(r-1)*.07),.05-z);return np.minimum(su(D,B,.006),LN(q0-A([0,.264,-.004]),axis=-1)-.0085)
def helm(q0):
    q=mir(q0);x,y,z=q0[...,0],q0[...,1],q0[...,2];c=skull(q,.024);b=.15-.1*sm(.055,.03,z);D=np.maximum(c,b-y);D=np.maximum(D,-(LN((q-A([.1,.105,-.005]))*A([.5,1,1]),axis=-1)-.016))
    yb=.16-x*x*5-.15*np.maximum(z-.09,0);r=np.sqrt((x/.08)**2+((z-.07)/.085)**2);B=np.maximum(np.maximum(np.abs(y-yb)-.005,(r-1)*.07),.05-z);return su(D,B,.012)
def cage(q0):
    x,y,z=q0[...,0],q0[...,1],q0[...,2];s=el(q0,[0,.1,.01],[.108,.145,.148]);b=np.minimum.reduce([np.abs(y-h)-.0045 for h in(.0,.045,.085,.155,.2)]+[np.abs(np.abs(x)-h)-.0045 for h in(.022,.066)]);return np.maximum(np.maximum(np.abs(s)-.0045,b),.02-z)
def pad(q0):
    q=mir(q0);s=np.abs(el(q0,[0,.1,.01],[.108,.145,.148]))-.014;e=np.maximum(s,np.abs(el(q0*A([1,1,0]),[0,.1,0],[.092,.125,1]))*1-.016);return np.maximum(e,.03-q0[...,2])
def chestg(p):
    D=torso(p)-.05-.006*np.cos(p[...,1]*95);return np.maximum(np.maximum(np.maximum(D,.995-p[...,1]),p[...,1]-1.475-.05*sm(.06,.15,np.abs(p[...,0]))),.0-p[...,2])
def shin(p):
    sh,e,w,d,hj,k,an=joints(1);D=rc(p,k+A([0,-.03,.012]),an+A([0,.08,.01]),.088,.066)-.004*np.cos(p[...,1]*110);D=np.minimum(D,el(p,k+A([0,.03,.03]),[.08,.085,.085]));return np.maximum(np.maximum(D,.024-p[...,0]),.005+k[2]-p[...,2])
def glove(p):
    """左手手套：掌心朝 +z、手指朝 +y、原點在手腕"""
    D=el(p,[0,.09,.0],[.082,.095,.042])
    for i,x in enumerate((-.052,-.018,.018,.052)):D=su(D,rc(p,[x*.9,.1,.0],[x*1.35,.232-.014*abs(i-1.3),.03],.026,.02),.012)
    D=su(D,rc(p,[-.07,.06,.0],[-.135,.165,.035],.028,.021),.02);D=su(D,rc(p,[-.07,.165,.018],[-.125,.16,.03],.012,.012),.01);D=ss(D,el(p,[-.01,.115,.062],[.075,.09,.05]),.02);D=su(D,rc(p,[0,-.02,-.005],[0,.03,-.002],.05,.056),.02);return D
def mitt(p):
    """捕手手套：圓的、中間凹下去"""
    r=LN(p[...,:2]*A([1,.94]),axis=-1);D=el(p,[0,0,0],[.165,.175,.07]);D=ss(D,el(p,[0,.005,.085],[.12,.125,.075]),.03);D=ss(D,rc(p,[-.055,.1,.06],[-.1,.19,.05],.012,.016),.012)
    a=np.arctan2(p[...,1],p[...,0]);return D+.0035*np.cos(a*26)*np.exp(-((r-.145)/.014)**2)
# ---- 網格（只做一次）----
def mesh(nm,f,lo,hi,h,t,wn=None,hd=False,rigid=False,cull=None):
    fn=os.path.join('/tmp/w','nm_'+nm+'.npz')
    if os.path.exists(fn):q=np.load(fn);return [q[k] for k in 'vnFbwc']
    v,F=T.mc(f,lo,hi,h,t);n=T.grad(f,v);F=T.orient(v,F,n)
    if cull is not None:k=cull(v);F=F[~k[F].all(1)]
    c=np.ones((len(v),3))
    if hd:v=v+T.HEAD;b,w=T.head_bone(v)
    elif rigid:b,w=np.zeros((len(v),2),int),np.ones(len(v))
    else:b,w=T.weights(v,wn)
    np.savez(fn,v=v,n=n,F=F,b=b,w=w,c=c);return v,n,F,b,w,c
M_=lambda f:lambda p:f(mir(p));X=.64
PARTS=dict(
 skin=('skin',mesh('skin',M_(limbs),[-.62,.0,-.16],[.62,1.64,.17],.006,16000,'skin',cull=lambda v:v[:,1]<.95)),
 jersey=('tp',mesh('jersey',M_(jersey),[-.5,.96,-.2],[.5,1.56,.2],.006,12000,'top')),piping=('wht',mesh('piping',M_(piping),[-.03,.98,.0],[.03,1.56,.2],.003,2600,'top')),
 pants=('pant',mesh('pants',M_(pants),[-.28,.05,-.2],[.28,1.03,.2],.006,14000,'skin')),belt=('blk',mesh('belt',M_(belt),[-.24,.97,-.2],[.24,1.04,.2],.005,2600,'shorts')),
 shoe=('blk',mesh('shoe',M_(T.shoe),[-.17,-.01,-.11],[.17,.17,.2],.005,4000,'shoe')),sole=('wht',mesh('sole',M_(T.sole),[-.17,-.02,-.11],[.17,.04,.2],.005,1600,'sole')),
 face=('skin',mesh('face',lambda q:T.face(mir(q)),[-.1,-.03,-.12],[.1,.26,.13],.003,12000,hd=True)),hair=('hair',mesh('hair',lambda q:T.hair(q,0),[-.125,-.05,-.22],[.125,.3,.13],.004,8000,hd=True,cull=lambda v:v[:,1]>.19)),
 hair1=('hair',mesh('hair1',lambda q:T.hair(q,1),[-.125,-.05,-.22],[.125,.3,.13],.004,9000,hd=True,cull=lambda v:(v[:,1]>.2)&(v[:,2]>-.09))),hair2=('hair',mesh('hair2',lambda q:T.hair(q,2),[-.125,-.05,-.22],[.125,.3,.13],.004,12000,hd=True,cull=lambda v:v[:,1]>.17)),hairb=('hair',mesh('hairb',lambda q:T.hair(q,0),[-.125,-.05,-.22],[.125,.3,.13],.0035,12000,hd=True)),
 cap=('bt',mesh('cap',cap,[-.11,.08,-.13],[.11,.29,.19],.003,9000,hd=True)),arms=('skin',mesh('arms',M_(limbs),[-.62,.0,-.16],[.62,1.64,.17],.006,16000,'skin',cull=lambda v:(v[:,1]<.95)|(((mir(v)-joints(1)[2])@joints(1)[3]>.035)&(np.abs(v[:,0])>.3)))),helm=('bt',mesh('helm',helm,[-.13,.02,-.15],[.13,.29,.18],.0035,10000,hd=True)),
 cage=('blk',mesh('cage',cage,[-.13,-.06,.0],[.13,.26,.17],.0026,24000,hd=True)),pad=('bt',mesh('pad',pad,[-.14,-.07,.0],[.14,.28,.18],.004,8000,hd=True)),
 chest=('bt',mesh('chest',M_(chestg),[-.26,.96,-.02],[.26,1.56,.22],.005,9000,'top')),shin=('bt',mesh('shin',M_(shin),[-.24,.08,-.05],[.24,.64,.18],.005,9000,'skin')),
 glove=('lea',mesh('glove',glove,[-.19,-.08,-.07],[.12,.28,.08],.004,9000,rigid=True)))
# ---- 骨架 ----
def nz(v):v=A(v,float);return v/max(1e-9,LN(v))
def fr(o,d,pole):
    y=nz(d);z=A(pole,float)-y*(A(pole)@y);z=nz(z) if LN(z)>1e-4 else nz(np.cross(y,[1,.3,.2]));M=np.eye(4);M[:3,0]=np.cross(y,z);M[:3,1]=y;M[:3,2]=z;M[:3,3]=o;return M
def ik(a,t,l1,l2,pole):
    t=A(t,float);d=t-a;D=min(LN(d),(l1+l2)*.998);u=nz(d);x=(l1*l1-l2*l2+D*D)/(2*D);h=np.sqrt(max(0,l1*l1-x*x));p=A(pole,float)-u*(A(pole)@u);p=nz(p);return a+u*x+p*h,a+u*D,p
RY=lambda t:rot('y',R(t));RX=lambda t:rot('x',R(t));RZ=lambda t:rot('z',R(t))
def mt(r,o,piv=(0,0,0)):M=np.eye(4);M[:3,:3]=r;M[:3,3]=A(o,float)-r@A(piv,float);return M
REST={}
for s,a,l in((-1,3,9),(1,6,12)):
    sh,e,w,d,hj,k,an=joints(s);REST[a]=fr(sh,e-sh,[0,0,-1]);REST[a+1]=fr(e,w-e,[0,0,-1]);REST[a+2]=fr(w,d,[0,0,-1]);REST[l]=fr(hj,k-hj,[0,0,1]);REST[l+1]=fr(k,an-k,[0,0,1])
def pose(pel=(0,.985,0),py=0,pl=0,cy=0,cl=0,cs=0,hy=0,hp=0,LH=(.3,.9,.1),RH=(-.3,.9,.1),LF=(.1,0),RF=(-.1,0),Lp=(.5,-.6,-.6),Rp=(-.5,-.6,-.6),Lk=None,Rk=None,Lt=(0,0),Rt=(0,0),yaw=0,hd=None,**_):
    """pel 骨盆位置；py/pl 骨盆轉、前傾；cy/cl/cs 胸轉、前傾、側傾（世界角度）；LH/RH 手腕；LF/RF 腳踝投影 (x,z) 或 (x,y,z)；*p 手肘朝哪；*k 膝蓋朝哪；*t 腳尖轉向、踮腳"""
    B=[np.eye(4)]*15;B[0]=mt(RY(py)@RX(pl),pel,T.HIP);tc=(B[0]@A([*T.TOR,1]))[:3];B[1]=mt(RY(cy)@RZ(cs)@RX(cl),tc,T.TOR);hc=(B[1]@A([*T.HEAD,1]))[:3];B[2]=mt(RY(hy)@RX(hp),hc,T.HEAD)
    for s,a,l,hnd,pw,ft,kn,tt in((-1,3,9,RH,Rp,RF,Rk,Rt),(1,6,12,LH,Lp,LF,Lk,Lt)):
        sh,e,w,d,hj,k,an=joints(s);S=(B[1]@A([*sh,1]))[:3];E,W_,p=ik(S,hnd,.285,.265,pw);hd_=hd[s] if hd and s in hd else W_-E
        for i,(o,q) in enumerate(((S,E-S),(E,W_-E),(W_,hd_))):B[a+i]=fr(o,q,p)@np.linalg.inv(REST[a+i])
        h=(B[0]@A([*hj,1]))[:3];f=A([ft[0],.08,ft[1]] if len(ft)==2 else [ft[0],ft[1]+.08,ft[2]],float);yw=py+tt[0];kv=kn if kn is not None else RY(yw)@A([s*.12,0,1.]);K,N,p=ik(h,f,.435,.43,kv)
        B[l]=fr(h,K-h,p)@np.linalg.inv(REST[l]);B[l+1]=fr(K,N-K,p)@np.linalg.inv(REST[l+1]);B[l+2]=mt(RY(yw)@RX(tt[1]),N,an)
    G=np.eye(4);G[:3,:3]=RY(yaw);return [G@b for b in B]
BL=A([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]],float)
def skin_(d,B):v,n,F,b,w,c=d;B=A(B);h=np.c_[v,np.ones(len(v))];p=np.einsum('nij,nj->ni',B[b[:,0]],h)*w[:,None]+np.einsum('nij,nj->ni',B[b[:,1]],h)*(1-w[:,None]);return p[:,:3],F
def addm(v,F,m,nm='o'):
    me=bpy.data.meshes.new(nm);v=(BL[:3,:3]@v.T).T;me.from_pydata(v.tolist(),[],F.tolist());me.validate();return link(me,m,True,nm)
SK='#e6b088'
def mats():
    return dict(skin=mat(SK,ro=.5,ss=.12,noise_=.05,nsc=30,key='skin'),tp=mat('#e9e9ea',tex='rough_linen',sc=.16,ro=.85,bump=.35,sheen=.2,dirt=.2,key='tp'),bt=mat('#d9d9da',ro=.38,noise_=.05,key='bt'),pant=mat('#eceae4',tex='rough_linen',sc=.16,ro=.85,bump=.3,dirt=.25,key='pant'),
      wht=mat('#f0f0ee',ro=.6,key='wht'),blk=mat('#1b1c20',ro=.35,key='blk'),hair=mat('#20160f',ro=.55,noise_=.3,nsc=40,key='hair'),lea=mat('#9a5426',tex='brown_leather',sc=.25,ro=.5,mix=.15,bump=.6,dirt=.5,key='lea'),wood=mat('#d9a566',tex='beech_wood' if 0 else None,ro=.28,coat=.5,noise_=.08,nsc=20,key='wood'),
      gry=mat('#8d929c',tex='rough_linen',sc=.16,ro=.85,bump=.3,dirt=.25,key='gry'),nvy=mat('#242a3a',tex='rough_linen',sc=.16,ro=.85,bump=.35,dirt=.1,key='nvy'),red=mat('#c02020',ro=.5,key='red'),ball=mat('#f6f2e8',ro=.5,key='ball'),eye=mat('#f0eeea',ro=.15,key='eye'),iris=mat('#1c1008',ro=.1,key='iris'))
def man(B,wear,M,ov={}):
    for k in wear:
        m,d=PARTS[k]
        if k=='glove':Q=B[8]@REST[8];o=np.eye(4);o[:3,:3]=RY(wear[k] if isinstance(wear,dict) and wear[k] else 0);v=(np.c_[d[0],np.ones(len(d[0]))]@(Q@o).T)[:,:3];addm(v,d[2],M['lea'],'lea');continue
        v,F=skin_(d,B);addm(v,F,M[ov.get(k,m)],ov.get(k,m))
    for s in(1,-1):
        for r,c,m in((T.ER,0,'eye'),(T.ER*.56,.0074,'iris')):
            p=T.HEAD+T.EY*A([s,1,1])+A([0,0,c]);p=(BL@B[2]@A([*p,1]))[:3];bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=20,ring_count=12,location=p);o=bpy.context.object;o.data.materials.append(M[m]);o.name=m;o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
def bat_(h,d,M,G=None):
    """h 左手（握把）、d 棒頭方向"""
    P=[(0,-.085),(.0235,-.083),(.0235,-.072),(.0135,-.06),(.0128,.16),(.018,.32),(.030,.5),(.033,.6),(.0328,.74),(.026,.765),(0,.772)];n=24;v=[];F=[]
    Q=fr(h,d,[.3,.2,1]);Q=(G if G is not None else np.eye(4))@Q
    for r,y in P:
        for i in range(n):a=i/n*TAU;v.append((Q@A([r*np.cos(a),y,r*np.sin(a),1]))[:3])
    for j in range(len(P)-1):
        for i in range(n):a,b=j*n+i,j*n+(i+1)%n;F.append((a,a+n,b+n,b))
    me=bpy.data.meshes.new('wood');me.from_pydata((BL[:3,:3]@A(v).T).T.tolist(),[],F);link(me,M['wood'],True,'wood')
def ball_(p,M,r=.037,R_=None):
    R_=np.eye(3) if R_ is None else R_;p=A(p,float);bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=40,ring_count=24,location=(BL[:3,:3]@p));o=bpy.context.object;o.data.materials.append(M['ball']);o.name='ball';o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    c=[]
    for i in range(121):t=i/120*TAU;q=nz([np.cos(t)+.44*np.cos(3*t)*.5,np.sin(t)-.44*np.sin(3*t)*.5,.9*np.sin(2*t)*.8]);c.append(p+R_@q*r*1.002)
    for i in range(0,120):
        a,b=c[i],c[i+1];m=(a+b)/2;t=nz(b-a);u=nz(np.cross(m-p,t));
        for s in(1,-1):q=[a+u*s*r*.03,(a+u*s*r*.14)+t*r*.05];cu=bpy.data.curves.new('red','CURVE');cu.dimensions='3D';cu.bevel_depth=r*.022;sp=cu.splines.new('POLY');sp.points.add(1);[setattr(sp.points[j],'co',(*(BL[:3,:3]@x),1)) for j,x in enumerate(q)];ob=bpy.data.objects.new('red',cu);bpy.context.collection.objects.link(ob);cu.materials.append(M['red'])
# ---- 姿勢 ----
AR=dict(Lp=(.6,-.5,-.5),Rp=(-.6,-.5,-.5));FLD=dict(skin=0,jersey=0,piping=0,pants=0,belt=0,shoe=0,sole=0,face=0,hair=0,cap=0,glove=0);BTR={k:0 for k in FLD if k not in('cap','glove')}|{'helm':0};SWG={k:0 for k in BTR if k!='skin'}|{'arms':0}
CAT={k:0 for k in BTR}|{'cage':0,'pad':0,'chest':0,'shin':0};UMP={k:0 for k in FLD if k not in('glove','piping')}|{'cage':0,'pad':0}
def btr(pel,py,cy,cl,cs,hands,bd,LF,RF,hy,hp=8,Lt=(0,0),Rt=(0,0),pl=6,Lp=(.3,-.9,.3),Rp=(-.3,-.6,-.5)):
    h=A(hands,float);d=nz(bd);off=nz(h-A([0,1.3,0]))*-.07;return dict(v='mnd',wear=SWG,bat=(h,d),p=dict(pel=pel,py=py,pl=pl,cy=cy,cl=cl,cs=cs,hy=hy,hp=hp,LH=h+off,RH=h+d*.095+off,hd={1:h-h*0-off*1.,-1:-off},LF=LF,RF=RF,Lt=Lt,Rt=Rt,Lp=Lp,Rp=Rp,yaw=-78))
FR={
 'b0':btr((-.06,.87,0),0,-18,16,4,(-.2,1.42,.2),(-.35,.85,-.38),(.34,.06),(-.38,0),68,Lt=(22,0),Rt=(-8,0),Rp=(-.9,.1,-.3)),
 'b1':btr((-.1,.86,0),-12,-34,14,6,(-.3,1.45,.1),(-.05,.9,-.42),(.44,.06),(-.4,0),70,Lt=(25,18),Rt=(0,0),Rp=(-.9,.15,-.3)),
 'b2':btr((.02,.84,.02),48,18,12,8,(-.02,1.15,.4),(-.85,.18,.42),(.55,.06),(-.38,0),62,Lt=(0,0),Rt=(0,22),Lp=(.6,-.3,.2),Rp=(-.5,-.9,0)),
 'b3':btr((.08,.85,.03),76,62,8,12,(.26,1.06,.44),(.1,-.1,1),(.55,.06),(-.34,.02),48,16,Lt=(-20,0),Rt=(-10,42),Lp=(.9,-.2,0),Rp=(-.2,-.9,.2)),
 'b4':btr((.1,.87,.02),92,112,2,8,(.48,1.28,.12),(.55,.35,-.75),(.55,.06),(-.32,.04),40,Lt=(-30,0),Rt=(-10,48),Lp=(.8,-.3,-.5),Rp=(.4,-.6,.7)),
 'b5':btr((.1,.88,.02),100,138,-4,2,(.28,1.5,-.2),(-.45,-.35,-.8),(.55,.06),(-.3,.05),35,Lt=(-35,0),Rt=(-10,50),Lp=(.9,-.1,-.5),Rp=(.8,-.3,.5)),
 'c0':dict(v='mnd',wear=CAT,p=dict(pel=(0,.36,-.12),pl=14,cl=16,hp=-6,LF=(.27,-.02),RF=(-.27,-.02),Lt=(34,16),Rt=(-34,16),Lk=(.75,.35,1),Rk=(-.75,.35,1),LH=(.12,.72,.5),RH=(-.28,.42,-.02),Lp=(.9,-.4,0),Rp=(-.9,-.1,-.3),hd={1:(0,.5,.4)})),
 'u0':dict(v='mnd',wear=UMP,ov={'jersey':'nvy','pants':'gry','cap':'blk','pad':'blk'},p=dict(pel=(0,.74,-.2),pl=26,cl=34,hp=6,LF=(.3,.02),RF=(-.3,-.08),Lt=(16,0),Rt=(-16,0),LH=(.27,.56,.2),RH=(-.27,.54,.12),Lp=(.9,.1,-.4),Rp=(-.9,.1,-.4))),
 'u1':dict(v='mnd',wear=UMP,ov={'jersey':'nvy','pants':'gry','cap':'blk','pad':'blk'},p=dict(pel=(0,.93,0),py=-16,cy=-26,cl=2,cs=4,hy=-20,LF=(.2,.08),RF=(-.2,-.06),LH=(.24,1.06,.2),RH=(-.42,1.72,.22),Lp=(.9,-.2,-.5),Rp=(-.9,-.5,-.2))),
 'p0':dict(v='bat',wear=FLD,ball=0,p=dict(pel=(0,.95,0),py=-62,cy=-62,cl=4,hy=-10,LF=(.06,.15),RF=(-.02,-.13),LH=(-.06,1.18,.2),RH=(-.12,1.16,.16),**AR)),
 'p1':dict(v='bat',wear=FLD,p=dict(pel=(-.02,.96,-.04),py=-78,cy=-74,cl=-4,hy=-12,LF=(-.02,.62,.2),RF=(-.02,-.06),Lk=(-.5,.9,.5),Lt=(0,20),LH=(-.05,1.3,.2),RH=(-.13,1.26,.14),**AR)),
 'p2':dict(v='bat',wear=FLD,ball=1,p=dict(pel=(0,.78,.38),py=-52,cy=-66,cl=2,cs=-6,hy=-4,LF=(.05,1.02),RF=(-.06,-.22),Lt=(44,0),Rt=(-20,14),Rk=(-.6,-.1,.8),LH=(.14,1.2,.9),RH=(-.28,1.56,-.02),Lp=(.3,-.6,.2),Rp=(-.6,.1,-.7),hd={-1:(0,1,.1)})),
 'p3':dict(v='bat',wear=FLD,ball=1,p=dict(pel=(0,.76,.52),py=-6,cy=10,cl=26,cs=12,hy=0,hp=6,LF=(.07,1.02),RF=(-.1,.02,-.28),Lt=(4,0),Rt=(-10,50),LH=(.26,1.12,.68),RH=(-.4,1.68,.82),Lp=(.7,-.5,-.6),Rp=(-.9,.2,-.1),hd={-1:(.1,.9,.5)})),
 'p4':dict(v='bat',wear=FLD,p=dict(pel=(.03,.8,.66),py=22,pl=24,cy=42,cl=56,hy=6,hp=14,LF=(.07,1.0),RF=(-.34,.5,-.12),Lt=(-12,0),Rt=(-20,60),Rk=(-.5,-.6,1),LH=(.38,1.0,.5),RH=(.3,.62,.98),Lp=(.8,.4,-.6),Rp=(-.7,.2,.5))),
 'f0':dict(v='bat',wear=FLD,p=dict(pel=(0,.74,-.14),pl=28,cl=40,hp=-4,LF=(.36,.02),RF=(-.36,.02),Lt=(14,0),Rt=(-14,0),LH=(.2,.58,.36),RH=(-.2,.56,.34),hd={1:(0,-.5,.5)},**AR)),
 'f1':dict(v='bat',wear=FLD,p=dict(pel=(0,.93,0),cy=14,cl=14,py=-8,yaw=78,LF=(.06,.02,.42),RF=(-.06,.4,-.5),Lt=(8,-22),Rt=(8,68),Rk=(0,-.3,1),LH=(.28,1.16,-.3),RH=(-.16,1.3,.36),Lp=(.3,.1,-1),Rp=(-.4,-1,0))),
 'f2':dict(v='bat',wear=FLD,p=dict(pel=(0,.95,0),cy=-14,cl=14,py=8,yaw=78,LF=(.06,.42,-.48),RF=(-.06,.02,.42),Rt=(-8,-22),Lt=(-8,68),Lk=(0,-.3,1),RH=(-.28,1.16,-.3),LH=(.16,1.3,.36),Rp=(-.3,.1,-1),Lp=(.4,-1,0))),
 'f3':dict(v='bat',wear=FLD,p=dict(pel=(0,.95,0),cy=8,cl=-8,cs=-4,hy=6,hp=-28,LF=(.18,.12),RF=(-.18,-.1),LH=(.16,1.98,.22),RH=(-.28,1.42,.3),Lp=(.8,0,.2),Rp=(-.8,-.5,0))),
 'r0':dict(v='bat',wear=BTR,p=dict(pel=(0,.8,-.1),pl=24,cl=34,hy=-38,hp=0,LF=(.34,.02),RF=(-.34,.02),Lt=(12,0),Rt=(-12,0),LH=(.34,.74,.28),RH=(-.34,.74,.28),**AR)),
}
STD=dict(pel=(0,.975,0),LF=(.15,.03),RF=(-.13,-.02),Lt=(14,0),Rt=(-16,0));HB=lambda k,cap=1,gl=0:{q:0 for q in FLD if q not in('hair','cap','glove')}|{k:0}|({'cap':0} if cap else {})|({'glove':0} if gl else {})
FR['g0']=dict(v='hub',wear=HB('hair',1,1),ball=1,p=dict(STD,cy=6,hy=4,LH=(.2,1.16,.24),RH=(-.24,1.2,.26),Lp=(.8,-.5,-.4),Rp=(-.8,-.6,-.3)))
FR['g1']=dict(v='hub',wear=HB('hair2'),p=dict(STD,cy=-8,hy=-4,LH=(.2,1.02,.02),RH=(-.2,1.02,.02),Lp=(1,0,-.6),Rp=(-1,0,-.6),hd={1:(-.8,-.2,.4),-1:(.8,-.2,.4)}))
FR['g2']=dict(v='hub',wear={q:0 for q in HB('hairb',0) if q!='skin'}|{'arms':0},bat=(A([-.06,1.24,.25]),nz([-.55,.7,-.45])),p=dict(STD,cy=10,hy=6,LH=(-.03,1.2,.22),RH=(-.1,1.28,.19),hd={1:(-.6,.3,.3),-1:(.3,.6,.4)},Lp=(.8,-.7,-.1),Rp=(-.9,-.5,-.2)))
FR['g3']=dict(v='hub',wear=HB('hair1',1,1),p=dict(STD,cy=-4,hy=8,LH=(.14,1.2,.24),RH=(-.06,1.22,.25),Lp=(.9,-.5,-.2),Rp=(-.9,-.5,-.2),hd={1:(-.5,.5,.4),-1:(.8,.1,.3)}))
for k,s in(('r1','f1'),('r2','f2')):FR[k]=dict(FR[s],wear=BTR)
# ---- 近看的手 ----
def fist(p,c,side):
    """握住直立棒子的手（戴打擊手套）。c 中心高度；side 手背朝哪邊"""
    q=p-A([0,c,0]);q=q*A([side,1,1]);D=el(q,[.034,.0,-.004],[.024,.05,.04])
    for i in range(4):
        y=.034-i*.0235;a=np.arctan2(q[...,2],q[...,0]);r=LN(q[...,[0,2]],axis=-1);t=LN(np.stack([r-.0285,q[...,1]-y-.004*np.cos(a)],-1),axis=-1)-(.0128-.001*i+.0012*np.cos(a*3));D=su(D,t,.004)
    D=su(D,rc(q,[.028,.04,-.02],[-.012,.052,.03],.014,.012),.01);return D
def grip(p):
    D=np.minimum(fist(p,.0,1),fist(p,.1,-1));D=su(D,rc(p,[.045,-.01,-.02],[.085,-.1,-.045],.03,.034),.03);return su(D,rc(p,[-.045,.09,-.02],[-.1,-.0,-.05],.03,.034),.03)
def gsk(p):return np.minimum(rc(p,[.083,-.09,-.045],[.17,-.33,-.1],.031,.046),rc(p,[-.098,.0,-.05],[-.2,-.27,-.1],.031,.046))
def gcf(p):return np.minimum(np.maximum(rc(p,[.15,-.27,-.088],[.24,-.5,-.14],.062,.075),-rc(p,[.13,-.2,-.07],[.155,-.285,-.09],.05,.055)),np.maximum(rc(p,[-.178,-.21,-.09],[-.29,-.46,-.14],.062,.075),-rc(p,[-.155,-.15,-.07],[-.183,-.225,-.09],.05,.055)))+fold(p+1,16,.014)
def thr(p):
    """從背後看投球的手：食指中指壓在球上，拇指在側邊"""
    D=su(rc(p,[0,.0,0],[-.004,.075,.008],.03,.034),el(p,[-.0,.085,.0],[.043,.046,.021]),.02);r=.0115
    for x,a in((-.02,.0),(.004,.0)):
        P=[[x-.006,.115,-.004],[x-.008,.15,-.003],[x-.007,.172,.012],[x-.006,.188,.03]]
        for i in range(3):D=su(D,rc(p,P[i],P[i+1],r*(1.05-.06*i),r*(1-.06*i)),.008)
    for x,h in((.027,.0),(.046,-.012)):
        P=[[x,.108+h*.6,-.004],[x+.008,.142+h,.0],[x+.004,.15+h,.028],[x-.008,.134+h,.044]]
        for i in range(3):D=su(D,rc(p,P[i],P[i+1],r*.98,r*.92),.008)
    P=[[-.034,.07,.008],[-.056,.1,.022],[-.05,.132,.036]]
    for i in range(2):D=su(D,rc(p,P[i],P[i+1],.0145-.001*i,.013),.012)
    D=su(D,rc(p,[0,.01,0],[.012,-.2,-.01],.028,.045),.03);return D+.0012*np.cos(p[...,0]*150)*np.exp(-((p[...,1]-.1)/.02)**2)*(p[...,2]<0)
def thc(p):D=rc(p,[.009,-.12,-.008],[.04,-.42,-.03],.062,.08);return np.maximum(D,-rc(p,[.0,-.05,0],[.0095,-.135,-.008],.046,.05))+fold(p+2,16,.014)
NEAR=dict(h0=dict(cam=(0,.12),sz=(.62,1.3)),t0=dict(cam=(0,-.05),sz=(.32,.66)),t1=dict(cam=(0,-.05),sz=(.32,.66)),m0=dict(cam=(0,0),sz=(.4,.4)))
FIST=[mesh('fist%d'%i,lambda p,i=i:fist(p,0,i),[-.1,-.08,-.07],[.1,.09,.07],.003,5000,rigid=True) for i in(1,-1)]
# ---- 算圖 ----
COL={'tp':(1,0,0),'bt':(0,1,0),'skin':(0,0,1)}
def em(nm):
    k='M_'+nm;m=bpy.data.materials.get(k)
    if m:return m
    m=bpy.data.materials.new(k);m.use_nodes=True;n=m.node_tree;n.nodes.clear();e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*COL.get(nm,(0,0,0)),1);o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(e.outputs[0],o.inputs[0]);return m
def render(nm,w,h,cx,cy,ppm,ax,ay,el_=0):
    S=bpy.context.scene;S.render.resolution_x=w;S.render.resolution_y=h;cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.ortho_scale=max(w,h)/ppm
    e=R(el_);cam.location=(cx,-8*math.cos(e),cy+8*math.sin(e));cam.rotation_euler=(math.pi/2-e,0,0)
    S.render.filepath=f'{OUT}/{nm}.png';bpy.ops.render.render(write_still=True)
    for o in S.objects:
        if o.type in('MESH','CURVE'):o.data.materials.clear();o.data.materials.append(em(o.name.split('.')[0]))
    c=S.cycles;c.use_denoising=False;c.samples=12;S.view_settings.view_transform='Raw';S.view_settings.look='None';S.world.node_tree.nodes['Background'].inputs[1].default_value=0;S.render.filepath=f'{OUT}/{nm}.m.png';bpy.ops.render.render(write_still=True)
    json.dump(dict(ax=ax,ay=ay,ppm=ppm),open(f'{OUT}/{nm}.json','w'));print('OK',nm,flush=True)
def lights():
    sun((-.6,-.7,.9),(1,.95,.86),3.7,5);sun((.8,-.5,.7),(1,.96,.9),2.1,5);sun((.5,.9,.7),(.9,.95,1),2.6,5);sun((-.7,.8,.6),(1,.9,.95),1.6,5)
for nm,f in FR.items():
    if ONLY and nm not in ONLY:continue
    reset(SPL,64,64,st=.35);lights();M=mats();B=pose(**f['p']);man(B,f['wear'],M,f.get('ov',{}))
    if 'bat' in f:G=np.eye(4);G[:3,:3]=RY(f['p'].get('yaw',0));bat_(*f['bat'],M,G);h,d=f['bat'];Q=G@fr(h,d,np.cross(nz(A([0,1.3,0])-A(h)),d));[addm((np.c_[q[0],np.ones(len(q[0]))]@(Q@mt(np.eye(3),(0,y,0))).T)[:,:3],q[2],M['bt'],'bt') for q,y in((FIST[0],0.),(FIST[0],.095))]
    if f.get('ball'):Q=B[5]@REST[5];ball_((Q@A([0,.13,.03,1]))[:3],M)
    p=PPM[f['v']];w,h=int(2.9*p)//2*2,int(2.6*p)//2*2;cy=1.1;e=4 if f['v']=='mnd' else 2;render(nm,w,h,0,cy,p,w/2,h/2+cy*p,e)
for nm,f in NEAR.items():
    if ONLY and nm not in ONLY:continue
    reset(SPL,64,64,st=.4);lights();M=mats();p=PPM['near'] if nm!='m0' else 420;w,h=[int(x*p)//2*2 for x in f['sz']];cx,cy=f['cam'];raw=lambda n,fn,lo,hi,st,t:mesh(n,fn,lo,hi,st,t,rigid=True)
    def put(d,m,Q=None):
        v=d[0] if Q is None else (np.c_[d[0],np.ones(len(d[0]))]@Q.T)[:,:3];addm(v,d[2],M[m],m)
    if nm=='h0':put(raw('grip',grip,[-.16,-.14,-.11],[.14,.18,.06],.0028,40000),'bt');put(raw('gsk',gsk,[-.27,-.4,-.17],[.24,.05,0],.004,9000),'skin');put(raw('gcf',gcf,[-.4,-.56,-.25],[.34,-.14,0],.005,14000),'tp');bat_((0,.0,0),(0,1,0),M)
    elif nm=='m0':put(raw('mitt',mitt,[-.19,-.2,-.09],[.19,.2,.09],.0035,20000),'lea')
    else:
        Q=np.eye(4);Q[:3,:3]=RY(180);put(raw('thr',thr,[-.09,-.26,-.06],[.09,.24,.09],.0026,40000),'skin',Q);put(raw('thc',thc,[-.1,-.52,-.13],[.16,-.08,.1],.005,12000),'tp',Q)
        if nm=='t0':ball_((Q@A([-.012,.176,.044,1]))[:3],M,.037,RY(30)@RX(60))
    cx,cy=cx,cy;render(nm,w,h,cx,cy+(.0),p,w/2-cx*p,h/2+cy*p)
