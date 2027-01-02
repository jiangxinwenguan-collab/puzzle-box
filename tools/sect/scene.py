"""師父，地掃好了：十二個場景。python3 scene.py yard 800 24  → /tmp/bl/sect/yard.png（再用 ink.py 上水墨淡彩）"""
import bpy,bmesh,math,random,sys,os
from mathutils import Vector,Matrix,noise
NM=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 400;SP=int(sys.argv[3]) if len(sys.argv)>3 else 12
OUT='/tmp/bl/sect';os.makedirs(OUT,exist_ok=True);R=random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def rgb(h):
    h=h.lstrip('#');f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4);return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
MT={}
def mat(c,n=.12,sc=3,ro=.85,em=0,st=None):
    """顏色加一點雜色；st=(x,y,z) 拉長成木紋"""
    k=(c,n,sc,ro,em,st)
    if k in MT:return MT[k]
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];C=rgb(c)
    if em:b.inputs['Emission Color'].default_value=C;b.inputs['Emission Strength'].default_value=em
    b.inputs['Roughness'].default_value=ro
    if n:
        g=t.nodes.new('ShaderNodeTexCoord');q=t.nodes.new('ShaderNodeMapping');q.inputs['Scale'].default_value=st or(1,1,1);z=t.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=sc;z.inputs['Detail'].default_value=5;r=t.nodes.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=tuple(x*(1-n*2.2) for x in C[:3])+(1,);r.color_ramp.elements[1].color=tuple(min(1,x*(1+n*1.6)) for x in C[:3])+(1,)
        t.links.new(g.outputs['Object'],q.inputs[0]);t.links.new(q.outputs[0],z.inputs['Vector']);t.links.new(z.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=C
    MT[k]=m;return m
WD=lambda c='#7a4a30',n=.16:mat(c,n,2.2,.7,0,(5,5,.6))
def obj(vs,fs,m,sm=False,nm='o'):
    me=bpy.data.meshes.new(nm);me.from_pydata([tuple(v) for v in vs],[],fs);me.update();o=bpy.data.objects.new(nm,me);S.collection.objects.link(o);me.materials.append(m)
    if sm:
        for p in me.polygons:p.use_smooth=True
    return o
def box(x,y,z,w,d,h,m,rz=0,bv=.02,rx=0,ry=0):
    """x,y 中心，z 底"""
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    if bv:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bv,w/4,d/4,h/4),segments=2,affect='EDGES')
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('b',me);S.collection.objects.link(o);me.materials.append(m);o.rotation_euler=(rx,ry,rz);o.location=(x,y,z+h/2);return o
def cyl(x,y,z,r,h,m,r2=None,n=20,rx=0,ry=0,rz=0):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h);me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=len(p.vertices)==4
    o=bpy.data.objects.new('c',me);S.collection.objects.link(o);me.materials.append(m);o.rotation_euler=(rx,ry,rz);o.location=(x,y,z+h/2);return o
def ball(x,y,z,r,m,s=(1,1,1),d=3,ns=0,fr=1.5):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=d,radius=1)
    for v in bm.verts:
        k=1+ns*noise.noise(v.co*fr+Vector((x,y,z)));v.co=Vector((v.co.x*r*s[0]*k,v.co.y*r*s[1]*k,v.co.z*r*s[2]*k))
    me=bpy.data.meshes.new('s');bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new('s',me);S.collection.objects.link(o);me.materials.append(m);o.location=(x,y,z);return o
def lathe(x,y,z,pr,m,n=28):
    vs=[];fs=[]
    for r,h in pr:
        for i in range(n):a=i/n*math.tau;vs.append((x+r*math.cos(a),y+r*math.sin(a),z+h))
    for j in range(len(pr)-1):
        for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    return obj(vs,fs,m,True)
def tube(ps,r,m,n=8):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=2;s=cu.splines.new('POLY');s.points.add(len(ps)-1)
    for i,p in enumerate(ps):s.points[i].co=(*p,1);s.points[i].radius=r if not callable(r) else r(i/(len(ps)-1))
    o=bpy.data.objects.new('t',cu);S.collection.objects.link(o);cu.materials.append(m);return o
def roof(x,y,z,w,d,h,c='#4a5560',ov=.9,rz=0,hip=.0,up=.35):
    """曲面瓦頂：w 寬（沿 x）、d 深、h 高；簷角往上翹。瓦壟用一條一條圓管"""
    g=[];m=mat(c,.14,4);W2=w/2+ov;D2=d/2+ov;ca,sa=math.cos(rz),math.sin(rz);T=lambda p:(x+p[0]*ca-p[1]*sa,y+p[0]*sa+p[1]*ca,z+p[2])
    def pt(u,v):# u -1..1 沿脊，v 0 脊 →1 簷
        e=abs(u)**5*up*v;s=(1-v)**1.55;return(u*(W2-hip*(1-v)*w*.5),D2*v,h*s+e)
    for sg in(1,-1):
        vs=[];fs=[];nu,nv=36,10
        for j in range(nv+1):
            for i in range(nu+1):p=pt(i/nu*2-1,j/nv);vs.append(T((p[0],sg*p[1],p[2])))
        for j in range(nv):
            for i in range(nu):a=j*(nu+1)+i;fs.append((a,a+1,a+nu+2,a+nu+1))
        obj(vs,fs,m,True)
        k=int(W2*2/.26)
        for i in range(k+1):
            u=i/k*2-1;tube([T((lambda p:(p[0],sg*p[1],p[2]+.03))(pt(u,j/8))) for j in range(9)],.055,m)
        # 簷口的圓瓦當
        for i in range(k+1):
            p=pt(i/k*2-1,1);q=T((p[0],sg*(p[1]+.01),p[2]+.02));ball(q[0],q[1],q[2],.065,mat('#5d6a72',.1),d=1)
        e=[T((lambda p:(p[0],sg*(p[1]-.05),p[2]-.07))(pt(i/24*2-1,1))) for i in range(25)];tube(e,.06,WD('#5a3424'))
    rd=mat('#39434c',.1,4);tube([T((u*(W2-hip*w*.5),0,h+.10+abs(u)**6*.28)) for u in[i/16*2-1 for i in range(17)]],.13,rd)
    for s in(-1,1):q=T((s*(W2-hip*w*.5),0,h+.5));ball(*q,.17,rd,(1,.7,1.6),2)
def lattice(x,y,z,w,h,rz=0,c='#6a3626',pa='#efe3c4',n=4,em=0):
    """格子窗／門"""
    ca,sa=math.cos(rz),math.sin(rz);P=lambda u,v=0:(x+u*ca-v*sa,y+u*sa+v*ca);f=WD(c);q=P(0,.02);box(q[0],q[1],z,w,.02,h,mat(pa,.05,3,.9,em),rz,0)
    for s in(-1,1):q=P(s*(w/2-.03));box(q[0],q[1],z,.07,.09,h,f,rz,.008)
    for k in(0,1,.33):q=P(0);box(q[0],q[1],z+k*(h-.07),w,.085,.07,f,rz,.008)
    for i in range(1,n):q=P(-w/2+w*i/n);box(q[0],q[1],z+h*.35,.022,.06,h*.63,f,rz,0)
    for j in range(1,n+2):q=P(0);box(q[0],q[1],z+h*.35+h*.63*j/(n+2),w,.06,.022,f,rz,0)
def leaves(cs,n,sz,cols,sq=1):
    """很多小葉片：cs=[(x,y,z,r)]"""
    for c in cols:
        vs=[];fs=[]
        for i in range(n//len(cols)):
            X,Y,Z,r=cs[R.randrange(len(cs))];a=R.random()*math.tau;b=math.acos(2*R.random()-1);k=r*(.72+.34*R.random());p=Vector((X+k*math.sin(b)*math.cos(a),Y+k*math.sin(b)*math.sin(a),Z+k*math.cos(b)*sq));e=Matrix.Rotation(R.random()*6.3,3,Vector((R.random()-.5,R.random()-.5,R.random()-.5)).normalized());s=sz*(.7+R.random()*.6);j=len(vs)
            vs+=[p+e@Vector(q) for q in((-s,0,0),(0,-s*.45,.1*s),(s,0,0),(0,s*.45,.1*s))];fs.append((j,j+1,j+2,j+3))
        obj(vs,fs,mat(c,.1,5,.85,.2))
def tree(x,y,h,cols,r=1.6,n=5200,sz=.085,tr='#4a382e',lean=.5,z=0):
    ps=[(x+lean*math.sin(i/9*2.2)*.6,y+.15*math.sin(i*.9),z+h*i/9*.8) for i in range(10)];tube(ps,lambda t:.20*(1-t*.72)*h/4,mat(tr,.2,3,.9,0,(4,4,.8)));cs=[]
    for i in range(9):
        a=i*2.4+.5;t=.48+.5*i/9;b=Vector(ps[int(t*9)]);e=b+Vector((math.cos(a)*r*(.5+.5*R.random()),math.sin(a)*r*.7,h*.10+h*.22*R.random()));m=(b+e)/2+Vector((0,0,.14));tube([b,m,e],lambda t:.065*(1-t*.7)*h/4,mat(tr,.2,3,.9,0,(4,4,.8)));cs.append((*e,r*(.38+.22*R.random())))
    cs.append((ps[9][0],ps[9][1],z+h*.94,r*.55));leaves(cs,n,sz,cols,.62);return cs
def pine(x,y,h,z=0,s=1,c=('#3f5e4a','#50705a','#31503f')):
    ps=[(x+.35*s*math.sin(i*.55),y,z+h*i/8) for i in range(9)];tube(ps,lambda t:.17*s*(1-t*.75),mat('#54402f',.2,3,.9,0,(4,4,.8)));cs=[]
    for i in range(3,9):
        for k in(0,1):
            a=i*2.1+k*3.1;q=ps[i];L=s*(1.5-.13*i)*(1+.3*R.random());e=(q[0]+math.cos(a)*L,q[1]+math.sin(a)*L*.6,q[2]+.1);tube([q,e],.04*s,mat('#54402f',.2));cs.append((*e,.62*s))
    leaves([(a,b,c_,r) for a,b,c_,r in cs],3600,.10*s,c,.28)
def mount(y,w,h,c,sd,bz=-3,x0=0,rough=1):
    """遠山：一片往上長的剪影，帶皺褶"""
    nu,nv=110,26;vs=[];fs=[]
    for j in range(nv+1):
        for i in range(nu+1):
            u=i/nu*2-1;e=(.5+.5*noise.noise(Vector((u*2.1+sd,sd*.7,0)))+.34*abs(noise.noise(Vector((u*6+sd,2,0))))*rough+.13*noise.noise(Vector((u*17+sd,5,0)))*rough);t=j/nv;vs.append((x0+u*w,y+(1-t)*-2.2+.6*noise.noise(Vector((u*15,t*5,sd))),bz+max(.1,e)*h*t))
    for j in range(nv):
        for i in range(nu):a=j*(nu+1)+i;fs.append((a,a+1,a+nu+2,a+nu+1))
    obj(vs,fs,mat(c,.10,.5,1),True)
def ground(c,n=.14,sc=1.2,w=40,z=0,ns=0):
    k=80;vs=[((i/k-.5)*w,(j/k-.3)*w,z+(ns*noise.noise(Vector((i*.16,j*.16,1))) if ns else 0)) for j in range(k+1) for i in range(k+1)];return obj(vs,[(j*(k+1)+i,j*(k+1)+i+1,(j+1)*(k+1)+i+1,(j+1)*(k+1)+i) for j in range(k) for i in range(k)],mat(c,n,sc,.95),True)
def slabs(x0,x1,y0,y1,s=.85,c=('#a9a494','#b5b0a0','#9a9586','#a8a79b'),z=0):
    y=y0;r=0
    while y<y1:
        x=x0-(r%2)*s*.5
        while x<x1:w=s*(.85+.4*R.random());box(x+w/2,y+s/2,z-.1+R.random()*.012,w-.03,s-.03,.12,mat(R.choice(c),.10,2.4,.95),0,.018);x+=w
        y+=s;r+=1
def steps(x,y,z,w,n,h=.16,d=.34,c='#aaa595',up=1):
    for i in range(n):box(x,y+up*d*i,z+h*i,w,d+.06,h,mat(c,.12,2.4,.95),0,.02)
def lantern(x,y,z,s=1,c='#c8402e'):
    lathe(x,y,z,[(.02*s,.0),(.12*s,.02*s),(.19*s,.12*s),(.21*s,.22*s),(.19*s,.32*s),(.12*s,.42*s),(.02*s,.44*s)],mat(c,.05,3,.6,1.1));cyl(x,y,z+.43*s,.09*s,.05*s,mat('#4a3020'));cyl(x,y,z-.05*s,.09*s,.05*s,mat('#4a3020'));cyl(x,y,z+.47*s,.008,.5,mat('#4a3020'));cyl(x,y,z-.28*s,.022*s,.24*s,mat('#d8a850',.05),.05*s)
def hall(x,y,w=8,h=3.2,base=.7,d=3.2,sign=None,c='#8f3c2c',n=5,rh=1.9,rc='#4a5560'):
    box(x,y,0,w+1.6,d+1.6,base,mat('#9c9788',.12,2,.95),0,.04);box(x,y+d/2-.1,base,w,.2,h,mat('#e8dcc0',.07,2,.95),0,0)
    for i in range(n+1):
        X=x-w/2+w*i/n;cyl(X,y-d/2,base,.16,h,WD(c));cyl(X,y-d/2,base,.25,.14,mat('#8a8576',.1));cyl(X,y+.3-d/2+.9,base,.13,h,WD(c))
        if i<n:
            cx=X+w/n/2
            lattice(cx-w/n*.24,y-d/2+1.25,base,w/n*.45,h*.86,c='#7a3b28');lattice(cx+w/n*.24,y-d/2+1.25,base,w/n*.45,h*.86,c='#7a3b28');box(cx,y-d/2,base+h-.62,w/n-.3,.09,.24,WD('#3f6a5c'),0,.01);tube([(X+.16,y-d/2,base+h-.66),(X+.42,y-d/2,base+h-.42)],.05,WD('#3f6a5c'));tube([(X+w/n-.16,y-d/2,base+h-.66),(X+w/n-.42,y-d/2,base+h-.42)],.05,WD('#3f6a5c'))
    box(x,y-d/2,base+h-.32,w+.5,.22,.3,WD('#7a3322'),0,.02);roof(x,y,base+h-.02,w,d,rh,rc)
    if sign:box(x,y-d/2-.16,base+h-.95,1.9,.08,.62,WD('#2e2420'),0,.03);box(x,y-d/2-.21,base+h-.88,1.72,.02,.48,mat('#3a2c24',.05),0,0);[box(x+k*.5,y-d/2-.225,base+h-.80+.03*abs(k),.22,.02,.30,mat('#d9ae58',.08,3,.5),.0,.03) for k in(-1,0,1)]
def jar(x,y,z,s,c='#7a5238'):lathe(x,y,z,[(.0,0),(.16*s,0),(.25*s,.14*s),(.27*s,.28*s),(.21*s,.44*s),(.13*s,.50*s),(.15*s,.54*s),(.0,.54*s)],mat(c,.14,3,.45))
def table(x,y,w=1.3,d=.8,h=.72,c='#6e4630'):
    box(x,y,h-.06,w,d,.07,WD(c),0,.015);[box(x+a*(w/2-.08),y+b*(d/2-.08),0,.07,.07,h-.05,WD(c),0,.01) for a in(-1,1) for b in(-1,1)]
def stool(x,y,h=.42):box(x,y,h-.05,.36,.3,.05,WD('#7e553a'),0,.01);[box(x+a*.13,y+b*.1,0,.05,.05,h-.04,WD('#7e553a'),0,0) for a in(-1,1) for b in(-1,1)]
def broom(x,y,z,l=1.5,ry=.2,rx=0):
    a=Vector((x,y,z));d=Vector((math.sin(ry),math.sin(rx),math.cos(ry))).normalized();tube([a+d*.45,a+d*l],.018,WD('#b98a54'))
    for i in range(90):
        q=Vector(((R.random()-.5)*.34,(R.random()-.5)*.16,0));tube([a+d*.52+q*.12,a+d*.25+q*.6,a+q],.006,mat('#c9a25e',.15))
    tube([a+d*.46+Vector((-.05,0,0)),a+d*.46+Vector((.05,0,0))],.035,mat('#7a3a2a'))
def rock(x,y,z,r,c='#8f8d82',s=(1,1,.7)):ball(x,y,z,r,mat(c,.16,1.6,.95),s,4,.55,1.3)
def bamboo(x,y,h,z=0,ln=0):
    k=int(h/.45);c=R.choice(['#6f9a5c','#7ea866','#5d8a52'])
    for i in range(k):cyl(x+ln*i*.02,y,z+i*.45,.045*(1-i/k*.35),.43,mat(c,.1,3,.5),n=10)
    leaves([(x+ln*h*.04+.3*math.sin(i),y+.25*math.cos(i*2),z+h*(.5+.07*i),.42) for i in range(7)],420,.14,['#6f9a5c','#8ab86e','#4f7d4a'],.7)
def person(x,y,c,s=1,z=0):
    ball(x,y,z+1.42*s,.13*s,mat('#d8b090',0),d=2);ball(x,y+.02,z+1.47*s,.14*s,mat('#2a2422',0),(1,1,.9),2);lathe(x,y,z,[(.26*s,0),(.24*s,.5*s),(.20*s,.95*s),(.24*s,1.2*s),(.09*s,1.32*s)],mat(c,.08))
def flag(x,y,h,c,rz=0,z=0,w=.9):
    cyl(x,y,z,.035,h,WD('#5a4030'));vs=[];fs=[];n=14
    for j in range(2):
        for i in range(n+1):t=i/n;vs.append((x+.04+t*w*math.cos(rz),y+math.sin(t*6)*.09*t+t*w*math.sin(rz),z+h-.08-(0 if j==0 else 1)*(1.3-.25*t)))
    for i in range(n):fs.append((i,i+1,n+2+i,n+1+i))
    obj(vs,fs,mat(c,.06,3,.8),True)
def hang(x,y,z,w,h,c,rz=0):box(x,y,z-h,w,.02,h,mat(c,.06,3,.9),rz,0)
def scatter(n,x0,x1,y0,y1,cols,s=.07,z=.03):
    for c in cols:
        vs=[];fs=[]
        for i in range(n//len(cols)):
            x,y=R.uniform(x0,x1),R.uniform(y0,y1);a=R.random()*6.3;k=s*(.7+R.random()*.6);j=len(vs);vs+=[(x+k*math.cos(a+q),y+k*.9*math.sin(a+q),z+R.random()*.02) for q in(0,1.9,3.1,4.6)];fs.append((j,j+1,j+2,j+3))
        obj(vs,fs,mat(c,.1))
CAM=((0,-9,1.7),(0,0,1.9),34);SUN=(4.2,(.9,.25,-.5),'#ffe9c4',.06);SKY=('#bcd3dc',1.0);FOG=None
def room(w=6,d=5,h=3.4,wc='#d9c8a4',fc='#7c553c',beam=True):
    box(0,0,-.1,w,d+2,.1,WD(fc),0,0)
    for i in range(int(w/.32)):box(-w/2+.16+i*.32,0,-.01,.30,d+2,.03,WD(R.choice(['#7c553c','#865e43','#70492f'])),0,.006)
    box(0,d/2,0,w,.15,h+2.4,mat(wc,.08,1.5,.95),0,0);[box(s*w/2,0,0,.15,d+2,h+2.4,mat(wc,.08,1.5,.95),0,0) for s in(-1,1)]
    for s in(-1,1):cyl(s*(w/2-.12),d/2-.12,0,.13,h,WD('#5e3826'))
    if beam:box(0,d/2-.1,h-.35,w,.2,.28,WD('#5e3826'),0,.02);[box(0,d/2-1.2-i*1.5,h-.2,w,.2,.22,WD('#553222'),0,.02) for i in range(3)]
# ---------------------------------------------------------------- 場景
def yard():
    global CAM
    ground('#8a8f74',.16,.6);slabs(-7,7,-7,5);hall(0,8,8.4,3.1,.9,3.2,1);steps(0,4.2,0,3.2,5,.18,.34)
    for s in(-1,1):box(s*9.2,5.5,0,6,.35,2.0,mat('#e9dfc6',.07,1.5,.95),0,0);roof(s*9.2,5.5,2.0,6,.3,.42,'#4a5560',.28,0,0,.1)
    tree(-3.9,3.2,4.9,['#d8893c','#c8642e','#e0a848','#b8502c'],2.0,8600,.10);scatter(420,-5.6,3.5,-5,4,['#d8893c','#c8642e','#e0a848'],.085)
    cyl(4.2,3.6,0,.42,.55,mat('#8f8c80',.12));cyl(4.2,3.6,.5,.34,.08,mat('#54707a',.05,3,.2));jar(3.4,4.5,0,1.25);jar(4.9,4.5,0,1,'#5d4634')
    broom(2.15,3.5,0,1.7,.20);leaves([(2.9,-1.2,.1,.34)],260,.085,['#d8893c','#c8642e','#e0a848'],.5)
    mount(34,42,17,'#8fa7a6',3.1);mount(48,60,27,'#b0c3c4',8.4);mount(24,34,8,'#748f84',5.2)
    CAM=((.3,-8.6,1.75),(0,3,2.35),40)
def drill():
    global CAM
    ground('#b9a27c',.14,.9);slabs(-7,7,3.2,4.2,.7);hall(3.6,9.5,7,2.8,.5,2.6,None,'#6e4a34',4,1.6)
    for i,(x,y,h) in enumerate([(-3.1,1.2,1.3),(-2.3,2.2,1.7),(-3.5,2.7,1.0),(-1.6,1.3,.85),(-2.6,3.4,2.1),(-4.2,1.7,1.9)]):cyl(x,y,0,.17,h,WD('#8a6244'));cyl(x,y,h-.02,.175,.03,mat('#d8b888',.08))
    for x in(1.3,3.3):
        cyl(x,2.4,0,.17,1.65,WD('#7a5236'));ball(x,2.4,1.78,.19,WD('#8a6244'));[cyl(x+k*.3,2.25,1.15+.14*j,.04,.7,WD('#9a7048'),ry=math.pi/2*1,rx=0) for j,k in((0,1),(1,-1))];cyl(x+.05,2.1,.55,.045,.62,WD('#9a7048'),rx=1.2);cyl(x,2.4,0,.34,.1,WD('#5e3e2a'))
    box(5.1,3.4,0,1.8,.12,.14,WD('#5e3826'));box(5.1,3.4,1.15,1.9,.1,.1,WD('#5e3826'));[box(5.1+s*.9,3.4,0,.1,.3,1.3,WD('#5e3826')) for s in(-1,1)]
    for i in range(5):
        x=4.45+i*.33;cyl(x,3.3,.1,.022,2.1,WD('#8a5a3a'));lathe(x,3.3,2.15,[(.0,0),(.05,.04),(.07,.14),(.0,.42)],mat('#b9c2c8',.05,3,.3))
    rock(-5.2,4.6,.5,1.05);rock(-4.3,5.0,.3,.6);pine(-6.0,6.4,5.6,s=1.5);flag(-.3,5.6,4.2,'#b8402e');flag(1.6,5.8,4.2,'#3f6a5c')
    mount(34,42,18,'#93a9a4',11.3);mount(48,60,26,'#b4c6c6',2.2);scatter(90,-5,5,-4,3,['#9a7c54','#c8a870'],.05)
    CAM=((.2,-7.2,1.6),(0,3,1.95),42)
def kitchen():
    global CAM,SUN,SKY
    room(6.4,4.6,3.3,'#cbb58e');box(-1.2,1.6,0,3.3,1.1,.86,mat('#b5a88e',.14,2,.95),0,.05);box(-1.2,1.6,.84,3.45,1.22,.09,mat('#8d8472',.12,2),0,.03)
    for x in(-2.0,-.5):
        lathe(x,1.5,.72,[(.0,.0),(.28,.06),(.44,.24),(.47,.26),(.44,.22)],mat('#2c2e30',.1,3,.4));box(x,1.03,.2,.44,.06,.38,mat('#1c1512',0),0,.08);ball(x,1.10,.34,.13,mat('#ff8a2e',0,1,1,9),(1.3,.3,.9),2);leaves([(x,1.02,.20,.14)],20,.10,['#5a3a24'],.3)
    lathe(-.5,1.5,.96,[(.45,.0),(.42,.1),(.22,.2),(.06,.24),(.05,.30),(.0,.31)],WD('#a87c4c'))
    cyl(-2.0,1.5,.94,.38,.02,mat('#d86a30',.14,8,.2));box(1.9,1.8,0,1.5,.7,.84,WD('#74492f'),0,.02);box(1.75,1.7,.84,.62,.4,.05,WD('#c49a68'),.1,.02)
    for i in range(3):cyl(1.55+.14*i,1.66,.90,.045,.30,mat('#f0e8d4',.04,3,.5),.02,rx=1.57,rz=.3)
    leaves([(1.5,1.95,1.0,.10),(2.2,1.9,.98,.13)],130,.07,['#5f9a4a','#83b85c'],.8);box(2.35,1.65,.84,.05,.34,.01,mat('#c4ccd0',.03,3,.2),.5,0)
    for j in range(2):
        box(1.75,2.14,1.55+j*.6,1.9,.34,.05,WD('#6a432c'),0,.01);[jar(1.05+i*.36,2.12,1.6+j*.6,.56+.12*R.random(),R.choice(['#7a5238','#b8a888','#506a6c','#8f3c2c','#d8ccb0'])) for i in range(5)]
    for i in range(6):
        x=-2.5+i*.5
        if i%2:[lathe(x+.05*math.sin(k*2.2),2.05,2.55-k*.10,[(.0,0),(.022,.02),(.03,.07),(.0,.15)],mat('#c8281e',.08,3,.35)) for k in range(8)]
        else:[ball(x+.05*math.sin(k*3),2.05,2.6-k*.11,.055,mat('#efe6d2',.06),(1,1,.9),2) for k in range(6)]
        cyl(x,2.05,2.5,.008,.5,mat('#6a5030'))
    box(-.2,2.24,1.45,1.0,.05,1.0,mat('#fff2cf',0,1,1,2.2),0,0);lattice(-.2,2.2,1.45,1.1,1.05,c='#5a3626',pa='#fff0c8',em=1.2)
    jar(-2.75,.5,0,1.6);jar(2.8,.9,0,1.5,'#5d4634');table(.9,-.3,1.2,.7);[lathe(.6+i*.3,-.3,.70,[(.0,0),(.06,0),(.12,.08),(.125,.085),(.0,.03)],mat('#e6dfcf',.03,3,.3)) for i in range(3)];[cyl(-2.9+.13*i,-.2,0,.07,.5,WD('#8a6244'),rx=.1) for i in range(5)]
    CAM=((.1,-4.6,1.55),(0,1.6,1.45),46);SUN=(2.4,(-.5,.9,-.6),'#ffd8a0',.3);SKY=('#e8c89a',.55)
def lib():
    global CAM,SUN,SKY
    w,d,h=6.6,4.8,3.3;box(0,0,-.1,w,d+2,.1,WD('#7c553c'));[box(-w/2+.16+i*.32,0,-.01,.30,d+2,.03,WD(R.choice(['#7c553c','#865e43','#70492f'])),0,.006) for i in range(20)]
    box(0,d/2,0,w,.15,h+2.6,mat('#d9ccac',.08,1.5,.95),0,0);[box(s*w/2,0,0,.15,d+2,h+2.6,mat('#d9ccac',.08,1.5,.95),0,0) for s in(-1,1)]
    def shelf(x,y,rz=0,n=5,W=1.5):
        ca,sa=math.cos(rz),math.sin(rz)
        for s in(-1,1):box(x+s*W/2*ca,y+s*W/2*sa,0,.06,.36,2.5,WD('#5e3826'),rz,.01)
        for j in range(n+1):
            z=.08+j*.47;box(x,y,z,W,.36,.04,WD('#6a432c'),rz,.005)
            if j<n:
                u=-W/2+.08
                while u<W/2-.12:
                    b=R.choice([.05,.06,.08]);t=R.random()
                    if t<.72:
                        H=.24+.12*R.random();box(x+(u+b/2)*ca,y+(u+b/2)*sa-.03,z+.04,b,.24,H,mat(R.choice(['#4a6a74','#8f4a38','#b89a5e','#5d6e4c','#6a5470','#d8cba8','#3c4a5c']),.08),rz,.006,ry=.0)
                    elif t<.86:b=.2;[cyl(x+(u+.05+.07*i)*ca,y+(u+.05+.07*i)*sa-.05,z+.07+.05*(i%2),.035,.02,mat('#e8dcb8',.04),rx=1.57) for i in range(2)];box(x+(u+.1)*ca,y+(u+.1)*sa-.02,z+.04,.18,.2,.07,mat('#e8dcb8',.05),rz,.03)
                    u+=b+.008
    shelf(-2.35,2.1);shelf(-.75,2.1);shelf(-3.0,.4,math.pi/2)
    # 樓梯通到天空
    for i in range(11):box(1.0+i*.20,1.55,.22+i*.30,.36,1.15,.05,WD('#8a6244'),0,.01)
    for s in(.98,2.12):tube([(1.0-.15,s,.05),(3.1,s,3.2)],.055,WD('#5e3826'));[cyl(1.1+i*.5,s,.3+i*.75,.025,.8,WD('#5e3826')) for i in range(5)];tube([(1.0,s,1.05),(3.15,s,4.25)],.035,WD('#5e3826'))
    box(-1.7,d/2-.1,h-.3,3.2,.2,.26,WD('#5e3826'),0,.02);[box(-1.9,d/2-1.2-i*1.4,h-.2,3.0,.2,.2,WD('#553222'),0,.02) for i in range(3)]
    table(-.5,-.2,1.5,.8,.7);box(-.75,-.25,.70,.42,.30,.03,mat('#f0e6cc',.03),.2,0);box(-.2,-.1,.70,.20,.26,.14,mat('#4a6a74',.08),-.3,.01);box(-.22,-.1,.84,.20,.26,.08,mat('#8f4a38',.08),.1,.01);jar(.08,-.25,.70,.30,'#3c5a62');[tube([(.08,-.25,.84),(.08+.05*k,-.25,1.12)],.008,WD('#a87c4c')) for k in(-1,0,1)];stool(-.5,-.95)
    lantern(-1.4,.9,2.1,1.1,'#d8a04a');[box(.4+i*.05,-1.6+i*.26,.06*i,.34,.26,.07,mat(['#4a6a74','#b89a5e','#8f4a38'][i],.08),i*.4,.01) for i in range(3)]
    mount(30,40,18,'#8fa7a6',4.1,-6);CAM=((.1,-4.9,1.65),(.15,1.5,1.85),47);SUN=(4.6,(-.75,.35,-.75),'#fff0cc',.05);SKY=('#bcd6e0',1.0)
def shop(x,y,w,c,rz,sg,rc='#4a5560',h=2.7,fl=True):
    ca,sa=math.cos(rz),math.sin(rz);P=lambda u,v:(x+u*ca-v*sa,y+u*sa+v*ca);q=P(0,1.2);box(q[0],q[1],0,w,2.2,h,mat('#e2d4b4',.08,1.5,.95),rz,0)
    for s in(-1,-.33,.33,1):q=P(s*w/2,0.05);cyl(q[0],q[1],0,.10,h,WD(c))
    q=P(0,.1);lattice(q[0],q[1],.0,w*.3,2.1,rz,c);q=P(-w*.33,.1);lattice(q[0],q[1],.75,w*.28,1.3,rz,c);q=P(w*.33,.1);lattice(q[0],q[1],.75,w*.28,1.3,rz,c);q=P(0,-.03);box(q[0],q[1],h-.62,w*.5,.08,.46,WD(sg),rz,.02);[box(*(P((k-1)*w*.13,-.09)),h-.52,w*.08,.02,.26,mat('#e6c878',.05),rz,.03) for k in range(3)]
    q=P(0,1.1);roof(q[0],q[1],h,w,2.1,1.1,rc,.55,rz,0,.25)
    if fl:
        for s in(-1,1):q=P(s*w*.42,-.45);lantern(q[0],q[1],h-.85,.95)
def town():
    global CAM,SUN
    ground('#a89878',.14,.7);slabs(-2.6,2.6,-6,18,.72,('#aaa390','#b6af9c','#9c9584'))
    shop(-4.5,2.0,4.2,'#7a3b28',math.pi/2+math.pi,'#2e2420');shop(-4.5,7.0,4.4,'#5a4030',math.pi*1.5,'#3a4a3c','#5a5048');shop(4.5,2.6,4.4,'#6e4a34',math.pi/2,'#4a2420','#4e5a58');shop(4.5,7.8,4.4,'#7a3b28',math.pi/2,'#2e2420')
    # 鎮口的牌樓
    for s in(-1,1):cyl(s*2.3,12.5,0,.2,4.3,WD('#8f3c2c'));box(s*2.3,12.5,0,.7,.7,.5,mat('#9c9788',.12),0,.05)
    box(0,12.5,3.3,5.2,.3,.5,WD('#3f6a5c'));box(0,12.3,3.38,1.9,.06,.34,mat('#d9ae58',.08));roof(0,12.5,4.2,4.8,.5,.8,'#4a5560',.5,0,0,.35)
    # 茶攤
    table(-1.9,.2,1.5,.7,.8);[cyl(-1.9+a*.8,.2+b*.5,0,.035,2.3,WD('#8a6244')) for a in(-1,1) for b in(-1,1)]
    vs=[];fs=[];n=12
    for j in(0,1):vs+=[(-2.9+i/n*2.0,-.55+j*1.5,2.25+.28*j+.03*math.sin(i*1.6)) for i in range(n+1)]
    for i in range(n):fs.append((i,i+1,n+2+i,n+1+i))
    obj(vs,fs,mat('#5ab0a4',.06,3,.9),True);[hang(-2.82+i*.167,-.56,2.27,.155,.26,['#5ab0a4','#efe6d0'][i%2]) for i in range(12)];lathe(-2.2,.2,.80,[(.0,0),(.14,0),(.19,.10),(.15,.22),(.05,.25),(.0,.28)],mat('#b0603c',.1,3,.4));[lathe(-1.7+i*.2,.1,.80,[(.0,0),(.05,0),(.07,.09),(.0,.03)],mat('#f4ecd8',.03)) for i in range(3)];flag(-2.95,-.7,3.3,'#3a8a80',0,0,.6)
    table(2.0,1.2,1.1,.7,.7);[ball(1.65+.17*(i%5),1.05+.2*(i//5),.78,.085,mat(['#d8642c','#e0a038','#a8c048'][i%3],.06,3,.5),d=2) for i in range(10)];jar(2.5,.2,0,1.1);[box(2.35,4.6+i*.1,.45*i,.6,.6,.42,WD('#9a7048'),.2*i,.02) for i in range(2)]
    for i,(x,y,c) in enumerate([(-.5,8.5,'#5a7a8a'),(.6,9.6,'#a85a4a'),(1.2,7.4,'#6a7a4a'),(-1.3,10.5,'#8a7a9a')]):person(x,y,c)
    mount(40,46,17,'#8fa7a6',6.1);mount(55,64,25,'#b4c6c8',1.4);tree(6.9,12,6,['#6f9a5c','#83ac66','#5a8450'],2.4,5000,.12)
    CAM=((.25,-6.3,1.7),(0,4,2.1),44);SUN=(4.4,(.7,.45,-.75),'#ffe6bc',.05)
def tea():
    global CAM,SUN,SKY
    room(7.4,5.4,3.9,'#d2bc92');box(0,1.9,0,3.6,1.5,.42,WD('#7a3b28'),0,.03);box(0,1.15,.0,3.7,.06,.46,WD('#5a2a1c'),0,.01);table(0,1.7,1.1,.55,.78+.42);box(0,1.44,.55,1.06,.02,.62,mat('#a8322a',.06),0,0)
    box(0,2.6,.42,3.3,.05,2.6,mat('#2f4a52',.10,.7),0,0);[box(-1.24+i*.83,2.55,.42,.05,.06,2.6,WD('#5a2a1c'),0,0) for i in range(4)];ball(.75,2.53,2.25,.32,mat('#f4e4b0',.03,1,1,.5),(1,.03,1));obj([(-1.6,2.53,.95),(-1.0,2.53,1.6),(-.55,2.53,1.25),(.1,2.53,1.9),(.7,2.53,1.3),(1.6,2.53,1.6),(1.6,2.53,.45),(-1.6,2.53,.45)],[(0,7,6,5,4,3,2,1)],mat('#1f363e',.12,1))
    box(-.25,1.62,1.20,.20,.07,.05,WD('#3a2418'),.3,.01);lathe(.3,1.7,1.20,[(.0,0),(.08,0),(.12,.07),(.1,.13),(.0,.17)],mat('#b0603c',.08,3,.4));fan=[(0+.02,1.55,1.30)];
    for s in(-1,1):hang(s*2.15,2.55,3.3,.5,2.2,'#a8322a');[lantern(s*(1.5+i*1.05),1.2-i*.9,2.55,1.25) for i in range(2)];cyl(s*2.0,1.1,0,.13,3.9,WD('#7a3b28'))
    for x,y in((-2.1,-.3),(2.1,-.2),(-.9,-1.35),(1.15,-1.45)):
        table(x,y,.95,.95,.68);stool(x-.75,y);stool(x+.75,y);lathe(x,y,.68,[(.0,0),(.09,0),(.13,.08),(.1,.16),(.0,.2)],mat('#5a7a80',.08,3,.4));[lathe(x+a*.28,y+b*.2,.68,[(.0,0),(.04,0),(.055,.06),(.0,.02)],mat('#f4ecd8',.03)) for a,b in((-1,1),(1,-1),(1,1))];scatter(16,x-.3,x+.3,y-.3,y+.3,['#3a3028','#e8dcc0'],.016,.69)
    for s in(-1,1):lattice(s*3.58,-.2,1.0,1.5,1.5,math.pi/2,'#5a3626','#ffe6b0',5,.9)
    CAM=((0,-5.6,1.75),(0,1.3,1.72),45);SUN=(1.6,(.9,.4,-.6),'#ffd8a0',.3);SKY=('#e6b884',.6)
def hill():
    global CAM,SUN,FOG
    g=ground('#6f8a5c',.2,.9,36,0,.5);vs=[];fs=[];n=40
    for i in range(n+1):
        t=i/n;y=-6+t*16;x=1.1*math.sin(t*5)*t;w=.95*(1-t*.5);z=.12+.28*max(0,noise.noise(Vector((0,y*.4,2))))+t*.9;vs+=[(x-w,y,z),(x+w,y,z)]
    for i in range(n):fs.append((i*2,i*2+1,i*2+3,i*2+2))
    obj(vs,fs,mat('#b9a47c',.16,1.5,.95),True)
    for i in range(13):
        s=-1 if i%2 else 1;bamboo(s*(2.4+1.9*R.random()),1+i*.62,5.2+1.8*R.random(),0,R.uniform(-1,1))
    rock(-2.3,-1.2,.25,.75);rock(-3.1,-.6,.3,.55);rock(2.5,-.8,.2,.6);rock(2.3,4.2,.4,.9);box(1.65,.9,.1,.55,.16,1.05,mat('#9a988c',.16,2,.95),-.25,.06);pine(-4.2,7.5,6.4,s=1.8);pine(4.6,9.5,7,s=1.9)
    # 瀑布
    rock(.6,14,2.2,3.2,'#7f8a84',(1.5,.8,1.3));rock(-3.2,14.5,1.6,2.6,'#8a948c',(1.2,.8,1.4));vs=[(-1.25+.5*u+.05*math.sin(j),11.7-.02*j,5.0-j*.45) for j in range(12) for u in(0,1,2)];obj(vs,[(j*3+u,j*3+u+1,j*3+u+4,j*3+u+3) for j in range(11) for u in range(2)],mat('#c4dfe8',.22,2.2,.4,.12,(7,1,.5)),True)
    leaves([(R.uniform(-5,5),R.uniform(-3,7),.15,.28) for i in range(44)],5200,.10,['#5f8a4c','#7ea85e','#8fb86a','#4f7644'],.8);leaves([(R.uniform(-3,3),R.uniform(-3,4),.2,.2) for i in range(12)],160,.05,['#f0d868','#f4f0e4','#d88aa8'],.9)
    mount(36,44,20,'#9ab0ac',9.1);CAM=((.1,-6.6,1.6),(0,4,2.35),44);SUN=(4.4,(.65,.5,-.7),'#fff0c8',.1)
def sroom():
    global CAM,SUN,SKY
    room(5.2,4.2,2.9,'#b8a684','#6a4a34');box(-1.35,1.1,0,2.0,1.15,.42,WD('#6a432c'),0,.02);box(-1.35,1.1,.42,1.95,1.1,.10,mat('#d8cba4',.1,4),0,.04);box(-1.05,1.1,.50,1.3,1.12,.12,mat('#5a7a8e',.1,3),0,.06);ball(-2.0,1.15,.60,.22,mat('#e8dcc4',.05),(.9,1.3,.42))
    for j in range(6):
        for i in range(9-j):cyl(1.15+i*.17+j*.085,1.75,.09+j*.155,.085,.7,WD(R.choice(['#8a6244','#7a5236','#9a7048'])),rx=math.pi/2);
    for j in range(6):
        for i in range(9-j):cyl(1.15+i*.17+j*.085,1.395,.09+j*.155+.35-.35,.082,.01,mat('#d8b888',.1),rx=math.pi/2)
    box(.05,2.02,1.15,1.05,.05,1.1,mat('#bcd4f4',0,1,1,2.0),0,0);lattice(.05,1.98,1.12,1.15,1.15,c='#4a3022',pa='#c8dcf8',em=.9)
    lathe(.55,.2,0,[(.0,.02),(.19,.0),(.24,.34),(.25,.35),(.22,.33),(.17,.04)],WD('#8a6244'));cyl(.55,.2,.22,.215,.01,mat('#7aa4b4',.03,3,.1));[ball(.55,.2,1.0+i*.55,.022,mat('#cfe6f0',0,1,.1,.5),(1,1,1.7),2) for i in range(3)];broom(-.22,1.75,0,1.7,-.14)
    table(1.5,.35,.7,.5,.5);lathe(1.45,.35,.5,[(.0,0),(.06,0),(.05,.03),(.02,.05),(.02,.10),(.07,.13),(.0,.11)],mat('#8a6a3c',.1,3,.4));ball(1.45,.35,.68,.035,mat('#ffc860',0,1,1,14),(.7,.7,1.5),2);box(1.72,.30,.5,.22,.16,.04,mat('#4a6a74',.08),.3,.01)
    L=bpy.data.lights.new('p','POINT');L.energy=26;L.color=(1,.72,.38);L.shadow_soft_size=.1;o=bpy.data.objects.new('p',L);S.collection.objects.link(o);o.location=(1.4,.15,.9)
    jar(-2.2,-.3,0,1.1);[tube([(2.2,-.6+.05*i,.1+.05*i),(1.5,-.3+.02*i,.12+.05*i)],.02,mat('#c9a25e',.1)) for i in range(5)];CAM=((0,-4.2,1.5),(0,1.4,1.25),45);SUN=(1.5,(-.25,-.9,-.55),'#a8c4f0',.2);SKY=('#7088b0',.42)
def gate():
    global CAM,SUN,SKY
    ground('#7f8a68',.18,.8);steps(0,-5,-1.9,3.6,12,.16,.5);box(0,4.2,-.1,9,6,.1,mat('#a9a494',.12,2));slabs(-4,4,1.2,7,.8)
    for s in(-1,1):
        cyl(s*1.9,2.2,0,.22,3.7,WD('#8f3c2c'));cyl(s*3.5,2.2,0,.18,2.9,WD('#8f3c2c'));box(s*1.9,2.2,0,.75,.75,.5,mat('#9c9788',.12),0,.05);box(s*3.5,2.2,0,.65,.65,.4,mat('#9c9788',.12),0,.05);box(s*2.7,2.2,2.3,1.9,.2,.36,WD('#3f6a5c'));roof(s*2.75,2.2,2.85,1.9,.5,.6,'#4a5560',.42,0,0,.3);box(s*6.4,2.4,0,5,.35,1.8,mat('#e9dfc6',.07,1.5,.95));roof(s*6.4,2.4,1.8,5,.3,.4,'#4a5560',.28,0,0,.1);lantern(s*1.25,2.0,2.45,1.1)
    box(0,2.2,2.95,4.1,.26,.5,WD('#3f6a5c'));box(0,2.0,2.5,1.9,.08,.55,WD('#2e2420'),0,.03);[box(k*.5,1.945,2.62,.24,.02,.30,mat('#d9ae58',.08),0,.03) for k in(-1,0,1)];roof(0,2.2,3.6,3.9,.7,1.0,'#4a5560',.6,0,0,.45)
    hall(0,13,8,2.8,.6,3,None);pine(-4.6,.6,5.4,s=1.6);tree(4.8,1.0,4.6,['#d8893c','#c8642e','#e0a848'],1.7,4200,.1);rock(-3.3,-1.0,0,.7);rock(3.4,-1.4,-.2,.8);broom(1.3,1.7,0,1.6,.17);scatter(140,-3,3,-.5,5,['#d8893c','#c8642e'],.08)
    mount(36,44,19,'#a89aa0',7.7);mount(50,62,28,'#d0b4a8',3.3);CAM=((.2,-7.8,.9),(0,2,1.95),42);SUN=(4.6,(.8,.7,-.32),'#ffc48a',.05);SKY=('#e6c8b4',.95)
def peak():
    global CAM,SUN,SKY
    ground('#8d9088',.2,.8,13,0,.25);[rock(x,y,z,r,'#8a8f8c',(1,1,1.2)) for x,y,z,r in((-4,1,.2,1.6),(4.2,1.8,.3,1.8),(-5,4,.5,2.2),(3.2,-1.6,0,.7),(-2.9,-1.8,0,.6))];slabs(-2.2,2.2,-5,4.2,.8,('#b4b4ae','#c0c0ba','#a6a6a0'),.2)
    for a in range(6):
        t=a*math.tau/6+.52;cyl(1.5*math.cos(t),5.4+1.5*math.sin(t),.5,.12,2.5,WD('#5a7080'));
    cyl(0,5.4,0,2.3,.5,mat('#b4b4ae',.1),n=6);cyl(0,5.4,3.0,2.3,.14,WD('#4a6070'),n=6,rz=.52);o=lathe(0,5.4,3.1,[(2.6,.12),(2.0,.25),(1.3,.65),(.6,1.3),(.12,1.9),(.2,2.05),(.0,2.35)],mat('#44586a',.1,3),6)
    [tube([(0+math.cos(k*math.tau/6)*r,5.4+math.sin(k*math.tau/6)*r,3.1+h+.03) for r,h in((2.65,.16),(2.0,.25),(1.3,.65),(.6,1.3),(.12,1.9))],.06,mat('#33444f')) for k in range(6)];box(0,5.4,.5,.9,.9,.5,mat('#c8c8c2',.1),0,.04)
    pine(-3.0,3.2,4.6,.6,1.35);pine(4.0,4.6,5.2,.6,1.5)
    for i in range(70):
        x=R.uniform(-30,30);y=R.uniform(13,46);ball(x,y,-2.2+R.random()*1.1+y*.02,1.6+R.random()*2.6,mat('#f6f8fa',.03,1,1,.14),(1.9,1.2,.5),3,.35)
    mount(30,30,8,'#9ab0bc',2.6,-3,-14);mount(40,40,13,'#b4c6d2',6.6,-3,10);mount(52,64,15,'#c8d6e0',1.2,-3);CAM=((.1,-6.6,1.75),(0,4,2.35),43);SUN=(4.2,(.6,.8,-.42),'#ffeccc',.05);SKY=('#b4cfe4',1.05)
def arena():
    global CAM,SUN
    ground('#b0a284',.14,.8);box(0,3,0,7.2,5.4,.95,WD('#7a5236'),0,.03);[box(-3.45+i*.46,3,.94,.43,5.4,.05,WD(R.choice(['#a87c54','#b48860','#9a7048'])),0,.01) for i in range(16)];box(0,.27,.1,7.2,.05,.75,mat('#a8322a',.07),0,0);[box(-3+i*1.0,.23,.35,.34,.03,.34,mat('#d9ae58',.08),0,.1,ry=.785) for i in range(7)]
    for x in(-3.5,3.5):
        for y in(.4,5.6):cyl(x,y,.9,.09,1.2,WD('#8f3c2c'));ball(x,y,2.16,.13,mat('#d9ae58',.06,3,.4))
    for x in(-3.5,3.5):tube([(x,.4,1.75),(x,3,1.6),(x,5.6,1.75)],.035,mat('#a8322a'))
    tube([(-3.5,5.6,1.75),(0,5.6,1.62),(3.5,5.6,1.75)],.035,mat('#a8322a'));steps(0,-.85,0,1.8,5,.19,.24)
    for s in(-1,1):cyl(s*4.7,2.2,.45,.62,.75,mat('#a8322a',.08),n=28,rx=math.pi/2);cyl(s*4.7,1.79,.45,.56,.76,mat('#eadfc2',.05),n=28,rx=math.pi/2);box(s*4.7,2.2,0,.9,.6,.5,WD('#5e3826'));[flag(s*(3.9+i*1.3),6.4+i*.5,5.2-.3*i,['#a8322a','#3f6a5c','#d9a848'][i%3],0 if s>0 else math.pi) for i in range(3)]
    hall(0,11.5,9,3.0,1.3,3,1,'#8f3c2c',5,2.0)
    for i in range(46):x=R.uniform(-8,8);y=R.uniform(7.0,9.2);person(x,y,R.choice(['#5a7a8a','#a85a4a','#6a7a4a','#8a7a9a','#c8b890','#4a5a6a']),.95+R.random()*.1,.35+(y-7)*.2)
    mount(38,46,19,'#93a9a4',1.9);mount(52,64,27,'#b6c8c8',7.2);CAM=((0,-7.4,2.1),(0,3,2.35),43);SUN=(4.5,(.75,.4,-.7),'#ffeac4',.05)
def west():
    global CAM,SUN
    for k in range(9):
        y=3+k*1.55;z=.45*k;w=22;nu=60;vs=[];fs=[]
        for j in range(5):
            for i in range(nu+1):
                u=i/nu*2-1;dy=1.3*math.cos(u*3.1+.6)+.4*math.sin(u*7);a=j/4*math.pi;vs.append((u*w/2,y+dy-.36*math.cos(a),z+.42*math.sin(a)+.05*noise.noise(Vector((u*30,j,k)))))
        for j in range(4):
            for i in range(nu):q=j*(nu+1)+i;fs.append((q,q+1,q+nu+2,q+nu+1))
        obj(vs,fs,mat(['#5f9a58','#6fa862','#548c50'][k%3],.2,7,.9),True);vs=[((i/nu*2-1)*w/2,y+1.3*math.cos((i/nu*2-1)*3.1+.6)+.4*math.sin((i/nu*2-1)*7)+d,z-.02+e) for d,e in((.3,0),(1.5,.45)) for i in range(nu+1)];obj(vs,[(i,i+1,nu+2+i,nu+1+i) for i in range(nu)],mat('#a8885c',.15,2,.95),True)
    ground('#b0a078',.14,.8);slabs(-2.4,2.4,-6,1.6,.75);table(-1.9,-.2,1.5,.8,.62);[stool(-2.9,-.2),stool(-.9,-.2)];lathe(-1.9,-.2,.62,[(.0,0),(.13,0),(.18,.10),(.14,.21),(.05,.24),(.0,.28)],mat('#b0603c',.1,3,.4));[lathe(-1.9+a*.42,-.1+b*.15,.62,[(.0,0),(.05,0),(.065,.08),(.0,.03)],mat('#f4ecd8',.03)) for a,b in((-1,0),(1,0),(1,-1))]
    # 白色圓頂的總壇
    box(3.9,9.5,2.0,4.4,3,2.3,mat('#f0e8d6',.05,1.5,.95),0,.05);lathe(3.9,9.5,4.3,[(1.35,0),(1.45,.25),(1.3,.75),(.9,1.2),(.35,1.5),(.08,1.75),(.05,2.1),(.0,2.2)],mat('#4a9a94',.08,3,.5));[lattice(3.9+k*1.3,7.96,2.5,.8,1.4,0,'#3a7a74') for k in(-1,0,1)];[flag(x,7.2,3.6,c,0,1.2,.7) for x,c in((1.5,'#3a8a80'),(6.3,'#e8dcc0'))]
    for x,y,z in((-3.6,5.6,.6),(-.9,8.4,1.6),(1.2,4.7,.4)):person(x,y,'#4a8a84',1,z);cyl(x,y,z+1.46,.34,.16,mat('#d8b878',.08),.02)
    tree(-5.6,3.2,5.0,['#6f9a5c','#8ab86e','#5a8450'],2.0,5200,.11);lantern(-3.2,.8,2.1,1.1,'#3a9a90');cyl(-3.2,.8,0,.04,3.1,WD('#6a432c'));jar(2.3,.4,0,1.3);jar(3.0,.7,0,1.0,'#506a6c');mount(36,44,20,'#9ab4b0',5.5,1);mount(50,62,28,'#bccfce',9.8,1);CAM=((.1,-6.5,1.8),(0,4,2.35),44);SUN=(4.3,(-.6,.5,-.72),'#fff0cc',.05)
dict(yard=yard,drill=drill,kitchen=kitchen,lib=lib,town=town,tea=tea,hill=hill,room=sroom,gate=gate,peak=peak,arena=arena,west=west)[NM]()
# ---------------------------------------------------------------- 算圖
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;co.location=CAM[0];co.rotation_euler=(Vector(CAM[1])-Vector(CAM[0])).to_track_quat('-Z','Y').to_euler();c.sensor_fit='HORIZONTAL';c.angle=math.radians(CAM[2])
l=bpy.data.lights.new('s','SUN');l.energy=SUN[0];l.color=rgb(SUN[2])[:3];l.angle=SUN[3];lo=bpy.data.objects.new('s',l);S.collection.objects.link(lo);lo.rotation_euler=Vector(SUN[1]).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=rgb(SKY[0]);b.inputs[1].default_value=SKY[1]
S.render.engine='CYCLES';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.resolution_x=W;S.render.resolution_y=int(W*1.15);S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('TH','2'));S.view_settings.view_transform='Standard';S.view_settings.exposure=-.25
vl=S.view_layers[0];vl.use_pass_z=True;vl.use_pass_normal=True;S.render.image_settings.file_format='OPEN_EXR_MULTILAYER' if hasattr(S.render.image_settings,'media_type')==False else S.render.image_settings.file_format
im=S.render.image_settings
if hasattr(im,'media_type'):im.media_type='MULTI_LAYER_IMAGE'
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';S.render.filepath=f'{OUT}/{NM}.exr';bpy.ops.render.render(write_still=True);print('done',NM)
