# 地圖 0：古物店（傍晚）
import sys;sys.path.insert(0,__file__.rsplit('\\',1)[0].rsplit('/',1)[0])
from hk import *
import pat
def rooms(w):
    pass
def wallrun(w,a,b,zt,W,WS,PN,TR,holes=(),h0=1.02):
    """一面牆：a→b（牆面在左手邊），下面木護板、上面壁紙；holes=[(起,迄,低,高)]"""
    a,b=Vector((*a,0)),Vector((*b,0));d=(b-a);L=d.length;d/=L;n=Vector((-d.y,d.x,0));rot=math.degrees(math.atan2(d.y,d.x))
    def q(s0,s1,z0,z1,lay,sc,out=0.,grain=0):
        if s1-s0<.001 or z1-z0<.001:return
        p=a+d*s0+Vector((0,0,z0))+n*out;w.wall(p,d*(s1-s0),(0,0,z1-z0),lay,sc,(s0/sc,z0/sc)) if not grain else w.wall(p,d*(s1-s0),(0,0,z1-z0),lay,uv=[(z0/sc,s0/sc),(z0/sc,s1/sc),(z1/sc,s1/sc),(z1/sc,s0/sc)])
    def bx(s0,s1,z0,z1,t,lay,sc=.8,g=None):
        if s1-s0<.01:return
        c=a+d*(s0+s1)/2+n*(t/2-.002)+Vector((0,0,(z0+z1)/2));w.box(c,(s1-s0,t,z1-z0),lay,sc,rot,grain=g)
    cuts=sorted({0,L,*[x for h in holes for x in h[:2]]})
    for s0,s1 in zip(cuts,cuts[1:]):
        H=[h for h in holes if h[0]<=s0+1e-4 and h[1]>=s1-1e-4];z=0;seg=[]
        for h in H: seg.append((z,h[2]));z=h[3]
        seg.append((z,zt))
        for z0,z1 in seg:
            if z0<h0: q(s0,s1,z0,min(h0,z1),PN,.9,0,1)
            if z1>h0: q(s0,s1,max(z0,h0),z1,W,WS)
        low=not H or H[0][2]>=h0-.2
        if low:
            t=min(h0,H[0][2]) if H else h0
            bx(s0,s1,0,.14,.028,TR);bx(s0,s1,t-.05,t,.04,TR);bx(s0,s1,t-.13,t-.06,.018,TR)
            k=max(1,round((s1-s0)/.62));g=(s1-s0)/k
            for i in range(k+1):
                x=s0+g*i;bx(max(s0,x-.045),min(s1,x+.045),.13,t-.12,.018,TR,g=2)
            for i in range(k):
                x0,x1=s0+g*i+.1,s0+g*(i+1)-.1
                if x1-x0>.12: bx(x0,x1,.2,t-.19,.012,PN,.9,2)
    # 天花線
    bx(0,L,zt-.09,zt,.07,TR);bx(0,L,zt-.15,zt-.09,.03,TR)
def window(w,x0,x1,z0,z1,y,FR,SKY,dirn=1):
    """南牆窗戶：窗框、窗格、窗台、天空"""
    c=(x0+x1)/2;t=.07
    for x in(x0+t/2,x1-t/2):w.box((x,y-.06,(z0+z1)/2),(t,.16,z1-z0),FR,.8)
    for z in(z0+t/2,z1-t/2):w.box((c,y-.06,z),(x1-x0,.16,t),FR,.8)
    w.box((c,y-.07,(z0+z1)/2),(.05,.05,z1-z0-.1),FR,.8)
    for z in(z0+(z1-z0)*.36,z0+(z1-z0)*.7):w.box((c,y-.07,z),(x1-x0-.1,.035,.03),FR,.8)
    w.box((c,y+.06,z0-.02),(x1-x0+.16,.24,.045),FR,.8);w.box((c,y+.03,z1+.05),(x1-x0+.2,.07,.12),FR,.8)
    for x in(x0-.05,x1+.05):w.box((x,y+.02,(z0+z1)/2),(.1,.045,z1-z0),FR,.8)
    o=w.quad((x1+2.2,y-.6,z0-1.),(-(x1-x0)-4.4,0,0),(0,0,z1-z0+2.),SKY,uv=[(1,0),(0,0),(0,1),(1,1)],emit=2.2,col=False);o['sky']=1;o.visible_shadow=o.visible_diffuse=False
def curtain(w,x0,x1,zt,zb,y,L,sgn=1,seed=0):
    """波浪布簾"""
    n,m=70,14;V,F,UV=[],[],[];r=np.random.default_rng(seed);ph=r.random(4)*6
    for j in range(m+1):
        v=j/m;pin=1-.42*math.exp(-((v-.62)/.16)**2)
        for i in range(n+1):
            u=i/n;x=(x0+(x1-x0)*u*pin) if sgn>0 else (x1-(x1-x0)*(1-u)*pin);a=u*math.tau*6+ph[0]
            V.append((x,y+.035*math.sin(a)*(.6+.5*v)+.012*math.sin(a*2.3+ph[1]+v*3)+.02*v,zt+(zb-zt)*v))
    for j in range(m):
        for i in range(n):
            a=j*(n+1)+i;q=[(a,(i,j)),(a+1,(i+1,j)),(a+n+2,(i+1,j+1)),(a+n+1,(i,j+1))];F.append([k for k,_ in q]);UV+=[(k[0]/n*(x1-x0)*2.2/.7,(1-k[1]/m)*(zt-zb)/.7) for _,k in q]
    return w.mesh(V,F,UV,L,smooth=True,name='curtain',col=False)
def skytex():
    y,x=np.mgrid[0:512,0:512].astype(np.float32)/511;v=1-y;c=np.array([1.,.72,.42])*(1-v[...,None])**1.3+np.array([.55,.66,.86])*v[...,None]
    n=np.zeros_like(x);r=np.random.default_rng(4)
    for k in(3,6,12,24):n+=np.asarray(Image.fromarray(r.random((k,k*2)).astype(np.float32)).resize((512,512),Image.BICUBIC))/k*3
    n=np.clip((n-n.mean())*2.4,0,1)[...,None];c=c*(1-n*.5)+np.array([1.,.86,.7])*n*.5
    h=.26+.05*np.sin(x*9)+.03*np.sin(x*31+1);t=(v<h)[...,None];c=np.where(t,np.array([.30,.27,.20])*(.6+v[...,None]),c);return Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8))
def build():
    w=World('m0',(10,8,3.3),1);X,Y,Z=10,8,3.3
    FL=w.tex('herringbone_parquet',tint=(1.0,.86,.72));PN=w.tex('walnut_veneer',tint=(1.0,.78,.62));WP=w.layer('wall',True,pat.wall_ginkgo('#215a51','#cfa250','#377468','#96722c'),AS+'t/quatrefoil_jacquard_fabric/n.jpg',.62);TR=w.tex('walnut_veneer',tint=(.62,.46,.37),big=False,key='trim');w.glow={'lamps_classic':1.9}
    PL=w.tex('white_plaster_02',tint=(.93,.86,.74),big=False);RG=w.layer('rug',True,pat.rug(),AS+'t/quatrefoil_jacquard_fabric/n.jpg',.95);BK=w.tex('red_brick_03',tint=(1.15,1.,.95));CU=w.tex('floral_jacquard',big=True,tint=lambda D:np.clip((D.mean(2,keepdims=True)*1.3+.12)*np.array([.86,.30,.22]),0,1));SK=w.layer('sky',False,skytex(),r=1.);CK=w.tex('checkered_pavement_tiles');BR=w.layer('brass',False,(.80,.58,.28),r=.3,m=1.);BU=w.layer('bulb',False,(1.,.80,.52),r=.5);PA=w.layer('shade',False,(1.,.78,.50),r=.9)
    # 地板：前廳木地板，後間棋盤磚
    px=6.2;py=4.3
    w.quad((0,0,0),(X,0,0),(0,py,0),FL,1.5);w.quad((0,py,0),(px,0,0),(0,Y-py,0),FL,1.5,(0,py/1.5));w.quad((px,py,0),(X-px,0,0),(0,Y-py,0),CK,1.9,(0,0));w.box((px+(X-px)/2,py,.004),(X-px,.08,.016),TR,.8)
    w.quad((0,Y,Z),(X,0,0),(0,-Y,0),PL,2.)
    for y in(1.4,2.8,4.3,5.6,6.9):w.box((X/2,y,Z-.09),(X,.17,.18),TR,.9,col=False)
    for x in(2.5,5.,7.5):w.box((x,Y/2,Z-.04),(.11,Y,.08),TR,.9,col=False)
    wins=[(1.3,2.9,.92,2.55),(4.7,6.3,.92,2.55)]
    wallrun(w,(X,0),(0,0),Z,WP,1.05,PN,TR) if 0 else wallrun(w,(0,0),(0,0.001),Z,WP,1.05,PN,TR) if 0 else None
    wallrun(w,(0,Y),(0,0),Z,WP,1.05,PN,TR)
    wallrun(w,(0,0),(X,0),Z,WP,1.05,PN,TR,wins)
    wallrun(w,(X,0),(X,py),Z,WP,1.05,PN,TR)
    wallrun(w,(px,Y),(0,Y),Z,WP,1.05,PN,TR)
    # 後間：紅磚牆
    w.wall((X,py,0),(0,Y-py,0),(0,0,Z),BK,1.7);w.wall((X,Y,0),(-(X-px),0,0),(0,0,Z),BK,1.7,(.3,0))
    # 隔間牆（拱門在 y 5.3~6.6）
    t=.18;door=(1.0,2.3)
    wallrun(w,(px-t/2,py),(px-t/2,Y),Z,WP,1.05,PN,TR,[(door[0],door[1],-.01,2.2)])
    q=lambda y0,y1,z0,z1:w.wall((px+t/2,y1,z0),(0,y0-y1,0),(0,0,z1-z0),BK,1.7,(-y1/1.7,z0/1.7))
    q(py,py+door[0],0,Z);q(py+door[1],Y,0,Z);q(py+door[0],py+door[1],2.2,Z)
    for y in(py+door[0],py+door[1]):w.box((px,y,1.1),(t+.07,.06,2.2),TR,.8)
    w.box((px,py+sum(door)/2,2.2),(t+.07,door[1]-door[0]+.12,.07),TR,.8);w.box((px,py-.02,Z/2),(t+.07,.07,Z),TR,.8)
    for i,(a,b,c,d) in enumerate(wins):
        window(w,a,b,c,d,0,TR,SK);w.box(((a+b)/2,.14,2.78),(b-a+.9,.035,.035),BR,.5,col=False)
        w.cur=None
        with w.obj('窗簾',180):curtain(w,a-.36,a+.30,2.77,.06,.13,CU,1,i*2)
        with w.obj('窗簾',180):curtain(w,b-.30,b+.36,2.77,.06,.13,CU,-1,i*2+1)
        w.light('AREA',((a+b)/2,-.12,(c+d)/2),420,(.80,.88,1.),b-a-.15,(90,0,180),d-c-.15)
    w.light('SUN',(0,0,5),26,(1.,.66,.36),.012,(58,0,24));w.sky((.5,.6,.8),.0)
    # 地毯
    def carpet(cx,cy,sx,sy,rot):
        with w.obj('地毯',rot):o=w.box((cx,cy,.008),(sx,sy,.016),RG,1,rot,.004,col=False)
        u=o.data.uv_layers[0].data;me=o.data
        for l in me.loops:v=me.vertices[l.vertex_index].co;u[l.index].uv=(v.x/sx+.5,v.y/sy+.5)
    carpet(3.1,3.5,3.6,2.4,0)
    # 大家具
    P=w.put
    P('Sofa_01',3.1,1.0,180,s=1.15,tri=4000);P('chinese_tea_table',3.1,3.2,0,tri=4500,s=.95)
    P('GothicCabinet_01',1.1,7.42,0,tri=5000,s=1.);P('ClassicConsole_01',3.05,7.68,0,tri=4500);P('vintage_grandfather_clock_01',4.55,7.62,0,tri=4500)
    P('chinese_cabinet',.36,5.2,90,tri=6000,s=.85);P('chinese_screen_panels',5.1,6.7,-38,tri=784);P('wooden_bookshelf_worn',9.66,1.2,-90,tri=5000,s=.95);P('wooden_bookshelf_worn',9.66,2.62,-90,tri=5000,s=.95)
    P('chinese_console_table',8.0,.32,180,tri=5000);P('round_wooden_table_01',7.6,2.4,0,tri=3500,s=.85);P('chinese_armchair',.6,2.9,90,tri=2675,s=.85)
    P('WoodenTable_03',9.55,6.2,-90,tri=2298);P('steel_frame_shelves_01',7.1,7.7,0,s=.1,tri=4348);P('treasure_chest',9.3,7.5,-150,tri=5000)
    P('mantel_clock_01',3.05,7.7,0,z=.95,tri=2500,col=False);P('horse_statue_01',2.55,7.7,20,z=.95,s=1.6,tri=2500);P('book_encyclopedia_set_01',9.62,1.15,-90,z=1.02,tri=2600,col=False);P('book_encyclopedia_set_01',9.62,2.6,-90,z=1.36,tri=2600,col=False);P('book_encyclopedia_set_01',9.62,2.75,-90,z=.66,tri=2600,col=False)
    P('ornate_mirror_01',3.05,7.965,0,z=1.35,s=1.5,tri=4000,col=False)
    for n,x,y,r,z,s in(('fancy_picture_frame_02',.045,6.6,90,1.45,1.1),('fancy_picture_frame_01',.02,3.9,90,1.5,1.4),('fancy_picture_frame_01',9.98,3.6,-90,1.5,1.2),('fancy_picture_frame_02',5.45,7.95,0,1.5,1.),('fancy_picture_frame_01',6.08,4.8,-90,1.5,1.1),('fancy_picture_frame_02',.045,1.4,90,1.45,.95),('fancy_picture_frame_01',3.8,.02,180,1.75,.95)):P(n,x,y,r,z,s,tri=2500,col=False)
    # 燈
    P('Chandelier_01',3.1,3.5,0,z=1.98,s=1.35,tri=6000,col=False);w.light('POINT',(3.1,3.5,2.0),330,(1.,.80,.58),.22);P('chinese_chandelier',7.9,2.3,20,z=2.2,s=1.1,tri=5000,col=False);w.light('POINT',(7.9,2.3,1.95),260,(1.,.78,.54),.2)
    P('hanging_industrial_lamp',8.1,6.1,0,z=1.93,tri=3500,col=False);w.light('POINT',(8.1,6.1,1.85),340,(1.,.88,.70),.12)
    for x in(2.0,4.2):
        with w.obj('壁燈',0):w.lathe((x,7.93,1.75),[(.001,0),(.03,.01),(.03,.04)],BR,12,col=False);w.lathe((x,7.86,1.80),[(.05,0),(.085,.16)],PA,20,emit=5,col=False)
        w.light('POINT',(x,7.78,2.0),34,(1.,.74,.46),.05)
    for x,y,q in((1.6,6.2,80),(4.8,6.4,80),(1.4,1.6,40),(8.2,1.2,50)):w.light('AREA',(x,y,3.05),q,(1.,.86,.70),1.6,(0,0,0))
    # 可變身的道具
    p=w.prop
    p('antique_ceramic_vase_01',[(.45,6.35,0),(6.75,.5,40),(5.75,7.6,80),(9.4,4.9,10)],1.5,tri=2600,label='青花瓷瓶')
    p('chinese_stool',[(4.9,3.0,10),(6.7,2.0,30),(8.5,3.0,-15),(1.6,5.3,5)],.85,label='方凳')
    p('GreenChair_01',[(1.2,4.4,60),(8.7,1.7,-60),(5.2,4.6,-140)],.85,tri=3200,label='絨布椅')
    p('Ottoman_01',[(1.35,2.3,20),(4.9,1.6,-10)],.8,tri=2200,label='皮腳凳')
    p('vintage_suitcase',[(5.55,.42,175),(8.9,5.3,30),(1.95,7.3,-8),(7.1,5.0,70)],1.0,pick='01',tri=3000,label='旅行箱')
    p('potted_plant_02',[(.5,.5,0),(5.8,2.9,40),(9.45,.45,90)],1.0,tri=6500,label='盆栽')
    p('marble_bust_01',[(5.7,5.0,-90),(9.5,3.9,-100),(.45,7.55,60)],1.35,tri=3200,label='石膏像')
    p('Television_01',[(8.7,7.45,10),(6.65,6.9,95)],1.0,tri=1900,label='老電視')
    p('wine_barrel_01',[(9.45,7.0-.35,0),(6.75,4.75,0)],.85,tri=3000,label='酒桶')
    p('brass_vase_01',[(3.9,7.45,0),(.5,4.2,0),(7.0,7.2,0)],1.15,tri=2400,label='銅花瓶')
    p('Rockingchair_01',[(4.6,5.6,-30),(8.2,4.9,120)],.95,tri=3600,label='搖椅')
    p('wooden_crate_02',[(7.6,7.0,8),(8.6,6.4,80)],.8,tri=3000,label='木箱')
    p('garden_gnome',[(9.1,7.95-.25,-20),(4.2,.45,170)],1.0,tri=3200,label='小矮人')
    p('boombox',[(7.9,7.55,5),(5.6,3.6,100)],1.0,tri=2600,label='收音機')
    p('',[],1.,key='tool',make=w.tool)
    w.exp=0.;w.env=(3.4,3.4,1.4);return w
if __name__=='__main__':
    w=build();print('層',len(w.lay),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons));k=sys.argv[1] if len(sys.argv)>1 else '012'
    V=[((5.9,.6,1.35),(2.,6.5,.9)),((.5,3.2,1.2),(7.,3.,1.)),((6.6,4.7,1.2),(9,7.5,.8)),((5.4,7.4,1.3),(3.,.5,1.))]
    for i in k:w.preview(ROOT+f'/m0_{i}.jpg',*V[int(i)],fov=82,spp=128,exp=w.exp)
