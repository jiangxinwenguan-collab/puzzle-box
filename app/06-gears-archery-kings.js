/* 6 齒輪工廠（v76 重做）：齒輪從 1 齒開始，同款合成齒數相加（最多 24 齒）；齒碰到旁邊轉動的齒輪才出手，其餘時間空轉 */
const gears={id:'gears',cat:'act',name:'齒輪工廠',color:'#f8961e',desc:'每顆齒輪都從 1 齒開始。齒輪一轉，每一齒碰到旁邊正在轉的齒輪就出手攻擊一次，沒碰到東西就是空轉，所以每一齒都很重要。用金幣買齒輪，同款齒輪拖在一起合成，齒數相加（最多 24 齒）。齒輪要接上馬達那一串才會轉；放在越多顆齒輪中間，每一齒能碰到的鄰居越多。撥齒輪自己不打，它的齒撥到旁邊就讓那顆齒輪多出手一次；點馬達加速，但帶太多齒輪馬達會變慢。盾兵、猛兵齒輪會派兵出去擋住、砍倒敵人。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><circle cx="30" cy="44" r="12" fill="none" stroke="#f8961e" stroke-width="6" stroke-dasharray="5 3"/><circle cx="50" cy="28" r="9" fill="none" stroke="#ffd166" stroke-width="5" stroke-dasharray="4 3"/><circle cx="30" cy="44" r="4" fill="#f8961e"/>',
  start(n,el,ui){const XA={};const nE=AE(n);
    const pk=k=>PK('gears',k);
    /* 所有齒輪一樣大、相鄰格子互相咬住、整串一起轉（相鄰的方向相反）；齒照齒數平均分布在齒輪上 */
    const cs=56,GW=6,ox=32,GH=clamp(4+Math.floor((arenaH(el)-640)/cs),4,6),N=GW*GH,motor=2+GW*Math.floor((GH-1)/2);
    const MAXT=24,MSP=[1,1.22,1.45,1.7],MTH=[1,2,3,4],MC=[8,14,22];
    const TY={
      bow:{k:'弓',nm:'弓箭齒輪',f:'#ffd166',cost:3,dmg:2,per:1,note:'每碰一次齒射 1 箭，打最前面的敵人'},
      can:{k:'砲',nm:'砲台齒輪',f:'#ff8c5a',cost:4,dmg:4.6,per:2,note:'每碰 2 次齒開 1 砲、爆炸範圍傷害'},
      spd:{k:'撥',nm:'撥齒輪',f:'#8ac926',cost:3,dmg:0,per:0,note:'自己不打：每一齒撥到旁邊的齒輪，就讓它多出手一次'},
      ice:{k:'冰',nm:'冰霜齒輪',f:'#9be7ff',cost:4,dmg:1.2,per:1,note:'每碰一次齒 1 發，打中會讓敵人變慢'},
      zap:{k:'雷',nm:'雷電齒輪',f:'#c77dff',cost:5,dmg:2.2,per:2,note:'每碰 2 次齒放 1 道雷，連鎖打 3 隻'},
      gru:{k:'盾',nm:'盾兵齒輪',f:'#9fb4d0',cost:4,dmg:0,per:4,unit:1,note:'每碰 4 次齒派一名盾兵上前擋住敵人'},
      bru:{k:'斧',nm:'猛兵齒輪',f:'#ff8c5a',cost:5,dmg:0,per:5,unit:1,note:'每碰 5 次齒派一名猛兵，近戰重擊'}};
    const ICON={bow:'弓',can:'炸彈',spd:'速',gru:'盾',bru:'斧'};
    const KINDS=['bow','can','spd'];if(n>=3)KINDS.push('gru');if(n>=8)KINDS.push('bru');if(n>=10)KINDS.push('ice');if(n>=30)KINDS.push('zap');
    const nb=i=>[i-GW,i+GW,i%GW?i-1:-1,i%GW<GW-1?i+1:-1].filter(j=>j>=0&&j<N);
    const val=g=>TY[g.t].cost*g.n;
    const grid=Array(N).fill(null);
    let gold=10+Math.floor(nE*.6)+3*pk('gold'),fhp=10+2*pk('wall'),fmax=fhp,phase='plan',wave=0,drag=null,info=null,freeRf=1,shop=[],E=[],B=[],SO=[],spawnQ=[],spT=0,oc=0,occd=0,mlv=0,mth=0,spk=0;
    const WAVES=Math.min(8,3+Math.floor(nE/15)),OC=n>=20,R0=.45*(1+.06*pk('rpm'));
    const mk=(t,nn)=>({t,n:nn,tc:0,sh:0,o:Math.random()*6.2832});
    if(pk('start'))grid[motor-GW]=mk('bow',2);
    const cellXY=i=>[ox+(i%GW)*cs+cs/2,oy+Math.floor(i/GW)*cs+cs/2];
    const cellAt=(x,y)=>{const gx=Math.floor((x-ox)/cs),gy=Math.floor((y-oy)/cs);return gx<0||gy<0||gx>=GW||gy>=GH?-1:gy*GW+gx};
    const CAP=()=>8+2*mlv;
    const teeth=i=>i===motor?MTH[mlv]:grid[i].n;
    const dirOf=i=>((i%GW)+Math.floor(i/GW))%2?-1:1;
    /* 從馬達往外 BFS：哪些齒輪接上了、負載 */
    let pw=new Set(),ord=[],load=0,fac=1;
    const power=()=>{pw=new Set([motor]);ord=[motor];load=0;
      for(let q=0;q<ord.length;q++)for(const j of nb(ord[q]))if(grid[j]&&!pw.has(j)){pw.add(j);ord.push(j);load+=grid[j].t==='spd'?.5:1}
      fac=load<=CAP()?1:Math.sqrt(CAP()/load)};
    const ocm=()=>oc>0?2:1;
    const rev=i=>pw.has(i)?R0*MSP[mlv]*fac*ocm():0;                     /* 每秒轉幾圈（整串一樣） */
    const nbOn=i=>nb(i).filter(j=>pw.has(j));                            /* 旁邊正在轉的齒輪 */
    const hitsPerRev=i=>{const g=grid[i];if(!g||!pw.has(i))return 0;let h=g.n*nbOn(i).length;
      for(const j of nbOn(i))if(j===motor||grid[j].t==='spd')h+=teeth(j);return h};
    const aps=i=>{const g=grid[i];if(!g||g.t==='spd')return 0;return rev(i)*hitsPerRev(i)/TY[g.t].per};
    const ang=new Float64Array(N),pa=new Float64Array(N);
    const angles=()=>{pa.set(ang);for(const i of ord)ang[i]=dirOf(i)*mth+(i===motor?0:grid[i].o)};
    /* 數這一幀有幾顆齒經過「碰到鄰居」的那個點 */
    const cross=(i,phi)=>{const T=teeth(i),k=T/6.2832;return Math.abs(Math.floor((ang[i]-phi)*k)-Math.floor((pa[i]-phi)*k))};
    const roll=()=>{const lucky=.1+wave*.05+.08*pk('lucky');shop=[0,1,2].map(()=>{const t=KINDS[Math.floor(Math.random()*KINDS.length)],nn=Math.random()<lucky?2:1;return{t,n:nn,p:val({t,n:nn})}})};
    roll();power();angles();
    /* 版面跟著畫布高度走（畫面大小改變時自動貼齊底部） */
    let LH=0,SHY,oy,WALL;const SHOP=[0,1,2].map(k=>[8+k*102,0,96,80]),RF=[314,0,78,80],GO=[120,232,160,52];
    const lay=h=>{if(h===LH)return;LH=h;SHY=LH-88;oy=SHY-8-GH*cs;WALL=oy-14;SHOP.forEach(r=>r[1]=SHY);RF[1]=SHY};lay(Math.max(640,arenaH(el)));
    const place=g=>{let best=-1,bd=99;for(let i=0;i<N;i++){if(i===motor||grid[i])continue;const d=Math.abs(i%GW-motor%GW)+Math.abs(Math.floor(i/GW)-Math.floor(motor/GW));if(d<bd){bd=d;best=i}}if(best<0)return-1;grid[best]=mk(g.t,g.n);power();angles();return best};
    const ET={slime:{f:'#ff6f61',hp:1,sp:1,r:11},run:{f:'#ffd166',hp:.55,sp:1.9,r:9},tank:{f:'#9a7cff',hp:3.2,sp:.6,r:15},shield:{f:'#4cc9f0',hp:1.4,sp:.9,r:12,armor:.6},split:{f:'#8ac926',hp:1.3,sp:.9,r:13},boss:{f:'#ff3b6b',hp:14,sp:.5,r:22}};
    const mkWave=()=>{const w=wave,k=6+w*2+Math.floor(nE/8),q=[];for(let j=0;j<k;j++){const r=Math.random();let t='slime';
        if(n>=5&&r<.25)t='run';else if(n>=15&&r<.4)t='tank';else if(n>=22&&r<.55)t='shield';else if(n>=35&&r<.68)t='split';q.push(t)}
      if(w===WAVES-1&&n>=4)q.push('boss');return q};
    const ehp=()=>3+nE*.25+wave*1.2;
    const spawn=(t,x,y)=>{const d=ET[t],h=ehp()*d.hp;E.push({t,x:x??30+Math.random()*340,y:y??40,hp:h,mhp:h,sl:0,wob:Math.random()*6})};
    const goWave=()=>{phase='war';spawnQ=mkWave();spT=0;info=null;beep(700,.1);power();
      const used=grid.filter((g,i)=>g&&i!==motor);if(used.length>=4&&grid.every((g,i)=>!g||pw.has(i)))JOY.pop('全線咬合！','#f8961e','每顆齒輪都接上馬達')};
    const front=()=>{let b=null;for(const e of E)if(e.hp>0&&(!b||e.y>b.y))b=e;return b};
    const hurt=(e,d)=>{const a=ET[e.t].armor||0;e.hp-=Math.max(.2,d-a);if(e.hp<=0&&!e.dead){e.dead=1;gold+=e.t==='boss'?6:1;PX.burst(e.x,e.y,ET[e.t].f,10,150,3);if(e.t==='split')for(const s of[-14,14]){spawn('run',e.x+s,e.y);const m=E[E.length-1];m.hp=m.mhp=ehp()*.4}}};
    const fire=i=>{const g=grid[i],T=TY[g.t],[x,y]=cellXY(i),m=1+.05*(g.n-1);
      if(T.unit){if(SO.length>=8)return;const gr=g.t==='gru',um=1+(g.n-1)*.3,h=(gr?6+nE*.3:3+nE*.2)*um;SO.push({t:g.t,x:x+(Math.random()-.5)*20,y:WALL+8,hp:h,mhp:h,dmg:(gr?.6:2.4)*um,cd:0,n:g.n,ph:Math.random()*6});PX.txt(x,y-30,gr?'盾兵出動':'猛兵出動',T.f,12);return}
      const t=front();if(!t)return;
      if(g.t==='zap'){let ts=[t],cur=t;for(let k=0;k<2;k++){const nx=E.filter(e=>e.hp>0&&!ts.includes(e)).sort((a,b)=>hyp(a.x-cur.x,a.y-cur.y)-hyp(b.x-cur.x,b.y-cur.y))[0];if(!nx||hyp(nx.x-cur.x,nx.y-cur.y)>120)break;ts.push(nx);cur=nx}
        B.push({zap:ts.map(e=>[e.x,e.y]),x,y,l:.18});ts.forEach(e=>hurt(e,T.dmg*m));return}
      B.push({x,y:y-24,tx:t.x,ty:t.y,tg:t,t:g.t,d:T.dmg*m,v:g.t==='can'?380:560,c:T.f})};
    /* 一次碰齒：這顆齒輪累積一次，夠了就出手 */
    const bump=i=>{const g=grid[i];if(!g||g.t==='spd')return;g.tc++;g.fl=.1;const per=TY[g.t].per;while(g.tc>=per){g.tc-=per;fire(i)}};
    const buy=k=>{const o=shop[k];if(!o)return false;if(gold<o.p){PX.txt(SHOP[k][0]+48,SHY-12,'金幣不夠','#ff6f61',15);beep(200,.06);return false}
      const at=place({t:o.t,n:o.n});if(at<0){PX.txt(200,SHY-12,'格子滿了：合成或賣掉','#ff6f61',15);return false}gold-=o.p;shop[k]=null;info=null;beep(660,.05);return true};
    const reRoll=()=>{const c=freeRf?0:1;if(gold<c)return;gold-=c;freeRf=0;roll();beep(600,.04)};
    const upMotor=()=>{if(mlv>=MSP.length-1){PX.txt(200,oy-24,'馬達已經最強','#8fa6c4',14);return}const c=MC[mlv];if(gold<c){PX.txt(200,oy-24,`馬達升級要 ${c} 金`,'#ff6f61',14);beep(200,.06);return}
      gold-=c;mlv++;power();angles();const [x,y]=cellXY(motor);PX.ring(x,y,'#ffd166',50);PX.txt(x,y-36,`馬達加速＋${MTH[mlv]} 齒！`,'#ffd166',17);beep(880,.12,'sine',.06)};
    const dropTo=(s,d)=>{if(d<0||d===s||d===motor||!grid[s])return;const a=grid[s],b=grid[d];
      if(b&&b.t===a.t&&b.n<MAXT){const sum=a.n+b.n,old=b.n;b.n=Math.min(MAXT,sum);const rem=sum-b.n;if(rem>0)a.n=rem;else grid[s]=null;b.tc=0;
        const [cx,cy]=cellXY(d);PX.ring(cx,cy,TY[b.t].f,46);PX.burst(cx,cy,'#ffd166',18,180,3);PX.txt(cx,cy-36,`合成！${b.n} 齒`,'#ffd166',18);beep(880,.12,'sine',.06);
        if(b.n===MAXT)JOY.pop(`滿齒 ${MAXT} 齒${TY[b.t].k}輪！`,TY[b.t].f,'每一圈碰齒次數最多');else if(b.n>=6&&old<6)JOY.pop(`${b.n} 齒${TY[b.t].k}輪！`,TY[b.t].f,'出手次數大增');info=d}
      else if(b&&b.t===a.t){PX.txt(cellXY(d)[0],cellXY(d)[1]-36,`已經 ${MAXT} 齒滿了`,'#8fa6c4',14);beep(300,.05)}
      else{grid[s]=b;grid[d]=a;beep(560,.04);info=d}
      power();angles()};
    const H={tall:1,
      down(x,y){if(A.done)return;const i=cellAt(x,y);if(i>=0&&i!==motor&&grid[i])drag={i,x,y,mv:0}},
      move(x,y){if(drag){drag.mv+=1;drag.x=x;drag.y=y}},
      up(x,y,dx,dy){if(A.done)return;
        if(drag){const s=drag.i;drag=null;const moved=hyp(dx,dy)>10;
          if(!moved){info=info===s?null:s;beep(520,.03);return}
          if(y>=SHY-6){const g=grid[s];const r=Math.ceil(val(g)/2);gold+=r;grid[s]=null;power();angles();PX.txt(x,SHY-20,`賣掉 +${r} 金`,'#ffd166',16);beep(400,.06);info=null;return}
          dropTo(s,cellAt(x,y));return}
        if(cellAt(x,y)===motor){if(phase==='war'){if(OC&&occd<=0){oc=5;occd=14;PX.txt(200,WALL-40,'超頻！轉速 ×2','#ff6f61',22);beep(880,.2,'sawtooth',.05)}}else upMotor();return}
        for(let k=0;k<3;k++)if(inR(x,y,SHOP[k])&&shop[k]){buy(k);return}
        if(inR(x,y,RF)){reRoll();return}
        if(phase==='plan'&&inR(x,y,GO)){if(!grid.some((g,i)=>g&&i!==motor&&pw.has(i)&&g.t!=='spd')){PX.txt(200,214,'先放一顆會攻擊的齒輪咬住馬達','#ff6f61',15);return}goWave();return}
        info=null},
      update(dt){lay(A.H);
        oc=Math.max(0,oc-dt);occd=Math.max(0,occd-dt);
        mth+=6.2832*R0*MSP[mlv]*fac*ocm()*dt*(phase==='war'?1:.3);angles();
        if(phase!=='war')return;
        /* 碰齒判定：每顆轉動的齒輪，每一齒經過「跟鄰居咬合的點」就算碰到一次 */
        spk=Math.max(0,spk-dt*30);
        for(const i of ord){const own=i===motor?null:grid[i],push=i===motor||own.t==='spd';
          const [x,y]=cellXY(i);
          for(const j of nb(i)){if(!pw.has(j))continue;const phi=Math.atan2(Math.floor(j/GW)-Math.floor(i/GW),j%GW-i%GW),c=cross(i,phi);if(!c)continue;
            for(let k=0;k<c;k++){if(push)bump(j);else bump(i)}
            if(spk<8){spk++;PX.burst(x+Math.cos(phi)*28,y+Math.sin(phi)*28,push?'#b8f07a':'#ffe08a',3,70,1.6)}}}
        for(const i of ord)if(i!==motor)grid[i].fl=Math.max(0,(grid[i].fl||0)-dt);
        if(spawnQ.length&&(spT-=dt)<=0){spT=Math.max(.45,1.3-nE*.012);spawn(spawnQ.shift())}
        for(const o of SO){if(o.hp<=0)continue;let tg=null,bd=1e9;for(const e of E)if(e.hp>0){const dd=hyp(e.x-o.x,e.y-o.y);if(dd<bd){bd=dd;tg=e}}
          o.cd=Math.max(0,o.cd-dt);if(!tg){o.y=Math.min(WALL-14,o.y+20*dt);continue}const rr=ET[tg.t].r+11;
          if(bd>rr){const sp=o.t==='gru'?46:58;o.x+=(tg.x-o.x)/bd*sp*dt;o.y+=(tg.y-o.y)/bd*sp*dt}else if(o.cd<=0){o.cd=o.t==='gru'?.7:.9;hurt(tg,o.dmg);o.sw=.15;if(o.t==='bru')PX.burst(tg.x,tg.y,'#ffd166',5,90,2)}
          o.sw=Math.max(0,(o.sw||0)-dt)}
        for(const e of E){if(e.hp<=0)continue;const d=ET[e.t];e.sl=Math.max(0,e.sl-dt);const v=(22+nE*.2)*d.sp*(e.sl>0?.55:1);
          const bl=SO.find(o=>o.hp>0&&hyp(o.x-e.x,o.y-e.y)<d.r+13);if(bl){bl.hp-=(1+nE*.06+wave*.3)*(e.t==='boss'?3:e.t==='tank'?1.6:1)*dt;if(bl.hp<=0)PX.burst(bl.x,bl.y,'#9fb4d0',8,120,2)}else e.y+=v*dt;e.x+=Math.sin(A.t*2+e.wob)*8*dt;
          if(e.y>WALL-d.r){e.hp=0;e.dead=1;const dm=e.t==='boss'?3:1;fhp-=dm;PX.burst(e.x,WALL,'#ff6f61',14,160,3);beep(150,.1,'sine',.05)}}
        for(const b of B){if(b.zap){b.l-=dt;continue}const t=b.tg;if(t&&t.hp>0){b.tx=t.x;b.ty=t.y}const dx=b.tx-b.x,dy=b.ty-b.y,d=hyp(dx,dy),s=b.v*dt;
          if(d<=s+4){b.hit=1;if(b.t==='can'){PX.ring(b.tx,b.ty,'#ff8c5a',38);for(const e of E)if(e.hp>0&&hyp(e.x-b.tx,e.y-b.ty)<40)hurt(e,b.d)}else if(t&&t.hp>0){hurt(t,b.d);if(b.t==='ice')t.sl=1.6}}
          else{b.x+=dx/d*s;b.y+=dy/d*s}}
        B=B.filter(b=>b.zap?b.l>0:!b.hit);E=E.filter(e=>e.hp>0);SO=SO.filter(o=>o.hp>0);
        if(fhp<=0)return A.end(ui,false,0,'合成更多齒、讓齒輪夾在別的齒輪中間多碰幾次，或點馬達加速','工廠被攻破');
        if(!spawnQ.length&&!E.length){wave++;B=[];
          if(wave>=WAVES)return A.end(ui,true,lvStars(fhp,fmax*.8,fmax*.4),`工廠剩 ${fhp} / ${fmax} 血`);
          const inc=5+wave+2*pk('bounty');gold+=inc;phase='plan';freeRf=1;roll();grid.forEach(g=>{if(g)g.tc=0});
          JOY.pop(`第 ${wave} 波守住！`,'#ffd166',`+${inc} 金幣，買齒輪、合成、調整排列`)}
      },
      draw(c){lay(A.H);if(GX11.on()){GX11.gears(c,A,{x:XA,ox,oy,cs,GW,GH,WALL,SHY,N,motor,grid,TY,ET,phase,drag,info,ang,pw,MTH:MTH[mlv],MAXT,mlv,MC,nbOn,hits:hitsPerRev,aps,E,SO,B,fhp,fmax,wave,WAVES,gold,load,CAP:CAP(),fac,OC,oc,occd,GO,SHOP,RF,shop,freeRf,val,prev:mkPreview});return}
        D.rr(c,0,0,400,640,0,'#13213a');
        /* 齒輪機台：鐵板底座＋格子凹槽 */
        D.rr(c,ox-10,oy-10,GW*cs+20,GH*cs+20,16,'#1b2433');c.save();c.strokeStyle='#ffffff14';c.lineWidth=1;for(let k=0;k<4;k++){const [bx,by]=[[ox-4,oy-4],[ox+GW*cs+4,oy-4],[ox-4,oy+GH*cs+4],[ox+GW*cs+4,oy+GH*cs+4]][k];D.ci(c,bx,by,3,'#5d6b7d')}c.restore();
        for(let i=0;i<N;i++){const [x,y]=cellXY(i);D.rr(c,x-cs/2+3,y-cs/2+3,cs-6,cs-6,10,info===i?'#4a3a20':'#252e3c');c.beginPath();c.arc(x,y,4,0,7);c.fillStyle='#0b1324';c.fill()}
        const war=phase==='war';
        /* 馬達底座 */
        {const [x,y]=cellXY(motor);D.rr(c,x-25,y-25,50,50,9,oc>0?'#ffb347':'#c0392b');D.rr(c,x-21,y-21,42,6,3,'#00000033');if(war)SP.glow(c,x,y,44,'#ff6f61',.28)}
        const hid=drag&&drag.mv>2?drag.i:-1;
        for(let i=0;i<N;i++){if(i===hid)continue;const [x,y]=cellXY(i);
          if(i===motor){gearAt(c,x,y,MTH[mlv],'#c8d2e0','m',ang[i],1);continue}
          const g=grid[i];if(!g)continue;const on=pw.has(i);if(g.fl>0)SP.glow(c,x,y,40,TY[g.t].f,.45);
          gearAt(c,x,y,g.n,on?TY[g.t].f:'#5d6b7d',g.t==='spd'?'s':'w',on?ang[i]:g.o,1)}
        for(let i=0;i<N;i++){const [x,y]=cellXY(i);
          if(i===motor){D.rr(c,x-17,y-8,34,16,8,'#0a1222dd');D.tx(c,`馬達`,x,y,10,'#ffd166');if(!war&&mlv<MSP.length-1){D.rr(c,x-24,y+16,48,14,7,'#0a1222ee');D.tx(c,`升級 ${MC[mlv]}金`,x,y+23,9,'#ffd166')}continue}
          const g=grid[i];if(!g||i===hid)continue;gearLabel(c,x,y,g)}
        if(info!=null&&grid[info]){const g=grid[info],T=TY[g.t],[x,y]=cellXY(info),bx=clamp(x-115,6,164),by=y-cs/2-82,on=pw.has(info),kk=on?nbOn(info).length:0;
          D.rr(c,bx,by,230,74,12,'#0a1222ee');D.tx(c,`${T.nm}・${g.n} 齒${g.n>=MAXT?'（滿）':''}`,bx+115,by+15,14,T.f);
          D.tx(c,!on?'沒接上馬達那一串，不會轉':g.t==='spd'?`${g.n} 齒 × 旁邊 ${kk} 顆：每圈撥 ${g.n*kk} 次`:`每圈碰齒 ${hitsPerRev(info)} 次（${g.n} 齒 × 旁邊 ${kk} 顆${hitsPerRev(info)>g.n*kk?'＋被撥':''}）`,bx+115,by+34,12,'#fff');
          D.tx(c,on&&g.t!=='spd'?`每秒${T.unit?'派兵':'攻擊'} ${aps(info).toFixed(1)} ${T.unit?'名':'次'}`:'',bx+115,by+50,12,'#cfe0ff');D.tx(c,T.note,bx+115,by+65,10,'#8fa6c4')}
        for(const e of E){const d=ET[e.t];if(e.t==='boss')SP.monster(c,e.x,e.y,d.r,d.f,A.t);else SP.blob(c,e.x,e.y,d.r,e.sl>0?'#9be7ff':d.f,{kind:'slime'});if(d.armor){c.strokeStyle='#dff6ff';c.lineWidth=3;c.beginPath();c.arc(e.x,e.y,d.r+3,3.6,5.8);c.stroke()}D.bar(c,e.x-d.r,e.y-d.r-8,d.r*2,4,e.hp/e.mhp,'#ffd166')}
        for(const o of SO){const gr=o.t==='gru',bob=Math.sin(A.t*10+o.ph)*1.5;FIG(c,o.x,o.y+12+bob*.3,28,gr?LK.guard:LK.axe,{pose:o.sw>0?'atk':'walk',ph:((A.t*6+o.ph)|0)%2,key:'so'});SP.icon(c,gr?'盾':'斧',o.x+9,o.y-2+(o.sw>0?-4:0),gr?14:13);if(o.hp<o.mhp)D.bar(c,o.x-10,o.y-18,20,4,o.hp/o.mhp,'#8ac926')}
        for(const b of B){if(b.zap){c.strokeStyle='#e9d5ff';c.lineWidth=3;c.beginPath();c.moveTo(b.x,b.y);b.zap.forEach(([p,q])=>c.lineTo(p+(Math.random()-.5)*8,q));c.stroke();continue}
          if(b.t==='can')D.ci(c,b.x,b.y,5,'#2b3550');else D.ci(c,b.x,b.y,3,b.c)}
        /* HUD */
        D.rr(c,6,4,388,26,13,'#0a1222bb');SP.heart(c,20,17,6,'#ff6f61');D.bar(c,30,12,90,10,fhp/fmax,fhp/fmax>.4?'#8ac926':'#ff6f61');
        D.tx(c,`第 ${Math.min(wave+1,WAVES)} / ${WAVES} 波`,200,17,14,'#fff');c.save();c.translate(326,17);SP.coin(c,0,0,7);c.restore();D.tx(c,`${gold}`,338,17,15,'#ffd166','left');
        /* 馬達負載（帶太多齒輪會變慢） */
        {const ov=load>CAP();D.rr(c,ox-10,oy-34,GW*cs+20,20,10,'#0a1222cc');D.tx(c,`馬達 Lv${mlv+1}・負載 ${load.toFixed(1)} / ${CAP()}`,ox+4,oy-24,11,ov?'#ff9f8f':'#cfe0ff','left');
          D.bar(c,ox+176,oy-29,90,10,Math.min(1,load/CAP()),ov?'#ff6f61':'#8ac926');D.tx(c,ov?`轉速 ×${fac.toFixed(2)}`:'全速',ox+GW*cs+2,oy-24,11,ov?'#ff6f61':'#8ac926','right')}
        if(OC&&war)D.tx(c,oc>0?`超頻中 ${Math.ceil(oc)}`:occd>0?`超頻冷卻 ${Math.ceil(occd)}`:'點馬達超頻！',200,WALL-50,13,oc>0?'#ff6f61':occd>0?'#8fa6c4':'#ffd166');
        if(phase==='plan'){D.rr(c,30,64,340,152,18,'#0a1222d8');D.tx(c,wave?`準備第 ${wave+1} 波`:'每一齒都很重要',200,86,18,'#fff');
          D.tx(c,'① 齒輪從 1 齒開始，同款拖在一起合成，齒數相加',200,114,13,'#cfe0ff');D.tx(c,'② 齒碰到旁邊轉動的齒輪才出手，其他時候空轉',200,134,13,'#cfe0ff');
          D.tx(c,'③ 齒越多、旁邊夾越多顆，一圈出手越多次',200,154,13,'#cfe0ff');D.tx(c,'撥齒輪撥到誰，誰就多出手・點馬達加速',200,176,12,'#8fa6c4');
          D.tx(c,mkPreview(),200,200,12,'#ffb3a8');D.btn(c,...GO,'開戰','#f8961e')}
        /* 商店 */
        shop.forEach((o,k)=>{const [x,y,w,h]=SHOP[k];if(!o){D.rr(c,x,y,w,h,12,'#1a222d');D.tx(c,'已購買',x+w/2,y+h/2,12,'#5d6b7d');return}const T=TY[o.t];
          D.rr(c,x,y,w,h,12,gold>=o.p?'#2c3a52':'#232a36');gearAt(c,x+27,y+36,o.n,T.f,o.t==='spd'?'s':'w',A.t*.6,.72);gearIcon(c,x+27,y+36,o.t,.8);
          D.tx(c,T.k+(o.n>1?'★':''),x+70,y+22,16,T.f);D.tx(c,`${o.n} 齒`,x+70,y+42,12,'#fff');
          c.save();c.translate(x+58,y+64);SP.coin(c,0,0,6);c.restore();D.tx(c,`${o.p}`,x+68,y+64,13,gold>=o.p?'#ffd166':'#8fa6c4','left')});
        D.rr(c,...RF,12,'#2c3a52');D.tx(c,'換一批',RF[0]+39,RF[1]+30,14,'#fff');D.tx(c,freeRf?'免費':'1 金',RF[0]+39,RF[1]+54,12,'#ffd166');
        if(hid>=0&&grid[hid]){const g=grid[hid];if(drag.y>=SHY-6){D.rr(c,4,SHY-4,392,88,14,'#ff6f6144');D.tx(c,`放開賣掉 +${Math.ceil(val(g)/2)} 金`,200,SHY+40,16,'#fff')}
          gearAt(c,drag.x,drag.y-10,g.n,TY[g.t].f,g.t==='spd'?'s':'w',A.t,1.05);gearLabel(c,drag.x,drag.y-10,g)}
      }};
    const A=arena(el,H);
    const mkPreview=()=>{const k=6+wave*2+Math.floor(nE/8);const t=[];if(n>=5)t.push('快腿');if(n>=15)t.push('坦克');if(n>=22)t.push('盾兵');if(n>=35)t.push('分裂');if(wave===WAVES-1&&n>=4)t.push('頭目');return`下一波 約 ${k} 隻${t.length?'：'+t.join('、'):''}`};
    function gearIcon(c,x,y,t,s=1){if(ICON[t])SP.icon(c,ICON[t],x,y,17*s);
      else if(t==='ice'){c.strokeStyle='#fff';c.lineWidth=2.2*s;for(let k=0;k<3;k++){const a=k*1.047;c.beginPath();c.moveTo(x+Math.cos(a)*7*s,y+Math.sin(a)*7*s);c.lineTo(x-Math.cos(a)*7*s,y-Math.sin(a)*7*s);c.stroke()}}
      else SP.poly(c,[[x+2*s,y-8*s],[x-5*s,y+1],[x-1,y+1],[x-3*s,y+8*s],[x+5*s,y-2],[x+1,y-2]],'#ffe66d','#0a1222',1.5)}
    function gearLabel(c,x,y,g){gearIcon(c,x,y,g.t);D.rr(c,x+7,y+9,22,13,6.5,g.n>=MAXT?'#b8860be6':'#0a1222e6');D.tx(c,`${g.n}齒`,x+18,y+15.5,8.5,'#fff')}
    return{destroy:A.stop,_s:()=>({grid,gold,wave,phase,fhp,shop,E,aps,rev,hitsPerRev,power,buy,dropTo,reRoll,goWave,upMotor,motor,WAVES,N,GW,GH,load:()=>load,fac:()=>fac,step:dt=>H.update(dt),done:()=>A.done,setGold:v=>gold=v,place:(t,nn)=>place({t,n:nn})}),
      gift(){if(A.done)return'';if(phase==='plan'){const t=KINDS[Math.floor(Math.random()*KINDS.length)];if(place({t,n:3})>=0)return`送你一顆 3 齒${TY[t].k}輪`;gold+=8;return'金幣 +8'}
        oc=6;PX.ring(cellXY(motor)[0],cellXY(motor)[1],'#ffd166',80);return'馬達超載！6 秒轉速 ×2'}};
  }};
/* 齒輪繪製：外徑固定（相鄰格 56 剛好咬合），齒的大小固定，只畫實際有的齒，平均分布；圖做一次快取後旋轉貼上 */
function gearSprite(T,col,kind){return spr('gear76|'+T+col+kind,68,68,(x)=>{
  x.translate(34,34);const Ro=31.2,Rr=24.4,p=6.2832/Math.max(12,T);
  const fillG=(cc,R)=>{const g=x.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R);g.addColorStop(0,shade(cc,.5));g.addColorStop(.55,cc);g.addColorStop(1,shade(cc,-.38));return g};
  const draw=(Rroot,Rtip,TT,cc,pp)=>{const fg=fillG(cc,Rtip);
    for(let k=0;k<TT;k++){const a=k*6.2832/TT;x.beginPath();
      for(const [r,b] of [[Rroot-2,a-.34*pp],[Rroot,a-.3*pp],[Rtip,a-.16*pp],[Rtip,a+.16*pp],[Rroot,a+.3*pp],[Rroot-2,a+.34*pp]])x.lineTo(Math.cos(b)*r,Math.sin(b)*r);
      x.closePath();x.fillStyle=fg;x.fill();x.lineWidth=1.2;x.strokeStyle=shade(cc,-.65);x.stroke()}
    x.beginPath();x.arc(0,0,Rroot,0,6.2832);x.fillStyle=fg;x.fill();x.lineWidth=1.2;x.strokeStyle=shade(cc,-.65);x.stroke()};
  x.save();x.shadowColor='#0008';x.shadowBlur=4;x.shadowOffsetY=2;x.beginPath();x.arc(0,0,Rr,0,6.2832);x.fillStyle=col;x.fill();x.restore();
  draw(Rr,Ro,T,col,p);
  /* 每一齒根部的亮點（看得出這顆有幾齒） */
  for(let k=0;k<T;k++){const a=k*6.2832/T;x.beginPath();x.arc(Math.cos(a)*(Rr-3.2),Math.sin(a)*(Rr-3.2),1.6,0,6.2832);x.fillStyle='#fff8';x.fill()}
  /* 輪緣、輻條鏤空、軸心 */
  x.beginPath();x.arc(0,0,Rr-6,0,6.2832);x.lineWidth=1.5;x.strokeStyle=shade(col,-.5);x.stroke();
  const nh=kind==='m'?6:4;for(let k=0;k<nh;k++){const a=k*6.2832/nh+.3,w=6.2832/nh*.6;x.beginPath();x.arc(0,0,Rr-8,a,a+w);x.arc(0,0,12.5,a+w,a,true);x.closePath();x.fillStyle='#0b1324d0';x.fill();x.lineWidth=1;x.strokeStyle=shade(col,-.55);x.stroke()}
  if(kind==='s'){/* 撥齒輪：上面疊一片撥片 */x.beginPath();x.arc(0,0,15,0,6.2832);x.fillStyle=shade(col,.25);x.fill();x.lineWidth=1;x.strokeStyle=shade(col,-.5);x.stroke();x.beginPath();x.arc(0,0,9,0,6.2832);x.fillStyle=shade(col,-.4);x.fill()}
  const hg=x.createRadialGradient(-3,-3,1,0,0,11);hg.addColorStop(0,'#f4f7fb');hg.addColorStop(1,'#6b7a8f');x.beginPath();x.arc(0,0,10.5,0,6.2832);x.fillStyle=hg;x.fill();x.lineWidth=1.3;x.strokeStyle='#2b3442';x.stroke();
  x.beginPath();x.arc(0,0,Rr-1,3.6,5.2);x.lineWidth=1.5;x.strokeStyle='#ffffff40';x.stroke()})}
function gearAt(c,x,y,T,col,kind,a,s){const b=gearSprite(T,col,kind);c.save();c.translate(x,y);c.rotate(a);c.drawImage(b,-34*s,-34*s,68*s,68*s);c.restore()}

/* 7 射箭對決 */
/* 通緝榜十二人的長相：跟玩家同一套立體人偶（順序同 26zf 的 BT） */
const AFOE=[{fs:2,ey:3,sk:2,hf:6,hb:0,hc:2,tp:0,tc1:13,tc2:11,bt:1,bc1:18,sh:0,sc1:14},
{fs:3,ey:5,sk:3,hf:3,hb:0,hc:0,gl:12,tp:3,tc1:5,tc2:4,bt:0,bc1:4,sh:2,sc1:4},
{gd:1,fs:1,ey:7,sk:1,hf:4,hb:7,hc:4,tp:2,tc1:15,tc2:0,bt:13,bc1:17,sh:0,sc1:0},
{fs:5,ey:9,sk:1,hf:9,hb:0,hc:1,ht:3,htc:4,tp:8,tc1:4,tc2:3,bt:0,bc1:4,sh:2,sc1:4},
{fs:6,ey:4,sk:4,hf:1,hb:0,hc:0,fh:5,tp:9,tc1:14,tc2:10,bt:4,bc1:3,sh:2,sc1:3},
{gd:1,fs:4,ey:6,sk:2,hf:8,hb:8,hc:5,ht:1,htc:5,tp:11,tc1:9,tc2:11,bt:13,bc1:4,sh:2,sc1:5},
{fs:7,ey:10,sk:0,hf:10,hb:0,hc:1,gl:5,tp:8,tc1:2,tc2:4,bt:0,bc1:3,sh:2,sc1:2},
{gd:1,fs:2,ey:8,sk:1,hf:13,hb:4,hc:3,tp:3,tc1:12,tc2:14,bt:1,bc1:14,sh:2,sc1:14},
{fs:8,ey:12,sk:5,hf:12,hb:1,hc:6,fh:2,tp:9,tc1:10,tc2:5,bt:1,bc1:4,sh:2,sc1:4},
{gd:1,fs:3,ey:11,sk:0,hf:25,hb:4,hc:0,tp:8,tc1:18,tc2:19,bt:0,bc1:18,sh:2,sc1:4},
{fs:9,ey:14,sk:3,hf:11,hb:0,hc:2,fh:4,ht:12,tp:9,tc1:17,tc2:1,bt:0,bc1:18,sh:2,sc1:2},
{gd:1,fs:5,ey:13,sk:1,hf:5,hb:5,hc:2,tp:11,tc1:19,tc2:8,bt:1,bc1:19,sh:2,sc1:19}].map(a=>({av:Object.assign({gd:0,nk:0,er:0,bk:0,hd:0},a)}));
const archery={id:'archery',cat:'act',name:'射箭對決',color:'#8ac926',desc:'開打前挑武器（弓：射得遠、矛：傷害高但飛不遠、飛斧：旋轉著飛，容易打中）和一件防具（頭盔：擋一次爆頭；盔甲：多 1 格血）。輪流出手，往後拉瞄準、放開射出，射中頭部傷害加倍，先把對手血量打光就贏。注意風向和中間的木牆。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M18 20Q34 38 18 56" fill="none" stroke="#8ac926" stroke-width="4"/><path d="M18 38H58" stroke="#dfeaf7" stroke-width="3"/><path d="M58 38L50 33V43Z" fill="#dfeaf7"/>',
  start(n,el,ui){const XA={},fc=FREE.run('archery');if(fc)n=fc.v;const nE=fc?fc.nE:AE(n);
    const r=rng(n*503+2+(fc?fc.sd:0)),grav=500,wind=fc?fc.wd*(r()<.5?-1:1):n<6?0:(r()-0.5)*(40+nE*3);
    /* 對照原作 Archery Clash!：回合對射、爆頭、弓／矛／斧多種武器、頭盔與盔甲；強化：可射碎的木牆掩體 */
    const WP={'弓':{sp:720,g:500,b:1,h:2,tol:9},'矛':{sp:560,g:560,b:2,h:3,tol:9},'斧':{sp:640,g:620,b:1,h:2,tol:15}};
    const P={x:60,y:470,hp:3,w:'弓',helm:0},Q={x:250+r()*100,y:300+r()*190,hp:3+Math.floor(nE/15),w:n<5?'弓':['弓','矛','斧'][Math.floor(r()*3)],helm:n>=5&&r()<.5?1:0},up=fc?fc.up:0;if(fc){Q.hp=fc.hp;Q.w=fc.w;Q.helm=fc.helm;P.hp=3+up}const qmax0=Q.hp;let qmax=Q.hp,pmax=3+up,heads=0;let turn='pick',ar=null,wait=0,msg='',pw='弓',pg='頭盔';
    if(!fc&&n>=15&&r()<.5){Q.hp++;qmax++}
    const WALL=n>=10?{x:(P.x+Q.x)/2,y:Math.max(P.y,Q.y)-70,hp:2}:null;
    const sim=(s,dt)=>{s.vx+=wind*dt;s.vy+=(s.g||grav)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt};
    let apple={x:130+r()*90,y:170+r()*170},fire=false,magA=false;
    /* 打擊感：停格、震動、受擊閃白＋後仰、箭插在身上、衝擊波、地面塵土 */
    let hs=0,shk=0,flw=null,flT=0,vig=0;const rec={me:0,foe:0},stk=[],trail=[];
    /* v21 企劃①：元素箭矢輪換（第 2 章起）：輪到你時隨機拿到火焰箭或磁力箭 */
    let spl=false;const deal=()=>{if(n<10||fire||magA||spl)return;const k=Math.random()/(1+(fc?fc.el*.2:0));if(k<.17){spl=true;PX.txt(200,560,'拿到分裂箭！一次射三支','#b6ff9a',18)}else if(k<.34){fire=true;PX.txt(200,560,'拿到火焰箭！傷害 +2','#ffb347',18)}else if(k<.5){magA=true;PX.txt(200,560,'拿到磁力箭！會自動吸向頭部','#9be7ff',18)}};
    /* 人物畫多高、腳踩在哪：跟 draw 一致（精緻畫面 72、腳在 y+13；簡易畫面 60、腳在 y+21） */
    const thr={me:0,foe:0},size=()=>GX10.on()?[100,13]:[84,21],LY=40,FL=AFOE[(fc?fc.i|0:n)%12];let last=null;
    const poseFor=(sd,pull)=>{const q=sd==='me'?P:Q;if(q.w==='弓')return pull>0?'bow2':sd==='me'?'bow':'idle';if(thr[sd]>0)return'atk';return pull>0?'throw':'idle'};
    /* 身上各點的實際位置：head 頭中心、r 頭半徑、w 身體半寬、hand 拿武器的手 */
    const body=(t,pose)=>{const me=t===P,f=me?1:-1,[h,ft]=size(),k=h/100,x=t.x,y=t.y+ft,v=AVAT(pose,h,me?null:FL.av);
      if(v){const q=pose==='throw'?v.back:v.front;return{x:x+f*v.head[0],y:y+v.head[1],r:v.r*1.15+1,w:12*k,hand:[x+f*q[0],y+q[1]]}}
      return{x,y:y-84*k,r:11,w:12*k,hand:[x+f*22*k,y-52*k]}};
    const hitT=(t,s)=>{const ex=(s.tol||9)-9,H=body(t,poseFor(t===P?'me':'foe',0)),a=Math.atan2(s.vy,s.vx),px=s.x+Math.cos(a)*4,py=s.y+Math.sin(a)*4,foot=t.y+size()[1];
      return hyp(px-H.x,py-H.y)<H.r+ex*.35?2:(Math.abs(px-t.x)<H.w+ex*.6&&py>H.y+H.r-3&&py<foot)?1:0};
    const A=arena(el,{
      up(x,y,dx,dy){
        if(turn==='pick'){['弓','矛','斧'].forEach((k,i)=>{if(inR(x,y,[30+i*120,200,100,120])){pw=k;beep(500,0.04)}});['頭盔','盔甲'].forEach((k,i)=>{if(inR(x,y,[70+i*140,380,120,90])){pg=k;beep(500,0.04)}});
          if(inR(x,y,[120,520,160,52])){P.w=pw;if(pg==='盔甲'){P.hp=pmax=4+up}else P.helm=1;turn='me';beep(880,0.1)}return}
        if(turn!=='me'||ar)return;const d=hyp(dx,dy);if(d<15)return;const W=WP[P.w],p=Math.min(d,160)/160*W.sp;last={dx,dy,sx:A.ptr.sx,sy:A.ptr.sy};ar={x:P.x,y:P.y-LY,vx:-dx/d*p,vy:-dy/d*p,who:'me',fire,mag:magA,spl,g:W.g,tol:W.tol,w:P.w};if(P.w!=='弓')thr.me=.35;fire=false;magA=false;spl=false;beep(400,0.08)},
      update(dt){
        shk=Math.max(0,shk-dt*2.2);flT=Math.max(0,flT-dt);vig=Math.max(0,vig-dt*2.5);thr.me=Math.max(0,thr.me-dt);thr.foe=Math.max(0,thr.foe-dt);rec.me*=Math.pow(.002,dt);rec.foe*=Math.pow(.002,dt);for(let i=trail.length-1;i>=0;i--)if((trail[i].l-=dt)<=0)trail.splice(i,1);
        if(hs>0){hs-=dt;return}
        if(apple&&n>=20){apple.x+=Math.sin(A.t*1.3)*40*dt;apple.y+=Math.cos(A.t*1.1)*30*dt}
        if(ar){for(let k=0;k<4;k++){sim(ar,dt/4);if(ar.mag){const t=ar.who==='me'?Q:P,H=body(t,'idle'),hx=H.x-ar.x,hy=H.y-ar.y,hd=hyp(hx,hy);if(hd<90&&hd>1){ar.x+=hx/hd*120*dt/4;ar.y+=hy/hd*120*dt/4}}if(WALL&&WALL.hp>0&&Math.abs(ar.x-WALL.x)<10&&ar.y>WALL.y-50&&ar.y<WALL.y+60){WALL.hp--;PX.burst(ar.x,ar.y,'#c9a26a',14,160,3);msg=WALL.hp>0?'射到木牆了':'木牆碎了！';beep(260,0.1,'square',0.05);ar=null;break}
            const t=ar.who==='me'?Q:P,h0=hitT(t,ar)||(ar.spl?hitT(t,{...ar,y:ar.y-18})||hitT(t,{...ar,y:ar.y+18}):0),Wd=WP[ar.w||'弓'];let h=h0?(h0===2?Wd.h:Wd.b):0;if(h&&ar.fire)h+=2;
            if(h0===2&&t.helm>0){t.helm--;h=Math.max(1,h-1);PX.txt(t.x,t.y-80,'頭盔擋下爆頭！','#c9d2de',16)}
            if(apple&&ar.who==='me'&&hyp(ar.x-apple.x,ar.y-apple.y)<16){PX.burst(apple.x,apple.y,'#ff6f61',18,180,3);PX.txt(apple.x,apple.y-26,'射中蘋果！回 1 血','#8ac926',18);P.hp=Math.min(fc?pmax:3,P.hp+1);apple=null;JOY.bonus('射中蘋果');beep(1046,0.15,'sine',0.06)}
            if(h){t.hp-=h;if(h0===2&&ar.who==='me')heads++;{const hd=h0===2,sd=ar.who==='me'?'foe':'me',dir=ar.vx>0?1:-1,big=hd||ar.fire;hs=hd?.14:.07;shk=Math.max(shk,hd?1:.55);flw=sd;flT=.18;vig=hd?1:.4;rec[sd]=dir*(hd?18:10);const cy=hd?body(t,'idle').y:t.y-6;PX.ring(t.x,cy,hd?'#ffd166':'#ffffff',hd?60:38);if(hd)PX.ring(t.x,cy,'#ff6f61',34);PX.burst(t.x,cy,'#ffffff',hd?16:8,hd?300:220,3);PX.burst(t.x,cy,hd?'#ffd166':'#ff9a8a',hd?22:12,hd?260:180,4);stk.push({who:sd,dx:ar.x-t.x,dy:ar.y-t.y,a:Math.atan2(ar.vy,ar.vx),w:ar.w});if(stk.length>8)stk.shift();try{if(navigator.vibrate)navigator.vibrate(hd?[25,30,40]:18)}catch(e){}beep(hd?180:140,0.12,'square',0.07);if(hd){setTimeout(()=>beep(1200,0.1,'square',0.05),70);if(typeof JOY!=='undefined'&&JOY.pop&&ar.who==='me')PX.txt(200,200,'爆頭！','#ffd166',34)}}if(ar.fire)PX.burst(ar.x,ar.y,'#ffb347',26,220,4);PX.burst(ar.x,ar.y,'#ff6f61',12,160,3);PX.txt(t.x,t.y-62,h0===2?`爆頭！-${h}`:`-${h}`,'#ffd166',h0===2?24:18);msg=h0===2?'爆頭！':ar.fire?'火焰箭命中！':'命中';beep(h0===2?900:700,0.12);ar=null;break}
            if(ar.y>600||ar.x<-50||ar.x>450){msg='沒射中';if(ar.y>=560)PX.burst(Math.max(10,Math.min(390,ar.x)),600,'#b59a7a',8,120,3);ar=null;break}}
          if(!ar){if(fc)fc.sc=[Math.max(0,Q.hp),heads,P.hp];if(Q.hp<=0)return A.end(ui,true,lvStars(P.hp,pmax,2),`你還剩 ${P.hp} 格血`);if(P.hp<=0)return A.end(ui,false,0,'多算一下風和高度','你被擊倒了');
            turn=turn==='me'?'foe':'me';wait=0.8}}
        else if(turn==='foe'&&(wait-=dt)<=0){const T=(Q.w==='矛'?1.1:0.9)+Math.random()*0.4,err=Math.max(0.03,0.2-nE*0.003),G2=WP[Q.w].g;
          const dx=P.x-Q.x,dy=(P.y-25)-(Q.y-LY);let vx=dx/T-wind*T/2,vy=(dy-0.5*G2*T*T)/T;vx*=1+(Math.random()-0.5)*err*2;vy*=1+(Math.random()-0.5)*err*2;
          if(WALL&&WALL.hp>0&&Math.random()<.5)vy-=120;ar={x:Q.x,y:Q.y-LY,vx,vy,who:'foe',g:G2,tol:WP[Q.w].tol,w:Q.w};if(Q.w!=='弓')thr.foe=.35;turn='wait'}
        if(turn==='wait'&&!ar){turn='me';deal()}
      },
      draw(c){if(GX10.on()){let pa=-.35,pp=0;if(turn==='me'&&!ar&&A.ptr.down){const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy;if(hyp(dx,dy)>10){pa=Math.atan2(-dy,-dx);pp=Math.min(hyp(dx,dy),160)/160*10}}GX10.archery(c,A,{x:XA,P,Q,WALL,apple,ar,turn,wind,WP,sim,pa,pp,shk,vig,rec,flw,flT,stk,pmax,qmax,qmax0,msg,fire,magA,spl,pw,pg,poseFor,body,last,LY,H:size()[0],fig:(x,y,h,me,pose,fl)=>FIG(c,x,y,h,me?'ME':FL,{pose,face:me?1:-1,flash:!!fl,hold:0,raw:!me})});return}
        c.save();if(shk>0)c.translate((Math.random()-.5)*14*shk,(Math.random()-.5)*14*shk);
        scene(c,'archery');
        const cliff=(x,top)=>{const ck='clf'+Math.round(top);const im=spr(ck,100,700-top,(q)=>{const X=50,T=0,r=srnd(Math.round(top)+7);
          const g=q.createLinearGradient(0,0,100,0);g.addColorStop(0,'#3a3150');g.addColorStop(.35,'#5a4e72');g.addColorStop(1,'#2e2640');SP.poly(q,[[X-34,T+18],[X+34,T+18],[X+40,700-top],[X-42,700-top]],null);q.fillStyle=g;q.fill();q.lineWidth=2;q.strokeStyle='#181022';q.stroke();
          q.save();q.clip();for(let k=0;k<14;k++){const yy=T+30+k*26+r()*8;q.fillStyle='#00000030';q.fillRect(X-44,yy,90,3);q.fillStyle='#ffffff12';q.fillRect(X-44,yy-2,90,2)}
          for(let k=0;k<16;k++){const sx=X-34+r()*68,sy=T+36+r()*(640-top);q.fillStyle=shade('#5a4e72',(r()-.5)*.4);q.beginPath();q.ellipse(sx,sy,4+r()*7,3+r()*4,r()*3,0,7);q.fill();q.strokeStyle='#00000040';q.lineWidth=1;q.stroke()}
          q.strokeStyle='#1e1830';q.lineWidth=1.5;for(let k=0;k<4;k++){let cx=X-20+r()*40,cy=T+40+r()*200;q.beginPath();q.moveTo(cx,cy);for(let j=0;j<4;j++){cx+=(r()-.5)*14;cy+=8+r()*12;q.lineTo(cx,cy)}q.stroke()}q.restore();
          for(let k=0;k<5;k++){const vx=X-30+r()*60;q.strokeStyle='#2e6b3a';q.lineWidth=2;q.beginPath();q.moveTo(vx,T+22);q.quadraticCurveTo(vx+(r()-.5)*10,T+40,vx+(r()-.5)*6,T+40+r()*50);q.stroke();q.fillStyle='#3f8f4a';q.beginPath();q.ellipse(vx+2,T+40+r()*30,3,2,1,0,7);q.fill()}
          q.fillStyle='#2e6b3a';q.beginPath();q.roundRect(X-40,T+10,80,16,8);q.fill();q.lineWidth=2;q.strokeStyle='#181022';q.stroke();q.fillStyle='#4fae5a';q.beginPath();q.roundRect(X-38,T+9,76,8,5);q.fill();
          for(let k=0;k<16;k++){const gx=X-38+k*5;q.strokeStyle=k%2?'#6ad06a':'#3f8f4a';q.lineWidth=1.6;q.beginPath();q.moveTo(gx,T+12);q.lineTo(gx+(r()-.5)*3,T+5-r()*5);q.stroke()}
          [['#ffd166',-24],['#ff9fd2',18],['#f1f1f1',-6]].forEach(([fc,fx])=>{for(let k=0;k<5;k++){q.fillStyle=fc;q.beginPath();q.arc(X+fx+Math.cos(k*1.26)*2.2,T+9+Math.sin(k*1.26)*2.2,1.5,0,7);q.fill()}q.fillStyle='#ffb703';q.beginPath();q.arc(X+fx,T+9,1.1,0,7);q.fill()})});
          c.drawImage(im,x-50,top,100,700-top)};
        cliff(P.x,P.y);cliff(Q.x,Q.y);
        const man=(t,col,face,ang,pull)=>{const x=t.x,y=t.y;
          const sd=face>0?'me':'foe',pose=poseFor(sd,pull),H=body(t,pose);FIG(c,x,y+21,84,face>0?'ME':FL,{pose,face,flash:col==='#ffffff',hold:0,raw:face<0});
          if(t.helm>0){c.beginPath();c.arc(H.x,H.y-2,H.r,Math.PI,0);c.fillStyle='#aebcd8';c.fill();D.ln(c,H.x-H.r-1,H.y-2,H.x+H.r+1,H.y-2,3,'#e8b040')}
          if(t.w!=='弓'){if(pose==='atk')return;const [hx,hy]=H.hand;if(t.w==='斧')SP.icon(c,'斧',hx,hy-6,22);else{const a=face>0?ang:Math.PI+.35;D.ln(c,hx-Math.cos(a)*18,hy-Math.sin(a)*18,hx+Math.cos(a)*22,hy+Math.sin(a)*22,3,'#c9a26a')}return}
          c.save();c.translate(H.hand[0]-Math.cos(ang)*17,H.hand[1]-Math.sin(ang)*17);c.rotate(ang);c.beginPath();c.arc(0,0,17,-1.25,1.25);c.lineWidth=4;c.strokeStyle='#8a5a3a';c.stroke();const sx=Math.cos(1.25)*17;D.ln(c,sx,-Math.sin(1.25)*17,-pull,0,1.2,'#fff');D.ln(c,sx,Math.sin(1.25)*17,-pull,0,1.2,'#fff');
          if(pull>0){D.ln(c,-pull,0,20,0,2,'#c9a26a');SP.poly(c,[[24,0],[18,-3],[18,3]],'#e8f1ff')}c.restore()};
        let pa=-.35,pp=0;if(turn==='me'&&!ar&&A.ptr.down){const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy;if(hyp(dx,dy)>10){pa=Math.atan2(-dy,-dx);pp=Math.min(hyp(dx,dy),160)/160*10}}
        const mn=(t,col,f,a,p,sd)=>{c.save();c.translate(rec[sd],0);if(flw===sd&&flT>0){c.translate((Math.random()-.5)*5,0);man(t,col,f,a,p);c.globalAlpha=Math.min(1,flT*8);c.globalCompositeOperation='lighter';man(t,'#ffffff',f,a,p);}else man(t,col,f,a,p);c.restore();
          for(const q of stk)if(q.who===sd){const x=t.x+q.dx+rec[sd],y=t.y+q.dy;D.ln(c,x,y,x-Math.cos(q.a)*22,y-Math.sin(q.a)*22,2.5,'#c9a26a');D.ln(c,x-Math.cos(q.a)*22,y-Math.sin(q.a)*22,x-Math.cos(q.a)*28,y-Math.sin(q.a)*28,4,'#ff6f61')}};
        mn(P,'#3f9f3a',1,pa,pp,'me');mn(Q,'#c1121f',-1,Math.PI+.35,turn==='foe'?6:0,'foe');
        if(WALL&&WALL.hp>0){D.rr(c,WALL.x-9,WALL.y-50,18,110,4,WALL.hp>1?'#8a5a3a':'#6a4a2e');for(let k=0;k<4;k++)D.ln(c,WALL.x-9,WALL.y-40+k*26,WALL.x+9,WALL.y-40+k*26,2,'#4a2f1a')}
        if(turn==='pick'){c.save();c.fillStyle='#0a1222dd';c.fillRect(0,0,400,640);c.restore();D.tx(c,'選武器',200,180,20,'#ffe6a8');
          [['弓','射得遠'],['矛','傷害高'],['斧','好打中']].forEach(([k,d],i)=>{SP.card(c,30+i*120,200,100,120,pw===k?'#ffd166':'#8fa6c4',{ah:60});SP.icon(c,k==='矛'?'槍':k,80+i*120,232,40);D.tx(c,k==='斧'?'飛斧':k,80+i*120,282,16,'#2a0f14');D.tx(c,d,80+i*120,302,12,'#5a1a10')});
          D.tx(c,'選防具',200,362,20,'#ffe6a8');[['頭盔','擋一次爆頭'],['盔甲','多 1 格血']].forEach(([k,d],i)=>{SP.card(c,70+i*140,380,120,90,pg===k?'#ffd166':'#8fa6c4',{ah:44});SP.icon(c,'盾',130+i*140,404,30);D.tx(c,k,130+i*140,440,15,'#2a0f14');D.tx(c,d,130+i*140,458,11,'#5a1a10')});
          D.tx(c,`對手：${Q.w==='斧'?'飛斧':Q.w}${Q.helm?'＋頭盔':''}${qmax>qmax0?'＋盔甲':''}`,200,500,14,'#ffb4a8');D.btn(c,120,520,160,52,'開打！','#8ac926');c.restore();return}
        for(let i=0;i<pmax;i++)SP.heart(c,22+i*20,24,8,i<P.hp?'#ff6f61':'#2c3f5c');for(let i=0;i<qmax;i++)SP.heart(c,378-i*20,24,8,i<Q.hp?'#ff6f61':'#2c3f5c');
        if(wind){D.rr(c,150,12,100,26,13,'#0a1222aa');D.tx(c,`風 ${wind>0?'→':'←'} ${Math.round(Math.abs(wind)/10)}`,200,25,14,'#ffd166');c.save();c.globalAlpha=.25;for(let i=0;i<5;i++){const wx=((A.t*wind*2+i*97)%440+440)%440-20;D.ln(c,wx,120+i*60,wx+30,120+i*60,2,'#fff')}c.restore()}
        if(turn==='me'&&!ar&&last){const d=hyp(last.dx,last.dy),p=Math.min(d,160)/160*WP[P.w].sp,s={x:P.x,y:P.y-LY,vx:-last.dx/d*p,vy:-last.dy/d*p,g:WP[P.w].g};c.globalAlpha=.4;for(let i=0;i<14;i++){sim(s,.03);D.ci(c,s.x,s.y,2.5,'#9be7ff')}c.globalAlpha=1}
        if(turn==='me'&&!ar&&A.ptr.down){const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy,d=hyp(dx,dy);if(d>10){const p=Math.min(d,160)/160*WP[P.w].sp,s={x:P.x,y:P.y-LY,vx:-dx/d*p,vy:-dy/d*p,g:WP[P.w].g};
          for(let i=0;i<14;i++){sim(s,0.03);c.globalAlpha=1-i/16;D.ci(c,s.x,s.y,2.5,'#ffffff');c.globalAlpha=1}const pw2=Math.min(d,160)/160,deg=Math.round(Math.atan2(dy,-dx)*180/Math.PI),ox=P.x,oy=P.y-LY;
            c.save();c.lineCap='round';c.strokeStyle='#ffffff55';c.lineWidth=1.5;c.beginPath();c.arc(ox,oy,52,-Math.PI/2,Math.PI/2);c.stroke();
            for(let g=-90;g<=90;g+=15){const r2=g*Math.PI/180,m=g%45===0,r0=m?44:48;c.strokeStyle=g===0?'#ffd166':'#ffffffaa';c.lineWidth=m?2:1;c.beginPath();c.moveTo(ox+Math.cos(r2)*r0,oy+Math.sin(r2)*r0);c.lineTo(ox+Math.cos(r2)*56,oy+Math.sin(r2)*56);c.stroke();if(m&&g<=0)D.tx(c,String(-g),ox+Math.cos(r2)*70,oy+Math.sin(r2)*70,11,'#ffffffcc')}
            const ca=-deg*Math.PI/180;c.strokeStyle='#8ac926';c.lineWidth=3;c.beginPath();c.moveTo(ox,oy);c.lineTo(ox+Math.cos(ca)*52,oy+Math.sin(ca)*52);c.stroke();c.restore();
            D.rr(c,ox-8,oy-76-14,0,0,0,'#0000');D.tx(c,deg+'°',ox+20,oy-92,16,'#ffd166');
            D.rr(c,110,596,180,16,8,'#0a1222cc');D.bar(c,114,599,172,10,pw2,pw2>.9?'#ff6f61':'#8ac926');for(const f of[.25,.5,.75]){D.ln(c,114+172*f,597,114+172*f,611,1.5,'#ffffff88')}D.tx(c,'力量 '+Math.round(pw2*100)+'%',200,586,13,'#fff')}}
        if(apple){const ay=apple.y+Math.sin(A.t*2)*4;D.ln(c,apple.x,ay-12,apple.x+2,ay-18,2.5,'#5a4028');SP.poly(c,[[apple.x+2,ay-16],[apple.x+11,ay-20],[apple.x+5,ay-12]],'#8ac926');D.ci(c,apple.x,ay,10,'#ff4d5e')}
        if(ar&&ar.fire)SP.glow(c,ar.x,ar.y,22,'#ffb347',.9);if(ar&&ar.mag)SP.glow(c,ar.x,ar.y,22,'#9be7ff',.9);if(ar&&ar.spl){const an=Math.atan2(ar.vy,ar.vx);for(const o of[-18,18]){D.ln(c,ar.x-Math.cos(an)*16,ar.y+o-Math.sin(an)*16,ar.x,ar.y+o,2.5,'#b6ff9a')}}
        if(turn==='me'&&!ar&&(fire||magA||spl)){D.rr(c,24,560,130,26,13,'#0a1222cc');D.tx(c,spl?'🏹 分裂箭':fire?'🔥 火焰箭':'🧲 磁力箭',89,573,13,spl?'#b6ff9a':fire?'#ffb347':'#9be7ff')}
        if(fire&&turn==='me'&&!ar)D.tx(c,'火焰箭準備好了！',200,120,15,'#ffb347');
        if(ar&&ar.w==='斧'){c.save();c.translate(ar.x,ar.y);c.rotate(A.t*18);SP.icon(c,'斧',0,0,26);c.restore()}else if(ar){const a=Math.atan2(ar.vy,ar.vx),cs2=Math.cos(a),sn=Math.sin(a),L2=ar.w==='矛'?34:22;D.ln(c,ar.x-cs2*L2,ar.y-sn*L2,ar.x,ar.y,ar.w==='矛'?4:2.5,'#c9a26a');SP.poly(c,[[ar.x+cs2*5,ar.y+sn*5],[ar.x-sn*3.5,ar.y+cs2*3.5],[ar.x+sn*3.5,ar.y-cs2*3.5]],'#e8f1ff');
          SP.poly(c,[[ar.x-cs2*22,ar.y-sn*22],[ar.x-cs2*16-sn*4,ar.y-sn*16+cs2*4],[ar.x-cs2*14,ar.y-sn*14]],'#ff6f61')}
        D.tx(c,turn==='me'&&!ar?'輪到你：往後拉瞄準':'對手瞄準中…',200,64,16,'#fff');if(msg)D.tx(c,msg,200,92,16,'#ffd166');
        if(ar){trail.push({x:ar.x,y:ar.y,l:.25});}for(const q of trail){c.globalAlpha=q.l*3;D.ci(c,q.x,q.y,2.2,ar&&ar.fire?'#ffb347':'#ffffff');c.globalAlpha=1}
        c.restore();if(vig>0){c.save();c.globalAlpha=vig*.35;const g=c.createRadialGradient(200,320,150,200,320,420);g.addColorStop(0,'#ff3b3b00');g.addColorStop(1,'#ff3b3b');c.fillStyle=g;c.fillRect(0,0,400,640);c.restore()}
      }});
    return{destroy:A.stop,giftAt:[4,10],gift(){if(A.done)return'';fire=true;return'火焰箭：下一箭多 2 傷害'}};
  }};

/* 8 王者之路 */
const kings={id:'kings',cat:'act',name:'王者之路',color:'#ff6f61',desc:'先選職業：戰士血厚、盜賊會爆擊、法師必殺充得快還能冰凍怪物。怪物出招前會亮起左或右的警示，往反方向滑開閃避；牠喘氣的時候點螢幕攻擊。集滿能量按「必殺」。每打倒一隻怪物挑一件戰利品，打倒這關所有怪物就過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><circle cx="38" cy="36" r="18" fill="#7a3d8c"/><circle cx="31" cy="32" r="4" fill="#ffd166"/><circle cx="45" cy="32" r="4" fill="#ffd166"/><path d="M14 60L30 46" stroke="#dfeaf7" stroke-width="5" stroke-linecap="round"/>',
  start(n,el,ui){const XA={},fc=FREE.run('kings');if(fc)n=30;const nE=AE(n);
    const count=fc?1:Math.min(8,1+Math.floor(nE/10)),mods=[];/* v24 工坊升級＋怪物招式 */const pk=k=>PK('kings',k);const MT={feint:'假動作：出招方向可能臨時換邊',double:'連擊：打完會馬上再來一下',rage:'暴怒：半血以下出招更快'};
    let ds=0,k=0,hp=10+pk('hp')*2,en=0,st='idle',tm=1.2,side=0,dodge=0,flash=0,shake=0,txt='';
    /* 對照原作 Path of Kings（原 Way of Kings）：閃避＋攻擊＋技能、戰士／盜賊／法師流派、打怪掉裝備 */
    let ph='class',cls=null,mhp=hp,atkB=0,crit=0,enB=1,loot=[],frz=0;
    const CLS=[{k:'戰士',ic:'劍',c:'#ff6f61',d:'血量 +4、必殺傷害 ×1.5',fx:()=>{mhp+=4;hp=mhp}},{k:'盜賊',ic:'弓',c:'#8ac926',d:'25% 爆擊、閃開時多充能',fx:()=>{crit=.25}},{k:'法師',ic:'法',c:'#b388ff',d:'能量 +40%、必殺冰凍 3 秒',fx:()=>{enB=1.4}}];
    const LOOT=[{k:'利刃',ic:'劍',d:'攻擊 +1',fx:()=>atkB++},{k:'護甲',ic:'盾',d:'血量上限 +2 並回滿',fx:()=>{mhp+=2;hp=mhp}},{k:'能量戒',ic:'速',d:'能量獲得 +25%',fx:()=>enB+=.25},{k:'回復藥',ic:'藥水',d:'回 5 格血',fx:()=>hp=Math.min(mhp,hp+5)},{k:'爆擊手套',ic:'斧',d:'爆擊率 +15%',fx:()=>crit+=.15}];
    /* 王座塔：第 f 層的怪，每五層一位守關的王 */
    const mkF=f=>{const b=f%5===4,h=Math.round(20*Math.pow(1.1,f)*(b?1.8:1)),ty=[null].concat(f>=4?'feint':[],f>=9?'double':[],f>=14?'rage':[]);return{hp:h,mhp:h,boss:b,wind:Math.max(.4,1-f*.013),ty:b&&ty.length>1?ty[1+Math.floor(Math.random()*(ty.length-1))]:pick(Math.random,ty),col:pick(Math.random,['#7a3d8c','#2e7d6f','#9c3b3b','#3b5a9c'])}};
    const mk=i=>{if(fc)return mkF(fc.fl);const m=1+nE*0.06+i*0.15;return{hp:Math.round(20*m),mhp:Math.round(20*m),wind:Math.max(0.45,1.0-nE*0.009),ty:[null,n>=10?'feint':null,n>=20?'double':null,n>=30?'rage':null][Math.min(3,Math.floor(Math.random()*4))],col:pick(Math.random,['#7a3d8c','#2e7d6f','#9c3b3b','#3b5a9c'])}};
    for(let i=0;i<count;i++)mods.push(mk(i));const fl=()=>(fc?fc.fl:0)+k;
    if(fc){cls=CLS[fc.cls];cls.fx();ph='fight';for(let i=0;i<Math.floor(fc.fl*.8);i++)pick(Math.random,LOOT).fx();hp=mhp;fc.sc=[fc.fl]}
    // v18：第3章起部位破壞（連續打中 8 下打碎星角，巨獸暈眩 3 秒）
    let combo=0;const BREAK=n>=20;
    /* v21 企劃①：最後 0.25 秒才閃開＝完美閃避（第 2 章起，能量 +50%）；企劃③：往上滑舉盾彈反（第 4 章起） */
    let jd=0,parry=0;
    const A=arena(el,{
      up(x,y,dx,dy){
        if(ph==='class'){CLS.forEach((q,i)=>{if(inR(x,y,[20+i*125,220,110,170])){cls=q;q.fx();ph='fight';beep(880,0.1);JOY.pop(q.k,q.c,q.d)}});return}
        if(ph==='loot'){loot.forEach((q,i)=>{if(inR(x,y,[20+i*125,240,110,150])){q.fx();ph='fight';beep(880,0.1);JOY.pop('拿到'+q.k,'#ffd166',q.d)}});return}
        if(mods[k]&&inR(x,y,[270,560,110,60])&&en>=1){en=0;const U=Math.round((12+pk('ult')*4)*(cls&&cls.k==='戰士'?1.5:1));if(cls&&cls.k==='法師'){frz=3;PX.txt(200,190,'冰凍 3 秒！','#bfefff',22)}mods[k].hp-=U;flash=0.3;PX.burst(200,300,'#ffd166',30,260,4);PX.txt(200,230,'-'+U,'#ffd166',32);beep(300,0.3,'sawtooth',0.05);return}
        if(n>=30&&dy<-50&&Math.abs(dy)>Math.abs(dx)&&st==='wind'){parry=1;txt='舉盾！';beep(500,0.05);return}
        if(Math.abs(dx)>40){dodge=Math.sign(dx);jd=st==='wind'&&tm<=.25&&n>=10;txt='';beep(350,0.05);return}
        if(mods[k]&&hyp(dx,dy)<15&&st==='idle'){if(BREAK&&++combo>=8){combo=0;tm+=3;PX.txt(200,200,'星角碎裂！暈眩 3 秒','#ffd166',22);PX.burst(200,230,'#ffd98a',24,220,4);beep(1500,0.2,'square',0.04)}const cr=Math.random()<crit,D2=(2+atkB+(pk('atk')>=2?1:0)+(pk('atk')>=3?1:0)*(Math.random()<.5?1:0))*(cr?2:1);if(cr)PX.txt(x,y-44,'爆擊！','#ffd166',18);mods[k].hp-=D2;en=Math.min(1,en+(0.12+.03*pk('charge'))*enB);flash=0.12;PX.burst(x,y,'#ffd166',8,160,3);PX.txt(x,y-24,'-'+D2,'#fff');beep(700+Math.random()*100,0.05)}
        else if(mods[k]&&hyp(dx,dy)<15&&frz>0){const D2=2+atkB;mods[k].hp-=D2;flash=.12;PX.txt(x,y-24,'-'+D2,'#bfefff');beep(800,0.05)}
        else if(hyp(dx,dy)<15&&st==='wind'){txt='出招中打不到！'}
      },
      update(dt){
        if(ph!=='fight')return;
        const m=mods[k];flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);if(frz>0){frz-=dt;return}tm-=dt;
        if(m.hp<=0){k++;beep(880,0.2);if(fc){fc.sc=[fl()];mods.push(mkF(fl()));if(m.boss){hp=Math.min(mhp,hp+Math.ceil(mhp*.35));JOY.pop(`踏上第 ${fl()+1} 層`,'#ffd166','打倒守關的王，血量回復一些')}else if(mods[k].boss)JOY.pop('下一層有守關的王','#ff8a7a','血特別厚，小心招式')}
          if(k>=mods.length)return A.end(ui,true,lvStars(hp/mhp,.8,.5),`剩 ${hp} 格血`);st='idle';tm=1.5;loot=shuffle(Math.random,LOOT.slice()).slice(0,3);ph='loot';return}
        if(st==='idle'&&tm<=0){st='wind';side=Math.random()<0.5?-1:1;dodge=0;m.ff=0;tm=m.wind*(m.ty==='rage'&&m.hp<m.mhp/2?.7:1)}
        else if(st==='wind'&&m.ty==='feint'&&!m.ff&&tm<m.wind*.45&&tm>.15){m.ff=1;if(Math.random()<.45){side=-side;dodge=0;txt='假動作！';beep(420,0.06,'square',0.04)}}
        else if(st==='wind'&&tm<=0){if(parry){parry=0;m.hp-=6;txt='彈反！';PX.burst(200,300,'#9be7ff',26,240,4);PX.txt(200,240,'彈反 -6','#9be7ff',28);beep(1200,0.15,'square',0.05);st='idle';tm=1.2;return}
          if(jd&&dodge===-side){jd=0;en=Math.min(1,en+.5);JOY.pop('完美閃避！','#7dd8ff','子彈時間：能量 +50%')}
          if((dodge!==-side||dodge===0)&&pk('guard')&&Math.random()<.12*pk('guard')){txt='格擋！';beep(900,0.06)}else if(dodge!==-side||dodge===0){hp-=fc?2+Math.floor(fl()/8):2;shake=0.3;txt='被打中了';ds=0;combo=0;beep(120,0.2,'sine',0.07)}else{txt='閃開了！';en=Math.min(1,en+(0.2+.05*pk('charge')+(cls&&cls.k==='盜賊'?.1:0))*enB);if(++ds%3===0){en=1;JOY.pop(`完美閃避 ×${ds}`,'#ff6f61','必殺技直接充滿')}}st='idle';tm=fc?Math.max(.6,1.3-fl()*.012):Math.max(0.7,1.4-nE*0.01);if(m.ty==='double'&&!m.dbl){m.dbl=1;st='wind';side=Math.random()<0.5?-1:1;dodge=0;tm=m.wind*.8;txt='連擊！'}else m.dbl=0;
          if(hp<=0){if(fc)A.end(ui,k>=3,k>=10?3:k>=6?2:1,`倒在第 ${fl()+1} 層`,'被打下來了');else A.end(ui,false,0,`打到第 ${k+1} 隻怪物`,'你倒下了')}}
      },
      draw(c){if(GX10.on()){GX10.kings(c,A,{x:XA,m:mods[Math.min(k,mods.length-1)],i:Math.min(k+1,mods.length),n:mods.length,fl:fc?fl()+1:0,st,tm,side,flash,shake,frz,cls,ph,hp,mhp,en,txt,MT,L:ph==='class'?CLS:loot,fig:(x,y,h)=>FIG(c,x,y,h,'ME',{pose:flash>0?'atk':frz>0?'cast':st==='wind'?'guard':'idle',face:1,key:'kh',hold:cls?(cls.k==='法師'?3:cls.k==='盜賊'?0:4):14})});return}
        const m=mods[Math.min(k,mods.length-1)],sx=shake?(Math.random()-0.5)*12:0;
        scene(c,'kings');
        c.save();c.translate(sx,0);
        const lean=st==='wind'?side*30*(1-tm/m.wind):0;
        SP.monster(c,200+lean,300,104,m.col,A.t,{flash:flash>0,mood:st==='wind'?'angry':'tired',raise:st==='wind'?side:0,look:st==='wind'?side:0});
        if(st==='wind'){const p=1-tm/m.wind,X0=side<0?0:250;c.save();c.globalAlpha=0.25+0.45*p;const zg=c.createLinearGradient(side<0?150:250,0,side<0?0:400,0);zg.addColorStop(0,'#ff6f6100');zg.addColorStop(1,'#ff3b3b');c.fillStyle=zg;c.beginPath();c.roundRect(X0,110,150,380,20);c.fill();
          c.globalAlpha=.5+.5*p;c.lineCap='round';for(let j=0;j<3;j++){c.beginPath();c.moveTo(X0+40+j*28,170+j*10);c.quadraticCurveTo(X0+60+j*28,300,X0+30+j*28,430-j*10);c.lineWidth=7;c.strokeStyle='#fff';c.stroke()}c.restore();
          D.rr(c,110,124,180,62,16,'#0a1222cc');D.tx(c,side<0?'← 左邊攻擊':'右邊攻擊 →',200,144,20,'#fff');D.tx(c,side<0?'往右滑':'往左滑',200,170,16,'#ffd166')}
        {const lk='ME',hold=cls?(cls.k==='法師'?3:cls.k==='盜賊'?0:4):14,dg=st==='wind'?-side*40*(1-tm/m.wind):0;SP.glow(c,200+dg,540,40,cls?cls.c:'#ffd166',.18);FIG(c,200+dg,556,62,lk,{pose:flash>0?'atk':frz>0?'cast':st==='wind'?'guard':'idle',face:1,key:'kh',hold})}
        c.restore();
        D.tx(c,`怪物 ${Math.min(k+1,mods.length)} / ${mods.length}`,200,22,15,'#c8b8e8');if(m.ty)D.tx(c,MT[m.ty],200,66,12,'#ffcf8a');D.rr(c,76,36,248,20,10,'#0a1222');D.bar(c,80,40,240,12,m.hp/m.mhp,'#ff6f61');
        SP.heart(c,28,586,9,'#ff6f61');D.tx(c,'血量',42,586,13,'#dfeaf7','left');D.bar(c,20,600,200,12,hp/mhp,'#8ac926');if(cls)D.tx(c,cls.k,228,606,13,cls.c,'left');if(frz>0){c.save();c.globalAlpha=.35;D.rr(c,0,100,400,420,0,'#bfefff');c.restore();D.tx(c,'冰凍中！快點攻擊',200,470,18,'#bfefff')}
        if(en>=1)SP.glow(c,325,590,80,'#ffd166',.5+.3*Math.sin(A.t*8));
        D.btn(c,270,560,110,60,en>=1?'必殺！':`能量 ${Math.round(en*100)}%`,en>=1?'#ffd166':'#1f3150',en>=1?'#2a0f14':'#8fa6c4');
        if(en<1){c.save();c.globalAlpha=.6;D.rr(c,276,610,98*en,4,2,'#ffd166');c.restore()}
        if(txt)D.tx(c,txt,200,490,18,'#fff');if(A.t<4&&ph==='fight')D.tx(c,'怪物喘氣時點螢幕攻擊',200,520,15,'#dfeaf7');
        if(ph!=='fight'){c.save();c.fillStyle='#0a1222dd';c.fillRect(0,0,400,640);c.restore();const L=ph==='class'?CLS:loot,yy=ph==='class'?220:240,hh=ph==='class'?170:150;
          D.tx(c,ph==='class'?'選擇你的職業':'戰利品：挑一件',200,yy-30,21,'#ffe6a8');
          L.forEach((q,i)=>{const x=20+i*125;SP.card(c,x,yy,110,hh,q.c||'#ffe08a',{ah:64});SP.icon(c,q.ic,x+55,yy+36,40);D.tx(c,q.k,x+55,yy+86,17,'#2a0f14');D.tx(c,q.d.slice(0,8),x+55,yy+110,11,'#5a1a10');D.tx(c,q.d.slice(8),x+55,yy+126,11,'#5a1a10')})}
      }});
    return{destroy:A.stop,_s:()=>({st,side,tm,k,hp}),giftAt:[4,10],gift(){if(A.done)return'';en=1;hp=Math.min(mhp,hp+3);return'必殺充滿，還回 3 格血'}};
  }};

