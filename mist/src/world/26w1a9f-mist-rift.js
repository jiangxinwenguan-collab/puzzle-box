/* ===== 晨霧旅團（二之二之前，十三續）：霧之裂縫的地形 =====
   霧是由大家沒講完的話組成的。裂縫裡面是一疊很大的稿紙：四張紙疊在一起，上面印著格子，中間是寫句子的桌子。
   SH 四張紙（中心、半寬、半長、轉角、高度、格線顏色）、DSK 桌子、RA 句子發生的地方、BA 句點先生的地方。規則在 26w4zo。
   鉛字架對照 Google 地圖上台北日星鑄字行的使用者照片（只看，沒有放進遊戲）：一排排斜斜靠著的長架子、深色的小格子、淺色木條、磨石子走道。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot;
MI.L.push({k:'rft',n:'霧之裂縫',x:3400,z:4700,r:150,pier:[0,86],t:65});
const SH=[[0,36,34,58,.0,2.2,'#7ab08a'],[-54,22,25,35,.10,2.5,'#8aa8d8'],[56,4,22,22,-.13,2.6,'#d88a8a'],[0,-44,27,27,.08,2.9,'#c8a050']],DSK=[0,22,8],RA=[0,-44,21],BA=[56,4,17],
 loc=(q,u,v)=>{const c=Math.cos(q[4]),s=Math.sin(q[4]),a=u-q[0],b=v-q[1];return[a*c-b*s,a*s+b*c]},
 sd=(q,u,v)=>{const p=loc(q,u,v);return Math.max(Math.abs(p[0])-q[2],Math.abs(p[1])-q[3])},
 on=(u,v)=>{let k=-1;SH.forEach((q,i)=>{if(sd(q,u,v)<0)k=i});return k},
 Y=(u,v)=>{let y=-7;SH.forEach(q=>{const d=sd(q,u,v),e=d<-.2?q[5]+.35*sm(-3,-.2,d)*(.4+fb(u+90,v+90,.12,971,2)):lerp(q[5]+.2,-7,sm(-.2,4,d));if(d<0||e>y)y=d<0?e:Math.max(y,e)});return y};
const RK=[[-10,72,1.57],[-10,60,1.57],[-10,48,1.57],[10,72,-1.57],[10,60,-1.57],[10,48,-1.57],[24,30,-1.2],[-24,-8,.6]],
 BK=[[24,62,-.4,1],[-24,56,.5,1.15],[25,2,-1.3,.9]],
 BL=[[-66,2],[-40,48],[-72,44],[30,80],[-28,82],[70,22],[40,-14],[-22,-64],[23,-66]];
const cells=(c,r,CS,q,f)=>{const G=5.4;for(let j=0;j<5;j++)for(let i=0;i<5;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
const busy=(u,v)=>hyp(u-DSK[0],v-DSK[1])<11||hyp(u-RA[0],v-RA[1])<24||hyp(u-BA[0],v-BA[1])<19||Math.abs(u)<5&&v>20||RK.concat(BK).some(s=>hyp(u-s[0],v-s[1])<6);
MI.X.rft={Y,SH,DSK,RA,BA,RK,BK,on,
 /* 現在這句話發生在哪裡：規則只寫這裡，天空跟著變 */sky:{k:'',u:0},
 col(u,v,x,z,y,ny){const i=on(u,v),n=fb(x,z,.07,975,2);if(i<0)return[mixc('#c8bca0','#e8dcc0',n),0,0];const q=SH[i],p=loc(q,u,v),d=-sd(q,u,v);let c=mixc('#f4ecd8','#fffaf0',n);
  /* 稿紙的格子：一直行一直行，中間隔一條細縫 */const m=(a,b)=>((a%b)+b)%b,X=m(p[0]+200,3.5),Z=m(p[1]+200,2.7),in_=d>2.2;if(in_){const w=.075,l=Math.max(sm(w,.01,Math.abs(X-.05)),sm(w,.01,Math.abs(X-2.75)),X<2.8?sm(w,.01,Math.abs(Z-.05)):0);c=mixc(c,q[6],l*.85)}c=mixc(c,q[6],sm(.28,.12,Math.abs(d-1.8))*.9);
  /* 打翻的墨水 */const k=fb(x+40,z,.03,977,3);c=mixc(c,'#4a5068',.8*sm(.70,.76,k)*(hyp(u-DSK[0],v-DSK[1])>12?1:0));if(i===3){const a=hyp(u-RA[0],v-RA[1]);c=mixc(c,'#3a4460',sm(.35,.1,Math.abs(a-RA[2])))}if(i===2){const a=hyp(u-BA[0],v-BA[1]);c=mixc(c,'#2a2a34',sm(.9,.6,Math.abs(a-BA[2]+1)))}
  if(i===0&&Math.abs(u)<3.2&&v>30)c=mixc(c,mixc('#c8ccc8','#dfe2dc',fb(x,z,.9,979,1)),sm(3.2,2.8,Math.abs(u)));return[mulc(c,ny<.8?.8:1),0,0]},
 ok:(u,v)=>sd(SH[1],u,v)<-5&&!busy(u,v),
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{if(on(u,v)<0||busy(u,v)||SH.every(s=>sd(s,u,v)>-2))return;if(a<.10)put('balR',X,Z,.5+w*.7,b*TAU);else if(a<.13)put('plnR',X,Z,.8+w*.4,b*TAU);else if(a<.15)put('clpR',X,Z,.9+w*.4,b*TAU)});return[]},
 sites(q,site,P){const H=(k,u,v,r,o)=>{const p=P(u,v);site(k,p[0],p[1],r,Object.assign({y:Y(u,v)},o))};
  SH.forEach((q,i)=>{const p=P(q[0],q[1]);site('shR'+i,p[0],p[1],q[4],{y:q[5]})});H('dskR',DSK[0],DSK[1],0);RK.forEach(([u,v,r])=>H('rakR',u,v,r));BK.forEach(([u,v,r,s])=>H('bokR',u,v,r,{s}));BL.forEach(([u,v],i)=>H('balR',u,v,i*1.3,{s:2.2+(i%3)*.6}));
  H('crkR',0,-72,0);H('inkR',-27,24,.3);H('inkR',74,-16,1.2,{s:.8});H('penR',29,46,.4);H('penR',-76,20,-.5);H('eraR',38,20,.5);H('lamR',-7.5,15,.7);H('lamR',22,-26,-2.4,{s:1.3});H('fulR',56,-20,0)},
 zone:(q,u,v)=>'霧之裂縫　'+(hyp(u-RA[0],v-RA[1])<25?'還沒發生的地方':hyp(u-BA[0],v-BA[1])<20?'話題的盡頭':hyp(u-DSK[0],v-DSK[1])<13?'寫句子的桌子':u<-30?'打草稿的地方':v>40?'鉛字架走道':'稿紙上面'),
 env(E,nt){const s=MI.X.rft.sky,k=s.u;E.a=mixc(E.a,'#e8e4f0',.75*(1-nt*.6));E.b=mixc(E.b,'#fff8ec',.8*(1-nt*.6));E.fog=mixc(E.fog,mulc('#f4f0ec',1-nt*.6),.85);E.fd=[.0045,.10,160,420];if(k>0){const C={ice:'#b8e4ff',jelly:'#ffc0e0',moon:'#2a3058',storm:'#5a6078',dark:'#0a0c18',small:'#e8d0b0',belt:'#d8d0c0',lib:'#e8c890'}[s.k];if(C){const a=s.k==='dark'?.90:s.k==='moon'?.85:.55;E.a=mixc(E.a,C,a*k);E.b=mixc(E.b,C,a*k);E.fog=mixc(E.fog,C,a*k);if(s.k==='dark'){E.up=mulc(E.up,1-.58*k);E.dn=mulc(E.dn,1-.58*k);E.sc=mulc(E.sc,1-.75*k)}if(s.k==='moon'){E.up=mulc(E.up,1-.25*k)}}}}}}
