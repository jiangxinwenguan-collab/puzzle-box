# 滿壘時刻球場：python -I ninth.py bat|mnd 輸出 格(0/1 觀眾動作) [寬] [取樣]
import bpy,sys,math,os,runpy
import numpy as np
from mathutils import Vector as V
K,OUT,FR=sys.argv[1],sys.argv[2],int(sys.argv[3]);WD=int(sys.argv[4]) if len(sys.argv)>4 else 400;SP=int(sys.argv[5]) if len(sys.argv)>5 else 16
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'town.py')).read().split("# 名稱 -> ")[0];_A=(OUT,SP);sys.argv=['t','x','d',OUT];exec(src);OUT,SP=_A
os.makedirs(OUT,exist_ok=True);rn=random.Random(7);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;b=B()
CON='brushed_concrete:#d8d8e0:.3:.3'
import shutil
for n in('brushed_concrete','blue_metal_plate','metal_plate'):
    for m in('Diffuse','nor_gl','Rough'):
        if not os.path.exists(f'{T}tx/{n}-{m}.jpg') and os.path.exists(f'/tmp/bl/tx/{n}-{m}.jpg'):shutil.copy(f'/tmp/bl/tx/{n}-{m}.jpg',f'{T}tx/')
def bd(a):
    a=abs(a)
    if a<.8:return 112+(98-112)*a/.8
    t=min(1,(a-.8)/1.1);return 98+(17-98)*t*t*(3-2*t)
pt=lambda a,r,z:V((math.sin(a)*r,math.cos(a)*r,z))
# ---- 觀眾圖卡
CV,CF,CU=[],[],[]
def person(p,face,i,s=1,cheer=0):
    h=1.72*(.93+.14*rn.random())*s;r=V((-face.y,face.x,0));w=h*.48;c=i%48;col=c%16;row=c//16*2+cheer;k=len(CV);up=V((0,0,h*1.444))
    CV.extend([p-r*w,p+r*w,p+r*w+up,p-r*w+up]);CF.append((k,k+1,k+2,k+3));u0,u1=(col+.02)/16,(col+.98)/16;v1=1-row/6;v0=1-(row+.99)/6;CU.extend([(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
def stand(a0,a1,dp0,z0,rows,slope,step,seat,dens,aisle,cheer,inner=0,ppl=1):
    """一層看台：沿著圍牆的弧線一排一排往上"""
    n=max(2,int((a1-a0)*bd((a0+a1)/2)/2.2))
    for i in range(rows):
        d=dp0+i*step;z=z0+i*step*slope
        for j in range(n):
            A,Z=a0+(a1-a0)*j/n,a0+(a1-a0)*(j+1)/n;p=lambda q,e,h:pt(q,bd(q)+e,h);b.poly(CON,[p(A,d,z),p(Z,d,z),p(Z,d+step,z),p(A,d+step,z)],(0,0,1));f=-pt((A+Z)/2,1,0);b.poly(CON,[p(A,d,z-step*slope),p(Z,d,z-step*slope),p(Z,d,z),p(A,d,z)],f)
        R=bd((a0+a1)/2)+d;m=int((a1-a0)*R/.54)
        for j in range(m):
            q=a0+(a1-a0)*(j+.5)/m;rr=bd(q)+d;c=pt(q,rr,z);face=-pt(q,1,0)
            ar=(q*rr/aisle+.5)%1
            if min(ar,1-ar)*aisle<.55:
                continue
            r=V((-face.y,face.x,0));bk=c-face*-.0+pt(q,1,0)*.62;M_=Matrix(((r.x,-face.x,0,bk.x),(r.y,-face.y,0,bk.y),(0,0,1,z),(0,0,0,1)));b.box(seat,(0,0,.62),(.22,.03,.24),M_);b.box(seat,(0,-.2,.42),(.22,.19,.03),M_)
            if ppl and rn.random()<dens:person(c+pt(q,1,0)*(.34+.06*rn.random())+r*(rn.random()-.5)*.1+V((0,0,-.05)),face,rn.randrange(48),1,1 if rn.random()<cheer else 0)
WALL='=#123a2c:.75';AD=['#e8b83a','#c83a34','#f0f0f0','#2a6ac8','#e87a2a','#38a068']
def text(s,p,ry,size,col,em=0):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.align_x='CENTER';c.align_y='CENTER';o=bpy.data.objects.new('t',c);S.collection.objects.link(o);o.location=p;o.rotation_euler=(math.pi/2,0,ry);c.materials.append(mat(f'*{col}:{em}' if em else f'={col}:.6'));c.extrude=.01
def wall(a0,a1,h,ads,top='*#ffd23a:.9',face=0):
    n=max(2,int((a1-a0)*bd((a0+a1)/2)/2.4))
    for j in range(n):
        A,Z=a0+(a1-a0)*j/n,a0+(a1-a0)*(j+1)/n;m=(A+Z)/2;f=-pt(m,1,0);p=lambda q,e,h:pt(q,bd(q)+e,h);g=.012*(Z-A)/max(1e-6,Z-A)
        b.poly(WALL,[p(A,0,0),p(Z,0,0),p(Z,0,h),p(A,0,h)],f);b.poly(WALL,[p(A,0,h),p(Z,0,h),p(Z,.35,h),p(A,.35,h)],(0,0,1));b.poly(top,[p(A,-.02,h-.1),p(Z,-.02,h-.1),p(Z,-.02,h+.02),p(A,-.02,h+.02)],f)
        w=.06/bd(m);b.poly('=#0a241b:.8',[p(A-w,-.015,0),p(A+w,-.015,0),p(A+w,-.015,h-.1),p(A-w,-.015,h-.1)],f)
    return
CH=.18 if FR==0 else .55
if K=='bat':
    L=.56
    wall(-L,L,3.2,1)
    for i,(s,c) in enumerate((('HOME RUN','#e8b83a'),('PLAY BALL','#f0f0f0'),('GO! GO!','#e87a2a'),('NINTH','#f0f0f0'),('FULL COUNT','#e8b83a'),('SAFE!','#8ad0f0'))):
        a=(-.44,-.29,-.145,.145,.29,.44)[i];r=bd(a)-.85;w=8.4;bg=['#123a6a','#a8302a','#1a1a24','#1a1a24','#123a6a','#a8302a'][i];f=-pt(a,1,0);R=V((-f.y,f.x,0));c0=pt(a,r,1.5);b.poly(f'={bg}:.6',[c0-R*w/2-V((0,0,1)),c0+R*w/2-V((0,0,1)),c0+R*w/2+V((0,0,1)),c0-R*w/2+V((0,0,1))],f);text(s,c0+f*.05,-a,1.45,c,.7)
    text('400',pt(0,bd(0)-.25,1.5),0,1.7,'#ffffff',.9)
    X=.262
    for s in(-1,1):
        q=sorted((s*X,s*L));stand(q[0],q[1],.6,3.0,20,.55,.87,'=#1d3f78:.5',.95,11,CH);stand(q[0],q[1],19.2,17.2,17,.66,.85,'=#1d3f78:.5',.93,11,CH)
        n=24
        for j in range(n):
            A,Z=q[0]+(q[1]-q[0])*j/n,q[0]+(q[1]-q[0])*(j+1)/n;f=-pt((A+Z)/2,1,0);p=lambda e,d,h:pt(e,bd(e)+d,h)
            b.poly('=#1a2230:.6',[p(A,18.9,12.2),p(Z,18.9,12.2),p(Z,18.9,17.9),p(A,18.9,17.9)],f);b.poly('*#'+('2a7ae8' if j%4<2 else '1a4ab0')+':1.6',[p(A,18.8,16.4),p(Z,18.8,16.4),p(Z,18.8,17.5),p(A,18.8,17.5)],f)
            for k in range(1):b.poly('*#ffd9a0:1.1',[p(A+.002,18.8,13),p(Z-.002,18.8,13),p(Z-.002,18.8,15.2),p(A+.002,18.8,15.2)],f)
            # 屋頂
            b.poly('=#c8ccd8:.5',[p(A,20,31.4),p(Z,20,31.4),p(Z,36,34.5),p(A,36,34.5)],(0,0,-1));b.poly('=#e8ecf4:.5',[p(A,20,31.4),p(Z,20,31.4),p(Z,20,32.3),p(A,20,32.3)],f);b.poly('=#e8ecf4:.5',[p(A,20,32.3),p(Z,20,32.3),p(Z,36,35.4),p(A,36,35.4)],(0,0,1))
            if j%3==0:b.cyl('=#aab0c0:.4:.6',p(A,34,26),p(A,22,31.6),.16,n=8);b.cyl('=#aab0c0:.4:.6',p(A,34,22),p(A,34,34),.2,n=8)
            if j%2==0:b.ball('*#fff2d0:30',p((A+Z)/2,21,31.1),.3,6)
    # 正中央：深色擋板、記分板
    stand(-X,X,.6,3.0,11,.55,.87,'=#1d3f78:.5',.95,11,CH);Y=126
    b.box('=#0e2018:.9',(0,121,10),(27,.5,9));b.box(CON,(0,Y+2.5,9.5),(27,2,9.5))
    for s in(-1,1):
        for x in(9,19,24.5):b.box('=#2a3040:.5:.5',(s*x,Y+1,14),(.5,.5,14))
    b.box('=#1c2230:.5:.4',(0,Y+1,29),(24.6,.9,10.6));b.box('=#04070c:.25',(0,Y+.05,29),(23,.1,9));
    for x in range(-22,23,2):b.box('=#0a1018:.4',(x,Y-.06,29),(.03,.02,9))
    for x,z,w,h in((0,38.9,24,.28),(0,19.1,24,.28),(-23.8,29,.28,10.1),(23.8,29,.28,10.1)):b.box('*#ffb63a:3.5',(x,Y-.1,z),(w,.1,h))
    b.box('*#2a7ae8:2.2',(0,Y-.1,40.6),(12,.1,.9));text('FULL COUNT  9TH',(0,Y-.3,40.6),0,1.35,'#ffffff',3)
    # 燈塔
    for x,z in((-46,47),(46,47)):
        b.box('=#3a4254:.5:.6',(x,Y+.6,24),(.55,.55,21));b.box('=#2a3040:.5:.6',(x,Y+.5,z),(5.8,.4,3.5))
        for i in range(6):
            for j in range(4):b.cyl('*#fff6e0:60',(x-4.7+i*1.88,Y,z-2.5+j*1.66),(x-4.7+i*1.88,Y-.25,z-2.5+j*1.66),.66,n=12)
else:
    L=.55
    def back(a0,a1):
        wall(a0,a1,1.3,0,'=#f0f0f0:.5')
        stand(a0,a1,.5,1.25,20,.55,.87,'=#1d3f78:.5',.97,4.2,CH)
    WALL='=#123a6a:.6';back(math.pi-L,math.pi+L)
    for i,(s,c) in enumerate((('PLAY BALL','#f0f0f0'),('NINTH','#ffd23a'),('GO! GO!','#f0f0f0'))):a=math.pi-(1-i)*.2;text(s,pt(a,16.85,.66),math.pi+(1-i)*.2,.56,c,.5)
    # 欄杆、護網柱
    for x in(-9,-4.5,0,4.5,9):b.cyl('=#20242c:.4:.7',(x,-17.6,1.2),(x,-17.6,2.1),.03,n=8)
    b.cyl('=#20242c:.4:.7',(-9,-17.6,2.05),(9,-17.6,2.05),.035,n=8)
# ---- 球場
N=4096;ex=65;ys=-15;u=(np.arange(N)+.5)/N*130;gx,gy=np.meshgrid(u-65,u+ys);r=np.hypot(gx,gy);an=np.arctan2(gx,gy);ab=np.abs(an);t=np.clip((ab-.8)/1.1,0,1);bdm=np.where(ab<.8,112-14*ab/.8,98-81*t*t*(3-2*t));dm=np.hypot(gx,gy-18.4);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
kx,ky=(gx+gy)*.7071,(gy-gx)*.7071;dirt=sm(29.3,28.9,dm)*(gy>-1);inn=(np.maximum(abs(kx-13.7),abs(ky-13.7))<12.4).astype('f')
for c in((1.2,1.2),(26.2,1.2),(1.2,26.2),(26.2,26.2)):inn*=(np.hypot(kx-c[0],ky-c[1])>3.1)
dirt*=1-inn;warn=sm(bdm-5.2,bdm-4.9,r);dirt=np.maximum(dirt,np.maximum(sm(4.1,3.95,r),np.maximum(sm(2.8,2.65,dm),warn)));foul=(ab>.8)&(r>4);dirt=np.where(foul,np.maximum(warn,dirt*(kx<29)*(ky<29)*(np.minimum(kx,ky)>-1.4)),dirt)
ln=sm(.075,.045,np.minimum(abs(kx),abs(ky)))*(np.minimum(kx,ky)>-.05)*(r>1.35);bx=np.maximum(abs(abs(gx)-1.02)-.6,abs(gy)-.92);ln=np.maximum(ln,sm(.06,.035,abs(bx)))
st=((gx*.5+gy*.5)/6%1<.5).astype('f')*.5+((gx*.5-gy*.5)/6%1<.5).astype('f')*.5
m=np.stack([dirt,ln*.95,st],-1).astype('f');import PIL.Image as PI;mp_=f'{OUT}/mask{K}{FR}.png';PI.fromarray((m[::-1]*255).astype('u1')).save(mp_);im=mp_
me=bpy.data.meshes.new('f');G=90
def gz(x,y):d=math.hypot(x,y-18.4);return .25*max(0,1-d/2.75)**.7 if d<2.75 else 0
xs=sorted(set([-160,-100,-65]+[-6+i*.25 for i in range(49)]+[65,100,160]));yy=sorted(set([-60,-15]+[14+i*.25 for i in range(37)]+[115,160]))
vs=[(x,y,gz(x,y)) for y in yy for x in xs];nx=len(xs);fs=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(len(yy)-1) for i in range(nx-1)];me.from_pydata(vs,[],fs);fo=bpy.data.objects.new('f',me);S.collection.objects.link(fo)
for p in me.polygons:p.use_smooth=True
M=bpy.data.materials.new('field');M.use_nodes=True;nt=M.node_tree;ND=nt.nodes;LK=nt.links;bs=ND['Principled BSDF'];geo=ND.new('ShaderNodeNewGeometry')
def TX(img,sc,off=(0,0),nc=0,ext='REPEAT'):
    i=ND.new('ShaderNodeTexImage');i.image=img if not isinstance(img,str) else bpy.data.images.load(img,check_existing=True);i.extension=ext
    if nc:i.image.colorspace_settings.name='Non-Color'
    mp=ND.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc,sc,1);mp.inputs['Location'].default_value=(off[0],off[1],0);LK.new(geo.outputs['Position'],mp.inputs[0]);LK.new(mp.outputs[0],i.inputs[0]);return i.outputs[0]
def MX(f,a,c,mode='MIX'):
    n=ND.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=mode
    for k,x in((0,f),(6,a),(7,c)):
        if isinstance(x,float):n.inputs[k].default_value=x
        elif isinstance(x,tuple):n.inputs[k].default_value=(*x,1)
        else:LK.new(x,n.inputs[k])
    return n.outputs[2]
mk=ND.new('ShaderNodeSeparateColor');LK.new(TX(im,1/130,(.5,15/130),1,'EXTEND'),mk.inputs[0])
g1=TX(T+'tx/leafy_grass-Diffuse.jpg',.45);hs=ND.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.0;LK.new(g1,hs.inputs['Color']);gr=MX(1.,hs.outputs[0],(.25,.70,.13),'MULTIPLY');sc=ND.new('ShaderNodeMix');sc.data_type='RGBA';LK.new(mk.outputs[2],sc.inputs[0]);sc.inputs[6].default_value=(.62,.66,.6,1);sc.inputs[7].default_value=(1.25,1.2,1.1,1);gr=MX(1.,gr,sc.outputs[2],'MULTIPLY')
no=ND.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.35;no.inputs['Detail'].default_value=8;LK.new(geo.outputs['Position'],no.inputs['Vector']);rp=ND.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.3;rp.color_ramp.elements[0].color=(.72,.72,.68,1);rp.color_ramp.elements[1].position=.7;rp.color_ramp.elements[1].color=(1.15,1.12,1.05,1);LK.new(no.outputs[0],rp.inputs[0])
gr=MX(1.,gr,rp.outputs[0],'MULTIPLY');d1=TX(T+'tx/baseball_playground-Diffuse.jpg',.5);dr=MX(1.,d1,(1.05,.58,.37),'MULTIPLY');dr=MX(1.,dr,rp.outputs[0],'MULTIPLY');c=MX(mk.outputs[0],gr,dr);c=MX(mk.outputs[1],c,(.86,.86,.84));LK.new(c,bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.9;nm=ND.new('ShaderNodeNormalMap');nm.inputs[0].default_value=1.;LK.new(MX(mk.outputs[0],TX(T+'tx/leafy_grass-nor_gl.jpg',.45,nc=1),TX(T+'tx/baseball_playground-nor_gl.jpg',.5,nc=1)),nm.inputs[1]);LK.new(nm.outputs[0],bs.inputs['Normal']);me.materials.append(M)
WB='=#f6f4ee:.5'
b.poly(WB,[(-.216,.216,.02),(.216,.216,.02),(.216,0,.02),(0,-.216,.02),(-.216,0,.02)],(0,0,1))
for x,y in((19.4,19.4),(0,38.8),(-19.4,19.4)):b.box(WB,(0,0,.06),(.24,.24,.06),Matrix.Translation((x,y,0))@Matrix.Rotation(math.pi/4,4,'Z'))
b.box(WB,(0,18.44,.26),(.3,.075,.02))
b.done()
me=bpy.data.meshes.new('crowd');me.from_pydata([tuple(p) for p in CV],[],CF);l=me.uv_layers.new();l.data.foreach_set('uv',np.array(CU,'f').ravel());o=bpy.data.objects.new('crowd',me);S.collection.objects.link(o);m=bpy.data.materials.new('crowd');m.use_nodes=True;n=m.node_tree.nodes;q=n['Principled BSDF'];i=n.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../scene/show-crowd.webp'));h=n.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.74;h.inputs['Value'].default_value=.72;m.node_tree.links.new(i.outputs[0],h.inputs['Color']);m.node_tree.links.new(h.outputs[0],q.inputs['Base Color']);m.node_tree.links.new(i.outputs[1],q.inputs['Alpha']);m.node_tree.links.new(i.outputs[0],q.inputs['Emission Color']);q.inputs['Emission Strength'].default_value=.10;q.inputs['Roughness'].default_value=.9;q.inputs['Specular IOR Level'].default_value=.1;me.materials.append(m);print('crowd',len(CF))
F,HZ,HT,YC=(560,320,820,-3.4) if K=='bat' else (1750,250,820,24)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_fit='HORIZONTAL';cd.sensor_width=36;cd.lens=F/400*36;cd.shift_y=-(HT/2-HZ)/400;cd.clip_end=600;cam.location=(0,YC,1.75 if K=='bat' else 2.7);cam.rotation_euler=(math.pi/2,0,0 if K=='bat' else math.pi)
if K=='mnd':cd.dof.use_dof=True;cd.dof.focus_distance=24;cd.dof.aperture_fstop=1.3
def sun(d,e,c,an=.03):
    L=bpy.data.lights.new('s','SUN');lo=bpy.data.objects.new('s',L);S.collection.objects.link(lo);lo.rotation_euler=V(d).normalized().to_track_quat('Z','Y').to_euler();L.energy=e;L.color=c;L.angle=an
k=1 if K=='bat' else -1
sun((-.6,-.5*k,.75),1.9,(1,.95,.86));sun((.7,-.35*k,.7),1.5,(1,.96,.9));sun((.3,.8*k,.7),1.0,(.95,.97,1));sun((-.5,.6*k,.8),.8,(.95,.97,1))
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;g=W.node_tree.nodes['Background'];g.inputs[0].default_value=(.24,.28,.55,1);g.inputs[1].default_value=.45
R=S.render;R.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=3;S.cycles.transparent_max_bounces=12;R.resolution_x=WD;R.resolution_y=round(WD*HT/400);R.film_transparent=True;R.image_settings.file_format='OPEN_EXR';R.image_settings.color_mode='RGBA';S.view_settings.view_transform='Raw'
if FR:R.use_border=True;R.border_min_x=0;R.border_max_x=1;R.border_max_y=1;R.border_min_y=1-(HZ+(20 if K=='bat' else 64))/HT
R.filepath=f'{OUT}/{K}{FR}.exr';bpy.ops.render.render(write_still=True);im=bpy.data.images.load(R.filepath);q=np.empty(R.resolution_x*R.resolution_y*4,'f');im.pixels.foreach_get(q);np.save(f'{OUT}/{K}{FR}.npy',q.reshape(R.resolution_y,R.resolution_x,4)[::-1]);print('OK',K,FR)
