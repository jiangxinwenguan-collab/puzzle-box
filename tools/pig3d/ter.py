import sys; sys.path.insert(0,'/tmp/bl'); from cm import *
from bg import tiles
W=10;H=8;PX=80
def go(th):
    reset(); random.seed(th+3); R_=random.random; U_=random.uniform
    envw(.8); cam(W/2,-H/2+.35,W+.6,H+1.1,8,px=PX)
    if th==0:
        m=M('i','#8fd6f6',.08,coat=1,emit=.05); n=m.noise(.9,5,.6); m.col(m.mix(m.ramp(n,(.35,'#000000'),(.7,'#ffffff')),'#5fb4e4','#d2f3ff')); v=m.n.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=.55; m.l.new(m.tc((1,1,1.2)),v.inputs[0]); cr=m.ramp(v.outputs[0],(0,'#ffffff'),(.014,'#000000')); m.bump(m.noise(3,4),.12,.05)
        q=m.b.inputs['Base Color'].links[0].from_socket; m.col(m.mix(m.math('MULTIPLY',cr,.4),q,'#f2fcff'))
        box((W/2,.3,-H/2-.5),(W,1.6,H+1),m,.12)
        bb=M('bb','#f4fdff',.2,emit=.1)
        for i in range(80): r=U_(.015,.06); sph((U_(.2,W-.2),-.5,U_(-H,-.9)),(r,.02,r),bb,seg=10)
        s=M('s','#fbfeff',.8); s.bump(s.noise(9,4),.3,.03); box((W/2,.3,.0),(W+.12,1.72,.18),s,.085)
        x=.15
        while x<W-.1: w=U_(.16,.34); l=U_(.15,.75); tube([(x,-.45,.02),(x,-.50,-.08),(x,-.50,-l)],w*.8,s,rad=[1.1,1,.62]); sph((x,-.50,-l),(w*.5,w*.5,w*.75),s,seg=20); x+=w*U_(.8,1.5)
        for i in range(70): sph((U_(0,W),U_(-.4,1),.08),(U_(.08,.3),.2,U_(.03,.08)),s,seg=14)
    if th==1:
        m=wood('w','#c98a48','#ecbd7c','#8f5520',rough=.42,sc=.8,coat=.35); k=m.noise(30,3,.6,(1,.2,.2)); box((W/2,.3,-H/2-.5),(W,1.6,H+1),m,.14)
        d=wood('d','#8f5520','#b9773a','#5e3210',sc=.8)
        for z in(-1.55,-3.1,-4.65,-6.2,-7.75): box((W/2,.3,z),(W-.02,1.615,.07),d,.0)
        t=wood('t','#dca560','#f8d69c','#ab6c2c',rough=.35,sc=.8,coat=.5); box((W/2,.3,-.12),(W+.05,1.66,.30),t,.09)
        cut=M('c','#7a4316',.9)
        for i in range(26): x=U_(.3,W-.3); y=U_(-.45,.9); a=U_(-30,30); box((x,y,.031),(U_(.2,.7),.016,.012),cut,0,rot=(0,0,a+60))
        for i in range(12): x=U_(.3,W-.3); box((x,-.535,U_(-.2,-.02)),(.02,.02,U_(.06,.18)),cut,0)
        g=M('p','#4ea63c',.6); 
        for i in range(26): sph((U_(.2,W-.2),U_(-.45,.8),.045),(U_(.03,.08),.05,.02),g,rot=(R_()*40,0,R_()*180),seg=10)
        cr=M('cr','#f2d8a0',.9)
        for i in range(24): sph((U_(.2,W-.2),U_(-.45,.9),.045),U_(.015,.04),cr,seg=8)
    if th==2:
        b=metal('b','#aab4c4',.24,'X'); box((W/2,.3,-H/2-.5),(W,1.5,H+1),metal('k','#5f6878',.3,'Z'),.05); box((W/2,.3,-.13),(W+.06,1.68,.30),b,.07); box((W/2,-.47,-.95),(W-.04,.10,1.2),metal('p','#8f9bae',.26,'X'),.04)
        kb=M('kb','#20242e',.3,coat=.7); rd=M('rd','#ff3a26',.4,emit=.8); st=metal('s','#e6ebf4',.12,'0')
        for i in range(W):
            x=i+.5; cyl((x,-.56,-.95),.30,.08,st,rot=(90,0,0),bev=.02); cyl((x,-.66,-.95),.23,.20,kb,rot=(90,0,0),bev=.04); a=[.6,-.3,1.4,0,.9,-.9,.3,2,-.4,1][i]; box((x+math.sin(a)*.12,-.77,-.95+math.cos(a)*.12),(.045,.03,.17),rd,0,rot=(0,math.degrees(a),0))
            for z in(-3.35,): 
                box((x,-.48,-3.35),(.94,.10,3.1),metal('d'+str(i%2),'#7d889c',.28,'X'),.05); box((x,-.54,-3.0),(.70,.04,1.7),M('g','#14100f',.06,coat=1),.02); 
                f=M('fg','#ff7a1a',1,emit=1); g_=f.math('MULTIPLY_ADD',f.axis('Z'),-.62,.42); n_=f.noise(1.6,4,.6,(1,1,.5)); f.l.new(f.ramp(f.math('ADD',g_,f.math('MULTIPLY',f.math('SUBTRACT',n_,.5),.9)),(.10,'#160604'),(.45,'#8a1e06'),(.68,'#ff7a1e'),(.92,'#ffd870')),f.b.inputs['Emission Color']); f.b.inputs['Base Color'].default_value=(0,0,0,1); box((x,-.555,-3.1),(.66,.03,1.62),f,.03)
            cyl((x,-.70,-1.98),.045,.80,st,rot=(0,90,0)); 
            for q in(-.33,.33): box((x+q,-.60,-1.98),(.06,.2,.07),st,.01)
            box((x,-.48,-6.6),(.94,.10,3.1),metal('d2','#6d778a',.3,'X'),.05)
            for z in range(5): box((x,-.54,-5.6-z*.28),(.66,.03,.09),kb,.02)
        for i in range(W-1): cyl((i+1,-.55,-.5),.035,.03,st,rot=(90,0,0),bev=.01)
    if th==3:
        z=0; L=[('#ffe3a6','sp',1.15),('#ff5f7f','jam',.16),('#fff6ea','cr',.26)]; i=0; z=-.1
        while z>-H-1:
            c,k,h=L[i%3]; m=M(k,c,.85 if k=='sp' else .3,coat=0 if k=='sp' else .7)
            if k=='sp': m.col(m.mix(m.noise(7,5),'#ffd68a','#fff4d0')); v=m.n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=9; m.l.new(m.tc(),v.inputs[0]); m.bump(v.outputs[0],.8,.06); m.bump(m.noise(40,2),.4,.02)
            e=0 if k=='sp' else .07; box((W/2,.3,z-h/2),(W+e,1.55+e*1.6,h+.02),m,.05 if k=='sp' else .08); z-=h; i+=1
        s=M('ic','#ffb3c9',.12,sss=.2,ssc=.06,coat=1); box((W/2,.3,-.03),(W+.18,1.76,.26),s,.12); x=.12
        while x<W-.1: w=U_(.17,.30); l=U_(.25,.95); tube([(x,-.50,.0),(x,-.54,-.12),(x,-.54,-l*.7),(x,-.54,-l)],w*.82,s,rad=[1.1,1,.75,.80]); sph((x,-.54,-l),(w*.72,w*.72,w*.80),s,seg=20); x+=w*U_(1.0,1.7)
        for i in range(150): c=random.choice(['#ffffff','#ffe24a','#5ad8ff','#8aff9a','#ff5a8a']); cyl((U_(0,W),U_(-.5,1.0),.115),.022,.11,M('sk',c,.3),rot=(90,0,R_()*180),bev=.01,seg=10)
        for i in range(30): c=random.choice(['#ffffff','#ffe24a','#5ad8ff','#ff5a8a']); cyl((U_(0.1,W-.1),-.60,U_(-.16,.02)),.022,.11,M('sk',c,.3),rot=(0,R_()*180,0),bev=.01,seg=10)
    if th==4:
        bw=.5; bh=.25; pal=['#a85a48','#8e4a40','#b87058','#7a4038','#96504a']; mt=[M('b'+str(i),c,.85) for i,c in enumerate(pal)]
        for m in mt: m.bump(m.noise(14,5,rnd=True),.6,.04); m.col(m.mix(m.math('MULTIPLY',m.noise(4,4,rnd=True),.5),m.b.inputs['Base Color'].default_value and pal[mt.index(m)],'#4a2a30'))
        box((W/2,.32,-H/2-.5),(W-.02,1.5,H+1),M('g','#4a3a40',.95),0)
        for j in range(int(H/bh)+4):
            x=-(j%2)*bw/2
            while x<W: 
                a=max(x,0); b=min(x+bw,W)
                if b-a>.1: box(((a+b)/2,-.44+U_(-.012,.012),-.12-j*bh-bh/2),(b-a-.035,.12,bh-.035),random.choice(mt),.025,seg=2)
                x+=bw
        cp=M('cp','#8a8494',.8); cp.bump(cp.noise(8,5),.5,.04); 
        for i in range(W): box((i+.5,.3,-.06),(.98,1.7,.20),cp,.05)
        gr=[M('g'+str(i),c,.6,sss=.1) for i,c in enumerate(['#5aa848','#7cc85a','#3f8a3c'])]
        for i in range(420): x=U_(0,W); y=U_(-.52,.9) if i%3 else -.5; h=U_(.07,.24); tube([(x,y,.02),(x+U_(-.03,.03),y-.01,h*.6),(x+U_(-.10,.10),y-.03,h)],.022,random.choice(gr),rad=[1,.8,.1],kind='POLY')
        for i in range(90): x=U_(0,W); l=U_(.05,.3); tube([(x,-.53,.05),(x+U_(-.04,.04),-.57,-.02),(x+U_(-.06,.06),-.57,-l)],.022,random.choice(gr),rad=[1,.9,.1],kind='POLY')
        for i in range(9): x=U_(.2,W-.2); fc=M('fl',random.choice(['#ffe26a','#ffffff','#ff9ac0']),.6,emit=.15); y=U_(-.5,.3); [sph((x+.045*math.cos(k*1.26),y,.24+.045*math.sin(k*1.26)),.034,fc,seg=8) for k in range(5)]
    if th in(2,): area((W/2,-5,3),(W/2,0,-2),5,260,'#ffd8b0'); area((-1,-4,6),(3,0,-1),3,300,'#ffe0c8')
    elif th==4: area((-1,-5,6),(4,0,-1),4,420,'#b8c4ff'); area((W+1,-4,2),(6,0,-2),3,160,'#ff9ac8')
    else: area((0,-5,7),(4,0,-1),4,620,'#fff0d8' if th!=0 else '#eaf6ff'); area((W+1,-5,2),(7,0,-3),4,200,'#fff6f0')
    render(f'/tmp/bl/out/t{th}.png',40)
import time
for n in sys.argv[1:]:
    t_=time.time()
    try: go(int(n)); print('TIME',n,time.time()-t_,flush=True)
    except Exception: import traceback; print('FAIL',n); traceback.print_exc()
