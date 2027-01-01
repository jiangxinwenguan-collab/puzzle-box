/* 11 彈球爆破 */
const blast={id:'blast',cat:'act',name:'彈球爆破',color:'#ff9fd2',desc:'左右拖動砲台，會自動往上射擊。球上的數字打到 0 會裂成兩顆小球，全部打爆就過關；被球砸到會扣一條命。開場先挑一條培養路線，打爆球集能量再挑強化卡，8 條路線練到第 3 級會進化。帶刺的掉落物會強迫砲台變大、增肥或生鏽，記得躲開。第 4 關起，清完場會出現頭目巨球。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><circle cx="30" cy="28" r="13" fill="#ff9fd2"/><text x="30" y="32" font-size="11" font-weight="700" text-anchor="middle" fill="#2a0f14">24</text><circle cx="54" cy="40" r="7" fill="#ffd166"/><rect x="30" y="56" width="18" height="9" rx="3" fill="#4cc9f0"/><path d="M39 52V44" stroke="#ffd166" stroke-width="3" stroke-dasharray="3 3"/>',
  start(n,el,ui){const XA={};const nE=AE(n);
    /* v24 工坊升級＋隕石種類（之字、治療、三裂） */const pk=k=>PK('blast',k);const LM=3+pk('lives');
    const r=rng(n*331+6);let cx=200,B=[],S=[],cd=0,lives=LM,inv=0,queue=[],laser=0,HT=[];
    /* 難度梯度 hard：前段升得快，後段慢慢升（第 10 關 .13、50 關 .32、200 關 .43、500 關 .46），管球的速度、同時在場的量、出球間隔、壞道具的比例 */const hard=.48*n/(n+25),spd=1+.6*hard;const cnt=Math.min(12,1+Math.floor(nE/5)),base=6+Math.min(nE,30)*1.6+Math.max(0,nE-30)*.7;
    for(let i=0;i<cnt;i++)queue.push({t:i*(4-2.2*hard),size:Math.min(4,1+Math.floor(r()*2)+Math.floor(nE/15)),hp:0,c:pick(r,['#ff9fd2','#ffd166','#4cc9f0','#8ac926','#b388ff','#f8961e'])});
    queue.forEach(q=>{q.hp=Math.round(base*q.size*(0.7+r()*0.6));const z=r();q.ty=n>=10&&z<.15?'zig':n>=20&&z<.27?'heal':n>=30&&z<.37?'tri':''});
    /* v21 企劃②：金屬護甲隕石（第 2 章起），要先打破護甲才會扣數字 */
    if(n>=10)queue.forEach(q=>{if(r()<.35)q.arm=Math.round(q.hp*.35)});
    const rad=s=>10+s*9,bh=s=>200+s*60;
    // v18：第3章起打爆大隕石會掉道具：三向散射、時間凍結
    let PW=[],spread=pk('spread')*4,frz=0;
    /* 培養路線：lv 每條路線的等級；en 目前能量、need(k) 第 k+1 張卡要的能量（前面給得快）；sz 體積、dm 每發傷害 */
    const lv={},mass=queue.reduce((a,q)=>a+(q.ty==='tri'?(Math.pow(3,q.size)-1)/2:Math.pow(2,q.size)-1),0),cards=Math.min(12,2+cnt,1+Math.ceil(mass/2)),need=k=>mass*.85*Math.pow(k/cards,1.5);
    let tm=0,en=0,got=0,ch=null,pt=0,re=pk('reroll'),big=0,fat=0,small=0,pow=0,rust=0,sh=0,shT=0,icT=10,air=9,wcd=0,sz=1,dm=1;
    const L=k=>lv[k]|0,stat=()=>{sz=clamp(Math.pow(.82,L('tiny'))*Math.pow(1.15,L('giant'))*Math.pow(.95,pk('slim'))*(1+.12*fat)*(big>0?1.7:1)*(small>0?.6:1),.35,2.4);
      dm=(1+.35*L('tiny')+.6*L('giant'))*(1+.12*pk('power'))*(1+.4*pk('needle')*Math.max(0,1-sz))*(big>0?1.3+.2*pk('bulk'):1)*(1+.06*fat)*(pow>0?2:1)*(laser>0?3:1);cx=clamp(cx,24*sz,400-24*sz)};
    const ask=()=>{const q=BLB.offer(lv);if(q.length){ch=q;pt=performance.now()}else got=99};
    const take=i=>{if(i==='r'){re--;ask();beep(520,.06);return}const q=ch[i];ch=null;got++;lv[q.k]=q.l;if(q.k==='guard'&&q.l===1)sh=1;inv=Math.max(inv,1);stat();const r=BLB.R[q.k];beep(784,.12,'sine',.06);if(q.l===3){beep(1175,.2,'sine',.06,.1);JOY.pop(`進化！${r.e}`,r.c,r.d[2].replace('進化：',''))}};
    const drop=(x,y,k)=>PW.push({x,y,vy:-140,vx:(Math.random()-.5)*60,k,bad:BLB.ITEM[k].bad,life:9});
    const eat={s(){spread=7;return'三向散射！'},f(){frz=3;return'時間凍結！'},small(){small=8;big=0;fat=Math.max(0,fat-1);return'縮小 8 秒！'},pow(){pow=6;return'火力兩倍 6 秒！'},
      big(){big=8*(1-.2*pk('digest'));small=0;if(L('giant')===3)sh=1;return'被迫變大！'},fat(){fat=Math.min(4,fat+1);return'增肥 12%，到過關為止'},rust(){rust=5;return'砲管生鏽，射速變慢'}};
    const hurt=(b,d)=>{if(b.arm>0){b.arm-=d;if(b.arm<=0){PX.burst(b.x,b.y,'#c9d2de',16,200,3);PX.txt(b.x,b.y-rad(b.size)-10,'破甲！','#c9d2de',16)}}else b.hp=Math.max(0,b.hp-d)};
    const goodK=()=>{const z=Math.random();return z<.35?'small':z<.6?'pow':z<.8?'s':'f'},badK=()=>{const z=Math.random();return z<.5?'big':z<.8?'fat':'rust'};
    /* 對照原作 Ball Blast：數字球、裂球、彈跳、頭目巨球 */let bossSp=n>=3?0:1;
    const CAP=11+Math.round(14*hard),wx=i=>clamp(cx+(i?1:-1)*(28*sz+14),10,390);const A=arena(el,{
      move(x,y,dx){if(!ch)cx=clamp(cx+dx*1.2,24*sz,400-24*sz)},
      /* v22 企劃③：連點兩下閃現衝刺（第 2 章起）：往點的方向瞬移，0.6 秒無敵，冷卻 2 秒 */
      down(x,y){if(ch){if(performance.now()-pt>350){const i=BLB.hit(x,y,ch.length,re);if(i!==-1)take(i)}return}if(n>=10&&A.t-(this.lt||-9)<.3&&A.t>=(this.dc||0)){const to=clamp(cx+(x<cx?-110:110),24*sz,400-24*sz);PX.burst(cx,600,'#9be7ff',14,200,3);cx=to;inv=Math.max(inv,.6);this.dc=A.t+2;PX.txt(cx,540,'閃現！','#9be7ff',18);beep(1400,0.08,'sine',0.05)}this.lt=A.t},
      update(dt){
        if(ch)return;if(!got){ask();if(ch)return}
        tm+=dt;inv=Math.max(0,inv-dt);
        /* 場上太擠就先不放下一顆；剛開場卡還少，放得更慢 */
        queue=queue.filter(q=>{if(tm>=q.t&&B.reduce((a,b)=>a+b.size,0)+q.size<=CAP-Math.max(0,8-got*2)){const L=Math.random()<0.5;B.push({x:L?-30:430,y:140,vx:L?70:-70,vy:0,size:q.size,hp:q.hp,mhp:q.hp,c:q.ty==='heal'?'#5ee07a':q.c,arm:q.arm||0,ty:q.ty});return false}return true});
        spread=Math.max(0,spread-dt);frz=Math.max(0,frz-dt);laser=Math.max(0,laser-dt);big=Math.max(0,big-dt);small=Math.max(0,small-dt);pow=Math.max(0,pow-dt);rust=Math.max(0,rust-dt);stat();
        if(L('guard')&&!sh&&(shT+=dt)>=[16,12,8][L('guard')-1]){sh=1;shT=0;beep(880,.08,'sine',.04)}
        if(L('frost')===3&&(icT-=dt)<=0){icT=10;frz=Math.max(frz,1.6);PX.ring(200,320,'#9be7ff',220)}
        if(n>=2&&(air-=dt)<=0){air=(9+Math.random()*5)*(1-.4*hard);const k=Math.random()<.55+.25*hard?badK():goodK();drop(40+Math.random()*320,-20,k)}
        const my=600-48*sz,shot=(dx,vx,d,o)=>S.push(Object.assign({x:cx+dx,y:my,vx,d:dm*d},o));
        if((cd-=dt)<=0){cd=.07*(1-.08*pk('rate'))*Math.pow(.82,L('rapid'))*(rust>0?1.8:1);const w=3*L('giant'),p=L('tiny')===3?1:0,b=L('giant')===3?1:0;
          if(L('rapid')===3){shot(-5*sz,0,.75,{w,p,b});shot(5*sz,0,.75,{w,p,b})}else shot(0,0,1,{w,p,b});
          if(spread>0){shot(0,-160,1,{});shot(0,160,1,{})}
          const f=L('fan');if(f){const d=[.3,.5,.5][f-1];for(const v of f===3?[-200,-100,100,200]:[-120,120])shot(0,v,d,{})}}
        const wg=L('wing');if(wg&&(wcd-=dt)<=0){wcd=.16;for(let i=0;i<Math.min(2,wg);i++)S.push({x:wx(i),y:552,vx:0,d:dm*(wg===3?1.1:.7),hm:wg===3})}
        for(const w of PW){if(w.y<585){w.vy+=300*dt;w.y=Math.min(585,w.y+w.vy*dt)}else w.life=Math.min(w.life,w.bad?3.5:2.5);w.life-=dt;w.x+=(w.vx||0)*dt;if(w.x<18||w.x>382){w.x=clamp(w.x,18,382);w.vx*=-1}
          if(w.y>600-45*sz&&Math.abs(w.x-cx)<16*sz+14){w.got=1;const s=eat[w.k]();stat();PX.txt(clamp(cx,90,310),510,s,w.bad?'#ff8a9a':'#7dffcf',20);if(w.bad)beep(196,.22,'sawtooth',.05);else beep(1175,0.12,'sine',0.06)}}
        PW=PW.filter(w=>!w.got&&w.life>0);
        for(const s of S){s.y-=700*dt;if(s.hm){let t=null,q=1e9;for(const b of B)if(b.hp>0&&b.y<s.y){const d=Math.abs(b.x-s.x);if(d<q){q=d;t=b}}if(t)s.vx=clamp((t.x-s.x)*5,-420,420)}s.x+=s.vx*dt;
          for(const b of B)if(b.hp>0&&b!==s.hit&&hyp(b.x-s.x,b.y-s.y)<rad(b.size)+(s.w||0)){hurt(b,s.d);if(L('frost'))b.slow=.7;if(s.b)for(const o of B)if(o!==b&&o.hp>0&&hyp(o.x-b.x,o.y-b.y)<rad(o.size)+rad(b.size)+30)hurt(o,s.d*.35);if(s.p){s.p=0;s.hit=b}else{s.y=-99;break}}}
        for(const h of HT){h.vy+=300*dt;h.y+=h.vy*dt;if(!h.got&&h.y>600-45*sz&&h.y<610&&Math.abs(h.x-cx)<14+16*sz){h.got=1;lives=Math.min(LM,lives+1);PX.txt(cx,520,'接到愛心 +1 命','#ff9fd2',18);beep(1046,0.12,'sine',0.06)}}
        HT=HT.filter(h=>!h.got&&h.y<660);
        S=S.filter(s=>s.y>-60&&s.x>-10&&s.x<410);
        const nb=[];
        for(const b of B){
          if(b.hp<=0){if(!b.boss&&!b.bs)en++;if(L('boom')){const l=L('boom'),q=[70,95,170][l-1]+rad(b.size),d=b.mhp*[.2,.35,.5][l-1];PX.ring(b.x,b.y,'#ff9a5a',q);for(const o of B)if(o!==b&&o.hp>0&&hyp(o.x-b.x,o.y-b.y)<q)hurt(o,d)}beep(300+b.size*80,0.08,'sine',0.05);PX.burst(b.x,b.y,b.c,8+b.size*4,170,3);if(b.size>=2&&lives<LM&&Math.random()<0.3+.08*pk('drop'))HT.push({x:b.x,y:b.y,vy:-120});else if(n>=2&&b.size>=2&&Math.random()<.3)drop(b.x,b.y,Math.random()<.45?badK():goodK());if(b.boss){JOY.pop('巨球裂開了！','#ff4d6d','三顆快速球');const h=Math.max(1,Math.ceil(b.mhp/5));[-1,0,1].forEach(d=>nb.push({x:b.x,y:b.y,vx:(d||.5)*150,vy:-300,size:3,hp:h,mhp:h,c:'#ff4d6d',bs:1}))}else if(b.size>1){const h=Math.max(1,Math.ceil(b.mhp/2.4));(b.ty==='tri'?[-1,0,1]:[-1,1]).forEach(d=>nb.push({x:b.x,y:b.y,vx:d*90,vy:-260,size:b.size-1,hp:h,mhp:h,c:b.c,bs:b.bs}))}continue}
          const R=rad(b.size);if(frz>0){nb.push(b);continue}
          if(b.ty==='zig'&&(b.zt=(b.zt||1.2)-dt)<=0){b.zt=1.2;b.vx*=-1}if(b.ty==='heal'&&(b.ht=(b.ht||3)-dt)<=0){b.ht=3;B.forEach(o=>{if(o!==b&&o.hp>0&&hyp(o.x-b.x,o.y-b.y)<120)o.hp=Math.min(o.mhp,o.hp+Math.ceil(o.mhp*.2))});PX.ring(b.x,b.y,'#7dff8a',120)}
          const bt=(b.slow=Math.max(0,(b.slow||0)-dt))>0?dt*spd*(1-[.14,.28,.4][L('frost')-1]):dt*spd;b.vy+=420*bt;b.x+=b.vx*bt;b.y+=b.vy*bt;
          if(b.y>600-R){b.y=600-R;b.vy=-Math.sqrt(2*420*bh(b.size))}
          if((b.x<R&&b.vx<0)||(b.x>400-R&&b.vx>0))if(b.y>R)b.vx*=-1;
          if(!inv&&Math.abs(b.x-cx)<R+16*sz&&b.y>600-20*sz-R){inv=1.5+.4*pk('shield');if(sh){sh=0;shT=0;PX.ring(cx,580,'#ff9fd2',60);PX.txt(cx,520,'護盾擋下！','#ff9fd2',18);beep(660,.15,'triangle',.06);if(L('guard')===3){PX.ring(cx,560,'#ff9fd2',260);for(const o of B)if(o.hp>0){hurt(o,Math.max(4,o.mhp*.2));o.vy=Math.min(o.vy,-260)}}}else{lives--;beep(120,0.3,'sine',0.07)}}
          nb.push(b)}
        B=nb;
        if(lives<=0)A.end(ui,false,0,'貼著球底下移動比較安全','砲台壞了');
        else if(!B.length&&!queue.length){if(!bossSp){bossSp=1;const h=Math.round(base*5);B.push({x:200,y:-40,vx:80,vy:0,size:5,hp:h,mhp:h,c:'#8c1a3a',boss:1,ty:''});JOY.pop('頭目巨球！','#ff4d6d','最後一顆，撐住！');beep(110,0.5,'sawtooth',0.06)}else{const ev=BLB.KS.filter(k=>lv[k]===3).map(k=>BLB.R[k].e);A.end(ui,true,Math.min(3,lives),`剩 ${lives} 條命${ev.length?`・練成${ev.join('、')}`:''}`)}}
        else if(got<cards&&en>=need(got))ask()
      },
      draw(c){const over=c=>{if(sh)BLB.shield(c,cx,sz,A.t);BLB.hud(c,{lv,sz,dmg:dm,full:got>=cards,en:got>=cards?1:(en-need(got-1))/(need(got)-need(got-1))});if(ch)BLB.panel(c,{pick:ch,first:!got,re})};if(GX10.on()){GX10.blast(c,A,{x:XA,B,S,HT,PW,laser,frz,spread,cx,inv,lives,LM,rad,sz,big,small,pow,rust,wg:Array.from({length:Math.min(2,L('wing'))},(_,i)=>wx(i)),ice:L('frost')});over(c);return}
        D.rr(c,0,0,400,640,0,'#0f1a2b');
        S.forEach(s=>{if(laser>0){D.rr(c,s.x-5,s.y-14,10,22,5,'#ff4d6d88');D.rr(c,s.x-2.5,s.y-12,5,18,2.5,'#fff')}else{D.rr(c,s.x-3,s.y-10,6,16,3,'#ffd16666');D.rr(c,s.x-1.5,s.y-8,3,12,1.5,'#fff3b0')}});
        HT.forEach(h=>{SP.glow(c,h.x,h.y,20,'#ff9fd2',.6);SP.heart(c,h.x,h.y,12,'#ff6f61')});if(laser>0)D.tx(c,`雷射 ${Math.ceil(laser)} 秒`,378,22,15,'#ff9fd2','right');
        PW.forEach(w=>BLB.item(c,w,A.t));
        if(frz>0){c.save();c.globalAlpha=.18;c.fillStyle='#9be7ff';c.fillRect(0,0,400,640);c.restore()}if(spread>0)D.tx(c,`散射 ${Math.ceil(spread)} 秒`,378,42,14,'#7dffcf','right');
        B.forEach(b=>{const R=rad(b.size);SP.shadow(c,b.x,600,R*.8*Math.max(.3,1-(600-b.y)/500),4,.4);D.ci(c,b.x,b.y,R,b.c);if(b.ty)D.tx(c,b.ty==='zig'?'之':b.ty==='heal'?'+':'三',b.x,b.y,Math.max(10,R*.7),'#fff');if(b.arm>0){c.lineWidth=5;c.strokeStyle='#c9d2de';c.beginPath();c.arc(b.x,b.y,R+2,0,7);c.stroke();for(let k=0;k<6;k++){const a=k*1.047;D.ci(c,b.x+Math.cos(a)*(R+2),b.y+Math.sin(a)*(R+2),2.4,'#6a7488')}}
          if(b.boss){SP.poly(c,[[b.x-26,b.y-R+6],[b.x-20,b.y-R-18],[b.x-8,b.y-R-2],[b.x,b.y-R-22],[b.x+8,b.y-R-2],[b.x+20,b.y-R-18],[b.x+26,b.y-R+6]],'#ffd166')}if(R>=19){[-1,1].forEach(s=>{D.ci(c,b.x+s*R*.3,b.y-R*.42,R*.16,'#ffffff');D.ci(c,b.x+s*R*.3,b.y-R*.38,R*.08,'#0a1222')})}
          c.save();c.font=`900 ${Math.max(12,R*0.75)}px -apple-system,system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#0a1222';c.strokeText(String(Math.ceil(b.hp)),b.x,b.y+R*(R>=19?.18:0));c.fillStyle='#fff';c.fillText(String(Math.ceil(b.hp)),b.x,b.y+R*(R>=19?.18:0));c.restore()});
        for(let i=0;i<Math.min(2,L('wing'));i++)D.rr(c,wx(i)-6,552,12,16,4,'#b388ff');
        if(!(inv&&Math.floor(A.t*16)%2)){c.save();c.translate(cx,602);c.scale(sz,sz);c.translate(-cx,-602);SP.shadow(c,cx,602,26,5,.5);D.rr(c,cx-24,586,48,14,6,'#2a3448');for(let k=0;k<5;k++)D.ci(c,cx-18+k*9,593,3.5,'#5d6b7d');D.rr(c,cx-18,570,36,20,9,'#4cc9f0');D.rr(c,cx-5,552,10,22,3,'#9be7ff');D.rr(c,cx-7,550,14,6,2,'#3d4a60');SP.glow(c,cx,548,14,'#fff3b0',.7);c.restore()}
        for(let i=0;i<LM;i++)SP.heart(c,22+i*20,22,8,i<lives?'#ff6f61':'#2c3f5c');
        if(A.t<3)D.tx(c,'左右拖動移動砲台',200,330,18,'#fff');over(c);
      }});
    return{_A:A,_s:()=>({B,cx,lives,HT,PW,rad,sz,pick:ch,lv,dm,en,fat,big}),_set:x=>{cx=clamp(x,24*sz,400-24*sz)},_pick:take,_drop:drop,destroy:A.stop,gift(){if(A.done)return'';laser=6;return'雷射砲：6 秒內威力三倍'}};
  }};
/* 12 背包戰鬥（v46 大改：111 種道具、45 道熔鑄配方、14 系 105 種流派、6 位英雄、36 種魔物、6 區故事） */
const BGK='puzzlebox.bag';
const bgLoad=()=>{let s={};try{s=JSON.parse(localStorage.getItem(BGK)||'{}')}catch(e){}if(typeof s!=='object'||!s||Array.isArray(s))s={};['seen','rec','bld','mon','story'].forEach(k=>{if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))s[k]={}});if(typeof s.hero!=='number')s.hero=-1;if(typeof s.best!=='number')s.best=-1;s.sewn=s.sewn>0?s.sewn|0:0;s.bagMax=s.bagMax>0?s.bagMax|0:0;return s};
const bgSave=s=>{try{localStorage.setItem(BGK,JSON.stringify(s))}catch(e){}};
/* 14 系（每系 2／4／6 件發動三段加成） */
const BTAG={火:{c:'#ff7a3c',w:'焰',on:'燃燒'},冰:{c:'#7fd8ff',w:'霜',on:'冰寒'},雷:{c:'#ffe14a',w:'雷',on:'感電'},毒:{c:'#8be04e',w:'毒',on:'中毒'},血:{c:'#ff4d6d',w:'血',on:'吸血'},聖:{c:'#fff1b0',w:'聖',on:'聖療'},暗:{c:'#a77bff',w:'影',on:'暴擊'},
  自然:{c:'#5ccf6a',w:'森',on:'再生'},機械:{c:'#c0c8d4',w:'機',on:'加速'},星:{c:'#b9a6ff',w:'星',on:'魔力'},獸:{c:'#d9a066',w:'獸',on:'寵物'},鋼:{c:'#9fb3c8',w:'鋼',on:'護甲'},風:{c:'#a6f0d8',w:'風',on:'閃避'},金:{c:'#ffd166',w:'金',on:'財富'}};
const BTK=Object.keys(BTAG);
const BTB={火:[[1,2,4],'帶火的道具每次命中多加 {v} 層燃燒'],冰:[[1,2,3],'帶冰的道具每次多加 {v} 層冰寒（10 層冰凍敵人 2 秒）'],雷:[[.1,.2,.35],'帶雷的道具感電機率 +{p}（追加一道閃電）'],毒:[[1,2,3],'帶毒的道具每次多加 {v} 層中毒'],
  血:[[.05,.1,.2],'帶血的道具吸血 +{p}'],聖:[[.2,.4,.8],'所有治療 +{p}，治療時也得到護盾'],暗:[[.08,.15,.25],'全體暴擊率 +{p}，暴擊傷害提高'],自然:[[.5,1,2],'每秒回復 {v} 生命'],機械:[[.06,.12,.2],'全部道具冷卻 -{p}'],
  星:[[.3,.7,1.5],'星爆傷害 +{p}'],獸:[[2,4,8],'寵物（獸系武器）傷害 +{v}'],鋼:[[1,2,4],'護甲 +{v}，每波開場護盾 +{s}'],風:[[.05,.1,.18],'閃避率 +{p}'],金:[[2,4,8],'每波多拿 {v} 金，還有存款利息']};
const btbText=(t,i)=>{const [v,s]=BTB[t],x=v[i];return s.replace('{v}',x).replace('{p}',Math.round(x*100)+'%').replace('{s}',[5,10,20][i])};
/* 流派名稱：單系 14 種＋雙系 91 種＝105 種 */
const BPURE={火:'燎原劍舞',冰:'永凍結界',雷:'萬雷天牢',毒:'百毒蠱宗',血:'血宴狂歡',聖:'聖堂不滅',暗:'影殺一閃',自然:'森羅萬象',機械:'齒輪狂潮',星:'觀星秘術',獸:'百獸同行',鋼:'鐵壁要塞',風:'疾風無影',金:'黃金帝國'};
const bBuildKey=(a,b)=>b?[a,b].sort((x,y)=>BTK.indexOf(x)-BTK.indexOf(y)).join('+'):a;
const bBuildName=k=>{const p=k.split('+');return p.length===1?BPURE[p[0]]+'流':BTAG[p[0]].w+BTAG[p[1]].w+'流'};
const BRES={火:'也附帶燃燒',冰:'也附帶冰寒',雷:'也有機率感電',毒:'也附帶中毒',血:'也能吸血',聖:'命中時回 1 血',暗:'暴擊率提高',自然:'每秒多回 0.5',機械:'冷卻再 -5%',星:'每次多 1 魔力',獸:'寵物傷害 +2',鋼:'護甲 +1',風:'閃避 +5%',金:'傷害隨金幣提高'};
const ALLBUILDS=(()=>{const a=BTK.map(t=>t);for(let i=0;i<BTK.length;i++)for(let j=i+1;j<BTK.length;j++)a.push(BTK[i]+'+'+BTK[j]);return a})();
/* 道具：s 圖示形狀、w×h 佔格、g 系別、R 稀有度(1-5)、c 主色、c2 副色；武器有 cd（秒）；l 小故事 */
const BITEMS=[
 {id:'wsw',n:'木劍',s:'sword',w:1,h:2,g:['鋼'],R:1,cd:1.3,dmg:4,c:'#d8c49a',c2:'#8a5a3a',l:'訓練場的老木劍，刻滿前輩們的名字。'},
 {id:'dag',n:'匕首',s:'dagger',w:1,h:1,g:['暗'],R:1,cd:.8,dmg:2,crit:.1,c:'#d8e2f0',c2:'#4a3a6a',l:'藏在靴子裡的小刀，專挑盔甲縫隙。'},
 {id:'bow',n:'短弓',s:'bow',w:1,h:2,g:['風'],R:1,cd:1,dmg:3,c:'#c0874a',c2:'#e8f1ff',l:'獵人村孩子的第一把弓，輕巧好拉。'},
 {id:'hax',n:'手斧',s:'axe',w:1,h:2,g:['獸'],R:1,cd:1.6,dmg:6,c:'#d8e2f0',c2:'#8a5a3a',l:'劈柴也劈魔物，樵夫說兩者差不多。'},
 {id:'wnd',n:'學徒魔杖',s:'wand',w:1,h:2,g:['星'],R:1,cd:1.4,dmg:3,star:2,c:'#b9a6ff',c2:'#7a4a8c',l:'魔法學院發的制式魔杖，偶爾會打噴嚏。'},
 {id:'sli',n:'投石索',s:'sling',w:1,h:1,g:['風'],R:1,cd:1.1,dmg:2,stun:.06,c:'#a0703f',c2:'#9aa4b4',l:'牧羊人趕狼用的，石頭打中額頭會暈。'},
 {id:'tor',n:'火把',s:'torch',w:1,h:2,g:['火'],R:1,cd:1.4,dmg:2,burn:2,c:'#ff7a3c',c2:'#8a5a3a',l:'洞窟探險必備，魔物最怕火。'},
 {id:'ici',n:'冰錐',s:'icicle',w:1,h:1,g:['冰'],R:1,cd:1.2,dmg:2,chill:2,c:'#bfefff',c2:'#5aa8d8',l:'永凍高原屋簷下掰來的冰柱，永遠不會融。'},
 {id:'hkn',n:'獵刀',s:'dagger',w:1,h:1,g:['血'],R:1,cd:1,dmg:3,ls:.1,c:'#f0d8d8',c2:'#8a2a3a',l:'刀身有一道血槽，砍越多越飢渴。'},
 {id:'vin',n:'荊棘藤鞭',s:'whip',w:1,h:2,g:['自然'],R:1,cd:1.5,dmg:3,regen:.3,c:'#5ccf6a',c2:'#2f7a3a',l:'會自己長刺的活藤蔓，餵它陽光就好。'},
 {id:'lsw',n:'長劍',s:'sword',w:1,h:3,g:['鋼'],R:2,cd:1.4,dmg:8,c:'#e8f1ff',c2:'#ffd166',l:'王國騎士團的標準佩劍，平衡感一流。'},
 {id:'ham',n:'戰鎚',s:'hammer',w:2,h:2,g:['鋼'],R:2,cd:2.2,dmg:12,stun:.15,c:'#9fb3c8',c2:'#8a5a3a',l:'矮人鍛造的大鎚，敲下去連地面都會晃。'},
 {id:'spr',n:'長槍',s:'spear',w:1,h:3,g:['風'],R:2,cd:1.5,dmg:7,pierce:1,c:'#e8f1ff',c2:'#ff5a6e',l:'槍尖穿得過最硬的鱗甲。'},
 {id:'scy',n:'鐮刀',s:'scythe',w:2,h:2,g:['暗','血'],R:2,cd:1.8,dmg:8,ls:.15,c:'#cfd6e6',c2:'#3a2a4a',l:'墓園管理員的農具，傳說能割下影子。'},
 {id:'xbw',n:'十字弩',s:'crossbow',w:2,h:1,g:['機械'],R:2,cd:1.6,dmg:9,c:'#8a5a3a',c2:'#9fb3c8',l:'上好弦就能發射，連小孩都打得準。'},
 {id:'stf',n:'法杖',s:'staff',w:1,h:3,g:['星'],R:2,cd:2,dmg:7,star:3,c:'#7a4a8c',c2:'#b9a6ff',l:'杖頂的水晶會吸收星光，夜裡特別亮。'},
 {id:'blg',n:'毒刺吹管',s:'blowgun',w:1,h:2,g:['毒'],R:2,cd:1.2,dmg:1,poison:2,c:'#a0703f',c2:'#8be04e',l:'沼澤部落的狩獵工具，一口氣一根刺。'},
 {id:'bel',n:'雷鈴',s:'bell',w:1,h:1,g:['雷'],R:2,cd:1.5,dmg:3,shock:.3,c:'#ffe14a',c2:'#c98a0a',l:'搖響時會落下小閃電，別在雨天玩。'},
 {id:'chw',n:'鐵鏈鞭',s:'whip',w:2,h:1,g:['血'],R:2,cd:1,dmg:2,hits:2,ls:.08,c:'#9aa4b4',c2:'#8a2a3a',l:'鏈節磨得發亮，一甩就是兩下。'},
 {id:'clw',n:'拳套',s:'claw',w:1,h:1,g:['獸'],R:2,cd:.7,dmg:2,c:'#c0874a',c2:'#e8f1ff',l:'仿照熊爪打造，出拳又快又兇。'},
 {id:'boo',n:'迴力鏢',s:'boomerang',w:1,h:1,g:['風'],R:2,cd:1.3,dmg:3,hits:2,c:'#c0874a',c2:'#ff5a6e',l:'丟出去打一下，飛回來再打一下。'},
 {id:'kni',n:'飛刀組',s:'knives',w:1,h:1,g:['暗','風'],R:2,cd:.9,dmg:1,hits:3,c:'#d8e2f0',c2:'#4a3a6a',l:'三把一組，馬戲團飛刀手的退休禮物。'},
 {id:'bmb',n:'炸彈',s:'bomb',w:1,h:1,g:['火','機械'],R:2,cd:6,dmg:9,burn:2,open:16,c:'#2b3550',c2:'#ff7a3c',l:'開打時先丟一顆，之後每 6 秒再一顆。'},
 {id:'mrn',n:'晨星錘',s:'mace',w:1,h:2,g:['聖'],R:2,cd:1.6,dmg:6,heal:1,c:'#fff1b0',c2:'#9fb3c8',l:'修道院守衛的武器，打人也替自己祈禱。'},
 {id:'wlf',n:'狼崽',s:'wolf',w:1,h:1,g:['獸'],R:2,cd:1.1,dmg:3,pet:1,c:'#9aa4b4',c2:'#e8f1ff',l:'在雪地撿到的小狼，咬人很痛但很黏你。'},
 {id:'frg',n:'毒蛙',s:'frog',w:1,h:1,g:['獸','毒'],R:2,cd:1.5,dmg:1,poison:2,pet:1,c:'#8be04e',c2:'#ff5a6e',l:'背上的花紋越鮮豔毒越強，別親牠。'},
 {id:'spo',n:'孢子球',s:'spore',w:1,h:1,g:['自然','毒'],R:2,cd:2,dmg:1,poison:3,c:'#c98ad8',c2:'#5ccf6a',l:'蘑菇林撿來的，一捏就噴出紫色粉霧。'},
 {id:'gun',n:'火槍',s:'gun',w:2,h:1,g:['機械','火'],R:3,cd:2,dmg:14,c:'#5a4030',c2:'#9fb3c8',l:'天空城的新發明，聲音大到魔物都會嚇一跳。'},
 {id:'tri',n:'三叉戟',s:'trident',w:1,h:3,g:['冰'],R:3,cd:1.6,dmg:8,chill:3,c:'#7fd8ff',c2:'#3a6a9a',l:'冰海漁夫的傳家寶，叉尖結著不化的霜。'},
 {id:'fla',n:'鏈錘',s:'flail',w:2,h:2,g:['鋼','雷'],R:3,cd:2,dmg:10,shock:.2,c:'#9fb3c8',c2:'#ffe14a',l:'鐵球裡封著雷鳥的羽毛，甩起來會劈啪響。'},
 {id:'bok',n:'魔導書',s:'book',w:2,h:2,g:['星','暗'],R:3,cd:2.5,dmg:4,hits:3,star:2,c:'#5a2a7a',c2:'#ffd166',l:'書頁自己會翻，念錯一個字就會反咬你。'},
 {id:'aba',n:'金算盤',s:'abacus',w:2,h:1,g:['金'],R:3,cd:1.5,dmg:2,gdmg:.2,c:'#8a5a3a',c2:'#ffd166',l:'商人公會的武器：你越有錢，它打越痛。'},
 {id:'hwk',n:'獵鷹',s:'bird',w:1,h:1,g:['獸','風'],R:3,cd:.9,dmg:3,crit:.12,pet:1,c:'#c0874a',c2:'#f0e0c0',l:'從高空俯衝，專啄魔物的眼睛。'},
 {id:'bug',n:'發條甲蟲',s:'bug',w:1,h:1,g:['機械','獸'],R:3,cd:1.2,dmg:4,pet:1,c:'#c0c8d4',c2:'#3ad0ff',l:'工匠的玩具，上緊發條就會一直撞。'},
 {id:'fai',n:'星光精靈',s:'fairy',w:1,h:1,g:['星','聖'],R:3,cd:2,heal:3,star:2,c:'#fff1b0',c2:'#b9a6ff',l:'住在背包角落的小精靈，會偷吃你的餅乾。'},
 {id:'drg',n:'小火龍',s:'dragon',w:2,h:2,g:['獸','火'],R:4,cd:1.8,dmg:8,burn:3,pet:1,c:'#ff7a3c',c2:'#ffd166',l:'從熔岩礦坑撿到的龍蛋孵出來的，脾氣很差。'},
 {id:'shd',n:'圓盾',s:'shield',w:2,h:2,g:['鋼'],R:1,arm:1,sh0:6,c:'#9fb3c8',c2:'#ffd166',l:'擋得住箭，也擋得住老闆的白眼。'},
 {id:'hel',n:'鐵盔',s:'helmet',w:1,h:1,g:['鋼'],R:1,arm:1,c:'#9fb3c8',c2:'#ff5a6e',l:'戴久了會悶，但總比腦袋開花好。'},
 {id:'lea',n:'皮甲',s:'armor',w:2,h:2,g:['獸'],R:2,arm:1,hp:10,c:'#a0703f',c2:'#6a4020',l:'用腐根狼的皮縫的，還有一點狼味。'},
 {id:'bts',n:'疾風靴',s:'boots',w:1,h:1,g:['風'],R:2,dodge:.08,c:'#a6f0d8',c2:'#6a4020',l:'鞋底縫著風精靈的羽毛，走路像在飄。'},
 {id:'pot',n:'治療藥水',s:'potion',w:1,h:1,g:['聖'],R:1,cd:5,heal:5,c:'#ff5a6e',c2:'#a0703f',l:'草莓口味，喝了傷口會冒泡泡。'},
 {id:'brd',n:'麵包',s:'bread',w:1,h:1,g:['自然'],R:1,regen:.5,c:'#e0a050',c2:'#fff1d0',l:'媽媽烤的，冒險一整天都不會餓。'},
 {id:'wht',n:'磨刀石',s:'whet',w:1,h:1,g:['鋼'],R:1,adj:{dmg:2},c:'#8fa6c4',c2:'#ffffff',l:'讓相鄰的武器每下多 2 傷害。'},
 {id:'gea',n:'齒輪',s:'gear',w:1,h:1,g:['機械'],R:1,adj:{cd:.12},c:'#c0c8d4',c2:'#7d8aa0',l:'卡在武器旁邊，讓它轉得更快。'},
 {id:'emb',n:'火種',s:'ember',w:1,h:1,g:['火'],R:1,adj:{tag:'火',burn:1},c:'#ff7a3c',c2:'#ffd166',l:'永不熄滅的小火苗，靠近的武器都會著火。'},
 {id:'cry',n:'冰晶',s:'crystal',w:1,h:1,g:['冰'],R:1,adj:{tag:'冰',chill:1},c:'#bfefff',c2:'#5aa8d8',l:'寒氣會凍住相鄰武器，讓它帶冰。'},
 {id:'ths',n:'雷石',s:'tstone',w:1,h:1,g:['雷'],R:2,adj:{tag:'雷',shock:.1},c:'#5a5a7a',c2:'#ffe14a',l:'被雷劈過九次的石頭，摸了會麻。'},
 {id:'psc',n:'毒囊',s:'sac',w:1,h:1,g:['毒'],R:1,adj:{tag:'毒',poison:1},c:'#8be04e',c2:'#3a6a2a',l:'毒蜘蛛的毒腺，相鄰武器沾了就帶毒。'},
 {id:'bfl',n:'血瓶',s:'flask',w:1,h:1,g:['血'],R:2,adj:{tag:'血',ls:.05},c:'#ff4d6d',c2:'#5a2030',l:'裝著不知道是誰的血，相鄰武器會吸血。'},
 {id:'hwt',n:'聖水',s:'flask',w:1,h:1,g:['聖'],R:2,cd:6,heal:4,cleanse:1,adj:{tag:'聖'},c:'#bfe8ff',c2:'#fff1b0',l:'修女祝福過的水，能洗掉身上的毒。'},
 {id:'cap',n:'暗影斗篷',s:'cape',w:2,h:1,g:['暗'],R:3,crit:.1,dodge:.05,c:'#3a2a5a',c2:'#a77bff',l:'披上就像融進影子裡。'},
 {id:'sed',n:'種子袋',s:'seed',w:1,h:1,g:['自然'],R:1,grow:1,c:'#a0703f',c2:'#5ccf6a',l:'每打完一波就發芽，讓相鄰武器越長越強。'},
 {id:'sts',n:'星砂',s:'jar',w:1,h:1,g:['星'],R:1,adj:{tag:'星',star:1},c:'#b9a6ff',c2:'#fff1b0',l:'流星碎屑，相鄰武器出手會累積魔力。'},
 {id:'pou',n:'錢袋',s:'pouch',w:1,h:1,g:['金'],R:1,gold:2,c:'#c0874a',c2:'#ffd166',l:'每波結束多給 2 金，奇怪怎麼越裝越多。'},
 {id:'lcc',n:'幸運金幣',s:'coin',w:1,h:1,g:['金'],R:2,crit:.05,gold:1,c:'#ffd166',c2:'#c98a0a',l:'正面是國王，反面也是國王。'},
 {id:'hgl',n:'沙漏',s:'hourglass',w:1,h:2,g:['機械','星'],R:3,haste:.08,c:'#c0874a',c2:'#fff1b0',l:'讓整個背包的時間走快一點點。'},
 {id:'lan',n:'提燈',s:'lantern',w:1,h:1,g:['聖','火'],R:2,adj:{tag:'火',burn:1},heal:0,regen:.2,c:'#ffd166',c2:'#5a4030',l:'墓窟裡唯一的光，相鄰武器會帶聖火。'},
 {id:'amu',n:'護身符',s:'amulet',w:1,h:1,g:['聖'],R:2,hp:15,c:'#ffd166',c2:'#ff5a6e',l:'奶奶縫的，生命上限 +15。'},
 {id:'drm',n:'戰鼓',s:'drum',w:2,h:1,g:['獸'],R:3,drum:8,c:'#c0874a',c2:'#ff5a6e',l:'每 8 秒咚一聲，所有武器馬上出手。'},
 {id:'ing',n:'鋼錠',s:'ingot',w:1,h:1,g:['鋼'],R:1,arm:1,c:'#9fb3c8',c2:'#5a6a7a',l:'鍛造用的好鋼，熔鑄的萬用材料。'},
 {id:'jer',n:'肉乾',s:'meat',w:1,h:1,g:['獸'],R:1,regen:.3,petd:1,c:'#a0503a',c2:'#f0d8c0',l:'寵物最愛的零食，所有寵物傷害 +1。'},
 {id:'fth',n:'羽毛',s:'feather',w:1,h:1,g:['風'],R:1,dodge:.03,adj:{tag:'風'},c:'#e8f1ff',c2:'#a6f0d8',l:'讓相鄰武器輕如鴻毛，也帶點風。'},
 {id:'gem',n:'寶石',s:'gem',w:1,h:1,g:['金','星'],R:2,gold:1,adj:{dmg:1},c:'#3ad0ff',c2:'#ffffff',l:'閃閃發亮，賣掉很值錢。'},
 {id:'skl',n:'骷髏頭',s:'skull',w:1,h:1,g:['暗'],R:2,exe:.5,c:'#f0e8d0',c2:'#3a2a4a',l:'敵人血量低於 30% 時，所有武器傷害 +50%。'},
 {id:'tot',n:'圖騰',s:'totem',w:1,h:2,g:['自然','獸'],R:3,regen:1,pethaste:.15,c:'#a0703f',c2:'#5ccf6a',l:'森林部落的守護柱，寵物出手變快。'},
 {id:'cir',n:'發條',s:'key',w:1,h:1,g:['機械'],R:2,haste:.05,c:'#c0874a',c2:'#ffd166',l:'把整個背包上緊發條，冷卻 -5%。'},
 /* ===== 熔鑄道具（只能合成得到） ===== */
 {id:'fsw',n:'焰紋劍',s:'sword',w:1,h:3,g:['鋼','火'],R:4,cd:1.3,dmg:10,burn:3,c:'#ff9a5c',c2:'#ff3c1e',fz:1,l:'劍身刻著火龍文，揮動時拖出火尾。'},
 {id:'isw',n:'霜牙劍',s:'sword',w:1,h:3,g:['鋼','冰'],R:4,cd:1.3,dmg:9,chill:3,c:'#bfefff',c2:'#3a8ad8',fz:1,l:'冰原狼王的牙磨成的劍。'},
 {id:'tbw',n:'雷鳴弓',s:'bow',w:1,h:2,g:['風','雷'],R:4,cd:.9,dmg:5,shock:.35,c:'#ffe14a',c2:'#5a5a9a',fz:1,l:'拉弦時天空會打雷。'},
 {id:'sdg',n:'蛇吻匕首',s:'dagger',w:1,h:1,g:['暗','毒'],R:4,cd:.7,dmg:3,poison:2,crit:.1,c:'#8be04e',c2:'#3a2a4a',fz:1,l:'刀尖滴著翠綠的毒液。'},
 {id:'bsc',n:'血月鐮',s:'scythe',w:2,h:2,g:['暗','血'],R:4,cd:1.6,dmg:12,ls:.25,c:'#ff4d6d',c2:'#2a0a1a',fz:1,l:'只在血月之夜才會發光的鐮刀。'},
 {id:'sst',n:'觀星杖',s:'staff',w:1,h:3,g:['星'],R:4,cd:1.8,dmg:10,star:5,c:'#5a3a9a',c2:'#fff1b0',fz:1,l:'杖頂嵌著一顆真正的小星星。'},
 {id:'fsh',n:'堡壘盾',s:'tshield',w:2,h:2,g:['鋼'],R:4,arm:3,sh0:15,thorns:3,c:'#7d8aa0',c2:'#ffd166',fz:1,l:'像一面城牆，打它的人會被反彈。'},
 {id:'ang',n:'天使之淚',s:'potion',w:1,h:1,g:['聖'],R:4,cd:4,heal:10,cleanse:1,c:'#fff1b0',c2:'#bfe8ff',fz:1,l:'一滴就能讓斷掉的骨頭接回去。'},
 {id:'gwf',n:'巨狼',s:'wolf',w:1,h:2,g:['獸'],R:4,cd:1,dmg:7,ls:.1,pet:1,c:'#6a7a8a',c2:'#e8f1ff',fz:1,l:'狼崽吃飽肉乾長大了，現在換牠保護你。'},
 {id:'fxb',n:'火焰弩',s:'crossbow',w:2,h:1,g:['機械','火'],R:4,cd:1.4,dmg:12,burn:3,c:'#ff7a3c',c2:'#5a4030',fz:1,l:'弩箭箭頭綁著火種。'},
 {id:'stri',n:'風暴三叉戟',s:'trident',w:1,h:3,g:['冰','雷'],R:4,cd:1.4,dmg:10,chill:3,shock:.3,c:'#3a6a9a',c2:'#ffe14a',fz:1,l:'海神的武器，一揮就是暴風雪加雷雨。'},
 {id:'pbk',n:'毒霧書',s:'book',w:2,h:2,g:['星','毒'],R:4,cd:2.2,dmg:3,hits:3,poison:2,star:2,c:'#3a6a2a',c2:'#8be04e',fz:1,l:'翻開就冒出毒霧，看書請戴口罩。'},
 {id:'tham',n:'雷神鎚',s:'hammer',w:2,h:2,g:['鋼','雷'],R:4,cd:2,dmg:16,stun:.2,shock:.3,c:'#ffe14a',c2:'#5a6a8a',fz:1,l:'敲下去會打雷，雷神本人也想要一把。'},
 {id:'hmc',n:'聖光戰鎚',s:'mace',w:1,h:2,g:['聖'],R:4,cd:1.4,dmg:9,heal:3,shield:3,c:'#fff1b0',c2:'#ffd166',fz:1,l:'每一擊都是一段祈禱。'},
 {id:'fdr',n:'炎龍',s:'dragon',w:2,h:2,g:['獸','火'],R:5,cd:1.5,dmg:14,burn:5,pet:1,c:'#ff3c1e',c2:'#ffd166',fz:1,l:'小火龍長大了，翅膀一拍就是火海。'},
 {id:'mhk',n:'機械獵鷹',s:'bird',w:1,h:1,g:['獸','機械','風'],R:4,cd:.6,dmg:4,crit:.15,pet:1,c:'#c0c8d4',c2:'#3ad0ff',fz:1,l:'裝上齒輪的獵鷹，永遠不會累。'},
 {id:'wsp',n:'疾風長槍',s:'spear',w:1,h:3,g:['風'],R:4,cd:1.1,dmg:8,pierce:1,dodge:.05,c:'#a6f0d8',c2:'#e8f1ff',fz:1,l:'刺出去的速度比風還快。'},
 {id:'tkb',n:'千刃',s:'knives',w:1,h:1,g:['暗','風'],R:4,cd:.8,dmg:2,hits:5,c:'#e8f1ff',c2:'#a77bff',fz:1,l:'磨利的飛刀一次丟出五把。'},
 {id:'ygs',n:'世界樹之杖',s:'staff',w:1,h:2,g:['自然'],R:4,cd:1.4,dmg:5,regen:1,heal:2,c:'#5ccf6a',c2:'#a0703f',fz:1,l:'從世界樹的枝條長出來的，還會開花。'},
 {id:'tsp',n:'劇毒孢子',s:'spore',w:1,h:1,g:['自然','毒','獸'],R:4,cd:1.5,dmg:1,poison:6,c:'#c98ad8',c2:'#8be04e',fz:1,l:'毒蛙住進孢子球裡，毒上加毒。'},
 {id:'gab',n:'黃金算盤',s:'abacus',w:2,h:1,g:['金'],R:4,cd:1.3,dmg:3,gdmg:.35,gold:3,c:'#ffd166',c2:'#ff5a6e',fz:1,l:'珠子是純金打的，撥一下就是一筆錢。'},
 {id:'thg',n:'時光沙漏',s:'hourglass',w:1,h:2,g:['機械','星'],R:4,haste:.15,c:'#b9a6ff',c2:'#fff1b0',fz:1,l:'沙子往上流，時間跟著亂掉。'},
 {id:'scp',n:'影之斗篷',s:'cape',w:2,h:1,g:['暗','風'],R:4,crit:.15,dodge:.12,c:'#1a1030',c2:'#a6f0d8',fz:1,l:'一陣風吹過，人就不見了。'},
 {id:'lbm',n:'熔岩炸彈',s:'bomb',w:1,h:1,g:['火','機械'],R:4,cd:5,dmg:14,burn:5,open:35,c:'#5a2010',c2:'#ff7a3c',fz:1,l:'裡面裝的是礦坑的岩漿。'},
 {id:'ibm',n:'冰封炸彈',s:'bomb',w:1,h:1,g:['冰','機械'],R:4,cd:5,dmg:8,chill:4,open:20,frz:3,c:'#3a6a9a',c2:'#bfefff',fz:1,l:'炸開的瞬間，整片空氣都結冰。'},
 {id:'vfg',n:'吸血獠牙',s:'dagger',w:1,h:1,g:['血'],R:4,cd:.8,dmg:5,ls:.3,c:'#ff4d6d',c2:'#f0e8d0',fz:1,l:'墓窟蝙蝠王的牙。'},
 {id:'wgl',n:'戰神拳套',s:'claw',w:1,h:1,g:['獸','鋼'],R:4,cd:.5,dmg:4,c:'#ffd166',c2:'#9fb3c8',fz:1,l:'一秒兩拳，拳拳到肉。'},
 {id:'tbo',n:'雷霆迴旋鏢',s:'boomerang',w:1,h:1,g:['風','雷'],R:4,cd:1.1,dmg:4,hits:2,shock:.3,c:'#ffe14a',c2:'#3a6a9a',fz:1,l:'回來的時候帶著閃電。'},
 {id:'phm',n:'聖騎士盔',s:'helmet',w:1,h:1,g:['鋼','聖'],R:4,arm:2,hp:20,regen:.5,c:'#ffd166',c2:'#fff1b0',fz:1,l:'戴上它，聽得到天使唱歌。'},
 {id:'wla',n:'野性皮甲',s:'armor',w:2,h:2,g:['獸','自然'],R:4,arm:2,hp:25,regen:.6,c:'#6a8a3a',c2:'#a0703f',fz:1,l:'苔蘚長在皮甲上，會自己修補傷口。'},
 {id:'acb',n:'星界法典',s:'book',w:2,h:2,g:['星','暗'],R:4,cd:2,dmg:6,hits:3,star:4,c:'#1a1050',c2:'#b9a6ff',fz:1,l:'記載著星星的真名。'},
 {id:'ctr',n:'發條炮台',s:'gun',w:2,h:1,g:['機械'],R:4,cd:1.3,dmg:16,c:'#7d8aa0',c2:'#ffd166',fz:1,l:'自動裝填、自動瞄準、自動抱怨。'},
 {id:'mfa',n:'月光精靈',s:'fairy',w:1,h:1,g:['星','聖'],R:4,cd:2,heal:5,shield:4,star:3,c:'#bfe8ff',c2:'#fff1b0',fz:1,l:'喝了聖水的精靈，翅膀變成月光色。'},
 {id:'phx',n:'鳳凰羽',s:'feather',w:1,h:1,g:['火','風','聖'],R:5,revive:.5,c:'#ff7a3c',c2:'#ffd166',fz:1,l:'倒下時燃起火焰，帶著一半生命復活（每場一次）。'},
 {id:'ish',n:'寒冰盾',s:'shield',w:2,h:2,g:['鋼','冰'],R:4,arm:2,sh0:10,fsh:2,c:'#bfefff',c2:'#3a8ad8',fz:1,l:'被打時把寒氣灌回去，敵人越打越慢。'},
 {id:'grl',n:'鮮血聖杯',s:'grail',w:1,h:1,g:['血','聖'],R:4,cd:5,heal:4,lsall:.1,c:'#ffd166',c2:'#ff4d6d',fz:1,l:'所有武器吸血 +10%。'},
 {id:'pdr',n:'毒龍',s:'dragon',w:2,h:2,g:['獸','毒'],R:5,cd:1.6,dmg:10,poison:4,pet:1,c:'#5a9a3a',c2:'#c98ad8',fz:1,l:'吞了毒囊的小龍，吐出來的是綠色的火。'},
 {id:'twin',n:'冰火雙生劍',s:'sword',w:1,h:3,g:['火','冰','鋼'],R:5,cd:1.1,dmg:16,burn:4,chill:4,c:'#ff7a3c',c2:'#7fd8ff',fz:2,steam:1,l:'冰與火在劍身互相追逐。燃燒與冰寒都 5 層以上時引發蒸汽爆裂。'},
 {id:'jud',n:'天罰之鎚',s:'hammer',w:2,h:2,g:['雷','聖','鋼'],R:5,cd:1.8,dmg:24,stun:.25,heal:5,shock:.3,c:'#fff1b0',c2:'#ffe14a',fz:2,l:'只會落在有罪之人頭上。'},
 {id:'ens',n:'永夜鐮',s:'scythe',w:2,h:2,g:['暗','血','風'],R:5,cd:1.3,dmg:18,ls:.3,crit:.2,c:'#2a0a2a',c2:'#ff4d6d',fz:2,l:'揮過的地方，連月光都被割斷。'},
 {id:'kbe',n:'萬獸之王',s:'dragon',w:2,h:2,g:['獸','火'],R:5,cd:1,dmg:18,burn:5,pet:1,c:'#ffd166',c2:'#ff3c1e',fz:2,l:'巨狼與炎龍結為兄弟，森林為牠們讓路。'},
 {id:'ssc',n:'星海權杖',s:'staff',w:1,h:3,g:['星','機械'],R:5,cd:1.2,dmg:14,star:8,c:'#1a1050',c2:'#fff1b0',fz:2,l:'杖頂是一整片轉動的星空。'},
 {id:'ufo',n:'不落要塞',s:'tshield',w:2,h:2,g:['鋼','冰'],R:5,arm:5,sh0:25,thorns:6,fsh:2,c:'#5a6a8a',c2:'#bfefff',fz:2,l:'千年沒被攻破過的城牆，縮小裝進了背包。'},
 {id:'gmt',n:'金山',s:'pouch',w:1,h:1,g:['金'],R:5,gold:6,cd:1.5,dmg:5,gdmg:.5,c:'#ffd166',c2:'#ff9a3c',fz:2,l:'一座裝在袋子裡的小金山，丟出去也很痛。'},
 {id:'plg',n:'疫病之書',s:'book',w:2,h:2,g:['毒','自然','星'],R:5,cd:1.8,dmg:2,hits:4,poison:4,c:'#2a4a1a',c2:'#c98ad8',fz:2,l:'寫著上古瘟疫的配方，請勿外借。'}
];
const BIX={};BITEMS.forEach(it=>{BIX[it.id]=it;it.price=[0,3,5,7,10,14][it.R]});
/* 熔鑄配方：把一件拖到另一件上 */
const BRCP=[['lsw','emb','fsw'],['lsw','cry','isw'],['bow','ths','tbw'],['dag','psc','sdg'],['scy','bfl','bsc'],['stf','sts','sst'],['shd','ing','fsh'],['pot','hwt','ang'],['wlf','jer','gwf'],['xbw','emb','fxb'],
 ['tri','ths','stri'],['bok','psc','pbk'],['ham','ths','tham'],['mrn','hwt','hmc'],['drg','jer','fdr'],['hwk','gea','mhk'],['spr','fth','wsp'],['kni','wht','tkb'],['vin','sed','ygs'],['spo','frg','tsp'],
 ['aba','lcc','gab'],['hgl','sts','thg'],['cap','fth','scp'],['bmb','emb','lbm'],['bmb','cry','ibm'],['hkn','bfl','vfg'],['clw','wht','wgl'],['boo','ths','tbo'],['hel','hwt','phm'],['lea','jer','wla'],
 ['bok','sts','acb'],['gun','gea','ctr'],['fai','hwt','mfa'],['fth','emb','phx'],['shd','cry','ish'],['bfl','hwt','grl'],['drg','psc','pdr'],
 ['fsw','isw','twin'],['tham','hmc','jud'],['bsc','scp','ens'],['gwf','fdr','kbe'],['sst','thg','ssc'],['fsh','ish','ufo'],['gab','pou','gmt'],['pbk','tsp','plg']];
const bRecipe=(a,b)=>BRCP.find(r=>(r[0]===a&&r[1]===b)||(r[0]===b&&r[1]===a));
/* 道具效果說明（自動從數值產生） */
function bItemLines(it,lv){const m=lv>1?(lv===2?1.8:3.2):1,L=[],P=x=>Math.round(x*100)+'%',V=x=>Math.round(x*m*10)/10;
  if(it.cd&&(it.dmg||it.poison))L.push(`每 ${+(it.cd*(lv>1?.9:1)).toFixed(2)} 秒攻擊${it.hits>1?` ${it.hits} 下`:''}，每下 ${V(it.dmg||0)} 傷害`);
  else if(it.cd&&it.heal)L.push(`每 ${it.cd} 秒發動一次`);
  if(it.open)L.push(`每波開打先炸 ${V(it.open)} 傷害`);
  if(it.burn)L.push(`燃燒 +${V(it.burn)} 層（每層每秒 1 傷害，會慢慢熄）`);
  if(it.chill)L.push(`冰寒 +${V(it.chill)} 層（敵人變慢，10 層冰凍 2 秒）`);
  if(it.frz)L.push(`開打時冰凍敵人 ${it.frz} 秒`);
  if(it.poison)L.push(`中毒 +${V(it.poison)} 層（每層每秒 0.5 傷害，不會消退）`);
  if(it.shock)L.push(`${P(it.shock)} 機率感電：追加一道閃電`);
  if(it.stun)L.push(`${P(it.stun)} 機率打暈敵人 1 秒`);
  if(it.ls)L.push(`吸血 ${P(it.ls)}`);if(it.crit)L.push(`暴擊率 +${P(it.crit)}`);if(it.pierce)L.push('無視敵人的骨盾和護甲');
  if(it.star)L.push(`每次出手 +${it.star} 魔力（滿 10 點放星爆）`);
  if(it.heal)L.push(`${it.dmg?'命中時':'每次'}回復 ${V(it.heal)} 生命`);if(it.shield)L.push(`得到 ${V(it.shield)} 護盾`);if(it.cleanse)L.push('洗掉身上的中毒和灼燒');
  if(it.arm)L.push(`護甲 +${V(it.arm)}（每次被打少扣 ${V(it.arm)}）`);if(it.sh0)L.push(`每波開場護盾 +${V(it.sh0)}`);if(it.thorns)L.push(`被打時反彈 ${V(it.thorns)} 傷害`);if(it.fsh)L.push(`被打時讓敵人冰寒 +${it.fsh}`);
  if(it.hp)L.push(`生命上限 +${V(it.hp)}`);if(it.dodge)L.push(`閃避率 +${P(it.dodge*m)}`);if(it.regen)L.push(`每秒回復 ${V(it.regen)} 生命`);
  if(it.gold)L.push(`每波結束多拿 ${V(it.gold)} 金`);if(it.gdmg)L.push(`每有 10 金幣，每下多 ${+(it.gdmg*10*m).toFixed(1)} 傷害`);
  if(it.haste)L.push(`整個背包冷卻 -${P(it.haste*m)}`);if(it.petd)L.push(`所有寵物傷害 +${V(it.petd)}`);if(it.pethaste)L.push(`寵物冷卻 -${P(it.pethaste)}`);if(it.lsall)L.push(`所有武器吸血 +${P(it.lsall)}`);
  if(it.drum)L.push(`每 ${it.drum} 秒讓所有武器立刻出手`);if(it.exe)L.push('敵人低於 30% 血時，全部武器傷害 +50%');if(it.revive)L.push('倒下時復活一次，回 50% 生命');if(it.grow)L.push('每打完一波，相鄰武器永久 +1 傷害（這一局）');if(it.steam)L.push('燃燒與冰寒都 ≥5 層：蒸汽爆裂，造成兩者總和 ×3 傷害');
  if(it.adj){const a=it.adj,q=[];if(a.dmg)q.push(`傷害 +${V(a.dmg)}`);if(a.cd)q.push(`冷卻 -${P(a.cd)}`);if(a.tag)q.push(`變成${a.tag}系`);if(a.burn)q.push(`燃燒 +${a.burn}`);if(a.chill)q.push(`冰寒 +${a.chill}`);if(a.poison)q.push(`中毒 +${a.poison}`);if(a.shock)q.push(`感電 +${P(a.shock)}`);if(a.ls)q.push(`吸血 +${P(a.ls)}`);if(a.star)q.push(`魔力 +${a.star}`);L.push('相鄰武器：'+q.join('、'))}
  if(it.pet)L.push('寵物：吃得到寵物加成');
  return L}
/* 英雄 */
const BHERO=[
 {n:'莉恩',t:'灰燼騎士',g:['火','鋼'],kit:['wsw','emb'],un:-1,col:['#c0392b','#9fb3c8','#ffd166'],hair:'#e8743b',hs:'short',hat:'helm',skin:'#f5c6a0',
  p:'帶火的武器燃燒 +1；每波開場護盾 +5',l:'灰燼城最後一名騎士。城被空洞吞掉那晚，她抱著燒紅的劍從火裡走出來，發誓要把光找回來。'},
 {n:'雪芙',t:'霜語法師',g:['冰','星'],kit:['wnd','cry'],un:-1,col:['#3a6ab0','#bfefff','#fff1b0'],hair:'#e8f4ff',hs:'long',hat:'witch',skin:'#fde0d0',
  p:'星爆只要 8 點魔力，星爆時冰凍敵人 1 秒',l:'在永凍高原長大的法師，聽得懂雪花說話。雪花告訴她：空洞的盡頭，有人在哭。'},
 {n:'卡爾',t:'影行者',g:['暗','毒'],kit:['dag','psc'],un:9,col:['#2a2a4a','#a77bff','#8be04e'],hair:'#2a2030',hs:'spike',hat:'hood',skin:'#e0b090',
  p:'暴擊率 +8%，暴擊時對方中毒 +1',l:'沉沒墓窟長大的小偷，偷過國王的皇冠，也偷過死神的鐮刀。這次他想偷回自己的影子。'},
 {n:'蘿娜',t:'林地獵人',g:['獸','風','自然'],kit:['bow','wlf'],un:24,col:['#3a7a3a','#c0874a','#a6f0d8'],hair:'#c0874a',hs:'pony',hat:'leaf',skin:'#e8b890',
  p:'寵物傷害 +2，每秒回 0.3 生命',l:'低語蘑菇林的守林人，身邊總跟著一群動物。森林開始枯萎後，她第一個走出了樹林。'},
 {n:'波特',t:'天空機工師',g:['機械','雷'],kit:['gea','bel'],un:44,col:['#8a5a3a','#c0c8d4','#ffe14a'],hair:'#5a3a2a',hs:'short',hat:'goggle',skin:'#f0c8a0',
  p:'全部冷卻 -8%，每波多拿 1 金',l:'雷鳴天空城的修理工，能把任何垃圾變成武器。他相信空洞是一台壞掉的大機器——只要找到螺絲就修得好。'},
 {n:'艾莉亞',t:'聖堂修女',g:['聖','血'],kit:['mrn','pot'],un:69,col:['#f0f0f8','#ffd166','#ff4d6d'],hair:'#ffe8a0',hs:'long',hat:'veil',skin:'#fde6d0',
  p:'治療量 +30%，生命上限 +10',l:'聖堂裡唯一沒被空洞帶走的人。她的禱告越來越少，戰鎚卻越揮越重。'}];
/* 6 大區域與 36 種魔物（每區 5 種＋首領） */
const BREG=[
 {n:'低語蘑菇林',sky:['#1e3a2a','#0c1a14'],gr:'#2a4a2a',fx:'spore',intro:'蘑菇林是你的第一站。這裡的樹會在夜裡低聲說話，最近它們說的全是同一句：「空洞醒了。」苔蘚和蘑菇被染黑，開始攻擊旅人。',boss:'林子最深處，那棵活了千年的樹王已經枯了一半。它的根伸進了空洞——它想把整片森林拖下去。'},
 {n:'沉沒墓窟',sky:['#1a1a30','#080812'],gr:'#2a2a3a',fx:'mote',intro:'穿過森林，地面塌成一座巨大的墓窟。這裡埋著古代熔鑄師的遺骨，空洞讓他們全都站了起來。',boss:'守墓人沒有名字，只有一把鑰匙。傳說那把鑰匙能打開通往地底的門。'},
 {n:'熔岩礦坑',sky:['#3a1a10','#120806'],gr:'#3a2018',fx:'ember',intro:'墓窟底下是矮人廢棄的熔岩礦坑。熔爐還在燒，可是燒的已經不是礦石。',boss:'熔心巨像是矮人造來守礦的。現在它的心臟裡，燒著一小塊空洞。'},
 {n:'永凍高原',sky:['#2a3a5a','#0e1424'],gr:'#c8dcef',fx:'snow',intro:'走出礦坑，迎面是一片永遠不會融化的雪原。空洞在這裡吞掉的是聲音——整片高原安靜得可怕。',boss:'白霜女妖曾是高原的守護者。她把自己凍起來，想擋住空洞，結果被困在冰裡一百年。'},
 {n:'雷鳴天空城',sky:['#2a2a5a','#10102a'],gr:'#5a6a8a',fx:'rain',intro:'高原盡頭有一條通往雲上的階梯。天空城的機器全都失控了，天上只剩下雷聲。',boss:'天穹機神是天空城的大腦。它算出了打敗空洞的方法——答案是：消滅所有會被空洞吞掉的東西。'},
 {n:'空洞深淵',sky:['#1a0a2a','#000000'],gr:'#1a0a2a',fx:'void',intro:'終於來到大地的裂縫。往下看，什麼都沒有——連「沒有」都被吞掉了。你背包裡的每件道具都在發抖。',boss:'空洞之心。它不是怪物，是一個太孤單、想把全世界抱進懷裡的東西。打敗它，或者……讓它不再孤單。'}];
const BABD={regen:'再生：每 5 秒回 6% 血',harden:'骨盾：每下傷害少 2',enrage:'狂暴：半血以下出手快 40%',petrify:'石化：每 6 秒凍住你一件武器 3 秒',burnYou:'灼燒：每秒燒你',poisonYou:'毒牙：每次攻擊讓你中毒',multi:'連擊：一次打兩下',dodge:'靈巧：15% 閃避',
  reflect:'反刺：反彈 15% 傷害',steal:'偷竊：每次攻擊偷 1 金',silence:'封印：每 7 秒讓你一件輔助道具失效 4 秒',cleanse:'淨化：每 7 秒清掉身上的燃燒中毒冰寒',lifesteal:'吸血：回復造成傷害的一半',shell:'硬殼：每 10 秒無敵 2 秒',curse:'詛咒：你的治療減半',split:'分裂：倒下後分裂出 35% 血的分身',summon:'召喚：每 9 秒得到護盾',frost:'霜咬：每 8 秒讓你的道具變慢 3 秒',drain:'破盾：攻擊會先打掉你一半護盾'};
const BMON=[
 [{n:'苔蘚史萊姆',b:'slime',c:['#5ccf6a','#2f7a3a','#d8ffb0'],ab:['regen'],o:{moss:1},l:'吸飽露水的苔蘚被空洞喚醒，到處吞東西。被打散也會慢慢黏回去。'},
  {n:'刺蘑菇人',b:'humanoid',c:['#f0d8b0','#d8302a','#fff'],ab:['reflect'],o:{head:'mush',arm:'none'},l:'頭頂的毒蘑菇長滿了刺，不小心碰到會扎手。'},
  {n:'腐根狼',b:'beast',c:['#6a4a3a','#3a2a20','#8be04e'],ab:['enrage'],o:{mane:1,moss:1},l:'身上長著樹根的狼，受傷越重越瘋狂。'},
  {n:'樹精弓手',b:'tree',c:['#7a5a3a','#5ccf6a','#ffd166'],ab:['multi'],o:{bow:1},l:'從樹幹裡長出手臂的樹精，一次射兩支荊棘箭。'},
  {n:'毒粉蛾',b:'bird',c:['#c98ad8','#5a3a6a','#ffd166'],ab:['poisonYou'],o:{moth:1},l:'翅膀上的鱗粉有毒，飛過的地方草都枯了。'},
  {n:'枯萎樹王',b:'tree',c:['#5a3a2a','#3a5a2a','#ff5a6e'],ab:['regen','summon'],o:{crown:1,big:1},boss:1,l:'森林最古老的樹，一半已經枯死，根伸進了空洞。'}],
 [{n:'骷髏戰士',b:'humanoid',c:['#f0e8d0','#7a7060','#ff5a3c'],ab:['harden'],o:{head:'skull',arm:'sword',shield:1},l:'古代熔鑄師的護衛，死了還在盡忠職守。'},
  {n:'提燈幽魂',b:'float',c:['#bfe8ff','#5a7aa0','#ffd166'],ab:['dodge'],o:{lantern:1},l:'提著燈在墓道裡飄，找不到回家的路。'},
  {n:'屍蠟巫師',b:'humanoid',c:['#d8d0a0','#4a2a5a','#8be04e'],ab:['curse'],o:{head:'hood',arm:'staff'},l:'用蠟燭把自己封起來的巫師，念的咒會讓傷口好不了。'},
  {n:'墓穴蜘蛛',b:'spider',c:['#3a2a3a','#8a2a3a','#ff5a6e'],ab:['poisonYou'],o:{},l:'在棺材之間結網，比人還大。'},
  {n:'骨翼蝠',b:'bird',c:['#4a3a4a','#f0e8d0','#ff3c3c'],ab:['lifesteal'],o:{bat:1},l:'翅膀只剩骨頭的蝙蝠，靠吸血維持飛行。'},
  {n:'無名守墓人',b:'humanoid',c:['#4a4a5a','#2a2030','#7fd8ff'],ab:['shell','summon'],o:{head:'helm',arm:'scythe',cape:1,crown:1,big:1},boss:1,l:'手上握著通往地底的鑰匙，誰都不知道他的名字。'}],
 [{n:'火蜥蜴',b:'beast',c:['#f8641e','#8a2a0a','#ffd166'],ab:['burnYou'],o:{spikes:1,lizard:1},l:'在熔岩裡游泳的蜥蜴，呼吸都帶火星。'},
  {n:'岩石魔像',b:'golem',c:['#7d8aa0','#4a5468','#ff9a3c'],ab:['petrify','harden'],o:{},l:'矮人造來搬礦的石頭人，現在只會把東西變成石頭。'},
  {n:'熔爐小鬼',b:'humanoid',c:['#ff5a3c','#3a1a10','#ffd166'],ab:['steal'],o:{head:'horn',arm:'club',small:1},l:'躲在熔爐裡的小鬼，最愛偷亮晶晶的金幣。'},
  {n:'炎蝠',b:'bird',c:['#ff7a3c','#5a1a0a','#ffe14a'],ab:['burnYou','multi'],o:{bat:1,fire:1},l:'翅膀燒著火的蝙蝠，成群出沒。'},
  {n:'礦坑地精',b:'humanoid',c:['#7ab05a','#5a4030','#ffd166'],ab:['silence'],o:{head:'goggle',arm:'drill',small:1},l:'拿著鑽頭的地精，會把你的道具卡住。'},
  {n:'熔心巨像',b:'golem',c:['#3a2a2a','#1a1010','#ff5a1e'],ab:['burnYou','shell'],o:{lava:1,crown:1,big:1},boss:1,l:'矮人的守礦巨像，心臟燒著一小塊空洞。'}],
 [{n:'霜狼',b:'beast',c:['#e8f4ff','#8aa8c8','#3ad0ff'],ab:['frost'],o:{mane:1},l:'在雪原上無聲奔跑的狼，咬一口會凍住。'},
  {n:'雪怪',b:'golem',c:['#f0f4ff','#a8b8d0','#3a6ab0'],ab:['enrage','regen'],o:{fur:1},l:'毛茸茸的大個子，生氣的時候會把雪球捏成冰塊。'},
  {n:'冰晶精靈',b:'float',c:['#bfefff','#3a8ad8','#ffffff'],ab:['reflect'],o:{crystal:1},l:'冰晶組成的小精靈，打它會被碎冰彈到。'},
  {n:'冰原巨人',b:'humanoid',c:['#9ab8d8','#3a5a8a','#bfefff'],ab:['harden','multi'],o:{head:'horn',arm:'club',big:0},l:'披著冰甲的巨人，一次揮兩下冰棍。'},
  {n:'霜鷹',b:'bird',c:['#e8f4ff','#5a7aa0','#3ad0ff'],ab:['frost','dodge'],o:{},l:'翅膀一拍就是一陣暴風雪。'},
  {n:'白霜女妖',b:'float',c:['#f0f8ff','#7fb8e8','#3ad0ff'],ab:['frost','cleanse'],o:{lady:1,crown:1,big:1},boss:1,l:'把自己凍起來擋住空洞的守護者，被困在冰裡一百年。'}],
 [{n:'發條士兵',b:'humanoid',c:['#c0c8d4','#8a5a3a','#ffd166'],ab:['harden','multi'],o:{head:'helm',arm:'sword',key:1},l:'背上插著發條鑰匙，轉完就會一直打。'},
  {n:'雷鷹',b:'bird',c:['#ffe14a','#5a5a9a','#ffffff'],ab:['silence','multi'],o:{bolt:1},l:'在雷雲裡築巢的老鷹，叫一聲就打雷。'},
  {n:'風暴元素',b:'float',c:['#a6c0ff','#4a5a9a','#ffe14a'],ab:['dodge','summon'],o:{storm:1},l:'一團會思考的雷雨雲。'},
  {n:'機關蜘蛛',b:'spider',c:['#9fb3c8','#5a6a7a','#3ad0ff'],ab:['drain'],o:{metal:1},l:'天空城的維修機器人，現在專拆冒險者的盾。'},
  {n:'天空海盜',b:'humanoid',c:['#e0b090','#8a2a3a','#ffd166'],ab:['steal','dodge'],o:{head:'pirate',arm:'sword',cape:1},l:'駕著飛船搶劫的海盜，只認得金幣。'},
  {n:'天穹機神',b:'golem',c:['#ffd166','#7d8aa0','#3ad0ff'],ab:['shell','silence','multi'],o:{gold:1,crown:1,big:1},boss:1,l:'天空城的大腦，算出的答案是「消滅一切」。'}],
 [{n:'虛空觸手',b:'eye',c:['#5a2a7a','#2a0a3a','#ff5aff'],ab:['lifesteal'],o:{},l:'從裂縫伸出來的觸手，抓到什麼吞什麼。'},
  {n:'影子分身',b:'humanoid',c:['#2a2040','#100820','#a77bff'],ab:['split'],o:{head:'hood',arm:'sword',shadow:1},l:'你自己的影子。它記得你所有招式。'},
  {n:'深淵眼魔',b:'eye',c:['#3a1a4a','#1a0a2a','#ffd166'],ab:['curse','petrify'],o:{multi:1},l:'被它看一眼，治療就會失效。'},
  {n:'墮落騎士',b:'humanoid',c:['#3a3a4a','#1a1020','#ff3c5a'],ab:['harden','enrage'],o:{head:'helm',arm:'sword',cape:1,shield:1},l:'曾經的英雄，背包被空洞吞掉之後就變成這樣。'},
  {n:'噬光者',b:'slime',c:['#1a0a2a','#5a2a7a','#ff5aff'],ab:['drain','cleanse'],o:{void:1},l:'一團吃光的黑色黏液，連護盾的光都吃。'},
  {n:'空洞之心',b:'eye',c:['#100818','#5a1a7a','#ff3cff'],ab:['shell','summon','curse'],o:{crown:1,big:1,multi:1},boss:1,l:'太孤單的東西，想把全世界抱進懷裡。'}]];
const BCHAP=['腐葉小徑','蘑菇圈','低語之泉','藤蔓迷宮','枯樹王座','墓園大門','燭火長廊','骨堂','蜘蛛巢','守墓人之間','礦坑入口','岩漿河','鐵軌深處','熔爐大廳','巨像之心','雪原邊境','冰柱森林','暴風雪','冰封湖','霜之王座','雲梯','齒輪廣場','雷雲港','機械塔','天穹之頂','裂縫邊緣','無光之地','記憶殘骸','虛無之海','空洞之心'];
