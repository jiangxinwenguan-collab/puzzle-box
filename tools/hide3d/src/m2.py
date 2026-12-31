# 地圖 2：羅浮宮（大畫廊、金色長廊、女像柱廳、獅身人面像地窖），四個廳互相連通
import sys;sys.path.insert(0,__file__.replace('\\','/').rsplit('/',1)[0])
from hk import *
import bmesh, pat2 as pt
GEN=AS+'gen/'
Z3=Vector((0,0,1))
def gen(k,fn):
    """花紋畫一次就存起來"""
    os.makedirs(GEN,exist_ok=True);f=[GEN+k+f'_{i}.png' for i in(0,1)]
    if not os.path.exists(f[0]):
        r=fn();r=r if isinstance(r,tuple) else (r,None);r[0].save(f[0]);r[1] and r[1].save(f[1])
    return f[0],(f[1] if os.path.exists(f[1]) else None)
class Kit:
    """這個場景用到的造型"""
    def __init__(s,w):s.w=w
    def grid(s,P,UV,L,face,smooth=True,emit=0,col=True,coll=None,name='g'):
        """P[i][j] 的網格；face(中心)→應該朝向的向量"""
        n,m=len(P),len(P[0]);V=[Vector(p) for r in P for p in r];F,U=[],[]
        for i in range(n-1):
            for j in range(m-1):
                q=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)];a,b,c,d=[V[x*m+y] for x,y in q];k=(c-a).cross(d-b);turn=getattr(s,'keep',None)
                if k.length<1e-9:continue
                if turn if turn is not None else k.dot(Vector(face((a+b+c+d)/4)))<0:q=q[::-1]
                F.append([x*m+y for x,y in q]);U+=[UV[x][y] for x,y in q]
        return s.w.mesh(V,F,U,L,emit,smooth,name=name,col=col,coll=coll)
    def sweep(s,P,out,up,prof,L,sc=1.,v01=0,col=True,smooth=False,coll=None):
        """線板：prof=[(往外,往上)…] 沿著 P 走"""
        P=[Vector(p) for p in P];O=[Vector(o) for o in out] if isinstance(out,list) else [Vector(out)]*len(P);U=[Vector(o) for o in up] if isinstance(up,list) else [Vector(up)]*len(P)
        G=[[P[i]+O[i]*a+U[i]*b for a,b in prof] for i in range(len(P))];pl=[0]
        for a,b in zip(prof,prof[1:]):pl.append(pl[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
        al=[0]
        for a,b in zip(P,P[1:]):al.append(al[-1]+(b-a).length)
        su=pl[-1]/v01 if v01 else sc;UV=[[(a/su,b/pl[-1] if v01 else b/sc) for b in pl] for a in al];V=[v for r in G for v in r];m=len(prof);F,Q=[],[]
        for i in range(len(P)-1):
            d=P[i+1]-P[i];sg=O[i].dot(U[i].cross(d))
            for j in range(m-1):
                q=[(i,j),(i,j+1),(i+1,j+1),(i+1,j)]
                if sg<0:q=q[::-1]
                F.append([x*m+y for x,y in q]);Q+=[UV[x][y] for x,y in q]
        return s.w.mesh(V,F,Q,L,0,smooth,col=col,coll=coll)
    def wall(s,a,b,z0,z1,L,sc,holes=(),lw=1.):
        """a→b 的牆，正面在左手邊；holes=[(起,迄,高)]"""
        a,b=Vector((*a,0)),Vector((*b,0));d=b-a;ln=d.length;d/=ln;c=sorted({0,ln,*[x for h in holes for x in h[:2]]})
        for u,v in zip(c,c[1:]):
            h=next((h[2] for h in holes if h[0]<=u+1e-4 and h[1]>=v-1e-4),0);lo=max(z0,h)
            if z1-lo>.01 and v-u>.01:o=s.w.wall(a+d*u+Z3*lo,d*(v-u),(0,0,z1-lo),L,sc,(u/sc,lo/sc));o['lw']=lw
    def run(s,a,b,z,prof,L,sc=1.,v01=0,holes=(),col=False):
        """沿牆的線板，門洞斷開"""
        a,b=Vector((*a,0)),Vector((*b,0));d=b-a;ln=d.length;d/=ln;n=Vector((-d.y,d.x,0));c=sorted({0,ln,*[x for h in holes for x in h[:2]]})
        for u,v in zip(c,c[1:]):
            if any(h[0]<=u+1e-4 and h[1]>=v-1e-4 and h[2]>z for h in holes) or v-u<.02:continue
            s.sweep([a+d*u+Z3*z,a+d*v+Z3*z],n,Z3,prof,L,sc,v01,col)
            if len(prof)>2 and getattr(s,'caps',0):       # 兩頭封起來，不然從側面會看到空心
                for e,q in((-d,u),(d,v)):
                    P=[a+d*q+Z3*(z+h)+n*o for o,h in prof];U=[(o/sc,h/sc) for o,h in prof];f=list(range(len(P)))
                    N=sum(((P[i]-P[0]).cross(P[i+1]-P[0]) for i in range(1,len(P)-1)),Vector())
                    if N.length<1e-7:continue
                    if N.dot(e)<0:f=f[::-1]
                    s.w.mesh(P,[tuple(f)],[U[i] for i in f],L,0,False,name='g',col=False)
    def vault(s,ax,u0,u1,c,b,z0,rise,L,seg=20,sc=1.5,a0=0.,a1=math.pi,lw=.5,uv=None,off=0.,su=None):
        """筒形拱頂（往下看得到的那一面）；off 往內縮"""
        T=[a0+(a1-a0)*i/seg for i in range(seg+1)];p=lambda u,t:(u,c-(b-off)*math.cos(t),z0+(rise-off)*math.sin(t)) if ax=='x' else (c-(b-off)*math.cos(t),u,z0+(rise-off)*math.sin(t));l=[0]
        for a,q in zip(T,T[1:]):l.append(l[-1]+(Vector(p(0,q))-Vector(p(0,a))).length)
        nu=max(1,round((u1-u0)/3));us=[u0+(u1-u0)*i/nu for i in range(nu+1)]
        UV=[[((u-u0)/(su or sc),x/sc) if not uv else (uv[0]+(uv[2]-uv[0])*((x/l[-1]) if ax=='y' else (u-u0)/(u1-u0)),uv[1]+(uv[3]-uv[1])*((u-u0)/(u1-u0) if ax=='y' else x/l[-1])) for x in l] for u in us]
        mid=(lambda q:Vector((0,c-q.y,z0-q.z))) if ax=='x' else (lambda q:Vector((c-q.x,0,z0-q.z)));o=s.grid([[p(u,t) for t in T] for u in us],UV,L,mid);o['lw']=lw;return o
    def lun(s,ax,u,c,b,z0,rise,L,n,sc=1.5,b2=0,r2=0,lw=.5):
        """拱頂兩端的半圓牆；b2,r2 是中間挖掉的拱"""
        b+=.04;rise+=.04;T=[math.pi*i/20 for i in range(21)];pt_=lambda y,z:(u,y,z) if ax=='x' else (y,u,z)
        A=[(c-b*math.cos(t),z0+rise*math.sin(t)) for t in T];B=[(c-b2*math.cos(t),z0+r2*math.sin(t)) for t in T] if b2 else [(q[0],z0) for q in A];o=s.grid([[pt_(*q) for q in A],[pt_(*q) for q in B]],[[(q[0]/sc,q[1]/sc) for q in A],[(q[0]/sc,q[1]/sc) for q in B]],L,lambda q:Vector(n),False);o['lw']=lw;return o
    def frame(s,c,n,H,key,W=None,label=None,fw=.13,L=None,prof=None,col=True,back=None):
        """掛畫：中心 c、朝 n、畫面高 H"""
        w=s.w;c,n=Vector(c),Vector(n).normalized();r=Z3.cross(n)
        if key in s.am:
            i,u0,v0,u1,v1,ra=s.am[key];W=W or H*ra;PL=s.al[i]
        else:PL,u0,v0,u1,v1=back,0,0,1,1
        with w.obj(label or '名畫',math.degrees(math.atan2(n.y,n.x))+90):
            if PL:q=c-r*W/2-Z3*H/2+n*.022;w.mesh([q,q+r*W,q+r*W+Z3*H,q+Z3*H],[(0,1,2,3)],[(u0,v0),(u1,v0),(u1,v1),(u0,v1)],PL,col=col)
            pr=[(0,.022),(.0,.034),(.10,.036),(.18,.046),(.25,.042),(.78,.075),(.86,.088),(.96,.080),(1.,.066),(1.,0)] if prof is None else prof;f=fw;V,F,U=[],[],[];pl=[0]
            for a,b in zip(pr,pr[1:]):pl.append(pl[-1]+math.hypot((b[0]-a[0])*f,b[1]-a[1]))
            for e,d in pr:
                x,y=W/2+e*f,H/2+e*f;V+=[c-r*x-Z3*y+n*d,c+r*x-Z3*y+n*d,c+r*x+Z3*y+n*d,c-r*x+Z3*y+n*d]
            su=f*1.05
            for i in range(len(pr)-1):
                va,vb=[max(0,min(1,(pr[k][0]-.12)/.76)) for k in(i,i+1)]
                if va==vb:vb=va+.03 if va<.5 else va-.03
                for k in range(4):
                    a,b=i*4+k,i*4+(k+1)%4;F.append((a,a+4,b+4,b));ln=(W if k%2==0 else H)+2*f;m=max(1,round(ln/su));e0,e1=pr[i][0]*f,pr[i+1][0]*f;U+=[((f-e0)/ln*m,1-va),((f-e1)/ln*m,1-vb),((ln-f+e1)/ln*m,1-vb),((ln-f+e0)/ln*m,1-va)]
            w.mesh(V,F,U,L or s.ORN,col=col)
    def beam(s,p,q,t,L,coll=None,t2=None,sc=.6,col=True):
        p,q=Vector(p),Vector(q);d=(q-p);ln=d.length;d/=ln;a=d.cross(Z3 if abs(d.z)<.95 else Vector((0,1,0))).normalized()*t/2;b=d.cross(a).normalized()*(t2 or t)/2;V=[x+u for x in(p,q) for u in(a+b,b-a,-a-b,a-b)];F=[(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0),(0,1,2,3),(7,6,5,4)];U=[]
        for f in F[:4]:U+=[(0,0),(0,ln/sc),(t/sc,ln/sc),(t/sc,0)]
        U+=[(0,0),(t/sc,0),(t/sc,t/sc),(0,t/sc)]*2;return s.out(s.w.mesh(V,F,U,L,col=col,coll=coll))
    def out(s,o):
        """封閉的造型：面一律朝外（朝裡面的話烘出來是黑的）"""
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
    def boxuv(s,o,sc):
        me=o.data
        if not me.uv_layers:me.uv_layers.new(name='UV0')
        u=me.uv_layers[0].data
        for p in me.polygons:
            k=max(range(3),key=lambda i:abs(p.normal[i]));ax=[i for i in range(3) if i!=k]
            for l in p.loop_indices:q=me.vertices[me.loops[l].vertex_index].co;u[l].uv=(q[ax[0]]/sc+k*.37,q[ax[1]]/sc)
    def dec(s,o,tri):
        bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);n=sum(len(p.vertices)-2 for p in o.data.polygons)
        if n>tri:m=o.modifiers.new('d','DECIMATE');m.ratio=tri/n;bpy.ops.object.modifier_apply(modifier='d')
        o.data.shade_smooth();return o
    def lathe(s,c,pr,L,seg=24,sc=.5,**k):
        o=s.w.lathe(c,pr,L,seg,sc,**k);o['smart']=1;return o
    def radial(s,c,R,L,seg=48,sc=.6,coll=None,col=True):
        """R=[(z, f(角度)->半徑)…] 或 (z,rx,ry,cx,cy,函式)"""
        P,U=[],[];ln=0
        for i in range(seg+1):
            a=i/seg*math.tau;P.append([(c[0]+x,c[1]+y,c[2]+z) for z,x,y in [(r[0],*r[1](a)) for r in R]]);U.append([(a*.5/sc,r[0]/sc) for r in R])
        s.keep=False;o=s.grid(P,U,L,None,coll=coll,col=col);s.keep=None;o['smart']=1;return o   # 由下往上一圈一圈：外面一律朝外
    def sculpt(s,parts,vox,tri,L,sc,at,rot=0,scale=1.,label=None,smooth=5,coll=None):
        """用球、膠囊、凸包堆出來再融成一體"""
        ck=GEN+'sc_'+hashlib.md5(repr((parts,vox,tri,smooth)).encode()).hexdigest()[:14]+'.npz'
        if os.path.exists(ck):                          # 同一尊只融一次
            z=np.load(ck);me=bpy.data.meshes.new('sc');me.from_pydata(z['v'].tolist(),[],z['f'].tolist());me.shade_smooth();o=bpy.data.objects.new('sc',me);s.w.S.collection.objects.link(o)
        else:
            b0=bmesh.new();bmesh.ops.create_icosphere(b0,subdivisions=4,radius=1);IV=np.array([v.co for v in b0.verts]);IF=np.array([[v.index for v in f.verts] for f in b0.faces]);b0.free();VS,FS=[],[];cnt=[0]
            def add(v,f):VS.append(np.asarray(v,float));FS.append(np.asarray(f,int)+cnt[0]);cnt[0]+=len(v)
            def ball(p,r):add(IV*np.array(r)+np.array(tuple(p)),IF)
            def hull(P):
                bm=bmesh.new();v=[bm.verts.new(p) for p in P];g=bmesh.ops.convex_hull(bm,input=v);x=[e for e in g['geom_interior']+g['geom_unused'] if isinstance(e,bmesh.types.BMVert)]
                if x:bmesh.ops.delete(bm,geom=list(set(x)),context='VERTS')
                bmesh.ops.triangulate(bm,faces=bm.faces[:]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.verts.index_update();add([v.co[:] for v in bm.verts],[[v.index for v in f.verts] for f in bm.faces]);bm.free()
            def cap(p,q,r1,r2=None):
                p,q=Vector(p),Vector(q);r2=r2 or r1;n=10
                for i in range(n+1):t=i/n;r=r1+(r2-r1)*t;ball(p.lerp(q,t),(r,)*3)
            for k,*a in parts:dict(ball=ball,hull=hull,cap=cap)[k](*a)
            me=bpy.data.meshes.new('sc');me.from_pydata(np.concatenate(VS).tolist(),[],np.concatenate(FS).tolist());o=bpy.data.objects.new('sc',me);s.w.S.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
            for t,k in(('REMESH',dict(mode='VOXEL',voxel_size=vox)),('SMOOTH',dict(factor=.5,iterations=smooth))):
                m=o.modifiers.new('m',t);[setattr(m,a,b) for a,b in k.items()];bpy.ops.object.modifier_apply(modifier='m')
            s.dec(o,tri);me=o.data;me.calc_loop_triangles();np.savez(ck,v=np.array([v.co for v in me.vertices]),f=np.array([t.vertices[:] for t in me.loop_triangles]))
        s.dec(o,tri);me=o.data;s.w.S.collection.objects.unlink(o);(coll or s.w.C).objects.link(o);me.materials.clear();me.materials.append(s.w.mat(L));s.boxuv(o,sc);me.transform(Matrix.Translation(at)@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(scale,4));o['shell']=1;o['smart']=1
        if coll is None:
            if label:
                with s.w.obj(label,rot):s.w.reg(o)
            else:s.w.reg(o)
        return o
    def figure(s,at,rot,H,L,seed=0,head=True,tri=3600,label='女神像',lean=0.):
        """披著長袍的石像：繞一圈量半徑，衣褶直接刻在半徑上"""
        r=np.random.default_rng(seed);ph=r.random(8)*6.28;K=[(0,.132,.112,0,0),(.03,.130,.110,0,0),(.06,.118,.100,0,0),(.28,.108,.094,.008,-.004),(.40,.120,.104,.016,0),(.48,.131,.112,.020,.004),(.585,.090,.078,.006,0),(.64,.098,.082,0,-.004),(.70,.112,.094,-.006,-.008),(.76,.124,.078,-.008,0),(.785,.118,.066,-.008,.002),(.805,.092,.056,-.007,.005),(.819,.062,.050,-.005,.005),(.832,.042,.044,-.004,.004),(.862,.038,.042,-.002,-.002),(.878,.043,.050,0,-.008),(.90,.052,.064,0,-.010),(.93,.058,.073,0,-.008),(.965,.056,.070,0,-.004),(.99,.040,.050,0,0),(1.,.012,.016,0,0)]
        if not head:K=[k for k in K if k[0]<.85]+[(.853,.03,.034,-.002,0),(.855,.002,.002,-.002,0)]
        Kz=[k[0] for k in K];ip=lambda z,i:float(np.interp(z,Kz,[k[i] for k in K]));zs=[k*H for k in sorted({*np.linspace(0,K[-1][0],150).round(4),*Kz})];n=132;E_=math.exp
        def ring(z):
            t=z/H;a_,b_,cx,cy=[ip(t,i) for i in(1,2,3,4)]
            def f(a):
                g=(a+math.pi/2+math.pi)%math.tau-math.pi;x=math.cos(a);y=math.sin(a);d=0      # g=0 是正面（-Y）
                if t<.60:
                    k=min(1,(.60-t)/.16)*(1 if t>.02 else .5);knee=E_(-((g-.42)/.40)**2)*E_(-((t-.30)/.13)**2);w=g*9+ph[0]+.9*math.sin(t*5+ph[1])+.7*math.sin(g*2+ph[2]);r1=1-abs(math.sin(w));r2=1-abs(math.sin(g*5.5+ph[3]+t*3));d+=k*(.016*r1**1.3+.008*r2**2-.009)*(1-.78*knee)+.026*knee
                    if t<.05:d+=.006*r1
                if .38<t<.62:
                    u=(t-.505-.045*math.sin(g+.6))/.026;d+=.015*E_(-u*u)+.0045*math.sin(t*190+g*4)*E_(-(u/1.6)**2);v_=g-.75;d+=.016*E_(-(v_/.10)**2)*E_(-((t-.44)/.07)**2)
                if .56<t<.80:
                    d+=.0055*math.sin(t*135-3.2*math.cos(g*1.0)*1.6+ph[4])*E_(-((t-.68)/.07)**2)*(.4+.6*abs(math.cos(g)))
                    for q in(-1,1):d+=.024*E_(-((g-q*.52)/.27)**2-((t-.715)/.027)**2)
                if t>.795 and t<.90 and head:                      # 垂在肩上的髮辮
                    for q in(-1,1):d+=.016*E_(-((g-q*1.9)/.35)**2)*(1+.2*math.sin(t*420))
                if head and t>.865:
                    d+=.016*E_(-(g/.16)**2-((t-.9195)/.007)**2)+.011*E_(-(g/.12)**2-((t-.933)/.013)**2)+.004*E_(-(g/.5)**2-((t-.950)/.006)**2);d-=.0075*sum(E_(-((g-q*.42)/.20)**2-((t-.938)/.0065)**2) for q in(-1,1));d+=.0040*sum(E_(-((g-q*.42)/.12)**2-((t-.9375)/.0035)**2) for q in(-1,1));d+=.0045*E_(-(g/.22)**2-((t-.9045)/.0035)**2)+.004*E_(-(g/.20)**2-((t-.8975)/.003)**2)+.006*E_(-(g/.24)**2-((t-.884)/.007)**2)
                    hr=min(1,max(0,(abs(g)-.80)/.15)) if t<.958 else min(1,(t-.958)/.006)*1.
                    if t>.915 or abs(g)>1.2:d+=max(hr,0)*(.009+.0035*math.sin(g*16+t*230))
                    d+=.034*E_(-((abs(g)-math.pi)/.45)**2-((t-.930)/.020)**2)
                return (cx+(a_+d)*x)*H,(cy+(b_+d)*y-lean*t*t)*H
            return f
        with s.w.obj(label,rot):
            o=s.radial((0,0,0),[(z,ring(z)) for z in ([z for z in zs if z<=.838*H] if head else zs)],L,n,.9);s.dec(o,tri);s.boxuv(o,1.6);R_=Matrix.Translation(at)@Matrix.Rotation(math.radians(rot),4,'Z');o.data.transform(R_)
            if head:                                   # 頭用同一尊古典石膏像的掃描（Poly Haven，CC0），從脖子切開接上
                h=s.w.put('marble_bust_01',0,0,0,tri=5200,col=False,tint=(1.32,1.26,1.16));me=h.data;zh=max(v.co.z for v in me.vertices);cut=zh*NK;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,cut),plane_no=(0,0,1),clear_inner=True);lo=[v.co for v in bm.verts if v.co.z<cut+zh*.02];cx_=sum(v.x for v in lo)/len(lo);cy_=sum(v.y for v in lo)/len(lo);bm.to_mesh(me);bm.free();k_=.205*H/(zh-cut);me.transform(Matrix.Translation(((-.003)*H,.000*H-lean*.7,.800*H))@Matrix.Rotation(math.radians(TW[seed%5]),4,'Z')@Matrix.Scale(k_,4)@Matrix.Translation((-cx_,-cy_,-cut)));h.location=at;h.rotation_euler=(0,0,math.radians(rot))
            return o
    def wing(s,at,rot,sg,L,S=1.):
        """石翅膀：手臂骨往後上方彎，羽毛一片一片疊；翅面朝外側"""
        M=Matrix.Translation(at)@Matrix.Rotation(math.radians(rot),4,'Z');V,F,U=[],[],[]
        def feather(b,d,nr,ln,wd,lay):
            d=d.normalized();x=d.cross(nr).normalized();nn=x.cross(d);nn=nn if nn.dot(nr)>0 else -nn;i0=len(V);m=7
            for i in range(m+1):
                t=i/m;hw=wd*(.80+.30*t)*math.sqrt(max(.03,1-max(0,(t-.70)/.31)**2));c=b+d*ln*t+nn*(lay+.10*ln*t*t)
                for q,h in((-1,-.012),(-.15,.014),(0,.026),(.15,.014),(1,-.012)):V.append(M@((c+x*q*hw+nn*h)*S));U.append((q*.1+i*.03,t*ln))
            for i in range(m):
                for j in range(4):a=i0+i*5+j;F.append((a,a+1,a+6,a+5))
        # 骨架（側看）：肩膀 → 往後上 → 翅尖
        def arm(t):
            y=.06+.62*t+.10*math.sin(t*3.1);z=.02+.50*math.sin(min(1,t*1.25)*1.57)+.10*t;return Vector((sg*(.10+.34*t),y,z))
        nr=Vector((sg*.86,-.50,.10)).normalized()
        for ln,wd,lay,cnt in((1.02,.066,0.,16),(.62,.060,.030,15),(.36,.054,.056,14),(.19,.046,.080,13)):
            for i in range(cnt):
                t=i/(cnt-1);an=-1.45+1.85*t**1.15;d=Vector((sg*(.05+.30*t),math.cos(an),math.sin(an)));feather(arm(t),d,nr,ln*(.62+.42*t if ln>.9 else .80+.22*t),wd,lay)
        for i in range(14):
            t=i/13;p=arm(t)+nr*.085;q=arm(min(1,t+.08))+nr*.085
            for a in range(8):pass
        UV=[U[k] for f in F for k in f];o=s.w.mesh(V,F,UV,L,smooth=True,name='wing');m=o.modifiers.new('s','SOLIDIFY');m.thickness=.020*S;m.offset=-1;bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.modifier_apply(modifier='s');s.dec(o,5200);s.boxuv(o,1.1);o['smart']=1;o['lw']=2.2;return o
    def made(s,fn):
        """把 fn(coll) 做的東西合成一件道具"""
        w=s.w
        def go():
            c=bpy.data.collections.new('mk');w.S.collection.children.link(c);fn(c);O=list(c.objects);bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in O];bpy.context.view_layer.objects.active=O[0]
            if len(O)>1:bpy.ops.object.join()
            o=bpy.context.view_layer.objects.active;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);me=o.data.copy();bpy.data.objects.remove(o);w.S.collection.children.unlink(c);co=np.array([v.co for v in me.vertices]);lo,hi=co.min(0),co.max(0);me.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])));return me,[float(x) for x in hi-lo]
        return go
NK=.405;TW=(-14,10,-6,16,0)
def sphinx():
    Q=[('ball',(0,1.32,.58),(.46,.60,.48)),('ball',(0,.2,.62),(.38,1.25,.40)),('ball',(0,-.66,.74),(.42,.46,.56)),('cap',(0,-.92,.60),(0,-.98,1.05),.30,.22),('ball',(0,-.75,.34),(.34,.42,.34))]
    for s in(-1,1):
        Q+=[('ball',(s*.38,1.10,.42),(.21,.52,.38)),('cap',(s*.50,.55,.17),(s*.50,1.30,.19),.12,.15),('ball',(s*.50,.46,.15),(.14,.16,.12)),('ball',(s*.32,-.68,.54),(.20,.34,.44)),('cap',(s*.33,-.60,.23),(s*.33,-1.75,.18),.165,.145),('ball',(s*.33,-1.82,.17),(.185,.20,.145))]
        for i in range(4):Q.append(('ball',(s*.33-.132+.088*i,-1.98,.12),(.044,.10,.075)))
    # 頭巾：後面的布、兩側的翼、垂到胸前的兩片
    Q+=[('hull',[(s*a,b,c) for s in(-1,1) for a,b,c in((.17,-.86,2.02),(.255,-.90,1.93),(.30,-.86,1.72),(.44,-.78,1.40),(.47,-.74,1.22),(.17,-.60,1.98),(.24,-.52,1.70),(.32,-.45,1.25),(.10,-.98,2.0),(.24,-1.02,1.86))])]
    for s in(-1,1):
        Q+=[('hull',[(s*a,b,c) for a,b,c in((.255,-1.03,1.86),(.29,-.95,1.72),(.47,-.86,1.24),(.45,-.72,1.20),(.20,-.70,1.22),(.20,-.94,1.86),(.225,-1.02,1.50),(.21,-1.0,1.25))]),
            ('hull',[(s*a,b,c) for a,b,c in((.16,-1.06,1.30),(.45,-.90,1.26),(.36,-1.13,.80),(.17,-1.20,.80),(.17,-.95,.82),(.36,-.92,.84),(.42,-.80,1.24),(.18,-.85,1.3),(.18,-1.10,1.20),(.40,-1.0,1.18))])]
        Q+=[('ball',(s*.262,-1.06,1.62),(.026,.050,.085)),('ball',(s*.268,-1.075,1.665),(.020,.045,.035)),('hull',[(s*a,b,c) for a,b,c in((.045,-1.262,1.660),(.095,-1.272,1.690),(.150,-1.232,1.668),(.095,-1.258,1.645),(.045,-1.20,1.66),(.150,-1.18,1.668),(.095,-1.20,1.69),(.095,-1.20,1.645))]),('cap',(s*.035,-1.268,1.742),(s*.10,-1.262,1.750),.013,.013),('cap',(s*.10,-1.262,1.750),(s*.185,-1.205,1.722),.013,.010),('ball',(s*.105,-1.17,1.575),(.085,.075,.075)),('ball',(s*.030,-1.292,1.582),(.024,.028,.020))]
    Q+=[('cap',(0,-.88,1.10),(0,-.96,1.45),.19,.16),('ball',(0,-1.02,1.68),(.225,.225,.235)),('ball',(0,-1.055,1.545),(.180,.195,.165)),('ball',(0,-1.10,1.80),(.205,.16,.10)),
        ('hull',[(s*a,b,c) for s in(-1,1) for a,b,c in((.255,-1.02,1.80),(.12,-1.255,1.80),(.20,-1.19,1.80),(.255,-1.0,1.87),(.11,-1.235,1.88),(.19,-1.17,1.88),(.22,-.9,1.84))]),
        ('hull',[(0,-1.345,1.585),(.026,-1.315,1.578),(-.026,-1.315,1.578),(.020,-1.262,1.735),(-.020,-1.262,1.735),(.04,-1.20,1.58),(-.04,-1.20,1.58),(0,-1.20,1.74)]),
        ('ball',(0,-1.245,1.505),(.066,.040,.013)),('ball',(0,-1.238,1.478),(.052,.040,.014)),('ball',(0,-1.205,1.425),(.065,.050,.038)),('cap',(0,-1.215,1.40),(0,-1.30,1.10),.042,.058),('cap',(0,-1.235,1.82),(0,-1.275,1.97),.030,.024),('ball',(0,-1.30,1.985),(.026,.036,.022)),
        ('hull',[(s*a,b,c) for s in(-1,1) for a,b,c in((.60,-2.10,0),(.62,1.92,0),(.58,-2.06,.08),(.60,1.88,.08))]),('cap',(0,1.85,.55),(.35,1.80,.16),.05,.04)]
    return Q
def build():
    X,Y,Z=24.,16.,6.;w=World('m2',(X,Y,Z),3);k=Kit(w);P=w.put
    T=lambda key,fn,big=True,r=.4,m=0.:(lambda g:w.layer(key,big,g[0],g[1],r,m))(gen(key,fn))
    WM=T('marb_w',lambda:pt.marble('#e9e3d8','#8f8a84','#d6cec0',3),r=.28);PM=T('marb_p',lambda:pt.marble('#b98a78','#ead9c8','#7d4c40',11,k=1.2),r=.22);SM=T('marb_s',lambda:pt.marble('#c9c1b3','#8c8579','#a39a8c',41,k=.45),r=.4);KM=T('marb_k',lambda:pt.marble('#2e2a2a','#b9a890','#191616',15),r=.2);GR=T('granite',pt.granite,r=.42);PQ=T('parq',lambda:pt.parquet(AS+'t/oak_veneer_01/d.jpg'),r=.38);CK=T('check',pt.checker,r=.22)
    ORN=T('orn',pt.ornament,False,.34,1.);LAT=T('latt',pt.lattice,False,.36,1.);GO=T('gold',pt.goldplain,False,.32,1.);COF=T('coff',lambda:pt.coffer(),r=.75);COG=T('cofg',lambda:pt.coffer(stone='#e8dcc4',gold='#d2a24a'),r=.6);GL=T('glyph',pt.glyphs,r=.85);SK=T('skyl',pt.skylight,False,1.);PAP=T('papy',pt.papyrus,False,.9);LB=T('lab',pt.label,False,.5);SKT=T('sket',lambda:pt.sketch(AS+'a/437881.jpg'),False,.8)
    C1=T('cof1',lambda:pt.coffin(1,'#1f5a5e','#1d4a6a','#a8402a'),False,.55);C2=T('cof2',lambda:pt.coffin(2,'#d9c08c','#2a6a5a','#b0482c'),False,.55)
    GW=w.layer('greywall',True,*pt.stone('#a9a59a',4),r=.85);IV=w.layer('ivory',True,*pt.stone('#ece3cf',6,k=.05),r=.6);ST=w.layer('cream',True,*pt.stone('#d6cab4',8,k=.09),r=.8);SB=w.tex('sandstone_blocks_08',tint=lambda D:np.clip((D*.45+D.mean(2,keepdims=True)*.55)*np.array([1.10,1.05,.97]),0,1));HP=w.tex('herringbone_parquet',tint=(1.25,1.05,.82));VV=w.tex('velour_velvet',tint=(.62,.42,.42),big=False);SF=w.tex('marble_01',tint=(.92,.90,.86))
    BR=w.layer('brass',False,(.80,.58,.28),r=.3,m=1.);DK=w.layer('dark',False,(.10,.09,.09),r=.5);WD=w.tex('walnut_veneer',tint=(.8,.62,.5),big=False);WT=w.layer('lint',False,(.90,.88,.82),r=.8)
    PG=w.layer('page',False,(.93,.90,.84),r=.8)
    S_,k.am=pt.art(AS);k.al=[w.layer(f'art{i}',True,im,None,.42) for i,im in enumerate(S_)];k.ORN=ORN;w.glow={'candle':1.2}
    from m0 import skytex
    SKY=w.layer('sky',False,skytex(),r=1.)
    yN=5.6;yR=5.9;cy=2.8;z0=3.9;R1=1.65
    # ===== 地板 =====
    w.quad((0,0,0),(X,0,0),(0,yR,0),PQ,1.2);w.quad((9.15,yR,0),(5.7,0,0),(0,Y-yR,0),HP,1.6);w.quad((14.85,yR,0),(X-14.85,0,0),(0,Y-yR,0),SF,2.2)
    a=2.3;q=lambda x,y:((x+y)/a*.7071,(y-x)/a*.7071);w.quad((0,yR,0),(9.15,0,0),(0,Y-yR,0),CK,uv=[q(0,yR),q(9.15,yR),q(9.15,Y),q(0,Y)])
    BASE=[(0,0),(.05,0),(.05,.20),(.035,.24),(.02,.26),(.02,.62),(.035,.65),(.05,.68),(.05,.74),(0,.74)];CORN=[(0,0),(.03,.02),(.05,.08),(.12,.13),(.14,.17),(.14,.21),(.20,.25),(.20,.30),(0,.30)];BAND=[(0,0),(.018,.01),(.018,.21),(0,.22)]
    H_=2.55;gd=[(3.75,5.25,H_),(11.3,12.7,H_),(18.75,20.25,H_)];rv=lambda L,hs:[(L-b,L-a,h) for a,b,h in hs]
    # ===== 大畫廊 =====
    N_=((X,yN),(0,yN));S0=((0,0),(X,0))      # 正面都在左手邊
    k.wall(*S0,0,z0,GW,1.6);k.wall(*N_,0,z0,GW,1.6,rv(X,gd));k.wall((X,0),(X,yN),0,z0,GW,1.6);k.wall((0,yN),(0,0),0,z0,GW,1.6)
    for a,b,h in((*S0,()),(*N_,rv(X,gd)),((X,0),(X,yN),()),((0,yN),(0,0),())):k.run(a,b,0,BASE,PM,1.2,0,h,True);k.run(a,b,z0-.30,CORN,IV,1.);k.run(a,b,z0-.56,BAND,ORN,1.,1)
    ang=math.acos(1.2/cy)
    for x0,x1 in((0,7.5),(8.5,15.5),(16.5,24)):
        k.vault('x',x0,x1,cy,cy,z0,R1,IV,8,1.6,0,ang);k.vault('x',x0,x1,cy,cy,z0,R1,IV,8,1.6,math.pi-ang,math.pi)
        zt=z0+R1*math.sin(ang);y0,y1=cy-1.2,cy+1.2;xa,xb=x0+.35,x1-.35
        for a0 in((x0,xa),(xb,x1)):o=w.quad((a0[0],y1,zt),(a0[1]-a0[0],0,0),(0,y0-y1,0),IV,1.6);o['lw']=.4
        for p,d in(((xa,y0,zt),(xb-xa,0,0)),((xb,y1,zt),(xa-xb,0,0)),((xb,y0,zt),(0,y1-y0,0)),((xa,y1,zt),(0,y0-y1,0))):o=w.wall(p,d,(0,0,.30),IV,1.6);o['lw']=.4
        n=round((xb-xa)/1.2);w.quad((xa,y1,zt+.30),(xb-xa,0,0),(0,y0-y1,0),SK,emit=3.2,col=True,uv=[(0,0),(n,0),(n,2),(0,2)])
        for a,b,o_ in(((xa,y0,zt),(xb,y0,zt),(0,-1,0)),((xb,y1,zt),(xa,y1,zt),(0,1,0))):k.sweep([a,b],o_,Vector((0,0,-1)),[(-.01,0),(-.01,.03),(.10,.05),(.14,.0)],ORN,1.,1,False)
        w.light('AREA',((x0+x1)/2,cy,zt+.2),330,(.93,.96,1.),xb-xa-.3,(0,0,0),2.1)
    def column(x,y,h,r,L,cap=GO):
        with w.obj('大理石柱',0):
            w.box((x,y,.07),(r*2.9,r*2.9,.14),WM,.8,bev=.008);k.lathe((x,y,.14),[(r*1.38,0),(r*1.42,.03),(r*1.38,.06),(r*1.16,.08),(r*1.16,.10),(r*1.26,.13),(r*1.22,.16),(r*1.04,.18)],WM,24)
            k.lathe((x,y,.31),[(r,0),(r*1.005,(h-.75)*.33),(r*.95,(h-.75)*.7),(r*.86,h-.75),(r*.92,h-.735),(r*.86,h-.715)],L,26,.9)
            c=k.lathe((x,y,h-.42),[(r*.86,0),(r*.98,.06),(r*1.06,.13),(r*.95,.15),(r*1.10,.22),(r*1.30,.28),(r*1.08,.29),(r*1.2,.34),(r*1.45,.37)],ORN,26,.42);w.box((x,y,h-.025),(r*2.9,r*2.9,.05),cap,.6,bev=.008)
    for x in(8.,16.):
        for y in(.42,yN-.42):
            for dx in(-.32,.32):column(x+dx,y,3.38,.145,PM)
            w.box((x,y,3.46),(1.12,.88,.16),IV,1.);w.box((x,y,3.72),(1.06,.84,.36),IV,1.);k_=1 if y<1 else -1
            k.sweep([(x-.53,y+.42*k_,3.60),(x+.53,y+.42*k_,3.60)],(0,k_,0),Z3,BAND,ORN,1.,1,False)
            for sx in(-1,1):k.sweep([(x+sx*.53,y-.42,3.60),(x+sx*.53,y+.42,3.60)],(sx,0,0),Z3,BAND,ORN,1.,1,False)
            w.box((x,y+.0*k_,3.93),(1.2,.94,.07),IV,1.)
        b2=cy-.84;r2=1.18;k.vault('x',x-.5,x+.5,cy,b2,z0+.05,r2,COG,20,1.,lw=.6)
        for sx in(-1,1):
            k.lun('x',x+sx*.5,cy,cy,z0,R1+.02,IV,(sx,0,0),1.2,b2,r2+.05)
            A=[math.pi*i/20 for i in range(21)];k.sweep([(x+sx*.5,cy-b2*math.cos(t),z0+.05+r2*math.sin(t)) for t in A],[Vector((sx,0,0))]*21,[Vector((0,-math.cos(t),math.sin(t))) for t in A],[(0,0),(.03,.0),(.03,.17),(0,.18)],ORN,1.,1,False)
    k.lun('x',0.,cy,cy,z0,R1,IV,(1,0,0));k.lun('x',X,cy,cy,z0,R1,IV,(-1,0,0))
    # 門：畫廊 → 三個廳；廳跟廳
    def door(c,wd,h,ax,t=.30,L=PM,both=True):
        x,y=c;f=.13
        for s in(-1,1):
            p=(x+s*(wd/2-.03+f/2),y) if ax=='x' else (x,y+s*(wd/2-.03+f/2));w.box((*p,h/2),(f,t+.12,h) if ax=='x' else (t+.12,f,h),L,.9)
        w.box((x,y,h+.10),(wd+.30,t+.14,.20) if ax=='x' else (t+.14,wd+.30,.20),L,.9);w.box((x,y,h+.235),(wd+.44,t+.24,.07) if ax=='x' else (t+.24,wd+.44,.07),L,.9)
        for s in(-1,1):
            d=Vector((0,s,0)) if ax=='x' else Vector((s,0,0));e=Vector((1,0,0)) if ax=='x' else Vector((0,1,0));b=Vector((x,y,h+.02))+d*(t/2+.07);k.sweep([b-e*(wd/2+.13),b+e*(wd/2+.13)],d,Z3,[(0,0),(.012,.01),(.012,.15),(0,.16)],ORN,1.,1,False)
    for a,b,h in gd:door(((a+b)/2,(yN+yR)/2),b-a,h-.0,'x')
    dc=(13.0,14.4,2.3);ds=(13.0,14.4,1.75);door((9.15,13.7),1.4,2.3,'y');door((14.85,13.7),1.4,1.75,'y',L=SF)
    # ===== 女像柱廳 =====
    zc=3.5;Rc=2.1;cc=4.5;wy=[(7.0,8.5),(10.1,11.6)];g1=[(3.75,5.25,H_)]
    k.wall((9,yR),(9,Y),0,zc,ST,1.5,[(dc[0]-yR,dc[1]-yR,dc[2])]);k.wall((9,Y),(0,Y),0,zc,ST,1.5);k.wall((0,yR),(9,yR),0,zc,ST,1.5,g1)
    # 西牆有兩扇高窗
    zw=(.95,3.1);c_=sorted([yR,Y,*sum(wy,())])
    for a,b in zip(c_,c_[1:]):
        if (a,b) in wy:k.wall((0,b),(0,a),0,zw[0],ST,1.5);k.wall((0,b),(0,a),zw[1],zc,ST,1.5)
        else:k.wall((0,b),(0,a),0,zc,ST,1.5)
    def window(o,d,n,wd,z0_,z1_,L,cols=2,rows=4,arch=0):
        """o 窗戶左下（從室內看的右邊開始）、d 沿牆、n 往室內"""
        o,d,n=Vector((*o,0)),Vector((*d,0)),Vector((*n,0));rot=math.degrees(math.atan2(d.y,d.x));H=z1_-z0_;m=o+d*wd/2;t=.07;bx=lambda u,z,a,b,dp,off:w.box(o+d*u+n*off+Z3*z,(a,dp,b),L,.8,rot)
        for u in(t/2,wd-t/2):bx(u,(z0_+z1_)/2,t,H,.16,-.06)
        for z in(z0_+t/2,z1_-t/2):bx(wd/2,z,wd,t,.16,-.06)
        for i in range(1,cols):bx(wd*i/cols,(z0_+z1_)/2,.045,H-.1,.05,-.07)
        for i in range(1,rows):bx(wd/2,z0_+H*i/rows,wd-.1,.03,.035,-.07)
        bx(wd/2,z0_-.03,wd+.2,.06,.26,.05);bx(wd/2,z1_+.06,wd+.24,.12,.10,.03)
        for u in(-.05,wd+.05):bx(u,(z0_+z1_)/2,.10,H,.05,.02)
        c=m-n*.7;v=d*(wd+4);q=w.mesh([c-v/2+Z3*(z0_-1.),c+v/2+Z3*(z0_-1.),c+v/2+Z3*(z1_+1.),c-v/2+Z3*(z1_+1.)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],SKY,2.4,col=False);q['sky']=1;q.visible_shadow=q.visible_diffuse=False
        return m
    for a,b in wy:
        m=window((0,b),(0,-1),(1,0),b-a,*zw,WT);w.light('AREA',(-.14,(a+b)/2,sum(zw)/2),260,(.84,.91,1.),b-a-.15,(0,-90,0) if 0 else (90,0,-90),zw[1]-zw[0]-.15)
    k.vault('y',yR,Y,cc,cc,zc,Rc,COF,28,1.5);k.lun('y',yR,cc,cc,zc,Rc,ST,(0,1,0));k.lun('y',Y,cc,cc,zc,Rc,ST,(0,-1,0))
    BS=[(0,0),(.05,0),(.05,.16),(.02,.20),(0,.20)]
    for a,b,h in(((9,yR),(9,Y),[(dc[0]-yR,dc[1]-yR,dc[2])]),((9,Y),(0,Y),()),((0,Y),(0,yR),()),((0,yR),(9,yR),g1)):k.run(a,b,0,BS,WM,1.,0,h,True);k.run(a,b,zc-.30,CORN,ST,1.)
    for y in(9.3,12.3):
        for x,s in((.09,1),(8.91,-1)):
            w.box((x,y,.16),(.30,.62,.32),WM,.9);w.box((x,y,1.66),(.18,.46,2.7),ST,1.2);w.box((x,y,3.06),(.26,.54,.10),ST,1.)
            w.box((x,y,3.16),(.32,.6,.1),ST,1.)
        k.vault('y',y-.24,y+.24,cc,cc,zc,Rc,ST,24,1.2,off=.10,lw=.5)
        for e in(-1,1):A=[math.pi*i/24 for i in range(25)];k.grid([[(cc-q*math.cos(t),y+e*.24,zc+(q-cc+Rc)*math.sin(t)) for q in(cc-.10,cc)] for t in A],[[(t*3,0),(t*3,.1)] for t in A],ST,lambda q,e=e:Vector((0,e,0)),False)
    # 女像柱門廊
    for i,x in enumerate((2.10,3.70,5.30,6.90)):
        with w.obj('柱座',0):k.lathe((x,14.95,0),[(.30,0),(.30,.05),(.26,.08),(.25,.22),(.28,.25),(.28,.29),(.0,.29)],WM,28)
        k.figure((x,14.95,.28),0,2.18,SM,i+3,label='女像柱',tri=3600)
        with w.obj('柱頭',0):k.lathe((x,14.95,2.42),[(.10,0),(.13,.05),(.20,.10),(.24,.13)],WM,24);w.box((x,14.95,2.585),(.52,.52,.07),WM,.9)
    w.box((4.5,15.30,2.70),(5.7,1.40,.16),ST,1.2);w.box((4.5,15.32,2.94),(5.6,1.36,.32),ST,1.2);w.box((4.5,15.28,3.16),(5.9,1.46,.12),ST,1.2)
    for a,b,o_ in(((1.7,14.64,2.80),(7.3,14.64,2.80),(0,-1,0)),((1.7,14.64,2.80),(1.7,Y,2.80),(-1,0,0)),((7.3,14.64,2.80),(7.3,Y,2.80),(1,0,0))):k.sweep([a,b],o_,Z3,[(0,0),(.02,.01),(.02,.27),(0,.28)],LAT if 0 else ORN,1.,1,False)
    with w.obj('金門',0):
        w.box((4.5,Y-.05,1.10),(1.30,.10,2.20),GO,.7);[w.box((4.5+sx*.31,Y-.115,z),(.50,.03,h),LAT,.5) for sx in(-1,1) for z,h in((.45,.70),(1.18,.62),(1.83,.50))];[w.lathe((4.5+sx*.05,Y-.16,1.05),[(.0,-.02),(.025,0),(.0,.02)],BR,12,col=False) for sx in(-1,1)]
    for s in(-1,1):w.box((4.5+s*.74,Y-.07,1.16),(.18,.16,2.32),WM,.9)
    w.box((4.5,Y-.07,2.38),(1.70,.18,.14),WM,.9)
    def plinth(x,y,sx,sy,h,L=WM,rot=0,label='展台'):
        with w.obj(label,rot):w.box((x,y,.05),(sx+.10,sy+.10,.10),L,.9,rot);w.box((x,y,h/2+.02),(sx,sy,h-.10),L,.9,rot);w.box((x,y,h-.035),(sx+.08,sy+.08,.07),L,.9,rot)
        return h
    # 勝利女神：站在船頭上，從大畫廊的門就看得到
    nx,ny=4.5,10.7
    with w.obj('船頭基座',0):
        w.box((nx,ny,.09),(1.9,2.5,.18),ST,1.2);w.box((nx,ny+.05,.26),(1.6,2.2,.16),ST,1.2)
        G=[]
        for i in range(9):
            t=i/8;y=ny+.95-2.0*t;hw=.56*(1-max(0,(t-.35)/.65)**1.8)+.03;G.append([(nx+hw*q*(1 if z>.5 else .72),y-(.16*z if t>.8 else 0),.34+.66*z) for q,z in((-1,0),(-1.04,.45),(-1,.55),(-1.06,1),(0,1.),(1.06,1),(1,.55),(1.04,.45),(1,0))])
        k.grid(G,[[(i*.25,j*.3) for j in range(9)] for i in range(9)],ST,lambda q:Vector((q.x-nx,-.05,q.z-.6)),False);G0=G[-1];k.grid([[p,(nx,p[1],p[2])] for p in G0],[[(p[0],p[2]),(nx,p[2])] for p in G0],ST,lambda q:Vector((0,-1,0)),False);G0=G[0];k.grid([[p,(nx,p[1],p[2])] for p in G0],[[(p[0],p[2]),(nx,p[2])] for p in G0],ST,lambda q:Vector((0,1,0)),False)
    k.figure((nx,ny+.05,.99),0,2.15,SM,21,False,6000,'勝利女神像',.10)
    with w.obj('石翅膀',0):
        for s in(-1,1):k.wing((nx,ny+.10,2.40),0,s,SM,1.12)
    # 牆邊雕像
    def on(name,x,y,rot,h,s,sx=.55,sy=.55,L=WM,tri=3000,label=None):
        z=plinth(x,y,sx,sy,h,L,rot)
        P(name,x,y,rot,z=z,s=s,tri=tri)
    on('marble_bust_01',.52,9.3+.0,90,1.0,1.35) if 0 else None
    on('lion_head',.62,12.35+.0,90,.95,1.5,.62,.62,KM);on('horse_head',8.40,11.0,-90,.95,1.5,.55,.62,KM);on('bull_head',8.40,8.0,-90,.95,1.35,.62,.62,KM);on('gothic_statue',.75,13.9,75,.55,1.35,.95,.95,ST,4200);on('horse_statue_01',.62,6.45,120,1.05,2.0,.5,.5,PM,3000);on('marble_bust_01',8.42,6.5,-120,1.15,1.45,.5,.5,PM,3200)
    k.figure((8.35,12.3,.52),-90,1.7,SM,33,tri=3600,label='女神石像');plinth(8.35,12.3,.62,.62,.52)
    # 大石盆
    with w.obj('大石盆',0):k.lathe((2.0,7.75,0),[(.30,0),(.30,.10),(.20,.14),(.12,.28),(.12,.44),(.20,.52),(.50,.62),(.68,.74),(.74,.80),(.70,.81),(.60,.75),(.30,.66),(.0,.64)],GR,36,.9)
    def bench(x,y,rot,L=WM,ln=1.5):
        with w.obj('石長椅',rot):
            c,s_=math.cos(math.radians(rot)),math.sin(math.radians(rot));w.box((x,y,.41),(ln,.44,.08),L,.9,rot)
            for u in(-ln*.36,ln*.36):w.box((x+c*u,y+s_*u,.19),(.14,.36,.38),L,.9,rot)
    bench(6.9,8.6,90);bench(2.2,12.9,0)
    # ===== 金色長廊 =====
    za=3.7;Ra=1.75;ca=12.;ba=2.7;xa,xb=9.3,14.7;g2=[(11.3-9.3,12.7-9.3,H_)];de=[(ds[0]-yR,ds[1]-yR,ds[2])];dw=[(Y-dc[1],Y-dc[0],dc[2])];zn=(.75,3.3);nw=(10.7,13.3)
    k.wall((xb,yR),(xb,Y),0,za,IV,1.4,de);k.wall((xa,Y),(xa,yR),0,za,IV,1.4,dw);k.wall((xa,yR),(xb,yR),0,za,IV,1.4,g2)
    k.wall((xb,Y),(nw[1],Y),0,za,IV,1.4);k.wall((nw[0],Y),(xa,Y),0,za,IV,1.4);k.wall((nw[1],Y),(nw[0],Y),0,zn[0],IV,1.4);k.wall((nw[1],Y),(nw[0],Y),zn[1],za,IV,1.4)
    window((nw[1],Y),(-1,0),(0,-1),nw[1]-nw[0],*zn,IV,4,4);w.light('AREA',(12.,Y+.14,sum(zn)/2),420,(.86,.92,1.),nw[1]-nw[0]-.2,(-90,0,0),zn[1]-zn[0]-.15)
    DADO=[(0,0),(.05,0),(.05,.13),(.02,.17),(.02,.70),(.04,.72),(.06,.78),(0,.80)]
    for a,b,h in(((xb,yR),(xb,Y),de),((xb,Y),(xa,Y),()),((xa,Y),(xa,yR),dw),((xa,yR),(xb,yR),g2)):k.run(a,b,0,DADO,IV,1.,0,h,True);k.run(a,b,.66,[(.02,0),(.045,.01),(.07,.05),(.07,.12),(.0,.13)],ORN,1.,1,h);k.run(a,b,za-.30,CORN,GO,1.);k.run(a,b,za-.62,[(0,0),(.03,.01),(.03,.30),(0,.31)],ORN,1.,1)
    # 鍍金壁柱與牆板
    def pil(x,y,n):
        n=Vector((*n,0));d=Vector((-n.y,n.x,0));rot=math.degrees(math.atan2(d.y,d.x));w.box(Vector((x,y,1.95))+n*.03,(.30,.06,2.3),IV,1.,rot,col=False);b=Vector((x,y,.82))+n*.06
        k.sweep([b,b+Z3*2.24],n,d,[(0,-.11),(.018,-.10),(.018,.10),(0,.11)],ORN,1.,1,False);w.box(Vector((x,y,3.04))+n*.05,(.38,.10,.10),GO,.5,rot,col=False)
    py=[6.25,8.35,10.45,12.55]
    for y in py+[15.35]:pil(xa,y,(1,0));pil(xb,y,(-1,0))
    PF=[(0,0),(.0,.014),(.35,.030),(.65,.030),(1.,.012),(1.,0)]
    for y,L_,R_ in((7.3,'officer','mezzetin'),(9.4,None,None),(11.5,'rembrandt','lippi')):
        for x,n,key in((xa,(1,0,0),L_),(xb,(-1,0,0),R_)):
            if key:k.frame((x,y,2.0),n,1.42 if key!='rembrandt' else 1.36,key,label=TT[key],fw=.12)
            else:k.frame((x,y,1.98),n,1.95,'-',1.25,'鍍金牆板',.10,prof=PF,back=LAT,col=False)
            
    for y in(7.3,9.4,11.5):
        for x,n in((xa,(1,0,0)),(xb,(-1,0,0))):k.frame((x+n[0]*.02,y,.42),n,.34,'-',1.3,'鍍金牆板',.05,prof=PF,back=LAT,col=False)
    # 天花板：畫＋金框
    k.vault('y',yR,Y,ca,ba,za,Ra,COG,24,1.35,lw=.55);k.lun('y',yR,ca,ba,za,Ra,IV,(0,1,0));k.lun('y',Y,ca,ba,za,Ra,IV,(0,-1,0));t0,t1=math.radians(52),math.radians(128)
    for a,b,key in((6.5,9.2,'aurora'),(9.6,12.5,'ovalA'),(12.9,15.6,'ovalB')):
        i,u0,v0,u1,v1,_=k.am[key];k.vault('y',a,b,ca,ba,za,Ra,k.al[i],12,1.,t0,t1,lw=.7,uv=(u0,v0,u1,v1),off=.03)
        A=[t0+(t1-t0)*j/12 for j in range(13)];pr=[(0,0),(.05,.01),(.07,.08),(.05,.15),(0,.16)];nn=[Vector((math.cos(t),0,-math.sin(t))) for t in A];pp=lambda y:[(ca-(ba-.02)*math.cos(t),y,za+(Ra-.02)*math.sin(t)) for t in A]
        k.sweep(pp(a-.10),nn,(0,1,0),pr,ORN,1.,1,False);k.sweep(pp(b-.06),nn,(0,1,0),pr,ORN,1.,1,False)
        for t,sg in((t0,1),(t1,-1)):n_=Vector((math.cos(t),0,-math.sin(t)));tv=Vector((math.sin(t),0,math.cos(t)))*sg;p0=Vector((ca-(ba-.02)*math.cos(t),0,za+(Ra-.02)*math.sin(t)));k.sweep([p0+Vector((0,a-.08,0)),p0+Vector((0,b+.08,0))],n_,tv,[(q,r-.08) for q,r in pr],ORN,1.,1,False)
    # 展示櫃
    def vitrine(x,y,ln,wd,items):
        with w.obj('鍍金展示櫃',90):
            h=.84;w.box((x,y,h-.03),(wd,ln,.06),GO,.6);w.box((x,y,h+.012),(wd-.08,ln-.08,.024),PG,.6)
            for a,b,o_ in(((-1,-1),(1,-1),(0,-1,0)),((-1,1),(1,1),(0,1,0)),((-1,-1),(-1,1),(-1,0,0)),((1,-1),(1,1),(1,0,0))):k.sweep([(x+a[0]*wd*.47,y+a[1]*ln*.47,h-.27),(x+b[0]*wd*.47,y+b[1]*ln*.47,h-.27)],o_,Z3,[(-.02,0),(.02,.02),(.03,.10),(.02,.19),(.05,.22)],ORN,1.,1)
            for sx in(-1,1):
                for sy in(-1,0,1):k.lathe((x+sx*wd*.42,y+sy*ln*.43,0),[(.0,0),(.05,.0),(.062,.04),(.04,.08),(.028,.12),(.036,.2),(.062,.34),(.07,.44),(.045,.50),(.05,.54),(.078,.60)],ORN,14,.3)
            for sy in(-1,1):k.beam((x-wd*.42,y+sy*ln*.43,.10),(x,y+sy*ln*.18,.16),.05,GO);k.beam((x+wd*.42,y+sy*ln*.43,.10),(x,y+sy*ln*.18,.16),.05,GO)
            k.beam((x,y-ln*.18,.16),(x,y+ln*.18,.16),.055,GO);k.lathe((x,y,.10),[(.0,0),(.05,.02),(.08,.08),(.05,.14),(.03,.2),(.05,.24),(.0,.30)],ORN,16,.3)
        with w.obj('玻璃罩框',90):
            t=.022;z1=1.58
            for sx in(-1,1):
                for sy in(-1,0,1):w.box((x+sx*(wd/2-.05),y+sy*(ln/2-.05),(h+z1)/2),(t,t,z1-h),BR,.5,bev=0)
                w.box((x+sx*(wd/2-.05),y,z1),(t,ln-.08,t),BR,.5,bev=0)
            for sy in(-1,0,1):w.box((x,y+sy*(ln/2-.05),z1),(wd-.08,t,t),BR,.5,bev=0)
        for f in items:f(x,y,h+.024)
    def crown(x,y,z,s=1.):
        with w.obj('皇冠',0):
            r=.095*s;k.lathe((x,y,z),[(r*.98,0),(r*1.04,.002),(r*1.05,.034*s),(r*.97,.036*s)],ORN,30,.16,col=False);k.lathe((x,y,z+.002),[(r*.95,0),(r*.95,.05*s),(r*.8,.085*s),(r*.4,.105*s),(0,.108*s)],VV,20,.3,col=False)
            for i in range(8):a=i*math.tau/8;c_,s_=math.cos(a),math.sin(a);k.beam((x+r*c_,y+r*s_,z+.03*s),(x+r*1.12*c_,y+r*1.12*s_,z+.085*s),.018*s,GO,col=False);w.lathe((x+r*1.13*c_,y+r*1.13*s_,z+.092*s),[(0,-.011*s),(.011*s,0),(0,.011*s)],GO,8,col=False)
            for i in range(4):
                a=i*math.pi/4;L_=[(x+r*1.0*math.cos(a)*math.cos(t),y+r*1.0*math.sin(a)*math.cos(t),z+.05*s+.10*s*math.sin(t)) for t in [math.pi*j/8 for j in range(9)]]
                for p,q in zip(L_,L_[1:]):k.beam(p,q,.010*s,GO,col=False)
            w.lathe((x,y,z+.165*s),[(0,-.018*s),(.018*s,0),(0,.018*s)],GO,12,col=False)
    pp=lambda n,dx,dy,rot,s,tri=1400,**q:(lambda x,y,z:P(n,x+dx,y+dy,rot,z=z,s=s,tri=tri,col=False,**q))
    vitrine(12.,8.6,2.3,1.05,[lambda x,y,z:crown(x,y-.05,z,1.35),pp('brass_goblets',.12,-.72,20,1.),pp('brass_vase_02',-.24,-.62,60,.9),pp('brass_vase_03',.22,.55,0,.75),pp('brass_vase_04',-.18,.78,90,.8),pp('brass_candleholders',-.16,.38,75,.55,2200)])
    vitrine(12.,12.4,2.3,1.05,[lambda x,y,z:crown(x+.1,y+.62,z,1.1),pp('ornate_medieval_dagger',-.12,-.2,90,1.,rx=0),pp('kite_shield',.0,-.75,0,.5,1200),pp('dutch_ship_medium',.0,.12,90,.05,2600),pp('ceramic_vase_04',.28,-.35,0,.7,900),pp('brass_vase_01',-.22,.75,0,.45)])
    gt=lambda D:np.clip((D.mean(2,keepdims=True)*1.5+.55)*np.array([1.,.74,.38]),0,1)
    CN=w.layer('console',False,AS+'m/ClassicConsole_01/textures/ClassicConsole_01_diff_1k.jpg',AS+'m/ClassicConsole_01/textures/ClassicConsole_01_nor_gl_1k.jpg',.36,1.,gt)
    for x,r_ in((xa+.31,90),(xb-.31,-90)):
        o=P('ClassicConsole_01',x,9.4,r_,s=.9,tri=4000)
        for i in range(len(o.data.materials)):o.data.materials[i]=w.mat(CN)
    P('brass_candleholders',xa+.30,9.4,90,z=.855,s=.9,tri=2600,col=False);P('mantel_clock_01',xb-.30,9.4,-90,z=.855,s=1.5,tri=2400,col=False)
    for y in(7.6,13.6):P('Chandelier_03',12.,y,0,z=2.55,s=1.1,tri=5200,col=False);w.light('POINT',(12.,y,2.55),150,(1.,.80,.55),.25)
    # ===== 獅身人面像地窖 =====
    zs=1.9;Rs=2.7;cs=19.5;bs=4.5;g3=[(18.75-15,20.25-15,H_)]
    k.wall((24,yR),(24,Y),0,zs,SB,1.9);k.wall((15,Y),(15,yR),0,zs,SB,1.9,[(Y-ds[1],Y-ds[0],ds[2])]);k.wall((24,Y),(15,Y),0,zs,SB,1.9)
    # 門比拱腳高：牆做到門頂，上面用半圓牆的左右兩塊補
    k.wall((15,yR),(24,yR),0,zs,SB,1.9,[(18.75-15,20.25-15,zs+1)])
    A=np.linspace(0,math.pi,29);cx=[cs-bs*math.cos(t) for t in A];zz=[zs+Rs*math.sin(t) for t in A]
    xs=sorted({*[round(x,4) for x in cx],18.75,20.25});zt=lambda x:zs+Rs*math.sqrt(max(0,1-((x-cs)/bs)**2))
    for a,b in zip(xs,xs[1:]):
        lo=H_ if a>=18.74 and b<=20.26 else zs;k.grid([[(a,yR,lo),(a,yR,zt(a))],[(b,yR,lo),(b,yR,zt(b))]],[[(a/1.9,lo/1.9),(a/1.9,zt(a)/1.9)],[(b/1.9,lo/1.9),(b/1.9,zt(b)/1.9)]],SB,lambda q:Vector((0,1,0)),False)
    k.lun('y',Y,cs,bs,zs,Rs,SB,(0,-1,0),1.9);k.vault('y',yR,Y,cs,bs,zs,Rs,SB,28,1.9,lw=.75)
    for y in(9.0,13.0):
        k.vault('y',y-.3,y+.3,cs,bs,zs,Rs,SB,24,1.9,off=.14,lw=.6)
        for e in(-1,1):B=[math.pi*i/24 for i in range(25)];k.grid([[(cs-q*math.cos(t),y+e*.3,zs+(q-bs+Rs)*math.sin(t)) for q in(bs-.14,bs)] for t in B],[[(t*3,0),(t*3,.1)] for t in B],SB,lambda q,e=e:Vector((0,e,0)),False)
        if y<13:
            for x in(15.07,23.93):w.box((x,y,zs/2),(.14,.6,zs),SB,1.9)
        else:w.box((23.93,y,zs/2),(.14,.6,zs),SB,1.9)
    w.box((cs,11.1,.19),(1.95,4.7,.38),SF,1.6)
    k.sculpt(sphinx(),.0125,15000,GR,.9,(cs,11.1,.38),0,1.06,'獅身人面像',3)
    # 彩繪人形棺
    def coffin(x,y,rot,L,H=1.95,z=.18):
        plinth(x,y,.85,.6,z,SF,rot,'展台');M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z');Kz=[0,.03,.08,.35,.60,.72,.78,.815,.86,.92,.97,1.];Kw=[.17,.20,.205,.20,.245,.262,.235,.135,.128,.125,.09,.01];nz,nx_=44,18;G,U,B=[],[],[]
        for i in range(nz+1):
            t=i/nz;hw=float(np.interp(t,Kz,Kw))*H*.78;r,u,b=[],[],[]
            for j in range(nx_+1):
                q=j/nx_*2-1;d=.21*(1-abs(q)**3)**.5*float(np.interp(t,[0,.06,.09,.5,.76,.80,.9,1.],[1.5,1.5,.9,.95,1.05,.8,1.0,.2]))
                if .80<t<.97:d+=.035*math.exp(-(q/.22)**2-((t-.875)/.018)**2)+.05*math.exp(-(q/.75)**4-((t-.88)/.06)**4)
                p=M@Vector((q*hw,-d,t*H));r.append(p);u.append((.5+q*hw/(H*.42*1.0),t));b.append(M@Vector((q*hw,.17,t*H)))
            G.append(r);U.append(u);B.append(b)
        n=M.to_3x3()@Vector((0,-1,0))
        with w.obj('彩繪人形棺',rot):k.grid(G,U,L,lambda q:n);k.grid(B,[[(a[0]*.1+.02,a[1]) for a in u] for u in U],L,lambda q:-n);[k.grid([[g[e],b[e]] for g,b in zip(G,B)],[[(.02,u[0][1]),(.08,u[0][1])] for u in U],L,lambda q,s=s:M.to_3x3()@Vector((s,0,0))) for e,s in((0,-1),(-1,1))]
    coffin(23.45,7.3,-90,C1);coffin(23.45,10.3,-90,C2);coffin(23.45,11.6,-90,C1,1.8);coffin(15.55,10.4,90,C2,1.85);coffin(15.55,7.3,90,C1,1.75)
    def obelisk(x,y,h=1.75):
        with w.obj('方尖碑',0):
            w.box((x,y,.12),(.62,.62,.24),SF,1.2);a,b=.20,.135
            for i in range(4):
                R=Matrix.Rotation(i*math.pi/2,3,'Z');o_=Vector((x,y,.24));V=[o_+R@Vector(v) for v in((-a,-a,0),(a,-a,0),(b,-b,h),(-b,b*-1,h),(0,0,h+.24))];w.mesh(V,[(0,1,2,3)],[(0,0),(.3334,0),(.3334,h/1.1),(0,h/1.1)],GL);w.mesh([V[3],V[2],V[4]],[(0,1,2)],[(0,0),(.3,0),(.15,.3)],GO)
    obelisk(17.6,7.0);obelisk(21.4,7.0)
    # 石棺、刻字石板、罐架
    with w.obj('石棺',0):
        w.box((cs,15.05,.09),(2.6,1.2,.18),SF,1.3)
        for a,b in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))):p,q=Vector((cs+a[0]*1.12,15.05+a[1]*.47,.18)),Vector((cs+b[0]*1.12,15.05+b[1]*.47,.18));d=q-p;w.mesh([p,q,q+Z3*.78,p+Z3*.78],[(0,1,2,3)],[(0,0),(0,d.length),(.78,d.length),(.78,0)],GL)
        w.box((cs,15.05,1.02),(2.34,1.04,.12),GR,.9);w.box((cs,15.05,1.12),(2.1,.80,.09),GR,.9)
    def slab(x,y,rot,wd,h,u):
        with w.obj('刻字石碑',rot):
            M=Matrix.Translation((x,y,.12))@Matrix.Rotation(math.radians(rot),4,'Z');w.box((x,y,.06),(wd+.16,.34,.12),SF,1.,rot);T_=[math.pi*i/10 for i in range(11)];O=[(-wd/2,0),(wd/2,0)]+[(wd/2*math.cos(t),h-wd*.35+wd*.35*math.sin(t)) for t in T_];n_=len(O);V=[M@Vector((a,-.07,b)) for a,b in O]+[M@Vector((a,.07,b)) for a,b in O];uv=[(u+a/1.05,b/1.05) for a,b in O];F=[tuple(range(n_)),tuple(range(2*n_-1,n_-1,-1))]+[(i,i+n_,(i+1)%n_+n_,(i+1)%n_) for i in range(n_)];U=uv+uv[::-1]+[(.01,.01)]*(4*n_);w.mesh(V,F,U,GL)
    slab(16.2,12.0,60,.9,1.5,.1);slab(23.3,14.6,-60,1.0,1.65,.45);slab(16.3,15.2,30,.8,1.3,.7)
    for x,y,n,hh,sd in((22.3,Y,(0,-1,0),.85,0),(17.2,Y,(0,-1,0),.85,0)):k.frame((x,y,1.45),n,hh,'-',.95,'莎草紙畫',.05,L=WD,prof=PF,back=PAP,col=False)
    def jar(c,x=0,y=0,z=0):
        GL_=w.layer("alab",False,*(lambda g:(g[0],g[1]))(gen("alab",lambda:pt.marble("#dcc49a","#a07f50","#efe0c2",9,k=.8))),r=.35);w.lathe((x,y,z),[(0,0),(.085,0),(.095,.02),(.125,.14),(.135,.22),(.115,.28),(.085,.30),(.08,.31)],GL_,22,coll=c);w.lathe((x,y,z+.31),[(.088,0),(.09,.02),(.075,.05),(.082,.09),(.078,.13),(.05,.165),(.0,.175)],GL_,20,coll=c)
        for s in(-1,1):k.beam((x+.0,y+s*.045,z+.44),(x-.01,y+s*.06,z+.56),.035,GL_,coll=c)
        [k.beam((x+a_,y,z+.40-a_*.1),(x+a_+.035,y,z+.397-a_*.1),t_,GL_,coll=c,t2=t_) for a_,t_ in((.05,.062),(.08,.050),(.11,.038))]
    for i,y in enumerate((7.9,8.5)):pass
    # 地窖的燈：貼地往上打，中間一盞照臉
    for x,y,p in((17.6,9.0,55),(21.4,9.0,55),(17.4,13.0,45),(21.6,13.0,45),(15.6,8.6,26),(23.4,8.7,30),(23.3,13.2,26)):w.light('POINT',(x,y,.22),p*.55,(1.,.92,.80),.10)
    w.light('SPOT',(19.5,7.2,3.9),900,(1.,.95,.86),.12,(50,0,0),spot=54);w.light('AREA',(19.5,14.2,4.2),95,(1.,.92,.80),1.6)
    # 女像柱廳與女神的補光
    w.light('SPOT',(4.5,7.0,5.0),420,(1.,.92,.80),.2,(50,0,0),spot=50);w.light('AREA',(4.5,13.2,5.0),130,(1.,.92,.82),2.2);w.light('AREA',(4.5,15.6,2.5),26,(1.,.72,.36),1.1,(0,0,0),.4)
    w.light('SUN',(0,0,8),15,(1.,.78,.52),.012,(52,0,-128));w.sky((.5,.6,.8),0.)
    # ===== 大畫廊的畫與椅子 =====
    sw,nw_,FY=(0,1,0),(0,-1,0),{}
    def stack(x,side,L):
        z=.90
        for key,h in L:k.frame((x,0 if side=='s' else yN,z+h/2+.13),sw if side=='s' else nw_,h,key,label=TT[key]);z+=h+.35
        if z>z0-.35:print('!! 掛太高',x,side,z)
    for c,L_,(bk,bh),R_ in((3.75,(('sanmarco',.92),('fortune',1.0)),('sabine',1.95),(('meal',.88),('lute',1.05))),(12.,(('steen',1.05),('hay',.86)),('samson',2.0),(('third',.88),('general',1.08))),(20.25,(('whalers',.9),('rest',1.05)),('socrates',1.85),(('toledo',1.02),('bubble',.95)))):
        stack(c-2.52,'s',L_);k.frame((c,0,2.25),sw,bh,bk,label=TT[bk],fw=.17);stack(c+2.52,'s',R_)
    stack(1.0,'n',(('singer',1.1),('vermeer',.85)));k.frame((2.72,yN,2.2),nw_,1.95,'rubens',label=TT['rubens'],fw=.15);k.frame((6.45,yN,2.2),nw_,2.0,'lavo',label=TT['lavo'],fw=.15);k.frame((9.9,yN,2.2),nw_,2.05,'louis',label=TT['louis'],fw=.16);k.frame((14.1,yN,2.2),nw_,2.05,'farren',label=TT['farren'],fw=.15);k.frame((17.65,yN,2.2),nw_,1.95,'lady',label=TT['lady'],fw=.14);stack(21.5,'n',(('pitcher',.9),('magdalen',1.05)));k.frame((23.05,yN,2.15),nw_,1.85,'memling',label=TT['memling'],fw=.13)
    k.frame((0,cy,2.25),(1,0,0),1.9,'horse',label=TT['horse'],fw=.19);k.frame((X,cy,2.25),(-1,0,0),2.05,'crown',label=TT['crown'],fw=.18)
    def sofa(x,y):
        with w.obj('紅絨圓沙發',0):
            sc=lambda a,n,d:1+d*(abs(math.cos(a*n/2))-.6);R=[(0,.80,0,.0),(.10,.80,0,.0),(.105,.93,8,.05),(.20,1.0,8,.07),(.33,1.02,8,.07),(.40,.97,8,.06),(.43,.85,8,.04),(.415,.52,8,.03),(.42,.44,8,.03),(.50,.43,8,.06),(.62,.40,8,.09),(.70,.35,8,.09),(.745,.27,8,.06),(.76,.15,8,.02),(.755,.0,0,0)]
            o=k.radial((x,y,0),[(z,(lambda r,n,d:lambda a:(r*sc(a,n,d)*math.cos(a),r*sc(a,n,d)*math.sin(a)) if n else (r*math.cos(a),r*math.sin(a)))(r,n,d)) for z,r,n,d in R],VV,64,.45);me=o.data
            for p in me.polygons:p.use_smooth=True
    for x in(3.9,12.,20.1):sofa(x,cy)
    for x,y in((8.,cy),(16.,cy)):plinth(x,y,.7,.7,.62,KM);P('antique_ceramic_vase_01',x,y,0,z=.62,s=1.9,tri=2800)
    for x in(.62,X-.62):
        for y in(.75,yN-.75):plinth(x,y,.46,.46,1.05,PM);P('marble_bust_01' if (x<1)==(y<1) else 'brass_vase_03',x,y,(90 if x<1 else -90)+(20 if y<1 else -20)*(1 if x>1 else -1),z=1.05,s=1.3 if (x<1)==(y<1) else 1.5,tri=2600)
    for x,y,r_ in((.35,.35,0),(23.7,5.3,0)):pass
    P('security_camera_01',.12,yR+.12,45,z=3.0,s=1.,tri=900,col=False);P('security_camera_01',X-.12,.12,-135,z=3.3,s=1.,tri=900,col=False)
    # ===== 可變身的道具 =====
    p=w.prop
    def rope(c):
        for x in(-.55,.55):
            w.lathe((x,0,0),[(0,.0),(.15,.0),(.155,.012),(.14,.03),(.03,.05),(.022,.07),(.020,.80),(.03,.81),(.034,.84),(.022,.86),(.03,.885),(.022,.91),(0,.915)],BR,20,coll=c)
        L_=[(-.55+1.1*i/14,0,.83-.26*(1-(i/7-1)**2)) for i in range(15)];s_=7;P_=[[(q[0],q[1]+.024*math.cos(a),q[2]+.024*math.sin(a)) for a in [j*math.tau/s_ for j in range(s_+1)]] for q in L_];k.grid(P_,[[(i*.2,j*.03) for j in range(s_+1)] for i in range(15)],VV,lambda q:Vector((0,q.y,q.z-(.83-.26*(1-(q.x/.55)**2)))),coll=c)
    def easel(c):
        for a,b in(((-.30,-.16,0),(-.05,.0,1.55)),((.30,-.16,0),(.05,.0,1.55)),((0,.48,0),(0,.02,1.45))):k.beam(a,b,.045,WD,c,.03)
        k.beam((-.34,-.16,.62),(.34,-.16,.62),.05,WD,c,.05);n=Vector((0,-.96,.10)).normalized();u=Vector((0,.10,.96)).normalized();o_=Vector((-.36,-.165,.66));e=Vector((.72,0,0));w.mesh([o_,o_+e,o_+e+u*.82,o_+u*.82],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],SKT,coll=c);b=-n*.03;V=[o_,o_+e,o_+e+u*.82,o_+u*.82];w.mesh(V+[v+b for v in V],[(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],[(0,0),(0,1),(1,1),(1,0)]+[(.0,.0),(.03,0),(.03,.7),(0,.7)]*4,PG,coll=c)
    def board(c):
        w.lathe((0,0,0),[(0,0),(.19,0),(.19,.012),(.02,.03),(.018,.9),(0,.9)],DK,20,coll=c);a=Vector((-.26,-.16,.86));e=Vector((.52,0,0));u=Vector((0,.30,.24));w.mesh([a,a+e,a+e+u,a+u],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],LB,coll=c);d=Vector((0,.014,-.02));V=[a,a+e,a+e+u,a+u];w.mesh(V+[v+d for v in V],[(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],[(0,0),(0,1),(1,1),(1,0)]*5,DK,coll=c)
    F_=lambda n,L_,label,fn:p(n,L_,1.,label=label,make=k.made(fn))
    F_('rope',[(3.75,.62,0),(12.,.62,0),(20.25,.62,0),(1.0,4.2,90),(4.5,8.9,0),(19.5,8.2,0),(2.9,cy-1.6,20)],'紅絨圍欄',rope);F_('easel',[(6.2,4.5,20),(10.3,1.2,160),(21.6,4.4,-15),(2.9,14.0,30)],'畫架',easel);F_('board',[(5.9,4.9,0),(13.4,4.9,0),(17.7,8.2,0),(10.2,6.5,-20),(6.2,6.6,150)],'導覽牌',board);F_('jar',[(22.2,15.4,-90),(16.9,8.0,20),(22.7,8.7,180),(17.5,14.6,-60)],'獸首罐',jar)
    p('marble_bust_01',[(7.3,12.9,-30),(15.2,.9,120),(10.0,15.4,60)],1.35,tri=3000,label='石膏像');p('brass_vase_01',[(14.2,15.3,0),(9.2,.75,0),(23.3,4.6,0)],1.15,tri=2200,label='銅花瓶');p('antique_ceramic_vase_01',[(14.2,6.5,0),(16.9,.7,0),(1.0,15.3,40)],1.5,tri=2400,label='青花瓷瓶');p('WetFloorSign_01',[(6.4,2.0,35),(12.9,10.6,10),(3.2,9.0,70)],1.,label='小心地滑')
    p('Ottoman_01',[(5.6,3.7,20),(14.1,2.3,-10),(18.0,2.0,40),(10.1,10.7,90)],.8,tri=2000,label='皮腳凳');p('folding_wooden_stool',[(6.6,3.8,-20),(10.8,1.7,70),(22.0,3.8,15)],1.,tri=1400,label='摺疊凳');p('potted_plant_02',[(.6,cy+.9,0),(23.4,cy-.9,40),(9.75,6.4,90),(7.9,15.4,0)],1.05,tri=5200,label='盆栽');p('metal_trash_can',[(7.0,5.2,0),(15.0,.4,0),(8.5,14.8,0)],.8,tri=1500,label='垃圾桶')
    p('GreenChair_01',[(14.2,10.6,-90),(17.0,5.0,180),(1.0,8.95,80),(22.9,.75,0)],.85,tri=2800,label='管理員椅');p('lion_head',[(16.0,13.6,100),(6.4,15.4,0),(13.9,14.9,-30)],1.2,tri=2800,label='銅獅頭');p('carved_wooden_elephant',[(21.6,15.6,10),(16.5,10.0,60),(5.6,6.3,-30)],2.2,tri=2200,label='木象');p('korean_fire_extinguisher_01',[(8.75,5.3,180),(15.3,6.2,40),(8.7,10.0,-90)],1.,tri=1600,label='滅火器')
    p('',[],1.,key='tool',make=w.tool)
    w.exp=0.;w.env=(12.,2.8,1.7);w.spawn=(12.,4.3);return w
TT=dict(horse='名畫《馬市》',sanmarco='名畫《聖馬可廣場》',crown='名畫《聖母加冕》',bubble='名畫《吹泡泡》',third='名畫《三等車廂》',rest='名畫《逃往埃及途中》',socrates='名畫《蘇格拉底之死》',lavo='名畫《拉瓦節夫婦》',toledo='名畫《托雷多風景》',samson='名畫《參孫被擒》',fortune='名畫《算命師》',magdalen='名畫《懺悔的抹大拉》',officer='名畫《軍官像》',farren='名畫《法倫小姐》',lippi='名畫《窗邊男女》',singer='名畫《西班牙歌手》',lady='名畫《女士與鸚鵡》',meal='名畫《午後點心》',hay='名畫《乾草堆》',sabine='名畫《劫奪薩賓婦女》',rembrandt='名畫《林布蘭自畫像》',general='名畫《將軍像》',louis='名畫《少年路易十五》',memling='名畫《天使報喜》',rubens='名畫《魯本斯一家》',steen='名畫《露台歡宴》',whalers='名畫《捕鯨船》',vermeer='名畫《少女習作》',pitcher='名畫《持水壺的女子》',mezzetin='名畫《梅澤坦》',lute='名畫《彈魯特琴的人》')
VW=[((22.8,cy_,1.5),(4,2.6,1.9)) for cy_ in(3.6,)]+[((4.5,6.3,1.5),(4.5,15,1.8)),((12.,6.3,1.45),(12.,15,1.9)),((19.5,6.4,1.5),(19.5,12,1.5)),((1.2,1.0,1.4),(12,4.4,1.6)),((7.8,14.2,1.6),(2.5,8,1.6)),((13.9,15.2,1.4),(11,7,1.6)),((22.9,14.9,1.5),(17,8,1.0)),((4.5,3.4,.5),(4.5,11,2.0))]
if __name__=='__main__':
    t=time.time() if 'time' in globals() else 0;w=build();print('層',len(w.lay),'大',sum(L.big for L in w.lay.values()),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons),'道具',len(w.inst));D={}
    for o in w.static:n=o.data.name.split('.')[0]+'/'+(w.objs[o['g']-1]['name'] if o['g'] else '-');D[n]=D.get(n,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print(sorted(D.items(),key=lambda x:-x[1])[:26])
    for i in (sys.argv[1] if len(sys.argv)>1 else '0123'):w.preview(ROOT+f'/m2_{i}.jpg',*VW[int(i)],fov=88,spp=48,res=(960,600),exp=w.exp)
