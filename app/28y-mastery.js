/* ===== v102 熟練度＋本週變奏：每款遊戲都有練不完的等級，等級開放「變奏」玩法；每週三關變奏蒐集週章 =====
   原則：不送東西（星塵、碎片、貼紙一律不給），黏著靠「練得更熟、玩法變多、每週有新題目」。
   存檔 puzzlebox.mastery：g[遊戲]=熟練點、w[週]={p:[[遊戲,關,變奏]×3],d:{0:1}}、b=第一次開始的週。
   新遊戲不用另外設定，放進 GAMES 就會自動套用。 */
const MAS=(()=>{
  const K='puzzlebox.mastery';let A={};try{A=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
  A.g=A.g||{};A.w=A.w||{};
  const sv=()=>{try{localStorage.setItem(K,JSON.stringify(A))}catch(e){}};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hsh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
  const byId=id=>GAMES.find(g=>g.id===id);

  /* ---------- 熟練度：玩越多越高、沒有上限 ---------- */
  const need=L=>12+4*L;
  const RANK=[[50,'傳奇'],[34,'宗師'],[24,'大師'],[16,'名匠'],[10,'行家'],[5,'熟手'],[1,'見習']];
  const rank=L=>RANK.find(r=>L>=r[0])[1];
  /* 舊存檔第一次用到時，依已經過的關數（無盡類看場數）換算，不會從零開始 */
  const pts=g=>{if(A.g[g.id]===undefined){const f=((window.META&&META.M.st.g[g.id])||{}).f|0,p=g.endless?f*3:prog(g).done*5;if(!p)return 0;A.g[g.id]=p}return A.g[g.id]};
  const lvOf=p=>{let L=1,r=p;while(r>=need(L)){r-=need(L);L++}return{L,cur:r,need:need(L),rank:rank(L)}};
  const lv=g=>lvOf(pts(g));

  /* ---------- 變奏：同一關換一種玩法 ---------- */
  const RULE={
    night:{ic:'🔦',n:'夜燈',d:'盤面全黑，只看得到手指附近'},
    iron:{ic:'🎯',n:'一氣呵成',d:'不能退回一步，也沒有提示'},
    relay:{ic:'🏃',n:'三連關',d:'連過三關才算，失敗從第一關重來'},
    leap:{ic:'🧗',n:'越級',d:'直接挑戰後面 30 關的難度'}};
  const PUZ=[['iron',3],['night',5],['relay',8],['leap',12]],ACT_=[['relay',3],['leap',6]];
  /* 沒有退回也沒有提示的益智遊戲，不能玩「一氣呵成」 */
  const NOTOOL=[];
  const can=g=>g&&!g.endless&&!g.lobby,rulesOf=g=>!can(g)?[]:(g.cat==='act'?ACT_:PUZ).filter(r=>r[0]!=='iron'||!NOTOOL.includes(g.id));

  let V=null,ovl=null;
  const off=()=>{if(ovl){ovl.remove();ovl=null}document.body.classList.remove('vairon')};
  const cl=n=>Math.max(0,Math.min(TOTAL-1,n));
  function start(g,n,k,wk,i){MODES.quit();n=cl(k==='relay'?Math.min(n,TOTAL-3):n);V={g,n,n0:n,k,wk,i,step:0,pend:1};play(g,n)}
  function own(g,k){const nx=nextLv(g),n=nx<0?Math.floor(Math.random()*TOTAL):nx;start(g,k==='leap'?n+30:n,k)}
  function light(x,y){if(!ovl)return;const r=$('stage').getBoundingClientRect();Object.assign(ovl.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    ovl.style.setProperty('--x',(x-r.left)+'px');ovl.style.setProperty('--y',(y-r.top)+'px')}
  const mv=e=>{if(ovl)light(e.clientX,e.clientY)};
  addEventListener('pointerdown',mv,true);addEventListener('pointermove',mv,true);
  function apply(){
    if(V.k==='iron')document.body.classList.add('vairon');
    if(V.k==='night'){ovl=document.createElement('div');ovl.id='vnight';$('play').appendChild(ovl);const r=$('stage').getBoundingClientRect();light(r.left+r.width/2,r.top+r.height/2)}
    const R=RULE[V.k],t=R.n+(V.k==='relay'?` ${V.step+1} / 3`:'');$('ttl').innerHTML=`${V.g.name}<small>${t}・${lvName(V.g,V.n)}</small>`;
    $('intro').firstChild.innerHTML=`<small>${R.d}</small>${t}`}
  const P0=play;play=function(g,n){
    if(V&&!V.pend){if(MODES.S.k||g!==V.g||n!==V.n)V=null;else if(V.k==='relay'&&V.step){V.step=0;n=V.n=V.n0}}
    off();if(V){V.pend=0;V.res=null}P0(g,n);if(V)apply()};
  const L0=levels;levels=function(g){V=null;off();L0(g);card(g)};
  const H0=home;home=function(){V=null;off();H0()};

  /* ---------- 本週變奏：每週一換三關；前 3 週沒做完的可以補 ---------- */
  const wkNo=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+3)/7)};
  function week(w){if(A.w[w])return A.w[w].d=A.w[w].d||{},A.w[w];
    const R=rng(hsh('var'+w)),pk=a=>a[Math.floor(R()*a.length)],ids=GAMES.filter(can).slice().sort((a,b)=>a.id<b.id?-1:1),pz=ids.filter(g=>g.cat!=='act'),ac=ids.filter(g=>g.cat==='act');
    const a=pk(pz),b=pk(pz.filter(g=>g!==a&&!NOTOOL.includes(g.id))),c=pk(ac),n=()=>5+Math.floor(R()*30);
    const o={p:[[a.id,n(),'night'],[b.id,n(),'iron'],w%2?[c.id,n(),'relay']:[c.id,30+n(),'leap']],d:{}};
    A.w[w]=o;sv();return o}
  const doneN=o=>[0,1,2].filter(i=>o.d[i]).length;
  const now=()=>{const w=wkNo();if(A.b===undefined){A.b=w;sv()}return w};
  const badges=()=>Object.values(A.w).filter(o=>o&&o.d&&doneN(o)===3).length;
  const VT=[[1,'變奏新秀'],[4,'變奏樂手'],[12,'變奏名家'],[26,'變奏大師'],[52,'四季指揮']];

  /* ---------- 一場結束（META.finish 呼叫，在星星存檔之前） ---------- */
  function gain(g,n,e){
    const v=V&&V.g===g&&!V.pend?V:null,p0=pts(g),l0=lvOf(p0);let add;
    if(e.lose)add=e.sec>=20?1:0;
    else if(g.endless)add=Math.max(1,Math.min(8,Math.round(e.sec/45)))+(e.rec?3:0);
    else add=2+(e.stars>=3?1:0)+(best(g)[n]===undefined?3:0)+Math.min(4,Math.floor(n/30));
    if(v&&!e.lose)add*=2;
    A.g[g.id]=p0+add;const l1=lvOf(A.g[g.id]);
    const open=rulesOf(g).filter(r=>r[1]>l0.L&&r[1]<=l1.L).map(r=>RULE[r[0]].n);
    if(v&&e.win&&(v.k!=='relay'||v.step===2)){v.res={ok:1};
      if(v.wk!==undefined){const o=week(v.wk);if(!o.d[v.i]){o.d[v.i]=1;A.w[v.wk]=o;v.res.n=doneN(o);
        if(v.res.n===3){v.res.b=badges();const t=VT.find(x=>x[0]===v.res.b);if(t&&!META.M.xt.includes(t[1])){META.M.xt.push(t[1]);v.res.t=t[1]}}}}}
    sv();return{add,L:l1.L,rank:l1.rank,cur:l1.cur,need:l1.need,up:l1.L>l0.L,open}}
  /* 結算畫面：只多一行 */
  const line=r=>!r||!r.add?'':`<div class="vline"><span>${r.up?'熟練升級！':'熟練'} <b>Lv ${r.L}</b> ${r.rank}</span><i><b style="width:${(r.cur/r.need*100).toFixed(0)}%"></b></i><em>+${r.add}</em>${r.open.length?`<small>開放變奏「${r.open.join('、')}」，到選關頁玩</small>`:''}</div>`;
  const W0=ui.win,LS0=ui.lose;
  ui.win=function(s,text){W0.call(ui,s,text);const v=V;if(!v)return;
    setTimeout(()=>{if(V!==v||!$('ov').classList.contains('on'))return;off();const R=RULE[v.k],ob=$('ob');
      if(!v.res){$('ot').textContent=`第 ${v.step+1} 關過了！`;$('op').textContent=`再過 ${2-v.step} 關就完成三連關`;ob.textContent='接下一關';ob.onclick=()=>{v.step++;v.n++;v.pend=1;play(v.g,v.n)};$('oa').textContent='從頭來過';return}
      $('ot').textContent=v.res.b?`第 ${v.res.b} 枚週章！`:`${R.n}完成！`;
      $('op').textContent=v.res.b?`三關變奏都完成了${v.res.t?`，得到稱號「${v.res.t}」`:''}`:v.res.n?`本輪變奏 ${v.res.n} / 3`:text;
      if(v.wk!==undefined){const o=week(v.wk),j=[0,1,2].find(i=>!o.d[i]);if(j!==undefined){ob.textContent='下一個變奏';ob.onclick=()=>go(v.wk,j)}else{ob.textContent='回首頁';ob.onclick=()=>home()}}
      else{ob.textContent='回到關卡';ob.onclick=()=>levels(v.g)}},560)};
  ui.lose=function(t,x){LS0.call(ui,t,x);const v=V;if(!v)return;setTimeout(()=>{if(V!==v||!$('ov').classList.contains('on'))return;off();if(v.k==='relay'&&v.step)$('ob').textContent='從第一關重來'},480)};

  /* ---------- 介面 ---------- */
  function go(w,i){const o=week(w),[id,n,k]=o.p[i],g=byId(id);if(g)start(g,n,k,w,i)}
  function card(g){const box=$('modes'),L=rulesOf(g);if(!box||!L.length)return;const l=lv(g).L,op=L.filter(r=>l>=r[1]),nx=L.find(r=>l<r[1]);
    const h=`<button data-va="${op.length?1:0}"><i>🎼</i><b>變奏</b><small>${op.length?op.map(r=>RULE[r[0]].n).join('、')+(nx?`・Lv ${nx[1]} 再開 1 種`:''):`熟練 Lv ${nx[1]} 開放「${RULE[nx[0]].n}」`}</small></button>`;
    const gr=box.querySelector('.grw');if(gr)gr.insertAdjacentHTML('beforebegin',h);else box.insertAdjacentHTML('beforeend',h);
    const b=box.querySelector('[data-va]');b.disabled=!op.length;
    b.onclick=()=>{const t=document.createElement('template');t.innerHTML=op.map(([k])=>`<button data-vk="${k}"><i>${RULE[k].ic}</i><b>${RULE[k].n}</b><small>${RULE[k].d}</small></button>`).join('');
      t.content.querySelectorAll('button').forEach(x=>x.onclick=()=>own(g,x.dataset.vk));b.replaceWith(t.content)}}
  const hubRow=()=>{const o=week(now()),k=doneN(o);return`<div data-t="quest" class="${k===3?'ok':''}"><span>【週】變奏三關</span><i><b style="width:${(k/3*100).toFixed(0)}%"></b></i></div>`};
  const row=(w,o,i)=>{const[id,n,k]=o.p[i],g=byId(id);if(!g)return'';const ok=!!o.d[i];return`<div class="${ok?'on':'qgo'}" style="--tc:#ffd166" ${ok?'':`data-vw="${w}" data-vi="${i}"`}><i>${ok?'✓':RULE[k].ic}</i><span><b>${RULE[k].n}・${esc(g.name)}</b><small>${RULE[k].d}</small></span>${ok?'':'<em>挑戰 ›</em>'}</div>`};
  function html(){const w=now(),o=week(w),b=badges(),nt=VT.find(x=>x[0]>b);
    const old=[1,2,3].map(k=>w-k).filter(x=>x>=A.b).map(x=>[x,week(x)]).filter(([,q])=>doneN(q)<3);
    const near=GAMES.filter(g=>pts(g)>0).map(g=>({g,l:lv(g)})).sort((x,y)=>(x.l.need-x.l.cur)-(y.l.need-y.l.cur)).slice(0,3);
    const sum=GAMES.reduce((a,g)=>a+(pts(g)>0?lv(g).L:0),0);
    return`<h4>本週變奏</h4><p class="ds">同樣的遊戲、不同的規則，每週一換三關。三關都完成得一枚<b>週章</b>，目前 ${b} 枚${nt?`，滿 ${nt[0]} 枚得稱號「${nt[1]}」`:''}。</p><div class="mal">${[0,1,2].map(i=>row(w,o,i)).join('')}</div>`+
      (old.length?`<h4>前幾週還沒完成的</h4><div class="mal">${old.map(([x,q])=>[0,1,2].filter(i=>!q.d[i]).map(i=>row(x,q,i)).join('')).join('')}</div>`:'')+
      (near.length?`<h4>熟練度・總等級 ${sum}</h4><p class="ds">每款遊戲各練各的，沒有上限。練得越熟，那款遊戲會開放更多變奏。這幾款快升級了：</p><div class="mal">${near.map(({g,l})=>`<div class="qgo" data-vg="${g.id}"><i>${l.L}</i><span><b>${esc(g.name)}</b><small>${l.rank}・還差 ${l.need-l.cur} 點</small></span><em>去玩 ›</em></div>`).join('')}</div>`:'')}
  function bind(B){B.querySelectorAll('[data-vw]').forEach(b=>b.onclick=()=>go(+b.dataset.vw,+b.dataset.vi));B.querySelectorAll('[data-vg]').forEach(b=>b.onclick=()=>levels(byId(b.dataset.vg)))}
  document.head.insertAdjacentHTML('beforeend',`<style>
#vnight{position:fixed;z-index:4;pointer-events:none;border-radius:24px;background:radial-gradient(circle at var(--x) var(--y),#0000 0,#0000 70px,#04061099 105px,#040610f5 140px)}
body.vairon #undo,body.vairon #hint{display:none!important}
#modes button[data-va]:disabled{opacity:.6}
.vline{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:6px 12px;font-size:13px;color:#e6dcff}.vline span b{color:#ffd166}.vline>i{flex:1;min-width:50px;height:6px;border-radius:6px;background:#ffffff1c;overflow:hidden}.vline>i b{display:block;height:100%;background:#ffd166}.vline em{font-style:normal;font-weight:800}.vline small{flex-basis:100%;color:#ffd166}
</style>`);
  return{gain,line,lv,rank,html,bind,hubRow,start,week,RULE,rulesOf,A,_V:()=>V}
})();
window.MAS=MAS;
/* 隔了 3 天以上才回來：只說一句上次玩到哪，不催、不罰 */
META.hub();
{const l=Object.keys(META.M.st.days||{}).sort().pop(),g=GAMES.find(x=>x.id===recentIds()[0]);
  if(l&&g&&Math.round((new Date().setHours(12,0,0,0)-new Date(l+'T12:00:00').getTime())/864e5)>=3){const n=nextLv(g);
    setTimeout(()=>META.toast('歡迎回來！',`上次玩到「${g.name}」${g.endless||n<0?'':`第 ${n+1} 關`}，進度都在`,'#9cc8ff'),900)}}
