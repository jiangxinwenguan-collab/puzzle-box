"""把臉、身體、衣服的模型壓成遊戲用的資料檔 app/29zy-avatar3-data.js"""
import sys;sys.path.insert(0,'/tmp/an')
from body import *
import head as HD,base64,zlib
H={'arr':{}};BLOB=bytearray()
def put(name,a,typ,q=1,off=0,delta=1):
    a=np.asarray(a);a=a.reshape(len(a),-1);r=np.round((a.astype(float)-off)/q).astype(np.int64)
    if delta:r=np.diff(r,axis=0,prepend=np.zeros((1,r.shape[1]),np.int64))
    if typ=='i1':b=((r+2**7)%2**8).astype('u1').T.tobytes() if 0 else (r%256).astype('u1').T.tobytes()
    else:
        u=(r%65536).astype(np.int64);s=np.where(u>32767,u-65536+0,u).astype(np.int64);z=np.where(s>=0,s*2,-s*2-1).astype('<u2') # 鋸齒編碼，低位元組、高位元組分開放
        u=z.T.astype('<u2').tobytes();b=u[0::2]+u[1::2]
    H['arr'][name]=[len(BLOB),r.shape[0],r.shape[1],1 if typ=='i1' else 2,q,off,delta];BLOB.extend(b)
RB=['hip','spine','chest','neck','head']+[b+s for s in('L','R') for b in('cl','ua','ub','la','lb','ha','f1','f2','th','ul','ll','ft')]
def redbone(n):
    s=n[-1] if n.endswith(('.L','.R')) else '';b=n[:-2] if s else n
    if b in('root','pelvis','spine05'):return'hip'
    if b in('spine04','spine03'):return'spine'
    if b in('spine02','spine01','breast'):return'chest'
    if b.startswith('neck'):return'neck'
    if b in('clavicle','shoulder01'):return'cl'+s
    m={'upperarm01':'ua','upperarm02':'ub','lowerarm01':'la','lowerarm02':'lb','wrist':'ha','upperleg01':'ul','upperleg02':'ul','lowerleg01':'ll','lowerleg02':'ll','foot':'ft'}
    if b in m:return m[b]+s
    if b.startswith('metacarpal'):return'ha'+s
    if b.startswith('finger1'):return'th'+s
    if b.startswith('finger'):return('f1' if b.endswith('-1') else 'f2')+s
    if b.startswith('toe'):return'ft'+s
    return'head'
MB=np.zeros((len(ORD),len(RB)))
for i,n in enumerate(ORD):MB[i,RB.index(redbone(n))]=1
def w3(w):
    r=w@MB;r/=np.maximum(r.sum(1,keepdims=True),1e-9);ix=np.argsort(-r,1)[:,:3];v=np.take_along_axis(r,ix,1);v/=v.sum(1,keepdims=True);v=np.round(v*255);v[:,0]=255-v[:,1:].sum(1);ix[v==0]=0;return ix,v
BODY={}
for g in('male','female'):
    L=LM if g=='male' else LW
    char.STY['A']=dict(head=1.0,eye=(1,1),eo=.0,t=dict(SLIM),irs=1,skinmix=0,slim=.5 if g=='male' else .6,legs=1.06,torso=.98,wide=.95)
    s,v,vh,ctr=char.build('A',g);P={k:r for k,r in relaxed(v,{}).items() if k.startswith('finger')};M=mats(v,P);q=skin(v,M)
    J=lambda b,e='head':joint(v,BONES[b][e]);nj=J('neck01');hj=J('head')
    f=ss(nj[1]-.05,nj[1]+.45,q[:,1])[:,None];ax=nj+(hj-nj)*np.clip((q[:,1]-nj[1])/(hj[1]-nj[1]),0,2)[:,None];rr=(np.linalg.norm(q-ax,axis=1)<1.6)[:,None]*f;q[:,[0,2]]=ax[:,[0,2]]+(q-ax)[:,[0,2]]*(1-rr*(1-.86))
    jn={'hip':J('spine05'),'spine':J('spine04'),'chest':J('spine02'),'neck':nj,'head':hj}
    for S in 'LR':
        t='.'+S
        for a,b in(('cl','shoulder01'),('ua','upperarm01'),('ub','upperarm02'),('la','lowerarm01'),('lb','lowerarm02'),('ha','wrist'),('ul','upperleg01'),('ll','lowerleg01'),('ft','foot'),('th','finger1-1')):jn[a+S]=J(b+t)
        jn['f1'+S]=(J('finger2-1'+t)+J('finger5-1'+t))/2;jn['f2'+S]=(J('finger2-2'+t)+J('finger5-2'+t))/2
        jn['i'+S]=J('finger2-1'+t);jn['p'+S]=J('finger5-1'+t);jn['e'+S]=J('finger3-1'+t);jn['to'+S]=J('foot'+t,'tail')
    BODY[g]=dict(v=v,vh=vh,q=q,nj=nj,hj=hj,J={k:[round(float(x)/10,5) for x in p] for k,p in jn.items()},M0=mats(v,{}))
# ---- 皮膚 ----
B=BA['regions']!=255;fv=BA['faceVerts'].reshape(-1,4).astype(int)
hb=[i for i,n in enumerate(ORD) if n in('head','jaw') or n.startswith(('oris','tongue','levator','special','risorius','temporalis','orbicularis','eye','oculi'))]
ok=B[fv].all(1)&~(W[:,hb].sum(1)>.25)[fv].any(1)
for g in BODY:
    b=BODY[g];ok&=(b['q'][fv][:,:,1].max(1)<b['nj'][1]+.12)|(abs(b['q'][fv][:,:,0]).min(1)>1.5)
F=fv[ok];u,inv=np.unique(F,return_inverse=True);F=inv.reshape(-1,4)
for g in BODY:put('sk_p'+g[0],BODY[g]['q'][u]/10,'i2',.0002)
ix,wv=w3(W[u]);put('sk_i',ix,'i1');put('sk_w',wv,'i1');put('sk_f',F,'i2')
legb=[RB.index(x+s) for s in 'LR' for x in('ul','ll','ft')];print('skin',len(u),len(F))
ys=BODY['male']['q'][u][:,1]
GM={}
def garment(name,src,cls,keep,kind='outfits',fold=1,part='all'):
    """cls(島, 該面顏色, 中心)→區塊編號；keep 決定留哪些區塊"""
    e=[x for x in ENT[kind].values() if x['id']==src][0];im=np.asarray(Image.open(TXA+e['material']['diffuse']).convert('RGB').resize((1024,1024))).astype(int);pos={}
    for g in BODY:
        m,a,p,ww=proxy(e['file'],BODY[g]['vh']);fs,fvv,fu=[a[x].astype(int) for x in('faceSizes','faceVerts','faceUVs')]
        if g=='male':pm=p
        if fold:p=folds(p,vnorm(p,fvv[tri(fs,fvv)[0]]),BODY[g]['v'],BODY[g]['M0'])
        pos[g]=p
    uv=a['uvs'].reshape(-1,2);uv=np.stack([uv[:,0],1-uv[:,1]],1);isl=isl_uv(fs,fu,len(uv));st=np.r_[0,np.cumsum(fs)[:-1]].astype(int);R=[];Q=[]
    for i in range(len(fs)):
        t=fu[st[i]:st[i]+fs[i]];c=(uv[t].mean(0)*1023).astype(int).clip(0,1023);w=fvv[st[i]:st[i]+fs[i]];r=cls(isl[t[0]],im[c[1],c[0]],pm[w].mean(0))
        if r in keep:R.append(r);Q.append(list(w)+([w[2]] if fs[i]==3 else []))
    Q=np.array(Q);R=np.array(R);uq,inv=np.unique(Q,return_inverse=True);Q=inv.reshape(-1,4)
    # 每個區塊的點分開（顏色才不會糊）
    key=Q*16+R[:,None];ku,ki=np.unique(key,return_inverse=True);Q=ki.reshape(-1,4);vi=uq[ku//16];vr=ku%16;o=np.argsort(R,kind='stable');Q=Q[o]
    for g in pos:put(f'{name}_p{g[0]}',pos[g][vi]/10,'i2',.0002)
    ix,wv=w3(ww[vi]);put(name+'_i',ix,'i1');put(name+'_w',wv,'i1');put(name+'_r',vr,'i1');put(name+'_f',Q,'i2')
    d=np.zeros(len(BP),bool);d[a.get('deleteVerts',np.zeros(0,int)).astype(int)]=1;rb=(W@MB).argmax(1);lg=np.isin(rb,legb)|((rb==RB.index('hip'))&(BODY['male']['v'][:,1]<1.2))
    if part=='top':d&=~lg
    if part=='bot':d&=lg
    put(name+'_d',np.packbits(d[u]),'i1');GM[name]=[len(vi),len(Q),sorted(set(R.tolist()))]
tshirt=lambda sl,bt:lambda k,c,p:4 if k in bt else(5 if k in sl else 0)
garment('t_tee','male_casualsuit04',tshirt((231,657),(916,920)),(0,5),part='top')
garment('t_long','male_casualsuit02',tshirt((1202,1863),(0,4)),(0,5),part='top')
garment('t_shirt','male_casualsuit03',lambda k,c,p:4 if k in(1825,1829) else 1 if k in(0,105) else 5 if k in(632,641,650,659) else 0,(0,1,5),part='top')
garment('t_jack','male_casualsuit05',lambda k,c,p:4 if k in(2823,2827) else 1 if k>=2413 else 5 if k in(384,1392) else 2 if k in(308,360,418,898,1320,1368,1426,1898) else 0,(0,1,2,5),part='top')
garment('t_suit','male_elegantsuit01',lambda k,c,p:4 if k in(0,720) else (2 if k==1693 and abs(p[0])<.34-.05*max(0,p[1]-3.5) and (abs(p[0])<.2 or c.mean()<175) else 1) if k in(1693,2242,7822,7832,8035,8039) else 3 if 7400<k else 5 if k in(4879,4883,5857,5861) else 0,(0,1,2,3,5),part='top')
garment('t_over','male_worksuit01',lambda k,c,p:1 if k==0 else 3 if k in(1439,3637,3995,4052,4109,1275) else 0,(0,1,3))
garment('t_crop','female_sportsuit01',tshirt((147,517),(973,977)),(0,5),part='top')
garment('t_kimo','mindfront_kimono',lambda k,c,p:1 if k in(0,236,1012) else 2 if k==2289 else 5 if k in(8,978) else 0,(0,1,2,5))
garment('t_halt','toigo_halter_dress_midi',lambda k,c,p:0,(0,))
garment('t_ruff','toigo_bodice_dress_with_lace_ruffle_skirt',lambda k,c,p:2 if k==4576 else 1 if k==2694 else 0,(0,1,2))
garment('b_jean','male_casualsuit04',tshirt((),(916,920)),(4,),part='bot')
garment('b_slac','male_elegantsuit01',lambda k,c,p:4 if k in(0,720) else 0,(4,),part='bot')
garment('b_shor','female_casualsuit02',lambda k,c,p:4 if k in(0,22,1020,1042) else 3 if k==544 else 0,(4,3),part='bot')
garment('b_penc','female_elegantsuit01',lambda k,c,p:4 if k==0 else 0,(4,),part='bot')
garment('b_legg','female_sportsuit01',lambda k,c,p:4 if k>900 else 0,(4,),part='bot')
garment('b_flar','toigo_bodice_dress_with_lace_ruffle_skirt',lambda k,c,p:4 if k==78 else 1 if k==2694 else 2 if k==4576 else 0,(4,1,2),part='bot')
garment('s_snea','shoes02',lambda k,c,p:1 if k in(658,662) else 2 if k>1400 else 3 if k>1300 else 0,(0,1,2,3),'shoes',0)
garment('s_leat','shoes01',lambda k,c,p:1 if k in(291,1089) else 2 if k>1500 else 0,(0,1,2),'shoes',0)
garment('s_boot','shoes03',lambda k,c,p:2 if k in(0,1271) else 1 if k in(405,1676,664,1935,517,1788) else 3 if k in(135,190,245,300,1406,1461,1516,1571,740,2011) else 0,(0,1,2,3),'shoes',0)
# ---- 臉 ----
MO=['BRW_Angry','BRW_Joy','BRW_Sorrow','BRW_Surprised','EYE_Close','EYE_Close_L','EYE_Close_R','EYE_Joy','EYE_Joy_L','EYE_Joy_R','EYE_Fun','EYE_Sorrow','EYE_Angry','MTH_A','MTH_E','MTH_I','MTH_O','MTH_U','MTH_Fun','MTH_Joy','MTH_Down','MTH_Up','MTH_Sorrow','MTH_Angry','MTH_Small','MTH_Large','HA_Hide','HA_Fung1','HA_Fung2']
sh={'FaceMouth_00_FACE':'mo','EyeIris_00_EYE':'ir','Face_00_SKIN':'fa','EyeWhite_00_EYE':'wh','FaceEyeline_00_FACE':'la','FaceBrow_00_FACE':'br'};HO={'mo':[]}
for f in FACE:
    if f not in sh:continue
    p=prim('Face',f);n=sh[f];put(n+'_p',p['v']-[0,1.44,0],'i2',.00001);put(n+'_u',p['uv'],'i2',1/16384);put(n+'_f',p['f'],'i2')
    for m in MO:
        t=p['t'][TN.index('Fcl_'+m) if 'Fcl_'+m in TN else TN.index(m)]['POSITION'];d=acc(t);i=np.where(abs(d).max(1)>2e-5)[0]
        if len(i):put(f'{n}_m{m}_i',i,'i2');put(f'{n}_m{m}_d',d[i],'i2',.00001);HO['mo'].append([n,m])
    if n=='fa':
        L=[]
        for l in loops(p['v'],p['f']):
            P=p['v'][l]
            if P[:,2].min()<0 or np.ptp(P[:,1])>.05:continue
            L.append([int(x) for x in l])
        H['loops']=L;print('loops',[len(l) for l in L])
p=prim('Body','Body_00_SKIN');v=p['v'];m=((v[:,1]>1.338)&(v[:,1]<1.475)&(abs(v[:,0])<.12))[p['f']].all(1);f=p['f'][m];uu,i=np.unique(f,return_inverse=True);put('ne_p',v[uu]-[0,1.44,0],'i2',.00001);put('ne_f',i.reshape(-1,3),'i2')
def alpha(n,sz):
    b=io.BytesIO();a=img(n).split()[3].resize(sz,Image.LANCZOS);Image.merge('LA',(Image.new('L',sz,255),a)).save(b,'PNG',optimize=True);return base64.b64encode(b.getvalue()).decode()
H['tx']={'la':alpha('FaceEyeline_00',(512,256)),'br':alpha('FaceBrow_00',(512,256))}
im=mouthtex().resize((256,256),Image.LANCZOS).quantize(24);b=io.BytesIO();im.save(b,'PNG',optimize=True);H['tx']['mo']=base64.b64encode(b.getvalue()).decode()
print({k:len(x) for k,x in H['tx'].items()})
H['rb']=RB;H['j']={g[0]:BODY[g]['J'] for g in BODY};H['g']=GM;H['mt']=HO['mo'];print(GM)
print('raw',len(BLOB),'zip',len(zlib.compress(bytes(BLOB),9)),'json',len(json.dumps(H)))
z=zlib.compress(bytes(BLOB),9)
open('data.json','w').write(json.dumps(H,separators=(',',':')));open('data.bin','wb').write(bytes(BLOB))
