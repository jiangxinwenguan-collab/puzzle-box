/* ========== v21 玩法模式：自由選關、每日挑戰、星軌跑團（分岔路線＋三顆心）、限時衝刺 ========== */
const MODES=(()=>{
  const MK='puzzlebox.modes';let M={};try{M=JSON.parse(localStorage.getItem(MK)||'{}')}catch(e){}
  M.run=M.run||{};M.daily=M.daily||{};M.blitz=M.blitz||{};M.days=M.days||{};
  const sv=()=>{try{localStorage.setItem(MK,JSON.stringify(M))}catch(e){}};
  const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
  const hsh=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
  const dailyN=g=>20+hsh(today()+g.id)%120;
  const streak=()=>{let k=0;const d=new Date();for(;;){const t=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;if(!M.days[t])break;k++;d.setDate(d.getDate()-1)}return k};
  const S={k:null};const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));const cl=n=>Math.max(0,Math.min(TOTAL-1,n));
  const HEART='❤';
  let tmr=0,chip=null;
  function stopBlitz(){clearInterval(tmr);tmr=0;if(chip)chip.remove();chip=null}
  function quit(){S.k=null;stopBlitz()}
  const ok=g=>g&&!g.lobby&&!g.endless;
  function start(g,k){
    quit();S.k=k;S.g=g;
    if(k==='daily'){S.n=dailyN(g);play(g,S.n)}
    if(k==='league'){play(g,0)}
    if(k==='run'){S.hp=3;S.st=1;S.sc=0;S.d=ri(0,6);play(g,S.d)}
    if(k==='blitz'){S.t=180;S.cnt=0;S.sc=0;S.d=ri(0,8);play(g,S.d);
      chip=document.createElement('div');chip.className='mchip';document.body.appendChild(chip);
      const tick=()=>{if(S.k!=='blitz'||curG!==g||!$('play').classList.contains('on')){if(!$('ov').classList.contains('on'))quit();return}
        if($('ov').classList.contains('on')||PAUSED)return;S.t--;chip.textContent=`⏱ ${Math.floor(S.t/60)}:${String(S.t%60).padStart(2,'0')}　過關 ${S.cnt}`;chip.classList.toggle('hot',S.t<=20);
        if(S.t<=0)blitzEnd()};tick();S.t++;tmr=setInterval(tick,1000)}
  }
  function blitzEnd(){const g=S.g;stopBlitz();stop();const nb=S.cnt>(M.blitz[g.id]||0);if(nb)M.blitz[g.id]=S.cnt;sv();S.k=null;
    over('時間到！',`3 分鐘過了 ${S.cnt} 關、拿 ★${S.sc}${nb?'・新紀錄！':`（最佳 ${M.blitz[g.id]} 關）`}`,true,
      ['再衝一次',()=>start(g,'blitz')],['回到關卡',()=>levels(g)]);if(nb)FX.confetti(['#ffd166','#fff','#4cc9f0'])}
  function over(t,p,good,a,b,extra){
    $('ocard').classList.toggle('lose',!good);$('olv').textContent=`${S.g?S.g.name:curG.name}・${S.lbl||''}`;$('ot').textContent=t;$('os').hidden=true;$('op').textContent=p;
    $('oa').textContent=a[0];$('oa').onclick=a[1];$('ob').textContent=b[0];$('ob').onclick=b[1];$('ob').hidden=false;$('oa').hidden=false;
    pick(extra);$('ov').classList.add('on')}
  function pick(list){let el=$('orun');if(!el){el=document.createElement('div');el.id='orun';$('op').after(el)}
    el.innerHTML='';el.hidden=!list;if(!list)return;
    list.forEach(([ic,t,d,fn])=>{const b=document.createElement('button');b.innerHTML=`<i>${ic}</i><b>${t}</b><small>${d}</small>`;b.onclick=fn;el.appendChild(b)})}
  const hearts=()=>HEART.repeat(S.hp)+'<span style="opacity:.25">'+HEART.repeat(3-S.hp)+'</span>';
  function runNext(dd,bonus,heal){S.st++;if(heal)S.hp=Math.min(3,S.hp+1);S.mul=bonus;S.d=cl(S.d+dd+ri(-1,1));play(S.g,S.d)}
  function runEnd(){const g=S.g;const nb=S.sc>(M.run[g.id]||0);if(nb)M.run[g.id]=S.sc;sv();S.k=null;
    over('跑團結束',`走到第 ${S.st} 站，總共 ★${S.sc}${nb?'・新紀錄！':`（最佳 ★${M.run[g.id]}）`}`,nb,['回到關卡',()=>levels(g)],['再跑一次',()=>start(g,'run')])}
  /* 掛到共用的過關／失敗畫面 */
  const W=ui.win,L=ui.lose;
  ui.win=function(s,text){W.call(ui,s,text);if(!S.k)return;const g=S.g;const k=S.k;
    setTimeout(()=>{if(S.k!==k)return;s=Math.max(2,Math.min(3,s||2));
      if(k==='daily'){const t=today();M.daily[g.id]={d:t,s:Math.max(s,(M.daily[g.id]&&M.daily[g.id].d===t?M.daily[g.id].s:0))};M.days[t]=1;sv();S.k=null;
        $('ot').textContent='每日挑戰完成！';$('op').textContent=`${text}・連續挑戰 ${streak()} 天`;$('ob').textContent='回到關卡';$('ob').onclick=()=>levels(g);$('oa').textContent='再玩一次';$('oa').onclick=()=>start(g,'daily');pick(null)}
      if(k==='run'){const got=s*(S.mul||1);S.sc+=got;
        $('ot').innerHTML=`第 ${S.st} 站突破！`;$('op').innerHTML=`+★${got}　累計 ★${S.sc}　${hearts()}<br>選下一段路：`;
        $('ob').hidden=true;$('oa').textContent='見好就收';$('oa').onclick=runEnd;
        const rest=S.hp<3?['🔥','營火休息','回 1 顆心・難度 +3',()=>runNext(3,1,1)]:['🎁','寶箱小徑','這站星星 ×2・難度 +4',()=>runNext(4,2)];
        pick([['🌿','平穩小路','難度 +2',()=>runNext(2,1)],['⛰️','險峻山路','難度 +8・星星 ×3',()=>runNext(8,3)],rest])}
      if(k==='blitz'){S.cnt++;S.sc+=s;S.t+=10;$('ov').classList.remove('on');JOY.pop(`+1 關・+10 秒`,'#ffd166');S.d=cl(S.d+ri(2,4));setTimeout(()=>{if(S.k==='blitz')play(g,S.d)},350)}
    },520)};
  ui.lose=function(title,text){L.call(ui,title,text);if(!S.k)return;const g=S.g,k=S.k;
    setTimeout(()=>{if(S.k!==k)return;
      if(k==='daily'){$('oa').textContent='回到關卡';$('ob').onclick=()=>start(g,'daily')}
      if(k==='run'){S.hp--;if(S.hp<=0)return runEnd();
        $('op').innerHTML=`${text}<br>失去 1 顆心：${hearts()}`;$('ob').textContent='換一關再拚';$('ob').onclick=()=>{S.d=cl(S.d+ri(-2,1));play(g,S.d)};$('oa').textContent='結束跑團';$('oa').onclick=runEnd}
      if(k==='blitz'){$('ov').classList.remove('on');JOY.pop('換一關！','#ff8fa3');S.d=cl(S.d-1+ri(-1,1));setTimeout(()=>{if(S.k==='blitz')play(g,S.d)},350)}
    },470)};
  /* 標題列顯示模式 */
  const P=play;play=function(g,n){P(g,n);pick(null);$('ob').hidden=false;
    const lbl=!S.k?'':S.k==='league'?`黑洞聯賽 Lv ${hLoad().lg+1}`:S.k==='daily'?'每日挑戰':S.k==='run'?`跑團第 ${S.st} 站`:'限時衝刺';S.lbl=lbl;
    if(lbl){$('ttl').innerHTML=`${g.name}<small>${lbl}${S.k==='league'?'':`・難度 ${n+1}`}</small>`;const it=$('intro');it.firstChild.innerHTML=`<small>${g.name}</small>${lbl}`}};
  /* 選關畫面的模式卡 */
  const LV=levels;levels=function(g){quit();LV(g);let box=$('modes');
    if(!box){box=document.createElement('div');box.id='modes';$('hero').after(box)}
    if(!ok(g)){box.innerHTML='';return}
    const t=today(),dd=M.daily[g.id],dDone=dd&&dd.d===t;
    const cards=[['daily','📅','每日挑戰',dDone?`今天完成 ${'★'.repeat(dd.s)}・連續 ${streak()} 天`:`今天的特選關（難度 ${dailyN(g)+1}）`],
      ['run','🗺️','星軌跑團',`三顆心、分岔路線、越走越難${M.run[g.id]?`・最佳 ★${M.run[g.id]}`:''}`]];
    if(g.id==='hole'){const hs=hLoad();cards.unshift(['league','🏆','黑洞聯賽',`拿第一就升級，對手個性越來越刁鑽・目前 Lv ${hs.lg+1}`])}
    if(g.cat!=='act')cards.push(['blitz','⏱','限時衝刺',`3 分鐘能過幾關？${M.blitz[g.id]?`最佳 ${M.blitz[g.id]} 關`:'過一關 +10 秒'}`]);
    box.innerHTML=`<h4>其他玩法<small>關卡全部開放，想玩哪關點哪關</small></h4>`+cards.map(([k,ic,tt,d])=>`<button data-m="${k}"><i>${ic}</i><b>${tt}</b><small>${d}</small></button>`).join('');
    box.onclick=e=>{const b=e.target.closest('button[data-m]');if(b)start(g,b.dataset.m)};
    if(g.shop)g.shop(box,()=>{const sc=box.closest('.scroll'),y=sc&&sc.scrollTop;levels(g);if(sc)sc.scrollTop=y})};
  return{S,start,quit,dailyN};
})();
/* ========== v24 工坊升級：動作遊戲共用的永久成長（三條分支、每贏一場賺星晶） ========== */
const GROW=(()=>{
  const K='puzzlebox.grow';let G={};try{G=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
  const sv=()=>{try{localStorage.setItem(K,JSON.stringify(G))}catch(e){}};
  const DEF={};const rec=id=>G[id]||(G[id]={c:0,up:{}});
  const lv=(id,k)=>(rec(id).up[k]|0);
  const cost=l=>5+l*5;
  function panel(g){const d=DEF[g.id];if(!d)return'';const r=rec(g.id);
    return`<div class="grw"><h4>工坊升級<small>每贏一場賺星晶 ◆ ${r.c}，永久變強，${d.length} 條路線自由搭配</small></h4>${d.map(([bn,bc,list])=>`<div class="gbr"><b style="color:${bc}">${bn}</b>${list.map(u=>{const l=lv(g.id,u[0]),mx=l>=3,c=cost(l);
      return`<button data-gu="${u[0]}" ${mx||r.c<c?'disabled':''}><span>${u[1]} <i>${'●'.repeat(l)}${'○'.repeat(3-l)}</i></span><small>${u[2]}</small><em>${mx?'已滿':'◆ '+c}</em></button>`}).join('')}</div>`).join('')}</div>`}
  function buy(g,k){const r=rec(g.id),l=lv(g.id,k),c=cost(l);if(l<3&&r.c>=c){r.c-=c;r.up[k]=l+1;sv();[660,880].forEach((f,q)=>beep(f,0.1,'sine',0.06,q*0.07));return true}return false}
  function earn(id,n){const r=rec(id);r.c+=n;sv()}
  return{DEF,lv,panel,buy,earn,has:id=>!!DEF[id]};
})();
const PK=(id,k)=>GROW.lv(id,k);
GROW.DEF.paint=[['能量系','#ffd447',[['regen','能量泉','能量回復 +8%'],['cap','開局存款','開局多 1.5 能量']]],['兵種系','#3ad0ff',[['tank','厚甲坦克','坦克多 1 點血'],['bomb','大號炸彈','2 級起爆炸範圍變大，3 級便宜 1 點']]],['道具系','#ff9fd2',[['buck','油漆桶','油漆桶更常出現'],['trail','濺漆','士兵走路有機率順便塗旁邊']]]];
GROW.DEF.bag=[['戰士系','#ff5a6e',[['hp','強壯體格','生命上限 +6'],['crit','要害打擊','暴擊率 +6%']]],['收納系','#ffd447',[['kit','老練行囊','開局多 3 金幣'],['rest','戰間休息','每波之間多回 3 血']]],['煉金系','#5ee07a',[['potion','濃縮藥水','藥水類道具每次多回 1 血'],['bomb','烈性炸藥','炸彈開場爆炸 +3']]]];
GROW.DEF.hexdef=[['經濟系','#ffd447',[['coin','戰備金','開局多 8 金幣'],['bounty','賞金獵人','打怪金幣 +15%']]],['砲塔系','#b388ff',[['range','鷹眼','砲塔射程 +8'],['rate','快速裝填','砲塔出手更快 6%']]],['守城系','#3ad0ff',[['lives','厚城牆','多 2 條命'],['start','預備砲台','開局免費送 1 座 1 級塔']]]];
GROW.DEF.kings=[['攻擊系','#ff5a6e',[['atk','重拳','點擊傷害提高'],['ult','必殺奧義','必殺傷害 +4']]],['防禦系','#3ad0ff',[['hp','鐵壁','生命 +2'],['guard','反射格擋','沒閃開時有機率擋下']]],['能量系','#ffd447',[['charge','氣力循環','攻擊和閃避充能更多']]]];
GROW.DEF.gears=[['經濟系','#ffd447',[['gold','開工資金','開局多 3 金幣'],['bounty','廢鐵回收','每波結束多 2 金幣']]],['齒輪系','#f8961e',[['start','傳家齒輪','開局送一顆 2 齒弓箭齒輪'],['lucky','幸運鑄模','商店更常出現 2 齒齒輪']]],['核心系','#ff6f61',[['rpm','高轉速核心','全部齒輪轉速 +6%'],['wall','強化工廠','工廠血量 +2']]]];
GROW.DEF.crowd=[['火力系','#ff5a6e',[['rate','連發砲管','發射速度 +8%'],['charge','蓄力核心','王牌炮充得更快']]],['增幅系','#5ee07a',[['gate','門的祝福','穿過加成門時有機率多 1 個'],['goldg','點金','黃金門更常出現']]],['城防系','#3ad0ff',[['hp','加厚城門','生命 +2']]]];
GROW.DEF.blast=[['火力系','#ff5a6e',[['rate','速射砲','射速 +8%'],['power','重彈頭','每發傷害 +12%'],['spread','開場散射','開局就有幾秒三向散射']]],['縮小系','#8fdcff',[['slim','精簡機身','砲台體積 -5%'],['needle','小身高壓','砲台越小，傷害加成越多']]],['巨大系','#ff8a3c',[['bulk','大塊頭','被迫變大時，傷害再 +20%'],['digest','消化快','被迫變大的時間縮短 20%']]],['生存系','#3ad0ff',[['lives','備用砲台','多 1 條命'],['shield','防護罩','被打中後無敵時間更長']]],['卡片系','#ffd447',[['reroll','重抽券','每關可以多重抽強化卡 1 次'],['drop','幸運星','愛心更常掉出來']]]];
GROW.DEF.survivor=[['火力系','#ff5a6e',[['rate','連射訓練','開局攻速 +8%'],['pierce','穿甲彈','子彈多穿透 1 隻']]],['生存系','#3ad0ff',[['hp','強健體魄','血量上限 +1'],['regen','自癒','每隔一段時間回 1 格血']]],['成長系','#5ee07a',[['mag','寶石磁鐵','吸寶石範圍 +25%'],['start','老兵開局','開局先送 1 張能力卡']]]];

{const W=ui.win;ui.win=function(s,text){W.call(ui,s,text);const g=curG;if(!g||!GROW.has(g.id)||g.endless)return;const gain=Math.max(2,Math.min(3,s||2))+1+Math.floor((g.free?Math.min(150,prog(g).done):curN)/15);GROW.earn(g.id,gain);setTimeout(()=>{const op=$('op');if(op&&!op.textContent.includes('星晶'))op.textContent+=`・工坊星晶 +${gain}`},560)}}
{const LV=levels;levels=function(g){LV(g);if(!GROW.has(g.id)||g.lobby&&!g.free)return;const box=$('modes');if(!box)return;let el=box.querySelector('.grw');const h=GROW.panel(g);
  if(el)el.outerHTML=h;else box.insertAdjacentHTML('beforeend',h);box.querySelector('.grw').onclick=e=>{const b=e.target.closest('[data-gu]');if(b&&!b.disabled&&GROW.buy(g,b.dataset.gu)){const y=$('modes').closest('.scroll')?.scrollTop;levels(g);const sc=$('modes').closest('.scroll');if(sc&&y!=null)sc.scrollTop=y}}}}
/* ========== 遊戲內美術 v2：星光風外框、益智物件造型、動作類動態氛圍 ========== */
{
const U=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' ${s}</svg>`)}")`;
/* --- SVG 共用漸層與材質 --- */
document.getElementById('fEmb').parentNode.insertAdjacentHTML('beforeend',`
<radialGradient id="gGloss" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
<linearGradient id="gGlossL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<linearGradient id="gPipe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3340"/><stop offset=".3" stop-color="#8e9fb4"/><stop offset=".42" stop-color="#eef4fb"/><stop offset=".58" stop-color="#7d8ea4"/><stop offset="1" stop-color="#232b36"/></linearGradient>
<linearGradient id="gPipeW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#06304e"/><stop offset=".3" stop-color="#2aa6e0"/><stop offset=".42" stop-color="#d6f6ff"/><stop offset=".58" stop-color="#36b6ea"/><stop offset="1" stop-color="#062a44"/></linearGradient>
<radialGradient id="gPipeC" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#f4f8fc"/><stop offset=".5" stop-color="#8e9fb4"/><stop offset="1" stop-color="#2a3340"/></radialGradient>
<radialGradient id="gPipeWC" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#e0f8ff"/><stop offset=".5" stop-color="#36b6ea"/><stop offset="1" stop-color="#06304e"/></radialGradient>
<linearGradient id="gBand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3a12"/><stop offset=".4" stop-color="#ffd98a"/><stop offset=".6" stop-color="#c98a2a"/><stop offset="1" stop-color="#4a2e0e"/></linearGradient>
<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#ffc94a"/><stop offset="1" stop-color="#9a5a08"/></linearGradient>
<linearGradient id="gMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#cfe6ff"/><stop offset=".5" stop-color="#8fb6e8"/><stop offset=".62" stop-color="#e8f4ff"/><stop offset="1" stop-color="#9ec4f0"/></linearGradient>
<radialGradient id="gNode" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffd6f0"/><stop offset=".8" stop-color="#c25aa8"/><stop offset="1" stop-color="#6a1f60"/></radialGradient>
<radialGradient id="gNodeOn" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffe9a8"/><stop offset=".8" stop-color="#ffb703"/><stop offset="1" stop-color="#9a5a08"/></radialGradient>
<linearGradient id="gCov" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe08a"/><stop offset=".18" stop-color="#4fb85e"/><stop offset=".2" stop-color="#8a6a42"/><stop offset="1" stop-color="#5a4028"/></linearGradient>
<linearGradient id="gOpen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d12"/><stop offset=".25" stop-color="#4a3420"/><stop offset="1" stop-color="#5e4429"/></linearGradient>
<linearGradient id="gStoneT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c6f92"/><stop offset=".12" stop-color="#46587a"/><stop offset="1" stop-color="#2c3a56"/></linearGradient>
<linearGradient id="gCrate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2b866"/><stop offset="1" stop-color="#b8702a"/></linearGradient>
<linearGradient id="gCrateOn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f27a"/><stop offset="1" stop-color="#5a9a1e"/></linearGradient>
<linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f6a"/><stop offset="1" stop-color="#2a2d52"/></linearGradient>
<pattern id="pStone" width="60" height="40" patternUnits="userSpaceOnUse"><rect width="60" height="40" fill="#2a2440"/><rect x="2" y="2" width="36" height="16" rx="4" fill="#3d3560"/><rect x="40" y="2" width="18" height="16" rx="4" fill="#352e55"/><rect x="2" y="22" width="16" height="16" rx="4" fill="#352e55"/><rect x="20" y="22" width="38" height="16" rx="4" fill="#3d3560"/><rect x="2" y="2" width="36" height="3" rx="1.5" fill="#ffffff14"/><rect x="20" y="22" width="38" height="3" rx="1.5" fill="#ffffff14"/></pattern>
<pattern id="pGrain" width="90" height="30" patternUnits="userSpaceOnUse"><path d="M0 8Q22 2 45 9T90 8M0 19Q30 14 50 21T90 18M0 27Q20 24 40 28T90 27" fill="none" stroke="#5a2a08" stroke-opacity=".22" stroke-width="2"/></pattern>`);

/* --- 益智類舞台裝飾（每種主題一組角落擺設） --- */
const DECO={
wood:U(`width='400' height='640' viewBox='0 0 400 640'><defs><radialGradient id='l' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='#ffe6a8' stop-opacity='.35'/><stop offset='1' stop-color='#ffe6a8' stop-opacity='0'/></radialGradient></defs><circle cx='330' cy='40' r='150' fill='url(#l)'/><g transform='translate(352 600)'><ellipse cy='26' rx='30' ry='8' fill='#000' opacity='.35'/><path d='M-24 -6H24L18 26H-18Z' fill='#c8643a' stroke='#5a2410' stroke-width='3'/><rect x='-27' y='-12' width='54' height='10' rx='4' fill='#e07a48' stroke='#5a2410' stroke-width='3'/><path d='M0 -12C-4 -40 -30 -46 -40 -40C-28 -36 -12 -30 0 -12ZM0 -12C6 -44 30 -54 42 -46C28 -42 10 -32 0 -12ZM0 -12C0 -40 8 -60 4 -70C-6 -56 -6 -36 0 -12Z' fill='#4fae5a' stroke='#1f5a2a' stroke-width='2.5'/></g><g transform='translate(40 34) rotate(-20)'><rect x='-30' y='-5' width='60' height='10' rx='3' fill='#ffd166' stroke='#5a3a10' stroke-width='2'/><path d='M30 -5L42 0L30 5Z' fill='#f4d4a8' stroke='#5a3a10' stroke-width='2'/><rect x='-34' y='-5' width='8' height='10' rx='2' fill='#ff6f9a' stroke='#5a3a10' stroke-width='2'/></g><g transform='translate(36 606)'><ellipse rx='26' ry='9' fill='#000' opacity='.3' cy='6'/><ellipse rx='22' ry='8' fill='#fff7ea' stroke='#b89a70' stroke-width='2'/><path d='M-14 -2Q0 -12 14 -2' stroke='#d0b080' stroke-width='3' fill='none'/></g>`),
felt:U(`width='400' height='640' viewBox='0 0 400 640'><defs><radialGradient id='l' cx='.5' cy='0' r='1'><stop offset='0' stop-color='#fff3c4' stop-opacity='.28'/><stop offset='1' stop-color='#fff3c4' stop-opacity='0'/></radialGradient></defs><path d='M140 0H260L380 420H20Z' fill='url(#l)'/><g fill='none' stroke='#ffd166' stroke-width='3' opacity='.75'><path d='M8 60V8H60M14 40Q14 14 40 14'/><path d='M392 60V8H340M386 40Q386 14 360 14'/><path d='M8 580V632H60M14 600Q14 626 40 626'/><path d='M392 580V632H340M386 600Q386 626 360 626'/></g><g fill='#ffd166'><circle cx='8' cy='8' r='5'/><circle cx='392' cy='8' r='5'/><circle cx='8' cy='632' r='5'/><circle cx='392' cy='632' r='5'/></g>`),
metal:U(`width='400' height='640' viewBox='0 0 400 640'><g><rect x='0' y='612' width='400' height='28' fill='#1a1f26'/><path d='M-20 640L8 612H30L2 640ZM40 640L68 612H90L62 640ZM100 640L128 612H150L122 640ZM160 640L188 612H210L182 640ZM220 640L248 612H270L242 640ZM280 640L308 612H330L302 640ZM340 640L368 612H390L362 640Z' fill='#ffd166' opacity='.8'/></g><g fill='#aebccc' stroke='#232b36' stroke-width='2'><circle cx='14' cy='14' r='7'/><circle cx='386' cy='14' r='7'/><circle cx='14' cy='596' r='7'/><circle cx='386' cy='596' r='7'/></g><g stroke='#232b36' stroke-width='2'><path d='M10 14H18M382 14H390M10 596H18M382 596H390'/></g><g transform='translate(356 60)'><circle r='26' fill='#e8eef5' stroke='#232b36' stroke-width='4'/><circle r='20' fill='none' stroke='#b8c4d2' stroke-width='2' stroke-dasharray='2 4'/><path d='M0 0L13 -9' stroke='#e63946' stroke-width='3' stroke-linecap='round'/><circle r='4' fill='#232b36'/></g><g opacity='.55'><rect x='-4' y='240' width='26' height='12' rx='4' fill='#6a7a8e'/><rect x='378' y='380' width='26' height='12' rx='4' fill='#6a7a8e'/></g>`),
road:U(`width='400' height='640' viewBox='0 0 400 640'><g transform='translate(28 600)'><path d='M-12 18L-4 -22H4L12 18Z' fill='#ff7a2a' stroke='#401a08' stroke-width='2.5'/><rect x='-8' y='-6' width='16' height='6' fill='#fff'/><rect x='-16' y='16' width='32' height='6' rx='2' fill='#ff7a2a' stroke='#401a08' stroke-width='2.5'/></g><g transform='translate(372 600)'><path d='M-12 18L-4 -22H4L12 18Z' fill='#ff7a2a' stroke='#401a08' stroke-width='2.5'/><rect x='-8' y='-6' width='16' height='6' fill='#fff'/><rect x='-16' y='16' width='32' height='6' rx='2' fill='#ff7a2a' stroke='#401a08' stroke-width='2.5'/></g><g transform='translate(26 38)'><circle r='26' fill='#347a44'/><circle cx='-10' cy='-8' r='14' fill='#4fa860'/><circle cx='8' cy='6' r='12' fill='#2a6a3a'/></g><g transform='translate(376 30)'><circle r='22' fill='#347a44'/><circle cx='-8' cy='-6' r='12' fill='#4fa860'/></g><g fill='#ffd166' opacity='.55'><rect x='0' y='300' width='10' height='40' rx='2'/><rect x='390' y='300' width='10' height='40' rx='2'/></g>`),
paper:U(`width='400' height='640' viewBox='0 0 400 640'><g transform='translate(340 600) rotate(-35)'><rect x='-50' y='-7' width='100' height='14' rx='3' fill='#ffc94a' stroke='#5a3a10' stroke-width='2.5'/><path d='M50 -7L66 0L50 7Z' fill='#f4d4a8' stroke='#5a3a10' stroke-width='2.5'/><path d='M60 -2.4L66 0L60 2.4Z' fill='#333'/><rect x='-58' y='-7' width='10' height='14' rx='2' fill='#ff8fb0' stroke='#5a3a10' stroke-width='2.5'/></g><g transform='translate(30 600) rotate(8)'><rect x='-20' y='-30' width='40' height='60' rx='3' fill='#f9f1c8' stroke='#b89a40' stroke-width='2'/><path d='M-12 -16H12M-12 -6H12M-12 4H8M-12 14H10' stroke='#90a8c8' stroke-width='2'/></g><g fill='none' stroke='#cfd8e6' stroke-width='3' stroke-linecap='round'><path d='M30 24V60Q30 70 40 70Q50 70 50 60V20Q50 12 42 12Q34 12 34 20V56'/></g><g transform='translate(370 40)'><circle r='18' fill='#ffd166' opacity='.9'/><path d='M-6 0L-1 5L7 -5' stroke='#5a3a10' stroke-width='3.5' fill='none' stroke-linecap='round'/></g>`),
lab:U(`width='400' height='640' viewBox='0 0 400 640'><rect x='0' y='86' width='400' height='10' fill='#5a3a24'/><rect x='0' y='96' width='400' height='4' fill='#000' opacity='.35'/><g stroke='#ffffff88' stroke-width='2'><path d='M24 86V56Q24 46 34 46H40Q50 46 50 56V86Z' fill='#66e0a399'/><path d='M70 86L80 52V40H90V52L100 86Z' fill='#ff8fb099'/><path d='M310 86V40H324V86Z' fill='#66c8ff99'/><circle cx='358' cy='70' r='16' fill='#ffd16699'/><rect x='352' y='40' width='12' height='16' fill='none'/></g><g fill='#fff' opacity='.5'><circle cx='34' cy='66' r='2'/><circle cx='86' cy='72' r='2'/><circle cx='354' cy='66' r='3'/></g>`),
sky:U(`width='400' height='640' viewBox='0 0 400 640'><defs><radialGradient id='m' cx='.4' cy='.4' r='.6'><stop offset='0' stop-color='#fffbe8'/><stop offset='1' stop-color='#d8cca8'/></radialGradient><radialGradient id='h' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='#fff3c4' stop-opacity='.35'/><stop offset='1' stop-color='#fff3c4' stop-opacity='0'/></radialGradient></defs><circle cx='336' cy='64' r='80' fill='url(#h)'/><circle cx='336' cy='64' r='28' fill='url(#m)'/><circle cx='326' cy='56' r='5' fill='#c8bc98'/><circle cx='346' cy='72' r='4' fill='#c8bc98'/><g transform='translate(52 590)'><circle r='22' fill='#b388ff'/><ellipse rx='38' ry='8' fill='none' stroke='#ffd6f0' stroke-width='4' transform='rotate(-18)'/><circle cx='-7' cy='-7' r='6' fill='#fff' opacity='.35'/></g><g fill='#fff'><path d='M60 60l3 9 9 3-9 3-3 9-3-9-9-3 9-3z' opacity='.8'/><path d='M360 560l2 6 6 2-6 2-2 6-2-6-6-2 6-2z' opacity='.7'/><path d='M200 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z' opacity='.6'/></g>`)
};
const TH={wood:['box','merge','blocks','tiles'],felt:['match','hexa'],metal:['pipe','screw'],road:['park','bus'],paper:['sudoku','link','stroke','mine'],lab:['water'],sky:['light','knot']};
let css='';for(const k in TH)css+=`#play:is(${TH[k].map(g=>`[data-g=${g}]`).join(',')}) #stage::before{background:${DECO[k]} center/100% 100% no-repeat;opacity:1}`;
css+=`
/* 星光風整體背景 */
#play{background:radial-gradient(60% 34% at 12% 6%,color-mix(in srgb,var(--ac) 40%,transparent),transparent 70%),radial-gradient(50% 30% at 92% 18%,#ff3fa433,transparent 70%),radial-gradient(80% 40% at 50% 108%,#00c2ff30,transparent 70%),linear-gradient(180deg,#1c1248,#130c32 55%,#0b0820)}
#amb::before{left:-20%;right:-20%;top:-10%;height:80%;background:radial-gradient(40% 30% at 25% 20%,#6d3cff55,transparent 70%),radial-gradient(35% 25% at 80% 35%,#ff3fa440,transparent 70%);filter:blur(10px);animation:aur 16s ease-in-out infinite alternate}
@keyframes aur{to{transform:translate(5%,4%) rotate(6deg) scale(1.08)}}
#amb i{width:auto!important;height:auto!important;aspect-ratio:1;padding:calc(3px + (var(--z,1)) * 1px);border-radius:0;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);box-shadow:none;opacity:.8;animation-name:bub,tw}
#amb i:nth-child(3n){background:#ffd166}#amb i:nth-child(4n){background:#ff9fd2}#amb i:nth-child(5n){background:#9be7ff}
#amb i:nth-child(odd){padding:4px}#amb i:nth-child(3n+1){padding:6px}
@keyframes tw{0%,100%{opacity:.25;scale:.6}50%{opacity:.95;scale:1}}
/* 上方資訊列 */
#play .top{margin:0 -4px;padding:6px 8px;border-radius:24px;background:linear-gradient(180deg,#34248acc,#1e1556d9);box-shadow:0 0 0 1.5px #ffffff26 inset,0 -3px 0 #0005 inset,0 0 0 2px #ffd16655,0 10px 26px #0008;}
#play .rb{background:radial-gradient(circle at 35% 28%,#9a8bff,#5a3fe0 62%,#3a22a8);color:#fff;box-shadow:0 0 0 2.5px #ffd166,0 0 0 4px #7a4a0866,0 4px 0 #24157a,0 8px 14px #0008}
#play .rb svg{filter:drop-shadow(0 1.5px 0 #0007)}
#play .rb:active{transform:translateY(2px)}
#play .top .t{font-size:19px;font-weight:900;letter-spacing:.05em;color:#fff;text-shadow:0 2px 0 #2a1a6e,0 0 14px color-mix(in srgb,var(--ac) 70%,transparent)}
#play .top .t small{background:linear-gradient(180deg,#ffe58f,#ffb703);color:#4a2600;font-weight:900;letter-spacing:.08em;text-shadow:none;box-shadow:0 2px 0 #a8600a,0 0 0 1.5px #fff8 inset}
#play .top .mv{background:linear-gradient(180deg,#fff,#ddd3ff);color:#3a1f8a;font-weight:900;box-shadow:0 3px 0 #6a55c8,0 0 0 2px #fff inset,0 6px 12px #0006}
#tip{background:linear-gradient(180deg,#2e2178,#1d1450);box-shadow:0 0 0 1.5px #ffd16680 inset,0 4px 12px #0007;color:#fff2c4;font-weight:700}
/* 舞台金框 */
#play #stage{border-radius:28px;box-shadow:0 0 0 3px #1a0f3d,0 0 0 6px #ffcf5a,0 0 0 8px #8a5a10,0 0 0 9.5px #ffffff30,0 22px 50px #000b,0 0 80px -10px var(--ac)}
#play #stage::after{box-shadow:inset 0 0 0 2px #ffffff14,inset 0 0 46px #000a;background:radial-gradient(circle at 14px 14px,#fff 0 1.5px,#ff6fb5 2.5px 5px,#7a0f4a 6px,transparent 7px),radial-gradient(circle at calc(100% - 14px) 14px,#fff 0 1.5px,#ff6fb5 2.5px 5px,#7a0f4a 6px,transparent 7px),radial-gradient(circle at 14px calc(100% - 14px),#fff 0 1.5px,#6fd0ff 2.5px 5px,#0f3a7a 6px,transparent 7px),radial-gradient(circle at calc(100% - 14px) calc(100% - 14px),#fff 0 1.5px,#6fd0ff 2.5px 5px,#0f3a7a 6px,transparent 7px);z-index:2}
#play #stage:has(.cv){box-shadow:none}
#play .cv{border-radius:20px;box-shadow:0 0 0 3px #1a0f3d,0 0 0 6px #ffcf5a,0 0 0 8px #8a5a10,0 0 0 9.5px #ffffff30,0 22px 50px #000b,0 0 70px -12px var(--ac)!important}
/* 下方按鈕：糖果立體 */
#play .bar button{position:relative;overflow:hidden;min-height:54px;border-radius:20px;font-weight:900;font-size:16px;letter-spacing:.04em;color:#fff;text-shadow:0 1.5px 0 #0006;background:linear-gradient(180deg,var(--b1),var(--b2));box-shadow:0 0 0 2px #ffffff40 inset,0 -4px 0 #0002 inset,0 5px 0 var(--b3),0 10px 18px #0008;transition:transform .08s}
#play .bar button::before{content:"";position:absolute;left:8px;right:8px;top:4px;height:40%;border-radius:14px 14px 10px 10px;background:linear-gradient(180deg,#ffffff70,#ffffff12);pointer-events:none}
#play .bar button:active{transform:translateY(4px);box-shadow:0 0 0 2px #ffffff40 inset,0 1px 0 var(--b3),0 4px 8px #0008}
#play .bar svg{position:relative;width:26px;height:26px;padding:4px;border-radius:50%;background:#0000002e;filter:drop-shadow(0 1px 0 #0005)}
#play #undo{--b1:#6fd0ff;--b2:#2a86e8;--b3:#16499c}
#play #reset{--b1:#c3a0ff;--b2:#7d4cf0;--b3:#41218f}
#play .bar #hint{--b1:#ffe78a;--b2:#ffab1f;--b3:#a35c08;color:#4a2600;text-shadow:0 1px 0 #fff9}
#play .bar #hint svg{background:#fff6}
/* ===== 益智物件 ===== */
/* 折光 */
#play[data-g=light] .wall{fill:url(#pStone);stroke:#120c24}
#play[data-g=light] .mir rect.mfr{fill:url(#gGold);stroke:#5a3a08;stroke-width:3}
#play[data-g=light] .mir rect:not(.mfr):not(.msh){fill:url(#gMirror)}
#play[data-g=light] .mir.fixed rect.mfr{fill:#6a7890;stroke:#2a3340}
#play[data-g=light] .mir.hint rect.mfr{fill:#ffe1a8}
#play[data-g=light] .emr{fill:none;stroke:#ffd166;stroke-width:4;stroke-dasharray:10 8;animation:spin 6s linear infinite;transform-box:fill-box;transform-origin:center}
#play[data-g=light] .em{fill:url(#gNode);stroke:#ffd166}
/* 繩結 */
#play[data-g=knot] .ed{stroke:#c8925a;stroke-width:12}
#play[data-g=knot] .ed.x{stroke:#e8505b}
#play[data-g=knot] .edr{stroke:#5a3418;stroke-width:12;stroke-dasharray:3 9;stroke-linecap:butt;opacity:.6;pointer-events:none}
#play[data-g=knot] .edr.x{stroke:#7a0f1a}
#play[data-g=knot] .nd{fill:url(#gNode);stroke:#fff;stroke-width:5;filter:drop-shadow(0 4px 3px #0008)}
#play[data-g=knot] .nd.on{fill:url(#gNodeOn)}
/* 方塊填滿／數字合併：果凍方塊 */
.grid8 i.f,.pc i,.drag i,.g48 i:not(:empty):not(.rock){border-radius:9px;box-shadow:inset 0 3px 0 #ffffff70,inset 0 -5px 0 #00000040,inset 0 0 0 2px #00000030,0 3px 0 #00000055,0 5px 10px #0005}
.grid8 i.f::before,.pc i::before,.drag i::before,.g48 i:not(:empty):not(.rock)::before{content:"";position:absolute;inset:18%;border-radius:5px;border:2px solid #ffffff38;pointer-events:none}
.grid8 i.rock,.g48 i.rock{background:${U(`width='40' height='40'><rect width='40' height='40' fill='#596a86'/><path d='M4 12L14 4L26 8L36 4M2 28L12 22L22 30L36 24' stroke='#384660' stroke-width='3' fill='none'/><circle cx='30' cy='32' r='3' fill='#7a8aa6'/>`)} center/cover;box-shadow:inset 0 3px 0 #ffffff30,inset 0 -5px 0 #0005}
.grid8:not(.m3) i:not(.f):not(.rock):not(.pv){background:radial-gradient(circle at 50% 50%,#0000 40%,#00000030),#26334f}
.g48 i:not(:empty):not(.rock){font-weight:900;color:#fff;text-shadow:0 2px 0 #0007,0 0 1px #000;-webkit-text-stroke:1px #0005}
.g48{background:linear-gradient(180deg,#6a4426,#4a2c16);box-shadow:0 0 0 3px #2a1608,0 0 0 6px #c89a5a,0 0 0 8px #5a3410,0 18px 40px #000a}
.g48 i:empty{background:#2a1a0e88;box-shadow:inset 0 3px 6px #0008}
.grid8:not(.m3){background:linear-gradient(180deg,#6a4426,#4a2c16);box-shadow:0 0 0 3px #2a1608,0 0 0 6px #c89a5a,0 0 0 8px #5a3410,0 18px 40px #000a}
/* 寶石三連：棋盤格、寶石亮點 */
.grid8.m3{background:linear-gradient(180deg,#3a2a12,#241a0a);box-shadow:0 0 0 3px #1a1006,0 0 0 6px #ffcf5a,0 0 0 8px #8a5a10,0 18px 40px #000a}
.m3 i{background:#1d3d34}
.m3 i:is(:nth-child(16n+1),:nth-child(16n+3),:nth-child(16n+5),:nth-child(16n+7),:nth-child(16n+10),:nth-child(16n+12),:nth-child(16n+14),:nth-child(16n+16)){background:#245046}
.m3 i:not(:empty)::after{content:"";position:absolute;left:22%;top:16%;width:20%;height:20%;background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);opacity:.6;pointer-events:none}
.m3 i:nth-child(3n)::after{animation-delay:-.9s}.m3 i:nth-child(5n)::after{animation-delay:-1.7s}
.m3 i.sel{background:#3a7a5a}
/* 倒水：玻璃燒瓶與木架 */
.tubes{padding:10px 8px 18px;border-radius:18px;background:linear-gradient(180deg,#0000 calc(100% - 22px),#8a5a34 calc(100% - 22px),#5a3a22 calc(100% - 8px),#0000 calc(100% - 8px))}
.tube{width:54px;border-radius:12px 12px 28px 28px;box-shadow:inset 0 0 0 2.5px #ffffff55,inset 6px 0 10px #ffffff18,inset -8px 0 12px #00000030,0 10px 18px #0007}
.tube::before{left:-5px;right:-5px;top:-8px;height:12px;border-radius:7px;background:linear-gradient(180deg,#ffffff,#b8cce4 60%,#7a90ae);box-shadow:0 3px 4px #0006}
.tube i{position:relative;overflow:hidden}
.tube i:not(:empty)::before,.tube i[style*=background]::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 30% 72%,#ffffffa0 0 2px,#0000 3px),radial-gradient(circle at 68% 38%,#ffffff80 0 1.5px,#0000 2.5px),radial-gradient(circle at 45% 20%,#ffffff70 0 1px,#0000 2px);animation:bubl 2.4s linear infinite}
@keyframes bubl{from{background-position:0 6px}to{background-position:0 -10px}}
.tube.sel{box-shadow:inset 0 0 0 3px var(--glow),0 0 22px #ffd16688,0 10px 18px #0007}
/* 數獨：筆記本紙 */
#play[data-g=sudoku] .board rect[fill="#1f3150"]{fill:#f7eed6}
#play[data-g=sudoku] .board rect[fill="#1a2c4a"]{fill:#ece0bc}
#play[data-g=sudoku] .board rect[fill="#2f4d78"]{fill:#f8dc8c}
#play[data-g=sudoku] .board rect[fill="#3b5d8f"]{fill:#ffc94a}
#play[data-g=sudoku] .board text[fill="#eaf4ff"]{fill:#2a2238}
#play[data-g=sudoku] .board text[fill="#ffd166"]{fill:#2a62c8}
#play[data-g=sudoku] .board text[fill="#ff6f61"]{fill:#d62839}
#play[data-g=sudoku] .board line[stroke="#2c4570"]{stroke:#cdb98c}
#play[data-g=sudoku] .board line[stroke="#8fa6c4"]{stroke:#6a4426}
#play[data-g=sudoku] .board{filter:drop-shadow(0 10px 14px #0009)}
#play .pad button{border-radius:14px;color:#4a2a10;background:linear-gradient(180deg,#ffe9b8,#f2c27a);box-shadow:0 0 0 2px #fff8 inset,0 4px 0 #a8702a,0 6px 10px #0006}
#play .pad button:active{transform:translateY(3px);box-shadow:0 0 0 2px #fff8 inset,0 1px 0 #a8702a}
/* 數獨數字鍵：改 6 欄、按鈕加大，手機上好按、不擠出畫面 */
#play[data-g=sudoku] .pad{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:8px}
#play[data-g=sudoku] .pad button{min-height:58px;font-size:28px}
/* 踩地雷：草皮與泥土 */
#play[data-g=mine] .board g>rect[fill="#33507a"]{fill:url(#gCov);stroke:#2a5a2a;stroke-width:3}
#play[data-g=mine] .board g>rect[fill="#14213a"]{fill:url(#gOpen)}
#play[data-g=mine] .board g>rect[fill="#4a3a10"]{fill:#8a6a1a}
#play[data-g=mine] .board g>rect{filter:drop-shadow(0 3px 0 #0006)}
#play[data-g=mine] .board text{paint-order:stroke;stroke:#0008;stroke-width:4}
/* 接水管 */
#play[data-g=pipe] .pq{fill:url(#gPipe)}
#play[data-g=pipe] circle.pq{fill:url(#gPipeC)}
#play[data-g=pipe] .pp.wet rect.pq{fill:url(#gPipeW)}
#play[data-g=pipe] .pp.wet circle.pq{fill:url(#gPipeWC)}
#play[data-g=pipe] .pbd{fill:url(#gBand);stroke:#2a1a08;stroke-width:2}
#play[data-g=pipe] .tile{fill:url(#gStoneT)}
/* 推箱子 */
#play[data-g=box] .sbx rect{fill:url(#gCrate);stroke:#5a2e08;stroke-width:4}
#play[data-g=box] .sbx.on rect{fill:url(#gCrateOn);stroke:#2a5a0a}
#play[data-g=box] .sbx.on{filter:drop-shadow(0 0 10px #c6f26b)}
#play[data-g=box] .wall{fill:url(#pStone);stroke:#120c24}
#play[data-g=box] .tile{fill:url(#gFloor)}
/* 一筆畫：踏腳石 */
#play[data-g=stroke] .tile.sc{fill:url(#gStoneT);stroke:#8aa0c8;stroke-width:2}
#play[data-g=stroke] .sl{opacity:.95}
#play[data-g=stroke] .board *{filter:none!important}
#play[data-g=stroke] .sl2{fill:none;stroke:#e8fffb;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:4 22;pointer-events:none;opacity:.9}
/* 數字連線、滑動拼圖、停車場 */
#play[data-g=link] .lhl{fill:none;stroke:#fff;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;opacity:.38;pointer-events:none}
#play[data-g=tiles] .tl text{paint-order:stroke;stroke:#fff9;stroke-width:4}
#play[data-g=park] .tile,#play[data-g=bus] .board rect[fill="#1f3150"]{fill:#4a4f5c;stroke:#ffffff2a;stroke-width:2}
#play[data-g=bus] .board rect[fill="#46607f"]{fill:url(#pStone)}
#play[data-g=park] .cars>g>rect{stroke:#0a1322;stroke-width:3}
/* 六角疊色 */
#play[data-g=hexa] .board polygon[fill="#1f3150"]{fill:#2a5a4a;stroke:#5aa08a}
`;
document.head.insertAdjacentHTML('beforeend',`<style id="art2">${css}</style>`);

/* --- 益智物件裝飾：畫面更新後自動補上細節 --- */
const NS='http://www.w3.org/2000/svg';
const mk=(tag,at,parent,before)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);e.style.pointerEvents='none';parent.insertBefore(e,before||null);return e};
const cp=(a,b,ks)=>ks.forEach(k=>{const v=a.getAttribute(k);if(v!==null&&b.getAttribute(k)!==v)b.setAttribute(k,v)});
const DEC={
  light(st){
    st.querySelectorAll('.gem').forEach(g=>{if(g.dataset.d)return;g.dataset.d=1;g.insertAdjacentHTML('beforeend','<path d="M0 -27L-24 0L0 -6Z" fill="#fff" opacity=".55" pointer-events="none"/><path d="M0 -27L24 0L0 -6Z" fill="#fff" opacity=".22" pointer-events="none"/><path d="M-24 0L0 27L0 -6Z" fill="#000" opacity=".12" pointer-events="none"/><path d="M-6 -16L-2 -11L-6 -6L-10 -11Z" fill="#fff" pointer-events="none"/>')});
    st.querySelectorAll('.mir .r').forEach(r=>{if(r.dataset.d)return;r.dataset.d=1;const b=r.querySelector('rect');mk('rect',{class:'mfr',x:-45,y:-11,width:90,height:22,rx:11},r,b);mk('rect',{class:'msh',x:-30,y:-3.5,width:34,height:3,rx:1.5,fill:'#fff',opacity:.9},r)});
    st.querySelectorAll('.em').forEach(e=>{const g=e.parentNode;if(g.dataset.d)return;g.dataset.d=1;mk('circle',{class:'emr',r:40},g,e)});
  },
  knot(st){
    const ls=[...st.querySelectorAll('.es .ed')];if(!ls.length)return;let g=st.querySelector('.rope');
    if(!g){g=mk('g',{class:'rope'},ls[0].parentNode.parentNode,st.querySelector('.ns'));ls.forEach(()=>mk('line',{class:'edr'},g))}
    const rs=g.children;ls.forEach((l,k)=>{cp(l,rs[k],['x1','y1','x2','y2']);rs[k].classList.toggle('x',l.classList.contains('x'));rs[k].style.opacity=l.style.opacity||''});
  },
  park(st){
    st.querySelectorAll('.cars>g').forEach((g,i)=>{const r=g.firstElementChild;const x=+r.getAttribute('x'),y=+r.getAttribute('y'),w=+r.getAttribute('width'),h=+r.getAttribute('height');
      const key=[x,y,w,h].join();if(g.dataset.k===key)return;g.dataset.k=key;let d=g.querySelector('.cd');if(!d)d=mk('g',{class:'cd'},g);
      const hz=w>=h,L=hz?w:h,T=hz?h:w,tf=hz?`translate(${x} ${y})`:`translate(${x+w} ${y}) rotate(90)`;
      const win='#bfe6ff',hero=i===0;
      d.setAttribute('transform',tf);
      d.innerHTML=`<rect x="${L*.17}" y="-5" width="18" height="9" rx="3" fill="#15151a"/><rect x="${L*.17}" y="${T-4}" width="18" height="9" rx="3" fill="#15151a"/><rect x="${L*.83-18}" y="-5" width="18" height="9" rx="3" fill="#15151a"/><rect x="${L*.83-18}" y="${T-4}" width="18" height="9" rx="3" fill="#15151a"/>`+
        `<rect x="${L*.3}" y="${T*.16}" width="${L*.42}" height="${T*.68}" rx="12" fill="#ffffff26" stroke="#0003" stroke-width="2"/>`+
        `<path d="M${L*.72} ${T*.2}L${L*.82} ${T*.26}V${T*.74}L${L*.72} ${T*.8}Z" fill="${win}" opacity=".9"/><path d="M${L*.3} ${T*.22}L${L*.22} ${T*.28}V${T*.72}L${L*.3} ${T*.78}Z" fill="${win}" opacity=".7"/>`+
        `<circle cx="${L-7}" cy="${T*.22}" r="5" fill="#fff6b0"/><circle cx="${L-7}" cy="${T*.78}" r="5" fill="#fff6b0"/><rect x="2" y="${T*.15}" width="5" height="${T*.16}" rx="2" fill="#ff3b3b"/><rect x="2" y="${T*.69}" width="5" height="${T*.16}" rx="2" fill="#ff3b3b"/>`+
        (hero?`<path d="M${L*.51} ${T*.32}l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#ffd166" stroke="#5a3a08" stroke-width="2"/>`:'')+
        `<rect x="6" y="5" width="${L-12}" height="${T*.18}" rx="6" fill="#fff" opacity=".22"/>`});
  },
  box(st){
    st.querySelectorAll('.sbx').forEach(g=>{if(g.dataset.d)return;g.dataset.d=1;g.insertAdjacentHTML('beforeend','<path d="M14 37H86M14 63H86" stroke="#6a3408" stroke-width="4" opacity=".5" pointer-events="none"/><g fill="#5a2e08" pointer-events="none"><circle cx="20" cy="20" r="3.5"/><circle cx="80" cy="20" r="3.5"/><circle cx="20" cy="80" r="3.5"/><circle cx="80" cy="80" r="3.5"/></g><rect x="14" y="13" width="72" height="6" rx="3" fill="#fff" opacity=".3" pointer-events="none"/>')});
    const p=st.querySelector('#pl');if(p&&!p.dataset.d){p.dataset.d=1;p.insertAdjacentHTML('afterbegin','<ellipse cx="50" cy="86" rx="28" ry="7" fill="#000" opacity=".35"/>');p.insertAdjacentHTML('beforeend','<circle cx="50" cy="50" r="34" fill="url(#gGloss)"/><circle cx="32" cy="58" r="5" fill="#ff8fb0" opacity=".7"/><circle cx="68" cy="58" r="5" fill="#ff8fb0" opacity=".7"/><path d="M43 62Q50 68 57 62" stroke="#0a1322" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M22 34Q24 8 50 8Q76 8 78 34Q64 24 50 24Q36 24 22 34Z" fill="#ff6f61" stroke="#fff" stroke-width="3"/><circle cx="50" cy="8" r="6" fill="#ffd166" stroke="#fff" stroke-width="2"/>')}
  },
  stroke(st){const a=st.querySelector('.sl');if(!a)return;let b=st.querySelector('.sl2');if(!b)b=mk('path',{class:'sl2'},a.parentNode,a.nextSibling);cp(a,b,['d'])},
  link(st){
    st.querySelectorAll('circle[r="34"]').forEach(c=>{if(c.dataset.d)return;c.dataset.d=1;mk('circle',{cx:c.getAttribute('cx'),cy:c.getAttribute('cy'),r:34,fill:'url(#gGloss)'},c.parentNode,c.nextSibling)});
    st.querySelectorAll('polyline[id^="l"]').forEach(p=>{let h=st.querySelector('#h'+p.id);if(!h){h=mk('polyline',{id:'h'+p.id,class:'lhl',transform:'translate(-5 -6)'},p.parentNode,p.nextSibling)}cp(p,h,['points'])});
  },
  tiles(st){st.querySelectorAll('.tl').forEach(g=>{if(g.dataset.d)return;g.dataset.d=1;const t=g.querySelector('text');mk('rect',{x:5,y:5,width:90,height:90,rx:14,fill:'url(#pGrain)'},g,t);mk('rect',{x:5,y:5,width:90,height:90,rx:14,fill:'url(#gGlossL)'},g,t);mk('rect',{x:12,y:12,width:76,height:76,rx:10,fill:'none',stroke:'#fff',opacity:.35,'stroke-width':2},g,t)})},
  pipe(st){st.querySelectorAll('.pp').forEach(g=>{if(g.dataset.d)return;g.dataset.d=1;const c=g.querySelector('circle');g.querySelectorAll('rect.pq').forEach(r=>mk('rect',{class:'pbd',x:-18,y:-50,width:36,height:10,rx:3,transform:r.getAttribute('transform')||''},g,c))})},
  screw(st){st.querySelectorAll('rect[opacity=".94"]').forEach(r=>{if(r.nextSibling&&r.nextSibling.dataset&&r.nextSibling.dataset.sh)return;const x=+r.getAttribute('x'),y=+r.getAttribute('y'),w=+r.getAttribute('width'),h=+r.getAttribute('height');const s=mk('rect',{x:x+6,y:y+5,width:w-12,height:Math.min(h*.32,26),rx:14,fill:'#fff',opacity:.2},r.parentNode,r.nextSibling);s.dataset.sh=1})},
  match(st){st.querySelectorAll('.m3 svg').forEach(s=>{if(s.dataset.d)return;s.dataset.d=1;s.insertAdjacentHTML('beforeend','<ellipse cx="14" cy="13" rx="6.5" ry="3.6" transform="rotate(-32 14 13)" fill="#fff" opacity=".6"/>')})}
};
const st0=document.getElementById('stage');
const OPT={subtree:true,childList:true,attributes:true,attributeFilter:['x','y','width','height','points','d','x1','y1','x2','y2','class']};
let moP=0;const moRun=()=>{moP=0;const f=DEC[CURID];if(!f)return;mo.disconnect();try{f(st0)}catch(e){}mo.takeRecords();mo.observe(st0,OPT)};
const mo=new MutationObserver(()=>{if(!DEC[CURID]||moP)return;moP=requestAnimationFrame(moRun)});
mo.observe(st0,OPT);

/* --- 動作類：圓形描邊、場景動態層 --- */
const ci0=D.ci;D.ci=(c,x,y,r,f)=>{ci0(c,x,y,r,f);if(r>=6&&r<=44&&isHex(f)&&c.globalAlpha>.6){c.beginPath();c.arc(x,y,r,0,7);c.lineWidth=Math.max(1.2,r*.09);c.strokeStyle=shade(f,-.62);c.stroke()}};
let RAY=null;
function rays(){if(RAY)return RAY;RAY=document.createElement('canvas');RAY.width=200;RAY.height=320;const x=RAY.getContext('2d');x.globalCompositeOperation='lighter';
  for(let i=0;i<5;i++){const a=-.5+i*.24,g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,'#fff6d855');g.addColorStop(1,'#fff6d800');x.fillStyle=g;x.beginPath();x.moveTo(60+i*14,-10);x.lineTo(60+i*14+Math.sin(a)*400+18,320);x.lineTo(60+i*14+Math.sin(a)*400-8,320);x.lineTo(60+i*14+6,-10);x.fill()}return RAY}
const AM={kinds:{}};let amT=0,amId='';
const KIND={
  mote:(p,t)=>({x:Math.random()*400,y:640+Math.random()*80,vx:(Math.random()-.5)*10,vy:-(12+Math.random()*22),s:1+Math.random()*2.2,c:['#fff6d8','#ffd166','#9be7ff','#ff9fd2'][Math.floor(Math.random()*4)],ph:Math.random()*6}),
  ember:()=>({x:Math.random()*400,y:640+Math.random()*40,vx:(Math.random()-.5)*20,vy:-(30+Math.random()*40),s:1+Math.random()*2,c:['#ffb703','#ff7a3c','#ffd166'][Math.floor(Math.random()*3)],ph:Math.random()*6}),
  fly:()=>({x:Math.random()*400,y:Math.random()*640,vx:(Math.random()-.5)*16,vy:(Math.random()-.5)*16,s:1.6+Math.random()*1.4,c:'#e8ff8a',ph:Math.random()*6,fly:1}),
  leaf:()=>({x:-20,y:Math.random()*500,vx:30+Math.random()*30,vy:10+Math.random()*16,s:4+Math.random()*3,c:['#8ac926','#ffd166','#f8961e'][Math.floor(Math.random()*3)],ph:Math.random()*6,leaf:1}),
  cloud:()=>({x:440+Math.random()*60,y:40+Math.random()*420,vx:-(8+Math.random()*12),vy:0,s:40+Math.random()*40,c:'#ffffff',ph:0,cloud:1}),
  drop:()=>({x:Math.random()<.5?12+Math.random()*26:362+Math.random()*26,y:-10,vx:0,vy:260+Math.random()*160,s:1.6+Math.random(),c:'#bfeaff',ph:0,drop:1}),
  shoot:()=>({x:Math.random()*300+80,y:Math.random()*200,vx:-260,vy:120,s:2,c:'#fff',ph:0,shoot:1,l:.9})
};
const AMC={crowd:{leaf:4,mote:8},draft:{mote:10,ember:4},gears:{ember:6,mote:6},bag:{ember:12},blast:{mote:8,shoot:.15},bounce:{mote:10},conveyor:{mote:10},hexdef:{leaf:6,fly:8},
  plane:{cloud:4,mote:6},archery:{fly:10,shoot:.2},kings:{ember:14,mote:6},slide:{leaf:6,mote:6},survivor:{},paint:{mote:10},hole:{mote:10},drip:{drop:14,mote:10},mmk:{ember:12,mote:6},lord:{mote:10,leaf:3},ballx:{mote:12},jinnang:{leaf:5,mote:8},brawl:{mote:4}};window.AMCT=AMC;
let AP=[];
function ambient(c,dt){
  if(amId!==CURID){amId=CURID;AP=[];amT=0}const cfg=AMC[CURID]||{mote:10};amT+=dt;
  c.save();c.globalAlpha=cfg.nr?0:.32+.12*Math.sin(amT*.6);c.drawImage(rays(),0,AMY,400,640-AMY);c.restore();
  for(const k in cfg){if(k==='nr')continue;const n=cfg[k];if(n<1){if(Math.random()<n*dt)AP.push(Object.assign(KIND[k](),{k}));continue}
    let have=0;for(const p of AP)if(p.k===k)have++;if(have<n&&Math.random()<dt*4)AP.push(Object.assign(KIND[k](),{k}))}
  c.save();
  for(const p of AP){p.x+=p.vx*dt;p.y+=p.vy*dt;p.ph+=dt;
    if(p.fly){p.vx+=(Math.random()-.5)*60*dt;p.vy+=(Math.random()-.5)*60*dt;p.vx*=.98;p.vy*=.98;const a=.5+.5*Math.sin(p.ph*3);c.globalAlpha=a*.9;SP.glow(c,p.x,p.y,p.s*6,'#e8ff8a',.5);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill();if(p.y<-20||p.y>660||p.x<-20||p.x>420)p.dead=1;continue}
    if(p.cloud){c.globalAlpha=.13;c.fillStyle='#fff';c.beginPath();c.ellipse(p.x,p.y,p.s,p.s*.35,0,0,7);c.ellipse(p.x+p.s*.4,p.y-p.s*.18,p.s*.5,p.s*.3,0,0,7);c.ellipse(p.x-p.s*.4,p.y-p.s*.1,p.s*.45,p.s*.26,0,0,7);c.fill();if(p.x<-p.s*2)p.dead=1;continue}
    if(p.drop){c.globalAlpha=.55;D.ln(c,p.x,p.y,p.x,p.y-10,p.s,p.c);if(p.y>380){p.dead=1;PX.burst&&Math.random()<.15&&PX.burst(p.x,380,'#bfeaff',2,60,1.5)}continue}
    if(p.shoot){p.l-=dt;c.globalAlpha=Math.max(0,p.l);const g=c.createLinearGradient(p.x,p.y,p.x+60,p.y-28);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+60,p.y-28);c.stroke();if(p.l<=0)p.dead=1;continue}
    if(p.leaf){c.globalAlpha=.7;c.save();c.translate(p.x,p.y+Math.sin(p.ph*2)*8);c.rotate(p.ph*2);c.fillStyle=p.c;c.beginPath();c.ellipse(0,0,p.s,p.s*.45,0,0,7);c.fill();c.restore();if(p.x>420)p.dead=1;continue}
    const a=.45+.45*Math.sin(p.ph*4);c.globalAlpha=a;c.fillStyle=p.c;c.beginPath();c.arc(p.x+Math.sin(p.ph*1.5)*6,p.y,p.s,0,7);c.fill();if(p.y<-10)p.dead=1}
  c.restore();if(AP.some(p=>p.dead))AP=AP.filter(p=>!p.dead);
}
const rr0=D.rr;D.rr=(c,x,y,w,h,r,f)=>{rr0(c,x,y,w,h,r,f);if(r&&isHex(f)&&w>=16&&h>=16&&w*h<40000&&c.globalAlpha>.6){c.beginPath();c.roundRect?c.roundRect(x+.75,y+.75,w-1.5,h-1.5,r):c.rect(x,y,w,h);c.lineWidth=1.5;c.strokeStyle=shade(f,-.62);c.stroke()}};
const step0=PX.step;PX.step=(c,dt)=>{try{ambient(c,dt)}catch(e){}step0(c,dt)};

/* --- 新場景：彈珠瀑布、魔物合成堡、黑洞、塗色、倖存者 --- */
SCN.drip=x=>{skyGrad(x,'#0b1a3a','#123a4a','#14305a');starsIn(x,70,200,77);
  const g=x.createRadialGradient(200,40,10,200,40,260);g.addColorStop(0,'#9be7ff40');g.addColorStop(1,'#9be7ff00');x.fillStyle=g;x.fillRect(0,0,400,400);
  const r=srnd(91);[['#1d3a52',250,90],['#16304a',300,70]].forEach(([cl,b,a])=>{x.beginPath();x.moveTo(0,400);for(let i=0;i<=400;i+=20)x.lineTo(i,b-a*(.4+.6*Math.abs(Math.sin(i*.018+r()*1.5))));x.lineTo(400,400);x.fillStyle=cl;x.fill()});
  [[0,50],[350,400]].forEach(([a,b])=>{const lg=x.createLinearGradient(a,0,b,0);lg.addColorStop(0,'#2a4a3a');lg.addColorStop(1,'#1a3020');x.fillStyle=lg;x.beginPath();x.moveTo(a,0);x.lineTo(b,0);x.lineTo(b,400);x.lineTo(a,400);x.fill();
    for(let i=0;i<10;i++){x.fillStyle=shade('#3a6a4a',(r()-.5)*.3);x.beginPath();x.ellipse(a+(b-a)*r(),r()*380,10+r()*12,6+r()*8,0,0,7);x.fill()}});
  [[10,40],[360,390]].forEach(([a,b])=>{const wg=x.createLinearGradient(a,0,b,0);wg.addColorStop(0,'#5ab8e8aa');wg.addColorStop(.5,'#e8f8ffdd');wg.addColorStop(1,'#5ab8e8aa');x.fillStyle=wg;x.fillRect(a,0,b-a,372);
    x.strokeStyle='#ffffff66';x.lineWidth=1.5;for(let i=0;i<6;i++){const px=a+4+i*(b-a-8)/5;x.beginPath();x.moveTo(px,0);x.lineTo(px+(r()-.5)*3,372);x.stroke()}
    x.fillStyle='#ffffff55';for(let i=0;i<8;i++){x.beginPath();x.arc(a+(b-a)*r(),360+r()*14,6+r()*8,0,7);x.fill()}});
  x.fillStyle='#ffffff10';for(let i=0;i<6;i++){x.beginPath();x.ellipse(200,140+i*40,170-i*6,8,0,0,7);x.fill()}
  for(let i=0;i<5;i++){const px=70+i*65;x.fillStyle='#3a6a4a';x.beginPath();x.moveTo(px,0);x.quadraticCurveTo(px+6,30+r()*30,px-4,60+r()*40);x.lineWidth=3;x.strokeStyle='#4f9a5a';x.stroke()}};
SCN.mmk=x=>{skyGrad(x,'#2a1640','#120a1c','#3a1a3a');starsIn(x,60,200,13);const g=x.createRadialGradient(80,90,6,80,90,90);g.addColorStop(0,'#ffe9c4');g.addColorStop(.25,'#ffb86b88');g.addColorStop(1,'#ffb86b00');x.fillStyle=g;x.fillRect(0,0,200,200);
  const r=srnd(33);x.fillStyle='#1e1230';x.beginPath();x.moveTo(0,260);for(let i=0;i<=400;i+=40){x.lineTo(i,200+r()*40);x.lineTo(i+20,200+r()*40)}x.lineTo(400,260);x.fill();
  for(let i=0;i<6;i++){const px=20+i*72;x.fillStyle='#2a1a3e';x.fillRect(px,150+r()*30,30,120);x.fillStyle='#ffd16655';x.fillRect(px+11,180+r()*40,8,10)}
  bricks(x,0,260,400,380,44,24,'#3a2c4a',19);const fg=x.createLinearGradient(0,260,0,640);fg.addColorStop(0,'#0000');fg.addColorStop(1,'#000a');x.fillStyle=fg;x.fillRect(0,260,400,380)};
SCN.paint=x=>{skyGrad(x,'#24345a','#101a30');const r=srnd(5);for(let i=0;i<40;i++){x.fillStyle=['#ff6f6122','#4cc9f022','#ffd16622','#8ac92622'][i%4];x.beginPath();x.ellipse(r()*400,r()*640,10+r()*30,6+r()*16,r()*3,0,7);x.fill()}};
SCN.survivor=x=>{grassTex(x,400,640,'#24452a',44,.9)};
SCN.hole=x=>{skyGrad(x,'#0c1628','#060c18');starsIn(x,80,640,3)};

document.head.insertAdjacentHTML('beforeend',`<style id="v18">
