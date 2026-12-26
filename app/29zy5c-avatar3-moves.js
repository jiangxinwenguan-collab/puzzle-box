/* ===== 動漫立體人偶（五之三）：探險用的動作。走路、慢跑、站著待命、三連斬、翻滾 =====
   每個函式回傳那一瞬間的姿勢。腳著地時往後推的速度＝人前進的速度，腳就不會在地上滑：
   走一輪前進 STEP.walk 公尺、慢跑一輪前進 STEP.jog 公尺（身高 1.7 公尺左右） */
(()=>{
const A=window.AV3_,PI2=Math.PI*2,sin=t=>Math.sin(PI2*t),cos=t=>Math.cos(PI2*t),lp=(a,b,w)=>a+(b-a)*w,fr=t=>t-Math.floor(t),D=Math.PI/180,la=(a,b,w)=>a.map((v,i)=>lp(v,b[i]===undefined?0:b[i],w));
/* 經過每個點的平滑曲線，頭尾相接 */
function loop(K,t){const n=K.length;let i=0;while(i<n-1&&t>=K[i+1][0])i++;const P=j=>{const q=((j%n)+n)%n,o=Math.floor(j/n);return[K[q][0]+o,K[q]]},[t0,a]=P(i-1),[t1,b]=P(i),[t2,c]=P(i+1),[t3,d]=P(i+2),h=t2-t1,u=(t-t1)/h,o=[];
  for(let k=1;k<b.length;k++){const m1=(c[k]-a[k])/(t2-t0)*h,m2=(d[k]-b[k])/(t3-t1)*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c[k]+(u3-u2)*m2)}return o}
/* 腳：s 是著地佔幾成，著地時等速往後，其他時間走曲線 */
const GA={walk:{s:.60,a:.36,b:-.40,T:1.02,K:[[.60,-.40,.085,38],[.72,-.23,.150,46],[.84,.12,.085,12],[.94,.37,.050,-16],[1,.36,.012,-15]]},
 jog:{s:.34,a:.27,b:-.44,T:.68,K:[[.34,-.44,.10,44],[.46,-.50,.33,82],[.62,-.10,.40,64],[.78,.34,.25,14],[.92,.40,.08,-10],[1,.27,.010,-8]]}};
function foot(g,p){p=fr(p);const{s,a,b,K}=g;if(p<s){const u=p/s,h=A.ss(.58,1,u),d=A.ss(0,.22,u);return[lp(a,b,u),lp(K[K.length-1][2],0,d)+K[0][2]*h,lp(K[K.length-1][3],0,d)+K[0][3]*h]}
  let i=0;while(i<K.length-2&&p>=K[i+1][0])i++;const vel=(b-a)/s,tan=j=>j===0?[vel,.35,120]:j===K.length-1?[vel,-.25,20]:[1,2,3].map(k=>(K[j+1][k]-K[j-1][k])/(K[j+1][0]-K[j-1][0])),h=K[i+1][0]-K[i][0],u=(p-K[i][0])/h,m=tan(i),n=tan(i+1),u2=u*u,u3=u2*u;return[1,2,3].map((k,q)=>(2*u3-3*u2+1)*K[i][k]+(u3-2*u2+u)*m[q]*h+(-2*u3+3*u2)*K[i+1][k]+(u3-u2)*n[q]*h)}
const STEP={walk:(GA.walk.a-GA.walk.b)/GA.walk.s,jog:(GA.jog.a-GA.jog.b)/GA.jog.s};
/* 手臂：th 上臂往前幾度（負的往後）、el 手肘彎幾度、o 往外張 */
const arm=(th,el,o=.16,i=.12,c=.35)=>({u:[o,-Math.cos(th*D),Math.sin(th*D)],f:[o-i-.12*Math.sin(el*D),-Math.cos((th+el)*D),Math.sin((th+el)*D)],c});
const base=hd=>{const P=Object.assign({},A.body.poseOf('idle',0,0));if(hd)P.hd=hd;P.gL=[0,0,0];P.gR=[0,0,0];return P};
const SD=[.18,.62,-.78];/* 平常劍尖朝後上方，扛在身後 */
function walk(t,hd){const P=base(hd),g=GA.walk,w=-cos(t);P.gL=foot(g,t);P.gR=foot(g,t+.5);P.gL[3]=P.gR[3]=-.03;P.dy=2.6-1.5*cos(2*(t-.30));P.sx=.016*sin(t+.02);P.pit=2.5;P.hy=5*w;P.tw=-6*w;P.hr=-1.6*sin(t+.02);P.ar={L:hd?arm(6+9*w,52,.20,.14,1):arm(2+24*w,20+9*w),R:arm(2-24*w,20-9*w)};P.sd=SD;P.hp=-1;return P}
function jog(t,hd){const P=base(hd),g=GA.jog,w=-cos(t-.02);P.gL=foot(g,t);P.gR=foot(g,t+.5);P.gL[3]=P.gR[3]=-.045;P.dy=3.6+3.3*cos(2*(t-.17));P.sx=.010*sin(t);P.pit=10;P.hy=8*w;P.tw=-11*w;P.hr=-2*sin(t);P.ar={L:hd?arm(-6+17*w,72+6*w,.24,.16,1):arm(-8+38*w,88+14*w,.18,.22,.8),R:arm(-8-38*w,88-14*w,.18,.22,.8)};P.sd=SD;P.hp=-3;return P}
function idle(t,hd){const P=base(hd);P.br=sin(t)*1.1;P.dy=1.2+.35*sin(t);P.pit=1.5+.5*sin(t-.1);P.sx=.006*sin(t*1-.2);P.gL=[.07,0,0,.035];P.gR=[-.06,0,0,.035];P.tw=-3;P.hy=-5;P.ar={L:hd?arm(4+1.5*sin(t-.1),50,.24,.14,1):arm(2,16),R:arm(-2+1.5*sin(t-.15),18,.20,.10)};P.sd=SD;return P}
/* ---------- 關鍵姿勢串起來的動作 ---------- */
const N=(u,f)=>({u,f,c:1});
const cut=(o)=>Object.assign({pit:0,tw:0,hy:0,hr:0,dy:3,hz:0,sx:0,hp:0,rol:0,rdy:0,gL:[0,0,0,.04],gR:[0,0,0,.04],L:N([.2,-.8,.2],[.0,-.4,.8]),R:N([.2,-.8,-.1],[-.05,-.6,.6]),sd:SD},o);
function blend(a,b,w,hd){const P=base(hd);for(const k of['pit','tw','hy','hr','dy','hz','sx','hp','rol','rdy'])P[k]=lp(a[k],b[k],w);P.gL=la(a.gL,b.gL,w);P.gR=la(a.gR,b.gR,w);P.sd=la(a.sd,b.sd,w);P.wb=(a.wb||0)+((b.wb||0)-(a.wb||0))*w;if(a.sn||b.sn)P.sn=la(a.sn||b.sn,b.sn||a.sn,w);P.ar={};for(const s of['L','R'])P.ar[s]={u:la(a[s].u,b[s].u,w),f:la(a[s].f,b[s].f,w),c:1};return P}
/* K＝[[時間, 姿勢, 到這個姿勢的快慢]]：o 先快後慢（揮出去）、s 慢起慢停 */
const E={o:u=>1-(1-u)**3,s:u=>u*u*(3-2*u),i:u=>u*u,l:u=>u};
const seq=K=>(t,hd)=>{t=Math.max(0,Math.min(1,t));let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],u=Math.min(1,(t-a[0])/(b[0]-a[0]));return blend(a[1],b[1],E[b[2]||'s'](u),hd)};
const RD=cut({gL:[.07,0,0,.05],gR:[-.10,0,0,.05],tw:-3,hy:-5,L:N([.24,-.95,.05],[.1,-.55,.80]),R:N([.2,-.95,-.05],[0,-.9,.3])});
/* 第一下：從外側上方斜斬到內側下方，另一腳往前踏 */
const c1=seq([[0,RD],[.24,cut({pit:-4,tw:38,hy:16,dy:4,hz:-.04,L:N([.75,.35,-.55],[.25,.9,-.35]),R:N([.25,-.7,.65],[-.4,-.1,.9]),sd:[.25,.55,-.85],gL:[-.22,.02,14,.06],gR:[.16,.05,-8,.05]}),'s'],[.40,cut({pit:14,tw:-26,hy:-14,dy:9,hz:.10,L:N([-.05,-.35,.95],[-.45,-.35,.85]),R:N([.45,-.75,-.5],[.2,-.6,-.1]),sd:[-.55,-.10,.85],gL:[-.40,.07,32,.06],gR:[.36,0,0,.05]}),'i'],[.54,cut({pit:17,tw:-44,hy:-20,dy:10,hz:.12,L:N([-.55,-.70,.55],[-.85,-.50,.25]),R:N([.5,-.7,-.55],[.3,-.6,-.2]),sd:[-.85,-.45,-.15],gL:[-.40,.08,34,.06],gR:[.36,0,0,.05]}),'o'],[.70,cut({pit:14,tw:-40,hy:-18,dy:8,hz:.10,L:N([-.5,-.72,.55],[-.8,-.5,.3]),R:N([.4,-.8,-.4],[.2,-.7,.0]),sd:[-.8,-.35,-.3],gL:[-.38,.07,32,.06],gR:[.36,0,0,.05]}),'s'],[1,RD,'s']]);
/* 第二下：從內側反手橫掃回來 */
const c2=seq([[0,RD],[.24,cut({pit:6,tw:-46,hy:-16,dy:6,hz:.02,L:N([-.65,-.35,.65],[-.85,.05,-.10]),R:N([.4,-.8,-.4],[.2,-.7,.0]),sd:[-.6,.35,-.75],gL:[-.16,.03,16,.06],gR:[.22,0,0,.05]}),'s'],[.40,cut({pit:12,tw:14,hy:8,dy:9,hz:.10,L:N([.15,-.10,1],[.25,-.05,1]),R:N([.4,-.7,-.4],[-.1,-.6,.3]),sd:[.35,.02,.95],gL:[.34,0,0,.05],gR:[-.36,.07,30,.06]}),'i'],[.55,cut({pit:8,tw:44,hy:18,dy:9,hz:.10,L:N([.95,.0,.05],[.95,.05,-.35]),R:N([.2,-.7,.6],[-.4,-.4,.7]),sd:[.75,.10,-.70],gL:[.34,0,0,.05],gR:[-.38,.08,32,.06]}),'o'],[.72,cut({pit:7,tw:38,hy:16,dy:8,hz:.08,L:N([.85,-.3,.0],[.75,-.15,-.1]),R:N([.2,-.75,.5],[-.35,-.5,.6]),sd:[.7,.2,-.70],gL:[.34,0,0,.05],gR:[-.36,.07,30,.06]}),'s'],[1,RD,'s']]);
/* 第三下：雙手舉過頭，跳一小步重重劈下 */
const c3=seq([[0,RD],[.16,cut({pit:10,dy:14,L:N([.2,-.6,.7],[-.25,.0,.9]),R:N([.2,-.6,.7],[-.3,.0,.9]),sd:[-.1,.8,.3],gL:[.05,0,0,.05],gR:[-.14,.02,10,.05]}),'s'],[.36,cut({pit:-13,dy:-15,hz:.04,L:N([.22,.85,.15],[-.25,.75,-.6]),R:N([.22,.85,.15],[-.25,.75,-.6]),sd:[-.05,-.05,-1],gL:[-.10,.20,34,.03],gR:[.14,.26,18,.03]}),'o'],[.50,cut({pit:28,dy:13,hz:.12,L:N([.10,-.30,.95],[-.25,-.65,.75]),R:N([.10,-.30,.95],[-.28,-.65,.75]),sd:[-.05,-.35,.95],gL:[-.38,.07,32,.05],gR:[.40,0,0,.05]}),'i'],[.72,cut({pit:30,dy:15,hz:.13,L:N([.10,-.50,.85],[-.25,-.8,.55]),R:N([.10,-.50,.85],[-.28,-.8,.55]),sd:[-.05,-.45,.9],gL:[-.38,.07,32,.05],gR:[.40,0,0,.05]}),'o'],[1,RD,'s']]);
/* 閃避：蹲低、往前翻一圈、順勢站起來 */
const TK=N([.25,-.45,.85],[-.25,-.55,.8]),roll=seq([[0,RD],[.16,cut({pit:38,dy:26,hp:18,L:N([.2,-.5,.9],[0,-.6,.8]),R:N([.2,-.5,.9],[0,-.6,.8]),gL:[-.10,.03,24,.03],gR:[.16,0,0,.03]}),'s'],[.34,cut({pit:74,dy:34,hp:34,rol:110,rdy:-.06,L:TK,R:TK,gL:[.20,.40,30,.02],gR:[.22,.42,30,.02]}),'l'],[.58,cut({pit:78,dy:36,hp:34,rol:268,rdy:.30,L:TK,R:TK,gL:[.22,.42,20,.02],gR:[.20,.40,20,.02]}),'l'],[.76,cut({pit:46,dy:32,hp:8,rol:360,L:N([.25,-.7,.6],[0,-.5,.85]),R:N([.25,-.7,.6],[0,-.6,.8]),gL:[.10,0,0,.03],gR:[-.16,.05,28,.03]}),'o'],[1,cut(Object.assign({},RD,{rol:360,dy:4,pit:8})),'s']]);
/* 兩個姿勢之間取 w：換動作時不會瞬間跳過去 */
const NUM=['pit','tw','hy','hr','dy','hz','sx','hp','rol','rdy','br','ln'];
function mix(a,b,w){if(w<=0)return a;if(w>=1)return b;const P=Object.assign({},b);if(a.K&&b.K){P.K=mixK(a.K,b.K,w);P.two=lp(a.two||0,b.two||0,w)}for(const k of NUM)P[k]=lp(a[k]||0,b[k]||0,w);P.gL=la(a.gL,b.gL,w);P.gR=la(a.gR,b.gR,w);P.sd=la(a.sd,b.sd,w);P.wb=(a.wb||0)+((b.wb||0)-(a.wb||0))*w;if(a.sn||b.sn)P.sn=la(a.sn||b.sn,b.sn||a.sn,w);P.ar={};for(const s of['L','R'])P.ar[s]={u:la(a.ar[s].u,b.ar[s].u,w),f:la(a.ar[s].f,b.ar[s].f,w),c:lp(a.ar[s].c,b.ar[s].c,w)};return P}
/* 三連斬：前一下的收尾直接接下一下的蓄力，中間不回到站姿。t 是秒 */
const TT={c1:.78,c2:.76,c3:1.08},CH=[[c1,0,.0,TT.c1],[c2,.52,.10,TT.c2],[c3,1.02,.06,TT.c3]],CEND=CH[2][1]+TT.c3*(1-CH[2][2]);
function combo(t,hd){let P=null;for(const[f,at,st,T]of CH){if(t<at)break;const q=f(st+(t-at)/T,hd),w=P?A.ss(0,.13,t-at):1;P=P?mix(P,q,w):q}return P}
/* ---------- 動作庫（29zy1b，專業動畫師做的） ----------
   一格 45 個數字：骨盆位置 3、骨盆角度 3、胸口角度 3、頭角度 3、左腳 8、右腳 8、左臂 6、右臂 6、劍的方向 3、整個人走了多遠 2 */
const CW=45,CC={};function clip(id){let c=CC[id];if(c)return c;const o=window.AVCLIP[id],q=o.d.split(','),f=new Float32Array(o.n*CW);let j=0;for(let k=0;k<CW;k++){let p=0;for(let i=0;i<o.n;i++){p+=+q[j++]||0;f[i*CW+k]=p/1000}}return CC[id]={t:o.t,n:o.n,loop:o.loop,v:o.v||0,f}}
/* 取第 u（0～1）的那一格，前後兩格平滑相接 */
function key(id,u){const c=clip(id),n=c.n,o=new Array(CW);u=c.loop?fr(u)*n:Math.max(0,Math.min(1,u))*(n-1);const i=Math.min(n-1,Math.floor(u)),w=u-i,j=c.loop?(i+1)%n:Math.min(n-1,i+1);for(let k=0;k<CW;k++){const a=c.f[i*CW+k];o[k]=a+(c.f[j*CW+k]-a)*w}return o}
const ANG=[3,4,5,6,7,8,9,10,11,15,16,23,24];
function mixK(a,b,w){const o=a.map((v,k)=>v+(b[k]-v)*w);for(const k of ANG){const d=b[k]-a[k];o[k]=a[k]+(d-PI2*Math.round(d/PI2))*w}return o}
/* 一格 → 姿勢。o.sd 指定劍的方向（胸口座標）、o.two 另一隻手握住劍柄幾成、o.arm 拿劍的手自然下垂幾成 */
function fromKey(K,hd,o={}){const P=base(hd),v=i=>[K[i],K[i+1],K[i+2]],P2=i=>[-K[i],K[i+1],K[i+2]];P.K=K;P.ar={L:{u:v(28),f:v(31),c:1},R:{u:P2(34),f:P2(37),c:o.c===undefined?.55:o.c}};P.sd=o.sd||v(40);P.two=o.two||0;P.tw=K[8]/D;P.hy=0;P.dy=-K[1]*80;return P}
/* 拿劍的手自然垂在身側，劍尖朝前下方；手只跟著步伐小幅擺動，劍才不會晃到臉前面。w 是垂下幾成 */
const E3=(p,r,y)=>A.M.mm(A.M.rot([1,0,0],p),A.M.mm(A.M.rot([0,0,1],r),A.M.rot([0,1,0],y)));
function carry(P,w=1,o={}){const K=P.K,low=o.low||0,sw=P.ar.L.u[2]*(o.k===undefined?.42:o.k),W=o.sd||[.14,-.64,.76],C=A.M.T(E3(K[6],K[7],K[8])),nz=A.V.nz,ch=v=>A.M.mv(C,v),u=nz(ch([.30,-.95,.02+sw])),f=nz(ch([.12,-.95,.24+sw*1.2])),d=nz(ch([W[0],W[1]-.10*sw,W[2]+.5*sw]));P.ar.L={u:nz(la(P.ar.L.u,u,w)),f:nz(la(P.ar.L.f,f,w)),c:1};P.sd=nz(la(P.sd,d,w));return P}
/* 走路和跑步之間可以連續調：g 0 走、1 全速跑，步伐和節奏一起變 */
const gait=(t,g)=>g<=0?key('walk',t):mixK(key('walk',t),key('jog',t),g),gaitT=g=>lp(clip('walk').t,clip('jog').t,g);
/* 前進速度（腿長的倍數／秒）：量腳貼地時往後推多快 */
const GV={};function gaitV(g){const k=g.toFixed(2);if(GV[k])return GV[k];const F=[],n=40;for(let i=0;i<n;i++)F.push(gait(i/n,g));const lo=Math.min(...F.map(K=>K[13]));let a=0,c=0;for(let i=0;i<n;i++)if(F[i][13]<lo+.03&&F[(i+1)%n][13]<lo+.03){a+=(F[i][14]-F[(i+1)%n][14])*n;c++}return GV[k]=a/Math.max(1,c)/gaitT(g)}
const JG=.42,pro={JG,gait,gaitT,gaitV,carry,
 walk:(t,hd)=>hd?carry(fromKey(gait(t,0),hd),1):fromKey(gait(t,0),0),
 jog:(t,hd)=>hd?carry(fromKey(gait(t,JG),hd),1,{k:.55}):fromKey(gait(t,JG),0),
 idle:(t,hd)=>hd?carry(fromKey(key('idle',t),hd),1,{k:.2}):fromKey(key('idle',t),0),
 guard:(t,hd)=>fromKey(key('guard',t),hd),
 /* 三連斬：第三下（一整段的四成到八成）兩隻手一起握 */
 combo:(t,hd)=>{const two=A.ss(.36,.42,t)*(1-A.ss(.70,.80,t)),K=key('combo',t),P=fromKey(K,hd,{two});if(two>0){const a=P.ar.L,q=.35*two;a.u=A.V.nz(la(a.u,[-.25,a.u[1],a.u[2]+.25],q));a.f=A.V.nz(la(a.f,[-.55,a.f[1],a.f[2]+.2],q))}const e=A.ss(.84,1,t);return e?carry(P,e,{k:.2}):P},
 roll:(t,hd)=>fromKey(key('roll',t),hd),hit:(t,hd)=>carry(fromKey(key('hit',t),hd),.6),down:(t,hd)=>fromKey(key('down',t),hd),cast:(t,hd)=>fromKey(key('cast',t),hd),dash:(t,hd)=>fromKey(key('dash',t),hd)};
A.moves={pro,clip,key,mixK,fromKey,mix,combo,CEND,walk,jog,idle,c1,c2,c3,roll,STEP,T:{walk:GA.walk.T,jog:GA.jog.T,idle:3.4,c1:TT.c1,c2:TT.c2,c3:TT.c3,roll:.66},cyc:{walk:1,jog:1,idle:1}};
})();
