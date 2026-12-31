# 地標場景（m8～m11）共用：分廳、小場地、露天天空、批次小物、屋瓦、盆樹
# SIZE=s 時只留 small 裡的廳，其他廳的東西整個拿掉、門洞用關上的門封住，場地跟著縮小
from m2 import *
import pat2 as pt, pat3 as p3
Kit.run.__defaults__=(1.,0,(),True)   # 線板、踢腳線一律擋人：人只有 3.5 公分厚，不擋就會站進線板裡，鏡頭一片黑
SMALL=os.environ.get('SIZE')=='s'
V=Vector
def tmpl(pr,n):
    """旋轉體樣板 pr=[(半徑,高)]：頂點、面、貼圖、打光展開"""
    P,F,U,L=[],[],[],[];H=max(z for _,z in pr)or 1;R=max(r for r,_ in pr);C=math.tau*R;l=[0]
    for a,b in zip(pr,pr[1:]):l.append(l[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    for r,z in pr:P+=[(r*math.cos(i*math.tau/n-math.pi*1.5),r*math.sin(i*math.tau/n-math.pi*1.5),z) for i in range(n)]
    for j in range(len(pr)-1):
        for i in range(n):
            q=(i+1)%n;F.append((j*n+i,j*n+q,(j+1)*n+q,(j+1)*n+i));c=((0,0),(1,0),(1,1),(0,1));U.append([(.02+.96*((i+a)/n),.02+.96*min(1,max(0,pr[j+b][1]/H))) for a,b in c]);L.append([((i+a)/n*C,l[j+b]) for a,b in c])
    return P,F,U,L,(C,l[-1])
def tbox(a,b,h):
    """盒子樣板（底不做）：正面朝 -y"""
    P=[(x*a/2,y*b/2,z*h) for z in(0,1) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];F=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)];e,f=.02,.98;fu=[(e,e),(f,e),(f,f),(e,f)];st=[(e,e),(.08,e),(.08,.08),(e,.08)];g=.006;r=lambda x,y,p,q:[(x,y),(x+p,y),(x+p,y+q),(x,y+q)]
    return P,F,[fu,st,fu,st,st],[r(0,0,a,h),r(a+g,0,b,h),r(a+b+2*g,0,a,h),r(2*a+b+3*g,0,b,h),r(0,h+g,a,b)],(2*a+2*b+3*g,h+b+g)
class Site:
    """一張地圖：halls=[{n,b,o(露天)}]、doors=[[A,B,x0,y0,x1,y1,高]]、small=[小場地留哪幾廳]"""
    def __init__(s,name,halls,doors,small,Z,seed=1):
        s.halls,s.doors=halls,doors;s.keep=list(small) if SMALL else list(range(len(halls)));B=[h['b'] for h in halls];s.w=World(name,(max(b[2] for b in B),max(b[3] for b in B),Z),seed);s.k=Kit(s.w);s.D={};s.skies=[]
    def hall(s,x,y,m=.0):
        for i,h in enumerate(s.halls):
            b=h['b']
            if b[0]-m<=x<=b[2]+m and b[1]-m<=y<=b[3]+m:return i
        return -1
    def on(s,i):return i in s.keep
    def sides(s,i,inset=0):
        """四面牆（正面朝裡），附門洞：[(a,b,holes)]，順序是南、東、北、西"""
        x0,y0,x1,y1=s.halls[i]['b'];P=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];R=[]
        for j in range(4):
            a,b=P[j],P[(j+1)%4];ho=[]
            for d in s.doors:
                if i not in d[:2]:continue
                o=d[1] if d[0]==i else d[0];ax=0 if j%2==0 else 1;e=a[1-ax];lo,hi=(d[3],d[5]) if ax==0 else (d[2],d[4]);u0,u1=(d[2],d[4]) if ax==0 else (d[3],d[5])
                if not(lo-.02<=e<=hi+.02) or u1<min(a[ax],b[ax])-.01 or u0>max(a[ax],b[ax])+.01 or (hi-lo)>(u1-u0):continue
                if s.on(o):q=sorted((abs(u0-a[ax]),abs(u1-a[ax])));ho.append((q[0],q[1],d[6]))
            R.append((a,b,ho))
        return R
    def gates(s):
        """[(沿 x 或 y、起、迄、中心線、牆厚、高、有沒有關上、A、B)]"""
        for A,B,x0,y0,x1,y1,h in s.doors:
            if not(s.on(A) or s.on(B)):continue
            x=(x1-x0)>(y1-y0);yield('x' if x else 'y',*((x0,x1,(y0+y1)/2,y1-y0) if x else (y0,y1,(x0+x1)/2,x1-x0)),h,not(s.on(A) and s.on(B)),A,B)
    # ---------- 一批小東西 ----------
    def add(s,label,t,L,x,y,z,rot=0,sc=1.,cell=None,rx=0,lw=.42):
        if s.hall(x,y,.3) not in s.keep:return
        s.D.setdefault((label,id(t),L.id,lw),(t,L,[]))[2].append((x,y,z,rot,sc,cell,rx))
    def flush(s):
        for(label,_,_,lw),(t,L,it) in s.D.items():
            v,f,u,l,(rw,rh)=t
            for i0 in range(0,len(it),400):
                sub=it[i0:i0+400];VV,FF,UU,LL,RS=[],[],[],[],[]
                for x,y,z,rot,sc,c,rx in sub:
                    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Rotation(math.radians(rx),4,'X')@Matrix.Scale(sc,4);b=len(VV);VV+=[M@V(p) for p in v];FF+=[[b+i for i in q] for q in f]
                    for q in u:UU+=[((c%4+i)/4,1-(c//4+1-j)/4) if c is not None else (i,j) for i,j in q]
                    for q in l:LL+=[(min(1,i/rw),min(1,j/rh)) for i,j in q]
                    RS+=[rw*sc,rh*sc]
                with s.w.obj(label,0,rots=[round(q[3]-90,1) for q in sub]):o=s.w.mesh(VV,FF,UU,L,smooth=len(v)>8,name='pack')
                me=o.data;lu=me.uv_layers.new(name='LMU');lu.data.foreach_set('uv',np.asarray(LL,np.float32).ravel());me.uv_layers.active=me.uv_layers[0];me.uv_layers[0].active_render=True;o['rs']=RS;o['lw']=lw;o['pk']=1
        s.D={}
    # ---------- 面 ----------
    def flat(s,b,z,L,sc,lw=1.,col=True):o=s.w.quad((b[0],b[1],z),(b[2]-b[0],0,0),(0,b[3]-b[1],0),L,sc,(b[0]/sc,b[1]/sc),col=col);o['lw']=lw;return o
    def ceil(s,b,z,L,sc,lw=.6,uv=None):o=s.w.quad((b[0],b[3],z),(b[2]-b[0],0,0),(0,b[1]-b[3],0),L,sc,(b[0]/sc,b[1]/sc),uv=uv);o['lw']=lw;return o
    def q4(s,a,b,c,d,L,n,sc=2.,lw=1.,uv=None,off=(0,0),col=True,emit=0):
        a,b,c,d=map(V,(a,b,c,d));u,v=b-a,d-a;o=s.k.grid([[a,b],[d,c]],uv or [[(off[0],off[1]),(off[0]+u.length/sc,off[1])],[(off[0],off[1]+v.length/sc),(off[0]+u.length/sc,off[1]+v.length/sc)]],L,lambda p:V(n),False,col=col,emit=emit);o['lw']=lw;return o
    def steps(s,ax,u0,u1,v0,sg,n0,n1,L,LT=None,rz=.1,dp=.28,z0=0.,sc=1.2):
        """樓梯：往 ax 的 sg 方向走，每階 10 公分高"""
        LT=LT or L
        for i in range(n0,n1):
            a=v0+sg*dp*(i-n0);b=a+sg*dp;za,zb=z0+(i*rz-.005 if i else 0),z0+(i+1)*rz-.005;f=(lambda u,v,z:(u,v,z)) if ax=='y' else (lambda u,v,z:(v,u,z));n=(0,-sg,0) if ax=='y' else (-sg,0,0)
            s.q4(f(u0,a,za),f(u1,a,za),f(u1,a,zb),f(u0,a,zb),L,n,sc);s.q4(f(u0,a-sg*.015,zb),f(u1,a-sg*.015,zb),f(u1,b,zb),f(u0,b,zb),LT,(0,0,1),sc,off=(i*.37,i*.21))
            for u,m in((u0,-1),(u1,1)):s.q4(f(u,a-sg*.0,z0),f(u,b,z0),f(u,b,zb),f(u,a-sg*.0,zb),L,(m,0,0) if ax=='y' else (0,m,0),sc,.4)
    def plinth(s,b,z,pr,L,sc=.8,col=True):
        """一圈台座邊：四個外轉角接得起來。pr=(往外,高)"""
        R=lambda o:[V((b[0]-o,b[1]-o,z)),V((b[2]+o,b[1]-o,z)),V((b[2]+o,b[3]+o,z)),V((b[0]-o,b[3]+o,z))]
        l=[0]
        for p,q in zip(pr,pr[1:]):l.append(l[-1]+math.hypot(q[0]-p[0],q[1]-p[1]))
        for i,n in enumerate(((0,-1,0),(1,0,0),(0,1,0),(-1,0,0))):
            P=[];U=[]
            for (o,h),t in zip(pr,l):
                A,B=R(o)[i]+Z3*h,R(o)[(i+1)%4]+Z3*h;P.append([A,B]);c=1 if n[0] else 0;U.append([(A[c]/sc,t/sc),(B[c]/sc,t/sc)])
            s.k.grid(P,U,L,lambda q_,n=n:V(n)+Z3*.6,False,col=col)
    def tube(s,pts,r,L,n=6,coll=None,col=False,sc=.4):
        pts=[V(p) for p in pts];G=[];m=len(pts)-1;u0=None
        for i,p in enumerate(pts):
            t=(pts[min(i+1,m)]-pts[max(i-1,0)]).normalized();u=u0-t*u0.dot(t) if u0 is not None else t.cross(Z3 if abs(t.z)<.9 else V((1,0,0)));u=(u if u.length>1e-3 else t.cross(V((1,0,0)))).normalized();u0=u;v=t.cross(u);R=(r[0]+(r[1]-r[0])*i/m) if isinstance(r,tuple) else r;G.append([p+(u*math.cos(a)+v*math.sin(a))*R for a in[j*math.tau/n for j in range(n+1)]])
        return s.k.out(s.k.grid(G,[[(i*.12/sc*.4,j*.06) for j in range(n+1)] for i in range(m+1)],L,lambda q:q,coll=coll,col=col))
    def lathe(s,label,c,pr,L,seg=20,sc=.5,rot=0,emit=0,col=True):
        with s.w.obj(label,rot):return s.w.lathe(c,pr,L,seg,sc,emit=emit,col=col)
    def case(s,g,L,LF,face=.14,top=.22,over=.10,sill=True):
        """門框：把牆厚包起來"""
        ax,a0,a1,at,t,h=g[:6];w=s.w;f=lambda u,v,z:(u,v,z) if ax=='x' else (v,u,z)
        for a,q in((a0,-1),(a1,1)):w.box(f(a+q*(face/2-.03),at,h/2),f(face,t+over,h),L,1.)
        w.box(f((a0+a1)/2,at,h+top/2-.03),f(a1-a0+face*2+.06,t+over+.04,top),L,1.)
        if sill:s.flat((a0,at-t/2,a1,at+t/2) if ax=='x' else (at-t/2,a0,at+t/2,a1),.004,LF,1.,col=False)
    def arch(s,o,d,n,B,wo,hs,z1,L,sc=2.,z0=0.,u=None,seg=16,lw=1.,rise=None,sill=0.):
        """牆上一個開間（寬 B），中間挖一個拱：o 左下、n 朝看的人；回傳拱的輪廓點。sill=窗台高"""
        o,d,n=V((*o[:2],0)),V((*d[:2],0)),V((*n[:2],0));u0=(B-wo)/2 if u is None else u;u1=u0+wo;R=wo/2;rs=R if rise is None else rise;c=(u0+u1)/2;p=lambda a,z:o+d*a+Z3*z;base=o.dot(d);tu=lambda a,z:((base+a)/sc,z/sc);A=[(c-R*math.cos(math.pi*i/seg),hs+rs*math.sin(math.pi*i/seg)) for i in range(seg+1)]
        def f(P):
            if len(P)==4 and isinstance(P[0],tuple):r=s.k.grid([[p(*P[0]),p(*P[1])],[p(*P[3]),p(*P[2])]],[[tu(*P[0]),tu(*P[1])],[tu(*P[3]),tu(*P[2])]],L,lambda q:n,False);r['lw']=lw
        if u0>.005:f([(0,z0),(u0,z0),(u0,hs),(0,hs)]);f([(0,hs),(u0,hs),(u0,z1),(0,z1)])
        if B-u1>.005:f([(u1,z0),(B,z0),(B,hs),(u1,hs)]);f([(u1,hs),(B,hs),(B,z1),(u1,z1)])
        if sill:f([(u0,z0),(u1,z0),(u1,sill),(u0,sill)])
        r=s.k.grid([[p(a,z) for a,z in A],[p(a,z1) for a,z in A]],[[tu(a,z) for a,z in A],[tu(a,z1) for a,z in A]],L,lambda q:n,False);r['lw']=lw
        zb=sill or z0;return [p(u0,zb)]+[p(a,z) for a,z in A]+[p(u1,zb)],p(c,hs)
    def reveal(s,P,c,n,t,L,sc=1.2,lw=.8):
        """拱洞的厚度：從 P 往後退 t"""
        n=V((*n[:2],0));l=[0]
        for a,b in zip(P,P[1:]):l.append(l[-1]+(b-a).length)
        r=s.k.grid([[p for p in P],[p-n*t for p in P]],[[(q/sc,0) for q in l],[(q/sc,t/sc) for q in l]],L,lambda q:V((c.x-q.x,c.y-q.y,c.z*.7-q.z))-n*((V((c.x-q.x,c.y-q.y,0))).dot(n)),False);r['lw']=lw;return r
    def archfill(s,P,off,n,L,sc=1.,uv=None,emit=0,col=True):
        """把拱形填滿（鏡子、玻璃、門板）"""
        n=V((*n[:2],0));Q_=[p+n*off for p in P];lo=min(q.z for q in Q_);hi=max(q.z for q in Q_);d=(Q_[-1]-Q_[0]);w_=d.length;d/=w_;U=[((q-Q_[0]).dot(d)/(w_ if uv else sc),(q.z-lo)/((hi-lo) if uv else sc)) for q in Q_];r=Z3.cross(n);k=1 if d.dot(r)>0 else -1;ix=list(range(len(Q_)))
        if k>0:ix=ix[::-1]
        return s.w.mesh([Q_[i] for i in ix],[tuple(range(len(ix)))],[U[i] for i in ix],L,emit,col=col)
    def molding(s,P,c,n,L,pr=((0,0),(0,.05),(.10,.06),(.14,.03),(.14,0)),sc=.6,v01=0,col=False):
        n=V((*n[:2],0));O=[]
        for i,p in enumerate(P):a=P[max(0,i-1)];b=P[min(len(P)-1,i+1)];t=(b-a).normalized();o=t.cross(n);o=o if o.dot(p-V((c.x,c.y,c.z*.8)))>0 else -o;O.append(o)
        return s.k.sweep(P,O,n,list(pr),L,sc,v01,col)
    def pwall(s,a,b,z0,z1,L,W,H,holes=(),lw=1.,v0=0.):
        """貼整面畫的牆：橫向每 W 公尺一張（自動湊成整數張），縱向 H 公尺一張"""
        a,b=V((*a[:2],0)),V((*b[:2],0));d=b-a;ln=d.length;d/=ln;n=Z3.cross(d);m=max(1,round(ln/W));u=lambda t:t/ln*m;vv=lambda z:v0+(z-z0)/H
        def q(t0,t1,p,r):
            if t1-t0>.004 and r-p>.004:s.q4(a+d*t0+Z3*p,a+d*t1+Z3*p,a+d*t1+Z3*r,a+d*t0+Z3*r,L,n,lw=lw,uv=[[(u(t0),vv(p)),(u(t1),vv(p))],[(u(t0),vv(r)),(u(t1),vv(r))]])
        t=0.
        for h in sorted(holes):q(t,h[0],z0,z1);q(h[0],h[1],max(z0,h[2]),z1);t=h[1]
        q(t,ln,z0,z1)
    def drape(s,a,b,z0,z1,L,folds=9,amp=.05,sc=.9,gather=0,label=None,col=False):
        """打摺的布簾，兩面都看得到"""
        a,b=V((*a,0)),V((*b,0));d=b-a;n=Z3.cross(d).normalized();nu=folds*6;P_=[]
        for z,k in((z0,1.),(z0+(z1-z0)*.4,.9-.4*gather),(z0+(z1-z0)*.75,.8),(z1,.55)):P_.append([a+d*(i/nu)+n*(amp*k*math.sin(i/6*math.tau+.4*math.sin(i*.7)))+Z3*z for i in range(nu+1)])
        U=[[(i/nu*d.length*1.35/sc,p[0].z/sc) for i in range(nu+1)] for p in P_]
        for g in(1,-1):o=s.k.grid(P_,U,L,lambda q,g=g:n*g,True,col=col and g>0);o['lw']=.6
    # ---------- 露天的天空 ----------
    def sky(s,i,L,z0,emit=1.6,zb=None,va=.17):
        """貼著那一廳四邊往上立的天空（也擋住人飛出去）；每面貼完整一張，左右接得起來"""
        if not s.on(i):return
        x0,y0,x1,y1=s.halls[i]['b'];Z=s.w.Z;e=.02;P=[(x0+e,y0+e),(x1-e,y0+e),(x1-e,y1-e),(x0+e,y1-e)]
        for j in range(4):
            M=L[j] if isinstance(L,(tuple,list)) else L;a,b=P[j],P[(j+1)%4];u=(0,1) if j%2==0 else (1,0);z=z0[j] if isinstance(z0,(tuple,list)) else z0;f=(lambda q:.02+.78*(q/Z)) if zb is None else (lambda q:va+(.80-va)*(q-zb)/(Z-zb));M=M if isinstance(M,(tuple,list)) else (M,)*(max(0,round(math.dist(a,b)/5.5)-1)//2*2+1 if zb is not None else 1);m=len(M)
            for i_,Li in enumerate(M):
                g=lambda t:(a[0]+(b[0]-a[0])*t/m,a[1]+(b[1]-a[1])*t/m);c,e_=g(i_),g(i_+1);v=(0,1);o=s.w.mesh([(*c,z),(*e_,z),(*e_,Z+.05),(*c,Z+.05)],[(0,3,2,1)],[(v[0],f(z)),(v[0],f(Z)),(v[1],f(Z)),(v[1],f(z))],Li,emit);s.skies.append(o)
        o=s.w.mesh([(*P[0],Z+.04),(*P[1],Z+.04),(*P[2],Z+.04),(*P[3],Z+.04)],[(3,2,1,0)],[(0,.8),(1,.8),(1,.8),(0,.8)] if zb is None else [(0,.79),(1,.79),(1,.8),(0,.8)],L[0] if isinstance(L,(tuple,list)) else L,emit);s.skies.append(o)
        for o in s.skies:o['sky']=1;o.visible_shadow=o.visible_diffuse=o.visible_glossy=False
    # ---------- 樹 ----------
    def tree(s,H,R,n,seed,LF,BK,base=None,flat=1.,sz=.15,trunk=1.,z0=.47):
        """放進盆子或地上的樹：base(c) 做盆"""
        w,k=s.w,s.k
        def f(c):
            r=np.random.default_rng(seed);base and base(c);zc=H-R*.92*flat;h=zc-z0;w.lathe((0,0,z0-.02),[(.045*trunk,0),(.034*trunk,.1),(.030*trunk,h*.6),(.026*trunk,h+.05)],BK,9,.25,coll=c)
            for i in range(7):a=i*.9+r.random();k.beam((0,0,zc-.25*flat+.05*i*flat),(R*.6*math.cos(a),R*.6*math.sin(a),zc+R*flat*(.5*r.random()-.05)),.022*trunk,BK,c)
            VV,FF,UU,NN=[],[],[],[]
            for i in range(n):
                d=r.normal(size=3);d/=np.linalg.norm(d);rr=R*(.55+.45*r.random()**.5)*(1+.10*math.sin(d[0]*5+seed)*math.cos(d[2]*4));pc=np.array([d[0]*rr,d[1]*rr,zc+d[2]*rr*.88*flat]);nn=d+r.normal(size=3)*.55;nn/=np.linalg.norm(nn);t_=np.cross(nn,r.normal(size=3));t_/=np.linalg.norm(t_);b_=np.cross(nn,t_);q=sz*(1+.47*r.random());i0=len(VV);VV+=[pc-t_*q-b_*q,pc+t_*q-b_*q,pc+t_*q+b_*q,pc-t_*q+b_*q];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)]
                sn=d*.85+np.array([0,0,.35]);NN+=[tuple(sn/np.linalg.norm(sn))]*4
            o=w.mesh(VV,FF,UU,LF,coll=c);o.data.normals_split_custom_set(NN)
        return f
    def hedge(s,pts,wd,h,LF,LS,seed=0,label='矮樹籬',dens=55,sz=.085):
        """修剪過的樹籬：深色的芯，外面貼一層葉子"""
        r=np.random.default_rng(seed);w=s.w
        for a,b in zip(pts,pts[1:]):
            a,b=V((*a,0)),V((*b,0));d=b-a;ln=d.length;d/=ln;n=V((-d.y,d.x,0));rot=math.degrees(math.atan2(d.y,d.x))
            with w.obj(label,rot):
                w.box(((a+b)/2)+Z3*h*.47,(ln+wd*.6,wd*.82,h*.94),LS,.5,rot,bev=.02);A=ln*(2*h+wd);VV,FF,UU,NN=[],[],[],[]
                for i in range(int(A*dens)):
                    u=r.random()*(ln+wd*.6)-wd*.3;q=r.random()*(2*h+wd)
                    if q<h:p,nn=n*wd*.44+Z3*q,n
                    elif q<h+wd:p,nn=n*(wd*.5-(q-h))*.9+Z3*h*.97,Z3
                    else:p,nn=-n*wd*.44+Z3*(2*h+wd-q),-n
                    p=a+d*u+p;m=(nn+V(r.normal(size=3)*.45)).normalized();t_=m.cross(V(r.normal(size=3))).normalized();b_=m.cross(t_);z=sz*(.8+.5*r.random());i0=len(VV);VV+=[p-t_*z-b_*z,p+t_*z-b_*z,p+t_*z+b_*z,p-t_*z+b_*z];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)];NN+=[tuple((nn*.8+Z3*.3).normalized())]*4
                o=w.mesh(VV,FF,UU,LF,name='curtain',col=False);o.data.normals_split_custom_set(NN);o['shell']=0;o['lw']=.5
    # ---------- 收尾 ----------
    def done(s,spawn,env,exp=0.):
        s.flush();w=s.w;bpy.context.view_layer.update()
        for o in s.skies:o['sky']=1;o.visible_shadow=o.visible_diffuse=o.visible_glossy=False   # 小場地沒有露天的廳時，窗外的天空也要留著
        def mid(o):
            c=[o.matrix_world@V(q) for q in o.bound_box];return (min(q.x for q in c)+max(q.x for q in c))/2,(min(q.y for q in c)+max(q.y for q in c))/2
        if SMALL:
            kp=[]
            for o in w.static:
                if s.hall(*mid(o),.32) in s.keep or o.get('pk') or o.get('sky'):kp.append(o)
                else:bpy.data.objects.remove(o)
            w.static=kp;ins=[]
            for q,o in w.inst:
                if s.hall(o.location.x,o.location.y,.1) in s.keep:ins.append((q,o))
                else:bpy.data.objects.remove(o)
            w.inst=ins;use={q for q,_ in ins};w.props={q:p for q,p in w.props.items() if q in use or q=='tool'}
            for o in list(w.S.collection.objects):
                if o.type=='LIGHT' and o.data.type!='SUN' and s.hall(o.location.x,o.location.y,.3) not in s.keep:bpy.data.objects.remove(o)
            B=[s.halls[i]['b'] for i in s.keep];w.X,w.Y=max(b[2] for b in B),max(b[3] for b in B)
        w.exp=exp;w.env=env;w.spawn=spawn;w.halls=[dict(n=h['n'],b=h['b']) for i,h in enumerate(s.halls) if s.on(i)];w.doors=[d for d in s.doors if s.on(d[0]) and s.on(d[1])];return w
def skytex(top='#3f78b8',mid='#8fb9dc',low='#dfe6e2',cloud='#ffffff',seed=3,amt=.5,z=1024,extra=None,gam=.8):
    """天空：上深下淺，加上一層一層的雲；左右接得起來"""
    y=np.linspace(1,0,z)[:,None];C=pt.C;a=np.clip(y/.8,0,1)**gam;c=(C(low)*(1-np.clip(a*2,0,1))[...,None]+C(mid)*np.clip(a*2,0,1)[...,None]);c=c*(1-np.clip(a*2-1,0,1))[...,None]+C(top)*np.clip(a*2-1,0,1)[...,None];c=np.repeat(c,z,1)
    f=pt.fbm(z,7,2,seed,1.,3.);g=pt.fbm(z,6,3,seed+7,1.,2.5);m=np.clip((f*.8+g*.5-.08+amt*.25)*3.2,0,1)*np.clip((y-.06)*5,0,1)*np.clip((.86-y)*4,0,1);sh=np.clip(.5+np.roll(f,-18,0)*1.6-f*1.6,0,1);cl=C(cloud)*(.80+.20*sh)[...,None];c=c*(1-m[...,None]*.92)+cl*m[...,None]*.92;im=pt.im8(c)
    a=np.asarray(im.convert('RGB'),np.float32);b=np.roll(a,z//2,1);x=np.minimum(np.arange(z),z-1-np.arange(z))/(z*.11);t=np.clip(x,0,1);t=(t*t*(3-2*t))[None,:,None]   # 左右接得起來
    im=Image.fromarray((a*t+b*(1-t)).astype(np.uint8))
    if extra:extra(im)
    return im
def curve(P,m=5):
    """把折線變成滑順的曲線"""
    P=[V(p) for p in P];R=[];q=lambda i:P[max(0,min(len(P)-1,i))]
    for i in range(len(P)-1):
        a,b,c,d=q(i-1),q(i),q(i+1),q(i+2)
        for j in range(m):t=j/m;R.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return R+[P[-1]]
def glow(s,L,x,y,z,r,pw,col=(1.,.78,.5),em=5.):
    s.w.lathe((x,y,z-r),[(0,0),(r*.5,r*.13),(r*.87,r*.5),(r,r),(r*.87,r*1.5),(r*.5,r*1.87),(0,2*r)],L,12,.4,emit=em,col=False)
    if pw:s.w.light('POINT',(x,y,z-r-.03),pw,col,.06)
def gilt(f,t=(.90,.865,.64),sat=1.0):
    """遊戲裡的純金屬在室內會發黑，改成鎏金漆：顏色深一點、飽和一點"""
    def go():
        g=f();c=np.asarray(g[0].convert('RGB'),np.float32)/255;l=c.mean(2,keepdims=True);return (Image.fromarray((np.clip((l+(c-l)*sat)*np.array(t),0,1)*255).astype(np.uint8)),)+tuple(g[1:])
    return go
def gilts(w):
    for k,f in(('gold',pt.goldplain),('orn',pt.ornament)):g=gilt(f)();w.layer(k,False,g[0],g[1] if len(g)>1 else None,.26,0.)

def face_out(w,halls,show=False):
    """從每個廳的空間裡往四面八方看，哪一塊幾乎都只看得到背面，就把它翻正（背面在遊戲裡會是黑的）"""
    from mathutils.bvhtree import BVHTree
    w.static[:]=[o for o in w.static if len(o.data.polygons)];bpy.context.view_layer.update();VS,F,O,nv=[],[],[],0
    for o in w.static:
        if o.get('sky'):continue
        me=o.data;co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);M=np.array(o.matrix_world);VS.append(co.reshape(-1,3)@M[:3,:3].T+M[:3,3])
        for p in me.polygons:F.append([nv+i for i in p.vertices]);O.append((o,p.index))
        nv+=len(me.vertices)
    # 相連的面算一塊
    isl={}
    for o in w.static:
        if o.get('sky') or o.name.startswith('curtain'):continue
        me=o.data;pa=list(range(len(me.vertices)))
        def f(i):
            while pa[i]!=i:pa[i]=pa[pa[i]];i=pa[i]
            return i
        for p in me.polygons:
            v=p.vertices;r_=f(v[0])
            for i in v[1:]:pa[f(i)]=r_
        isl[o.name]=[f(p.vertices[0]) for p in me.polygons]
    b=BVHTree.FromPolygons(np.concatenate(VS).tolist(),F);r=np.random.default_rng(1);C={};T=0
    for h in halls:
        x0,y0,x1,y1=h['b']
        for _ in range(int((x1-x0)*(y1-y0)*5)):
            P=V((r.uniform(x0+.15,x1-.15),r.uniform(y0+.15,y1-.15),r.choice([.25,.5,.9,1.6,2.6,4.])));L=[]
            for d in r.normal(size=(60,3)):
                d=V(d).normalized();q=b.ray_cast(P,d)
                if q[0] is not None:L.append((q[1].dot(d)>1e-3,q))
            if sum(x[0] for x in L)>len(L)*.35:continue
            T+=len(L)
            for bk,q in L:
                o,i=O[q[2]]
                if o.name in isl:c=C.setdefault((o.name,isl[o.name][i]),[0,0,q[0]]);c[bk]+=1
    bad={}
    for (n,i),(a,c,_) in C.items():
        if c>a*2 and (c>=2 or a==0):bad.setdefault(n,set()).add(i)
    k=0
    for o in w.static:
        if o.name in bad:
            ids=[j for j,i in enumerate(isl[o.name]) if i in bad[o.name]];k+=len(ids)
            if len(ids)==len(o.data.polygons):o.data.flip_normals()
            else:
                import bmesh
                bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();bmesh.ops.reverse_faces(bm,faces=[bm.faces[j] for j in ids]);bm.to_mesh(o.data);bm.free()
    # 薄薄一片、兩邊都看得到的（布篷、床簾、矮牆後面露出來的牆）：背後補一片
    two={}
    for (n,i),(a_,c,_) in C.items():
        if i not in bad.get(n,()) and c>=9 and c>a_*.15:two.setdefault(n,set()).add(i)
    m=0
    for o in list(w.static):
        if o.name not in two or 'LMU' in o.data.uv_layers or o.get('smart') or o.get('dup'):continue
        import bmesh
        keep={j for j,i in enumerate(isl[o.name]) if i in two[o.name]};q=o.copy();q.data=o.data.copy();S_=o.users_collection[0];S_.objects.link(q)
        bm=bmesh.new();bm.from_mesh(q.data);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[f_ for f_ in bm.faces if f_.index not in keep],context='FACES');bm.normal_update()
        for v in bm.verts:v.co-=v.normal*.012
        bmesh.ops.reverse_faces(bm,faces=bm.faces[:]);bm.to_mesh(q.data);bm.free();q['dup']=1;o['dup']=1;q.name=o.name.split('.')[0]+'_bk';w.static.append(q);w.nocol.add(q.name) if isinstance(w.nocol,set) else w.nocol.append(q.name);m+=len(q.data.polygons)
    print('補背面',m)
    print('翻正',k,'面，在',len(bad),'個物件；射線',T,'背面',sum(c[1] for c in C.values()))
    return C

def main(build,VW,name,res=(960,600),spp=40):
    """預覽：python m8.py 0123"""
    w=build();US={m['L'] for o in w.static for m in o.data.materials}|{m['L'] for p in w.props.values() for m in p['me'].materials};LU=[L for L in w.lay.values() if L.id in US];print('層',len(LU),'大',sum(L.big for L in LU),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons),'道具',len(w.inst),'場地',w.X,w.Y,w.Z);D={}
    for o in w.static:n=o.data.name.split('.')[0]+'/'+(w.objs[o['g']-1]['name'] if o['g'] else '-');D[n]=D.get(n,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print(sorted(D.items(),key=lambda x:-x[1])[:24])
    for i in (sys.argv[1] if len(sys.argv)>1 else '0123'):j='0123456789abcdef'.index(i);w.preview(ROOT+f'/{name}_{i}.jpg',*VW[j],fov=88,spp=spp,res=res,exp=w.exp)
