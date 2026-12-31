"""凡爾賽宮鏡子裡的倒影：從鏡子後面往回看，擋住的牆切掉"""
import sys,os;sys.path.insert(0,'src')   # 在工作資料夾執行：python src/refl.py，烘 m9 之前先跑一次
from kx import *
import m9
w=m9.build();S=w.S;bpy.context.view_layer.update();c=bpy.data.cameras.new('r');o=bpy.data.objects.new('r',c);S.collection.objects.link(o)
D=3.7;H,W=3.9,1.9;o.location=(12.25,7.4+D,1.75);o.rotation_euler=(math.radians(90),0,math.radians(180));c.clip_start=D+1.15
c.sensor_fit='VERTICAL';c.sensor_height=36;c.lens=36*D/H;c.shift_y=(H/2-1.75)/H
S.camera=o;S.render.resolution_x,S.render.resolution_y=499,1024;S.cycles.samples=160;S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=w.exp;S.render.image_settings.file_format='PNG';S.render.filepath=ROOT+'/assets/gen/refl_raw.png';bpy.ops.render.render(write_still=True)
Image.open(ROOT+'/assets/gen/refl_raw.png').convert('RGB').resize((512,512),Image.LANCZOS).save(ROOT+'/assets/gen/refl.png')
im=np.asarray(Image.open(ROOT+'/assets/gen/refl.png')).copy();h=int(512*.888);n=512-h;im[h:]=im[h-n:h][::-1];Image.fromarray(im).save(ROOT+'/assets/gen/refl.png')
