/* ===== 豬隊友大逃亡（1）：地形、物理、互助互害規則、電腦隊友。這個檔不碰畫面，單機和大螢幕共用 =====
   座標單位是「格」，y 往下；c.y 是腳底。機關大多是時間的函數，電腦隊友才能先在腦中試跑再決定。
   豬 c：I{x,y,h} 搖桿與按住跳、jq/gq/uq 按了幾次跳／抓／道具；bun>0 變成肉包飄著；held 被誰舉著、hold 舉著誰；in 進出口了 */
const PIG=(()=>{const TAU=Math.PI*2,H=15,FL=11,G=42,JV=17,SP=7,HW=.38,HT=.9,lerp=(a,b,u)=>a+(b-a)*u,sgn=x=>x<0?-1:1;
const TH=[{n:'冷藏庫',k:'ice',pit:'水'},{n:'砧板台',k:'wood',pit:'洗碗水'},{n:'爐火區',k:'fire',pit:'熱湯'},{n:'點心坊',k:'steam',pit:'糖漿'},{n:'後巷',k:'alley',pit:'水溝'}];
/* 道具：每一樣都能拿來幫忙，也能拿來害人 */
const IT={ban:['香蕉皮','踩到會滑出去，坑也滑得過'],moc:['麻糬彈床','放在地上，踩了彈很高'],hot:['辣椒','塞給旁邊的隊友，他會停不下來'],pep:['胡椒粉','打噴嚏，旁邊的人全飛走']};
/* 秘密任務：只有自己看得到，過關時才公布 */
const MS={thr:['丟隊友 3 次',3],kil:['害隊友變肉包 1 次',1],sav:['救出 1 個肉包隊友',1],hed:['踩隊友的頭 4 次',4],thn:['被隊友丟 1 次',1],shv:['頂飛隊友 3 次',3],use:['用 2 次道具',2],sn:['吃到 7 個點心',7],rid:['站在隊友頭上滿 4 秒',4],ben:['帶著便當進出口',1],first:['第一個進出口',1],last:['最後一個進出口',1],safe:['一次都不變肉包',1],rc:['踩扁 2 隻小強',2]};
/* ---------- 蓋地形 ---------- */
function mk(th,k,seed,o={}){const r=rng(seed),w={th,k,r,g:[],E:[],C:[],ck:[],t:0,lives:9,P:[],ev:()=>{},pits:[],lim:o.lim||170,n:o.n||4,done:0,rank:0,sn:0};
  const B={w,k,r,get x(){return w.g.length},ice:th===0&&!o.chase,gr(n,y=FL,v){const s=B.x;for(let i=0;i<n;i++){const c=new Uint8Array(H);for(let j=y;j<H;j++)c[j]=v||(B.ice?4:1);w.g.push(c)}return s},gap(n){const s=B.x;for(let i=0;i<n;i++)w.g.push(new Uint8Array(H));w.pits.push([s,s+n]);return s},
    set(x,y,n,v){for(let i=0;i<n;i++)if(w.g[x+i])w.g[x+i][y]=v},e(o){w.E.push(o);return o},sn(x,y){w.E.push({k:'sn',x,y});w.sn++},arc(x,n,y,h){for(let i=0;i<n;i++)B.sn(x+i*1.1,y-Math.sin((i+.5)/n*Math.PI)*h)},ri:(a,b)=>a+Math.floor(r()*(b-a+1))};
  const S=B.gr(11);B.w.E.push({k:'start',x:3});w.ck.push(4);if(o.endless)return endless(w,B,o);
  const list=o.list||pick(th,r,o);list.forEach((c,i)=>{const x0=B.x;if(i)w.ck.push(x0+1);B.gr(4);CH[c](B,Math.min(1,k+i*.04));B.gr(3);w.C.push({k:'seg',id:c,x0,x1:B.x});if(i===(o.chase?1:0))B.e({k:'ben',x:B.x-2,y:FL,hx:B.x-2});if(i%2===0||i===list.length-1)B.e({k:'box',x:B.x-1,y:FL-2.6,t:0})});
  w.ck.push(B.x+1);B.gr(9);w.fin=B.x-3;w.E.push({k:'exit',x:w.fin});B.gr(8,3);w.len=B.x;wire(w);
  if(o.chase)w.chase={x:-9,v:lerp(3.8,5,k),on:0};return w}
const wire=w=>{w.C.sort((a,b)=>(a.k==='seg')-(b.k==='seg'));w.dy=w.E.filter(e=>e.k==='gate'||e.k==='crb');w.pl=w.E.filter(e=>e.k==='mv'||e.k==='lift');w.hz=w.E.filter(e=>HZ[e.k]);zone(w)};
/* ---------- 無盡大逃亡：路一直往後接，大廚身後的拆掉；六段換一間廚房。w.tx=[[換場景的位置,場景]…] ---------- */
const EO=[1,0,2,3,4],RAMP=900;
function endless(w,B,o){const u=o.up||{};Object.assign(w,{end:1,B,sg:0,t0:Math.floor(w.r()*5),tx:[],fin:1e9,lim:1e9,mx:4,nc:0,ls:[],mag:u.mag||0,slw:u.slw||1,bop:u.bop||7,lives:u.lives||3,max:u.max||5,th:0});w.th=EO[w.t0];w.chase={x:-9,v:3.7,on:0};more(w);more(w);more(w);return w}
function more(w){const B=w.B,i=w.sg++,X=w.chase.x-16;if(i%6===0){w.cth=EO[(w.t0+i/6)%5];if(i){w.tx.push([B.x+4,w.cth]);B.gr(9);B.e({k:'lif',x:B.x-4.5,y:FL-3.2})}}
  const k=clamp(B.x/RAMP,.02,1),L=POOL[w.cth].filter(c=>!w.ls.includes(c)),c=L[Math.floor(w.r()*L.length)];w.ls=[c,w.ls[0]];const x0=B.x;w.ck.push(x0+1);B.gr(4);CH[c](B,k);B.gr(3);w.C.push({k:'seg',id:c,x0,x1:B.x});if(i%2===0)B.e({k:'box',x:B.x-1,y:FL-2.6,t:0});if(i%6===3)B.e({k:'lif',x:B.x-2,y:FL-3.4});w.len=B.x;
  /* 拆掉後面的 */if(X>0){w.E=w.E.filter(e=>(e.c?e.c[0]+4:e.x1!==undefined?e.x1:e.x+(e.w||0))>X);w.C=w.C.filter(z=>z.x1>X);while(w.ck.length>9&&w.ck[1]<X)w.ck.shift()}wire(w)}
/* 離腳下最近的地面高度；坑上面回傳 0 */
const topAt=(w,x)=>{const g=w.g[Math.floor(x)];if(!g)return 0;for(let y=2;y<H;y++)if(sol(g[y]))return y;return 0};
/* 高麗菜：先有影子，1.2 秒後砸下來把旁邊的人彈飛 */
const cab=(w,x,sab,d=1.2)=>{const y=topAt(w,x);if(!y)return 0;const e={k:'cab',x,y,t1:w.t+d,d,die:w.t+d+.7,sab,nv:sab&&w.r()<.6};w.E.push(e);w.hz.push(e);return 1};
const hm=c=>!c.ai||!!c.ai.hu;
const zone=w=>{w.ez=w.E.filter(e=>e.k==='lad'||e.k==='wnd'||e.k==='moc')};
const CO=['wall','lift','door'];
/* 一間房：依場景抽機關，至少兩道要互相幫忙才過得去的 */
const POOL=[['gap','crb','mov','rch','cut','spn'],['knf','gap','rol','cut','rch','spn'],['flm','mov','rol','knf','crb'],['wnd','moc','rol','crb','spn','rch'],['gap','rol','rch','cut','mov','spn','flm']];
const pick=(th,r,o)=>{const m=o.seg||5,a=shuffle(r,POOL[th].slice()).slice(0,o.chase?m:m-2);if(!o.chase){const c=shuffle(r,CO.slice());a.splice(1,0,c[0]);a.splice(a.length-1+Math.floor(r()*2),0,c[1])}return a};
const CH={
 gap(B,k){const n=2+Math.round(k*2);let y=FL;for(let i=0;i<n;i++){const g=B.ri(3,3+Math.round(k));const s=B.gap(g);B.arc(s+.4,3,y-1.6,1.3);y=clamp(y+B.ri(-1,1),FL-2,FL);B.gr(B.ri(3,4),y)}},
 crb(B,k){const n=3+Math.round(k*2),s=B.gap(n*4+1);for(let i=0;i<n;i++){B.e({k:'crb',x:s+1.2+i*4,y:FL-(i%2),w:2.6,h:.6,t:0,s:0});B.sn(s+2.5+i*4,FL-1.2-(i%2))}},
 mov(B,k){const n=2+Math.round(k),s=B.gap(n*5+1);for(let i=0;i<n;i++){const v=(i+B.ri(0,1))%2,c=s+3+i*5;B.e({k:'mv',w:2.8,c:[c,FL-(v?1:.2)],a:v?[0,1.5]:[1.1,0],s:lerp(1.3,1.9,k),o:B.r()*6});B.sn(c,FL-3.4);B.sn(c+1,FL-3.4)}},
 knf(B,k){const n=3+Math.round(k*2),s=B.gr(n*4+1),T=lerp(2.6,1.9,k);for(let i=0;i<n;i++){B.e({k:'knf',x:s+1+i*4,w:1.7,y:FL,T,o:i*(B.r()<.5?.45:.8)});B.sn(s+1.85+i*4,FL-.6)}},
 rol(B,k){const n=20,s=B.gr(n),T=lerp(2.7,1.9,k),v=lerp(4.6,6,k);B.e({k:'rol',x0:s-1,x1:s+n+1,y:FL,r:.72,v,T,o:B.r()*T});for(let i=0;i<3;i++){const x=s+2+i*6;B.set(x,FL-3,3,2);B.sn(x+.5,FL-3.7);B.sn(x+1.5,FL-3.7);B.sn(x+2.5,FL-3.7)}},
 cut(B,k){const s=B.gr(9);B.e({k:'cut',x0:s+1.4,x1:s+7.6,y:FL,r:.8,s:lerp(1,1.6,k),o:B.r()*6});B.arc(s+2.4,4,FL-2,1.2);if(k>.25){const s2=B.gr(10);B.e({k:'cut',x0:s2+1.4,x1:s2+8.6,y:FL,r:.8,s:lerp(1.1,1.7,k),o:B.r()*6});B.arc(s2+2.4,4,FL-2,1.2)}},
 spn(B,k){const n=k>.4?2:1;for(let i=0;i<n;i++){const s=B.gr(9);B.e({k:'spn',x:s+4.5,y:FL-2.6,R:2.1,r:.5,s:lerp(1.7,2.5,k)*(i%2?-1:1),m:k>.55?2:1,o:B.r()*6});B.sn(s+4.5,FL-.6);B.sn(s+4,FL-1.4);B.sn(s+5,FL-1.4)}},
 rch(B,k){const n=2+Math.round(k*2),s=B.gr(n*5);for(let i=0;i<n;i++)B.e({k:'rch',x0:s+i*5+.7,x1:s+i*5+4.3,y:FL,s:lerp(1.1,1.8,k),o:B.r()*6,d:0});B.set(s+2,FL-3,4,2);B.arc(s+2.4,4,FL-3.6,.3);if(n>2){B.set(s+9,FL-3,4,2);B.arc(s+9.4,4,FL-3.6,.3)}},
 flm(B,k){const n=3+Math.round(k*2),s=B.gr(n*4+1),T=lerp(3,2.3,k);for(let i=0;i<n;i++){B.e({k:'flm',x:s+1+i*4,w:2,y:FL,h:3.4,T,f:lerp(.42,.52,k),o:i*T*.38});B.sn(s+2+i*4,FL-.7)}},
 wnd(B,k){const s=B.gap(5);B.e({k:'wnd',x:s,w:5,y0:FL-7.5,y1:H+1});for(let i=0;i<4;i++)B.sn(s+2.5,FL-1-i*1.5);B.gr(5,FL-5);if(k>.3){const q=B.gap(4);B.e({k:'wnd',x:q,w:4,y0:FL-8.5,y1:H+1});B.sn(q+2,FL-8);B.gr(4,FL-6)}B.gr(3,FL-3)},
 moc(B,k){const s=B.gr(5);B.e({k:'moc',x:s+1.4,w:2.2,y:FL});B.w.C.push({k:'moc',x0:s-3,x1:s+5,X:s+2.5});for(let i=0;i<3;i++)B.sn(s+2.5,FL-3-i*1.2);B.gr(5,FL-5);const g=B.gap(4+Math.round(k*2));B.e({k:'mv',w:2.4,c:[g+2+Math.round(k),FL-3],a:[0,1.2],s:1.3,o:B.r()*6});B.gr(3,FL-2)},
 /* ---- 要互相幫忙 ---- */
 wall(B,k){B.gr(5);const X=B.x;B.gr(7,FL-4);const p=B.e({k:'plt',x:X+3.2,y:FL-4,latch:1}),l=B.e({k:'lad',x:X-.45,y0:FL-4,y1:FL,p});B.arc(X+4.4,3,FL-5,.4);w_(B).C.push({k:'wall',x0:X-8,x1:X+7,X,p,l});B.gr(2,FL-2)},
 lift(B,k){B.gr(3);const s=B.gap(4),top=FL-5,l=B.e({k:'lift',x:s+2,w:3.9,y:FL,y0:FL,y1:top,m:0});for(let i=0;i<4;i++)B.sn(s+.6+i,FL-3.4);const X=B.x;B.gr(6,top);B.arc(X+1.5,3,top-1,.4);B.gr(2,FL-3);w_(B).C.push({k:'lift',x0:s-7,x1:X+1,s,l,X})},
 door(B,k){const s=B.gr(6),p=B.e({k:'plt',x:s+1.6,y:FL}),f=B.w.th===2;let X,q;if(f){X=B.gr(7);B.e({k:'flm',x:X+.4,w:6.2,y:FL,h:4.6,sw:1,T:1,f:1,o:0})}else{X=B.gr(2);B.e({k:'gate',x:X+.5,y:FL-9,w:.9,h:9,op:0})}const e=B.w.E[B.w.E.length-1];B.gr(5);q=B.e({k:'plt',x:B.x-2.4,y:FL});e.ps=[p,q];B.gr(1);w_(B).C.push({k:'door',x0:s-6,x1:B.x,p,q,e,X,X2:f?X+7:X+1.6})}
};const w_=B=>B.w;
/* ---------- 機關：都是時間 t 的函數 ---------- */
const mvp=(e,t)=>[e.c[0]+e.a[0]*Math.sin(t*e.s+e.o),e.c[1]+e.a[1]*Math.sin(t*e.s+e.o)];
/* 菜刀：抬著→抖一下預告→砍→停→抬。回傳刀尖離砧板幾格 */
const knife=(e,t)=>{const u=((t+e.o)%e.T+e.T)%e.T,a=e.T-1.35;return u<a?4.2:u<a+.45?4.4:u<a+.55?4.4*(1-(u-a-.45)/.1):u<a+.85?0:4.2*(u-a-.85)/.5};
const knfW=(e,t)=>{const u=((t+e.o)%e.T+e.T)%e.T,a=e.T-1.35;return u>a&&u<a+.45};
const flOn=(e,t)=>{if(e.sw)return(e.cl||0)<=0;const u=((t+e.o)%e.T+e.T)%e.T/e.T;return u<e.f};
const flW=(e,t)=>{if(e.sw)return e.cl>0&&e.cl<.75&&!e.ps.some(p=>p.on);const u=((t+e.o)%e.T+e.T)%e.T/e.T;return u>1-.4/e.T};
const rolls=(e,t)=>{const L=[],D=e.x1-e.x0,n=Math.ceil(D/e.v/e.T)+1,u=((t+e.o)%e.T+e.T)%e.T;for(let i=0;i<n;i++){const d=(u+i*e.T)*e.v;if(d<D)L.push(e.x1-d)}return L};
const cutx=(e,t)=>lerp(e.x0,e.x1,.5+.5*Math.sin(t*e.s+e.o)),rchx=(e,t)=>{const u=((t*e.s/ (e.x1-e.x0)+e.o)%2+2)%2;return u<1?[lerp(e.x0,e.x1,u),1]:[lerp(e.x1,e.x0,u-1),-1]};
/* 電腦豬在腦中試跑時 w_s=1：內鬼丟的高麗菜有一半以上牠們看不出來 */let w_s=0;const ov=(c,x,y,rx,ry)=>Math.abs(c.x-x)<rx+HW*.75&&c.y>y-ry&&c.y-HT<y+ry;
/* 1＝變肉包，2＝被撞飛 */
const HZ={knf:(e,c,t)=>c.x>e.x-.2&&c.x<e.x+e.w+.2&&c.y-HT+.12<e.y&&c.y-HT+.12>e.y-6&&e.y-knife(e,t)>c.y-HT+.1?1:0,
 flm:(e,c,t)=>c.x>e.x-.05&&c.x<e.x+e.w+.05&&c.y>e.y-e.h&&flOn(e,t)?1:0,
 cut:(e,c,t)=>Math.hypot(c.x-cutx(e,t),c.y-HT/2-(e.y-e.r))<e.r+.3?1:0,
 spn:(e,c,t)=>{for(let i=0;i<e.m;i++){const a=t*e.s+e.o+i*Math.PI;if(Math.hypot(c.x-e.x-Math.cos(a)*e.R,c.y-HT/2-e.y-Math.sin(a)*e.R)<e.r+.38)return 2}return 0},
 rol:(e,c,t)=>rolls(e,t).some(x=>Math.hypot(c.x-x,c.y-HT/2-(e.y-e.r))<e.r+.32)?2:0,
 cab:(e,c,t)=>t>e.t1&&t<e.t1+.16&&Math.abs(c.x-e.x)<1.25&&c.y>e.y-1.7&&c.y<e.y+.6&&!(w_s&&e.nv)?e.sab?1:2:0,
 rch:(e,c,t)=>e.d>t?0:ov(c,rchx(e,t)[0],e.y-.3,.42,.3)?2:0};
const hazard=(w,c,t)=>{if(c.y>H+.6)return 1;if(w.chase&&w.chase.on&&c.x<w.chase.x+(t-w.t)*w.chase.v+.6)return 1;for(const e of w.hz){const a=e.x0!==undefined?e.x0:e.x;if(c.x<a-4||c.x>a+(e.x1!==undefined?e.x1-e.x0:e.w||0)+4)continue;const h=HZ[e.k](e,c,t);if(h){w.he=e;return h}}return 0};
const cell=(w,x,y)=>{if(y<0)return 0;if(x<0)return 1;const g=w.g[Math.floor(x)];return g?y>=H?0:g[Math.floor(y)]:1},sol=v=>v===1||v===4;
const lift=(e)=>e.y;
/* ---------- 走跑跳（電腦隊友試跑也用這一支，sim=1 時不留下任何影響） ---------- */
function phys(w,c,I,dt,t,sim){
  /* 站在會動的東西上 */const gd=c.gd;c.gd=null;if(gd&&c.on){if(gd.k==='mv'){const a=mvp(gd,t-dt),b=mvp(gd,t);c.x+=b[0]-a[0];c.y=b[1]}else if(gd.k==='lift')c.y=gd.y}
  c.stun=Math.max(0,c.stun-dt);c.jb=Math.max(0,c.jb-dt);c.co=c.on?.09:Math.max(0,c.co-dt);c.fly=Math.max(0,c.fly-dt);c.drop=Math.max(0,c.drop-dt);c.lj=Math.max(0,c.lj-dt);
  const ice=c.on&&c.sf===4,ctl=c.stun<=0&&c.slip<=0&&c.fly<=0,hot=c.hot>0;let ix=ctl?I.x:0;if(hot&&Math.abs(ix)<.3)ix=c.f;if(Math.abs(ix)>.15&&ctl)c.f=sgn(ix);
  if(c.slip>0){c.slip-=dt;c.vx=c.sd*12.5}else if(c.da>0){c.da-=dt;c.vx=c.f*12}else{const mx=SP*(c.hold?.86:1)*(c.bt?.95:1)*(hot?1.55:1),tg=ix*mx,ac=c.on?ice?11:c.stun>0?16:62:c.fly>0||c.stun>0?0:Math.abs(c.vx)>mx&&sgn(tg)===sgn(c.vx)?6:40,d=tg-c.vx;c.vx+=clamp(d,-ac*dt,ac*dt)}
  if(I.j&&!c.stun&&!(c.fly>0))c.jb=.13;if(c.jb>0&&c.co>0&&c.stun<=0){c.vy=-JV*(c.hold?.9:1);c.on=0;c.co=0;c.jb=0;c.up=1;if(!sim)w.ev('jump',c)}
  /* 繩梯：碰到往右推或按跳就爬 */for(const e of w.ez)if(e.k==='lad'&&e.p.on&&Math.abs(c.x-e.x)<.62&&c.y>e.y0-.05&&c.y<=e.y1+.1&&(I.x>.3||I.h||I.y<-.4)&&c.stun<=0){c.vy=-7.5;c.up=0;c.on=0;c.climb=.1}
  c.climb=Math.max(0,(c.climb||0)-dt);c.vy+=G*dt*(c.up&&!I.h&&c.vy<-4?2.3:1);if(c.vy>=0)c.up=0;
  for(const e of w.ez)if(e.k==='wnd'&&c.x>e.x-.1&&c.x<e.x+e.w+.1&&c.y>e.y0&&c.y<e.y1+2){c.vy=Math.max(-8.5,c.vy-(c.y>e.y0+1.2?84:44)*dt);c.up=0}
  c.vy=Math.min(c.vy,19);
  /* 左右 */let nx=c.x+c.vx*dt;const sd=sgn(c.vx),ex=nx+sd*HW;let hit=0;for(const oy of[.06,.45,.86])if(sol(cell(w,ex,c.y-oy))){hit=1;nx=sd>0?Math.floor(ex)-HW-1e-3:Math.floor(ex)+1+HW+1e-3;break}
  for(const e of w.dy)if(e.k==='gate'&&e.op<.6&&c.y-.05>e.y&&Math.abs(nx-e.x-e.w/2)<e.w/2+HW){hit=1;nx=c.x<e.x+e.w/2?e.x-HW-1e-3:e.x+e.w+HW+1e-3}
  if(hit){if(c.slip>0)c.slip=0;c.vx=c.fly>0?-c.vx*.3:0}c.x=Math.max(HW,nx);
  /* 上下 */const was=c.on;c.on=0;let ny=c.y+c.vy*dt;if(c.vy>=0){const y0=c.y;let best=1e9,gd2=null,sf=1;const row=Math.floor(ny);
      for(const ox of[-HW*.8,HW*.8]){const v=cell(w,c.x+ox,ny);if(v&&y0<=row+.02&&(v!==2||c.drop<=0)&&row<best){best=row;sf=v}}
      for(const e of w.pl){const p=e.k==='mv'?mvp(e,t):[e.x,e.y],q=e.k==='mv'?mvp(e,t-dt):[e.x,e.py===undefined?e.y:e.py];if(Math.abs(c.x-p[0])<e.w/2+HW*.6&&y0<=q[1]+.14&&ny>=p[1]-.02&&(p[1]<best||p[1]===best&&Math.abs(c.x-p[0])<e.w/2)){best=p[1];gd2=e;sf=1}}
      for(const e of w.dy)if(e.k==='crb'&&(e.s===0||e.s===1)&&!(sim&&e.s===1&&t-w.t>.5-e.t)&&c.x>e.x-HW*.6&&c.x<e.x+e.w+HW*.6&&y0<=e.y+.05&&ny>=e.y&&e.y<best){best=e.y;gd2=e;sf=1}
      if(best<1e9){if(!was&&!sim&&c.vy>5)w.ev('land',c,c.vy);c.lv=c.vy;ny=best;c.vy=0;c.on=1;c.gd=gd2;c.sf=sf;c.fly=0}}
    else{for(const ox of[-HW*.75,HW*.75])if(sol(cell(w,c.x+ox,ny-HT))){ny=Math.floor(ny-HT)+1+HT;c.vy=0;c.up=0;break}}
  c.y=ny;
  if(c.on)for(const e of w.ez)if(e.k==='moc'&&Math.abs(c.x-e.x-e.w/2)<e.w/2+.2&&Math.abs(c.y-e.y)<.1){c.vy=-21.5;c.on=0;c.up=0;c.co=0;if(!sim){e.sq=1;w.ev('boing',c);if(e.own&&e.own!==c){c.by=e.own;c.bt0=t}}break}
}
/* ---------- 一格 ---------- */
const pig=(o)=>Object.assign({x:3,y:FL,vx:0,vy:0,f:1,on:1,co:0,jb:0,stun:0,fly:0,slip:0,sd:1,hot:0,da:0,cd:0,inv:0,drop:0,lj:0,sf:1,bun:0,hold:null,held:null,bt:null,it:null,in:0,rk:0,I:{x:0,y:0,h:0},jq:0,gq:0,uq:0,S:zero(),sq:0,ph:0,say:null},o);
const zero=()=>({thr:0,kil:0,sav:0,hed:0,thn:0,shv:0,use:0,sn:0,rid:0,ben:0,first:0,last:0,safe:0,rc:0,die:0,sab:0,vic:0,run:0});
const blame=(w,c,o)=>{if(o&&o!==c){c.by=o;c.bt0=w.t}};
const free=c=>!c.bun&&!c.in&&!c.held,live=w=>w.P.filter(free);
function loose(w,c){if(c.bt){const e=c.bt;c.bt=null;e.own=null;e.x=c.x;e.y=c.y-.9;e.vx=(w.r()-.5)*7;e.vy=-8;e.fly=1;e.nt=w.t+.5}}
function let_(w,c){const o=c.hold;if(!o)return;c.hold=null;o.held=null;o.x=c.x;o.y=c.y-HT-.02;return o}
function toss(w,c){const o=let_(w,c);if(!o)return;const y=c.I.y;let vx,vy;if(y>.6){vx=c.f*2.5;vy=-2}else if(y<-.45){vx=c.f*3.6;vy=-19}else{vx=c.f*12.5;vy=-11.5}Object.assign(o,{vx:vx+c.vx*.25,vy,fly:y<-.45?.34:.3,on:0,co:0,f:c.f,up:0,gd:null});c.S.thr++;o.S.thn++;blame(w,o,c);c.cd=.35;w.ev('toss',c,o)}
const reach=(w,c)=>{let b=null,bd=1.35;for(const o of w.P){if(o===c||!free(o)||o.hold===c)continue;const dx=(o.x-c.x)*c.f,dy=o.y-c.y;if(dx>-.35&&dx<1.3&&Math.abs(dy)<.75){const d=Math.abs(dx);if(d<bd){bd=d;b=o}}}return b};
/* 抓鍵：舉著人就丟、拿著便當就傳、旁邊有人就舉、都沒有就用肚子頂 */
function grab(w,c){if(c.in){if(w.t>(c.fart||0)){c.fart=w.t+4;w.ev('fart',c);for(const o of w.P)if(free(o)&&o.x>w.fin-5.5&&o!==c){o.vx=-9.5-w.r()*3;o.vy=-7;o.fly=.35;o.on=0;blame(w,o,c);loose(w,o);c.S.shv++}}return}
  if(!free(c)||c.stun>0||c.cd>0)return;if(c.hold)return toss(w,c);
  if(c.bt){const e=c.bt;c.bt=null;e.own=null;e.x=c.x+c.f*.5;e.y=c.y-1;e.vx=c.f*11;e.vy=-8;e.fly=1;e.nt=w.t+.25;c.cd=.3;w.ev('pass',c);return}
  const o=reach(w,c);if(o&&!o.hold){if(o.bt)loose(w,o);c.hold=o;o.held=c;o.brk=0;o.hT=w.t;c.cd=.18;w.ev('grab',c,o);return}
  c.da=.17;c.cd=.55;c.hitl=[];w.ev('dash',c)}
function shove(w,c){for(const o of w.P){if(o===c||c.hitl.includes(o)||o.in||o.held)continue;const dx=(o.x-c.x)*c.f;if(dx>-.2&&dx<1&&Math.abs(o.y-c.y)<.8){c.hitl.push(o);if(o.bun){continue}if(o.hold)let_(w,o);Object.assign(o,{vx:c.f*11,vy:-6.5,stun:.3,fly:.2,on:0,da:0});loose(w,o);c.S.shv++;blame(w,o,c);c.da=0;c.vx*=.2;w.ev('shove',c,o)}}
  for(const e of w.E)if(e.k==='rch'&&e.d<=w.t&&Math.abs(rchx(e,w.t)[0]-c.x)<.95&&Math.abs(e.y-c.y)<.6){e.d=w.t+9;c.S.rc++;w.ev('squash',c,e)}}
function use(w,c){if(!free(c)||c.stun>0)return;if(!c.it){if(w.spy===c)sabo(w,c);return}const k=c.it;c.it=null;c.S.use++;if(k==='ban'||k==='moc'){let y=c.y;for(let i=0;i<12&&!cell(w,c.x,y+.02)&&!w.pl.some(e=>0);i++)y=Math.floor(y)+1;if(y>=H){y=c.y}w.E.push(k==='ban'?{k:'ban',x:c.x,y,own:c,at:w.t+.45,die:w.t+40}:{k:'moc',x:c.x-.9,w:1.8,y,own:c,die:w.t+14,sq:1});zone(w)}
  else if(k==='hot'){const L=w.P.filter(o=>o!==c&&free(o)&&Math.hypot(o.x-c.x,o.y-c.y)<3.6).sort((a,b)=>Math.abs(a.x-c.x)-Math.abs(b.x-c.x)),o=L[0]||c;o.hot=2.6;blame(w,o,c);w.ev('hot',c,o)}
  else{w.ev('pep',c);for(const o of w.P)if(free(o)&&Math.hypot(o.x-c.x,o.y-c.y)<3.6){const d=o===c?-c.f:sgn(o.x-c.x||c.f);if(o.hold)let_(w,o);loose(w,o);Object.assign(o,{vx:d*(o===c?7:12),vy:-10,fly:.35,on:0});blame(w,o,c)}}w.ev('use',c,k)}
function die(w,c,free_){if(c.bun||c.in)return;if(c.hold)let_(w,c);if(c.held){c.held.hold=null;c.held=null}loose(w,c);const by=c.by&&w.t-c.bt0<3.2?c.by:null;c.dx=c.x;c.dy=Math.min(c.y,H);if(!free_){if(hm(c)||w.all)w.lives--;c.S.die++;if(w.spy&&w.spy!==c&&(w.t-(c.sb||-9)<4.5||w.dk>w.t))w.spy.S.vic++;if(by)by.S.kil++;w.ev('die',c,by)}else w.ev('left',c);c.by=null;Object.assign(c,{bun:.001,vx:0,vy:0,on:0,stun:0,slip:0,hot:0,da:0,fly:0,gd:null,by2:by});c.y=Math.min(c.y,H-1)}
/* ---------- 內鬼：搞鬼先冒一點黑煙，過一下才出事，大家只看得到出事 ---------- */
const SB={cab:'高麗菜從天上掉下來',oil:'有人打翻了油',drk:'電燈被關掉了'};
function sabo(w,c){if(w.t<(w.scd||0))return;w.scd=w.t+7;const K=Object.keys(SB).filter(k=>k!==w.lk),k=K[Math.floor(w.r()*K.length)];w.lk=k;(w.sq=w.sq||[]).push([w.t+1.3+w.r()*1.2,k]);c.S.sab++;w.ev('sab',c)}
function sabGo(w){for(const q of w.sq)if(w.t>q[0]){q[2]=1;const L=live(w),A=shuffle(w.r,L.slice()).slice(0,3);if(q[1]==='cab')A.forEach((c,i)=>cab(w,c.x+c.vx*(.7+w.r()*.4)+(w.r()-.5)*2,1,1+i*.22));else if(q[1]==='drk')w.dk=w.t+5;else{for(const c of A.slice(0,3)){let x=c.x+c.f*(1.5+w.r()*2);if(topAt(w,x))w.E.push({k:'ban',oil:1,x,y:topAt(w,x),own:null,at:w.t+.35,die:w.t+9})}}if(L.length)w.ev('sabgo',L[0],q[1])}w.sq=w.sq.filter(q=>!q[2])}
/* 線索：從這間真的發生過的數字挑一條，符合的包含內鬼和至少一隻別的豬，也至少排除一隻 */
const CL=[['sn','吃的點心','個'],['thr','丟隊友','次'],['shv','頂飛隊友','次'],['hed','踩別人的頭','次'],['use','用道具','次'],['die','變肉包','次'],['sav','救隊友','次']];
function clue(w,me){/* 單機：線索對玩家也要有用——別的豬裡至少剩兩隻可疑、至少排除一隻 */const O=w.P.filter(c=>c!==me),use_=f=>!me||s===me||O.filter(f).length>1&&!O.every(f);const s=w.spy,n=w.P.length,L=[];for(const [k,t,u] of CL){const v=s.S[k];for(const x of new Set(w.P.map(c=>c.S[k])))for(const up of[1,0]){const f=c=>up?c.S[k]>=x:c.S[k]<x;if(!x||!f(s)||!use_(f))continue;const a=w.P.filter(f).length;if(a>1&&a<n)L.push({k,a,tx:`內鬼這間${t}${up?`至少 ${x} ${u}`:x===1?`一${u}都沒有`:`不到 ${x} ${u}`}`,u,f})}}
  if(!L.length)return{tx:'大廚只看到一團黑影，這間沒有線索',f:()=>1};const m=Math.min(...L.map(q=>q.a)),B=L.filter(q=>q.a<=m+1);return B[Math.floor(w.r()*B.length)]}
const under=(w,x,y)=>{for(let r=Math.floor(y);r<H;r++)if(cell(w,x,r+.1))return 1;return 0};
function pop(w,c,o,x,y){if(o&&!under(w,c.x,c.y)){x=o.sx===undefined?ckOf(w,o.x):o.sx;y=(o.sy||FL)-1.5}c.bun=0;c.inv=1.3;c.on=0;c.vy=-7;c.vx=0;c.I.j=0;if(x!==undefined){c.x=x;c.y=y}if(o){o.S.sav++}w.ev('pop',c,o)}
/* 無盡每一格：接路、大廚越來越快、丟高麗菜、記每隻真人跑多遠 */
function run_(w,P){const L=P.filter(c=>free(c)&&hm(c)),q=w.chase;for(const c of L)if(c.on&&c.x>w.mx)w.mx=c.x;const u=clamp(w.mx/RAMP,0,1),v=Math.max(0,w.mx-RAMP)/2000;q.v=(lerp(3.7,5.5,u)+Math.min(1.2,v))*w.slw;w.nr=lerp(.72,.94,u);for(const c of L){const d=Math.max(0,c.x-(c.fx||4));if(d>0){c.fx=c.x;c.S.run+=d}}
  while(w.len<Math.max(w.mx,...P.map(c=>c.x))+60)more(w);
  if(q.on&&w.mx>160&&w.t>w.nc&&L.length){const c=L[Math.floor(w.r()*L.length)],k=clamp(w.mx/RAMP,0,1);w.nc=w.t+(cab(w,c.x+clamp(c.vx,-3,7)*1.15+(w.r()-.5)*2.4,0)?lerp(7,2.8,k)*(.7+w.r()*.6):.4)}}
function step(w,dt){w.t+=dt;const t=w.t,P=w.P;
  /* 踏板、門、電梯、餅乾 */for(const e of w.E){if(e.k==='plt'){const on=P.some(c=>free(c)&&c.on&&Math.abs(c.x-e.x)<1&&Math.abs(c.y-e.y)<.12);if(on&&!e.on)w.ev('click',e);e.on=e.latch?e.on||on:on}
    else if(e.k==='gate'){const op=e.ps.some(p=>p.on)||e.free;e.op=clamp(e.op+(op?3:-2.4)*dt,0,1);e.wt=(e.wt||0)+(P.some(c=>free(c)&&c.x>e.x-8&&c.x<e.x+8)?dt:0);if(e.wt>45)e.free=1}
    else if(e.k==='flm'&&e.sw){e.cl=e.ps.some(p=>p.on)?.8:Math.max(0,(e.cl||0)-dt);e.wt=(e.wt||0)+(P.some(c=>free(c)&&c.x>e.x-9&&c.x<e.x+12)?dt:0);if(e.wt>50)e.ps[0].latch=1,e.ps[0].on=1}
    else if(e.k==='lift'){e.py=e.y;const rt=c=>{for(let i=0;i<8&&c.rd;i++)c=c.rd;return c},on=P.filter(c=>free(c)&&c.on&&rt(c).gd===e).reduce((a,c)=>a+1+(c.hold?1:0),0),left=P.filter(c=>!c.in&&!c.bun&&c.x<e.x+e.w/2+.4&&!(c.y<e.y1+.3&&c.gd!==e&&c.x>e.x+e.w/2-.5)).length;let need=Math.max(1,Math.min(left,clamp(Math.ceil(P.length*.6),2,4)));e.lw=e.m===0&&on>1?(e.lw||0)+dt:0;if(e.lw>7)need=Math.min(need,Math.max(2,on));e.n=on;e.need=need;if(e.m===0){if(on>=need){e.wa=(e.wa||0)+dt;if(e.wa>.35){e.m=1;w.ev('lift',e)}}else e.wa=0}else if(e.m===1){e.y=Math.max(e.y1,e.y-3.4*dt);if(e.y<=e.y1){e.m=2;e.wa=0}}else if(e.m===2){e.wa=on?Math.min(e.wa,3)+dt*.25:e.wa+dt;if(e.wa>1.1&&!on||e.wa>4){e.m=3}}else{e.y=Math.min(e.y0,e.y+4*dt);if(e.y>=e.y0){e.m=0;e.wa=0}}}
    else if(e.k==='crb'){if(e.s===0){if(P.some(c=>c.gd===e&&c.on)){e.s=1;e.t=0;w.ev('crack',e)}}else{e.t+=dt;if(e.s===1&&e.t>.55){e.s=2;e.t=0}else if(e.s===2&&e.t>2.4){e.s=0}}}
    else if(e.k==='box'){if(e.t>0)e.t-=dt;else for(const c of P)if(free(c)&&!c.it&&Math.abs(c.x-e.x)<.85&&Math.abs(c.y-HT/2-e.y)<.95){const K=Object.keys(IT);c.it=K[Math.floor(w.r()*4)];e.t=7;w.ev('item',c);break}}
    else if(e.k==='sn'){if(!e.got)for(const c of P)if((free(c)||c.held)&&Math.abs(c.x-e.x)<.68+(w.mag&&hm(c)?w.mag:0)&&Math.abs(c.y-HT/2-e.y)<.75+(w.mag&&hm(c)?w.mag:0)){e.got=1;c.S.sn++;w.ev('snack',c,e);break}}
    else if(e.k==='lif'){if(!e.got)for(const c of P)if((free(c)||c.held)&&Math.abs(c.x-e.x)<.95&&Math.abs(c.y-HT/2-e.y)<1.1){e.got=1;w.lives=Math.min(w.max,w.lives+1);w.ev('life',c,e);break}}
    else if(e.k==='cab'){if(t>e.t1&&!e.hit){e.hit=1;w.ev('splat',e)}}
    else if(e.k==='ban'){if(t>e.at)for(const c of P)if(free(c)&&c.on&&c.slip<=0&&c.inv<=0&&Math.abs(c.x-e.x)<.55&&Math.abs(c.y-e.y)<.2){c.slip=.62;c.sd=Math.abs(c.vx)>.5?sgn(c.vx):c.f;c.vy=-2.5;if(e.oil){if(w.spy&&w.spy!==c)w.spy.S.vic++}else{blame(w,c,e.own);e.die=0}loose(w,c);w.ev('slip',c,e.own);break}}
    else if(e.k==='ben'&&!e.got){if(e.own){e.x=e.own.x;e.y=e.own.y-HT}else{if(e.fly){e.vy+=30*dt;e.x+=e.vx*dt;const ny=e.y+e.vy*dt;if(sol(cell(w,e.x,e.y-.2))){e.x-=e.vx*dt;e.vx*=-.4}if(e.vy>0&&cell(w,e.x,ny)){e.y=Math.floor(ny);e.fly=0}else e.y=ny;if(e.y>H+1||w.chase&&e.x<w.chase.x){const L=live(w)[0],k=ckOf(w,L?L.x:0);e.x=k+1;e.y=FL-4;e.vx=e.vy=0;e.fly=1}}if(w.chase&&e.x<w.chase.x+1)e.fly=1,e.y=H+2;if(t>(e.nt||0))for(const c of P)if(free(c)&&!c.hold&&!c.bt&&c.stun<=0&&Math.abs(c.x-e.x)<.7&&Math.abs(c.y-e.y)<.9){c.bt=e;e.own=c;e.fly=0;w.ev('bento',c);break}}}
    if(e.sq)e.sq=Math.max(0,e.sq-dt*3)}
  if(w.E.some(e=>e.die!==undefined&&e.die<t)){w.E=w.E.filter(e=>!(e.die!==undefined&&e.die<t));w.hz=w.hz.filter(e=>e.k!=='cab'||e.die>=t);zone(w)}
  if(w.sq&&w.sq.length)sabGo(w);if(w.end)run_(w,P)
  if(w.chase){const q=w.chase;if(q.on){const L=live(w),hL=w.end?L.filter(hm):L,lead=L.length?Math.max(...(hL.length?hL:L).map(c=>c.x)):q.x+14;q.x+=q.v*dt*(lead-q.x>17?1.5:lead-q.x<8?w.end?w.nr:.72:1);q.x=Math.min(q.x,w.fin-2.5)}else if(P.some(c=>c.x>9)){q.on=1;q.x=-6;w.ev('chase')}}
  /* 每隻豬 */const O=P.slice().sort((a,b)=>b.y-a.y);for(const c of O){const I=c.ai?think(w,c,dt):c.I;c.cd=Math.max(0,c.cd-dt);c.inv=Math.max(0,c.inv-dt);c.hot=Math.max(0,c.hot-dt);c.sq=Math.max(0,c.sq-dt*5);if(c.say&&(c.say[1]-=dt)<=0)c.say=null;
    const j=c.jq;c.jq=0;let g=c.gq,u=c.uq;c.gq=c.uq=0;if(c.in){if(g)grab(w,c);continue}
    if(c.bun){bun(w,c,I,dt);continue}
    if(c.held){const h=c.held;c.x=h.x;c.y=h.y-HT*.92;c.vx=h.vx;c.vy=0;c.f=h.f;if(j)c.brk++;if(c.brk>=4||t-c.hT>3.2){let_(w,h);c.vy=-10;c.vx=0;c.on=0;h.cd=.6;w.ev('escape',c,h)}continue}
    if(g)grab(w,c);if(u)use(w,c);if(c.held||c.bun)continue;if(I.y>.7&&c.on&&c.sf===2&&!c.gd)c.drop=.22;I.j=j?1:0;const dash=c.da>0;phys(w,c,I,dt,t);I.j=0;if(dash)shove(w,c);if(c.on){c.ph+=Math.abs(c.vx)*dt;if(!c.gd&&!c.rd&&cell(w,c.x-.6,c.y+.1)&&cell(w,c.x+.6,c.y+.1)){c.sx=c.x;c.sy=c.y}}
    if(c.hold){c.hold.x=c.x;c.hold.y=c.y-HT*.92}}
  /* 踩頭、互相擠 */for(const a of O){if(!free(a))continue;a.rd=null}
  for(let i=0;i<O.length;i++)for(let k=i+1;k<O.length;k++){const b=O[i],a=O[k];if(!free(a)||!free(b)||a.hold===b||b.hold===a)continue;const dx=a.x-b.x,top=b.y-HT;if(Math.abs(dx)>HW*2-.04)continue;
      if(a.y<=top+.42&&a.y>=top-.06&&a.vy>=b.vy-.5&&a.vy>=-1){/* 在半空中踩到人：借力彈一下，下面的人不受影響，才不會一起跳坑就一起掉 */if(!b.on&&a.pr!==b&&!b.rd){if(a.vy>b.vy+2){a.vy=-8;a.up=0;a.S.hed++;b.sq=1;w.ev('head',a,b)}continue}const hard=a.vy-b.vy>6&&!a.on;a.y=top;if(hard&&!a.pr){a.S.hed++;b.sq=1;w.ev('head',a,b)}a.vy=Math.min(0,b.vy);a.on=1;a.fly=0;a.rd=b;a.gd=null;a.sf=1;a.co=.09;const v=b.vx*dt,q=a.x+v;if(!sol(cell(w,q+sgn(v)*HW,a.y-.3)))a.x=q;a.S.rid+=dt;blame(w,a,b)}
      else if(a.on&&b.on&&a.y>top+.42&&a.y-HT<b.y){const p=(HW*2-.04-Math.abs(dx))*.5*Math.min(1,dt*14),s=dx===0?(i&1?1:-1):sgn(dx);const mvx=(c,d)=>{if(!sol(cell(w,c.x+d+sgn(d)*HW,c.y-.3)))c.x+=d};mvx(a,s*p);mvx(b,-s*p)}}
  for(const a of O)a.pr=a.rd;
  /* 危險、救人、出口 */for(const c of O){if(!free(c))continue;if(c.inv<=0||c.y>H+.6){const h=hazard(w,c,t);if(h===1)die(w,c);else if(h===2){const e=w.he;if(e.k==='rch'&&c.vy>1&&c.y<e.y-.12){e.d=t+9;c.vy=-11;c.on=0;c.S.rc++;w.ev('squash',c,e)}else{if(c.hold)let_(w,c);loose(w,c);if(e.sab)c.sb=t;const d=e.k==='rol'?-1:e.k==='rch'?sgn(c.x-rchx(e,t)[0]):sgn(c.x-e.x);Object.assign(c,{vx:d*9,vy:-8,stun:.45,fly:.25,on:0,inv:.9,slip:0});w.ev('hit',c,e)}}}
    if(free(c)&&c.x>w.fin-.3&&c.on){if(c.hold){const o=let_(w,c);o.x=c.x-.4}c.in=1;c.rk=++w.rank;c.it=null;if(c.rk===1)c.S.first=1;if(c.bt){c.S.ben=1;c.bt.got=1;c.bt.own=null;c.bt=null}w.ev('in',c)}}
  /* 跟不上畫面的人變肉包飄過來（不扣肉包數） */if(w.leash){const L=live(w).filter(hm);const X=Math.max(...(L.length?L:live(w)).map(c=>c.x),-99);for(const c of P)if(free(c)&&!P.some(o=>o.in&&!o.ai&&0)){if(c.x<X-w.leash){c.lag=(c.lag||0)+dt;if(c.lag>1)die(w,c,1)}else c.lag=0}}
  if(!w.done){const hu=P.filter(c=>!c.ai);if(P.every(c=>c.in))w.done=1;else if((hu.length?hu:P).every(c=>c.in)){w.late=(w.late||0)+dt;if(w.late>7)w.done=1}else if(w.lives<0)w.done=2;else if(t>w.lim)w.done=3;if(w.done){const L=P.filter(c=>c.in).sort((a,b)=>b.rk-a.rk)[0];if(L&&P.length>1)L.S.last=1;P.forEach(c=>c.S.safe=w.done===1&&!c.S.die?1:0)}}}
const ckOf=(w,x)=>w.ck.reduce((a,q)=>q<=x+.5?q:a,w.ck[0]);
/* 肉包：飄在最近的隊友前上方，隊友碰到就打開；太久沒人救就自己打開 */
function bun(w,c,I,dt){c.bun+=dt;const L=live(w).filter(o=>!o.held);if(!L.length){if(c.bun<1.1)return;const al=w.P.filter(o=>o.bun),x=Math.max(...al.map(o=>ckOf(w,o.dx)),w.chase?0:0);if(w.chase)w.chase.x=Math.min(w.chase.x,x-11);al.forEach((o,i)=>pop(w,o,null,x+(i%4)*.8,FL-2-(i>>2)));return}
  const X=c.x,o=L.reduce((a,b)=>Math.abs(b.x-X)<Math.abs(a.x-X)?b:a),gx=o.x+1.6*o.f+I.x*2.2,gy=Math.min(o.y,FL)-2.1+Math.sin(c.bun*2.4)*.45+I.y*.8;c.x+=clamp((gx-c.x)*2.2,-13,13)*dt;c.y+=clamp((gy-c.y)*2.6,-9,9)*dt;
  if(c.bun>1)for(const q of L)if(Math.abs(q.x-c.x)<.95&&Math.abs(q.y-c.y)<1.15){pop(w,c,q);return}
  if(c.bun>(w.bop||7)&&o.sx!==undefined&&o.on)pop(w,c,null,o.sx,o.sy-1.6)}
/* ---------- 電腦隊友：在腦中試跑十幾種走法，挑最靠近目標又不會死的 ---------- */
const A1=[[1,-1,0,1],[1,-1,0,.45],[1,-1,0,.2],[0,-1,0,1],[1,0,1,1],[1,0,0,1],[1,.12,1,1],[1,.26,1,1],[1,.42,1,1],[1,0,1,.5],[-1,-1,0,.35],[-1,0,1,.6],[0,0,1,1]],A2=[[1,-1,1,1],[0,-1,1,1],[-1,-1,1,1],[1,-1,1,.3],[.5,-1,1,1]];
const KC=['x','y','vx','vy','f','on','co','jb','stun','fly','slip','sd','hot','da','drop','lj','sf','gd','hold','bt','up'],G_={};
function tryIt(w,c,a,gx){gx=clamp(gx,c.x-9,c.x+9);for(const k of KC)G_[k]=c[k];G_.climb=0;const I={x:0,y:0,h:a[2],j:0},h=1/30;let s=0,sc=0,j=0;const T=c.on?1.35:1.1;const inv=c.inv;let wall=0;while(s<T){I.x=s<a[3]?a[0]:0;if(a[1]>=0&&!j&&s>=a[1]){I.j=1;j=1}else I.j=0;const q=w.t+s;phys(w,G_,I,h,q,1);s+=h;if(s>inv||G_.y>H+.6){w_s=1;const z=hazard(w,G_,q);w_s=0;if(z===1){return-60+s*12}if(z===2&&!sc){if(w.he.k==='rch'&&G_.vy>1&&G_.y<w.he.y-.12)sc=.4;else sc=-9+s*3}}}
  return sc-Math.abs(gx-G_.x)*1.5-(G_.on?0:c.on?3:1)-(G_.y>FL+1.2?26:0)}
const goal=(w,c)=>{const P=w.P.filter(o=>!o.in),near=P.filter(o=>free(o));let gx=w.fin+1,hold=0;const A=c.ai;
  /* 等落後的人 */const hu=P.filter(o=>!o.ai&&!o.bun),rear=(hu.length?hu:P.filter(o=>free(o))).reduce((a,o)=>Math.min(a,o.x),1e9);if(!w.chase&&rear<1e8)gx=Math.min(gx,Math.max(rear+(A.k==='rush'?11:6),0));if(hu.length&&!w.chase&&w.P.some(o=>!o.ai&&!o.in)&&gx>w.fin-1.6&&A.k!=='rush')gx=w.fin-2.2-(c.id%3)*.8;if(w.end){const h=P.filter(o=>free(o)&&hm(o)),X=h.length?Math.max(...h.map(o=>o.x)):w.mx+2;if(!hm(c))gx=Math.max(Math.min(gx,X+(A.k==='rush'?7:4.5)-(c.id%3)*.9),w.chase.x+9)}
  for(const z of w.C){if(z.k==='seg'||c.x<z.x0||c.x>z.x1)continue;const at=o=>free(o)&&o.x>z.x0&&o.x<z.x1;
    if(z.k==='moc'){if(c.on&&c.y>FL-1){A.go=[sgn(z.X-c.x),-1,0,1];return z.X}continue}
    if(z.k==='wall'){if(!z.p.on&&(c.rd||c.y<FL-1.5||c.x>z.X-1&&!c.on)){if(c.rd)A.go=[1,0,1,1];return z.p.x}if(c.y<z.X&&c.x>z.X-.2)return z.p.on?gx:z.p.x;if(z.p.on)break;const L=near.filter(o=>at(o)&&o.x<z.X&&o.y>FL-1.2&&o.ai);const base=L.sort((a,b)=>a.id-b.id)[0];if(base===c){A.job='wall';A.z=z;return z.X-1.2}return z.X-.42}
    if(z.k==='lift'){if(c.x>z.X-.1||c.x>z.X-.6&&c.y<z.l.y1+.3||c.gd===z.l&&z.l.m===2)return Math.max(gx,z.X+2.5);if(z.l.m===0||c.gd===z.l)return z.s+.9+(c.id*1.37%2.3);return z.s-1.2-(c.id%4)*.7}
    if(z.k==='door'){const past=o=>o.x>z.X2-.2,un=P.filter(o=>!o.bun&&!past(o));if(z.e.free||z.p.latch)return gx;if(un.length&&(c.x<z.X2-.2)){const h=un.filter(o=>o.x>z.x0).sort((a,b)=>(b.ai?0:Math.abs(b.x-z.p.x)<1?1:0)-(a.ai?0:Math.abs(a.x-z.p.x)<1?1:0)||a.id-b.id),hp=h.find(o=>!o.ai&&Math.abs(o.x-z.p.x)<1)||h.find(o=>o.ai);if(un.length===1&&hp===c){return z.q.on?Math.max(gx,z.X2+2):z.p.on||1?z.p.x:0}if(hp===c)return z.p.x;return z.e.ps.some(p=>p.on)?Math.max(gx,z.X2+2.6):z.X-1.3-(c.id%3)*.6}
      if(un.length&&c.x>=z.X2-.2){const h=near.filter(o=>o.ai&&past(o)&&o.x<z.x1+2).sort((a,b)=>a.id-b.id)[0],hh=near.some(o=>!o.ai&&Math.abs(o.x-z.q.x)<1);if(h===c&&!hh)return z.q.x}}}
  /* 救肉包 */if(A.k!=='evil'||w.t%20<8)for(const o of P)if(o.bun>1&&Math.abs(o.x-c.x)<5&&c.on){if(Math.abs(o.x-c.x)<1&&w.r()<.12)c.jq=1;return o.x}
  /* 撿便當 */const e=w.bn||(w.bn=w.E.find(e=>e.k==='ben'));if(e&&!e.own&&!e.got&&!e.fly&&!c.hold&&A.k==='rush'&&Math.abs(e.x-c.x)<5&&e.x<gx+1&&(A.bw=(A.bw||0)+.1)<3)return e.x;return gx};
function think(w,c,dt){const A=c.ai,I=c.I;A.t-=dt;A.cd=(A.cd===undefined?6+w.r()*8:A.cd-dt);A.job=null;if(c.in){if(A.k==='evil'&&A.cd<0&&w.P.some(o=>free(o)&&o.x>w.fin-3.5)&&w.r()<dt*.8){c.gq=1;A.cd=9}return I}
  if(c.bun){I.x=0;I.y=0;return I}if(c.held){if(w.r()<dt*(A.k==='evil'?3:1.6))c.jq=1;I.x=0;return I}
  /* 舉著人：該往哪丟 */if(c.hold){I.x=0;I.y=0;I.h=0;A.hd=(A.hd||0)+dt;const z=A.why;if(A.hd>(z==='wall'?.28:.45)){A.hd=0;if(z==='wall'){c.f=1;I.y=-1}else if(z==='evil'){c.f=A.dir||-1;I.y=0}else{c.f=1;I.y=w.r()<.3?-1:0}toss(w,c);I.y=0;A.t=.3;A.why=null}return I}
  if(A.t>0){A.s+=dt;const a=A.a;if(a){I.x=A.s<a[3]?a[0]:0;I.h=a[2];if(a[1]>=0&&!A.jd&&A.s>=a[1]){c.jq=1;A.jd=1}}return I}
  A.go=null;const gx=goal(w,c);if(w.spy===c&&!c.it&&w.t>7&&w.t>(w.scd||0)&&w.r()<.03)c.uq=1;const B=A.go?[A.go]:c.on||c.co>0?A1:A2;let b=null,bs=-1e9;const er=(A.er||0)+(w.dk>w.t?16:0);for(const a of B){let s=tryIt(w,c,a,gx)+(w.r()-.5)*er;if(a[0]<0)s-=.3;if(a[1]>=0)s-=a[0]?.35:.9;if(s>bs){bs=s;b=a}}A.a=b;A.s=0;A.jd=0;A.t=A.go&&A.go[1]===0?.5:.09+w.r()*.05;I.y=0;
  /* 卡住：跳一跳 */if(Math.abs(c.x-(A.lx||0))<.4&&Math.abs(gx-c.x)>1.5){A.st=(A.st||0)+A.t}else{A.st=0;A.lx=c.x}
  /* 高牆：抱起旁邊的人往上丟 */if(A.job==='wall'){const z=A.z;if(c.x>z.X-2.2&&c.on){A.w=(A.w||0)+.12;const o=w.P.filter(o=>o!==c&&free(o)&&o.on&&!o.hold&&Math.abs(o.x-c.x)<1.25&&Math.abs(o.y-c.y)<.5).sort((a,b)=>(a.ai?0:1)-(b.ai?0:1))[0];if(o&&A.w>1.1&&c.cd<=0){c.f=sgn(o.x-c.x||1);A.why='wall';A.hd=0;grab(w,c);A.w=0}}return I}
  /* 陷害與幫忙：看個性，隔一陣子才來一次 */if(c.on&&c.cd<=0&&A.cd<0){const V=w.P.filter(o=>o!==c&&free(o)&&o.on&&(o.ai?w.r()<.25:1)&&o.inv<=0&&Math.abs(o.x-c.x)<1.25&&Math.abs(o.y-c.y)<.5),o=V[0];
    if(A.k==='evil'&&o){c.f=sgn(o.x-c.x);if(w.r()<.55){A.why='evil';A.dir=w.r()<.6?-1:1;A.hd=0}grab(w,c);if(!c.hold)A.why=null;A.cd=11+w.r()*9;w.ev('evil',c,o)}
    else if(A.k==='silly'&&w.r()<.03){c.gq=1;A.cd=8+w.r()*8}
    else if(A.k==='good'&&o&&!o.ai&&w.r()<.01){A.cd=20}
    if(c.it&&w.r()<(A.k==='evil'?.04:.015)&&(A.k!=='good'||c.it!=='pep')&&!w.C.some(z=>z.k!=='seg'&&c.x>z.x0&&c.x<z.x1)){c.uq=1;A.cd=6}}
  return I}
/* 一間房結束：算分 */
function score(w){const ok=w.done===1;return w.P.map(c=>{const m=MS[c.ms],v=c.ms?c.S[c.ms]:0,md=ok&&m&&v>=m[1]?1:0,a={door:ok&&c.in?3:0,rk:ok&&c.in?[3,2,1][c.rk-1]||0:0,ben:ok&&c.S.ben?4:0,ms:md?5:0,sav:Math.min(3,c.S.sav),sn:Math.floor(c.S.sn/2)};a.sum=a.door+a.rk+a.ben+a.ms+a.sav+a.sn;return{c,md,a}})}
const missions=(w,r)=>{const K=Object.keys(MS).filter(k=>k!=='rc'||w.E.filter(e=>e.k==='rch').length>1).filter(k=>w.P.length>2||!['last','first'].includes(k));let L=[];w.P.forEach(c=>{if(!L.length)L=shuffle(r,K.slice());c.ms=L.pop()})};
return{SB,clue,hm,cab,topAt,EO,TH,IT,MS,H,FL,HT,HW,mk,step,pig,zero,mvp,knife,knfW,flOn,flW,rolls,cutx,rchx,score,missions,free,live,cell,sol,CO,CH,lerp,sgn,ckOf}})();
