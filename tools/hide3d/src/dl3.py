"""羅浮宮（m2）用到的素材：Poly Haven 模型與材質（CC0）、大都會美術館公開授權畫作（逐件確認 isPublicDomain）"""
import subprocess,sys,json,os,re,urllib.request
M='Chandelier_03 ClassicConsole_01 GreenChair_01 Ottoman_01 WetFloorSign_01 antique_ceramic_vase_01 brass_candleholders brass_goblets brass_vase_01 brass_vase_02 brass_vase_03 brass_vase_04 bull_head carved_wooden_elephant ceramic_vase_04 dutch_ship_medium folding_wooden_stool gothic_statue horse_head horse_statue_01 kite_shield korean_fire_extinguisher_01 lion_head mantel_clock_01 marble_bust_01 metal_trash_can ornate_medieval_dagger potted_plant_02 security_camera_01'.split()
T='herringbone_parquet marble_01 sandstone_blocks_08 velour_velvet walnut_veneer oak_veneer_01'.split()
subprocess.run([sys.executable,'dl2.py',*['m:'+x for x in M],*['t:'+x for x in T]])
ids=re.findall(r'=(\d{6})',re.search(r'^ART=dict\((.*)\)',open('src/pat2.py',encoding='utf8').read(),re.M)[1]);os.makedirs('assets/a',exist_ok=True)
get=lambda u:urllib.request.urlopen(urllib.request.Request(u.replace(' ','%20'),headers={'User-Agent':'asset-fetch/1.0'}),timeout=60).read()
for i in ids:
    p=f'assets/a/{i}.jpg'
    if os.path.exists(p):continue
    r=json.loads(get(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{i}'));assert r['isPublicDomain'],i;open(p,'wb').write(get(r['primaryImageSmall']))
