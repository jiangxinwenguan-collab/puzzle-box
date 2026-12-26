/* ===== 晨霧旅團（二之二之前，十二續）：龜背島的地形 =====
   一隻很大的烏龜，背殼就是整座島：六角形的殼片、中間凹一點的縫、外圈一片一片的裙邊。碼頭在尾巴，頭在最北邊，四隻腳露在外面。
   HX 殼片中心（算縫用）、STK 疊疊龜的木台、ARN 賽跑場、SHP 龜殼百貨的六個攤、HU 殼屋、SG 五塊路牌。規則在 26w4zm。
   龜殼對照 iNaturalist：亞達伯拉象龜 67636056、182469268，蘇卡達象龜 4292491、29701391（殼片一格一格往上隆起、邊緣翹起來）。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot;
MI.L.push({k:'tur',n:'龜背島',x:2600,z:4700,r:150,pier:[0,112],t:64});
const STK=[30,18,7],ARN=[0,-58,20],SQ=[-26,22,13],
 SHP=[0,1,2,3,4,5].map(i=>{const a=-1.9+i*.62;return[SQ[0]+Math.sin(a)*10,SQ[1]+Math.cos(a)*10,a+Math.PI]}),
 HU=[[-52,52,.9,1.1],[-34,66,2.6,.9],[34,62,-2.4,1.05],[52,44,-1.2,.9],[-58,14,1.5,1],[56,8,-1.6,1.1]],
 SG=[[10,92,'尾巴旁邊'],[-58,34,'殼屋後面'],[62,-22,'右邊的殼緣'],[-52,-44,'左邊的菜園'],[9,-86,'脖子前面']],
 GD=[[-56,-26],[-44,-30],[58,-44]],
 E_=(u,v)=>hyp(u/82,(v+2)/114),
 /* 六角格：最近和第二近的中心差多少，差越小越靠近縫 */hex=(u,v)=>{const S=27,h=S*.866;let a=99,b=99,n=0;const r0=Math.round(v/h);for(let r=r0-1;r<r0+2;r++){const o=r&1?S/2:0,c0=Math.round((u-o)/S);for(let c=c0-1;c<c0+2;c++){const d=hyp(u-(c*S+o),v-r*h);if(d<a){b=a;a=d;n=(r*7+c*3+99)%5}else if(d<b)b=d}}return[b-a,n,a]},
 flat=(u,v)=>Math.max(sm(STK[2]+3,STK[2],hyp(u-STK[0],v-STK[1])),sm(ARN[2]+5,ARN[2],hyp(u-ARN[0],v-ARN[1])),sm(SQ[2]+3,SQ[2]-1,hyp(u-SQ[0],v-SQ[1])),sm(18,9,hyp(u,v-108))),
 dome=(u,v)=>{const e=E_(u,v);return 3.0+7.5*(1-Math.pow(Math.min(1,e/.96),2))},
 Y=(u,v)=>{const e=E_(u,v),f=flat(u,v),h=hex(u,v),n=fb(u+3300,v+3300,.05,951,2);let y=dome(u,v);y+=(1-f)*(.9*sm(14,2,h[2])-.75*sm(2.4,.3,h[0])+(n-.5)*.5);
  if(f>0){const c=[[...STK],[...ARN],[...SQ]].reduce((a,q)=>hyp(u-q[0],v-q[1])<hyp(u-a[0],v-a[1])?q:a);y=hyp(u,v-108)<18?lerp(y,1.7,sm(18,9,hyp(u,v-108))):lerp(y,dome(c[0],c[1])+.4,f)}
  /* 裙邊往外翹，再往下掉進海裡 */y=lerp(y,1.9,sm(.90,.99,e)*(1-sm(18,9,hyp(u,v-108))));return lerp(y,-7,sm(1.0,1.13,e))};
const cells=(c,r,CS,q,f)=>{const G=4.6;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
const busy=(u,v)=>flat(u,v)>.05||HU.some(s=>hyp(u-s[0],v-s[1])<7)||Math.abs(u)<4.5&&v>-40||GD.some(g=>hyp(u-g[0],v-g[1])<6);
MI.X.tur={Y,STK,ARN,SQ,SHP,HU,SG,GD,
 col(u,v,x,z,y,ny){const n=fb(x,z,.07,953,2),h=hex(u,v),e=E_(u,v),k=['#9a7a4c','#a8864e','#8c7048','#b0905a','#94784a'][h[1]];let c=mixc(k,mulc(k,1.25),n);c=mixc(c,'#d8b878',.35*sm(12,3,h[2]));c=mixc(c,'#4e3c2a',.8*sm(2.2,.5,h[0]));
  const rim=sm(.88,.93,e);c=mixc(c,Math.sin(Math.atan2(u/82,(v+2)/114)*22)>0?'#8c6e44':'#b89458',rim*.9);const a=hyp(u-ARN[0],v-ARN[1]),tr=sm(10.2,10.8,a)*sm(15.8,15.2,a);c=mixc(c,'#d8a06a',tr);const ln=Math.max(sm(.35,.12,Math.abs(a-10.6)),sm(.35,.12,Math.abs(a-15.4)),sm(.25,.10,Math.abs(a-13)));c=mixc(c,'#fff6e4',ln*.95);
  const sq=sm(SQ[2],SQ[2]-1.5,hyp(u-SQ[0],v-SQ[1]));c=mixc(c,mixc('#d8c4a0','#e8d8b8',n),sq);if(Math.abs(u)<3.4&&v>-38&&v<106)c=mixc(c,'#d8c4a0',.8*sm(3.4,2.6,Math.abs(u)));const g=sm(.40,.62,fb(x,z,.045,955,3))*(1-rim)*(1-tr)*(1-sq)*sm(.6,1.8,h[0])*(1-sm(3.6,2.6,Math.abs(u))*(v>-38?1:0))*(a<16?0:1);if(y<.4)c=mixc(c,'#6a7a5a',.7);c=mulc(c,ny<.8?.74:1);
  return[mixc(c,mixc('#6fa050','#9ab860',n),g*.94),g,(1-g)*.3]},
 ok:(u,v)=>E_(u,v)<.86&&v<70&&!busy(u,v)&&hyp(u-ARN[0],v-ARN[1])>26,
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{const y=Hg(X,Z);if(E_(u,v)>.88||y<1.6||busy(u,v)||hex(u,v)[0]<1.6)return;const e=.8+w*.5;if(a<.07)put('treT',X,Z,e*1.1,b*TAU);else if(a<.13)put('mshT',X,Z,e,b*TAU);else if(a<.17)put('rokX',X,Z,e*.8,b*TAU)});
  const g=[];for(let i=0;i<420;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z);if(y<1.8||E_(u,v)>.9||busy(u,v)||fb(x,z,.045,955,3)<.52||hex(u,v)[0]<1.2)continue;const m=.84+r()*.24,co=mixc('#7aa852','#b8c468',r());g.push(x,y-.03,z,.55*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 sites(q,site,P){const H=(k,u,v,r,o)=>{const p=P(u,v);site(k,p[0],p[1],r,Object.assign({y:Y(u,v)},o))};
  H('hedT',-2,-122,Math.PI,{y:0});for(const [u,v,r] of[[-80,-66,-2.4],[80,-66,2.4],[-78,66,-1.0],[78,66,1.0]])H('legT',u,v,r,{y:-3.2});H('talT',-20,116,.2,{y:-1.0});
  HU.forEach(([u,v,r,s],i)=>H('hutT',u,v,r,{s}));SHP.forEach(([u,v,r])=>H('stlT',u,v,r));H('stkT',STK[0],STK[1],0);H('gatT',0,-42.6,0);for(const [u,v,r] of SG)H('sgnT',u,v,0);for(const [u,v] of GD)H('letT',u,v,0);
  for(const [u,v,r] of[[4.4,86,0],[-4.4,58,Math.PI],[4.4,30,0]])H('mbxT',u,v,r)},
 zone:(q,u,v)=>'龜背島　'+(hyp(u-ARN[0],v-ARN[1])<24?'三十年前的賽跑場':v<-92?'脖子前面':hyp(u-SQ[0],v-SQ[1])<14?'龜殼百貨':hyp(u-STK[0],v-STK[1])<9?'疊疊台':v>30?'殼屋村':GD.some(g=>hyp(u-g[0],v-g[1])<12)?'生菜園':'慢慢的背'),
 env(E,nt){const k=.45*(1-nt);E.a=mixc(E.a,'#7ab0d8',k);E.b=mixc(E.b,'#fff0c8',k);E.fog=mixc(E.fog,mulc('#f0e8cc',1-nt*.6),.6);E.fd=[.0022,.07,280,680]}}}
