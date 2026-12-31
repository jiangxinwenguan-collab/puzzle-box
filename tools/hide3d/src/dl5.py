"""羅浮宮三個展廳（m3～m5）加的素材：Poly Haven 模型與材質（CC0）、大都會美術館公開授權，逐件確認 isPublicDomain"""
import subprocess,sys,json,os,urllib.request,concurrent.futures as cf
get=lambda u:urllib.request.urlopen(urllib.request.Request(u.replace(' ','%20'),headers={'User-Agent':'asset-fetch/1.0'}),timeout=60).read()
IDS=[11417,10481,10154,437869,435809,436535,437790,437853,436545,10497,11122,12127,437881,437394,436106,435817,436947,437980,10786,435991]
def one(i):
    p=f'assets/a/{i}.jpg'
    try:
        r=json.loads(get(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{i}'))
        if not r.get('isPublicDomain'):return i,'不是公開授權'
        if not os.path.exists(p):open(p,'wb').write(get(r['primaryImageSmall']))
        return i,r['title'][:60],r['artistDisplayName'],r['dimensions'][:50]
    except Exception as e:return i,str(e)
if __name__=='__main__':
    with cf.ThreadPoolExecutor(3) as x:
        for r in x.map(one,IDS):print(r)
BIG=[11417,10481,10154,437790,435809,435702,436603,437329,436105,436535,437397,436947]
def big(i):
    from PIL import Image;import io
    p=f'assets/a/big_{i}.jpg'
    if os.path.exists(p):return i,'有了'
    r=json.loads(get(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{i}'));assert r['isPublicDomain'],i
    Image.MAX_IMAGE_PIXELS=None;m=Image.open(io.BytesIO(get(r['primaryImage']))).convert('RGB');z=m.size;m.thumbnail((2400,2400),Image.LANCZOS);m.save(p,quality=92);return i,z
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as x:
        for r in x.map(big,BIG):print(r)
NEED=['m:bronze_ray_statue', 'm:bronze_shark_statue', 'm:desk_lamp_arm_01', 'm:drawer_cabinet', 'm:stationery_supplies', 'm:wooden_bowl_01', 't:bark_brown_02']
if __name__=='__main__':subprocess.run([sys.executable,'dl2.py',*NEED])
