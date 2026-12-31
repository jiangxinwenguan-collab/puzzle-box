/* ===== 競速款共用：大廳（分頁＋卡片）HUB、連線房間 ROOM =====
   遊戲設 endless:true、hubBack:'回選圖'（結束畫面的按鈕字）、lobby(pg,go,box){HUB.show(this,pg,go,box,{stats,go:[字,動作],tabs:[[id,名,()=>html]],on:{動作:(值,按鈕)=>…}})}。
   html 裡的按鈕寫 data-k="動作" data-v="值"，按了會呼叫 on[動作] 並重畫；on 回傳 false 就不重畫。 */
document.body.insertAdjacentHTML('beforeend',`<style>
.hbt{display:flex;gap:4px;margin:4px 0 14px;background:#1b2239;border-radius:14px;padding:4px}
.hbt button{flex:1;min-height:44px;border:0;border-radius:11px;background:none;color:#a3abc6;font:700 15px inherit;font-family:inherit}
.hbt button.on{background:#2d3757;color:#f2f4fb}
.hbg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.hbc{position:relative;display:block;text-align:left;border:0;border-radius:16px;overflow:hidden;background:#1b2239;color:#f2f4fb;padding:0;font-family:inherit;min-width:0}
.hbc .im{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;background:#252d48}
.hbc .bd{padding:9px 11px 11px;display:block}
.hbc b{display:block;font-size:15px;line-height:1.35}
.hbc small{display:block;color:#a3abc6;font-size:12px;line-height:1.45;margin-top:2px}
.hbc.on{outline:2px solid #ffd166;outline-offset:-2px}
.hbc.lk .im{filter:grayscale(1) brightness(.45)}
.hbc.w{grid-column:1/-1}
.hbc .mp{position:absolute;right:6px;top:6px;width:64px;height:64px;background:#0c1122b8;border-radius:12px}
.hbr{display:flex;gap:4px;margin-top:6px}
.hbs{display:flex;gap:8px;margin:0 0 12px;align-items:center;flex-wrap:wrap}
.hbs .sg{display:flex;background:#1b2239;border-radius:12px;padding:3px}
.hbs .sg button{border:0;background:none;color:#a3abc6;min-height:38px;padding:0 13px;border-radius:10px;font:600 14px inherit;font-family:inherit}
.hbs .sg button.on{background:#2d3757;color:#f2f4fb}
.hbp{background:#1b2239;border-radius:16px;padding:14px;margin:0 0 12px;color:#f2f4fb}
.hbp h4{margin:0 0 6px;font-size:16px}
.hbp p{margin:0 0 10px;color:#a3abc6;font-size:14px;line-height:1.6}
.hbp .bt,.hbb{border:0;border-radius:12px;min-height:44px;padding:0 16px;background:#2d3757;color:#f2f4fb;font:700 15px inherit;font-family:inherit}
.hbp .bt.g{background:#ffd166;color:#3a2600}
.hbp .bt:disabled{opacity:.45}
.hbp input{width:100%;box-sizing:border-box;min-height:46px;border-radius:12px;border:1px solid #2f3856;background:#11162a;color:#f2f4fb;padding:0 12px;font:600 16px inherit;font-family:inherit;margin:0 0 10px}
.hbp .rw{display:flex;gap:8px;flex-wrap:wrap}
.hbp .rw .bt{flex:1}
.hbp .ln{display:flex;align-items:center;gap:10px;min-height:44px;border-top:1px solid #ffffff14}
.hbp .ln b{flex:1;font-size:15px}.hbp .ln small{color:#a3abc6;font-size:13px}
.hbp .cd{font:800 34px/1.2 ui-monospace,monospace;letter-spacing:6px;text-align:center;margin:4px 0 10px}
.hb{color:#f2f4fb;padding-bottom:20px}
.hb .er{color:#ff9f9f;font-size:14px;margin:0 0 10px}
</style>`);
const HUB=(()=>{const TB={};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 獎盃小圖：on 顏色 */
const cup=(on,c='#ffd166',z=20)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5a5 5 0 01-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5" fill="${on?c:'none'}" stroke="${on?c:'#56607f'}" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 13v4M8 20h8" stroke="${on?c:'#56607f'}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
let live=null;
function show(g,pg,go,box,o){const tb=TB[g.id]&&o.tabs.some(t=>t[0]===TB[g.id])?TB[g.id]:o.tabs[0][0];TB[g.id]=tb;
  pg.innerHTML=o.stats.map(([a,b],i)=>`<div${i===1?' class="sv"':''}><b>${a}</b><small>${b}</small></div>`).join('');go.textContent=o.go[0];go.onclick=o.go[1];
  const cur=o.tabs.find(t=>t[0]===tb);box.innerHTML=`<div class="hb">${o.tabs.length>1?`<div class="hbt">${o.tabs.map(t=>`<button data-tb="${t[0]}" class="${t[0]===tb?'on':''}">${t[1]}</button>`).join('')}</div>`:''}${cur[2]()}</div>`;if(o.after)o.after(box,tb);
  const re=()=>{const sc=box.closest('.scroll')||box.parentNode,y=sc.scrollTop;g.lobby(pg,go,box);sc.scrollTop=y};live={g,re};
  box.onclick=e=>{const t=e.target.closest('[data-tb]');if(t){TB[g.id]=t.dataset.tb;beep(560,.05);re();return}const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const f=o.on&&o.on[b.dataset.k];if(f){beep(620,.05);if(f(b.dataset.v,b)!==false)re()}else if(b.dataset.gu){}const u=e.target.closest('[data-gu]');if(u)return};
  box.querySelectorAll('[data-gu]').forEach(b=>b.addEventListener('click',()=>{if(!b.disabled&&GROW.buy(g,b.dataset.gu))re()}))}
const seg=(k,v,L)=>`<div class="sg">${L.map(([a,n])=>`<button data-k="${k}" data-v="${a}" class="${String(a)===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
/* 複製或叫出分享選單 */
const share=async(text,url)=>{const s=url?text+'\n'+url:text;try{if(navigator.share&&/Mobi|Android|iPhone/i.test(navigator.userAgent)){await navigator.share({text:s});return'已開啟分享'}}catch(e){if(e&&e.name==='AbortError')return''}try{await navigator.clipboard.writeText(s);return'已複製，貼給朋友就可以'}catch(e){const t=document.createElement('textarea');t.value=s;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();return ok?'已複製，貼給朋友就可以':'這裡不能自動複製，請長按下面的代碼複製'}};
/* 每天固定的題目：日期當亂數種子，所有人同一天拿到一樣的 */
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()},dayR=k=>rng(day()*7+k*131);
const tab=(id,t)=>{TB[id]=t},refresh=id=>{if(live&&live.g.id===id&&$('levels').classList.contains('on'))live.re()};
return{day,dayR,show,seg,cup,esc,share,tab,refresh}})();

/* ===== 好友房間：房主開房拿 5 碼，朋友輸入就加入。伺服器只負責牽線，資料走手機之間直連；房主把每個人的位置轉給其他人 ===== */
const ROOM=(()=>{const CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',R={st:'idle',host:false,code:'',id:0,pl:[],cfg:{},err:'',on:{}};let peer=null,con=null,cs=new Map(),nid=2,lib=null,kind='race',tm=0,wd=0,pg=0,rt=0,seen=0;const VR=()=>typeof APP_VER==='string'?APP_VER:'',OLD='你們的遊戲版本不一樣，兩邊都把遊戲關掉重開，再加入一次',FAR='兩支手機連不起來，請再試一次。還是不行的話，兩邊連同一個 Wi-Fi，或換成行動網路';
const name=()=>{try{return(JSON.parse(localStorage.getItem('puzzlebox.net')||'{}').nm||'').slice(0,8)}catch(e){return''}},clean=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,8);
const load=()=>window.Peer?Promise.resolve():lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>window.Peer?ok():no();s.onerror=()=>{lib=null;no()};document.head.appendChild(s)}));
const opt=()=>{const o={debug:0};try{const x=JSON.parse(localStorage.getItem('puzzlebox.peerhost')||'null');if(x&&typeof x==='object')Object.assign(o,x)}catch(e){}return o};
const et=e=>{const t=e&&e.type;return t==='peer-unavailable'?'找不到這個房號，可能打錯或房主已經離開':['network','server-error','socket-error','socket-closed'].includes(t)?'連不上連線伺服器，請確認手機有網路':t==='browser-incompatible'?'這個瀏覽器不支援連線':'連線出了問題，請再試一次'};
const ui=()=>R.on.ui&&R.on.ui(),all=(m,x)=>{for(const [i,c] of cs)if(i!==x&&c.open)try{c.send(m)}catch(e){}};
/* 房主：給全部人；其他人：給房主 */const send=m=>{if(R.host)all(m);else if(con&&con.open)try{con.send(m)}catch(e){}};
const push=()=>{all({t:'room',pl:R.pl,cfg:R.cfg});ui()};
/* 房主跟連線伺服器斷了（切到別的 App、鎖螢幕、換網路）：一直試到接回來。已經在房裡的人不受影響，名單也不能動 */
const redo=()=>{clearTimeout(rt);const p=peer;if(!p||!R.host||p.destroyed||!p.disconnected)return;try{p.reconnect()}catch(e){}rt=setTimeout(redo,3000)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)redo()});
/* 在房間等的時候每 3 秒報平安；一邊停住了，另一邊看得到 */
const beat=()=>{clearInterval(pg);seen=Date.now();pg=setInterval(()=>{if(R.st!=='room')return;const n=Date.now();if(R.host){let ch=0;for(const[i,c]of cs){const p=R.pl.find(q=>q.id===i),z=n-(c.at||n)>10000?1:0;if(p&&(p.zz|0)!==z){p.zz=z;ch=1}}all({t:'pg'});if(ch)push()}else{send({t:'pg'});const z=n-seen>10000;if(!!R.quiet!==z){R.quiet=z;ui()}}},3000)};
function leave(msg){clearTimeout(tm);clearTimeout(rt);clearInterval(wd);clearInterval(pg);const p=peer;peer=null;try{con&&con.close()}catch(e){}cs.forEach(c=>{try{c.close()}catch(e){}});try{p&&p.destroy()}catch(e){}con=null;cs=new Map();Object.assign(R,{st:'idle',host:false,code:'',id:0,pl:[],quiet:false,err:msg||''});R.on.end&&R.on.end();ui()}
const need=()=>{const nm=name();if(!nm){if(window.META)META.askName();R.err='先取個暱稱，朋友才認得你';ui();return''}return nm};
/* 離開大廳和遊戲就關房 */const watch=()=>{clearInterval(wd);wd=setInterval(()=>{if(!$('levels').classList.contains('on')&&!$('play').classList.contains('on'))leave()},4000)};
const no=()=>{if(!window.TRIAL)return 0;R.err='試玩頁不能連線，正式上線後才能開房';ui();return 1};
async function create(k,info,cfg){if(no())return;const nm=need();if(!nm)return;kind=k;R.st='conn';R.err='';ui();try{await load()}catch(e){leave('連線元件下載失敗，請確認有網路');return}
  const go=n=>{const code=Array.from({length:5},()=>CH[Math.random()*CH.length|0]).join(''),p=peer=new Peer('pbx-'+kind+'-'+code,opt());p.on('open',()=>{if(peer!==p)return;clearTimeout(rt);/* 重連成功也會再來一次：房間還在，不能把名單清掉 */if(R.host&&R.st!=='conn'&&R.st!=='idle'){if(R.st==='room')push();return}nid=2;Object.assign(R,{st:'room',host:true,code,id:1,cfg,pl:[Object.assign({id:1,nm},info)]});watch();beat();ui()});p.on('connection',hostc);p.on('disconnected',()=>{if(peer===p&&!p.destroyed){clearTimeout(rt);rt=setTimeout(redo,300)}});p.on('error',e=>{if(peer!==p)return;if(e.type==='unavailable-id'&&n<3){p.destroy();go(n+1)}else if(R.st==='conn')leave(et(e))})};go(0)}
function hostc(c){c.on('data',m=>{c.at=Date.now();if(!m||typeof m!=='object'||m.t==='pg')return;if(m.t==='hi'){/* 對方沒收到回覆會再打一次招呼：再回一次 */if(c.pid){c.send({t:'you',id:c.pid,v:VR()});c.send({t:'room',pl:R.pl,cfg:R.cfg});return}if((m.v||'')!==VR()){c.send({t:'no',e:OLD});setTimeout(()=>c.close(),400);return}const mx=R.cfg.max|0||6;if(R.pl.length>=mx||R.st==='play'){c.send({t:'no',e:R.st==='play'?'他們正在比賽，等一下再加入':`房間滿了（最多 ${mx} 人）`});setTimeout(()=>c.close(),400);return}c.pid=nid++;cs.set(c.pid,c);R.pl.push(Object.assign({},m.i,{id:c.pid,nm:clean(m.nm)||'玩家'}));c.send({t:'you',id:c.pid,v:VR()});beep(880,.1);push()}
    else if(!c.pid)return;else if(m.t==='me'){const p=R.pl.find(q=>q.id===c.pid);if(p){Object.assign(p,m.i,{id:p.id,nm:p.nm});push()}}else R.on.msg&&R.on.msg(m,c.pid)});
  const gone=()=>{if(!c.pid||!cs.has(c.pid))return;cs.delete(c.pid);const p=R.pl.find(q=>q.id===c.pid);R.pl=R.pl.filter(q=>q!==p);R.on.gone&&R.on.gone(p);all({t:'gone',id:p.id});push()};c.on('close',gone);c.on('error',gone)}
async function join(k,code,info){if(no())return;const nm=need();if(!nm)return;kind=k;code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==5){R.err='房號是 5 個英文或數字';ui();return}R.st='conn';R.err='';ui();try{await load()}catch(e){leave('連線元件下載失敗，請確認有網路');return}
  const p=peer=new Peer(opt());p.on('open',()=>{const c=con=p.connect('pbx-'+kind+'-'+code,{reliable:true,serialization:'json'});let hi=0,ok=0;const end=()=>clearInterval(hi);tm=setTimeout(()=>{end();if(R.st==='conn'&&peer===p)leave(c.open?'房主那邊沒有回應，請房主回到遊戲畫面，再加入一次':FAR)},16000);
      /* 通了還不算進房：等房主把你放進名單、名單也送到，兩邊才真的都看得到對方 */c.on('open',()=>{const f=()=>{if(con!==c||ok||!c.open){end();return}try{c.send({t:'hi',nm,i:info,v:VR()})}catch(e){}};f();hi=setInterval(f,1500);watch()});
      c.on('data',m=>{if(con!==c)return;seen=Date.now();if(R.quiet){R.quiet=false;ui()}if(!m||typeof m!=='object'||m.t==='pg')return;if(m.t==='you'){if((m.v||'')!==VR()){end();leave(OLD);return}R.id=m.id}else if(m.t==='no'){end();leave(m.e)}else if(m.t==='room'){R.pl=m.pl;R.cfg=m.cfg;if(!ok&&R.id&&m.pl.some(q=>q.id===R.id)){ok=1;end();clearTimeout(tm);R.st='room';R.code=code;beat()}ui()}else if(m.t==='gone')R.on.gone&&R.on.gone({id:m.id});else R.on.msg&&R.on.msg(m,1)});
      c.on('close',()=>{end();if(con===c)leave(ok?'房主離開了，房間已關閉':FAR)})});p.on('error',e=>{if(peer===p)leave(et(e))})}
const info=i=>{const p=R.pl.find(q=>q.id===R.id);if(p)Object.assign(p,i);if(R.host)push();else send({t:'me',i})};
/* 進到某款遊戲的大廳：別款開的房間先關掉，免得兩款混在一起 */const at=k=>{if(R.st!=='idle'&&kind!==k){R.on={};leave()}};
return Object.assign(R,{at,create,join,leave,send,push,info,relay:(m,x)=>all(m,x),name})})();
