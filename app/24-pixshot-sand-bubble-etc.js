/* ========== 晶彈射色（Pixel Flow 類原創版）========== */
const PXC=['#ff6f91','#ffd166','#4cc9f0','#7ae582','#b388ff','#ff9f43'];
function pxExpo(P,B){const e=new Set();for(let x=0;x<B;x++){for(let y=B-1;y>=0;y--)if(P[y*B+x]>=0){e.add(y*B+x);break}for(let y=0;y<B;y++)if(P[y*B+x]>=0){e.add(y*B+x);break}}
  for(let y=0;y<B;y++){for(let x=0;x<B;x++)if(P[y*B+x]>=0){e.add(y*B+x);break}for(let x=B-1;x>=0;x--)if(P[y*B+x]>=0){e.add(y*B+x);break}}return e}
function pxGen(n0){const n=hardN(n0);const B=n<10?10:n<30?12:n<70?14:n<140?16:n<220?18:20,K=n<10?2:n<30?3:n<70?4:n<150?5:6,C=n<30?3:4;
  for(let at=0;;at++){const r=rng(n0*3907+at*13+41);let m=Array.from({length:B*B},()=>r()<.66?1:0);
    for(let y=0;y<B;y++)for(let x=0;x<B/2;x++)m[y*B+B-1-x]=m[y*B+x];
    const h=m.slice();for(let y=0;y<B;y++)for(let x=0;x<B;x++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<B&&Y<B)c+=m[Y*B+X]}h[y*B+x]=c>=5?1:c<=2?0:m[y*B+x]}m=h;
    const seeds=[];for(let k=0;k<K;k++){let i;do i=Math.floor(r()*B*B);while(!m[i]);seeds.push([i%B,(i/B)|0])}
    const pix=m.map((v,i)=>{if(!v)return-1;const x=i%B,y=(i/B)|0;let b=0,bd=1e9;seeds.forEach(([sx,sy],k)=>{const sxm=Math.min(sx,B-1-sx),xm=Math.min(x,B-1-x),d=Math.abs(sxm-xm)+Math.abs(sy-y)*1.1+r()*1.6;if(d<bd){bd=d;b=k}});return b});
    const cnt=new Array(K).fill(0);pix.forEach(v=>{if(v>=0)cnt[v]++});if(cnt.some(c=>c<4)&&at<50)continue;
    const SZ=B<=12?[5,10,10,15]:B<=16?[10,15,20]:[15,20,25,30],chunks=cnt.map(c=>{const o=[];let left=c;while(left>0){let a=pick(r,SZ);if(left-a<4)a=left;o.push(Math.min(a,left));left-=Math.min(a,left)}return shuffle(r,o)});
    const P=pix.slice(),seq=[];
    while(chunks.some(c=>c.length)){const ex=pxExpo(P,B),ec=new Array(K).fill(0);ex.forEach(i=>ec[P[i]]++);let best=-1,bs=-1;for(let k=0;k<K;k++){if(!chunks[k].length)continue;const s=(ec[k]+.5)*(.6+r()*.8);if(s>bs){bs=s;best=k}}
      const a=chunks[best].pop();seq.push({c:best,a});let left=a;for(let g=0;g<a;g++){const e=[...pxExpo(P,B)].filter(i=>P[i]===best);if(!e.length)break;P[pick(r,e)]=-1;left--}}
    const cols=Array.from({length:C},()=>[]);seq.forEach((s,i)=>cols[i%C].push(s));
    return{B,K,pix,cols}}}
const pixshot={id:'pixshot',wing:'alchemy',cat:'act',name:'晶彈射色',color:'#ff6f91',
  desc:'上面是一幅晶石像素畫，四周繞著一條輸送帶。點下方隊伍最前面的晶靈，它會跳上輸送帶繞一圈，經過時自動朝「正前方第一顆、而且同顏色」的晶石發射，頭上的數字是剩下的彈藥。繞完一圈還有彈藥的晶靈會停到候補格，點它可以再出發。把整幅畫打光就過關；候補格 5 格都滿了還有晶靈回來就失敗。輸送帶上最多同時 5 隻。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1a1030"/><rect x="14" y="14" width="48" height="48" rx="6" fill="none" stroke="#4a3a6a" stroke-width="6"/><g><rect x="26" y="24" width="8" height="8" fill="#ff6f91"/><rect x="34" y="24" width="8" height="8" fill="#ff6f91"/><rect x="42" y="24" width="8" height="8" fill="#ffd166"/><rect x="26" y="32" width="8" height="8" fill="#4cc9f0"/><rect x="34" y="32" width="8" height="8" fill="#ff6f91"/><rect x="42" y="32" width="8" height="8" fill="#ffd166"/><rect x="34" y="40" width="8" height="8" fill="#4cc9f0"/></g><circle cx="38" cy="60" r="7" fill="#ff6f91" stroke="#fff" stroke-width="2"/><path d="M38 52V46" stroke="#fff" stroke-width="2.5"/>',
  start(n0,el,ui){const n=hardN(n0);const X9={};
    const G=pxGen(n0),{B}=G,pix=G.pix.slice(),cols=G.cols.map(c=>c.slice()),BW=240,cs=BW/B,bx=200-BW/2,by=84,M=24,x0=bx-M,y0=by-M,x1=bx+BW+M,y1=by+BW+M,SIDE=x1-x0,PER=SIDE*4,V=250,CAP=5,NS=5;
    const belt=[],slots=new Array(NS).fill(null),shots=[],pend=new Set(),total=pix.filter(v=>v>=0).length;let left=total,maxSlot=0,hints=0,ended=false,flash=0,hl=null,launched=0;
    const posOf=d=>{d=Math.max(0,d);if(d<SIDE)return[x0+d,y1,0];d-=SIDE;if(d<SIDE)return[x1,y1-d,1];d-=SIDE;if(d<SIDE)return[x1-d,y0,2];d-=SIDE;return[x0,y0+Math.min(SIDE,d),3]};
    const tgt=(x,y,side)=>{if(side===0||side===2){const c=Math.floor((x-bx)/cs);if(c<0||c>=B)return-1;for(let k=0;k<B;k++){const yy=side===0?B-1-k:k,i=yy*B+c;if(pix[i]>=0&&!pend.has(i))return i}}
      else{const rr=Math.floor((y-by)/cs);if(rr<0||rr>=B)return-1;for(let k=0;k<B;k++){const xx=side===1?B-1-k:k,i=rr*B+xx;if(pix[i]>=0&&!pend.has(i))return i}}return-1};
    const CX=k=>{const w=400/cols.length;return w*k+w/2},SY=385,SX=k=>80+k*60;
    const canLaunch=()=>belt.length<CAP&&!belt.some(s=>s.d<36);
    function launch(s){if(!canLaunch()){ui.tip(belt.length>=CAP?'輸送帶滿了，等一下':'前一隻還沒走遠');beep(170,.06);return false}belt.push({c:s.c,a:s.a,d:0,cd:0});launched++;beep(700,.06);return true}
    const A=arena(el,{
      update(dt){if(ended)return;flash=Math.max(0,flash-dt);
        for(let k=belt.length-1;k>=0;k--){const s=belt[k];s.d+=V*dt;s.cd-=dt;
          if(s.d>=PER){belt.splice(k,1);if(s.a>0){const e=slots.indexOf(null);if(e<0){ended=true;A.end(ui,false,0,'候補格 5 格都滿了，下次先讓彈藥多的晶靈清乾淨','候補格塞爆了');return}slots[e]={c:s.c,a:s.a};maxSlot=Math.max(maxSlot,slots.filter(z=>z).length);beep(420,.05)}continue}
          const [x,y,side]=posOf(s.d);if(s.cd>0||s.a<=0)continue;const i=tgt(x,y,side);if(i<0||pix[i]!==s.c)continue;
          pend.add(i);shots.push({x,y,tx:bx+(i%B+.5)*cs,ty:by+(((i/B)|0)+.5)*cs,i,c:s.c});s.a--;s.cd=.07;beep(900+Math.random()*300,.025,'square',.02);
          if(s.a<=0){belt.splice(k,1);PX.burst&&PX.burst(x,y,PXC[s.c],10)}}
        for(let k=shots.length-1;k>=0;k--){const b=shots[k],dx=b.tx-b.x,dy=b.ty-b.y,dd=Math.hypot(dx,dy),st=1100*dt;
          if(dd<=st){shots.splice(k,1);pix[b.i]=-1;pend.delete(b.i);left--;PX.burst&&PX.burst(b.tx,b.ty,PXC[b.c],6);
            if(left<=0&&!ended){ended=true;JOY.pop('像素畫打光了！','#ff6f91');A.end(ui,true,maxSlot<=2&&hints<3?3:2,`出動 ${launched} 次晶靈`)}}
          else{b.x+=dx/dd*st;b.y+=dy/dd*st}}
        ui.tip(n===0?'點最下面的晶靈出發，牠會打掉同顏色的晶石':`剩 ${left} / ${total} 顆晶石`)},
      draw(c){if(GX9.on()){GX9.pix(c,A,{x:X9,B,bx,by,cs,x0,y0,SIDE,pix,PXC,V,pos:posOf,pend,belt,shots,slots,SX,SY,cols,CX,hl});return}const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,'#1d1440');g.addColorStop(1,'#0c0a1e');c.fillStyle=g;c.fillRect(0,-200,400,900);
        c.lineWidth=30;c.strokeStyle='#2a2050';c.lineJoin='round';c.strokeRect(x0,y0,SIDE,SIDE);c.lineWidth=2;c.setLineDash([10,12]);c.lineDashOffset=-(A.t*V)%22;c.strokeStyle='#ffd98a55';c.strokeRect(x0,y0,SIDE,SIDE);c.setLineDash([]);
        c.fillStyle='#0b0820';c.fillRect(bx-4,by-4,BW+8,BW+8);
        for(let i=0;i<B*B;i++){const v=pix[i];if(v<0)continue;const x=bx+(i%B)*cs,y=by+((i/B)|0)*cs;c.fillStyle=pend.has(i)?'#fff':PXC[v];c.fillRect(x+.5,y+.5,cs-1,cs-1);c.fillStyle='#ffffff44';c.fillRect(x+.5,y+.5,cs-1,Math.max(1.5,cs*.18));c.fillStyle='#00000030';c.fillRect(x+.5,y+cs*.78,cs-1,cs*.2)}
        const sp=(x,y,s,r=15,dim)=>{c.globalAlpha=dim?.55:1;c.fillStyle='#0006';c.beginPath();c.ellipse(x,y+r*.85,r*.8,r*.3,0,0,7);c.fill();c.fillStyle=PXC[s.c];c.beginPath();c.arc(x,y,r,0,7);c.fill();c.lineWidth=2.5;c.strokeStyle='#1a1030';c.stroke();
          c.fillStyle='#fff8';c.beginPath();c.arc(x-r*.35,y-r*.4,r*.28,0,7);c.fill();c.fillStyle='#1a1030';c.beginPath();c.arc(x-r*.3,y+r*.05,r*.13,0,7);c.arc(x+r*.3,y+r*.05,r*.13,0,7);c.fill();
          c.font=`900 ${Math.round(r*.9)}px system-ui`;c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='#1a1030';c.strokeText(s.a,x,y-r-3);c.fillStyle='#fff';c.fillText(s.a,x,y-r-3);c.globalAlpha=1};
        belt.forEach(s=>{const [x,y]=posOf(s.d);sp(x,y,s,13)});
        shots.forEach(b=>{c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,3.5,0,7);c.fill();c.fillStyle=PXC[b.c];c.beginPath();c.arc(b.x,b.y,2.2,0,7);c.fill()});
        c.font='800 12px system-ui';c.textAlign='left';c.fillStyle='#ffd98a';c.fillText('候補格',20,SY-26);
        for(let k=0;k<NS;k++){c.fillStyle='#ffffff10';c.strokeStyle='#ffffff30';c.lineWidth=1.5;c.beginPath();c.roundRect(SX(k)-24,SY-24,48,48,12);c.fill();c.stroke();if(slots[k])sp(SX(k),SY+4,slots[k],15)}
        c.fillStyle='#ffffff08';c.fillRect(0,425,400,215);
        cols.forEach((q,k)=>{for(let j=Math.min(3,q.length)-1;j>=0;j--)sp(CX(k),458+j*50,q[j],j?13:17,j>0);if(hl===k&&(A.t*3|0)%2===0){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(CX(k),458,24,0,7);c.stroke()}});
        if(!cols.some(q=>q.length)){c.fillStyle='#ffffff55';c.font='800 14px system-ui';c.textAlign='center';c.fillText('隊伍都出發了',200,500)}},
      down(x,y){if(ended)return;if(y>425){const k=Math.floor(x/(400/cols.length));const q=cols[k];if(q&&q.length&&launch(q[0])){q.shift();hl=null}return}
        if(Math.abs(y-SY)<30){const k=Math.round((x-80)/60);if(k>=0&&k<NS&&slots[k]&&launch(slots[k]))slots[k]=null}}});
    const score=s=>{const e=pxExpo(pix.map((v,i)=>pend.has(i)?-1:v),B);let c=0;e.forEach(i=>{if(pix[i]===s.c)c++});return c};
    return{destroy(){A.stop()},
      hint(){if(ended||!canLaunch())return;let best=null,bs=-1;cols.forEach((q,k)=>{if(q.length){const s=score(q[0]);if(s>bs){bs=s;best=['c',k]}}});slots.forEach((s,k)=>{if(s){const v=score(s)+.5;if(v>bs){bs=v;best=['s',k]}}});
        if(!best)return;hints++;if(best[0]==='c'){if(launch(cols[best[1]][0]))cols[best[1]].shift()}else if(launch(slots[best[1]]))slots[best[1]]=null},
      gift(){if(ended)return'';const e=[...pxExpo(pix.map((v,i)=>pend.has(i)?-1:v),B)].slice(0,12);e.forEach(i=>{pend.add(i);shots.push({x:200,y:640,tx:bx+(i%B+.5)*cs,ty:by+(((i/B)|0)+.5)*cs,i,c:pix[i]})});
        const used=new Array(6).fill(0);e.forEach(i=>used[pix[i]]++);[...cols.flat(),...slots.filter(Boolean)].forEach(s=>{const t=Math.min(used[s.c],s.a-1);if(t>0){s.a-=t;used[s.c]-=t}});return'流星雨打掉 12 顆晶石'}};
  }};

/* ========== 色砂流（落沙方塊類原創版）========== */
const SDC=['#ff6f91','#ffd166','#4cc9f0','#7ae582','#b388ff'];
const SDP=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]]];
const sand={id:'sand',wing:'alchemy',cat:'act',name:'色砂流',color:'#ffd166',
  desc:'彩色方塊一落地就會散成沙子往下流。同一種顏色的沙只要從左邊牆壁一路連到右邊牆壁，整片就會消掉。左右拖動移動方塊、點一下旋轉、往下快速一滑直接落下。消除到目標次數就過關，沙子堆到最上面就失敗。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1a1030"/><path d="M12 64V48Q22 40 32 46T52 44T64 40V64Z" fill="#ffd166"/><path d="M12 64V56Q26 52 38 56T64 54V64Z" fill="#4cc9f0"/><g fill="#ff6f91"><rect x="30" y="14" width="8" height="8"/><rect x="38" y="14" width="8" height="8"/><rect x="38" y="22" width="8" height="8"/><rect x="46" y="22" width="8" height="8"/></g><g fill="#ff6f91"><circle cx="34" cy="38" r="1.5"/><circle cx="40" cy="34" r="1.5"/><circle cx="44" cy="40" r="1.5"/></g>',
  start(n,el,ui){const X9={};
    const GW=60,GH=96,GS=5,CL=6,FX0=50,FY0=118,F=FREE.run('sand'),GOAL=F?1e9:Math.min(18,3+Math.floor(n/15)),r=F?Math.random:rng(n*1213+7);let K=F?3:n<10?3:n<60?4:5,SPD=F?F.m===1?17:15:14+Math.min(30,n*.12),left=F&&F.m===2?120:0,cmb=0,cmt=0,lv=1,scr=0;/* 自由玩：0 慢慢流、1 越流越急、2 兩分鐘 */const done=()=>{ended=true;F.sc=[Math.round(scr),clears,gone];F.tm=left<0;const t=`${Math.round(scr)} 分・消除 ${clears} 次・${gone} 粒沙`;clears>=(F.m===2?3:4)?A.end(ui,true,clears>=(F.m===2?9:16)?3:clears>=(F.m===2?5:8)?2:1,t):A.end(ui,false,0,t,left<0?'時間到':'沙子堆滿了');};
    const col=new Uint8Array(GW*GH),shd=new Uint8Array(GW*GH),fl=new Uint8Array(GW*GH);let clears=0,ended=false,flashT=0,ckT=0,maxFill=0,gone=0,pc=null,nxt=null;
    const RGB=SDC.map(h=>{const v=parseInt(h.slice(1),16),b=[v>>16,v>>8&255,v&255];return[0,1,2,3].map(s=>b.map(c=>Math.max(0,Math.min(255,Math.round(c*(.78+s*.09))))))});
    const off=document.createElement('canvas');off.width=GW;off.height=GH;const oc=off.getContext('2d'),img=oc.createImageData(GW,GH);
    const newP=()=>({cells:SDP[Math.floor(r()*7)].map(z=>z.slice()),c:1+Math.floor(r()*K)});
    const coll=(cells,px,py)=>{const iy=Math.floor(py);for(const [cx,cy] of cells){const gx=px+cx*CL,gy=iy+cy*CL;if(gx<0||gx+CL>GW||gy+CL>GH)return true;for(let y=Math.max(0,gy);y<gy+CL;y++)for(let x=gx;x<gx+CL;x++)if(col[y*GW+x])return true}return false};
    function spawn(){const p=nxt||newP();nxt=newP();const w=Math.max(...p.cells.map(z=>z[0]))+1;p.px=Math.floor((GW-w*CL)/2/CL)*CL;p.py=0;if(coll(p.cells,p.px,p.py)){if(F){done();return}ended=true;A.end(ui,false,0,`消除了 ${clears} / ${GOAL} 次`,'沙子堆滿了');return}pc=p}
    function lock(){const iy=Math.floor(pc.py);for(const [cx,cy] of pc.cells){const gx=pc.px+cx*CL,gy=iy+cy*CL;for(let y=gy;y<gy+CL;y++)for(let x=gx;x<gx+CL;x++)if(y>=0){col[y*GW+x]=pc.c;shd[y*GW+x]=Math.floor(Math.random()*4)}}beep(300,.05,'sine',.05);pc=null;spawn()}
    function phys(){for(let y=GH-2;y>=0;y--){const lr=(y+(A.t*60|0))%2;for(let k=0;k<GW;k++){const x=lr?k:GW-1-k,i=y*GW+x;if(!col[i]||fl[i])continue;const b=i+GW;
      if(!col[b]){col[b]=col[i];shd[b]=shd[i];col[i]=0;continue}const d=Math.random()<.5?-1:1;for(const dx of [d,-d]){const nx=x+dx;if(nx<0||nx>=GW)continue;const j=b+dx;if(!col[j]&&!col[i+dx]){col[j]=col[i];shd[j]=shd[i];col[i]=0;break}}}}}
    function findClear(){const seen=new Uint8Array(GW*GH);let any=false;for(let y=0;y<GH;y++){const s=y*GW;if(!col[s]||seen[s])continue;const c=col[s],st=[s],reg=[s];seen[s]=1;let right=false;
      while(st.length){const u=st.pop(),ux=u%GW,uy=(u/GW)|0;if(ux===GW-1)right=true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=ux+dx,Y=uy+dy;if(X<0||Y<0||X>=GW||Y>=GH)continue;const j=Y*GW+X;if(!seen[j]&&col[j]===c){seen[j]=1;st.push(j);reg.push(j)}}}
      if(right){reg.forEach(j=>fl[j]=1);any=true;gone+=reg.length}}return any}
    let drag=null;
    const A=arena(el,{
      update(dt){if(ended)return;if(left){left-=dt;if(left<=0){left=-1;done();return}}if(!pc&&!flashT)spawn();if(ended)return;
        if(flashT){flashT-=dt;if(flashT<=0){flashT=0;for(let i=0;i<GW*GH;i++)if(fl[i]){col[i]=0;fl[i]=0}clears++;beep(880,.12,'sine',.06);if(F){const g=gone-(A.g0|0);A.g0=gone;cmb=A.t-cmt<6?cmb+1:1;cmt=A.t;const v=Math.round(g*(1+(cmb-1)*.5));scr+=v;if(F.m===1&&clears%5===0){lv++;SPD=Math.min(46,SPD+4);K=lv>5?5:lv>2?4:3;JOY.pop(`流速 ${lv}`,'#ff9f43',K>3&&(lv===3||lv===6)?'多一種顏色的沙':'沙子掉得更快了')}else JOY.pop(cmb>1?`${cmb} 連流！`:`消掉 ${g} 粒`,'#ffd166',`+${v} 分`)}else JOY.pop(clears>=GOAL?'全部消除！':`消除 ${clears} / ${GOAL}`,'#ffd166');
          if(clears>=GOAL){ended=true;A.end(ui,true,maxFill<.62?3:2,`消除 ${clears} 次・共 ${gone} 粒沙`);return}}}
        else if(pc){const ny=pc.py+SPD*dt;let y=Math.floor(pc.py);const ty=Math.floor(ny);let hit=false;while(y<ty){if(coll(pc.cells,pc.px,y+1)){hit=true;break}y++}if(hit){pc.py=y;lock()}else pc.py=ny;if(pc&&coll(pc.cells,pc.px,Math.floor(pc.py)+1)&&pc.py%1>.9)lock()}
        phys();phys();
        if(!flashT&&(ckT-=dt)<=0){ckT=.12;if(findClear()){flashT=.35;beep(660,.08)}}
        let top=GH;for(let i=0;i<GW*GH;i++)if(col[i]){top=(i/GW)|0;break}maxFill=Math.max(maxFill,(GH-top)/GH);
        ui.tip(F?left?`剩 ${Math.ceil(left)} 秒・${Math.round(scr)} 分`:`${Math.round(scr)} 分${F.best>0?scr>F.best?'・正在破紀錄！':`・紀錄 ${F.best}`:''}`:n===0?'左右拖動移動、點一下旋轉；同色沙從左牆連到右牆就消除':`消除 ${clears} / ${GOAL}`)},
      draw(c){if(GX9.on()){let gy=0;if(pc){gy=Math.floor(pc.py);while(!coll(pc.cells,pc.px,gy+1))gy++}GX9.sand(c,A,{x:X9,GW,GH,GS,CL,FX0,FY0,col,shd,fl,SDC,pc:pc&&{cells:pc.cells,c:pc.c,px:pc.px,py:Math.floor(pc.py)},gy,nxt,clears,GOAL,free:F?[Math.round(scr),left?`剩 ${Math.ceil(left)} 秒`:F.m===1?`流速 ${lv}`:'慢慢流']:0});return}const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,'#2a1a3a');g.addColorStop(1,'#120a1e');c.fillStyle=g;c.fillRect(0,-200,400,900);
        c.fillStyle='#4a2e1a';c.beginPath();c.roundRect(FX0-10,FY0-10,GW*GS+20,GH*GS+20,14);c.fill();c.fillStyle='#0d0818';c.fillRect(FX0,FY0,GW*GS,GH*GS);
        c.strokeStyle='#ff6f6155';c.setLineDash([6,6]);c.beginPath();c.moveTo(FX0,FY0+12);c.lineTo(FX0+GW*GS,FY0+12);c.stroke();c.setLineDash([]);
        const d=img.data;for(let i=0;i<GW*GH;i++){const v=col[i],o=i*4;if(!v){d[o+3]=0;continue}const rgb=fl[i]&&(A.t*12|0)%2?[255,255,255]:RGB[v-1][shd[i]];d[o]=rgb[0];d[o+1]=rgb[1];d[o+2]=rgb[2];d[o+3]=255}
        oc.putImageData(img,0,0);c.imageSmoothingEnabled=false;c.drawImage(off,FX0,FY0,GW*GS,GH*GS);c.imageSmoothingEnabled=true;
        const blk=(p,ox,oy,s)=>{for(const [cx,cy] of p.cells){const x=ox+cx*s,y=oy+cy*s;c.fillStyle=SDC[p.c-1];c.fillRect(x,y,s,s);c.fillStyle='#ffffff40';c.fillRect(x,y,s,s*.18);c.fillStyle='#00000040';c.fillRect(x,y+s*.82,s,s*.18);c.strokeStyle='#0004';c.lineWidth=1;c.strokeRect(x+.5,y+.5,s-1,s-1)}};
        if(pc){blk(pc,FX0+pc.px*GS,FY0+Math.floor(pc.py)*GS,CL*GS);let gy=Math.floor(pc.py);while(!coll(pc.cells,pc.px,gy+1))gy++;c.globalAlpha=.18;blk(pc,FX0+pc.px*GS,FY0+gy*GS,CL*GS);c.globalAlpha=1}
        c.fillStyle='#ffffff14';c.beginPath();c.roundRect(300,30,80,64,12);c.fill();c.fillStyle='#ffd98a';c.font='800 12px system-ui';c.textAlign='center';c.fillText('下一個',340,48);if(nxt)blk(nxt,318,56,11);
        c.textAlign='left';c.fillStyle='#fff';c.font='900 22px system-ui';c.fillText(F?Math.round(scr):`${clears} / ${GOAL}`,24,62);c.font='700 12px system-ui';c.fillStyle='#ffd98a';c.fillText('消除次數',24,82);
        if(!F)for(let k=0;k<GOAL&&k<18;k++){c.fillStyle=k<clears?'#ffd166':'#ffffff22';c.beginPath();c.arc(120+k*9.5,58,3.5,0,7);c.fill()}},
      down(x,y){if(ended||!pc)return;drag={sx:x,sy:y,px:pc.px,t:A.t,mv:false}},
      move(x,y){if(!drag||!pc)return;const tx=drag.px+Math.round((x-drag.sx)/GS/2)*2;if(Math.abs(x-drag.sx)>8)drag.mv=true;let p=pc.px;while(p!==tx){const s=Math.sign(tx-p);if(coll(pc.cells,p+s,pc.py))break;p+=s}pc.px=p},
      up(x,y,dx,dy){if(!drag||!pc){drag=null;return}const d=drag;drag=null;const quick=A.t-d.t<.35;
        if(dy>70&&quick&&Math.abs(dx)<60){let gy=Math.floor(pc.py);while(!coll(pc.cells,pc.px,gy+1))gy++;pc.py=gy;lock();return}
        if(!d.mv&&Math.abs(dy)<12&&quick){const rc=pc.cells.map(([a,b])=>[-b,a]),mx=Math.min(...rc.map(z=>z[0])),my=Math.min(...rc.map(z=>z[1])),nc=rc.map(([a,b])=>[a-mx,b-my]);
          for(const k of [0,-CL,CL,-2*CL]){if(!coll(nc,pc.px+k,pc.py)){pc.cells=nc;pc.px+=k;beep(600,.04);break}}}}});
    return{destroy(){A.stop()},
      gift(){if(ended)return'';for(let y=GH-14;y<GH;y++)for(let x=0;x<GW;x++)col[y*GW+x]=0;return'煉金風吹走最底下的沙'},
      _S:()=>({get clears(){return clears},set clears(v){clears=v},col,GW,GH,CL,get pc(){return pc},drop(x){let p=pc.px;while(p!==x){const s=Math.sign(x-p);if(coll(pc.cells,p+s,pc.py))break;p+=s}pc.px=p;while(!coll(pc.cells,pc.px,pc.py+1))pc.py++;lock()}}),_A:A};
  }};

/* ========== 泡泡煉晶（泡泡射擊類原創版）========== */
const BBC=['#ff6f91','#ffd166','#4cc9f0','#7ae582','#b388ff','#ff9f43'];
const bubble={id:'bubble',wing:'alchemy',cat:'act',name:'泡泡煉晶',color:'#4cc9f0',
  desc:'按住畫面拖動瞄準、放開把晶球射出去，可以靠牆反彈。同顏色 3 顆以上連在一起就會消掉，跟上面斷開的晶球會整串掉下來。點發射台上的晶球可以和下一顆交換。連續好幾發都沒消到，天花板會往下壓一排；晶球碰到底下的紅線就失敗，全部清光就過關。一次消掉很多顆會送你一顆「爆裂晶球」。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#0e1636"/><g stroke="#0a1322" stroke-width="2"><circle cx="20" cy="18" r="7" fill="#ff6f91"/><circle cx="34" cy="18" r="7" fill="#ff6f91"/><circle cx="48" cy="18" r="7" fill="#4cc9f0"/><circle cx="27" cy="30" r="7" fill="#ffd166"/><circle cx="41" cy="30" r="7" fill="#4cc9f0"/><circle cx="56" cy="18" r="0"/><circle cx="38" cy="58" r="7" fill="#4cc9f0"/></g><path d="M38 50L42 38" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/>',
  start(n0,el,ui){const n=hardN(n0,1.6);
    const R=19,COLS=10,TOP=60,RH=R*1.732,DL=530,K=n<8?3:n<30?4:n<90?5:6,ROWS=Math.min(10,4+Math.floor(n/22)),MISS=n<20?7:n<80?6:5,r=rng(n0*2711+3),SX=200,SY=590;
    let par=0,grid=[],ended=false,shot=null,cur,nx,ga=-Math.PI/2,aim=null,miss=0,shots=0,falling=[],pops=[],bombNext=false,total=0,ft3=0,kick=0;const X3=SOLID.on(),fx3=X3?SOLID.fx():null;
    const cols=rw=>(rw+par)%2?COLS-1:COLS,px=(rw,c)=>5+R+c*2*R+((rw+par)%2?R:0),py=rw=>TOP+R+rw*RH;
    for(let y=0;y<ROWS;y++){grid.push(new Array(COLS).fill(-1));for(let c=0;c<cols(y);c++){grid[y][c]=r()<.55&&c>0&&grid[y][c-1]>=0?grid[y][c-1]:Math.floor(r()*K);total++}}
    const present=()=>{const s=new Set();grid.forEach(rw=>rw.forEach(v=>{if(v>=0)s.add(v)}));return[...s]};
    const rnd=()=>{const p=present();return p.length?pick(r,p):0};cur={c:rnd()};nx={c:rnd()};
    const nb=(y,c)=>{const odd=(y+par)%2,o=[[y,c-1],[y,c+1]];const d=odd?[0,1]:[-1,0];[y-1,y+1].forEach(yy=>d.forEach(dd=>o.push([yy,c+dd])));return o.filter(([a,b])=>a>=0&&a<grid.length&&b>=0&&b<cols(a))};
    const ensure=y=>{while(grid.length<=y)grid.push(new Array(COLS).fill(-1))};
    function snapAt(x,y){let best=null,bd=1e9;const ry=Math.max(0,Math.round((y-TOP-R)/RH));for(let yy=Math.max(0,ry-1);yy<=ry+1;yy++){ensure(yy);for(let c=0;c<cols(yy);c++){if(grid[yy][c]>=0)continue;const d=Math.hypot(px(yy,c)-x,py(yy)-y);if(d<bd){bd=d;best=[yy,c]}}}return best}
    function resolve(y,c,bomb){let popped=0;
      if(bomb){const cx=px(y,c),cy=py(y);grid.forEach((rw,yy)=>rw.forEach((v,cc)=>{if(v>=0&&Math.hypot(px(yy,cc)-cx,py(yy)-cy)<R*4.3){pops.push({x:px(yy,cc),y:py(yy),c:v,t:0});grid[yy][cc]=-1;popped++}}));grid[y][c]=-1;beep(200,.25,'sawtooth',.06)}
      else{const col=grid[y][c],seen=new Set([y+','+c]),st=[[y,c]],grp=[[y,c]];while(st.length){const [a,b]=st.pop();nb(a,b).forEach(([p,q])=>{const k=p+','+q;if(!seen.has(k)&&grid[p][q]===col){seen.add(k);st.push([p,q]);grp.push([p,q])}})}
        if(grp.length>=3){grp.forEach(([a,b])=>{pops.push({x:px(a,b),y:py(a),c:col,t:0});grid[a][b]=-1});popped=grp.length;beep(700+grp.length*40,.1,'sine',.06)}}
      if(popped){const keep=new Set(),st=[];for(let c2=0;c2<cols(0);c2++)if(grid[0]&&grid[0][c2]>=0){keep.add('0,'+c2);st.push([0,c2])}
        while(st.length){const [a,b]=st.pop();nb(a,b).forEach(([p,q])=>{const k=p+','+q;if(!keep.has(k)&&grid[p][q]>=0){keep.add(k);st.push([p,q])}})}
        let dropped=0;grid.forEach((rw,a)=>rw.forEach((v,b)=>{if(v>=0&&!keep.has(a+','+b)){falling.push({x:px(a,b),y:py(a),vy:-60-Math.random()*80,vx:(Math.random()-.5)*80,c:v});grid[a][b]=-1;dropped++}}));
        if(popped+dropped>=7&&!bombNext){bombNext=true;JOY.pop('爆裂晶球！','#ff9f43','下一發是會炸開一大片的晶球')}else if(dropped>=3)JOY.pop(`掉落 ${dropped} 顆！`,'#4cc9f0');miss=0}
      else{miss++;if(miss>=MISS){miss=0;par^=1;const p=present();grid.unshift(new Array(COLS).fill(-1));for(let c2=0;c2<cols(0);c2++)grid[0][c2]=p.length?pick(r,p):0;beep(150,.2,'sine',.06);JOY.pop('天花板壓下來了','#ff6f61')}}
      while(grid.length&&grid[grid.length-1].every(v=>v<0))grid.pop();
      if(!grid.some(rw=>rw.some(v=>v>=0))){ended=true;JOY.pop('全部清光！','#4cc9f0');setTimeout(()=>A.end(ui,true,starBy(shots,Math.ceil(total/3),0),`發射 ${shots} 發`),500);return}
      for(let a=0;a<grid.length;a++)if(grid[a].some(v=>v>=0)&&py(a)+R>DL){ended=true;A.end(ui,false,0,`還剩 ${grid.flat().filter(v=>v>=0).length} 顆晶球`,'晶球壓到紅線了');return}
      const p=present();if(cur&&!p.includes(cur.c)&&!cur.b)cur={c:rnd()};if(!p.includes(nx.c))nx={c:rnd()}}
    const ang=(x,y)=>{let a=Math.atan2(y-SY,x-SX);if(a>-.12)a=a>Math.PI/2?-Math.PI+.12:-.12;if(a<-Math.PI+.12)a=-Math.PI+.12;return a};
    function fire(a){if(shot||ended)return;shots++;shot={x:SX,y:SY,vx:Math.cos(a)*950,vy:Math.sin(a)*950,c:cur.c,b:cur.b};kick=1;if(fx3){fx3.add({k:'flash',x:SX+Math.cos(a)*40,y:SY+Math.sin(a)*40,r:40,c:BBC[cur.c],l:.22});fx3.spray(SX+Math.cos(a)*44,SY+Math.sin(a)*44,8,150,[BBC[cur.c],'#ffffff'],{})}cur=nx;nx=bombNext?{c:rnd(),b:1}:{c:rnd()};bombNext=false;beep(520,.05)}
    const trace=a=>{const pts=[[SX,SY]];let x=SX,y=SY,vx=Math.cos(a)*8,vy=Math.sin(a)*8;for(let k=0;k<120;k++){x+=vx;y+=vy;if(x<5+R||x>395-R){vx=-vx;x=Math.max(5+R,Math.min(395-R,x));pts.push([x,y])}if(y<TOP+R)break;let hit=false;for(let a2=0;a2<grid.length&&!hit;a2++)for(let b=0;b<grid[a2].length;b++)if(grid[a2][b]>=0&&Math.hypot(px(a2,b)-x,py(a2)-y)<R*1.7){hit=true;break}if(hit)break}pts.push([x,y]);return pts};
    const ball=(c,x,y,v,rr=R,b)=>{if(X3&&BUB.ball(c,x,y,rr,v,BBC[v],b))return;const g=c.createRadialGradient(x-rr*.35,y-rr*.4,rr*.1,x,y,rr);g.addColorStop(0,'#fff');g.addColorStop(.25,BBC[v]);g.addColorStop(1,shade(BBC[v],-.45));c.fillStyle=g;c.beginPath();c.arc(x,y,rr-1,0,7);c.fill();
      if(b){c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([4,4]);c.beginPath();c.arc(x,y,rr+2,0,7);c.stroke();c.setLineDash([]);c.fillStyle='#1a1030';c.font=`900 ${rr}px system-ui`;c.textAlign='center';c.fillText('✸',x,y+rr*.35)}};
    const A=arena(el,{
      update(dt){if(ended&&!falling.length&&!pops.length)return;
        falling.forEach(f=>{f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt});falling=falling.filter(f=>f.y<700);pops.forEach(p=>p.t+=dt);pops=pops.filter(p=>p.t<.3);
        if(shot){for(let s=0;s<4&&shot;s++){shot.x+=shot.vx*dt/4;shot.y+=shot.vy*dt/4;if(shot.x<5+R){shot.x=5+R;shot.vx*=-1}if(shot.x>395-R){shot.x=395-R;shot.vx*=-1}
          let hit=shot.y<TOP+R;for(let a=0;a<grid.length&&!hit;a++)for(let b=0;b<grid[a].length;b++)if(grid[a][b]>=0&&Math.hypot(px(a,b)-shot.x,py(a)-shot.y)<R*1.75){hit=true;break}
          if(hit){const sp=snapAt(shot.x,shot.y);if(sp){grid[sp[0]][sp[1]]=shot.c;const b=shot.b;shot=null;resolve(sp[0],sp[1],b)}else shot=null}}}
        ui.tip(n===0?'拖動瞄準、放開發射；3 顆同色相連就消掉':`還有 ${grid.flat().filter(v=>v>=0).length} 顆・再 ${MISS-miss} 發沒消到天花板會下壓`)},
      draw(c){const t3=performance.now()/1000,dt3=Math.min(.05,t3-ft3);ft3=t3;kick*=.86;const bg3=X3&&BUB.bg(c,BGY,BGH);if(bg3)SOLID.warm(5);else{const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,'#0f1c3a');g.addColorStop(1,'#0a0f22');c.fillStyle=g;c.fillRect(0,-200,400,900);}
        if(bg3){/* 黃銅壓板 */const g=c.createLinearGradient(0,TOP-20,0,TOP);g.addColorStop(0,'#5a3c14');g.addColorStop(.25,'#ffe2a0');g.addColorStop(.5,'#c8882e');g.addColorStop(1,'#4a2c0c');c.fillStyle='#00000070';c.fillRect(0,TOP,400,8);c.fillStyle=g;c.fillRect(0,TOP-20,400,20);for(let i=0;i<11;i++){const x=20+i*36;c.fillStyle='#3a2408';c.beginPath();c.arc(x,TOP-9.5,4,0,7);c.fill();c.fillStyle='#ffe9b0';c.beginPath();c.arc(x-.8,TOP-10.5,2.4,0,7);c.fill()}for(let i=0;i<3;i++){const x=80+i*120,q=c.createLinearGradient(x-9,0,x+9,0);q.addColorStop(0,'#3a3f5a');q.addColorStop(.35,'#c8d0ea');q.addColorStop(1,'#2a2e48');c.fillStyle=q;c.fillRect(x-9,BGY,18,TOP-20-BGY)}}else{c.fillStyle='#2a3a6a';c.fillRect(0,TOP-14,400,14);c.fillStyle='#ffd98a55';c.fillRect(0,TOP-2,400,2)}
        c.strokeStyle='#ff6f6188';c.lineWidth=2;c.setLineDash([8,6]);c.beginPath();c.moveTo(0,DL);c.lineTo(400,DL);c.stroke();c.setLineDash([]);
        if(bg3)grid.forEach((rw,a)=>rw.forEach((v,b)=>{if(v>=0)SOLID.shadow(c,px(a,b)+4,py(a)+8,R*1.12,R*1.05,.42)}));grid.forEach((rw,a)=>rw.forEach((v,b)=>{if(v>=0)ball(c,px(a,b),py(a),v)}));
        pops.forEach(p=>{if(fx3){if(!p.f){p.f=1;fx3.add({k:'flash',x:p.x,y:p.y,r:R*2.4,c:BBC[p.c],l:.3});fx3.add({k:'ring',x:p.x,y:p.y,r:R*1.9,c:'#ffffff',l:.34,a:.8});fx3.spray(p.x,p.y,9,190,[BBC[p.c],'#ffffff'],{k:'drop',g:460,dr:1.6,r:2.4});fx3.add({k:'star',x:p.x,y:p.y,r:22,c:BBC[p.c],l:.36,rt:p.x})}const u=p.t/.12;if(u>=1)return;c.globalAlpha=1-u;ball(c,p.x,p.y,p.c,R*(1+u*.3));c.globalAlpha=1;return}c.globalAlpha=1-p.t/.3;ball(c,p.x,p.y,p.c,R*(1+p.t*2));c.globalAlpha=1});if(fx3)falling.forEach(f=>fx3.add({x:f.x,y:f.y,r:7,c:BBC[f.c],l:.24,a:.35}));falling.forEach(f=>ball(c,f.x,f.y,f.c,R*.9));
        if(aim!==null&&!shot&&!ended){const pts=trace(aim);if(fx3)SOLID.add(c,()=>{let o=(t3*46)%15;for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[e,f]=pts[i],L=Math.hypot(e-a,f-b);for(;o<L;o+=15)BAKE.glow(c,a+(e-a)*o/L,b+(f-b)*o/L,7,BBC[cur.c],.95);o-=L}const z=pts[pts.length-1];c.strokeStyle='#ffffffb0';c.lineWidth=1.6;c.beginPath();c.arc(z[0],z[1],R*.92,0,7);c.stroke()});else{c.strokeStyle='#ffffffaa';c.lineWidth=3;c.setLineDash([3,9]);c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([])}}
        if(aim!==null)ga=aim;if(!(X3&&BUB.gun(c,SX,SY,ga,kick,BBC[cur?cur.c:0]))){c.fillStyle='#2a1a4a';c.beginPath();c.arc(SX,SY+18,40,Math.PI,0);c.fill()}if(cur&&!shot)ball(c,SX,SY,cur.c,R,cur.b);if(shot&&fx3)fx3.add({x:shot.x,y:shot.y,r:10,c:BBC[shot.c],l:.22,a:.6});if(shot)ball(c,shot.x,shot.y,shot.c,R,shot.b);
        if(nx){ball(c,SX+64,SY+12,nx.c,R*.7,nx.b);c.fillStyle='#ffd98a';c.font='700 11px system-ui';c.textAlign='center';c.fillText('下一顆',SX+64,SY+42)}if(fx3)fx3.draw(c,dt3)},
      down(x,y){if(ended)return;if(Math.hypot(x-SX,y-SY)<R+6||Math.hypot(x-SX-64,y-SY-12)<R){const t=cur;cur=nx;nx=t;beep(600,.04);aim=null;return}aim=ang(x,y)},
      move(x,y){if(aim!==null)aim=ang(x,y)},
      up(x,y){if(aim===null)return;const a=ang(x,y);aim=null;fire(a)}});
    return{destroy(){A.stop()},
      gift(){if(ended)return'';cur={c:cur?cur.c:0,b:1};nx={c:nx.c,b:1};return'送你兩顆爆裂晶球'},
      _B:()=>({fire,get busy(){return!!shot},get ended(){return ended},get st(){return{grid,cur,px,py,trace,nb}}})};
  }};

GAMES.push(crown);GAMES.push(nono);GAMES.push(arrow);GAMES.push(bridge);GAMES.push(lumen);GAMES.push(loop);GAMES.push(tangram);GAMES.push(brew);GAMES.push(trio);GAMES.push(shelf);GAMES.push(hue);GAMES.push(pixshot);GAMES.push(sand);GAMES.push(bubble);
/*NEW14_END*/
/*CW8_START 發條局新增 8 款（v77） */
document.head.insertAdjacentHTML('beforeend',`<style id="cw8">
.cwrow{display:flex;align-items:center;gap:6px;width:min(100%,520px)}
.cwrow>b{min-width:58px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#ffe9b8;background:#3a2410;box-shadow:0 0 0 1px #ffd27a55 inset;cursor:pointer}
.cwrow.sel>b{color:#3a2208;background:linear-gradient(180deg,#ffe78a,#ffb84a)}
.cwslots{display:flex;flex-wrap:wrap;gap:4px;flex:1}
.cwslots i{width:32px;height:32px;border-radius:8px;background:#00000040;box-shadow:0 0 0 1px #ffd27a33 inset;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:17px;font-weight:900;color:#fff;cursor:pointer}
.cwslots i.f{background:linear-gradient(180deg,#5a7ab8,#34507e);box-shadow:0 2px 0 #0a1322,0 0 0 1px #ffffff33 inset}
.cwslots i.f.p1{background:linear-gradient(180deg,#d98a1a,#8a5208)}.cwslots i.f.p2{background:linear-gradient(180deg,#b06ad8,#6a2a8a)}
.cwslots i.f.lt{background:linear-gradient(180deg,#4cc9f0,#1a7aa0)}
.cwslots i.run{outline:3px solid #fff;outline-offset:1px;transform:scale(1.08)}
.cwpal{display:flex;gap:5px;width:min(100%,520px)}
.cwpal button{flex:1;min-height:46px;border-radius:12px;font-size:19px;font-weight:900;color:#fff;background:linear-gradient(180deg,#5a7ab8,#34507e);box-shadow:0 3px 0 #0a1322,0 0 0 1px #ffffff33 inset;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.cwpal button small{font-size:10px;font-weight:700;opacity:.85;margin-top:3px}
.cwpal button.p1{background:linear-gradient(180deg,#d98a1a,#8a5208)}.cwpal button.p2{background:linear-gradient(180deg,#b06ad8,#6a2a8a)}.cwpal button.lt{background:linear-gradient(180deg,#4cc9f0,#1a7aa0)}
.cwpal button:disabled{opacity:.3}
.cwbot{transition:transform .24s cubic-bezier(.4,1.4,.6,1)}
.cwkey{animation:cwkey 1.2s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes cwkey{to{transform:rotate(360deg)}}
.cwbump{animation:cwbump .25s}
@keyframes cwbump{50%{transform:translateY(-4px)}}
.cwtile{transition:fill .2s}
</style>`);

/* ========== 發條人偶（Lightbot 類「排指令」玩法原創版）==========
   原作規則：主程式＋兩個副程式槽；前進、跳（上 1 格或往下任意格）、左轉、右轉、點燈（藍色格切換亮/暗）；
   副程式可以互相呼叫或呼叫自己（遞迴），全部燈亮就過關。 */
const BOTD=[[1,0],[0,1],[-1,0],[0,-1]];
function botExec(T,start,prog,lim,onAct){
  const st={x:start.x,y:start.y,d:start.d},lit=new Map(),stack=[{p:'M',i:0}];let steps=0;
  const key=(x,y)=>x+','+y;
  while(stack.length&&steps<lim){const fr=stack[stack.length-1],P=prog[fr.p]||[];
    if(fr.i>=P.length){stack.pop();continue}
    const c=P[fr.i],at={p:fr.p,i:fr.i};fr.i++;
    if(c==='1'||c==='2'){if(stack.length>60)break;stack.push({p:c==='1'?'P1':'P2',i:0});continue}
    steps++;const cur=T.get(key(st.x,st.y));let ok=true;
    if(c==='L')st.d=(st.d+3)%4;else if(c==='R')st.d=(st.d+1)%4;
    else if(c==='F'||c==='J'){const nx=st.x+BOTD[st.d][0],ny=st.y+BOTD[st.d][1],t=T.get(key(nx,ny));
      if(!t)ok=false;else if(c==='F')ok=t.h===cur.h;else ok=t.h===cur.h+1||t.h<cur.h;
      if(ok){st.x=nx;st.y=ny}}
    else if(c==='S'){if(cur.L){const k=key(st.x,st.y);lit.set(k,!lit.get(k))}else ok=false}
    if(onAct&&onAct(c,at,{...st},ok,lit)===false)break}
  return{st,lit,steps}}
function botGen(n0){const n=hardN(n0);
  const useH=n>=6,useP1=n>=14,useP2=n>=48,key=(x,y)=>x+','+y;
  for(let a=0;a<4000;a++){const r=rng(n0*48271+a*977+11);
    const W={F:5,J:useH?2.6:0,L:1.2,R:1.2,S:1.5};const tot=Object.values(W).reduce((s,v)=>s+v,0);
    const cmd=()=>{let u=r()*tot;for(const k in W){u-=W[k];if(u<0)return k}return'F'};
    const seq=(len,first)=>{const o=[];while(o.length<len){const c=cmd();const p=o[o.length-1];
      if((c==='L'&&p==='R')||(c==='R'&&p==='L'))continue;if((c==='L'||c==='R')&&p===c&&o[o.length-2]===c)continue;if(c==='S'&&p==='S')continue;o.push(c)}return o};
    let prog;
    if(!useP1){const len=Math.min(12,3+Math.floor(n/2)+Math.floor(r()*3));prog={M:seq(len),P1:[],P2:[]}}
    else if(!useP2){const b=seq(3+Math.floor(r()*Math.min(4,2+n/40)));const M=[];const calls=2+Math.floor(r()*Math.min(4,1+n/25));
      for(let k=0;k<calls;k++){if(k&&r()<.45)M.push(...seq(1+Math.floor(r()*2)));M.push('1')}if(r()<.3)M.unshift(...seq(1));prog={M:M.slice(0,12),P1:b,P2:[]}}
    else{const b1=seq(2+Math.floor(r()*3)),b2=[];const k2=2+Math.floor(r()*3);for(let k=0;k<k2;k++){if(r()<.5)b2.push(...seq(1));b2.push('1')}
      const M=[];const calls=2+Math.floor(r()*3);for(let k=0;k<calls;k++){if(r()<.4)M.push(...seq(1));M.push(r()<.75?'2':'1')}if(!M.includes('2'))M.push('2');prog={M:M.slice(0,12),P1:b1,P2:b2.slice(0,8)}}
    const T=new Map();const h0=useH&&r()<.4?1:0;T.set(key(0,0),{h:h0});let x=0,y=0,d=Math.floor(r()*4),bad=false,cnt=new Map(),acts=0,mv=0;
    const stack=[{p:'M',i:0}];
    while(stack.length&&!bad&&acts<220){const fr=stack[stack.length-1],P=prog[fr.p];if(fr.i>=P.length){stack.pop();continue}
      const c=P[fr.i++];if(c==='1'||c==='2'){if(stack.length>8){bad=true;break}stack.push({p:c==='1'?'P1':'P2',i:0});continue}acts++;
      const cur=T.get(key(x,y));
      if(c==='L')d=(d+3)%4;else if(c==='R')d=(d+1)%4;
      else if(c==='S'){const k=key(x,y);cnt.set(k,(cnt.get(k)||0)+1)}
      else{const nx=x+BOTD[d][0],ny=y+BOTD[d][1],t=T.get(key(nx,ny));
        if(c==='F'){if(t){if(t.h!==cur.h)bad=true}else T.set(key(nx,ny),{h:cur.h})}
        else{if(t){if(!(t.h===cur.h+1||t.h<cur.h))bad=true}else{let h;if(cur.h<3&&(cur.h===0||r()<.6))h=cur.h+1;else h=Math.floor(r()*cur.h);T.set(key(nx,ny),{h})}}
        x=nx;y=ny;mv++}}
    if(bad||acts>=220)continue;
    let xs=[...T.keys()].map(k=>k.split(',').map(Number));const mnx=Math.min(...xs.map(p=>p[0])),mxx=Math.max(...xs.map(p=>p[0])),mny=Math.min(...xs.map(p=>p[1])),mxy=Math.max(...xs.map(p=>p[1]));
    if(mxx-mnx>6||mxy-mny>6)continue;
    const L=[...cnt].filter(([k,v])=>v%2).map(([k])=>k);
    if(L.length<(n<4?1:n<20?2:3)||mv<2)continue;
    /* 最後一個有效動作要是點燈，避免多餘尾巴 */
    if(!useP1)while(prog.M.length&&prog.M[prog.M.length-1]!=='S')prog.M.pop();else while(prog.M.length&&(prog.M[prog.M.length-1]==='L'||prog.M[prog.M.length-1]==='R'))prog.M.pop();
    L.forEach(k=>T.get(k).L=1);
    /* 驗證：用正式執行器跑一次一定全亮 */
    const res=botExec(T,{x:0,y:0,d},prog,400);if([...res.lit].filter(([k,v])=>v).length!==L.length)continue;
    const nUse=[...T.keys()].length;if(useP1&&acts<prog.M.length+prog.P1.length+prog.P2.length+2)continue;
    /* 加幾格裝飾地板（不影響原解） */
    const extra=Math.floor(nUse*(.15+r()*.25));for(let e=0;e<extra*4&&e<200;e++){const [px,py]=pick(r,xs);const dd=pick(r,BOTD),k=key(px+dd[0],py+dd[1]);if(T.has(k))continue;const nx2=px+dd[0],ny2=py+dd[1];if(nx2<mnx||nx2>mxx||ny2<mny||ny2>mxy)continue;T.set(k,{h:useH?Math.floor(r()*3):0});xs.push([nx2,ny2]);if(T.size>=nUse+extra)break}
    const sl=k=>Math.min(k==='M'?14:9,prog[k].length+(n<10?3:n<40?2:1));
    return{T,start:{x:0,y:0,d},sol:prog,slots:{M:Math.max(5,sl('M')),P1:prog.P1.length?sl('P1'):0,P2:prog.P2.length?sl('P2'):0},nL:L.length}}
  return null}
const bot={id:'bot',wing:'clockwork',name:'發條人偶',color:'#ffb84a',
  desc:'把指令排進發條人偶的程式槽，按「上發條」它就照順序做：前進、跳（往上一階或往下跳）、左轉、右轉、點燈。把所有藍色燈座點亮就過關。後面的關卡有「副程式 P1、P2」：主程式裡放一顆 ① 就會跑一次 P1 裡的全部指令，用來重複同樣的動作，程式槽不夠就得靠它。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#2a1a0a"/><path d="M38 18L62 30L38 42L14 30Z" fill="#4cc9f0" stroke="#0a1322" stroke-width="2"/><path d="M14 30V40L38 52V42Z" fill="#1a5a7a"/><path d="M62 30V40L38 52V42Z" fill="#134a66"/><rect x="31" y="14" width="14" height="16" rx="5" fill="#ffd27a" stroke="#6a3a08" stroke-width="2"/><circle cx="35" cy="21" r="1.8" fill="#2a1a0a"/><circle cx="41" cy="21" r="1.8" fill="#2a1a0a"/><path d="M45 18h6M48 15v6" stroke="#c98a2a" stroke-width="3" stroke-linecap="round"/><rect x="14" y="56" width="12" height="9" rx="3" fill="#5a7ab8"/><rect x="29" y="56" width="12" height="9" rx="3" fill="#d98a1a"/><rect x="44" y="56" width="12" height="9" rx="3" fill="#4cc9f0"/>',
  start(n0,el,ui){const n=hardN(n0);let bmp=0;
    const G=botGen(n0)||botGen(n0+1000),{T,start,sol,slots}=G,key=(x,y)=>x+','+y;
    const TW=60,TH=30,HH=15;const P=(x,y,h)=>[(x-y)*TW/2,(x+y)*TH/2-h*HH];
    let prog={M:[],P1:[],P2:[]},sel='M',running=false,won=false,hints=0,runs=0,timer=0,hist=[],lit=new Map(),bs={...start};
    const tiles=[...T.entries()].map(([k,v])=>{const [x,y]=k.split(',').map(Number);return{x,y,h:v.h,L:!!v.L,k}}).sort((a,b)=>(a.x+a.y)-(b.x+b.y)||a.h-b.h);
    let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;tiles.forEach(t=>{const [sx,sy]=P(t.x,t.y,t.h);mnx=Math.min(mnx,sx-TW/2);mxx=Math.max(mxx,sx+TW/2);mny=Math.min(mny,sy-TH/2-40);mxy=Math.max(mxy,sy+TH/2+(t.h+1)*HH)});
    let s='<defs><linearGradient id="cwbt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#d98a1a"/></linearGradient></defs>';
    tiles.forEach(t=>{const [sx,sy]=P(t.x,t.y,t.h),b=(t.h+1)*HH;const top=t.L?'#2f86b8':((t.x+t.y)%2?'#8a6a48':'#9a7a54');
      s+=`<path d="M${sx-TW/2} ${sy}L${sx} ${sy+TH/2}V${sy+TH/2+b}L${sx-TW/2} ${sy+b}Z" fill="#5a3a1e" stroke="#2a1608" stroke-width="1"/>`;
      s+=`<path d="M${sx+TW/2} ${sy}L${sx} ${sy+TH/2}V${sy+TH/2+b}L${sx+TW/2} ${sy+b}Z" fill="#3e2612" stroke="#2a1608" stroke-width="1"/>`;
      for(let k=1;k<=t.h;k++)s+=`<path d="M${sx-TW/2} ${sy+k*HH}L${sx} ${sy+TH/2+k*HH}L${sx+TW/2} ${sy+k*HH}" fill="none" stroke="#0000003a" stroke-width="1.2"/>`;
      s+=`<path class="cwtile" id="bt${t.k.replace(',','_').replace(/-/g,'m')}" d="M${sx} ${sy-TH/2}L${sx+TW/2} ${sy}L${sx} ${sy+TH/2}L${sx-TW/2} ${sy}Z" fill="${top}" stroke="#2a1608" stroke-width="1.5"/>`;
      s+=`<path d="M${sx} ${sy-TH/2+3}L${sx+TW/2-5} ${sy}" stroke="#ffffff30" stroke-width="2"/>`;
      if(t.L)s+=`<g id="bl${t.k.replace(',','_').replace(/-/g,'m')}" transform="translate(${sx} ${sy})"><ellipse rx="11" ry="5.5" fill="#0a3a5a" stroke="#9fe6ff" stroke-width="2"/><circle cy="-2" r="3" fill="#9fe6ff"/></g>`});
    s+=`<g id="cwb" class="cwbot"></g>`;
    el.innerHTML=`<div class="bk" style="gap:8px"><svg class="board" style="flex:1;min-height:0" viewBox="${mnx-8} ${mny-8} ${mxx-mnx+16} ${mxy-mny+16}" preserveAspectRatio="xMidYMid meet">${s}</svg>
      <div style="display:flex;flex-direction:column;gap:5px;width:min(100%,520px)" id="cwprog"></div>
      <div class="cwpal">${[['F','⬆','前進'],['J','⤒','跳'],['L','↶','左轉'],['R','↷','右轉'],['S','✦','點燈','lt'],['1','①','P1','p1'],['2','②','P2','p2']].filter(b=>(b[0]!=='1'||slots.P1)&&(b[0]!=='2'||slots.P2)&&(b[0]!=='J'||n>=6)).map(b=>`<button data-c="${b[0]}" class="${b[3]||''}">${b[1]}<small>${b[2]}</small></button>`).join('')}</div>
      <div class="nxpad"><button id="cwgo" class="on">▶ 上發條</button><button id="cwclr">⌫ 清空這排</button></div></div>`;
    const svg=el.querySelector('svg'),$b=svg.querySelector('#cwb'),pg=el.querySelector('#cwprog');
    const botSvg=d=>{const f=[[1,.5],[-1,.5],[-1,-.5],[1,-.5]][d],ex=f[0]*3.2,back=d>=2;
      return`<ellipse cy="2" rx="13" ry="6" fill="#0006"/><path d="M${f[0]*16} ${f[1]*16+2}l${-f[1]*6} ${f[0]*3}l${f[1]*6} ${-f[0]*3}l${f[1]*6} ${-f[0]*3}Z" fill="#ffd27a" stroke="#6a3a08" stroke-width="1.5"/>
      ${back?'':''}<rect x="-10" y="-26" width="20" height="24" rx="7" fill="url(#cwbt)" stroke="#6a3a08" stroke-width="2"/>
      <rect x="-7" y="-36" width="14" height="12" rx="5" fill="#ffe9a8" stroke="#6a3a08" stroke-width="2"/>
      ${back?`<rect x="-4" y="-33" width="8" height="3" rx="1.5" fill="#c98a2a"/>`:`<circle cx="${-3+ex}" cy="-31" r="2" fill="#2a1a0a"/><circle cx="${3+ex}" cy="-31" r="2" fill="#2a1a0a"/><path d="M${-2+ex} -27q2 1.5 4 0" stroke="#2a1a0a" stroke-width="1.3" fill="none"/>`}
      <g class="cwkey"><path d="M${-f[0]*13} -16h${-f[0]*7}M${-f[0]*20} -21v10" stroke="#c98a2a" stroke-width="3.5" stroke-linecap="round"/></g>
      <rect x="-7" y="-16" width="14" height="4" rx="2" fill="#6a3a08" opacity=".35"/>`};
    const place=(st,bump)=>{if(bump)bmp++;const t=T.get(key(st.x,st.y)),[sx,sy]=P(st.x,st.y,t.h);$b.setAttribute('transform',`translate(${sx} ${sy})`);$b.innerHTML=botSvg(st.d);if(bump){$b.classList.remove('cwbump');void $b.getBBox();$b.firstChild&&$b.classList.add('cwbump')}};
    const paintLit=()=>tiles.forEach(t=>{if(!t.L)return;const id=t.k.replace(',','_').replace(/-/g,'m'),on=lit.get(t.k);svg.querySelector('#bt'+id).setAttribute('fill',on?'#ffd23a':'#2f86b8');
      svg.querySelector('#bl'+id).innerHTML=on?'<ellipse rx="14" ry="7" fill="#fff6b0" opacity=".55"/><ellipse rx="10" ry="5" fill="#fff" stroke="#ffb800" stroke-width="2"/><circle cy="-3" r="3.5" fill="#fff"/>':'<ellipse rx="11" ry="5.5" fill="#0a3a5a" stroke="#9fe6ff" stroke-width="2"/><circle cy="-2" r="3" fill="#9fe6ff"/>'});
    const NM={M:'主程式',P1:'P1',P2:'P2'},GL={F:'⬆',J:'⤒',L:'↶',R:'↷',S:'✦','1':'①','2':'②'},CL={'1':'p1','2':'p2',S:'lt'};
    function drawProg(run){pg.innerHTML=['M','P1','P2'].filter(k=>slots[k]).map(k=>`<div class="cwrow ${sel===k?'sel':''}" data-p="${k}"><b>${NM[k]}</b><div class="cwslots">${Array.from({length:slots[k]},(_,i)=>{const c=prog[k][i];return`<i data-i="${i}" class="${c?'f '+(CL[c]||''):''}${run&&run.p===k&&run.i===i?' run':''}">${c?GL[c]:''}</i>`}).join('')}</div></div>`).join('');
      const used=prog.M.length+prog.P1.length+prog.P2.length;ui.moves(used);
      ui.tip(n===0?'點下面的指令放進主程式，再按「上發條」':`點亮 ${G.nL} 盞燈・空格 ${slots.M+slots.P1+slots.P2-used}`)}
    pg.onclick=e=>{if(running)return;const row=e.target.closest('.cwrow');if(!row)return;const p=row.dataset.p,sl=e.target.closest('i');
      if(sl&&prog[p][+sl.dataset.i]!==undefined){hist.push(JSON.stringify(prog));prog[p].splice(+sl.dataset.i,1);beep(380,.05)}sel=p;drawProg()};
    el.querySelector('.cwpal').onclick=e=>{const b=e.target.closest('button');if(!b||running||won)return;const c=b.dataset.c;
      if(prog[sel].length>=slots[sel]){beep(180,.1);JOY.pop('這排滿了','#ff6f61',sel==='M'&&slots.P1?'試試把重複的動作放進 P1':'');return}
      hist.push(JSON.stringify(prog));prog[sel].push(c);beep(620+prog[sel].length*20,.05);drawProg()};
    el.querySelector('#cwclr').onclick=()=>{if(running||!prog[sel].length)return;hist.push(JSON.stringify(prog));prog[sel]=[];beep(300,.06);drawProg()};
    const goB=el.querySelector('#cwgo');
    function reset(){clearTimeout(timer);running=false;bs={...start};lit=new Map();paintLit();place(bs);goB.textContent='▶ 上發條';drawProg()}
    function run(){if(won)return;if(running){reset();return}if(!prog.M.length){JOY.pop('主程式是空的','#ff6f61');return}
      running=true;runs++;goB.textContent='■ 停下';const acts=[];let allLit=-1;
      botExec(T,start,prog,300,(c,at,st,ok,l)=>{acts.push({c,at,st,ok,l:new Map(l)});if([...l.values()].filter(v=>v).length===G.nL){allLit=acts.length;return false}});
      let k=0;const step=()=>{if(!running)return;if(k>=acts.length){running=false;goB.textContent='▶ 再試一次';
          if(allLit>0){won=true;winFx();JOY.pop('全部點亮！','#ffd23a');setTimeout(()=>ui.win(hints===0?3:2,`用了 ${prog.M.length+prog.P1.length+prog.P2.length} 個指令`),600)}
          else{beep(200,.2,'sine',.05);JOY.pop(acts.length>=300?'停不下來了':'還有燈沒亮','#ff9f43','人偶回到起點，改一下程式再試');setTimeout(()=>{if(!running&&!won)reset()},1100)}
          drawProg();return}
        const a=acts[k++];bs=a.st;lit=a.l;place(bs,!a.ok);paintLit();drawProg(a.at);
        if(a.c==='S'&&a.ok){beep(lit.get(key(bs.x,bs.y))?990:440,.08);const t=T.get(key(bs.x,bs.y)),[sx,sy]=P(bs.x,bs.y,t.h);JOY.sparkAt&&JOY.sparkAt(svg,sx,sy,'#ffd23a')}
        else if(!a.ok)beep(160,.07);else beep(a.c==='J'?720:520,.03);
        timer=setTimeout(step,a.c==='L'||a.c==='R'?170:260)};step()}
    goB.onclick=run;
    const X11=GX11.bot(el,svg,()=>({tiles,P,T,lit,bs,running,won,bump:bmp}));place(bs);paintLit();drawProg();
    const fillHint=()=>{for(const k of['M','P1','P2']){const S=sol[k];for(let i=0;i<S.length;i++)if(prog[k][i]!==S[i]){prog[k]=prog[k].slice(0,i).concat([S[i]]);sel=k;return true}if(prog[k].length>S.length){prog[k]=S.slice();return true}}return false};
    return{destroy(){clearTimeout(timer);X11&&X11.destroy()},
      undo(){if(running||!hist.length)return;prog=JSON.parse(hist.pop());beep(380);drawProg()},
      hint(){if(running||won)return;hist.push(JSON.stringify(prog));if(fillHint()){hints++;beep(660,.12);drawProg();JOY.pop('提示放進一格','#ffd27a')}else{hist.pop();JOY.pop('程式已經對了，按上發條','#7ae582')}},
      gift(){if(running||won)return'';hist.push(JSON.stringify(prog));let k=0;while(k<3&&fillHint())k++;drawProg();return k?`幫你排好 ${k} 個指令`:''},
      _B:()=>({sol,load(p){prog=JSON.parse(JSON.stringify(p));drawProg()},run,get won(){return won}})};
  }};


