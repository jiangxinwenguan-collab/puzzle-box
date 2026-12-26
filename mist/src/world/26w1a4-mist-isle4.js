/* ===== 晨霧旅團（二之二之前，三續）：第四批特色島嶼的地形 =====
   倒吊島（flp，從鐘樓鎮去）：兩塊圓圓的地，北邊那塊其實是南邊那塊的背面；走過邊緣就翻到另一面。
   發條島（gea，從玫瑰港城去）：三圈會轉的圍牆，缺口的位置在 26w4q 裡算。
   幽燈船塚（wrk，晚上從獵月村去）：沙洲上堆滿沉船。
   只有地形和位置資料；規則在 26w4q，畫面在 26w4r。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'flp',n:'倒吊島',x:-800,z:OZ+3700,r:148,pier:[0,118],t:36},{k:'gea',n:'發條島',x:1000,z:OZ+2300,r:148,pier:[0,110],t:37},{k:'wrk',n:'幽燈船塚',x:200,z:OZ+2200,r:146,pier:[0,104],t:38});
/* 倒吊島：f 是哪一面（0 正面、1 背面），a 是角度（0 朝南、逆時針往東），r 是離那一面中心多遠 */
const FC=[[0,66],[0,-66]],FR=60,D=Math.PI/180,FW=[[60,180,300],[0,120,240]],HOLE=22,
 fof=(u,v)=>v>0?0:1,pol=(u,v)=>{const f=fof(u,v),x=u-FC[f][0],y=v-FC[f][1];return[f,(Math.atan2(x,y)/D+360)%360,hyp(x,y)]},xy=(f,a,r)=>[FC[f][0]+Math.sin(a*D)*r,FC[f][1]+Math.cos(a*D)*r],
 /* 每一面被三道牆分成三塊：正面 0 是碼頭那塊；背面從 0 度起算 */sec=(f,a)=>f?Math.floor(a/120)%3:Math.floor(((a+60)%360)/120),
 flp=(u,v)=>{const [f,,r]=pol(u,v),n=fb(u+500,v+500,.045,601,3);const e=FR-r+(n-.5)*2;return lerp(-7,4.2+(n-.5)*1.7*sm(3,10,e)*sm(HOLE-4,HOLE+6,r),sm(-1.2,.6,e))};
/* 發條島：[半徑, 幾段牆]；LV 三根發條桿 */
const RG=[[30,24],[58,36],[86,48]],pa=(r,a)=>[Math.sin(a)*r,Math.cos(a)*r],LV=[pa(37,2.4),pa(65,4.4),pa(93,.7)],zn=(u,v)=>{const d=hyp(u,v);return d<30?0:d<58?1:d<86?2:3},
 gea=(u,v)=>{const d=hyp(u,v),n=fb(u+700,v+700,.04,611,2);let y=2.0+n*.25;const p=hyp(u,v-110);if(p<14)y=lerp(y,1.5,sm(14,7,p));return lerp(y,-7,sm(110,134,d+(n-.5)*4*sm(20,40,p)))};
/* 幽燈船塚：HULL 沉船 [u, v, 朝向, 大小]；ARN 船長的甲板；LMP 三盞綠燈 */
const ARN=[0,-46],LMP=[0,1,2].map(i=>[ARN[0]+Math.sin(.5+i/3*TAU)*17,ARN[1]+Math.cos(.5+i/3*TAU)*17]),HULL=[[-62,30,.5,1.15],[58,42,-.7,1.05],[-70,-34,1.9,1.25],[72,-24,-1.7,1.2],[-28,66,2.3,.85],[34,8,1.2,.9],[-34,-2,-.4,.95],[0,-88,1.57,1.35],[40,-78,.9,.9]],
 wrk=(u,v)=>{const d=hyp(u,v),n=fb(u+1100,v+1100,.028,621,3);let y=1.5+n*3.2+Math.max(0,fb(u+1100,v+1100,.07,623,2)-.5)*3;y=lerp(y,2.6,sm(27,20,hyp(u-ARN[0],v-ARN[1])));for(const h of HULL)y=lerp(y,2.4,sm(16,8,hyp(u-h[0],v-h[1])));const p=hyp(u,v-104);if(p<18)y=lerp(y,1.5,sm(18,9,p));return lerp(y,-7,sm(104,134,d+(n-.5)*24*sm(16,40,p)))};
const far=(L,u,v,m)=>L.every(p=>hyp(p[0]-u,p[1]-v)>m),cells=(q,c,r,CS,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}},
 grass=(q,r,c,CS,Hg,N,ok,h,c1,c2)=>{const g=[];for(let i=0;i<N;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z);if(y<1.3||!ok(u,v))continue;const m=.84+r()*.24,f=c1.call?c1(u,v):0,co=mixc(f?f[0]:c1,f?f[1]:c2,fb(x,z,.05,617,2));g.push(x,y-.03,z,h*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g};
Object.assign(MI.X,{
 flp:{Y:flp,FC,FR,FW,HOLE,pol,xy,sec,
  col(u,v,x,z,y,ny){const [f,,r]=pol(u,v),n=fb(x,z,.06,631,2),g=sm(3.0,3.8,y)*sm(.8,.92,ny)*(r<HOLE?0:1);return[mixc(r<HOLE?(f?mixc('#7a6a9a','#9a88b8',n):mixc('#b8a890','#d0c0a4',n)):mixc('#8a7a90','#6a5a78',n),f?mixc('#8a6ab0','#c89ac8',n):mixc('#78b45c','#b0d070',n),g),g,(1-g)*.7]},
  ok(u,v){const [f,a,r]=pol(u,v);return r>HOLE+4&&r<50&&FW[f].every(w=>Math.abs(((a-w+540)%360)-180)*D*r>4.5)},
  plant(q,c,put,r,Hg,CS){cells(q,c,r,CS,(X,Z,u,v,a,b,w)=>{if(!this.ok(u,v)||hyp(u,v-118)<13)return;const f=fof(u,v);if(a<.05)put(f?'willow':'round',X,Z,.65+w*.3,b*TAU,f?[1.25,.8,1.5]:null);else if(a<.10)put('rock',X,Z,.5+w*.5,b*TAU,f?[1,.85,1.2]:null);else if(a<.28)put(['fl1','fl2','fern'][b*3|0],X,Z,1,w*TAU)});return grass(q,r,c,CS,Hg,420,(u,v)=>{const p=pol(u,v);return p[2]<57&&p[2]>HOLE+1},.5,(u,v)=>fof(u,v)?['#8a68b8','#e0a8d8']:['#6cae50','#bcd870'])},
  sites(q,site,P){const W=(f,a,r,t)=>{const p=xy(f,a,r),e=P(...p);site('mwall',e[0],e[1],t,{y:flp(...p),sink:.4,c:f?[.80,.70,1.02]:[1,.96,.86]})};
   for(const f of[0,1])for(const a of FW[f])for(let r=(f?HOLE:13)+2.6;r<58.5;r+=4.7)W(f,a,r,Math.atan2(-Math.cos(a*D),Math.sin(a*D)));
   for(let i=0;i<16;i++)W(0,i*22.5,12,i*22.5*D);for(let i=0;i<30;i++){const a=i*12;if(Math.abs(a-180)>13)W(1,a,HOLE,a*D)}
   const g=xy(1,180,HOLE),e=P(...g);site('mgate',e[0],e[1],Math.PI,{y:flp(...g),c:[.9,.8,1.05]});for(const [f,a,r,k,t] of[[0,28,38,'hut',.4],[0,332,38,'hut',-.4],[1,60,40,'hut',2],[1,150,38,'hut',3],[1,300,40,'pavil',0],[0,120,40,'pavil',0]]){const p=xy(f,a,r),e=P(...p);site(k,e[0],e[1],t,{y:flp(...p)})}},
  zone:(q,u,v)=>{const [f,,r]=pol(u,v);return'倒吊島　'+(f?r<HOLE?'鐘匠的房間':'背面':'正面')},
  env(E,nt){const b=MI.flip,k=.65*(1-nt*.7);E.a=mixc(E.a,b?'#5a3a98':'#4a90e0',k);E.b=mixc(E.b,b?'#ffb0c0':'#e0f4ff',k);E.fog=mixc(E.fog,mulc(b?'#d8a8d0':'#d8ecfa',1-nt*.55),.65);if(b)E.up=mixc(E.up,'#e0b8e8',.4);E.fd=[.0018,.07,320,760]}},
 gea:{Y:gea,RG,LV,zn,
  col(u,v,x,z,y,ny){const d=hyp(u,v),n=fb(x,z,.08,641,2),i=zn(u,v),B=[['#c8a060','#b08848'],['#a8825a','#8e6a48'],['#b89a70','#9a7e58'],['#8a8478','#74706a']][i];if(d>108)return[mixc('#c8b088','#a89070',n),0,.6];const a=Math.atan2(u,v),t=Math.abs(Math.sin(a*[8,14,22,30][i])),e=Math.abs((d%7)-3.5);let c=mixc(B[0],B[1],n);if(t<.10||e<.16)c=mulc(c,.72);if(Math.abs(d-RG[Math.min(2,i)][0])<1.6)c=mulc(c,.6);return[c,0,.2]},
  ok:(u,v)=>{const d=hyp(u,v);return d>36&&d<104&&RG.every(g=>Math.abs(d-g[0])>5)&&far(LV,u,v,4)},
  plant:()=>[],
  sites(q,site,P){for(const [u,v] of[[-9,98],[9,98],[-24,100],[24,100]]){const p=P(u,v);site('lampS',p[0],p[1],0,{y:gea(u,v)})}},
  zone:(q,u,v)=>'發條島　'+['正中央','內圈','中圈','外圈'][zn(u,v)],
  env(E,nt){const k=.45*(1-nt);E.a=mixc(E.a,'#c89a6a',k);E.b=mixc(E.b,'#ffeccc',k);E.fog=mixc(E.fog,mulc('#ecd8b4',1-nt*.6),.6);E.fd=[.0026,.10,260,620]}},
 wrk:{Y:wrk,ARN,LMP,HULL,
  col(u,v,x,z,y,ny){const n=fb(x,z,.07,651,2),d=hyp(u-ARN[0],v-ARN[1]);if(d<20){const s=Math.abs((u*.5)%1);return[mulc(mixc('#6a5240','#84684e',n),s<.10?.6:1),0,.3]}const w=HULL.some(h=>hyp(u-h[0],v-h[1])<9);return[mixc(mixc(w?'#6a6050':'#8a8a78','#a8a48c',n),'#5a7a68',sm(.55,.72,fb(x,z,.04,653,2))*.7),0,.7]},
  ok:(u,v)=>hyp(u-ARN[0],v-ARN[1])>26&&HULL.every(h=>hyp(u-h[0],v-h[1])>10)&&hyp(u,v)<100,
  plant(q,c,put,r,Hg,CS){cells(q,c,r,CS,(X,Z,u,v,a,b,w)=>{if(!this.ok(u,v)||hyp(u,v-104)<12)return;if(a<.06)put('rock',X,Z,.5+w*.8,b*TAU,[.8,.95,.9]);else if(a<.11)put('mcoral',X,Z,.6+w*.5,b*TAU,[.7,.9,.85]);else if(a<.15)put('mshell',X,Z,.7+w*.6,b*TAU);else if(a<.21)put('reed',X,Z,1,w*TAU)});return[]},
  sites(q,site,P){for(const [u,v] of[[-8,94],[8,94],[-14,78],[14,78]]){const p=P(u,v);site('lampS',p[0],p[1],0,{y:wrk(u,v)})}},
  zone:(q,u,v)=>hyp(u-ARN[0],v-ARN[1])<21?'幽燈船塚　船長的甲板':'幽燈船塚',
  env(E,nt){E.fog=mixc(E.fog,'#2c5a58',.35);E.up=mixc(E.up,'#8ae0c0',.25);E.fd=[.0050,.16,170,460]}}})}
