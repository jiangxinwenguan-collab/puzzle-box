# 地圖 7：老餐廳——淺綠大廳（彩色玻璃天窗、吧台、沙發座）、酒紅包廂、廚房、磚拱酒窖、點心房。原創，不是哪一家店
# 參考實景：巴黎老餐廳、專業廚房、酒窖（照片出處寫在 README）
from m2 import *
import pat5 as p5
def tmpl(pr,n,capv=None):
    """旋轉體樣板 pr=[(半徑,高)]：頂點、面、貼圖、打光展開"""
    V,F,U,L=[],[],[],[];H=max(z for _,z in pr)or 1;R=max(r for r,_ in pr);C=math.tau*R;l=[0]
    for a,b in zip(pr,pr[1:]):l.append(l[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    for r,z in pr:V+=[(r*math.cos(i*math.tau/n-math.pi/2-math.pi),r*math.sin(i*math.tau/n-math.pi/2-math.pi),z) for i in range(n)]
    for j in range(len(pr)-1):
        for i in range(n):
            q=(i+1)%n;F.append((j*n+i,j*n+q,(j+1)*n+q,(j+1)*n+i));U.append([(.02+.96*((i+a)/n),.02+.96*min(1,max(0,pr[j+b][1]/H))) for a,b in((0,0),(1,0),(1,1),(0,1))]);L.append([((i+a)/n*C,l[j+b]) for a,b in((0,0),(1,0),(1,1),(0,1))])
    return V,F,U,L,(C,l[-1])
def tbox(a,b,h):
    """盒子樣板（底不做）：正面朝 -y"""
    V=[(x*a/2,y*b/2,z*h) for z in(0,1) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];F=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)];e,f=.02,.98;fu=[(e,e),(f,e),(f,f),(e,f)];st=[(e,e),(.05,e),(.05,.05),(e,.05)];g=.006;r=lambda x,y,p,q:[(x,y),(x+p,y),(x+p,y+q),(x,y+q)]
    return V,F,[fu,st,fu,st,st],[r(0,0,a,h),r(a+g,0,b,h),r(a+b+2*g,0,a,h),r(2*a+b+3*g,0,b,h),r(0,h+g,a,b)],(2*a+2*b+3*g,h+b+g)
class Batch:
    """很多一樣的小東西合成一批，每件都能變"""
    def __init__(s,w):s.w=w;s.D={}
    def add(s,label,t,L,x,y,z,rot=0,sc=1.,cell=None,rx=0):s.D.setdefault((label,id(t)),(t,L,[]))[2].append((x,y,z,rot,sc,cell,rx))
    def flush(s):
        for (label,_),(t,L,it) in s.D.items():
            v,f,u,l,(rw,rh)=t
            for i0 in range(0,len(it),400):
                sub=it[i0:i0+400];VV,FF,UU,LL,RS=[],[],[],[],[]
                for x,y,z,rot,sc,c,rx in sub:
                    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Rotation(math.radians(rx),4,'X')@Matrix.Scale(sc,4);b=len(VV);VV+=[M@Vector(p) for p in v];FF+=[[b+i for i in q] for q in f]
                    for q in u:UU+=[((c%4+i)/4,1-(c//4+1-j)/4) if c is not None else (i,j) for i,j in q]
                    for q in l:LL+=[(min(1,i/rw),min(1,j/rh)) for i,j in q]
                    RS+=[rw*sc,rh*sc]
                with s.w.obj(label,0,rots=[round(q[3]-90,1) for q in sub]):o=s.w.mesh(VV,FF,UU,L,smooth=len(v)>8,name='pack')
                me=o.data;lu=me.uv_layers.new(name='LMU');lu.data.foreach_set('uv',np.asarray(LL,np.float32).ravel());me.uv_layers.active=me.uv_layers[0];me.uv_layers[0].active_render=True;o['rs']=RS;o['lw']=.42
def build():
    X,Y,Z=26.,16.,5.4;w=World('m7',(X,Y,Z),17);k=Kit(w);V=Vector;P=w.put;B=Batch(w);A_=lambda key,fn,big=True,r=.5,m=0.:(lambda g:w.layer(key,big,g[0],g[1],r,m) if isinstance(g,tuple) else w.layer(key,big,g,None,r,m))(gen(key,fn) if fn.__name__=='tile' else fn())
    # ===== 材質（比前幾張少，手機比較輕） =====
    TI=A_('rtile',p5.tile,r=.34);GLS=A_('rglass',p5.glass,r=.9);MU=A_('rmural',p5.murals,r=.34);LB=A_('rlabel',p5.labels,r=.26);FZ=A_('rfrieze',p5.frieze,False,.6);ET=A_('retch',p5.etched,False,.35)
    SG=w.layer('sage',True,*pt.stone('#a9c2a4',71,k=.05),r=.62);SP=w.layer('sagepale',False,*pt.stone('#cfdcc4',72,z=512,k=.05),r=.55);MH=w.tex('walnut_veneer',tint=(.62,.30,.24),big=True,rough=None);VE=w.tex('velour_velvet',tint=(.62,.16,.26),big=False);CL=w.layer('linen',False,*pt.stone('#f1eee6',73,z=512,k=.03),r=.85)
    WP=w.tex('floral_jacquard',tint=lambda D:np.clip((D*.35+D.mean(2,keepdims=True)*.65)*np.array([1.45,.46,.44])+np.array([.03,.01,.01]),0,1),big=False);WT=w.tex('long_white_tiles',tint=(1.02,1.02,1.0));TC=w.tex('patterned_terracotta_tiling');BK=w.tex('red_brick_03',tint=(.95,.86,.78));SF=w.tex('large_sandstone_blocks_01',tint=(.72,.70,.68)) if os.path.exists(AS+'t/large_sandstone_blocks_01') else SG;PK=w.tex('herringbone_parquet',tint=(.95,.78,.60));CR=w.layer('cream',True,*pt.stone('#e9e2d0',74,k=.05),r=.75)
    MB=(lambda g:w.layer('marb_w',True,g[0],g[1],.24))(gen('marb_w',lambda:pt.marble('#e9e3d8','#8f8a84','#d6cec0',3)));BR=w.layer('brass',False,(.80,.58,.28),r=.3,m=1.);CP=w.layer('copper',False,(.86,.46,.30),r=.28,m=1.);SS=w.layer('steel',False,(.72,.73,.75),r=.3,m=1.);MI=w.layer('mirror',False,(.80,.86,.83),r=.07,m=1.);DK=w.layer('dark',False,(.09,.085,.08),r=.5);PO=w.layer('porcelain',False,(.95,.94,.91),r=.14);GW=w.layer('glassw',False,(.80,.86,.85),r=.08);TU=w.layer('lamp',False,(1.,.96,.86),r=.5);BD=w.layer('bread',False,*pt.stone('#c98a48',75,z=512,k=.35),r=.7);OK_=w.tex('oak_veneer_01',tint=(1.05,.86,.62),big=False);SA=w.layer('sack',False,*pt.stone('#c9b48c',76,z=512,k=.14),r=.95)
    x1,x2=18.0,18.3;y1,y2=11.0,11.3;p1,p2=6.0,6.3;cx1,cx2=9.0,9.3;zh,zp,zk,zc=4.8,3.7,3.3,3.0
    dP=(1.3,2.5,2.2);dK=(8.7,10.0,2.2);dC=(4.0,5.0,2.0);dD=(14.3,15.4,2.2);dE=(13.0,14.0,2.0);dS=(12.8,14.0,2.1);dF=(8.2,9.8,2.7)
    flat=lambda a,b,c,d,z,L,sc:w.quad((a,b,z),(c-a,0,0),(0,d-b,0),L,sc);cei=lambda a,b,c,d,z,L,sc=2.:w.quad((a,d,z),(c-a,0,0),(0,b-d,0),L,sc)
    flat(0,0,x1,y1,0,TI,2.);flat(x2,0,X,p1,0,PK,1.6);flat(x2,p2,X,Y,0,TC,1.6);flat(0,y2,cx1,Y,0,SF,2.2);flat(cx2,y2,x1,Y,0,TI,2.)
    BASE=[(0,0),(.03,0),(.03,.14),(.018,.17),(0,.18)];RAIL=[(0,0),(.03,.01),(.045,.04),(.03,.07),(0,.08)];CORN=[(0,0),(.03,.01),(.06,.07),(.05,.10),(.12,.16),(.22,.22),(.25,.28),(.25,.35),(0,.35)]
    def wal(a,b,h,H,up,low=None,zl=.95,sc=2.4,ls=1.2,base=MH):
        if low:k.wall(a,b,0,zl,low,ls,h);k.wall(a,b,zl,H,up,sc,h);k.run(a,b,zl-.04,RAIL,base,1.,0,h)
        else:k.wall(a,b,0,H,up,sc,h)
        k.run(a,b,0,BASE,base,1.,0,h)
    hall=[((0,0),(x1,0),[dF]),((x1,0),(x1,y1),[dP,dK]),((x1,y1),(0,y1),[(x1-dD[1],x1-dD[0],2.2),(x1-dC[1],x1-dC[0],2.)]),((0,y1),(0,0),[])]
    for a,b,h in hall:wal(a,b,h,4.0,SG,MH);k.wall(a,b,4.0,zh,SG,2.4);k.run(a,b,zh-.35,CORN,SP,1.);k.run(a,b,3.95,RAIL,SP,1.);d=V((*b,0))-V((*a,0));n=Z3.cross(d).normalized();ln=d.length;m=round(ln/1.2);q=V((*b,4.03))+n*.012;w.mesh([q,q-d,q-d+Z3*.42,q+Z3*.42],[(0,1,2,3)],[(0,0),(m,0),(m,1),(0,1)],FZ,col=False) if 0 else w.mesh([V((*a,4.03))+n*.012,V((*b,4.03))+n*.012,V((*b,4.45))+n*.012,V((*a,4.45))+n*.012],[(0,1,2,3)],[(0,0),(m/2,0),(m/2,1),(0,1)],FZ,col=False)
    for a,b,h in(((x2,0),(X,0),()),((X,0),(X,p1),()),((X,p1),(x2,p1),()),((x2,p1),(x2,0),[(p1-dP[1],p1-dP[0],2.2)])):wal(a,b,h,zp,WP,MH,1.05,1.0);k.run(a,b,zp-.35,CORN,CR,1.)
    for a,b,h in(((x2,p2),(X,p2),()),((X,p2),(X,Y),()),((X,Y),(x2,Y),()),((x2,Y),(x2,p2),[(Y-dS[1],Y-dS[0],2.1),(Y-dK[1],Y-dK[0],2.2)])):wal(a,b,h,2.2,WT,None,sc=1.1,base=DK);k.wall(a,b,2.2,zk,CR,2.4)
    for a,b,h in(((0,y2),(cx1,y2),[dC]),((cx1,y2),(cx1,Y),[(dE[0]-y2,dE[1]-y2,2.)]),((cx1,Y),(0,Y),()),((0,Y),(0,y2),())):k.wall(a,b,0,2.0 if a[1]==b[1] else 2.95,BK,1.6,h)
    for a,b,h in(((cx2,y2),(x1,y2),[(dD[0]-cx2,dD[1]-cx2,2.2)]),((x1,y2),(x1,Y),[(dS[0]-y2,dS[1]-y2,2.1)]),((x1,Y),(cx2,Y),()),((cx2,Y),(cx2,y2),[(Y-dE[1],Y-dE[0],2.)])):wal(a,b,h,zc,CR,WT,1.4,2.4,1.1,DK)
    cei(x2,0,X,p1,zp,CR);cei(x2,p2,X,Y,zk,CR);cei(cx2,y2,x1,Y,zc,CR)
    # 大廳天花板：三個彩色玻璃天窗
    SKY=[(1.6,5.8),(6.9,11.1),(12.2,16.4)];ya,yb=3.1,7.9;cei(0,0,x1,ya,zh,SP,3.);cei(0,yb,x1,y1,zh,SP,3.)
    for a,b in((0,1.6),(5.8,6.9),(11.1,12.2),(16.4,x1)):cei(a,ya,b,yb,zh,SP,3.)
    for a,b in SKY:
        c=[(a,ya),(b,ya),(b,yb),(a,yb)];i_=.32;e=[(a+i_,ya+i_),(b-i_,ya+i_),(b-i_,yb-i_),(a+i_,yb-i_)];m=((a+b)/2,(ya+yb)/2)
        for i in range(4):j=(i+1)%4;k.grid([[(*c[i],zh),(*c[j],zh)],[(*e[i],zh+.42),(*e[j],zh+.42)]],[[(0,0),(2,0)],[(0,.3),(2,.3)]],SP,lambda q:V((m[0]-q.x,m[1]-q.y,-1)),False)
        for r,z_ in((c,zh),(e,zh+.42)):
            for i in range(4):j=(i+1)%4;mx,my=(r[i][0]+r[j][0])/2,(r[i][1]+r[j][1])/2;hx=abs(r[i][0]-r[j][0]);hy=abs(r[i][1]-r[j][1]);w.box((mx,my,z_-.01),(max(hx,.0)+.10,.10,.07) if hx>hy else (.10,hy+.10,.07),SP if z_<4.9 else BR,1.,bev=.012,col=False)
        o=w.quad((e[0][0],e[3][1],zh+.43),(e[1][0]-e[0][0],0,0),(0,e[0][1]-e[3][1],0),GLS,uv=[(0,0),(1,0),(1,1),(0,1)],emit=2.1,col=False);w.light('AREA',(m[0],m[1],zh+.36),210,(1.,.96,.84),3.4,(0,0,0),4.0)
    # ===== 門框、門 =====
    def case(a0,a1,at,t,h,ax,L=MH,g=.10):
        for a,s in((a0,-1),(a1,1)):w.box((a+s*.02,at,h/2) if ax=='x' else (at,a+s*.02,h/2),(g,t+.10,h) if ax=='x' else (t+.10,g,h),L,1.)
        w.box(((a0+a1)/2,at,h+.03) if ax=='x' else (at,(a0+a1)/2,h+.03),(a1-a0+.24,t+.14,.12) if ax=='x' else (t+.14,a1-a0+.24,.12),L,1.)
        w.quad((a0,at-t/2,.003),(a1-a0,0,0),(0,t,0),MB,1.,col=False) if ax=='x' else w.quad((at-t/2,a0,.003),(t,0,0),(0,a1-a0,0),MB,1.,col=False)
    for a in((*dC[:2],11.15,.3,2.,'x'),(*dD[:2],11.15,.3,2.2,'x'),(*dP[:2],18.15,.3,2.2,'y'),(*dK[:2],18.15,.3,2.2,'y'),(*dE[:2],9.15,.3,2.,'y'),(*dS[:2],18.15,.3,2.1,'y')):case(*a)
    def leaf(c,wd,h,rot,L=MH,label='木門'):
        """有霧玻璃的門板：c 是下緣中心"""
        c=V(c);a=math.radians(rot);d=V((math.cos(a),math.sin(a),0));n=V((-d.y,d.x,0))
        with w.obj(label,rot):
            for s in(-1,1):w.box(c+d*s*(wd/2-.06)+Z3*h/2,(.12,.05,h),L,1.,rot)
            for z,t in((.10,.20),(.86,.14),(h-.06,.12)):w.box(c+Z3*z,(wd-.22,.045,t),L,1.,rot)
            w.box(c+Z3*.49,(wd-.22,.022,.62),L,1.,rot,bev=0)
            for s in(-1,1):q=c+n*s*.013-d*s*(-1)*0+Z3*.93;u=d*(-s)*(wd-.24);w.mesh([q-u/2,q+u/2,q+u/2+Z3*(h-1.05),q-u/2+Z3*(h-1.05)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],ET,emit=.35,col=False)
            w.box(c+Z3*(.93+(h-1.05)/2),(wd-.24,.02,h-1.05),ET,1.,rot,bev=0)
            for s in(-1,1):w.box(c+n*s*.05+d*(wd/2-.16)+Z3*1.02,(.03,.03,.30),BR,1.,rot,bev=.01,col=False)
    leaf((18.42,1.28-.42,0),.84,2.12,90);leaf((18.46,10.05+.44,0),.86,2.12,90,label='廚房門');leaf((15.95,11.42,0),.86,2.12,0)
    # 大門：凸出來的木頭門廳
    for x in(8.6,9.4):leaf((x,.06,0),.78,2.45,0,label='大門')
    with w.obj('大門框',0):
        for x in(8.12,9.88):w.box((x,.06,1.35),(.16,.22,2.7),MH,1.)
        w.box((9,.06,2.62),(1.92,.24,.18),MH,1.)
    w.box((9,.95,.006),(1.7,1.1,.012),BR,.6,bev=.004,col=False);w.box((9,.95,.010),(1.62,1.02,.020),VE,.5,bev=.006,col=False)
    # ===== 牆面：弧頂線框，裡面放鏡子或磚畫 =====
    FR=[(-.01,0),(0,.03),(.03,.055),(.06,.05),(.075,.03),(.10,.035),(.12,.02),(.125,0)]
    def tube(pts,r,L,n=6,coll=None,col=False,ends=None):
        pts=[V(p) for p in pts];G=[]
        for i,p in enumerate(pts):
            t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized();u=t.cross(Z3 if abs(t.z)<.9 else V((1,0,0))).normalized();v=t.cross(u);R=(r[0]+(r[1]-r[0])*i/(len(pts)-1)) if isinstance(r,tuple) else r;G.append([p+(u*math.cos(a)+v*math.sin(a))*R for a in[j*math.tau/n for j in range(n+1)]])
        return k.out(k.grid(G,[[(i*.12,j*.06) for j in range(n+1)] for i in range(len(pts))],L,lambda q:q,coll=coll,col=col))
    def bay(c,n,W,z0,H,L,uv=(0,0,1,1),rise=.35,label='大鏡子',curl=True):
        c,n=V((*c,0)),V((*n,0));r=Z3.cross(n);T=[math.pi*i/14 for i in range(15)];O=[(W/2,z0)]+[(W/2*math.cos(t),z0+H-rise+rise*math.sin(t)) for t in T]+[(-W/2,z0)];p=lambda a,b,d=0:c+r*a+Z3*b+n*d;rot=math.degrees(math.atan2(n.y,n.x))+90
        with w.obj(label,rot):w.mesh([p(a,b,.012) for a,b in O[::-1]][::-1],[tuple(range(len(O)))],[(uv[0]+(a/W+.5)*(uv[2]-uv[0]),uv[1]+(b-z0)/H*(uv[3]-uv[1])) for a,b in O],L,col=False)
        with w.obj('石膏線框',rot):
            Q=O+[O[0]];U=[]
            for i,(a,b) in enumerate(Q):
                f=(a,b);d0=V((Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1],0)) if i else V((O[0][0]-O[-1][0],O[0][1]-O[-1][1],0));d1=V((Q[(i+1)][0]-a,Q[(i+1)][1]-b,0)) if i<len(Q)-1 else V((O[1][0]-O[0][0],O[1][1]-O[0][1],0));e0,e1=[V((e.y,-e.x,0)).normalized() for e in(d0,d1)];m=(e0+e1);m=m/(m.length**2/2);U.append(r*m.x+Z3*m.y)
            k.sweep([p(a,b) for a,b in Q],U,n,FR,SP,1.,0,False,True)
            if curl:
                for s in(-1,1):
                    e=[(s*(W/2+.10),z0+.10),(s*(W/2+.20),z0+H*.35),(s*(W/2+.07),z0+H*.62),(s*(W/2+.16),z0+H-.22),(s*(W/2+.02),z0+H+.10),(s*(W/2-.26),z0+H+.13),(s*(W/2-.36),z0+H+.02),(s*(W/2-.27),z0+H-.03)];S_=[]
                    for i in range(len(e)-1):
                        a,b,c_,d=[V((*e[min(max(j,0),len(e)-1)],0)) for j in(i-1,i,i+1,i+2)]
                        for t in(0,.34,.67):S_.append(.5*((2*b)+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
                    tube([p(q.x,q.y,.03) for q in S_],(.045,.020),SP)
                for a in(-.5,0,.5):tube([p(math.sin(a)*j*.05,z0+H+.10+math.cos(a)*j*.055,.03+.03*math.sin(j*1.1)) for j in range(4)],(.055,.015),SP)
    for x in(6.35,8.2,10.05,11.9,13.4):bay((x,y1),(0,-1),1.45 if x<13 else .9,1.15,2.45,MI if x<13 else MU,(0,0,1,1) if x<13 else (.5,0,1,1),label='大鏡子' if x<13 else '鳶尾花磚畫')
    bay((2.9,y1),(0,-1),1.15,1.15,2.45,MU,(0,0,.5,1),label='鷺鷥磚畫');bay((16.7,y1),(0,-1),1.2,1.15,2.45,MU,(0,0,.5,1),label='鷺鷥磚畫')
    for y in(3.55,5.3,7.05):bay((x1,y),(-1,0),1.4,1.15,2.45,MI)
    for x,u in((1.5,1),(3.6,0),(5.7,1),(12.3,1),(14.4,0),(16.5,1)):bay((x,0),(0,1),1.5 if u else 1.15,1.15 if not u else 1.05,2.45 if not u else 2.6,ET if u else MU,(0,0,1,1) if u else ((0,0,.5,1) if x<9 else (.5,0,1,1)),label='霧玻璃窗' if u else '磚畫')
    for y in(1.6,9.9):bay((0,y),(1,0),1.15,1.15,2.45,MU,(.5,0,1,1) if y<5 else (0,0,.5,1),label='磚畫')
    # 壁燈
    def globe(x,y,z,r,pw,em=5.):w.lathe((x,y,z-r),[(0,0),(r*.5,r*.13),(r*.87,r*.5),(r,r),(r*.87,r*1.5),(r*.5,r*1.87),(0,2*r)],TU,18,.4,emit=em,col=False);pw and w.light('POINT',(x,y,z-r-.03),pw,(1.,.80,.54),.06)
    def sconce(x,y,n,z=2.75):
        n=V((*n,0))
        with w.obj('壁燈',math.degrees(math.atan2(n.y,n.x))+90):
            r=Z3.cross(n);c=V((x,y,z));w.box(c+n*.015,(.12,.03,.26) if abs(n.y)>.5 else (.03,.12,.26),BR,.5,bev=.012,col=False)
            for s in(-1,1):e=[c+n*.03,c+n*.12-Z3*.05+r*s*.06,c+n*.17+r*s*.14,c+n*.17+r*s*.15+Z3*.06];tube(e,.011,BR,5);q=e[-1]+Z3*.07;globe(q.x,q.y,q.z,.065,0,6.)
        q=c+n*.22;w.light('POINT',(q.x,q.y,q.z+.10),16,(1.,.78,.50),.06)
    for x in(7.27,9.12,10.97):sconce(x,y1,(0,-1))
    for y in(4.42,6.18):sconce(x1,y,(-1,0))
    for x in(2.6,4.65,13.4,15.4):sconce(x,0,(0,1))
    # ===== 沙發座 =====
    CU=[(.56,.13),(.585,.22),(.59,.36),(.56,.42),(.48,.45),(.20,.435),(.155,.47),(.165,.66),(.155,.84),(.11,.93),(.05,.95),(0,.95)]
    def sofa(a,b,n,wall=True):
        a,b,n=V((*a,0)),V((*b,0)),V((*n,0));d=(b-a);ln=d.length;d=d/ln;rot=math.degrees(math.atan2(n.y,n.x))+90
        with w.obj('酒紅沙發座',rot):
            c=(a+b)/2;f=lambda o,z:c+n*o+Z3*z;sz=lambda t,h,e=0:(ln+e,t,h);w.box(f(.27,.065),sz(.50,.13),MH,1.,rot);m=max(1,round(ln/1.3));q=[a+d*ln*i/m for i in range(m+1)]
            for u,v in zip(q,q[1:]):k.sweep([u+d*.006,v-d*.006],n,Z3,CU,VE,.9,0,True,True)
            for e,s in((a,-1),(b,1)):w.box(e+d*s*.03+n*.29+Z3*.30,(.06,.60,.60),MH,1.,rot,bev=.015);w.box(e+d*s*.03+n*.09+Z3*.52,(.06,.18,1.04),MH,1.,rot,bev=.015)
            w.box(f(.06,.985),sz(.16,.05),MH,1.,rot,bev=.014)
    sofa((5.5,y1-.03),(13.5,y1-.03),(0,-1));sofa((x1-.03,2.9),(x1-.03,7.9),(-1,0));sofa((5.6,5.58),(14.4,5.58),(0,1));sofa((5.6,5.42),(14.4,5.42),(0,-1))
    # 中央燈柱
    for x in(5.35,8.55,11.45,14.65):
        with w.obj('圓球燈柱',0):
            w.box((x,5.5,.55),(.30,.34,1.1),MH,1.,bev=.02);w.lathe((x,5.5,1.10),[(.13,0),(.14,.03),(.10,.08),(.085,.12),(.08,.9),(.095,.93),(.075,.97),(.07,1.40),(.09,1.44),(.06,1.48),(.05,1.60),(.085,1.66),(.07,1.70)],MH,20,.6)
            for i in range(4):a=i*math.pi/2+.78;q=lambda r,z:(x+math.cos(a)*r,5.5+math.sin(a)*r,z);tube([q(.07,2.10),q(.16,2.05),q(.24,2.12),q(.22,2.20)],(.014,.010),BR,5)
        globe(x,5.5,2.98,.20,46,4.)
    # ===== 餐桌 =====
    PL=tmpl([(.0,.012),(.085,.010),(.098,.020),(.136,.026),(.09,.002)],16);PS=tmpl([(.0,.008),(.05,.007),(.085,.018),(.086,.014),(.05,0)],16);WG=tmpl([(.036,0),(.034,.003),(.005,.008),(.0045,.075),(.022,.092),(.036,.125),(.029,.19),(.026,.19),(0,.10)],8);TG=tmpl([(.027,0),(.034,.10),(.030,.10),(.024,.012),(0,.012)],10);NP=tmpl([(.052,0),(.045,.004),(.018,.05),(.036,.10),(.012,.085),(0,.05)],8);WB=tmpl([(.039,0),(.039,.185),(.032,.218),(.015,.248),(.0145,.305),(0,.305)],8);WR=tmpl([(0,0),(.039,0),(.039,.19),(.015,.25),(.015,.305),(0,.305)],6);JR=tmpl([(.048,0),(.048,.105),(.040,.116),(.046,.118),(.046,.137),(0,.138)],8);TN=tbox(.11,.07,.17);CA=tmpl([(.032,0),(.03,.01),(.012,.03),(.011,.09),(.026,.10),(.012,.105),(.011,.23),(0,.232)],10);CUPT=tmpl([(.022,0),(.030,.012),(.042,.055),(.039,.055),(.028,.014),(0,.012)],12);BO=tmpl([(.035,0),(.04,.008),(.078,.045),(.09,.065),(.085,.065),(.07,.04),(0,.014)],16)
    def cloth(x,y,a,b,rot=0,zt=.76,drop=.28,round_=False,label='鋪白布的餐桌'):
        with w.obj(label,rot):
            def rg(o,rip,z,cor=0):
                def f(t):
                    c,s=math.cos(t),math.sin(t)
                    if round_:R=1.;q=(c,s)
                    else:R=(abs(c)**9+abs(s)**9)**(-1/9);q=(c*R,s*R)
                    e=o+rip*math.sin(t*(16 if round_ else 12))+cor*max(0,(R-1)/.42);return (q[0]*(a/2)+c*e*1.0,q[1]*(b/2)+s*e)
                return z,f
            o=k.radial((x,y,0),[rg(-.02,0,zt),rg(.0,0,zt-.008),rg(.012,.002,zt-.04),rg(.03,.012,zt-drop*.55,.02),rg(.045,.026,zt-drop,.05)],CL,48,.6);q=[(x+rg(-.02,0,zt)[1](i*math.tau/48)[0],y+rg(-.02,0,zt)[1](i*math.tau/48)[1],zt) for i in range(48)];w.mesh(q,[tuple(range(48))],[(p_[0]/.6,p_[1]/.6) for p_ in q],CL)
            for f in((0,0),) if a<1.4 else((-a*.36,0),(a*.36,0)):w.lathe((x+f[0],y+f[1],0),[(0,0),(.22,0),(.22,.02),(.06,.06),(.035,.12),(.035,.60),(.07,.70),(0,.70)],DK,14,.4)
    def cover(x,y,rot,z=.761,full=True,seed=0):
        """一份餐具：rot=0 時人坐在 -y"""
        a=math.radians(rot);c,s=math.cos(a),math.sin(a);at=lambda u,v:(x+c*u-s*v,y+s*u+c*v);B.add('盤子',PL,PO,*at(0,.16),z,rot);B.add('小盤子' if seed%3 else '餐巾',PS if seed%3 else NP,PO if seed%3 else CL,*at(0,.16),z+.013,rot+seed*9);B.add('高腳杯',WG,GW,*at(.15,.27),z,rot);full and B.add('水杯',TG,GW,*at(.07,.31),z,rot)
        for u,l in((-.165,.19),(.165,.20),(.185,.18)):q=at(u,.15);FK.append((*q,z,rot,l))
    FK=[]
    def center(x,y,i,z=.761):
        B.add('燭台',CA,BR,x,y,z,0);B.add('蠟燭',tmpl_c,PO,x,y,z+.23,0)
        if i%2:B.add('酒瓶',WB,LB,x+.10,y+.03,z,(i*37)%60-30,1.,i%8)
        if i%3==0:B.add('小碗',BO,PO,x-.12,y-.02,z,0);[B.add('小麵包',ROLL,BD,x-.12+math.cos(t)*.03,y-.02+math.sin(t)*.03,z+.028,t*57) for t in(0,2.1,4.2)]
    tmpl_c=tmpl([(.010,0),(.010,.12),(.004,.125),(0,.14)],8);ROLL=tmpl([(.012,0),(.032,.008),(.036,.022),(.024,.038),(0,.043)],10);chairs=[];n_=0
    for x in(6.3,7.9,9.5,11.1,12.7):cloth(x,9.98,.72,.72);cover(x,9.60,0,seed=n_);cover(x,10.36,180,seed=n_+1);center(x,9.98,n_);chairs.append((x+.03*(n_%3-1),9.32,180+(n_*17)%20-10));n_+=1
    for y in(3.7,5.4,7.1):cloth(16.98,y,.72,.72);cover(16.60,y,-90,seed=n_);cover(17.36,y,90,seed=n_+2);center(16.98,y,n_);chairs.append((16.30,y,90+(n_*13)%16-8));n_+=1
    for x in(7.0,10.0,13.0):
        for s in(-1,1):y=5.5+s*1.03;cloth(x,y,1.25,.72);[cover(x+u,y+s*.38,180 if s>0 else 0,seed=n_+j) for j,u in enumerate((-.32,.32))];[cover(x+u,y-s*.38,0 if s>0 else 180,seed=n_+j+1) for j,u in enumerate((-.32,.32))];center(x,y,n_);[chairs.append((x+u,y+s*.70,(0 if s>0 else 180)+(n_*23+j*11)%22-11)) for j,u in enumerate((-.32,.33))];n_+=1
    for x,y in((5.4,1.75),(12.4,1.75),(15.4,1.85)):
        cloth(x,y,.95,.95,0,.76,.30,True);center(x,y,n_);n_+=1
        for j in range(3):a=j*2.094+x;cover(x+math.cos(a)*.46,y+math.sin(a)*.46,math.degrees(a)+90,seed=n_+j);chairs.append((x+math.cos(a)*.78,y+math.sin(a)*.78,math.degrees(a)-90))
    # ===== 入口的圓形點心台 =====
    bx,by=9.0,3.05
    with w.obj('點心台',0):w.lathe((bx,by,0),[(0,0),(.66,0),(.66,.09),(.60,.11),(.60,.78),(.64,.82),(.72,.84),(0,.84)],MH,32,.8);w.lathe((bx,by,.84),[(.74,0),(.75,.012),(.74,.03),(0,.03)],MB,32,.8);w.lathe((bx,by,.87),[(0,0),(.09,0),(.03,.05),(.025,.34),(.34,.36),(.35,.375),(0,.375)],BR,24,.4)
    P('carrot_cake',bx+.42,by-.12,20,z=.87,tri=1500);P('brass_vase_03',bx,by,0,z=1.245,s=.8,tri=1400)
    for i in range(6):a=2.0+i*.62;P('croissant',bx+math.cos(a)*.50,by+math.sin(a)*.50,i*50,z=.87,tri=500)
    for i in range(5):a=i*1.257;B.add('小碗',BO,PO,bx+math.cos(a)*.24,by+math.sin(a)*.24,1.245,0,.9);B.add('小麵包',ROLL,BD,bx+math.cos(a)*.24,by+math.sin(a)*.24,1.262,0,1.2)
    # ===== 吧台 =====
    with w.obj('吧台',90):
        w.box((1.85,6.0,.06),(.56,6.2,.12),DK,1.);w.box((1.85,6.0,.58),(.60,6.3,.96),MH,1.,bev=.01);w.box((1.88,6.0,1.09),(.80,6.6,.05),MB,1.2,bev=.014)
        for i in range(7):y=3.3+i*.9;w.box((2.16,y,.60),(.03,.74,.72),MH,.8,bev=.012,col=False);w.box((2.182,y,.60),(.02,.52,.50),MH,.6,bev=.01,col=False)
        for i in range(8):w.lathe((2.20,2.85+i*.9,.13),[(.03,0),(.045,.04),(.03,.10),(.035,.50),(.05,.62),(.03,.70),(.05,.84),(.055,.90)],MH,10,.4,col=False)
        tube([(2.36,2.8,.22),(2.36,6,.22),(2.36,9.2,.22)],.02,BR,8);[w.box((2.29,y,.17),(.16,.03,.03),BR,.5,bev=0,col=False) for y in(3.2,5.1,6.9,8.8)]
    with w.obj('酒櫃',90):
        w.box((.28,6.0,.46),(.52,6.4,.92),MH,1.);w.box((.30,6.0,.94),(.58,6.5,.04),MB,1.2)
        for y in(2.85,4.95,7.05,9.15):w.box((.20,y,1.98),(.34,.12,2.04),MH,.8,bev=.012);w.lathe((.38,y,2.98),[(.05,0),(.07,.04),(.03,.10),(0,.14)],BR,12,.3,col=False)
        w.box((.22,6.0,3.05),(.44,6.6,.12),MH,1.,bev=.02)
        for z in(1.36,1.80,2.24):w.box((.17,6.0,z),(.27,6.2,.022),MH,1.,bev=.004)
        w.quad((.022,2.9,.96),(0,6.2,0),(0,0,2.04),MI,1.,col=False)
    g=np.random.default_rng(6)
    for i,z in enumerate((.96,1.371,1.811,2.251)):
        y=3.05
        while y<9.0:
            if min(abs(y-q) for q in(4.95,7.05))>.11:
                if (int(y*1.3)+i)%4==3 and i<3:B.add('高腳杯',WG,GW,.20,y,z,0);B.add('高腳杯',WG,GW,.10,y+.03,z,0)
                else:B.add('酒瓶',WB,LB,.17+g.random()*.03,y,z,90+(g.random()-.5)*20,1+.04*(g.random()-.5),int(y*1.7+i*3)%8)
            y+=.098+.03*(g.random()<.2)
    P('CashRegister_01',1.86,3.35,90,z=1.115,tri=3500)
    for j in range(3):
        with w.obj('杯架',90):w.lathe((1.84,8.35,1.115+j*.225),[(0,0),(.05,0),(.018,.01),(.018,.20),(.30-j*.06,.205),(.31-j*.06,.215),(0,.215)] ,SS,20,.4)
        R=.24-j*.06
        for i in range(12-j*3):a=i*math.tau/(12-j*3);B.add('水杯',TG,GW,1.84+math.cos(a)*R,8.35+math.sin(a)*R,1.115+(j+1)*.225-.008,0)
    P('brass_pot_01',1.80,4.55,30,z=1.115,s=.8,tri=1500);P('tea_set_01',1.86,5.55,90,z=1.115,tri=3000);P('lemon',1.75,6.2,0,z=1.115,tri=400)
    for i in range(8):B.add('咖啡杯',CUPT,PO,1.72+(i%2)*.10,6.55+(i//2)*.11,1.115,i*40);
    for i in range(3):B.add('小盤子',PS,PO,1.80,7.15,1.115+i*.012,0)
    for y in(4.0,6.0,8.0):
        with w.obj('吊燈',0):w.box((1.85,y,3.95),(.014,.014,1.7),BR,1.,bev=0,col=False);w.lathe((1.85,y,2.86),[(.20,0),(.205,.02),(.15,.12),(.05,.20),(.03,.26),(0,.26)],BR,20,.4)
        globe(1.85,y,2.86,.085,30,6.)
    # ===== 包廂 =====
    px,py=22.2,3.0;w.box((px,py,.006),(5.0,3.4,.012),WP,1.6,bev=0,col=False);cloth(px,py,3.0,1.1,0,.77,.34,label='包廂長桌')
    for i in range(4):cover(px-1.1+i*.73,py-.56,0,.771,seed=i+2);cover(px-1.1+i*.73,py+.56,180,.771,seed=i+5);chairs+=[(px-1.1+i*.73,py-.90,180+(i*13)%14-7),(px-1.1+i*.73,py+.90,(i*17)%14-7)]
    P('brass_candleholders',px-.55,py,0,z=.772,tri=1800);P('brass_vase_01',px+.1,py,0,z=.772,s=.8,tri=1200);P('carrot_cake',px+.75,py,40,z=.772,tri=1200)
    P('Chandelier_02',px,py,0,z=1.75,tri=4200);w.light('POINT',(px,py,2.05),170,(1.,.76,.48),.22);w.light('AREA',(px,py,zp-.1),190,(1.,.82,.60),3.2,(0,0,0),2.2)
    P('vintage_grandfather_clock_01',25.62,5.3,-90,tri=2500);P('GothicCabinet_01',22.2,5.72,0,tri=3200);P('ornate_mirror_01',22.2,.05,180,z=1.25,tri=1800);P('ClassicConsole_01',22.2,.32,180,tri=1800);P('brass_vase_02',21.8,.32,0,z=.80,s=.8,tri=1000)
    bay((X,1.6),(-1,0),1.0,1.25,1.75,MU,(0,0,.5,.92),label='磚畫',rise=.2,curl=False);bay((X,3.7),(-1,0),1.0,1.25,1.75,MU,(.5,0,1,.92),label='磚畫',rise=.2,curl=False)
    for x in(20.6,23.8):sconce(x,0,(0,1),2.1);sconce(x,p1,(0,-1),2.1)
    # ===== 廚房 =====
    kx,ky=22.2,11.2
    with w.obj('大爐台',90):
        w.box((kx,ky,.06),(1.3,3.6,.12),DK,1.);w.box((kx,ky,.50),(1.4,3.8,.78),DK,1.,bev=.015);w.box((kx,ky,.905),(1.46,3.9,.03),SS,1.,bev=.008)
        for s in(-1,1):
            tube([(kx+s*.80,ky-1.8,.80),(kx+s*.80,ky,.80),(kx+s*.80,ky+1.8,.80)],.018,BR,8)
            for i in range(4):y=ky-1.35+i*.9;w.box((kx+s*.71,y,.42),(.03,.78,.50),SS,1.,bev=.01);w.box((kx+s*.745,y,.60),(.03,.50,.025),BR,.5,bev=.008,col=False);[w.lathe((kx+s*.735,y-.25+j*.17,.80),[(0,-.022),(.022,-.022),(.022,.022),(0,.022)],BR,8,.3,col=False) for j in range(4)]
    for i in range(6):
        for s in(-1,1):
            with w.obj('爐口',0):w.lathe((kx+s*.36,ky-1.5+i*.6,.92),[(0,0),(.20,0),(.20,.012),(.12,.018),(.11,.006),(.05,.006),(.045,.02),(0,.02)],DK,16,.4)
    for i,(n,s,a,sc) in enumerate((('brass_pot_01',-1,0,1.1),('pot_enamel_01',1,1,1.),('brass_pan_01',-1,2,1.),('brass_pot_01',1,3,1.),('pot_enamel_01',-1,4,1.),('brass_pan_01',1,5,1.))):P(n,kx+s*.36,ky-1.5+a*.6,i*50,z=.94,s=sc,tri=1300)
    with w.obj('排油煙罩',90):
        a,b,c,d=.95,2.15,.40,1.5;V_=[V((kx+i*p,ky+j*q,z)) for p,q,z in((a,b,2.10),(c,d,2.75)) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];k.out(w.mesh(V_,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)],[(0,0),(1,0),(1,1),(0,1)]*6,SS));w.box((kx,ky,2.05),(1.94,4.34,.12),BR,1.,bev=.01);w.box((kx,ky,3.03),(.80,3.0,.56),SS,1.)
    w.quad((kx-.6,ky+1.6,1.985),(1.2,0,0),(0,-3.2,0),TU,1.,emit=3.5,col=False);w.light('AREA',(kx,ky,1.95),90,(1.,.93,.82),1.2,(0,0,0),3.2)
    def bench(x,y,ln,rot,d=.7,sh=True,label='工作台'):
        c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v,z:V((x+c*u-s*v,y+s*u+c*v,z))
        with w.obj(label,rot):
            w.box(at(0,0,.88),(ln,d,.04),SS,1.,rot,bev=.008);w.box(at(0,0,.28),(ln-.08,d-.08,.025),SS,1.,rot,bev=0)
            for a in(-1,1):
                for b in(-1,1):w.box(at(a*(ln/2-.05),b*(d/2-.05),.43),(.045,.045,.86),SS,1.,rot,bev=.004)
            if sh:
                w.box(at(0,d/2-.015,1.0),(ln,.025,.22),SS,1.,rot,bev=0)
                for z in(1.45,1.85):w.box(at(0,d/2-.16,z),(ln-.1,.30,.025),SS,1.,rot,bev=.004);[w.box(at(a*(ln/2-.2),d/2-.10,z-.06),(.03,.20,.10),SS,1.,rot,bev=0,col=False) for a in(-1,1)]
        return at
    POT=tmpl([(.11,0),(.125,.01),(.125,.20),(.132,.208),(.10,.225),(.02,.232),(.02,.26),(0,.262)],12);BW=tmpl([(.05,0),(.06,.006),(.13,.07),(.16,.11),(.12,.065),(0,.012)],14);SAU=tmpl([(.075,0),(.085,.006),(.085,.10),(.076,.01),(0,.01)],12)
    for x,y,ln,rot in((X-.38,9.0,4.4,-90),(X-.38,13.7,3.2,-90),(21.4,Y-.38,4.6,0)):
        at=bench(x,y,ln,rot);g=np.random.default_rng(int(y*10))
        for z in(1.463,1.863,.293):
            u=-ln/2+.28
            while u<ln/2-.22:t,L,l,r=((POT,SS,'湯鍋',.30),(BW,SS,'鋼盆',.36),(SAU,CP,'銅鍋',.24),(POT,CP,'銅湯鍋',.30))[int(g.integers(4))];q=at(u,.19 if z>1 else .05,z);B.add(l,t,L,*q,rot,.8 if z>1 else 1.05);u+=r
        for i in range(5):u=-ln/2+.35+i*(ln-.7)/4;q=at(u,-.12,.901);i%2==0 and B.add('盤子',PL,PO,*q,0) or (B.add('盤子',PL,PO,q.x,q.y,q.z+.016,30) if i%2==0 else B.add('鋼盆',BW,SS,*q,0,.8))
    with w.obj('水槽',90):
        for y in(7.2,):w.box((18.68,7.35,.86),(.66,1.5,.05),SS,1.);w.box((18.68,7.35,.45),(.60,1.44,.76),SS,1.)
        for y in(7.0,7.7):w.box((18.68,y,.889),(.44,.54,.006),DK,1.,bev=0,col=False);tube([(18.40,y,.88),(18.40,y,1.18),(18.46,y,1.26),(18.56,y,1.26),(18.60,y,1.18)],.014,SS,6)
    with w.obj('大冰箱',90):w.box((18.70,11.1,1.0),(.72,1.5,2.0),SS,1.,bev=.015);[w.box((19.07,y,1.04),(.02,.70,1.82),SS,1.,bev=.008,col=False) for y in(10.74,11.46)];[w.box((19.10,y,1.05),(.03,.03,.5),DK,1.,bev=.008,col=False) for y in(11.04,11.16)]
    for i in range(7):
        with w.obj('掛鍋',0):P('brass_pan_01',18.42,14.45+i*.2 if 0 else 14.5+i*.19,90,z=1.75,s=.62+.05*(i%3),tri=420,rx=90)
    with w.obj('掛鍋桿',90):tube([(18.38,14.35,1.98),(18.38,15.1,1.98),(18.38,15.85,1.98)],.012,BR,6)
    for x in(19.6,24.6):
        for y in(8.2,14.2):w.box((x,y,zk-.012),(.34,1.3,.024),SS,1.,bev=0,col=False);w.quad((x-.13,y+.6,zk-.026),(.26,0,0),(0,-1.2,0),TU,1.,emit=4.6,col=False);w.light('AREA',(x,y,zk-.05),80,(1.,.96,.90),.3,(0,0,0),1.2)
    # ===== 酒窖：三道磚拱 =====
    for i in range(3):
        c=1.5+3*i;k.vault('y',y2,Y,c,1.5,2.0,.92,BK,14,1.6)
        for y,n in((y2,(0,1,0)),(Y,(0,-1,0))):k.lun('y',y,c,1.5,2.0,.92,BK,n,1.6)
        w.light('POINT',(c,13.65,2.25),150,(1.,.66,.34),.10)
        with w.obj('窖燈',0):w.box((c,13.65,2.70),(.012,.012,.42),DK,1.,bev=0,col=False);w.lathe((c,13.65,2.40),[(.13,0),(.12,.03),(.03,.10),(0,.10)],DK,16,.4);w.lathe((c,13.65,2.34),[(0,0),(.035,.02),(.04,.05),(0,.09)],TU,10,.3,emit=8,col=False)
    for x in(3.,6.):
        w.box((x,(y2+Y)/2,1.90),(.36,Y-y2,.24),SF,1.4)
        for y in(y2+.18,13.65,Y-.18):w.box((x,y,.92),(.40,.40,1.84),SF,1.4,bev=.02)
    def wrack(x,y,rot,ln=1.7,rows=6,seed=0):
        c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v,z:V((x+c*u-s*v,y+s*u+c*v,z));g=np.random.default_rng(seed);H=.10+rows*.24
        with w.obj('酒架',rot):
            for i in range(4):w.box(at(-ln/2+i*ln/3,0,H/2),(.05,.32,H),OK_,1.,rot)
            for j in range(rows+1):w.box(at(0,0,.08+j*.24),(ln,.30,.022),OK_,1.,rot,bev=0)
        for j in range(rows):
            for i in range(3):
                for q in range(4):
                    if g.random()<.82:p=at(-ln/2+i*ln/3+.10+q*.122,.14,.092+j*.24+.04);B.add('酒瓶',WR,LB,*p,rot,.95,int(g.integers(8)),90)
    for i,(x,y,r) in enumerate(((1.5,Y-.18,0),(4.5,Y-.18,0),(7.5,Y-.18,0),(.18,13.6,90),(1.4,y2+.18,180),(7.6,y2+.18,180))):wrack(x,y,r,seed=i)
    for x,y,r in((2.95,12.4,90),(2.95,14.8,90),(6.0,12.4,90),(6.0,14.85,90)):P('wine_barrel_01',x,y,r,tri=2200)
    P('wooden_barrels_01',8.3,15.0,20,tri=2600) if 0 else None
    with w.obj('試酒木桌',0):w.box((4.5,13.7,.74),(1.3,.7,.05),OK_,1.);[w.box((4.5+a*.55,13.7+b*.27,.36),(.07,.07,.72),OK_,1.) for a in(-1,1) for b in(-1,1)]
    P('wine_bottles_01',4.2,13.7,20,z=.766,tri=2400);[B.add('高腳杯',WG,GW,4.7+i*.12,13.6+(i%2)*.12,.766,0) for i in range(4)]
    # ===== 點心房 =====
    with w.obj('大理石揉麵台',0):w.box((13.4,13.7,.86),(2.6,1.0,.07),MB,1.4,bev=.012);w.box((13.4,13.7,.42),(2.4,.84,.82),OK_,1.);[w.box((12.6+i*.8,13.27,.60),(.72,.02,.22),OK_,.7,bev=.006,col=False) for i in range(3)]
    zt=.896;P('carrot_cake',12.6,13.8,0,z=zt,tri=1500);[P('croissant',13.1+(i%4)*.16,13.5+(i//4)*.17,i*40,z=zt,tri=420) for i in range(8)];P('wooden_cutting_board',14.1,13.6,10,z=zt,tri=700);[B.add('小麵包',ROLL,BD,13.98+(i%3)*.09,13.5+(i//3)*.09,zt+.03,i*50,1.1) for i in range(9)];B.add('鋼盆',BW,SS,12.4,13.45,zt,0);B.add('鋼盆',BW,CP,14.5,14.0,zt,0,1.1)
    def shelf(x,y,rot,ln,D=.34,H=2.1,n=5,seed=0):
        c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v,z:V((x+c*u-s*v,y+s*u+c*v,z));g=np.random.default_rng(seed)
        with w.obj('木層架',rot):
            for a in(-1,0,1):w.box(at(a*(ln/2-.03),0,H/2),(.05,D,H),OK_,1.,rot)
            for i in range(n):w.box(at(0,0,.12+i*(H-.2)/(n-1)),(ln,D,.03),OK_,1.,rot,bev=.004)
        for i in range(n-1):
            z=.136+i*(H-.2)/(n-1);u=-ln/2+.14
            while u<ln/2-.10:
                if abs(u)<.09:u=.10;continue
                t=int(g.integers(6)) if u<-ln/2+.2 or g.random()<.25 else t
                if t<4:B.add('玻璃罐',JR,LB,*at(u,-.05,z),rot,1.1,8+t);g.random()<.5 and B.add('玻璃罐',JR,LB,*at(u,.07,z),rot,1.1,8+t);u+=.115
                else:B.add('乾貨盒',TN,LB,*at(u,-.04,z),rot,1.15,8+t+int(g.integers(3)));u+=.135
    shelf(11.0,Y-.19,0,2.6,seed=1);shelf(13.8,Y-.19,0,2.6,seed=2);shelf(16.5,Y-.19,0,2.4,seed=3);shelf(11.6,y2+.19,180,2.8,seed=4)
    with w.obj('麵包籃架',90):w.box((9.62,15.0,.5),(.5,1.3,1.0),OK_,1.);w.box((9.62,15.0,1.02),(.56,1.36,.04),OK_,1.)
    BG=tmpl([(0,0),(.022,.02),(.034,.10),(.036,.28),(.034,.44),(.022,.52),(0,.54)],10)
    for i in range(9):B.add('長棍麵包',BG,BD,9.86,14.46+i*.13,1.078+(i%2)*.012,-90+(i*7)%9-4,.9,None,90)
    for x in(11.4,14.6,17.0):
        with w.obj('吊燈',0):w.box((x,13.7,2.70),(.012,.012,.6),DK,1.,bev=0,col=False);w.lathe((x,13.7,2.22),[(.22,0),(.21,.03),(.06,.14),(.03,.19),(0,.19)],SP,20,.4)
        globe(x,13.7,2.24,.055,0,8.);w.light('POINT',(x,13.7,2.14),85,(1.,.84,.62),.08)
    # 刀叉：小長條，合成一批
    kf=tbox(.014,1.,.004);[B.add('刀叉',kf_(l),SS,x,y,z,r) for x,y,z,r,l in FK] if 0 else None
    KN=tbox(.013,.19,.004)
    for x,y,z,r,l in FK:B.add('刀叉',KN,SS,x,y,z,r)
    w.sky((.55,.62,.60),.05)
    # ===== 會動的道具 =====
    p=w.prop;F_=lambda n,L_,label,fn:p(n,L_,1.,label=label,make=k.made(fn))
    def bent(c):
        """彎木椅：椅背在 +y"""
        w.lathe((0,0,.435),[(0,0),(.17,0),(.195,.008),(.20,.02),(.185,.032),(0,.036)],MH,16,.4,coll=c);w.lathe((0,0,.468),[(.17,0),(.16,.012),(0,.016)],VE,16,.4,coll=c)
        for s in(-1,1):tube([(s*.14,-.13,.44),(s*.155,-.155,.22),(s*.18,-.185,0)],(.017,.012),MH,5,c)
        T=[math.pi*i/8 for i in range(9)];tube([(-.20,.25,0),(-.175,.18,.24),(-.165,.15,.45)]+[(-.175*math.cos(t),.165+.075*(.62+.38*math.sin(t)),.62+.29*math.sin(t)) for t in T]+[(.165,.15,.45),(.175,.18,.24),(.20,.25,0)],.0155,MH,5,c)
        tube([(-.09,.165,.46)]+[(-.095*math.cos(t),.165+.055*(.62+.38*math.sin(t)),.62+.17*math.sin(t)) for t in T[::2]]+[(.09,.165,.46)],.011,MH,5,c);w.lathe((0,0,.20),[(.150,0),(.163,.008),(.150,.016),(.143,.008)],MH,14,.4,coll=c)
    F_('bent',chairs,'彎木椅',bent)
    F_('barstool',[(2.75,3.6,0),(2.8,4.7,0),(2.75,5.8,0),(2.8,6.9,0),(2.75,8.1,0)],'吧台椅',lambda c:(w.lathe((0,0,.70),[(0,0),(.16,0),(.175,.02),(.17,.06),(.14,.085),(0,.09)],VE,20,.4,coll=c),w.lathe((0,0,0),[(0,0),(.19,0),(.185,.02),(.04,.05),(.026,.08),(.026,.66),(.06,.70),(0,.70)],BR,16,.4,coll=c),w.lathe((0,0,.26),[(.13,0),(.145,.008),(.13,.016),(.125,.008)],BR,16,.4,coll=c)))
    def coat(c):
        w.lathe((0,0,0),[(0,0),(.20,0),(.20,.03),(.05,.07),(.028,.12),(.025,1.60),(.05,1.64),(.03,1.70),(0,1.74)],MH,14,.4,coll=c)
        for i in range(5):a=i*1.257;q=lambda r,z:(math.cos(a)*r,math.sin(a)*r,z);tube([q(.02,1.50),q(.13,1.46),q(.21,1.54),q(.20,1.63)],(.014,.011),MH,5,c)
    F_('coat',[(4.6,.55,0),(17.5,.5,0),(3.5,10.5,0),(18.75,5.5,0)],'衣帽架',coat)
    def cart(c):
        for z in(.22,.78):w.box((0,0,z),(.80,.46,.025),MH,1.,coll=c)
        for a in(-1,1):
            for b in(-1,1):w.box((a*.37,b*.20,.46),(.022,.022,.76),BR,1.,coll=c,bev=0);w.lathe((a*.37,b*.20,0),[(0,0),(.035,.005),(.04,.035),(0,.08)],DK,10,.3,coll=c)
            tube([(a*.37,-.20,.86),(a*.46,-.12,.88),(a*.46,.12,.88),(a*.37,.20,.86)],.011,BR,5,c)
        w.lathe((-.18,0,.79),[(.13,0),(.14,.005),(.14,.02),(.12,.07),(.07,.12),(.015,.14),(.015,.165),(0,.17)],SS,16,.4,coll=c)
    F_('cart',[(4.4,7.9,20),(14.9,8.4,-60),(19.7,12.6,90),(25.2,4.9,0)],'餐車',cart)
    def sackf(c):w.lathe((0,0,0),[(0,0),(.17,.0),(.22,.05),(.235,.18),(.22,.34),(.16,.44),(.08,.49),(.11,.54),(.09,.57),(0,.55)],SA,16,.5,coll=c)
    F_('sack',[(15.7,15.3 if 0 else 14.9,0),(10.2,12.0,40),(17.5,11.9,0),(9.8,12.5,90),(19.0,15.5,0)],'麵粉袋',sackf)
    p('standing_chalkboard_01',[(7.4,1.0,200),(13.6,10.35 if 0 else 8.4,-160)],1.,tri=1400,label='菜單立牌');p('wooden_crate_01',[(8.4,12.2,0),(5.3,12.1,20),(16.9,12.4,10),(20.0,15.0,0) if 0 else (24.4,8.0,15),(.8,12.2,0)],1.,tri=1200,label='木箱');p('wicker_basket_01',[(12.0,12.8,0),(15.0,12.6,30),(24.8,12.2,0),(10.4,3.6,20)],1.,tri=1800,label='藤籃');p('potted_plant_02',[(.55,.6,0),(17.5,10.5,30),(13.75,.5,60),(18.75,.5,0),(3.1,9.9 if 0 else 9.6,0)],1.1,tri=3600,label='盆栽');p('metal_trash_can',[(19.0,8.4,0),(25.5,11.5,0),(16.0,12.0,0)],.7,tri=1300,label='垃圾桶');p('korean_fire_extinguisher_01',[(18.5,12.3,0),(17.75,8.3,0),(3.5,11.6,0)],1.,tri=1400,label='滅火器');p('concrete_cat_statue',[(7.2,3.9,20),(6.9,14.2,-40),(24.9,.7,100)],1.3,tri=1800,label='石貓');p('wooden_stool_01',[(20.4,9.4,0),(13.0,12.8 if 0 else 14.7,10),(3.8,14.6,0),(11.3,14.4,0)],1.,tri=1200,label='木凳');p('pot_enamel_01',[(20.8,14.0,0),(23.7,14.6,40),(20.6,7.0,0)],1.3,tri=1300,label='琺瑯鍋')
    p('',[],1.,key='tool',make=w.tool)
    B.flush();w.exp=0.;w.env=(9.,4.2,1.6);w.spawn=(9.,1.7);return w
VW=[((9,1.0,1.7),(10,11,1.7)),((4.6,9.9,1.7),(.6,3.6,1.3)),((15.2,1.0,1.9),(4,9,1.9)),((3.4,2.0,1.6),(17.5,8.5,1.9)),((18.9,5.3,1.8),(24.6,1.0,1.2)),((19.3,7.0,1.8),(24.6,14.8,1.0)),((8.5,11.8,1.6),(1.2,15.6,1.1)),((17.4,11.9,1.8),(10.6,15.4,.9)),((8.0,7.7,.35),(13,5.6,.6)),((9.0,1.6,1.1),(9.,3.2,.95))]
if __name__=='__main__':
    w=build();print('層',len(w.lay),'大',sum(L.big for L in w.lay.values()),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons),'道具',len(w.inst));D={}
    for o in w.static:n=o.data.name.split('.')[0]+'/'+(w.objs[o['g']-1]['name'] if o['g'] else '-');D[n]=D.get(n,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print(sorted(D.items(),key=lambda x:-x[1])[:26])
    for i in (sys.argv[1] if len(sys.argv)>1 else '0123'):w.preview(ROOT+f'/m7_{i}.jpg',*VW[int(i)],fov=88,spp=48,res=(960,600),exp=w.exp)
