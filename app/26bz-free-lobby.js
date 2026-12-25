/* ===== 不走「第幾關」的遊戲：共用大廳 FREE =====
   每款自己決定結構（開桌、遠征、衝紀錄、自由經營、歌單…），這裡只管共用的事：
   - FREE.add(id,{prog,stat,main,html,click,after})：把一款遊戲的選關畫面換成自己的大廳
   - FREE.go(id,cfg)：用 cfg 開一場；遊戲的 start() 裡用 FREE.run(id) 拿到 cfg，拿不到就是原本的關卡玩法
     （每週變奏、舊紀錄仍會直接開某一關，所以原本的關卡程式要留著）
   - 贏一場照樣拿星星：記在下一個還沒有星星的格子，舊的星星不會被蓋掉
   - 存檔都在 puzzlebox.free，每款一格；整包狀態（小鎮、風景）放 {__v:數字,...}，雲端同步時數字大的留下來 */
const FREE=(()=>{
  const K='puzzlebox.free',DEF={};let D={},cur=null,pend=null,raf=0;
  try{const s=JSON.parse(localStorage.getItem(K));if(s&&typeof s==='object')D=s}catch(e){}
  const sv=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}};
  /* 雲端同步、匯入存檔之後要重讀 */
  const reload=()=>{try{const s=JSON.parse(localStorage.getItem(K));if(s&&typeof s==='object')D=s}catch(e){}};
  const of=id=>D[id]&&typeof D[id]==='object'?D[id]:(D[id]={});
  const GM=id=>GAMES.find(g=>g.id===id),ap=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function go(id,cfg){pend=Object.assign({n:0},cfg,{id});play(GM(id),pend.n)}
  const run=id=>cur&&cur.id===id?cur:null;
  {const P=play;play=function(g,n){$('oback').hidden=false;
      if(pend&&pend.id===g.id){cur=pend;pend=null}
      else if(cur&&curG===g&&cur.id===g.id&&n===cur.n&&$('play').classList.contains('on'))cur.fin=0;else if(!(cur&&curG===g&&cur.id===g.id&&n===cur.n&&$('play').classList.contains('on')))cur=null;
      cancelAnimationFrame(raf);P(g,n)};
    const L=levels;levels=function(g){cur=null;pend=null;cancelAnimationFrame(raf);L(g);/* 工坊升級放到大廳下面，先看到遊戲內容 */const m=$('modes');if(m){if(g.free)$('lv').after(m);else if(m.previousElementSibling===$('lv'))$('hero').after(m)}};
    const H=home;home=function(){cur=null;pend=null;cancelAnimationFrame(raf);H()}}
  /* 星星記在哪一格 */
  const slot=(g,s)=>{const b=best(g);for(let n=0;n<TOTAL;n++)if(b[n]===undefined)return n;for(let n=0;n<TOTAL;n++)if(b[n]<s)return n;return 0};
  const name=()=>cur&&cur.nm||'';
  /* 一場打完：由 ui.win／ui.lose 最先呼叫，讓遊戲記戰績，回傳要補在結算文字後面的話 */
  function done(win,s,text){if(!cur||curG.id!==cur.id||cur.fin)return text;cur.fin=1;const d=DEF[cur.id];if(!d.done)return text;const x=d.done(cur,win,s,of(cur.id));sv();return x?`${text?text+'・':''}${x}`:text}
  /* 結算畫面：由 16-ballx 的 ui.win／ui.lose 在字都填好之後呼叫 */
  function over(win){if(!cur||curG.id!==cur.id)return;$('oback').hidden=true;const c=cur,d=DEF[c.id],r=(d.after&&c.fin&&d.after(c,win))||{},back=()=>levels(curG),again=()=>go(c.id,Object.assign({},c,{res:null,fin:0}));
    if(r.t||win)$('ot').textContent=r.t||'漂亮！';if(r.p)$('op').textContent=r.p;
    const a=r.oa||['回大廳',back],b=r.ob||['再來一場',again];$('oa').textContent=a[0];$('oa').onclick=a[1]||back;$('ob').textContent=b[0];$('ob').onclick=b[1]||again}
  /* 大廳 */
  const old=g=>{const p=prog(g);return p.done?`<p class="flold">星星 <b>★ ${p.stars}</b>・累計完成 ${p.done} 場。以前過關拿到的都算在內。</p>`:''};
  function add(id,d){const g=GM(id);if(!g)return;DEF[id]=d;g.free=1;g.prog=()=>d.prog(of(id))||'還沒玩過';if(d.desc)g.desc=d.desc;
    g.lobby=(pg,go_,box)=>{const s=of(id),re=()=>{const sc=box.closest('.scroll'),y=sc?sc.scrollTop:0;g.lobby(pg,go_,box);if(sc)sc.scrollTop=y};
      pg.innerHTML=d.stat(s).map(([v,t],i)=>`<div${i===1?' class="sv"':''}><b>${v}</b><small>${t}</small></div>`).join('');
      const m=d.main(s);go_.textContent=m[0];go_.onclick=m[1];
      box.innerHTML=d.html(s)+old(g);box.onclick=e=>{const b=e.target.closest('[data-f]');if(!b||b.disabled)return;const [k,...v]=b.dataset.f.split(':');d.click(k,v.join(':'),s,re)};
      arts(box,d,s)}}
  /* 大廳裡的畫（<canvas data-a="名字">）：立體圖還沒烘好時會一直重畫，烘好就停 */
  function arts(box,d,s){cancelAnimationFrame(raf);if(!d.art)return;const L=[...box.querySelectorAll('canvas[data-a]')];if(!L.length)return;const t0=performance.now();let k=0;
    const f=()=>{raf=0;if(!box.isConnected||!$('levels').classList.contains('on')&&k>2)return;k++;if(typeof SOLID!=='undefined'&&SOLID.on())SOLID.warm(7);
      if(k<4||k%6===0)for(const c of L){const w=+c.dataset.w||72,h=+c.dataset.h||72,q=2;if(c.width!==w*q){c.width=w*q;c.height=h*q}const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);try{d.art(x,c.dataset.a,w,h,s)}catch(e){}}
      if(performance.now()-t0<9000)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
  const cv=(a,w,h)=>`<canvas data-a="${a}" data-w="${w}" data-h="${h}" style="width:${w}px;height:${h}px"></canvas>`;
  /* 紀錄：記下最好成績，回傳要寫在結算的話（破紀錄，或還差多少） */
  const chase=(s,k,v,u)=>{s.b=s.b||{};const o=s.b[k]|0;v=Math.round(v);if(v>o)s.b[k]=v;s.nb=v>o&&o>0;return !v&&!o?'再來一次就有成績':v>o?(o?`新紀錄！比上次多 ${v-o} ${u||'分'}`:'第一個紀錄'):v===o?'追平紀錄':`差 ${o-v} ${u||'分'}破紀錄`};
  const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
  const sec=(t,sub,h,cls)=>`<section class="fl ${cls||''}"><h3>${t}${sub?`<small>${sub}</small>`:''}</h3>${h}</section>`;
  document.head.insertAdjacentHTML('beforeend',`<style id="freelobby">
.fl{background:var(--k-card,#1a2140);border-radius:16px;padding:14px;margin:0 0 12px;color:var(--k-ink,#eef2ff);text-align:left}
.fl h3{margin:0 0 10px;font-size:17px;display:flex;justify-content:space-between;align-items:baseline;gap:10px}.fl h3 small{color:var(--k-dim,#9aa6c8);font-size:13px;font-weight:500;text-align:right}
.fl p{margin:0;color:var(--k-dim,#9aa6c8);font-size:14px;line-height:1.55}
.flr{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px 12px 8px 8px;margin:0 0 8px;background:var(--k-card2,#262f54);border:2px solid transparent;border-radius:14px;color:inherit;text-align:left;font:inherit}
.flr:last-child{margin-bottom:0}.flr>span{flex:1;min-width:0}.flr b{display:block;font-size:16px}.flr small{display:block;color:var(--k-dim,#9aa6c8);font-size:13px;line-height:1.45;margin-top:2px}.flr em{font-style:normal;font-weight:700;font-size:14px;white-space:nowrap;text-align:right}.flr em small{font-weight:500}
.flr canvas{flex:none;border-radius:12px;background:#0e1430}
.flr.on,.flc button.on{border-color:var(--k-gold,#ffd166)}.flr:disabled,.flc button:disabled{opacity:.5}
.flc{display:grid;grid-template-columns:repeat(auto-fit,minmax(98px,1fr));gap:8px}.flc button{background:var(--k-card2,#262f54);border:2px solid transparent;border-radius:14px;color:inherit;font:inherit;padding:8px 6px;min-height:48px;text-align:center}
.flc button b{display:block;font-size:15px}.flc button small{display:block;color:var(--k-dim,#9aa6c8);font-size:12.5px;line-height:1.35;margin-top:2px}.flc canvas{display:block;margin:0 auto 4px;border-radius:10px}
.fl .bar{height:8px;border-radius:4px;background:#0006;overflow:hidden;margin:8px 0 6px}.fl .bar i{display:block;height:100%;border-radius:4px;background:var(--k-ink,#fff)}
.flbig canvas{display:block;width:100%!important;height:auto!important;border-radius:12px;margin-bottom:10px}
.flold{margin:4px 4px 18px!important;color:var(--k-dim,#9aa6c8);font-size:13px;text-align:center}.flold b{color:var(--k-ink,#fff)}
</style>`);
  return{chase,today,add,go,run,done,of,sv,reload,slot,over,name,cv,sec,ap,cur:()=>cur}})();
window.FREE=FREE;
