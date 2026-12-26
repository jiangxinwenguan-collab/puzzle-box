/* ===== 晨霧旅團（二之二之前，七續）：沉星島的地形 =====
   三十年前掉下來一顆星，砸出一圈很圓的石牆（形狀參考平瓜路特坑、狼溪坑：平地上一圈高起來的邊，裡面平平的）。
   C 坑的中心、RF 坑底半徑、RW 牆頂半徑；TEL 往下看的望遠鏡；GAP 牆上兩個缺口的方向。坑裡身體會變輕，規則在 26w4zc。 */
{const {TAU,lerp,sm,mixc,mulc,wrap}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'sta',n:'沉星島',x:-1800,z:OZ+2300,r:150,pier:[0,112],t:59});
const C=[0,-22],RF=50,RW=68,LK=17,GAP=[0,2.5],TEL=[-22,74],
 gap=(u,v)=>{const a=Math.atan2(u-C[0],v-C[1]),d=hyp(u-C[0],v-C[1]);return Math.max(...GAP.map(g=>sm(9,4.5,Math.abs(wrap(a-g))*d)))},
 Y=(u,v)=>{const d=hyp(u,v),n=fb(u+3100,v+3100,.024,881,3),e=hyp(u-C[0],v-C[1]);let y=1.6+sm(122,40,d)*3.2+(n-.5)*4.4*sm(14,40,hyp(u,v-110));y=Math.max(1.3,y);
  const w=sm(RW+30,RW,e)*(11.5+(n-.5)*5),in_=sm(RF,RW,e);y+=w*(1-gap(u,v)*.97)*(e<RW?in_*in_:1);
  if(e<RW)y=lerp(2.4+(n-.5)*.7*sm(LK,LK+10,e),y,in_);y=lerp(y,4.4,sm(12,7,hyp(u-TEL[0],v-TEL[1])));
  const p=hyp(u,v-110);if(p<18)y=lerp(y,1.5,sm(18,9,p));return lerp(y,-7,sm(112,138,d+(n-.5)*18*sm(16,40,p)))};
const cells=(c,r,CS,q,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
MI.X.sta={Y,C,RF,RW,LK,TEL,GAP,ARN:C,
 col(u,v,x,z,y,ny){const n=fb(x,z,.06,883,2),e=hyp(u-C[0],v-C[1]),k=gap(u,v);
  if(e<RF+6){/* 坑底：深紫灰的玻璃砂，中間是像鏡子的淺水 */let c=mixc('#8a80b0','#b8a8d8',n);c=mixc(c,'#f0e4ff',.5*sm(.62,.8,fb(x,z,.21,887,2)));const w=sm(LK+2,LK-1,e);c=mixc(c,'#1c2858',w*.92);if(e>LK-1&&e<LK+3)c=mixc(c,'#e8dcff',.5);return[c,0,.15+w*.75]}
  const g=sm(1.7,2.6,y)*sm(.78,.92,ny)*(1-sm(RW+16,RW+2,e)*.8)*(1-k*sm(RW+26,RW,e))*sm(.22,.42,n);let c=mixc('#a08e9c','#d0bcc0',n);if(y<2.2)c=mixc('#b8a8c0','#d8ccd8',n);c=mulc(c,ny<.84?.74:1);return[mixc(c,mixc('#8aa878','#c0cc98',n),g*.9),g,(1-g)*.2]},
 ok:(u,v)=>{const e=hyp(u-C[0],v-C[1]);return(e>RW+12||e<RF-4&&e>LK+4)&&gap(u,v)<.2&&hyp(u-TEL[0],v-TEL[1])>10},
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{const d=hyp(u,v);if(d>118||hyp(u,v-110)<14||!this.ok(u,v))return;const e=.8+w*.5,i=hyp(u-C[0],v-C[1])<RF;if(i){if(a<.05)put('shdS',X,Z,e,b*TAU);else if(a<.09)put('rckS',X,Z,e*.6,b*TAU)}else{if(a<.05)put('winS',X,Z,e,b*TAU);else if(a<.10)put('rckS',X,Z,e,b*TAU);else if(a<.12)put('shdS',X,Z,e*.6,b*TAU);else if(a<.24)put('fl2',X,Z,1,w*TAU)}});
  const g=[];for(let i=0;i<360;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z),n=fb(x,z,.06,883,2);if(y<2.4||!this.ok(u,v)||hyp(u-C[0],v-C[1])<RW||n<.34)continue;const m=.84+r()*.24,co=mixc('#8aa878','#c8d4a0',n);g.push(x,y-.03,z,.55*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 sites(q,site,P){for(const [u,v] of[[-9,100],[9,100]]){const p=P(u,v);site('lampS',p[0],p[1],0,{y:Y(u,v)})}{const p=P(TEL[0],TEL[1]);site('telS',p[0],p[1],0,{y:Y(TEL[0],TEL[1])})}
  /* 坑底一圈大碎片，尖端都朝著中間 */for(let i=0;i<9;i++){const a=i/9*TAU+.35,u=C[0]+Math.sin(a)*(RF-4),v=C[1]+Math.cos(a)*(RF-4);if(gap(u,v)>.05)continue;const p=P(u,v);site('shdS',p[0],p[1],i,{y:Y(u,v)-.2,s:2.1+(i%3)*.6})}},
 zone:(q,u,v)=>{const e=hyp(u-C[0],v-C[1]);return'沉星島　'+(e<LK+2?'星星掉下來的地方':e<RF+8?'很輕的坑底':hyp(u-TEL[0],v-TEL[1])<14?'觀星台':v>74?'打撈碼頭':'石牆外面')},
 env(E,nt){E.a=mixc(E.a,'#2a3070',.45);E.b=mixc(E.b,'#b088c8',.45);E.fog=mixc(E.fog,'#5a5090',.5);E.fd=[.0024,.07,280,680]}}}
