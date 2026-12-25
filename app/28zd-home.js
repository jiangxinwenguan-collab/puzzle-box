/* ===== 首頁：主打 → 接著玩 → 今天推薦 6 款 → 星軌面板 → 分類貨架 → 所有分類 ===== */
{
document.head.insertAdjacentHTML('beforeend',`<style id="homecss">
#home .L .hx>div{height:196px}
#home .L .hx .tx{left:18px;top:16px;bottom:16px;width:auto;right:calc(196px*.8 + 10px)}
#home .L .hx h2{font-size:25px;line-height:1.2}
#home .L .hx p{font-size:14px;opacity:1;color:var(--k-dim);margin-top:4px}
#home .L .hx .big img.po{object-fit:cover}
#home .L h3 .hall{margin-left:auto;min-height:44px;margin-block:-12px;padding:0 0 0 12px;background:none;box-shadow:none;color:var(--k-dim);font-size:14px;font-weight:600}
#home .L h3{display:flex;align-items:baseline;gap:8px}#home .L h3:has(.hall){align-items:center}
#home .L .row .gc{width:112px}
#home .gc .pt .nw{top:6px;left:6px;font-size:12px;font-weight:800;background:var(--k-ink);color:var(--k-bg);border-radius:7px;padding:1px 7px}
#home .gc small.sb .new{color:inherit;font-weight:inherit}
#home .L .hcg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:0 16px}
@media(min-width:560px){#home .L .hcg{grid-template-columns:repeat(4,minmax(0,1fr))}}
#home .L .hcg button{display:flex;align-items:center;gap:10px;height:62px;min-height:0;padding:0;border-radius:14px;overflow:hidden;background:var(--k-card);box-shadow:none;color:var(--k-ink);text-align:left}
#home .L .hcg img{width:50px;height:62px;flex:none;object-fit:cover}
#home .L .hcg b,#home .L .hcg small{display:block;line-height:1.3}#home .L .hcg b{font-size:15px}#home .L .hcg small{font-size:13px;font-weight:500;color:var(--k-dim)}
#home .L .hwg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:0 16px}
#home .L .hwg button{min-height:44px;padding:0 4px;border-radius:12px;background:var(--k-card);box-shadow:none;color:var(--k-ink);font-size:14px;font-weight:600}
/* 隨機抽：整排白底大按鈕，跟主打的金色按鈕分開 */
#home .L .hdraw{display:flex;align-items:center;justify-content:center;gap:10px;width:calc(100% - 32px);min-height:58px;margin:2px 16px 14px;padding:0 16px;border-radius:16px;background:var(--k-ink);box-shadow:none;color:var(--k-bg);font-size:19px;font-weight:800}
#home .L .hdraw svg{width:28px;height:28px;flex:none}
#home .L .hdraw:active{transform:scale(.97)}
/* 分類頁 */
#hcat{display:none;align-items:center;gap:6px;padding:0 16px 0 6px}
#hcat button{width:44px;height:44px;min-height:0;padding:0;background:none;box-shadow:none;color:var(--k-ink);display:grid;place-items:center}
#hcat svg{width:24px;height:24px}#hcat b{font-size:22px}#hcat small{color:var(--k-dim);font-size:14px}
#home .L .tabs{display:none}
#home .L.incat>#hcat,#home .L.incat>.tabs{display:flex}
#home .L.incat>.tabs{margin-top:8px}#home .L.incat>.tabs button{min-height:44px;font-size:15px}
#home .L.incat>header,#home .L.incat>#gsearch,#home .L.incat>#car,#home .L.incat>#recent,#home .L.incat>#daily,#home .L.incat>#mhub{display:none}
#home .L.incat>#cards{padding-top:10px}
</style>`);
const{WINGS}=window.__W,L=$('home').querySelector('.L'),WN=Object.keys(WINGS);
L.insertAdjacentHTML('afterbegin','<div id="hcat"><button aria-label="回首頁"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><b></b><small></small></div>');
const img=g=>`<img class="po" alt="" loading="lazy" decoding="async" src="${LUX.poster(g)}">`;
const card=(g,sub)=>`<button class="gc" data-id="${g.id}" style="--ac:${g.color}"><div class="pt">${img(g)}${HOMEG.isNew(g)?'<span class="nw">新</span>':''}</div><b>${g.name}</b><small class="sb">${sub||subText(g)||'還沒玩過'}</small></button>`;
/* tab：'all'＝首頁、'every'＝全部遊戲、'c0'～'c7'＝玩法分類、分館 id＝那一館（四館共鳴找遊戲用） */
const pageOf=t=>t==='every'?['全部遊戲',()=>true]:WINGS[t]?[WINGS[t].name,g=>g.wing===t]:[HOMEG.list[+t.slice(1)],g=>HOMEG.of(g)===+t.slice(1)];
const main=()=>{const g=HOMEG.main();
  $('car').innerHTML=`<div class="hx" data-id="${g.id}" role="button" tabindex="0" style="--c:${g.color}"><div><div class="big">${img(g)}</div><div class="tx"><span class="tag">主打${HOMEG.isNew(g)?'・新上架':''}</span><h2>${g.name}</h2><p>${g.desc.split('。')[0]}</p><button class="go2" data-go="${g.id}">${goLabel(g)}</button></div></div></div>`};
const recent=rec=>{const ring=f=>`<svg class="rg" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none" stroke="#ffffff22" stroke-width="3"/><circle cx="26" cy="26" r="24" fill="none" stroke="#ffd166" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(f*150.8).toFixed(1)} 200"/></svg>`;
  $('recent').innerHTML=rec.length?`<h3>接著玩</h3><div class="row">${rec.map(g=>{const p=prog(g),n=nextLv(g),fr=g.endless||g.free;return`<button class="ct" data-go="${g.id}"><span class="ri">${ring(fr?0:p.done/TOTAL)}<img class="po rp" alt="" decoding="async" src="${LUX.poster(g)}"></span><span><b>${g.name}</b><small>${fr?(g.prog?g.prog():''):n<0?'全部通關':`第 ${n+1} 關`}</small></span></button>`}).join('')}</div>`:''};
const shelves=rec=>{const n=HOMEG.list.map(()=>0);rec.forEach(g=>n[HOMEG.of(g)]++);
  const top=Math.max(...n),fav=top>1?n.indexOf(top):-1,ord=HOMEG.shuffle(HOMEG.list.map((_,i)=>i),'shelf').filter(i=>i!==fav);if(fav>=0)ord.unshift(fav);
  $('cards').innerHTML=ord.slice(0,4).map(c=>{const l=HOMEG.shuffle(GAMES.filter(g=>HOMEG.of(g)===c),'s'+c);return`<h3>${c===fav?'你常玩':''}${HOMEG.list[c]}<button class="hall" data-c="c${c}">全部 ${l.length} 款</button></h3><div class="row">${l.slice(0,10).map(g=>card(g)).join('')}</div>`}).join('')
    +`<h3>所有分類<button class="hall" data-c="every">全部 ${GAMES.length} 款</button></h3><div class="hcg">${HOMEG.list.map((c,i)=>{const l=GAMES.filter(g=>HOMEG.of(g)===i);return l.length?`<button data-c="c${i}">${img(l[l.length-1])}<span><b>${c}</b><small>${l.length} 款</small></span></button>`:''}).join('')}</div>
    <h3>照分館找 <small>四館共鳴會用到</small></h3><div class="hwg">${WN.map(w=>`<button data-c="${w}">${WINGS[w].name}</button>`).join('')}</div>`};
const catPage=()=>{const[name,f]=pageOf(tab),l=sortedGames().filter(f);
  $('hcat').querySelector('b').textContent=name;$('hcat').querySelector('small').textContent=`${l.length} 款・長按可排序`;
  const w=WINGS[tab],ts=w?WN.map(k=>[k,WINGS[k].name]):[['every','全部'],...HOMEG.list.map((c,i)=>['c'+i,c])];
  $('tabs').innerHTML=ts.map(([id,t])=>`<button data-c="${id}" class="${id===tab?'on':''}">${t}</button>`).join('');
  $('cards').innerHTML=`<div class="grid shelf">${l.map(g=>card(g)).join('')}</div>`;
  const on=$('tabs').querySelector('.on');if(on)$('tabs').scrollLeft=on.offsetLeft-(L.clientWidth-on.offsetWidth)/2;
  try{if(!(history.state&&history.state.pb))history.pushState({pb:1},'')}catch(e){}};
let topY=0,was='all',day=0;
/* 今天推薦 6 款＋隨機抽 6 款：抽到的直接換掉下面的格子，從遊戲回來還在，隔天才清掉 */
const DICE='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.5" fill="none" stroke="currentColor" stroke-width="2.4"/><g fill="currentColor"><circle cx="8" cy="8" r="1.7"/><circle cx="16" cy="8" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="8" cy="16" r="1.7"/><circle cx="16" cy="16" r="1.7"/></g></svg>';
let today6=[],picked=null,pickDay=0;
const daily=()=>{const l=picked||today6;
  $('daily').innerHTML=`<h3 aria-live="polite">${picked?'幫你抽到這 6 款<button class="hall" data-back>看今天推薦</button>':'今天推薦你這 6 款 <small>明天換一批</small>'}</h3><button class="hdraw" data-draw>${DICE}<span>${picked?'再抽 6 款':'隨機抽 6 款'}</span></button><div class="grid">${l.map(g=>card(g,HOMEG.list[HOMEG.of(g)])).join('')}</div>`};
const drawSix=()=>{picked=HOMEG.draw(today6.map(g=>g.id));daily();beep(620,.06);beep(880,.09,'sine',.05,.07);
  const b=$('daily').querySelector('.hdraw');b.focus({preventScroll:true});
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  b.querySelector('svg').animate([{transform:'rotate(-200deg)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});
  $('daily').querySelectorAll('.gc').forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(16px) scale(.94)'},{opacity:1,transform:'none'}],{duration:260,delay:i*55,easing:'ease-out',fill:'backwards'}))};
const body=()=>{const cat=tab!=='all',H=$('home');
  if(was==='all'&&cat)topY=H.scrollTop;
  L.classList.toggle('incat',cat);day=HOMEG.today();
  if(cat){catPage();if(was!==tab)H.scrollTop=0}
  else{const rec=recentIds().map(id=>GAMES.find(g=>g.id===id)).filter(Boolean);
    main();recent(rec);
    if(pickDay!==day){picked=null;pickDay=day}
    today6=HOMEG.daily([HOMEG.main().id,...rec.map(g=>g.id)]);daily();
    shelves(rec);if(was!=='all')H.scrollTop=topY}
  was=tab};
const h0=home;home=function(){h0();body()};
const goTab=t=>{tab=t;editing=false;home()};
$('cards').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b)goTab(b.dataset.c)});
$('daily').addEventListener('click',e=>{if(e.target.closest('[data-draw]')){drawSix();return}if(e.target.closest('[data-back]')){picked=null;daily();return}const b=e.target.closest('.gc');if(b)levels(GAMES.find(g=>g.id===b.dataset.id))});
$('hcat').querySelector('button').onclick=()=>goTab('all');
/* 放著過了半夜再回來，換成新一天的內容 */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!editing&&$('home').classList.contains('on')&&day!==HOMEG.today())home()});
body();
}
