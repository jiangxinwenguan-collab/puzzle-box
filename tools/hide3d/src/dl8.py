"""紫禁城、凡爾賽宮、龐貝、地下水宮殿（m8～m11）加的素材：Poly Haven 模型與材質（CC0）、大都會美術館公開授權壁畫，逐件確認 isPublicDomain"""
import subprocess,sys,json,os,urllib.request
M='boulder_01 brass_diya_lantern brass_pot_02 carved_wooden_plate chinese_sofa fishermans_hat food_lychee_01 food_pomegranate_01 lambis_shell namaqualand_boulder_02 namaqualand_boulder_05 rock_moss_set_01 ship_pinnace shrub_02 shrub_04 stone_fire_pit wooden_bowl_02 wooden_bucket_02 wooden_candlestick wooden_ladder wooden_lantern_01'.split()
T='byzantine_stone_wall clay_roof_tiles cobblestone_large_01 forrest_ground_01 grass_ground gravel_floor_02 lacquered_cherry_wood medieval_red_brick plastered_wall_02 rock_08 rock_tile_floor stone_pathway stone_wall'.split()
subprocess.run([sys.executable,'dl2.py',*['m:'+x for x in M],*['t:'+x for x in T]])
os.makedirs('assets/met',exist_ok=True);get=lambda u:urllib.request.urlopen(urllib.request.Request(u.replace(' ','%20'),headers={'User-Agent':'asset-fetch/1.0'}),timeout=60).read()
for i in(247009,247011,247016,247014,250945):
    p=f'assets/met/{i}.jpg'
    if os.path.exists(p):continue
    r=json.loads(get(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{i}'));assert r['isPublicDomain'],i;open(p,'wb').write(get(r['primaryImage']))
