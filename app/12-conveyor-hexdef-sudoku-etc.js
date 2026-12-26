/* 14 卡片輸送帶 */
const conveyor={id:'conveyor',cat:'act',name:'卡片輸送帶',color:'#ffd166',desc:'點每一疊最上面的卡片送出。顏色和目前的箱子一樣就裝箱，不一樣會先放到暫存區；暫存區滿了就塞住輸了。沒有時間限制，慢慢想。後面會出現冰凍卡（再送出幾張才會融化）、問號神秘卡（送出才知道顏色）、上鎖的卡堆（送出帶鑰匙的卡才打開）。裝完所有箱子就過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="24" y="12" width="28" height="18" rx="3" fill="#f8961e"/><rect x="14" y="36" width="48" height="6" rx="3" fill="#3e5575"/><g><rect x="14" y="48" width="12" height="16" rx="2" fill="#4cc9f0"/><rect x="32" y="48" width="12" height="16" rx="2" fill="#ff6f61"/><rect x="50" y="48" width="12" height="16" rx="2" fill="#4cc9f0"/></g>',
  start(n0,el,ui){const n=hardN(n0,1.6);const XA={};const nE=AE(n);
    const r=rng(n0*719+3),K=Math.min(3+Math.floor(n/8),8),NB=Math.min(5+Math.floor(n/3),24+lvI(n,0,12)),COLS=n<10?4:5;let DK=n<20?6:5,chain=0;
    const boxes=[];for(let i=0;i<NB;i++)boxes.push(Math.floor(r()*K));
    const order=[],rem=boxes.map(()=>3);let dock=0;const sim=[];
    for(let b=0;b<NB;b++){
      let got=0;for(let k=sim.length-1;k>=0&&got<3;k--)if(sim[k].b===b){sim.splice(k,1);got++;dock--}
      while(got<3){const fut=[];for(let j=b+1;j<NB;j++)if(rem[j]>0&&!(j===b))fut.push(j);
        if(fut.length&&dock<DK-2&&r()<0.35+nE*0.004){const j=pick(r,fut.slice(0,4));rem[j]--;order.push(boxes[j]);sim.push({b:j});dock++}
        else{rem[b]--;order.push(boxes[b]);got++}}
    }
    const cols=Array.from({length:COLS},()=>[]);order.forEach(c=>cols[Math.floor(r()*COLS)].push(c));
    let cur=0,fill=0,dk=[],moves=0,fly=null;
    /* v21 企劃①：連鎖閃電郵箱（第 2 章起）：連續 3 張直送，下一個箱子只要 2 張 */
    let need=3,short=0;
    // v18：第3章起神秘萬用星卡（金色卡片一定能直接裝進目前的箱子）
    const WILD=new Set();if(n0>=20){const rw=rng(n0*7+1);cols.forEach((col,i)=>col.forEach((_,j)=>{if(j>0&&rw()<.07)WILD.add(i+','+j)}))}
    const isW=(i,j)=>WILD.has(i+','+(j+(cols[i].shifted|0)));
    /* 對照原作 Card Factory!：冰凍卡、神秘卡、鎖與鑰匙 */
    const ICE=new Map(),MYS=new Set(),KEY=new Set();let LOCK=-1;{const rm=rng(n0*13+5);cols.forEach((col,i)=>col.forEach((_,j)=>{if(j>0&&n>=4&&rm()<.08)ICE.set(i+','+j,2+Math.floor(rm()*2));else if(j>0&&n>=7&&rm()<.1)MYS.add(i+','+j)}));
      if(n>=11&&COLS>=4){LOCK=Math.floor(rm()*COLS);const others=[...Array(COLS).keys()].filter(i=>i!==LOCK&&cols[i].length>2);if(others.length){const k=pick(rm,others);KEY.add(k+','+(1+Math.floor(rm()*2)))}else LOCK=-1}}
    const ab=(i,j=0)=>i+','+(j+(cols[i].shifted|0));
    const tapOK=i=>cols[i].length&&i!==LOCK&&!(ICE.get(ab(i))>0);
    const CC=k=>COLORS[[0,1,2,3,4,5,6,7][k]];
    const A=arena(el,{
      up(x,y){
        if(fly)return;const w=400/COLS,i=Math.floor(x/w);if(y<360||i<0||i>=COLS||!cols[i].length)return;
        if(i===LOCK){PX.txt(200,350,'上鎖了！先送出鑰匙卡','#ffd166',15);beep(200,0.08);return}
        if(ICE.get(ab(i))>0){PX.txt(200,350,`冰凍中，再送 ${ICE.get(ab(i))} 張`,'#bfefff',15);beep(200,0.08);return}
        const k0=ab(i);if(MYS.has(k0)){MYS.delete(k0);PX.txt(i*w+w/2,360,'打開神秘卡！','#c9a7ff',16)}if(KEY.has(k0)){KEY.delete(k0);LOCK=-1;JOY.pop('鑰匙！','#ffd166','上鎖的卡堆打開了');beep(1320,0.15,'sine',0.06)}
        ICE.forEach((v,kk)=>{if(v>0)ICE.set(kk,v-1)});
        const wild=isW(i,0);let c=cols[i].shift();cols[i].shifted=(cols[i].shifted|0)+1;moves++;
        if(wild&&cur<NB&&c!==boxes[cur]){const want=boxes[cur],k=cols.findIndex(col=>col.includes(want));if(k>=0){const j=cols[k].indexOf(want);cols[k][j]=c;c=want;PX.txt(200,250,'萬用星卡！','#ffd166',22)}}
        if(c===boxes[cur]){fill++;PX.burst(130+fill*46,105,CC(c),8,120,3);beep(620,0.05);if(++chain%5===0){PX.txt(200,250,`直送 ×${chain}！`,'#ffd166',22);beep(1175,0.1,'sine',0.05)}if(n0>=10&&chain%3===0&&!short){short=1;PX.txt(200,280,'閃電郵箱：下一箱只要 2 張','#7dd8ff',18)}}else{dk.push(c);chain=0;beep(380,0.05)}
        while(fill>=need){cur++;fill=0;need=short?2:3;short=0;beep(880,0.1,'sine',0.06);if(cur>=NB)break;for(let k=0;k<dk.length&&fill<need;)if(dk[k]===boxes[cur]){dk.splice(k,1);fill++}else k++}
        if(cur<NB&&!cols.some((_,q)=>tapOK(q))&&cols.some(q=>q.length)){ICE.clear();LOCK=-1;PX.txt(200,300,'卡住了，自動解凍解鎖','#bfefff',16)}
        if(cur>=NB)A.end(ui,true,lvStars(DK-dk.length,DK-1,2),`裝完 ${NB} 箱`);else if(dk.length>DK)A.end(ui,false,0,`裝了 ${cur} / ${NB} 箱`,'暫存區塞滿了');
      },
      update(){},
      draw(c){if(GX10.on()){GX10.conveyor(c,A,{x:XA,cur,NB,boxes,fill,need,dk,DK,cols,COLS,MYS,ICE,KEY,isW,ab,LOCK,CC});return}
        D.rr(c,0,0,400,640,0,'#13213a');
        const sym=(k,x,y,s)=>{c.save();c.fillStyle='#ffffffd0';c.beginPath();c.arc(x,y,s*1.2,0,7);c.fill();c.restore();D.glyph(c,x,y,CC(k),s*1.5)};
        const card=(x,y,w,h,k,dim)=>{D.rr(c,x,y,w,h,8,CC(k));c.lineWidth=2;c.strokeStyle='#ffffff88';c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,6);c.stroke();if(!dim&&h>24)sym(k,x+w/2,y+Math.min(h/2,22),Math.min(9,h/4))};
        D.tx(c,`箱子 ${Math.min(cur+1,NB)} / ${NB}`,200,20,14,'#dfeaf7');
        if(cur<NB){const col=CC(boxes[cur]);SP.shadow(c,200,134,86,8,.5);D.rr(c,110,44,180,90,8,'#b98a52');SP.poly(c,[[110,44],[96,30],[180,30],[190,44]],'#d1a46a');SP.poly(c,[[290,44],[304,30],[220,30],[210,44]],'#d1a46a');D.rr(c,110,60,180,16,0,col);sym(boxes[cur],200,68,6);
          for(let k=0;k<3;k++){if(k<fill)card(132+k*46,84,40,42,boxes[cur]);else{c.save();c.setLineDash([4,3]);c.lineWidth=2;c.strokeStyle='#5a4028';c.beginPath();c.roundRect(132+k*46,84,40,42,6);c.stroke();c.restore()}}}
        for(let j=1;j<=4&&cur+j<NB;j++){const x=306+(j-1)*22;D.rr(c,x,74,18,28,4,'#b98a52');D.rr(c,x,82,18,6,0,CC(boxes[cur+j]))}
        D.rr(c,6,158,388,76,16,'#1a2028');c.lineWidth=2;c.strokeStyle=dk.length>=DK-1?'#ff6f61':'#3e4a5a';c.beginPath();c.roundRect(7,159,386,74,16);c.stroke();D.tx(c,`暫存區 ${dk.length} / ${DK}`,20,146,13,dk.length>=DK-1?'#ff6f61':'#c4d0de','left');
        for(let k=0;k<DK;k++){const x=16+k*(368/DK),w=368/DK-8;if(k<dk.length)card(x,170,w,52,dk[k]);else{c.fillStyle='#0d1218';c.beginPath();c.roundRect(x,170,w,52,8);c.fill()}}
        D.rr(c,0,248,400,20,6,'#2a3038');for(let k=0;k<14;k++){const rx=((k*32+A.t*60)%448)-24;D.ci(c,rx,258,7,'#7d8aa0');D.ci(c,rx,258,2,'#2a3038')}D.rr(c,0,246,400,4,2,'#9fb4d0');
        const w=400/COLS;
        cols.forEach((col,i)=>{const show=col.slice(0,6).reverse();SP.shadow(c,i*w+w/2,380+show.length*22+86,w*.4,6,.4);show.forEach((cc,j)=>{const top=j===show.length-1,y=380+j*22,kk=ab(i,show.length-1-j);if(MYS.has(kk)){D.rr(c,i*w+8,y,w-16,top?100:28,8,'#5a4a7a');if(top)D.tx(c,'?',i*w+w/2,y+50,34,'#e6d8ff')}else card(i*w+8,y,w-16,top?100:28,cc,!top);
          if(ICE.get(kk)>0){c.save();c.globalAlpha=.7;D.rr(c,i*w+8,y,w-16,top?100:28,8,'#dff6ff');c.restore();if(top)D.tx(c,'❄'+ICE.get(kk),i*w+w/2,y+70,16,'#2a6a9a')}
          if(KEY.has(kk)&&top){D.ci(c,i*w+w/2,y+80,11,'#ffd166');D.tx(c,'鑰',i*w+w/2,y+80,12,'#5a3408')}if(isW(i,show.length-1-j)){c.save();c.globalAlpha=top?.85:.6;D.rr(c,i*w+8,y,w-16,top?100:28,8,'#ffd166');c.restore();if(top)D.tx(c,'★',i*w+w/2,y+50,30,'#7a4a0e')}if(!top){c.globalAlpha=0.3;D.rr(c,i*w+8,y,w-16,28,10,'#000');c.globalAlpha=1}});
          if(i===LOCK&&col.length){c.save();c.globalAlpha=.75;D.rr(c,i*w+4,370,w-8,230,10,'#2a2030');c.restore();D.rr(c,i*w+w/2-14,440,28,24,5,'#ffd166');c.lineWidth=4;c.strokeStyle='#ffd166';c.beginPath();c.arc(i*w+w/2,440,9,Math.PI,0);c.stroke();D.tx(c,'上鎖',i*w+w/2,482,12,'#ffd166')}
          D.rr(c,i*w+w/2-14,610,28,18,9,'#0a1222');D.tx(c,String(col.length),i*w+w/2,619,12,'#dfeaf7')});
      }});
    return{destroy:A.stop,giftAt:[4,10],gift(){if(A.done)return'';DK+=2;return'暫存區多 2 格'}};
  }};

/* 15 六角合併塔防 */
const hexdef={id:'hexdef',cat:'act',name:'六角塔防',color:'#b388ff',desc:'按「買塔」隨機得到一座砲塔：直射塔（單體）、炸彈塔（範圍爆炸）、火箭塔（一路穿透）。把兩座同種同級的拖在一起合成更強的。每打完一波挑一個技能強化全隊。擋住每一波沿路下來的怪物疊疊樂。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M26 22L34 17L42 22V32L34 37L26 32Z" fill="#b388ff"/><path d="M42 40L50 35L58 40V50L50 55L42 50Z" fill="#b388ff"/><text x="34" y="29" font-size="9" font-weight="700" text-anchor="middle" fill="#2a0f14">2</text><circle cx="20" cy="52" r="6" fill="#ff6f61"/>',
  start(n,el,ui){const XA={},fc=FREE.run('hexdef');if(fc)n=24;const nE=fc?6:AE(n);
    const path=[[60,-20],[60,140],[340,140],[340,300],[60,300],[60,460],[340,460],[340,520]];
    const seg=[];let tot=0;for(let i=1;i<path.length;i++){const l=hyp(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);seg.push(l);tot+=l}
    const at=d=>{for(let i=0;i<seg.length;i++){if(d<=seg[i]){const t=d/seg[i];return[path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t]}d-=seg[i]}return path[path.length-1]};
    const slots=[];for(let row=0;row<3;row++)for(let k=0;k<5;k++){slots.push({x:80+k*62+(row%2?31:0),y:[220,380,80][row]+(row===2?0:0),lv:0,cd:0})}
    slots.forEach(s=>{if(s.y===80)s.y=220-0;});
    const S=[];[[220,5],[380,5],[560,5]].forEach(([y,c],row)=>{for(let k=0;k<c;k++)S.push({x:72+k*64+(row===1?28:0),y,lv:0,cd:0})});
    /* v24 工坊升級＋特殊敵人（盾兵、快腿、治療、分裂） */const pk=k=>PK('hexdef',k);for(let q=0;q<pk('start');q++)S[[6,7,8][q]].lv=1;
    let coins=30+pk('coin')*8,price=10,lives=10+pk('lives')*2,E=[],shots=[],wave=0,waves=fc?1e9:Math.min(16,4+Math.floor(nE/5)),wt=1.5,toSpawn=0,drag=null;
    /* 對照原作 Hex Defense!：多種塔（直射／範圍炸彈／穿透火箭）、合成、波間三選一技能 */
    const TT=[{k:'直',c:'#4cc9f0'},{k:'炸',c:'#ff9f40'},{k:'箭',c:'#ff5a6e'}],MD={rate:1,dmg:1,rg:0,aoe:1};if(fc){if(fc.cm===0)coins+=30;if(fc.cm===1)lives+=5;if(fc.cm===2)MD.rate=.85;if(fc.cm===3)MD.dmg=1.25;if(fc.cm===4)MD.aoe=1.5,MD.rg=12}let pickS=null,skillW=0;
    const SK=[['快速裝填','全塔攻速 +15%',()=>MD.rate*=.87],['強化彈藥','全塔傷害 +20%',()=>MD.dmg*=1.2],['鷹眼','全塔射程 +15',()=>MD.rg+=15],['戰利品','立刻拿 25 金幣',()=>coins+=25],['修補城牆','生命 +3',()=>lives+=3],['大爆炸','炸彈塔範圍 +30%',()=>MD.aoe*=1.3],['降價','買塔便宜 4 金',()=>price=Math.max(6,price-4)]];
    /* 不限波數時的血量：前面慢慢加，第 12 波後加快 */const gw=()=>Math.pow(1.1,wave)*Math.pow(1.08,Math.max(0,wave-12));S.forEach(s=>{if(s.lv)s.t=0});const rndT=()=>{const q=Math.random();return n<3?0:q<.5?0:q<.78?1:2};
    const A=arena(el,{
      down(x,y){if(pickS)return;const s=S.find(s=>s.lv&&hyp(s.x-x,s.y-y)<26);if(s)drag=s},
      up(x,y){
        if(pickS){pickS.forEach((q,i)=>{if(inR(x,y,[40,200+i*90,320,70])){q[2]();pickS=null;beep(880,0.1);JOY.pop(q[0],'#ffd166',q[1])}});return}
        if(drag){
          /* v21 企劃①：3 級以上點一下切換形態（第 2 章起）：雷射／寒冰／迫擊 */
          if(n>=10&&drag.lv>=3&&hyp(drag.x-x,drag.y-y)<20){drag.fm=((drag.fm||0)+1)%3;const F=['雷射狙擊','寒冰緩速','星爆迫擊'][drag.fm];PX.txt(drag.x,drag.y-34,F,'#ffd166',16);beep(900,0.08);drag=null;return}
          const t=S.find(s=>s!==drag&&hyp(s.x-x,s.y-y)<28);if(t&&t.lv===drag.lv&&(t.t|0)===(drag.t|0)&&t.lv<6){t.lv++;drag.lv=0;beep(800,0.12)}else if(t&&!t.lv){t.lv=drag.lv;t.fm=drag.fm;t.t=drag.t;drag.lv=0}
          /* v21 企劃③：拖兩座不同等級的塔直接互換位置 */
          else if(t&&t.lv){[t.lv,drag.lv]=[drag.lv,t.lv];[t.fm,drag.fm]=[drag.fm,t.fm];[t.t,drag.t]=[drag.t,t.t];if(t.lv===drag.lv)PX.txt(t.x,t.y-30,'種類不同不能合成','#ffcf8a',12);beep(560,0.06)}drag=null;return}
        if(inR(x,y,[230,596,150,40])&&coins>=price){const e=S.filter(s=>!s.lv);if(e.length){const s2=pick(Math.random,e);s2.lv=1;s2.t=rndT();s2.fm=0;coins-=price;price+=4;beep(600,0.06);PX.txt(s2.x,s2.y-30,['直射塔','炸彈塔','火箭塔'][s2.t],TT[s2.t].c,14)}}
      },
      update(dt){
        if(pickS)return;
        if(wave>=1&&skillW<wave&&toSpawn<=0&&!E.length&&wave<waves){skillW=wave;pickS=shuffle(Math.random,SK.slice()).slice(0,3);return}
        if(toSpawn<=0&&!E.length&&wave<waves&&(wt-=dt)<=0){wave++;toSpawn=Math.min(34,5+wave*2)+(fc?0:Math.floor(nE/5));wt=2.2;if(fc&&wave%5===0){const h=Math.round((30+wave*14)*gw());E.push({d:-40,hp:h,mhp:h,sp:26,ty:'',gold:1,boss:1});JOY.pop('首領來了！','#ff6f61',`第 ${wave} 波`)}else if(fc)PX.txt(200,300,`第 ${wave} 波`,'#ffe6a8',22)}
        if(toSpawn>0&&(wt-=dt)<=0){wt=Math.max(0.35,0.9-nE*0.008);toSpawn--;const ty=Math.random()<.5?'':pick(Math.random,['fast',...(n>=10?['shield']:[]),...(n>=20?['heal']:[]),...(n>=30?['split']:[])]);const h=Math.round((2+wave*1.5+nE*0.6)*(Math.random()<0.15?3:1)*(ty==='fast'?.55:1)*(fc?gw():1)),gold=!ty&&Math.random()<0.08;E.push({d:0,hp:h,mhp:h,sp:(45+nE*0.5)*(ty==='fast'?1.8:1),gold,ty,sh:ty==='shield'?2:0,ht:2})}
        for(const e of E){if(e.ty==='heal'&&(e.ht-=dt)<=0){e.ht=2;E.forEach(o=>{if(o!==e&&Math.abs(o.d-e.d)<70)o.hp=Math.min(o.mhp,o.hp+o.mhp*.15)});const q=at(e.d);PX.ring(q[0],q[1],'#7dff8a',50)}if(e.slow>0)e.slow-=dt;e.d+=e.sp*(e.slow>0?.5:1)*dt;if(e.d>=tot){e.hp=0;lives-=e.boss?5:1;beep(140,0.15,'sine',0.06)}}
        for(const s of S){if(!s.lv)continue;s.cd-=dt;if(s.cd>0)continue;const T2=s.t|0,rg=90+s.lv*12+pk('range')*8+MD.rg+(T2===2?20:0);let best=null;for(const e of E){if(e.hp<=0)continue;const [ex,ey]=at(e.d);if(hyp(ex-s.x,ey-s.y)<rg&&(!best||e.d>best.d))best=e}
          if(best){s.cd=0.6*(1-.06*pk('rate'))*MD.rate*(T2===1?1.8:T2===2?1.5:1);{const q=at(best.d);s.ang=Math.atan2(q[1]-s.y+4,q[0]-s.x)}const fm=s.lv>=3&&T2===0?s.fm||0:-1;let dmg=2**(s.lv-1)*1.6*MD.dmg;const [ex,ey]=at(best.d);
            if(T2===1){const R2=40*MD.aoe;E.forEach(o=>{if(o!==best&&o.hp>0){const p=at(o.d);if(hyp(p[0]-ex,p[1]-ey)<R2)o.hp-=dmg*.7}});PX.ring(ex,ey,'#ff9f40',R2)}
            if(T2===2){const a=Math.atan2(ey-s.y,ex-s.x);E.forEach(o=>{if(o!==best&&o.hp>0){const p=at(o.d),vx=p[0]-s.x,vy=p[1]-s.y,along=vx*Math.cos(a)+vy*Math.sin(a),perp=Math.abs(-vx*Math.sin(a)+vy*Math.cos(a));if(along>0&&along<rg+60&&perp<16)o.hp-=dmg*.9}});shots.push({x1:s.x,y1:s.y,x2:s.x+Math.cos(a)*(rg+60),y2:s.y+Math.sin(a)*(rg+60),l:.12,rk:1})}
            if(fm===1){dmg*=.6;best.slow=1.2}else if(fm===2){dmg*=.8;E.forEach(o=>{if(o!==best&&o.hp>0){const p=at(o.d);if(hyp(p[0]-ex,p[1]-ey)<44)o.hp-=dmg}});PX.ring(ex,ey,'#ff9f40',40)}else if(fm===0&&n>=10)dmg*=1.3;
            if(best.sh>0){best.sh--;PX.txt(ex,ey-14,'擋！','#9be7ff',12)}else best.hp-=dmg;shots.push({x1:s.x,y1:s.y,x2:ex,y2:ey,l:0.08});if(best.hp<=0){if(best.ty==='split')for(let q=0;q<2;q++)E.push({d:best.d-q*10,hp:Math.ceil(best.mhp*.35),mhp:Math.ceil(best.mhp*.35),sp:best.sp*1.2,ty:''});const g2=Math.round((2+Math.floor(best.mhp/6))*(best.gold?4:1)*(1+.15*pk('bounty')));if(best.gold)PX.ring(ex,ey,'#ffd166',40);coins+=g2;PX.burst(ex,ey,'#ff9f80',8,120,2.5);PX.txt(ex,ey-14,'+'+g2,'#ffd166',14)}}}
        shots=shots.filter(s=>(s.l-=dt)>0);E=E.filter(e=>e.hp>0);
        if(fc&&lives<=0){fc.sc=[wave-1];return A.end(ui,wave>4,wave>=16?3:wave>=9?2:1,`守住 ${wave-1} 波`,'防線被突破')}if(lives<=0)A.end(ui,false,0,`撐到第 ${wave} / ${waves} 波`,'防線被突破');
        else if(wave>=waves&&toSpawn<=0&&!E.length)A.end(ui,true,lvStars(lives,9,5),`剩 ${lives} 條命`);
      },
      draw(c){if(GX10.on()){GX10.hexdef(c,A,{x:XA,n,S,E,at,drag,shots,wave,waves,lives,coins,price,pickS});return}
        D.rr(c,0,0,400,640,0,'#0f1a2b');
        c.lineJoin='round';c.lineCap='round';const road=(w,col)=>{c.beginPath();path.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=w;c.strokeStyle=col;c.stroke()};
        road(46,'#5a4a3a');road(38,'#a07a52');road(28,'#b88c5e');c.save();c.setLineDash([3,14]);road(22,'#8a6a46');c.restore();
        const hex=(x,y,R,f)=>{c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;c.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))}c.closePath();c.fillStyle=f;c.fill()};
        const TC=['','#b388ff','#4cc9f0','#8ac926','#ffd166','#f8961e','#ff6f61'];
        const tower=(x,y,lv,ang,t)=>{hex(x,y+3,27,'#00000055');hex(x,y,27,shade(TC[lv],-.45));hex(x,y-2,23,TC[lv]);for(let q=0;q<6;q++){const qa=q*Math.PI/3+Math.PI/6;c.fillStyle=shade(TC[lv],-.6);c.beginPath();c.arc(x+Math.cos(qa)*19.5,y-2+Math.sin(qa)*19.5,2.2,0,7);c.fill();c.fillStyle='#ffffff99';c.beginPath();c.arc(x+Math.cos(qa)*19.5-.6,y-2.6+Math.sin(qa)*19.5,.9,0,7);c.fill()}c.strokeStyle='#181022';c.lineWidth=1.5;c.beginPath();for(let q=0;q<6;q++){const qa=q*Math.PI/3+Math.PI/6;c.lineTo(x+Math.cos(qa)*27,y+Math.sin(qa)*27)}c.closePath();c.stroke();hex(x,y-4,16,shade(TC[lv],.3));for(let q=0;q<lv;q++)SP.star(c,x-((lv-1)*5)+q*10,y+16,3.5,'#ffd166');c.save();c.translate(x,y-4);c.rotate(ang||-Math.PI/2);D.rr(c,0,-4,18+lv,(t|0)===1?12:8,3,(t|0)===2?'#8a1f2a':'#3d4a60');c.restore();D.ci(c,x,y-4,9,TT[t|0].c);D.tx(c,TT[t|0].k,x,y-4,10,'#0a1222');
          for(let k=0;k<lv;k++)SP.star(c,x-(lv-1)*4+k*8,y+15,3.5,'#fff')};
        const FMC=['#ff5a6e','#9be7ff','#ffb347'];
        S.forEach(s=>{if(drag===s)return;if(s.lv){tower(s.x,s.y,s.lv,s.ang,s.t);if(n>=10&&s.lv>=3&&!(s.t|0)){D.ci(c,s.x+18,s.y-18,7,FMC[s.fm||0]);D.tx(c,'雷冰炮'[s.fm||0],s.x+18,s.y-18,9,'#0a1222')}}else{hex(s.x,s.y+2,26,'#00000040');hex(s.x,s.y,26,'#5d6b7d');hex(s.x,s.y,20,'#4a5565')}});
        if(drag){c.globalAlpha=.85;tower(A.ptr.x,A.ptr.y,drag.lv,0,drag.t);c.globalAlpha=1}
        E.forEach(e=>{const [x,y]=at(e.d);const k=Math.min(4,1+Math.floor(e.hp/8));SP.shadow(c,x,y+12,13,4,.4);if(e.gold)SP.glow(c,x,y,24,'#ffd166',.7);const ecol=e.gold?'#ffd166':e.ty==='fast'?'#ffd447':e.ty==='heal'?'#5ee07a':e.ty==='split'?'#b06bff':'#ff6f61';for(let i=0;i<k-1;i++){const wob=Math.sin(A.t*8+i+e.d*.05)*1.5;c.beginPath();c.roundRect(x-12+wob,y+4-i*9,24,11,5);c.lineWidth=2;c.strokeStyle='#181022';c.stroke();[[-7],[7]].forEach(([fx])=>{c.fillStyle='#181022';c.fillRect(x+fx+wob-1,y+13-i*9,2,4)});D.rr(c,x-12+wob,y+4-i*9,24,11,5,e.gold?['#ffd166','#ffe08a','#f8b400','#ffd166'][i]:e.ty==='fast'?['#ffd447','#ffe98a','#f8b400','#ffd447'][i]:e.ty==='heal'?['#5ee07a','#9bf0a8','#3ab05a','#5ee07a'][i]:e.ty==='split'?['#b06bff','#d0a0ff','#8a4bd0','#b06bff'][i]:['#ff6f61','#ff9f80','#ff4d6d','#d6458f'][i])}if(e.sh>0){c.beginPath();c.arc(x,y-k*4,18,0,7);c.lineWidth=3;c.strokeStyle='#9be7ff';c.stroke()}if(e.ty==='heal')D.tx(c,'+',x,y-k*9-4,14,'#fff');
          const ty=y+4-(k-1)*9;SP.blob(c,x+Math.sin(A.t*8+e.d*.05)*1.5,ty+4,11,ecol,{kind:e.ty==='fast'?'goblin':'slime',noShadow:1});D.tx(c,String(Math.ceil(e.hp)),x,ty-14,12,'#fff')});
        shots.forEach(s=>{D.ln(c,s.x1,s.y1-4,s.x2,s.y2,5,'#ffd16655');D.ln(c,s.x1,s.y1-4,s.x2,s.y2,2,'#fff3b0');D.ci(c,s.x2,s.y2,5,'#fff3b0')});
        D.rr(c,10,594,212,42,12,'#0a1222bb');SP.heart(c,24,606,6,'#ff6f61');D.tx(c,`第 ${wave} / ${waves} 波・生命 ${lives}`,36,606,13,'#fff','left');SP.coin(c,24,626,6);D.tx(c,`金幣 ${coins}`,36,627,13,'#ffd166','left');
        D.btn(c,230,596,150,40,`買塔 ${price}`,coins>=price?'#b388ff':'#1f3150',coins>=price?'#2a0f14':'#7d93b0');
        if(pickS){c.fillStyle='#000b';c.fillRect(0,0,400,640);D.tx(c,`第 ${wave} 波結束！挑一個技能`,200,160,21,'#ffe6a8');pickS.forEach((q,i)=>{SP.card(c,40,200+i*90,320,70,'#b388ff',{art:false});D.tx(c,q[0],200,226+i*90,17,'#2a0f14');D.tx(c,q[1],200,250+i*90,13,'#3a1a5a')})}
      }});
    return{destroy:A.stop,gift(){if(A.done)return'';const e=S.filter(s=>!s.lv);if(e.length){const s2=pick(Math.random,e);s2.lv=2;s2.t=rndT()}coins+=20;return e.length?'空投一座 2 級塔，再送 20 金幣':'送你 20 金幣'}};
  }};

/* ========== 新增益智共用 ========== */
const winFx=()=>[660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09));
const svgPt=(svg,e)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
const starBy=(m,par,h)=>m<=par*2+3&&h<3?3:2;
const pc=m=>{let c=0;while(m){m&=m-1;c++}return c};

/* ========== 遊戲：數獨 ========== */
function sdSolve(a,N,bx,limit,r){
  const R=new Array(N).fill(0),C=new Array(N).fill(0),B=new Array(N).fill(0),full=(1<<(N+1))-2,vals=[...Array(N)].map((_,k)=>k+1);
  a=a.slice();let cnt=0,sol=null;
  for(let i=0;i<N*N;i++)if(a[i]){const m=1<<a[i];R[(i/N)|0]|=m;C[i%N]|=m;B[bx[i]]|=m}
  (function rec(){
    let bi=-1,bm=0,bc=99;
    for(let i=0;i<N*N;i++)if(!a[i]){const m=full&~(R[(i/N)|0]|C[i%N]|B[bx[i]]),c=pc(m);if(c<bc){bc=c;bi=i;bm=m;if(c<2)break}}
    if(bi<0){cnt++;if(!sol)sol=a.slice();return cnt>=limit}
    if(!bc)return false;
    const y=(bi/N)|0,x=bi%N,b=bx[bi];
    for(const v of r?shuffle(r,vals.slice()):vals){const m=1<<v;if(!(bm&m))continue;
      a[bi]=v;R[y]|=m;C[x]|=m;B[b]|=m;
      if(rec())return true;
      a[bi]=0;R[y]&=~m;C[x]&=~m;B[b]&=~m}
    return false})();
  return{cnt,sol};
}
function sdGen(n0){const n=hardN(n0);
  const [N,bw,bh]=n<10?[4,2,2]:n<25?[6,3,2]:[9,3,3];
  const r=rng(n0*6007+31),bx=[...Array(N*N)].map((_,i)=>Math.floor(((i/N)|0)/bh)*(N/bw)+Math.floor(i%N/bw));
  const sol=sdSolve(Array(N*N).fill(0),N,bx,1,r).sol;
  const givens=N===4?Math.max(5,9-Math.floor(n/2)):N===6?Math.max(13,21-Math.floor((n-10)/2)):Math.max(n<60?25:lvI(n,24,20),38-Math.floor((n-25)/2.6));
  const g=sol.slice();let left=N*N;
  for(const i of shuffle(r,[...Array(N*N).keys()])){
    if(left<=givens)break;
    const v=g[i];g[i]=0;
    if(sdSolve(g,N,bx,2).cnt!==1)g[i]=v;else left--;
  }
  return{N,bw,bh,bx,sol,g};
}
const sudoku={id:'sudoku',name:'數獨',color:'#ffd166',desc:'點一格再按下方數字填入。每一橫列、每一直行、每個粗框區塊裡，數字都不能重複。填錯的數字會變紅色。按「✎」切換筆記模式，可以在格子裡寫小小的候選數字；填對一格時，同排、同列、同宮的筆記會自動擦掉。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M28 8V68M48 8V68M8 28H68M8 48H68" stroke="#2c4570" stroke-width="3"/><g font-size="15" font-weight="800" text-anchor="middle" font-family="system-ui"><text x="18" y="24" fill="#eaf4ff">3</text><text x="58" y="44" fill="#eaf4ff">1</text><text x="38" y="64" fill="#ffd166">2</text><text x="38" y="24" fill="#ffd166">4</text></g>',
  start(n0,el,ui){const n=hardN(n0);
    const S=sdGen(n0),{N,bw,bh,bx,sol}=S,g=S.g.slice(),giv=S.g.map(v=>v>0),Z=100,T=N*Z;
    let sel=giv.indexOf(false),moves=0,miss=0,hints=0,won=false,hist=[];
    /* 對照原作經典數獨 App：筆記（候選數字）模式＋自動清除筆記 */let noteM=false;const NT=[...Array(N*N)].map(()=>new Set());
    let cells='',lines='';
    for(let i=0;i<N*N;i++){const x=i%N*Z,y=Math.floor(i/N)*Z;cells+=`<rect id="r${i}" x="${x}" y="${y}" width="${Z}" height="${Z}"/><text id="t${i}" x="${x+50}" y="${y+53}" text-anchor="middle" dominant-baseline="middle" font-size="${N===9?60:64}" font-weight="700"></text><g id="n${i}" font-size="26" font-weight="700" fill="#2f6fd0" text-anchor="middle" dominant-baseline="middle" pointer-events="none"></g>`}
    for(let k=0;k<=N;k++){lines+=`<line x1="${k*Z}" y1="0" x2="${k*Z}" y2="${T}" stroke="${k%bw?'#2c4570':'#8fa6c4'}" stroke-width="${k%bw?2:6}"/><line x1="0" y1="${k*Z}" x2="${T}" y2="${k*Z}" stroke="${k%bh?'#2c4570':'#8fa6c4'}" stroke-width="${k%bh?2:6}"/>`}
    // v18：第2章起鍊金珍珠（兩格之間的白珍珠＝兩數差 1），第4章起殺手求和框（虛線框裡的數字加起來等於角落的數）
    let extra='';const rx=rng(n0*131+17),PL3=[],CG3=[];
    if(n0>=10){const pr=[];for(let i=0;i<N*N;i++){if(i%N<N-1&&Math.abs(sol[i]-sol[i+1])===1)pr.push([i,i+1]);if(i+N<N*N&&Math.abs(sol[i]-sol[i+N])===1)pr.push([i,i+N])}
      shuffle(rx,pr.filter(([a,b])=>!giv[a]||!giv[b])).slice(0,Math.min(pr.length,Math.round(N*1.2))).forEach(([a,b])=>{PL3.push([a,b]);const h=b===a+1,cx=(a%N+(h?1:.5))*Z,cy=(Math.floor(a/N)+(h?.5:1))*Z;extra+=`<circle class="prl" cx="${cx}" cy="${cy}" r="11"/>`})}
    if(n0>=30){const used=new Set(),cg=[];for(const i of shuffle(rx,[...Array(N*N).keys()])){if(cg.length>=Math.min(6,3+Math.floor((n-30)/10)))break;if(used.has(i)||giv[i])continue;
        const nb=[i+1,i+N].filter(j=>j<N*N&&(j!==i+1||i%N<N-1)&&!used.has(j)&&!giv[j]);if(!nb.length)continue;const c=[i,pick(rx,nb)];
        const nb2=[c[1]+1,c[1]+N].filter(j=>j<N*N&&(j!==c[1]+1||c[1]%N<N-1)&&!used.has(j)&&!giv[j]&&!c.includes(j));if(nb2.length&&rx()<.5)c.push(pick(rx,nb2));c.forEach(j=>used.add(j));cg.push(c)}
      cg.forEach(c=>{const m=Math.min(...c);c.forEach(j=>{const x=j%N*Z,y=Math.floor(j/N)*Z;extra+=`<rect class="cage" x="${x+7}" y="${y+7}" width="${Z-14}" height="${Z-14}" rx="8"/>`});
        const sum=c.reduce((t,j)=>t+sol[j],0);CG3.push({c,sum});extra+=`<text class="cgs" x="${m%N*Z+12}" y="${Math.floor(m/N)*Z+26}">${sum}</text>`})}
    el.innerHTML=`<div class="bk" style="gap:12px"><svg class="board" style="flex:1;min-height:0" viewBox="-6 -6 ${T+12} ${T+12}" preserveAspectRatio="xMidYMid meet">${cells}${lines}${extra}</svg><div class="pad" style="grid-template-columns:repeat(${N+2},minmax(0,1fr))">${[...Array(N)].map((_,k)=>`<button data-v="${k+1}">${k+1}</button>`).join('')}<button data-v="0" aria-label="清除">⌫</button><button data-v="-1" class="sdn" aria-label="筆記">✎</button></div></div>`;
    const svg=el.querySelector('svg'),q=s=>svg.querySelector(s);
    const X3=TOYG.sudoku(el,svg,()=>({N,bw,bh,g,giv,sol,sel,peer,NT,noteM,PL:PL3,CG:CG3}));
    const peer=(a,b)=>a%N===b%N||((a/N)|0)===((b/N)|0)||bx[a]===bx[b];
    function draw(){
      const sv=sel>=0?g[sel]:0;
      for(let i=0;i<N*N;i++){
        q('#r'+i).setAttribute('fill',i===sel?'#3b5d8f':sv&&g[i]===sv?'#2f4d78':sel>=0&&peer(i,sel)?'#1a2c4a':'#1f3150');
        const t=q('#t'+i);t.textContent=g[i]||'';t.setAttribute('fill',giv[i]?'#eaf4ff':g[i]!==sol[i]?'#ff6f61':'#ffd166');
        const nt=q('#n'+i),x0=i%N*Z,y0=Math.floor(i/N)*Z;nt.innerHTML=g[i]?'':[...NT[i]].map(d=>`<text x="${x0+20+((d-1)%3)*30}" y="${y0+22+Math.floor((d-1)/3)*29}">${d}</text>`).join('');
      }
      const nb=el.querySelector('.sdn');if(nb){nb.style.background=noteM?'#ffd166':'';nb.style.color=noteM?'#2a0f14':''}
      ui.moves(moves);ui.tip(miss?`填錯 ${miss} 次`:n===0?'點空格，再按下面的數字。':'');
    }
    svg.addEventListener('click',e=>{if(won)return;const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);if(x<0||y<0||x>=N||y>=N)return;sel=y*N+x;beep(480,0.03);draw()});
    el.querySelector('.pad').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||won)return;const v=+b.dataset.v;if(v<0){noteM=!noteM;beep(600,0.04);draw();ui.tip(noteM?'筆記模式：點數字寫候選，再點一次擦掉':'');return}if(sel<0||giv[sel])return;
      if(noteM&&v>0&&!g[sel]){hist.push(['note',sel,v]);NT[sel].has(v)?NT[sel].delete(v):NT[sel].add(v);beep(700,0.03);draw();return}
      if(g[sel]===v)return;
      hist.push([sel,g[sel]]);g[sel]=v;if(v){moves++;if(v!==sol[sel]){miss++;streak=0;beep(200,0.12,'sine')}else{beep(520+v*20);streak++;unit(sel);for(let j=0;j<N*N;j++)if(peer(j,sel))NT[j].delete(v)}}draw();
      if(streak>=6){streak=0;const i=reveal(1);if(i.length)JOY.pop('手感正熱！','#ffd166','連對 6 格，送你 1 格')}check()});
    let streak=0;
    function reveal(k){const e=shuffle(Math.random,[...Array(N*N).keys()].filter(i=>g[i]!==sol[i])).slice(0,k);e.forEach(i=>{g[i]=sol[i];JOY.sparkEl(q('#r'+i),'#ffd166')});draw();return e}
    function unit(i){const y=(i/N)|0,x=i%N,ok=f=>{const c=[...Array(N*N).keys()].filter(f);return c.every(j=>g[j]===sol[j])?c:null};
      [ok(j=>((j/N)|0)===y),ok(j=>j%N===x),ok(j=>bx[j]===bx[i])].forEach((c,k)=>{if(c)c.forEach((j,m)=>{if(m%2===0)JOY.sparkEl(q('#r'+j),['#ffd166','#4cc9f0','#ff9fd2'][k],m/2)})})}
    function check(){if(g.every((v,i)=>v===sol[i])){won=true;let s=miss<=3&&hints<3?3:2;winFx();ui.win(s,miss?`填錯 ${miss} 次`:'一次都沒填錯！')}}
    draw();
    return{undo(){if(won||!hist.length)return;const h=hist.pop();if(h[0]==='note'){const [,i,d]=h;NT[i].has(d)?NT[i].delete(d):NT[i].add(d);sel=i;beep(380);draw();return}const [i,p]=h;g[i]=p;sel=i;beep(380);draw()},
      hint(){if(won)return;let i=sel>=0&&!giv[sel]&&g[sel]!==sol[sel]?sel:g.findIndex((v,k)=>v!==sol[k]);if(i<0)return;g[i]=sol[i];giv[i]=true;sel=i;hints++;beep(660,0.12);draw();check()},
      gift(){if(won)return'';
      /* v21 企劃③：透視鏡（第 2 章起）：一次揭開還沒填完的一整個宮格 */
      if(n0>=10){const bs=[...new Set(bx)].filter(b=>[...Array(N*N).keys()].some(i=>bx[i]===b&&g[i]!==sol[i]));if(bs.length){const b=pick(Math.random,bs),e=[...Array(N*N).keys()].filter(i=>bx[i]===b&&g[i]!==sol[i]);e.forEach(i=>{g[i]=sol[i];JOY.sparkEl(q('#r'+i),'#ffd166')});draw();check();return`透視鏡：揭開一整個宮格（${e.length} 格）`}}
      const e=reveal(3);check();return e.length?`幫你填好 ${e.length} 格`:''},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 遊戲：接水管 ========== */
const rot4=(m,k)=>{k=((k%4)+4)%4;for(;k>0;k--)m=((m<<1)|(m>>3))&15;return m};
function ppGen(n0){const n=hardN(n0);
  const [W,H]=n<6?[4,5]:n<18?[5,6]:n<32?[5,7]:n<46?[6,8]:n<130?[7,9]:n<220?[8,10]:[9,11],N=W*H;
  const step=(i,d)=>{const x=i%W,y=(i/W)|0;if(d===0)return y?i-W:-1;if(d===1)return x<W-1?i+1:-1;if(d===2)return y<H-1?i+W:-1;return x?i-1:-1};
  for(let a=0;;a++){
    const r=rng(n0*1777+a*31+3),m=new Array(N).fill(0),src=Math.floor(H/2)*W+Math.floor(W/2),inT=new Set([src]),fr=[];
    const add=i=>{for(let d=0;d<4;d++){const j=step(i,d);if(j>=0&&!inT.has(j))fr.push([i,d,j])}};
    add(src);
    while(inT.size<N){const k=Math.floor(r()*fr.length),[i,d,j]=fr[k];fr.splice(k,1);if(inT.has(j))continue;
      if(pc(m[i])>=3&&r()<0.75&&fr.some(f=>!inT.has(f[2])&&f[0]!==i)){fr.push([i,d,j]);continue}
      m[i]|=1<<d;m[j]|=1<<((d+2)%4);inT.add(j);add(j)}
    const rot=m.map(()=>Math.floor(r()*4));let par=0;
    m.forEach((v,i)=>{const per=v===15?1:(v===5||v===10)?2:4;par+=(per-rot[i]%per)%per});
    if(par<Math.min(3+n,N*1.4)&&a<30)continue;
    return{W,H,m,rot,src,par,step};
  }
}
const pipes={id:'pipe',name:'接水管',color:'#4cc9f0',desc:'點水管讓它轉 90 度。把所有水管接成一整片，讓水從中間的水龍頭流到每一格，而且沒有任何開口漏水。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M8 38H38V8M38 38V68M38 38H68" stroke="#4cc9f0" stroke-width="10" fill="none"/><circle cx="38" cy="38" r="10" fill="#ffd166"/>',
  start(n0,el,ui){const n=hardN(n0);
    const P=ppGen(n0),{W,H,src,step}=P,N=W*H,rot=P.rot.slice(),fix=new Array(N).fill(false),m=P.m.slice();
    // v18：第2章起水車渦輪（水流到渦輪會自動修好旁邊的管子），第4章起雙源匯流（太陽泉、月光泉各自成一片，不能混流）
    const rv=rng(n0*577+3);let moon=-1;
    if(n0>=30){const par=new Array(N).fill(-1),dep=new Array(N).fill(0),ord=[src],sz=new Array(N).fill(1);const seen=new Set([src]);
      for(let q=0;q<ord.length;q++){const i=ord[q];for(let d=0;d<4;d++)if(m[i]>>d&1){const j=step(i,d);if(j>=0&&!seen.has(j)){seen.add(j);par[j]=i;dep[j]=dep[i]+1;ord.push(j)}}}
      for(let q=ord.length-1;q>0;q--)sz[par[ord[q]]]+=sz[ord[q]];
      const c=ord.filter(j=>j!==src&&dep[j]>=2&&sz[j]>=N*.3&&sz[j]<=N*.65&&pc(m[par[j]])>=2&&pc(m[j])>=2);
      if(c.length){moon=pick(rv,c);const i=par[moon];for(let d=0;d<4;d++)if(step(i,d)===moon){m[i]&=~(1<<d);m[moon]&=~(1<<((d+2)%4))}}}
    const TURB=new Set();if(n0>=10){const c=shuffle(rv,[...Array(N).keys()].filter(i=>i!==src&&i!==moon));c.slice(0,n<30?2:3).forEach(i=>TURB.add(i))}
    const turbDone=new Set();
    let moves=0,hints=0,won=false,hist=[];
    let t='';
    for(let i=0;i<N;i++){const cx=i%W*100+50,cy=Math.floor(i/W)*100+50;
      t+=`<rect class="tile" x="${cx-46}" y="${cy-46}" width="92" height="92" rx="14"/><g class="pp" id="p${i}" style="transform:translate(${cx}px,${cy}px) rotate(${rot[i]*90}deg)">${[0,1,2,3].filter(d=>m[i]>>d&1).map(d=>`<rect class="pq" x="-14" y="-52" width="28" height="66" rx="6" transform="rotate(${d*90})"/>`).join('')}<circle class="pq" r="${pc(m[i])===1?20:16}"/></g>${i===src?`<circle cx="${cx}" cy="${cy}" r="17" fill="#ffd166" stroke="#fff" stroke-width="4"/>`:i===moon?`<circle cx="${cx}" cy="${cy}" r="17" fill="#c4b5fd" stroke="#fff" stroke-width="4"/><path d="M${cx+3} ${cy-9}a9 9 0 100 18 7 7 0 010-18z" fill="#4c1d95"/>`:''}${TURB.has(i)?`<g class="turb" id="tb${i}" transform="translate(${cx+28} ${cy-28})"><circle r="15" fill="#3a2a10" stroke="#ffd98a" stroke-width="3"/><path d="M0-11V11M-11 0H11M-8-8L8 8M8-8L-8 8" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/></g>`:''}`}
    const FISH=(src+1+Math.floor(rng(n0*29+5)()*(N-1)))%N;let fishOk=false,best=1;
    t+=`<g class="fish" style="pointer-events:none;opacity:0;transition:opacity .4s,transform .5s cubic-bezier(.3,1.8,.5,1);transform:translate(${FISH%W*100+50}px,${Math.floor(FISH/W)*100+50}px) scale(.3)"><ellipse rx="22" ry="14" fill="#f8961e" stroke="#0a1322" stroke-width="3"/><path d="M18 0L34 -12V12Z" fill="#ff6f61" stroke="#0a1322" stroke-width="3" stroke-linejoin="round"/><circle cx="-10" cy="-3" r="4" fill="#0a1322"/><circle cx="-11" cy="-4.5" r="1.4" fill="#fff"/></g>`;
    el.innerHTML=`<svg class="board" viewBox="-6 -6 ${W*100+12} ${H*100+12}" preserveAspectRatio="xMidYMid meet">${t}</svg>`;
    const svg=el.firstChild,q=s=>svg.querySelector(s);let FL=null;const X3=TOYG.pipe(el,svg,()=>({W,H,m,rot,fix,src,moon,TURB,turbDone,FISH,fishOk,F:FL||(FL=flow())}));
    function flow1(s0,cur){const seen=new Set([s0]),st=[s0];let leak=false;
      while(st.length){const i=st.pop();for(let d=0;d<4;d++)if(cur[i]>>d&1){const j=step(i,d);if(j<0||!(cur[j]>>((d+2)%4)&1)){leak=true;continue}if(!seen.has(j)){seen.add(j);st.push(j)}}}
      return{seen,leak}}
    function flow(){const cur=m.map((v,i)=>rot4(v,rot[i])),a=flow1(src,cur);if(moon<0)return a;const b=flow1(moon,cur),seen=new Set([...a.seen,...b.seen]);
      const mix=[...b.seen].some(i=>a.seen.has(i));return{seen,leak:a.leak||b.leak||mix,sun:a.seen,moonS:b.seen,mix}}
    function draw(){const F=FL=flow(),{seen,leak}=F;
      if(TURB.size)[...TURB].forEach(i=>{if(seen.has(i)&&!turbDone.has(i)){turbDone.add(i);const fx=[];for(let d=0;d<4;d++){const j=step(i,d);if(j>=0&&!fix[j]&&rot4(m[j],rot[j])!==m[j]&&fx.length<2)fx.push(j)}
        fx.forEach(j=>{while(rot4(m[j],rot[j])!==m[j])rot[j]++;fix[j]=true});const t=q('#tb'+i);if(t)t.classList.add('on');if(moves)JOY.pop('水車渦輪轉起來！','#ffd98a',fx.length?`自動修好 ${fx.length} 根管子`:'');if(fx.length)return draw()}});
      for(let i=0;i<N;i++){const g=q('#p'+i);g.style.transform=`translate(${i%W*100+50}px,${Math.floor(i/W)*100+50}px) rotate(${rot[i]*90}deg)`;g.classList.toggle('wet',seen.has(i)&&!(F.moonS&&F.moonS.has(i)&&!F.sun.has(i)));g.classList.toggle('wet2',!!(F.moonS&&F.moonS.has(i)));g.classList.toggle('fx',fix[i])}
      ui.moves(moves);ui.tip(n===0?'點水管轉向，讓水流到每一格。':`水已流到 ${seen.size} / ${N} 格`+(F.mix?'・太陽泉和月光泉混在一起了！':moon>=0?'・兩股泉水要分開':''));
      if(seen.has(FISH)&&!fishOk){fishOk=true;const f=q('.fish');f.style.opacity=1;f.style.transform=`translate(${FISH%W*100+50}px,${Math.floor(FISH/W)*100+50}px) scale(1.1)`;JOY.sparkEl(f,'#f8961e',2);if(moves&&seen.size<N)JOY.pop('水流到金魚了！','#f8961e','小金魚游出來打招呼')}
      if(moves&&seen.size>=N*0.5&&best<N*0.5&&seen.size<N)JOY.pop('水流過半！','#4cc9f0');best=Math.max(best,seen.size);
      if(!won&&seen.size===N&&!leak){won=true;winFx();ui.win(starBy(moves,P.par,hints),`用了 ${moves} 步`)}}
    svg.addEventListener('click',e=>{if(won)return;const v=svgPt(svg,e),x=Math.floor(v.x/100),y=Math.floor(v.y/100);if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;
      if(fix[i]){beep(140,0.06,'sine',0.05);return}rot[i]++;hist.push(i);moves++;beep(420+Math.random()*120,0.05);draw()});
    draw();
    return{undo(){if(won||!hist.length)return;const i=hist.pop();if(fix[i])return;rot[i]--;moves++;beep(380);draw()},
      hint(){if(won)return;const i=[...Array(N).keys()].find(i=>!fix[i]&&rot4(m[i],rot[i])!==m[i]);if(i===undefined)return;
        while(rot4(m[i],rot[i])!==m[i])rot[i]++;fix[i]=true;hints++;beep(660,0.12);draw()},
      gift(){if(won)return'';const c=[...Array(N).keys()].filter(i=>!fix[i]&&rot4(m[i],rot[i])!==m[i]).slice(0,3);if(!c.length)return'';
        c.forEach(i=>{while(rot4(m[i],rot[i])!==m[i])rot[i]++;fix[i]=true});draw();return`水管工修好 ${c.length} 根水管`},destroy(){X3&&X3.destroy()}};
  }};

/* ========== 遊戲：推箱子 ========== */
function sbSolve(g,W,goals,boxes,p0,cap){
  const N=g.length,D=[-W,1,W,-1],G=new Uint8Array(N);goals.forEach(x=>G[x]=1);
  const live=new Uint8Array(N),st=goals.slice();goals.forEach(x=>live[x]=1);
  while(st.length){const c=st.pop();for(const d of D){const a=c+d,b=c+2*d;if(b<0||b>=N||g[a]||g[b]||live[a])continue;live[a]=1;st.push(a)}}
  const mark=new Int32Array(N);let stamp=0;
  const reach=(bs,p)=>{stamp++;const q=[p];mark[p]=stamp;let mn=p;
    while(q.length){const c=q.pop();if(c<mn)mn=c;for(const d of D){const a=c+d;if(g[a]||mark[a]===stamp||bs.includes(a))continue;mark[a]=stamp;q.push(a)}}return mn};
  const b0=boxes.slice().sort((a,b)=>a-b);
  if(b0.some(b=>!live[b]))return null;
  const S=[{b:b0,p:p0,par:-1,mv:null}],seen=new Set([b0.join(',')+'|'+reach(b0,p0)]);
  for(let h=0;h<S.length;h++){
    const s=S[h];
    if(s.b.every(x=>G[x])){const out=[];for(let k=h;S[k].par>=0;k=S[k].par)out.unshift(S[k].mv);return out}
    if(S.length>cap)return null;
    reach(s.b,s.p);const R=new Uint8Array(N);for(let i=0;i<N;i++)if(mark[i]===stamp)R[i]=1;
    for(const b of s.b)for(let di=0;di<4;di++){const d=D[di],fr=b-d,to=b+d;
      if(!R[fr]||g[to]||!live[to]||s.b.includes(to))continue;
      const nb=s.b.map(x=>x===b?to:x).sort((x,y)=>x-y),key=nb.join(',')+'|'+reach(nb,b);
      if(seen.has(key))continue;seen.add(key);S.push({b:nb,p:b,par:h,mv:[b,di]});
    }
  }
  return null;
}
function sbGen(n0){const n=hardN(n0);
  const [W,H,nb]=n<5?[6,7,1]:n<16?[6,7,2]:n<30?[7,8,2]:n<46?[7,8,3]:n<120?[8,9,3]:n<210?[9,10,3]:[9,10,4];
  const want=n<60?Math.min(4+Math.floor(n*0.45),28):lvI(n,28,44),D0=[-W,1,W,-1];let best=null;
  for(let a=0;a<(nb>=4?30:70)||!best;a++){
    const r=rng(n0*3301+a*7919+5),N=W*H,g=new Array(N).fill(1);
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)g[y*W+x]=0;
    const nw=Math.floor((W-2)*(H-2)*(0.14+r()*0.12));
    for(let k=0;k<nw;k++)g[(1+Math.floor(r()*(H-2)))*W+1+Math.floor(r()*(W-2))]=1;
    const comp=new Int32Array(N).fill(-1);let bc=-1,bsz=0,id=0;
    for(let i=0;i<N;i++)if(!g[i]&&comp[i]<0){const q=[i];comp[i]=id;let sz=0;while(q.length){const c=q.pop();sz++;for(const d of D0){const t=c+d;if(!g[t]&&comp[t]<0){comp[t]=id;q.push(t)}}}if(sz>bsz){bsz=sz;bc=id}id++}
    for(let i=0;i<N;i++)if(!g[i]&&comp[i]!==bc)g[i]=1;
    const fl=[];for(let i=0;i<N;i++)if(!g[i])fl.push(i);
    if(fl.length<nb*4+8)continue;
    shuffle(r,fl);
    const goals=fl.slice(0,nb),bx=new Set(goals);let p=fl[nb];
    for(let s=0;s<120+n*6;s++){const d=D0[Math.floor(r()*4)],q=p+d,b=p-d;if(g[q]||bx.has(q))continue;if(bx.has(b)&&r()<0.8){bx.delete(b);bx.add(p)}p=q}
    const boxes=[...bx];if(boxes.filter(x=>goals.includes(x)).length>(nb>=3?1:0))continue;
    const sol=sbSolve(g,W,goals,boxes,p,n<30?12000:20000);if(!sol||!sol.length)continue;
    const L={W,H,g,goals,boxes,p,par:sol.length};
    if(!best||L.par>best.par)best=L;
    if(L.par>=want)break;
  }
  return best;
}
const sokoban={id:'box',name:'推箱子',color:'#f8961e',desc:'滑動或點旁邊的格子移動小人。只能用推的，不能拉箱子，把每個箱子都推到圓圈上。點遠一點的空地會自動走過去。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="36" y="30" width="24" height="24" rx="4" fill="#f8961e"/><path d="M40 34L56 50M56 34L40 50" stroke="#0004" stroke-width="3"/><circle cx="22" cy="42" r="10" fill="#4cc9f0"/><circle cx="48" cy="18" r="6" fill="none" stroke="#ffd166" stroke-width="3" stroke-dasharray="4 3"/>',
  start(n0,el,ui){const n=hardN(n0);
    const L=sbGen(n0),{W,H,g,goals}=L,N=W*H,Z=100,GS=new Set(goals),D=[-W,1,W,-1];
    let bs=L.boxes.slice(),p=L.p,moves=0,pushes=0,hints=0,won=false,hist=[];
    const nearFloor=i=>{const x=i%W,y=(i/W)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&!g[Y*W+X])return true}return false};
    let t='';
    for(let i=0;i<N;i++){const x=i%W*Z,y=Math.floor(i/W)*Z;
      if(g[i]){if(nearFloor(i))t+=`<rect class="wall" x="${x+3}" y="${y+3}" width="94" height="94" rx="12"/>`}
      else{t+=`<rect class="tile" x="${x+3}" y="${y+3}" width="94" height="94" rx="12"/>`;if(GS.has(i))t+=`<circle cx="${x+50}" cy="${y+50}" r="22" fill="none" stroke="#ffd166" stroke-width="6" stroke-dasharray="9 7"/>`}}
    const reach0=[];{const seen=new Set([p]),qq=[p];while(qq.length){const c=qq.shift();for(const d of D){const a=c+d;if(g[a]||seen.has(a)||bs.includes(a))continue;seen.add(a);qq.push(a);if(!GS.has(a))reach0.push(a)}}}
    const COIN=new Set(shuffle(rng(n0*43+1),reach0).slice(0,n<3?2:3));let coinGot=0;
    COIN.forEach(i=>{t+=`<g class="coin" id="k${i}" style="transition:transform .35s,opacity .35s;transform-origin:${i%W*Z+50}px ${Math.floor(i/W)*Z+50}px"><circle cx="${i%W*Z+50}" cy="${Math.floor(i/W)*Z+50}" r="17" fill="#ffc93c" stroke="#a86b00" stroke-width="4"/><circle cx="${i%W*Z+50}" cy="${Math.floor(i/W)*Z+50}" r="8" fill="none" stroke="#a86b00" stroke-width="3"/></g>`});
    // v18：第2章起磁力手套（每關可以把箱子往回拉），第4章起傳送陣（站在一個傳送陣上點另一個就瞬移）
    let pulls=n0>=10?(n<30?1:2):0,pullOn=false;const PAD=[];
    if(n0>=30){const c=shuffle(rng(n0*53+7),reach0.filter(i=>!COIN.has(i)&&i!==p));for(const i of c){if(PAD.length===2)break;if(!PAD.length||Math.abs(i%W-PAD[0]%W)+Math.abs(((i/W)|0)-((PAD[0]/W)|0))>=4)PAD.push(i)}if(PAD.length<2)PAD.length=0}
    PAD.forEach(i=>{t+=`<g class="pad2"><circle cx="${i%W*Z+50}" cy="${Math.floor(i/W)*Z+50}" r="36"/><circle cx="${i%W*Z+50}" cy="${Math.floor(i/W)*Z+50}" r="22"/></g>`});
    t+=bs.map((_,k)=>`<g class="sbm sbx" id="b${k}"><rect x="10" y="10" width="80" height="80" rx="12"/><path d="M24 24L76 76M76 24L24 76" stroke="#0003" stroke-width="7"/></g>`).join('');
    t+=`<g class="sbm" id="pl"><circle cx="50" cy="50" r="34" fill="#4cc9f0" stroke="#fff" stroke-width="4"/><circle cx="39" cy="44" r="6" fill="#0a1322"/><circle cx="61" cy="44" r="6" fill="#0a1322"/></g>`;
    el.innerHTML=`<svg class="board" viewBox="-6 -6 ${W*Z+12} ${H*Z+12}" preserveAspectRatio="xMidYMid meet">${t}</svg>${pulls?'<button class="mag" type="button"></button>':''}`;
    {/* 只留有牆有路的範圍，盤面才會置中、放到最大 */let a=W,b=0,c2=H,d=0;for(let i=0;i<N;i++)if(!g[i]||nearFloor(i)){const x=i%W,y=(i/W)|0;a=Math.min(a,x);b=Math.max(b,x);c2=Math.min(c2,y);d=Math.max(d,y)}el.firstChild.setAttribute('viewBox',`${a*Z-6} ${c2*Z-6} ${(b-a+1)*Z+12} ${(d-c2+1)*Z+12}`)}
    const mag=el.querySelector('.mag');if(mag){/* 按鈕放在盤面上方，不跟盤面搶寬度 */el.firstChild.style.cssText='height:calc(100% - 50px);margin-top:50px';mag.style.cssText='position:absolute;top:8px;bottom:auto;right:auto;left:50%;transform:translateX(-50%)'}const magUI=()=>{if(!mag)return;mag.textContent=`🧲 磁力手套 ×${pulls}`;mag.classList.toggle('on',pullOn);mag.disabled=!pulls};
    if(mag){mag.addEventListener('pointerdown',e=>e.stopPropagation());mag.onclick=()=>{if(!pulls||won)return;pullOn=!pullOn;beep(pullOn?820:400,0.06);magUI();ui.tip(pullOn?'點一個緊貼著你的箱子，把它拉過來。':'')}}
    const svg=el.firstChild,q=s=>svg.querySelector(s),pos=i=>`translate(${i%W*Z}px,${Math.floor(i/W)*Z}px)`;const X3=TOYG.box(el,svg,()=>({W,H,g,goals:GS,bs,p,COIN,PAD,pullOn}),nearFloor);
    function pull(di){const b=p+D[di],t2=p-D[di],k=bs.indexOf(b);if(k<0||g[t2]||bs.includes(t2))return false;bs[k]=p;p=t2;moves++;pushes++;pulls--;pullOn=false;beep(520,0.1,'sine',0.06);magUI();return true}
    function draw(){magUI();bs.forEach((b,k)=>{const e=q('#b'+k);e.style.transform=pos(b);e.classList.toggle('on',GS.has(b))});q('#pl').style.transform=pos(p);
      ui.moves(pushes);ui.tip(n===0?'把箱子推到圓圈上。右上角是推的次數。':`已走 ${moves} 步`)}
    function step(di){const d=D[di],t=p+d;if(g[t])return false;const k=bs.indexOf(t);
      if(k>=0){const u=t+d;if(g[u]||bs.includes(u))return false;bs[k]=u;pushes++;beep(GS.has(u)?760:300,0.07)}
      p=t;moves++;if(COIN.has(t)){COIN.delete(t);coinGot++;const e=q('#k'+t);e.style.transform='scale(1.8)';e.style.opacity=0;JOY.sparkEl(e,'#ffc93c',coinGot);
        if(!COIN.size){JOY.bonus('金幣全收');JOY.pop('金幣全收集！','#ffc93c','多一顆星')}}return true}
    function route(to){if(g[to]||bs.includes(to))return null;const prev=new Map([[p,-1]]),qq=[p];
      while(qq.length){const c=qq.shift();if(c===to)break;for(let di=0;di<4;di++){const a=c+D[di];if(g[a]||bs.includes(a)||prev.has(a))continue;prev.set(a,[c,di]);qq.push(a)}}
      if(!prev.has(to))return null;const out=[];for(let c=to;c!==p;c=prev.get(c)[0])out.unshift(prev.get(c)[1]);return out}
    const onG=()=>bs.filter(b=>GS.has(b)).length;
    function act(fn){if(won)return;hist.push([bs.slice(),p,moves,pushes,pulls]);const m0=moves,g0=onG();fn();if(moves===m0){hist.pop();return}draw();
      if(onG()>g0)bs.forEach((b,k)=>{if(GS.has(b))JOY.sparkEl(q('#b'+k),'#ffd166',onG())});
      if(bs.every(b=>GS.has(b))){won=true;winFx();ui.win(starBy(pushes,L.par,hints),`推了 ${pushes} 次`)}}
    let sx=0,sy=0;
    svg.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;e.preventDefault()});
    svg.addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;
      if(Math.hypot(dx,dy)>24){const di=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);act(()=>step(di));return}
      const v=svgPt(svg,e),x=Math.floor(v.x/Z),y=Math.floor(v.y/Z);if(x<0||y<0||x>=W||y>=H)return;const to=y*W+x;
      const di=D.indexOf(to-p);
      if(pullOn){if(di>=0&&bs.includes(to)){act(()=>pull(di));return}pullOn=false;magUI()}
      if(PAD.length&&PAD.includes(p)&&PAD.includes(to)&&to!==p&&!bs.includes(to)){act(()=>{p=to;moves++;beep(1040,0.12,'sine',0.05)});JOY.sparkAt(svg,to%W*Z+50,Math.floor(to/W)*Z+50,'#38bdf8',1);return}
      if(di>=0){act(()=>step(di));return}
      const r=route(to);if(r)act(()=>r.forEach(step))});
    draw();
    return{undo(){if(won||!hist.length)return;const h0=hist[hist.length-1];[bs,p,moves,pushes]=hist.pop();if(h0[4]!==undefined)pulls=h0[4];bs=bs.slice();beep(380);draw()},
      hint(){if(won)return;const s=sbSolve(g,W,goals,bs,p,60000);if(!s||!s.length){ui.tip('這樣已經推不完了，按「復原」或「重來」。');beep(160,0.2,'sine');return}
        const [b,di]=s[0],r=route(b-D[di]);if(!r)return;hints++;beep(660,0.12);act(()=>{r.forEach(step);step(di)})},
      gift(){if(won)return'';const k=bs.findIndex(b=>!GS.has(b)),G=goals.find(x=>!bs.includes(x)&&x!==p);if(k<0||G===undefined)return'';
        act(()=>{bs[k]=G;moves++});return'魔法把一個箱子傳送到圓圈上'},destroy(){X3&&X3.destroy()}};
  }};

