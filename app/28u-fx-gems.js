/* ===== 遊戲中精緻畫面（二）：寶石三連 =====
   棋盤上疊一張畫布，寶石是 28t 烘好的立體折射寶石；規則完全在 app/02，這裡只負責畫。
   M3V(棋盤元素, 格子, 每邊格數, 讀取函式) → 給 app/02 呼叫的動畫介面；不支援時回傳 null。 */
document.head.insertAdjacentHTML('beforeend',`<style id="fxgems">
#play .grid8.m3.fx{position:relative;overflow:visible}
#play .grid8.m3.fx i,#play .grid8.m3.fx i.sel,#play .grid8.m3.fx i.grab,#play .grid8.m3.fx i.pop{background:none!important;box-shadow:none!important;animation:none!important;transform:none!important}
#play .grid8.m3.fx i>*{opacity:0!important;animation:none!important}#play .grid8.m3.fx i::before,#play .grid8.m3.fx i::after{display:none!important}
.m3fx{position:absolute;pointer-events:none;z-index:3;max-width:none}
</style>`);
function M3V(grid,cs,N,Q){
  if(!BAKE.ok()||GEMB.orb().at(0)===null)return null;
  const cv=document.createElement('canvas');cv.className='m3fx';const c=cv.getContext('2d');grid.classList.add('fx');grid.appendChild(cv);
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,BL=30,TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a);
  let W=0,ox=0,oy=0,st=40,sz=38,dpr=2,bg=null,t=0,last=0,shake=0,skip=0,dragI=-1,dx=0,dy=0,maxFall=0,busyT=0;
  const O=Array(N*N).fill(null),SH=[],PT=[],FXL=[],LENS=[];
  const pal={'-1':'#a855f7',9:'#ffe9a8'},colOf=k=>pal[k]||(pal[k]=Q.col(k)),lite=k=>shade(colOf(k),.45);
  const cx=i=>ox+(i%N)*st+sz/2,cy=i=>oy+Math.floor(i/N)*st+sz/2;
  const strip=k=>k===Q.CB?GEMB.orb():k<0?slime():GEMB.gem(k,colOf(k));
  /* 暗影史萊姆：半透明果凍，內核會發光 */
  let SL=null;const slime=()=>SL||(SL=typeof SLIMB!=='undefined'?SLIMB.get('#8a3df0',3,112):GEMB.orb());
  function fit(){
    const a=cs[0],b=cs[N+1];const w=grid.offsetWidth,h=grid.offsetHeight;if(!w||!h)return false;if(w===W&&cv.width)return true;W=w;
    ox=a.offsetLeft+BL;oy=a.offsetTop+BL;sz=a.offsetWidth;st=b.offsetLeft-a.offsetLeft;dpr=Math.min(2,window.devicePixelRatio||1);
    cv.style.cssText=`left:${-BL}px;top:${-BL}px;width:${w+BL*2}px;height:${h+BL*2}px`;cv.width=Math.round((w+BL*2)*dpr);cv.height=Math.round((h+BL*2)*dpr);
    /* 棋盤底：磨砂深色玻璃格，左上受光、右下收暗 */
    bg=BAKE.can(cv.width,cv.height);const x=bg.getContext('2d');x.scale(dpr,dpr);
    x.beginPath();x.roundRect(BL,BL,w,h,14);const g0=x.createLinearGradient(0,BL,w*.4,h+BL);g0.addColorStop(0,'#141a33');g0.addColorStop(.5,'#0e1328');g0.addColorStop(1,'#0b0f20');x.fillStyle=g0;x.fill();
    x.save();x.clip();[['#3a4fb8',.18,.12,.55],['#7a3fb0',.85,.8,.6],['#1f7a9a',.75,.1,.4]].forEach(([k,u,v,r])=>{x.globalAlpha=.34;x.drawImage(BAKE.dot(k),BL+w*(u-r),BL+h*(v-r),w*r*2,h*r*2)});x.restore();
    for(let i=0;i<N*N;i++){const px=cx(i)-sz/2,py=cy(i)-sz/2;x.beginPath();x.roundRect(px,py,sz,sz,9);const g=x.createLinearGradient(px,py,px+sz*.5,py+sz);const o=(i+Math.floor(i/N))%2;
      g.addColorStop(0,o?'#8fa4ff26':'#8fa4ff18');g.addColorStop(1,o?'#5b6ec010':'#5b6ec008');x.fillStyle=g;x.fill();
      x.lineWidth=1;const l=x.createLinearGradient(px,py,px+sz,py+sz);l.addColorStop(0,'#c8d4ff3a');l.addColorStop(.45,'#c8d4ff0a');l.addColorStop(1,'#0000');x.strokeStyle=l;x.stroke()}
    return true}
  const mkO=i=>({k:Q.g(i),s:Q.sp(i),x:i%N,y:Math.floor(i/N),vy:0,ph:((i*7)%GEMB.F),sc:0,sv:0,q:0,qv:0,d:0});
  /* 讓畫面上的寶石跟規則那邊一致；對不上的（洗牌、送寶石）就在原地冒出來 */
  function sync(){syncNew();for(let i=0;i<N*N;i++){const k=Q.g(i),o=O[i];if(k==null){O[i]=null;continue}
      if(!o||o.k!==k)O[i]=mkO(i);else if(o.s!==Q.sp(i))o.s=Q.sp(i)}}
  function part(p){if(PT.length<340)PT.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,l:.5,m:.5,r:4,c:'#ffffff',dr:0},p,{m:p.l||.5}))}
  /* ---- 碎裂：把寶石圖切成不規則碎塊，帶著切面光澤飛散 ---- */
  const CUTS={};
  function cuts(k){if(CUTS[k])return CUTS[k];const im=strip(k).at(0);if(!im)return[];const out=[],n=7,s=im.width,m=[s*rand(.42,.58),s*rand(.42,.58)],A=[];let a=rand(0,1);
    for(let i=0;i<n;i++){A.push(a);a+=TAU/n*rand(.75,1.25)}
    const P=(a,r)=>[m[0]+Math.cos(a)*s*r,m[1]+Math.sin(a)*s*r];
    for(let i=0;i<n;i++){const a0=A[i],a1=i===n-1?A[0]+TAU:A[i+1],md=rand(.2,.27),I0=P(a0,md),I1=P(a1,md),O0=P(a0,.75),O1=P(a1,.75);
      [[m,I0,I1],[I0,O0,P((a0+a1)/2,.8),O1,I1]].forEach((q,j)=>{const b=BAKE.can(s),x=b.getContext('2d');x.beginPath();q.forEach((p,u)=>u?x.lineTo(...p):x.moveTo(...p));x.closePath();x.save();x.clip();x.drawImage(im,0,0);x.restore();
        x.globalCompositeOperation='source-atop';x.lineWidth=3;x.strokeStyle='#ffffffb0';x.stroke();
        const am=(a0+a1)/2,r=(j?.33:.13);out.push({im:b,ax:m[0]/s-.5+Math.cos(am)*r,ay:m[1]/s-.5+Math.sin(am)*r,j})})}
    return CUTS[k]=out}
  function shatter(o,X,Y,pw){const S=sz*1.02,cl=colOf(o.k),lt=lite(o.k);
    if(o.k>=0){for(const q of cuts(o.k)){if(SH.length>170)break;const a=Math.atan2(q.ay,q.ax),v=rand(70,170)*(1+pw*.18);
        SH.push({im:q.im,x:X+q.ax*S,y:Y+q.ay*S,ax:q.ax*S,ay:q.ay*S,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rand(30,110),r:0,w:rand(-9,9),fl:rand(0,TAU),fw:rand(6,15),l:rand(.42,.7),S,z:rand(.8,1.1)})}}
    FXL.push({k:'flash',x:X,y:Y,c:cl,l:.22,m:.22});
    for(let i=0;i<5;i++){const a=rand(0,TAU),v=rand(40,190);part({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rand(.3,.65),r:rand(2,4.5),c:i%2?lt:'#ffffff',dr:3,g:60,tw:1})}}
  /* ---- 給規則呼叫的介面 ---- */
  function pop(m,combo){let i0=0,n=0,sx=0,sy=0;m.forEach(i=>{sx+=cx(i);sy+=cy(i);n++});sx/=n;sy/=n;
    const big=n>9;m.forEach(i=>{const o=O[i];if(!o)return;o.die=big?Math.min(.2,Math.hypot(cx(i)-sx,cy(i)-sy)/(st*N)*.3):.045;o.pw=Math.min(4,combo)});
    if(!calm)shake=Math.min(7,shake+(big?4:combo>1?1.6*combo:0));if(combo>1)LENS.push({x:sx,y:sy,l:.42,m:.42,R:st*(1.6+combo*.5)});busyT=t+1}
  const popMs=m=>m.size>9?330:210;
  function fall(x,list){for(let y=N-1,k=0;y>=0;y--,k++){const i=y*N+x;let o;
      if(k<list.length){o=O_[list[k][2]*N+x]||null;if(o){o.d=Math.max(0,y-o.y)}}
      else{o=mkO(i);o.k=null;o.y=-1.2-(k-list.length)*1.02;o.d=y-o.y;o.sc=1}
      if(o){o.fall=o.d>.01;o.vy=o.fall?2:0;o.dl=x*.008;maxFall=Math.max(maxFall,o.d)}N2[i]=o}
    if(x===N-1){for(let i=0;i<N*N;i++)O[i]=N2[i];lateNew=1}}
  /* 規則是一直行一直行掉的，先拍下舊的位置再整批換上 */
  const N2=[],O_=O;let lateNew=0;
  function syncNew(){if(!lateNew)return;lateNew=0;for(let i=0;i<N*N;i++)if(O[i]&&O[i].k===null){O[i].k=Q.g(i);O[i].s=Q.sp(i)}}
  const GR=78;const settle=()=>{const d=maxFall;maxFall=0;return Math.round(Math.sqrt(2*d/GR)*1000+95)};
  function swap(a,b){const q=O[a];O[a]=O[b];O[b]=q;[a,b].forEach(i=>{if(O[i])O[i].mv=1});if(O[b])O[b].top=.2;busyT=t+.4}
  function blast(i,k){const X=cx(i),Y=cy(i),o=O[i],cl=o&&o.k>=0?colOf(o.k):'#9be7ff';busyT=t+1;if(!calm)shake=Math.max(shake,k==='h'||k==='v'?3:6);
    if(k==='h'||k==='v')FXL.push({k:'beam',v:k==='v',x:X,y:Y,c:cl,l:.5,m:.5,w:1});
    else if(k==='X'){[-1,0,1].forEach(d=>{FXL.push({k:'beam',v:false,x:X,y:Y+d*st,c:cl,l:.55,m:.55,w:1.2},{k:'beam',v:true,x:X+d*st,y:Y,c:cl,l:.55,m:.55,w:1.2})})}
    else{const R=st*(k==='W'?3.4:2.1);FXL.push({k:'boom',x:X,y:Y,R,l:.5,m:.5,c:'#ff9f40'});LENS.push({x:X,y:Y,l:.46,m:.46,R:R*1.15});
      for(let q=0;q<22;q++){const a=rand(0,TAU),v=rand(80,330);part({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rand(.35,.8),r:rand(3,8),c:['#ffd166','#ff7a3c','#ffffff'][q%3],dr:3.4})}}}
  function arc(a,b){FXL.push({k:'arc',x:cx(a),y:cy(a),x2:cx(b),y2:cy(b),c:colOf(Q.g(b)>=0?Q.g(b):9),l:.42,m:.42,sd:Math.random()*99});busyT=t+1}
  function nova(i){const X=cx(i),Y=cy(i);['#ff6f61','#ffd166','#8ac926','#4cc9f0','#b388ff'].forEach((q,k)=>FXL.push({k:'boom',x:X,y:Y,R:st*(3+k*1.5),l:.5+k*.08,m:.5+k*.08,c:q}));LENS.push({x:X,y:Y,l:.7,m:.7,R:st*8});if(!calm)shake=9;busyT=t+1.2}
  function meteor(i){FXL.push({k:'met',x:cx(i),y:cy(i),l:.24,m:.24})}
  function born(i){const o=O[i]=mkO(i);o.sc=.2;o.sv=9;const X=cx(i),Y=cy(i);FXL.push({k:'ring',x:X,y:Y,R:st*.95,l:.45,m:.45,c:o.k===Q.CB?'#ffffff':lite(o.k)});
    for(let q=0;q<12;q++){const a=q/12*TAU;part({x:X+Math.cos(a)*st*.9,y:Y+Math.sin(a)*st*.9,vx:-Math.cos(a)*st*2.2,vy:-Math.sin(a)*st*2.2,l:.4,r:3.4,c:o.k===Q.CB?['#ff6f61','#ffd166','#8ac926','#4cc9f0','#b388ff'][q%5]:lite(o.k)})}busyT=t+.8}
  function drag(i,x,y){if(i<0&&dragI>=0&&O[dragI]){O[dragI].x+=dx/st;O[dragI].y+=dy/st;O[dragI].mv=1}dragI=i;dx=x||0;dy=y||0;busyT=t+.4}
  /* ---- 每幀 ---- */
  function step(dt){
    syncNew();t+=dt;shake=Math.max(0,shake-dt*22);
    for(let i=0;i<N*N;i++){const o=O[i];if(!o)continue;const tx=i%N,ty=Math.floor(i/N);
      if(o.die!==undefined){o.die-=dt;if(o.die<=0){shatter(o,ox+o.x*st+sz/2,oy+o.y*st+sz/2,o.pw||0);O[i]=null}else{o.q=.12;o.hot=1}continue}
      if(o.fall){if(o.dl>0){o.dl-=dt;continue}o.vy+=GR*dt;o.y+=o.vy*dt;o.qv=0;o.q=-Math.min(.16,o.vy*.008);
        if(o.y>=ty){o.y=ty;o.fall=false;o.qv=Math.min(5.2,o.vy*.24);o.vy=0}}
      else{const k=1-Math.exp(-dt*(o.mv?21:26));o.x+=(tx-o.x)*k;o.y+=(ty-o.y)*k;if(Math.abs(tx-o.x)+Math.abs(ty-o.y)<.004){o.x=tx;o.y=ty;o.mv=0}
        o.qv+=(-o.q*420-o.qv*17)*dt;o.q+=o.qv*dt}
      if(o.top>0)o.top-=dt;
      o.sv+=((1-o.sc)*380-o.sv*20)*dt;o.sc+=o.sv*dt}
    for(let i=SH.length-1;i>=0;i--){const s=SH[i];s.l-=dt;if(s.l<=0){SH.splice(i,1);continue}s.vy+=620*dt;s.vx*=1-dt*1.2;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=s.w*dt;s.fl+=s.fw*dt}
    for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.l-=dt;if(p.l<=0){PT.splice(i,1);continue}const q=1-p.dr*dt;p.vx*=q;p.vy=p.vy*q+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
    for(const L of [FXL,LENS])for(let i=L.length-1;i>=0;i--)if((L[i].l-=dt)<=0)L.splice(i,1)}
  const BANDS={};
  /* 條紋寶石：寶石裡面封著光條（照寶石形狀裁切） */
  function band(k,s){const id=k+s;if(BANDS[id])return BANDS[id];const im=strip(k).at(0),w=im.width,b=BAKE.can(w),x=b.getContext('2d');
    x.translate(w/2,w/2);if(s==='v')x.rotate(Math.PI/2);x.translate(-w/2,-w/2);
    [[.5,.05,.95],[.3,.022,.7],[.7,.022,.7]].forEach(([y,h,a])=>{const g=x.createLinearGradient(0,(y-h*2)*w,0,(y+h*2)*w);g.addColorStop(0,'#fff0');g.addColorStop(.2,'#ffffff30');g.addColorStop(.36,'#ffffff');g.addColorStop(.64,'#ffffff');g.addColorStop(.8,'#ffffff30');g.addColorStop(1,'#fff0');x.globalAlpha=a;x.fillStyle=g;x.fillRect(0,(y-h*2)*w,w,h*4*w)});
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);return BANDS[id]=b}
  function gem(o,i,X,Y,big){
    const S=sz*(o.k===-1?1.42:1)*o.sc*big,sx=1+o.q*.9,sy=1-o.q,w=S*sx,h=S*sy,px=X-w/2,py=Y+S/2-h-(o.k===-1?S*.02:0),A=strip(o.k);if(!A)return;
    c.globalAlpha=.42;c.drawImage(shadow(),X-S*.46,Y+S*.26,S*.92,S*.34);c.globalAlpha=1;
    if(o.s==='w'){const p=.5+.5*Math.sin(t*5+i);c.globalCompositeOperation='lighter';BAKE.glow(c,X,Y,S*.72,'#ff9f40',.55+.3*p);c.globalCompositeOperation='source-over'}
    if(o.k===Q.CB){c.globalCompositeOperation='lighter';BAKE.glow(c,X,Y,S*.8,'#b388ff',.5);c.globalCompositeOperation='source-over'}
    A.draw(c,o.ph+t*(o.k===Q.CB?7:4.2),px,py,w,h);
    c.globalCompositeOperation='lighter';
    /* 光掃過棋盤：斜斜一道，經過的寶石整顆亮起來 */
    const sw=((t*.2)%1)*3.2-.6,ds=Math.abs((o.x+o.y)/(N*2)-sw/2)*9;if(ds<1&&o.k>=0){c.globalAlpha=(1-ds)*(1-ds)*.7;c.drawImage(A.at(o.ph|0),px,py,w,h);c.globalAlpha=1}
    if(o.hot){c.globalAlpha=.9;c.drawImage(A.at(0),px,py,w,h);c.drawImage(A.at(0),px,py,w,h);c.globalAlpha=1}
    if(o.s==='h'||o.s==='v'){c.globalAlpha=.72+.28*Math.sin(t*4+i);c.drawImage(band(o.k,o.s),px,py,w,h);c.globalAlpha=1;const q=((t*.9+i*.13)%1)*2-1,e=.5-Math.abs(q)*.5;BAKE.glow(c,X+(o.s==='h'?q*S*.42:0),Y+(o.s==='v'?q*S*.42:0),S*.26,'#ffffff',e*1.6)}
    if(o.s==='w'){c.save();c.translate(X,Y);c.rotate(t*1.4);c.lineCap='round';for(let k=0;k<3;k++){c.rotate(TAU/3);c.beginPath();c.arc(0,0,S*.47,0,1.35);c.lineWidth=S*.085;c.strokeStyle='#ff9f4088';c.stroke();c.lineWidth=S*.04;c.strokeStyle='#fff3cf';c.stroke()}c.restore();BAKE.flare(c,X,Y,S*(.42+.08*Math.sin(t*6)),'#ffd166',.95,t*.6)}
    c.globalCompositeOperation='source-over'}
  let SHD=null;function shadow(){if(SHD)return SHD;SHD=BAKE.can(64);const x=SHD.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#000000d0');g.addColorStop(.5,'#00000070');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64);return SHD}
  function bolt(x1,y1,x2,y2,w,cl,a){const n=Math.max(4,Math.hypot(x2-x1,y2-y1)/14|0),L=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/L,ny=(x2-x1)/L;c.beginPath();c.moveTo(x1,y1);for(let i=1;i<n;i++){const k=i/n,j=rand(-1,1)*9*Math.sin(k*Math.PI);c.lineTo(x1+(x2-x1)*k+nx*j,y1+(y2-y1)*k+ny*j)}c.lineTo(x2,y2);
    c.lineJoin='round';c.lineCap='round';c.globalAlpha=a*.35;c.strokeStyle=cl;c.lineWidth=w*4;c.stroke();c.globalAlpha=a*.8;c.lineWidth=w*1.8;c.stroke();c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=w*.8;c.stroke();c.globalAlpha=1}
  let BM={};function beamImg(cl){if(BM[cl])return BM[cl];const b=BAKE.can(8,64),x=b.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,cl+'00');g.addColorStop(.3,cl+'66');g.addColorStop(.42,cl);g.addColorStop(.5,'#ffffff');g.addColorStop(.58,cl);g.addColorStop(.7,cl+'66');g.addColorStop(1,cl+'00');x.fillStyle=g;x.fillRect(0,0,8,64);return BM[cl]=b}
  function draw(){
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);if(shake>.1)c.translate(rand(-1,1)*shake*dpr*.6,rand(-1,1)*shake*dpr*.6);c.drawImage(bg,0,0);c.scale(dpr,dpr);
    /* 掉下來的寶石只在棋盤範圍內露出 */
    c.save();c.beginPath();c.rect(0,BL,W+BL*2,W+BL*2);c.clip();
    let top=null;for(let i=0;i<N*N;i++){const o=O[i];if(!o||o.k==null)continue;const X=ox+o.x*st+sz/2,Y=oy+o.y*st+sz/2;
      const sel=cs[i].classList.contains('sel'),gr=cs[i].classList.contains('grab');
      if(gr||sel||o.top>0){(top=top||[]).push([o,i,X,Y,sel,gr]);continue}gem(o,i,X,Y,1)}
    if(top)for(const [o,i,X,Y,sel,gr] of top){if(sel||gr){c.beginPath();c.roundRect(cx(i)-sz/2,cy(i)-sz/2,sz,sz,9);c.fillStyle=gr?'#ffffff22':'#ffd16626';c.fill();c.lineWidth=2;c.strokeStyle=gr?'#ffffffcc':'#ffd166';c.stroke();
          c.globalCompositeOperation='lighter';BAKE.glow(c,X,Y,sz*.85,o.k>=0?colOf(o.k):'#b388ff',.5+.2*Math.sin(t*7));c.globalCompositeOperation='source-over'}
        gem(o,i,X+(dragI===i?dx:0),Y+(dragI===i?dy:0),gr?1.18:sel?1.08+.05*Math.sin(t*7):1.06)}
    c.restore();
    for(const s of SH){const k=Math.min(1,s.l*4),f=Math.cos(s.fl);c.save();c.translate(s.x,s.y);c.rotate(s.r);c.scale(s.z,s.z*(.35+.65*Math.abs(f)));c.globalAlpha=k;c.drawImage(s.im,-s.ax-s.S/2,-s.ay-s.S/2,s.S,s.S);if(f>.72){c.globalCompositeOperation='lighter';c.globalAlpha=k*(f-.72)*3.4;c.drawImage(s.im,-s.ax-s.S/2,-s.ay-s.S/2,s.S,s.S)}c.restore()}
    c.globalCompositeOperation='lighter';
    for(const f of FXL){const k=f.l/f.m,e=1-k;
      if(f.k==='flash'){BAKE.glow(c,f.x,f.y,st*(.7+e*.5),f.c,k*.75);BAKE.flare(c,f.x,f.y,st*(.5+e*.7),f.c,k)}
      else if(f.k==='beam'){const L=(W+BL*2)*1.2*Math.min(1,e*5),w=st*(.95*f.w)*(k<.7?k/.7:1);c.save();c.translate(f.x,f.y);if(f.v)c.rotate(Math.PI/2);c.globalAlpha=Math.min(1,k*1.6);c.drawImage(beamImg(f.c),-L,-w/2,L*2,w);c.globalAlpha=1;const h=Math.min(1,e*3)*W;BAKE.flare(c,h,0,st*1.3,f.c,k);BAKE.flare(c,-h,0,st*1.3,f.c,k);c.restore();
        if(Math.random()<.7){const q=rand(-1,1)*W*.5;part({x:f.v?f.x:W/2+BL+q,y:f.v?W/2+BL+q:f.y,vx:rand(-60,60),vy:rand(-90,60),l:rand(.2,.5),r:rand(2,4),c:'#ffffff'})}}
      else if(f.k==='boom'){const q=1-Math.pow(1-e,3);BAKE.glow(c,f.x,f.y,f.R*(.5+q*.7),f.c,k);BAKE.glow(c,f.x,f.y,f.R*.45*k+4,'#ffffff',k);c.globalAlpha=k;c.beginPath();c.arc(f.x,f.y,f.R*q,0,TAU);c.lineWidth=9*k+1;c.strokeStyle=f.c;c.stroke();c.lineWidth=2.5*k+.5;c.strokeStyle='#ffffff';c.stroke();c.globalAlpha=1}
      else if(f.k==='ring'){c.globalAlpha=k;c.beginPath();c.arc(f.x,f.y,f.R*(.3+e*.8),0,TAU);c.lineWidth=5*k+.5;c.strokeStyle=f.c;c.stroke();c.globalAlpha=1;BAKE.flare(c,f.x,f.y,f.R*1.5,f.c,k,e)}
      else if(f.k==='arc'){bolt(f.x,f.y,f.x2,f.y2,2.1,f.c,Math.min(1,k*1.8)*(Math.random()<.85?1:.35));BAKE.glow(c,f.x2,f.y2,st*.6,f.c,k)}
      else if(f.k==='met'){const X=f.x+k*st*2.6,Y=f.y-k*st*4.2;c.globalAlpha=1;for(let q=0;q<7;q++)BAKE.glow(c,X+q*st*.13,Y-q*st*.21,st*(.42-q*.045),q?'#4cc9f0':'#ffffff',1-q*.12)}}
    for(const p of PT){const k=p.l/p.m;BAKE.glow(c,p.x,p.y,p.r*2.4*(.4+k*.6),p.c,Math.min(1,k*1.6)*(p.tw?.6+.4*Math.sin(p.l*40):1))}
    /* 偶爾一顆寶石的稜角閃一下 */
    if(tw.l>0){const o=O[tw.i];if(o&&o.k>=0&&!o.fall)BAKE.flare(c,ox+o.x*st+sz*.3,oy+o.y*st+sz*.28,sz*.55*Math.sin(tw.l/.5*Math.PI),'#ffffff',Math.sin(tw.l/.5*Math.PI),tw.l*1.2)}
    c.globalCompositeOperation='source-over';
    /* 衝擊波：把已經畫好的畫面在環狀範圍內放大一點，像透過玻璃看，做出空氣折射 */
    for(const L of LENS){const e=1-L.l/L.m,q=1-Math.pow(1-e,2),R=L.R*q,w=L.R*.2*(1-e)+3,z=1+.09*(1-e);if(R<4)continue;c.save();c.beginPath();c.arc(L.x,L.y,R+w,0,TAU);c.arc(L.x,L.y,Math.max(0,R-w),0,TAU,true);c.clip();c.translate(L.x,L.y);c.scale(z,z);c.translate(-L.x,-L.y);c.drawImage(cv,0,0,cv.width/dpr,cv.height/dpr);c.restore()}}
  const tw={i:0,l:0,n:1};
  const loop=ts=>{if(!cv.isConnected){SH.length=PT.length=0;return}requestAnimationFrame(loop);
    if(OVON()&&t>busyT){last=ts;return}
    const act=t<busyT||SH.length||PT.length||FXL.length||dragI>=0;
    /* 沒事時半速更新，省電 */
    if(!act&&(skip^=1))return;const dt=clamp((ts-(last||ts))/1000,0,.034);last=ts;if(PAUSED)return;if(!fit())return;
    BAKE.work(5);if(tw.l>0)tw.l-=dt;else if((tw.n-=dt)<=0){tw.n=rand(.5,1.3);tw.l=.5;tw.i=Math.random()*N*N|0}
    step(dt);draw()};
  for(let k=0;k<6;k++){const s=GEMB.gem(k,Q.col(k));if(s.done<s.n)BAKE.QJ.push(s)}{const s=GEMB.orb();if(s.done<s.n)BAKE.QJ.push(s)}
  requestAnimationFrame(loop);
  return{sync,swap,pop,popMs,fall,settle,blast,arc,nova,meteor,born,drag,O,busy:s=>{busyT=t+s}}}
