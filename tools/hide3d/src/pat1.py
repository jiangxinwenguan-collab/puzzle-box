# 柑仔店用的花紋：商品包裝圖集、抽籤板、海報、糖果、街景（全部自己畫，沒有真實品牌）
from pat import *
R0=np.random.default_rng
PAL=[('#d8362a','#ffd23c','#fff4dc'),('#1f7a4d','#f7e27a','#ffffff'),('#1d4f91','#ffffff','#f2543d'),('#f2b632','#c22a1e','#fff7e0'),('#e86a92','#fff0f4','#7a2048'),('#12857f','#ffe9b8','#f2703a'),('#6a3a8c','#f8d64e','#ffffff'),('#f4efe0','#c9372c','#23563f'),('#ef7d2a','#fff3d0','#5a2410'),('#8a1c1c','#f1d9a0','#d8a03a'),('#2a9ad0','#fdf6e0','#ffd23c'),('#4c8f2f','#fff8d8','#e03a2a'),('#f7d9c0','#b8442a','#4a6a8a'),('#23303f','#f0b83a','#e8e2d0'),('#c8d84a','#1d5a3a','#ffffff'),('#fbe06a','#2a5aa0','#e0483a')]
def goods():
    S=1024;q=S//4;im=new('#ffffff',S);d=ImageDraw.Draw(im)
    for i,(a,b,c) in enumerate(PAL):
        x,y=i%4*q,i//4*q;k=i%8;C=lambda px,py,r,f:d.ellipse([x+px*q-r*q,y+py*q-r*q,x+px*q+r*q,y+py*q+r*q],fill=f);B=lambda x0,y0,x1,y1,f:d.rectangle([x+x0*q,y+y0*q,x+x1*q-1,y+y1*q-1],fill=f)
        B(0,0,1,1,a)
        if k==0:
            for t in range(18):
                an=t*math.tau/18;d.polygon([(x+.53*q,y+.45*q),(x+(.53+.75*math.cos(an))*q,y+(.45+.75*math.sin(an))*q),(x+(.53+.75*math.cos(an+.17))*q,y+(.45+.75*math.sin(an+.17))*q)],fill=b)
            B(0,.86,1,1,a);B(0,0,.07,1,a);C(.53,.45,.27,c);C(.53,.45,.2,a);C(.47,.40,.06,b)
        elif k==1:
            B(.12,.12,.95,.88,c);B(.12,.12,.95,.3,b);C(.54,.58,.19,a);C(.6,.53,.05,c);B(.2,.8,.87,.83,a)
        elif k==2:
            for t in range(7):B(.1,.08+t*.13,1,.14+t*.13,b)
            C(.55,.47,.3,a);C(.55,.47,.25,c);d.polygon([(x+.4*q,y+.6*q),(x+.55*q,y+.28*q),(x+.7*q,y+.6*q)],fill=b)
        elif k==3:
            for t in range(5):
                for s in range(5):C(.16+t*.2,.12+s*.2,.055,b)
            B(.08,.34,1,.66,c);B(.16,.44,.9,.49,b);B(.16,.54,.7,.58,b)
        elif k==4:
            for t in range(6):C(.55+.17*math.cos(t*1.047),.42+.17*math.sin(t*1.047),.12,b)
            C(.55,.42,.09,c);B(.15,.78,.92,.86,b)
        elif k==5:
            for t in range(5):d.arc([x+(.1+.2*t)*q-30,y+.55*q,x+(.1+.2*t)*q+30,y+.55*q+60],180,360,fill=b,width=9)
            B(.08,.68,1,.9,b);C(.55,.32,.17,c)
        elif k==6:
            d.polygon([(x+.55*q,y+.08*q),(x+.92*q,y+.5*q),(x+.55*q,y+.92*q),(x+.18*q,y+.5*q)],fill=b);C(.55,.5,.17,c);C(.55,.5,.11,a)
        else:
            B(.08,.1,.98,.16,b);B(.08,.84,.98,.9,b);C(.54,.5,.24,b);C(.54,.5,.17,c);B(.3,.47,.78,.53,b)
        d.line([(x+.035*q,y),(x+.035*q,y+q)],fill=a,width=8)
    return im
def lots():
    W=1024;im=new('#7a2a1c',W);d=ImageDraw.Draw(im);r=R0(3);f=ImageFont.load_default(34);cs=['#f2c53a','#e4543a','#4aa36a','#f3ead2','#4f8fc0','#ee8fae'];n=9;g=100
    d.rectangle([20,20,W-20,W-20],outline='#e8b84a',width=8)
    for i in range(n):
        for j in range(n):
            x,y=62+i*g,62+j*g;c=cs[int(r.integers(6))]
            if r.random()<.16:d.rectangle([x+8,y+8,x+88,y+88],fill='#4a1a12');d.ellipse([x+34,y+34,x+62,y+62],fill='#c9a24a');continue
            d.rectangle([x+6,y+8,x+92,y+92],fill='#2a0f0a');d.rectangle([x+3,y+3,x+88,y+88],fill=c);d.line([x+3,y+45,x+88,y+45],fill='#00000022' if 0 else '#6a4a30',width=1);d.text((x+45,y+46),str(j*n+i+1),fill='#3a1a10',font=f,anchor='mm')
    return im
def posters():
    S=1024;q=512;im=new('#efe3c4',S);d=ImageDraw.Draw(im)
    def cell(i):return i%2*q,i//2*q
    x,y=cell(0);d.rectangle([x,y,x+q,y+q],fill='#d23b2a')
    for t in range(24):a=t*math.tau/24;d.polygon([(x+256,y+300),(x+256+420*math.cos(a),y+300+420*math.sin(a)),(x+256+420*math.cos(a+.13),y+300+420*math.sin(a+.13))],fill='#f6c945')
    d.ellipse([x+136,y+180,x+376,y+420],fill='#fff3d6');d.ellipse([x+166,y+236,x+320,y+366],fill='#2a7ea0');d.polygon([(x+310,y+300),(x+366,y+250),(x+366,y+352)],fill='#2a7ea0');d.ellipse([x+192,y+276,x+214,y+298],fill='#fff')
    for k in range(3):d.arc([x+226+k*24,y+268,x+266+k*24,y+334],90,270,fill='#8fd0e0',width=6)
    d.rectangle([x,y+440,x+q,y+q],fill='#8a1f18')
    x,y=cell(1);d.rectangle([x,y,x+q,y+q],fill='#2f8f7a');r=R0(5)
    for k in range(46):a,b,c=r.random()*q,r.random()*q,6+r.random()*20;d.ellipse([x+a-c,y+b-c,x+a+c,y+b+c],outline='#9fe0cc',width=4)
    d.polygon([(x+216,y+60),(x+296,y+60),(x+296,y+170),(x+346,y+250),(x+346,y+452),(x+166,y+452),(x+166,y+250),(x+216,y+170)],fill='#e8873a');d.rectangle([x+206,y+40,x+306,y+76],fill='#f7e9c0');d.rectangle([x+166,y+280,x+346,y+390],fill='#fff3d6');d.ellipse([x+216,y+292,x+296,y+378],fill='#e8543a');d.polygon([(x+182,y+262),(x+200,y+240),(x+200,y+440),(x+182,y+440)],fill='#f6b070')
    x,y=cell(2);d.rectangle([x,y,x+q,y+q],fill='#f3cf5a')
    for k in range(9):d.rectangle([x+k*60,y,x+k*60+28,y+q],fill='#f0bf38')
    d.pieslice([x+76,y+120,x+436,y+480],0,180,fill='#c8362a');d.ellipse([x+76,y+262,x+436,y+338],fill='#fff3d6')
    for k in range(9):d.arc([x+100+k*34,y+262,x+160+k*34,y+330],180,360,fill='#e2a23a',width=9)
    d.ellipse([x+250,y+272,x+320,y+318],fill='#ffffff');d.ellipse([x+268,y+280,x+302,y+310],fill='#f28a2a')
    for k in(150,230,320):d.line([(x+k,y+230),(x+k+22,y+180),(x+k-6,y+140),(x+k+18,y+84)],fill='#fff8e0',width=12,joint='curve')
    x,y=cell(3);d.rectangle([x,y,x+q,y+q],fill='#8cc6d8');d.ellipse([x+330,y+60,x+430,y+160],fill='#fff0b8')
    d.polygon([(x,y+330),(x+130,y+150),(x+250,y+300),(x+370,y+180),(x+q,y+320),(x+q,y+q),(x,y+q)],fill='#3d7a5c');d.polygon([(x,y+400),(x+180,y+290),(x+q,y+420),(x+q,y+q),(x,y+q)],fill='#6fa84a');d.rectangle([x+40,y+390,x+470,y+452],fill='#e8543a');d.rectangle([x+40,y+440,x+470,y+458],fill='#f7e9c0')
    for k in range(7):d.rectangle([x+62+k*58,y+402,x+100+k*58,y+428],fill='#fff3d6')
    for k in range(8):d.ellipse([x+60+k*52,y+452,x+86+k*52,y+478],fill='#23303f')
    d.rectangle([x,y+478,x+q,y+q],fill='#a8743a')
    for i in range(4):x,y=cell(i);d.rectangle([x+3,y+3,x+q-4,y+q-4],outline='#fff3d6',width=14)
    n=np.asarray(im,np.float32);g=R0(1).normal(0,5,(256,256));g=np.asarray(Image.fromarray(g.astype(np.float32)).resize((S,S),Image.BICUBIC));return Image.fromarray(np.clip(n*.94+g[...,None]+6,0,255).astype(np.uint8))
def candy(cs,seed=0,bg='#d8c8b0'):
    im=new(bg,512);r=R0(seed)
    P=[(r.random()*512,r.random()*512,cs[int(r.integers(len(cs)))]) for _ in range(520)]
    def f(d,ox,oy):
        for x,y,c in P:
            x+=ox;y+=oy;d.ellipse([x-21,y-19,x+21,y+23],fill='#3a2418');d.ellipse([x-20,y-20,x+20,y+20],fill=c);d.ellipse([x-12,y-14,x-2,y-5],fill='#fff6e8')
    wrap(im,f);return im
def stripes(a,b,n=6):
    im=new(a,512);d=ImageDraw.Draw(im)
    for i in range(n):d.rectangle([i*512/n,0,(i+.5)*512/n,512],fill=b)
    return im
def street():
    W,H=1024,512;y,x=np.mgrid[0:H,0:W].astype(np.float32);v=1-y/H;im=np.array([1.,.86,.66])*(1-v[...,None])+np.array([.62,.78,.95])*v[...,None];im=Image.fromarray((im*255).astype(np.uint8));d=ImageDraw.Draw(im);r=R0(8);X=-20
    cs=['#d9c2a0','#c98a6a','#9fb0a8','#e0d2b8','#b8a08a','#c7b29a','#8fa3a8']
    while X<W:
        w=int(110+r.random()*90);h=int(190+r.random()*150);c=cs[int(r.integers(7))];d.rectangle([X,H-60-h,X+w,H-60],fill=c);d.rectangle([X,H-60-h,X+w,H-52-h],fill='#7a6a5a')
        for j in range(int(h//75)):
            for i in range(int(w//52)):a=X+14+i*52;b=H-60-h+24+j*75;d.rectangle([a,b,a+34,b+40],fill='#5a7078' if r.random()<.7 else '#f0d890');d.rectangle([a-3,b+40,a+37,b+46],fill='#efe6d4')
        d.rectangle([X,H-118,X+w,H-60],fill='#4a4440');d.rectangle([X,H-126,X+w,H-108],fill=['#c8402e','#2f7a5a','#e0a83a','#2a5a8a'][int(r.integers(4))]);X+=w+3
    d.rectangle([0,H-60,W,H],fill='#8f8a84');d.rectangle([0,H-60,W,H-54],fill='#b8b2aa')
    for k in range(5):
        a=60+k*220+r.random()*80;d.ellipse([a,H-250,a+130,H-140],fill='#4f7a3c');d.ellipse([a+30,H-290,a+110,H-190],fill='#6a944a');d.rectangle([a+58,H-150,a+70,H-58],fill='#5a4632')
    return im.filter(ImageFilter.GaussianBlur(5)).resize((1024,1024))
if __name__=='__main__':
    c=Image.new('RGB',(1536,1024))
    for i,m in enumerate([goods(),lots(),posters(),candy(['#e8453a','#f7c52f','#4fae5a','#f08fb0']),street(),stripes('#f6efe0','#2f8a6a')]):c.paste(m.resize((512,512)),(i%3*512,i//3*512))
    c.save(ROOT+'/pat1.jpg') if 'ROOT' in globals() else c.save('pat1.jpg')
