# 便利商店用的圖案：全部自己畫，品牌「月亮超商」和商品名都是編的
from pat2 import *
from pat import new
from PIL import ImageFont
FT=lambda s,b=1:ImageFont.truetype('C:/Windows/Fonts/'+('msjhbd.ttc' if b else 'msjh.ttc'),int(s))
R=np.random.default_rng
NAVY,MOON,CREAM,CORAL='#2b2a5e','#ffd35a','#fff6e2','#f0785a'
def txt(d,x,y,t,s,c,st=0,sc=None,an='mm'):d.text((x,y),t,font=FT(s),fill=c,anchor=an,stroke_width=st,stroke_fill=sc)
def vtxt(d,x,y,t,s,c,st=0,sc=None):
    for i,q in enumerate(t):txt(d,x,y+i*s*1.04,q,s,c,st,sc)
def moon(d,x,y,r,c=MOON,b=NAVY):d.ellipse([x-r,y-r,x+r,y+r],fill=c);d.ellipse([x-r*.45,y-r*1.12,x+r*1.35,y+r*.68],fill=b)
def star(d,x,y,r,c,n=5,k=.45,a0=-1.57):d.polygon([(x+(r if i%2==0 else r*k)*math.cos(a0+i*math.pi/n),y+(r if i%2==0 else r*k)*math.sin(a0+i*math.pi/n)) for i in range(2*n)],fill=c)
def food(d,k,x,y,r,seed=0):
    """食物小圖"""
    E=lambda a,b,ra,rb,f,**o:d.ellipse([x+(a-ra)*r,y+(b-rb)*r,x+(a+ra)*r,y+(b+rb)*r],fill=f,**o);g=R(seed)
    if k=='chip':
        for i in range(7):
            a,b=g.random()*1.5-.75,g.random()*1.0-.5;E(a,b,.42,.30,'#d99a2b');E(a-.02,b-.03,.38,.26,'#f6cf63');E(a+.1,b,.05,.04,'#c9852a')
    elif k=='shrimp':
        for i in range(6):a=g.random()*1.4-.7;b=g.random()*.9-.45;d.line([(x+(a-.3)*r,y+(b+.12)*r),(x+(a+.3)*r,y+(b-.12)*r)],fill='#c9702e',width=int(r*.17));d.line([(x+(a-.3)*r,y+(b+.10)*r),(x+(a+.3)*r,y+(b-.14)*r)],fill='#f0a860',width=int(r*.10))
    elif k=='choco':
        for i in range(3):
            for j in range(2):d.rounded_rectangle([x+(-.8+i*.55)*r,y+(-.55+j*.55)*r,x+(-.3+i*.55)*r,y+(-.05+j*.55)*r],radius=r*.07,fill='#4a2413',outline='#7a4426',width=max(1,int(r*.05)))
    elif k=='cookie':
        for a,b in((-.4,.1),(.42,.18),(.02,-.3)):
            E(a,b,.42,.42,'#b8793a');E(a,b,.36,.36,'#d9a05a')
            for i in range(6):E(a+.22*math.cos(i*1.1),b+.22*math.sin(i*1.1),.055,.055,'#5a2f18')
    elif k=='noodle':
        E(0,.1,.95,.62,'#c9372c');E(0,.05,.85,.52,'#f0c26a')
        for i in range(6):d.arc([x+(-.75+i*.1)*r,y+(-.35+i*.04)*r,x+(.45+i*.06)*r,y+(.45-i*.03)*r],10+i*20,200+i*24,fill='#fff0b8',width=max(1,int(r*.06)))
        E(-.3,-.05,.24,.2,'#fff');E(-.3,-.05,.12,.10,'#f7a52b');E(.35,.0,.26,.14,'#9a4a2a')
        for i in range(8):E(g.random()-.5,g.random()*.5-.2,.05,.05,'#4c8f2f')
    elif k=='fruit':
        for a,b,c in((-.35,.1,'#e8453a'),(.35,.15,'#f7a52b'),(0,-.3,'#7ab648')):E(a,b,.4,.4,c);E(a-.12,b-.14,.1,.08,'#fff6d8')
    elif k=='leaf':
        for i in range(5):
            a=-2.6+i*.52;q=[(x+r*(t*.95*math.cos(a)-s*.16*math.sin(math.pi*t)*math.sin(a)),y+r*(.45+t*.95*math.sin(a)+s*.16*math.sin(math.pi*t)*math.cos(a))) for s in(1,-1) for t in(np.linspace(0,1,9) if s==1 else np.linspace(1,0,9))];d.polygon(q,fill=('#2f7a3a','#5aa84a')[i%2])
    elif k=='milk':
        d.polygon([(x-.4*r,y-.6*r),(x+.4*r,y-.6*r),(x+.3*r,y+.65*r),(x-.3*r,y+.65*r)],fill='#ffffff',outline='#9ab8d8');E(0,-.6,.4,.1,'#eaf4ff')
    elif k=='coffee':E(0,.1,.75,.45,'#fff');E(0,.05,.62,.34,'#6a3a1c');E(.05,.03,.35,.17,'#c9915a')
    elif k=='rice':
        d.polygon([(x,y-.75*r),(x+.8*r,y+.6*r),(x-.8*r,y+.6*r)],fill='#fffdf4');d.rectangle([x-.3*r,y+.05*r,x+.3*r,y+.6*r],fill='#1f3a2a')
    elif k=='fish':E(-.1,0,.65,.3,'#f0885a');d.polygon([(x+.45*r,y),(x+.95*r,y-.32*r),(x+.95*r,y+.32*r)],fill='#f0885a');E(-.45,-.06,.06,.06,'#222')
    elif k=='star':star(d,x,y,r*.9,'#ffd35a')
def cells(fn,L,z=1024,n=4):
    S=2;q=z*S//n;im=new('#ffffff',z*S)
    for i,a in enumerate(L):t=new('#ffffff',q);fn(ImageDraw.Draw(t),t,q,a,i);im.paste(t,(i%n*q,i//n*q))
    return im.resize((z,z),Image.LANCZOS)
def rays(d,q,c,x=.5,y=.5,n=20):
    for i in range(n):a=i*math.tau/n;d.polygon([(x*q,y*q),((x+math.cos(a))*q,(y+math.sin(a))*q),((x+math.cos(a+math.pi/n))*q,(y+math.sin(a+math.pi/n))*q)],fill=c)
def bags():
    L=[('海鹽洋芋片','#f2c230','#d8362a','chip'),('海苔洋芋片','#2f8a4a','#fff2b0','chip'),('辣味洋芋片','#c9281e','#ffd23c','chip'),('起司球','#f08a24','#fff3c8','star'),('鮮蝦條','#e8604a','#fff6e2','shrimp'),('烤玉米脆片','#6a3a8c','#ffd84a','chip'),('可可餅乾','#5a2f1c','#f4d7a0','cookie'),('奶油小餅','#f4e2b8','#b8541e','cookie'),
       ('蜜蘋果乾','#b8d84a','#1d5a3a','fruit'),('黑胡椒薯條','#33343c','#f2c230','shrimp'),('魚片脆餅','#2a78b8','#ffffff','fish'),('夾心巧克力','#8a1c2c','#f4d7a0','choco'),('水果軟糖','#f28ab0','#ffffff','fruit'),('原味米果','#fff0d0','#c9372c','rice'),('抹茶夾心酥','#7aa84a','#fffbe0','leaf'),('牛奶糖','#a8d4f0','#1d4f91','milk')]
    def f(d,t,q,a,i):
        n,b,c,k=a;d.rectangle([0,0,q,q],fill=b);e=tuple(int(v*.86) for v in Image.new('RGB',(1,1),b).getpixel((0,0)))
        if i%3==0:rays(d,q,e,.5,.6)
        elif i%3==1:
            for y in range(6):d.line([(0,q*(.1+y*.2)),(q,q*(-.1+y*.2))],fill=e,width=int(q*.05))
        else:d.ellipse([-.2*q,.42*q,1.2*q,1.5*q],fill=e)
        for y in(0,.955):d.rectangle([0,y*q,q,(y+.045)*q],fill='#d8d8dc');[d.line([(x*q/26,y*q),(x*q/26,(y+.045)*q)],fill='#a8a8b0',width=2) for x in range(27)]
        d.rounded_rectangle([.10*q,.13*q,.90*q,.42*q],radius=.06*q,fill=c);s=min(.17*q,.74*q/len(n));txt(d,.5*q,.27*q,n,s,b if abs(Image.new('L',(1,1),b).getpixel((0,0))-Image.new('L',(1,1),c).getpixel((0,0)))>85 else '#fffbe8' if Image.new('L',(1,1),c).getpixel((0,0))<150 else '#3a2010');food(d,k,.5*q,.67*q,.25*q,i);moon(d,.14*q,.90*q,.045*q,'#ffd35a',b);txt(d,.80*q,.90*q,f'{45+i*5}g',.05*q,c)
    return cells(f,L)
def packs():
    L=[('牛奶餅乾','#fff2d8','#1d6fb8','cookie'),('巧克力棒','#7a1c22','#ffe2a8','choco'),('口香糖','#18a0a8','#ffffff','leaf'),('喉糖','#2f7a3a','#f7e27a','leaf'),('布丁粉','#ffd35a','#a8401c','milk'),('咖哩塊','#e07a1c','#fff6d8','noodle'),('面紙','#d8ecf8','#3a78b0','star'),('OK 繃','#f4d0b0','#c9372c','star'),
       ('電池','#23242c','#ffd23c','star'),('沖泡可可','#5a2f1c','#ffe9c8','coffee'),('麥片','#f28a3a','#fff8e0','fruit'),('茶包','#4a7a3a','#fff3c8','leaf'),('方糖','#e8f0f4','#d8547a','milk'),('濾掛咖啡','#3a2a24','#e8c08a','coffee'),('水果糖','#e85a8a','#fff0a8','fruit'),('肥皂','#c8e8d8','#2a6a5a','leaf')]
    def f(d,t,q,a,i):
        n,b,c,k=a;d.rectangle([0,0,q,q],fill=b);d.rectangle([.06*q,.06*q,.94*q,.94*q],outline=c,width=int(.014*q));s=min(.19*q,.78*q/len(n));lt=Image.new('L',(1,1),c).getpixel((0,0))
        d.rectangle([.06*q,.60*q,.94*q,.88*q],fill=c);txt(d,.5*q,.74*q,n,s,b);food(d,k,.5*q,.34*q,.24*q,i+40)
    return cells(f,L)
def drinks():
    """寶特瓶：直的一條包一圈；上面 18% 是瓶蓋"""
    L=[('綠茶','#a8b83a','#2f7a3a','#fff','#2f7a3a'),('烏龍茶','#b0702a','#5a3a1c','#ffe9b8','#5a3a1c'),('紅茶','#a83a1c','#c9281e','#fff3d0','#c9281e'),('麥茶','#8a5a2a','#f2c230','#5a2a10','#f2c230'),('礦泉水','#d4ecf8','#2a78c8','#fff','#2a78c8'),('檸檬水','#f0f0a8','#f7d02c','#2f7a3a','#f7d02c'),('柳橙汁','#f79a1c','#fff','#e8641c','#e8641c'),('葡萄汁','#5a2a6a','#6a3a8c','#fff','#6a3a8c'),
       ('運動飲料','#e4eef4','#1d5fb0','#fff','#1d5fb0'),('氣泡水','#d8f0ec','#18a0a8','#fff','#18a0a8'),('奶茶','#d8b088','#8a4a24','#fff3dc','#8a4a24'),('蘋果汁','#e8c04a','#c9281e','#fff','#c9281e'),('可樂','#2a1410','#3a2a8c','#ffd35a','#3a2a8c'),('冬瓜茶','#7a4a1c','#7ab648','#fff','#7ab648'),('黑咖啡','#20140e','#23242c','#e8c08a','#23242c'),('白桃水','#f8dcd8','#f28ab0','#fff','#f28ab0')]
    def f(d,t,q,a,i):
        n,b,c,e,cap=a;d.rectangle([0,0,q,q],fill=b);d.rectangle([0,0,q,.17*q],fill=cap)
        for x in range(40):d.line([(x*q/40,0),(x*q/40,.13*q)],fill=tuple(int(v*.8) for v in Image.new('RGB',(1,1),cap).getpixel((0,0))),width=3)
        d.rectangle([0,.42*q,q,.86*q],fill=c);d.rectangle([0,.42*q,q,.445*q],fill=e);d.rectangle([0,.835*q,q,.86*q],fill=e)
        for x in(.25,.75):txt(d,x*q,.63*q,n,min(.17*q,.44*q/len(n)),e)
        for x in(0,.5,1):d.ellipse([(x-.05)*q,.70*q,(x+.05)*q,.80*q],fill=e)
        for x in(.06,.31,.56,.81):d.rectangle([x*q,.17*q,(x+.025)*q,.40*q],fill=tuple(min(255,int(v*1.25+20)) for v in Image.new('RGB',(1,1),b).getpixel((0,0))))
    return cells(f,L)
def cups():
    """前 8 格飲料罐、後 8 格杯麵"""
    L=[('汽水','#2a9ad0','#fff'),('果汁','#f28a24','#fff6d8'),('咖啡','#4a2a18','#e8c08a'),('八寶粥','#8a1c2c','#ffe2a8'),('氣泡茶','#7ab648','#fff'),('沙士','#3a1c14','#ffd35a'),('芭樂汁','#f28a9a','#2f7a3a'),('奶昔','#f4e2c8','#c9547a'),('牛肉麵','#b8281e','#ffd84a'),('海鮮麵','#2a78b8','#fff6d8'),('泡菜麵','#e0502a','#fff'),('雞湯麵','#f2c230','#a8401c'),('蔥油麵','#3a8a4a','#fff3c8'),('味噌麵','#d89a4a','#5a2410'),('麻辣燙','#5a1420','#ff9a5a'),('酸辣粉','#f0a83a','#8a1c1c')]
    def f(d,t,q,a,i):
        n,b,c=a;d.rectangle([0,0,q,q],fill=b);k=i>=8
        for x in(.25,.75):
            txt(d,x*q,(.34 if k else .40)*q,n,min(.20*q,.44*q/len(n)),c,3,tuple(int(v*.7) for v in Image.new('RGB',(1,1),b).getpixel((0,0))));food(d,'noodle' if k else('fruit','fruit','coffee','noodle','leaf','star','fruit','milk')[i],x*q,.70*q,.17*q,i)
        d.rectangle([0,0,q,.05*q],fill='#c8c8cc' if not k else c);d.rectangle([0,.95*q,q,q],fill='#c8c8cc' if not k else c)
        for x in(0,.5):d.rectangle([(x-.012)*q,.05*q,(x+.012)*q,.95*q],fill=c)
    return cells(f,L)
def fresh():
    """飯糰 4、三明治 2、麵包 4、便當上蓋 6"""
    def f(d,t,q,k,i):
        g=R(i+5);B=lambda x0,y0,x1,y1,c:d.rectangle([x0*q,y0*q,x1*q,y1*q],fill=c);E=lambda x,y,a,b,c:d.ellipse([(x-a)*q,(y-b)*q,(x+a)*q,(y+b)*q],fill=c)
        if i<4:
            c=('#d8362a','#2a78b8','#2f7a3a','#f08a24')[i];B(0,0,1,1,'#1c2a22');[d.line([(g.random()*q,g.random()*q),(g.random()*q,g.random()*q)],fill='#26382c',width=3) for _ in range(40)];B(.2,.36,.8,.98,'#fffdf4');B(.2,.36,.8,.60,c);txt(d,.5*q,.48*q,('鮪魚','鮭魚','海苔','肉鬆')[i],.2*q,'#fff');txt(d,.5*q,.72*q,'飯糰',.13*q,'#333');[d.line([((.27+j*.025)*q,.84*q),((.27+j*.025)*q,.94*q)],fill='#222',width=int(2+g.random()*6)) for j in range(19)]
        elif i<6:
            B(0,0,1,1,'#f3dcae');c=[('#7ab648','#f4b8a8','#ffe37a'),('#fff4d0','#d8362a','#7ab648')][i-4]
            for j in range(3):B(0,.25+j*.17,1,.40+j*.17,c[j]);[E(g.random(),.25+j*.17,.05,.02,c[j]) for _ in range(14)]
            B(.28,.30,.72,.74,'#fffdf4');txt(d,.5*q,.44*q,('火腿','草莓')[i-4],.17*q,'#a8401c');txt(d,.5*q,.62*q,'三明治',.12*q,'#333')
        elif i<10:
            B(0,0,1,1,('#d99a4a','#c9803a','#e0b070','#a8602a')[i-6]);[E(g.random(),g.random(),.12,.08,('#e8b46a','#d99a50','#f0c890','#c07a3a')[i-6]) for _ in range(16)]
            if i==7:[E(g.random(),g.random(),.02,.014,'#fff3d0') for _ in range(50)]
            if i==9:[E(g.random(),g.random(),.05,.05,'#4a2413') for _ in range(9)]
            B(.22,.34,.78,.68,'#fffdf4');txt(d,.5*q,.51*q,('奶油麵包','芝麻麵包','菠蘿麵包','巧克力包')[i-6],.125*q,'#8a3a14')
        else:
            B(0,0,1,1,'#1c1c20');d.rounded_rectangle([.05*q,.05*q,.95*q,.95*q],radius=.05*q,fill='#2a2a30');B(.09,.09,.55,.91,'#fbf8ee');[E(.09+.46*g.random(),.09+.82*g.random(),.012,.006,'#e4dcc8') for _ in range(160)];c=[('#a8501c','#f2c230','#4c8f2f'),('#e8886a','#7ab648','#f4e2b8'),('#7a3a1c','#d8362a','#7ab648'),('#d99a3a','#4c8f2f','#fff'),('#c9372c','#f7d02c','#2f7a3a'),('#e8b04a','#a83a5a','#5a8a3a')][i-10]
            for j,h in enumerate(((.09,.50),(.52,.70),(.72,.91))):
                B(.58,h[0],.91,h[1],'#33333a')
                for _ in range(16):E(.62+.25*g.random(),h[0]+.03+(h[1]-h[0]-.06)*g.random(),.05,.035,c[j])
            B(.12,.40,.52,.62,('#d8362a','#2b2a5e')[i%2]);txt(d,.32*q,.51*q,('排骨飯','鮭魚飯','滷肉飯','雞腿飯','泡菜飯','咖哩飯')[i-10],.115*q,'#fff')
    return cells(f,list(range(16)))
def mags():
    T=['貓咪月刊','小旅行','好好吃','植物生活','星空','咖啡時光','手作日','腳踏車','老房子','海邊','釣魚','漫畫','攝影','露營趣','編織','拼圖'];C=['#f0785a','#2a9ad0','#f2c230','#4c8f2f','#2b2a5e','#7a4a2a','#e85a8a','#18a0a8','#b8542e','#6ab8d8','#1d4f91','#ffd35a','#33343c','#7ab648','#a86ab8','#f08a24'];K=['cookie','fruit','noodle','leaf','star','coffee','choco','fish']
    def f(d,t,q,a,i):
        g=R(i);b=C[i];d.rectangle([0,0,q,q],fill=b);d.rectangle([0,.32*q,q,q],fill=C[(i+5)%16]);d.ellipse([.05*q,.30*q,.95*q,1.2*q],fill=C[(i+9)%16]);food(d,K[i%8],.5*q,.62*q,.30*q,i);txt(d,.5*q,.16*q,T[i],min(.24*q,.86*q/len(T[i])),'#fff' if i not in(2,11) else '#33343c',4,'#33343c' if i not in(2,11) else None);d.rectangle([.05*q,.88*q,.62*q,.94*q],fill='#fff');d.rectangle([.05*q,.79*q,.45*q,.84*q],fill='#fff')
    return cells(f,T)
def signs():
    """1024：上 1/4 店招長條；下面 3×2 海報與小牌子"""
    S=2;z=1024*S;im=new(NAVY,z);d=ImageDraw.Draw(im);u=S
    d.rectangle([0,0,z,256*u],fill=NAVY);d.rectangle([0,214*u,z,232*u],fill=MOON);d.rectangle([0,232*u,z,256*u],fill=CORAL);moon(d,150*u,108*u,74*u);star(d,196*u,74*u,16*u,CREAM);txt(d,560*u,108*u,'月亮超商',150*u,CREAM);txt(d,936*u,150*u,'24H',46*u,MOON)
    P=[(MOON,NAVY,'熱咖啡','第二杯半價','coffee'),(CORAL,CREAM,'今日便當','熱熱吃','noodle'),('#7ab648','#fffbe0','水果季','新鮮到店','fruit'),(CREAM,CORAL,'麵包','每天現烤','cookie')]
    for i,(b,c,t,s,k) in enumerate(P):
        x,y=i*256*u,256*u;q=256*u;t_=new(b,q);e=ImageDraw.Draw(t_);e.rectangle([0,1.0*q,q,q],fill=c);im.paste(t_,(x,y))
        t_=new(b,q);e=ImageDraw.Draw(t_);rays(e,q,tuple(int(v*.92) for v in Image.new('RGB',(1,1),b).getpixel((0,0))),.5,.55);food(e,k,.5*q,.62*q,.26*q,i);txt(e,.5*q,.19*q,t,min(.25*q,.9*q/len(t)),c,5,b);e.rectangle([0,.88*q,q,q],fill=c);txt(e,.5*q,.94*q,s,.085*q,b);im.paste(t_,(x,y))
    # 價格條 512~576、分類牌 576~832、螢幕 832~1024
    d.rectangle([0,512*u,z,576*u],fill='#f4f4f0')
    for i in range(16):x=i*64*u;d.rectangle([x+5*u,517*u,x+59*u,571*u],fill=('#fff','#fff','#ffe37a')[i%3],outline='#c8c8c8',width=2);txt(d,x+32*u,550*u,str([25,30,35,39,45,49,55,59][i%8]),26*u,'#c9281e');d.rectangle([x+12*u,524*u,x+50*u,530*u],fill='#666')
    for i,(t,b) in enumerate((('飲料',NAVY),('餅乾零食',CORAL),('泡麵',NAVY),('生活用品',CORAL),('雜誌',NAVY),('鮮食',CORAL),('座位區',NAVY),('洗手間',CORAL))):
        x,y=i%4*256*u,(576+i//4*128)*u;d.rectangle([x,y,x+256*u,y+128*u],fill=b);d.rectangle([x,y+112*u,x+256*u,y+128*u],fill=MOON);txt(d,x+128*u,y+58*u,t,60*u if len(t)<4 else 52*u,CREAM)
    d.rectangle([0,832*u,z,z],fill='#10131c')
    for i in range(4):                                       # 螢幕：收銀、提款、影印、監視
        x=i*256*u;b=('#1d4f91','#2b2a5e','#e8eef4','#20262c')[i];d.rectangle([x+8*u,840*u,x+248*u,1016*u],fill=b)
        if i==0:[d.rounded_rectangle([x+(20+c*44)*u,(856+r_*38)*u,x+(58+c*44)*u,(888+r_*38)*u],radius=6*u,fill=(MOON,CORAL,'#7ab648','#fff','#6ab8d8')[(c+r_*2)%5]) for c in range(5) for r_ in range(4)]
        elif i==1:moon(d,x+70*u,900*u,34*u,MOON,b);txt(d,x+160*u,900*u,'提款',46*u,CREAM);txt(d,x+128*u,970*u,'請插入卡片',28*u,CREAM)
        elif i==2:txt(d,x+128*u,890*u,'影印',56*u,NAVY);[d.rounded_rectangle([x+(24+c*72)*u,940*u,x+(86+c*72)*u,996*u],radius=8*u,fill=(CORAL,MOON,'#6ab8d8')[c]) for c in range(3)]
        else:[(d.rectangle([x+(14+c*118)*u,(846+r_*84)*u,x+(126+c*118)*u,(924+r_*84)*u],fill=('#3a4a44','#4a4a3a','#3a3f4c','#4a3f3f')[c+r_*2]),d.polygon([(x+(14+c*118)*u,(924+r_*84)*u),(x+(60+c*118)*u,(880+r_*84)*u),(x+(126+c*118)*u,(924+r_*84)*u)],fill='#7a8a84')) for c in range(2) for r_ in range(2)]
    return im.resize((1024,1024),Image.LANCZOS)
def night(z=1024):
    """門外的夜晚街道：失焦的招牌、路燈、車燈"""
    g=R(8);im=Image.new('RGB',(z,z),'#141a30');d=ImageDraw.Draw(im)
    for y in range(int(z*.62)):t=y/(z*.62);d.line([(0,y),(z,y)],fill=(int(16+34*t),int(20+34*t),int(46+44*t)))
    x=0
    while x<z:
        w_=int(60+g.random()*90);h=int(z*(.30+.26*g.random()));c=[(44,42,58),(58,48,52),(38,46,60),(66,56,56)][int(g.integers(4))];y0=int(z*.62)-h;d.rectangle([x,y0,x+w_,int(z*.62)],fill=c)
        for yy in range(y0+14,int(z*.50),26):
            for xx in range(x+8,x+w_-12,22):
                if g.random()<.45:d.rectangle([xx,yy,xx+12,yy+15],fill=[(255,214,140),(250,236,200),(180,210,240)][int(g.integers(3))])
        d.rectangle([x+3,int(z*.535),x+w_-3,int(z*.575)],fill=[(240,80,60),(60,170,120),(250,190,60),(70,130,230),(236,110,160)][int(g.integers(5))]);d.rectangle([x+6,int(z*.578),x+w_-6,int(z*.62)],fill=[(255,226,170),(225,235,245),(90,80,80)][int(g.integers(3))]);x+=w_
    d.rectangle([0,int(z*.62),z,z],fill=(40,42,52));d.rectangle([0,int(z*.62),z,int(z*.645)],fill=(86,84,86))
    for i in range(9):xx=g.random()*z;yy=z*(.655+.02*g.random());[d.ellipse([xx+k-7,yy-7,xx+k+7,yy+7],fill=c) for k,c in((0,(255,250,225)),(46,(255,250,225)))]
    for i in range(40):xx=g.random()*z;yy=z*(.66+.3*g.random());d.ellipse([xx-30,yy-3,xx+30,yy+3],fill=(96,82,80))
    im=im.filter(ImageFilter.GaussianBlur(z/420))
    a=np.asarray(im,np.float32)/255;b=np.asarray(im.filter(ImageFilter.GaussianBlur(z/50)),np.float32)/255;return im8(a*.95+b*.35)
def floor(z=1024):
    f=fbm(z,6,4,3);y,x=np.mgrid[0:z,0:z]/z*2;d=np.minimum(np.abs(x-np.round(x)),np.abs(y-np.round(y)))*z/2;s=np.clip(1-d/2.2,0,1);k=R(2).random((3,3));k[2]=k[0];k[:,2]=k[:,0];t=k[np.floor(y).astype(int)%2,np.floor(x).astype(int)%2];g=R(4).random((z,z));sp=(blur(g,1.)-.5)*.22;c=np.array([.87,.855,.82])*(1+.02*f+.025*(t-.5)+sp)[...,None]*(1-.42*s)[...,None];return im8(c),nor(-s*3,1.)
def ceil(z=512):
    y,x=np.mgrid[0:z,0:z]/z;d=np.minimum(np.minimum(x,1-x),np.minimum(y,1-y))*z;s=np.clip(1-d/9,0,1);g=blur(R(5).random((z,z)),1.2);p=np.clip((g-.5)*6,-1,1);c=np.array([.90,.90,.885])*(1+.03*p*(s<=0))[...,None]*(1-.10*(s>0))[...,None];return im8(c),nor(np.where(s>0,2.,p*.3),1.)
def panel(col,z=512):
    """冷凍庫的保溫板：直的凹槽"""
    y,x=np.mgrid[0:z,0:z]/z*4;d=np.abs(x-np.round(x))*z/4;s=np.clip(1-d/3,0,1);f=fbm(z,5,3,9);return im8(C(col)*(1+.03*f-.35*s)[...,None]),nor(-s*3,1.)
if __name__=='__main__':
    A=[bags(),packs(),drinks(),cups(),fresh(),mags(),signs(),night()];o=Image.new('RGB',(2400,1200))
    for i,a in enumerate(A):o.paste(a.convert('RGB').resize((596,596),Image.LANCZOS),(i%4*600,i//4*600))
    o.save('p.jpg',quality=92)
