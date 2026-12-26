/* ===== 晨霧旅團（二之二之前，五續）：第六批特色島嶼的地形 =====
   雷角島（thu，從雪犬驛村去）：六角石柱和永遠不停的雷雨。PIL 可以站上去收雷的石柱、ORG 會唱歌的六塊石頭、ARN 雷角巨羊的場地。
   極光嶼（aur，晚上從鯨灣鎮去）：只有極光夜才在的冰花園。BED 十四個花苞、LOOM 織布機、OWN 自己種花的地方。
   石柱照巨人堤道的照片做：柱頂微凹、顏色比柱身淺，高高低低擠在一起。
   只有地形和位置資料；規則在 26w4u，畫面在 26w4v。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'thu',n:'雷角島',x:1800,z:OZ+3000,r:148,pier:[0,110],t:47},{k:'aur',n:'極光嶼',x:1800,z:OZ+3700,r:112,pier:[0,62],t:48});
const ARN=[0,-58],ORG=[-52,30],OR=7,TILE=[0,1,2,3,4,5].map(i=>[ORG[0]+Math.sin(i*TAU/6)*OR,ORG[1]+Math.cos(i*TAU/6)*OR]),
 PIL=[[34,54],[-14,62],[58,8],[-62,-22],[10,10],...[0,1,2,3].map(i=>[ARN[0]+Math.sin((i+.5)*TAU/4)*15,ARN[1]+Math.cos((i+.5)*TAU/4)*15])],
 step=(y,h)=>{const q=y/h,f=q-Math.floor(q);return(Math.floor(q)+sm(.62,1,f))*h},
 thY=(u,v)=>{const d=hyp(u,v),n=fb(u+1500,v+1500,.024,741,3);let y=1.4+step(sm(118,20,d)*4.6+(n-.5)*7*sm(16,40,hyp(u,v-108)),1.15);y=Math.max(1.2,y);
  y=lerp(y,5.2,sm(29,21,hyp(u-ARN[0],v-ARN[1])));y=lerp(y,3.4,sm(18,11,hyp(u-ORG[0],v-ORG[1])));
  PIL.forEach((p,i)=>{const e=hyp(u-p[0],v-p[1]);if(e<9)y=lerp(y,i>4?6.0:PH[i],sm(5.6,2.4,e))});
  const p=hyp(u,v-108);if(p<18)y=lerp(y,1.5,sm(18,9,p));return lerp(y,-7,sm(108,134,d+(n-.5)*20*sm(16,40,p)))},PH=[3.4,3.0,4.4,4.6,6.6];
const BED=[...Array(14)].map((_,i)=>{const a=i*2.4+.5,r=13+i*2.15;return[Math.sin(a)*r,-8+Math.cos(a)*r*.86]}),LOOM=[-9,30],OWN=[0,-8],
 auY=(u,v)=>{const d=hyp(u,v),n=fb(u+1700,v+1700,.035,751,3);let y=1.7+n*1.9+1.6*sm(26,4,hyp(u,v+8));for(const b of BED)if(hyp(u-b[0],v-b[1])<5)y=lerp(y,auB(b),sm(4.5,2,hyp(u-b[0],v-b[1])));const p=hyp(u,v-60);if(p<14)y=lerp(y,1.4,sm(14,7,p));return lerp(y,-7,sm(62,84,d+(n-.5)*12*sm(14,30,p)))},auB=b=>2.6+1.4*sm(26,4,hyp(b[0],b[1]+8));
const cells=(c,r,CS,q,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}},far=(L,u,v,m)=>L.every(p=>hyp(p[0]-u,p[1]-v)>m),
 grass=(q,r,c,CS,Hg,N,ok,h,c1,c2)=>{const g=[];for(let i=0;i<N;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z);if(y<1.4||!ok(u,v,x,z))continue;const m=.84+r()*.24,co=mixc(c1,c2,fb(x,z,.05,757,2));g.push(x,y-.03,z,h*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 turf=(x,z)=>fb(x,z,.035,759,2);
/* 六角格：這一點在哪一格、離格線多遠（地上畫出石柱頂） */
const hex=(x,z,s)=>{const q=(x*.57735-z/3)/s,r=z*2/3/s;let a=Math.round(q),b=Math.round(r),c=Math.round(-q-r);const A=Math.abs(a-q),B=Math.abs(b-r),C=Math.abs(c+q+r);if(A>B&&A>C)a=-b-c;else if(B>C)b=-a-c;const X=s*Math.sqrt(3)*(a+b/2),Z=s*1.5*b,dx=Math.abs(x-X),dz=Math.abs(z-Z);return[a,b,1-Math.max(dx,dx*.5+dz*.866)/(s*.866)]};
Object.assign(MI.X,{
 thu:{Y:thY,ARN,ORG,TILE,PIL,OR,
  col(u,v,x,z,y,ny){const h=hex(x,z,1.5),r=fb(h[0]*7.3,h[1]*5.1,.9,761,1),g=sm(.50,.62,turf(x,z))*sm(1.8,2.6,y)*sm(.86,.95,ny)*(hyp(u-ARN[0],v-ARN[1])<24||hyp(u-ORG[0],v-ORG[1])<13?0:1);let c=mixc('#6c6a6e','#a09a8c',r);c=mulc(c,(h[2]<.10?.55:1)*(ny<.88?.72:1));return[mixc(c,mixc('#4f7a4c','#8aa85a',r),g*.9),g,(1-g)*.3]},
  ok:(u,v)=>hyp(u-ARN[0],v-ARN[1])>28&&hyp(u-ORG[0],v-ORG[1])>19&&far(PIL,u,v,7),
  plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{if(hyp(u,v)>124||hyp(u,v-108)<14||hyp(u-ORG[0],v-ORG[1])<13||far(PIL,u,v,5.5)===false)return;const A=hyp(u-ARN[0],v-ARN[1]);if(A<31&&A>23.5&&v<ARN[1]+15){if(a<.9)put('hexT',X,Z,1.0+w*.7,b*TAU);return}if(A<27)return;if(!this.ok(u,v))return;const g=turf(X,Z),e=hyp(u,v);if(a<(e>92?.22:.07))put(b<.45?'hexT':'hexS',X,Z,.7+w*.6,b*TAU);else if(a<.16&&g<.5)put('hexS',X,Z,.6+w*.6,b*TAU);else if(g>.55&&a<.30)put(['fern','bush','fl2'][b*3|0],X,Z,1,w*TAU)});return grass(q,r,c,CS,Hg,460,(u,v,x,z)=>this.ok(u,v)&&turf(x,z)>.54,.5,'#4a7a48','#9ab860')},
  sites(q,site,P){for(const [u,v] of[[-9,98],[9,98]]){const p=P(u,v);site('lampS',p[0],p[1],0,{y:thY(u,v)})}/* 石頭風琴後面一整排高高低低的石柱 */for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.30,u=ORG[0]+Math.sin(a+.6)*14,v=ORG[1]+Math.cos(a+.6)*14,p=P(u,v);site('hexT',p[0],p[1],i,{y:thY(u,v)-.3,s:.9+Math.abs(i-4)*.16})}},
  zone:(q,u,v)=>'雷角島'+(hyp(u-ARN[0],v-ARN[1])<27?'　吸雷的高台':hyp(u-ORG[0],v-ORG[1])<13?'　石頭風琴':''),
  calm:0,
  env(E,nt){const k=1-MI.X.thu.calm;E.a=mixc(E.a,'#2c3250',.72*k);E.b=mixc(E.b,'#7a86a0',.70*k);E.fog=mixc(E.fog,mulc('#7c88a0',1-nt*.5),.72*k);E.sc=mulc(E.sc,1-.42*k);if(k<.5){E.a=mixc(E.a,'#3a98f0',.5*(1-nt));E.fog=mixc(E.fog,mulc('#ffe8c8',1-nt*.6),.4)}E.fd=k>.5?[.0040,.14,200,520]:[.0020,.07,320,760]}},
 aur:{Y:auY,BED,LOOM,OWN,
  col(u,v,x,z,y,ny){const n=fb(x,z,.09,765,2),e=Math.min(...BED.map(b=>hyp(b[0]-u,b[1]-v)));return[mixc(mixc('#b8cce8','#e8f2ff',n),'#8ab0d8',e<2.4?.55:sm(2.2,1.4,y)*.5),0,.3,0]},
  ok:()=>false,
  plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{if(hyp(u,v)>60||hyp(u,v-60)<12||hyp(u-LOOM[0],v-LOOM[1])<8||hyp(u,v+8)<7||!far(BED,u,v,3.6))return;if(a<.13)put('icef',X,Z,.6+w*.7,b*TAU);else if(a<.19)put('mshard',X,Z,.7+w*1.1,b*TAU,[.75,.95,1.25])});return[]},
  sites(q,site,P){for(const [u,v] of[[-7,50],[7,50]]){const p=P(u,v);site('lampS',p[0],p[1],0,{y:auY(u,v),c:[.8,1,1.2]})}},
  zone:()=>'極光嶼　冰花園',
  env(E,nt){E.a=mixc(E.a,'#0c1640',.6);E.b=mixc(E.b,'#3a6a98',.55);E.fog=mixc(E.fog,'#4a70a8',.55);E.up=mixc(E.up,'#a8f0e0',.35);E.st=1;E.fd=[.0032,.10,220,560]}}})}
