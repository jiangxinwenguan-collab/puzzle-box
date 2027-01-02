"""後院挖到地心（digdown）的圖：共用材質和小零件。座標 x 右、-y 朝鏡頭、z 上。"""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../prop3d'))
from pk import *
T={}
def art(px,ids=1,n=1,**o):
    """ids：幾款，n：每款幾格；ext 半高、tilt 俯角、yaw 轉向"""
    def g(f):T[f.__name__]=(px,ids,n,o,f);return f
    return g
P=lambda c,ro=.28,coat=.6,**k:mat(c,ro=ro,coat=coat,noise_=.06,nsc=4,dirt=.35,**k)
ME=lambda c,ro=.28:mat(c,ro=ro,me=.75,noise_=.14,nsc=7,dirt=.45,bevel=.01)
IR=lambda:ME('#7c8698',.35)
DK=lambda:ME('#3a404e',.4)
GD=lambda:ME('#f2b43a',.24)
WD=lambda c='#a8703e',sc=.8:mat(c,tex='weathered_planks',sc=sc,ro=.6,mix=.2,dirt=.4)
ST=lambda c='#9a948c',sc=1.2:mat(c,tex='rock_face_03',sc=sc,ro=.8,mix=.15,dirt=.5)
GW=lambda c,e=1.2:mat(c,em=e,ro=.3)
GL=lambda c='#dff4ff',ro=.03:mat(c,ro=ro,tr=.85,coat=1)
CR=lambda c,e=.25:mat(c,ro=.08,coat=1,ss=.35,em=e,noise_=.12,nsc=3)
BN=lambda c='#efe2c4':mat(c,ro=.55,noise_=.14,nsc=5,dirt=.55,ss=.2)
FL=lambda c,**k:mat(c,ro=.75,sheen=.6,noise_=.10,nsc=9,dirt=.35,**k)
W_=lambda:mat('#fbfbf6',ro=.12,coat=1)
B_=lambda:mat('#14141c',ro=.06,coat=1)
def grp(fn,c=(0,0,0),rot=(0,0,0),s=1):
    old=set(bpy.data.objects);fn();bpy.context.view_layer.update();from mathutils import Euler
    M=Matrix.Translation(c)@Euler([R(a) for a in rot]).to_matrix().to_4x4()@(Matrix.Diagonal((*s,1)) if hasattr(s,'__len__') else Matrix.Scale(s,4))
    for o in [o for o in bpy.data.objects if o not in old and o.parent is None]:o.matrix_world=M@o.matrix_world
def eye(c,r=.12,look=(.25,0),lid=None,ring=None):
    x,y,z=c;ball(c,r,W_());ball((x+look[0]*r*.5,y-r*.62,z+look[1]*r*.5),r*.58,B_());ball((x+look[0]*r*.5-r*.18,y-r*1.12,z+look[1]*r*.5+r*.24),r*.17,GW('#ffffff',1.5))
    if lid:
        o=lathe([(r*1.1*math.cos(a),r*1.1*math.sin(a)) for a in[i/10*math.pi/2 for i in range(11)]],lid[0],(x,y,z),(lid[1],0,lid[2] if len(lid)>2 else 0))
    if ring:torus((x,y-r*.1,z),r*1.12,r*.2,ring,(90,0,0),n=32,k=10)
def spike(c,r,h,m,rot=(0,0,0),n=16,bend=0):return lathe([(r,0),(r*.72,h*.35),(r*.34,h*.75),(0,h)],m,c,rot,n=n)
def xtal(c,r,h,m,rot=(0,0,0),n=6,tip=.35):return lathe([(r*.72,0),(r,h*.18),(r*.94,h*(1-tip)),(0,h)],m,c,rot,n=n,smooth=False)
def rock(c,r,m,seed=0,d=.16,sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=(0,0,0));o=bpy.context.object;f=noise.fractal
    for v in o.data.vertices:v.co*=1+d*noise.noise(v.co*1.3+V((seed*3.7,seed,1)))+d*.35*noise.noise(v.co*4+V((seed,2,seed)))
    o.data.materials.append(m);o.scale=r if hasattr(r,'__len__') else (r,)*3;o.location=c
    if sub>3:o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));o.data.set_sharp_from_angle(angle=R(38))
    return o
def main():
    import json
    a=sys.argv;L=list(T) if a[1]=='all' else a[1].split(',');O=a[2];sm=int(a[3]) if len(a)>3 else 24;os.makedirs(O,exist_ok=True);i_,N_=[int(x) for x in os.environ.get('SHARD','0/1').split('/')];c=-1
    nm=None
    for name in L:
        px,ids,n,o,f=T[name]
        for k in range(ids):
            for i in range(n):
                c+=1;out=f'{O}/{name}-{k}-{i}'
                if c%N_!=i_ or os.environ.get('SKIP') and os.path.exists(out+'.png'):continue
                try:
                    q=int(px*1.5);s=reset(sm,q,q,'studio',st=1.05,bounce=4);s.render.threads_mode='FIXED';s.render.threads=1;s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=-.45;sun(st=2.6,soft=12);f(k,i/n);cam(o.get('tilt',8),ext=o.get('ext',1),cy=o.get('cy',0),yaw=o.get('yaw',0));shot(out+'.png')
                    if not o.get('ui'):
                        # 法線圖：遊戲裡的車燈要照得出凹凸
                        m=bpy.data.materials.new('N');m.use_nodes=True;t=m.node_tree;t.nodes.clear();g=t.nodes.new('ShaderNodeNewGeometry');v=t.nodes.new('ShaderNodeVectorTransform');v.vector_type='NORMAL';v.convert_from='WORLD';v.convert_to='CAMERA';t.links.new(g.outputs['Normal'],v.inputs[0]);x=t.nodes.new('ShaderNodeVectorMath');x.operation='MULTIPLY_ADD';x.inputs[1].default_value=(.5,.5,-.5);x.inputs[2].default_value=(.5,.5,.5);t.links.new(v.outputs[0],x.inputs[0]);e=t.nodes.new('ShaderNodeEmission');t.links.new(x.outputs[0],e.inputs[0]);u=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],u.inputs[0])
                        s.view_layers[0].material_override=m;s.cycles.samples=6;s.cycles.use_denoising=False;s.view_settings.view_transform='Raw';s.view_settings.look='None';s.view_settings.exposure=0;shot(out+'.n.png')
                except Exception:
                    import traceback;print('FAIL',out,traceback.format_exc()[-500:],flush=True)
        print('ok',name,flush=True)
