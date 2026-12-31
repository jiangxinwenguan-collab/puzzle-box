/* ===== 帳號：登入一次，同時拿到身分（Firebase）和自己的雲端存檔（Google 雲端硬碟，syncNow 在 app/16-ballx.js） =====
   帳號權限：Google 登入 → 管理者逐個帳號開關「限定項目」 =====
   真正的門在資料庫規則（tools/db-rules.json 的 gate 那一段），這裡只負責畫面和讀寫。
   新增一種限定項目：在 APPS 加一行就會出現在後台，資料庫規則不用改。
   遊戲用法：PERM.has('代號')、PERM.on(fn)、PERM.state('代號')、PERM.login()、PERM.app('代號').rooms／.bank */
window.PERM=(()=>{
const APPS={party:['家庭聚會','猜歌、歌詞、台詞，和連線房間']};
/* Firebase 專案 puzzle-box-rank 的「網路 API 金鑰」。這是公開的專案代號，不是密碼，本來就要放在網頁裡（真正的門是資料庫規則）。空的＝登入功能還沒開 */
const FKEY='AIzaSyBjcbkvvzfd37IywWdTrA-GllekWsM5-8o';
const DB='https://puzzle-box-rank-default-rtdb.asia-southeast1.firebasedatabase.app/gate/';
/* 鍵名用 puzzlebox.sync 開頭：匯出存檔、雲端備份都不會帶走登入資料（isSaveKey） */
const SK='puzzlebox.sync.acct',NK='puzzlebox.sync.nonce';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijklmnopqrstuvwxyz012345'[b&31]).join('');
const ekey=e=>String(e||'').trim().toLowerCase().replace(/\./g,','),email=k=>k.replace(/,/g,'.');
const nick=()=>{let s='';try{s=JSON.parse(localStorage.getItem('puzzlebox.net')||'{}').nm||''}catch(e){}return String(s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,8)||'玩家'};
/* S：{uid,e,rt,p:{代號:true},own,adm,ok}；ok＝至少跟資料庫確認過一次。
   own＝最高管理者（資料庫 gate/own，只能在 Firebase 主控台改，後台移除不了）；adm＝主管理者（gate/adm，只有 own 能新增取消），own 也算 adm */
let S=null,tok='',exp=0,tokP=null,off=0,seen=false,last='',err='';const fns=new Set();
try{const s=JSON.parse(localStorage.getItem(SK));if(s&&s.uid&&s.rt)S=s}catch(e){}
const store=()=>{try{S?localStorage.setItem(SK,JSON.stringify(S)):localStorage.removeItem(SK)}catch(e){}};
const has=k=>!!(S&&S.ok&&(S.adm||S.p&&S.p[k]===true));
const state=(k='party')=>!S?'out':!S.ok?'wait':has(k)?'yes':'no';
const sig=()=>S?[S.uid,S.ok,S.own,S.adm,...Object.keys(S.p||{}).sort()].join():'';
const emit=()=>{const s=sig();if(s===last)return;last=s;fns.forEach(f=>{try{f(state())}catch(e){console.error(e)}});draw()};last=sig();
const wipe=()=>{GDRV.set(null);SYNC.err='';S=null;tok='';exp=0;seen=false;store();emit()};

/* ---------- 登入（整頁跳到 Google 再回來，iPhone 主畫面模式也能用） ---------- */
const inApp=()=>/\bLine\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
const DSC='https://www.googleapis.com/auth/drive.appdata';
/* 一次授權兩件事：id_token＝帳號身分、token＝雲端存檔。again＝只是回來續雲端授權，選到別的帳號就擋下，不換進度 */
function goGoogle(again){again=again===true&&!!S;
  if(!FKEY){err='帳號功能還沒開放，請等下一版。';return draw()}
  if(/\bLine\//i.test(navigator.userAgent)){location.href=location.origin+location.pathname+'?openExternalBrowser=1';return}
  if(inApp()){err='這個 App 裡面不能登入 Google。請用 Safari 或 Chrome 打開遊戲網址再登入。';return draw()}
  const n=rid(24),st='pbl.'+rid(16);try{localStorage.setItem(NK,JSON.stringify([st,n,again?S.e:'']))}catch(e){}
  location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:DEFCID,redirect_uri:location.origin+location.pathname.replace(/index\.html$/,''),response_type:'id_token token',scope:'openid email '+DSC,nonce:n,state:st,...(again?{login_hint:S.e}:{prompt:'select_account'})})}
const post=async(u,b)=>{const r=await fetch(u+'?key='+encodeURIComponent(FKEY),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error((j.error&&j.error.message)||'HTTP '+r.status);e.code=r.status;throw e}return j};
async function back(){const h=new URLSearchParams(location.hash.slice(1)),st=h.get('state')||'';if(!st.startsWith('pbl.'))return;
  history.replaceState(null,'',location.pathname+location.search);let q=[];try{q=JSON.parse(localStorage.getItem(NK))||[];localStorage.removeItem(NK)}catch(e){}
  const it=h.get('id_token');open();
  try{if(h.get('error'))throw new Error(h.get('error')==='access_denied'?'你取消了登入':h.get('error'));
    const pl=JSON.parse(atob(it.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(st!==q[0]||pl.nonce!==q[1])throw new Error('登入逾時，請再按一次登入');
    const em=String(pl.email||'').toLowerCase(),drv=(h.get('scope')||'').split(' ').includes(DSC)&&h.get('access_token');
    if(q[2]&&(!S||S.e!==em))throw new Error(S?'這份進度是 '+S.e+' 的，剛才選到 '+em+'。要換帳號請按「換帳號」':'請重新登入');
    GDRV.set(drv?{e:em,t:drv,x:Date.now()+((+h.get('expires_in')||3600)-60)*1000,n:1,o:1}:null);SYNC.err=drv?'':'剛才沒有同意雲端存檔，進度還不會備份。要備份請按「立即備份」並勾選同意';
    if(q[2]){err='';return}
    err='登入中…';draw();
    const j=await post('https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp',{postBody:new URLSearchParams({id_token:it,providerId:'google.com'}).toString(),requestUri:location.origin,returnSecureToken:true});
    const nx={uid:j.localId,e:String(j.email).toLowerCase(),rt:j.refreshToken,p:{},own:false,adm:false,ok:false};/* 先決定這支手機的進度要不要換，再記住登入 */
    S=nx;tok=j.idToken;exp=Date.now()+(+j.expiresIn-120)*1000;seen=false;store();err='';emit();await slot()}
  catch(e){err=(q[2]?'備份':'登入')+'沒有成功：'+e.message;draw()}}
/* 進度跟著帳號走：同一個帳號就繼續，不同帳號就整份換掉（acct-slot.js） */
let ask=null;
const same=()=>{const o=SLOT.own();return!!(S&&o&&o.u===S.uid)};
async function slot(ans){if(!S)return;try{const r=await SLOT.pick(S.uid,S.e,ans);if(r==='go'){err='';H.textContent='換帳號';B.innerHTML='<p>正在換成這個帳號的進度…</p>';location.reload();return}
    ask=r.ask?{k:r.ask,...await SLOT.info(r.ask)}:null}
  catch(e){ask=null;const m=e.message;wipe();err='沒有換帳號，進度都沒有動。原因：'+m;draw();return}
  draw();await Promise.all([check(),cloud()])}
/* 登入回來（或換好帳號重新整理）之後，接著把雲端存檔對齊 */
async function cloud(){const v=GDRV.get();if(!S||ask||!same()||!v||SYNC.bye)return;if(v.e!==S.e)return GDRV.set(null);
  if(v.o){GDRV.set({...v,n:0,o:0});if(!O.classList.contains('on'))open()}if(v.n)await syncNow(true)}
function token(){if(tok&&Date.now()<exp)return Promise.resolve(tok);if(!S)return Promise.reject(new Error('還沒登入'));if(tokP)return tokP;const me=S;
  return tokP=post('https://securetoken.googleapis.com/v1/token',{grant_type:'refresh_token',refresh_token:S.rt}).then(j=>{if(S!==me)throw new Error('帳號已切換');tok=j.id_token;exp=Date.now()+(+j.expires_in-120)*1000;S.rt=j.refresh_token;store();return tok})
    .catch(e=>{if(S===me&&e.code===400&&/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(e.message))wipe();throw e}).finally(()=>{tokP=null})}
async function api(path,method='GET',body,again){const t=await token(),r=await fetch(DB+path+'.json?auth='+encodeURIComponent(t),{method,cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  if(r.ok)return r.json();const j=await r.json().catch(()=>({}));
  if(r.status===401&&/expired/i.test(j.error||'')&&!again){exp=0;return api(path,method,body,1)}
  const e=new Error(r.status===401||r.status===403?'沒有權限':'資料庫沒有回應（'+r.status+'）');e.denied=r.status===401||r.status===403;throw e}
const NOW={'.sv':'timestamp'},now=()=>Date.now()+off;

/* ---------- 權限檢查：開機、切回畫面、每 30 秒 ---------- */
let chk=null;
const check=()=>chk||(chk=(async()=>{if(!S||!FKEY)return;const me=S,k=encodeURIComponent(ekey(S.e));
  try{const[p,a,o]=await Promise.all([api('perm/'+k),api('adm/'+k),api('own/'+k)]);if(S!==me)return;
    S.p={};for(const x in p||{})if(p[x]===true)S.p[x]=true;S.own=o===true;S.adm=S.own||a===true;S.ok=true;store();emit();
    if(!seen&&same()){seen=true;const u=await api('users/'+S.uid,'PUT',{e:S.e,n:nick(),t:NOW});if(u&&typeof u.t==='number')off=u.t-Date.now()}}
  catch(e){if(S===me&&e.denied){S.p={};S.own=S.adm=false;S.ok=true;store();emit()}}
})().finally(()=>{chk=null}));
setInterval(()=>{if(S&&!document.hidden)check()},30000);
document.addEventListener('visibilitychange',()=>{if(S&&!document.hidden)check()});
addEventListener('online',()=>S&&check());

/* ---------- 給遊戲用：房間清單、題庫 ---------- */
const app=k=>({
  rooms:{put:o=>api(`rooms/${k}/${S?S.uid:'x'}`,'PUT',{id:String(o.id),code:String(o.code),nm:String(o.nm||nick()).slice(0,8),gid:String(o.gid||''),n:o.n|0,t:NOW}).then(()=>{},e=>{if(e.denied)check();throw e}),
    del:()=>S?api(`rooms/${k}/${S.uid}`,'DELETE').then(()=>{}):Promise.resolve(),
    watch(cb){let on=true,busy=false;const f=async()=>{if(!on||busy||document.hidden)return;if(!has(k)){cb([]);return}busy=true;
        try{const j=await api('rooms/'+k)||{};if(on)cb(Object.keys(j).map(u=>({...j[u],mine:!!S&&u===S.uid})).filter(r=>now()-r.t<40000))}catch(e){if(on&&e.denied){cb([]);check()}}busy=false};
      const t=setInterval(f,4000);f();return()=>{on=false;clearInterval(t)}}},
  bank:{list:async()=>{const j=await api('bank/'+k)||{};return Object.keys(j).map(id=>({id,...j[id],mine:!!S&&j[id].by===S.uid})).sort((a,b)=>a.t-b.t)},
    save:async o=>{if(!S)throw new Error('還沒登入');const id=o.id||rid(12);await api(`bank/${k}/${id}`,'PUT',{kind:String(o.kind),title:String(o.title||'').slice(0,30),text:String(o.text||''),by:S.uid,nm:nick(),t:NOW});return id},
    del:id=>api(`bank/${k}/${encodeURIComponent(id)}`,'DELETE').then(()=>{})}});

/* ---------- 畫面：帳號 ---------- */
document.head.insertAdjacentHTML('beforeend',`<style id="permcss">
#toastr{z-index:120!important}
#permov{position:fixed;inset:0;z-index:97;background:#000a;display:none;align-items:flex-end;justify-content:center}
#permov.on{display:flex}
#permov .pm{width:100%;max-width:560px;max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;background:var(--k-bg);color:var(--k-ink);border-radius:22px 22px 0 0;font-size:16px;line-height:1.5}
@media(min-width:600px){#permov{align-items:center}#permov .pm{border-radius:22px}}
#permov .pmhd{display:flex;align-items:center;gap:8px;padding:10px 8px 6px 18px}
#permov .pmhd h2{margin:0;flex:1;font-size:21px}
#permov .pmbd{overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 16px calc(20px + env(safe-area-inset-bottom))}
#permov button{min-height:44px;border:0;border-radius:12px;padding:0 16px;background:var(--k-card2);color:var(--k-ink);font:inherit;font-weight:700;box-shadow:none}
#permov button.go{background:var(--k-gold);color:var(--k-goldink)}
#permov button.w{display:block;width:100%;margin-top:10px;min-height:50px}
#permov button.t{background:none;padding:0 10px;color:var(--k-dim);font-weight:600}
#permov button:disabled{opacity:.5}
#permov p{margin:6px 0 10px;color:var(--k-dim)}
#permov .bx{background:var(--k-card);border-radius:16px;padding:12px 14px;margin:0 0 10px}
#permov .em{overflow-wrap:anywhere;font-weight:700}
#permov .me{box-shadow:inset 0 0 0 1.5px var(--k-dim)}
#permov .nm{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px}#permov .nm b{font-size:20px}
#permov .tg{display:inline-block;padding:1px 9px;border-radius:9px;background:var(--k-card2);color:var(--k-ink);font-size:13.5px;font-weight:700}#permov .hd .tg{margin-left:8px;vertical-align:2px}
#permov .bt{display:flex;gap:8px;margin-top:10px}#permov .bt button{flex:1 1 auto;padding:0 6px;white-space:nowrap}
#permov .sv{margin-top:4px}#cfgwho{margin:0 0 12px;overflow-wrap:anywhere}#cfgwho small{display:block;color:var(--k-dim);font-size:14px}#cfgwho .er{color:#ffb4a8}
#permov .er{color:#ffb4a8}
#permov h3{margin:20px 2px 8px;font-size:17px}
#permov input{box-sizing:border-box;width:100%;min-height:46px;padding:0 12px;border-radius:12px;border:1px solid var(--k-card2);background:var(--k-bg);color:var(--k-ink);font:inherit;margin-bottom:8px}
#permov .pmfl{display:flex;gap:6px;margin-bottom:10px}#permov .pmfl button{flex:1;padding:0 4px;font-size:15px;background:var(--k-card);color:var(--k-dim)}#permov .pmfl button.on{background:var(--k-card2);color:var(--k-ink)}
#permov .hd{display:flex;align-items:flex-start;gap:8px}#permov .hd>div{flex:1;min-width:0}#permov .hd b{font-size:17px}
#permov small{display:block;color:var(--k-dim);font-size:14px;overflow-wrap:anywhere}
#permov .sw{display:flex;align-items:center;gap:12px;width:100%;margin-top:8px;padding:8px 12px;text-align:left}
#permov .sw span{flex:1}#permov .sw i{flex:none;width:50px;height:30px;border-radius:15px;background:#ffffff26;position:relative;transition:background .15s}
#permov .sw i::after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}
#permov .sw[aria-checked=true] i{background:#2fa36b}#permov .sw[aria-checked=true] i::after{transform:translateX(20px)}
#permov .rw{display:flex;align-items:center;gap:8px;padding:4px 0}#permov .rw>div{flex:1;min-width:0}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="permov" role="dialog" aria-modal="true" aria-label="帳號"><div class="pm"><div class="pmhd"><h2></h2><button class="t" data-a="x">關閉</button></div><div class="pmbd"></div></div></div>');
const O=$('permov'),H=O.querySelector('h2'),B=O.querySelector('.pmbd');let page='me',D=null,flt='all',busy=false;
const open=(p='me')=>{page=p;O.classList.add('on');draw()},close=()=>{O.classList.remove('on');page='me';D=null;err=''};
const say=t=>{try{toastR(t)}catch(e){}};
const when=t=>{const d=Math.floor((now()-t)/864e5);return d<1?'今天來過':d<30?d+' 天前來過':new Date(t).toLocaleDateString('zh-TW')+' 來過'};
/* 目前登入的是誰：帳號頁和後台最上面都用同一張（管理者可能有好幾個帳號，容易搞混） */
const role=()=>!S.ok?'確認中':S.own?'最高管理者':S.adm?'主管理者':'一般帳號';
const at=()=>{let t=0;try{t=+localStorage.getItem('puzzlebox.sync.at')||0}catch(e){}if(!t)return'還沒備份到雲端';const d=new Date(t),c=new Date(),h=d.toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false});
  return'上次備份：'+(d.toDateString()===c.toDateString()?'今天 ':d.toLocaleDateString('zh-TW',{month:'numeric',day:'numeric'})+' ')+h};
const saved=()=>`<small class="sv">${!same()?'':SYNC.st?'雲端備份中…':at()}</small>${SYNC.err&&same()?`<small class="er">${esc(SYNC.err)}</small>`:''}`;
const who=()=>`<div class="bx me"><small>目前登入的帳號</small><div class="nm"><b>${esc(same()?nick():'還沒取暱稱')}</b><span class="tg">${role()}</span></div><div class="em">${esc(S.e)}</div>${saved()}<div class="bt">${page==='adm'?'':`<button data-a="sy"${SYNC.st?' disabled':''}>立即備份</button>`}<button data-a="sw2">換帳號</button><button data-a="out">登出</button></div></div>`;
/* 雲朵那一頁：同一個狀態，只是換個地方看 */
const oldc=()=>{try{return!!localStorage.getItem('puzzlebox.sync.on')}catch(e){return false}};
function cfg(){$('cfgwho').innerHTML=S?`<small>目前登入的帳號</small><b>${esc(same()?nick():'')}</b> ${esc(S.e)}${saved()}`:
    oldc()?'你以前連過 Google 雲端。現在只要登入一次，以前的雲端存檔就會接上，不用再分開連。':'登入一次，進度就會備份到你自己的 Google 雲端，換手機也接得上。不登入也能玩。';
  $('cfgsync').textContent=S?'立即備份':'用 Google 帳號登入';$('cfgsync').disabled=!!SYNC.st;$('cfgacct').textContent=S&&S.adm?'帳號與管理後台':'帳號、換帳號、登出';$('cfgacct').hidden=!S;$('cfgbk').hidden=!S}
SYNC.onst=()=>draw();
function draw(){cfg();if(!O.classList.contains('on'))return;if(page==='adm'&&!(S&&S.adm))page='me';if(page==='adm')return admin();
  H.textContent='帳號';const e=err?`<p class="er">${esc(err)}</p>`:'';
  if(!S){B.innerHTML=`${e}<p>登入一次就好：進度會備份到你自己的 Google 雲端，換手機也接得上；管理者也能幫你開通限定的遊戲。</p><p>只會看到你的 Email，和這個遊戲自己的存檔，看不到你的其他檔案。不登入也能玩其他所有遊戲。</p><button class="go w" data-a="in">用 Google 帳號登入</button>`;return}
  if(ask){B.innerHTML=`${e}<div class="bx"><small>目前登入</small><div class="em">${esc(S.e)}</div></div><div class="bx"><b>這支手機上的進度是誰的？</b><p>${ask.k==='cloud'?'這支手機本來就有一份連過 Google 雲端的進度':'這支手機還收著一份沒有主人的進度'}${ask.nm?`，暱稱「${esc(ask.nm)}」`:''}。每個帳號的進度會完全分開，請選一次就好。</p></div><button class="go w" data-a="ky">是這個帳號的</button><button class="w" data-a="kn">不是，這個帳號從零開始</button><p>選「不是」的話，原本那份會收好，之後登入另一個帳號時可以領回去。</p>`;return}
  const my=Object.keys(APPS).filter(has);
  B.innerHTML=`${e}${who()}<p>進度、暱稱、紙娃娃和收藏都只屬於這個帳號。剛登入時會自動備份，隔一段時間後請按「立即備份」。${S.adm?'所有限定項目都能用。':''}</p>`+
    (S.adm?'<button class="go w" data-a="adm">打開管理後台</button>':
     !S.ok?'<p>正在確認權限…</p>':my.length?`<div class="bx"><small>已開通</small>${my.map(k=>`<b>${APPS[k][0]}</b><small>${APPS[k][1]}</small>`).join('')}</div>`:
     '<p>這個帳號還沒有開通的項目。把上面的 Email 傳給管理者，開通後大約半分鐘就會生效。</p><button class="go w" data-a="cp">複製我的 Email</button>')+
    '<button class="w" data-a="re">重新檢查權限</button>'}

/* ---------- 畫面：管理後台 ---------- */
const KN={lyric:'歌詞題',line:'台詞題',song:'歌單',quiz:'問答題'};
async function load(){try{const[u,p,m,ad,ow,...b]=await Promise.all([api('users'),api('perm'),api('memo'),api('adm'),api('own'),...Object.keys(APPS).map(k=>api('bank/'+k))]);
    const L={},g=k=>L[k]||(L[k]={k,us:[],p:{},m:''});
    for(const i in u||{}){const x=g(ekey(u[i].e));x.us.push(i);if(!x.t||u[i].t>x.t){x.t=u[i].t;x.n=u[i].n}}
    for(const k in p||{})g(k).p=p[k];for(const k in m||{})g(k).m=m[k];for(const k in ad||{})g(k).ad=true;for(const k in ow||{})g(k).ow=true;
    /* 題庫只留「誰、哪一種、什麼時候」，標題和內容不留在後台，免得管理者先看到答案 */
    const bk=[];Object.keys(APPS).forEach((a,i)=>{for(const id in b[i]||{}){const q=b[i][id];bk.push({a,id,nm:q.nm,by:q.by,kind:q.kind,t:q.t})}});
    const z=g(ekey(S.e));if(!z.t){z.t=now();z.n=nick()}/* 自己一定在名單裡 */
    D={l:Object.values(L).sort((a,b)=>(b.t||0)-(a.t||0)),bk:bk.sort((a,b)=>b.t-a.t)};err=''}
  catch(e){err='讀不到名單：'+e.message;if(e.denied)check()}draw()}
const any=x=>x.ad||x.ow||Object.keys(APPS).some(k=>x.p[k]===true);
function admin(){H.textContent='管理後台';const keep={};B.querySelectorAll('input').forEach(i=>keep[i.id]=i.value);const y=B.scrollTop,e=err?`<p class="er">${esc(err)}</p>`:'';
  if(!D){B.innerHTML=e+who()+(err?'<button class="w" data-a="ld">再試一次</button>':'<p>讀取名單中…</p>');return}
  const me=ekey(S.e),mine=x=>x.k===me,l=[...D.l.filter(mine),...D.l.filter(x=>!mine(x))],y1=l.filter(any),n1=l.filter(x=>!any(x)),v=flt==='yes'?y1:flt==='no'?n1:l,ks=Object.keys(APPS);
  B.innerHTML=`${e}${who()}<div class="bx"><b>用 Email 開通</b><small>對方還沒登入過也可以先開。</small>
    <input id="pmE" type="email" inputmode="email" autocapitalize="off" autocomplete="off" placeholder="對方的 Google Email" aria-label="對方的 Google Email" style="margin-top:8px"><input id="pmM" maxlength="20" placeholder="備註（例如：大姊），可不填" aria-label="備註">
    ${ks.map(k=>`<button class="go w" style="margin-top:2px" data-a="add" data-g="${k}">開通${APPS[k][0]}</button>`).join('')}</div>
    <h3>帳號</h3><div class="pmfl">${[['all','全部',l],['yes','已開通',y1],['no','未開通',n1]].map(q=>`<button data-a="fl" data-g="${q[0]}" class="${flt===q[0]?'on':''}">${q[1]} ${q[2].length}</button>`).join('')}</div>`+
    (v.map(x=>`<div class="bx${mine(x)?' me':''}"><div class="hd"><div><b>${esc(x.m||x.n||'還沒登入過')}</b>${mine(x)?'<span class="tg">這是你</span>':''}<small>${esc(email(x.k))}</small><small>${x.t?(x.m?'暱稱 '+esc(x.n)+'，':'')+when(x.t):'對方登入後就會生效'}</small></div><button class="t" data-a="mm" data-k="${esc(x.k)}">備註</button>${mine(x)||x.ow||x.ad&&!S.own?'':`<button class="t" data-a="rm" data-k="${esc(x.k)}">刪除</button>`}</div>
      ${x.ow||x.ad?`<p style="margin:8px 0 0">${x.ow?'最高管理者':'主管理者'}，全部項目都能用。</p>`:''}${S.own&&!x.ow&&!mine(x)?`<button class="sw" role="switch" aria-checked="${!!x.ad}" data-a="ad" data-k="${esc(x.k)}"><span>主管理者<small>可以進後台、幫親友開關權限</small></span><i></i></button>`:''}
      ${x.ow||x.ad?'':ks.map(k=>`<button class="sw" role="switch" aria-checked="${x.p[k]===true}" data-a="sw" data-k="${esc(x.k)}" data-g="${k}"><span>${APPS[k][0]}<small>${APPS[k][1]}</small></span><i></i></button>`).join('')}</div>`).join('')||'<p>這裡還沒有帳號。親友登入過就會出現，也可以先用 Email 開通。</p>')+
    `<h3>親友加的題目</h3><p>為了不讓你先看到答案，這裡只顯示誰加的、哪一種。</p>${D.bk.length?`<div class="bx">${D.bk.map((q,i)=>`<div class="rw"><div>${esc(q.nm)}<small>${esc(KN[q.kind]||'其他')}，${new Date(q.t).toLocaleDateString('zh-TW')}</small></div><button class="t" data-a="bd" data-i="${i}">刪除</button></div>`).join('')}</div>`:'<p>還沒有人加題目。</p>'}<button class="w" data-a="ld">重新整理</button><button class="w t" data-a="me">回帳號頁</button>`;
  B.querySelectorAll('input').forEach(i=>{if(keep[i.id])i.value=keep[i.id]});B.scrollTop=y}
const P=k=>encodeURIComponent(k);
/* 關掉權限時順手把那個人開著的房間拿掉 */
const setP=async(x,g,on)=>{await api(`perm/${P(x.k)}/${g}`,on?'PUT':'DELETE',on?true:undefined);if(on)x.p[g]=true;else{delete x.p[g];await Promise.all(x.us.map(u=>api(`rooms/${g}/${u}`,'DELETE').catch(()=>{})))}};
const ACT={x:close,in:()=>goGoogle(),me:()=>{page='me';err='';draw()},adm:()=>{page='adm';D=null;err='';draw();return load()},ld:load,
  cp:async()=>{try{await navigator.clipboard.writeText(S.e);say('已複製')}catch(e){prompt('複製這個 Email',S.e)}},
  re:async()=>{await check();say(state()==='yes'?'已開通':'已重新檢查')},
  ky:()=>slot(true),kn:()=>slot(false),
  sy:()=>GDRV.tok()?syncNow(true):goGoogle(true),
  sw2:()=>{if(confirm('要換另一個帳號嗎？\n\n目前這份進度會收好，換回來就會恢復。'))goGoogle()},
  bk:async()=>{const r=await SLOT.backup(S.uid);if(!r)return say('這個帳號是從零開始的，沒有登入前的備份');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'puzzlebox',t:r.t,data:r.d})],{type:'application/json'}));a.download='益智合輯登入前備份.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},
  out:()=>{if(confirm('要登出帳號嗎？\n\n畫面上的進度會留著，還是屬於這個帳號。登入另一個帳號時才會換掉。')){const u=S.uid;Object.keys(APPS).filter(has).forEach(k=>api(`rooms/${k}/${u}`,'DELETE').catch(()=>{}));err='';wipe();draw()}},
  fl:b=>{flt=b.dataset.g;draw()},
  add:async b=>{const e=$('pmE').value.trim().toLowerCase(),m=$('pmM').value.trim();if(!/^[^\s@#$[\]\/,]+@[^\s@#$[\]\/,]+\.[a-z]{2,}$/.test(e)){err='Email 格式不對，請再看一次。';draw();B.scrollTop=0;return}
    const k=ekey(e);await setP({k,us:[],p:{}},b.dataset.g,true);if(m)await api('memo/'+P(k),'PUT',m);$('pmE').value=$('pmM').value='';say('已開通 '+e);await load()},
  sw:async b=>{const x=D.l.find(q=>q.k===b.dataset.k),on=x.p[b.dataset.g]!==true;await setP(x,b.dataset.g,on);say(on?'已開通':'已關掉');draw()},
  ad:async b=>{const x=D.l.find(q=>q.k===b.dataset.k),on=!x.ad;if(on&&!confirm(`要把 ${email(x.k)} 設成主管理者嗎？\n\n這個帳號可以進後台、看到所有人的 Email，也能開關親友的權限。只有你能取消。`))return;
    await api('adm/'+P(x.k),on?'PUT':'DELETE',on?true:undefined);x.ad=on;say(on?'已設成主管理者':'已取消主管理者');draw()},
  mm:async b=>{const x=D.l.find(q=>q.k===b.dataset.k),t=prompt('幫這個帳號取個備註，例如「大姊」。清空就是拿掉。',x.m);if(t===null)return;const m=t.trim().slice(0,20);await api('memo/'+P(x.k),m?'PUT':'DELETE',m||undefined);x.m=m;draw()},
  rm:async b=>{const x=D.l.find(q=>q.k===b.dataset.k);if(!confirm(`要刪除 ${email(x.k)} 嗎？\n\n權限會全部收回，名單也會拿掉。對方再登入會重新出現在「未開通」。`))return;
    if(x.ad)await api('adm/'+P(x.k),'DELETE');for(const g in x.p)await setP(x,g,false);await api('memo/'+P(x.k),'DELETE');await Promise.all(x.us.map(u=>api('users/'+u,'DELETE')));await load()},
  bd:async b=>{const q=D.bk[+b.dataset.i];if(!confirm(`要刪掉 ${q.nm} 加的這份${KN[q.kind]||'題目'}嗎？刪了救不回來。`))return;await app(q.a).bank.del(q.id);await load()}};
O.addEventListener('click',async e=>{if(e.target===O)return close();const b=e.target.closest('button[data-a]');if(!b||busy)return;busy=true;b.disabled=true;
  try{await ACT[b.dataset.a](b)}catch(x){err='沒有完成：'+x.message;draw();B.scrollTop=0}finally{busy=false;b.disabled=false}});
$('cfgsync').onclick=()=>{if(S&&same())return ACT.sy();$('cfgov').style.display='none';open();if(!S)goGoogle()};
$('cfgbk').onclick=()=>ACT.bk();
$('cfgacct').onclick=()=>{$('cfgov').style.display='none';open();check()};
draw();
back().then(()=>{/* 上次沒問完、或換到一半失敗：再處理一次，不讓帳號和進度對不上 */
  if(S&&!same()&&!ask){if(SLOT.err()){const m=SLOT.err();wipe();err='沒有換帳號，進度都沒有動。原因：'+m;open()}else return slot().then(()=>{if(ask)open()})}
  else return Promise.all([check(),cloud()])});
return{has,state,on:f=>{fns.add(f);return()=>fns.delete(f)},login:()=>{open();check()},uid:()=>S?S.uid:null,check,app,...app('party')}})();
