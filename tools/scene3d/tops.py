"""桌面、地面類底圖（正上方看）：python tops.py [名字…]
一單位＝遊戲裡 100 點，畫面 x -2～2、y -4.5～4.5；上下兩端各約 1.4 單位一定看得到，中間會被盤面蓋住"""
from kit import *
W,S,N_='day','soft','night'
def lights(k,win=True):
    if k=='day': amb((.62,.72,1),.75); sun(col=(1,.9,.74),st=5.6); win and window(.1,.2,w=3.6,h=8.6,nx=2,ny=4,bar=.16)
    elif k=='tree': amb((.6,.75,1),.9); sun(col=(1,.93,.78),st=4.6,soft=2); leaves(-.6,2.6,46,1.3,4.2,.42,3); leaves(1.2,-3.0,46,1.2,4.2,.42,5)
    elif k=='eve': amb((.5,.45,.75),.55); sun(d=(-.72,.5,.48),col=(1,.62,.32),st=5); win and window(.3,0,w=3.4,h=8.4,nx=3,ny=5,bar=.12,d=(-.72,.5,.48))
    elif k=='soft': amb((.85,.9,1),.75); area((-4,5,7),(0,0,0),(1,.95,.88),650,4,4)
    elif k=='night': amb((.25,.34,.75),.30); sun(col=(.55,.66,1),st=.9,soft=6); spot((-1.5,5.2,3.2),(-.7,3.2,0),(1,.68,.34),260,.3,95); spot((1.8,-5.3,3.2),(.8,-3.3,0),(1,.64,.3),220,.3,95)
    elif k=='lab': amb((.55,.75,1),.55); area((-3,4,6),(0,0,0),(.8,.92,1),520,1.2,6); area((4,-3,4),(0,-2,0),(.4,.7,1),120,1,4)
    elif k=='sunny': amb((.6,.75,1),.85); sun(col=(1,.94,.82),st=4.8,soft=1.5)
    elif k=='moon': amb((.3,.42,.9),.38); sun(col=(.6,.72,1),st=1.7,soft=2)
    elif k=='fire': amb((.35,.3,.6),.22); sun(col=(.5,.5,.9),st=.5); spot((-2.4,5.0,2.6),(-.8,3.4,0),(1,.5,.16),420,.25,110); spot((2.4,-5.0,2.6),(.8,-3.4,0),(1,.5,.16),420,.25,110)
def T(g,sc,rot,lt,items=(),gr={},size=(7,12),disp=0,sub=0,ds=1):
    lights(lt); plane(*size,mat(g,sc,rot,**gr),sub=sub,disp=disp,ds=ds)
    for i in items: obj(i[0],(*i[1],i[4] if len(i)>4 else 0),i[2],i[3] if isinstance(i[3],tuple) else (0,0,i[3]))
    camtop()
D={}
def lawn(n=150,a='grass_medium_01',s=1.0,seed=1,tint=(.62,1.0,.42)):
    plane(7,12,mat('leafy_grass',2.2,tint=tint,gain=1.0)); q=random.Random(seed)
    for i in range(n): obj(a,(q.uniform(-2.6,2.6),q.uniform(-5,5),-.03),s*q.uniform(.7,1.2),(0,0,q.uniform(0,360)))
def d(f): D[f.__name__]=f; return f
@d
def bench():   # 方塊填滿：木工桌
    T('wood_floor_worn',3.4,90,'day',[('hand_plane_no4',(-1.05,3.75),1.5,25),('wooden_hammer_01',(1.25,3.85),1.5,(0,90,-40)),('handsaw_wood',(.9,-4.0),2.3,(90,0,12)),('measuring_tape_01',(-1.35,-3.85),.75,40)])
@d
def tea():     # 數字合併：木桌、茶具
    T('weathered_brown_planks',3.2,0,'tree',[('tea_set_01',(-.5,3.75),2.3,20),('potted_plant_04',(1.45,-3.9),1.3,0),('wooden_bowl_01',(-1.3,-3.95),1.2,0)])
@d
def library(): # 數獨：書桌
    T('dark_wood',3.2,90,'day',[('book_encyclopedia_set_01',(-1.2,4.05),1.5,(0,90,60)),('mantel_clock_01',(1.3,4.1),1.0,(-90,0,10)),('round_spectacles',(1.15,-3.9),.95,15),('antique_ceramic_vase_01',(-1.55,-4.05),.9,0)],dict(gain=1.5))
@d
def felt():    # 滑動拼圖、三消：綠絨桌
    T('velour_velvet',2.2,0,'soft',[('vintage_pocket_watch',(-1.25,3.9),.95,30),('brass_candleholders',(1.4,4.0),1.2,0),('book_encyclopedia_set_01',(1.2,-4.05),1.4,(0,90,80)),('magnifying_glass_01',(-1.1,-3.9),1.4,(0,0,40))],dict(tint=(.05,.42,.24),gain=2.4,sat=0))
@d
def garden():
    lights('sunny'); lawn()
    for i in [('trowel_01',(-1.2,3.8),1.2,35),('garden_gloves_01',(1.1,3.9),1.2,-20),('planter_pot_clay',(1.5,-3.9),1.1,0),('periwinkle_plant',(-1.3,-3.9),1.5,0),('garden_sprinkler_01',(.1,-4.1),.7,0)]: obj(i[0],(*i[1],.05),i[2],i[3] if isinstance(i[3],tuple) else (0,0,i[3]))
    camtop()
@d
def marble():  # 六角疊色：大理石廚房
    T('marble_01',3.4,20,'tree',[('carved_wooden_plate',(-1.25,3.95),1.4,0),('croissant',(-1.25,3.95),.95,20,.12),('lemon',(1.15,4.1),.5,0),('lemon',(1.55,3.7),.5,70),('pot_enamel_01',(1.35,-4.0),1.3,20),('wooden_spoon',(-1.0,-3.95),1.7,70)],dict(gain=1.15,rough=.18))
@d
def boiler():  # 接水管：機房鐵板
    T('rusty_metal_02',3,0,'lab',[('pipe_wrench',(-.9,3.8),2.0,(0,0,20)),('combination_wrench',(1.3,3.9),1.3,-50),('adjustable_wrench',(1.0,-3.9),1.6,30),('small_oil_can_01',(-1.4,-3.9),1.0,0)],dict(gain=.9))
@d
def sewing():  # 數字連線：編織桌
    T('knitted_fleece',1.6,0,'day',[('wicker_basket_02',(-1.25,4.0),1.6,0),('round_spectacles',(1.2,3.9),.9,-10),('wicker_basket_01',(1.3,-4.05),1.6,20)],dict(tint=(.32,.45,.85),gain=1.5))
    for i,(x,y,r,c) in enumerate([(-1.45,4.0,.36,(.8,.12,.16)),(-1.0,4.15,.3,(.95,.7,.12)),(1.1,-4.0,.34,(.1,.55,.4)),(1.55,-4.15,.3,(.9,.35,.5)),(-1.3,-3.95,.42,(.95,.85,.7))]):
        m=mat(None,tint=c,rough=.9); R_=random.Random(i)
        for k in range(26): torus((x,y,.5 if i<4 else r),r*.93,r*.085,m,(R_.uniform(0,180),R_.uniform(0,180),0))
@d
def ship():    # 解開繩結：甲板
    T('weathered_planks',3.2,0,'sunny',[('seadogs_compass',(-1.3,3.9),1.1,30),('lifebuoy',(1.35,4.05),1.6,(90,0,0)),('wooden_bucket_02',(-1.45,-4.0),1.1,0),('brass_diya_lantern',(1.5,-4.0),.9,0)],dict(gain=1.2))
    m=mat('hessian_230',.5,tint=(1,.85,.6),gain=1.3)
    for r in (.2,.33,.46,.59): torus((.45,-4.0,.07+(.59-r)*.1),r,.065,m)
@d
def observ():  # 熄燈星陣、晝夜棋盤：觀星台夜桌
    T('black_walnut_veneer_02',3.2,90,'night',[('vintage_binocular',(-1.1,3.85),1.3,30),('seadogs_compass',(1.3,3.95),1.1,0),('book_encyclopedia_set_01',(1.25,-4.05),1.4,(0,90,30)),('wooden_candlestick',(-1.3,-3.95),.8,0)],dict(gain=1.7))
@d
def velvet():  # 星冠佈陣：絨布
    T('quatrefoil_jacquard_fabric',1.5,0,'soft',[('brass_goblets',(-1.25,4.0),1.3,0),('ornate_medieval_dagger',(1.0,3.95),1.7,(90,0,60)),('brass_vase_03',(1.45,-4.05),1.1,0),('carved_wooden_elephant',(-1.3,-3.95),1.0,40)],dict(tint=(.62,.05,.09),gain=1.7))
@d
def atelier(): # 七巧星座：手作桌
    T('white_oak_veneer',3.2,90,'tree',[('stationery_supplies',(-.7,3.9),2.1,0),('binder_notebook',(1.3,-4.0),1.5,20),('food_apple_01',(-1.4,-3.9),.7,0)])
@d
def alchemy(): # 魔藥合成鍋：石桌
    T('castle_brick_02_red',3,0,'fire',[('chemistry_set',(-.9,4.05),1.8,0),('brass_pot_01',(1.35,4.0),1.2,0),('wooden_bowl_02',(-1.3,-4.0),1.2,0),('food_ginger_01',(1.3,-4.0),1.0,30)],dict(gain=1.3))
@d
def leavesfall(): # 調色漸層：秋天石階
    T('forest_leaves_03',2.6,0,'tree',[('wooden_bucket_01',(1.4,4.0),1.1,0),('food_pears_asian_01',(-1.3,3.95),.9,0),('food_pomegranate_01',(-1.35,-3.9),.8,20)],dict(gain=1.25))
@d
def camp():    # 星夜營地
    T('forest_ground_04',2.8,0,'fire',[('fern_02',(-1.5,4.0),2.0,0),('hatchet',(1.1,3.85),1.5,(0,90,40)),('stone_fire_pit',(.1,-3.95),1.9,0),('tree_stump_01',(-1.6,-4.0),1.0,0),('fern_02',(1.75,-4.1),1.7,80)],dict(gain=1.3))
    pt((.1,-3.95,.5),(1,.45,.12),60,.15); ball((.1,-3.95,.2),.28,glow((1,.35,.05),9),(1,1,.4))
@d
def lantern(): # 提燈照夜：石板夜街
    T('cobblestone_floor_08',2.6,0,'night',[('wooden_lantern_01',(-1.35,3.9),.9,0),('wooden_lantern_01',(1.35,-3.9),.9,0),('dry_branches_medium_01',(1.2,3.9),1.6,30)],dict(gain=1.2))
@d
def farm():
    lights('sunny'); lawn(120,'grass_medium_02',1.1,3,(.75,1,.42))
    for i in [('wooden_broom',(-1.0,3.9),2.0,(90,0,60)),('wicker_basket_01',(1.35,3.95),1.3,0),('watering_can_metal_01',(-1.25,-3.9),1.5,20),('sweet_potato',(1.1,-3.8),.7,0),('sweet_potato',(1.5,-4.1),.6,60)]: obj(i[0],(*i[1],.05),i[2],i[3] if isinstance(i[3],tuple) else (0,0,i[3]))
    camtop()
@d
def egypt():   # 數和密室：沙岩
    T('large_sandstone_blocks_01',3.2,0,'fire',[('antique_ceramic_vase_01',(-1.4,3.95),1.0,0),('brass_diya_lantern',(1.35,3.95),.8,0),('brass_pot_02',(1.35,-4.0),1.0,0),('sand_rocks_small_01',(-1.2,-4.0),1.5,0)],dict(gain=1.5))
@d
def oaktable(): # 骨牌尋跡
    T('brown_planks_07',3.2,90,'eve',[('brass_goblets',(-1.3,4.0),1.2,0),('cigarette_case',(1.2,3.95),.9,20),('croissant',(1.25,-4.0),1.1,20),('jug_01',(-1.45,-4.0),1.1,0)],dict(gain=1.35))
@d
def vault():   # 密碼寶箱：寶庫石牆地
    T('medieval_blocks_05',3,0,'fire',[('treasure_chest',(-1.2,4.05),1.5,20),('ornate_medieval_mace',(1.1,3.9),1.7,(90,0,40)),('brass_goblets',(1.3,-4.0),1.1,0)],dict(gain=1.3))
    g=mat(None,tint=(1,.68,.2),metal=1,rough=.25); q=random.Random(4)
    for i in range(90):
        x,y=(-.1+q.gauss(0,.42),4.0+q.gauss(0,.2)) if i<45 else (-1.2+q.gauss(0,.42),-4.05+q.gauss(0,.22)); cyl((x,y,.02+q.random()*.12),.1,.022,g,(q.uniform(-25,25),q.uniform(-25,25),0),.006,24)
@d
def snow():    # 冰原滑行
    T('snow_02',3,0,'sunny',[('fir_sapling_medium',(-1.55,4.0),2.3,0),('fir_sapling',(-.75,4.4),1.5,50),('namaqualand_boulder_03',(1.4,4.0),1.3,0),('fir_sapling_medium',(1.6,-4.1),2.2,90),('rock_07',(-1.35,-4.05),1.1,0)],dict(gain=1.15),disp=.14,sub=90,ds=1.4)
@d
def candy():   # 噗噗果凍：甜點桌
    T('gingham_check',1.5,0,'tree',[('strawberry_chocolate_cake',(-1.25,4.0),1.4,0),('carrot_cake',(1.35,4.0),1.3,0)],dict(tint=(1,.6,.72),gain=1.5))
@d
def parquet(): # 染色魔毯：人字木地板
    T('herringbone_parquet',2.8,0,'day',[('throw_pillows_01',(-1.1,4.1),1.7,0),('potted_plant_01',(1.5,-4.05),1.5,0)],dict(gain=1.2))
@d
def teahouse(): # 雙雙對對、暗棋：茶館木桌
    T('rosewood_veneer1',3.2,90,'eve',[('tea_set_01',(-.6,3.85),2.0,0),('wooden_bowl_01',(1.45,4.0),.9,0),('food_lychee_01',(1.35,-4.0),.8,0),('chinese_stool',(-1.7,-4.3),1.2,0)],dict(gain=1.5))
@d
def tinker():  # 轉盤、蒸氣、滾珠：工作檯
    T('metal_plate_02',3,0,'lab',[('screwdrivers_02',(-.9,3.9),1.7,20),('pliers',(1.2,3.85),1.3,-30),('vintage_hand_drill',(.9,-3.95),1.8,20),('tongue_groove_pliers',(-1.1,-3.9),1.5,60)],dict(gain=1.1))
@d
def jig():     # 星光拼圖：客廳木桌
    T('brown_planks_05',3.2,0,'day',[('tea_set_01',(-.9,4.0),1.7,40),('potted_plant_02',(1.45,4.05),1.3,0),('stationery_supplies',(.2,-4.0),2.0,0)],dict(gain=1.2))
@d
def rockcave(): # 爆彈迷窟：岩洞
    T('rock_wall_10',3,0,'fire',[('namaqualand_boulder_05',(-1.5,4.1),1.5,0),('wooden_crate_02',(1.4,4.1),1.0,20),('picke_dirty_01',(.9,-3.9),1.9,(0,90,30)),('rock_09',(-1.4,-4.1),1.4,40)],dict(gain=1.1),disp=.2,sub=80,ds=1.2)
@d
def steel():   # 鋼鐵衛城、彈珠砲台
    T('metal_plate',2.8,0,'lab',[('industrial_storage_cart',(-1.3,4.1),1.3,0),('metal_toolbox',(1.3,4.1),1.3,10),('ammo_box',(-1.4,-4.0),1.0,20),('old_military_crate',(1.3,-4.1),1.3,-10)],dict(gain=.8))
@d
def kitchen(): # 旋風小廚房
    T('terracotta_floor_tiles',2.8,0,'day',[('wooden_cutting_board',(-.9,-3.9),1.7,20),('yellow_onion',(-.8,-3.85),.45,0,.08),('fish_knife',(.3,-3.95),1.2,70),('food_lime_01',(1.1,-3.8),.45,0),('food_avocado_01',(1.45,-4.1),.55,40)],dict(gain=1.2))
@d
def asphalt(): # 停車場脫困
    T('asphalt_02',3,0,'tree',[],dict(gain=1.3)); g=mat('leafy_grass',1.6,gain=1.1); k=mat('concrete_pavement',1.5)
    for s in (1,-1): box((0,s*4.2,.05),(7,1.5,.1),g,0); box((0,s*3.42,.07),(7,.12,.16),k,.03)
    obj('shrub_02',(-1.3,4.05,.1),1.3); obj('shrub_04',(1.5,4.1,.1),1.3,(0,0,60)); obj('shrub_03',(1.3,-4.1,.1),1.4); obj('fire_hydrant',(-1.1,-3.8,.1),.5); obj('shrub_02',(-1.7,-4.2,.1),1.1,(0,0,90)); obj('fir_sapling',(.3,4.35,.1),1.2)
@d
def depot():   # 推箱子：倉庫
    T('concrete_floor_02',3.4,0,'day',[('hand_truck',(-1.1,4.0),1.6,(90,0,70)),('cardboard_box_01',(1.35,4.05),1.3,15),('wooden_crate_01',(-1.4,-4.05),1.2,10),('plastic_crate_01',(1.35,-4.0),1.3,-12)],dict(gain=1.1))
@d
def temple():  # 一筆畫：苔石水池
    T('mossy_cobblestone',2.6,0,'tree',[('fern_02',(-1.5,4.0),2.0,0),('rock_moss_set_01',(1.2,4.05),1.8,0),('fern_02',(1.6,-4.1),2.0,120),('rock_moss_set_02',(-1.1,-4.1),1.8,40)],dict(gain=1.1))

@d
def casino():  # 彈珠勇者、收租拉霸：暗紅牆布
    T('floral_jacquard',1.5,0,'soft',[],dict(tint=(.42,.05,.09),gain=2.2,sat=0))
@d
def study():   # 折光：光學桌
    T('smoked_walnut_veneer',3.2,90,'night',[('vintage_microscope',(-1.3,3.9),1.4,(90,0,20)),('magnifying_glass_01',(1.15,3.9),1.4,-30),('lightbulb_01',(1.45,-3.9),.7,(90,0,30)),('office_notepads',(-1.2,-4.0),1.2,15)],dict(gain=1.6))
@d
def jewel():   # 寶石三連：珠寶絨墊
    T('velour_velvet',2.0,0,'soft',[('ornate_mirror_01',(-1.1,3.9),1.6,(-90,0,20)),('brass_vase_02',(1.45,4.0),1.0,0),('magnifying_glass_01',(1.0,-3.9),1.4,40),('brass_goblets',(-1.4,-4.0),1.0,0)],dict(tint=(.09,.10,.33),gain=1.5))
@d
def flower():  # 蜂巢探勘：養蜂箱木板
    T('weathered_brown_planks',3,0,'sunny',[('flower_gazania',(-1.4,4.0),1.4,0),('periwinkle_plant',(1.5,4.1),1.2,0),('wooden_bowl_02',(1.35,-4.0),1.0,0),('flower_ursinia',(-1.4,-4.0),1.4,0)],dict(gain=1.1))
@d
def snowtown(): # 天際線：屋頂俯視
    T('aerial_asphalt_01',3,0,'eve',[],dict(gain=1.2)); q=random.Random(7); ms=[mat(t,1.2,gain=1.1) for t in ('grey_roof_01','red_slate_roof_tiles_01','clay_roof_tiles_02','roof_07','bitumen','grey_roof_tiles_02')]
    for s in (1,-1):
        for i in range(6):
            for j in range(3): h=q.uniform(.3,.95); x,y=-1.95+i*.78,s*(3.25+j*.68); box((x,y,h/2),(.64,.54,h),ms[q.randrange(6)],.015); q.random()<.5 and box((x+.1,y,h+.06),(.18,.14,.12),ms[4],.01)
@d
def tatami():  # 象棋、五子棋：榻榻米茶席
    T('tatami_mat',4.2,0,'day',[('tea_set_01',(-.9,3.85),1.7,20),('ceramic_vase_02',(1.5,4.0),.9,0),('wooden_bowl_01',(1.35,-3.95),1.1,0),('brass_diya_lantern',(-1.5,-4.0),.8,0)],dict(gain=1.1))
@d
def party():   # 賓果：派對桌
    T('painted_concrete',4,0,'day',[('strawberry_chocolate_cake',(-1.1,3.75),1.7,0),('carrot_cake',(1.3,3.95),1.1,30),('Megaphone_01',(1.15,-3.9),1.3,(0,0,40))],dict(tint=(.35,.55,1.0),gain=1.3)); q=random.Random(4)
    for i in range(150):
        o=box((q.uniform(-2,2),q.uniform(-4.5,4.5),.02),(.07,.16,.006),mat(None,tint=q.choice([(.95,.15,.25),(1,.75,.1),(.1,.7,.5),(.95,.95,.95),(.9,.35,.75)]),rough=.4),0,(q.uniform(-14,14),q.uniform(-14,14),q.uniform(0,360)))
    for x,y,r,c in ((-1.55,-3.7,.62,(.95,.12,.2)),(-.85,-4.2,.5,(1,.7,.08)),(1.85,3.0,.42,(.1,.65,.55))): ball((x,y,r),r,mat(None,tint=c,rough=.12,coat=.8),(1,1.15,1))
@d
def desk90():  # 猜歌：手提音響與卡帶
    T('dark_wood',3.2,90,'eve',[('boombox',(0,3.7),3.0,(-90,0,0)),('portable_cassette_player',(-1.2,-3.85),1.2,20),('cassette_player',(1.05,-4.0),1.5,-12)],dict(gain=1.7))
@d
def desktop(): # 你畫我猜：畫室桌
    T('wood_planks_grey',3.4,90,'day',[('spray_paint_bottles',(1.15,3.8),1.5,0),('binder_notebook',(-1.05,3.8),1.6,15),('watercolor_set' if 0 else 'measuring_tape_01',(1.5,-3.95),.7,0)],dict(gain=1.15)); q=random.Random(3)
    C=[(.9,.1,.12),(1,.6,.05),(.98,.85,.1),(.12,.6,.25),(.1,.35,.85),(.45,.15,.7),(.1,.1,.12)]
    for i,c in enumerate(C):
        a=q.uniform(-28,28); x=-1.6+i*.38; y=-3.9+q.uniform(-.25,.25); cyl((x,y,.07),.06,1.2,mat(None,tint=c,rough=.35,coat=.4),(90,0,a),.01,6)
    for i,c in enumerate(C[:5]): ball((-1.6+i*.3,3.0+.1*(i%2),.0),.16,mat(None,tint=c,rough=.15,coat=.8),(1.1,.9,.18))
if __name__=='__main__':
    import time
    for n in (sys.argv[1:] or list(D)):
        if os.path.exists(f'/tmp/bl/o/{n}.webp') and not sys.argv[1:]: continue
        t=time.time()
        try: CA.clear(); reset(32); D[n](); out(n); print(n,round(time.time()-t),'s',flush=True)
        except Exception as e: print('ERR',n,repr(e)[:300],flush=True)
