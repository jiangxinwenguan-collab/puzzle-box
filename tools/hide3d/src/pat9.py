# 凡爾賽宮用的圖案：織錦、拱頂彩畫、金色護牆、花壇外的天空。畫作取自大都會博物館開放圖檔（CC0）
from pat3 import *
from pat5 import _bez,_leaf
from pat8 import curl
AS=__file__.replace('\\','/').rsplit('/src/',1)[0]+'/assets/'
def damask(bg='#7d1820',fg='#bd8a3c',mid='#983a30',z=1024,seed=3):
    """紅底金花大織錦：上下左右都接得起來"""
    S=2;Z=z*S;M=Image.new('L',(Z,Z),0);d=ImageDraw.Draw(M);N=Image.new('L',(Z,Z),0);e=ImageDraw.Draw(N)
    def motif(cx,cy,q):
        for s in(-1,1):
            for a,b,c_,w in((.0,.46,.30,.030),(.10,.30,.40,.024),(-.12,.20,.26,.020)):
                P=_bez([(cx,cy+q*(b+.02)),(cx+s*q*c_*1.3,cy+q*b*.6),(cx+s*q*c_*1.2,cy-q*(b*.4)),(cx+s*q*a*.5,cy-q*(b*.95))],44);d.line([tuple(p) for p in P],fill=255,width=int(q*w),joint='curve')
                for i in range(4,42,5):
                    p=P[i];t=P[i+1]-P[i-1];g=math.atan2(t[1],t[0]);_leaf(d,*p,g+s*1.0,q*.13,q*.032,255);_leaf(e,*p,g-s*1.0,q*.11,q*.028,255)
            curl(d,cx+s*q*.24,cy+q*.36,q*.10,s,255,q*.022,1.5);curl(d,cx+s*q*.33,cy-q*.18,q*.085,s,255,q*.02,1.5);curl(e,cx+s*q*.13,cy+q*.10,q*.07,s,255,q*.018,1.4)
        for r,n,D_ in((.17,9,d),(.115,9,e),(.075,7,d)):
            for i in range(n):_leaf(D_,cx,cy-q*.06,i*math.tau/n-1.57,q*r*1.2,q*r*.34,(0 if r<.1 else 255) if D_ is d else 200)
        _leaf(d,cx,cy-q*.22,-1.57,q*.24,q*.055,255)
        for s in(-1,1):_leaf(d,cx,cy-q*.20,-1.57+s*.45,q*.20,q*.045,255)
        for i in range(9):a=i*math.tau/9-1.57;d.line([(cx+q*.09*math.cos(a),cy-q*.06+q*.09*math.sin(a)),(cx+q*.17*math.cos(a),cy-q*.06+q*.17*math.sin(a))],fill=0,width=int(q*.012))
        d.line([(cx,cy-q*.24),(cx,cy-q*.42)],fill=0,width=int(q*.012))
    for i in range(-1,3):
        for j in range(-1,3):motif(i*Z/2+(Z/4 if j%2 else 0),j*Z/2+Z*.12,Z*.52)
    m=np.asarray(M.resize((z,z),Image.LANCZOS),np.float32)/255;n=np.asarray(N.resize((z,z),Image.LANCZOS),np.float32)/255;f=fbm(z,5,4,seed);y,x=np.mgrid[0:z,0:z];tw=np.sin((x+y)*1.9)*.5+.5;c=C(bg)*(1+.12*f+.05*tw)[...,None];c=c*(1-n[...,None])+C(mid)*n[...,None];c=c*(1-m[...,None])+(C(fg)*(.86+.22*tw)[...,None])*m[...,None];return im8(c),nor(blur(m,1.)*1.1+blur(n,1.)*.6+tw*.12,3.4)
def savon(z=1024):
    """大地毯：寶藍底、金色卷草、玫瑰花環、寬花邊；整張鋪一次"""
    S=2;Z=z*S;im=Image.new('RGB',(Z,Z),'#6e1a22');d=ImageDraw.Draw(im);go,li='#c9a052','#e8d6a6'
    d.rectangle([Z*.02,Z*.02,Z*.98,Z*.98],fill=go);d.rectangle([Z*.03,Z*.03,Z*.97,Z*.97],fill='#7c1f28');d.rectangle([Z*.13,Z*.13,Z*.87,Z*.87],fill=go);d.rectangle([Z*.14,Z*.14,Z*.86,Z*.86],fill='#1f3158')
    def rose(x,y,r):
        for q,c in((1.,'#a83a4a'),(.72,'#cc6a78'),(.44,'#efb0b4')):
            for i in range(7):a=i*.898+q*3;d.ellipse([x+r*q*.55*math.cos(a)-r*q*.45,y+r*q*.55*math.sin(a)-r*q*.45,x+r*q*.55*math.cos(a)+r*q*.45,y+r*q*.55*math.sin(a)+r*q*.45],fill=c)
    def leafs(x,y,r,n=6):
        for i in range(n):_leaf(d,x,y,i*math.tau/n+.4,r*2.1,r*.6,('#4f7048','#6d8a58')[i%2])
    for t in range(4):
        R=[lambda x,y:(x,y),lambda x,y:(1-y,x),lambda x,y:(1-x,1-y),lambda x,y:(y,1-x)][t]
        for i in range(8):
            x,y=R(.13+.106*i,.08);sg=1 if i%2 else -1;leafs(x*Z,y*Z,Z*.016);rose(x*Z,y*Z,Z*.018)
            a=[R(.13+.106*(i+u),.08+sg*.022*math.sin(u*math.pi)) for u in np.linspace(0,1,14)];d.line([(p*Z,q*Z) for p,q in a],fill=li,width=int(Z*.004))
        for m in(0,1):
            Q=lambda x,y:tuple(v*Z for v in R(x if m==0 else 1-x,y))
            for c in([(.5,.30),(.40,.22),(.28,.30),(.20,.18)],[(.5,.24),(.42,.17),(.36,.17),(.33,.22)],[(.20,.20),(.17,.30),(.24,.36),(.18,.46)]):
                P=_bez(c,40);d.line([Q(*p) for p in P],fill=go,width=int(Z*.009),joint='curve')
                for i in range(3,38,4):
                    a,b=Q(*P[i-1]),Q(*P[i+1]);g=math.atan2(b[1]-a[1],b[0]-a[0])
                    for s in(-1,1):_leaf(d,*Q(*P[i]),g+s*.8,Z*.034,Z*.009,(go,li)[i%8<4])
            x,y=Q(.20,.18);leafs(x,y,Z*.026);rose(x,y,Z*.028)
    for r,c in((.225,go),(.212,'#7c1f28'),(.150,go),(.142,'#d9c9a0')):d.ellipse([Z*(.5-r),Z*(.5-r),Z*(.5+r),Z*(.5+r)],fill=c)
    for i in range(14):a=i*math.tau/14;x,y=Z*(.5+.18*math.cos(a)),Z*(.5+.18*math.sin(a));leafs(x,y,Z*.016,5);rose(x,y,Z*.017)
    for i in range(16):_leaf(d,Z*.5,Z*.5,i*math.tau/16,Z*.125,Z*.020,('#7c1f28','#1f3158')[i%2],go,5)
    rose(Z*.5,Z*.5,Z*.04);a=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;g=blur(R0(4).random((z,z)),.8);g=(g-g.mean())/g.std();return im8(a*(1+.06*g+.07*fbm(z,5,4,6))[...,None]),nor(g*.6,1.2)
def paint(i,h=None):return Image.open(f'{AS}a/{i}.jpg').convert('RGB')
def cov(im,w,h,cx=.5,cy=.5,k=1.):
    r=max(w/im.width,h/im.height)*k;a=im.resize((int(im.width*r)+1,int(im.height*r)+1),Image.LANCZOS);x,y=int((a.width-w)*cx),int((a.height-h)*cy);return a.crop((x,y,x+w,y+h))
def vault(z=1024):
    """鏡廳拱頂：金框裡的天頂畫、灰綠灰泥、花綵；橫向可重複，縱向是整個弧長"""
    S=2;Z=z*S;im=Image.new('RGB',(Z,Z),'#6e6a52');M=Image.new('L',(Z,Z),0);d=ImageDraw.Draw(im);m=ImageDraw.Draw(M);G='#d8a548'
    def fr(box,w,oval=False):
        for dd,c in((d,G),(m,230)):(dd.ellipse if oval else dd.rectangle)(box,outline=c,width=int(w));k=w*1.5;(dd.ellipse if oval else dd.rectangle)([box[0]-k,box[1]-k,box[2]+k,box[3]+k],outline=c if dd is d else 150,width=int(w*.4))
    def put(i,box,oval=False,cx=.5,cy=.5,k=1.,dk=.82):
        b=[int(v) for v in box];w,h=b[2]-b[0],b[3]-b[1];a=cov(paint(i),w,h,cx,cy,k);a=Image.fromarray(np.clip(np.asarray(a,np.float32)*dk*np.array([1.02,.96,.86]),0,255).astype(np.uint8));mk=Image.new('L',(w,h),255)
        if oval:mk=Image.new('L',(w,h),0);ImageDraw.Draw(mk).ellipse([0,0,w,h],fill=255)
        im.paste(a,(b[0],b[1]),mk);fr(box,Z*.012,oval)
    f=fbm(z,6,4,5);bg=im8((C('#7c7862')*(1+.12*f)[...,None])).resize((Z,Z));im.paste(bg,(0,0))
    for x in(0,.5,1.):
        for dd,c in((d,'#4a3a2c'),(m,40)):dd.rectangle([Z*(x-.045),0,Z*(x+.045),Z],fill=c)
        for dd,c in((d,G),(m,235)):
            for q in(-.045,.045):dd.line([(Z*(x+q),0),(Z*(x+q),Z)],fill=c,width=int(Z*.009))
            for j in range(16):
                y=(j+.5)/16*Z
                for g in range(8):_leaf(dd,Z*x,y,g*.785,Z*.030,Z*.009,c)
    put(437792,[Z*.075,Z*.30,Z*.425,Z*.70],cx=.5,cy=.45);put(437329,[Z*.575,Z*.30,Z*.925,Z*.70],cx=.55,cy=.5)
    for a,i in((.25,437946),(.75,437948)):
        for b,e in((.155,.5),(.845,.5)):put(i,[Z*(a-.115),Z*(b-.095),Z*(a+.115),Z*(b+.095)],True,.5,.4,1.1)
    for dd,c in((d,G),(m,220)):
        for a in(.25,.75):
            for b,sg in((.155,1),(.845,-1)):
                for s in(-1,1):
                    P=_bez([(Z*(a+s*.125),Z*(b-.02)),(Z*(a+s*.15),Z*(b+.09*sg)),(Z*(a+s*.17),Z*(b+.05*sg)),(Z*(a+s*.19),Z*(b-.05*sg))],20)
                    for p in P[::2]:
                        for g in range(5):_leaf(dd,*p,g*1.257,Z*.016,Z*.006,c)
                    curl(dd,Z*(a+s*.165),Z*(b+.085*sg),Z*.020,s,c,Z*.006,1.4)
        for b in(.022,.265,.735,.978):dd.line([(0,Z*b),(Z,Z*b)],fill=c,width=int(Z*.010))
    D=np.asarray(im.resize((z,z),Image.LANCZOS),np.float32)/255;h=np.asarray(M.resize((z,z),Image.LANCZOS),np.float32)/255;H=blur(h,1.2);sh=1+(np.clip(.75+.5*H+(H-np.roll(H,3,0))*1.4,.4,1.5)-1)*np.clip(H*1.5,0,1);return im8(D*sh[...,None]),nor(H,7)
def boiserie(z=1024):
    """白底貼金護牆：一格一大片，花邊與徽章"""
    S=2;Z=z*S;M=Image.new('L',(Z,Z),0);d=ImageDraw.Draw(M)
    for q,w in((.04,.012),(.075,.006)):d.rectangle([Z*q,Z*q*.6,Z*(1-q),Z*(1-q*.6)],outline=235,width=int(Z*w))
    for sy in(0,1):
        for sx in(-1,1):
            cx,cy=Z*(.5+sx*.36),Z*(.10 if sy==0 else .90);g=1 if sy==0 else -1;curl(d,cx,cy,Z*.05,sx,240,Z*.011,1.6);curl(d,cx-sx*Z*.09,cy+g*Z*.012,Z*.032,-sx,240,Z*.009,1.5)
            for i in range(7):_leaf(d,cx-sx*Z*.02*i,cy+g*Z*.05,(1.57*g)+sx*(.9-.25*i),Z*.075,Z*.013,235)
        for i in range(9):_leaf(d,Z*.5,Z*(.13 if sy==0 else .87),i*math.tau/9,Z*.055,Z*.016,240)
    for g in range(12):a=g*math.tau/12;_leaf(d,Z*.5+Z*.05*math.cos(a),Z*.5+Z*.05*math.sin(a),a,Z*.10,Z*.014,240)
    d.ellipse([Z*.455,Z*.455,Z*.545,Z*.545],fill=250)
    for s in(-1,1):
        P=_bez([(Z*.5,Z*(.5+s*.12)),(Z*.60,Z*(.5+s*.20)),(Z*.40,Z*(.5+s*.27)),(Z*.5,Z*(.5+s*.34))],40);d.line([tuple(p) for p in P],fill=235,width=int(Z*.008))
        for i in range(3,38,4):t=P[i+1]-P[i-1];a=math.atan2(t[1],t[0]);[_leaf(d,*P[i],a+q*.9,Z*.045,Z*.011,235) for q in(-1,1)]
    h=np.asarray(M.resize((z,z),Image.LANCZOS),np.float32)/255;H=blur(h,1.1);f=fbm(z,5,3,7);c=C('#e9e3d2')*(1+.04*f)[...,None];g=np.clip(H*1.5,0,1)[...,None];c=c*(1-g)+C('#dba94c')*(np.clip(.72+.5*H+(H-np.roll(H,3,0))*1.5,.4,1.5))[...,None]*g;return im8(c),nor(H,8)
def lime(z=1024):
    a,n=ashlar('#d9c9a4',44,2,5,z,3.2,.05,.7,.02);return a,n
def skygar(im):
    """遠方：修剪成排的樹、長長的淺黃宮殿"""
    z=im.size[0];d=ImageDraw.Draw(im);r=R0(9);y0=.80
    for i in range(80):x=z*i/79;h=z*(.028+.018*r.random());d.ellipse([x-z*.02,z*y0-h,x+z*.02,z*y0+h],fill=('#8fa58a','#82997c')[i%2])
    a,b,t,u=.18,.82,.705,.80;d.rectangle([z*a,z*t,z*b,z*u],fill='#e2cfa2');d.rectangle([z*.40,z*(t-.022),z*.60,z*u],fill='#e8d6aa')
    for i in range(33):
        x=z*(a+.012+(b-a-.018)*i/32)
        for v0,v1 in((.722,.745),(.757,.785)):d.rectangle([x-z*.0035,z*v0,x+z*.0035,z*v1],fill='#8a8a80');d.ellipse([x-z*.0035,z*v0-z*.0035,x+z*.0035,z*v0+z*.0035],fill='#8a8a80')
        d.line([(x+z*.0098,z*t),(x+z*.0098,z*u)],fill='#f0e2bc',width=3);d.rectangle([x-3,z*(t-.008),x+3,z*t],fill='#dcc898')
    for v in(.705,.75,.79):d.line([(z*a,z*v),(z*b,z*v)],fill='#c2ac7c',width=3)
    for i in range(60):x=z*i/59;h=z*(.020+.020*r.random());d.ellipse([x-z*.018,z*.835-h,x+z*.018,z*.835+h*1.6],fill=('#4f7040','#5d8048','#476839')[i%3])
    d.rectangle([0,z*.84,z,z],fill='#6d8a50');m=im.crop((0,int(z*.66),z,z)).filter(ImageFilter.GaussianBlur(1.2));im.paste(m,(0,int(z*.66)))
if __name__=='__main__':
    A=[damask()[0],vault()[0],boiserie()[0],lime()[0],damask('#e2d6b8','#b98a3c','#c06a5a',seed=5)[0]];o=Image.new('RGB',(5*500,500))
    for i,a in enumerate(A):o.paste(a.resize((494,494),Image.LANCZOS),(i*500,0))
    o.save('p8.jpg',quality=90)
