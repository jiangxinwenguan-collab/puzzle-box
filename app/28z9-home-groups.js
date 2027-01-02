/* ===== 首頁分類、新上架名單、每日推薦抽法（畫面在 28zd-home.js） ===== */
/* 新遊戲要做的事：在 GROUPS 填一個 id（沒填會自動猜一類）；剛上架的放進 NEWS 最前面，卡片會標「新」 */
const HOMEG=(()=>{
const{WINGS}=window.__W;
const GROUPS=[
['競速競技','drift hills pong rush dragon golf bump carve ten shift sports beast slide plane archery starpool ninth serpent brawl'],
['動作射擊','lowtide pigs crowd hole survivor blast bounce ballx kings starbarrage beatdash bombcave hopcross cover sling drip linesamurai rushkitchen'],
['策略塔防','pinfort draft paint gears hexdef lord mmk jinnang gardenline push tactics gridmechs bag dicearena runedeck pegquest orbduel fab metro'],
['消除合成','blocks match merge hexa brew trio shelf pixshot sand bubble sweetdrop dragonbead jellychain twinlink bus water hue dyecarpet'],
['動腦邏輯','light stroke sudoku link mine crown nono bridge lumen loop tents akari takuzu plots skyline kakuro hexcell nuri domino codebox'],
['機關拼圖','knot park pipe box tiles screw arrow tangram bot rail pin ring fly roll iceslide rollblock hellpush pegs jigsaw spotdiff'],
['牌桌棋盤','pxq pgomo pdark mahjong bigtwo darkchess tricity jokerhand slotrent'],
['經營冒險','sect digdown junkcrew warmring conveyor diver pawn maze dreamgate islandtown hexlands hiddentown'],
['家庭聚會','party hide psing psong pline pmj pbig2 holdem thirteen pcolor psevens poldmaid predten psnap pliar pdraw pspy pact pbingo pnum pbomb']];
/* 新上架：只有最前面那一批「已經在合輯裡」的會標「新」 */
const NEWS=[
'junkcrew sect digdown lowtide warmring conveyor pxq pgomo pdark hide',
'pigs',
'pinfort',
'party psing psong pline pmj pbig2 holdem thirteen pcolor psevens poldmaid predten psnap pliar pdraw pspy pact pbingo pnum pbomb',
'drift hills pong rush dragon golf bump carve ten shift sports beast',
'diver mahjong tactics maze ninth sling push cover tricity pawn'].map(s=>s.split(' '));
const IDX={};GROUPS.forEach((g,i)=>g[1].split(' ').forEach(id=>IDX[id]=i));
const of=g=>IDX[g.id]!==undefined?IDX[g.id]:g.cat==='act'?1:g.cat==='board'?6:g.cat==='arcade'?7:4;
/* 用當地日期，半夜 12 點換新 */
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const rnd=str=>{let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(l,r)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};

/* 每日推薦：像發一副牌。每天發 6 張，發完才重洗；重洗時，最近 8 天發過的先不放回去。
   同一天盡量 6 種玩法。發好的結果存起來，同一天怎麼重開都一樣。 */
const DKEY='puzzlebox.daily',PER=6,KEEP=8;let mem=null;
const load=()=>{if(mem)return mem;try{const s=JSON.parse(localStorage.getItem(DKEY));if(s&&Array.isArray(s.p)&&Array.isArray(s.b)&&Array.isArray(s.h)&&Array.isArray(s.k))mem=s}catch(e){}return mem||(mem={d:-1,p:[],b:[],h:[],k:[]})};
function deal(s,all,skip,day,r){
  const ids=all.map(g=>g.id),G={};all.forEach(g=>G[g.id]=of(g));
  if(s.d===day&&s.p.length===Math.min(PER,ids.length)&&s.p.every(id=>id in G))return s.p;
  const fresh=ids.filter(id=>!s.k.includes(id));
  s.b=mix([...s.b.filter(id=>id in G),...fresh],r);s.k=ids.slice();
  const pick=[],draw=(pool,lim)=>{while(pick.length<PER){
      const by={};pool.forEach(id=>{if(!pick.includes(id)&&pick.filter(x=>G[x]===G[id]).length<lim)(by[G[id]]=by[G[id]]||[]).push(id)});
      const c=Object.keys(by);if(!c.length)return;
      /* 剩越多的玩法越容易被抽到，整副牌才會平均發完 */
      const w=c.map(k=>by[k].length**2);let x=r()*w.reduce((a,b)=>a+b,0),i=0;while(i<c.length-1&&(x-=w[i])>0)i++;
      const l=by[c[i]];pick.push(l[Math.floor(r()*l.length)])}};
  const ok=id=>!skip.includes(id);
  draw(s.b.filter(ok),1);
  if(pick.length<PER){s.b.push(...mix(ids.filter(id=>!s.b.includes(id)&&!s.h.includes(id)),r));draw(s.b.filter(ok),1);draw(s.b.filter(ok),2);draw(s.b,PER);draw(ids,PER)}
  s.b=s.b.filter(id=>!pick.includes(id));s.h=[...pick,...s.h].slice(0,PER*KEEP);s.p=mix(pick,r);s.d=day;return s.p}
const daily=skip=>{const s=load(),d=today(),old=s.d,p=deal(s,GAMES,skip,d,Math.random);if(old!==s.d||!s.saved){s.saved=1;try{localStorage.setItem(DKEY,JSON.stringify(s))}catch(e){}}return p.map(id=>GAMES.find(g=>g.id===id))};
/* 隨機抽：跟每日推薦用同一套發牌法，但另外一副牌，可以一直抽；不動到今天的 6 款 */
const hand={d:0,p:[],b:[],h:[],k:[]};let turn=0;
const draw=skip=>deal(hand,GAMES,skip,++turn,Math.random).map(id=>GAMES.find(g=>g.id===id));
/* 卡片左上角的「新」 */
const isNew=g=>NEWS[0].includes(g.id)||(NEWS[1].includes(g.id)&&!GAMES.some(x=>NEWS[0].includes(x.id)));
return{list:GROUPS.map(g=>g[0]),of,name:g=>GROUPS[of(g)][0]+' '+((WINGS[g.wing]||{}).name||''),today,daily,draw,deal,isNew,shuffle:(l,k)=>mix(l,rnd(k+today()))};
})();
