/* ===== 共用的走、跑、騰空動作 GAIT（資料 GAITD 在 26q8-gait-data.js，由 tools/motion/run_cycle.py 產生） =====
   單位是運動會選手的身材（腿長 .865、臂長 .55、腳踝離地 .08），其他角色自己縮放；面向 +z，右邊 +x。
   GAIT.at(相位 0～1, [走,慢跑,快跑,起跑] 比重)→{hy 髖高, hz, lean 前傾, tw 肩轉, py 骨盆轉, side, r, l}；r、l＝{f 腳踝[x,y,z], p 腳尖下壓, a 手腕相對肩膀[x,y,z]}。左腳 0 落地、右腳 .5。
   GAIT.sp(速度 0～1)→比重（0.15 以下走路、.38 慢跑、.85 以上快跑）；GAIT.air(0 離地～1 落地)：同樣格式，腳的高度相對髖部。
   GAIT.cyc(比重)→一圈幾公尺；GAIT.hz(速度,全速,腿長)→每秒幾圈；GAIT.ju(垂直速度, 起跳速度)→騰空進度。
   GAIT.arm(手腕)→[上臂方向,前臂方向]；GAIT.leg(髖高,腳)→[大腿往前幾度,膝蓋彎幾度]（弧度）。 */
const GAIT=(()=>{const TAU=Math.PI*2,KS=['walk','jog','fast','drive'],H=GAITD.H,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const side=(v,i,x)=>({f:[x*v(i),v(i+1),v(i+2)],p:v(i+3),a:[x*v(i+4),v(i+5),v(i+6)]}),all=(c,r,l)=>({hy:c(0),hz:c(1),lean:c(2),tw:c(3),py:c(4),side:c(5),r:side(r,7,1),l:side(l,7,-1)});
const at=(ph,W)=>{const q=(ph+.5)*TAU,C=[],S=[];for(let k=1;k<=H;k++){C[k]=Math.cos(k*q);S[k]=Math.sin(k*q)}
  /* h：另一邊晚半圈，奇數諧波變號 */const ev=h=>i=>{let y=0;for(let j=0;j<4;j++){if(!W[j])continue;const c=GAITD[KS[j]][i];let e=c[0];for(let k=1;k<=H;k++)e+=(h&&k&1?-1:1)*(c[2*k-1]*C[k]+c[2*k]*S[k]);y+=e*W[j]}return y/1e4};return all(ev(0),ev(0),ev(1))};
const air=u=>{const A=GAITD.air,x=Math.min(1,Math.max(0,u))*(A.length-1),i=Math.min(A.length-2,x|0),w=x-i,v=j=>(A[i][j]+(A[i+1][j]-A[i][j])*w)/1e4;return all(v,v,j=>v(j+7))};
const sp=s=>{const a=sm(.15,.38,s),b=sm(.38,.85,s);return[1-a,a*(1-b),a*b,0]};
/* 兩節骨頭：手肘朝外後下方 */
const arm=a=>{const U=.285,F=.265,x=a[0]<0?-1:1;let L=Math.hypot(...a)||1e-4;const e=a.map(v=>v/L);L=Math.min(L,.548);const d=(U*U-F*F+L*L)/(2*L),h=Math.sqrt(Math.max(0,U*U-d*d));let p=[x*.45,-.35,-1];const k=p[0]*e[0]+p[1]*e[1]+p[2]*e[2];p=p.map((v,i)=>v-k*e[i]);const n=Math.hypot(...p)||1,el=e.map((v,i)=>(v*d+p[i]/n*h)/U);return[el,e.map((v,i)=>(v*L-el[i]*U)/F)]};
const leg=(hy,f,hz=0)=>{const A=.435,B=.43,y=hy-.04-f[1],z=f[2]-hz,L=Math.min(.862,Math.hypot(y,z)),c=Math.acos((A*A+L*L-B*B)/(2*A*L));return[Math.atan2(z,y)+c,Math.PI-Math.acos((A*A+B*B-L*L)/(2*A*B))]};
/* 一圈跑幾公尺（腿長 .865 時）：步伐照這個轉，腳才不會滑 */const cyc=W=>1.4*W[0]+2.29*W[1]+4.2*W[2]+3.35*W[3];
/* 速度 v（公尺/秒）、全速 m、腿長 L → 每秒幾圈 */const hz=(v,m,L)=>v/(cyc(sp(v/m))*L/.865);
/* 垂直速度 → 騰空進度 */const ju=(vy,v0)=>Math.min(1,Math.max(0,.5-vy/v0*.5));
return{at,air,sp,cyc,hz,ju,arm,leg,sm}})();
window.GAIT=GAIT;
