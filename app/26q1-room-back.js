/* ===== 回到剛才的房間：好友房間（ROOM）共用 =====
   遊戲要斷線接回，就登記 RBACK('代號',{name:'遊戲名',go(s){…}})：打開 ROOM 的保留位子（KEEP），
   並在整頁重開之後（手機把網頁收掉、不小心關掉）直接接回去（10 分鐘內），再久一點就問要不要回去。
   首頁的「開房間」下面另外有一顆「回到剛剛的房間」，6 小時內都按得到；自己按離開的也可以，房主關房或請離的就沒有。按下去會呼叫 go(存下來的房間)，裡面切到自己的大廳、掛好 ROOM.on，再 ROOM.resume(s)。
   聚會房間不走 ROOM，用 RBACK.ask 顯示同一張卡片，PTY 是它的兩個動作（26t7 填）。 */
const RBACK=(()=>{const G={};let el=null,tm=0;
const hide=()=>{clearInterval(tm);if(el)el.remove();el=null};
/* o：{t 標題,c 房號,b 按鈕字,ok(),no(),live() 還有沒有效} */
const ask=o=>{hide();/* 剛剛才斷的、人還在首頁：不用問，直接回去 */if(o.at&&Date.now()-o.at<6e5&&$('home').classList.contains('on')){toastR('正在回到剛才的房間 '+o.c);o.ok();return}el=document.createElement('div');el.id='rback';el.setAttribute('role','dialog');el.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));max-width:420px;margin:auto;z-index:9000;background:#22294a;color:#fff;border:1px solid #4a5588;border-radius:14px;padding:14px;box-shadow:0 10px 30px #0008';
  el.innerHTML=`<b>${HUB.esc(o.t)}</b><p style="margin:4px 0 12px;font-size:14px;color:#c3cae6">房號 ${HUB.esc(o.c)}</p><div style="display:flex;gap:10px"><button style="flex:1;min-height:46px;border:0;border-radius:10px;background:#ffd166;color:#2a2000;font:inherit;font-weight:700">${o.b}</button><button style="min-height:46px;padding:0 16px;border:1px solid #5b679c;border-radius:10px;background:none;color:inherit;font:inherit">不用了</button></div>`;
  document.body.appendChild(el);const[a,b]=el.querySelectorAll('button');a.onclick=()=>{hide();o.ok()};b.onclick=()=>{hide();o.no()};tm=setInterval(()=>{if(!o.live())hide()},2000)};
/* 用邀請連結進來的人是要去別的房間，不要問 */const inv=/^#(room|g|rr|rg|pp|hd|pt|tv)\b/.test(location.hash);
/* 聚會房間比較新：以那邊為準（一起去玩的遊戲兩邊會同時存，差不到一分鐘） */const PTY={},old=s=>{const p=PTY.get&&PTY.get();return!!p&&p.o.at>s.t+6e4};
let n=0;const look=()=>{const s=ROOM.saved(),g=s&&G[s.k];if(!g){/* 星蛇比較晚載入，多看幾次 */if(++n<6)setTimeout(look,900);return}if(inv||ROOM.st!=='idle'||old(s))return;ask({at:s.t,t:`剛才的「${g.name}」還在等你`,c:s.c,b:s.x||!s.h?'回到剛才那局':'回到房間',ok:()=>g.go(s),no:()=>ROOM.drop(),live:()=>ROOM.saved()&&ROOM.st==='idle'})};
setTimeout(look,1300);
/* ---------- 首頁的「回到剛剛的房間」 ---------- */
const LK='puzzlebox.sync.lastroom',last=(k,c)=>{try{if(k)localStorage.setItem(LK,JSON.stringify({k,c,at:Date.now()}));else localStorage.removeItem(LK)}catch(e){}};
const back=()=>{if(ROOM.st!=='idle'||PT.N.st!=='idle'||!PT.can())return null;const s=ROOM.saved();if(s&&G[s.k]&&!old(s))return{c:s.c,go:()=>G[s.k].go(s)};const p=PTY.get&&PTY.get();if(p)return{c:p.o.code,go:PTY.go};
  let l=null;try{l=JSON.parse(localStorage.getItem(LK))}catch(e){}return l&&/^[A-Z0-9]{5}$/.test(l.c)&&Date.now()-l.at<216e5?{c:l.c,go:()=>INV.go(l.k,l.c)}:null};
let bt=null;const paint=()=>{const at=document.getElementById('invbox');if(!at||!$('home').classList.contains('on'))return;if(!bt){bt=document.createElement('button');bt.id='lastroom';bt.onclick=()=>{const b=back();if(b){hide();beep(620,.05);b.go()}};document.head.insertAdjacentHTML('beforeend','<style>#lastroom{display:block;width:calc(100% - 32px);min-height:52px;margin:10px 16px 0;border:0;border-radius:16px;box-shadow:none;background:#ffd166;color:#2a2000;font:inherit;font-size:17px;font-weight:800}#lastroom[hidden],#home .L.incat>#lastroom{display:none}</style>');at.after(bt)}const b=back();bt.hidden=!b;if(b){const t='回到剛剛的房間 '+b.c;if(bt.textContent!==t)bt.textContent=t}};
setInterval(paint,1000);
return Object.assign((k,o)=>{G[k]=o;ROOM.KEEP[k]=1},{ask,hide,look,inv,last,PTY})})();
