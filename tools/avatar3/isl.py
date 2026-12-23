import sys;sys.path.insert(0,'/tmp/an')
from body import *
g='male';char.STY['A']=dict(head=1.0,eye=(1,1),eo=.0,t=dict(SLIM),irs=1,skinmix=0,slim=.5,legs=1.06,torso=.98,wide=.95)
s,v,vh,ctr=char.build('A',g)
for k in sys.argv[1:]:
    e=[x for x in list(ENT['outfits'].values())+list(ENT['shoes'].values()) if x['id']==k][0]
    m,a,p,ww=proxy(e['file'],vh);fs,fv,fu=[a[x].astype(int) for x in('faceSizes','faceVerts','faceUVs')];uv=a['uvs'].reshape(-1,2);uv=np.stack([uv[:,0],1-uv[:,1]],1)
    im=np.asarray(Image.open(TXA+e['material']['diffuse']).convert('RGB').resize((1024,1024)));isl=isl_uv(fs,fu,len(uv));st=np.r_[0,np.cumsum(fs)[:-1]].astype(int);fi=isl[fu[st]]
    print('==',k,len(p),len(fs),p.min(0).round(1),p.max(0).round(1))
    for q in np.unique(fi):
        F=np.where(fi==q)[0];c=np.array([uv[fu[st[i]:st[i]+fs[i]]].mean(0) for i in F]);px=(c*1023).astype(int).clip(0,1023);md=np.median(im[px[:,1],px[:,0]],0).astype(int);P=p[np.concatenate([fv[st[i]:st[i]+fs[i]] for i in F])]
        print(q,len(F),'rgb',md,'y',P[:,1].min().round(1),P[:,1].max().round(1),'x',P[:,0].min().round(1),P[:,0].max().round(1),'z',P[:,2].mean().round(1))
