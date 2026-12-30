/* ===== 可愛版人物（五）：收劍和拔劍 =====
   姿勢多一個欄位 sh：0＝武器在手上、1＝收好了。.25 以前手伸過去，.25～.5 武器換位置，之後手放開。
   AV3_.moves.sheath.arms 給手的姿勢，這裡把武器掛到背上或腰上。武器本身的長度、握法都不動。
   HOL：b 掛在哪塊（胸口或骨盆）、p 握把的位置、d 劍尖（杖頭）方向、n 平面朝哪裡、r 收劍時手往哪裡伸、k 收好後還會自己飄一點 */
(()=>{
const A=window.AV3_,{ss,V,M}=A,mv=A.moves,C=A.chibi,PR=mv.pro,nz=V.nz,old=C.person,BI=A.body.BI,HI=30,S2=31,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const UP={u:[.62,.42,.10],f:[-.30,.55,-.78]},HIP={u:[.05,-.80,.60],f:[-.92,-.22,.30]},BACK={u:[.50,-.62,-.60],f:[-.60,-.30,-.74]};
const HOL={
 1:{sc:'#6b4a2e',b:'hip',p:[-.150,.055,.075],d:[-.10,-.52,-.85],n:[1,0,-.10],r:HIP},
 3:{sc:'#5a3d2a',b:'chest',p:[.135,.085,-.135],d:[-.62,-.78,0],n:[0,0,-1],r:UP},
 5:{b:'chest',p:[.010,-.055,-.170],d:[.50,.866,0],n:[0,0,-1],r:UP},
 20:{sc:'#2f4a86',b:'hip',p:[-.165,.055,.075],d:[-.10,-.52,-.85],n:[1,0,-.10],r:HIP,s:{b:'chest',p:[0,-.045,-.150],d:[0,.05,-1],n:[0,1,0],r:UP}},
 21:{b:'chest',p:[.200,.120,-.200],d:[-.62,-.78,0],n:[0,0,-1],r:UP},
 22:{b:'chest',p:[.020,.020,-.270],d:[.16,.98,0],n:[0,0,-1],r:UP,k:1},
 23:{b:'hip',p:[.155,.030,.030],d:[.05,-.90,-.42],n:[1,.05,0],r:{u:[.30,-.94,-.12],f:[.10,-.96,.20]},s:{b:'hip',p:[-.010,.075,-.165],d:[0,.06,1],n:[0,1,0],r:BACK}}};
/* 直的向量排成 3x3（一列一列放） */
const cols=(x,y,z)=>[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],frame=(y,z)=>{y=nz(y);const x=nz(V.cr(y,z));return cols(x,y,nz(V.cr(x,y)))},tr=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
const quat=m=>{const t=m[0]+m[4]+m[8];let q;if(t>0){const s=2*Math.sqrt(t+1);q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4]}else if(m[0]>m[4]&&m[0]>m[8]){const s=2*Math.sqrt(1+m[0]-m[4]-m[8]);q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}else if(m[4]>m[8]){const s=2*Math.sqrt(1+m[4]-m[0]-m[8]);q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s]}else{const s=2*Math.sqrt(1+m[8]-m[0]-m[4]);q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s]}return q};
const slerp=(a,b,w)=>{let d=a.reduce((s,v,i)=>s+v*b[i],0);if(d<0){b=b.map(v=>-v);d=-d}const t=Math.acos(Math.min(1,d)),s=Math.sin(t),k=s<1e-4?[1-w,w]:[Math.sin((1-w)*t)/s,Math.sin(w*t)/s];return a.map((v,i)=>v*k[0]+b[i]*k[1])};
const mat=([x,y,z,w])=>{const n=1/Math.hypot(x,y,z,w);x*=n;y*=n;z*=n;w*=n;return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]};
const get=(O,b)=>{const m=[],t=[];for(let k=0;k<3;k++){m.push(O[b*12+k*4],O[b*12+k*4+1],O[b*12+k*4+2]);t.push(O[b*12+k*4+3])}const s=Math.hypot(m[0],m[3],m[6]);return{m,t,s}},put=(O,b,m,t)=>{for(let k=0;k<3;k++)O.set([m[k*3],m[k*3+1],m[k*3+2],t[k]],b*12+k*4)};
const unit=m=>{const y=nz([m[1],m[4],m[7]]),x0=[m[0],m[3],m[6]],x=nz(V.add(x0,y,-V.dot(x0,y)));return cols(x,y,V.cr(x,y))};
/* 掛著的位置：跟著胸口或骨盆走。c、L 是東西自己的中心和方向 */
function holster(S,O,h,a,time){const J=window.AVD3.H.j.m,B=unit(get(O,BI[h.b]).m),o=h.p.slice();{const q=h.b==='chest'&&C.backOff?C.backOff(a):0;if(q)o[2]-=q+.02}let d=h.d;if(h.k){o[1]+=.018*Math.sin(time*1.9);o[0]+=.010*Math.sin(time*1.3);d=V.add(d,[.05*Math.sin(time*1.3+.6),0,0])}
 return{m:M.mm(B,frame(d,h.n)),t:V.add(S.pt(h.b,J[h.b]),M.mv(B,o))}}
function move(O,b,G,H,w,c,L,s1){if(w>=1){const m=M.mm(H.m,tr(L)).map(v=>v*s1);put(O,b,m,V.add(H.t,M.mv(m,c),-1));return}/* 從手上 G 換到掛著的 H，w 0～1；大小也跟著接起來 */const q=mat(slerp(quat(unit(G.m)),quat(M.mm(H.m,tr(L))),w)),s=G.s+(s1-G.s)*w,c0=V.add(M.mv(G.m,c),G.t),at=V.mix(c0,H.t,w),m=q.map(v=>v*s);at[2]-=.10*Math.sin(Math.PI*w)*(H.t[2]<c0[2]?.5:0);put(O,b,m,V.add(at,M.mv(m,c),-1))}
const I3=[1,0,0,0,1,0,0,0,1],Z0=[0,0,0];const SCB={};A.reset.push(()=>{for(const k in SCB)delete SCB[k]});
/* 劍鞘：一直掛在身上，劍在手上時是空的。尺寸照鋼劍（手持物 90、92）的劍身 */
function scab(c){if(SCB[c])return SCB[c];const {tube,box,ball}=A.acc.shapes,B=new A.acc.Bag(),mvz=(g,k)=>{const p=g.p.slice();for(let i=2;i<p.length;i+=3)p[i]*=k;return Object.assign({},g,{p})},G='#e3bb5c';
 B.add(mvz(tube([[0,.070,0],[0,.40,0],[0,.700,0],[0,.728,0]],t=>.034-.006*t,{k:14,n:16}),.50),c).add(mvz(tube([[0,.060,0],[0,.115,0]],.038,{k:14,n:4}),.52),G).add(mvz(tube([[0,.655,0],[0,.715,0],[0,.742,0]],t=>.034-.014*t*t,{k:14,n:8}),.52),G).add(mvz(tube([[0,.235,0],[0,.262,0]],.0355,{k:14,n:4}),.52),G);
 return SCB[c]=B.out(32).map(q=>A.mesh(q.m,q.o))}
/* 盾和書原本黏在右手掌的骨頭上，換到自己的骨頭才能掛到背後 */
C.person=(a,pose,ph,T)=>{const r=old(a,pose,ph,T),h=a.hd&&HOL[a.cv];if(!h)return r;const O=r.sk.B,sh=cl(r.P.sh||0),w=ss(.25,.5,sh),time=r.P.sht===undefined?0:r.P.sht;
 if(h.s)put(O,S2,...(q=>[q.m,q.t])(get(O,BI.haR)));
 if(h.sc){const q=holster(r.sk,O,h,a,time);put(O,32,q.m.map(v=>v*.80),q.t);(C.VAR[a.cv].full?SCB.full||(SCB.full=C.fullArm('w_sheath',32)):scab(h.sc)).forEach(g=>r.parts.push({g}))}
 if(w>0){move(O,HI,get(O,HI),holster(r.sk,O,h,a,time),w,Z0,I3,.80);if(h.s){const L=C.offhand(a.hd);move(O,S2,get(O,S2),holster(r.sk,O,h.s,a,time),w,L.at,L.m,a.hd===92?.94:.80)}}
 return r};
/* ---------- 手 ---------- */
/* 空手跑：每個職業擺手的幅度不一樣 */
const RUN={sword:{},'':{},mage:{am:23,el:76,o:.30},guard:{am:26,el:86,o:.36},blade:{am:37,el:78,o:.32},star:{am:19,el:66,o:.36},weave:{am:25,el:82,o:.28}};
const REST={u:[.24,-.97,.02],f:[.10,-.96,.22],c:.30};
const mixA=(a,b,w)=>w<=0?a:{u:nz(V.mix(a.u,b.u,w)),f:nz(V.mix(a.f,b.f,w)),c:(a.c||0)+((b.c||0)-(a.c||0))*w};
/* kind：jog walk 其他（站著）；t 這一輪走到哪；look 造型編號 */
function arms(P,sh,kind,t,job,look){if(sh<=0||!P.ar)return P;const h=HOL[look]||HOL[3],Q=Object.assign({},P),f=ss(.35,1,sh),g=ss(0,.35,sh)*(1-ss(.58,1,sh)),F=P.free?P.free:kind==='jog'||kind==='walk'?PR.swing({K:P.K,ar:{}},t,kind==='jog'?RUN[job]||{}:PR.WALK).ar:{L:REST,R:REST};
 Q.ar={L:mixA(mixA(P.ar.L,F.L,f),Object.assign({c:1},h.r),g),R:mixA(P.ar.R,F.R,f)};if(h.s)Q.ar.R=mixA(Q.ar.R,Object.assign({c:.8},h.s.r),g);
 if(sh>.3){delete Q.sn;Q.wb=(Q.wb||0)*(1-f);if(Q.two)Q.two*=1-f}if(g>0){Q.K=P.K.slice();Q.K[8]+=(h.r===UP?-.10:.14)*g;Q.K[6]+=.05*g}Q.sh=sh;return Q}
mv.sheath={arms,HOL,RUN,IN:.42,OUT:.28,NOW:.10};
})();
