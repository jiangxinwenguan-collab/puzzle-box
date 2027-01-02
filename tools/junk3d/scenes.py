"""十段路的背景：一整條可以左右無限接起來的場景（正投影，寬度剛好一個週期）
   SP=32 python3 scenes.py living kitchen …   → /tmp/bl/b/<名字>.png；python3 pack.py 會轉成 scene/junk-bg-*.webp"""
import sys,os,json,urllib.request;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit,random
P=6.56;W_,H_=1600,620;O='/tmp/bl/b/';os.makedirs(O,exist_ok=True);UA={'User-Agent':'asset-fetch/1.0'}
def tx(a):
    d=f'/tmp/bl/tx/';os.makedirs(d,exist_ok=True);o={}
    if all(os.path.exists(f'{d}{a}-{m}.jpg') for m in('Diffuse','nor_gl','Rough')):return {m:f'{d}{a}-{m}.jpg' for m in('Diffuse','nor_gl','Rough')}
    f=json.loads(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/'+a,headers=UA)).read())
    for m in('Diffuse','nor_gl','Rough'):
        if m in f:open(f'{d}{a}-{m}.jpg','wb').write(urllib.request.urlopen(urllib.request.Request(f[m]['1k']['jpg']['url'],headers=UA)).read());o[m]=f'{d}{a}-{m}.jpg'
    return o
def tmat(a,tint=None,val=1,sat=1,nrm=1):
    o=tx(a);m=bpy.data.materials.new(a);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    def im(k,c):t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(o[k]);t.image.colorspace_settings.name=c;return t
    t=im('Diffuse','sRGB');h=n.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=val;h.inputs['Saturation'].default_value=sat;l.new(t.outputs[0],h.inputs['Color']);c=h.outputs[0]
    if tint:x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;l.new(c,x.inputs[6]);x.inputs[7].default_value=(*[v**2.2 for v in hexc(tint)],1);c=x.outputs[2]
    l.new(c,b.inputs['Base Color'])
    if 'Rough' in o:l.new(im('Rough','Non-Color').outputs[0],b.inputs['Roughness'])
    if 'nor_gl' in o:q=n.new('ShaderNodeNormalMap');q.inputs[0].default_value=nrm;l.new(im('nor_gl','Non-Color').outputs[0],q.inputs[1]);l.new(q.outputs[0],b.inputs['Normal'])
    return m
OBS=[]
def quad(pts,uv,m):
    me=bpy.data.meshes.new('q');me.from_pydata(pts,[],[(0,1,2,3)]);u=me.uv_layers.new()
    for i,c in enumerate(uv):u.data[i].uv=c
    o=bpy.data.objects.new('q',me);o.data.materials.append(m);kit.S.collection.objects.link(o);return o
def floor(m,n,y0=-2.2,y1=2.2,z=0):s=n/P;return quad([(-P,y0,z),(2*P,y0,z),(2*P,y1,z),(-P,y1,z)],[(-P*s,y0*s),(2*P*s,y0*s),(2*P*s,y1*s),(-P*s,y1*s)],m)
def wall(m,n,z0=0,z1=3.2,y=2.2):s=n/P;return quad([(-P,y,z0),(2*P,y,z0),(2*P,y,z1),(-P,y,z1)],[(-P*s,z0*s),(2*P*s,z0*s),(2*P*s,z1*s),(-P*s,z1*s)],m)
def put(k,x,y=1.8,rot=0,h=None,z=0,only=None,drop=None,rx=0,ry=0,fit='z'):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'/tmp/bl/m/{k}/a.gltf');ob=[o for o in bpy.data.objects if o not in b]
    for o in list(ob):
        if o.type=='MESH' and ((only and not any(o.name.startswith(s) for s in only)) or (drop and any(s in o.name for s in drop))):ob.remove(o);bpy.data.objects.remove(o)
    r=bpy.data.objects.new(k,None);kit.S.collection.objects.link(r)
    for o in ob:
        if o.parent is None:m=o.matrix_world.copy();o.parent=r;o.matrix_world=m
    r.rotation_euler=[math.radians(a) for a in(rx,ry,rot)];bpy.context.view_layer.update();lo,hi=box(ob)
    if h:s=h/((hi.z-lo.z) if fit=='z' else max(hi-lo));r.scale=(s,s,s);bpy.context.view_layer.update();lo,hi=box(ob)
    c=(lo+hi)/2;r.location=Vector((x-c.x,y-c.y,z-lo.z));bpy.context.view_layer.update();OBS.extend(o for o in ob if o.type=='MESH');return r
def add(o,m):
    o.data.materials.clear();o.data.materials.append(m);OBS.append(o);return o
def bx(x,y,z,w,d,h,m,bev=.01,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2),rotation=(0,0,math.radians(rot)));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return add(o,m)
def cyl(x,y,z,r,h,m,rx=0,ry=0,r2=None):
    bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,vertices=40,location=(x,y,z+h/2),rotation=(math.radians(rx),math.radians(ry),0));o=bpy.context.object
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return add(o,m)
def ball(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z));o=bpy.context.object;bpy.ops.object.shade_smooth();return add(o,m)
def curve(pts,r,m):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('NURBS');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1)
    s.use_endpoint_u=True;s.order_u=3;o=bpy.data.objects.new('c',c);kit.S.collection.objects.link(o);c.materials.append(m);OBS.append(o);return o
LI=[]
def lamp(x,y,z,e,c='#ffd9a0',r=.12):
    l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=[v**2.2 for v in hexc(c)];l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);o.location=(x,y,z);kit.S.collection.objects.link(o);LI.append(o)
def sun(env,e,c,rot=(46,0,-34),e2=.6,c2='#a0c0ff'):
    n=kit.S.world.node_tree.nodes['Background'];n.inputs[1].default_value=env;s=[o for o in bpy.data.objects if o.type=='LIGHT'];s[0].data.energy=e;s[0].data.color=[v**2.2 for v in hexc(c)];s[0].rotation_euler=[math.radians(a) for a in rot];s[1].data.energy=e2;s[1].data.color=[v**2.2 for v in hexc(c2)]
M=lambda c,ro=.6,me=0,em=0:mat(hexc(c),ro,me,em)
def living():
    sun(.7,3.1,'#ffe2b4',(52,0,-40));wall(tmat('decrepit_wallpaper',val=1.7,tint='#f4e8c8'),3);floor(tmat('wood_floor_worn',val=1.1),3)
    w=M('#e8dcc4',.5);bx(P/2,2.17,0,P,.05,.14,w,0);bx(P/2,2.17,1.0,P,.04,.05,w,0)
    put('Sofa_01',1.35,1.65,0);put('CoffeeTable_01',1.5,.95,4,h=.38);put('cardboard_box_01',2.72,1.6,14,h=.42);put('cardboard_box_01',2.78,1.62,-9,h=.34,z=.42);put('cardboard_box_01',3.1,1.2,32,h=.3)
    put('vintage_cabinet_01',4.15,1.85,0,h=1.25);put('mantel_clock_01',4.15,1.8,0,z=1.25);put('potted_plant_02',5.05,1.75,0,h=1.0);put('ClassicNightstand_01',5.85,1.85,0);put('book_encyclopedia_set_01',5.85,1.8,0,h=.22,z=.62)
    put('hanging_picture_frame_01',1.0,2.12,0,z=1.35,h=.5);put('hanging_picture_frame_02',1.75,2.12,0,z=1.45,h=.42);put('hanging_picture_frame_03',5.7,2.12,0,z=1.3,h=.6)
    for x,z,a,b in[(2.75,1.3,.5,.66),(4.9,1.75,.42,.3)]:bx(x,2.195,z,a,.012,b,M('#d9c9a6',.9),0)
def kitchen():
    sun(.62,2.3,'#ffe9c8',(50,0,30));wall(tmat('square_tiled_wall',val=1.15,tint='#dff0e6'),4);floor(tmat('terracotta_floor_tiles',val=1.15),4)
    top=tmat('worn_planks');put('painted_wooden_cabinet',.85,1.8,0,h=.95);put('painted_wooden_cabinet',2.0,1.8,0,h=.95);bx(1.42,1.78,.95,2.5,.62,.05,M('#c8b89a',.35));put('brass_pot_01',.6,1.75,20,h=.2,z=1.0);put('wine_bottles_01',1.25,1.85,0,h=.32,z=1.0);put('pot_enamel_01',1.95,1.72,0,h=.2,z=1.0);put('bananas',2.45,1.7,0,h=.16,z=1.0,only=['bananas_bunch'])
    put('electric_stove',3.1,1.78,0,h=.95);put('brass_pan_01',3.02,1.7,30,h=.42,fit='m',z=.95);put('painted_wooden_table',4.6,1.45,0,h=.74);put('painted_wooden_chair_01',5.45,1.35,-120,h=.88);put('tea_set_01',4.6,1.4,0,z=.74,h=.9,fit='m');put('carrot_cake',4.25,1.3,0,z=.74,h=.1)
    bx(1.3,2.05,1.55,1.9,.26,.035,M('#8a6a48',.5));put('ceramic_vase_01',.65,2.03,0,h=.26,z=1.585);put('can_rusted',1.1,2.03,0,h=.14,z=1.585);put('wooden_bowl_01',1.5,2.03,0,h=.11,z=1.585);put('brass_pot_02',1.98,2.03,0,h=.2,z=1.585)
    put('hanging_industrial_lamp',4.6,1.5,0,z=1.5,h=1.1);lamp(4.6,1.3,1.45,38);put('wooden_bucket_02',6.15,1.6,0,h=.34);put('wall_clock',3.9,2.13,0,z=1.5,h=.3)
def bath():
    sun(.55,1.8,'#dff4ff',(48,0,-30));wall(tmat('long_white_tiles',val=1.1,tint='#cfe9ee'),4);floor(tmat('blue_floor_tiles_01',val=1.1),4)
    w=M('#f4f2ea',.12);o=bx(1.5,1.55,.1,1.75,.8,.56,w,.12);bx(1.5,1.52,.66,1.9,.9,.06,w,.03);bx(1.5,1.52,.665,1.6,.62,.062,M('#9fdcea',.05),.02)
    for i in range(26):random.seed(i);ball(.75+random.random()*1.5,1.3+random.random()*.45,.74+random.random()*.08,.03+random.random()*.055,M('#ffffff',.08))
    put('rubber_duck_toy',1.75,1.45,-30,h=.17,z=.74);pi=M('#b8c0c8',.3,.5);curve([(3.0,2.12,0),(3.0,2.12,1.2),(3.0,2.12,1.4),(3.25,2.12,1.45),(3.5,2.12,1.45),(3.55,2.12,1.45),(3.55,2.12,2.6)],.035,pi);curve([(3.2,2.12,0),(3.2,2.12,2.6)],.022,M('#c88a5a',.35,.5));cyl(3.0,2.06,.7,.07,.03,M('#d8503a',.4),90);put('ornate_mirror_01',4.1,2.1,0,h=.85,z=1.05);bx(4.1,1.85,.72,.72,.5,.14,w,.06);cyl(4.1,1.95,0,.09,.74,w);cyl(4.1,2.0,.86,.02,.2,M('#c8ccd4',.2,.6))
    put('wooden_stool_01',5.15,1.5,20);put('bleach_bottle',5.1,1.5,0,h=.3,z=.46);put('wooden_bucket_01',5.75,1.45,0,h=.36);put('plunger',6.2,1.85,0,h=.5);put('plastic_container',2.85,1.35,10,h=.3)
    tw=M('#e88a7a',.95);bx(5.6,2.1,1.12,.5,.05,.62,tw,.02);cyl(5.6,2.08,1.72,.014,.8,M('#c8ccd4',.2,.6),0,90);put('caged_hanging_light',2.6,1.9,0,z=1.75,h=.6);lamp(2.6,1.6,1.7,22,'#fff2d8')
def roof():
    sun(.7,4.0,'#ffd8a8',(56,0,-52));kit.S.render.film_transparent=True;floor(tmat('concrete_floor_worn_001',val=1.25),3);wall(tmat('painted_brick',val=1.1),3,0,.72);bx(P/2,2.24,.72,P+.02,.2,.07,M('#b8b2a4',.8),0)
    st=M('#c9d2dc',.22,.55);cyl(1.2,2.75,.62,.52,1.1,st);cyl(1.2,2.75,1.72,.52,.14,st,r2=.14);[cyl(1.2+a,2.5,0,.03,.66,M('#8a8f96',.5,.5)) for a in(-.4,.4)]
    for i in range(3):cyl(1.2,2.75,.85+i*.3,.53,.035,st)
    put('exterior_aircon_unit',2.75,1.85,0,h=.72,only=['exterior_aircon_unit']);put('planter_box_01',4.0,1.75,0,h=.5);put('potted_plant_04',5.2,1.7,0,h=.62);put('watering_can_metal_01',4.75,1.3,20,h=.25);put('plastic_monobloc_chair_01',5.95,1.5,-25)
    for x in(3.35,6.1):cyl(x,2.0,0,.025,1.95,M('#8fa0a8',.4,.4))
    curve([(3.35,2.0,1.9),(4.7,2.0,1.78),(6.1,2.0,1.9)],.008,M('#e8e8e8'));
    for x,c,w_,h_ in[(3.75,'#f4f4f0',.5,.62),(4.35,'#5a9ac8',.42,.5),(4.85,'#f0c860',.34,.42),(5.4,'#e07a6a',.52,.6)]:bx(x,2.0,1.84-h_,w_,.025,h_,M(c,.95),.01,4)
    put('utility_box_01',.25,1.95,0,h=.7)
def alley():
    sun(.42,1.7,'#9fc0ff',(40,0,-50),.5);wall(tmat('worn_plaster_wall',val=.9,tint='#b8c8d8'),2);floor(tmat('worn_asphalt',val=.95),3)
    put('rollershutter_door',1.5,2.1,0,h=2.1);put('metal_trash_can',3.0,1.7,0,h=.68,only=['metal_trash_can_rust']);put('trashbag',3.5,1.55,0,h=.5);put('trashbag',3.15,1.2,120,h=.34);put('exterior_aircon_unit',4.15,2.0,0,h=.62,z=1.35,only=['exterior_aircon_unit_rusted']);put('power_box_01',5.05,2.1,0,z=.9,h=.7)
    put('rollershutter_window_01',5.85,2.12,0,z=1.05,h=.85);put('modular_industrial_pipes_01',2.62,2.1,0,h=1.9);put('plastic_crate_01',4.4,1.65,12,h=.3);put('plastic_crate_02',4.42,1.65,-6,h=.3,z=.3);put('korean_fire_extinguisher_01',5.4,1.9,0,h=.5);put('potted_plant_01',6.2,1.7,0,h=.5)
    put('industrial_wall_lamp',3.3,2.08,0,z=1.75,h=.32);lamp(3.3,1.55,1.75,46,'#ffb860');lamp(6.0,1.7,1.5,16,'#ffd080');lamp(.1,1.0,1.9,14,'#70a0ff')
def night():
    sun(.26,.8,'#90a8ff',(40,0,-50),.3);wall(tmat('red_bricks_02',val=.55,sat=.8),3);floor(tmat('asphalt_02',val=1.0),3);fr=M('#8a8f96',.4,.5)
    for x,a,b in[(1.3,'#e8503a','#f8f0e0'),(4.6,'#2f8f7a','#f8f0e0')]:
        for dx in(-1,1):cyl(x+dx,1.25,0,.022,1.72,fr);cyl(x+dx,1.95,0,.022,1.95,fr)
        for i in range(10):
            o=quad([(x-1.1+i*.22,1.05,1.62),(x-.88+i*.22,1.05,1.62),(x-.88+i*.22,2.0,1.95),(x-1.1+i*.22,2.0,1.95)],[(0,0),(1,0),(1,1),(0,1)],M(a if i%2 else b,.8));OBS.append(o);o=quad([(x-1.1+i*.22,1.05,1.48),(x-.88+i*.22,1.05,1.48),(x-.88+i*.22,1.05,1.62),(x-1.1+i*.22,1.05,1.62)],[(0,0),(1,0),(1,1),(0,1)],M(a if i%2 else b,.8));OBS.append(o)
        bx(x,1.5,.0,1.9,.6,.78,M('#b8402e' if x<2 else '#2a6a5e',.8),.02);bx(x,1.5,.74,1.96,.66,.05,M('#e8e4da',.3),.01);bx(x,1.195,.2,1.5,.01,.34,M('#f8e8b8',.8),0)
    put('brass_pot_01',.75,1.45,0,h=.26,z=.78);put('pot_enamel_01',1.25,1.45,0,h=.24,z=.78);put('food_pomegranate_01',1.75,1.35,0,h=.13,z=.78);put('food_pomegranate_01',1.92,1.45,50,h=.12,z=.78);put('bananas',4.0,1.45,0,h=.2,z=.78,only=['bananas_bunch']);put('croissant',4.45,1.4,0,h=.1,z=.78);put('wine_bottles_01',5.0,1.5,0,h=.32,z=.78)
    put('wooden_stool_02',2.75,1.2,0);put('plastic_crate_01',3.0,1.75,0,h=.32);put('plastic_crate_02',3.02,1.75,8,h=.32,z=.32);put('propane_tank',2.6,1.85,0,h=.62);put('plastic_monobloc_chair_01',6.0,1.4,-20);put('trashbag',6.35,1.9,0,h=.4)
    gl=M('#ffd890',.3,0,14)
    for i in range(16):x=(i+.5)*P/16;z=1.98-.1*abs(math.sin(i*math.pi/4));ball(x,1.02,z,.032,gl)
    curve([(x*P/16,1.02,2.02-.1*abs(math.sin(x*math.pi/4))) for x in range(17)],.006,M('#202020'))
    for x in(1.3,4.6):lamp(x,1.35,1.42,42,'#ffc878');lamp(x+1.7,.9,1.85,20,'#ffb060')
def site():
    sun(.62,3.4,'#fff0d0',(50,0,-36));kit.S.render.film_transparent=True;floor(tmat('sandy_gravel',val=1.05),3);
    corr=tmat('box_profile_metal_sheet',val=1.1,tint='#9fd0b0');wall(corr,4,0,1.25);bx(P/2,2.17,1.25,P+.02,.05,.06,M('#e8e4d8'),0)
    st=M('#d8a030',.45,.3)
    for x in(.6,2.3):
        for y in(2.5,3.1):cyl(x,y,0,.03,2.6,st)
    for z in(1.1,2.0):bx(1.45,2.8,z,1.9,.7,.05,tmat('weathered_planks'),.005);cyl(1.45,2.45,z+.42,.022,1.75,st,0,90)
    put('cement_bag',3.0,1.6,8,h=.16);put('cement_bag',3.02,1.6,-4,h=.16,z=.15);put('cement_bag',3.0,1.62,12,h=.16,z=.3);put('concrete_road_barrier',4.3,1.6,0,h=.55);put('WetFloorSign_01',5.25,1.45,15,h=.6);put('hand_truck',6.0,1.7,15,h=1.15);put('ladder_sectioned_01',3.55,2.05,0,h=1.9);put('tool_cart',.9,1.6,10,h=.8);put('wooden_bucket_01',1.75,1.5,0,h=.32);put('sledgehammer_01',2.1,1.95,0,h=.85)
def beach():
    sun(.75,4.0,'#ffe6c0',(54,0,-46));kit.S.render.film_transparent=True;floor(tmat('coast_sand_01',val=1.2),2,-2.2,2.9);se=M('#2f8fa8',.12);floor(se,1,2.9,9,.0);c=M('#a8a69c',.9);ct=tmat('brushed_concrete',val=1.15)
    def tet(x,y,z,s,a,b):
        for d in[(0,0,1),(.94,0,-.33),(-.47,.816,-.33),(-.47,-.816,-.33)]:
            v=Vector(d);v.rotate(Euler((a,b,a*1.7)));bpy.ops.mesh.primitive_cone_add(radius1=s*.36,radius2=s*.24,depth=s*.95,vertices=36,location=Vector((x,y,z))+v*s*.42);o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
            for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
            m=o.modifiers.new('b','BEVEL');m.width=s*.05;m.segments=3;m.limit_method='ANGLE';o.data.materials.clear();o.data.materials.append(ct);OBS.append(o)
    for a in[(.6,2.5,.34,.95,.2,.3),(1.55,2.7,.36,1.0,1.3,.5),(1.05,2.75,.95,.9,2.2,1.1),(3.9,2.7,.34,.95,.8,1.9),(4.75,2.5,.35,1.0,2.6,.4),(4.3,2.7,.95,.85,.4,2.5),(5.6,2.75,.33,.95,1.7,1.2)]:tet(*a)
    put('dead_tree_trunk',2.6,1.5,80,h=1.7,fit='m');put('lifebuoy',3.35,1.7,15,h=.55,rx=-12);put('wooden_crate_01',6.15,1.6,24,h=.38);put('lambis_shell',3.1,.9,0,h=.13);put('coast_rocks_05',.1,1.9,0,h=.3);put('can_rusted',4.9,1.2,0,h=.13,rx=80);put('lateral_sea_marker',2.9,4.6,0,h=2.0)
def antique():
    sun(.42,2.2,'#ffd8a0',(50,0,-36),.3);wall(tmat('dark_wooden_planks',val=1.5,tint='#e8b890'),3);floor(tmat('herringbone_parquet' if 0 else 'old_wooden_floor_02',val=1.0),3)
    put('chinese_cabinet',.95,1.85,0,h=1.55);put('antique_ceramic_vase_01',1.95,1.75,0,h=.5,z=.0);put('chinese_console_table',3.0,1.8,0,h=.8);put('horse_statue_01',2.75,1.75,0,h=.34,z=.8);put('brass_vase_01',3.35,1.75,0,h=.36,z=.8);put('vintage_grandfather_clock_01',4.25,1.9,0,h=1.9);put('marble_bust_01',5.0,1.75,0,h=.52,z=.62);bx(5.0,1.75,0,.36,.36,.62,M('#6a4632',.4),.02)
    put('chinese_screen_panels',5.95,1.9,0,h=1.6);put('fancy_picture_frame_01',2.75,2.13,0,z=1.35,h=.6);put('fancy_picture_frame_01',3.5,2.13,0,z=1.45,h=.42);put('Chandelier_01',3.6,1.3,0,z=1.72,h=.75);lamp(3.6,1.1,1.75,55,'#ffcf88');lamp(.9,1.1,1.8,16,'#ffc070')
    bx(3.3,.75,0,4.2,1.2,.012,M('#7a2a2e',.95),0);bx(3.3,.75,.002,3.95,.98,.013,M('#b8924a',.95),0);bx(3.3,.75,.004,3.8,.84,.014,M('#8a3034',.95),0)
def yard():
    sun(.5,3.2,'#ffc890',(58,0,-56));kit.S.render.film_transparent=True;floor(tmat('dirt_floor',val=1.15),3);wall(tmat('rusty_corrugated_iron',val=1.15),3,0,1.45)
    for i in range(4):put('old_tyre',.7,1.65,i*25,h=.2,z=i*.2,rx=90)
    for i in range(2):put('old_tyre',1.35,1.75,i*40,h=.2,z=i*.2,rx=90)
    put('Television_01',2.15,1.75,8,h=.45);put('television_02',2.2,1.75,-7,h=.44,z=.45);put('vintage_microwave',2.75,1.5,12,h=.3);put('barrel_03',3.35,1.8,0,h=.88);put('barrel_stove',3.95,1.75,30,h=.88);put('rusted_wheel_rim_01',4.4,1.35,0,h=.42);put('steel_frame_shelves_01',5.2,1.85,0,h=1.5);put('metal_jerrycan',4.95,1.8,10,h=.4,z=.1);put('cardboard_box_01',5.5,1.7,10,h=.3,z=.08)
    put('korean_public_payphone_01',6.2,1.95,0,h=1.3);bx(3.3,2.12,1.0,1.5,.04,.5,M('#f0e4c4',.8),.01);put('boombox',1.35,1.7,12,h=.24,z=.4);put('metal_toolbox',3.3,1.25,-15,h=.26)
    put('street_lamp_01',4.55,2.35,0,h=2.6)
D_=dict(living=living,kitchen=kitchen,bath=bath,roof=roof,alley=alley,night=night,site=site,beach=beach,antique=antique,yard=yard)
for k in sys.argv[1:]:
    q=float(os.environ.get('Q','1'));OBS.clear();LI.clear();reset(int(W_*q),int(H_*q),int(os.environ.get('SP','32')),hdr='studio_small_09');D_[k]()
    bpy.context.view_layer.update()
    for o in list(OBS):
        for s in(-1,1):
            c=bpy.data.objects.new(o.name,o.data);kit.S.collection.objects.link(c);c.matrix_world=Matrix.Translation((s*P,0,0))@o.matrix_world
            for m in o.modifiers:
                n=c.modifiers.new(m.name,m.type);n.width=m.width;n.segments=m.segments
    for o in LI:
        for s in(-1,1):c=bpy.data.objects.new('l',o.data);kit.S.collection.objects.link(c);c.location=o.location+Vector((s*P,0,0))
    cam(P,12,(P/2,0,.92/math.cos(math.radians(12))));kit.S.cycles.sample_clamp_indirect=4;render(O+k+'.png');print('DONE',k)
