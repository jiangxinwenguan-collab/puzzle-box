/* ===== 翻山越野王：地形、車輛、2D 物理 =====
   HC.track(n)：一段一段接出地形；HC.car(規格)：車；HC.step(T,c,dt)：物理一步（1/240 秒）。x 往前、y 往上。 */
const HC=(()=>{
const {V,M,mb,rgb,lerp,sm,TAU}=RK,DX=.5,G=15;
/* 輪子：mu 一般抓地、ice 冰、mud 泥、wat 水、soft 懸吊倍率 */
const WH=[{n:'標準胎',c:'#c8d2e4',d:'什麼路都能走',ice:.3,mud:.45,wat:.35,soft:1},{n:'釘胎',c:'#8ad8ff',d:'冰面、泥地抓得住',ice:.95,mud:.92,wat:.35,soft:1},{n:'浮筒胎',c:'#ffb84a',d:'浮在水上全速前進',ice:.3,mud:.5,wat:1,soft:1.05},{n:'彈簧胎',c:'#8aec8a',d:'石階、坑洞跳過去',ice:.3,mud:.5,wat:.35,soft:.8,hop:1}];
/* 車：pw 引擎 sp 極速 wb 軸距 r 輪半徑 k 懸吊 tr 行程 hd 頭高 I 轉動慣量 ar 空中翻轉 */
const CAR=[
 {n:'山羊吉普',c:'#e8503a',c2:'#ffe9c0',un:0,d:'穩定好開，什麼地形都行',a:[3,3,3],pw:12.5,sp:19,wb:2.7,r:.56,k:52,tr:.55,hd:1.5,I:1.25,ar:8.5},
 {n:'大腳野牛',c:'#3a78e8',c2:'#ffd35a',un:6,d:'大輪子，石階和坑洞直接壓過去',a:[3,5,2],pw:13,sp:18.4,wb:2.9,r:.86,k:42,tr:.8,hd:1.9,I:1.7,ar:7},
 {n:'沙丘蜥蜴',c:'#3ab86a',c2:'#f4f0c8',un:14,d:'輕又快，落地容易彈起來',a:[4,2,4],pw:14.4,sp:20.6,wb:2.9,r:.6,k:46,tr:.62,hd:1.3,I:1.2,ar:9.6},
 {n:'岩壁機車',c:'#ff9a2a',c2:'#2a2a38',un:24,d:'翻轉最快，專門做空翻',a:[4,2,5],pw:13.8,sp:20,wb:2.0,r:.6,k:52,tr:.6,hd:1.75,I:.85,ar:12.5},
 {n:'極光裝甲車',c:'#7a5ae0',c2:'#6ae8ff',un:45,d:'馬力最大，爬坡不費力',a:[5,4,2],pw:16,sp:20.4,wb:3.2,r:.68,k:58,tr:.6,hd:1.6,I:1.8,ar:7.4}];
/* ---- 地形 ---- */
const SG={ice:{n:'冰坡',w:1},mud:{n:'泥地',w:1},wat:{n:'水道',w:2},step:{n:'石階',w:3}};
function track(n,endless,sd=0){
  const r=rng(n*131+17+(endless?7:0)+sd*977),d=clamp(AE(n)/230,0,1),L0=endless?3200:n<3?400:n<10?540:Math.round(lerp(600,900,d)),h=[],sf=[],T={n,h,sf,gap:[],br:[],wat:[],rock:[],wind:[],st:[],coin:[],fuel:[],pad:[],zone:[]};
  let y=0,x=0;const S=k=>k===undefined?0:k;const push=(len,f,k)=>{const c=Math.max(2,Math.round(len/DX)),y0=y;for(let i=1;i<=c;i++){y=y0+f(i/c);h.push(y);sf.push(S(k))}x+=c*DX};
  const sc=lerp(.75,1.35,d),R=(a,b)=>a+(b-a)*r();
  const flat=(l=8,k)=>push(l,()=>0,k),hill=(a,l,k)=>push(l,u=>a*(1-Math.cos(u*TAU))/2,k),climb=(a,l,k)=>push(l,u=>a*(u*u*(3-2*u)),k);
  const coins=(x0,x1,c,f)=>{for(let i=0;i<c;i++){const a=lerp(x0,x1,c<2?.5:i/(c-1));T.coin.push([a,f?f(i/(c-1||1)):1.1])}};
  const P={
    roll(){const a=R(1,2.4)*sc,l=R(17,26);const x0=x;hill(a,l);if(r()<.6)coins(x0+l*.3,x0+l*.7,5)},
    dip(){hill(-R(1.4,2.8)*sc,R(18,26))},
    climb(){climb(R(3,6)*sc,R(20,30));flat(5);const x0=x;climb(-R(2.5,5)*sc,R(18,26));coins(x0+3,x-3,5)},
    wash(){const c=3+Math.floor(R(1,4)),a=R(.35,.6)*sc;for(let i=0;i<c;i++)hill(a,R(5,6.5))},
    jump(){const a=R(1.6,2.6)*sc,x0=x;push(11,u=>a*u*u);const top=x,yt=y;push(1,()=>-a*.9);push(R(7,11),u=>-.5*u);push(8,u=>-.2*sm(0,1,u));coins(top+1,top+9,6,u=>a*.6+1.6+Math.sin(u*Math.PI)*1.4)},
    gap(){const a=R(1.5,2.2),w=lerp(3.4,8,d)*R(.85,1.1);flat(12);push(9,u=>a*u*u);const g0=x,yt=y;push(DX,()=>-14);push(w-DX*2,()=>0);y=yt-.9;h.push(y);sf.push(0);x+=DX;T.gap.push([g0,x]);push(12,u=>-a*.7*sm(0,1,u));coins(g0,g0+w,5,u=>1.5+Math.sin(u*Math.PI)*1.2)},
    bridge(){flat(5);const x0=x,l=R(22,34);push(l,u=>-Math.sin(u*Math.PI)*1.5,4);T.br.push([x0,x,h.length-Math.round(l/DX)]);coins(x0+4,x-4,6);flat(5)},
    ice(){const x0=x;hill(R(1,2)*sc,R(16,22),1);climb(R(2,3.6)*sc,R(18,24),1);T.zone.push([x0,x,1]);flat(4)},
    mud(){const x0=x;hill(-R(.6,1.2),R(12,16),2);hill(R(.8,1.6)*sc,R(12,18),2);T.zone.push([x0,x,1])},
    wat(){const l=R(24,36),x0=x,yw=y-.35;push(4,u=>-1.5*sm(0,1,u),3);push(l,()=>0,3);push(4,u=>1.5*sm(0,1,u),3);T.wat.push([x0,x,yw]);T.zone.push([x0,x,2]);coins(x0+6,x-6,6,()=>2)},
    step(){const x0=x,c=4+Math.floor(R(0,3)+d*3),a=lerp(.42,.72,d);for(let i=0;i<c;i++){push(DX,()=>a,5);flat(R(3,4.2),5)}T.zone.push([x0,x,3]);flat(3);climb(-c*a*.8,20)},
    pits(){const x0=x,c=3+Math.floor(d*3);for(let i=0;i<c;i++){push(DX*2,()=>-.8,5);flat(1.4,5);push(DX*2,()=>.8,5);flat(3.4,5)}T.zone.push([x0,x,3])},
    rock(){const x0=x;climb(R(4,7)*sc,R(32,40));T.rock.push([x0,x]);flat(6);climb(-R(3,5)*sc,R(18,24))},
    wind(){const x0=x;climb(R(2,4)*sc,R(26,34));hill(R(1,2),16);T.wind.push([x0,x]);flat(4)},
    big(){const a=R(3.4,4.8)*sc;climb(-a*.8,16);push(16,u=>a*1.5*u*u);const top=x;push(1,()=>-a*.5);push(20,u=>-a*.9*sm(0,1,u));flat(6);coins(top+2,top+15,8,u=>2.6+Math.sin(u*Math.PI)*2.4)}};
  const pool=[['roll',3],['dip',2],['climb',2],['wash',1]];const add=(at,k,w)=>{if(n>=at||endless)pool.push([k,w])};add(1,'jump',2);add(3,'gap',2);add(5,'bridge',1.6);add(8,'big',1.6);add(14,'rock',1.4);add(26,'wind',1.3);
  const hard=[];[[2,'mud'],[6,'ice'],[10,'step'],[12,'wat'],[20,'pits']].forEach(([a,k])=>{if(n>=a||endless)hard.push(k)});
  const nx=l=>{let s=0;l.forEach(q=>s+=q[1]);let u=r()*s;for(const q of l){u-=q[1];if(u<=0)return q[0]}return l[0][0]};
  flat(16);h.unshift(0);sf.unshift(0);let last='',cnt=0,wait=2;
  while(x<L0-40){let k;if(hard.length&&wait<=0){k=hard[Math.floor(r()*hard.length)];wait=2+Math.floor(r()*2);/* 換輪站在特殊路段前面 */flat(9);T.st.push({x:x-3,w:SG[k==='pits'?'step':k].w,k});flat(9)}else{k=nx(pool);if(k===last)k=nx(pool);wait--}last=k;P[k]();cnt++;if(r()<.35+.2*(1-d))flat(R(3,7));if(r()<.16){flat(4);T.pad.push(x-3);flat(3)}
    /* 整體高度拉回來，不要一直往上爬或往下掉 */if(Math.abs(y)>9)climb(-y*.7,26)}
  flat(14);T.L=x;flat(40);T.len=h.length;
  let f=60;const fs=endless?115:Math.round(lerp(165,112,d));for(;f<T.L-20;f+=fs){T.fuel.push(f+R(0,20))}
  T.fuel=T.fuel.filter(a=>!T.gap.some(g=>a>g[0]-3&&a<g[1]+3));
  T.H=a=>{const q=clamp(a/DX,0,h.length-1.001),i=Math.floor(q);return h[i]+(h[i+1]-h[i])*(q-i)};
  T.S=a=>sf[clamp(Math.round(a/DX),0,sf.length-1)];
  /* 吊橋會晃：時間越久擺幅固定 */
  T.off=(a,t)=>{for(const b of T.br)if(a>b[0]&&a<b[1]){const u=(a-b[0])/(b[1]-b[0]);return Math.sin(u*Math.PI)*(.32*Math.sin(t*2.1)+.16*Math.sin(t*3.7+u*5))}return 0};
  T.sm=a=>{let s=0,c=0;for(let i=-9;i<=9;i+=3){const v=T.H(a+i*2);if(v>y-60){let bad=0;for(const g of T.gap)if(a+i*2>g[0]-.6&&a+i*2<g[1]+.1)bad=1;if(!bad){s+=v;c++}}}return c?s/c:T.H(a)};
  return T}
/* ---- 車 ---- */
const make=(S,o)=>Object.assign({S,x:4,y:1.6,vx:0,vy:0,a:0,w:0,gas:0,brk:0,wh:0,rot:[0,0],cp:[.1,.1],on:[0,0],air:0,sp:0,fl:0,flip:0,fuel:100,coin:0,bt:0,cmb:0,resc:0,dead:0,out:0,fin:0,ft:0,safe:4,stuck:0,hop:0,z:0,big:0},o);
/* 一步：回傳事件字串（land/flip/crash/fall…） */
function step(T,c,dt,t,ev){
  const S=c.S,W=WH[c.wh],ca=Math.cos(c.a),sa=Math.sin(c.a),pw=S.pw*(c.pf||1);let ax=0,ay=-G,tq=0;const gas=c.fuel>0||c.free?c.gas:0,brk=c.brk;let on=0;
  for(let i=0;i<2;i++){const lx=(i?-1:1)*S.wb/2,ly=-.12,mx=c.x+lx*ca-ly*sa,my=c.y+lx*sa+ly*ca,ex=S.tr,cx=mx+sa*ex,cy=my-ca*ex;/* 懸吊伸到底的輪心 */
    let g=T.H(cx)+T.off(cx,t);const e=.3,sl=(T.H(cx+e)+T.off(cx+e,t)-T.H(cx-e)-T.off(cx-e,t))/(2*e);let s=clamp(sl,-3,3);let sfc=T.S(cx),fl=0;
    if(sfc===3){let yw=-1e9;for(const q of T.wat)if(cx>=q[0]&&cx<=q[1])yw=q[2];if(c.wh===2&&g<yw-.12){g=yw-.12;s=0;fl=1}}
    const nl=1/Math.hypot(1,s),nx=-s*nl,ny=nl,pen=S.r-(cy-g)*ny,k=S.k*W.soft*(c.sus||1);
    if(pen>0){on++;c.on[i]=1;const cs=Math.max(.35,-sa*nx+ca*ny),cp=Math.min(pen/cs,ex+.05),ov=Math.max(0,pen/cs-ex);c.cp[i]=cp;const px=cx-nx*S.r-c.x,py=cy-ny*S.r-c.y,vx=c.vx-c.w*py,vy=c.vy+c.w*px,vn=vx*nx+vy*ny,vt=vx*ny-vy*nx;
      let N=k*cp+ov*420-vn*7.2;if(N<0)N=0;let mu=1.35*(c.tir||1),dr=.25;if(sfc===1)mu*=W.ice;if(sfc===2){mu*=W.mud;dr+=(1-W.mud)*3.4}if(sfc===3&&!fl)dr+=5.2*(1-W.wat);
      const mv=S.sp*(c.vf||1)*(c.bt>0?1.32:1)*(sfc===3&&fl?1.04:1);let F=0;if(gas)F+=gas*pw*(c.bt>0?1.7:1)*.5*clamp((mv-vt)/mv*2.4,-.6,1);if(brk)F-=vt>.5?brk*11:brk*pw*.28*clamp((vt+6)/6,0,1);F=clamp(F,-mu*N,mu*N);F-=dr*vt*.5*.32;
      const fx=nx*N+ny*F,fy=ny*N-nx*F;ax+=fx;ay+=fy;const pk=.62;/* 驅動力的力臂縮短，比較不會一催就翻 */tq+=px*(ny*N)-py*(nx*N)+(px*(-nx*F)-py*(ny*F))*pk;c.rot[i]+=vt/S.r*dt}
    else{c.on[i]=0;c.cp[i]+=(0-c.cp[i])*Math.min(1,dt*18);c.rot[i]+=(gas?26:brk?0:8)*dt}}
  if(c.bt>0){c.bt-=dt;if(!on){ax+=ca*3}}
  for(const q of T.wind)if(c.x>q[0]&&c.x<q[1])ax-=4.6;
  /* 車身碰地：前後保桿 */
  for(const [lx,ly] of[[S.wb/2+.5,.05],[-S.wb/2-.5,.05]]){const qx=lx*ca-ly*sa,qy=lx*sa+ly*ca,g=T.H(c.x+qx)+T.off(c.x+qx,t),p=g-(c.y+qy);if(p>0&&p<4){const vy=c.vy+c.w*qx,f=Math.max(0,p*260-vy*9);ay+=f;tq+=qx*f;ax-=c.vx*1.2}}
  if(!on){const u=(gas?1:0)-(brk?1:0);c.w+=u*S.ar*(c.air>.06?1:.3)*dt;c.w-=c.w*(u?.8:2.6)*dt;c.w=clamp(c.w,-7.2,7.2);c.air+=dt;c.fl+=c.w*dt;if(c.big&&0);
    if(Math.abs(c.fl)>TAU*.86){c.fl-=Math.sign(c.fl)*TAU;c.flip++;c.pend=(c.pend||0)+1;ev&&ev('flip',c)}}
  else{c.w-=c.w*2.2*dt;const sx=(T.H(c.x+1)-T.H(c.x-1))/2,df=Math.atan2(Math.sin(c.a-Math.atan(sx)),Math.cos(c.a-Math.atan(sx)));if(c.air>.42){const ok=Math.abs(df)<.24&&Math.abs(sx)<2;if(ok){c.cmb++;ev&&ev('perfect',c);const b=1.6+Math.min(3,c.cmb*.6);c.vx+=Math.cos(c.a)*b;c.vy+=Math.sin(c.a)*b*.5;c.bt=Math.max(c.bt,.35+.15*Math.min(4,c.cmb))}else{c.cmb=0;ev&&ev('land',c)}c.pend=0}c.air=0;c.fl=0;if(on===2&&Math.abs(df)<.4&&Math.abs(sx)<.32&&T.S(c.x)!==4&&T.S(c.x)!==5){if(c.x>c.safe+6){c.s0=c.safe;c.safe=c.x;c.rep=0}}
    if(W.hop&&T.S(c.x+1.6)===5&&c.hop<=0&&on===2){c.vy+=4.6;c.vx+=.7;c.hop=.55;ev&&ev('hop',c)}}
  if(c.hop>0)c.hop-=dt;
  c.vx+=ax*dt;c.vy+=ay*dt;c.w+=clamp(tq/S.I/(1+.0),-160,160)*dt;c.w=clamp(c.w,-9,9);c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.w*dt;if(c.x<2){c.x=2;c.vx=Math.max(0,c.vx)}
  if(!c.free)c.fuel=Math.max(0,c.fuel-dt*(gas?4.6:2)/(c.tank||1));
  const hx=c.x-S.hd*sa-.1*ca,hy=c.y+S.hd*ca-.1*sa,hg=T.H(hx);if(hy<hg+.05)return'crash';
  for(const g of T.gap)if(c.x>g[0]-1&&c.x<g[1]+1&&c.y<T.H(g[0]-1)-3.2)return'fall';
  c.stuck=Math.abs(c.vx)<.5&&c.gas?c.stuck+dt:Math.max(0,c.stuck-dt*2);if(c.stuck>3)return'stuck';return''}
/* 救回：退到安全的地方，留助跑距離 */
function rescue(T,c){c.rep=(c.rep||0)+1;let x=(c.rep>1&&c.s0?c.s0:c.safe)-2-(c.rep>2?c.rep*4:0);for(const g of T.gap)if(x>g[0]-22&&x<g[1]+2)x=g[0]-24;x=Math.max(4,x);c.x=x;c.y=T.H(x)+1.5;c.a=Math.atan((T.H(x+1)-T.H(x-1))/2);c.vx=7*Math.cos(c.a);c.vy=0;c.w=0;c.air=0;c.fl=0;c.cmb=0;c.stuck=0;c.safe=x;c.bt=.5}
/* 自動駕駛：空中把車身對準落點坡度，地面看翹頭 */
function drive(T,c,q,t){const sl=a=>Math.atan((T.H(a+1)-T.H(a-1))/2),wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
  if(!c.on[0]&&!c.on[1]){let tx=c.x,ty=c.y,vy=c.vy,k=0;while(k++<60&&ty>T.H(tx)+.9){tx+=c.vx*.04;ty+=vy*.04;vy-=G*.04}const e=wr(sl(tx)-c.a)-c.w*(.16+.1*q);const th=lerp(.5,.1,q);c.gas=e>th?1:0;c.brk=e<-th?1:0;return}
  const e=wr(c.a-sl(c.x));c.gas=e>.62||(c.w>2.4&&e>.2)?0:1;c.brk=e>.95?1:0;
  /* 下坡接急上坡、太快會飛過頭：依技術收油 */
  if(q<.5&&c.vx>15&&Math.sin(t*1.3+c.z)>.55)c.gas=0}
return{WH,CAR,SG,DX,G,track,make,step,rescue,drive}})();
