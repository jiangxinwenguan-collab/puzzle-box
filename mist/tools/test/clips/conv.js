// 來源骨架 → 45 欄（見 29zy5c 的說明）。左右鏡射，因為遊戲人物用左手拿武器
const {qm,qi,qv}=require('./q.js');
const N_={bvh:{hip:'Hips',chest:'Spine1',head:'Head',th:['LeftUpLeg','RightUpLeg'],sh:['LeftLeg','RightLeg'],ft:['LeftFoot','RightFoot'],ua:['LeftArm','RightArm'],fa:['LeftForeArm','RightForeArm'],ha:['LeftHand','RightHand']},
 kk:{hip:'hips',chest:'chest',head:'head',th:['upperleg.l','upperleg.r'],sh:['lowerleg.l','lowerleg.r'],ft:['foot.l','foot.r'],ua:['upperarm.l','upperarm.r'],fa:['lowerarm.l','lowerarm.r'],ha:['wrist.l','wrist.r'],wp:'handslot.r'}};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a),nz=a=>{const l=len(a)||1;return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mir=v=>[-v[0],v[1],v[2]],mq=q=>[q[0],-q[1],-q[2],q[3]];
const eu=q=>{const X=qv(q,[1,0,0]),Y=qv(q,[0,1,0]),Z=qv(q,[0,0,1]),m=(r,c)=>[X,Y,Z][c][r];return[Math.atan2(m(2,1),m(1,1)),Math.asin(Math.max(-1,Math.min(1,-m(0,1)))),Math.atan2(m(0,2),m(0,0))]};
const legOf=(T,k)=>{const b=N_[k];return len(sub(T[b.th[0]].p,T[b.sh[0]].p))+len(sub(T[b.sh[0]].p,T[b.ft[0]].p))};
/* P：姿勢（已轉成面向 +z、減掉根部位置）；T：T 姿勢（根部在原點） */
function frame(P,T,kind,LEG,mirror=true){const b=N_[kind],m=mirror?mir:v=>v,mqq=mirror?mq:q=>q,sd=mirror?[1,0]:[0,1];
 const dl=k=>mqq(qm(P[k].q,qi(T[k].q))),rel=k=>m(sub(P[k].p,T[k].p)).map(v=>v/LEG),r=[],hq=dl(b.hip),cq=dl(b.chest);
 r.push(...rel(b.hip),...eu(hq),...eu(cq),...eu(dl(b.head)));
 for(const s of sd){const hp=m(P[b.th[s]].p),kn=m(P[b.sh[s]].p),an=m(P[b.ft[s]].p),e=nz(sub(an,hp)),d=sub(kn,hp),q=d.map((v,j)=>v-e[j]*dot(d,e)),l=len(q)/LEG,fw=qv(hq,[0,0,1]),w=Math.min(1,l/.06),k=nz(nz(q).map((v,j)=>v*w+fw[j]*(1-w))),fq=dl(b.ft[s]),Y=qv(fq,[0,1,0]),Z=qv(fq,[0,0,1]),X=qv(fq,[1,0,0]);
  r.push(...rel(b.ft[s]),Math.atan2(-Z[1],Y[1]),Math.atan2(-X[2],X[0]),...k)}
 const ci=qi(cq);for(const s of sd){const a=m(P[b.ua[s]].p),e=m(P[b.fa[s]].p),h=m(P[b.ha[s]].p);r.push(...qv(ci,nz(sub(e,a))),...qv(ci,nz(sub(h,e))))}
 const hd=b.wp?qv(ci,m(qv(P[b.wp].q,[0,1,0]))):qv(ci,m(qv(qm(P[b.ha[1]].q,qi(T[b.ha[1]].q)),[0,0,1])));r.push(...hd,0,0);return r}
/* 整段轉 yaw、平移 */
function place(P,yaw,o){const q=[0,Math.sin(yaw/2),0,Math.cos(yaw/2)],R={};for(const k in P)R[k]={p:qv(q,sub(P[k].p,o)),q:qm(q,P[k].q)};return R}
module.exports={N_,frame,place,legOf,sub,len,nz,eu};
