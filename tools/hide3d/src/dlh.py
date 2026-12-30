import sys,json,urllib.request as U,concurrent.futures as C
H={'User-Agent':'asset-fetch/1.0'};g=lambda u:U.urlopen(U.Request(u,headers=H),timeout=60).read()
def f(a):
    try:open('assets/h/'+a+'.png','wb').write(g('https://cdn.polyhaven.com/asset_img/thumbs/'+a+'.png?width=900&height=450'));return a+' ok'
    except Exception as e:return a+' '+str(e)
def full(a):
    d=json.loads(g('https://api.polyhaven.com/files/'+a));t=d.get('tonemapped') or {};print(a,t.get('size'));open('assets/h/'+a+'.jpg','wb').write(g(t['url']));return a+' full'
fn=full if sys.argv[1]=='full' else f
for r in C.ThreadPoolExecutor(6).map(fn,sys.argv[2:]):print(r)
