/* ========== 遊戲：排隊上車 ========== */
function buOpen(W,H,cell){const o=new Uint8Array(W*H),st=[];for(let x=0;x<W;x++)if(!cell[x]){o[x]=1;st.push(x)}
  while(st.length){const i=st.pop(),x=i%W;for(const j of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1]){if(j<0||j>=W*H||o[j]||cell[j])continue;o[j]=1;st.push(j)}}return o}
const buCan=(W,H,cell,o,i)=>{if(cell[i]!==1)return false;if(i<W)return true;const x=i%W;return [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1].some(j=>j>=0&&j<W*H&&o[j])};
function buGen(n0){const n=hardN(n0);
  const [W,H]=n<10?[5,5]:n<30?[6,6]:[6,7],K=n<8?3:n<25?4:n<45?5:6,N=W*H;
  for(let a=0;;a++){
    const r=rng(n0*6421+a*13+9),cell=new Array(N).fill(1),nw=n<5?0:Math.min(1+Math.floor(n/10),6);
    for(let k=0;k<nw;k++)cell[W+Math.floor(r()*(N-W))]=2;
    let M=cell.filter(v=>v===1).length;
    while(M%3){const i=W+Math.floor(r()*(N-W));if(cell[i]===1){cell[i]=0;M--}}
    const c=cell.slice(),order=[];
    for(;;){const o=buOpen(W,H,c),lv=[];for(let i=0;i<N;i++)if(buCan(W,H,c,o,i))lv.push(i);if(!lv.length)break;const i=pick(r,lv);c[i]=0;order.push(i)}
    if(order.length!==M)continue;
    return{W,H,cell,order,...jamPlan(r,order,K,1,5,30+n*5,Math.min(2+Math.floor(n/10),12),n<10?2:n<30?3:4)};
  }
}
const person=(x,y,c,s=1,op=1)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><ellipse cy="21" rx="15" ry="4" fill="#000" opacity=".35"/><path d="M-16 21Q-17 1 0 1Q17 1 16 21Z" fill="${c}" stroke="${shade(c,-.55)}" stroke-width="2.5"/><path d="M-9 9Q0 14 9 9" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/><circle cy="-10" r="11.5" fill="#ffe0c2" stroke="#7a4a2a" stroke-width="2"/><path d="M-12.5 -11Q-13 -25 0 -25Q13 -25 12.5 -11Q6 -16 0 -16Q-6 -16 -12.5 -11Z" fill="${c}" stroke="${shade(c,-.55)}" stroke-width="2"/><circle cx="0" cy="-26" r="3.5" fill="${shade(c,.45)}"/><circle cx="-4" cy="-8" r="1.9" fill="#2a1a10"/><circle cx="4" cy="-8" r="1.9" fill="#2a1a10"/><circle cx="-7.5" cy="-4" r="2.2" fill="#ff8a8a" opacity=".6"/><circle cx="7.5" cy="-4" r="2.2" fill="#ff8a8a" opacity=".6"/></g>`;
const busjam={id:'bus',name:'排隊上車',color:'#8ac926',desc:'點乘客讓他走出去。前面有路通到最上排的乘客才走得出來。顏色跟公車一樣就上車，不一樣先坐候車位。公車坐滿三人就開走，候車位滿了就輸。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="14" y="12" width="48" height="20" rx="5" fill="#8ac926"/><rect x="19" y="16" width="10" height="8" rx="2" fill="#0a1322"/><rect x="33" y="16" width="10" height="8" rx="2" fill="#0a1322"/><rect x="47" y="16" width="10" height="8" rx="2" fill="#0a1322"/><g fill="#8ac926"><circle cx="24" cy="44" r="5"/><path d="M16 60Q16 50 24 50Q32 50 32 60Z"/></g><g fill="#ff6f61"><circle cx="48" cy="44" r="5"/><path d="M40 60Q40 50 48 50Q56 50 56 60Z"/></g>',
  start(n0,el,ui){const n=hardN(n0);
    const G=buGen(n0),{W,H,boxes}=G,T=boxes.length,Z=60,x0=(400-W*Z)/2,y0=212;
    let cell=G.cell.slice(),Q=jamNew(boxes,1),hints=0,taps=0,won=false,dead=false,hist=[],BUF=5;
    const vh=y0+H*Z+12;
    // v18：第2章起神秘斗篷客（走不到的乘客先蓋著，前面清空才揭曉顏色），第4章起星靈快車（連續 4 位直接上車，候車位 +1）
    const MYS=new Set();if(n0>=10){const rm=rng(n0*83+1);for(let i=W;i<W*H;i++)if(cell[i]===1&&rm()<Math.min(.6,.3+(n-10)*.006))MYS.add(i)}
    let streak=0,boost=0;const FAST=n0>=30;
    el.innerHTML=`<svg class="board" viewBox="0 0 400 ${vh}" preserveAspectRatio="xMidYMid meet"></svg>`;
    const svg=el.firstChild,cx=i=>x0+i%W*Z+Z/2,cy=i=>y0+Math.floor(i/W)*Z+Z/2;let op3=null;const X3=TOYG.bus(el,svg,()=>({W,H,cell,Q,boxes,col:G.col,BUF,MYS,x0,y0,buf:Q.buf.length,can:i=>buCan(W,H,cell,op3||buOpen(W,H,cell),i)}));
    function draw(){
      const o=op3=buOpen(W,H,cell);let s='';
      const b=Q.A[0];
      if(b!==undefined){const c=JC[boxes[b]];s+=`<rect x="30" y="18" width="250" height="86" rx="18" fill="#000" opacity=".3"/><rect x="28" y="14" width="250" height="86" rx="18" fill="${c}" stroke="${shade(c,-.55)}" stroke-width="3"/><rect x="36" y="17" width="234" height="8" rx="4" fill="#fff" opacity=".35"/><rect x="28" y="78" width="250" height="22" fill="#0002"/><rect x="262" y="30" width="12" height="40" rx="5" fill="#bfe6ff" opacity=".85"/><circle cx="272" cy="86" r="5" fill="#fff6b0"/><g transform="translate(250 89)"><circle r="12" fill="#fff" opacity=".85"/>${glySvg(c,1.1)}</g><circle cx="76" cy="102" r="13" fill="#15151a"/><circle cx="76" cy="102" r="5.5" fill="#aebccc"/><circle cx="230" cy="102" r="13" fill="#15151a"/><circle cx="230" cy="102" r="5.5" fill="#aebccc"/>`;
        for(let k=0;k<3;k++){const wx=48+k*72;s+=`<rect x="${wx}" y="28" width="62" height="46" rx="10" fill="#0a1322" opacity=".6"/>`;if(k<Q.fill[b])s+=person(wx+31,56,c,0.85)}}
      if(Q.next<T){s+=`<rect x="296" y="40" width="82" height="48" rx="12" fill="${JC[boxes[Q.next]]}" opacity=".85"/><text x="345" y="68" text-anchor="middle" font-size="13" font-weight="700" fill="#0a1322">下一台</text><g transform="translate(310 64)"><circle r="10" fill="#fff" opacity=".8"/>${glySvg(JC[boxes[Q.next]],.95)}</g>`}
      s+=`<text x="337" y="30" text-anchor="middle" font-size="12" fill="#8fa6c4">還有 ${T-Q.next} 台</text>`;
      for(let k=0;k<BUF;k++){const x=200+(k-(BUF-1)/2)*(BUF>5?56:64);s+=`<rect x="${x-26}" y="124" width="52" height="56" rx="14" fill="#0a1322" stroke="${k>=5?'#ffd166':Q.buf.length>=BUF-1?'#ff6f61':'#2c4570'}" stroke-width="2"/>`;if(Q.buf[k]!==undefined)s+=person(x,152,JC[Q.buf[k]],0.8)}
      s+=`<rect x="${x0}" y="${y0-14}" width="${W*Z}" height="8" rx="4" fill="#8ac926" opacity=".5"/>`;
      for(let i=0;i<W*H;i++){const X=x0+i%W*Z,Y=y0+Math.floor(i/W)*Z;
        s+=cell[i]===2?`<rect x="${X+3}" y="${Y+3}" width="${Z-6}" height="${Z-6}" rx="10" fill="#46607f"/>`:`<rect x="${X+3}" y="${Y+3}" width="${Z-6}" height="${Z-6}" rx="10" fill="#1f3150"/>`;
        if(cell[i]===1){const can=buCan(W,H,cell,o,i);if(can)MYS.delete(i);s+=MYS.has(i)?`<g class="mys">${person(cx(i),cy(i)+2,'#6b6f86',0.95,0.75)}<text x="${cx(i)}" y="${cy(i)+14}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">?</text></g>`:person(cx(i),cy(i)+2,JC[G.col[i]],0.95,can?1:0.5)}}
      svg.innerHTML=s;ui.moves(taps);ui.tip(n===0?'點最上排、或前面有路的乘客，讓他去搭車。':`剩 ${cell.filter(v=>v===1).length} 位乘客・候車位 ${Q.buf.length}/${BUF}`);
    }
    function go(i){
      hist.push({cell:cell.slice(),Q:JSON.parse(JSON.stringify(Q)),taps});
      taps++;cell[i]=0;const c=G.col[i],inBus=Q.A.some(b=>boxes[b]===c&&Q.fill[b]<3);
      const n0=Q.next;
      if(!jamTake(Q,boxes,c,3,1,BUF)){dead=true;draw();ui.lose('候車位滿了','先讓能直接上車的乘客走，候車位要留著備用。');return}
      if(FAST){streak=inBus?streak+1:0;if(streak>=4&&BUF<7&&boost<2){streak=0;boost++;BUF++;JOY.pop('星靈快車！','#8ac926','連續 4 位直接上車，候車位 +1')}}
      beep(inBus?720:440,0.06);draw();
      if(Q.next>n0){beep(523,0.12,'square',0.04,0.05);beep(659,0.16,'square',0.04,0.2);JOY.sparkAt(svg,153,56,JC[c],2);if(Q.next-n0>=2&&cell.includes(1))JOY.pop(`連發 ${Q.next-n0} 班車！`,'#8ac926','候車的乘客一起上車')}
      if(!cell.includes(1)){won=true;winFx();ui.win(jamStars(Q.peak,G.peak,hints),`候車位最多用到 ${Q.peak} 格`)}
    }
    svg.addEventListener('click',e=>{if(won||dead)return;const v=svgPt(svg,e),x=Math.floor((v.x-x0)/Z),y=Math.floor((v.y-y0)/Z);if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;
      if(cell[i]!==1)return;if(!buCan(W,H,cell,buOpen(W,H,cell),i)){beep(140,0.08,'sine',0.05);return}go(i)});
    draw();
    return{undo(){if(won||dead||!hist.length)return;const h=hist.pop();cell=h.cell;Q=h.Q;taps=h.taps;beep(380);draw()},
      hint(){if(won||dead)return;const o=buOpen(W,H,cell),av=[];for(let i=0;i<W*H;i++)if(buCan(W,H,cell,o,i))av.push(i);if(!av.length)return;
        const m=av.filter(i=>Q.A.some(b=>boxes[b]===G.col[i]&&Q.fill[b]<3));
        const i=(m.length?m:av).sort((a,b)=>G.order.indexOf(a)-G.order.indexOf(b))[0];hints++;go(i)},
      gift(){if(won||dead||BUF>=7)return'';BUF++;draw();return'加開候車位一格'}};
  }};

/* ========== 遊戲：六角疊色 ========== */
const HXD=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]],HXC=['#ff6f61','#ffd166','#4cc9f0','#8ac926','#b388ff','#ff9fd2'];
function hxGen(n0){const n=hardN(n0,1.6);
  const R=n<15?2:3,K=n<8?3:n<22?4:n<40?5:6,goal=(n<60?3+Math.floor(n/5):lvI(n,15,26))*10,r=rng(n0*811+3),cells=[];
  for(let q=-R;q<=R;q++)for(let s=-R;s<=R;s++)if(Math.abs(q+s)<=R)cells.push([q,s]);
  const idx=new Map(cells.map(([q,s],i)=>[q+','+s,i])),NB=cells.map(([q,s])=>HXD.map(([a,b])=>idx.get((q+a)+','+(s+b))).filter(v=>v!==undefined));
  const blk=R===3?Math.min(Math.max(0,Math.floor((n-12)/10)),4+lvI(n,0,3)):0;
  const blocked=new Set(shuffle(r,cells.map((_,i)=>i).filter(i=>cells[i][0]||cells[i][1])).slice(0,blk));
  const bag=[],mk=()=>{const h=2+Math.floor(r()*(n<20?4:5));let segs=Math.min(h,1+(r()<0.55?1:0)+(n>25&&r()<(n<60?0.3:lvU(n,.32,.6))?1:0));const out=[];let prev=-1,left=h;
    for(let k=0;k<segs;k++){let c;do c=Math.floor(r()*K);while(c===prev);prev=c;const len=k===segs-1?left:1+Math.floor(r()*(left-(segs-k-1)));left-=len;for(let j=0;j<len;j++)out.push(c)}return out};
  const get=k=>{while(bag.length<=k)bag.push(mk());return bag[k].slice()};
  return{R,K,goal,cells,NB,blocked,get};
}
function hxSettle(st,start,NB,log){
  let gain=0,guard=0;const q=[start];
  while(q.length&&guard++<800){const c=q.shift(),s=st[c];if(!s||!s.length)continue;const t=s[s.length-1];let moved=false;
    for(const j of NB[c]){const o=st[j];if(!o||!o.length||o[o.length-1]!==t)continue;let mk=0;while(o.length&&o[o.length-1]===t){s.push(o.pop());mk++}if(log)log.push({k:'m',a:j,b:c,t,n:mk});q.push(j);moved=true}
    let run=0;for(let k=s.length-1;k>=0&&s[k]===t;k--)run++;
    if(run>=10){s.splice(s.length-run,run);gain+=run;if(log)log.push({k:'c',a:c,t,n:run});q.push(c,...NB[c])}else if(moved)q.push(c)}
  return gain;
}
const hexsort={id:'hexa',name:'六角疊色',color:'#ff9fd2',desc:'點下方一疊六角片，再點空的格子放上去。相鄰的疊子最上面顏色一樣會自動合在一起，同色疊到 10 片就消除。消除夠多片就過關，格子全滿就輸。卡住時可以用道具：鎚子敲掉盤面上一疊、刷新換掉下方三疊（每關各 2 次）。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><g stroke="#0a1322" stroke-width="2"><path d="M26 52l10-6 10 6v12l-10 6-10-6z" fill="#4cc9f0"/><path d="M26 46l10-6 10 6v12l-10 6-10-6z" fill="#4cc9f0"/><path d="M26 40l10-6 10 6v12l-10 6-10-6z" fill="#ff9fd2"/><path d="M46 30l10-6 10 6v12l-10 6-10-6z" fill="#ffd166"/><path d="M10 26l10-6 10 6v12l-10 6-10-6z" fill="#ff9fd2"/></g>',
  start(n0,el,ui){const n=hardN(n0,1.6);
    const G=hxGen(n0),{cells,NB,blocked,goal}=G,Zs=G.R===2?54:40,S3=Math.sqrt(3);
    let st=cells.map((_,i)=>blocked.has(i)?null:[]),tray=[G.get(0),G.get(1),G.get(2)],ptr=3,sel=0,cleared=0,placed=0,hints=0,won=false,dead=false,hist=[];
    // v18：第2章起彩虹萬用晶片（放下去自動變成旁邊最多的顏色），第4章起冰封晶座（旁邊消除一次才會解凍）
    const RB=n0>=10,FZ=new Set();
    if(n0>=30){const c=shuffle(rng(n0*29+3),cells.map((_,i)=>i).filter(i=>st[i]&&(cells[i][0]||cells[i][1])));c.slice(0,n<45?2:3).forEach(i=>{FZ.add(i);st[i]=null})}
    const P=cells.map(([q,s])=>[Zs*S3*(q+s/2),Zs*1.5*s]),maxY=Math.max(...P.map(p=>p[1])),minY=Math.min(...P.map(p=>p[1])),maxX=Math.max(...P.map(p=>p[0]));
    const trayY=maxY+Zs*2.9,TX=[-Zs*3.4,0,Zs*3.4],hex=rad=>[...Array(6)].map((_,k)=>{const a=Math.PI/180*(60*k-90);return `${(rad*Math.cos(a)).toFixed(1)},${(rad*Math.sin(a)).toFixed(1)}`}).join(' ');
    const HX=hex(Zs*0.93),HS=hex(Zs*0.86),vx=-maxX-Zs*1.2,vy=minY-Zs*1.6,vw=(maxX+Zs*1.2)*2,vh=trayY+Zs*1.9-vy;
    /* 對照原作 Hexa Sort：道具（鎚子、刷新） */let ham=2,rer=2,hamOn=false;const BS='min-height:40px;padding:0 18px;border-radius:999px;background:var(--ucard);box-shadow:0 0 0 1px #2c4570 inset;font-weight:700';
    el.innerHTML=`<div class="bk" style="gap:8px"><div style="display:flex;gap:10px;justify-content:center"><button class="hxh" style="${BS}"></button><button class="hxr" style="${BS}"></button></div><svg class="board" style="flex:1;min-height:0" viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet"></svg></div>`;
    const svg=el.querySelector('svg'),bH=el.querySelector('.hxh'),bR=el.querySelector('.hxr');
    const tb=()=>{bH.textContent=hamOn?'🔨 點一疊敲掉（再點取消）':`🔨 鎚子 ×${ham}`;bH.style.opacity=ham||hamOn?1:.4;bH.style.color=hamOn?'#ffd166':'';bR.textContent=`🔄 刷新 ×${rer}`;bR.style.opacity=rer?1:.4};
    bH.onclick=()=>{if(won||dead||animating||!ham)return;hamOn=!hamOn;beep(600,0.04);tb()};
    bR.onclick=()=>{if(won||dead||animating||!rer)return;rer--;hist.push({st:st.map(x=>x&&x.slice()),tray:tray.map(x=>x&&x.slice()),ptr,cleared,placed,sel,fz:[...FZ]});tray=[G.get(ptr),G.get(ptr+1),G.get(ptr+2)];ptr+=3;sel=0;beep(880,0.08);draw();tb()};
    const stack=(x,y,s)=>{let o='';const n0=Math.max(0,s.length-12),dy=Math.min(4.5,Zs*0.6/Math.max(1,s.length-n0));
      if(s[0]===-1)return`<polygon transform="translate(${x} ${y+3})" points="${HS}" fill="#3a2a5a"/><polygon transform="translate(${x} ${y})" points="${HS}" fill="url(#hxRb)" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+2}" text-anchor="middle" dominant-baseline="middle" font-size="${Zs*0.6}" font-weight="900" fill="#fff" stroke="#0008" stroke-width="3" paint-order="stroke">★</text>`;
      for(let k=n0;k<s.length;k++){const yy=y-(k-n0)*dy;o+=`<polygon transform="translate(${x} ${(yy+3).toFixed(1)})" points="${HS}" fill="${shade(HXC[s[k]],-.45)}"/><polygon transform="translate(${x} ${yy.toFixed(1)})" points="${HS}" fill="${HXC[s[k]]}" stroke="${shade(HXC[s[k]],-.6)}" stroke-width="2"/>`;if(k===s.length-1)o+=`<polygon transform="translate(${x} ${yy.toFixed(1)}) scale(.72)" points="${HS}" fill="url(#gGloss)" opacity=".9"/>`}
      if(s.length){let run=0;for(let k=s.length-1;k>=0&&s[k]===s[s.length-1];k--)run++;const ty=(y-(s.length-1-n0)*dy+2).toFixed(1);o+=`<g transform="translate(${(x-Zs*.24).toFixed(1)} ${ty})"><circle r="${Zs*.3}" fill="#fff" opacity=".7"/>${glySvg(HXC[s[s.length-1]],Zs/30)}</g><text x="${(x+Zs*.28).toFixed(1)}" y="${ty}" text-anchor="middle" dominant-baseline="middle" font-size="${Zs*0.5}" font-weight="800" fill="#0a1322">${run}</text>`}
      return o};
    let animating=false,VS=null,VT=null;const X3=TOYG.hexa(el,svg,()=>({ST:VS||st,TR:VT||tray,P,Zs,FZ,TX,trayY,vx,vw,sel:VS?-1:sel,hamOn}));
    function draw(vs,vt){VS=vs||null;VT=vt||null;
      const ST=vs||st,TR=vt||tray;let s='';
      s+='<defs><linearGradient id="hxRb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6f61"/><stop offset=".25" stop-color="#ffd166"/><stop offset=".5" stop-color="#8ac926"/><stop offset=".75" stop-color="#4cc9f0"/><stop offset="1" stop-color="#b388ff"/></linearGradient></defs>';
      cells.forEach((_,i)=>{const [x,y]=P[i];if(FZ.has(i)){s+=`<polygon transform="translate(${x} ${y})" points="${HX}" fill="#9fd8ff" stroke="#e0f4ff" stroke-width="3" opacity=".85"/><text x="${x}" y="${y+2}" text-anchor="middle" dominant-baseline="middle" font-size="${Zs*0.7}" fill="#fff">❄</text>`;return}if(ST[i]===null){s+=`<polygon transform="translate(${x} ${y})" points="${HX}" fill="#0a1322" opacity=".6"/>`;return}
        s+=`<polygon transform="translate(${x} ${y})" points="${HX}" fill="#1f3150" stroke="#2c4570" stroke-width="2"/>`});
      /* 先畫完所有底座，再由上到下畫色卡，避免上方底座蓋住下方疊子的頂端 */
      cells.map((_,i)=>i).filter(i=>ST[i]&&ST[i].length).sort((a,b)=>P[a][1]-P[b][1]).forEach(i=>{s+=stack(P[i][0],P[i][1],ST[i])});
      s+=`<rect x="${vx+8}" y="${trayY-Zs*1.5}" width="${vw-16}" height="${Zs*3.1}" rx="${Zs*0.5}" fill="#172640"/>`;
      TR.forEach((t,k)=>{if(!t)return;if(k===sel&&!vs)s+=`<circle cx="${TX[k]}" cy="${trayY-Zs*0.2}" r="${Zs*1.3}" fill="none" stroke="#ffd166" stroke-width="4"/>`;s+=stack(TX[k],trayY+Zs*0.2,t)});
      svg.innerHTML=s;if(vs)return;tb();ui.moves(placed);ui.tip(`已消除 ${Math.min(cleared,goal)} / ${goal} 片${n===0?'・點下面一疊，再點空格放上去':''}`);
    }
    let hxStreak=0;
    function place(i,k){
      hist.push({st:st.map(x=>x&&x.slice()),tray:tray.map(x=>x&&x.slice()),ptr,cleared,placed,sel,fz:[...FZ]});
      if(tray[k][0]===-1){const cnt={};NB[i].forEach(j=>{const o=st[j];if(o&&o.length){const t=o[o.length-1];cnt[t]=(cnt[t]||0)+1}});const ks=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
        const c=ks.length?+ks[0]:Math.floor(Math.random()*G.K);tray[k]=[c,c,c,c];JOY.sparkAt(svg,P[i][0],P[i][1],HXC[c],1);JOY.pop('彩虹晶片！','#a855f7','變成旁邊最多的顏色')}
      st[i]=tray[k];tray[k]=null;placed++;const pre=st.map(x=>x&&x.slice()),preTray=tray.map(x=>x&&x.slice()),LG=[];const g=hxSettle(st,i,NB,LG);cleared+=g;
      /* v21 企劃②：連鎖震盪波（第 3 章起）：一次消除 15 片以上，周圍每疊再震掉最上面 2 片 */
      if(n0>=20&&g>=15){let k2=0;NB[i].forEach(j=>{if(st[j]&&st[j].length){const m=Math.min(2,st[j].length);st[j]=st[j].slice(0,st[j].length-m);k2+=m;JOY.sparkAt(svg,P[j][0],P[j][1],'#ffd166',1)}});if(k2){cleared+=k2;JOY.pop('連鎖震盪波！','#ffd166',`周圍再震掉 ${k2} 片`)}}
      if(g&&FZ.size){[...FZ].forEach(f=>{if(NB[f].some(j=>st[j]&&(j===i||NB[i].includes(j)||NB[j].includes(i)))){FZ.delete(f);st[f]=[];JOY.sparkAt(svg,P[f][0],P[f][1],'#7dd3fc',2);JOY.pop('冰封晶座解凍！','#7dd3fc','多出一個空格')}})}
      if(tray.every(x=>!x)){tray=[G.get(ptr),G.get(ptr+1),G.get(ptr+2)];ptr+=3;if(RB&&Math.random()<.22)tray[Math.floor(Math.random()*3)]=[-1]}
      sel=tray.findIndex(x=>x);beep(g?880:420,g?0.15:0.05);
      hxStreak=g?hxStreak+1:0;
      const fin=()=>{animating=false;draw();if(g)JOY.sparkAt(svg,P[i][0],P[i][1],'#ff9fd2',hxStreak);
      if(cleared<goal){if(g>=20)JOY.pop(`大消除 ${g} 片！`,'#ff9fd2');else if(hxStreak===3)JOY.pop('連續消除 ×3','#ffd166')}
      if(cleared>=goal){won=true;const free=st.filter(x=>x&&!x.length).length/st.filter(x=>x).length;let s=free>=0.2&&hints<3?3:2;winFx();ui.win(s,`放了 ${placed} 疊，盤面還空 ${Math.round(free*100)}%`);return}
      if(!st.some(x=>x&&!x.length)){dead=true;ui.lose('格子滿了','盡量把同色放在一起，讓它們合併消除。')}};
      hxAnim(pre,preTray,LG,fin)
    }
    /* 疊色動畫：照順序重播「放下→飛過去疊上→滿 10 片爆開消除」 */
    function hxAnim(vs,preTray,LG,fin){
      if(!LG.length||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){fin();return}
      animating=true;const NS='http://www.w3.org/2000/svg',wait=ms=>new Promise(r=>setTimeout(r,ms));
      const fly=(a,b,col,m)=>{if(X3){X3.fly(P[a],P[b],col,m,vs[a].length,vs[b].length);return}const g=document.createElementNS(NS,'g');g.innerHTML=Array.from({length:Math.min(m,6)},(_,q)=>`<polygon points="${HS}" transform="translate(0 ${-q*3})" fill="${col}" stroke="${shade(col,-.6)}" stroke-width="2"/>`).join('');svg.appendChild(g);
        const A=g.animate([{transform:`translate(${P[a][0]}px,${P[a][1]-6}px) scale(1)`},{transform:`translate(${(P[a][0]+P[b][0])/2}px,${(P[a][1]+P[b][1])/2-Zs*.7}px) scale(1.12)`,offset:.5},{transform:`translate(${P[b][0]}px,${P[b][1]-6}px) scale(1)`}],{duration:300,easing:'ease-in-out',fill:'forwards'});A.onfinish=()=>g.remove()};
      (async()=>{try{draw(vs,preTray);await wait(180);
        for(const e of LG){const col=HXC[e.t];
          if(e.k==='m'){vs[e.a].splice(vs[e.a].length-e.n,e.n);draw(vs,preTray);fly(e.a,e.b,col,e.n);await wait(300);for(let q=0;q<e.n;q++)vs[e.b].push(e.t);draw(vs,preTray);beep(520+e.n*30,0.05);await wait(90)}
          else{const [x,y]=P[e.a];if(X3)X3.pop(x,y,col,e.n,vs[e.a].length);const gp=document.createElementNS(NS,'g');gp.innerHTML=`<polygon points="${HS}" fill="${col}" stroke="#fff" stroke-width="4"/>`;svg.appendChild(gp);
            gp.animate([{transform:`translate(${x}px,${y-6}px) scale(1)`,opacity:1},{transform:`translate(${x}px,${y-10}px) scale(1.35)`,opacity:.9,offset:.4},{transform:`translate(${x}px,${y-18}px) scale(.1)`,opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'}).onfinish=()=>gp.remove();
            vs[e.a].splice(vs[e.a].length-e.n,e.n);draw(vs,preTray);JOY.sparkAt(svg,x,y,col,2);beep(880,0.12);await wait(380)}}
      }catch(err){}fin()})()
    }
    svg.addEventListener('click',e=>{if(won||dead||animating)return;const v=svgPt(svg,e);
      const k=TX.findIndex(x=>Math.hypot(v.x-x,v.y-trayY)<Zs*1.5);if(k>=0){if(tray[k]){sel=k;beep(520,0.04);draw()}return}
      let bi=-1,bd=Zs;P.forEach(([x,y],i)=>{const d=Math.hypot(v.x-x,v.y-y);if(d<bd){bd=d;bi=i}});
      if(hamOn){if(bi>=0&&st[bi]&&st[bi].length){hist.push({st:st.map(x=>x&&x.slice()),tray:tray.map(x=>x&&x.slice()),ptr,cleared,placed,sel,fz:[...FZ]});JOY.sparkAt(svg,P[bi][0],P[bi][1],'#ffd166',2);st[bi]=[];ham--;hamOn=false;beep(180,0.2,'square',0.05);draw()}return}
      if(bi<0||!st[bi]||st[bi].length)return;if(sel<0||!tray[sel])sel=tray.findIndex(x=>x);place(bi,sel)});
    draw();
    return{undo(){if(won||dead||animating||!hist.length)return;const h=hist.pop();({st,tray,ptr,cleared,placed,sel}=h);if(h.fz){FZ.clear();h.fz.forEach(f=>{FZ.add(f);st[f]=null})}beep(380);draw()},
      gift(){if(won||dead||animating)return'';let bi=-1;st.forEach((x,i)=>{if(x&&x.length&&(bi<0||x.length>st[bi].length))bi=i});if(bi<0)return'';
        const k=st[bi].length;JOY.sparkAt(svg,P[bi][0],P[bi][1],'#fff',2);st[bi]=[];draw();return`吸塵器吸走最高的一疊（${k} 片）`},
      hint(){if(won||dead||animating)return;let best=null;
        tray.forEach((t,k)=>{if(!t)return;st.forEach((x,i)=>{if(!x||x.length)return;const c=st.map(y=>y&&y.slice());c[i]=t.slice();const g=hxSettle(c,i,NB);
          const top=t[t.length-1],adj=NB[i].filter(j=>st[j]&&st[j].length&&st[j][st[j].length-1]===top).length,sc=g*100+adj*10+(c[i].length?0:5);
          if(!best||sc>best[0])best=[sc,i,k]})});
        if(!best)return;hints++;place(best[1],best[2])},destroy(){X3&&X3.destroy()}};
  }};

/* 35 魔物合成堡：Roguelike 合成守城。召喚魔物擺在城牆後，同種同階拖在一起合成進化；擋住一波波入侵的冒險者，每兩波選一個魔王祝福；水晶永久強化魔物 */
const MKEY='puzzlebox.mmk';
const MT=[
  {k:'火',name:'火焰小鬼',col:'#ff6f61',cd:.5,dmg:3,tip:'快速火球'},
  {k:'酸',name:'酸液史萊姆',col:'#8ac926',cd:1.2,dmg:4.2,tip:'範圍爆炸'},
  {k:'冰',name:'冰霜幽靈',col:'#4cc9f0',cd:1,dmg:2.4,tip:'讓敵人變慢'},
  {k:'雷',name:'雷電蝙蝠',col:'#ffd166',cd:1.1,dmg:2.6,tip:'連鎖閃電'},
  {k:'金',name:'招財哥布林',col:'#f8961e',cd:1.2,dmg:1.6,tip:'定時產魂'}];
const MUP=[...MT.map(t=>({k:t.name,d:'傷害 +15%'})),{k:'魔王城',d:'城堡 +4、初始魂 +10'}];
const MBL=[
  {k:'fire',n:'烈焰之心',d:'火焰小鬼傷害 +50%',t:0},
  {k:'acid',n:'劇毒沼澤',d:'史萊姆爆炸更大、傷害 +35%',t:1},
  {k:'ice',n:'永凍寒冬',d:'冰霜減速更強、更久',t:2},
  {k:'bolt',n:'雷暴',d:'閃電多跳 2 個目標',t:3},
  {k:'gold',n:'金庫',d:'哥布林產魂 ×2',t:4},
  {k:'cheap',n:'契約折扣',d:'召喚費用 −20%'},
  {k:'haste',n:'狂熱',d:'全體攻速 +20%'},
  {k:'wall',n:'加固城牆',d:'城堡回復 8，上限 +5'},
  {k:'lucky',n:'幸運星',d:'召喚 30% 機率直接 2 階'},
  {k:'rage',n:'魔王覺醒',d:'魔王之怒充能快一倍'},
  {k:'gift',n:'魔界援軍',d:'馬上送一隻 3 階魔物'},
  {k:'crit',n:'弱點看穿',d:'攻擊 15% 機率暴擊 ×3'},
  {k:'twin',n:'超進化',d:'合成時 30% 機率連跳兩階'}];
const MEK={soldier:{n:'劍士',h:1,sp:30,d:1,rw:2,col:'#9fb4d0',R:12},scout:{n:'斥候',h:.5,sp:58,d:.6,rw:2,col:'#8ac926',R:10},
  tank:{n:'盾兵',h:2.8,sp:19,d:2,rw:4,col:'#7d8fa8',R:14},thief:{n:'寶箱賊',h:1.3,sp:46,d:0,rw:3,col:'#6a5a8a',R:11},
  boss:{n:'勇者',h:14,sp:13,d:5,rw:30,col:'#ff4d6d',R:24}};
const mkLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(MKEY))}catch(e){}if(!s||typeof s!=='object')s={};if(!(s.cr>=0))s.cr=0;if(!Array.isArray(s.u)||s.u.length!==6)s.u=[0,0,0,0,0,0];return s};
const mkSave=s=>{try{localStorage.setItem(MKEY,JSON.stringify(s))}catch(e){}};
const mkCost=lv=>10+lv*8,MKUP=30;
/* 難度階梯 [關卡序號, 難度]：前 20 關照舊，之後照自動試玩的勝率校正（強化跟著練，上限 30 級約第 280 關全滿）：
   第 100 關約 90%、200 關 75%、300 關 60%、400 關 45%、500 關 30% */
const MKAE=[[0,0],[19,19],[49,36],[99,73],[149,88],[174,95],[199,102],[249,156],[299,190],[349,199],[399,213],[499,231]];
const mkAE=n=>{let i=1;while(i<MKAE.length-1&&n>MKAE[i][0])i++;const [a,x]=MKAE[i-1],[b,y]=MKAE[i];return x+(y-x)*(n-a)/(b-a)};
const MWALL=352,mkCell=i=>[40+(i%5)*80,438+Math.floor(i/5)*56];
function mkCore(n,sv,R){
  R=R||Math.random;const nE=mkAE(n),nQ=Math.min(nE,110),u=sv.u,W=Math.min(12,5+Math.floor(nE/10)),cells=Array(15).fill(null);
  const unit=w=>(4+2.4*w)*(1+nE*.085+nQ*nQ*.0007);
  const G={n,W,wave:0,phase:'prep',cells,E:[],P:[],Z:[],souls:45+u[5]*10,cost:8,hp:20+u[5]*4,mhp:20+u[5]*4,rage:0,rageN:24,b:{},offer:null,rest:0,spawn:[],st:0,gap:1,kills:0,ev:[],sum:0,pu:[0,0,0,0,0]};
  /* 原作的局內強化：花魂讓某一種魔物整族變強（最多 5 級，每級 +25%） */
  G.puCost=k=>Math.round(30*Math.pow(1.75,G.pu[k]));
  G.power=k=>{if(G.phase==='prep'||G.phase==='end'||G.pu[k]>=5||G.souls<G.puCost(k))return false;G.souls-=G.puCost(k);G.pu[k]++;ev('txt',40+k*80,110,`${MT[k].name} 強化 Lv${G.pu[k]}`,MT[k].col);return true};
  const B=k=>G.b[k]||0,ev=(k,x,y,s,c,r)=>G.ev.push({k,x,y,s,c,r});
  const empty=()=>cells.map((c,i)=>c?-1:i).filter(i=>i>=0);
  const put=(t,lv)=>{const e=empty();if(!e.length)return-1;const i=e[Math.floor(R()*e.length)];cells[i]={t,lv,cd:R()*.5,gt:0,a:0,born:0};return i};
  function startWave(){const w=G.wave+1,cnt=5+w*2+Math.floor(nE/6),L=[];
    for(let i=0;i<cnt;i++){const r=R();L.push(w>=2&&r<.2?'scout':w>=3&&r<.36?'tank':'soldier')}
    if(w>=2&&R()<.55)L.splice(1+Math.floor(R()*(L.length-1)),0,'thief');
    if(w===W||(w===Math.ceil(W/2)&&n>=20))L.push('boss');
    G.spawn=L.reverse();G.st=.3;G.gap=Math.max(.42,1.05-nE*.007-w*.03);G.phase='fight';ev('wave',200,200,w===W?'最終波！勇者來襲':`第 ${w} 波`,'#ffd166')}
  function hit(e,d,col){if(e.dead)return;let cr=false;if(B('crit')&&R()<.15*B('crit')){d*=3;cr=true}e.hp-=d;e.fl=.1;
    if(cr)ev('txt',e.x,e.y-20,'暴擊','#ff4d6d');
    if(e.hp<=0){e.dead=true;G.kills++;G.souls+=e.rw;G.rage=Math.min(G.rageN,G.rage+(1+B('rage')));ev('die',e.x,e.y,'+'+e.rw,col||'#ffd166');
      if(e.kind==='thief'){if(R()<.5&&empty().length){const i=put(Math.floor(R()*5),2);const [x,y]=mkCell(i);ev('gift',x,y,'寶箱：2 階魔物！','#ffd166')}else{G.souls+=40;ev('gift',e.x,e.y,'寶箱：+40 魂','#ffd166')}}
      if(e.kind==='boss')ev('boss',e.x,e.y,'',col)}}
  function target(x,lane){let b=null;for(const e of G.E)if(!e.dead&&e.y>56&&Math.abs(e.x-x)<44&&(!b||e.y>b.y))b=e;
    if(!b)for(const e of G.E)if(!e.dead&&e.y>56&&(!b||e.y>b.y))b=e;return b}
  function fire(c,i){const T=MT[c.t],[x,y]=mkCell(i),e=target(x);if(!e)return false;
    let d=T.dmg*Math.pow(2.3,c.lv-1)*(1+.15*u[c.t])*(1+.25*G.pu[c.t]);
    if(c.t===0)d*=1+.5*B('fire');if(c.t===1)d*=1+.35*B('acid');
    if(c.fz){d*=2.6;c.a=.18;G.P.push({t:1,x,y:y-14,sx:x,sy:y-14,e,tx:e.x,ty:e.y,d,lv:c.lv+1,p:0,sp:2.2});return true}
    c.a=.18;
    if(c.t===3){const hitL=[e],k=2+2*B('bolt');let cur=e;for(let j=0;j<k;j++){let nb=null,bd=120;for(const o of G.E)if(!o.dead&&o.y>0&&!hitL.includes(o)){const dd=Math.hypot(o.x-cur.x,o.y-cur.y);if(dd<bd){bd=dd;nb=o}}if(!nb)break;hitL.push(nb);cur=nb}
      let px=x,py=y-14;hitL.forEach((o,k2)=>{G.Z.push({x1:px,y1:py,x2:o.x,y2:o.y,l:.15});px=o.x;py=o.y;hit(o,d*(k2?.75:1),T.col)});return true}
    G.P.push({t:c.t,x,y:y-14,sx:x,sy:y-14,e,tx:e.x,ty:e.y,d,lv:c.lv,p:0,sp:c.t===1?1.8:3.2});return true}
  G.step=dt=>{
    if(G.phase==='prep'||G.phase==='bless'||G.phase==='end')return;
    if(G.phase==='rest'){if((G.rest-=dt)<=0)startWave()}
    /* v21 企劃②：城牆隕石法陣（第 3 章起）每 8 秒自動轟炸最前面的冒險者 */
    if(n>=20&&G.phase==='fight'){G.mt=(G.mt||8)-dt;if(G.mt<=0){G.mt=8;let f=null;for(const e of G.E)if(!e.dead&&e.y>40&&(!f||e.y>f.y))f=e;if(f){ev('boom',f.x,f.y,'',MT[0].col,56);for(const e of G.E)if(!e.dead&&Math.hypot(e.x-f.x,e.y-f.y)<56)hit(e,e.kind==='boss'?e.mhp*.06:e.mhp*.22,'#ff8a3c');ev('txt',f.x,f.y-30,'隕石法陣','#ff8a3c')}}}
    if(G.phase==='fight'){if(G.spawn.length&&(G.st-=dt)<=0){const k=G.spawn.pop(),K=MEK[k],lane=Math.floor(R()*5),h=K.h*unit(G.wave+1)*(k==='boss'?1+G.W*.12:1);
        G.E.push({kind:k,x:40+lane*80+(R()-.5)*22,y:-20,hp:h,mhp:h,sp:K.sp*(1+nE*.004),d:K.d,rw:K.rw+Math.floor(G.wave/2),R:K.R,col:K.col,slow:0,sf:1,ch:0,atk:false,ph:R()*6});G.st=k==='boss'?2:G.gap}
      if(!G.spawn.length&&!G.E.length){G.wave++;
        if(G.wave>=W){G.phase='end';G.win=true}
        else if(G.wave%2===0){const pool=shuffleA(R,MBL.slice());G.offer=pool.slice(0,3);G.phase='bless'}
        else{G.phase='rest';G.rest=2.2}}}
    cells.forEach((c,i)=>{if(!c)return;c.born+=dt;c.a=Math.max(0,c.a-dt);if(c.stun>0){c.stun-=dt;return}
      if(c.t===4){c.gt+=dt;if(c.gt>=5){c.gt=0;const g=Math.round(c.lv*2*(1+B('gold'))*(1+.25*G.pu[4]));G.souls+=g;const [x,y]=mkCell(i);ev('coin',x,y-20,'+'+g,'#ffd166')}}
      c.cd-=dt*(1+.2*B('haste'));if(c.cd<=0&&G.phase==='fight'){if(fire(c,i))c.cd=MT[c.t].cd;else c.cd=.1}});
    for(const p of G.P){if(!p.e.dead){p.tx=p.e.x;p.ty=p.e.y}p.p+=dt*p.sp;if(p.p>=1){p.done=true;
        if(p.t===1){const r=42+16*B('acid');ev('boom',p.tx,p.ty,'',MT[1].col,r);for(const e of G.E)if(!e.dead&&Math.hypot(e.x-p.tx,e.y-p.ty)<r)hit(e,e===p.e?p.d:p.d*.6,MT[1].col)}
        else if(!p.e.dead){hit(p.e,p.d,MT[p.t].col);if(p.t===2){p.e.slow=1.5+.6*B('ice');p.e.sf=Math.max(.22,.5-.1*B('ice'))}}}}
    G.P=G.P.filter(p=>!p.done);G.Z.forEach(z=>z.l-=dt);G.Z=G.Z.filter(z=>z.l>0);
    for(const e of G.E){if(e.dead)continue;e.fl=Math.max(0,(e.fl||0)-dt);let s=e.sp;if(e.slow>0){e.slow-=dt;s*=e.sf}
      if(e.kind==='boss'){e.ch+=dt;if(e.ch>5.5){s*=3.2;if(e.ch>6.3)e.ch=0}
        /* 頭目技能：每 7 秒封印一隻最強的魔物 3 秒 */
        if(e.y>20&&(e.sil=(e.sil??4)-dt)<=0){e.sil=7;let bi=-1;cells.forEach((c,i)=>{if(c&&!(c.stun>0)&&(bi<0||c.lv>cells[bi].lv))bi=i});if(bi>=0){cells[bi].stun=3;const [x,y]=mkCell(bi);ev('seal',x,y,'被勇者封印！','#ff4d6d')}}}
      if(e.y<MWALL)e.y=Math.min(MWALL,e.y+s*dt);
      else{if(e.kind==='thief'){const st=Math.min(G.souls,25);G.souls-=st;e.dead=true;ev('txt',e.x,e.y-20,`偷走 ${st} 魂`,'#ff9fd2');continue}
        e.atk=true;G.hp-=e.d*dt;if(Math.random()<dt*2)ev('hitw',e.x,MWALL+18)}}
    G.E=G.E.filter(e=>!e.dead);
    if(G.hp<=0){G.hp=0;G.phase='end';G.win=false}
  };
  G.go=()=>{if(G.phase!=='prep')return;G.phase='rest';G.rest=3;ev('wave',200,200,'召喚魔物，準備迎戰！','#ffd166')};
  G.canSum=()=>G.souls>=G.cost&&empty().length>0;
  G.summon=()=>{if(G.phase==='prep'||G.phase==='end'||!G.canSum())return-1;G.souls-=G.cost;G.sum++;G.cost=Math.round((8+3*G.sum)*(1-.2*Math.min(2,B('cheap'))));
    let lv=1,luck=false;if(R()<Math.min(.9,.3*B('lucky'))+.05){lv=2;luck=true}const i=put(Math.floor(R()*5),lv);const [x,y]=mkCell(i);ev(luck?'luck':'sum',x,y,luck?'幸運！2 階':'',MT[cells[i].t].col);return i};
  G.move=(i,j)=>{const a=cells[i],b=cells[j];if(!a||i===j||G.phase==='end')return 0;
    /* v21 企劃①：火焰小鬼＋酸液史萊姆（同階）融合成隱藏變異種「熔岩毒龍」（第 2 章起） */
    if(n>=10&&b&&!a.fz&&!b.fz&&a.lv===b.lv&&((a.t===0&&b.t===1)||(a.t===1&&b.t===0))){b.t=0;b.fz=1;b.born=0;cells[i]=null;const [x,y]=mkCell(j);ev('twin',x,y,'熔岩毒龍！','#ff8a3c');return 2}
    if(b&&b.t===a.t&&b.lv===a.lv&&b.lv<5){b.lv++;let tw=false;if(b.lv<5&&B('twin')&&R()<.3*B('twin')){b.lv++;tw=true}b.born=0;cells[i]=null;const [x,y]=mkCell(j);ev(tw?'twin':'merge',x,y,tw?'超進化！':b.lv===5?'究極進化！':'',MT[b.t].col);return 2}
    cells[i]=b;cells[j]=a;return 1};
  G.rageGo=()=>{if(G.rage<G.rageN||G.phase!=='fight')return false;G.rage=0;ev('meteor',200,170);for(const e of G.E.slice()){hit(e,e.kind==='boss'?e.mhp*.15:e.mhp*.45+5,'#ff6f61');e.slow=2;e.sf=.4}return true};
  G.choose=k=>{if(G.phase!=='bless'||!G.offer[k])return;const b=G.offer[k].k;G.b[b]=(G.b[b]||0)+1;
    if(b==='wall'){G.mhp+=5;G.hp=Math.min(G.mhp,G.hp+8)}
    if(b==='gift'){const i=put(Math.floor(R()*5),3);if(i<0)G.souls+=80;else{const [x,y]=mkCell(i);ev('twin',x,y,'援軍到！',MT[cells[i].t].col)}}
    if(b==='cheap')G.cost=Math.round(G.cost*.8);
    G.offer=null;G.phase='rest';G.rest=2};
  G.stars=()=>G.hp/G.mhp>=.75?3:G.hp/G.mhp>=.4?2:1;
  G.reward=()=>G.win?8+Math.floor(n/2)+G.stars()*2:G.wave*2+1;
  return G;
}
function shuffleA(r,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* 角色素材：五種魔物＋入侵冒險者 */
/* 有 WebGL 時改畫立體版（app/28v、28w） */
const mkFX=()=>typeof MKX!=='undefined'&&MKX.on();
function mkMon(c,t,lv,x,y,tm,a,o){if(mkFX()&&MKX.mon(c,t,lv,x,y,tm,a,o))return;const T=MT[t],R=12+lv*1.7,b=Math.sin(tm*4+x)*1.5-(a>0?4:0);y+=b;
  if(lv>=4)SP.glow(c,x,y,R*2,lv===5?'#ffd166':T.col,.45);
  if(t===0){SP.blob(c,x,y,R,T.col,{kind:'goblin'});const f=Math.sin(tm*14)*1.5;SP.poly(c,[[x-R*.35,y-R*.8],[x,y-R*1.7-f],[x+R*.35,y-R*.8]],'#ffd166','#c1121f',1.5);SP.poly(c,[[x-R*.18,y-R*.85],[x,y-R*1.3-f],[x+R*.18,y-R*.85]],'#fff3b0')}
  else if(t===1){SP.blob(c,x,y,R,T.col,{kind:'slime'});D.ci(c,x+R*.55,y-R*.65,R*.18,'#c6f26b');D.ci(c,x-R*.6,y-R*.4,R*.12,'#c6f26b')}
  else if(t===2){c.save();c.globalAlpha=.88;c.beginPath();c.moveTo(x-R,y+R*.7);c.bezierCurveTo(x-R*1.05,y-R*1.2,x+R*1.05,y-R*1.2,x+R,y+R*.7);for(let k=0;k<4;k++){const q=x+R-(k+.5)*R/2;c.quadraticCurveTo(q+R*.25,y+R*(1.1+Math.sin(tm*6+k)*.15),q-R*.25,y+R*.7)}c.closePath();
    const g=c.createRadialGradient(x-R*.3,y-R*.5,2,x,y,R*1.3);g.addColorStop(0,'#ffffff');g.addColorStop(.5,T.col);g.addColorStop(1,shade(T.col,-.4));c.fillStyle=g;c.fill();c.lineWidth=1.6;c.strokeStyle=shade(T.col,-.6);c.stroke();c.restore();
    [-1,1].forEach(s=>{D.ci(c,x+s*R*.33,y-R*.25,R*.2,'#0a1222');D.ci(c,x+s*R*.33-1,y-R*.3,R*.07,'#fff')});D.ci(c,x,y+R*.2,R*.12,'#0a1222');
    c.strokeStyle='#ffffffcc';c.lineWidth=1.4;for(let k=0;k<3;k++){const a2=k*1.05+tm;c.beginPath();c.moveTo(x+R*.9+Math.cos(a2)*4,y-R*.9+Math.sin(a2)*4);c.lineTo(x+R*.9-Math.cos(a2)*4,y-R*.9-Math.sin(a2)*4);c.stroke()}}
  else if(t===3){const fl=Math.sin(tm*18)*.35;[-1,1].forEach(s=>{c.save();c.translate(x+s*R*.7,y-R*.2);c.rotate(s*fl);SP.poly(c,[[0,0],[s*R*1.3,-R*.7],[s*R*1.1,0],[s*R*1.25,R*.35],[s*R*.6,R*.2],[s*R*.4,R*.5]],shade(T.col,-.35),'#2a1a08',1.4);c.restore()});
    SP.blob(c,x,y,R*.85,T.col,{kind:'goblin'});SP.poly(c,[[x+R*.1,y-R*1.3],[x-R*.35,y-R*.75],[x,y-R*.8],[x-R*.15,y-R*.4],[x+R*.4,y-R*1]],'#fff3b0','#c98a0a',1)}
  else{SP.blob(c,x,y,R,T.col,{kind:'goblin'});const bx=x+R*.85,by=y+R*.35;D.ci(c,bx,by,R*.42,'#c0874a');SP.coin(c,bx,by-R*.1,R*.2);D.rr(c,bx-R*.15,by-R*.52,R*.3,R*.14,2,'#8a5a32')}
  if(lv===5){const cx=x,cy=y-R*1.15-(t===0?R*.5:0);SP.poly(c,[[cx-9,cy+5],[cx-10,cy-5],[cx-4,cy],[cx,cy-8],[cx+4,cy],[cx+10,cy-5],[cx+9,cy+5]],'#ffd166','#8a5a00',1.4);D.ci(c,cx,cy+1,2,'#ff4d6d')}
}
const MKLK={};
function mkFoe(c,e,tm){if(mkFX()&&MKX.foe(c,e,tm))return;const x=e.x,y=e.y,st=Math.sin(tm*10+e.ph)*1.6,R=e.R;if(e.y<-5)return;
  if(e.kind==='boss'){SP.glow(c,x,y,R*2.2,'#ff4d6d',.35);c.save();c.translate(x,y);SP.poly(c,[[-R*.8,-R*.2],[R*.8,-R*.2],[R*1.1,R*1.1],[-R*1.1,R*1.1]],'#b3123a','#4a0614',2);c.restore()}
  {const lk=MKLK[e.kind+e.col]||(MKLK[e.kind+e.col]={sk:'#f2cba6',hr:['#3a2410','#c8a060','#1e1e28'][(e.col.charCodeAt(2)||0)%3],hs:e.kind==='thief'?'band':e.kind==='boss'?'crown':'helm',hc:shade(isHex(e.col)?e.col:'#9fb4d0',.3),tp:isHex(e.col)?e.col:'#4cc9f0',bt:'#2a3048',acc:'',ex:e.kind==='boss'?['cape','beard']:e.kind==='tank'?['belt3']:['belt']});
    FIG(c,x,y+R*1.05,R*(e.kind==='boss'?3:2.6),lk,{pose:e.atk?'atk':'walk',ph:((tm*6+e.ph)|0)%2,face:1,flash:e.fl>0,key:'mk'})}
  if(e.kind==='tank')SP.icon(c,'盾',x+R*.8,y+R*.2,R*1.3);
  else if(e.kind==='thief'){D.rr(c,x-R*.9,y-R*1.9,R*1.8,R*1.1,3,'#a0703f');D.rr(c,x-R*.9,y-R*1.9,R*1.8,R*.4,3,'#c0874a');D.ci(c,x,y-R*1.45,R*.18,'#ffd166')}
  else if(e.kind==='boss'){SP.icon(c,'劍',x+R*.95,y-R*.1,R*1.2);SP.poly(c,[[x-R*.5,y-R*.85],[x-R*.55,y-R*1.35],[x-R*.2,y-R*1.05],[x,y-R*1.45],[x+R*.2,y-R*1.05],[x+R*.55,y-R*1.35],[x+R*.5,y-R*.85]],'#ffd166','#8a5a00',1.5)}
  else SP.icon(c,'劍',x+R*.85,y+R*.1+(e.atk?Math.sin(tm*12)*3:0),R*.9);
  if(e.slow>0){c.save();c.globalAlpha=.45;D.ci(c,x,y,R*1.1,'#9be7ff');c.restore()}
  if(e.hp<e.mhp)D.bar(c,x-R,y-R-(e.kind==='thief'?R*1.2+8:8),R*2,5,e.hp/e.mhp,e.kind==='boss'?'#ff4d6d':'#8ac926')}
SCN.mmk=x=>{const r=srnd(35);grassTex(x,400,360,'#24402e',35,1.1);
  for(let i=0;i<5;i++){const lx=40+i*80;const g=x.createLinearGradient(lx-22,0,lx+22,0);g.addColorStop(0,'#0000');g.addColorStop(.5,'#5a4a3a55');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(lx-26,0,52,360)}
  [[0,30,26],[400,90,30],[0,230,22],[400,280,24],[200,-6,18],[120,-10,20],[300,-8,22]].forEach(([a,b,s])=>tree(x,a,b,s,'#1f5a3a'));
  for(let i=0;i<14;i++){const mx=r()*400,my=40+r()*300;x.fillStyle='#f1e6d0';x.fillRect(mx-1.5,my,3,5);x.fillStyle=r()<.5?'#ff6f61':'#b388ff';x.beginPath();x.arc(mx,my,5,Math.PI,0);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(mx-2,my-2,1,0,7);x.fill()}
  for(let i=0;i<20;i++){SP.glow(x,r()*400,r()*340,8,'#c6f26b',.5)}
  const g=x.createLinearGradient(0,330,0,365);g.addColorStop(0,'#0000');g.addColorStop(1,'#0008');x.fillStyle=g;x.fillRect(0,330,400,35);
  bricks(x,0,366,400,40,32,16,'#4a3d5e',7);for(let i=0;i<400;i+=40){const gg=x.createLinearGradient(0,354,0,370);gg.addColorStop(0,'#6e5f86');gg.addColorStop(1,'#4a3d5e');x.fillStyle=gg;x.fillRect(i+4,352,30,16);x.fillStyle='#ffffff26';x.fillRect(i+4,352,30,2)}
  x.fillStyle='#00000066';x.fillRect(0,404,400,6);
  [[60,'#b3123a'],[340,'#b3123a'],[200,'#6a2a8a']].forEach(([a,cl])=>{x.fillStyle=cl;x.beginPath();x.moveTo(a-12,370);x.lineTo(a+12,370);x.lineTo(a+12,398);x.lineTo(a,392);x.lineTo(a-12,398);x.fill();SP.star(x,a,380,5,'#ffd166')});
  const r2=srnd(9);for(let j=0;j<4;j++)for(let i=0;i<8;i++){x.fillStyle=shade('#2a2238',(r2()-.5)*.3);x.beginPath();x.roundRect(i*52-8+(j%2)*26,410+j*44,50,42,6);x.fill()}
  const hg=x.createLinearGradient(0,580,0,640);hg.addColorStop(0,'#0a0614aa');hg.addColorStop(1,'#05030a');x.fillStyle=hg;x.fillRect(0,580,400,60)};
const mmk={id:'mmk',cat:'act',name:'魔物合成堡',color:'#ff7a5c',desc:'你是守護森林的魔王！按「召喚」放出隨機魔物，把同種同階的拖在一起合成進化（最高 5 階）。擋住一波波冒險者，每兩波挑一個魔王祝福；集滿怒氣放「魔王之怒」。過關拿水晶，出戰前永久強化魔物。戰鬥中也能花魂讓某一種魔物整族變強；勇者會封印你最強的魔物。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#2a2238"/><rect x="8" y="40" width="60" height="8" fill="#6e5f86"/><circle cx="26" cy="56" r="8" fill="#8ac926"/><circle cx="50" cy="56" r="8" fill="#ff6f61"/><path d="M45 50L50 40L55 50Z" fill="#ffd166"/><circle cx="38" cy="24" r="8" fill="#9fb4d0"/><path d="M30 22a8 8 0 0116 0Z" fill="#5d6b7d"/><path d="M34 60h8" stroke="#ffd166" stroke-width="3"/>',
  start(n,el,ui){
    const sv=mkLoad(),G=mkCore(n,sv);let drag=null,fin=false,banner=null,flash=0,met=0,shake=0,HY=0,drop=null;
    /* X=精緻特效層；沒有 WebGL 時是 null，照舊版畫法。HY=長螢幕時狀態列往上移的距離 */
    const X=mkFX()?MKX.fx():null;if(X)MKX.warm();
    const BS=[14,584,182,48],BR=[204,584,182,48],cellAt=(x,y)=>{for(let i=0;i<15;i++){const [cx,cy]=mkCell(i);if(Math.abs(x-cx)<38&&Math.abs(y-cy)<27)return i}return-1};
    const puR=k=>[8+k*77,54,74,34],upR=k=>[22+(k%2)*184,150+Math.floor(k/2)*104,172,94],goR=[100,474,200,52],blR=k=>[18+k*124,210,116,190];
    const same=(a,b)=>a&&b&&a!==b&&((a.t===b.t&&a.lv===b.lv&&a.lv<5)||(n>=10&&!a.fz&&!b.fz&&a.lv===b.lv&&a.t+b.t===1));
    /* 石台與魔物：合成時先是兩團果凍吸在一起（前 0.18 秒），再彈出進化後的魔物 */
    const drawPads=(c,tm)=>{const dm=drag&&G.cells[drag.i];
      for(let i=0;i<15;i++){const [x,y]=mkCell(i);MKX.pad(c,x,y,dm&&same(dm,G.cells[i]),tm)}
      for(let i=0;i<15;i++){const [x,y]=mkCell(i),m=G.cells[i];if(!m||(drag&&drag.i===i))continue;const b=m.born,R=(12+m.lv*1.7);
        if(m._new&&b<.18){const k=b/.18,e=k*k*(3-2*k),g=m._mg||{x:x,y:y-26},col=MKX.MC[m.fz?5:m.t],r=R*(1+.18*Math.sin(k*Math.PI));
          MKX.goo(c,g.x+(x-g.x)*e,g.y+(y-g.y)*e,R*.86,x,y,r,g.t!==undefined?MKX.MC[g.t]:col);continue}
        const u=m._new?b-.18:b,q=u<.9?Math.cos(u*24)*Math.exp(-u*5.5)*(m._new?.34:.22):0,s=m._new?Math.min(1.12,.7+u*5)-Math.max(0,Math.min(.12,(u-.09)*.8)):Math.min(1,b*6);
        c.save();c.translate(x,y-4);if(s!==1)c.scale(s,s);mkMon(c,m.t,m.lv,0,0,tm+i*.37,m.stun>0?0:m.a,{fz:m.fz,q,hot:m._new?1-u*4:0});c.restore();
        if(m.stun>0){c.save();c.globalAlpha=.5;D.rr(c,x-34,y-23,68,46,11,'#2a1030');c.restore();D.ln(c,x-26,y-16,x+26,y+16,3,'#ff4d6d');D.ln(c,x+26,y-16,x-26,y+16,3,'#ff4d6d');D.tx(c,`封印 ${Math.ceil(m.stun)}`,x,y,12,'#fff')}
        MKX.pips(c,x,y+22,m.lv)}};
    /* 拖著走：速度越快拉得越長；靠近能合成的對象會牽出黏液 */
    let dv={x:0,y:0,q:0};const drawDrag=(c,tm)=>{const m=drag&&G.cells[drag.i];if(!m){dv.on=0;return}const px=A.ptr.x,py=A.ptr.y-10;if(!dv.on)dv={x:px,y:py,q:-.12,v:0,on:1};
      const sp=Math.hypot(px-dv.x,py-dv.y);dv.x+=(px-dv.x)*.45;dv.y+=(py-dv.y)*.45;dv.v+=((-Math.min(.2,sp*.012))-dv.q)*.25-dv.v*.2;dv.q+=dv.v;const R=12+m.lv*1.7;
      let bi=-1,bd=82;G.cells.forEach((o,i)=>{if(i===drag.i||!same(m,o))return;const [a,b]=mkCell(i),d=Math.hypot(a-dv.x,b-dv.y);if(d<bd){bd=d;bi=i}});
      if(bi>=0){const [a,b]=mkCell(bi),k=1-bd/82;MKX.goo(c,dv.x,dv.y+3,R*.82,a,b+3,R*(.8+k*.12),MKX.MC[m.fz?5:m.t],.5+k*.35);const o=G.cells[bi];mkMon(c,o.t,o.lv,a,b-4,tm,0,{fz:o.fz,q:-.1*k});MKX.pips(c,a,b+22,o.lv)}
      mkMon(c,m.t,m.lv,dv.x,dv.y,tm,0,{fz:m.fz,q:dv.q})};
    /* 事件 → 精緻特效；回傳 true 表示舊的粒子不用再放 */
    const fxEv=v=>{const say=(z,c)=>v.s&&PX.txt(v.x,v.y-(v.k==='die'?16:v.k==='coin'||v.k==='txt'?0:30),v.s,c||v.c,z),i=cellAt(v.x,v.y),m=i>=0?G.cells[i]:null;
      if(v.k==='die'){X.die(v);say(12,'#d9ccff')}
      else if(v.k==='boom'){if(v.r===56){X.boom(v.x,v.y,56);shake=.25}}
      else if(v.k==='merge'||v.k==='twin'){const tw=v.k==='twin';if(m){m._mg=drop&&drop.j===i?drop:null;m._new=1;X.merge(m,v.x,v.y,v.c,m.lv,tw)}drop=null;say(tw?20:16,'#ffd166');if(tw){flash=.12;beep(1320,.18,'sine',.07,.08)}}
      else if(v.k==='sum'){X.summon(v.x,v.y,v.c)}
      else if(v.k==='luck'){X.summon(v.x,v.y,'#ffd166');X.gift(v.x,v.y);say(16);beep(1175,.12,'sine',.07,.05)}
      else if(v.k==='gift'){X.gift(v.x,v.y);say(17);beep(1047,.15,'sine',.07)}
      else if(v.k==='coin'){X.coin(v.x,v.y);say(13)}
      else if(v.k==='seal'){X.seal(v.x,v.y);say(15);beep(180,.2,'sawtooth',.05)}
      else if(v.k==='hitw'){X.wall(v.x,v.y);shake=.1}
      else if(v.k==='boss'){X.die({x:v.x,y:v.y,k:'boss'});flash=.2;shake=.4}
      else if(v.k==='meteor'){X.meteors();flash=.15;shake=.8}
      else return false;return true};
    const A=arena(el,{
      down(x,y){if(G.phase==='prep'||G.phase==='bless')return;const i=cellAt(x,y);if(i>=0&&G.cells[i])drag={i}},
      up(x,y){
        if(G.phase==='prep'){for(let k=0;k<6;k++)if(inR(x,y,upR(k))){const L=sv.u[k];if(L<MKUP&&sv.cr>=mkCost(L)){sv.cr-=mkCost(L);sv.u[k]++;mkSave(sv);const r=upR(k);PX.burst(r[0]+r[2]/2,r[1]+30,'#b388ff',14,140,3);beep(880,.1)}else beep(200,.08)}
          if(inR(x,y,goR)){G.souls=45+sv.u[5]*10;G.hp=G.mhp=20+sv.u[5]*4;G.go();beep(520,.1)}return}
        if(G.phase==='bless'){for(let k=0;k<3;k++)if(inR(x,y,blR(k))){G.choose(k);beep(990,.12);const r=blR(k);PX.burst(r[0]+58,r[1]+80,'#ffd166',18,180,3)}return}
        if(drag){const j=cellAt(x,y),i=drag.i;drag=null;if(j>=0&&j!==i){const mv=G.cells[i],r=G.move(i,j);if(r===2)drop={j,x,y:y-10,t:mv.t,lv:mv.lv};beep(r===2?880:440,r===2?.14:.05)}return}
        for(let k=0;k<5;k++)if(inR(x,y-HY,puR(k))){if(G.power(k)){beep(990,.1,'sine',.06);const r=puR(k);PX.burst(r[0]+37,r[1]+17+HY,MT[k].col,12,120,3);if(X)G.cells.forEach((m,i)=>{if(m&&m.t===k){const [a,b]=mkCell(i);X.summon(a,b,MT[k].col)}})}else beep(200,.06);return}
        if(inR(x,y,BS)){if(G.summon()>=0)beep(620,.07);else beep(200,.06)}
        else if(inR(x,y,BR)){if(G.rageGo())beep(110,.4,'sawtooth',.08)}
      },
      update(dt){G.step(dt);if(X){MKX.work();X.update(dt,G)}flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);if(banner&&(banner.l-=dt)<=0)banner=null;if(met>0)met-=dt;
        for(const v of G.ev){
          if(X&&fxEv(v))continue;
          if(v.k==='die'){PX.burst(v.x,v.y,'#ff9f80',8,120,2.5);PX.txt(v.x,v.y-16,v.s,'#c9b8ff',13)}
          else if(v.k==='boom'){PX.ring(v.x,v.y,v.c,v.r||46);PX.burst(v.x,v.y,v.c,10,120,3)}
          else if(v.k==='wave'){banner={s:v.s,l:1.8};beep(392,.15,'square',.05)}
          else if(v.k==='merge'||v.k==='twin'){PX.ring(v.x,v.y,v.c,36);PX.burst(v.x,v.y,v.c,v.k==='twin'?26:14,170,3);if(v.s)PX.txt(v.x,v.y-30,v.s,'#ffd166',v.k==='twin'?20:16);if(v.k==='twin'){flash=.25;beep(1320,.18,'sine',.07,.08)}}
          else if(v.k==='luck'){PX.burst(v.x,v.y,'#ffd166',20,160,3);PX.txt(v.x,v.y-30,v.s,'#ffd166',16);beep(1175,.12,'sine',.07,.05)}
          else if(v.k==='sum'){PX.ring(v.x,v.y,v.c,26)}
          else if(v.k==='gift'){PX.txt(v.x,v.y-30,v.s,v.c,17);PX.burst(v.x,v.y,'#ffd166',22,170,3);beep(1047,.15,'sine',.07)}
          else if(v.k==='coin'){PX.txt(v.x,v.y,v.s,v.c,13)}
          else if(v.k==='txt'){PX.txt(v.x,v.y,v.s,v.c,14)}
          else if(v.k==='seal'){PX.txt(v.x,v.y-30,v.s,v.c,15);PX.ring(v.x,v.y,v.c,34);beep(180,.2,'sawtooth',.05)}
          else if(v.k==='hitw'){PX.burst(v.x,v.y,'#c9b8ff',4,80,2);shake=.12}
          else if(v.k==='boss'){PX.burst(v.x,v.y,'#ffd166',40,240,4);flash=.3}
          else if(v.k==='meteor'){met=.9;flash=.35;shake=.4}}
        G.ev.length=0;
        if(G.phase==='end'&&!fin){fin=true;const cr=G.reward();sv.cr+=cr;mkSave(sv);
          if(G.win)A.end(ui,true,G.stars(),`城堡剩 ${Math.ceil(G.hp)} / ${G.mhp}・擊退 ${G.kills} 名冒險者・水晶 +${cr}`);
          else A.end(ui,false,0,`撐過 ${G.wave} / ${G.W} 波・水晶 +${cr}，出戰前可以強化魔物`,'城堡被攻破')}},
      draw(c){const tm=A.t;c.save();if(shake>0)c.translate((Math.random()-.5)*6,(Math.random()-.5)*6);
        HY=X?Math.min(0,BGY+4):0;if(X){MKX.back(c,tm,G);X.ground(c,tm)}else D.rr(c,0,0,400,640,0,'#1a1426');
        if(!X)G.Z.forEach(z=>{const mx=(z.x1+z.x2)/2+(Math.random()-.5)*20,my=(z.y1+z.y2)/2+(Math.random()-.5)*20;c.beginPath();c.moveTo(z.x1,z.y1);c.lineTo(mx,my);c.lineTo(z.x2,z.y2);c.lineWidth=5;c.strokeStyle='#ffd16677';c.stroke();c.lineWidth=2;c.strokeStyle='#fffbe0';c.stroke()});
        G.E.slice().sort((a,b)=>a.y-b.y).forEach(e=>mkFoe(c,e,tm));
        // 城堡血條
        c.save();c.translate(0,HY);if(X)MKX.glass(c,8,8,384,40,12);else D.rr(c,8,8,384,40,12,'#0a0614cc');D.tx(c,G.phase==='prep'?`第 ${n+1} 關・共 ${G.W} 波`:`第 ${Math.min(G.wave+1,G.W)} / ${G.W} 波`,18,28,14,'#fff','left');
        SP.heart(c,190,28,7,'#ff6f61');D.bar(c,202,22,180,12,G.hp/G.mhp,G.hp/G.mhp>.4?'#8ac926':'#ff6f61');D.tx(c,`${Math.ceil(G.hp)}`,292,28,10,'#fff');
        // 局內強化列
        if(G.phase!=='prep')for(let k=0;k<5;k++){const [x,y,w,h]=puR(k),L=G.pu[k],ok=L<5&&G.souls>=G.puCost(k);c.save();c.globalAlpha=.85;if(X)MKX.glass(c,x,y,w,h,10);else D.rr(c,x,y,w,h,10,ok?shade(MT[k].col,-.45):'#1a1226');c.restore();c.lineWidth=1.5;c.strokeStyle=MT[k].col+(ok?'':'66');c.beginPath();c.roundRect(x+.5,y+.5,w-1,h-1,10);c.stroke();
          D.tx(c,`${MT[k].k} Lv${L}`,x+w/2,y+11,11,'#fff');D.tx(c,L>=5?'滿級':`魂 ${G.puCost(k)}`,x+w/2,y+25,10,ok?'#ffd166':'#8a7aa0')}
        c.restore();
        // 魔物格
        if(X)drawPads(c,tm);else for(let i=0;i<15;i++){const [x,y]=mkCell(i),m=G.cells[i];c.globalAlpha=.55;D.rr(c,x-36,y-25,72,50,12,'#3a2f50');c.globalAlpha=1;
          if(drag&&G.cells[drag.i]&&i!==drag.i&&m&&m.t===G.cells[drag.i].t&&m.lv===G.cells[drag.i].lv&&m.lv<5){c.save();c.globalAlpha=.4+.3*Math.sin(tm*10);D.rr(c,x-36,y-25,72,50,12,'#ffd166');c.restore()}
          if(m&&(!drag||drag.i!==i)){const s=Math.min(1,m.born*5);c.save();c.translate(x,y);c.scale(s,s);mkMon(c,m.t,m.lv,0,0,tm,m.a);if(m.fz){SP.glow(c,0,0,40,'#ff8a3c',.45);D.tx(c,'龍',22,-18,12,'#ffd166')}c.restore();if(m.stun>0){c.save();c.globalAlpha=.55;D.rr(c,x-34,y-23,68,46,11,'#2a1030');c.restore();D.ln(c,x-26,y-16,x+26,y+16,3,'#ff4d6d');D.ln(c,x+26,y-16,x-26,y+16,3,'#ff4d6d');D.tx(c,`封印 ${Math.ceil(m.stun)}`,x,y,12,'#fff')}for(let k=0;k<m.lv;k++)SP.star(c,x-(m.lv-1)*5+k*10,y+21,4.2,m.lv===5?'#ffd166':'#fff')}}
        if(X){drawDrag(c,tm);X.shots(c,G,tm);X.top(c,tm)}
        if(!X&&drag&&G.cells[drag.i]){const m=G.cells[drag.i];c.globalAlpha=.9;mkMon(c,m.t,m.lv,A.ptr.x,A.ptr.y-10,tm,0);c.globalAlpha=1}
        // 彈道
        if(!X)G.P.forEach(p=>{const x=p.sx+(p.tx-p.sx)*p.p,y=p.sy+(p.ty-p.sy)*p.p-(p.t===1?Math.sin(p.p*Math.PI)*60:0),col=MT[p.t].col,r=4+p.lv;
          if(p.t===0){SP.glow(c,x,y,r*3,'#ff9f40',.7);D.ci(c,x,y,r,'#fff3b0')}else if(p.t===1){D.ci(c,x,y,r+2,col);D.ci(c,x-1,y-1,r*.5,'#efffc0')}
          else if(p.t===2){c.save();c.translate(x,y);c.rotate(Math.atan2(p.ty-p.sy,p.tx-p.sx));SP.poly(c,[[r*2,0],[-r,-r*.7],[-r*.4,0],[-r,r*.7]],'#e6fbff','#4cc9f0',1.5);c.restore()}else SP.coin(c,x,y,r)});
        if(met>0){const k=1-met/.9;for(let i=0;i<9;i++){const mx=30+i*42,my=-40+k*420+((i*53)%80);if(my<360){SP.glow(c,mx-10,my-20,36,'#ff6f61',.7);D.ci(c,mx,my,9,'#ffd166')}}}
        if(flash>0){c.fillStyle=`rgba(255,240,200,${flash})`;c.fillRect(0,BGY,400,640-BGY)}
        // 底部按鈕
        D.rr(c,8,578,384,58,14,'#0a0614cc');
        const can=G.canSum();D.btn(c,...BS,'',can?'#b388ff':'#2c2440');SP.icon(c,'法',BS[0]+26,BS[1]+24,26);D.tx(c,'召喚',BS[0]+96,BS[1]+15,16,can?'#2a0f14':'#7d93b0');SP.coin(c,BS[0]+76,BS[1]+34,6);D.tx(c,`${G.cost}・有 ${G.souls}`,BS[0]+86,BS[1]+35,12,can?'#2a0f14':'#c9b8ff','left');
        const rd=G.rage>=G.rageN;D.btn(c,...BR,'',rd?'#ff6f61':'#2c2440');D.bar(c,BR[0]+12,BR[1]+31,BR[2]-24,9,G.rage/G.rageN,'#ff6f61');D.tx(c,rd?'魔王之怒！':'怒氣',BR[0]+BR[2]/2,BR[1]+16,15,rd?'#2a0f14':'#c9b8ff');
        if(banner){const a=Math.min(1,banner.l*2);c.globalAlpha=a;D.rr(c,40,180,320,56,16,'#0a0614dd');D.tx(c,banner.s,200,208,22,'#ffd166');c.globalAlpha=1}
        if(G.phase==='rest'&&G.rest>0&&!banner)D.tx(c,`下一波 ${Math.ceil(G.rest)}`,200,320,16,'#ffffffaa');
        c.restore();
        if(G.phase==='prep'){c.fillStyle=X?'#070512d0':'#05030ae6';c.fillRect(0,BGY,400,640-BGY);D.tx(c,'出戰準備・強化魔物',200,74,22,'#fff');SP.gem(c,166,112,9,'#b388ff');D.tx(c,`水晶 ${sv.cr}`,180,113,17,'#c9b8ff','left');
          for(let k=0;k<6;k++){const [x,y,w,h]=upR(k),L=sv.u[k],ok=L<MKUP&&sv.cr>=mkCost(L);SP.card(c,x,y,w,h,k<5?MT[k].col:'#6e5f86',{art:false});
            if(k<5)mkMon(c,k,Math.min(5,1+Math.floor(L/2)),x+34,y+44,tm,0);else{bricks(c,x+12,y+26,44,30,11,8,'#6e5f86',3);SP.heart(c,x+34,y+24,8,'#ff6f61')}
            D.tx(c,MUP[k].k,x+66,y+24,14,'#1a1020','left');D.tx(c,`Lv ${L} / ${MKUP}`,x+66,y+44,13,'#2a1a40','left');D.tx(c,MUP[k].d,x+66,y+62,10,'#2a1a40','left');
            D.rr(c,x+66,y+70,96,18,9,ok?'#2a1a40':'#00000040');D.tx(c,L>=MKUP?'已滿級':`◆ ${mkCost(L)} 強化`,x+114,y+79,11,ok?'#fff':'#5a4a6a')}
          D.tx(c,'過關或失敗都能拿到水晶',200,450,12,'#c9b8ffaa');D.btn(c,...goR,'開戰！','#ffd166')}
        if(G.phase==='bless'&&G.offer){c.fillStyle='#05030ad0';c.fillRect(0,BGY,400,640-BGY);D.tx(c,'選一個魔王祝福',200,150,24,'#ffd166');D.tx(c,`已擋下 ${G.wave} 波，下一波更強`,200,180,13,'#c9b8ff');
          G.offer.forEach((o,k)=>{const [x,y,w,h]=blR(k),col=o.t!==undefined?MT[o.t].col:'#b388ff',bob=Math.sin(tm*3+k)*3;SP.card(c,x,y+bob,w,h,col,{ah:80});
            if(o.t!==undefined)mkMon(c,o.t,3,x+w/2,y+bob+50,tm,0);else SP.star(c,x+w/2,y+bob+48,22,'#ffd166',tm*.5);
            D.tx(c,o.n,x+w/2,y+bob+112,15,'#1a1020');c.font='700 11px -apple-system,"PingFang TC",system-ui,sans-serif';const wds=[''];for(const ch of o.d){const L=wds.length-1;if(c.measureText(wds[L]+ch).width>w-16&&!'，、%2'.includes(ch))wds.push(ch);else wds[L]+=ch}wds.forEach((s,i)=>D.tx(c,s,x+w/2,y+bob+136+i*16,11,'#2a1a40'));
            if(G.b[o.k])D.tx(c,`已有 ×${G.b[o.k]}`,x+w/2,y+bob+h-14,10,'#5a2a6a')})}
      }});
    return{destroy:A.stop,_G:G};
  }};

/* 彈珠瀑布：無盡波數＋每波三選一技能卡＋金幣永久升級（不是關卡制） */
const DKEY='puzzlebox.drip';
const dLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(DKEY))}catch(e){}if(!s||typeof s!=='object')s={};
  s.best=s.best|0;s.coin=s.coin|0;s.runs=s.runs|0;s.hero=s.hero|0;if(!s.up||typeof s.up!=='object')s.up={};return s};
const dSave=s=>{try{localStorage.setItem(DKEY,JSON.stringify(s))}catch(e){}};
const DUP=[['dmg','彈珠加重','每顆彈珠傷害 +1',10,30],['cap','壺的容量','開局容量 +6 顆',10,25],['wall','城牆加厚','城牆血量 +15%',10,25],
  ['cup','好杯子','開局第一個杯子倍率 +1',3,140],['gold','招財','擊倒怪物的金幣 +15%',8,40]];
const dCost=(u,lv)=>Math.round(u[4]*Math.pow(1.55,lv));
const DHERO=[['見習壺','#7ee0c3','均衡型，沒有特殊能力',0],['火爆壺','#ff6f61','彈珠 12% 機率爆炸，炸傷一圈',8],
  ['疾風壺','#4cc9f0','倒得快 40%，暴擊率 15%',15],['堡壘壺','#ffd166','城牆血量 +50%，自帶尖刺',25]];
const DCUP=['#8ac926','#8ac926','#8ac926','#4cc9f0','#b388ff','#ff9fd2','#ffd166'];
const dJug=c=>`<rect x="11" y="8" width="18" height="5" rx="2" fill="#dfeaf7"/><path d="M9 14h22l-2 16H11z" fill="${c}"/><path d="M16 30h8l-2 6h-4z" fill="${c}"/><circle cx="16" cy="21" r="2.2" fill="#0f1a2b"/><circle cx="24" cy="21" r="2.2" fill="#0f1a2b"/><path d="M17 25q3 2 6 0" stroke="#0f1a2b" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
const drip={id:'drip',cat:'act',endless:true,name:'彈珠瀑布',color:'#ffb84d',
  desc:'按住倒出彈珠、左右拖動瞄準。彈珠掉進「×2」杯子就變兩倍，再砸向往上爬的怪物。守住城牆撐越多波越好，每波過後三選一技能（有稀有 ×2、史詩 ×3 的卡），金幣可以買永久升級。像原作一樣杯子會越轉越快、有小頭目和頭目，後期還能拿到彈跳床再翻倍一次。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><g transform="translate(18 6) scale(.55)">'+dJug('#ffb84d')+'</g><path d="M22 34h22l-4 14H26z" fill="#8ac926"/><text x="33" y="44" font-size="9" font-weight="800" text-anchor="middle" fill="#132">×2</text><g fill="#ffe08a"><circle cx="30" cy="54" r="2.4"/><circle cx="36" cy="56" r="2.4"/><circle cx="27" cy="60" r="2.4"/><circle cx="40" cy="61" r="2.4"/></g><circle cx="52" cy="58" r="7" fill="#b388ff"/><circle cx="50" cy="57" r="1.5" fill="#0f1a2b"/><circle cx="55" cy="57" r="1.5" fill="#0f1a2b"/>',
  prog(){const s=dLoad();return`<span class="new">${s.best?`最佳第 ${s.best} 波`:'無盡模式'}</span>`},
  lobby(pg,go,box,run){
    const s=dLoad();
    pg.innerHTML=`<div><b>${s.best}</b><small>最佳波數</small></div><div class="sv"><b>● ${s.coin}</b><small>金幣</small></div><div><b>${s.runs}</b><small>出征次數</small></div>`;
    go.textContent=s.runs?'再出發守城':'開始守城';go.onclick=run;
    box.innerHTML=`<section class="chap"><h3><div><span>倒珠壺</span>選一個出戰</div></h3><div class="dxh">${DHERO.map((h,i)=>{const ok=s.best>=h[3];
        return`<button class="dxb${s.hero===i&&ok?' on':''}" data-h="${i}" ${ok?'':'disabled'} style="--hc:${h[1]}"><svg viewBox="0 0 40 40" aria-hidden="true">${dJug(ok?h[1]:'#4a5d7c')}</svg><b>${h[0]}</b><small>${ok?h[2]:`撐到第 ${h[3]} 波解鎖`}</small></button>`}).join('')}</div></section>`+
      `<section class="chap"><h3><div><span>永久升級</span>用金幣變強</div><small>● ${s.coin}</small></h3>${DUP.map(u=>{const lv=s.up[u[0]]|0,mx=lv>=u[3],c=dCost(u,lv);
        return`<div class="dxu"><div><b>${u[1]} <small>Lv ${lv} / ${u[3]}</small></b><small>${u[2]}</small></div><button data-u="${u[0]}" ${mx||s.coin<c?'disabled':''}>${mx?'已滿':'● '+c}</button></div>`}).join('')}</section>`+
      `<section class="chap"><h3><div><span>小訣竅</span>怎麼撐更久</div></h3><p class="dxp">杯子會左右移動，等杯口對到壺嘴正下方再按住倒，彈珠才會被翻倍。兩排杯子疊在一起時，一顆彈珠最多能變成好幾十顆。每 5 波會出現頭目；城牆被攻破就結束，這一趟賺的金幣都會留下來。</p></section>`;
    box.onclick=e=>{const h=e.target.closest('[data-h]'),u=e.target.closest('[data-u]'),s2=dLoad();
      if(h&&!h.disabled){s2.hero=+h.dataset.h;dSave(s2);beep(660,0.08);this.lobby(pg,go,box,run)}
      else if(u&&!u.disabled){const d=DUP.find(x=>x[0]===u.dataset.u),lv=s2.up[d[0]]|0,c=dCost(d,lv);
        if(s2.coin>=c&&lv<d[3]){s2.coin-=c;s2.up[d[0]]=lv+1;dSave(s2);[660,880].forEach((f,k)=>beep(f,0.1,'sine',0.06,k*0.07));this.lobby(pg,go,box,run)}}};
  },
  start(n,el,ui){const XA={};
    const S=dLoad(),U=S.up,hi=DHERO[S.hero]&&S.best>=DHERO[S.hero][3]?S.hero:0,HC=DHERO[hi][1];
    const st={dmg:1+(U.dmg|0),cap:30+6*(U.cap|0),regen:9,pour:12,wallMax:Math.round(100*(1+0.15*(U.wall|0))*(hi===3?1.5:1)),
      pierce:0,boom:hi===1?0.12:0,crit:hi===2?0.15:0,slow:0,thorns:hi===3?1:0,cupW:64,cupSp:1,gold:1+0.15*(U.gold|0)};
    if(hi===2)st.pour*=1.4;
    const WY=372,MAXB=520,cup=m=>({m,x:200,fl:0});
    const rows=[{y:190,cups:[cup(2+(U.cup|0))],a:0,sp:0.9},{y:282,cups:[],a:2.2,sp:1.2,lock:true}];
    let wall=st.wallMax,ammo=st.cap,wave=0,coins=0,kills=0,px=200,pt=0,phase='wave',left=0,spT=0,cards=[],cT=0,shake=0,banked=false,ban=0,beepT=0,boss=null;
    let B=[],M=[],P=[],T=[];
    const allCups=()=>rows.filter(r=>!r.lock).flatMap(r=>r.cups);
    const POOL=[
      ['dmg','彈珠加重','每顆彈珠\n傷害 +1',()=>1,()=>st.dmg++],
      ['up','杯子升級','最弱的杯子\n倍率 +1',()=>allCups().some(c=>c.m<6),()=>{allCups().filter(c=>c.m<6).sort((a,b)=>a.m-b.m)[0].m++}],
      ['new','多一個杯子','再加一個\n×2 杯子',()=>rows.some(r=>!r.lock&&r.cups.length<3),()=>{rows.filter(r=>!r.lock&&r.cups.length<3).sort((a,b)=>a.cups.length-b.cups.length)[0].cups.push(cup(2))}],
      ['row','第二排杯子','下面再開一排\n可以再翻倍',()=>rows[1].lock,()=>{rows[1].lock=false;rows[1].cups.push(cup(2))}],
      ['cap','大肚壺','容量 +12\n馬上裝滿',()=>1,()=>{st.cap+=12;ammo=st.cap}],
      ['reg','快速補充','補彈珠速度\n+35%',()=>st.regen<40,()=>st.regen*=1.35],
      ['pour','連續倒','倒出速度\n+30%',()=>st.pour<40,()=>st.pour*=1.3],
      ['pie','穿透珠','彈珠可以\n多打穿 1 隻',()=>st.pierce<3,()=>st.pierce++],
      ['boom','爆裂珠','爆炸機率 +10%\n炸傷周圍',()=>st.boom<0.5,()=>st.boom+=0.1],
      ['crit','會心一擊','暴擊率 +12%\n三倍傷害',()=>st.crit<0.6,()=>st.crit+=0.12],
      ['ice','冰珠','打中的怪物\n會變慢',()=>st.slow<3,()=>st.slow++],
      ['wide','寬口杯','所有杯口\n變寬',()=>st.cupW<100,()=>st.cupW+=12],
      ['calm','杯子放慢','杯子移動\n速度 -20%',()=>st.cupSp>0.45,()=>st.cupSp*=0.8],
      ['fix','修補城牆','回復 40% 城牆\n上限 +15',()=>1,()=>{st.wallMax+=15;wall=Math.min(st.wallMax,wall+st.wallMax*0.4)}],
      ['thn','城牆尖刺','貼牆的怪物\n持續受傷',()=>st.thorns<4,()=>st.thorns++],
      /* v21 企劃③：城牆反射鏡，落地的彈珠再彈起一次 */
      ['mir','城牆反射鏡','落地的彈珠\n會再彈起一次',()=>!st.mirror&&wave>=3,()=>st.mirror=1],
      /* 原作後期的彈跳床：彈珠彈回去，再翻倍一次 */
      ['tramp','彈跳床','彈珠落到床上\n彈回第二排再翻倍',()=>!st.tramp&&wave>=4&&!rows[1].lock,()=>st.tramp=1]];
    const lvOf={};
    const say=(x,y,s,c,z)=>T.push({x,y,s,c:c||'#fff',z:z||13,l:0.9});
    const burst=(x,y,c,k)=>{for(let i=0;i<k;i++){const a=Math.random()*7,v=40+Math.random()*120;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:0.5+Math.random()*0.4,c})}};
    const cw=()=>st.cupW*Math.max(0.6,1-wave*0.012);
    const H0=()=>2.4*Math.pow(1.2,wave-1)+wave*0.6;
    function mk(t){const h=H0(),R=Math.random;
      const o=t==='b'?{hp:h*24,v:10,r:36,atk:8+wave*1.5,c:'#ff6f61'}:t==='m'?{hp:h*9,v:15,r:27,atk:5+wave,c:'#ff9f40'}:t==='t'?{hp:h*3.2,v:20+wave*0.2,r:21,atk:6+wave,c:'#b388ff'}:t==='f'?{hp:h*0.6,v:52+wave*0.6,r:12,atk:2+wave*0.4,c:'#4cc9f0'}:{hp:h,v:30+wave*0.4,r:15,atk:2+wave*0.4,c:'#8ac926'};
      if(t==='a'){o.hp=h*2.6;o.v=22;o.r=20;o.atk=5+wave;o.c='#9aa5b8';o.ar=1+wave*0.18}if(t==='p'){o.hp=h*2;o.v=26;o.r=19;o.atk=4+wave*0.8;o.c='#ff7ac8'}if(t==='h'){o.hp=h*2.2;o.v=22;o.r=18;o.atk=3+wave*0.6;o.c='#5eead4'}
      o.hp=Math.max(1,Math.round(o.hp));o.mx=o.hp;o.t=t;o.x=30+R()*340;o.y=660+R()*30;o.ph=R()*6;o.hit=0;o.sl=0;o.wl=false;M.push(o);if(t==='b')boss=o}
    // v18：黃金狂熱時刻（連續 3 波城牆沒受傷，10 秒內彈珠無限）
    let wall0=0,noDmg=0,fever=0;
    function startWave(){wall0=wall;wave++;phase='wave';left=Math.min(60,5+Math.round(wave*1.9));spT=0.6;ammo=st.cap;ban=2;
      if(wave%5===0){mk('b');left=Math.round(left*0.5);beep(180,0.4,'sawtooth',0.05)}else if(wave%5===3){mk('m');left=Math.round(left*0.75);beep(240,0.3,'sawtooth',0.05)}else beep(520,0.15,'sine',0.06)}
    function kill(m){if(m.dead)return;m.dead=1;kills++;if(m.t==='p'){for(let i=0;i<2;i++){const q=Math.max(1,Math.round(m.mx*0.35));M.push({hp:q,mx:q,v:48,r:10,atk:2+wave*0.4,c:'#ffb3e0',t:'f',x:m.x+(i?10:-10),y:m.y,ph:Math.random()*6,hit:0,sl:0,wl:false})}}const g=Math.max(1,Math.round((m.t==='b'?10+wave:m.t==='m'?5+wave*.5:1+wave*0.1)*(m.t==='t'?2:1)*st.gold));coins+=g;
      burst(m.x,m.y,m.c,m.t==='b'?40:12);say(m.x,m.y-m.r-6,'+'+g,'#ffd166');beep(m.t==='b'?200:340+Math.random()*120,0.07,'triangle',0.05);if(m===boss)boss=null;if(m.t==='m')JOY.pop('小頭目倒下！','#ff9f40',`+${g} 金幣`)}
    function hurt(m,d,b){if(m.dead)return;let dm=d;if(m.ar)dm=Math.max(d*0.2,d-m.ar);if(Math.random()<st.crit){dm*=3;say(m.x,m.y-m.r-14,'暴擊!','#ff9fd2',12)}
      m.hp-=dm;m.hit=0.08;if(st.slow)m.sl=1.6;if(m.hp<=0)kill(m);
      if(b&&Math.random()<st.boom){burst(b.x,b.y,'#ffb84d',10);P.push({x:b.x,y:b.y,ring:1,l:0.3,c:'#ffb84d'});for(const o of M)if(o!==m&&!o.dead&&hyp(o.x-b.x,o.y-b.y)<50+o.r){o.hp-=d*2;o.hit=0.08;if(o.hp<=0)kill(o)}}}
    function bank(){if(banked||!wave)return;banked=true;const s=dLoad();s.coin+=coins;s.runs++;const nb=wave>s.best;if(nb)s.best=wave;dSave(s);return nb}
    let rar=[];
    function deal(){const av=POOL.filter(p=>p[3]()),out=[];rar=[0,1,2].map(()=>{const q=Math.random();return q<.07+wave*.004?3:q<.3?2:1});
      // 前期保證有加杯子類的卡
      if(wave<=3){const k=av.filter(p=>p[0]==='new'||p[0]==='up'||p[0]==='row');if(k.length)out.push(k[Math.floor(Math.random()*k.length)])}
      while(out.length<3&&out.length<av.length){const p=av[Math.floor(Math.random()*av.length)];if(!out.includes(p))out.push(p)}
      return out}
    const cardR=i=>[14+i*126,232,120,196];
    function choose(i){const p=cards[i];if(!p)return;const k=rar[i]||1;for(let j=0;j<k;j++)if(j===0||p[3]()){p[4]();lvOf[p[0]]=(lvOf[p[0]]||0)+1}if(k>1)JOY.pop(k===3?'史詩卡！效果 ×3':'稀有卡！效果 ×2',k===3?'#c77dff':'#4cc9f0');[660,880,1175].forEach((f,k)=>beep(f,0.12,'sine',0.06,k*0.06));
      startWave()}
    const A=arena(el,{
      down(x){px=clamp(x,24,376)},move(x){px=clamp(x,24,376)},
      up(x,y){if(phase!=='card'||cT<0.35)return;for(let i=0;i<cards.length;i++)if(inR(x,y,cardR(i))){choose(i);return}},
      update(dt){
        shake=Math.max(0,shake-dt*3);ban=Math.max(0,ban-dt);beepT-=dt;
        // 杯子移動
        for(const r of rows){if(r.lock)continue;r.a+=dt*r.sp*st.cupSp*(1+Math.min(1.3,wave*.045));const k=r.cups.length,w=cw(),gap=16,tot=k*w+(k-1)*gap,rg=Math.max(0,(384-tot)/2);
          const off=Math.sin(r.a)*rg;r.cups.forEach((c,i)=>{c.x=200-tot/2+w/2+i*(w+gap)+off;c.fl=Math.max(0,c.fl-dt*4)})}
        ammo=Math.min(st.cap,ammo+st.regen*dt);
        if(phase==='card'){cT+=dt}
        else{
          if(A.ptr.down&&ammo>=1){pt-=dt;while(pt<=0&&ammo>=1){pt+=1/st.pour;ammo--;B.push({x:px+(Math.random()-0.5)*6,y:138,vx:(Math.random()-0.5)*16,vy:70,d:st.dmg,p:st.pierce,r:-1,lm:null})}}else pt=0;
          if(left>0&&(spT-=dt)<=0){left--;spT=Math.max(0.22,1.4-wave*0.05)*(0.6+Math.random()*0.8);
            const R=Math.random();mk(wave>=10&&R<0.1?'h':wave>=8&&R<0.2?'p':wave>=6&&R<0.32?'a':wave>=4&&R<0.45?'t':wave>=2&&R<0.7?'f':'s')}
        }
        // 彈珠
        const add=[],tpx=200+Math.sin(A.t*1.1)*130;
        for(const b of B){const py=b.y;b.vy+=720*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
          if(b.x<5){b.x=5;b.vx=Math.abs(b.vx)*0.6}else if(b.x>395){b.x=395;b.vx=-Math.abs(b.vx)*0.6}
          rows.forEach((r,ri)=>{if(r.lock||b.dead||ri<=b.r)return;const ty=r.y+4;if(py<ty&&b.y>=ty){for(const c of r.cups)if(Math.abs(b.x-c.x)<cw()/2-2){
            b.dead=1;c.fl=1;const m=c.m,room=MAXB-B.length-add.length;
            if(room>=m)for(let k=0;k<m;k++){const o=k-(m-1)/2;add.push({x:c.x+o*5,y:r.y+48,vx:o*26+(Math.random()-0.5)*14,vy:60+Math.random()*30,d:b.d,p:b.p,r:ri,lm:null,tr:b.tr})}
            else add.push({x:c.x,y:r.y+48,vx:(Math.random()-0.5)*30,vy:60,d:b.d*m,p:b.p,r:ri,lm:null,tr:b.tr});
            if(beepT<=0){beepT=0.05;beep(700+m*90+Math.random()*60,0.04,'sine',0.03)}break}}});
          if(b.dead)continue;
          if(st.tramp&&!b.tr&&py<336&&b.y>=336&&Math.abs(b.x-tpx)<44){b.tr=1;b.y=336;b.vy=-Math.abs(b.vy)*.88;b.r=0;if(beepT<=0){beepT=.05;beep(500,.04,'sine',.03)}}
          if(b.y>WY-6)for(const m of M){if(m.dead||m===b.lm)continue;if(Math.abs(b.x-m.x)<m.r+4&&Math.abs(b.y-m.y)<m.r+4&&hyp(b.x-m.x,b.y-m.y)<m.r+4){
            hurt(m,b.d,b);b.lm=m;if(b.p>0){b.p--;b.vy*=0.5}else{b.dead=1;P.push({x:b.x,y:b.y,vx:0,vy:-30,l:0.2,c:'#ffe08a'})}break}}
          if(b.y>660){if(st.mirror&&!b.mb){b.mb=1;b.y=650;b.vy=-560-Math.random()*120;b.vx=(Math.random()-.5)*160;b.r=-1}else b.dead=1}}
        B=B.filter(b=>!b.dead).concat(add);
        // 怪物
        for(const m of M){if(m.dead)continue;m.hit=Math.max(0,m.hit-dt);m.sl=Math.max(0,m.sl-dt);if(m.t==='h'){m.ht=(m.ht||0)+dt;if(m.ht>2){m.ht=0;for(const o of M)if(!o.dead&&o!==m&&hyp(o.x-m.x,o.y-m.y)<90&&o.hp<o.mx){o.hp=Math.min(o.mx,o.hp+o.mx*0.25)}}}
          const v=m.v*(m.sl>0?Math.max(0.35,1-0.22*st.slow):1);
          if(m.y>WY+m.r+2){m.y-=v*dt;m.x+=Math.sin(A.t*2+m.ph)*8*dt}
          else{m.wl=true;wall-=m.atk*dt;if(Math.random()<dt*2)shake=Math.min(1,shake+0.25);
            if(st.thorns){m.hp-=st.thorns*(2+wave*0.7)*dt;if(m.hp<=0)kill(m)}}}
        M=M.filter(m=>!m.dead);
        for(const p of P){p.l-=dt;if(!p.ring){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt}}P=P.filter(p=>p.l>0);
        for(const t of T){t.l-=dt;t.y-=30*dt}T=T.filter(t=>t.l>0);
        if(phase==='wave'&&wave&&left===0&&!M.length&&wall0>=0){noDmg=wall>=wall0?noDmg+1:0;wall0=-1;if(noDmg>=3){noDmg=0;fever=10;JOY.pop('黃金狂熱時刻！','#ffd166','下一波開頭 10 秒彈珠無限');beep(1320,0.3,'sine',0.06)}}
        if(fever>0&&phase==='wave'){fever-=dt;ammo=st.cap}
        if(phase==='wave'&&wave&&left===0&&!M.length){const bonus=1+wave;coins+=bonus;say(200,WY+70,`第 ${wave} 波守住了！+${bonus}`,'#ffd166',16);
          phase='card';cT=0;cards=deal();beep(880,0.15,'sine',0.06)}
        if(wall<=0){wall=0;const nb=bank();
          A.end(ui,false,0,`撐到第 ${wave} 波、擊倒 ${kills} 隻怪物，帶回 ${coins} 金幣。回大廳可以買永久升級。`,nb?`新紀錄！第 ${wave} 波`:'城牆被攻破了')}
      },
      draw(c){if(GX11.on()){GX11.drip(c,A,{x:XA,rows,WY,phase,st,wall,ammo,M,B,P,T,px,cw,HC,fever,wave,coins,boss,ban,cards,cardR,rar,lvOf,cT,shake});return}
        D.rr(c,0,0,400,640,0,'#121a30');
        c.save();if(shake)c.translate((Math.random()-0.5)*6*shake,(Math.random()-0.5)*6*shake);
        // 下方戰場地面
        const gg=c.createLinearGradient(0,WY,0,640);gg.addColorStop(0,'#1e2a1f');gg.addColorStop(1,'#0e1610');c.fillStyle=gg;c.fillRect(0,WY,400,268);
        c.fillStyle='#ffffff08';for(let i=0;i<18;i++){const x=(i*61)%400,y=WY+30+(i*97)%230;c.fillRect(x,y,14,3)}
        // 瞄準線
        if(phase==='wave'){c.setLineDash([4,8]);D.ln(c,px,140,px,WY,1.5,'#ffffff22');c.setLineDash([])}
        // 杯子
        rows.forEach(r=>{if(r.lock)return;r.cups.forEach(cp=>{const w=cw(),x=cp.x,y=r.y,col=DCUP[Math.min(6,cp.m)];
          c.save();c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x+w/2,y);c.lineTo(x+w*0.3,y+40);c.lineTo(x-w*0.3,y+40);c.closePath();
          const lg=c.createLinearGradient(x-w/2,0,x+w/2,0);lg.addColorStop(0,col);lg.addColorStop(0.5,'#ffffff');lg.addColorStop(0.55,col);lg.addColorStop(1,col);
          c.globalAlpha=0.9;c.fillStyle=col;c.fill();c.globalAlpha=0.25;c.fillStyle=lg;c.fill();c.globalAlpha=1;c.lineWidth=2;c.strokeStyle='#ffffff55';c.stroke();
          if(cp.fl){c.globalAlpha=cp.fl*0.6;c.fillStyle='#fff';c.fill();c.globalAlpha=1}c.restore();
          c.beginPath();c.ellipse(x,y,w/2,5,0,0,7);c.fillStyle='#0b1222';c.fill();c.lineWidth=2.5;c.strokeStyle=col;c.stroke();
          D.rr(c,x-8,y+40,16,8,3,'#2c4570');
          D.tx(c,'×'+cp.m,x,y+22,18,'#10202a')})});
        if(st.tramp){const tx=200+Math.sin(A.t*1.1)*130;D.ln(c,tx-40,346,tx-34,336,3,'#8fa6c4');D.ln(c,tx+40,346,tx+34,336,3,'#8fa6c4');D.rr(c,tx-44,333,88,7,4,'#ff6f9f');D.rr(c,tx-44,333,88,3,2,'#ffc0d6')}
        // 城牆
        c.fillStyle='#4a5670';c.fillRect(0,WY-14,400,22);for(let i=0;i<400;i+=40){c.fillRect(i+4,WY-26,24,14)}
        c.fillStyle='#5f6d8a';for(let i=0;i<400;i+=20){c.fillRect(i+((i/20)%2?0:10),WY-12,18,8)}c.fillRect(0,WY,400,6);
        c.fillStyle='#3a4560';for(let i=0;i<400;i+=40)c.fillRect(i+6,WY-24,20,3);
        const wf=wall/st.wallMax;if(wf<0.5){c.strokeStyle='#0b1020';c.lineWidth=2;c.beginPath();for(let i=0;i<(wf<0.25?6:3);i++){const x=40+i*62;c.moveTo(x,WY-14);c.lineTo(x+8,WY-4);c.lineTo(x+2,WY+6)}c.stroke()}
        if(st.thorns){c.fillStyle='#c9d4e0';for(let i=8;i<400;i+=16){c.beginPath();c.moveTo(i-4,WY+6);c.lineTo(i,WY+6+4+st.thorns*2);c.lineTo(i+4,WY+6);c.fill()}}
        // 怪物
        for(const m of M){const bob=Math.sin(A.t*6+m.ph)*2,x=m.x,y=m.y+bob,r=m.r;
          c.beginPath();c.ellipse(x,m.y+r*0.85,r*0.9,r*0.3,0,0,7);c.fillStyle='#0006';c.fill();
          SP.blob(c,x,y,r,m.hit?'#ffffff':m.sl?'#9fdcff':(isHex(m.c)?m.c:'#8ac926'),{kind:m.t==='b'?'goblin':'slime',noShadow:1});
          if(m.t==='t'){c.fillStyle='#e9e3ff';c.beginPath();c.moveTo(x-r*0.7,y-r*0.6);c.lineTo(x-r*0.5,y-r*1.25);c.lineTo(x-r*0.25,y-r*0.8);c.moveTo(x+r*0.7,y-r*0.6);c.lineTo(x+r*0.5,y-r*1.25);c.lineTo(x+r*0.25,y-r*0.8);c.fill()}
          if(m.t==='m'){c.fillStyle='#c9d4e0';c.beginPath();c.moveTo(x-r*.8,y-r*.5);c.lineTo(x-r*.95,y-r*1.15);c.lineTo(x-r*.45,y-r*.8);c.moveTo(x+r*.8,y-r*.5);c.lineTo(x+r*.95,y-r*1.15);c.lineTo(x+r*.45,y-r*.8);c.fill()}
          if(m.t==='b'){c.fillStyle='#ffd166';c.beginPath();c.moveTo(x-16,y-r+4);c.lineTo(x-16,y-r-12);c.lineTo(x-8,y-r-4);c.lineTo(x,y-r-14);c.lineTo(x+8,y-r-4);c.lineTo(x+16,y-r-12);c.lineTo(x+16,y-r+4);c.fill()}
          D.tx(c,String(Math.ceil(m.hp)),x,y+r+10,m.t==='b'?15:11,'#fff')}
        // 彈珠
        c.fillStyle='#ffe08a';for(const b of B){c.beginPath();c.arc(b.x,b.y,b.d>st.dmg?5:3.8,0,7);c.fill()}
        c.fillStyle='#fff8';for(const b of B){c.fillRect(b.x-1.6,b.y-1.6,1.4,1.4)}
        for(const p of P){c.globalAlpha=Math.min(1,p.l*2.5);if(p.ring){c.beginPath();c.arc(p.x,p.y,50*(1-p.l/0.3)+10,0,7);c.lineWidth=4;c.strokeStyle=p.c;c.stroke()}else D.ci(c,p.x,p.y,2.5,p.c)}c.globalAlpha=1;
        for(const t of T){c.globalAlpha=Math.min(1,t.l*2);D.tx(c,t.s,t.x,t.y,t.z,t.c)}c.globalAlpha=1;
        // 倒珠壺
        const tilt=A.ptr.down&&phase==='wave'&&ammo>=1?Math.sin(A.t*30)*0.05:0;
        c.save();c.translate(px,96);c.rotate(tilt);c.scale(1.5,1.5);
        c.fillStyle='#dfeaf7';c.beginPath();c.roundRect(-10,-26,20,6,2);c.fill();
        c.beginPath();c.moveTo(-15,-19);c.lineTo(15,-19);c.lineTo(12,8);c.lineTo(-12,8);c.closePath();c.fillStyle=HC;c.fill();
        c.save();c.clip();const af=ammo/st.cap;c.fillStyle='#ffe08a';c.globalAlpha=0.55;c.fillRect(-16,8-27*af,32,27*af);c.restore();
        c.beginPath();c.moveTo(-5,8);c.lineTo(5,8);c.lineTo(3,16);c.lineTo(-3,16);c.closePath();c.fillStyle=HC;c.fill();
        D.ci(c,-5,-9,3,'#fff');D.ci(c,5,-9,3,'#fff');D.ci(c,-5,-9,1.6,'#10172a');D.ci(c,5,-9,1.6,'#10172a');
        c.beginPath();c.arc(0,-4,3.5,0.1*Math.PI,0.9*Math.PI);c.lineWidth=1.4;c.strokeStyle='#10172a';c.stroke();c.restore();
        D.tx(c,`${Math.floor(ammo)} / ${st.cap}`,px,152,11,'#ffe08a');
        c.restore();
        // 上方資訊列
        D.rr(c,8,8,384,44,14,'#0b1222cc');
        D.tx(c,`第 ${wave} 波`,22,30,16,'#fff','left');
        D.tx(c,'城牆',128,30,11,'#8fa6c4','left');D.bar(c,158,24,130,12,wall/st.wallMax,wf<0.3?'#ff6f61':'#8ac926');
        D.tx(c,`● ${coins}`,380,30,14,'#ffd166','right');
        if(boss){D.tx(c,'頭目',22,64,11,'#ff6f61','left');D.bar(c,52,59,330,9,boss.hp/boss.mx,'#ff6f61')}
        if(ban>0&&phase==='wave'){c.globalAlpha=Math.min(1,ban);D.tx(c,wave%5===0?`第 ${wave} 波・頭目來了！`:wave%5===3?`第 ${wave} 波・小頭目！`:`第 ${wave} 波`,200,WY+110,26,wave%5===0?'#ff6f61':wave%5===3?'#ff9f40':'#fff');c.globalAlpha=1}
        if(wave===1&&A.t<6)D.tx(c,'按住倒彈珠，左右拖動對準杯子',200,WY+150,15,'#ffffffcc');
        // 三選一
        if(phase==='card'){c.fillStyle='#050a14cc';c.fillRect(0,0,400,640);
          D.tx(c,`第 ${wave} 波守住了！`,200,170,22,'#ffd166');D.tx(c,'選一張技能卡',200,202,14,'#cfe0f5');
          cards.forEach((p,i)=>{const [x,y,w,h]=cardR(i),k=Math.min(1,cT*3-i*0.25);if(k<=0)return;c.save();c.globalAlpha=k;c.translate(0,(1-k)*30);
            const rk=rar[i]||1,rc=rk===3?'#c77dff':rk===2?'#4cc9f0':'#ffb84d';if(rk>1)SP.glow(c,x+w/2,y+h/2,w*.8,rc,.35+.15*Math.sin(A.t*4));
            D.rr(c,x,y,w,h,16,'#1c2d4b');c.lineWidth=rk>1?3.5:2;c.strokeStyle=rk>1?rc:'#ffb84d88';c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,15);c.stroke();if(rk>1)D.tx(c,rk===3?'史詩 ×3':'稀有 ×2',x+w/2,y+14,11,rc);
            D.ci(c,x+w/2,y+44,24,rk>1?rc:'#ffb84d');D.tx(c,p[1].slice(0,1),x+w/2,y+44,20,'#2a1a08');
            D.tx(c,p[1],x+w/2,y+92,15,'#fff');p[2].split('\n').forEach((s,j)=>D.tx(c,s,x+w/2,y+122+j*18,12,'#a9bdd8'));
            const lv=lvOf[p[0]]||0;if(lv)D.tx(c,`已拿 ${lv} 次`,x+w/2,y+h-16,11,'#ffd166');c.restore()})}
      }});
    startWave();
    return{destroy(){bank();A.stop()},_s:()=>({wave,wall,phase,ammo,kills,coins,cups:rows.map(r=>r.lock?[]:r.cups.map(c=>[Math.round(c.x),c.m])),M:M.length,mx:M.map(m=>[Math.round(m.x),Math.round(m.y)]),B:B.length}),_pick:choose};
  }};

