# 地圖 8：紫禁城——金鑾大殿、漢白玉廣場、書房、珍寶庫、御花園。照實景的配色與做法自己建的，不是哪一座殿的複製
from kx import *
import pat8 as p8
HALLS=[dict(n='大殿',b=[0,0,14,11]),dict(n='漢白玉廣場',b=[14.6,0,28,11],o=1),dict(n='書房',b=[0,11.6,9,19]),dict(n='珍寶庫',b=[9.6,11.6,18,19]),dict(n='御花園',b=[18.6,11.6,28,19],o=1)]
DOORS=[[0,1,14.,4.5,14.6,6.5,2.8],[0,2,1.0,11.,2.6,11.6,2.3],[0,3,11.4,11.,13.0,11.6,2.3],[2,3,9.,14.4,9.6,16.0,2.3],[3,4,18.,14.4,18.6,16.0,2.3],[1,4,22.05,11.,23.95,11.6,1.95]]
SMALL_=[0,2]
def build():
    Q=Site('m8',HALLS,DOORS,SMALL_,8.,8);w,k=Q.w,Q.k;w.ml=1;P=w.put;q4,flat,ceil,add=Q.q4,Q.flat,Q.ceil,Q.add
    G=lambda key,fn,big=True,r=.5,m=0.:(lambda g:w.layer(key,big,g[0],g[1],r,m))(gen('fc_'+key,fn))
    def gd(f):      # 遊戲裡的純金屬在室內會發黑，改成鎏金漆：顏色深一點、飽和一點
        def go():
            g=f();c=np.asarray(g[0].convert('RGB'),np.float32)/255;l=c.mean(2,keepdims=True);return (Image.fromarray((np.clip((l+(c-l)*1.0)*np.array([.90,.865,.64]),0,1)*255).astype(np.uint8)),)+tuple(g[1:])
        return go
    PIL=G('pillar',p8.pillar,r=.30);PLG=G('pilg',lambda:p8.pillar('#b8832e',gold='#f6d070'),r=.30);CH=G('caihua',p8.caihua,r=.55);TH=G('tianhua',p8.tianhua,r=.6);GZ=G('glaze',p8.glaze,r=.26);GB=G('gbrick',p8.goldbrick,r=.17);RW=G('redwall',p8.redwall,r=.85);CP=G('carpet',p8.carpet,r=.95);RL=G('rail',p8.rail,r=.55);PC=G('porc',p8.porcelain,r=.13);LS=G('land',p8.landscape,r=.8);PQ=G('plaq',p8.plaque,r=.4);PV=G('pave',lambda:p3.ashlar('#8d8a83',61,4,8,1024,2.4,.12,.4),r=.88);PB=G('pebble',p8.pebble,r=.7)
    SKY=w.layer('sky',True,skytex(extra=p8.skypal,amt=.35),r=1.)
    CG=G('cgold2',gd(p8.cloudgold),False,.24,0.);GO=G('gold2',gd(pt.goldplain),False,.24,0.);RP=G('rpanel',p8.panel,False,.4);BKS=G('books',p8.books,False,.7);PO=G('pond',p8.pond,False,.08)
    l_=p8.ling();LG=w.layer('ling',False,l_[0],l_[1],.45,a=l_[2]);lo_=p8.lotus();LO=w.layer('lotus',False,lo_.convert('RGB'),None,.55,a=lo_.split()[3]);lf=p8.needles();PN=w.layer('pine',False,lf.convert('RGB'),None,.7,a=lf.split()[3]);lf2=p3.leaves(512,9,50,('#4a7a2c','#5f9038','#78a848','#93bc5c'));LF=w.layer('leaf',False,lf2.convert('RGB'),None,.7,a=lf2.split()[3])
    k.caps=1;WM=G('marb_f',lambda:pt.marble('#e6e1d5','#b0a898','#d8d0c0',3,512),False,.4);RD=w.layer('lacq',False,*pt.stone('#a52a1c',81,z=512,k=.10),r=.26);DW=w.tex('walnut_veneer',tint=(.62,.36,.27),big=False,rough=.3);BZ=w.layer('bronze',False,*pt.stone('#5c5a42',82,z=512,k=.40),r=.42,m=.7);YE=w.layer('yelsilk',False,*pt.stone('#e4aa32',83,z=512,k=.06),r=.6);RS=w.layer('redsilk',False,*pt.stone('#b22a22',84,z=512,k=.08),r=.65);PA=w.layer('paper',False,*pt.stone('#efe6cf',85,z=512,k=.05),r=.9);LM=w.layer('lamp',False,(1.,.80,.50),r=.6);JD=G('jade',lambda:pt.marble('#7fb08a','#cfe6d0','#4a8462',19,512),False,.2);RK=w.tex('rock_08',tint=(1.02,1.0,.95),big=False);GS=w.tex('grass_ground',tint=(.95,1.05,.8),big=False);BK=w.tex('bark_brown_02',big=False);BB=w.layer('bamboo',False,*pt.stone('#6d9440',86,z=512,k=.12),r=.4);BL=w.layer('gblue',False,*pt.stone('#1f4c9c',87,z=512,k=.1),r=.4);TW=w.layer('white',False,*pt.stone('#e9e2d2',88,z=512,k=.05),r=.9)
    V3=lambda p,z=0:V((p[0],p[1],z))
    # ---------- 共用做法 ----------
    def beam(a,b,z,h,t,row,L=CH,bot=RD,col=True):
        """彩畫樑：a→b（平面），z 底"""
        a,b=V3(a),V3(b);d=b-a;ln=d.length;d/=ln;n=V((-d.y,d.x,0));m=max(1,round(ln/(h*4)));v0,v1=1-(row+1)/4+.004,1-row/4-.004;U=[[(0,v0),(m,v0)],[(0,v1),(m,v1)]]
        for s in(1,-1):e=n*t/2*s;q4(a+e+Z3*z,b+e+Z3*z,b+e+Z3*(z+h),a+e+Z3*(z+h),L,n*s,uv=U,col=col,lw=.6)
        e=n*t/2;q4(a-e+Z3*z,b-e+Z3*z,b+e+Z3*z,a+e+Z3*z,bot,(0,0,-1),1.,.6,col=False);q4(a-e+Z3*(z+h),b-e+Z3*(z+h),b+e+Z3*(z+h),a+e+Z3*(z+h),bot,(0,0,1),1.,.3,col=False)
    def strip(a,b,z,h,row,n,off=.012):
        """貼牆的彩畫帶"""
        a,b=V3(a),V3(b);n=V(n);m=max(1,round((b-a).length/(h*4)));v0,v1=1-(row+1)/4+.004,1-row/4-.004;q4(a+n*off+Z3*z,b+n*off+Z3*z,b+n*off+Z3*(z+h),a+n*off+Z3*(z+h),CH,n,uv=[[(0,v0),(m,v0)],[(0,v1),(m,v1)]],col=False,lw=.6)
    def leaf(o,d,n,wd,h,paper=True,z=0.,lo=.36,emit=0):
        """一扇隔扇：o 左下角、d 沿牆、n 朝看的人"""
        o,d,n=V(o),V(d),V(n);rot=math.degrees(math.atan2(d.y,d.x));t=.055;bx=lambda u,zz,a,b,dp=.06:w.box(o+d*u+Z3*(z+zz),(a,dp,b),RD,.6,rot,bev=.008)
        for u in(t/2,wd-t/2):bx(u,h/2,t,h)
        for zz in(t/2,h*lo,h-t/2):bx(wd/2,zz,wd,t)
        A=lambda u,zz,e:o+d*u+Z3*(z+zz)+n*e
        if lo>.05:q4(A(t,t,.004),A(wd-t,t,.004),A(wd-t,h*lo,.004),A(t,h*lo,.004),RP,n,uv=[[(.04,.04),(.96,.04)],[(.04,.96),(.96,.96)]],lw=.7)
        z0=h*lo+t/2 if lo>.05 else t;s=.62;x=q4(A(t,z0,.006),A(wd-t,z0,.006),A(wd-t,h-t,.006),A(t,h-t,.006),LG,n,uv=[[(0,0),((wd-2*t)/s,0)],[(0,(h-t-z0)/s),((wd-2*t)/s,(h-t-z0)/s)]],lw=.8)
        if paper:q4(A(t,z0,-.012),A(wd-t,z0,-.012),A(wd-t,h-t,-.012),A(t,h-t,-.012),PA,n,1.,.6,emit=emit)
    def leaves(o,d,n,ln,m,h,label,**kw):
        o,d=V3(o),V(d);r=math.degrees(math.atan2(d.y,d.x))
        for i in range(m):
            with w.obj(label,r if V(n).dot(V((-d.y,d.x,0)))<0 else r+180):leaf(o+d*(ln/m*i),d,n,ln/m,h,**kw)
    def col(x,y,h,r=.26,L=None,base=True):
        if Q.hall(x,y) not in Q.keep:return
        L=L or PIL
        with w.obj('盤龍金柱' if L is PLG else '朱漆大柱',0):
            w.lathe((x,y,0),[(r*1.75,0),(r*1.75,.03),(r*1.5,.08),(r*1.15,.13),(r*1.02,.135)],WM,28,.8);V_=[];F=[];U=[];n=30;m=max(1,round(h/(math.tau*r*1.0)));H=(h-.13)
            nz=m*2
            for j in range(nz+1):
                for i in range(n+1):a=i/n*math.tau;V_.append((x+r*math.cos(a),y+r*math.sin(a),.13+H*j/nz))
            for j in range(nz):
                for i in range(n):
                    a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1));U+=[(i/n,j/nz*m),((i+1)/n,j/nz*m),((i+1)/n,(j+1)/nz*m),(i/n,(j+1)/nz*m)]
            w.mesh(V_,F,U,L,smooth=True)
    t_end=tmpl([(.0,.0),(.052,0),(.052,.05)],10)
    def eave(a,b,z,dep,rise,n,rows=True,ridge=.09,under=True,lab='琉璃瓦簷'):
        """往外伸的屋簷：a→b 沿牆、n 往外、z 是牆頂"""
        a,b,n=V3(a),V3(b),V(n);d=(b-a);ln=d.length;d/=ln;rot=math.degrees(math.atan2(d.y,d.x))+(180 if n.dot(V((-d.y,d.x,0)))>0 else 0)
        with w.obj(lab,rot):
            e=n*dep;sl=math.hypot(dep,rise);s=1.32;up=(n*rise+Z3*dep).normalized();q4(a+e+Z3*z,b+e+Z3*z,b+Z3*(z+rise),a+Z3*(z+rise),GZ,up,uv=[[(0,0),(ln/s,0)],[(0,sl/s),(ln/s,sl/s)]],lw=.8)
            if under:q4(a+e*.97+Z3*(z-.045),b+e*.97+Z3*(z-.045),b+Z3*(z+rise*.45),a+Z3*(z+rise*.45),RD,(0,0,-1),1.,.5,col=False)
            q4(a+e+Z3*(z-.05),b+e+Z3*(z-.05),b+e+Z3*(z+.012),a+e+Z3*(z+.012),RD,n,1.,.5,col=False);o=a+e*.90;m=max(1,round(ln/2.));q4(o-Z3*-(z-.21),o+d*ln+Z3*(z-.21),o+d*ln+Z3*(z-.05),o+Z3*(z-.05),CH,n,uv=[[(0,.004),(m,.004)],[(0,.246),(m,.246)]],col=False,lw=.6)
            if ridge:Q.tube([a+Z3*(z+rise)+n*.03,b+Z3*(z+rise)+n*.03],ridge,GZ,8,sc=.6)
        if rows:
            m=int(ln/(s/6));r=math.degrees(math.atan2(n.y,n.x))+90
            for i in range(m):p=a+e+d*((i+.5)*s/6)+n*.0;add('瓦當',t_end,GO if 0 else YE,p.x+n.x*.0,p.y+n.y*.0,z-.012,r,1.,rx=-90)
    def rail_(pts,z,h=.56,skip=()):
        """漢白玉欄杆：望柱＋欄板"""
        for a,b in zip(pts,pts[1:]):
            a,b=V3(a,z),V3(b,z);d=b-a;ln=d.length;d/=ln;m=max(1,round(ln/.95));n=V((-d.y,d.x,0));rot=math.degrees(math.atan2(d.y,d.x))
            for i in range(m+1):
                p=a+d*ln*i/m;add('望柱',POST,WM,p.x,p.y,z,rot);add('望柱頭',PTOP,WM,p.x,p.y,z+h+.10,rot)
            for i in range(m):
                u0,u1=ln*i/m+.05,ln*(i+1)/m-.05;p,q=a+d*u0,a+d*u1
                with w.obj('漢白玉欄板',rot):
                    for s in(1,-1):e=n*.035*s;q4(p+e,q+e,q+e+Z3*h,p+e+Z3*h,RL,n*s,uv=[[(0,.503),(.98,.503)],[(0,.997),(.98,.997)]],lw=.8)
                    q4(p-n*.035+Z3*h,q-n*.035+Z3*h,q+n*.035+Z3*h,p+n*.035+Z3*h,WM,(0,0,1),1.)
    POST=tbox(.12,.12,.66);PTOP=tmpl([(.045,0),(.062,.012),(.066,.05),(.060,.10),(.064,.15),(.05,.19),(.02,.21),(.0,.215)],12)
    def lantern(x,y,z,s=1.,pw=26):
        """六角宮燈，z 是燈中心"""
        with w.obj('宮燈',0):
            w.lathe((x,y,z-.26*s),[(.0,0),(.13*s,.0),(.20*s,.05*s),(.20*s,.44*s),(.13*s,.5*s),(0,.5*s)],LM,6,.4,emit=2.2)
            for i in range(6):a=i*math.tau/6;k.beam((x+.205*s*math.cos(a),y+.205*s*math.sin(a),z-.24*s),(x+.205*s*math.cos(a),y+.205*s*math.sin(a),z+.24*s),.022*s,DW)
            w.lathe((x,y,z+.24*s),[(.21*s,0),(.30*s,.01*s),(.31*s,.03*s),(.18*s,.08*s),(.10*s,.16*s),(.0,.17*s)],CG,6,.5);w.lathe((x,y,z-.31*s),[(.0,0),(.10*s,.0),(.24*s,.04*s),(.24*s,.075*s),(.0,.08*s)],CG,6,.5)
            for i in range(6):a=i*math.tau/6;k.beam((x+.29*s*math.cos(a),y+.29*s*math.sin(a),z+.24*s),(x+.29*s*math.cos(a),y+.29*s*math.sin(a),z-.02*s),.022*s,RS,col=False)
            w.lathe((x,y,z-.62*s),[(.0,0),(.030*s,.0),(.024*s,.22*s),(.03*s,.25*s),(.0,.3*s)],RS,8,.4,col=False)
        if pw:w.light('POINT',(x,y,z-.42*s),pw,(1.,.74,.46),.12)
    def cord(x,y,z0,z1):w.lathe((x,y,z0),[(.012,0),(.012,z1-z0)],RS,6,.4,col=False)
    def pic(i,c,n,W,H,label='山水掛軸'):
        """掛軸：landscape 圖集第 i 格"""
        c,n=V(c),V(n);r=Z3.cross(n);rot=math.degrees(math.atan2(n.y,n.x))+90;u0,v0=(i%2)*.5+.004,(.5 if i<2 else 0)+.004
        with w.obj(label,rot):
            o=c-r*(W/2+.07)-Z3*(H/2+.24)+n*.015;a=r*(W+.14);q4(o,o+a,o+a+Z3*(H+.42),o+Z3*(H+.42),YE,n,.8,.7,col=True);o=c-r*W/2-Z3*H/2+n*.022;asp=W/H;cu=.492*min(1,asp);u0+=(.492-cu)/2;q4(o,o+r*W,o+r*W+Z3*H,o+Z3*H,LS,n,uv=[[(u0,v0),(u0+cu,v0)],[(u0,v0+.492),(u0+cu,v0+.492)]],col=False)
            for zz in(-H/2-.24,H/2+.18):Q.tube([c-r*(W/2+.11)+Z3*zz+n*.03,c+r*(W/2+.11)+Z3*zz+n*.03],.020,DW,8,sc=.5)
    def board(i,c,n,W,H,label='匾額'):
        c,n=V(c),V(n);r=Z3.cross(n);rot=math.degrees(math.atan2(n.y,n.x))+90
        with w.obj(label,rot):
            w.box(c+n*.03,(W+.14,.08,H+.14),CG,.5,rot,bev=.02);o=c-r*W/2-Z3*H/2+n*.075;q4(o,o+r*W,o+r*W+Z3*H,o+Z3*H,PQ,n,uv=[[(.02,1-(i+1)/4+.004),(.98,1-(i+1)/4+.004)],[(.02,1-i/4-.004),(.98,1-i/4-.004)]],col=False)
    # ---------- 瓷器、銅器樣板 ----------
    VS=[tmpl(p,18) for p in([(0,0),(.06,0),(.055,.02),(.085,.12),(.095,.20),(.075,.27),(.035,.32),(.03,.38),(.045,.42),(.038,.42)],[(0,0),(.075,0),(.085,.03),(.125,.14),(.12,.22),(.07,.27),(.06,.29),(.068,.31),(.055,.31)],[(0,0),(.05,0),(.045,.015),(.105,.09),(.108,.13),(.07,.185),(.028,.22),(.024,.36),(.03,.38),(.02,.38)],[(0,0),(.05,0),(.05,.02),(.13,.06),(.155,.09),(.15,.095),(.06,.04),(0,.035)],[(0,0),(.09,0),(.10,.02),(.10,.17),(.07,.19),(.06,.215),(.085,.22),(.085,.24),(.03,.27),(.015,.30),(0,.30)],[(0,0),(.05,0),(.045,.02),(.06,.10),(.11,.22),(.115,.27),(.085,.31),(.04,.325),(.038,.35),(.048,.36),(.036,.36)])]
    lab=['花瓶','瓷罐','玉壺春瓶','瓷碗','蓋罐','梅瓶']
    DISC=tmpl([(0,.0),(.09,.0),(.17,.018),(.172,.026),(.09,.012),(0,.010)],20);BOX=[tbox(.26,.18,.10),tbox(.18,.18,.16),tbox(.34,.22,.05)];BKT=[tbox(.24,.17,.055),tbox(.055,.17,.25),tbox(.30,.20,.07)]
    # ================= 大殿 =================
    b0=HALLS[0]['b'];Zc=6.3
    flat(b0,0,GB,1.8)
    for (a,b,ho),n in zip(Q.sides(0),((0,1,0),(-1,0,0),(0,-1,0),(1,0,0))):
        if n[1]==1:k.wall(a,b,4.15,Zc,RW,2.4)
        else:k.wall(a,b,0,Zc,RW,2.4,ho);k.run(a,b,0,[(0,0),(.05,0),(.05,.34),(.03,.38),(0,.40)],WM,.8,0,ho)
        strip(a,b,Zc-.62,.62,0,n);strip(a,b,Zc-1.14,.5,1,n);k.run(a,b,Zc-.66,[(0,0),(.05,.01),(.05,.05),(0,.06)],GO,.5);k.run(a,b,Zc-1.18,[(0,0),(.05,.01),(.05,.05),(0,.06)],GO,.5)
    # 南面：整排菱花隔扇，太陽從這裡斜進來
    for i in range(4):
        x0=.35+i*3.4;leaves((x0,0.02),(1,0,0),(0,1,0),3.1,4,3.15,'菱花隔扇',paper=False);col(x0-.15+0*i,.14,Zc,.17) if i else None
        with w.obj('菱花橫披窗',180):leaf((x0,.02,0),(1,0,0),(0,1,0),3.1,.82,False,3.2,0)
    for x in(.17,13.83):w.box((x,.05,2.08),(.36,.14,4.16),RD,1.);
    w.box((7,.04,4.1),(14,.16,.16),RD,1.);w.box((7,.04,.03),(14,.16,.07),RD,1.)
    q=w.quad((-3,-.9,-1),(20,0,0),(0,0,8),SKY,emit=1.5,col=False,uv=[(0,.3),(1,.3),(1,.8),(0,.8)]);Q.skies.append(q)
    # 柱子、大樑、天花、藻井
    XS,YS=(3.4,10.6),(2.7,6.3)
    for x in XS:
        for y in YS:col(x,y,Zc-1.15,.30,PLG if y>5 else PIL)
        for a,b in((0,YS[0]),(YS[0],YS[1]),(YS[1],11)):beam((x,a),(x,b),Zc-1.2,.52,.34,1);beam((x,a),(x,b),Zc-.62,.62,.40,0)
    for y in YS:
        for a,b in((0,XS[0]),(XS[0],XS[1]),(XS[1],14)):beam((a,y),(b,y),Zc-1.2,.52,.34,2);beam((a,y),(b,y),Zc-.62,.62,.40,0)
    cx,cy,R=7,4.5,1.45
    for b in((0,0,14,cy-R),(0,cy+R,14,11),(0,cy-R,cx-R,cy+R),(cx+R,cy-R,14,cy+R)):ceil(b,Zc,TH,1.6)
    N_=16;AG=[i*math.tau/N_ for i in range(N_+1)];sq=[(cx+R*math.cos(a)/max(abs(math.cos(a)),abs(math.sin(a))),cy+R*math.sin(a)/max(abs(math.cos(a)),abs(math.sin(a)))) for a in AG]
    ring=lambda r,z:[(cx+r*math.cos(a),cy+r*math.sin(a),z) for a in AG];oct_=lambda r,z:[(cx+r*f*math.cos(a),cy+r*f*math.sin(a),z) for a in AG for f in(math.cos(math.pi/8)/math.cos((a+math.pi/8)%(math.pi/4)-math.pi/8),)]
    L_=[[(x,y,Zc) for x,y in sq],[(x,y,Zc+.30) for x,y in sq],oct_(1.36,Zc+.30),oct_(1.36,Zc+.62),oct_(1.12,Zc+.62),oct_(1.08,Zc+.86),ring(.86,Zc+.86),ring(.80,Zc+1.04),ring(.60,Zc+1.2),ring(.5,Zc+1.24)];lp=[0]
    for a,b in zip(L_,L_[1:]):lp.append(lp[-1]+max(.05,(V(b[0])-V(a[0])).length))
    with w.obj('盤龍藻井',0):
        o=k.grid(L_,[[(i*.5,v*1.1) for i in range(N_+1)] for v in lp],CG,lambda q_:V((cx-q_.x,cy-q_.y,-.6)),False);o['lw']=.6;o=w.mesh([(*p[:2],Zc+1.24) for p in ring(.5,0)[:-1]],[tuple(range(N_))[::-1]],[(.25+.17*math.cos(i*math.tau/N_),.75+.17*math.sin(i*math.tau/N_)) for i in range(N_)][::-1],TH,0);o['lw']=.6
        cord(cx,cy,Zc+.5,Zc+1.22);w.lathe((cx,cy,Zc+.2),[(0,0),(.10,.03),(.16,.10),(.175,.17),(.16,.24),(.10,.31),(0,.34)],w.layer('mirror',False,(.86,.88,.90),r=.06,m=1.),20,.4)
        for i in range(6):a=i*math.tau/6+.3;w.lathe((cx+.27*math.cos(a),cy+.27*math.sin(a),Zc+.42),[(0,0),(.035,.02),(.05,.05),(.035,.08),(0,.10)],GO,10,.4,col=False)
    # 寶座台：三面有階梯
    px0,px1,py0,py1=4.5,9.5,7.3,10.995;zt=.6-.005
    with w.obj('寶座台',0):
        flat((px0,py0,px1,py1),zt,CP,1.,1.).data.uv_layers[0].data.foreach_set('uv',np.array([(0,0),(1,0),(1,1),(0,1)],np.float32).ravel())
        for a,b,n in(((px0,py0),(px1,py0),(0,-1,0)),((px1,py0),(px1,py1),(1,0,0)),((px0,py1),(px0,py0),(-1,0,0)),((px1,py1),(px0,py1),(0,1,0))):q4(V3(a,0),V3(b,0),V3(b,zt),V3(a,zt),CG,n,.62);k.run(b,a,zt-.09,[(0,0),(.04,.02),(.05,.06),(.04,.09),(0,.095)],GO,.5);k.run(b,a,0,[(0,0),(.05,.0),(.05,.05),(.03,.09),(0,.10)],GO,.5)
    for a,b in((6.2,7.8),(4.75,5.55),(8.45,9.25)):
        with w.obj('朱漆台階',0):Q.steps('y',a,b,py0-6*.28,1,0,6,RD,None,z0=0);q4((a+.12,py0-6*.28+.0,.008),(b-.12,py0-6*.28,.008),(b-.12,py0-6*.28,.09),(a+.12,py0-6*.28,.09),YE,(0,-1,0),1.) if 0 else None
        for i in range(6):y=py0-(6-i)*.28;zz=(i+1)*.1-.003;q4((a+.14,y-.017,zz),(b-.14,y-.017,zz),(b-.14,y+.28,zz),(a+.14,y+.28,zz),YE,(0,0,1),.7,col=False);q4((a+.14,y-.019,zz-.1),(b-.14,y-.019,zz-.1),(b-.14,y-.019,zz),(a+.14,y-.019,zz),YE,(0,-1,0),.7,col=False)
        for s in((a-.05),(b+.05)):
            with w.obj('金漆扶欄',90):
                for t in range(4):y=py0-1.68+t*.56;zz=min(.6,t*.2);w.lathe((s,y,zz),[(.0,0),(.035,0),(.035,.34),(.05,.36),(.045,.42),(.0,.46)],GO,10,.4)
                k.beam((s,py0-1.68,.32),(s,py0,.92),.045,GO);k.beam((s,py0-1.68,.14),(s,py0,.74),.03,GO)
                q4((s,py0-1.66,.16),(s,py0-.02,.75),(s,py0-.02,.90),(s,py0-1.66,.31),CG,(1,0,0),.6);q4((s-.004,py0-1.66,.16),(s-.004,py0-.02,.75),(s-.004,py0-.02,.90),(s-.004,py0-1.66,.31),CG,(-1,0,0),.6)
    # 龍椅
    tx,ty=7.,9.35
    with w.obj('龍椅',0):
        w.box((tx,ty,zt+.05),(1.5,.95,.10),CG,.5,bev=.02);w.box((tx,ty,zt+.26),(1.3,.78,.32),CG,.5,bev=.02);w.box((tx,ty,zt+.45),(1.48,.92,.08),GO,.5,bev=.03);w.box((tx,ty-.02,zt+.53),(1.28,.76,.10),YE,.7,bev=.04)
        for s in(-1,1):Q.tube([(tx+s*.68,ty-.42,zt+.48),(tx+s*.70,ty-.40,zt+.74),(tx+s*.70,ty-.1,zt+.84),(tx+s*.68,ty+.22,zt+.98),(tx+s*.62,ty+.38,zt+1.22),(tx+s*.42,ty+.43,zt+1.46),(tx+s*.16,ty+.44,zt+1.58),(tx,ty+.44,zt+1.61)],.050,CG,9,sc=.4);w.lathe((tx+s*.70,ty-.44,zt+.72),[(0,0),(.05,.02),(.075,.07),(.06,.12),(.02,.17),(0,.18)],GO,12,.4);w.lathe((tx+s*.30,ty+.44,zt+1.52),[(0,0),(.05,.03),(.075,.09),(.05,.15),(.02,.22),(0,.24)],GO,12,.4)
        for s in(-.5,-.25,0,.25,.5):Q.tube([(tx+s*1.0,ty+.40,zt+.5),(tx+s*1.02,ty+.42,zt+1.5-abs(s)*.5)],.030,GO,8)
        q4((tx-.30,ty+.36,zt+.56),(tx+.30,ty+.36,zt+.56),(tx+.24,ty+.37,zt+1.44),(tx-.24,ty+.37,zt+1.44),RP,(0,-1,0),uv=[[(.03,.03),(.97,.03)],[(.97-.94,.97),(.97,.97)]]);w.lathe((tx,ty+.44,zt+1.55),[(0,0),(.07,.04),(.11,.12),(.07,.20),(.03,.28),(0,.32)],GO,14,.4)
    with w.obj('龍椅腳踏',0):w.box((tx,ty-.72,zt+.08),(.9,.34,.16),CG,.5,bev=.02);w.box((tx,ty-.72,zt+.175),(.82,.28,.04),YE,.7,bev=.015)
    # 七扇金屏風
    A0=[(-2.05,.35),(-1.42,.78),(-.72,.98),(.0+.0,1.02)]
    pts=[(tx-2.15,ty+.30),(tx-1.55,ty+.80),(tx-.90,ty+1.06),(tx-.31,ty+1.12),(tx+.31,ty+1.12),(tx+.90,ty+1.06),(tx+1.55,ty+.80),(tx+2.15,ty+.30)];HH=[1.7,2.0,2.3,2.7,2.3,2.0,1.7]
    with w.obj('金漆屏風',0):
        for i,(a,b) in enumerate(zip(pts,pts[1:])):
            a,b=V3(a,zt),V3(b,zt);d=b-a;ln=d.length;d/=ln;n=V((d.y,-d.x,0));h=HH[i];rot=math.degrees(math.atan2(d.y,d.x));c=(a+b)/2;w.box(c+Z3*.12,(ln,.16,.24),CG,.5,rot,bev=.02);w.box(c+Z3*(h/2+.12),(ln-.02,.07,h-.24),GO,.5,rot,bev=.01);q4(a+d*.07+n*.04+Z3*.32,b-d*.07+n*.04+Z3*.32,b-d*.07+n*.04+Z3*(h-.42),a+d*.07+n*.04+Z3*(h-.42),CG,n,.62);q4(a+d*.13+n*.046+Z3*(h*.40),b-d*.13+n*.046+Z3*(h*.40),b-d*.13+n*.046+Z3*(h*.40+ln-.26),a+d*.13+n*.046+Z3*(h*.40+ln-.26),RP,n,uv=[[(.03,.03),(.97,.03)],[(.03,.97),(.97,.97)]],col=False)
            for u,zz,r in((0,.10,.20),(-.5,-.02,.13),(.5,-.02,.13),(0,.30,.12)):w.lathe(c+d*u*ln*.8+Z3*(h+zz-.12),[(0,-r),(r*.7,-r*.7),(r,0),(r*.7,r*.7),(0,r)],CG,10,.4,col=False)
    board(0,(7,10.98,4.15),(0,-1,0),3.0,.80)
    for x in(4.35,9.65):
        with w.obj('楹聯',0):w.box((x,10.94,2.7),(.42,.05,2.6),CG,.5,bev=.01);q4((x-.17,10.91,1.46),(x+.17,10.91,1.46),(x+.17,10.91,3.94),(x-.17,10.91,3.94),DW,(0,-1,0),col=False)
        for j in range(4):u=.155+.23*j;r_=1 if x>7 else 2;q4((x-.16,10.905,3.40-j*.58),(x+.16,10.905,3.40-j*.58),(x+.16,10.905,3.88-j*.58),(x-.16,10.905,3.88-j*.58),PQ,(0,-1,0),uv=[[(u-.085,1-(r_+1)/4+.012),(u+.085,1-(r_+1)/4+.012)],[(u-.085,1-r_/4-.012),(u+.085,1-r_/4-.012)]],col=False)
    # 香几、琺瑯香爐、銅鶴、香筒、大熏爐
    STAND=tmpl([(0,0),(.20,0),(.21,.03),(.12,.07),(.10,.16),(.13,.30),(.10,.44),(.12,.54),(.22,.58),(.23,.62),(0,.62)],18);XL=tmpl([(0,0),(.05,.0),(.06,.05),(.14,.08),(.17,.14),(.15,.20),(.12,.22),(.15,.235),(.13,.29),(.06,.34),(.03,.36),(.045,.40),(0,.43)],20)
    XT=tmpl([(0,0),(.17,0),(.17,.06),(.13,.10),(.10,.14),(.095,.20),(.095,1.02),(.17,1.06),(.18,1.09),(.10,1.16),(.09,1.22),(.13,1.25),(.09,1.31),(.03,1.38),(0,1.44)],20)
    for x in(4.95,9.05):add('香几',STAND,CG,x,8.0,zt,0);add('琺瑯香爐',XL,PC,x,8.0,zt+.62,0,cell=8)
    for x in(5.85,8.15):add('琺瑯香筒',XT,PC,x,7.6,zt,0,.92,cell=9)
    for x in(4.2,9.8):add('香几',STAND,DW,x,5.35,0,0,1.15);add('大香爐',XL,PC,x,5.35,.71,0,1.7,cell=8)
    crane=[('ball',(0,0,.62),(.11,.20,.10)),('ball',(0,.16,.63),(.06,.15,.05)),('cap',(0,-.14,.66),(0,-.24,.86),.05,.032),('cap',(0,-.24,.86),(0,-.19,1.06),.032,.026),('cap',(0,-.19,1.06),(0,-.25,1.20),.026,.028),('ball',(0,-.27,1.22),(.034,.05,.036)),('cap',(0,-.31,1.22),(0,-.46,1.20),.016,.007),('cap',(.04,.02,.56),(.05,.03,.14),.016,.013),('cap',(-.04,.02,.56),(-.05,.03,.14),.016,.013),('ball',(0,.02,.08),(.17,.22,.075)),('cap',(0,-.18,.08),(0,-.30,.13),.045,.04)]+[('cap',(s*.13,q,.05),(s*.21,q*1.2,.02),.035,.03) for s in(-1,1) for q in(-.13,.15)]
    for x,r in((5.35,14),(8.65,-14)):k.sculpt(crane,.010,1500,BZ,.5,(x,8.55,zt),r,1.12,'銅鶴')
    for x in(1.35,12.65):
        for y in(3.4,8.2):
            add('方几',tbox(.62,.62,.42),DW,x,y,0,0);add('琺瑯大瓶',VS[1],PC,x,y,.42,0,3.0,cell=9 if y<5 else 8)
    for x,y in((1.7,5.5),(12.3,2.0),(1.7,1.2)):
        if x>6 and y>4.2:continue
        with w.obj('大掛燈架',0):w.lathe((x,y,0),[(0,0),(.26,0),(.26,.05),(.10,.10),(.03,.16),(.026,1.9),(0,1.92)],DW,14,.5);k.beam((x,y,1.86),(x+.40,y,1.98),.035,DW);lantern(x+.40,y,1.50,.9,30)
    for x,y in((3.4,4.5),(10.6,4.5),(3.4,9.0),(10.6,9.0),(7,2.7)):lantern(x,y,3.7,1.25,60);cord(x,y,4.1,5.12)
    for x in(.6,13.4):
        for y in(1.9,6.2) if x<5 else (1.9,8.0,9.6):P('chinese_armchair',x,y,90 if x<5 else -90);
    P('chinese_console_table',.19,4.4,90);P('chinese_console_table',3.0,10.81,0);P('chinese_console_table',10.6+.1,10.68,0)if 0 else None
    for y,t,c in((4.0,0,0),(4.45,4,1),(4.9,5,6)):add(lab[t],VS[t],PC,.20,y,.84,90,1.,cell=c)
    pic(0,(.0,7.9,2.5),(1,0,0),1.1,1.9);pic(1,(14,9.4,2.5),(-1,0,0),1.1,1.9);pic(1,(.0,3.4,2.6),(1,0,0),1.1,1.9)if 0 else None
    # ================= 書房 =================
    zs=3.7;b2=HALLS[2]['b'];flat(b2,0,GB,1.4);ceil(b2,zs,TH,1.8)
    for (a,b,ho),n in zip(Q.sides(2),((0,1,0),(-1,0,0),(0,-1,0),(1,0,0))):
        if n[1]==-1:
            for seg in(((9,19),(8.2,19)),((.8,19),(0,19))):k.wall(*seg,0,zs,TW,2.4)
            k.wall((8.2,19),(.8,19),2.95,zs,TW,2.4);k.wall((8.2,19),(.8,19),0,.92,RD,1.)
        else:k.wall(a,b,0,.95,RD,1.2,ho);k.wall(a,b,.95,zs,TW,2.4,ho);k.run(a,b,.93,[(0,0),(.03,.01),(.03,.05),(0,.06)],GO,.5,0,ho)
        strip(a,b,zs-.46,.46,2,n);k.run(a,b,zs-.50,[(0,0),(.04,.01),(.04,.05),(0,.06)],GO,.5)
    for i in range(4):
        x=.8+i*1.85
        for j in range(2):
            with w.obj('菱花窗',0):leaf((x+.05+j*.875,18.985,0),(1,0,0),(0,-1,0),.875,2.0,False,.95,0)
        w.box((x+.02,18.97,1.95),(.12,.14,2.1),RD,1.)
    w.box((8.2,18.97,1.95),(.12,.14,2.1),RD,1.);w.box((4.5,18.95,.93),(7.6,.22,.07),DW,1.)
    q=w.quad((-2,19.8,-.5),(0,0,5),(14,0,0),SKY,emit=1.9,col=False,uv=[(0,.3),(0,.8),(1,.8),(1,.3)]);Q.skies.append(q);w.light('AREA',(4.5,18.8,2.0),105,(.93,.96,1.),7.,(90,0,180),1.9)
    for x in(3.,6.):beam((x,11.6),(x,19),zs-.46,.44,.26,1)
    # 炕
    with w.obj('暖炕',90):w.box((.80,15.6,.21),(1.6,5.0,.42),RD,1.,bev=.01);w.box((.80,15.6,.45),(1.66,5.06,.06),DW,1.,bev=.015);w.box((.80,15.6,.51),(1.54,4.92,.07),YE,.9,bev=.03)
    q4((1.605,13.2,.05),(1.605,18.0,.05),(1.605,18.0,.38),(1.605,13.2,.38),CG,(1,0,0),.6,col=False)
    for y in(13.9,14.7,16.6,17.4):
        with w.obj('坐墊',90):w.box((.92,y,.60),(.60,.62,.11),RS,.7,bev=.045);
        with w.obj('靠枕',90):w.box((.36,y,.80),(.20,.56,.44),(YE,BL)[int(y*10)%2],.7,bev=.08)
    with w.obj('炕桌',90):
        w.box((.90,15.65,.80),(.56,.86,.045),DW,.7,bev=.01)
        for s in(-1,1):
            for u in(-1,1):w.box((.90+s*.23,15.65+u*.37,.66),(.05,.05,.24),DW,.6,bev=.01)
    P('tea_set_01',.90,15.6,90,z=.825,s=1.);pic(0,(0,13.6,2.15),(1,0,0),1.0,1.3);pic(2,(0,15.65,2.1),(1,0,0),.62,1.35,'墨竹掛軸');pic(3,(0,17.6,2.15),(1,0,0),1.0,1.3,'紅梅掛軸')
    with w.obj('地毯',0):o=q4((3.0,13.6,.006),(6.6,13.6,.006),(6.6,17.2,.006),(3.0,17.2,.006),CP,(0,0,1),uv=[[(0,0),(1,0)],[(0,1),(1,1)]],col=False)
    # 大書桌
    with w.obj('紫檀書桌',0):
        w.box((4.8,15.6,.80),(2.1,.90,.07),DW,1.,bev=.015)
        for s in(-1,1):
            w.box((4.8+s*.78,15.6,.40),(.46,.80,.74),DW,.8,bev=.01)
            for j in range(3):w.box((4.8+s*.78,15.19,.18+j*.23),(.38,.02,.19),DW,.5,bev=.008);w.lathe((4.8+s*.78,15.17,.17+j*.23),[(0,0),(.018,.0),(.018,.02),(0,.03)],GO,8,.4,col=False)
    P('chinese_armchair',4.8,16.55,0);P('chinese_stool',3.7,14.5,0);P('chinese_stool',5.9,14.5,20)
    BRP=tmpl([(0,0),(.055,0),(.06,.13),(.052,.13),(0,.10)],14);add('筆筒',BRP,JD,5.55,15.75,.835);[k.beam((5.55+.02*math.cos(i*1.3),15.75+.02*math.sin(i*1.3),.86),(5.55+.055*math.cos(i*1.3),15.75+.055*math.sin(i*1.3),1.08+.02*(i%3)),.010,(DW,BB,GO)[i%3],col=False) for i in range(6)]
    with w.obj('奏摺',0):q4((4.35,15.35,.839),(5.05,15.35,.839),(5.05,15.75,.839),(4.35,15.75,.839),PA,(0,0,1),.7,col=False);w.box((5.2,15.5,.85),(.16,.22,.03),w.layer('ink',False,(.07,.07,.08),r=.25),.5,bev=.008)
    for i in range(5):add('線裝書',BKT[0],BKS,4.05,15.55+.01*(i%2),.835+i*.055,(-4,6,2,-8,3)[i],cell=i*3%8)
    P('brass_candleholders',5.65,15.35,0,z=.835);add('玉璽',tbox(.12,.12,.10),JD,3.98,15.3,.835);add('玉璽',tmpl([(0,0),(.035,0),(.05,.03),(.03,.06),(0,.075)],10),JD,3.98,15.3,.93)
    # 博古架：東牆、南牆
    def shelf(x,y,rot,wd,h,rows,label='博古架',dep=.36,L=DW,cols=3,goods=0,seed=0):
        """rot=正面方向；格子大小不一"""
        r=np.random.default_rng(seed);c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));W=lambda u,v:(x+c*u-s*v,y+s*u+c*v)
        with w.obj(label,rot):
            for u in(-wd/2+.025,wd/2-.025):w.box((*W(u,0),h/2),(.05,dep,h),L,.8,rot,bev=.006)
            for i in range(rows+1):w.box((*W(0,0),.10+(h-.13)*i/rows),(wd,dep,.035),L,.8,rot,bev=.005)
            w.box((*W(0,dep/2-.01),h/2),(wd-.04,.02,h-.04),L,.8,rot,bev=0);w.box((*W(0,-dep/2+.01),h+.05),(wd,.03,.14),CG,.4,rot,bev=.01)
        for i in range(rows):
            z0,z1=.118+(h-.13)*i/rows,.10+(h-.13)*(i+1)/rows;cs=[-wd/2]+[wd*(-.5+(j+1+(.18 if (i+j)%2 else -.18))/cols) for j in range(cols-1)]+[wd/2]
            for u in cs[1:-1]:
                with w.obj(label,rot):w.box((*W(u,0),(z0+z1)/2),(.03,dep-.03,z1-z0),L,.8,rot,bev=0)
            for a,b in zip(cs,cs[1:]):
                m=(a+b)/2;gw=b-a-.06;gh=z1-z0-.04;t=int(r.integers(10))
                if goods==1 or (goods==2 and t%2):
                    n=max(1,int(gw/.29))
                    for j in range(n):
                        for g in range(int(gh/.056)-int(r.integers(3))):add('線裝書',BKT[0],BKS,*W(m+(j-(n-1)/2)*.28,-.03),z0+g*.0555,rot+r.normal()*2,cell=int(r.integers(8)))
                    continue
                t=t%6;H_=[.42,.31,.38,.095,.30,.36][t];R_=[.095,.125,.108,.155,.10,.115][t];sc=min(gh/H_,gw/2/R_,dep/2/R_*.95,1.45);n=2 if gw>R_*sc*4.6 else 1
                for j in range(n):add(lab[t],VS[t],PC,*W(m+(j-(n-1)/2)*gw/2,-.0),z0,rot,sc*(.9+.1*r.random()),cell=int(r.integers(16)))
    shelf(8.72,13.0,-90,1.9,2.1,4,'博古架',goods=2,seed=4);shelf(8.72,17.4,-90,2.2,2.1,4,'博古架',goods=2,seed=5);shelf(4.6,11.86,180,2.4,2.1,5,'書架',goods=1,seed=6);shelf(7.2,11.86,180,2.2,2.1,4,'博古架',goods=2,seed=7)
    P('chinese_sofa',7.4,14.9,-90)if 0 else P('chinese_tea_table',7.3,14.6,90);P('chinese_armchair',7.4,13.6,180);P('chinese_armchair',7.3,16.0,0) if 0 else P('chinese_screen_panels',2.75,12.55,-35)
    for x,y in((1.5,14.0),(4.5,14.6),(7.5,15.4),(4.5,17.6)):lantern(x,y,2.75,.95,34);cord(x,y,3.02,zs)
    board(2,(3.4,11.62,3.0) if 0 else (4.6,11.64,2.72),(0,1,0),1.7,.42)
    SCR=tmpl([(0,0),(.12,0),(.14,.04),(.15,.32),(.14,.36),(.12,.36),(0,.30)],18);add('畫缸',SCR,PC,6.3,16.6,0,0,1.25,cell=0)
    for i in range(8):a=i*.8;Q.tube([(6.3+.06*math.cos(a),16.6+.06*math.sin(a),.35),(6.3+.13*math.cos(a),16.6+.13*math.sin(a),.80+.06*(i%3))],.026,(PA,YE,PA,TW)[i%4],7,col=False)
    P('potted_plant_04',8.4,15.2+3.3,0) if 0 else add('大花瓶',VS[0],PC,2.6,18.55,0,0,2.4,cell=2);add('大花瓶',VS[5],PC,8.4,18.6,0,0,2.2,cell=5)
    # ================= 珍寶庫 =================
    b3=HALLS[3]['b'];zt3=4.2;flat(b3,0,GB,1.4);ceil(b3,zt3,TH,2.1)
    for (a,b,ho),n in zip(Q.sides(3),((0,1,0),(-1,0,0),(0,-1,0),(1,0,0))):k.wall(a,b,0,zt3,RW,2.4,ho);k.run(a,b,0,[(0,0),(.05,0),(.05,.24),(.03,.28),(0,.30)],WM,.8,0,ho);strip(a,b,zt3-.5,.5,0,n);k.run(a,b,zt3-.54,[(0,0),(.04,.01),(.04,.05),(0,.06)],GO,.5)
    for y in(13.9,16.6):beam((9.6,y),(18,y),zt3-.5,.48,.28,2)
    for x,sd in((10.8,11),(13.0,12),(15.2,13),(17.0,14)):shelf(x,18.76,0,2.0 if x<17 else 1.5,2.4,5,'珍寶架',cols=3,L=RD,seed=sd)
    shelf(17.76,12.9,-90,2.2,2.3,5,'珍寶架',L=RD,seed=21);shelf(9.86,12.9,90,2.0,2.3,5,'珍寶架',L=RD,seed=22)
    # 編鐘
    with w.obj('編鐘架',0):
        for zz in(1.05,1.95):w.box((13.7,16.0,zz),(3.3,.12,.12),RD,.8,bev=.02)
        for x in(12.1,15.3):w.box((x,16.0,1.05),(.12,.12,2.1),RD,.8,bev=.02);w.box((x,16.0,.06),(.26,.7,.12),DW,.8,bev=.03);w.lathe((x,16.0,2.08),[(0,0),(.08,.03),(.11,.10),(.06,.18),(0,.24)],GO,12,.4)
    BELL=tmpl([(.0,.40),(.03,.40),(.035,.34),(.10,.33),(.115,.31),(.125,.12),(.145,.03),(.15,0),(.13,0),(.11,.2),(0,.28)][::-1],18)
    for j,zz in enumerate((.56,1.46)):
        for i in range(7):s=(1.06-.05*i)*(1.05 if j==0 else .92);add('編鐘',BELL,GO,12.5+i*.41,16.0,zz+.44-.40*s+(.05 if j else .0),0,s)
    # 大鼓
    with w.obj('大鼓',20):
        x,y=11.0,16.3;O=w.lathe((0,0,-.34),[(0,0),(.50,0),(.52,.03),(.58,.20),(.60,.34),(.58,.48),(.52,.65),(.50,.68),(0,.68)],RD,30,.7);O.data.transform(Matrix.Translation((x,y,.98))@Matrix.Rotation(math.radians(70),4,'Z')@Matrix.Rotation(math.radians(90),4,'Y'))
        for s in(-1,1):O=w.lathe((0,0,0),[(0,.0),(.49,.0)],TW,30,.7);O.data.transform(Matrix.Translation((x,y,.98))@Matrix.Rotation(math.radians(70+(90 if s<0 else -90)-90+90),4,'Z')@Matrix.Rotation(math.radians(90),4,'Y')@Matrix.Translation((0,0,.345)));k.out(O)if 0 else None
        for i in range(4):a=math.radians(20+45+90*i);k.beam((x+.62*math.cos(a),y+.62*math.sin(a),0),(x+.40*math.cos(a),y+.40*math.sin(a),.62),.09,DW)
    # 玉山、珊瑚、鐘、象、展示櫃
    def ped(x,y,h,s=.6,rot=0,L=DW):
        with w.obj('紫檀座',rot):w.box((x,y,.04),(s+.08,s+.08,.08),L,.8,rot,bev=.015);w.box((x,y,h/2),(s-.04,s-.04,h-.1),L,.8,rot,bev=.01);w.box((x,y,h-.03),(s+.06,s+.06,.06),L,.8,rot,bev=.012)
        return h
    from m3 import stonify
    with w.obj('翡翠玉山',0):o=P('namaqualand_boulder_05',13.7,13.6,30,z=ped(13.7,13.6,.62,.95),s=1.,tri=2600);stonify(w,o,(.42,.72,.52),'jade',.16,.8);d_=max(o.dimensions);o.scale=(.95/d_,)*3 if d_>0 else o.scale
    def coral(x,y,z,s,seed):
        r=np.random.default_rng(seed)
        with w.obj('紅珊瑚',0):
            def br(p,d,l,rd,g):
                q=p+d*l;Q.tube([p,p+d*l*.5+V(r.normal(size=3)*.012),q],(rd,rd*.72),RS,6,sc=.3)
                if g:
                    for _ in range(3 if g>1 else 2):e=(d+V(r.normal(size=3)*.62)+Z3*.2).normalized();br(q-d*l*r.random()*.4,e,l*.72,rd*.68,g-1)
            br(V((x,y,z)),V((0,0,1)),.24*s,.034*s,3)
    for x,y,s,c in((11.9,14.7,1.1,3),(15.6,14.5,1.25,6)):add('瓷盆',VS[1],PC,x,y,ped(x,y,.6,.5),0,1.25,cell=c);coral(x,y,.60+.33,s,int(x*7))
    P('vintage_grandfather_clock_01',16.0,12.0,180);P('mantel_clock_01',15.6,13.3,0,z=ped(15.6,13.3,.8,.5)) if 0 else None
    for x,nm,s in((14.3,'mantel_clock_01',1.15),(10.6,'carved_wooden_elephant',1.6)):
        if x>12:P(nm,14.35,12.25,180,z=ped(14.35,12.25,.75,.55),s=s)
    o=P('carved_wooden_elephant',16.6,16.9,-60,z=ped(16.6,16.9,.55,.62,-60),s=1.7);stonify(w,o,(.82,.60,.26),'gilt',.32,.7)
    P('treasure_chest',10.4,14.0-.05,90) if 0 else P('treasure_chest',12.7,17.5,10);P('treasure_chest',14.8,17.45,-8);P('chinese_commode',17.68,17.6,-90) if 0 else None;P('horse_statue_01',11.5,17.45,0,z=ped(11.5,17.45,.5,.55))
    for x,y in((11.6,13.3),(13.7,15.0),(16.2,14.0),(13.7,17.6)):lantern(x,y,3.0,1.05,85);cord(x,y,3.3,zt3)
    board(1,(13.7,11.62,3.05),(0,1,0),2.0,.5)
    # ================= 漢白玉廣場 =================
    b1=HALLS[1]['b'];flat(b1,0,PV,2.6);S1=Q.sides(1);hw=2.6
    for j,(a,b,ho) in enumerate(S1):
        n=((0,1,0),(-1,0,0),(0,-1,0),(1,0,0))[j]
        if j in(0,2):
            k.wall(a,b,0,hw,RW,2.4,ho);k.run(a,b,0,[(0,0),(.12,0),(.12,.10),(.08,.14),(.08,.34),(.12,.40),(.12,.46),(0,.48)],WM,.8,0,ho,col=True);k.run(a,b,hw-.30,[(0,0),(.05,.02),(.05,.10),(.10,.14),(.10,.20),(0,.22)],GZ,.9);eave(b if 0 else a,b,hw,.34,.26,n)
            for u in (.22,.5,.78) if j==0 else (.16,.84):
                p=V3(a)*(1-u)+V3(b)*u+V(n)*.02
                with w.obj('琉璃照壁花',0 if n[1]<0 else 180):
                    o=[(p+V(n)*.012+V((1,0,0))*x_*.95+Z3*(1.42+y_*.55)) for x_,y_ in[(math.cos(t)*(1+.06*math.cos(4*t)),math.sin(t)*(1+.06*math.cos(4*t))) for t in[i*math.tau/40 for i in range(40)]]];w.mesh(o,[tuple(range(40)) if n[1]<0 else tuple(range(40))[::-1]],[(.5+.44*math.cos(i*math.tau/40),.5+.44*math.sin(i*math.tau/40)) for i in (range(40) if n[1]<0 else range(39,-1,-1))],RP);k.sweep([q_ for q_ in o]+[o[0]],[(q_-p-Z3*1.42).normalized() for q_ in o]+[(o[0]-p-Z3*1.42).normalized()],V(n),[(-.05,0),(-.03,.05),(.03,.05),(.05,0)],GO,.5)
    # 西：大殿外立面（重簷）
    x=14.6
    for y0,y1 in((0,4.5),(6.5,11)):
        leaves((x+.03,y1),(0,-1,0),(1,0,0),y1-y0,5,2.75,'隔扇門',emit=0);w.box((x+.02,(y0+y1)/2,2.82),(.14,y1-y0,.14),RD,1.)
    k.wall((x,11),(x,0),2.8,4.3,RW,2.4);k.wall((x,11),(x,0),4.6,8.05,RW,2.4)
    for y0,y1 in((0,4.5),(6.5,11)):k.wall((x,y1),(x,y0),0,2.8,DW,1.4)
    w.box((x+.03,5.5,2.95),(.16,2.3,.30),RD,1.)
    for y in(.35,2.4,4.2,6.8,8.6,10.65):col(x+1.0,y,3.05,.15)
    beam((x+1.0,11),(x+1.0,0),3.0,.42,.24,0);beam((x+1.0,11),(x+1.0,0),3.44,.26,.20,1);eave((x,11),(x,0),3.85,1.75,1.0,(1,0,0));strip((x,11),(x,0),5.0,.5,0,(1,0,0));strip((x,11),(x,0),5.5,.4,2,(1,0,0));eave((x,11),(x,0),6.15,1.35,1.83,(1,0,0))
    board(1,(x+.0,5.5,4.62) if 0 else (x+1.14,5.5,3.45),(1,0,0),1.5,.42)
    for i in range(12):pass
    # 東：宮門
    x=28.;k.wall((x,0),(x,11),0,3.2,RW,2.4);beam((x-.5,0),(x-.5,11),2.95,.40,.24,1);eave((x,0),(x,11),3.6,1.1,.85,(-1,0,0));k.wall((x,0),(x,11),3.2,4.5,RD,2.4);k.run((x,0),(x,11),0,[(0,0),(.12,0),(.12,.10),(.08,.14),(.08,.34),(.12,.40),(.12,.46),(0,.48)],WM,.8,0,[(4.0,7.0,3)],col=True)
    NAIL=tmpl([(0,.0),(.052,.0),(.048,.03),(.03,.05),(0,.058)],10)
    with w.obj('朱漆宮門',-90):
        w.box((x-.05,5.5,1.36),(.10,2.8,2.72),RD,1.,bev=.01);w.box((x-.11,5.5,1.36),(.02,.03,2.7),DW,1.,bev=0)
        for y in(4.0,7.0):w.box((x-.10,y,1.42),(.24,.2,2.84),RD,1.)
        w.box((x-.10,5.5,2.80),(.26,3.3,.2),CG,.6)
        for s in(-1,1):O=w.lathe((0,0,0),[(.13,0),(.12,.03),(.07,.06),(0,.07)],GO,18,.4);O.data.transform(Matrix.Translation((x-.10,5.5+s*.22,1.3))@Matrix.Rotation(math.radians(-90),4,'Y'));k.out(O)if 0 else None;Q.tube([(x-.17,5.5+s*.22+.09*math.sin(t),1.22-.09*math.cos(t)) for t in[i*math.tau/12 for i in range(13)]],.014,GO,6)
    for s in(-1,1):
        for i in range(5):
            for j in range(8):add('門釘',NAIL,GO,x-.10,5.5+s*(.36+i*.22),.42+j*.30,-90,1.,rx=90)
    for y in(.4,3.4,7.6,10.6):col(x-.5,y,3.0,.15)
    # 兩層漢白玉台
    T1,T2=(17.8,2.3,24.8,8.7),(19.4,3.5,23.2,7.5);h1,h2=.3-.005,.6-.005   # 每階 10 公分高、40 公分深、1 公尺寬，電腦才認得是階梯
    for T,z0,z1 in((T1,0,h1),(T2,h1,h2)):
        with w.obj('漢白玉須彌座',0):
            flat(T,z1,PV if T is T1 else WM,2.6 if T is T1 else 1.6)
            Q.plinth(T,z0,[(.05,0),(.05,.06),(.015,.11),(.015,.27),(.05,.33),(.05,z1-z0),(-.02,z1-z0)],WM)
        for u0,u1 in((T[1],3.86),(7.14,T[3])):rail_([(T[0]+.08,u0+.08 if u0<5 else u0),(T[0]+.08,u1 if u1<5 else u1-.08)],z1);rail_([(T[2]-.08,u0+.08 if u0<5 else u0),(T[2]-.08,u1 if u1<5 else u1-.08)],z1)
        for y in(T[1]+.08,T[3]-.08):rail_([(T[0]+.08,y),(T[2]-.08,y)],z1)
        for sg,e in((1,T[0]),(-1,T[2])):
            v0=e-sg*3*.4
            for a,b in((4.0,5.0),(6.0,7.0)):
                with w.obj('白石台階',90*-sg):Q.steps('x',a,b,v0,sg,0,3,WM,z0=z0,dp=.4)
            with w.obj('御路石雕',-90*sg):q4((v0,5.0,z0+.02),(v0,6.0,z0+.02),(e,6.0,z1+.01),(e,5.0,z1+.01),RL,(-sg*.3,0,1),uv=[[(.12,.02),(.88,.02)],[(.12,.48),(.88,.48)]])
            for y in(3.93,7.07):
                with w.obj('垂帶石',90):k.beam((v0,y,z0+.02),(e,y,z1+.03),.14,WM,t2=.12)
    # 中央大鼎、日晷、銅龜鶴、銅缸、石獅
    with w.obj('鎏金大香爐',0):
        x,y,z=21.3,5.5,h2;w.box((x,y,z+.09),(1.1,1.1,.18),WM,.9,bev=.03);k.lathe((x,y,z+.62),[(0,-.0),(.20,.0),(.36,.10),(.42,.24),(.40,.38),(.33,.44),(.40,.48),(.42,.53),(.34,.53),(.30,.46),(0,.42)],CG,30,.6)
        for i in range(3):a=i*math.tau/3+.5;Q.tube(curve([(x+.22*math.cos(a),y+.22*math.sin(a),z+.70),(x+.40*math.cos(a),y+.40*math.sin(a),z+.52),(x+.34*math.cos(a),y+.34*math.sin(a),z+.30),(x+.40*math.cos(a),y+.40*math.sin(a),z+.18)],4),(.075,.05),GO,12)
        for s in(-1,1):Q.tube(curve([(x+s*.40,y,z+1.08),(x+s*.56,y,z+1.22),(x+s*.54,y,z+1.46),(x+s*.42,y,z+1.40)],4),.035,GO,8)
        for i in range(6):a=i*math.tau/6;k.beam((x+.27*math.cos(a),y+.27*math.sin(a),z+1.12),(x+.27*math.cos(a),y+.27*math.sin(a),z+1.52),.045,GO)
        for zz,s in((1.50,1.),(1.80,.62)):w.lathe((x,y,z+zz),[(.0,.0),(.44*s,.0),(.46*s,.03),(.30*s,.10),(.17*s,.22),(.15*s,.26),(0,.26)],CG,8,.6)
        w.lathe((x,y,z+2.02),[(0,0),(.05,.02),(.09,.09),(.05,.17),(.02,.24),(0,.26)],GO,14,.4)
    def vat(x,y):
        with w.obj('鎏金銅缸',0):
            w.lathe((x,y,0),[(0,0),(.40,0),(.42,.05),(.34,.10),(.32,.20),(0,.20)],WM,22,.8);k.lathe((x,y,.18),[(0,0),(.26,.0),(.34,.10),(.44,.34),(.47,.54),(.44,.64),(.49,.67),(.49,.71),(.42,.71),(.40,.60),(0,.45)],GO,30,.6)
            for s in(-1,1):w.lathe((x+s*.45,y,.62),[(0,0),(.05,.02),(.06,.06),(.03,.10),(0,.11)],GO,10,.4,col=False);Q.tube([(x+s*.50,y+.075*math.sin(t),.60-.075*math.cos(t)) for t in[i*math.tau/12 for i in range(13)]],.012,GO,6,col=False)
    for x,y in((16.9,2.2),(16.9,8.8),(26.2,1.4),(26.2,9.6)):vat(x,y)
    def lion(x,y,rot,seed):
        r=np.random.default_rng(seed);B=[('ball',(0,.12,.30),(.20,.26,.22)),('cap',(0,.02,.40),(0,-.10,.62),.19,.17),('ball',(0,-.16,.52),(.17,.14,.20)),('ball',(0,-.20,.86),(.17,.17,.16)),('ball',(0,-.34,.82),(.11,.09,.075)),('ball',(0,-.33,.74),(.09,.08,.035)),('ball',(0,-.42,.86),(.04,.03,.028))]
        for s in(-1,1):B+=[('cap',(s*.13,-.20,.50),(s*.14,-.26,.10),.075,.06),('ball',(s*.14,-.31,.06),(.075,.11,.06)),('ball',(s*.19,.14,.17),(.09,.20,.16)),('ball',(s*.20,-.08,.05),(.07,.13,.05)),('ball',(s*.075,-.345,.91),(.035,.025,.032)),('ball',(s*.16,-.20,.99),(.04,.03,.05))]
        B+=[('ball',(0,-.36,.80),(.115,.12,.07)),('ball',(0,-.46,.845),(.045,.03,.032)),('ball',(0,-.35,.725),(.085,.09,.028)),('ball',(0,-.33,.985),(.12,.06,.035))]
        for s in(-1,1):B+=[('ball',(s*.07,-.375,.915),(.036,.03,.034)),('ball',(s*.075,-.35,.965),(.06,.05,.024)),('ball',(s*.12,-.36,.79),(.05,.07,.05))]
        for i in range(46):
            a=i*2.399;zz=1-2*(i+.5)/46;q_=math.sqrt(1-zz*zz);d=V((q_*math.cos(a),q_*math.sin(a),zz))
            if d.y<-.30 and abs(d.x)<.80 and d.z<.80:continue
            B.append(('ball',tuple(V((0,-.15,.86))+V((d.x*.225,d.y*.20,d.z*.215))),(.052,)*3))
        B+=[('cap',(0,.34,.24),(.02,.42,.46),.05,.075),('ball',(.02,.42,.54),(.08,.06,.10))]+([('ball',(.17,-.36,.10),(.10,.10,.10))] if seed%2 else [('ball',(-.17,-.34,.10),(.07,.11,.08)),('ball',(-.17,-.42,.16),(.05,.05,.05))]);h=.62
        with w.obj('銅獅座',rot):w.box((x,y,.07),(.92,1.12,.14),WM,.8,rot,bev=.02);w.box((x,y,h/2),(.76,.96,h-.12),WM,.8,rot,bev=.02);w.box((x,y,h-.05),(.88,1.08,.10),WM,.8,rot,bev=.02)
        k.sculpt(B,.0095,5200,GO,.6,(x,y,h),rot,1.15,'鎏金銅獅',2)
    lion(26.4,3.1,-90,3);lion(26.4,7.9,-90,4)
    with w.obj('日晷',0):
        x,y,z=22.75,4.0,h2;w.box((x,y,z+.30),(.34,.34,.60),WM,.7,bev=.02);w.box((x,y,z+.62),(.46,.46,.08),WM,.7,bev=.02);O=w.lathe((0,0,-.03),[(0,0),(.30,0),(.31,.02),(.31,.05),(.30,.07),(.26,.065),(0,.065)],WM,30,.5);O.data.transform(Matrix.Translation((x,y,z+.92))@Matrix.Rotation(math.radians(50),4,'X'));k.beam((x,y+.20,z+.92-.17+.0),(x,y-.22,z+1.11),.018,BZ)
    k.sculpt(crane,.010,1500,BZ,.5,(19.8,4.1,h2),-60,1.15,'銅鶴');k.sculpt(crane,.010,1500,BZ,.5,(19.8,6.9,h2),-120,1.15,'銅鶴')
    k.sculpt([('ball',(0,0,.20),(.26,.34,.17)),('ball',(0,0,.12),(.28,.36,.08)),('cap',(0,-.30,.16),(0,-.46,.36),.07,.06),('ball',(0,-.52,.40),(.07,.10,.065)),('cap',(0,.34,.10),(.05,.46,.06),.03,.012)]+[('cap',(s*.2,q_,.12),(s*.31,q_*1.15,.03),.06,.05) for s in(-1,1) for q_ in(-.22,.22)],.012,1500,BZ,.5,(22.55,6.9,h2),120,1.05,'銅龜')
    for x,y in((15.4,1.2),(15.4,9.8),(27.0,5.5-2.2) if 0 else (17.6,.8)):pass
    # ================= 御花園 =================
    b4=HALLS[4]['b'];S4=Q.sides(4);flat(b4,0,PB,2.4);hw=2.5
    for j,(a,b,ho) in enumerate(S4):
        n=((0,1,0),(-1,0,0),(0,-1,0),(1,0,0))[j];k.wall(a,b,0,hw,RW,2.4,ho);k.run(a,b,0,[(0,0),(.08,0),(.08,.30),(.05,.34),(0,.36)],WM,.8,0,ho,col=True);eave(a,b,hw,.34,.26,n)
    # 月洞門
    if Q.on(1) and Q.on(4):
        xc,zc,rr=23.,.86,.98
        TT=sorted([*np.linspace(math.acos(zc/rr),math.tau-math.acos(zc/rr),37),*[math.atan2(u,-v)%math.tau for u in(-.95,.95) for v in(1.95-zc,-zc)]])
        arc=[(xc+rr*math.sin(t),zc-rr*math.cos(t)) for t in TT]
        def rim(x_,z_):
            dx,dz=x_-xc,z_-zc;f=min(.95/abs(dx) if abs(dx)>1e-6 else 9,((1.95-zc)/dz if dz>1e-6 else (zc/-dz if dz<-1e-6 else 9)));return xc+dx*max(1,f),zc+dz*max(1,f)
        for y,n in((11.02,(0,-1,0)),(11.58,(0,1,0))):k.grid([[(a,y,c) for a,c in arc],[(rim(a,c)[0],y,rim(a,c)[1]) for a,c in arc]],[[(a/2.4,c/2.4) for a,c in arc],[(rim(a,c)[0]/2.4,rim(a,c)[1]/2.4) for a,c in arc]],RW,lambda q_:V(n),False);k.sweep([(a,y,c) for a,c in arc],[V((a-xc,0,c-zc)).normalized() for a,c in arc],V(n),[(-.02,0),(-.02,.05),(.14,.05),(.16,0)],WM,.8,col=False)
        k.grid([[(a,y,c) for a,c in arc] for y in(10.97,11.63)],[[(i*.15,j) for i in range(len(arc))] for j in(0,.7)],WM,lambda q_:V((xc-q_.x,0,zc-q_.z)));flat((22.05,11,23.95,11.6),.004,WM,1.)
    # 亭子
    px,py,pr=25.3,15.2,1.35;zp=.2-.005
    with w.obj('亭台基',0):flat((px-1.75,py-1.75,px+1.75,py+1.75),zp,GB,1.2);Q.plinth((px-1.75,py-1.75,px+1.75,py+1.75),0,[(.05,0),(.05,.07),(.03,.10),(.05,.15),(.05,zp),(-.05,zp)],WM)
    for ax,sg,v in(('x',1,px-1.75),('y',1,py-1.75)):
        with w.obj('石階',-90 if ax=='x' else 0):Q.steps(ax,(py if ax=='x' else px)-.55,(py if ax=='x' else px)+.55,v-2*.28+.28-.28,1,0,2,WM)
    for sx in(-1,1):
        for sy in(-1,1):col(px+sx*pr,py+sy*pr,2.6,.12)
    c=[(px-pr,py-pr),(px+pr,py-pr),(px+pr,py+pr),(px-pr,py+pr)]
    for i in range(4):
        a,b=c[i],c[(i+1)%4];beam(a,b,2.22,.34,.16,(0,2)[i%2])
        if i in(1,2):
            with w.obj('美人靠',0 if i==2 else -90):
                A,B_=V3(a,zp),V3(b,zp);d=(B_-A).normalized();n=V((-d.y,d.x,0));m=(A+B_)/2;r=math.degrees(math.atan2(d.y,d.x));w.box(m+n*.16+Z3*.34,(2.45,.36,.06),RD,.8,r,bev=.01);w.box(m+n*.10+Z3*.16,(2.45,.06,.32),RD,.8,r,bev=.01)
                for s in range(13):u=A+d*(.16+s*.2);k.beam(u+n*.02+Z3*.36,u-n*.14+Z3*.74,.03,RD)
                Q.tube([A+d*.1-n*.14+Z3*.76,B_-d*.1-n*.14+Z3*.76],.035,RD,8)
    def pyr(z0,r0,z1,r1,cr=.0):
        """四坡攢尖頂，四角微翹"""
        with w.obj('琉璃亭頂',0):
            for i in range(4):
                a0=i*math.pi/2;ca,sa=math.cos(a0),math.sin(a0);T=lambda u,v,z:(px+ca*u-sa*v,py+sa*u+ca*v,z);n_=9;R_=[]
                for j in range(7):
                    t=j/6;r=r0+(r1-r0)*t;z=z0+(z1-z0)*(t**1.35 if z1-z0>.6 else t);R_.append([T(-r+2*r*m/(n_-1),-r,z+.20*(1-t)**2*abs(2*m/(n_-1)-1)**3) for m in range(n_)])
                sl=[0]
                for a,b in zip(R_,R_[1:]):sl.append(sl[-1]+(V(b[4])-V(a[4])).length)
                o=k.grid(R_,[[((r0+(r1-r0)*j/6)*(2*m/(n_-1)-1)/1.32,sl[j]/1.32) for m in range(n_)] for j in range(7)],GZ,lambda q_:V((sa*1,-ca*1,1.2)));o['lw']=.8
                k.grid([[V(p)-Z3*.05 for p in R_[0]],[V(p)-Z3*.03 for p in R_[3]]],[[(m*.2,0) for m in range(n_)],[(m*.2,.8) for m in range(n_)]],RD,lambda q_:V((0,0,-1)),col=False);k.grid([[V(p)-Z3*.12 for p in R_[0]],[V(p)+Z3*.01 for p in R_[0]]],[[(m/(n_-1),.13) for m in range(n_)],[(m/(n_-1),.246) for m in range(n_)]],CH,lambda q_:V((sa,-ca,0)),col=False)
                Q.tube([V(r[0])+Z3*.03 for r in R_],.045,GZ,7,sc=.6)
                for m in range(int(r0*2/.22)):p=T(-r0+.11+m*.22,-r0,0);u=abs(2*(m+.5)/int(r0*2/.22)-1);add('瓦當',t_end,YE,p[0],p[1],z0-.01+.20*u**3,math.degrees(a0),1.,rx=-90)
    pyr(2.55,1.95,3.15,1.15);
    for i in range(4):a,b=[(px+sx*1.0,py+sy*1.0) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1),(-1,-1))][i:i+2];beam(a,b,3.12,.32,.10,1)
    pyr(3.42,1.55,4.65,.10);w.lathe((px,py,4.6),[(0,0),(.17,.0),(.19,.04),(.10,.09),(.09,.14),(.18,.24),(.20,.34),(.14,.46),(.05,.54),(0,.60)],GO,20,.5);ceil((px-1.3,py-1.3,px+1.3,py+1.3),2.58,TH,1.3)
    with w.obj('石桌',0):w.lathe((px,py,zp),[(0,0),(.24,0),(.25,.04),(.13,.09),(.12,.40),(.22,.47),(.44,.49),(.45,.55),(0,.55)],WM,24,.8)
    DRUM=tmpl([(0,0),(.14,0),(.155,.02),(.175,.18),(.155,.36),(.14,.38),(0,.38)],18)
    for i in range(4):a=i*math.pi/2+.78;add('鼓凳',DRUM,PC,px+.78*math.cos(a),py+.78*math.sin(a),zp,0,1.,cell=(0,6,8,3)[i])
    P('tea_set_01',px,py,20,z=zp+.55);lantern(px,py,2.02,.7,16)
    # 荷塘
    ox0,oy0,ox1,oy1=19.3,15.9,22.7,18.5;zw=.16
    with w.obj('荷塘',0):o=flat((ox0,oy0,ox1,oy1),zw,PO,2.2)
    for a,b in(((ox0,oy0),(ox1,oy0)),((ox1,oy0),(ox1,oy1)),((ox1,oy1),(ox0,oy1)),((ox0,oy1),(ox0,oy0))):
        A,B_=V3(a),V3(b);m=(A+B_)/2;d=B_-A;r=math.degrees(math.atan2(d.y,d.x))
        with w.obj('池邊石',r):w.box(m+Z3*.14,(d.length+(.34 if abs(d.x)>.1 else -.342),.34,.28),WM,.9,r,bev=.03)
    r=np.random.default_rng(12)
    for i in range(22):
        x,y=ox0+.35+(ox1-ox0-.7)*r.random(),oy0+.35+(oy1-oy0-.7)*r.random();s=.20+.16*r.random();hh=(.01,.02,.22,.36,.46)[i%5]+zw;tl=V((r.normal()*.14,r.normal()*.14,1)).normalized() if i%5>1 else Z3;u=tl.cross(V((math.cos(i),math.sin(i),0))).normalized();v=tl.cross(u);c_=V((x,y,hh))
        with w.obj('荷葉',0):
            for sg in(1,-1) if i%5>1 else (1,):
                pp=[c_-u*s-v*s,c_+u*s-v*s,c_+u*s+v*s,c_-u*s+v*s];o=w.mesh(pp,[(0,1,2,3)] if sg>0 else [(3,2,1,0)],[(0,.5),(.5,.5),(.5,1),(0,1)] if sg>0 else [(0,1),(.5,1),(.5,.5),(0,.5)],LO,col=False,name='curtain');o['shell']=0
            if i%5>1:k.beam((x,y,zw-.02),c_,.014,BB,col=False)
    for x,y,hh in((19.9,16.5,.55),(20.7,17.7,.62),(21.6,16.6,.5),(22.1,17.9,.58),(21.0,16.3,.42)):
        with w.obj('荷花',0):
            k.beam((x,y,zw-.02),(x,y,zw+hh),.016,BB,col=False)
            for a in range(3):
                d=V((math.cos(a*math.pi/3),math.sin(a*math.pi/3),0))*.19;c_=V((x,y,zw+hh-.07))
                for sg in(1,-1):o=w.mesh([c_-d*sg,c_+d*sg,c_+d*sg+Z3*.36,c_-d*sg+Z3*.36],[(0,1,2,3)],[(.5,.5),(1,.5),(1,1),(.5,1)],LO,col=False,name='curtain');o['shell']=0
    for i in range(4):
        with w.obj('踏石',0):w.box((21.5-.02*i,16.2+i*.62,zw+.05),(.62,.46,.14),WM,.8,(4,-6,3,-3)[i],bev=.04)
    # 假山（太湖石堆的）、松、竹、盆景
    for nm,x,y,z,rot,s,ry in(('boulder_01',27.0,18.1,0,40,1.0,0),('namaqualand_boulder_02',26.0,18.3,0,120,1.05,0),('namaqualand_boulder_05',27.2,17.1,0,200,1.0,0),('boulder_01',26.7,18.2,.75,150,.72,20),('namaqualand_boulder_05',26.2,18.2,.62,60,.75,-15),('namaqualand_boulder_02',27.1,17.9,1.2,10,.62,10),('boulder_01',24.9,18.45,0,80,.62,0),('namaqualand_boulder_05',18.98,13.6,0,30,.62,0),('boulder_01',19.3,12.3,0,300,.60,0),('namaqualand_boulder_02',19.2,18.75,0,30,.5,0)):
        me,dm=w.asset(nm,None,1500);f=s*1.55/max(dm)
        with w.obj('假山石',rot):P(nm,x,y,rot,z=z-.05,s=f,tri=1500,ry=ry)
    def pot(c):w.lathe((0,0,0),[(0,0),(.22,0),(.24,.03),(.20,.07),(.30,.30),(.34,.44),(.36,.47),(.31,.48),(.29,.42),(0,.42)],PC2,22,.9,coll=c)
    PC2=BL
    def pine(x,y,H,seed,rk=1.):
        """迎客松：彎的樹幹、一層一層的平雲片"""
        r=np.random.default_rng(seed)
        with w.obj('古松',0):
            pts=[V((x,y,-.05))];d=V((.25*(1 if seed%2 else -1),.12,1)).normalized()
            for i in range(6):pts.append(pts[-1]+d*H/6);d=(d+V((r.normal()*.30,r.normal()*.30,.42))).normalized()
            Q.tube(curve(pts,4),(.15*rk,.05*rk),BK,10,col=True,sc=.5);VV,FF,UU,NN=[],[],[],[]
            for i in range(8):
                b=pts[4+i%3];a=i*2.4+r.random();ln=(.95-.07*i)*rk*(.8+.4*r.random());e=b+V((math.cos(a)*ln,math.sin(a)*ln,.18+.2*r.random()));Q.tube([b,(b+e)/2+Z3*.05,e],(.04*rk,.018*rk),BK,6,sc=.5)
                for j in range(int(58*rk)):
                    q_=r.normal(size=2)*.24*rk;c_=V((e.x+q_[0],e.y+q_[1],e.z+.06+.07*r.random()-.35*(q_[0]**2+q_[1]**2)));nn=V((q_[0]*1.4+r.normal()*.25,q_[1]*1.4+r.normal()*.25,1)).normalized();t_=nn.cross(V(r.normal(size=3))).normalized();b_=nn.cross(t_);s=.15*(.8+.5*r.random());i0=len(VV);VV+=[c_-t_*s-b_*s,c_+t_*s-b_*s,c_+t_*s+b_*s,c_-t_*s+b_*s];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)];NN+=[tuple(nn)]*4
            o=w.mesh(VV,FF,UU,PN,name='curtain',col=False);o.data.normals_split_custom_set(NN);o['shell']=0
    pine(20.7,12.7,3.3,3,.85);pine(27.1,13.0,3.4,6,1.1);pine(24.1,18.3,2.6,9,.9)
    def bam(x0,y0,x1,y1,n,seed):
        r=np.random.default_rng(seed)
        with w.obj('翠竹',0):
            VV,FF,UU=[],[],[]
            for i in range(n):
                x,y=x0+(x1-x0)*r.random(),y0+(y1-y0)*r.random();h=2.4+1.4*r.random();lx,ly=r.normal()*.18,r.normal()*.18;Q.tube([(x+lx*t*t,y+ly*t*t,h*t) for t in(0,.35,.7,1)],(.026,.012),BB,6,sc=.5)
                for j in range(11):
                    t=.30+.70*r.random();c_=V((x+lx*t*t+r.normal()*.12,y+ly*t*t+r.normal()*.12,h*t));a=r.random()*6.28;d=V((math.cos(a),math.sin(a),0))*.23
                    for sg in(1,-1):i0=len(VV);VV+=[c_-d*sg-Z3*.26,c_+d*sg-Z3*.26,c_+d*sg+Z3*.20,c_-d*sg+Z3*.20];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(.5,0),(1,0),(1,.5),(.5,.5)]
            o=w.mesh(VV,FF,UU,LO,name='curtain',col=False);o['shell']=0
    bam(18.8,16.4,19.05,18.6,11,1);bam(24.3,11.85,26.6,12.15,14,2)
    for a,b in(((20.9,11.95),(21.8,11.95)),((27.65,14.2),(27.65,16.2))):Q.hedge([a,b],.42,.5,LF,GS,3)
    # ---------- 道具（可以搬、可以踢） ----------
    p=w.prop;M=k.made
    p('chinese_stool',[(12.0,3.0,20),(2.3,6.9,50),(12.2,10.0,0),(6.9,12.7,0),(16.9,15.0,30)],label='方凳',tri=1200)
    def drum(L,g):
        def f(c):w.lathe((0,0,0),[(0,0),(.14,0),(.155,.02),(.175,.18),(.155,.36),(.14,.38),(0,.38)],L,20,.4,coll=c);[w.lathe((0,0,z),[(.160,0),(.168,.01),(.160,.02)],g,20,.4,coll=c) for z in(.05,.31)]
        return f
    p('dstool',[(2.2,2.1,0),(11.7,6.9,0),(6.6,17.8,0),(2.4,14.9,0),(26.9,12.2-.0,0),(22.4,14.3,0),(15.2,8.2,0)],label='鼓凳',key='dstool',make=M(drum(JD,GO)))
    def pvase(L):return lambda c:w.lathe((0,0,0),[(0,0),(.09,0),(.085,.02),(.13,.16),(.145,.28),(.11,.38),(.055,.44),(.05,.54),(.075,.60),(.062,.60),(.04,.52),(0,.50)],L,24,.5,coll=c)
    p('fvase',[(1.0,10.4,0),(13.2,10.5,0),(7.7,12.6,0),(12.4,12.4,0),(16.9,13.6+1.9,0),(27.4,10.4,0),(19.0,1.2,0)],label='青花大瓶',key='fvase',make=M(lambda c:w.lathe((0,0,0),[(0,0),(.09,0),(.085,.02),(.13,.16),(.145,.28),(.11,.38),(.055,.44),(.05,.54),(.075,.60),(.062,.60),(.04,.52),(0,.50)],LV,24,.9,coll=c)))if 0 else None
    p('rvase',[(1.0,10.4,0),(13.2,10.5,0),(7.7,12.6,0),(12.4,12.4,0),(16.9,15.7,0),(27.4,10.4,0),(19.0,1.2,0)],label='玉瓶',key='rvase',make=M(pvase(JD)))
    p('goldvat',[(2.0,9.6,0),(12.2,8.6,0),(15.3,3.2,0),(15.3,9.0,0),(24.0,12.7,0),(27.2,.9,0)],label='小銅缸',key='goldvat',make=M(lambda c:w.lathe((0,0,0),[(0,0),(.14,0),(.19,.06),(.25,.20),(.265,.32),(.25,.38),(.28,.40),(.28,.43),(.24,.43),(.22,.36),(0,.26)],GO,26,.5,coll=c)))
    p('peony',[(16.4,.8,0),(20.4,.75,0),(24.6,.8,0),(16.6,10.3,0),(20.2,10.3,0),(25.6,10.3,0),(21.4,12.4,0),(26.4,13.9-1.0,0),(23.4,13.9,0),(18.95,14.0,0) if 0 else (22.6,12.6-.2,0)],label='盆栽',key='peony',make=M(Q.tree(1.05,.34,190,4,LF,BK,pot,.9,.10,.7,.42)))
    p('lbox',[(3.2,17.9,10),(10.4,14.9,0),(16.9,17.9,30),(6.9,13.4,0),(1.0,1.9,0)],label='紅漆提盒',key='lbox',make=M(lambda c:[w.box((0,0,.10+i*.13),(.36,.26,.12),RD,.5,bev=.012,coll=c) for i in range(3)]+[w.box((0,0,.45),(.38,.28,.05),CG,.4,bev=.015,coll=c)]+[k.beam((s*.19,0,.02),(s*.19,0,.60),.025,DW,c) for s in(-1,1)]+[k.beam((-.19,0,.60),(.19,0,.60),.03,DW,c)]))
    def gl(c):
        w.lathe((0,0,0),[(0,0),(.16,0),(.17,.03),(.10,.06),(.03,.09),(.03,.20)],DW,14,.4,coll=c);w.lathe((0,0,.18),[(0,0),(.10,0),(.16,.05),(.16,.33),(.10,.38),(0,.38)],LM,6,.4,emit=1.4,coll=c);w.lathe((0,0,.56),[(.17,0),(.22,.01),(.13,.06),(.05,.12),(0,.13)],CG,6,.4,coll=c)
        for i in range(6):a=i*math.tau/6;k.beam((.163*math.cos(a),.163*math.sin(a),.20),(.163*math.cos(a),.163*math.sin(a),.57),.018,DW,c)
    p('glamp',[(5.4,6.5,0),(11.5,1.2,0),(3.1,18.3,0),(17.4,16.3,0) if 0 else (12.0,17.0-.9,0),(19.4,15.3,0),(24.1,16.9,0),(18.6,2.9-.0,0) if 0 else (17.3,4.1,0),(25.6,7.2,0)],label='落地宮燈',key='glamp',make=M(gl))
    if not SMALL:p('wicker_basket_01',[(21.6,14.2,0),(26.9,16.3,0) if 0 else (23.6,16.9,40)],label='竹籃',tri=1200)
    p('wooden_bucket_02',[(18.95,15.4-.9,0),(24.8,1.1,0),(8.5,16.0,0)],label='木桶',tri=1200)
    # ---------- 門框、封門、天空、光 ----------
    for g in Q.gates():
        A,B=g[7:]
        if (A,B)==(1,4):continue
        if g[6]:continue
        Q.case(g,RD,WM,.16,.26)
    for g in Q.gates():                                 # 小場地：關上的門
        if not g[6]:continue
        ax,a0,a1,at,t,h,_,A,B=g;ins=Q.on(A);i=A if Q.on(A) else B;b=HALLS[i]['b'];m=(a0+a1)/2
        if ax=='x':y=b[3] if abs(b[3]-at)<abs(b[1]-at) else b[1];n=(0,-1,0) if y==b[3] else (0,1,0);o,d=((a0,y+n[1]*.03),(1,0,0))
        else:x=b[2] if abs(b[2]-at)<abs(b[0]-at) else b[0];n=(-1,0,0) if x==b[2] else (1,0,0);o,d=((x+n[0]*.03,a0),(0,1,0))
        leaves(o,d,n,a1-a0,max(2,round((a1-a0)/.8)),h,'關上的隔扇門');c=V3(o)+V(d)*(a1-a0)/2
        for u in(-.07,a1-a0+.07):p_=V3(o)+V(d)*u;w.box(p_+Z3*(h+.12)/2,(.16,.14,h+.12) if ax=='x' else (.14,.16,h+.12),RD,1.)
        w.box(c+Z3*(h+.13),(a1-a0+.34,.18,.26) if ax=='x' else (.18,a1-a0+.34,.26),CG,.6)
    Q.sky(1,SKY,(2.8,4.4,2.8,8.05));Q.sky(4,SKY,2.7)
    w.light('AREA',(7,6.0,5.0),150,(1.,.84,.62),3.0,(28,0,0),2.0);w.light('AREA',(7,3.0,5.0),90,(1.,.88,.72),8.0,(0,0,0),3.0);w.light('AREA',(13.8,15.3,3.6),130,(1.,.86,.68),6.0,(0,0,0),5.0);w.light('SUN',(0,0,14),5.2,(1.,.88,.70),.012,(56,0,33));w.sky((.62,.76,1.),1.1)
    p('',[],1.,key='tool',make=w.tool)
    return Q.done((7.,2.2) if SMALL else (7.,2.2),(7,5.0,1.8))
VW=[((24.6,5.5,1.0),(26.6,3.0,1.1)) if 0 else ((7,.7,1.7),(7,9.5,2.2)),((1.2,10.2,1.8),(9.5,1.5,2.0)),((15.6,8.9,1.7),(24,3.5,1.6)),((27.2,1.2,2.4),(15,7.4,2.2)),((8.2,12.4,1.8),(1.6,17.2,.9)),((1.9,17.9,1.6),(8.6,12.6,1.2)),((17.3,12.4,1.8),(10.8,17.6,1.0)),((19.2,12.3,1.6),(26.6,17.6,1.2)),((27.4,16.6,1.7),(19.6,14.4,1.0)),((7,6.2,.4),(7,4.6,6.5)),((22.9,8.9,1.0),(23,14.5,1.)),((4.0,3.6,.35),(8.6,8.6,1.2)),((24.9,4.2,1.0),(26.6,3.0,1.1)),((21.4,16.2,1.5),(27.5,12.4,1.6))]
if __name__=='__main__':main(build,VW,'m8')
