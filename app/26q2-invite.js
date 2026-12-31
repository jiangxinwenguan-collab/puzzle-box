/* ===== 邀請朋友：連結、房號、貼上就加入（所有連線遊戲共用） =====
   iPhone 沒辦法從連結直接打開「加到主畫面」的遊戲，兩邊的暱稱和進度也不相通。所以：
   1. 分享的連結帶 openExternalBrowser=1，LINE 會用手機的瀏覽器開，不會卡在 LINE 裡面。
   2. 在手機瀏覽器打開邀請時先問：複製房號回主畫面的遊戲，或就在這裡玩。
   3. 首頁有一格可以貼整段邀請或打房號。房號本身就看得出是哪一款（檢查碼），打錯字多半馬上就知道。
   新的連線遊戲：在 K 最後面加一行（順序就是檢查碼，不要插隊），開房用 INV.code('代號')，分享用 INV.share('代號',開頭那句,房號)。 */
const INV=(()=>{const CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',
K=[['race','rr','彎道流星'],['pong','pp','旋風桌球'],['serp','room','星蛇大亂鬥'],['hide','hd','假裝我不在'],['party','pt','聚會房間']],by=k=>K.find(x=>x[0]===k);
const chk=c=>[...c].reduce((a,x,i)=>a+(i+1)*CH.indexOf(x),0)%31;
const code=k=>{const n=K.indexOf(by(k));for(;;){const c=Array.from({length:5},()=>CH[Math.random()*31|0]).join('');if(n<0||chk(c)===n)return c}};
const norm=s=>String(s||'').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');
/* 房號是哪一款；對不上任何一款就是打錯 */const kind=c=>{c=norm(c);if(c.length!==5||[...c].some(x=>!CH.includes(x)))return'';const x=K[chk(c)];return x?x[0]:''};
const ROOMH=/#(rr|pp|room|hd|pt)=([A-Za-z0-9]{5})(?![A-Za-z0-9])/;
/* 看懂貼進來的東西：整段邀請、只有連結、只有房號都可以 */
const parse=s=>{s=String(s||'').normalize('NFKC');const l=s.match(ROOMH);if(l)return{k:K.find(x=>x[1]===l[1])[0],c:l[2].toUpperCase()};const m=s.match(/房號\s*[:：]?\s*([A-Za-z0-9]{5})(?![A-Za-z0-9])/),c=m?m[1].toUpperCase():norm(s);return kind(c)?{k:kind(c),c}:null};
const base=()=>location.origin+location.pathname+'?openExternalBrowser=1',link=h=>window.TRIAL?'':base()+h,url=(k,c)=>link('#'+by(k)[1]+'='+c);
const share=(k,t,c)=>HUB.share(`${t}\n房號 ${c}\n主畫面有裝益智合輯的話，打開它，把這整段貼在首頁就能加入。沒裝就點連結：`,url(k,c));
const nm=()=>{try{return JSON.parse(localStorage.getItem('puzzlebox.net')||'{}').nm||''}catch(e){return''}};
/* 走各遊戲原本收邀請連結的路，直接加入。第一次玩的人要先取暱稱，取好再自動接著加入 */
let pass=0,wt=0,bt=0;/* 正要進朋友的房間：先不要跳出捏角色蓋住 */const busy=()=>Date.now()-bt<3000;
const go=(k,c)=>{clearInterval(wt);if(!nm()&&window.META){META.askName(true);let n=0;wt=setInterval(()=>{bt=Date.now();if(nm()&&!$('mnmov').classList.contains('on')){clearInterval(wt);go(k,c)}else if(++n>600)clearInterval(wt)},300);return}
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
#invbox{margin:10px 16px 0}#invbox form{display:flex;align-items:center;gap:8px;margin:0}
#invbox input{flex:1;min-width:0;height:44px;box-sizing:border-box;border:0;outline:0;padding:0 14px;border-radius:14px;background:var(--k-card,#1b2239);color:var(--k-ink,#f2f4fb);font:inherit;font-size:16px;-webkit-appearance:none;appearance:none;user-select:text;-webkit-user-select:text}
#invbox input::placeholder{color:var(--k-dim,#a3abc6)}
#invbox button{flex:none;min-width:72px;height:44px;min-height:0;padding:0 14px;border-radius:14px;background:var(--k-card,#1b2239);box-shadow:none;color:var(--k-ink,#f2f4fb);font-size:16px;font-weight:700}
#invbox p{margin:6px 2px 0;font-size:14px;line-height:1.5;color:var(--k-dim,#a3abc6)}#invbox p:empty{display:none}
#home .L.incat>#invbox{display:none}
</style>`);
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}};
const ask=(k,c)=>{const o=$('invask');if(o)o.remove();const e=document.createElement('div');e.id='invask';e.setAttribute('role','dialog');e.setAttribute('aria-label','朋友的邀請');
  e.innerHTML=`<div><h2>朋友找你玩「${by(k)[2]}」</h2><div class="c">${c}</div><p>主畫面有裝益智合輯的話，暱稱和進度都在那邊。先複製房號，再回主畫面打開它。</p><button>複製房號</button><i></i><p>沒裝也可以直接玩，但這裡看不到你主畫面那邊的進度。</p><button class="s">在這裡玩</button></div>`;
  const[a,b]=e.querySelectorAll('button'),p=e.querySelector('p');a.onclick=async()=>{if(await copy(c)){a.textContent='已複製 '+c;p.textContent='現在回主畫面打開益智合輯，在首頁搜尋下面那一格按「貼上」，就會進房間。'}else p.textContent='這裡不能自動複製，請長按上面的房號複製，再回主畫面打開益智合輯貼上。'};b.onclick=()=>{e.remove();go(k,c)};document.body.appendChild(e)};
/* 要比各遊戲自己收連結的動作早一步 */
const take=()=>{if(pass||!phone||app||window.TRIAL)return false;const m=location.hash.match(ROOMH);if(!m)return false;history.replaceState(history.state,'',location.pathname+location.search);ask(K.find(x=>x[1]===m[1])[0],m[2].toUpperCase());return true};
addEventListener('hashchange',e=>{if(take())e.stopImmediatePropagation()});
setTimeout(()=>{take();try{const u=new URL(location.href);if(u.searchParams.has('openExternalBrowser')){u.searchParams.delete('openExternalBrowser');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}catch(e){}mount()},0);

/* ---------- 首頁那一格 ---------- */
const mount=()=>{const at=$('gsearch');if(!at||$('invbox'))return;at.insertAdjacentHTML('afterend','<div id="invbox"><form><input id="invq" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="朋友的房號或整段邀請" aria-label="輸入房號或貼上邀請"><button>貼上</button></form><p aria-live="polite"></p></div>');
  const f=$('invbox').firstChild,q=$('invq'),b=f.querySelector('button'),p=$('invbox').lastChild;
  const run=(s,typed)=>{const r=parse(s);if(r){q.value='';b.textContent='貼上';p.textContent='';q.blur();go(r.k,r.c)}else p.textContent=typed?'這個房號不對，再看一次是不是打錯了。':'複製的內容裡沒有房號，請朋友再傳一次。';return!!r};
  q.oninput=e=>{b.textContent=q.value?'加入':'貼上';p.textContent='';/* 貼進整段邀請就直接加入 */if(q.value.length>8&&parse(q.value))run(q.value)};
  f.onsubmit=async e=>{e.preventDefault();if(q.value.trim()){run(q.value,1);return}let s='';try{s=await navigator.clipboard.readText()}catch(e){p.textContent='請長按左邊那一格，選「貼上」。';q.focus();return}if(s)run(s);else p.textContent='還沒有複製到東西，先複製朋友的邀請或房號。'}};
/* 遊戲大廳裡的房號格只放得下 5 個字：貼整段邀請也認得 */
document.addEventListener('paste',e=>{const t=e.target;if(!t||!t.matches||!t.matches('#rcode,#ncode,[data-jc]'))return;const s=(e.clipboardData&&e.clipboardData.getData('text')||'').trim(),r=s.length>5&&parse(s);if(r){e.preventDefault();t.blur();go(r.k,r.c)}},true);
return{busy,code,kind,parse,url,link,share,go,ask}})();
