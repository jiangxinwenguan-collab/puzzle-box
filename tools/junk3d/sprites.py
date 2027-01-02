"""破銅爛鐵小隊：角色身體、怪物、頭目、裝備的去背圖（素材全是 Poly Haven，CC0）
   用法：SH=0/4 TH=1 python3 sprites.py        （四份同時跑；已經算過的跳過）
         python3 pack.py                       （併成 scene/junk-*.webp 和座標表）"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
O='/tmp/bl/s/';os.makedirs(O,exist_ok=True)
R,L=28,-28
# 組, 名字, 素材, 轉角(x,y,z), 取景, 其他
T=[
# 主角：正面朝右前方
('h','bin','metal_trash_can',(0,0,0),1.12,dict(only=['metal_trash_can','metal_trash_can_handle_left','metal_trash_can_handle_right'])),
('h','micro','vintage_microwave',(0,0,R),1.12,{}),
('h','medi','medical_box',(-90,0,R+180),1.12,{}),
('h','boom','boombox',(0,0,R),1.12,{}),
('h','kett','vintage_electric_kettle',(0,0,R+180),1.12,{}),
('h','alarm','alarm_clock_01',(0,0,R),1.12,{}),
('h','tele','Television_01',(0,0,R),1.12,{}),
('h','tool','metal_toolbox',(0,0,R),1.15,{}),
# 怪物：正面朝左前方
('e','box','cardboard_box_01',(0,0,L),1.12,{}),('e','bulb','lightbulb_01',(180,0,0),1.1,{}),('e','tape','cassette_player',(0,0,L),1.1,{}),
('e','can','can_rusted',(0,0,L),1.12,{}),('e','pome','food_pomegranate_01',(0,0,0),1.1,{}),('e','trap','mousetrap',(62,0,L),1.15,{}),('e','rat','street_rat',(0,0,L-60),1.1,{}),
('e','duck','rubber_duck_toy',(0,0,L-20),1.12,{}),('e','blea','bleach_bottle',(0,0,L),1.1,{}),('e','therm','plastic_thermos',(0,0,L),1.1,{}),
('e','plant','potted_plant_01',(0,0,0),1.1,{}),('e','gnome','garden_gnome',(0,0,L),1.1,{}),('e','wcan','watering_can_metal_01',(0,0,L),1.12,{}),
('e','bag','trashbag',(0,0,0),1.12,{}),('e','cam','security_camera_01',(0,0,L-20),1.12,{}),('e','hydr','fire_hydrant',(0,0,L),1.1,dict(only=['fire_hydrant','fire_hydrant_cap_01','fire_hydrant_cap_02','fire_hydrant_cap_03','fire_hydrant_chain'])),
('e','chair','plastic_monobloc_chair_01',(0,0,L),1.12,{}),('e','gas','propane_tank',(0,0,L),1.1,{}),('e','mega','Megaphone_01',(0,0,-25),1.12,{}),
('e','sign','WetFloorSign_01',(0,0,L),1.1,{}),('e','cem','cement_bag',(0,0,L),1.12,{}),('e','barr','concrete_road_barrier',(0,0,L),1.12,{}),
('e','shell','lambis_shell',(0,0,L),1.12,{}),('e','buoy','lifebuoy',(0,0,L),1.12,{}),('e','obuoy','ocean_buoy',(0,0,0),1.1,{}),
('e','bust','marble_bust_01',(0,0,L),1.1,{}),('e','vase','antique_ceramic_vase_01',(0,0,0),1.1,{}),('e','mirr','ornate_mirror_01',(0,0,L),1.1,{}),
('e','tyre','old_tyre',(0,0,L),1.12,{}),('e','jerry','metal_jerrycan',(0,0,L),1.12,{}),('e','tv2','television_02',(0,0,L),1.12,{}),
# 頭目
('b','clock','vintage_grandfather_clock_01',(0,0,L),1.08,{}),('b','stove','electric_stove',(0,0,L),1.1,{}),('b','dking','rubber_duck_toy',(0,0,L-20),1.12,{}),('b','aircon','exterior_aircon_unit',(0,0,L),1.12,dict(only=['exterior_aircon_unit'])),
('b','cat','concrete_cat_statue',(0,0,L),1.1,{}),('b','gene','portable_generator',(0,0,L),1.12,{}),('b','press','old_drill_press',(0,0,L),1.1,{}),('b','chest','treasure_chest',(0,0,L),1.12,{}),('b','bull','bull_head',(0,0,L),1.1,{}),('b','furn','barrel_stove',(0,0,L),1.1,{}),
# 武器：直立、握把朝下
('w','spoon','wooden_spoon',(180,0,0),1.06,dict(up=1)),('w','pan','brass_pan_01',(-90,0,0),1.06,dict(up=1)),('w','wrench','pipe_wrench',(0,0,0),1.06,dict(up=1)),('w','crow','crowbar_01',(0,0,90),1.06,dict(up=1)),
('w','hammer','cross_pein_hammer',(0,0,0),1.06,dict(up=1)),('w','plung','plunger',(180,0,0),1.06,dict(up=1)),('w','broom','wooden_broom',(180,0,0),1.06,dict(up=1)),('w','saw','rusted_hacksaw',(0,90,0),1.06,dict(up=1)),
('w','bat','baseball_bat',(0,0,0),1.06,dict(up=1)),('w','sledge','sledgehammer_01',(0,0,0),1.06,dict(up=1)),('w','axe','wooden_axe',(0,0,0),1.06,dict(up=1)),('w','drill','Drill_01',(0,0,180),1.1,{}),
('w','screw','screwdriver',(0,0,0),1.06,dict(up=1)),('w','torch','brass_blowtorch',(0,0,0),1.1,{}),('w','horn','Megaphone_01',(0,0,155),1.1,{}),('w','comb','combination_wrench',(0,90,0),1.06,dict(up=1)),
('w','katana','antique_katana_01',(0,0,0),1.06,dict(up=1)),('w','mace','ornate_medieval_mace',(0,0,0),1.06,dict(up=1)),
# 頭上
('i','hat','fishermans_hat',(0,0,0),1.1,{}),('i','pot','brass_pot_01',(180,0,0),1.1,dict(drop=['lid'])),('i','buck','wooden_bucket_01',(180,0,0),1.1,dict(drop=['handle'])),('i','bask','wicker_basket_01',(180,0,0),1.1,{}),
('i','gmask','old_gas_mask',(0,0,0),1.1,{}),('i','spec','round_spectacles',(0,0,R),1.1,{}),('i','epot','pot_enamel_01',(0,0,0),1.1,{}),('i','lamp','modern_ceiling_lamp_01',(0,0,0),1.1,{}),
# 身上
('i','life','life_jacket',(0,0,R),1.1,{}),('i','card','cardboard_box_01',(0,0,R),1.1,{}),('i','tyreb','old_tyre',(0,0,R),1.1,{}),('i','ring','lifebuoy',(0,0,R),1.1,{}),('i','shld','kite_shield',(0,0,R),1.1,{}),('i','case','vintage_suitcase',(0,0,R),1.1,dict(only=['vintage_suitcase_02*'])),('i','pill','throw_pillows_01',(0,0,R),1.1,{}),('i','books','book_encyclopedia_set_01',(0,0,R),1.1,{}),
# 手上
('i','glov','garden_gloves_01',(70,0,0),1.1,{}),('i','pli','pliers',(0,0,0),1.1,{}),('i','dust','dustpan',(50,0,R),1.1,{}),('i','tapeM','measuring_tape_01',(0,0,R),1.1,{}),('i','bolt','bolt_cutters_01',(0,0,0),1.1,dict(up=1)),
# 腳上
('i','boot','rubber_boots',(0,0,90),1.1,dict(only=['rubber_boots_l'])),('i','stilt','long_life_food',(0,0,R),1.1,dict(only=['long_life_food_beans'])),('i','croi','croissant',(0,0,12),1.1,{}),('i','tyref','old_tyre',(0,0,10),1.1,{}),('i','stool','wooden_stool_01',(0,0,R),1.1,{}),
# 小東西
('i','watch','pocket_watch',(0,0,R),1.1,{}),('i','magn','magnifying_glass_01',(0,0,0),1.1,{}),('i','ligh','vintage_lighter',(0,0,R),1.1,{}),('i','circ','circuit_board',(60,0,R),1.1,{}),('i','pomeT','food_pomegranate_01',(0,0,90),1.1,{}),('i','bana','bananas',(0,0,0),1.1,dict(only=['bananas_bunch'])),
('i','tea','tea_set_01',(0,0,90),1.1,dict(only=['tea_set_01_teapot_01','tea_set_01_teapot_01_lid'])),('i','shellT','lambis_shell',(20,0,R),1.1,{}),('i','bulbT','lightbulb_01',(0,0,0),1.1,{}),('i','comp','seadogs_compass',(50,0,0),1.1,{}),('i','cake','carrot_cake',(0,0,0),1.1,{}),('i','duckT','rubber_duck_toy',(0,0,70),1.1,{}),
]
Z={'h':300,'e':220,'b':380,'w':220,'i':140}
if __name__=='__main__':
    a,b=map(int,os.environ.get('SH','0/1').split('/'));want=sys.argv[1:]
    for n,(g,k,src,rot,sc,o) in enumerate(t for t in T if not want or t[1] in want):
        if n%b!=a:continue
        f=f'{O}{g}-{k}.png'
        if os.path.exists(f) and not want:continue
        z=int(Z[g]*1.9);z0=z
        reset(z,z,int(os.environ.get('SP','40')),hs=1.05);cam(1.42,12 if g!='i' else 16,(0,0,0))
        o=dict(o)
        r=load(src,1,'m',rot,anchor='c',only=o.get('only'),drop=o.get('drop'))
        if o.pop('up',0):
            lo,hi=box(mesh(r));d=hi-lo
            # 最長的方向轉成直立
            if d.x>d.z and d.x>d.y:r.rotation_euler.rotate(Euler((0,math.radians(-90),0)))
            elif d.y>d.z:r.rotation_euler.rotate(Euler((math.radians(90),0,0)))
            bpy.context.view_layer.update();lo,hi=box(mesh(r));r.location-=(lo+hi)/2;bpy.context.view_layer.update()
            # 扁的那面轉開，讓寬的面朝鏡頭
            lo,hi=box(mesh(r));d=hi-lo
            if d.y>d.x*1.3:r.rotation_euler.rotate(Euler((0,0,math.radians(90))));bpy.context.view_layer.update();lo,hi=box(mesh(r));r.location-=(lo+hi)/2
        lo,hi=box(mesh(r));r.location-=(lo+hi)/2
        render(f)
