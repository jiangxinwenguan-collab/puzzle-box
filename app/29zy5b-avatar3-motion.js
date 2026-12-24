/* ===== 動漫立體人偶（五之二）：連續動作。輸入姿勢名稱和秒數，回傳那一瞬間的姿勢（可以直接當 pose 丟給 AV3.render） =====
   以前每個動作只有兩格硬切；現在關節角度每一格都重算，換姿勢時用 mix() 從舊姿勢慢慢轉過去 */
(()=>{
const A=window.AV3_,{ss}=A,{poseOf,canon}=A.body,PI2=Math.PI*2,sin=(t,o=0)=>Math.sin(PI2*(t+o)),lp=(a,b,w)=>a+(b-a)*w,Z3=[0,0,0];
const arr=(a,b,w)=>a.map((v,i)=>lp(v,b[i],w));
/* 手肘彎曲變化大時，前臂從身體前面繞過去（人的手肘就是往前彎），不會穿過身體或瞬間翻面 */
function arm(a,b,w){a=canon(a);b=canon(b);const q=arr(a,b,w);q[4]+=.95*Math.sin(Math.PI*w)*ss(30,150,Math.abs(a[1]-b[1]));return q}
/* 兩個姿勢之間取 w（0～1） */
function mix(a,b,w){if(w<=0)return a;if(w>=1)return b;const P=Object.assign({},w<.5?a:b);for(const k of['e','b','m'])P[k]=(w<.5?a:b)[k];P.l=arm(a.l,b.l,w);P.r=arm(a.r,b.r,w);for(const k of['L','R','gL','gR'])P[k]=arr(a[k]||Z3,b[k]||Z3,w);for(const k of['dy','ln','tl','wk','br','sx','ak'])P[k]=lp(a[k]||0,b[k]||0,w);return P}
/* 活著的感覺：呼吸、重心和頭微微動。t 是 0～1 的一輪，頭尾相接 */
function life(P,t,k=1){P=Object.assign({},P);P.br=sin(t)*k;P.ln=(P.ln||0)+.35*k*sin(t,.15);P.tl=(P.tl||0)+.8*k*sin(t,-.12);for(const s of['l','r']){const q=canon(P[s]).slice();q[0]+=.7*k*sin(t,-.06);q[1]+=1.4*k*sin(t,-.14)*(q[1]<0?-1:1);P[s]=q}return P}
/* ---------- 走路：腳踩著地往後推、抬起來往前擺；手和腳左右相反 ---------- */
const ST=.58;
function foot(p){p-=Math.floor(p);if(p<ST){const u=p/ST,h=ss(.62,1,u);return[.24-.50*u,.015*(1-ss(0,.2,u))+.075*h,-14*(1-ss(0,.2,u))+34*h]}
  const v=(p-ST)/(1-ST),v2=v*v,v3=v2*v,m=-.5/ST*(1-ST);return[-.26*(2*v3-3*v2+1)+.24*(3*v2-2*v3)+m*(2*v3-3*v2+v),.075+(.015-.075)*ss(0,1,v)+.035*Math.sin(Math.PI*v)**2,34-48*ss(0,.9,v)]}
function walk(t,hd){const P=poseOf('idle',0,0),c=Math.cos(PI2*(t-.02)),W=k=>[8,4,0,.42*c*k,.27+.35*c*k];P.l=W(1);P.r=W(-1);if(hd){P.r=poseOf('walk',0,hd).r;P.hd=hd}P.wk=Math.cos(PI2*t);P.gL=foot(t);P.gR=foot(t+.5);P.dy=3.1+1.3*Math.cos(PI2*2*(t-.05));P.sx=.010*sin(t,-.04);P.tl=.8*sin(t,-.1);return P}
/* ---------- 節奏曲線：0～1 的一輪 → 兩個關鍵姿勢之間的比重 ---------- */
const beat=t=>{const q=.5-.5*Math.cos(PI2*t);return lp(q,q*q*(3-2*q),.35)};
const hit=t=>ss(.24,.48,t)*(1-ss(.58,1,t));/* 出手快、收手慢 */
/* 每個動作一輪幾秒（沒寫的依動作幅度算） */
const PER={發抖:.3,拍手:.52,拳擊:1.05,打鼓:.62,跑步:.66,冥想:4,打瞌睡:3,深蹲:1.9,伸懶腰:2.8,側邊伸展:3.2,划船:1.6,小鳥拍翅:.72,揮劍:1.05,投球:1.5,飛吻:1.9,擦眼淚:.7,指揮家:1.2,謝幕:2.4,彈吉他:.9,指著大笑:.6,招財貓:.9,大口吃:.9,施魔法:1.5,嚇唬你:1.2,揮揮手:.8,雙手掰掰:.8,跳一下:1.05,勝利跳躍:1.2,兔兔跳:.85,歡呼:.95,開合跳:.9};
const HIT={揮劍:1,投球:1,拳擊:1,飛吻:1},LIFE=3.2;
const feet=P=>Math.min((P.L||Z3)[1],0)+Math.min((P.R||Z3)[1],0);
function two(a,b,t,name){/* 其中一格是跳起來：蹲→騰空→落地緩衝，空中走拋物線 */
  if(HIT[name])return mix(a,b,hit(t));
  const la=a.L[1]<-3,ra=a.R[1]<-3,lb=b.L[1]<-3,rb=b.R[1]<-3;
  if(lb&&rb&&!la&&!ra&&b.dy<0){const u=(t-.26)/.46,air=u>0&&u<1?4*u*(1-u):0,arm_=ss(.10,.42,t)*(1-ss(.60,.95,t)),q=mix(a,b,arm_),pre=Math.sin(Math.PI*Math.min(1,t/.26))**2,land=t>.72?Math.sin(Math.PI*(t-.72)/.28)**2:0,P=Object.assign({},q);P.dy=lp(a.dy,b.dy,air)+pre*6+land*5;for(const s of['L','R'])P[s]=[lp(a[s][0],b[s][0],arm_),lp(a[s][1],b[s][1],air),lp(a[s][2],b[s][2],arm_)];return P}
  const w=beat(t),P=mix(a,b,w);
  /* 左右腳輪流抬：一腳先放下，另一腳才抬起來 */
  if(la!==lb||ra!==rb){const wa=ss(.42,1,1-w),wb=ss(.42,1,w);if(w>0&&w<1)for(const s of['L','R'])P[s]=[P[s][0],a[s][1]*wa+b[s][1]*wb,P[s][2]];P.dy=Math.max(P.dy,0)+1.2+2*(1-wa-wb)}return P}
const key=(o,hd)=>Object.assign(poseOf('idle',0,hd),o);
/* 一輪幾秒 */
function period(pose){if(pose==='walk')return 1.04;if(pose==='wave')return .9;if(pose==='cheer')return .95;if(pose==='atk')return 1.15;
  if(pose.startsWith('act:')){const r=(window.AVACT||[])[+pose.slice(4)|0];if(r&&r[3]){if(PER[r[0]])return PER[r[0]];const a=poseOf(pose,0,0),b=poseOf(pose,1,0);let d=0;for(const s of['l','r']){const x=canon(a[s]),y=canon(b[s]);d=Math.max(d,Math.abs(x[0]-y[0]),Math.abs(x[1]-y[1]))}return Math.min(1.6,.8+d/220)}}return LIFE}
/* 一輪裡的第 t（0～1）瞬間。hd 是手上拿的東西 */
function cyc(pose,t,hd){t-=Math.floor(t);if(pose==='walk')return walk(t,hd);if(pose==='wave')return Object.assign(mix(poseOf(pose,0,hd),poseOf(pose,1,hd),beat(t)),{tl:3+1.2*sin(t,-.1),br:.5*sin(t)});
  if(pose==='cheer')return two(key({l:[104,142],r:[104,142],m:1},hd),Object.assign(poseOf(pose,0,hd),{dy:-7,L:[1,-7,1],R:[1,-7,1]}),t,'');
  if(pose==='atk')return mix(key({l:[24,-135,9],r:[30,-110,8],L:[6,0,0],R:[5,0,0],dy:3,ln:-2,b:4},hd),poseOf(pose,0,hd),hit(t));
  if(pose.startsWith('act:')){const r=(window.AVACT||[])[+pose.slice(4)|0];if(r&&r[3])return two(poseOf(pose,0,hd),poseOf(pose,1,hd),t,r[0])}
  return life(poseOf(pose,0,hd),t,pose==='hurt'?.4:1)}
const at=(pose,sec,hd)=>cyc(pose,sec/period(pose),hd);
A.motion={mix,cyc,at,period,life};
})();
