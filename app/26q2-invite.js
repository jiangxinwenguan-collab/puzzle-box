/* ===== 邀請朋友：連結、房號、貼上就加入（所有連線遊戲共用） =====
   iPhone 沒辦法從連結直接打開「加到主畫面」的遊戲，兩邊的暱稱和進度也不相通。所以：
   1. 分享的連結帶 openExternalBrowser=1，LINE 會用手機的瀏覽器開，不會卡在 LINE 裡面。
   2. 在手機瀏覽器打開邀請時先問：複製房號回主畫面的遊戲，或就在這裡玩。
   3. 首頁有「開房間」「加入房間」：加入可以貼整段邀請或打房號；開房可以自己取 5 碼房號（只有聚會房間）。房號本身就看得出是哪一款（檢查碼），打錯字多半馬上就知道。
   新的連線遊戲：在 K 最後面加一行（順序就是檢查碼，不要插隊），開房用 INV.code('代號')，分享用 INV.share('代號',開頭那句,房號)。 */
const INV=(()=>{const CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',
K=[['race','rr','彎道流星'],['pong','pp','旋風桌球'],['serp','room','星蛇大亂鬥'],['hide','hd','假裝我不在'],['party','pt','聚會房間']],by=k=>K.find(x=>x[0]===k);
const chk=c=>[...c].reduce((a,x,i)=>a+(i+1)*CH.indexOf(x),0)%31;
const code=k=>{const n=K.indexOf(by(k));for(;;){const c=Array.from({length:5},()=>CH[Math.random()*31|0]).join('');if(n<0||chk(c)===n)return c}};
const norm=s=>String(s||'').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');
/* 房號是哪一款；對不上任何一款就是打錯 */const kind=c=>{c=norm(c);if(c.length!==5||[...c].some(x=>!CH.includes(x)))return'';const x=K[chk(c)];return x?x[0]:''};
const ROOMH=/#(rr|pp|room|hd|pt)=([A-Za-z0-9]{5})(?![A-Za-z0-9])/;
/* 看懂貼進來的東西：整段邀請、只有連結、只有房號都可以 */
const parse=s=>{s=String(s||'').normalize('NFKC');const l=s.match(ROOMH),w=s.match(/密碼\s*[:：]?\s*(\S{1,12})/);if(l)return{k:K.find(x=>x[1]===l[1])[0],c:l[2].toUpperCase(),p:w?w[1]:''};const m=s.match(/房號\s*[:：]?\s*([A-Za-z0-9]{5})(?![A-Za-z0-9])/),c=m?m[1].toUpperCase():norm(s);/* 看不出是哪一款的 5 碼＝房主自己取的房號 */if(!m&&s.replace(/[\s-]/g,'').length!==5)return null;return c.length===5?{k:kind(c)||'party',c,p:m&&w?w[1]:''}:null};
const base=()=>location.origin+location.pathname+'?openExternalBrowser=1',link=h=>window.TRIAL?'':base()+h,url=(k,c)=>link('#'+by(k)[1]+'='+c);
const share=(k,t,c)=>HUB.share(`${t}\n房號 ${c}\n主畫面有裝益智合輯的話，打開它，按「加入房間」貼上這整段就能進來。沒裝就點連結：`,url(k,c));
const nm=()=>{try{return JSON.parse(localStorage.getItem('puzzlebox.net')||'{}').nm||''}catch(e){return''}};
/* 走各遊戲原本收邀請連結的路，直接加入。第一次玩的人要先取暱稱，取好再自動接著加入 */
let pass=0,wt=0,bt=0;/* 正要進朋友的房間：先不要跳出捏角色蓋住 */const busy=()=>Date.now()-bt<3000;
const first=f=>{clearInterval(wt);META.askName(true,'inv');let n=0;wt=setInterval(()=>{bt=Date.now();if(nm()&&!$('mnmov').classList.contains('on')){clearInterval(wt);f()}else if(++n>600)clearInterval(wt)},300)};
const go=(k,c)=>{clearInterval(wt);if(!nm()&&window.META){first(()=>go(k,c));return}
  if(ROOM.st!=='idle'){if(ROOM.code===c)return;ROOM.leave()}pass=1;history.replaceState(history.state,'',location.pathname+location.search+'#'+by(k)[1]+'='+c);window.dispatchEvent(new Event('hashchange'));pass=0};

/* ---------- 在手機瀏覽器打開邀請：先問要在哪裡玩 ---------- */
const phone=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,
app=navigator.standalone===true||['standalone','fullscreen'].some(m=>matchMedia(`(display-mode:${m})`).matches);
document.head.insertAdjacentHTML('beforeend',`<style id="invcss">
#invask{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;padding:16px;background:#070a14d9}
#invask>div{width:min(400px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:22px 20px;border-radius:18px;background:#1b2239;color:#f2f4fb;text-align:center}
#invask h2{margin:0 0 14px;font-size:20px;line-height:1.4}#invask .c{font:800 38px ui-monospace,monospace;letter-spacing:6px;margin:2px 0 14px 6px;user-select:text;-webkit-user-select:text}
#invask p{margin:0 0 12px;font-size:15px;line-height:1.6;color:#c3cae6;text-align:left}
#invask button{display:block;width:100%;min-height:50px;margin:0 0 14px;border:0;border-radius:12px;box-shadow:none;font:inherit;font-size:17px;font-weight:700;background:#ffd166;color:#2a2000}
#invask button.s{margin:0;background:#333c5e;color:#f2f4fb}#invask i{display:block;height:1px;margin:2px 0 14px;background:#39425f}
#invbox{display:flex;gap:10px;margin:14px 16px 0}#invbox button{flex:1;min-height:56px;border:0;border-radius:16px;background:#2f6fd6;box-shadow:none;color:#fff;font-size:18px;font-weight:800}#invbox button+button{background:var(--k-card,#1b2239);color:var(--k-ink,#f2f4fb)}#invbox button[hidden]{display:none}
#home .L.incat>#invbox{display:none}
#invsh{position:fixed;inset:0;z-index:9400;display:grid;place-items:center;padding:16px;background:#070a14d9}
#invsh form{width:min(400px,100%);max-height:100%;overflow:auto;box-sizing:border-box;margin:0;padding:22px 20px;border-radius:18px;background:#1b2239;color:#f2f4fb}
#invsh h2{margin:0 0 10px;font-size:20px}#invsh p{margin:0 0 14px;font-size:15px;line-height:1.6;color:#c3cae6}#invsh p.m{margin:8px 0 14px;min-height:24px}#invsh p.er{color:#ff9aa8}#invsh label{display:block;margin:0 0 8px;font-size:15px;font-weight:600}
#invsh .r{display:flex;gap:8px}#invsh input{flex:1;min-width:0;height:52px;box-sizing:border-box;border:1px solid #4a5588;border-radius:12px;padding:0 14px;background:#11162a;color:#f2f4fb;font:inherit;font-size:18px;user-select:text;-webkit-user-select:text}#invsh input::placeholder{color:#8f98b8}
#invsh button{display:block;width:100%;min-height:50px;margin:0 0 10px;border:0;border-radius:12px;box-shadow:none;font:inherit;font-size:17px;font-weight:700;background:#ffd166;color:#2a2000}#invsh button.s{margin:0;background:none;color:#c3cae6}#invsh button.p{flex:none;width:76px;min-height:52px;margin:0;background:#333c5e;color:#f2f4fb}
#invsh .r{margin:0 0 14px}#invsh .r:has(+.m){margin:0}#invsh h3{margin:0 0 8px;font-size:15px;font-weight:600}#invsh .l{max-height:38vh;overflow:auto;margin:0 0 14px}
.rml.rml,#invsh .l .rml{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:60px;margin:0 0 8px;padding:8px 14px;border:0;border-radius:12px;box-shadow:none;background:#2a3354;color:#f2f4fb;text-align:left;font:inherit}.rml:disabled{opacity:.5}.rml b{display:block;font-size:16px;font-weight:700;overflow-wrap:anywhere}.rml small{font-size:13px;font-weight:500;line-height:1.5;color:#c3cae6}.rml>small{flex:none;text-align:right}
</style>`);
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}};
const ask=(k,c)=>{const o=$('invask');if(o)o.remove();const e=document.createElement('div');e.id='invask';e.setAttribute('role','dialog');e.setAttribute('aria-label','朋友的邀請');
  e.innerHTML=`<div><h2>朋友找你玩「${by(k)[2]}」</h2><div class="c">${c}</div><p>主畫面有裝益智合輯的話，暱稱和進度都在那邊。先複製房號，再回主畫面打開它。</p><button>複製房號</button><i></i><p>沒裝也可以直接玩，但這裡看不到你主畫面那邊的進度。</p><button class="s">在這裡玩</button></div>`;
  const[a,b]=e.querySelectorAll('button'),p=e.querySelector('p');a.onclick=async()=>{if(await copy(c)){a.textContent='已複製 '+c;p.textContent='現在回主畫面打開益智合輯，按首頁的「加入房間」，再按「貼上」就會進房間。'}else p.textContent='這裡不能自動複製，請長按上面的房號複製，再回主畫面打開益智合輯貼上。'};b.onclick=()=>{e.remove();go(k,c)};document.body.appendChild(e)};
/* 要比各遊戲自己收連結的動作早一步 */
const take=()=>{if(pass||!phone||app||window.TRIAL)return false;const m=location.hash.match(ROOMH);if(!m)return false;history.replaceState(history.state,'',location.pathname+location.search);ask(K.find(x=>x[1]===m[1])[0],m[2].toUpperCase());return true};
addEventListener('hashchange',e=>{if(take())e.stopImmediatePropagation()});
setTimeout(()=>{take();try{const u=new URL(location.href);if(u.searchParams.has('openExternalBrowser')){u.searchParams.delete('openExternalBrowser');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}catch(e){}mount()},0);

/* ---------- 首頁的「開房間」「加入房間」 ---------- */
const mount=()=>{const at=$('shop');if(!at||$('invbox'))return;at.insertAdjacentHTML('afterend','<div id="invbox"><button data-s="new">開房間</button><button data-s="join">加入房間</button></div>');
  const x=$('invbox'),[a,b]=x.children;x.onclick=e=>{const t=e.target.closest('button');if(!t)return;beep(620,.05);if(PT.N.st!=='idle'){levels(PT.GM('party'));return}sheet(t.dataset.s)};
  /* 已經在房間裡：變成一顆「回房間」 */const f=()=>{const on=PT.N.st!=='idle';b.hidden=on;a.textContent=on?`回房間 ${PT.N.code}`:'開房間'};PT.onUI(f);f()};
/* 沒開通的帳號：沒登入先登入，登入了就說要找管理者 */
const may=()=>{if(PT.can())return true;if(window.PERM&&PERM.state()==='out')PERM.login();else toastR('開房間要先由管理者開通帳號');return false};
const sheet=(t,gid='')=>{if(t==='new'&&!may())return;const o=$('invsh');if(o)o.remove();const e=document.createElement('div');e.id='invsh';e.setAttribute('role','dialog');e.setAttribute('aria-label',t==='new'?'開房間':'加入房間');
  e.innerHTML=t==='new'?`<form><h2>開房間</h2><p>朋友在「加入房間」就看得到，點了就進來。</p><label for="invn">房間名稱</label><div class="r"><input id="invn" maxlength="12" autocomplete="off" placeholder="${HUB.esc((nm()||'我')+'的房間')}"></div><label for="invw">密碼</label><div class="r"><input id="invw" maxlength="12" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="不填就是誰都能進"></div><label for="invq">房號</label><div class="r"><input id="invq" maxlength="5" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="不填就自動產生"></div><p class="m" aria-live="polite"></p><button>開房間</button><button type="button" class="s">取消</button></form>`
    :`<form><h2>加入房間</h2><div class="l"></div><label for="invq">也可以打房號，或貼整段邀請</label><div class="r"><input id="invq" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="5 個英文或數字"><button type="button" class="p">貼上</button></div><p class="m" aria-live="polite"></p><button>加入</button><button type="button" class="s">取消</button></form>`;
  document.body.appendChild(e);const f=e.firstChild,q=e.querySelector('#invq'),m=e.querySelector('.m'),say=(x,er)=>{m.textContent=x;m.classList.toggle('er',!!er)};let tm=0;const close=()=>{clearInterval(tm);e.remove()};
  e.onclick=x=>{if(x.target===e)close()};e.querySelector('.s').onclick=close;
  if(t==='new'){q.oninput=()=>say('');
    f.onsubmit=x=>{x.preventDefault();const c=norm(q.value);if(q.value.trim()&&!/^[A-Z0-9]{5}$/.test(c)){say('房號要剛好 5 個英文或數字。',1);return}const k=c&&kind(c);if(k&&k!=='party'){say('這個房號不能用，換一個字就好。',1);return}
      const o={rn:e.querySelector('#invn').value,pw:e.querySelector('#invw').value},mk=()=>{levels(PT.GM('party'));PT.create(gid,null,c,o)};close();nm()?mk():first(mk)};return}
  const run=(s,typed)=>{const r=parse(s);if(r){close();r.k==='party'?into(r.c,r.p):go(r.k,r.c)}else say(typed?'房號是 5 個英文或數字，再看一次。':'複製的內容裡沒有房號，請朋友再傳一次。',1);return!!r};
  q.oninput=()=>{say('');/* 貼進整段邀請就直接加入 */if(q.value.length>8&&parse(q.value))run(q.value)};f.onsubmit=x=>{x.preventDefault();run(q.value,1)};
  e.querySelector('.p').onclick=async()=>{let s='';try{s=await navigator.clipboard.readText()}catch(x){say('請長按房號那一格，選「貼上」。');q.focus();return}if(s)run(s);else say('還沒有複製到東西，先複製朋友的邀請或房號。',1)};
  /* 現在開著的房間：點了就進 */PT.watchRooms(true);const l=e.querySelector('.l');let old='';const up=()=>{PT.watchRooms(true);const h=`<h3>現在開著的房間</h3>${rows()}`;if(h!==old)l.innerHTML=old=h};up();tm=setInterval(up,700);l.onclick=x=>{const b=x.target.closest('[data-v]');if(b){const c=b.dataset.v;close();into(c)}}};
/* 房間列表（加入視窗、聚會房間大廳共用） */
const rows=()=>{const R=PT.rooms.filter(r=>!r.mine),E=HUB.esc;return R.length?R.map(r=>`<button type="button" class="rml" data-k="join" data-v="${r.code}"${r.full?' disabled':''}><span><b>${E(r.rn)}</b><small>${E(r.h)} 開的・${r.gid?(r.play?'正在玩 ':'')+E(PT.gname(r.gid)):'還在選遊戲'}</small></span><small>${r.lock?'要密碼<br>':''}${r.full?'滿了':r.n+' 人'}</small></button>`).join(''):`<p>${PT.roomsOk===false?'現在讀不到房間列表，可以先打房號加入。':PT.roomsOk?'現在沒有人開房，你可以開一間。':'正在找房間…'}</p>`};
/* 進聚會房間：列表上有鎖的先問密碼 */
const into=(c,pw)=>{if(!nm()){first(()=>into(c,pw));return}const r=PT.rooms.find(x=>x.code===c);if(r&&r.lock&&!pw){askPw(c,'',r.rn);return}levels(PT.GM('party'));PT.join(c,pw)};
const askPw=(c,er,rn)=>{const o=$('invsh');if(o)o.remove();const e=document.createElement('div');e.id='invsh';e.setAttribute('role','dialog');e.setAttribute('aria-label','輸入房間密碼');
  e.innerHTML=`<form><h2>輸入密碼</h2><label for="invw">${HUB.esc(rn||'房間 '+c)}</label><div class="r"><input id="invw" maxlength="12" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="問開房的人"></div><p class="m${er?' er':''}" aria-live="polite">${HUB.esc(er||'')}</p><button>進房間</button><button type="button" class="s">取消</button></form>`;
  document.body.appendChild(e);const q=e.querySelector('input'),close=()=>e.remove();e.onclick=x=>{if(x.target===e)close()};e.querySelector('.s').onclick=close;setTimeout(()=>{try{q.focus()}catch(x){}},60);
  e.firstChild.onsubmit=x=>{x.preventDefault();if(!PT.pwOf(q.value)){const m=e.querySelector('.m');m.textContent='還沒打密碼。';m.classList.add('er');return}close();into(c,q.value)}};
/* 遊戲大廳裡的房號格只放得下 5 個字：貼整段邀請也認得 */
document.addEventListener('paste',e=>{const t=e.target;if(!t||!t.matches||!t.matches('#rcode,#ncode,[data-jc]'))return;const s=(e.clipboardData&&e.clipboardData.getData('text')||'').trim(),r=s.length>5&&parse(s);if(r){e.preventDefault();t.blur();r.k==='party'?into(r.c,r.p):go(r.k,r.c)}},true);
/* 各遊戲登記「進自己的大廳、開一間房」，聚會房間要帶大家過去時用 */const mk={};
return{sheet,rows,into,askPw,mk,busy,code,kind,parse,url,link,share,go,ask}})();
