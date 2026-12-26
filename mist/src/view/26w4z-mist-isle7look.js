/* ===== 晨霧旅團：巨獸島的畫面 MI7V（只讀 26w4y 的狀態，不改規則；換畫質時改這一檔就好）===== */
const MI7V=(()=>{const {V,M,TAU,mb}=MG,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),hyp=Math.hypot,R=Math.random;
function bind(G,Q){const o={};for(const k of['dyn','fx','hud','map'])o[k]=Q[k];const I=Q.I,U=Q.Z7,{T,E,KS,KN,COL,PAIR}=U,P=()=>G.P,W=p=>[MI.L[15].x+p[0],MI.L[15].z+p[1]],yy=w=>MW.H(w[0],w[1]),near=(w,r)=>hyp(w[0]-P().x,w[1]-P().z)<r;let md=null;
 const fruit=()=>{const q=mb();q.mat(0).ball(0,.34,0,.36,.34,.36,'#f08a3a',12);for(let i=0;i<6;i++){const a=i/6*TAU;q.mat(0).ball(Math.sin(a)*.20,.34,Math.cos(a)*.20,.19,.30,.19,i%2?'#f0a04a':'#e87a30',8)}q.mat(4);for(let i=0;i<4;i++)q.leaf([0,.62,0],.30,[Math.sin(i*1.57),.5,Math.cos(i*1.57)],0,'#5aa844',[0,1,0],i);return q},
  egg=()=>{const q=mb();q.mat(0).lathe(0,0,0,[[1e-3,0],[.42,.10],[.60,.42],[.52,.86],[.28,1.18],[1e-3,1.30]],(p,j)=>(p*3+j*5)%7<2?'#8ac08a':'#f4ecd0',14);return q},
  sand=()=>{const q=mb();q.mat(0).lathe(0,-.1,0,[[2.2,0],[1.9,.34],[1.4,.42],[.9,.16],[1e-3,.12]],'#d8b070',18);return q},
  turt=()=>{const q=mb();q.add(MG.sdf([{e:[0,.35,0,1.7,.85,2.1],co:'#6a8a5a',k:.2},{c:[0,.35,1.9,0,1.0,2.8,.42,.36],co:'#9ab87a',k:.25},{e:[0,1.15,3.0,.44,.38,.55],co:'#9ab87a',k:.15},{e:[1.7,.05,1.2,.9,.18,.45],co:'#8aa86a',mx:1,k:.15}],{n:36}));for(const s of[-1,1])q.mat(0).ball(s*.38,1.28,3.2,.10,.12,.10,'#1c2420',8);/* 椅子 */for(const z of[-.6,.5]){q.mat(0).box(0,1.45,z,1.5,.14,.6,'#c8704a').box(0,1.85,z-.32,1.5,.8,.12,'#d8845a')}return q};
 const mo=()=>md||(md=(v=>({fr:v.up(fruit()),egg:v.up(egg()),sand:v.up(sand()),tu:v.up(turt())}))(G.Z.v));
 const big=(v,i,x,y,z,f,s,sh)=>MM.draw(v,G.mm(KS[i]),M.ch(M.T(x,y,z),M.R([0,1,0],f),M.S(2.1,2.1,2.1)),Object.assign({t:G.t+i*3,mv:0,ph:0,wind:0,act:0,air:0,dz:0,run:0,sd:i},s),sh?{}:{ol:.03});
 Q.dyn=(v,sh,D,mr)=>{o.dyn(v,sh,D,mr);const h=U.here(),t=G.t,p=P(),m=mo(),RR=sh?26:110;
  if(!h){if(MW.on===6&&MI.here<0){const s=I.st[15].p;if(s&&near(s,RR)){const e=I.st[15].sea||s;v.draw(m.tu,mr(e[0],-.15+Math.sin(t*1.1)*.08,e[1],I.st[15].f||1.2,1.15),{})}}return}
  T.FR.forEach((q,i)=>{const w=W(q);if(!near(w,RR))return;if(U.fr[i]<=0)for(let k=0;k<3;k++)v.draw(m.fr,mr(w[0]+Math.sin(k*2.1)*.42,yy(w)+.12+(k===2?.34:0),w[1]+Math.cos(k*2.1)*.42,k,.9),{})});
  {const w=W(T.EGG);if(near(w,RR)){v.draw(m.sand,mr(w[0],yy(w),w[1],0,1),{});if(!E.egg)v.draw(m.egg,M.ch(mr(w[0],yy(w)+.12,w[1],.4,1),M.R([0,0,1],Math.sin(t*(U.eg>0?16:1.5))*(U.eg>0?.04+U.eg*.012:.03))),{ol:.02})}}
  T.NEST.forEach((q,i)=>{const w=W(q);if(!near(w,RR)||U.ride&&U.ride.i===i)return;big(v,i,w[0],yy(w)+.1,w[1],i*2+.6,{act:U.pal(i)&&near(w,8)?Math.max(0,Math.sin(t*3))*.5:0},sh)});
  const r=U.ride;if(r&&!p.die&&!p.boat){const y=p.y+(p.air||0);big(v,r.i,p.x-Math.sin(p.f)*.25,y,p.z-Math.cos(p.f)*.25,p.f,{mv:p.mv,ph:t*8*(p.mv>.1?1:0),act:r.act||0,run:p.mv>.8?1:0},sh)}
  const w=U.war;if(w&&w.st===2&&w.win===2&&w.fx)v.draw(m.fr,mr(w.fx[0],yy(w.fx),w.fx[1],0,3.4*(1-w.t/8)),{ol:.02})};
 Q.fx=(v,Z,nt)=>{o.fx(v,Z,nt);const t=G.t,p=P();if(!U.here()){if(MW.on===6&&MI.here<0){const s=I.st[15].p;if(s&&near(s,60))v.flat(s[0],yy(s)+.1,s[1],2,t*.5,3,'#ffe8b0',.7,.9)}return}
  const w=U.war;if(w&&w.st<2){const c=W(T.WAR[w.i]);if(near(c,120)){v.flat(c[0],yy(c)+.12,c[1],12,t*.15,3,'#ffd080',.35+.15*Math.sin(t*3),1);if(w.st===0)v.line([c[0],yy(c),c[1]],[c[0],yy(c)+26,c[1]],.5,'#ffd080',.30,1)}for(const m of w.ms)if(!m.dead)v.flat(m.x,yy([m.x,m.z])+.08,m.z,m.r*1.6*m.s,0,3,COL[m.wr?w.b:w.a],.8,.9)}
  const n=U.elder();if(n>=0){const c=W(T.NEST[n]);v.flat(c[0],yy(c)+.5,c[1],4.2,t*.4,3,COL[n],.7,1)}
  T.FR.forEach((q,i)=>{if(U.fr[i]>0)return;const c=W(q);if(near(c,26))v.flat(c[0],yy(c)+.08,c[1],1.2,t,3,'#ffb070',.5,.9)});
  if(U.eg>0){const c=W(T.EGG);v.flat(c[0],yy(c)+.5,c[1],1.0+U.eg*.18,t*2,3,'#ffe8a0',.8,1)}
  if(U.tg&&U.ride){const g=U.tg,f=p.f;v.line([p.x+Math.sin(f)*2,p.y+2,p.z+Math.cos(f)*2],[g.x,g.y,g.z],.22,'#e0608a',.95,0)}
  if(U.canUp()){const m=G.boss;v.flat(m.x,yy([m.x,m.z])+.14,m.z,m.r+3.8,t*.6,3,'#ffe06a',.7+.2*Math.sin(t*6),1)}};
 const bub=(k,box,TT,q,s)=>{const a=G.Z.v.scr(q,G.A.H);if(!a||a[0]<-30||a[0]>430)return;const w=Math.min(300,24+s.length*13.6),x=clamp(a[0]-w/2,6,394-w),y=clamp(a[1]-34,G.A.H*.24,G.A.H*.62);box(k,x,y,w,27,12,'#fff6e4',null);k.fillStyle='#fff6e4';k.beginPath();const c=clamp(a[0],x+14,x+w-14);k.moveTo(c-6,y+26);k.lineTo(c+6,y+26);k.lineTo(c,y+35);k.fill();TT(k,s,x+w/2,y+14.5,13.5,'#4a2a1c','center')};
 Q.hud=(c,Wd,btn,box,TT)=>{o.hud(c,Wd,btn,box,TT);if(!U.here())return;const p=P(),t=G.t,y0=Wd*.185+54,tag=(s,cl,y=y0)=>{const w=Math.min(388,s.length*12.5+20);box(c,200-w/2,y,w,26,13,'#101a2ed8',cl+'90');TT(c,s,200,y+14,13,cl,'center')};for(const q of U.say)bub(c,box,TT,[q.m.x,q.m.y+(q.m.B?6.4:2.4*(q.m.s||1)),q.m.z],q.s);if(G.big||G.area)return;
  const k=U.cl;if(k){const x=60,w=280,y=Wd*.665;TT(c,k.w>0?(k.ok?'抓緊了':'要甩了！抓緊'):'往上爬',200,y-22,18,k.w>0&&!k.ok?'#ffb0a0':'#ffffff','center','#1a2438');box(c,x,y,w,22,11,'#101a2ee0','#ffffff80');c.fillStyle=k.w>0&&!k.ok?'#ff9a6a':'#a8e0a0';c.fillRect(x+4,y+4,(w-8)*clamp(k.u,0,1),14);TT(c,'旗子',x+w-4,y-12,12,'#ffd0c0','right','#1a2438');return}
  if(U.bossUp()){tag(U.lay>0?'牠趴下來了，走到旁邊爬上去':G.boss.um?'癢癢的地方露出來了，快打！':'已經拔了 '+Math.min(3,U.pull)+' / 3 次','#ffe06a');return}if(G.boss)return;
  const w=U.war;if(w&&w.st===1){const x=50,W_=300,y=y0+4,s=q=>U.side(q).reduce((a,m)=>a+Math.max(0,m.hp/m.mhp),0)/3,a=s(0),b=s(1),A=COL[w.a],B=COL[w.b];box(c,x,y,W_,22,11,'#101a2ee0','#ffffff60');c.fillStyle=A;c.fillRect(x+4,y+4,(W_/2-6)*a,14);c.fillStyle=B;c.fillRect(x+W_/2+2+(W_/2-6)*(1-b),y+4,(W_/2-6)*b,14);TT(c,KN[w.a],x+4,y-9,13,A,'left','#1a2438');TT(c,KN[w.b],x+W_-4,y-9,13,B,'right','#1a2438');if(E.frt>0)TT(c,'或是丟一顆大果子',200,y+34,12.5,'#fff0d0','center','#1a2438');return}
  if(U.eg>0){tag('別動，讓牠聽你的呼吸　'+Math.round(U.eg/7.5*100)+'%','#ffe8c0');return}
  if(U.ride){tag('騎著'+U.BIG[U.ride.i]+'　'+Math.ceil(U.ride.t)+' 秒',COL[U.ride.i]);return}
  if(w&&w.st===0){const g=W(T.WAR[w.i]);tag('地盤戰：'+KN[w.a]+'對'+KN[w.b]+'　'+Math.round(hyp(g[0]-p.x,g[1]-p.z))+' 步','#ffd080');return}
  tag('大果子 '+E.frt+'　交情 '+E.bf.map((q,i)=>['犀','龍','蜥'][i]+(q>1?'★':q)).join(' ')+(E.egg&&E.gw<10?'　小棘龍'+U.STG[U.stage()]:''),'#e8dcc0')};
 Q.map=(cv,q)=>{const r=o.map(cv,q);if(!U.here())return r;const c=cv.getContext('2d'),k=720/300,d=(p,R_,cl,s)=>{const x=(p[0]+150)*k,y=(p[1]+150)*k;c.beginPath();c.arc(x,y,R_,0,TAU);c.fillStyle=cl;c.fill();c.lineWidth=3;c.strokeStyle='#1a2438';c.stroke();if(s)q.TT(c,s,x,y-24,20,'#ffffff','center','#1a2438')};
  T.FR.forEach((s,i)=>{if(U.fr[i]<=0)d(s,6,'#ffa050')});T.NEST.forEach((s,i)=>d(s,11,COL[i],KN[i]+'的窩'));d(T.ARN,13,'#ff9a80','會打呼的山');d(T.EGG,9,'#ffe8b0',E.egg?'空空的沙窩':'一顆蛋');if(U.war&&U.war.st<2)d(T.WAR[U.war.i],14,'#ffd040','地盤戰');return r}}
return{bind}})();
