import json,urllib.request,os,sys
H={'User-Agent':'asset-fetch/1.0'}
A=os.environ.get('BL','/tmp/bl')+'/a/'
def rd(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read()
        except Exception as e:
            if i==2: raise
def save(u,p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(rd(u))
def files(a):
    p=A+'j/'+a+'.json'
    if not os.path.exists(p): save('https://api.polyhaven.com/files/'+a,p)
    return json.load(open(p))
def model(a,res='1k'):
    r=A+'m/'+a+'/'; f=r+a+'.gltf'
    if os.path.exists(r+'ok'): return f
    d=files(a)['gltf'][res]['gltf']
    for k,i in d['include'].items(): save(i['url'],r+k)
    save(d['url'],f); open(r+'ok','w').close(); return f
def tex(a,res='2k'):
    d=files(a); r=A+'t/'+a+'/'; o={}
    for k,n in (('Diffuse','d'),('nor_gl','n'),('Rough','r')):
        if k in d: p=r+n+'.jpg'; save(d[k][res]['jpg']['url'],p); o[n]=p
    if 'd' not in o:
        k=[k for k in d if k.lower().startswith('col') or 'diff' in k.lower()][0]; p=r+'d.jpg'; save(d[k][res]['jpg']['url'],p); o['d']=p
    return o
def hdri(a,res='1k'):
    p=A+'h/'+a+'.hdr'; save(files(a)['hdri'][res]['hdr']['url'],p); return p
