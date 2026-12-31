# 地圖 5：繪畫館——深紅大廳掛巨幅名畫，旁邊是灰綠拱頂長廳、藍色小畫室和修復工作室
# 參考實景：羅浮宮 Salle Mollien、Salle Daru、Galerie Médicis（照片出處寫在 README）；畫作是大都會美術館公開授權名畫
from kit3 import *
BIGA=dict(delaware=(11417,'橫渡德拉瓦河'),andes=(10481,'安地斯之心'),rocky=(10154,'落磯山'),planets=(437790,'行星與大陸'),harvest=(435809,'收割者'),horse=(435702,'馬市'),samson=(436603,'參孫被擒'),sabine=(437329,'劫奪薩賓婦女'),socrates=(436105,'蘇格拉底之死'),wheat=(436535,'柏樹與麥田'),rembrandt=(437397,'林布蘭自畫像'),boat=(436947,'划船'))
SMA=dict(pareja=(437869,'胡安像'),venice=(437853,'威尼斯河口'),osorio=(436545,'紅衣小男孩'),oxbow=(10497,'牛軛湖'),gulf=(11122,'灣流'),madame=(12127,'黑衣夫人'),homer=(437394,'哲人與荷馬胸像'),beech=(10786,'山毛櫸林'),reading=(435991,'讀書的女子'),cypress=(437980,'絲柏'),lavo=(436106,'拉瓦節夫婦'),toledo=(436575,'托雷多風景'),lady=(436964,'女士與鸚鵡'),louis=(437464,'少年路易十五'),pitcher=(437881,'持水壺的女子'),vermeer=(437879,'少女習作'),lute=(439933,'彈魯特琴的人'),mezzetin=(437926,'梅澤坦'),farren=(436851,'法倫小姐'),bubble=(435888,'吹泡泡'))
def art5(w,k):
    k.al=[];k.am={};T={}
    def rd(p,c=.018):m=Image.open(p).convert('RGB');W_,H_=m.size;return m.crop((int(W_*c),int(H_*c),int(W_*(1-c)),int(H_*(1-c))))
    def br(m):a=np.asarray(m,np.float32)/255;return Image.fromarray((np.clip(a,0,1)**.84*255).astype(np.uint8))
    for n,(i,t) in BIGA.items():m=rd(f'{AS}a/big_{i}.jpg',.03 if n in('horse','samson') else .018);e=.5/1024;k.am[n]=(len(k.al),e,e,1-e,1-e,m.width/m.height);k.al.append(w.layer('big_'+n,True,br(m.resize((1024,1024),Image.LANCZOS)),None,.42));T[n]=f'名畫《{t}》'
    L=list(SMA)
    for j in range(0,len(L),4):
        o=Image.new('RGB',(1024,1024))
        for q,n in enumerate(L[j:j+4]):
            i,t=SMA[n];m=rd(f'{AS}a/{i}.jpg',.03);x,y=q%2*512,q//2*512;o.paste(br(m.resize((512,512),Image.LANCZOS)),(x,y));e=1.5/1024;k.am[n]=(len(k.al),x/1024+e,1-(y+512)/1024+e,(x+512)/1024-e,1-y/1024-e,m.width/m.height);T[n]=f'名畫《{t}》'
        k.al.append(w.layer(f'sm{j}',True,o,None,.42))
    return T
def build():
    X,Y,Z=30.,19.,7.2;w=World('m5',(X,Y,Z),8);q=lib(w);k=q.k;P=q.P;WM,PM,SM,KM,GR,ORN,GO,BR,DK,WD,LB,HP,IV,SK,COF,GW=[getattr(q,n) for n in 'WM PM SM KM GR ORN GO BR DK WD LB HP IV SK COF GW'.split()]
    G=lambda key,fn,big=True,r=.8:(lambda g:w.layer(key,big,g[0],g[1],r))(gen(key,fn))
    print('HP',HP.d.dtype,HP.d.shape,HP.d.reshape(-1,HP.d.shape[-1]).mean(0));dd=HP.d.astype(np.float32);gg=dd[...,:3].mean(-1,keepdims=True);dd[...,:3]=(dd[...,:3]*.62+gg*.38)*np.array([1.10,1.06,.98]);HP.d=np.clip(dd,0,255 if HP.d.dtype==np.uint8 else 1).astype(HP.d.dtype)
    RD=G('redcl',lambda:p3.cloth('#6c3431',5),r=.9);BU=G('blucl',lambda:p3.cloth('#2f4a63',6),r=.9);CV=G('redcove',p3.redcove,r=.55);SL=G('slate',p3.slate,r=.35);PG=w.layer('greypil',False,*p3.stone('#8f948c',44,z=512,k=.05),r=.7);WS=w.layer('white_st',True,*p3.stone('#ddd3c0',22,k=.06),r=.55);LE=w.layer('blackle',False,(.085,.08,.08),*p3.stone('#808080',3,z=512)[1:],r=.42);OK=w.tex('oak_veneer_01',tint=(1.05,.88,.66),big=False);CVS=w.layer('canvas_b',False,*p3.cloth('#c9b58f',9,512),r=.95)
    TT=art5(w,k);L3=lib3(w,q,HP,IV,WS,IV,IV);q4,flat,up,ped,scan,lady,seat=[getattr(L3,n) for n in 'q4 flat up ped scan lady seat'.split()];V=Vector
    yR=9.0;y2=9.4;xg=16.0;x2=16.4;xb=22.6;x3=23.0;Hd=2.65
    flat(0,0,X,yR,0,HP,1.7);flat(0,y2,xg,Y,0,HP,1.7);flat(x2,y2,xb,Y,0,q.PQ,1.2);flat(x3,y2,X,Y,0,w.tex('plank_flooring_03',tint=(1.05,.95,.85)),2.)
    dR=[(3.0,4.7),(11.3,13.0),(18.8,20.3),(25.8,27.3)]                 # 紅廳往裡面的門（x）
    dg=(13.4,15.0);db=(15.2,16.7)
    rv=lambda Ln,D:[(Ln-b,Ln-a,Hd) for a,b in D]
    # ===== 紅廳 =====
    zw=4.75;zt=6.35;cv=2.75;NR=((X,yR),(0,yR));SR=((0,0),(X,0));ER=((X,0),(X,yR));WR=((0,yR),(0,0))
    k.wall(*SR,0,zw,RD,2.2);k.wall(*NR,0,zw,RD,2.2,rv(X,dR));k.wall(*ER,0,zw,RD,2.2);k.wall(*WR,0,zw,RD,2.2)
    DADO=[(0,0),(.07,0),(.07,.10),(.045,.14),(.045,.50),(.06,.53),(.085,.56),(.085,.60),(0,.62)];CORN=[(0,0),(.03,.02),(.05,.08),(.14,.15),(.17,.20),(.17,.26),(.26,.31),(.26,.37),(0,.37)]
    for a,b,h in((*SR,()),(*NR,rv(X,dR)),(*ER,()),(*WR,())):
        k.run(a,b,0,DADO,KM,1.2,0,h,True);k.run(a,b,.60,[(.02,0),(.05,.01),(.05,.05),(0,.06)],GO,1.,0,h);k.run(a,b,zw-.42,[(0,0),(.022,.01),(.022,.20),(0,.21)],ORN,1.,1);k.run(a,b,zw-.20,CORN,GO,1.);k.run(a,b,zw+.17,[(.10,0),(.20,.02),(.20,.09),(.10,.10)],ORN,1.,1)
    m=12;ar=[(cv*(1-math.cos(math.pi/2*i/m)),zw+.05+(zt-zw-.05)*math.sin(math.pi/2*i/m)) for i in range(m+1)];al=[0]
    for a,b in zip(ar,ar[1:]):al.append(al[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    nu=12
    for sg,y0 in((1,0),(-1,yR)):k.grid([[(X*i/nu,y0+sg*a,z) for a,z in ar] for i in range(nu+1)],[[(X*i/nu/3.0,l/al[-1]) for l in al] for i in range(nu+1)],CV,lambda c:V((0,yR/2-c.y,-1)))['lw']=.8
    ys0,ys1=cv,yR-cv
    for x,n in((0,1),(X,-1)):k.grid([[(x,a,z) for a,z in ar]+[(x,yR-a,z) for a,z in ar[::-1]],[(x,a,zw) for a,z in ar]+[(x,yR-a,zw) for a,z in ar[::-1]]],[[(a/3.,(z-zw)/1.9) for a,z in ar]+[((yR-a)/3.,(z-zw)/1.9) for a,z in ar[::-1]],[(a/3.,0) for a,z in ar]+[((yR-a)/3.,0) for a,z in ar[::-1]]],CV,lambda c:V((n,0,0)),False)
    for i in range(4):                                       # 四大片天窗，中間金色橫樑
        a,b=X*i/4+.18,X*(i+1)/4-.18;n=round((b-a)/1.15);w.quad((a,ys1,zt+.28),(b-a,0,0),(0,ys0-ys1,0),SK,emit=2.6,uv=[(0,0),(n,0),(n,3),(0,3)])
        for p_,d_ in(((a,ys0,zt),(b-a,0,0)),((b,ys1,zt),(a-b,0,0)),((b,ys0,zt),(0,ys1-ys0,0)),((a,ys1,zt),(0,ys0-ys1,0))):w.wall(p_,d_,(0,0,.28),GO,1.)
        w.light('AREA',((a+b)/2,yR/2,zt+.2),360,(.95,.97,1.),b-a-.2,(0,0,0),ys1-ys0-.2)
    for i in range(5):
        x=X*i/4;x0=max(0,x-.18);x1=min(X,x+.18);q4((x0,ys0,zt),(x1,ys0,zt),(x1,ys1,zt),(x0,ys1,zt),GO,(0,0,-1),1.)
    for y,o_ in((ys0,(0,-1,0)),(ys1,(0,1,0))):k.sweep([(0,y,zt),(X,y,zt)],o_,(0,0,-1),[(-.02,0),(-.02,.05),(.05,.09),(.13,.09),(.20,.0)],ORN,1.,1,False)
    # ===== 灰綠長廳（拱頂） =====
    cy=(y2+Y)/2;bh=(Y-y2)/2;z4=4.15;Rg=2.35;ang=math.acos(1.55/bh)
    NG=((xg,Y),(0,Y));SG=((0,y2),(xg,y2));EG=((xg,y2),(xg,Y));WG=((0,Y),(0,y2));hS=[(a,b,Hd) for a,b in dR[:2]];hE=[(dg[0]-y2,dg[1]-y2,Hd)]
    for a,b,h in((*NG,()),(*SG,hS),(*EG,hE),(*WG,())):
        k.wall(a,b,0,z4,SL,1.6,h);k.run(a,b,0,[(0,0),(.09,0),(.09,.30),(.06,.36),(0,.38)],q4 and SL,1.2,0,h,True);k.run(a,b,z4-.55,[(0,0),(.10,0),(.10,.30),(.14,.36),(.20,.42),(.20,.50),(0,.55)],PG,1.)
        A_,B_=V((*a,0)),V((*b,0));d=B_-A_;ln=d.length;d/=ln;n=V((-d.y,d.x,0));N=round(ln/2.62) if ln>12 else 1
        for i in range(N+1):
            u=ln*i/N;u=min(max(u,.17),ln-.17)
            if any(h0-.2<u<h1+.2 for h0,h1,_ in h):continue
            c=A_+d*u+n*.05;w.box((c.x,c.y,z4/2-.2),(.34,.12,z4-.45) if abs(d.x)>.5 else (.12,.34,z4-.45),PG,1.,bev=.008)
    k.vault('x',0,xg,cy,bh,z4,Rg,IV,9,2.,0,ang);k.vault('x',0,xg,cy,bh,z4,Rg,IV,9,2.,math.pi-ang,math.pi);zv=z4+Rg*math.sin(ang);ya,yb=cy-1.55,cy+1.55
    for x,n in((0,(1,0,0)),(xg,(-1,0,0))):k.lun('x',x,cy,bh,z4,Rg,IV,n)
    for i in range(3):
        a,b=xg*i/3+.35,xg*(i+1)/3-.35;n=round((b-a)/1.1);w.quad((a,yb,zv+.35),(b-a,0,0),(0,ya-yb,0),SK,emit=2.4,uv=[(0,0),(n,0),(n,3),(0,3)])
        for p_,d_ in(((a,ya,zv),(b-a,0,0)),((b,yb,zv),(a-b,0,0)),((b,ya,zv),(0,yb-ya,0)),((a,yb,zv),(0,ya-yb,0))):w.wall(p_,d_,(0,0,.35),IV,1.6)
        w.light('AREA',((a+b)/2,cy,zv+.25),300,(.95,.97,1.),b-a-.2,(0,0,0),2.8)
    for i in range(4):x=xg*i/3;x0=max(0,x-.35);x1=min(xg,x+.35);q4((x0,ya,zv),(x1,ya,zv),(x1,yb,zv),(x0,yb,zv),IV,(0,0,-1),1.6)
    # ===== 藍色小畫室 =====
    zc=3.75
    for a,b,h in(((xb,Y),(x2,Y),()),((x2,y2),(xb,y2),[(dR[2][0]-x2,dR[2][1]-x2,Hd)]),((xb,y2),(xb,Y),[(db[0]-y2,db[1]-y2,Hd)]),((x2,Y),(x2,y2),[(Y-dg[1],Y-dg[0],Hd)])):
        k.wall(a,b,0,zc,BU,1.9,h);k.run(a,b,0,DADO,WM,1.2,0,h,True);k.run(a,b,zc-.36,CORN,GO,1.);k.run(a,b,zc-.55,[(0,0),(.022,.01),(.022,.16),(0,.17)],ORN,1.,1)
    q4((x2,y2,zc),(xb,y2,zc),(xb,Y,zc),(x2,Y,zc),COF,(0,0,-1),1.35)
    # ===== 修復工作室 =====
    zk=4.1
    for a,b,h in(((X,Y),(x3,Y),()),((x3,y2),(X,y2),[(dR[3][0]-x3,dR[3][1]-x3,Hd)]),((x3,Y),(x3,y2),[(Y-db[1],Y-db[0],Hd)])):k.wall(a,b,0,zk,GW,1.8,h);k.run(a,b,0,[(0,0),(.03,0),(.03,.16),(0,.18)],OK,1.,0,h,True)
    wy=[(10.6,12.6),(13.4,15.4),(16.2,18.2)];wz0,wz1=1.15,3.35;ed=[y2]+[t for a in wy for t in a]+[Y]
    k.wall((X,y2),(X,Y),0,wz0,GW,1.8);k.wall((X,y2),(X,Y),wz1,zk,GW,1.8)
    for a,b in zip(ed[::2],ed[1::2]):k.wall((X,a),(X,b),wz0,wz1,GW,1.8)
    for a,b in wy:q.window((X,a),(0,1),(-1,0),b-a,wz0,wz1,WS,3,4);w.light('AREA',(X+.12,(a+b)/2,(wz0+wz1)/2),190,(.86,.93,1.),wz1-wz0-.1,(0,90,0),b-a-.1)
    q4((x3,y2,zk),(X,y2,zk),(X,Y,zk),(x3,Y,zk),IV,(0,0,-1),1.8)
    for y in(11.4,14.2,17.0):w.box(((x3+X)/2,y,zk-.12),(X-x3,.24,.24),OK,1.,bev=.01,col=False)
    # 門
    for i,(a,b) in enumerate(dR):q.door(((a+b)/2,(yR+y2)/2),b-a,Hd,'x',.40,KM if i<2 else PM)
    q.door(((xg+x2)/2,(dg[0]+dg[1])/2),dg[1]-dg[0],Hd,'y',.40,KM);q.door(((xb+x3)/2,(db[0]+db[1])/2),db[1]-db[0],Hd,'y',.40,PM)
    for a,b in dR:
        for x,n in((a,1),(b,-1)):up(x,yR,x,y2,0,Hd,IV,(n,0,0))
        q4((a,yR,Hd),(b,yR,Hd),(b,y2,Hd),(a,y2,Hd),IV,(0,0,-1))
        w.quad((a,yR,-.004),(b-a,0,0),(0,.4,0),HP,1.7,col=False)
    for (a,b),(xx0,xx1) in((dg,(xg,x2)),(db,(xb,x3))):
        for y,n in((a,1),(b,-1)):up(xx0,y,xx1,y,0,Hd,IV,(0,n,0))
        q4((xx0,a,Hd),(xx1,a,Hd),(xx1,b,Hd),(xx0,b,Hd),IV,(0,0,-1));w.quad((xx0,a,-.004),(.4,0,0),(0,b-a,0),HP,1.7,col=False)
    # ===== 掛畫 =====
    fr=lambda x,y,z,n,H,key,fw=.16,**o:k.frame((x,y,z),n,H,key,label=TT[key],fw=fw,**o)
    S_,N_,E_,W_=(0,1,0),(0,-1,0),(-1,0,0),(1,0,0)
    fr(5.2,0,2.45,S_,2.75,'delaware',.22);fr(15.0,0,2.45,S_,2.75,'horse',.22);fr(24.9,0,2.45,S_,2.70,'andes',.22)
    for x,a,b in((9.55,'pareja','venice'),(20.35,'osorio','gulf')):fr(x,0,3.35,S_,1.15,a,.12);fr(x,0,1.72,S_,1.05,b,.11)
    fr(1.05,0,2.3,S_,1.75,'madame',.13);fr(28.95,0,2.3,S_,1.6,'homer',.13)
    fr(8.0,yR,2.5,N_,2.75,'sabine',.22);fr(15.9,yR,2.5,N_,2.75,'samson',.22);fr(23.05,yR,2.45,N_,2.55,'socrates',.20);fr(1.4,yR,2.35,N_,1.9,'toledo',.14);fr(28.75,yR,2.35,N_,1.9,'cypress',.13)
    fr(0,yR/2,2.55,W_,2.9,'rocky',.22);fr(X,yR/2,2.55,E_,3.0,'harvest',.22)
    # 灰綠廳：畫嵌在柱子中間
    for i,(key,H) in enumerate((('planets',2.65),('lavo',2.5),('farren',2.65),('rembrandt',2.35),('beech',2.6),('louis',2.5))):fr(xg-(i+.5)*xg/6,Y,2.05,N_,H,key,.11,L=GO)
    fr(6.67,y2,2.05,S_,2.6,'lady',.11,L=GO);fr(1.33,y2,2.05,S_,2.2,'pareja',.11,L=GO) if 0 else None
    fr(14.6,y2,2.0,S_,1.55,'reading',.11,L=GO);fr(0,cy,2.1,W_,1.65,'boat',.11,L=GO);fr(0,cy-3.55,2.0,W_,1.75,'mezzetin',.10,L=GO);fr(0,cy+3.55,2.0,W_,1.75,'lute',.10,L=GO);fr(xg,11.3,2.0,E_,1.7,'bubble',.10,L=GO);fr(xg,17.2,2.0,E_,1.6,'wheat',.11,L=GO)
    # 小畫室：小畫掛成兩排
    for x,ks in((17.45,('vermeer','pitcher')),(18.95,('reading','bubble')),(20.35,('mezzetin','lute')),(21.75,('venice','oxbow'))):
        fr(x,Y,2.52,N_,.88 if x<21 else .72,ks[0],.09);fr(x,Y,1.38,N_,.86 if x<21 else .72,ks[1],.09)
    for y,ks in((10.6,('osorio','cypress')),(12.2,('gulf','toledo')),(16.6,('lute','vermeer')),(18.0,('pitcher','lady'))):
        fr(x2,y,2.5,W_,.8 if ks[0]!='gulf' else .62,ks[0],.09);fr(x2,y,1.38,W_,.8,ks[1],.09)
    for y,ks in((11.0,('oxbow','venice')),(13.2,('wheat','boat'))):fr(xb,y,2.5,E_,.85,ks[0],.10);fr(xb,y,1.36,E_,.8,ks[1],.10)
    fr(xb,17.9,1.9,E_,1.2,'homer',.11);fr(17.4,y2,1.9,S_,1.2,'farren',.10);fr(21.6,y2,1.9,S_,1.2,'louis',.10)
    # ===== 家具 =====
    def lbench(x,y,rot,ln=2.3):
        """紅廳中間的黑皮長椅"""
        with w.obj('黑皮長椅',rot):
            c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v:(x+c*u-s*v,y+s*u+c*v)
            w.box((*at(0,0),.40),(ln,.84,.13),LE,.5,rot,bev=.035);w.box((*at(0,0),.315),(ln-.08,.76,.05),DK,.6,rot)
            for u in(-ln*.46,ln*.46):
                for v in(-.31,.31):w.box((*at(u,v),.145),(.075,.075,.29),DK,.6,rot)
            for v in(-.31,.31):w.box((*at(0,v),.08),(ln*.9,.04,.04),DK,.6,rot)
    for x in(4.2,9.4,20.6,25.8):lbench(x,yR/2,0)
    q.sofa(15.,yR/2)
    def wbench(x,y,rot,ln=1.9):
        """灰綠廳的車木腳長凳"""
        with w.obj('車木腳長凳',rot):
            c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v:(x+c*u-s*v,y+s*u+c*v)
            w.box((*at(0,0),.44),(ln,.50,.10),LE,.5,rot,bev=.03);w.box((*at(0,0),.365),(ln-.04,.46,.06),PG,.8,rot)
            for u in(-ln*.45,0,ln*.45):
                for v in(-.18,.18):k.lathe((*at(u,v),0),[(0,0),(.034,0),(.040,.03),(.026,.05),(.042,.10),(.042,.14),(.026,.17),(.034,.25),(.028,.31),(.04,.34)],PG,12,.3)
            for v in(-.18,.18):w.box((*at(0,v),.085),(ln*.9,.035,.04),PG,.8,rot)
    for x in(3.2,8.0,12.8):wbench(x,cy-.29,0);wbench(x,cy+.29,0)
    wbench(19.5,13.9,90,1.5)
    # 矮欄繩：沿紅廳兩邊
    for y,xs in((1.15,((2.6,7.8),(12.4,17.6),(22.3,27.5))),(yR-1.15,((5.6,10.4),(13.9,17.9),(21.2,24.9)))):
        for a,b in xs:
            with w.obj('矮欄繩',0):
                n=round((b-a)/1.25)
                for i in range(n+1):x=a+(b-a)*i/n;w.box((x,y,.24),(.022,.022,.46),BR,.5,bev=0,col=False);w.lathe((x,y,0),[(0,0),(.075,0),(.07,.016),(0,.02)],BR,14,col=False)
                k.beam((a,y,.455),(b,y,.455),.012,DK,col=False)
    # 胸像與花瓶
    for x,y,r_,n,s in((.75,1.0,45,'marble_bust_01',1.6),(X-.75,1.0,-45+0,'marble_bust_01',1.6),(.75,yR-.95,135,'horse_head',1.7),(X-.75,yR-.95,-135,'lion_head',1.7)):scan(n,x,y,ped(x,y,0,.52,.52,1.05,KM,0),r_,s,label={'marble_bust_01':'大石膏像','horse_head':'石馬頭','lion_head':'石獅頭'}[n],tri=4200)
    lady(1.0,17.9,0,45,1.7,23,.6,WS);lady(15.0,17.9,0,-45,1.7,31,.6,WS);lady(1.0,10.5,0,135,1.6,26,.6,WS,False,'無頭石像')
    for x,y in((5.5,cy),(10.5,cy)):
        with w.obj('大石甕',0):URN(k,(x,y,ped(x,y,0,.62,.62,.55,KM)),WM,1.1)
    with w.obj('玻璃展示櫃',90):
        for y in(11.8,):
            w.box((19.5,y,.40),(.8,1.5,.80),WD,1.,bev=.012);z1=1.42;t=.018
            for a in(-1,1):
                for b in(-1,1):w.box((19.5+a*.37,y+b*.72,(.80+z1)/2),(t,t,z1-.80),BR,.5,bev=0)
                w.box((19.5+a*.37,y,z1),(t,1.44,t),BR,.5,bev=0);w.box((19.5,y+a*.72,z1),(.74,t,t),BR,.5,bev=0)
    P('brass_vase_02',19.5,11.35,0,z=.80,s=.9,tri=1800,col=False);P('brass_goblets',19.45,11.8,20,z=.80,s=1.,tri=1800,col=False);P('mantel_clock_01',19.5,12.25,-90,z=.80,s=1.2,tri=2400,col=False)
    # ===== 修復工作室：大桌、鐵架、靠牆的畫 =====
    def table(x,y,rot,ln=2.4,wd=1.05,h=.86):
        with w.obj('工作桌',rot):
            c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v:(x+c*u-s*v,y+s*u+c*v);w.box((*at(0,0),h-.03),(ln,wd,.06),OK,1.,rot,bev=.008);w.box((*at(0,0),h-.11),(ln-.16,wd-.16,.10),OK,1.,rot)
            for u in(-1,1):
                for v in(-1,1):w.box((*at(u*(ln/2-.09),v*(wd/2-.09)),(h-.06)/2),(.085,.085,h-.06),OK,.8,rot)
            w.box((*at(0,0),.20),(ln-.18,wd-.22,.035),OK,1.,rot)
        return h
    h=table(26.4,12.6,90);h=table(25.2,16.9,0,2.2)
    with w.obj('攤在桌上的畫',90):
        i,u0,v0,u1,v1,ra=k.am['oxbow'];a=V((26.05,11.85,h+.03));w.box((26.4,12.45,h+.012),(.90,1.36,.024),OK,.8,bev=.004);w.mesh([(26.82,11.80,h+.026),(26.82,13.10,h+.026),(25.98,13.10,h+.026),(25.98,11.80,h+.026)],[(0,1,2,3)],[(u0,v0),(u1,v0),(u1,v1),(u0,v1)],k.al[i])
    P('desk_lamp_arm_01',26.75,13.5,200,z=h,s=1.,tri=2600,col=False);P('stationery_supplies',24.4,16.8,20,z=h,s=1.,tri=2200,col=False);P('wooden_bowl_01',25.0,17.1,0,z=h,s=1.,tri=900,col=False);P('oil_tin',25.6,16.7,30,z=h,s=1.,tri=1500,col=False);P('book_encyclopedia_set_01',26.3,11.62,90,z=h,s=1.,tri=2200,col=False)
    for y in(11.5,13.7):
        with w.obj('木層架',90):
            for a in(-.88,.88):
                for b in(.10,.50):w.box((x3+b,y+a,1.0),(.05,.05,2.0),OK,.8)
            for z in(.18,.72,1.26,1.94):w.box((x3+.30,y,z),(.46,1.86,.035),OK,1.)
    P('oil_tin',x3+.3,11.1,10,z=.74,s=1.,tri=1500,col=False);P('wooden_bowl_01',x3+.3,11.8,0,z=1.28,s=1.,tri=900,col=False);P('brass_vase_02',x3+.3,13.3,0,z=1.28,s=.8,tri=1800,col=False);P('book_encyclopedia_set_01',x3+.3,14.0,90,z=.74,s=1.,tri=2200,col=False);P('brass_goblets',x3+.3,14.1,0,z=1.28,s=1.,tri=1800,col=False)
    P('drawer_cabinet',28.9,9.85,180,s=1.,tri=3000);P('wooden_display_shelves_01',24.2,Y-.3,0,s=1.,tri=3000)
    def lean(x,y,rot,H,key,W_=None):
        """靠在牆邊、還沒掛上去的畫"""
        i,u0,v0,u1,v1,ra=k.am[key];wd=H*ra
        with w.obj(TT[key],rot):
            R_=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Rotation(math.radians(-11),4,'X');f=.08;t=.05
            def bx(c,s,L):V_=[R_@V((c[0]+a*s[0]/2,c[1]+b*s[1]/2,c[2]+d_*s[2]/2)) for a in(-1,1) for b in(-1,1) for d_ in(-1,1)];F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];k.out(w.mesh(V_,F,[(p_[0]*.7+p_[1]*.3,p_[2]*.7) for ff in F for p_ in [V_[j] for j in ff]],L))
            for a in(-1,1):bx((a*(wd/2+f/2),0,H/2+f),(f,t,H+2*f),GO)
            for b in(0,1):bx((0,0,f/2+b*(H+f)),(wd,t,f),GO)
            bx((0,.012,H/2+f),(wd,.018,H),CVS);q_=[R_@V((a*wd/2,-.004,f+b*H)) for a,b in((-1,0),(1,0),(1,1),(-1,1))];w.mesh(q_,[(0,1,2,3)],[(u0,v0),(u1,v0),(u1,v1),(u0,v1)],k.al[i])
    lean(28.2,Y-.42,0,1.25,'beech');lean(27.0,Y-.40,0,.95,'gulf');lean(24.4,y2+.36,180,1.1,'cypress');lean(X-.42,13.0,-90,.8,'reading');lean(X-.45,9.95+6,-90,.9,'homer') if 0 else None
    for x,y,r_,n,s in((28.8,17.0,12,'wooden_crate_01',.9),(29.2,12.1,-8,'wooden_crate_02',.9)):P(n,x,y,r_,s=s,tri=2200)
    # ===== 光 =====
    for x,y in((19.5,11.4),(19.5,14.2),(19.5,17.0)):
        P('Chandelier_03',x,y,0,z=2.62,s=1.0,tri=4200,col=False) if y==14.2 else None;w.light('POINT',(x,y,3.1),105,(1.,.88,.68),.16)
    for y in(11.4,14.2,17.0):w.light('POINT',(26.5,y,3.4),40,(1.,.93,.80),.14)
    for x in(3.75,7.5,11.25,15.,18.75,22.5,26.25):
        for y,a in((2.7,-1),(yR-2.7,1)):w.light('SPOT',(x,y,5.4),150,(1.,.90,.74),.10,(a*50,0,0),spot=80)
    w.light('SUN',(0,0,9),6.,(1.,.86,.66),.010,(56,0,96));w.sky((.5,.6,.8),0.)
    # ===== 會動的道具 =====
    p=w.prop;F_=lambda n,L_,label,fn:p(n,L_,1.,label=label,make=k.made(fn))
    def canv(key,H,L):
        def f(c):
            i,u0,v0,u1,v1,ra=k.am[key];wd=H*ra;b=.055
            for a in(-1,1):w.box((a*(wd/2+b/2),0,H/2+b),(b,.05,H+2*b),L,.5,coll=c);w.box((0,0,b/2+(a+1)/2*(H+b)),(wd,.05,b),L,.5,coll=c)
            w.box((0,.012,H/2+b),(wd,.016,H),CVS,.6,coll=c,bev=0);w.mesh([(-wd/2,0,b),(wd/2,0,b),(wd/2,0,H+b),(-wd/2,0,H+b)],[(0,1,2,3)],[(u0,v0),(u1,v0),(u1,v1),(u0,v1)],k.al[i],coll=c)
        return f
    F_('cv1',[(6.7,.28,180),(17.6,yR-.28,0),(16.75,12.95,90),(23.35,17.0,90),(14.2,Y-.30,0)],'小幅畫作',canv('vermeer',.52,GO));F_('cv2',[(12.0,.28,180),(24.6,yR-.28,0),(29.6,16.0,-90),(22.25,14.4,-90),(5.4,y2+.28,180)],'風景畫',canv('oxbow',.42,WD))
    F_('rope',[(9.6,2.1,0),(20.4,2.2,0),(15.,2.3,0),(15.,6.8,0),(8.,11.0,0),(12.9,17.8,0),(20.9,17.7,0)],'紅絨圍欄',q.rope);F_('board',[(2.2,2.1,30),(13.2,7.9,150),(24.2,2.0,-20),(9.7,10.4,180),(5.3,17.9,0),(18.2,10.2,160),(24.4,10.9,60)],'導覽牌',q.board);F_('easel',[(7.0,3.1,20),(18.,6.1,160),(28.2,5.9,-60),(13.6,12.0,-30),(24.3,14.9,40),(27.9,14.7,-60),(28.4,11.0,-120)],'畫架',q.easel)
    F_('urn',[(.5,4.5-2.2,0),(X-.5,6.4,0),(17.0,18.4,0),(22.1,18.4,0),(10.5,18.4,0)],'小石甕',lambda c:URN(k,(0,0,0),WM,.62,c))
    p('folding_wooden_stool',[(7.7,3.5,-20),(17.4,6.6,70),(13.0,11.5,15),(24.9,15.3,0),(27.3,15.2,50)],1.,tri=1400,label='摺疊凳');p('Ottoman_01',[(11.9,3.6,20),(22.9,5.6,-10),(6.2,12.4,40),(20.9,12.9,90)],.8,tri=2000,label='皮腳凳');p('antique_ceramic_vase_01',[(1.0,6.6,0),(29.2,2.7,0),(16.9,9.9,40),(15.4,12.6,0)],1.7,tri=2400,label='青花瓷瓶');p('WetFloorSign_01',[(12.2,6.3,35),(23.8,3.4,10),(5.,16.2,70),(26.6,10.0,0)],1.,label='小心地滑')
    p('metal_trash_can',[(10.8,8.6,0),(21.6,8.6,0),(.5,13.0,0),(23.5,9.85,0)],.8,tri=1500,label='垃圾桶');p('GreenChair_01',[(5.4,8.4,0),(18.1,8.35,20),(15.5,16.0,-90),(22.1,10.2,-120)],.85,tri=2800,label='管理員椅');p('potted_plant_02',[(.6,8.0-1.9,0),(29.4,8.9-1.9,40),(10.2,9.95,90),(17.0,18.5-3.1,0)],1.05,tri=5200,label='盆栽');p('korean_fire_extinguisher_01',[(10.6,8.72,0),(28.1,8.72,40),(.3,15.4,90),(23.3,15.0,90)],1.,tri=1600,label='滅火器')
    p('wooden_crate_02',[(27.5,17.9,30),(23.9,12.5,0),(29.0,14.3,-15)],.6,tri=1600,label='木箱');p('wooden_stool_01',[(25.5,12.2,0),(27.3,13.3,40),(25.6,15.9,0)],1.,tri=1600,label='木凳');p('concrete_cat_statue',[(8.5,6.0,30),(24.6,7.4,-40),(2.6,15.8,60),(28.7,15.4,-70)],1.4,tri=2400,label='石貓')
    p('',[],1.,key='tool',make=w.tool)
    w.exp=0.;w.env=(15.,4.5,2.);w.spawn=(12.,3.6);return w
VW=[((1.2,2.6,1.7),(20,5.2,2.4)),((28.6,7.6,1.8),(14,2.,2.4)),((1.0,12.2,1.7),(12,15.4,2.6)),((17.0,10.0,1.8),(21.5,18,1.6)),((23.6,18.3,2.2),(28.5,11,.9)),((15.,1.0,1.6),(15.,9,2.6)),((12.1,8.2,1.5),(12.2,16,2.4)),((15.4,18.2,1.7),(3,12,2.0))]
if __name__=='__main__':
    w=build();print('層',len(w.lay),'大',sum(L.big for L in w.lay.values()),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons),'道具',len(w.inst));D={}
    for o in w.static:n=o.data.name.split('.')[0]+'/'+(w.objs[o['g']-1]['name'] if o['g'] else '-');D[n]=D.get(n,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print(sorted(D.items(),key=lambda x:-x[1])[:22])
    for i in (sys.argv[1] if len(sys.argv)>1 else '0123'):w.preview(ROOT+f'/m5_{i}.jpg',*VW[int(i)],fov=88,spp=48,res=(960,600),exp=w.exp)
