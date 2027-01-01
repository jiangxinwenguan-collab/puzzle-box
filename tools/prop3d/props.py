"""立體競速遊戲的佈景看板：每種一張去背圖。python3 props.py 名稱,名稱|all 輸出資料夾 [最長邊像素] [取樣]；再跑 props_pack.py 併成 scene/props.webp"""
import json
from pk import *
P={}
def prop(f):P[f.__name__]=f;return f
W=lambda c='#8a6238',sc=1.5,**k:mat(c,tex='weathered_planks',sc=sc,ro=.75,mix=.35,dirt=.5,**k)
ST=lambda c='#9a9890',sc=1.6,**k:mat(c,tex='rock_wall_10' if k.pop('wall',0) else 'rock_face_03',sc=sc,ro=.85,mix=.3,dirt=.55,**k)
GR=lambda:model('grass_medium_02',w=1)
def tuft(rn,n,r,h=.5,a='grass_medium_02'):
    for i in range(n):t=rn.random()*TAU;q=r*rn.random()**.5;model(a,(math.cos(t)*q,math.sin(t)*q,-.03),rn.random()*360,h=h*(.7+.5*rn.random()))
# 闊葉樹、針葉樹
def tree(a,h,n=1,**k):
    def f(rn):
        for i in range(n):model(a,(math.cos(i*2.1)*.3*(n>1),math.sin(i*2.1)*.3*(n>1),0),h=h*(1-.07*i),rot=40+i*131,**k)
    return f
LF=('leaves','twigs')
P['round0']=tree('tree_small_02',6.5,2,hue=-.015,sat=1.35,val=2.3,leaf=LF);P['round1']=tree('island_tree_01',5.6,1,hue=.05,sat=1.3,val=2.3,leaf=LF);P['round2']=tree('island_tree_02',6.2,2,hue=.045,sat=1.35,val=2.4,leaf=LF)
P['pine0']=tree('fir_sapling_medium',8,2,pick=0,hue=.04,sat=1.15,val=2.2);P['pine1']=tree('fir_sapling_medium',8,2,pick=1,hue=.06,sat=1.1,val=2.);P['pines0']=tree('fir_sapling_medium',8,2,pick=0,hue=.07,val=2.2,sat=1.1,snow=.30);P['pines1']=tree('fir_sapling_medium',8,2,pick=1,hue=.07,val=2.2,sat=1.1,snow=.30)
P['maple0']=tree('tree_small_02',6.4,2,hue=-.27,sat=1.7,val=3.2,leaf=LF);P['maple1']=tree('island_tree_02',6.2,2,hue=-.155,sat=1.5,val=3.4,leaf=LF)
def bush(**k):
    def f(rn):
        for i,(x,y,h) in enumerate(((0,.15,1.5),(.75,-.1,1.15),(-.75,-.05,1.25),(.3,-.45,.9),(-.3,-.5,.85))):model('searsia_lucida',(x,y,-.05),i*77,h=h,pick=(2,3,1,4,3)[i],**k)
    return f
P['bush0']=bush(hue=.03,sat=1.3,val=2.1,leaf=LF);P['bush1']=bush(hue=-.02,sat=1.3,val=2.5,leaf=LF);P['bush2']=bush(hue=-.19,sat=1.6,val=3,leaf=LF)
def tuft(rn,n,r,h=.5,a='grass_medium_02'):
    for i in range(n):t=rn.random()*TAU;q=r*rn.random()**.5;model(a,(math.cos(t)*q,math.sin(t)*q,-.03),rn.random()*360,h=h*(.7+.5*rn.random()),pick=rn.choice((2,3,4)) if a[-1]=='2' else rn.randrange(6),hue=.08,sat=1.25,val=2.)
def bloom(rn,x,y,h,c,cc='#ffc42e',n=9,r=.16):
    st=mat('#5a8a34',ro=.6);lx=rn.uniform(-.08,.08);tube([(x,y,0),(x+lx*.3,y,h*.5),(x+lx,y-.03,h)],.014,st,6);ti=Matrix.Translation((x+lx,y-.03,h))@Matrix.Rotation(R(rn.uniform(15,50)),4,'X')@Matrix.Rotation(R(rn.uniform(-20,20)),4,'Y');pm=mat(c,ro=.55,ss=.3,noise_=.08)
    for k in range(n):
        a=k/n*TAU;o=ball((0,0,0),(r*.62,r*.27,.012),pm,n=12);o.matrix_world=ti@Matrix.Rotation(a,4,'Z')@Matrix.Translation((r*.62,0,.012*(k%2)))@Matrix.Rotation(R(-14),4,'Y')@Matrix.Diagonal((r*.62,r*.27,.012,1))
    o=ball((0,0,0),.05,mat(cc,ro=.9,noise_=.3,nsc=30));o.matrix_world=ti@Matrix.Translation((0,0,.015))@Matrix.Diagonal((.055,.055,.035,1))
    for s in(-1,1):
        o=ball((0,0,0),1,st,n=10);o.matrix_world=Matrix.Translation((x+s*.09,y,h*.35))@Matrix.Rotation(R(s*-35),4,'Y')@Matrix.Diagonal((.11,.035,.01,1))
@prop
def flower0(rn):
    tuft(rn,12,.95,.38);cs=['#ffffff','#ffd23a','#ff7a9a','#ffffff','#c48aff']
    for i in range(15):t=i*2.4;q=.95*((i+.5)/15)**.5;bloom(rn,math.cos(t)*q,math.sin(t)*q,rn.uniform(.35,.7),cs[i%5])
@prop
def flower1(rn):
    tuft(rn,10,.8,.36);cs=['#ff5a4a','#ff9a3a','#ff5a8a','#ffd84a']
    for i in range(12):t=i*2.4+1;q=.85*((i+.5)/12)**.5;bloom(rn,math.cos(t)*q,math.sin(t)*q,rn.uniform(.35,.65),cs[i%4],'#5a3a1a',7,.17)
P['grass0']=lambda rn:tuft(rn,9,.3,.6);P['grass1']=lambda rn:tuft(rn,7,.26,.5,'grass_medium_01')
@prop
def fern(rn):
    for i in range(7):t=i*2.4;q=.15*i;model('fern_02',(math.cos(t)*q,math.sin(t)*q,0),i*97,w=1.3,pick=(1,2)[i%2],hue=.03,sat=1.25,val=2.2)
@prop
def stump(rn):model('tree_stump_01',h=1.25,val=1.3);tuft(rn,5,1,.4)
# 石頭
def rocks(L,**k):
    def f(rn):
        for a,x,y,h,r in L:model(a,(x,y,-.08),r,h=h,**k)
        bs=k.get('snow',0)
        if not bs and k.get('val',1)>.6:tuft(rn,4,1.3,.35)
    return f
RL=[('namaqualand_boulder_02',0,.2,1.5,20),('rock_07',1.2,-.3,.7,60),('boulder_01',-1.3,-.1,.9,130)]
P['rock']=rocks(RL,val=1.25);P['rock2']=rocks(RL,val=1.2,snow=.45);P['rock3']=rocks(RL,val=.42,sat=.5);P['rock4']=rocks([('moon_rock_01',0,.2,1.6,0),('moon_rock_03',1.4,-.3,.9,70),('moon_rock_01',-1.3,-.3,.8,150)],val=1.4)
@prop
def mesa(rn):
    m=mat('#c8764a',tex='rock_face_03',sc=7,ro=.9,mix=.15,bump=1.4,dirt=.5,noise_=.25,nsc=.5);L=[(9.5,0),(7.4,2.2),(6.4,4),(6.5,6.4),(5.5,7),(5.7,11),(4.9,12.6),(0,12.9)]
    o=lathe(L,m,n=90,wob=lambda a,i:1+.14*noise.noise(V((math.cos(a)*1.6,math.sin(a)*1.6,i*.35)))+.05*noise.noise(V((math.cos(a)*6,math.sin(a)*6,i*.8))),smooth=False);d=o.modifiers.new('s','SUBSURF');d.subdivision_type='SIMPLE';d.levels=d.render_levels=2;t=bpy.data.textures.new('v','VORONOI');t.noise_scale=1.5;q=o.modifiers.new('d','DISPLACE');q.texture=t;q.strength=.9
    for z,c in((3.1,'#e8b27a'),(8.8,'#b5583a')):lathe([(6.62,-.35),(6.72,0),(6.62,.35)],mat(c,tex='rock_face_03',sc=5,ro=.9,mix=.1),(0,0,z),n=80,wob=lambda a,i:1+.06*noise.noise(V((math.cos(a)*2,math.sin(a)*2,z))))
def spike_(c,seed,em=0):
    def f(rn):
        for i in range(4):
            h=(6,4,2.8,1.8)[i];x,y=(0,1.3,-1.4,.5)[i],(.3,0,-.2,-1.1)[i];o=lathe([(h*.24,-.3),(h*.2,h*.25),(h*.13,h*.6),(h*.05,h*.92),(0,h)],mat(c,tex='rock_face_03',sc=2,ro=.8,mix=.1,dirt=.5,bump=1.5),(x,y,0),(rn.uniform(-9,9),rn.uniform(-9,9),rn.random()*360),n=9,wob=lambda a,i:1+.22*noise.noise(V((a*2,i*1.3,seed))),smooth=False);bev(o,.05)
        if em:
            for i in range(6):tube([(rn.uniform(-.1,.1)+(i-2.5)*.55+.12*math.sin(j*1.9+i),-1.5+.2*abs(i-2.5),.02+j*.16) for j in range(7)],[.07,.06,.055,.05,.035,.02,.008],mat('#ff6a10',em=1.1,key='lv'),6)
    return f
P['spike']=spike_('#4a3a40',3,1)
# 沙漠
@prop
def palm0(rn):palm(rn,7.5,1.3)
@prop
def palm1(rn):palm(rn,6,-.9)
def palm(rn,h,b):
    tr=mat('#a8845c',tex='bark_willow' if 0 else 'weathered_planks',sc=.6,ro=.9,mix=.3,dirt=.4,bump=1.5);pts=[(b*(i/12)**2,0,h*i/12) for i in range(13)];tube(pts,[.3-.011*i+(.05 if i==0 else 0) for i in range(13)],tr,16)
    for i in range(26):t=i/26;ball((b*t*t,0,h*t),(.3-.13*t+.03,)*2+(.06,),tr,n=16)
    top=V((b,0,h))
    for i in range(17):
        a=i*2.39996;el=.95-1.35*i/17;L=2.9+.5*rn.random();d=V((math.cos(a),math.sin(a),0));g=mat(('#4f8a34','#67a040','#3f7a34')[i%3],ro=.5,ss=.1,noise_=.25,nsc=3);P0=[top+d*(L*t)*math.cos(el*(1-t*.4))+V((0,0,L*(math.sin(el)*t-.62*t*t))) for t in [j/14 for j in range(15)]];tube(P0,[.05-.003*j for j in range(15)],g,6)
        vs=[];fs=[]
        for j in range(1,46):
            t=j/46;k=t*14;q=P0[int(k)].lerp(P0[min(14,int(k)+1)],k-int(k));tg=(P0[min(14,int(k)+1)]-P0[int(k)]).normalized();sd=tg.cross(V((0,0,1))).normalized();up=sd.cross(tg);l=.75*math.sin(min(1,t*1.1+.08)*math.pi)**.6*(1-.3*t)
            for s in(-1,1):e=q+(sd*s*.86+tg*.5-up*.32*(.6+.5*rn.random()))*l;w=tg*.055;n=len(vs);vs+=[q-w,q+w,e];fs.append((n,n+1,n+2))
        me=bpy.data.meshes.new('f');me.from_pydata([tuple(v) for v in vs],[],fs);link(me,g,False)
    for i in range(4):ball(top+V((math.cos(i*1.6)*.24,math.sin(i*1.6)*.24,-.28)),.19,mat('#6a4020',ro=.5,noise_=.3))
def ribs(r,h,m,c=(0,0,0),rot=(0,0,0),n=11):
    return lathe([(r*.86,0),(r,h*.15),(r,h*.8),(r*.93,h*.91),(r*.66,h*.975),(0,h)],m,c,rot,n=n*8,wob=lambda a,i:1-.16*abs(math.sin(a*n/2))**.7)
CG=lambda:mat('#5c9450',ro=.6,ss=.08,noise_=.25,nsc=2.5,dirt=.45)
def thorn(rn,r,h,n,c=(0,0,0)):
    m=mat('#f2e6c0',ro=.6)
    for i in range(n):a=int(rn.random()*11)/11*TAU+math.pi/11*0;z=h*(.08+.86*rn.random());lathe([(.014,0),(0,.12)],m,(c[0]+math.cos(a)*r,c[1]+math.sin(a)*r,c[2]+z),(0,90,math.degrees(a)),n=5)
@prop
def cactus(rn):
    m=CG();ribs(.42,3.9,m);thorn(rn,.42,3.8,130)
    for s,z,l in((1,1.3,1.5),(-1,1.9,1.1)):
        tube([(s*.3,0,z),(s*.75,0,z+.02),(s*1.02,0,z+.2),(s*1.1,0,z+.5)],.25,m,16);ribs(.27,l,m,(s*1.1,0,z+.4),n=9);thorn(rn,.27,l,50,(s*1.1,0,z+.4))
    for i in range(5):ball((math.cos(i*1.3)*.15,math.sin(i*1.3)*.15,3.92),(.1,.1,.13),mat('#ff6a9a',ro=.5,ss=.3))
@prop
def cactus2(rn):
    for x,y,r in((0,.1,.75),(.95,-.25,.5),(-.85,-.15,.58),(.25,-.8,.34)):
        ball((x,y,r*.8),r,mat('#4a7c44',ro=.7));lathe([(r*math.cos(t),r*math.sin(t)) for t in [-.9+2.47*k/16 for k in range(17)]],CG(),(x,y,r*.8),n=15*8,wob=lambda a,i:1.05-.13*abs(math.sin(a*7.5))**.7)
        m=mat('#f4e8c4',ro=.6)
        for i in range(110):
            a=int(rn.random()*15)/15*TAU+.2;t=-.4+1.9*rn.random();d=V((math.cos(a)*math.cos(t),math.sin(a)*math.cos(t),math.sin(t)));o=lathe([(.012,0),(0,.13)],m,V((x,y,r*.8))+d*r,n=5);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        ball((x,y,r*1.83),(.12,.12,.09),mat('#ffc83a',ro=.5,ss=.3))
@prop
def skull(rn):
    b=mat('#efe2c6',ro=.6,ss=.15,noise_=.18,nsc=4,dirt=.65);k=mat('#2c1e16',ro=.9);ball((0,0,.95),(.62,.66,.5),b);o=box((0,-.62,.55),(.5,.9,.5),b,.16,(18,0,0),(.8,1),2);ball((0,-1.02,.42),(.24,.22,.18),b)
    for s in(-1,1):
        ball((s*.33,-.52,.92),(.17,.15,.16),k);ball((s*.1,-1.17,.42),(.055,.08,.09),k);tube([(s*.5,0,1.12),(s*1.0,-.02,1.2),(s*1.4,-.1,1.45),(s*1.55,-.16,1.9)],[.15,.13,.09,.02],mat('#d8c49a',ro=.45,noise_=.3,nsc=3),16);ball((s*.42,-.25,.62),(.16,.3,.12),b)
    tuft(rn,3,1.2,.3)
@prop
def tent(rn):
    a,b=mat('#d2583c',tex='rough_linen',sc=1,ro=.9,mix=.05),mat('#f4e6cc',tex='rough_linen',sc=1,ro=.9,mix=.05);n=12
    for i in range(n):
        t0,t1=i/n*TAU,(i+1)/n*TAU;m=(a,b)[i%2]
        sheet(lambda u,v:((lambda z,r,t:V((math.cos(t)*r,math.sin(t)*r,z)))(3.5*v,(2.5-2.42*v**.72 if v>.0 else 2.5)*(1-.06*math.sin(u*math.pi)*(1-v)),t0+(t1-t0)*u)),8,20,m,.03)
    sheet(lambda u,v:V(((u-.5)*1.1*(1-.8*v),-2.35+1.5*v,2.0*v*.98+.0)),4,8,mat('#3a241a',ro=.9));cyl((0,0,3.7),.05,.8,W());poly([(0,0),(.75,.18),(0,.4)],a,.02,(0.02,0,3.7))
    for i in range(6):t=i/6*TAU+.3;tube([(math.cos(t)*1.9,math.sin(t)*1.9,.9),(math.cos(t)*3,math.sin(t)*3,0)],.018,mat('#d8c8a0',ro=.9),6)
# 海邊
@prop
def umbrella(rn):
    n=10;tube([(0,0,0),(.12,0,2.6)],.045,mat('#f4f4f0',ro=.35));
    for i in range(n):
        t0,t1=i/n*TAU,(i+1)/n*TAU;sheet(lambda u,v:V((.12+math.cos(t0+(t1-t0)*u)*1.75*v*(1-.05*math.sin(u*math.pi)*v),math.sin(t0+(t1-t0)*u)*1.75*v*(1-.05*math.sin(u*math.pi)*v),2.75-.75*v*v)),8,10,mat(('#e8503c','#fff6e6')[i%2],tex='rough_linen',sc=.8,ro=.85,mix=.05,ss=.1),.02)
    ball((.12,0,2.8),.07,mat('#f4f4f0'));w=W('#d8b080')
    for k in(0,1):
        x=1.15 if k==0 else -1.2
        for i in range(6):box((x,-.75+i*.25,.38),(.75,.2,.05),w,.02)
        for i in range(4):box((x,.72+.14*i,.5+.2*i),(.75,.05,.18),w,.02,(-35,0,0))
        for a in(-.33,.33):
            for b in(-.7,.55):box((x+a,b,.18),(.07,.07,.36),w)
        box((x,-.1,.45),(.68,1.5,.06),mat(('#3aa0c8','#ffc23a')[k],tex='rough_linen',sc=.5,ro=.95,mix=.05),.03)
    ball((.35,-1.1,.26),.26,mat('#ffffff',ro=.35));[ball((.35,-1.1,.26),(.262,.262*math.cos(.3),.262),mat('#e8402c',ro=.35),(0,0,0)) for _ in(0,) if 0]
# 雪地
@prop
def snowman(rn):
    s=mat('#f4f8ff',tex='snow_02',sc=1.2,ro=.7,mix=.3,ss=.35,bump=1);ball((0,0,.85),(1,1,.92),s,disp=.05);ball((0,0,2.15),(.72,.72,.68),s,disp=.05,seed=2);ball((0,-.02,3.15),.52,s,disp=.04,seed=4);k=mat('#17161c',ro=.5)
    lathe([(.1,0),(.085,.2),(0,.62)],mat('#f08426',ro=.6,noise_=.2),(0,-.48,3.12),(97,0,0),n=18)
    for q in(-1,1):
        ball((q*.18,-.47,3.3),.065,k);tube([(q*.62,0,2.3),(q*1.15,-.05,2.62),(q*1.6,-.1,2.95)],[.05,.04,.02],W());tube([(q*1.3,-.07,2.72),(q*1.35,-.12,3.02)],[.03,.01],W())
    for i in range(5):t=-.5+i*.25;ball((t*.42,-.5+abs(t)*.1,2.92+t*t*.22),.032,k)
    for z in(2.45,2.15,1.85):ball((0,-.71+abs(z-2.15)*.14,z),.06,k)
    sc=mat('#c8322e',tex='knitted_fleece',sc=.5,ro=.95,mix=.05,bump=2);torus((0,0,2.72),.43,.14,sc);box((.3,-.58,2.35),(.24,.1,.7),sc,.05,(4,8,0));h=mat('#22242e',tex='rough_linen',sc=.5,ro=.85,mix=.05);cyl((0,0,3.6),.62,.06,h,(0,6,0));cyl((.03,0,3.95),.4,.7,h,(0,6,0),r2=.43);cyl((0,0,3.7),.425,.14,sc,(0,6,0))
@prop
def lamp(rn):model('street_lamp_02',h=5.4,val=1.2);
def crys_(cs):
    def f(rn):
        for i in range(8):
            h=(3.6,2.5,2.2,1.6,1.3,1.1,.8,.7)[i];a=i*2.4;q=0 if i==0 else .45+.13*i;r=h*.13+.1;m=mat(cs[i%len(cs)],ro=.06,tr=.5,em=.22,coat=1,noise_=.3,nsc=1.5);lathe([(r*.8,-.2),(r,h*.1),(r*.92,h*.74),(0,h)],m,(math.cos(a)*q,math.sin(a)*q*.8,0),(-math.sin(a)*q*17,math.cos(a)*q*19,rn.random()*60),n=6,smooth=False)
        for i in range(5):model('rock_07',(math.cos(i*1.26)*1.1,math.sin(i*1.26)*.9,-.1),i*70,h=.35,val=.8)
    return f
P['ice']=crys_(['#a8dcff','#c8ecff','#8accf4']);P['crystal0']=crys_(['#8a5af0','#a87aff','#6a4ae0']);P['crystal1']=crys_(['#3ac8f0','#7ae4ff','#2aa0e0']);P['crystal2']=crys_(['#f068c0','#ff9ad8','#d84aa8'])
# 熔岩
@prop
def bones(rn):
    b=mat('#e6d8bc',ro=.6,ss=.1,noise_=.2,nsc=3,dirt=.6);tube([(-2.4,.3,.5),(-1.4,.1,1.25),(0,0,1.5),(1.4,0,1.2),(2.4,0,.5)],[.08,.13,.15,.13,.07],b,14)
    for i in range(13):t=-1.9+i*.32;ball((t,.05,1.48-.2*(t/1.4)**2),(.13,.19,.2),b)
    for i in range(7):
        x=-1.4+i*.46;k=1-abs(i-3)*.12
        for s in(-1,1):tube([(x,0,1.4-.12*(x/1.4)**2),(x+.05,s*.7*k,1.3*k+.1),(x+.1,s*.95*k,.7),(x+.05,s*.7*k,.05)],[.09,.085,.075,.04],b,12)
@prop
def torch(rn):
    s=mat('#6a5e62',tex='rock_wall_10',sc=.9,ro=.9,mix=.1,dirt=.5);lathe([(.7,0),(.7,.16),(.46,.3),(.34,.55),(.32,1.9),(.55,2.3),(.66,2.35),(.66,2.55),(.5,2.55),(.46,2.4),(0,2.4)],s,n=24);[torus((0,0,z),.35,.04,mat('#8a6a3a',ro=.35,me=1)) for z in(.75,1.75)]
    for i in range(9):a=i*2.4;ball((math.cos(a)*.3,math.sin(a)*.3,2.45),.15,mat('#201412',ro=.9))
    cyl((0,0,4.2),.001,.02,s)
# 糖果
def swirl(c1,c2,tw=5):
    k=('sw',c1,c2)
    if k in MT:return MT[k]
    m=mat(c1,ro=.12,coat=1,ss=.2,key=k);n=m.node_tree;b=n.nodes['Principled BSDF'];tc=n.nodes.new('ShaderNodeTexCoord');g=n.nodes.new('ShaderNodeTexMagic') if 0 else None
    s=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(tc.outputs['Object'],s.inputs[0]);a=n.nodes.new('ShaderNodeMath');a.operation='ARCTAN2';n.links.new(s.outputs[2],a.inputs[0]);n.links.new(s.outputs[0],a.inputs[1]);l=n.nodes.new('ShaderNodeVectorMath');l.operation='LENGTH';n.links.new(tc.outputs['Object'],l.inputs[0]);q=n.nodes.new('ShaderNodeMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=6;n.links.new(l.outputs['Value'],q.inputs[0]);z=n.nodes.new('ShaderNodeMath');z.operation='MULTIPLY';z.inputs[1].default_value=3;n.links.new(a.outputs[0],z.inputs[0]);n.links.new(z.outputs[0],q.inputs[2]);w=n.nodes.new('ShaderNodeMath');w.operation='SINE';n.links.new(q.outputs[0],w.inputs[0]);r=n.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=-.06;r.inputs[2].default_value=.06;n.links.new(w.outputs[0],r.inputs[0]);x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';n.links.new(r.outputs[0],x.inputs[0]);x.inputs[6].default_value=(*rgb(c1),1);x.inputs[7].default_value=(*rgb(c2),1);n.links.new(x.outputs[2],b.inputs['Base Color']);return m
def lolli(c,c2='#fff8f2'):
    def f(rn):
        cyl((0,0,2),.1,4,mat('#fffaf4',ro=.3,coat=.5));o=ball((0,0,4.9),(1.35,.42,1.35),swirl(c,c2),n=48);bw=mat('#ffffff' if c!='#ff5a9a' else '#5ac8ff',ro=.3,sheen=.5)
        for s in(-1,1):ball((s*.3,-.06,3.42),(.32,.1,.2),bw,(0,s*20,0))
        ball((0,-.1,3.42),.12,bw)
    return f
P['lolli0']=lolli('#ff5a9a');P['lolli1']=lolli('#3ab4f0');P['lolli2']=lolli('#ffa02a')
@prop
def cane(rn):
    pts=[(0,0,z*.2) for z in range(18)]+[(.75-math.cos(t)*.75,0,3.5+math.sin(t)*.75) for t in [i/12*math.pi for i in range(1,12)]]+[(1.5,0,3.4)];tube(pts,.24,mat('#ffffff',ro=.12,coat=1,ss=.2),24);r=mat('#e0283a',ro=.12,coat=1);L=[V(p) for p in pts];T=[];tt=0
    for i in range(len(L)-1):
        for j in range(8):q=L[i].lerp(L[i+1],j/8);d=(L[i+1]-L[i]).normalized();u=V((0,1,0));w=d.cross(u);tt+=(L[i+1]-L[i]).length/8;a=tt*5;T.append(q+(u*math.cos(a)+w*math.sin(a))*.2)
    tube(T,.085,r,10)
    for s in(-1,1):ball((s*.38,-.2,1.9),(.4,.14,.26),mat('#3ac870',ro=.3),(0,s*22,0))
    ball((0,-.3,1.9),.15,mat('#3ac870',ro=.3))
def sprinkle(rn,f,n,l=.1):
    cs=['#ffffff','#ffd84a','#5ac8ff','#8adc5a','#ff5a7a']
    for i in range(n):p,d=f();o=cyl(p,l*.25,l,mat(cs[i%5],ro=.3),b=.01,n=8);o.rotation_euler=(rn.random()*3,1.57,rn.random()*6)
@prop
def donut(rn):
    d=mat('#d9964e',ro=.6,ss=.2,noise_=.25,nsc=2);g=mat('#ff7ab8',ro=.12,coat=1,ss=.3);o=torus((0,0,1.75),1.2,.58,d,(90,0,0));G=torus((0,-.1,1.75),1.2,.57,g,(90,0,0),96,24)
    for v in G.data.vertices:
        a=math.atan2(v.co.y,v.co.x);r=math.hypot(v.co.x,v.co.y)
        if v.co.z<-.02+.1*math.sin(a*7)+.06*math.sin(a*13+1):v.co*=.96;v.co.z=max(v.co.z,-.3)
    def f():a=rn.random()*TAU;t=rn.uniform(.5,2.6);r=1.2+.58*math.cos(t);return V((math.cos(a)*r,-.1-.58*math.sin(t),1.75+math.sin(a)*r)),0
    sprinkle(rn,f,70,.17)
@prop
def icecream(rn):
    wf=mat('#dc9a4c',tex='gingham_check' if 0 else None,ro=.65,ss=.1,noise_=.15);lathe([(0,0),(.95,2.5),(1.08,2.55),(1.08,2.8),(.95,2.8),(0,2.6)],wf,n=36)
    for k in range(9):
        for s in(-1,1):tube([(math.cos(s*t*1.5+k*.7)*.97*t*1.0,math.sin(s*t*1.5+k*.7)*.97*t,2.5*t) for t in [i/16 for i in range(17)]],.035,wf,6)
    for z,r,c in((3.35,1.12,'#ffb2cc'),(4.5,.92,'#fff2d0'),(5.45,.7,'#a8e4c4')):ball((0,0,z),(r,r,r*.9),mat(c,ro=.45,ss=.4,noise_=.06),disp=.1,ds=.5,n=48,seed=z);torus((0,0,z-r*.5),r*.86,r*.16,mat(c,ro=.45,ss=.4,noise_=.06))
    ball((.05,0,6.2),.22,mat('#d01830',ro=.12,coat=1));tube([(.05,0,6.35),(.12,0,6.65),(.3,0,6.85)],.025,mat('#5a3a1a'))
@prop
def gummy(rn):
    m=mat('#ff4a3a',ro=.12,tr=.35,ss=.6,coat=1);ball((0,0,1.05),(.82,.66,.92),m);ball((0,-.05,2.35),(.66,.6,.62),m);ball((0,-.55,2.2),(.3,.25,.22),m)
    for s in(-1,1):ball((s*.47,0,2.85),(.24,.16,.24),m);ball((s*.72,-.3,1.45),(.26,.36,.26),m,(30,0,0));ball((s*.45,-.45,.32),(.34,.5,.33),m);ball((s*.22,-.6,2.48),.06,mat('#4a0a08',ro=.1))
    ball((0,-.78,2.27),(.09,.06,.06),mat('#4a0a08',ro=.1))
@prop
def cake(rn):
    sp=mat('#e8b070',ro=.8,noise_=.3,nsc=8);cr=mat('#fff6ea',ro=.4,ss=.4);pk=mat('#ff9cc0',ro=.3,ss=.4,coat=.5)
    for z,r,h,c in((.0,2.2,1.5,cr),(1.5,1.55,1.3,pk)):
        cyl((0,0,z+h/2),r,h,c,b=.15,n=64)
        for i in range(int(r*14)):a=i/int(r*14)*TAU;ball((math.cos(a)*r,math.sin(a)*r,z+.1),.17,cr if c is pk else pk,n=14);ball((math.cos(a)*(r-.12),math.sin(a)*(r-.12),z+h),(.17,.17,.15),cr,n=14)
        for i in range(int(r*9)):a=i/int(r*9)*TAU;l=.25+.35*rn.random();tube([(math.cos(a)*(r+.02),math.sin(a)*(r+.02),z+h-.05),(math.cos(a)*(r+.05),math.sin(a)*(r+.05),z+h-l)],[.13,.1],pk if c is cr else mat('#fff0f4',ro=.3,ss=.4),12)
    for i in range(7):a=i/7*TAU;lathe([(0,0),(.2,.1),(.23,.25),(.1,.5),(0,.54)][::1],mat('#d8203a',ro=.25,coat=.6,ss=.2),(math.cos(a)*1.1,math.sin(a)*1.1,2.85),n=18)
    for i in range(5):a=i/5*TAU+.3;cyl((math.cos(a)*.45,math.sin(a)*.45,3.25),.07,.9,mat(('#5ac8ff','#ffd84a','#8adc5a')[i%3],ro=.3));lathe([(.05,0),(.08,.1),(0,.3)],mat('#ffb030',em=12,key='cf'),(math.cos(a)*.45,math.sin(a)*.45,3.72),n=10)
# 楓紅
@prop
def lantern(rn):
    s=mat('#a3a198',tex='rock_wall_10' if 0 else 'concrete_floor_02',sc=1,ro=.9,mix=.2,dirt=.6,noise_=.25,nsc=3,bump=1.3);lathe([(.72,0),(.72,.22),(.5,.3),(.3,.45),(.24,.6),(.24,1.35),(.34,1.5),(.58,1.62),(.58,1.78),(0,1.78)],s,n=6*8);box((0,0,2.12),(.62,.62,.68),s,.03);[box((x,y,2.12),(.34,.03,.42),mat('#ffcf80',em=5,key='lg'),.01,(0,0,r)) for x,y,r in((0,-.31,0),(.31,0,90),(-.31,0,90))]
    for x in(-.085,.085):box((x,-.33,2.12),(.03,.03,.44),s,.005)
    lathe([(.96,2.42),(1.0,2.56),(.55,2.8),(.2,3.02),(.14,3.1),(.22,3.22),(.12,3.42),(0,3.5)],s,n=6*6,wob=lambda a,i:1+(.1 if i<2 else 0)*abs(math.cos(a*3))**4);ball((.3,-.3,.3),(.35,.3,.08),mat('#5c7a34',ro=1,noise_=.3))
@prop
def stone(rn):model('rock_09',h=1.7,val=1.1);tuft(rn,5,.9,.4)
# 蘑菇
def shroom(c,h=5):
    def f(rn):
        st=mat('#f2e4cc',ro=.7,ss=.3,noise_=.15,nsc=3,dirt=.3);lathe([(h*.17,0),(h*.13,h*.12),(h*.1,h*.35),(h*.11,h*.6),(h*.13,h*.72)],st,n=36,wob=lambda a,i:1+.03*math.sin(a*9));r=h*.5;gl=mat('#f4dcc0',ro=.8,ss=.3)
        for i in range(60):a=i/60*TAU;sheet(lambda u,v:V((math.cos(a)*(h*.11+u*(r*.9-h*.11)),math.sin(a)*(h*.11+u*(r*.9-h*.11)),h*.665-v*.05*h*(1-u)*(u+.3)*3+u*h*.01)),6,2,gl)
        lathe([(0,h*.67),(r*.94,h*.665),(r*1.0,h*.7),(r*.97,h*.77),(r*.82,h*.9),(r*.55,h*1.0),(r*.25,h*1.05),(0,h*1.06)],mat(c,ro=.28,coat=.4,ss=.25,noise_=.18,nsc=.8),n=64)
        for i in range(26):
            a=i*2.4;t=(i/26)**.5;q=r*.93*t;z=h*(1.06-.05*t-.30*t**3.4);ball((math.cos(a)*q,math.sin(a)*q,z),(h*.045*(1.2-t*.4),)*2+(h*.02,),mat('#fff6ea',ro=.8),(math.sin(a)*t*-45*-1,math.cos(a)*t*45,0),n=12,disp=.1)
        torus((0,0,h*.5),h*.13,h*.02,st);tuft(rn,7,h*.26,.55)
    return f
P['shroom0']=shroom('#d8342c');P['shroom1']=shroom('#7a4ad0');P['shroom2']=shroom('#2f86d0');P['shroom3']=shroom('#e88a2e')
# 月面
@prop
def rocket(rn):
    w=mat('#f2f4fa',ro=.25,me=.1,coat=1,noise_=.04,bevel=.0);r=mat('#d8343e',ro=.25,coat=1);g=mat('#8a90a4',ro=.3,me=1);lathe([(.8,1.2),(1.1,1.6),(1.28,2.8),(1.22,4.2),(.95,5.6)],w,n=64);lathe([(.96,5.58),(.62,6.6),(.24,7.4),(0,7.7)],r,n=48);tube([(0,0,7.6),(0,0,8.3)],.03,g);[torus((0,0,z),q,.035,g) for z,q in((1.62,1.11),(5.58,.96),(3.0,1.285))];lathe([(.5,1.25),(.72,.55),(.66,.55),(.4,1.2)],g,n=36)
    for i in range(4):
        a=i*90+45;o=poly([(.9,2.9),(1.3,2.5),(2.0,1.2),(2.05,0),(1.85,0),(1.5,.9),(1.0,1.4)],r,.14,(0,0,0),(0,0,a),.04)
    torus((0,-1.2,4.4),.42,.08,g,(84,0,0));ball((0,-1.1,4.4),(.38,.2,.38),mat('#3a7ab8',ro=.05,coat=1,me=.3));[ball((math.cos(t)*.42,-1.27,4.4+math.sin(t)*.42),.03,g,n=8) for t in [i/8*TAU for i in range(8)]]
    for i in range(12):a=i/12*TAU;ball((math.cos(a)*1.13,math.sin(a)*1.13,1.75),.03,g,n=8)
@prop
def dome(rn):
    fr=mat('#d8dcea',ro=.3,me=.9);gl=mat('#6aa6e0',ro=.05,coat=1,me=.35);lathe([(2.5*math.cos(t),2.5*math.sin(t)) for t in [i/16*1.5707 for i in range(17)]],gl,n=48)
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=2.53);
    for e in bm.edges:
        a,b=e.verts[0].co,e.verts[1].co
        if min(a.z,b.z)>-.2:tube([a,b],.05,fr,8)
    bm.free();lathe([(2.95,0),(2.95,.3),(2.7,.45),(2.5,.45)],mat('#a8aec2',tex='metal_plate_02',sc=1.5,ro=.5,me=.6,mix=.1),n=48);box((0,-2.6,.75),(1.5,1.2,1.5),mat('#c8cede',ro=.35,me=.5),.18);box((0,-3.2,.7),(.8,.08,1.1),mat('#ffd88a',em=3,key='dl'),.1);torus((0,-3.22,.75),.0001,.0001,fr)
@prop
def flag(rn):
    cyl((0,0,2),.05,4,mat('#d8dce8',ro=.25,me=1));sheet(lambda u,v:V((.05+u*1.9,.16*math.sin(u*6)*u,3.0+v*.95)),30,8,mat('#e0406a',tex='rough_linen',sc=.5,ro=.8,mix=.03),.015);ball((0,0,4.02),.08,mat('#ffcf4a',ro=.2,me=1));model('moon_rock_01',(0,0,-.1),h=.4,val=1.3)
@prop
def sat(rn):
    w=mat('#eef0f8',ro=.35,coat=.5,noise_=.05);g=mat('#8a90a8',ro=.35,me=1);cyl((0,0,.5),.75,1,mat('#b0b4c8',tex='metal_plate_02',sc=1,ro=.5,me=.6,mix=.1),b=.06);cyl((0,0,1.4),.22,1,g);lathe([(0,0),(.9,.18),(1.6,.62),(2,1.1),(2.04,1.1),(1.63,.56),(.9,.1),(0,-.08)],w,(0,0,2.1),(48,0,18),n=56)
    c=V((0,0,2.1));D=V((math.sin(R(18))*math.sin(R(48)),-math.cos(R(18))*math.sin(R(48)),math.cos(R(48))))
    for i in range(3):a=i/3*TAU;s=D.orthogonal().normalized();s.rotate(Matrix.Rotation(a,3,D));tube([c+s*1.6+D*.66,c+D*1.9],.035,g,8)
    ball(c+D*1.9,.14,mat('#e04848',ro=.3))
# 動物、熱氣球
@prop
def cow(rn):
    for ox,oy,fl in((-1.3,.5,1),(1.3,-.3,-1)):
        wh=mat('#f4efe6',ro=.8,sheen=.4,ss=.05,noise_=.05);bk=mat('#2c2422',ro=.75,sheen=.3);pk=mat('#e8a8a0',ro=.55,ss=.3);hf=mat('#4a3c32',ro=.5)
        m=mat('#f4efe6',ro=.8,key='cowhide')
        if 'cowhide' not in globals():
            n=m.node_tree;z=n.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=1.1;z.inputs['Detail'].default_value=1;tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],z.inputs['Vector']);r=n.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.53;r.inputs[2].default_value=.55;n.links.new(z.outputs[0],r.inputs[0]);x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';n.links.new(r.outputs[0],x.inputs[0]);x.inputs[6].default_value=(*rgb('#f4efe6'),1);x.inputs[7].default_value=(*rgb('#2c2422'),1);n.links.new(x.outputs[2],n.nodes['Principled BSDF'].inputs['Base Color'])
        g0=set(bpy.data.objects);mb=bpy.data.metaballs.new('c');mb.resolution=.07;mb.render_resolution=.05;mb.threshold=.1;ob=bpy.data.objects.new('mb%d'%fl,mb);bpy.context.collection.objects.link(ob);mb.materials.append(m)
        def el(c,s,r=1.3):e=mb.elements.new(type='ELLIPSOID');e.co=c;e.size_x,e.size_y,e.size_z=s;e.radius=r;e.stiffness=2
        el((-.35,0,1.22),(.55,.36,.42));el((.35,0,1.2),(.5,.36,.42));el((0,0,1.15),(.5,.38,.42));el((.95,0,1.5),(.28,.18,.26));el((1.25,0,1.72),(.24,.17,.19));el((1.5,0,1.62),(.17,.13,.13))
        for a in(-.62,.58):
            for b in(-.22,.22):el((a,b,.75),(.12,.12,.3),1.2);tube([(a,b,.72),(a+.02,b,.38),(a,b,.12)],[.11,.075,.08],wh,12);cyl((a+.02,b,.07),.1,.14,hf,n=16)
        ball((1.66,0,1.57),(.12,.15,.12),pk);ball((-.25,0,.82),(.2,.17,.14),pk)
        for s in(-1,1):ball((1.15,s*.3,1.88),(.08,.18,.07),bk,(s*-20,0,0));tube([(1.14,s*.13,1.98),(1.12,s*.24,2.12),(1.2,s*.27,2.24)],[.045,.035,.01],mat('#d8c8a0',ro=.4));ball((1.38,s*.165,1.8),.038,mat('#0c0a0c',ro=.1),n=10);ball((1.77,s*.055,1.6),.02,hf,n=8)
        tube([(-.95,0,1.5),(-1.1,0,1.2),(-1.08,0,.8)],[.04,.03,.02],wh);ball((-1.08,0,.72),(.05,.05,.12),bk)
        E=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(E)
        for o in set(bpy.data.objects)-g0-{E}:o.parent=E
        xf(E,(ox,oy,0),(0,0,0 if fl>0 else 205))
def balloon(c,c2):
    def f(rn):
        n=16
        for i in range(n):
            t0,t1=i/n*TAU,(i+1)/n*TAU;pr=[(.55,-3.5),(1.1,-2.7),(2.0,-1.7),(2.75,-.5),(3.1,.7),(2.95,1.8),(2.3,2.75),(1.2,3.3),(0,3.45)]
            def g(u,v):k=v*8;j=min(7,int(k));r,z=[pr[j][q]+(pr[j+1][q]-pr[j][q])*(k-j) for q in(0,1)];t=t0+(t1-t0)*u;r*=1+.045*math.sin(u*math.pi);return V((math.cos(t)*r,math.sin(t)*r,z+8))
            o=sheet(g,6,32,mat((c,c2,c,'#ffd45a')[i%4],tex='rough_linen',sc=1.5,ro=.55,mix=.03,ss=.1))
        bk=mat('#a8743c',tex='wicker' if 0 else 'hessian_230',sc=.5,ro=.8,mix=.2,bump=2);box((0,0,2.9),(1.25,1.25,.95),bk,.08);torus((0,0,3.4),.0001,.0001,bk);[box((x,y,3.4),(w,d,.12),mat('#6a4020',ro=.6),.05) for x,y,w,d in((0,-.62,1.35,.14),(0,.62,1.35,.14),(-.62,0,.14,1.35),(.62,0,.14,1.35))]
        for x in(-.55,.55):
            for y in(-.55,.55):tube([(x,y,3.4),(x*.85,y*.85,4.6)],.02,mat('#3a2a1c'))
        lathe([(.1,0),(.16,.3),(0,.9)],mat('#ffa83a',em=10,key='bf'),(0,0,3.9),n=12)
    return f
P['balloon0']=balloon('#d8432e','#fff0d8');P['balloon1']=balloon('#2f78c8','#fff6e4')
if __name__=='__main__':
    L=list(P) if sys.argv[1]=='all' else sys.argv[1].split(',');O=sys.argv[2];px=int(sys.argv[3]) if len(sys.argv)>3 else 320;sm=int(sys.argv[4]) if len(sys.argv)>4 else 32;os.makedirs(O,exist_ok=True)
    for k in L:
        try:
            reset(sm,px,px,'studio',200,.75);sun();P[k](random.Random(7));r=cam(14);shot(f'{O}/{k}.png');json.dump(r,open(f'{O}/{k}.json','w'));print('OK',k,[round(x,2) for x in r],flush=True)
        except Exception as e:
            import traceback;print('FAIL',k,traceback.format_exc()[-500:],flush=True)
