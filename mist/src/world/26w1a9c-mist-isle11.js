/* ===== 晨霧旅團（二之二之前，十續）：千帆礁的地形 =====
   一整座島都是船：中間一塊大甲板，十四艘船靠在旁邊，用跳板連起來；兩邊是退潮才露出來的珊瑚礁。
   DK 可以走的木板 [u, v, 半寬, 半長, 高]（世界方向，不轉）、BT 靠在旁邊的船 [u, v, 朝外的方向, 半長, 高]、KN 五個老繩結、ARN 北邊的圓木筏、PZ 大甲板。規則在 26w4zi。
   船的樣子對照 Google 地圖上丐冷水上市場（Cai Rang Floating Market）的兩張照片：長長的木船、低低的棚子、船邊掛輪胎、貨一排一排堆，船上豎一根高竿子把賣的東西掛上去。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400,H_=Math.PI/2;
MI.L.push({k:'sai',n:'千帆礁',x:-1800,z:OZ+700,r:150,pier:[0,112],t:62});
const PZ=[0,40,13,17],ARN=[0,-84,19],
 /* 左右各三艘、南邊四艘、北邊四艘 */BT=[[-26,28,-H_,11,1.9],[-27,41,-H_,12,1.7],[-26,54,-H_,11,2.0],[26,28,H_,11,1.8],[27,41,H_,12,2.0],[26,54,H_,11,1.7],
  [-16,72,-H_,10,1.8],[16,72,H_,10,1.9],[-16,88,-H_,10,1.9],[16,88,H_,10,1.7],[-16,8,-H_,10,1.8],[16,8,H_,10,1.9],[-16,-10,-H_,10,2.0],[16,-10,H_,10,1.8]],
 DK=[[PZ[0],PZ[1],PZ[2],PZ[3],1.8],[0,84,3.4,28,1.8],[0,-21,3.4,47,1.9],...BT.map(b=>[b[0],b[1],b[3]-1,3.0,b[4]]),/* 上船的跳板 */...BT.map(b=>{const g=b[1]>20&&b[1]<60?14.5:5.2;return[Math.sign(b[0])*g,b[1],4.4,2.4,(b[4]+1.8)/2]}),[-46,41,9,2.6,1.6],[46,41,9,2.6,1.6]],
 RF=[[-82,38,33],[82,38,33],[-62,-38,27],[62,-38,27]],BAR=[[-74,2,11,24],[74,2,11,24]],
 KN=[[-2.9,95,'碼頭邊的繩結'],[-12,26,'大甲板的繩結'],[36,38.6,'東邊那艘的繩結'],[-24,-12.4,'北邊那艘的繩結'],[2.8,-60,'木筏邊的繩結']],
 rc=(u,v,q)=>Math.max(Math.abs(u-q[0])-q[2],Math.abs(v-q[1])-q[3]),onD=(u,v,e=0)=>DK.some(q=>rc(u,v,q)<e)||hyp(u-ARN[0],v-ARN[1])<ARN[2]+e,
 rf=(u,v)=>{let m=99;for(const [a,b,r] of RF)m=Math.min(m,hyp(u-a,v-b)-r);for(const q of BAR)m=Math.min(m,rc(u,v,q));return m},
 Y=(u,v)=>{const n=fb(u+6100,v+6100,.045,931,3),e=rf(u,v)+(n-.5)*14;let y=lerp(1.0+(n-.35)*2.6,-6,sm(-1,9,e));y=Math.max(y,lerp(2.0,-6,sm(ARN[2],ARN[2]+1.4,hyp(u-ARN[0],v-ARN[1]))));if(hyp(u,v-112)<10)y=Math.max(y,lerp(1.5,-6,sm(6,8.5,hyp(u,v-112))));
  for(const q of DK)y=Math.max(y,lerp(q[4],-6,sm(0,1.4,rc(u,v,q))));return y};
const cells=(c,r,CS,q,f)=>{const G=4.0;for(let j=0;j<7;j++)for(let i=0;i<7;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
MI.X.sai={Y,PZ,ARN,BT,DK,RF,KN,onD,
 col(u,v,x,z,y,ny){if(onD(u,v,2.2)){const p=Math.floor(v/.8);return[mulc('#b08a5e',.86+.22*((p*37%11)/11)),0,0]}const n=fb(x,z,.09,933,2),m=fb(x,z,.045,935,2);let c=mixc('#e8d8b4','#d0b890',n);c=mixc(c,'#c890a0',sm(.52,.7,m)*.6);c=mixc(c,'#8ab0a0',sm(.44,.28,m)*.55);if(y<.7)c=mixc(c,'#7aa89a',.5);return[mulc(c,ny<.84?.8:1),0,.3]},
 ok:(u,v)=>RF.some(([a,b,r])=>hyp(u-a,v-b)<r-3)&&!onD(u,v,6),
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{const y=Hg(X,Z);if(y<-1.6||y>4||onD(u,v,4)||rf(u,v)>12)return;const e=.7+w*.6;if(y<.6){if(a<.30)put('corS',X,Z,e*1.2,b*TAU);else if(a<.40)put('brnS',X,Z,e,b*TAU);return}if(a<.07)put('corS',X,Z,e*.8,b*TAU);else if(a<.13)put('brnS',X,Z,e*.8,b*TAU);else if(a<.17)put('clmS',X,Z,e,b*TAU);else if(a<.27)put('musS',X,Z,e,b*TAU);else if(a<.31)put('aneS',X,Z,e,b*TAU)});return[]},
 sites(q,site,P){const H=(k,u,v,r,o)=>{const p=P(u,v);site(k,p[0],p[1],r,Object.assign({y:Y(u,v)},o))};
  H('plzS',PZ[0],PZ[1],0,{y:1.8});for(let v=62;v<=106;v+=8)H('wlkS',0,v,0,{y:1.8});for(let v=20;v>=-60;v-=8)H('wlkS',0,v,0,{y:1.9});BT.forEach(b=>H('gngS',Math.sign(b[0])*(b[1]>20&&b[1]<60?15:5.6),b[1],H_,{y:(b[4]+1.8)/2-.02}));for(const s of[-1,1])for(const u of[43,50])H('gngS',s*u,41,H_,{y:1.6});
  BT.forEach((b,i)=>H('jnkS',b[0],b[1],b[2],{y:b[4],s:b[3]/11,c:[[1,1,1],[1.06,.94,.86],[.86,1,1.08]][i%3],rad:0}));/* 船尾的棚子會擋路，中間兩艘要讓人走過去到礁盤，所以沒有棚子 */BT.forEach((b,i)=>b[1]!==41&&H('cabS',b[0]+Math.sin(b[2])*6.4,b[1],b[2],{y:b[4]}));
  H('rftS',ARN[0],ARN[1],0,{y:2.0});for(const [u,v] of KN)H('kntS',u,v,0,{y:Y(u,v)});H('mstS',0,37,0,{y:1.8});H('bukS',-9.5,29,.5,{y:1.8});
  for(const [u,v,r] of[[-64,56,.4],[92,20,2],[-52,-50,1.2],[74,-54,4]])H('wrkS',u,v,r,{y:Math.max(.6,Y(u,v))})},
 zone:(q,u,v)=>'千帆礁　'+(hyp(u-ARN[0],v-ARN[1])<ARN[2]+3?'掌櫃的木筏':onD(u,v,3)?(v>58?'碼頭跳板':v<20?'北邊船巷':'千帆市集'):v<-4?'碎貝礁':u<0?'西礁盤':'東礁盤'),
 env(E,nt){const k=.5*(1-nt);E.a=mixc(E.a,'#3a9ae0',k);E.b=mixc(E.b,'#d8f4f4',k);E.fog=mixc(E.fog,mulc('#d4f0f2',1-nt*.6),.6);E.fd=[.0018,.06,300,720]}}}
