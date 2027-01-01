"""立體遊戲的建築與機關：低面數模型＋烘好的貼圖（顏色、材質、凹處陰影）。
python3 bld.py 名稱,…|all 輸出資料夾 [取樣]；再跑 props_pack.py 併成 scene/props-b.webp、scene/props-b.bin。
座標：Blender z 朝上，正面朝 -y；匯出時轉成遊戲的 y 朝上、正面朝 +z"""
import json,struct
from pk import *
B={}
def bld(px):
    def f(g):B[g.__name__]=(g,px);return g
    return f
PL=lambda c,sc=1.6,**k:mat(c,tex='weathered_planks',sc=sc,ro=.8,mix=k.pop('mix',.25),**k)
SB=lambda c='#a09a90',sc=1.6,**k:mat(c,tex='rock_wall_10',sc=sc,ro=.9,mix=k.pop('mix',.3),**k)
PT=lambda c,**k:mat(c,ro=.6,noise_=k.pop('n',.10),nsc=k.pop('nsc',2.2),dirt=.35,**k)
PW=lambda c,**k:mat(c,tex='concrete_floor_02',sc=k.pop('sc',2.2),ro=.9,mix=.1,**k)
def b0(c,s,m,rot=(0,0,0),top=(1,1),b=0,flat=0):
    if flat:me=bpy.data.meshes.new('f');x,z=s[0]/2,s[2]/2;me.from_pydata([(-x,0,-z),(x,0,-z),(x,0,z),(-x,0,z)],[],[(0,1,2,3)]);return xf(link(me,m,False),(c[0],c[1]-s[1]/2,c[2]),rot)
    return box(c,s,m,b,rot,top)
def slab(P,m,th):
    """四角形屋頂板，往下加厚 th"""
    P=[V(p) for p in P];n=(P[1]-P[0]).cross(P[3]-P[0]).normalized();Q=[p-n*th for p in P];me=bpy.data.meshes.new('q');me.from_pydata([tuple(p) for p in P+Q],[],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return link(me,m,False)
def win(x,y,z,w,h,a=0,fr='#f4ead8',lit=0,sh=None):
    """窗：框、玻璃、十字、窗台；a 朝向（0＝朝 -y）"""
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(R(a),4,'Z');g=mat('#ffd98a',em=1.1,key='wl') if lit else mat('#33485c',ro=.3,noise_=.25,nsc=2);f=PT(fr)
    for c,s,m in(((0,-.02,0),(w,.05,h),g),((0,-.06,h/2),(w+.16,.14,.1),f),((0,-.09,-h/2),(w+.26,.22,.1),f),((-w/2,-.06,0),(.1,.14,h),f),((w/2,-.06,0),(.1,.14,h),f),((0,-.05,0),(.05,.08,h),f),((0,-.05,0),(w,.08,.05),f)):
        o=b0(c,s,m);o.matrix_world=M@o.matrix_world
    if sh:
        for q in(-1,1):o=b0((q*(w/2+.27),-.05,0),(.42,.07,h+.06),PL(sh,1));o.matrix_world=M@o.matrix_world
def xhatch(x,z,w,h,y,f,m2):
    b0((x,y,z),(w,.07,h),m2);t=.13
    for c,s,r in(((x,y-.05,z+h/2-t/2),(w,.07,t),0),((x,y-.05,z-h/2+t/2),(w,.07,t),0),((x-w/2+t/2,y-.05,z),(t,.07,h),0),((x+w/2-t/2,y-.05,z),(t,.07,h),0)):b0(c,s,f)
    a=math.degrees(math.atan2(h-t,w-t));l=math.hypot(w-t,h-t)
    for s in(-1,1):b0((x,y-.045-.01*s,z),(l,.05,t),f,(0,s*a,0))
@bld(640)
def barn(rn):
    r=PL('#a8362a',2.2);w=PT('#f2e8d6');rf=mat('#6e7684',tex='corrugated_iron_02',sc=2.4,ro=.7,mix=.2);W_,D,H=3,2.5,3.3;K=[(-3,3.3),(-2.25,4.7),(0,5.9),(2.25,4.7),(3,3.3)]
    me=bpy.data.meshes.new('g');P=[(-3,0)]+K+[(3,0)];n=len(P);me.from_pydata([(x,-D,z) for x,z in P]+[(x,D,z) for x,z in P],[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1)),(0,n,n+1,1),(n-1,n-2,2*n-2,2*n-1)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();link(me,r,False)
    K2=[(-3.42,2.98),(-2.42,4.86),(0,6.14),(2.42,4.86),(3.42,2.98)]
    for a,b in zip(K2,K2[1:]):slab([(a[0],-D-.35,a[1]),(b[0],-D-.35,b[1]),(b[0],D+.35,b[1]),(a[0],D+.35,a[1])],rf,.12)
    for s in(-1,1):
        for a,b in zip(K2,K2[1:]):tube([(a[0],s*(D+.33),a[1]-.1),(b[0],s*(D+.33),b[1]-.1)],.09,w,4)
        for x in(-3,3):b0((x,s*D,1.65),(.22,.22,3.3),w)
        b0((0,s*(D+.02),3.3),(6,.08,.16),w)
    b0((0,0,.16),(6.1,5.1,.32),SB('#8a867e',1.5));xhatch(-.68,1.45,1.3,2.5,-D-.05,w,r);xhatch(.68,1.45,1.3,2.5,-D-.05,w,r);b0((0,-D-.06,2.82),(3.1,.14,.16),w);xhatch(0,4.35,1.15,1.1,-D-.04,w,PL('#6a2a20'))
    for s in(-1,1):win(s*2.25,-D,1.75,.65,.8);win(s*3,-1.1,1.9,.9,.9,s*90);win(s*3,1.1,1.9,.9,.9,s*90)
    xhatch(0,1.45,2.4,2.4,D+.05,w,r);b0((0,0,6.35),(.9,.9,.6),w);b0((0,0,6.9),(1.25,1.25,.5),rf,(0,0,0),(.1,.1));cyl((0,0,7.35),.025,.6,mat('#3a3a40'),b=0,n=6);b0((.1,0,7.6),(.6,.02,.22),mat('#3a3a40'))
@bld(512)
def wind(rn):
    lathe([(2.05,0),(2.05,.5),(1.9,.6)],SB('#8e887c',1.4),n=12);lathe([(1.9,.6),(1.42,5.6)],PW('#f0e6d2'),n=14);[torus((0,0,z),r,.06,PL('#6a4a2c'),n=14,k=4) for z,r in((2.5,1.73),(5.6,1.44))]
    lathe([(2.35,2.42),(2.35,2.52)],PL('#9a7248',1),n=14)
    for i in range(14):a=i/14*TAU;cyl((math.cos(a)*2.25,math.sin(a)*2.25,2.85),.035,.65,PL('#7a5634'),b=0,n=5)
    torus((0,0,3.16),2.25,.045,PL('#7a5634'),n=14,k=4);lathe([(1.72,5.55),(1.62,5.85),(1.1,6.9),(.35,7.55),(0,7.7)],mat('#a2432f',tex='roof_09',sc=1.6,ro=.8,mix=.2),n=14);ball((0,0,7.8),.13,PT('#e8c050'),n=8)
    cyl((0,-1.5,6.35),.2,1.1,PL('#5a3c24'),(90,0,0),b=0,n=10);b0((0,-1.98,1.1),(1.15,.25,2.1),PL('#6a4426'));b0((0,-1.98,2.25),(1.4,.3,.16),PL('#4e3420'));win(0,-1.63,3.9,.6,.8,0,'#6a4a2c',1);win(-1.72,-.1,3.4,.5,.7,-90,'#6a4a2c',1);win(1.72,-.1,3.4,.5,.7,90,'#6a4a2c',1)
def sails(L,w,n=4):
    d,c=PL('#5e4026',1),mat('#f6ecd4',tex='rough_linen',sc=.9,ro=.95,mix=.15)
    for i in range(n):
        g=set(bpy.data.objects);b0((0,0,L/2),(.14*L/4.8+.03,.1,L),d);b0((w*.55,.03,L*.62),(w,.025,L*.7),c)
        for k in range(6):b0((w*.55,-.01,L*(.3+k*.128)),(w*1.06,.05,.05),d)
        for x in(.08,w*1.05):b0((x,-.01,L*.62),(.05,.05,L*.7),d)
        for o in set(bpy.data.objects)-g:bpy.context.view_layer.update();o.matrix_world=Matrix.Rotation(i*TAU/n,4,'Y')@o.matrix_world
    cyl((0,-.06,0),.2*L/4,.22,PT('#c8a040'),(90,0,0),b=0,n=12)
@bld(256)
def sail(rn):sails(4.6,1.0)
@bld(512)
def cabin(rn):
    lg=mat('#9a6a3e',tex='weathered_planks',sc=1.2,ro=.85,mix=.3,dirt=.6,bump=1.5);sn=mat('#f4f8ff',ro=.8,noise_=.06,nsc=1.2);en=mat('#d8a868',ro=.8,noise_=.15)
    for i in range(7):
        z=.35+i*.4
        for s in(-1,1):cyl((0,s*1.9,z),.215,5.3,lg,(0,90,0),b=0,n=8);cyl((s*2.3,0,z+.2),.215,4.5,lg,(90,0,0),b=0,n=8);[cyl((s*2.3,q*2.27,z+.2),.19,.02,en,(90,0,0),b=0,n=8) for q in(-1,1)]
    for s in(-1,1):
        me=bpy.data.meshes.new('g');me.from_pydata([(s*2.3,-1.9,3),(s*2.3,1.9,3),(s*2.3,0,4.85)],[],[(0,1,2) if s>0 else (1,0,2)]);link(me,PL('#8a5c34'),False)
        slab([(-3.1,s*2.75,2.75),(3.1,s*2.75,2.75),(3.1,0,5.05),(-3.1,0,5.05)] if s<0 else [(3.1,2.75,2.75),(-3.1,2.75,2.75),(-3.1,0,5.05),(3.1,0,5.05)],PL('#6a4428'),.14)
        sheet(lambda u,v:V(((u-.5)*6.35,s*(2.85*(1-v)),2.85+2.38*v+.06*math.sin(u*17+s)*(1-v))),12,5,sn,.28);win(s*2.3,0,1.7,.9,.85,s*90,'#5a3820',1)
    for i in range(16):x=-3+i*.4;lathe([(.055,0),(0,-.25-.3*rn.random())],mat('#cfe6fa',ro=.3),(x,-2.84,2.72),n=5)
    b0((0,-2.08,1.15),(1,.16,2.1),PL('#54341e'));b0((0,-2.12,2.25),(1.3,.2,.16),PL('#3e2818'));ball((.34,-2.2,1.15),.055,PT('#d8b050'),n=8);win(-1.45,-2.08,1.65,.85,.85,0,'#5a3820',1);win(1.45,-2.08,1.65,.85,.85,0,'#5a3820',1);b0((0,-2.6,.16),(1.7,1,.3),PL('#7a5634'))
    b0((1.5,.9,5),(.75,.75,1.9),SB('#8a8288',1.1));b0((1.5,.9,5.98),(.95,.95,.18),sn);ball((0,-3.2,0),(1.6,.4,.16),sn,n=10)
@bld(448)
def hut(rn):
    bm=mat('#c89a58',ro=.6,noise_=.3,nsc=3,dirt=.5)
    for x in(-1.5,1.5):
        for y in(-1.3,1.3):cyl((x,y,1.35),.11,2.7,bm,b=0,n=8);[torus((x,y,z),.115,.03,bm,n=8,k=4) for z in(.6,1.2,1.8,2.4)]
    for i in range(12):b0((-1.54+i*.28,-1.35,.55),(.25,.12,1.1),PL(('#d8a860','#c89450')[i%2],1))
    for s in(-1,1):b0((s*1.5,0,.55),(.1,2.6,1.1),PL('#c08c4c',1))
    b0((0,-1.45,1.16),(3.5,.7,.11),PL('#8a5a30',1));b0((0,1.2,1.35),(3,.08,2.6),PL('#a87842',1))
    for z in(1.5,2.1):b0((0,1,z),(2.6,.35,.07),PL('#7a5230'))
    for i in range(9):cyl((-1.1+i*.28,.95,(1.75,2.35)[i%2]),.07,.34,mat(('#3a9a5a','#c8452c','#e8b030','#3a78b8')[i%4],ro=.3),b=0,n=8,r2=.04)
    for x,c in((-1,'#f07a24'),(-.72,'#f07a24'),(.1,'#6a4020'),(.45,'#6a4020'),(1.1,'#f2cf3a')):ball((x,-1.45,1.37),.16,mat(c,ro=.5,noise_=.2),n=10)
    th=mat('#c8a050',tex='hessian_230',sc=.7,ro=.95,mix=.1,bump=2,noise_=.3,nsc=5,dirt=.3)
    for k,(r,z) in enumerate(((2.75,2.3),(2.1,2.95),(1.35,3.6))):lathe([(r,z),(r*.98,z+.14),(r*.45,z+1.0),(0,z+1.25)],th,n=22,wob=lambda a,i:1+.05*math.sin(a*11+k) if i<2 else 1)
    poly([(-.9,0),(.9,0),(.9,.5),(-.9,.5)],PT('#f4ead0'),.06,(0,-2.1,2.15));b0((0,-2.15,2.4),(1.5,.03,.14),PT('#e0503c'))
@bld(448)
def boat(rn):
    h=PT('#f4f2ea');rd=PT('#c8402e');L=[(-2.3,.62,.95),(-1.4,.85,.85),(0,.95,.82),(1.2,.78,.92),(2.1,.3,1.15),(2.5,.02,1.3)];vs=[];fs=[]
    for y,w,z in L:vs+=[(-w,-y,z),(-w*.8,-y,.35),(-w*.25,-y*.95,0),(w*.25,-y*.95,0),(w*.8,-y,.35),(w,-y,z)]
    for i in range(5):
        for j in range(5):fs.append((i*6+j,i*6+j+1,(i+1)*6+j+1,(i+1)*6+j))
    fs.append((5,4,3,2,1,0));me=bpy.data.meshes.new('h');me.from_pydata(vs,[],fs);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.materials.append(h);me.materials.append(rd);o=bpy.data.objects.new('h',me);bpy.context.collection.objects.link(o)
    for p in me.polygons:
        if p.center.z<.3:p.material_index=1
    dk=PL('#b88450',1)
    for (y,w,z),(y2,w2,z2) in zip(L,L[1:]):me=bpy.data.meshes.new('d');me.from_pydata([(-w*.95,-y,z-.14),(w*.95,-y,z-.14),(w2*.95,-y2,z2-.14),(-w2*.95,-y2,z2-.14)],[],[(0,1,2,3)[::-1]] if 0 else [(3,2,1,0)]);me.flip_normals() if me.polygons[0].normal.z<0 else None;link(me,dk,False)
    for s in(-1,1):tube([(s*w,-y,z+.02) for y,w,z in L],.06,rd,6)
    b0((0,.75,1.35),(1.1,1.3,1.1),h);b0((0,.72,1.95),(1.35,1.65,.12),PT('#2f6cb0'));win(0,.1,1.5,.75,.5,0,'#d8dce4');win(-.55,.8,1.5,.7,.45,-90,'#d8dce4');win(.55,.8,1.5,.7,.45,90,'#d8dce4')
    cyl((0,-.35,2.6),.05,3.6,PL('#8a6238'),b=0,n=8);sheet(lambda u,v:V((.06+.25*math.sin(u*3.1)*(1-v),-.3+1.9*u*(1-v)*1.0,1.5+2.7*v)),8,8,mat('#fbf6ea',tex='rough_linen',sc=.8,ro=.9,mix=.1),.02);[torus((s*.98,.1,.6),.17,.055,mat('#f0702a',ro=.6),(0,90,0),n=12,k=6) for s in(-1,1)]
@bld(384)
def gate(rn):
    v=mat('#c4321e',ro=.5,noise_=.15,nsc=1.5,dirt=.4,tex='weathered_planks',sc=3,mix=0,bump=.5);k=mat('#25201e',ro=.5,noise_=.2)
    for s in(-1,1):lathe([(.42,0),(.42,.4),(.32,.5)],SB('#9a968e',.8),(s*2.2,0,0),n=14);lathe([(.29,.4),(.24,5.0)],v,(s*2.2,0,0),(0,s*-1.5,0),n=14);lathe([(.31,.5),(.31,.95)],k,(s*2.2,0,0),n=14)
    b0((0,0,3.9),(5.3,.26,.32),v);b0((0,0,4.45),(.45,.16,.8),k);b0((0,-.1,4.45),(.34,.04,.66),PT('#d8b050'))
    for z,l,h,m in((5.02,5.9,.3,v),(5.32,6.5,.26,k)):sheet(lambda u,w_:V(((u-.5)*l,-.26+.52*(w_ if w_<1 else 1),z+.35*abs(u*2-1)**2.5)),14,1,m,h)
    for s in(-1,1):b0((s*1.55,0,3.9),(.12,.34,.44),k)
@bld(576)
def pagoda(rn):
    rd=mat('#a5321f',tex='weathered_planks',sc=2,ro=.7,mix=.05,dirt=.4);tl=mat('#3c4a56',tex='roof_09',sc=1.3,ro=.7,mix=.1);w=PW('#f2e6cc');lathe([(3.0,0),(3.0,.45)],SB('#9a958a',1.5),rot=(0,0,45),n=4,smooth=False);z=.45
    for i in range(4):
        q=1.75-i*.27;h=1.75-i*.12;b0((0,0,z+h/2),(q*2,q*2,h),w)
        for sx in(-1,1):
            for sy in(-1,1):b0((sx*q,sy*q,z+h/2),(.2,.2,h),rd)
        for a in range(4):
            M=Matrix.Rotation(a*TAU/4,4,'Z');g=set(bpy.data.objects);b0((0,-q-.02,z+h-.1),(q*2,.12,.2),rd);b0((0,-q-.02,z+.1),(q*2,.12,.2),rd);b0((0,-q-.03,z+h*.48),(q*.75,.06,h*.66),mat('#ffd48a',em=.9,key='pl') if i else rd)
            for k in range(4):b0((-q*.375+k*q*.25,-q-.07,z+h*.48),(.05,.05,h*.66),rd)
            b0((0,-q-.07,z+h*.48),(q*.75,.05,.05),rd)
            e=q+1.1
            def f(u,v,e=e,q=q,z=z,h=h):x=(u*2-1);r=e+(q*.62-e)*v;return V((x*r,-r,z+h-.1+.85*v**1.6+.42*abs(x)**4*(1-v)**2))
            sheet(f,6,2,tl,.1);tube([f(0,j/2)+V((0,0,.05)) for j in range(3)],.08,tl,4)
            for o in set(bpy.data.objects)-g:bpy.context.view_layer.update();o.matrix_world=M@o.matrix_world
        z+=h+.55
    lathe([(.3,z-.1),(.3,z+.15),(.12,z+.3),(.12,z+2.1),(0,z+2.5)],mat('#d0a040',ro=.5,noise_=.2),n=10);[torus((0,0,z+.6+.3*i),.3-.035*i,.05,mat('#d0a040',ro=.5,noise_=.2),n=12,k=4) for i in range(5)]
@bld(448)
def light(rn):
    lathe([(2.5,-.4),(2.3,.5),(1.9,.9)],mat('#a09484',tex='rock_face_03',sc=2,ro=.9,mix=.3),n=14,wob=lambda a,i:1+.08*math.sin(a*5+i));r,w=PW('#c8392a'),PW('#f6f2e8')
    for i in range(5):lathe([(1.5-i*.13,.9+i*1.7),(1.5-i*.13-.13,.9+(i+1)*1.7)],(r,w)[i%2],n=18)
    k=PT('#2c333e');lathe([(.9,9.3),(1.35,9.45),(1.35,9.6),(0,9.6)],k,n=18);cyl((0,0,10.3),.6,1.35,mat('#ffe9a0',em=1,key='ll'),b=0,n=10)
    for i in range(10):a=i/10*TAU;b0((math.cos(a)*.62,math.sin(a)*.62,10.3),(.06,.06,1.4),k);cyl((math.cos(a)*1.27,math.sin(a)*1.27,9.9),.03,.65,k,b=0,n=4)
    torus((0,0,10.2),1.27,.035,k,n=18,k=4);lathe([(.95,10.95),(.6,11.4),(.15,11.8),(0,11.9)],r,n=18);ball((0,0,11.95),.13,k,n=8);b0((0,-1.52,1.9),(.8,.2,1.8),PL('#3a5a7a'));win(0,-1.28,4.9,.45,.7,0,'#e8e4dc');win(0,-1.05,7.4,.4,.6,0,'#e8e4dc')
def tower_(W_,D,H,c,g,nc,top):
    def f(rn):
        bd=mat(c,tex='concrete_floor_02',sc=3,ro=.6,mix=.05);b0((0,0,H/2),(W_,D,H),bd);b0((0,0,1.1),(W_+.2,D+.2,2.2),mat('#1a1c30',ro=.4,noise_=.2));nz=int((H-3)/1.25)
        cs=[mat(x,em=e,key='tw'+x) for x,e in(('#ffd98a',1.1),('#ffeec0',1.1),('#8fdcff',1),('#ffa8d8',.9))];dk=mat('#1c2746',ro=.3,noise_=.2)
        for a,(w,d) in enumerate(((W_,D),(D,W_),(W_,D),(D,W_))):
            n=max(2,int(w/.95));M=Matrix.Rotation(a*TAU/4,4,'Z')
            for i in range(nz):
                for k in range(n):
                    if g==1 and k%3==2:continue
                    o=b0((-w/2+(k+.5)*w/n,-d/2-.01,2.9+i*1.25),(w/n*(.72 if g!=2 else .96),.05,.85 if g!=2 else .6),rn.choice(cs) if rn.random()<.42 else dk,flat=1);o.matrix_world=M@o.matrix_world
            o=b0((0,-d/2-.05,1.2),(w*.8,.06,1.3),mat('#ffcf8a',em=.8,key='shop'));o.matrix_world=M@o.matrix_world
            for z in(2.35,H+.08):o=b0((0,-d/2-.1,z),(w+.3,.14,.14),mat(nc,em=1.3,key='nn'));o.matrix_world=M@o.matrix_world
            if g==2:
                for s in(-1,1):o=b0((s*w/2,-d/2-.02,H/2+1),(.12,.12,H-2),mat(nc,em=1.3,key='nn'));o.matrix_world=M@o.matrix_world
        if top==0:b0((0,0,H+.9),(W_*.6,D*.6,1.7),bd);cyl((0,0,H+3.4),.08,3.6,mat('#8a90a8'),b=0,n=6);ball((0,0,H+5.3),.2,mat('#ff3a4a',em=1.4,key='rl'),n=8)
        elif top==1:cyl((-W_*.2,0,H+1.3),.9,1.8,PL('#6a4a3a'),b=0,n=12);lathe([(1.05,0),(0,.8)],mat('#5a5e70'),(-W_*.2,0,H+2.2),n=12);[b0((W_*.25,(i-.5)*1.5,H+.45),(1.1,1,.9),mat('#8a90a0',noise_=.1)) for i in(0,1)]
        else:b0((0,-D*.3,H+2),(W_*.9,.25,3),mat('#16142c'));b0((0,-D*.3-.15,H+2),(W_*.82,.06,2.6),mat(nc,em=.9,key='bb'));[ball((x*W_*.2,-D*.3-.2,H+2),(.5,.05,.5),mat('#ffffff',em=1,key='wh'),n=12) for x in(-1,0,1)]
    return f
B['tower0']=(tower_(6,6,20,'#3a4068',0,'#38e8ff',0),448);B['tower1']=(tower_(7.5,5.5,14,'#5c3a62',1,'#ff4aa8',1),448);B['tower2']=(tower_(5.5,5.5,27,'#28345e',2,'#8a6aff',2),448)
def nsign(c,c2,t):
    def f(rn):
        k=mat('#2a2c40',ro=.5,noise_=.15);e=lambda q,s=1.3:mat(q,em=s,key='ne'+q);cyl((0,0,2.3),.11,4.6,k,b=0,n=8);b0((0,0,.15),(.7,.5,.3),k);b0((0,0,5.5),(3.6,.3,2.3),mat('#17152c',ro=.5))
        for s in(-1,1):
            y=s*-.19
            for z in(-1.05,1.05):b0((0,y,5.5+z),(3.45,.07,.08),e(c))
            for x in(-1.7,1.7):b0((x,y,5.5),(.08,.07,2.1),e(c))
            if t==0:
                poly([(-.55,-.1),(.45,-.1),(.3,-.75),(-.4,-.75)],e(c2),.05,(-.7,y,5.55));tube([(-.25,y,5.15),(.0,y,5.2),(.0,y,5.4),(-.25,y,5.45)],.045,e(c2),6)
                for i in range(3):tube([(-1.0+i*.25+.06*math.sin(j*1.3),y,5.7+j*.1) for j in range(6)],.03,e('#ffffff'),5)
            else:
                for i in range(3):o=torus((-.72,y,5.5),.22+.25*i,.035,e((c2,'#ffffff',c)[i]),(90,0,0),n=18,k=4)
            for i,l in enumerate((1.3,1.0,1.2)):b0((.75-(1.3-l)/2,y,5.95-i*.42),(l,.06,.14),e(('#ffffff',c2,c)[i]))
    return f
B['neon0']=(nsign('#ff3ca0','#ffd35a',0),256);B['neon1']=(nsign('#38e8ff','#ff8a3a',1),256)
# ---- 迷你高爾夫 ----
@bld(512)
def gmill(rn):
    st=SB('#b8ac98',.9,mix=.45);pl=PW('#f4ead6',sc=1.4);wd=PL('#6a4628',.9);tl=mat('#a8412c',tex='roof_09',sc=.9,ro=.8,mix=.2)
    for s in(-1,1):b0((s*1.25,0,.62),(1.4,.9,1.24),st);b0((s*.58,-.47,.62),(.13,.08,1.24),wd);b0((s*.58,.47,.62),(.13,.08,1.24),wd);win(s*1.3,-.45,.72,.38,.42,0,'#6a4628',1);b0((s*1.3,-.53,.42),(.5,.16,.12),wd);[ball((s*1.3-.18+i*.09,-.55,.53),.055,mat(('#ff5a7a','#ffd23a','#ffffff')[i%3],ro=.7),n=6) for i in range(5)]
    b0((0,0,1.5),(3.9,.9,.54),pl);b0((0,-.47,1.27),(1.3,.08,.14),wd);b0((0,.47,1.27),(1.3,.08,.14),wd)
    for i in range(7):b0((-1.8+i*.6,-.46,1.5),(.08,.06,.54),wd)
    for s in(-1,1):slab([(-2.1,s*.62,1.72),(2.1,s*.62,1.72),(2.1,0,2.05),(-2.1,0,2.05)] if s<0 else [(2.1,.62,1.72),(-2.1,.62,1.72),(-2.1,0,2.05),(2.1,0,2.05)],tl,.07)
    lathe([(.8,1.8),(.66,3.15)],pl,n=12);torus((0,0,2.5),.74,.04,wd,n=12,k=4);lathe([(.98,3.08),(.9,3.22),(.45,3.85),(0,4.15)],tl,n=12);ball((0,0,4.2),.09,PT('#e8c050'),n=8);win(0,-.68,2.85,.3,.36,0,'#6a4628',1);cyl((0,-.8,1.95),.1,.5,wd,(90,0,0),b=0,n=8)
@bld(256)
def gsail(rn):
    sails(1.78,.4)
@bld(224)
def gbump(rn):
    w=PL('#8a5a34',.6);r=mat('#d83a44',ro=.35,noise_=.05);lathe([(.38,0),(.38,.08),(.3,.12),(.3,.3),(.35,.34)],w,n=20);torus((0,0,.22),.35,.085,r,n=24,k=8);torus((0,0,.22),.355,.088,mat('#ffffff',ro=.4),n=24,k=8).scale=(1,1,.32);lathe([(.35,.34),(.36,.42),(.3,.47),(.22,.5),(0,.53)],mat('#f4ead8',ro=.5,noise_=.06),n=20)
    for i in range(5):a=i/5*TAU+.3;b0((math.cos(a)*.13,math.sin(a)*.13,.512),(.12,.12,.03),mat('#f2b02a',ro=.4),(0,0,math.degrees(a)+45))
    for i in range(8):a=i/8*TAU;ball((math.cos(a)*.3,math.sin(a)*.3,.475),.022,mat('#c8a050'),n=5)
@bld(192)
def gbar(rn):
    w,r=mat('#f6efe2',tex='weathered_planks',sc=.7,ro=.6,mix=.05),mat('#c8342c',tex='weathered_planks',sc=.7,ro=.6,mix=.05)
    for i in range(6):cyl((-1.125+i*.45,0,.24),.13,.45,(r,w)[i%2],(0,90,0),b=0,n=12)
    g=mat('#d0a244',ro=.4,noise_=.12)
    for s in(-1,1):lathe([(.15,0),(.17,.06),(.12,.14),(0,.16)],g,(s*1.32,0,.24),(0,s*90,0),n=12)
    lathe([(.26,0),(.22,.1),(.17,.2),(.17,.46),(.22,.5),(.12,.6),(0,.64)],g,n=14)
def crate(w,d,h,c,t):
    m,f=PL(c,.9,mix=.2),PL('#f0e2c6' if t else '#5e3e22',.8);i=.05;b0((0,0,h/2),(w-i*2,d-i*2,h-i),m);e=.1
    for sx in(-1,1):
        for sy in(-1,1):b0((sx*(w/2-e/2),sy*(d/2-e/2),h/2),(e,e,h),f)
        for z in(e/2,h-e/2):b0((sx*(w/2-e/2),0,z),(e,d,e),f);b0((0,sx*(d/2-e/2),z),(w,e,e),f)
    L=max(w,d);n=max(1,round(L/.8))
    for s in(-1,1):
        for k in range(n):
            u=((k+.5)/n-.5)*(L-.1);l=math.hypot(L/n,h)*.82;a=math.degrees(math.atan2(h-.15,L/n-.1));a=a if k%2 else -a
            b0((u,s*(d/2-.03),h/2) if w>d else (s*(w/2-.03),u,h/2),(l,.05,.1) if w>d else (.05,l,.1),f,(0,a,0) if w>d else (a,0,0))
@bld(192)
def gcrate(rn):crate(1,1,1,'#b0743c',0)
@bld(192)
def ggate(rn):
    k=mat('#4a5058',ro=.5,noise_=.25,nsc=4)
    for i in range(9):cyl((-.46+i*.115,0,.48),.03,.96,k,b=0,n=6);lathe([(.045,0),(0,.1)],mat('#c8a040',ro=.4),(-.46+i*.115,0,.95),n=6)
    for z in(.12,.5,.85):b0((0,0,z),(1,.07,.06),k)
    b0((0,-.04,.62),(.3,.05,.3),mat('#c8342c',ro=.4,noise_=.1));b0((0,-.07,.62),(.2,.02,.05),mat('#ffffff'))
def fuse(L,m,vx=.03,sm=6,tri=2600):
    """幾塊黏成一塊平滑的造型（黏土感），再減面"""
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();bm=bmesh.new()
    for o in L:me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world);bm.from_mesh(me);bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('f');bm.to_mesh(me);bm.free();o=link(me,m);r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vx;q=o.modifiers.new('s','SMOOTH');q.iterations=sm;q.factor=.5
    bpy.context.view_layer.update();n=len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons)*2;d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,tri/n);me2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);me2.materials.clear();return link(me2,m)
LQ=lambda c,**k:mat(c,ro=.3,noise_=.12,nsc=5,dirt=.5,**k)
def lance(P,w,m,th=.03):
    """一撮鬃毛：沿曲線由粗到尖"""
    n=len(P);return tube(P,[w*(1-i/(n-1))**.7+.004 for i in range(n)],m,n=4)
@bld(512)
def dhead(rn):
    red,gold,grn,wh=LQ('#c8202a'),mat('#e8b030',ro=.3,noise_=.12,dirt=.45),LQ('#128a6a'),mat('#fff6e2',ro=.4,dirt=.3);ink=mat('#16101c',ro=.2)
    Y=lambda f:-f  # f＝往前
    N=[(0,Y(-.15),0),(0,Y(.12),.35),(0,Y(.3),.75),(0,Y(.28),1.15),(0,Y(.2),1.45),(0,Y(.35),1.72)]
    tube(N,[.36,.34,.31,.29,.28,.3],red,n=12)
    for i in range(11):   # 頸部腹甲與鱗片
        t=i/10*4.4;k=int(t);u=t-k;a,b=V(N[k]),V(N[k+1]);p=a.lerp(b,u);b0((0,p.y-.27,p.z),(.3-.008*i,.12,.1),gold,(18,0,0),b=.03)
        for s in(-1,1):
            for j in(0,1):ball((s*(.3-.012*i),p.y-.06+j*.17,p.z+(j%2)*.06),(.045,.085,.07),(grn,gold)[(i+j)%2],n=8)
    H=[ball((0,Y(.42),1.86),(.34,.38,.31),red),ball((0,Y(.72),1.82),(.25,.34,.17),red),ball((0,Y(1.0),1.84),(.22,.17,.15),red),ball((-.12,Y(1.09),1.93),.085,red),ball((.12,Y(1.09),1.93),.085,red),ball((-.2,Y(.66),2.05),(.13,.17,.1),red),ball((.2,Y(.66),2.05),(.13,.17,.1),red),ball((0,Y(.82),1.96),(.1,.3,.07),red),ball((-.28,Y(.45),1.78),(.12,.2,.17),red),ball((.28,Y(.45),1.78),(.12,.2,.17),red)]
    fuse(H,red,.028,5,2200);fuse([ball((0,Y(.5),1.58),(.22,.26,.1),red),ball((0,Y(.84),1.52),(.19,.24,.07),red),ball((0,Y(1.0),1.53),(.13,.1,.07),red)],red,.028,4,700)
    ball((0,Y(.74),1.68),(.17,.34,.08),mat('#5a0a14',ro=.5),n=14);ball((0,Y(.86),1.62),(.1,.27,.03),mat('#f0606a',ro=.3),(8,0,0),n=12);tube([(-.2,Y(.5),1.68),(-.21,Y(.8),1.68),(-.13,Y(1.1),1.7),(0,Y(1.16),1.71),(.13,Y(1.1),1.7),(.21,Y(.8),1.68),(.2,Y(.5),1.68)],.03,gold,n=4);tube([(-.18,Y(.5),1.6),(-.18,Y(.85),1.56),(-.1,Y(1.06),1.57),(0,Y(1.1),1.57),(.1,Y(1.06),1.57),(.18,Y(.85),1.56),(.18,Y(.5),1.6)],.025,gold,n=4)
    for s in(-1,1):
        for i in range(5):lathe([(.028 if i else .045,0),(0,-.09 if i else -.17)],wh,(s*(.12+.018*i if i<4 else .19),Y(1.08-i*.12),1.67),n=6)
        for i in range(4):lathe([(.024,0),(0,.07)],wh,(s*(.1+.02*i),Y(1.02-i*.13),1.6),n=6)
        ball((s*.21,Y(.76),2.03),.105,wh,n=18);ball((s*.225,Y(.845),2.04),(.058,.03,.062),mat('#e89a10',ro=.15),n=12);ball((s*.228,Y(.868),2.04),(.03,.016,.05),ink,n=10);torus((s*.21,Y(.76),2.035),.11,.022,gold,(-80,0,s*8),n=18,k=5)
        lance([(s*.1,Y(.84),2.12),(s*.2,Y(.72),2.21),(s*.34,Y(.55),2.24),(s*.46,Y(.36),2.3)],.055,grn);ball((s*.1,Y(1.19),1.94),(.035,.02,.03),ink,n=8)
        tube([(s*.17,Y(.45),2.1),(s*.25,Y(.25),2.32),(s*.36,Y(.02),2.5),(s*.38,Y(-.2),2.72)],[.06,.052,.04,.008],gold,n=6);tube([(s*.31,Y(.12),2.42),(s*.45,Y(.1),2.56),(s*.5,Y(.02),2.68)],[.035,.026,.006],gold,n=6)   # 鹿角
        poly([(0,0),(.16,.1),(.36,.1),(.24,0),(.34,-.12),(.14,-.1)],grn,.04,(s*.3,Y(.3),1.98),(0,0,(-35 if s>0 else 215)),b=.012)
        tube([(s*.16,Y(1.1),1.84),(s*.3,Y(1.24),1.8),(s*.42,Y(1.2),1.62),(s*.46,Y(1.02),1.48),(s*.56,Y(.9),1.44)],[.022,.02,.016,.012,.005],gold,n=4)
        for i in range(6):   # 兩側鬃毛
            z=2.06-i*.15;lance([(s*.24,Y(.24),z),(s*(.4+.02*i),Y(.04),z+.05),(s*(.5+.02*i),Y(-.2),z-.03),(s*(.54+.03*i),Y(-.42),z+.07)],.085,(gold,grn,wh)[i%3])
        for i in range(3):lance([(s*.08*(i+.3),Y(.95-.1*i),1.5),(s*.1*(i+.3),Y(.98-.1*i),1.36),(s*.11*(i+.3),Y(.9-.1*i),1.2)],.045,(wh,gold)[i%2])
    for i in range(7):z=2.2-i*.27;lance([(0,Y(.22-.02*i),z),(0,Y(-.04-.03*i),z+.1),(0,Y(-.28-.02*i),z+.05),(0,Y(-.46),z+.18)],.1,(grn,gold)[i%2])
    ball((0,Y(.5),2.2),.12,mat('#e8303a',ro=.5,sheen=1),n=14,disp=.25,ds=.15);ball((0,Y(.63),2.18),.05,gold,n=10)
@bld(256)
def dtail(rn):
    red,gold,grn=LQ('#c8202a'),mat('#e8b030',ro=.3,noise_=.12,dirt=.45),LQ('#128a6a');N=[(0,-.25,0),(0,.1,.32),(0,.3,.72),(0,.22,1.1),(0,.02,1.38)];tube(N,[.28,.24,.19,.13,.08],red,n=10)
    for i in range(8):
        t=i/7*3.6;k=int(t);p=V(N[k]).lerp(V(N[k+1]),t-k);r=.27-.022*i
        for s in(-1,1):ball((s*r*.9,p.y,p.z),(.04,.08,.07),(grn,gold)[i%2],n=8)
        lance([(0,p.y+r*.6,p.z),(0,p.y+r+.16,p.z+.1),(0,p.y+r+.24,p.z+.26)],.07,(gold,grn)[i%2])
    for i in range(7):a=(i-3)*.34;lance([(0,.02,1.34),(math.sin(a)*.1,-.06-math.cos(a)*.2,1.5+math.cos(a)*.1),(math.sin(a)*.22,-.02-math.cos(a)*.34,1.66+math.cos(a)*.22),(math.sin(a)*.26,.06-math.cos(a)*.3,1.8+math.cos(a)*.4)],.09,(gold,grn,red)[i%3])
if __name__=='__main__':
    L=list(B) if sys.argv[1]=='all' else sys.argv[1].split(',');O=sys.argv[2];sm=int(sys.argv[3]) if len(sys.argv)>3 else 48;os.makedirs(O,exist_ok=True)
    for k in L:
        try:
            s=reset(sm,64,64);wd=s.world.node_tree;bi=wd.nodes['Background'].inputs[0];[wd.links.remove(l) for l in list(bi.links)];wd.nodes['Background'].inputs[0].default_value=(1,1,1,1);wd.nodes['Background'].inputs[1].default_value=1
            f,px=B[k];f(random.Random(5));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();src=[o for o in s.objects if o.type in('MESH','CURVE')]
            bm=bmesh.new();ms=[]
            for o in src:
                e=o.evaluated_get(dg);me=bpy.data.meshes.new_from_object(e);me.transform(o.matrix_world);off=len(ms);L_=[sl.material for sl in o.material_slots] or [None];ms+=L_
                if o.matrix_world.determinant()<0:me.flip_normals()
                for p in me.polygons:p.material_index=min(p.material_index,len(L_)-1)+off
                bm.from_mesh(me)
            bmesh.ops.triangulate(bm,faces=bm.faces);me=bpy.data.meshes.new('J');bm.to_mesh(me);bm.free()
            for o in list(s.objects):bpy.data.objects.remove(o)
            J=bpy.data.objects.new('J',me);bpy.context.collection.objects.link(J);[me.materials.append(m) for m in ms];bpy.context.view_layer.objects.active=J;J.select_set(True)
            while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
            me.uv_layers.new(name='bk')
            def unwrap(q):bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=R(60),island_margin=2.5/q,area_weight=.3,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
            def target(im):
                for m in {x.name:x for x in me.materials}.values():
                    n=m.node_tree;t=n.nodes.get('BK') or n.nodes.new('ShaderNodeTexImage');t.name='BK';t.image=im;[setattr(q,'select',False) for q in n.nodes];t.select=True;n.nodes.active=t
            # 第一次只烘遮蔽，把永遠看不到的面（埋在裡面、底部）刪掉，貼圖和面數都省
            unwrap(1024);im=bpy.data.images.new('ao',1024,1024);target(im);s.render.bake.margin=0;s.cycles.samples=8;wd.nodes['Background'].inputs[1].default_value=1;s.world.light_settings.distance=3;bpy.ops.object.bake(type='AO');A=np.empty(1024*1024*4,np.float32);im.pixels.foreach_get(A);A=A.reshape(1024,1024,4)[:,:,0];uv=me.uv_layers['bk'].data;bad=[]
            for p in me.polygons:
                q=[V(uv[l].uv) for l in p.loop_indices];c=(q[0]+q[1]+q[2])/3;v=max(A[min(1023,int(u.y*1024)),min(1023,int(u.x*1024))] for u in [c]+[c.lerp(x,k) for x in q for k in(.35,.65,.85)])
                if v<.02:bad.append(p.index)
            bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.faces[i] for i in bad],context='FACES');bm.to_mesh(me);bm.free();unwrap(px)
            im=bpy.data.images.new('bk',px,px,alpha=True);target(im);s.cycles.samples=sm;s.render.bake.margin=3;bpy.ops.object.bake(type='COMBINED',pass_filter={'DIRECT','INDIRECT','DIFFUSE','EMIT'})
            im.filepath_raw=f'{O}/{k}.png';im.file_format='PNG';im.save();me.calc_loop_triangles();nt=len(me.loop_triangles);uv=me.uv_layers['bk'].data;out=[]
            for t in me.loop_triangles:
                for i,l in enumerate(t.loops):v=me.vertices[t.vertices[i]].co;q=t.split_normals[i];out+=[v.x,v.z,-v.y,q[0],q[2],-q[1],uv[l].uv[0],1-uv[l].uv[1]]
            np.array(out,np.float32).tofile(f'{O}/{k}.f32');json.dump({'n':nt*3,'px':px},open(f'{O}/{k}.json','w'));print('OK',k,nt,'去掉',len(bad),flush=True)
        except Exception as e:
            import traceback;print('FAIL',k,traceback.format_exc()[-700:],flush=True)
