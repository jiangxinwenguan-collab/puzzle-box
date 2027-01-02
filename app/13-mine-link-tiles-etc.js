/* ========== 遊戲：踩地雷 ========== */
const mnSize=n=>n<10?[6,8,6+Math.floor(n/3)]:n<30?[8,10,11+Math.floor((n-10)/3)]:n<60?[9,12,18+Math.floor((n-30)/5)]:n<150?[9,12,lvI(n,24,27,60,149)]:[10,14,lvI(n,31,37,150,299)];
function mnNb(W,H){return [...Array(W*H)].map((_,i)=>{const x=i%W,y=(i/W)|0,o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H)o.push(Y*W+X)}return o})}
function mnDeduce(L,st,f){
  const {NB,num,mine}=L,N=num.length;
  const open=i=>{const s=[i];while(s.length){const c=s.pop();if(st[c])continue;st[c]=1;if(!num[c])for(const j of NB[c])if(!st[j])s.push(j)}};
  if(f>=0)open(f);
  for(let prog=true;prog;){prog=false;const front=[];
    for(let i=0;i<N;i++)if(st[i]===1&&num[i]){const U=NB[i].filter(j=>!st[j]);if(!U.length)continue;const rem=num[i]-NB[i].filter(j=>st[j]===2).length;
      if(rem===0){U.forEach(open);prog=true}else if(rem===U.length){U.forEach(j=>st[j]=2);prog=true}else front.push([U,rem])}
    if(prog)continue;
    for(const [A,ra] of front){for(const [B,rb] of front){if(A.length>=B.length||!A.every(x=>B.includes(x)))continue;const diff=B.filter(x=>!A.includes(x)),rd=rb-ra;
      if(rd===0){diff.forEach(open);prog=true}else if(rd===diff.length){diff.forEach(j=>st[j]=2);prog=true}}if(prog)break}
  }
  for(let i=0;i<N;i++)if(!mine[i]&&st[i]!==1)return false;return true;
}
function mnGen(n0,f){const n=hardN(n0);
  const [W,H,M]=mnSize(n),NB=mnNb(W,H),N=W*H;let last;
  for(let a=0;a<600;a++){
    const r=rng(n0*9137+f*131+a*7+1),safe=new Set([f,...NB[f]]),mine=new Uint8Array(N);
    shuffle(r,[...Array(N).keys()].filter(i=>!safe.has(i))).slice(0,M).forEach(i=>mine[i]=1);
    last={W,H,M,NB,mine,num:[...Array(N)].map((_,i)=>NB[i].filter(j=>mine[j]).length)};
    if(mnDeduce(last,new Int8Array(N),f))return last;
  }
  return last;
}
const MNC=['','#4cc9f0','#8ac926','#ff6f61','#b388ff','#f8961e','#2ec4b6','#eaf4ff','#8fa6c4'];
const mines={id:'mine',name:'踩地雷',color:'#ff6f61',desc:'點格子挖開，數字代表周圍八格有幾顆地雷。長按或切換成「插旗」標記地雷。挖開所有安全的格子就過關，每關都能靠推理解開，不用猜。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#2c4570"/><rect x="8" y="38" width="30" height="30" fill="#16233a"/><text x="23" y="60" font-size="20" font-weight="800" text-anchor="middle" fill="#4cc9f0" font-family="system-ui">1</text><circle cx="52" cy="24" r="9" fill="#0a1322"/><path d="M52 11V37M39 24H65" stroke="#0a1322" stroke-width="3"/><path d="M46 46V62M46 46L58 51L46 56" fill="#ff6f61" stroke="#ff6f61" stroke-width="3" stroke-linejoin="round"/>',
  start(n0,el,ui){const n=hardN(n0);
    const [W,H,M]=mnSize(n),N=W*H,Z=100;let L=null,st=new Int8Array(N),flagMode=false,hints=0,won=false,dead=false,taps=0;const TRE=new Set(),treGot=new Set();
    // v18：第2章起星光護盾（誤踩一次地雷只會碎盾），第4章起藍水晶礦脈（挖到水晶自動掃描周圍 3×3）
    let shield=n0>=10?1:0;const CRY=new Set(),cryGot=new Set();
    let t='';for(let i=0;i<N;i++){const x=i%W*Z,y=Math.floor(i/W)*Z;t+=`<g id="m${i}" transform="translate(${x} ${y})"><rect x="4" y="4" width="92" height="92" rx="14"/><text x="50" y="54" text-anchor="middle" dominant-baseline="middle" font-size="56" font-weight="800"></text></g>`}
    el.innerHTML=`<div class="bk" style="gap:10px"><button class="mnf" style="min-height:42px;padding:0 22px;border-radius:999px;background:var(--ucard);box-shadow:0 0 0 1px #2c4570 inset;font-weight:700"></button><svg class="board" style="flex:1;min-height:0" viewBox="-6 -6 ${W*Z+12} ${H*Z+12}" preserveAspectRatio="xMidYMid meet">${t}</svg></div>`;
    const svg=el.querySelector('svg'),fb=el.querySelector('.mnf');const X3=TOYG.mine(el,svg,()=>({W,H,st,L,TRE,CRY}));
    fb.onclick=()=>{flagMode=!flagMode;beep(500,0.04);draw()};
    function draw(){
      let fl=0;
      for(let i=0;i<N;i++){const g=svg.querySelector('#m'+i),r=g.firstChild,tx=g.lastChild;
        g.classList.toggle('cry',CRY.has(i)&&st[i]===1);
        if(st[i]===1){r.setAttribute('fill',TRE.has(i)?'#4a3a10':CRY.has(i)?'#16406a':'#14213a');tx.textContent=L.num[i]||'';tx.setAttribute('fill',MNC[L.num[i]]);
          if(TRE.has(i)&&!treGot.has(i)){treGot.add(i);JOY.sparkEl(g,'#ffc93c',treGot.size);if(treGot.size===TRE.size&&!won)JOY.pop('寶藏全挖到！','#ffc93c','三個金色寶藏格')}}
        else if(st[i]===4){r.setAttribute('fill','#7a1f2a');tx.textContent='✹';tx.setAttribute('fill','#fff')}
        else{r.setAttribute('fill','#33507a');if(st[i]===3){fl++;tx.textContent='⚑';tx.setAttribute('fill','#ff6f61')}else tx.textContent=''}}
      fb.textContent=flagMode?'⚑ 插旗模式（點我切回挖開）':'⛏ 挖開模式（點我切成插旗）';fb.style.color=flagMode?'#ff6f61':'';
      ui.moves(taps);ui.tip(`地雷 ${M} 顆・已插旗 ${fl}${shield?'・🛡 護盾 1':''}${n===0&&!L?'・先隨便點一格開始':''}`);
    }
    function open(i){const s=[i];while(s.length){const c=s.pop();if(st[c]===1||st[c]===3)continue;st[c]=1;if(!L.num[c])for(const j of L.NB[c])if(st[j]!==1&&st[j]!==3)s.push(j)}}
    function tap(i,flag){
      if(won||dead)return;
      if(flag||flagMode){if(st[i]===1)return;st[i]=st[i]===3?0:3;beep(st[i]?620:420,0.05);draw();return}
      if(st[i]===3)return;
      if(!L){L=mnGen(n0,i);shuffle(Math.random,[...Array(N).keys()].filter(k=>!L.mine[k]&&L.num[k])).slice(0,3).forEach(k=>TRE.add(k));
        if(n0>=30)shuffle(Math.random,[...Array(N).keys()].filter(k=>!L.mine[k]&&L.num[k]&&!TRE.has(k)&&k!==i)).slice(0,2).forEach(k=>CRY.add(k))}
      const before=st.filter(v=>v===1).length;
      let todo=[i];
      if(st[i]===1){if(!L.num[i])return;const nb=L.NB[i];if(nb.filter(j=>st[j]===3).length!==L.num[i])return;todo=nb.filter(j=>st[j]===0);if(!todo.length)return}
      taps++;
      for(const j of todo){if(L.mine[j]&&shield){shield=0;st[j]=3;JOY.sparkEl(svg.querySelector('#m'+j),'#38bdf8',1);JOY.pop('星光護盾碎了！','#38bdf8','擋下一次地雷，還幫你插了旗');beep(300,0.3,'sine',0.06);continue}
        if(L.mine[j]){dead=true;for(let k=0;k<N;k++)if(L.mine[k]&&st[k]!==3)st[k]=4;draw();ui.lose('踩到地雷了','先找出「一定安全」的格子再挖，數字周圍的地雷數可以推理出來。');return}open(j)}
      for(const c0 of CRY){if(st[c0]===1&&!cryGot.has(c0)){cryGot.add(c0);let k2=0;for(const j of L.NB[c0]){if(L.mine[j]){if(st[j]!==3){st[j]=3;k2++}}else if(st[j]!==1)open(j)}JOY.sparkEl(svg.querySelector('#m'+c0),'#38bdf8',2);JOY.pop('藍水晶雷達！','#38bdf8','自動掃描周圍一圈')}}
      beep(560+Math.random()*80,0.05);
      if(st.filter(v=>v===1).length-before>=15&&before>0)JOY.pop('大豐收！','#8ac926','一口氣挖開一大片');
      draw();
      let c=0;for(let k=0;k<N;k++)if(st[k]===1)c++;
      if(c===N-M){won=true;for(let k=0;k<N;k++)if(L.mine[k])st[k]=3;draw();winFx();ui.win(hints<3?3:2,hints?`用了 ${hints} 次提示`:'完全靠推理過關！')}
    }
    let timer=0,longed=false,sx=0,sy=0,cell=-1;
    const cellAt=e=>{const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);return x<0||y<0||x>=W||y>=H?-1:y*W+x};
    svg.addEventListener('contextmenu',e=>e.preventDefault());
    svg.addEventListener('pointerdown',e=>{cell=cellAt(e);sx=e.clientX;sy=e.clientY;longed=false;clearTimeout(timer);if(cell<0)return;
      timer=setTimeout(()=>{longed=true;tap(cell,true)},420);e.preventDefault()});
    svg.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>12)clearTimeout(timer)});
    svg.addEventListener('pointerup',()=>{clearTimeout(timer);if(!longed&&cell>=0)tap(cell,false);cell=-1});
    svg.addEventListener('pointercancel',()=>{clearTimeout(timer);cell=-1});
    draw();
    return{destroy(){X3&&X3.destroy();clearTimeout(timer)},
      gift(){if(won||dead||!L)return'';const c=[...Array(N).keys()].filter(i=>L.mine[i]&&st[i]!==3&&L.NB[i].some(j=>st[j]===1)).slice(0,3);if(!c.length)return'';
        c.forEach(i=>st[i]=3);draw();return`探測器幫你插好 ${c.length} 支旗`},
      hint(){
      if(won||dead)return;
      if(!L){hints++;const f=flagMode;flagMode=false;tap(Math.floor(H/2)*W+Math.floor(W/2));flagMode=f;return}
      const k=new Int8Array(N);for(let i=0;i<N;i++)k[i]=st[i]===1?1:0;mnDeduce(L,k,-1);
      let c=[...Array(N).keys()].filter(i=>k[i]===1&&st[i]!==1);
      if(!c.length)c=[...Array(N).keys()].filter(i=>st[i]!==1&&!L.mine[i]&&L.NB[i].some(j=>st[j]===1));
      if(!c.length)return;
      const i=c[0];if(st[i]===3)st[i]=0;hints++;const f=flagMode;flagMode=false;tap(i);flagMode=f}};
  }};

/* ========== 遊戲：數字連線 ========== */
function nlGen(n0){const n=hardN(n0);
  const S=n<6?5:n<18?6:n<32?7:n<46?8:n<130?9:n<220?10:11,r=rng(n0*2203+77),N=S*S;
  const nbr=i=>{const x=i%S,y=(i/S)|0,o=[];if(x)o.push(i-1);if(x<S-1)o.push(i+1);if(y)o.push(i-S);if(y<S-1)o.push(i+S);return o};
  let path=[];for(let y=0;y<S;y++)for(let x=0;x<S;x++)path.push(y*S+(y%2?S-1-x:x));
  for(let it=0;it<N*30;it++){if(r()<0.5)path.reverse();const e=path[N-1],pv=path[N-2],c=pick(r,nbr(e).filter(v=>v!==pv)),k=path.indexOf(c);path=path.slice(0,k+1).concat(path.slice(k+1).reverse())}
  const K=S===5?4+(n0%2):S===6?5+(n0%2):S===7?6+(n0%3>0):S===8?8:S;
  const len=Array(K).fill(3);for(let k=3*K;k<N;k++)len[Math.floor(r()*K)]++;
  const paths=[];let o=0;for(const l of len){paths.push(path.slice(o,o+l));o+=l}
  return{S,paths};
}
// 紅黃藍綠紫白橘黑粉棕青：用畫面實際顏色挑的（含紅綠色弱模擬），前 8 色最好分
const NLC=['#cf293f','#fff700','#4086ff','#3cc983','#7800c1','#ffffff','#ed7f03','#292929','#f980b9','#6f3c0b','#00d7f6'];
const numlink={id:'link',name:'數字連線',color:'#b388ff',desc:'從一個圓點拖到另一個同數字、同顏色的圓點，把每一對都連起來。線不能交叉，而且要把所有格子都填滿才算過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M20 20H56V32" stroke="#b388ff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 56H44V44" stroke="#ffd166" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g font-size="11" font-weight="800" text-anchor="middle" font-family="system-ui"><circle cx="20" cy="20" r="9" fill="#b388ff"/><circle cx="56" cy="32" r="9" fill="#b388ff"/><circle cx="20" cy="56" r="9" fill="#ffd166"/><circle cx="44" cy="44" r="9" fill="#ffd166"/></g>',
  start(n0,el,ui){const n=hardN(n0);
    const {S,paths:sol}=nlGen(n0),K=sol.length,N=S*S,Z=100;
    const endC=new Array(N).fill(-1);sol.forEach((p,c)=>{endC[p[0]]=c;endC[p[p.length-1]]=c});
    let cur=sol.map(()=>[]),act=-1,strokes=0,hints=0,won=false,hist=[];
    const adj=(a,b)=>(Math.abs(a-b)===1&&Math.floor(a/S)===Math.floor(b/S))||Math.abs(a-b)===S;
    // v18：第2章起中繼星站（同色的線一定要經過它），第4章起立體天橋（兩條線可以在天橋上一橫一直交叉）
    const rl=rng(n0*919+5),RELAY={},BR=new Set();
    if(n0>=10){const c=[];sol.forEach((p,ci)=>{for(let q=1;q<p.length-1;q++)c.push([p[q],ci])});shuffle(rl,c).slice(0,Math.min(4,2+Math.floor((n-10)/15))).forEach(([i,ci])=>RELAY[i]=ci)}
    if(n0>=30){const c=[];sol.forEach(p=>{for(let q=1;q<p.length-1;q++)if(p[q]-p[q-1]===p[q+1]-p[q]&&RELAY[p[q]]===undefined)c.push(p[q])});shuffle(rl,c).slice(0,n<45?1:2).forEach(i=>BR.add(i))}
    const axis=(p,i)=>{const k=p.indexOf(i);if(k<0)return-1;const o=k>0?p[k-1]:p[k+1];return o===undefined?-1:Math.abs(o-i)===1?0:1};
    const done=c=>{const p=cur[c];return p.length>1&&endC[p[0]]===c&&endC[p[p.length-1]]===c&&Object.keys(RELAY).every(i=>RELAY[i]!==c||p.includes(+i))};
    // 星星屬於哪一號：'ok' 本號線走過、'bad' 被別號線走過、'miss' 本號兩頭接好了卻沒經過
    const linked=c=>{const p=cur[c];return p.length>1&&endC[p[0]]===c&&endC[p[p.length-1]]===c};
    const star=i=>{const k=RELAY[i];return cur[k].includes(+i)?'ok':cur.some(p=>p.includes(+i))?'bad':linked(k)?'miss':''};
    // 沒過關的原因（沒有問題回空字串）
    const why=own=>{const at=s=>Object.keys(RELAY).find(i=>star(i)===s);let i=at('bad');
      if(i!==undefined)return`${RELAY[i]+1} 號星星要給 ${RELAY[i]+1} 號線走（現在是 ${own[i]+1} 號）`;
      if((i=at('miss'))!==undefined)return`${RELAY[i]+1} 號線要經過 ${RELAY[i]+1} 號星星`;
      const left=own.filter(v=>v<0).length,c=cur.findIndex((_,c)=>!linked(c));
      if(!left&&c>=0)return`${c+1} 號線還沒接到另一個 ${c+1}`;
      return left&&c<0&&cur.every((_,c)=>done(c))?`都連好了，還有 ${left} 格沒填滿`:''};
    // 第一次遇到星星、天橋時說明一次（第 11、31 關另有「本章新機關」卡，不重複跳）
    const tell=(key,has,ch,title,msg)=>{let m={};try{m=JSON.parse(localStorage.getItem('puzzlebox.linkseen'))||{}}catch(_){}
      if(!has||m[key])return;const mark=()=>{m[key]=1;try{localStorage.setItem('puzzlebox.linkseen',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('puzzlebox.linkseen'))||{},{[key]:1})))}catch(_){}};
      if(n0===ch*10){mark();return}
      timers.push(setTimeout(()=>{if(el.isConnected&&svg.isConnected){mark();JOY.note(title,msg,numlink.color,'規則說明')}},700))};
    const timers=[];
    let t='';for(let i=0;i<N;i++)t+=`<rect class="tile" id="q${i}" x="${i%S*Z+3}" y="${Math.floor(i/S)*Z+3}" width="94" height="94" rx="12"/>`;
    t+=[...BR].map(i=>`<g class="brg" transform="translate(${i%S*Z+50} ${Math.floor(i/S)*Z+50})"><rect x="-44" y="-44" width="88" height="88" rx="14"/><path d="M-44 -18H44M-44 18H44"/></g>`).join('');
    t+=sol.map((_,c)=>`<polyline id="l${c}" fill="none" stroke="${NLC[c]}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    t+=sol.map((p,c)=>[p[0],p[p.length-1]].map(i=>`<circle cx="${i%S*Z+50}" cy="${Math.floor(i/S)*Z+50}" r="34" fill="${NLC[c]}" stroke="#0a1322" stroke-width="4"/><text x="${i%S*Z+50}" y="${Math.floor(i/S)*Z+53}" text-anchor="middle" dominant-baseline="middle" font-size="36" font-weight="800" fill="#0a1322" stroke="#fff" stroke-width="6" paint-order="stroke">${c+1}</text>`).join('')).join('');
    t+=Object.keys(RELAY).map(i=>`<path class="rly" id="ry${i}" d="M0 -26L7.6 -10.5L24.7 -8L12.4 4L15.3 21L0 13L-15.3 21L-12.4 4L-24.7 -8L-7.6 -10.5Z" transform="translate(${i%S*Z+50} ${Math.floor(i/S)*Z+50})" fill="#fff" stroke="${NLC[RELAY[i]]}" stroke-width="7"/><text x="${i%S*Z+50}" y="${Math.floor(i/S)*Z+54}" text-anchor="middle" dominant-baseline="middle" font-size="24" font-weight="800" fill="#0a1322" stroke="#fff" stroke-width="5" paint-order="stroke">${RELAY[i]+1}</text>`).join('');
    el.innerHTML=`<svg class="board" viewBox="-6 -6 ${S*Z+12} ${S*Z+12}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q=s=>svg.querySelector(s),ctr=i=>`${i%S*Z+50},${Math.floor(i/S)*Z+50}`;const X3=TOYG.link(el,svg,()=>({S,cur,sol,RELAY,BR,act,done,star}));
    tell('star',Object.keys(RELAY).length,1,'星星有主人','星星上寫幾號，就一定要讓幾號線走過它。別號的線走過去不算，格子填滿也不能過關。');
    tell('bridge',BR.size,3,'立體天橋','天橋格上，兩條線可以一橫一直交叉通過；線在天橋上只能直直走。');
    function draw(){const own=new Array(N).fill(-1);cur.forEach((p,c)=>p.forEach(i=>own[i]=c));
      for(let i=0;i<N;i++)q('#q'+i).style.fill=own[i]>=0?`color-mix(in srgb,${NLC[own[i]]} 26%,#1f3150)`:'';
      cur.forEach((p,c)=>q('#l'+c).setAttribute('points',p.map(ctr).join(' ')));
      for(const i in RELAY){const e=q('#ry'+i);if(e)e.classList.toggle('on',cur[RELAY[i]].includes(+i))}
      const f=own.filter(v=>v>=0).length,w=why(own);ui.moves(strokes);ui.tip(w||(n===0?'從圓點拖到同數字的圓點，把格子都填滿。':`已連好 ${cur.filter((_,c)=>done(c)).length} / ${K} 對・格子 ${Math.round(f/N*100)}%`));
      $('tip').classList.toggle('warn',!!w);
      return own}
    function check(){const own=draw();if(!won&&cur.every((_,c)=>done(c))&&own.every(v=>v>=0)){won=true;winFx();ui.win(starBy(strokes,K,hints),`畫了 ${strokes} 筆，共 ${K} 對`)}}
    const cellAt=e=>{const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);return x<0||y<0||x>=S||y>=S?-1:y*S+x};
    const snap=()=>hist.push(cur.map(p=>p.slice()));
    svg.addEventListener('pointerdown',e=>{if(won)return;const i=cellAt(e);if(i<0)return;e.preventDefault();
      if(endC[i]>=0){snap();act=endC[i];cur[act]=[i];strokes++}
      else{const c=cur.findIndex(p=>p.includes(i));if(c<0)return;snap();act=c;cur[c]=cur[c].slice(0,cur[c].indexOf(i)+1);strokes++}
      try{svg.setPointerCapture(e.pointerId)}catch(_){}beep(480,0.04);draw()});
    svg.addEventListener('pointermove',e=>{if(act<0||won)return;const i=cellAt(e);if(i<0)return;const p=cur[act],tail=p[p.length-1];if(i===tail||!adj(i,tail))return;
      const k=p.indexOf(i);if(k>=0){cur[act]=p.slice(0,k+1);draw();return}
      if(done(act))return;
      if(endC[i]>=0&&endC[i]!==act)return;
      if(BR.has(tail)&&p.length>1&&i-tail!==tail-p[p.length-2]){beep(160,0.04,'sine',0.04);return}
      const ax=Math.abs(i-tail)===1?0:1;
      cur.forEach((pp,o)=>{if(o===act||!pp.includes(i))return;if(BR.has(i)&&axis(pp,i)!==ax&&axis(pp,i)>=0)return;cur[o]=pp.slice(0,pp.indexOf(i))});
      p.push(i);beep(endC[i]===act?880:420+p.length*12,endC[i]===act?0.1:0.035);draw()});
    let chain=0;const dn=new Set();
    const up=()=>{if(act<0)return;const c=act;act=-1;
      if(done(c)&&!dn.has(c)){dn.add(c);chain++;[cur[c][0],cur[c][cur[c].length-1]].forEach((i,k)=>JOY.spark(...(()=>{const r=svg.getBoundingClientRect(),m=svg.getScreenCTM();const pt=new DOMPoint(i%S*Z+50,Math.floor(i/S)*Z+50).matrixTransform(m);return[pt.x,pt.y]})(),NLC[c],dn.size+k));
        if(chain===3&&!won){JOY.bonus('一筆一對');JOY.pop('連線高手！','#b388ff','連續 3 筆都一次連好')}}
      else if(!done(c))chain=0;
      cur.forEach((_,k)=>{if(!done(k))dn.delete(k)});check()};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    draw();
    return{undo(){if(won||!hist.length)return;cur=hist.pop();beep(380);draw()},
      hint(){if(won)return;const c=sol.findIndex((p,c)=>!(done(c)&&cur[c].length===p.length&&cur[c].every((v,k)=>v===p[k]||v===p[p.length-1-k])));if(c<0)return;
        snap();cur[c]=sol[c].slice();const set=new Set(sol[c]);cur.forEach((p,o)=>{if(o===c)return;const k=p.findIndex(v=>set.has(v));if(k>=0)cur[o]=p.slice(0,k)});
        hints++;beep(660,0.12);check()},
      gift(){if(won)return'';const c=sol.findIndex((p,c)=>!done(c));if(c<0)return'';snap();cur[c]=sol[c].slice();const set=new Set(sol[c]);cur.forEach((p,o)=>{if(o===c)return;const k=p.findIndex(v=>set.has(v));if(k>=0)cur[o]=p.slice(0,k)});check();return`自動連好第 ${c+1} 對`},destroy(){timers.forEach(clearTimeout);$('tip').classList.remove('warn');X3&&X3.destroy()}};
  }};

/* ========== 遊戲：滑動拼圖 ========== */
function tlGen(n0){const n=hardN(n0);
  const N=n<15?3:n<40?4:5,len=N===3?8+Math.floor(n*1.4):N===4?16+(n-15):Math.min(30+(n-40),160),r=rng(n0*4441+13);
  let b=Array.from({length:N*N},(_,i)=>(i+1)%(N*N)),e=N*N-1,prev=-1,par=0;const seen=new Set([b.join()]);
  for(let t=0;par<len&&t<len*30;t++){
    const opts=[e-N,e+N,e%N?e-1:-1,e%N<N-1?e+1:-1].filter(j=>j>=0&&j<N*N&&j!==prev),j=pick(r,opts),nb=b.slice();nb[e]=nb[j];nb[j]=0;
    const k=nb.join();if(seen.has(k))continue;seen.add(k);b=nb;prev=e;e=j;par++}
  return{N,b,par};
}
function tlSolve(b0,N,cap){
  const h=s=>{let d=0;for(let i=0;i<s.length;i++){const v=s[i];if(v){const t=v-1;d+=Math.abs(t%N-i%N)+Math.abs(((t/N)|0)-((i/N)|0))}}return d};
  const w=N===3?1:2,heap=[],push=x=>{heap.push(x);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},
    popH=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  const seen=new Set([b0.join()]);push([w*h(b0),0,b0,b0.indexOf(0),-1]);
  for(let it=0;heap.length&&it<cap;it++){const [,g,s,e,first]=popH();if(h(s)===0)return first;
    for(const j of [e-N,e+N,e%N?e-1:-1,e%N<N-1?e+1:-1]){if(j<0||j>=N*N)continue;const ns=s.slice();ns[e]=ns[j];ns[j]=0;const k=ns.join();if(seen.has(k))continue;seen.add(k);push([g+1+w*h(ns),g+1,ns,j,first<0?j:first])}}
  return -1;
}
const TLC=['#4cc9f0','#8ac926','#ffd166','#f8961e','#ff6f61'];
const tiles={id:'tiles',name:'滑動拼圖',color:'#2ec4b6',desc:'點空格同一排或同一列的方塊，它就會往空格滑過去。把數字排回 1、2、3…的順序，空格留在右下角。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#0a1322"/><g font-size="14" font-weight="800" text-anchor="middle" font-family="system-ui" fill="#0a1322"><rect x="12" y="12" width="16" height="16" rx="3" fill="#4cc9f0"/><text x="20" y="25">1</text><rect x="30" y="12" width="16" height="16" rx="3" fill="#4cc9f0"/><text x="38" y="25">2</text><rect x="48" y="12" width="16" height="16" rx="3" fill="#4cc9f0"/><text x="56" y="25">3</text><rect x="12" y="30" width="16" height="16" rx="3" fill="#8ac926"/><text x="20" y="43">4</text><rect x="30" y="30" width="16" height="16" rx="3" fill="#8ac926"/><text x="38" y="43">5</text><rect x="48" y="48" width="16" height="16" rx="3" fill="#ffd166"/><text x="56" y="61">8</text><rect x="12" y="48" width="16" height="16" rx="3" fill="#ffd166"/><text x="20" y="61">7</text></g>',
  start(n0,el,ui){const n=hardN(n0);
    const T=tlGen(n0),{N}=T,Z=100;let b=T.b.slice(),moves=0,hints=0,won=false,hist=[];
    // v18：第2章起星砂連線（橫排出現連續三個數字就收集星砂，集滿 3 顆自動歸位 3 步），第4章起星座鎖列（排好的上排會鎖住，不怕弄亂）
    const DUST=n0>=10,LOCK=n0>=30;let dust=0;const trip=new Set();const locked=new Set();
    let t='';for(let i=0;i<N*N;i++)t+=`<rect x="${i%N*Z+3}" y="${Math.floor(i/N)*Z+3}" width="94" height="94" rx="14" fill="#0a1322"/>`;
    for(let v=1;v<N*N;v++)t+=`<g class="sbm tl" id="v${v}"><rect x="5" y="5" width="90" height="90" rx="14" fill="${TLC[Math.floor((v-1)/N)%5]}"/><text x="50" y="54" text-anchor="middle" dominant-baseline="middle" font-size="${N===5?44:50}" font-weight="800" fill="#0a1322">${v}</text></g>`;
    el.innerHTML=`<svg class="board" viewBox="-6 -6 ${N*Z+12} ${N*Z+12}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,X3=TOYG.tiles(el,svg,()=>({b,N,locked}));
    function draw(){b.forEach((v,i)=>{if(v){const g=svg.querySelector('#v'+v);g.style.transform=`translate(${i%N*Z}px,${Math.floor(i/N)*Z}px)`;g.classList.toggle('on',v===i+1)}});
      ui.moves(moves);ui.tip(n===0?'點空格旁邊的方塊讓它滑動，排回 1 到 8。':'')}
    function slide(i){const e=b.indexOf(0),ex=e%N,ey=(e/N)|0,x=i%N,y=(i/N)|0;if(i===e||(x!==ex&&y!==ey))return false;
      const st=x===ex?(y>ey?N:-N):(x>ex?1:-1);
      if(LOCK&&!slide.force){for(let c=e+st;;c+=st){if(locked.has(Math.floor(c/N))){beep(140,0.06,'sine',0.05);ui.tip('金色的排已經鎖好了，不用再動它。');return false}if(c===i)break}}
      hist.push(b.slice());let c=e;while(c!==i){const nx=c+st;b[c]=b[nx];b[nx]=0;c=nx;moves++}return true}
    const rowOk=new Set();
    function after(){draw();
      if(LOCK)for(let y=0;y<N-2;y++){const ok=[...Array(N)].every((_,x)=>b[y*N+x]===y*N+x+1)&&(y===0||locked.has(y-1));if(ok&&!locked.has(y)){locked.add(y);for(let x=0;x<N;x++)svg.querySelector('#v'+(y*N+x+1)).classList.add('lk')}if(!ok&&locked.has(y)){locked.delete(y);for(let x=0;x<N;x++)svg.querySelector('#v'+(y*N+x+1)).classList.remove('lk')}}
      if(DUST&&moves){for(let y=0;y<N;y++)for(let x=0;x+2<N;x++){const a=b[y*N+x],c=b[y*N+x+1],d=b[y*N+x+2];if(a&&c===a+1&&d===a+2&&!trip.has(a)&&!(a===y*N+x+1)){trip.add(a);dust++;[a,c,d].forEach((v,q)=>JOY.sparkEl(svg.querySelector('#v'+v),'#ffd98a',q));
        if(dust>=3){dust=0;JOY.pop('星砂集滿！','#ffd98a','星象歸位：自動走 3 步');setTimeout(()=>{for(let q=0;q<3&&!won;q++){const j=tlSolve(b,N,N===3?60000:120000);if(j<0)break;slide.force=1;slide(j);slide.force=0;after()}},500)}else JOY.pop(`星砂 ${dust}/3`,'#ffd98a',`${a}-${a+1}-${a+2} 連成一排`)}}}
      for(let y=0;y<N-1;y++){const ok=[...Array(N)].every((_,x)=>b[y*N+x]===y*N+x+1);if(ok&&!rowOk.has(y)){rowOk.add(y);for(let x=0;x<N;x++)JOY.sparkEl(svg.querySelector('#v'+(y*N+x+1)),TLC[y%5],x);if(moves)JOY.pop(`第 ${y+1} 排排好了！`,TLC[y%5])}else if(!ok)rowOk.delete(y)}
      if(b.every((v,i)=>v===(i+1)%(N*N))){won=true;winFx();ui.win(starBy(moves,T.par,hints),`用了 ${moves} 步`)}}
    svg.addEventListener('click',e=>{if(won)return;const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);if(x<0||y<0||x>=N||y>=N)return;if(slide(y*N+x)){beep(440+Math.random()*80,0.05);after()}});
    draw();
    return{undo(){if(won||!hist.length)return;b=hist.pop();moves++;beep(380);after()},
      hint(){if(won)return;const j=tlSolve(b,N,N===3?60000:120000);if(j<0)return;hints++;slide.force=1;slide(j);slide.force=0;beep(660,0.12);after()},
      gift(){if(won)return'';let k=0;for(;k<4;k++){const j=tlSolve(b,N,N===3?60000:120000);if(j<0)break;slide.force=1;slide(j);slide.force=0;after();if(won)break}return k?`小精靈幫你走了 ${k} 步`:''},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 螺絲分色／排隊上車 共用：箱子佇列 ========== */
const JC=['#ff6f61','#ffd166','#4cc9f0','#8ac926','#b388ff','#ff9fd2','#f8961e'];
function jamRefill(s,T,act){while(s.A.length<act&&s.next<T)s.A.push(s.next++)}
function jamNew(boxes,act){const s={fill:boxes.map(()=>0),next:0,A:[],buf:[],peak:0};jamRefill(s,boxes.length,act);return s}
function jamTake(s,boxes,c,cap,act,buf){
  const b=s.A.find(b=>boxes[b]===c&&s.fill[b]<cap);
  if(b!==undefined)s.fill[b]++;else{if(s.buf.length>=buf)return false;s.buf.push(c);s.peak=Math.max(s.peak,s.buf.length)}
  for(let ch=true;ch;){ch=false;for(const b of s.A.slice()){for(let k=s.buf.length-1;k>=0&&s.fill[b]<cap;k--)if(s.buf[k]===boxes[b]){s.buf.splice(k,1);s.fill[b]++;ch=true}
    if(s.fill[b]>=cap){s.A.splice(s.A.indexOf(b),1);jamRefill(s,boxes.length,act);ch=true}}}
  return true;
}
function jamPlan(r,order,K,act,buf,swaps,win,lim){
  const T=order.length/3,boxes=[];for(let t=0;t<T;t++){let c;do c=Math.floor(r()*K);while(K>1&&t&&c===boxes[t-1]);boxes.push(c)}
  const col={};order.forEach((id,i)=>col[id]=boxes[(i/3)|0]);
  const sim=()=>{const s=jamNew(boxes,act);for(const id of order)if(!jamTake(s,boxes,col[id],3,act,buf))return-1;return s.peak};
  for(let k=0;k<swaps;k++){const i=Math.floor(r()*order.length),j=Math.min(order.length-1,i+1+Math.floor(r()*win)),a=order[i],b=order[j];if(col[a]===col[b])continue;
    [col[a],col[b]]=[col[b],col[a]];const pk=sim();if(pk<0||pk>lim)[col[a],col[b]]=[col[b],col[a]]}
  return{boxes,col,peak:sim()};
}
const jamStars=(peak,ref,h)=>peak<=ref+1&&h<3?3:2;
const screwHead=(x,y,c,r=19)=>`<g transform="translate(${x} ${y})"><circle cy="3" r="${r+1}" fill="#000" opacity=".35"/><circle r="${r}" fill="${c}" stroke="${shade(c,-.6)}" stroke-width="3"/><circle r="${r*.66}" fill="none" stroke="${shade(c,-.35)}" stroke-width="2" opacity=".7"/><circle r="${r}" fill="url(#gGloss)"/><circle r="${r*.56}" fill="#fff" opacity=".75"/>${glySvg(c,r/19*.95)}</g>`;

/* ========== 遊戲：立體拆螺絲（3D，取代舊的平面螺絲分色；id 仍是 screw） ==========
   玩法對照 3D 拆螺絲類原作：拖曳 360 度旋轉物件，點螺絲把它拆下來；螺絲往外拔的路被別的零件擋住就拆不了；
   顏色對上方箱子就裝進去，不對就進暫存格，暫存格滿了就輸；零件的螺絲拆光就掉下去，露出裡面一層。
   物件由程式組裝（30 種物件 × 隨機尺寸、配色、層數），關卡無限，每關一個種子。 */
const S3SAVE='puzzlebox.screw3d';
const s3Load=()=>{try{return Object.assign({lv:0,done:0,col:{},best:0},JSON.parse(localStorage.getItem(S3SAVE)||'{}'))}catch(e){return{lv:0,done:0,col:{},best:0}}};
/* 目前進度（已過幾關）。v140～v195 過關時把難度換算後的關卡（hardN）存進 lv，會從第 50 關跳到第 75 關；
   改存新欄位 at（雲端合併是數字取大，改小 lv 會被舊備份蓋回來）。舊的 lv 只拿來推算：有被跳過的關就接回第一個沒過的關 */
const s3At=s=>{const b=best(screws),L=s.lv|0;let g=0;while(g<L&&b[g]!==undefined)g++;
  if(g<7)g=L;/* 前 6 關不會跳，缺紀錄就照舊進度 */
  if(L>7&&b[L-1]===undefined)for(let m=6;m<L-1;m++)if(b[m]!==undefined&&hardN(m,1.6)+1===L){g=Math.min(g,m+1);break}
  return Math.max(s.at|0,g)};
const s3Save=s=>{try{localStorage.setItem(S3SAVE,JSON.stringify(s))}catch(e){}};
const S3=(()=>{const S3={};
  /* ---- 向量與矩陣（column-major） ---- */
  const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
    dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
    len:a=>Math.hypot(a[0],a[1],a[2]),nrm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
  const M={
    id(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},
    mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
    T(x,y,z){const m=M.id();m[12]=x;m[13]=y;m[14]=z;return m},
    S(x,y,z){const m=M.id();m[0]=x;m[5]=y===undefined?x:y;m[10]=z===undefined?x:z;return m},
    R(ax,a){const [x,y,z]=V.nrm(ax),c=Math.cos(a),s=Math.sin(a),t=1-c,m=M.id();
      m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m},
    P(fov,asp,n,f){const t=1/Math.tan(fov/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m},
    xp(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]},
    xv(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]},
    /* 法向量矩陣：左上 3x3 的反轉置 */
    nm(m){const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10],A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,det=a*A+b*B+c*C||1;
      return[A/det,B/det,C/det,-(b*i-c*h)/det,(a*i-c*g)/det,-(a*h-b*g)/det,(b*f-c*e)/det,-(a*f-c*d)/det,(a*e-b*d)/det]},
    /* 由多個變換串起來：chain(T,R,S) = T*R*S */
    ch(...ms){return ms.reduce((a,b)=>M.mul(a,b))}
  };
  const xn=(q,n)=>V.nrm([q[0]*n[0]+q[1]*n[1]+q[2]*n[2],q[3]*n[0]+q[4]*n[1]+q[5]*n[2],q[6]*n[0]+q[7]*n[1]+q[8]*n[2]]);
  const rgb=h=>{const v=parseInt(h.slice(1),16);return[(v>>16)/255,(v>>8&255)/255,(v&255)/255]};
  const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return'#'+A.map((x,i)=>Math.round((x+(B[i]-x)*t)*255).toString(16).padStart(2,'0')).join('')};
  const hsl=(h,s,l)=>{h=((h%360)+360)%360;s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
    return'#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};

  /* ---- 零件：三角形（位置、法向、顏色）＋可鎖螺絲的錨點 ---- */
  let DEN=0;/* 錨點加密：高關卡同一面可以鎖更多顆螺絲 */
  function Part(tag,lay){return{tag,lay:lay||0,P:[],N:[],C:[],A:[]}}
  function put(pt,m,P,N,col,q){q=q||M.nm(m);const c=rgb(col);
    for(let i=0;i<P.length;i+=3){const p=M.xp(m,[P[i],P[i+1],P[i+2]]),n=xn(q,[N[i],N[i+1],N[i+2]]);pt.P.push(p[0],p[1],p[2]);pt.N.push(n[0],n[1],n[2]);pt.C.push(c[0],c[1],c[2])}}
  function anchor(pt,m,p,n,q){q=q||M.nm(m);pt.A.push({p:M.xp(m,p),n:xn(q,n)})}
  /* 參數曲面實心片：f(u,v,r) 由內 r0 到外 r1，自動產生外、內、四邊 */
  function patch(pt,m,f,u0,u1,v0,v1,r0,r1,nu,nv,col,anc,colIn){
    const q=M.nm(m),P=[],N=[],PI=[],NI=[],SP=[],SN=[];
    const nrmAt=(u,v)=>{const du=(u1-u0)*1e-3||1e-4,dv=(v1-v0)*1e-3||1e-4;let n=V.cross(V.sub(f(u+du,v,r1),f(u-du,v,r1)),V.sub(f(u,v+dv,r1),f(u,v-dv,r1)));
      const o=V.sub(f(u,v,r1),f(u,v,r0));if(V.len(n)<1e-9)n=o;if(V.dot(n,o)<0)n=V.mul(n,-1);return V.nrm(n)};
    const g=[],gi=[],gn=[];for(let i=0;i<=nu;i++){g[i]=[];gi[i]=[];gn[i]=[];for(let j=0;j<=nv;j++){const u=u0+(u1-u0)*i/nu,v=v0+(v1-v0)*j/nv;g[i][j]=f(u,v,r1);gi[i][j]=f(u,v,r0);gn[i][j]=nrmAt(u,v)}}
    const tri=(A,B,C,a,b,c,PP,NN)=>{PP.push(...A,...B,...C);NN.push(...a,...b,...c)};
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      tri(g[i][j],g[i+1][j],g[i+1][j+1],gn[i][j],gn[i+1][j],gn[i+1][j+1],P,N);tri(g[i][j],g[i+1][j+1],g[i][j+1],gn[i][j],gn[i+1][j+1],gn[i][j+1],P,N);
      const n1=V.mul(gn[i][j],-1),n2=V.mul(gn[i+1][j],-1),n3=V.mul(gn[i+1][j+1],-1),n4=V.mul(gn[i][j+1],-1);
      tri(gi[i][j],gi[i+1][j+1],gi[i+1][j],n1,n3,n2,PI,NI);tri(gi[i][j],gi[i][j+1],gi[i+1][j+1],n1,n4,n3,PI,NI)}
    if(r1-r0>1e-6){const ctr=f((u0+u1)/2,(v0+v1)/2,(r0+r1)/2),edge=(a,b,c,d)=>{let n=V.cross(V.sub(b,a),V.sub(d,a));if(V.len(n)<1e-12)n=V.cross(V.sub(c,b),V.sub(d,b));
        const mid=V.mul(V.add(V.add(a,b),V.add(c,d)),.25);if(V.dot(n,V.sub(mid,ctr))<0)n=V.mul(n,-1);n=V.nrm(n);tri(a,b,c,n,n,n,SP,SN);tri(a,c,d,n,n,n,SP,SN)};
      for(let i=0;i<nu;i++){edge(g[i][0],g[i+1][0],gi[i+1][0],gi[i][0]);edge(g[i][nv],g[i+1][nv],gi[i+1][nv],gi[i][nv])}
      for(let j=0;j<nv;j++){edge(g[0][j],g[0][j+1],gi[0][j+1],gi[0][j]);edge(g[nu][j],g[nu][j+1],gi[nu][j+1],gi[nu][j])}}
    put(pt,m,P,N,col,q);put(pt,m,PI,NI,colIn||mix(col,'#000000',.25),q);put(pt,m,SP,SN,mix(col,'#ffffff',.12),q);
    if(anc){const fr=anc===1?(DEN?[[.5,.5],[.3,.5],[.7,.5]]:[[.5,.5]]):anc===2?(DEN?[[.3,.5],[.7,.5],[.5,.3],[.5,.7],[.5,.5],[.22,.22],[.78,.22],[.22,.78],[.78,.78]]:[[.3,.5],[.7,.5],[.5,.3],[.5,.7]]):[[.5,.5],[.25,.3],[.75,.3],[.25,.7],[.75,.7],[.5,.2],[.5,.8],[.2,.5],[.8,.5]];
      fr.forEach(([a,b])=>{const u=u0+(u1-u0)*a,v=v0+(v1-v0)*b;anchor(pt,m,f(u,v,r1),nrmAt(u,v),q)})}
  }
  /* 方塊：單位立方 [-.5,.5]^3，anc 是要放錨點的面，例如 '+y-x' */
  const BOXF=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]];
  const FACEK=['+x','-x','+y','-y','+z','-z'];
  function box(pt,m,col,anc,colF){const P=[],N=[],q=M.nm(m);
    BOXF.forEach(([n,a,b],fi)=>{const c=V.mul(n,.5),pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>V.add(c,V.add(V.mul(a,s*.5),V.mul(b,t*.5))));
      const PP=[...pts[0],...pts[1],...pts[2],...pts[0],...pts[2],...pts[3]],NN=[];for(let k=0;k<6;k++)NN.push(...n);
      if(colF&&colF[FACEK[fi]])put(pt,m,PP,NN,colF[FACEK[fi]],q);else{P.push(...PP);N.push(...NN)}
      if(anc&&anc.includes(FACEK[fi])){(DEN?[[0,0],[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28],[0,-.32],[0,.32],[-.32,0],[.32,0]]:[[0,0],[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]]).forEach(([s,t])=>anchor(pt,m,V.add(c,V.add(V.mul(a,s),V.mul(b,t))),n,q))}});
    put(pt,m,P,N,col,q)}
  /* 旋轉體：prof(t)=[半徑,高度]，t∈[0,1]；切成 u0..u1 的經度片 */
  const lathe=prof=>(u,t,r)=>{const [R,Y]=prof(t);return[r*R*Math.cos(u),Y,r*R*Math.sin(u)]};
  function solid(pt,m,prof,col,seg=14,cap=1){patch(pt,m,lathe(prof),0,Math.PI*2,0,1,0,1,seg,8,col,0);}
  const sphP=t=>{const a=-Math.PI/2+Math.PI*t;return[Math.cos(a),Math.sin(a)]};
  const ball=(pt,m,col,seg=10)=>patch(pt,M.mul(m,M.S(.5)),lathe(sphP),0,Math.PI*2,0,1,.999,1,seg,Math.max(4,seg>>1),col,0);
  const cyl=(pt,m,col,seg=12)=>{patch(pt,m,(u,v,r)=>[r*.5*Math.cos(u),v-.5,r*.5*Math.sin(u)],0,Math.PI*2,0,1,.999,1,seg,1,col,0);
    patch(pt,m,(u,v,r)=>[v*.5*Math.cos(u),r-.5,v*.5*Math.sin(u)],0,Math.PI*2,0,1,.999,1,seg,1,col,0);patch(pt,m,(u,v,r)=>[v*.5*Math.cos(u),.5-r,v*.5*Math.sin(u)],0,Math.PI*2,0,1,.999,1,seg,1,col,0)};
  /* 把旋轉體殼切成 nu×nv 片，每片一個零件 */
  function shell(B,m,prof,{nu=4,nv=1,th=.08,col,lay=0,tag='殼',anc=2,u0=0,u1=Math.PI*2,v0=0,v1=1,gap=.012,res=16,bulge=0}){
    const out=[],f0=lathe(prof),f=bulge?(u,t,r)=>{const p=f0(u,t,r),k=1+bulge*Math.sin(Math.PI*(((u-u0)/(u1-u0)*nu)%1));return[p[0]*k,p[1],p[2]*k]}:f0;
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const pt=Part(tag,lay),a=u0+(u1-u0)*i/nu+gap,b=u0+(u1-u0)*(i+1)/nu-gap,c=v0+(v1-v0)*j/nv+(j?gap:0),d=v0+(v1-v0)*(j+1)/nv-(j<nv-1?gap:0);
      patch(pt,m,f,a,b,c,d,1-th,1,Math.max(2,Math.ceil(res/nu)),Math.max(2,Math.ceil(res*.6/nv)),typeof col==='function'?col(i,j):col,anc);B.push(pt);out.push(pt)}
    return out}
  /* 方盒殼：六片板 */
  function boxShell(B,m,w,h,d,{th=.08,col,lay=0,tag='板',faces='+x-x+y-y+z-z',colF}){
    const L=[['+x',[w/2-th/2,0,0],[th,h-2*th,d-2*th]],['-x',[-w/2+th/2,0,0],[th,h-2*th,d-2*th]],['+y',[0,h/2-th/2,0],[w,th,d]],['-y',[0,-h/2+th/2,0],[w,th,d]],['+z',[0,0,d/2-th/2],[w-2*th,h-2*th,th]],['-z',[0,0,-d/2+th/2],[w-2*th,h-2*th,th]]];
    const out=[];L.forEach(([k,c,s])=>{if(!faces.includes(k))return;const pt=Part(tag,lay);box(pt,M.ch(m,M.T(...c),M.S(...s)),typeof col==='function'?col(k):col,k);if(colF)colF(pt,k,c,s);B.push(pt);out.push(pt)});return out}

  /* ---- 物件庫：每款 (B,r,c) 用零件組起來，c 是複雜度 0..1 ---- */
  const R2=(r,a,b)=>a+(b-a)*r(),RI=(r,a,b)=>Math.floor(R2(r,a,b+1)),PK=(r,a)=>a[Math.floor(r()*a.length)];
  const appleP=(t)=>{const a=-Math.PI/2+Math.PI*t,k=1-.18*Math.pow(Math.max(0,Math.sin(a)),6)-.12*Math.pow(Math.max(0,-Math.sin(a)),4);return[Math.cos(a)*k*(1+.06*Math.sin(a)),Math.sin(a)*.92]};
  /* ---- 共用小物件庫：容器裡的內容物，每件是獨立零件；回傳 [高度, 半寬] ---- */
  const BRT=['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#ff7043','#26c6da','#ec407a'];
  const torus=(pt,m,R,t,col,v0=0,v1=Math.PI*2)=>patch(pt,m,(u,v,rr)=>[(R+t*rr*Math.cos(v))*Math.cos(u),t*rr*Math.sin(v),(R+t*rr*Math.cos(v))*Math.sin(u)],0,Math.PI*2,v0,v1,.999,1,14,6,col,0);
  const ITEM={
    球:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.5,z),M.S(s)),PK(r,BRT),10);torus(pt,M.ch(M.T(x,y+s*.5,z),M.R([1,0,0],1.57)),s*.5,.012,'#fff');return[s,s*.5]},
    積木:(pt,r,x,y,z,s)=>{const k=s*.75;box(pt,M.ch(M.T(x,y+k/2,z),M.R([0,1,0],r()*1.5),M.S(k)),PK(r,BRT));return[k,k*.5]},
    小鴨:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.3,z),M.S(s,s*.6,s*.8)),'#ffeb3b',10);ball(pt,M.ch(M.T(x+s*.25,y+s*.7,z),M.S(s*.45)),'#ffeb3b',8);ball(pt,M.ch(M.T(x+s*.5,y+s*.66,z),M.S(s*.22,s*.08,s*.16)),'#ff7043',6);return[s*.9,s*.45]},
    小汽車:(pt,r,x,y,z,s)=>{const c=PK(r,BRT);box(pt,M.ch(M.T(x,y+s*.3,z),M.S(s,s*.3,s*.5)),c);box(pt,M.ch(M.T(x-s*.05,y+s*.5,z),M.S(s*.5,s*.2,s*.45)),'#b3e5fc');[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>cyl(pt,M.ch(M.T(x+a*s*.32,y+s*.13,z+b*s*.25),M.R([1,0,0],1.57),M.S(s*.26,s*.08,s*.26)),'#263238',8));return[s*.6,s*.3]},
    小熊:(pt,r,x,y,z,s)=>{const c=PK(r,['#a1887f','#ffcc80','#f8bbd0']);ball(pt,M.ch(M.T(x,y+s*.3,z),M.S(s*.7)),c,8);ball(pt,M.ch(M.T(x,y+s*.75,z),M.S(s*.5)),c,8);[-1,1].forEach(q=>ball(pt,M.ch(M.T(x+q*s*.18,y+s*.98,z),M.S(s*.18)),c,6));return[s,s*.35]},
    書:(pt,r,x,y,z,s)=>{box(pt,M.ch(M.T(x,y+s*.09,z),M.S(s*.7,s*.18,s)),PK(r,BRT));box(pt,M.ch(M.T(x+.01,y+s*.09,z),M.S(s*.68,s*.14,s*.96)),'#fafafa');return[s*.18,s*.35]},
    杯子:(pt,r,x,y,z,s)=>{patch(pt,M.T(x,y,z),lathe(t=>[s*.3,t*s*.6]),0,Math.PI*2,0,1,.8,1,12,2,PK(r,BRT),0);torus(pt,M.ch(M.T(x+s*.33,y+s*.3,z),M.R([1,0,0],1.57)),s*.12,s*.03,'#eeeeee');return[s*.6,s*.32]},
    糖果:(pt,r,x,y,z,s)=>{const c=PK(r,BRT);ball(pt,M.ch(M.T(x,y+s*.25,z),M.S(s*.5)),c,8);[-1,1].forEach(q=>ball(pt,M.ch(M.T(x+q*s*.36,y+s*.25,z),M.S(s*.25,s*.32,s*.32)),mix(c,'#ffffff',.4),6));return[s*.5,s*.25]},
    棒棒糖:(pt,r,x,y,z,s)=>{cyl(pt,M.ch(M.T(x,y+s*.3,z),M.S(s*.06,s*.6,s*.06)),'#fafafa',5);cyl(pt,M.ch(M.T(x,y+s*.75,z),M.R([1,0,0],1.57),M.S(s*.55,s*.12,s*.55)),PK(r,BRT),12);return[s*1.02,s*.28]},
    巧克力:(pt,r,x,y,z,s)=>{box(pt,M.ch(M.T(x,y+s*.12,z),M.S(s*.8,s*.24,s*.5)),'#5d4037');box(pt,M.ch(M.T(x,y+s*.12,z),M.S(s*.82,s*.26,s*.2)),PK(r,['#ffd54f','#e53935','#7e57c2']));return[s*.26,s*.4]},
    甜甜圈:(pt,r,x,y,z,s)=>{torus(pt,M.T(x,y+s*.14,z),s*.3,s*.15,'#d7a86e');torus(pt,M.T(x,y+s*.15,z),s*.3,s*.155,PK(r,['#f48fb1','#6d4c41','#fff59d','#ce93d8','#80deea']),.1,Math.PI-.1);return[s*.3,s*.45]},
    飯糰:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.35,z),M.S(s*.75,s*.7,s*.45)),'#fafafa',8);box(pt,M.ch(M.T(x,y+s*.18,z),M.S(s*.4,s*.32,s*.48)),'#1b2e1b');return[s*.7,s*.24]},
    煎蛋:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.04,z),M.S(s*.85,s*.08,s*.7)),'#fafafa',10);ball(pt,M.ch(M.T(x,y+s*.08,z),M.S(s*.32,s*.14,s*.32)),'#ffb300',8);return[s*.14,s*.4]},
    香腸:(pt,r,x,y,z,s)=>{for(let k=0;k<2;k++)ball(pt,M.ch(M.T(x,y+s*.13,z+(k-.5)*s*.3),M.S(s*.8,s*.25,s*.25)),'#d84315',8);return[s*.26,s*.4]},
    花椰菜:(pt,r,x,y,z,s)=>{cyl(pt,M.ch(M.T(x,y+s*.15,z),M.S(s*.15,s*.3,s*.15)),'#9ccc65',6);[[0,0],[.18,.1],[-.15,.12],[0,-.18]].forEach(([a,b])=>ball(pt,M.ch(M.T(x+a*s,y+s*.42,z+b*s),M.S(s*.35)),'#388e3c',6));return[s*.6,s*.3]},
    小番茄:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.22,z),M.S(s*.45)),'#e53935',8);ball(pt,M.ch(M.T(x,y+s*.45,z),M.S(s*.2,s*.04,s*.2)),'#43a047',5);return[s*.46,s*.22]},
    蝦子:(pt,r,x,y,z,s)=>{for(let k=0;k<4;k++){const a=k*.55;ball(pt,M.ch(M.T(x+Math.cos(a)*s*.3,y+s*.12,z+Math.sin(a)*s*.3),M.S(s*.24)),k?'#ff8a65':'#ff7043',6)}return[s*.24,s*.35]},
    魚:(pt,r,x,y,z,s)=>{const c=PK(r,['#ff7043','#ffca28','#29b6f6','#ec407a','#9575cd']);ball(pt,M.ch(M.T(x,y+s*.3,z),M.S(s,s*.55,s*.3)),c,10);box(pt,M.ch(M.T(x-s*.55,y+s*.3,z),M.R([0,0,1],.785),M.S(s*.3,s*.3,s*.05)),mix(c,'#000000',.2));ball(pt,M.ch(M.T(x+s*.3,y+s*.38,z+s*.13),M.S(s*.1)),'#212121',5);return[s*.58,s*.16]},
    水草:(pt,r,x,y,z,s)=>{for(let k=0;k<4;k++)box(pt,M.ch(M.T(x+(k-1.5)*s*.15,y+s*.5,z),M.R([0,0,1],(k-1.5)*.15),M.S(s*.07,s*(.7+r()*.4),s*.07)),k%2?'#43a047':'#66bb6a');return[s*.9,s*.3]},
    石頭:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.18,z),M.S(s*.9,s*.38,s*.7)),PK(r,['#90a4ae','#a1887f','#78909c']),8);return[s*.36,s*.4]},
    貝殼:(pt,r,x,y,z,s)=>{patch(pt,M.T(x,y,z),(u,v,rr)=>[v*s*.4*Math.cos(u),rr*s*.06+v*(1-v)*s*.3,v*s*.4*Math.sin(u)],0,Math.PI,0,1,0,1,8,3,PK(r,['#f8bbd0','#ffe0b2','#fff']),0);return[s*.2,s*.38]},
    小城堡:(pt,r,x,y,z,s)=>{box(pt,M.ch(M.T(x,y+s*.3,z),M.S(s*.7,s*.6,s*.5)),'#bcaaa4');[-1,1].forEach(q=>{cyl(pt,M.ch(M.T(x+q*s*.38,y+s*.4,z),M.S(s*.25,s*.8,s*.25)),'#d7ccc8',8);patch(pt,M.T(x+q*s*.38,y+s*.8,z),lathe(t=>[s*.16*(1-t),t*s*.25]),0,Math.PI*2,0,1,.8,1,8,2,'#e53935',0)});return[s*.8,s*.5]},
    鐵鎚:(pt,r,x,y,z,s)=>{box(pt,M.ch(M.T(x,y+s*.06,z),M.S(s*1.1,s*.1,s*.12)),'#8d6e63');box(pt,M.ch(M.T(x+s*.55,y+s*.1,z),M.S(s*.18,s*.2,s*.45)),'#607d8b');return[s*.2,s*.25]},
    扳手:(pt,r,x,y,z,s)=>{box(pt,M.ch(M.T(x,y+s*.04,z),M.S(s,s*.06,s*.14)),'#b0bec5');torus(pt,M.T(x+s*.55,y+s*.04,z),s*.12,s*.04,'#b0bec5');return[s*.08,s*.2]},
    螺絲起子:(pt,r,x,y,z,s)=>{cyl(pt,M.ch(M.T(x-s*.25,y+s*.08,z),M.R([0,0,1],1.57),M.S(s*.16,s*.45,s*.16)),PK(r,['#e53935','#fdd835','#1e88e5']),8);cyl(pt,M.ch(M.T(x+s*.25,y+s*.08,z),M.R([0,0,1],1.57),M.S(s*.04,s*.55,s*.04)),'#cfd8dc',5);return[s*.16,s*.1]},
    捲尺:(pt,r,x,y,z,s)=>{cyl(pt,M.ch(M.T(x,y+s*.18,z),M.R([1,0,0],1.57),M.S(s*.5,s*.25,s*.5)),'#fdd835',12);return[s*.5,s*.13]},
    螺帽:(pt,r,x,y,z,s)=>{for(let k=0;k<4;k++)cyl(pt,M.ch(M.T(x+(k%2-.5)*s*.3,y+s*.04,z+((k>>1)-.5)*s*.3),M.S(s*.2,s*.08,s*.2)),'#9e9e9e',6);return[s*.08,s*.3]},
    鉛筆:(pt,r,x,y,z,s)=>{const c=PK(r,BRT);cyl(pt,M.ch(M.T(x,y+s*.06,z),M.R([0,0,1],1.57),M.S(s*.12,s*1.1,s*.12)),c,6);patch(pt,M.ch(M.T(x+s*.55,y+s*.06,z),M.R([0,0,1],-1.57)),lathe(t=>[s*.06*(1-t),t*s*.18]),0,Math.PI*2,0,1,.8,1,6,2,'#ffe0b2',0);return[s*.12,s*.06]},
    橡皮擦:(pt,r,x,y,z,s)=>{box(pt,M.ch(M.T(x,y+s*.08,z),M.S(s*.4,s*.16,s*.25)),'#fafafa');box(pt,M.ch(M.T(x-s*.08,y+s*.08,z),M.S(s*.2,s*.17,s*.26)),PK(r,BRT));return[s*.16,s*.13]},
    尺:(pt,r,x,y,z,s)=>{box(pt,M.ch(M.T(x,y+s*.02,z),M.S(s*1.4,s*.04,s*.22)),'#b3e5fc');return[s*.04,s*.11]},
    衣服:(pt,r,x,y,z,s)=>{const c=PK(r,BRT);box(pt,M.ch(M.T(x,y-s*.45,z),M.S(s*.1,s*.7,s*.5)),c);[-1,1].forEach(q=>box(pt,M.ch(M.T(x,y-s*.2,z+q*s*.32),M.R([1,0,0],q*.6),M.S(s*.09,s*.35,s*.15)),c));box(pt,M.ch(M.T(x,y-s*.06,z),M.S(s*.03,s*.06,s*.5)),'#8d6e63');return[0,s*.06]},
    帽子:(pt,r,x,y,z,s)=>{const c=PK(r,BRT);cyl(pt,M.ch(M.T(x,y+s*.02,z),M.S(s*.8,s*.04,s*.8)),c,12);cyl(pt,M.ch(M.T(x,y+s*.2,z),M.S(s*.45,s*.36,s*.45)),c,12);return[s*.38,s*.4]},
    鞋子:(pt,r,x,y,z,s)=>{const c=PK(r,BRT);[-1,1].forEach(q=>{box(pt,M.ch(M.T(x+q*s*.15,y+s*.08,z),M.S(s*.22,s*.16,s*.6)),c);ball(pt,M.ch(M.T(x+q*s*.15,y+s*.1,z+s*.28),M.S(s*.22,s*.2,s*.2)),c,6)});return[s*.2,s*.38]},
    乘客:(pt,r,x,y,z,s)=>{cyl(pt,M.ch(M.T(x,y+s*.3,z),M.S(s*.45,s*.6,s*.4)),PK(r,BRT),8);ball(pt,M.ch(M.T(x,y+s*.75,z),M.S(s*.36)),PK(r,['#ffe0b2','#d7a86e','#8d5524']),8);ball(pt,M.ch(M.T(x,y+s*.86,z),M.S(s*.38,s*.18,s*.38)),PK(r,['#3e2723','#212121','#ffca28','#ff7043']),8);return[s*.95,s*.22]},
    木箱:(pt,r,x,y,z,s)=>{const k=s*.9;box(pt,M.ch(M.T(x,y+k/2,z),M.S(k)),'#c8955a');[-1,1].forEach(q=>box(pt,M.ch(M.T(x,y+k/2+q*k*.32,z),M.S(k*1.02,k*.12,k*1.02)),'#8d5a2b'));return[k,k*.5]},
    木桶:(pt,r,x,y,z,s)=>{solid(pt,M.T(x,y,z),t=>[s*(.36+.08*Math.sin(Math.PI*t)),t*s*.9],'#a1703f',10);[.2,.7].forEach(t=>torus(pt,M.T(x,y+t*s*.9,z),s*.43,s*.02,'#455a64'));return[s*.9,s*.42]},
    紙箱:(pt,r,x,y,z,s)=>{const k=s*.85;box(pt,M.ch(M.T(x,y+k*.4,z),M.S(k,k*.8,k*.8)),'#d7a86e');box(pt,M.ch(M.T(x,y+k*.8,z),M.S(k*.2,.005,k*.82)),'#ffe082');return[k*.8,k*.4]},
    草莓:(pt,r,x,y,z,s)=>{patch(pt,M.T(x,y,z),lathe(t=>[s*.32*Math.sin(Math.PI*Math.min(1,.15+t*.85))*(1-.35*t),t*s*.55]),0,Math.PI*2,0,1,.999,1,10,5,'#e53935',0);ball(pt,M.ch(M.T(x,y+s*.55,z),M.S(s*.35,s*.05,s*.35)),'#43a047',6);return[s*.58,s*.3]},
    奇異果:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.3,z),M.S(s*.8,s*.6,s*.6)),'#8d6e63',10);return[s*.6,s*.4]},
    櫻桃:(pt,r,x,y,z,s)=>{[-1,1].forEach(q=>{ball(pt,M.ch(M.T(x+q*s*.15,y+s*.15,z),M.S(s*.3)),'#c62828',8);cyl(pt,M.ch(M.T(x+q*s*.08,y+s*.42,z),M.R([0,0,1],-q*.4),M.S(.02,s*.45,.02)),'#5d4037',4)});return[s*.62,s*.3]},
    芒果:(pt,r,x,y,z,s)=>{ball(pt,M.ch(M.T(x,y+s*.3,z),M.R([0,0,1],.3),M.S(s*1.05,s*.6,s*.62)),PK(r,['#ffb300','#ff8f00','#c0ca33']),10);return[s*.62,s*.5]},
    貓咪:(pt,r,x,y,z,s)=>{const c=PK(r,['#ff9800','#fafafa','#616161','#ffe0b2']);ball(pt,M.ch(M.T(x,y+s*.25,z),M.S(s*.8,s*.5,s*.45)),c,8);ball(pt,M.ch(M.T(x+s*.4,y+s*.5,z),M.S(s*.38)),c,8);[-1,1].forEach(q=>patch(pt,M.T(x+s*.42,y+s*.62,z+q*s*.1),lathe(t=>[s*.07*(1-t),t*s*.14]),0,Math.PI*2,0,1,.8,1,5,2,c,0));cyl(pt,M.ch(M.T(x-s*.45,y+s*.4,z),M.R([0,0,1],.7),M.S(s*.07,s*.45,s*.07)),c,5);return[s*.7,s*.25]}
  };
  /* 放一件內容物：建零件、加螺絲錨點（頂端朝上、正面朝前、側面朝外） */
  function it(B,r,nm,x,y,z,s,lay,an){const pt=Part(nm,lay),[h,d]=ITEM[nm](pt,r,x,y,z,s);an=an||'tf';
    if(an.includes('t'))anchor(pt,M.id(),[x,y+h,z],[0,1,0]);if(an.includes('f'))anchor(pt,M.id(),[x,y+Math.max(h*.5,.03),z+d],[0,0,1]);
    if(an.includes('s')){const q=x>=0?1:-1;anchor(pt,M.id(),[x+q*d,y+Math.max(h*.5,.03),z],[q,0,0])}if(an.includes('b'))anchor(pt,M.id(),[x,y+Math.max(h*.5,.03),z-d],[0,0,-1]);B.push(pt);return pt}
  /* 在 W×D 的地板上排 cols×rows 個內容物（可疊 lv 層） */
  function fillGrid(B,r,pool,cx,cz,W,D,y,cols,rows,s,lay,an,skip){const out=[];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){if(skip&&r()<skip)continue;
    const x=cx+(cols>1?-W/2+W*i/(cols-1):0),z=cz+(rows>1?-D/2+D*j/(rows-1):0);out.push(it(B,r,PK(r,pool),x,y,z,s,lay,an))}return out}
  /* 有蓋子的盒子：四面牆＋底（lay 1/3）＋蓋子（lay 0） */
  function lidBox(B,r,W,H,D,col,tags,o){o=o||{};boxShell(B,M.id(),W,H,D,{th:.07,col,faces:'+x-x+z-z',lay:o.wl===undefined?1:o.wl,tag:tags[0]});boxShell(B,M.id(),W,H,D,{th:.07,col:mix(col,'#000000',.2),faces:'-y',lay:3,tag:tags[2]||'盒底'});
    const ld=Part(tags[1],0);box(ld,M.ch(M.T(0,H/2+.045,0),M.S(W+.08,.09,D+.08)),o.lid||mix(col,'#ffffff',.15),'+y');if(o.deco)o.deco(ld);B.push(ld);return ld}
  /* ---- 房子內部家具：每件家具是獨立零件，要先拆屋頂／牆才拆得到 ---- */
  function furnish(B,r,c,w,d,h,fy){const zw=w/2-.2,zd=d/2-.2,X=w/4,Z=d/4,wood=PK(r,['#8d6e63','#a1887f','#6d4c41','#bcaaa4']),fab=PK(r,['#ef9a9a','#90caf9','#a5d6a7','#ce93d8','#ffe082']);
    const P=(tag,lay)=>{const pt=Part(tag,lay===undefined?2:lay);B.push(pt);return pt};
    /* 床（後左） */
    {const pt=P('床');box(pt,M.ch(M.T(-X,fy+.09,-Z),M.S(zw,.18,zd)),wood);box(pt,M.ch(M.T(-X,fy+.22,-Z),M.S(zw*.94,.08,zd*.94)),'#fafafa','+y');
      box(pt,M.ch(M.T(-X,fy+.25,-Z+zd*.12),M.S(zw*.96,.05,zd*.6)),fab);ball(pt,M.ch(M.T(-X,fy+.3,-Z-zd*.32),M.S(zw*.5,.09,zd*.22)),'#fff',8);box(pt,M.ch(M.T(-X,fy+.3,-Z-zd/2),M.S(zw,.42,.05)),wood,'+y')}
    /* 沙發或浴缸（前左） */
    if(r()<.35){const pt=P('浴缸');patch(pt,M.ch(M.T(-X,fy,Z),M.S(zw*.5,1,zd*.5)),lathe(t=>[.9+.1*t,t*.3]),0,Math.PI*2,0,1,.85,1,14,2,'#fafafa',2);ball(pt,M.ch(M.T(-X,fy+.25,Z),M.S(zw*.85,.06,zd*.85)),'#81d4fa',10);[0,1,2].forEach(k=>ball(pt,M.ch(M.T(-X+(k-1)*.12,fy+.3,Z),M.S(.08)),'#fff',5));anchor(pt,M.id(),[-X,fy+.3,Z],[0,1,0])}
    else{const pt=P('沙發');box(pt,M.ch(M.T(-X,fy+.1,Z),M.S(zw,.2,zd*.55)),fab,'+y');box(pt,M.ch(M.T(-X,fy+.25,Z-zd*.3),M.S(zw,.32,.1)),mix(fab,'#000000',.15),'+y');
      [-1,1].forEach(s=>box(pt,M.ch(M.T(-X+s*zw*.47,fy+.18,Z),M.S(.07,.22,zd*.55)),mix(fab,'#000000',.15)));[-1,1].forEach(s=>ball(pt,M.ch(M.T(-X+s*zw*.2,fy+.26,Z-zd*.12),M.S(.16,.14,.06)),'#fff59d',6))}
    if(c>.3)it(B,r,PK(r,['貓咪','小熊','球']),-.04*w,fy+.012,.02,.32,1,'tfs');
    /* 餐桌（前右）＋椅子＋檯燈 */
    const ty=fy+.34;{const pt=P('餐桌');box(pt,M.ch(M.T(X,ty,Z),M.S(zw*.62,.04,zd*.62)),wood,'+y');[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(pt,M.ch(M.T(X+a*zw*.26,fy+.16,Z+b*zd*.26),M.S(.04,.32,.04)),wood))}
    if(c>.2){const pt=P('椅子');[-1,1].forEach(s=>{const cx=X+s*zw*.5;box(pt,M.ch(M.T(cx,fy+.2,Z),M.S(.17,.03,.17)),mix(wood,'#ffffff',.2),'+y');box(pt,M.ch(M.T(cx+s*.08,fy+.33,Z),M.S(.03,.26,.17)),mix(wood,'#ffffff',.2));
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(pt,M.ch(M.T(cx+a*.07,fy+.1,Z+b*.07),M.S(.025,.2,.025)),wood))})}
    if(c>.45){const pt=P('檯燈',1);cyl(pt,M.ch(M.T(X+zw*.12,ty+.03,Z),M.S(.1,.03,.1)),'#455a64',8);cyl(pt,M.ch(M.T(X+zw*.12,ty+.13,Z),M.S(.025,.2,.025)),'#455a64',5);
      patch(pt,M.T(X+zw*.12,ty+.2,Z),lathe(t=>[.12-.06*t,t*.12]),0,Math.PI*2,0,1,.8,1,10,2,'#fff176',0);anchor(pt,M.id(),[X+zw*.12,ty+.33,Z],[0,1,0]);anchor(pt,M.id(),[X+zw*.12+.05,ty+.03,Z+.05],[0,1,0])}
    if(c>.35)it(B,r,PK(r,['杯子','書','杯子']),X-zw*.14,ty+.02,Z-.04,.26,1,'t');
    /* 書櫃或鋼琴（後右，靠後牆，螺絲朝前） */
    if(c>.25&&r()<.35){const pt=P('鋼琴');const bx=X,bz=-d/2+.2,bw=zw*.9;box(pt,M.ch(M.T(bx,fy+.32,bz),M.S(bw,.64,.2)),'#212121','+y+z');box(pt,M.ch(M.T(bx,fy+.32,bz+.14),M.S(bw*.95,.03,.1)),'#fafafa');for(let k=0;k<6;k++)box(pt,M.ch(M.T(bx-bw*.4+k*bw*.16,fy+.345,bz+.12),M.S(.03,.02,.06)),'#212121')}
    else if(c>.25){const pt=P('書櫃');const bx=X,bz=-d/2+.17,bw=zw*.9,bh=Math.min(h-.2,.75);box(pt,M.ch(M.T(bx,fy+bh/2,bz-.04),M.S(bw,bh,.04)),wood);
      [0,1,2,3].forEach(k=>box(pt,M.ch(M.T(bx,fy+.02+k*bh/3.2,bz),M.S(bw,.03,.14)),wood,k===3?'+y':''));
      for(let k=0;k<3;k++)for(let b=0;b<5;b++){const bk=PK(r,['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#ff7043']);box(pt,M.ch(M.T(bx-bw*.4+b*bw*.2,fy+.03+k*bh/3.2+.1,bz-.005),M.S(bw*.15,.17,.11)),bk)}
      [[-.3,.5],[.3,.5],[0,.2],[-.3,.82],[.3,.82]].forEach(([u,v])=>anchor(pt,M.id(),[bx+u*bw,fy+v*bh,bz+.07],[0,0,1]))}
    /* 冰箱（後右角） */
    if(c>.55){const pt=P('冰箱');const fx=w/2-.2,fz=-.02;box(pt,M.ch(M.T(fx,fy+.3,fz),M.S(.26,.6,.26)),'#eceff1','+y-x');box(pt,M.ch(M.T(fx-.135,fy+.42,fz+.06),M.S(.02,.14,.03)),'#90a4ae')}
    /* 盆栽（前右角） */
    if(c>.65){const pt=P('盆栽');const px=w/2-.18,pz=d/2-.18;solid(pt,M.T(px,fy,pz),t=>[.08+.03*t,t*.14],'#d84315',8);ball(pt,M.ch(M.T(px,fy+.28,pz),M.S(.24,.28,.24)),'#43a047',8);
      anchor(pt,M.id(),[px,fy+.42,pz],[0,1,0]);anchor(pt,M.id(),[px-.12,fy+.28,pz],[-1,0,0])}
    /* 電視櫃（前左靠前牆） */
    if(c>.8){const pt=P('電視');box(pt,M.ch(M.T(X,fy+.1,d/2-.12),M.S(zw*.7,.2,.14)),wood,'+y');box(pt,M.ch(M.T(X,fy+.33,d/2-.12),M.S(zw*.55,.26,.03)),'#263238','-z');}
    /* 地毯：壓在家具下面 */
    {const pt=P('地毯',3);box(pt,M.ch(M.T(0,fy+.006,0),M.S(w*.62,.012,d*.62)),PK(r,['#ffcc80','#b39ddb','#80cbc4','#f48fb1']));[[-.24,-.2],[.24,-.2],[-.24,.2],[.24,.2],[0,0]].forEach(([a,b])=>anchor(pt,M.id(),[a*w,fy+.013,b*d],[0,1,0]))}
  }
  /* ---- 一顆水果：獨立零件，錨點在頂端與朝外的側面 ---- */
  const FRUIT=[['蘋果',['#e53935','#c62828','#9ccc65']],['橘子',['#fb8c00','#ffa726']],['檸檬',['#fdd835']],['水蜜桃',['#ffab91','#ff8a80']],['李子',['#7b1fa2','#6a1b9a']],['梨子',['#c0ca33','#d4e157']],['葡萄',['#8e24aa','#7cb342']],['香蕉',['#ffeb3b']]];
  function fruit(B,r,p,s,lay,ctr){if(r()<.35)return it(B,r,PK(r,['草莓','奇異果','櫻桃','芒果']),p[0],p[1]-s*.3,p[2],s*1.1,lay,'ts');const [nm,cs]=PK(r,FRUIT),col=PK(r,cs),[x,y,z]=p,pt=Part(nm,lay);
    if(nm==='葡萄'){for(let k=0;k<8;k++){const a=k*2.4,rr=k<1?0:k<4?.17:.27,yy=k<1?.12:k<4?.04:-.1;ball(pt,M.ch(M.T(x+Math.cos(a)*rr*s,y+yy*s*1.6,z+Math.sin(a)*rr*s),M.S(s*.3)),col,6)}cyl(pt,M.ch(M.T(x,y+s*.42,z),M.S(.03,s*.25,.03)),'#5d4037',4)}
    else if(nm==='香蕉'){for(let k=0;k<3;k++)ball(pt,M.ch(M.T(x+(k-1)*s*.22,y,z),M.R([0,0,1],(k-1)*.35),M.R([1,0,0],1.2),M.S(s*.26,s*1.1,s*.26)),col,8);ball(pt,M.ch(M.T(x,y,z-s*.48),M.S(.07)),'#5d4037',5)}
    else if(nm==='梨子'){ball(pt,M.ch(M.T(x,y-s*.1,z),M.S(s*.95)),col,10);ball(pt,M.ch(M.T(x,y+s*.25,z),M.S(s*.6)),col,8);cyl(pt,M.ch(M.T(x,y+s*.6,z),M.S(.03,s*.2,.03)),'#5d4037',4)}
    else{const sq=nm==='檸檬'?[1.25,.85,.85]:[1,.92,1];ball(pt,M.ch(M.T(x,y,z),M.S(s*sq[0],s*sq[1],s*sq[2])),col,10);
      if(nm!=='檸檬')cyl(pt,M.ch(M.T(x,y+s*.48,z),M.S(.03,s*.18,.03)),'#5d4037',4);if(nm==='蘋果'||nm==='橘子')ball(pt,M.ch(M.T(x+s*.12,y+s*.5,z),M.R([0,0,1],-.5),M.S(s*.35,.03,s*.18)),'#43a047',6)}
    anchor(pt,M.id(),[x+s*.1,y+s*.45,z+s*.1],[0,1,0]);const o=V.sub(p,ctr||[0,y,0]);o[1]=Math.max(0,o[1]);const on=V.len(o)>.05?V.nrm(o):[1,0,0];anchor(pt,M.id(),V.add(p,V.mul(on,s*.46)),on);
    const sd=V.nrm(V.cross(on,[0,1,0]));if(V.len(sd)>.5)anchor(pt,M.id(),V.add(p,V.mul(sd,s*.46)),sd);B.push(pt);return pt}
  const LIB=[
    {k:'apple',n:'蘋果',e:'🍎',f(B,r,c){const hue=PK(r,[0,8,350,45,95]),col=hsl(hue,70,48),nu=RI(r,3,4+c*5),nv=c>.4?2:1;
      shell(B,M.S(1),appleP,{nu,nv,th:.1,col:(i,j)=>(i+j)%2?col:mix(col,'#ffffff',.12),lay:0,tag:'果皮'});
      shell(B,M.S(.88),appleP,{nu:Math.max(2,nu-1),nv:1,th:.25,col:'#fbeec8',lay:1,tag:'果肉',u0:.3,u1:.3+Math.PI*2});
      const core=Part('果核',2);solid(core,M.ch(M.T(0,-.55,0),M.S(.18,1.1,.18)),t=>[.6+.4*Math.sin(Math.PI*t),t],'#e8d39a');[0,1,2,3,4].forEach(i=>ball(core,M.ch(M.R([0,1,0],i*1.256),M.T(.2,0,0),M.S(.07,.11,.05)),'#4a2a14',6));
      anchor(core,M.id(),[0,.55,0],[0,1,0]);anchor(core,M.id(),[0,-.55,0],[0,-1,0]);B.push(core);
      const st=Part('果梗',0);cyl(st,M.ch(M.T(0,.98,0),M.R([0,0,1],.2),M.S(.06,.3,.06)),'#5a3a1a',6);ball(st,M.ch(M.T(.18,1.06,0),M.R([0,0,1],-.5),M.S(.26,.05,.13)),'#4caf50',8);anchor(st,M.id(),[.18,1.09,0],[0,1,0]);B.push(st)}},
    {k:'melon',n:'西瓜',e:'🍉',f(B,r,c){const nu=RI(r,4,5+c*5),ell=t=>{const a=-Math.PI/2+Math.PI*t;return[Math.cos(a),Math.sin(a)]},m=M.S(1.25,.95,.95),mr=M.R([0,0,1],Math.PI/2);
      shell(B,M.mul(m,mr),ell,{nu,nv:c>.5?2:1,th:.07,col:i=>i%2?'#2e7d32':'#66bb6a',lay:0,tag:'瓜皮'});
      shell(B,M.ch(m,mr,M.S(.92)),ell,{nu:Math.max(2,nu-2),nv:1,th:.5,col:'#ff5a6e',lay:1,tag:'瓜肉',u0:.4,u1:.4+Math.PI*2,anc:3});
      const core=Part('瓜心',2);ball(core,M.S(.55,.4,.4),'#ff3355',10);for(let i=0;i<9;i++)ball(core,M.ch(M.R([1,0,0],i*.7),M.T(i*.1-.4,.38,0),M.S(.05,.03,.03)),'#222',5);anchor(core,M.id(),[0,.4,0],[0,1,0]);anchor(core,M.id(),[0,-.4,0],[0,-1,0]);anchor(core,M.id(),[.55,0,0],[1,0,0]);B.push(core)}},
    {k:'orange',n:'橘子',e:'🍊',f(B,r,c){const nu=RI(r,3,4+c*4),col=PK(r,['#ff9800','#ffb300','#ff7a1a']);
      shell(B,M.S(1),sphP,{nu,nv:c>.35?2:1,th:.08,col:(i,j)=>(i+j)%2?col:mix(col,'#ffe0a0',.25),tag:'橘皮'});
      const k=RI(r,5,8);shell(B,M.S(.9),sphP,{nu:k,nv:1,th:.97,col:i=>i%2?'#ffb74d':'#ffa726',lay:1,tag:'橘瓣',anc:1,gap:.03});
      const lf=Part('葉子',0);ball(lf,M.ch(M.T(.2,1,0),M.R([0,0,1],-.6),M.S(.35,.06,.18)),'#43a047',8);cyl(lf,M.ch(M.T(0,1,0),M.S(.07,.14,.07)),'#4e342e',6);anchor(lf,M.id(),[.22,1.05,0],[0,1,0]);B.push(lf)}},
    {k:'pumpkin',n:'南瓜',e:'🎃',f(B,r,c){const nu=RI(r,5,6+c*4),pp=t=>{const a=-Math.PI/2+Math.PI*t;return[Math.cos(a)*1.15,Math.sin(a)*.8]};
      shell(B,M.id(),pp,{nu,nv:c>.45?2:1,th:.1,col:(i,j)=>i%2?'#ef6c00':'#fb8c00',bulge:.12,tag:'南瓜皮'});
      shell(B,M.S(.85),pp,{nu:3,nv:1,th:.3,col:'#ffcc80',lay:1,tag:'南瓜肉',u0:.5,u1:.5+Math.PI*2});
      const core=Part('南瓜籽',2);ball(core,M.S(.5,.35,.5),'#ffe0b2',10);for(let i=0;i<8;i++)ball(core,M.ch(M.R([0,1,0],i*.785),M.T(.38,0,0),M.S(.12,.05,.08)),'#fff3d6',6);anchor(core,M.id(),[0,.35,0],[0,1,0]);anchor(core,M.id(),[0,-.35,0],[0,-1,0]);B.push(core);
      const st=Part('瓜蒂',0);cyl(st,M.ch(M.T(0,.85,0),M.R([0,0,1],.25),M.S(.14,.4,.14)),'#5d4037',7);anchor(st,M.id(),[.05,1.05,0],[0,1,0]);B.push(st)}},
    {k:'cake',n:'生日蛋糕',e:'🎂',f(B,r,c){const tiers=RI(r,1,1+c*2.4),ck=PK(r,['#f8bbd0','#fff3e0','#d7ccc8','#c5e1a5','#b3e5fc']);let y=-.8;
      for(let t=0;t<tiers;t++){const R=1-t*.28,h=.55-t*.08,cp=s=>[R*(s<.5?1:1.0),y+h*s];
        shell(B,M.id(),q=>[R,y+h*q],{nu:RI(r,3,4+c*3),nv:1,th:.12,col:i=>i%2?ck:mix(ck,'#ffffff',.35),lay:0,tag:'奶油'});
        const top=Part('蛋糕頂',0);patch(top,M.id(),(u,v,rr)=>[v*R*Math.cos(u),y+h+(rr-1)*.08,v*R*Math.sin(u)],0,Math.PI*2,0,1,0,1,16,3,'#ffffff',0);
        for(let k=0;k<4;k++){const a=k*1.57+.4;anchor(top,M.id(),[Math.cos(a)*R*.6,y+h,Math.sin(a)*R*.6],[0,1,0])}
        for(let k=0;k<6;k++){const a=k*1.047;ball(top,M.ch(M.T(Math.cos(a)*R*.85,y+h+.06,Math.sin(a)*R*.85),M.S(.1)),'#e53935',6)}B.push(top);
        const sp=Part('蛋糕體',1);cyl(sp,M.ch(M.T(0,y+h/2,0),M.S(R*1.7,h*.9,R*1.7)),'#ffcc80',14);anchor(sp,M.id(),[R*.85,y+h/2,0],[1,0,0]);anchor(sp,M.id(),[-R*.85,y+h/2,0],[-1,0,0]);anchor(sp,M.id(),[0,y+h/2,R*.85],[0,0,1]);anchor(sp,M.id(),[0,y+h/2,-R*.85],[0,0,-1]);B.push(sp);y+=h}
      const cd=Part('蠟燭',0);for(let k=0;k<3;k++){cyl(cd,M.ch(M.T(k*.18-.18,y+.2,0),M.S(.06,.4,.06)),PK(r,['#4fc3f7','#ffd54f','#ba68c8']),6);ball(cd,M.ch(M.T(k*.18-.18,y+.45,0),M.S(.05,.09,.05)),'#ffab00',6)}anchor(cd,M.id(),[0,y+.4,0],[0,0,1]);B.push(cd);
      const plate=Part('盤子',2);cyl(plate,M.ch(M.T(0,-.85,0),M.S(2.5,.08,2.5)),'#eceff1',18);[0,1.57,3.14,4.71].forEach(a=>anchor(plate,M.id(),[Math.cos(a)*1.15,-.81,Math.sin(a)*1.15],[0,1,0]));anchor(plate,M.id(),[0,-.89,0],[0,-1,0]);B.push(plate)}},
    {k:'house',n:'小屋',e:'🏠',f(B,r,c){const w=R2(r,1.8,2.2),d=R2(r,1.4,1.8),h=R2(r,1,1.25),wc=PK(r,['#ffe0b2','#c5cae9','#dcedc8','#f8bbd0','#fff59d','#b2ebf2']),rc=PK(r,['#c62828','#4e342e','#1565c0','#2e7d32','#6a1b9a']),y0=-.6;
      boxShell(B,M.T(0,y0+h/2,0),w,h,d,{th:.08,col:k=>k==='-y'?'#8d6e63':wc,faces:'+x-x+z-z-y',lay:1,tag:'牆',colF:(pt,k,cc,s)=>{if(k==='-y')return;const ax=k.includes('x')?0:2,nrm=[0,0,0];nrm[ax]=k[0]==='+'?1:-1;
        const nw=k.includes('z')?2:1;for(let i=0;i<nw;i++){const off=nw===1?0:(i?.32:-.32)*w,pos=[cc[0],cc[1]+.08,cc[2]];pos[ax]+=nrm[ax]*.05;if(ax===2)pos[0]+=off;box(pt,M.ch(M.T(0,y0+h/2,0),M.T(...pos),M.S(ax?.32:.06,.3,ax?.06:.32)),'#4fc3f7')}
        if(k==='+z')box(pt,M.ch(M.T(0,y0+h/2,0),M.T(0,-h/2+.25,d/2+.03),M.S(.3,.5,.06)),'#6d4c41')}});
      const rh=R2(r,.55,.8);[-1,1].forEach(s=>{const pt=Part('屋頂',0),L=Math.hypot(d/2+.15,rh),ang=Math.atan2(rh,d/2+.15);box(pt,M.ch(M.T(0,y0+h+rh/2,s*(d/4+.04)),M.R([1,0,0],s*ang),M.S(w+.25,.08,L)),rc,'+y');B.push(pt)});
      const gab=Part('山牆',0);[-1,1].forEach(s=>patch(gab,M.T(s*(w/2-.04),y0+h,0),(u,v,rr)=>[(rr-.5)*.08,v*rh*(1-Math.abs(u)),u*d/2],-1,1,0,1,0,1,4,2,wc,0));anchor(gab,M.id(),[w/2,y0+h+rh*.3,0],[1,0,0]);anchor(gab,M.id(),[-w/2,y0+h+rh*.3,0],[-1,0,0]);B.push(gab);
      if(c>.3){const ch=Part('煙囪',0);box(ch,M.ch(M.T(w*.25,y0+h+rh*.8,-d*.15),M.S(.22,.6,.22)),'#8d6e63','+y+x');B.push(ch)}
      furnish(B,r,c,w,d,h,y0+.08);
      const fl=Part('地基',4);box(fl,M.ch(M.T(0,y0-.06,0),M.S(w+.4,.12,d+.4)),'#7cb342','+y-y');B.push(fl)}},
    {k:'car',n:'小汽車',e:'🚗',f(B,r,c){const bc=PK(r,['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#fb8c00','#eceff1']),L=R2(r,2,2.4),W=1.1;
      boxShell(B,M.T(0,-.15,0),L,.5,W,{th:.08,col:bc,faces:'+x-x+z-z+y',lay:0,tag:'車身'});
      const cab=Part('車頂',0);box(cab,M.ch(M.T(-.1,.4,0),M.S(L*.5,.06,W*.92)),bc,'+y');[-1,1].forEach(s=>box(cab,M.ch(M.T(-.1,.22,s*W*.44),M.S(L*.48,.34,.03)),'#81d4fa'));box(cab,M.ch(M.T(L*.17,.22,0),M.R([0,0,1],.5),M.S(.03,.38,W*.9)),'#81d4fa');B.push(cab);
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const wh=Part('輪胎',0);cyl(wh,M.ch(M.T(a*L*.32,-.42,b*(W/2+.02)),M.R([1,0,0],Math.PI/2),M.S(.46,.2,.46)),'#263238',14);cyl(wh,M.ch(M.T(a*L*.32,-.42,b*(W/2+.12)),M.R([1,0,0],Math.PI/2),M.S(.22,.03,.22)),'#b0bec5',10);
        anchor(wh,M.id(),[a*L*.32,-.42,b*(W/2+.14)],[0,0,b]);B.push(wh)});
      const eng=Part('引擎',1);box(eng,M.ch(M.T(L*.3,-.15,0),M.S(.45,.3,.5)),'#607d8b','+y');cyl(eng,M.ch(M.T(L*.3,.02,0),M.R([1,0,0],Math.PI/2),M.S(.12,.45,.12)),'#ff7043',8);B.push(eng);
      const seat=Part('座椅',1);[-1,1].forEach(s=>{box(seat,M.ch(M.T(-.15,-.2,s*.25),M.S(.35,.12,.35)),'#5d4037');box(seat,M.ch(M.T(-.33,0,s*.25),M.S(.08,.4,.35)),'#5d4037')});anchor(seat,M.id(),[-.15,-.14,.25],[0,1,0]);anchor(seat,M.id(),[-.15,-.14,-.25],[0,1,0]);anchor(seat,M.id(),[-.37,.1,0],[-1,0,0]);B.push(seat);
      const ch=Part('底盤',2);box(ch,M.ch(M.T(0,-.42,0),M.S(L*.9,.08,W*.7)),'#37474f','-y+y');B.push(ch)}},
    {k:'rocket',n:'火箭',e:'🚀',f(B,r,c){const bc=PK(r,['#eceff1','#ffcdd2','#c5cae9','#fff9c4']),ac=PK(r,['#e53935','#1e88e5','#8e24aa','#43a047']),body=t=>[.55,-1+2*t];
      shell(B,M.id(),body,{nu:RI(r,3,4+c*3),nv:c>.3?2:1,th:.08,col:(i,j)=>(i+j)%2?bc:mix(bc,ac,.15),tag:'機身'});
      const nose=Part('鼻錐',0);patch(nose,M.id(),lathe(t=>[.55*(1-t)*(1+.3*t),1+t*.8]),0,Math.PI*2,0,1,.9,1,14,5,ac,2);B.push(nose);
      for(let k=0;k<(c>.5?4:3);k++){const a=k*Math.PI*2/(c>.5?4:3),fin=Part('尾翼',0);box(fin,M.ch(M.R([0,1,0],-a),M.T(.75,-.8,0),M.S(.45,.6,.06)),ac,'+z-z');B.push(fin)}
      const tank=Part('燃料艙',1);solid(tank,M.id(),t=>[.42*Math.sin(Math.PI*Math.min(1,t*1.05+.03))+.02,-.9+1.8*t],'#ffb74d',12);[0,1.6,3.2,4.8].forEach(a=>anchor(tank,M.id(),[Math.cos(a)*.42,.1,Math.sin(a)*.42],[Math.cos(a),0,Math.sin(a)]));anchor(tank,M.id(),[0,.9,0],[0,1,0]);B.push(tank);
      const eng=Part('噴嘴',2);patch(eng,M.id(),lathe(t=>[.25+.2*t,-1-.35*t]),0,Math.PI*2,0,1,.85,1,12,3,'#455a64',2);anchor(eng,M.id(),[0,-1.3,0],[0,-1,0]);B.push(eng)}},
    {k:'robot',n:'機器人',e:'🤖',f(B,r,c){const bc=PK(r,['#90a4ae','#ffb74d','#4fc3f7','#aed581','#f48fb1']);
      boxShell(B,M.T(0,-.05,0),1,1.1,.7,{th:.07,col:k=>k==='+z'?mix(bc,'#ffffff',.2):bc,faces:'+x-x+z-z',lay:0,tag:'胸甲'});
      const hd=Part('頭',0);box(hd,M.ch(M.T(0,.85,0),M.S(.7,.55,.6)),bc,'+y+z-x+x');ball(hd,M.ch(M.T(-.15,.9,.3),M.S(.12)),'#00e5ff',6);ball(hd,M.ch(M.T(.15,.9,.3),M.S(.12)),'#00e5ff',6);cyl(hd,M.ch(M.T(0,1.2,0),M.S(.04,.2,.04)),'#607d8b',5);ball(hd,M.ch(M.T(0,1.32,0),M.S(.1)),'#ff5252',6);B.push(hd);
      [-1,1].forEach(s=>{const ar=Part('手臂',0);cyl(ar,M.ch(M.T(s*.68,0,0),M.S(.22,.9,.22)),mix(bc,'#000000',.15),8);ball(ar,M.ch(M.T(s*.68,-.5,0),M.S(.26)),'#607d8b',8);anchor(ar,M.id(),[s*.79,.1,0],[s,0,0]);anchor(ar,M.id(),[s*.68,.2,.11],[0,0,1]);B.push(ar);
        const lg=Part('腳',1);box(lg,M.ch(M.T(s*.25,-.9,0),M.S(.28,.6,.35)),mix(bc,'#000000',.25),'+z-z');box(lg,M.ch(M.T(s*.25,-1.25,.08),M.S(.34,.14,.5)),'#455a64');B.push(lg)});
      const core=Part('能量核心',1);ball(core,M.ch(M.T(0,0,0),M.S(.45)),'#ffeb3b',12);anchor(core,M.id(),[0,0,.22],[0,0,1]);anchor(core,M.id(),[0,0,-.22],[0,0,-1]);anchor(core,M.id(),[0,.22,0],[0,1,0]);B.push(core);
      const gr=Part('齒輪',2);cyl(gr,M.ch(M.T(0,-.42,0),M.S(.5,.12,.5)),'#9e9e9e',10);anchor(gr,M.id(),[0,-.36,0],[0,1,0]);B.push(gr)}},
    {k:'castle',n:'城堡',e:'🏰',f(B,r,c){const sc=PK(r,['#bcaaa4','#cfd8dc','#ffe0b2','#d7ccc8']),rc=PK(r,['#5c6bc0','#c62828','#00897b']),n4=c>.4?4:2,Rr=.95;
      for(let k=0;k<n4;k++){const a=k*Math.PI*2/n4+Math.PI/4,x=Math.cos(a)*Rr,z=Math.sin(a)*Rr;
        shell(B,M.T(x,0,z),t=>[.28,-.9+1.5*t],{nu:2,nv:1,th:.1,col:sc,tag:'塔樓',u0:a,u1:a+Math.PI*2,anc:1});
        const tp=Part('塔頂',0);patch(tp,M.T(x,.6,z),lathe(t=>[.36*(1-t),t*.6]),0,Math.PI*2,0,1,.85,1,10,3,rc,1);B.push(tp)}
      boxShell(B,M.T(0,-.4,0),1.5,1,1.5,{th:.12,col:sc,faces:'+x-x+z-z',lay:1,tag:'城牆'});
      const kp=Part('主堡',2);box(kp,M.ch(M.T(0,-.05,0),M.S(.7,1.5,.7)),mix(sc,'#ffffff',.2),'+x-x+z-z+y');patch(kp,M.T(0,.7,0),lathe(t=>[.5*(1-t),t*.5]),0,Math.PI*2,0,1,.85,1,10,3,rc,0);cyl(kp,M.ch(M.T(0,1.35,0),M.S(.03,.3,.03)),'#555',4);box(kp,M.ch(M.T(.1,1.42,0),M.S(.2,.12,.02)),'#ffd54f');B.push(kp);
      const gd=Part('庭院',3);cyl(gd,M.ch(M.T(0,-.95,0),M.S(2.6,.1,2.6)),'#7cb342',16);anchor(gd,M.id(),[0,-1,0],[0,-1,0]);anchor(gd,M.id(),[1.2,-.9,0],[0,1,0]);B.push(gd)}},
    {k:'tree',n:'大樹',e:'🌳',f(B,r,c){const lc=PK(r,['#43a047','#7cb342','#2e7d32','#ff8f00','#ec407a']),nb=RI(r,2,2+c*3);
      for(let k=0;k<nb;k++){const a=k*2.39,rr=nb>1?.45:0,cc=[Math.cos(a)*rr,.55+(k%2)*.3,Math.sin(a)*rr],s=R2(r,.55,.75);
        shell(B,M.ch(M.T(...cc),M.S(s)),sphP,{nu:RI(r,3,4),nv:c>.5?2:1,th:.15,col:(i,j)=>(i+j)%2?lc:mix(lc,'#ffffff',.15),tag:'樹葉',u0:a,u1:a+Math.PI*2})}
      const fr=Part('果實',1);for(let k=0;k<5;k++){const a=k*1.25;ball(fr,M.ch(M.T(Math.cos(a)*.3,.6+(k%2)*.2,Math.sin(a)*.3),M.S(.16)),'#e53935',6);anchor(fr,M.id(),[Math.cos(a)*.38,.6+(k%2)*.2,Math.sin(a)*.38],[Math.cos(a),0,Math.sin(a)])}B.push(fr);
      const nest=Part('鳥巢',1);patch(nest,M.T(0,.45,0),lathe(t=>[.25+.08*t,t*.15]),0,Math.PI*2,0,1,.6,1,10,2,'#8d6e63',0);ball(nest,M.ch(M.T(0,.5,0),M.S(.12,.15,.12)),'#e3f2fd',6);anchor(nest,M.id(),[0,.6,0],[0,1,0]);B.push(nest);
      const tr=Part('樹幹',2);solid(tr,M.id(),t=>[.22-.08*t,-1+1.5*t],'#795548',10);[0,2.1,4.2].forEach(a=>anchor(tr,M.id(),[Math.cos(a)*.2,-.6,Math.sin(a)*.2],[Math.cos(a),0,Math.sin(a)]));B.push(tr)}},
    {k:'ship',n:'帆船',e:'⛵',f(B,r,c){const hc=PK(r,['#8d6e63','#1565c0','#c62828','#37474f']),sc=PK(r,['#ffffff','#fff3e0','#ffcdd2','#e1f5fe']);
      const hull=(u,v,rr)=>{const x=-1.2+2.4*v,wd=.55*Math.sqrt(Math.max(0,1-Math.pow(x/1.25,4)))*rr;return[x,-.25-.45*Math.cos(u)*rr*(.6+.4*(1-Math.abs(x)/1.3)),wd*Math.sin(u)]};
      const nh=RI(r,2,3+c*3);for(let i=0;i<nh;i++){[[0,Math.PI/2],[Math.PI/2,Math.PI]].forEach(([u0,u1],sd)=>{const pt=Part('船殼',0);patch(pt,M.id(),hull,u0+.02,u1-.02,i/nh+.01,(i+1)/nh-.01,.88,1,4,4,(i+sd)%2?hc:mix(hc,'#ffffff',.15),2);B.push(pt)})}
      const dk=Part('甲板',1);box(dk,M.ch(M.T(0,-.25,0),M.S(2.2,.06,1)),'#d7a86e','+y-y');B.push(dk);
      const cab=Part('船艙',1);box(cab,M.ch(M.T(-.5,-.05,0),M.S(.6,.35,.6)),'#ffe0b2','+x-x+z-z+y');B.push(cab);
      const ms=Part('桅桿',0);cyl(ms,M.ch(M.T(.2,.6,0),M.S(.07,1.7,.07)),'#5d4037',6);patch(ms,M.T(.25,.55,0),(u,v,rr)=>[u*.8*(1-v*.9),v*1.2-.4,(rr-.5)*.03+.08*Math.sin(Math.PI*u)*(1-v)],0,1,0,1,0,1,4,4,sc,0);anchor(ms,M.id(),[.45,.3,.06],[0,0,1]);anchor(ms,M.id(),[.45,.3,-.04],[0,0,-1]);anchor(ms,M.id(),[.2,1.45,0],[0,1,0]);B.push(ms);
      const fl=Part('船旗',0);box(fl,M.ch(M.T(.38,1.35,0),M.S(.3,.18,.02)),PK(r,['#e53935','#ffeb3b','#43a047']),'+z-z');B.push(fl)}},
    {k:'plane',n:'螺旋槳飛機',e:'✈️',f(B,r,c){const bc=PK(r,['#ef5350','#ffca28','#42a5f5','#66bb6a','#eceff1']),m=M.R([0,0,1],-Math.PI/2);
      shell(B,m,t=>[.35*Math.sin(Math.PI*(.15+.85*t))+.05,-1.2+2.4*t],{nu:RI(r,3,4),nv:c>.35?3:2,th:.08,col:(i,j)=>(i+j)%2?bc:'#eceff1',tag:'機身'});
      [-1,1].forEach(s=>{const w=Part('機翼',0);box(w,M.ch(M.T(.15,0,s*.9),M.S(.55,.06,1.3)),bc,'+y-y');B.push(w)});
      const tl=Part('尾翼',0);box(tl,M.ch(M.T(-1.05,.3,0),M.S(.3,.45,.05)),bc,'+z-z');box(tl,M.ch(M.T(-1.05,.05,0),M.S(.3,.05,.8)),bc);B.push(tl);
      const pr=Part('螺旋槳',0);ball(pr,M.ch(M.T(1.25,0,0),M.S(.18)),'#455a64',8);[0,1,2].forEach(k=>box(pr,M.ch(M.T(1.3,0,0),M.R([1,0,0],k*2.09),M.T(0,.3,0),M.S(.04,.55,.12)),'#5d4037'));anchor(pr,M.id(),[1.38,0,0],[1,0,0]);B.push(pr);
      const ck=Part('駕駛座',1);box(ck,M.ch(M.T(.1,-.05,0),M.S(.4,.15,.35)),'#6d4c41','+y');ball(ck,M.ch(M.T(.05,.15,0),M.S(.18)),'#ffe0b2',8);B.push(ck);
      const en=Part('引擎',2);cyl(en,M.ch(M.T(.75,0,0),M.R([0,0,1],Math.PI/2),M.S(.4,.4,.4)),'#78909c',10);anchor(en,M.id(),[.75,.2,0],[0,1,0]);anchor(en,M.id(),[.75,-.2,0],[0,-1,0]);B.push(en)}},
    {k:'chest',n:'寶箱',e:'🧰',f(B,r,c){const wc=PK(r,['#8d6e63','#a1887f','#6d4c41','#5d4037']),gc='#ffca28';
      boxShell(B,M.T(0,-.3,0),1.8,1,1.2,{th:.1,col:wc,faces:'+x-x+z-z-y',lay:0,tag:'箱板',colF:(pt,k,cc,s)=>{if(k==='+z'||k==='-z')[-.6,.6].forEach(x=>box(pt,M.ch(M.T(x,-.3,cc[2]+(k==='+z'?.06:-.06)),M.S(.12,1,.04)),gc))}});
      const lid=Part('箱蓋',0);patch(lid,M.T(0,.2,0),(u,v,rr)=>[-.9+1.8*v,.5*Math.sin(u)*rr,.6*Math.cos(u)*rr],0,Math.PI,0,1,.85,1,8,4,wc,2);box(lid,M.ch(M.T(0,.35,.62),M.S(.25,.3,.08)),gc);B.push(lid);
      if(c>.35){const tr=Part('托盤',1);box(tr,M.ch(M.T(0,.05,0),M.S(1.55,.06,.95)),'#4e342e','+y');B.push(tr)}
      const gm=Part('寶物',1);for(let k=0;k<6;k++){const x=-.55+k*.22;ball(gm,M.ch(M.T(x,-.1+(k%2)*.1,(k%3-1)*.25),M.S(.18)),PK(r,['#e91e63','#00bcd4','#8bc34a','#ffeb3b','#9c27b0']),6);if(k%2)anchor(gm,M.id(),[x,.0+(k%2)*.1,(k%3-1)*.25],[0,1,0])}
      cyl(gm,M.ch(M.T(.4,-.35,0),M.S(.6,.25,.6)),gc,10);anchor(gm,M.id(),[.4,-.22,0],[0,1,0]);B.push(gm)}},
    {k:'planet',n:'星球',e:'🪐',f(B,r,c){const h=RI(r,0,360),nu=RI(r,4,5+c*5);
      shell(B,M.id(),sphP,{nu,nv:c>.3?3:2,th:.08,col:(i,j)=>hsl(h+((i*7+j*3)%5)*10,60,45+(j%2)*12),tag:'地殼'});
      shell(B,M.S(.9),sphP,{nu:Math.max(3,nu-2),nv:2,th:.3,col:(i,j)=>(i+j)%2?'#ff7043':'#ff8a65',lay:1,tag:'地函',u0:.3,u1:.3+Math.PI*2});
      const core=Part('地核',2);ball(core,M.S(1.1),'#ffd54f',12);[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].forEach(n=>anchor(core,M.id(),V.mul(n,.55),n));B.push(core);
      const ring=Part('星環',0);patch(ring,M.R([1,0,1],.4),(u,v,rr)=>[(1.3+.4*v)*Math.cos(u),(rr-.5)*.04,(1.3+.4*v)*Math.sin(u)],0,Math.PI*2,0,1,0,1,28,2,hsl(h+180,50,70),0);
      const rm=M.R([1,0,1],.4);for(let k=0;k<4;k++){const a=k*1.57+.3;anchor(ring,rm,[1.5*Math.cos(a),.02,1.5*Math.sin(a)],[0,1,0])}B.push(ring)}},
    {k:'tv',n:'復古電視',e:'📺',f(B,r,c){const bc=PK(r,['#8d6e63','#ef9a9a','#80cbc4','#ffe082','#b39ddb']);
      boxShell(B,M.id(),1.8,1.3,1,{th:.08,col:k=>k==='+z'?'#263238':bc,faces:'+x-x+y-y-z+z',lay:0,tag:'外殼',colF:(pt,k)=>{if(k==='+z'){box(pt,M.ch(M.T(-.15,0,.51),M.S(1.2,.95,.03)),'#4dd0e1');ball(pt,M.ch(M.T(.68,.25,.52),M.S(.15,.15,.05)),'#ffca28',8);ball(pt,M.ch(M.T(.68,-.1,.52),M.S(.15,.15,.05)),'#ffca28',8)}}});
      const ant=Part('天線',0);[-1,1].forEach(s=>cyl(ant,M.ch(M.T(s*.2,.95,0),M.R([0,0,1],-s*.5),M.S(.03,.7,.03)),'#9e9e9e',5));ball(ant,M.ch(M.T(0,.67,0),M.S(.25,.12,.2)),'#616161',8);anchor(ant,M.id(),[0,.73,0],[0,1,0]);B.push(ant);
      const bd=Part('電路板',1);box(bd,M.ch(M.T(0,0,-.2),M.S(1.4,1,.05)),'#2e7d32','+z');for(let k=0;k<6;k++)box(bd,M.ch(M.T(-.5+k*.2,(k%3-1)*.25,-.13),M.S(.12,.12,.1)),PK(r,['#212121','#ffc107','#e53935','#90a4ae']));B.push(bd);
      const tube=Part('映像管',1);patch(tube,M.R([1,0,0],Math.PI/2),lathe(t=>[.45-.3*t,-.1-.5*t]),0,Math.PI*2,0,1,.8,1,10,3,'#455a64',2);B.push(tube);
      const lg=Part('腳架',2);[-1,1].forEach(s=>box(lg,M.ch(M.T(s*.6,-.8,0),M.S(.1,.35,.1)),'#5d4037'));box(lg,M.ch(M.T(0,-.72,0),M.S(1.5,.06,.7)),'#5d4037','-y');B.push(lg)}},
    {k:'lighthouse',n:'燈塔',e:'🗼',f(B,r,c){const sc=PK(r,['#e53935','#1e88e5','#43a047']),nv=RI(r,2,3+c*2);
      shell(B,M.id(),t=>[.55-.2*t,-1+1.7*t],{nu:RI(r,3,4),nv,th:.08,col:(i,j)=>j%2?sc:'#fafafa',tag:'塔身'});
      const lt=Part('燈室',0);cyl(lt,M.ch(M.T(0,.85,0),M.S(.6,.3,.6)),'#fff59d',10);patch(lt,M.T(0,1,0),lathe(t=>[.42*(1-t),t*.35]),0,Math.PI*2,0,1,.8,1,10,3,sc,1);anchor(lt,M.id(),[.3,.85,0],[1,0,0]);anchor(lt,M.id(),[-.3,.85,0],[-1,0,0]);B.push(lt);
      const st=Part('樓梯',1);for(let k=0;k<10;k++)box(st,M.ch(M.R([0,1,0],k*.7),M.T(.18,-.9+k*.16,0),M.S(.25,.04,.1)),'#8d6e63');cyl(st,M.ch(M.T(0,-.15,0),M.S(.12,1.6,.12)),'#90a4ae',6);anchor(st,M.id(),[0,.66,0],[0,1,0]);anchor(st,M.id(),[.06,-.1,0],[1,0,0]);B.push(st);
      const rk=Part('礁石',2);ball(rk,M.ch(M.T(0,-1.05,0),M.S(1.6,.35,1.4)),'#78909c',10);anchor(rk,M.id(),[.7,-1,0],[.6,.8,0]);anchor(rk,M.id(),[-.7,-1,0],[-.6,.8,0]);anchor(rk,M.id(),[0,-1.2,0],[0,-1,0]);B.push(rk)}},
    {k:'icecream',n:'冰淇淋',e:'🍦',f(B,r,c){const ns=RI(r,1,1+c*2.2);
      shell(B,M.id(),t=>[.05+.45*t,-1.2+1.2*t],{nu:RI(r,3,4),nv:c>.4?2:1,th:.07,col:(i,j)=>(i+j)%2?'#d7a86e':'#c8955a',tag:'甜筒'});
      for(let k=0;k<ns;k++){const cc=PK(r,['#f48fb1','#fff59d','#a5d6a7','#ce93d8','#ffffff','#8d6e63','#80deea']);
        shell(B,M.ch(M.T(0,.25+k*.55,0),M.S(.55-k*.06)),sphP,{nu:RI(r,2,3),nv:2,th:.35,col:cc,tag:'冰淇淋球',lay:0,u0:k,u1:k+Math.PI*2})}
      const tp=Part('配料',0);ball(tp,M.ch(M.T(0,.25+ns*.55,0),M.S(.18)),'#d32f2f',8);cyl(tp,M.ch(M.T(.05,.4+ns*.55,0),M.R([0,0,1],.4),M.S(.02,.2,.02)),'#4e342e',4);box(tp,M.ch(M.T(-.2,.1+ns*.55,0),M.R([0,0,1],.6),M.S(.08,.4,.08)),'#5d4037');anchor(tp,M.id(),[0,.35+ns*.55,0],[0,1,0]);B.push(tp);
      const fill=Part('內餡',1);solid(fill,M.id(),t=>[.05+.38*t,-1.1+1.1*t],'#ffe0b2',8);anchor(fill,M.id(),[0,0,0],[0,1,0]);anchor(fill,M.id(),[.2,-.4,0],[1,0,0]);B.push(fill)}},
    {k:'bear',n:'小熊',e:'🧸',f(B,r,c){const bc=PK(r,['#a1887f','#ffcc80','#f8bbd0','#bcaaa4','#fff9c4']);
      shell(B,M.ch(M.T(0,-.35,0),M.S(.75,.85,.7)),sphP,{nu:RI(r,3,4+c*2),nv:2,th:.12,col:(i,j)=>j?bc:mix(bc,'#ffffff',.3),tag:'身體'});
      shell(B,M.ch(M.T(0,.65,0),M.S(.6)),sphP,{nu:RI(r,2,3+c*2),nv:2,th:.15,col:bc,tag:'頭',u0:1,u1:1+Math.PI*2});
      const fc=Part('臉',0);ball(fc,M.ch(M.T(0,.58,.53),M.S(.3,.22,.12)),mix(bc,'#ffffff',.4),8);ball(fc,M.ch(M.T(0,.63,.6),M.S(.09,.07,.06)),'#3e2723',6);[-1,1].forEach(s=>{ball(fc,M.ch(M.T(s*.18,.78,.5),M.S(.07)),'#3e2723',6);ball(fc,M.ch(M.T(s*.42,1.05,0),M.S(.22,.22,.12)),bc,8)});anchor(fc,M.id(),[0,.58,.59],[0,0,1]);anchor(fc,M.id(),[.42,1.15,0],[0,1,0]);B.push(fc);
      [-1,1].forEach(s=>{const lm=Part('手腳',0);ball(lm,M.ch(M.T(s*.75,-.25,.1),M.S(.22,.4,.22)),bc,8);ball(lm,M.ch(M.T(s*.35,-1.05,.2),M.S(.25,.22,.32)),bc,8);anchor(lm,M.id(),[s*.95,-.2,.1],[s,0,0]);anchor(lm,M.id(),[s*.35,-1.05,.5],[0,0,1]);B.push(lm)});
      const st=Part('棉花',1);ball(st,M.ch(M.T(0,-.3,0),M.S(1.1,1.2,1)),'#fafafa',10);ball(st,M.ch(M.T(0,.65,0),M.S(.8)),'#fafafa',8);anchor(st,M.id(),[0,-.3,.5],[0,0,1]);anchor(st,M.id(),[0,-.3,-.5],[0,0,-1]);anchor(st,M.id(),[0,1.05,0],[0,1,0]);B.push(st);
      const hr=Part('小愛心',2);ball(hr,M.ch(M.T(0,-.2,0),M.S(.3,.28,.2)),'#e91e63',8);anchor(hr,M.id(),[0,-.2,.1],[0,0,1]);B.push(hr)}},
    {k:'windmill',n:'風車',e:'🌬️',f(B,r,c){const wc=PK(r,['#fff3e0','#ffe0b2','#e1f5fe','#f1f8e9']),rc=PK(r,['#6d4c41','#c62828','#1565c0']);
      shell(B,M.id(),t=>[.6-.2*t,-1+1.6*t],{nu:RI(r,3,4+c*2),nv:c>.4?2:1,th:.08,col:(i,j)=>(i+j)%2?wc:mix(wc,'#000000',.06),tag:'塔身'});
      const rf=Part('塔頂',0);patch(rf,M.T(0,.6,0),lathe(t=>[.48*(1-t),t*.5]),0,Math.PI*2,0,1,.85,1,12,3,rc,2);B.push(rf);
      const hb=Part('扇葉',0);ball(hb,M.ch(M.T(0,.55,.5),M.S(.16)),'#5d4037',8);for(let k=0;k<4;k++){const m=M.ch(M.T(0,.55,.55),M.R([0,0,1],k*Math.PI/2+.3),M.T(0,.55,0));box(hb,M.ch(m,M.S(.05,1.05,.02)),'#5d4037');box(hb,M.ch(m,M.T(.12,.1,0),M.S(.22,.8,.015)),'#fafafa')}anchor(hb,M.id(),[0,.55,.6],[0,0,1]);B.push(hb);
      const gr=Part('磨坊',1);cyl(gr,M.ch(M.T(0,-.2,0),M.S(.55,.6,.55)),'#bdbdbd',10);anchor(gr,M.id(),[0,.1,0],[0,1,0]);anchor(gr,M.id(),[.27,-.2,0],[1,0,0]);B.push(gr);
      const sk=Part('麵粉袋',2);[0,1,2].forEach(k=>ball(sk,M.ch(M.T(-.2+k*.2,-.85,.1*(k-1)),M.S(.2,.25,.2)),'#efebe9',6));anchor(sk,M.id(),[0,-.73,0],[0,1,0]);B.push(sk)}},
    {k:'balloon',n:'熱氣球',e:'🎈',f(B,r,c){const h=RI(r,0,360),nu=RI(r,4,5+c*5),bp=t=>{const a=-Math.PI/2+Math.PI*t;return[Math.cos(a)*(1-.35*Math.max(0,-Math.sin(a))),.3+Math.sin(a)*.95]};
      shell(B,M.id(),bp,{nu,nv:c>.35?2:1,th:.06,col:(i,j)=>hsl(h+(i%3)*40,75,55+(j%2)*10),tag:'氣囊',v0:.12});
      const fire=Part('火焰',1);ball(fire,M.ch(M.T(0,-.55,0),M.S(.2,.35,.2)),'#ff9800',8);ball(fire,M.ch(M.T(0,-.5,0),M.S(.1,.2,.1)),'#ffeb3b',6);cyl(fire,M.ch(M.T(0,-.75,0),M.S(.18,.12,.18)),'#616161',8);anchor(fire,M.id(),[0,-.75,.09],[0,0,1]);anchor(fire,M.id(),[0,-.69,0],[0,1,0]);B.push(fire);
      const rp=Part('吊繩',0);for(let k=0;k<4;k++){const a=k*1.57+.78;box(rp,M.ch(M.T(Math.cos(a)*.3,-.85,Math.sin(a)*.3),M.R([-Math.sin(a),0,Math.cos(a)],.15),M.S(.02,.5,.02)),'#4e342e')}anchor(rp,M.id(),[.3,-.85,0],[1,0,0]);B.push(rp);
      boxShell(B,M.T(0,-1.25,0),.65,.4,.65,{th:.06,col:'#a1887f',faces:'+x-x+z-z-y',lay:1,tag:'籃子'});
      const ps=Part('乘客',2);ball(ps,M.ch(M.T(0,-1.05,0),M.S(.22)),'#ffe0b2',8);ball(ps,M.ch(M.T(0,-1.25,0),M.S(.28,.3,.22)),PK(r,['#42a5f5','#ec407a','#66bb6a']),8);anchor(ps,M.id(),[0,-.94,0],[0,1,0]);B.push(ps)}},
    {k:'cube',n:'方塊立方',e:'🧊',f(B,r,c){const N=c>.55?3:2,s=1.9/N,h=RI(r,0,360);
      const ctr=(N-1)/2;for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++){const q=[x-ctr,y-ctr,z-ctr];if(N===3&&!q.some(v=>Math.abs(v)===1))continue;
        const pt=Part('方塊',0),cf={};let anc='';[['x',0],['y',1],['z',2]].forEach(([a,i])=>{if(q[i]===ctr){cf['+'+a]=hsl(h+i*90,70,55);anc+='+'+a}if(q[i]===-ctr){cf['-'+a]=hsl(h+i*90+45,70,60);anc+='-'+a}});
        box(pt,M.ch(M.T(q[0]*s,q[1]*s,q[2]*s),M.S(s*.94)),'#263238',anc,cf);pt.A=pt.A.filter((a,k)=>k%5===0);B.push(pt)}
      const core=Part('核心',1);ball(core,M.S(N===3?.7:.5),'#ffd54f',10);[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].forEach(n=>anchor(core,M.id(),V.mul(n,N===3?.35:.25),n));if(N===3)B.push(core)}},
    {k:'teapot',n:'茶壺',e:'🫖',f(B,r,c){const tc=PK(r,['#e1f5fe','#fce4ec','#fff8e1','#e8f5e9','#ede7f6']),pc=PK(r,['#1e88e5','#d81b60','#43a047','#8e24aa']),bp=t=>{const a=-Math.PI/2+Math.PI*t;return[Math.cos(a)*(.95+.1*Math.sin(a)),Math.sin(a)*.7-.2]};
      shell(B,M.id(),bp,{nu:RI(r,3,4+c*3),nv:c>.4?2:1,th:.08,col:(i,j)=>(i+j)%2?tc:mix(tc,pc,.35),tag:'壺身',v0:.05,v1:.92});
      const ld=Part('壺蓋',0);patch(ld,M.T(0,.42,0),lathe(t=>[.42*(1-t*t),t*.25]),0,Math.PI*2,0,1,.85,1,12,3,pc,0);ball(ld,M.ch(M.T(0,.72,0),M.S(.15)),pc,6);anchor(ld,M.id(),[0,.6,.2],[0,.8,.6]);anchor(ld,M.id(),[0,.6,-.2],[0,.8,-.6]);B.push(ld);
      const sp=Part('壺嘴',0);for(let k=0;k<5;k++)cyl(sp,M.ch(M.T(.95+k*.1,-.2+k*.12,0),M.R([0,0,1],-.7),M.S(.2-k*.02,.16,.2-k*.02)),tc,8);anchor(sp,M.id(),[1.05,0,.1],[0,0,1]);B.push(sp);
      const hd=Part('把手',0);for(let k=0;k<9;k++){const a=-Math.PI/2+k*Math.PI/8;box(hd,M.ch(M.T(-1.05-.35*Math.cos(a),-.2+.35*Math.sin(a),0),M.R([0,0,1],a),M.S(.1,.14,.1)),pc)}anchor(hd,M.id(),[-1.42,-.2,0],[-1,0,0]);B.push(hd);
      const tea=Part('茶葉',1);ball(tea,M.ch(M.T(0,-.3,0),M.S(1.5,.6,1.5)),'#8bc34a',10);anchor(tea,M.id(),[0,0,0],[0,1,0]);anchor(tea,M.id(),[.4,-.05,0],[.3,1,0]);anchor(tea,M.id(),[0,-.6,0],[0,-1,0]);B.push(tea)}},
    {k:'train',n:'小火車',e:'🚂',f(B,r,c){const bc=PK(r,['#c62828','#1565c0','#2e7d32','#f9a825']);
      shell(B,M.ch(M.T(.3,0,0),M.R([0,0,1],-Math.PI/2)),t=>[.4,-.6+1.2*t],{nu:RI(r,3,4),nv:c>.4?2:1,th:.08,col:(i,j)=>(i+j)%2?bc:'#212121',tag:'鍋爐'});
      boxShell(B,M.T(-.65,.15,0),.7,.9,.9,{th:.07,col:bc,faces:'+x-x+z-z+y',lay:0,tag:'駕駛室'});
      const sm=Part('煙囪',0);patch(sm,M.T(.65,.35,0),lathe(t=>[.12+.1*t*t,t*.45]),0,Math.PI*2,0,1,.7,1,10,3,'#212121',1);B.push(sm);
      for(let k=0;k<3;k++)[-1,1].forEach(s=>{const wh=Part('車輪',0);cyl(wh,M.ch(M.T(-.6+k*.55,-.45,s*.48),M.R([1,0,0],Math.PI/2),M.S(.42,.08,.42)),'#424242',12);anchor(wh,M.id(),[-.6+k*.55,-.45,s*.53],[0,0,s]);B.push(wh)});
      const fr=Part('火爐',1);box(fr,M.ch(M.T(.3,0,0),M.S(.9,.5,.5)),'#ff7043','+y');B.push(fr);
      const cl=Part('煤炭',1);for(let k=0;k<5;k++)ball(cl,M.ch(M.T(-.65+(k%3-1)*.15,-.1+(k>2?.12:0),(k%2-.5)*.2),M.S(.15)),'#263238',5);anchor(cl,M.id(),[-.65,.08,0],[0,1,0]);B.push(cl);
      const ch=Part('底盤',2);box(ch,M.ch(M.T(-.1,-.35,0),M.S(1.9,.12,.8)),'#37474f','-y+y');B.push(ch)}},
    {k:'gift',n:'禮物盒',e:'🎁',f(B,r,c){const nn=RI(r,1,1+c*2.2);let s=1.9;
      for(let k=0;k<nn;k++){const h=RI(r,0,360),cc=hsl(h,70,55),rc=hsl(h+150,70,60);boxShell(B,M.id(),s,s,s,{th:.07,col:cc,lay:k,tag:k?'內盒':'禮盒',colF:(pt,fk,ce,sz)=>{const ax=fk.includes('x')?0:fk.includes('y')?1:2;const o=[0,0,0];o[ax]=fk[0]==='+'?.01:-.01;
          box(pt,M.ch(M.T(ce[0]+o[0],ce[1]+o[1],ce[2]+o[2]),M.S(ax===0?sz[0]+.01:.18,ax===1?sz[1]+.01:(ax===0?.18:sz[1]),ax===2?sz[2]+.01:(ax===0?sz[2]:.18))),rc)}});s*=.7}
      const tg=Part('驚喜',nn);ball(tg,M.S(s*.8),PK(r,['#ffd54f','#f06292','#4dd0e1']),10);anchor(tg,M.id(),[0,s*.4,0],[0,1,0]);anchor(tg,M.id(),[0,-s*.4,0],[0,-1,0]);anchor(tg,M.id(),[s*.4,0,0],[1,0,0]);B.push(tg)}},
    {k:'doll',n:'套娃',e:'🪆',f(B,r,c){const nn=RI(r,2,2+c*2),dp=t=>{const a=-Math.PI/2+Math.PI*t;const y=Math.sin(a);return[(.75+.25*Math.cos(Math.PI*(y+1)/2*1.2))*Math.cos(a)*.75,y*1.1]};let s=1;
      for(let k=0;k<nn;k++){const h=RI(r,0,360);shell(B,M.S(s),dp,{nu:2,nv:2,th:.08,col:(i,j)=>j?hsl(h,70,85):hsl(h,70,50),lay:k,tag:'套娃',u0:k*.8+.3,u1:k*.8+.3+Math.PI*2,anc:2});s*=.78}
      const tg=Part('小娃娃',nn);ball(tg,M.ch(M.S(s*.6,s*.9,s*.6)),'#ffcc80',10);ball(tg,M.ch(M.T(0,s*.35,s*.25),M.S(s*.25)),'#fff',6);anchor(tg,M.id(),[0,0,s*.3],[0,0,1]);anchor(tg,M.id(),[0,s*.45,0],[0,1,0]);anchor(tg,M.id(),[0,-s*.45,0],[0,-1,0]);B.push(tg)}},
    {k:'mushroom',n:'蘑菇屋',e:'🍄',f(B,r,c){const cc=PK(r,['#e53935','#8e24aa','#fb8c00','#1e88e5']),cp=t=>{const a=Math.PI/2*t;return[1.15*Math.cos(a)+.05,.3+.8*Math.sin(a)]};
      shell(B,M.id(),cp,{nu:RI(r,3,4+c*4),nv:c>.4?2:1,th:.12,col:(i,j)=>(i+j)%2?cc:mix(cc,'#ffffff',.25),tag:'菇傘'});
      const dots=Part('白點',0);for(let k=0;k<6;k++){const a=k*1.05;ball(dots,M.ch(M.T(Math.cos(a)*.7,1,Math.sin(a)*.7),M.S(.18,.08,.18)),'#fff',6)}anchor(dots,M.id(),[.7,1.06,0],[0,1,0]);B.push(dots);
      shell(B,M.id(),t=>[.55+.05*Math.sin(Math.PI*t),-1+1.3*t],{nu:RI(r,2,4),nv:1,th:.1,col:'#fff3e0',lay:1,tag:'菇柄',u0:.5,u1:.5+Math.PI*2});
      const rm=Part('房間',2);box(rm,M.ch(M.T(0,-.6,0),M.S(.5,.35,.4)),'#8d6e63','+y');ball(rm,M.ch(M.T(0,-.1,0),M.S(.25)),'#ffeb3b',6);anchor(rm,M.id(),[0,.02,0],[0,1,0]);B.push(rm)}},
    {k:'vase',n:'花瓶',e:'🏺',f(B,r,c){const h=RI(r,0,360),vp=t=>[.35+.55*Math.sin(Math.PI*Math.min(1,t*1.1))*(1-.3*t)+.12*t*t,-1+2*t];
      shell(B,M.id(),vp,{nu:RI(r,3,4+c*4),nv:RI(r,2,2+c*2),th:.07,col:(i,j)=>j%2?hsl(h,55,50):hsl(h+30,45,85),tag:'瓷片'});
      const fl=Part('花',0);for(let k=0;k<3;k++){const a=k*2.1;cyl(fl,M.ch(M.T(Math.cos(a)*.1,1.25,Math.sin(a)*.1),M.S(.03,.7,.03)),'#558b2f',4);ball(fl,M.ch(M.T(Math.cos(a)*.15,1.6+k*.08,Math.sin(a)*.15),M.S(.25,.12,.25)),hsl(h+120+k*40,80,65),8)}anchor(fl,M.id(),[.15,1.67,0],[0,1,0]);B.push(fl);
      const wt=Part('水',1);solid(wt,M.id(),t=>[.3+.4*Math.sin(Math.PI*t*.95),-.9+1.3*t],'#4fc3f7',10);anchor(wt,M.id(),[0,.4,0],[0,1,0]);anchor(wt,M.id(),[.6,-.2,0],[1,0,0]);anchor(wt,M.id(),[-.6,-.2,0],[-1,0,0]);B.push(wt)}},
    {k:'clock',n:'鬧鐘',e:'⏰',f(B,r,c){const bc=PK(r,['#e53935','#1e88e5','#fdd835','#43a047','#ec407a']),m=M.R([1,0,0],Math.PI/2);
      shell(B,m,t=>[1,-.35+.7*t],{nu:RI(r,3,4+c*4),nv:1,th:.1,col:(i)=>i%2?bc:mix(bc,'#ffffff',.2),tag:'外框'});
      const fc=Part('鐘面',0);patch(fc,M.T(0,0,.32),(u,v,rr)=>[v*.92*Math.cos(u),v*.92*Math.sin(u),(rr-1)*.04],0,Math.PI*2,0,1,0,1,20,2,'#fffde7',0);for(let k=0;k<12;k++){const a=k*Math.PI/6;box(fc,M.ch(M.T(Math.cos(a)*.75,Math.sin(a)*.75,.34),M.R([0,0,1],a),M.S(.12,.04,.02)),'#37474f')}
        box(fc,M.ch(M.T(0,.22,.35),M.S(.05,.45,.02)),'#212121');box(fc,M.ch(M.T(.15,0,.36),M.S(.32,.05,.02)),'#212121');[[.5,.3],[-.5,.3],[.3,-.5],[-.3,-.5]].forEach(([x,y])=>anchor(fc,M.id(),[x,y,.34],[0,0,1]));B.push(fc);
      [-1,1].forEach(s=>{const bl=Part('鈴鐺',0);patch(bl,M.ch(M.T(s*.6,.95,0),M.R([0,0,1],-s*.5)),lathe(t=>[.35*Math.sin(Math.PI/2*(1-t))+.02,t*.3]),0,Math.PI*2,0,1,.8,1,10,3,'#ffd54f',1);B.push(bl)});
      const gr=Part('齒輪組',1);for(let k=0;k<3;k++){const gm=M.ch(M.T(-.3+k*.3,(k%2)*.2-.1,0),M.R([1,0,0],Math.PI/2),M.S(.4-k*.05,.12,.4-k*.05));cyl(gr,gm,PK(r,['#ffc107','#bdbdbd','#ff7043']),12)}anchor(gr,M.id(),[0,.1,.07],[0,0,1]);anchor(gr,M.id(),[0,.1,-.07],[0,0,-1]);B.push(gr);
      const bk=Part('背蓋',1);patch(bk,M.T(0,0,-.32),(u,v,rr)=>[v*.92*Math.cos(u),v*.92*Math.sin(u),(1-rr)*.04],0,Math.PI*2,0,1,0,1,20,2,'#b0bec5',0);[[.5,.3],[-.5,-.3]].forEach(([x,y])=>anchor(bk,M.id(),[x,y,-.34],[0,0,-1]));B.push(bk)}},
    {k:'submarine',n:'潛水艇',e:'🛥️',f(B,r,c){const bc=PK(r,['#fdd835','#ff7043','#26a69a','#7e57c2']),m=M.R([0,0,1],-Math.PI/2);
      shell(B,m,t=>[.55*Math.sqrt(Math.max(0,Math.sin(Math.PI*t)))+.02,-1.3+2.6*t],{nu:RI(r,3,4),nv:RI(r,2,3+c),th:.08,col:(i,j)=>(i+j)%2?bc:mix(bc,'#ffffff',.2),tag:'艇身'});
      const tw=Part('瞭望塔',0);box(tw,M.ch(M.T(.1,.6,0),M.S(.5,.4,.3)),bc,'+y+x-x');cyl(tw,M.ch(M.T(.2,.95,0),M.S(.05,.4,.05)),'#616161',5);B.push(tw);
      const pr=Part('螺旋槳',0);for(let k=0;k<3;k++)box(pr,M.ch(M.T(-1.35,0,0),M.R([1,0,0],k*2.09),M.T(0,.2,0),M.S(.04,.35,.12)),'#78909c');anchor(pr,M.id(),[-1.4,0,0],[-1,0,0]);B.push(pr);
      const cr=Part('船員艙',1);box(cr,M.ch(M.T(0,-.05,0),M.S(1.4,.5,.5)),'#90a4ae','+y-y+z-z');ball(cr,M.ch(M.T(.3,.1,0),M.S(.2)),'#ffe0b2',6);B.push(cr)}},
    {k:'drum',n:'大鼓',e:'🥁',f(B,r,c){const bc=PK(r,['#c62828','#1565c0','#6a1b9a','#2e7d32']);
      shell(B,M.id(),t=>[.95,-.55+1.1*t],{nu:RI(r,3,5+c*3),nv:1,th:.08,col:i=>i%2?bc:'#fafafa',tag:'鼓身'});
      [-1,1].forEach(s=>{const hd=Part('鼓皮',0);patch(hd,M.T(0,s*.57,0),(u,v,rr)=>[v*.97*Math.cos(u),(rr-1)*.03*s,v*.97*Math.sin(u)],0,Math.PI*2,0,1,0,1,18,2,'#fff8e1',0);[0,1.57,3.14,4.71].forEach(a=>anchor(hd,M.id(),[Math.cos(a)*.6,s*.58,Math.sin(a)*.6],[0,s,0]));B.push(hd)});
      const st=Part('鼓棒',0);[-1,1].forEach(s=>{cyl(st,M.ch(M.T(s*.3,.9,0),M.R([0,0,1],s*.6),M.S(.05,.8,.05)),'#d7a86e',5);ball(st,M.ch(M.T(s*.53,1.2,0),M.S(.1)),'#fafafa',6)});anchor(st,M.id(),[.3,.92,.03],[0,0,1]);B.push(st);
      const in1=Part('響線',1);for(let k=0;k<5;k++)cyl(in1,M.ch(M.T(-.4+k*.2,0,0),M.S(.03,1,.03)),'#bdbdbd',4);anchor(in1,M.id(),[0,0,.03],[0,0,1]);anchor(in1,M.id(),[0,0,-.03],[0,0,-1]);B.push(in1)}},
    {k:'bento',n:'便當盒',e:'🍱',f(B,r,c){const W=2.2,H=.62,D=1.5,fy=-H/2+.07,col=PK(r,['#e53935','#1e88e5','#43a047','#8e24aa','#ff8f00']);
      lidBox(B,r,W,H,D,col,['便當盒','盒蓋'],{deco:ld=>box(ld,M.ch(M.T(0,H/2+.1,0),M.S(.22,.03,D+.1)),'#fff59d')});
      const dv=Part('隔板',2);box(dv,M.ch(M.T(-.3,fy+.18,0),M.S(.04,.36,D-.14)),'#fafafa','+y');box(dv,M.ch(M.T(.45,fy+.18,0),M.S(1.3,.36,.04)),'#fafafa');anchor(dv,M.id(),[.45,fy+.36,0],[0,1,0]);B.push(dv);
      const rc=Part('白飯',2);box(rc,M.ch(M.T(-.7,fy+.12,0),M.S(.75,.24,D-.2)),'#fafafa','+y');ball(rc,M.ch(M.T(-.7,fy+.26,0),M.S(.22,.08,.22)),'#e53935',8);B.push(rc);
      const pool=['飯糰','煎蛋','香腸','花椰菜','小番茄','蝦子'];fillGrid(B,r,pool,.45,0,.8,.75,fy,2+(c>.5?1:0),2,.4,1,'tfs');if(c>.35)it(B,r,PK(r,pool),-.7,fy+.24,0,.42,1,'tf')}},
    {k:'toolbox',n:'工具箱',e:'🧰',f(B,r,c){const W=2.2,H=.95,D=1.1,fy=-H/2+.07,col=PK(r,['#e53935','#1565c0','#ff8f00','#2e7d32']);
      lidBox(B,r,W,H,D,col,['箱壁','箱蓋'],{deco:ld=>{cyl(ld,M.ch(M.T(0,H/2+.25,0),M.R([0,0,1],1.57),M.S(.08,.8,.08)),'#263238',6);[-1,1].forEach(q=>box(ld,M.ch(M.T(q*.4,H/2+.16,0),M.S(.06,.16,.06)),'#263238'))}});
      if(c>.3){const tr=Part('上層托盤',1);box(tr,M.ch(M.T(0,.12,0),M.S(W-.18,.04,D-.18)),mix(col,'#000000',.35));B.push(tr);fillGrid(B,r,['螺帽','捲尺','橡皮擦','螺帽'],0,0,1.3,.4,.14,3,2,.35,0,'t',.3)}
      fillGrid(B,r,['鐵鎚','扳手','螺絲起子','捲尺','鉛筆','尺'],0,0,1.1,.55,fy,2,3,.6,2,'tfs',.15)}},
    {k:'aquarium',n:'魚缸',e:'🐠',f(B,r,c){const W=2.3,H=1.45,D=1.15,fy=-H/2+.18;
      boxShell(B,M.id(),W,H,D,{th:.05,col:'#b3e5fc',faces:'+x-x+z-z',lay:1,tag:'玻璃'});
      const sd=Part('砂石底座',3);box(sd,M.ch(M.T(0,-H/2+.07,0),M.S(W,.14,D)),'#455a64','-y+x-x');box(sd,M.ch(M.T(0,fy-.02,0),M.S(W-.1,.04,D-.1)),'#ffe0b2');B.push(sd);
      const lid=Part('燈蓋',0);box(lid,M.ch(M.T(0,H/2+.04,0),M.S(W+.04,.08,D+.04)),'#37474f','+y');box(lid,M.ch(M.T(0,H/2-.01,0),M.S(W*.7,.02,.2)),'#fff59d');B.push(lid);
      fillGrid(B,r,['水草','石頭','貝殼','小城堡','水草'],0,-.05,1.6,.6,fy,3,2,.45,2,'tf',.2);
      const nf=RI(r,2,3+Math.round(c*3));for(let k=0;k<nf;k++)it(B,r,'魚',R2(r,-.7,.7),R2(r,-.1,.35),R2(r,-.3,.3),.42,1,'tfsb')}},
    {k:'wardrobe',n:'衣櫃',e:'🚪',f(B,r,c){const W=1.7,H=2.2,D=.85,wd=PK(r,['#8d6e63','#d7a86e','#fafafa','#90a4ae']);
      boxShell(B,M.id(),W,H,D,{th:.07,col:wd,faces:'+x-x+y-y-z',lay:2,tag:'櫃身'});
      [-1,1].forEach(q=>{const dr=Part('櫃門',0);box(dr,M.ch(M.T(q*W/4,0,D/2+.035),M.S(W/2-.02,H-.04,.07)),mix(wd,'#ffffff',.12),'+z');cyl(dr,M.ch(M.T(q*.08,0,D/2+.1),M.R([1,0,0],1.57),M.S(.06,.06,.06)),'#ffd54f',6);B.push(dr)});
      const sh=Part('層板',2);box(sh,M.ch(M.T(0,.72,0),M.S(W-.14,.04,D-.14)),mix(wd,'#000000',.15),'+y');cyl(sh,M.ch(M.T(0,.6,0),M.R([0,0,1],1.57),M.S(.04,W-.16,.04)),'#bdbdbd',6);B.push(sh);
      const nc=RI(r,3,4+Math.round(c*2));for(let k=0;k<nc;k++)it(B,r,'衣服',-W/2+.25+k*(W-.5)/Math.max(1,nc-1),.6,0,.8,1,'f');
      fillGrid(B,r,['帽子','書','帽子'],0,0,.9,0,.74,2,1,.45,1,'tf');fillGrid(B,r,['鞋子','鞋子','紙箱'],0,0,.9,0,-H/2+.07,2,1,.5,1,'tf')}},
    {k:'pizza',n:'披薩盒',e:'🍕',f(B,r,c){const W=2.2,H=.34,cb='#d7a86e',fy=-H/2+.07;
      lidBox(B,r,W,H,W,cb,['紙盒','盒蓋'],{deco:ld=>{cyl(ld,M.ch(M.T(0,H/2+.095,0),M.S(1,.01,1)),'#e53935',16)}});
      const lin=Part('烘焙紙',2);patch(lin,M.id(),(u,v,rr)=>[v*.98*Math.cos(u),fy+(rr-1)*.01,v*.98*Math.sin(u)],0,Math.PI*2,0,1,0,1,18,2,'#fff8e1',0);[0,2.1,4.2].forEach(a=>anchor(lin,M.id(),[Math.cos(a)*.4,fy,Math.sin(a)*.4],[0,1,0]));B.push(lin);
      const ns=RI(r,5,6+Math.round(c*3)),top=PK(r,['#e53935','#43a047','#6d4c41','#ffd54f']);
      for(let k=0;k<ns;k++){const a0=k*Math.PI*2/ns+.02,a1=(k+1)*Math.PI*2/ns-.02,pt=Part('披薩',1);patch(pt,M.id(),(u,v,rr)=>[v*.9*Math.cos(u),fy+.01+rr*.07,v*.9*Math.sin(u)],a0,a1,0,1,0,1,4,3,'#ffca28',0);
        patch(pt,M.id(),(u,v,rr)=>[(.82+v*.1)*Math.cos(u),fy+.03+rr*.08,(.82+v*.1)*Math.sin(u)],a0,a1,0,1,0,1,4,1,'#d7a86e',0);
        for(let q=0;q<2;q++){const a=a0+(a1-a0)*(.3+.4*q),rr=.35+.3*q;cyl(pt,M.ch(M.T(Math.cos(a)*rr,fy+.09,Math.sin(a)*rr),M.S(.14,.02,.14)),top,8)}
        const am=(a0+a1)/2;anchor(pt,M.id(),[Math.cos(am)*.55,fy+.08,Math.sin(am)*.55],[0,1,0]);anchor(pt,M.id(),[Math.cos(am)*.3,fy+.08,Math.sin(am)*.3],[0,1,0]);B.push(pt)}}},
    {k:'candyjar',n:'糖果罐',e:'🍬',f(B,r,c){const jp=t=>[.9+.12*Math.sin(Math.PI*t),-1+1.8*t];
      shell(B,M.id(),jp,{nu:RI(r,3,4+Math.round(c*2)),nv:c>.5?2:1,th:.05,col:(i,j)=>(i+j)%2?'#e1f5fe':'#b3e5fc',lay:1,tag:'玻璃罐'});
      const lid=Part('罐蓋',0);cyl(lid,M.ch(M.T(0,.88,0),M.S(1.95,.16,1.95)),PK(r,['#e53935','#8e24aa','#ff8f00']),16);ball(lid,M.ch(M.T(0,.98,0),M.S(.3,.15,.3)),'#ffd54f',8);[0,1.57,3.14,4.71].forEach(a=>anchor(lid,M.id(),[Math.cos(a)*.6,.96,Math.sin(a)*.6],[0,1,0]));anchor(lid,M.id(),[0,1.05,0],[0,1,0]);B.push(lid);
      const bt=Part('罐底',3);cyl(bt,M.ch(M.T(0,-1.02,0),M.S(1.9,.06,1.9)),'#81d4fa',16);[0,2.1,4.2].forEach(a=>anchor(bt,M.id(),[Math.cos(a)*.5,-1.06,Math.sin(a)*.5],[0,-1,0]));B.push(bt);
      const pool=['糖果','棒棒糖','巧克力','糖果','甜甜圈'],lv=[[-.98,.55,6],[-.55,.5,5],[-.12,.35,4],[.3,.12,c>.4?2:0]];
      lv.forEach(([y,rad,cnt],li)=>{const a0=r()*6;for(let k=0;k<cnt;k++){const a=a0+k*Math.PI*2/cnt;it(B,r,PK(r,pool),Math.cos(a)*rad,y,Math.sin(a)*rad,.42,2-Math.min(2,li),'ts')}})}},
    {k:'toybox',n:'玩具箱',e:'🧸',f(B,r,c){const W=2.2,H=1.2,D=1.3,fy=-H/2+.07,col=PK(r,['#4fc3f7','#f48fb1','#aed581','#ffd54f']);
      lidBox(B,r,W,H,D,col,['箱壁','箱蓋'],{deco:ld=>[-.6,0,.6].forEach(x=>ball(ld,M.ch(M.T(x,H/2+.1,0),M.S(.25,.05,.25)),PK(r,BRT),8))});
      const pool=['球','積木','小鴨','小汽車','小熊','積木','書'];fillGrid(B,r,pool,0,0,1.4,.7,fy,3,2,.5,2,'tfs');if(c>.3)fillGrid(B,r,pool,0,0,1,.5,fy+.5,2+(c>.6?1:0),2,.42,1,'tf',.25)}},
    {k:'bus',n:'公車',e:'🚌',f(B,r,c){const L=3,W=1.15,H=1.1,bc=PK(r,['#fdd835','#43a047','#1e88e5','#e53935']),fy=-H/2+.08;
      boxShell(B,M.id(),L,H,W,{th:.07,col:k=>k==='+y'?'#eceff1':bc,faces:'+x-x+z-z+y',lay:0,tag:'車殼',colF:(pt,k,cc)=>{if(k==='+z'||k==='-z'){const s=k==='+z'?1:-1;for(let i=0;i<4;i++)box(pt,M.ch(M.T(-1.1+i*.62,.15,s*(W/2+.01)),M.S(.45,.35,.02)),'#81d4fa')}if(k==='+x')box(pt,M.ch(M.T(L/2+.01,.15,0),M.S(.02,.4,W*.8)),'#81d4fa')}});
      const fl=Part('車底',3);box(fl,M.ch(M.T(0,-H/2+.04,0),M.S(L,.08,W)),'#455a64','-y');B.push(fl);
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const wh=Part('輪胎',0);cyl(wh,M.ch(M.T(a*L*.32,-H/2,b*(W/2+.05)),M.R([1,0,0],1.57),M.S(.45,.14,.45)),'#263238',12);anchor(wh,M.id(),[a*L*.32,-H/2,b*(W/2+.13)],[0,0,b]);B.push(wh)});
      const rows=2+Math.round(c*2);for(let i=0;i<rows;i++){const x=-1.1+i*(2.1/Math.max(1,rows-1))*.85,st=Part('座椅',2);[-1,1].forEach(q=>{box(st,M.ch(M.T(x,fy+.15,q*.3),M.S(.3,.06,.36)),'#5c6bc0');box(st,M.ch(M.T(x-.14,fy+.3,q*.3),M.S(.04,.3,.36)),'#5c6bc0')});anchor(st,M.id(),[x,fy+.18,.3],[0,1,0]);anchor(st,M.id(),[x,fy+.18,-.3],[0,1,0]);B.push(st);
        [-1,1].forEach(q=>{if(r()<.75)it(B,r,'乘客',x,fy+.18,q*.3,.45,1,'tf')})}
      const dr=Part('司機座',1);cyl(dr,M.ch(M.T(1.25,fy+.4,.25),M.R([0,0,1],1.2),M.S(.3,.04,.3)),'#212121',10);box(dr,M.ch(M.T(1.1,fy+.15,.25),M.S(.3,.06,.32)),'#8d6e63','+y');B.push(dr)}},
    {k:'truck',n:'貨車',e:'🚚',f(B,r,c){const bc=PK(r,['#e53935','#1e88e5','#43a047','#ff8f00']),L=2,W=1.1,H=1.05,cx=-.35;
      boxShell(B,M.T(cx,.1,0),L,H,W,{th:.06,col:k=>k==='+y'?'#cfd8dc':'#eceff1',faces:'+x+y+z-z',lay:0,tag:'貨櫃'});
      const bd=Part('後門',0);box(bd,M.ch(M.T(cx-L/2-.04,.1,0),M.S(.06,H,W)),'#b0bec5','-x');B.push(bd);
      const cab=Part('車頭',1);box(cab,M.ch(M.T(cx+L/2+.4,-.05,0),M.S(.7,.75,W)),bc,'+x+y');box(cab,M.ch(M.T(cx+L/2+.75,.1,0),M.S(.02,.3,W*.8)),'#81d4fa');B.push(cab);
      const ch=Part('底盤',2);box(ch,M.ch(M.T(0,-.5,0),M.S(3.1,.1,W*.8)),'#37474f','-y');B.push(ch);
      [-.9,0,1.15].forEach(x=>[-1,1].forEach(b=>{const wh=Part('輪胎',0);cyl(wh,M.ch(M.T(x,-.55,b*(W/2)),M.R([1,0,0],1.57),M.S(.42,.14,.42)),'#263238',12);anchor(wh,M.id(),[x,-.55,b*(W/2+.08)],[0,0,b]);B.push(wh)}));
      const fy=.1-H/2+.06;fillGrid(B,r,['木箱','木桶','紙箱','木箱'],cx,0,1.3,.45,fy,3,2,.42,1,'tfs');if(c>.35)fillGrid(B,r,['紙箱','木箱'],cx,0,.9,.4,fy+.42,2,2,.36,0,'t',.3)}},
    {k:'pencilcase',n:'鉛筆盒',e:'✏️',f(B,r,c){const W=2.3,H=.4,D=.95,fy=-H/2+.07,col=PK(r,['#7e57c2','#26a69a','#ec407a','#ffa726']);
      lidBox(B,r,W,H,D,col,['盒身','盒蓋'],{deco:ld=>[-.7,-.3,.4].forEach((x,i)=>ball(ld,M.ch(M.T(x,H/2+.1,i*.15-.15),M.S(.25,.04,.25)),PK(r,BRT),8))});
      const np=RI(r,3,3+Math.round(c*3));for(let k=0;k<np;k++)it(B,r,'鉛筆',-.25,fy,-D/2+.15+k*(D-.3)/Math.max(1,np-1),.75,1,'t');
      it(B,r,'尺',0,fy+.14,0,1.2,0,'t');it(B,r,'橡皮擦',.8,fy,-.2,.55,1,'tf');if(c>.4)it(B,r,'橡皮擦',.8,fy,.2,.5,1,'tf')}},
    {k:'donutbox',n:'甜甜圈盒',e:'🍩',f(B,r,c){const W=2.2,H=.5,D=1.5,fy=-H/2+.07;
      lidBox(B,r,W,H,D,'#f8bbd0',['紙盒','盒蓋'],{lid:'#fce4ec',deco:ld=>box(ld,M.ch(M.T(0,H/2+.095,0),M.S(1.1,.01,.5)),'#ec407a')});
      const pp=Part('襯紙',2);box(pp,M.ch(M.T(0,fy+.005,0),M.S(W-.16,.01,D-.16)),'#fff8e1');[[-.8,-.45],[.8,-.45],[-.8,.45],[.8,.45]].forEach(([x,z])=>anchor(pp,M.id(),[x,fy+.01,z],[0,1,0]));B.push(pp);
      fillGrid(B,r,['甜甜圈'],0,0,1.3,.65,fy+.01,3,2,.62,1,'tf');if(c>.5)it(B,r,'甜甜圈',0,fy+.12,0,.55,0,'t')}},
    {k:'basket',n:'水果籃',e:'🧺',f(B,r,c){const wk=PK(r,['#c8955a','#b07d48','#d7a86e']),wk2=mix(wk,'#000000',.22),nu=RI(r,4,5+c*4);
      shell(B,M.id(),t=>[.95+.25*t,-.7+.78*t],{nu,nv:c>.5?2:1,th:.08,col:(i,j)=>(i+j)%2?wk:wk2,lay:1,tag:'籃子'});
      const bt=Part('籃底',3);patch(bt,M.id(),(u,v,rr)=>[v*.97*Math.cos(u),-.7+(rr-1)*.07,v*.97*Math.sin(u)],0,Math.PI*2,0,1,0,1,16,3,wk2,0);[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]].forEach(([a,b])=>anchor(bt,M.id(),[a,-.775,b],[0,-1,0]));B.push(bt);
      const nap=Part('餐巾',2);patch(nap,M.id(),(u,v,rr)=>[v*.92*Math.cos(u),-.62+(rr-1)*.03+.04*v*v*Math.sin(u*6),v*.92*Math.sin(u)],0,Math.PI*2,0,1,0,1,24,3,PK(r,['#ef5350','#42a5f5','#66bb6a']),0);
      for(let k=0;k<6;k++){const a=k*1.047+.5;anchor(nap,M.id(),[Math.cos(a)*.7,-.6,Math.sin(a)*.7],[0,1,0])}anchor(nap,M.id(),[0,-.6,0],[0,1,0]);B.push(nap);
      /* 水果一層層疊起來：底層一圈、中層一圈、頂上一兩顆 */
      const s=.5,rows=[[-.33,.56,5+(c>.6?1:0)],[.06,.34,c>.2?4:0],[.42,.1,c>.45?2:c>.15?1:0]];
      rows.forEach(([y,rad,cnt],ri)=>{const a0=r()*6;for(let k=0;k<cnt;k++){const a=a0+k*Math.PI*2/cnt,rr=cnt===1?0:rad;fruit(B,r,[Math.cos(a)*rr,y,Math.sin(a)*rr],s*(ri===2?1.1:1),ri?0:1)}});
      if(c>.3){const hd=Part('提把',0);patch(hd,M.id(),(u,v,rr)=>{const R=1.16+(rr-.5)*.08;return[R*Math.cos(u),.05+R*Math.sin(u)*.95,(v-.5)*.16]},.08,Math.PI-.08,0,1,0,1,18,2,wk2,0);
        anchor(hd,M.id(),[0,1.18,0],[0,1,0]);anchor(hd,M.id(),[1.15,.25,0],[1,0,0]);anchor(hd,M.id(),[-1.15,.25,0],[-1,0,0]);B.push(hd)}
      if(c>.55){const bw=Part('蝴蝶結',0);[-1,1].forEach(q=>ball(bw,M.ch(M.T(q*.15,.25,1.1),M.R([0,0,1],q*.5),M.S(.22,.14,.08)),'#ec407a',8));ball(bw,M.ch(M.T(0,.25,1.12),M.S(.09)),'#ad1457',6);anchor(bw,M.id(),[0,.25,1.16],[0,0,1]);B.push(bw)}}},
    {k:'fridge',n:'大冰箱',e:'🧊',f(B,r,c){const W=1.2,H=2,D=.95,bc=PK(r,['#eceff1','#b3e5fc','#f8bbd0','#fff9c4','#c8e6c9']),th=.07,fz=.35;
      boxShell(B,M.id(),W,H,D,{th,col:bc,faces:'+x-x+y-y-z',lay:2,tag:'冰箱殼'});
      [[fz,H/2-th,'冷凍庫門'],[-H/2+th,fz,'冷藏室門']].forEach(([y0,y1,tg])=>{const pt=Part(tg,0),cy=(y0+y1)/2,hh=y1-y0-.02;box(pt,M.ch(M.T(0,cy,D/2+.035),M.S(W,hh,.07)),mix(bc,'#ffffff',.25),'+z');
        box(pt,M.ch(M.T(W*.38,cy,D/2+.1),M.S(.06,hh*.5,.05)),'#90a4ae');B.push(pt)});
      const dv=Part('隔板',1);box(dv,M.ch(M.T(0,fz,0),M.S(W-2*th,.05,D-2*th)),'#cfd8dc','+y');B.push(dv);
      const shelves=c>.4?[-.45]:[];if(c>.75)shelves.push(-.05);shelves.forEach(y=>{const pt=Part('層板',1);box(pt,M.ch(M.T(0,y,0),M.S(W-2*th,.03,D-2*th)),'#e0f7fa');[[-.3,.25],[.3,.25],[0,-.2]].forEach(([a,b])=>anchor(pt,M.id(),[a,y+.016,b],[0,1,0]));B.push(pt)});
      /* 每一層放食物（每樣是獨立零件，螺絲朝前會被門擋住、朝上會被上一層擋住） */
      const floors=[-H/2+th,...shelves.map(y=>y+.015),fz+.025],FOOD=[
        (pt,x,y,z)=>{box(pt,M.ch(M.T(x,y+.2,z),M.S(.2,.4,.2)),'#fafafa','+z+y');box(pt,M.ch(M.T(x,y+.2,z+.101),M.S(.2,.15,.005)),'#42a5f5')},
        (pt,x,y,z)=>{cyl(pt,M.ch(M.T(x,y+.19,z),M.S(.15,.38,.15)),PK(r,['#66bb6a','#ef5350','#ffa726']),8);cyl(pt,M.ch(M.T(x,y+.42,z),M.S(.07,.1,.07)),'#eeeeee',6);anchor(pt,M.id(),[x,y+.47,z],[0,1,0]);anchor(pt,M.id(),[x,y+.2,z+.076],[0,0,1])},
        (pt,x,y,z)=>{box(pt,M.ch(M.T(x,y+.03,z),M.S(.34,.06,.2)),'#ffe0b2','+z');for(let k=0;k<6;k++)ball(pt,M.ch(M.T(x-.12+(k%3)*.12,y+.1,z-.05+(k>2?.1:0)),M.S(.09,.12,.09)),'#fff8e1',6);anchor(pt,M.id(),[x,y+.16,z],[0,1,0])},
        (pt,x,y,z)=>{cyl(pt,M.ch(M.T(x,y+.08,z),M.S(.3,.16,.3)),'#f48fb1',12);ball(pt,M.ch(M.T(x,y+.19,z),M.S(.08)),'#e53935',6);anchor(pt,M.id(),[x+.08,y+.16,z],[0,1,0]);anchor(pt,M.id(),[x,y+.08,z+.15],[0,0,1])},
        (pt,x,y,z)=>{ball(pt,M.ch(M.T(x,y+.12,z),M.S(.26)),PK(r,['#7cb342','#e53935','#ff9800']),10);anchor(pt,M.id(),[x,y+.25,z],[0,1,0]);anchor(pt,M.id(),[x,y+.12,z+.13],[0,0,1])},
        (pt,x,y,z)=>{cyl(pt,M.ch(M.T(x,y+.1,z),M.S(.18,.2,.18)),'#ffca28',10);cyl(pt,M.ch(M.T(x,y+.22,z),M.S(.2,.04,.2)),'#d32f2f',10);anchor(pt,M.id(),[x,y+.24,z],[0,1,0]);anchor(pt,M.id(),[x,y+.1,z+.09],[0,0,1])},
        (pt,x,y,z)=>{patch(pt,M.T(x,y,z),(u,v,rr)=>[v*.16*Math.cos(u),rr*.1,v*.16*Math.sin(u)],0,1.4,0,1,0,1,6,2,'#ffd54f',0);anchor(pt,M.id(),[x+.06,y+.1,z+.05],[0,1,0])}],
        NM=['牛奶','飲料','雞蛋','蛋糕','蔬果','果醬','起司'];
      floors.forEach((fy,fi)=>{const cnt=fi===floors.length-1?RI(r,1,2):RI(r,2,2+Math.round(c*1.4));for(let k=0;k<cnt;k++){const x=-.36+(cnt===1?.36:k*.72/(cnt-1)),z=-.1+r()*.2,fi2=RI(r,0,FOOD.length-1),pt=Part(NM[fi2],1);FOOD[fi2](pt,x,fy,z);B.push(pt)}});
      if(c>.5){const mg=Part('冰箱貼',0);[[-.3,.7],[.25,-.4]].forEach(([x,y])=>ball(mg,M.ch(M.T(x,y,D/2+.08),M.S(.14,.14,.04)),PK(r,['#e53935','#fdd835','#1e88e5']),6));anchor(mg,M.id(),[-.3,.7,D/2+.1],[0,0,1]);B.push(mg)}}},
  ];

  /* ---- 射線與三角形（判斷螺絲拔出去的路有沒有被擋） ---- */
  function prep(pt){const P=pt.P,n=P.length;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],P[i+k]);mx[k]=Math.max(mx[k],P[i+k])}pt.mn=mn;pt.mx=mx;
    pt.ctr=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];pt.F=new Float32Array(P)}
  function rayBox(o,d,mn,mx){let t0=0,t1=1e9;for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-9){if(o[k]<mn[k]||o[k]>mx[k])return false;continue}let a=(mn[k]-o[k])/d[k],b=(mx[k]-o[k])/d[k];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}return true}
  function rayHit(o,d,pt){if(!rayBox(o,d,pt.mn,pt.mx))return false;const F=pt.F;
    for(let i=0;i<F.length;i+=9){const e1x=F[i+3]-F[i],e1y=F[i+4]-F[i+1],e1z=F[i+5]-F[i+2],e2x=F[i+6]-F[i],e2y=F[i+7]-F[i+1],e2z=F[i+8]-F[i+2];
      const px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-10)continue;const inv=1/det;
      const tx=o[0]-F[i],ty=o[1]-F[i+1],tz=o[2]-F[i+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*inv;if(v<0||u+v>1)continue;
      if((e2x*qx+e2y*qy+e2z*qz)*inv>1e-3)return true}return false}
  /* 一顆螺絲被哪些零件擋住：沿法向往外拔（含螺絲頭寬度，取中心＋四周 4 條射線） */
  function blockers(parts,own,a){const o=V.add(a.p,V.mul(a.n,.03)),d=a.n,t=V.nrm(Math.abs(d[1])<.9?V.cross(d,[0,1,0]):V.cross(d,[1,0,0])),b=V.cross(d,t),out=[];
    const rays=[o,V.add(o,V.mul(t,.06)),V.sub(o,V.mul(t,.06)),V.add(o,V.mul(b,.06)),V.sub(o,V.mul(b,.06))];
    parts.forEach((pt,k)=>{if(k===own)return;if(rays.some(q=>rayHit(q,d,pt)))out.push(k)});return out}

  /* ---- 產生關卡：保證有解（照拆的順序配色） ---- */
  function gen(n0){const n=hardN(n0,1.6);
    const seq=[];{const r=rng(9173);const base=LIB.map((_,i)=>i);for(let k=0;k<80;k++){const s=base.slice();for(let i=s.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[s[i],s[j]]=[s[j],s[i]]}seq.push(...s)}}
    const easy=['apple','orange','gift','cube','icecream','drum'],intro={7:'basket',13:'house',19:'fridge'};
    const LK=k=>LIB.findIndex(L=>L.k===k);
    /* 一關放幾個物件：越後面越多 */
    const objN=r=>{const q=r();return n<10?1:n<40?(q<.45?2:1):n<100?(q<.3?3:2):n<200?(q<.55?3:2):(q<.35?4:3)};
    const LAY={2:[[-1.42,0,0],[1.42,0,0]],3:[[-1.42,-.75,.35],[1.42,-.75,-.35],[0,1.5,0]],4:[[-1.42,-1.42,.3],[1.42,-1.42,-.3],[-1.42,1.42,-.3],[1.42,1.42,.3]]};
    for(let att=0;att<30;att++){
      const r=rng(n0*7919+att*131+17),c=Math.min(1,n<6?n*.06:.25+n/160)*R2(r,.75,1);
      const no=intro[n0]?1:objN(r),kis=[n0<6?LK(easy[n0]):intro[n0]?LK(intro[n0]):seq[n0%seq.length]];
      for(let o=1;o<no;o++){let ki,g=0;do ki=seq[(n0*7+o*13+att+(g++))%seq.length];while(kis.includes(ki)&&g<50);kis.push(ki)}
      const Ls=kis.map(k=>LIB[k]),ps=[],offs=no>1?LAY[no]:[[0,0,0]];DEN=n0>=20?1:0;
      Ls.forEach((L,o)=>{const parts=[];L.f(parts,r,c*(no>1?.85:1));const q=parts.filter(p=>p.P.length&&p.A.length);q.forEach(prep);
        /* 每個物件置中、縮到半徑約 1.3，再擺到自己的位置 */
        let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];q.forEach(p=>{for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p.mn[k]);mx[k]=Math.max(mx[k],p.mx[k])}});
        const ce=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];let rad=0;q.forEach(p=>{for(let i=0;i<p.P.length;i+=3)rad=Math.max(rad,Math.hypot(p.P[i]-ce[0],p.P[i+1]-ce[1],p.P[i+2]-ce[2]))});
        const sk=1.3/rad,of=offs[o];q.forEach(p=>{for(let i=0;i<p.P.length;i+=3)for(let k=0;k<3;k++)p.P[i+k]=(p.P[i+k]-ce[k])*sk+of[k];p.A.forEach(a=>{a.p=a.p.map((v,k)=>(v-ce[k])*sk+of[k])});p.obj=o;prep(p)});
        ps.push(...q)});
      DEN=0;const fit=no>1?(Math.max(...offs.map(V.len))+1.3)/1.3:1;
      /* 螺絲數：前 100 關每關多一點，之後繼續慢慢加；物件越多螺絲越多 */
      const base=n<=100?9+n*.45:54+(n-100)*.2,tgt=Math.min(150,Math.round(base*(1+.35*(no-1)))+RI(r,0,3));
      /* 同一個零件（同一面）要拆好幾顆才會掉；螺絲之間保持距離不重疊 */
      const per=n<15?2.2:n<50?3:n<120?4:5,DM=.21;
      const cand=[];ps.forEach((p,k)=>p.A.forEach((_,i)=>cand.push({p:k,ai:i})));for(let i=cand.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]]}
      const sc=[],used=new Set(),near=x=>{const a=ps[x.p].A[x.ai].p;return sc.some(s=>{const b=ps[s.p].A[s.ai].p;return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<DM})},add=x=>{sc.push({p:x.p,ai:x.ai});used.add(x.p*1000+x.ai)};
      ps.forEach((p,k)=>{const want=Math.max(1,Math.min(p.A.length,1+Math.floor(r()*per)));let got=0;const mine=cand.filter(x=>x.p===k);
        for(const x of mine){if(got>=want)break;if(near(x))continue;add(x);got++}if(!got)add(mine[0])});
      for(const x of cand){if(sc.length>=tgt)break;if(used.has(x.p*1000+x.ai)||near(x))continue;add(x)}
      {const cap=Math.min(150,Math.round(tgt*1.25));for(let g=0;sc.length>cap&&g<800;g++){const cnt={};sc.forEach(s=>cnt[s.p]=(cnt[s.p]||0)+1);const i=Math.floor(r()*sc.length);if(cnt[sc[i].p]>1)sc.splice(i,1)}}
      while(sc.length%3){const cnt={};sc.forEach(s=>cnt[s.p]=(cnt[s.p]||0)+1);const i=sc.findIndex(s=>cnt[s.p]>1);if(i<0)break;sc.splice(i,1)}
      /* 每個零件都只剩一顆、湊不成 3 的倍數：改成多加螺絲 */
      while(sc.length%3){const x=cand.find(x=>!sc.some(s=>s.p===x.p&&s.ai===x.ai)&&!near(x))||cand.find(x=>!sc.some(s=>s.p===x.p&&s.ai===x.ai));if(!x)break;add(x)}
      if(sc.length%3||sc.length<6)continue;
      /* 每個錨點的阻擋表（用到才算） */
      const BL=new Map(),bl=(k,ai)=>{const key=k*1000+ai;if(!BL.has(key))BL.set(key,blockers(ps,k,ps[k].A[ai]));return BL.get(key)};
      const alive=new Set(ps.map((_,k)=>k)),rem=new Set(sc.map((_,i)=>i)),order=[];let ok=true;
      while(rem.size){let av=[...rem].filter(i=>bl(sc[i].p,sc[i].ai).every(b=>!alive.has(b)));
        if(!av.length){/* 卡住：把某顆螺絲換到同零件上現在拔得出來的位置 */let fixed=false;
          for(const i of rem){const k=sc[i].p,used=new Set([...rem].filter(j=>sc[j].p===k).map(j=>sc[j].ai));const alt=ps[k].A.map((_,a)=>a).filter(a=>!used.has(a)&&bl(k,a).every(b=>!alive.has(b)));if(alt.length){sc[i].ai=pick(r,alt);fixed=true;break}}
          if(!fixed){ok=false;break}continue}
        /* 稍微偏好外層，拆起來比較像一層一層 */
        av.sort((a,b)=>ps[sc[a].p].lay-ps[sc[b].p].lay);const i=r()<.7?av[Math.floor(r()*Math.min(av.length,Math.max(2,av.length>>1)))]:pick(r,av);
        rem.delete(i);order.push(i);const k=sc[i].p;if(![...rem].some(j=>sc[j].p===k))alive.delete(k)}
      if(!ok){S3.fails=(S3.fails||0)+1;continue}
      sc.forEach(s=>{const a=ps[s.p].A[s.ai];s.pos=a.p;s.n=a.n;s.bl=bl(s.p,s.ai)});
      const K=n<4?3:n<20?4:n<60?5:n<150?6:7;
      const L=Ls[0],name=Ls.map(x=>x.n).join('＋'),emo=Ls.map(x=>x.e).join('');
      return{L,Ls,name,emo,fit,parts:ps,sc,order,...jamPlan(r,order,K,2,5,40+sc.length*3,2+Math.floor(n/12),n<10?2:n<40?3:4)};
    }
    return gen(n0+100000);
  }

  /* ---- WebGL ---- */
  const VS='attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uM;uniform mat4 uVP;varying vec3 vN;varying vec3 vW;varying vec3 vC;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vC=aC;gl_Position=uVP*w;}';
  const FS='precision mediump float;uniform vec3 uK;uniform vec3 uHi;uniform float uA;uniform float uU;uniform float uF;uniform vec3 uCam;varying vec3 vN;varying vec3 vW;varying vec3 vC;void main(){vec3 n=normalize(vN);vec3 v=normalize(uCam-vW);vec3 l=normalize(vec3(-.45,.8,.6));'+
    'float d=max(dot(n,l),0.);vec3 h=normalize(l+v);float s=pow(max(dot(n,h),0.),36.)*.38;float hemi=.5+.5*n.y;vec3 amb=mix(vec3(.42,.38,.55),vec3(.78,.80,.92),hemi);float rim=pow(1.-max(dot(n,v),0.),2.6);'+
    'vec3 base=mix(vC,vC*uK,uU);vec3 c=base*(amb*.72+d*vec3(1.,.95,.86)*.78)+s+rim*.28*vec3(.55,.7,1.)+uHi*(1.-uF);gl_FragColor=vec4(mix(c,uHi,uF),uA);}';
  const FSID='precision mediump float;uniform vec3 uK;void main(){gl_FragColor=vec4(uK,1.);}';
  function prog(gl,vs,fs){const p=gl.createProgram();[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);gl.attachShader(p,sh)});
    gl.bindAttribLocation(p,0,'aP');gl.bindAttribLocation(p,1,'aN');gl.bindAttribLocation(p,2,'aC');gl.linkProgram(p);const u={};['uM','uVP','uK','uHi','uA','uU','uF','uCam'].forEach(k=>u[k]=gl.getUniformLocation(p,k));return{p,u}}
  function mesh(gl,pt){const n=pt.P.length/3,buf=new Float32Array(n*9);for(let i=0;i<n;i++){buf.set(pt.P.slice(i*3,i*3+3),i*9);buf.set(pt.N.slice(i*3,i*3+3),i*9+3);buf.set(pt.C.slice(i*3,i*3+3),i*9+6)}
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);return{b,n}}
  function bind(gl,m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,36,24)}
  /* 螺絲模型：高度朝 +y，頭在 y=0..0.3 */
  function screwMesh(){const pt=Part('screw');cyl(pt,M.ch(M.T(0,.12,0),M.S(1,.24,1)),'#ffffff',14);
    patch(pt,M.T(0,.24,0),lathe(t=>[.5*Math.cos(t*Math.PI/2),.12*Math.sin(t*Math.PI/2)]),0,Math.PI*2,0,1,.999,1,14,3,'#ffffff',0);
    box(pt,M.ch(M.T(0,.36,0),M.S(.62,.06,.13)),'#202020');box(pt,M.ch(M.T(0,.36,0),M.S(.13,.06,.62)),'#202020');cyl(pt,M.ch(M.T(0,-.18,0),M.S(.32,.36,.32)),'#b0bec5',8);return pt}
  function basis(n){const y=V.nrm(n),x=V.nrm(Math.abs(y[1])<.9?V.cross([0,1,0],y):V.cross([1,0,0],y)),z=V.cross(x,y),m=M.id();m[0]=x[0];m[1]=x[1];m[2]=x[2];m[4]=y[0];m[5]=y[1];m[6]=y[2];m[8]=z[0];m[9]=z[1];m[10]=z[2];return m}
  return Object.assign(S3,{gen,LIB,M,V,mesh,bind,prog,VS,FS,FSID,screwMesh,basis,rgb,mix});
})();

const s3Icon='<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M38 14L62 26V50L38 62L14 50V26Z" fill="#6f86a8"/><path d="M38 14L62 26L38 38L14 26Z" fill="#9fb4d0"/><path d="M38 38V62L14 50V26Z" fill="#4e6488"/><circle cx="38" cy="26" r="5" fill="#ff6f61"/><circle cx="24" cy="44" r="5" fill="#ffd166"/><circle cx="50" cy="46" r="5" fill="#4cc9f0"/><path d="M36 26h4M38 24v4" stroke="#0a1322" stroke-width="1.6"/>';
const screws={id:'screw',endless:true,name:'立體拆螺絲',color:'#9fb4d0',
  desc:'3D 立體拆解：拖曳可以 360 度轉動房子、水果、車子、火箭、蛋糕…各種物件，點螺絲把它拆下來。螺絲往外拔的路被別的零件擋住就拆不動，要先拆外面那層。顏色對上方箱子就直接裝進去，不對會先放暫存格，暫存格滿了就輸。零件的螺絲要全部拆光才會掉下來，露出裡面一層又一層：水果籃裡一顆顆水果、小屋拆開還有床、沙發、書櫃，冰箱打開有一層層食物。越後面一關會同時擺 2～4 個物件、螺絲越來越多，還有冰凍、炸彈、多組鎖與鑰匙。關卡無限，每關都是新組裝的物件。',
  icon:s3Icon,
  prog(){const s=s3Load();return`<span class="new">第 ${s3At(s)+1} 關・收藏 ${Object.keys(s.col).length}/${S3.LIB.length}</span>`},
  lvName:n=>`第 ${n+1} 關`,
  lobby(pg,go,box,run){
    const s=s3Load(),cn=Object.keys(s.col).length,at=s3At(s),b=best(screws);
    pg.innerHTML=`<div><b>${at+1}</b><small>目前關卡</small></div><div class="sv"><b>${s.done}</b><small>拆完的物件</small></div><div><b>${cn}/${S3.LIB.length}</b><small>收藏種類</small></div>`;
    go.textContent=at?`繼續第 ${at+1} 關`:'開始第 1 關';go.onclick=()=>play(screws,at);
    const rec=[];for(let k=Math.max(0,at-6);k<at;k++)rec.push(k);/* 跳關時先過掉的後面幾關也留著可以重玩 */for(let k=at;k<s.lv;k++)if(b[k]!==undefined)rec.push(k);
    box.innerHTML=`<section class="chap"><h3><div><span>收藏館</span>拆過的物件會收進來</div><small>${cn} / ${S3.LIB.length}</small></h3><div class="s3col">${S3.LIB.map(L=>{const k=s.col[L.k]||0;return`<div class="${k?'on':''}"><i>${k?L.e:'？'}</i><b>${k?L.n:'未發現'}</b>${k?`<small>×${k}</small>`:''}</div>`}).join('')}</div></section>`+
      (rec.length?`<section class="chap"><h3><div><span>重玩</span>最近過的關</div></h3><div class="s3rec">${rec.map(k=>`<button data-n="${k}">第 ${k+1} 關</button>`).join('')}</div></section>`:'')+
      `<section class="chap"><h3><div><span>小訣竅</span>怎麼拆</div></h3><p class="dxp">一根手指拖曳可以把物件轉到任何角度，兩根手指可以放大縮小，兩指一起拖可以移動畫面（一關有好幾個物件時很好用）。螺絲要沿著自己的方向往外拔，前面有零件擋住會抖一下、擋路的零件會閃紅色。先看清楚上面兩個箱子的顏色，優先拆能直接裝箱的螺絲，暫存格留著救急。</p></section>`;
    box.onclick=e=>{const b=e.target.closest('[data-n]');if(b)play(screws,+b.dataset.n)};
  },
  start(n0,el,ui){const n=hardN(n0,1.6);
    const G=S3.gen(n0),{L,parts,sc,boxes}=G,T=boxes.length,{M,V}=S3,SS=.2;
    let rem=new Set(sc.map((_,i)=>i)),alive=new Set(parts.map((_,k)=>k)),Q=jamNew(boxes,2),hints=0,taps=0,won=false,dead=false,hist=[],BUF=5;
    let streak=0,boost=0,furnace=n0>=30?3:0;const MAGX=n0>=10;
    /* 機關：關卡越後面，冰凍越多、炸彈越多顆、引信越短、鎖與鑰匙越多組 */
    let ICE=new Map(),BOMB=new Map(),LOCK=new Map(),KEYN=new Map();{const ord=G.order,rr=rng(n0*29+3),busy=id=>ICE.has(id)||BOMB.has(id)||LOCK.has(id)||KEYN.has(id);
      const iceP=n<6?0:Math.min(.18,.1+n/1500),iceT=n<80?3:n<200?4:5;
      if(iceP)ord.forEach((id,i)=>{if(i>=4&&rr()<iceP)ICE.set(id,iceT)});
      const nb=n<12?0:n<60?1:n<150?2:n<300?3:4,fuse=Math.max(7,12-Math.floor(n/60));
      for(let b=0;b<nb;b++){const c=ord.filter((id,i)=>i>=2&&i<ord.length-2&&!busy(id));if(!c.length)break;const id=pick(rr,c);BOMB.set(id,ord.indexOf(id)+fuse)}
      const nl=n<20?0:n<80?1:n<180?2:3;
      for(let l=0;l<nl&&ord.length>8;l++){const li=4+Math.floor(rr()*(ord.length-5)),ki=Math.floor(rr()*li),L1=ord[li],K1=ord[ki];if(busy(L1)||busy(K1)||L1===K1)continue;const no=LOCK.size+1;LOCK.set(L1,{k:K1,no});KEYN.set(K1,no)}}
    const blockedBy=i=>sc[i].bl.filter(b=>alive.has(b));
    const isLocked=i=>LOCK.has(i)&&rem.has(LOCK.get(i).k);
    const locked=i=>ICE.get(i)>0||isLocked(i);
    const maxLay=Math.max(...parts.map(p=>p.lay));
    el.innerHTML=`<div class="s3"><svg class="hud" viewBox="0 0 400 150"></svg><div class="s3v"><canvas class="gl"></canvas><canvas class="ov"></canvas><div class="s3tag"></div></div></div>`;
    const root=el.firstChild,svg=root.querySelector('svg'),wrap=root.querySelector('.s3v'),cv=root.querySelector('.gl'),ov=root.querySelector('.ov'),tag=root.querySelector('.s3tag'),ox=ov.getContext('2d');
    const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
    if(!gl){el.innerHTML='<p style="padding:20px">這台裝置不支援 3D 畫面（WebGL）。</p>';return{}}
    gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.enable(gl.DEPTH_TEST);
    const PR=GX12.on()?GX12.prog3(gl,'screw'):S3.prog(gl,S3.VS,S3.FS),PI=S3.prog(gl,S3.VS,S3.FSID);
    const meshes=parts.map(p=>S3.mesh(gl,p)),SM=S3.mesh(gl,S3.screwMesh());
    const fb=gl.createFramebuffer(),tex=gl.createTexture(),rb=gl.createRenderbuffer();let fbW=0,fbH=0;
    /* 鏡頭與旋轉 */
    let Rm=M.ch(M.R([1,0,0],.35),M.R([0,1,0],-.6)),zoom=1,W=1,H=1,dpr=Math.min(2,window.devicePixelRatio||1),VP=M.id(),camZ=5.2;
    const fall=new Map();/* part -> {t,W0,v,ax,w} */
    const anim=[];/* screw 拔出 {i,t} */
    let flash=new Map(),hintI=-1,hintT=0,shakeI=-1,shakeT=0,turnTo=null,dirty=true,raf=0,lastT=0,spin=n<3?1.2:0,vel=[0,0];
    function resize(){const r=wrap.getBoundingClientRect();W=Math.max(10,r.width);H=Math.max(10,r.height);cv.width=ov.width=Math.round(W*dpr);cv.height=ov.height=Math.round(H*dpr);dirty=true}
    let pan=[0,0];const ZMAX=2.2*(G.fit||1);
    function view(){const P=M.P(.62,W/H,.1,40),fit=W/H<.8?1.25:1;camZ=4.7*fit*(G.fit||1)/zoom;VP=M.mul(P,M.T(pan[0],pan[1],-camZ));}
    const colOf=i=>S3.rgb(JC[G.col[i]]);
    function screwM(i,t){const s=sc[i],lift=t?Math.min(1,t/.35):0,out=V.add(s.pos,V.mul(s.n,.005+lift*.35+(t>.35?(t-.35)*3:0)));
      let m=M.ch(Rm,M.T(...out),S3.basis(s.n),M.R([0,1,0],lift*9),M.S(SS));if(i===shakeI&&shakeT>0)m=M.mul(M.T(Math.sin(shakeT*60)*.03,0,0),m);return m}
    function partM(k){const f=fall.get(k);if(!f)return Rm;const t=f.t,c=M.xp(f.W0,parts[k].ctr),d=V.add(V.mul(f.v,t),[0,-4.5*t*t,0]);return M.ch(M.T(d[0]+c[0],d[1]+c[1],d[2]+c[2]),M.R(f.ax,f.w*t),M.T(-c[0],-c[1],-c[2]),f.W0)}
    function draw(){
      if(cv.width!==Math.round(W*dpr))resize();view();
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(PR.p);gl.uniformMatrix4fv(PR.u.uVP,false,VP);gl.uniform3f(PR.u.uCam,-pan[0],-pan[1],camZ);gl.uniform1f(PR.u.uA,1);gl.uniform1f(PR.u.uU,0);gl.disable(gl.BLEND);
      parts.forEach((p,k)=>{if(!alive.has(k)||fall.has(k))return;S3.bind(gl,meshes[k]);gl.uniformMatrix4fv(PR.u.uM,false,Rm);const f=flash.get(k)||0;gl.uniform3f(PR.u.uHi,f*.55,0,0);gl.drawArrays(gl.TRIANGLES,0,meshes[k].n)});
      S3.bind(gl,SM);gl.uniform1f(PR.u.uU,1);
      /* 能拆／拆不動要一眼分得出來：能拆的螺絲外圍一圈亮白描邊、顏色飽滿；被擋住的整顆壓暗褪色、描深色邊，
         就算跟零件疊在一起也不會被看成能拆。描邊是把螺絲放大一點先畫（不寫深度），再畫本體蓋上去。 */
      const pulse=.96;
      rem.forEach(i=>{const a=anim.find(x=>x.i===i);if(!alive.has(sc[i].p))return;const free=!blockedBy(i).length,m0=screwM(i,a?a.t:0);
        gl.depthMask(false);gl.uniform1f(PR.u.uF,1);
        if(free)gl.uniform3f(PR.u.uHi,pulse,pulse*.96,pulse*.78);else gl.uniform3f(PR.u.uHi,.04,.06,.11);
        gl.uniformMatrix4fv(PR.u.uM,false,M.mul(m0,free?M.S(1.34,1.12,1.34):M.S(1.16,1.04,1.16)));gl.drawArrays(gl.TRIANGLES,0,SM.n);
        gl.depthMask(true);gl.uniform1f(PR.u.uF,0);
        let c=colOf(i);if(!free){const g=(c[0]+c[1]+c[2])/3;c=c.map(v=>(v*.45+g*.55)*.42)}if(ICE.get(i)>0)c=c.map(v=>v*.35+.6);
        gl.uniform3f(PR.u.uK,...c);const h=i===hintI?(.35+.35*Math.sin(hintT*10)):free?.06:0;gl.uniform3f(PR.u.uHi,h,h,h*.5);gl.uniformMatrix4fv(PR.u.uM,false,m0);gl.drawArrays(gl.TRIANGLES,0,SM.n)});
      anim.forEach(a=>{if(rem.has(a.i))return;gl.uniform3f(PR.u.uK,...colOf(a.i));gl.uniform3f(PR.u.uHi,.15,.15,.15);gl.uniformMatrix4fv(PR.u.uM,false,screwM(a.i,a.t));gl.drawArrays(gl.TRIANGLES,0,SM.n)});
      gl.uniform1f(PR.u.uU,0);gl.uniform3f(PR.u.uHi,0,0,0);
      if(fall.size){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);fall.forEach((f,k)=>{S3.bind(gl,meshes[k]);gl.uniform1f(PR.u.uA,Math.max(0,Math.min(1,1.6-f.t*1.4)));gl.uniformMatrix4fv(PR.u.uM,false,partM(k));gl.drawArrays(gl.TRIANGLES,0,meshes[k].n)});gl.disable(gl.BLEND)}
      drawOv();
    }
    function proj(p){const w=M.xp(Rm,p),c=[...w,1],m=VP,x=m[0]*c[0]+m[4]*c[1]+m[8]*c[2]+m[12],y=m[1]*c[0]+m[5]*c[1]+m[9]*c[2]+m[13],ww=m[3]*c[0]+m[7]*c[1]+m[11]*c[2]+m[15];return[(x/ww*.5+.5)*W,(1-(y/ww*.5+.5))*H,w]}
    function drawOv(){ox.setTransform(dpr,0,0,dpr,0,0);ox.clearRect(0,0,W,H);
      rem.forEach(i=>{if(!(ICE.has(i)&&ICE.get(i)>0)&&!BOMB.has(i)&&!isLocked(i)&&!KEYN.has(i))return;if(!alive.has(sc[i].p))return;const s=sc[i],nw=M.xv(Rm,s.n),[x,y,w]=proj(V.add(s.pos,V.mul(s.n,.06)));
        const face=V.dot(nw,V.nrm(V.sub([0,0,camZ],w)));if(face<.15||blockedBy(i).length)return;
        const lab=ICE.get(i)>0?['❄'+ICE.get(i),'#dff6ff','#2a6a9a']:BOMB.has(i)?['💣'+BOMB.get(i),'#ff4d5e','#fff']:isLocked(i)?['🔒'+(LOCK.size>1?LOCK.get(i).no:''),'#ffd166','#5a3408']:KEYN.has(i)?['🔑'+(LOCK.size>1?KEYN.get(i):''),'#ffd166','#5a3408']:null;if(!lab)return;
        if(PR.fx){const k=ICE.get(i)>0?'ice':BOMB.has(i)?'bomb':isLocked(i)?'lock':'key';GX12.screwTag(ox,x,y,k,k==='ice'?ICE.get(i):k==='bomb'?BOMB.get(i):LOCK.size>1?(k==='lock'?LOCK.get(i).no:KEYN.get(i)):'');return}ox.font='bold 13px system-ui';const tw=ox.measureText(lab[0]).width+12;ox.fillStyle=lab[1];ox.beginPath();ox.roundRect?ox.roundRect(x+8,y-26,tw,20,10):ox.rect(x+8,y-26,tw,20);ox.fill();ox.fillStyle=lab[2];ox.fillText(lab[0],x+14,y-11)})}
    /* 點選：ID 緩衝 */
    function pickAt(px,py){const w=cv.width,h=cv.height;
      if(fbW!==w||fbH!==h){fbW=w;fbH=h;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
        gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb)}
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(PI.p);gl.uniformMatrix4fv(PI.u.uVP,false,VP);
      parts.forEach((p,k)=>{if(!alive.has(k)||fall.has(k))return;S3.bind(gl,meshes[k]);gl.uniformMatrix4fv(PI.u.uM,false,Rm);gl.uniform3f(PI.u.uK,((k+1)&255)/255,0,0);gl.drawArrays(gl.TRIANGLES,0,meshes[k].n)});
      S3.bind(gl,SM);rem.forEach(i=>{if(!alive.has(sc[i].p)||anim.some(a=>a.i===i))return;gl.uniformMatrix4fv(PI.u.uM,false,M.mul(screwM(i,0),M.S(1.25)));gl.uniform3f(PI.u.uK,0,((i+1)&255)/255,1);gl.drawArrays(gl.TRIANGLES,0,SM.n)});
      const R=Math.round(18*dpr),x0=Math.max(0,Math.round(px*dpr)-R),y0=Math.max(0,Math.round(h-py*dpr)-R),ww=Math.min(w-x0,2*R+1),hh=Math.min(h-y0,2*R+1),buf=new Uint8Array(ww*hh*4);
      gl.readPixels(x0,y0,ww,hh,gl.RGBA,gl.UNSIGNED_BYTE,buf);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      let best=-1,bd=1e9,part=-1;const cx=Math.round(px*dpr)-x0,cy=Math.round(h-py*dpr)-y0;
      for(let y=0;y<hh;y++)for(let x=0;x<ww;x++){const o=(y*ww+x)*4,d=(x-cx)**2+(y-cy)**2;if(buf[o+2]>128&&buf[o+1]){if(d<bd){bd=d;best=buf[o+1]-1}}else if(buf[o]&&x===cx&&y===cy)part=buf[o]-1}
      dirty=true;return{screw:best,part}}
    /* HUD */
    function hud(){let s='';
      [0,1].forEach(k=>{const b=Q.A[k],x=k?208:20;
        if(b===undefined){s+=`<rect x="${x}" y="8" width="172" height="78" rx="16" fill="#172640"/>`;return}
        s+=`<rect x="${x}" y="8" width="172" height="78" rx="16" fill="${JC[boxes[b]]}"/><rect x="${x}" y="58" width="172" height="28" fill="#0002"/><g transform="translate(${x+16} 22)"><circle r="11" fill="#fff" opacity=".8"/>${glySvg(JC[boxes[b]],1)}</g>`;
        for(let h=0;h<3;h++){const hx=x+32+h*54;s+=`<circle cx="${hx}" cy="48" r="20" fill="#0a1322" opacity=".55"/>`;if(h<Q.fill[b])s+=screwHead(hx,48,JC[boxes[b]],16)}});
      for(let k=0;k<BUF;k++){const x=200+(k-(BUF-1)/2)*(BUF>5?52:60);s+=`<rect x="${x-24}" y="96" width="48" height="48" rx="13" fill="#0a1322" stroke="${k>=5?'#ffd166':Q.buf.length>=BUF-1?'#ff6f61':'#2c4570'}" stroke-width="2"/>`;if(Q.buf[k]!==undefined)s+=screwHead(x,120,JC[Q.buf[k]],16)}
      svg.innerHTML=s;ui.moves(taps);
      const lay=Math.min(...[...alive].map(k=>parts[k].lay).concat([maxLay]));
      tag.innerHTML=`<b>${G.emo} ${G.name}</b><span>第 ${Math.min(maxLay,lay)+1}/${maxLay+1} 層・還有 ${T-Q.next} 箱・暫存 ${Q.buf.length}/${BUF}${n0>=30?`・🔥熔爐 ${furnace}`:''}</span>`;
      ui.tip(n===0&&taps<2?'拖曳可以轉動物件，點螺絲把它拆下來。':`剩 ${rem.size} 顆螺絲`)}
    function loop(t){raf=0;const dt=Math.min(.05,(t-(lastT||t))/1000);lastT=t;let busy=false;
      if(spin>0){spin-=dt;Rm=M.mul(M.R([0,1,0],dt*1.6),Rm);busy=true}
      if(Math.abs(vel[0])+Math.abs(vel[1])>.0004&&!drag){Rm=M.ch(M.R([0,1,0],vel[0]),M.R([1,0,0],vel[1]),Rm);vel=vel.map(v=>v*.9);busy=true}
      if(turnTo){turnTo.t+=dt;const k=Math.min(1,turnTo.t/.5),e=k*(2-k);Rm=M.mul(M.R(turnTo.ax,turnTo.a*(e-turnTo.e)),Rm);turnTo.e=e;busy=true;if(k>=1){const f=turnTo.done;turnTo=null;f&&f()}}
      anim.forEach(a=>a.t+=dt);for(let j=anim.length-1;j>=0;j--)if(anim[j].t>.75)anim.splice(j,1);if(anim.length)busy=true;
      fall.forEach((f,k)=>{f.t+=dt;if(f.t>1.3)fall.delete(k)});if(fall.size)busy=true;
      flash.forEach((v,k)=>{v-=dt*2.2;if(v<=0)flash.delete(k);else flash.set(k,v)});if(flash.size)busy=true;
      if(hintI>=0){hintT+=dt;busy=true;if(hintT>2.5)hintI=-1}if(shakeT>0){shakeT-=dt;busy=true;if(shakeT<=0)shakeI=-1}
      if(busy||dirty){dirty=false;draw()}if(busy)kick()}
    const kick=()=>{if(!raf&&!gone)raf=requestAnimationFrame(loop)};
    /* 拆螺絲 */
    function take(i){
      hist.push({rem:new Set(rem),alive:new Set(alive),Q:JSON.parse(JSON.stringify(Q)),taps,furnace,ICE:new Map(ICE),BOMB:new Map(BOMB),KEYN:new Map(KEYN),BUF,streak,boost});
      taps++;rem.delete(i);anim.push({i,t:.0});ICE.forEach((v,k)=>{if(v>0&&k!==i)ICE.set(k,v-1)});BOMB.delete(i);BOMB.forEach((v,k)=>BOMB.set(k,v-1));
      if(KEYN.has(i)){const no=KEYN.get(i);KEYN.delete(i);if([...LOCK.values()].some(v=>v.k===i))JOY.pop('拿到鑰匙！','#ffd166',LOCK.size>1?`🔒${no} 的螺絲可以拆了`:'上鎖的螺絲可以拆了')}
      const [sx,sy]=proj(sc[i].pos),br=wrap.getBoundingClientRect();FX.burst(br.left+sx,br.top+sy,JC[G.col[i]],8);
      if([...BOMB.values()].some(v=>v<=0)){dead=true;hud();kick();ui.lose('炸彈螺絲爆炸了','炸彈螺絲上的數字歸零前要先拆掉它。');return}
      const k=sc[i].p,lay0=Math.min(...[...alive].map(q=>parts[q].lay));
      if(![...rem].some(j=>sc[j].p===k)){alive.delete(k);const c=M.xp(Rm,parts[k].ctr),out=V.nrm(V.len(c)>.05?c:[0,1,0]);fall.set(k,{t:0,W0:Rm,v:V.add(V.mul(out,2.2),[0,1.4,0]),ax:V.nrm([Math.random()-.5,Math.random()-.5,Math.random()-.5]),w:3+Math.random()*3});beep(300,0.15,'sine');
        const lay1=alive.size?Math.min(...[...alive].map(q=>parts[q].lay)):lay0;if(lay1>lay0&&rem.size)JOY.pop(`第 ${lay1+1} 層！`,'#9fb4d0',lay1>=maxLay?'拆到最裡面了':'露出裡面一層')}
      const inBox=Q.A.some(b=>boxes[b]===G.col[i]&&Q.fill[b]<3),n0=Q.next;
      if(MAGX){streak=inBox?streak+1:0;if(streak>=5&&BUF<7&&boost<2){streak=0;boost++;BUF++;JOY.pop('磁力擴充槽！','#9fb4d0','連續 5 顆直接裝箱，暫存格 +1')}}
      if(!inBox&&furnace&&Q.buf.length>=BUF){furnace--;beep(200,0.2,'sawtooth',0.04);if(furnace===2)JOY.pop('萬用熔爐！','#ff7a2a','暫存格滿了，這顆螺絲直接熔掉');hud();kick();if(!rem.size)finish();return}
      if(!jamTake(Q,boxes,G.col[i],3,2,BUF)){dead=true;hud();kick();ui.lose('暫存格滿了','先拆能直接裝進箱子的螺絲，暫存格要留著備用。');return}
      beep(inBox?720:440,0.06);hud();kick();
      if(Q.next>n0){for(let q=0;q<Q.next-n0;q++)JOY.sparkAt(svg,106+q*188,48,'#ffd166',q+2);if(Q.next-n0>=2&&rem.size)JOY.pop('連續裝箱！','#9fb4d0',`一次裝好 ${Q.next-n0} 箱`)}
      if(!rem.size)finish()}
    function finish(){won=true;const s=s3Load();s.at=Math.max(s3At(s),n0+1);s.done+=G.Ls.length;const fresh=G.Ls.filter(x=>!s.col[x.k]);G.Ls.forEach(x=>s.col[x.k]=(s.col[x.k]||0)+1);s3Save(s);winFx();
      if(fresh.length)JOY.pop(`收藏：${fresh.map(x=>x.e+' '+x.n).join('、')}`,'#ffd166','新物件放進收藏館了');ui.win(jamStars(Q.peak,G.peak,hints),`拆完${G.name}！暫存格最多用到 ${Q.peak} 格`)}
    function tryTake(i){if(won||dead||!rem.has(i))return;
      if(locked(i)){beep(140,0.06,'sine',0.05);shakeI=i;shakeT=.3;kick();ui.tip(ICE.get(i)>0?`冰凍中：再拆 ${ICE.get(i)} 顆別的螺絲就會融化`:`上鎖了：先拆掉帶🔑${LOCK.size>1?LOCK.get(i).no:''}的螺絲`);return}
      const bb=blockedBy(i);if(bb.length){beep(140,0.08,'sine',0.05);shakeI=i;shakeT=.35;bb.forEach(k=>flash.set(k,1));ui.tip('拔不出來：前面有零件擋著（閃紅色的），先拆它');kick();return}
      hintI=-1;take(i)}
    /* 觸控：一指旋轉、兩指縮放、點一下拆 */
    const pts=new Map();let drag=false,moved=0,pinch0=0,zoom0=1,lx=0,ly=0,mid0=[0,0],pan0=[0,0];
    /* 兩指手勢以目前這兩指重新當基準（手指數一變就要重抓，不然畫面會跳） */
    function base(){const [a,b]=[...pts.values()];pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom0=zoom;mid0=[(a[0]+b[0])/2,(a[1]+b[1])/2];pan0=pan.slice()}
    function pd(e){e.preventDefault();cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);spin=0;turnTo=null;
      if(pts.size===1){drag=true;moved=0;lx=e.clientX;ly=e.clientY;vel=[0,0]}else if(pts.size===2){drag=false;moved=99;vel=[0,0];base()}}
    function pm(e){if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
      if(pts.size>=2){const [a,b]=[...pts.values()];zoom=Math.max(.6,Math.min(ZMAX,zoom0*Math.hypot(a[0]-b[0],a[1]-b[1])/(pinch0||1)));
        /* 兩指一起拖可以平移畫面（物件多的時候放大看局部） */const u=camZ*.64/H,lim=1.6*(G.fit||1);pan=[Math.max(-lim,Math.min(lim,pan0[0]+((a[0]+b[0])/2-mid0[0])*u)),Math.max(-lim,Math.min(lim,pan0[1]-((a[1]+b[1])/2-mid0[1])*u))];dirty=true;kick();return}
      if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);const k=3.2/Math.max(240,Math.min(W,H));
      vel=[dx*k,dy*k];Rm=M.ch(M.R([0,1,0],dx*k),M.R([1,0,0],dy*k),Rm);dirty=true;kick()}
    function pu(e){if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size){/* 兩指放開有先後：剩下那指不接手旋轉，全部放開才重新開始 */if(pts.size>=2)base();return}drag=false;
      if(moved<10){vel=[0,0];const r=cv.getBoundingClientRect(),h=pickAt(e.clientX-r.left,e.clientY-r.top);if(h.screw>=0)tryTake(h.screw);else{beep(260,0.03,'sine',0.03)}draw()}
      kick()}
    cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
    const wh=e=>{e.preventDefault();zoom=Math.max(.6,Math.min(ZMAX,zoom*(e.deltaY>0?.92:1.08)));dirty=true;kick()};cv.addEventListener('wheel',wh,{passive:false});
    const ro=new ResizeObserver(()=>{resize();kick()});ro.observe(wrap);
    let gone=false;resize();hud();kick();const FXM=GX12.on()&&GX12.screwUI(svg,root,()=>({Q,BX:boxes,JC,BUF}));
    /* 轉到某顆螺絲正面 */
    function face(i,done){const nw=M.xv(Rm,sc[i].n),tgt=V.nrm([0,.25,1]);const ax=V.cross(nw,tgt),s=V.len(ax),a=Math.atan2(s,V.dot(nw,tgt));if(s<1e-4){done&&done();return}turnTo={ax:V.nrm(ax),a,t:0,e:0,done};kick()}
    return{
      destroy(){gone=true;FXM&&FXM.destroy();if(raf)cancelAnimationFrame(raf);ro.disconnect();const ext=gl.getExtension('WEBGL_lose_context');ext&&ext.loseContext()},
      undo(){if(won||!hist.length)return;dead=false;const h=hist.pop();rem=h.rem;alive=h.alive;Q=h.Q;taps=h.taps;furnace=h.furnace;ICE=h.ICE;BOMB=h.BOMB;KEYN=h.KEYN;BUF=h.BUF;streak=h.streak;boost=h.boost;fall.clear();anim.length=0;beep(380);hud();dirty=true;kick()},
      hint(){if(won||dead||turnTo)return;const av=[...rem].filter(i=>!blockedBy(i).length&&!locked(i));if(!av.length)return;
        const bo=av.filter(i=>BOMB.has(i)&&BOMB.get(i)<=4),m=bo.length?bo:av.filter(i=>Q.A.some(b=>boxes[b]===G.col[i]&&Q.fill[b]<3)),i=(m.length?m:av).sort((a,b)=>G.order.indexOf(a)-G.order.indexOf(b))[0];hints++;hintI=i;hintT=0;face(i,()=>setTimeout(()=>{if(!gone&&rem.has(i)&&!won&&!dead)take(i)},350))},
      gift(){if(won||dead||BUF>=7)return'';BUF++;hud();return'暫存格多一格'},
      _G:()=>({G,rem,alive,Q,take,blockedBy,locked,face,pickAt,proj})};
  }};


