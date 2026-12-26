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
function fromKey(K,hd,o={}){K=raise(K,o.up||0);const P=base(hd),v=i=>[K[i],K[i+1],K[i+2]],P2=i=>[-K[i],K[i+1],K[i+2]];P.K=K;P.ar={L:{u:v(28),f:v(31),c:1},R:{u:P2(34),f:P2(37),c:o.c===undefined?.55:o.c}};P.sd=o.sd||v(40);P.two=o.two||0;P.tw=K[8]/D;P.hy=0;P.dy=-K[1]*80;return P}
/* 拿劍的手自然垂在身側，劍尖朝前下方；手只跟著步伐小幅擺動，劍才不會晃到臉前面。w 是垂下幾成 */
const E3=(p,r,y)=>A.M.mm(A.M.rot([1,0,0],p),A.M.mm(A.M.rot([0,0,1],r),A.M.rot([0,1,0],y)));
function carry(P,w=1,o={}){const K=P.K,low=o.low||0,sw=P.ar.L.u[2]*(o.k===undefined?.42:o.k),W=o.sd||[.14,-.64,.76],C=A.M.T(E3(K[6],K[7],K[8])),nz=A.V.nz,ch=v=>A.M.mv(C,v),u=nz(ch([.30,-.95,.02+sw])),f=nz(ch([.12,-.95,.24+sw*1.2])),d=nz(ch([W[0],W[1]-.10*sw,W[2]+.5*sw]));P.ar.L={u:nz(la(P.ar.L.u,u,w)),f:nz(la(P.ar.L.f,f,w)),c:1};P.sd=nz(la(P.sd,d,w));return P}
/* ---------- 走和跑的步伐 ----------
   動作庫的慢跑是給長腿寫實比例跳著跑用的：一步之間骨盆上下差了腿長的四分之一、膝蓋最多彎到 60 幾度，
   套在短腿大頭的人身上，再配遊戲裡的速度，看起來就是一直往下蹲、慢動作。所以腿改成照下面的數字算：
   膝蓋角度參考跑者的量測（著地約 11 度、撐地時最多約 40 度，PMC7872453），骨盆上下起伏不超過腿長的 6%。
   d 一隻腳著地佔幾成、a／b 著地時腳底從前面多遠踩到後面多遠、pc／pt 著地和離地時腳尖抬多少、h 骨盆高度（著地、撐地、離地、騰空）、
   K 離地後那隻腳的路線 [離地到著地的幾成, 前後, 高度, 腳尖往下幾度]。長度都是腿長的倍數 */
const GP={w:{d:.60,a:.30,b:.50,pc:-12,pt:38,h:[.962,.984,.968,.960],K:[[.25,-.32,.15,46],[.50,-.02,.13,18],[.77,.25,.065,-8]]},
 j:{d:.42,a:.25,b:.42,pc:-7,pt:38,h:[.958,.955,.978,.990],K:[[.24,-.36,.24,60],[.50,-.05,.24,34],[.77,.23,.12,4]]},
 r:{d:.29,a:.29,b:.60,pc:-8,pt:46,h:[.955,.948,.984,1.004],K:[[.24,-.58,.38,82],[.50,-.10,.40,56],[.77,.33,.24,10]]}};
/* 鞋底最低點：腳尖往下（或往上）p 度時，腳踝要抬多高鞋子才剛好貼地；tz 是用前腳掌踮起來時腳踝往前移多少 */
const SOLE=(p,k=.45)=>{const c=Math.cos(p*D),s=Math.sin(p*D);return(.060*c+.0275*s+Math.hypot(.0946*s,.0095*c)-.0695)/k},SHIFT=(p,k=.45)=>p>0?(.085-.085*Math.cos(p*D)+.070*Math.sin(p*D))/k:0;
const herm=(p0,p1,m0,m1,h,u)=>{const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*p0+(u3-2*u2+u)*m0*h+(-2*u3+3*u2)*p1+(u3-u2)*m1*h};
const mixG=(a,b,w)=>w<=0?a:w>=1?b:{d:lp(a.d,b.d,w),a:lp(a.a,b.a,w),b:lp(a.b,b.b,w),pc:lp(a.pc,b.pc,w),pt:lp(a.pt,b.pt,w),h:la(a.h,b.h,w),K:a.K.map((q,i)=>la(q,b.K[i],w))};
function stepFoot(G,p){p=fr(p);const pit=u=>u<.16?G.pc*(1-A.ss(0,.16,u)):G.pt*A.ss(.48,1.06,u)/A.ss(.48,1.06,1),gr=u=>{const q=pit(u);return[lp(G.a,-G.b,u)+SHIFT(q),SOLE(q),q]};if(p<G.d)return gr(p/G.d);
  const T=1-G.d,u=(p-G.d)/T,e=.02,o0=gr(1),oa=gr(1-e),c0=gr(0),ca=gr(e),v0=o0.map((v,i)=>(v-oa[i])/(e*G.d)*T),v1=c0.map((v,i)=>(ca[i]-v)/(e*G.d)*T),L=[[0,...o0],...G.K,[1,...c0]];/* 落地前腳先跟著地面往後走一點，落下去才不會頓 */v0[1]=Math.min(v0[1],1.6);v1[1]=-.25;v0[2]=Math.min(v0[2],220);v1[2]=0;
  let i=0;while(i<L.length-2&&u>=L[i+1][0])i++;const tan=j=>j===0?v0:j===L.length-1?v1:[1,2,3].map(k=>(L[j+1][k]-L[j-1][k])/(L[j+1][0]-L[j-1][0])),h=L[i+1][0]-L[i][0],w=(u-L[i][0])/h,m=tan(i),n=tan(i+1),r=[1,2,3].map(k=>herm(L[i][k],L[i+1][k],m[k-1],n[k-1],h,w));r[1]=Math.max(r[1],SOLE(r[2])+.004);return r}
/* 骨盆高度：半輪一次，著地後微微下沉、推出去時升起來 */
const hipY=(G,t)=>{const p=fr(t*2)/2,q=G.d<.5?[[0,G.h[0]],[G.d*.40,G.h[1]],[G.d,G.h[2]],[(G.d+.5)/2,G.h[3]]]:[[0,G.h[0]],[.14,lp(G.h[0],G.h[1],.62)],[.30,G.h[1]],[.42,G.h[2]]];return loop(q.map(([a,b])=>[a*2,b]),p*2)[0]-1};
const FX=.030;/* 跑的時候兩腳往中線靠一點 */
function gait(t,g){const G=g<=0?GP.w:mixG(GP.j,GP.r,g),w=g<=0?0:g,K=new Array(CW).fill(0),run=g>0;K[1]=hipY(G,t);K[2]=run?.02+.03*w:.01;K[3]=(run?3+3*w:1)*D;K[6]=(run?7+6*w:2.5)*D;K[9]=-(run?6+4*w:2)*D;
  for(const[o,k,q]of[[12,1,t+.5],[20,-1,t]]){const[z,y,p]=stepFoot(G,q),yw=k*(run?.05:.12);K[o]=-k*(run?FX:FX*.5);K[o+1]=y;K[o+2]=z+K[2];K[o+3]=p*D;K[o+4]=yw;K[o+5]=Math.sin(yw);K[o+7]=Math.cos(yw)}
  /* 手臂先給空手自然擺動，職業再改 */const P=swing({K,ar:{L:{},R:{}}},t,run?{}:WALK);for(const[o,s,k]of[[28,'L',1],[34,'R',-1]])for(let i=0;i<3;i++){K[o+i]=P.ar[s].u[i]*(i?1:k);K[o+3+i]=P.ar[s].f[i]*(i?1:k)}K[41]=-.6;K[42]=.8;return K}
/* 走跑的手：th 上臂平均往前幾度、am 前後擺幾度、el 手肘彎幾度、ea 往前擺時再多彎幾度、o 往外張、i 前臂往內收。方向以人的前方為準，再換成胸口座標 */
const WALK={th:3,am:15,el:22,ea:8,o:.24,i:.10},RUNA={th:-14,am:31,el:84,ea:12,o:.26,i:.40};
function swing(P,t,q={},side='LR'){q=Object.assign({},RUNA,q);const C=A.M.T(E3(P.K[6],P.K[7],P.K[8]));for(const s of side){const k=s==='L'?1:-1,c=k*cos(t-.03),c2=k*cos(t-.07),th=q.th+q.am*c,e=th+q.el+q.ea*c2,v=x=>{const r=A.M.mv(C,nz3([x[0]*k,x[1],x[2]]));return[r[0]*k,r[1],r[2]]};P.ar[s]={u:v([q.o,-Math.cos(th*D),Math.sin(th*D)]),f:v([q.o-q.i*(.75+.45*Math.max(0,c2)),-Math.cos(e*D),Math.sin(e*D)]),c:q.c===undefined?.75:q.c}}return P}
const nz3=v=>A.V.nz(v);
/* 一輪前進幾個腿長、一輪幾秒、每秒前進幾個腿長。人越矮步子越快，不會慢動作 */
const gaitL=g=>{const G=g<=0?GP.w:mixG(GP.j,GP.r,g);return(G.a+G.b)/G.d},gaitT=g=>g<=0?1.10:lp(.74,.54,g),gaitV=g=>gaitL(g)/gaitT(g);
/* 站太低就扶起來：在兩腳不動的前提下，算骨盆最高能到哪裡（膝蓋留約 20 度），往上靠 up 成 */
const UP=.982;function raise(K,up){if(!up)return K;const r=o=>K[o+1]+Math.sqrt(Math.max(.05,UP*UP-(Math.abs(K[o]-K[0])+.03)**2-(K[o+2]-K[2])**2))-1,a=r(12),b=r(20),m=-Math.log(Math.exp(-24*a)+Math.exp(-24*b))/24+.026,e=m-K[1];if(e<=0)return K;K=K.slice();K[1]+=up*Math.min(.34,e);return K}
const JG=.62,pro={JG,WALK,gait,gaitL,gaitT,gaitV,swing,raise,carry,
 walk:(t,hd)=>hd?carry(fromKey(gait(t,0),hd),1):fromKey(gait(t,0),0),
 jog:(t,hd)=>hd?carry(fromKey(gait(t,JG),hd),1,{k:.55}):fromKey(gait(t,JG),0),
 idle:(t,hd)=>hd?carry(fromKey(key('idle',t),hd),1,{k:.2}):fromKey(key('idle',t),0),
 guard:(t,hd)=>fromKey(key('guard',t),hd,{up:.95}),
 /* 三連斬：第三下（一整段的四成到八成）兩隻手一起握 */
 combo:(t,hd)=>{const two=A.ss(.36,.42,t)*(1-A.ss(.70,.80,t)),K=key('combo',t),P=fromKey(K,hd,{two,up:.75});if(two>0){const a=P.ar.L,q=.35*two;a.u=A.V.nz(la(a.u,[-.25,a.u[1],a.u[2]+.25],q));a.f=A.V.nz(la(a.f,[-.55,a.f[1],a.f[2]+.2],q))}const e=A.ss(.84,1,t);return e?carry(P,e,{k:.2}):P},
 roll:(t,hd)=>fromKey(key('roll',t),hd),hit:(t,hd)=>carry(fromKey(key('hit',t),hd,{up:.5}),.6),down:(t,hd)=>fromKey(key('down',t),hd),cast:(t,hd)=>fromKey(key('cast',t),hd),dash:(t,hd)=>fromKey(key('dash',t),hd)};
A.moves={pro,clip,key,mixK,fromKey,mix,combo,CEND,walk,jog,idle,c1,c2,c3,roll,STEP,T:{walk:GA.walk.T,jog:GA.jog.T,idle:3.4,c1:TT.c1,c2:TT.c2,c3:TT.c3,roll:.66},cyc:{walk:1,jog:1,idle:1}};
})();
