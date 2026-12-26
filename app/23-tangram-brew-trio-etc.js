/* ========== 七巧星座（七巧板類原創版：七塊拼片可旋轉翻面，拼滿星座剪影）========== */
const TGQ=(x,y,q)=>q===0?[x+.5,y+1/6]:q===1?[x+5/6,y+.5]:q===2?[x+.5,y+5/6]:[x+1/6,y+.5];
const TGF=(px,py)=>{const x=Math.floor(px),y=Math.floor(py),fx=px-x,fy=py-y;return[x,y,fy<fx&&fy<1-fx?0:fy>fx&&fy>1-fx?2:fx>fy?1:3]};
const TGT=[[[0,0,3],[0,0,2],[0,1,0],[0,1,1],[0,1,2],[0,1,3],[1,1,3],[1,1,2]],[[0,0,3],[0,0,2],[0,1,0],[0,1,1],[0,1,2],[0,1,3],[1,1,3],[1,1,2]],
  [[0,0,1],[0,0,2],[1,0,3],[1,0,2]],[[0,0,3],[0,0,2]],[[0,0,3],[0,0,2]],[[0,0,0],[0,0,1],[0,0,2],[0,0,3]],[[0,0,1],[0,0,2],[1,0,0],[1,0,3]]];
const TGK=[0,0,1,2,2,3,4],TGCOL=['#ff8fa3','#4cc9f0','#ffd166','#7ae582','#b388ff','#ff9f43','#5eead4'];
function tgXf(Q,rot,flip){let p=Q.map(([x,y,q])=>TGQ(x,y,q));if(flip)p=p.map(([a,b])=>[-a,b]);for(let k=0;k<rot;k++)p=p.map(([a,b])=>[-b,a]);
  let R=p.map(([a,b])=>TGF(a,b));const mx=Math.min(...R.map(z=>z[0])),my=Math.min(...R.map(z=>z[1]));return R.map(([x,y,q])=>[x-mx,y-my,q])}
const tgKey=(x,y,q)=>x+','+y+','+q;
const tgNb=(x,y,q)=>q===0?[[x,y,1],[x,y,3],[x,y-1,2]]:q===1?[[x,y,0],[x,y,2],[x+1,y,3]]:q===2?[[x,y,1],[x,y,3],[x,y+1,0]]:[[x,y,0],[x,y,2],[x-1,y,1]];
const tgPoly=(x,y,q,Z,ox=0,oy=0)=>{const c=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],a=c[q],b=c[(q+1)%4];return[[x+.5,y+.5],a,b].map(([u,v])=>`${(ox+u*Z).toFixed(1)},${(oy+v*Z).toFixed(1)}`).join(' ')};
function tgGen(n0){const n=hardN(n0);const K=n<5?3:n<15?4:n<35?5:n<70?6:7,G=8;
  for(let at=0;;at++){const r=rng(n0*4243+at*97+5);const ids=K===7?[0,1,2,3,4,5,6]:shuffle(r,[0,1,2,3,4,5,6]).slice(0,K);const occ=new Map(),out=[];let fail=false;
    for(const id of ids){let best=null;
      for(let t=0;t<(out.length?140:1);t++){const rot=Math.floor(r()*4),flip=r()<.5?1:0,Q=tgXf(TGT[id],rot,flip),ox=out.length?Math.floor(r()*(G-1)):3,oy=out.length?Math.floor(r()*(G-1)):3;
        const S=Q.map(([x,y,q])=>[x+ox,y+oy,q]);if(S.some(([x,y])=>x<0||y<0||x>=G||y>=G)||S.some(z=>occ.has(tgKey(...z))))continue;
        let sh=0;S.forEach(z=>tgNb(...z).forEach(w=>{if(occ.has(tgKey(...w)))sh++}));if(out.length&&sh<2)continue;const sc=sh+r()*1.5;if(!best||sc>best.sc)best={sc,rot,flip,ox,oy,S}}
      if(!best){fail=true;break}best.S.forEach(z=>occ.set(tgKey(...z),out.length));out.push({id,rot:best.rot,flip:best.flip,ox:best.ox,oy:best.oy})}
    if(fail&&at<80)continue;
    const all=[...occ.keys()].map(k=>k.split(',').map(Number)),mnx=Math.min(...all.map(z=>z[0])),mxx=Math.max(...all.map(z=>z[0])),mny=Math.min(...all.map(z=>z[1])),mxy=Math.max(...all.map(z=>z[1]));
    const sx=Math.floor((G-(mxx-mnx+1))/2)-mnx,sy=Math.floor((G-(mxy-mny+1))/2)-mny;out.forEach(p=>{p.ox+=sx;p.oy+=sy});
    const sil=new Set(all.map(([x,y,q])=>tgKey(x+sx,y+sy,q)));return{G,pcs:out,sil}}}
const tangram={id:'tangram',wing:'observatory',name:'七巧星座',color:'#ff8fa3',
  desc:'把下方的拼片拖進上面的星座剪影裡，全部拼片剛好填滿剪影就過關。點一下拼片轉 90 度；選好拼片後按「翻面」可以左右翻轉（平行四邊形一定會用到）。拼片要完整放在剪影裡、不能重疊才放得進去，放不進去會彈回下方。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#16163a"/><path d="M14 14H62L38 38Z" fill="#ff8fa3"/><path d="M14 14V62L38 38Z" fill="#4cc9f0"/><path d="M62 14V38L50 26Z" fill="#7ae582"/><path d="M38 38L50 26L62 38L50 50Z" fill="#ff9f43"/><path d="M14 62H38L50 50H26Z" fill="#5eead4"/><path d="M62 38V62H38Z" fill="#ffd166"/><path d="M26 50L38 38L50 50Z" fill="#b388ff"/>',
  start(n0,el,ui){const n=hardN(n0);
    const T=tgGen(n0),pcs=T.pcs;let sil;{const all=[...T.sil].map(k=>k.split(',').map(Number)),x0=Math.min(...all.map(z=>z[0])),x1=Math.max(...all.map(z=>z[0])),y0=Math.min(...all.map(z=>z[1])),y1=Math.max(...all.map(z=>z[1]));
      const G0=Math.max(x1-x0,y1-y0)+3,dx=1-x0+Math.floor((G0-2-(x1-x0+1))/2),dy=1-y0+Math.floor((G0-2-(y1-y0+1))/2);pcs.forEach(p=>{p.ox+=dx;p.oy+=dy});sil=new Set(all.map(([x,y,q])=>tgKey(x+dx,y+dy,q)));T.G=G0}
    const G=T.G,Z=Math.min(80,Math.floor(400/G)),BW=G*Z,TY=BW+16,SW=BW/4,SH=Math.max(96,Math.min(130,BW/3.2));const K=pcs.length,rows=Math.ceil(K/4),VH=TY+rows*SH+8;
    const P=pcs.map((p,k)=>({id:p.id,k,rot:Math.floor(((p.rot+1+k)%4)),flip:0,at:null}));let sel=-1,hints=0,won=false,mv=0,hist=[];
    let t=`<rect x="-6" y="-6" width="${BW+12}" height="${BW+12}" rx="14" fill="#0e1636"/>`;
    for(let k=1;k<G;k++)t+=`<path d="M${k*Z} 0V${BW}M0 ${k*Z}H${BW}" stroke="#ffffff0c"/>`;
    t+=[...sil].map(k=>{const [x,y,q]=k.split(',').map(Number);return`<polygon points="${tgPoly(x,y,q,Z)}" fill="#4b3d8f" stroke="#4b3d8f" stroke-width="1.2"/>`}).join('');
    if(n<12)pcs.forEach(p=>{const Q=tgXf(TGT[p.id],p.rot,p.flip);Q.forEach(([x,y,q])=>{t+=`<polygon points="${tgPoly(x+p.ox,y+p.oy,q,Z)}" fill="none" stroke="#ffd98a55" stroke-width="1.2"/>`})});
    t+=`<rect x="-6" y="${TY-8}" width="${BW+12}" height="${rows*SH+14}" rx="14" fill="#ffffff08" stroke="#ffffff14"/><g id="pc"></g>`;
    el.innerHTML=`<div class="bk" style="gap:8px"><svg class="board" style="flex:1;min-height:0" viewBox="-10 -10 ${BW+20} ${VH+20}" preserveAspectRatio="xMidYMid meet">${t}</svg><div class="nxpad"><button data-f="1">↔ 翻面</button></div></div>`;
    const svg=el.querySelector('svg'),q$=s=>svg.querySelector(s);
    const Qof=p=>tgXf(TGT[p.id],p.rot,p.flip);
    const occOf=(skip)=>{const o=new Set();P.forEach(p=>{if(p.at&&p!==skip)Qof(p).forEach(([x,y,q])=>o.add(tgKey(x+p.at[0],y+p.at[1],q)))});return o};
    const fits=(p,ox,oy)=>{const o=occOf(p);return Qof(p).every(([x,y,q])=>{const k=tgKey(x+ox,y+oy,q);return sil.has(k)&&!o.has(k)})};
    const near=(p,ox,oy)=>{for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])if(fits(p,ox+dx,oy+dy))return[ox+dx,oy+dy];return null};
    const slot=k=>[(k%4)*SW+SW/2,TY+Math.floor(k/4)*SH+SH/2];
    function pieceSvg(p,drag){const Q=Qof(p),w=Math.max(...Q.map(z=>z[0]))+1,h=Math.max(...Q.map(z=>z[1]))+1;let ox,oy,s;
      if(drag){ox=drag[0];oy=drag[1];s=Z}else if(p.at){ox=p.at[0]*Z;oy=p.at[1]*Z;s=Z}else{s=Math.min(Z*.62,(SW-16)/2,(SH-16)/2);const [cx,cy]=slot(p.k);ox=cx-w*s/2;oy=cy-h*s/2}
      const col=TGCOL[p.k%7];return`<g class="nxpc${sel===p.k?' sel':''}" data-p="${p.k}">${Q.map(([x,y,q])=>`<polygon points="${tgPoly(x,y,q,s,ox,oy)}" fill="${col}" stroke="${col}" stroke-width="1.4" stroke-linejoin="round"/>`).join('')}</g>`}
    let drag=null;
    function draw(){let s='';P.forEach(p=>{if(drag&&drag.p===p&&drag.moved)return;s+=pieceSvg(p)});if(drag&&drag.moved)s+=pieceSvg(drag.p,[drag.x-drag.gx*Z,drag.y-drag.gy*Z]).replace('<g ','<g opacity=".9" ');q$('#pc').innerHTML=s;
      const placed=P.filter(p=>p.at).length;ui.moves(mv);ui.tip(n===0?'把拼片拖進剪影，點拼片可以旋轉':`已放 ${placed} / ${K} 片`)}
    function check(){draw();if(!won&&P.every(p=>p.at)){won=true;winFx();JOY.pop('星座拼成了！','#ff8fa3');ui.win(hints===0?3:2,`${K} 片拼片全部放好`)}}
    function rotate(p){hist.push(P.map(z=>({...z})));p.rot=(p.rot+1)%4;mv++;if(p.at){const a=near(p,...p.at);if(a)p.at=a;else p.at=null}beep(560,.05);check()}
    svg.addEventListener('pointerdown',e=>{if(won)return;const tg=e.target.closest&&e.target.closest('[data-p]');if(!tg)return;e.preventDefault();const p=P[+tg.dataset.p],v=svgPt(svg,e);
      const Q=Qof(p);let gx,gy;if(p.at){gx=v.x/Z-p.at[0];gy=v.y/Z-p.at[1]}else{const w=Math.max(...Q.map(z=>z[0]))+1,h=Math.max(...Q.map(z=>z[1]))+1;gx=w/2;gy=h/2}
      drag={p,x:v.x,y:v.y,sx:v.x,sy:v.y,gx,gy,moved:false};sel=p.k;try{svg.setPointerCapture(e.pointerId)}catch(_){}draw()});
    svg.addEventListener('pointermove',e=>{if(!drag||won)return;const v=svgPt(svg,e);drag.x=v.x;drag.y=v.y-(drag.p.at?0:24);if(!drag.moved&&Math.hypot(v.x-drag.sx,v.y-drag.sy)>10)drag.moved=true;if(drag.moved)draw()});
    const up=()=>{if(!drag)return;const d=drag;drag=null;if(won)return;const p=d.p;
      if(!d.moved){rotate(p);return}
      hist.push(P.map(z=>({...z})));const ox=Math.round(d.x/Z-d.gx),oy=Math.round(d.y/Z-d.gy),a=d.y<BW+8?near(p,ox,oy):null;
      if(a){p.at=a;mv++;beep(760,.07);const g=q$('#pc');setTimeout(()=>JOY.sparkEl(g.querySelector(`[data-p="${p.k}"]`),TGCOL[p.k%7],P.filter(z=>z.at).length),30)}else{p.at=null;beep(240,.06)}check()};
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',()=>{drag=null;draw()});
    el.querySelector('[data-f]').onclick=()=>{if(won||sel<0)return;const p=P[sel];hist.push(P.map(z=>({...z})));p.flip^=1;mv++;if(p.at){const a=near(p,...p.at);p.at=a}beep(600,.06);check()};
    const same=(p,s)=>{const A=Qof(p).map(([x,y,q])=>tgKey(x+p.at[0],y+p.at[1],q)).sort().join(),B=tgXf(TGT[s.id],s.rot,s.flip).map(([x,y,q])=>tgKey(x+s.ox,y+s.oy,q)).sort().join();return A===B};
    function solveOne(){const used=new Set();P.forEach(p=>{if(!p.at)return;const s=pcs.find((s,i)=>!used.has(i)&&TGK[s.id]===TGK[p.id]&&same(p,s));if(s)used.add(pcs.indexOf(s))});
      const si=pcs.findIndex((s,i)=>!used.has(i));if(si<0)return false;const s=pcs[si],keys=new Set(tgXf(TGT[s.id],s.rot,s.flip).map(([x,y,q])=>tgKey(x+s.ox,y+s.oy,q)));
      P.forEach(p=>{if(p.at&&Qof(p).some(([x,y,q])=>keys.has(tgKey(x+p.at[0],y+p.at[1],q))))p.at=null});
      const p=P.find(p=>!p.at&&TGK[p.id]===TGK[s.id])||P.find(p=>TGK[p.id]===TGK[s.id]&&!pcs.some((z,i)=>used.has(i)&&p.at&&same(p,z)));if(!p)return false;
      p.id=s.id;p.rot=s.rot;p.flip=s.flip;p.at=[s.ox,s.oy];return true}
    const sil3=[...sil].map(k=>k.split(',').map(Number)),gd3=n<12?pcs.map(p=>tgXf(TGT[p.id],p.rot,p.flip).map(([x,y,q])=>[x+p.ox,y+p.oy,q])):[];const X3=TOYG.tangram(el,svg,()=>({P,Qof,sil:sil3,guide:gd3,Z,BW,TY,SW,SH,TH:rows*SH,slot,drag,sel,won}));draw();
    return{undo(){if(won||!hist.length)return;hist.pop().forEach((z,i)=>Object.assign(P[i],z));mv++;beep(380);draw()},
      hint(){if(won)return;hist.push(P.map(z=>({...z})));if(!solveOne()){hist.pop();return}hints++;beep(660,.12);check()},
      gift(){if(won)return'';hist.push(P.map(z=>({...z})));const ok=solveOne();check();return ok?'星靈幫你放好一片':''},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 煉金室共用：材料圖示 ========== */
const ALG=['leaf','gem','flask','flame','moon','star','shroom','feather','eye','drop','sun','key'];
const ALGC=['#7ae582','#4cc9f0','#ff8fd0','#ff9f43','#c9b8ff','#ffd166','#ff6f61','#93c5fd','#5eead4','#60a5fa','#fbbf24','#d6b26e'];
function algIcon(k,s=1,col){const c=col||ALGC[k%12],d=shade(c,-.45),t=ALG[k%12];let p='';
  if(t==='leaf')p=`<path d="M-13 12C-14 -6 0 -14 14 -14C14 2 4 14 -13 12Z" fill="${c}" stroke="${d}" stroke-width="2.5"/><path d="M-11 10L8 -8" stroke="${d}" stroke-width="2"/>`;
  else if(t==='gem')p=`<path d="M-14 -4L-7 -13H7L14 -4L0 14Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-14 -4H14M-7 -13L-3 -4L0 14M7 -13L3 -4" stroke="${d}" stroke-width="1.5" fill="none"/>`;
  else if(t==='flask')p=`<path d="M-4 -14H4V-5L12 9A4 4 0 018 14H-8A4 4 0 01-12 9L-4 -5Z" fill="#ffffff30" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-9 4H9L11 9A3 3 0 018 12H-8A3 3 0 01-11 9Z" fill="${c}"/>`;
  else if(t==='flame')p=`<path d="M0 -15C6 -6 13 -1 11 7A11 9 0 01-11 7C-13 0 -6 -3 -4 -10C-2 -5 1 -4 0 -15Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 2C3 5 4 9 0 11C-4 9 -3 5 0 2Z" fill="#fff6c8"/>`;
  else if(t==='moon')p=`<path d="M4 -14A14 14 0 104 14A10 10 0 014 -14Z" fill="${c}" stroke="${d}" stroke-width="2.5"/>`;
  else if(t==='star')p=`<path d="M0 -15L4.4 -5L15 -4.5L7 3L9.3 14L0 8.5L-9.3 14L-7 3L-15 -4.5L-4.4 -5Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/>`;
  else if(t==='shroom')p=`<path d="M-15 1A15 13 0 0115 1Z" fill="${c}" stroke="${d}" stroke-width="2.5"/><rect x="-5" y="1" width="10" height="13" rx="3" fill="#fff1dc" stroke="${d}" stroke-width="2"/><circle cx="-6" cy="-5" r="2.5" fill="#fff"/><circle cx="5" cy="-7" r="2" fill="#fff"/>`;
  else if(t==='feather')p=`<path d="M-12 14C-10 -2 0 -12 13 -14C11 0 2 10 -12 14Z" fill="${c}" stroke="${d}" stroke-width="2.5"/><path d="M-12 14L10 -11" stroke="${d}" stroke-width="1.6"/>`;
  else if(t==='eye')p=`<path d="M-15 0Q0 -14 15 0Q0 14 -15 0Z" fill="#fff" stroke="${d}" stroke-width="2.5"/><circle r="6.5" fill="${c}"/><circle r="2.6" fill="#1a1030"/>`;
  else if(t==='drop')p=`<path d="M0 -15C5 -6 11 0 11 6A11 10 0 01-11 6C-11 0 -5 -6 0 -15Z" fill="${c}" stroke="${d}" stroke-width="2.5"/><ellipse cx="-4" cy="4" rx="2.5" ry="4" fill="#ffffff90"/>`;
  else if(t==='sun')p=`<g stroke="${d}" stroke-width="3" stroke-linecap="round">${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return`<path d="M${(Math.cos(a)*10).toFixed(1)} ${(Math.sin(a)*10).toFixed(1)}L${(Math.cos(a)*15).toFixed(1)} ${(Math.sin(a)*15).toFixed(1)}"/>`}).join('')}</g><circle r="8.5" fill="${c}" stroke="${d}" stroke-width="2.5"/>`;
  else p=`<circle cx="-6" r="7" fill="none" stroke="${c}" stroke-width="4.5"/><path d="M1 0H15M10 0V6M14 0V5" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>`;
  return`<g transform="scale(${s})">${p}</g>`}

/* ========== 魔藥合成鍋（Merge-2 類原創版）========== */
const BRCH=[{n:'草藥',c:'#7ae582',k:0,it:['嫩芽','三葉草','藥草束','月見花苞','魔法花','花冠','生命樹苗','世界樹果']},
  {n:'礦晶',c:'#4cc9f0',k:1,it:['碎石','原石','晶簇','稜晶','寶石','星辰石','月光晶','賢者之石']},
  {n:'藥水',c:'#ff8fd0',k:2,it:['水滴','小瓶','藥水','魔藥','秘藥','靈藥','長生藥','星光藥']},
  {n:'火焰',c:'#ff9f43',k:3,it:['火星','火苗','火球','烈焰','火精靈','鳳凰羽','太陽核心','星火']}];
const brItem=(c,l,s=1)=>{const C=BRCH[c],sc=(.62+l*.07)*s;let o=`<circle r="${22*s}" fill="${C.c}22"/>`;
  if(l>=3)o+=`<circle r="${20*s}" fill="none" stroke="${C.c}" stroke-width="${1.5*s}" stroke-dasharray="${3*s} ${3*s}" opacity=".8"/>`;
  o+=algIcon(C.k,sc);if(l>=5)o+=`<path d="M${14*s} ${-16*s}l${2*s} ${4*s} ${4*s} ${1*s} ${-3*s} ${3*s} ${1*s} ${4*s} ${-4*s} ${-2*s} ${-4*s} ${2*s} ${1*s} ${-4*s} ${-3*s} ${-3*s} ${4*s} ${-1*s}z" fill="#fff6c8"/>`;
  return o+`<g transform="translate(${15*s} ${15*s})"><circle r="${8*s}" fill="#1a1030" stroke="${C.c}" stroke-width="${2*s}"/><text y="${3.6*s}" text-anchor="middle" font-size="${10.5*s}" font-weight="900" fill="#fff" font-family="system-ui">${l}</text></g>`};
const brew={id:'brew',wing:'alchemy',name:'魔藥合成鍋',color:'#7ae582',
  desc:'點一下材料爐（有＋號的）會花 1 點能量產出一級材料。把兩個「同種同級」的材料拖在一起，就會合成高一級（最高 8 級）。上方是客人的訂單，需要的材料都在盤面上時訂單會發亮，點它交貨。完成目標數量的訂單就過關；能量用完又沒東西能合、能交就失敗。合出 4 級以上偶爾會冒出免費的「泡泡分身」，點它收下，不然一會兒就破掉。用不到的材料拖到右下角垃圾桶。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#123a2e"/><path d="M16 36H60L56 60H20Z" fill="#2c1a40" stroke="#ffd98a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="38" cy="36" rx="22" ry="6" fill="#7ae582"/><circle cx="30" cy="28" r="5" fill="#7ae582" opacity=".8"/><circle cx="42" cy="22" r="3.5" fill="#7ae582" opacity=".7"/><circle cx="48" cy="14" r="2.5" fill="#7ae582" opacity=".6"/>',
  start(n0,el,ui){const n=hardN(n0);
    const r=rng(n0*8101+3),CW=7,CH=7,Z=56,NCH=n<10?2:n<40?3:4,GOAL=Math.min(8,3+Math.floor(n/35)),minL=Math.min(4,2+Math.floor(n/40)),maxL=Math.min(6,3+Math.floor(n/30));
    const chains=shuffle(r,[0,1,2,3]).slice(0,NCH);
    const mkOrder=()=>{const k=r()<.35+n/300?2:1,need=[];for(let i=0;i<k;i++)need.push({c:pick(r,chains),l:minL+Math.floor(r()*(maxL-minL+1))});return{need,rw:need.reduce((s,z)=>s+(1<<z.l),0)}};
    const ORD=[];for(let i=0;i<GOAL;i++)ORD.push(mkOrder());
    const budget=Math.ceil(ORD.reduce((s,o)=>s+o.need.reduce((a,z)=>a+(1<<(z.l-1)),0),0)*1.0+10);
    let energy=budget,done=0,coins=0,shown=[0,1,2].filter(i=>i<GOAL),nextO=Math.min(3,GOAL),won=false,hints=0,hist=[],moves=0,spawns=0;
    const B=new Array(CW*CH).fill(null);
    const genCells=chains.map((c,i)=>(CH-1)*CW+Math.round((i+.5)*CW/NCH-.5));genCells.forEach((p,i)=>B[p]={g:chains[i]});
    for(let i=0;i<3;i++){const e=B.findIndex(v=>!v);B[e]={c:pick(r,chains),l:1}}
    const TOP=118,VH=TOP+CH*Z+70;
    let t=`<rect x="0" y="0" width="${CW*Z}" height="${TOP-10}" rx="14" fill="#2a1a3a" stroke="#ffd98a55" stroke-width="2"/><g id="od"></g>`;
    t+=`<rect x="-4" y="${TOP-4}" width="${CW*Z+8}" height="${CH*Z+8}" rx="14" fill="#1a3a30"/>`;
    for(let i=0;i<CW*CH;i++)t+=`<rect x="${i%CW*Z+3}" y="${TOP+((i/CW)|0)*Z+3}" width="${Z-6}" height="${Z-6}" rx="10" fill="${(i%CW+((i/CW)|0))%2?'#245246':'#1f4a3f'}"/>`;
    t+=`<g id="bd"></g><g transform="translate(0 ${TOP+CH*Z+12})"><rect width="${CW*Z-70}" height="48" rx="14" fill="#2a1a3a"/><g transform="translate(26 24)"><path d="M-5 -13L-11 2H-2L-6 14L10 -4H1L6 -13Z" fill="#ffd166" stroke="#7a4a0e" stroke-width="2"/></g><rect x="44" y="18" width="${CW*Z-140}" height="12" rx="6" fill="#0a0a1a"/><rect id="eb" x="44" y="18" width="0" height="12" rx="6" fill="#ffd166"/><text id="et" x="${CW*Z-82}" y="30" text-anchor="end" font-size="15" font-weight="900" fill="#fff" font-family="system-ui"></text>
      <g id="trash" transform="translate(${CW*Z-30} 24)"><circle r="24" fill="#3a1a2a" stroke="#ff8fa3" stroke-width="2"/><path d="M-9 -6H9L7 12H-7ZM-12 -8H12M-4 -12H4" stroke="#ff8fa3" stroke-width="2.5" fill="none" stroke-linejoin="round"/></g></g><g id="gh" style="pointer-events:none"></g>`;
    el.innerHTML=`<svg class="board" viewBox="-8 -8 ${CW*Z+16} ${VH+16}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q$=s=>svg.querySelector(s),cx=i=>i%CW*Z+Z/2,cy=i=>TOP+((i/CW)|0)*Z+Z/2;
    const findNeed=o=>{const used=new Set(),pos=[];for(const z of o.need){const i=B.findIndex((v,k)=>v&&!v.g&&!v.bub&&v.c===z.c&&v.l===z.l&&!used.has(k));if(i<0)return null;used.add(i);pos.push(i)}return pos};
    function draw(){let s='';B.forEach((v,i)=>{if(!v||(drag&&drag.i===i&&drag.mv))return;
        if(v.g!==undefined){const C=BRCH[v.g];s+=`<g transform="translate(${cx(i)} ${cy(i)})"><rect x="-24" y="-24" width="48" height="48" rx="12" fill="#3a2a5a" stroke="${C.c}" stroke-width="3"/><path d="M-15 -2H15L12 16H-12Z" fill="#1a1030" stroke="#ffd98a" stroke-width="2"/><ellipse cy="-2" rx="15" ry="4" fill="${C.c}"/>${algIcon(C.k,.5).replace('<g transform="scale(0.5)">','<g transform="translate(0 -13) scale(0.5)">')}<circle cx="15" cy="-15" r="8" fill="#ffd166"/><path d="M11 -15H19M15 -19V-11" stroke="#3a2208" stroke-width="2.5"/></g>`}
        else s+=`<g transform="translate(${cx(i)} ${cy(i)})"${v.bub?' opacity=".75"':''}>${v.bub?`<circle r="25" fill="#bfe8ff33" stroke="#bfe8ff" stroke-width="2"/>`:''}${brItem(v.c,v.l)}</g>`});
      q$('#bd').innerHTML=s;
      let o='';shown.forEach((oi,k)=>{const O=ORD[oi],w=(CW*Z-24)/3,x=8+k*(w+4),ok=!!findNeed(O);
        o+=`<g data-o="${k}" transform="translate(${x} 8)" style="cursor:pointer"><rect width="${w}" height="${TOP-26}" rx="12" fill="${ok?'#ffd166':'#3e2a56'}" stroke="${ok?'#fff':'#ffd98a66'}" stroke-width="2"/><g transform="translate(16 20)">${algIcon(4+k,.55,'#ffe9c4')}</g><text x="${w-8}" y="22" text-anchor="end" font-size="13" font-weight="900" fill="${ok?'#3a2208':'#ffd98a'}" font-family="system-ui">${ok?'交貨！':'訂單'}</text>${O.need.map((z,j)=>`<g transform="translate(${O.need.length===1?w/2:w/2+(j?22:-22)} ${TOP-50})">${brItem(z.c,z.l,.78)}</g>`).join('')}</g>`});
      q$('#od').innerHTML=o;q$('#eb').setAttribute('width',Math.max(0,(CW*Z-140)*Math.min(1,energy/budget)));q$('#et').textContent=energy;
      ui.moves(moves);ui.tip(n===0?'點有＋號的材料爐產材料，同種同級拖在一起合成':`訂單 ${done} / ${GOAL}・星幣 ${coins}`)}
    const stuck=()=>{if(energy>0)return false;if(shown.some(oi=>findNeed(ORD[oi])))return false;for(let i=0;i<B.length;i++){const a=B[i];if(!a||a.g!==undefined||a.l>=8)continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(b&&b.g===undefined&&b.c===a.c&&b.l===a.l)return false}}return true};
    function check(){draw();if(won)return;if(done>=GOAL){won=true;winFx();JOY.pop('訂單全部完成！','#7ae582');ui.win(energy>=budget*.12&&hints<3?3:2,`完成 ${GOAL} 張訂單・剩 ${energy} 點能量`)}else if(stuck()){won=true;ui.lose('能量用完了','沒有材料能合成或交貨了，再試一次吧！')}}
    const snap=()=>{hist.push({B:B.map(v=>v&&{...v}),energy,done,coins,shown:shown.slice(),nextO});if(hist.length>40)hist.shift()};
    const nearEmpty=i=>{let best=-1,bd=1e9;B.forEach((v,k)=>{if(v)return;const d=Math.hypot(k%CW-i%CW,((k/CW)|0)-((i/CW)|0));if(d<bd){bd=d;best=k}});return best};
    function spawn(i){const v=B[i];if(energy<=0){beep(160,.1);ui.tip('能量用完了');return false}const e=nearEmpty(i);if(e<0){beep(160,.1);ui.tip('盤面滿了，先合成或丟掉一些材料');return false}
      snap();energy--;spawns++;B[e]={c:v.g,l:r()<.08?2:1};moves++;beep(600+Math.random()*80,.05);
      B.forEach((z,k)=>{if(z&&z.bub){z.bub--;if(!z.bub){B[k]=null;JOY.pop('泡泡破掉了','#bfe8ff')}}});check();return true}
    function merge(a,b){snap();const v=B[b];v.l++;B[a]=null;moves++;beep(700+v.l*70,.09);JOY.sparkAt(svg,cx(b),cy(b),BRCH[v.c].c,v.l);
      if(v.l>=4&&r()<.3){const e=nearEmpty(b);if(e>=0){B[e]={c:v.c,l:v.l,bub:10};JOY.pop('泡泡分身！','#bfe8ff','點一下就能免費收下')}}
      if(v.l===8)JOY.pop(BRCH[v.c].it[7]+'！','#ffd166','合成出最高級材料');check()}
    function deliver(k){const O=ORD[shown[k]],pos=findNeed(O);if(!pos){beep(200,.08);ui.tip('材料還沒湊齊');return}
      snap();pos.forEach(i=>B[i]=null);coins+=O.rw;energy+=2;done++;moves++;[880,1100].forEach((f,j)=>beep(f,.1,'sine',.06,j*.08));JOY.sparkEl(q$(`[data-o="${k}"]`),'#ffd166',done);
      if(nextO<GOAL)shown[k]=nextO++;else shown.splice(k,1);check()}
    let drag=null;
    const cellAt=v=>{const x=Math.floor(v.x/Z),y=Math.floor((v.y-TOP)/Z);return x<0||y<0||x>=CW||y>=CH?-1:y*CW+x};
    svg.addEventListener('pointerdown',e=>{if(won)return;e.preventDefault();const v=svgPt(svg,e),o=e.target.closest&&e.target.closest('[data-o]');if(o){deliver(+o.dataset.o);return}
      const i=cellAt(v);if(i<0||!B[i])return;drag={i,x:v.x,y:v.y,sx:v.x,sy:v.y,mv:false};try{svg.setPointerCapture(e.pointerId)}catch(_){}});
    svg.addEventListener('pointermove',e=>{if(!drag)return;const v=svgPt(svg,e);drag.x=v.x;drag.y=v.y;if(!drag.mv&&Math.hypot(v.x-drag.sx,v.y-drag.sy)>8){drag.mv=true;draw()}
      if(drag.mv){const z=B[drag.i];q$('#gh').innerHTML=`<g transform="translate(${v.x} ${v.y-10}) scale(1.12)">${z.g!==undefined?`<rect x="-22" y="-22" width="44" height="44" rx="12" fill="#3a2a5a" stroke="${BRCH[z.g].c}" stroke-width="3"/>`:brItem(z.c,z.l)}</g>`}});
    const up=e=>{if(!drag)return;const d=drag;drag=null;q$('#gh').innerHTML='';if(won){draw();return}const a=d.i,A=B[a];
      if(!d.mv){if(A.g!==undefined)spawn(a);else if(A.bub){snap();A.bub=0;delete A.bub;beep(900,.1);JOY.pop('收下泡泡分身！','#bfe8ff');check()}else{ui.tip(`${BRCH[A.c].n}・${A.l} 級「${BRCH[A.c].it[A.l-1]}」`);draw()}return}
      const v=svgPt(svg,e),tr=q$('#trash').getBBox();const ty=TOP+CH*Z+12+24;
      if(Math.hypot(v.x-(CW*Z-30),v.y-ty)<30){if(A.g!==undefined){draw();return}snap();B[a]=null;moves++;beep(300,.08);check();return}
      const b=cellAt(v);void tr;if(b<0||b===a){draw();return}const Bb=B[b];
      if(Bb&&A.g===undefined&&Bb.g===undefined&&!A.bub&&!Bb.bub&&A.c===Bb.c&&A.l===Bb.l&&A.l<8){merge(a,b);return}
      snap();B[a]=Bb;B[b]=A;beep(480,.04);draw()};
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',()=>{drag=null;q$('#gh').innerHTML='';draw()});
    function auto(){const k=shown.findIndex(oi=>findNeed(ORD[oi]));if(k>=0){deliver(k);return true}
      const used=new Set(),want=[];shown.forEach(oi=>ORD[oi].need.forEach(z=>{const i=B.findIndex((v,j)=>v&&v.g===undefined&&!v.bub&&v.c===z.c&&v.l===z.l&&!used.has(j));if(i>=0)used.add(i);else want.push(z)}));
      want.sort((a,b)=>a.l-b.l);
      for(const w of want){for(let l=w.l-1;l>=1;l--){const ps=[];B.forEach((v,i)=>{if(v&&v.g===undefined&&!v.bub&&!used.has(i)&&v.c===w.c&&v.l===l)ps.push(i)});if(ps.length>=2){merge(ps[0],ps[1]);return true}}}
      const bb=B.findIndex(v=>v&&v.bub);if(bb>=0){snap();delete B[bb].bub;check();return true}
      if(!B.some(v=>!v)){const tr=B.findIndex((v,i)=>v&&v.g===undefined&&!used.has(i)&&!want.some(w=>w.c===v.c&&w.l>v.l));if(tr>=0){snap();B[tr]=null;check();return true}}
      for(const w of want){const gi=B.findIndex(v=>v&&v.g===w.c);if(gi>=0&&nearEmpty(gi)>=0&&energy>0)return spawn(gi)}
      return false}
    const X3=TOYG.brew(el,svg,()=>({CW,CH,TOP,B,ORD,shown,drag,findNeed,energy,budget,done}));draw();
    return{undo(){if(won||!hist.length)return;const h=hist.pop();h.B.forEach((v,i)=>B[i]=v);({energy,done,coins,nextO}=h);shown=h.shown;moves++;beep(380);draw()},
      hint(){if(won)return;if(auto())hints++},
      gift(){if(won)return'';energy+=10;draw();return'補充 10 點能量'},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 三消收集槽（Tile Match 類原創版）========== */
/* 盤面＝左右對稱的「牌柱」：每個位置疊好幾張，拿走上面那張，底下還有下一張；
   上面一組牌柱再半格錯位壓住下面一組。兩側另有只能從最上面拿的長牌堆。
   解法先排好（依序拿一定過關、收集槽最多 6 張），再照這個順序發花色。 */
function trCfg(n){const at=P=>{let i=1;while(i<P.length-1&&n>P[i][0])i++;const [a,u]=P[i-1],[b,v]=P[i];return Math.round(u+(v-u)*Math.min(1,(n-a)/(b-a)))};
  return{B:n<40?2:3,D:3,spots:at([[0,8],[9,16],[29,22],[59,25],[149,29],[299,33],[499,35]]),K:at([[0,5],[9,9],[29,10],[99,11],[199,12],[499,12]]),
    pile:at([[0,3],[9,5],[59,7],[299,8],[499,9]]),open:n<3?2:3,p:at([[0,20],[9,45],[29,65],[149,85],[499,95]])/100}}
function trGen(n0){const n=hardN(n0,1.6);const C=trCfg(n),r=rng(n0*6007+19),{B,D,K}=C;let T=[],left=C.spots;
  for(let b=0;b<B&&left>0;b++){const off=b%2,half=[];for(let y=0;y<6-off;y++)for(let x=0;x<Math.ceil((7-off)/2);x++)half.push([x*2+off,y*2+off]);
    let rest=0;for(let j=b;j<B;j++)rest+=B+1-j;let q=Math.ceil(left*(B+1-b)/rest);
    for(const [x,y] of shuffle(r,half)){if(q<=0)break;const xs=x===6?[x]:[x,12-x];
      if(b&&!T.some(t=>t.b===b-1&&Math.abs(t.x-x)<2&&Math.abs(t.y-y)<2))continue;
      xs.forEach(X=>{for(let d=0;d<D;d++)T.push({x:X,y,b,d,l:b*D+d});q--;left--})}}
  const np=[C.pile,C.pile];for(let k=0;(T.length+np[0]+np[1])%3;k++)np[k%2]--;
  np.forEach((m,q)=>{for(let d=0;d<m;d++)T.push({q,d,l:d})});
  T.forEach(t=>{t.up=[];T.forEach((u,j)=>{if(t.q===undefined?u.q===undefined&&u.l>t.l&&Math.abs(u.x-t.x)<2&&Math.abs(u.y-t.y)<2:u.q===t.q&&u.d===t.d+1)t.up.push(j)})});
  const gone=[],order=[];for(let k=0;k<T.length;k++){const i=pick(r,T.map((t,i)=>i).filter(i=>!gone[i]&&T[i].up.every(j=>gone[j])));gone[i]=1;order.push(i)}
  const open=[];let rem=T.length,held=0;
  for(const i of order){let g;const need=open.reduce((s,g)=>s+3-g.n,0);
    if(open.length<C.open&&rem-need>=3&&held<6&&(!open.length||r()<C.p)){const used=open.map(o=>o.k);let k;do k=Math.floor(r()*K);while(used.includes(k));open.push(g={k,n:0})}
    else g=held>=6?pick(r,open.filter(o=>o.n===2)):pick(r,open);
    T[i].k=g.k;g.n++;held++;rem--;if(g.n===3){held-=3;open.splice(open.indexOf(g),1)}}
  return{T,B,D,K,order}}
const trio={id:'trio',wing:'alchemy',name:'三消收集槽',color:'#ffd166',
  desc:'桌上的材料牌一層壓一層，拿走上面那張，底下還有下一張；只有沒被壓住的亮牌能點，左下和右下兩疊只能拿最上面那張。點一張牌，它會飛進下方的 7 格收集槽，槽裡湊齊 3 張一樣的就會消掉。把桌上的牌全部消光就過關；收集槽 7 格塞滿還沒湊成三張就失敗。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#2a2040"/><rect x="14" y="14" width="22" height="24" rx="5" fill="#f6ecd2" stroke="#7a5a2a" stroke-width="2"/><rect x="26" y="22" width="22" height="24" rx="5" fill="#f6ecd2" stroke="#7a5a2a" stroke-width="2"/><rect x="40" y="14" width="22" height="24" rx="5" fill="#d8ccb0" stroke="#7a5a2a" stroke-width="2"/><g transform="translate(37 34)">'+'<path d="M0 -8L2.4 -2.7L8 -2.4L3.8 1.6L5 7.5L0 4.5L-5 7.5L-3.8 1.6L-8 -2.4L-2.4 -2.7Z" fill="#ffd166"/></g><rect x="12" y="52" width="52" height="12" rx="4" fill="#4a3a1a"/>',
  start(n0,el,ui){const n=hardN(n0,1.6);
    const {T,B,D,order}=trGen(n0),TS=52,HS=26,HY=32,LH=7,BH=8,OX=19,OY=6+(D-1)*LH+(B-1)*BH,PY=OY+10*HY+TS+24,PF=13,TRY=PY+TS+20,SL=7;
    /* 每張牌在盤面上的左上角 */const at=t=>t.q===undefined?[OX+t.x*HS,OY+t.y*HY-t.d*LH-t.b*BH]:[t.q?400-12-(TS-2)-t.d*PF:12+t.d*PF,PY-t.d*2];
    const zs=T.slice().sort((a,b)=>a.l-b.l||(a.y||0)-(b.y||0));let tray=[],won=false,hints=0,hist=[],mv=0,undos=0;
    T.forEach((t,i)=>{t.i=i;t.st=0});
    let s=`<rect x="0" y="0" width="400" height="${TRY-12}" rx="16" fill="#3a2a1a"/><rect x="6" y="6" width="388" height="${TRY-24}" rx="12" fill="#5a3e22"/><rect x="0" y="${TRY-4}" width="400" height="72" rx="16" fill="#2a1a10" stroke="#ffd98a77" stroke-width="2"/>`;
    for(let k=0;k<SL;k++)s+=`<rect x="${8+k*55.5}" y="${TRY+4}" width="52" height="56" rx="10" fill="#00000055" stroke="#ffffff18"/>`;
    s+=`<g id="tl">${zs.map(t=>`<g id="t${t.i}" data-t="${t.i}" style="transition:transform .22s cubic-bezier(.3,1.3,.5,1),opacity .2s"><rect x="1" y="4" width="${TS-2}" height="${TS}" rx="9" fill="#00000066"/><rect class="tf" x="0" y="0" width="${TS-2}" height="${TS}" rx="9" fill="#f6ecd2" stroke="#8a6a3a" stroke-width="2"/><rect x="4" y="4" width="${TS-10}" height="8" rx="4" fill="#fff" opacity=".5"/><g transform="translate(${TS/2-1} ${TS/2+2})">${algIcon(t.k,.95)}</g><rect class="sh" x="0" y="0" width="${TS-2}" height="${TS}" rx="9" fill="#1a1008" opacity="0" style="pointer-events:none"/></g>`).join('')}</g>`;
    el.innerHTML=`<svg class="board" viewBox="-4 -4 408 ${TRY+80}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
    const svg=el.firstChild,q$=x=>svg.querySelector(x);
    const cov=t=>t.up.some(j=>T[j].st===0);
    /* 這張如果是牌柱（或長牌堆）最上面那張，回傳還剩幾張 */
    const left=t=>{if(t.st!==0)return 0;const col=T.filter(u=>u.st===0&&u.q===t.q&&u.b===t.b&&u.x===t.x&&u.y===t.y);return col.every(u=>u.d<=t.d)?col.length:0};
    function lay(){T.forEach(t=>{const g=q$('#t'+t.i);if(t.st===0){const [x,y]=at(t);g.style.transform=`translate(${x}px,${y}px)`;g.style.opacity=1;g.querySelector('.sh').setAttribute('opacity',cov(t)?.55:0)}
        else if(t.st===1){const k=tray.indexOf(t);g.style.transform=`translate(${9+k*55.5}px,${TRY+6}px) scale(.98)`;g.querySelector('.sh').setAttribute('opacity',0);q$('#tl').appendChild(g)}
        else{g.style.opacity=0;g.style.pointerEvents='none'}});
      ui.moves(mv);ui.tip(n===0?'點沒被壓住的牌，收集槽湊滿 3 張一樣的就消掉':`桌上還有 ${T.filter(t=>t.st===0).length} 張・槽 ${tray.length} / ${SL}`)}
    const snap=()=>hist.push({st:T.map(t=>t.st),tray:tray.map(t=>t.i)});
    function take(t){if(won||t.st!==0||cov(t))return;if(tray.length>=SL)return;snap();mv++;t.st=1;let k=-1;for(let j=tray.length-1;j>=0;j--)if(tray[j].k===t.k){k=j;break}
      if(k<0)tray.push(t);else tray.splice(k+1,0,t);beep(560+tray.length*40,.05);lay();      const same=tray.filter(z=>z.k===t.k);if(same.length>=3){const tri=same.slice(0,3);tri.forEach(z=>{z.st=2;tray.splice(tray.indexOf(z),1);q$('#t'+z.i).style.transition='transform .22s cubic-bezier(.3,1.3,.5,1),opacity .25s ease .22s'});
        setTimeout(()=>{JOY.sparkAt(svg,200,TRY+30,ALGC[t.k%12],mv%5);beep(990,.1,'sine',.06)},220);lay();
        if(T.every(z=>z.st===2)&&!won){won=true;setTimeout(()=>{winFx();ui.win(hints<2&&undos<3?3:2,`清空 ${T.length} 張材料牌`)},420)}}
      else if(tray.length>=SL){won=true;setTimeout(()=>ui.lose('收集槽滿了','7 格都塞滿了，試試先湊成三張再拿新的'),300)}}
    svg.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('[data-t]');if(!g)return;e.preventDefault();const t=T[+g.dataset.t];if(t.st===0){if(cov(t)){beep(160,.06);return}take(t)}});
    const X3=TOYG.trio(el,svg,()=>({T,tray,TRY,at,cov,left,won}));lay();
    /* 玩家目前還照著排好的解法走，提示就給下一步 */const onPath=()=>{const k=T.filter(t=>t.st!==0).length;return order.slice(0,k).every(i=>T[i].st!==0)?T[order[k]]:null};
    const best=()=>{const ex=T.filter(t=>t.st===0&&!cov(t)),cnt={};tray.forEach(t=>cnt[t.k]=(cnt[t.k]||0)+1);
      let c=ex.filter(t=>cnt[t.k]===2);if(c.length)return c[0];
      const ec={};ex.forEach(t=>ec[t.k]=(ec[t.k]||0)+1);c=ex.filter(t=>cnt[t.k]===1&&ec[t.k]>=2);if(c.length)return c[0];
      if(tray.length<=SL-3){c=ex.filter(t=>(ec[t.k]||0)>=3);if(c.length)return c[0]}c=ex.filter(t=>cnt[t.k]);if(c.length&&tray.length<SL-1)return c[0];
      const fr=ex.slice().sort((a,b)=>{const cv=t=>T.filter(u=>u.st===0&&u.up.includes(t.i)).length;return cv(b)-cv(a)});return tray.length<SL-2?fr[0]:null};
    return{undo(){if(won||!hist.length)return;const h=hist.pop();T.forEach((t,i)=>{t.st=h.st[i];const g=q$('#t'+i);g.style.pointerEvents='';g.style.transition='transform .22s cubic-bezier(.3,1.3,.5,1),opacity .2s'});zs.forEach(t=>q$('#tl').appendChild(q$('#t'+t.i)));tray=h.tray.map(i=>T[i]);mv++;undos++;beep(380);lay()},
      hint(){if(won)return;const t=onPath()||best();if(!t){ui.tip('現在沒有安全的牌，先悔一步看看');return}hints++;take(t)},
      gift(){if(won)return'';const k=(tray[0]||T.find(t=>t.st===0)||{}).k;if(k===undefined)return'';const all=[...tray.filter(t=>t.k===k),...T.filter(t=>t.st===0&&t.k===k).sort((a,b)=>b.l-a.l)].slice(0,3);if(all.length<3)return'';
        snap();all.forEach(t=>{if(t.st===1)tray.splice(tray.indexOf(t),1);t.st=2});lay();if(T.every(z=>z.st===2)&&!won){won=true;winFx();ui.win(3,'清空全部材料牌')}return'煉金術變走一組三張牌'},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 藥櫃三同歸位（Goods Sort 類原創版）========== */
const shClone=s=>s.map(L=>L.map(a=>a.slice()));
const shFix=(s,i)=>{const L=s[i];if(!L.length)return 0;const f=L[0];let c=0;if(f[0]>=0&&f[0]===f[1]&&f[1]===f[2]){L[0]=[-1,-1,-1];c=1}if(L.length>1&&L[0].every(v=>v<0))L.shift();return c};
const shWin=s=>s.every(L=>L.every(a=>a.every(v=>v<0)));
function shMoves(s){const o=[];s.forEach((A,a)=>{const F=A[0];if(!F)return;F.forEach((v,ia)=>{if(v<0)return;const cntA=F.filter(z=>z===v).length;
  s.forEach((B,b)=>{if(b===a)return;const G=B[0],ib=G.indexOf(-1);if(ib<0)return;const same=G.filter(z=>z===v).length,items=G.filter(z=>z>=0).length;
    let sc=same===2?20:same===1&&items===1?6:items===0?2:0;if(cntA>=2)sc-=8;if(F.filter(z=>z>=0).length===1&&A.length>1)sc+=4;o.push([sc,a,ia,b,ib])})})});return o.sort((x,y)=>y[0]-x[0])}
function shApply(s,m){const t=shClone(s),[,a,ia,b,ib]=m;t[b][0][ib]=t[a][0][ia];t[a][0][ia]=-1;shFix(t,b);shFix(t,a);return t}
function shSolve(s0,limit){const seen=new Set(),path=[];let nodes=0;const DM=s0.flat(2).filter(v=>v>=0).length*2+6;
  const rec=s=>{if(shWin(s))return true;if(++nodes>limit||path.length>DM)return false;const k=s.map(L=>L.map(a=>a.slice().sort().join('.')).join('|')).join('/');if(seen.has(k))return false;seen.add(k);
    for(const m of shMoves(s).slice(0,8)){path.push(m);if(rec(shApply(s,m)))return true;path.pop()}return false};
  return rec(s0)?path.slice():null}
function shGen(n0){const n=hardN(n0);const S=n<8?4:n<25?5:n<60?6:n<120?7:n<200?8:9,D=n<5?1:n<30?2:n<100?3:4,K=Math.min(12,4+Math.floor(n/20)),E=n<30?4:3;
  for(let at=0;;at++){const r=rng(n0*1777+at*31+9);const cap=[];for(let i=0;i<S;i++){const c=[3];for(let d=1;d<D;d++)c.push(r()<.3?2:3);cap.push(c)}
    for(let e=0;e<E+at%3;e++){const i=Math.floor(r()*S);cap[i][0]=Math.max(0,cap[i][0]-1)}
    let M=cap.flat().reduce((a,b)=>a+b,0);for(let g=0;M%3&&g<99;g++){const i=Math.floor(r()*S),d=D>1?1+Math.floor(r()*(D-1)):0;if(cap[i][d]>1){cap[i][d]--;M--}}
    if(M%3||M<6)continue;const items=[];for(let g=0;g<M/3;g++){const k=Math.floor(r()*K);items.push(k,k,k)}shuffle(r,items);
    const s=cap.map(c=>c.map(k=>{const a=[-1,-1,-1];shuffle(r,[0,1,2]).slice(0,k).forEach(j=>a[j]=items.pop());return a}));
    if(s.some(L=>L[0][0]>=0&&L[0][0]===L[0][1]&&L[0][1]===L[0][2]))continue;if(!s.some(L=>L[0].includes(-1)))continue;
    s.forEach((L,i)=>{while(L.length>1&&L[0].every(v=>v<0))L.shift()});
    const sol=shSolve(s,at<20?20000:60000);if(sol||at>40)return{S,D,s,sol}}}
const shelf={id:'shelf',wing:'alchemy',name:'藥櫃三同歸位',color:'#d6b26e',
  desc:'藥櫃每一格可以放 3 件材料。拖動（或先點再點空位）把材料移到別格的空位，同一格湊齊 3 件一樣的就會收進倉庫消失。最前排清空時，後面那一排會往前推出來（上方淡淡的是後排預覽）。把所有藥櫃清空就過關；如果每格都塞滿、又湊不出三件就卡住了。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#3a2414"/><rect x="12" y="14" width="52" height="22" rx="4" fill="#6a4426" stroke="#d6b26e" stroke-width="2"/><rect x="12" y="42" width="52" height="22" rx="4" fill="#6a4426" stroke="#d6b26e" stroke-width="2"/><g transform="translate(22 27) scale(.4)">'+'<path d="M-14 -4L-7 -13H7L14 -4L0 14Z" fill="#4cc9f0"/></g><g transform="translate(38 27) scale(.4)"><path d="M-14 -4L-7 -13H7L14 -4L0 14Z" fill="#4cc9f0"/></g><g transform="translate(54 27) scale(.4)"><path d="M-14 -4L-7 -13H7L14 -4L0 14Z" fill="#4cc9f0"/></g><g transform="translate(22 55) scale(.4)"><path d="M0 -15C5 -6 11 0 11 6A11 10 0 01-11 6C-11 0 -5 -6 0 -15Z" fill="#60a5fa"/></g><g transform="translate(38 55) scale(.4)"><path d="M0 -15L4.4 -5L15 -4.5L7 3L9.3 14L0 8.5L-9.3 14L-7 3L-15 -4.5L-4.4 -5Z" fill="#ffd166"/></g>',
  start(n0,el,ui){const n=hardN(n0);
    const G=shGen(n0),S=G.S;let plan=G.sol?G.sol.slice():null,s=shClone(G.s),hist=[],hints=0,won=false,mv=0,sel=null,combo=0,lastClr=0;const rows=Math.ceil(S/3),SW=128,SH=124;
    const X=j=>6+(j%3)*(SW+4),Y=j=>8+Math.floor(j/3)*(SH+8);
    let t='';for(let j=0;j<S;j++){const x=X(j),y=Y(j);t+=`<g transform="translate(${x} ${y})"><rect width="${SW}" height="${SH}" rx="12" fill="#3a2414" stroke="#d6b26e" stroke-width="3"/><rect x="6" y="6" width="${SW-12}" height="44" rx="8" fill="#24160c"/><rect x="6" y="54" width="${SW-12}" height="62" rx="8" fill="#5a3a20"/><rect x="4" y="${SH-12}" width="${SW-8}" height="8" rx="3" fill="#8a6038"/></g>`}
    t+='<rect id="dc" width="'+SW+'" height="'+SH+'" rx="12" fill="#ffd16618" stroke="#ffd166" stroke-width="4" opacity="0" style="pointer-events:none"/><g id="it"></g><g id="dg" style="pointer-events:none"></g>';
    el.innerHTML=`<svg class="board" viewBox="-4 -4 ${3*SW+16} ${rows*(SH+8)+14}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q$=x=>svg.querySelector(x),SX=(j,k)=>X(j)+24+k*40;
    function draw(){if(drag)endDrag();let o='';s.forEach((L,j)=>{const y=Y(j);
        if(L[1])L[1].forEach((v,k)=>{if(v>=0)o+=`<g transform="translate(${SX(j,k)} ${y+30})" opacity=".42">${algIcon(v,.72)}</g>`});
        if(L.length>2)o+=`<text x="${X(j)+SW-12}" y="${y+22}" text-anchor="end" font-size="13" font-weight="900" fill="#d6b26e" font-family="system-ui">+${L.length-1}</text>`;
        L[0].forEach((v,k)=>{const on=sel&&sel[0]===j&&sel[1]===k;o+=`<g data-s="${j},${k}" transform="translate(${SX(j,k)} ${y+86-(on?8:0)})" style="cursor:pointer"><rect x="-19" y="-28" width="38" height="58" fill="#0000"/>${v>=0?`${on?'<circle r="22" fill="#ffd16655"/>':''}<ellipse cy="22" rx="14" ry="4" fill="#0006"/>${algIcon(v,1.05)}`:'<circle r="4" fill="#ffffff14"/>'}</g>`})});
      q$('#it').innerHTML=o;ui.moves(mv);const left=s.flat(2).filter(v=>v>=0).length;ui.tip(n===0?'把 3 件一樣的材料放進同一格就會消掉':`剩 ${left} 件材料`)}
    function check(){draw();if(won)return;if(shWin(s)){won=true;winFx();JOY.pop('藥櫃清空！','#d6b26e');ui.win(hints===0?3:2,`移動 ${mv} 次`);return}
      if(!s.some(L=>L[0].includes(-1))){won=true;ui.lose('藥櫃塞滿了','每一格都滿了又湊不出三件，再試一次吧！')}}
    function move(a,ia,b,ib){if(s[a][0][ia]<0||s[b][0][ib]>=0||a===b&&ia===ib)return false;if(plan&&plan.length&&plan[0][1]===a&&plan[0][2]===ia&&plan[0][3]===b&&plan[0][4]===ib)plan.shift();else plan=null;hist.push(shClone(s));const v=s[a][0][ia];s[b][0][ib]=v;s[a][0][ia]=-1;mv++;
      const c=shFix(s,b);shFix(s,a);last3={id:++id3,v,a,ia,b,ib,c,dr:dr3};dr3=0;beep(c?990:520,.06);if(c){const now=performance.now();combo=now-lastClr<4000?combo+1:1;lastClr=now;JOY.sparkAt(svg,X(b)+SW/2,Y(b)+80,ALGC[v%12],combo);if(combo>=3)JOY.pop(`連續收納 ×${combo}`,'#d6b26e')}
      sel=null;check();return true}
    /* 拖移：手指移動超過 6px 就把材料拿起來跟著手指走，放開才決定落點 */
    let drag=null,last3=null,id3=0,dr3=0;
    const node=(j,k)=>q$(`[data-s="${j},${k}"]`);
    function endDrag(){const d=drag;drag=null;if(d&&d.g)d.g.remove();if(d&&d.on&&d.src)d.src.style.opacity='';q$('#dc').setAttribute('opacity',0)}
    /* 手指在哪一櫃、最靠近哪個空位；放不進去回傳 null */
    function dropAt(v,d){for(let j=0;j<S;j++){if(v.x<X(j)-2||v.x>X(j)+SW+2||v.y<Y(j)-4||v.y>Y(j)+SH+4)continue;
        const k=Math.max(0,Math.min(2,Math.round((v.x-X(j)-24)/40))),F=s[j][0];if(F[k]<0)return[j,k];if(j===d.j)return null;const ib=F.indexOf(-1);return ib<0?null:[j,ib]}return null}
    function flyBack(d){const src=node(d.j,d.k),g=d.g;if(!src||!g)return;src.style.opacity='0';q$('#dg').appendChild(g);g.style.transition='transform .16s ease-out';g.getBoundingClientRect();
      g.style.transform=`translate(${SX(d.j,d.k)}px,${Y(d.j)+86}px)`;setTimeout(()=>{g.remove();src.style.opacity=''},170)}
    svg.addEventListener('pointerdown',e=>{if(won||drag)return;const g=e.target.closest&&e.target.closest('[data-s]');if(!g)return;e.preventDefault();const [j,k]=g.dataset.s.split(',').map(Number);
      if(s[j][0][k]<0){if(sel){move(sel[0],sel[1],j,k)}return}const v=svgPt(svg,e);
      drag={j,k,id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:SX(j,k)-v.x,oy:Y(j)+86-v.y-(e.pointerType==='touch'?16:0),src:g,on:false,g:null};try{svg.setPointerCapture(e.pointerId)}catch(_){}});
    svg.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;
      if(!d.on){if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<6)return;d.on=true;sel=null;d.src.style.opacity='0';
        d.g=document.createElementNS('http://www.w3.org/2000/svg','g');d.g.innerHTML=`<ellipse cy="26" rx="15" ry="4" fill="#0005"/>${algIcon(s[d.j][0][d.k],1.3)}`;q$('#dg').appendChild(d.g)}
      const v=svgPt(svg,e),to=dropAt(v,d),dc=q$('#dc');d.px=v.x+d.ox;d.py=v.y+d.oy;d.to=to;d.g.style.transform=`translate(${v.x+d.ox}px,${v.y+d.oy}px)`;
      if(to&&to[0]!==d.j){dc.setAttribute('x',X(to[0]));dc.setAttribute('y',Y(to[0]));dc.setAttribute('opacity',1)}else dc.setAttribute('opacity',0)});
    svg.addEventListener('pointerup',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;endDrag();if(won)return;
      if(!d.on){sel=sel&&sel[0]===d.j&&sel[1]===d.k?null:[d.j,d.k];beep(600,.04);draw();return}
      const to=dropAt(svgPt(svg,e),d);dr3=1;if(to&&move(d.j,d.k,to[0],to[1]))return;dr3=0;beep(180,.06);draw();flyBack(d)});
    svg.addEventListener('pointercancel',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;endDrag();draw();if(d.on)flyBack(d)});
    const solve1=()=>{if(!plan||!plan.length)plan=shSolve(s,40000);if(plan&&plan.length)return plan[0];const m=shMoves(s);return m[0]||null};
    const X3=TOYG.shelf(el,svg,()=>({s,X,Y,SX,SW,SH,drag,sel,last:last3}));draw();
    return{undo(){if(won||!hist.length)return;s=hist.pop();plan=null;sel=null;mv++;beep(380);draw()},
      hint(){if(won)return;const m=solve1();if(!m)return;hints++;move(m[1],m[2],m[3],m[4])},
      gift(){if(won)return'';let k=0;for(;k<3&&!won;k++){const m=solve1();if(!m)break;move(m[1],m[2],m[3],m[4])}return k?`倉庫精靈幫你搬了 ${k} 次`:''},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 調色漸層（I Love Hue 類原創版）========== */
function okHex(L,a,b){const l_=L+.3963377774*a+.2158037573*b,m_=L-.1055613458*a-.0638541728*b,s_=L-.0894841775*a-1.291485548*b,l=l_**3,m=m_**3,s=s_**3;
  const R=4.0767416621*l-3.3077115913*m+.2309699292*s,G=-1.2684380046*l+2.6097574011*m-.3413193965*s,B=-.0041960863*l-.7034186147*m+1.707614701*s;
  const f=x=>{x=Math.max(0,Math.min(1,x));return Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055))};return'#'+[f(R),f(G),f(B)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function hueGen(n0){const n=hardN(n0);const [W,H]=n<10?[4,5]:n<30?[5,6]:n<70?[5,7]:n<130?[6,8]:n<200?[7,9]:[7,10];const r=rng(n0*4999+23);
  const h0=r()*Math.PI*2,sp=(n<60?1.6:lvU(n,1.3,.8,60,299))*(r()<.5?1:-1),Cc=.11+r()*.06;
  const cor=[[.9,h0],[.72,h0+sp*.5],[.62,h0+sp],[.45,h0+sp*1.5]].map(([L,h])=>[L+(r()-.5)*.06,Math.cos(h)*Cc,Math.sin(h)*Cc]);
  const col=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x/(W-1),v=y/(H-1),m=(a,b,t)=>a.map((z,i)=>z+(b[i]-z)*t),top=m(cor[0],cor[1],u),bot=m(cor[2],cor[3],u);col.push(okHex(...m(top,bot,v)))}
  const fix=new Array(W*H).fill(false);[0,W-1,(H-1)*W,W*H-1].forEach(i=>fix[i]=true);
  for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0;if(n<15?(x+y)%2===0:n<60?(x===0||y===0||x===W-1||y===H-1):n<150?r()<.12:false)fix[i]=true}
  const free=[...Array(W*H).keys()].filter(i=>!fix[i]);let perm=[...Array(W*H).keys()];const sh=shuffle(r,free.slice());free.forEach((i,k)=>perm[i]=sh[k]);
  return{W,H,col,fix,perm}}
const hue={id:'hue',wing:'alchemy',name:'調色漸層',color:'#ff8fd0',
  desc:'煉金師把一整片漸層色卡打亂了！拖動一塊色卡到另一塊上面就會交換位置（也可以先點一塊再點另一塊）。有小圓點的色卡是固定的，可以當作參考。把每一塊都排回平順的漸層就過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1a1030"/><rect x="12" y="12" width="17" height="17" rx="3" fill="#ffd1dc"/><rect x="30" y="12" width="17" height="17" rx="3" fill="#f6a8d0"/><rect x="48" y="12" width="17" height="17" rx="3" fill="#c98ae0"/><rect x="12" y="30" width="17" height="17" rx="3" fill="#ffc29a"/><rect x="30" y="30" width="17" height="17" rx="3" fill="#7fb7f0"/><rect x="48" y="30" width="17" height="17" rx="3" fill="#a77ee0"/><rect x="12" y="48" width="17" height="17" rx="3" fill="#f0b870"/><rect x="30" y="48" width="17" height="17" rx="3" fill="#d89a8a"/><rect x="48" y="48" width="17" height="17" rx="3" fill="#6f7fd8"/><circle cx="20.5" cy="20.5" r="2" fill="#0008"/>',
  start(n0,el,ui){const n=hardN(n0);
    const {W,H,col,fix,perm:p0}=hueGen(n0);let perm=p0.slice(),mv=0,hints=0,won=false,hist=[],sel=-1;const TW=Math.floor(392/W),TH=Math.floor(Math.min(560/H,TW*1.35));
    const misp=()=>{let m=0,c=0;const seen=new Set();for(let i=0;i<perm.length;i++){if(perm[i]!==i)m++;if(seen.has(i)||perm[i]===i)continue;c++;let j=i;while(!seen.has(j)){seen.add(j);j=perm[j]}}return m-c};const par=misp();
    let t='';for(let k=0;k<W*H;k++)t+=`<g id="h${k}" data-h="${k}" style="transition:transform .2s ease"><rect x="1.5" y="1.5" width="${TW-3}" height="${TH-3}" rx="7" fill="${col[k]}"/>${fix[k]?`<circle cx="${TW/2}" cy="${TH/2}" r="3.5" fill="#0008"/>`:''}</g>`;
    el.innerHTML=`<svg class="board" viewBox="-6 -6 ${W*TW+12} ${H*TH+12}" preserveAspectRatio="xMidYMid meet"><rect x="-4" y="-4" width="${W*TW+8}" height="${H*TH+8}" rx="12" fill="#0b0a18"/>${t}<rect id="hs" width="${TW-3}" height="${TH-3}" rx="7" fill="none" stroke="#fff" stroke-width="4" opacity="0" style="pointer-events:none"/></svg>`;
    const svg=el.firstChild,q$=x=>svg.querySelector(x),pos=i=>[i%W*TW,((i/W)|0)*TH];
    function lay(){perm.forEach((k,i)=>{const [x,y]=pos(i);q$('#h'+k).style.transform=`translate(${x}px,${y}px)`});const hs=q$('#hs');if(sel>=0){const [x,y]=pos(sel);hs.setAttribute('x',x+1.5);hs.setAttribute('y',y+1.5);hs.setAttribute('opacity',1)}else hs.setAttribute('opacity',0);
      ui.moves(mv);ui.tip(n===0?'交換色卡，排回平順的漸層（有圓點的不能動）':'')}
    function swap(a,b){if(a===b||fix[a]||fix[b])return;hist.push(perm.slice());[perm[a],perm[b]]=[perm[b],perm[a]];mv++;sel=-1;beep(500+Math.random()*200,.05);
      [a,b].forEach(i=>{if(perm[i]===i)JOY.sparkAt(svg,pos(i)[0]+TW/2,pos(i)[1]+TH/2,col[i],1)});lay();
      if(perm.every((k,i)=>k===i)&&!won){won=true;perm.forEach((k,i)=>{const g=q$('#h'+k);g.style.transition=`transform .3s ease ${((i%W)+((i/W)|0))*40}ms`;const [x,y]=pos(i);g.style.transform=`translate(${x}px,${y-8}px)`;setTimeout(()=>g.style.transform=`translate(${x}px,${y}px)`,300+((i%W)+((i/W)|0))*40)});
        winFx();ui.win(starBy(mv,par,hints),`交換了 ${mv} 次`)}}
    const at=e=>{const v=svgPt(svg,e),x=Math.floor(v.x/TW),y=Math.floor(v.y/TH);return x<0||y<0||x>=W||y>=H?-1:y*W+x};
    let drag=null;
    svg.addEventListener('pointerdown',e=>{if(won)return;const i=at(e);if(i<0)return;e.preventDefault();if(fix[i]){beep(180,.05);return}drag={i,sx:e.clientX,sy:e.clientY};try{svg.setPointerCapture(e.pointerId)}catch(_){}
      const g=q$('#h'+perm[i]);g.parentNode.appendChild(g);g.style.transition='none'});
    svg.addEventListener('pointermove',e=>{if(!drag)return;const v=svgPt(svg,e),[x,y]=pos(drag.i);const o=svg.getScreenCTM();void o;const p0=new DOMPoint(drag.sx,drag.sy).matrixTransform(svg.getScreenCTM().inverse());drag.dx=v.x-p0.x;drag.dy=v.y-p0.y;
      q$('#h'+perm[drag.i]).style.transform=`translate(${x+v.x-p0.x}px,${y+v.y-p0.y}px) scale(1.06)`});
    svg.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;q$('#h'+perm[d.i]).style.transition='transform .2s ease';if(won)return;const j=at(e);
      if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<8){if(sel>=0&&sel!==d.i){swap(sel,d.i);return}sel=sel===d.i?-1:d.i;lay();return}
      if(j>=0&&!fix[j])swap(d.i,j);else lay()});
    svg.addEventListener('pointercancel',()=>{drag=null;lay()});
    const X3=TOYG.hue(el,svg,()=>({W,H,TW,TH,col,fix,perm,sel,drag,won}));lay();
    const fix1=()=>{const i=perm.findIndex((k,i)=>k!==i);if(i<0)return false;swap(i,perm.indexOf(i));return true};
    return{undo(){if(won||!hist.length)return;perm=hist.pop();mv++;beep(380);lay()},
      hint(){if(won)return;hints++;fix1()},
      gift(){if(won)return'';let k=0;for(;k<3&&!won;k++)if(!fix1())break;return k?`調色精靈幫你歸位 ${k} 塊`:''},destroy(){X3&&X3.destroy()}};
  }};

