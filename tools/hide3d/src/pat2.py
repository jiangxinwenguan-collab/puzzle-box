# 羅浮宮場景的花紋：大理石、拼花地板、鍍金雕花、藻井、象形文字（自己畫的符號）、名畫圖集（大都會博物館 CC0）
from pat import *
R0=np.random.default_rng
def fbm(z,o=6,s=4,seed=0,ax=1.,ay=1.):
    """接得起來的雲霧雜訊"""
    r=R0(seed);out=np.zeros((z,z),np.float32);a=1.;t=0
    for i in range(o):
        kx,ky=max(1,int(s*ax*2**i)),max(1,int(s*ay*2**i))
        if max(kx,ky)>z//2:break
        g=r.random((ky,kx)).astype(np.float32);g=np.pad(g,3,mode='wrap');im=Image.fromarray(g).resize((int(z*(kx+6)/kx),int(z*(ky+6)/ky)),Image.BICUBIC);q=np.asarray(im);oy,ox=int(round(q.shape[0]*3/(ky+6))),int(round(q.shape[1]*3/(kx+6)));q=q[oy:oy+z,ox:ox+z];out+=a*(q-.5);t+=a;a*=.55
    return out/t*2
def nor(h,k=1.):
    """高度圖 → 法線圖（往上是 +G）；k 是深度（像素）"""
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k;n=np.stack([-gx,gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return Image.fromarray(np.clip(n*127.5+127.5,0,255).astype(np.uint8))
def im8(a):return Image.fromarray(np.clip(a*255,0,255).astype(np.uint8))
C=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def blur(h,r):
    fy=np.fft.fftfreq(h.shape[0])[:,None];fx=np.fft.rfftfreq(h.shape[1])[None];return np.fft.irfft2(np.fft.rfft2(h)*np.exp(-2*(np.pi*r)**2*(fx*fx+fy*fy)),h.shape).astype(np.float32)
def marble(base,vein,dark,seed,z=1024,k=1.,fine=.5):
    a=fbm(z,6,3,seed);b=fbm(z,6,3,seed+1);y,x=np.mgrid[0:z,0:z]/z
    v=np.zeros((z,z),np.float32)
    for i,(f,w,g) in enumerate(((2,.035,1.),(3,.02,.8),(5,.012,.6))):
        t=np.abs(np.sin(math.pi*(f*x+(f-1)*y+1.6*fbm(z,6,2,seed+5+i))));v=np.maximum(v,g*np.exp(-(t/w)**1.1)*np.clip(.6+1.8*fbm(z,3,3,seed+9+i),0,1))
    c=C(base)*(1+.16*a[...,None]);m=np.clip(.5+1.1*b,0,1)[...,None]*.5;c=c*(1-m)+C(dark)*m;v=np.clip(v*k,0,1)[...,None];return im8(c*(1-v)+C(vein)*v)
def granite(z=1024):
    r=R0(5);n=blur(r.random((z,z)),1.6);n=(n-n.mean())/n.std();m=blur(R0(6).random((z,z)),2.6);m=(m-m.mean())/m.std();c=np.zeros((z,z,3),np.float32)+C('#a97f6d');c[n>.6]=C('#c9a392');c[n<-.8]=C('#8a5f52');c[m>1.35]=C('#4a4040');c[m<-1.5]=C('#d9c6b8');f=fbm(z,4,3,3)[...,None];return Image.fromarray(np.clip((c*(1+.22*f))*255,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)),nor(blur(r.random((z,z)),1.2),5)
def parquet(veneer,z=1024):
    """凡爾賽拼花：外框＋斜編格"""
    W=np.asarray(Image.open(veneer).convert('RGB').resize((z,z)),np.float32)/255;y,x=np.mgrid[0:z,0:z]/z;r=R0(2);out=np.zeros((z,z,3),np.float32);h=np.ones((z,z),np.float32)
    def plank(m,u,v,s):
        """m 範圍；u 沿木紋、v 橫向（0~1 之間重複）"""
        a=(np.floor((u*.8+s*.37)*z).astype(int))%z;b=(np.floor((v*.8+s*.71)*z).astype(int))%z;t=.80+.40*r.random();out[m]=(W[a,b]*t)[m]
    b=.085;idx=0
    for q in range(4):
        X,Y=[(x,y),(1-y,x),(1-x,1-y),(y,1-x)][q];m=(Y<b)&(X>=Y)&(X<=1-Y) if q%2==0 else (Y<b)&(X>Y)&(X<1-Y);plank(m,X,Y,q+1);h[m&(Y>b-.004)]=0;h[m&(Y<.002)]=0;h[(np.abs(X-Y)<.002)&(Y<b)]=0
    in_=(x>=b)&(x<1-b)&(y>=b)&(y<1-b);u=(x+y)*.7071;v=(x-y)*.7071;p=.118;iu=np.floor(u/p).astype(int);iv=np.floor(v/p).astype(int)
    for i in range(iu.min(),iu.max()+1):
        for j in range(iv.min(),iv.max()+1):
            m=in_&(iu==i)&(iv==j)
            if not m.any():continue
            if (i//2+j//2)%2:plank(m,u,v,i//2*1.0+j*7.)
            else:plank(m,v,u,j//2*1.0+i*5.+3)
    fu=np.abs(u/p-np.round(u/p));fv=np.abs(v/p-np.round(v/p));o=((iu//2+iv//2)%2)==1;au=u/(2*p)-np.floor(u/(2*p));av=v/(2*p)-np.floor(v/(2*p));eu=np.minimum(au,1-au)*2;ev=np.minimum(av,1-av)*2;g=np.where(o,np.minimum(fv,eu),np.minimum(fu,ev));h[in_&(g<.018)]=0;h=blur(h,.8);c=out*(.42+.58*h[...,None]);c=c*np.array([1.02,.93,.82])*1.05;return im8(c),nor(h+.10*c.mean(2),1.6)
def checker(z=1024):
    a=np.asarray(marble('#e4ddd0','#a89c8c','#cfc5b4',21),np.float32)/255;b=np.asarray(marble('#4a3a35','#8d7a6e','#352825',33),np.float32)/255;y,x=np.mgrid[0:z,0:z]/z;n=4;i=np.floor(x*n).astype(int);j=np.floor(y*n).astype(int);r=R0(1);t=.9+.2*r.random((n,n));a=np.roll(a,200,0);m=((i+j)%2==0)[...,None];c=np.where(m,a,b)*t[j,i][...,None];e=np.minimum(np.abs(x*n-np.round(x*n)),np.abs(y*n-np.round(y*n)));h=blur((e>.008).astype(np.float32),.8);return im8(c*(.5+.5*h[...,None])),nor(h,1.2)
def ornament(z=512):
    """鍍金線板用的雕花：上下串珠、中間莨苕葉捲草；橫向接得起來"""
    y,x=np.mgrid[0:z,0:z]/z;h=np.zeros((z,z),np.float32)
    for n,cy,r in((16,.07,.026),(16,.93,.026)):
        u=(x*n)%1-.5;h=np.maximum(h,np.sqrt(np.clip(1-((u/n)**2+(y-cy)**2)/r**2,0,1))*.55)
    for cy in(.135,.865):h=np.maximum(h,.5*np.exp(-((y-cy)/.014)**2))
    n=4
    for k in range(n):
        s=1 if k%2 else -1;u=(x*n-k+.5)%n-.5-0.;u=np.where(u>n/2,u-n,u)
        px=(u-.5)*.62;py=(y-.5)*s*1.0;r=np.hypot(px,py)*2.6;t=np.arctan2(py,px)
        sp=np.abs(((t/(2*np.pi)+r*1.55)%1)-.5);h=np.maximum(h,np.where(r<.92,np.exp(-(sp/.17)**2)*(.95-.35*r),0))
        for q in range(7):
            a=q*.9+.3;cx,cyy=.30*math.cos(a),.27*math.sin(a);d=((px-cx)*math.cos(a)+(py-cyy)*math.sin(a))/.10;e=(-(px-cx)*math.sin(a)+(py-cyy)*math.cos(a))/.035;g=np.sqrt(np.clip(1-d*d-e*e,0,1));h=np.maximum(h,g*(.7+.15*np.cos(d*9)))
        h=np.maximum(h,np.sqrt(np.clip(1-(px**2+py**2)/.055**2,0,1)))
    h=blur(h,1.);c=C('#e2b45c')*(.52+.62*np.clip(h,0,1))[...,None];c=c*(1+.10*fbm(z,5,8,4)[...,None]);return im8(c),nor(h,9)
def lattice(z=512):
    y,x=np.mgrid[0:z,0:z]/z;n=8;u=((x+y)*n/2)%1-.5;v=((x-y)*n/2)%1-.5;h=.8*np.exp(-(np.minimum(.5-np.abs(u),.5-np.abs(v))/.06)**2);h=np.maximum(h,np.sqrt(np.clip(1-(u*u+v*v)/.05,0,1))*.8);h=blur(h,.8);return im8(C('#d9a94f')*(.5+.6*h)[...,None]),nor(h,5)
def goldplain(z=512):
    f=fbm(z,6,5,8);return im8(C('#e0b058')*(1+.16*f)[...,None]),nor(f,2.5)
def coffer(z=1024,stone='#d9d0bf',gold=None):
    """藻井：一格一朵花"""
    y,x=np.mgrid[0:z,0:z]/z;u,v=(x*2)%1-.5,(y*2)%1-.5;e=np.maximum(np.abs(u),np.abs(v));h=np.clip((e-.36)/.03,0,1)+np.clip((e-.29)/.03,0,1)*.7;h=h+.35*np.exp(-((e-.43)/.012)**2);r=np.hypot(u,v);t=np.arctan2(v,u);p=.20*(.72+.28*np.abs(np.cos(t*4)));f=np.clip(1-(r/p)**2,0,1)**.5*(.65+.35*np.cos(t*8))*1.1;c0=np.sqrt(np.clip(1-(r/.05)**2,0,1))*1.4;f=np.maximum(f,c0);h=np.maximum(h,f);h=blur(h.astype(np.float32),1.6);ao=np.clip(.62+.30*h-.35*(blur(h,14)-h),.35,1.08);c=C(stone)*ao[...,None]*(1+.07*fbm(z,6,4,2)[...,None])
    if gold:
        m=blur(((f>.12)|(np.abs(e-.43)<.014)).astype(np.float32),1.)[...,None];c=c*(1-m)+C(gold)*(.55+.45*h/1.6)[...,None]*m
    return im8(c),nor(h,11)
def stone(col,seed,z=1024,k=.10):
    f=fbm(z,7,4,seed);g=fbm(z,4,24,seed+3);return im8(C(col)*(1+k*f+.05*g)[...,None]),nor(f*.6+g*.6,3)
def _glyph(d,k,x,y,s,f):
    """自己編的小圖案：太陽、水波、鳥、蘆葦、眼睛、碗、手、羽毛、方框、蛇"""
    L=lambda P,w=.12:d.line([(x+a*s,y+b*s) for a,b in P],fill=f,width=max(1,int(w*s)),joint='curve');E=lambda a,b,c,e,o=None:d.ellipse([x+a*s,y+b*s,x+c*s,y+e*s],outline=f if o else None,fill=None if o else f,width=max(1,int((o or 1)*s)));P=lambda Q:d.polygon([(x+a*s,y+b*s) for a,b in Q],fill=f)
    if k==0:E(.15,.15,.85,.85,.12);E(.4,.4,.6,.6)
    elif k==1:
        for j in(.3,.6):L([(i*.125,j+(.12 if i%2 else 0)) for i in range(9)],.1)
    elif k==2:E(.2,.3,.7,.65);E(.6,.1,.85,.35);P([(.82,.2),(1.,.26),(.82,.3)]);P([(.2,.5),(0.,.78),(.35,.6)]);L([(.42,.6),(.42,.92),(.56,.92)],.07);L([(.54,.6),(.54,.92),(.68,.92)],.07)
    elif k==3:L([(.5,1),(.5,.35)],.1);P([(.5,.0),(.72,.25),(.62,.55),(.5,.5)])
    elif k==4:L([(0,.5),(.25,.28),(.6,.25),(1,.5),(.6,.68),(.25,.65),(0,.5)],.1);E(.36,.32,.64,.6);L([(.45,.66),(.4,.95)],.1);L([(0,.2),(.4,.08),(.95,.22)],.1)
    elif k==5:P([(.05,.4),(.95,.4),(.75,.8),(.25,.8)])
    elif k==6:L([(0,.6),(.7,.6),(1,.45)],.18);L([(.7,.62),(1,.66)],.1)
    elif k==7:P([(.35,1),(.3,.3),(.5,0),(.75,.2),(.6,.6),(.5,1)])
    elif k==8:d.rectangle([x+.15*s,y+.2*s,x+.85*s,y+.8*s],outline=f,width=int(.12*s))
    elif k==9:L([(0,.8),(.3,.8),(.4,.5),(.7,.5),(.75,.2),(.95,.2)],.12)
    elif k==10:E(.32,.0,.68,.42,.1);L([(.5,.42),(.5,1)],.13);L([(.18,.55),(.82,.55)],.13)
    elif k==11:P([(.5,.05),(.95,.95),(.05,.95)])
def glyphs(z=1024,cols=6,seed=0,base='#c9a878'):
    """刻在砂岩上的直行符號"""
    m=Image.new('L',(z,z),0);d=ImageDraw.Draw(m);r=R0(seed);cw=z/cols
    for c in range(cols):
        d.line([(c*cw+2,0),(c*cw+2,z)],fill=200,width=5);y=r.random()*20
        while y<z-cw*.5:
            s=cw*(.62 if r.random()<.6 else .36);n=1 if s>cw*.5 else 2
            for q in range(n):_glyph(d,int(r.integers(12)),c*cw+(cw-s*n-(n-1)*6)/2+q*(s+6)+2,y,s,255)
            y+=s*1.16
    h=-blur(np.asarray(m,np.float32)/255,1.6);f=fbm(z,7,4,seed+2);c=C(base)*(1+.14*f+.42*h)[...,None];return im8(c),nor(h*1.0+f*.25,7)
def coffin(seed,bg,a,b,z=512):
    """彩繪人形棺正面：頭巾、寬領、展翅、直行文字；整張展開在正面"""
    W,H=z*2,z*2;im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im);r=R0(seed);Y=lambda v:int(v*H);X=lambda v:int(v*W);gold='#d8a840';ink='#2a2018'
    # 頭巾條紋
    for i in range(26):d.rectangle([0,Y(.0+i*.0092),W,Y(.0046+i*.0092)],fill=a if i%2 else gold)
    # 臉
    d.ellipse([X(.34),Y(.055),X(.66),Y(.215)],fill=gold)
    for s in(-1,1):
        cx=.5+s*.075;d.ellipse([X(cx-.042),Y(.118),X(cx+.042),Y(.142)],fill='#f4ead4');d.ellipse([X(cx-.016),Y(.12),X(cx+.016),Y(.14)],fill=ink);d.line([(X(cx-.05),Y(.131)),(X(cx),Y(.116)),(X(cx+.05),Y(.13)),(X(cx+s*.075),Y(.134))],fill=ink,width=8);d.line([(X(cx-.05),Y(.107)),(X(cx),Y(.098)),(X(cx+.05),Y(.107))],fill=ink,width=9)
    d.line([(X(.5),Y(.13)),(X(.485),Y(.163)),(X(.515),Y(.163))],fill='#a87420',width=6);d.ellipse([X(.46),Y(.176),X(.54),Y(.189)],fill='#a8522c');d.rectangle([X(.475),Y(.205),X(.525),Y(.26)],fill=a)
    # 寬領
    for i in range(7):
        q=.5-.055*i;d.pieslice([X(.5-q*1.0),Y(.21-q*.30),X(.5+q*1.0),Y(.21+q*.36)],0,180,fill=[gold,a,b,'#efe2c2',a,gold,b][i])
    # 展翅
    for i in range(3):
        for s in(-1,1):
            for k in range(12):
                x0=.5+s*(.05+k*.036);d.polygon([(X(x0),Y(.42+i*.022)),(X(x0+s*.034),Y(.42+i*.022)),(X(x0+s*.05),Y(.462+i*.022+k*.002)),(X(x0+s*.02),Y(.466+i*.022+k*.002))],fill=[a,gold,b][(k+i)%3])
    d.ellipse([X(.45),Y(.41),X(.55),Y(.46)],fill='#b03a24');d.ellipse([X(.465),Y(.418),X(.535),Y(.452)],fill='#d2562f')
    # 橫帶與直行文字
    for y in(.52,.68,.84,.97):
        d.rectangle([0,Y(y),W,Y(y+.018)],fill=gold)
        for k in range(40):d.rectangle([X(k/40),Y(y+.004),X(k/40+.014),Y(y+.014)],fill=[a,b][k%2])
    for c in range(9):
        x=.03+c*.107;d.rectangle([X(x),Y(.54),X(x+.085),Y(.97)],fill='#ecdcb4' if c%2==0 else bg);d.line([(X(x),Y(.54)),(X(x),Y(.97))],fill=ink,width=4);y=.55
        while y<.945:_glyph(d,int(r.integers(12)),X(x+.012),Y(y),X(.06),ink if c%2==0 else gold);y+=.036
    for y in(.68,.84):d.rectangle([0,Y(y),W,Y(y+.018)],fill=gold)
    q=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;f=fbm(z,6,5,seed);k=np.clip(f*2.2-.9,0,1)[...,None];return im8(q*(1+.18*f)[...,None]*(1-k)+C('#8a6c48')*k)
def papyrus(z=512):
    im=Image.new('RGB',(z,z),'#d8c08a');d=ImageDraw.Draw(im);r=R0(3)
    for i in range(6):
        for j in range(9):_glyph(d,int(r.integers(12)),20+j*54,24+i*36,28,'#3a2818')
    for i in range(4):
        x=60+i*115;d.ellipse([x+18,262,x+42,290],fill='#8a4a28');d.polygon([(x+30,290),(x+52,360),(x+8,360)],fill='#efe6d0');d.line([(x+20,360),(x+14,450)],fill='#8a4a28',width=9);d.line([(x+38,360),(x+48,450)],fill='#8a4a28',width=9);d.line([(x+42,305),(x+76,322)],fill='#8a4a28',width=8);d.rectangle([x+12,255,x+46,268],fill='#24564e')
    d.rectangle([8,8,z-8,z-8],outline='#9c3a24',width=5);d.line([(16,458),(z-16,458)],fill='#24564e',width=8);q=np.asarray(im,np.float32)/255;return im8(q*(1+.16*fbm(z,6,3,8,3,1)+.05*np.sin(np.arange(z)*.9)[None])[...,None])
def skylight(z=512):
    y,x=np.mgrid[0:z,0:z]/z;n=4;u=np.abs(x*n-np.round(x*n));v=np.abs(y*n-np.round(y*n));m=np.minimum(u,v)<.045;m2=np.minimum(np.abs(x-np.round(x)),np.abs(y-np.round(y)))<.022;c=np.array([.86,.93,1.])*(1+.10*fbm(z,4,2,7))[...,None];c=np.where(m[...,None],c*.42,c);c=np.where(m2[...,None],np.array([.22,.24,.26]),c);return im8(c)
def label(z=512):
    im=Image.new('RGB',(z,z),'#f1ede2');d=ImageDraw.Draw(im);d.rectangle([0,0,z,120],fill='#7c1f2c');_glyph(d,2,30,24,72,'#f1ede2')
    for i in range(3):d.rectangle([130,34+i*24,430-i*70,44+i*24],fill='#f1ede2')
    d.rectangle([40,160,250,360],outline='#3a3630',width=6);d.rectangle([90,200,200,300],outline='#3a3630',width=5);d.line([(200,250),(250,250)],fill='#3a3630',width=5);d.ellipse([120,226,156,262],fill='#7c1f2c')
    for i in range(12):d.rectangle([285,164+i*17,470-(i*37)%80,171+i*17],fill='#8a857a')
    for i in range(6):d.rectangle([40,392+i*17,470-(i*53)%120,399+i*17],fill='#8a857a')
    return im
def sketch(p,z=512):
    """臨摹到一半的畫"""
    a=Image.open(p).convert('RGB');w,h=a.size;a=a.crop((int(w*.04),int(h*.04),int(w*.96),int(h*.96))).resize((z,z));q=np.asarray(a.filter(ImageFilter.GaussianBlur(3)),np.float32)/255;y,x=np.mgrid[0:z,0:z]/z;f=fbm(z,4,4,2);k=np.clip((x*.5+(1-y)*.9+f*.7-.62)*5,0,1)[...,None];g=np.asarray(a.convert('L'),np.float32)/255;e=np.clip(np.hypot(np.gradient(g)[0],np.gradient(g)[1])*9,0,.6)[...,None];b=C('#eee6d4')*(1-e);return im8(b*(1-k)+q*k)
ART=dict(horse=435702,sanmarco=435839,crown=435853,bubble=435888,third=436095,rest=436101,socrates=436105,lavo=436106,toledo=436575,samson=436603,fortune=436838,magdalen=436839,officer=436847,farren=436851,lippi=436896,singer=436944,lady=436964,meal=437053,hay=437097,sabine=437329,rembrandt=437397,general=437463,louis=437464,memling=437490,rubens=437532,steen=437749,whalers=437854,vermeer=437879,pitcher=437881,mezzetin=437926,lute=439933,sunday=437658,aurora=437792,ovalA=437946,ovalB=437948,barbaro=437798)
def art(AS):
    """每張 1024 放 2×2 幅；回傳 [圖], {名稱:(第幾張,u0,v0,u1,v1,寬高比)}"""
    S=[];M={};ks=list(ART)
    for i in range(0,len(ks),4):
        o=Image.new('RGB',(1024,1024))
        for j,k in enumerate(ks[i:i+4]):
            m=Image.open(f'{AS}a/{ART[k]}.jpg').convert('RGB');w,h=m.size;c={'horse':.055,'barbaro':.02,'aurora':.03}.get(k,.032);m=m.crop((int(w*c),int(h*c),int(w*(1-c)),int(h*(1-c))));r=m.width/m.height;x,y=j%2*512,j//2*512;q=np.asarray(m.resize((512,512),Image.LANCZOS),np.float32)/255;q=np.clip(q,0,1)**.82;o.paste(im8(q),(x,y));e=1.5/1024;M[k]=(i//4,x/1024+e,1-(y+512)/1024+e,(x+512)/1024-e,1-y/1024-e,r)
        S.append(o)
    return S,M
if __name__=='__main__':
    A=dict(m1=marble('#e9e3d8','#8f8a84','#d6cec0',3),m2=marble('#b98a78','#ead9c8','#7d4c40',11,k=1.2),m3=marble('#2e2a2a','#b9a890','#191616',15),gr=granite()[0],pq=parquet('assets/t/oak_veneer_01/d.jpg')[0],pqn=parquet('assets/t/oak_veneer_01/d.jpg')[1],ck=checker()[0],on=ornament()[0],onn=ornament()[1],la=lattice()[0],co=coffer(gold='#d2a24a')[0],con=coffer()[1],gl=glyphs()[0],c1=coffin(1,'#1f5a5e','#1d4a6a','#a8402a'),c2=coffin(2,'#d9c08c','#2a6a5a','#b0482c'),pa=papyrus(),sk=skylight(),lb=label(),sh=sketch('assets/a/437881.jpg'),a0=art('assets/')[0][0])
    o=Image.new('RGB',(1500,1200))
    for i,k in enumerate(A):o.paste(A[k].convert('RGB').resize((295,295)),(i%5*300,i//5*300))
    o.save('p.jpg',quality=90)
