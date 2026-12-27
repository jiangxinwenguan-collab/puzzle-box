{
const $=id=>document.getElementById(id);
/* v102：每款 500 關、難度一路往上。lvU：第 60 關以後從 a 線性升到 b（第 n1 關到 b；n1 是預設 299 的，第 300 關起再慢慢多升最多一成）；AE：動作類的強度等效關卡（60 關後放慢、300 關後更慢，但持續上升） */
const LVN=500,lvU=(n,a,b,n0=60,n1=299)=>a+(b-a)*(Math.max(0,Math.min(1,(n-n0)/(n1-n0)))+(n1===299?.1*Math.max(0,Math.min(1,(n-299)/200)):0)),lvI=(n,a,b,n0,n1)=>Math.round(lvU(n,a,b,n0,n1)),AE=n=>n<60?n:n<300?60+(n-60)*.4:156+(n-300)*.15;
/* 難度往前拉：第 n 關用「等效關卡」的難度（題目種子仍用原本的關號，所以不會重複）。前 5 關照舊，中段拉得最多，第 500 關跟以前一樣難。
   p 越大拉越快：益智類 2.2（第 30 關≈以前第 57 關），會輸的動作、限步、限時類 1.6（第 30 關≈以前第 44 關） */
const hardN=(n,p=2.2)=>n<=5||n>=499?n:Math.round(5+494*(1-Math.pow(1-(n-5)/494,p)));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function shuffle(r,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const COLORS=['#ff6f61','#ffd166','#4cc9f0','#8ac926','#b388ff','#ff9fd2','#f8961e','#2ec4b6','#f1f1f1','#5d7fbf','#c1121f','#9c6b3f'];

let ac=null,muted=false,beepX=null;/* beepX：有自己音效的遊戲（目前是彈珠砲台）先接手共用按鈕聲，回傳 false 就照舊 */
try{muted=localStorage.getItem('puzzlebox.mute')==='1'}catch(e){}
function beep(f,dur=0.08,type='triangle',vol=0.07,delay=0){
  if(muted||beepX&&beepX(f,dur,type,vol,delay))return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
    o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+0.02);
  }catch(e){}
}

/* 禁止 iOS 連點兩下放大、雙指縮放 */
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
/* ========== 共用特效層 ========== */
const FX=(()=>{
  const cv=document.getElementById('fx'),c=cv.getContext('2d');let ps=[],raf=0,dpr=1;
  const size=()=>{dpr=Math.min(2,window.devicePixelRatio||1);const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)};
  size();addEventListener('resize',size);window.visualViewport&&visualViewport.addEventListener('resize',size);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(){
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(dpr,0,0,dpr,0,0);
    ps=ps.filter(p=>(p.life-=1/60)>0);
    for(const p of ps){
      const a=Math.min(1,p.life/p.max*1.6);c.globalAlpha=a;
      if(p.k==='ring'){const t=1-p.life/p.max;c.beginPath();c.arc(p.x,p.y,6+t*p.r,0,7);c.lineWidth=3*(1-t)+0.5;c.strokeStyle=p.col;c.stroke();continue}
      p.vy+=p.g;p.vx*=p.dr;p.vy*=p.dr;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;
      if(p.k==='conf'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.scale(1,Math.cos(p.rot*2));c.fillStyle=p.col;c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);/* 彩紙翻面時一面亮一面暗 */const q=Math.sin(p.rot*2+.6);c.globalAlpha=a*Math.abs(q)*.45;c.fillStyle=q>0?'#fff':'#0a0c20';c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);c.restore()}
      else if(p.k==='star'&&FUI.on()&&FUI.star(0).done>=18){const s=FUI.star(0),z=p.s*1.7;c.save();c.translate(p.x,p.y);c.rotate(p.rot*.4);s.draw(c,((Math.floor(p.rot*5)%18)+18)%18,-z,-z,z*2,z*2);c.restore()}
      else if(p.k==='star'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle=p.col;c.beginPath();for(let i=0;i<10;i++){const r=i%2?p.s*.45:p.s,an=i*Math.PI/5;c.lineTo(Math.sin(an)*r,-Math.cos(an)*r)}c.fill();c.restore()}
      else{const rr=p.s*(p.life/p.max);c.fillStyle=p.col;c.globalAlpha=a*.3;c.beginPath();c.arc(p.x,p.y,rr*2.2,0,7);c.fill();c.globalAlpha=a;c.beginPath();c.arc(p.x,p.y,rr,0,7);c.fill()}
    }
    c.globalAlpha=1;
    raf=ps.length?requestAnimationFrame(loop):0;
  }
  const go=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  const add=o=>{ps.push(Object.assign({vx:0,vy:0,g:0,dr:0.97,rot:0,vr:0,s:4,life:1,max:1},o));if(ps.length>420)ps.splice(0,ps.length-420)};
  return{
    ripple(x,y,col){if(reduce)return;add({k:'ring',x,y,r:34,col,life:.45,max:.45});for(let i=0;i<5;i++){const a=Math.random()*7,v=1.5+Math.random()*2.5;add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:2.5,col,life:.4,max:.4})}go()},
    burst(x,y,col,n=24){if(reduce)return;for(let i=0;i<n;i++){const a=Math.random()*7,v=2+Math.random()*6;add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.08,s:2+Math.random()*3,col,life:.8,max:.8})}go()},
    confetti(cols){if(reduce)return;const W=innerWidth;for(let i=0;i<56;i++){const left=i%2,a=(left?-1:1)*(0.6+Math.random()*0.7);add({k:i%7?'conf':'star',x:left?-10:W+10,y:innerHeight*(0.55+Math.random()*0.3),vx:-Math.sin(a)*(4+Math.random()*6),vy:-(9+Math.random()*8),g:.28,dr:.985,s:7+Math.random()*6,vr:(Math.random()-.5)*.4,rot:Math.random()*6,col:cols[i%cols.length],life:2.6+Math.random(),max:3.4})}go()}
  };
})();
const accent=()=>getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#ffd166';

/* ========== 驚喜系統：大字跳出、飄過的禮物、驚喜加星 ========== */
const GIFT_SVG='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="26" width="48" height="32" rx="6" fill="#ff6f61" stroke="#0a1222" stroke-width="3"/><rect x="4" y="18" width="56" height="12" rx="4" fill="#ff8f6f" stroke="#0a1222" stroke-width="3"/><rect x="27" y="18" width="10" height="40" fill="#ffd166" stroke="#0a1222" stroke-width="2.5"/><path d="M32 18C22 4 10 10 18 18M32 18C42 4 54 10 46 18" fill="#ffd166" stroke="#0a1222" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="36" r="3" fill="#fff8"/></svg>';
const JOY=(()=>{/* note() 見下 */
  let found=[],tm=0,gift=null,owner=null,last=0;
  const host=()=>document.body;
  /* 開場說明卡：不會自己消失，遊戲先暫停，按「知道了」才開始 */
  /* v41：同時有兩張說明卡時排隊，關一張才出下一張；build(d) 可自訂卡片內容 */
  const NQ=[];
  function note(title,desc,col,tag,build){if(document.querySelector('.jnote')){NQ.push([title,desc,col,tag,build]);return}const d=document.createElement('div');d.className='jnote';d.style.setProperty('--jc',col||'#ffd166');
    d.innerHTML='<div><em></em><b></b><p></p><button type="button">知道了，開始！</button></div>';d.querySelector('em').textContent=tag||'新機關';d.querySelector('b').textContent=title;d.querySelector('p').textContent=desc||'';
    const pz=document.getElementById('pz'),was=!!(pz&&pz.classList.contains('on'));if(typeof setPause==='function'){setPause(true);if(pz&&!was)pz.classList.remove('on')}
    if(build)build(d);
    const close=()=>{d.remove();if(typeof setPause==='function'&&!was)setPause(false);const q=NQ.shift();if(q)setTimeout(()=>note(...q),180)};d.querySelector('button').onclick=close;d.onclick=e=>{if(e.target===d)close()};
    host().appendChild(d);beep(660,0.1,'sine',0.05);}
  function pop(text,col,sub){
    const now=performance.now();if(now-last<500){setTimeout(()=>pop(text,col,sub),520-(now-last));return}last=now;
    const d=document.createElement('div');d.className='joy';d.style.setProperty('--jc',col||'#ffd166');
    d.innerHTML=`<b></b>${sub?'<small></small>':''}`;d.firstChild.textContent=text;if(sub)d.lastChild.textContent=sub;
    if(sub){d.style.animationDuration='3.4s'}host().appendChild(d);setTimeout(()=>d.remove(),sub?3500:1700);
    [784,988,1319].forEach((f,k)=>beep(f,0.12,'sine',0.06,k*0.07));
    const r=document.getElementById('stage').getBoundingClientRect();FX.burst(r.left+r.width/2,r.top+r.height*0.34,col||'#ffd166',28);
  }
  /* 小音效＋爆點：給點亮、裝滿、連擊之類的小驚喜 */
  function spark(x,y,col,k){FX.burst(x,y,col||'#ffd166',14);beep(880+(k||0)*110,0.09,'sine',0.05)}
  function sparkAt(svg,x,y,col,k){const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());spark(p.x,p.y,col,k)}
  function sparkEl(e,col,k){if(!e)return;const r=e.getBoundingClientRect();spark(r.left+r.width/2,r.top+r.height/2,col,k)}
  function bonus(name){if(!found.includes(name))found.push(name)}
  function clear(){clearTimeout(tm);tm=0;if(gift){gift.remove();gift=null}}
  function over(){return document.getElementById('ov').classList.contains('on')}
  function fly(ctrl){
    if(owner!==ctrl||over())return;
    const b=document.createElement('button');b.className='gift';b.setAttribute('aria-label','驚喜禮物');b.innerHTML=GIFT_SVG;
    const st=document.getElementById('stage').getBoundingClientRect();
    b.style.top=(st.top+st.height*(0.12+Math.random()*0.5))+'px';b.style.setProperty('--gd',(7+Math.random()*2)+'s');
    b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(b.classList.contains('got')||owner!==ctrl||over())return;
      b.classList.add('got');const r=b.getBoundingClientRect();FX.burst(r.left+32,r.top+32,'#ffd166',40);
      let msg='';try{msg=ctrl.gift()||''}catch(err){}
      bonus('拆禮物');pop(msg||'驚喜禮物！','#ff6f61',msg?'拆到禮物：多一顆星':'多一顆星');setTimeout(()=>b.remove(),500)});
    b.addEventListener('animationend',e=>{if(e.animationName==='giftFly'){b.remove();if(gift===b)gift=null}});
    gift=b;host().appendChild(b);beep(1320,0.08,'sine',0.05);beep(1568,0.1,'sine',0.05,0.08);
  }
  function begin(n,ctrl){
    clear();found=[];owner=ctrl;if(!ctrl||!ctrl.gift)return;
    const lucky=n%8===7;
    /* 再降頻：驚喜關（每 8 關一次）50%、一般關 4%，整體出現率約 19%→10%。驚喜提示只在真的會飄禮物時才跳 */
    if(Math.random()>=(lucky?0.5:0.04))return;
    if(lucky)setTimeout(()=>{if(owner===ctrl&&!over())pop('驚喜關','#ff9fd2','注意飄過去的禮物盒！')},1300);
    const [a,b]=ctrl.giftAt||[6,16];tm=setTimeout(()=>fly(ctrl),(a+Math.random()*(b-a))*1000);
  }
  function end(){const f=found.slice();clear();owner=null;return f}
  return{clearQ(){NQ.length=0},pop,note,spark,sparkAt,sparkEl,bonus,begin,end,clear,get found(){return found}};
})();

/* ========== 遊戲：折光 ========== */
const DX=[1,0,-1,0],DY=[0,1,0,-1],SL=[3,2,1,0],BS=[1,0,3,2];
const ori=c=>((c.rot%2)+2)%2;
function lTrace(L,orient,rec){
  const {W,H,cells,ex,ey,ed}=L;const segs=[],lit=new Set(),seen=new Set(),beams=[[ex,ey,ed]];
  while(beams.length){
    let [x,y,d]=beams.pop();let pts=[[x*100+50,y*100+50]];
    for(;;){
      const k=(y*W+x)*4+d;
      if(seen.has(k)){pts.push([x*100+50,y*100+50]);break}
      seen.add(k);
      const nx=x+DX[d],ny=y+DY[d];
      if(nx<0||ny<0||nx>=W||ny>=H){pts.push([x*100+50+DX[d]*50,y*100+50+DY[d]*50]);break}
      const c=cells[ny*W+nx];
      if(c.t==='W'||c.t==='E'){pts.push([x*100+50+DX[d]*54,y*100+50+DY[d]*54]);break}
      x=nx;y=ny;if(rec)rec[ny*W+nx]=d;
      if(c.t==='G')lit.add(ny*W+nx);
      if(c.t==='M'){d=(orient(c)===0?SL:BS)[d];pts.push([x*100+50,y*100+50])}
      else if(c.t==='P'){pts.push([x*100+50,y*100+50]);segs.push(pts);x=c.to%W;y=Math.floor(c.to/W);pts=[[x*100+50,y*100+50]];seen.add((y*W+x)*4+d)}
      else if(c.t==='S')beams.push([x,y,c.sd]);
    }
    segs.push(pts);
  }
  return{pts:segs[0],segs,lit};
}
function lGen(n0){const n=hardN(n0);
  const size=n<8?5:n<22?6:n<40?7:n<120?8:9;
  const P={size,turns:Math.min(2+Math.floor(n*0.3),size*2+1),gems:Math.min(2+Math.floor(n/9),n<120?7:8),
    decoys:Math.min(Math.floor(n/4),size+2+lvI(n,0,6)),walls:n<4?0:Math.min(1+Math.floor(n/7),size+lvI(n,0,4)),fixed:n<10?0.45:n<30?0.3:n<60?0.18:lvU(n,.15,.04)};
  for(let a=0;a<2000;a++){
    const r=rng(n0*7919+a*104729+17);
    const W=P.size,H=P.size,cells=Array.from({length:W*H},()=>({t:'.'}));
    const side=Math.floor(r()*4);let x,y,d;
    if(side===0){x=0;y=Math.floor(r()*H);d=0}else if(side===1){x=W-1;y=Math.floor(r()*H);d=2}
    else if(side===2){y=0;x=Math.floor(r()*W);d=1}else{y=H-1;x=Math.floor(r()*W);d=3}
    const ex=x,ey=y,ed=d;cells[y*W+x].t='E';
    const vis=new Set([y*W+x]);
    const ok=(px,py,dd)=>{const nx=px+DX[dd],ny=py+DY[dd];return nx>=0&&ny>=0&&nx<W&&ny<H&&!vis.has(ny*W+nx)};
    x+=DX[d];y+=DY[d];
    if(x<0||y<0||x>=W||y>=H)continue;
    vis.add(y*W+x);
    const path=[];let turns=0,run=0;
    for(let s=0;s<W*H;s++){
      const i=y*W+x;
      const tr=[(d+1)%4,(d+3)%4].filter(t=>ok(x,y,t));
      let nd=-1;
      if(turns>=P.turns&&run>=1&&r()<0.35){path.push({i,m:false});break}
      if(turns<P.turns&&tr.length&&run>=1&&r()<0.55)nd=pick(r,tr);
      else if(ok(x,y,d))nd=d;
      else if(tr.length&&turns<P.turns+2)nd=pick(r,tr);
      if(nd<0){path.push({i,m:false});break}
      if(nd!==d){path.push({i,m:true,sol:SL[d]===nd?0:1});turns++;run=0}else{path.push({i,m:false});run++}
      d=nd;x+=DX[d];y+=DY[d];vis.add(y*W+x);
    }
    const last=path[path.length-1];
    if(last.m||turns<Math.max(1,P.turns-1))continue;
    const plain=path.filter(p=>!p.m);
    if(plain.length<P.gems)continue;
    const gemCells=[last,...shuffle(r,plain.slice(0,-1)).slice(0,P.gems-1)];
    for(const g of gemCells)cells[g.i].t='G';
    const mirrors=shuffle(r,path.filter(p=>p.m));
    const nFixed=Math.min(Math.floor(mirrors.length*P.fixed),mirrors.length-1);
    mirrors.forEach((p,k)=>{cells[p.i]={t:'M',sol:p.sol,rot:p.sol,fixed:k<nFixed,path:true}});
    // v18 第2章起：傳送蟲洞（把一段直線換成兩個蟲洞，中間變成牆）
    if(n0>=10&&(n<30||r()<.6)){const runs=[];let st=-1;for(let k=0;k<=path.length;k++){const ok=k<path.length-1&&!path[k].m&&cells[path[k].i].t==='.';if(ok){if(st<0)st=k}else{if(st>=0&&k-st>=4)runs.push([st,k-1]);st=-1}}
      if(runs.length){const [s0,s1]=pick(r,runs),A=path[s0].i,B=path[s1].i;cells[A]={t:'P',to:B};cells[B]={t:'P',to:A};for(let k=s0+1;k<s1;k++)cells[path[k].i].t='W'}}
    // v18 第4章起：分光稜鏡（光經過時多分出一道側光，去照另一顆寶石）
    let extraGem=0;
    if(n0>=30){const rec={};lTrace({W,H,cells,ex,ey,ed},c=>c.sol>=0?c.sol:ori(c),rec);
      for(const p of shuffle(r,path.filter(p=>!p.m&&cells[p.i].t==='.'&&rec[p.i]!==undefined))){const d0=rec[p.i],sd=pick(r,[(d0+1)%4,(d0+3)%4]);
        let x=p.i%W,y=Math.floor(p.i/W);const ray=[];for(;;){x+=DX[sd];y+=DY[sd];if(x<0||y<0||x>=W||y>=H)break;const j=y*W+x;if(cells[j].t!=='.'||vis.has(j))break;ray.push(j)}
        if(ray.length<2)continue;cells[p.i]={t:'S',sd};const gj=ray[1+Math.floor(r()*(ray.length-1))];cells[gj].t='G';extraGem=1;ray.forEach(j=>vis.add(j));break}}
    const empty=shuffle(r,cells.map((c,i)=>c.t==='.'&&!vis.has(i)?i:-1).filter(i=>i>=0));
    for(let k=0;k<P.decoys&&empty.length;k++){cells[empty.pop()]={t:'M',sol:-1,rot:Math.floor(r()*2),fixed:false,path:false}}
    for(let k=0;k<P.walls&&empty.length;k++){cells[empty.pop()].t='W'}
    const L={n,W,H,cells,ex,ey,ed,gems:gemCells.length+extraGem};
    if(lTrace(L,c=>c.sol>=0?c.sol:ori(c)).lit.size!==L.gems)continue;
    const rot=cells.filter(c=>c.t==='M'&&!c.fixed),pm=rot.filter(c=>c.path);
    const need=n<3?1:n<15?2:Math.min(pm.length,3+Math.floor(n/12));
    for(let t=0;t<50;t++){
      rot.forEach(c=>c.rot=Math.floor(r()*2));
      if(n>=60)shuffle(r,pm.slice()).slice(0,Math.min(need,pm.length)).forEach(c=>c.rot=1-c.sol);
      const wrong=pm.filter(c=>ori(c)!==c.sol).length;
      if(wrong>=Math.min(need,pm.length)&&lTrace(L,ori).lit.size<L.gems){L.par=wrong;break}
    }
    if(L.par===undefined)continue;
    return L;
  }
}
const light={id:'light',name:'折光',color:'#ffcf8a',desc:'點鏡子讓它轉向，把光線折到每一顆寶石上。灰色鏡子是固定的，黑色方塊會擋光。',
  icon:'<rect x="10" y="10" width="56" height="56" rx="8" fill="#1f3150"/><path d="M16 52H38V24H60" fill="none" stroke="#ffcf8a" stroke-width="5" stroke-linejoin="round"/><path d="M32 58L44 46M32 18L44 30" stroke="#dfeaf7" stroke-width="5" stroke-linecap="round"/><path d="M60 16L66 24L60 32L54 24Z" fill="#ff6f61"/>',
  start(n0,el,ui){const n=hardN(n0);
    const L=lGen(n0);let moves=0,hist=[],hints=0,won=false;
    const {W,H,cells}=L;
    let t='',it='';
    cells.forEach((c,i)=>{
      const x=i%W,y=Math.floor(i/W),cx=x*100+50,cy=y*100+50;
      t+=`<rect class="tile" x="${x*100+4}" y="${y*100+4}" width="92" height="92" rx="16"/>`;
      if(c.t==='W')it+=`<rect class="wall" x="${x*100+8}" y="${y*100+8}" width="84" height="84" rx="14"/>`;
      else if(c.t==='E')it+=`<g transform="translate(${cx} ${cy}) rotate(${L.ed*90})"><circle class="em" r="30"/><path class="emt" d="M-8 -15L17 0L-8 15Z"/></g>`;
      else if(c.t==='G')it+=`<g class="gem" id="c${i}" transform="translate(${cx} ${cy})"><path d="M0 -27L24 0L0 27L-24 0Z"/></g>`;
      else if(c.t==='P')it+=`<g class="ptl" transform="translate(${cx} ${cy})"><circle r="38"/><circle r="26"/><circle r="13"/></g>`;
      else if(c.t==='S')it+=`<g class="prism" transform="translate(${cx} ${cy}) rotate(${c.sd*90})"><path d="M-30 26L0 -30L30 26Z"/><path d="M14 0H44" class="pd"/></g>`;
      else if(c.t==='M')it+=`<g class="mir${c.fixed?' fixed':''}" id="c${i}" transform="translate(${cx} ${cy})"><g class="r" style="transform:rotate(${-45+90*c.rot}deg)"><rect x="-40" y="-7" width="80" height="14" rx="7"/></g><circle class="pin" r="6"/></g>`;
    });
    el.innerHTML=`<svg class="board" viewBox="-6 -6 ${W*100+12} ${H*100+12}" preserveAspectRatio="xMidYMid meet">${t}<path class="glow"/><path class="core"/>${it}</svg>`;
    const svg=el.firstChild,q=s=>svg.querySelector(s);
    ui.tip(['點一下鏡子，它會轉向。讓光照到所有寶石就過關。','灰色的鏡子是固定的，不能轉。','','有些鏡子是用來混淆你的，不一定要用到。','黑色方塊會擋住光線。'][n]||'');
    function turn(i,dir){const c=cells[i];c.rot+=dir;q('#c'+i+' .r').style.transform=`rotate(${-45+90*c.rot}deg)`}
    let was=new Set(),same=-1,spin=0;const X3=LITE.mount(el,svg,L,cells,ori);
    function update(){
      const {segs,lit}=lTrace(L,ori),p=(X3&&X3.set(segs,lit),segs.map(s=>'M'+s.map(v=>v.join(' ')).join('L')).join(''));
      q('.glow').setAttribute('d',p);q('.core').setAttribute('d',p);
      cells.forEach((c,i)=>{if(c.t==='G')q('#c'+i).classList.toggle('lit',lit.has(i))});
      let k=0;lit.forEach(i=>{if(!was.has(i))JOY.sparkEl(q('#c'+i),'#ffcf8a',k++)});was=lit;
      ui.moves(moves);
      if(!won&&lit.size===L.gems){won=true;
        ui.win(moves<=L.par*2+4&&hints<3?3:2,`用了 ${moves} 步`)}
    }
    svg.addEventListener('click',e=>{
      if(won)return;
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const x=Math.floor(p.x/100),y=Math.floor(p.y/100);
      if(x<0||y<0||x>=W||y>=H)return;
      const i=y*W+x,c=cells[i];
      if(c.t!=='M')return;
      if(c.fixed){beep(140,0.06,'sine',0.05);return}
      turn(i,1);hist.push(i);moves++;beep(520+Math.random()*80);
      spin=i===same?spin+1:1;same=i;
      if(spin===8&&!svg.classList.contains('rainbow')){svg.classList.add('rainbow');X3&&X3.rainbow();JOY.bonus('彩虹光');JOY.pop('鏡子轉暈了！','#b388ff','光線變成彩虹色')}
      update();
    });
    update();
    return{
      undo(){if(won||!hist.length)return;turn(hist.pop(),-1);moves++;beep(380);update()},
      hint(){
        if(won)return;
        const i=cells.findIndex(c=>c.t==='M'&&c.path&&!c.fixed&&ori(c)!==c.sol);
        if(i<0)return;
        hints++;turn(i,1);cells[i].fixed=cells[i].hint=true;q('#c'+i).classList.add('fixed','hint');beep(660,0.12);update();
      },
      gift(){if(won||anims)return'';const i=cells.findIndex(c=>c.t==='M'&&c.path&&!c.fixed&&ori(c)!==c.sol);if(i<0)return'';
        turn(i,1);cells[i].fixed=cells[i].hint=true;q('#c'+i).classList.add('fixed','hint');update();return'魔法修好一面鏡子'},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 遊戲：方塊填滿 ========== */
const SHAPES=['X','XX','X/X','XXX','X/X/X','XX/XX','XXXX','X/X/X/X','XX/X.','XX/.X','X./XX','.X/XX','XXX/.X.','.X./XXX','X./XX/X.','.X/XX/.X','XX./.XX','.XX/XX.','X./X./XX','XXX/X..','XX/.X/.X','..X/XXX','XXX/XXX/XXX','XXXXX','X/X/X/X/X','X../X../XXX','XXX/XXX'].map(s=>{
  const c=[];s.split('/').forEach((row,y)=>[...row].forEach((ch,x)=>ch==='X'&&c.push([x,y])));
  return{c,w:Math.max(...c.map(v=>v[0]))+1,h:Math.max(...c.map(v=>v[1]))+1}});
const blocks={id:'blocks',name:'方塊填滿',color:'#4cc9f0',desc:'把下方的形狀拖進格子，三塊都放完才會補新的。排滿一整行或一整列就會消除，消到目標行數就過關；放不下就輸了。一次消多行有 Combo 加倍分數，連續幾回合都有消除是 Streak 連擊，分數越滾越高，會記下每關最高分。',
  icon:'<g fill="#1f3150"><rect x="8" y="8" width="60" height="60" rx="8"/></g><g fill="#4cc9f0"><rect x="14" y="44" width="11" height="11" rx="2"/><rect x="27" y="44" width="11" height="11" rx="2"/><rect x="40" y="44" width="11" height="11" rx="2"/><rect x="53" y="44" width="11" height="11" rx="2"/></g><g fill="#ffd166"><rect x="27" y="18" width="11" height="11" rx="2"/><rect x="27" y="31" width="11" height="11" rx="2"/><rect x="40" y="31" width="11" height="11" rx="2"/></g>',
  start(n,el,ui){
    const F=FREE.run('blocks'),sv0=F&&F.sv,r=F?(F.seed?rng(F.seed):Math.random):rng(n*4111+9),N=8,goal=F?1e9:n<60?Math.min(3+Math.floor(n/2),26):lvI(n,27,48);
    const PAL=F?F.pal:COLORS,maxShape=F?SHAPES.length:n<5?13:n<15?22:SHAPES.length;
    let B=Array(N*N).fill(null),tray=[],lines=0,used=0,hist=[],over=false;
    const rocks=F?0:Math.min(Math.floor(n/3),16+lvI(n,0,8));
    for(let k=0;k<rocks;k++){const i=Math.floor(r()*N*N);B[i]='rock'}
    for(let y=0;y<N;y++){if([...Array(N)].every((_,x)=>B[y*N+x]))B[y*N]=null}
    for(let x=0;x<N;x++){if([...Array(N)].every((_,y)=>B[y*N+x]))B[x]=null}
    const BOMB=()=>({s:0,col:'#ff6f61',bomb:true});const NOVA=()=>({s:0,col:'#a855f7',bomb:true,nova:true});
    const shp=p=>p.sh||SHAPES[p.s];
    const rotSh=sh=>{const c=sh.c.map(([x,y])=>[sh.h-1-y,x]);return{c,w:sh.h,h:sh.w}};
    // v18 每章新機關：第2章起可點形狀旋轉；第4章起冰封寶箱格；第5章起連鎖超新星
    const ROT=F?F.k!=='pure':n>=10,ICE=F?(F.k==='ice'?8:0):n>=30?Math.min(14,2+Math.floor((n-30)/12)):0,NOVAON=F?F.k!=='pure':n>=40;let ice={};
    {let t=0;while(Object.keys(ice).length<ICE&&t++<200){const i=Math.floor(r()*N*N);if(!B[i])ice[i]=2}}
    const refill=()=>{tray=[0,1,2].map(()=>{const s=Math.floor(r()*maxShape);return{s,col:PAL[s%PAL.length]}});if(F&&anyFit&&!tray.some(p=>anyFit(shp(p)))){/* 至少給一塊放得下的 */const ok=SHAPES.map((_,i)=>i).filter(i=>anyFit(SHAPES[i]));if(ok.length){const s=ok[Math.floor(r()*ok.length)];tray[0]={s,col:PAL[s%PAL.length]}}}if(F?F.k!=='pure'&&r()<.08:n>2&&Math.random()<(n<60?0.1:lvU(n,.09,.04)))tray[Math.floor(Math.random()*3)]=BOMB()};
    /* 對照原作 Block Blast：三塊一組、Combo（一次多行）與 Streak（連續消除）計分、最高分 */
    let streak=0,score=0,msk=0,lvl=0;const BK='puzzlebox.blockbest';let best=0;try{best=(JSON.parse(localStorage.getItem(BK))||{})[n]||0}catch(e){}
    let anyFit=null;refill();let X3=null;if(F){best=F.best|0;if(sv0){B=sv0.B.slice();tray=sv0.tr.map(p=>p&&{...p});lines=sv0.ln;used=sv0.us;score=sv0.sc;streak=sv0.st|0;ice=Object.assign({},sv0.ic);lvl=Math.floor(lines/10);F.sv=null}}
    const keep=()=>{const s=FREE.of('blocks');s.sv=s.sv||{};s.sv[F.k]=over?{__v:Date.now()}:{__v:Date.now(),B:B.slice(),tr:tray,ln:lines,us:used,sc:score,st:streak,ic:ice};FREE.sv()};
    el.innerHTML=`<div class="bk"><div class="grid8">${'<i></i>'.repeat(N*N)}</div><div class="tray"><div data-k="0"></div><div data-k="1"></div><div data-k="2"></div></div></div>`;
    const grid=el.querySelector('.grid8'),cellsEl=[...grid.children],trayEl=el.querySelector('.tray');
    const fits=(sh,gx,gy)=>sh.c.every(([x,y])=>{const X=gx+x,Y=gy+y;return X>=0&&Y>=0&&X<N&&Y<N&&!B[Y*N+X]});
    anyFit=sh=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(fits(sh,x,y))return true;return false};
    function draw(){
      cellsEl.forEach((c,i)=>{c.className=(B[i]==='rock'?'rock':B[i]?'f':'')+(ice[i]?' ice ice'+ice[i]:'');c.style.background=B[i]&&B[i]!=='rock'?B[i]:''});
      [...trayEl.children].forEach((d,k)=>{
        const p=tray[k];
        if(!p){d.innerHTML='';return}
        const sh=shp(p),cs=Math.min(20,Math.floor(100/Math.max(sh.w,sh.h,3)));
        d.innerHTML=`<div class="pc" style="grid-template-columns:repeat(${sh.w},${cs}px);grid-template-rows:repeat(${sh.h},${cs}px)">${sh.c.map(([x,y])=>`<i style="grid-column:${x+1};grid-row:${y+1};background:${p.col}${p.bomb?';display:grid;place-items:center;color:#fff;font-size:14px;box-shadow:0 0 12px #ffd166':''}">${p.nova?'✦':p.bomb?'✹':''}</i>`).join('')}</div>${ROT&&!p.bomb&&sh.w*sh.h>1?'<b class="rot">⟳</b>':''}`;
        d.style.opacity=anyFit(sh)?1:.35;d.style.position='relative';
      });
      ui.moves(used);ui.tip((F?`${score} 分${best?score>best?'・正在破紀錄！':`・紀錄 ${best}`:''}・${lines} 行`:`已消除 ${lines} / ${goal} 行・分數 ${score}`+(best?`（最高 ${best}）`:''))+(ROT&&used<2?'・點一下形狀可以旋轉':''));
    }
    let drag=null;X3=TOYG.blocks(el,()=>({B,tray,ice,drag,N,rot:ROT,fit:p=>anyFit(shp(p)),shp}),grid,trayEl);
    function geom(){const rc=grid.getBoundingClientRect();const cs=(rc.width-12-3*(N-1))/N;return{rc,cs}}
    function pos(e){
      const {rc,cs}=geom(),sh=shp(drag.p),w=sh.w*cs+(sh.w-1)*3,h=sh.h*cs+(sh.h-1)*3;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8)drag.mv=1;
      const left=e.clientX-w/2,top=e.clientY-h-50;
      drag.el.style.left=left+'px';drag.el.style.top=top+'px';
      const gx=Math.round((left-rc.left-6)/(cs+3)),gy=Math.round((top-rc.top-6)/(cs+3));
      drag.gx=gx;drag.gy=gy;
      cellsEl.forEach(c=>c.classList.remove('pv'));
      drag.ok=fits(sh,gx,gy);
      if(drag.ok)sh.c.forEach(([x,y])=>cellsEl[(gy+y)*N+gx+x].classList.add('pv'));
    }
    trayEl.addEventListener('pointerdown',e=>{
      const d=e.target.closest('[data-k]');if(!d||over||e.isPrimary===false)return;
      document.querySelectorAll('body>.drag').forEach(x=>x.remove());drag=null;cellsEl.forEach(c=>c.classList.remove('pv'));
      const k=+d.dataset.k,p=tray[k];if(!p)return;
      const {cs}=geom(),sh=shp(p);
      const de=document.createElement('div');de.className='drag';
      de.style.gridTemplateColumns=`repeat(${sh.w},${cs}px)`;de.style.gridTemplateRows=`repeat(${sh.h},${cs}px)`;
      de.innerHTML=sh.c.map(([x,y])=>`<i style="grid-column:${x+1};grid-row:${y+1};background:${p.col}"></i>`).join('');
      document.body.appendChild(de);if(X3)de.style.opacity=0;
      drag={k,p,el:de,sx:e.clientX,sy:e.clientY};d.firstChild&&(d.firstChild.style.visibility='hidden');
      try{trayEl.setPointerCapture(e.pointerId)}catch(_){}
      pos(e);e.preventDefault();
    });
    trayEl.addEventListener('pointermove',e=>{if(drag){pos(e);e.preventDefault()}});
    const end=()=>{
      if(!drag)return;
      const {k,p,gx,gy,ok,mv}=drag;drag.el.remove();drag=null;
      cellsEl.forEach(c=>c.classList.remove('pv'));
      if(!mv&&ROT&&!p.bomb){tray[k]=Object.assign({},p,{sh:rotSh(shp(p))});beep(700,0.05);draw();return}
      if(ok){
        hist.push({B:B.slice(),tray:tray.slice(),lines,used,ice:Object.assign({},ice),score,streak});
        if(p.nova){for(let q=0;q<N;q++){B[gy*N+q]=null;B[q*N+gx]=null;cellsEl[gy*N+q].classList.add('pop');cellsEl[q*N+gx].classList.add('pop')}
          lines++;JOY.pop('超新星！','#a855f7','十字雷射清空一整排');beep(1175,0.2,'sine',0.06)}
        else if(p.bomb){for(let y=gy-1;y<=gy+1;y++)for(let x=gx-1;x<=gx+1;x++)if(x>=0&&y>=0&&x<N&&y<N){B[y*N+x]=null;cellsEl[y*N+x].classList.add('pop')}
          JOY.sparkEl(cellsEl[gy*N+gx],'#ff6f61');beep(160,0.25,'sawtooth',0.05)}
        else shp(p).c.forEach(([x,y])=>B[(gy+y)*N+gx+x]=p.col);
        tray[k]=null;used++;
        const full=[];
        for(let y=0;y<N;y++)if([...Array(N)].every((_,x)=>B[y*N+x]))for(let x=0;x<N;x++)full.push(y*N+x);
        let cnt=0;
        for(let y=0;y<N;y++)if([...Array(N)].every((_,x)=>B[y*N+x]))cnt++;
        for(let x=0;x<N;x++)if([...Array(N)].every((_,y)=>B[y*N+x])){cnt++;for(let y=0;y<N;y++)full.push(y*N+x)}
        streak=cnt?streak+1:p.bomb?streak:0;
        if(!p.bomb&&!p.nova)score+=shp(p).c.length;if(cnt){const gain=Math.round(cnt*10*cnt*(1+Math.max(0,streak-1)*.5));score+=gain;}
        if(cnt&&streak>=2){lines++;JOY.pop(`Streak ×${streak}`,'#4cc9f0',cnt>=2?`Combo ×${cnt}，分數大爆發`:'連續消除，多送 1 行')}
        else if(cnt>=2)JOY.pop(`Combo ×${cnt}！`,'#ffd166',`一次消 ${cnt} 行，分數 ×${cnt}`);
        if(NOVAON&&cnt&&streak>0&&streak%3===0){const e=tray.findIndex((v,q)=>q!==k&&!v);tray[e<0?k:e]=NOVA();JOY.pop('連鎖超新星','#a855f7','連續 3 回合消除，送你十字星爆方塊')}
        if(cnt){
          [...new Set(full)].forEach(i=>{if(ice[i]){ice[i]--;if(!ice[i]){delete ice[i];lines+=2;JOY.sparkEl(cellsEl[i],'#7dd3fc',1);JOY.pop('冰封寶箱打開！','#7dd3fc','多算 2 行')}}});
          lines+=cnt;[...new Set(full)].forEach(i=>B[i]=null);
          [600,800,1000].slice(0,Math.min(cnt+1,3)).forEach((f,q)=>beep(f,0.12,'sine',0.06,q*0.06));
        }else beep(420);
        if(F){msk=Math.max(msk,streak);if(cnt&&!B.some(v=>v)){score+=300;JOY.pop('整盤清空！','#ffd166','+300 分')}
          if(Math.floor(lines/10)>lvl){lvl=Math.floor(lines/10);score+=lvl*50;JOY.pop(`${lvl*10} 行！`,'#ffd166',`獎勵 +${lvl*50} 分`);if(F.k==='ice'){let t=0,q=Math.min(6,2+lvl);while(q&&t++<200){const i=Math.floor(r()*N*N);if(!B[i]&&!ice[i]){ice[i]=2;q--}}}}}
        if(tray.every(v=>!v))refill();
        draw();
        if(cnt)[...new Set(full)].forEach(i=>{cellsEl[i].classList.add('pop')});
        setTimeout(()=>cellsEl.forEach(c=>c.classList.remove('pop')),320);
        if(lines>=goal){over=true;const s=used<=goal*4?3:2;const nb=score>best;if(nb){try{const o=JSON.parse(localStorage.getItem(BK))||{};o[n]=score;localStorage.setItem(BK,JSON.stringify(o))}catch(e){}}ui.win(s,`分數 ${score}${nb?'（新紀錄！）':''}，消除 ${lines} 行`)}
        else if(!tray.some(v=>v&&(anyFit(shp(v))||(ROT&&!v.bomb&&[1,2,3].some(q=>{let t=shp(v);for(let z=0;z<q;z++)t=rotSh(t);return anyFit(t)}))))){over=true;if(F){keep();F.sc=[score,lines,msk];const t=`${score} 分・消除 ${lines} 行`;lines>=10?ui.win(lines>=60?3:lines>=30?2:1,t):ui.lose('沒有地方可以放了',t)}else ui.lose('沒有地方可以放了',`消除了 ${lines} / ${goal} 行`)}
        if(F&&!over)keep();
      }else draw();
    };
    trayEl.addEventListener('pointerup',end);trayEl.addEventListener('pointercancel',end);trayEl.addEventListener('lostpointercapture',()=>{if(drag)end()});
    const docUp=()=>{if(drag)end()};document.addEventListener('pointerup',docUp);document.addEventListener('pointercancel',docUp);
    draw();
    return{undo(){if(over||!hist.length)return;const h=hist.pop();B=h.B;tray=h.tray;lines=h.lines;used=h.used;ice=h.ice||ice;score=h.score||0;streak=h.streak||0;beep(380);draw()},
      gift(){if(over)return'';const k=tray.findIndex(v=>!v);tray[k<0?0:k]=BOMB();draw();return'炸彈方塊：放下去炸掉 3×3'},
      _B:()=>({B,tray,N,shp}),destroy(){X3&&X3.destroy();document.removeEventListener('pointerup',docUp);document.removeEventListener('pointercancel',docUp);drag&&drag.el.remove()}};
  }};

/* ========== 遊戲：倒水分色 ========== */
function wPoly(W,H){
  // 試管內腔多邊形（相對中心）：上方小圓角、下方半圓
  const l=-W/2+4,r=W/2-4,top=-H/2+3,R=(r-l)/2,cy=H/2-4-R,o=[];
  o.push([l,top],[r,top]);
  for(let k=0;k<=18;k++){const a=k/18*Math.PI;o.push([r-R+R*Math.cos(a),cy+R*Math.sin(a)])}
  return o;
}
// 重力方向 (gx,gy)，面積 = 多邊形在 g·p ≥ s 那一側的面積
function wArea(P,gx,gy,s){
  const o=[],n=P.length;
  for(let k=0;k<n;k++){
    const a=P[k],b=P[(k+1)%n],da=a[0]*gx+a[1]*gy-s,db=b[0]*gx+b[1]*gy-s;
    if(da>=0)o.push(a);
    if((da>=0)!==(db>=0)){const f=da/(da-db);o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}
  }
  let A=0;for(let k=0;k<o.length;k++){const a=o[k],b=o[(k+1)%o.length];A+=a[0]*b[1]-b[0]*a[1]}
  return Math.abs(A)/2;
}
const CAP=4;
const wDone=t=>t.every(x=>!x.length||(x.length===CAP&&x.every(c=>c===x[0])));
function wPour(t,i,j){
  const a=t[i],b=t[j];if(i===j||!a.length||b.length>=CAP)return 0;
  const c=a[a.length-1];if(b.length&&b[b.length-1]!==c)return 0;
  let run=1;while(run<a.length&&a[a.length-1-run]===c)run++;
  return Math.min(run,CAP-b.length);
}
function wList(t){
  const out=[];
  for(let i=0;i<t.length;i++)for(let j=0;j<t.length;j++){
    const amt=wPour(t,i,j);if(!amt)continue;
    const a=t[i],c=a[a.length-1];
    if(!t[j].length&&a.every(v=>v===c))continue;
    out.push([i,j,amt,t[j].length?0:1]);
  }
  return out.sort((x,y)=>x[3]-y[3]||y[2]-x[2]);
}
const wApply=(t,[i,j,amt])=>{const u=t.map(x=>x.slice());for(let q=0;q<amt;q++)u[j].push(u[i].pop());return u};
const wKey=t=>t.map(x=>x.join('')).sort().join('|');
function wSolve(t0,limit){
  const seen=new Set(),path=[];let nodes=0;
  const dfs=t=>{
    if(wDone(t))return true;
    if(++nodes>limit)return false;
    const k=wKey(t);if(seen.has(k))return false;seen.add(k);
    for(const m of wList(t)){path.push(m);if(dfs(wApply(t,m)))return true;path.pop();if(nodes>limit)return false}
    return false};
  return dfs(t0)?path:null;
}
function wGen(n0){const n=hardN(n0);
  const k=Math.min(3+Math.floor(n/5),12),empt=k>=10&&n<150?3:2;
  for(let a=0;a<400;a++){
    const r=rng(n0*131+a*7907+5);
    const balls=shuffle(r,[...Array(k*CAP)].map((_,i)=>(i%k).toString(36)));
    const tubes=[];for(let i=0;i<k;i++)tubes.push(balls.slice(i*CAP,i*CAP+CAP));
    if(tubes.some(x=>x.every(c=>c===x[0])))continue;
    for(let i=0;i<empt;i++)tubes.push([]);
    const sol=wSolve(tubes,n<60?20000:80000);
    if(sol)return{tubes,par:sol.length};
  }
}
const water={id:'water',name:'倒水分色',color:'#ff9fd2',desc:'點一管再點另一管，把最上面的顏色倒過去。只能倒在同色上面或空管裡，把每種顏色各自集中到一管。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><g stroke="#ffffff66" stroke-width="2" fill="none"><rect x="15" y="14" width="14" height="48" rx="7"/><rect x="31" y="14" width="14" height="48" rx="7"/><rect x="47" y="14" width="14" height="48" rx="7"/></g><g><rect x="17" y="48" width="10" height="12" rx="4" fill="#ff9fd2"/><rect x="17" y="35" width="10" height="11" rx="3" fill="#4cc9f0"/><rect x="33" y="48" width="10" height="12" rx="4" fill="#4cc9f0"/><rect x="33" y="35" width="10" height="11" rx="3" fill="#ff9fd2"/><rect x="33" y="22" width="10" height="11" rx="3" fill="#ffd166"/><rect x="49" y="48" width="10" height="12" rx="4" fill="#ffd166"/></g>',
  start(n0,el,ui){const n=hardN(n0);
    const G=wGen(n0);let t=G.tubes.map(x=>x.slice()),sel=-1,moves=0,hist=[],hints=0,won=false;
    const map=c=>COLORS[parseInt(c,36)];
    // v18：第2章起神秘藥層（下層先蓋住），第3章起軟木塞備用管（完成一管才彈開）
    const HID=new Set();if(n0>=10){const rh=rng(n0*61+5),p=n<60?Math.min(.75,.35+(n-10)*.01):lvU(n,.76,.95);t.forEach((x,i)=>x.forEach((_,s)=>{if(s<x.length-1&&rh()<p)HID.add(i+','+s)}))}
    let cork=n0>=20?t.length:-1;if(cork>=0)t.push([]);
    el.innerHTML='<div class="tubes"></div>';const box=el.firstChild;
    const X3=TUB.on();let dead=false,bk=null,T3=0,K3=1;/* 試管多的關卡自動縮小排好，不會被切掉 */const fit3=()=>{const W=el.clientWidth-8,H=el.clientHeight-8,m=t.length;if(W<50||H<50)return;let bk=0,bw=0;for(let q=5;q<9;q++){const w=q*54+(q-1)*15+16,rw=Math.ceil(m/q),h=rw*162+(rw-1)*40+50,k=Math.min(1,W/w,H/h);if(k>bk+.001){bk=k;bw=w}}K3=bk;const s=`width:${bw}px;max-width:none;flex:none;transform:scale(${bk.toFixed(4)})`;if(box._s!==s){box._s=s;box.style.width=bw+'px';box.style.maxWidth='none';box.style.flex='none';box.style.transform=`scale(${bk.toFixed(4)})`}};const fullT=new Map();if(X3){TUB.css();box.classList.add('x3');bk=TUB.back(el,box)}
    const isFull=x=>x.length===CAP&&x.every(c=>c===x[0]);let fullN=0,lastFull=-9,plan=null;
    function cheer(){const f=t.filter(isFull).length;if(f>fullN&&!won){t.forEach((x,i)=>{if(isFull(x))JOY.sparkEl(box.children[i],map(x[0]),2)});
        if(moves-lastFull<=3&&lastFull>0)JOY.pop('連續完成！','#ff9fd2');lastFull=moves;
        if(cork>=0){const b=box.children[cork];cork=-1;draw();JOY.pop('瓶塞彈開了！','#ffd98a','多一根空試管可以用');beep(990,.12,'sine',.06);if(b)JOY.sparkEl(box.children[t.length-1],'#ffd98a',1)}}fullN=f}
    function draw(){
      t.forEach((x,i)=>{if(x.length)HID.delete(i+','+(x.length-1))});
      box.style.setProperty('--th',t.length>12?'25px':t.length>9?'29px':'34px');
      box.innerHTML=t.map((x,i)=>`<button class="tube${i===sel?' sel':''}${i===cork?' cork':''}${x.length===CAP&&x.every(c=>c===x[0])?' full':''}" data-i="${i}" aria-label="試管 ${i+1}"><canvas></canvas></button>`).join('');
      if(X3)fit3();paintAll();ui.moves(moves);
    }
    let anims=0,pendWin=false;const vis=new Map(),Q=[];
    /* ===== 真實液體：玻璃試管固定不變形，液體用畫布畫，液面永遠對齊重力 ===== */
    const TW=54,TH=162,TUNIT=(()=>{const A=wArea(wPoly(TW,TH),0,1,-1e4);return A/4.6})();
    const TPOLY=wPoly(TW,TH);
    const hidC='#2b3652';
    const segsOf=(x,i)=>{const o=[];x.forEach((c,s)=>{const col=HID.has(i+','+s)?hidC:map(c);if(o.length&&o[o.length-1].c===col)o[o.length-1].a++;else o.push({c:col,a:1,h:col===hidC})});return o};
    function trunc(sg,V){const o=[];let r=V;for(const q of sg){if(r<=1e-4)break;const a=Math.min(q.a,r);o.push({c:q.c,a,h:q.h});r-=a}return o}
    function addTop(sg,c,a){const o=sg.map(q=>({c:q.c,a:q.a,h:q.h}));if(a<=1e-4)return o;if(o.length&&o[o.length-1].c===c)o[o.length-1].a+=a;else o.push({c,a});return o}
    function paint(cv,sg,psi,amp,ph,i){
      if(X3){const busy=vis.has(i)||Q.some(o=>o.i===i||o.j===i),f=!busy&&isFull(t[i]||[]);if(!f)fullT.delete(i);else if(!fullT.has(i))fullT.set(i,T3);TUB.paint(cv,sg,psi,amp,ph,{i,t:T3,sel:i===sel,cork:i===cork,full:f?Math.min(1,.02+(T3-fullT.get(i))*3):0},TPOLY,wArea,TUNIT,wv);return}
      const dpr=Math.min(2,window.devicePixelRatio||1);
      if(cv.width!==TW*dpr){cv.width=TW*dpr;cv.height=TH*dpr;cv.style.width=TW+'px';cv.style.height=TH+'px'}
      const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,TW,TH);
      const sx=Math.sin(psi),cy=Math.cos(psi);
      g.save();g.beginPath();TPOLY.forEach((p,k)=>k?g.lineTo(p[0]+TW/2,p[1]+TH/2):g.moveTo(p[0]+TW/2,p[1]+TH/2));g.closePath();g.clip();
      let tot=0;sg.forEach(q=>tot+=q.a);
      if(tot>1e-3){
        // 各層頂面位置：由上往下累計體積，二分搜尋
        const tops=[];let cum=tot;
        const lvl=v=>{let lo=-TH,hi=TH;for(let k=0;k<22;k++){const m=(lo+hi)/2;if(wArea(TPOLY,sx,cy,m)/TUNIT>v)lo=m;else hi=m}return(lo+hi)/2};
        const cums=[];let c2=0;sg.forEach(q=>{c2+=q.a;cums.push(c2)});
        const sTop=cums.map(lvl);
        g.save();g.transform(cy,-sx,sx,cy,TW/2,TH/2);
        for(let k=sg.length-1;k>=0;k--){
          const top=sTop[k],A=k===sg.length-1?amp:0;
          g.fillStyle=sg[k].c;g.beginPath();g.moveTo(-90,top+wv(-90,A,ph));
          for(let x=-90;x<=90;x+=6)g.lineTo(x,top+wv(x,A,ph));
          g.lineTo(90,TH);g.lineTo(-90,TH);g.closePath();g.fill();
        }
        // 液面高光
        const k=sg.length-1,top=sTop[k];
        g.strokeStyle='#ffffffb0';g.lineWidth=1.6;g.beginPath();
        for(let x=-30;x<=30;x+=4){const y=top+wv(x,amp,ph)+.8;x===-30?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();
        for(let q=0;q<k;q++){g.strokeStyle='#ffffff30';g.lineWidth=1;g.beginPath();g.moveTo(-40,sTop[q]);g.lineTo(40,sTop[q]);g.stroke()}
        g.restore();
        // 立體感：左亮右暗
        const gr=g.createLinearGradient(0,0,TW,0);gr.addColorStop(0,'#ffffff55');gr.addColorStop(.22,'#ffffff00');gr.addColorStop(.7,'#00000000');gr.addColorStop(1,'#00000066');
        g.fillStyle=gr;g.fillRect(0,0,TW,TH);
      }
      g.restore();
    }
    function wv(x,A,ph){return A?A*Math.sin(x*.18+ph)+A*.4*Math.sin(x*.41-ph*1.7):0}
    function paintAll(){[...box.children].forEach((b,i)=>{const cv=b.querySelector('canvas');if(!cv)return;
      const v=vis.get(i);
      if(v){paint(cv,v.sg,v.psi,v.amp,v.ph,i);b.style.transition='none';b.style.zIndex=v.z||'';b.style.transformOrigin='50% 0';if(v.tf)b.style.transform=v.tf}
      else{const m=Q.find(o=>o.i===i||o.j===i);paint(cv,m?(m.i===i?m.sg1:m.sg2):segsOf(t[i],i),0,0,0,i)}});if(bk)bk.sync()}
    /* 沒在倒水時，氣泡和完成的光澤也要動：每格輪流重畫幾管 */
    if(X3){let k=0,l0=0;const idle=n=>{if(dead||!box.isConnected)return;requestAnimationFrame(idle);T3+=Math.min(.05,(n-l0)/1000||0);l0=n;SOLID.warm(4);const c=box.children.length;for(let z=0;z<3&&z<c;z++){k=(k+1)%c;if(vis.has(k)&&anims)continue;const cv=box.children[k].querySelector('canvas'),m=Q.find(o=>o.i===k||o.j===k);if(cv)paint(cv,m?(m.i===k?m.sg1:m.sg2):segsOf(t[k],k),0,0,0,k)}if(!anims)fit3();bk.sync()};requestAnimationFrame(idle)}
    // 倒水動畫：可以同時多組進行。邏輯狀態一點完就更新，動畫只是畫面；碰到還在動畫中的試管就排隊
    function pump(){
      for(let q=0;q<Q.length;q++){
        const m=Q[q];if(m.running)continue;
        if(Q.slice(0,q).some(o=>o.i===m.i||o.i===m.j||o.j===m.i||o.j===m.j))continue;
        m.running=true;run(m);
      }
    }
    function endAnim(m){
      Q.splice(Q.indexOf(m),1);vis.delete(m.i);vis.delete(m.j);
      [m.i,m.j].forEach(k=>{const b=box.children[k];if(b){b.style.transform='';b.style.transition='';b.style.zIndex='';b.style.transformOrigin=''}});
      anims--;
      paintAll();cheer();
      if(!anims&&pendWin){pendWin=false;after()}
      pump();
    }
    function run(m){
      const {i,j,amt,sg1,sg2}=m;
      const b0=box.children[i],b02=box.children[j];
      if(!b0||!b02||matchMedia('(prefers-reduced-motion:reduce)').matches){endAnim(m);return}
      const B1=()=>box.children[i],B2=()=>box.children[j];
      const sel0=B1().classList.contains('sel');
      B1().classList.remove('sel');B1().style.transition='none';
      vis.set(i,{sg:sg1,psi:0,amp:0,ph:0,z:50});vis.set(j,{sg:sg2,psi:0,amp:0,ph:0});
      const rc=b=>{const r=b.getBoundingClientRect();return{left:r.left/K3,top:r.top/K3,width:r.width/K3}},r1=rc(B1()),r2=rc(B2());
      const ox=r1.left+r1.width/2,oy=r1.top+(sel0?16:0);
      const side=(r2.left+r2.width/2)>=ox?1:-1,lx=side*(TW/2-5),ly=3;
      const tx=r2.left+r2.width/2,ty=r2.top-34;
      const col=sg1[sg1.length-1].c;
      let V0=0;sg1.forEach(q=>V0+=q.a);let V2=0;sg2.forEach(q=>V2+=q.a);const Vf=V0-amt;
      const vmax=th=>{const r=th*Math.PI/180;return wArea(TPOLY,Math.sin(r),Math.cos(r),(side*(TW/2-4))*Math.sin(r)+(-TH/2+3)*Math.cos(r))/TUNIT};
      let thf=108;for(let d=0;d<=108;d++){if(vmax(side*d)<=Vf+.02){thf=d;break}}
      thf*=side;
      const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
      const tP=210+110*amt,hold=60,ret=170,tot=tP+hold+ret;
      const ov=document.createElement('canvas');ov.width=innerWidth;ov.height=innerHeight;
      ov.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:60';document.body.appendChild(ov);
      const og=ov.getContext('2d'),fx3=X3?SOLID.fx():null;if(X3){ov.width=innerWidth*2;ov.height=innerHeight*2;og.scale(2*K3,2*K3)}
      let t0=0,last=0,V=V0,phi=0,phv=0,thPrev=0,wPrev=0,rip=0,flowS=0;
      function frame(now){
        if(!t0){t0=now;last=now}
        const tt=now-t0,dt=Math.min(.05,(now-last)/1000)||.016;last=now;
        let th,e;
        if(tt<tP){th=thf*ease(tt/tP);e=ease(tt/190)}
        else if(tt<tP+hold){th=thf;e=1}
        else{const q=ease((tt-tP-hold)/ret);th=thf*(1-q);e=1-q}
        const r=th*Math.PI/180;
        const prevV=V;
        if(tt<tP)V=Math.max(Vf,Math.min(V,vmax(th)));else V=Vf;
        const flow=(prevV-V)/dt;flowS+=(flow-flowS)*.35;
        const rx=lx*Math.cos(r)-ly*Math.sin(r),ry=lx*Math.sin(r)+ly*Math.cos(r);
        const Tx=(tx-ox-rx)*e,Ty=(ty-oy-ry)*e;
        const tf=`translate(${Tx}px,${Ty}px) rotate(${th}deg)`;
        const w=(r-thPrev)/dt;phv+=(-90*phi-5*phv)*dt-.35*(w-wPrev);phi+=phv*dt;phi=Math.max(-.5,Math.min(.5,phi));thPrev=r;wPrev=w;
        const poured=V0-V;rip=Math.max(rip*.96,Math.min(3,flowS*1.1));
        const v1=vis.get(i),v2=vis.get(j);
        v1.sg=trunc(sg1,V);v1.psi=r+phi;v1.amp=Math.min(1.6,Math.abs(phv)*1.2);v1.ph=tt*.012;v1.tf=tf;
        v2.sg=addTop(sg2,col,poured);v2.amp=rip;v2.ph=tt*.02;
        const b1=B1(),b2=B2();
        if(b1){b1.classList.remove('sel');b1.style.transition='none';b1.style.zIndex=50;b1.style.transformOrigin='50% 0';b1.style.transform=tf;const c=b1.querySelector('canvas');if(c)paint(c,v1.sg,v1.psi,v1.amp,v1.ph,i)}
        if(b2){const c=b2.querySelector('canvas');if(c)paint(c,v2.sg,0,v2.amp,v2.ph,j)}
        og.clearRect(0,0,ov.width,ov.height);
        if(flowS>.05&&tt<tP+60){
          const lipX=ox+Tx+rx,lipY=oy+Ty+ry;
          let sS=0;{let lo=-TH,hi=TH;const v=V2+poured;for(let k=0;k<20;k++){const mm=(lo+hi)/2;if(wArea(TPOLY,0,1,mm)/TUNIT>v)lo=mm;else hi=mm}sS=lo}
          const sy=r2.top+TH/2+sS,wd=2.5+Math.min(4.5,flowS*2);
          if(X3)TUB.pour(og,lipX,lipY,tx,sy,wd,col,side,tt/1000,fx3,dt);else{
          og.fillStyle=col;og.globalAlpha=.92;
          og.beginPath();og.moveTo(lipX-wd/2,lipY);og.quadraticCurveTo(lipX-wd/2+side*4,(lipY+sy)/2,tx-wd/2,sy);og.lineTo(tx+wd/2,sy);og.quadraticCurveTo(lipX+wd/2+side*4,(lipY+sy)/2,lipX+wd/2,lipY);og.closePath();og.fill();
          og.globalAlpha=.5;og.fillStyle='#fff';og.fillRect(tx-wd/4,Math.min(lipY+6,sy-4),wd/4,Math.max(0,sy-lipY-12));
          og.globalAlpha=.8;og.fillStyle=col;
          for(let q=0;q<5;q++){const a=(tt*.01+q*1.3)%3,px=tx+(q%2?1:-1)*(3+a*5),py=sy-a*6+a*a*3;og.beginPath();og.arc(px,py,1.6,0,7);og.fill()}
          og.globalAlpha=1}
        }
        if(fx3)fx3.draw(og,dt);
        if(tt<tot)requestAnimationFrame(frame);else{ov.remove();endAnim(m)}
      }
      beep(300,.5,'sine',.04);
      requestAnimationFrame(frame);
    }
    function lastPost(k){
      for(let q=Q.length-1;q>=0;q--){if(Q[q].i===k)return Q[q].post1;if(Q[q].j===k)return Q[q].post2}
      return null;
    }
    function move(from,to,amt){
      const sg1=lastPost(from)||segsOf(t[from],from),sg2=lastPost(to)||segsOf(t[to],to);
      hist.push(t);t=wApply(t,[from,to,amt]);moves++;sel=-1;
      draw();
      const post1=segsOf(t[from],from),post2=segsOf(t[to],to);
      Q.push({i:from,j:to,amt,sg1,sg2,post1,post2});anims++;
      paintAll();pump();
      if(wDone(t))pendWin=true;else ui.tip(wList(t).length?'':'沒有步可以走了，按「復原」或「重來」。');
    }
    function after(){
      if(wDone(t)){won=true;let s=moves<=G.par*2+4&&hints<3?3:2;
        [660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09));ui.win(s,`用了 ${moves} 步`);return}
      ui.tip(wList(t).length?'':'沒有步可以走了，按「復原」或「重來」。');
    }
    box.addEventListener('click',e=>{
      let b=e.target.closest('.tube');
      // 試管被拿去倒水移開時，點它原本的位置也算點到那一管（用版面位置判斷，不受動畫位移影響）
      if(!b&&e.target===box||b&&b.style.transform){const px=e.clientX,py=e.clientY;
        const hit=[...box.children].find(c=>{const P=c.offsetParent.getBoundingClientRect(),L=P.left+c.offsetLeft*K3+c.offsetParent.clientLeft-c.offsetParent.scrollLeft,T=P.top+c.offsetTop*K3+c.offsetParent.clientTop-c.offsetParent.scrollTop;return px>=L&&px<=L+c.offsetWidth*K3&&py>=T&&py<=T+c.offsetHeight*K3});if(hit)b=hit}
      if(!b||won||wDone(t))return;const i=+b.dataset.i;
      if(i===cork){beep(160,0.06,'sine',0.05);ui.tip('軟木塞封住了：先完成任何一管，瓶塞就會彈開。');return}
      if(sel<0){if(t[i].length){sel=i;beep(500)}}
      else if(sel===i)sel=-1;
      else{const amt=wPour(t,sel,i);
        if(amt){move(sel,i,amt);beep(620);return}
        else{sel=t[i].length?i:-1;beep(160,0.06,'sine',0.05)}}
      draw();cheer();
    });
    ui.tip(n===0?'點一管選起來，再點另一管把顏色倒過去。':'');
    draw();
    return{
      undo(){if(won||anims||!hist.length)return;t=hist.pop();sel=-1;moves++;beep(380);ui.tip('');draw()},
      hint(){if(won||anims)return;const s=plan&&plan.k===JSON.stringify(t)&&plan.m.length?plan.m:wSolve(cork>=0?t.filter((_,i)=>i!==cork):t,30000);
        if(!s||!s.length){ui.tip('這樣已經解不開了，先按「復原」往回走幾步。');return}
        hints++;const mv=s[0];plan={m:s.slice(1),k:JSON.stringify(wApply(t,mv))};move(mv[0],mv[1],mv[2]);beep(660,0.12)},
      gift(){if(won||anims)return'';if(cork>=0){t=[...t.slice(0,cork),[],...t.slice(cork)];hist=hist.map(h=>[...h.slice(0,cork),[],...h.slice(cork)]);cork++}else{t=[...t,[]];hist=hist.map(h=>[...h,[]])}sel=-1;draw();ui.tip('');return'多一根空試管'},destroy(){dead=true}};
  }};

