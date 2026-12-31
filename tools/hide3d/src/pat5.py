# 老餐廳用的圖案：全部自己畫（彩色玻璃、花磚、花帶、鷺鷥與鳶尾花磚畫、酒標）。參考的是巴黎老餐廳的氣氛，圖樣是新的
from pat4 import *
import pat2 as pt
S=1024
def _bez(P,n=40):
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None];return (1-t)**3*P[0]+3*(1-t)**2*t*P[1]+3*(1-t)*t*t*P[2]+t**3*P[3]
def _leaf(d,x,y,a,l,w,c,o=None,lw=3):
    t=np.linspace(0,1,14);q=[(x+l*u*math.cos(a)-s*w*math.sin(math.pi*u**.8)*math.sin(a),y+l*u*math.sin(a)+s*w*math.sin(math.pi*u**.8)*math.cos(a)) for s in(1,-1) for u in(t if s==1 else t[::-1])];d.polygon(q,fill=c);o and d.line(q+q[:1],fill=o,width=lw)
def _noise(im,g,a=9,b=1.2):
    D=np.asarray(im,np.float32);z=pt.blur(g.normal(size=D.shape[:2]).astype(np.float32),b);z=z/z.std();return Image.fromarray(np.clip(D+z[...,None]*a,0,255).astype(np.uint8))
def glass():
    """天窗：米白玻璃格，四邊往中間長的藤蔓"""
    g=R(7);im=Image.new('RGB',(S,S),'#f4ecd0');d=ImageDraw.Draw(im);n=16;c=S/n
    for i in range(n):
        for j in range(n):v=g.random();d.rectangle([i*c,j*c,i*c+c,j*c+c],fill=('#fbf4dc','#f1e8c6','#e9efd2','#f7ecc2','#dfe9cf')[int(v*5)])
    LD='#3b3a2c'
    for i in range(n+1):d.line([(i*c,0),(i*c,S)],fill=LD,width=3);d.line([(0,i*c),(S,i*c)],fill=LD,width=3)
    for q in range(4):
        def T(p):
            x,y=p[0]-.5,p[1]-.5
            for _ in range(q):x,y=-y,x
            return((x+.5)*S,(y+.5)*S)
        for s in(1,-1):
            f=lambda x,y:T((.5+s*(x-.5),y))
            for P,w,cc in(([(.5,.02),(.72,.05),(.86,.10),(.80,.26)],26,'#3f8f5c'),([(.5,.02),(.60,.20),(.76,.20),(.66,.36)],22,'#6fae55'),([(.80,.26),(.76,.36),(.66,.32),(.70,.24)],16,'#3f8f5c')):
                L=[f(*p) for p in _bez(P)];d.line(L,fill=LD,width=w+8,joint='curve');d.line(L,fill=cc,width=w,joint='curve')
            for x,y,a,l in((.64,.07,.9,.13),(.77,.11,2.1,.12),(.62,.20,.2,.12),(.72,.21,1.6,.12),(.57,.13,1.3,.14)):
                A=f(x,y);B=f(x+math.cos(a)*.1,y+math.sin(a)*.1);_leaf(d,*A,math.atan2(B[1]-A[1],B[0]-A[0]),l*S,l*S*.24,('#4aa39a','#8cc063')[int(x*100)%2],LD,5)
        C=T((.5,.15));d.ellipse([C[0]-46,C[1]-46,C[0]+46,C[1]+46],fill='#e9b13c',outline=LD,width=7);d.ellipse([C[0]-20,C[1]-20,C[0]+20,C[1]+20],fill='#c8563a',outline=LD,width=5)
    d.ellipse([S*.5-96,S*.5-96,S*.5+96,S*.5+96],fill='#f7d568',outline=LD,width=9)
    for i in range(12):a=i*math.tau/12;_leaf(d,S/2+math.cos(a)*22,S/2+math.sin(a)*22,a,70,15,('#e58f3a','#fbeeb0')[i%2],LD,4)
    d.rectangle([0,0,S-1,S-1],outline='#8a7a3a',width=16);return _noise(im,g,5,3)
def tile():
    """地上花磚：橄欖綠底、芥末黃花、灰藍葉；一格 4x4 塊"""
    g=R(9);im=Image.new('RGB',(S,S),'#7c8260');d=ImageDraw.Draw(im);c=S//4
    for i in range(4):
        for j in range(4):
            x,y=i*c+c/2,j*c+c/2;d.rectangle([i*c,j*c,i*c+c,j*c+c],fill=('#8a8d68','#828763')[(i+j)%2])
            for q in range(4):
                a=q*math.pi/2+math.pi/4;_leaf(d,x+math.cos(a)*30,y+math.sin(a)*30,a,c*.56,c*.13,'#4d6468','#39474a',3);a+=math.pi/4;_leaf(d,x,y,a,c*.44,c*.10,'#c7a650','#6c5a2a',3)
            d.ellipse([x-26,y-26,x+26,y+26],fill='#9b4a35',outline='#5a2f22',width=4);d.ellipse([x-10,y-10,x+10,y+10],fill='#e0c57c')
            for a,b in((i*c,j*c),):d.ellipse([a-34,b-34,a+34,b+34],fill='#c7a650',outline='#6c5a2a',width=3)
    for i in range(5):
        for a,b in((0,S),(S,0),(0,0),(S,S)):pass
    for a in range(5):
        for b in range(5):x,y=a*c,b*c;d.ellipse([x-34,y-34,x+34,y+34],fill='#c7a650',outline='#6c5a2a',width=3);d.ellipse([x-13,y-13,x+13,y+13],fill='#4d6468')
    for i in range(4):d.line([(i*c,0),(i*c,S)],fill='#4a4a38',width=4);d.line([(0,i*c),(S,i*c)],fill='#4a4a38',width=4)
    H=np.ones((S,S),np.float32)
    for i in range(4):H[max(0,i*c-3):i*c+3]=0;H[:,max(0,i*c-3):i*c+3]=0
    H[-3:]=0;H[:,-3:]=0;im=_noise(_noise(im,g,7,24),g,4,1);return im,pt.nor(pt.blur(H,1.6)*3+pt.blur(g.normal(size=(S,S)).astype(np.float32),10)*2,1.)
def frieze():
    """牆頂花帶：暗紅底的罌粟；橫向 1/2 重複"""
    im=Image.new('RGB',(S,S),'#8f3526');d=ImageDraw.Draw(im);sx=.36
    d.rectangle([0,0,S,70],fill='#c9a24a');d.rectangle([0,S-70,S,S],fill='#c9a24a');d.rectangle([0,70,S,96],fill='#4c5b33');d.rectangle([0,S-96,S,S-70],fill='#4c5b33')
    for i in range(-1,5):
        x=i*S/4+S/8
        for s in(-1,1):
            L=[(x+s*px*sx*S,py*S) for px,py in _bez([(0,.86),(.10,.70),(.34,.86),(.33,.52)])];d.line(L,fill='#5f7a3c',width=13);_leaf(d,x+s*30,S*.80,-1.57+s*.75,300,42,'#6f8f45','#39471f',4)
        d.line([(x,S*.88),(x,S*.42)],fill='#5f7a3c',width=14)
        for a,l in((-2.5,230),(-.64,230),(-1.57,270),(-2.05,250),(-1.09,250)):_leaf(d,x,S*.52,a,l*(1 if a==-1.57 else .62),66,'#e2693c' if a==-1.57 else '#d8502f','#5a1d12',5)
        d.ellipse([x-22,S*.50-46,x+22,S*.50+40],fill='#2c2a1c');d.ellipse([x+S/8-16,S*.5-50,x+S/8+16,S*.5+50],fill='#d9b04c',outline='#5a1d12',width=4)
    return im.resize((512,512),Image.LANCZOS)
def _gold(d,g,x0,x1):
    d.rectangle([x0,0,x1,S],fill='#a98d43')
    for i in range(900):x,y=x0+g.random()*(x1-x0),g.random()*S;r=6+g.random()*7;d.ellipse([x-r,y-r,x+r,y+r],fill=('#b99c4e','#94803c','#c9ad5c','#8a7a42')[i%4])
    for k in range(9):
        y=k*S/9+g.random()*50;L=[(x0+u*(x1-x0),y+math.sin(u*6.3*(1+k%2)+k)*24) for u in np.linspace(0,1,40)];d.line(L,fill='#7a6a35',width=4)
def murals():
    """兩幅磚畫：左＝月下鷺鷥，右＝鳶尾花與蜻蜓"""
    g=R(4);im=Image.new('RGB',(S,S));d=ImageDraw.Draw(im);_gold(d,g,0,512);_gold(d,g,512,S);O='#2c3a36'
    d.ellipse([250,70,450,270],fill='#efe6c4',outline=O,width=6)
    for x,h,s in((60,560,1),(110,430,-1),(430,520,-1),(390,640,1),(470,380,1),(20,380,1)):L=[tuple(p) for p in _bez([(x,S),(x+s*10,S-h*.5),(x+s*50,S-h*.8),(x+s*70,S-h)])];d.line(L,fill='#466a45',width=13);_leaf(d,L[-1][0],L[-1][1]+30,-1.57+s*.3,110,17,'#7c4a2c',O,4)
    d.rectangle([0,900,512,S],fill='#3f6f78')
    for k in range(6):d.line([(u,915+k*18+math.sin(u/40+k)*5) for u in range(0,513,16)],fill=('#6fa3a3','#2f5560')[k%2],width=5)
    B=[tuple(p) for p in _bez([(170,700),(120,560),(300,470),(370,610)])]+[tuple(p) for p in _bez([(370,610),(400,720),(250,790),(170,700)])];d.polygon(B,fill='#dfe5dc');d.line(B+B[:1],fill=O,width=7)
    for i in range(6):_leaf(d,205+i*24,610+i*12,.75+i*.03,190-i*10,24,('#8fa9b0','#b9c9c8')[i%2],O,4)
    N=[tuple(p) for p in _bez([(215,600),(80,470),(330,390),(236,268)])];d.line(N,fill=O,width=46,joint='curve');d.line(N,fill='#e8ece2',width=33,joint='curve');d.ellipse([202,228,278,292],fill='#e8ece2',outline=O,width=6);d.polygon([(206,262),(80,300),(210,280)],fill='#e0983a',outline=O);_leaf(d,250,240,.15,120,10,'#2f4a55',O,3);d.ellipse([222,248,236,262],fill='#22201a')
    for a,b in((250,770),(300,765)):d.line([(a,b),(a+6,850),(a-4,960)],fill='#c98d3a',width=11)
    for x,h,s,c in((600,620,1,'#5b5fa8'),(740,790,-1,'#7a4f9a'),(880,560,-1,'#5b5fa8'),(960,730,1,'#8b6bb5'),(680,400,1,'#8b6bb5'),(830,300,1,'#7a4f9a')):
        y=S-h;d.line([(x,S),(x+s*6,y)],fill='#4d7a45',width=14)
        for a in(-1.9,-1.2,-1.57):_leaf(d,x+s*4,y+6,a,96,26,c,O,4)
        for a in(.5,2.64,1.57):_leaf(d,x+s*4,y,a,88,30,'#a88fce' if a==1.57 else c,O,4);_leaf(d,x+s*4,y,a,44,9,'#efc552')
    for i in range(16):x=530+i*31;_leaf(d,x,S,-1.57+math.sin(i*2.1)*.22,300+(i*97)%190,17,('#55814c','#3f6a48','#6c9656')[i%3],O,4)
    for x,y in((690,150),(890,250)):
        d.line([(x-46,y+18),(x+50,y-20)],fill='#2f6f78',width=11)
        for a in(-2.2,-.95,1.0,2.25):_leaf(d,x+12,y-4,a-.35,82,13,'#cfe3dc',O,3)
    for a in(0,512):d.rectangle([a,0,a+511,S-1],outline='#5b6b4a',width=13)
    H=np.zeros((S,S),np.float32);H[::64]=-1;H[:,::64]=-1;D=np.asarray(im,np.float32);D*=(1+pt.blur(H,1.)*.5)[...,None];return _noise(Image.fromarray(D.clip(0,255).astype(np.uint8)),g,5,1)
def etched():
    """門窗的霧玻璃：蝕刻花紋"""
    g=R(5);im=Image.new('RGB',(512,512),'#d9dccb');d=ImageDraw.Draw(im);c='#f7f5e6'
    d.rounded_rectangle([18,18,494,494],radius=60,outline=c,width=9);d.rounded_rectangle([36,36,476,476],radius=48,outline='#c2c8b4',width=4)
    for s in(1,-1):
        f=lambda p:(256+s*(p[0]-256),p[1])
        for P in([(256,450),(300,340),(430,360),(400,220)],[(256,450),(262,300),(360,250),(320,130)],[(400,220),(380,150),(320,180),(345,225)]):d.line([f(p) for p in _bez(P)],fill=c,width=11,joint='curve')
        for x,y,a in((350,345,-.9),(405,270,-1.9),(300,250,-.5),(335,170,-2.2),(290,350,-1.3)):A=f((x,y));_leaf(d,*A,a if s==1 else math.pi-a,66,15,c)
    for a in range(-4,5):_leaf(d,256,170,-1.57+a*.42,84,14,c)
    return _noise(im,g,3,2)
def labels():
    """0–7 酒瓶、8–11 玻璃罐、12–15 紙盒鐵罐；都是編的"""
    im=Image.new('RGB',(S,S));d=ImageDraw.Draw(im);c=256
    W=[('#1f3a26','#7a1f22','#f3ead2','月下紅'),('#23301c','#b8912f','#efe2b8','金穗白'),('#3a1c1c','#2c2a26','#e8d9bd','老磨坊'),('#2a4a3a','#c9c2ae','#fff8e4','青鷺'),('#4a5a2a','#a8562a','#f7e3b0','果園'),('#1c2830','#a63a30','#dfe3d2','長堤'),('#5a3014','#d0a23a','#f1dcae','橡木桶'),('#20382c','#36507a','#f4efe0','晚鐘')]
    for i,(g,cap,la,n) in enumerate(W):
        x,y=i%4*c,i//4*c;d.rectangle([x,y,x+c,y+c],fill=g);d.rectangle([x,y,x+c,y+52],fill=cap);a,b=x+62,x+194;d.rectangle([a,y+128,b,y+214],fill=la,outline='#8a7038',width=3);txt(d,x+128,y+160,n,34,'#4a2018');d.line([(a+14,y+186),(b-14,y+186)],fill='#a8863c',width=3);d.ellipse([x+121,y+193,x+135,y+207],fill=cap)
    for i,(a,b,n) in enumerate((('#8c1f28','#c23a3a','草莓醬'),('#5f7a2c','#94a848','醃黃瓜'),('#c98a2c','#e8b95a','蜂蜜'),('#d8c79a','#efe3c0','通心麵'))):
        x,y=i*c,512;g=R(i);d.rectangle([x,y,x+c,y+c],fill=a);[d.ellipse([q-12,r-9,q+12,r+9],fill=b) for q,r in zip(x+14+g.random(90)*(c-28),y+62+g.random(90)*(c-76))];d.rectangle([x,y,x+c,y+48],fill='#c9a65a');d.rectangle([x+58,y+112,x+198,y+186],fill='#fbf3dc',outline='#7a5a2a',width=3);txt(d,x+128,y+149,n,36,'#4a2018')
    for i,(a,b,n) in enumerate((('#efe6d0','#a8322a','麵粉'),('#c7dbe0','#2c5a6e','砂糖'),('#3d5a40','#e8c25a','紅茶'),('#a8482c','#f7e3b0','可可'))):
        x,y=i*c,768;d.rectangle([x,y,x+c,y+c],fill=a);d.rectangle([x+16,y+16,x+c-16,y+c-16],outline=b,width=6);txt(d,x+128,y+118,n,76,b);d.rectangle([x+44,y+184,x+c-44,y+194],fill=b);star(d,x+128,y+216,14,b)
    return im
if __name__=='__main__':
    for i,f in enumerate((glass,lambda:tile()[0],frieze,murals,etched,labels)):f().resize((512,512)).save(f'ref/../pp_{i}.jpg')
