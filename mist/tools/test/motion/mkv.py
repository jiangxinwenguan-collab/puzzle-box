import json,sys
J=json.load(open('/tmp/mist/vj.json'));L=[]
at=[[.3,0,1],[.46,0,1,'at0'],[.46,0,1,'at1'],[.66,0,1,'at2'],[.5,0,1]]
mg=[[.3,0,1],[.6,0,1,'at0'],[.15,0,1],[.6,0,1,'at1'],[.6,0,1]]
mv=[[.8,4.2,0],[.6,0,0],[.7,4.2,0],[.7,4.2,0,'turn'],[.7,0,0]]
for i,(j,r,n) in enumerate(J):
  if not j: continue
  for w,k in(('mid','old'),('new','new')):
    L.append(dict(which=w,job=j,rt=r,steps=(mg if j=='mage' else at)+mv,video=f'/tmp/mist/v/{i}_{k}',dt=1/30,W=420,ang=65))
for s in range(3): json.dump([d for q,d in enumerate(L) if (q//2)%3==s],open(f'/tmp/mist/v{s}.json','w'))
json.dump([x for x in J if x[0]],open('/tmp/mist/vj2.json','w'))
