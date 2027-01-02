/* ---------- 壁壘射手的補給卡、陷阱和塔、分路線、頭目變化、威脅等級 ----------
   CD 補給卡（need＝最久要撐過幾晚才會出現）；CB 組合；BD 可以蓋的東西；ND 每晚可選的地點；BS 頭目；TR 威脅（一級加一條，會累加）。
   26v4 的 start 用 CVK.make(ms.kit,ctx) 掛上；天台畫面在 26vc3。沒有 kit（舊的單場模式）就完全不作用。 */
const CVK=(()=>{const {T}=XK,{add,glow,bar,card}=BK,R=Math.random;
  const CD={cov:['木板和釘子','掩體修好六成',0,'box'],med:['急救包','全員回 45% 體力',0,'med'],atk:['穿甲彈','傷害多 9%，可重複',0,'amm'],rl:['彈匣改造','裝彈快 10%，可重複',0,'mag'],new:['無線電','找一位新射手',0,'rad'],c:['物資箱','拿 60 零件',0,'box'],steel:['鋼材車','拿 90 鋼材',0,'box'],
    fire:['燃燒彈','打中會著火',0,'amm'],mag:['大彈匣','子彈多三成',0,'mag'],crit:['瞄準鏡','打弱點傷害多四成',0,'mag'],fix:['修補匠','每打倒一台修一點掩體',1,'box'],ice:['冷凍彈','打中會走得慢',2,'amm'],
    pen:['破盾鑽頭','打盾牌傷害三倍',2,'amm'],near:['近戰教範','近距離傷害多 35%',3,'mag'],far:['遠射教範','遠距離傷害多 35%',3,'mag'],leech:['戰地包紮','打倒敵人回一點血',4,'med'],shock:['導電彈','電流會跳到旁邊兩台',4,'amm'],
    eng:['工程師','塔的威力多五成',5,'rad'],trap:['陷阱專家','陷阱威力多六成',5,'rad'],relay:['默契手勢','接力條漲快三成',6,'rad'],first:['先發制人','開場 12 秒傷害多五成',6,'mag'],brk:['打斷高手','紅圈更容易打斷',7,'mag'],
    swap:['換手快攻','換人後 3 秒傷害多四成',7,'mag'],smoke:['煙幕彈','大招傷害少三成',8,'box'],calm:['沉住氣','躲滿一秒，下一槍兩倍',8,'mag'],multi:['雙管改造','兩成機率多射一次',9,'amm'],stun:['震撼彈','打倒敵人會震暈旁邊',10,'amm'],
    bounty:['回收隊','零件和鋼材多四成',10,'box'],thorn:['刺網掩體','爆蛛撞上傷害減半',11,'box'],berserk:['背水一戰','掩體三成以下傷害多六成',12,'amm'],spare:['備用血漿','每晚第一個倒下的人會站起來',13,'med']};
  const CB=[['fire','ice','蒸汽爆炸','又燒又凍的敵人會爆開'],['ice','shock','超導','電流多跳三台'],['fire','trap','火海','地雷炸完留下火海'],['crit','far','一擊必殺','遠處打弱點再多六成'],['leech','fix','生生不息','兩邊回復都加倍'],['eng','shock','電塔','機槍塔也會放電'],['swap','relay','車輪戰','換人時接力條多漲一格'],['stun','brk','鎮暴隊','打斷後全場停一秒']];
  const BD={mine:['地雷','敵人踩到會炸，每波自動補',40,0],glue:['黏膠','走過去會變很慢',35,1],gun:['機槍塔','自動打最近的敵人',60,2],wire:['電網','走過去一直受傷',50,4],fixr:['修理站','慢慢修掩體',70,6],bait:['假人','幫忙吸引子彈',55,8],mort:['迫擊砲','每 5 秒轟最多敵人的地方',90,10]};
  const SL=[[-.62,.36],[.62,.36],[-.5,.66],[.5,.66]];
  const ND={st:['街口','沒有特別的狀況',0,'#8ab0ff'],ho:['廢棄醫院','爆蛛很多。贏了全員回四成血',0,'#ff8aa0',['sp','sp','sp']],ar:['軍火庫','盾兵很多。贏了多挑一張補給',1,'#ffb84a',['sh','sh','tr']],mk:['黑市','敵人比較快。零件和鋼材加倍',2,'#ffd86a'],to:['訊號塔','狙擊架很多。贏了拿 80 鋼材',3,'#7ae0ff',['sn','sn','dr']],bu:['地下碉堡','伸手不見五指。贏了掩體修好一半',4,'#a08aff'],ne:['機器巢穴','敵人血厚三成。贏了挑兩張補給',6,'#ff6a5a']};
  const BS=[['鋼角巨像','打掉手臂，它就少一招',''],['蜂巢巨像','會一直放出無人機，先清小的','hive'],['疾風巨像','紅圈縮得很快，躲要快','fast'],['堡壘巨像','手臂還在的時候，身體很硬','armor'],['自爆巨像','血剩一半會把爆蛛全放出來','bomb'],['雙生巨像','倒下之後會再站起來一次','twice']];
  const TR=['爆蛛三隻一組','盾兵打完會再舉一次盾','紅圈縮得更快','補給只剩兩張可選','頭目會帶護衛','每三晚起一次大霧','掩體不會自己修','敵人倒下會往前丟一顆彈'];
  const make=(K,x)=>{const has=k=>(K.cd||[]).includes(k),cb=CB.map(q=>has(q[0])&&has(q[1])),th=K.th|0,nd=ND[K.nd]||ND.st,N=K.nd,bs=BS[K.bs|0],B=(K.bd||[]).map((b,i)=>b?{k:b[0],lv:b[1],i,x:SL[i][0],z:SL[i][1],cd:1,on:1}:null).filter(Boolean),eng=has('eng')?1.5:1,tp=has('trap')?1.6:1;let t=0,sw=0,hide=0,calm=0,spare=has('spare'),xd=Math.max(0,K.d-2),seas=[],arcs=[],puffs=[],frz=0;
    const fogN=th>5&&K.d%3===1,dark=N==='bu'||fogN,W={mag:has('mag')?1.3:1,tot:N==='ne'?.9:1,hp:(N==='ne'?1.3:1)*(1+.08*xd+.006*xd*xd+.08*th),atk:1+.1*xd+.008*xd*xd+.08*th,cap:Math.min(5,Math.floor(K.d/4)),sp:N==='mk'?1.35:1,bs,dark,
      pool(p){if(nd[4])p.push(...nd[4],...nd[4])},
      list(L){if(th>0){const o=[];L.forEach(k=>{o.push(k);if(k==='sp')o.push('sp','sp')});return o}return L},
      spawn(e){e.sp*=W.sp;if(e.B){if(bs[2]==='fast')e.fast=1;if(bs[2]==='twice')e.twice=1}},
      boss(){if(th>4)['sh','sh','sn'].forEach((k,i)=>x.spawn(k,(i-1)*.7,.3))},
      hvT:e=>(e.fast?.62:1)*(th>2?.82:1),
      brk:()=>has('brk')?.55:1,
      broke(){if(cb[7])frz=1},
      mul(q,o,d0){const e=q.e;let m=1;if(o.kit)return 1;if(e.shp>0&&has('pen'))m*=3;if(d0===0&&has('near'))m*=1.35;if(d0===2&&has('far'))m*=1.35;if(o.crit&&has('crit'))m*=1.4*(d0===2&&cb[3]?1.6:1);if(has('first')&&t<12)m*=1.5;if(sw>0&&has('swap'))m*=1.4;if(has('berserk')&&x.cov<.3)m*=1.6;if(calm){m*=2}if(e.B&&bs[2]==='armor'&&!q.p&&e.parts.some(p=>p.hp>0))m*=.35;return m},
      shot(){if(calm)calm=calm>0?-1:0;if(has('multi')&&R()<.2)return 1;return 0},
      hit(q,d,o){const e=q.e;if(o.kit||!(d>0))return;if(has('fire'))e.fr=Math.min(4,(e.fr||0)+.8),e.frd=Math.max(e.frd||0,x.mul*16);if(has('ice'))e.ic=2;if(cb[0]&&e.fr>1.5&&e.ic>0&&!(e.stc>t)){e.stc=t+3;const[a,b,s]=x.pos(e);x.boom(a,b-s*.5,.9,'#d8f4ff');W.area(a,b-s*.5,80,90*x.mul,e)}
        if(has('shock')&&!(W.zc>t)){W.zc=t+.35;W.zap(e,d*.45,2+(cb[1]?3:0))}},
      zap(e,d,n){const[a,b,s]=x.pos(e),L=x.es.filter(z=>z!==e&&!z.dead&&z.in>.6).map(z=>[z,hyp(x.pos(z)[0]-a,x.pos(z)[1]-b)]).filter(z=>z[1]<130).sort((p,q)=>p[1]-q[1]).slice(0,n);let px=a,py=b-s*.5;L.forEach(([z])=>{const[p,q,r]=x.pos(z);arcs.push([px,py,p,q-r*.5,.18]);px=p;py=q-r*.5;x.dmg(x.parts(z)[0],Math.max(d,6*x.mul),p,q-r*.5,{kit:1,area:1})})},
      area(a,b,r,d,no){x.es.slice().forEach(z=>{if(z===no||z.dead)return;const q=x.parts(z)[0];if(hyp(q.x-a,q.y-b)<r+q.r)x.dmg(q,d,q.x,q.y,{kit:1,area:1,big:1})})},
      kill(e,a,b){const k2=cb[4]?2:1;if(has('fix'))x.fix(.006*k2);if(has('leech'))x.heal(.008*k2);if(has('stun'))x.es.forEach(z=>{if(z!==e&&!z.dead&&!z.B&&hyp(x.pos(z)[0]-a,x.pos(z)[1]-b)<100)z.stg=Math.max(z.stg,1.1)});if(th>7&&!e.B&&!e.bomb&&R()<.5)x.foeShot(a,b,8);
        if(e.B&&e.twice&&!e.re){e.re=1;e.dead=0;e.hp=e.h*.5;e.stg=2.5;e.parts.forEach(p=>p.hp=p.h*.6);x.say('它又站起來了！','#ff9a8a');return true}return false},
      shield(e){if(th>1&&!e.sh2){e.sh2=1;e.reS=t+4}},
      rel:()=>has('relay')?1.3:1,
      swap(){sw=3;if(cb[6])x.bg(.06)},
      hurt(d,hv,e){if(hv&&has('smoke'))d*=.7;if(e&&e.bomb&&has('thorn'))d*=.5;if(!hv&&B.some(b=>b.k==='bait'&&b.on)&&R()<.25+.1*B.filter(b=>b.k==='bait').reduce((a,b)=>a+b.lv,0))return 0;return d},
      revive(m){if(!spare)return false;spare=false;m.hp=.4;x.say('血漿救回一命','#8affa0');return true},
      update(dt,ds,hold){t+=dt;sw-=dt;frz-=dt;hide=hold?0:hide+dt;if(has('calm')&&hide>1)calm=1;arcs=arcs.filter(a=>(a[4]-=dt)>0);puffs=puffs.filter(a=>(a[3]-=dt)>0);
        for(const e of x.es){if(e.dead)continue;if(e.reS&&t>e.reS){e.reS=0;e.shp=e.sh*x.mul*.5;e.stg=0}if(frz>0)e.stg=Math.max(e.stg,.1);let sl=1;if(e.ic>0){e.ic-=dt;sl*=.6}
          if(e.fr>0){e.fr-=dt;e.ft=(e.ft||0)-dt;if(e.ft<=0){e.ft=.5;x.dmg(x.parts(e)[0],e.frd*.5*(e.B?1.5:1),0,-99,{kit:1,area:1})}}
          for(const s of seas)if(Math.abs(e.x-s.x)<.5&&Math.abs(e.z-s.z)<.14&&!e.fly)e.fr=Math.max(e.fr||0,.6),e.frd=Math.max(e.frd||0,24*x.mul);
          for(const b of B){const near=Math.abs(e.x-b.x)<.55&&Math.abs(e.z-b.z)<.10;if(!near||e.fly||e.B)continue;if(b.k==='glue')sl*=.45-.08*b.lv;if(b.k==='wire'&&!(e.wt>t)){e.wt=t+.4;const[p,q,r]=x.pos(e);arcs.push([p-14,q,p+10,q-r*.5,.12]);x.dmg(x.parts(e)[0],(14+10*b.lv)*x.mul*tp,p,q,{kit:1,area:1})}if(b.k==='mine'&&b.on){b.on=0;b.cd=11-b.lv*2;const[p,q]=x.pos(b);x.boom(p,q-10,1.2,'#ffb03a');W.area(p,q-20,86,(120+70*b.lv)*x.mul*tp);if(cb[2])seas.push({x:b.x,z:b.z,l:6})}}
          e.slw=sl}seas=seas.filter(s=>(s.l-=dt)>0);
        if(bs[2]){const K2=x.es.find(e=>e.B&&!e.dead);if(K2){if(bs[2]==='hive'){K2.hc=(K2.hc||3)-dt;if(K2.hc<=0&&x.es.length<8){K2.hc=5;[-.5,.5].forEach(q=>x.spawn('dr',K2.x+q,.3))}}if(bs[2]==='bomb'&&K2.hp<K2.h*.5&&!K2.bb){K2.bb=1;x.say('爆蛛全放出來了！','#ff9a5a');for(let i=0;i<5;i++)x.spawn('sp',-.8+i*.4,.15)}}}
        for(const b of B){if(b.k==='mine'){if(!b.on){b.cd-=dt;if(b.cd<=0)b.on=1}continue}b.cd-=dt;if(b.k==='fixr'){x.fix(dt*(.0022+.0016*b.lv)*eng);continue}if(b.cd>0)continue;
          if(b.k==='gun'){const L=x.es.filter(e=>!e.dead&&e.in>.8).sort((p,q)=>Math.abs(p.z-b.z)-Math.abs(q.z-b.z));const e=L[0];if(e){b.cd=.42;const[p,q,r]=x.pos(b),h=x.parts(e)[0];b.a=Math.atan2(h.y-q+r*.5,h.x-p);arcs.push([p,q-r*.45,h.x,h.y,.07,1]);x.dmg(h,(9+7*b.lv)*x.mul*eng,h.x,h.y,{kit:1});if(cb[5]&&R()<.25)W.zap(e,18*x.mul,3)}}
          if(b.k==='mort'){let bst=null,n=0;for(const e of x.es){if(e.dead||e.in<.8)continue;const[p,q]=x.pos(e),k=x.es.filter(z=>!z.dead&&hyp(x.pos(z)[0]-p,x.pos(z)[1]-q)<80).length+(e.B?2:0);if(k>n){n=k;bst=[p,q]}}if(bst){b.cd=5.4-b.lv*.5;x.boom(bst[0],bst[1]-20,1.3,'#ffd08a');W.area(bst[0],bst[1]-20,84,(110+60*b.lv)*x.mul*eng)}}}},
      /* 路上的東西，畫在敵人後面 */
      under(c,T0){seas.forEach(s=>{const[p,q,r]=x.pos(s);add(c,()=>{for(let i=0;i<5;i++)glow(c,p+(i-2)*r*.45,q-4-3*Math.sin(T0*9+i),r*.5,'#ff7a2a',.5*Math.min(1,s.l))})});B.forEach(b=>{const[p,q,s]=x.pos(b);build(c,b,p,q,s,T0,x.near?x.near():0)})},
      over(c,T0){arcs.forEach(a=>{c.lineWidth=a[5]?2:2.6;c.strokeStyle=a[5]?'#ffe9a0':'#9be7ff';c.beginPath();c.moveTo(a[0],a[1]);if(!a[5])for(let i=1;i<4;i++)c.lineTo(a[0]+(a[2]-a[0])*i/4+(R()-.5)*14,a[1]+(a[3]-a[1])*i/4+(R()-.5)*14);c.lineTo(a[2],a[3]);c.stroke()});
        for(const e of x.es){if(e.dead)continue;const[p,q,s]=x.pos(e);if(e.fr>0)add(c,()=>{for(let i=0;i<3;i++)glow(c,p+(i-1)*s*.16,q-s*.4-((T0*60+i*17)%(s*.5)),s*.16,'#ff8a2a',.7)});if(e.ic>0){c.globalAlpha=.28;c.fillStyle='#8ae0ff';c.beginPath();c.ellipse(p,q-s*.45,s*.36,s*.5,0,0,7);c.fill();c.globalAlpha=1}}
        if(dark){const[a,b]=x.aim(),g=c.createRadialGradient(a,b,46,a,b,fogN&&N!=='bu'?190:128),k=fogN&&N!=='bu'?'150,160,180':'3,4,14';g.addColorStop(0,`rgba(${k},0)`);g.addColorStop(1,`rgba(${k},${fogN&&N!=='bu'?.86:.93})`);c.fillStyle=g;c.fillRect(-20,60,440,x.H()-280)}}};
    return W};
  /* 陷阱和塔的樣子 */
  function build(c,b,x,y,s,t){const w=s*.5;BK.shadow(c,x,y+2,w*.8,w*.22,.6);c.lineWidth=2;c.strokeStyle='#14101c';const box=(X,Y,W,H,r,a,b2)=>{const g=c.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,a);g.addColorStop(1,b2);c.fillStyle=g;c.beginPath();c.roundRect(X,Y,W,H,r);c.fill();c.stroke()};
    if(b.k==='mine'){if(b.on===0){c.globalAlpha=.4;c.fillStyle='#120c10';c.beginPath();c.ellipse(x,y,w*.6,w*.18,0,0,7);c.fill();c.globalAlpha=1;return}box(x-w*.45,y-w*.22,w*.9,w*.28,5,'#8a94a8','#3e465a');c.fillStyle=Math.sin(t*7)>0?'#ff4a3a':'#7a1a14';c.beginPath();c.arc(x,y-w*.24,w*.12,0,7);c.fill();add(c,()=>glow(c,x,y-w*.24,w*.5,'#ff4a3a',.3+.3*Math.sin(t*7)))}
    else if(b.k==='glue'){c.fillStyle='#b8e04acc';c.beginPath();for(let i=0;i<=16;i++){const a=i/16*6.283,r=w*(1.25+.18*Math.sin(i*2.7));c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.28)}c.fill();c.fillStyle='#f0ffb0a0';c.beginPath();c.ellipse(x-w*.4,y-w*.08,w*.3,w*.06,-.1,0,7);c.fill()}
    else if(b.k==='wire'){[-1,1].forEach(q=>box(x+q*w*1.1-3,y-w*.8,6,w*.85,2,'#b0b8c8','#5a6274'));c.strokeStyle=Math.sin(t*30)>.3?'#e8fbff':'#5ac8ff';c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(x-w*1.1,y-w*(.2+k*.25));for(let i=1;i<8;i++)c.lineTo(x-w*1.1+w*2.2*i/8,y-w*(.2+k*.25)+(R()-.5)*6);c.lineTo(x+w*1.1,y-w*(.2+k*.25));c.stroke()}add(c,()=>glow(c,x,y-w*.4,w*1.3,'#3aa8ff',.3))}
    else if(b.k==='gun'){c.beginPath();[[-.5,0],[.5,0],[0,.12]].forEach(q=>{c.moveTo(x,y-w*.7);c.lineTo(x+q[0]*w,y+q[1]*w)});c.lineWidth=5;c.strokeStyle='#3a4258';c.stroke();c.save();c.translate(x,y-w*.85);c.rotate(b.a===undefined?-1.57:b.a);c.lineWidth=2;c.strokeStyle='#14101c';box(-w*.35,-w*.26,w*.7,w*.52,6,'#e8b84a','#8a5a14');box(w*.3,-w*.1,w*.7,w*.2,3,'#8a94a8','#3e465a');c.restore();for(let i=0;i<b.lv;i++){c.fillStyle='#ffe27a';c.beginPath();c.arc(x-8+i*8,y-w*.2,2.5,0,7);c.fill()}}
    else if(b.k==='fixr'){box(x-w*.6,y-w*.9,w*1.2,w*.9,6,'#5ad08a','#1e6a44');c.fillStyle='#fff';c.fillRect(x-w*.08,y-w*.72,w*.16,w*.54);c.fillRect(x-w*.27,y-w*.53,w*.54,w*.16);add(c,()=>glow(c,x,y-w*.5,w*(1+.3*Math.sin(t*3)),'#5affa0',.35))}
    else if(b.k==='bait'){box(x-3,y-w*.6,6,w*.6,1,'#a87a4a','#5a3a1a');box(x-w*.35,y-w*1.15,w*.7,w*.65,6,'#d8a060','#8a5a2a');c.fillStyle='#f0d8a8';c.beginPath();c.arc(x,y-w*1.4,w*.27,0,7);c.fill();c.stroke();c.lineWidth=2;c.strokeStyle='#e0403a';[.1,.22].forEach(r=>{c.beginPath();c.arc(x,y-w*.83,w*r,0,7);c.stroke()})}
    else if(b.k==='mort'){box(x-w*.6,y-w*.3,w*1.2,w*.32,4,'#6a7288','#343a4c');c.save();c.translate(x,y-w*.3);c.rotate(-.35*Math.sign(b.x||1));box(-w*.22,-w*.9,w*.44,w*.95,6,'#7a9a5a','#34482a');c.restore()}}
  /* 早上抽補給：先照解鎖，再排除已經有的（可重複的除外） */
  const RP=['cov','med','atk','rl','c','steel'];
  const deal=(ru,best,n,rare)=>{const P=Object.keys(CD).filter(k=>CD[k][2]<=best&&k!=='new'&&(RP.includes(k)||!(ru.cd||[]).includes(k))&&!(k==='cov'&&ru.cov>.9)&&!(k==='med'&&!ru.hp.some(h=>h<.9))&&!(rare&&RP.includes(k))),L=[];if(!rare&&ru.own.length<5&&(ru.d%2===1||ru.d>6))L.push('new');const q=shuffle(R,P.slice());
    /* 有機會湊成組合的牌排前面一點 */const w=k=>CB.some(z=>z[0]===k&&(ru.cd||[]).includes(z[1])||z[1]===k&&(ru.cd||[]).includes(z[0]))?1:0;if(R()<.5)q.sort((a,b)=>w(b)-w(a));while(L.length<n&&q.length)L.push(q.shift());while(L.length<n)L.push('c');return L};
  const routes=(ru,best)=>{const P=Object.keys(ND).filter(k=>ND[k][2]<=best&&k!==ru.nd);return shuffle(R,P).slice(0,3)};
  return{CD,CB,BD,SL,ND,BS,TR,RP,make,build,deal,routes}})();
