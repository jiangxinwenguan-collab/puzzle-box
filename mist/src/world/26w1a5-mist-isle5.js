/* ===== 晨霧旅團（二之二之前，四續）：第五批特色島嶼的地形 =====
   鯨背島（wha）：一隻睡著的大鯨魚，頭朝北、尾巴朝南，每天停在不同的地方（停哪裡在 26w4s）。
   無名島（nam）：地圖上沒有的小島，一間小屋、一堆不能熄的火。
   只有地形和位置資料；規則在 26w4s，畫面在 26w4t。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'wha',n:'鯨背島',x:-1800,z:OZ+3000,r:148,pier:[0,112],t:39},{k:'nam',n:'無名島',x:-1800,z:OZ+3700,r:100,pier:[0,44],t:40});
/* BLW 噴水孔、PND 背上的池塘、STL 三個貝殼攤、EYE 眼睛 */
const BLW=[0,-72],PND=[4,8],PR=10,STL=[[-13,62],[0,58],[13,62]],EYE=[[50,-70],[-50,-70]],
 el=(u,v,a,b,p,q,f=0)=>{const x=u-a,y=v-b,c=Math.cos(f),s=Math.sin(f);return hyp((x*c-y*s)/p,(x*s+y*c)/q)},
 whY=(u,v)=>{const n=fb(u+900,v+900,.05,701,3),e=el(u,v,0,-14,60,100),t=el(u,v,0,86,15,40),f=Math.min(el(u,v,-24,114,30,12,-.35),el(u,v,24,114,30,12,.35),el(u,v,0,112,14,13)),g=Math.min(el(u,v,-72,-26,30,13,.5),el(u,v,72,-26,30,13,-.5));
  let y=-7;const up=(d,h,w)=>{y=Math.max(y,lerp(-7,h,sm(1.0+w,1.0-w*.3,d)))};up(e,1.0+9.2*Math.pow(clamp(1-e*e,0,1),.62)+(n-.5)*1.4*sm(.95,.6,e),.10);up(t,1.6+3.4*sm(1,.2,t)*sm(118,70,v),.14);up(f,1.45,.13);up(g,1.2+(n-.5)*.4,.15);
  for(const [a,b,r,h] of[[BLW[0],BLW[1],6,-.5],[PND[0],PND[1],PR,-1.1]]){const d=hyp(u-a,v-b);if(d<r+4)y+=h*sm(r+1,r-3,d)}return y};
const HUT=[-6,-8],FIRE=[5,-1],ROCK=[-35,8],LET=[[13,-7],[-17,-22],[26,-14],[-25,18],[17,22],[1,-33],[34,8],[-12,3]],
 naY=(u,v)=>{const n=fb(u+1300,v+1300,.05,711,3),d=hyp(u,v)+(n-.5)*9*sm(20,34,hyp(u,v-44));let y=1.35+n*1.3+4.2*sm(18,4,hyp(u-1,v+33));y=lerp(y,1.9,sm(17,11,hyp(u,v+3)));const p=hyp(u,v-42);if(p<14)y=lerp(y,1.35,sm(14,7,p));const q=el(u,v,-31,8,11,5);let z=lerp(-7,y,sm(56,42,d));return Math.max(z,lerp(-7,1.3,sm(1.25,.9,q)))};
const cells=(c,r,CS,q,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}},
 grass=(q,r,c,CS,Hg,N,ok,h,c1,c2)=>{const g=[];for(let i=0;i<N;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z);if(y<1.3||!ok(u,v,x,z))continue;const m=.84+r()*.24,co=mixc(c1,c2,fb(x,z,.05,717,2));g.push(x,y-.03,z,h*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 moss=(u,v)=>sm(.96,.72,el(u,v,0,-14,60,100)+(fb(u+900,v+900,.07,703,2)-.5)*.34),far=(L,u,v,m)=>L.every(p=>hyp(p[0]-u,p[1]-v)>m);
Object.assign(MI.X,{
 wha:{Y:whY,BLW,PND,PR,STL,EYE,
  col(u,v,x,z,y,ny){const n=fb(x,z,.07,721,2),g=moss(u,v)*(hyp(u-BLW[0],v-BLW[1])<6?0:1)*(hyp(u-PND[0],v-PND[1])<PR+1?.2:1),k=mixc('#5a7c98','#7494ac',n),w=Math.abs(((u*.16+60)%1)-.5)<.10&&v<-40?.8:1;return[mixc(mulc(mixc(k,'#d8e4ec',sm(1.9,1.1,y)*.45),w),mixc('#5fa46a','#a4cc78',n),g),g,(1-g)*.4]},
  ok:(u,v)=>el(u,v,0,-14,60,100)<.80&&hyp(u-BLW[0],v-BLW[1])>11&&hyp(u-PND[0],v-PND[1])>PR+3&&far(STL,u,v,8),
  plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{if(!this.ok(u,v))return;const m=moss(u,v),f=fb(X,Z,.03,723,2);if(m>.6&&f>.5&&a<.20)put(b<.6?'round':'willow',X,Z,.6+w*.45,b*TAU,[.92,1.08,1]);else if(a<.05)put('mcoral',X,Z,.7+w*.6,b*TAU);else if(a<.08)put('rock',X,Z,.4+w*.5,b*TAU,[.85,1,1.1]);else if(a<.30)put(['fl1','fl2','fern','bush'][b*4|0],X,Z,1,w*TAU)});return grass(q,r,c,CS,Hg,460,(u,v)=>this.ok(u,v)&&moss(u,v)>.55,.5,'#5aa468','#b0d880')},
  sites(q,site,P){for(const [u,v] of[[-7,100],[7,100]]){const p=P(u,v);site('lampS',p[0],p[1],0,{y:whY(u,v)})}},
  zone:(q,u,v)=>'鯨背島　'+(v<-46?'頭頂':v>70?'尾巴':'背上的森林'),
  env(E,nt){const k=.5*(1-nt);E.a=mixc(E.a,'#4a9ad8',k);E.b=mixc(E.b,'#e8f6f0',k);E.fog=mixc(E.fog,mulc('#d4ecec',1-nt*.55),.55);E.fd=[.0024,.09,280,680]}},
 nam:{Y:naY,HUT,FIRE,ROCK,LET,
  col(u,v,x,z,y,ny){const n=fb(x,z,.08,731,2),g=sm(1.7,2.2,y)*(hyp(u-FIRE[0],v-FIRE[1])<5?.2:1);return[mixc(mixc('#d8c8a0','#c0ac84',n),mixc('#7aa860','#b4bc70',n),g),g,1-g]},
  ok:()=>false,
  plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{const d=hyp(u,v);if(d>38||hyp(u,v-44)<12||hyp(u-HUT[0],v-HUT[1])<7||hyp(u-FIRE[0],v-FIRE[1])<6||!far(LET,u,v,2.6))return;if(a<.09)put('pine',X,Z,.6+w*.4,b*TAU);else if(a<.14)put('rock',X,Z,.4+w*.6,b*TAU);else if(a<.42)put(['fl1','reed','fern'][b*3|0],X,Z,1,w*TAU)});return grass(q,r,c,CS,Hg,420,(u,v)=>hyp(u,v)<42&&hyp(u-FIRE[0],v-FIRE[1])>4,.55,'#7aa858','#c8c878')},
  sites(q,site,P){const h=P(...HUT);site('hut',h[0],h[1],.6,{y:naY(...HUT)});const l=P(9,34);site('lampS',l[0],l[1],0,{y:naY(9,34)})},
  zone:()=>'沒有名字的島',
  env(E,nt){E.fog=mixc(E.fog,mulc('#e8dcc8',1-nt*.6),.4);E.fd=[.0030,.10,230,560]}}})}
