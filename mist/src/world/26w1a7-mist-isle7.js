/* ===== 晨霧旅團（二之二之前，六續）：第七批特色島嶼的地形 =====
   巨獸島（bst，從鼓聲灣鎮去）：黑沙灘、蘇鐵原、傘葉林。NEST 三種巨獸的家、WAR 牠們吵架的三個邊界、FR 大果子、EGG 溫溫的沙窩、ARN 古脊龍王的場地。
   只有地形和位置資料；規則在 26w4y，畫面在 26w4z。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'bst',n:'巨獸島',x:1800,z:OZ+2300,r:152,pier:[0,112],t:55});
const ARN=[26,-66],NEST=[[64,40],[-60,38],[-66,-40]],WAR=[[2,50],[-72,0],[-4,-10]]/* 01、12、02 */,EGG=[84,-10],
 FR=[[24,70],[-28,66],[40,14],[-34,12],[92,24],[-94,30],[-30,-34],[-92,-22],[-40,-76],[66,-32],[14,18],[74,72]],
 Y=(u,v)=>{const d=hyp(u,v),n=fb(u+2100,v+2100,.022,771,3);let y=1.5+sm(116,30,d)*3.4+(n-.5)*7.5*sm(14,40,hyp(u,v-110));y=Math.max(1.3,y);
  y=lerp(y,4.6,sm(33,24,hyp(u-ARN[0],v-ARN[1])));NEST.forEach((q,i)=>y=lerp(y,[3.4,4.2,2.2][i],sm(17,10,hyp(u-q[0],v-q[1]))));WAR.forEach((q,i)=>y=lerp(y,[2.6,3.0,4.2][i],sm(18,11,hyp(u-q[0],v-q[1]))));y=lerp(y,2.4,sm(12,6,hyp(u-EGG[0],v-EGG[1])));
  const p=hyp(u,v-110);if(p<18)y=lerp(y,1.5,sm(18,9,p));return lerp(y,-7,sm(110,137,d+(n-.5)*22*sm(16,40,p)))};
const cells=(c,r,CS,q,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}},far=(L,u,v,m)=>L.every(p=>hyp(p[0]-u,p[1]-v)>m);
/* 這裡是誰的地盤：最近的那一窩 */const own=(u,v)=>{let k=0,e=1e9;NEST.forEach((q,i)=>{const d=hyp(q[0]-u,q[1]-v);if(d<e){e=d;k=i}});return k};
/* 三塊地的草色：黃綠、深綠、灰綠；黑沙 */const GC=[['#8a9a3e','#c8b858'],['#3f7a48','#6aa84a'],['#5a6a5a','#8a9478']];
MI.X.bst={Y,ARN,NEST,WAR,FR,EGG,own,
 col(u,v,x,z,y,ny){const n=fb(x,z,.05,773,2),k=own(u+(n-.5)*26,v+(n-.5)*26),a=hyp(u-ARN[0],v-ARN[1]),bare=Math.max(sm(30,22,a),sm(12,7,hyp(u-EGG[0],v-EGG[1])),...NEST.map(q=>sm(9,5,hyp(u-q[0],v-q[1]))*.8),...WAR.map(q=>sm(11,6,hyp(u-q[0],v-q[1]))*.7)),g=sm(1.7,2.5,y)*sm(.80,.93,ny)*(1-bare)*sm(.24,.42,n);
  let c=mixc('#3c3a40','#5e5852',n);if(y>2)c=mixc(c,mixc('#8a5a3c','#b07a4c',n),sm(2,3,y));if(hyp(u-EGG[0],v-EGG[1])<10)c=mixc(c,'#d8b070',.7*bare);c=mulc(c,ny<.86?.74:1);return[mixc(c,mixc(GC[k][0],GC[k][1],n),g*.92),g,(1-g)*.2]},
 ok:(u,v)=>hyp(u-ARN[0],v-ARN[1])>31&&far(NEST,u,v,11)&&far(WAR,u,v,13)&&far(FR,u,v,3.2)&&hyp(u-EGG[0],v-EGG[1])>9,
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{const d=hyp(u,v);if(d>116||hyp(u,v-110)<14||!this.ok(u,v))return;const k=own(u,v),e=.8+w*.5;if(k===0){if(a<.10)put('cycB',X,Z,e,b*TAU);else if(a<.15)put('rockB',X,Z,e*.7,b*TAU);else if(a<.26)put('fl2',X,Z,1,w*TAU)}else if(k===1){if(a<.08)put('jungB',X,Z,e*.9,b*TAU);else if(a<.20)put('fernB',X,Z,e,b*TAU);else if(a<.36)put('leafB',X,Z,1,w*TAU)}else{if(a<.05)put('cycB',X,Z,e*.8,b*TAU);else if(a<.12)put('rockB',X,Z,e,b*TAU);else if(a<.24)put('fern',X,Z,1,w*TAU)}});
  const g=[];for(let i=0;i<430;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z),n=fb(x,z,.05,773,2);if(y<2.3||!this.ok(u,v)||n<.34)continue;const k=GC[own(u,v)],m=.84+r()*.24,co=mixc(k[0],k[1],n);g.push(x,y-.03,z,.62*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 sites(q,site,P){for(const [u,v] of[[-9,100],[9,100]]){const p=P(u,v);site('lampS',p[0],p[1],0,{y:Y(u,v)})}FR.forEach((n,i)=>{const p=P(n[0],n[1]);site('frtB',p[0],p[1],i,{y:Y(n[0],n[1])})});NEST.forEach((n,i)=>{const p=P(n[0],n[1]);site('nestB',p[0],p[1],i,{y:Y(n[0],n[1])})});for(let i=0;i<11;i++){const a=i/11*TAU+.2,u=ARN[0]+Math.sin(a)*31,v=ARN[1]+Math.cos(a)*31;if(Math.cos(a)>.7)continue;const p=P(u,v);site('rockB',p[0],p[1],i,{y:Y(u,v)-.3,s:1.7+(i%3)*.5})}},
 zone:(q,u,v)=>'巨獸島　'+(hyp(u-ARN[0],v-ARN[1])<31?'會打呼的山':['蘇鐵原','傘葉林','黑沙灘'][own(u,v)]),
 env(E,nt){E.a=mixc(E.a,'#5aa8d8',.35*(1-nt));E.b=mixc(E.b,'#ffe0b0',.45*(1-nt));E.fog=mixc(E.fog,mulc('#f0d8b0',1-nt*.6),.45);E.fd=[.0026,.09,280,680]}}}
