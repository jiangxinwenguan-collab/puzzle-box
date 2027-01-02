import bpy,math,os,sys
from mathutils import Vector,Matrix,Euler
S=None
def reset(w=256,h=256,smp=24,hdr='studio_small_09',hs=.75):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=smp;S.cycles.use_denoising=True
    S.render.film_transparent=True;S.render.resolution_x=w;S.render.resolution_y=h;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
    S.view_settings.view_transform='Standard';S.view_settings.look='None'
    S.cycles.max_bounces=5;S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('TH','4'))
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;n=W.node_tree.nodes;e=n.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(f'/tmp/bl/hd/{hdr}.hdr');W.node_tree.links.new(e.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=hs
    for (rot,e,c,a) in [((math.radians(48),0,math.radians(-38)),3.2,(1,.95,.86),.25),((math.radians(70),0,math.radians(140)),2.2,(.75,.85,1),.3)]:
        l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=a;o=bpy.data.objects.new('s',l);o.rotation_euler=rot;S.collection.objects.link(o)
    return S
def cam(scale=1.2,pitch=12,at=(0,0,.5),yaw=0):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=scale;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);p=math.radians(pitch);y=math.radians(yaw)
    d=Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)));o.location=Vector(at)+d*10;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();S.camera=o;c.clip_end=100;return o
def load(k,h=1.0,fit='z',rot=(0,0,0),loc=(0,0,0),anchor='base',only=None,drop=None):
    """放進一個素材：轉好再縮放；fit=z 高度、m 最長邊"""
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'/tmp/bl/m/{k}/a.gltf');ob=[o for o in bpy.data.objects if o not in b]
    if only or drop:
        for o in list(ob):
            if o.type=='MESH' and ((only and not any(o.name==s or (s[-1]=='*' and o.name.startswith(s[:-1])) for s in only)) or (drop and any(s in o.name for s in drop))):ob.remove(o);bpy.data.objects.remove(o)
    r=bpy.data.objects.new(k,None);S.collection.objects.link(r)
    for o in ob:
        if o.parent is None:m=o.matrix_world.copy();o.parent=r;o.matrix_world=m
    r.rotation_euler=[math.radians(a) for a in rot];bpy.context.view_layer.update()
    lo,hi=box(ob);s=h/((hi.z-lo.z) if fit=='z' else max(hi-lo));c=(lo+hi)/2;a=Vector((c.x,c.y,lo.z if anchor=='base' else c.z))
    r.scale=(s,s,s);r.location=Vector(loc)-a*s;bpy.context.view_layer.update();r['obs']=[o.name for o in ob];return r
def box(ob):
    P=[o.matrix_world@Vector(v) for o in ob if o.type=='MESH' for v in o.bound_box];return Vector([min(p[i] for p in P) for i in range(3)]),Vector([max(p[i] for p in P) for i in range(3)])
def mesh(r):return [bpy.data.objects[n] for n in r['obs'] if bpy.data.objects[n].type=='MESH']
def mat(c,ro=.5,me=0,em=0,tr=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c],1);b.inputs['Roughness'].default_value=ro;b.inputs['Metallic'].default_value=me
    if em:b.inputs['Emission Color'].default_value=b.inputs['Base Color'].default_value;b.inputs['Emission Strength'].default_value=em
    if tr:b.inputs['Transmission Weight'].default_value=tr
    return m
def hexc(s):return tuple(int(s[i:i+2],16)/255 for i in(1,3,5))
def render(p):S.render.filepath=p;bpy.ops.render.render(write_still=True)
