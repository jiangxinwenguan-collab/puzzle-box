# 雕像館、埃及館、繪畫館加的花紋：砌石、窗、樹葉（全部自己畫）
from pat2 import *
from pat2 import _glyph
def ashlar(col,seed,nx=2,ny=6,z=1024,gap=2.2,var=.09,deep=.5,warm=.03):
    """一塊一塊砌起來的石牆／石板：每塊深淺、色溫都不一樣，縫是凹的"""
    r=R0(seed);y,x=np.mgrid[0:z,0:z]/z;row=np.floor(y*ny).astype(int);sh=np.where(row%2==1,.5/nx,0.);u=(x+sh)%1;c=np.floor(u*nx).astype(int);fu=u*nx-c;fv=y*ny-row
    v=(r.random((ny,nx))-.5)[row,c];t=(r.random((ny,nx))-.5)[row,c];dx=np.minimum(fu,1-fu)*z/nx;dy=np.minimum(fv,1-fv)*z/ny;d=np.minimum(dx,dy);j=np.clip((d-gap*.5)/gap,0,1)
    f=fbm(z,7,4,seed);g=fbm(z,4,30,seed+3);pit=blur(r.random((z,z)),1.3);pit=(pit-pit.mean())/pit.std();p=np.clip((pit-1.7)*.8,0,1)
    k=1+var*2*v+.07*f+.05*g-.16*p;a=C(col)*k[...,None]*(1+np.stack([t,t*0,-t*1.6],-1)*warm*2);a=a*(.62+.38*j[...,None])
    return im8(a),nor(f*.7+g*.8-p*1.2+j*deep*6,1.6)
def pane(z=512,cols=2,rows=5):
    """關著的高窗：木格子、玻璃上淡淡的天光、裡面半拉的簾子"""
    y,x=np.mgrid[0:z,0:z]/z;f=fbm(z,4,3,8);sky=np.clip(1-y*1.1+.5*f,0,1)[...,None];c=C('#20262b')*(1-sky)+C('#7d929f')*sky;cu=(y<.42)&(np.abs(x-.5)>.02);c=np.where(cu[...,None],C('#b9ad95')*(.72+.12*np.sin(x*150)+.1*f)[...,None],c)
    m=(np.abs(x-.5)<.022)|(x<.04)|(x>.96)|(y<.02)|(y>.98)
    for i in range(1,cols*2):m|=np.abs(x-i/(cols*2))<.010
    for i in range(1,rows):m|=np.abs(y-i/rows)<.0075
    h=blur(m.astype(np.float32),1.5);c=np.where(m[...,None],C('#5d5346')*(1+.2*f)[...,None],c);return im8(c),nor(h*3,1.5)
def leaves(z=512,seed=3,n=46,cols=('#2f5a24','#3f7030','#54883a','#6d9a48')):
    """一小叢樹葉（去背）"""
    S=3;im=Image.new('RGBA',(z*S,z*S),(60,95,45,0));d=ImageDraw.Draw(im);r=R0(seed);o=z*S/2
    for i in range(9):
        a=r.random()*6.283;l=z*S*.36*r.random()**.5;d.line([(o,o),(o+l*math.cos(a),o+l*math.sin(a))],fill=(88,72,48,255),width=S*3)
    for i in range(n):
        a=r.random()*6.283;l=z*S*.37*r.random()**.6;cx,cy=o+l*math.cos(a),o+l*math.sin(a);b=a+(r.random()-.5)*1.8;L=z*S*(.085+.05*r.random());W=L*.36;q=[(cx+L*(t-.3)*math.cos(b)-s*W*math.sin(math.pi*t)**.8*math.sin(b)*(1-.3*t),cy+L*(t-.3)*math.sin(b)+s*W*math.sin(math.pi*t)**.8*math.cos(b)*(1-.3*t)) for s in(1,-1) for t in (np.linspace(0,1,10) if s==1 else np.linspace(1,0,10))]
        c=C(cols[int(r.random()*len(cols))])*(.75+.45*r.random());c=tuple(int(min(255,v*255)) for v in c);d.polygon(q,fill=(*c,255));e=tuple(int(min(255,v*1.28+8)) for v in c);d.line([(cx-L*.3*math.cos(b),cy-L*.3*math.sin(b)),(cx+L*.62*math.cos(b),cy+L*.62*math.sin(b))],fill=(*e,255),width=S*2)
    im=im.resize((z,z),Image.LANCZOS);return im
def _glyph_band(d,r,x0,y0,x1,y1,s,cols):
    x=x0
    while x+s<=x1:_glyph(d,int(r.integers(0,10)),x+s*.08,y0+(y1-y0-s*.84)/2,s*.84,cols[int(r.integers(0,len(cols)))]);x+=s
def faience(z=512):
    """亮藍釉彩瓶：黑線花紋"""
    f=fbm(z,5,3,51);a=C('#1f86b8')*(1+.28*f)[...,None];im=im8(a);d=ImageDraw.Draw(im);k='#0d2436';r=R0(4)
    for y in(22,70,300,312,470):d.line([(0,y),(z,y)],fill=k,width=5)
    for i in range(32):d.line([(i*16+8,28),(i*16+8,64)],fill=k,width=5)
    for i in range(4):d.rectangle([i*128+18,92,i*128+104,284],outline=k,width=5);_glyph_band(d,r,i*128+30,100,i*128+100,160,60,[k]);_glyph_band(d,r,i*128+30,160,i*128+100,220,60,[k]);_glyph_band(d,r,i*128+30,220,i*128+100,280,60,[k])
    for i in range(16):d.polygon([(i*32,320),(i*32+32,320),(i*32+16,400)],outline=k);d.arc([i*32,390,i*32+32,460],0,180,fill=k,width=4)
    return im,nor(blur(R0(8).random((z,z)),3)*.6,2)
def stars(z=512):
    """墓室天花板：深藍底、黃星星"""
    f=fbm(z,5,4,61);im=im8(C('#1c2f55')*(1+.30*f)[...,None]);d=ImageDraw.Draw(im);n=6;s=z/n
    for j in range(n):
        for i in range(n):
            x,y=(i+.5)*s,(j+.5)*s;P=[(x+math.cos(a*math.pi/5-1.57)*(s*.30 if a%2==0 else s*.10),y+math.sin(a*math.pi/5-1.57)*(s*.30 if a%2==0 else s*.10)) for a in range(10)];d.polygon(P,fill='#d6a93f');d.ellipse([x-4,y-4,x+4,y+4],fill='#a8402a')
    return im,nor(f,2)
def tomb(z=1024):
    """墓室彩繪牆：下面是門面紋、中間一排側面走路的人和供桌、上面文字與彩帶（自己畫的，不是哪一幅的臨摹）"""
    S=2;Z=z*S;f=fbm(z,6,4,71);base=C('#d9bd84')*(1+.10*f)[...,None];im=im8(base).resize((Z,Z));d=ImageDraw.Draw(im);r=R0(17);u=Z/1024;INK='#2b2119';RD,BL,GN,YE,WH=('#9c3a22','#235a86','#3a7250','#d49b32','#efe4c6')
    R=lambda x0,y0,x1,y1,c,o=None:d.rectangle([x0*u,y0*u,x1*u,y1*u],fill=c,outline=o,width=int(3*u))
    for y0,y1 in((20,46),(300,322),(700,722)):           # 彩色方塊帶
        R(0,y0,1024,y1,INK)
        for i in range(32):R(i*32+3,y0+4,i*32+29,y1-4,(BL,YE,GN,WH,RD,YE)[i%6] if i%6<5 else WH)
    for i in range(64):                                    # 頂上的尖穗紋
        c=(BL,RD,GN)[i%3];d.polygon([((i*16+x)*u,y*u) for x,y in((2,0),(14,0),(11,14),(8,19),(5,14))],fill=c)
    for j in range(3):
        for i in range(13):
            if j==0:R(i*80-2,56,i*80+2,292,INK)
        _glyph_band(d,r,6*u,(60+j*78)*u,1020*u,(134+j*78)*u,80*u,[INK,RD,BL,GN])
    def man(x,k_):                                         # 側面走路的人
        c=(RD,'#b5673a')[k_%2];y=690;q=lambda P,cc:d.polygon([((x+a)*u,(y+b)*u) for a,b in P],fill=cc,outline=INK)
        q([(-34,0),(-6,0),(-12,-14),(-8,-120),(-34,-120)],c);q([(18,0),(50,0),(40,-14),(14,-120),(-14,-120)],c);q([(-44,-86),(38,-86),(20,-196),(-26,-196)],WH);d.line([((x-4)*u,(y-190)*u),((x+22)*u,(y-88)*u)],fill=INK,width=int(3*u));q([(-26,-196),(20,-196),(42,-290),(-46,-290)],c);q([(-46,-290),(42,-290),(30,-306),(-32,-306)],(BL,GN)[k_%2])
        q([(42,-288),(56,-270),(84,-216),(120,-238),(126,-226),(82,-196),(40,-250)],c);q([(-46,-288),(-60,-262),(-58,-180),(-44,-180),(-40,-250)],c);q([(-10,-300),(12,-300),(10,-326),(-10,-326)],c);d.ellipse([(x-26)*u,(y-372)*u,(x+26)*u,(y-316)*u],fill=c,outline=INK);q([(-30,-306),(-12,-306),(-8,-350),(24,-356),(10,-378),(-22,-374),(-34,-346)],INK);d.ellipse([(x+6)*u,(y-350)*u,(x+18)*u,(y-343)*u],fill=WH,outline=INK);q([(24,-346),(33,-334),(24,-330)],c)
        _glyph(d,(4,2,5)[k_%3],(x+96)*u,(y-290)*u,52*u,(GN,BL,YE)[k_%3])
    for i in range(4):man(90+i*256,i)
    for i in range(4):x=212+i*256;R(x-30,612,x+34,622,YE,INK);R(x-4,622,x+8,690,YE,INK);[d.ellipse([(x-28+a*20)*u,(596-(a%2)*8)*u,(x-8+a*20)*u,614*u],fill=(RD,GN,YE)[a],outline=INK) for a in range(3)]
    for i in range(8):                                    # 門面紋
        x=i*128;R(x,736,x+128,1010,(YE,WH)[i%2],INK)
        for a,c in((14,RD),(30,BL),(46,GN)):R(x+a,750+a*.6,x+128-a,1010,c,INK)
        R(x+56,800,x+72,1010,INK)
    R(0,1008,1024,1024,INK);a=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;w_=np.clip(.5+1.5*fbm(z,5,5,81),0,1)[...,None];ch=np.clip((blur(R0(9).random((z,z)),2.2)-.5)*30-2.2,0,1)[...,None];a=a*(1-.22*w_)+base*.22*w_;a=a*(1-ch)+C('#cdb48a')*ch;return im8(a),nor(f*.8-ch[...,0]*1.5,1.6)
def redcove(z=1024):
    """紅廳的弧形天花板：暗紅底、金色花綵、卷草和圓徽（自己畫的）"""
    S=2;Z=z*S;f=fbm(z,6,4,91);im=im8(C('#5e1f22')*(1+.14*f)[...,None]).resize((Z,Z));d=ImageDraw.Draw(im);u=Z/1024;G1,G2,G3='#c99a45','#8d6428','#e6c27a'
    def leaf(x,y,a,l,w_,c):
        q=[(x+l*t*math.cos(a)-s*w_*math.sin(math.pi*t)*math.sin(a),y+l*t*math.sin(a)+s*w_*math.sin(math.pi*t)*math.cos(a)) for s in(1,-1) for t in(np.linspace(0,1,8) if s==1 else np.linspace(1,0,8))];d.polygon([(p*u,q_*u) for p,q_ in q],fill=c)
    def scroll(x,y,a,r,t,sg):
        P=[];n=46
        for i in range(n):
            k=i/n;R=r*(1-k)**.9;b=a+sg*k*t;x+=R*.16*math.cos(b);y+=R*.16*math.sin(b);P.append((x,y))
            if i%5==2 and i<38:leaf(x,y,b+sg*-1.1,R*.62,R*.17,(G1,G2)[i//5%2]);leaf(x,y,b+sg*.9,R*.4,R*.12,G1)
        d.line([(p*u,q*u) for p,q in P],fill=G1,width=int(7*u),joint='curve');d.line([((p-1.5)*u,(q-1.5)*u) for p,q in P],fill=G3,width=int(2*u));d.ellipse([(x-9)*u,(y-9)*u,(x+9)*u,(y+9)*u],fill=G3)
    for y0,y1 in((0,16),(1008,1024),(34,42),(982,990)):d.rectangle([0,y0*u,Z,y1*u],fill=G1);d.line([(0,(y0+3)*u),(Z,(y0+3)*u)],fill=G3,width=int(2*u))
    for c in(0,512,1024):                                # 花綵
        for sg in(-1,1):
            for i in range(30):t=i/29;x=c+sg*(20+t*236);y=88+92*math.sin(math.pi*t*.5)**1.0;leaf(x,y,.6*sg+(i%3-1)*.9+(0 if sg>0 else math.pi),30,9,(G1,G2,G3)[i%3])
        d.ellipse([(c-24)*u,60*u,(c+24)*u,108*u],fill=G1,outline=G3,width=int(4*u))
    for c in(256,768):
        d.ellipse([(c-92)*u,430*u,(c+92)*u,650*u],fill='#431417',outline=G1,width=int(13*u));d.ellipse([(c-76)*u,446*u,(c+76)*u,634*u],outline=G3,width=int(3*u))
        for i in range(12):a=i*math.tau/12;leaf(c,540,a,58 if i%2 else 40,9,(G1,G3)[i%2])
        for sg in(-1,1):scroll(c+sg*84,470,-1.57+sg*.7,118,7.2,sg);scroll(c+sg*84,612,1.57-sg*.7,118,7.2,-sg);scroll(c+sg*14,662,1.57-sg*.5,92,6.4,-sg);scroll(c+sg*14,420,-1.57+sg*.5,80,6.4,sg)
        d.polygon([((c+a)*u,b*u) for a,b in((-34,420),(34,420),(46,372),(20,392),(0,356),(-20,392),(-46,372))],fill=G1,outline=G3)
    a=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;h=np.clip((a[...,1]-.16)*2.2,0,1);return im8(a*(1+.10*fbm(z,5,8,95))[...,None]),nor(blur(h,1.2)*5+f*.5,1.5)
def cloth(col,seed,z=1024):
    """繃在牆上的織布：細橫豎紋、淡淡的暗花、分塊的接縫"""
    y,x=np.mgrid[0:z,0:z]/z;f=fbm(z,6,3,seed);r=R0(seed);t=blur(r.random((z,z)),.8);t=(t-t.mean())/t.std();q=np.sin(x*math.tau*8)*np.sin(y*math.tau*8);dm=np.clip((np.abs(q)-.45)*3,0,1);j=np.minimum(np.abs(x-np.round(x)),1)*z;s=np.clip(1-j/2.2,0,1);k=1+.09*f+.045*t+.05*dm-.45*s;return im8(C(col)*k[...,None]),nor(t*.35+dm*.8-s*3,1.4)
def slate(z=1024):
    """灰綠色大理石牆板"""
    a=np.asarray(marble('#5d6f69','#a9b8ae','#3f4f4b',77,z,k=.55),np.float32)/255;x=np.mgrid[0:z,0:z][1]/z;s=np.clip(1-np.abs(x-np.round(x))*z/2,0,1);return im8(a*(1-.5*s)[...,None]),nor(-s*3,1.5)
