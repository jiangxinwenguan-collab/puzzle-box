/* ========== 轉盤歸位（Hungarian Rings 匈牙利環類原創版）==========
   原作規則：兩個（或更多）互相交疊的圓環，交點的珠子同時屬於兩個環；
   轉動一個環會帶動交點的珠子跑到另一個環，目標是把各色珠子排回連續的同色段。 */
const RGC=['#ff4d4d','#3fa9ff','#ffd23a','#5ad06a','#b06ae8','#ff9a2a','#f2f2f2'];
function rgBuild(n0){const n=hardN(n0);
  const three=n>=60&&(n<120||n0%3!==0),big=n>=150;const M=big?20:16,j=big?3:2,R=three?100:132,th=j*2*Math.PI/M,d=2*R*Math.cos(th);
  const cs=three?[[0,-d],[0,0],[0,d]]:[[0,-d/2],[0,d/2]];
  const nodes=[],rings=[];const find=(x,y)=>{for(let i=0;i<nodes.length;i++)if(Math.hypot(nodes[i][0]-x,nodes[i][1]-y)<1)return i;nodes.push([x,y]);return nodes.length-1};
  cs.forEach(([cx,cy])=>{const L=[];for(let k=0;k<M;k++){const a=Math.PI/2+k*2*Math.PI/M;L.push(find(cx+Math.cos(a)*R,cy+Math.sin(a)*R))}rings.push(L)});
  const cnt=new Array(nodes.length).fill(0);rings.forEach(L=>L.forEach(i=>cnt[i]++));
  /* 目標配色：每個環自己的弧段分成幾段，交點另一色 */
  const col=new Array(nodes.length).fill(-1);let c=0;const seg=n<20?1:n<90?2:3;
  rings.forEach(L=>{const st=L.findIndex((v,k)=>cnt[v]>1&&cnt[L[(k+1)%M]]===1);let run=[];
    for(let t=1;t<=M;t++){const v=L[(st+t)%M];if(cnt[v]>1){if(run.length){if(run.length<2*j){run=[];continue}const per=Math.ceil(run.length/seg);run.forEach((u,q)=>{if(col[u]<0)col[u]=c+Math.floor(q/per)});c+=Math.ceil(run.length/per);run=[]}}else run.push(v)}});
  nodes.forEach((v,i)=>{col[i]=col[i]<0?6:col[i]%6});return{nodes,rings,col,R,cs,M}}
const ring={id:'ring',wing:'clockwork',name:'轉盤歸位',color:'#b388ff',
  desc:'幾個互相交疊的黃銅轉盤，交叉點上的珠子同時屬於兩個轉盤。手指沿著轉盤畫圈就能轉動它（也可以按下方按鈕一格一格轉），交叉點的珠子會被帶到另一個轉盤。把每顆珠子轉回和底座同顏色的位置就過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1e1430"/><circle cx="38" cy="28" r="15" fill="none" stroke="#c9a24a" stroke-width="4"/><circle cx="38" cy="48" r="15" fill="none" stroke="#c9a24a" stroke-width="4"/><circle cx="38" cy="13" r="4" fill="#ff5a6e"/><circle cx="25" cy="21" r="4" fill="#ff5a6e"/><circle cx="51" cy="21" r="4" fill="#ff5a6e"/><circle cx="27.5" cy="38" r="4" fill="#e8f0ff"/><circle cx="48.5" cy="38" r="4" fill="#e8f0ff"/><circle cx="38" cy="63" r="4" fill="#4cc9f0"/><circle cx="25" cy="55" r="4" fill="#4cc9f0"/><circle cx="51" cy="55" r="4" fill="#4cc9f0"/>',
  start(n0,el,ui){const n=hardN(n0);
    const B=rgBuild(n0),{nodes,rings,col,R,cs,M}=B,r=rng(n0*3301+7);
    let tok=nodes.map((_,i)=>i);const tcol=col.slice();let stack=[],moves=0,hints=0,won=false;
    const rot=(ri,dir)=>{const L=rings[ri],nt=tok.slice();for(let k=0;k<M;k++){const a=L[k],b=L[(k+dir+M)%M];nt[b]=tok[a]}tok=nt};
    const solved=()=>tok.every((t,i)=>tcol[t]===col[i]);
    const push=(ri,dir)=>{const t=stack[stack.length-1];if(t&&t[0]===ri&&t[1]===-dir)stack.pop();else stack.push([ri,dir])};
    const S=Math.min(60,5+Math.floor(n*.35));let last=null;
    for(let k=0;k<S||solved();k++){let ri,dir;do{ri=Math.floor(r()*rings.length);dir=r()<.5?1:-1}while(last&&last[0]===ri&&last[1]===-dir);const rep=1+Math.floor(r()*3);for(let q=0;q<rep;q++){rot(ri,dir);push(ri,dir)}last=[ri,dir];if(k>200)break}
    let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;nodes.forEach(([x,y])=>{mnx=Math.min(mnx,x);mxx=Math.max(mxx,x);mny=Math.min(mny,y);mxy=Math.max(mxy,y)});
    const pad=30;
    let s=`<defs><radialGradient id="rgb" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
    cs.forEach(([cx,cy],i)=>{s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#3a2a10" stroke-width="30"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#c9a24a" stroke-width="22"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#ffe9a8" stroke-width="2" stroke-dasharray="2 10" opacity=".6"/>
      <g id="rgk${i}"><circle cx="${cx}" cy="${cy}" r="${R*.28}" fill="#2a1a0a" stroke="#c9a24a" stroke-width="5"/>${[0,1,2,3,4,5].map(q=>{const a=q*Math.PI/3;return`<rect x="${cx+Math.cos(a)*R*.28-5}" y="${cy+Math.sin(a)*R*.28-5}" width="10" height="10" fill="#c9a24a" transform="rotate(${q*60} ${cx+Math.cos(a)*R*.28} ${cy+Math.sin(a)*R*.28})"/>`}).join('')}</g>`});
    nodes.forEach(([x,y],i)=>{s+=`<circle id="rgs${i}" cx="${x}" cy="${y}" r="15" fill="#1a1008" stroke="${RGC[col[i]]}" stroke-width="4"/>`});
    s+='<g id="rgt"></g>';
    el.innerHTML=`<div class="bk" style="gap:8px"><svg class="board" style="flex:1;min-height:0" viewBox="${mnx-pad} ${mny-pad} ${mxx-mnx+pad*2} ${mxy-mny+pad*2}" preserveAspectRatio="xMidYMid meet">${s}</svg>
      <div class="nxpad">${rings.map((_,i)=>`<button data-r="${i}" data-d="-1">↺ ${rings.length===2?['上','下'][i]:['上','中','下'][i]}</button><button data-r="${i}" data-d="1">${rings.length===2?['上','下'][i]:['上','中','下'][i]} ↻</button>`).join('')}</div></div>`;
    const svg=el.querySelector('svg'),gT=svg.querySelector('#rgt');
    gT.innerHTML=nodes.map((_,t)=>`<g id="rgb${t}" style="transition:transform .13s linear"><circle r="11.5" fill="${RGC[tcol[t]]}" stroke="#1a0e04" stroke-width="2"/><circle r="11.5" fill="url(#rgb)"/></g>`).join('');
    const kAng=rings.map(()=>0);
    function draw(){tok.forEach((t,i)=>{const [x,y]=nodes[i];svg.querySelector('#rgb'+t).setAttribute('transform',`translate(${x} ${y})`);svg.querySelector('#rgs'+i).setAttribute('fill',tcol[t]===col[i]?shade(RGC[col[i]],-.55):'#1a1008')});
      const ok=tok.filter((t,i)=>tcol[t]===col[i]).length;ui.moves(moves);ui.tip(n===0?'沿著轉盤畫圈轉動，把珠子轉回同色底座':`已歸位 ${ok} / ${nodes.length}`)}
    function turn(ri,dir,user){if(won)return;rot(ri,dir);push(ri,dir);if(user)moves++;kAng[ri]+=dir*360/M;svg.querySelector('#rgk'+ri).setAttribute('transform',`rotate(${kAng[ri]} ${cs[ri][0]} ${cs[ri][1]})`);beep(500+ri*120+(dir>0?40:0),.035);draw();
      if(solved()){won=true;winFx();JOY.pop('全部歸位！','#b388ff');setTimeout(()=>ui.win(hints?2:3,`轉了 ${moves} 格`),500)}}
    el.querySelector('.nxpad').onclick=e=>{const b=e.target.closest('button');if(!b)return;turn(+b.dataset.r,+b.dataset.d,true)};
    let drag=null;
    svg.addEventListener('pointerdown',e=>{if(won)return;const p=svgPt(svg,e);let bi=-1,bd=48;cs.forEach(([cx,cy],i)=>{const d=Math.abs(Math.hypot(p.x-cx,p.y-cy)-R);if(d<bd){bd=d;bi=i}});
      if(bi<0)return;e.preventDefault();drag={ri:bi,a:Math.atan2(p.y-cs[bi][1],p.x-cs[bi][0]),acc:0};try{svg.setPointerCapture(e.pointerId)}catch(_){}});
    svg.addEventListener('pointermove',e=>{if(!drag)return;const p=svgPt(svg,e),[cx,cy]=cs[drag.ri],a=Math.atan2(p.y-cy,p.x-cx);let da=a-drag.a;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;drag.a=a;drag.acc+=da;
      const st=2*Math.PI/M;while(drag.acc>st*.6){drag.acc-=st;turn(drag.ri,1,true)}while(drag.acc<-st*.6){drag.acc+=st;turn(drag.ri,-1,true)}});
    const up=()=>{drag=null};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
    draw();const X3=GX6.ring(el,svg,()=>({nodes,rings,cs,R,M,col,tcol,tok,kAng,won,drag:drag?drag.ri:-1}));
    const back=()=>{const t=stack[stack.length-1];if(!t)return false;turn(t[0],-t[1],false);return true};
    return{destroy(){X3&&X3.destroy()},
      undo(){if(won||!moves)return;back();moves--;draw()},
      hint(){if(won)return;hints++;let k=0;while(k<2&&!won&&back())k++;JOY.pop('倒轉兩格','#b388ff')},
      gift(){if(won)return'';let k=0;while(k<6&&!won&&back())k++;return`自動轉回 ${k} 格`},
      _B:()=>({back,get won(){return won},get left(){return stack.length}})};
  }};


/* ========== 立體飛塊（Tap Away 3D 類原創版）==========
   原作規則：一堆方塊組成立體形狀，每塊都畫著箭頭；點一塊它就沿箭頭方向飛走，
   前面被別的方塊擋住就飛不出去；手指拖曳可以 360 度轉動形狀，從各個角度找出能先飛的方塊。 */
const FLD=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const FLPAL=['#ffb3c1','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff','#ffc6ff'];
function flGen(n0){const n=hardN(n0);
  const dims=n<4?[2,2,2]:n<12?[3,2,3]:n<25?[3,3,3]:n<50?[4,3,4]:n<90?[4,4,4]:n<150?[5,4,5]:n<220?[5,5,5]:[6,5,6];
  for(let a=0;a<200;a++){const r=rng(n0*1777+a*91+3),[X,Y,Z]=dims;const key=(x,y,z)=>x+','+y+','+z;const cells=new Map();
    const shape=n<20?0:Math.floor(r()*4);
    for(let x=0;x<X;x++)for(let y=0;y<Y;y++)for(let z=0;z<Z;z++){const cx=x-(X-1)/2,cy=y-(Y-1)/2,cz=z-(Z-1)/2;let ok=true;
      if(shape===1)ok=cx*cx+cy*cy*1.2+cz*cz<=(Math.max(X,Z)/2+.3)**2;
      else if(shape===2)ok=Math.max(Math.abs(cx),Math.abs(cz))<=(Y-1-y)/2+.6;
      else if(shape===3)ok=r()>.12;
      if(ok)cells.set(key(x,y,z),{x,y,z})}
    const L=[...cells.values()];if(L.length<Math.min(8,X*Y*Z))continue;
    const placed=new Set(),rem=new Set(L.map(c=>key(c.x,c.y,c.z))),order=[];
    const ray=(c,d,set)=>{let x=c.x+d[0],y=c.y+d[1],z=c.z+d[2],hit=0;while(x>=-1&&y>=-1&&z>=-1&&x<=X&&y<=Y&&z<=Z){if(set.has(key(x,y,z)))hit++;x+=d[0];y+=d[1];z+=d[2]}return hit};
    let stuck=false;
    while(rem.size){const cand=[];rem.forEach(k=>{const c=cells.get(k);const fr=FLD.map((d,i)=>i).filter(i=>!ray(c,FLD[i],placed));if(fr.length)cand.push([c,fr])});
      if(!cand.length){stuck=true;break}
      const [c,fr]=pick(r,cand);const sc=fr.map(i=>[i,ray(c,FLD[i],rem)+r()*.8]);sc.sort((p,q)=>q[1]-p[1]);const di=r()<.75?sc[0][0]:pick(r,fr);
      c.d=di;const k=key(c.x,c.y,c.z);rem.delete(k);placed.add(k);order.push(c)}
    if(stuck)continue;
    order.reverse();L.forEach((c,i)=>c.col=FLPAL[(c.y*3+c.x+c.z*2)%FLPAL.length]);
    return{X,Y,Z,cells:L,order}}
  return null}
const fly={id:'fly',wing:'clockwork',name:'立體飛塊',color:'#9bf6ff',
  desc:'一堆小方塊疊成一個立體零件，每塊都畫著箭頭。點一下方塊，它就會往箭頭的方向飛走；如果那個方向前面還有別的方塊擋著，就會撞一下飛不出去。手指在空白處拖曳可以 360 度轉動零件，從不同角度找出可以先飛的方塊，全部飛光就過關。箭頭變成圓點，代表它是往你的方向飛。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#16243a"/><path d="M24 30L38 22L52 30L38 38Z" fill="#c4f4ff" stroke="#16243a" stroke-width="2"/><path d="M24 30V46L38 54V38Z" fill="#7ac8e0" stroke="#16243a" stroke-width="2"/><path d="M52 30V46L38 54V38Z" fill="#5aa8c8" stroke="#16243a" stroke-width="2"/><path d="M33 30h10l-3-3M43 30l-3 3" stroke="#16243a" stroke-width="2" fill="none"/><path d="M58 18l6-4M60 22l6 0" stroke="#ffd23a" stroke-width="2.5" stroke-linecap="round"/>',
  start(n0,el,ui){const n=hardN(n0);const XA={};
    const G=flGen(n0)||flGen(n0+500),{X,Y,Z,cells,order}=G;const key=(x,y,z)=>x+','+y+','+z;
    const occ=new Map();cells.forEach(c=>occ.set(key(c.x,c.y,c.z),c));
    let yaw=.65,pitch=.5,miss=0,hints=0,ended=false,flying=[],bump=null,hl=null,taps=0;const total=cells.length;
    const SC=Math.min(70,330/Math.hypot(X,Y,Z)),CX=200;let CY=330;
    const rotP=(x,y,z)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const x1=x*cy+z*sy,z1=-x*sy+z*cy;const y1=y*cp-z1*sp,z2=y*cp*0+y*sp+z1*cp;return[x1,y1,z2]};
    const proj=(x,y,z)=>{const [a,b,c]=rotP(x,y,z);return[CX+a*SC,CY-b*SC,c]};
    const cpos=c=>[c.x-(X-1)/2,c.y-(Y-1)/2,c.z-(Z-1)/2];
    const free=c=>{const d=FLD[c.d];let x=c.x+d[0],y=c.y+d[1],z=c.z+d[2];while(x>=0&&y>=0&&z>=0&&x<X&&y<Y&&z<Z){const o=occ.get(key(x,y,z));if(o)return o;x+=d[0];y+=d[1];z+=d[2]}return null};
    /* 六個面：法向量與四個角 */
    const FACES=[[[1,0,0],[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]]],[[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]]],
      [[0,1,0],[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]]],[[0,-1,0],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]],
      [[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],[[0,0,-1],[[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,-.5,-.5]]]];
    let polys=[];
    function build(){polys=[];const list=[];occ.forEach(c=>{const p=cpos(c);let off=[0,0,0];if(bump&&bump.c===c){const k=Math.sin(bump.t/.25*Math.PI)*.22,d=FLD[c.d];off=[d[0]*k,d[1]*k,d[2]*k]}
        list.push([c,[p[0]+off[0],p[1]+off[1],p[2]+off[2]],1])});
      flying.forEach(f=>{const d=FLD[f.c.d],p=cpos(f.c),k=f.t*f.t*14;list.push([f.c,[p[0]+d[0]*k,p[1]+d[1]*k,p[2]+d[2]*k],Math.max(0,1-f.t*1.6)])});
      list.forEach(([c,p,al])=>{const dz=rotP(p[0],p[1],p[2])[2];FACES.forEach(([nm,cs],fi)=>{const nz=rotP(nm[0],nm[1],nm[2])[2];if(nz<=0.001)return;
          const pts=cs.map(q=>proj(p[0]+q[0],p[1]+q[1],p[2]+q[2]));polys.push({c,fi,nm,pts,z:dz+rotP(nm[0],nm[1],nm[2])[2]*.5,al,p,nz})})});
      polys.sort((a,b)=>a.z-b.z)}
    const inPoly=(x,y,P)=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(cr!==0){const sg=Math.sign(cr);if(s&&sg!==s)return false;s=sg}}return true};
    function tap(x,y){if(ended)return;build();for(let i=polys.length-1;i>=0;i--){const P=polys[i];if(P.al<1)continue;if(inPoly(x,y,P.pts)){hit(P.c);return}}}
    function hit(c){taps++;const b=free(c);hl=null;
      if(b){miss++;bump={c,t:0};beep(170,.12,'sine',.05);PX.txt(CX,CY-170,'被擋住了','#ff6f61',16);return}
      occ.delete(key(c.x,c.y,c.z));flying.push({c,t:0});beep(700+(total-occ.size)*6,.07,'triangle',.05);
      if(!occ.size){ended=true;setTimeout(()=>{JOY.pop('全部飛走！','#9bf6ff');A.end(ui,true,hints===0&&miss<=2?3:2,`點了 ${taps} 下・撞到 ${miss} 次`)},500)}}
    let drag=null;
    const A=arena(el,{tall:1,
      update(dt){CY=A.H/2+10;flying.forEach(f=>f.t+=dt);flying=flying.filter(f=>f.t<.75);if(bump){bump.t+=dt;if(bump.t>.25)bump=null}
        if(!drag&&A.t<1.2)yaw+=dt*.35;
        ui.moves(taps);ui.tip(n===0?'點方塊讓它沿箭頭飛走；拖曳空白處轉動':`剩 ${occ.size} 塊・撞到 ${miss} 次`)},
      draw(c){build();if(GX11.on()){GX11.fly(c,A,{x:XA,polys,proj,rotP,DR:FLD,SC,R:Math.hypot(X,Y,Z)/2,hl,bump,left:occ.size,total});PX.step(c,1/60);return}D.rr(c,0,0,400,640,0,'#101a2c');
        const L=[.4,.75,.5];const ln=Math.hypot(...L);
        polys.forEach(P=>{const [nx,ny,nz]=rotP(...P.nm);const li=.55+.45*Math.max(0,(nx*L[0]+ny*L[1]+nz*L[2])/ln);c.globalAlpha=P.al;
          c.beginPath();P.pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();
          const glow=hl===P.c&&Math.sin(A.t*10)>0;c.fillStyle=glow?'#fffbe0':shade(P.c.col,li>=.8?(li-.8):-(1-li)*.9);c.fill();c.lineWidth=2;c.strokeStyle='#1a2a44';c.stroke();
          /* 箭頭 */
          const d=FLD[P.c.d],dot=d[0]*P.nm[0]+d[1]*P.nm[1]+d[2]*P.nm[2];const [px,py,pz]=P.p;const fc=[px+P.nm[0]*.5,py+P.nm[1]*.5,pz+P.nm[2]*.5];
          const m=proj(...fc);c.strokeStyle='#1a2a44';c.fillStyle='#1a2a44';c.lineWidth=Math.max(1.5,SC*.07);c.lineCap='round';
          if(dot>.5){c.beginPath();c.arc(m[0],m[1],SC*.14*P.nz,0,7);c.fill()}
          else if(dot<-.5){const s=SC*.1;c.beginPath();c.moveTo(m[0]-s,m[1]-s);c.lineTo(m[0]+s,m[1]+s);c.moveTo(m[0]+s,m[1]-s);c.lineTo(m[0]-s,m[1]+s);c.stroke()}
          else{const a=proj(fc[0]-d[0]*.28,fc[1]-d[1]*.28,fc[2]-d[2]*.28),b=proj(fc[0]+d[0]*.3,fc[1]+d[1]*.3,fc[2]+d[2]*.3);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
            const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),hs=Math.hypot(b[0]-a[0],b[1]-a[1])*.45;c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(b[0]-Math.cos(ang-.6)*hs,b[1]-Math.sin(ang-.6)*hs);c.lineTo(b[0]-Math.cos(ang+.6)*hs,b[1]-Math.sin(ang+.6)*hs);c.closePath();c.fill()}
          c.globalAlpha=1});
        D.bar(c,60,A.H-34,280,10,1-occ.size/total,'#9bf6ff');D.tx(c,`${total-occ.size} / ${total}`,200,A.H-14,12,'#cfe8ff');
        PX.step(c,1/60)},
      down(x,y){drag={x,y,sx:x,sy:y,mv:false}},
      move(x,y){if(!drag)return;const dx=x-drag.x,dy=y-drag.y;if(Math.hypot(x-drag.sx,y-drag.sy)>8)drag.mv=true;if(drag.mv){yaw+=dx*.011;pitch=clamp(pitch-dy*.011,-1.45,1.45)}drag.x=x;drag.y=y},
      up(x,y){if(drag&&!drag.mv)tap(x,y);drag=null}});
    const nextFree=()=>order.find(c=>occ.has(key(c.x,c.y,c.z))&&!free(c));
    return{destroy(){A.stop()},
      hint(){if(ended)return;const c=nextFree();if(!c)return;hints++;hl=c;JOY.pop('發光的那塊可以飛','#9bf6ff')},
      gift(){if(ended)return'';let k=0;while(k<3){const c=nextFree();if(!c||ended)break;hit(c);k++}return k?`幫你點走 ${k} 塊`:''},
      _B:()=>({nextFree,hit,get ended(){return ended},left:()=>occ.size})};
  }};


/* ========== 滾珠鋪路（Roll the Ball 滑塊接路玩法原創版）==========
   原作規則：盤面上有一個空格，把旁邊的軌道板滑進空格，接出一條從起點到終點的路讓珠子滾過去；
   有鉚釘的板子不能動；路上若經過星星板可以拿星星。 */
const RLM={N:1,E:2,S:4,W:8},RDX=[0,1,0,-1],RDY=[-1,0,1,0],RBIT=[1,2,4,8];
function roGen(n0){const n=hardN(n0);
  const N=n<5?4:n<40?5:n<160?6:7;const NE=n<70?1:2;
  for(let a=0;a<2000;a++){const r=rng(n0*2203+a*57+9);const T=new Array(N*N).fill(null);
    const s=Math.floor(r()*N*N);const p=[s],used=new Set([s]);const want=Math.min(N*N-NE-2,Math.floor(N*(n<10?1:1.3)+r()*N*(n<60?.8:1.4)));
    while(p.length<want){const c=p[p.length-1],x=c%N,y=Math.floor(c/N);const o=[0,1,2,3].map(d=>[d,x+RDX[d],y+RDY[d]]).filter(([d,X,Y])=>X>=0&&Y>=0&&X<N&&Y<N&&!used.has(Y*N+X));
      if(!o.length)break;const [d,X,Y]=pick(r,o);p.push(Y*N+X);used.add(Y*N+X)}
    if(p.length<Math.min(want,N+1))continue;
    const dirTo=(a2,b)=>{const dx=b%N-a2%N,dy=Math.floor(b/N)-Math.floor(a2/N);return dx===1?1:dx===-1?3:dy===1?2:0};
    p.forEach((c,i)=>{let m=0;if(i>0)m|=RBIT[dirTo(c,p[i-1])];if(i<p.length-1)m|=RBIT[dirTo(c,p[i+1])];T[c]={m,fix:i===0||i===p.length-1,st:i===0,en:i===p.length-1}});
    const inner=p.slice(1,-1);if(n>=10){const k=Math.floor(inner.length*(.08+Math.min(.18,n/900)));shuffle(r,inner.slice()).slice(0,k).forEach(c=>T[c].fix=true)}
    const st=shuffle(r,inner.slice()).slice(0,Math.min(3,inner.length));st.forEach(c=>T[c].star=1);
    const rest=[];for(let i=0;i<N*N;i++)if(!T[i])rest.push(i);if(rest.length<NE)continue;shuffle(r,rest);
    const empt=rest.slice(0,NE);const MS=[5,10,3,6,12,9];
    rest.slice(NE).forEach(c=>{T[c]=r()<(n<20?.05:.14)?{m:0,fix:true,rock:1}:{m:pick(r,MS)}});
    empt.forEach(c=>T[c]=null);
    const sol=T.map(t=>t&&{...t});
    /* 打亂：只在可動的板子之間滑動，保證能還原 */
    const stack=[];const S=Math.min(140,12+Math.floor(n*.7));let last=-1,ok=0;
    for(let k=0;k<S*6&&ok<S;k++){const em=[];T.forEach((t,i)=>{if(!t)em.push(i)});const e=pick(r,em),x=e%N,y=Math.floor(e/N);
      const o=[0,1,2,3].map(d=>[x+RDX[d],y+RDY[d]]).filter(([X,Y])=>X>=0&&Y>=0&&X<N&&Y<N).map(([X,Y])=>Y*N+X).filter(j=>T[j]&&!T[j].fix&&j!==last);
      if(!o.length)continue;const j=pick(r,o);T[e]=T[j];T[j]=null;stack.push([j,e]);last=e;ok++}
    if(ok<Math.min(S,6))continue;
    if(roSolved(N,T))continue;
    return{N,T,stack,sol,path:p}}
  return null}
function roTrace(N,T){const s=T.findIndex(t=>t&&t.st);if(s<0)return null;const path=[s];let c=s,d=[0,1,2,3].find(k=>T[s].m&RBIT[k]);
  for(let g=0;g<N*N+2;g++){const x=c%N+RDX[d],y=Math.floor(c/N)+RDY[d];if(x<0||y<0||x>=N||y>=N)return{path,ok:false};const j=y*N+x,t=T[j],back=(d+2)%4;
    if(!t||!(t.m&RBIT[back]))return{path,ok:false};path.push(j);if(t.en)return{path,ok:true};const nd=[0,1,2,3].find(k=>k!==back&&(t.m&RBIT[k]));if(nd===undefined)return{path,ok:false};c=j;d=nd}
  return{path,ok:false}}
const roSolved=(N,T)=>{const t=roTrace(N,T);return t&&t.ok};
const roll={id:'roll',wing:'clockwork',name:'滾珠鋪路',color:'#ffd27a',
  desc:'盤面上有空格，點一下空格旁邊的軌道板（或往空格方向滑）就能把它推進空格。把板子排好，接出一條從鋼珠起點到終點洞口的完整軌道，鋼珠就會滾過去過關。釘著鉚釘的板子和石頭不能動。軌道經過全部的星星板可以拿到三顆星。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#3a2410"/><rect x="11" y="11" width="17" height="17" rx="3" fill="#c98a4a"/><rect x="30" y="11" width="17" height="17" rx="3" fill="#c98a4a"/><rect x="49" y="11" width="17" height="17" rx="3" fill="#2a1608"/><rect x="11" y="30" width="17" height="17" rx="3" fill="#c98a4a"/><rect x="30" y="30" width="17" height="17" rx="3" fill="#c98a4a"/><rect x="49" y="30" width="17" height="17" rx="3" fill="#c98a4a"/><path d="M19.5 19.5H38.5V38.5H57" stroke="#6a3a10" stroke-width="6" fill="none"/><circle cx="19.5" cy="19.5" r="5" fill="#e8f0ff" stroke="#2a1608" stroke-width="1.5"/><circle cx="57" cy="38.5" r="5" fill="#1a0e04" stroke="#ffd27a" stroke-width="2"/>',
  start(n0,el,ui){const n=hardN(n0);
    const G=roGen(n0)||roGen(n0+999),{N}=G;let T=G.T.map(t=>t&&{...t,id:Math.random().toString(36).slice(2,8)}),stack=G.stack.slice(),moves=0,hints=0,won=false,umoves=[];
    const Z=72,nStar=T.filter(t=>t&&t.star).length;
    const groove=(m,cx,cy,w,c)=>[0,1,2,3].filter(d=>m&RBIT[d]).map(d=>`<path d="M${cx} ${cy}L${cx+RDX[d]*Z/2} ${cy+RDY[d]*Z/2}" stroke="${c}" stroke-width="${w}" stroke-linecap="${'round'}"/>`).join('');
    const tileSvg=t=>{const h=Z/2-3;let s=`<rect x="${-h}" y="${-h}" width="${2*h}" height="${2*h}" rx="9" fill="${t.rock?'#6a6058':t.fix?'#a8743c':'#d49a5a'}" stroke="#2a1608" stroke-width="2.5"/>`;
      if(t.rock)return s+`<path d="M-18 10L-10 -14L8 -18L18 4L6 16Z" fill="#8a8078" stroke="#3a3028" stroke-width="2"/>`;
      s+=`<rect x="${-h+3}" y="${-h+3}" width="${2*h-6}" height="${2*h-6}" rx="7" fill="none" stroke="#ffffff30" stroke-width="2"/>`;
      s+=groove(t.m,0,0,22,'#5a3010')+groove(t.m,0,0,14,'#2a1608')+groove(t.m,0,0,3,'#7a4a20');
      if(t.fix)[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>s+=`<circle cx="${a*(h-7)}" cy="${b*(h-7)}" r="4" fill="#ffd27a" stroke="#5a3010" stroke-width="1.5"/>`);
      if(t.star)s+=`<path transform="translate(${t.m&2?-14:14} ${t.m&4?-14:14}) scale(.55)" d="M0 -16L5 -5L16 -5L7 2L10 14L0 7L-10 14L-7 2L-16 -5L-5 -5Z" fill="#ffd23a" stroke="#6a3a08" stroke-width="2.5"/>`;
      if(t.st)s+=`<circle r="13" fill="url(#roB)" stroke="#2a3a5a" stroke-width="2"/>`;
      if(t.en)s+=`<circle r="15" fill="#0a0604" stroke="#ffd27a" stroke-width="4"/><circle r="6" fill="#ffd27a" opacity=".4"/>`;
      return s};
    el.innerHTML=`<div class="bk"><svg class="board" viewBox="-8 -8 ${N*Z+16} ${N*Z+16}" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="roB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#c8d4e8"/><stop offset="1" stop-color="#5a6a8a"/></radialGradient></defs>
      <rect x="-8" y="-8" width="${N*Z+16}" height="${N*Z+16}" rx="14" fill="#2a1608"/>${Array.from({length:N*N},(_,i)=>`<rect x="${i%N*Z+3}" y="${Math.floor(i/N)*Z+3}" width="${Z-6}" height="${Z-6}" rx="9" fill="#1a0c04"/>`).join('')}<g id="rot"></g><g id="rob"></g></svg></div>`;
    const svg=el.querySelector('svg'),gT=svg.querySelector('#rot'),gB=svg.querySelector('#rob');
    const els=new Map();T.forEach(t=>{if(!t)return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=tileSvg(t);g.style.transition='transform .14s ease-out';gT.appendChild(g);els.set(t.id,g)});
    function draw(){T.forEach((t,i)=>{if(!t)return;els.get(t.id).setAttribute('transform',`translate(${i%N*Z+Z/2} ${Math.floor(i/N)*Z+Z/2})`)});
      const tr=roTrace(N,T);const ns=tr?tr.path.filter(i=>T[i].star).length:0;ui.moves(moves);
      ui.tip(n===0?'點空格旁邊的板子把它推過去，接出鋼珠到洞口的軌道':`已接上 ${tr?tr.path.length-1:0} 段・星星 ${ns} / ${nStar}`);return tr}
    function slide(j,e,user){T[e]=T[j];T[j]=null;const t=stack[stack.length-1];if(t&&t[0]===e&&t[1]===j)stack.pop();else stack.push([j,e]);if(user){moves++;umoves.push([j,e])}beep(420+(e%7)*30,.04);
      const tr=draw();if(tr&&tr.ok&&!won){won=true;rollBall(tr.path)}}
    function rollBall(path){const ns=path.filter(i=>T[i].star).length;let k=0;gT.querySelector('circle[fill="url(#roB)"]')?.setAttribute('opacity','0');
      const P=i=>[i%N*Z+Z/2,Math.floor(i/N)*Z+Z/2];const step=()=>{if(k>=path.length){winFx();JOY.pop(ns===nStar?'滿星通關！':'鋼珠到站！','#ffd27a');setTimeout(()=>ui.win(ns===nStar&&!hints?3:2,`推了 ${moves} 次・星星 ${ns}/${nStar}`),400);return}
        const [x,y]=P(path[k]);gB.innerHTML=`<circle cx="${x}" cy="${y}" r="13" fill="url(#roB)" stroke="#2a3a5a" stroke-width="2" style="transition:all .12s linear"/>`;if(T[path[k]].star){beep(1200,.06);JOY.sparkAt(svg,x,y,'#ffd23a')}else beep(600+k*10,.02);k++;setTimeout(step,120)};step()}
    const adjE=j=>{const x=j%N,y=Math.floor(j/N);return[0,1,2,3].map(d=>[d,x+RDX[d],y+RDY[d]]).filter(([d,X,Y])=>X>=0&&Y>=0&&X<N&&Y<N&&!T[Y*N+X]).map(([d,X,Y])=>[d,Y*N+X])};
    let dn=null;
    svg.addEventListener('pointerdown',e=>{if(won)return;const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);if(x<0||y<0||x>=N||y>=N)return;e.preventDefault();dn={j:y*N+x,x:v.x,y:v.y}});
    const up=e=>{if(!dn||won)return;const d0=dn;dn=null;const t=T[d0.j];if(!t)return;if(t.fix){beep(160,.08);JOY.pop(t.rock?'石頭推不動':'有鉚釘，不能動','#ff9f43');return}
      const v=svgPt(svg,e),dx=v.x-d0.x,dy=v.y-d0.y;const E=adjE(d0.j);if(!E.length){beep(200,.05);return}
      let pickE=E[0];if(Math.hypot(dx,dy)>12){const d=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);pickE=E.find(q=>q[0]===d)||null;if(!pickE)return}
      slide(d0.j,pickE[1],true)};
    svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',()=>dn=null);
    draw();const X3=GX6.track(el,svg,()=>{const q=gB.querySelector('circle'),tr=roTrace(N,T);return{N,T,path:tr?tr.path:[],ball:q?[+q.getAttribute('cx'),+q.getAttribute('cy')]:null}});
    const back=()=>{const t=stack[stack.length-1];if(!t)return false;slide(t[1],t[0],false);return true};
    return{destroy(){X3&&X3.destroy()},
      undo(){if(won||!umoves.length)return;const [j,e]=umoves.pop();if(T[e]&&!T[j]){T[j]=T[e];T[e]=null;const t=stack[stack.length-1];if(t&&t[0]===j&&t[1]===e)stack.pop();else stack.push([e,j]);beep(380);draw()}},
      hint(){if(won)return;hints++;let k=0;while(k<2&&!won&&back())k++;},
      gift(){if(won)return'';let k=0;while(k<5&&!won&&back())k++;return`自動推好 ${k} 塊`},
      _B:()=>({back,get won(){return won}})};
  }};


/* ========== 地鐵線規劃（Mini Metro 類路網經營玩法原創版）==========
   原作規則：城市不斷冒出圓形、三角、方形等車站，乘客頭上的形狀是要去的那種站；
   玩家拉路線連接車站，列車自動來回載客，可轉乘；每週可領一項資源（新路線、列車、車廂、隧道、轉運站）；
   河流要用隧道才能跨過；任何車站擠爆太久就結束。 */
const MTC=['#ff5a5a','#ffd23a','#4c8dff','#5ad06a','#b06ae8','#ff9a2a','#4cd6d6'];
function mtShape(c,x,y,s,k,fill,stroke,lw){c.beginPath();
  if(k===0)c.arc(x,y,s,0,7);
  else if(k===1){c.moveTo(x,y-s*1.15);c.lineTo(x+s*1.05,y+s*.75);c.lineTo(x-s*1.05,y+s*.75);c.closePath()}
  else if(k===2)c.rect(x-s*.9,y-s*.9,s*1.8,s*1.8);
  else if(k===3){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.5:s*1.15;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath()}
  else if(k===4){c.moveTo(x,y-s*1.15);c.lineTo(x+s,y);c.lineTo(x,y+s*1.15);c.lineTo(x-s,y);c.closePath()}
  else{const w=s*.38;c.moveTo(x-w,y-s);c.lineTo(x+w,y-s);c.lineTo(x+w,y-w);c.lineTo(x+s,y-w);c.lineTo(x+s,y+w);c.lineTo(x+w,y+w);c.lineTo(x+w,y+s);c.lineTo(x-w,y+s);c.lineTo(x-w,y+w);c.lineTo(x-s,y+w);c.lineTo(x-s,y-w);c.lineTo(x-w,y-w);c.closePath()}
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||2;c.strokeStyle=stroke;c.stroke()}}
const mtSegX=(a,b,c,d)=>{const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)};
const metro={id:'metro',wing:'clockwork',cat:'act',name:'地鐵線規劃',color:'#4cd6d6',
  desc:'城市裡會一直冒出新車站，乘客頭上的形狀就是他要去的那種站。從車站按住拖到別的車站就能拉出一條路線，列車會自動來回載客，也會在共用車站轉乘。從路線的頭尾車站再拖出去可以延長，往回拖一站可以縮短；點下方已選取的路線鈕會清除那條線。每週可以領一項獎勵。任何車站擠太多人太久就輸了，載滿目標人數過關。過河要用隧道。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1a2430"/><path d="M8 44Q38 36 68 46V54Q38 44 8 52Z" fill="#2a5a8a"/><path d="M18 20L38 34L58 22" stroke="#ff5a5a" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M38 34V58" stroke="#ffd23a" stroke-width="5"/><circle cx="18" cy="20" r="6" fill="#fff" stroke="#1a2430" stroke-width="3"/><path d="M38 27L45 39H31Z" fill="#fff" stroke="#1a2430" stroke-width="3" stroke-linejoin="round"/><rect x="52" y="16" width="12" height="12" fill="#fff" stroke="#1a2430" stroke-width="3"/><circle cx="38" cy="58" r="5" fill="#fff" stroke="#1a2430" stroke-width="3"/>',
  start(n,el,ui){const XA={};
    const fc=FREE.run('metro');if(fc)n=fc.v;const r=rng(n*6151+23+(fc?fc.sd:0)),GOAL=fc?1e9:Math.min(260,30+Math.floor(n*1.1)),WEEK=38;
    const shapesAll=[0,1,2].concat(n>=12?[3]:[]).concat(n>=35?[4]:[]).concat(n>=70?[5]:[]);
    const st=[],lines=[],trains=[];let H=640,delivered=0,ended=false,t=0,week=0,nextSt=0,nextP=1.5,choosing=null,maxOver=0,hints=0,sel=-1,drag=null,msgT=0,msg='';
    let maxLines=n<25?3:2,tunnels=n>=10?2:0,river=null;
    const SPD=62,CAP0=6;let cap=CAP0,spare=0;
    if(n>=10){const y0=180+r()*220,amp=20+r()*25,ph=r()*6;river=[];river.k=[y0,amp,ph];for(let x=-10;x<=410;x+=20)river.push([x,y0+Math.sin(x/70+ph)*amp])}
    const onRiver=(x,y)=>river&&river.some((p,i)=>i&&Math.abs(y-(river[i-1][1]+p[1])/2)<26&&x>=river[i-1][0]&&x<=p[0]);
    const crosses=(a,b)=>river?river.some((p,i)=>i&&mtSegX([a.x,a.y],[b.x,b.y],river[i-1],p)):false;
    const tunUsed=()=>{let k=0;lines.forEach(L=>{for(let i=1;i<L.s.length;i++)if(crosses(st[L.s[i-1]],st[L.s[i]]))k++;if(L.loop&&L.s.length>2&&crosses(st[L.s[L.s.length-1]],st[L.s[0]]))k++});return k};
    function addStation(shape){for(let a=0;a<300;a++){const x=36+r()*328,y=96+r()*(H-230);if(onRiver(x,y))continue;if(st.some(s=>Math.hypot(s.x-x,s.y-y)<(a<200?78:58)))continue;
        st.push({x,y,k:shape,q:[],over:0,cap:6,born:t});return true}return false}
    [0,1,2].forEach(k=>addStation(k));
    let dist=[];
    function recalc(){const N=st.length,adj=st.map(()=>new Set());lines.forEach(L=>{for(let i=1;i<L.s.length;i++){adj[L.s[i-1]].add(L.s[i]);adj[L.s[i]].add(L.s[i-1])}if(L.loop&&L.s.length>2){adj[L.s[0]].add(L.s[L.s.length-1]);adj[L.s[L.s.length-1]].add(L.s[0])}});
      dist=st.map(()=>[]);shapesAll.forEach(k=>{const d=new Array(N).fill(1e9),q=[];st.forEach((s,i)=>{if(s.k===k){d[i]=0;q.push(i)}});while(q.length){const u=q.shift();adj[u].forEach(v=>{if(d[v]>d[u]+1){d[v]=d[u]+1;q.push(v)}})}d.forEach((v,i)=>dist[i][k]=v)})}
    recalc();
    const freeLine=()=>{for(let i=0;i<maxLines;i++)if(!lines[i]||!lines[i].s.length)return i;return-1};
    function newLine(i,s0){lines[i]={s:[s0],c:MTC[i],loop:false};}
    function ensureTrain(li){const L=lines[li];if(L.s.length<2)return;if(!trains.some(tr=>tr.li===li))trains.push({li,at:0,dir:1,t:0,stop:.4,pax:[],cap})}
    function clearLine(li){const L=lines[li];if(!L)return;trains.filter(tr=>tr.li===li).forEach(tr=>{const s=st[L.s[Math.min(tr.at,L.s.length-1)]];if(s)s.q.push(...tr.pax);spare+=0});
      for(let i=trains.length-1;i>=0;i--)if(trains[i].li===li){if(i>0||true)spare+=trains[i].extra?1:0;trains.splice(i,1)}lines[li]={s:[],c:MTC[li],loop:false};recalc();beep(300,.1)}
    const segLen=(a,b)=>Math.hypot(st[a].x-st[b].x,st[a].y-st[b].y)||1;
    function nextIdx(L,at,dir){const m=L.s.length;if(L.loop)return(at+dir+m)%m;let d=dir;if(at+d<0||at+d>=m)d=-d;return at+d}
    function arrive(tr){const L=lines[tr.li],sid=L.s[tr.at],s=st[sid];let ex=0;
      if(!L.loop){if(tr.at===0)tr.dir=1;else if(tr.at===L.s.length-1)tr.dir=-1}
      const nid=L.s[nextIdx(L,tr.at,tr.dir)];
      for(let i=tr.pax.length-1;i>=0;i--){const p=tr.pax[i];if(p===s.k){tr.pax.splice(i,1);delivered++;ex++;PX.txt(s.x,s.y-18,'+1','#7ae582',13)}
        else if(!(dist[nid][p]<dist[sid][p])&&dist[sid][p]<1e9){tr.pax.splice(i,1);s.q.push(p);ex++}}
      for(let i=0;i<s.q.length&&tr.pax.length<tr.cap;i++){const p=s.q[i];if(dist[nid][p]<dist[sid][p]){tr.pax.push(p);s.q.splice(i,1);i--;ex++}}
      tr.stop=.3+ex*.1;if(ex)beep(640+Math.random()*80,.03,'sine',.03)}
    function stepTrains(dt){trains.forEach(tr=>{const L=lines[tr.li];if(!L||L.s.length<2)return;if(tr.at>=L.s.length)tr.at=L.s.length-1;
      if(tr.stop>0){tr.stop-=dt;return}const ni=nextIdx(L,tr.at,tr.dir);if(!L.loop&&((tr.at===0&&tr.dir<0)||(tr.at===L.s.length-1&&tr.dir>0)))tr.dir=-tr.dir;
      tr.t+=SPD*dt/segLen(L.s[tr.at],L.s[nextIdx(L,tr.at,tr.dir)]);if(tr.t>=1){tr.t=0;tr.at=nextIdx(L,tr.at,tr.dir);arrive(tr)}})}
    const trPos=tr=>{const L=lines[tr.li],a=st[L.s[tr.at]],b=st[L.s[nextIdx(L,tr.at,tr.dir)]];if(!a||!b)return[0,0,0];return[a.x+(b.x-a.x)*tr.t,a.y+(b.y-a.y)*tr.t,Math.atan2(b.y-a.y,b.x-a.x)]};
    const REW=[['line','新路線','多一條可以用的路線'],['train','火車頭','最忙的路線多一列車'],['car','車廂','所有列車載客量 +2'],['tunnel','隧道 ×2','可以多跨兩次河'],['hub','轉運站','最擠的車站容量加倍']];
    function offer(){const pool=REW.filter(w=>w[0]!=='tunnel'||river).filter(w=>w[0]!=='line'||maxLines<MTC.length);const a=shuffle(r,pool.slice()).slice(0,2);choosing=a;beep(880,.12)}
    function take(w){const k=w[0];if(k==='line')maxLines++;else if(k==='tunnel')tunnels+=2;else if(k==='car'){cap+=2;trains.forEach(tr=>tr.cap+=2)}
      else if(k==='train'){let best=-1,bw=-1;lines.forEach((L,i)=>{if(!L||L.s.length<2)return;const w2=L.s.reduce((s2,id)=>s2+st[id].q.length,0);if(w2>bw){bw=w2;best=i}});if(best>=0){const L=lines[best];trains.push({li:best,at:L.s.length-1,dir:-1,t:0,stop:.5,pax:[],cap,extra:1})}else spare++}
      else if(k==='hub'){const s=st.slice().sort((a,b)=>b.q.length-a.q.length)[0];if(s){s.cap=12;s.hub=1}}
      JOY.pop(w[1],'#4cd6d6');choosing=null}
    const nearSt=(x,y,R=24)=>{let bi=-1,bd=R;st.forEach((s,i)=>{const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;bi=i}});return bi};
    const say=(m)=>{msg=m;msgT=2.2};
    const A=arena(el,{tall:1,
      update(dt){H=A.H;if(ended)return;msgT=Math.max(0,msgT-dt);if(choosing)return;
        t+=dt;const wk=Math.floor(t/WEEK);if(wk>week){week=wk;offer()}
        nextSt-=dt;const maxS=fc?Math.min(18,8+week):Math.min(18,7+Math.floor(n/8));if(nextSt<=0&&st.length<maxS){nextSt=Math.max(6,14-n*.02)-Math.min(4,t/60);
          const pool=st.length<6?[0,0,1,1,2]:[0,0,0,1,1,2,2].concat(shapesAll.filter(k=>k>2));let k=pick(r,pool);if(k>2&&st.some(s=>s.k===k))k=pick(r,[0,1,2]);if(addStation(k)){recalc();beep(520,.08)}}
        nextP-=dt;if(nextP<=0){nextP=Math.max(.35,(1.9-n*.004)*3/Math.max(3,st.length)*1.6-Math.min(.5,t/400));const s=pick(r,st);const present=[...new Set(st.map(q=>q.k))].filter(k=>k!==s.k);if(present.length)s.q.push(pick(r,present))}
        stepTrains(dt);
        st.forEach(s=>{if(s.q.length>s.cap){s.over+=dt;if(s.over>16&&!ended){ended=true;JOY.pop('車站擠爆了！','#ff6f61');if(fc){fc.sc=[delivered,week+1];A.end(ui,delivered>=60,delivered>=300?3:delivered>=150?2:1,`撐到第 ${week+1} 週，載了 ${delivered} 位乘客`,'車站擠爆了');return}A.end(ui,false,0,`載了 ${delivered} 位乘客，目標 ${GOAL}`,'車站擠爆了')}}else s.over=Math.max(0,s.over-dt*.6);maxOver=Math.max(maxOver,s.over/16)});
        if(!ended&&delivered>=GOAL){ended=true;JOY.pop('通勤順暢！','#4cd6d6');A.end(ui,true,maxOver<.6&&!hints?3:2,`第 ${week+1} 週載滿 ${delivered} 位乘客`)}
        ui.tip(n===0?'從車站按住拖到另一個車站拉路線':fc?`載客 ${delivered}，這座城市的紀錄 ${fc.rec}`:`載客 ${delivered} / ${GOAL}`)},
      draw(c){if(GX11.on()){GX11.metro(c,A,{x:XA,n,st,lines,trains,river,sel,drag,crosses,trPos,maxLines,MTC,t,hints,delivered,GOAL,week,WEEK,tun:tunnels-tunUsed(),msg,msgT,choosing});PX.step(c,1/60);return}D.rr(c,0,0,400,640,0,'#18202a');c.fillStyle='#1e2834';c.fillRect(0,0,400,H);
        c.strokeStyle='#ffffff08';c.lineWidth=1;for(let x=0;x<400;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(400,y);c.stroke()}
        if(river){c.beginPath();river.forEach((p,i)=>i?c.lineTo(p[0],p[1]-22):c.moveTo(p[0],p[1]-22));for(let i=river.length-1;i>=0;i--)c.lineTo(river[i][0],river[i][1]+22);c.closePath();c.fillStyle='#24507a';c.fill();
          c.strokeStyle='#3a6a9a';c.lineWidth=2;c.beginPath();river.forEach((p,i)=>i?c.lineTo(p[0],p[1]+Math.sin(i+t*2)*3):c.moveTo(p[0],p[1]));c.stroke()}
        lines.forEach((L,li)=>{if(!L||L.s.length<2)return;c.lineCap='round';c.lineJoin='round';const off=(li-1)*3;
          const pts=L.s.map(i=>[st[i].x+off,st[i].y+off]);if(L.loop)pts.push(pts[0]);
          c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=sel===li?9:7;c.strokeStyle=L.c;c.stroke();
          for(let i=1;i<pts.length;i++){const a=L.s[i-1],b=L.s[i%L.s.length];if(crosses(st[a],st[b])){c.save();c.setLineDash([3,6]);c.lineWidth=3;c.strokeStyle='#ffffffaa';c.beginPath();c.moveTo(pts[i-1][0],pts[i-1][1]);c.lineTo(pts[i][0],pts[i][1]);c.stroke();c.restore()}}
          if(!L.loop)[0,L.s.length-1].forEach((k,q)=>{const a=st[L.s[k]],b=st[L.s[q?k-1:1]],ang=Math.atan2(a.y-b.y,a.x-b.x);const ex=a.x+Math.cos(ang)*22+off,ey=a.y+Math.sin(ang)*22+off;
            c.beginPath();c.moveTo(a.x+off,a.y+off);c.lineTo(ex,ey);c.lineWidth=7;c.strokeStyle=L.c;c.stroke();c.beginPath();c.moveTo(ex-Math.sin(ang)*9,ey+Math.cos(ang)*9);c.lineTo(ex+Math.sin(ang)*9,ey-Math.cos(ang)*9);c.stroke()})});
        if(drag&&drag.li>=0){const L=lines[drag.li],e=st[drag.end?L.s[L.s.length-1]:L.s[0]];if(e){c.setLineDash([6,6]);D.ln(c,e.x,e.y,drag.x,drag.y,6,L.c+'aa');c.setLineDash([])}}
        trains.forEach(tr=>{const L=lines[tr.li];if(!L||L.s.length<2)return;const [x,y,a]=trPos(tr);c.save();c.translate(x,y);c.rotate(a);D.rr(c,-15,-8,30,16,4,L.c);c.strokeStyle='#0a0e14';c.lineWidth=1.5;c.strokeRect(-15,-8,30,16);
          tr.pax.slice(0,8).forEach((p,i)=>mtShape(c,-10+(i%4)*6.5,-3.5+Math.floor(i/4)*7,2.4,p,'#fff'));c.restore()});
        st.forEach((s,i)=>{if(s.over>0){c.beginPath();c.arc(s.x,s.y,22,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,s.over/16));c.lineWidth=6;c.strokeStyle='#ff5a5a';c.stroke()}
          const born=Math.min(1,(t-s.born)/.4);mtShape(c,s.x,s.y,11*born*(s.hub?1.25:1),s.k,'#f4f4f4','#0a0e14',4);if(s.hub){c.beginPath();c.arc(s.x,s.y,17,0,7);c.lineWidth=2;c.strokeStyle='#fff';c.stroke()}
          if(hints&&s.warn){c.beginPath();c.arc(s.x,s.y,26+Math.sin(A.t*8)*3,0,7);c.lineWidth=2;c.strokeStyle='#ffd23a';c.stroke()}
          s.q.slice(0,14).forEach((p,k)=>mtShape(c,s.x+18+(k%7)*8,s.y-8+Math.floor(k/7)*9,3.2,p,s.q.length>s.cap?'#ff9a9a':'#cfd8e8'))});
        /* 上方資訊 */
        D.rr(c,10,8,380,30,12,'#0a0e14cc');D.tx(c,`🚇 ${delivered} / ${GOAL}`,24,23,14,'#fff','left');D.tx(c,`第 ${week+1} 週`,200,23,13,'#cfe8ff');
        D.bar(c,250,18,90,8,(t%WEEK)/WEEK,'#4cd6d6');if(river)D.tx(c,`隧道 ${tunnels-tunUsed()}`,376,23,12,'#9fd0ff','right');
        /* 下方路線鈕 */
        const by=H-44;for(let i=0;i<maxLines;i++){const x=200+(i-(maxLines-1)/2)*48,L=lines[i],used=L&&L.s.length>1;c.beginPath();c.arc(x,by,sel===i?17:14,0,7);c.fillStyle=used?MTC[i]:'#2a3440';c.fill();c.lineWidth=3;c.strokeStyle=used?'#fff':MTC[i];c.stroke();if(sel===i&&used)D.tx(c,'✕',x,by+1,13,'#0a0e14')}
        D.tx(c,sel>=0&&lines[sel]&&lines[sel].s.length>1?'再點一次清除這條線':'拖曳車站拉線・點路線鈕選取',200,H-14,11,'#cfd8e8aa');
        if(msgT>0){D.rr(c,40,H-110,320,34,12,'#0a0e14ee');D.tx(c,msg,200,H-93,13,'#ffd23a')}
        if(choosing){c.fillStyle='#000a';c.fillRect(0,0,400,H);D.tx(c,`第 ${week} 週結束・選一項獎勵`,200,H/2-110,18,'#fff');
          choosing.forEach((w,i)=>{const x=40+i*170,y=H/2-80;D.rr(c,x,y,150,150,18,'#2a3a50');c.lineWidth=2;c.strokeStyle='#4cd6d6';c.strokeRect(x+4,y+4,142,142);
            D.tx(c,{line:'🛤',train:'🚂',car:'🚃',tunnel:'🕳',hub:'🏛'}[w[0]],x+75,y+45,36,'#fff');D.tx(c,w[1],x+75,y+92,16,'#fff');D.tx(c,w[2],x+75,y+120,10.5,'#cfd8e8')})}
        PX.step(c,1/60)},
      down(x,y){if(ended)return;
        if(choosing){choosing.forEach((w,i)=>{const bx=40+i*170,by2=H/2-80;if(x>=bx&&x<=bx+150&&y>=by2&&y<=by2+150)take(w)});return}
        if(y>H-66){for(let i=0;i<maxLines;i++){const bx=200+(i-(maxLines-1)/2)*48;if(Math.hypot(x-bx,y-(H-44))<22){if(sel===i&&lines[i]&&lines[i].s.length>1){clearLine(i);sel=-1}else{sel=i;beep(600,.04)}return}}return}
        const si=nearSt(x,y);if(si<0)return;
        /* 從某條線的端點延伸 */
        const cand=[];lines.forEach((L,li)=>{if(!L||L.s.length<2||L.loop)return;if(L.s[0]===si)cand.push([li,false]);if(L.s[L.s.length-1]===si)cand.push([li,true])});
        let ch=cand.find(q=>q[0]===sel)||cand[0];
        if(ch&&(sel<0||sel===ch[0]||!(lines[sel]&&lines[sel].s.length<2))){drag={li:ch[0],end:ch[1],x,y};sel=ch[0];return}
        let li=sel>=0&&(!lines[sel]||lines[sel].s.length<2)?sel:freeLine();if(li<0){say('路線用完了：點下方路線鈕可清除重畫');return}
        newLine(li,si);drag={li,end:true,x,y,fresh:true};sel=li},
      move(x,y){if(!drag)return;drag.x=x;drag.y=y;const L=lines[drag.li],si=nearSt(x,y,20);if(si<0)return;
        const endI=drag.end?L.s.length-1:0,cur=L.s[endI];if(si===cur)return;
        const prevI=drag.end?L.s.length-2:1;
        if(L.s.length>=2&&L.s[prevI]===si){if(drag.end)L.s.pop();else L.s.shift();if(!drag.end)trains.forEach(tr=>{if(tr.li===drag.li)tr.at=Math.max(0,tr.at-1)});if(L.s.length<2)trains.splice(0,trains.length,...trains.filter(tr=>tr.li!==drag.li));recalc();beep(380,.04);return}
        if(L.s.includes(si)){if(L.s.length>=3&&si===L.s[drag.end?0:L.s.length-1]&&!L.loop){if(crosses(st[cur],st[si])&&tunUsed()>=tunnels){say('隧道不夠，過不了河');return}L.loop=true;recalc();ensureTrain(drag.li);beep(900,.08);drag=null}return}
        if(crosses(st[cur],st[si])&&tunUsed()>=tunnels){say(tunnels?'隧道用完了，過不了河':'這裡過不了河');return}
        if(drag.end)L.s.push(si);else{L.s.unshift(si);trains.forEach(tr=>{if(tr.li===drag.li)tr.at++})}
        recalc();ensureTrain(drag.li);beep(700,.05)},
      up(){if(!drag)return;const L=lines[drag.li];if(L&&L.s.length<2){lines[drag.li]={s:[],c:MTC[drag.li],loop:false}}drag=null}});
    return{destroy(){A.stop()},
      hint(){if(ended)return;hints++;st.forEach(s=>s.warn=0);const un=st.filter(s=>!lines.some(L=>L&&L.s.length>1&&L.s.includes(st.indexOf(s))));const tgt=un[0]||st.slice().sort((a,b)=>b.q.length-a.q.length)[0];if(tgt){tgt.warn=1;say(un.length?'發光的車站還沒接上路線':'發光的車站最擠，多拉一條線經過它')}},
      gift(){if(ended)return'';const s=st.slice().sort((a,b)=>b.q.length-a.q.length)[0];if(!s||!s.q.length)return'';const k=s.q.length;delivered+=k;s.q=[];s.over=0;return`最擠的車站 ${k} 位乘客直接送達`},
      _B:()=>({st,lines,trains,newLine:(li,s)=>newLine(li,s),ext:(li,s)=>{lines[li].s.push(s);recalc();ensureTrain(li)},get delivered(){return delivered},get ended(){return ended},take,get choosing(){return choosing}})};
  }};

GAMES.push(bot);GAMES.push(rail);GAMES.push(fab);GAMES.push(pin);GAMES.push(ring);GAMES.push(fly);GAMES.push(roll);GAMES.push(metro);
/*CW8_END*/
GAMES.push(drip);GAMES.push(serpent);GAMES.push(jinnang);GAMES.push(brawl);window.__BRX={brLoad,brSave,brLvCost,BRF,BRSTAR,brSlots,brPow,BRMAP,brFoes};
home();
function toastR(t){let d=$('toastr');if(!d){d=document.createElement('div');d.id='toastr';d.style.cssText='position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top));transform:translateX(-50%);z-index:80;padding:10px 16px;border-radius:999px;background:#172640;color:#e8f0ff;box-shadow:0 4px 16px #0008;font-size:14px';document.body.appendChild(d)}d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',2500)}
const APP_VER='v181';
$('cfgver').textContent='目前版本 '+APP_VER;
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.host)){
  const had=!!navigator.serviceWorker.controller;let ready=false,reg=null;
  const showUpd=()=>{ready=true;$('updbar').style.display='block'};
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)showUpd()});
  /* 第一次開：等遊戲都抓完再裝離線快取，免得兩邊搶頻寬 */Promise.resolve(window.$LZR).then(()=>navigator.serviceWorker.register('sw.js')).then(r=>{reg=r;if(had&&r.waiting)showUpd()}).catch(()=>{});
  $('updbar').onclick=()=>location.reload();
  $('refresh').onclick=async()=>{$('cfgup').onclick();await new Promise(f=>setTimeout(f,2800));toastR($('cfgst').textContent)};
  $('cfgup').onclick=async()=>{
    if(ready){location.reload();return}
    if(!navigator.onLine){cfgMsg('沒有網路，無法檢查更新');return}
    cfgMsg('檢查中…');
    try{const r=reg||await navigator.serviceWorker.getRegistration();if(!r)throw 0;await r.update();
      await new Promise(f=>setTimeout(f,2500));
      if(ready||r.waiting){if(r.waiting)r.waiting.postMessage('skip');location.reload()}
      else if(r.installing)cfgMsg('新版下載中，請稍後再按一次');
      else cfgMsg('已經是最新版（'+APP_VER+'）')}
    catch(e){cfgMsg('檢查失敗，請確認網路後再試')}}
}else{$('cfgup').onclick=()=>cfgMsg('此環境不支援更新檢查');$('refresh').onclick=()=>location.reload()}}catch(e){}
/* 給 net.js（連線對戰）用的介面 */
