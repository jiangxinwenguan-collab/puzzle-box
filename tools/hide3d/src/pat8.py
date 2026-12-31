# 紫禁城用的圖案：雲龍、旋子彩畫、井口天花、菱花窗、琉璃瓦、磚、地毯、瓷器（都是照實景的配色自己畫的）
from pat3 import *
from pat5 import _bez,_leaf
from PIL import ImageFont
S_=2
def FT(s,wt=b'Bold'):
    f=ImageFont.truetype('C:/Windows/Fonts/NotoSerifTC-VF.ttf',int(s))
    try:f.set_variation_by_name(wt)
    except Exception:pass
    return f
def cv(w,h,bg):im=Image.new('RGB',(w*S_,h*S_),bg);return im,ImageDraw.Draw(im)
def curl(d,x,y,r,s,c,wd,t=1.6,a0=0.):
    """一朵捲雲的渦線"""
    P=[(x+s*r*(1-i/34)*math.cos(a0+i/34*t*math.tau),y+r*(1-i/34)*math.sin(a0+i/34*t*math.tau)) for i in range(32)];d.line(P,fill=c,width=int(wd),joint='curve')
def cloud(d,x,y,r,s,c,wd,o=None):
    """如意雲：兩個渦加一條尾巴"""
    for q in((o,wd*1.0),) if False else ():pass
    curl(d,x-r*.55,y,r*.55,1,c,wd,1.5,math.pi*.0);curl(d,x+r*.55,y,r*.55,-1,c,wd,1.5,math.pi*.0);T=_bez([(x,y+r*.3),(x+s*r*.4,y+r*1.1),(x+s*r*1.3,y+r*.5),(x+s*r*2.1,y+r*1.0)],26);d.line([tuple(p) for p in T],fill=c,width=int(wd*1.2),joint='curve')
def dragon(d,P,w,c,ink,fire=None,legs=(.22,.42,.62,.80),flip=1):
    """沿著 P 走的龍：背鰭、鱗、四爪、鬃、角、鬚；w 身體粗細"""
    P=np.array(P,float);n=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-6;N=np.stack([-T[:,1],T[:,0]],1)*flip;t=np.linspace(0,1,n);W=w*np.interp(t,[0,.06,.16,.6,.9,1.],[.55,.62,1.,.92,.42,.08])
    f=lambda a:tuple(a)
    for q in legs:
        i=int(q*(n-1))
        for s in(1,-1):
            a=P[i]+N[i]*s*W[i]*.7;b=a+N[i]*s*w*1.5+T[i]*w*(1.3 if q<.5 else -1.2);e=b+N[i]*s*w*.6-T[i]*w*1.6;d.line([f(a),f(b),f(e)],fill=c,width=int(w*.62),joint='curve')
            for k in range(-2,3):g=math.atan2(*(e-b)[::-1])+k*.45;h=e+np.array([math.cos(g),math.sin(g)])*w*1.15;d.line([f(e),f(h)],fill=c,width=int(w*.24))
            for k in range(3):g=math.atan2(*(N[i]*s-T[i]*.8)[::-1])+k*.35-.3;h=b+np.array([math.cos(g),math.sin(g)])*w*1.7;d.line([f(b),f(h)],fill=fire or c,width=int(w*.16))
    for i in range(int(n*.08),int(n*.97),max(1,int(n/90))):a=P[i]-N[i]*W[i]*.8;b=a-N[i]*w*.62-T[i]*(-w*.45);d.polygon([f(a-T[i]*w*.26),f(b),f(a+T[i]*w*.26)],fill=fire or c)
    d.polygon([f(p) for p in np.concatenate([P+N*W[:,None],(P-N*W[:,None])[::-1]])],fill=c)
    step=max(1,int(n/110))
    for i in range(int(n*.05),int(n*.96),step):
        for k in(-.6,-.1,.4):o=P[i]+N[i]*W[i]*(k+(.25 if (i//step)%2 else 0));r=W[i]*.30;g=math.degrees(math.atan2(T[i][1],T[i][0]));d.arc([o[0]-r,o[1]-r,o[0]+r,o[1]+r],g+90,g+270,fill=ink,width=max(1,int(w*.07)))
    b=P+N*(W*.72)[:,None];d.line([f(p) for p in b[int(n*.05):int(n*.95)]],fill=ink,width=max(1,int(w*.07)))
    h=P[0];u=-T[0];v=N[0];Q=lambda a,b_:f(h+u*w*a+v*w*b_)
    for k in range(9):g=(k-4)*.24;d.line([Q(-.2,(k-4)*.25),Q(-1.5-1.1*math.cos(g),(k-4)*.62)],fill=fire or c,width=int(w*.17))
    d.polygon([Q(-.5,-.95),Q(.5,-1.15),Q(1.2,-.8),Q(2.3,-.72),Q(2.7,-.35),Q(2.45,-.02),Q(1.4,.08),Q(2.3,.42),Q(2.1,.75),Q(1.0,.72),Q(.2,1.05),Q(-.6,.9)],fill=c);d.line([Q(2.5,.0),Q(1.35,.10),Q(.7,.15)],fill=ink,width=max(1,int(w*.14)))
    for s in(-1,1):d.line([Q(.1,s*.8-.1),Q(-.9,s*1.25-.3),Q(-1.9,s*1.3-.55)],fill=c,width=int(w*.24),joint='curve')
    e=Q(.72,-.55);d.ellipse([e[0]-w*.30,e[1]-w*.30,e[0]+w*.30,e[1]+w*.30],fill=ink);d.ellipse([e[0]-w*.14,e[1]-w*.14,e[0]+w*.14,e[1]+w*.14],fill='#ffffff')
    for s in(-1,1):B=_bez([h+u*w*2.3+v*w*(-.5+s*.2),h+u*w*3.4+v*w*s*1.6,h+u*w*2.4+v*w*s*2.6,h+u*w*3.6+v*w*s*3.2],22);d.line([f(p) for p in B],fill=fire or c,width=int(w*.14),joint='curve')
def pearl(d,x,y,r,c,f):
    for i in range(6):a=i*1.05-1.9;B=_bez([(x,y),(x+r*1.8*math.cos(a),y+r*1.8*math.sin(a)),(x+r*2.2*math.cos(a+.5),y+r*2.2*math.sin(a+.5)),(x+r*3.*math.cos(a+.2),y+r*3.*math.sin(a+.2))],16);d.line([tuple(p) for p in B],fill=f,width=int(r*.34),joint='curve')
    d.ellipse([x-r,y-r,x+r,y+r],fill=c);curl(d,x,y,r*.7,1,f,r*.18,1.2)
def gild(im,mask,k=8,seed=1,soft=1.2):
    """mask 的地方是貼金浮雕：亮度照高度走，回傳（顏色,法線）"""
    m=np.asarray(mask,np.float32)/255;h=blur(m,soft);h2=blur(m,soft*5);D=np.asarray(im,np.float32)/255;z=D.shape[0];f=fbm(z,5,6,seed);sh=np.clip(.72+.55*(h-np.roll(h,3,0))*3+.34*h2,.35,1.5);D=D*(1+(sh-1)*np.clip(h*1.4,0,1))[...,None]*(1+.09*f)[...,None];return im8(D),nor(h,k)
def two(z,draw,bg,gold='#e8b64c',k=8,seed=1,wrap=True):
    """同一筆畫一次顏色、一次浮雕高度"""
    im=Image.new('RGB',(z*S_,z*S_),bg);m=Image.new('RGB',(z*S_,z*S_),'#000000');draw(ImageDraw.Draw(im),gold,'#7a4a12','#f6d884');draw(ImageDraw.Draw(m),'#c8c8c8','#404040','#ffffff');return gild(im.resize((z,z),Image.LANCZOS),m.resize((z,z),Image.LANCZOS).convert('L'),k,seed)
def pillar(bg='#a62a1c',z=1024,gold='#e6b048'):
    """盤龍柱：龍繞著柱子往上爬，橫向接得起來"""
    Z=z*S_
    def draw(d,g,ink,hi):
        for i in range(26):
            r=R0(40+i);x,y=r.random()*Z,(i+.5)/26*Z*.90
            for o in(-Z,0,Z):cloud(d,x+o,y,Z*.034,1 if i%2 else -1,g,Z*.006)
        t=np.linspace(0,1,420);X=Z*(.12+1.28*t+.10*np.sin(t*15));Y=Z*(.20+.60*t+.045*np.sin(t*21))
        for o in(-Z,0,-2*Z):dragon(d,np.stack([X+o,Y],1),Z*.032,g,ink,hi)
        for o in(-Z,0,Z):pearl(d,Z*.02+o,Z*.10,Z*.022,hi,g)
        for i in range(9):
            for o in range(3):x=(i+.5*(o%2))/8*Z;y=Z*(.955-.022*o);d.arc([x-Z*.075,y-Z*.03,x+Z*.075,y+Z*.09],180,360,fill=g,width=int(Z*.006));d.arc([x-Z*.045,y-Z*.008,x+Z*.045,y+Z*.06],180,360,fill=g,width=int(Z*.005))
    return two(z,draw,bg,gold,8,3)
def cloudgold(z=512):
    """寶座、屏風：滿版雲龍金漆浮雕（四邊接得起來）"""
    Z=z*S_
    def draw(d,g,ink,hi):
        for i in range(5):
            for j in range(8):
                for ox in(-Z,0,Z):
                    for oy in(-Z,0,Z):cloud(d,(i+.5*(j%2)+.2)/5*Z+ox,(j+.3)/8*Z+oy,Z*.066,1 if (i+j)%2 else -1,g if (i+j)%3 else hi,Z*.019)
    return two(z,draw,'#a8742a','#eebc56',9,5)
def caihua(z=1024):
    """樑枋彩畫：四條，各佔 1/4 高；青綠底、瀝粉金線、枋心行龍；橫向可重複"""
    H=z//4*S_;W=z*S_;out=Image.new('RGB',(W,H*4));mm=Image.new('L',(W,H*4),0)
    BL,GR_,GO,WT,RD='#1f4e9a','#1f8a6a','#f0c050','#f2efe2','#b8301e'
    def flower(d,m,x,y,r,a,b):
        for q,c in((1.,a),(.80,b),(.58,a),(.36,b)):
            for i in range(10):g=i*math.tau/10;rr=r*q*.34;cx,cy=x+r*q*.72*math.cos(g),y+r*q*.72*math.sin(g);d.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=c,outline=WT,width=int(r*.045))
            d.ellipse([x-r*q*.74,y-r*q*.74,x+r*q*.74,y+r*q*.74],fill=c)
        for dd,c in((d,GO),(m,255)):dd.ellipse([x-r*.2,y-r*.2,x+r*.2,y+r*.2],fill=c)
    for k in range(4):
        im=Image.new('RGB',(W,H),BL if k%2==0 else GR_);d=ImageDraw.Draw(im);M=Image.new('L',(W,H),0);m=ImageDraw.Draw(M);A,B=(BL,GR_) if k%2==0 else (GR_,BL);y=H/2
        if k<3:
            X=lambda u:W*u
            for a,b,c in((0,.05,B),(.05,.065,WT),(.24,.255,WT),(.745,.76,WT),(.935,.95,WT),(.95,1.,B)):d.rectangle([X(a),0,X(b),H],fill=c)
            for x in(.15,.85):
                flower(d,m,X(x),y,H*.46,B,A)
                for s in(-1,1):flower(d,m,X(x+s*.088),y-H*.5,H*.34,A,B);flower(d,m,X(x+s*.088),y+H*.5,H*.34,A,B)
            q=[(X(.265),y),(X(.31),H*.08),(X(.69),H*.08),(X(.735),y),(X(.69),H*.92),(X(.31),H*.92)];d.polygon(q,fill=RD if k==1 else A)
            for dd,c in((d,GO),(m,220)):
                dd.line(q+q[:1],fill=c,width=int(H*.035),joint='curve')
                for a in(.05,.24,.76,.95):dd.line([(X(a),0),(X(a),H)],fill=c,width=int(H*.025))
                t=np.linspace(0,1,200)
                for s in(-1,1):
                    P=np.stack([W*(.5+s*(.045+.165*t)),y+H*.17*np.sin(t*9+1)],1);dragon(dd,P,H*.075,c,'#6a3a10' if dd is d else 90,None if dd is d else 255,(.3,.65),s)
                pearl(dd,W*.5,y,H*.09,c,WT if dd is d else 255)
                for s in(.02,.98):cloud(dd,X(s),y,H*.18,1,c,H*.03)
        else:                                          # 椽頭：綠底金回紋與藍底壽字圓點
            for i in range(16):
                x=(i+.5)*W/16
                for dd,g in((d,GO),(m,230)):
                    if dd is d:dd.rectangle([x-W/34,H*.04,x+W/34,H*.46],fill=GR_);dd.ellipse([x-W/34,H*.54,x+W/34,H*.54+W/17],fill='#1c3c80')
                    s=W/60;c=(x,H*.25);wd=int(s*.42)
                    for q in(1.,.5):dd.rectangle([c[0]-s*q,c[1]-s*q,c[0]+s*q,c[1]+s*q],outline=g,width=wd//2)
                    for u,v in((1,0),(-1,0),(0,1),(0,-1)):dd.line([(c[0]+u*s*.5,c[1]+v*s*.5),(c[0]+u*s,c[1]+v*s)],fill=g,width=wd//2)
                    c2=(x,H*.54+W/34);dd.ellipse([c2[0]-s,c2[1]-s,c2[0]+s,c2[1]+s],outline=g,width=wd//2)
                    for v in(-.45,0,.45):dd.line([(c2[0]-s*.6,c2[1]+v*s),(c2[0]+s*.6,c2[1]+v*s)],fill=g,width=wd//2)
                    dd.line([(c2[0],c2[1]-s*.7),(c2[0],c2[1]+s*.7)],fill=g,width=wd//2)
        for dd,c in((d,GO),(m,230)):
            for yy in(.012,.988):dd.line([(0,H*yy),(W,H*yy)],fill=c,width=int(H*.022))
        out.paste(im,(0,k*H));mm.paste(M,(0,k*H))
    a,n=gild(out.resize((z,z),Image.LANCZOS),mm.resize((z,z),Image.LANCZOS),5,7,.9);D=np.asarray(a,np.float32)/255;return im8(D*np.array([.94,.90,.86])),n
def tianhua(z=1024):
    """井口天花：2x2 格，綠支條、金圓光坐龍、四角雲"""
    Z=z*S_;q=Z//2;im=Image.new('RGB',(Z,Z),'#1c6a4e');M=Image.new('L',(Z,Z),0)
    for i in range(2):
        for j in range(2):
            x0,y0=i*q,j*q;cx,cy=x0+q/2,y0+q/2
            for dd,k in((ImageDraw.Draw(im),0),(ImageDraw.Draw(M),1)):
                g='#eebc50' if k==0 else 225;b=q*.075;fl=lambda c:c if k==0 else 0
                dd.rectangle([x0+b,y0+b,x0+q-b,y0+q-b],fill=fl('#2a7a58'),outline=g,width=int(q*.012));dd.rectangle([x0+b*1.5,y0+b*1.5,x0+q-b*1.5,y0+q-b*1.5],outline=g,width=int(q*.006))
                for sx in(-1,1):
                    for sy in(-1,1):cloud(dd,cx+sx*q*.31,cy+sy*q*.31,q*.055,sx,g,q*.011);dd.ellipse([cx+sx*q*.5-q*.05,cy+sy*q*.5-q*.05,cx+sx*q*.5+q*.05,cy+sy*q*.5+q*.05],fill=g)
                r=q*.325;dd.ellipse([cx-r,cy-r,cx+r,cy+r],fill=fl('#17386e'),outline=g,width=int(q*.022));t=np.linspace(0,1,260);R=q*(.05+.19*t);A=1.2+t*7.2;P=np.stack([cx+R*np.cos(A),cy+R*np.sin(A)],1);dragon(dd,P,q*.028,g,'#6a3a10' if k==0 else 80,'#f8dc90' if k==0 else 255,(.35,.55,.75),1)
    a,n=gild(im.resize((z,z),Image.LANCZOS),M.resize((z,z),Image.LANCZOS),6,9,.9);D=np.asarray(a,np.float32)/255;return im8(D*np.array([.95,.92,.86])),n
def ling(z=512):
    """三交六椀菱花窗格（去背）：紅漆木條、交點金釘"""
    Z=z*S_;im=Image.new('RGBA',(Z,Z),(150,38,26,0));d=ImageDraw.Draw(im);n=6;c=(168,42,28,255);h=(204,74,48,255);p=Z/n;w=int(Z*.013)
    for wd,cc in((w*2,c),(w,h)):
        for i in range(-n,2*n+1):
            for a in(1,-1):d.line([(i*p-Z*.5*a,-Z*.5+0),(i*p+Z*1.5*a,Z*1.5)] if a==1 else [(i*p+Z*.5,-Z*.5),(i*p-Z*1.5,Z*1.5)],fill=cc,width=wd)
            d.line([((i+.0)*p,0),((i+.0)*p,Z)],fill=cc,width=wd)
    for i in range(n+1):
        for j in range(2*n+1):
            x,y=(i+.0)*p,j*p;r=p*.21
            for k in range(6):a=k*math.pi/3+math.pi/6;e=(x+r*math.cos(a),y+r*math.sin(a));s=r*.52;d.ellipse([e[0]-s,e[1]-s,e[0]+s,e[1]+s],fill=c)
            s=r*.30;d.ellipse([x-s,y-s,x+s,y+s],fill=(236,186,84,255))
    im=im.resize((z,z),Image.LANCZOS);b=im.split()[3];bg=Image.new('RGB',(z,z),(158,42,28));bg.paste(im,(0,0),b);H=blur(np.asarray(b,np.float32)/255,1.);return bg,nor(H,5),b
def panel(z=512):
    """隔扇下面的裙板：紅漆、金如意雲與團龍"""
    Z=z*S_
    def draw(d,g,ink,hi):
        d.rectangle([Z*.05,Z*.05,Z*.95,Z*.95],outline=g,width=int(Z*.012));d.rectangle([Z*.085,Z*.085,Z*.915,Z*.915],outline=g,width=int(Z*.006));t=np.linspace(0,1,260);R=Z*(.05+.24*t);A=.6+t*7.4;dragon(d,np.stack([Z/2+R*np.cos(A),Z/2+R*np.sin(A)],1),Z*.036,g,ink,hi,(.35,.55,.75))
        for sx in(-1,1):
            for sy in(-1,1):cloud(d,Z*(.5+sx*.33),Z*(.5+sy*.35),Z*.05,sx,g,Z*.011)
    return two(z,draw,'#9a2618','#e6b048',7,11)
def glaze(base='#e0a020',z=1024,n=6,m=5):
    """琉璃瓦：直的筒瓦一壟一壟，一節一節相疊；v 往上"""
    y,x=np.mgrid[0:z,0:z]/z;u=(x*n)%1;v=((1-y)*m)%1;tube=np.sqrt(np.clip(1-((u-.5)/.27)**2,0,1));pan=.25*np.cos((u)*math.tau)**2*(np.abs(u-.5)>.27);h=np.where(np.abs(u-.5)<.27,tube*1.0+.18*(1-v),.05+pan*.0+.16*((1-(v*2)%1))-.0)
    r=R0(3);t=r.random((m*2,n*2));T=t[np.floor((1-y)*m).astype(int),np.floor(x*n*2-.0).astype(int)%(n*2)];f=fbm(z,6,5,4);k=.40+.62*np.clip(h,0,1);jt=np.where(np.abs(u-.5)<.27,np.clip(v/.05,0,1),1);k*=.55+.45*jt;c=C(base)*(k*(.82+.30*T)*(1+.14*f))[...,None];dk=np.clip(f*2.4-.75,0,1)[...,None]*.5;c=c*(1-dk)+C('#5a4a20')*dk*.8;return im8(c),nor(blur(h.astype(np.float32),1.2),14)
def goldbrick(z=1024):
    """金磚：近黑的灰磚，磨得很亮"""
    a,n=ashlar('#5c5852',21,3,3,z,1.6,.10,.35,.02);D=np.asarray(a,np.float32)/255;y,x=np.mgrid[0:z,0:z]/z;return im8(D),n
def redwall(z=1024):
    f=fbm(z,7,3,31);g=fbm(z,6,5,32,3.,.6);s=np.clip(g*1.6-.35,0,1)*.32;c=C('#a83a28')*(1+.14*f)[...,None];c=c*(1-s[...,None])+C('#c87860')*s[...,None];return im8(c),nor(f*.5+fbm(z,4,30,33)*.4,2.5)
def carpet(z=1024):
    """正殿地毯：寶藍地金團龍、回紋邊；整張鋪一次"""
    im,d=cv(z,z,'#8a1f1c');Z=z*S_;go='#d8a848'
    d.rectangle([Z*.03,Z*.03,Z*.97,Z*.97],fill='#d8b468');d.rectangle([Z*.045,Z*.045,Z*.955,Z*.955],fill='#20407c');q=Z*.0455
    for i in range(20):
        for s in range(4):
            x,y=Z*.045+i*q,Z*.05
            P=[(0,.8),(0,.0),(.8,0),(.8,.6),(.3,.6),(.3,.3)];pp=[(x+a*q*.95,y+b*q*.9) for a,b in P];rot={0:lambda p:p,1:lambda p:(Z-p[1],p[0]),2:lambda p:(Z-p[0],Z-p[1]),3:lambda p:(p[1],Z-p[0])}[s];d.line([rot(p) for p in pp],fill=go,width=int(Z*.004))
    d.rectangle([Z*.10,Z*.10,Z*.90,Z*.90],fill='#c89a4a');d.rectangle([Z*.108,Z*.108,Z*.892,Z*.892],fill='#a83022')
    for i in range(7):
        for j in range(7):cloud(d,Z*(.16+.115*i),Z*(.16+.115*j),Z*.020,1 if (i+j)%2 else -1,'#c88a44',Z*.0045)
    d.ellipse([Z*.27,Z*.27,Z*.73,Z*.73],fill='#20407c',outline=go,width=int(Z*.012));t=np.linspace(0,1,300);R=Z*(.04+.135*t);A=2+t*7.6;dragon(d,np.stack([Z/2+R*np.cos(A),Z/2+R*np.sin(A)],1),Z*.018,go,'#7a4a12','#f0d080',(.35,.55,.75))
    for sx in(-1,1):
        for sy in(-1,1):t=np.linspace(0,1,150);dragon(d,np.stack([Z*(.5+sx*(.20+.14*t)),Z*(.5+sy*(.345+.022*np.sin(t*9)))],1),Z*.0085,go,'#7a4a12','#f0d080',(.3,.6))
    a=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;g=blur(R0(4).random((z,z)),.8);g=(g-g.mean())/g.std();y=np.arange(z);w=np.sin(y*1.6)[:,None]*.5;return im8(a*(1+.06*g+.03*w+.07*fbm(z,5,4,6))[...,None]),nor(g*.6+w*.5,1.2)
def rail(z=1024):
    """漢白玉：上半＝欄板（淨瓶雲紋），下半＝御路雲龍浮雕"""
    Z=z*S_;M=Image.new('L',(Z,Z),0);d=ImageDraw.Draw(M);h=Z//2
    d.rectangle([Z*.03,h*.56,Z*.97,h*.95],outline=235,width=int(Z*.012));d.rectangle([Z*.07,h*.62,Z*.93,h*.89],fill=70)
    for i in range(5):cloud(d,Z*(.15+.175*i),h*.735,Z*.036,1 if i%2 else -1,230,Z*.010)
    d.rectangle([0,h*.02,Z,h*.13],fill=220);d.rectangle([0,h*.15,Z,h*.18],fill=150)
    for i in range(3):
        x=Z*(.17+.33*i);d.polygon([(x-Z*.03,h*.18),(x+Z*.03,h*.18),(x+Z*.014,h*.30),(x+Z*.05,h*.42),(x+Z*.03,h*.55),(x-Z*.03,h*.55),(x-Z*.05,h*.42),(x-Z*.014,h*.30)],fill=235)
        for s in(-1,1):cloud(d,x+s*Z*.062,h*.27,Z*.026,s,215,Z*.009)
    t=np.linspace(0,1,320);d.rectangle([0,h,Z,Z],fill=30)
    for i in range(8):
        for j in range(4):cloud(d,Z*(i+.5*(j%2)+.2)/8,h*(1.12+.24*j),Z*.026,1 if (i+j)%2 else -1,150,Z*.007)
    for s in(-1,1):dragon(d,np.stack([Z*(.5+s*(.09+.33*t)),h*(1.48+.24*np.sin(t*8+.6))],1),Z*.026,245,120,205,(.25,.5,.75),s)
    pearl(d,Z*.5,h*1.42,Z*.024,255,210);d.rectangle([0,h*1.0,Z,h*1.03],fill=235);d.rectangle([0,h*1.97,Z,h*2],fill=235)
    m=blur(np.asarray(M.resize((z,z),Image.LANCZOS),np.float32)/255,1.4);ao=np.clip(.70+.36*m-.5*(blur(m,9)-m),.4,1.1);f=fbm(z,7,4,51);g=np.clip(fbm(z,5,4,52,1.,2.4)*1.8-.45,0,1);c=C('#e4dfd2')*(ao*(1+.07*f))[...,None];c=c*(1-.35*g[...,None])+C('#a49a86')*.35*g[...,None];return im8(c),nor(m*1.3+f*.12,12)
def porcelain(z=1024):
    """16 種瓷瓶、罐子的釉彩（4x4，每格包一圈）"""
    q=z//4*S_;im=Image.new('RGB',(z*S_,z*S_));K=[('#f1f0e8','b'),('#f1f0e8','b2'),('#f3ecd6','p'),('#1c2f7a','g'),('#a3201a','n'),('#f0b820','d'),('#8fc0a6','n'),('#f4f1e6','r'),('#3a9aa0','c'),('#2a3f8c','c'),('#efe9d8','l'),('#5a1f2a','n'),('#d9e4dc','n'),('#f2b8b0','p'),('#7a3a1a','g'),('#e9e4d2','k')]
    for i,(bg,k) in enumerate(K):
        t=Image.new('RGB',(q,q),bg);d=ImageDraw.Draw(t);r=R0(i+3);B='#1f3f96'
        def band(y,h,c,n=12):
            d.rectangle([0,q*y,q,q*(y+h)],outline=c,width=max(2,int(q*.008)))
            for a in range(n):x=(a+.5)/n*q;d.polygon([(x-q*.03,q*(y+h)),(x,q*y),(x+q*.03,q*(y+h))],fill=c)
        def vine(c1,c2,n=3):
            P=[(x/40*q,q*(.47+.09*math.sin(x/40*math.tau*n/1.))) for x in range(41)];d.line(P,fill=c1,width=int(q*.012))
            for a in range(n*2):
                x=(a+.5)/(n*2)*q;y=q*(.47+(.10 if a%2 else -.10))
                for ox in(-q,0,q):
                    for p in range(9):_leaf(d,x+ox,y,p*.7,q*.075,q*.022,c2)
                    d.ellipse([x+ox-q*.022,y-q*.022,x+ox+q*.022,y+q*.022],fill=c1)
                    for p in range(4):_leaf(d,x+ox+q*.05*(p-1.5),q*.47,(1 if p%2 else -1)*1.1,q*.07,q*.018,c1)
        if k in('b','b2','r','l'):c={'r':'#b02a1e','l':'#7a8a3a'}.get(k,B);band(.03,.09,c);band(.80,.13,c,8);vine(c,c,2 if k!='b2' else 3);d.line([(0,q*.17),(q,q*.17)],fill=c,width=int(q*.012));d.line([(0,q*.77),(q,q*.77)],fill=c,width=int(q*.012))
        elif k=='p':
            band(.03,.07,'#c88a30');band(.85,.1,'#3a7a6a',10);B_=_bez([(0,q*.7),(q*.3,q*.5),(q*.5,q*.75),(q,q*.3)],50);d.line([tuple(p) for p in B_],fill='#5a3a22',width=int(q*.022))
            for a in range(26):
                p=B_[int(r.random()*49)];x,y=p+r.normal(size=2)*q*.06
                for g in range(5):_leaf(d,x,y,g*1.257,q*.034,q*.014,['#e0506a','#f08aa0','#ffffff'][a%3])
        elif k=='g':
            for a in range(5):
                for b in range(5):cloud(d,q*(a+.5*(b%2)+.2)/5,q*(b+.3)/5,q*.055,1 if a%2 else -1,'#e6b850',q*.012)
        elif k=='d':t_=np.linspace(0,1,200);dragon(d,np.stack([q*(.1+.8*t_),q*(.5+.17*np.sin(t_*8))],1),q*.036,'#2a7a4a','#1a3a20','#4aa060',(.3,.6))
        elif k=='c':
            for a in range(14):
                for b in range(14):curl(d,q*(a+.5)/14,q*(b+.5)/14,q*.026,1 if (a+b)%2 else -1,'#e0b458',q*.006,1.2)
            for a in range(4):
                for g in range(8):_leaf(d,q*(a+.5)/4,q*.45,g*.785,q*.10,q*.032,['#d84a38','#f0c040','#f2efe2','#2a8a5a'][a],'#e0b458',3)
        elif k=='k':
            for a in range(26):P=[(r.random()*q,r.random()*q)];[P.append((P[-1][0]+r.normal()*q*.07,P[-1][1]+r.normal()*q*.07)) for _ in range(7)];d.line(P,fill='#8a8068',width=int(q*.004))
        im.paste(t,(i%4*q,i//4*q))
    return im.resize((z,z),Image.LANCZOS)
def landscape(z=1024):
    """水墨山水與花鳥：左上、右上山水，左下竹，右下梅；當掛軸、屏風心"""
    o=Image.new('RGB',(z,z));h=z//2
    for k in range(2):
        f=fbm(z,7,3,61+k);y,x=np.mgrid[0:h*2,0:h*2]/(h*2);c=np.zeros((h*2,h*2,3),np.float32)+C('#d8c49a')*(1+.06*f)[...,None]
        for i in range(7):
            b=.30+.10*i;rg=b-.20*np.exp(-((x[0]-(.25+.55*((i*.37+k*.4)%1)))/.13)**2)*(1.35-.11*i)-.05*np.interp(x[0]*8+i*3,np.arange(20),R0(i+k*9).random(20));m=y>rg[None];dd=np.clip((y-rg[None])/.17,0,1);ink=(1-dd)*(.30+.07*i)*(1+.9*f+.7*fbm(z,6,6,70+i,2.,.7));c=np.where(m[...,None],c*(1-np.clip(ink,0,.86))[...,None]*(np.array([.96,1.0,.98]) if i%2 else 1),c)
        t=im8(c);d=ImageDraw.Draw(t);r=R0(80+k)
        for i in range(34):
            x0,y0=r.random()*h*2,h*2*(.66+.30*r.random());s=16+24*r.random();d.line([(x0,y0),(x0+4,y0-s*1.6)],fill='#2c261c',width=4)
            for j in range(5):a=y0-s*(.6+.25*j);w=s*(.6-.08*j);d.ellipse([x0-w,a-s*.12,x0+w,a+s*.12],fill='#3a4030')
        for i in range(3):x0,y0=h*2*(.2+.3*i),h*2*(.72+.06*(i%2));d.polygon([(x0-26,y0),(x0,y0-22),(x0+26,y0)],fill='#4a3a28');d.rectangle([x0-18,y0,x0+18,y0+20],outline='#3a2c1c',width=3)
        d.rectangle([h*1.74,h*.14,h*1.82,h*.22],fill='#b03020');o.paste(t.resize((h,h),Image.LANCZOS),(k*h,0))
    for k in range(2):
        f=fbm(z,6,3,90+k);t=im8(np.zeros((z,z,3),np.float32)+C(('#dccaa2','#e2d4b2')[k])*(1+.07*f)[...,None]);d=ImageDraw.Draw(t);r=R0(95+k)
        if k==0:
            for i in range(6):
                x0=z*(.12+.15*i);tone=int(30+60*r.random());c=(tone,tone+8,tone)
                for j in range(8):y0=z-j*z*.13;d.line([(x0+j*6*(i-2.5),y0),(x0+(j+1)*6*(i-2.5),y0-z*.122)],fill=c,width=int(15-6*(i%3)))
                for j in range(22):a=r.random()*1.9+.6;_leaf(d,x0+r.normal()*z*.05,r.random()*z*.8,a,z*.10,z*.011,c)
        else:
            for q in range(3):
                B_=_bez([(z*(.9-.1*q),z),(z*(.7-.2*q),z*.7),(z*(.8-.1*q),z*.4),(z*(.2+.1*q),z*(.12+.22*q))],60);d.line([tuple(p) for p in B_],fill='#3c2a1c',width=26-7*q,joint='curve')
                for a in range(34):
                    x0,y0=B_[int(8+r.random()*51)]+r.normal(size=2)*z*.035
                    for g in range(5):_leaf(d,x0,y0,g*1.257+a,z*.026,z*.012,('#c8303a','#e0606a')[a%2])
                    d.ellipse([x0-5,y0-5,x0+5,y0+5],fill='#f2d060')
        d.rectangle([z*.07,z*.07,z*.11,z*.12],fill='#b03020');o.paste(t.resize((h,h),Image.LANCZOS),(k*h,h))
    return o
def plaque(z=1024):
    """四塊匾額，各佔 1/4 高；最後一塊是壽字紋織錦"""
    im,d=cv(z,z,'#1a2c6a');Z=z*S_;h=Z//4
    for i,(t,bg) in enumerate((('正大光明','#1c1a18'),('萬古長春','#1c3a7a'),('勤學致遠','#1c1a18'))):
        d.rectangle([0,i*h,Z,i*h+h],fill=bg);f=FT(h*.60)
        for j,q in enumerate(t):d.text((Z*(.155+.23*j),i*h+h*.49),q,font=f,fill='#ecc05a',anchor='mm')
        d.rectangle([Z*.494,i*h+h*.05,Z*.506,i*h+h*.05+2],fill=bg);d.rectangle([Z*.480,i*h+h*.03,Z*.52,i*h+h*.13],fill='#b03020') if i<2 else 0
    d.rectangle([0,3*h,Z,Z],fill='#e0b03a')
    for i in range(8):
        for j in range(2):
            x,y=(i+.25+.5*(j%2))/8*Z,3*h+h*(.25+.5*j);r=h*.19;d.ellipse([x-r,y-r,x+r,y+r],outline='#a8501c',width=int(h*.02))
            for v in(-.5,-.17,.17,.5):d.line([(x-r*.6,y+v*r),(x+r*.6,y+v*r)],fill='#a8501c',width=int(h*.022))
            d.line([(x,y-r*.75),(x,y+r*.75)],fill='#a8501c',width=int(h*.022))
    return im.resize((z,z),Image.LANCZOS)
def books(z=512):
    """線裝書函套：4x4"""
    q=z//4*S_;im=Image.new('RGB',(z*S_,z*S_));CO=['#24427a','#2a4a86','#7a2a22','#3a5a3a','#8a6a2a','#1c2f5a','#5a2a4a','#2a5a62']
    for i in range(16):
        t=Image.new('RGB',(q,q),CO[i%8]);d=ImageDraw.Draw(t);d.rectangle([q*.06,q*.08,q*.24,q*.74],fill='#ece2c4',outline='#4a3a24',width=4)
        for j in range(4+i%2):d.line([(q*.11,q*(.16+.11*j)),(q*.19,q*(.13+.11*j))],fill='#2a2018',width=7);d.line([(q*.15,q*(.11+.11*j)),(q*.15,q*(.20+.11*j))],fill='#2a2018',width=6)
        d.line([(q*.90,0),(q*.90,q)],fill='#e8dcc0',width=5)
        for j in range(4):d.line([(q*.90,q*(.14+.24*j)),(q,q*(.14+.24*j))],fill='#e8dcc0',width=5)
        im.paste(t,(i%4*q,i//4*q))
    a=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;return im8(a*(1+.10*fbm(z,6,20,3))[...,None])
def pebble(z=1024):
    """御花園的石子路：灰石子裡嵌花"""
    r=R0(8);n=46;y,x=np.mgrid[0:z,0:z]/z*n;P=(np.stack(np.meshgrid(np.arange(n),np.arange(n)),-1)+.15+.7*r.random((n,n,2)));gx,gy=np.floor(x).astype(int),np.floor(y).astype(int);b=np.full((z,z),9.,np.float32);b2=b.copy();ID=np.zeros((z,z,2),int)
    for i in(-1,0,1):
        for j in(-1,0,1):
            cx,cy=(gx+i)%n,(gy+j)%n;p=P[cy,cx];dx=p[...,0]+(gx+i-cx)-x;dy=p[...,1]+(gy+j-cy)-y;d=np.hypot(dx,dy);m=d<b;b2=np.where(m,b,np.minimum(b2,d));ID[m]=np.stack([cx,cy],-1)[m];b=np.minimum(b,d)
    e=np.clip((b2-b)*2.6,0,1);h=np.sqrt(e);cx,cy=(ID[...,0]+.5)/n,(ID[...,1]+.5)/n;t=r.random((n,n))[ID[...,1],ID[...,0]];u,v=(cx*2)%1-.5,(cy*2)%1-.5;R=np.hypot(u,v);A=np.arctan2(v,u);fl=R<.27*(.72+.28*np.cos(A*6));ring=(np.abs(R-.40)<.035);c=np.where(fl[...,None],C('#a8503c'),np.where(ring[...,None],C('#e6e0d0'),C('#6d7476')));c=c*(.72+.5*t)[...,None]*(.35+.65*h)[...,None]*(1+.1*fbm(z,6,5,2))[...,None];return im8(c),nor(h,7)
def pond(z=512):
    """荷塘水面：深綠、天光倒影、浮萍"""
    f=fbm(z,6,3,5,1.,2.);g=fbm(z,5,6,6,1.,3.);c=C('#2c4a44')*(1+.22*f)[...,None]+C('#a8c4cc')*np.clip(g*.8,0,.5)[...,None]*.55;im=im8(c);d=ImageDraw.Draw(im);r=R0(4)
    for i in range(190):x,y=r.random(2)*z;s=1.5+2.5*r.random();d.ellipse([x-s,y-s,x+s,y+s],fill=('#6f8a3a','#88a04a')[i%2])
    return im,nor(g+f*.6,3)
def lotus(z=512):
    """左上荷葉、右上荷花（側面）、左下花瓣、右下竹葉叢；去背"""
    Z=z*S_;h=Z//2;im=Image.new('RGBA',(Z,Z),(80,120,60,0));d=ImageDraw.Draw(im);c=h/2
    P=[(c+h*.46*(1+.035*math.sin(a*9))*math.cos(a),c+h*.46*(1+.035*math.sin(a*7))*math.sin(a)) for a in np.linspace(.12,math.tau-.12,70)]+[(c+h*.05,c)];d.polygon(P,fill=(74,122,62,255))
    for i in range(18):a=.2+i*(math.tau-.4)/17;d.line([(c,c),(c+h*.43*math.cos(a),c+h*.43*math.sin(a))],fill=(134,172,98,255),width=6);d.arc([c-h*.3,c-h*.3,c+h*.3,c+h*.3],0,360,fill=(84,134,70,255),width=3)
    d.ellipse([c-18,c-18,c+18,c+18],fill=(168,196,120,255));x,y=h*1.5,h*.80
    for a,l,w,col in[(q,h*.62,h*.12,(240,176,190,255)) for q in(-2.5,-.64,-2.05,-1.1)]+[(q,h*.66,h*.13,(248,206,214,255)) for q in(-1.85,-1.3)]+[(-1.57,h*.64,h*.15,(252,226,230,255)),(-2.3,h*.44,h*.11,(236,150,170,255)),(-.84,h*.44,h*.11,(236,150,170,255))]:_leaf(d,x,y,a,l,w,col,(214,110,138,255),4)
    _leaf(d,h*.5,h*1.95,-1.57,h*.9,h*.22,(244,184,196,255),(214,110,138,255),5);r=R0(6)
    for i in range(44):a=r.random()*6.28;q=h*.30*r.random();k=.7+.5*r.random();_leaf(d,h*1.5+q*math.cos(a),h*1.5+q*math.sin(a),1.0+r.random()*1.2,h*.24,h*.026,(int(84*k),int(136*k),int(58*k),255))
    return im.resize((z,z),Image.LANCZOS)
def needles(z=512):
    """松針：一叢一叢往外散（去背）"""
    Z=z*3;im=Image.new('RGBA',(Z,Z),(52,92,50,0));d=ImageDraw.Draw(im);r=R0(17)
    for i in range(34):
        a=r.random()*6.283;l=Z*.33*r.random()**.55;x,y=Z/2+l*math.cos(a),Z/2+l*math.sin(a);d.line([(Z/2,Z/2),(x,y)],fill=(92,72,50,255),width=11)
        for j in range(30):
            b=r.random()*6.283;L=Z*(.075+.055*r.random());k=.62+.75*r.random();d.line([(x,y),(x+L*math.cos(b),y+L*math.sin(b))],fill=(int(92*k),int(146*k),int(66*k),255),width=8)
    return im.resize((z,z),Image.LANCZOS)
def skypal(im):
    """遠方一層一層的宮殿屋頂剪影"""
    z=im.size[0];d=ImageDraw.Draw(im)
    for q,(y0,s,c1,c2,n) in enumerate(((.735,.10,'#b9a27a','#a88a78',5),(.76,.15,'#c08a34','#94503c',3))):
        for i in range(n+1):
            x=z*(i+.5*(q%2)+.15)/n;w=z*s;y=z*y0
            for lv,(k,dy) in enumerate(((1.,0),(.72,-.052*s/.1))):
                Y=y+dy*z;W=w*k;B=[(x-W,Y),(x-W*.93,Y-z*.004),(x-W*.62,Y-z*.022*s/.1),(x+W*.62,Y-z*.022*s/.1),(x+W*.93,Y-z*.004),(x+W,Y)];d.polygon(B,fill=c1);d.rectangle([x-W*.8,Y,x+W*.8,Y+z*.030*s/.1],fill=c2)
            d.rectangle([x-w*.9,y+z*.03,x+w*.9,z],fill=c2)
        d.rectangle([0,z*(y0+.035),z,z],fill='#a08a70' if q==0 else '#8a4a38')
    m=im.crop((0,int(z*.60),z,z)).filter(ImageFilter.GaussianBlur(1.4));im.paste(m,(0,int(z*.60)))
if __name__=='__main__':
    A=[pillar()[0],cloudgold()[0],caihua()[0],tianhua()[0],ling()[0],panel()[0],glaze()[0],goldbrick()[0],redwall()[0],carpet()[0],rail()[0],porcelain(),landscape(),plaque(),books(),pebble()[0],pond()[0],lotus().convert('RGB')];o=Image.new('RGB',(6*400,1200))
    for i,a in enumerate(A):o.paste(a.resize((394,394),Image.LANCZOS),(i%6*400,i//6*400))
    o.save('p8.jpg',quality=90)
