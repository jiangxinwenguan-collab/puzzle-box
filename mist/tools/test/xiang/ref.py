# 找參考照片：國會圖書館（慢慢來，429 就停）＋ iNaturalist。用法 python3 -I ref.py 輸出資料夾
import urllib.request,urllib.parse,json,time,sys,os
O=sys.argv[1];os.makedirs(O,exist_ok=True);log=open(O+'/list.txt','a')
UA={'User-Agent':'reference-image-fetch/1.0'}
def get(u,n=4):
    for i in range(n):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
        except urllib.error.HTTPError as e:
            if e.code==429:raise SystemExit('429 '+u)
            print(e.code,u[:90],flush=True)
        except Exception as e:print(type(e).__name__,u[:90],flush=True)
        time.sleep(9*(i+1))
LOC=[('timber','half-timbered houses Hildesheim photochrom'),('rothen','Rothenburg photochrom'),('carc','Carcassonne photochrom'),('mill','windmill Holland photochrom'),('harbor','Honfleur OR Dinan harbor photochrom'),('vine','Rhine vineyard castle photochrom'),('castle','Neuschwanstein OR Heidelberg castle photochrom'),('bridge','Prague Charles Bridge photochrom'),('abbey','Tintern Abbey ruins photochrom'),('market','Nuremberg market fountain photochrom'),('cottage','thatched cottage England photochrom')]
INAT=[('wolf','Canis lupus'),('oak','Quercus robur'),('deer','Cervus elaphus'),('hedgehog','Erinaceus europaeus'),('grape','Vitis vinifera'),('rose','Rosa canina'),('beech','Fagus sylvatica'),('lav','Lavandula angustifolia'),('poplar','Populus nigra'),('squirrel','Sciurus vulgaris'),('poppy','Papaver rhoeas'),('fly','Amanita muscaria')]
for k,q in (INAT if len(sys.argv)<3 else []):
    d=get('https://api.inaturalist.org/v1/observations?'+urllib.parse.urlencode({'taxon_name':q,'photos':'true','quality_grade':'research','order_by':'votes','per_page':3,'photo_license':'cc0,cc-by,cc-by-nc'}))
    if not d:continue
    for i,o in enumerate(json.loads(d)['results'][:3]):
        p=o['photos'][0];b=get(p['url'].replace('square','medium'))
        if b:open(f'{O}/i-{k}{i}.jpg','wb').write(b);log.write(f'i-{k}{i} inat {p["id"]}\n');log.flush()
    time.sleep(1.2)
for k,q in LOC:
    d=get('https://www.loc.gov/photos/?'+urllib.parse.urlencode({'q':q,'fo':'json','c':8}));time.sleep(5)
    if not d:continue
    try:R=json.loads(d)['results']
    except Exception:continue
    n=0
    for r in R:
        U=[u for u in r.get('image_url',[]) if 'jpg' in u]
        if not U or n>=3:continue
        b=get(U[-1].split('#')[0]);time.sleep(4)
        if b:open(f'{O}/l-{k}{n}.jpg','wb').write(b);log.write(f'l-{k}{n} {r.get("title")} {r.get("id")}\n');log.flush();n+=1
print('done')
