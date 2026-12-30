"""五種液體的循環動畫：out/w{場景}-{格}.png，8 單位寬、左右相接、16 格"""
import sys; sys.path.insert(0,'/tmp/bl'); from cm import *
OUT='/tmp/bl/out/'; W=8.; NF=16; PX=80; HH=3.0
TH={0:('#dff7ff','#5cc0ee','#1a62a8','#ffffff',.05),1:('#e4fbff','#62c0d8','#23708f','#ffffff',.05),2:('#fff0a0','#ff9a24','#b02c06','#fff8d0',.12),3:('#ffd894','#c26a22','#5a240a','#ffeccc',.08),4:('#b0f4d4','#3f9a8c','#123e48','#e8fff4',.06)}
def f(x,y,q,a): t=2*pi*q; k=2*pi/W; return a*(.55*math.sin(3*k*x-t+y*.9)+.35*math.sin(5*k*x+t+1.3-y*1.4)+.25*math.sin(8*k*x-2*t+2.1+y*2.2)+.14*math.sin(13*k*x+2*t+y*3))
def go(th,frames):
    c0,c1,c2,fo,rough=TH[th]; amp={2:.15,3:.13}.get(th,.17)
    for i in frames:
        q=i/NF; reset(); envw(1.0); area((-3,-4,6),(4,0,0),4,260,'#fff4e0'); cam(W/2,-HH/2+.55,W,HH,11,px=PX)
        nx=160; ny=16; v=[];fc=[]
        for a in range(-10,nx+11):
            for b in range(ny+1): x=a*W/nx; y=-.6+2.0*b/ny; v.append((x,y,f(x,y,q,amp)))
        n=nx+21
        for a in range(n-1):
            for b in range(ny): p=a*(ny+1)+b; fc.append((p,p+ny+1,p+ny+2,p+1))
        s=M('s',c1,rough,coat=1); s.b.inputs['Emission Color'].default_value=hexc(c1); s.b.inputs['Emission Strength'].default_value=.25 if th!=2 else .9
        fr=s.n.new('ShaderNodeLayerWeight'); fr.inputs[0].default_value=.55; s.col(s.mix(fr.outputs['Facing'],c1,c0)); mesh(v,fc,s)
        # 正面：越深越暗，裡面有晃動的光紋
        v=[];fc=[];nz=24
        for a in range(-10,nx+11):
            x=a*W/nx; top=f(x,-.6,q,amp)
            for b in range(nz+1): d=(b/nz)**1.6*(HH+.6); v.append((x,-.6,top-d))
        for a in range(n-1):
            for b in range(nz): p=a*(nz+1)+b; fc.append((p,p+1,p+nz+2,p+nz+1))
        m=M('f','#000000',.25,coat=.5 if th!=2 else 0); o=mesh(v,fc,m); at=o.data.attributes.new('dep','FLOAT','POINT'); 
        for k in range(len(v)): at.data[k].value=((k%(nz+1))/nz)**1.6*(HH+.6)
        ad=m.n.new('ShaderNodeAttribute'); ad.attribute_name='dep'; dep=ad.outputs['Fac']
        X=m.math('MULTIPLY',m.axis('X'),2*pi/W); r=W/(2*pi)*1.0; cb=m.n.new('ShaderNodeCombineXYZ'); m.l.new(m.math('MULTIPLY',m.math('COSINE',X),r),cb.inputs[0]); m.l.new(m.math('MULTIPLY',m.math('SINE',X),r),cb.inputs[1]); m.l.new(m.math('MULTIPLY',dep,1.3),cb.inputs[2])
        def loop(sc,det,seed,tp='noise'):
            z=[]
            for tq,wt in((q,1-q),(q-1,q)):
                if tp=='noise': k=m.n.new('ShaderNodeTexNoise'); k.noise_dimensions='4D'; k.inputs['Detail'].default_value=det
                else: k=m.n.new('ShaderNodeTexNoise'); k.noise_dimensions='4D'; k.inputs['Detail'].default_value=0; k.inputs['Distortion'].default_value=.6
                k.inputs['Scale'].default_value=sc; k.inputs['W'].default_value=seed+tq*(.9 if tp=='noise' else 1.1); m.l.new(cb.outputs[0],k.inputs['Vector']); z.append(m.math('MULTIPLY',k.outputs[0] if tp=='noise' else m.math('SUBTRACT',1,m.math('MULTIPLY',m.math('ABSOLUTE',m.math('SUBTRACT',k.outputs[0],.5)),7)),wt))
            return m.math('ADD',z[0],z[1])
        ca=m.ramp(loop(1.7,1,3,'v'),(.30,'#000000'),(1,'#ffffff')); g=m.ramp(m.math('DIVIDE',dep,HH),(0,c0),(.10,c1),(.75,c2),(1,c2)); fade=m.math('MAXIMUM',0,m.math('SUBTRACT',.75,m.math('MULTIPLY',dep,.33)))
        q1=m.mix(m.math('MULTIPLY',ca,m.math('MULTIPLY',fade,.75)),g,c0); n_=loop(1.1,3,9); q1=m.mix(m.math('MULTIPLY',m.math('MULTIPLY',n_,.55),1),q1,c2 if th!=2 else '#7a1204')
        # 水面白邊（粗細會變）
        ed=m.math('SUBTRACT',m.math('MULTIPLY_ADD',loop(3.2,2,21),.20,-.02),dep); e2=m.ramp(m.math('MULTIPLY_ADD',ed,14,.5),(.35,'#000000'),(.65,'#ffffff')); q1=m.mix(m.math('MULTIPLY',e2,.92),q1,fo)
        m.l.new(q1,m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value=.95 if th!=2 else 1.25
        render(OUT+f'w{th}-{i:02d}.png',20)
    print('OK w',th,flush=True)
if __name__=='__main__':
    a=sys.argv[1:]; go(int(a[0]),range(NF) if len(a)<2 else [int(x) for x in a[1:]])
