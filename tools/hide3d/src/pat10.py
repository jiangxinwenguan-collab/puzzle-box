# 龐貝用的圖案：壁畫牆、紅廳人物、神龕畫、馬賽克、浴場灰泥拱頂、石板街、維蘇威火山的天空（照實景的配色與做法自己畫的）
import os
from pat3 import *
from pat5 import _bez,_leaf
from pat8 import curl
S_=2
def aged(im,seed,k=.5,plaster='#cbbd9f',amt=.10):
    """灰泥舊舊的：斑駁、小裂紋"""
    a=np.asarray(im,np.float32)/255;z=a.shape[0];f=fbm(z,7,4,seed);g=fbm(z,6,9,seed+3);m=np.clip((g*.7+f*.5-(.62-amt))*7,0,1)*k;c=a*(1+.13*f+.05*g)[...,None];c=c*(1-m[...,None])+C(plaster)*(1+.1*f)[...,None]*m[...,None];return im8(c),nor(f*.5-blur(m.astype(np.float32),1.)*1.6+g*.3,2.4)
def garl(d,P,c1,c2,r):
    P=[tuple(p) for p in P];d.line(P,fill=c1,width=max(2,int(r*.25)))
    for i in range(1,len(P)-1):a=math.atan2(P[i+1][1]-P[i-1][1],P[i+1][0]-P[i-1][0]);[_leaf(d,*P[i],a+s*.8,r,r*.28,(c1,c2)[i%2]) for s in(-1,1)]
def bird(d,x,y,s,c,k=1):
    d.ellipse([x-s,y-s*.5,x+s,y+s*.5],fill=c);d.ellipse([x+k*s*.6-s*.35,y-s*.95,x+k*s*.6+s*.35,y-s*.25],fill=c);d.polygon([(x+k*s*.9,y-s*.7),(x+k*s*1.35,y-s*.55),(x+k*s*.9,y-s*.45)],fill='#d8a030');d.polygon([(x-k*s*.7,y-s*.2),(x-k*s*1.9,y+s*.2),(x-k*s*.7,y+s*.3)],fill=c);d.line([(x,y+s*.4),(x,y+s)],fill='#6a4a20',width=max(2,int(s*.12)))
def wall(main='#a5281c',side='#d09a2c',z=1024,seed=2):
    """一面壁畫牆（整張＝3 公尺高、4 公尺寬）：黑腰牆、兩大片紅、黃直欄、上層建築畫"""
    Z=z*S_;im=Image.new('RGB',(Z,Z),main);d=ImageDraw.Draw(im);W='#efe3c4';K='#1f1a1a';G='#c79a3c'
    d.rectangle([0,Z*.72,Z,Z],fill=K);d.rectangle([0,Z*.715,Z,Z*.728],fill=W);d.rectangle([0,Z*.965,Z,Z],fill='#5c1c18')
    for i in range(4):x=Z*(i+.5)/4;d.rectangle([x-Z*.095,Z*.755,x+Z*.095,Z*.94],outline=G,width=6);garl(d,_bez([(x-Z*.08,Z*.91),(x-Z*.02,Z*.76),(x+Z*.02,Z*.76),(x+Z*.08,Z*.91)],18),'#5f7f3c','#89a254',Z*.016);bird(d,x,Z*.885,Z*.014,('#e6dcc0','#7fa0b0')[i%2],1 if i%2 else -1)
    d.rectangle([0,0,Z,Z*.21],fill='#e6dabb');d.rectangle([0,Z*.205,Z,Z*.22],fill=side);d.rectangle([0,Z*.0,Z,Z*.02],fill=main)
    for i in range(4):
        x=Z*(i+.5)/4;d.polygon([(x-Z*.10,Z*.09),(x,Z*.035),(x+Z*.10,Z*.09)],outline=main,fill='#dfc690');d.rectangle([x-Z*.10,Z*.09,x+Z*.10,Z*.102],fill=side)
        for s in(-1,-.33,.33,1):d.rectangle([x+s*Z*.088-7,Z*.102,x+s*Z*.088+7,Z*.205],fill='#b8803a')
        d.ellipse([x-Z*.02,Z*.13,x+Z*.02,Z*.17],fill='#4a8080');garl(d,_bez([(x-Z*.085,Z*.112),(x-Z*.04,Z*.15),(x+Z*.04,Z*.15),(x+Z*.085,Z*.112)],14),'#5f7f3c','#89a254',Z*.011)
    for i in range(3):
        x=Z*i/2;w=Z*.055;d.rectangle([x-w,Z*.22,x+w,Z*.715],fill=side);d.rectangle([x-w,Z*.22,x-w+7,Z*.715],fill=W);d.rectangle([x+w-7,Z*.22,x+w,Z*.715],fill=W);d.line([(x,Z*.24),(x,Z*.70)],fill='#7a4a18',width=9)
        for j in range(9):
            y=Z*(.27+.05*j)
            for s in(-1,1):curl(d,x+s*w*.45,y,w*.28,s,'#7a4a18',6,1.2)
            _leaf(d,x,y+Z*.01,-1.57,Z*.03,Z*.009,'#7a2a18')
    for i in range(2):
        x=Z*(i+.5)/2;a,b,t,u=x-Z*.165,x+Z*.165,Z*.25,Z*.69;d.rectangle([a,t,b,u],outline=W,width=6)
        for g in range(23):
            for q in(t,u):d.arc([a+(b-a)*g/23,q-9,a+(b-a)*(g+1)/23,q+9],0 if q==t else 180,180 if q==t else 360,fill=W,width=5)
        for s in(-1,1):garl(d,_bez([(x+s*Z*.15,Z*.27),(x+s*Z*.12,Z*.34),(x+s*Z*.04,Z*.33),(x,Z*.28)],16),'#7f9a4c','#c8b04a',Z*.012)
        q,t0,t1=((.066,.385,.60) if i==0 else (.062,.375,.63));t_=met(*((250945,(.10,.22,.88,.93)) if i==0 else (247011,(.20,.115,.855,.93))),(int(Z*q*2),int(Z*(t1-t0))),1.7 if i==0 else 1.12);im.paste(t_,(int(x-Z*q),int(Z*t0)));d.rectangle([x-Z*q,Z*t0,x+Z*q,Z*t1],outline=G,width=12);d.rectangle([x-Z*q-12,Z*t0-12,x+Z*q+12,Z*t1+12],outline='#3a1a14',width=8)
    a,n=aged(im.resize((z,z),Image.LANCZOS),seed,.55,amt=.06);return a,n
def person(d,x,y,h,c1,c2,k=1,prop=None,skin='#d8a678'):
    """披長袍的人（腳底 y、身高 h、面向 k）"""
    r=h*.066;hx=x+k*h*.02;L=lambda P,c,w:d.line([(x+a*h*k,y-b*h) for a,b in P],fill=c,width=int(w*h),joint='curve');Pg=lambda P,c:d.polygon([(x+a*h*k,y-b*h) for a,b in P],fill=c);dk=lambda c,q=.72:tuple(int(v*q*255) for v in C(c))
    L([(-.05,.03),(-.06,.0),(.0,.0)],skin,.035);L([(.09,.03),(.09,.0),(.15,.0)],skin,.035)
    Pg([(-.13,.02),(-.12,.30),(-.10,.55),(-.12,.80),(.0,.84),(.10,.80),(.09,.56),(.12,.34),(.17,.02)],c1)
    for i in range(7):u=-.10+.04*i;L([(u*1.1,.04),(u*.95+.01,.30),(u*.6,.55)],dk(c1),.010)
    Pg([(-.13,.82),(.02,.84),(.11,.62),(.15,.30),(.06,.24),(-.02,.44),(-.10,.56)],c2)
    for i in range(5):u=i*.045;L([(-.09+u,.78),(-.02+u*.9,.58-.03*i),(.04+u*.5,.30)],dk(c2),.010)
    L([(.06,.78),(.17,.66),(.27,.72)],skin,.042);L([(-.10,.78),(-.14,.62),(-.03,.54)],skin,.042);L([(.0,.83),(.01,.88)],skin,.05)
    d.ellipse([hx-r,y-h*.93-r*1.15,hx+r,y-h*.93+r*1.15],fill=skin);d.pieslice([hx-r*1.2,y-h*.955-r*1.15,hx+r*1.15,y-h*.955+r*1.1],180,360,fill='#4a2c1a');d.ellipse([hx-k*r*1.5-r*.5,y-h*.95-r*.5,hx-k*r*1.5+r*.5,y-h*.95+r*.5],fill='#4a2c1a')
    e=hx+k*r*.5;d.ellipse([e-r*.13,y-h*.93-r*.13,e+r*.13,y-h*.93+r*.13],fill='#20140c');d.line([(e+k*r*.30,y-h*.92),(e+k*r*.42,y-h*.90),(e+k*r*.2,y-h*.895)],fill='#8a5030',width=max(1,int(r*.14)))
    so=lambda q:[min(q[0],q[2]),min(q[1],q[3]),max(q[0],q[2]),max(q[1],q[3])];E_=lambda q,**o:d.ellipse(so(q),**o);A_=lambda q,*a,**o:d.arc(so(q),*a,**o)
    if prop=='dish':E_([x+k*h*.22,y-h*.78,x+k*h*.40,y-h*.73],fill='#d8b050');[E_([x+k*h*(.27+.03*i)-h*.018,y-h*.80,x+k*h*(.27+.03*i)+h*.018,y-h*.765],fill='#8a2a3a') for i in range(3)]
    if prop=='lyre':A_([x+k*h*.27-h*.09,y-h*.90,x+k*h*.27+h*.09,y-h*.62],20,160,fill='#e0b860',width=int(h*.02));[d.line([(x+k*h*.27+(i-1)*h*.035,y-h*.88),(x+k*h*.27+(i-1)*h*.03,y-h*.66)],fill='#f0dca0',width=3) for i in range(3)];d.line([(x+k*h*.27-h*.08,y-h*.88),(x+k*h*.27+h*.08,y-h*.88)],fill='#e0b860',width=int(h*.018))
    if prop=='torch':L([(.27,.60),(.27,.95)],'#8a5a28',.022);_leaf(d,x+k*.27*h,y-.94*h,-1.57,h*.12,h*.03,'#f0b040')
    if prop=='scroll':L([(.22,.76),(.34,.68)],'#efe2c0',.05)
    if prop=='jug':E_([x+k*h*.29-h*.05,y-h*.76,x+k*h*.29+h*.05,y-h*.63],fill='#c8a050');L([(.29,.76),(.29,.81)],'#c8a050',.03)
MET=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/assets/met/'
def met(n,box,size,gain=1.12):
    """大都會博物館公版（CC0）的羅馬壁畫：裁切、縮放、稍微提亮"""
    Image.MAX_IMAGE_PIXELS=None;im=Image.open(MET+f'{n}.jpg').convert('RGB');W,H=im.size;im=im.crop([int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)]).resize(size,Image.LANCZOS);return im8(np.clip(np.asarray(im,np.float32)/255*gain,0,1))
def figures(z=1024):
    """紅廳：真的羅馬壁畫（彈琴的女子、持盾的女子、紅格建築畫），中間隔直柱，下面黑腰牆；整張＝寬 4.4、高 3"""
    Z=z*S_;im=Image.new('RGB',(Z,Z),'#7c1f1c');d=ImageDraw.Draw(im);W='#e8dab4';y0,y1=int(Z*.115),int(Z*.695);h=y1-y0;x=0
    cw=int(Z*.042);col=met(247014,(.580,.06,.690,.80),(cw,h+8))
    for n,box,wd in((247009,(.04,.10,.935,.925),.402),(247011,(.20,.115,.855,.93),.232),(247016,(.115,.06,.735,.70),.240)):
        im.paste(col,(int(x),y0-4));x+=cw;w=int(Z*wd);im.paste(met(n,box,(w,h)),(int(x),y0));x+=w
    d=ImageDraw.Draw(im);d.rectangle([0,y1,Z,Z],fill='#241d1b')
    for i in range(7):x=Z*i/6;d.rectangle([x-Z*.075,Z*.77,x+Z*.075,Z*.93],fill=('#4c5a3a','#6a261e')[i%2],outline=W,width=5)
    for y,q,c in((.70,.022,'#4f6f5a'),(.695,.006,W),(.725,.006,W),(.955,.045,'#5c1a16')):d.rectangle([0,Z*y,Z,Z*(y+q)],fill=c)
    d.rectangle([0,0,Z,Z*.10],fill='#2f3a3a');d.rectangle([0,Z*.10,Z,Z*.115],fill=W)
    for i in range(12):
        x=Z*(i+.5)/12;curl(d,x,Z*.05,Z*.025,1 if i%2 else -1,'#c79a3c',8,1.6);d.line([(x-Z*.04,Z*.075),(x+Z*.04,Z*.075)],fill='#c79a3c',width=6)
    return aged(im.resize((z,z),Image.LANCZOS),12,.35,amt=.02)
def shrine(z=1024):
    """神龕畫：山牆、供桌兩邊的人、下面兩條蛇"""
    Z=z*S_;im=Image.new('RGB',(Z,Z),'#8f2a1e');d=ImageDraw.Draw(im);W='#e8dab4';d.rectangle([Z*.10,Z*.22,Z*.90,Z*.66],fill='#dccda6',outline='#7a4a28',width=18);d.polygon([(Z*.04,Z*.22),(Z*.5,Z*.03),(Z*.96,Z*.22)],fill='#8aa09a',outline='#d9b87a');d.line([(Z*.04,Z*.22),(Z*.5,Z*.03),(Z*.96,Z*.22),(Z*.04,Z*.22)],fill='#c8a878',width=26,joint='curve')
    for g in range(9):_leaf(d,Z*.5,Z*.15,g*.7,Z*.055,Z*.014,'#b0482c')
    for x,a,b,p,k in((.20,'#b04a34','#e8d8b0','jug',1),(.36,'#5a7a6a','#d8b060','torch',1),(.66,'#e8dcc0','#8a3a4a','dish',-1),(.81,'#c89a48','#4a6a80','jug',-1)):person(d,Z*x,Z*.645,Z*.36,a,b,k,p)
    d.rectangle([Z*.47,Z*.50,Z*.55,Z*.64],fill='#b8a078',outline='#7a5a38',width=8);d.ellipse([Z*.455,Z*.48,Z*.565,Z*.52],fill='#c8b088');_leaf(d,Z*.51,Z*.495,-1.57,Z*.07,Z*.018,'#e88a30')
    a=np.asarray(im,np.float32)/255;sh=np.asarray(im.filter(ImageFilter.GaussianBlur(26)).convert('L'),np.float32)/255;im=im8(np.clip(a*(1+.55*(np.asarray(im.convert('L'),np.float32)/255-sh))[...,None],0,1)).filter(ImageFilter.GaussianBlur(1.6));d=ImageDraw.Draw(im)
    for s in(-1,1):
        t=np.linspace(0,1,90);P=[(Z*(.5+s*(.08+.36*u)),Z*(.82+.055*math.sin(u*15)*(1-.2*u))) for u in t]
        for i,(x,y) in enumerate(P):r=Z*.020*(1-.75*t[i]) if i>6 else Z*.022;d.ellipse([x-r,y-r,x+r,y+r],fill=('#c89a3c','#7a5a28')[i//4%2])
        x,y=P[0];d.ellipse([x-Z*.028,y-Z*.02,x+Z*.028,y+Z*.02],fill='#c89a3c');d.ellipse([x-s*Z*.01-6,y-10,x-s*Z*.01+6,y+2],fill='#201810')
        for i in range(9):_leaf(d,Z*(.5+s*(.06+.045*i)),Z*.945,-1.57+(i%3-1)*.5,Z*.05,Z*.012,'#6f8a4a')
    return aged(im.resize((z,z),Image.LANCZOS),22,.75,amt=.20)
def mosaic(kind,z=1024,n=118):
    """小石子馬賽克。kind：geo 幾何黑白（可重複）、sea 海中生物、dog 門口的看門狗"""
    q=n*4;im=Image.new('RGB',(q,q),'#e6ddc8');d=ImageDraw.Draw(im);K='#2a2826';R='#a04a34';B='#5a7a86';Y='#c8a050'
    if kind=='geo':
        for i in range(4):
            for j in range(4):
                x,y,s=(i+.5)*q/4,(j+.5)*q/4,q/8
                if (i+j)%2:d.polygon([(x-s,y),(x,y-s),(x+s,y),(x,y+s)],fill=K);d.polygon([(x-s*.55,y),(x,y-s*.55),(x+s*.55,y),(x,y+s*.55)],fill='#e6ddc8');d.ellipse([x-s*.22,y-s*.22,x+s*.22,y+s*.22],fill=R)
                else:[_leaf(d,x,y,a*math.pi/2+math.pi/4,s*1.25,s*.32,K) for a in range(4)];d.ellipse([x-s*.16,y-s*.16,x+s*.16,y+s*.16],fill=Y)
    else:
        for a,c in((.0,K),(.03,'#e6ddc8'),(.05,K),(.13,'#e6ddc8'),(.145,K),(.155,'#e6ddc8' if kind=='dog' else '#3a5a68')):d.rectangle([q*a,q*a,q*(1-a),q*(1-a)],fill=c)
        for i in range(12):
            for t in range(4):
                x,y=[(.065+.0725*i+.03,.09),(.91,.065+.0725*i+.03),(.965-.0725*i-.06,.91),(.09,.965-.0725*i-.06)][t];d.polygon([(q*x,q*(y-.028)),(q*(x+.028),q*y),(q*x,q*(y+.028)),(q*(x-.028),q*y)],fill='#e6ddc8')
        if kind=='sea':
            def fish(x,y,s,a,c,c2):
                ca,sa=math.cos(a),math.sin(a);f=lambda u,v:(q*(x+(u*ca-v*sa)*s),q*(y+(u*sa+v*ca)*s));d.polygon([f(*p) for p in((1,0),(.6,-.32),(0,-.42),(-.6,-.2),(-1,-.42),(-.85,0),(-1,.42),(-.6,.2),(0,.42),(.6,.32))],fill=c);d.line([f(.9,.03),f(0,.12),(f(-.6,.03))],fill=c2,width=5);d.polygon([f(.2,-.40),f(-.2,-.66),f(-.3,-.34)],fill=c2);p=f(.66,-.08);d.ellipse([p[0]-4,p[1]-4,p[0]+4,p[1]+4],fill='#f4eedc')
            for x,y,s,a,c,c2 in((.27,.28,.085,.3,'#d0906a',K),(.74,.26,.10,2.8,'#c8b27a',R),(.25,.72,.10,-.5,'#9fb0a8',K),(.75,.75,.085,3.6,'#d8a898',R),(.5,.82,.07,.1,'#c8b27a',B)):fish(x,y,s,a,c,c2)
            d.ellipse([q*.42,q*.36,q*.58,q*.54],fill=R)
            for i in range(8):
                P=_bez([(q*(.44+.017*i),q*.52),(q*(.40+.03*i),q*.64),(q*(.22+.08*i),q*.60),(q*(.30+.058*i),q*(.70 if i%2 else .67))],24);d.line([tuple(p) for p in P],fill=R,width=11,joint='curve');[d.ellipse([p[0]-2,p[1]-2,p[0]+2,p[1]+2],fill='#f0d8c0') for p in P[4::3]]
            for x in(.47,.53):d.ellipse([q*x-8,q*.45-8,q*x+8,q*.45+8],fill='#f4eedc');d.ellipse([q*x-3,q*.45-3,q*x+4,q*.45+4],fill=K)
        else:
            P=lambda pts,c:d.polygon([(q*a,q*b) for a,b in pts],fill=c);P([(.24,.50),(.30,.44),(.58,.44),(.66,.38),(.72,.42),(.68,.56),(.62,.60),(.36,.60),(.26,.58)],K);P([(.64,.42),(.66,.30),(.71,.24),(.74,.30),(.84,.36),(.83,.41),(.75,.43),(.70,.48)],K);P([(.665,.31),(.665,.22),(.71,.27)],K)
            for a in([(.30,.56),(.25,.68),(.29,.78),(.33,.78),(.30,.68),(.37,.58)],[(.40,.58),(.36,.70),(.40,.78),(.44,.78),(.41,.69),(.48,.59)],[(.58,.58),(.63,.69),(.60,.78),(.64,.78),(.68,.68),(.66,.55)],[(.65,.55),(.74,.64),(.80,.62),(.82,.65),(.73,.70),(.62,.60)]):P(a,K)
            B_=_bez([(q*.26,q*.50),(q*.16,q*.48),(q*.18,q*.34),(q*.26,q*.30)],20);d.line([tuple(p) for p in B_],fill=K,width=12);d.line([(q*.63,q*.45),(q*.71,q*.49)],fill=R,width=13);d.ellipse([q*.735,q*.315,q*.755,q*.335],fill='#e6ddc8');d.line([(q*.79,q*.395),(q*.83,q*.385)],fill=R,width=5);B_=_bez([(q*.67,q*.48),(q*.60,q*.72),(q*.50,q*.66),(q*.34,q*.86)],24);d.line([tuple(p) for p in B_],fill=R,width=6)
    a=np.asarray(im.resize((n,n),Image.BOX),np.float32)/255;y,x=np.mgrid[0:z,0:z]/z*n;ix,iy=np.floor(x).astype(int),np.floor(y).astype(int);r=R0(5);jx,jy=(r.random((n,n))-.5)*.16,(r.random((n,n))-.5)*.16;u=np.abs(x-ix-.5-jx[iy,ix]);v=np.abs(y-iy-.5-jy[iy,ix]);e=np.clip((.46-np.maximum(u,v))*7,0,1);t=.84+.32*r.random((n,n));c=a[iy,ix]*t[iy,ix][...,None];c=c*e[...,None]+C('#8a7f6c')*(1-e)[...,None];return im8(c*(1+.08*fbm(z,5,3,6))[...,None]),nor(blur(e,.7)*1.1+(r.random((n,n))[iy,ix])*.15,2.2)
def cells(n,cols,gap,seed,z=1024,flat=.5):
    """不規則石塊（四邊接得起來）"""
    r=R0(seed);y,x=np.mgrid[0:z,0:z]/z*n;P=np.stack(np.meshgrid(np.arange(n),np.arange(n)),-1)+.12+.76*r.random((n,n,2));gx,gy=np.floor(x).astype(int),np.floor(y).astype(int);b=np.full((z,z),99.);b2=b.copy();ID=np.zeros((z,z,2),int)
    for i in range(-2,3):
        for j in range(-2,3):
            cx,cy=(gx+i)%n,(gy+j)%n;p=P[cy,cx];d=np.hypot(p[...,0]+(gx+i-cx)-x,p[...,1]+(gy+j-cy)-y);m=d<b;b2=np.where(m,b,np.minimum(b2,d));ID[m]=np.stack([cx,cy],-1)[m];b=np.minimum(b,d)
    e=np.clip((b2-b)/gap,0,1);h=e**.5*(1-flat)+np.clip(e*2.4,0,1)*flat;t=r.random((n,n))[ID[...,1],ID[...,0]];k=(r.random((n,n))*len(cols)).astype(int)[ID[...,1],ID[...,0]];c=np.array([C(q) for q in cols])[k];f=fbm(z,7,4,seed+1);g=fbm(z,5,26,seed+2);c=c*((.80+.36*t)*(1+.12*f+.10*g))[...,None]*(.38+.62*np.clip(e*2.2,0,1))[...,None];return im8(c),nor((h*2.2+f*.2+g*.12).astype(np.float32),4)
def street(z=1024):return cells(7,['#6f706d','#7c7a74','#646766','#85817a'],.16,31,z)
def rubble(z=1024):return cells(12,['#a08c6e','#b39a78','#8a7862','#c0aa88','#97705a'],.22,37,z,.3)
def stucco(z=1024):
    """浴場拱頂：圓、八角星、扭繩格，褪色的藍、紅、米白灰泥浮雕"""
    y,x=np.mgrid[0:z,0:z]/z;n=2;H=np.zeros((z,z),np.float32);c=np.zeros((z,z,3),np.float32)+C('#7f95a0');u,v=(x*n)%1-.5,(y*n)%1-.5;par=(np.floor(x*n)+np.floor(y*n))%2;r=np.hypot(u,v);a=np.arctan2(v,u);ok=r*(1+.09*np.abs(np.sin(a*4)))
    def ring(q,w,h,col,m=None):
        nonlocal H,c
        g=np.exp(-((q)/w)**4);g=g if m is None else g*m;H=np.maximum(H,g*h);c=c*(1-g[...,None])+C(col)*g[...,None]
    A,B=(par==0).astype(np.float32),(par==1).astype(np.float32)
    ring(r-.40,.030,.9,'#e6dcc6',A);ring(r-.34,.022,.4,'#8a3a40',A);ring(r-.28,.018,.8,'#e6dcc6',A);ring(np.maximum(r-.24,0),.03,.12,'#c9b894',A);ring(ok-.42,.028,.9,'#e6dcc6',B);ring(ok-.36,.024,.4,'#96505a',B);ring(ok-.30,.018,.8,'#e6dcc6',B);ring(np.maximum(ok-.26,0),.03,.12,'#a8b8b8',B)
    for k in range(8):b=k*math.pi/4;d=((u-.11*math.cos(b))*math.cos(b)+(v-.11*math.sin(b))*math.sin(b))/.085;e=(-(u-.11*math.cos(b))*math.sin(b)+(v-.11*math.sin(b))*math.cos(b))/.028;g=np.sqrt(np.clip(1-d*d-e*e,0,1));H=np.maximum(H,g*.9);m=np.clip(g*3,0,1)[...,None];c=c*(1-m)+C('#efe6d2')*m
    s=np.hypot((x*n+.5)%1-.5,(y*n+.5)%1-.5);ring(s-.13,.022,.8,'#e6dcc6');ring(np.maximum(s-.07,0),.03,.7,'#8a3a40')
    H=blur(H.astype(np.float32),1.6);f=fbm(z,7,4,8);ao=np.clip(.72+.40*H-.5*(blur(H,10)-H),.4,1.15);c=c*(ao*(1+.14*f))[...,None];g=np.clip((fbm(z,6,6,9)-.28)*5,0,1)[...,None]*.6;c=c*(1-g)+C('#b8a98c')*g;return im8(c),nor(H*1.3+f*.15,11)
def flute(z=512):
    y,x=np.mgrid[0:z,0:z]/z;n=20;u=(x*n)%1-.5;h=1-np.sqrt(np.clip(1-(u/.47)**2,0,1))*.9;f=fbm(z,6,4,4);return im8(C('#e9e1cf')*((.68+.36*h)*(1+.07*f))[...,None]),nor(h.astype(np.float32)*1.0+f*.1,7)
def loaf(z=512):
    y,x=np.mgrid[0:z,0:z]/z;u=np.abs(((x*8)%1)-.5);cut=np.clip((u-.44)*18,0,1);f=fbm(z,6,5,4);g=fbm(z,4,30,6);c=C('#b8742f')*(1+.28*f+.12*g)[...,None];t=np.clip((1-y)*1.5-.6,0,1)[...,None];c=c*(1-t*.35)+C('#7c4418')*t*.35;c=c*(1-cut[...,None]*.7)+C('#e8c48a')*cut[...,None]*.45;return im8(c),nor(f*.8-cut*1.8+g*.4,3)
def awning(z=512,a='#e6d6ae',b='#a8442c'):
    y,x=np.mgrid[0:z,0:z]/z;s=(np.floor(x*6)%2)[...,None];g=blur(R0(3).random((z,z)),.7);g=(g-g.mean())/g.std();c=(C(a)*(1-s)+C(b)*s)*(1+.05*g+.12*fbm(z,5,3,3))[...,None];return im8(c),nor(g*.5,1.)
def pots(z=1024):
    """陶器彩繪 4x4：素陶、黑底紅、紅底黑、白底"""
    q=z//4*S_;im=Image.new('RGB',(z*S_,z*S_))
    for i in range(16):
        bg,fg=[('#b8683a','#7a3a1c'),('#241c1a','#c86a34'),('#c4703a','#241a18'),('#e2d4b6','#7a2c20'),('#a85a34','#e6d2a6'),('#8f3a26','#3a1a14'),('#c98a5a','#8a4a28'),('#5a6a5c','#d8c89a')][i%8];t=Image.new('RGB',(q,q),bg);d=ImageDraw.Draw(t);k=i//4
        if i in(0,6,8,14):
            for y in(.2,.24,.7):d.line([(0,q*y),(q,q*y)],fill=fg,width=6)
        else:
            for y in(.10,.16,.74,.80):d.line([(0,q*y),(q,q*y)],fill=fg,width=8)
            for a in range(8):
                x=(a+.5)*q/8;P=[(-.05,.045),(-.05,-.03),(.045,-.03),(.045,.03),(-.015,.03),(-.015,0)];d.line([(x+u*q,q*.875+v*q) for u,v in P],fill=fg,width=8)
            for a in range(10):_leaf(d,(a+.5)*q/10,q*.10,1.57,q*.055,q*.016,fg)
            if k%2==0:[person(d,q*(a+.5)/4,q*.72,q*.50,fg,fg,1 if a%2 else -1,('jug','lyre',None,'dish')[a],fg) for a in range(4)]
            else:
                for a in range(5):
                    x=(a+.5)*q/5
                    for g in range(7):_leaf(d,x,q*.60,-1.57+(g-3)*.42,q*.24,q*.030,fg)
                    curl(d,x-q*.1,q*.64,q*.05,1,fg,8,1.3)
        im.paste(t,(i%4*q,i//4*q))
    a=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;return im8(a*(1+.13*fbm(z,6,9,4))[...,None])
def skyves(im,peak=True):
    """維蘇威火山、丘陵、紅瓦屋頂"""
    z=im.size[0];d=ImageDraw.Draw(im);r=R0(6);x=np.linspace(0,1,200);M=.80-(.30 if peak else .03)*np.exp(-np.abs((x-.52)/.145)**1.25)-.055*np.exp(-((x-.30)/.10)**2);M=np.where((np.abs(x-.52)<.022)&peak,np.maximum(M,.525+.01*np.cos((x-.52)*190)),M)+.004*np.interp(x*40,np.arange(41),r.random(41)-.5)
    f=fbm(z,6,4,5);A=np.asarray(im,np.float32)/255;yy,xx=np.mgrid[0:z,0:z]/z;top=np.interp(xx[0],x,M);m=np.clip((yy-top[None])*z/2,0,1);h=np.clip((yy-top[None])/.28,0,1);slope=np.clip(.5+(np.roll(top,-9)-np.roll(top,9))*9,0,1)[None];cl=C('#5d6d8c')*(1-h)[...,None]+C('#7f9a74')*h[...,None];cl=cl*(.88+.22*slope+.16*f)[...,None];sm=np.exp(-(((xx-.53-(.50-yy)*.45)/(.018+np.clip(.50-yy,0,1)*.24))**2))*np.clip((.53-yy)*7,0,1)*np.clip((yy-.22)*5,0,1)*(.62+.6*fbm(z,6,5,15))*float(peak);A=A*(1-np.clip(sm,0,.75)[...,None])+C('#e6e2dd')*np.clip(sm,0,.75)[...,None];A=A*(1-m[...,None])+cl*m[...,None];o=im8(A);d=ImageDraw.Draw(o)
    for i in range(46):
        a,b=z*(i/45),z*(.80+.035*r.random());w=z*(.018+.02*r.random());d.rectangle([a-w,b,a+w,z],fill=('#d8c4a0','#c9b08a','#e2d2b2')[i%3]);d.polygon([(a-w*1.2,b),(a,b-z*.013),(a+w*1.2,b)],fill=('#b0603c','#a05434')[i%2])
        if i%4==0:_leaf(d,a+w*1.4,b+z*.03,-1.57,z*.075,z*.008,'#3f5a38')
    q=o.crop((0,int(z*.45),z,z)).filter(ImageFilter.GaussianBlur(1.1));o.paste(q,(0,int(z*.45)));im.paste(o)
if __name__=='__main__':
    from kx import skytex
    A=[wall()[0],wall('#b98a24','#8f2a1e',seed=4)[0],figures()[0],shrine()[0],mosaic('geo')[0],mosaic('sea')[0],mosaic('dog')[0],street()[0],rubble()[0],stucco()[0],flute()[0],loaf()[0],awning()[0],pots(),skytex(extra=skyves,amt=.35)];o=Image.new('RGB',(5*480,3*480))
    for i,a in enumerate(A):o.paste(a.resize((474,474),Image.LANCZOS),(i%5*480,i//5*480))
    o.save('p8.jpg',quality=90)
