/*NEW14_START 星象館＋煉金室新增 14 款（v69） */
const NXC=['#ff8fa3','#ffd166','#7ae582','#4cc9f0','#b388ff','#ff9f43','#5eead4','#f472b6','#a3e635','#93c5fd','#fca5a5','#fde68a'];
const nxHeart=(h,m=3)=>'❤'.repeat(Math.max(0,h))+'♡'.repeat(Math.max(0,m-h));
document.head.insertAdjacentHTML('beforeend',`<style id="nx14">
.nxpad{display:flex;gap:8px;justify-content:center;width:min(100%,520px)}
.nxpad button{flex:1;min-height:44px;border-radius:14px;font-weight:900;font-size:16px;color:#eaf4ff;background:linear-gradient(180deg,#2a4a7a,#1a2f50);box-shadow:0 0 0 1px #ffffff22 inset,0 3px 0 #0a1322}
.nxpad button.on{color:#3a2208;background:linear-gradient(180deg,#ffe78a,#ffb84a);box-shadow:0 0 0 2px #fff8 inset,0 3px 0 #a35c08}
.nxhl{animation:nxhl .5s ease-in-out 4 alternate}
@keyframes nxhl{to{opacity:.35}}
.nxcell{cursor:pointer}
.nxdone{opacity:.32}
.nxbad{fill:#ff5a6e!important}
.nxpc{cursor:grab}
.nxpc.sel polygon{stroke:#fff!important;stroke-width:2.5px!important}
</style>`);

/* ========== 星冠佈陣（Queens 類邏輯玩法原創版）========== */
function crCount(N,reg,lim){let c=0;const col=new Array(N).fill(0),rg=new Array(N).fill(0);
  const go=(y,pc)=>{if(y===N){c++;return c>=lim}
    for(let x=0;x<N;x++){const g=reg[y*N+x];if(col[x]||rg[g]||(y&&Math.abs(x-pc)<=1))continue;col[x]=rg[g]=1;const s=go(y+1,x);col[x]=rg[g]=0;if(s)return true}return false};
  go(0,-9);return c}
function crGen(n0){const n=hardN(n0);const N=n<8?5:n<25?6:n<60?7:n<130?8:n<210?9:10;let best=null;
  for(let a=0;a<500;a++){const r=rng(n0*7717+a*131+3);let q=null;
    for(let t=0;t<500&&!q;t++){const p=shuffle(r,[...Array(N).keys()]);if(p.every((v,i)=>!i||Math.abs(v-p[i-1])>1))q=p}
    if(!q)continue;
    const reg=new Array(N*N).fill(-1);q.forEach((c,y)=>reg[y*N+c]=y);let left=N*N-N;const w=q.map(()=>r()*r()+.04),ws=w.reduce((s,v)=>s+v,0);
    for(let g=0;left&&g<100000;g++){let u=r()*ws,k=0;while(u>w[k]&&k<N-1){u-=w[k];k++}
      const cand=[];for(let i=0;i<N*N;i++)if(reg[i]===k){const x=i%N,y=(i/N)|0;[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].forEach(([a2,b])=>{if(a2>=0&&b>=0&&a2<N&&b<N&&reg[b*N+a2]<0)cand.push(b*N+a2)})}
      if(!cand.length)continue;reg[pick(r,cand)]=k;left--}
    if(left)continue;
    if(crCount(N,reg,2)===1)return{N,reg,q};if(!best)best={N,reg,q}}
  return best}
const CRC=['#f7b2bd','#ffd59a','#fff0a0','#bfeaa8','#a9def0','#c6c2ff','#f2bde8','#d9d2c2','#9fe0cb','#ffc4a0'];
const crownSvg=(s=1,c='#ffd166')=>`<g transform="scale(${s})"><path d="M-17 7L-19 -11L-8 -2L0 -16L8 -2L19 -11L17 7Z" fill="${c}" stroke="#6a3c08" stroke-width="3" stroke-linejoin="round"/><rect x="-17" y="7" width="34" height="7" rx="2.5" fill="#e3a638" stroke="#6a3c08" stroke-width="2.5"/><circle cy="-4" r="3.4" fill="#ff5a8a"/><circle cx="-19" cy="-12" r="2.6" fill="#fff6c8"/><circle cx="19" cy="-12" r="2.6" fill="#fff6c8"/><circle cy="-17" r="2.8" fill="#fff6c8"/></g>`;
const crown={id:'crown',wing:'observatory',name:'星冠佈陣',color:'#ffd166',
  desc:'盤面分成好幾個彩色星區。每一橫列、每一直行、每一個色區都要剛好放一頂星冠，而且星冠彼此不能相鄰（斜角相鄰也不行）。點一下格子畫「×」標記不可能的位置，再點一下放星冠，第三下清掉；按住拖過去可以一次畫很多個「×」。衝突的星冠會變紅。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#a9def0"/><rect x="8" y="8" width="30" height="30" rx="8" fill="#f7b2bd"/><rect x="38" y="38" width="30" height="30" rx="8" fill="#bfeaa8"/><g transform="translate(23 25)">'+crownSvg(.62)+'</g><g transform="translate(53 55)">'+crownSvg(.62)+'</g><path d="M46 16l8 8M54 16l-8 8M16 46l8 8M24 46l-8 8" stroke="#3a4a6a" stroke-width="3" stroke-linecap="round"/>',
  start(n0,el,ui){const n=hardN(n0);
    const {N,reg,q}=crGen(n0),Z=64;let st=new Array(N*N).fill(0),hist=[],hints=0,won=false,bad=0;const doneReg=new Set();
    let t='';for(let i=0;i<N*N;i++){const x=i%N,y=(i/N)|0;t+=`<rect class="nxcell" id="c${i}" x="${x*Z}" y="${y*Z}" width="${Z}" height="${Z}" fill="${CRC[reg[i]%10]}" stroke="#00000022" stroke-width="1"/>`}
    for(let i=0;i<N*N;i++){const x=i%N,y=(i/N)|0;
      if(x<N-1&&reg[i]!==reg[i+1])t+=`<path d="M${(x+1)*Z} ${y*Z}V${(y+1)*Z}" stroke="#2a1c3a" stroke-width="5" stroke-linecap="round"/>`;
      if(y<N-1&&reg[i]!==reg[i+N])t+=`<path d="M${x*Z} ${(y+1)*Z}H${(x+1)*Z}" stroke="#2a1c3a" stroke-width="5" stroke-linecap="round"/>`}
    t+=`<rect x="0" y="0" width="${N*Z}" height="${N*Z}" rx="6" fill="none" stroke="#2a1c3a" stroke-width="7"/>`;
    for(let i=0;i<N*N;i++)t+=`<g id="m${i}" transform="translate(${i%N*Z+Z/2} ${((i/N)|0)*Z+Z/2})" style="pointer-events:none"></g>`;
    el.innerHTML=`<svg class="board" viewBox="-8 -8 ${N*Z+16} ${N*Z+16}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q$=s=>svg.querySelector(s);
    const confl=()=>{const cs=[];st.forEach((v,i)=>{if(v===2)cs.push(i)});const B=new Set();
      for(let a=0;a<cs.length;a++)for(let b=a+1;b<cs.length;b++){const i=cs[a],j=cs[b],xi=i%N,yi=(i/N)|0,xj=j%N,yj=(j/N)|0;
        if(xi===xj||yi===yj||reg[i]===reg[j]||(Math.abs(xi-xj)<=1&&Math.abs(yi-yj)<=1)){B.add(i);B.add(j)}}return{cs,B}};
    function draw(){const {cs,B}=confl();
      for(let i=0;i<N*N;i++){const m=q$('#m'+i);const v=st[i];
        m.innerHTML=v===1?'<path d="M-9 -9L9 9M9 -9L-9 9" stroke="#3a4a6a" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>':v===2?crownSvg(.95,B.has(i)?'#ff5a6e':'#ffd166'):''}
      ui.moves(hist.length);ui.tip(n===0?'每列、每行、每個色區各放一頂星冠，星冠不能相鄰。點兩下放星冠。':`星冠 ${cs.length} / ${N}`);return{cs,B}}
    function check(){const {cs,B}=draw();
      cs.forEach(i=>{const g=reg[i];if(!B.has(i)&&!doneReg.has(g)){doneReg.add(g);JOY.sparkEl(q$('#c'+i),'#ffd166',doneReg.size)}});
      [...doneReg].forEach(g=>{if(!cs.some(i=>reg[i]===g&&!B.has(i)))doneReg.delete(g)});
      if(!won&&cs.length===N&&!B.size){won=true;winFx();ui.win(hints===0&&bad<=2?3:2,`放好 ${N} 頂星冠`)}}
    const cellAt=e=>{const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);return x<0||y<0||x>=N||y>=N?-1:y*N+x};
    const snap=()=>hist.push(st.slice());let drag=null;
    svg.addEventListener('pointerdown',e=>{if(won)return;const i=cellAt(e);if(i<0)return;e.preventDefault();drag={i0:i,moved:false,set:new Set([i]),x:st[i]===0};try{svg.setPointerCapture(e.pointerId)}catch(_){}});
    svg.addEventListener('pointermove',e=>{if(!drag||won||!drag.x)return;const j=cellAt(e);if(j<0||drag.set.has(j))return;
      if(!drag.moved){snap();drag.moved=true;if(st[drag.i0]===0)st[drag.i0]=1}drag.set.add(j);if(st[j]===0){st[j]=1;beep(520+drag.set.size*15,.03)}draw()});
    const up=()=>{if(!drag)return;const d=drag;drag=null;if(won)return;
      if(!d.moved){snap();const i=d.i0;st[i]=(st[i]+1)%3;if(st[i]===2){const {B}=confl();if(B.has(i)){bad++;beep(180,.12,'sine',.05)}else beep(880,.08)}else beep(500,.04)}
      check()};
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    const place=()=>{const w=st.findIndex((v,i)=>v===2&&q[(i/N)|0]!==i%N);if(w>=0){st[w]=0;return'拿掉一頂放錯的星冠'}
      const y=q.findIndex((c,y)=>st[y*N+c]!==2);if(y<0)return'';const i=y*N+q[y];st[i]=2;
      for(let j=0;j<N*N;j++){if(st[j])continue;const xj=j%N,yj=(j/N)|0;if(xj===q[y]||yj===y||reg[j]===reg[i]||(Math.abs(xj-q[y])<=1&&Math.abs(yj-y)<=1))st[j]=1}
      return'點亮一頂星冠'};
    const X3=TOYG.crown(el,svg,()=>({N,reg,st,confl}));draw();
    return{undo(){if(won||!hist.length)return;st=hist.pop();beep(380);draw()},
      hint(){if(won)return;snap();const m=place();if(!m){hist.pop();return}hints++;beep(660,.12);check()},
      gift(){if(won)return'';snap();const m=place();check();return m},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 星圖數織（Nonogram 類原創版）========== */
function nnLine(cl,cells){
  const L=cells.length,k=cl.length,f=[];for(let i=0;i<=L+1;i++)f.push(new Int8Array(k+1));
  const blk=(i,len)=>{if(i+len>L)return false;for(let t=i;t<i+len;t++)if(cells[t]===0)return false;return true};
  for(let i=L;i>=0;i--)for(let j=k;j>=0;j--){let ok=0;
    if(i===L)ok=j===k?1:0;
    else{if(cells[i]!==1&&f[i+1][j])ok=1;
      if(!ok&&j<k&&blk(i,cl[j])){const e=i+cl[j];if(e===L){if(f[L][j+1])ok=1}else if(cells[e]!==1&&f[e+1][j+1])ok=1}}
    f[i][j]=ok}
  if(!f[0][0])return null;
  const re=[];for(let i=0;i<=L+1;i++)re.push(new Int8Array(k+1));re[0][0]=1;const cE=new Int8Array(L),cF=new Int8Array(L);
  for(let i=0;i<L;i++)for(let j=0;j<=k;j++){if(!re[i][j]||!f[i][j])continue;
    if(cells[i]!==1&&f[i+1][j]){cE[i]=1;re[i+1][j]=1}
    if(j<k&&blk(i,cl[j])){const e=i+cl[j];
      if(e===L){if(f[L][j+1]){for(let t=i;t<e;t++)cF[t]=1;re[L][j+1]=1}}
      else if(cells[e]!==1&&f[e+1][j+1]){for(let t=i;t<e;t++)cF[t]=1;cE[e]=1;re[e+1][j+1]=1}}}
  return cells.map((v,i)=>v>=0?v:cF[i]&&!cE[i]?1:cE[i]&&!cF[i]?0:-1)}
const nnRuns=a=>{const o=[];let c=0;a.forEach(v=>{if(v)c++;else if(c){o.push(c);c=0}});if(c)o.push(c);return o};
function nnPass(S,R,C,g){let ch=false;
  for(let y=0;y<S;y++){const row=g.slice(y*S,y*S+S),o=nnLine(R[y],row);if(!o)return null;o.forEach((v,x)=>{if(v!==row[x]){g[y*S+x]=v;ch=true}})}
  for(let x=0;x<S;x++){const col=[];for(let y=0;y<S;y++)col.push(g[y*S+x]);const o=nnLine(C[x],col);if(!o)return null;o.forEach((v,y)=>{if(v!==col[y]){g[y*S+x]=v;ch=true}})}
  return ch}
function nnGen(n0){const n=hardN(n0);const S=n<8?5:n<30?8:n<80?10:n<160?12:15;
  for(let a=0;;a++){const r=rng(n0*9001+a*37+1);let g=Array.from({length:S*S},()=>r()<.52?1:0);
    const PS=n<30?2:1+Math.floor(r()*2);for(let p=0;p<PS;p++){const h=g.slice();for(let y=0;y<S;y++)for(let x=0;x<S;x++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<S&&Y<S)c+=g[Y*S+X]}h[y*S+x]=c>=5?1:c<=3?0:g[y*S+x]}g=h}
    if(r()<.6)for(let y=0;y<S;y++)for(let x=0;x<S/2;x++)g[y*S+S-1-x]=g[y*S+x];
    const d=g.reduce((s,v)=>s+v,0)/(S*S);if((d<.36||d>.66)&&a<60)continue;
    const R=[],C=[];for(let y=0;y<S;y++)R.push(nnRuns(g.slice(y*S,y*S+S)));for(let x=0;x<S;x++){const c=[];for(let y=0;y<S;y++)c.push(g[y*S+x]);C.push(nnRuns(c))}
    const giv=[],k=new Array(S*S).fill(-1);
    for(let it=0;it<S*S;it++){while(nnPass(S,R,C,k));if(k.every(v=>v>=0))break;
      const un=[];k.forEach((v,i)=>{if(v<0&&g[i])un.push(i)});if(!un.length){k.forEach((v,i)=>{if(v<0)k[i]=g[i]});break}const i=pick(r,un);giv.push(i);k[i]=1}
    if(giv.length>S*S*.12&&a<40)continue;
    return{S,g,R,C,giv}}}
const nono={id:'nono',wing:'observatory',name:'星圖數織',color:'#9cc8ff',
  desc:'照旁邊的數字把格子塗滿，拼出一張星圖。左邊的數字是那一橫列「連續塗色的格子各有幾格」，上面的數字是那一直行的，順序就是由左到右、由上到下，每段之間至少隔一格空白。切換「✕」模式可以標記確定空白的格子。可以點一格，也可以按住往橫或直拉一整排；不會自動打叉，空白要自己標。塗錯或標錯會扣一顆心，三顆心用完就失敗。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#0e1a36"/><g fill="#9cc8ff"><rect x="26" y="26" width="12" height="12" rx="2"/><rect x="40" y="26" width="12" height="12" rx="2"/><rect x="40" y="40" width="12" height="12" rx="2"/><rect x="54" y="40" width="12" height="12" rx="2"/><rect x="26" y="54" width="12" height="12" rx="2"/></g><g font-size="10" font-weight="800" fill="#ffd166" font-family="system-ui" text-anchor="middle"><text x="16" y="36">2</text><text x="16" y="50">2</text><text x="16" y="64">1</text><text x="32" y="20">1</text><text x="46" y="20">2</text><text x="60" y="20">1</text></g>',
  start(n0,el,ui){const n=hardN(n0);
    const {S,g:sol,R,C,giv}=nnGen(n0),Z=40,FS=15;let st=new Array(S*S).fill(0),hist=[],hints=0,won=false,lives=3,mode=1;
    giv.forEach(i=>st[i]=1);
    const LW=Math.max(2,...R.map(c=>c.length))*17+10,TH=Math.max(2,...C.map(c=>c.length))*18+8;
    let t=`<rect x="${-LW}" y="${-TH}" width="${LW+S*Z}" height="${TH+S*Z}" rx="10" fill="#f6ecd2"/><rect x="0" y="0" width="${S*Z}" height="${S*Z}" fill="#fffaf0"/>`;
    for(let y=0;y<S;y++)if(y%2)t+=`<rect x="${-LW}" y="${y*Z}" width="${LW}" height="${Z}" fill="#00000010"/>`;
    for(let x=0;x<S;x++)if(x%2)t+=`<rect x="${x*Z}" y="${-TH}" width="${Z}" height="${TH}" fill="#00000010"/>`;
    for(let i=0;i<S*S;i++)t+=`<g id="k${i}" transform="translate(${i%S*Z} ${((i/S)|0)*Z})"></g>`;
    for(let k=0;k<=S;k++){const w=k%5===0||k===S?2.6:1;t+=`<path d="M${k*Z} ${-TH}V${S*Z}M${-LW} ${k*Z}H${S*Z}" stroke="#7a5a2a" stroke-width="${w}" opacity="${k%5===0||k===S?.9:.4}"/>`}
    R.forEach((c,y)=>{const a=c.length?c:[0];t+=`<text id="rc${y}" y="${y*Z+Z/2+5}" font-size="${FS}" font-weight="800" fill="#3a2a14" text-anchor="end" font-family="system-ui">${a.map((v,k)=>`<tspan x="${-8-(a.length-1-k)*17}">${v}</tspan>`).join('')}</text>`});
    C.forEach((c,x)=>{const a=c.length?c:[0];t+=`<text id="cc${x}" x="${x*Z+Z/2}" font-size="${FS}" font-weight="800" fill="#3a2a14" text-anchor="middle" font-family="system-ui">${a.map((v,k)=>`<tspan x="${x*Z+Z/2}" y="${-8-(a.length-1-k)*18}">${v}</tspan>`).join('')}</text>`});
    el.innerHTML=`<div class="bk" style="gap:10px"><svg class="board" style="flex:1;min-height:0" viewBox="${-LW-6} ${-TH-6} ${LW+S*Z+12} ${TH+S*Z+12}" preserveAspectRatio="xMidYMid meet">${t}</svg><div class="nxpad"><button data-m="1" class="on">■ 塗色</button><button data-m="2">✕ 打叉</button></div></div>`;
    const svg=el.querySelector('svg'),q$=s=>svg.querySelector(s);
    el.querySelectorAll('.nxpad button').forEach(b=>b.onclick=()=>{mode=+b.dataset.m;el.querySelectorAll('.nxpad button').forEach(c=>c.classList.toggle('on',c===b));beep(600,.05)});
    const isF=v=>v===1||v===4,isX=v=>v===2||v===3;
    const lineDone=(y,row)=>{for(let k=0;k<S;k++){const i=row?y*S+k:k*S+y;if(sol[i]&&!isF(st[i]))return false}return true};
    function draw(){
      for(let i=0;i<S*S;i++){const v=st[i],k=q$('#k'+i);
        k.innerHTML=isF(v)?`<rect x="3" y="3" width="${Z-6}" height="${Z-6}" rx="5" fill="${won?NXC[(i%S+((i/S)|0))%12]:'#2b3f7a'}"${v===4?' stroke="#ff5a6e" stroke-width="3"':''}/>${won?'':`<rect x="6" y="6" width="${Z-14}" height="6" rx="3" fill="#ffffff30"/>`}`:
          isX(v)?`<path d="M12 12L${Z-12} ${Z-12}M${Z-12} 12L12 ${Z-12}" stroke="${v===3?'#ff5a6e':'#8a7a5a'}" stroke-width="${v===3?4:3}" stroke-linecap="round"/>`:''}
      for(let y=0;y<S;y++)q$('#rc'+y).classList.toggle('nxdone',lineDone(y,1));
      for(let x=0;x<S;x++)q$('#cc'+x).classList.toggle('nxdone',lineDone(x,0));
      ui.moves(hist.length);ui.tip(`${nxHeart(lives)}　${n===0?'照數字塗格子，數字是連續塗色的長度':'剩 '+sol.reduce((s,v,i)=>s+(v&&!isF(st[i])?1:0),0)+' 格'}`)}
    function autoX(){for(let y=0;y<S;y++)if(lineDone(y,1))for(let x=0;x<S;x++)if(!st[y*S+x])st[y*S+x]=2;
      for(let x=0;x<S;x++)if(lineDone(x,0))for(let y=0;y<S;y++)if(!st[y*S+x])st[y*S+x]=2}
    const doneL=new Set();
    function check(){
      for(let y=0;y<S;y++)if(lineDone(y,1)&&!doneL.has('r'+y)&&sol.slice(y*S,y*S+S).some(v=>v)){doneL.add('r'+y);if(hist.length)JOY.sparkEl(q$('#rc'+y),'#ffd166',doneL.size%6)}
      draw();
      if(!won&&sol.every((v,i)=>!v||isF(st[i]))){won=true;draw();winFx();JOY.pop('星圖完成！','#9cc8ff');ui.win(lives===3&&hints<2?3:2,`${S}×${S} 星圖・剩 ${lives} 顆心`)}
      else if(!won&&lives<=0){won=true;ui.lose('星圖碎裂了','錯了三次，再試一次吧！')}}
    const cellAt=e=>{const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);return x<0||y<0||x>=S||y>=S?-1:y*S+x};
    function act(i){if(st[i])return 0;
      if(mode===1){if(sol[i]){st[i]=1;beep(520+Math.random()*120,.04);return 1}st[i]=3}
      else{if(!sol[i]){st[i]=2;beep(400,.03);return 1}st[i]=4}
      lives--;beep(160,.2,'sine',.06);const st2=el.closest('#stage')||el;st2.classList.remove('shake');void st2.offsetWidth;st2.classList.add('shake');return -1}
    let drag=null;
    svg.addEventListener('pointerdown',e=>{if(won)return;const i=cellAt(e);if(i<0)return;e.preventDefault();hist.push(st.slice());drag={i0:i,ax:-1,stop:false};const r=act(i);if(r===0)hist.pop();if(r<0)drag.stop=true;check();try{svg.setPointerCapture(e.pointerId)}catch(_){}});
    svg.addEventListener('pointermove',e=>{if(!drag||drag.stop||won)return;const j=cellAt(e);if(j<0)return;const x0=drag.i0%S,y0=(drag.i0/S)|0,x=j%S,y=(j/S)|0;
      if(drag.ax<0){if(x!==x0)drag.ax=0;else if(y!==y0)drag.ax=1;else return}
      const a=drag.ax===0?Math.min(x0,x):Math.min(y0,y),b=drag.ax===0?Math.max(x0,x):Math.max(y0,y);
      for(let k=a;k<=b;k++){const c=drag.ax===0?y0*S+k:k*S+x0;if(act(c)<0){drag.stop=true;break}}check()});
    const up=()=>{drag=null};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    function reveal(i){st[i]=sol[i]?1:2}
    function deduce(){const k=st.map(v=>isF(v)?1:isX(v)?0:-1);
      for(let y=0;y<S;y++){const row=k.slice(y*S,y*S+S),o=nnLine(R[y],row);if(o)for(let x=0;x<S;x++)if(row[x]<0&&o[x]>=0)return y*S+x}
      for(let x=0;x<S;x++){const col=[];for(let y=0;y<S;y++)col.push(k[y*S+x]);const o=nnLine(C[x],col);if(o)for(let y=0;y<S;y++)if(col[y]<0&&o[y]>=0)return y*S+x}
      return st.findIndex((v,i)=>!v&&sol[i])}
    const X3=TOYG.nono(el,svg,()=>({N:S,st,R,C,lineDone,won,LW,TH}));draw();
    return{undo(){if(won||!hist.length)return;const keep=lives;st=hist.pop();lives=keep;beep(380);draw()},
      hint(){if(won)return;const i=deduce();if(i<0)return;hist.push(st.slice());reveal(i);hints++;beep(660,.12);JOY.sparkEl(q$('#k'+i),'#9cc8ff',1);check()},
      gift(){if(won)return'';let best=-1,bc=0;for(let y=0;y<S;y++){let c=0;for(let x=0;x<S;x++)if(!st[y*S+x])c++;if(c>bc){bc=c;best=y}}if(best<0)return'';hist.push(st.slice());for(let x=0;x<S;x++)if(!st[best*S+x])reveal(best*S+x);if(lives<3)lives++;check();return`自動畫好第 ${best+1} 列${lives<=3?'，還補回一顆心':''}`},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 星箭脫軌（Arrows / 箭頭脫出類原創版）========== */
function arGen(n0){const n=hardN(n0);const [W,H]=n<8?[5,6]:n<25?[6,8]:n<60?[7,9]:n<120?[8,11]:n<200?[9,12]:[10,14];
  const maxL=n<8?3:n<25?4:n<60?5:n<120?6:8,r=rng(n0*6271+11),D=[[1,0],[0,1],[-1,0],[0,-1]];
  const ray=c=>{const h=c[c.length-1],p=c[c.length-2],dx=h%W-p%W,dy=((h/W)|0)-((p/W)|0),o=[];let x=h%W+dx,y=((h/W)|0)+dy;while(x>=0&&y>=0&&x<W&&y<H){o.push(y*W+x);x+=dx;y+=dy}return o};
  let A=[];const occ=new Int16Array(W*H).fill(-1);
  for(const s of shuffle(r,[...Array(W*H).keys()])){if(occ[s]>=0)continue;const len=2+Math.floor(r()*(maxL-1)),c=[s];let d=Math.floor(r()*4);
    while(c.length<len){const tl=c[c.length-1],x=tl%W,y=(tl/W)|0,opts=[];
      for(let k=0;k<4;k++){const nx=x+D[k][0],ny=y+D[k][1];if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(occ[j]>=0||c.includes(j))continue;opts.push([k,j])}
      if(!opts.length)break;let o=opts.find(z=>z[0]===d);if(!o||r()<.38)o=pick(r,opts);d=o[0];c.push(o[1])}
    if(c.length<2)continue;let cc=c;if(ray(cc).some(j=>cc.includes(j))){cc=c.slice().reverse();if(ray(cc).some(j=>cc.includes(j)))continue}
    const id=A.length;A.push({c:cc});cc.forEach(j=>occ[j]=id)}
  const solve=()=>{const o=new Int16Array(W*H).fill(-1);A.forEach((a,i)=>{if(!a.dead)a.c.forEach(j=>o[j]=i)});const alive=new Set(A.map((a,i)=>i).filter(i=>!A[i].dead));
    for(let pr=true;pr;){pr=false;for(const i of alive){if(ray(A[i].c).every(j=>o[j]<0)){alive.delete(i);A[i].c.forEach(j=>o[j]=-1);pr=true}}}return alive};
  for(let it=0;it<300;it++){const st=solve();if(!st.size)break;const i=pick(r,[...st]),a=A[i],rv=a.c.slice().reverse();
    if(r()<.7&&!ray(rv).some(j=>rv.includes(j)))a.c=rv;else a.dead=1}
  const left=solve();left.forEach(i=>A[i].dead=1);A=A.filter(a=>!a.dead);
  return{W,H,A:A.map(a=>a.c),ray}}
const arrow={id:'arrow',wing:'observatory',name:'星箭脫軌',color:'#ff9f43',
  desc:'盤面上塞滿彎彎曲曲的星箭。點一支箭，它會順著身體往箭頭指的方向整條滑出去。如果前方被別的箭擋住，它會撞上去再彈回原位，扣一顆心；三顆心用完就失敗。想好順序，把所有星箭都清出盤面。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#14224a"/><path d="M16 56V36H34" stroke="#ff9f43" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 28l9 8-9 8z" fill="#ff9f43"/><path d="M58 60V24" stroke="#4cc9f0" stroke-width="7" stroke-linecap="round"/><path d="M50 26l8-11 8 11z" fill="#4cc9f0"/><path d="M22 16H44" stroke="#b388ff" stroke-width="7" stroke-linecap="round"/><path d="M44 9l10 7-10 7z" fill="#b388ff"/>',
  start(n0,el,ui){const n=hardN(n0);
    const {W,H,A,ray}=arGen(n0),Z=56,K=A.length;let occ=new Int16Array(W*H).fill(-1);A.forEach((c,i)=>c.forEach(j=>occ[j]=i));
    let gone=new Array(K).fill(false),busy=new Array(K).fill(false),lives=3,crash=0,hints=0,won=false,hist=[],cnt=0;
    const ctr=j=>[j%W*Z+Z/2,((j/W)|0)*Z+Z/2];
    let t='';for(let j=0;j<W*H;j++){const [x,y]=ctr(j);t+=`<circle cx="${x}" cy="${y}" r="4" fill="#ffffff22"/>`}
    t+=A.map((c,i)=>`<g id="a${i}" data-a="${i}"><polyline fill="none" stroke="${NXC[i%12]}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><polyline class="hi" fill="none" stroke="#ffffff55" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(-2 -3)"/><path fill="${NXC[i%12]}" stroke="#0a1322" stroke-width="2.5" stroke-linejoin="round"/></g>`).join('');
    el.innerHTML=`<svg class="board" viewBox="-14 -14 ${W*Z+28} ${H*Z+28}" preserveAspectRatio="xMidYMid meet" style="overflow:visible"><rect x="-10" y="-10" width="${W*Z+20}" height="${H*Z+20}" rx="16" fill="#0d1838" stroke="#ffd98a55" stroke-width="2"/>${t}</svg>`;
    const svg=el.firstChild,q$=s=>svg.querySelector(s),PT=[],els=A.map((_,i)=>q$('#a'+i));let last3=0;const X3=TOYG.arrow(el,svg,()=>({W,H,A,PT,busy,gone,els,cr:crash,last:last3,dir:A.map(c=>{const h=c[c.length-1],p=c[c.length-2];return Math.atan2(((h/W)|0)-((p/W)|0),h%W-p%W)})}));
    const path=i=>{const c=A[i],P=c.map(ctr),rr=ray(c),h=c[c.length-1],p=c[c.length-2],dx=(h%W-p%W)*Z,dy=(((h/W)|0)-((p/W)|0))*Z;rr.forEach(j=>P.push(ctr(j)));let [x,y]=P[P.length-1];for(let k=0;k<c.length+2;k++){x+=dx;y+=dy;P.push([x,y])}return{P,rl:rr.length,dx,dy}};
    const ptAt=(P,s)=>{const i=Math.max(0,Math.min(P.length-1,Math.floor(s))),f=s-i,a=P[i],b=P[Math.min(P.length-1,i+1)];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
    function render(i,s){const c=A[i],{P,dx,dy}=path(i),L=c.length,pts=[ptAt(P,s)];for(let k=Math.floor(s)+1;k<s+L-1-1e-6;k++)pts.push(P[k]);pts.push(ptAt(P,s+L-1));PT[i]=pts;
      const g=q$('#a'+i),str=pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');g.children[0].setAttribute('points',str);g.children[1].setAttribute('points',str);
      const [hx,hy]=pts[pts.length-1];let [px,py]=pts[pts.length-2]||[hx-dx,hy-dy];if(Math.hypot(hx-px,hy-py)<.5){px=hx-dx;py=hy-dy}
      const a=Math.atan2(hy-py,hx-px),ca=Math.cos(a),sa=Math.sin(a),T=(u,v)=>`${(hx+u*ca-v*sa).toFixed(1)} ${(hy+u*sa+v*ca).toFixed(1)}`;
      g.children[2].setAttribute('d',`M${T(17,0)}L${T(-3,-14)}L${T(1,0)}L${T(-3,14)}Z`)}
    A.forEach((_,i)=>render(i,0));
    const anim=(i,to,back,done)=>{busy[i]=true;const t0=performance.now(),dur=Math.max(180,to*70);
      const f=ts=>{const u=Math.min(1,(ts-t0)/dur);const s=back?(u<.6?to*(u/.6):to*(1-(u-.6)/.4)):to*(1-(1-u)*(1-u));if(!svg.isConnected)return;render(i,s);if(u<1)requestAnimationFrame(f);else{busy[i]=false;done&&done()}};requestAnimationFrame(f)};
    function tip(){ui.moves(cnt);ui.tip(`${nxHeart(lives)}　${n===0?'點星箭讓它往箭頭方向飛走，被擋住會扣心':'剩 '+gone.filter(v=>!v).length+' 支星箭'}`)}
    function fly(i){if(gone[i]||busy[i]||won)return;const rr=ray(A[i]),k=rr.findIndex(j=>occ[j]>=0);cnt++;
      if(k<0){hist.push(i);gone[i]=true;A[i].forEach(j=>occ[j]=-1);beep(700+Math.random()*200,.07);const g=q$('#a'+i);
        anim(i,A[i].length+rr.length+1,false,()=>{g.style.display='none'});JOY.sparkEl(g,NXC[i%12],cnt%5);
        if(gone.every(v=>v)){won=true;setTimeout(()=>{winFx();ui.win(crash===0&&hints<3?3:2,`清掉 ${K} 支星箭${crash?`・撞了 ${crash} 次`:'・一次都沒撞'}`)},350)}}
      else{crash++;last3=i;lives--;beep(170,.18,'sawtooth',.05);const b=occ[rr[k]];anim(i,k+.35,true);const bg=q$('#a'+b);bg.classList.remove('nxhl');void bg.getBBox();bg.classList.add('nxhl');setTimeout(()=>bg.classList.remove('nxhl'),1200);
        if(lives<=0){won=true;setTimeout(()=>ui.lose('星箭撞成一團','撞了三次，換個順序再試試！'),500)}}
      tip()}
    svg.addEventListener('pointerdown',e=>{if(won)return;e.preventDefault();const tg=e.target.closest&&e.target.closest('[data-a]');let i=tg?+tg.dataset.a:-1;
      if(i<0){const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);if(x>=0&&y>=0&&x<W&&y<H)i=occ[y*W+x]}if(i>=0)fly(i)});
    tip();
    const free=()=>A.findIndex((c,i)=>!gone[i]&&!busy[i]&&ray(c).every(j=>occ[j]<0));
    return{undo(){if(won||!hist.length)return;const i=hist.pop();gone[i]=false;A[i].forEach(j=>occ[j]=i);const g=q$('#a'+i);g.style.display='';render(i,0);cnt++;beep(380);tip()},
      hint(){if(won)return;const i=free();if(i<0)return;hints++;const g=q$('#a'+i);g.classList.remove('nxhl');void g.getBBox();g.classList.add('nxhl');setTimeout(()=>g.classList.remove('nxhl'),2100);beep(660,.12)},
      gift(){if(won)return'';const i=free();if(i<0)return'';fly(i);if(lives<3){lives++;tip()}return'一支星箭自己飛走了'},
      _A:()=>({free,fly,gone}),destroy(){X3&&X3.destroy()}};
  }};

/* ========== 星橋連島（Hashiwokakero 類原創版）========== */
function brGen(n0){const n=hardN(n0);const [W,H]=n<8?[6,7]:n<25?[7,8]:n<60?[8,10]:n<130?[9,11]:[10,13];
  const target=Math.round(W*H*(n<8?.17:n<60?.21:.25)),r=rng(n0*5113+29),DD=[[1,0],[-1,0],[0,1],[0,-1]];
  for(let at=0;;at++){const isl=new Int16Array(W*H).fill(-1),occ=new Int8Array(W*H),I=[],B=[];
    const add=c=>{isl[c]=I.length;I.push(c)};add(Math.floor(r()*H)*W+Math.floor(r()*W));
    const near=c=>{const x=c%W,y=(c/W)|0;return DD.some(([dx,dy])=>{const a=x+dx,b=y+dy;return a>=0&&b>=0&&a<W&&b<H&&isl[b*W+a]>=0})};
    for(let t=0;t<5000&&I.length<target;t++){const a=Math.floor(r()*I.length),c=I[a],x=c%W,y=(c/W)|0,[dx,dy]=DD[Math.floor(r()*4)];
      const k=2+Math.floor(r()*4),tx=x+dx*k,ty=y+dy*k;if(tx<0||ty<0||tx>=W||ty>=H)continue;const T=ty*W+tx;if(isl[T]>=0||occ[T]||near(T))continue;
      let ok=true;const mid=[];for(let s=1;s<k;s++){const m=(y+dy*s)*W+x+dx*s;if(isl[m]>=0||occ[m]){ok=false;break}mid.push(m)}if(!ok)continue;
      add(T);mid.forEach(m=>occ[m]=dx?1:2);B.push([a,I.length-1,r()<.38?2:1])}
    if(I.length<target*.8&&at<30)continue;
    const nb=I.map(c=>DD.map(([dx,dy])=>{let x=c%W+dx,y=((c/W)|0)+dy;const mid=[];while(x>=0&&y>=0&&x<W&&y<H){const j=y*W+x;if(isl[j]>=0)return{j:isl[j],mid};mid.push(j);x+=dx;y+=dy}return null}));
    const has=(a,b)=>B.some(([p,q])=>(p===a&&q===b)||(p===b&&q===a));
    I.forEach((_,a)=>nb[a].forEach((o,d)=>{if(!o||o.j<a||has(a,o.j))return;if(o.mid.some(m=>occ[m]))return;if(r()<.3){o.mid.forEach(m=>occ[m]=d<2?1:2);B.push([a,o.j,r()<.3?2:1])}}));
    const num=I.map(()=>0);B.forEach(([a,b,c])=>{num[a]+=c;num[b]+=c});
    return{W,H,I,B,num,nb}}}
const bridge={id:'bridge',wing:'observatory',name:'星橋連島',color:'#4cc9f0',
  desc:'每座星島上的數字，代表它要連出幾條星橋。從一座島往上下左右拖到另一座島就搭一條橋，再拖一次變兩條，第三次拆掉（也可以直接點橋）。兩座島之間最多兩條橋，橋只能直走、不能互相交叉。數字都剛好、而且所有星島連成一片就過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#0d1c3a"/><path d="M22 22H54M22 22V54" stroke="#ffd98a" stroke-width="3"/><path d="M22 51H54M22 57H54" stroke="#ffd98a" stroke-width="3" transform="translate(0 -3)"/><g font-size="12" font-weight="900" font-family="system-ui" text-anchor="middle"><circle cx="22" cy="22" r="10" fill="#4cc9f0"/><circle cx="54" cy="22" r="10" fill="#4cc9f0"/><circle cx="22" cy="54" r="10" fill="#4cc9f0"/><circle cx="54" cy="54" r="10" fill="#ffd166"/><text x="22" y="26" fill="#0a1322">2</text><text x="54" y="26" fill="#0a1322">1</text><text x="22" y="58" fill="#0a1322">3</text><text x="54" y="58" fill="#0a1322">2</text></g>',
  start(n0,el,ui){const n=hardN(n0);
    const {W,H,I,B:SOL,num,nb}=brGen(n0),Z=52,NI=I.length;let cur=new Map(),hist=[],hints=0,won=false,mv=0;
    const key=(a,b)=>a<b?a+'-'+b:b+'-'+a,solM=new Map(SOL.map(([a,b,c])=>[key(a,b),c]));
    const ctr=c=>[c%W*Z+Z/2,((c/W)|0)*Z+Z/2];
    const midOf=(a,b)=>{for(const o of nb[a])if(o&&o.j===b)return o.mid;return[]};
    const occMap=()=>{const o=new Map();for(const [k,c] of cur){if(!c)continue;const [a,b]=k.split('-').map(Number);const hz=(I[a]/W|0)===(I[b]/W|0);midOf(a,b).forEach(m=>o.set(m,{k,hz}))}return o};
    const deg=()=>{const d=num.map(()=>0);for(const [k,c] of cur){const [a,b]=k.split('-').map(Number);d[a]+=c;d[b]+=c}return d};
    let t=`<rect x="-8" y="-8" width="${W*Z+16}" height="${H*Z+16}" rx="16" fill="#0b1a36"/>`;
    for(let j=0;j<W*H;j++){const [x,y]=ctr(j);t+=`<circle cx="${x}" cy="${y}" r="2.5" fill="#ffffff1c"/>`}
    t+='<g id="bb"></g>';
    t+=I.map((c,a)=>{const [x,y]=ctr(c);return`<g id="i${a}" data-i="${a}" transform="translate(${x} ${y})" style="cursor:pointer"><circle r="21" fill="#4cc9f0" stroke="#0a1322" stroke-width="3"/><circle r="15" fill="#ffffff22"/><text y="7" text-anchor="middle" font-size="21" font-weight="900" fill="#0a1322" font-family="system-ui">${num[a]}</text></g>`}).join('');
    el.innerHTML=`<svg class="board" viewBox="-12 -12 ${W*Z+24} ${H*Z+24}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q$=s=>svg.querySelector(s);
    let drag=null;const X3=TOYG.bridge(el,svg,()=>({W,H,I,num,cur,deg,drag,nb}));
    const conn=()=>{const adj=I.map(()=>[]);for(const [k,c] of cur)if(c){const [a,b]=k.split('-').map(Number);adj[a].push(b);adj[b].push(a)}const s=new Set([0]),st=[0];while(st.length){const u=st.pop();adj[u].forEach(v=>{if(!s.has(v)){s.add(v);st.push(v)}})}return s.size===NI};
    function draw(){let s='';for(const [k,c] of cur){if(!c)continue;const [a,b]=k.split('-').map(Number);const [x1,y1]=ctr(I[a]),[x2,y2]=ctr(I[b]),hz=y1===y2;
        const off=c===2?[-5,5]:[0];off.forEach(o=>{s+=`<path d="M${x1+(hz?0:o)} ${y1+(hz?o:0)}L${x2+(hz?0:o)} ${y2+(hz?o:0)}" stroke="#ffd98a" stroke-width="${c===2?4.5:6}" stroke-linecap="round"/>`})}
      q$('#bb').innerHTML=s;const d=deg();
      I.forEach((_,a)=>{const c=q$('#i'+a).firstChild;c.setAttribute('fill',d[a]===num[a]?'#ffd166':d[a]>num[a]?'#ff6f61':'#4cc9f0')});
      ui.moves(mv);const ok=d.filter((v,a)=>v===num[a]).length;ui.tip(n===0?'從島拖到旁邊的島搭橋，數字是要連的橋數':`完成 ${ok} / ${NI} 座星島`)}
    function check(){draw();const d=deg();if(!won&&d.every((v,a)=>v===num[a])){if(conn()){won=true;winFx();ui.win(hints===0?3:2,`${NI} 座星島全部連通`)}else ui.tip('數字都對了，但星島要全部連成一片喔！')}}
    function cycle(a,b){const k=key(a,b),c=cur.get(k)||0,nc=(c+1)%3;if(nc>0&&c===0){const o=occMap();if(midOf(a,b).some(m=>o.has(m))){beep(150,.1,'sine',.05);ui.tip('星橋不能交叉喔！');return}}
      hist.push(new Map(cur));cur.set(k,nc);mv++;beep(nc?520+nc*160:300,.06);
      const d=deg();[a,b].forEach(z=>{if(d[z]===num[z])JOY.sparkEl(q$('#i'+z),'#ffd166',1)});check()}
    svg.addEventListener('pointerdown',e=>{if(won)return;e.preventDefault();const v=svgPt(svg,e),tg=e.target.closest&&e.target.closest('[data-i]');
      if(tg){drag={a:+tg.dataset.i,x:v.x,y:v.y};try{svg.setPointerCapture(e.pointerId)}catch(_){}return}
      const x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);if(x<0||y<0||x>=W||y>=H)return;const o=occMap().get(y*W+x);if(o){const [a,b]=o.k.split('-').map(Number);cycle(a,b)}});
    svg.addEventListener('pointerup',e=>{if(!drag||won){drag=null;return}const v=svgPt(svg,e),dx=v.x-drag.x,dy=v.y-drag.y,a=drag.a;drag=null;if(Math.hypot(dx,dy)<14)return;
      const d=Math.abs(dx)>Math.abs(dy)?(dx>0?0:1):(dy>0?2:3),o=nb[a][d];if(o)cycle(a,o.j)});
    svg.addEventListener('pointercancel',()=>drag=null);
    function fixPair(){const keys=new Set([...cur.keys(),...solM.keys()]);
      let k=[...keys].find(k=>(cur.get(k)||0)>(solM.get(k)||0));if(!k)k=[...keys].find(k=>(cur.get(k)||0)!==(solM.get(k)||0));if(!k)return false;
      const sv=solM.get(k)||0;if(sv){const [a,b]=k.split('-').map(Number),o=occMap();midOf(a,b).forEach(m=>{const z=o.get(m);if(z&&z.k!==k)cur.set(z.k,0)})}cur.set(k,sv);return true}
    draw();
    return{undo(){if(won||!hist.length)return;cur=hist.pop();mv++;beep(380);draw()},
      hint(){if(won)return;hist.push(new Map(cur));if(!fixPair()){hist.pop();return}hints++;beep(660,.12);check()},
      gift(){if(won)return'';hist.push(new Map(cur));let k=0;for(;k<3;k++)if(!fixPair())break;check();return k?`修好 ${k} 段星橋`:''},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 熄燈星陣（Lights Out 類原創版，第 120 關起出現三段亮度）========== */
function luMat(W,H,mask){const idx=[],pos=new Int16Array(W*H).fill(-1);mask.forEach((v,i)=>{if(v){pos[i]=idx.length;idx.push(i)}});
  const nbr=i=>{const x=i%W,y=(i/W)|0,o=[i];[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<W&&b<H&&mask[b*W+a])o.push(b*W+a)});return o};return{idx,pos,nbr}}
function luSolve(W,H,mask,m,s){const {idx,pos,nbr}=luMat(W,H,mask),N=idx.length,A=idx.map(()=>new Array(N+1).fill(0));
  idx.forEach((c,j)=>nbr(c).forEach(i=>{A[pos[i]][j]=(A[pos[i]][j]+1)%m}));idx.forEach((c,i)=>A[i][N]=s[c]%m);
  const inv=v=>m===2?1:(v===1?1:2);let row=0;const piv=[];
  for(let col=0;col<N&&row<N;col++){let p=-1;for(let r=row;r<N;r++)if(A[r][col]){p=r;break}if(p<0)continue;[A[row],A[p]]=[A[p],A[row]];const iv=inv(A[row][col]);
    for(let k=col;k<=N;k++)A[row][k]=A[row][k]*iv%m;for(let r=0;r<N;r++)if(r!==row&&A[r][col]){const f=A[r][col];for(let k=col;k<=N;k++)A[r][k]=((A[r][k]-f*A[row][k])%m+m)%m}piv.push(col);row++}
  for(let r=row;r<N;r++)if(A[r][N])return null;const x=new Array(W*H).fill(0);piv.forEach((c,r)=>x[idx[c]]=A[r][N]);return x}
function luGen(n0){const n=hardN(n0);const [W,H]=n<5?[3,3]:n<15?[4,4]:n<40?[5,5]:n<90?[6,6]:n<170?[6,7]:[7,8];const m=n>=120&&n0%2===0?3:2,r=rng(n0*2333+17);
  const mask=new Array(W*H).fill(1);if(n>=40){const k=Math.floor(W*H*(.06+r()*.08));for(let t=0;t<k;t++){const i=Math.floor(r()*W*H);mask[i]=0;mask[(H-1-((i/W)|0))*W+(W-1-i%W)]=0}}
  const {nbr}=luMat(W,H,mask);const P=Math.min(mask.reduce((a,b)=>a+b,0)-1,3+Math.floor(n/5)+(n<5?0:2));
  for(;;){const s=new Array(W*H).fill(0);let k=0;for(const i of shuffle(r,mask.map((v,i)=>v?i:-1).filter(i=>i>=0)).slice(0,P)){const v=1+Math.floor(r()*(m-1));nbr(i).forEach(j=>s[j]=(s[j]+v)%m);k++}
    if(s.some(v=>v))return{W,H,m,mask,s}}}
const lumen={id:'lumen',wing:'observatory',name:'熄燈星陣',color:'#ffd98a',
  desc:'點一盞星燈，它和上下左右相鄰的星燈都會切換亮暗。把整片星陣的燈全部熄滅就過關。第 120 關起有些關卡是「三段亮度」：每點一下亮度往下一段（金→粉→熄→金），要算好每盞燈要按幾次。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#0e1636"/><g><rect x="12" y="12" width="16" height="16" rx="4" fill="#ffd166"/><rect x="30" y="12" width="16" height="16" rx="4" fill="#253a6a"/><rect x="48" y="12" width="16" height="16" rx="4" fill="#ffd166"/><rect x="12" y="30" width="16" height="16" rx="4" fill="#253a6a"/><rect x="30" y="30" width="16" height="16" rx="4" fill="#ffd166"/><rect x="48" y="30" width="16" height="16" rx="4" fill="#253a6a"/><rect x="12" y="48" width="16" height="16" rx="4" fill="#ffd166"/><rect x="30" y="48" width="16" height="16" rx="4" fill="#253a6a"/><rect x="48" y="48" width="16" height="16" rx="4" fill="#ff8fd0"/></g>',
  start(n0,el,ui){const n=hardN(n0);
    const L=luGen(n0),{W,H,m,mask}=L,Z=72,{nbr}=luMat(W,H,mask);let s=L.s.slice(),mv=0,hints=0,won=false,hist=[];
    const x0=luSolve(W,H,mask,m,s),par=x0?x0.reduce((a,b)=>a+(b?1:0),0):9;
    let t='';for(let i=0;i<W*H;i++){if(!mask[i])continue;const x=i%W*Z,y=((i/W)|0)*Z;
      t+=`<g id="u${i}" class="nxcell" transform="translate(${x+Z/2} ${y+Z/2})"><circle class="gl" r="38" fill="#ffd16655" opacity="0"/><rect x="-31" y="-31" width="62" height="62" rx="14" stroke="#0a1322" stroke-width="3"/><path d="M0 -15L4.4 -4.6L15 -3.5L7 3.7L9.3 14.3L0 8.8L-9.3 14.3L-7 3.7L-15 -3.5L-4.4 -4.6Z" /></g>`}
    el.innerHTML=`<svg class="board" viewBox="-10 -10 ${W*Z+20} ${H*Z+20}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q$=s2=>svg.querySelector(s2);const X3=TOYG.lumen(el,svg,()=>({W,H,mask,m,s}));
    const FC=m===2?['#1c2a52','#ffd166']:['#1c2a52','#ff8fd0','#ffd166'];
    function draw(){for(let i=0;i<W*H;i++){if(!mask[i])continue;const g=q$('#u'+i),v=s[i];g.children[1].setAttribute('fill',FC[v]);g.children[2].setAttribute('fill',v?'#fff8e0':'#33467a');g.children[0].setAttribute('opacity',v?1:0);g.children[0].setAttribute('fill',FC[v]+'55')}
      ui.moves(mv);const on=s.filter(v=>v).length;ui.tip(n===0?'點星燈，十字範圍會一起切換。把燈全部熄滅！':`還亮著 ${on} 盞${m===3?'・三段亮度':''}`)}
    function press(i){hist.push(s.slice());nbr(i).forEach(j=>s[j]=(s[j]+m-1)%m);mv++;beep(m===3?[0,520,660][s[i]]||440:s[i]?660:440,.06);
      const g=q$('#u'+i);g.style.transition='transform .12s';g.style.transform=`translate(${i%W*Z+Z/2}px,${((i/W)|0)*Z+Z/2}px) scale(.88)`;setTimeout(()=>{g.style.transform=''},120);
      draw();if(s.every(v=>!v)&&!won){won=true;winFx();JOY.pop('星陣全熄！','#ffd98a');ui.win(starBy(mv,par,hints),`按了 ${mv} 下`)}}
    svg.addEventListener('pointerdown',e=>{if(won)return;const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);if(x<0||y<0||x>=W||y>=H||!mask[y*W+x])return;e.preventDefault();press(y*W+x)});
    draw();
    const next=()=>{const x=luSolve(W,H,mask,m,s);if(!x)return-1;return x.findIndex(v=>v>0)};
    return{undo(){if(won||!hist.length)return;s=hist.pop();mv++;beep(380);draw()},
      hint(){if(won)return;const i=next();if(i<0)return;hints++;const g=q$('#u'+i);JOY.sparkEl(g,'#ffd98a',1);press(i)},
      gift(){if(won)return'';let k=0;for(;k<3&&!won;k++){const i=next();if(i<0)break;press(i)}return k?`星靈幫你按了 ${k} 下`:''},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 星環圍籬（Slitherlink 類原創版）========== */
function lpGen(n0){const n=hardN(n0);const [W,H]=n<6?[5,5]:n<20?[6,6]:n<45?[7,7]:n<90?[7,9]:n<160?[8,10]:[9,12];const r=rng(n0*3301+7);
  const inR=(R,x,y)=>x>=0&&y>=0&&x<W&&y<H&&R[y*W+x]===1;
  const ok=R=>{for(let y=-1;y<H;y++)for(let x=-1;x<W;x++){const a=inR(R,x,y),b=inR(R,x+1,y),c=inR(R,x,y+1),d=inR(R,x+1,y+1);if(a===d&&b===c&&a!==b)return false}
    const PW=W+2,PH=H+2,seen=new Uint8Array(PW*PH),st=[0];seen[0]=1;let cnt=1,tot=0;for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)if(!inR(R,x-1,y-1))tot++;
    while(st.length){const u=st.pop(),x=u%PW,y=(u/PW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy;if(a<0||b<0||a>=PW||b>=PH)continue;const j=b*PW+a;if(seen[j]||inR(R,a-1,b-1))continue;seen[j]=1;cnt++;st.push(j)}}
    return cnt===tot};
  const R=new Uint8Array(W*H);R[Math.floor(H/2)*W+Math.floor(W/2)]=1;const tgt=Math.floor(W*H*(.42+r()*.14));let sz=1;
  for(let t=0;t<W*H*40&&sz<tgt;t++){const c=[];for(let i=0;i<W*H;i++){if(R[i])continue;const x=i%W,y=(i/W)|0;if(inR(R,x+1,y)||inR(R,x-1,y)||inR(R,x,y+1)||inR(R,x,y-1))c.push(i)}
    const i=pick(r,c);R[i]=1;if(ok(R))sz++;else R[i]=0}
  const hz=[],vt=[];for(let y=0;y<=H;y++)for(let x=0;x<W;x++)hz.push(inR(R,x,y-1)!==inR(R,x,y)?1:0);for(let y=0;y<H;y++)for(let x=0;x<=W;x++)vt.push(inR(R,x-1,y)!==inR(R,x,y)?1:0);
  const clue=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)clue.push(hz[y*W+x]+hz[(y+1)*W+x]+vt[y*(W+1)+x]+vt[y*(W+1)+x+1]);
  const ratio=n<10?.92:n<40?.78:n<100?.68:lvU(n,.62,.5,100,299);const show=clue.map(()=>r()<ratio);
  return{W,H,hz,vt,clue,show}}
const loop={id:'loop',wing:'observatory',name:'星環圍籬',color:'#7ae582',
  desc:'沿著星點之間畫線，圍出「一整圈」不分岔、不交叉的星環。格子裡的數字代表這一格的四條邊有幾條被星環經過，空白格不限制。點兩個星點中間畫線，再點一下打「×」標記不走，第三下清掉；也可以從星點拖著畫。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#0e1a30"/><path d="M18 18H44V32H58V58H18Z" fill="none" stroke="#7ae582" stroke-width="5" stroke-linejoin="round"/><g font-size="12" font-weight="900" fill="#ffd166" font-family="system-ui" text-anchor="middle"><text x="25" y="30">2</text><text x="38" y="44">0</text><text x="51" y="52">2</text><text x="25" y="52">1</text></g><g fill="#cfe6ff"><circle cx="18" cy="18" r="2.5"/><circle cx="44" cy="18" r="2.5"/><circle cx="58" cy="32" r="2.5"/><circle cx="58" cy="58" r="2.5"/><circle cx="18" cy="58" r="2.5"/></g>',
  start(n0,el,ui){const n=hardN(n0);
    const P=lpGen(n0),{W,H,clue,show}=P,Z=60;let hz=new Array((H+1)*W).fill(0),vt=new Array(H*(W+1)).fill(0),hist=[],hints=0,won=false,mv=0;
    let t=`<rect x="-14" y="-14" width="${W*Z+28}" height="${H*Z+28}" rx="16" fill="#0c1a30"/>`;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(show[y*W+x])t+=`<text id="n${y*W+x}" x="${x*Z+Z/2}" y="${y*Z+Z/2+9}" text-anchor="middle" font-size="27" font-weight="900" font-family="system-ui" fill="#ffd166">${clue[y*W+x]}</text>`;
    t+='<g id="ed"></g>';
    for(let y=0;y<=H;y++)for(let x=0;x<=W;x++)t+=`<circle cx="${x*Z}" cy="${y*Z}" r="4.5" fill="#cfe6ff"/>`;
    el.innerHTML=`<svg class="board" viewBox="-18 -18 ${W*Z+36} ${H*Z+36}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q$=s=>svg.querySelector(s);
    const cellCnt=i=>{const x=i%W,y=(i/W)|0;return(hz[y*W+x]===1)+(hz[(y+1)*W+x]===1)+(vt[y*(W+1)+x]===1)+(vt[y*(W+1)+x+1]===1)};
    function draw(){let s='';
      hz.forEach((v,k)=>{if(!v)return;const x=k%W,y=(k/W)|0;s+=v===1?`<path d="M${x*Z} ${y*Z}H${x*Z+Z}" stroke="#7ae582" stroke-width="8" stroke-linecap="round"/>`:`<path d="M${x*Z+Z/2-6} ${y*Z-6}l12 12m0 -12l-12 12" stroke="#ff8fa3" stroke-width="3" stroke-linecap="round" opacity=".8"/>`});
      vt.forEach((v,k)=>{if(!v)return;const x=k%(W+1),y=(k/(W+1))|0;s+=v===1?`<path d="M${x*Z} ${y*Z}V${y*Z+Z}" stroke="#7ae582" stroke-width="8" stroke-linecap="round"/>`:`<path d="M${x*Z-6} ${y*Z+Z/2-6}l12 12m0 -12l-12 12" stroke="#ff8fa3" stroke-width="3" stroke-linecap="round" opacity=".8"/>`});
      q$('#ed').innerHTML=s;
      for(let i=0;i<W*H;i++)if(show[i]){const c=cellCnt(i),e=q$('#n'+i);e.setAttribute('fill',c===clue[i]?'#ffffff66':c>clue[i]?'#ff6f61':'#ffd166')}
      ui.moves(mv);ui.tip(n===0?'點兩個星點中間畫線，圍成一整圈；數字是那格被圍到的邊數':'')}
    function check(){draw();const deg=new Map(),add=(a)=>deg.set(a,(deg.get(a)||0)+1);let L=0;
      hz.forEach((v,k)=>{if(v!==1)return;const x=k%W,y=(k/W)|0;add(y*(W+1)+x);add(y*(W+1)+x+1);L++});
      vt.forEach((v,k)=>{if(v!==1)return;const x=k%(W+1),y=(k/(W+1))|0;add(y*(W+1)+x);add((y+1)*(W+1)+x);L++});
      if(!L||[...deg.values()].some(d=>d!==2))return;
      for(let i=0;i<W*H;i++)if(show[i]&&cellCnt(i)!==clue[i])return;
      const V=W+1,nbr=p=>{const x=p%V,y=(p/V)|0,o=[];if(x<W&&hz[y*W+x]===1)o.push(p+1);if(x>0&&hz[y*W+x-1]===1)o.push(p-1);if(y<H&&vt[y*V+x]===1)o.push(p+V);if(y>0&&vt[(y-1)*V+x]===1)o.push(p-V);return o};
      const s0=deg.keys().next().value;let prev=-1,cur=s0,c=0;do{const nx=nbr(cur).find(q=>q!==prev);prev=cur;cur=nx;c++}while(cur!==s0&&c<=L+2);
      if(c!==L){ui.tip('要連成「一整圈」才行，現在分成好幾圈了');return}
      won=true;winFx();JOY.pop('星環閉合！','#7ae582');ui.win(hints===0?3:2,`星環一共 ${L} 段`)}
    const edgeAt=(px,py)=>{const fx=px/Z,fy=py/Z,gx=Math.round(fx),gy=Math.round(fy),dx=Math.abs(fx-gx),dy=Math.abs(fy-gy);
      if(dy<dx){const x=Math.floor(fx),y=gy;if(x>=0&&x<W&&y>=0&&y<=H&&dy<.36)return['h',y*W+x]}else{const x=gx,y=Math.floor(fy);if(y>=0&&y<H&&x>=0&&x<=W&&dx<.36)return['v',y*(W+1)+x]}return null};
    const dotAt=(px,py)=>{const gx=Math.round(px/Z),gy=Math.round(py/Z);return gx>=0&&gy>=0&&gx<=W&&gy<=H&&Math.hypot(px/Z-gx,py/Z-gy)<.24?[gx,gy]:null};
    const setE=(a,b,val)=>{const [x1,y1]=a,[x2,y2]=b;if(y1===y2){hz[y1*W+Math.min(x1,x2)]=val}else vt[Math.min(y1,y2)*(W+1)+x1]=val};
    const getE=(a,b)=>{const [x1,y1]=a,[x2,y2]=b;return y1===y2?hz[y1*W+Math.min(x1,x2)]:vt[Math.min(y1,y2)*(W+1)+x1]};
    let drag=null;
    svg.addEventListener('pointerdown',e=>{if(won)return;e.preventDefault();const v=svgPt(svg,e),d=dotAt(v.x,v.y);try{svg.setPointerCapture(e.pointerId)}catch(_){}
      drag={d,mode:-1,moved:false,x:v.x,y:v.y}});
    svg.addEventListener('pointermove',e=>{if(!drag||won||!drag.d)return;const v=svgPt(svg,e),d=dotAt(v.x,v.y);if(!d||(d[0]===drag.d[0]&&d[1]===drag.d[1]))return;
      if(Math.abs(d[0]-drag.d[0])+Math.abs(d[1]-drag.d[1])!==1)return;if(!drag.moved){hist.push([hz.slice(),vt.slice()]);drag.moved=true}
      if(drag.mode<0)drag.mode=getE(drag.d,d)===1?0:1;setE(drag.d,d,drag.mode);drag.d=d;mv++;beep(drag.mode?620:360,.035);draw()});
    const up=e=>{if(!drag)return;const dd=drag;drag=null;if(won)return;if(dd.moved){check();return}const v=svgPt(svg,e),ed=edgeAt(v.x,v.y);if(!ed)return;
      hist.push([hz.slice(),vt.slice()]);const A=ed[0]==='h'?hz:vt;A[ed[1]]=(A[ed[1]]+1)%3;mv++;beep(A[ed[1]]===1?620:A[ed[1]]===2?300:420,.05);check()};
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',()=>drag=null);
    function fix(){let k=hz.findIndex((v,i)=>v===1&&!P.hz[i]);if(k>=0){hz[k]=0;return 1}k=vt.findIndex((v,i)=>v===1&&!P.vt[i]);if(k>=0){vt[k]=0;return 1}
      k=hz.findIndex((v,i)=>v!==1&&P.hz[i]);if(k>=0){hz[k]=1;return 1}k=vt.findIndex((v,i)=>v!==1&&P.vt[i]);if(k>=0){vt[k]=1;return 1}return 0}
    const X3=TOYG.loop(el,svg,()=>({W,H,clue,show,hz,vt,cnt:cellCnt,drag}));draw();
    return{undo(){if(won||!hist.length)return;[hz,vt]=hist.pop();mv++;beep(380);draw()},
      hint(){if(won)return;hist.push([hz.slice(),vt.slice()]);if(!fix()){hist.pop();return}hints++;beep(660,.12);check()},
      gift(){if(won)return'';hist.push([hz.slice(),vt.slice()]);let k=0;for(;k<4;k++)if(!fix())break;check();return k?`幫你畫好 ${k} 段星環`:''},destroy(){X3&&X3.destroy()}};
  }};

