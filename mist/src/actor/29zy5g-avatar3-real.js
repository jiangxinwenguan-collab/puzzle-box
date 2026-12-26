/* ===== 動漫立體人偶（五之二之四）：真人動作（先只給劍士，等年年看過再鋪到其他職業） =====
   走、慢跑、快跑、三下揮劍換成 29zy1c 的真人動作捕捉。REAL.on＝0 就回到原本算出來的動作，拿來做前後對照。
   P.mc：這個姿勢來自真人動作，播放器（29zy5f）少加一點彈簧，收劍（29zy9i）直接用真人擺手。 */
(()=>{
const A=window.AV3_,{ss,V,M}=A,mv=A.moves,PR=mv.pro,J=mv.job,nz=V.nz,D=Math.PI/180,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,w)=>a+(b-a)*w,old=Object.assign({},J.sword),C=mv.clip;
const E3=(p,r,y)=>M.mm(M.rot([1,0,0],p),M.mm(M.rot([0,0,1],r),M.rot([0,1,0],y)));
const REAL={on:1,old};
/* 速度（每秒幾個腿長）→ 用哪一段、步幅放大幾倍。快慢的差別一半給步幅、一半給步頻，才不會像快轉 */
const L=id=>C(id).v*C(id).t,plan=g=>{if(g<=0)return{a:'mwalk',b:'mwalk',w:0,k:1,L:L('mwalk')};const v=1.7+4.6*g,w=cl((v-C('mjog').v)/(C('mrun').v-C('mjog').v)),v0=lp(C('mjog').v,C('mrun').v,w),k=cl(Math.sqrt(v/v0),.72,1.14);return{a:'mjog',b:'mrun',w,k,L:lp(L('mjog'),L('mrun'),w)*k}};
const SOLE=p=>{const c=Math.cos(p),s=Math.sin(p);return(.060*c+.0275*s+Math.hypot(.0946*s,.0095*c)-.0695)/.45};
function gait(t,g){const q=plan(g),K=mv.mixK(mv.key(q.a,t),mv.key(q.b,t),q.w),run=g>0;/* 大頭短腿的人起伏要小一點，才不會像往下蹲 */const m=run?-.035:-.012;K[1]=m+(K[1]-lp(MY[q.a],MY[q.b],q.w))*(run?.72:.9);
 for(const o of[12,20]){K[o+2]*=q.k;K[o]*=run?.85:1;K[o+1]=Math.max(K[o+1],SOLE(K[o+3]))}return K}
const MY={};for(const id of['mwalk','mjog','mrun']){const c=C(id);let s=0;for(let i=0;i<c.n;i++)s+=c.f[i*45+1];MY[id]=s/c.n}
const wrapP=(K,hd)=>{const P=mv.fromKey(K,hd,{c:.75});P.mc=1;P.free={L:P.ar.L,R:P.ar.R};return P};
/* 手上有劍時：肩膀照真人擺，手肘放鬆一點，劍尖低低指向前下方，跟著手慢慢晃 */
function carry(P,el,d){const K=P.K,Q=M.T(E3(K[6],K[7],K[8])),a=P.ar.L,z=a.u[2],c=v=>M.mv(Q,v);P.ar.L={u:nz(V.mix(a.u,c(nz([.32,-.92,.02+.45*z])),.55)),f:nz(V.mix(a.f,c(nz([.16,-.80,el+.45*z])),.75)),c:1};P.sd=nz(c([d[0],d[1]+.10*z,d[2]]));return P}
const S=J.sword,ON=(n,f)=>{const o=old[n];S[n]=(t,hd)=>REAL.on?f(t,hd,o):o(t,hd)};
ON('walk',(t,hd)=>{const P=wrapP(gait(t,0),hd);return hd?carry(P,.30,[.16,-.60,.78]):P});
ON('jog',(t,hd)=>{const P=wrapP(gait(t,PR.JG),hd);return hd?carry(P,.62,[.24,-.40,.88]):P});
S.gaitL=g=>REAL.on?plan(g).L:PR.gaitL(g);
/* 揮劍：腰、胸、頭、兩手的先後順序用真人的，跨步沿用原本的（真人是站在原地揮）。am 動作放大幾倍，小小的人才看得清楚 */
/* [哪一段, 放大, 彎腰留幾成, 劍的方向用原本的幾成] */const CUT={sw0:['mcut0',1.1,.72,.6],sw1:['mcut1',1.8,1,.3],sw2:['mcut2',1.2,.8,.65]};
for(const n in CUT){const[id,am,bow,sw]=CUT[n];ON(n,(t,hd,o)=>{const P=o(t,hd),k=mv.key(id,t),k0=mv.key(id,.38),w=ss(0,.10,t)*(1-ss(.84,1,t)),K=P.K.slice();
 for(const i of[3,4,5,6,7,8,9,10,11]){const x=(k0[i]+(k[i]-k0[i])*am)*(i===6||i===3?bow:1);K[i]=lp(K[i],x,i>8?w*.3:w)/* 眼睛盯著對手，頭不跟著甩過去 */}K[1]=lp(K[1],Math.min(.0,K[1]*.6+k[1]*.6),w);
 /* 雙手高舉時，大頭會被手臂擋住，舉起來那段混一點原本的手 */const h=n==='sw2'?w*(1-.6*(1-ss(.24,.36,t))):w,v=i=>[k[i],k[i+1],k[i+2]],r=i=>[-k[i],k[i+1],k[i+2]],Q=Object.assign({},P,{K,mc:1});
 Q.ar={L:{u:nz(V.mix(P.ar.L.u,v(28),h)),f:nz(V.mix(P.ar.L.f,v(31),h)),c:1},R:{u:nz(V.mix(P.ar.R.u,r(34),h)),f:nz(V.mix(P.ar.R.f,r(37),h)),c:P.ar.R.c}};Q.sd=nz(V.mix(P.sd,v(40),w*(1-sw)));Q.tw=K[8]/D;return Q})}
/* 站：兩腳平均踩、骨盆和肩膀放正，只留真人站著時的細小晃動和左右看。以前重心全壓一隻腳，小人看起來像歪一邊 */
const feet=(K,x,zL,zR,y)=>{for(const[o,k,z]of[[12,1,zL],[20,-1,zR]]){K[o]=k*x;K[o+1]=0;K[o+2]=z;K[o+3]=0;K[o+4]=k*y;K[o+5]=k*Math.sin(y);K[o+6]=0;K[o+7]=Math.cos(y)}return K};
const HANG={u:[.23,-.97,.03],f:[.11,-.96,.24]};
ON('idle',(t,hd)=>{const m=mv.key('mstill',t),K=feet(mv.key('idle',0).slice(),.080,.018,-.018,12*D);for(let i=0;i<12;i++)K[i]=0;K[0]=cl(m[0]*.8,-.035,.035);K[1]=-.006;K[2]=.02+cl(m[2]*.6,-.02,.02);for(const i of[4,7,10])K[i]=m[i]*.6;for(const i of[5,8])K[i]=m[i]*.6;K[6]=1.5*D+m[6]*.7;K[9]=-1*D+m[9]*.5;K[11]=cl(m[11]*.55,-.42,.42);
 const P=mv.fromKey(K,hd,{c:.35});P.mc=1;const b=.018*Math.sin(t*Math.PI*6);P.br=1.1*Math.sin(t*Math.PI*6);P.ar={L:{u:nz([HANG.u[0]+b,HANG.u[1],HANG.u[2]]),f:nz(HANG.f),c:hd?1:.3},R:{u:nz([HANG.u[0]+b,HANG.u[1],HANG.u[2]]),f:nz(HANG.f),c:.3}};P.sd=nz([.14,-.62,.77]);P.ex='normal';return P});
/* 備戰：前後腳站開沒變，身體不再往旁邊倒 */
ON('guard',(t,hd,o)=>{const P=o(t,hd),K=P.K=P.K.slice();K[0]=(K[12]+K[20])/2+(K[0]-(K[12]+K[20])/2)*.3;for(const i of[4,7,10])K[i]*=.2;return P});
{const T=S.T.idle,G=C('mstill').t;Object.defineProperty(S.T,'idle',{get:()=>REAL.on?G:T,enumerable:true,configurable:true})}
/* 騎：坐在鞍上、兩腿跨開、膝蓋往前、雙手拉韁繩。ph 是坐騎的步伐，跑的時候屁股會離開鞍一點，上身往前壓、頭保持穩。low 是腳要多抬高（矮的坐騎腳才不會插進地裡） */
S.ride=(ph,go,low,hd)=>{const s=Math.abs(Math.sin(ph)),c=Math.sin(ph*2),K=new Array(45).fill(0);K[1]=(.02+.055*s)*go;K[2]=-.02+.03*c*go;K[3]=(3+7*go+2*c*go)*D;K[6]=(4+11*go-3*c*go)*D;K[9]=-(2+7*go-1.5*c*go)*D;
 const y=Math.max(.27,low);for(const[o,k]of[[12,1],[20,-1]]){K[o]=k*.30;K[o+1]=y+.012*c*go;K[o+2]=.10;K[o+3]=-6*D;K[o+4]=k*18*D;K[o+5]=k*.55;K[o+6]=.05;K[o+7]=.84}K[41]=-.6;K[42]=.8;
 const P=mv.fromKey(K,hd,{c:1}),q=.05*c*go,a={u:nz([.24,-.90,.34+q]),f:nz([-.22,-.16+q,.96]),c:1};P.ar={L:a,R:{u:a.u,f:a.f,c:1}};P.sd=nz([.2,-.5,.8]);P.mc=1;P.ex='normal';return P};
mv.real=REAL;
})();
