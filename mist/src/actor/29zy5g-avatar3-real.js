/* ===== 動漫立體人偶（五之二之四）：真人動作（先只給劍士，等年年看過再鋪到其他職業） =====
   走、慢跑、快跑的腿和身體用 29zy1c 的真人動作捕捉；擺手的方向和揮劍的兩隻手另外重做（照搬會夾在胸口）。REAL.on＝0 就回到原本算出來的動作，拿來做前後對照。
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
/* 擺手：什麼時候擺、擺多快用真人的，方向重新對過。真人跑步手肘很彎、前臂往內收，照搬到寬身體短手的小人身上，兩手會夾在胸口。
   ab 上臂平均往前幾度、am 前後擺放大幾倍、el 手肘平均彎幾度、ek 手肘開合留幾成、o 上臂往外張、i 前臂往內收 */
const FREE={run:{ab:-15,am:1.55,el:64,ek:.7,o:.36,i:.05},walk:{ab:-1,am:1.5,el:22,ek:.6,o:.24,i:.12}},HELD={run:{ab:-16,am:1.0,el:50,ek:.4,o:.38,i:.12},walk:{ab:0,am:1.0,el:24,ek:.5,o:.30,i:.12}};
const uz=x=>x<-Math.PI/2?x+Math.PI*2:x,ang2=(K,o)=>{const u=uz(Math.atan2(K[o+2],-K[o+1])),f=uz(Math.atan2(K[o+5],-K[o+4]));return[u/D,(f-u)/D]};
const AVG={};for(const id of['mwalk','mjog','mrun']){const c=C(id),m=[0,0,0,0];for(let i=0;i<c.n;i++){const K=mv.key(id,i/c.n),l=ang2(K,28),r=ang2(K,34);m[0]+=l[0]/c.n;m[1]+=l[1]/c.n;m[2]+=r[0]/c.n;m[3]+=r[1]/c.n}AVG[id]=m}
const arm=(K,o,m,q)=>{const[u,e]=ang2(K,o),th=q.ab+(u-m[0])*q.am,el=Math.max(8,q.el+(e-m[1])*q.ek),fw=cl((th-q.ab)/25,-1,1),a=th*D,b=(th+el)*D;return{u:nz([q.o,-Math.cos(a),Math.sin(a)]),f:nz([q.o-q.i*(1+.35*fw),-Math.cos(b),Math.sin(b)]),c:.9}};
function wrapP(K,hd,run){const P=mv.fromKey(K,hd,{c:.75}),q=run?plan(PR.JG):plan(0),m=AVG[q.a].map((v,i)=>lp(v,AVG[q.b][i],q.w)),k=run?'run':'walk';P.mc=1;P.free={L:arm(K,28,m,FREE[k]),R:arm(K,34,m.slice(2),FREE[k])};P.ar={L:hd?Object.assign(arm(K,28,m,HELD[k]),{c:1}):P.free.L,R:P.free.R};return P}
/* 手上有劍時：劍尖低低指向前下方，跟著手慢慢晃 */
function carry(P,d){const Q=M.T(E3(P.K[6],P.K[7],P.K[8])),z=P.ar.L.u[2];P.sd=nz(M.mv(Q,nz([d[0],d[1]+.10*z,d[2]])));return P}
const S=J.sword,ON=(n,f)=>{const o=old[n];S[n]=(t,hd)=>REAL.on?f(t,hd,o):o(t,hd)};
ON('walk',(t,hd)=>{const P=wrapP(gait(t,0),hd,0);return hd?carry(P,[.16,-.60,.78]):P});
ON('jog',(t,hd)=>{const P=wrapP(gait(t,PR.JG),hd,1);return hd?carry(P,[.20,-.42,.88]):P});
S.gaitL=g=>REAL.on?plan(g).L:PR.gaitL(g);
/* 揮劍：腰、胸的先後順序用真人的。兩隻手不能照搬：真人那段是雙手握長棍，小人頭大手短，照搬會縮在肚子前面、擋到臉。
   所以改成先決定「手要走過哪些點」，再算手肘。走的是一條連續的弧線，劍跟著手、手跟著腰。
   位置從肩膀算起，單位是整隻手的長度：[往外, 往上, 往前]；p 手肘朝哪邊；d 劍尖方向。R 是空著的手：往前平衡，出劍時收到腰邊 */
const ik=(h,p)=>{const a=.53,b=.47,l=Math.hypot(...h),r=cl(l,.22,.985),e=h.map(v=>v/l),x=(a*a+r*r-b*b)/(2*r),y=Math.sqrt(Math.max(0,a*a-x*x)),q=nz(p.map((v,i)=>v-e[i]*V.dot(p,e))),j=e.map((v,i)=>v*x+q[i]*y);return{u:nz(j),f:nz(e.map((v,i)=>v*r-j[i]))}};
/* 通過每一點都不停頓的曲線（頭尾速度是 0） */
const curve=(T,Y)=>{const n=T.length,m=Y.map((y,i)=>y.map((v,k)=>{if(!i||i===n-1)return 0;const a=(v-Y[i-1][k])/(T[i]-T[i-1]),b=(Y[i+1][k]-v)/(T[i+1]-T[i]);return a*b<=0?0:2*a*b/(a+b)}));return t=>{let i=0;while(i<n-2&&t>T[i+1])i++;const h=T[i+1]-T[i],u=cl((t-T[i])/h),u2=u*u,u3=u2*u;return Y[i].map((v,k)=>v*(2*u3-3*u2+1)+h*m[i][k]*(u3-2*u2+u)+Y[i+1][k]*(3*u2-2*u3)+h*m[i+1][k]*(u3-u2))}};
const trk=A=>{const T=A.map(q=>q[0]),h=curve(T,A.map(q=>q[1])),p=curve(T,A.map(q=>q[2])),d=A[0][3]&&curve(T,A.map(q=>q[3]));return t=>{const r=ik(h(t),p(t));if(d)r.d=nz(d(t));return r}};
const G0=[[.15,-.45,.70],[.7,-.7,-.2],[-.18,.72,.66]],GR=[[.20,-.68,.42],[.6,-.4,-.7]],HIPH=[[.24,-.56,.06],[.55,-.1,-.85]];
const CUT={
 /* 斜劈：劍從肩膀後上方，往前伸直，收到另一邊的腰前面 */
 sw0:{id:'mcut0',b:.30,L:trk([[0,...G0],[.18,[.46,.34,-.18],[1,-.35,-.1],[.30,.62,-.72]],[.28,[.42,.42,.28],[1,-.3,.0],[.22,.90,-.10]],[.38,[.06,.02,.96],[.8,-.6,0],[-.06,.22,.97]],[.53,[-.52,-.40,.56],[.5,-.7,.3],[-.84,-.26,.22]],[.82,[-.40,-.54,.58],[.5,-.7,.3],[-.74,-.46,.40]],[1,...G0]]),
  R:trk([[0,...GR],[.22,[.02,-.30,.68],[.7,-.7,0]],[.42,...HIPH],[.80,[.26,-.60,.00],[.55,-.1,-.85]],[1,...GR]])},
 /* 反手撩：從另一邊的腰，往外往上帶開 */
 sw1:{id:'mcut1',b:.35,L:trk([[0,[-.40,-.54,.58],[.5,-.7,.3],[-.74,-.46,.40]],[.18,[-.52,-.42,.44],[.5,-.7,.4],[-.84,-.30,-.10]],[.38,[.18,-.14,.94],[.6,-.8,0],[-.02,.12,.99]],[.54,[.78,.28,.40],[.4,-.9,-.1],[.74,.50,.10]],[.82,[.66,.10,.50],[.4,-.9,-.1],[.62,.66,.24]],[1,...G0]]),
  R:trk([[0,[.26,-.60,.00],[.55,-.1,-.85]],[.20,[.02,-.52,.48],[.7,-.5,-.3]],[.44,[.42,-.58,.02],[.5,-.2,-.8]],[.80,[.38,-.62,-.02],[.5,-.2,-.8]],[1,...GR]])},
 /* 雙手下劈：雙手把劍舉在肩膀旁邊（不擋臉），從正中間劈下去 */
 sw2:{id:'mcut2',b:.45,L:trk([[0,[.66,.10,.50],[.4,-.9,-.1],[.62,.66,.24]],[.22,[.34,.10,.34],[1,-.4,-.3],[.16,.88,-.44]],[.30,[.16,.24,.60],[1,-.5,0],[.04,.96,.06]],[.38,[-.20,-.06,.90],[.8,-.6,0],[-.02,.16,.98]],[.53,[-.26,-.56,.58],[.8,-.5,0],[-.03,-.38,.92]],[.80,[-.22,-.48,.66],[.8,-.5,0],[-.04,-.20,.97]],[1,...G0]]),
  R:trk([[0,[.38,-.62,-.02],[.5,-.2,-.8]],[.20,[-.44,-.14,.58],[.5,-.85,0]],[.38,[-.10,-.16,.88],[.8,-.6,0]],[.50,[-.10,-.58,.60],[.8,-.5,0]],[.76,[-.10,-.60,.56],[.8,-.5,0]],[1,...GR]])}};
for(const n in CUT){const q=CUT[n];ON(n,(t,hd,o)=>{const P=o(t,hd),k=mv.key(q.id,t),w=ss(0,.10,t)*(1-ss(.84,1,t))*q.b,K=P.K.slice();
 for(const i of[3,4,5,6,7,8])K[i]=lp(K[i],k[i],w);
 const L=q.L(t),R=q.R(t),Q=Object.assign({},P,{K,mc:1});Q.ar={L:{u:L.u,f:L.f,c:1},R:{u:R.u,f:R.f,c:.85}};Q.sd=L.d;Q.tw=K[8]/D;return Q})}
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
