# 小場地：場景蓋好以後只留一個長方形範圍，切口補牆、門洞裝上關著的門。bake.py mNs 會呼叫
from hk import *
import bmesh
# keep=(x0,y0,x1,y1)；wood 門板用的貼圖；wall 整面補牆用的貼圖（沒寫＝切在原本的牆裡，只補門洞）
CUT={
 'm2':dict(keep=(0,0,24,5.76),spawn=(12.,4.3),env=(12.,2.8,1.7)),
 'm3':dict(keep=(0,0,14.72,17.2),spawn=(10.4,2.2),env=(9.,6.,3.),wall='fac'),
 'm4':dict(keep=(18.15,0,28,18),spawn=(21.3,9.3),env=(23.,9.6,2.)),
 'm5':dict(keep=(0,0,30,9.05),spawn=(12.,3.6),env=(15.,4.5,2.)),
 'm6':dict(keep=(0,0,17.12,12.66),spawn=(9.6,2.),env=(9.6,6.,1.6),col=((.74,.77,.80),(.82,.84,.86))),
 'm7':dict(keep=(0,0,18.2,11.12),spawn=(9.,1.7),env=(9.,4.2,1.6)),
}
def crop(w,m):
    c=CUT[m];x0,y0,x1,y1=c['keep'];pl=[(a,s,v) for a,s,v,f in((0,1,x0,x0>.01),(0,-1,x1,x1<w.X-.01),(1,1,y0,y0>.01),(1,-1,y1,y1<w.Y-.01)) if f]   # 軸、朝內方向、位置
    bpy.context.view_layer.update();inn=lambda p,e=0.:all(s*(p[a]-v)>-e for a,s,v in pl)
    bb=lambda o:np.array([list(o.matrix_world@Vector(q)) for q in o.bound_box]);G={}
    for o in w.static:
        if o.get('g') and not o.get('sky'):G.setdefault(o['g'],[]).append(bb(o))
    G={k:(np.concatenate(v).min(0),np.concatenate(v).max(0)) for k,v in G.items()};keep=[];nd=nb=0
    for o in w.static:
        if o.get('sky'):keep.append(o);continue
        B=bb(o);lo,hi=B.min(0),B.max(0);g=G.get(o.get('g',0));out=any((hi[a]<=v+.012) if s>0 else (lo[a]>=v-.012) for a,s,v in pl);cr=[(a,s,v) for a,s,v in pl if lo[a]<v-.012 and hi[a]>v+.012]
        if not out and cr:
            if g is not None and all(g[1][a]-g[0][a]<1.6 for a,_,_ in cr) or 'LMU' in o.data.uv_layers:q=(g[0]+g[1])/2 if g is not None else (lo+hi)/2;out=not inn(q)
            else:
                Mi=o.matrix_world.inverted();b=bmesh.new();b.from_mesh(o.data)
                for a,s,v in cr:
                    p=Vector((0,0,0));p[a]=v;n=Vector((0,0,0));n[a]=-s;bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=Mi@p,plane_no=(o.matrix_world.to_3x3().transposed()@n).normalized(),clear_outer=True)
                o.data=o.data.copy();b.to_mesh(o.data);b.free();nb+=1;out=not len(o.data.polygons)
        if out:nd+=1;bpy.data.objects.remove(o);continue
        keep.append(o)
    w.static[:]=keep;I=[(k,o) for k,o in w.inst if inn(o.location,-.05)]
    for k,o in w.inst:
        if not inn(o.location,-.05):bpy.data.objects.remove(o)
    w.inst[:]=I;us={k for k,_ in I};
    for k in list(w.props):
        if k not in us and k!='tool':del w.props[k]
    for o in list(w.S.objects):
        if o.type=='LIGHT' and o.data.type!='SUN' and not inn(o.location,.05):bpy.data.objects.remove(o)
    print('裁切：丟掉',nd,'切開',nb,'剩',len(keep),'道具',len(I),flush=True)
    # ---- 切口 ----
    w.spawn=c['spawn'];w.env=c['env'];w.cur=None;DW=w.layer('crop_door',False,c.get('col',((.30,.20,.13),0))[0],r=.5);PN=w.layer('crop_pan',False,c['col'][1] if 'col' in c else (.36,.25,.165),r=.45);BRS=w.layer('crop_brass',False,(.78,.60,.30),r=.35,m=1.)
    bpy.context.view_layer.update();T=[]
    for o in w.static:
        if o.get('sky'):continue
        me=o.data;me.calc_loop_triangles();R=np.array(o.matrix_world);v=np.array([tuple(q.co) for q in me.vertices])@R[:3,:3].T+R[:3,3];t=np.array([tuple(q.vertices) for q in me.loop_triangles]);T.append(v[t].reshape(-1,3))
    A=np.concatenate(T);bvh=BVHTree.FromPolygons([tuple(v) for v in A],[(i*3,i*3+1,i*3+2) for i in range(len(A)//3)])
    def roof(p):
        h=bvh.ray_cast(p,Vector((0,0,1)));return h[0] is not None and h[1].z<.05   # 天花板上面的夾層不算洞
    for a,s,v in pl:
        o_=1-a;L0,L1=(y0,y1) if a==0 else (x0,x1);n=Vector((0,0,0));n[a]=s
        def bx(u0,u1,z0,z1,d0,d1,L,bev=.004,sc=1.):
            q=[0,0,(z0+z1)/2];q[o_]=(u0+u1)/2;q[a]=v+s*(d0+d1)/2;d=[0,0,z1-z0];d[o_]=u1-u0;d[a]=abs(d1-d0);return w.box(q,d,L,sc,bev=bev)
        if c.get('wall'):
            F=w.lay[c['wall']];p=[0,0,0];p[a]=v;p[o_]=L0;e=[0,0,0];e[o_]=L1-L0;up=Vector((0,0,w.Z));e=Vector(e);p=Vector(p)
            if e.cross(up)[a]*s<0:p=p+e;e=-e
            w.quad(p,e,up,F,2.4);bx(L0,L1,w.Z*.45,w.Z*.45+.16,0,.10,F,.01,2.4);bx(L0,L1,w.Z-.35,w.Z-.05,0,.16,F,.02,2.4)
            for i in range(int((L1-L0)//2.6)+1):
                u=L0+.35+i*(L1-L0-.7)/max(1,int((L1-L0)//2.6));bx(u-.2,u+.2,0,w.Z-.35,0,.09,F,.01,2.4)
            continue
        # 從裡面往切口照：打不到東西的格子就是洞
        st=.1;us=np.arange(L0+st/2,L1,st);zs=np.arange(st/2,w.Z,st);H=np.zeros((len(zs),len(us)),bool)
        for i,z in enumerate(zs):
            for j,u in enumerate(us):
                p=Vector((0,0,z));p[o_]=u;p[a]=v+s*.20;H[i,j]=bvh.ray_cast(p,-n,.22)[0] is None and bvh.ray_cast(p,n,.02)[0] is None and roof(p)
        lb=np.zeros(H.shape,int);k=0
        for i,j in zip(*np.nonzero(H)):
            if lb[i,j]:continue
            k+=1;q=[(i,j)];lb[i,j]=k
            while q:
                y,x=q.pop()
                for yy,xx in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                    if 0<=yy<H.shape[0] and 0<=xx<H.shape[1] and H[yy,xx] and not lb[yy,xx]:lb[yy,xx]=k;q.append((yy,xx))
        for h in range(1,k+1):
            i,j=np.nonzero(lb==h)
            if len(i)<4:continue
            u0,u1,z0,z1=us[j.min()]-.1,us[j.max()]+.1,max(0,zs[i.min()]-.1),min(w.Z,zs[i.max()]+.1);print('  洞',m,'xy'[a],round(v,2),[round(float(q),2) for q in(u0,u1,z0,z1)],len(i),flush=True)
            bx(u0-.05,u1+.05,z0,z1+.03,0,.03,DW,.001);W=u1-u0
            if W<.5 or z1-z0<.5:continue
            nn=max(2,int(round(W/.85)));nn+=nn%2;lw=W/nn;zt=min(z1,z0+4.2)
            for q in range(nn):
                a0=u0+q*lw+.012;a1=a0+lw-.024;bx(a0,a1,z0+.01,z1,.03,.055,DW,.003)
                hh=z1-z0;cut=[z0+.12,z0+min(1.0,hh*.36)]+([z0+min(1.0,hh*.36)+.12,z1-.12] if hh>1.4 else [])
                for e0,e1 in zip(cut[::2],cut[1::2]):
                    for r0,r1,r2,r3 in((a0+.09,a1-.09,e0,e0+.03),(a0+.09,a1-.09,e1-.03,e1),(a0+.09,a0+.12,e0,e1),(a1-.12,a1-.09,e0,e1)):bx(r0,r1,r2,r3,.055,.072,PN,.004)
                    bx(a0+.15,a1-.15,e0+.06,e1-.06,.055,.064,PN,.004)
                if hh>1.6:
                    e=a1-.055 if q%2==0 else a0+.055;bx(e-.012,e+.012,z0+1.0,z0+1.22,.075,.095,BRS,.006);bx(e-.02,e+.02,z0+.96,z0+1.26,.055,.060,BRS,.002)
    return w
