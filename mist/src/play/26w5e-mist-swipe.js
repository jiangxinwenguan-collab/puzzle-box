/* ===== 晨霧旅團（六之五）：全手勢操作 MSWP =====
   設定 S.sw（1 全手勢、0 原本的按鈕）、S.swr（左右對調）。
   左下的框：拖＝走路、甩一下＝閃（沿用 26w5 的搖桿）。框外單指：短滑＝普攻、滑出去不放＝連續揮、長筆畫＝長招；兩指一起放＝轉視角和遠近。
   按住不動：衛士舉盾、劍豪蓄力。招式從右下角的圖示往外甩。放手 3 秒交回自動。
   手指用自己的監聽先攔下來，沒攔的才輪到 26w5 原本那套。 */
const MSWP={bind(G,C){const {TAU,wrap,lerp}=MG,{H}=MW,hyp=Math.hypot,{P,S,v,dist,ang,alive,nearest,hurtMon,ring,slash,snd,num,say,attack}=C,cl=(x,a,b)=>x<a?a:x>b?b:x;
const LONG=170,FLICK=20,BW=162,BH=182,MAXL=1400,Q=new Map();let cam=null,qu=null,lun=null,swp=null,walls=[],pf0=S.pf,tch=0,mm=null;
P.qi=.5;P.hk=0;P.aimM=null;
const now=()=>performance.now(),W=()=>G.A.H,X=x=>S.swr?400-x:x,mage=()=>MJ.is('mage')||MJ4.far();/* 第一次教手勢時，照職業說 */const TIP=()=>MJ4.draw()?['在框外按住拉弓，亮起來就放手','短滑一下是快射']:MJ.is('bell')?['往上滑高音、橫滑中音、往下滑低音','三個音湊成一首曲子']:MJ.is('gear')&&!MJ4.far()?['在框外短滑一下，就往那邊敲','敲到自己擺的機關，會升級']:MJ4.far()?['在框外短滑一下，就往那邊打','滑出去不放開，會一直連續打']:['在框外短滑一下，就往那邊揮','滑出去不放開，會一直連續揮'];/* 長招的樣子照職業換：線、圈、顏色、屬性 */const LT=()=>({bow:['長出一排箭','射中','#c8ffa0'],dusk:['飛葉排成一道牆','割到','#c0f0a0'],bell:['一道音牆','震住','#ffe0a0'],gear:['一道火牆','燒到','#ffb060']})[MJ.cur().job]||['長出一道霜牆','凍住','#c8f0ff',1];
const on=()=>!!S.sw&&!P.boat&&!(G.QH&&G.QH.C.busy()),hand=()=>on()&&(P.man>0||Q.size>0||!!(G.joy&&G.joy()));
const inWalk=(x,y)=>!G.pc&&X(x)<BW+8&&y>W()-BH-8;
/* 右下角的招式圖示 */const slots=()=>{const L=MJ.eq();return[[364,48],[364,116],[298,48],[364,184]].slice(0,L.length).map((q,i)=>({i:L[i],x:X(q[0]),y:W()-q[1]}))};
/* 螢幕上滑的方向 → 世界方向 */const dirW=(dx,dy)=>{const y=G.cam.yaw,sy=-dy;return Math.atan2(Math.cos(y)*dx-Math.sin(y)*sy,-Math.sin(y)*dx-Math.cos(y)*sy)};
const can=m=>alive(m)&&(m.k!=='wild'||!(m.dz>0));
const scr=m=>{const p=v.scr([m.x,m.y+.75*m.s,m.z],W());return p&&[p[0],p[1],cl(330*m.r/p[2],20,95)]};
const segD=(px,py,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,u=l?cl(((px-a[0])*x+(py-a[1])*y)/l,0,1):0;return hyp(px-a[0]-x*u,py-a[1]-y*u)};
/* 這一筆劃過誰，照先後排 */const over=(s,pad=6)=>{const L=[];for(const m of G.mons){if(!can(m)||dist(m,P)>17)continue;const p=scr(m);if(!p)continue;for(let i=1;i<s.length;i++)if(segD(p[0],p[1],s[i-1],s[i])<p[2]+pad){L.push([i,m]);break}}return L.sort((a,b)=>a[0]-b[0]).map(q=>q[1])};
const inside=(px,py,s)=>{let q=false;for(let i=0,j=s.length-1;i<s.length;j=i++)if((s[i][1]>py)!==(s[j][1]>py)&&px<(s[j][0]-s[i][0])*(py-s[i][1])/(s[j][1]-s[i][1])+s[i][0])q=!q;return q};
/* 螢幕上的點落在地上哪裡 */const ground=(sx,sy)=>{let x=P.x+Math.sin(G.cam.yaw+Math.PI)*3,z=P.z+Math.cos(G.cam.yaw+Math.PI)*3;const f=(a,b)=>v.scr([a,H(a,b),b],W());for(let k=0;k<9;k++){const p=f(x,z),a=f(x+.2,z),b=f(x,z+.2);if(!p||!a||!b)return null;const ex=sx-p[0],ey=sy-p[1];if(hyp(ex,ey)<3)return hyp(x-P.x,z-P.z)<17?[x,z]:null;const A=(a[0]-p[0])/.2,B=(b[0]-p[0])/.2,c=(a[1]-p[1])/.2,d=(b[1]-p[1])/.2,D=A*d-B*c;if(Math.abs(D)<1e-4)return null;let ux=(d*ex-B*ey)/D,uz=(A*ey-c*ex)/D;const l=hyp(ux,uz),q=l>5?5/l:1;x+=ux*q;z+=uz*q}return null};
/* 往這個方向最合理的對象：先看有沒有直接劃到，再看角度 */
const pick=(f,s)=>{const far=mage()?Math.max(11,G.JF.rng()+1):6.6;if(s){const L=over(s,0).filter(m=>dist(m,P)-m.r<far);if(L.length)return L[0]}let b=null,e=1e9;for(const m of G.mons){if(!can(m))continue;const d=dist(m,P)-m.r,a=Math.abs(wrap(ang(P,m)-f));if(d>far||a>(d<2.2?1.7:1.05))continue;const q=a*5+d*.6;if(q<e){e=q;b=m}}return b};
/* ---------- 普攻：往滑的方向揮，離得遠會自己貼上去 ---------- */
const free=()=>!P.die&&P.st===''&&!G.say&&!P.cast;
function hit(f,s,auto){P.man=Math.max(P.man,3);if(!S.tip.sw){S.tip.sw=1}if(P.st==='dodge'||P.acd>0||P.at&&P.at.t<P.at.T*.55){if(!auto)qu={f,s,t:.4};return false}if(!free()||P.ohe>0)return false;if(s&&s.length>1&&MJ4.mine())G.J4.flick(s[s.length-1][0]-s[0][0],s[s.length-1][1]-s[0][1]);
 const m=pick(f,s);P.f=m?ang(P,m):f;P.bl=0;
 if(MJ.is('mage')&&!m){/* 附近沒有對象：直直飛出去 */P.acd=.6;P.at={i:0,t:0,T:.60,h:0,mg:1,hf:.40,n:P.an2=(P.an2|0)^1};P.at.fn=()=>{snd(900,.06,'sine',.04);G.shots.push({x:P.x+Math.sin(P.f)*.6,z:P.z+Math.cos(P.f)*.6,f:P.f,v:19,L:12,k:1.2,r:.7,hit:new Set(),c:'#d0b0ff',me:1,t:0})}}
 else{const d=m?dist(m,P)-m.r:0,r=G.JF.rng()-.6;if(m&&!mage()&&d>r)lun={t:0,T:.14,dx:Math.sin(P.f),dz:Math.cos(P.f),l:Math.min(5.2,d-r)};attack(m||{x:P.x+Math.sin(f)*2,z:P.z+Math.cos(f)*2,y:P.y,r:.5,dead:false,s:1})}
 /* 親手揮的比自動打得重一點 */if(P.at&&P.at.fn){const g=P.at.fn;P.at.fn=()=>{const n=G.shots.length;P.hk=1.2;g();P.hk=0;for(let i=n;i<G.shots.length;i++)G.shots[i].k*=1.2;P.qi=Math.min(1,P.qi+.03)}}
 return true}
/* ---------- 長招 ---------- */
const kk=()=>G.ST().sk*(MJ.ml()>=6?1.1:1);
function long(s){let L=0;for(let i=1;i<s.length;i++)L+=hyp(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);const a=s[0],b=s[s.length-1],shut=L>230&&hyp(a[0]-b[0],a[1]-b[1])<Math.max(56,L*.17);
 let T=over(s,8);if(shut)for(const m of G.mons){if(!can(m)||T.includes(m)||dist(m,P)>17)continue;const p=scr(m);if(p&&inside(p[0],p[1],s))T.push(m)}
 if(!free())return false;
 if(!mage()){if(!T.length)return false;T=T.slice(0,7);/* 燈芯照樣算進去 */const w=1+.2*(MJ.is('sword')?P.wk:0);P.wk=0;P.st='sweep';P.t=0;P.at=null;P.hold=0;P.chg=0;P.bl=0;swp={T,i:0,t:0,x:P.x,z:P.z,w,n:0,shut};next();spend();big3(T.length,shut?'圈住':'連斬');return true}
 if(shut){if(!T.length)return false;const o=[];for(let i=0;i<14;i++){const p=s[Math.round(i/14*(s.length-1))],g=ground(p[0],p[1]);if(g)o.push(g)}for(let i=0;i<o.length;i++){const p=o[i],q=o[(i+1)%o.length];G.fx.push({k:'zap',a:[p[0],H(...p)+.3,p[1]],b:[q[0],H(...q)+.3,q[1]],t:0,l:.7,c:'#ffb27a'})}
  T.forEach(m=>{if(!m.B)m.stun=Math.max(m.stun,.7);m.slow=Math.max(m.slow,1)});walls.push({k:'trap',T,t:.42});cast();spend();big3(T.length,'圈住');return true}
 const o=[];for(let i=0;i<=11;i++){const p=s[Math.round(i/11*(s.length-1))],g=ground(p[0],p[1]);if(g&&o.every(q=>hyp(q[0]-g[0],q[1]-g[1])>.8))o.push(g)}if(o.length<2)return false;
 const near=m=>{let e=1e9;for(let i=1;i<o.length;i++)e=Math.min(e,segD(m.x,m.z,o[i-1],o[i]));return e};const h=G.mons.filter(m=>can(m)&&near(m)<1.7+m.r);const lt=LT();o.forEach((g,i)=>{if(lt[3])G.fx.push({k:'ice',x:g[0],z:g[1],r:.9,t:0,l:4,sd:i*1.7});else{G.fx.push({k:'fall',x:g[0],z:g[1],t:-i*.02,l:.4,c:lt[2]});ring(g[0],g[1],1.5,lt[2],.7)}});h.forEach(m=>{hurtMon(m,2.6*kk(),lt[3]?{el:1,eb:60,kb:0}:{kb:0});if(!m.dead){m.slow=4;if(!m.B)m.stun=1.2}});walls.push({k:'ice',o,near,t:4,n:0});cast();spend();h.length?big3(h.length,lt[1]):say(lt[0],lt[2]);G.sh=Math.max(G.sh,.3);return true}
const cast=()=>{P.sf={i:4,t:0,hn:1};P.at=null;P.acd=.35;snd(523,.2,'triangle',.06);snd(1046,.25,'sine',.05,.05)},spend=()=>{P.qi=0;P.man=Math.max(P.man,3);S.tip.sw2=1};
const big3=(n,w)=>{if(n>1)say(w+' '+n+' 隻'+(n>3?'！':''),'#ffe08a',n>3?24:19)};
/* 連斬：一隻接一隻衝過去，越後面越痛 */
function next(){const m=swp.T[swp.i];swp.t=0;swp.x=P.x;swp.z=P.z;swp.a=swp.b=null;if(!m)return;const f=ang(P,m),d=Math.max(0,dist(m,P)-m.r-.9),x=P.x+Math.sin(f)*d,z=P.z+Math.cos(f)*d;P.f=f;if(MW.walk(x,z)&&G.QH.can({x,z})&&Math.abs(H(x,z)-P.y)<3.5){swp.a=x;swp.b=z}P.at={i:swp.i%3,t:0,T:.30,h:1,n:P.an2=(P.an2|0)^1}}
function sweep(dt){const q=swp;if(!q||P.die){swp=null;if(P.st==='sweep')P.st='';return}P.inv=Math.max(P.inv,.2);q.t+=dt;const m=q.T[q.i],T=.13,u=Math.min(1,q.t/T);if(q.a!==null){P.x=lerp(q.x,q.a,u);P.z=lerp(q.z,q.b,u);P.mvd=0}
 if(u<1)return;if(m&&!m.dead){slash(P.f,3.2,1.2,.95,q.i%2?'#fff0a8':'#bff0ff',{tilt:q.i%2?.4:-.4,l:.26});hurtMon(m,(2.1+q.i*.55)*kk()*q.w,{kb:2});q.n++;if(q.shut)for(const o of q.T)if(o!==m&&!o.dead&&dist(o,m)<3)hurtMon(o,.5*kk(),{nc:1});G.hit=.035;G.sh=Math.max(G.sh,.14+q.i*.05);snd(620+q.i*110,.08,'triangle',.06)}
 q.i++;while(q.T[q.i]&&q.T[q.i].dead)q.i++;if(q.i<q.T.length)next();else{if(q.n>2){ring(P.x,P.z,3.6,'#ffe08a',.5);G.sh=Math.max(G.sh,.5)}swp=null;P.st='';P.acd=.25}}
/* ---------- 電腦：朝游標打、放招 ---------- */
const toward=(x,y)=>{const g=ground(x,y);if(g&&hyp(g[0]-P.x,g[1]-P.z)>.3)return Math.atan2(g[0]-P.x,g[1]-P.z);const p=v.scr([P.x,P.y+.7,P.z],W());return p?dirW(x-p[0]||.01,y-p[1]):P.f};
const aim=(x,y,auto)=>{const m=over([[x,y],[x,y]],0)[0];hit(m?ang(P,m):toward(x,y),null,auto)};
const castAt=(i,m)=>{if(m){const f=toward(m[0],m[1]);P.aimM=over([m,m],0)[0]||pick(f);if(!P.at)P.f=f}G.skill(i);P.aimM=null},onIcon=(x,y)=>slots().some(q=>hyp(q.x-x,q.y-y)<33);
/* ---------- 手指 ---------- */
const PT=e=>{const r=G.cv.getBoundingClientRect();return[(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*W()/r.height]};
function down(id,x,y,first){if(first){Q.clear();cam=null}if(!on()||G.load<1||G.bad||G.say||G.panel)return false;const t=now();
 const k=slots().find(q=>hyp(q.x-x,q.y-y)<33);if(k&&!P.die){Q.set(id,{r:'S',i:k.i,s:[[x,y]],t,x,y,len:0});return true}
 if(MUI.hit(G,x,y)||inWalk(x,y))return false;
 if(cam)return true;const o=[...Q.entries()].find(q=>q[1].r==='G');/* 兩指一起放：視角 */
 if(o&&t-o[1].t<320&&!o[1].st&&!o[1].hold&&o[1].len<60){const a=o[1],b={r:'C',s:[],t,x,y,len:0};a.r='C';Q.set(id,b);cam={a,b,x:(a.x+x)/2,y:(a.y+y)/2,l:Math.max(24,hyp(a.x-x,a.y-y))};return true}
 if(o)return true;Q.set(id,{r:'G',s:[[x,y]],t,lt:t,x,y,len:0});return true}
function moveF(id,x,y){const q=Q.get(id);if(!q)return false;const d=hyp(x-q.x,y-q.y);if(d<1.5)return true;q.x=x;q.y=y;q.len+=d;
 if(q.r==='C'&&cam){const mx=(cam.a.x+cam.b.x)/2,my=(cam.a.y+cam.b.y)/2,l=Math.max(24,hyp(cam.a.x-cam.b.x,cam.a.y-cam.b.y)),V=typeof MVIEW!=='undefined'?MVIEW:null;if(V){V.turn(G,mx-cam.x,my-cam.y);if(Math.abs(cam.l/l-1)>.004)V.zoom(G,cam.l/l)}else G.cam.yaw-=(mx-cam.x)*.012;cam.x=mx;cam.y=my;cam.l=l;return true}
 if(q.r==='C')return true;q.lt=now();if(q.len<=MAXL||q.r==='S')q.s.push([x,y]);return true}
function upF(id,no){const q=Q.get(id);if(!q)return false;Q.delete(id);
 if(q.r==='C'){if(cam){cam=null;for(const o of Q.values())if(o.r==='C')o.r='x';if(typeof MVIEW!=='undefined')MVIEW.save()}return true}
 if(q.r==='x'||no){stop(q,0);return true}
 const a=q.s[0],dx=q.x-a[0],dy=q.y-a[1],d=hyp(dx,dy),t=now();
 if(q.r==='S'){if(d<22&&t-q.t>420){S.sk[q.i]=S.sk[q.i]?0:1;say(MD.SK[q.i].n+(S.sk[q.i]?'：自動':'：自己甩'));return true}P.man=Math.max(P.man,3);if(P.sk[q.i]>0){say(MD.SK[q.i].n+' 還要 '+Math.ceil(P.sk[q.i])+' 秒','#c8d2e0',15);return true}if(d>=22){const f=dirW(dx,dy);P.aimM=pick(f);if(!P.at)P.f=f}G.skill(q.i);P.aimM=null;return true}
 if(q.st){stop(q,d>24?dirW(dx,dy):undefined,1);return true}
 if(q.hold)return true;if(q.len<FLICK){if(t-q.t<300&&G.star3)G.tapS(q.x,q.y);return true}
 if(q.len>LONG&&P.qi>=1&&long(q.s))return true;
 if(q.len>LONG&&P.qi<1&&over(q.s).length>1)say('氣還沒滿，先用短滑','#c8d2e0',15);
 hit(dirW(dx||.01,dy),q.s);return true}
/* 按住不動：衛士舉盾、劍豪蓄力 */
function still(q){q.st=MJ.is('sword','guard')?1:MJ.is('sword','blade')||MJ4.draw()?2:0;if(!q.st){q.st=undefined;q.no=1;return}P.man=Math.max(P.man,2);G.btnDown()}
function stop(q,f,go){if(!q.st)return;if(q.st===1){P.bh=0;if(go&&f!==undefined){P.bl=0;hit(f)}}else if(P.hold){if(go){if(f!==undefined){P.f=f;P.aimM=pick(f)}P.qi=Math.min(1,P.qi+.04);G.btnUp(999);P.aimM=null}else{P.hold=0;P.chg=0}P.tap=0}else P.tap=0}
const cv=G.cv,eat=e=>{e.stopImmediatePropagation();e.preventDefault()};
cv.addEventListener('pointerdown',e=>{const p=PT(e);if(down(e.pointerId,p[0],p[1],e.isPrimary)){try{cv.setPointerCapture(e.pointerId)}catch(x){}eat(e)}},true);
cv.addEventListener('pointermove',e=>{if(!Q.has(e.pointerId))return;const p=PT(e);moveF(e.pointerId,p[0],p[1]);eat(e)},true);
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(upF(e.pointerId,n==='pointercancel'))eat(e)},true);
/* ---------- 每一格 ---------- */
function tick(dt){tch+=dt;for(let i=walls.length-1;i>=0;i--){const w=walls[i];w.t-=dt;if(w.k==='trap'&&w.t<=0){const L=w.T.filter(m=>!m.dead);L.forEach((m,j)=>{ring(m.x,m.z,2.2,'#ffb27a',.4);if(v)v.boom([m.x,m.y+.7,m.z],['#ff9a4a','#ffe08a','#ffffff'],10,5,.16);hurtMon(m,3.7*kk(),{el:j%3,eb:46,kb:3})});if(L.length){G.sh=Math.max(G.sh,.5);G.hit=.05;snd(150,.25,'sawtooth',.06)}}else if(w.k==='ice'){w.n-=dt;if(w.n<=0){w.n=.35;for(const m of G.mons)if(can(m)&&w.near(m)<1+m.r)m.slow=Math.max(m.slow,1)}}if(w.t<=0)walls.splice(i,1)}
 if(!on()){Q.clear();cam=null;return}
 P.qi=Math.min(1,P.qi+dt/12);if(S.pf>pf0)P.qi=Math.min(1,P.qi+.4*(S.pf-pf0));pf0=S.pf;
 if(qu){qu.t-=dt;const a=qu;if(a.t<=0)qu=null;else if(P.st===''&&P.acd<=0&&!(P.at&&P.at.t<P.at.T*.55)){qu=null;hit(a.f,a.s)}}
 if(lun){const q=lun,s=q.l/q.T*dt,[x,z]=MW.step(P.x,P.z,q.dx*s,q.dz*s,.36);P.x=x;P.z=z;q.t+=dt;if(q.t>=q.T||P.st!=='')lun=null}
 const t=now();for(const q of Q.values()){if(q.r!=='x')P.man=Math.max(P.man,.6);if(q.r!=='G')continue;if(q.st)continue;
  if(!q.no&&q.len<10&&t-q.t>190){still(q);continue}
  if(q.len>LONG*.6&&P.qi>=1&&!q.hold){/* 正在畫長招：時間變慢，慢慢畫沒關係 */G.ts=.3;G.slo=.14}
  if(q.len>=FLICK&&q.len<LONG&&t-q.lt>200){q.hold=1;const a=q.s[0];hit(dirW(q.x-a[0]||.01,q.y-a[1]),null,1)}}}
/* ---------- 畫 ---------- */
const line=(c,s,col,w)=>{if(s.length<2)return;c.lineCap=c.lineJoin='round';c.beginPath();s.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=col;c.globalAlpha=.35;c.lineWidth=w*2.6;c.stroke();c.globalAlpha=1;c.lineWidth=w;c.stroke();c.strokeStyle='#ffffff';c.lineWidth=w*.4;c.stroke();c.lineCap=c.lineJoin='butt';c.lineJoin='miter'};
/* U：26w7 借過來的畫圖工具 */
function hud(c,U){const {box,TT,btn,SI,gauge}=U,w=W(),t=G.t;
 /* 走路的框（電腦用鍵盤走，換成按鍵提示） */if(G.pc){TT(c,'WASD 走　空白鍵閃'+(P.dcd>0?' '+P.dcd.toFixed(1):''),S.swr?388:12,w-16,12,'#d8f2ff',S.swr?'right':'left','#1a2438');gauge(c,G,(S.swr?330:24)-(S.rb?-118:84),w-60)}else{const x=S.swr?400-BW-8:8,y=w-BH-8;c.globalAlpha=G.joy()?.25:.55;box(c,x,y,BW,BH,26,'#14203a50','#ffffff70');c.globalAlpha=1;const mx=x+BW/2;if(!(G.joy()&&G.joy().on)){c.beginPath();c.arc(mx,y+BH*.44,30,0,TAU);c.fillStyle='#ffffff20';c.fill();c.lineWidth=2;c.strokeStyle='#ffffff60';c.stroke();TT(c,'走',mx,y+BH*.44+1,20,'#ffffff','center','#1a2438')}TT(c,P.dcd>0?'閃 '+P.dcd.toFixed(1):'甩一下＝閃',mx,y+BH-18,14,P.dcd>0?'#a9b6d0':'#d8f2ff','center','#1a2438');gauge(c,G,(S.swr?x+BW-52:24)-(S.rb?-118:84),y+58)}
 /* 招式：往外甩 */for(const q of slots()){const k=MD.SK[q.i],r=27,cd=P.sk[q.i],mx=G.cool(q.i),h=[...Q.values()].find(o=>o.r==='S'&&o.i===q.i);c.globalAlpha=.94;c.beginPath();c.arc(q.x,q.y,r+(h?4:0),0,TAU);c.fillStyle='#14203af0';c.fill();c.save();c.translate(q.x,q.y);c.scale(.92,.92);c.strokeStyle=cd>0?'#7c88a4':k.c;c.lineWidth=3;c.lineJoin='round';c.lineCap='round';SI[q.i](c);c.restore();if(cd>0){c.beginPath();c.moveTo(q.x,q.y);c.arc(q.x,q.y,r,-1.57,-1.57+TAU*cd/mx);c.closePath();c.fillStyle='#0a1120a8';c.fill();TT(c,Math.ceil(cd),q.x,q.y+1,18,'#ffffff','center','#0a1120')}c.lineWidth=2;c.strokeStyle=cd>0?'#ffffff28':k.c;c.beginPath();c.arc(q.x,q.y,r+(h?4:0),0,TAU);c.stroke();c.globalAlpha=1;if(G.pc){const n=MJ.eq().indexOf(q.i)+1;box(c,q.x-r-4,q.y-r-4,18,18,6,'#f2f6ff',null);TT(c,n,q.x-r+5,q.y-r+6,12,'#14203a','center')}if(S.sk[q.i]){box(c,q.x-15,q.y+r-9,30,15,7.5,'#1f7a58',null);TT(c,'自動',q.x,q.y+r-1,10,'#ffffff','center')}
  if(h){const a=h.s[0];if(hyp(h.x-a[0],h.y-a[1])>22){line(c,[[q.x,q.y],[h.x,h.y]],k.c,7);TT(c,k.n,h.x,h.y-34,16,'#ffffff','center','#1a2438')}}}
 /* 藥水、自動 */{const a=X(298),b=w-112,n=S.pot;c.beginPath();c.arc(a,b,21,0,TAU);c.fillStyle='#14203af0';c.fill();c.lineWidth=2;c.strokeStyle=n&&!(P.pcd>0)?'#8cf0a0':'#ffffff28';c.stroke();TT(c,'藥',a,b+1,17,n?'#d8ffe4':'#6a7690','center');TT(c,n,a+15,b+15,13,'#ffffff','center','#0a1120');btn(a,b,21,G.drink);const x=X(217)-42;box(c,x,w-52,84,40,20,S.auto?'#1d5f4cf0':'#14203af0',S.auto?'#7fe0b0':'#ffffff24');TT(c,S.auto?(G.isAuto?'自動中':'手動中'):'全手動',x+42,w-31,16,'#f2f6ff','center');btn(x,w-52,0,()=>{S.auto=S.auto?0:1;P.man=0;say(S.auto?'放手時會自己冒險':'全部自己操作','#f2f6ff')},{w:84,h:40})}
 /* 腳下的圈＝長招的氣 */const p=v.scr([P.x,P.y+.05,P.z],w);if(p&&(G.fight||hand())){const r=cl(420/p[2],24,60),f=P.qi>=1;c.lineWidth=4.5;c.strokeStyle='#0c142680';c.beginPath();c.ellipse(p[0],p[1],r,r*.42,0,0,TAU);c.stroke();c.lineWidth=3;c.strokeStyle=f?'#ffe08a':'#ffffffd0';c.beginPath();c.ellipse(p[0],p[1],r,r*.42,0,-1.57,-1.57+TAU*P.qi);c.stroke();if(P.hold&&P.chg>0&&!MJ4.mine()){const g=G.jstage();c.lineWidth=6;c.strokeStyle=['#ffe8d0','#ffd8b0','#ffb070','#fff0a0','#ffffff'][g];c.beginPath();c.ellipse(p[0],p[1],r+9,(r+9)*.42,0,-1.57,-1.57+TAU*Math.min(1,P.chg/(MJ.nova()>1?2.05:1.35)));c.stroke();if(g)TT(c,g+' 段',p[0],p[1]+30,16,'#ffe0b0','center','#1a2438')}
  if(f&&S.tip.sw&&G.fight&&!Q.size&&!P.die)TT(c,mage()?'氣滿：畫圈圍住牠們，或畫一道長線':'氣滿：一筆劃過好幾隻',200,w*.70,15,'#ffe08a','center','#1a2438')}
 /* 還沒揮過：手指示範 */if(!S.tip.sw&&!P.die&&!G.big&&G.mons.some(m=>can(m)&&dist(m,P)<11)){const u=tch%1.6/1.0;const PC=G.pc&&['點滑鼠左鍵，往游標那邊打','按住連打；左鍵拖一筆是長招'];TT(c,PC?PC[0]:TIP()[0],200,w*.66,18,'#ffffff','center','#1a2438');TT(c,PC?PC[1]:TIP()[1],200,w*.66+24,14,'#d8f2ff','center','#1a2438');if(u<1){const a=[X(290),w*.60],b=[X(225),w*.48],q=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];line(c,[a,q],'#bff0ff',5);c.beginPath();c.arc(q[0],q[1],11,0,TAU);c.fillStyle='#ffffffe0';c.fill()}}
 for(const q of Q.values())if(q.r==='G'&&!q.st){const f=q.len>LONG&&P.qi>=1;line(c,q.hold?[q.s[0],[q.x,q.y]]:q.s,f?'#ffe08a':mage()?'#c8b0ff':'#bff0ff',f?8:5);if(q.hold)TT(c,'連續揮',q.x,q.y-40,16,'#ffffff','center','#1a2438');else if(f){over(q.s,8).slice(0,7).forEach((m,i)=>{const p=scr(m);if(p){c.lineWidth=3;c.strokeStyle='#ffe08a';c.beginPath();c.arc(p[0],p[1],p[2]+8,0,TAU);c.stroke();if(!mage())TT(c,i+1,p[0],p[1]-p[2]-16,20,'#ffe08a','center','#2a1c08')}})}}
}
return{aim,cast:castAt,onIcon,on,hand,tick,sweep,hud,X,down,move:moveF,up:upF,Q,hit,long,_:{scr,ground,pick,dirW}}}};
