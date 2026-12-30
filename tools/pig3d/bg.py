import sys; sys.path.insert(0,'/tmp/bl'); from cm import *
PXU=80; OUT='/tmp/bl/out/'
rnd=random.Random(1)
def tiles(P,H,T,a,b,gr,y=0,rough=.22,bw=None,off=0,coat=.5):
    m=M('tile',a,rough,coat=coat); t=m.n.new('ShaderNodeTexBrick'); t.offset=off; t.inputs['Scale'].default_value=1; t.inputs['Brick Width'].default_value=bw or T; t.inputs['Row Height'].default_value=T; t.inputs['Mortar Size'].default_value=.028; t.inputs['Mortar Smooth'].default_value=.35; t.inputs['Bias'].default_value=0
    t.inputs['Color1'].default_value=hexc(a); t.inputs['Color2'].default_value=hexc(b); t.inputs['Mortar'].default_value=hexc(gr)
    tc=m.n.new('ShaderNodeTexCoord'); x=m.n.new('ShaderNodeSeparateXYZ'); c=m.n.new('ShaderNodeCombineXYZ'); m.l.new(tc.outputs['Object'],x.inputs[0]); m.l.new(m.math('ADD',x.outputs[0],P),c.inputs[0]); m.l.new(x.outputs[2],c.inputs[1]); m.l.new(c.outputs[0],t.inputs['Vector'])
    m.col(t.outputs[0]); m.bump(t.outputs[1],.9,-.05); m.rou(m.math('MULTIPLY_ADD',t.outputs[1],.5,rough))
    return mesh([(-P/2,y,0),(P/2,y,0),(P/2,y,H),(-P/2,y,H)],[(0,1,2,3)],m,False)
def pot(p,r,h,m,lid=True):
    x,y,z=p; lathe([(0,0),(r*.92,0),(r,.08),(r,h),(r*1.06,h+.03),(r*1.02,h+.06)],m,p); 
    if lid: lathe([(r*1.0,h+.05),(r*.7,h+.22),(.1,h+.32),(0,h+.32)],m,p); sph((x,y,z+h+.40),.09,M('kn','#2a1c1a',.3,coat=.6))
    for s in(-1,1): tube([(x+s*r*.95,y-.16,z+h*.74),(x+s*(r+.24),y-.18,z+h*.76),(x+s*(r+.24),y+.18,z+h*.76),(x+s*r*.95,y+.16,z+h*.74)],.05,m)
def bottle(p,r,h,col,cap='#c8402e',lab='#fff4dc'):
    g=M('gl',col,.06,trans=.35,coat=1); lathe([(0,0),(r,.02),(r*1.02,.1),(r,h*.52),(r*.62,h*.70),(r*.34,h*.80),(r*.34,h*.93),(r*.4,h*.95),(0,h*.96)],g,p,subd=1); cyl((p[0],p[1],p[2]+h*.97),r*.40,h*.08,M('cp',cap,.3,coat=.5)); 
    lathe([(r*1.03,h*.14),(r*1.03,h*.44)],M('lb',lab,.7),p); lathe([(r*1.04,h*.24),(r*1.04,h*.34)],M('lb2',cap,.7),p)
def jar(p,r,h,fill,lid='#b9824a',kind=0):
    g=M('jg','#eef6f4',.05,coat=1,alpha=.24); lathe([(0,0),(r,.02),(r,h*.86),(r*.86,h*.94)],g,p); 
    if kind==0: cyl((p[0],p[1],p[2]+h*.38),r*.92,h*.7,M('fl',fill,.8),bev=.04)
    else:
        for i in range(int(30)): a=rnd.random()*7; q=rnd.random()**.5*r*.78; sph((p[0]+q*math.cos(a),p[1]+q*math.sin(a),p[2]+.1+rnd.random()*h*.66),r*.2,M('cd',rnd.choice(fill),.2,coat=.7),seg=16)
    cyl((p[0],p[1],p[2]+h*.97),r*.95,h*.13,wood('ld',lid),bev=.03)
def plates(p,r,n,cols):
    for i in range(n): lathe([(0,0),(r*.55,0),(r,.09),(r*1.0,.12),(r*.55,.04),(0,.04)],M('pl',cols[i%len(cols)],.15,coat=.7),(p[0]+rnd.uniform(-.03,.03),p[1],p[2]+i*.095))
def plant(p,s=1,pc='#d8704a'):
    lathe([(0,0),(.26*s,0),(.36*s,.46*s),(.40*s,.46*s),(.40*s,.56*s),(.34*s,.56*s),(0,.5*s)],M('pt',pc,.7),p); g=M('lf','#4f9e3e',.5,sss=.2); g.col(g.mix(g.noise(3,2,rnd=True),'#3a8434','#86c65a'))
    for i in range(34): a=rnd.random()*7; e=rnd.uniform(.2,1.3); l=rnd.uniform(.3,.62)*s; d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))); q=Vector(p)+Vector((0,0,.55*s)); tube([q,q+d*l*.6+Vector((0,0,.08)),q+d*l],.012,g,kind='POLY'); sph(q+d*l,(.10*s,.04*s,.13*s),g,rot=(rnd.random()*180,rnd.random()*180,rnd.random()*180),seg=12)
def shelf(z,P,m,d=1.3,y=0,br=None):
    box((0,y,z-.10),(P+.02,d,.20),m,.0); 
    if br:
        n=int(P/5)
        for i in range(n): x=-P/2+(i+.5)*P/n; tube([(x,y+d/2-.05,z-.95),(x,y+d/2-.1,z-.35),(x,y-d/2+.25,z-.16)],.055,br)
def hang(x,z,k,m,y=0,L=1.0,h=None):
    h=h or m; tor((x,y,z),.09,.022,m,rot=(90,0,0)); box((x,y,z-.1-L*.5),(.13,.07,L),h,.05); b=z-.1-L
    if k==0: lathe([(0,-.18),(.34,-.14),(.46,0),(.44,.02),(.3,-.08),(0,-.12)],m,(x,y,b-.35),rot=(78,0,0)); tube([(x,y,b),(x,y-.02,b-.3)],.035,m)
    elif k==1:
        for i in range(4): box((x-.27+i*.18,y,b-.45),(.07,.05,.62),m,.02)
        for q in(-.12,-.78): box((x,y,b+q),(.61,.05,.10),m,.02)
    elif k==2:
        for i in range(6): a=pi*i/6; tube([(x+.30*math.sin(pi*t**.7)*math.cos(a),y+.30*math.sin(pi*t**.7)*math.sin(a),b+.05-t*.95) for t in[j/12 for j in range(13)]],.02,m); tube([(x-.30*math.sin(pi*t**.7)*math.cos(a),y-.30*math.sin(pi*t**.7)*math.sin(a),b+.05-t*.95) for t in[j/12 for j in range(13)]],.02,m)
    elif k==3:
        for i in range(3): tube([(x,y,b+.05),(x-.15+i*.15,y,b-.15),(x-.15+i*.15,y,b-.62)],.03,m)
    elif k==4: # 平底鍋
        cyl((x,y,b-.52),.58,.14,m,rot=(90,0,0),bev=.05); cyl((x,y-.075,b-.52),.49,.03,M('in','#2a2224',.35,coat=.4),rot=(90,0,0),bev=.01)
def garlic(x,z,y=0,c='#fff2dc'):
    tube([(x,y,z),(x,y,z-1.8)],.03,M('rp','#c8a060',.9)); g=M('ga',c,.5,sss=.3)
    for i in range(7): s=(-1)**i; lathe([(0,-.17),(.15,-.13),(.19,0),(.12,.13),(.03,.24),(0,.26)],g,(x+s*.15,y-.08,z-.35-i*.22),rot=(20,s*28,0))
def chilis(x,z,y=0):
    r=M('ch','#d8200e',.15,coat=1)
    for i in range(16): a=i*2.4; zz=z-.2-i*.09; tube([(x,y,zz),(x+.16*math.cos(a),y-.12+.1*math.sin(a),zz-.12),(x+.24*math.cos(a),y-.12+.14*math.sin(a),zz-.42)],.05,r,rad=[1,1,.15])
def window(x,z,w,h,y,fr,awn=None,sky=('#8fd4ff','#e6f7ff')):
    s=M('sky','#8fd4ff',1,emit=1); s.l.new(s.ramp(s.math('MULTIPLY_ADD',s.axis('Z'),1/h,.5),(0,sky[1]),(1,sky[0])),s.b.inputs['Emission Color']); s.b.inputs['Base Color'].default_value=(0,0,0,1)
    o=box((x,y+.02,z),(w+.1,.04,h+.1),s,0); g=M('bush','#6cbc58',.9,emit=.25); g2=M('bush2','#3f9348',.9,emit=.15); cl=M('cl','#ffffff',1,emit=.8)
    for i in range(9): sph((x-w/2+.38+i*(w-.76)/8,y-.01,z-h/2+rnd.uniform(.0,.25)),(rnd.uniform(.3,.55),.05,rnd.uniform(.3,.6)),rnd.choice([g,g2]),seg=20)
    for i in range(5): sph((x-w*.2+i*.28,y-.02,z+h*.26+.10*math.sin(i*2)),(.24,.03,.17),cl,seg=20)
    for (a,b,c,d) in((-w/2,0,.22,h+.22),(w/2,0,.22,h+.22),(0,h/2,w,.22),(0,-h/2,w,.22),(0,0,.11,h),(0,h*.08,w,.11)): box((x+a,y-.02,z+b),(c,.34,d),fr,.04)
    box((x,y-.28,z-h/2-.12),(w+.7,.7,.14),fr,.04)
    if awn:
        n=10
        for i in range(n): u=x-w/2-.2+(i+.5)*(w+.4)/n; tube([(u,y-.18,z+h/2+.32),(u,y-.30,z+h/2-.10),(u,y-.34+.05*(i%2),z+h/2-.52)],(w+.4)/n*.54,awn[i%2],rad=[1,1,1.02])
def finish(name,P,H,far,tilt,spp,fog=None):
    C.view_layer.update(); col=D.collections.new('all'); s=C.scene
    for o in list(s.collection.objects): 
        if o.type!='CAMERA' and not o.name.startswith('fix') and not (o.type=='LIGHT' and o.data.type=='SUN'): s.collection.objects.unlink(o); col.objects.link(o)
    for k in(-1,0,1): e=D.objects.new('i',None); e.instance_type='COLLECTION'; e.instance_collection=col; e.location=(k*P,0,0); s.collection.objects.link(e)
    cam(0,H/2,P,H,tilt,px=PXU,dof=(far if isinstance(far,tuple) else (0,far)) if far else None,dist=40); s.render.resolution_x=round(P*PXU); s.render.resolution_y=round(H*PXU); render(OUT+name+'.png',spp,name.startswith('m'))
HH=680/60
def far(th):
    reset(); P=20
    if th==1 or th==3:
        world('#ffe9c8' if th==1 else '#ffeaf0',.62); 
        tiles(P,HH+2,1.0,*(('#f7d9a0','#eec587','#fff0d0') if th==1 else ('#ffd9dc','#f8c4cc','#fff4f2')),y=1.2); fr=M('fr','#fff6e6',.4,coat=.3); a=M('aw','#e2452e' if th==1 else '#ff86a6',.8); b=M('aw2','#fff3e0',.8)
        for x in(-5,5): window(x,6.9,4,4.9,1.15,fr,(a,b)); area((x-1.5,-2.0,9),(x+1.2,1,3),2.6,60,'#fff0c4')
        for x in(-9.3,0,.7): (garlic if x!=.7 else chilis)(x,9.6,.9)
        w=wood('sh','#b9793c','#dba25c','#7a4618') if th==1 else M('sh','#ffffff',.3,coat=.6); shelf(3.9,P,w,.9,.8)
        x=-9.4
        while x<9.3:
            k=rnd.randrange(5)
            if -7.3<x<-2.9 or 2.7<x<7.1: k=rnd.choice([3,4,4]); 
            if k==0: jar((x,.75,3.9),.34,1.0,rnd.choice(['#d86a2a','#7a4a20','#e8c25a','#8a9a3a']))
            elif k==1: jar((x,.75,3.9),.32,.95,['#ff6a8a','#ffd84a','#6ad0ff','#8ae07a'],kind=1)
            elif k==2: bottle((x,.75,3.9),.25,1.5,rnd.choice(['#5a7a2a','#a8541a','#7a2a1a']))
            elif k==3: plant((x,.7,3.9),.8,rnd.choice(['#d8704a','#e8e0d0','#6a9ab0']))
            else: plates((x,.75,3.9),.5,rnd.randrange(3,6),['#ffffff','#a8d0e0','#ffd0b0'])
            x+=rnd.uniform(1.0,1.5)
        box((0,.95,.9),(P+.02,.6,1.8),wood('dado','#c98a4a','#e6b272','#8a5424') if th==1 else M('d','#ffc2cc',.4,coat=.4),0); 
        for i in range(10): box((-9+i*2,.62,.95),(1.7,.08,1.4),wood('pn','#d59a58','#ecbc80','#96602c') if th==1 else M('dp','#ffd6dc',.35,coat=.5),.05)
        sun((52,8,-28),2.1,6,'#fff0cc'); finish(f'f{th}',P,HH,1.6,5,32)
    elif th==0:
        world('#bfe4ff',.55); w=M('w','#d6f0ff',.18,coat=.8); w.bump(w.noise(1.4,4),.15,.1); box((0,1.6,HH/2),(P+.02,.2,HH+3),w,0)
        for i in range(10): box((-9+i*2,1.45,HH/2),(1.86,.14,HH+3),M('pn','#c4e6fa',.2,coat=.8),.08)
        g=M('gs','#cdefff',.1,trans=.6,coat=1); e=metal('ed','#eaf6ff',.15,'X')
        for z in(7.4,3.9):
            box((0,.7,z-.06),(P+.02,1.5,.12),g,0); box((0,-.06,z-.04),(P+.02,.08,.22),e,0)
            x=-9.5
            while x<9.3:
                k=rnd.randrange(7); y=.8
                if k==0: box((x,y,z+.62),(.62,.6,1.24),M('mk','#ffffff',.5),.04); box((x,y-.31,z+.55),(.63,.02,.5),M('mb','#3a8ae0',.5),0); mesh([(x-.31,y-.3,z+1.24),(x+.31,y-.3,z+1.24),(x+.31,y+.3,z+1.24),(x-.31,y+.3,z+1.24),(x-.31,y,z+1.6),(x+.31,y,z+1.6)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],M('mt','#f0f6ff',.5),False)
                elif k==1:
                    box((x+.3,y,z+.14),(1.3,.7,.26),M('eg','#c8b8a0',.9),.06)
                    for i in range(5): sph((x-.2+i*.25,y-.12,z+.36),(.12,.12,.16),M('egg',rnd.choice(['#f6dcc0','#fff6ea']),.5,sss=.2),seg=20)
                    x+=.4
                elif k==2:
                    for i in range(4): sph((x+i*.32-.1,y-.05*(i%2),z+.24),.24,M('or',rnd.choice(['#ff9a2a','#ff5a3a','#9ad04a']),.4,coat=.3),seg=24)
                    x+=.7
                elif k==3: jar((x,y,z),.33,.9,rnd.choice(['#d83a4a','#ffb040','#7a2a5a']),'#e8eef4')
                elif k==4: box((x+.2,y,z+.36),(1.1,.8,.72),M('bx',rnd.choice(['#8ad0f0','#ffb8c8','#b8e8c0']),.15,coat=1,alpha=.72),.12); box((x+.2,y,z+.76),(1.16,.86,.10),M('bl','#ffffff',.3,coat=.6),.04); x+=.4
                elif k==5: bottle((x,y,z),.26,1.7,rnd.choice(['#e8b04a','#3a9a5a','#d84a5a']),'#ffffff')
                else: extr([(x-.5,z),(x+.55,z),(x+.55,z+.62),(x-.5,z+.12)],.6,M('ch','#ffd04a',.45,sss=.2),.04,y=y)
                x+=rnd.uniform(.95,1.5)
        ic=M('ic','#dff6ff',.05,trans=.8,coat=1,emit=.08)
        for i in range(34): x=-10+i*20/34+rnd.uniform(-.1,.1); l=rnd.uniform(.3,1.3); lathe([(0,-l),(.06,-l*.6),(.16,-.05),(.2,.1)],ic,(x,.2,HH-.2),seg=16)
        fs=M('fs','#ffffff',.95,sss=.2)
        for z in(7.4,3.9):
            for i in range(60): sph((-10+rnd.random()*20,-.02,z+.02),(rnd.uniform(.1,.4),.12,rnd.uniform(.03,.08)),fs,seg=12)
        for x in(-7,0,7): area((x,-1.5,HH+.5),(x,.8,4),3.2,260,'#d8f2ff')
        sun((40,0,20),.9,20,'#e8f6ff'); finish('f0',P,HH,1.6,5,32)
    elif th==2:
        world('#7a3a4a',.35); tiles(P,HH+2,.8,'#7a2f36','#5c2030','#3a1420',y=1.2,rough=.25,bw=1.6/1.6*1.6666667,off=.5)
        cp=metal('cp','#d8794a',.22,'X'); 
        for z,r in((9.7,.42),(8.5,.28)):
            cyl((0,.6,z),r,P+.02,cp,rot=(0,90,0),bev=0)
            for i in range(5): 
                cyl((-8+i*4,.6,z),r*1.28,.24,cp,rot=(0,90,0),bev=.03)
                for k in range(8): a=k*pi/4; sph((-7.86+i*4,.6+r*1.12*math.cos(a),z+r*1.12*math.sin(a)),.05,metal('bt','#8a5a44'),seg=12)
        for x in(-6,4): 
            cyl((x,.25,6.9),.75,.24,metal('gr','#c8a24a',.2,'0'),rot=(90,0,0),bev=.05); cyl((x,.11,6.9),.62,.03,M('gf','#fff4dc',.4),rot=(90,0,0),bev=.01); box((x+.15,.08,7.05),(.05,.02,.6),M('nd','#d82a1a',.4),0,rot=(0,42,0)); tube([(x,.4,7.6),(x,.5,8.2)],.12,cp)
            for i in range(9): a=-2.2+4.4*i/8; box((x+math.sin(a)*.5,.09,6.9+math.cos(a)*.5),(.04,.01,.1),M('tk','#3a2020',.6),0,rot=(0,math.degrees(a),0))
        for x in(-1,9): tube([(x,.6,HH+1),(x,.6,5),(x,.4,4.2),(x+1.2,.4,3.8),(x+1.2,.4,-1)],.24,cp)
        w=wood('sh','#5a3020','#7a4630','#2c1410'); shelf(4.6,P,w,.9,.8,metal('br','#3a3038',.4,'0')); x=-9.4
        while x<9.2:
            k=rnd.randrange(4)
            if k<2: pot((x+.3,.75,4.6),rnd.uniform(.38,.6),rnd.uniform(.5,.95),metal('pm',rnd.choice(['#d8794a','#8a93a4','#b86a3a']),.2,'0'))
            elif k==2: bottle((x,.75,4.6),.24,1.4,rnd.choice(['#7a2a1a','#5a5a1a']))
            else: plates((x+.1,.75,4.6),.5,4,['#c8b8a8','#a06a50'])
            x+=rnd.uniform(1.4,2.0)
        for x in(-5,5): point((x,-1.5,.2),420,'#ff7a2a',1.5)
        for x in(-8,2): area((x,-3,HH),(x,1,5),3,120,'#ffb88a')
        finish('f2',P,HH,1.6,5,32)
    else:
        world('#2a3a8a',.30); s=M('sk','#000000',1); s.b.inputs['Emission Strength'].default_value=1; ax=s.math('MULTIPLY',s.axis('X'),2*pi/P); cv=s.n.new('ShaderNodeCombineXYZ'); s.l.new(s.math('MULTIPLY',s.math('COSINE',ax),3.2),cv.inputs[0]); s.l.new(s.math('MULTIPLY',s.math('SINE',ax),3.2),cv.inputs[1]); s.l.new(s.math('MULTIPLY',s.axis('Z'),2.2),cv.inputs[2]); n=s.noise(.35,5,.6); s.l.new(cv.outputs[0],n.node.inputs['Vector']); q=s.ramp(s.math('MULTIPLY',s.axis('Z','Object'),1/HH),(0,'#6a5aa8'),(.45,'#2c3f94'),(1,'#141c52')); q=s.mix(s.math('MULTIPLY',s.ramp(n,(.45,'#000000'),(.75,'#ffffff')),.45),q,'#7f86c8'); s.l.new(q,s.b.inputs['Emission Color']); o=mesh([(-30,9,-3),(30,9,-3),(30,9,HH+4),(-30,9,HH+4)],[(0,1,2,3)],s,False); o.name='fix-sky'
        st_=M('st','#ffffff',1,emit=4)
        for i in range(120): sph((-10+rnd.random()*20,8.8,4+rnd.random()*HH*.7),rnd.uniform(.006,.02),st_,seg=8)
        mo=M('mo','#fff0c0',1,emit=1.15); mo.b.inputs['Base Color'].default_value=(0,0,0,1); mo.l.new(mo.ramp(mo.noise(.9,5),(.4,'#e8c478'),(.62,'#fff6d4')),mo.b.inputs['Emission Color']); sph((4.6,8.2,9.0),(1.05,.3,1.05),mo)
        for l,(y,c,hh) in enumerate(((7,'#6a78d8',5.6),(5,'#4656b0',4.3),(3,'#2c3678',3.0))):
            x=-10
            while x<9.9:
                w=min(rnd.uniform(1.5,2.6),10-x); 
                if 10-x-w<1: w=10-x
                h=hh+rnd.uniform(-1,1.1); b=M('b',c,.8); box((x+w/2,y,h/2),(w-.06,1,h),b,.03); 
                for i in range(int((w-.3)/.42)):
                    for j in range(int(h/.6)):
                        if rnd.random()<.42: box((x+.35+i*.42,y-.51,h-.5-j*.6),(.22,.02,.32),M('wi',rnd.choice(['#ffca62','#ffe09a','#ff9a4a','#8ad8ff']),1,emit=rnd.uniform(.5,1.6)),0)
                if rnd.random()<.6: cyl((x+w*.5,y-.1,h+.35),.3,.5,M('wt','#2c2f58',.7)); tube([(x+w*.5,y,h+.6),(x+w*.5,y,h+1.3)],.02,b)
                if rnd.random()<.5: box((x+w*.25,y-.2,h+.15),(.4,.4,.3),b,.03)
                x+=w
        sun((50,10,-40),1.6,10,'#a8c0ff'); finish('f4',P,HH,(-5,3),2,32)
def mid(th):
    reset(); P=25
    if th in(1,3,0,2):
        world({1:'#ffe6c0',3:'#ffeef2',0:'#cdeaff',2:'#a05a50'}[th],.65 if th!=2 else .45)
        rail=metal('rl',{1:'#e0b060',3:'#ffffff',0:'#e8f4ff',2:'#c87a4a'}[th],.2,'X'); cyl((0,0,10.4),.10,P+.02,rail,rot=(0,90,0),bev=0)
        ms={1:[metal('a','#d8dde6',.18,'0'),metal('b','#d88a4a',.2,'0')],3:[M('a','#ff9fba',.3,coat=.6),M('b','#a8e0d8',.3,coat=.6),M('c','#ffe08a',.3,coat=.6)],0:[metal('a','#eaf4ff',.12,'0')],2:[metal('a','#d8794a',.2,'0'),metal('b','#7a8090',.25,'0')]}[th]; hd=wood('hd','#8a5024','#c08040','#5a2c10',ax='Z')
        for i in range(14):
            x=-11.8+i*P/14+rnd.uniform(-.2,.2); hang(x,10.25,rnd.randrange(5) if th in(1,2) else rnd.randrange(4),rnd.choice(ms),0,rnd.uniform(.7,1.3),hd if th==1 and rnd.random()<.6 else None)
        sm=wood('sh','#a8662e','#d2964e','#6a3a14') if th==1 else M('sh','#fff6f2',.3,coat=.6) if th==3 else M('sh','#d4f0ff',.1,trans=.5,coat=1) if th==0 else metal('sh','#4a4048',.35,'X')
        z=5.55; shelf(z,P,sm,1.5,0,metal('br','#8a6a4a' if th!=2 else '#2c2630',.35,'0')); 
        if th==0: box((0,-.78,z-.06),(P+.02,.08,.26),metal('ed','#f0f8ff',.12,'X'),0)
        def cake(x,z):
            lathe([(0,0),(.34,0),(.10,.08),(.08,.5),(.72,.58),(.74,.62),(0,.62)],M('st','#ffffff',.15,coat=.8),(x,0,z)); c=rnd.choice(['#ffd9e2','#fff0d0','#c88a5a','#d8f0d8']); cyl((x,0,z+.98),.58,.72,M('ck',c,.6,sss=.2),bev=.08); f=M('cr','#fffaf2',.5,sss=.4)
            for k in range(12): a=k*pi/6; sph((x+.5*math.cos(a),.5*math.sin(a),z+1.36),.12,f,seg=16); sph((x+.57*math.cos(a),.57*math.sin(a),z+.68),.09,f,seg=16)
            for k in range(5): a=k*1.26+.4; sph((x+.26*math.cos(a),.26*math.sin(a),z+1.42),(.10,.1,.13),M('sb','#f02a40',.15,coat=1),seg=20)
        def maca(x,z):
            for l in range(4):
                for k in range(max(1,4-l)): 
                    c=M('mc',rnd.choice(['#ff9ab8','#a8e0c0','#ffe08a','#c8a8f0','#8ad0f0']),.6); X=x+(k-(3-l)/2)*.42; 
                    for q in(-.075,.075): sph((X,0,z+.14+l*.26+q),(.2,.2,.075),c,seg=20)
                    cyl((X,0,z+.14+l*.26),.17,.08,M('mf','#fffaf0',.6),bev=.01)
        x=-12
        while x<11.6:
            k=rnd.random()
            if th==3:
                if k<.3: cake(x+.4,z); x+=1.0
                elif k<.5: maca(x+.5,z); x+=1.1
                elif k<.72: jar((x,0,z),.42,1.3,['#ff6a8a','#ffd84a','#6ad0ff','#8ae07a'],'#ff9ab8',1)
                elif k<.86: bottle((x,0,z),.28,1.6,rnd.choice(['#ff9ab0','#ffe08a','#c89060']),'#ffffff')
                else: plates((x+.2,0,z),.6,5,['#ffffff','#ffc8d4','#c8ece6']); x+=.3
            elif th==0:
                if k<.3: pot((x+.4,0,z),.7,.9,M('pm',rnd.choice(['#6ab8e8','#8ad8d0','#f0f8ff']),.15,coat=.8)); x+=.7
                elif k<.55: bottle((x,0,z),.34,2.0,rnd.choice(['#3a9a6a','#e8a03a','#c84a5a','#e8f4ff']),'#ffffff')
                elif k<.75: jar((x,0,z),.42,1.2,rnd.choice(['#d83a4a','#ffb040','#8ac04a']),'#e8eef4')
                else: box((x+.3,0,z+.42),(1.3,.9,.84),M('bx',rnd.choice(['#8ad0f0','#ffb8c8','#b8e8c0']),.15,coat=1,alpha=.72),.14); box((x+.3,0,z+.88),(1.38,.98,.12),M('bl','#ffffff',.3,coat=.6),.05); x+=.6
            else:
                if k<.42: pot((x+.5,0,z),rnd.uniform(.55,.8),rnd.uniform(.7,1.2),metal('pm',rnd.choice(['#d8794a','#c8ced8']),.18,'0') if th==2 or rnd.random()<.5 else M('en',rnd.choice(['#d8402e','#3f8f88','#e8b03a','#f4ead8']),.15,coat=.9)); x+=.9
                elif k<.66: bottle((x,0,z),.30,rnd.uniform(1.6,2.1),rnd.choice(['#5a7a2a','#a8541a','#7a2a1a','#d8b04a']))
                elif k<.8: jar((x,0,z),.38,1.1,rnd.choice(['#d86a2a','#7a4a20','#e8c25a','#8a9a3a']))
                elif k<.9 and th==1: plant((x+.1,0,z),1.05)
                else: plates((x+.3,0,z),.62,rnd.randrange(4,8),['#ffffff','#a8d0e0','#ffd0b0'] if th==1 else ['#c8b8a8','#a06a50']); x+=.4
            x+=rnd.uniform(1.1,1.9)
        # 下面那層：料理台
        if th==2:
            for i in range(5):
                x=-10+i*5; b=metal('ov','#4c4650',.32,'X'); box((x,.2,1.7),(4.5,1.2,3.6),b,.10); f=M('fg','#ff8a2a',1,emit=1); q=f.noise(1.4,4,.6,(1,1,.5)); f.l.new(f.ramp(q,(.3,'#ff3a08'),(.5,'#ff9a2a'),(.7,'#ffe88a')),f.b.inputs['Emission Color']); f.b.inputs['Emission Strength'].default_value=1.6; f.b.inputs['Base Color'].default_value=(0,0,0,1); box((x,-.42,1.4),(3.1,.06,1.7),f,.0)
                for (a,c,w_,h_) in((-1.65,1.4,.22,2.1),(1.65,1.4,.22,2.1),(0,2.4,3.5,.24),(0,.4,3.5,.24)): box((x+a,-.48,c),(w_,.16,h_),metal('fr','#77707c',.25,'X'),.05)
                for a in(-.8,0,.8): box((x+a,-.46,1.4),(.07,.06,1.7),b,.02)
                cyl((x,-.62,2.75),.06,2.6,metal('hb','#d8a05a',.2,'X'),rot=(0,90,0)); 
                for a in range(5): cyl((x-1.6+a*.8,-.45,3.15),.17,.16,metal('kb','#c8c0c4',.2,'0'),rot=(90,0,0),bev=.03); box((x-1.6+a*.8,-.55,3.2),(.03,.04,.12),M('kr','#ff3a2a',.4,emit=.6),0)
                point((x,-1.4,1.3),60,'#ff7a2a',.8)
        else:
            z=1.75; ct={1:wood('ct','#b87436','#dca25a','#744016'),3:M('ct','#fff4f0',.2,coat=.7),0:M('ct','#bfe6fb',.15,trans=.4,coat=1)}[th]; box((0,0,z-.14),(P+.02,1.7,.28),ct,0); x=-12
            while x<11.6:
                k=rnd.random()
                if th==1:
                    if k<.25: box((x+.4,0,z+.12),(1.6,.9,.16),wood('cb','#d8a060','#eec88c','#a06c30'),.06); sph((x+.2,0,z+.44),(.34,.3,.28),M('tm','#e83a22',.2,coat=.8)); sph((x+.8,-.1,z+.4),(.28,.26,.24),M('on','#c04a7a',.3,coat=.5)); x+=1.2
                    elif k<.5: bottle((x,0,z),.32,1.9,rnd.choice(['#5a7a2a','#a8541a','#7a2a1a']))
                    elif k<.7: plant((x+.2,0,z),1.1,rnd.choice(['#d8704a','#6a9ab0'])); x+=.5
                    else: pot((x+.5,0,z),.62,.8,M('en',rnd.choice(['#d8402e','#3f8f88','#f4ead8']),.15,coat=.9)); x+=.8
                elif th==3:
                    if k<.4: cake(x+.4,z); x+=.9
                    elif k<.7: maca(x+.5,z); x+=1
                    else: lathe([(0,0),(.4,0),(.3,.1),(.75,.6),(.80,.62),(.7,.56),(0,.2)],M('bw',rnd.choice(['#a8e0d8','#ffe08a','#ffffff']),.15,coat=.8),(x+.3,0,z)); sph((x+.3,0,z+.55),(.6,.6,.3),M('fl','#fffaf4',.8,sss=.3)); x+=.8
                else:
                    if k<.5:
                        for i in range(3): sph((x+i*.55,-.05*(i%2),z+.36),.36,M('ap',rnd.choice(['#ff5a3a','#9ad04a','#ffb02a']),.3,coat=.6))
                        x+=1.4
                    else: bottle((x,0,z),.36,1.9,rnd.choice(['#3a9a6a','#e8a03a','#c84a5a']),'#ffffff')
                x+=rnd.uniform(1.0,2.4)
        for x in(-8.3,0,8.3): area((x-1,-4,HH+.5),(x,0,5),3.5,330 if th!=2 else 170,{1:'#fff0cc',3:'#fff4f4',0:'#e4f6ff',2:'#ffc09a'}[th])
        finish(f'm{th}',P,HH,None,6,40)
    else:
        world('#3a4a9a',.32); br=lambda a,b:a
        cols=[('#7a4a50','#5e3844'),('#6a4a6a','#4c3658'),('#80584a','#62403c'),('#564a74','#40365e'),('#7a4450','#5a3040')]
        for i in range(5):
            x=-12.5+i*5+2.35; h=[7.4,8.6,6.8,8.0,7.2][i]; o=tiles(4.4,h,.2,cols[i][0],cols[i][1],'#2a2036',rough=.7,bw=.42,off=.5,coat=0); o.location=(x,-.5,0); box((x,.1,h/2),(4.4,1.15,h),M('bk',cols[i][1],.8),.0); box((x,-.1,h+.10),(4.7,1.5,.22),M('cp','#3a3450',.7),.04)
            for j in range(3):
                wx=x-1.15+(j%2)*2.0 ; wz=h-1.6-(j//2)*2.6
                if wz<4.0: continue
                lit=rnd.random()<.68; q=M('wn','#ffc65a' if lit else '#26305e',.1,emit=1.25 if lit else .0,coat=.6); 
                if lit: q.l.new(q.ramp(q.noise(1.1,2),(.35,'#ff9a3a'),(.65,'#ffe6a0')),q.b.inputs['Emission Color'])
                box((wx,-.50,wz),(1.2,.06,1.35),q,0); f=M('wf','#2c2438',.6)
                for (a,b,c,d) in((-.65,0,.12,1.5),(.65,0,.12,1.5),(0,.72,1.42,.12),(0,-.72,1.5,.14),(0,0,.06,1.4)): box((wx+a,-.56,wz+b),(c,.16,d),f,.02)
                for k in range(6): tube([(wx-.5+k*.2,-.80,wz-.66),(wx-.5+k*.2,-.80,wz+.55)],.02,metal('gr','#6a6480',.4,'Z'),kind='POLY')
                for zz in(-.62,-.1,.5): tube([(wx-.62,-.56,wz+zz),(wx-.6,-.80,wz+zz),(wx+.6,-.80,wz+zz),(wx+.62,-.56,wz+zz)],.022,metal('gr','#6a6480',.4,'X'),kind='POLY')
                if rnd.random()<.5: plant((wx-.2,-.72,wz-.68),.45)
            ax,az=x+1.0,max(3.9,h-4.3); box((ax,-.85,az),(1.15,.6,.8),M('ac','#c8c8d4',.5),.06); cyl((ax-.18,-1.16,az),.3,.04,M('af','#33344a',.6),rot=(90,0,0)); 
            for k in range(4): tor((ax-.18,-1.18,az),.08+k*.07,.012,M('ag','#9a9cb0',.5),rot=(90,0,0))
            nc=['#ff3f86','#30dcff','#ffc628','#62ff94','#ff6a3a'][i]; n=M('ne',nc,1,emit=7); n.b.inputs['Base Color'].default_value=(0,0,0,1); sx=x+1.95; sz=h-2.0; box((sx,-1.0,sz),(.86,.22,2.6),M('sb','#171230',.5,coat=.5),.06); tube([(sx-.33,-1.14,sz-1.2),(sx+.33,-1.14,sz-1.2),(sx+.33,-1.14,sz+1.2),(sx-.33,-1.14,sz+1.2)],.028,n,cyc=True,kind='POLY')
            for k in range(3):
                c=(sx,sz+.72-k*.72)
                if i%3==0: tube([(c[0]+.20*math.cos(a/12*2*pi),-1.15,c[1]+.20*math.sin(a/12*2*pi)) for a in range(12)],.026,n,cyc=True)
                elif i%3==1: tube([(c[0]-.2,-1.15,c[1]-.02),(c[0],-1.15,c[1]-.18),(c[0]+.2,-1.15,c[1]-.02)],.026,n); tube([(c[0]-.22,-1.15,c[1]+.02),(c[0]+.22,-1.15,c[1]+.02)],.026,n); 
                else: tube([(c[0]+.2*math.cos(a*4*pi/5+pi/2),-1.15,c[1]+.2*math.sin(a*4*pi/5+pi/2)) for a in range(5)],.022,n,cyc=True,kind='POLY')
            point((sx,-1.9,sz),42,nc,.4); 
            # 遮雨棚和燈籠
            for k in range(8): tube([(x-1.9+k*.5,-.55,3.0),(x-1.9+k*.5,-1.2,2.7),(x-1.9+k*.5,-1.5,2.35)],.26,M('aw',['#c83a3a','#e8dcc8'][k%2],.8))
            for k in range(2): lx=x-1.4+k*2.6; tube([(lx,-1.3,2.5),(lx,-1.3,2.2)],.015,M('w','#1a1428',.8)); L=M('ln','#ff4a28',.7,emit=1); fz=L.math('SINE',L.math('MULTIPLY',L.axis('Z'),34)); L.l.new(L.mix(L.spot((0,-.3,-.05),.5,.05),L.ramp(fz,(.3,'#a01808'),(.6,'#ff5a28')),'#ffd070'),L.b.inputs['Emission Color']); L.b.inputs['Emission Strength'].default_value=.95; lathe([(.12,-.36),(.27,-.26),(.36,0),(.27,.26),(.12,.36)],L,(lx,-1.3,1.85),subd=2); gd=metal('gd','#e8b84a',.25,'0'); cyl((lx,-1.3,2.22),.13,.07,gd,bev=.01); cyl((lx,-1.3,1.48),.13,.07,gd,bev=.01); tube([(lx,-1.3,1.45),(lx,-1.3,1.15)],.035,M('ts','#ffb03a',.7,emit=.3)); 
            point((x,-2.2,1.8),40,'#ff7a3a',.5)
        for i in range(3): tube([(-12.5+t*25/24,-1.7,9.7-i*.5-.9*math.sin(pi*t/24)) for t in range(25)],.03,M('wr','#0c0e22',.7))
        cols2=['#ff6a4a','#ffd24a','#6ae08a','#5ac8ff']
        for t in range(1,24,1): z=8.7-.9*math.sin(pi*t/24)-.14; sph((-12.5+t*25/24,-1.7,z),.085,M('bb',cols2[t%4],1,emit=5),seg=12)
        sun((48,8,-35),1.1,8,'#a8bcff'); finish('m4',P,HH,None,3,40)
if __name__=='__main__':
    for n in sys.argv[1:]:
        rnd.seed(int(n[1])*7+(3 if n[0]=='f' else 5)); random.seed(4)
        try: (far if n[0]=='f' else mid)(int(n[1]))
        except Exception: import traceback; print('FAIL',n); traceback.print_exc()
