/* ===== 回到剛才的房間：好友房間（ROOM）共用 =====
   遊戲要斷線接回，就登記 RBACK('代號',{name:'遊戲名',go(s){…}})：打開 ROOM 的保留位子（KEEP），
   並在整頁重開之後（手機把網頁收掉、不小心關掉）問要不要回去。按下去會呼叫 go(存下來的房間)，裡面切到自己的大廳、掛好 ROOM.on，再 ROOM.resume(s)。
   聚會房間不走 ROOM，用 RBACK.ask 顯示同一張卡片。「假裝我不在」有自己的一張（26y3）。 */
const RBACK=(()=>{const G={};let el=null,tm=0;
const hide=()=>{clearInterval(tm);if(el)el.remove();el=null};
/* o：{t 標題,c 房號,b 按鈕字,ok(),no(),live() 還有沒有效} */
const ask=o=>{hide();el=document.createElement('div');el.id='rback';el.setAttribute('role','dialog');el.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));max-width:420px;margin:auto;z-index:9000;background:#22294a;color:#fff;border:1px solid #4a5588;border-radius:14px;padding:14px;box-shadow:0 10px 30px #0008';
  el.innerHTML=`<b>${HUB.esc(o.t)}</b><p style="margin:4px 0 12px;font-size:14px;color:#c3cae6">房號 ${HUB.esc(o.c)}</p><div style="display:flex;gap:10px"><button style="flex:1;min-height:46px;border:0;border-radius:10px;background:#ffd166;color:#2a2000;font:inherit;font-weight:700">${o.b}</button><button style="min-height:46px;padding:0 16px;border:1px solid #5b679c;border-radius:10px;background:none;color:inherit;font:inherit">不用了</button></div>`;
  document.body.appendChild(el);const[a,b]=el.querySelectorAll('button');a.onclick=()=>{hide();o.ok()};b.onclick=()=>{hide();o.no()};tm=setInterval(()=>{if(!o.live())hide()},2000)};
/* 用邀請連結進來的人是要去別的房間，不要問 */const inv=/^#(room|g|rr|rg|pp|hd|pt|tv)\b/.test(location.hash);
let n=0;const look=()=>{const s=ROOM.saved(),g=s&&G[s.k];if(!g){/* 星蛇比較晚載入，多看幾次 */if(++n<6)setTimeout(look,900);return}if(inv||ROOM.st!=='idle')return;ask({t:`剛才的「${g.name}」還在等你`,c:s.c,b:s.x||!s.h?'回到剛才那局':'回到房間',ok:()=>g.go(s),no:()=>ROOM.drop(),live:()=>ROOM.saved()&&ROOM.st==='idle'})};
setTimeout(look,1300);
return Object.assign((k,o)=>{G[k]=o;ROOM.KEEP[k]=1},{ask,hide,look,inv})})();
