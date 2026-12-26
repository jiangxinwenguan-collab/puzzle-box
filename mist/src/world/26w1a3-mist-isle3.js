/* ===== 晨霧旅團（二之二之前，再續）：第三批特色島嶼的地形 =====
   風箏島（kit，從氈花村去）：五塊浮在高處的草崖，中間沒有路，要靠風箏飛。
   沉鐘島（bel，從湛月湖鎮去）：島中間一座凹下去的古城，退潮才露出來。
   這裡只有地形和位置資料；規則在 26w4n，畫面在 26w4o，換畫面時規則不用動。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'kit',n:'風箏島',x:200,z:OZ+3700,r:140,pier:[0,98],t:34},{k:'bel',n:'沉鐘島',x:1000,z:OZ+3700,r:140,pier:[0,100],t:35});
/* 崖：[u, v, 半徑, 名字]；0 南 1 西 2 北 3 東 4 中 */
const CL=[[0,88,26,'南崖'],[-92,0,27,'西崖'],[0,-90,30,'北崖'],[92,0,27,'東崖'],[0,0,29,'中崖']],TOP=14,LK=[[0,4],[1,4],[2,4],[3,4]],
 cl=(u,v)=>{let b=-1,e=2;CL.forEach((c,i)=>{const d=hyp(u-c[0],v-c[1])-c[2];if(d<e){e=d;b=i}});return b},
 /* 起飛台：從 a 往 b 的那一邊 */pad=(a,b)=>{const p=CL[a],q=CL[b],d=hyp(q[0]-p[0],q[1]-p[1]),k=(p[2]-5)/d;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]},
 PAD=LK.flatMap(([a,b])=>[{a,b,p:pad(a,b)},{a:b,b:a,p:pad(b,a)}]),CHM=CL.map(c=>[c[0]+c[2]*.42,c[1]+c[2]*.42]),BOX=[-9,86],LN=[0,1,2].map(i=>{const a=.5+i/3*TAU;return[CL[2][0]+Math.sin(a)*17,CL[2][1]+Math.cos(a)*17]}),
 kit=(u,v)=>{let e=-99;for(const c of CL)e=Math.max(e,c[2]-hyp(u-c[0],v-c[1])+(fb(u+300,v+300,.09,501,2)-.5)*2.4);const n=fb(u+300,v+300,.05,503,2);return lerp(-7,TOP+(n-.5)*1.6*sm(3,9,e),sm(-1.3,.5,e))};
/* 沉鐘島：外面一圈沙丘，裡面是古城的石板地 */
const CR=66,BEL=Array.from({length:5},(_,i)=>{const a=.63+i/5*TAU;return[Math.sin(a)*44,Math.cos(a)*44]}),PLG=[0,1,2].map(i=>{const a=1.05+i/3*TAU;return[Math.sin(a)*15.5,Math.cos(a)*15.5]}),SHB=[-7,90],
 bel=(u,v)=>{const d=hyp(u,v),n=fb(u+900,v+900,.03,511,3),e=d+(n-.5)*14*sm(90,110,d)*sm(16,40,hyp(u,v-100));let y=lerp(1,3.7+n*1.4,sm(CR,CR+13,d));if(d<CR)y+=.10*Math.max(0,Math.sin(u*.9)*Math.sin(v*.9));const p=hyp(u,v-100);if(p<16)y=lerp(y,1.5,sm(16,8,p));return lerp(y,-7,sm(108,134,e))};
const grass=(q,g,r,c,CS,Hg,N,ok,h,c1,c2)=>{for(let i=0;i<N;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z);if(y<1.6||!ok(u,v))continue;const m=.84+r()*.24,co=mixc(c1,c2,fb(x,z,.05,517,2));g.push(x,y-.03,z,h*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g};
const inC=(u,v,m)=>CL.some(c=>hyp(u-c[0],v-c[1])<c[2]-m),far=(L,u,v,m)=>L.every(p=>hyp(p[0]-u,p[1]-v)>m),cells=(q,c,r,CS,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
Object.assign(MI.X,{
 kit:{Y:kit,CL,PAD,CHM,BOX,LN,TOP,cl,
  col(u,v,x,z,y,ny){const n=fb(x,z,.06,521,2);let c=mixc('#6fae52','#a9cc66',n),g=sm(TOP-2.4,TOP-1.2,y)*sm(.80,.92,ny);c=mixc(mixc('#b89a78','#8a7058',fb(x,z,.13,523,2)),c,g);return[c,g,(1-g)*.8]},
  ok:(u,v)=>inC(u,v,5)&&far(PAD.map(p=>p.p),u,v,4.5)&&far(CHM,u,v,3)&&hyp(u-BOX[0],v-BOX[1])>4&&hyp(u-CL[2][0],v-CL[2][1])>21,
  plant(q,c,put,r,Hg,CS){const g=[];cells(q,c,r,CS,(X,Z,u,v,a,b,w)=>{if(!this.ok(u,v)||hyp(u,v-98)<11)return;if(a<.05)put('round',X,Z,.7+w*.3,b*TAU);else if(a<.10)put('rock',X,Z,.5+w*.6,b*TAU);else if(a<.28)put(['fl1','fl2','bush'][b*3|0],X,Z,1,w*TAU)});return grass(q,g,r,c,CS,Hg,460,(u,v)=>inC(u,v,2),.5,'#6aa84c','#b8d46a')},
  sites(q,site,P){for(const i of[1,3,4]){const c=CL[i],p=P(c[0]-c[2]*.5,c[1]-c[2]*.45);site('hut',p[0],p[1],.8,{y:kit(c[0]-c[2]*.5,c[1]-c[2]*.45)})}},
  zone:(q,u,v)=>{const i=cl(u,v);return i<0?q.n:q.n+'　'+CL[i][3]},
  env(E,nt){const k=.6*(1-nt);E.a=mixc(E.a,'#3f9be8',k);E.b=mixc(E.b,'#dff2ff',k);E.fog=mixc(E.fog,mulc('#dcefff',1-nt*.6),.6);E.fd=[.0014,.05,340,800]}},
 bel:{Y:bel,CR,BEL,PLG,SHB,
  col(u,v,x,z,y,ny){const d=hyp(u,v),n=fb(x,z,.07,531,2);if(d<CR+4){const t=Math.min(Math.abs((u*.28)%1),Math.abs((v*.28)%1));let c=mixc('#6f8f8c','#9ab4a8',n);if(t<.10)c=mulc(c,.72);c=mixc(c,'#4f8f78',sm(.55,.7,fb(x,z,.04,533,2))*.6);return[c,0,.5]}const g=sm(3.4,4.2,y)*sm(.4,.6,n);return[mixc(mixc('#e8d6a8','#cdb482',n),'#8aa860',g),g,(1-g)*.8]},
  ok:(u,v)=>{const d=hyp(u,v);return(d>24&&d<CR-3||d>CR+12)&&d<104&&far(BEL,u,v,6)&&hyp(u-SHB[0],v-SHB[1])>5},
  plant(q,c,put,r,Hg,CS){const g=[];cells(q,c,r,CS,(X,Z,u,v,a,b,w)=>{const d=hyp(u,v);if(!this.ok(u,v)||hyp(u,v-100)<12)return;if(d<CR){if(a<.05)put('mcoral',X,Z,.8+w*.6,b*TAU);else if(a<.09)put('mshell',X,Z,.8+w*.7,b*TAU);else if(a<.13)put('rock',X,Z,.5+w*.6,b*TAU,[.8,1,.95])}else if(a<.06)put('round',X,Z,.7+w*.3,b*TAU);else if(a<.2)put(['reed','bush','fern'][b*3|0],X,Z,1,w*TAU)});return grass(q,g,r,c,CS,Hg,300,(u,v)=>hyp(u,v)>CR+13,.55,'#7fa85c','#c4c878')},
  sites(q,site,P){for(let i=0;i<5;i++){const a=.63+(i+.5)/5*TAU,u=Math.sin(a)*46,v=Math.cos(a)*46,p=P(u,v);site(i%2?'pavil':'mgate',p[0],p[1],a,{y:bel(u,v)});for(const s of[-1,1]){const b=a+s*.42,w=[Math.sin(b)*33,Math.cos(b)*33],e=P(...w);site('mwall',e[0],e[1],b+.3*s,{y:bel(...w),sink:.6,c:[.72,.86,.82]})}}},
  zone:(q,u,v)=>{const d=hyp(u,v);return d<21?'沉鐘島　大鐘廣場':d<CR+3?'沉鐘島　海底古城':q.n},
  env(E,nt){const k=.5*(1-nt);E.a=mixc(E.a,'#4a8ea8',k);E.b=mixc(E.b,'#d8ece4',k);E.fog=mixc(E.fog,mulc('#bcd8d4',1-nt*.6),.6);E.fd=[.0030,.10,260,620]}}})}
