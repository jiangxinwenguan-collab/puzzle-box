import json,urllib.request,sys,os,concurrent.futures as f
H={'User-Agent':'asset-fetch/1.0'}
def rd(u): return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read()
def save(u,p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p),exist_ok=True); b=rd(u); open(p,'wb').write(b)
def model(a):
    d=json.loads(rd('https://api.polyhaven.com/files/'+a)).get('gltf',{}).get('1k',{}).get('gltf')
    if not d: return a+' 沒有 gltf'
    r='assets/m/'+a+'/'
    for k,i in d['include'].items(): save(i['url'],r+k)
    save(d['url'],r+a+'.gltf')
def tex(a):
    d=json.loads(rd('https://api.polyhaven.com/files/'+a)); r='assets/t/'+a+'/'
    for k,n in (('Diffuse','d'),('nor_gl','n'),('Rough','r')):
        if k in d: save(d[k]['1k']['jpg']['url'],r+n+'.jpg')
    if 'Diffuse' not in d: return a+' 無 Diffuse '+str(list(d))[:200]
M='''Sofa_01 ArmChair_01 chinese_armchair chinese_cabinet chinese_console_table chinese_screen_panels chinese_stool chinese_tea_table chinese_chandelier CashRegister_01 vintage_grandfather_clock_01 mantel_clock_01 potted_plant_01 potted_plant_02 potted_plant_04 brass_vase_01 antique_ceramic_vase_01 ceramic_vase_01 ceramic_vase_02 ceramic_vase_03 horse_statue_01 concrete_cat_statue marble_bust_01 garden_gnome vintage_suitcase wooden_stool_01 plastic_monobloc_chair_01 cardboard_box_01 wooden_crate_01 wine_barrel_01 vintage_oil_lamp boombox Television_01 book_encyclopedia_set_01 fancy_picture_frame_01 fancy_picture_frame_02 hanging_picture_frame_01 ornate_mirror_01 wicker_basket_01 wooden_bookshelf_worn wooden_display_shelves_01 GothicCabinet_01 round_wooden_table_01 Ottoman_01 treasure_chest
CoffeeTable_01 GreenChair_01 Rockingchair_01 WoodenTable_01 WoodenTable_03 Shelf_01 ClassicConsole_01 ClassicNightstand_01 painted_wooden_cabinet painted_wooden_shelves painted_wooden_stool painted_wooden_bench steel_frame_shelves_01 wooden_crate_02 plastic_crate_01 plastic_crate_02 plastic_crate_03 korean_fire_extinguisher_01 ceiling_fan metal_stool_01 metal_trash_can ceramic_pot propane_tank WetFloorSign_01 russian_food_cans_01 vintage_electric_kettle electric_stove wall_clock standing_chalkboard_01 wooden_bucket_01 metal_jerrycan oil_tin watering_can_metal_01 Chandelier_01 hanging_industrial_lamp throw_pillows_01 planter_box_01 planter_pot_clay pachira_aquatica_01 calathea_orbifolia_01 anthurium_botany_01 fern_02 television_02 bananas food_apple_01 multi_cleaner_5_litre garden_hose_wall_mounted_01 vintage_telephone_wall_clock lantern_chandelier_01 wooden_barrels_01 decorative_book_set_01'''.split()
T='''herringbone_parquet terrazzo_tiles floral_jacquard quatrefoil_jacquard_fabric dark_wood walnut_veneer white_plaster_02 blue_plaster_wall beige_wall_001 painted_plaster_wall old_mosaic_floor patterned_brick_floor red_brick_pavers oak_veneer_01 plank_flooring_03 interior_tiles long_white_tiles checkered_pavement_tiles floor_pattern_01 painted_brick wooden_panels stained_pine corrugated_iron rusty_metal_02 book_pattern patterned_terracotta_tiling brick_wall_04 dark_paneled_wood fabric_pattern_07 fabric_pattern_05'''.split()
os.chdir(os.path.dirname(os.path.abspath(__file__)))
with f.ThreadPoolExecutor(10) as p:
    for r in list(p.map(lambda j:_t(*j),[(model,a) for a in M]+[(tex,a) for a in T])) if not globals().__setitem__('_t',lambda g,a:(lambda:g(a))() if 1 else 0) else []:
        if r: print(r)
print('ok')
