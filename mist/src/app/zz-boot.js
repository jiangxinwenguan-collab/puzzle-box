/* ===== 晨霧旅團：開機、標題畫面、存檔與設定、更新 ===== */
const MIST_VER='v1';
(()=>{const $=i=>document.getElementById(i),L=localStorage;let run=null;
/* 禁止 iOS 連點兩下放大、雙指縮放整個網頁 */
for(const t of['gesturestart','gesturechange','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});

/* ---------- 標題 ---------- */
function title(){const s=MD.load();$('title').hidden=false;const on=!!s.t;$('go').disabled=false;$('go').textContent=on?'繼續旅行':'出發';
  $('sub').textContent=on?`${s.lv} 級，點亮 ${s.tow.filter(q=>q).length} 座燈塔。放開手，旅團會自己冒險。`:'霧把世界的顏色蓋住了。點亮晨燈塔，把它們找回來。';if(MIST_VER&&window.__lobby)window.__lobby()}
function play(){if(run)return;$('title').hidden=true;run=MIST.start(0,$('stage'),{win(){},lose(){},moves(){},tip(){}});if(!L.getItem('mist.how')){L.setItem('mist.how','1');how()}}
/* 回標題：遊戲會先存檔 */
function quit(){if(!run)return;run.stop();run=null;$('stage').innerHTML='';title()}
$('go').onclick=()=>{const s=MSAVE.orphan();s?ask(s):play()};

/* ---------- 說明、設定 ---------- */
const sheet=(t,b)=>{const e=$('sheet');e.innerHTML=`<div><header><h2>${t}</h2><button class="b" data-x>關閉</button></header>${b}</div>`;e.hidden=false;e.scrollTop=0;e.querySelector('[data-x]').onclick=()=>{e.hidden=true};return e},msg=t=>{const m=$('msg');if(m)m.textContent=t};
const HOW=['左下角的框拖著走。框外滑一下，就往那邊揮。','放開手 3 秒，旅團會自己冒險。','地上的紅色範圍快亮滿時，在走路框裡甩一下閃開，下一擊會加倍。','靈獸打累後按「抓」，圓圈剛好重疊時再按一次。','點亮晨燈塔，讓顏色回來。想先去哪裡都可以。','把特產帶到遠方的聚落賣，價錢更好。材料能做料理和裝備。'];
const how=()=>sheet('怎麼玩',(MPC.fine()?`<h3>電腦操作</h3><ul>${MPC.HELP.map(q=>`<li><b>${q[0]}</b>：${q[1]}</li>`).join('')}</ul><h3>玩法</h3>`:'')+`<ul>${(MPC.fine()?HOW.slice(1).filter(t=>!t.includes('走路框')):HOW).map(t=>`<li>${t}</li>`).join('')}</ul>`);
/* 登入後第一次進來，手機上有一份沒登入時的進度：一定要本人決定，不自動合併 */
function ask(s){const e=sheet('這份進度是你的嗎？',`<p>這支手機上有一份還沒登入時玩的進度：${s.lv} 級。</p><button class="big" data-y>是我的，接著玩</button><button class="b" data-n>不是，我從頭開始</button>`);const go=y=>{MSAVE.claim(y);e.hidden=true;MD.load();play()};e.querySelector('[data-y]').onclick=()=>go(true);e.querySelector('[data-n]').onclick=()=>go(false)}
function opt(){const own=MSAVE.own,e=sheet('存檔與設定',`<p id="msg" role="status"></p>
  <button class="b" data-a="snd">音效：${MSND.off?'關':'開'}</button>
  <h3>存檔</h3><p>${own?'目前用的是你在益智合輯登入的帳號，這個帳號有自己的一份進度。':'進度存在這支手機的這個網頁裡。'}</p><p>加到桌面的圖示和瀏覽器是分開存的。要換手機或換圖示，先匯出，再到新的地方匯入。</p>
  <button class="b" data-a="out">匯出存檔</button><button class="b" data-a="in">匯入存檔</button><input type="file" accept=".json,application/json" hidden>
  <h3>版本</h3><p>目前是 ${MIST_VER}</p><button class="b" data-a="up">檢查更新</button>
  <a class="b" href="../">回益智合輯</a>`);
  const f=e.querySelector('input');f.onchange=async()=>{const q=f.files[0];f.value='';if(!q)return;try{MSAVE.load(await q.text());MD.load();title();msg('匯入完成。原本的進度另外留了一份備份。')}catch(x){msg(x.message)}};
  e.onclick=async ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='snd'){MSND.off=!MSND.off;try{L.setItem('mist.mute',MSND.off?'1':'0')}catch(x){}b.textContent='音效：'+(MSND.off?'關':'開');beep(660)}
    else if(a==='in')f.click();
    else if(a==='out'){if(!L.getItem(MSAVE.key)){msg('還沒有進度可以匯出');return}const F=new File([MSAVE.dump()],'晨霧旅團存檔.json',{type:'application/json'});
      /* iPhone 桌面圖示不能直接下載檔案，用系統的分享選單存到「檔案」 */
      try{if(navigator.canShare&&navigator.canShare({files:[F]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[F]});return}}catch(x){if(x.name==='AbortError')return}
      const u=document.createElement('a');u.href=URL.createObjectURL(F);u.download=F.name;u.click();setTimeout(()=>URL.revokeObjectURL(u.href),4000)}
    else if(a==='up'){if(!reg){msg('這裡不支援檢查更新');return}if(!navigator.onLine){msg('沒有網路，無法檢查');return}msg('檢查中');try{await reg.update();await new Promise(r=>setTimeout(r,2500));msg(!$('upd').hidden?'有新版本，按上面的按鈕更新':reg.installing?'新版下載中，等一下再按一次':'已經是最新版')}catch(x){msg('檢查失敗，請稍後再試')}}}}
$('how').onclick=how;$('opt').onclick=opt;

/* ---------- 離線快取與更新 ---------- */
let reg=null;try{if('serviceWorker'in navigator&&location.protocol==='https:'&&!/claude/.test(location.host)||window.__swtest){const had=!!(navigator.serviceWorker.controller&&/\/mist\/sw\.js/.test(navigator.serviceWorker.controller.scriptURL));navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)$('upd').hidden=false});navigator.serviceWorker.register('sw.js').then(r=>{reg=r}).catch(()=>{});$('upd').onclick=()=>{if(run)quit();location.reload()}}}catch(e){}
window.MIST_APP={play,quit,title,get run(){return run}};title()})();
