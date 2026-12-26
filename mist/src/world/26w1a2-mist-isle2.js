/* ===== 晨霧旅團（二之二之前，續）：第二批特色島嶼的地形 =====
   果凍島（jel，從日環城去）、巨菇島（mus，從玫瑰港城去）。寫法跟 26w1a 的 MI 一樣，
   每座島把自己的地形、顏色、種東西、名稱、天色放進 MI.X[k]，MI 碰到就改問這裡。玩法在 26w4m。
   巨菇島的蘑菇、酢漿草、蒲公英照 iNaturalist 開放授權照片做（編號寫在 26w1d2）。 */
{const {TAU,lerp,sm,rgb,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400,rg=(a,b,x)=>clamp((x-a)/(b-a),0,1);
MI.L.push({k:'jel',n:'果凍島',x:200,z:OZ+3000,r:148,pier:[0,106],t:32},{k:'mus',n:'巨菇島',x:1000,z:OZ+3000,r:150,pier:[0,108],t:33});
/* ---------- 果凍島：一層一層的果凍梯台，中間一座焦糖布丁山 ---------- */
const PADS=Array.from({length:7},(_,i)=>{const a=.9+i/7*TAU;return[Math.sin(a)*58,Math.cos(a)*58]}),PUD=[0,0,22],JAR=[0,-88],
 jel=(u,v)=>{const n=fb(u+500,v+500,.022,461,3),d=hyp(u,v),e=d+(n-.5)*26*sm(72,98,d)*sm(18,40,hyp(u,v-104));let y=1.3+4.2*rg(112,60,e)+ (n-.5)*5*sm(34,50,d)*sm(104,80,e);
  /* 梯台：平平的一階，邊緣圓圓地鼓起來 */const q=y/1.15,f=q-Math.floor(q);y=(Math.floor(q)+sm(.60,1,f)+.10*Math.sin(f*Math.PI/.6)*(f<.6?1:0))*1.15;
  for(const p of PADS){const k=hyp(u-p[0],v-p[1]);if(k<9)y=lerp(y,4.6,sm(9,4.6,k))}{const k=hyp(u-JAR[0],v-JAR[1]);if(k<26)y=lerp(y,2.3,sm(26,18,k))}
  if(d<34)y=lerp(y,3.6,sm(34,28,d));if(d<PUD[2]+2)y=lerp(y,17,sm(PUD[2]+2,PUD[2]-3.5,d))+.5*sm(12,0,d);
  const p=hyp(u,v-104);if(p<17)y=lerp(y,1.35,sm(17,9,p));return lerp(y,-7,sm(114,142,e))},
 JC=['#ff9fb8','#ffc890','#a8e8c0','#f8d86a','#b8b0ff'];
/* ---------- 巨菇島：長青苔的土丘和樹根；北邊一圈毒蠅傘圍著將軍的空地 ---------- */
const ARE=[0,-64],POST=Array.from({length:6},(_,i)=>{const a=.52+i/6*TAU;return[ARE[0]+Math.sin(a)*14.5,ARE[1]+Math.cos(a)*14.5]}),LADY=[[14,86],[-52,20],[48,-18]],
 mus=(u,v)=>{const n=fb(u+700,v+700,.024,471,3),n2=fb(u+700,v+700,.07,473,2),d=hyp(u,v),e=d+(n-.5)*24*sm(74,100,d)*sm(18,40,hyp(u,v-106));let y=1.4+3.2*rg(112,70,e)+Math.max(0,n-.44)*22*sm(108,84,e)+n2*1.1;
  /* 樹根：彎彎的一條一條 */const r=Math.abs(Math.sin(Math.atan2(u,v)*3+fb(u+700,v+700,.018,475,2)*7));y+=1.5*sm(.16,.02,r)*sm(20,34,d)*sm(104,84,e);
  {const k=hyp(u-ARE[0],v-ARE[1]);if(k<30)y=lerp(y,3.4,sm(30,20,k))}for(const p of LADY){const k=hyp(u-p[0],v-p[1]);if(k<8)y=lerp(y,Math.max(1.6,jy(p)),sm(8,4,k))}
  const p=hyp(u,v-106);if(p<17)y=lerp(y,1.4,sm(17,9,p));return lerp(y,-7,sm(114,144,e))},jy=p=>p[1]>70?2.0:4.4;
const tuft=(q,g,r,x0,z0,CS,Hg,N,ok,h,c1,c2)=>{for(let i=0;i<N;i++){const x=x0+r()*CS,z=z0+r()*CS,u=x-q.x,v=z-q.z;if(hyp(u,v)>q.r-10||!ok(u,v))continue;const y=Hg(x,z);if(y<1.1)continue;const m=.82+r()*.26,co=mixc(c1,c2,fb(x,z,.05,477,2));g.push(x,y-.04,z,h*(.6+r()*.8),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}};
MI.X={
 jel:{Y:jel,PADS,PUD,JAR,
  col(u,v,x,z,y,ny){const d=hyp(u,v),b=Math.max(0,Math.floor(y/1.15+.2));if(y<.55)return[mixc('#fff0dc','#f8d8c8',fb(x,z,.08,481,2)),0,.6];let c;if(d<PUD[2]+3&&y>5){c=y>15.4?mixc('#8a4a1c','#b0682c',fb(x,z,.09,483,2)):mixc('#ffd878','#f6bc58',sm(15,5,y));/* 焦糖往下流 */const a=Math.atan2(u,v),k=.5+.5*Math.sin(a*11+Math.sin(a*4)*2);if(y<=15.4&&y>14.6-k*6.5)c='#a45c24'}else c=JC[b%5];
   const e=sm(.97,.80,ny);c=mixc(c,'#ffffff',.10+.30*sm(.55,.75,fb(x,z,.05,485,2))*(1-e));return[mixc(c,mulc(c,.80),e*.7),0,0]},
  ok:(u,v)=>{const d=hyp(u,v);return d>34&&d<108&&hyp(u-JAR[0],v-JAR[1])>21&&PADS.every(p=>hyp(p[0]-u,p[1]-v)>7.5)},
  plant(q,c,put,r,Hg,CS,C){const x0=c.a*CS,z0=c.b*CS,G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=x0+(i+r())*G,Z=z0+(j+r())*G,u=X-q.x,v=Z-q.z,a=r(),b=r(),w=r(),yaw=r()*TAU,y=Hg(X,Z);if(y<.7||hyp(u-q.pier[0],v-q.pier[1])<13||!this.ok(u,v))continue;if(a<.10)put('jlol',X,Z,.8+w*.6,yaw);else if(a<.17)put('jcube',X,Z,.6+w*.9,yaw,[[1,.62,.70],[1,.82,.5],[.62,.95,.75],[.75,.72,1]][b*4|0]);else if(a<.22)put('jwaf',X,Z,.8+w*.5,yaw);else if(a<.27)put('jberry',X,Z,.7+w*.7,yaw);else if(a<.32)put('jcream',X,Z,.7+w*.8,yaw)}return[]},
  sites(q,site,P){for(const [u,v,k,f] of[[-13,96,'jarch',0],[-22,-84,'jlol',0],[22,-84,'jlol',1],[-17,-103,'jcream',0],[17,-103,'jcream',2],[26,64,'jcream',1],[0,0,'jcher',0]]){const p=P(u,v);site(k,p[0],p[1],f,{y:jel(u,v)})}},
  zone:(q,u,v)=>hyp(u,v)<34?'果凍島　焦糖布丁山':hyp(u-JAR[0],v-JAR[1])<24?'果凍島　女王的盤子':q.n,
  env(E,nt){const k=.62*(1-nt);E.a=mixc(E.a,'#7cc4f0',k);E.b=mixc(E.b,'#ffe0ea',k);E.fog=mixc(E.fog,mulc('#ffe2ea',1-nt*.6),.7);E.up=mixc(E.up,mulc('#ffd8e8',Math.max(...E.up)*1.12),.5);E.dn=mixc(E.dn,'#b88890',.4*(1-nt));E.fd=[.0022,.07,300,720]}},
 mus:{Y:mus,ARE,POST,LADY,
  col(u,v,x,z,y,ny){const n=fb(x,z,.05,491,2),m=fb(x,z,.016,493,2);let c=mixc('#4c7a3c','#8aa84a',n);c=mixc(c,'#6a5438',sm(.52,.66,m)*.8);c=mixc(c,'#7a6248',sm(.90,.72,ny));if(y<1.5)c=mixc(c,'#c8b88c',sm(1.5,.7,y));if(hyp(u-ARE[0],v-ARE[1])<21)c=mixc(c,'#8a6c48',.75*sm(21,15,hyp(u-ARE[0],v-ARE[1])));const g=sm(1.1,1.8,y)*sm(.62,.52,m);return[mulc(c,.92+.14*fb(x,z,.2,495,1)),g,(1-g)*.8]},
  ok:(u,v)=>hyp(u-ARE[0],v-ARE[1])>24&&hyp(u,v)<108&&LADY.every(p=>hyp(p[0]-u,p[1]-v)>7),
  plant(q,c,put,r,Hg,CS,C){const g=[],x0=c.a*CS,z0=c.b*CS,G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=x0+(i+r())*G,Z=z0+(j+r())*G,u=X-q.x,v=Z-q.z,a=r(),b=r(),w=r(),yaw=r()*TAU,y=Hg(X,Z);if(y<.9||hyp(u-q.pier[0],v-q.pier[1])<13||!this.ok(u,v))continue;const f=fb(X,Z,.016,493,2);if(a<.085)put(['sfly','spar','sfly','sblu','smor'][b*5|0],X,Z,.8+w*.6,yaw);else if(a<.15)put('smyc',X,Z,.8+w*.6,yaw);else if(a<.27)put(f<.56?'sclo':'smor',X,Z,.7+w*.7,yaw);else if(a<.30)put('sdan',X,Z,.8+w*.5,yaw);else if(a<.40&&f<.6)put('sgrs',X,Z,.7+w*.8,yaw);else if(a<.45)put('rock',X,Z,.6+w*1.4,yaw,[1.05,1,.92])}
   tuft(q,g,r,x0,z0,CS,Hg,520,(u,v)=>hyp(u-ARE[0],v-ARE[1])>19&&fb(u+q.x,v+q.z,.016,493,2)<.60,.95,'#4f8a3c','#a4c050');return g},
  sites(q,site,P){POST.forEach((p,i)=>{const e=P(...p);site('sfly',e[0],e[1],i,{y:mus(...p),sc:1.25})});for(const [u,v,k,f] of[[-12,98,'spar',0],[13,99,'smyc',0],[-20,70,'sgno',.6],[22,66,'sgno',-.7],[-4,58,'sgno',0]]){const p=P(u,v);site(k,p[0],p[1],f,{y:mus(u,v)})}},
  zone:(q,u,v)=>hyp(u-ARE[0],v-ARE[1])<24?'巨菇島　將軍的練兵場':hyp(u,v-66)<22?'巨菇島　蘑菇村':q.n,
  env(E,nt){const k=.6*(1-nt);E.a=mixc(E.a,'#5a9a9c',k);E.b=mixc(E.b,'#dcecc0',k);E.fog=mixc(E.fog,mulc('#c4dcb8',1-nt*.62),.7);E.up=mixc(E.up,mulc('#d0ecb8',Math.max(...E.up)),.4);E.fd=[.0042,.12,220,560]}}}}
