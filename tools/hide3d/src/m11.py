# 地圖 11：伊斯坦堡地下水宮殿——水中石柱廳、美杜莎石像廳、馬賽克工坊、陶罐庫房、石階入口。照實景的格局與燈光自己建的
from kx import *
import kit2, pat11 as pe, pat10 as pp
HALLS=[dict(n='水中石柱廳',b=[0,0,20,14]),dict(n='美杜莎石像廳',b=[20.5,0,27,13]),dict(n='馬賽克工坊',b=[0,14.5,9.5,21.5]),dict(n='陶罐庫房',b=[10,14.5,20,21.5]),dict(n='石階入口',b=[20.5,13.5,27,21.5])]
DOORS=[[0,1,20.,4.4,20.5,6.1,2.5],[0,2,4.15,14.,5.85,14.5,2.5],[0,3,14.15,14.,15.85,14.5,2.5],[1,4,23.,13.,24.6,13.5,2.4],[2,3,9.5,17.2,10.,18.8,2.4],[3,4,20.,17.2,20.5,18.8,2.4]]
def build():
    Q=Site('m11',HALLS,DOORS,[0],5.6,11);w,k=Q.w,Q.k;w.ml=1;K=kit2.lib(w);K.k.caps=1;Q.k=k=K.k;P=w.put;q4,flat,ceil,add,pw=Q.q4,Q.flat,Q.ceil,Q.add,Q.pwall;p=w.prop;M=k.made;w.glow={'lantern':1.}
    G=lambda key,fn,big=True,r=.7,m=0.:(lambda g:w.layer(key,big,g[0],g[1] if len(g)>1 else None,r,m))(gen('is_'+key,fn))
    st=lambda key,c,s,r=.6,k_=.12,m=0.:w.layer(key,False,*pt.stone(c,s,z=512,k=k_),r=r,m=m)
    GM=G('goldmos',pe.goldmos,r=.35);RV=G('revet',pe.revet,r=.3);TR=G('tear',pe.tear,False,.6);OP=G('opus',pe.opus,r=.25);PN=G('panels',pe.panels,r=.4);BD=G('band',pe.band,False,.4);PT=w.layer('pots',True,gen('po_pots',lambda:(pp.pots(),))[0],r=.5)
    BR=w.tex('medieval_red_brick',tint=(1.12,.92,.82));BW=w.tex('byzantine_stone_wall',tint=(1.1,1.0,.9));SP=w.tex('stone_pathway',tint=(1.05,1.,.92));FL=w.tex('rock_tile_floor',tint=(1.1,1.02,.92))
    ST=st('cstone','#a59c88',301,.7,.25);SW=st('wetstone','#6f7466',302,.35,.3);IV=st('sttrim','#cfc4ac',303,.6,.18);BZ=st('bronze','#8a6c38',205,.30,.3,0.);DK=K.DK;WM,PM=K.WM,K.PM;TW=w.tex('kitchen_wood',tint=(1.2,.95,.72),big=False);TC=st('terra','#b5673c',207,.8,.2);SK=st('sack','#cdb88c',208,.95,.2);LI=st('linen','#e3d8bf',209,.95,.08);RP=st('rope','#b99c68',304,.95,.35)
    f0=pt.fbm(512,5,5,6,1.,2.);WA=w.layer('water',False,pt.im8(pt.C('#3a7c78')*(1+.30*f0)[...,None]),pt.nor(f0*1.1,2.5),r=.04);LO=w.layer('lampo',False,(1.,.58,.22),r=.6);LT=w.layer('lampt',False,(.45,1.,.90),r=.6);FI=w.layer('fire',False,(1.,.60,.22),r=.6)
    TE=[w.layer('gl_'+n,False,c,r=.12) for n,c in(('b',(.10,.20,.55)),('g',(.10,.42,.24)),('r',(.60,.12,.10)),('y',(.90,.66,.16)),('w',(.92,.89,.80)),('t',(.12,.52,.56)))]
    V3=lambda q,z=0:V((q[0],q[1],z));NS=((0,1),(-1,0),(0,-1),(1,0));OG=(1.,.42,.15);TL=(.25,1.,.82);WMR=(1.,.76,.48)
    FLM=tmpl([(0,0),(.013,.014),(.008,.036),(0,.058)],6)
    def groin(x0,y0,x1,y1,z0,rise,L,sc=1.3,lw=.6,uv=None):
        """十字拱頂：四片，每片是一段筒拱"""
        cx,cy,a,b=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2;f=lambda t:rise*math.sqrt(max(0,1-t*t));T=[math.sin(math.pi/2*(i/7-1)) for i in range(15)];Rr=(0,.3,.6,.85,1.)
        for ax,sg in((0,1),(0,-1),(1,1),(1,-1)):
            P_=[];U=[]
            for r in Rr:
                row,ur=[],[]
                for t in T:
                    v=r*t;z=z0+f(v);q=(cx+sg*a*r,cy+b*v) if ax==0 else (cx+a*v,cy+sg*b*r);row.append(V((*q,z)));R_=b if ax==0 else a;l=math.asin(max(-1,min(1,v)))*(R_+rise)/2;ur.append((l/sc,(sg*(a if ax==0 else b)*r)/sc) if uv is None else ((q[0]-x0)/(x1-x0)*uv,(q[1]-y0)/(y1-y0)*uv))
                P_.append(row);U.append(ur)
            o=k.grid(P_,U,L,lambda q:V((cx-q.x,cy-q.y,z0-.4-q.z)),True);o['lw']=lw
    def rib(p0,p1,z0,rise,L,wd=.46,th=.16,sc=1.):
        """拱肋：兩柱之間的磚拱"""
        a,b=V3(p0),V3(p1);d=b-a;ln=d.length;d/=ln;n=Z3.cross(d);S=[math.pi*i/14 for i in range(15)];c=(a+b)/2;o=lambda q,h:[c-d*(ln/2-h)*math.cos(t)+Z3*(z0+(rise-h)*math.sin(t))+n*q for t in S];l=[t*(ln/2+rise)/2/sc for t in S];face=lambda q:c+Z3*(z0-.3)-q
        A=o(-wd/2,th),o(wd/2,th);g=k.grid([A[0],A[1]],[[(0,x) for x in l],[(wd/sc,x) for x in l]],L,face);g['lw']=.6
        for s,r in((-1,A[0]),(1,A[1])):g=k.grid([r,o(s*wd/2,-.02)],[[(0,x) for x in l],[(th/sc,x) for x in l]],L,lambda q,s=s:n*s,False);g['lw']=.6
    def capital(x,y,z,r,L,rows=2,simple=False):
        """刻葉柱頭"""
        k.lathe((x,y,z),[(r*.92,0),(r*1.08,.02),(r*1.08,.05),(r*.95,.07),(r*1.0,.25),(r*1.3,.42),(r*1.45,.46)],L,16,.6);w.box((x,y,z+.50),(r*3.1,r*3.1,.09),L,.8,bev=.02);w.box((x,y,z+.60),(r*2.7,r*2.7,.14),L,.8,bev=.03)
        if simple:return
        for row in range(rows):
            n=8;h=.20+.02*row;zb=z+.07+.16*row
            for i in range(n):
                a=(i+.5*row)*math.tau/n;c,s=math.cos(a),math.sin(a);u=V((-s,c,0));P_=[]
                for t,rr,wd in((0,1.02,.075),(.45,1.07,.095),(.8,1.20+.10*row,.080),(1.,1.42+.12*row,.045),(.90,1.52+.12*row,.02)):b=V((x+c*r*rr,y+s*r*rr,zb+h*t));P_.append([b-u*wd-V((c,s,0))*.018,b+V((c,s,0))*.014,b+u*wd-V((c,s,0))*.018])
                k.grid(P_,[[(j*.1,i_*.1) for j in range(3)] for i_ in range(5)],L,lambda q,c=c,s=s:V((c,s,.1)),True,col=False)
    def col(x,y,zt,r=.25,kind=0,z0=0.,label='大理石石柱'):
        with w.obj(label,0):
            if z0==0:w.box((x,y,.14),(.86,.86,.28),SW,.8,bev=.03);k.lathe((x,y,.28),[(r*1.5,0),(r*1.55,.05),(r*1.35,.09),(r*1.4,.13),(r*1.05,.18)],SW,18,.6)
            zb=z0+.46 if z0==0 else z0;ze=zt-.67;N=18;o=k.grid([[V((x+rr*math.cos(a),y+rr*math.sin(a),z)) for a in[i*math.tau/N for i in range(N+1)]] for z,rr in((zb,r),((zb+ze)/2,r*.985),(ze,r*.90))],[[(i/N*(1.5 if kind==1 else 1.6),z/(1.1 if kind==1 else .9)) for i in range(N+1)] for z in(zb,(zb+ze)/2,ze)],TR if kind==1 else ST,lambda q:V((q.x-x,q.y-y,0)));o['lw']=.7
            if kind!=1:k.lathe((x,y,zb+(ze-zb)*.45),[(r*1.0,0),(r*1.04,.01),(r*1.04,.05),(r*1.0,.06)],BZ,18,.5)
            capital(x,y,ze,r*.95,ST,simple=kind==2)
    def bowl(x,y,z,c=(LO,OG),pw=14,label='水邊的燈'):
        with w.obj(label,0):w.lathe((x,y,z),[(0,0),(.055,0),(.075,.03),(.07,.05),(.055,.05)],BZ,12,.3,col=False);w.lathe((x,y,z+.035),[(0,.02),(.035,.015),(.056,0)][::-1],c[0],12,.3,emit=5.,col=False)
        w.light('POINT',(x,y,z+.16),pw*1.9,c[1],.08)
    def lantern(x,y,z,zt,pw=26,col_=WMR,s=1.):
        with w.obj('吊掛提燈',0):
            Q.tube([(x,y,z+.34*s),(x,y,zt)],.008,BZ,4);w.lathe((x,y,z),[(0,-.03),(.05,-.02),(.10,0),(.10,.02),(.02,.03)],BZ,8,.3,col=False);w.lathe((x,y,z+.02),[(.065,0),(.085,.10),(.065,.20)],LO,8,.3,emit=3.,col=False);w.lathe((x,y,z+.22),[(.11,0),(.09,.03),(.05,.07),(.02,.11),(0,.13)],BZ,8,.3,col=False)
            for i in range(4):a=i*1.571+.785;Q.tube(curve([(x+.075*math.cos(a),y+.075*math.sin(a),z+.02),(x+.10*math.cos(a),y+.10*math.sin(a),z+.12),(x+.075*math.cos(a),y+.075*math.sin(a),z+.22)],2),.007,BZ,4)
        w.light('POINT',(x,y,z+.12),pw*1.7,col_,.12)
    # ================= 水中石柱廳 =================
    XS=[20/6*i for i in range(7)];YS=[3.5*i for i in range(5)];zs,rs=3.15,1.55;b=HALLS[0]['b'];flat(b,0,WA,3.)
    def hallv(XS,YS,cols=True,kinds=None,skip=()):
        for i in range(len(XS)-1):
            for j in range(len(YS)-1):groin(XS[i],YS[j],XS[i+1],YS[j+1],zs,rs,BR)
        for i,x in enumerate(XS):
            for j in range(len(YS)-1):rib((x,YS[j]),(x,YS[j+1]),zs,rs,BR)
        for j,y in enumerate(YS):
            for i in range(len(XS)-1):rib((XS[i],y),(XS[i+1],y),zs,rs,BR)
    hallv(XS,YS)
    def walls(i,z1,XS,YS,L=BR,sc=1.6,zl=3.15):
        for (a_,b_,ho),n in zip(Q.sides(i),NS):
            k.wall(a_,b_,0,.55,SW,1.,ho);k.wall(a_,b_,.55,z1,L,sc,ho);k.run(a_,b_,.52,[(0,0),(.05,.01),(.05,.06),(0,.08)],SW,.8,0,ho)
            d=(V3(b_)-V3(a_));ln=d.length;d/=ln;rot=math.degrees(math.atan2(n[1],n[0]))+90
            for q in (XS if n[1] else YS):
                u=abs(q-(a_[0] if n[1] else a_[1]))
                if any(h[0]-.3<u<h[1]+.3 for h in ho):continue
                c=V3(a_)+d*u+V((*n,0))*.10
                with w.obj('磚柱',rot):w.box(c+Z3*(zl/2-.1),(.62,.24,zl-.2) if n[1] else (.24,.62,zl-.2),L,1.4,bev=.015);w.box(c+Z3*(zl-.11),(.74,.32,.22) if n[1] else (.32,.74,.22),IV,.8,bev=.03)
    walls(0,4.75,XS,YS)
    for i,x in enumerate(XS[1:-1]):
        for j,y in enumerate(YS[1:-1]):
            col(x,y,zs,.25,1 if (i,j)==(2,1) else 2 if (i+j*2)%4==1 else 0);s1=1 if (i+j)%2 else -1;bowl(x+.62*s1,y-.52,.0,(LO,OG),24);bowl(x-.62*s1,y+.52,0.,(LO,OG) if (i+j)%2 else (LT,TL),20 if (i+j)%2 else 11)
    # 石板步道
    def path(x0,y0,x1,y1):
        with w.obj('石板步道',0 if x1-x0>y1-y0 else 90):
            flat((x0,y0,x1,y1),.09,SP,1.8)
            for a,b_,n in(((x0,y0),(x1,y0),(0,-1)),((x1,y0),(x1,y1),(1,0)),((x1,y1),(x0,y1),(0,1)),((x0,y1),(x0,y0),(-1,0))):q4(V3(a),V3(b_),V3(b_,.09),V3(a,.09),SW,(*n,0),.8)
    path(.0,4.5,20,6.0);path(4.25,6.0,5.75,14.);path(14.25,6.0,15.75,14.)
    for i in range(11):
        x=1.+i*1.8
        for y in(4.44,6.06):
            if not(y>6 and (4.1<x<5.9 or 14.1<x<15.9)):add('步道燈',tmpl_l,LT,x,y,.02) if 0 else None
    for x,y in((.9,4.62),(7.4,4.62),(12.6,4.62),(19.1,4.62),(9.2,5.88),(17.6,5.88)):
        with w.obj('步道矮欄',0):w.lathe((x,y,.10),[(.05,0),(.05,.03),(.022,.05),(.020,.55),(.035,.58),(.035,.62),(0,.65)],BZ,10,.3)
    def rail(x0,x1,y):
        n=round((x1-x0)/1.5)
        for i in range(n+1):
            x=x0+(x1-x0)*i/n
            with w.obj('青銅欄杆',0):w.lathe((x,y,.10),[(.05,0),(.05,.03),(.022,.05),(.020,.58),(.035,.61),(.035,.65),(0,.68)],BZ,10,.3)
        with w.obj('青銅欄杆',0):
            for z in(.42,.70):Q.tube([(x0,y,z),(x1,y,z)],.014,BZ,6)
    rail(6.2,13.8,5.93);rail(1.0,3.8,5.93)
    # 小船
    def boat(x,y,rot,s=1.,z=0.,label='小木船'):
        a=math.radians(rot);ca,sa=math.cos(a),math.sin(a);f=lambda u,v,h:V((x+(ca*u-sa*v)*s,y+(sa*u+ca*v)*s,z+h*s));N=12
        with w.obj(label,rot):
            for sg,off in((1,0),(-1,.035)):
                P_=[]
                for i in range(N+1):
                    t=i/N*2-1;wd=(.50-off)*(1-abs(t)**2.6);h=.42+.20*t*t;kz=.03+off+.16*abs(t)**3;P_.append([f(1.35*t,wd*math.sin(q)*(1 if abs(q)<1.58 else 1),kz+(h-kz)*(1-math.cos(q))**1.0) for q in[(j/4-1)*math.pi/2 for j in range(9)]])
                k.grid(P_,[[(j*.18,i*.25) for j in range(9)] for i in range(N+1)],TW,lambda q,sg=sg:(q-f(0,0,.75))*sg,True)
            for sg in(-1,1):Q.tube([f(1.35*t,sg*.50*(1-abs(t)**2.6),.42+.20*t*t) for t in[i/6-1 for i in range(13)]],.028*s,TW,6)
            for u in(-.55,.1,.7):c=f(u,0,.33);w.box(c,(.20*s,.80*s,.035*s),TW,.7,rot,bev=.008)
            for sg in(-1,1):Q.tube([f(-.1,sg*.15,.44),f(.5,sg*.62,.50),f(1.15,sg*1.05,.10)],.016*s,TW,6);c=f(1.22,sg*1.10,.07);w.box(c,(.30*s,.10*s,.025*s),TW,.5,rot+38*sg,bev=.006)
    boat(8.4,8.75,14);boat(1.75,11.6,70)
    lantern(8.4+1.2,8.75+.3,.72,.95,10) if 0 else None
    for i in range(1,6,2):lantern(XS[i]+1.667,5.25,2.75,4.6,34)
    lantern(5.0,10.5,2.75,4.6,30);lantern(15.,10.5,2.75,4.6,30)
    for x,y,L_ in((1.6,1.7,TL),(8.3,1.7,TL),(18.3,12.3,TL),(11.7,12.3,TL),(18.3,1.7,TL)):bowl(x,y,0,(LT,TL),16)
    for x in(1.67,5.,8.33,11.67,15,18.33):w.light('AREA',(x,7.,3.1),34,(1.,.46,.20),2.2,(180,0,0),9.)
    def capd(x,y,rot,tilt=0):pass
    # ================= 美杜莎石像廳 =================
    b=HALLS[1]['b'];X1=[20.5,23.75,27];Y1=[3.25*i for i in range(5)];flat(b,0,WA,3.);hallv(X1,Y1);walls(1,4.75,X1,Y1)
    me0,dm=w.asset('marble_bust_01',None,16000,tint=(.80,.92,.80))
    def medusa(x,y,ry,rot,s,top):
        """巨石頭像：石膏像的臉，外面一圈蛇髮、下巴和後面的方石塊融成一整塊，把脖子的開口封住"""
        me=me0.copy();fa=me;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,.283),plane_no=(0,-.30,1),clear_inner=True);bm.to_mesh(fa);bm.free();me=bpy.data.meshes.new('hairblock');bm=bmesh.new()
        r=np.random.default_rng(7);b0=bmesh.new();bmesh.ops.create_icosphere(b0,subdivisions=2,radius=1);IVs=np.array([v.co for v in b0.verts]);IFs=np.array([[v.index for v in f.verts] for f in b0.faces]);b0.free();BV=[];H_=V((0,.012,.42));FR=V((0,-1,-.42)).normalized();E_=V((.080,.098,.094));nh=0;BV.append(IVs*np.array([.058,.070,.030])+np.array([0,.006,.280]))
        bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation((0,.085,.405))@Matrix.Diagonal((.214,.150,.246,1)))
        for i in range(300):
            d=V(r.normal(size=3)).normalized()
            if d.dot(FR)>.36 or d.dot(FR)<-.30:continue
            t=d.cross(V(r.normal(size=3))).normalized();pts=[];ph=r.random()*6
            for j in range(9):
                b_=d.cross(t).normalized();q_=(d+b_*(.16*math.sin(j*1.25+ph))).normalized();h=1.17+.06*(j%2)+(.10 if j>7 else 0);pts.append(H_+V((q_.x*E_.x,q_.y*E_.y,q_.z*E_.z))*h);d2=(d+t*.17).normalized();t=(t-d2*t.dot(d2)).normalized();d=d2
                if d.dot(FR)>.50:break
            if len(pts)<5:continue
            c=curve(pts,4);n=len(c)
            for a,q_ in enumerate(c):BV.append(IVs*(.0112*(1-.6*a/n)+(.003 if a<3 else 0))+np.array(q_))
            nh+=1
            if nh>95:break
        tm=bpy.data.meshes.new('hair');tm.from_pydata(np.concatenate(BV).tolist(),[],np.concatenate([IFs+a*len(IVs) for a in range(len(BV))]).tolist());bm.from_mesh(tm);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('medusa',me);w.S.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
        for t,k_ in(('REMESH',dict(mode='VOXEL',voxel_size=.0022)),('SMOOTH',dict(factor=.5,iterations=1))):
            m_=o.modifiers.new('m',t);[setattr(m_,a,b) for a,b in k_.items()];bpy.ops.object.modifier_apply(modifier='m')
        k.dec(o,5000);me=o.data;w.S.collection.objects.unlink(o);w.C.objects.link(o);me.materials.clear();me.materials.append(w.mat(SWG))
        co=np.array([v.co for v in me.vertices]+[v.co for v in fa.vertices]);cc=(co.min(0)+co.max(0))/2;M_=Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Rotation(math.radians(ry),4,'Y')@Matrix.Scale(s,4)@Matrix.Translation(-V(cc));q=[(M_@V(c)).z for c in co];M_=Matrix.Translation((x,y,-min(q)-.06))@M_;me.transform(M_);k.boxuv(o,.9);me.shade_smooth();o['shell']=1;o['smart']=1;top=max(q)-min(q)-.06+.19
        with w.obj('美杜莎巨石像',rot):
            w.reg(o);fa.transform(M_);f_=bpy.data.objects.new('medface',fa);w.C.objects.link(f_);f_['shell']=0;f_['lw']=2.;w.reg(f_)
        with w.obj('石座',0):w.box((x,y,top-.10),(1.0,1.0,.24),SW,.8,bev=.04)
        col(x,y,zs,.25,0,top+.02)
    SWG=st('medst','#a9ad98',305,.55,.14)
    medusa(23.75,3.25,90,-62,4.9,1.12);medusa(23.75,9.75,180,-85,4.6,1.30);col(23.75,6.5,zs,.25,1)
    for x,y,c_,pw_ in((22.7,2.0,(LT,TL),34),(24.9,1.9,(LO,OG),26),(22.5,4.4,(LO,OG),22),(25.0,4.5,(LT,TL),20),(22.6,8.6,(LT,TL),32),(24.9,8.7,(LO,OG),26),(22.7,11.1,(LO,OG),24),(25.0,11.0,(LT,TL),18),(24.5,6.0,(LO,OG),22),(23.0,7.0,(LO,OG),20)):bowl(x,y,0,c_,pw_)
    path(20.5,4.45,22.0,6.05);path(21.0,6.05,22.0,11.7);path(21.0,11.7,24.75,13.0)
    for x,y in((22.1,1.65),(25.4,6.5),(25.4,11.3)):lantern(x,y,2.8,4.6,28)
    w.light('AREA',(23.75,6.5,3.1),60,(1.,.5,.22),2.5,(180,0,0),10.)
    # ================= 馬賽克工坊 =================
    b=HALLS[2]['b'];x0,y0,x1,y1=b;flat(b,0,OP,2.35,1.);zt=3.45;cy=(y0+y1)/2
    for (a_,b_,ho),n in zip(Q.sides(2),NS):
        pw(a_,b_,0,2.4,RV,2.4,2.4,ho);k.run(a_,b_,2.38,[(0,0),(.04,.0),(.04,.30),(0,.30)],BD,.62,0);k.run(a_,b_,2.66,[(0,0),(.05,0),(.12,.07),(.12,.11),(0,.12)],IV,.7);k.wall(a_,b_,2.7,zt,IV,1.2);k.run(a_,b_,0,[(0,0),(.05,0),(.05,.14),(0,.16)],IV,.8,0,ho)
    k.vault('x',x0,x1,cy,(y1-y0)/2,zt,1.75,GM,24,2.3,lw=.7)
    for x,n in((x0,(1,0,0)),(x1,(-1,0,0))):k.lun('x',x,cy,(y1-y0)/2,zt,1.75,GM,n,2.3)
    k.run((x0,y0),(x1,y0),zt-.06,[(0,0),(.07,0),(.07,.12),(0,.12)],BD,.62);k.run((x1,y1),(x0,y1),zt-.06,[(0,0),(.07,0),(.07,.12),(0,.12)],BD,.62)
    def cellq(i):return [[(.02+.5*(i%2),.02+.5*(1-i//2)),(.48+.5*(i%2),.02+.5*(1-i//2))],[(.02+.5*(i%2),.48+.5*(1-i//2)),(.48+.5*(i%2),.48+.5*(1-i//2))]]
    for i,x in enumerate((1.3,3.5,7.0,8.7) if 0 else (1.35,3.55,5.9,8.15)):
        with w.obj('馬賽克掛畫',0):
            z=1.5;h=.62;q4((x+h,21.44,z-h),(x-h,21.44,z-h),(x-h,21.44,z+h),(x+h,21.44,z+h),PN,(0,-1,0),uv=[c[::-1] for c in cellq(i)])
            for u,v,a,c in((0,h+.05,2*h+.2,.1),(0,-h-.05,2*h+.2,.1),(h+.05,0,.1,2*h),(-h-.05,0,.1,2*h)):w.box((x+u,21.45,z+v),(a,.09,c),TW,.8,bev=.012)
    def bench(x,y,ln,wd,rot,work=None,sd=0):
        a=math.radians(rot);ca,sa=math.cos(a),math.sin(a);f=lambda u,v,z:(x+ca*u-sa*v,y+sa*u+ca*v,z);r=np.random.default_rng(sd)
        with w.obj('工作桌',rot):
            w.box(f(0,0,.76),(ln,wd,.07),TW,.9,rot,bev=.012);w.box(f(0,0,.22),(ln-.2,wd-.2,.04),TW,.9,rot,bev=.01)
            for u in(-1,1):
                for v in(-1,1):w.box(f(u*(ln/2-.09),v*(wd/2-.09),.37),(.09,.09,.74),TW,.7,rot,bev=.01)
        if work is not None:
            with w.obj('還沒拼完的馬賽克',rot):
                h=wd*.36;c=[V(f(-h,-h,.815)),V(f(h,-h,.815)),V(f(h,h,.815)),V(f(-h,h,.815))];q4(*c,PN,(0,0,1),uv=cellq(work),col=False);[w.box(f(u*(h+.03),v*(h+.03),.81),(.05,2*h+.1,.05) if u else (2*h+.1,.05,.05),TW,.6,rot,bev=.006,col=False) for u,v in((1,0),(-1,0),(0,1),(0,-1))]
        for i in range(6):
            u=(-1 if i%2 else 1)*(ln/2-.20-.0*(i//2));v=(i//2-1)*wd*.28;c=f(u,v,.795);tray(*c,TE[i%6],rot,.75)
    TRY=tmpl([(0,0),(.10,0),(.125,.045),(.13,.05),(.115,.05),(.095,.02)],14);CUB=tbox(.020,.020,.016)
    def tray(x,y,z,L,rot=0,s=1.,n=26):
        add('陶盤',TRY,TC,x,y,z,rot,s);r=np.random.default_rng(int(x*97+y*31))
        with w.obj('彩色玻璃石子',0):w.lathe((x,y,z+.022*s),[(.105*s,0),(.06*s,.016*s),(0,.022*s)],L,10,.3,col=False)
        for i in range(n):a=r.random()*6.28;q=.088*s*math.sqrt(r.random());add('彩色玻璃石子',CUB,L,x+q*math.cos(a),y+q*math.sin(a),z+.040*s-q*.1,r.random()*90,1.15,None,r.random()*30)
    bench(2.6,18.0,2.2,1.0,0,0,1);bench(6.6,19.6,2.2,1.0,0,3,2);bench(7.6,15.75,2.0,.8,0,1,3)
    # 石子架
    with w.obj('石子架',90):
        for z in(.15,.6,1.05,1.5):w.box((.20,19.6,z),(.36,2.6,.04),TW,.9,bev=.008)
        for y in(18.3,19.6,20.9):w.box((.20,y,.85),(.36,.06,1.7),TW,.9,bev=.008)
    for j,z in enumerate((.17,.62,1.07,1.52)):
        for i in range(8):tray(.20,18.48+i*.315,z,TE[(i+j*2)%6],0,.85,8)
    # 鷹架
    with w.obj('木鷹架',0):
        for x in(3.6,5.9):
            for y in(15.0,16.1):Q.tube([(x,y,0),(x,y,2.9)],.040,TW,8,col=True)
        for z in(1.55,2.55):[k.beam((3.4,y,z),(6.1,y,z),.06,TW) for y in(15.0,16.1)];w.box((4.75,15.55,z+.06),(2.7,1.2,.05),TW,1.,bev=.008)
        k.beam((3.6,15.0,.2),(3.6,16.1,1.5),.05,TW,col=False);k.beam((5.9,15.0,1.5),(5.9,16.1,.2),.05,TW,col=False)
    if Q.on(2):P('wooden_ladder',6.35,16.4,20,rx=-10) if 0 else None
    for x,y in((2.4,16.4),(2.6,19.8),(6.8,17.9)):lantern(x,y,2.75,4.9,48)
    with w.obj('窗格天光',0):
        for x in(3.2,6.4):q4((x-.5,cy-.35,5.17),(x+.5,cy-.35,5.17),(x+.5,cy+.35,5.17),(x-.5,cy+.35,5.17),LT,(0,0,-1),emit=2.2) if 0 else None
    w.light('AREA',(4.75,18,3.6),120,(1.,.86,.66),5.,(0,0,0),3.5);w.light('AREA',(4.75,18,2.9),55,(1.,.82,.55),5.,(180,0,0),3.)
    # ================= 陶罐庫房 =================
    b=HALLS[3]['b'];x0,y0,x1,y1=b;flat(b,0,FL,2.2);X3=[10,15,20];Y3=[14.5,18.,21.5];zs3,rs3=2.95,1.5
    for i in range(2):
        for j in range(2):groin(X3[i],Y3[j],X3[i+1],Y3[j+1],zs3,rs3,BR)
    for x in X3:
        for j in range(2):rib((x,Y3[j]),(x,Y3[j+1]),zs3,rs3,BR)
    for y in Y3:
        for i in range(2):rib((X3[i],y),(X3[i+1],y),zs3,rs3,BR)
    walls(3,4.5,X3,Y3,BW,2.,zs3);col(15,18.,zs3,.27,2)
    AMP=pp_AMP=[(0,0),(.022,.0),(.026,.03),(.055,.10),(.115,.26),(.135,.40),(.130,.50),(.085,.58),(.042,.62),(.036,.74),(.058,.76),(.058,.79),(.03,.79)];DOL=[(0,0),(.16,0),(.30,.18),(.36,.40),(.33,.62),(.22,.74),(.20,.78),(.25,.80),(.25,.84),(.18,.84),(.17,.70)];JUG=[(0,0),(.07,0),(.10,.06),(.115,.13),(.09,.21),(.045,.26),(.04,.32),(.065,.35),(.03,.34)]
    TA,TJ=tmpl(AMP,12),tmpl(JUG,12);r=np.random.default_rng(7)
    def rack(xa,xb,y,sg):
        with w.obj('雙耳瓶木架',0 if sg<0 else 180):
            for z in(.36,1.30):
                for v in(.12,.44):w.box(((xa+xb)/2,y+sg*v,z),(xb-xa,.06,.08),TW,.9,bev=.008)
            w.box(((xa+xb)/2,y+sg*.28,.96),(xb-xa,.50,.05),TW,.9,bev=.008)
            for x in(xa,(xa+xb)/2,xb):[w.box((x,y+sg*v,.70),(.08,.08,1.4),TW,.8,bev=.01) for v in(.06,.50)]
        n=int((xb-xa-.2)/.31)
        for j,z in enumerate((.02,.99)):
            for i in range(n):add('雙耳瓶',TA,PT,xa+.25+i*.31,y+sg*.28,z,r.random()*360,.98,int((0,4,6,12,8,5,10)[r.integers(7)]))
    rack(10.6,13.9,21.40,-1);rack(16.1,19.4,21.40,-1);rack(16.6,19.3,14.6,1)
    for x,y,s in((10.55,15.1,1.15),(11.35,15.05,1.),(12.2,15.1,1.1),(10.5,15.95,1.),(13.05,15.0,.95),(19.4,16.1,1.1),(19.5,19.7,1.),(14.2,18.1,1.05),(15.8,17.9,1.1)):
        with w.obj('大陶缸',0):k.lathe((x,y,0),[(a*s,z*s) for a,z in DOL],TC,22,.7)
    if Q.on(3):
        for a_ in(('wine_barrel_01',16.9,19.6,20,0,1.),('wine_barrel_01',17.8,19.4,80,0,1.),('wooden_crate_01',11.4,19.4,10,0,1.),('wooden_crate_02',12.4,19.6,-15,0,1.),('treasure_chest',18.6,17.0-.6,-60,0,1.)):P(*a_[:5],s=a_[5],tri=2600)
    with w.obj('一捲粗繩',0):
        for z,rr in((.03,.24),(.09,.23),(.15,.24),(.05,.15)):Q.tube([(13.3+rr*math.cos(a),19.3+rr*math.sin(a),z) for a in[i*math.tau/20 for i in range(21)]],.032,RP,7)
    for x,y in((12.5,16.4),(17.5,16.9),(12.5,20.0),(17.5,20.2)):lantern(x,y,2.6,4.35,80)
    w.light('AREA',(15,18,2.8),150,(1.,.76,.50),7.,(180,0,0),5.)
    # ================= 石階入口 =================
    b=HALLS[4]['b'];x0,y0,x1,y1=b;flat(b,0,FL,2.2);zt=5.3
    for (a_,b_,ho),n in zip(Q.sides(4),NS):k.wall(a_,b_,0,zt,BW,2.2,ho);k.run(a_,b_,0,[(0,0),(.05,0),(.05,.20),(0,.22)],SW,.8,0,ho);k.run(a_,b_,3.3,[(0,0),(.06,0),(.12,.08),(.12,.14),(0,.15)],IV,.8)
    ceil(b,zt,BR,1.4)
    for i in range(5):y=14.3+i*1.6;rib((x0,y),(x1-1.6 if 0 else x1,y),3.4,1.75,BR,.5,.22)
    # 樓梯靠東牆往北上，盡頭有光
    with w.obj('石階',180):
        Q.steps('y',25.3,27,15.1,1,0,18,SP,SP,.15,.30);q4((25.3,15.1,0),(25.3,20.5,0),(25.3,20.5,2.70),(25.3,15.1,.0),BW,(-1,0,0),2.) if 0 else None
        for i in range(18):q4((25.3,15.1+i*.3,0),(25.3,15.4+i*.3,0),(25.3,15.4+i*.3,(i+1)*.15),(25.3,15.1+i*.3,(i+1)*.15),BW,(-1,0,0),2.,off=(i*.15,0))
        flat((25.3,20.5,27,21.5),2.70,SP,1.8);q4((25.3,20.5,0),(25.3,21.5,0),(25.3,21.5,2.70),(25.3,20.5,2.70),BW,(-1,0,0),2.,off=(2.7,0))
    with w.obj('石階扶手',180):
        for i in range(0,19,3):y=15.2+i*.3;z=min(18,i+1)*.15;Q.tube([(25.38,y,z-.1),(25.38,y,z+.62)],.022,BZ,7,col=True)
        Q.tube([(25.38,15.2,.77),(25.38,20.6,3.40),(25.38,21.4,3.40)],.028,BZ,8,col=True)
    SKY=w.layer('daylight',False,(.86,.94,1.),r=1.)
    with w.obj('出口的光',0):
        A=[V((26.15+.62*math.cos(math.pi*i/14),21.485,4.05+.62*math.sin(math.pi*i/14))) for i in range(15)];A=[V((26.77,21.485,2.72))]+A+[V((25.53,21.485,2.72))];Q.archfill(A,0,(0,-1),SKY,1.,emit=3.);Q.molding(A,V((26.15,21.485,4.05)),(0,-1),IV,((0,0),(0,.10),(.14,.12),(.18,.05),(.18,0)),.8)
    w.light('AREA',(26.15,21.3,3.7),330,(.86,.94,1.),1.2,(-70,0,0),1.6)
    # 牆邊飲水泉
    with w.obj('牆邊水泉',90):
        q4((20.52,14.2,.5),(20.52,16.3,.5),(20.52,16.3,2.6),(20.52,14.2,2.6),RV,(1,0,0),uv=[[(0,0),(1,0)],[(0,1),(1,1)]]) if 0 else None
        w.box((20.85,15.3,.30),(.70,1.5,.60),WM,.9,bev=.03);flat((20.62,14.7,21.10,15.9),.605,WA,1.,.8,False);w.box((20.56,15.3,1.35),(.10,1.3,1.5),PM,.9,bev=.02);w.lathe((20.62,15.3,1.25),[(0,-.10),(.10,-.05),(.12,.02),(.07,.09),(0,.12)],BZ,12,.3,col=False);Q.tube([(20.70,15.3,1.25),(20.86,15.3,1.18),(20.93,15.3,.62)],(.014,.022),LT,6)
    for i,(y) in enumerate((19.6,20.7)):
        with w.obj('馬賽克掛畫',90):
            z=1.6;h=.45;q4((20.56,y-h,z-h),(20.56,y+h,z-h),(20.56,y+h,z+h),(20.56,y-h,z+h),PN,(1,0,0),uv=cellq((2,1)[i]));[w.box((20.55,y+u,z+v),(.09,a,c),TW,.8,bev=.012) for u,v,a,c in((0,h+.04,2*h+.16,.08),(0,-h-.04,2*h+.16,.08),(h+.04,0,.08,2*h),(-h-.04,0,.08,2*h))]
    with w.obj('石長椅',0):w.box((23.3,21.2,.42),(2.4,.46,.09),WM,.9,bev=.02);[w.box((23.3+s*.95,21.2,.19),(.16,.38,.38),WM,.7,bev=.03) for s in(-1,1)]
    for x,y in((22.6,15.6),(22.6,19.2),(24.3,17.4)):lantern(x,y,2.7,4.9,80)
    w.light('AREA',(23.6,17.5,3.),130,(1.,.78,.52),4.,(180,0,0),6.)
    # ================= 可以變的東西 =================
    def drum(c):
        N=18;w.lathe((0,0,0),[(0,0),(.27,0),(.285,.02),(.285,.36),(.27,.38),(0,.38)],ST,N,.6,coll=c)
    p('drum',[(2.4,2.6,0),(11.9,1.6,20),(18.2,8.6,0),(7.0,12.6,0),(22.2,12.4 if 0 else 1.1,0),(25.9,8.1,0),(12.2,8.4,0)],label='斷掉的柱子',key='drum',make=M(drum))
    def capm(c):
        k2=lambda pr,z,L:w.lathe((0,0,z),pr,L,16,.6,coll=c);w.box((0,0,.05),(.74,.74,.10),ST,.8,bev=.02,coll=c);k2([(.36,0),(.33,.06),(.25,.22),(.235,.40),(.26,.42),(.26,.46),(0,.46)],.10,ST)
        for row in range(2):
            for i in range(8):
                a=(i+.5*row)*math.tau/8;C_,s=math.cos(a),math.sin(a);u=V((-s,C_,0));P_=[]
                for t,rr,wd in((0,.245,.075),(.45,.262,.095),(.8,.31+.02*row,.08),(1.,.36+.02*row,.045),(.9,.385+.02*row,.02)):b_=V((C_*rr,s*rr,.50-.16*row-.20*t));P_.append([b_-u*wd-V((C_,s,0))*.018,b_+V((C_,s,0))*.014,b_+u*wd-V((C_,s,0))*.018])
                k.grid(P_,[[(j*.1,i_*.1) for j in range(3)] for i_ in range(5)],ST,lambda q,C_=C_,s=s:V((C_,s,.1)),True,coll=c)
    p('capm',[(5.2,1.7,15),(15.2,1.9,40),(9.6,12.4,0),(1.3,8.4,20),(18.6,10.6,0),(26.1,2.6,10),(21.4 if 0 else 26.2,12.2,30)],label='倒放的柱頭',key='capm',make=M(capm))
    def pot(t,L,cell,hs=(),sc=1.):
        def f(c):
            v,fc,u,_,_=t;w.mesh([V(q)*sc for q in v],fc,[((cell%4+i)/4,1-(cell//4+1-j)/4) for q in u for i,j in q],L,smooth=True,coll=c)
            for r0,r1,z0,z1 in hs:
                for s in(-1,1):Q.tube(curve([(s*r0*sc,0,z1*sc),(s*r1*sc,0,(z1*.95+z0*.05)*sc),(s*r1*sc,0,(z0*.6+z1*.4)*sc),(s*r0*1.6*sc,0,z0*sc)],3),.012*sc,TC,6,c)
        return f
    AH=[(.045,.13,.56,.73)]
    p('amph',[(3.1,7.6 if 0 else 8.8,0),(16.4,12.8,0),(13.0,3.9,0),(13.6,16.2,20),(18.7,18.6,0),(11.2,17.0,0),(21.2,16.7,0),(8.9,20.7,0),(26.3,5.0,0)],label='雙耳瓶',key='amph',make=M(pot(TA,PT,0,AH)))
    p('amph2',[(6.3,3.9,0),(17.3,4.0 if 0 else 6.6,0),(16.6,17.4 if 0 else 18.7,0),(12.9,17.6,0),(24.7,20.3,0),(1.3,15.2,0)],label='黑紋雙耳瓶',key='amph2',make=M(pot(TA,PT,5,AH,1.05)))
    p('jugx',[(10.2,4.1,0),(3.6,12.3 if 0 else 13.2,0),(14.0,20.2,0),(4.9,20.6,0),(22.2,18.0 if 0 else 20.4,0),(18.4,15.6 if 0 else 15.9,0)],label='陶壺',key='jugx',make=M(pot(TJ,PT,7,(),1.3)))
    def lant(c):
        w.lathe((0,0,0),[(0,0),(.11,0),(.115,.02),(.10,.035),(.02,.04)],BZ,8,.3,coll=c);w.lathe((0,0,.03),[(.07,0),(.09,.11),(.07,.22)],LO,8,.3,emit=2.2,coll=c);w.lathe((0,0,.25),[(.12,0),(.10,.03),(.05,.08),(.02,.12),(0,.13)],BZ,8,.3,coll=c)
        for i in range(4):a=i*1.571+.785;Q.tube(curve([(.085*math.cos(a),.085*math.sin(a),.03),(.112*math.cos(a),.112*math.sin(a),.14),(.085*math.cos(a),.085*math.sin(a),.26)],2),.008,BZ,5,c)
        Q.tube([(.05*math.cos(a),0,.40+.05*math.sin(a)) for a in[i*math.tau/12 for i in range(13)]],.007,BZ,5,c)
    p('lantf',[(2.2,5.7,0,.10),(8.0,4.75,0,.10),(17.4,4.75,0,.10),(5.55,9.6,0,.10),(14.5,12.2,0,.10),(21.2,8.2,0,.10),(5.2,17.4,0),(8.6,18.6 if 0 else 17.0,0),(15.0,16.6,0),(22.0,14.1,0)],label='地上的提燈',key='lantf',make=M(lant))
    def rope(c):
        for z,rr in((.03,.19),(.085,.18),(.14,.19),(.19,.175)):Q.tube([(rr*math.cos(a),rr*math.sin(a),z) for a in[i*math.tau/18 for i in range(19)]],.029,RP,6,c)
        Q.tube(curve([(.18,0,.03),(.30,.05,.03),(.34,-.10,.03)],3),.027,RP,6,c)
    p('ropec',[(10.4,5.7,0,.10),(15.4,8.6,30,.10),(3.4,4.8,0,.10),(11.0,18.3,0),(16.6,16.6 if 0 else 20.3,0),(24.4,14.4,0),(21.6,10.6,0,.10)],label='一捲繩子',key='ropec',make=M(rope))
    def tessb(L,L2):
        def f(c):
            w.lathe((0,0,0),[(0,0),(.12,0),(.18,.12),(.19,.15),(.17,.15),(.15,.11),(0,.10)],TC,18,.4,coll=c);r=np.random.default_rng(3);w.lathe((0,0,.10),[(.155,.0),(.09,.045),(0,.06)],L,14,.3,coll=c)
            for i in range(46):a=r.random()*6.28;q=.135*math.sqrt(r.random());w.box((q*math.cos(a),q*math.sin(a),.155-q*.35),(.026,.026,.020),(L,L2)[i%4==0],.3,r.random()*90,bev=0,coll=c)
        return f
    p('tessb',[(1.5,16.9,0),(4.4,19.0,0),(8.9,19.4 if 0 else 18.9+.6,0),(5.0,15.5,0),(8.6,15.0 if 0 else 14.95,0),(22.3,17.2,0),(6.6,8.6 if 0 else 13.0,0)],label='一碗藍石子',key='tessb',make=M(tessb(TE[0],TE[5])))
    p('tessy',[(2.7,19.3,0),(5.4,20.8,0),(6.3,16.7,0),(8.9,16.5,0),(2.3,14.95,0),(24.2,18.6,0),(13.4,13.0,0)],label='一碗金石子',key='tessy',make=M(tessb(TE[3],TE[2])))
    def wst(c):
        w.lathe((0,0,.38),[(0,0),(.17,0),(.18,.02),(.17,.045),(0,.05)],TW,16,.5,coll=c)
        for i in range(3):a=i*2.094;k.beam((.10*math.cos(a),.10*math.sin(a),.39),(.17*math.cos(a),.17*math.sin(a),0),.04,TW,c)
    p('wstool',[(2.4,17.1,0),(3.3,18.9,0),(6.4,18.7,0),(7.4,20.4,0),(7.5,16.5,0),(14.3,19.4,0),(23.6,19.9,0),(18.9,5.7,0,.10)],label='木圓凳',key='wstool',make=M(wst))
    def easel(i):
        def f(c):
            for s in(-1,1):k.beam((s*.30,-.18,0),(s*.06,.02,1.25),.045,TW,c)
            k.beam((0,.36,0),(0,.02,1.20),.045,TW,c);w.box((0,-.13,.42),(.62,.09,.05),TW,.6,bev=.006,coll=c);h=.31;y=lambda z:-.13+.155*(z-.44)/.8
            z0_,z1_=.45,1.07;w.box((0,-.075,.76),(.72,.035,.70),TW,.8,bev=.008,coll=c);a=[V((-h,-.098,z0_)),V((h,-.098,z0_)),V((h,-.098,z1_)),V((-h,-.098,z1_))];k.grid([[a[0],a[1]],[a[3],a[2]]],cellq(i),PN,lambda q:V((0,-1,0)),False,coll=c)
        return f
    p('easel',[(1.2,20.9 if 0 else 17.0+.6,60) if 0 else (4.7,18.2,-25),(8.8,18.0,-100) if 0 else (8.7,20.2,-50),(22.0,20.0 if 0 else 19.3,40),(12.0,18.4,160)],label='畫架上的馬賽克',key='easel',make=M(easel(2)))
    p('easel2',[(1.0,16.2,70),(6.2,17.4 if 0 else 18.0-.5,200),(24.6,16.0,-40),(18.6,12.9 if 0 else 19.0,-120)],label='畫架上的海豚',key='easel2',make=M(easel(3)))
    p('concrete_cat_statue',[(6.1,4.75,30,.10),(19.3,5.0 if 0 else 4.9,-60,.10),(1.0,13.0,120),(9.0,15.3 if 0 else 21.0,180),(19.4,17.0 if 0 else 20.6,-40),(24.4,21.0-.6,200) if 0 else (21.4,18.9,60),(21.4,12.2,40,.10)],1.,tri=2200,label='石頭貓',key='cat')
    p('wooden_bucket_02',[(12.0,5.7,0,.10),(5.4,12.6,0,.10),(7.6,17.6,0),(10.9,20.3 if 0 else 19.9+.4,0),(22.0,15.4 if 0 else 16.0,0),(19.4,15.3 if 0 else 15.5,0)],1.,tri=1800,label='木桶',key='bucket')
    p('wooden_crate_02',[(16.0,4.75,10,.10) if 0 else (16.9,2.2,10),(3.9,10.4 if 0 else 2.0,0),(13.8,14.95,0),(17.2,18.2,20),(26.2,6.6 if 0 else 9.6,0),(23.8,14.0 if 0 else 15.0,15)],1.,tri=1800,label='木箱',key='crate')
    # ---------- 門框、光 ----------
    for g in Q.gates():
        A,B_=g[7:]
        if not g[6]:Q.case(g,IV,SP,.18,.24)
        else:
            f=(lambda u,v,z:(u,v,z)) if g[0]=='x' else (lambda u,v,z:(v,u,z));v=g[3]-g[4]/2 if Q.on(A) else g[3]+g[4]/2;sg=-1 if Q.on(A) else 1;c0=(g[1]+g[2])/2;S_=lambda a,b_,c:(a,b_,c) if g[0]=='x' else (b_,a,c);W_=g[2]-g[1];rot={('x',-1):0,('x',1):180,('y',-1):-90,('y',1):90}[(g[0],sg)]
            with w.obj('鐵條木門',rot):
                for s in(-1,1):
                    w.box(f(c0+s*W_/4,v+sg*.035,g[5]/2),S_(W_/2-.01,.07,g[5]),TW,1.,bev=.01);w.box(f(c0+s*(W_/2+.08),v+sg*.06,g[5]/2),S_(.18,.14,g[5]),IV,.8,bev=.015)
                    for z in(.3,1.2,2.1):w.box(f(c0+s*W_/4,v+sg*.08,z),S_(W_/2-.08,.02,.08),BZ,.5,bev=.004,col=False)
                w.box(f(c0,v+sg*.07,g[5]+.10),S_(W_+.38,.18,.22),IV,.8,bev=.02)
    w.sky((1.,.62,.42),.16)
    p('',[],1.,key='tool',make=w.tool)
    return Q.done((8.3,5.25,.10),(8.3,5.25,1.6),.35)
VW=[((21.9,2.5,1.0),(23.75,3.25,.62)),((21.7,9.9,1.0),(23.75,9.75,.6)),((.9,4.9,1.6),(12,6.2,2.0)),((17.8,1.2,1.5),(6,9.5,1.8)),((10,12.8,1.5),(8.6,2,1.9)),((21.2,1.3,1.5),(24.0,4.0,.9)),((22.2,11.6,1.6),(24.2,8.6,1.0)),((.9,15.2,1.7),(7.6,20.6,1.7)),((8.9,20.9,1.8),(1.0,15.4,1.8)),((10.8,16.8,1.7),(19,20.6,1.2)),((19.3,18.6 if 0 else 20.4,1.8),(11,15.2,1.0)),((21.2,14.4,1.7),(26.4,20.6,1.9)),((8.3,5.25,.35),(13.5,8.5,1.6)),((25.9,20.0,3.6),(21.6,14.6,1.0))]
if __name__=='__main__':main(build,VW,'m11')
