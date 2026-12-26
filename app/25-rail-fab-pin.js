/* ========== 蒸氣調度場（Trainyard 類鋪軌玩法原創版）==========
   原作規則：從起站發出的火車沿玩家畫的軌道走，必須開進同色的終點站；
   兩條軌道共用一端就是道岔，每過一班車就自動切換；兩車同時同向進同一格會合併、顏色相加（紅＋黃＝橘…）；
   染色格會改變車色、分岔器把二次色拆成兩台原色車；撞到石頭、出界、走到沒軌的地方或開錯站就翻車。 */
const RLC={r:'#ff5a5a',y:'#ffd23a',b:'#4c8dff',o:'#ff9a2a',g:'#5ad06a',p:'#b06ae8',n:'#8a5a3a'};
const RLN={r:'紅',y:'黃',b:'藍',o:'橘',g:'綠',p:'紫',n:'棕'};
const RLDX=[0,1,0,-1],RLDY=[-1,0,1,0];
function rlMix(a,b){if(a===b)return a;const s=[a,b].sort().join('');return s==='ry'?'o':s==='by'?'g':s==='br'?'p':'n'}
const RLSPL={o:['r','y'],g:['y','b'],p:['r','b']};
function rlSim(N,cells,tracks,act0,maxT,cb){
  const act=act0.slice(),need=cells.map(c=>c&&c.k==='goal'?c.need.slice():null),left=cells.map(c=>c&&c.k==='src'?c.tr.slice():null);
  let trains=[],t=0,crash=null,del=0;
  const exitOf=(i,e)=>{const T=tracks[i];if(!T||!T.length)return-1;const has=T.map(q=>q[0]===e||q[1]===e);
    if(T.length===2&&has[0]&&has[1]){const q=T[act[i]];return q[0]===e?q[1]:q[0]}
    for(let k=0;k<T.length;k++)if(has[k]){const q=T[k];return q[0]===e?q[1]:q[0]}return-1};
  const isSw=i=>{const T=tracks[i];return T&&T.length===2&&(T[0][0]===T[1][0]||T[0][0]===T[1][1]||T[0][1]===T[1][0]||T[0][1]===T[1][1])};
  const emit=()=>{cells.forEach((c,i)=>{if(c&&c.k==='src'&&left[i].length){trains.push({c:i,col:left[i].shift(),x:c.ex,id:Math.random()})}})};
  emit();cb&&cb({t,trains:trains.map(q=>({...q})),moves:[],act:act.slice(),need,left});
  while(t<maxT){t++;const moves=[],flip=new Set();let nt=[];
    for(const q of trains){let ex=q.x;if(ex===undefined){ex=exitOf(q.c,q.e);if(ex<0){crash={c:q.c,why:'這格沒有接上的軌道'};break}if(isSw(q.c))flip.add(q.c)}
      const x=q.c%N+RLDX[ex],y=Math.floor(q.c/N)+RLDY[ex];moves.push({id:q.id,from:q.c,ex,col:q.col});
      if(x<0||y<0||x>=N||y>=N){crash={c:q.c,why:'火車開出軌道場了',ex};break}
      const j=y*N+x,c=cells[j],e=(ex+2)%4;let col=q.col;
      if(c&&c.k==='rock'){crash={c:j,why:'撞上石頭了'};break}
      if(c&&c.k==='src'){crash={c:j,why:'撞進起點站了'};break}
      if(c&&c.k==='goal'){const k=need[j].indexOf(col);if(k<0){crash={c:j,why:need[j].length?`${RLN[col]}色車開錯站了`:'這個站已經滿了'};break}need[j].splice(k,1);del++;moves[moves.length-1].arr=j;continue}
      if(c&&c.k==='paint'){if(e%2!==c.ax){crash={c:j,why:'要從染色格有開口的方向進去'};break}nt.push({c:j,col:c.col,x:(e+2)%4,id:q.id});continue}
      if(c&&c.k==='split'){if(e!==c.in){crash={c:j,why:'分岔器只能從入口進'};break}const sp=RLSPL[col]||[col,col];nt.push({c:j,col:sp[0],x:(c.in+1)%4,id:q.id});nt.push({c:j,col:sp[1],x:(c.in+3)%4,id:Math.random()});continue}
      if(exitOf(j,e)<0){crash={c:j,why:'軌道沒接好，火車出軌了'};break}
      nt.push({c:j,e,col,id:q.id})}
    if(crash){cb&&cb({t,trains:nt,moves,act:act.slice(),crash,need,left});break}
    flip.forEach(i=>act[i]^=1);
    /* 合併：同格同方向 → 合成一台；同格不同方向 → 互相染色 */
    const by=new Map();nt.forEach(q=>{const k=q.c;if(!by.has(k))by.set(k,[]);by.get(k).push(q)});const out=[];
    by.forEach(L=>{if(L.length===1){out.push(L[0]);return}const grp=new Map();L.forEach(q=>{const k=q.x!==undefined?'x'+q.x+q.id:'e'+q.e;if(!grp.has(k))grp.set(k,[]);grp.get(k).push(q)});
      const G=[...grp.values()].map(g=>{let c=g[0].col;g.slice(1).forEach(q=>c=rlMix(c,q.col));return{...g[0],col:c,mg:g.length>1}});
      if(G.length>1){let c=G[0].col;G.slice(1).forEach(q=>c=rlMix(c,q.col));G.forEach(q=>{if(q.x===undefined)q.col=c})}out.push(...G)});
    trains=out;emit();
    cb&&cb({t,trains:trains.map(q=>({...q})),moves,act:act.slice(),need,left});
    if(!trains.length&&left.every(l=>!l||!l.length))break}
  const ok=!crash&&!trains.length&&need.every(q=>!q||!q.length);return{ok,crash,t,del}}
function rlGen(n0){const n=hardN(n0);
  const N=n<4?4:n<15?5:n<60?6:7;
  for(let a=0;a<3000;a++){const r=rng(n0*6007+a*313+29);const cells=new Array(N*N).fill(null),tracks=new Array(N*N).fill(null),act=new Array(N*N).fill(0);
    const free=i=>!cells[i]&&!tracks[i],nb=i=>[0,1,2,3].map(s=>{const x=i%N+RLDX[s],y=Math.floor(i/N)+RLDY[s];return x<0||y<0||x>=N||y>=N?-1:y*N+x});
    const side=(i,j)=>nb(i).indexOf(j);
    const walk=(from,len,avoid)=>{for(let tr=0;tr<60;tr++){const p=[from];const used=new Set([from]);let ok=true;
        for(let k=0;k<len;k++){const c=p[p.length-1];const o=nb(c).filter(j=>j>=0&&free(j)&&!used.has(j)&&!(avoid&&avoid.has(j)));if(!o.length){ok=false;break}
          let j;const prev=p[p.length-2];if(prev!==undefined&&r()<.45){const s=side(prev,c),st=nb(c)[s];if(o.includes(st))j=st}if(j===undefined)j=pick(r,o);p.push(j);used.add(j)}
        if(ok)return p}return null};
    const lay=p=>{for(let k=1;k<p.length-1;k++){tracks[p[k]]=[[side(p[k],p[k-1]),side(p[k],p[k+1])]]}};
    const freeCell=()=>{const f=[];for(let i=0;i<N*N;i++)if(free(i))f.push(i);return f.length?pick(r,f):-1};
    const types=[];const P=['r','y','b'];
    const k=n<3?1:n<10?1+Math.floor(r()*2):n<40?2:2+Math.floor(r()*2);
    for(let c=0;c<k;c++){const q=r();let t='simple';
      if(n>=8&&q<.35+Math.min(.2,n/400))t='mix';else if(n>=20&&q<.6)t='paint';else if(n>=35&&q<.8)t='split';types.push(t)}
    let fail=false;const cnt=()=>n<2?1:n<12?1+Math.floor(r()*2):1+Math.floor(r()*3);
    for(const t of types){
      if(t==='simple'||t==='paint'){const s=freeCell();if(s<0){fail=true;break}const len=3+Math.floor(r()*(2+N*.8));const p=walk(s,len);if(!p){fail=true;break}
        const col=pick(r,t==='paint'?P:n<15?P:['r','y','b','o','g','p']);const m=cnt();
        cells[s]={k:'src',ex:side(s,p[1]),tr:Array(m).fill(col)};let gc=col;
        lay(p);if(t==='paint'){const st=[];for(let i=1;i<p.length-1;i++){const q=tracks[p[i]][0];if((q[0]+2)%4===q[1])st.push(i)}if(!st.length){fail=true;break}
          const i=pick(r,st),q=tracks[p[i]][0];gc=pick(r,P.filter(x=>x!==col));tracks[p[i]]=null;cells[p[i]]={k:'paint',col:gc,ax:q[0]%2}}
        const g=p[p.length-1];tracks[g]=null;cells[g]={k:'goal',need:Array(m).fill(gc)};}
      else if(t==='mix'){const M=freeCell();if(M<0){fail=true;break}const out=walk(M,2+Math.floor(r()*3));if(!out){fail=true;break}
        const L=1+Math.floor(r()*3);const av=new Set(out);const w1=walk(M,L,av);if(!w1){fail=true;break}w1.forEach(i=>av.add(i));const w2=walk(M,L,av);if(!w2){fail=true;break}
        if(side(M,w1[1])===side(M,w2[1])){fail=true;break}
        const cs=shuffle(r,P.slice()),c1=cs[0],c2=cs[1],m=cnt();
        const s1=w1[w1.length-1],s2=w2[w2.length-1];
        const r1=w1.slice().reverse(),r2=w2.slice().reverse();
        cells[s1]={k:'src',ex:side(s1,r1[1]),tr:Array(m).fill(c1)};cells[s2]={k:'src',ex:side(s2,r2[1]),tr:Array(m).fill(c2)};
        for(let k2=1;k2<r1.length-1;k2++)tracks[r1[k2]]=[[side(r1[k2],r1[k2-1]),side(r1[k2],r1[k2+1])]];
        for(let k2=1;k2<r2.length-1;k2++)tracks[r2[k2]]=[[side(r2[k2],r2[k2-1]),side(r2[k2],r2[k2+1])]];
        const sx=side(M,out[1]);tracks[M]=[[side(M,w1[1]),sx],[side(M,w2[1]),sx]];lay(out);
        const g=out[out.length-1];tracks[g]=null;cells[g]={k:'goal',need:Array(m).fill(rlMix(c1,c2))}}
      else if(t==='split'){const s=freeCell();if(s<0){fail=true;break}const p=walk(s,2+Math.floor(r()*3));if(!p){fail=true;break}
        const X=p[p.length-1],inn=side(X,p[p.length-2]);const o1=nb(X)[(inn+1)%4],o2=nb(X)[(inn+3)%4];if(o1<0||o2<0||!free(o1)||!free(o2)){fail=true;break}
        const col=pick(r,['o','g','p']),m=cnt();cells[s]={k:'src',ex:side(s,p[1]),tr:Array(m).fill(col)};lay(p);tracks[X]=null;cells[X]={k:'split',in:inn};
        const av=new Set([o2]);const q1=walk(o1,1+Math.floor(r()*3),av);if(!q1){fail=true;break}const pa=[X].concat(q1);
        av.clear();pa.forEach(i=>av.add(i));const q2=walk(o2,1+Math.floor(r()*3),av);if(!q2){fail=true;break}const pb=[X].concat(q2);
        lay(pa);lay(pb);const sp=RLSPL[col];const g1=pa[pa.length-1],g2=pb[pb.length-1];tracks[g1]=null;tracks[g2]=null;
        cells[g1]={k:'goal',need:Array(m).fill(sp[0])};cells[g2]={k:'goal',need:Array(m).fill(sp[1])}}}
    if(fail)continue;
    /* 石頭 */
    const rk=Math.floor(N*N*(n<5?.05:n<40?.12:.18)*r()+(n>=5?1:0));for(let i=0;i<rk;i++){const f=freeCell();if(f>=0)cells[f]={k:'rock'}}
    const res=rlSim(N,cells,tracks,act,120);if(!res.ok)continue;
    /* 太容易（起終點相鄰）就重來 */
    if(tracks.filter(Boolean).length<(n<3?2:n<10?4:6))continue;
    return{N,cells,sol:tracks,solAct:act}}
  return null}
const rail={id:'rail',wing:'clockwork',name:'蒸氣調度場',color:'#ff9a2a',
  desc:'用手指從起點站拖到終點站畫出鐵軌，按「發車」後每座起點站會一班一班發出火車，要讓每台車開進同顏色的終點站。同一格畫兩條共用一端的軌道就成了「道岔」，每過一台車會自動切換方向（點一下可先切換）。兩台車同時從同一個方向開進同一格會合成一台，顏色相加：紅＋黃＝橘、黃＋藍＝綠、紅＋藍＝紫。後面還有染色格和分岔器。翻車沒關係，改一下軌道再發車。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#3a2a1a"/><path d="M14 52H34Q46 52 46 40V20" fill="none" stroke="#2a1608" stroke-width="10" stroke-linecap="round"/><path d="M14 52H34Q46 52 46 40V20" fill="none" stroke="#c9a46a" stroke-width="3" stroke-dasharray="2 4"/><rect x="8" y="44" width="16" height="16" rx="4" fill="#ff5a5a" stroke="#fff" stroke-width="2"/><circle cx="46" cy="16" r="9" fill="none" stroke="#ff5a5a" stroke-width="4"/><rect x="36" y="30" width="18" height="12" rx="4" fill="#ff5a5a" stroke="#2a1608" stroke-width="2"/><rect x="48" y="24" width="4" height="7" fill="#2a1608"/>',
  start(n0,el,ui){const n=hardN(n0);const VW={tr:[],ac:[],cr:null};
    const G=rlGen(n0)||rlGen(n0+777),{N,cells,sol}=G,Z=64;
    let tracks=new Array(N*N).fill(null),act=new Array(N*N).fill(0),hist=[],running=false,won=false,hints=0,erase=false,crashes=0,anim=0;
    const cx=i=>i%N*Z+Z/2,cy=i=>Math.floor(i/N)*Z+Z/2,EX=[[0,-.5],[.5,0],[0,.5],[-.5,0]];
    const ep=(i,s)=>[cx(i)+EX[s][0]*Z,cy(i)+EX[s][1]*Z];
    const trPath=(i,q)=>{const [x1,y1]=ep(i,q[0]),[x2,y2]=ep(i,q[1]);return(q[0]+2)%4===q[1]?`M${x1} ${y1}L${x2} ${y2}`:`M${x1} ${y1}Q${cx(i)} ${cy(i)} ${x2} ${y2}`};
    let bg='';for(let i=0;i<N*N;i++){const x=i%N*Z,y=Math.floor(i/N)*Z;bg+=`<rect x="${x+1}" y="${y+1}" width="${Z-2}" height="${Z-2}" rx="6" fill="${(i%N+Math.floor(i/N))%2?'#4a3622':'#523c26'}"/>`}
    const dots=(L,x,y,r0=5)=>L.map((c,k)=>{const per=Math.min(L.length,4),row=Math.floor(k/4),col=k%4;return`<circle cx="${x+(col-(Math.min(per,L.length-row*4)-1)/2)*r0*2.3}" cy="${y+row*r0*2.3}" r="${r0}" fill="${RLC[c]}" stroke="#1a0e04" stroke-width="1.5"/>`}).join('');
    const fixedSvg=(need,left)=>(VW.need=need,VW.left=left,cells).map((c,i)=>{if(!c)return'';const x=i%N*Z,y=Math.floor(i/N)*Z;
      if(c.k==='rock')return`<g transform="translate(${x+Z/2} ${y+Z/2})"><path d="M-20 12L-14 -10L2 -18L18 -6L20 14Z" fill="#7a6a5a" stroke="#2a1e14" stroke-width="3" stroke-linejoin="round"/><path d="M-10 -6L2 -12L10 -4" stroke="#ffffff40" stroke-width="3" fill="none"/></g>`;
      if(c.k==='src'){const L=left?left[i]:c.tr,[ax,ay]=ep(i,c.ex);return`<rect x="${x+5}" y="${y+5}" width="${Z-10}" height="${Z-10}" rx="10" fill="#2a1a0a" stroke="${RLC[c.tr[0]]}" stroke-width="4"/><path d="M${ax} ${ay}L${(ax+cx(i))/2+(EX[c.ex][1]?8:0)} ${(ay+cy(i))/2+(EX[c.ex][0]?8:0)}L${(ax+cx(i))/2-(EX[c.ex][1]?8:0)} ${(ay+cy(i))/2-(EX[c.ex][0]?8:0)}Z" fill="${RLC[c.tr[0]]}"/>${dots(L,cx(i),cy(i)-(L.length>4?5:0))}`}
      if(c.k==='goal'){const L=need?need[i]:c.need;return`<circle cx="${cx(i)}" cy="${cy(i)}" r="${Z/2-6}" fill="#1a0e04" stroke="${RLC[c.need[0]]||'#7ae582'}" stroke-width="4" stroke-dasharray="${L.length?'':'4 3'}"/>${L.length?dots(L,cx(i),cy(i)-(L.length>4?5:0)):`<path d="M${cx(i)-10} ${cy(i)}l7 7l13-14" stroke="#7ae582" stroke-width="5" fill="none" stroke-linecap="round"/>`}`}
      if(c.k==='paint'){const v=c.ax===0;return`<rect x="${x+6}" y="${y+6}" width="${Z-12}" height="${Z-12}" rx="8" fill="${RLC[c.col]}" opacity=".85"/><path d="${v?`M${cx(i)} ${y}V${y+Z}`:`M${x} ${cy(i)}H${x+Z}`}" stroke="#2a1608" stroke-width="12"/><path d="${v?`M${cx(i)} ${y}V${y+Z}`:`M${x} ${cy(i)}H${x+Z}`}" stroke="#d8c09a" stroke-width="3" stroke-dasharray="3 5"/><text x="${cx(i)}" y="${cy(i)+5}" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">刷</text>`}
      if(c.k==='split'){const o1=(c.in+1)%4,o2=(c.in+3)%4;return`<rect x="${x+6}" y="${y+6}" width="${Z-12}" height="${Z-12}" rx="8" fill="#2a1a3a" stroke="#ffd27a" stroke-width="3"/><path d="M${ep(i,c.in).join(' ')}L${cx(i)} ${cy(i)}L${ep(i,o1).join(' ')}M${cx(i)} ${cy(i)}L${ep(i,o2).join(' ')}" stroke="#ffd27a" stroke-width="6" fill="none" stroke-linecap="round"/><text x="${cx(i)}" y="${cy(i)+20}" text-anchor="middle" font-size="11" font-weight="900" fill="#ffd27a">分岔</text>`}
      return''}).join('');
    el.innerHTML=`<div class="bk" style="gap:10px"><svg class="board" style="flex:1;min-height:0" viewBox="-6 -6 ${N*Z+12} ${N*Z+12}" preserveAspectRatio="xMidYMid meet"><rect x="-6" y="-6" width="${N*Z+12}" height="${N*Z+12}" rx="10" fill="#2a1a0c"/>${bg}<g id="rlt"></g><g id="rlf"></g><g id="rlc"></g><g id="rlx"></g></svg>
      <div class="nxpad"><button id="rlgo" class="on">🚂 發車</button><button id="rler">🧽 擦掉</button></div></div>`;
    const svg=el.querySelector('svg'),gT=svg.querySelector('#rlt'),gF=svg.querySelector('#rlf'),gC=svg.querySelector('#rlc'),gX=svg.querySelector('#rlx'),goB=el.querySelector('#rlgo'),erB=el.querySelector('#rler');
    const isSw=i=>{const T=tracks[i];return T&&T.length===2&&new Set([...T[0],...T[1]]).size===3};
    function drawT(A){const ac=A||act;VW.ac=ac;let s='';tracks.forEach((T,i)=>{if(!T)return;const sw=isSw(i);
        T.forEach((q,k)=>{const on=!sw||ac[i]===k,d=trPath(i,q);s+=`<path d="${d}" stroke="#1e1006" stroke-width="16" fill="none" opacity="${on?1:.55}"/><path d="${d}" stroke="#8a6a44" stroke-width="12" fill="none" stroke-dasharray="3 6" opacity="${on?1:.5}"/><path d="${d}" stroke="${on?'#e8d2a8':'#8a7a62'}" stroke-width="3" fill="none" opacity="${on?1:.6}"/>`});
        if(sw){const sh=T[0].find(v=>T[1].includes(v)),[x,y]=ep(i,sh);s+=`<circle cx="${(x+cx(i))/2}" cy="${(y+cy(i))/2}" r="5" fill="#ffd27a" stroke="#2a1608" stroke-width="2"/>`}});gT.innerHTML=s}
    function drawAll(){VW.tr=[];drawT();gF.innerHTML=fixedSvg();gC.innerHTML='';ui.moves(hist.length);
      ui.tip(n===0?'從起點站拖到同色的終點站畫出鐵軌，再按發車':crashes?`翻車 ${crashes} 次・修好軌道再發車`:'畫好軌道後按「發車」')}
    const loco=(x,y,col,ang)=>(VW.tr.push({x,y,c:col,a:ang}),`<g transform="translate(${x} ${y}) rotate(${ang})"><rect x="-17" y="-12" width="34" height="24" rx="7" fill="${RLC[col]}" stroke="#1a0e04" stroke-width="2.5"/><rect x="-11" y="-8" width="12" height="16" rx="3" fill="#ffffff50"/><rect x="6" y="-6" width="9" height="12" rx="2" fill="#1a0e04"/><circle cx="15" cy="0" r="3" fill="#fff6c8"/></g>`);
    const cellAt=e=>{const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);return x<0||y<0||x>=N||y>=N?-1:y*N+x};
    const editable=i=>i>=0&&!cells[i];
    const adj=(i,j)=>{const dx=j%N-i%N,dy=Math.floor(j/N)-Math.floor(i/N);return Math.abs(dx)+Math.abs(dy)===1?(dx===1?1:dx===-1?3:dy===1?2:0):-1};
    const addTr=(i,a,b)=>{if(!editable(i)||a===b)return;const q=[a,b];let T=tracks[i]||[];if(T.some(t=>(t[0]===a&&t[1]===b)||(t[0]===b&&t[1]===a))){return}
      if(T.length>=2)T=[T[1]];T=T.concat([q]);tracks[i]=T;act[i]=T.length-1;beep(560,.04)};
    let drag=null;
    svg.addEventListener('pointerdown',e=>{if(running||won)return;const i=cellAt(e);if(i<0)return;e.preventDefault();drag={seq:[i],moved:false,snap:false};try{svg.setPointerCapture(e.pointerId)}catch(_){}});
    svg.addEventListener('pointermove',e=>{if(!drag)return;const i=cellAt(e);if(i<0)return;const L=drag.seq,last=L[L.length-1];if(i===last)return;
      if(adj(last,i)<0)return;if(!drag.snap){hist.push(JSON.stringify([tracks,act]));drag.snap=true}drag.moved=true;
      if(erase){if(editable(i)){tracks[i]=null}if(editable(last))tracks[last]=null}
      else if(L.length>=2){const p=L[L.length-2];addTr(last,adj(last,p),adj(last,i))}
      L.push(i);drawT()});
    const up=()=>{if(!drag)return;const d=drag;drag=null;if(!d.moved){const i=d.seq[0];if(!editable(i)||!tracks[i])return;hist.push(JSON.stringify([tracks,act]));
        if(erase||!isSw(i)){tracks[i]=tracks[i].length===2&&!erase?[tracks[i][1]]:null;act[i]=0;beep(300,.05)}else{act[i]^=1;beep(760,.05)}}drawAll()};
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    erB.onclick=()=>{erase=!erase;erB.classList.toggle('on',erase);erB.textContent=erase?'✏️ 回到畫軌':'🧽 擦掉';beep(600,.05)};
    function stopRun(){cancelAnimationFrame(anim);running=false;goB.textContent='🚂 發車';drawAll()}
    function go(){if(won)return;if(running){stopRun();return}running=true;goB.textContent='■ 停車';const frames=[];const res=rlSim(N,cells,tracks,act,140,f=>frames.push(JSON.parse(JSON.stringify(f))));
      const DUR=n<5?520:400;let k=0,t0=performance.now();
      const ang=s=>[-90,0,90,180][s];
      const tick=now=>{if(!running)return;const f=frames[k],nx=frames[k+1];
        if(!nx){running=false;goB.textContent='🚂 再發一次';
          if(res.ok){won=true;winFx();JOY.pop('全部準點到站！','#7ae582');ui.win(hints===0&&crashes<=2?3:2,`送達 ${res.del} 台火車`)}
          else if(res.crash){crashes++;const c=res.crash.c;VW.cr=[cx(c),cy(c)];beep(140,.3,'sawtooth',.06);JOY.pop('翻車了！','#ff6f61',res.crash.why);gX.innerHTML=`<g transform="translate(${cx(c)} ${cy(c)})"><circle r="26" fill="#ff9a2a" opacity=".55"/><path d="M0 -24L6 -8L22 -10L10 2L18 18L0 8L-18 18L-10 2L-22 -10L-6 -8Z" fill="#ffd23a" stroke="#ff3a1a" stroke-width="3"/></g>`;setTimeout(()=>{gX.innerHTML='';VW.cr=null;if(!running&&!won)stopRun()},1400)}
          else{JOY.pop('火車繞不完','#ff9f43','檢查有沒有繞圈的軌道');setTimeout(()=>{if(!running&&!won)stopRun()},900)}
          return}
        let p=Math.min(1,(now-t0)/DUR);drawT(f.act);gF.innerHTML=fixedSvg(f.need,f.left);
        let s='';VW.tr=[];nx.moves.forEach(m=>{const a=[cx(m.from),cy(m.from)],b=ep(m.from,m.ex),c2=[b[0]+(b[0]-a[0]),b[1]+(b[1]-a[1])];const pp=p<.5?[a[0]+(b[0]-a[0])*p*2,a[1]+(b[1]-a[1])*p*2]:[b[0]+(c2[0]-b[0])*(p*2-1),b[1]+(c2[1]-b[1])*(p*2-1)];
          const q=f.trains.find(t=>t.id===m.id);s+=loco(pp[0],pp[1],q?q.col:m.col,ang(m.ex))});
        if(k===0)f.trains.forEach(q=>{if(!nx.moves.some(m=>m.id===q.id))s+=loco(cx(q.c),cy(q.c),q.col,0)});
        gC.innerHTML=s;
        if(p>=1){k++;t0=now;const g=frames[k];if(g&&g.moves.some(m=>m.arr!==undefined))beep(990,.08,'sine',.05);if(g&&g.trains.some(t=>t.mg)){beep(700,.1);JOY.pop('合體！','#ffd27a')}}
        anim=requestAnimationFrame(tick)};anim=requestAnimationFrame(tick)}
    const X10=GX10.rail(el,svg,()=>({N,cells,tracks,isSw,...VW}),RLC);goB.onclick=go;drawAll();
    const fix=()=>{for(let i=0;i<N*N;i++){if(cells[i])continue;const a=JSON.stringify(tracks[i]||null),b=JSON.stringify(sol[i]||null);if(a!==b){tracks[i]=sol[i]?JSON.parse(b):null;act[i]=G.solAct[i];return true}}
      for(let i=0;i<N*N;i++)if(isSw(i)&&act[i]!==G.solAct[i]){act[i]=G.solAct[i];return true}return false};
    return{destroy(){X10&&X10.destroy();cancelAnimationFrame(anim);running=false},
      undo(){if(running||!hist.length)return;[tracks,act]=JSON.parse(hist.pop());beep(380);drawAll()},
      hint(){if(running||won)return;hist.push(JSON.stringify([tracks,act]));if(fix()){hints++;beep(660,.12);drawAll()}else{hist.pop();JOY.pop('軌道都對了，按發車','#7ae582')}},
      gift(){if(running||won)return'';hist.push(JSON.stringify([tracks,act]));let k=0;while(k<3&&fix())k++;drawAll();return k?`幫你鋪好 ${k} 格鐵軌`:''},
      _B:()=>({solve(){tracks=JSON.parse(JSON.stringify(sol));act=G.solAct.slice();drawAll()},go,get won(){return won},sim:()=>rlSim(N,cells,tracks,act,140)})};
  }};


/* ========== 齒輪輸送線（shapez 類工廠玩法原創版）==========
   原作規則：採集機產出原料形狀 → 輸送帶運送 → 切割機（切成左右兩半）、旋轉機（轉 90 度）、上色機、
   堆疊/組合機加工 → 送進中央收貨站，交滿訂單數量就升級。形狀分四個象限，每個象限有形狀和顏色。 */
const FBC={u:'#a8b0bc',r:'#ff5a5a',g:'#5ad06a',b:'#4c8dff',y:'#ffd23a'},FBN={r:'紅',g:'綠',b:'藍',y:'黃'},FBT={C:'圓',R:'方',S:'星',W:'扇'};
const fbKey=q=>q.map(x=>x?x.t+x.c:'--').join('');
const fbRot=q=>[q[3],q[0],q[1],q[2]].map(x=>x&&{...x});
const fbCut=q=>[null,null,q[2],q[3]].map(x=>x&&{...x});
const fbCutR=q=>[q[0],q[1],null,null].map(x=>x&&{...x});
const fbPaint=(q,c)=>q.map(x=>x&&{...x,c});
const fbJoin=(a,b)=>a.map((x,i)=>x?{...x}:b[i]?{...b[i]}:null);
const fbFull=t=>[0,1,2,3].map(()=>({t,c:'u'}));
function fbDraw(c,x,y,r,q){c.save();c.translate(x,y);
  q.forEach((p,i)=>{if(!p)return;const a0=-Math.PI/2+i*Math.PI/2,a1=a0+Math.PI/2,am=(a0+a1)/2;c.beginPath();
    if(p.t==='C'){c.moveTo(0,0);c.arc(0,0,r,a0,a1)}
    else if(p.t==='R'){const sx=Math.cos(am)>0?1:-1,sy=Math.sin(am)>0?1:-1;c.rect(0,0,sx*r*.86,sy*r*.86)}
    else if(p.t==='S'){c.moveTo(0,0);c.lineTo(Math.cos(a0)*r*.5,Math.sin(a0)*r*.5);c.lineTo(Math.cos(am)*r*1.05,Math.sin(am)*r*1.05);c.lineTo(Math.cos(a1)*r*.5,Math.sin(a1)*r*.5)}
    else{c.moveTo(0,0);c.lineTo(Math.cos(a0)*r*.95,Math.sin(a0)*r*.95);c.lineTo(Math.cos(a1)*r*.6,Math.sin(a1)*r*.6)}
    c.closePath();c.fillStyle=FBC[p.c];c.fill();c.lineWidth=Math.max(1.2,r*.1);c.strokeStyle='#1a1a24';c.stroke()});
  c.restore()}
function fbRecipe(n,r){
  const ty=shuffle(r,['C','R','S','W']),col=()=>pick(r,['r','g','b','y']);
  const lv=n<3?0:n<8?1:n<14?2:n<22?3:n<32?4:n<45?5:n<70?6:7;
  const k=lv<2?lv:Math.max(1,lv-Math.floor(r()*3));
  const A=ty[0],B=ty[1];let src=[A],tgt,steps,tools=['belt'];
  if(k===0){tgt=fbFull(A);steps=['直接把原料送到收貨站']}
  else if(k===1){const c1=col();tgt=fbPaint(fbFull(A),c1);steps=[`原料經過${FBN[c1]}色刷漆機`];tools.push('paint')}
  else if(k===2){tgt=fbCut(fbFull(A));steps=['用切割機切開，只要左半邊（右半邊從側面出去，沒接東西就丟掉）'];tools.push('cut')}
  else if(k===3){const c1=col();tgt=fbPaint(fbCut(fbFull(A)),c1);steps=['先切出左半邊',`再刷${FBN[c1]}色`];tools.push('cut','paint')}
  else if(k===4){tgt=fbRot(fbCut(fbFull(A)));steps=['切出左半邊','用旋轉機轉 90 度變成上半邊'];tools.push('cut','rot')}
  else if(k===5){src=[A,B];tgt=fbJoin(fbCut(fbFull(A)),fbRot(fbRot(fbCut(fbFull(B)))));steps=[`${FBT[A]}形切出左半邊`,`${FBT[B]}形切出左半邊後轉兩次（180 度）變右半邊`,'兩半送進組合機（一個從後面、一個從左側進）'];tools.push('cut','rot','join')}
  else if(k===6){src=[A,B];const c1=col(),c2=col();tgt=fbJoin(fbPaint(fbCut(fbFull(A)),c1),fbRot(fbRot(fbPaint(fbCut(fbFull(B)),c2))));steps=[`${FBT[A]}形切左半刷${FBN[c1]}色`,`${FBT[B]}形切左半刷${FBN[c2]}色再轉 180 度`,'兩半送進組合機'];tools.push('cut','rot','paint','join')}
  else{const c1=col();tgt=fbPaint(fbCut(fbRot(fbCut(fbFull(A)))),c1);steps=['切出左半','轉 90 度變上半','再切一次只剩左上角',`刷${FBN[c1]}色`];tools.push('cut','rot','paint')}
  if(n>=3&&!tools.includes('trash'))tools.push('trash');
  return{src,tgt,steps,tools}}
const fab={id:'fab',wing:'clockwork',cat:'act',name:'齒輪輸送線',color:'#ffd23a',
  desc:'左邊的採集機會一直吐出原料零件，用輸送帶把零件送進收貨站，交滿訂單上的數量就過關。訂單要的零件不一樣時，要在路上放加工機：切割機把零件切成左右兩半（左半往前、右半從右側出去）、旋轉機轉 90 度、刷漆機上色、組合機把兩半拼起來。選好工具點格子放下，按住拖曳可以一次鋪一長條輸送帶或決定機器方向；點已放好的機器會轉方向。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#2a2418"/><path d="M12 30H52V50" fill="none" stroke="#4a4a5a" stroke-width="12"/><path d="M14 30H50V48" fill="none" stroke="#ffd27a" stroke-width="2" stroke-dasharray="4 5"/><circle cx="22" cy="30" r="7" fill="#a8b0bc" stroke="#1a1a24" stroke-width="2"/><path d="M44 30L44 23A7 7 0 0 1 51 30Z" fill="#ff5a5a" stroke="#1a1a24" stroke-width="2"/><path d="M44 30L44 37A7 7 0 0 1 37 30Z" fill="#ff5a5a" stroke="#1a1a24" stroke-width="2"/><rect x="42" y="50" width="20" height="14" rx="4" fill="#d98a1a" stroke="#1a1a24" stroke-width="2"/>',
  start(n0,el,ui){const n=hardN(n0);const XA={};
    const r=rng(n0*9343+17),RC=fbRecipe(n,r),COLS=7,ROWS=n<8?7:9,Z=52,OX=(400-COLS*Z)/2,OY=n<8?110:66,NEED=Math.min(30,6+Math.floor(n/8)*2);
    const grid=new Array(COLS*ROWS).fill(null);const id=(x,y)=>y*COLS+x;const DX=[0,1,0,-1],DY=[-1,0,1,0];
    /* 收貨站 2x2 在右側中間，採集機在左邊 */
    const hy=Math.floor(ROWS/2)-1+(n>=10?Math.floor(r()*2)*(r()<.5?-1:1):0),hx=COLS-2;
    for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)grid[id(hx+dx,hy+dy)]={k:'hub',fix:1};
    const srcY=shuffle(r,[...Array(ROWS).keys()].filter(y=>y!==hy&&y!==hy+1||n<6));
    RC.src.forEach((t,k)=>{const y=k===0&&n<6?hy:srcY[k];grid[id(0,y)]={k:'src',d:1,shape:fbFull(t),fix:1,tm:0,item:null}});
    const rocks=n<6?0:Math.min(8,1+Math.floor(n/12));for(let k=0;k<rocks;k++){const x=1+Math.floor(r()*(COLS-3)),y=Math.floor(r()*ROWS);if(!grid[id(x,y)])grid[id(x,y)]={k:'rock',fix:1}}
    const TOOLS=[['belt','輸送帶'],['cut','切割機'],['rot','旋轉機'],['paint','刷漆機'],['join','組合機'],['trash','垃圾桶'],['erase','拆除']].filter(t=>t[0]==='erase'||RC.tools.includes(t[0]));
    let tool='belt',pcol=pick(r,['r','g','b','y']),dlv=0,hints=0,ended=false,lastDir=1,hist=[],spark=0;
    const want=fbKey(RC.tgt);
    const PC=RC.tgt.find(q=>q&&q.c!=='u');if(PC)pcol=PC.c;
    const snap=()=>{hist.push(grid.map(g=>g&&!g.fix?{k:g.k,d:g.d,c:g.c}:null));if(hist.length>40)hist.shift()};
    const accepts=(b,side,it)=>{if(!b)return false;if(b.k==='hub'||b.k==='trash')return true;if(b.k==='rock'||b.k==='src')return false;
      const back=(b.d+2)%4;if(b.k==='belt')return side!==b.d&&!b.item;if(b.k==='join'){if(side===back)return!b.item;if(side===(b.d+3)%4)return!b.item2;return false}
      return side===back&&!b.item};
    const give=(b,side,it)=>{if(b.k==='hub'){if(fbKey(it)===want){dlv++;spark=.4;beep(880+Math.min(dlv,20)*20,.06,'sine',.05)}else{beep(260,.05)}return}
      if(b.k==='trash')return;if(b.k==='join'&&side===(b.d+3)%4){b.item2=it;return}b.item=it;b.p=0};
    const push=(i,dir,it)=>{const x=i%COLS+DX[dir],y=Math.floor(i/COLS)+DY[dir];if(x<0||y<0||x>=COLS||y>=ROWS)return false;const b=grid[id(x,y)];const side=(dir+2)%4;if(!accepts(b,side,it))return false;give(b,side,it);return true};
    function step(dt){
      grid.forEach((b,i)=>{if(!b)return;
        if(b.k==='src'){b.tm+=dt;if(b.tm>1.2){if(push(i,b.d,b.shape.map(x=>({...x}))))b.tm=0;else b.tm=1.2}return}
        if(!b.item)return;
        const sp=b.k==='belt'?2.6:1.5;b.p=Math.min(1,(b.p||0)+dt*sp);if(b.p<1)return;
        if(b.k==='belt'){if(push(i,b.d,b.item))b.item=null;return}
        if(b.k==='rot'){if(push(i,b.d,fbRot(b.item)))b.item=null;return}
        if(b.k==='paint'){if(push(i,b.d,fbPaint(b.item,b.c)))b.item=null;return}
        if(b.k==='cut'){const L=fbCut(b.item),R=fbCutR(b.item);const hasL=L.some(Boolean),hasR=R.some(Boolean);
          if(hasL&&!push(i,b.d,L))return;if(hasR)push(i,(b.d+1)%4,R);b.item=null;return}
        if(b.k==='join'){if(!b.item2)return;if(push(i,b.d,fbJoin(b.item,b.item2))){b.item=null;b.item2=null}return}})}
    const cellXY=(x,y)=>{const cx=Math.floor((x-OX)/Z),cy=Math.floor((y-OY)/Z);return cx<0||cy<0||cx>=COLS||cy>=ROWS?-1:id(cx,cy)};
    const PY=OY+ROWS*Z+14,PW=(400-16)/TOOLS.length;
    const place=(i,k,d)=>{const g=grid[i];if(g&&g.fix)return false;if(k==='erase'){if(g){grid[i]=null;beep(300,.04)}return true}
      grid[i]={k,d,c:k==='paint'?pcol:undefined};return true};
    let drag=null;
    const A=arena(el,{tall:1,
      update(dt){if(ended)return;step(dt);spark=Math.max(0,spark-dt);
        if(dlv>=NEED){ended=true;JOY.pop('訂單完成！','#ffd23a');setTimeout(()=>A.end(ui,true,hints?2:3,`交付 ${dlv} 個零件`),500)}
        ui.tip(n===0?'選「輸送帶」，從採集機旁邊拖到收貨站':`訂單 ${Math.min(dlv,NEED)} / ${NEED}`)},
      draw(c){if(GX10.on()){GX10.fab(c,A,{x:XA,COLS,ROWS,Z,OX,OY,grid,hx,hy,DX,DY,RC,TOOLS,tool,pcol,PY,PW,NEED,dlv,spark});return}D.rr(c,0,0,400,640,0,'#1a140c');const H=A.H;
        /* 訂單卡 */
        D.rr(c,12,OY-56,376,48,12,'#2a2014');c.strokeStyle='#ffd27a66';c.lineWidth=1.5;c.strokeRect(12.5,OY-55.5,375,47);
        D.tx(c,'訂單',40,OY-32,14,'#ffd27a');fbDraw(c,82,OY-32,17,RC.tgt);D.tx(c,`× ${NEED}`,118,OY-32,15,'#fff','left');
        D.bar(c,170,OY-38,200,12,dlv/NEED,'#ffd23a');D.tx(c,`${dlv} / ${NEED}`,270,OY-18,11,'#ffe9b8');
        for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const px=OX+x*Z,py=OY+y*Z;c.fillStyle=(x+y)%2?'#2e2618':'#342a1c';c.fillRect(px,py,Z,Z);c.strokeStyle='#00000055';c.lineWidth=1;c.strokeRect(px+.5,py+.5,Z-1,Z-1)}
        const t=A.t;
        grid.forEach((b,i)=>{if(!b)return;const x=OX+i%COLS*Z,y=OY+Math.floor(i/COLS)*Z,cx=x+Z/2,cy=y+Z/2;
          if(b.k==='hub'){if(i!==id(hx,hy))return;D.rr(c,x+3,y+3,Z*2-6,Z*2-6,14,spark>0?'#5a4a1a':'#3a2e14');c.strokeStyle='#ffd27a';c.lineWidth=3;c.strokeRect(x+6,y+6,Z*2-12,Z*2-12);fbDraw(c,x+Z,y+Z-6,20,RC.tgt);D.tx(c,'收貨站',x+Z,y+Z+28,12,'#ffd27a');return}
          if(b.k==='rock'){D.rr(c,x+6,y+8,Z-12,Z-14,10,'#5a5048');D.rr(c,x+10,y+10,Z-24,8,4,'#7a7068');return}
          if(b.k==='src'){D.rr(c,x+3,y+3,Z-6,Z-6,10,'#2a4a3a');c.strokeStyle='#7ae582';c.lineWidth=2.5;c.strokeRect(x+5,y+5,Z-10,Z-10);fbDraw(c,cx-3,cy,13,b.shape);
            c.fillStyle='#7ae582';c.beginPath();c.moveTo(x+Z-2,cy);c.lineTo(x+Z-10,cy-6);c.lineTo(x+Z-10,cy+6);c.fill();return}
          const ang=[-Math.PI/2,0,Math.PI/2,Math.PI][b.d];
          if(b.k==='belt'){c.save();c.translate(cx,cy);c.rotate(ang);c.fillStyle='#3a3a48';c.fillRect(-Z/2,-Z/2+6,Z,Z-12);c.strokeStyle='#ffd27a88';c.lineWidth=2;
            const o=(t*40)%14;for(let k=-Z/2-14+o;k<Z/2;k+=14){c.beginPath();c.moveTo(k,-8);c.lineTo(k+6,0);c.lineTo(k,8);c.stroke()}c.restore()}
          else{const M={cut:['#c04a4a','切'],rot:['#4a7ac0','轉'],paint:[FBC[b.c]||'#888','漆'],join:['#8a4ac0','合'],trash:['#4a4a4a','丟']}[b.k];
            D.rr(c,x+4,y+4,Z-8,Z-8,10,shade(M[0],-.35));D.rr(c,x+7,y+7,Z-14,Z-14,8,M[0]);D.tx(c,M[1],cx,cy-(b.k==='trash'?0:6),15,'#fff');
            if(b.k!=='trash'){c.save();c.translate(cx,cy);c.rotate(ang);c.fillStyle='#fff';c.beginPath();c.moveTo(Z/2-3,0);c.lineTo(Z/2-11,-6);c.lineTo(Z/2-11,6);c.fill();
              if(b.k==='cut'){c.fillStyle='#ffb0b0';c.beginPath();c.moveTo(0,Z/2-3);c.lineTo(-6,Z/2-11);c.lineTo(6,Z/2-11);c.fill()}
              if(b.k==='join'){c.fillStyle='#e0c0ff';c.beginPath();c.moveTo(0,-Z/2+11);c.lineTo(-6,-Z/2+3);c.lineTo(6,-Z/2+3);c.fill()}c.restore();
              if(b.k==='rot'){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(cx,cy+9,6,-Math.PI*.9+t*3,Math.PI*.6+t*3);c.stroke()}}}
          if(b.item){const dir=b.d,p=b.k==='belt'?b.p:.5,ix=cx+DX[dir]*(p-.5)*Z,iy=cy+DY[dir]*(p-.5)*Z;fbDraw(c,ix,iy,b.k==='belt'?11:9,b.item)}
          if(b.item2)fbDraw(c,cx-8,cy+10,7,b.item2)});
        /* 工具列 */
        TOOLS.forEach(([k,nm],j)=>{const x=8+j*PW,on=tool===k;D.rr(c,x+2,PY,PW-4,56,12,on?'#ffb84a':'#2a3a5a');D.tx(c,nm,x+PW/2,PY+42,11,on?'#3a2208':'#e8f0ff');
          const ic={belt:'➜',cut:'✂',rot:'⟳',paint:'🖌',join:'⊕',trash:'🗑',erase:'✖'}[k];D.tx(c,ic,x+PW/2,PY+18,18,on?'#3a2208':'#fff');
          if(k==='paint'){D.ci(c,x+PW-12,PY+10,6,FBC[pcol])}});
        if(RC.tools.includes('paint'))D.tx(c,'刷漆機再點一下可換顏色',200,PY+70,11,'#ffd27a99');
        PX.step(c,1/60)},
      down(x,y){if(ended)return;
        if(y>=PY&&y<=PY+58){const j=Math.floor((x-8)/PW);if(j>=0&&j<TOOLS.length){const k=TOOLS[j][0];if(k==='paint'&&tool==='paint'){const P=['r','g','b','y'];pcol=P[(P.indexOf(pcol)+1)%4]}tool=k;beep(620,.04)}return}
        const i=cellXY(x,y);if(i<0)return;drag={i0:i,last:i,moved:false,snap:false}},
      move(x,y){if(!drag)return;const i=cellXY(x,y);if(i<0||i===drag.last)return;const L=drag.last,dx=i%COLS-L%COLS,dy=Math.floor(i/COLS)-Math.floor(L/COLS);
        if(Math.abs(dx)+Math.abs(dy)!==1)return;const d=dx===1?1:dx===-1?3:dy===1?2:0;if(!drag.snap){snap();drag.snap=true}drag.moved=true;lastDir=d;
        if(tool==='erase'){place(L,'erase');place(i,'erase')}
        else if(tool==='belt'){const g=grid[L];if(!g||g.k==='belt')place(L,'belt',d);else if(!g.fix)g.d=d;
          if(!grid[i]||(!grid[i].fix&&grid[i].k==='belt'))place(i,'belt',d);beep(500,.02)}
        else{const g=grid[L];if(L===drag.i0){if(!g)place(L,tool,d);else if(!g.fix)g.d=d}}
        drag.last=i},
      up(){if(!drag)return;const d=drag;drag=null;if(d.moved)return;const g=grid[d.i0];
        if(tool==='erase'){if(g&&!g.fix){snap();place(d.i0,'erase')}return}
        if(g&&!g.fix){snap();if(g.k===tool||tool==='belt'){g.d=(g.d+1)%4;g.item=null;g.item2=null;beep(700,.04)}else{place(d.i0,tool,g.d)}return}
        if(!g){snap();place(d.i0,tool,lastDir);beep(560,.05)}}});
    return{destroy(){A.stop()},
      undo(){if(!hist.length||ended)return;const h=hist.pop();grid.forEach((g,i)=>{if(!g||!g.fix)grid[i]=h[i]?{...h[i]}:null});beep(380)},
      hint(){if(ended)return;hints++;JOY.note('加工步驟',RC.steps.map((s,i)=>`${i+1}. ${s}`).join('　'),'#ffd27a','提示')},
      gift(){if(ended)return'';dlv=Math.min(NEED-1,dlv+3);return'訂單直接少 3 個'},
      _B:()=>({grid,COLS,ROWS,RC,hx,hy,place,get dlv(){return dlv},get ended(){return ended}})};
  }};


/* ========== 拔銷落珠（Pull the Pin 類物理玩法原創版）==========
   原作規則：點銷子把它拉出來，上面的珠子就會掉下去；彩色珠要掉進最下面的杯子；
   灰色珠碰到彩色珠才會變色，直接掉進杯子不算數；炸彈碰到珠子會引爆，炸到杯子就失敗，要先把炸彈從側門倒掉。 */
const PNCOL=['#ff5a8a','#4cc9f0','#ffd23a','#7ae582','#b388ff','#ff9f43'];
function pnGen(n0){const n=hardN(n0);const r=rng(n0*5113+41);
  const k=n<3?1:n<10?2:n<30?(r()<.5?2:3):3,rowsN=n<2?1:2,W0=50,W1=350,w=(W1-W0)/k;
  const types=[];
  for(let j=0;j<k;j++){const edge=j===0||j===k-1;const o=[];
    if(rowsN===1)o.push('c');else{o.push('cg','cg');if(n>=1)o.push('c2');if(edge&&n>=5)o.push('bc','cb','bc');if(n>=8)o.push('B','gc');if(n>=12)o.push('e')}
    types.push(pick(r,o))}
  let ne=0;types.forEach((t,j)=>{if(t==='e'||t==='B'){ne++;if(ne>1)types[j]='cg'}});
  if(!types.some(t=>t==='c'||t==='cg'||t==='bc'||t==='cb'||t==='c2'||t==='gc')){types[0]=rowsN===1?'c':'cg'}
  if(n>=5&&k>1&&!types.some(t=>t==='bc'||t==='cb'||t==='B')){const j=r()<.5?0:k-1;types[j]=pick(r,['bc','cb'])}
  return{k,rowsN,w,types,col:PNCOL[n0%PNCOL.length]}}
const pin={id:'pin',wing:'clockwork',name:'拔銷落珠',color:'#ff5a8a',
  desc:'點一下黃銅銷子就會把它拔出來，上面擋住的珠子會掉下去。要讓足夠的彩色珠掉進最下面的杯子才過關。灰色珠直接掉下去不算，要先讓彩色珠砸在它身上把它染色。黑色炸彈一碰到珠子就會點燃，炸掉旁邊的珠子；在杯子附近爆炸會把杯子炸破。外側有側門的格子，可以先拔側門把炸彈倒出去。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1a1428"/><path d="M14 12V40M62 12V40M38 12V40" stroke="#6a5a8a" stroke-width="4"/><circle cx="21" cy="30" r="4" fill="#ff5a8a"/><circle cx="29" cy="30" r="4" fill="#ff5a8a"/><circle cx="25" cy="23" r="4" fill="#ff5a8a"/><circle cx="46" cy="30" r="4" fill="#a8b0bc"/><circle cx="54" cy="30" r="4" fill="#a8b0bc"/><rect x="12" y="36" width="30" height="5" rx="2.5" fill="#ffd27a" stroke="#6a3a08" stroke-width="1.5"/><circle cx="12" cy="38.5" r="4.5" fill="none" stroke="#ffd27a" stroke-width="2.5"/><path d="M26 50H50V64H26Z" fill="none" stroke="#e8f0ff" stroke-width="3"/>',
  start(n0,el,ui){const n=hardN(n0);const X9={};
    const L=pnGen(n0),r=rng(n0*77+5),{k,rowsN,w,types,col}=L,R=8,BR=12,WR=4;
    const segs=[],pins=[],balls=[];let ended=false,hints=0,settle=0,hold=0,lost=0,booms=[],quake=0,pulls=0,tgt=0,lastAct=0,hl=-1;
    const S=(x1,y1,x2,y2)=>segs.push([x1,y1,x2,y2]);
    /* 漏斗＋杯子 */
    S(42,452,126,536);S(358,452,274,536);S(126,536,126,622);S(126,622,274,622);S(274,622,274,536);
    const CUP=[130,270,546];
    const fill=(x0,x1,yTop,yBot,cnt,kind)=>{let placed=0;for(let row=0;placed<cnt&&row<20;row++){const y=yBot-R-2-row*R*1.75,off=row%2?R:0;for(let x=x0+R+2+off;x<=x1-R-2&&placed<cnt;x+=R*2+.5){if(y<yTop)break;balls.push({x,y,vx:0,vy:0,r:R,k:kind,c:kind==='c'?col:null});placed++}}};
    const sol=[];
    for(let j=0;j<k;j++){const xl=50+j*w,xr=xl+w,t=types[j],edgeL=j===0,edgeR=j===k-1;
      const hasGate=t==='bc'||t==='cb',gateTop=t==='bc';const out=edgeL?xl:xr,inn=edgeL?xr:xl,sgn=edgeL?-1:1;
      const ys=rowsN===1?[[200,366]]:[[96,236],[248,366]];
      /* 左右牆（外側牆在側門處留洞） */
      const wall=(x,isOuter)=>{if(isOuter&&hasGate){const ci=gateTop?0:1,fy=ys[ci][1];S(x,80,x,fy-46);S(x,fy+2,x,378);
          S(x,fy+2,x+sgn*46,fy+44)}else S(x,80,x,378)};
      if(j===0)wall(xl,true);wall(xr,edgeR);
      ys.forEach(([y0,fy],ci)=>{const gateHere=hasGate&&ci===(gateTop?0:1);
        const p=gateHere?{a:[inn,fy-26],b:[out,fy],dir:-sgn,kind:'floor'}:{a:[xl,fy],b:[xr,fy],dir:(j<k/2?-1:1),kind:'floor'};p.col=j;p.ci=ci;pins.push(p);
        if(gateHere){pins.push({a:[out,fy-46],b:[out,fy+2],dir:-1,kind:'gate',col:j,ci,vert:1})}});
      const P=(ci,kind)=>pins.findIndex(p=>p.col===j&&p.ci===ci&&p.kind===kind);
      const cnt=()=>Math.min(k===3?9:12,6+Math.floor(r()*5)+Math.floor(n/40));
      const top=rowsN===1?0:0,bot=rowsN===1?0:1;
      const fillC=(ci,kind)=>{const [y0,fy]=ys[ci],gh=hasGate&&ci===(gateTop?0:1);if(kind==='b'){balls.push({x:(xl+xr)/2,y:fy-(gh?40:20),vx:0,vy:0,r:BR,k:'b'});return}fill(xl+3,xr-3,y0,gh?fy-26:fy,cnt(),kind)};
      if(t==='c'){fillC(0,'c');sol.push(P(0,'floor'))}
      else if(t==='c2'){fillC(0,'c');fillC(1,'c');sol.push(P(1,'floor'),P(0,'floor'))}
      else if(t==='cg'){fillC(0,'c');fillC(1,'g');sol.push(P(0,'floor'),P(1,'floor'))}
      else if(t==='gc'){fillC(0,'g');fillC(1,'c');sol.push(P(0,'floor'),P(1,'floor'))}
      else if(t==='bc'){fillC(0,'b');fillC(1,'c');sol.push(P(0,'gate'),P(1,'floor'))}
      else if(t==='cb'){fillC(0,'c');fillC(1,'b');sol.push(P(1,'gate'),P(1,'floor'),P(0,'floor'))}
      else if(t==='B'){fillC(rowsN-1,'b');if(rowsN===2&&r()<.5)fillC(0,'c'),sol.push(-1)}
      else if(t==='e'){}}
    /* 炸彈在上面、下面是彩珠的「B」型：上面的彩珠只能從炸彈上方…直接不放，避免無解 */
    balls.forEach((b,i)=>{if(b.k==='b'&&types[Math.min(k-1,Math.floor((b.x-50)/w))]==='B'){} });
    for(let j=0;j<k;j++)if(types[j]==='B'&&rowsN===2){balls.splice(0,balls.length,...balls.filter(b=>!(b.k==='c'&&b.x>50+j*w&&b.x<50+(j+1)*w&&b.y<240)))}
    const total=balls.filter(b=>b.k!=='b').length;tgt=Math.max(4,Math.ceil(total*(n<5?.7:.75)));
    const solO=sol.filter(i=>i>=0);
    const segD=(px,py,s)=>{const [x1,y1,x2,y2]=s,dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;let t=((px-x1)*dx+(py-y1)*dy)/l;t=Math.max(0,Math.min(1,t));const cx=x1+t*dx,cy=y1+t*dy;return[Math.hypot(px-cx,py-cy),cx,cy]};
    const activeSegs=()=>segs.concat(pins.filter(p=>!p.pulled).map(p=>[p.a[0],p.a[1],p.b[0],p.b[1]]));
    function boom(b){booms.push({x:b.x,y:b.y,t:0});quake=.35;beep(90,.4,'sawtooth',.08);PX.burst(b.x,b.y,'#ffb02a',22,260,4);
      for(const o of balls){if(o===b)continue;const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<64&&o.k!=='b'){o.dead=1}else if(d<150){const f=(150-d)*6;o.vx+=(o.x-b.x)/d*f;o.vy+=(o.y-b.y)/d*f-120;if(o.k==='b'&&!o.fuse)o.fuse=.5}}
      b.dead=1;if(Math.hypot(b.x-200,b.y-584)<125&&!ended){ended=true;JOY.pop('杯子被炸破了！','#ff6f61');setTimeout(()=>A.end(ui,false,0,'炸彈在杯子旁邊爆炸了。先把炸彈從側門倒出去，或乾脆別碰它。','杯子破了'),900)}}
    function phys(dt){const G=900,SG=activeSegs();
      for(const b of balls){b.vy+=G*dt;b.vx*=.998;b.x+=b.vx*dt;b.y+=b.vy*dt}
      for(let it=0;it<2;it++){
        for(let i=0;i<balls.length;i++){const a=balls[i];for(let j=i+1;j<balls.length;j++){const b=balls[j],dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r;if(Math.abs(dx)>rr||Math.abs(dy)>rr)continue;const d2=dx*dx+dy*dy;if(d2>=rr*rr||d2<1e-6)continue;
          const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=(rr-d)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const jj=-rv*.55;a.vx-=nx*jj;a.vy-=ny*jj;b.vx+=nx*jj;b.vy+=ny*jj}
          if(a.k==='c'&&b.k==='g'){b.k='c';b.c=a.c;b.fl=.3}else if(b.k==='c'&&a.k==='g'){a.k='c';a.c=b.c;a.fl=.3}
          if(a.k==='b'&&b.k!=='b'&&!a.fuse)a.fuse=1;if(b.k==='b'&&a.k!=='b'&&!b.fuse)b.fuse=1}}
        for(const b of balls)for(const s of SG){const [d,cx,cy]=segD(b.x,b.y,s);const rr=b.r+WR;if(d<rr){const nx=d>1e-6?(b.x-cx)/d:0,ny=d>1e-6?(b.y-cy)/d:-1;b.x=cx+nx*rr;b.y=cy+ny*rr;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=vn*nx*1.15;b.vy-=vn*ny*1.15}b.vx*=.995}}}
      for(const b of balls){if(b.fuse){b.fuse-=dt;if(b.fuse<=0&&!b.dead)boom(b)}if(b.fl)b.fl=Math.max(0,b.fl-dt);
        if(b.x<-30||b.x>430||b.y>700){b.dead=1;if(b.k!=='b'){lost++}else{JOY.pop('炸彈丟掉了','#7ae582')}}}
      for(let i=balls.length-1;i>=0;i--)if(balls[i].dead)balls.splice(i,1)}
    const inCup=()=>balls.filter(b=>b.k==='c'&&b.x>CUP[0]-14&&b.x<CUP[1]+14&&b.y>CUP[2]-30).length;
    const alive=()=>balls.filter(b=>b.k!=='b').length;
    function pull(i){const p=pins[i];if(!p||p.pulled||ended)return;p.pulled=.001;pulls++;lastAct=0;beep(660,.06);beep(990,.05,'triangle',.05,.05);hl=-1}
    const A=arena(el,{tall:1,
      update(dt){booms.forEach(b=>b.t+=dt);booms=booms.filter(b=>b.t<.6);quake=Math.max(0,quake-dt);pins.forEach(p=>{if(p.pulled)p.pulled=Math.min(1,p.pulled+dt*3.5)});
        for(let s=0;s<3;s++)phys(Math.min(dt,1/30)/3);lastAct+=dt;
        const c=inCup(),mv=balls.filter(b=>Math.abs(b.vx)+Math.abs(b.vy)>45).length;settle=mv<=1&&!balls.some(b=>b.fuse)?settle+dt:0;
        hold=c>=tgt?hold+dt:0;if(!ended&&hold>.9){ended=true;JOY.pop('裝滿了！','#7ae582');A.end(ui,true,hints?2:lost+(total-alive())<=Math.ceil(total*.1)?3:2,`杯子裡有 ${c} 顆彩珠`)}
        if(!ended&&alive()<tgt&&settle>.4){ended=true;A.end(ui,false,0,`剩下的珠子不夠 ${tgt} 顆了`,'珠子不夠')}
        if(!ended&&settle>1.2&&pulls&&!balls.some(b=>b.fuse)&&!pins.some((p,i)=>!p.pulled)&&c<tgt){ended=true;A.end(ui,false,0,`杯子裡只有 ${c} 顆彩珠`,'差一點')}
        ui.tip(n===0?'點黃銅銷子把它拔掉':`杯子 ${c} / ${tgt}・灰珠要先碰彩珠才算`)},
      draw(c){if(GX9.on()){GX9.pin(c,A,{x:X9,qk:quake,segs,pins,balls,booms,hl,cc:inCup(),tgt,col});return}const q=quake?(Math.random()-.5)*quake*24:0;c.save();c.translate(q,q*.6);D.rr(c,0,0,400,640,0,'#171226');
        /* 杯子 */
        c.fillStyle='#ffffff10';c.fillRect(126,540,148,82);
        const cc=inCup();c.fillStyle=col+'33';c.fillRect(126,622-Math.min(82,cc/tgt*82),148,Math.min(82,cc/tgt*82));
        D.tx(c,`${Math.min(cc,tgt)} / ${tgt}`,200,632,13,'#fff');
        c.lineCap='round';
        segs.forEach(([x1,y1,x2,y2])=>{D.ln(c,x1,y1,x2,y2,WR*2+2,'#0a0814');D.ln(c,x1,y1,x2,y2,WR*2-2,'#6a5a8a');D.ln(c,x1,y1-1,x2,y2-1,1.5,'#a898c8')});
        pins.forEach((p,i)=>{if(p.pulled>=1)return;const o=(p.pulled||0)*260*p.dir;c.save();c.globalAlpha=1-(p.pulled||0)*.8;
          const ax=p.a[0]+(p.vert?0:o),ay=p.a[1]+(p.vert?o:0),bx=p.b[0]+(p.vert?0:o),by=p.b[1]+(p.vert?o:0);
          const glow=hl===i&&Math.sin(A.t*10)>0;D.ln(c,ax,ay,bx,by,WR*2+3,'#3a2208');D.ln(c,ax,ay,bx,by,WR*2-1,glow?'#fff6b0':p.kind==='gate'?'#ff9f43':'#ffd27a');D.ln(c,ax,ay-1.5,bx,by-1.5,1.5,'#fff8');
          const hx=p.vert?ax:(p.dir<0?Math.min(ax,bx):Math.max(ax,bx)),hy=p.vert?Math.min(ay,by):(p.dir<0?(ax<bx?ay:by):(ax>bx?ay:by));
          c.beginPath();c.arc(hx+(p.vert?0:p.dir*8),hy+(p.vert?-8:0),7,0,7);c.lineWidth=4;c.strokeStyle='#3a2208';c.stroke();c.lineWidth=2.5;c.strokeStyle=glow?'#fff6b0':'#ffd27a';c.stroke();c.restore()});
        balls.forEach(b=>{if(b.k==='b'){D.ci(c,b.x,b.y,b.r,'#2a2a34');D.ln(c,b.x+5,b.y-9,b.x+9,b.y-15,2.5,'#8a7a5a');if(b.fuse){const f=Math.sin(A.t*30)>0;D.ci(c,b.x+10,b.y-16,f?5:3,f?'#ffd23a':'#ff5a1a');c.globalAlpha=.4;D.ci(c,b.x,b.y,b.r+4,'#ff3a1a');c.globalAlpha=1}else D.ci(c,b.x+10,b.y-16,2.5,'#ff9f43');D.tx(c,'✸',b.x,b.y+1,12,'#ff6f61');return}
          D.ci(c,b.x,b.y,b.r,b.k==='c'?b.c:'#9aa0ac');if(b.fl){c.globalAlpha=b.fl*3;D.ci(c,b.x,b.y,b.r+3,'#ffffff');c.globalAlpha=1}});
        booms.forEach(b=>{c.globalAlpha=1-b.t/.6;D.ci(c,b.x,b.y,20+b.t*150,'#ffb02a');c.globalAlpha=1});
        PX.step(c,1/60);c.restore()},
      down(x,y){if(ended)return;let bi=-1,bd=26;pins.forEach((p,i)=>{if(p.pulled)return;const [d]=segD(x,y,[p.a[0],p.a[1],p.b[0],p.b[1]]);if(d<bd){bd=d;bi=i}});if(bi>=0)pull(bi)}});
    return{destroy(){A.stop()},
      hint(){if(ended)return;const i=solO.find(i=>!pins[i].pulled);if(i===undefined){JOY.pop('等珠子落下','#ffd27a');return}hints++;hl=i;JOY.pop('拔發光的那根','#ffd27a')},
      gift(){if(ended)return'';let k2=0;balls.forEach(b=>{if(b.k==='g'){b.k='c';b.c=col;b.fl=.3;k2++}});if(k2)return`${k2} 顆灰珠全部上色`;const bb=balls.find(b=>b.k==='b'&&!b.fuse);if(bb){bb.dead=1;balls.splice(balls.indexOf(bb),1);return'拆掉一顆炸彈'}return''},
      _B:()=>({sol:solO,pull,pins,get ended(){return ended},get A(){return A},inCup,tgt,types})};
  }};


