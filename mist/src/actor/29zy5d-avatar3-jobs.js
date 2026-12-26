/* ===== 動漫立體人偶（五之五）：職業動作。守燈劍士、霧行法師 =====
   底子是專業動作庫的一段（腳和身體），手、武器和重心照職業另外擺。
   用法：AV3_.moves.job.sword.combo(t, 手持物) 回傳那一瞬間的姿勢；t 是 0～1，整段多久看 .T（秒）。
   武器打到東西的時間點在 .at（0～1），特效和傷害照它放。P.yaw 是整個人多轉幾度（旋風斬）。 */
(()=>{
const A=window.AV3_,{V,M,ss}=A,nz=V.nz,D=Math.PI/180,mv=A.moves,PR=mv.pro,key=mv.key,lp=(a,b,w)=>a+(b-a)*w,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),S1=t=>Math.sin(t*Math.PI*2);
const E3=(p,r,y)=>M.mm(M.rot([1,0,0],p),M.mm(M.rot([0,0,1],r),M.rot([0,1,0],y)));
/* 站直：動作庫的人比較前傾，大頭身體會像駝背。up 把上身往後扶幾度、k 前傾留幾成，頭保持看前面 */
function tall(K,up=5,k=.55,look=-3){K=K.slice();K[6]=(K[6]>0?K[6]*k:K[6])-up*D;K[3]=K[3]>0?K[3]*lp(k,1,.4):K[3];K[9]=K[9]*.35+look*D;return K}
/* 手和武器：方向都用「人面對的方向」來寫 [往外, 往上, 往前]，再換成胸口座標，身體怎麼轉手都不會跑掉 */
function hold(P,o,w=1){const K=P.K,C=M.T(E3(K[6],K[7],K[8]));
  for(const[s,k]of[['L',1],['R',-1]]){const q=o[s];if(!q)continue;const c=v=>{const r=M.mv(C,nz([v[0]*k,v[1],v[2]]));return[r[0]*k,r[1],r[2]]},a=P.ar[s],W=w*(q.w===undefined?1:q.w);P.ar[s]={u:nz(V.mix(a.u,c(q.u),W)),f:nz(V.mix(a.f,c(q.f),W)),c:q.c===undefined?a.c:lp(a.c,q.c,W)}}
  if(o.sn)P.sn=nz(M.mv(C,nz([-o.sn[0],o.sn[1],o.sn[2]])));if(o.d)P.sd=nz(V.mix(P.sd,M.mv(C,nz(o.d)),w));if(o.two!==undefined)P.two=o.two*w;return P}
/* 一串關鍵姿勢：[時間, {L,R,d,two,dy,hz,pit,tw,yaw,look}, 快慢]，沒寫的沿用前一個 */
const EZ={s:u=>u*u*(3-2*u),o:u=>1-(1-u)**3,i:u=>u*u*u,l:u=>u,b:u=>{const c=1.4;return 1+(c+1)*(u-1)**3+c*(u-1)**2}},N0={dy:0,hz:0,pit:0,tw:0,yaw:0,look:0,rl:0,two:0,air:0,wb:0};
/* 方向沿著弧線轉，不走直線：直線會在中間突然翻過去。兩邊差不多相反時，手繞外側前方、武器繞頭頂或前方 */
const arc=(a,b,u,wp)=>{if(A.moves.job.lead===0)return V.mix(a,b,u);a=nz(a);b=nz(b);const g=(p,q,w)=>{const c=cl(V.dot(p,q),-1,1),t=Math.acos(c);if(t<.02)return q;const s=Math.sin(t);return V.add(V.mul(p,Math.sin((1-w)*t)/s),q,Math.sin(w*t)/s)};if(V.dot(a,b)>-.55)return g(a,b,u);const h=wp&&Math.abs(a[0])+Math.abs(b[0])<.6?[0,1,.15]:[.45,.05,.8],m=nz(V.add(V.add(a,b),h,1.2));return u<.5?g(a,m,u*2):g(m,b,u*2-1)};
function keys(L){const K=[];let p=Object.assign({},N0);for(const[t,o,e]of L){p=Object.assign({},p,o);K.push([t,p,e||'s'])}/* 出力的順序：腰和腳先動，武器手接著，另一隻手最後（A.moves.job.lead＝0 就全部同時動） */const at=t=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;return[K[i][1],K[i+1][1],EZ[K[i+1][2]](cl((t-K[i][0])/(K[i+1][0]-K[i][0])))]};
 return t=>{const ld=A.moves.job.lead===0?0:Math.min(1,t*12)*Math.min(1,(1-t)*12),[a,b,u]=at(t),[a1,b1,u1]=at(t+.022*ld),[a2,b2,u2]=at(t-.028*ld),r={};for(const k in N0)r[k]=k==='tw'||k==='hz'||k==='dy'?lp(a1[k],b1[k],u1):lp(a[k],b[k],u);r.d=arc(a.d,b.d,u,1);if(a.sn&&b.sn)r.sn=V.mix(a.sn,b.sn,u);for(const s of['L','R']){const[p,q,w]=s==='L'||r.two>.3?[a,b,u]:[a2,b2,u2];r[s]={u:arc(p[s].u,q[s].u,w),f:arc(p[s].f,q[s].f,w),c:lp(p[s].c||0,q[s].c||0,w)}}return r}}
/* 把關鍵姿勢套到一段腳步上 */
function act(K,hd,o,w=1){K=K.slice();K[1]+=(-o.dy*.01+o.air)*w;K[2]+=o.hz*w;K[13]+=o.air*w;K[21]+=o.air*w;K[3]+=o.pit*.45*D*w;K[6]+=o.pit*D*w;K[7]+=o.rl*D*w;K[8]+=o.tw*D*w;K[5]+=o.tw*.45*D*w;K[9]+=o.look*D*w;K[11]+=o.tw*.15*D*w;const P=mv.fromKey(K,hd,{two:0,up:o.up===undefined?.78:o.up});hold(P,o,w);P.yaw=o.yaw*w;P.wb=(o.wb||0)*w;return P}
const st=(id,t,...a)=>tall(key(id,t),...a);
/* 兩段姿勢平滑接起來 */
const mix=(a,b,w)=>{const P=mv.mix(a,b,w);P.yaw=lp(a.yaw||0,b.yaw||0,cl(w));P.ex=w<.5?a.ex:b.ex;return P};
/* ==================== 守燈劍士：站得穩、步子大、出劍重 ==================== */
const RD={L:{u:[.34,-.93,.06],f:[.16,-.90,.36],c:1},R:{u:[.30,-.95,-.04],f:[.10,-.95,.26],c:.35},d:[.16,-.62,.77]};
/* 腳尖和膝蓋同一個方向：腳外轉最多 yaw（弧度），膝蓋照腳尖指的方向彎，才不會往外撐成騎馬腿 */
const knee=(K,lim=.70)=>{for(const[o,k]of[[12,1],[20,-1]]){const y=k*cl(k*K[o+4],.10,lim);K[o+4]=y;K[o+5]=Math.sin(y);K[o+6]=0;K[o+7]=Math.cos(y)}return K};
/* 平常站著：重心放在左腳（骨盆移過去、那邊胯高一點、肩膀往反方向補），右腳鬆鬆地往前往外擺，兩腳底都貼地。
   L、R＝[往外, 往前, 腳尖外轉幾度]，b＝重心移過去多少。29zy5f 的換重心從這個姿勢開始 */
const SB=.075;
const stance=(K,L=[.075,-.075,16],R=[.150,.085,24],b=1)=>{K=K.slice();for(const[o,k,q]of[[12,1,L],[20,-1,R]]){K[o]=k*q[0];K[o+1]=0;K[o+2]=q[1];K[o+3]=0;K[o+4]=k*q[2]*D}K[0]=SB*b;/* 站立腳幾乎打直，骨盆在兩腳正上方，不要半蹲往後坐 */K[1]=K[1]*.35+.006;K[2]=K[2]*.3+.045;K[4]+=3.5*D*b;K[7]-=3.2*D*b;return knee(K)};
/* 備戰：膝蓋微彎就好，不要蹲到像坐椅子 */
const rise=(K,k=.45)=>{K=K.slice();K[1]*=k;K[2]+=.035;return K};
const wide=(K,w=.05,z=.05)=>{K=K.slice();K[12]+=w;K[20]-=w;K[14]+=z;K[22]-=z;K[16]+=.22;K[24]-=.28;return knee(K)};
/* 備戰的手（普攻收回來的地方） */const GD=Object.assign({},N0,{dy:2.5,L:{u:[.35,-.80,.40],f:[-.05,-.10,1],c:1},R:{u:[.42,-.82,.10],f:[-.02,-.55,.80],c:.6},d:[-.18,.72,.66]});
/* 普攻一下：keys 是上半身，l、r＝左右腳 [從, 到] 多前面；跨出去的腳抬高，後腳跟踮起來 */
const STEP=.46,slash3=(L,l,r)=>{const q=keys(L);return(t,hd)=>{const o=q(t),f=ss(.10,.40,t),g=1-ss(.80,1,t),K=wide(st('idle',0,5,.4),.055,0),mv_=Math.sin(Math.PI*f)*g,G=[[12,l],[20,r]];
  for(const[k,p]of G){const to=lp(p[0],p[1],f),up=p[1]>p[0];K[k+2]=lp(up?.05:-.05,to,g);K[k+1]+=up?.15*mv_:0;K[k+3]+=up?-.25*mv_*f:0;/* 後腳跟踮起來 */if(!up){const e=.62*f*g;K[k+3]+=e;K[k+1]+=.13*e}}const P=act(knee(K),hd,o);P.ex=t<.86?'angry':'normal';return P}};
const sword={
 idle(t,hd){const b=S1(t),P=act(stance(st('idle',t,6,.4)),hd,Object.assign({},N0,{dy:1.2+.8*b,tw:-7},RD));return hold(P,{L:{u:[.34,-.93,.05+.02*b],f:[.16,-.90,.36+.03*b]},d:[.16,-.62-.02*b,.77]})},
 /* 備戰：劍舉到身前，膝蓋微彎，前後輕輕晃 */
 guard(t,hd){const b=S1(t),K=rise(wide(st('guard',t,6,.6),.03,.03));return act(K,hd,Object.assign({},N0,{up:.97},{dy:2.5+.9*b,hz:.02*S1(t+.25),tw:-10,L:{u:[.35,-.80,.40],f:[-.05,-.10,1],c:1},R:{u:[.42,-.82,.10],f:[-.02,-.55,.80],c:.6},d:[-.18,.72,.66]}))},
 /* 走：手和劍自然垂在身側。跑：手肘彎著跟步伐一起擺，劍低低指向前下方，手的高度在腰旁邊 */
 walk(t,hd){const P=mv.fromKey(PR.gait(t,0),hd),c=Math.cos((t-.06)*Math.PI*2);if(hd){PR.swing(P,t,{th:2,am:10,el:24,ea:6,o:.30,i:.14,c:1},'L');hold(P,{d:[.16,-.60+.05*c,.78]})}return P},
 jog(t,hd){const P=mv.fromKey(PR.gait(t,PR.JG),hd),c=Math.cos((t-.08)*Math.PI*2);if(hd){PR.swing(P,t,{th:-14,am:21,el:56,ea:10,o:.34,i:.16,c:1},'L');hold(P,{d:[.24,-.36+.07*c,.90]})}return P},
 combo(t,hd){const P=PR.combo(t,hd),e=ss(.80,.98,t);let Q=P;Q.K=tall(P.K,3,.86,-4);if(e)Q=mix(Q,sword.idle(0,hd),e);Q.ex=t<.84?'angry':'normal';return Q},
 /* 平常的三下：斜劈、反手撩、雙手下劈。前一下收在哪裡，下一下就從那裡蓄力；.38 打中，打中前加速、打中後衝過頭再停住。
    腳一前一後輪流跨出去，跟遊戲裡往前踏的距離對得上（STEP 腿長）。關鍵姿勢要大，縮小也看得出在做什麼 */
 sw0:slash3([[0,Object.assign({},GD,{tw:-6})],[.20,{tw:46,pit:-9,dy:5,hz:-.09,rl:6,look:4,L:{u:[.80,.34,-.42],f:[.02,.92,-.40],c:1},R:{u:[.34,-.42,.86],f:[-.26,.10,.96],c:.2},d:[.34,.42,-.84]},'o'],[.38,{tw:-10,pit:13,dy:11,hz:.13,rl:-3,look:-4,L:{u:[.12,-.16,.98],f:[-.12,-.12,.98],c:1},R:{u:[.62,-.62,-.30],f:[.40,-.40,-.50],c:.7},d:[-.06,.10,1]},'i'],[.52,{tw:-52,pit:19,dy:15,hz:.16,rl:-7,L:{u:[-.34,-.62,.70],f:[-.80,-.50,.20],c:1},R:{u:[.72,-.42,-.62],f:[.60,-.10,-.78],c:.7},d:[-.74,-.42,-.52]},'o'],[.80,{tw:-50,pit:16,dy:13},'s'],[1,Object.assign({},GD,{tw:-10}),'s']],[-.02,.26],[.02,-.30]),
 sw1:slash3([[0,{tw:-48,pit:15,dy:13,hz:.10,rl:-6,L:{u:[-.34,-.62,.70],f:[-.80,-.50,.20],c:1},R:{u:[.72,-.42,-.62],f:[.60,-.10,-.78],c:.7},d:[-.74,-.42,-.52]}],[.18,{tw:-62,pit:17,dy:18,hz:.02,d:[-.66,-.40,-.66]},'o'],[.38,{tw:6,pit:4,dy:8,hz:.13,rl:3,L:{u:[.24,-.10,.97],f:[.14,.06,.99],c:1},R:{u:[.40,-.60,.60],f:[-.20,-.30,.90],c:.6},d:[.10,.14,.99]},'i'],[.52,{tw:54,pit:-3,dy:9,hz:.14,rl:11,look:2,L:{u:[.95,.22,.05],f:[.88,.44,-.10],c:1},R:{u:[.10,-.50,.88],f:[-.62,-.10,.78],c:.6},d:[.78,.46,-.42]},'o'],[.80,{tw:51,pit:-1,dy:9},'s'],[1,Object.assign({},GD,{tw:-10}),'s']],[.26,-.28],[-.30,.27]),
 sw2:slash3([[0,{tw:50,pit:-2,dy:8,hz:.06,L:{u:[.95,.22,.05],f:[.88,.44,-.10],c:1},R:{u:[.10,-.50,.88],f:[-.62,-.10,.78],c:.6},d:[.78,.46,-.42]}],[.22,{tw:4,pit:-19,dy:-2,hz:-.05,rl:0,look:9,air:.10,L:{u:[.52,.86,.06],f:[-.46,.82,-.34],c:1},R:{u:[.52,.80,.08],f:[-.42,.84,-.30],c:1},d:[-.03,.22,-.97],two:1},'o'],[.38,{tw:-4,pit:27,dy:22,hz:.17,look:-8,air:0,L:{u:[-.06,-.24,.97],f:[-.38,-.30,.88],c:1},R:{u:[.05,-.42,.88],f:[-.40,-.50,.80],c:1},d:[0,.02,1]},'i'],[.50,{pit:35,dy:30,hz:.19,L:{u:[-.12,-.48,.86],f:[-.42,-.60,.70],c:1},d:[-.02,-.34,.94]},'o'],[.74,{pit:33,dy:28},'s'],[1,Object.assign({},GD,{tw:-10,pit:0,dy:2.5,hz:0,look:0,two:0}),'s']],[-.28,.36],[.27,-.36]),
 /* 旋風斬：蓄力往反方向扭，放開後轉兩圈半，劍平平伸出去，最後踩住 */
 spin:(()=>{const q=keys([[0,Object.assign({},RD,{tw:-7})],[.20,{dy:15,pit:10,tw:-46,L:{u:[-.35,-.45,.80],f:[-.95,.02,-.10],c:1},R:{u:[.5,-.7,-.5],f:[.2,-.6,-.5],c:.8},d:[-.75,.15,-.65]},'s'],[.32,{dy:12,pit:7,tw:24,yaw:110,L:{u:[.92,-.10,.38],f:[.95,-.05,.25],c:1},R:{u:[.85,-.25,-.35],f:[.85,-.10,-.45],c:.6},d:[.90,-.34,.34]},'i'],[.74,{yaw:760,dy:9},'l'],[.86,{yaw:896,dy:15,pit:12,tw:40,L:{u:[.90,-.35,-.05],f:[.85,-.30,-.35],c:1},d:[.72,-.22,-.65]},'o'],[1,Object.assign({},RD,{yaw:900+180,dy:1,pit:0,tw:-7}),'s']]);
  return(t,hd)=>{const o=q(t);const sp=ss(.2,.34,t)*(1-ss(.74,.86,t));let K=wide(st('idle',0,5,.4),.09,.11);if(sp){/* 轉的時候兩腳輪流點地 */const a=o.yaw*D;K[13]+=.10*sp*Math.max(0,Math.sin(a));K[21]+=.10*sp*Math.max(0,-Math.sin(a))}const P=act(K,hd,o);P.ex=t>.12&&t<.88?'angry':'normal';return P}})(),
 /* 晨光波：從身後往前上方大力撩出去，劍尖指著光飛走的方向 */
 wave:(()=>{const q=keys([[0,Object.assign({},RD,{tw:-7})],[.30,{dy:10,hz:-.07,pit:-4,tw:52,L:{u:[.80,-.10,-.60],f:[.55,.45,-.70],c:1},R:{u:[.10,-.45,.90],f:[-.20,-.05,1],c:.2},d:[.35,.55,-.76]},'s'],[.36,{dy:12},'l'],[.47,{dy:14,hz:.15,pit:12,tw:-34,L:{u:[.05,-.22,1],f:[-.18,.02,1],c:1},R:{u:[.55,-.60,-.60],f:[.35,-.45,-.80],c:.7},d:[-.10,.06,1]},'i'],[.70,{dy:12,hz:.14,pit:10,tw:-38,L:{u:[0,-.18,1],f:[-.22,.08,1],c:1},d:[-.16,.14,1]},'o'],[1,Object.assign({},RD,{dy:1,hz:0,pit:0,tw:-7}),'s']]);
  return(t,hd)=>{const f=ss(.36,.46,t)*(1-ss(.80,.98,t)),K=wide(st('idle',0,5,.4),.03,.05);/* 出劍時前腳踏出去 */K[14]+=.0;K[22]+=.34*f;K[14]-=.24*f;K[21]+=.12*Math.sin(Math.PI*cl((t-.36)/.10));K[13]+=.05*f;K[15]+=.42*f;const P=act(K,hd,q(t));P.ex=t>.1&&t<.85?'angry':'normal';return P}})(),
 /* 躍星擊：蹲低、跳起來雙手舉過頭、往下重劈，落地停一拍再站起來 */
 leap:(()=>{const q=keys([[0,Object.assign({},RD,{tw:-7})],[.15,{dy:26,pit:20,tw:0,L:{u:[.35,-.70,-.45],f:[.15,-.75,.10],c:1},R:{u:[.35,-.70,-.45],f:[.10,-.75,.10],c:1},d:[.15,-.55,.80]},'s'],[.31,{dy:0,pit:-10,L:{u:[.58,.80,.02],f:[-.50,.84,-.12],c:1},R:{u:[.58,.74,.04],f:[-.45,.85,-.10],c:1},d:[-.05,.62,-.78],two:1},'o'],[.43,{pit:-20,look:10,L:{u:[.56,.82,-.10],f:[-.50,.72,-.42],c:1},d:[-.03,.05,-1]},'s'],[.545,{dy:30,look:0,hz:.10,pit:30,L:{u:[-.12,-.42,.85],f:[-.42,-.58,.75],c:1},R:{u:[.05,-.5,.8],f:[-.4,-.6,.7],c:1},d:[-.02,-.12,.99]},'i'],[.74,{dy:28,pit:28,d:[-.02,-.17,.98],look:-8},'o'],[.84,{dy:14,pit:12,two:.5},'s'],[1,Object.assign({},RD,{dy:1,hz:0,pit:0,tw:-7,two:0,look:0}),'s']]);
  return(t,hd)=>{const a=ss(.18,.30,t)*(1-ss(.46,.54,t)),g=ss(.48,.55,t)*(1-ss(.80,.97,t));let K=wide(st('idle',0,4,.4),.04,.06);/* 空中收腳，落地時前後腳張開 */K[13]+=.26*a;K[21]+=.12*a;K[14]+=.16*a;K[22]-=.18*a;K[15]+=.5*a;K[23]+=.8*a;K[14]-=.34*g;K[22]+=.30*g;K[13]+=.09*g;K[15]+=.6*g;K[12]+=.05*g;K[20]-=.05*g;const o=q(t),j=cl((t-.17)/.375);o.air=.56*4*j*(1-j);const P=act(K,hd,o);P.ex=t>.1&&t<.85?'angry':'normal';return P}})(),
 roll(t,hd){let P=PR.roll(t,hd);const e=ss(.72,.95,t);P=PR.carry(P,.0);if(e)P=mix(P,sword.idle(0,hd),e);return P},
 hit(t,hd){const w=Math.sin(Math.PI*cl(t*1.15))**.8,o=Object.assign({},N0,{up:.97},RD,{dy:1+7*w,hz:-.10*w,pit:-15*w,tw:-7+20*w,look:10*w,L:{u:[.55,-.75,.10-.3*w],f:[.40,-.75,.35],c:1},R:{u:[.45,-.60,.10+.65*w],f:[-.1,-.75+.6*w,.40+.4*w],c:.7}}),K=wide(st('idle',0,5,.4),.05,.05);K[22]-=.14*w;K[23]+=.35*w;K[21]+=.05*w;const P=act(K,hd,o);P.ex=w>.15?'hurt':'normal';return P},
 down(t,hd){const P=PR.down(t,hd);P.ex=t>.05?'hurt':'normal';return P}};
/* ==================== 霧行法師：站得直、步子小、慢慢舉手，放的那一下才快 ==================== */
const UPD=[.03,.99,.05],SR={L:{u:[.40,-.86,.26],f:[.24,-.16,.95],c:1},R:{u:[.30,-.94,.16],f:[.00,-.80,.60],c:.25},/* 空手的手背朝外、拇指朝前，掌心對著大腿 */sn:[.93,.10,.34],d:UPD};
const near=(K,w=.03)=>{K=K.slice();K[12]-=w*.4;K[20]+=w*.4;K[14]+=.02;K[22]-=.03;return knee(K)};
const mage={
 idle(t,hd){const b=S1(t);return act(stance(st('lidle',t,4,.4,-1),[.050,-.070,14],[.115,.070,22],.85),hd,Object.assign({},N0,SR,{dy:.4+.5*b,tw:5,rl:.8*S1(t+.2),L:{u:[.40,-.86,.26],f:[.24,-.16+.012*b,.95],c:1},R:{u:[.30,-.94,.16],f:[.00,-.80+.02*b,.60],c:.3}}))},
 guard(t,hd){const b=S1(t);return act(near(st('lidle',t,4,.4,-1),-.01),hd,Object.assign({},N0,{up:.97},SR,{dy:2+.7*b,tw:16,L:{u:[.62,-.66,.38],f:[.26,.02,1],c:1},R:{u:[.44,-.66,.58],f:[.10,.22+.05*b,.97],c:.1},/* 備戰：掌心朝上，像托著一團光 */sn:[.25,-.93,.25],d:[.10,.92,.36]}))},
 /* 走路：手杖一步一點，杖尖著地時留在原地，身體走過去 */
 walk(t,hd){const s=S1(t+.02),K=PR.gait(t,0),lift=Math.max(0,S1(t+.27));return act(K,hd,Object.assign({},N0,{up:0,L:{u:[.40,-.88,.16+.12*s],f:[.22,-.22+.10*lift,.95],c:1},R:{u:[.26,-.96,-.20*s],f:[.04,-.90,.34-.20*s],c:.25},sn:[.95,.05,.30],d:[.02,1,.02+.24*s]}))},
 /* 跑：杖斜拿在身側，另一隻手按著披肩，步子小而快 */
 jog(t,hd){const s=S1(t);const K=PR.gait(t,PR.JG*.85);return act(K,hd,Object.assign({},N0,{up:0,L:{u:[.46,-.86,-.14+.12*s],f:[.26,-.55,.78+.08*s],c:1},R:{u:[.42,-.88,.10-.10*s],f:[-.30,-.20,.92],c:.5},sn:[.90,.32,.30],d:[.10,.88+.04*s,.46]}))},
 /* 普攻：杖頭往後一收、往前一點，光點飛出去 */
 atk:(()=>{const q=keys([[0,SR],[.30,{tw:38,dy:4,hz:-.07,pit:-9,look:5,L:{u:[.82,-.10,-.34],f:[.40,.86,.10],c:1},R:{u:[.34,-.50,.80],f:[-.04,.10,.98],c:.1},sn:[.75,.62,.10],d:[.22,.66,-.74]},'o'],[.45,{tw:-32,dy:13,hz:.14,pit:15,look:-9,L:{u:[.12,-.24,1],f:[-.06,-.02,1],c:1},R:{u:[.62,-.52,-.62],f:[.50,-.44,-.66],c:.1},d:[-.05,.20,.98]},'i'],[.70,{tw:-36,dy:12},'o'],[1,Object.assign({},SR,{tw:5,dy:.4,hz:0,pit:0}),'s']]);return(t,hd)=>{const f=ss(.32,.45,t)*(1-ss(.76,1,t)),K=near(st('lidle',0,4,.4,-1));K[22]+=.36*f;K[14]-=.24*f;K[15]+=.45*f;const P=act(K,hd,q(t));P.ex=t>.1&&t<.8?'cast':'normal';return P}})(),
 /* 焰球：空著的手在身側把火搓大，轉身往前推出去 */
 fire:(()=>{const q=keys([[0,SR],[.22,{tw:-22,dy:4,R:{u:[.55,-.72,-.30],f:[.30,.05,.80],c:-.15},sn:[.2,-.97,.1],look:2},'s'],[.46,{tw:-34,dy:8,hz:-.05,R:{u:[.62,-.58,-.52],f:[.30,.12,.35],c:-.2}},'s'],[.56,{tw:30,dy:9,hz:.12,pit:9,L:{u:[.50,-.82,-.10],f:[.30,-.45,.75],c:1},R:{u:[.04,-.18,1],f:[-.06,.22,1],c:-.25},sn:[.05,.95,-.25],wb:1.5,d:[.10,.98,-.10]},'i'],[.74,{tw:32,R:{u:[-.05,-.12,1],f:[-.14,.16,1],c:-.25}},'o'],[1,Object.assign({},SR,{tw:5,dy:.4,hz:0,pit:0,look:0,wb:0}),'s']]);return(t,hd)=>{const f=ss(.47,.56,t)*(1-ss(.80,1,t)),K=near(st('lidle',0,4,.4,-1));K[14]+=.26*f;K[22]-=.16*f;K[23]+=.35*f;K[21]+=.04*f;const P=act(K,hd,q(t));P.ex=t>.08&&t<.85?'cast':'normal';return P}})(),
 /* 霜環：雙手把杖提起來，往地上重重一頓 */
 frost:(()=>{const q=keys([[0,SR],[.30,{tw:0,dy:-1,pit:-7,air:0,look:-6,L:{u:[.10,.05,1],f:[-.36,.92,.30],c:1},R:{u:[.10,-.20,1],f:[-.36,.80,.50],c:1},d:[0,1,.02],two:1},'s'],[.40,{pit:-9},'l'],[.49,{dy:17,pit:16,look:-4,L:{u:[.10,-.62,.80],f:[-.34,-.28,.95],c:1},R:{u:[.12,-.75,.65],f:[-.38,-.45,.85],c:1},d:[0,1,.10]},'i'],[.72,{dy:15,pit:13},'o'],[.84,{dy:5,two:.3},'s'],[1,Object.assign({},SR,{tw:5,dy:.4,pit:0,look:0,two:0}),'s']]);return(t,hd)=>{const K=near(st('lidle',0,4,.4,-1),-.12),P=act(K,hd,q(t));P.ex=t>.08&&t<.85?'cast':'normal';return P}})(),
 /* 雷鏈：杖指天，等雷落到杖頭，再往前劃下去 */
 bolt:(()=>{const q=keys([[0,SR],[.26,{tw:14,dy:0,pit:-8,look:-14,L:{u:[.70,.02,.55],f:[.06,.97,.12],c:1},R:{u:[.72,-.62,.05],f:[.72,-.10,.45],c:-.1},sn:[.10,-.98,.05],d:[.05,1,.02]},'s'],[.44,{pit:-10,d:[.03,1,.0]},'l'],[.54,{tw:-24,dy:10,hz:.10,pit:12,look:0,L:{u:[.12,-.25,1],f:[-.05,-.02,1],c:1},R:{u:[.70,-.55,-.45],f:[.62,-.35,-.50],c:0},sn:[.40,.90,.10],d:[-.06,.30,.95]},'i'],[.74,{d:[-.08,.36,.93],tw:-26},'o'],[1,Object.assign({},SR,{tw:5,dy:.4,hz:0,pit:0}),'s']]);return(t,hd)=>{const f=ss(.45,.54,t)*(1-ss(.80,1,t)),K=near(st('lidle',0,4,.4,-1),-.05);K[22]+=.26*f;K[14]-=.16*f;K[15]+=.35*f;K[13]+=.04*f;const P=act(K,hd,q(t));P.ex=t>.08&&t<.85?'cast':'normal';return P}})(),
 /* 霧步：不翻滾，壓低身體貼地滑出去 */
 roll:(()=>{const q=keys([[0,Object.assign({},SR)],[.22,{dy:16,pit:24,look:-10,L:{u:[.50,-.55,-.66],f:[.40,-.35,-.60],c:1},R:{u:[.45,-.50,-.70],f:[.35,-.40,-.80],c:0},d:[.20,.28,.94]},'o'],[.66,{dy:14,pit:22},'l'],[1,Object.assign({},SR,{dy:.4,pit:0,look:0}),'s']]);return(t,hd)=>{const f=ss(0,.2,t)*(1-ss(.66,.95,t)),K=near(st('lidle',0,4,.4,-1));K[14]+=.26*f;K[22]-=.34*f;K[23]+=.75*f;K[21]+=.10*f;K[13]+=.02*f;return act(K,hd,q(t))}})(),
 hit(t,hd){const w=Math.sin(Math.PI*cl(t*1.15))**.8,K=near(st('lidle',0,4,.4,-1));K[22]-=.18*w;K[23]+=.4*w;K[21]+=.05*w;const P=act(K,hd,Object.assign({},N0,{up:.97},SR,{dy:.4+6*w,hz:-.12*w,pit:-17*w,tw:5-22*w,look:12*w,R:{u:[.50,-.60,.10+.45*w],f:[.15*w,-.70+.75*w,.6],c:.2},sn:[.85,.35,-.10],d:[.03+.2*w,.99,.05-.25*w]}));P.ex=w>.15?'hurt':'normal';return P},
 down(t,hd){const P=PR.down(t,hd);P.ex=t>.05?'hurt':'normal';return P}};
sword.T={idle:3.6,guard:1.9,walk:PR.gaitT(0),jog:PR.gaitT(PR.JG),combo:2.65*.92,sw0:.62,sw1:.62,sw2:.85,spin:1.15,wave:1.0,leap:1.35,roll:1.0,hit:.42,down:1.6};sword.STEP=STEP;sword.at={sw0:[.38],sw1:[.38],sw2:[.38],combo:[.17,.36,.62],spin:[.36,.47,.58,.69],wave:[.47],leap:[.545]};
mage.T={idle:4.6,guard:2.6,walk:PR.gaitT(0),jog:PR.gaitT(.5),atk:.62,fire:1.15,frost:1.2,bolt:1.25,roll:.55,hit:.46,down:1.8};mage.at={atk:[.46],fire:[.57],frost:[.49],bolt:[.54]};
A.moves.job={sword,mage,mix,tall,hold,act,keys,knee,stance,rise};
})();
