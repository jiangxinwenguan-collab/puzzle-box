/* ========== 遊戲：解開繩結 ========== */
function segX(p1,p2,p3,p4){
  const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const d1=d(p3,p4,p1),d2=d(p3,p4,p2),d3=d(p1,p2,p3),d4=d(p1,p2,p4);
  return((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0));
}
function kCross(S,E,col){
  const bad=new Set();let c=0;
  for(let a=0;a<E.length;a++)for(let b=a+1;b<E.length;b++){
    const [i,j]=E[a],[k,l]=E[b];if(i===k||i===l||j===k||j===l)continue;if(col&&col[a]!==col[b])continue;
    if(segX(S[i],S[j],S[k],S[l])){c++;bad.add(a);bad.add(b)}}
  return{c,bad};
}
function kGen(n0){const n=hardN(n0);
  const N=n<60?Math.min(5+Math.floor(n*0.35),25):lvI(n,25,38),maxDeg=n<12?3:4;
  for(let a=0;a<500;a++){
    const r=rng(n0*977+a*31+3),P=[];
    for(let tr=0;P.length<N&&tr<6000;tr++){const p=[80+r()*840,80+r()*840];if(P.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>560/Math.sqrt(N)))P.push(p)}
    if(P.length<N)continue;
    const cand=[];for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)cand.push([i,j,Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])]);
    cand.sort((x,y)=>x[2]-y[2]);
    const E=[],deg=Array(N).fill(0);
    for(const [i,j] of cand){
      if(deg[i]>=maxDeg||deg[j]>=maxDeg)continue;
      if(E.some(([k,l])=>!(i===k||i===l||j===k||j===l)&&segX(P[i],P[j],P[k],P[l])))continue;
      E.push([i,j]);deg[i]++;deg[j]++;
    }
    if(deg.some(d=>d<2))continue;
    const order=shuffle(r,[...Array(N).keys()]),S=[];
    order.forEach((v,k)=>{const g=k/N*Math.PI*2;S[v]=[500+400*Math.cos(g),500+400*Math.sin(g)]});
    if(kCross(S,E).c<Math.min(2+n/3,E.length))continue;
    return{N,P,E,S};
  }
}
const knot={id:'knot',name:'解開繩結',color:'#7ee0c3',desc:'拖動圓點，讓所有線都不再交叉。紅色的線代表還有交叉。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><g stroke-width="4" stroke-linecap="round"><path d="M20 22L56 54" stroke="#ff6f61"/><path d="M56 22L20 54" stroke="#ff6f61"/><path d="M20 22L56 22M20 54L56 54" stroke="#7ee0c3"/></g><g fill="#dfeaf7"><circle cx="20" cy="22" r="6"/><circle cx="56" cy="22" r="6"/><circle cx="20" cy="54" r="6"/><circle cx="56" cy="54" r="6"/></g>',
  start(n0,el,ui){const n=hardN(n0);
    const K=kGen(n0);let S=K.S.map(p=>p.slice()),moves=0,hist=[],hints=0,won=false,drag=-1,start=null;
    // v18：第2章起引力行星（固定不動的點，已在正確位置）；第4章起雙層相位線（藍線只怕藍線、金線只怕金線）
    const rk=rng(n0*313+7),PIN=new Set();
    if(n0>=10){const np=Math.min(3,1+Math.floor((n-10)/15));shuffle(rk,[...Array(K.N).keys()]).slice(0,np).forEach(i=>{PIN.add(i);S[i]=K.P[i].slice()})}
    let COL=n0>=30?K.E.map(()=>rk()<.5?0:1):null;
    if(COL&&kCross(S,K.E,COL).c===0)COL=null;
    /* v21 企劃③：彈性橡皮筋（第 3 章起）：部分連線有長度上限，拉太長會變紅、不算解開 */
    const EL=new Map();if(n0>=20){const len=k=>{const [i,j]=K.E[k];return Math.hypot(K.P[i][0]-K.P[j][0],K.P[i][1]-K.P[j][1])};shuffle(rk,[...K.E.keys()]).slice(0,Math.min(3,1+Math.floor((n-20)/15))).forEach(k=>EL.set(k,Math.max(300,len(k)*1.5)))}
    el.innerHTML=`<svg class="board" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet"><g class="es">${K.E.map((_,k)=>`<line class="ed${COL?(COL[k]?' pg':' pb'):''}"/>`).join('')}</g><g class="ns">${S.map((_,i)=>`<circle class="nd${PIN.has(i)?' pin':''}" r="30"/>`).join('')}</g></svg>`;
    const svg=el.firstChild,ls=[...svg.querySelectorAll('line')],cs=[...svg.querySelectorAll('circle')];let BAD=new Set();const X3=TOYG.knot(el,svg,()=>({S,E:K.E,COL,EL,PIN,drag,won,bad:BAD}));
    function draw(){
      let {c,bad}=kCross(S,K.E,COL);
      EL.forEach((mx,k)=>{const [i,j]=K.E[k],d=Math.hypot(S[i][0]-S[j][0],S[i][1]-S[j][1]);ls[k].classList.add('el');if(d>mx){c++;bad.add(k)}});
      BAD=bad;K.E.forEach(([i,j],k)=>{const l=ls[k];l.setAttribute('x1',S[i][0]);l.setAttribute('y1',S[i][1]);l.setAttribute('x2',S[j][0]);l.setAttribute('y2',S[j][1]);l.classList.toggle('x',bad.has(k))});
      cs.forEach((e,i)=>{e.setAttribute('cx',S[i][0]);e.setAttribute('cy',S[i][1]);e.classList.toggle('on',i===drag)});
      ui.moves(moves);ui.tip(c?`還有 ${c} 處交叉`:'全部解開了！');
      return c;
    }
    const pt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return[Math.max(30,Math.min(970,p.x)),Math.max(30,Math.min(970,p.y))]};
    svg.addEventListener('pointerdown',e=>{
      if(won)return;const p=pt(e);let best=-1,bd=90;
      S.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;best=i}});
      if(PIN.has(best)){beep(140,0.06,'sine',0.05);ui.tip('紫色的引力行星固定不動，移動其他點吧。');return}
      if(best<0)return;drag=best;start=S.map(q=>q.slice());
      try{svg.setPointerCapture(e.pointerId)}catch(_){}
      beep(480,0.05);draw();e.preventDefault();
    });
    svg.addEventListener('pointermove',e=>{if(drag<0)return;S[drag]=pt(e);draw();e.preventDefault()});
    const up=()=>{
      if(drag<0)return;
      const moved=Math.hypot(S[drag][0]-start[drag][0],S[drag][1]-start[drag][1])>4;
      drag=-1;if(moved){hist.push(start);moves++}
      if(draw()===0)finish();
    };
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    function heart(){const H=S.map((_,i)=>{const a=i/S.length*Math.PI*2;return[500+26*16*Math.sin(a)**3,470-26*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))]}),F=S.map(p=>p.slice()),t0=performance.now();
      const st=now=>{const k=Math.min(1,(now-t0)/900),e=1-(1-k)**3;S=F.map((p,i)=>[p[0]+(H[i][0]-p[0])*e,p[1]+(H[i][1]-p[1])*e]);
        K.E.forEach(([i,j],m)=>{const l=ls[m];l.setAttribute('x1',S[i][0]);l.setAttribute('y1',S[i][1]);l.setAttribute('x2',S[j][0]);l.setAttribute('y2',S[j][1]);l.classList.remove('x');l.style.opacity=1-e*.7});
        cs.forEach((c,i)=>{c.setAttribute('cx',S[i][0]);c.setAttribute('cy',S[i][1]);c.style.fill=`hsl(${340+i*4},90%,70%)`});if(k<1&&svg.isConnected)requestAnimationFrame(st)};
      requestAnimationFrame(st)}
    function finish(){won=true;setTimeout(heart,150);let s=moves<=K.N*2.5&&hints<3?3:2;
      [660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09));ui.win(s,`用了 ${moves} 步`)}
    draw();
    return{
      undo(){if(won||!hist.length)return;S=hist.pop();moves++;beep(380);draw()},
      hint(){if(won)return;
        const {bad}=kCross(S,K.E,COL);const cand=new Set();bad.forEach(k=>{cand.add(K.E[k][0]);cand.add(K.E[k][1])});
        const i=[...cand].find(i=>Math.hypot(S[i][0]-K.P[i][0],S[i][1]-K.P[i][1])>5);
        if(i===undefined)return;
        hist.push(S.map(q=>q.slice()));hints++;moves++;S[i]=K.P[i].slice();beep(660,0.12);
        if(draw()===0)finish()},
      gift(){if(won)return'';const {bad}=kCross(S,K.E,COL);const cand=[...new Set([...bad].flatMap(k=>K.E[k]))].filter(i=>Math.hypot(S[i][0]-K.P[i][0],S[i][1]-K.P[i][1])>5).slice(0,2);if(!cand.length)return'';
        hist.push(S.map(q=>q.slice()));cand.forEach(i=>S[i]=K.P[i].slice());if(draw()===0)finish();return`${cand.length} 個點自己跳回好位置`},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 遊戲：寶石三連 ========== */
const GEMS=['<circle cx="20" cy="20" r="15"/>','<path d="M20 3L37 20L20 37L3 20Z"/>','<rect x="6" y="6" width="28" height="28" rx="6"/>','<path d="M20 4L37 34H3Z"/>','<path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5Z"/>','<path d="M20 3L25 15L38 15L27.5 23L31.5 36L20 28L8.5 36L12.5 23L2 15L15 15Z"/>'];
const match3={id:'match',name:'寶石三連',color:'#b388ff',desc:'交換相鄰的兩顆寶石，讓三顆以上同色連成一線就會消除。四顆一線變條紋寶石（清整排）、L 或 T 形變爆彈寶石（炸 3×3 兩次）、五顆一線變彩虹寶石（和任何寶石交換就清掉那個顏色）。兩顆特殊寶石互換還有組合技。在步數用完前消除足夠的寶石就過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><g transform="translate(12 26) scale(.55)" fill="#b388ff">'+GEMS[0]+'</g><g transform="translate(29 26) scale(.55)" fill="#b388ff">'+GEMS[0]+'</g><g transform="translate(46 26) scale(.55)" fill="#b388ff">'+GEMS[0]+'</g><g transform="translate(29 44) scale(.55)" fill="#ffd166">'+GEMS[1]+'</g><g transform="translate(12 44) scale(.55)" fill="#4cc9f0">'+GEMS[3]+'</g><g transform="translate(46 44) scale(.55)" fill="#ff6f61">'+GEMS[2]+'</g>',
  start(n0,el,ui){const n=hardN(n0,1.6);
    /* 對照原作 Candy Crush 類：4 連生條紋寶石（清整排）、L/T 生爆彈寶石（3×3 爆兩次）、5 連生彩虹寶石（清同色）、特殊寶石互換組合技 */
    const r=rng(n0*613+1),N=8,K=n<30?5:6,need=n<60?Math.round(18+n*1.5):lvI(n,110,190),M=n<60?Math.max(18,28-Math.floor(n/6)):lvI(n,18,16),CB=9;
    let g=[],sp=Array(N*N).fill(0),left=M,got=0,busy=false,sel=-1,over=false;
    const col=k=>COLORS[[0,1,2,3,4,7][k]];
    const rnd=()=>Math.floor(r()*K);
    function fill(){g=[];for(let i=0;i<N*N;i++){let c;do c=rnd();while((i%N>=2&&g[i-1]===c&&g[i-2]===c)||(i>=2*N&&g[i-N]===c&&g[i-2*N]===c));g.push(c)}}
    // v18：第2章起星座圖騰（L、T、十字形消除召喚流星），第4章起暗影史萊姆（在旁邊消除就淨化並噴出彩虹石）
    const TOTEM=n0>=10,SLIME=n0>=30?Math.min(4+lvI(n,0,5),2+Math.floor((n-30)/15)):0;let cross=false;
    const ok=v=>v!=null&&v>=0&&v!==CB;
    function runs(){const R=[];
      for(let y=0;y<N;y++)for(let x=0;x<N;){let e=x;while(e<N&&ok(g[y*N+x])&&g[y*N+e]===g[y*N+x])e++;if(e-x>=3)R.push({d:'h',c:[...Array(e-x)].map((_,k)=>y*N+x+k)});x=e>x?e:x+1}
      for(let x=0;x<N;x++)for(let y=0;y<N;){let e=y;while(e<N&&ok(g[y*N+x])&&g[e*N+x]===g[y*N+x])e++;if(e-y>=3)R.push({d:'v',c:[...Array(e-y)].map((_,k)=>(y+k)*N+x)});y=e>y?e:y+1}
      return R}
    function matches(){const s=new Set(),h=new Set();cross=false;runs().forEach(q=>q.c.forEach(i=>{if(q.d==='h')h.add(i);else if(h.has(i))cross=true;s.add(i)}));return s}
    const sw=(a,b)=>{[g[a],g[b]]=[g[b],g[a]];[sp[a],sp[b]]=[sp[b],sp[a]]};
    function hasMove(){for(let i=0;i<N*N;i++){if(g[i]===CB){const j=[i+1,i-1,i+N,i-N].find(j=>j>=0&&j<N*N&&g[j]!=null&&g[j]>=0&&(Math.abs(j-i)===N||Math.floor(j/N)===Math.floor(i/N)));if(j!=null)return[i,j]}
      for(const j of [i+1,i+N]){if((j===i+1&&i%N===N-1)||j>=N*N)continue;if(sp[i]&&sp[j]&&g[i]>=0&&g[j]>=0)return[i,j];sw(i,j);const okm=matches().size>0;sw(i,j);if(okm)return[i,j]}}return null}
    do{fill();if(SLIME){let t=0,p=0;while(p<SLIME&&t++<99){const i=N*2+Math.floor(r()*N*(N-3));if(g[i]>=0&&g[i-1]!==-1&&g[i+1]!==-1&&g[i-N]!==-1&&g[i+N]!==-1){g[i]=-1;p++}}}}while(!hasMove()||matches().size);
    const SLSVG='<svg viewBox="0 0 40 40"><path d="M6 32Q4 14 20 8Q36 14 34 32Q28 36 20 33Q12 36 6 32Z" fill="#3b1a5a" stroke="#a855f7" stroke-width="2.5"/><circle cx="15" cy="21" r="4" fill="#fff"/><circle cx="26" cy="21" r="4" fill="#fff"/><circle cx="15" cy="22" r="2" fill="#1a0b2e"/><circle cx="26" cy="22" r="2" fill="#1a0b2e"/></svg>';
    const CBSVG='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#241a3a" stroke="#fff" stroke-width="2"/>'+[0,1,2,3,4,5].map(k=>`<circle cx="${20+Math.cos(k*1.047)*9}" cy="${20+Math.sin(k*1.047)*9}" r="4" fill="${col(k%K)}"/>`).join('')+'<circle cx="20" cy="20" r="4" fill="#fff"/></svg>';
    const OV={h:'<rect x="3" y="16" width="34" height="8" rx="4" fill="#fff" opacity=".9"/><rect x="3" y="18.5" width="34" height="3" rx="1.5" fill="#0a1222" opacity=".35"/>',v:'<rect x="16" y="3" width="8" height="34" rx="4" fill="#fff" opacity=".9"/><rect x="18.5" y="3" width="3" height="34" rx="1.5" fill="#0a1222" opacity=".35"/>',w:'<rect x="2.5" y="2.5" width="35" height="35" rx="10" fill="none" stroke="#fff" stroke-width="3.5"/><rect x="7" y="7" width="26" height="26" rx="7" fill="none" stroke="#0a1222" stroke-width="1.2" opacity=".5"/>'};
    el.innerHTML=`<div class="grid8 m3">${'<i></i>'.repeat(N*N)}</div>`;
    const grid=el.firstChild,cs=[...grid.children];
    /* 立體寶石畫面（app/28u）；手機不支援時是 null，用原本的 SVG */
    const V=typeof M3V==='function'?M3V(grid,cs,N,{g:i=>g[i],sp:i=>sp[i],col,CB}):null;
    function draw(pop){if(V)V.sync();
      cs.forEach((c,i)=>{const cn=(i===sel?'sel ':'')+(pop&&pop.has(i)?'pop':'');if(c.className!==cn)c.className=cn;const k=g[i]+'|'+sp[i];if(c._k!==k){c._k=k;c.innerHTML=g[i]==null?'':g[i]===CB?CBSVG:g[i]<0?SLSVG:`<svg viewBox="0 0 40 40" fill="${col(g[i])}">${GEMS[g[i]]}${sp[i]?OV[sp[i]]:''}</svg>`}});
      ui.moves(M-left);ui.tip(`已消除 ${Math.min(got,need)} / ${need} 顆・剩 ${left} 步`);
    }
    const wait=ms=>new Promise(res=>setTimeout(res,ms));
    const rowOf=i=>[...Array(N)].map((_,x)=>Math.floor(i/N)*N+x),colOf=i=>[...Array(N)].map((_,y)=>y*N+i%N);
    const box=(i,rad)=>{const o=[],y0=Math.floor(i/N),x0=i%N;for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){const y=y0+dy,x=x0+dx;if(x>=0&&y>=0&&x<N&&y<N)o.push(y*N+x)}return o};
    const pend=[];// 爆彈寶石的第二爆
    function expand(m){const q=[...m],seen=new Set();while(q.length){const i=q.pop();if(seen.has(i))continue;seen.add(i);const t=sp[i];if(!t)continue;sp[i]=0;
        const add=t==='h'?rowOf(i):t==='v'?colOf(i):box(i,1);if(t==='w')pend.push(i);if(V)V.blast(i,t);add.forEach(j=>{if(g[j]!=null&&g[j]!==-1){m.add(j);q.push(j)}});
        beep(t==='w'?220:900,0.08,'square',0.03)}
      return m}
    async function clearSet(m,combo){
      if(SLIME){const adj=[];m.forEach(i=>[i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1].forEach(j=>{if(j>=0&&j<N*N&&g[j]===-1&&!m.has(j))adj.push(j)}));
        if(adj.length){new Set(adj).forEach(j=>{m.add(j);const y=Math.floor(j/N),x=j%N;for(let q=0;q<N;q++){if(g[y*N+q]>=0)m.add(y*N+q);if(g[q*N+x]>=0)m.add(q*N+x)}});JOY.pop('淨化史萊姆！','#a855f7','噴出彩虹光束')}}
      expand(m);got+=m.size;beep(500+combo*120,0.1,'sine',0.06);
      draw(m);if(V)V.pop(m,combo);await wait(V?V.popMs(m):230);m.forEach(i=>{g[i]=null;sp[i]=0});
      for(let x=0;x<N;x++){const cv=[];for(let y=N-1;y>=0;y--)if(g[y*N+x]!=null)cv.push([g[y*N+x],sp[y*N+x],y]);if(V)V.fall(x,cv);for(let y=N-1,k=0;y>=0;y--,k++){const v=k<cv.length?cv[k]:[rnd(),0];g[y*N+x]=v[0];sp[y*N+x]=v[1]}}
      draw();await wait(V?V.settle():160)}
    async function resolve(swapAt){
      busy=true;let combo=0;
      for(let m=matches();m.size;m=matches()){
        combo++;
        if(TOTEM&&cross){const pool=[...Array(N*N).keys()].filter(i=>!m.has(i)&&g[i]>=0&&g[i]!==CB);shuffle(r,pool).slice(0,6).forEach(i=>{m.add(i);if(V)V.meteor(i)});JOY.pop('星座圖騰！','#38bdf8','召喚流星炸掉 6 顆寶石');beep(1320,0.12)}
        // 生成特殊寶石
        const R0=runs(),mk=[],cellCnt={};R0.forEach(q=>q.c.forEach(i=>cellCnt[i]=(cellCnt[i]||0)+1));
        R0.forEach(q=>{const at=(swapAt&&swapAt.find(i=>q.c.includes(i)))??q.c[Math.floor(q.c.length/2)];
          if(q.c.length>=5)mk.push([at,'c',g[at]]);else{const xs=q.c.find(i=>cellCnt[i]>1);if(xs!=null)mk.push([xs,'w',g[xs]]);else if(q.c.length===4)mk.push([at,q.d==='h'?'v':'h',g[at]])}});
        const made=new Map();mk.forEach(([i,t,c])=>{const pr=made.get(i);if(!pr||t==='c'||(t==='w'&&pr[0]!=='c'))made.set(i,[t,c])});
        const keep=new Map();made.forEach(([t,c],i)=>{if(!sp[i]){keep.set(i,[t,c]);m.delete(i)}});
        // 先記住要留下的位置，清掉後再放回
        const snap=[...keep];
        await clearSetKeep(m,combo,snap);
        swapAt=null;
        while(pend.length){const i=pend.shift();if(V)V.blast(i,'w');const m2=new Set(box(i,1).filter(j=>g[j]!=null&&g[j]!==-1));if(m2.size){await clearSet(m2,combo)}}
      }
      busy=false;
      if(combo>=3&&got<need){left++;JOY.pop(`連鎖 ×${combo}`,'#ffd166','多送 1 步')}
      finish();
    }
    async function clearSetKeep(m,combo,snap){
      // 被消掉的格子裡如果有要生成特殊寶石的位置，先排除；清完後在原位放特殊寶石（重力前）
      if(SLIME){const adj=[];m.forEach(i=>[i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1].forEach(j=>{if(j>=0&&j<N*N&&g[j]===-1&&!m.has(j))adj.push(j)}));
        if(adj.length){new Set(adj).forEach(j=>{m.add(j);const y=Math.floor(j/N),x=j%N;for(let q=0;q<N;q++){if(g[y*N+q]>=0)m.add(y*N+q);if(g[q*N+x]>=0)m.add(q*N+x)}});JOY.pop('淨化史萊姆！','#a855f7','噴出彩虹光束')}}
      expand(m);snap.forEach(([i])=>m.delete(i));got+=m.size+snap.length;beep(500+combo*120,0.1,'sine',0.06);
      draw(m);if(V)V.pop(m,combo);await wait(V?V.popMs(m):230);m.forEach(i=>{g[i]=null;sp[i]=0});
      snap.forEach(([i,[t,c]])=>{if(t==='c'){g[i]=CB;sp[i]=0;if(V)V.born(i);JOY.pop('彩虹寶石！','#ffd166','和任何寶石交換，清掉那個顏色')}else{g[i]=c;sp[i]=t;if(V)V.born(i);if(t==='w')JOY.pop('爆彈寶石！','#ff9f40','消除時炸開 3×3 兩次');else JOY.pop('條紋寶石！','#9be7ff','消除時清掉一整排')}});
      for(let x=0;x<N;x++){const cv=[];for(let y=N-1;y>=0;y--)if(g[y*N+x]!=null)cv.push([g[y*N+x],sp[y*N+x],y]);if(V)V.fall(x,cv);for(let y=N-1,k=0;y>=0;y--,k++){const v=k<cv.length?cv[k]:[rnd(),0];g[y*N+x]=v[0];sp[y*N+x]=v[1]}}
      draw();await wait(V?V.settle():160)}
    function finish(){
      if(got>=need){over=true;const s=left>=M*0.1?3:2;ui.win(s,`剩下 ${left} 步，消除 ${got} 顆`)}
      else if(left<=0){over=true;ui.lose('步數用完了',`消除了 ${got} / ${need} 顆`)}
      else if(!hasMove()){ui.tip('沒有可以消的了，重新洗牌！');do{for(let i=N*N-1;i>0;i--){const j=Math.floor(r()*(i+1));sw(i,j)}}while(matches().size||!hasMove());draw()}
    }
    async function special(a,b){
      busy=true;left--;const A0=g[a],B0=g[b],ta=sp[a],tb=sp[b];let m=new Set();
      if(A0===CB&&B0===CB){if(V)V.nova(b);for(let i=0;i<N*N;i++)if(g[i]!=null&&g[i]!==-1)m.add(i);JOY.pop('雙彩虹！','#ffd166','整盤清空');g[a]=g[b]=0}
      else if(A0===CB||B0===CB){const [cb,o]=A0===CB?[a,b]:[b,a],cc=g[o],t=sp[o];g[cb]=cc;sp[cb]=0;m.add(cb);
        for(let i=0;i<N*N;i++)if(g[i]===cc){m.add(i);if(V&&i!==cb)V.arc(cb,i);if(t)sp[i]=t==='w'?'w':(Math.random()<.5?'h':'v')}JOY.pop(t?'彩虹＋特殊！':'彩虹寶石！','#ffd166',t?'同色全部變成特殊寶石':'清掉同色寶石')}
      else{// 兩個特殊寶石互換
        const set=new Set([ta,tb]);sp[a]=sp[b]=0;m.add(a);m.add(b);
        if(set.has('w')&&set.size===1){if(V)V.blast(b,'W');box(b,2).forEach(i=>m.add(i));JOY.pop('雙爆彈！','#ff9f40','5×5 大爆炸')}
        else if(set.has('w')){if(V)V.blast(b,'X');[-1,0,1].forEach(d=>{const y=Math.floor(b/N)+d,x=b%N+d;if(y>=0&&y<N)rowOf(y*N).forEach(i=>m.add(i));if(x>=0&&x<N)colOf(x).forEach(i=>m.add(i))});JOY.pop('巨型十字！','#9be7ff','三排加三列')}
        else{if(V){V.blast(b,'h');V.blast(b,'v')}rowOf(b).forEach(i=>m.add(i));colOf(b).forEach(i=>m.add(i));JOY.pop('十字條紋！','#9be7ff','一整排加一整列')}}
      [...m].forEach(i=>{if(g[i]===-1)m.delete(i)});
      await clearSet(m,1);while(pend.length){const i=pend.shift();if(V)V.blast(i,'w');const m2=new Set(box(i,1).filter(j=>g[j]!=null&&g[j]!==-1));if(m2.size)await clearSet(m2,1)}
      busy=false;await resolve(null);
    }
    async function trySwap(a,b){
      if(busy||over)return;sel=-1;
      if(g[a]===-1||g[b]===-1){draw();return}
      if(g[a]===CB||g[b]===CB||(sp[a]&&sp[b])){sw(a,b);if(V)V.swap(a,b);draw();await wait(V?170:120);return special(b,a)}
      sw(a,b);if(V)V.swap(a,b);
      if(!matches().size){draw();beep(160,0.08,'sine',0.05);await wait(160);sw(a,b);if(V)V.swap(a,b);draw();return}
      if(V){busy=true;await wait(130)}left--;await resolve([a,b]);
    }
    let down=null;
    const cellAt=e=>{const rc=grid.getBoundingClientRect(),x=Math.floor((e.clientX-rc.left)/rc.width*N),y=Math.floor((e.clientY-rc.top)/rc.height*N);return x>=0&&y>=0&&x<N&&y<N?y*N+x:-1};
    /* 拖動換位：按住寶石會放大發亮、跟著手指走，拖過半格就直接交換；點一下也會亮起來（再點相鄰的換位） */
    const lift=(i,on)=>{const c=cs[i];if(!c)return;c.classList.toggle('grab',on);const v=c.firstElementChild;if(v&&!on)v.style.transform='';if(V&&!on)V.drag(-1)};
    const swipeTo=(i,dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx>0?(i%N<N-1?i+1:-1):(i%N>0?i-1:-1)):(dy>0?(i+N<N*N?i+N:-1):(i-N>=0?i-N:-1));
    /* 不讓手機把滑動當成捲動頁面，不然滑到一半會被系統取消 */
    grid.style.touchAction='none';grid.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
    /* 寶石還在掉的時候就先按住也可以，停下來後繼續滑就會換 */
    grid.addEventListener('pointerdown',e=>{if(over)return;const i=cellAt(e);if(i<0)return;down={i,x:e.clientX,y:e.clientY,cw:grid.getBoundingClientRect().width/N};if(!busy)lift(i,true);beep(660,.03,'sine',.03);try{grid.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
    grid.addEventListener('pointermove',e=>{if(!down||down.done||busy)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,cw=down.cw,v=cs[down.i]&&cs[down.i].firstElementChild;
      const hx=Math.abs(dx)>Math.abs(dy),m=Math.min(cw*.5,Math.hypot(dx,dy));if(V)V.drag(down.i,hx?Math.sign(dx)*m:0,hx?0:Math.sign(dy)*m);if(v)v.style.transform=`translate(${hx?Math.sign(dx)*m:0}px,${hx?0:Math.sign(dy)*m}px) scale(1.18)`;
      if(Math.hypot(dx,dy)>cw*.45){const j=swipeTo(down.i,dx,dy);const i=down.i;down.done=1;lift(i,false);if(j>=0&&!busy&&!over){sel=-1;trySwap(i,j)}}});
    const endDrag=()=>{if(down){lift(down.i,false);down=null}};
    grid.addEventListener('pointercancel',endDrag);
    grid.addEventListener('pointerup',e=>{
      if(!down)return;const {i,x,y,done}=down;endDrag();if(done||busy||over)return;const dx=e.clientX-x,dy=e.clientY-y;
      if(Math.hypot(dx,dy)>18){const j=swipeTo(i,dx,dy);if(j>=0){sel=-1;trySwap(i,j)}return}
      if(sel<0){sel=i;draw();return}
      const a=sel,adj=(Math.abs(a-i)===1&&Math.floor(a/N)===Math.floor(i/N))||Math.abs(a-i)===N;
      if(adj)trySwap(a,i);else{sel=i===sel?-1:i;draw()}
    });
    draw();
    return{gift(){if(over)return'';left+=5;const ks=[...Array(N*N).keys()].filter(i=>g[i]>=0&&g[i]!==CB&&!sp[i]);if(ks.length){const i=pick(r,ks);g[i]=CB;}draw();return'多送 5 步，還有一顆彩虹寶石'},
      hint(){if(busy||over)return;const h=hasMove();if(!h)return;sel=-1;draw();h.forEach(i=>cs[i].classList.add('sel'))}};
  }};


/* ========== 遊戲：數字合併 ========== */
const merge={id:'merge',name:'數字合併',color:'#f8961e',desc:'往上下左右滑動，所有數字會一起移動，相同的兩個數字碰在一起就合成兩倍，每次合成都會加分。每滑一次會冒出一個 2（偶爾是 4）。做出目標數字就過關，會記下每關最高分。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><g font-family="system-ui" font-weight="700" font-size="15" text-anchor="middle"><rect x="13" y="13" width="23" height="23" rx="5" fill="#ffd166"/><text x="24.5" y="30" fill="#3a1f00">2</text><rect x="40" y="13" width="23" height="23" rx="5" fill="#ffd166"/><text x="51.5" y="30" fill="#3a1f00">2</text><rect x="13" y="40" width="50" height="23" rx="5" fill="#f8961e"/><text x="38" y="57" fill="#3a1f00">4</text></g>',
  start(n,el,ui){
    const F=FREE.run('merge'),sv0=F&&F.sv,r=F?(F.seed?rng(F.seed):Math.random):rng(n*2203+11),S=F?F.S:n<30?4:5,target=F?2**40:n<60?2**Math.min(5+Math.floor((n%30)/5)+(n>=30?2:0),11):n<180?2048:4096;
    let b=Array(S*S).fill(0),moves=0,hist=[],over=false;
    const rocks=F?F.rk:n<10?0:n<30?Math.min(1+Math.floor((n-10)/7),3):Math.min(1+Math.floor((n-30)/8),4+lvI(n,0,2));
    for(let k=0;k<rocks;k++){let i;do i=Math.floor(r()*S*S);while(b[i]);b[i]=-1}
    /* 對照原作 2048：合成加分、最高分紀錄 */let score=0,bestS=0;const MK='puzzlebox.mergebest';try{bestS=(JSON.parse(localStorage.getItem(MK))||{})[n]||0}catch(e){}
    let lucky=false,maxV=4;
    const spawn=()=>{const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(e.length){const i=pick(r,e);b[i]=r()<0.9?2:4;if(lucky&&Math.random()<0.05&&target>16){b[i]=8;JOY.pop('天降 8！','#f8961e')}}};
    spawn();spawn();lucky=!(F&&F.seed);if(F)bestS=F.best|0;
    // v18：第2章起 ×2 符文格（數字停在符文上直接翻倍），第4章起微型黑洞（每 8 步充能一次，點一個數字吸掉）
    const RUNE=F?F.rune:n>=10,HOLE=F?F.hole:n>=30,CR=F?rocks>0:n>=10;let rune=-1,hole=0,hstep=0;if(sv0){b=sv0.bd.slice();score=sv0.sc;moves=sv0.mv;hole=sv0.ho|0;hstep=sv0.hs|0;maxV=Math.max(...b);F.sv=null/* 按重來就開新盤 */}
    /* 自由盤：每走一步就存，隨時離開都能接著合 */const keep=()=>{const s=FREE.of('merge');s.sv=s.sv||{};s.sv[F.k]=over?{__v:Date.now()}:{__v:Date.now(),bd:b.slice(),sc:score,mv:moves,ho:hole,hs:hstep};s.mx=Math.max(s.mx|0,...b);FREE.sv()};
    const newRune=()=>{if(!RUNE)return;const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);rune=e.length?pick(r,e):-1};newRune();
    const lines=d=>{const L=[];for(let a=0;a<S;a++){const l=[];for(let k=0;k<S;k++){const x=d===0?S-1-k:d===2?k:a,y=d===1?S-1-k:d===3?k:a;l.push(y*S+x)}L.push(l)}return L};
    /* v21 企劃①：暗物質石塊（第 2 章起）：在石塊旁邊合併兩次就會震碎 */
    let lastM=[];const crack={};
    function slide(d,src){lastM=[];
      const nb=src.map(v=>v===-1?-1:0);let gain=0;
      for(const ids of lines(d)){let w=0,prev=-1;const mg={};
        for(let k=0;k<ids.length;k++){const v=src[ids[k]];
          if(v===-1){w=k+1;prev=-1;continue}if(!v)continue;
          if(prev>=0&&nb[ids[prev]]===v&&!mg[prev]){nb[ids[prev]]=v*2;mg[prev]=1;gain++;lastM.push(ids[prev])}
          else{nb[ids[w]]=v;prev=w;w++}}}
      return nb.some((v,i)=>v!==src[i])?nb:null;
    }
    el.innerHTML=`<div class="g48" style="grid-template-columns:repeat(${S},minmax(0,1fr));grid-template-rows:repeat(${S},minmax(0,1fr))">${'<i></i>'.repeat(S*S)}</div>`;
    const grid=el.firstChild,cs=[...grid.children];const X3=TOYG.merge(el,()=>({b,rune,crack,S,target}),grid,cs);
    const tint=v=>{const k=Math.log2(v);return['','#ffe9b8','#ffd166','#f8961e','#ff6f61','#ff4d6d','#ff9fd2','#b388ff','#4cc9f0','#2ec4b6','#8ac926','#ffffff'][Math.min(k,11)]};
    function draw(newI){
      cs.forEach((c,i)=>{const v=b[i];c.className=(v===-1?'rock':v?'t'+(i===newI?' pop2':''):'')+(i===rune?' rune':'');c.style.background=v>0?tint(v):'';c.textContent=v>0?v:'';c.style.fontSize=v>=1000?'0.7em':v>=100?'0.85em':''});
      ui.moves(moves);ui.tip((F?`${score} 分${bestS?score>bestS?'・正在破紀錄！':`・紀錄 ${bestS}`:''}・下一個 ${Math.max(...b)*2}`:`做出 ${target}・分數 ${score}`+(bestS?`（最高 ${bestS}）`:''))+(HOLE?(hole?`・黑洞 ×${hole}：點數字吸掉`:`・黑洞充能 ${hstep}/8`):''));
    }
    function go(d){
      if(over)return;const nb=slide(d,b);if(!nb){beep(160,0.05,'sine',0.04);return}
      const cnt=v=>v.filter(x=>x>0).length,mg=cnt(b)-cnt(nb);
      const mpos=lastM.slice();X3&&X3.slide(lines(d),b,nb);hist.push(b);hist[hist.length-1].sc=score;b=nb;moves++;mpos.forEach(i=>score+=b[i]);
      if(CR)mpos.forEach(i=>{const x=i%S,y=Math.floor(i/S);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=S||Y>=S)return;const j=Y*S+X;if(b[j]!==-1)return;crack[j]=(crack[j]||0)+1;
        if(crack[j]>=2){b[j]=0;delete crack[j];JOY.sparkEl(cs[j],'#c9a7ff',2);JOY.pop('暗物質震碎了！','#c9a7ff','多出一格空間')}else JOY.sparkEl(cs[j],'#c9a7ff',0)})});
      if(RUNE&&rune>=0&&b[rune]>0){b[rune]*=2;JOY.sparkEl(cs[rune],'#ffd166',1);beep(990,0.1,'sine',0.05);if(moves<40)JOY.pop('符文翻倍！','#ffd166',`變成 ${b[rune]}`);rune=-2}
      if(HOLE&&++hstep>=8){hstep=0;hole++;JOY.pop('黑洞充能完成','#a855f7','點一個數字把它吸掉')}
      const mx=Math.max(...b);if(mx>maxV&&mx>=32&&mx<target){JOY.pop(`做出 ${mx}！`,'#f8961e')}else if(mg>=3)JOY.pop(`一次合併 ${mg} 組`,'#ffd166');maxV=Math.max(maxV,mx);
      const before=b.slice();spawn();const ni=b.findIndex((v,i)=>v!==before[i]);if(RUNE&&(rune<0||b[rune]))newRune();
      beep(440+Math.random()*60,0.06);draw(ni);if(F&&mg&&F.first<mx){F.first=mx;if(mx>=64)JOY.pop(`第一次做出 ${mx}！`,'#ffd166','收進數字收藏')}
      if(b.some(v=>v>=target)){over=true;const s=moves<=target*0.9?3:2,nb2=score>bestS;if(nb2){try{const o=JSON.parse(localStorage.getItem(MK))||{};o[n]=score;localStorage.setItem(MK,JSON.stringify(o))}catch(e){}}ui.win(s,`${moves} 步做出 ${target}・分數 ${score}${nb2?'（新紀錄！）':''}`)}
      else if([0,1,2,3].every(k=>!slide(k,b))){over=true;const top=Math.max(...b);if(F){keep();F.sc=[score,top];const t=`${score} 分・最大 ${top}`;top>=256?ui.win(top>=2048?3:top>=1024?2:1,t):ui.lose('沒地方可以動了',t)}else ui.lose('沒地方可以動了',`最大做到 ${top}`)}
      if(F&&!over)keep();
    }
    let st=null;
    el.addEventListener('pointerdown',e=>{st=[e.clientX,e.clientY];e.preventDefault()});
    el.addEventListener('pointerup',e=>{if(!st)return;const dx=e.clientX-st[0],dy=e.clientY-st[1];st=null;
      if(Math.hypot(dx,dy)<10&&HOLE&&hole&&!over){const c=e.target.closest('.g48 i'),i=cs.indexOf(c);if(i>=0&&b[i]>0&&b.filter(v=>v>0).length>1){hist.push(b);b=b.slice();b[i]=0;hole--;moves++;JOY.sparkEl(c,'#a855f7',1);beep(200,0.2,'sine',0.06);draw()}return}
      if(Math.hypot(dx,dy)<24)return;go(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3))});
    const key=e=>{const d={ArrowRight:0,ArrowDown:1,ArrowLeft:2,ArrowUp:3}[e.key];if(d!==undefined){e.preventDefault();go(d)}};
    document.addEventListener('keydown',key);
    el.style.touchAction='none';
    draw();
    return{undo(){if(over||!hist.length)return;b=hist.pop();if(b.sc!=null)score=b.sc;moves++;beep(380);draw()},
      gift(){if(over)return'';const lo=Math.min(...b.filter(v=>v>0));if(b.filter(v=>v>0).length<3)return'';b=b.map(v=>v===lo?0:v);if(!b.some(v=>v>0))spawn();draw();return`大掃除：清掉所有 ${lo}`},
      destroy(){over=true;/* 舞台上的滑動監聽還在，離開後不能再動 */X3&&X3.destroy();document.removeEventListener('keydown',key);el.style.touchAction=''}};
  }};

/* ========== 遊戲：停車場脫困 ========== */
function pSolve(cars,limit){
  const N=6,key=p=>p.join(',');
  const start=cars.map(c=>c.h?c.x:c.y),prev=new Map([[key(start),null]]);let q=[start];
  while(q.length){
    const nq=[];
    for(const p of q){
      if(p[0]===N-cars[0].len){const path=[];let k=key(p);while(prev.get(k)){const [pk,mv]=prev.get(k);path.unshift(mv);k=pk}return path}
      const occ=Array(N*N).fill(-1);
      cars.forEach((c,i)=>{for(let t=0;t<c.len;t++){const x=c.h?p[i]+t:c.x,y=c.h?c.y:p[i]+t;occ[y*N+x]=i}});
      cars.forEach((c,i)=>{
        for(const dir of[-1,1]){
          for(let s=1;;s++){
            const v=p[i]+dir*s,edge=dir<0?v:v+c.len-1;if(edge<0||edge>=N)break;
            const x=c.h?edge:c.x,y=c.h?c.y:edge;if(occ[y*N+x]!==-1)break;
            const np=p.slice();np[i]=v;const k=key(np);
            if(!prev.has(k)){prev.set(k,[key(p),[i,v]]);nq.push(np);if(prev.size>limit)return null}
          }}
      });
    }
    q=nq;
  }
  return null;
}
/* v39：60 關以後把隨機盤面推到「離終點最遠」的狀態，停車場才會真的越來越難 */
function pFar(cars,limit,want){
  const N=6,key=p=>p.join(','),start=cars.map(c=>c.h?c.x:c.y),seen=new Map([[key(start),start]]),adj=new Map();let q=[start];
  while(q.length&&seen.size<limit){const nq=[];
    for(const p of q){const occ=Array(N*N).fill(-1),nb=[];
      cars.forEach((c,i)=>{for(let t=0;t<c.len;t++){const x=c.h?p[i]+t:c.x,y=c.h?c.y:p[i]+t;occ[y*N+x]=i}});
      cars.forEach((c,i)=>{for(const dir of[-1,1])for(let s=1;;s++){const v=p[i]+dir*s,edge=dir<0?v:v+c.len-1;if(edge<0||edge>=N)break;const x=c.h?edge:c.x,y=c.h?c.y:edge;if(occ[y*N+x]!==-1)break;
        const np=p.slice();np[i]=v;const k=key(np);nb.push(k);if(!seen.has(k)){seen.set(k,np);nq.push(np)}}});
      adj.set(key(p),nb)}
    q=nq}
  if(q.length)return null;
  const dist=new Map();let f=[];for(const [k,p] of seen)if(p[0]===N-cars[0].len){dist.set(k,0);f.push(k)}
  if(!f.length)return null;const lay=[f];
  while(f.length){const nf=[];for(const k of f)for(const j of adj.get(k)||[])if(!dist.has(j)){dist.set(j,dist.get(k)+1);nf.push(j)}if(nf.length)lay.push(nf);f=nf}
  const L=lay[Math.min(lay.length-1,want||1e9)],p=seen.get(L[(L.length*0.37)|0]);return cars.map((c,i)=>c.h?{...c,x:p[i]}:{...c,y:p[i]});
}
function pGen(n0){const n=hardN(n0);
  const need=n<60?Math.min(2+Math.floor(n/3),18):lvI(n,15,27),count=Math.min(5+Math.floor(n/5),n<60?13:14);let best=null;
  for(let a=0;a<(n<60?70:100)||(!best&&a<300);a++){
    const r=rng(n0*3301+a*13+7),N=6,occ=Array(N*N).fill(false),cars=[];
    const put=c=>{for(let t=0;t<c.len;t++){const i=c.h?c.y*N+c.x+t:(c.y+t)*N+c.x;if(occ[i])return false}for(let t=0;t<c.len;t++)occ[c.h?c.y*N+c.x+t:(c.y+t)*N+c.x]=true;cars.push(c);return true};
    put({x:Math.floor(r()*2),y:2,len:2,h:true});
    for(let tr=0;cars.length<count&&tr<200;tr++){
      const h=r()<0.5,len=r()<0.75?2:3,x=Math.floor(r()*(h?N-len+1:N)),y=Math.floor(r()*(h?N:N-len+1));
      if(h&&y===2)continue;put({x,y,len,h});
    }
    if(n>=60&&a<200){const fc=pFar(cars,30000,need);if(!fc)continue;cars.length=0;fc.forEach(c=>cars.push(c))}
    const sol=pSolve(cars,n<60?12000:40000);
    if(!sol||sol.length<2)continue;
    if(!best||sol.length>best.par)best={cars,par:sol.length};
    if(sol.length>=need*(n<60?0.75:0.85))break;
  }
  return best;
}
const parking={id:'park',name:'停車場脫困',color:'#ff6f61',desc:'車子只能沿著自己的方向前後滑動。把路讓開，讓紅色的車從右邊出口開出去。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="13" y="31" width="26" height="13" rx="4" fill="#ff6f61"/><rect x="44" y="14" width="13" height="34" rx="4" fill="#4cc9f0"/><rect x="13" y="50" width="38" height="13" rx="4" fill="#ffd166"/><path d="M66 31V44" stroke="#ffcf8a" stroke-width="4"/>',
  start(n0,el,ui){const n=hardN(n0);
    const P=pGen(n0);let cars=P.cars.map(c=>({...c})),moves=0,hist=[],hints=0,won=false,drag=null;
    // v18：第2章起金補給艇（開到右邊會從星門飛走，騰出空間＋驚喜），第4章起幽靈飛艇（可以穿過別的車）
    let gold=-1,ghost=-1;{const rp=rng(n0*97+1);if(n0>=10){const c=cars.map((c,i)=>i&&c.h&&c.y!==2&&c.x<6-c.len?i:-1).filter(i=>i>0);if(c.length)gold=pick(rp,c)}
      if(n0>=30){const c=cars.map((c,i)=>i&&i!==gold?i:-1).filter(i=>i>0);if(c.length)ghost=pick(rp,c)}}
    const N=6,cols=['#ff6f61','#4cc9f0','#ffd166','#8ac926','#b388ff','#ff9fd2','#2ec4b6','#f8961e','#f1f1f1','#5d7fbf'];
    el.innerHTML=`<svg class="board" viewBox="-6 -6 640 612" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="600" height="600" rx="18" fill="#0a1322"/>${[...Array(36)].map((_,i)=>`<rect class="tile" x="${i%6*100+5}" y="${Math.floor(i/6)*100+5}" width="90" height="90" rx="12"/>`).join('')}<path d="M604 210H628V290H604" fill="none" stroke="#ffcf8a" stroke-width="8" stroke-linecap="round"/><g class="cars">${cars.map((c,i)=>`<g data-i="${i}"${i===gold?' class="gold"':i===ghost?' class="ghost"':''}><rect rx="18" fill="${i===gold?'#f5c542':i===ghost?'#c9d6ff':i?cols[1+(i%9)]:cols[0]}"/></g>`).join('')}</g>${gold>0?`<path d="M604 ${cars[gold].y*100+20}H628V${cars[gold].y*100+80}H604" fill="none" stroke="#f5c542" stroke-width="8" stroke-linecap="round" class="ggate"/>`:''}</svg>`;
    const svg=el.firstChild,gs=[...svg.querySelectorAll('.cars g')];const X3=TOYG.park(el,svg,()=>({cars,gs,gold,ghost,drag,won}));
    function place(i,pos){const c=cars[i],x=c.h?pos:c.x,y=c.h?c.y:pos,r=gs[i].firstChild;
      r.setAttribute('x',x*100+8);r.setAttribute('y',y*100+8);r.setAttribute('width',(c.h?c.len:1)*100-16);r.setAttribute('height',(c.h?1:c.len)*100-16)}
    const draw=()=>{cars.forEach((c,i)=>place(i,c.h?c.x:c.y));ui.moves(moves)};
    const occ=skip=>{const o=Array(N*N).fill(false);cars.forEach((c,i)=>{if(i===skip)return;for(let t=0;t<c.len;t++)o[c.h?c.y*N+c.x+t:(c.y+t)*N+c.x]=true});return o};
    const pt=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    svg.addEventListener('pointerdown',e=>{
      if(won)return;const g=e.target.closest('[data-i]');if(!g)return;const i=+g.dataset.i,c=cars[i],o=occ(i),p=pt(e);
      let lo=c.h?c.x:c.y,hi=lo;
      if(i===ghost){lo=0;hi=N-c.len}else{
      while(lo-1>=0&&!o[c.h?c.y*N+lo-1:(lo-1)*N+c.x])lo--;
      while(hi+c.len<N&&!o[c.h?c.y*N+hi+c.len:(hi+c.len)*N+c.x])hi++}
      drag={i,lo,hi,p0:c.h?p.x:p.y,v0:c.h?c.x:c.y,v:c.h?c.x:c.y};
      try{svg.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();
    });
    svg.addEventListener('pointermove',e=>{if(!drag)return;const c=cars[drag.i],p=pt(e);
      drag.v=Math.max(drag.lo,Math.min(drag.hi,drag.v0+((c.h?p.x:p.y)-drag.p0)/100));place(drag.i,drag.v)});
    let honk=0;
    const up=()=>{if(!drag)return;const {i,v,v0}=drag,c=cars[i];let nv=Math.round(v);drag=null;
      if(i===ghost&&nv!==v0){const o=occ(i),free=p=>[...Array(c.len)].every((_,t)=>!o[c.h?c.y*N+p+t:(p+t)*N+c.x]);if(!free(nv)){const alt=[nv-1,nv+1].filter(p=>p>=0&&p<=N-c.len&&free(p));nv=alt.length?alt[0]:v0}
        if(nv!==v0&&Math.abs(nv-v0)>1)JOY.sparkEl(gs[i],'#c9d6ff',1)}
      if(nv===v0&&i===0&&++honk===5){[392,392,523].forEach((f,k)=>beep(f,0.16,'square',0.05,k*0.2));JOY.bonus('喇叭彩蛋');JOY.pop('叭叭叭！','#ff6f61','紅車按喇叭催大家讓路')}
      if(nv!==v0){hist.push(cars.map(c=>({...c})));if(c.h)c.x=nv;else c.y=nv;moves++;beep(480,0.06)}
      draw();check()};
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    function check(){
      if(gold>0&&cars[gold]&&cars[gold].x===N-cars[gold].len){const i=gold,g=gs[i];gold=-1;place(i,7.5);g.firstChild.style.transition='x .35s';JOY.sparkEl(g,'#f5c542',2);
        setTimeout(()=>{if(won)return;cars.splice(i,1);gs.splice(i,1);g.remove();if(ghost>i)ghost--;gs.forEach((e,k)=>e.dataset.i=k);hist=[];const gg=svg.querySelector('.ggate');if(gg)gg.remove();draw()},380);
        JOY.bonus('金補給艇');JOY.pop('金補給艇起飛！','#f5c542','從星門飛走，多出一條路')}
      if(cars[0].x===N-cars[0].len){won=true;JOY.sparkEl(gs[0],'#ff6f61',3);place(0,7.5);gs[0].firstChild.style.transition='x .35s';
      let s=moves<=P.par*2+4&&hints<3?3:2;
      [660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09));ui.win(s,`用了 ${moves} 步`)}}
    ui.tip(n===0?'拖動車子讓出路，把紅車開到右邊出口。':'');
    draw();
    return{undo(){if(won||!hist.length)return;cars=hist.pop();moves++;beep(380);draw()},
      hint(){if(won)return;const s=pSolve(cars,40000);if(!s||!s.length)return;const [i,v]=s[0];hist.push(cars.map(c=>({...c})));
        if(cars[i].h)cars[i].x=v;else cars[i].y=v;moves++;hints++;beep(660,0.12);draw();check()},
      gift(){if(won||cars.length<2)return'';const R=cars[0];
        const blk=cars.map((c,i)=>i&&(c.h?c.y===R.y&&c.x>R.x:c.y<=R.y&&c.y+c.len>R.y&&c.x>R.x)?i:-1).filter(i=>i>0);
        const i=blk.length?blk[0]:1+Math.floor(Math.random()*(cars.length-1));
        if(i===gold)gold=-1;else if(gold>i)gold--;if(i===ghost)ghost=-1;else if(ghost>i)ghost--;
        cars.splice(i,1);gs[i].style.transition='opacity .4s';gs[i].style.opacity=0;const g=gs.splice(i,1)[0];setTimeout(()=>g.remove(),450);gs.forEach((e,k)=>e.dataset.i=k);hist=[];draw();
        return'拖吊車拖走一台擋路的車'},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 遊戲：一筆畫 ========== */
function sGen(n0,portal){const n=hardN(n0);
  const [W,H]=n<10?[4,5]:n<25?[5,6]:n<42?[6,7]:n<110?[7,8]:n<200?[8,9]:[9,10],maxHoles=Math.min(1+Math.floor(n/6),Math.floor(W*H*0.2));
  for(let a=0;a<3000;a++){
    const r=rng(n0*541+a*97+2),vis=new Set(),path=[];
    let c=Math.floor(r()*W*H);vis.add(c);path.push(c);
    const nb=i=>{const x=i%W,y=Math.floor(i/W),o=[];if(x>0)o.push(i-1);if(x<W-1)o.push(i+1);if(y>0)o.push(i-W);if(y<H-1)o.push(i+W);return o};
    // 蟲洞：走進一端會立刻跳到另一端
    let PA=-1,PB=-1;if(portal&&a<2500){do{PA=Math.floor(r()*W*H);PB=Math.floor(r()*W*H)}while(PA===PB||PA===c||PB===c||Math.abs(PA%W-PB%W)+Math.abs(Math.floor(PA/W)-Math.floor(PB/W))<3)}
    for(;;){
      const opts=nb(c).filter(j=>!vis.has(j));if(!opts.length)break;
      const deg=j=>nb(j).filter(k=>!vis.has(k)).length;
      let m=Math.min(...opts.map(deg));const best=opts.filter(j=>deg(j)===m||r()<0.12);
      c=pick(r,best);vis.add(c);path.push(c);
      if(c===PA||c===PB){const o=c===PA?PB:PA;if(vis.has(o))break;c=o;vis.add(c);path.push(c)}
    }
    if(PA>=0&&(!vis.has(PA)||!vis.has(PB)||path[path.length-1]===PA||path[path.length-1]===PB))continue;
    const holes=W*H-path.length;
    if(holes>maxHoles||holes<Math.min(maxHoles,n<3?0:1))continue;
    return{W,H,path,hole:new Set([...Array(W*H).keys()].filter(i=>!vis.has(i))),PA,PB};
  }
}
const stroke={id:'stroke',name:'一筆畫',color:'#2ec4b6',desc:'從亮起的起點出發，用手指一筆走過所有格子，每格只能走一次。往回拖可以收回。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M20 20H56V38H20V56H56" fill="none" stroke="#2ec4b6" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="20" cy="20" r="6" fill="#fff"/>',
  start(n0,el,ui){const n=hardN(n0);
    // v18：第2章起單向風向標（箭頭格只能順著方向通過），第4章起蟲洞跳躍格（踩進藍色傳送陣會跳到另一個）
    const S=sGen(n0,n0>=30),{W,H,hole}=S,total=W*H-hole.size;let p=[S.path[0]],strokes=0,hints=0,won=false,drawing=false;
    const PP=S.PA>=0?{[S.PA]:S.PB,[S.PB]:S.PA}:{},ARW={};
    if(n0>=10){const ra=rng(n0*71+9),c=[];for(let k=1;k<S.path.length-1;k++){const a=S.path[k-1],b=S.path[k],d=S.path[k+1];if(PP[a]!==undefined||PP[b]!==undefined||PP[d]!==undefined)continue;if(b-a===d-b)c.push([b,b-a])}
      shuffle(ra,c).slice(0,Math.min(4+lvI(n,0,6),2+Math.floor((n-10)/20))).forEach(([i,dd])=>ARW[i]=dd)}
    const dirOk=(a,b)=>(ARW[a]===undefined||b-a===ARW[a])&&(ARW[b]===undefined||b-a===ARW[b]);
    const arwRot=d=>d===1?0:d===-1?180:d>0?90:-90;
    const STAR=shuffle(rng(n0*17+3),S.path.slice(2)).slice(0,3),gotS=new Set();
    el.innerHTML=`<svg class="board" viewBox="-6 -6 ${W*100+12} ${H*100+12}" preserveAspectRatio="xMidYMid meet">${[...Array(W*H)].map((_,i)=>hole.has(i)?'':`<rect class="tile sc" data-i="${i}" x="${i%W*100+5}" y="${Math.floor(i/W)*100+5}" width="90" height="90" rx="16"/>`).join('')} <path class="sl" fill="none" stroke="#2ec4b6" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>${STAR.map(i=>`<path class="sst" data-s="${i}" d="M0 -26L7.6 -10.5L24.7 -8L12.4 4L15.3 21L0 13L-15.3 21L-12.4 4L-24.7 -8L-7.6 -10.5Z" transform="translate(${i%W*100+50} ${Math.floor(i/W)*100+50})" fill="#ffd166" stroke="#0a1322" stroke-width="3" style="transition:transform .3s,opacity .3s"/>`).join('')}${Object.keys(ARW).map(i=>`<path class="arw" d="M-22 -10H4V-24L28 0L4 24V10H-22Z" transform="translate(${i%W*100+50} ${Math.floor(i/W)*100+50}) rotate(${arwRot(ARW[i])})"/>`).join('')}${Object.keys(PP).map(i=>`<g class="ptl" transform="translate(${i%W*100+50} ${Math.floor(i/W)*100+50})"><circle r="34"/><circle r="22"/><circle r="10"/></g>`).join('')}<circle class="s0" r="20" fill="#fff"/><circle class="s1" r="14" fill="#0a1322"/></svg>`;
    const svg=el.firstChild,q=s=>svg.querySelector(s),ctr=i=>[i%W*100+50,Math.floor(i/W)*100+50];const X3=TOYG.stroke(el,svg,()=>({W,H,hole,p,STAR,ARW,PP}));
    function draw(){
      const set=new Set(p);if(!svg._sc)svg._sc=[...svg.querySelectorAll('.sc')];svg._sc.forEach(t=>{const on=set.has(+t.dataset.i);if(t._on!==on){t._on=on;t.style.fill=on?'#1f5c57':''}});
      {let d='';p.forEach((i,k)=>{const [x,y]=ctr(i);d+=(k&&!(PP[i]===p[k-1])?'L':'M')+x+' '+y});q('.sl').setAttribute('d',d)}
      const [a,b]=ctr(p[0]),[c,d]=ctr(p[p.length-1]);q('.s0').setAttribute('cx',a);q('.s0').setAttribute('cy',b);q('.s1').setAttribute('cx',c);q('.s1').setAttribute('cy',d);
      q('.s1').style.display=p.length>1?'':'none';
      svg.querySelectorAll('.sst').forEach(e=>{const i=+e.dataset.s,on=set.has(i);if(on&&!gotS.has(i)){gotS.add(i);JOY.sparkEl(e,'#ffd166',gotS.size);if(gotS.size===STAR.length&&!won)JOY.pop('星星全收集！','#2ec4b6')}
        if(!on)gotS.delete(i);if(e._on!==on){e._on=on;e.style.opacity=on?0:1;e.style.transform=`translate(${i%W*100+50}px,${Math.floor(i/W)*100+50}px) scale(${on?1.8:1})`}});
      ui.moves(strokes);ui.tip(`${p.length} / ${total} 格`);
    }
    const cellAt=e=>{const v=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());const x=Math.floor(v.x/100),y=Math.floor(v.y/100);
      if(x<0||y<0||x>=W||y>=H)return-1;const fx=v.x-x*100,fy=v.y-y*100;if(fx<12||fx>88||fy<12||fy>88)return-2;return y*W+x};
    const adj=(a,b)=>(Math.abs(a-b)===1&&Math.floor(a/W)===Math.floor(b/W))||Math.abs(a-b)===W;
    svg.addEventListener('pointerdown',e=>{if(won)return;const c=cellAt(e);if(c<0)return;const k=p.indexOf(c);
      if(k>=0){p=p.slice(0,k+1);trim();drawing=true;strokes++}else if(adj(c,p[p.length-1])&&!hole.has(c)&&dirOk(p[p.length-1],c)){step(c);drawing=true;strokes++}
      try{svg.setPointerCapture(e.pointerId)}catch(_){}draw();e.preventDefault()});
    svg.addEventListener('pointermove',e=>{if(!drawing)return;const c=cellAt(e);if(c<0)return;const end=p[p.length-1];if(c===end)return;
      if(p.length>1&&c===p[p.length-2]){p.pop();trim();draw();return}
      if(PP[end]!==undefined&&c===PP[end])return;
      if(adj(c,end)&&!hole.has(c)&&!p.includes(c)){if(!dirOk(end,c)){beep(160,0.05,'sine',0.04);return}step(c);draw();if(p.length===total)finish()}});
    function fixP(){const l=p[p.length-1];if(PP[l]!==undefined&&!p.includes(PP[l]))p.push(PP[l])}
    function trim(){const l=p[p.length-1];if(p.length>1&&PP[l]!==undefined&&!p.includes(PP[l]))p.pop()}
    function step(c){p.push(c);beep(500+p.length*8,0.04);const o=PP[c];if(o!==undefined&&!p.includes(o)){p.push(o);beep(1040,0.1,'sine',0.05);JOY.sparkAt(svg,o%W*100+50,Math.floor(o/W)*100+50,'#38bdf8',1)}}
    const up=()=>{drawing=false};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    function finish(){won=true;drawing=false;const s=hints<3?3:2;[660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09));ui.win(s,hints?`用了 ${hints} 次提示`:'一筆完成！')}
    draw();
    return{undo(){if(won||p.length<2)return;p.pop();trim();beep(380);draw()},
      hint(){if(won)return;let k=0;while(k<p.length&&p[k]===S.path[k])k++;p=S.path.slice(0,Math.max(k,1)+1);fixP();hints++;beep(660,0.12);draw();if(p.length===total)finish()},
      gift(){if(won)return'';let k=0;while(k<p.length&&p[k]===S.path[k])k++;p=S.path.slice(0,Math.min(total,Math.max(k,1)+4));fixP();draw();if(p.length===total)finish();return'自動幫你畫 4 格'},destroy(){X3&&X3.destroy()}};
  }};

