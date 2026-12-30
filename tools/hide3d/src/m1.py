# 地圖 1：柑仔店（午後）
import sys;sys.path.insert(0,__file__.replace('\\','/').rsplit('/',1)[0])
from hk import *
import pat1
def alley(side,c=.785,h=(-2.6,8.4),R=8.,span=86):
    # 對街：Poly Haven 的 urban_alley_01（CC0）攤成圓柱，稍微失焦
    from PIL import ImageFilter,ImageEnhance
    I=Image.open(AS+'h/urban_alley_01.jpg').convert('RGB');I=I.resize((4096,2048),Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2));A=np.asarray(I);n=1024
    u=(np.arange(n)+.5)/n*span-(span if side==0 else 0);z=h[1]-(np.arange(n)+.5)/n*(h[1]-h[0]);e=np.arctan((z-1.6)/R);x=((c+u/360)*4096).astype(int)%4096;y=np.clip((.5-e/math.pi)*2048,0,2047).astype(int)
    return ImageEnhance.Color(Image.fromarray(A[y][:,x])).enhance(1.08)
def build():
    X,Y,Z=9.6,7.6,3.2;w=World('m1',(X,Y,Z),2);r=np.random.default_rng(7)
    gy=lambda k,c,mx=.35:(lambda D:np.clip((D.mean(2,keepdims=True)*(1-mx)+D*mx)*np.array(c)*k,0,1));FL=w.tex('terrazzo_tiles',tint=gy(1.36,(1.0,.97,.90),.6));TL=w.tex('long_white_tiles',tint=(.62,.92,.80));PL=w.tex('painted_plaster_wall',tint=gy(1.42,(1.0,.94,.78),.3));MO=w.tex('old_mosaic_floor');CI=w.tex('corrugated_iron',tint=(.92,1.,.98),big=False);fl=lambda c,k:(lambda D:np.clip(np.array(c)*(1+(D.mean(2,keepdims=True)/D.mean()-1)*k),0,1));WD=w.tex('stained_pine',tint=fl((.56,.36,.22),.34));GW=w.tex('stained_pine',tint=fl((.27,.52,.43),.20),key='greenwood');BR=w.tex('red_brick_03',tint=(1.1,1.,.95));PV=w.tex('patterned_brick_floor',big=False)
    GD=w.layer('goods',True,pat1.goods(),r=.42);LT=w.layer('lots',True,pat1.lots(),r=.8);PO=w.layer('posters',True,pat1.posters(),r=.7);SA=w.layer('street0',True,alley(0),r=1.);SB=w.layer('street1',True,alley(1),r=1.);AW=w.layer('awning',False,pat1.stripes('#f3ead6','#2f8a6a',4),r=.9);CB=w.layer('candyA',False,pat1.candy(['#e8453a','#f7c52f','#4fae5a','#f08fb0','#f4f0e0']),r=.3);CC=w.layer('candyB',False,pat1.candy(['#7a3a1c','#b86a2c','#e0b060','#4a2414'],3),r=.35);CD=w.layer('candyC',False,pat1.candy(['#f6a8c0','#fff0f4','#a8d8e8','#d8c0f0'],5),r=.35)
    ME=w.layer('alum',False,(.78,.79,.80),r=.38,m=1.);WH=w.layer('white',False,(.93,.92,.87),r=.35);RE=w.layer('red',False,(.80,.16,.12),r=.35);TU=w.layer('tube',False,(1.,.97,.90),r=.5);DK=w.layer('dark',False,(.13,.13,.14),r=.6);RB=w.layer('redlamp',False,(1.,.42,.30),r=.5);BL=w.layer('blue',False,(.16,.36,.56),r=.35)
    # 地板、天花
    w.quad((0,0,0),(X,0,0),(0,Y,0),FL,1.6);w.box((X/2,.32,.006),(5.4,.62,.012),MO,1.1,bev=.002,col=False)
    w.quad((0,Y,Z),(X,0,0),(0,-Y,0),CI,1.3)
    for y in(1.3,2.9,4.5,6.1):w.box((X/2,y,Z-.10),(X,.12,.20),WD,.9,col=False)
    for x in(2.4,4.8,7.2):w.box((x,Y/2,Z-.03),(.09,Y,.06),WD,.9,col=False)
    # 牆：下面綠瓷磚、上面奶油色油漆
    H=1.18
    def wall(a,b,holes=()):
        a,b=Vector((*a,0)),Vector((*b,0));d=b-a;L=d.length;d/=L;n=Vector((-d.y,d.x,0));rot=math.degrees(math.atan2(d.y,d.x))
        def q(s0,s1,z0,z1,lay,sc):
            if s1-s0>.002 and z1-z0>.002:w.wall(a+d*s0+Vector((0,0,z0)),d*(s1-s0),(0,0,z1-z0),lay,sc,(s0/sc,z0/sc))
        def bx(s0,s1,z0,z1,t,lay):w.box(a+d*(s0+s1)/2+n*(t/2-.002)+Vector((0,0,(z0+z1)/2)),(s1-s0,t,z1-z0),lay,.8,rot,col=False)
        cut=sorted({0,L,*[x for h in holes for x in h[:2]]})
        for s0,s1 in zip(cut,cut[1:]):
            h=[h for h in holes if h[0]<=s0+1e-4 and h[1]>=s1-1e-4]
            if h: q(s0,s1,h[0][2],Z,PL,1.8);continue
            q(s0,s1,0,H,TL,1.0);q(s0,s1,H,Z,PL,1.8);bx(s0,s1,H-.012,H+.035,.022,GW);bx(s0,s1,0,.09,.018,DK)
    wall((0,Y),(0,0));wall((X,0),(X,Y));wall((X,Y),(0,Y));wall((0,0),(X,0),[(2.1,7.5,2.62)])
    # 店面開口：鐵捲門、遮陽棚、騎樓、街景
    for x in(2.1,7.5):w.box((x,.0,1.31),(.12,.22,2.62),GW,.8)
    w.box((4.8,.02,2.62),(5.5,.24,.14),GW,.8,col=False);w.lathe((0,0,0),[(.001,0),(.13,0),(.13,5.3),(.001,5.3)],ME,20,col=False);o=w.static[-1];o.rotation_euler=(0,math.pi/2,0);o.location=(2.15,-.08,2.85)
    w.quad((-3,-4.6,-.02),(15.6,0,0),(0,4.6,0),PV,1.6,col=False)
    for i in range(14):
        x=1.9+i*.42;w.quad((x,-1.5,2.16),(.42,0,0),(0,1.5,.52),AW,uv=[(i*.25,0),(i*.25+.25,0),(i*.25+.25,1),(i*.25,1)],col=False);w.quad((x,-1.5,1.98),(.42,0,0),(0,.0,.18),AW,uv=[(i*.25,0),(i*.25+.25,0),(i*.25+.25,.2),(i*.25,.2)],col=False)
    C=(4.8,.4);RR_=8.
    for sd,L in((0,SA),(1,SB)):
        for k in range(8):
            t0,t1=[math.radians(-86+86*sd+86*q/8) for q in(k,k+1)];P0,P1=[(C[0]-RR_*math.sin(t),C[1]-RR_*math.cos(t),-2.6) for t in(t0,t1)]
            o=w.quad(P0,(P1[0]-P0[0],P1[1]-P0[1],0),(0,0,11),L,uv=[(k/8,0),((k+1)/8,0),((k+1)/8,1),(k/8,1)],emit=1.05,col=False);o['sky']=1;o.visible_shadow=o.visible_diffuse=False
    # 貨架（自己做的木架＋滿滿的商品）
    IT=[]
    def rack(cx,cy,L,rot,levels=(.12,.56,1.0,1.44),D=.34,top=1.86,lay=GW,fill=.95,seed=0):
        a=math.radians(rot);c,s=math.cos(a),math.sin(a);P=lambda u,v:(cx+u*c-v*s,cy+u*s+v*c);rr=np.random.default_rng(seed+11)
        G=w.obj('貨架',rot);G.__enter__()
        for u in(-L/2,L/2):w.box((*P(u,0),top/2),(.045,D,top),lay,.8,rot)
        w.box((*P(0,D/2-.008),top/2),(L,.016,top),lay,.8,rot);w.box((*P(0,0),top),(L+.05,D+.03,.035),lay,.8,rot)
        for z in levels:
            w.box((*P(0,0),z),(L-.03,D-.02,.028),lay,.8,rot);w.box((*P(0,-D/2+.012),z+.03),(L-.03,.012,.05),lay,.8,rot,col=False);u=-L/2+.05
            while u<L/2-.1:
                k=int(rr.integers(16));bw=.075+rr.random()*.07;bh=.12+rr.random()*.17;bd=.07+rr.random()*.05;n=int(2+rr.integers(3))
                for _ in range(n):
                    if u+bw>L/2-.03:break
                    if rr.random()<fill:
                        q=P(u+bw/2,-D/2+.03+bd/2+.02);IT.append((q[0],q[1],z+.014,bw,bd,bh,rot+(rr.random()-.5)*5,k))
                        if rr.random()<.7:q=P(u+bw/2,-D/2+.06+bd*1.5+.02);IT.append((q[0],q[1],z+.014,bw,bd,bh,rot,k))
                    u+=bw+.006
                u+=.012
        G.__exit__()
    rack(1.55,Y-.19,2.3,0,seed=1);rack(4.05,Y-.19,2.3,0,seed=2);rack(.19,3.3,2.1,90,seed=3);rack(X-.19,1.5,1.9,-90,seed=5)
    # 中間的矮架（兩面）
    for sg,ro in((-1,0),(1,180)):rack(3.55,3.75+sg*.17,1.9,ro,levels=(.1,.46),top=.86,D=.32,lay=WD,seed=8+sg)
    for i in range(9):IT.append((2.75+i*.2,3.6+(i%2)*.24,.878,.12,.09,.17+.03*(i%3),(i*37)%30-15,(i*5+3)%16))
    w.goods(GD,IT)
    # 櫃台
    with w.obj('櫃台',0):w.box((7.75,5.3,.47),(1.9,.62,.94),w.tex('interior_tiles',tint=(1.05,1.02,.95)),.9,0,.008);w.box((7.75,5.3,.965),(2.02,.74,.05),WD,.9)
    P=w.put;P('CashRegister_01',8.35,5.36,0,z=.99,s=.72,tri=5000,col=False)
    for i,(L,h) in enumerate(((CB,.21),(CC,.17),(CD,.23),(CB,.15))):
        x=6.98+i*.235
        with w.obj('糖果罐',0):w.lathe((x,5.22,.992),[(.001,0),(.088,0),(.092,.02),(.092,h),(.07,h+.03),(.066,h+.032)],L,24,.34,col=False);w.lathe((x,5.22,.99+h+.03),[(.072,0),(.076,.005),(.076,.03),(.02,.045),(.02,.06),(.001,.062)],RE if i%2 else ME,22,col=False)
    # 冰櫃
    fx,fy=9.22,3.55;G=w.obj('冰櫃',-90);G.__enter__();w.box((fx,fy,.95),(.68,.95,1.9),WH,.8,bev=.02);w.box((fx-.345,fy,1.02),(.02,.80,1.44),DK,.8,bev=.003,col=False);w.box((fx-.35,fy,1.82),(.02,.9,.13),RE,.8,bev=.003,col=False);bt=[]
    for j in range(5):
        for i in range(8):
            k=int(r.integers(16));y=fy-.34+i*.097;z=.36+j*.28;bt.append((fx-.362,y,z,.066,.03,.17,-90,k))
        w.box((fx-.36,fy,.345+j*.28),(.03,.8,.012),ME,.5,bev=.001,col=False)
    w.goods(GD,bt,name='goods_d');w.box((fx-.372,fy,1.70),(.02,.76,.03),TU,.5,bev=.002,emit=9,col=False);w.light('AREA',(fx-.42,fy,1.0),16,(.86,.96,1.),.7,(0,-90,0),1.2);w.box((fx-.375,fy-.44,1.0),(.025,.02,.42),ME,.5,col=False);G.__exit__()
    # 牆上：抽籤板、海報、月曆、時鐘
    def flat(cx,cy,z,W_,H_,rot,L,uv=((0,0),(1,0),(1,1),(0,1)),t=.014,fr=None):
        a=math.radians(rot);n=Vector((math.sin(a),-math.cos(a),0));d=Vector((math.cos(a),math.sin(a),0));p=Vector((cx,cy,z))+n*t-d*W_/2-Vector((0,0,H_/2));G=w.obj('抽籤板' if L is LT else '海報',rot);G.__enter__();w.quad(p,d*W_,(0,0,H_),L,uv=list(uv),col=False)
        if fr:w.box(Vector((cx,cy,z))+n*t*.35,(W_+.05,t*.7,H_+.05),fr,.7,rot,col=False)
        G.__exit__()
    cell=lambda i:(lambda u,v:((u,v),(u+.5,v),(u+.5,v+.5),(u,v+.5)))(i%2*.5,.5-i//2*.5)
    flat(0,5.45,1.75,.98,.98,90,LT,t=.03,fr=WD)
    for x,y,z,s,ro,i in((0,1.5,1.95,.74,90,0),(0,.72,1.88,.62,90,1),(6.2,Y,2.12,.72,0,2),(7.05,Y,2.12,.72,0,3),(X,4.75,2.0,.66,-90,1),(X,6.3,1.95,.78,-90,0),(1.15,0,1.9,.72,180,3),(8.55,0,1.9,.72,180,2)):flat(x,y,z,s,s,ro,PO,cell(i),.008)
    P('wall_clock',5.6,Y-.03,0,z=2.42,s=1.15,tri=2500,col=False)
    # 爐台角落
    P('electric_stove',6.35,Y-.36,0,tri=5000,s=.95);P('painted_wooden_cabinet',7.6,Y-.36,0,tri=2227,s=.95);P('WoodenTable_01',1.35,1.55,90,tri=952,s=.72);P('painted_wooden_bench',.45,1.55,90,tri=630,s=.8)
    P('ceiling_fan',4.8,3.75,20,z=2.52,tri=5000,col=False)
    P('food_apple_01',1.2,1.35,0,z=.396,tri=900,col=False);P('food_apple_01',1.42,1.5,60,z=.396,tri=900,col=False);P('bananas',1.38,1.9,40,z=.40,s=1.,tri=3500,col=False,pick='bunch')
    # 吊著的零食串
    ha=[]
    for i,x in enumerate((2.75,3.25,3.75,5.75,6.25,6.75)):
        with w.obj('吊繩',0):w.box((x,1.3,2.62),(.008,.008,.8),DK,.5,bev=0,col=False)
        for j in range(4):ha.append((x+(j%2-.5)*.02,1.3,2.18+j*.17,.13,.03,.155,(i*23+j*41)%24-12,(i*3+j*(1 if i%2 else 0))%16))
    w.goods(GD,ha)
    # 燈
    for x,y in((2.6,2.1),(2.6,5.4),(6.6,2.3),(7.6,5.4)):
        with w.obj('日光燈',90):w.box((x,y,2.86),(1.24,.09,.05),WH,.6,bev=.01,col=False);w.box((x,y,2.822),(1.16,.03,.03),TU,.5,bev=.01,emit=10,col=False)
        w.light('AREA',(x,y,2.79),62,(1.,.955,.84),1.15,(0,0,0),.06)
    with w.obj('紅燈罩',0):w.lathe((4.05,Y-.62,2.2),[(.001,.20),(.02,.19),(.10,.10),(.13,0),(.125,0),(.02,.12)],RE,24,col=False);w.lathe((4.05,Y-.62,2.22),[(.001,-.05),(.04,-.03),(.045,.01),(.02,.05)],RB,16,emit=8,col=False)
    w.light('POINT',(4.05,Y-.62,2.12),26,(1.,.62,.36),.05)
    w.light('AREA',(4.8,-.35,1.45),470,(.92,.96,1.),5.0,(90,0,180),2.3);w.light('SUN',(0,0,5),15,(1.,.80,.56),.012,(66,0,18));w.sky((.6,.75,.95),.25)
    # 可變身的道具
    p=w.prop
    p('plastic_monobloc_chair_01',[(2.15,1.0,60),(5.6,6.3,170),(8.6,2.4,-120)],.82,tri=3000,label='塑膠椅',tint=(.55,.85,1.15))
    p('metal_stool_01',[(6.7,4.55,0),(7.6,4.5,20),(1.7,5.9,45)],.72,tri=2800,label='鐵凳')
    p('painted_wooden_stool',[(2.2,2.2,15),(5.1,4.9,-20)],.95,tri=676,label='木凳')
    p('plastic_crate_02',[(6.9,.55,4),(6.9,.55,-5,.25),(5.3,7.2,0),(3.0,.6,10)],1.,tri=3200,label='飲料籃')
    p('plastic_crate_03',[(7.9,1.0,80),(1.2,6.95-.35,5),(4.9,2.6,15)],1.,tri=3400,label='塑膠箱')
    p('cardboard_box_01',[(8.9,6.9,10),(8.35,6.95,-8),(.45,4.75,85),(5.0,3.9,30)],1.,tri=2400,label='紙箱')
    p('metal_trash_can',[(8.0,.5,30),(5.35,5.75,0)],.72,tri=3400,label='垃圾桶')
    p('propane_tank',[(5.75,7.1,0),(9.1,5.85,0),(.45,6.2,0)],1.05,tri=2600,label='瓦斯桶')
    p('korean_fire_extinguisher_01',[(2.35,.35,200),(6.65,6.55,30)],.9,tri=2800,label='滅火器')
    p('television_02',[(7.15,6.6,20),(2.1,3.7,90)],1.,tri=2000,label='小電視')
    p('wooden_bucket_01',[(3.4,1.9,0),(8.95,7.25-.95,40)],1.,tri=2600,label='木桶')
    p('concrete_cat_statue',[(2.6,6.75,-20),(5.55,.5,170)],1.7,tri=3000,label='石貓')
    p('WetFloorSign_01',[(6.0,2.9,25)],.9,tri=228,label='小心地滑')
    p('vintage_electric_kettle',[(5.2,1.6,40),(3.1,5.4,-60)],1.,tri=3000,label='電熱水瓶')
    p('potted_plant_04',[(.45,.4,0),(9.1,.45,40)],1.,tri=5500,label='盆栽')
    p('multi_cleaner_5_litre',[(8.85,5.0-.35,-40),(.5,6.75,20)],1.35,tri=2200,label='清潔劑')
    p('',[],1.,key='tool',make=w.tool)
    w.exp=0.;w.env=(5.2,3.0,1.4);w.spawn=(5.3,3.2);return w
if __name__=='__main__':
    w=build();print('層',len(w.lay),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons));k=sys.argv[1] if len(sys.argv)>1 else '0123'
    V=[((8.6,.9,1.4),(1.5,6.,.8)),((.7,6.6,1.4),(7.,1.,.9)),((5.2,3.0,1.2),(8.6,7.2,.9)),((4.9,6.9,1.3),(4.2,.0,1.2))]
    for i in k:w.preview(ROOT+f'/m1_{i}.jpg',*V[int(i)],fov=82,spp=96,exp=w.exp)
