# 地下水宮殿用的圖案：金底馬賽克拱頂、大理石拼板牆、淚滴紋石柱、拼花地板、工坊的馬賽克小畫
from pat3 import *
from pat5 import _bez,_leaf
from pat8 import curl
from pat10 import garl,bird
S_=2
def tess(im,n,z=1024,gold=None,seed=5,grout='#5a4c38'):
    """把一張圖變成 n×n 顆小石子；gold=這個顏色附近的當金箔（亮暗跳動大）"""
    a=np.asarray(im.resize((n,n),Image.BOX),np.float32)/255;y,x=np.mgrid[0:z,0:z]/z*n;ix,iy=np.floor(x).astype(int)%n,np.floor(y).astype(int)%n;r=R0(seed);jx,jy=(r.random((n,n))-.5)*.16,(r.random((n,n))-.5)*.16;u=np.abs(x%1-.5-jx[iy,ix]);v=np.abs(y%1-.5-jy[iy,ix]);e=np.clip((.47-np.maximum(u,v))*8,0,1);t=.86+.28*r.random((n,n))
    if gold is not None:g=np.clip(1-np.abs(a-C(gold)).sum(-1)*3,0,1);t=t*(1-g)+(.62+.72*r.random((n,n)))*g
    c=a[iy,ix]*t[iy,ix][...,None];c=c*e[...,None]+C(grout)*(1-e)[...,None];return im8(np.clip(c*(1+.10*fbm(z,5,3,6))[...,None],0,1)),nor(blur(e.astype(np.float32),.7)+r.random((n,n))[iy,ix]*.35,2.2)
def star(d,x,y,r,c,n=8,q=.45,a0=0):d.polygon([(x+r*(1 if i%2==0 else q)*math.cos(a0+i*math.pi/n),y+r*(1 if i%2==0 else q)*math.sin(a0+i*math.pi/n)) for i in range(2*n)],fill=c)
GOLD='#d9a52e'
def goldmos(z=1024):
    """金底：藍、白、綠的星星寬邊，中間卷草圓章（四邊接得起來）"""
    Z=z*S_;im=Image.new('RGB',(Z,Z),GOLD);d=ImageDraw.Draw(im);B='#27406e';W='#efe6cc';R='#8f2f2a';G='#3f6b4a'
    for ax in(0,1):
        bx=lambda a,b,c,e,f:d.rectangle([a*Z,b*Z,c*Z,e*Z] if ax==0 else [b*Z,a*Z,e*Z,c*Z],fill=f)
        for o in(0,1):bx(0,o-.085,1,o+.085,B);bx(0,o-.075,1,o+.075,W);bx(0,o-.068,1,o+.068,B)
        for i in range(8):
            for o in(0,1):p=((i+.5)*Z/8,o*Z) if ax==0 else (o*Z,(i+.5)*Z/8);star(d,*p,Z*.052,W);star(d,*p,Z*.040,(G,R)[i%2]);star(d,*p,Z*.018,GOLD)
    for a in(0,1):
        for b in(0,1):star(d,a*Z,b*Z,Z*.075,W);star(d,a*Z,b*Z,Z*.060,R);star(d,a*Z,b*Z,Z*.030,GOLD)
    for r,c in((.245,B),(.232,W),(.222,GOLD),(.165,R),(.155,W),(.147,B)):d.ellipse([Z*(.5-r),Z*(.5-r),Z*(.5+r),Z*(.5+r)],fill=c)
    for i in range(16):a=i*math.tau/16;x,y=Z*(.5+.194*math.cos(a)),Z*(.5+.194*math.sin(a));star(d,x,y,Z*.024,(G,B)[i%2]);d.ellipse([x-8,y-8,x+8,y+8],fill=W)
    star(d,Z/2,Z/2,Z*.13,W);star(d,Z/2,Z/2,Z*.11,G);star(d,Z/2,Z/2,Z*.06,GOLD)
    for sx in(-1,1):
        for sy in(-1,1):
            P=[(Z*(.5+sx*x),Z*(.5+sy*y)) for x,y in _bez([(.40,.40),(.30,.40),(.33,.28),(.24,.27)],26)];garl(d,P,G,'#5f8f55',Z*.030);[curl(d,Z*(.5+sx*x),Z*(.5+sy*y),Z*.036,sx*sy,B,13,1.5) for x,y in((.33,.20),(.20,.33))]
            x,y=Z*(.5+sx*.36),Z*(.5+sy*.36);d.ellipse([x-26,y-26,x+26,y+26],fill=R)
    return tess(im,150,z,GOLD)
def revet(z=1024):
    """大理石拼板牆：對開石紋板、細框、中間紫斑岩圓片（整張＝2.4 公尺寬、2.4 高）"""
    Z=z;a=np.zeros((Z,Z,3),np.float32)+C('#d9d0be');h=np.zeros((Z,Z),np.float32);y,x=np.mgrid[0:Z,0:Z]/Z
    def slab(x0,y0,x1,y1,base,vein,seed,mir=True):
        m=(x>=x0)&(x<x1)&(y>=y0)&(y<y1);c=(x0+x1)/2;u=np.abs(x-c) if mir else x;f=fbm(Z,6,3,seed);ix=np.clip((u*Z*1.0+40).astype(int),0,Z-1);iy=np.clip((y*Z).astype(int),0,Z-1);g=f[iy,ix];w=np.abs(np.sin((g*3.2+y*9+u*5)*3.1))**3;t=np.clip(w,0,1)[...,None];q=C(base)*(1-t*.75)+C(vein)*t*.75;q=q*(1+.12*g)[...,None];a[m]=q[m];h[m]=1
    k=.012
    slab(k,.02,.31-k,.60,'#6f8f7c','#c9d6c4',3);slab(.31+k,.02,.69-k,.60,'#d8cbb8','#8a6f6a',5);slab(.69+k,.02,1-k,.60,'#6f8f7c','#c9d6c4',7)
    slab(k,.62,.5-k,.76,'#7c3f46','#c8a29a',9);slab(.5+k,.62,1-k,.76,'#7c3f46','#c8a29a',10);slab(k,.78,1-k,.985,'#b9b4a8','#6e6c68',11)
    r=np.hypot(x-.5,(y-.30));f=fbm(Z,7,30,8)
    for q,c in((.135,'#e9e0cc'),(.120,'#5c2430'),(.050,'#e9e0cc'),(.040,'#3f6a58')):m=r<q;a[m]=(C(c)*(1+.12*f)[...,None])[m]
    h=blur(h,1.5)-blur((np.abs(r-.128)<.006).astype(np.float32),1.);return im8(a*(1+.05*fbm(Z,5,3,2))[...,None]),nor(h,3)
def tear(z=512):
    """淚滴石柱：像孔雀羽毛眼睛的浮雕"""
    y,x=np.mgrid[0:z,0:z]/z;h=np.zeros((z,z),np.float32);n=6
    for o in(0,.5):
        u=(x*n+o)%1-.5;v=(y*n*.8+o)%1 if False else (y*4+o)%1;w=.44*np.sqrt(np.clip(v,0,1))*np.clip((1-v)*6,0,1)**.5;b=np.clip((w-np.abs(u))*9,0,1);e=np.exp(-((np.hypot(u*1.3,(v-.66)*.9)-.16)/.045)**2);p=np.exp(-(np.hypot(u*1.3,(v-.66)*.9)/.07)**2);h=np.maximum(h,b*(.55+.45*e+.5*p))
    f=fbm(z,6,5,4);return im8(C('#9c9a80')*((.50+.50*h)*(1+.16*f))[...,None]),nor(blur(h,1.2)*1.6+f*.2,5)
def opus(z=1024):
    """拼花大理石地板：大圓套小圓、方格"""
    Z=z*S_;im=Image.new('RGB',(Z,Z),'#d8d0be');d=ImageDraw.Draw(im);G='#5d7f6c';P='#7a3a42';K='#3a3836';W='#ece4d2';Y='#c8a260'
    d.rectangle([0,0,Z,Z],fill=G);d.rectangle([Z*.015,Z*.015,Z*.985,Z*.985],fill=W);d.rectangle([Z*.05,Z*.05,Z*.95,Z*.95],fill='#b8b2a2')
    for r,c in((.44,K),(.43,W),(.40,G),(.30,W),(.29,P),(.20,W),(.19,Y),(.11,K),(.10,G)):d.ellipse([Z*(.5-r),Z*(.5-r),Z*(.5+r),Z*(.5+r)],fill=c)
    for i in range(24):a=i*math.tau/24;x,y=Z*(.5+.35*math.cos(a)),Z*(.5+.35*math.sin(a));q=Z*.034;d.polygon([(x+q*math.cos(a+k*math.pi/2),y+q*math.sin(a+k*math.pi/2)) for k in range(4)],fill=(W,Y)[i%2])
    for i in range(16):a=i*math.tau/16;x,y=Z*(.5+.245*math.cos(a)),Z*(.5+.245*math.sin(a));q=Z*.028;d.ellipse([x-q,y-q,x+q,y+q],fill=(W,G)[i%2])
    star(d,Z/2,Z/2,Z*.095,W)
    for a in(.115,.885):
        for b in(.115,.885):[d.ellipse([Z*a-r,Z*b-r,Z*a+r,Z*b+r],fill=c) for r,c in((Z*.055,W),(Z*.047,P),(Z*.022,Y))]
    a=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;f=fbm(z,7,3,4);g=np.abs(np.sin(f*9+fbm(z,6,6,9)*4))**8;return im8(a*(1+.13*f)[...,None]*(1-g[...,None]*.18)),nor(f*.1,1.)
def panels(z=1024):
    """四張馬賽克小畫 2x2：孔雀、帆船、生命樹、海豚"""
    q=z//2*S_;im=Image.new('RGB',(z*S_,z*S_));B='#27507a';W='#efe6cc';R='#a03a2c';G='#4a7a4c'
    for i in range(4):
        t=Image.new('RGB',(q,q),(GOLD,'#7fb0bc',GOLD,'#4f93a4')[i]);d=ImageDraw.Draw(t);F=lambda pts,c:d.polygon([(a*q,b*q) for a,b in pts],fill=c);E=lambda x,y,a,b,c:d.ellipse([(x-a)*q,(y-b)*q,(x+a)*q,(y+b)*q],fill=c)
        if i==0:
            for k in range(13):
                a=-2.95+k*.225;x,y=.46+.33*math.cos(a),.60+.36*math.sin(a);d.line([(q*.46,q*.62),(q*x,q*y)],fill=G,width=int(q*.03));E(x,y,.050,.050,G);E(x,y,.034,.034,B);E(x,y,.016,.016,W)
            E(.46,.66,.10,.13,B);F([(.41,.60),(.42,.36),(.49,.36),(.51,.60)],B);E(.455,.34,.052,.048,B);F([(.50,.33),(.56,.355),(.49,.365)],R);E(.47,.33,.011,.011,W);[(d.line([(q*.45,q*.30),(q*x,q*.23)],fill=B,width=6),E(x,.23,.012,.012,W)) for x in(.42,.455,.49)];[d.line([(q*x,q*.77),(q*x,q*.87)],fill=R,width=12) for x in(.43,.49)]
        if i==1:
            d.rectangle([0,q*.66,q,q],fill=B);[d.arc([q*(.02+.12*k+.06*(j%2)),q*(.70+.08*j),q*(.14+.12*k+.06*(j%2)),q*(.76+.08*j)],180,360,fill=W,width=9) for k in range(8) for j in range(3)]
            F([(.16,.60),(.84,.60),(.76,.74),(.26,.74)],'#8a5228');F([(.16,.60),(.12,.50),(.20,.52),(.22,.60)],'#8a5228');d.line([(q*.17,q*.625),(q*.83,q*.625)],fill=GOLD,width=12);d.line([(q*.5,q*.60),(q*.5,q*.14)],fill='#5a3418',width=16);F([(.28,.20),(.74,.20),(.80,.52),(.24,.52)],W);[F([(.28+.105*k,.20),(.333+.105*k,.20),(.323+.13*k,.52),(.26+.13*k,.52)],R) for k in(0,2,4) if k<4];F([(.5,.14),(.60,.11),(.5,.08)],R)
            for k in range(5):d.line([(q*(.32+.09*k),q*.66),(q*(.26+.09*k),q*.84)],fill='#d8b070',width=10)
        if i==2:
            F([(.47,.86),(.485,.40),(.515,.40),(.53,.86)],'#7a4a24')
            for k,(x,y) in enumerate(((.5,.24),(.33,.34),(.67,.34),(.24,.50),(.76,.50),(.40,.48),(.60,.48))):
                d.line([(q*.5,q*.60),(q*x,q*y)],fill='#7a4a24',width=14)
                for j in range(9):_leaf(d,q*x,q*y,j*.7,q*.095,q*.026,(G,'#6f9a58')[j%2])
                E(x,y+.03,.024,.024,R)
            bird(d,q*.24,q*.80,q*.055,B,1);bird(d,q*.76,q*.80,q*.055,B,-1);d.rectangle([q*.05,q*.865,q*.95,q*.885],fill=G)
        if i==3:
            for y0,s in((.34,1),(.68,-1)):
                f=lambda x,y:(.5+s*(x-.5),y0+y);F([f(.20,.02),f(.30,-.10),f(.50,-.16),f(.70,-.10),f(.80,.02),f(.90,-.04),f(.89,.10),f(.76,.07),f(.62,.02),f(.46,.02),f(.32,.07),f(.17,.075)],B);F([f(.46,-.15),f(.54,-.24),f(.58,-.13)],B);F([f(.32,.06),f(.46,.015),f(.62,.02),f(.46,.055)],W);x,y=f(.32,-.02);E(x,y,.015,.015,W)
            for k in range(9):E(.09+.10*k,.52+.02*math.sin(k*2),.017,.017,W)
        for w,c in((.0,B),(.022,W),(.036,R),(.05,None)):
            if c:d.rectangle([q*w,q*w,q*(1-w),q*(1-w)],outline=c,width=int(q*.024))
        im.paste(t,(i%2*q,i//2*q))
    return tess(im,168,z,GOLD,8)
def band(z=512):
    """深色大理石上白色卷草的橫飾帶"""
    Z=z*S_;im=Image.new('RGB',(Z,Z),'#2c3440');d=ImageDraw.Draw(im);W='#e2d9c4';R='#a5543c'
    for y0 in(0,.5):
        for y in(.02,.45):d.rectangle([0,Z*(y0+y),Z,Z*(y0+y+.03)],fill=W)
        for i in range(4):
            x=Z*(i+.5)/4;s=1 if i%2 else -1;curl(d,x,Z*(y0+.25),Z*.085,s,W,13,2.);d.ellipse([x-14,Z*(y0+.25)-14,x+14,Z*(y0+.25)+14],fill=R);_leaf(d,x+Z*.10,Z*(y0+.25+s*.09),s*.9,Z*.075,Z*.02,W);_leaf(d,x-Z*.10,Z*(y0+.25-s*.09),math.pi+s*.9,Z*.075,Z*.02,R)
    a=im.resize((z,z),Image.LANCZOS);g=np.asarray(a.convert('L'),np.float32)/255;return im8(np.asarray(a,np.float32)/255*(1+.12*fbm(z,6,4,3))[...,None]),nor(blur(g,.8),2.5)
if __name__=='__main__':
    A=[goldmos()[0],revet()[0],tear()[0],opus()[0],panels()[0],band()[0]];o=Image.new('RGB',(3*640,2*640))
    for i,a in enumerate(A):o.paste(a.resize((634,634),Image.LANCZOS),(i%3*640,i//3*640))
    o.save('p8.jpg',quality=90)
