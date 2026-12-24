/* ===== v20 棋子與盤面質感：全域漸層（不用濾鏡），讓格子、牆、方塊、寶石都有立體光澤 ===== */
(()=>{
  const sh=(f,k)=>shade(f,k);
  const lg=(id,stops,v=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="${v?1:1}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;
  const rg=(id,stops,cx=.35,cy=.3)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  let d='';
  /* 金屬邊與三種分館的空格 */
  d+=lg('vRim',[[0,'#fff3c0'],[.45,'#d9a441'],[.55,'#8a5a14'],[1,'#f2c862']]);
  d+=lg('vTileO',[[0,'#2c3a78'],[.5,'#1a2456'],[1,'#0e1438']]);
  d+=lg('vTileC',[[0,'#6a7486'],[.12,'#4a5264'],[.88,'#333a48'],[1,'#22262f']]);
  d+=lg('vTileA',[[0,'#7a4a24'],[.5,'#5a3418'],[1,'#3a200c']]);
  d+=lg('vWall',[[0,'#8a7a9a'],[.15,'#5a4a6a'],[1,'#2e2440']]);
  d+=lg('vSlot',[[0,'#050812'],[.7,'#141c33'],[1,'#26324f']]);
  d+=lg('vMine',[[0,'#8fb4ff'],[.18,'#5677c4'],[.82,'#2f4684'],[1,'#1e2c5a']]);
  /* 主色：亮面→本色→暗面 */
  const C=[...COLORS,'#ff8fb0','#ff3b3b','#5ee07a','#3ad0ff','#ffd447','#ff5a6e','#b06bff','#8c7338','#4c6f15','#2a6f84'];
  C.forEach(c=>{d+=lg('vc'+c.slice(1),[[0,sh(c,.5)],[.42,c],[1,sh(c,-.35)]]);d+=rg('vr'+c.slice(1),[[0,sh(c,.65)],[.45,c],[1,sh(c,-.4)]])});
  const host=document.getElementById('fEmb').closest('svg');host.insertAdjacentHTML('beforeend','<defs>'+d+'</defs>');
  const B='#stage .board';
  let css=`
#play[data-w=observatory] ${B} rect.tile{fill:url(#vTileO);stroke:url(#vRim);stroke-width:2.5}
#play[data-w=clockwork] ${B} rect.tile{fill:url(#vTileC);stroke:#9aa3b5;stroke-opacity:.6;stroke-width:2}
#play[data-w=alchemy] ${B} rect.tile{fill:url(#vTileA);stroke:url(#vRim);stroke-width:2}
${B} rect.wall{fill:url(#vWall);stroke:#1a1226;stroke-width:3}
${B} rect[fill="#0a1322"]{fill:url(#vSlot);stroke:url(#vRim);stroke-width:2}
${B} rect[fill="#33507a"]{fill:url(#vMine);stroke:#bcd4ff;stroke-opacity:.55;stroke-width:2.5}
${B} polygon[fill="#1f3150"]{fill:url(#vTileA)!important;stroke:url(#vRim)!important;stroke-width:2}
${B} rect[fill="#1f3150"],${B} rect[fill="#1a2c4a"]{fill:url(#vTileO);stroke:url(#vRim);stroke-opacity:.6;stroke-width:1.5}
`;
  C.forEach(c=>{const k=c.slice(1);css+=`${B} :is(rect,polygon,path)[fill="${c}"]{fill:url(#vc${k})}\n${B} :is(circle,ellipse)[fill="${c}"]{fill:url(#vr${k})}\n`});
  /* HTML 格子（方塊填滿、數字合併、倒水） */
  css+=`
.grid8,.g48{background:linear-gradient(180deg,#3a2414,#20120a);box-shadow:0 0 0 3px #8a5a14,0 0 0 5px #f2c862,0 0 0 6px #5a3408,0 14px 30px #000a}
.grid8 i:not(.f):not(.rock):not(.pv),.g48 i:empty:not(.rock){background:linear-gradient(180deg,#140b06,#2a1a0e 70%,#4a301a)!important;box-shadow:inset 0 3px 6px #000c,inset 0 -1px 0 #ffffff22!important}
.grid8 i.f,.pc i,.drag i,.g48 i:not(:empty){background-image:linear-gradient(180deg,#ffffff55,#ffffff00 45%,#00000033)!important;background-blend-mode:normal}
.grid8 i.rock,.g48 i.rock{background:linear-gradient(180deg,#8a7a9a,#4a3a5a 60%,#2a2036)!important;box-shadow:inset 0 2px 0 #ffffff44,inset 0 -4px 0 #0005}
.tube{background:linear-gradient(90deg,#ffffff14,#ffffff40 22%,#ffffff0a 38%,#ffffff08 70%,#ffffff2a 88%,#ffffff10);box-shadow:inset 0 0 0 2px #e8f6ff88,0 0 0 1px #0006,0 10px 22px #0008;border-top:0}
.tube::before{content:"";position:absolute;left:-5px;right:-5px;top:-7px;height:9px;border-radius:5px;background:linear-gradient(180deg,#fff3c0,#d9a441 50%,#8a5a14);box-shadow:0 2px 4px #0008}
.tube i{background-image:linear-gradient(90deg,#00000030,#ffffff50 25%,#ffffff00 45%,#00000025)!important}
`;
  const st=document.createElement('style');st.id='v20';st.textContent=css;document.head.appendChild(st);
})();

$('ohome').onclick=()=>home();$('lvback').onclick=()=>home();
window.__W={WINGS,WING_IDS,registerWing};
}

/* ========== 錦囊護駕：武將專武（決定攻擊方式）＋每局隨機基本兵器＋碎片/金錢強化＋錦囊妙計 ========== */
/*KCORE*/
const KKEY='puzzlebox.jinnang';
/* 武將：專武決定攻擊方式；m=專武每一級的變化（Lv1~Lv5） */
const KG=[
  {id:'zy',n:'趙雲',w:'涯角槍',c:'#e8eef8',h:'#3a6ea5',kind:'melee',rng:175,cd:1.0,dmg:12,m:['直線突刺，貫穿一整排','突刺傷害 +25%','一次連刺兩下','傷害再 +20%','每 5 刺「七進七出」衝陣']},
  {id:'gy',n:'關羽',w:'偃月刀',c:'#3fae5a',h:'#c0392b',kind:'melee',rng:118,cd:1.3,dmg:15,m:['前方半圓橫掃','橫掃傷害 +25%','掃更大、兩成暴擊','傷害再 +20%','每 4 刀劈出刀氣飛全場']},
  {id:'zf',n:'張飛',w:'丈八蛇矛',c:'#4a4a62',h:'#1d1d28',kind:'melee',rng:135,cd:1.2,dmg:17,m:['重擊震退，旁邊也受傷','重擊傷害 +25%','重擊附帶暈眩','傷害再 +20%','每 6 秒怒吼暈住一圈']},
  {id:'hz',n:'黃忠',w:'寶雕弓',c:'#e0a63a',h:'#8a5a14',kind:'range',rng:600,cd:1.7,dmg:34,m:['全場狙擊血最多的敵人','狙擊傷害 +25%','箭矢貫穿整條直線','傷害再 +20%','血少於 25% 一箭斃命']},
  {id:'mc',n:'馬超',w:'虎頭槍',c:'#9cc8ff',h:'#2a4a7a',kind:'melee',rng:270,cd:1.6,dmg:19,m:['衝鋒來回，沿路都打','衝鋒傷害 +25%','衝鋒更寬、傷害 +20%','傷害再 +20%','一次衝鋒連突 3 個目標']},
  {id:'yy',n:'黃月英',w:'諸葛連弩',c:'#b388ff',h:'#5a2a8a',kind:'range',rng:330,cd:.8,dmg:5.5,m:['扇形連射 3 支弩箭','弩箭傷害 +25%','一次射 5 支','傷害再 +20%','弩箭命中小爆炸']},
  {id:'pt',n:'龐統',w:'鳳雛火扇',c:'#ff8a3c',h:'#7a3a10',kind:'range',rng:310,cd:1.8,dmg:13,m:['丟火球，地上留火','火球傷害 +25%','爆炸更大、火燒更久','傷害再 +20%','在火裡倒下的會再爆']}];
const KGI=Object.fromEntries(KG.map((g,i)=>[g.id,i]));
const KWM=[1,1.25,1.45,1.75,2.1];
/* 每局隨機的基本兵器（掛在某位武將身上，最多 3 級） */
const KB=[['sword','鐵劍','#c9d6e8','攻擊 +20%'],['drum','戰鼓','#ff6f61','出手速度 +15%'],['oil','火油罐','#ff9f40','命中點火持續灼燒'],
  ['frost','寒鐵','#7fdfff','命中讓敵人變慢'],['knife','飛刀','#dfe6ee','每次出手多丟飛刀'],['tassel','紅纓','#ff4d6d','攻擊範圍 +15%'],['fang','狼牙棒','#ffd166','暴擊率 +12%']];
const KBG=[['cart','修車駕','#c98a4a','小主公車駕回復 4'],['plan','錦囊妙計','#7ee0c3','謀略 +60'],['spike','拒馬','#a0785a','前方架拒馬，敵人經過受傷變慢']];
/* 錦囊：用謀略點施放 */
const KN=[['fire','火計',60,'整排火牆燒過敵陣'],['empty','空城計',65,'所有敵人愣住 3 秒'],['boat','草船借箭',50,'箭雨落下 24 支'],
  ['maze','八陣圖',55,'中央石陣，敵人慢 60%'],['wind','借東風',75,'全軍出手速度 ×2，6 秒'],['ox','木牛流馬',40,'車駕回復 3']];
const KE={foot:{n:'步卒',hp:1,sp:34,d:1,r:11},cav:{n:'騎兵',hp:.75,sp:62,d:1,r:13},shield:{n:'盾兵',hp:2.4,sp:24,d:1,r:13,ar:.5},
  bow:{n:'弓手',hp:.8,sp:30,d:1,r:11},mage:{n:'術士',hp:1.2,sp:27,d:1,r:12},ram:{n:'衝車',hp:6,sp:15,d:3,r:19},boss:{n:'敵將',hp:30,sp:15,d:5,r:24}};
const KBOSS=[['黃巾渠帥','召喚','每 5 秒叫出 3 個步卒'],['鐵騎統領','衝鋒','每 6 秒突然加速衝刺'],['水寨都督','火攻','丟火罐燒住一位武將 2 秒'],
  ['藤甲大王','鐵壁','不時舉盾，2.5 秒刀槍不入'],['象兵蠻王','踐踏','踩地震暈附近武將'],['北境大都督','全能','輪流使出各種招式']];
const KWX=[['晴','天氣晴朗'],['雨','敵人變慢、火燒變弱'],['風','遠程武將射更遠更痛'],['霧','雙方看不清：射程變短、敵方弓手常射偏'],['夜','敵人更硬，謀略累積更快']];
const KCH=['草廬出山','長坂突圍','赤壁烽火','荊州風雲','南征蠻荒','北伐星落'];
const kRng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const kNew=()=>({gold:0,sh:{},wl:{zy:1,gy:1,yy:1},tl:{},dep:['zy','gy','yy'],car:0,runs:0});
const kFix=s=>{if(!s||typeof s!=='object')s=kNew();s.gold=s.gold|0;s.car=s.car|0;s.runs=s.runs|0;['sh','wl','tl'].forEach(k=>{if(!s[k]||typeof s[k]!=='object')s[k]={}});
  ['zy','gy','yy'].forEach(id=>{if(!s.wl[id])s.wl[id]=1});if(!Array.isArray(s.dep))s.dep=['zy','gy','yy'];s.dep=s.dep.filter(id=>s.wl[id]>=1);return s};
const kCap=n=>3+(n>=7?1:0)+(n>=19?1:0);
const kWCost=wl=>[[0,0],[10,80],[20,200],[35,450],[60,900]][wl]||null;/* [碎片,金錢] 升到下一級 */
const kTCost=tl=>Math.round(30*Math.pow(1.3,tl));
const kCarCost=c=>Math.round(60*Math.pow(c+1,1.6));
const KSLOT=[[200,418],[92,428],[308,428],[140,486],[260,486]];
const KCART=[200,548];

function kCore(n,sv,o){o=o||{};
  let nE=AE(n),nQ=Math.min(nE,110),ch=Math.min(5,Math.floor(n/10)),boss=n%10===9;const R=kRng((o.seed||n)*7919+13);
  const G={n,ch,boss,wx:n<10?0:Math.floor(R()*5),phase:'prep',wave:0,W:5+Math.floor((n%10)/3)+(boss?1:0),hp:10,mhp:10,
    E:[],P:[],F:[],Z:[],ev:[],gens:[],kills:0,plan:30,cards:null,kn:[],t:0,boxes:[],spike:null,cry:0,bond:{},freeze:0,wind:0,maze:null,rain:0,rainT:0,
    q:[],qt:0,hs:{},rest:0,win:false,dmg:0,hurtN:0,rnd:R};
  if(G.wx>4)G.wx=4;
  {const p=[0,1,2,3,4,5];for(let i=p.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[p[i],p[j]]=[p[j],p[i]]}G.kn=p.slice(0,3)}
  const ev=(k,x,y,s,c,z)=>G.ev.push({k,x,y,s,c,z});
  G.deploy=()=>{const ids=sv.dep.filter(id=>sv.wl[id]>=1).slice(0,o.cap||kCap(n));
    const mel=ids.filter(id=>KG[KGI[id]].kind==='melee'),rg=ids.filter(id=>KG[KGI[id]].kind!=='melee'),used=[];
    const take=(id,pref)=>{let s=pref.find(i=>!used.includes(i));if(s===undefined)s=[0,1,2,3,4].find(i=>!used.includes(i));used.push(s);return s};
    G.gens=[];mel.forEach(id=>G.gens.push(mk(id,take(id,[0,1,2,3,4]))));rg.forEach(id=>G.gens.push(mk(id,take(id,[3,4,1,2,0]))));
    const has=id=>ids.includes(id),tiger=['zy','gy','zf','hz','mc'].filter(has).length;
    G.bond={ty:has('gy')&&has('zf'),wh:tiger>=3,qm:has('yy')&&has('pt'),sq:has('zy')&&has('mc')}};
  const mk=(id,slot)=>{const d=KG[KGI[id]];return{id,d,slot,x:KSLOT[slot][0],y:KSLOT[slot][1],wl:sv.wl[id]|0||1,tl:sv.tl[id]|0,b:{},cd:.3+R()*.5,cnt:0,roar:6,anim:0,ang:-Math.PI/2,rage:0,stun:0,dash:null,_s:null}};
  const st=g=>{const b=g.b,bd=G.bond,rng=g.d.kind==='range';let dm=g.d.dmg*KWM[g.wl-1]*(1+.1*g.tl)*(1+.2*(b.sword|0));
    if(bd.ty&&(g.id==='gy'||g.id==='zf'))dm*=1.2;if(G.wx===2&&rng)dm*=1.15;
    let cd=g.d.cd/(1+.15*(b.drum|0));if(bd.sq&&(g.id==='zy'||g.id==='mc'))cd/=1.15;if(G.wind>0)cd/=2;if(g.rage>0)cd/=1.5;
    const rg=g.d.rng*(1+.15*(b.tassel|0))*(G.wx===2&&rng?1.2:1)*(G.wx===3?.85:1);
    const cr=.05+.12*(b.fang|0)+(bd.wh?.1:0)+(g.id==='gy'&&g.wl>=3?.2:0);return{dm,cd,rg,cr}};
  G.st=st;
  const alive=()=>G.E.filter(e=>!e.dead);
  function hurt(d,x){G.hp-=d;G.hurtN+=d;ev('hurt',x||KCART[0],KCART[1]-20,'-'+d,'#ff6f61');
    if(G.cry<=0){G.cry=6;G.gens.forEach(g=>g.rage=3);G.plan=Math.min(100,G.plan+15);ev('cry',KCART[0],KCART[1]-46,'相父救我！','#ffd166')}}
  function kill(e,src){if(e.dead)return;e.dead=true;G.kills++;G.plan=Math.min(100,G.plan+(G.wx===4?5.2:4)*(G.bond.qm?1.4:1));ev('die',e.x,e.y,'',e.c);
    if(e.el||(R()<.035&&n>=1))G.boxes.push({x:e.x,y:Math.min(380,e.y),l:6});
    if(src==='fire'&&G.pt5){aoe(e.x,e.y,40,G.pt5*.5,null);ev('boom',e.x,e.y,'','#ff8a3c',40)}
    if(e.k==='boss'&&e.split===1){for(let i=0;i<2;i++)spawn('foot',e.x+(i?30:-30),e.y,e.mhp*.08)}}
  function hit(e,dm,g,arrow,src){if(e.dead)return 0;if(e.inv>0){ev('txt',e.x,e.y-20,'擋！','#c9d6e8');return 0}let d=dm,cr=false;
    if(g){const s=g._s;if(R()<s.cr){d*=2;cr=true}const b=g.b;if(b.oil){e.burn=2.5;e.bd=Math.max(e.bd||0,.2*b.oil*s.dm)}if(b.frost){e.slow=1.5;e.sl=Math.max(e.sl||0,.2+.1*b.frost)}}
    if(arrow&&e.t.ar)d*=e.t.ar;e.hp-=d;e.fl=.12;G.dmg+=d;if(cr)ev('crit',e.x,e.y-22,'暴擊','#ffd166');
    if(e.hp<=0)kill(e,src);return d}
  function aoe(x,y,r,dm,g,arrow,src,fn){for(const e of alive())if(Math.hypot(e.x-x,e.y-y)<r+e.r){hit(e,dm,g,arrow,src);fn&&fn(e)}}
  function seg(x1,y1,x2,y2,w,fn){const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1;for(const e of alive()){let t=((e.x-x1)*dx+(e.y-y1)*dy)/L2;if(t<0||t>1)continue;
      if(Math.hypot(x1+dx*t-e.x,y1+dy*t-e.y)<w+e.r)fn(e)}}
  function spawn(k,x,y,hs,el){const t=KE[k],hp=t.hp*hs*(el?3:1);const e={k,t,x,y,x0:x,hp,mhp:hp,r:t.r*(el?1.2:1),el,sh:1.5+R(),c:el?'#ffd166':'#b0413e',slow:0,sl:0,burn:0,bd:0,stun:0,inv:0,fl:0,bt:3,dash:0,ph:R()*6};
    if(k==='bow')e.stop=275+R()*45;if(k==='boss'){e.bk=ch===5?(Math.floor(R()*5)):ch;e.split=ch>=4?1:0;e.c='#ffd166'}G.E.push(e);return e}
  function buildWave(w){const types=['foot'];if(n>=2)types.push('cav');if(n>=5)types.push('shield');if(n>=10)types.push('bow');if(n>=20)types.push('mage');if(n>=30)types.push('ram');
    const cnt=6+w*2+Math.floor(Math.min(nE,90)/3),hs=14*(1+nE*.17+nQ*nQ*.005)*(1+w*.07)*(G.wx===4?1.12:1),gap=Math.max(.32,1-nE*.008-w*.03),q=[];let t=.5;
    const fl=n>=3&&w%3===2?(['cav','shield','bow','foot'][Math.floor(R()*4)]):null;/* 特殊陣形波 */
    for(let i=0;i<cnt;i++){let k=i<2?'foot':types[Math.floor(R()*types.length)];if(k==='ram'&&R()<.5)k='foot';
      q.push({at:t,k,x:30+R()*340,hs,el:n>=12&&R()<.06+n*.001});t+=gap*(.6+R()*.8)}
    if(fl){const ft=types.includes(fl)?fl:'foot',side=R()<.5;for(let i=0;i<5;i++)q.push({at:t*.5,k:ft,x:fl==='cav'?(side?40:300)+i*12:60+i*70,hs,row:1})}
    if(boss&&w===G.W)q.push({at:t*.4,k:'boss',x:200,hs:hs*(1+ch*.25)});
    G.q=q.sort((a,b)=>a.at-b.at);G.qt=0}
  G.deal=()=>{const out=[],gs=G.gens;let tries=0;
    while(out.length<3&&tries++<60){if(R()<.22){const w=Math.floor(R()*KBG.length);if(w===0&&G.hp>=G.mhp)continue;if(out.some(o=>o.k==='g'&&o.w===w))continue;out.push({k:'g',w})}
      else{const w=Math.floor(R()*KB.length),gi=Math.floor(R()*gs.length),g=gs[gi];if(!g||(g.b[KB[w][0]]|0)>=3)continue;if(out.some(o=>o.k==='w'&&o.w===w&&o.g===gi))continue;out.push({k:'w',w,g:gi})}}
    return out};
  /* 長征：同一趟車駕接著走下一段，兵器和車駕血量都留著 */
  G.leg=q=>{n=q;nE=AE(n);nQ=Math.min(nE,110);ch=Math.min(5,Math.floor(n/10));boss=n%10===9;G.n=n;G.ch=ch;G.boss=boss;G.wx=n<10?0:Math.floor(R()*5);if(G.wx>4)G.wx=4;G.wave=0;G.W=boss?4:3;G.win=false;G.E=[];G.P=[];G.Z=[];G.q=[];G.boxes=[];G.maze=null;G.hp=Math.min(G.mhp,G.hp+4);G.phase='pick';G.cards=G.deal()};
  G.capF=v=>{o.cap=v};
  G.resume=r=>{const d=sv.dep;sv.dep=r.g.map(q=>q[0]);o.cap=5;G.deploy();sv.dep=d;r.g.forEach(q=>{const i=G.gens.findIndex(g=>g.id===q[0]);if(i>=0){G.swap(i,q[1]);G.gens[i].b=Object.assign({},q[2])}});G.mhp=10+2*sv.car;G.hp=Math.max(1,r.hp-4);G.leg(r.st)};
  G.go=()=>{G.deploy();G.mhp=10+2*sv.car;G.hp=G.mhp;G.pt5=0;G.phase='pick';G.cards=G.deal();G.open=true};
  G.choose=k=>{const o=G.cards&&G.cards[k];if(!o)return;
    if(o.k==='w'){const g=G.gens[o.g],key=KB[o.w][0];g.b[key]=(g.b[key]|0)+1;ev('gear',g.x,g.y-34,`${KB[o.w][1]} Lv${g.b[key]}`,KB[o.w][2])}
    else{const key=KBG[o.w][0];if(key==='cart')G.hp=Math.min(G.mhp,G.hp+4);else if(key==='plan')G.plan=Math.min(100,G.plan+60);else G.spike={y:360,hp:12+n*.6}}
    G.cards=null;G.open=false;G.phase='fight';startWave()};
  G.gift=()=>{G.plan=100;const gs=G.gens;if(!gs.length)return'';const g=gs[Math.floor(R()*gs.length)],w=Math.floor(R()*KB.length),key=KB[w][0];if((g.b[key]|0)<3)g.b[key]=(g.b[key]|0)+1;
    ev('gear',g.x,g.y-34,`${KB[w][1]} Lv${g.b[key]}`,KB[w][2]);return`謀略全滿，${g.d.n}拿到${KB[w][1]}`};
  G.openBox=i=>{const b=G.boxes[i];if(!b)return;G.boxes.splice(i,1);const g=G.gens[Math.floor(R()*G.gens.length)];if(!g)return;
    let w=Math.floor(R()*KB.length),key=KB[w][0];for(let k=0;k<7&&(g.b[key]|0)>=3;k++){w=(w+1)%KB.length;key=KB[w][0]}
    if((g.b[key]|0)<3){g.b[key]=(g.b[key]|0)+1;ev('box',b.x,b.y,`${g.d.n}得到${KB[w][1]}！`,KB[w][2])}else{G.plan=Math.min(100,G.plan+25);ev('box',b.x,b.y,'謀略 +25','#7ee0c3')}};
  function startWave(){G.wave++;buildWave(G.wave);ev('wave',200,200,G.boss&&G.wave===G.W?`最終波・${KBOSS[ch][0]}來襲！`:`第 ${G.wave} / ${G.W} 波`)}
  G.pow=()=>G.gens.reduce((a,g)=>a+(g._s||st(g)).dm,0)/Math.max(1,G.gens.length);
  G.useKn=i=>{const k=G.kn[i];if(k===undefined)return false;const [id,nm,cost]=KN[k];if(G.plan<cost||G.phase!=='fight')return false;G.plan-=cost;const P=G.pow();
    if(id==='fire'){const es=alive().filter(e=>e.y>0);const y=es.length?es.map(e=>e.y).sort((a,b)=>a-b)[Math.floor(es.length/2)]:250;
      for(const e of es)if(Math.abs(e.y-y)<64){hit(e,P*2.2,null,false,'fire');e.burn=4;e.bd=Math.max(e.bd,P*.35)}G.F.push({k:'firewall',y,l:1.1,ml:1.1})}
    else if(id==='empty')G.freeze=3;
    else if(id==='boat')G.rain=24;
    else if(id==='maze')G.maze={x:200,y:270,r:125,l:6};
    else if(id==='wind')G.wind=6;
    else if(id==='ox')G.hp=Math.min(G.mhp,G.hp+3);
    ev('kn',200,300,nm,'#ffd166');return true};
  G.swap=(i,slot)=>{const g=G.gens[i];if(!g||g.slot===slot)return;const o=G.gens.find(h=>h.slot===slot);if(o){o.slot=g.slot;o.x=KSLOT[o.slot][0];o.y=KSLOT[o.slot][1]}g.slot=slot;g.x=KSLOT[slot][0];g.y=KSLOT[slot][1]};
  function target(g){const s=g._s;let best=null,bv=-1e9;for(const e of alive()){if(e.y<-5)continue;const d=Math.hypot(e.x-g.x,e.y-g.y);if(d>s.rg+e.r)continue;
      const v=g.id==='hz'?e.hp:e.y-d*.15+(e.k==='bow'||e.k==='mage'?90:0);if(v>bv){bv=v;best=e}}return best}
  function attack(g,e){const s=g._s,L=g.wl;g.anim=.25;g.ang=Math.atan2(e.y-g.y,e.x-g.x);g.cnt++;const ca=Math.cos(g.ang),sa=Math.sin(g.ang);
    if(g.id==='zy'){const big=L>=5&&g.cnt%5===0,len=(big?330:s.rg+10),x2=g.x+ca*len,y2=g.y+sa*len;
      seg(g.x,g.y,x2,y2,big?26:16,e2=>hit(e2,s.dm*(big?2:1),g));G.F.push({k:'thrust',x:g.x,y:g.y,x2,y2,l:.18,ml:.18,c:big?'#ffd166':'#e8f4ff',w:big?10:5});
      if(big){g.dash={x:x2,y:y2,t:0,d:.45};ev('skill',g.x,g.y-40,'七進七出！','#ffd166')}
      if(L>=3)g.later={t:.16,fn:()=>{seg(g.x,g.y,x2,y2,16,e2=>hit(e2,s.dm*.6,g));G.F.push({k:'thrust',x:g.x+sa*8,y:g.y-ca*8,x2:x2+sa*8,y2:y2-ca*8,l:.15,ml:.15,c:'#cfe3ff',w:4})}}}
    else if(g.id==='gy'){const r=(L>=3?s.rg*1.2:s.rg);for(const e2 of alive()){const dx=e2.x-g.x,dy=e2.y-g.y;if(Math.hypot(dx,dy)<r+e2.r&&dy<30)hit(e2,s.dm,g)}
      G.F.push({k:'arc',x:g.x,y:g.y,r,l:.22,ml:.22,c:'#7dffa0'});
      if(L>=5&&g.cnt%4===0){G.P.push({k:'wave',x:g.x,y:g.y-20,vx:0,vy:-420,w:52,dm:s.dm*1.5,g,hs:new Set(),l:1.4});ev('skill',g.x,g.y-40,'刀氣！','#7dffa0')}}
    else if(g.id==='zf'){hit(e,s.dm,g);aoe(e.x,e.y,42,s.dm*.45,g,false,null,null);if(e.k!=='boss'&&!e.dead){e.y-=28;if(L>=3)e.stun=Math.max(e.stun,.7)}
      G.F.push({k:'smash',x:e.x,y:e.y,l:.25,ml:.25,c:'#ffb347'})}
    else if(g.id==='hz'){if(L>=5&&e.hp<e.mhp*.25&&e.k!=='boss'){e.hp=0;kill(e);ev('skill',e.x,e.y-26,'百步穿楊','#ffd166')}
      else if(L>=3){const x2=g.x+ca*800,y2=g.y+sa*800;seg(g.x,g.y,x2,y2,8,e2=>hit(e2,s.dm,g,true))}else hit(e,s.dm,g,true);
      G.F.push({k:'arrow',x:g.x,y:g.y,x2:L>=3?g.x+ca*700:e.x,y2:L>=3?g.y+sa*700:e.y,l:.14,ml:.14,c:'#ffe08a',w:3})}
    else if(g.id==='mc'){const tg=[e];if(L>=5){let cur=e;for(let k=0;k<2;k++){let nb=null,nd=170;for(const e2 of alive())if(!tg.includes(e2)){const d=Math.hypot(e2.x-cur.x,e2.y-cur.y);if(d<nd){nd=d;nb=e2}}if(!nb)break;tg.push(nb);cur=nb}}
      let px=g.x,py=g.y;const pts=[];for(const t of tg){seg(px,py,t.x,t.y,L>=3?26:16,e2=>hit(e2,s.dm*(L>=3?1.2:1),g));pts.push([t.x,t.y]);px=t.x;py=t.y}
      g.dash={pts,t:0,d:.3+pts.length*.12};G.F.push({k:'trail',pts:[[g.x,g.y],...pts],l:.3,ml:.3,c:'#9cc8ff'})}
    else if(g.id==='yy'){const k=L>=3?5:3;for(let i=0;i<k;i++){const a=g.ang+(i-(k-1)/2)*.13;G.P.push({k:'bolt',x:g.x,y:g.y-10,vx:Math.cos(a)*560,vy:Math.sin(a)*560,dm:s.dm,g,l:s.rg/560,boom:L>=5})}}
    else if(g.id==='pt'){G.P.push({k:'fb',sx:g.x,sy:g.y-12,tx:e.x,ty:e.y+e.t.sp*.4,p:0,d:.45,dm:s.dm,g,r:L>=3?70:55,fl:L>=3?5:3})}
    if(g.b.knife){const es=alive().filter(e2=>Math.hypot(e2.x-g.x,e2.y-g.y)<320);for(let i=0;i<g.b.knife&&es.length;i++){const t=es[Math.floor(R()*es.length)];
      G.F.push({k:'arrow',x:g.x,y:g.y,x2:t.x,y2:t.y,l:.12,ml:.12,c:'#dfe6ee',w:2});hit(t,s.dm*.4,g,true)}}}
  G.step=dt=>{if(G.phase==='prep'||G.phase==='pick'||G.phase==='end')return;G.t+=dt;G.cry-=dt;G.freeze=Math.max(0,G.freeze-dt);G.wind=Math.max(0,G.wind-dt);
    G.plan=Math.min(100,G.plan+dt*1.6*(G.wx===4?1.3:1)*(G.bond.qm?1.4:1));
    if(G.phase==='rest'){G.rest-=dt;if(G.rest<=0){G.phase='pick';G.cards=G.deal()}return}
    G.qt+=dt;while(G.q.length&&G.q[0].at<=G.qt){const s=G.q.shift();const e=spawn(s.k,s.x,s.row?-14:-20-R()*20,s.hs,s.el);if(s.k==='boss')ev('boss',e.x,40,KBOSS[ch][0],'#ffd166')}
    if(G.maze&&(G.maze.l-=dt)<=0)G.maze=null;
    if(G.rain>0&&(G.rainT-=dt)<=0){G.rainT=.07;G.rain--;const es=alive().filter(e=>e.y>0);if(es.length){const e=es[Math.floor(R()*es.length)];hit(e,G.pow()*.7,null,true);G.F.push({k:'arrow',x:e.x-40,y:e.y-160,x2:e.x,y2:e.y,l:.12,ml:.12,c:'#fff3c4',w:2})}}
    const pt=G.gens.find(g=>g.id==='pt');G.pt5=pt&&pt.wl>=5?(pt._s||st(pt)).dm:0;
    // 敵人
    for(const e of G.E){if(e.dead)continue;e.fl=Math.max(0,e.fl-dt);e.inv=Math.max(0,e.inv-dt);e.ph+=dt;
      if(e.burn>0){e.burn-=dt;e.hp-=e.bd*dt*(G.wx===1?.6:1);if(e.hp<=0){kill(e,'fire');continue}}
      for(const z of G.Z)if(Math.hypot(e.x-z.x,e.y-z.y)<z.r){e.hp-=z.dps*dt*(G.wx===1?.6:1);if(e.hp<=0){kill(e,'fire');break}}if(e.dead)continue;
      if(e.stun>0){e.stun-=dt;continue}if(G.freeze>0)continue;e.slow=Math.max(0,e.slow-dt);
      if(e.k==='boss'){e.bt-=dt;if(e.bt<=0){const bk=ch===5?Math.floor(R()*5):e.bk;e.bt=bk===0?5:6;
          if(bk===0){for(let i=0;i<3;i++)spawn('foot',e.x-40+i*40,e.y+10,e.mhp*.05);ev('txt',e.x,e.y-36,'援軍！','#ffd166')}
          else if(bk===1){e.dash=1.1;ev('txt',e.x,e.y-36,'衝鋒！','#ffd166')}
          else if(bk===2&&G.gens.length){const g=G.gens[Math.floor(R()*G.gens.length)];g.stun=2;G.F.push({k:'arrow',x:e.x,y:e.y,x2:g.x,y2:g.y,l:.3,ml:.3,c:'#ff6f3c',w:4});ev('txt',g.x,g.y-36,'著火了！','#ff6f3c')}
          else if(bk===3){e.inv=2.5;ev('txt',e.x,e.y-36,'鐵壁！','#c9d6e8')}
          else if(bk===4){G.gens.forEach(g=>{if(Math.hypot(g.x-e.x,g.y-e.y)<260)g.stun=1.4});G.F.push({k:'ring',x:e.x,y:e.y,r:260,l:.5,ml:.5,c:'#c9a24a'});ev('txt',e.x,e.y-36,'踐踏！','#c9a24a')}}}
      if(e.k==='mage'){e.bt-=dt;if(e.bt<=0){e.bt=2.5;for(const o of alive())if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<95)o.hp=Math.min(o.mhp,o.hp+o.mhp*.12);G.F.push({k:'ring',x:e.x,y:e.y,r:95,l:.4,ml:.4,c:'#7dffcf'})}}
      if(e.dash>0)e.dash-=dt;
      let sp=e.t.sp*(e.slow>0?1-e.sl:1)*(G.wx===1?.9:1)*(e.dash>0?4:1)*(e.el?.85:1);
      if(G.maze&&Math.hypot(e.x-G.maze.x,e.y-G.maze.y)<G.maze.r)sp*=.4;
      if(G.spike&&Math.abs(e.y-G.spike.y)<14){sp*=.5;e.hp-=G.spike.hp*dt;if(e.hp<=0){kill(e);continue}}
      if(e.k==='bow'&&e.y>=e.stop){e.sh-=dt;if(e.sh<=0){e.sh=4;G.P.push({k:'foe',x:e.x,y:e.y,miss:G.wx===3&&R()<.5,l:2})}continue}
      e.y+=sp*dt;const f=Math.min(1,Math.max(0,e.y/520));e.x=e.x0+(KCART[0]-e.x0)*f*f*.85+Math.sin(e.ph*2)*2*dt;
      if(e.y>=508){e.dead=true;G.hs[e.k+(e.el?'*':'')]=(G.hs[e.k+(e.el?'*':'')]||0)+1;hurt(e.t.d*(e.el?2:1),e.x);ev('crash',e.x,e.y,'',e.c)}}
    // 武將
    for(const g of G.gens){g._s=st(g);g.anim=Math.max(0,g.anim-dt);g.rage=Math.max(0,g.rage-dt);if(g.dash){g.dash.t+=dt;if(g.dash.t>=g.dash.d)g.dash=null}
      if(g.later){g.later.t-=dt;if(g.later.t<=0){const f=g.later.fn;g.later=null;f()}}
      if(g.stun>0){g.stun-=dt;continue}
      if(g.id==='zf'&&g.wl>=5){g.roar-=dt;if(g.roar<=0&&alive().some(e=>Math.hypot(e.x-g.x,e.y-g.y)<170)){g.roar=6;aoe(g.x,g.y,170,g._s.dm*.6,g,false,null,e=>{if(e.k!=='boss')e.stun=Math.max(e.stun,1.2)});G.F.push({k:'ring',x:g.x,y:g.y,r:170,l:.5,ml:.5,c:'#ffb347'});ev('skill',g.x,g.y-40,'燕人怒吼！','#ffb347')}}
      g.cd-=dt;if(g.cd<=0){const e=target(g);if(e){attack(g,e);g.cd=g._s.cd}else g.cd=.08}}
    // 彈道
    for(const p of G.P){p.l-=dt;
      if(p.k==='bolt'){p.x+=p.vx*dt;p.y+=p.vy*dt;for(const e of alive())if(Math.hypot(e.x-p.x,e.y-p.y)<e.r+4){hit(e,p.dm,p.g,true);if(p.boom){aoe(p.x,p.y,30,p.dm*.5,p.g,false);G.F.push({k:'ring',x:p.x,y:p.y,r:30,l:.2,ml:.2,c:'#d9b8ff'})}p.l=0;break}}
      else if(p.k==='wave'){p.y+=p.vy*dt;for(const e of alive())if(!p.hs.has(e)&&Math.abs(e.x-p.x)<p.w+e.r&&Math.abs(e.y-p.y)<18+e.r){p.hs.add(e);hit(e,p.dm,p.g)}if(p.y<-30)p.l=0}
      else if(p.k==='fb'){p.p+=dt/p.d;if(p.p>=1){aoe(p.tx,p.ty,p.r,p.dm,p.g,false,'fire');G.Z.push({x:p.tx,y:p.ty,r:p.r*.8,l:p.fl,ml:p.fl,dps:p.dm*.35});G.F.push({k:'ring',x:p.tx,y:p.ty,r:p.r,l:.3,ml:.3,c:'#ff8a3c'});ev('boom',p.tx,p.ty,'','#ff8a3c');p.l=0}}
      else if(p.k==='foe'){const dx=KCART[0]-p.x,dy=KCART[1]-20-p.y,d=Math.hypot(dx,dy);if(d<14){p.l=0;if(p.miss)ev('txt',p.x,p.y-10,'射偏','#c9d6e8');else{G.hs.arrow=(G.hs.arrow||0)+1;hurt(1,p.x)}}else{p.x+=dx/d*300*dt;p.y+=dy/d*300*dt}}}
    G.P=G.P.filter(p=>p.l>0);
    for(const z of G.Z)z.l-=dt;G.Z=G.Z.filter(z=>z.l>0);for(const f of G.F)f.l-=dt;G.F=G.F.filter(f=>f.l>0);
    for(const b of G.boxes)b.l-=dt;G.boxes=G.boxes.filter(b=>b.l>0);
    G.E=G.E.filter(e=>!e.dead);
    if(o.auto){if(G.boxes.length)G.openBox(0);for(let i=0;i<3;i++){const k=G.kn[i];if(G.plan>=KN[k][2]+20&&G.E.length>4)G.useKn(i)}}
    if(G.hp<=0){G.hp=0;G.phase='end';G.win=false;return}
    if(!G.q.length&&!G.E.length&&G.phase==='fight'){if(G.wave>=G.W){G.phase='end';G.win=true}else{G.phase='rest';G.rest=1.2;G.spike=null}}};
  G.stars=()=>G.hp>=G.mhp*.7?3:2;
  G.reward=()=>{const win=G.win,R2=kRng(n*31+G.kills+(win?7:3));const pick=()=>{const own=KG.filter(g=>!(sv.wl[g.id]>=1));const pool=own.length&&R2()<.55?own:KG;return pool[Math.floor(R2()*pool.length)].id};
    if(win){const gold=40+n*6+G.stars()*10,amt=3+Math.floor(n/8)+(boss?3:0);return{gold,sh:[[pick(),amt],[pick(),amt]]}}
    return{gold:15+n*2+G.wave*4,sh:[[pick(),2]]}};
  return G}
/*KCORE_END*/

const kLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KKEY))}catch(e){}return kFix(s)};
const kSave=s=>{try{localStorage.setItem(KKEY,JSON.stringify(s))}catch(e){}};
/* 畫武將：圓滾滾的小將軍，頭盔色＝武將色，手上拿專武 */
const JNLK={};
function jnGen(c,g,x,y,s,t,ang,o){o=o||{};const d=g.d||g;c.save();c.translate(x,y);c.scale(s,s);
  SP.shadow(c,0,16,15,4,.4);
  if(o.rage){SP.glow(c,0,0,34,'#ff6f61',.45)}
  // 披風
  c.beginPath();c.moveTo(-13,-2);c.quadraticCurveTo(-18,14,-12,17);c.lineTo(12,17);c.quadraticCurveTo(18,14,13,-2);c.closePath();c.fillStyle=d.h;c.fill();
  if(window.FIG){const id=d.id,lk=JNLK[id]||(JNLK[id]={sk:id==='gy'?'#d0604a':'#f2cba6',hr:id==='hz'?'#e8e8e8':id==='yy'?'#5a2a8a':'#1e1e28',hs:id==='yy'?'bun':id==='pt'?'topknot':'helm',hc:d.c,tp:d.c,bt:shade(d.h,-.2),acc:'',ex:['belt2'].concat(id==='gy'||id==='zf'||id==='hz'?['beard']:[],id==='pt'||id==='yy'?['robe']:[])});
    FIG(c,0,17,40,lk,{pose:o.anim?'atk':o.stun?'hurt':'idle',face:1,noShadow:1,flash:0});
    if(lk.hs==='helm'){c.beginPath();c.moveTo(0,-21);c.lineTo(-2.5,-29);c.lineTo(2.5,-29);c.closePath();c.fillStyle='#ff4d6d';c.fill();c.strokeStyle='#181022';c.lineWidth=.8;c.stroke()}}
  else{
  // 身體（鎧甲）
  D.rr(c,-11,-4,22,20,7,d.c);c.fillStyle='#00000030';c.fillRect(-11,5,22,3);D.ci(c,0,7,3,'#ffd166');
  // 頭
  D.ci(c,0,-13,10,d.id==='gy'?'#d0604a':'#ffdcb8');
  c.fillStyle='#2a1a10';c.beginPath();c.arc(-3.5,-13,1.6,0,7);c.arc(3.5,-13,1.6,0,7);c.fill();
  if(d.id==='gy'){c.fillStyle='#1d1d28';c.beginPath();c.moveTo(-6,-8);c.quadraticCurveTo(0,8,6,-8);c.quadraticCurveTo(0,-5,-6,-8);c.fill()}
  if(d.id==='zf'){c.strokeStyle='#1d1d28';c.lineWidth=2;c.beginPath();for(let i=-6;i<=6;i+=3){c.moveTo(i,-8);c.lineTo(i*1.3,-3)}c.stroke()}
  if(d.id==='hz'){c.fillStyle='#f2f2f2';c.beginPath();c.moveTo(-6,-8);c.quadraticCurveTo(0,6,6,-8);c.quadraticCurveTo(0,-5,-6,-8);c.fill()}
  // 頭盔
  c.beginPath();c.arc(0,-15,10.5,Math.PI,0);c.lineTo(10.5,-13);c.lineTo(-10.5,-13);c.closePath();c.fillStyle=d.id==='yy'||d.id==='pt'?d.h:d.c;c.fill();c.lineWidth=1.5;c.strokeStyle=shade(d.c,-.5);c.stroke();
  if(d.id==='yy'){D.ci(c,0,-27,4,'#ffd166')}else if(d.id==='pt'){c.fillStyle=d.h;c.fillRect(-7,-30,14,6)}else{c.beginPath();c.moveTo(0,-25);c.lineTo(-3,-33);c.lineTo(3,-33);c.closePath();c.fillStyle='#ff4d6d';c.fill()}
  }
  // 專武
  c.save();c.rotate((ang===undefined?-Math.PI/2:ang)+Math.PI/2);const sw=o.anim?Math.sin(o.anim*12)*6:0;c.translate(12,-2-sw);
  if(d.id==='zy'||d.id==='mc'){D.ln(c,0,14,0,-30,3,'#8a5a2a');SP.poly(c,[[0,-40],[3.5,-30],[-3.5,-30]],d.id==='mc'?'#ffd166':'#e8f4ff','#3a3a4a',1);if(d.id==='zy'){c.fillStyle='#ff4d6d';c.fillRect(-3,-30,6,3)}}
  else if(d.id==='gy'){D.ln(c,0,14,0,-24,3,'#5a3a1a');c.beginPath();c.moveTo(0,-22);c.quadraticCurveTo(12,-30,4,-42);c.quadraticCurveTo(2,-30,-2,-24);c.closePath();c.fillStyle='#bfe8c8';c.fill();c.strokeStyle='#2a5a3a';c.lineWidth=1;c.stroke()}
  else if(d.id==='zf'){D.ln(c,0,14,0,-30,3,'#3a2a1a');c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(5,-34,0,-38);c.quadraticCurveTo(-5,-42,0,-46);c.lineWidth=2.5;c.strokeStyle='#c9d6e8';c.stroke()}
  else if(d.id==='hz'){c.beginPath();c.arc(-6,-8,16,-1.2,1.2);c.lineWidth=2.5;c.strokeStyle='#8a5a14';c.stroke();D.ln(c,0,-22,0,6,1,'#fff')}
  else if(d.id==='yy'){D.rr(c,-7,-14,14,18,3,'#6a3a1a');D.ln(c,-10,-12,10,-12,2.5,'#3a2a1a');D.ln(c,0,-14,0,-26,2,'#e8e0ff')}
  else if(d.id==='pt'){c.beginPath();c.moveTo(0,4);c.lineTo(-12,-18);c.quadraticCurveTo(0,-26,12,-18);c.closePath();c.fillStyle='#ffd27a';c.fill();c.strokeStyle='#7a3a10';c.lineWidth=1;c.stroke();SP.glow(c,0,-18,12,'#ff8a3c',.6)}
  c.restore();
  if(o.stun){D.tx(c,'✦',-8,-34,10,'#ffd166');D.tx(c,'✦',8,-36,10,'#ffd166')}
  c.restore()}
const KFLK={};
function kFoe(c,e,t){const x=e.x,y=e.y,r=e.r,bob=Math.sin(e.ph*8)*1.5;c.save();
  if(e.fl>0){c.globalAlpha=.75}SP.shadow(c,x,y+r*.9,r*.9,r*.28,.4);
  if(e.k==='ram'){D.rr(c,x-r,y-r*.7,r*2,r*1.4,5,'#6a4a2a');D.rr(c,x-r*.8,y-r*1.1,r*1.6,r*.7,4,'#8a3a2a');D.ln(c,x,y-r*1.6,x,y+r*.2,5,'#3a2a1a');D.ci(c,x-r*.7,y+r*.7,4,'#2a1a10');D.ci(c,x+r*.7,y+r*.7,4,'#2a1a10');D.ci(c,x,y-r*1.6,5,'#8a8a9a')}
  else{const col=e.k==='boss'?'#7a1a2a':e.k==='mage'?'#4a2a6a':e.k==='cav'?'#2a3a5a':'#7a2a2a';
    if(e.k==='cav'){c.beginPath();c.ellipse(x,y+r*.3,r*1.1,r*.6,0,0,7);c.fillStyle='#6a4a2a';c.fill();D.ci(c,x,y-r*.9+bob,r*.45,'#5a3a1a')}
    if(window.FIG){const lk=KFLK[e.k]||(KFLK[e.k]={sk:'#e8c8a0',hr:'#2a1a10',hs:e.k==='boss'?'crown':e.k==='mage'?'long':'helm',hc:e.k==='boss'?'#ffd166':'#3a3a4a',tp:col,bt:'#2a2030',acc:'',ex:e.k==='mage'?['robe']:e.k==='boss'?['cape','beard']:['belt']});
      FIG(c,x,y+r*.75+(e.k==='cav'?-r*.4:0),r*(e.k==='boss'?3.4:2.7),lk,{pose:e.stun>0?'hurt':'walk',ph:((e.ph*6)|0)%2,face:-1,noShadow:1,flash:e.fl>0,key:'kf'})}
    else{D.rr(c,x-r*.7,y-r*.4+bob,r*1.4,r*1.1,r*.4,col);D.ci(c,x,y-r*.6+bob,r*.55,'#e8c8a0');
    c.beginPath();c.arc(x,y-r*.7+bob,r*.6,Math.PI,0);c.fillStyle=e.k==='boss'?'#ffd166':'#3a3a4a';c.fill();
    c.fillStyle='#1a0a0a';c.fillRect(x-r*.28,y-r*.6+bob,r*.14,r*.14);c.fillRect(x+r*.14,y-r*.6+bob,r*.14,r*.14);}
    if(e.k==='shield'){D.rr(c,x-r*.95,y-r*.3+bob,r*1.9,r*1.1,4,'#8a7a5a');D.ci(c,x,y+r*.25+bob,r*.22,'#c9a24a')}
    if(e.k==='bow'){c.beginPath();c.arc(x+r*.8,y+bob,r*.7,-1.3,1.3);c.lineWidth=2;c.strokeStyle='#8a5a14';c.stroke()}
    if(e.k==='mage'){D.ln(c,x+r*.8,y+r*.6,x+r*.8,y-r*1.2,2,'#8a6a3a');SP.glow(c,x+r*.8,y-r*1.2,8,'#7dffcf',.8)}
    if(e.k==='foot'||e.k==='boss'){D.ln(c,x+r*.8,y+r*.6+bob,x+r*.8,y-r*1.4+bob,2,'#5a3a1a');SP.poly(c,[[x+r*.8,y-r*1.8+bob],[x+r*.8+3,y-r*1.4+bob],[x+r*.8-3,y-r*1.4+bob]],'#c9d6e8')}
    if(e.k==='boss'){c.fillStyle='#b0413e';c.fillRect(x-r*1.2,y-r*2.2,r*.18,r*1.8);c.fillRect(x-r*1.2,y-r*2.2,r*.8,r*.6);if(e.inv>0)SP.glow(c,x,y,r*1.8,'#c9d6e8',.6)}}
  if(e.el)SP.glow(c,x,y,r*1.6,'#ffd166',.35);
  if(e.stun>0)D.tx(c,'✦',x,y-r*1.6,10,'#ffd166');if(e.slow>0)D.ci(c,x-r,y-r,3,'#7fdfff');if(e.burn>0)SP.glow(c,x,y-r*.2,r,'#ff8a3c',.5);
  if(e.hp<e.mhp||e.k==='boss'){const w=e.k==='boss'?60:r*2;D.bar(c,x-w/2,y-r*1.7-(e.k==='boss'?10:0),w,e.k==='boss'?6:4,e.hp/e.mhp,e.k==='boss'?'#ffd166':'#ff6f61')}
  c.restore()}
function kCart(c,x,y,t,hurt){c.save();c.translate(x,y);if(hurt>0)c.translate(Math.sin(t*60)*2,0);
  SP.shadow(c,0,22,46,7,.5);D.rr(c,-40,-8,80,26,6,'#8a5a2a');c.fillStyle='#00000030';for(let i=-36;i<40;i+=10)c.fillRect(i,-6,2,22);
  // 篷子
  c.beginPath();c.moveTo(-46,-10);c.quadraticCurveTo(0,-46,46,-10);c.closePath();c.fillStyle='#ffd166';c.fill();c.strokeStyle='#8a5a14';c.lineWidth=2;c.stroke();
  c.fillStyle='#ff6f61';for(let i=-36;i<=36;i+=12){c.beginPath();c.moveTo(i-5,-12);c.lineTo(i+5,-12);c.lineTo(i,-4);c.fill()}
  // 小主公
  const by=Math.sin(t*3)*1.2;D.ci(c,0,-16+by,9,'#ffe2c4');c.fillStyle='#2a1a10';c.beginPath();c.arc(-3,-17+by,1.4,0,7);c.arc(3,-17+by,1.4,0,7);c.fill();
  c.beginPath();c.arc(0,-13+by,2.5,0,Math.PI);c.strokeStyle='#a33';c.lineWidth=1.2;c.stroke();c.fillStyle='#ffd166';c.fillRect(-6,-28+by,12,5);c.fillRect(-2,-31+by,4,4);
  if(hurt>0){D.ci(c,-7,-13+by,2,'#7fdfff');D.ci(c,7,-13+by,2,'#7fdfff')}
  [-28,28].forEach(wx=>{D.ci(c,wx,18,10,'#5a3a1a');D.ci(c,wx,18,4,'#c9a24a')});c.restore()}
function kWIcon(c,k,x,y,s,col){c.save();c.translate(x,y);c.scale(s/20,s/20);
  if(k==='sword'){D.ln(c,-10,10,10,-10,4,'#dfe8f5');D.ln(c,-12,4,-4,12,3,'#8a5a14')}
  else if(k==='drum'){D.ci(c,0,0,12,'#ff6f61');D.ci(c,0,0,8,'#ffe9c4');D.ln(c,8,-14,16,-4,2,'#8a5a14')}
  else if(k==='oil'){D.rr(c,-8,-6,16,18,5,'#8a5a2a');D.rr(c,-4,-12,8,7,2,'#5a3a1a');SP.glow(c,0,-16,10,'#ff8a3c',.9)}
  else if(k==='frost'){SP.poly(c,[[0,-14],[8,0],[0,14],[-8,0]],'#7fdfff','#fff',1.5)}
  else if(k==='knife'){[-6,0,6].forEach(o=>SP.poly(c,[[o,-12],[o+3,6],[o-3,6]],'#dfe6ee','#5a6478',1))}
  else if(k==='tassel'){D.ln(c,-10,12,10,-12,3,'#8a5a2a');SP.poly(c,[[12,-14],[6,-12],[10,-6]],'#dfe8f5');D.ci(c,4,-6,5,'#ff4d6d')}
  else if(k==='fang'){D.ln(c,-10,12,4,-4,4,'#5a3a1a');D.ci(c,6,-6,8,'#8a7a5a');for(let i=0;i<6;i++){const a=i/6*6.28;D.ci(c,6+Math.cos(a)*9,-6+Math.sin(a)*9,2.2,'#ffd166')}}
  else if(k==='cart'){D.ci(c,0,0,12,'#8a5a2a');D.ci(c,0,0,4,'#ffd166');for(let i=0;i<6;i++){const a=i/6*6.28;D.ln(c,0,0,Math.cos(a)*11,Math.sin(a)*11,2,'#ffd166')}}
  else if(k==='plan'){D.rr(c,-10,-12,20,24,4,'#7ee0c3');D.rr(c,-6,-8,12,4,2,'#1a4a3a');D.tx(c,'計',0,4,10,'#1a4a3a')}
  else if(k==='spike'){D.ln(c,-12,10,12,-10,4,'#a0785a');D.ln(c,-12,-10,12,10,4,'#a0785a');D.ln(c,-14,4,14,4,3,'#6a4a2a')}
  c.restore()}

SCN.jinnang=x=>{const g=x.createLinearGradient(0,0,0,640);g.addColorStop(0,'#1c2a2e');g.addColorStop(.5,'#22332c');g.addColorStop(1,'#141c18');x.fillStyle=g;x.fillRect(0,0,400,640);
  const R=kRng(77);// 水墨遠山
  [['#2c3f3a',.9,120],['#24362f',.85,170],['#1b2a24',.9,230]].forEach(([col,a,by],k)=>{x.globalAlpha=a;x.fillStyle=col;x.beginPath();x.moveTo(0,by+40);let px=0;while(px<=400){const h=by-20-R()*60;x.quadraticCurveTo(px+30,h,px+60,by+10-R()*20);px+=60}x.lineTo(400,640);x.lineTo(0,640);x.closePath();x.fill()});x.globalAlpha=1;
  // 月亮
  const mg=x.createRadialGradient(320,70,4,320,70,70);mg.addColorStop(0,'#fff6dc');mg.addColorStop(.25,'#ffe9b088');mg.addColorStop(1,'#ffe9b000');x.fillStyle=mg;x.fillRect(240,0,160,150);
  // 黃土路：從上方蜿蜒到車駕
  x.fillStyle='#4a4030';x.beginPath();x.moveTo(110,250);x.quadraticCurveTo(60,420,140,560);x.lineTo(260,560);x.quadraticCurveTo(340,420,290,250);x.closePath();x.globalAlpha=.55;x.fill();x.globalAlpha=1;
  x.fillStyle='#ffffff10';for(let i=0;i<60;i++){x.fillRect(20+R()*360,260+R()*300,2+R()*4,1.5)}
  // 草叢
  for(let i=0;i<40;i++){const gx=R()*400,gy=250+R()*360;x.strokeStyle=R()<.5?'#3a5a3a':'#2e4a30';x.lineWidth=1.5;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx-3,gy-8);x.moveTo(gx,gy);x.lineTo(gx+3,gy-9);x.stroke()}
  // 旗幟
  [[30,300],[370,300]].forEach(([fx,fy])=>{x.fillStyle='#5a3a1a';x.fillRect(fx,fy-60,3,64);x.fillStyle='#2a6a4a';x.beginPath();x.moveTo(fx+3,fy-60);x.lineTo(fx+30,fy-52);x.lineTo(fx+3,fy-40);x.fill();x.fillStyle='#ffd166';x.font='700 11px sans-serif';x.fillText('漢',fx+8,fy-48)})};


const jinnang={id:'jinnang',cat:'act',name:'錦囊護駕',color:'#e0a63a',chap:KCH,
  desc:'你是軍師，護送小主公的車駕突圍！派武將站上陣位自動迎敵，每位武將的「專武」決定攻擊方式；每波打完三選一隨機兵器。集謀略放錦囊妙計，過關拿金錢和武將碎片，解鎖新武將、升級專武。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1c2a2e"/><path d="M8 50l14-14 10 8 14-18 22 20v22H8z" fill="#2c3f3a"/><path d="M20 58q18-22 36 0z" fill="#ffd166"/><rect x="22" y="56" width="32" height="8" rx="2" fill="#8a5a2a"/><circle cx="38" cy="50" r="5" fill="#ffe2c4"/><path d="M16 46L34 16" stroke="#e8f4ff" stroke-width="3" stroke-linecap="round"/><path d="M34 16l-2 7 5-3z" fill="#e8f4ff"/><circle cx="56" cy="24" r="6" fill="#c0392b"/><path d="M50 22a6 6 0 0112 0z" fill="#3fae5a"/>',
  start(n,el,ui){
    const fc=FREE.run('jinnang');if(fc)n=fc.st;const sv=kLoad(),G=kCore(n,sv,fc?{seed:1+Math.floor(Math.random()*1e6)}:null);let legs=0,pay=0;const shT={},saveR=()=>{const s=FREE.of('jinnang');s.run={__v:Date.now(),st:n,legs,hp:G.hp,g:G.gens.map(g=>[g.id,g.slot,g.b])};FREE.sv()};if(fc)G.W=3;
    if(fc&&fc.sv){legs=fc.sv.legs;n=fc.sv.st;G.resume(fc.sv)}
    const capN=()=>fc?Math.max(n,(fc.best|0)*2):n;if(fc)G.capF(kCap(capN()));let fin=false,banner=null,shake=0,hurtT=0,drag=null,dlg=null;
    const cR=k=>[12+(k%2)*192,96+Math.floor(k/2)*102,184,96],goR=[206,560,182,56],carR=[12,560,182,56],pkR=k=>[16+k*126,206,116,210],knR=k=>[112+k*96,588,90,46];
    const owned=id=>sv.wl[id]>=1;
    const A=arena(el,{
      down(x,y){if(G.phase!=='fight'&&G.phase!=='rest')return;const i=G.gens.findIndex(g=>Math.hypot(g.x-x,g.y-y)<30);if(i>=0)drag={i}},
      up(x,y,dx,dy){
        if(G.phase==='prep'){if(dlg){dlg=null;return}
          for(let k=0;k<KG.length;k++){const r=cR(k);if(!inR(x,y,r))continue;const g=KG[k],id=g.id,bw=[r[0]+6,r[1]+66,86,24],bt=[r[0]+94,r[1]+66,84,24];
            if(!owned(id)){if((sv.sh[id]|0)>=10&&inR(x,y,[r[0]+6,r[1]+66,172,24])){sv.sh[id]-=10;sv.wl[id]=1;kSave(sv);PX.burst(r[0]+30,r[1]+40,g.c,24,200,3);JOY.pop(`${g.n} 加入！`,g.c,`專武：${g.w}`)}else beep(200,.06);return}
            if(inR(x,y,bw)){const wl=sv.wl[id],c=kWCost(wl);if(wl<5&&(sv.sh[id]|0)>=c[0]&&sv.gold>=c[1]){sv.sh[id]-=c[0];sv.gold-=c[1];sv.wl[id]=wl+1;kSave(sv);PX.burst(r[0]+30,r[1]+40,'#ffd166',20,180,3);JOY.pop(`${g.w} 升到 Lv${wl+1}`,g.c,g.m[wl])}else beep(200,.06);return}
            if(inR(x,y,bt)){const tl=sv.tl[id]|0,c=kTCost(tl);if(tl<20&&sv.gold>=c){sv.gold-=c;sv.tl[id]=tl+1;kSave(sv);PX.burst(r[0]+136,r[1]+78,'#7ee0c3',12,140,3);beep(880,.1)}else beep(200,.06);return}
            if(inR(x,y,[r[0]+150,r[1]+4,30,22])){dlg=k;beep(660,.06);return}
            const i=sv.dep.indexOf(id);if(i>=0)sv.dep.splice(i,1);else if(sv.dep.length<kCap(capN()))sv.dep.push(id);else{sv.dep.shift();sv.dep.push(id)}kSave(sv);beep(i>=0?440:660,.07);return}
          if(inR(x,y,carR)){const c=kCarCost(sv.car);if(sv.car<5&&sv.gold>=c){sv.gold-=c;sv.car++;kSave(sv);beep(880,.1)}else beep(200,.06);return}
          if(inR(x,y,goR)){if(!sv.dep.length){beep(200,.08);return}G.go();beep(520,.1)}return}
        if(G.phase==='pick'){for(let k=0;k<3;k++)if(G.cards&&inR(x,y,pkR(k))){G.choose(k);beep(990,.12);const r=pkR(k);PX.burst(r[0]+58,r[1]+80,'#ffd166',18,180,3)}return}
        if(drag){const i=drag.i;drag=null;const s=KSLOT.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<36);if(s>=0&&Math.hypot(dx,dy)>12){G.swap(i,s);beep(600,.06);return}}
        for(let i=G.boxes.length-1;i>=0;i--){const b=G.boxes[i];if(Math.hypot(b.x-x,b.y-y)<30){G.openBox(i);beep(1175,.12,'sine',.07);return}}
        for(let k=0;k<3;k++)if(inR(x,y,knR(k))){if(G.useKn(k))beep(330,.3,'triangle',.08);else beep(200,.06);return}
      },
      update(dt){G.step(dt);shake=Math.max(0,shake-dt);hurtT=Math.max(0,hurtT-dt);if(banner&&(banner.l-=dt)<=0)banner=null;
        for(const v of G.ev){
          if(v.k==='die'){PX.burst(v.x,v.y,'#c9a080',7,110,2.5)}
          else if(v.k==='boom'){PX.burst(v.x,v.y,v.c,10,130,3)}
          else if(v.k==='wave'){banner={s:v.s,l:1.6};beep(392,.15,'square',.05)}
          else if(v.k==='boss'){banner={s:`敵將 ${v.s}`,l:2};shake=.4;beep(110,.5,'sawtooth',.06)}
          else if(v.k==='hurt'){PX.txt(v.x,v.y,v.s,v.c,16);shake=.25;hurtT=.5;beep(160,.12,'square',.05)}
          else if(v.k==='cry'){PX.txt(v.x,v.y,v.s,v.c,18);beep(988,.1,'sine',.06)}
          else if(v.k==='crash'){PX.burst(v.x,v.y,'#ff6f61',10,140,3)}
          else if(v.k==='kn'){banner={s:`錦囊・${v.s}`,l:1.3};PX.burst(200,560,'#ffd166',24,200,3);shake=.15}
          else if(v.k==='skill'||v.k==='gear'||v.k==='box'){PX.txt(v.x,v.y,v.s,v.c,15);if(v.k!=='skill')PX.burst(v.x,v.y,v.c,14,150,3);beep(1047,.1,'sine',.05)}
          else if(v.k==='crit'){PX.txt(v.x,v.y,v.s,v.c,11)}
          else if(v.k==='txt'){PX.txt(v.x,v.y,v.s,v.c,13)}}
        G.ev.length=0;
        if(G.phase==='end'&&!fin&&fc){const rw=G.reward(),g=Math.round(rw.gold*.6);sv.gold+=g;pay+=g;rw.sh.forEach(([id,a])=>{const v=Math.max(1,Math.round(a*.6));sv.sh[id]=(sv.sh[id]|0)+v;shT[id]=(shT[id]|0)+v});
          if(G.win){legs++;kSave(sv);n+=2;if(n%10===8)n++;else if(n%10===1)n--;const o=G.ch;G.leg(n);saveR();PX.burst(200,520,'#ffd166',40,260,4);[523,659,784].forEach((f,k)=>beep(f,.14,'triangle',.07,k*.1));JOY.pop(G.ch!==o?KCH[G.ch]:`走了 ${legs*30} 里`,'#ffd166',G.boss?`前方有敵將${KBOSS[G.ch][0]}把關`:'到驛站了，車駕修好 4 格');return}
          fin=true;sv.runs++;kSave(sv);fc.sc=[legs,n];const shs=Object.entries(shT).map(([id,a])=>`${KG[KGI[id]].n}碎片 ×${a}`).join('、');
          return A.end(ui,legs>=2,legs>=10?3:legs>=5?2:1,`護送了 ${legs*30} 里・擊退 ${G.kills} 名敵兵・金錢 +${pay}・${shs}`,'小主公被圍住了')}
        if(G.phase==='end'&&!fin){fin=true;const rw=G.reward();sv.gold+=rw.gold;sv.runs++;rw.sh.forEach(([id,a])=>sv.sh[id]=(sv.sh[id]|0)+a);kSave(sv);
          const shs=rw.sh.map(([id,a])=>`${KG[KGI[id]].n}碎片 ×${a}`).join('、');
          if(G.win)A.end(ui,true,G.stars(),`車駕剩 ${Math.ceil(G.hp)} / ${G.mhp}・擊退 ${G.kills} 名敵兵・金錢 +${rw.gold}・${shs}`);
          else A.end(ui,false,0,`撐到第 ${G.wave} / ${G.W} 波・金錢 +${rw.gold}・${shs}。出戰前可以升級專武或換武將`,'小主公被圍住了')}},
      draw(c){const tm=A.t;if(GX13.on()){GX13.jin(c,A,{G,n:capN(),nm:fc?`${KCH[Math.min(5,Math.floor(n/10))]}・長征`:'',sv,tm,shake,hurtT,drag,banner,dlg,knR,cR,pkR,goR,carR,owned});return}c.save();if(shake>0)c.translate((Math.random()-.5)*7*shake,(Math.random()-.5)*7*shake);
        D.rr(c,0,0,400,640,0,'#1c2a2e');
        if(G.wx===1){c.strokeStyle='#bcd6ff33';c.lineWidth=1;c.beginPath();for(let i=0;i<40;i++){const rx=(i*97+tm*60)%420-10,ry=(i*53+tm*420)%660-10;c.moveTo(rx,ry);c.lineTo(rx-3,ry+12)}c.stroke()}
        if(G.wx===4){c.fillStyle='#05081488';c.fillRect(0,0,400,640)}
        // 地上：八陣圖、火、拒馬
        if(G.maze){const m=G.maze;c.save();c.globalAlpha=Math.min(1,m.l)*.8;c.strokeStyle='#c9a24a';c.lineWidth=2;for(let i=0;i<8;i++){const a=i/8*6.28+tm*.3;D.ci(c,m.x+Math.cos(a)*m.r*.8,m.y+Math.sin(a)*m.r*.5,7,'#8a7a5a')}c.beginPath();c.ellipse(m.x,m.y,m.r,m.r*.62,0,0,7);c.stroke();D.tx(c,'八陣',m.x,m.y,16,'#c9a24a88');c.restore()}
        G.Z.forEach(z=>{c.save();c.globalAlpha=Math.min(1,z.l)*.5;SP.glow(c,z.x,z.y,z.r*1.2,'#ff6f3c',.9);for(let i=0;i<4;i++){const a=i*1.6+tm*3;D.ci(c,z.x+Math.cos(a)*z.r*.5,z.y+Math.sin(a)*z.r*.3-Math.abs(Math.sin(tm*8+i))*6,4,'#ffd166')}c.restore()});
        if(G.spike){for(let i=0;i<9;i++){const sx=24+i*44;D.ln(c,sx-12,G.spike.y+8,sx+12,G.spike.y-8,4,'#a0785a');D.ln(c,sx-12,G.spike.y-8,sx+12,G.spike.y+8,4,'#8a6040')}}
        // 陣位
        KSLOT.forEach((p,i)=>{c.save();c.setLineDash([4,5]);c.beginPath();c.ellipse(p[0],p[1]+14,26,9,0,0,7);c.strokeStyle=drag?'#ffd166aa':'#ffffff30';c.lineWidth=1.5;c.stroke();c.restore()});
        kCart(c,KCART[0],KCART[1],tm,hurtT);
        G.E.slice().sort((a,b)=>a.y-b.y).forEach(e=>kFoe(c,e,tm));
        // 武將
        G.gens.forEach((g,i)=>{if(drag&&drag.i===i)return;let gx=g.x,gy=g.y;
          if(g.dash){const k=g.dash.t/g.dash.d;if(g.dash.pts){const pts=[[g.x,g.y],...g.dash.pts,[g.x,g.y]],seg=k*(pts.length-1),si=Math.min(pts.length-2,Math.floor(seg)),f=seg-si;gx=pts[si][0]+(pts[si+1][0]-pts[si][0])*f;gy=pts[si][1]+(pts[si+1][1]-pts[si][1])*f}
            else{const f=k<.5?k*2:2-k*2;gx=g.x+(g.dash.x-g.x)*f;gy=g.y+(g.dash.y-g.y)*f}}
          if(g.rage>0)SP.glow(c,gx,gy,36,'#ff6f61',.35);jnGen(c,g,gx,gy,1.05,tm,g.anim>0?g.ang:-Math.PI/2,{anim:g.anim,stun:g.stun>0});
          const bk=Object.keys(g.b);bk.forEach((k,j)=>{const w=KB.find(b=>b[0]===k);D.ci(c,g.x-((bk.length-1)*7)+j*14,g.y+30,6,'#0a0e14cc');kWIcon(c,k,g.x-((bk.length-1)*7)+j*14,g.y+30,9)})});
        if(drag&&G.gens[drag.i]){const g=G.gens[drag.i];c.globalAlpha=.85;jnGen(c,g,A.ptr.x,A.ptr.y-12,1.1,tm,-Math.PI/2,{});c.globalAlpha=1}
        // 特效
        G.F.forEach(f=>{const a=f.l/f.ml;c.save();c.globalAlpha=Math.max(0,a);
          if(f.k==='thrust'||f.k==='arrow'){D.ln(c,f.x,f.y,f.x2,f.y2,f.w*(f.k==='thrust'?a:1),f.c);if(f.k==='thrust')SP.glow(c,f.x2,f.y2,14,f.c,.8)}
          else if(f.k==='arc'){c.beginPath();c.arc(f.x,f.y,f.r*(1.05-a*.2),Math.PI*1.05,Math.PI*1.95);c.lineWidth=10*a+2;c.strokeStyle=f.c;c.stroke()}
          else if(f.k==='smash'){D.ci(c,f.x,f.y,(1-a)*40+8,f.c+'66')}
          else if(f.k==='ring'){c.beginPath();c.arc(f.x,f.y,f.r*(1.1-a*.3),0,7);c.lineWidth=3;c.strokeStyle=f.c;c.stroke()}
          else if(f.k==='trail'){c.beginPath();f.pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=12*a;c.strokeStyle=f.c+'aa';c.lineCap='round';c.stroke()}
          else if(f.k==='firewall'){for(let i=0;i<20;i++){const fx=i*21,h=30+Math.sin(i*1.7+tm*20)*12;SP.glow(c,fx,f.y-h*.3,h,'#ff6f3c',.9);D.ci(c,fx,f.y,6,'#ffd166')}}
          c.restore()});
        G.P.forEach(p=>{if(p.k==='bolt'){c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx));D.ln(c,-8,0,6,0,2.5,'#e8e0ff');SP.poly(c,[[9,0],[3,-3],[3,3]],'#d9b8ff');c.restore()}
          else if(p.k==='wave'){c.save();c.globalAlpha=.85;c.beginPath();c.ellipse(p.x,p.y,p.w,14,0,Math.PI,0);c.lineWidth=6;c.strokeStyle='#7dffa0';c.stroke();SP.glow(c,p.x,p.y,p.w,'#7dffa0',.4);c.restore()}
          else if(p.k==='fb'){const x=p.sx+(p.tx-p.sx)*p.p,y=p.sy+(p.ty-p.sy)*p.p-Math.sin(p.p*Math.PI)*70;SP.glow(c,x,y,18,'#ff8a3c',.9);D.ci(c,x,y,6,'#ffe08a')}
          else if(p.k==='foe'){D.ci(c,p.x,p.y,3,'#ff6f61');D.ln(c,p.x,p.y,p.x+(p.x-KCART[0])*.04,p.y-8,1.5,'#ffb3a8')}});
        // 兵器箱
        G.boxes.forEach(b=>{const bob=Math.sin(tm*5+b.x)*3;c.save();c.globalAlpha=Math.min(1,b.l);SP.glow(c,b.x,b.y+bob,26,'#ffd166',.5+.2*Math.sin(tm*6));D.rr(c,b.x-13,b.y-10+bob,26,20,4,'#8a5a2a');D.rr(c,b.x-13,b.y-10+bob,26,7,3,'#c98a4a');D.rr(c,b.x-3,b.y-6+bob,6,8,2,'#ffd166');c.restore()});
        if(G.freeze>0){c.fillStyle=`rgba(200,220,255,${Math.min(.18,G.freeze*.08)})`;c.fillRect(0,0,400,520);D.tx(c,'空城計：敵軍不敢前進',200,120,14,'#e8f4ff')}
        if(G.wind>0){c.strokeStyle='#ffffff40';c.lineWidth=2;for(let i=0;i<8;i++){const wy=(i*80+tm*200)%560;c.beginPath();c.moveTo(0,wy);c.quadraticCurveTo(200,wy-30,400,wy);c.stroke()}}
        // 上方資訊
        D.rr(c,8,8,384,40,12,'#0a0e14cc');D.tx(c,G.phase==='prep'?`第 ${n+1} 關・${KCH[G.ch]}`:`第 ${Math.min(Math.max(1,G.wave),G.W)} / ${G.W} 波`,18,28,14,'#fff','left');
        D.tx(c,KWX[G.wx][0],148,28,13,'#ffd166');
        SP.heart(c,176,28,7,'#ff6f61');D.bar(c,188,22,196,12,G.hp/G.mhp,G.hp/G.mhp>.4?'#8ac926':'#ff6f61');D.tx(c,`${Math.ceil(G.hp)}`,286,28,10,'#fff');
        // 下方錦囊列
        D.rr(c,8,582,384,56,14,'#0a0e14cc');D.tx(c,'謀略',32,596,11,'#7ee0c3');D.bar(c,14,606,84,10,G.plan/100,'#7ee0c3');D.tx(c,`${Math.floor(G.plan)}`,56,626,11,'#c9f5e8');
        G.kn.forEach((k,i)=>{const r=knR(i),ok=G.plan>=KN[k][2]&&G.phase==='fight';D.rr(c,...r,10,ok?'#ffd166':'#2a3440');D.tx(c,KN[k][1],r[0]+r[2]/2,r[1]+16,14,ok?'#3a2208':'#8a9ab0');D.tx(c,`謀略 ${KN[k][2]}`,r[0]+r[2]/2,r[1]+34,10,ok?'#5a3a10':'#6a7a90')});
        if(banner){const a=Math.min(1,banner.l*2);c.globalAlpha=a;D.rr(c,40,180,320,56,16,'#0a0e14dd');D.tx(c,banner.s,200,208,21,'#ffd166');c.globalAlpha=1}
        if(G.phase==='fight'&&G.wave===1&&G.t<5)D.tx(c,'拖武將可以換陣位・點錦囊施計・點掉落的兵器箱',200,540-68,11,'#ffffffaa');
        c.restore();
        if(G.phase==='prep')drawPrep(c,tm);
        if(G.phase==='pick'&&G.cards)drawPick(c,tm);
      }});
    function drawPrep(c,tm){c.fillStyle='#070b0ef0';c.fillRect(0,0,400,640);
      D.tx(c,`第 ${n+1} 關・${KCH[G.ch]}`,200,30,20,'#fff');D.tx(c,`${G.W} 波${G.boss?`・敵將 ${KBOSS[G.ch][0]}（${KBOSS[G.ch][1]}）`:''}・天氣 ${KWX[G.wx][0]}`,200,56,12,'#c9d6e8');
      SP.coin(c,30,80,7);D.tx(c,`${sv.gold}`,42,81,14,'#ffd166','left');D.tx(c,`出戰 ${sv.dep.length} / ${kCap(n)}（點卡片選人）`,388,81,12,'#7ee0c3','right');
      KG.forEach((g,k)=>{const [x,y,w,h]=cR(k),id=g.id,own=owned(id),on=sv.dep.includes(id),sh=sv.sh[id]|0;
        D.rr(c,x,y,w,h,12,on?'#3a3020':'#141c24');if(on){c.lineWidth=2.5;c.strokeStyle='#ffd166';c.beginPath();c.roundRect?c.roundRect(x,y,w,h,12):c.rect(x,y,w,h);c.stroke();}
        c.save();if(!own)c.globalAlpha=.45;jnGen(c,{d:g},x+30,y+42,1.15,tm,-Math.PI/2+.5,{});c.restore();
        D.tx(c,g.n,x+58,y+16,15,own?'#fff':'#8a9ab0','left');if(on)D.tx(c,'出戰',x+w-38,y+16,11,'#ffd166','right');
        D.rr(c,x+w-30,y+5,24,20,8,'#2a3440');D.tx(c,'?',x+w-18,y+15,12,'#c9d6e8');
        D.tx(c,`${g.w}${own?` Lv${sv.wl[id]}`:''}`,x+58,y+35,12,own?'#ffd166':'#7a8aa0','left');
        D.tx(c,own?(sv.wl[id]<5?`下級：${g.m[sv.wl[id]]}`:g.m[4]):g.m[0],x+58,y+52,10,'#9fb4c8','left');
        if(!own){D.bar(c,x+8,y+70,w-16,18,sh/10,sh>=10?'#ffd166':'#5a6a80');D.tx(c,sh>=10?'點這裡招募！':`碎片 ${sh} / 10`,x+w/2,y+79,11,sh>=10?'#3a2208':'#fff');return}
        const wl=sv.wl[id],c1=kWCost(wl),okW=wl<5&&sh>=c1[0]&&sv.gold>=c1[1],tl=sv.tl[id]|0,c2=kTCost(tl),okT=tl<20&&sv.gold>=c2;
        D.rr(c,x+6,y+66,86,24,8,okW?'#ffd166':'#2a3440');D.tx(c,wl>=5?'專武已滿':`專武 ◆${sh}/${c1[0]}`,x+49,y+72,10,okW?'#3a2208':'#c9d6e8');if(wl<5)D.tx(c,`● ${c1[1]}`,x+49,y+84,9,okW?'#5a3a10':'#8a9ab0');
        D.rr(c,x+94,y+66,84,24,8,okT?'#7ee0c3':'#2a3440');D.tx(c,`修練 Lv${tl}`,x+136,y+72,10,okT?'#0a2a20':'#c9d6e8');D.tx(c,tl>=20?'已滿':`● ${c2}`,x+136,y+84,9,okT?'#1a4a3a':'#8a9ab0')});
      // 羈絆
      const has=id=>sv.dep.slice(0,kCap(n)).includes(id),tg=['zy','gy','zf','hz','mc'].filter(has).length,bs=[];
      if(has('gy')&&has('zf'))bs.push('桃園情義：關張攻擊 +20%');if(tg>=3)bs.push('五虎：全員暴擊 +10%');if(has('yy')&&has('pt'))bs.push('奇謀：謀略累積 +40%');if(has('zy')&&has('mc'))bs.push('雙槍：趙馬出手 +15%');
      D.tx(c,bs.length?'羈絆 '+bs.join('・'):'羈絆：關張／三位五虎／月英＋龐統／趙雲＋馬超 一起出戰有加成',200,512,10,bs.length?'#ffd166':'#7a8aa0');
      D.tx(c,'過關拿金錢＋碎片：碎片招募武將、升專武（改變攻擊方式）',200,532,10,'#9fb4c8');
      const cc=kCarCost(sv.car),okC=sv.car<5&&sv.gold>=cc;D.rr(c,...carR,12,okC?'#c98a4a':'#2a3440');D.tx(c,`加固車駕 Lv${sv.car}`,carR[0]+91,carR[1]+19,14,okC?'#2a1408':'#c9d6e8');D.tx(c,sv.car>=5?'已滿・血量 +10':`● ${cc}・血量 +2`,carR[0]+91,carR[1]+39,11,okC?'#3a2208':'#8a9ab0');
      D.btn(c,...goR,'出征！','#ffd166');
      if(dlg!==null){const g=KG[dlg];c.fillStyle='#000c';c.fillRect(0,0,400,640);D.rr(c,30,150,340,300,16,'#18222c');jnGen(c,{d:g},80,210,1.6,tm,-1,{});D.tx(c,`${g.n}・${g.w}`,120,196,18,'#ffd166','left');D.tx(c,g.kind==='melee'?'近戰・站前排':'遠程・站後排',120,220,12,'#9fb4c8','left');
        g.m.forEach((s,i)=>{const got=(sv.wl[g.id]|0)>i;D.rr(c,46,256+i*34,308,28,8,got?'#3a3020':'#222c36');D.tx(c,`Lv${i+1}`,58,270+i*34,12,got?'#ffd166':'#6a7a90','left');D.tx(c,s,96,270+i*34,12,got?'#fff':'#8a9ab0','left')});
        D.tx(c,'點任意處關閉',200,432,11,'#7a8aa0')}}
    function drawPick(c,tm){c.fillStyle='#05080ad8';c.fillRect(0,0,400,640);D.tx(c,G.open?'開局軍械：選一件':'選一件兵器',200,150,24,'#ffd166');D.tx(c,G.open?'基本兵器每局隨機，掛在武將身上':`已守住 ${G.wave} 波，下一波更強`,200,180,13,'#c9d6e8');
      G.cards.forEach((o,k)=>{const [x,y,w,h]=pkR(k),bob=Math.sin(tm*3+k)*3,W=o.k==='w'?KB[o.w]:KBG[o.w];SP.card(c,x,y+bob,w,h,W[2],{ah:86});
        kWIcon(c,W[0],x+w/2,y+bob+46,34);
        if(o.k==='w'){const g=G.gens[o.g],lv=(g.b[W[0]]|0)+1;jnGen(c,g,x+24,y+bob+78,.7,tm,-Math.PI/2,{});D.tx(c,`給 ${g.d.n}`,x+w/2+8,y+bob+100,12,'#1a1020');D.tx(c,`${W[1]} Lv${lv}`,x+w/2,y+bob+122,15,'#1a1020')}
        else D.tx(c,W[1],x+w/2,y+bob+118,16,'#1a1020');
        c.font='700 11px -apple-system,"PingFang TC",system-ui,sans-serif';const wds=[''];for(const ch of W[3]){const L=wds.length-1;if(c.measureText(wds[L]+ch).width>w-16)wds.push(ch);else wds[L]+=ch}
        wds.forEach((s,i)=>D.tx(c,s,x+w/2,y+bob+146+i*16,11,'#2a1a40'))})}
    return{destroy:A.stop,_G:G,gift(){if(G.phase!=='fight')return'';return G.gift()},giftAt:[25,70]};
  }};
jinnang.twists=[{ch:0,title:'錦囊妙計',desc:'擊倒敵人累積謀略，點下方錦囊施放火計、空城計、借東風等'},{ch:1,title:'天候與弓手',desc:'每關天氣不同；敵方弓手會停在遠處射車駕'},
  {ch:2,title:'術士',desc:'敵方術士會幫附近同伴回血，優先打掉'},{ch:3,title:'衝車',desc:'衝車很硬，撞到車駕扣 3 滴血'},{ch:4,title:'敵將分身',desc:'敵將倒下會分出兩個援兵'},{ch:5,title:'全能大都督',desc:'敵將輪流用出召喚、衝鋒、火攻、鐵壁、踐踏'}];

