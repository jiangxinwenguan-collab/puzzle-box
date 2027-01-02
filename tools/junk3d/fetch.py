import json,os,sys,urllib.request,concurrent.futures as cf
os.makedirs('/tmp/bl/m',exist_ok=True)
H={'User-Agent':'asset-fetch/1.0'}
def rd(u):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read()
        except Exception as e: er=e
    raise er
def one(k):
    d='/tmp/bl/m/'+k
    if os.path.exists(d+'/ok'): return
    os.makedirs(d,exist_ok=True)
    f=json.loads(rd('https://api.polyhaven.com/files/'+k))['gltf']['1k']['gltf']
    open(d+'/a.gltf','wb').write(rd(f['url']))
    for p,q in f['include'].items():
        os.makedirs(os.path.dirname(d+'/'+p),exist_ok=True); open(d+'/'+p,'wb').write(rd(q['url']))
    open(d+'/ok','w').close()
ks=sys.argv[1:]
with cf.ThreadPoolExecutor(10) as ex:
    for k,r in zip(ks,[ex.submit(one,k) for k in ks]):
        try: r.result()
        except Exception as e: print('BAD',k,e)
