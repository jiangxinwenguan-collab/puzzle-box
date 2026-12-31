# 地圖 3：雕像館——玻璃屋頂的石砌中庭：下沉的大廳、寬石階、三面高台、拱廊與廊道
# 參考實景：羅浮宮 Cour Marly、Cour Puget（照片出處寫在 README）；雕像與配置是重新擺的
from kit2 import *
import pat3 as p3
def stonify(w,o,col,key,r=.42,k=.62):
    """掃描模型換成石頭或銅：留住凹凸和明暗，顏色重上"""
    me=o.data;by={L.id:L for L in w.lay.values()}
    for i,m in enumerate(me.materials):
        L=by[m['L']];K=L.key+':'+key
        if K not in w.lay:
            N=w.layer(K,L.big,(.5,.5,.5),r=r);g=L.d.mean(2,keepdims=True);g=g/max(g.mean(),1e-3);N.d=np.clip(np.clip(g,.45,1.5)**k*np.array(col,np.float32),0,1);N.n=L.n;N.m[:]=.55 if key=='bronze' else 0;N.a=L.a
        me.materials[i]=w.mat(w.lay[K])
    return o
def build():
    X,Y,Z=26.,17.2,10.;w=World('m3',(X,Y,Z),5);w.ml=1;q=lib(w);k=q.k;P=q.P;WM,PM,SM,KM,GR,ORN,GO,BR,DK,WD,LB=[getattr(q,n) for n in 'WM PM SM KM GR ORN GO BR DK WD LB'.split()]
    G=lambda key,fn,big=True,r=.8:(lambda g:w.layer(key,big,g[0],g[1],r))(gen(key,fn))
    FA=G('fac',lambda:p3.ashlar('#d8c49c',3,2,5,var=.07),r=.88);TW=G('ter',lambda:p3.ashlar('#cdbc9f',7,2,5,gap=1.6,var=.10,deep=.3),r=.7);FL=G('flr3',lambda:p3.ashlar('#d3c6ae',12,2,4,gap=1.5,var=.06,deep=.25),r=.42);LS=w.layer('lime',True,*p3.stone('#d9c8a4',14,k=.07),r=.85);PN=G('pane',p3.pane,False,.25);WS=w.layer('white_st',True,*p3.stone('#ddd3c0',22,k=.06),r=.55)
    os.makedirs(GEN,exist_ok=True);lf=[p3.leaves(seed=s,cols=('#23431c','#2f5526','#3d682e','#4f7a38')) for s in(3,)];LF=w.layer('leaf',False,lf[0].convert('RGB'),None,.75,0.,None,lf[0].split()[3]);BK=w.tex('bark_brown_02',big=False);SO=w.layer('soil',False,*p3.stone('#4a3a2b',31,z=512,k=.5),r=.95);BX=w.tex('oak_veneer_01',tint=(.95,.78,.58),big=False)
    H1=1.6;xL,xR,yB,fx0,fx1,fyB=5.6,20.4,13.2,2.,24.,15.2;zf=lambda n:n*.1-.005;ZT=zf(16)
    V=Vector
    def q4(a,b,c,d,L,n,sc=2.4,lw=1.,uv=None,off=(0,0)):
        a,b,c,d=map(V,(a,b,c,d));u=(b-a);v=(d-a);o=k.grid([[a,b],[d,c]],uv or [[(off[0],off[1]),(off[0]+u.length/sc,off[1])],[(off[0],off[1]+v.length/sc),(off[0]+u.length/sc,off[1]+v.length/sc)]],L,lambda p:V(n),False);o['lw']=lw;return o
    flat=lambda x0,y0,x1,y1,z,L=FL,sc=2.4,lw=1.:q4((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),L,(0,0,1),sc,lw,[[(x0/sc,y0/sc),(x1/sc,y0/sc)],[(x0/sc,y1/sc),(x1/sc,y1/sc)]])
    def up(x0,y0,x1,y1,z0,z1,L,n,sc=2.4,lw=1.):
        ln=math.hypot(x1-x0,y1-y0);s=(x0+y0);return q4((x0,y0,z0),(x1,y1,z0),(x1,y1,z1),(x0,y0,z1),L,n,sc,lw,[[(s/sc,z0/sc),((s+ln)/sc,z0/sc)],[(s/sc,z1/sc),((s+ln)/sc,z1/sc)]])
    # ===== 地板與高台 =====
    flat(xL,0,xR,7.72,0);flat(xL,7.72,xR,yB,zf(4));flat(0,0,xL,Y,ZT);flat(xR,0,X,Y,ZT);flat(xL,yB,xR,Y,ZT)
    xs0,xs1,ys=11.3,14.7,9.84            # 中間往後高台的樓梯
    up(xL,5.48,xL,0,0,ZT,TW,(1,0,0));up(xR,0,xR,5.48,0,ZT,TW,(-1,0,0));up(xL,yB,xL,7.72,0,ZT,TW,(1,0,0));up(xR,7.72,xR,yB,0,ZT,TW,(-1,0,0));up(xL,yB,xs0,yB,0,ZT,TW,(0,-1,0));up(xs1,yB,xR,yB,0,ZT,TW,(0,-1,0))
    def steps(ax,u0,u1,v0,sg,n0,n1,L=TW,label=None):
        """ax 走的方向；每階 10 公分高、28 公分深"""
        for i in range(n0,n1):
            a=v0+sg*.28*(i-n0);b=a+sg*.28;z0,z1=(zf(i) if i else 0),zf(i+1)
            if ax=='y':q4((u0,a,z0),(u1,a,z0),(u1,a,z1),(u0,a,z1),L,(0,-sg,0),1.2);q4((u0,a-sg*.018,z1),(u1,a-sg*.018,z1),(u1,b,z1),(u0,b,z1),WS,(0,0,1),1.2,off=(i*.37,i*.21));q4((u0,a-sg*.018,z1-.025),(u1,a-sg*.018,z1-.025),(u1,a-sg*.018,z1),(u0,a-sg*.018,z1),WS,(0,-sg,0),1.2,.5)
            else:q4((a,u0,z0),(a,u1,z0),(a,u1,z1),(a,u0,z1),L,(-sg,0,0),1.2);q4((a-sg*.018,u0,z1),(b,u0,z1),(b,u1,z1),(a-sg*.018,u1,z1),WS,(0,0,1),1.2,off=(i*.37,i*.21))
    wd=1.4;sy=1.0
    steps('y',xL+wd,xR-wd,6.60,1,0,4);steps('y',xs0,xs1,ys,1,4,16)
    for s,x0,x1 in((1,xL,xL+wd),(-1,xR-wd,xR)):
        steps('y',x0,x1,sy,1,0,16);flat(x0,5.48,x1,7.72,ZT);xi=x1 if s==1 else x0;up(xi,5.48,xi,7.72,0,ZT,TW,(s,0,0));up(x0,7.72,x1,7.72,zf(4),ZT,TW,(0,1,0))
    def cheek(xa,xb,ya,yb,za,zb,h=.42,L=TW,z0=0):
        """樓梯旁邊斜斜的石欄"""
        A=[(ya,z0),(yb,z0),(yb,zb+h),(ya,za+h)];VV=[(xa,a,b) for a,b in A]+[(xb,a,b) for a,b in A];F=[(0,1,2,3),(7,6,5,4),(3,2,6,7),(0,3,7,4),(1,5,6,2)];U=[]
        for f in F:
            for i in f:c=VV[i];U.append((c[1]/2.4,c[2]/2.4) if f in F[:2] else (c[0]/2.4,c[1]/2.4))
        return k.out(w.mesh(VV,F,U,L))
    for q_ in((xL+wd,xL+wd+.2,sy,5.48,.1,H1),(xR-wd-.2,xR-wd,sy,5.48,.1,H1),(xs0-.2,xs0,ys,yB,.5,H1),(xs1,xs1+.2,ys,yB,.5,H1)):
        with w.obj('石欄',0):cheek(*q_)
    pw,ph=.30,.62
    def para(x0,y0,x1,y1,z=H1,h=ph):
        with w.obj('石矮牆',0 if abs(x1-x0)>abs(y1-y0) else 90):
            c=((x0+x1)/2,(y0+y1)/2);d=(max(abs(x1-x0),pw),max(abs(y1-y0),pw));w.box((*c,z+h/2-.02),(*d,h),TW,2.4,bev=.004);w.box((*c,z+h+.015),(d[0]+.06,d[1]+.06,.06),WS,1.2,bev=.008)
    h_=pw/2
    para(xL-h_,.05,xL-h_,5.48);para(xR+h_,.05,xR+h_,5.48);para(xL+wd-h_+.2,5.50,xL+wd-h_+.2,7.72);para(xR-wd+h_-.2,5.50,xR-wd+h_-.2,7.72);para(xL,7.72-h_,xL+wd-.12,7.72-h_);para(xR-wd+.12,7.72-h_,xR,7.72-h_)
    para(xL-h_,7.72,xL-h_,yB+pw);para(xR+h_,7.72,xR+h_,yB+pw);para(xL,yB+h_,xs0-.2,yB+h_);para(xs1+.2,yB+h_,xR,yB+h_)
    # ===== 拱廊 =====
    def arc(o,d,n,B,wo,z0,hs,z1,t,L=FA,back=None,label=None,lw=.7):
        """一個開間：o 左下、d 沿牆、n 朝中庭；back=有底的壁龕"""
        o,d,n=V((*o,0)),V((*d,0)),V((*n,0));u0,u1=(B-wo)/2,(B+wo)/2;R=wo/2;c=B/2;m=14;C=[(c-R*math.cos(math.pi*i/m),z0+hs+R*math.sin(math.pi*i/m)) for i in range(m+1)];p=lambda u,z,e=0.:o+d*u+n*e+Z3*z;s0=(o.x+o.y)
        for e,nn in((0,n),(-t,-n)) if back is None else ((0,n),):
            f=lambda a,b,c_,d_:q4(p(*a,e),p(*b,e),p(*c_,e),p(*d_,e),L,nn,2.4,lw,[[((s0+a[0])/2.4,a[1]/2.4),((s0+b[0])/2.4,b[1]/2.4)],[((s0+d_[0])/2.4,d_[1]/2.4),((s0+c_[0])/2.4,c_[1]/2.4)]])
            f((0,z0),(u0,z0),(u0,z1),(0,z1));f((u1,z0),(B,z0),(B,z1),(u1,z1))
            for i in range(m):f(C[i],C[i+1],(C[i+1][0],z1),(C[i][0],z1))
        K=[(u0,z0)]+C+[(u1,z0)];l=[0]
        for a,b in zip(K,K[1:]):l.append(l[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
        mid=p(c,z0+hs*.6);o_=k.grid([[p(*a,0) for a in K],[p(*a,-t) for a in K]],[[(x/1.6,0) for x in l],[(x/1.6,t/1.6) for x in l]],L,lambda g:mid-g,False);o_['lw']=lw
        if back is not None:x=q4(p(u0,z0,-t),p(u1,z0,-t),p(u1,z0),p(u0,z0),FL if L is FA else L,(0,0,1));x['lw']=lw   # 龕裡的地板
        if back is not None:o_=k.grid([[p(*a,-t) for a in K],[p(a[0],z0,-t) for a in K]],[[((s0+a[0])/2.4,a[1]/2.4) for a in K],[((s0+a[0])/2.4,z0/2.4) for a in K]],back,lambda g:n,False);o_['lw']=lw
        A=[p(c-(R+.02)*math.cos(math.pi*i/20),z0+hs+(R+.02)*math.sin(math.pi*i/20)) for i in range(21)];ct=p(c,z0+hs);x=k.sweep(A,[n]*21,[(a-ct).normalized() for a in A],[(0,0),(.05,0),(.05,.06),(.035,.07),(.035,.13),(.07,.15),(.07,.20),(0,.22)],LS,1.,0,False,True);x['lw']=.6
        rot=math.degrees(math.atan2(d.y,d.x))
        for a,b in((0,u0),(u1,B)):
            for zz,hh,ex in((z0+hs-.07,.05,.05),(z0+hs-.02,.06,.08),(z0+.16,.32,.04)):
                g=t if back is None else 0;cc=o+d*(a+b)/2+n*((ex-(g+ex if g else 0))/2);x=w.box((*cc.xy,zz),(b-a+.02,(g+2*ex) if g else ex*2,hh),LS,1.3,rot,bev=.006);x['lw']=.5
        kc=p(c,z0+hs+R+.14,.05);x=w.box(kc,(.20,.20,.34),LS,1.,rot,bev=.012);x['lw']=.6
        return p(c,z0,0)
    z2=4.75;hs=1.75;B=2.2;t=.4
    nB=int(round((fx1-fx0)/B));nS=int(round(fyB/B*1.0));Bs=fyB/nS
    for i in range(nB):arc((fx0+i*B,fyB),(1,0),(0,-1),B,1.36,ZT,hs,z2,t)
    for i in range(nS):arc((fx0,i*Bs),(0,1),(1,0),Bs,1.34,ZT,hs,z2,t);arc((fx1,i*Bs),(0,1),(-1,0),Bs,1.34,ZT,hs,z2,t)
    # 正面牆（大廳這側到地）：高拱龕
    nf=5;Bf=(xR-xL)/nf
    for i in range(nf):arc((xL+i*Bf,0),(1,0),(0,1),Bf,1.7,0,2.35,z2,.42,back=LS)
    for a,b in((fx0,xL),(xR,fx1)):arc((a,0),(1,0),(0,1),b-a,1.36,ZT,hs,z2,.38,back=LS)
    for a,b in((0,fx0-t),(fx1+t,X)):up(a,0,b,0,ZT,z2,LS,(0,1,0))
    # 廊道：外牆、天花板
    up(0,0,0,Y,ZT,z2,LS,(1,0,0),2.4,.8);up(X,0,X,Y,ZT,z2,LS,(-1,0,0),2.4,.8);up(0,Y,X,Y,ZT,z2,LS,(0,-1,0),2.4,.8)
    dn=lambda x0,y0,x1,y1:q4((x0,y0,4.35),(x1,y0,4.35),(x1,y1,4.35),(x0,y1,4.35),LS,(0,0,-1),2.4,.5)
    dn(0,0,fx0-t,Y);dn(fx1+t,0,X,Y);dn(fx0-t,fyB+t,fx1+t,Y)
    RAIL=[(0,0),(.03,0),(.03,.10),(0,.12)]
    for a,b in(((0,Y),(0,0)),((X,0),(X,Y)),((X,Y),(0,Y))):k.run(a,b,ZT,[(0,0),(.04,0),(.04,.22),(.02,.25),(0,.26)],WS,1.3,0,(),True);k.run(a,b,4.35-.22,q.CORN[:7],LS,1.)
    # ===== 樓上立面 =====
    zr=7.75;ins=((fx0,0,fx0,fyB,(1,0,0)),(fx1,fyB,fx1,0,(-1,0,0)),(fx1,0,fx0,0,(0,1,0)),(fx0,fyB,fx1,fyB,(0,-1,0)))
    for x0,y0,x1,y1,n in ins:
        up(x0,y0,x1,y1,z2,zr,FA,n,2.4,.45);n_=V(n)
        for z,pr in((z2-.10,[(0,0),(.05,.02),(.06,.10),(.14,.16),(.20,.18),(.20,.27),(.10,.30),(0,.36)]),(zr-.62,[(0,0),(.03,.01),(.03,.05),(.0,.06)]),(zr-.36,[(0,0),(.05,.02),(.07,.10),(.18,.17),(.24,.20),(.24,.30),(.10,.36)])):x=k.sweep([(x0,y0,z),(x1,y1,z)],n,Z3,pr,LS,1.4,0,False);x['lw']=.5
        x=k.sweep([(x0,y0,zr-.56),(x1,y1,zr-.56)],n,Z3,[(.012,0),(.014,.01),(.014,.18),(.012,.19)],w.layer('orn_st',False,gen('orn',pt.ornament)[0],gen('orn',pt.ornament)[1],.85,0.,lambda D:np.clip((D.mean(2,keepdims=True)*.55+.45)*np.array([.86,.77,.60]),0,1)),1.,1,False);x['lw']=.5
        d=V((x1-x0,y1-y0,0));ln=d.length;d/=ln;m=nB if n[1] else nS;bb=ln/m;rot=math.degrees(math.atan2(d.y,d.x))
        for i in range(m):
            c=V((x0,y0,0))+d*(bb*(i+.5));W_,z0,z1=.84,5.22,6.66;r_=d
            def bx(u,z,a,b,dp,L=LS):x=w.box((*(c+d*u+n_*(dp/2-.01)).xy,z),(a,dp,b),L,1.1,rot,bev=.006,col=False);x['lw']=.45
            for zz0,zz1,ww,vv in((z0,z1,W_,(0,1)),):
                a=c-d*ww/2+n_*.012;b=c+d*ww/2+n_*.012;x=q4(a+Z3*zz0,b+Z3*zz0,b+Z3*zz1,a+Z3*zz1,PN,n,1,.4,[[(0,vv[0]),(1,vv[0])],[(0,vv[1]),(1,vv[1])]])
            for u in(-.5,.5):bx(u,(z0+z1)/2,.15,z1-z0+.06,.09)
            bx(0,z1+.07,1.18,.16,.11);bx(0,z0-.06,1.26,.11,.19);bx(0,z1+.19,1.40,.08,.24)
            for u in(-.62,.62):bx(u,z1+.03,.11,.26,.17)
    # ===== 玻璃屋頂 =====
    x0,x1,y0,y1=fx0-.05,fx1+.05,-.05,fyB+.05;yc=(y0+y1)/2;hz=9.85;ra,rb=x0+6.2,x1-6.2;S4=1.15;SK=q.SK
    for A,n in(([(x0,y0),(x1,y0),(rb,yc),(ra,yc)],0),([(x1,y1),(x0,y1),(ra,yc),(rb,yc)],0),([(x0,y1),(x0,y0),(ra,yc),(ra,yc)],1),([(x1,y0),(x1,y1),(rb,yc),(rb,yc)],1)):
        P3=[V((a[0],a[1],zr if j<2 else hz)) for j,a in enumerate(A)];sl=math.hypot(hz-zr,(yc-y0) if n==0 else (ra-x0));uv=[(((p.x if n==0 else p.y))/S4,(0 if j<2 else sl)/S4) for j,p in enumerate(P3)]
        if n:P3=P3[:3];uv=uv[:3]
        nn=(P3[1]-P3[0]).cross(P3[2]-P3[0]);f=tuple(range(len(P3)));f=f if nn.z<0 else f[::-1];o=w.mesh(P3,[f],[uv[i] for i in f],SK,1.55,col=False);o['sky']=1;o.visible_shadow=o.visible_diffuse=o.visible_glossy=False
    ST=w.layer('steel',False,(.20,.215,.225),r=.5,m=.3);bm=lambda a,b,t:k.beam(a,b,t,ST,col=False).__setitem__('lw',.3)
    for a,b in(((x0,y0),(ra,yc)),((x0,y1),(ra,yc)),((x1,y0),(rb,yc)),((x1,y1),(rb,yc))):bm((*a,zr-.03),(*b,hz-.05),.13)
    bm((ra,yc,hz-.05),(rb,yc,hz-.05),.13)
    for a,b in(((x0,y0),(x1,y0)),((x0,y1),(x1,y1)),((x0,y0),(x0,y1)),((x1,y0),(x1,y1))):bm((*a,zr+.0),(*b,zr+.0),.12)
    zz=lambda x,y:zr+(hz-zr)*min((x-x0)/(ra-x0),(x1-x)/(x1-rb),(y-y0)/(yc-y0),(y1-y)/(y1-yc),1)-.05
    for i in range(1,18):
        x=x0+(x1-x0)*i/18;ym=lambda s:yc+s*(0 if ra<=x<=rb else (yc-y0)*(1-min((x-x0)/(ra-x0),(x1-x)/(x1-rb))))
        for s,ye in((-1,y0),(1,y1)):bm((x,ye,zr-.02),(x,ym(s),zz(x,ym(s))),.045)
    for f in(.33,.66):
        a,b,c,d=(x0+(ra-x0)*f,y0+(yc-y0)*f),(x1-(x1-rb)*f,y0+(yc-y0)*f),(x1-(x1-rb)*f,y1-(y1-yc)*f),(x0+(ra-x0)*f,y1-(y1-yc)*f);h=zr+(hz-zr)*f-.05
        for p,r_ in((a,b),(b,c),(c,d),(d,a)):bm((*p,h),(*r_,h),.045)
    for j in range(1,11):
        y=y0+(y1-y0)*j/11;f=1-abs(y-yc)/(yc-y0);
        for xe,s in((x0,1),(x1,-1)):bm((xe,y,zr-.02),(xe+s*(ra-x0)*f,y,zr+(hz-zr)*f-.05),.045)
    # ===== 光 =====
    w.light('AREA',(13,yc,zr-.1),760,(.90,.95,1.),21.,(0,0,0),14.4);w.light('SUN',(0,0,12),4.6,(1.,.90,.74),.010,(38,0,62));w.sky((.6,.7,.9),0.)
    for i in range(nB):
        if i%2==0:w.light('POINT',(fx0+(i+.5)*B,16.45,4.0),24,(1.,.90,.76),.12)
    for i in range(0,nS):
        for x in(.8,X-.8):
            if i%2==0:w.light('POINT',(x,(i+.5)*Bs,4.0),24,(1.,.90,.76),.12)
    # ===== 雕像 =====
    def ped(x,y,z,sx,sy,h,L=WS,rot=0,label='雕像基座'):
        with w.obj(label,rot):w.box((x,y,z+.05),(sx+.10,sy+.10,.11),L,.9,rot);w.box((x,y,z+h/2+.02),(sx,sy,h-.10),L,.9,rot);w.box((x,y,z+h-.035),(sx+.07,sy+.07,.07),L,.9,rot)
        return z+h
    MB,BZ=(.80,.765,.69),(.17,.235,.20);T4=zf(4)
    def scan(n,x,y,z,rot,s,col=MB,key='marble',label=None,tri=5000,rx=0):
        with w.obj(label or '石像',rot):return stonify(w,P(n,x,y,rot,z=z,s=s,tri=tri,rx=rx),col,key,.45 if key=='marble' else .38)
    def lady(x,y,z,rot,H,seed,h=.7,L=WS,head=True,label='女神石像',S_=SM,tri=4200):z=ped(x,y,z,.40*H,.40*H,h,L,rot) if h else z;k.figure((x,y,z),rot,H,S_,seed,head,tri,label)
    # 兩匹大石馬：站在高台的角上，一進門就看到
    for x,y,rot,sd in((xL+wd/2,6.75,-25,1),(xR-wd/2,6.75,205,2)):
        z=ped(x,y,ZT,.72,1.05,.50,WS,rot+90 if 0 else 0);scan('horse_statue_01',x,y-.0,z,rot,5.2,label='大石馬',tri=9000)
    horse=[(9.0,10.9,T4,30,4.4,.7),(17.0,10.9,T4,150,4.4,.7)]
    for x,y,z,rot,s,h in horse:scan('horse_statue_01',x,y,ped(x,y,z,.62,.62,h,KM),rot,s,label='石馬',tri=8000)
    lady(13.,4.1,0,0,2.25,21,.85,KM,label='大女神像',tri=6500)
    for a in((8.6,2.6,0,30,1.7,5),(17.4,2.6,0,-30,1.7,12),(7.55,9.0,T4,60,1.6,8),(18.45,9.0,T4,-60,1.6,17)):lady(*a)
    for x,rot in((10.2,-12),(15.8,12)):LION(w,k,P,stonify,x,5.3,ped(x,5.3,0,.95,2.0,.55,GR,rot),rot,SM,MB)
    # 拱龕裡
    for i,(sd,hd) in enumerate(((51,1),(0,0),(61,0),(0,0),(70,1))):
        x=xL+(i+.5)*Bf
        if sd:lady(x,-.12+.32,0,180,1.75,sd,.55,WS,bool(hd),'壁龕女神像' if hd else '無頭石像')
        else:
            with w.obj('大石甕',0):URN(k,(x,.42,ped(x,.42,0,.66,.66,.50)),WM,1.25)
    # 高台上一排
    T_=[(3.9,2.0,90,'lady',1.6,22),(3.9,4.4,90,'gothic_statue',1.5,'bronze'),(4.0,9.0,90,'lady',1.55,23),(3.9,11.4,90,'lion_head',2.2,'marble'),(22.1,2.0,-90,'lady',1.6,25),(22.1,4.4,-90,'bull_head',2.0,'bronze'),(22.0,9.0,-90,'lady',1.55,26),(22.1,11.4,-90,'horse_head',2.1,'marble'),(7.4,14.35,0,'lady',1.6,27),(9.6,14.35,0,'bronze_shark_statue',1.3,'bronze'),(16.4,14.35,0,'marble_bust_01',1.9,'marble'),(18.6,14.35,0,'lady',1.6,29)]
    for x,y,r_,n,s,a in T_:
        if n=='lady':lady(x,y,ZT,r_,s,a,.62)
        else:scan(n,x,y,ped(x,y,ZT,.62,.62,.85,KM if a=='marble' else WS,r_),r_,s,MB if a=='marble' else BZ,a,{'gothic_statue':'國王銅像','lion_head':'石獅頭','bull_head':'銅牛頭','horse_head':'石馬頭','bronze_shark_statue':'鯊魚銅像','marble_bust_01':'大石膏像'}[n])
    # 廊道裡：石棺、胸像、石甕、浮雕圓盤
    for y,r_ in((3.3,90),(8.7,90),(14.2,90)):scan('marble_bust_01',.45,y,ped(.45,y,ZT,.5,.5,1.05,PM,r_),r_,1.45,label='石膏像',tri=3600);scan('marble_bust_01',X-.45,y,ped(X-.45,y,ZT,.5,.5,1.05,PM,-r_),-r_,1.45,label='石膏像',tri=3600)
    for x,y in((.62,6.0),(X-.62,6.0)):
        with w.obj('石棺',90):
            w.box((x,y,ZT+.12),(.80,2.0,.24),TW,1.2);w.box((x,y,ZT+.52),(.66,1.85,.58),WS,1.2,bev=.02);w.box((x,y,ZT+.86),(.74,1.93,.12),WS,1.2,bev=.03);w.box((x,y,ZT+.96),(.50,1.7,.12),WS,1.2,bev=.05)
    for x in(4.4,8.8,13.,17.2,21.6):
        with w.obj('石浮雕圓盤',0):
            yy=Y-.04;w.box((x,Y-.05,ZT+1.35),(1.02,.10,1.02),LS,1.);c=(x,yy-.07,ZT+1.35)
            for r_,d in((.44,.05),(.36,.075)):
                pts=[V((x+r_*math.cos(a),yy-.06-d,c[2]+r_*math.sin(a))) for a in np.linspace(0,math.tau,33)];k.grid([[p_ for p_ in pts],[V((p_.x,Y-.06,p_.z)) for p_ in pts]],[[(i*.09,0) for i in range(33)],[(i*.09,.1) for i in range(33)]],WS,lambda g:g-V(c),True);k.grid([pts,[V((x,yy-.075-d,c[2]))]*33],[[(p_.x,p_.z) for p_ in pts],[(x,c[2])]*33],WS,lambda g:V((0,-1,0)),True)
        s_=('lion_head','bull_head','horse_head')[int(x)%3];scan(s_,x,Y-.24,ZT+1.12,0,1.15,label='浮雕獸首',tri=2600)
    for x in(6.6,11.,15.4,19.4):
        with w.obj('大石甕',0):URN(k,(x,16.55,ped(x,16.55,ZT,.55,.55,.40)),(GR,WM,KM,PM)[int(x)%4],.95)
    def seat(x,y,z,rot,ln=1.6):
        with w.obj('石長椅',rot):
            c,s_=math.cos(math.radians(rot)),math.sin(math.radians(rot));w.box((x,y,z+.41),(ln,.46,.09),WS,1.2,rot)
            for u in(-ln*.36,ln*.36):w.box((x+c*u,y+s_*u,z+.19),(.15,.38,.39),WS,1.2,rot)
    for a in((11.2,1.6,0,0),(14.8,1.6,0,0),(6.05,11.6,T4,90),(19.95,11.6,T4,90),(8.2,12.6,T4,0),(17.8,12.6,T4,0),(3.1,7.0,ZT,90),(22.9,7.0,ZT,90),(13.,14.4,ZT,0)):seat(*a)
    # 牆上的燈
    for x,y,r_ in [(fx0+B*i,fyB-.10,0) for i in(2,4,6,8)]+[(fx0+.10,Bs*i,90) for i in(2,5)]+[(fx1-.10,Bs*i,-90) for i in(2,5)]:
        with w.obj('壁燈',r_):
            n=V((0,-1,0)) if r_==0 else V((1,0,0)) if r_==90 else V((-1,0,0));c=V((x,y,ZT+2.32))+n*.17;k.beam(V((x,y,ZT+2.62)),c+Z3*.26,.028,DK,col=False);w.box(c+Z3*.19,(.20,.20,.03),DK,1.,col=False);w.box(c-Z3*.17,(.15,.15,.03),DK,1.,col=False);w.box(c,(.10,.10,.26),q.WT,1.,emit=5,col=False)
            for a in(-1,1):
                for b in(-1,1):w.box(c+V((a*.075,b*.075,0)),(.016,.016,.34),DK,1.,col=False,bev=0)
    # ===== 會動的道具 =====
    p=w.prop;F_=lambda n,L_,label,fn:p(n,L_,1.,label=label,make=k.made(fn))
    def tree(H,R,n,seed):
        def f(c):
            r=np.random.default_rng(seed);b=.44;w.box((0,0,.25),(b,b,.44),BX,.6,coll=c,bev=.012)
            for i in(-1,1):
                for j in(-1,1):w.box((i*b*.48,j*b*.48,.26),(.06,.06,.52),BX,.5,coll=c)
            for i in(-1,1):w.box((0,i*b*.51,.40),(b,.03,.05),BX,.5,coll=c);w.box((i*b*.51,0,.40),(.03,b,.05),BX,.5,coll=c)
            w.box((0,0,.475),(b-.06,b-.06,.02),SO,.4,coll=c,bev=0);zc=H-R*.92;w.lathe((0,0,.47),[(.045,0),(.034,.1),(.030,(zc-.47)*.6),(.026,zc-.47)],BK,9,.25,coll=c)
            for i in range(7):a=i*.9+r.random();k.beam((0,0,zc-.25+.05*i),(R*.6*math.cos(a),R*.6*math.sin(a),zc+R*(.5*r.random()-.05)),.022,BK,c)
            VV,FF,UU,NN=[],[],[],[]
            for i in range(n):
                d=r.normal(size=3);d/=np.linalg.norm(d);rr=R*(.55+.45*r.random()**.5)*(1+.10*math.sin(d[0]*5+seed)*math.cos(d[2]*4));pc=np.array([d[0]*rr,d[1]*rr,zc+d[2]*rr*.88]);nn=d+r.normal(size=3)*.55;nn/=np.linalg.norm(nn);t_=np.cross(nn,r.normal(size=3));t_/=np.linalg.norm(t_);b_=np.cross(nn,t_);s=.15+.07*r.random();i0=len(VV);VV+=[pc-t_*s-b_*s,pc+t_*s-b_*s,pc+t_*s+b_*s,pc-t_*s+b_*s];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)]
                sn=d*.85+np.array([0,0,.35]);NN+=[tuple(sn/np.linalg.norm(sn))]*4
            o=w.mesh(VV,FF,UU,LF,coll=c);o.data.normals_split_custom_set(NN)
        return f
    F_('tree',[(3.0,.9,0,ZT),(3.0,5.6,20,ZT),(3.1,10.2,50,ZT),(3.1,12.9,80,ZT),(23.,.9,10,ZT),(23.,5.6,40,ZT),(22.9,10.2,0,ZT),(22.9,12.9,30,ZT),(5.4,14.4,0,ZT),(11.,14.3,70,ZT),(15.,14.3,15,ZT),(20.6,14.4,0,ZT),(10.6,12.4,0,T4),(15.4,12.4,60,T4)],'盆栽樹',tree(2.15,.56,330,4))
    F_('tree2',[(8.0,6.0,0,0),(18.0,6.0,0,0),(1.0,1.2,0,ZT),(25.,1.2,0,ZT),(1.0,16.3,0,ZT),(25.,16.3,0,ZT)],'小盆栽樹',tree(1.35,.40,210,9))
    F_('rope',[(13.,2.9,0,0),(11.9,4.3,90,0),(14.1,4.3,90,0),(9.,9.95,0,T4),(17.,9.95,0,T4),(4.7,10.3,90,ZT)],'紅絨圍欄',q.rope);F_('board',[(8.0,1.3,20,0),(17.9,1.3,-20,0),(12.2,8.6,0,T4),(3.0,3.2,90,ZT),(23.1,3.2,-90,ZT),(12.,13.9,0,ZT),(1.3,10.,60,ZT)],'導覽牌',q.board);F_('easel',[(11.4,3.3,30,0),(15.8,8.7,-30,T4),(4.8,8.6,60,ZT),(20.0,14.9,160,ZT),(24.8,9.9,-60,ZT)],'畫架',q.easel)
    F_('urn',[(9.4,.75,0,0),(16.6,.75,0,0),(6.3,8.3,0,T4),(19.7,8.3,0,T4),(1.1,7.6,0,ZT),(24.9,7.6,0,ZT),(13.9,16.4,0,ZT)],'小石甕',lambda c:URN(k,(0,0,0),WM,.62,c))
    p('folding_wooden_stool',[(11.9,2.9,10,0),(16.2,9.2,60,T4),(4.6,8.1,-20,ZT),(19.6,15.,80,ZT)],1.,tri=1400,label='摺疊凳');p('WetFloorSign_01',[(10.0,3.4,30,0),(14.6,8.5,0,T4),(24.6,12.,80,ZT),(8.6,16.2,10,ZT)],1.,label='小心地滑');p('metal_trash_can',[(7.4,.6,0,0),(18.6,.6,0,0),(1.9,15.9,0,ZT),(24.1,15.9,0,ZT)],.8,tri=1500,label='垃圾桶')
    p('concrete_cat_statue',[(12.0,5.8,20,0),(19.3,10.2,-60,T4),(4.5,12.7,40,ZT),(21.2,6.2,-100,ZT),(1.2,11.8,90,ZT)],1.4,tri=2400,label='石貓');p('bronze_ray_statue',[(14.2,5.9,-20,0),(6.7,9.9,40,T4),(21.4,13.9,-40,ZT),(13.4,15.9,0,ZT)],1.1,tri=2600,label='魟魚銅像');p('carved_wooden_elephant',[(16.4,3.8,20,0),(11.0,8.7,60,T4),(5.0,1.2,90,ZT),(24.9,4.6,-90,ZT)],2.4,tri=2200,label='木象');p('korean_fire_extinguisher_01',[(.3,2.2,90,ZT),(X-.3,2.2,-90,ZT),(10.0,16.9,0,ZT),(16.2,16.9,0,ZT)],1.,tri=1600,label='滅火器')
    p('GreenChair_01',[(6.1,.7,150,0),(20.6-.8,12.7,200,T4),(.7,12.9,90,ZT),(17.4,16.7,180,ZT)],.85,tri=2800,label='管理員椅')
    p('',[],1.,key='tool',make=w.tool)
    w.exp=0.;w.env=(13.,6.,3.);w.spawn=(13.,2.0);return w
def LION(w,k,P,stonify,x,y,z,rot,L,col):
    """趴著的石獅：身體用球和膠囊融成一體，頭是掃描的獅頭"""
    S=[('hull',[(a,b,c) for a in(-.36,.36) for b in(-.86,.86) for c in(0,.07)])]
    S+=[('ball',(0,-.28,.40),(.25,.34,.30)),('ball',(0,.10,.37),(.23,.42,.27)),('ball',(0,.48,.35),(.26,.32,.28)),('cap',(0,-.38,.50),(0,-.62,.74),.22,.17),('ball',(0,-.50,.60),(.27,.23,.29))]
    for g in(-1,1):S+=[('cap',(g*.20,-.38,.30),(g*.21,-.42,.14),.115,.09),('cap',(g*.21,-.42,.13),(g*.21,-.80,.12),.085,.075),('ball',(g*.21,-.80,.115),(.095,.10,.07)),('ball',(g*.25,.46,.28),(.13,.25,.24)),('cap',(g*.31,.60,.13),(g*.31,.22,.12),.085,.075),('ball',(g*.31,.18,.115),(.085,.11,.065))]+[('ball',(g*.21+(i-1)*.052,-.875,.095),(.031,.045,.042)) for i in range(3)]
    S+=[('cap',(0,.76,.22),(.22,.84,.12),.045,.04),('cap',(.22,.84,.12),(.38,.62,.11),.04,.045),('ball',(.39,.56,.115),(.06,.09,.05))]
    k.sculpt(S,.016,8000,L,.9,(x,y,z),rot,1.,'石獅',3);a=math.radians(rot);d=.60
    with w.obj('石獅頭',rot):stonify(w,P('lion_head',x+d*math.sin(a),y-d*math.cos(a),rot,z=z+.50,s=1.9,tri=5000),col,'marble',.45)
def URN(k,c,L,s=1.,coll=None):
    """有腳的大石甕，兩邊有耳"""
    pr=[(.0,0),(.17,0),(.17,.03),(.12,.05),(.065,.10),(.06,.14),(.09,.17),(.17,.21),(.245,.30),(.27,.40),(.262,.47),(.215,.55),(.185,.585),(.19,.62),(.245,.665),(.26,.69),(.245,.70),(.17,.64),(.0,.60)]
    o=k.w.lathe(c,[(a*s,b*s) for a,b in pr],L,34,.6,coll=coll)
    if coll is None:o['smart']=1
    c=Vector(c)
    for g in(-1,1):
        A=[c+Vector((g*(.245+.10*math.sin(math.pi*i/9))*s,0,(.36+.26*i/9)*s)) for i in range(10)]
        for a,b in zip(A,A[1:]):k.beam(a,b,.032*s,L,coll,col=False)
VW=[((13,.7,1.6),(13,12,2.6)),((20.6,5.0,3.4),(8,12,1.8)),((4.6,13.6,3.0),(17,4,1.0)),((1.3,3.9,2.9),(1.2,15,2.7)),((8.4,8.3,1.7),(12.5,3.6,.8)),((21.5,15.0,3.0),(12,14.2,2.6)),((13,12.9,3.3),(13,2,1.4)),((9.,3.2,.5),(13,5,1.8))]
if __name__=='__main__':
    w=build();print('層',len(w.lay),'大',sum(L.big for L in w.lay.values()),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons),'道具',len(w.inst));D={}
    for o in w.static:n=o.data.name.split('.')[0]+'/'+(w.objs[o['g']-1]['name'] if o['g'] else '-');D[n]=D.get(n,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print(sorted(D.items(),key=lambda x:-x[1])[:22])
    for i in (sys.argv[1] if len(sys.argv)>1 else '0123'):w.preview(ROOT+f'/m3_{i}.jpg',*VW[int(i)],fov=88,spp=48,res=(960,600),exp=w.exp)
