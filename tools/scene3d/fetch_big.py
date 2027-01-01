"""小鎮、射箭遠景、球場要用的 Poly Haven 素材（CC0），抓到 /tmp/bl；球場那三張 2k 細一點更好"""
import json,os,urllib.request,concurrent.futures as cf,sys
UA={'User-Agent':'Mozilla/5.0 asset-fetch'}
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for i in range(4):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read();open(p,'wb').write(b);return
        except Exception as e:err=e
    print('FAIL',u,err)
def files(a):
    p=f'/tmp/bl/f_{a}.json';get('https://api.polyhaven.com/files/'+a,p);return json.load(open(p))
TX='brushed_concrete cliff_side rock_face_03 baseball_playground leafy_grass clay_roof_tiles_02 roof_slates_02 thatch_roof_angled grey_roof_tiles painted_plaster_wall brick_wall_10 old_stone_wall_02 white_planks_clean weathered_planks roof_planks'.split()
MD='fir_tree_01 island_tree_01 island_tree_02 tree_small_02 quiver_tree_02'.split()
HD='qwantani_sunset_puresky kloofendal_misty_morning_puresky qwantani_moonrise_puresky'.split()
J=[]
for a in TX:
    f=files(a)
    for m in('Diffuse','nor_gl','Rough'):
        if m in f:J.append((f[m]['1k']['jpg']['url'],f'/tmp/bl/tx/{a}-{m}.jpg'))
for a in MD:
    f=files(a);b=f['blend']['1k']['blend'];d=f'/tmp/bl/md/{a}/';J.append((b['url'],d+a+'.blend'))
    for k,v in b.get('include',{}).items():J.append((v['url'],d+k))
for a in HD:
    try:f=files(a);J.append((f['hdri']['2k']['hdr']['url'],f'/tmp/bl/hd/{a}.hdr'))
    except Exception as e:print(a,e)
with cf.ThreadPoolExecutor(12) as x:list(x.map(lambda j:get(*j),J))
print(len(J))
