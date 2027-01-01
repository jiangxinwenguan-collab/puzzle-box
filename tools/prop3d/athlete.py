"""全能運動會的真人比例選手：用距離場捏出肌肉、臉、衣服，轉成三角網格＋骨架權重。
python3 athlete.py 輸出.bin → scene/athlete.bin（deflate）；app/26s-race-spo1.js 的 ATH 讀。
頂點格式與 tools/show3d 的吉祥物相同（20 位元組）：位置 i16×3、材質 u8、0、法線 i8×3、0、顏色＋遮蔽 u8×4、骨頭 u8×2、權重 u8、0。
材質：1 背心（號碼布） 2 短褲 20 皮膚 21 頭髮 22 鞋面 3 白布 4 鞋底 5 眼睛 8 泳帽／泳鏡"""
import numpy as np,sys,json,zlib,struct
from skimage.measure import marching_cubes
import fast_simplification as FS
L=np.linalg.norm;A=np.array
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def su(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k):return -su(-a,b,k)
def el(p,c,r,R=None):
    q=p-A(c)
    if R is not None:q=q@R
    r=A(r);k0=L(q/r,axis=-1);k1=L(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def rc(p,a,b,ra,rb):
    a,b=A(a,float),A(b,float);d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);return L(p-a-h[...,None]*d,axis=-1)-(ra+(rb-ra)*h)
def rot(ax,t):
    c,s=np.cos(t),np.sin(t);return A({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
rng=np.random.default_rng(4);N3=rng.random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f);o=0
    for x in(0,1):
        for y in(0,1):
            for z in(0,1):
                w=np.where(x,f[...,0],1-f[...,0])*np.where(y,f[...,1],1-f[...,1])*np.where(z,f[...,2],1-f[...,2]);o=o+w*N3[(i[...,0]+x)&31,(i[...,1]+y)&31,(i[...,2]+z)&31]
    return o
# ---- 骨架（休息姿勢，跟 ATH.rest 一致）----
HIP=A([0,.985,0]);TOR=A([0,1.045,0]);HEAD=A([0,1.59,.01]);AN=.62
def joints(s):
    sh=A([s*.2,1.475,0]);d=A([s*np.sin(AN),-np.cos(AN),0]);e=sh+d*.285;w=e+d*.265
    hj=A([s*.092,.945,0]);return sh,e,w,d,hj,hj+[0,-.435,0],hj+[0,-.865,0]
def mir(p):q=p.copy();q[...,0]=np.abs(q[...,0]);return q
def limbs(p):
    """皮膚：手臂、手、腿、脖子（左右對稱，用 x>0 那邊）"""
    sh,e,w,d,hj,k,an=joints(1);z=A([0,0,1.]);n=A([np.cos(AN),np.sin(AN),0])
    q=p
    D=rc(q,sh+A([-.012,-.01,0]),sh+d*.11,.053,.041)                                    # 三角肌
    D=su(D,rc(q,sh+d*.07+z*.016,e-d*.05+z*.012,.030,.031),.025);D=su(D,rc(q,sh+d*.06-z*.016,e-d*.07-z*.012,.032,.026),.025)
    D=su(D,rc(q,e-d*.08,e+d*.02,.029,.031),.025)
    f=rc(q,e+d*.01+n*.008,e+d*.12+n*.004,.035,.028);f=su(f,rc(q,e+d*.05-n*.01,w-d*.02,.027,.021),.025);f=su(f,rc(q,w-d*.03,w+d*.01,.0235,.022),.02);D=su(D,f,.03)
    # 手：掌＋四指微彎＋拇指（掌心朝大腿 -n）
    palm=rc(q,w+d*.02+z*.002,w+d*.075,.021,.026);palm=su(palm,rc(q,w+d*.03+z*.016,w+d*.08+z*.022,.017,.016),.02);palm=su(palm,rc(q,w+d*.03-z*.014,w+d*.08-z*.02,.017,.015),.02);D=su(D,palm,.02)
    for i,(o,l) in enumerate([(.027,.068),(.0095,.078),(-.008,.073),(-.0255,.058)]):
        a=w+d*.083+z*o;b=a+d*l*.42-n*.012;c=b+d*l*.3-n*.024;g=c+d*.004-n*.02
        D=su(D,np.minimum(rc(q,a,b,.0112,.0102),np.minimum(rc(q,b,c,.0102,.0095),rc(q,c,g,.0095,.0085))),.006)
    a=w+d*.03+z*.03-n*.006;b=a+d*.038+z*.018-n*.012;D=su(D,np.minimum(rc(q,a,b,.0145,.0125),rc(q,b,b+d*.028-n*.006,.0125,.0105)),.012)
    # 腿
    T=rc(q,hj+[.018,-.02,0],k+[0,.06,.004],.088,.052);T=su(T,rc(q,hj+[.02,-.12,.03],k+[.008,.09,.022],.055,.036),.04);T=su(T,rc(q,hj+[-.012,-.1,-.025],k+[.004,.08,-.022],.058,.032),.04)
    T=su(T,rc(q,k+[.022,.085,.02],k+[.018,.05,.022],.026,.022),.02);T=su(T,rc(q,k+[-.022,.075,.018],k+[-.018,.042,.02],.028,.022),.02)
    T=su(T,el(q,k+[0,.005,.03],[.03,.036,.024]),.02);T=su(T,rc(q,k+[0,.05,0],k+[0,-.05,-.002],.046,.042),.03)
    c=rc(q,k+[0,-.03,0],an+[0,.03,-.006],.043,.03);c=su(c,rc(q,k+[.018,-.09,-.03],k+[.012,-.2,-.018],.034,.022),.03);c=su(c,rc(q,k+[-.02,-.09,-.03],k+[-.014,-.215,-.018],.037,.022),.03)
    c=su(c,rc(q,k+[0,-.06,.016],an+[0,.06,.012],.024,.018),.03);c=su(c,rc(q,an+[0,.09,-.03],an+[0,.0,-.04],.011,.014),.02)
    c=su(c,el(q,an+[.03,.002,-.004],[.012,.015,.014]),.01);c=su(c,el(q,an+[-.03,.008,0],[.012,.015,.014]),.01);T=su(T,c,.03)
    T=su(T,rc(q,an+[0,.01,-.004],an+[0,-.05,.03],.034,.03),.03)
    nk=rc(q,[0,1.49,-.012],[0,1.64,.004],.06,.055);nk=su(nk,rc(q,[.0,1.57,-.03],[.13,1.505,-.014],.032,.036),.05);nk=su(nk,rc(q,[.018,1.505,.045],[.05,1.61,-.01],.012,.016),.02)
    return su(np.minimum(D,nk),T,.01)
def torso(p):
    D=el(p,[0,1.335,-.004],[.165,.2,.108]);D=su(D,rc(p*A([1,1,1.12]),[.045,1.24,0],[.036,1.06,.004],.115,.112),.08)
    D=su(D,el(p,[.068,1.392,.058],[.085,.07,.045]),.05);D=su(D,rc(p,[.1,1.42,-.06],[.11,1.27,-.045],.05,.04),.05)   # 胸肌、闊背肌
    D=su(D,rc(p,[.0,1.5,-.02],[.165,1.475,-.006],.045,.045),.05);D=su(D,el(p,[.045,1.17,.07],[.045,.12,.03]),.04)
    g=np.abs(p[...,0]);return D+.0025*np.exp(-(g/.014)**2)*sm(1.48,1.3,p[...,1])
def pelvis(p):
    D=rc(p,[.05,1.0,0],[.06,.95,-.01],.112,.112);D=su(D,el(p,[.075,.925,-.05],[.085,.09,.085]),.04);return D
def fold(p,s,a):return a*(noise(p*A([s,s*.55,s]))+.5*noise(p*A([s*2.1,s,s*2.1])+5)-.75)
def top(p):
    D=su(torso(p)-.007,pelvis(p)-.006,.03)+fold(p,17,.011)*sm(1.42,1.15,p[...,1])
    y=p[...,1];x=p[...,0];z=p[...,2]
    D=np.maximum(D,1.015-y)                                            # 下襬
    D=np.maximum(D,-rc(p,[.222,1.39,.0],[.25,1.53,0],.083,.1))         # 袖洞
    D=np.maximum(D,-rc(p,[0,1.545,.07],[0,1.62,.09],.088,.12));D=np.maximum(D,-el(p,[0,1.56,-.02],[.082,.055,.1]));D=np.maximum(D,y-1.52);return D
def shorts(p):
    sh,e,w,d,hj,k,an=joints(1);y=p[...,1];D=pelvis(p)-.01
    leg=rc(p,hj+[.02,-.01,-.004],hj+[.03,-.2,0],.112,.118);D=su(D,leg,.04)+fold(p+9,15,.016)*sm(1.03,.9,y);D=np.maximum(D,hj[1]-.165-y);D=np.maximum(D,y-1.04)
    wb=np.maximum(su(torso(p)-.006,pelvis(p)-.0115,.03),np.abs(y-1.018)-.014);D=np.minimum(D,wb)
    return np.maximum(D,-np.maximum(np.abs(p[...,0])-.004,y-hj[1]+.11))
def shoe(p):
    sh,e,w,d,hj,k,an=joints(1);q=p-an-A([.006,0,0]);z=q[...,2];y=q[...,1];r=rot('y',-.06);q=q@r
    D=rc(q,[0,-.026,-.04],[0,-.046,.1],.037,.03);D=su(D,el(q,[.004,-.046,.105],[.045,.034,.06]),.03);D=su(D,rc(q,[0,.0,-.03],[0,-.02,.03],.036,.03),.03);D=su(D,el(q,[0,-.02,-.055],[.03,.045,.028]),.02)
    D=np.maximum(D,-rc(q,[0,.03,-.008],[0,.08,-.012],.032,.045))
    for i in range(5):D=np.minimum(D,rc(q,[-.018,.006-i*.0095,.03+i*.0155],[.018,.006-i*.0095,.034+i*.0155],.0042,.0042))
    return np.maximum(D,-.068-y)
def sole(p):
    sh,e,w,d,hj,k,an=joints(1);q=(p-an-A([.006,0,0]))@rot('y',-.06);D=rc(q*A([1,0,1]),[0,0,-.046],[.004,0,.118],.041,.049);b=.5+.5*np.sin(q[...,2]*260)
    return np.maximum(D-.0,np.abs(q[...,1]+.071)-.0135)+.0015*b*sm(-.07,-.085,q[...,1])
def sock(p):
    sh,e,w,d,hj,k,an=joints(1);return np.maximum(rc(p,an+[0,.1,-.008],an+[0,-.02,0],.042,.041),p[...,1]-an[1]-.062)
# ---- 頭（頭骨原點 HEAD，局部座標）----
EY=A([.0325,.119,.0745]);ER=.0135
def face(q):
    """q 已鏡射；單位公尺"""
    D=el(q,[0,.155,-.012],[.0765,.088,.096]);D=su(D,el(q,[0,.1,.022],[.063,.085,.07]),.03);D=su(D,rc(q,[.0,.022,.058],[.05,.062,-.005],.018,.02),.035)       # 顱、臉、下顎
    D=su(D,el(q,[0,.019,.07],[.02,.0155,.016]),.02);D=su(D,el(q,[.045,.09,.056],[.02,.017,.02]),.03);D=su(D,el(q,[.04,.06,.04],[.018,.028,.03]),.03)                                                   # 下巴、顴骨
    D=su(D,rc(q,[.006,.141,.09],[.044,.143,.07],.0095,.009),.018)                                                                                 # 眉骨
    D=ss(D,el(q,[.0335,.12,.092],[.0205,.0125,.014]),.012)                                                                                       # 眼窩
    D=su(D,rc(q,[0,.134,.088],[0,.094,.1075],.0062,.0088),.011);D=su(D,el(q,[0,.0885,.109],[.0105,.0085,.0095]),.006);D=su(D,el(q,[.0115,.086,.099],[.0072,.0068,.0085]),.005)   # 鼻
    D=ss(D,el(q,[.0062,.0805,.1045],[.0036,.0028,.005]),.002)
    lid=L(q-EY,axis=-1)-ER-.0022;sl=el(q,EY+[0,-.0008,.012],[.0158,.0056,.02],rot('z',-.06));lid=np.maximum(lid,-sl);D=su(D,lid,.004);D=np.maximum(D,-(L(q-EY,axis=-1)-ER+.0005))
    x=q[...,0]
    D=su(D,rc(q,[0,.0562,.0905],[.019,.0545,.081],.0056,.003),.006);D=su(D,rc(q,[0,.0468,.0888],[.016,.0488,.0805],.0062,.003),.006);D=ss(D,rc(q,[0,.0518,.1],[.021,.0512,.09],.0016,.0012),.002)  # 嘴唇
    R=rot('y',-.45);e=q-A([.0795,.108,-.008]);e=e@R;ear=el(e,[0,0,0],[.0075,.031,.0195],rot('x',-.15));ear=ss(ear,el(e,[.008,.002,.003],[.006,.021,.0115]),.003);ear=su(ear,el(e,[.003,-.002,-.004],[.004,.013,.006]),.003);D=su(D,ear,.006)
    return D
def skull(q,g):return np.minimum(el(q,[0,.155,-.012],[.0765+g,.088+g,.096+g]),su(el(q,[0,.155,-.012],[.0765+g,.088+g,.096+g]),el(q,[0,.1,-.01],[.062+g,.07,.075+g]),.02))
def ridge(a,b):return .5*np.abs(np.sin(a))+.5*np.abs(np.sin(b))
def hairline(q,lo=.095):
    """髮際線：前額 .2、鬢角 .11、後頸 .06"""
    z=q[...,2];x=np.abs(q[...,0]);y=q[...,1];h=.06+(.105-.06)*sm(-.06,.0,z)+(.192-.105)*sm(.02,.055,z)-.012*sm(.03,.055,x)*sm(.03,.06,z);return h-y
def hair(q0,k):
    q=mir(q0);x,y,z=q0[...,0],q0[...,1],q0[...,2];an=np.arctan2(x,z+.03);n=noise(q0*70)
    ear=-(L((q-A([.084,.108,-.006]))*A([1,1,1]),axis=-1)-.031)
    if k==0:
        D=skull(q,.008)-.011*sm(.16,.24,y);st=noise(np.stack([an*16,y*26+z*20,z*0],-1))*.9+noise(np.stack([x*190,y*30,z*45],-1))*.7
        D=D-.0085*(st-.7)*(.35+sm(.14,.22,y));D=su(D,rc(q0,[-.045,.222,.055],[.05,.225,.05],.017,.02)-.006*(st-.8),.02)
        return np.maximum(np.maximum(D,hairline(q)+.006*(n-.5)),ear)
    if k==1:
        a=np.arctan2(y-.15,x);D=skull(q,.0085);st=np.sin(np.hypot(x,(y-.16))*0+a*46+noise(q0*30)*3);D=D-.0016*st;D=np.maximum(np.maximum(D,hairline(q)),ear)
        C=[[0,.19,-.1],[0,.2,-.135],[0,.165,-.168],[.004,.1,-.182],[.008,.03,-.176],[.004,-.03,-.168]];R=[.018,.024,.03,.028,.021,.005];T=9.
        for i in range(5):T=np.minimum(T,rc(q0,C[i],C[i+1],R[i],R[i+1])) if i<1 else su(T,rc(q0,C[i],C[i+1],R[i],R[i+1]),.01)
        T=T-.0026*np.sin(np.arctan2(x,z+.17)*11+noise(q0*40)*4);T=np.minimum(T,np.maximum(L((q0-A([0,.192,-.113]))*A([1,1,1]),axis=-1)-.021,0*x-1)+.002)
        return np.minimum(D,T)
    if k==2:
        D=np.full(x.shape,9.);g=np.random.default_rng(8)
        for i in range(230):
            u=(i+.5)/230;y1=1-u*1.25;r=np.sqrt(max(0,1-y1*y1));t=i*2.39996;c=A([0,.158,-.014])+A([np.cos(t)*r*.088,y1*.1,np.sin(t)*r*.106])*(1+g.random()*.05)
            if hairline(A([[abs(c[0]),c[1],c[2]]]))[0]>.004:continue
            b=np.abs(q0-c).max(-1)<.03
            if b.any():D[b]=su(D[b],L(q0[b]-c,axis=-1)-.0125-g.random()*.004,.004)
        D=su(D,skull(q,.012),.006);return np.maximum(np.maximum(D,hairline(q)+.004*n),ear)
    if k==3:
        D=skull(q,.0075)-.004*(noise(np.stack([an*22,y*40,z*40],-1))-.5);return np.maximum(np.maximum(D,hairline(q)),ear)
def band(q):D=np.abs(skull(mir(q),.0105))-.002;t=q[...,1]-.186+.25*(q[...,2]-.05)*-.35;return np.maximum(D,np.abs(t)-.014)
def cap(q0):
    q=mir(q0);return np.maximum(np.maximum(skull(q,.006)-.0012*np.exp(-(q0[...,0]/.003)**2),hairline(q)+.012),-9)
def gog(q0):
    q=mir(q0);D=el(q,[.034,.12,.088],[.024,.0165,.013]);s=np.maximum(np.abs(skull(q,.009))-.002,np.abs(q[...,1]-.122-(.05-q[...,2])*.25)-.005);return D,np.maximum(s,q[...,2]-.075)
# ---- 網格 ----
def mc(f,lo,hi,h,tgt=None):
    lo,hi=A(lo,float),A(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1;g=[lo[i]+np.arange(n[i])*h for i in range(3)]
    V=np.empty(n,np.float32)
    for i in range(0,n[0],24):
        P=np.stack(np.meshgrid(g[0][i:i+24],g[1],g[2],indexing='ij'),-1);V[i:i+24]=f(P)
    v,F,_,_=marching_cubes(V,0);v=v*h+lo;F=F[:,::-1]
    if tgt and len(F)>tgt:v,F=FS.simplify(v.astype(np.float32),F.astype(np.int32),1-tgt/len(F),agg=4);v=A(v,float)
    return v,F
def grad(f,v,e=.0012):
    o=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);return o/np.maximum(L(o,axis=-1,keepdims=True),1e-9)
def ao(f,v,n,s=(.006,.018,.045)):
    a=0
    for d in s:a=a+np.clip((d-f(v+n*d))/d,0,1)/len(s)
    return 1-np.clip(a*1.05,0,.92)
def orient(v,F,n):
    c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);s=(c*n[F].mean(1)).sum(-1);F=F.copy();b=s<0;F[b]=F[b][:,::-1];return F
def seg(p,a,b):return rc(p,a,b,0,0)
def weights(v,part):
    """15 根骨頭：0 骨盆 1 胸 2 頭 3-5 左手 6-8 右手 9-11 左腿 12-14 右腿；取最近兩根"""
    W=np.full((len(v),15),9.);W[:,0]=seg(v,[-.06,.97,0],[.06,.97,0])-.06;W[:,1]=np.minimum(seg(v,[0,1.12,0],[0,1.45,0])-.1,seg(v,[-.13,1.45,0],[.13,1.45,0])-.03);W[:,2]=seg(v,[0,1.64,0],[0,1.7,0])-.04
    for s,a,l in((-1,3,9),(1,6,12)):
        sh,e,w,d,hj,k,an=joints(s);W[:,a]=seg(v,sh+d*.05,e)-.035;W[:,a+1]=seg(v,e,w)-.03;W[:,a+2]=seg(v,w+d*.03,w+d*.17)-.02;W[:,l]=seg(v,hj-[0,.06,0],k)-.065;W[:,l+1]=seg(v,k,an)-.04;W[:,l+2]=seg(v,an+[0,-.03,-.03],an+[0,-.05,.11])-.03
    if part in('top',):W[:,3:]=np.where(v[:,1:2]>1.2,W[:,3:]+.03,9);W[:,1]-=.02
    if part=='top':W[:,[4,5,7,8,9,10,11,12,13,14]]=9
    if part=='shorts':W[:,[2,3,4,5,6,7,8,10,11,13,14]]=9;W[:,1]=np.where(v[:,1]>1.03,W[:,1],9)
    if part in('shoe','sole'):W[:,[i for i in range(15) if i not in(11,14)]]=9
    if part=='skin':
        up=v[:,1]>1.2;W[np.ix_(up,[0]+list(range(9,15)))]=9;arm=np.abs(v[:,0])>.24;W[np.ix_(arm,[0,1,2]+list(range(9,15)))]=np.where(np.abs(v[arm][:,0:1])>.27,9,W[arm][:,[0,1,2]+list(range(9,15))]);W[np.ix_(~up&~arm,range(1,9))]=9
    for s,i in((1,[3,4,5,9,10,11]),(-1,[6,7,8,12,13,14])):W[np.ix_(v[:,0]*s>.012,i)]=9
    i=np.argsort(W,1)[:,:2];d=np.take_along_axis(W,i,1);t=.5+.5*np.clip((d[:,1]-d[:,0])/.055,0,1);t=np.where(d[:,1]>5,1,t);return i,t
def pack(v,n,mat,col,a,b,w):
    o=np.zeros((len(v),20),np.uint8);o[:,0:6]=np.round(np.clip(v*16000,-32767,32767)).astype('<i2').view(np.uint8).reshape(-1,6);o[:,6]=mat;o[:,8:11]=np.round(np.clip(n,-1,1)*127).astype(np.int8).view(np.uint8).reshape(-1,3)
    o[:,12:15]=np.clip(np.round(col*255),0,255);o[:,15]=np.clip(a*255,0,255);o[:,16:18]=b;o[:,18]=np.round(w*255);return o
def head_bone(v):return np.tile([2,2],(len(v),1)),np.ones(len(v))
def eye():
    """眼球：同心圓對著正前方，虹膜邊緣才會乾淨"""
    R=[(0,'p'),(.13,'p'),(.2,'p'),(.205,'i'),(.44,'i'),(.46,'r'),(.5,'w'),(.75,'w'),(1.05,'w'),(1.5,'w')];C=dict(p=(.02,.02,.03),i=(.3,.17,.09),r=(.1,.06,.05),w=(.93,.92,.9));V,N,K,F=[],[],[],[];m=18
    for a,c in R:
        for j in range(m):t=j/m*2*np.pi;d=A([np.sin(a)*np.cos(t),np.sin(a)*np.sin(t),np.cos(a)]);V.append(d*ER);N.append(d);K.append(C[c])
    for i in range(len(R)-1):
        for j in range(m):a,b=i*m+j,i*m+(j+1)%m;F+=[[a,b+m,b],[a,a+m,b+m]]
    return A(V),A(N),A(K),A(F)
def brow():
    V,N,F=[],[],[];n=9
    for s in(1,-1):
        o=len(V)
        for i in range(n):
            t=i/(n-1);x=.011+.039*t;y=.1385+.0085*np.sin(t*2.2)-.002*t;h=.0042*(1-t)**.5*(.35+.65*min(1,t*6+.3))+.0008
            for k in(-1,0,1):
                p=A([x,y+h*k,.13]);
                for _ in range(40):p[2]-=max(1e-5,face(p[None])[0])*.8
                g=grad(face,p[None])[0];p=p+g*(.0022 if k==0 else .0002);V.append(p*[s,1,1]);N.append(g*[s,1,1])
        for i in range(n-1):
            for k in(0,1):a=o+i*3+k;F+=[[a,a+3,a+4],[a,a+4,a+1]] if s>0 else [[a,a+4,a+3],[a,a+1,a+4]]
    return A(V),A(N),F
def build(lv):
    near=lv==0;P=[];add=lambda *x:P.append(x)
    def part(nm,f,lo,hi,h,t,mat,colf=None,occ=None,cull=None,hd=False):
        v,F=mc(f,lo,hi,h,t);n=grad(f,v);F=orient(v,F,n)
        if cull is not None:
            k=cull(v);F=F[~k[F].all(1)];u,i=np.unique(F,return_inverse=True);v,n=v[u],n[u];F=i.reshape(-1,3)
        a=ao(occ or f,v,n);c=np.ones((len(v),3)) if colf is None else colf(v)
        if hd:v=v+HEAD;b,w=head_bone(v)
        else:b,w=weights(v,nm)
        m=mat(v) if callable(mat) else np.full(len(v),mat);return v,n,m,c,a,b,w,F
    M=lambda f:lambda p:f(mir(p))
    allb=lambda p:np.minimum.reduce([limbs(mir(p)),top(mir(p)),shorts(mir(p)),shoe(mir(p))])
    skc=lambda v:1-A([.02,.07,.08])*sm(.45,.75,noise(v*19))[:,None]
    B=[part('skin',M(limbs),[-.62,.0,-.16],[.62,1.64,.17],.0062 if near else .011,9000 if near else 1300,20,skc,allb,lambda v:(np.minimum(top(mir(v)),shorts(mir(v)))<-.009)|((np.abs(v[:,0])<.3)&(v[:,1]>.8)&(v[:,1]<1.2))),
       part('top',M(top),[-.24,1.0,-.16],[.24,1.54,.16],.006 if near else .011,3600 if near else 500,1,None,allb),
       part('shorts',M(shorts),[-.26,.74,-.17],[.26,1.05,.17],.006 if near else .011,3200 if near else 460,2,None,allb),
       part('shoe',M(shoe),[-.17,-.01,-.11],[.17,.17,.2],.004 if near else .01,3400 if near else 300,22,lambda v:np.where((np.abs(mir(v)[:,0]-.1)<.02)&(shoe_lace(v))[...],1.,1.)[:,None]*np.ones(3),allb),
       part('sole',M(sole),[-.17,-.02,-.11],[.17,.04,.2],.0045 if near else .01,1200 if near else 160,4,lambda v:np.full((len(v),3),.95),allb)]
    if near:B.append(part('shoe',M(sock),[-.16,.0,-.08],[.16,.16,.08],.005,700,3,lambda v:np.full((len(v),3),.96),allb))
    fc=lambda q:face(mir(q));ncut=lambda q:np.maximum(fc(q),-9)
    def fcol(v):
        q=mir(v);c=np.ones((len(v),3));lip=sm(.0035,-.0015,rc(q,[0,.0518,.0885],[.019,.0517,.0795],.0076,.0032))*sm(.083,.088,q[:,2]);ck=sm(.03,0,L(q-A([.045,.08,.06]),axis=-1));er=sm(.03,.0,L(q-A([.082,.105,-.01]),axis=-1));ns=sm(.02,0,L(q-A([0,.09,.11]),axis=-1))
        ld=sm(.0055,.0035,np.abs(L(q-EY,axis=-1)-ER-.0022)+np.abs(el(q,EY+[0,-.0008,.012],[.0158,.0056,.02],rot('z',-.06)))*.9)*(q[:,1]>EY[1]-.001)
        for k,a in((lip,[.14,.34,.3]),(ck,[.0,.06,.05]),(er,[.02,.14,.12]),(ns,[0,.1,.09]),(ld,[.72,.78,.8])):c=c-k[:,None]*A(a)
        return np.clip(c,.05,1)
    B.append(part('h',fc,[-.1,-.03,-.12],[.1,.26,.13],.0026 if near else .008,9500 if near else 700,20,fcol,None,lambda v:(v[:,1]<-.01)|(skull(mir(v),-.006)<0),True))
    ev,en,ek,eF=eye()
    for s in(1,-1):
        v=ev+EY*[s,1,1]+HEAD;b,w=head_bone(v);B.append((v,en,np.full(len(v),5),ek,np.full(len(v),.95),b,w,eF))
    bv,bn,bF=brow();b,w=head_bone(bv);B.append((bv+HEAD,bn,np.full(len(bv),21),np.full((len(bv),3),.8),np.full(len(bv),.9),b,w,A(bF)))
    H=[]
    for k in range(4):
        f=lambda q,k=k:hair(q,k);hc=lambda v:(.72+.5*noise(v*A([90,30,60])))[:,None]*np.ones(3)
        R=[part('hr',f,[-.125,-.05,-.22],[.125,.3,.13],.0036 if near else .008,[6000,7000,7000,4000][k] if near else 600,21,hc,lambda q,f=f:np.minimum(f(q),fc(q)),lambda v:skull(mir(v),-.004)<0,True)]
        if k==3:R.append(part('hr',band,[-.11,.13,-.13],[.11,.25,.12],.0032 if near else .006,1500 if near else 240,3,None,None,None,True))
        H.append(R)
    R=[part('hr',cap,[-.11,.03,-.13],[.11,.27,.12],.004 if near else .008,2600 if near else 500,1,None,lambda q:np.minimum(cap(q),fc(q)),lambda v:skull(mir(v),-.002)<0,True),
       part('hr',lambda q:gog(q)[0],[-.07,.09,.06],[.07,.15,.11],.0028 if near else .006,1000 if near else 160,8,lambda v:np.full((len(v),3),A([.06,.09,.2])),None,None,True),
       part('hr',lambda q:gog(q)[1],[-.11,.08,-.13],[.11,.19,.09],.0032 if near else .006,1200 if near else 200,8,lambda v:np.full((len(v),3),.08),None,None,True)]
    H.append(R);return B,H
def shoe_lace(v):return np.zeros(len(v),bool)
def merge(Ps):
    V,I,o=[],[],0
    for v,n,m,c,a,b,w,F in Ps:V.append(pack(v,n,m,c,a,b,w));I.append(F.astype(np.uint32)+o);o+=len(v)
    V=np.concatenate(V);I=np.concatenate(I).ravel();
    # 依面的順序重排頂點，壓得比較小
    u,f=np.unique(I,return_index=True);od=u[np.argsort(f)];mp=np.zeros(len(V),np.int64);mp[od]=np.arange(len(od));return V[od],mp[I].astype('<u2') if len(od)<65536 else 1/0
def delta(q):q=q.astype(np.uint8);d=q.copy();d[1:]=q[1:]-q[:-1];return d.T.tobytes()
if __name__=='__main__':
    out=b'';J={};from concurrent.futures import ProcessPoolExecutor as E
    with E(2) as e:RR=list(e.map(build,[0,1]))
    for lv,(B,H) in enumerate(RR):
        for nm,Ps in [('b',B)]+[('h%d'%i,h) for i,h in enumerate(H)]:
            V,I=merge(Ps);J[nm+str(lv)]=[len(out),len(V),len(I)];out+=delta(V)+delta((np.diff(I.astype(np.int32),prepend=0)&65535).astype('<u2').view(np.uint8).reshape(-1,2));print(nm,lv,len(V),len(I)//3)
    j=json.dumps(J,separators=(',',':')).encode();z=zlib.compressobj(9,zlib.DEFLATED,-15);d=z.compress(struct.pack('<I',len(j))+j+out)+z.flush();open(sys.argv[1],'wb').write(d);print(len(d)//1024,'KB')
