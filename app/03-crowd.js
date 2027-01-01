/* ========== 動作小遊戲共用引擎 ========== */
const OVON=()=>document.getElementById('ov').classList.contains('on');
let PAUSED=false;
function setPause(v){PAUSED=!!v;const z=document.getElementById('pz');if(z)z.classList.toggle('on',PAUSED);if(PAUSED)beep(440,.06)}
/* 遊戲畫布實際可用的邏輯高度（≥640，長螢幕會更高） */
/* v42 自動畫質：連續掉幀就把繪圖解析度往下調（最低 1 像素對 1 點），讓舊一點的 iPhone 也順 */
const QG={q:1,ema:16.7,n:0,cd:0,last:0,tick(ts,refit){const d=ts-this.last;this.last=ts;if(d>200||d<=0){this.n=0;return}/* 偶爾頓一下不算慢，連續慢才降畫質 */this.ema+=(Math.min(d,60)-this.ema)*.08;if(this.cd>0){this.cd--;return}if(++this.n>24&&this.ema>25&&this.q>.55){this.q=Math.max(.55,this.q*(this.ema>45?.55:.8));this.cd=40;this.n=0;this.ema=16.7;refit()}},
  dpr(hd){/* hd：畫面簡單的遊戲用手機原生解析度 */const b=Math.min(hd?3:2,window.devicePixelRatio||1);return Math.max(Math.min(b,1),b*this.q)}};
function arenaH(el){const r=el.getBoundingClientRect();if(!r.width||!r.height)return 640;const sc=Math.min(r.width/400,r.height/640);let e=Math.max(0,Math.min(288,r.height/sc-641));return 640+(e<8?0:e)}
/* 光束從畫面真正的上緣開始（畫布比 640 高時上面多一截） */let AMY=0;
function arena(el,h){
  el.innerHTML='<canvas class="cv"></canvas>';PARTS=[];
  const cv=el.firstChild,ctx=cv.getContext('2d'),W=400,H=640;let sc=1,raf=0,last=0,alive=true;if(h.hd){QG.q=1;QG.n=0;QG.ema=16.7}
  /* v31：畫面比 400x640 高時，多出來的高度補在上方（背景延伸），不再留下一條空白 */
  let ext=0;const fit=()=>{const r=el.getBoundingClientRect(),d=QG.dpr(h.hd);
    /* h.wide：橫式大螢幕，畫布填滿整個畫面，寬固定當 400，高依比例（實際像素最多 1920 寬，電視才跑得動） */
    if(h.wide&&r.width){const k=Math.min(d,1920*Math.min(1,QG.q)/r.width);sc=r.width/W;ext=r.height/sc-H;cv.style.width=r.width+'px';cv.style.height=r.height+'px';cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k);ctx.setTransform(sc*k,0,0,sc*k,0,0);return}
    sc=Math.max(0.1,Math.min(r.width/W,r.height/H));ext=arenaH(el)-H;cv.style.width=W*sc+'px';cv.style.height=(H+ext)*sc+'px';cv.width=Math.round(W*sc*d);cv.height=Math.round((H+ext)*sc*d);ctx.setTransform(sc*d,0,0,sc*d,0,h.tall?0:ext*sc*d)};
  const show=()=>{const y0=h.tall?0:-ext;ctx.clearRect(0,y0,W,H+ext);if(ext){ctx.fillStyle='#0b1324';ctx.fillRect(0,y0,W,H+ext)}BGY=y0;BGH=H+ext;h.draw(ctx);BGY=0;BGH=640};
  /* 大小變了畫布會被清空，馬上補畫一次，才不會閃一下黑 */fit();const ro=new ResizeObserver(()=>{fit();if(last&&alive)show()});ro.observe(el);
  const P=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/sc,(e.clientY-r.top)/sc-(h.tall?0:ext)]};
  const A={W,get H(){return h.tall?H+ext:H},ptr:{down:false,x:0,y:0,sx:0,sy:0},t:0,done:false,
    stop(){alive=false;cancelAnimationFrame(raf);ro.disconnect()}};
  /* h.multi：第一隻手指負責移動，其他手指（或按在 h.btn 範圍內）只觸發 h.tap，不會動到移動。
     isPrimary 代表螢幕上沒有別的手指，一定當成移動，避免漏掉放開事件時卡住 */
  const alien=e=>h.multi&&A.ptr.down&&e.pointerId!==A.ptr.id;
  cv.addEventListener('pointerdown',e=>{const [x,y]=P(e);if(h.multi&&(alien(e)&&!e.isPrimary||h.btn&&h.btn(x,y))){h.tap&&h.tap(x,y);e.preventDefault();return}Object.assign(A.ptr,{down:true,id:e.pointerId,x,y,sx:x,sy:y,t0:A.t});try{cv.setPointerCapture(e.pointerId)}catch(_){}h.down&&h.down(x,y);e.preventDefault()});
  cv.addEventListener('pointermove',e=>{if(h.multi&&e.pointerId!==A.ptr.id)return;const [x,y]=P(e);const px=A.ptr.x,py=A.ptr.y;A.ptr.x=x;A.ptr.y=y;A.ptr.down&&h.move&&h.move(x,y,x-px,y-py)});
  const u=e=>{if(!A.ptr.down||alien(e))return;A.ptr.down=false;const [x,y]=P(e);h.up&&h.up(x,y,x-A.ptr.sx,y-A.ptr.sy,e.type==='pointercancel')};
  cv.addEventListener('pointerup',u);cv.addEventListener('pointercancel',u);
  const tick=ts=>{if(!alive)return;if(!A.done&&!PAUSED)QG.tick(ts,fit);const dt=Math.min(0.04,(ts-(last||ts))/1000);last=ts;if(!A.done&&!PAUSED){A.t+=dt;h.update(dt)}else if((A.idle=(A.idle||0)+dt)>1.2&&OVON()){raf=requestAnimationFrame(tick);return}show();AMY=h.tall?0:-ext;PX.step(ctx,dt);AMY=0;raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  A.end=(ui,ok,stars,text,title)=>{if(A.done)return;A.done=true;if(ok){[660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09));ui.win(stars,text)}else ui.lose(title||'失敗了',text)};
  A.step=dt=>{if(!A.done){A.t+=dt;h.update(dt)}};
  return A;
}
/* 動作類共用背景：整片底色換成有光暈、格線與漂浮光點的深海背景 */
const BGC=new Map();let vigC=null;
function VIG(){if(vigC)return vigC;vigC=document.createElement('canvas');vigC.width=200;vigC.height=320;const c=vigC.getContext('2d'),g=c.createRadialGradient(100,150,60,100,160,230);g.addColorStop(0,'#0000');g.addColorStop(1,'#0008');c.fillStyle=g;c.fillRect(0,0,200,320);return vigC}
function richBG(c,f){
  const key=f+'|'+ACC;let b=BGC.get(key);
  if(!b){b=document.createElement('canvas');b.width=400;b.height=640;const x=b.getContext('2d');
    const lg=x.createLinearGradient(0,0,0,640);lg.addColorStop(0,f);lg.addColorStop(1,'#060c18');x.fillStyle=f;x.fillRect(0,0,400,640);x.globalAlpha=.55;x.fillStyle=lg;x.fillRect(0,0,400,640);x.globalAlpha=1;
    const rg=x.createRadialGradient(200,-40,10,200,-40,420);rg.addColorStop(0,ACC+'40');rg.addColorStop(1,ACC+'00');x.fillStyle=rg;x.fillRect(0,0,400,640);
    x.strokeStyle='#ffffff0c';x.lineWidth=1;x.beginPath();for(let i=0;i<=400;i+=40){x.moveTo(i+.5,0);x.lineTo(i+.5,640)}for(let i=0;i<=640;i+=40){x.moveTo(0,i+.5);x.lineTo(400,i+.5)}x.stroke();x.drawImage(VIG(),0,0,400,640);
    BGC.set(key,b)}
  c.drawImage(b,0,0);
  const t=performance.now()/1000;c.save();
  for(let i=0;i<14;i++){const px=(i*73.3+Math.sin(t*.3+i)*18)%400,py=640-((t*(10+i%5*4)+i*97)%700);c.globalAlpha=.10+.08*Math.sin(t+i);c.beginPath();c.arc(px,py,1.5+i%3,0,7);c.fillStyle='#bfe3ff';c.fill()}
  c.restore();
}
let ACC='#ffd166',BGY=0,BGH=640;
const D={
  rr(c,x,y,w,h,r,f){if(x===0&&y===0&&w>=400&&h>=640&&!r&&typeof f==='string'&&f[0]==='#'&&f.length===7){const ex=BGH>641,h0=BGH,y0=BGY;if(ex){c.save();c.translate(0,BGY);c.scale(1,BGH/640);BGH=640;BGY=0}SCN[CURID]?scene(c,CURID):richBG(c,f);if(ex){c.restore();BGH=h0;BGY=y0}return}c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);if(isHex(f)&&h>=10&&w>=10){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(f,.14));g.addColorStop(1,shade(f,-.16));c.fillStyle=g}else c.fillStyle=f;c.fill();
    if(w>=10&&h>=14&&w*h<60000&&typeof f==='string'&&f[0]==='#'&&f.length===7){c.save();c.clip();c.fillStyle='#ffffff1f';c.fillRect(x,y,w,Math.min(h*.42,14));c.fillStyle='#0000002a';c.fillRect(x,y+h-Math.min(4,h*.15),w,4);c.restore()}},
  ci(c,x,y,r,f){
    /* v41 效能：常見的實色圓球（半徑 5～30）改用快取小圖貼上，不再每幀建漸層 */
    if(r>=5&&r<=30&&isHex(f)&&c.globalAlpha>0.6){const R=Math.round(r*2)/2,w=2*R+4,b=spr('ci|'+f+'|'+R,w,w,(x2)=>{const cx=w/2,cy=w/2,g=x2.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,shade(f,.42));g.addColorStop(.6,f);g.addColorStop(1,shade(f,-.32));x2.beginPath();x2.arc(cx,cy,R,0,7);x2.fillStyle=g;x2.fill();x2.save();x2.globalAlpha=.35;x2.beginPath();x2.arc(cx-R*.3,cy-R*.35,R*.42,0,7);x2.fillStyle='#fff';x2.fill();x2.restore();x2.beginPath();x2.arc(cx,cy,R-1,0.15*Math.PI,0.85*Math.PI);x2.lineWidth=Math.max(1.5,R*.18);x2.strokeStyle='#00000033';x2.stroke()});c.drawImage(b,x-w/2,y-w/2,w,w);return}
    c.beginPath();c.arc(x,y,Math.max(0,r),0,7);if(isHex(f)&&r>=4){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,shade(f,.42));g.addColorStop(.6,f);g.addColorStop(1,shade(f,-.32));c.fillStyle=g}else c.fillStyle=f;c.fill();
    if(r>=5&&r<=30&&typeof f==='string'&&c.globalAlpha>0.6){c.save();c.globalAlpha*=.35;c.beginPath();c.arc(x-r*.3,y-r*.35,r*.42,0,7);c.fillStyle='#fff';c.fill();c.restore();c.beginPath();c.arc(x,y,r-1,0.15*Math.PI,0.85*Math.PI);c.lineWidth=Math.max(1.5,r*.18);c.strokeStyle='#00000033';c.stroke()}},
  tx(c,s,x,y,z,f,al){c.font=`700 ${z}px -apple-system,"PingFang TC",system-ui,sans-serif`;c.fillStyle=f;c.textAlign=al||'center';c.textBaseline='middle';c.fillText(s,x,y)},
  bar(c,x,y,w,h,p,f){D.rr(c,x,y,w,h,h/2,'#00000055');D.rr(c,x,y,Math.max(h,w*Math.max(0,Math.min(1,p))),h,h/2,f)},
  ln(c,x1,y1,x2,y2,w,f){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=f;c.lineCap='round';c.stroke()},
  btn(c,x,y,w,h,label,f,tc){D.rr(c,x,y,w,h,12,f);D.tx(c,label,x+w/2,y+h/2,16,tc||'#2a0f14')}
};
const inR=(x,y,r)=>x>=r[0]&&y>=r[1]&&x<=r[0]+r[2]&&y<=r[1]+r[3];
const hyp=Math.hypot,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lvStars=(v,a,b)=>v>=(a+b)/2?3:2;
/* ========== 美術素材庫（動作類共用：場景、角色、怪物、圖示、粒子） ========== */
let CURID='';
const SPC=new Map();
function spr(key,w,h,fn){let b=SPC.get(key);if(!b){b=document.createElement('canvas');b.width=Math.ceil(w*2);b.height=Math.ceil(h*2);const x=b.getContext('2d');x.scale(2,2);fn(x,w,h);SPC.set(key,b)}return b}
const isHex=f=>typeof f==='string'&&f[0]==='#'&&f.length===7;
function shade(f,k){if(!isHex(f))return f;const v=parseInt(f.slice(1),16);let r=v>>16,g=v>>8&255,b=v&255;const t=k<0?0:255,p=Math.min(1,Math.abs(k));r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return'#'+(16777216+(r<<16)+(g<<8)+b).toString(16).slice(1)}
const srnd=s=>{let a=s;return()=>{a=(a*16807)%2147483647;return a/2147483647}};
/* 粒子：爆點、飄字、光圈 */
let PARTS=[];
const PX={
  /* 爆點：燒亮的火星＋一朵放射光；火紅色又夠大就是真的爆炸（翻滾的火球和煙） */
  burst(x,y,col,k=10,sp=140,sz=3){if(PARTS.length>260)return;const q=window.QG&&QG.q<.75?.6:1,n=Math.ceil(k*q);
    for(let i=0;i<n;i++){const a=Math.random()*6.283,f=i%3===0,v=sp*(f?.9+Math.random()*1.1:.3+Math.random()*.75),l=f?.2+Math.random()*.2:.4+Math.random()*.4;PARTS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(f?0:sp*.25),l,ml:f?.4:.8,c:f?'#fff2cc':col,s:sz*(f?.45:.5+Math.random()*.7),g:f?60:300,dr:f?3.2:1.4})}
    if(k>3){const[h,t]=PX.hue(col),bm=k>=14&&t>.5&&(h<37||h>350),l=bm?.55:.26;PARTS.push({x,y,vx:0,vy:0,g:0,l,ml:l,c:col,bm,pl:bm?'fire':PX.pal(h,t),fl:bm?sp*.34+sz*6:sp*.2+sz*5,ro:Math.random()*6.283})}},
  hue(c){if(!isHex(c))return[0,0];const v=parseInt(c.slice(1),16),r=v>>16,g=v>>8&255,b=v&255,M=Math.max(r,g,b),d=M-Math.min(r,g,b);return[d?((M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0,M?d/M:0]},
  pal:(h,t)=>t<.22?'steel':h<14||h>345?'blood':h<37?'fire':h<66?'gold':h<165?'leaf':h<195?'water':h<212?'ice':h<245?'elec':h<290?'void':'pink',
  txt(x,y,s,col,z){PARTS.push({x,y,vx:0,vy:-55,l:.8,ml:.8,c:col,t:s,z:z||18,g:0})},
  ring(x,y,col,R){PARTS.push({x,y,vx:0,vy:0,l:.4,ml:.4,c:col,ring:R||30,g:0})},
  step(c,dt){if(!PARTS.length)return;c.save();const V=BAKE.ok()&&SVFX;if(V)BAKE.work(3);
    for(const p of PARTS){p.l-=dt;p.vy+=p.g*dt;if(p.dr){const q=Math.exp(-p.dr*dt);p.vx*=q;p.vy*=q}p.x+=p.vx*dt;p.y+=p.vy*dt;const k=Math.max(0,p.l/p.ml);c.globalAlpha=Math.min(1,k*1.5);
      if(p.t){c.font=`900 ${p.z}px -apple-system,"PingFang TC",system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#0a1222';c.strokeText(p.t,p.x,p.y);c.fillStyle=p.c;c.fillText(p.t,p.x,p.y)}
      else if(p.ring)BAKE.wave(c,p.x,p.y,p.ring*(1.4-k*.6),p.c,k);
      else if(p.fl){const s=V&&V.get(p.bm?'boom':'hit',p.pl),R=p.fl;c.globalAlpha=1;
        if(s)SOLID[p.bm?'over':'add'](c,()=>V.one(c,s,Math.min(.99,1-k),p.x,p.y,R*(p.bm?3.4:2.6),R*(p.bm?3.4:2.6),p.ro));
        else{BAKE.glow(c,p.x,p.y,R*1.3,p.c,k);BAKE.flare(c,p.x,p.y,R*1.2,p.c,k,p.ro)}}
      else BAKE.spark(c,p,p.s*(.45+k*.55),p.c)}
    c.restore();PARTS=PARTS.filter(p=>p.l>0)}
};
/* 基本筆刷 */
const SP={
  shadow(c,x,y,rx,ry,a){c.save();c.globalAlpha*=a||.35;c.fillStyle='#000';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.restore()},
  glow(c,x,y,r,col,a){c.save();const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.globalAlpha*=a||.6;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()},
  poly(c,pts,f,s,lw){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=lw||2;c.strokeStyle=s;c.stroke()}},
  heart(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s/10,s/10);c.beginPath();c.moveTo(0,4);c.bezierCurveTo(-10,-3,-6,-11,0,-6);c.bezierCurveTo(6,-11,10,-3,0,4);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=1.6;c.strokeStyle='#0a1222';c.stroke();c.fillStyle='#ffffff88';c.beginPath();c.ellipse(-3.2,-5.2,1.6,1.1,-.6,0,7);c.fill();c.restore()},
  star(c,x,y,R,col,rot){c.beginPath();for(let i=0;i<10;i++){const a=(rot||0)-Math.PI/2+i*Math.PI/5,r=i%2?R*.45:R;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fillStyle=col;c.fill()},
  coin(c,x,y,r){D.ci(c,x,y,r,'#ffc93c');c.beginPath();c.arc(x,y,r*.62,0,7);c.lineWidth=Math.max(1,r*.18);c.strokeStyle='#c98a0a';c.stroke()},
  gem(c,x,y,r,col){const k=[[x,y-r],[x+r*.8,y-r*.25],[x+r*.5,y+r*.85],[x-r*.5,y+r*.85],[x-r*.8,y-r*.25]];SP.poly(c,k,col,shade(col,-.45),Math.max(1,r*.15));SP.poly(c,[[x,y-r],[x+r*.8,y-r*.25],[x,y]],shade(col,.35));SP.poly(c,[[x,y-r],[x-r*.8,y-r*.25],[x,y]],shade(col,.6));SP.poly(c,[[x,y],[x+r*.5,y+r*.85],[x-r*.5,y+r*.85]],shade(col,-.2))},
  /* 圓滾滾小角色：kind=hero/slime/goblin/blob；look=-1..1 看的方向；t 動畫時間 */
  blob(c,x,y,r,col,o){o=o||{};const R=Math.max(3,Math.round(r)),k=o.kind||'blob',key=`b|${col}|${R}|${k}|${o.up?1:0}`,pad=R*.7;
    const im=spr(key,R*2+pad*2,R*2+pad*2,(x2,w,h)=>{const cx=w/2,cy=h/2+R*.12;
      if(k==='slime'){x2.beginPath();x2.moveTo(cx-R,cy+R*.75);x2.bezierCurveTo(cx-R*1.05,cy-R*.6,cx-R*.5,cy-R*1.1,cx,cy-R*1.08);x2.bezierCurveTo(cx+R*.5,cy-R*1.1,cx+R*1.05,cy-R*.6,cx+R,cy+R*.75);x2.quadraticCurveTo(cx,cy+R*1.05,cx-R,cy+R*.75);}
      else{x2.beginPath();x2.ellipse(cx,cy,R,R*.95,0,0,7)}
      const g=x2.createRadialGradient(cx-R*.35,cy-R*.45,R*.1,cx,cy,R*1.2);g.addColorStop(0,shade(col,.5));g.addColorStop(.5,col);g.addColorStop(1,shade(col,-.45));x2.fillStyle=g;x2.fill();x2.lineWidth=Math.max(1,R*.13);x2.strokeStyle=shade(col,-.6);x2.stroke();
      /* v21 角色質感：肚子亮面、邊緣反光、腮紅（都畫進快取圖，不增加每幀成本） */
      if(R>=5){x2.save();x2.clip();x2.fillStyle=shade(col,.35);x2.globalAlpha=.45;x2.beginPath();x2.ellipse(cx,cy+R*.55,R*.62,R*.42,0,0,7);x2.fill();x2.restore();
        x2.save();x2.strokeStyle='#ffffff';x2.globalAlpha=.4;x2.lineWidth=Math.max(1,R*.08);x2.beginPath();x2.arc(cx,cy,R*.86,Math.PI*1.05,Math.PI*1.45);x2.stroke();x2.restore();
        if(k!=='goblin'){x2.fillStyle='#ff7aa8';x2.globalAlpha=.45;[-1,1].forEach(q=>{x2.beginPath();x2.ellipse(cx+q*R*.55,cy+R*.12,R*.15,R*.09,0,0,7);x2.fill()});x2.globalAlpha=1}}
      if(k==='slime'&&R>=6){x2.fillStyle=shade(col,-.2);[-.6,.1,.55].forEach((q,i)=>{x2.beginPath();x2.ellipse(cx+q*R,cy+R*(.82+i%2*.08),R*.13,R*.2,0,0,7);x2.fill()})}
      if(k==='goblin'&&R>=6){x2.fillStyle='#fffbe8';[-1,1].forEach(q=>{x2.beginPath();x2.moveTo(cx+q*R*.18,cy+R*.38);x2.lineTo(cx+q*R*.28,cy+R*.62);x2.lineTo(cx+q*R*.06,cy+R*.4);x2.fill()})}
      if(k==='goblin'){[-1,1].forEach(s=>SP.poly(x2,[[cx+s*R*.7,cy-R*.4],[cx+s*R*1.45,cy-R*.85],[cx+s*R*.85,cy-R*.05]],col,shade(col,-.6),Math.max(1,R*.1)))}
      if(k==='hero'){x2.beginPath();x2.arc(cx,cy-R*.15,R*1.0,Math.PI*1.08,Math.PI*1.92);x2.lineTo(cx+R*.75,cy-R*.35);x2.lineTo(cx-R*.75,cy-R*.35);x2.closePath();
        const hg=x2.createLinearGradient(0,cy-R*1.15,0,cy-R*.35);hg.addColorStop(0,'#fff3c0');hg.addColorStop(.45,'#e0a83a');hg.addColorStop(1,'#8a5a14');x2.fillStyle=hg;x2.fill();x2.lineWidth=Math.max(1,R*.08);x2.strokeStyle='#5a3408';x2.stroke();
        x2.fillStyle=shade(col,-.2);x2.fillRect(cx-R*.75,cy-R*.42,R*1.5,R*.1);
        if(R>=6){x2.fillStyle='#ff4d6d';x2.beginPath();x2.moveTo(cx,cy-R*1.12);x2.quadraticCurveTo(cx+R*.55,cy-R*1.55,cx+R*.75,cy-R*1.0);x2.quadraticCurveTo(cx+R*.3,cy-R*1.2,cx,cy-R*1.0);x2.fill()}
        x2.fillStyle='#ffd166';x2.beginPath();x2.arc(cx,cy-R*1.08,R*.15,0,7);x2.fill()}
      if(R>=3){const ey=o.up?cy-R*.35:cy-R*.12,es=R*.27;[-1,1].forEach(s=>{x2.fillStyle='#fff';x2.beginPath();x2.ellipse(cx+s*R*.36,ey,es,es*1.15,0,0,7);x2.fill();x2.fillStyle='#0a1222';x2.beginPath();x2.arc(cx+s*R*.36,ey+(o.up?-es*.25:es*.2),es*.55,0,7);x2.fill()});
        if(k==='slime'||k==='goblin'){x2.strokeStyle='#0a1222';x2.lineWidth=Math.max(1,R*.12);[-1,1].forEach(s=>{x2.beginPath();x2.moveTo(cx+s*R*.6,ey-es*1.5);x2.lineTo(cx+s*R*.15,ey-es*.9);x2.stroke()})}
        if(R>=7&&!o.up){x2.strokeStyle='#0a1222';x2.lineWidth=Math.max(1,R*.1);x2.beginPath();if(k==='slime'||k==='goblin'){x2.moveTo(cx-R*.25,cy+R*.42);x2.lineTo(cx+R*.25,cy+R*.42)}else x2.arc(cx,cy+R*.25,R*.22,.2,Math.PI-.2);x2.stroke()}}
      x2.fillStyle='#ffffff55';x2.beginPath();x2.ellipse(cx-R*.42,cy-R*.55,R*.22,R*.13,-.6,0,7);x2.fill()});
    const sw=im.width/2,sh=im.height/2;if(!o.noShadow)SP.shadow(c,x,y+R*.95,R*.85,R*.28,.3);const q=Math.sin(performance.now()/1000*7+x*.37+y*.13)*.07,qw=sw*(1-q*.6),qh=sh*(1+q);c.drawImage(im,x-qw/2,y+sh/2-qh,qw,qh)},
  /* 大型怪物：用於王者之路、背包戰鬥 */
  monster(c,x,y,R,col,t,o){o=o||{};const br=1+Math.sin(t*3)*.025,hit=o.flash;c.save();c.translate(x,y);
    SP.shadow(c,0,R*1.02,R*.95,R*.18,.45);
    c.scale(1/br,br);
    const dk=shade(col,-.45),lt=shade(col,.4);
    // 手臂
    [-1,1].forEach(s=>{c.save();c.translate(s*R*.92,R*.15);c.rotate(s*(.5+Math.sin(t*3+s)*.12+(o.raise&&o.raise*s>0?-1.2:0)));D.rr(c,-R*.17,-R*.08,R*.34,R*.62,R*.17,col);c.fillStyle='#f4ead8';for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*R*.1-R*.05,R*.52);c.lineTo(i*R*.1,R*.68);c.lineTo(i*R*.1+R*.05,R*.52);c.fill()}c.restore()});
    // 角
    [-1,1].forEach(s=>{c.beginPath();c.moveTo(s*R*.42,-R*.72);c.quadraticCurveTo(s*R*.95,-R*1.05,s*R*.82,-R*1.45);c.quadraticCurveTo(s*R*.6,-R*1.0,s*R*.18,-R*.88);c.closePath();const hg=c.createLinearGradient(0,-R*1.4,0,-R*.7);hg.addColorStop(0,'#fff6e0');hg.addColorStop(1,'#b8a07a');c.fillStyle=hg;c.fill();c.lineWidth=R*.04;c.strokeStyle='#5a4630';c.stroke()});
    // 身體
    c.beginPath();c.moveTo(-R,R*.2);c.bezierCurveTo(-R*1.05,-R*.75,-R*.55,-R*1.02,0,-R*1.02);c.bezierCurveTo(R*.55,-R*1.02,R*1.05,-R*.75,R,R*.2);c.bezierCurveTo(R*.95,R*.85,R*.5,R*1.0,0,R*1.0);c.bezierCurveTo(-R*.5,R*1.0,-R*.95,R*.85,-R,R*.2);
    const g=c.createRadialGradient(-R*.35,-R*.5,R*.1,0,0,R*1.25);g.addColorStop(0,hit?'#ffffff':lt);g.addColorStop(.55,hit?'#ffe1e1':col);g.addColorStop(1,dk);c.fillStyle=g;c.fill();c.lineWidth=R*.05;c.strokeStyle=shade(col,-.65);c.stroke();
    // 肚子與斑點
    c.save();c.clip();c.fillStyle=shade(col,.25)+'aa';c.beginPath();c.ellipse(0,R*.55,R*.6,R*.45,0,0,7);c.fill();
    c.fillStyle=dk+'88';[[-.6,-.45,.12],[.55,-.55,.09],[.7,-.1,.07],[-.75,.05,.08]].forEach(([a,b,s])=>{c.beginPath();c.arc(a*R,b*R,s*R,0,7);c.fill()});c.restore();
    // 眼睛
    const look=o.look||0,angry=o.mood==='angry',tired=o.mood==='tired';
    [-1,1].forEach(s=>{const ex=s*R*.33,ey=-R*.3;c.fillStyle='#fff7e0';c.beginPath();c.ellipse(ex,ey,R*.19,tired?R*.1:R*.2,0,0,7);c.fill();c.lineWidth=R*.03;c.strokeStyle='#0a1222';c.stroke();
      c.fillStyle=angry?'#ff3b3b':'#ffb703';c.beginPath();c.arc(ex+look*R*.06,ey+R*.02,R*.11*(tired?.6:1),0,7);c.fill();c.fillStyle='#0a1222';c.beginPath();c.ellipse(ex+look*R*.06,ey+R*.02,R*.035,R*.09*(tired?.6:1),0,0,7);c.fill();
      c.fillStyle='#fff';c.beginPath();c.arc(ex+look*R*.06-R*.04,ey-R*.05,R*.03,0,7);c.fill();
      c.lineWidth=R*.07;c.strokeStyle=shade(col,-.7);c.lineCap='round';c.beginPath();c.moveTo(ex-s*R*.18,ey-R*(angry?.34:.3));c.lineTo(ex+s*R*.16,ey-R*(angry?.2:.32));c.stroke()});
    // 嘴巴
    const mo=angry?R*.22:tired?R*.12:R*.07;c.fillStyle='#2a0a14';c.beginPath();c.moveTo(-R*.42,R*.12);c.quadraticCurveTo(0,R*.12+mo*2.2,R*.42,R*.12);c.quadraticCurveTo(0,R*.12+mo*.6,-R*.42,R*.12);c.fill();
    c.fillStyle='#fffbea';[-.28,.28].forEach(a=>{c.beginPath();c.moveTo(a*R-R*.07,R*.13);c.lineTo(a*R,R*.13+R*.16);c.lineTo(a*R+R*.07,R*.13);c.fill()});
    if(tired){c.globalAlpha=.6;D.tx(c,'z',R*.75,-R*.95+Math.sin(t*2)*4,R*.2,'#dfeaf7');c.globalAlpha=1}
    c.restore()},
  /* 武器與道具圖示 */
  icon(c,k,x,y,s){c.save();c.translate(x,y);c.scale(s/24,s/24);c.lineCap='round';c.lineJoin='round';const O='#0a1222';c.lineWidth=2;c.strokeStyle=O;
    const st=(p,f)=>{SP.poly(c,p,f,O,2)};
    if(k==='劍'||k==='sword'){c.rotate(-.78);st([[-2.5,-14],[0,-17],[2.5,-14],[2.5,6],[-2.5,6]],'#e8f1ff');c.fillStyle='#9fb4d0';c.fillRect(0,-14,2,19);st([[-8,6],[8,6],[8,9],[-8,9]],'#ffd166');st([[-2,9],[2,9],[2,16],[-2,16]],'#8a5a3a');D.ci(c,0,17.5,2.4,'#ffd166')}
    else if(k==='斧'){c.rotate(-.6);st([[-1.6,-14],[1.6,-14],[1.6,16],[-1.6,16]],'#a0703f');c.beginPath();c.moveTo(1,-12);c.quadraticCurveTo(14,-14,13,-3);c.quadraticCurveTo(12,4,1,2);c.closePath();c.fillStyle='#d8e2f0';c.fill();c.stroke();c.strokeStyle='#ffffff';c.lineWidth=1.4;c.beginPath();c.moveTo(11,-10);c.quadraticCurveTo(12.5,-4,11,1);c.stroke()}
    else if(k==='槍'){c.rotate(-.78);st([[-1.4,-8],[1.4,-8],[1.4,17],[-1.4,17]],'#a0703f');st([[0,-18],[4,-8],[0,-5],[-4,-8]],'#e8f1ff');st([[-4,-6],[4,-6],[3,-4],[-3,-4]],'#ff6f61')}
    else if(k==='弓'){c.beginPath();c.moveTo(-6,-15);c.quadraticCurveTo(12,0,-6,15);c.lineWidth=4.5;c.strokeStyle=O;c.stroke();c.lineWidth=2.6;c.strokeStyle='#c0874a';c.stroke();c.lineWidth=1;c.strokeStyle='#fff';c.beginPath();c.moveTo(-6,-15);c.lineTo(-6,15);c.stroke();c.lineWidth=2;c.strokeStyle=O;c.beginPath();c.moveTo(-12,0);c.lineTo(10,0);c.stroke();st([[13,0],[8,-3],[8,3]],'#e8f1ff')}
    else if(k==='盾'){c.beginPath();c.moveTo(0,-15);c.lineTo(12,-10);c.quadraticCurveTo(12,8,0,16);c.quadraticCurveTo(-12,8,-12,-10);c.closePath();c.fillStyle='#b388ff';c.fill();c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(0,-11);c.lineTo(8,-7.5);c.quadraticCurveTo(8,6,0,12);c.quadraticCurveTo(-8,6,-8,-7.5);c.closePath();c.fillStyle='#e9dcff';c.fill();SP.star(c,0,-.5,5,'#ffd166')}
    else if(k==='法'){c.rotate(.5);st([[-1.4,-6],[1.4,-6],[1.4,17],[-1.4,17]],'#7a4a8c');const g=c.createRadialGradient(0,-11,0,0,-11,8);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ff9fd2');g.addColorStop(1,'#ff9fd200');c.fillStyle=g;c.beginPath();c.arc(0,-11,8,0,7);c.fill();D.ci(c,0,-11,4.5,'#ff9fd2')}
    else if(k==='炸彈'){D.ci(c,-1,3,10,'#2b3550');c.lineWidth=2;c.strokeStyle=O;c.beginPath();c.arc(-1,3,10,0,7);c.stroke();st([[3,-9],[9,-9],[9,-5],[3,-5]],'#7d93b0');c.strokeStyle='#c0874a';c.beginPath();c.moveTo(6,-9);c.quadraticCurveTo(9,-15,13,-13);c.stroke();SP.star(c,14,-14,4.5,'#ffd166')}
    else if(k==='藥水'){c.beginPath();c.moveTo(-3,-12);c.lineTo(3,-12);c.lineTo(3,-5);c.quadraticCurveTo(12,-1,10,8);c.quadraticCurveTo(7,15,0,15);c.quadraticCurveTo(-7,15,-10,8);c.quadraticCurveTo(-12,-1,-3,-5);c.closePath();c.fillStyle='#dff6ff';c.fill();c.stroke();c.save();c.clip();c.fillStyle='#8ac926';c.fillRect(-12,1,24,16);c.fillStyle='#ffffff88';c.beginPath();c.arc(-3,6,2,0,7);c.arc(3,10,1.4,0,7);c.fill();c.restore();st([[-4,-16],[4,-16],[4,-12],[-4,-12]],'#a0703f')}
    else if(k==='磨刀石'){c.rotate(-.3);D.rr(c,-12,-5,24,11,3,'#8fa6c4');c.lineWidth=2;c.strokeStyle=O;c.strokeRect(-12,-5,24,11);c.fillStyle='#ffffff66';c.fillRect(-10,-3,20,2);SP.star(c,10,-9,4,'#fff')}
    else if(k==='速'){c.fillStyle='#8ac926';SP.poly(c,[[3,-16],[-9,2],[-1,2],[-4,16],[10,-3],[1,-3]],'#c6f26b',O,2)}
    c.restore()},
  /* 真正的齒輪 */
  gear(c,x,y,R,col,rot,teeth){teeth=teeth||10;c.save();c.translate(x,y);c.rotate(rot||0);c.beginPath();for(let i=0;i<teeth*2;i++){const a0=i*Math.PI/teeth,r=i%2?R*.8:R;c.lineTo(Math.cos(a0-.12)*r,Math.sin(a0-.12)*r);c.lineTo(Math.cos(a0+.12)*r,Math.sin(a0+.12)*r)}c.closePath();
    const g=c.createRadialGradient(-R*.3,-R*.3,R*.1,0,0,R);g.addColorStop(0,shade(col,.45));g.addColorStop(1,shade(col,-.35));c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle=shade(col,-.6);c.stroke();
    c.beginPath();c.arc(0,0,R*.5,0,7);c.fillStyle=shade(col,-.25);c.fill();c.stroke();for(let i=0;i<4;i++){c.beginPath();c.arc(Math.cos(i*1.57)*R*.3,Math.sin(i*1.57)*R*.3,R*.08,0,7);c.fillStyle=shade(col,-.55);c.fill()}
    c.beginPath();c.arc(0,0,R*.16,0,7);c.fillStyle='#dfeaf7';c.fill();c.stroke();c.restore()},
  /* 卡牌框 */
  card(c,x,y,w,h,col,o){o=o||{};SP.shadow(c,x+w/2,y+h+2,w*.45,5,.4);D.rr(c,x,y,w,h,12,shade(col,-.55));
    const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,shade(col,.25));g.addColorStop(1,shade(col,-.2));c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,10);c.fillStyle=g;c.fill();
    if(o.art!==false){const ah=o.ah||h*.5;c.beginPath();c.roundRect(x+7,y+7,w-14,ah,8);const ag=c.createRadialGradient(x+w/2,y+7+ah*.4,2,x+w/2,y+7+ah/2,w*.6);ag.addColorStop(0,'#fff8e8');ag.addColorStop(1,shade(col,-.1));c.fillStyle=ag;c.fill();c.lineWidth=1.5;c.strokeStyle=shade(col,-.5);c.stroke()}
    c.fillStyle='#ffd166';[[x+6,y+6],[x+w-6,y+6],[x+6,y+h-6],[x+w-6,y+h-6]].forEach(([a,b])=>{c.beginPath();c.moveTo(a,b-4);c.lineTo(a+4,b);c.lineTo(a,b+4);c.lineTo(a-4,b);c.fill()})},
  /* 金屬或木頭按鈕 */
  btn(c,x,y,w,h,label,f,tc,o){const on=isHex(f)&&f!=='#1f3150';D.rr(c,x,y+4,w,h,14,shade(isHex(f)?f:'#1f3150',-.55));D.rr(c,x,y,w,h,14,f);c.save();c.beginPath();c.roundRect(x+3,y+3,w-6,h*.42,10);c.fillStyle='#ffffff2a';c.fill();c.restore();
    c.lineWidth=1.5;c.strokeStyle=on?shade(f,.5):'#2c4570';c.beginPath();c.roundRect(x+.75,y+.75,w-1.5,h-1.5,14);c.stroke();D.tx(c,label,x+w/2,y+h/2+1,16,tc||'#2a0f14')}
};
/* 場景：每款動作遊戲有自己的背景（快取成一張圖） */
const SCN={};const SCC=new Map();
function scene(c,id){if(BGH>641){const h0=BGH,y0=BGY;BGH=640;BGY=0;c.save();c.translate(0,y0);c.scale(1,h0/640);scene(c,id);c.restore();BGH=h0;BGY=y0;return}let b=SCC.get(id);if(!b){b=document.createElement('canvas');b.width=800;b.height=1280;const x=b.getContext('2d');x.scale(2,2);SCN[id](x);x.drawImage(VIG(),0,0,400,640);SCC.set(id,b)}c.drawImage(b,0,0,400,640)}
const grassTex=(x,w,h,base,seed,dense)=>{const r=srnd(seed||7);x.fillStyle=base;x.fillRect(0,0,w,h);
  for(let i=0;i<(dense||1)*w*h/900;i++){const px=r()*w,py=r()*h;x.fillStyle=shade(base,(r()-.5)*.35);x.beginPath();x.ellipse(px,py,6+r()*14,3+r()*6,r()*3,0,7);x.fill()}
  x.lineWidth=1.4;for(let i=0;i<(dense||1)*w*h/220;i++){const px=r()*w,py=r()*h;x.strokeStyle=shade(base,r()<.5?.25:-.3);x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-.5)*4,py-4-r()*4);x.stroke()}
  for(let i=0;i<w*h/9000;i++){const px=r()*w,py=r()*h,cl=['#ffd166','#ff9fd2','#f1f1f1','#b388ff'][i%4];for(let k=0;k<5;k++){x.fillStyle=cl;x.beginPath();x.arc(px+Math.cos(k*1.26)*2.4,py+Math.sin(k*1.26)*2.4,1.6,0,7);x.fill()}x.fillStyle='#ffb703';x.beginPath();x.arc(px,py,1.2,0,7);x.fill()}};
const bricks=(x,X,Y,w,h,bw,bh,col,seed)=>{const r=srnd(seed||3);for(let j=0;j*bh<h;j++)for(let i=-1;i*bw<w;i++){const px=X+i*bw+(j%2?bw/2:0),py=Y+j*bh;x.fillStyle=shade(col,(r()-.5)*.25);x.fillRect(px+1,py+1,bw-2,bh-2);x.fillStyle='#ffffff14';x.fillRect(px+1,py+1,bw-2,2);x.fillStyle='#00000030';x.fillRect(px+1,py+bh-3,bw-2,2)}};
const tree=(x,px,py,R,col)=>{SP.shadow(x,px+R*.2,py+R*.6,R*.9,R*.4,.35);[[0,0,1],[-.5,.2,.7],[.5,.25,.7],[0,-.45,.65]].forEach(([a,b,s])=>{const g=x.createRadialGradient(px+a*R-R*.2,py+b*R-R*.3,1,px+a*R,py+b*R,R*s);g.addColorStop(0,shade(col,.35));g.addColorStop(1,shade(col,-.35));x.fillStyle=g;x.beginPath();x.arc(px+a*R,py+b*R,R*s,0,7);x.fill()})};
const skyGrad=(x,a,b,cstop)=>{const g=x.createLinearGradient(0,0,0,640);g.addColorStop(0,a);if(cstop)g.addColorStop(.6,cstop);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,400,640)};
const starsIn=(x,n,h,seed)=>{const r=srnd(seed||11);for(let i=0;i<n;i++){x.globalAlpha=.3+r()*.7;x.fillStyle='#fff';x.beginPath();x.arc(r()*400,r()*h,r()*1.3+.3,0,7);x.fill()}x.globalAlpha=1};
SCN.crowd=x=>{grassTex(x,400,640,'#2d5a3c',5);
  x.fillStyle='#6b5a44';x.fillRect(0,0,400,78);bricks(x,0,0,400,78,40,20,'#5d4f63',9);x.fillStyle='#00000055';x.fillRect(0,74,400,8);
  for(let i=0;i<400;i+=40){x.fillStyle='#6e6178';x.fillRect(i+4,62,30,16)}
  const g=x.createLinearGradient(0,540,0,640);g.addColorStop(0,'#00000000');g.addColorStop(1,'#0a1a2a');x.fillStyle=g;x.fillRect(0,540,400,100);
  bricks(x,0,600,400,40,36,18,'#3d5a7a',4);x.fillStyle='#ffffff22';x.fillRect(0,600,400,2);
  [[18,170,26],[384,260,30],[14,420,22],[390,500,24],[10,330,18]].forEach(([a,b,s])=>tree(x,a,b,s,'#2f7d4a'))};
SCN.draft=x=>{skyGrad(x,'#3a2418','#1a0f0a');const r=srnd(21);for(let y=0;y<640;y+=34){x.fillStyle=shade('#5a3a24',(r()-.5)*.25);x.fillRect(0,y,400,32);x.fillStyle='#00000040';x.fillRect(0,y+32,400,2);for(let k=0;k<6;k++){x.strokeStyle='#00000022';x.lineWidth=1;x.beginPath();const sx=r()*400;x.moveTo(sx,y+4+r()*24);x.bezierCurveTo(sx+30,y+r()*30,sx+60,y+r()*30,sx+100,y+4+r()*24);x.stroke()}}
  x.fillStyle='#2a5a3a';x.beginPath();x.roundRect(10,300,380,330,24);x.fill();x.strokeStyle='#c9a26a';x.lineWidth=4;x.stroke();x.strokeStyle='#ffffff10';x.lineWidth=1;for(let i=0;i<60;i++){x.beginPath();x.arc(200,465,i*6,0,7);x.stroke()}
  SP.glow(x,200,0,320,'#ffb86b',.35)};
SCN.gears=x=>{skyGrad(x,'#28323f','#151b24');for(let j=0;j<8;j++)for(let i=0;i<5;i++){const px=i*80,py=j*80;const g=x.createLinearGradient(px,py,px+80,py+80);g.addColorStop(0,'#3a4656');g.addColorStop(1,'#262f3b');x.fillStyle=g;x.fillRect(px+2,py+2,76,76);x.strokeStyle='#ffffff14';x.strokeRect(px+2.5,py+2.5,75,75);
    [[8,8],[72,8],[8,72],[72,72]].forEach(([a,b])=>{x.fillStyle='#596779';x.beginPath();x.arc(px+a,py+b,3,0,7);x.fill();x.fillStyle='#ffffff40';x.beginPath();x.arc(px+a-.8,py+b-.8,1.2,0,7);x.fill()})}
  x.fillStyle='#1a222d';x.fillRect(0,330,400,310);for(let i=-40;i<440;i+=28){x.fillStyle='#ffd166';x.beginPath();x.moveTo(i,330);x.lineTo(i+14,330);x.lineTo(i+4,344);x.lineTo(i-10,344);x.fill()}x.fillStyle='#0008';x.fillRect(0,344,400,4);x.fillStyle='#10161f';x.fillRect(0,546,400,94);
  x.fillStyle='#4a5565';x.fillRect(0,40,400,10);x.fillStyle='#ffffff20';x.fillRect(0,40,400,3)};
SCN.bag=x=>{skyGrad(x,'#2a2238','#120e18');bricks(x,0,0,400,230,50,26,'#3e3550',13);const g=x.createLinearGradient(0,200,0,240);g.addColorStop(0,'#0000');g.addColorStop(1,'#000a');x.fillStyle=g;x.fillRect(0,200,400,40);
  const r=srnd(8);for(let j=0;j<9;j++)for(let i=0;i<6;i++){x.fillStyle=shade('#3b3346',(r()-.5)*.3);x.beginPath();x.roundRect(i*70-10+(j%2)*35,232+j*48,66,44,6);x.fill()}
  [[30,70],[370,70]].forEach(([a,b])=>{x.fillStyle='#5a4630';x.fillRect(a-4,b,8,30);x.fillStyle='#2a2018';x.fillRect(a-8,b-4,16,6)})};
SCN.blast=x=>{skyGrad(x,'#0b1030','#3b1f4f','#24184a');starsIn(x,90,420,31);const g=x.createRadialGradient(320,110,4,320,110,70);g.addColorStop(0,'#fff6d8');g.addColorStop(.3,'#ffe9a8');g.addColorStop(.32,'#ffe9a840');g.addColorStop(1,'#ffe9a800');x.fillStyle=g;x.fillRect(250,40,140,140);
  const r=srnd(17);[[ '#2a2450',380,.6],['#1a1838',440,1]].forEach(([cl,base,k])=>{let px=-10;while(px<410){const w=26+r()*44,h=60+r()*160*k;x.fillStyle=cl;x.fillRect(px,base-h+150*(k-.6),w,640);
    for(let wy=base-h+150*(k-.6)+8;wy<600;wy+=14)for(let wx=px+5;wx<px+w-6;wx+=10)if(r()<.35){x.fillStyle=r()<.8?'#ffd16699':'#9be7ff88';x.fillRect(wx,wy,5,7)}px+=w+2}});
  x.fillStyle='#14223a';x.fillRect(0,600,400,40);x.fillStyle='#2c4570';x.fillRect(0,600,400,3);for(let i=0;i<400;i+=40){x.fillStyle='#ffd16655';x.fillRect(i+10,620,20,3)}};
SCN.bounce=x=>{skyGrad(x,'#0b0f2a','#1a1440','#0a1226');starsIn(x,140,640,53);const g=x.createRadialGradient(330,90,4,330,90,120);g.addColorStop(0,'#7a5cff40');g.addColorStop(1,'#7a5cff00');x.fillStyle=g;x.fillRect(200,0,200,240);
  const g2=x.createRadialGradient(60,520,4,60,520,160);g2.addColorStop(0,'#2ec4b630');g2.addColorStop(1,'#2ec4b600');x.fillStyle=g2;x.fillRect(0,360,260,280);
  x.fillStyle='#0a1020';x.fillRect(0,585,400,55);x.fillStyle='#2c4570';x.fillRect(0,585,400,2);for(let i=0;i<400;i+=25){x.fillStyle='#ffffff10';x.fillRect(i,590,1,50)}};
SCN.conveyor=x=>{skyGrad(x,'#5a3018','#22100a');for(let i=0;i<400;i+=50){x.fillStyle=i%100?'#ffffff08':'#00000018';x.fillRect(i,0,50,640)}[[80,90],[320,90]].forEach(([a,b])=>{const g=x.createRadialGradient(a,b,4,a,b,120);g.addColorStop(0,'#ffb05070');g.addColorStop(1,'#ffb05000');x.fillStyle=g;x.fillRect(0,0,400,300)})};
SCN.hexdef=x=>{grassTex(x,400,640,'#2f5a36',23,1.2);[[8,40,20],[392,70,22],[200,385,14],[392,590,20],[8,560,16],[200,60,12]].forEach(([a,b,s])=>tree(x,a,b,s,'#2a6e44'))};
SCN.paint=x=>{skyGrad(x,'#1a2540','#0d1424')};
SCN.survivor=x=>{skyGrad(x,'#1b2a1c','#0e170f')};
SCN.hole=x=>{skyGrad(x,'#0c1628','#060c18')};
const PAT={};
function pattern(c,k,w,h,fn){if(!PAT[k]){const b=document.createElement('canvas');b.width=w;b.height=h;fn(b.getContext('2d'),w,h);PAT[k]=b}return c.createPattern(PAT[k],'repeat')}
SCN.plane=x=>{skyGrad(x,'#1c1440','#ff9a7a','#8a3f7a');starsIn(x,60,220,5);const g=x.createRadialGradient(300,430,10,300,430,180);g.addColorStop(0,'#fff1c4');g.addColorStop(.18,'#ffd08a');g.addColorStop(.2,'#ffd08a88');g.addColorStop(1,'#ffd08a00');x.fillStyle=g;x.fillRect(0,250,400,390)};
SCN.archery=x=>{skyGrad(x,'#141a3a','#5a3a6e','#2b2050');starsIn(x,110,380,19);const g=x.createRadialGradient(90,110,4,90,110,70);g.addColorStop(0,'#fffbe8');g.addColorStop(.3,'#f4e8c8');g.addColorStop(.32,'#f4e8c855');g.addColorStop(1,'#f4e8c800');x.fillStyle=g;x.fillRect(20,40,140,140);x.fillStyle='#d8cca8';x.beginPath();x.arc(82,104,4,0,7);x.arc(98,118,3,0,7);x.fill();
  const r=srnd(4);[['#3a2c5a',420,140],['#2a2046',480,100]].forEach(([cl,b,a])=>{x.beginPath();x.moveTo(0,640);for(let i=0;i<=400;i+=20)x.lineTo(i,b-a*(.5+.5*Math.sin(i*.02+r()*2))*r());x.lineTo(400,640);x.fillStyle=cl;x.fill()});
  x.globalAlpha=.25;x.fillStyle='#c8b8e8';x.fillRect(0,520,400,4);x.globalAlpha=1};
SCN.kings=x=>{skyGrad(x,'#120a1e','#2a1838','#1e1230');const r=srnd(61);
  for(let i=0;i<14;i++){const px=i*30+r()*20,h=30+r()*70;x.fillStyle=shade('#2a1a3a',r()*.15);x.beginPath();x.moveTo(px-14,0);x.lineTo(px,h);x.lineTo(px+14,0);x.fill()}
  x.fillStyle='#1a1026';x.beginPath();x.moveTo(0,470);x.quadraticCurveTo(200,430,400,470);x.lineTo(400,640);x.lineTo(0,640);x.fill();
  for(let i=0;i<24;i++){x.fillStyle=shade('#2a1a3a',(r()-.5)*.3);x.beginPath();x.ellipse(r()*400,480+r()*160,10+r()*20,4+r()*6,0,0,7);x.fill()}
  [[30,520,'#b388ff'],[372,500,'#4cc9f0'],[60,600,'#ff9fd2'],[350,610,'#b388ff']].forEach(([a,b,cl])=>{SP.glow(x,a,b,40,cl,.5);SP.poly(x,[[a-8,b],[a-3,b-26],[a+3,b-30],[a+8,b]],cl,shade(cl,-.4),1.5);SP.poly(x,[[a+4,b],[a+10,b-16],[a+14,b]],shade(cl,.3))});
  const g=x.createRadialGradient(200,300,40,200,300,260);g.addColorStop(0,'#5a2a6a55');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,400,640)};
D.btn=SP.btn;

/* 1 人潮大砲（v68 大改：參考 Mob Control 的完整玩法做原創版——卡牌養成〔砲台／兵種／冠軍／大招〕、
   四種關卡〔多座基地攻城、守城、限時掠奪、頭目〕、障礙物、13 種敵兵、5 種頭目、勝利寶箱） */
const CRK='puzzlebox.crowd',CRRN=['普通','稀有','史詩','傳說'],CRRC=['#9fb4d0','#4cc9f0','#b388ff','#ffb347'];
const CRD={
  can:{t:'砲台',l:[
    {id:'basic',n:'星光砲',r:0,d:'一次射一隻，射速快、最好瞄',rate:.075,k:1,spr:8},
    {id:'twin',n:'雙管砲',r:0,d:'一次並排射兩隻，射速慢一點，適合同時吃兩道門',rate:.13,k:2,spr:22},
    {id:'fan',n:'散花砲',r:1,d:'一次扇形噴出四隻，往兩側斜飛，能一口氣碰到好幾道門',rate:.24,k:4,fan:1},
    {id:'snipe',n:'疾風砲',r:1,d:'小兵飛行速度 ×1.6、多 1 點血，直直衝完全不偏',rate:.1,k:1,spr:0,spd:1.6,hp:1},
    {id:'flame',n:'焰心砲',r:2,d:'每 3 隻就有 1 隻全身著火，撞到敵人會連旁邊的一起燒掉',rate:.08,k:1,spr:8,fire:3},
    {id:'lucky',n:'幸運砲',r:3,d:'每發 12% 機率射出「幸運小巨人」：撞穿 3 個敵人、打基地 3 倍',rate:.08,k:1,spr:8,luck:.12},
    /* v98 新增攻擊模式 */
    {id:'burst',n:'連珠砲',r:0,d:'一口氣連射 5 隻再換彈，小兵跑得快一點，適合一波波衝門',rate:.08,k:1,spr:4,burst:5,spd:1.2},
    {id:'bounce',n:'彈射砲',r:1,d:'左右交錯斜射，小兵撞到牆會反彈走 Z 字，整片場地都掃得到',rate:.12,k:2,spr:14,bnc:150},
    {id:'pierce',n:'穿甲砲',r:1,d:'小兵像子彈一樣能連續撞穿 3 個敵人才倒下，專剋盾兵和大個子',rate:.13,k:1,spr:6,pc:3},
    {id:'frost',n:'冰霜砲',r:2,d:'每 3 隻有 1 隻冰霜兵，撞到敵人會把附近的敵人凍住 2.5 秒',rate:.085,k:1,spr:8,ice:3},
    {id:'homing',n:'追蹤砲',r:2,d:'小兵會自己轉向最近的敵人，不太用瞄也打得到',rate:.09,k:1,spr:10,home:1},
    {id:'bomb',n:'投彈砲',r:3,d:'照常射小兵，每 1.4 秒另外往瞄準的那一排丟一顆炸彈，範圍爆破',rate:.1,k:1,spr:8,bomb:1.4},
    {id:'thunder',n:'雷鳴砲',r:3,d:'每 6 發放一道連鎖閃電，跳 4 個敵人，頭目也劈得到',rate:.085,k:1,spr:8,zap:6}]},
  mob:{t:'兵種',l:[
    {id:'norm',n:'小星靈',r:0,d:'什麼都普通的基本小兵',sp:300,hp:1,dmg:1,rm:1},
    {id:'box',n:'紙箱兵',r:0,d:'套著紙箱，多 1 點血，跑得慢一點',sp:260,hp:2,dmg:1,rm:1.15},
    {id:'ninja',n:'疾影忍者',r:1,d:'跑超快，撞到敵人有 35% 機率閃過去',sp:430,hp:1,dmg:1,rm:1,dodge:.35},
    {id:'knight',n:'鐵罐騎士',r:2,d:'又慢又硬：4 點血、打基地 2 倍，但射速變慢',sp:185,hp:4,dmg:2,rm:1.7},
    {id:'jelly',n:'果凍兵',r:3,d:'被打倒時分裂成 2 隻小果凍繼續衝',sp:280,hp:1,dmg:1,rm:1.05,split:1}]},
  ch:{t:'冠軍',l:[
    {id:'jump',n:'跳跳巨人',r:0,d:'一路跳躍砸地，把周圍的敵兵震飛'},
    {id:'wall',n:'盾牆將軍',r:1,d:'舉大盾慢慢推進，把前方敵人一路推回去並磨掉血量'},
    {id:'clone',n:'分身大師',r:2,d:'跑很快，穿過加成門會變出一群小巨人分身'},
    {id:'gun',n:'砲擊隊長',r:3,d:'邊走邊開砲，自動打最近的敵人和頭目'}]},
  ult:{t:'大招',l:[
    {id:'rocket',n:'流星雨',r:0,d:'一陣火流星砸向敵人最多的地方'},
    {id:'gate',n:'召喚門',r:1,d:'砲口前出現一道跟著你移動的「×3」大門'},
    {id:'rage',n:'彩虹狂暴',r:2,d:'幾秒內射速 ×2.5，射出的小兵都多 2 點血'},
    {id:'ufo',n:'飛碟吸吸',r:3,d:'飛碟來回掃，把底下的敵人整排吸走'},
    {id:'freeze',n:'冰河時代',r:1,d:'全場敵人凍住好幾秒，頭目也會變超慢'},
    {id:'tornado',n:'龍捲風',r:2,d:'從砲口捲起龍捲風往前推，跟著你的瞄準移動，捲走一路上的敵人'}]}};
const CRB=[{n:'岩石巨像',c:'#8a7a6a',r:34,hp:1,sp:9,sk:'stomp',d:'每 4 秒跺地，震倒身邊的小兵'},
  {n:'召喚女巫',c:'#8a4fff',r:28,hp:.8,sp:8,sk:'summon',d:'不停召喚小兵，還會瞬間移動'},
  {n:'鐵甲戰車',c:'#5a6a80',r:32,hp:1.1,sp:10,sk:'armor',d:'定時開啟鐵甲，這時打不動'},
  {n:'雙頭火龍',c:'#d8442a',r:34,hp:1,sp:8,sk:'breath',d:'左右移動，往下噴一整條火焰'},
  {n:'鏡子魔',c:'#3ad0c8',r:30,hp:.62,sp:10,sk:'mirror',d:'血量剩一半會分裂成兩隻'}];
const crLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(CRK))}catch(e){}if(!s||typeof s!=='object')s={};s.coin=s.coin|0;s.cd=s.cd||{};s.sel=s.sel||{};s.best=s.best|0;s.wins=s.wins|0;
  [['can','basic'],['mob','norm'],['ch','jump'],['ult','rocket']].forEach(([k,id])=>{if(!s.cd[k+'.'+id])s.cd[k+'.'+id]={lv:1,n:0};if(!s.sel[k]||!s.cd[k+'.'+s.sel[k]])s.sel[k]=id});return s};
const crSave=s=>{try{localStorage.setItem(CRK,JSON.stringify(s))}catch(e){}};
const crCost=lv=>[[0,2,4,8,12,18,26,36,50,70][lv]||999,20+lv*lv*30];
const crCard=(k,id)=>CRD[k].l.find(c=>c.id===id)||CRD[k].l[0];
const crLv=(s,k)=>(s.cd[k+'.'+s.sel[k]]||{lv:1}).lv;
const crType=n=>n%10===9?'boss':n%10===4?'def':n%10===7?'loot':'siege';
const crNS=n=>crType(n)!=='siege'?1:n<6?1:n<40?2:3;
function crInfo(n){const t=crType(n),ns=crNS(n);
  if(t==='boss'){const b=CRB[Math.floor(n/10)%CRB.length];return{t,title:`頭目戰：${b.n}`,goal:`${b.d}。在它走到底之前打倒它！小兵撞上去會把它往回推。`}}
  if(t==='def')return{t,title:'守城戰',goal:`敵軍從傳送門一波波湧出，撐過 ${40+Math.min(20,Math.round(AE(hardN(n,1.6))/3))} 秒就贏。`};
  if(t==='loot')return{t,title:'限時掠奪',goal:'35 秒內打爆敵方金庫，破 2 座過關、破 4 座三星，每座都掉金幣。'};
  return{t,title:ns>1?`攻城戰（${ns} 座基地）`:'攻城戰',goal:ns>1?`推倒一座基地後砲台會往前推進，連破 ${ns} 座才算贏。基地血剩一半時會反攻！`:'衝垮上方的敵方基地，基地血剩一半時會反攻！'}}
function crStat(k,c,lv){if(k==='can')return`射速 ${(1/c.rate*Math.pow(1/.97,lv-1)).toFixed(1)} 發/秒・每發 ${c.k} 隻`;
  if(k==='mob')return`血 ${c.hp+Math.floor((lv-1)/3)}・速度 ${c.sp}・攻城 ×${(c.dmg*(1+.1*(lv-1))).toFixed(1)}`;
  if(k==='ch')return`冠軍強度 ×${(1+.15*(lv-1)).toFixed(2)}`;return`大招威力與時間 ×${(1+.12*(lv-1)).toFixed(2)}`}
function crChest(s,n,stars,boss){const out=[],R=Math.random,m=1+stars+(boss?2:0);
  for(let i=0;i<m;i++){const k=pick(R,['can','mob','ch','ult','can','mob']),rr=R();let rar=rr<.55?0:rr<.83?1:rr<.96?2:3;if(n<6)rar=Math.min(rar,1);else if(n<16)rar=Math.min(rar,2);
    let cs=CRD[k].l.filter(c=>c.r===rar);if(!cs.length)cs=CRD[k].l;const c=pick(R,cs),key=k+'.'+c.id,am=[[3,6],[2,4],[1,2],[1,1]][c.r],a=am[0]+Math.floor(R()*(am[1]-am[0]+1));
    let nw=false;if(!s.cd[key]){s.cd[key]={lv:1,n:0};nw=true}else s.cd[key].n+=a;out.push({k,c,a,nw})}return out}
function crCss(){if(document.getElementById('crcss'))return;const s=document.createElement('style');s.id='crcss';s.textContent=`
.crhd b{display:block;font-size:19px;color:#ffd166}.crhd small{display:block;color:#c8d8f0;font-size:13px;line-height:1.45;margin-top:2px}
.crcoin{margin:8px 0;font-weight:900;color:#ffd166}.crcl{display:flex;flex-direction:column;gap:8px}
.crc{background:#ffffff10;border-radius:14px;padding:9px 10px;border:2px solid var(--rc);position:relative}.crc.lk{opacity:.5;border-style:dashed}.crc.on{background:#4cc9f022;box-shadow:0 0 0 2px #ffd166 inset}
.crc b{font-size:15px}.crc i{font-style:normal;font-size:11px;color:var(--rc);margin-left:6px}.crc small{display:block;color:#c8d8f0;font-size:12px;line-height:1.4}.crc em{font-style:normal;display:block;font-size:12px;color:#9be7ff;margin-top:2px}
.crpb{height:7px;border-radius:9px;background:#0006;margin:5px 0 3px;overflow:hidden}.crpb span{display:block;height:100%;background:linear-gradient(90deg,#5ee07a,#c8ff7a)}
.crbt{display:flex;gap:6px;margin-top:6px}.crbt button{flex:1;border:0;border-radius:10px;padding:7px 4px;font-weight:900;font-size:13px;background:#c8d8f0;color:#13203a}.crbt button.up{background:#5ee07a}.crbt button:disabled{opacity:.4}
`;document.head.appendChild(s)}
function crPrep(s,n,go){bCss();crCss();let tab='can';const I=crInfo(n);
  const d=bOverlay(`<div class="crhd"><b>第 ${n+1} 關・${I.title}</b><small>${I.goal}</small></div><div class="crcoin" id="crc"></div><div class="bgtabs" id="crt"></div><div class="crcl" id="crb"></div><div class="bgbt"><button id="crgo" style="background:#ffd166">出戰！</button></div>`,'#4cc9f0',go);
  const T=d.querySelector('#crt'),B=d.querySelector('#crb');
  const draw=()=>{d.querySelector('#crc').textContent=`🪙 金幣 ${s.coin}　🏆 最遠第 ${s.best} 關`;
    T.innerHTML=Object.keys(CRD).map(k=>{const c=crCard(k,s.sel[k]);return`<button data-t="${k}" class="${k===tab?'on':''}">${CRD[k].t}・${c.n}</button>`}).join('');
    T.querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
    B.innerHTML=CRD[tab].l.map(c=>{const st=s.cd[tab+'.'+c.id];if(!st)return`<div class="crc lk" style="--rc:${CRRC[c.r]}"><b>？？？</b><i>${CRRN[c.r]}</i><small>🔒 打贏關卡開寶箱有機會拿到</small></div>`;
      const [need,cost]=crCost(st.lv),on=s.sel[tab]===c.id,mx=st.lv>=10,can=!mx&&st.n>=need&&s.coin>=cost;
      return`<div class="crc ${on?'on':''}" style="--rc:${CRRC[c.r]}"><b>${c.n}</b><i>${CRRN[c.r]}・Lv ${st.lv}</i><small>${c.d}</small><em>${crStat(tab,c,st.lv)}</em>
        ${mx?'<small>已滿級</small>':`<div class="crpb"><span style="width:${Math.min(100,st.n/need*100)}%"></span></div><small>卡片 ${st.n} / ${need}・升級要 🪙${cost}</small>`}
        <div class="crbt"><button data-s="${c.id}" ${on?'disabled':''}>${on?'使用中':'選用'}</button>${mx?'':`<button class="up" data-u="${c.id}" ${can?'':'disabled'}>升級</button>`}</div></div>`}).join('');
    B.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{s.sel[tab]=b.dataset.s;crSave(s);beep(660,.06);draw()});
    B.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const st=s.cd[tab+'.'+b.dataset.u],[need,cost]=crCost(st.lv);if(st.n<need||s.coin<cost)return;st.n-=need;s.coin-=cost;st.lv++;crSave(s);[660,880,1175].forEach((f,k)=>beep(f,.12,'sine',.06,k*.07));draw()})};
  draw();d.querySelector('#crgo').onclick=()=>d._close();return d}
const crowd={id:'crowd',cat:'act',name:'人潮大砲',color:'#4cc9f0',desc:'按住螢幕發射小人，左右滑動瞄準（手指放哪都行，不用蓋住砲台），穿過「×2」「+5」門變多，衝垮敵方基地。出戰前可以換砲台、兵種、冠軍和大招，打贏開寶箱拿卡片升級。關卡有多座基地的攻城戰、守城戰、限時掠奪和頭目戰；路上有牆、彈跳柱、旋轉刀片、加速墊和各種特殊門。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="26" y="12" width="24" height="10" rx="3" fill="#ff6f61"/><rect x="14" y="34" width="22" height="9" rx="3" fill="#8ac926"/><text x="25" y="41.5" font-size="8" font-weight="700" text-anchor="middle" fill="#132">×2</text><g fill="#4cc9f0"><circle cx="40" cy="28" r="2.5"/><circle cx="46" cy="32" r="2.5"/><circle cx="30" cy="48" r="2.5"/><circle cx="36" cy="52" r="2.5"/></g><rect x="30" y="56" width="16" height="9" rx="3" fill="#4cc9f0"/>',
  start(n,el,ui){const XA={};
    const pk=k=>PK('crowd',k),s=crLoad(),nE=AE(hardN(n,1.6)),TY=crType(n),NS=crNS(n),R=Math.random;
    let CAN,MOB,CH,ULT,lvC,lvM,lvH,lvUl,chM,ulM,mHp,mDmg,mSp;
    const cfg=()=>{CAN=crCard('can',s.sel.can);MOB=crCard('mob',s.sel.mob);CH=crCard('ch',s.sel.ch);ULT=crCard('ult',s.sel.ult);
      lvC=crLv(s,'can');lvM=crLv(s,'mob');lvH=crLv(s,'ch');lvUl=crLv(s,'ult');chM=1+.15*(lvH-1);ulM=1+.12*(lvUl-1);
      mHp=MOB.hp+Math.floor((lvM-1)/3)+(CAN.hp||0);mDmg=MOB.dmg*(1+.1*(lvM-1));mSp=MOB.sp*(CAN.spd||1)};cfg();
    const EH={'':1,shield:3,run:1,boom:1,giant:Math.round(8+nE*.35),heal:2,rider:2,split:2,mini:1,archer:2,para:1},ESP={'':1,shield:.7,run:1.9,boom:1,giant:.45,heal:.6,rider:1.35,split:.8,mini:1.25,archer:1,para:1};
    let hp=10+pk('hp')*2;const hp0=hp;
    let cx=200,fire=0,es=1.2,U=[],E=[],G=[],O=[],P=[],MK=[],BS=[],VT=null,base=null,stage=0,phase='go',adv=0,chg=0,champ=null,ult=0,ultOn=null,kills=0,coinsGot=0,banner=null,shake=0,fireCnt=0,goldT=5-pk('goldg'),noFire=false,clock=0,surge=8,fin=false,bombT=.6,LZ=[],ax=0,ac0=200;
    const DT=40+Math.min(20,Math.round(nE/3)),LT=35;
    const nC=Math.min(nE,70),erate=(0.9+nC*0.05)*(TY==='def'?1.7:TY==='loot'?.55:TY==='boss'?.6:1);
    const say=(s1,col,l)=>{banner={s:s1,c:col||'#ffd166',l:l||1.6}};
    function build(si){G=[];O=[];P=[];E=[];MK=[];U=[];champ=null;
      const rr=rng(n*131+si*17+5),slots=[480,420,360,300,240,180];
      for(let i=slots.length-1;i>0;i--){const j=Math.floor(rr()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
      const nG=Math.min(4,1+(n>=3)+(n>=15)+(n>=45)),nO=n<6?0:Math.min(3,1+(n>=22)+(n>=50));
      const gy=slots.slice(0,nG).sort((a,b)=>b-a),oy=slots.slice(nG,nG+nO);
      const ops=[['×2',2,0],['+5',1,5],['×3',3,0],['+8',1,8],['+3',1,3],['+10',1,10]];
      const gw=96-Math.min(18,nE*.2);
      gy.forEach(y=>{G.push({y,w:gw,ph:rr()*6,sp:.6+rr()*.8+nE*.01,op:pick(rr,ops.slice(0,n<5?2:n<20?5:6)),x:200})});
      const spc=[];if(n>=10)spc.push('flip','shield');if(n>=20)spc.push('giant','neg','chain');if(n>=30)spc.push('fire','div');
      const nS=n<10?0:n<30?1:2;
      for(let i=0;i<nS&&spc.length;i++){const k=pick(rr,spc),y=pick(rr,gy),g={y,w:78,ph:rr()*6+3,sp:.5+rr()*.5,x:200,op:['',1,0]};
        if(k==='flip')Object.assign(g,{flip:1,ft:2.5,op:['×2',2,0]});else if(k==='shield')Object.assign(g,{sh:1,op:['護盾',1,0]});else if(k==='giant')Object.assign(g,{giant:1,op:['巨人',1,0]});
        else if(k==='neg')g.op=['-4',1,-4];else if(k==='div')Object.assign(g,{div:1,op:['÷2',1,-1]});else if(k==='fire')Object.assign(g,{fire:1,op:['火焰',1,0]});
        else Object.assign(g,{chain:1,need:Math.round(18+nE*.5),got:0,op:['寶箱',1,0],sp:.35});G.push(g)}
      oy.forEach(y=>{const ks=['wall'];if(n>=10)ks.push('pad');if(n>=20)ks.push('bump');if(n>=30)ks.push('blade');if(n>=40)ks.push('mwall');const k=pick(rr,ks);
        if(k==='wall'||k==='mwall'){const w=60+rr()*50;O.push({k,x:40+rr()*(320-w),x0:0,y:y-7,w,h:14,ph:rr()*6});O[O.length-1].x0=O[O.length-1].x}
        else if(k==='pad')O.push({k,x:50+rr()*220,y:y-14,w:84,h:28});
        else if(k==='bump'){for(let i=0;i<3;i++)O.push({k,x:80+i*120+(rr()-.5)*30,y:y+(rr()-.5)*16,r:15})}
        else O.push({k,x:110+rr()*180,y,L:62,a:rr()*6,sp:(rr()<.5?-1:1)*(1.6+rr())})});
      if(TY==='siege'){const bh=Math.round((120+Math.min(nE,100)*24)*(NS===3?[.5,.7,.9][si]:NS===2?[.6,.85][si]:1));base={hp:bh,max:bh,tur:(n>=30||(si>=1&&n>=15))?2.5:0,col:['#9a3f55','#5a4a9a','#3a6a5a'][si%3],ct:0}}
    }
    build(0);
    if(TY==='boss'){const b=CRB[Math.floor(n/10)%CRB.length],H=Math.round((160+Math.min(nE,100)*20)*b.hp);BS=[{...b,x:200,y:96,hp:H,max:H,t:0,cd:3,arm:0,brx:-1,split:0}];say(`頭目 ${b.n} 出現！`,'#ff6f61',2.2)}
    if(TY==='loot'){const vh=Math.round(30+nE*6);VT=[60,130,200,270,340].map(x=>({x,y:92,hp:vh,max:vh}))}
    const mkE=(ty,x,y,o)=>E.push(Object.assign({ty,x:clamp(x,14,386),y,hp:EH[ty],t:R()*6,ht:2,at:1.5,shots:0},o||{}));
    function spawnE(){const gx=60+R()*280,pool=[['',10]];if(n>=5)pool.push(['giant',.6+nE*.01]);if(n>=10)pool.push(['shield',1.3],['heal',.6]);if(n>=20)pool.push(['run',1.3],['rider',1]);if(n>=30)pool.push(['boom',1.1],['split',1],['archer',.7]);if(n>=40)pool.push(['para',.6]);
      let w=pool.reduce((a,p)=>a+p[1],0)*R(),ty='';for(const p of pool){if((w-=p[1])<=0){ty=p[0];break}}
      if(ty==='shield'){for(let i=0;i<5;i++)mkE('shield',gx-40+i*20,70);return}
      if(ty==='para'){MK.push({x:60+R()*280,y:300+R()*140,t:1.1});return}
      if(ty===''){const k=1+Math.floor(R()*(2+nC/20));for(let i=0;i<k;i++)mkE('',gx+(i%3)*9-9,70-Math.floor(i/3)*9);return}
      const k=ty==='run'||ty==='boom'?2:1;for(let i=0;i<k;i++)mkE(ty,gx+i*12,70)}
    const ripple=(x,y,col,rad)=>{PX.ring(x,y,col,rad);PX.burst(x,y,col,10,160,3)};
    function killE(e){if(e.dead)return;e.dead=1;kills++;ult=Math.min(1,ult+1/(26+nE*.15));
      if(e.ty==='boom'){U.forEach(o=>{if(hyp(o.x-e.x,o.y-e.y)<40)o.dead=1});PX.burst(e.x,e.y,'#ff4d5e',20,200,4);PX.ring(e.x,e.y,'#ff4d5e',40)}
      else if(e.ty==='split'){for(let i=0;i<2;i++)mkE('mini',e.x+(i?8:-8),e.y-4)}
      if(R()<.5)PX.burst(e.x,e.y,'#ff9f80',4,100,2)}
    function hurtU(u,k){if(u.big){u.big-=k;if(u.big<=0)u.dead=1;return}u.hp-=k;if(u.hp<=0){u.dead=1;if(MOB.split&&!u.mini&&U.length<520)for(let i=0;i<2;i++)U.push({x:u.x+(i?6:-6),y:u.y-6,py:u.y,vx:(i?60:-60),sp:u.sp,hp:1,mini:1})}}
    function newU(x,y,o){return Object.assign({x,y,py:y,vx:0,sp:mSp*(.95+R()*.1),hp:mHp+(ultOn&&ultOn.id==='rage'?2:0),pc:CAN.pc||0,home:CAN.home||0,keep:CAN.bnc?1:0},o||{})}
    function shoot(){fireCnt++;const k=CAN.k;for(let i=0;i<k;i++){let x=cx,vx=0;if(CAN.fan)vx=(i-(k-1)/2)*80;else x=cx+(k>1?(i-(k-1)/2)*CAN.spr:(R()-.5)*CAN.spr);
      if(CAN.bnc)vx=((fireCnt+i)%2?1:-1)*CAN.bnc;
      const u=newU(x,556,{vx});if(CAN.fire&&fireCnt%CAN.fire===0)u.fire=1;if(CAN.ice&&(fireCnt+i)%CAN.ice===0)u.ice=1;if(CAN.luck&&R()<CAN.luck){u.big=3;PX.txt(x,540,'幸運！','#ffd166',12)}if(U.length<520)U.push(u)}
      if(CAN.zap&&fireCnt%CAN.zap===0)zap(cx,540,4,2*(1+.1*(lvC-1)))}
    /* 連鎖閃電：從 (x,y) 找最近的敵人一路跳 */
    function zap(x,y,hops,dmg){const pts=[[x,y]],hit=new Set();let px=x,py=y;
      for(let h=0;h<hops;h++){let best=null,bd=h?130:420;for(const e of E){if(e.dead||hit.has(e))continue;const d=hyp(e.x-px,e.y-py);if(d<bd){bd=d;best=e}}
        if(!best){if(!h&&BS.length){const b=BS[0];pts.push([b.x,b.y]);dmgBoss(b,dmg*1.5)}break}
        hit.add(best);pts.push([best.x,best.y]);px=best.x;py=best.y;best.hp-=dmg;if(best.hp<=0)killE(best);else best.fl=.15}
      if(pts.length>1){LZ.push({p:pts,l:.18});beep(1800,.04,'square',.03)}}
    function frz(x,y,r,t){E.forEach(e=>{if(!e.dead&&hyp(e.x-x,e.y-y)<r)e.fz=Math.max(e.fz||0,t)});PX.ring(x,y,'#9be7ff',r*.7)}
    function lob(){let t=null,bd=1e9;for(const e of E){if(e.dead||Math.abs(e.x-cx)>70||e.y>500)continue;const d=500-e.y;if(d<bd){bd=d;t=e}}
      let tx=cx,ty=260;if(t){tx=t.x;ty=t.y+20}else if(BS.length){tx=BS[0].x;ty=BS[0].y}else if(base)ty=90;else if(VT)ty=110;
      P.push({x:cx,y:540,x0:cx,y0:540,tx,ty,t:0,T:.55,r:44*(1+.06*(lvC-1)),own:'bomb'});beep(260,.06,'triangle',.04)}
    function launchCh(){champ={ty:CH.id,x:cx,y:540,t:0,jt:.9,hp:24*chM,st:0,py:540,tr:null};JOY.pop(`${CH.n} 出擊！`,'#ffd166',CH.d)}
    function useUlt(){if(ult<1||ultOn||phase!=='go')return false;ult=0;const T={rocket:1.6,gate:6+.5*(lvUl-1),rage:5+.4*(lvUl-1),ufo:4.5+.4*(lvUl-1),freeze:4+.4*(lvUl-1),tornado:4.5+.35*(lvUl-1)}[ULT.id];
      ultOn={id:ULT.id,t:T,T,acc:0,x:ULT.id==='tornado'?cx:20,y:520,dir:1};if(ULT.id==='freeze')frz(200,320,900,T);if(ULT.id==='gate')G.push({y:505,w:110,ph:0,sp:0,x:cx,op:['×3',3,0],tmp:1});say(ULT.n+'！','#b388ff',1.2);shake=.2;beep(330,.3,'triangle',.08);return true}
    function dmgBoss(b,v,push){if(b.arm>0){return 0}b.hp-=v;b.fl=.08;if(push)b.y=Math.max(88,b.y-push);return v}
    function targets(){const t=E.filter(e=>!e.dead);if(t.length)return t;if(BS.length)return BS;if(VT)return VT.filter(v=>v.hp>0);return[{x:200,y:50,base:1}]}
    function land(p){if(p.own==='rocket'){ripple(p.tx,p.ty,'#ff8a3c',p.r);shake=Math.max(shake,.12);
        E.forEach(e=>{if(!e.dead&&hyp(e.x-p.tx,e.y-p.ty)<p.r){if(e.ty==='giant'&&(e.hp-=5*ulM)>0)return;killE(e)}});
        BS.forEach(b=>{if(hyp(b.x-p.tx,b.y-p.ty)<p.r+b.r)dmgBoss(b,18*ulM)});if(VT)VT.forEach(v=>{if(v.hp>0&&hyp(v.x-p.tx,v.y-p.ty)<p.r+20)v.hp-=8*ulM});if(base&&p.ty<90)base.hp-=6*ulM}
      else if(p.own==='bomb'){const m=1+.1*(lvC-1);ripple(p.tx,p.ty,'#ffd166',p.r);PX.burst(p.tx,p.ty,'#ff8a3c',14,200,4);shake=Math.max(shake,.1);beep(90,.18,'sine',.07);
        E.forEach(e=>{if(!e.dead&&hyp(e.x-p.tx,e.y-p.ty)<p.r){if(e.ty==='giant'&&(e.hp-=5*m)>0)return;killE(e)}});
        BS.forEach(b=>{if(hyp(b.x-p.tx,b.y-p.ty)<p.r+b.r)dmgBoss(b,9*m)});if(VT)VT.forEach(v=>{if(v.hp>0&&hyp(v.x-p.tx,v.y-p.ty)<p.r+20)v.hp-=5*m});if(base&&p.ty<100)base.hp-=4*m}
      else{ripple(p.tx,p.ty,p.own==='rock'?'#c9a26a':'#ff5a3a',p.r);beep(140,.1,'sine',.05);U.forEach(u=>{if(!u.dead&&hyp(u.x-p.tx,u.y-p.ty)<p.r)hurtU(u,2)});if(champ&&hyp(champ.x-p.tx,champ.y-p.ty)<p.r+14)champ.hp-=4}}
    function aimUnits(){const c=U.filter(u=>u.y>160&&u.y<540);if(!c.length)return{x:cx,y:470};return pick(R,c)}
    function chBase(v){if(base)base.hp-=v;else if(VT){const t=VT.filter(q=>q.hp>0).sort((a,b)=>Math.abs(a.x-champ.x)-Math.abs(b.x-champ.x))[0];if(t)t.hp-=v}}
    function endStage(){if(stage<NS-1){phase='adv';adv=1.6;stage++;say(`推倒第 ${stage} 座！往前推進`,'#5ee07a',1.6);PX.burst(200,50,'#ffd98a',40,260,4);beep(523,.2,'sine',.07);[660,880].forEach((f,k)=>beep(f,.15,'sine',.06,k*.1))}else finish(true)}
    function finish(ok){if(fin)return;fin=true;let st=2;if(TY==='loot')st=VT.filter(v=>v.hp<=0).length>=4?3:2;else st=hp>=hp0*.6?3:2;
      let msg;if(ok){const coin=Math.round((18+nE*2.2)*(st===3?1.3:1)*(TY==='boss'?1.6:1))+coinsGot;s.coin+=coin;s.wins++;s.best=Math.max(s.best,n+1);
        const ch=crChest(s,n,st,TY==='boss');crSave(s);const nw=ch.filter(c=>c.nw);
        msg=`金幣 +${coin}・寶箱：${ch.map(c=>c.nw?`🆕${c.c.n}`:`${c.c.n}×${c.a}`).join('、')}`;if(nw.length)JOY.pop(`新卡片：${nw.map(c=>c.c.n).join('、')}`,CRRC[nw[0].c.r],'出戰前在配置畫面選用');
        A.end(ui,true,st,msg)}
      else{const coin=Math.round(5+nE*.6)+coinsGot;s.coin+=coin;crSave(s);A.end(ui,false,0,`拿到金幣 ${coin}。出戰前可以換砲台、兵種或升級卡片再來`,TY==='boss'?'頭目衝過防線了':TY==='loot'?'金庫沒搶夠':'敵人衝過太多了')}}
    function upd(dt){
      clock+=dt;shake=Math.max(0,shake-dt);if(banner&&(banner.l-=dt)<=0)banner=null;
      if(phase==='adv'){adv-=dt;U.forEach(u=>u.y-=400*dt);E.forEach(e=>{e.y-=300*dt});if(adv<=0){build(stage);phase='go'}return}
      if(A.ptr.down&&!noFire&&(fire-=dt)<=0){fire=CAN.rate*MOB.rm*(1-.08*pk('rate'))*Math.pow(.97,lvC-1)/(ultOn&&ultOn.id==='rage'?2.5:1);shoot();if(CAN.burst)fire*=fireCnt%CAN.burst===0?5:.5}
      if(A.ptr.down&&!noFire&&CAN.bomb&&(bombT-=dt)<=0){bombT=CAN.bomb*Math.pow(.97,lvC-1);lob()}
      LZ.forEach(z=>z.l-=dt);LZ=LZ.filter(z=>z.l>0);
      if(A.ptr.down&&!noFire&&!champ)chg+=dt/(6-pk('charge'));if(chg>=1){chg=0;launchCh()}
      /* 門 */
      G.forEach(g=>{if(g.tmp)g.x=cx;else g.x=200+Math.sin(A.t*g.sp+g.ph)*(200-g.w/2-10);g.gold=Math.max(0,(g.gold||0)-dt);if(g.flip&&(g.ft-=dt)<=0){g.ft=2.5;g.op=g.op[2]<0?['×2',2,0]:['-3',1,-3];beep(520,0.05,'square',0.03)}});
      if((goldT-=dt)<=0){goldT=8+R()*5-pk('goldg')*1.5;const pos=G.filter(g=>g.op[2]>=0&&!g.sh&&!g.giant&&!g.fire&&!g.chain&&!g.tmp);if(pos.length){const g=pick(R,pos);g.gold=4;PX.txt(g.x,g.y-34,'黃金門 ×5！','#ffd166',22);beep(1175,0.12,'sine',0.06)}}
      O.forEach(o=>{if(o.k==='mwall')o.x=clamp(o.x0+Math.sin(A.t*.9+o.ph)*70,10,390-o.w);if(o.k==='blade')o.a+=o.sp*dt});
      /* 敵兵出現 */
      if(TY==='def'&&(surge-=dt)<=0){surge=10;const k=8+Math.round(nE/5);for(let i=0;i<k;i++)mkE(i===0&&n>=5?'giant':'',60+R()*280,40-R()*30);say('一大波敵軍！','#ff6f61',1.2)}
      if((es-=dt)<=0){es=1/erate;spawnE()}
      MK.forEach(m=>{if((m.t-=dt)<=0){for(let i=0;i<4;i++)mkE('para',m.x+(i%2?10:-10),m.y+(i>1?10:-10),{drop:.5});m.dead=1}});MK=MK.filter(m=>!m.dead);
      /* 小兵移動、門、障礙 */
      const add=[];const rg=ultOn&&ultOn.id==='rage';
      for(const u of U){if(u.dead)continue;u.py=u.y;u.y-=u.sp*(u.fast?1.45:1)*(rg?1.15:1)*dt;if(u.home){if((u.ht=(u.ht||0)-dt)<=0){u.ht=.25;let bt=null,bd=1e9;for(const e of E){if(e.dead||e.y>u.y+10)continue;const d=Math.abs(e.x-u.x)+(u.y-e.y)*.6;if(d<bd){bd=d;bt=e}}u.tg=bt}if(u.tg&&!u.tg.dead)u.x+=clamp(u.tg.x-u.x,-190*dt,190*dt)}
        u.x+=u.vx*dt;if(!u.keep)u.vx*=Math.pow(.45,dt);if(u.x<8){u.x=8;u.vx=Math.abs(u.vx)}if(u.x>392){u.x=392;u.vx=-Math.abs(u.vx)}
        for(const g of G){if(g.dead||!(u.py>g.y&&u.y<=g.y&&Math.abs(u.x-g.x)<g.w/2))continue;const [,m,a]=g.op;
          if(g.chain){g.got++;u.dead=1;PX.burst(g.x,g.y,'#ffd166',2,80,2);if(g.got>=g.need){g.dead=1;const k=Math.min(80,g.need*2);for(let i=0;i<k;i++)add.push(newU(clamp(g.x+(R()-.5)*60,10,390),g.y-6-R()*20,{vx:(R()-.5)*120}));coinsGot+=8+Math.round(nE/4);PX.txt(g.x,g.y-30,`寶箱爆開！+${k} 人`,'#ffd166',18);beep(1319,.15,'sine',.07)}break}
          if(g.giant){u.big=3;continue}if(g.fire){u.fire=1;continue}if(g.sh){u.hp+=1;u.shd=1;continue}
          if(g.div){if(R()<.5)u.dead=1;continue}
          if(a<0){if(R()<0.6)u.dead=1;continue}
          const c=Math.min((g.gold>0?4:m-1+a)+(R()<.15*pk('gate')?1:0),U.length+add.length<500?99:0);for(let i=0;i<c;i++)add.push(newU(clamp(u.x+(R()-0.5)*40,10,390),u.y-4-R()*10,{vx:u.keep?-u.vx:u.vx+(R()-.5)*40,fire:u.fire,fast:u.fast,hp:u.hp,mini:u.mini,ice:u.ice,pc:u.pc}))}
        if(u.dead)continue;
        for(const o of O){if(o.k==='wall'||o.k==='mwall'){if(u.x>o.x-2&&u.x<o.x+o.w+2&&u.y<o.y+o.h&&u.y>o.y-6){u.y=o.y+o.h;u.vx=(u.x<o.x+o.w/2?-1:1)*240}}
          else if(o.k==='pad'){if(!u.fast&&u.x>o.x&&u.x<o.x+o.w&&u.y>o.y&&u.y<o.y+o.h){u.fast=1}}
          else if(o.k==='bump'){const dx=u.x-o.x,dy=u.y-o.y,d=Math.hypot(dx,dy);if(d<o.r+4&&d>0){const nx=dx/d,ny=dy/d;u.x=o.x+nx*(o.r+4);u.y=o.y+ny*(o.r+4);u.vx+=nx*260+(Math.abs(nx)<.2?(R()<.5?-150:150):0);o.hit=.12}}
          else if(o.k==='blade'){const ca=Math.cos(o.a)*o.L,sa=Math.sin(o.a)*o.L,px=u.x-(o.x-ca),py=u.y-(o.y-sa),L2=4*o.L*o.L,tt=clamp((px*2*ca+py*2*sa)/L2,0,1),qx=o.x-ca+2*ca*tt-u.x,qy=o.y-sa+2*sa*tt-u.y;if(qx*qx+qy*qy<36){if(u.big){u.big--;u.vx+=(R()-.5)*300;if(u.big<=0)u.dead=1}else{u.dead=1;if(R()<.3)PX.burst(u.x,u.y,'#e8f4ff',3,90,2)}}}}
        if(u.dead)continue;
        const bd=(u.big?3:1)*mDmg;
        if(base&&u.y<74){u.dead=1;base.hp-=bd;if(u.big)PX.burst(u.x,70,'#ffd98a',10,140,3);else if(R()<.3)PX.burst(u.x,70,'#ffb0a6',3,90,2)}
        else if(VT&&u.y<118){const v=VT.find(q=>q.hp>0&&Math.abs(q.x-u.x)<26&&u.y<q.y+22);if(v){u.dead=1;v.hp-=bd;if(R()<.3)PX.burst(u.x,v.y+16,'#ffd166',3,90,2);if(v.hp<=0){coinsGot+=6+Math.round(nE/5);PX.burst(v.x,v.y,'#ffd166',30,220,4);PX.txt(v.x,v.y-30,'金庫破了！','#ffd166',16);beep(1175,.15,'sine',.07);shake=.2}}else if(u.y<40)u.dead=1}
        else if(u.y<20)u.dead=1;
        for(const b of BS){if(!u.dead&&Math.abs(u.x-b.x)<b.r&&Math.abs(u.y-b.y)<b.r){u.dead=1;if(dmgBoss(b,bd,u.big?1.2:.3)===0)PX.burst(u.x,u.y,'#dfe8ff',2,80,2)}}}
      U=U.concat(add);
      /* 敵兵 */
      const esp=45+nC*0.8;
      for(const e of E){if(e.dead)continue;e.t+=dt;let sp=esp*ESP[e.ty];if(e.drop>0){e.drop-=dt;sp=0}e.fl=Math.max(0,(e.fl||0)-dt);const fz=e.fz>0;if(fz){e.fz-=dt;sp*=.15}
        if(e.ty==='archer'&&e.y>=200&&e.shots<3&&!fz){sp=0;if((e.at-=dt)<=0){e.at=2.2;e.shots++;const t=aimUnits();P.push({x:e.x,y:e.y,x0:e.x,y0:e.y,tx:t.x,ty:t.y,t:0,T:.9,r:22,own:'rock'})}}
        if(e.ty==='rider'&&!fz)e.x=clamp(e.x+Math.sin(e.t*3)*110*dt,14,386);
        if(e.ty==='heal'&&(e.ht-=dt)<=0){e.ht=2.2;let h=0;E.forEach(o=>{if(o!==e&&!o.dead&&hyp(o.x-e.x,o.y-e.y)<70&&o.hp<EH[o.ty]){o.hp=Math.min(EH[o.ty],o.hp+2);h=1}});if(h)PX.ring(e.x,e.y,'#5ee07a',70)}
        if(e.push>0){e.push-=dt;sp=-60}
        e.y+=sp*dt;if(e.y>590){e.dead=1;hp-=e.ty==='giant'?3:1;shake=.15;beep(150,0.1,'sine',0.05)}}
      for(const e of E){if(e.dead||e.drop>0)continue;const hr0=e.ty==='giant'?14:e.ty==='shield'?5:e.ty==='mini'?1:3;for(const u of U){if(u.dead||u.lh===e)continue;const hr=(u.big?14:7)+hr0;
        if(Math.abs(u.x-e.x)<hr&&Math.abs(u.y-e.y)<hr){if(MOB.dodge&&!u.big&&!u.dg&&R()<MOB.dodge){u.dg=1;continue}
          if(u.ice){u.ice=0;frz(e.x,e.y,44,2.5)}
          if(u.pc>0&&!u.big){u.lh=e;u.pc--;e.hp-=1;e.fl=.12;if(u.pc<=0)u.dead=1;if(e.hp<=0){killE(e);break}continue}
          e.hp-=u.big?2:1;if(u.fire)E.forEach(o=>{if(!o.dead&&o!==e&&hyp(o.x-e.x,o.y-e.y)<24&&o.ty!=='giant'){killE(o);PX.burst(o.x,o.y,'#ff8a3c',3,80,2)}});
          hurtU(u,u.big?1:(e.ty==='giant'||e.ty==='shield'?u.hp:1));if(e.hp<=0){killE(e);break}}}}
      /* 砲塔 */
      if(base&&base.tur&&(base.tt=(base.tt==null?base.tur:base.tt)-dt)<=0){base.tt=Math.max(1.3,base.tur-nE*.015);[112,288].forEach((tx,k)=>{if(k===1&&n<45&&R()<.5)return;const t=aimUnits();P.push({x:tx,y:40,x0:tx,y0:40,tx:t.x,ty:t.y,t:0,T:1.1,r:24,own:'tur'})});beep(98,.12,'sawtooth',.04)}
      /* 頭目 */
      for(const b of BS){b.t+=dt;b.fl=Math.max(0,(b.fl||0)-dt);b.arm=Math.max(0,b.arm-dt);const spd=b.sp*.8*(1+nC*.006)*(b.arm>0?.3:1)*(ultOn&&ultOn.id==='freeze'?.25:1);
        if(b.sk==='breath'||b.sk==='summon')b.x=200+Math.sin(b.t*.5)*120;b.y+=spd*dt;
        if((b.cd-=dt)<=0){
          if(b.sk==='stomp'){b.cd=4;ripple(b.x,b.y+10,'#c9a26a',85);shake=.3;U.forEach(u=>{if(!u.dead&&hyp(u.x-b.x,u.y-b.y)<85)hurtU(u,2)});beep(80,.3,'sine',.08)}
          else if(b.sk==='summon'){b.cd=3.5;for(let i=0;i<4;i++)mkE(i===0&&n>=19?'shield':'',b.x-24+i*16,b.y+24);PX.ring(b.x,b.y,'#b388ff',50);if(b.t>6&&R()<.5){b.t0=b.x;b.t+=Math.PI}}
          else if(b.sk==='armor'){b.cd=6;b.arm=2.5;say('鐵甲開啟！先別浪費小兵','#c9d6e8',1)}
          else if(b.sk==='breath'){b.cd=5;b.brx=b.x;b.brt=1}
          else b.cd=99}
        if(b.brt>0){b.brt-=dt;if(b.brt<=0){b.brf=.5;shake=.25;beep(120,.35,'sawtooth',.06)}}
        if(b.brf>0){b.brf-=dt;U.forEach(u=>{if(!u.dead&&Math.abs(u.x-b.brx)<26&&u.y>b.y)hurtU(u,9)});if(champ&&Math.abs(champ.x-b.brx)<30)champ.hp-=20*dt}
        if(b.sk==='mirror'&&!b.split&&b.hp<b.max/2){b.split=1;const h=b.hp/2;b.hp=h;const b2={...b,x:clamp(b.x+70,40,360),hp:h,t:b.t+Math.PI};b.x=clamp(b.x-70,40,360);BS.push(b2);say('鏡子魔分裂了！','#3ad0c8',1.2);ripple(b.x,b.y,'#3ad0c8',60)}
        if(b.y>=560){hp=0}}
      for(let i=BS.length-1;i>=0;i--)if(BS[i].hp<=0){const b=BS[i];PX.burst(b.x,b.y,b.c,50,280,5);PX.ring(b.x,b.y,'#ffd166',90);shake=.4;BS.splice(i,1)}
      /* 冠軍 */
      if(champ){const c=champ;c.t+=dt;c.py=c.y;const sp={jump:150,wall:70,clone:170,gun:85}[c.ty];let stop=false;
        for(const b of BS)if(Math.abs(b.x-c.x)<b.r+18&&Math.abs(b.y-c.y)<b.r+18){if(c.ty==='wall'){dmgBoss(b,26*chM*dt,8*dt);c.hp-=5*dt;stop=true}else{dmgBoss(b,30*chM,14);PX.burst(c.x,c.y,'#ffd166',30,240,4);champ=null;break}}
        if(champ){if(!stop)c.y-=sp*dt;
          if(c.ty==='jump'&&(c.jt-=dt)<=0){c.jt=.9;E.forEach(e=>{if(!e.dead&&hyp(e.x-c.x,e.y-c.y)<60*Math.sqrt(chM)){if(e.ty==='giant'&&(e.hp-=4*chM)>0)return;killE(e)}});PX.ring(c.x,c.y,'#ffd166',60);PX.burst(c.x,c.y+10,'#c9a26a',14,160,3);beep(110,0.15,'sine',0.06)}
          if(c.ty==='wall')E.forEach(e=>{if(!e.dead&&Math.abs(e.x-c.x)<46&&e.y<c.y&&c.y-e.y<34){e.y=c.y-34;e.hp-=dt*3*chM;if(e.ty==='giant')c.hp-=dt*3;if(e.hp<=0)killE(e)}});
          if(c.ty==='clone')for(const g of G){if(c.py>g.y&&c.y<=g.y&&Math.abs(c.x-g.x)<g.w/2&&g.op[2]>=0){const k=clamp(g.op[1]-1+g.op[2],2,10);for(let i=0;i<k;i++)U.push(newU(clamp(c.x+(R()-.5)*50,10,390),c.y-6,{big:2,vx:(R()-.5)*90}));PX.txt(g.x,g.y-24,`分身 ×${k}`,'#b388ff',16)}}
          if(c.ty==='gun'&&(c.st-=dt)<=0){c.st=.28/Math.sqrt(chM);let best=null,bd=260;E.forEach(e=>{if(!e.dead){const d=hyp(e.x-c.x,e.y-c.y);if(d<bd){bd=d;best=e}}});BS.forEach(b=>{const d=hyp(b.x-c.x,b.y-c.y)-b.r;if(d<bd){bd=d;best=b}});
            if(best){c.tr={x:best.x,y:best.y,l:.08};if(BS.includes(best))dmgBoss(best,2.4*chM);else{best.hp-=1*chM;if(best.hp<=0)killE(best)}beep(1500,.02,'square',.02)}}
          if(c.ty!=='wall')E.forEach(e=>{if(!e.dead&&Math.abs(e.x-c.x)<28&&Math.abs(e.y-c.y)<28){if(e.ty==='giant'){e.hp-=3;if(e.hp<=0)killE(e)}else killE(e)}});
          if(c.tr&&(c.tr.l-=dt)<=0)c.tr=null;
          if(c.hp<=0){PX.burst(c.x,c.y,'#c9d6e8',20,200,3);champ=null}
          else if(c.y<(base?74:VT?112:30)){chBase({jump:15,wall:20,clone:10,gun:12}[c.ty]*chM);PX.burst(c.x,70,'#ffd166',30,240,4);shake=.25;champ=null}}}
      /* 大招 */
      if(ultOn){const u=ultOn;u.t-=dt;
        if(u.id==='rocket'&&(u.acc-=dt)<=0){u.acc=1.6/(10+lvUl*1.5);const T=targets(),t=pick(R,T);P.push({x:t.x-70+R()*140,y:-30,x0:0,y0:-30,tx:t.x+(R()-.5)*16,ty:t.y,t:0,T:.45,r:30*Math.sqrt(ulM),own:'rocket'});P[P.length-1].x0=P[P.length-1].x}
        if(u.id==='ufo'){u.x+=170*u.dir*dt;if(u.x>380||u.x<20)u.dir*=-1;u.y=260;
          E.forEach(e=>{if(!e.dead&&Math.abs(e.x-u.x)<34&&e.y>120&&e.y<470){if(e.ty==='giant'){e.hp-=6*dt*ulM;if(e.hp<=0)killE(e)}else{killE(e);PX.burst(e.x,e.y,'#9be7ff',3,60,2)}}});BS.forEach(b=>{if(Math.abs(b.x-u.x)<50)dmgBoss(b,26*dt*ulM)})}
        if(u.id==='freeze')E.forEach(e=>{if(!e.dead)e.fz=Math.max(e.fz||0,.3)});
        if(u.id==='tornado'){u.y=Math.max(60,u.y-95*dt);u.x+=clamp(cx-u.x,-120*dt,120*dt);
          E.forEach(e=>{if(e.dead)return;const d=hyp(e.x-u.x,e.y-u.y);if(d<46){if(e.ty==='giant'){e.hp-=7*dt*ulM;e.y-=40*dt;if(e.hp<=0)killE(e)}else{killE(e);PX.burst(e.x,e.y,'#dfeaf7',3,90,2)}}else if(d<90){e.x+=clamp(u.x-e.x,-60*dt,60*dt)}});
          BS.forEach(b=>{if(hyp(b.x-u.x,b.y-u.y)<b.r+40){dmgBoss(b,22*dt*ulM,30*dt)}});
          if(u.y<=100){if(base)base.hp-=14*ulM;if(VT)VT.forEach(v=>{if(v.hp>0&&Math.abs(v.x-u.x)<50)v.hp-=10*ulM});PX.burst(u.x,u.y,'#dfeaf7',30,240,4);shake=.25;u.t=0}}
        if(u.t<=0){if(u.id==='gate')G=G.filter(g=>!g.tmp);ultOn=null}}
      /* 投射物 */
      for(const p of P){p.t+=dt;const k=Math.min(1,p.t/p.T);p.x=p.x0+(p.tx-p.x0)*k;p.y=p.y0+(p.ty-p.y0)*k-(p.own==='rocket'?0:Math.sin(k*Math.PI)*60);if(k>=1){p.dead=1;land(p)}}
      P=P.filter(p=>!p.dead);U=U.filter(u=>!u.dead);E=E.filter(e=>!e.dead);
      /* 勝負 */
      if(base&&base.hp<=base.max*.5&&!base.ct){base.ct=1;const k=10+Math.round(nE/4);for(let i=0;i<k;i++)mkE('',40+R()*320,60-R()*40);if(n>=5)mkE('giant',200,60);say('敵方反攻！','#ff6f61',1.4);beep(110,.3,'sawtooth',.06)}
      if(hp<=0)return finish(false);
      if(base&&base.hp<=0)return endStage();
      if(TY==='boss'&&!BS.length)return finish(true);
      if(TY==='def'&&clock>=DT)return finish(true);
      if(TY==='loot'){const br=VT.filter(v=>v.hp<=0).length;if(br===VT.length)return finish(true);if(clock>=LT)return br>=2?finish(true):finish(false)}
    }
    const A=arena(el,{
      /* v98：改成相對拖曳——手指可以放在畫面任何地方（例如砲台下方），往左右滑多少砲台就跟著移多少，不會擋到前面的戰場 */
      move(x){if(!noFire)cx=clamp(ac0+(x-ax)*1.25,30,370)},
      down(x,y){if(hyp(x-368,y-560)<30){noFire=true;if(useUlt()){}else beep(200,.05);return}noFire=false;ax=x;ac0=cx},
      up(){noFire=false},
      update:upd,
      draw(c){if(GX12.on()){GX12.crowd(c,A,{x:XA,n,TY,U,E,G,O,P,MK,BS,VT,base,champ,ultOn,LZ,cx,shake,stage,NS,clock,DT,LT,CAN,MOB,noFire,phase,hp,CHN:CH.n,chg,ult,ULT,banner,chH:24*chM,BN:CRB[Math.floor(n/10)%CRB.length].n});return}c.save();if(shake>0)c.translate((Math.random()-.5)*8*shake,(Math.random()-.5)*8*shake);
        D.rr(c,0,0,400,640,0,'#13213a');c.fillStyle='#06101c38';c.fillRect(0,-300,400,940);
        const fl=Math.sin(A.t*5),col=base?base.col:'#9a3f55';
        /* 上方：基地／傳送門／金庫／頭目城 */
        if(base||TY==='boss'){[112,288].forEach(tx=>{D.rr(c,tx-18,2,36,66,6,shade(col,-.2));for(let k=0;k<3;k++)D.rr(c,tx-18+k*13,-4,10,10,2,shade(col,-.2));D.rr(c,tx-5,22,10,14,5,'#2a0f14');
            if(base&&base.tur){D.rr(c,tx-6,34,12,20,4,'#3a3a44');D.ci(c,tx,36,9,'#5a5a66');if(base.tt<.4)SP.glow(c,tx,56,14,'#ff8a3c',.8)}
            D.ln(c,tx,-4,tx,-22,2,'#c9d6e8');SP.poly(c,[[tx,-22],[tx+16,-18+fl*2],[tx,-13]],'#ff6f61')});
          D.rr(c,126,14,148,52,6,col);for(let k=0;k<7;k++)D.rr(c,128+k*20,7,12,10,2,col);
          c.fillStyle='#2a0f14';c.beginPath();c.moveTo(184,66);c.lineTo(184,48);c.arc(200,48,16,Math.PI,0);c.lineTo(216,66);c.fill();for(let k=0;k<4;k++)D.ln(c,188+k*8,40,188+k*8,66,2,'#6b5a44');
          if(base){D.rr(c,140,70,120,12,6,'#0a1222');D.bar(c,142,72,116,8,base.hp/base.max,'#ff6f61');D.tx(c,NS>1?`敵方基地 ${stage+1}/${NS}`:'敵方基地',200,28,12,'#ffe1d6');
            if(NS>1)for(let i=0;i<NS;i++)D.ci(c,180+i*20-(NS-1)*10+10-10,92,5,i<stage?'#5ee07a':i===stage?'#ffd166':'#3a4a66')}}
        if(TY==='def'){const a=A.t*2;c.save();c.translate(200,40);for(let i=0;i<3;i++){c.rotate(a*.3+i);c.strokeStyle=['#b388ff','#ff5aa8','#7a4aff'][i];c.lineWidth=5;c.beginPath();c.ellipse(0,0,90-i*20,26-i*6,0,0,5);c.stroke()}c.restore();SP.glow(c,200,40,50,'#b388ff',.5);
          D.rr(c,110,74,180,12,6,'#0a1222');D.bar(c,112,76,176,8,Math.min(1,clock/DT),'#5ee07a');D.tx(c,`撐住！還有 ${Math.max(0,Math.ceil(DT-clock))} 秒`,200,100,13,'#e0ffe8')}
        if(VT){VT.forEach(v=>{if(v.hp<=0){D.rr(c,v.x-22,v.y+4,44,16,4,'#5a4a2a');return}D.rr(c,v.x-22,v.y-18,44,40,6,'#c89a2a');D.rr(c,v.x-22,v.y-18,44,10,4,'#ffd166');D.ci(c,v.x,v.y+4,7,'#5a3a10');D.ci(c,v.x,v.y+4,3,'#ffd166');D.bar(c,v.x-20,v.y+26,40,5,v.hp/v.max,'#ffd166')});
          D.rr(c,110,12,180,12,6,'#0a1222');D.bar(c,112,14,176,8,Math.max(0,1-clock/LT),'#ffd166');D.tx(c,`掠奪時間 ${Math.max(0,Math.ceil(LT-clock))} 秒・已破 ${VT.filter(v=>v.hp<=0).length}/5`,200,38,12,'#fff3c4')}
        /* 瞄準線：手指不用蓋在砲台上也看得到往哪射 */
        if(phase==='go'){c.save();c.globalAlpha=A.ptr.down&&!noFire?.45:.2;c.setLineDash([4,10]);c.lineDashOffset=-A.t*60;D.ln(c,cx,530,cx,130,2,'#fff3b0');c.setLineDash([]);
          if(CAN.bnc||CAN.fan){c.globalAlpha*=.6;D.ln(c,cx,530,cx-110,330,2,'#fff3b0');D.ln(c,cx,530,cx+110,330,2,'#fff3b0')}c.restore();
          SP.poly(c,[[cx-7,122],[cx+7,122],[cx,132]],'#fff3b0aa')}
        /* 障礙 */
        O.forEach(o=>{if(o.k==='wall'||o.k==='mwall'){D.rr(c,o.x,o.y,o.w,o.h,4,o.k==='mwall'?'#7a6a9a':'#8a8a96');for(let i=6;i<o.w-4;i+=14)D.rr(c,o.x+i,o.y+3,10,4,2,'#00000033')}
          else if(o.k==='pad'){c.save();c.globalAlpha=.55;D.rr(c,o.x,o.y,o.w,o.h,8,'#3ad0ff');c.restore();for(let i=0;i<3;i++){const yy=o.y+o.h-6-((A.t*40+i*10)%(o.h-4));SP.poly(c,[[o.x+o.w/2-12,yy+5],[o.x+o.w/2,yy-3],[o.x+o.w/2+12,yy+5]],'#e0faff')}}
          else if(o.k==='bump'){o.hit=Math.max(0,(o.hit||0)-1/60);D.ci(c,o.x,o.y,o.r+(o.hit?3:0),'#ff9f40');D.ci(c,o.x,o.y,o.r*.5,'#ffe0a0')}
          else{const ca=Math.cos(o.a)*o.L,sa=Math.sin(o.a)*o.L;D.ln(c,o.x-ca,o.y-sa,o.x+ca,o.y+sa,7,'#c9d6e8');D.ln(c,o.x-ca,o.y-sa,o.x+ca,o.y+sa,2,'#ffffff');D.ci(c,o.x,o.y,8,'#5a6a80')}});
        /* 門 */
        G.forEach(g=>{if(g.dead)return;const neg=g.op[2]<0,gd=g.gold>0,colg=g.tmp?'#b388ff':gd?'#ffd166':neg?'#ff4d5e':g.sh?'#3ad0ff':g.chain?'#ffb347':'#7dff8a',L=g.x-g.w/2,Rr=g.x+g.w/2;
          c.save();c.globalAlpha=.28+.1*Math.sin(A.t*6+g.ph);const gg=c.createLinearGradient(0,g.y-18,0,g.y+18);gg.addColorStop(0,colg+'00');gg.addColorStop(.5,colg);gg.addColorStop(1,colg+'00');c.fillStyle=gg;c.fillRect(L,g.y-18,g.w,36);c.restore();
          [L,Rr].forEach(px=>{D.rr(c,px-5,g.y-20,10,40,4,'#c9d6e8');D.ci(c,px,g.y-22,6,colg)});
          D.rr(c,g.x-28,g.y-13,56,26,9,g.tmp?'#7a4aff':g.fire?'#ff6a1a':g.giant?'#8a4fff':g.sh?'#1a8ac8':g.chain?'#c87a1a':gd?'#e0a400':neg?'#c1121f':'#3f9f3a');
          const lb=g.chain?`${g.got}/${g.need}`:gd?'×5':g.op[0];c.save();c.font=`900 ${lb.length>3?13:17}px -apple-system,system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#0a1222';c.strokeText(lb,g.x,g.y+1);c.fillStyle='#fff';c.fillText(lb,g.x,g.y+1);c.restore();
          if(g.chain)D.tx(c,'🔒',g.x,g.y-24,12,'#fff')});
        /* 頭目 */
        BS.forEach(b=>{SP.shadow(c,b.x,b.y+b.r,b.r,8,.45);if(b.brt>0){c.save();c.globalAlpha=.25+.2*Math.sin(A.t*30);c.fillStyle='#ff4d2a';c.fillRect(b.brx-26,b.y,52,640-b.y);c.restore()}
          if(b.brf>0){const g2=c.createLinearGradient(0,b.y,0,640);g2.addColorStop(0,'#fff3b0');g2.addColorStop(1,'#ff4d2a00');c.fillStyle=g2;c.fillRect(b.brx-24,b.y,48,640-b.y)}
          SP.monster(c,b.x,b.y,b.r*1.15,b.fl>0?'#ffffff':b.c,A.t,{mood:'angry'});if(b.arm>0){c.save();c.globalAlpha=.6;c.strokeStyle='#dfe8ff';c.lineWidth=5;c.beginPath();c.arc(b.x,b.y,b.r+8,0,7);c.stroke();c.restore()}
          D.bar(c,b.x-36,b.y-b.r-18,72,7,b.hp/b.max,'#ff5a6e')});
        if(BS.length||TY==='boss'){const b0=CRB[Math.floor(n/10)%CRB.length],th=BS.reduce((a,b)=>a+Math.max(0,b.hp),0),tm=BS.length?BS[0].max*(BS[0].split?1:1):1;D.rr(c,60,96,280,14,7,'#0a1222');D.bar(c,62,98,276,10,BS.length?th/tm:0,'#ff5a6e');D.tx(c,b0.n,200,118,12,'#ffd0d6');
          c.save();c.globalAlpha=.25;c.setLineDash([6,6]);D.ln(c,0,560,400,560,2,'#ff5a6e');c.restore()}
        /* 投射物 */
        P.forEach(p=>{c.save();c.globalAlpha=.35;c.strokeStyle=p.own==='rocket'?'#ff8a3c':p.own==='bomb'?'#ffd166':'#ff5a6e';c.lineWidth=2;c.beginPath();c.arc(p.tx,p.ty,p.r*(1-Math.min(1,p.t/p.T)*.4),0,7);c.stroke();c.restore();
          if(p.own==='rocket'){D.ln(c,p.x,p.y,p.x-(p.tx-p.x0)*.08,p.y-30,4,'#ffd166');D.ci(c,p.x,p.y,6,'#ff6a1a')}else if(p.own==='bomb'){D.ci(c,p.x,p.y,8,'#2b3550');D.ln(c,p.x+4,p.y-6,p.x+8,p.y-11,2,'#c0874a');D.ci(c,p.x+8,p.y-12,2.5+Math.random()*1.5,'#ffd166')}else D.ci(c,p.x,p.y,p.own==='rock'?5:7,p.own==='rock'?'#a08060':'#3a3a44')});
        /* 小兵 */
        const many=U.length>60,lk=window.LK||{};
        U.forEach((u,i)=>{const ph=((A.t*9+i)|0)%2;
          if(u.big){SP.glow(c,u.x,u.y,18,'#ffd98a',.5);FIG(c,u.x,u.y+12,30,'ME',{pose:'walk',ph:((A.t*8)|0)%2,cy:A.t*1.6});return}
          if(MOB.id==='jelly'){SP.blob(c,u.x,u.y,u.mini?4:6,u.fire?'#ff8a3c':'#5ee07a',{kind:'slime'})}
          else if(MOB.id==='box'){FIG(c,u.x,u.y+8,19,CRU[i%3],{pose:'walk',ph,noShadow:many});D.rr(c,u.x-6,u.y-9,12,11,2,'#c8a070');D.ci(c,u.x-2,u.y-5,1.2,'#2a1a10');D.ci(c,u.x+2,u.y-5,1.2,'#2a1a10')}
          else if(MOB.id==='ninja')FIG(c,u.x,u.y+8,18,lk.rogue||CRU[0],{pose:'walk',ph,noShadow:many});
          else if(MOB.id==='knight')FIG(c,u.x,u.y+9,22,lk.knight||CRU[0],{pose:'walk',ph,noShadow:many});
          else FIG(c,u.x,u.y+8,many?16:19,CRU[i%3],{pose:'walk',ph,noShadow:many});
          if(u.ice)D.ci(c,u.x,u.y-1,5,'#9be7ffaa');if(u.pc>0)D.ln(c,u.x,u.y+6,u.x,u.y+16,3,'#dfeaf7aa');if(u.home&&u.tg&&!u.tg.dead)D.ci(c,u.x,u.y-10,2,'#b388ff');
          if(u.shd)D.ci(c,u.x+6,u.y-2,2.5,'#3ad0ff');if(u.fire)D.ci(c,u.x,u.y-7,2.5,'#ff8a3c')});
        /* 敵兵 */
        MK.forEach(m=>{c.save();c.globalAlpha=.5+.4*Math.sin(A.t*20);c.strokeStyle='#ff5a6e';c.lineWidth=2;c.beginPath();c.arc(m.x,m.y,18,0,7);c.stroke();c.restore()});
        /* v98：敵人放大＋腳下紅圈，一眼分得出敵我 */
        c.save();c.fillStyle='#ff2a4466';c.beginPath();E.forEach(e=>{const r=e.ty==='giant'?24:e.ty==='mini'?8:13;c.moveTo(e.x+r,e.y+r*.75);c.ellipse(e.x,e.y+r*.75,r,r*.35,0,0,7)});c.fill();c.restore();
        E.forEach(e=>{const by=e.y+Math.sin(A.t*14+e.x)*1.2;
          if(e.drop>0){c.save();c.fillStyle='#f4f4f4';c.beginPath();c.arc(e.x,by-14,11,Math.PI,0);c.fill();c.restore();D.ln(c,e.x-10,by-14,e.x,by-4,1,'#c9d6e8');D.ln(c,e.x+10,by-14,e.x,by-4,1,'#c9d6e8')}
          if(e.ty==='giant'){SP.blob(c,e.x,e.y,25,e.fl>0?'#ffffff':'#8c1a3a',{kind:'goblin'});c.save();c.font='900 14px -apple-system,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#0a1222';c.strokeText(Math.ceil(e.hp),e.x,e.y-34);c.fillStyle='#fff';c.fillText(Math.ceil(e.hp),e.x,e.y-34);c.restore();if(e.fz>0)D.ci(c,e.x,e.y,27,'#9be7ff55');return}
          if(e.ty==='split'||e.ty==='mini'){SP.blob(c,e.x,by,e.ty==='mini'?7:13,'#b05aff',{kind:'slime'});if(e.fz>0)D.ci(c,e.x,by,14,'#9be7ff55');return}
          if(e.ty==='rider')SP.shadow(c,e.x,by+11,15,4,.4),D.rr(c,e.x-14,by+3,28,10,4,'#7a4a2a');
          SP.blob(c,e.x,by,e.ty==='shield'?13:e.ty==='heal'?12:11,e.fl>0?'#ffffff':e.ty==='shield'?'#7d8aa0':e.ty==='run'?'#ffd447':e.ty==='boom'?'#ff4d5e':e.ty==='heal'?'#3ab070':e.ty==='rider'?'#ff9f40':e.ty==='archer'?'#a07a4a':e.ty==='para'?'#5a8ad8':'#ff6f61',{kind:'goblin'});
          if(e.ty==='shield')D.rr(c,e.x-13,e.y+3,26,12,4,'#c9d2de');if(e.ty==='boom'&&Math.sin(A.t*12)>0)D.ci(c,e.x,e.y-15,4,'#fff');if(e.fz>0){c.save();c.globalAlpha=.5;D.ci(c,e.x,by,14,'#bfefff');c.restore()}
          if(e.ty==='heal'){D.rr(c,e.x-2,e.y-24,4,12,1,'#e0ffe8');D.rr(c,e.x-6,e.y-20,12,4,1,'#e0ffe8')}if(e.ty==='archer'&&e.y>=200&&e.shots<3)D.ln(c,e.x+8,e.y-2,e.x+15,e.y-15,3,'#5a3a1a')});
        /* 閃電 */
        LZ.forEach(z=>{c.save();c.globalAlpha=Math.min(1,z.l*8);c.lineJoin='round';[[6,'#7ab8ff'],[2.5,'#ffffff']].forEach(([w,cl])=>{c.beginPath();z.p.forEach(([x,y],k)=>{if(!k)return c.moveTo(x,y);const [x0,y0]=z.p[k-1];c.lineTo((x0+x)/2+(Math.random()-.5)*16,(y0+y)/2+(Math.random()-.5)*16);c.lineTo(x,y)});c.lineWidth=w;c.strokeStyle=cl;c.stroke()});c.restore()});
        /* 冠軍 */
        if(champ){const ch=champ;SP.shadow(c,ch.x,ch.y+20,20,5,.4);
          if(ch.ty==='jump'){const jh=Math.sin(Math.max(0,ch.jt)/.9*Math.PI)*24;SP.glow(c,ch.x,ch.y-jh,40,'#ffd166',.6);SP.blob(c,ch.x,ch.y-jh,22,'#ffd166',{kind:'hero',up:1})}
          else if(ch.ty==='wall'){FIG(c,ch.x,ch.y+18,40,lk.guard||'ME',{pose:'walk',ph:((A.t*5)|0)%2,cy:A.t*1});D.rr(c,ch.x-44,ch.y-30,88,12,5,'#c9d6e8');D.rr(c,ch.x-40,ch.y-28,80,4,2,'#ffffff')}
          else if(ch.ty==='clone'){SP.glow(c,ch.x,ch.y,34,'#b388ff',.6);FIG(c,ch.x,ch.y+16,36,lk.mage||'ME',{pose:'walk',ph:((A.t*10)|0)%2,cy:A.t*2})}
          else{FIG(c,ch.x,ch.y+16,36,lk.warrior||'ME',{pose:'walk',ph:((A.t*5)|0)%2,cy:A.t*1});D.rr(c,ch.x+6,ch.y-14,8,18,3,'#3a3a44');if(ch.tr)D.ln(c,ch.x+10,ch.y-14,ch.tr.x,ch.tr.y,2,'#ffd166')}
          D.bar(c,ch.x-18,ch.y-36,36,4,ch.hp/(24*chM),'#5ee07a')}
        /* 大招效果 */
        if(ultOn&&ultOn.id==='ufo'){const u=ultOn;c.save();c.globalAlpha=.25;c.fillStyle='#9be7ff';c.beginPath();c.moveTo(u.x-12,u.y-130);c.lineTo(u.x+12,u.y-130);c.lineTo(u.x+40,u.y+200);c.lineTo(u.x-40,u.y+200);c.fill();c.restore();
          c.save();c.translate(u.x,u.y-140);c.fillStyle='#c9d6e8';c.beginPath();c.ellipse(0,0,34,10,0,0,7);c.fill();c.fillStyle='#9be7ff';c.beginPath();c.ellipse(0,-6,14,10,0,Math.PI,0);c.fill();c.restore()}
        if(ultOn&&ultOn.id==='tornado'){const u=ultOn;c.save();for(let k=0;k<7;k++){const yy=u.y+28-k*9,rw=12+k*5,o=Math.sin(A.t*9+k)*5;c.globalAlpha=.55;c.strokeStyle=k%2?'#dfeaf7':'#9fb4d0';c.lineWidth=4;c.beginPath();c.ellipse(u.x+o,yy,rw,rw*.3,0,0,7);c.stroke()}c.restore()}
        if(ultOn&&ultOn.id==='freeze'){c.save();c.globalAlpha=.14;c.fillStyle='#9be7ff';c.fillRect(0,0,400,640);c.restore()}
        if(ultOn&&ultOn.id==='rage'){c.save();c.globalAlpha=.12+.06*Math.sin(A.t*10);c.fillStyle=`hsl(${(A.t*240)%360},90%,60%)`;c.fillRect(0,0,400,640);c.restore()}
        /* 砲台 */
        const kick=A.ptr.down&&!noFire?Math.abs(Math.sin(A.t*45))*3:0;SP.shadow(c,cx,606,34,7,.5);
        const ccol={basic:'#4cc9f0',twin:'#5ee07a',fan:'#ff9fd2',snipe:'#9be7ff',flame:'#ff6a1a',lucky:'#ffd166'}[CAN.id];
        if(CAN.k>1&&!CAN.fan){[-9,9].forEach(o=>D.rr(c,cx+o-6,550+kick,12,36,5,'#6b7d99'))}else if(CAN.fan){D.rr(c,cx-14,548+kick,28,26,8,'#6b7d99');D.rr(c,cx-16,544+kick,32,8,3,'#3d4a60')}else{D.rr(c,cx-8,546+kick,16,40,6,'#6b7d99');D.rr(c,cx-11,542+kick,22,9,3,'#3d4a60')}
        if(A.ptr.down&&!noFire)SP.glow(c,cx,538,20,'#fff3b0',.9);
        D.rr(c,cx-26,574,52,24,10,ccol);D.rr(c,cx-20,578,40,6,3,'#ffffff66');[-17,17].forEach(o=>{D.ci(c,cx+o,598,9,'#5a4028');D.ci(c,cx+o,598,3.5,'#c9a26a')});
        /* 底部 HUD */
        for(let i=0;i<Math.min(hp,12);i++)SP.heart(c,16+i*15,624,6,'#ff6f61');
        D.bar(c,196,618,110,10,champ?1:chg,champ?'#5ee07a':'#ffd166');D.tx(c,CH.n,180,623,10,'#ffd166','right');
        const rdy=ult>=1&&!ultOn;if(rdy)SP.glow(c,368,560,36,'#b388ff',.6+.3*Math.sin(A.t*8));D.ci(c,368,560,24,rdy?'#7a4aff':'#2a2a4a');
        c.save();c.strokeStyle='#d8c8ff';c.lineWidth=4;c.beginPath();c.arc(368,560,24,-Math.PI/2,-Math.PI/2+Math.PI*2*(ultOn?ultOn.t/ultOn.T:ult));c.stroke();c.restore();D.tx(c,ULT.n.slice(0,2),368,560,12,'#fff');
        if(banner){c.save();c.globalAlpha=Math.min(1,banner.l*2)*.92;D.rr(c,70,128,260,34,12,'#0a1222cc');D.tx(c,banner.s,200,145,16,banner.c);c.restore()}
        if(A.t<4&&phase==='go'){c.save();c.globalAlpha=Math.min(1,4-A.t);D.rr(c,40,476,320,40,12,'#0a1222bb');D.tx(c,'手指放砲台下方按住就發射',200,488,13,'#fff');D.tx(c,'左右滑動瞄準，右下紫鈕放大招',200,505,12,'#c8d8f0');c.restore()}
        c.restore()}});
    const res={destroy(){A.stop();document.querySelectorAll('.bgov').forEach(e=>e.remove())},gift(){if(A.done)return'';for(let i=0;i<40;i++)U.push(newU(clamp(cx+(R()-0.5)*140,10,390),560-R()*80));ult=Math.min(1,ult+.5);PX.ring(cx,540,'#ffd166',60);return'援軍 40 人衝出去，大招充能一半'},
      _C:()=>({upd,aim:x=>{cx=x},fire:v=>{A.ptr.down=v},ult:useUlt,get st(){return{hp,stage,phase,base:base&&base.hp,boss:BS.map(b=>b.hp|0),U:U.length,E:E.length,clock,ult,vt:VT&&VT.map(v=>v.hp|0),done:A.done,G:G.filter(g=>!g.dead&&g.op[2]>=0&&!g.chain).map(g=>[g.x,g.y]),low:E.filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,1).map(e=>[e.x,e.y])[0],bx:BS.length?BS[0].x:null}},s})};
    crPrep(s,n,cfg);
    return res;
  }};

