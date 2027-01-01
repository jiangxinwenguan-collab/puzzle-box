/* ===== 家庭聚會遊戲共用 PT =====
   一套規則程式同時給三種玩法用：單機（對電腦）、一支手機輪流、多支手機連線。
   - 規則都在「主機」上算（PT.run）：單機就是自己這支；連線時是房主那支。其他人只收到自己看得到的畫面資料（view），看不到別人的牌。
   - 每款遊戲用 PT.def(id,{...}) 登記：
       min,max            人數
       init(X)            開局，回傳狀態 s（只能放可以轉成 JSON 的東西，房主重開網頁才接得回來）
       wait(s,X)          現在在等哪幾個座位
       act(s,i,a,X)       座位 i 做了動作 a；回傳文字＝不合規則的原因，回傳 false＝不理它
       bot(s,i,X)         電腦（或離線、超時的人）怎麼做，回傳動作
       tick(s,X,t)        有時間性的階段，回傳 true＝畫面要更新
       view(s,i,X)        座位 i 看得到的資料
       paint(v,S)         畫面，回傳 {top,mid,bot} 三塊 HTML
       bmax,pmax          加電腦最多補到幾人、一支手機輪流最多幾人（沒寫＝max）；duel 兩人對下的棋（26t6b）
       on:{動作:(S,值,元素)=>…}  按鈕（data-a="動作" data-v="值"），沒寫就直接送給主機
     s.over={rank:[{i,sc,tx}]} 代表整場結束。
   - 有 data-k 的元素換位置時會自動滑過去；第一次出現時從 data-f 指的元素飛出來。 */
const PT=(()=>{
const KEY='puzzlebox.party',HK='puzzlebox.sync.partyhost',GK='puzzlebox.sync.partyguest'/* 我加入的房間：整頁重開要回得去 */,HOLD=6e5/* 亮著螢幕一直接不回去，10 分鐘才停 */,LONG=216e5/* 關螢幕、關網頁之後，6 小時內都能一鍵回房 */,DEF={},R=Math.random,now=()=>Date.now();
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')return s}catch(e){}return{}};
const save=o=>{const s=Object.assign(load(),o);try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return s};
const rec=(id,f)=>{const s=load(),a=s.rec=s.rec||{},r=a[id]=a[id]||{n:0,w:0,b:0};f(r);save({rec:a});return r};
const recOf=id=>(load().rec||{})[id]||{n:0,w:0,b:0};
const fast=()=>window.__ptfast||1;
const shuf=a=>shuffle(R,a),pickN=(a,n)=>shuf(a.slice()).slice(0,n),one=a=>a[Math.floor(R()*a.length)],rng2=(a,b)=>a+Math.floor(R()*(b-a+1));
/* 外來文字一律把特殊符號換成全形，之後放進畫面都安全 */
const FW={'<':'＜','>':'＞','"':'＂',"'":'＇','`':'｀','&':'＆'},cleanS=s=>String(s).replace(/[\u0000-\u001f]/g,'').replace(/[<>"'`&]/g,c=>FW[c]);
const clean=(v,d=0)=>typeof v==='string'?cleanS(v):typeof v==='number'?(Number.isFinite(v)?v:0):v===true||v===false||v==null?v:d>9?null:Array.isArray(v)?v.map(x=>clean(x,d+1)):typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[cleanS(k),clean(x,d+1)])):null;
const okAv=s=>typeof s==='string'&&s.length<30000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s)?s:'';
const nmOf=s=>cleanS(s||'').trim().slice(0,8);

/* ---------- 頭像：玩家用自己捏的角色，電腦用隨機捏的 ---------- */
const AVC={};
const small=cv=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,96,96);let u='';try{u=c.toDataURL('image/webp',.82);if(u.indexOf('image/webp')<0)u=c.toDataURL('image/jpeg',.8)}catch(e){}return okAv(u)};
const avMe=()=>{try{return small(AV.head(AV.mine(),192))}catch(e){return''}};
const avBot=k=>{if(AVC[k]!==undefined)return AVC[k];let u='';try{u=small(AV.head(AV.rand('party'+k),192))}catch(e){}return AVC[k]=u};
const BOTS=['豆花','麻糬','湯圓','米糕','花生','芋圓','布丁','仙草','蘿蔔糕','鳳梨酥','車輪餅'];
const mkBot=(k,lv)=>({id:0,nm:BOTS[k%BOTS.length],av:avBot(BOTS[k%BOTS.length]),bot:1,lv:lv==null?1:lv});

/* ---------- 規則主機 ---------- */
function run(id,seats,opt,H,keep){
  const def=DEF[id];let dead=false,ended=false,dirty=true,since={},botT={},s=null;
  /* 暫停時整場的時鐘停住：倒數、自動進下一階段、電腦出手全部用 X.now() 算，不能用 Date.now()。停在哪裡記在 s 裡，房主重開網頁也還是停著 */
  const froze=()=>!!(s._pzBy||!opt.online&&typeof PAUSED!=='undefined'&&PAUSED),clk=()=>{const f=froze();if(f&&!s._at)s._at=now();else if(!f&&s._at){s._off=(s._off||0)+now()-s._at;s._at=0}};
  const isBot=i=>!!(seats[i].bot||seats[i].off);
  const X={n:seats.length,opt,seats,nm:i=>seats[i].nm,isBot,lv:i=>seats[i].bot?seats[i].lv:1,now:()=>(s&&s._at||now())-(s&&s._off||0),wait:ms=>X.now()+ms*fast(),online:!!opt.online,
    cast:(m,to)=>{for(let i=0;i<seats.length;i++)if(to==null||to===i||(Array.isArray(to)&&to.includes(i)))H.cast(i,m)},
    say:(i,t)=>X.cast({k:'say',i,t}),snd:(t,to)=>X.cast({k:'snd',t},to)};
  s=keep||def.init(X);
  const waits=()=>s.over?[]:def.wait(s,X)||[];
  const view=i=>{const v=def.view(s,i,X),w=waits(),tl=opt.tl&&!opt._free?opt.tl*1000:0;v.me=i;v.w=w;v.off=seats.map(p=>p.off?1:0);v.lf=tl&&w.includes(i)&&since[i]?Math.max(0,tl-(X.now()-since[i])):0;v.pz=s._pzBy||0;v.tl=tl;v.over=s.over||null;return v};
  /* 連線打完，最後一名的真人抽一個好笑的小任務；終極密碼和傳炸彈自己就會罰，不重複 */
  const forfeit=()=>{const o=s.over;if(!o||o.pun!==undefined||!opt.online||['pnum','pbomb'].includes(id))return;o.pun=null;const r=o.rank;if(!r||r.length<2||r[0].sc===r[r.length-1].sc||seats.filter(p=>!p.bot&&!p.off).length<2)return;const l=[...r].reverse().find(x=>!isBot(x.i));if(l&&l.sc!==r[0].sc)o.pun={i:l.i,t:PD.PUN[Math.floor(R()*PD.PUN.length)]}};
  const flush=()=>{dirty=false;forfeit();for(let i=0;i<seats.length;i++)if(!seats[i].bot&&!seats[i].off)H.view(i,view(i));H.saved&&H.saved(s)};
  const act=(i,a)=>{if(dead||s.over||!a||typeof a!=='object')return;
    /* 連線時任何人都能暫停、任何人都能繼續（按暫停的人斷線或關螢幕，其他人不會卡住） */
    if(a.k==='_pz'){if(!opt.online||!a.on===!s._pzBy)return;s._pzBy=a.on?i+1:0;clk();flush();return}if(s._pzBy)return;clk();let r;try{r=def.act(s,i,a,X)}catch(e){console.error(e);return}if(r===false)return;if(typeof r==='string'){H.cast(i,{k:'err',t:r});return}if(!def.keep)since[i]=0;botT[i]=0;mark();flush()};
  /* 開始等一個人的時間要在送畫面之前記好，倒數才會對 */
  const mark=()=>{const w=waits(),t=X.now();for(const i in since)if(!w.includes(+i)){since[i]=0;botT[i]=0}for(const i of w)if(!since[i])since[i]=t};
  const tick=()=>{if(dead)return;clk();const t=X.now();
    if(!s.over&&!froze()){if(def.tick&&def.tick(s,X,t))dirty=true;mark();
      for(const i of waits()){if(s.over)break;if(!waits().includes(i))continue;
        if(isBot(i)){if(!botT[i])botT[i]=t+(def.think?def.think(s,i,X):650+R()*900)*fast();if(t>=botT[i]){botT[i]=0;since[i]=0;let a=null;try{a=def.bot(s,i,X)}catch(e){console.error(e)}if(a)act(i,a)}}
        else if(opt.tl&&!opt._free&&t-since[i]>opt.tl*1000+400){since[i]=0;const a=(def.auto||def.bot)(s,i,X);if(a)act(i,a)}}}
    if(dirty){mark();flush()}
    if(s.over&&!ended){ended=true;H.end(s.over)}};
  const tm=setInterval(tick,window.__ptfast?10:100);mark();
  return{s,seats,act,view,X,poke:()=>{dirty=true},stop(){dead=true;clearInterval(tm)}}}

/* ---------- 連線房間：一組 5 碼房號，房主換遊戲大家一起換 ---------- */
const CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',MAXP=12;
const N={st:'idle',host:false,code:'',rid:'',id:0,pl:[],gid:'',opt:{},playing:false,err:'',msg:'',trip:null,rn:'',pw:'',sit:true};/* sit 這一局有沒有我的座位（房主說的；舊版房主不會說，當成有，並記 ov）；rn 房名、pw 密碼（朋友這邊是他輸入的那組） */
/* 不走這套規則主機、有自己連線房間的遊戲：聚會房間帶大家一起過去玩，玩完再回來（26t8）。k 是 ROOM 的代號，max 一桌最多幾人 */
const EXT={hide:{k:'hide',max:8},serpent:{k:'serp',max:8},drift:{k:'race',max:6},pong:{k:'pong',max:2}},okG=id=>!!(DEF[id]||EXT[id]);
/* OPEN：0＝只有開通的帳號能開房進房；1＝所有人都能（2026-12-31 年年決定）。房號直接當連線代號；不想讓別人進來就設密碼。猜歌、接唱、台詞王不管哪一種都還是要開通 */
const OPEN=1,can=()=>!!OPEN||may(),ridOf=c=>'openroomcode'+c,rnOf=s=>String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e<>]/g,'').trim().slice(0,12),pwOf=s=>String(s||'').normalize('NFKC').replace(/\s/g,'').slice(0,12);
const may=()=>!!(window.PERM&&PERM.has('party')),myUid=()=>{try{return String(PERM.uid()||'')}catch(e){return''}};
const rnd24=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>'abcdefghijklmnopqrstuvwxyz012345'[b&31]).join('');
let rooms=[],roomsOk=null/* null 還在讀、false 讀不到 */,unw=null,rb=0;
const watchRooms=on=>{if(on&&!unw)unw=PLIST.watch(l=>{const o=oldHost();roomsOk=!!l;if(l)rooms=l.filter(r=>/^[A-Z0-9]{5}$/.test(r.code)).map(r=>({code:r.code,rn:rnOf(r.nm)||'房間',h:nmOf(r.h)||'玩家',gid:okG(r.gid)?r.gid:'',n:r.n|0,lock:!!r.l,play:!!r.p,full:(r.n|0)>=MAXP,mine:!!o&&o.code===r.code}));ui()});else if(!on&&unw){unw();unw=null;rooms=[];roomsOk=null}};
const announce=()=>{if(N.host&&N.st==='room')PLIST.put(N.code,ptk,{nm:N.rn,h:myName()||'玩家',gid:N.gid,n:N.pl.filter(p=>p.on).length,l:!!N.pw,p:!!N.playing})};
/* 離開過的人（按離開、被請離）：名單上看不到，但房主記得他的鑰匙、分數和座位。回房就還他原本那一局，不能當成新來的 */let gp=[];
let peer=null,con=null,cs=new Map(),nid=2,lib=null,tm=0,hb=0,tries=0,seen=0,reAt=0,ptk='',rc=0,lock=null,G=null/* 房主的規則主機 */;
const tok=()=>{const s=load();if(/^[a-z0-9]{16}$/.test(s.tk||''))return s.tk;const t=Array.from({length:16},()=>(R()*36|0).toString(36)).join('');save({tk:t});return t};
const peerLib=()=>window.Peer?Promise.resolve():lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>window.Peer?ok():no();s.onerror=()=>{lib=null;no()};document.head.appendChild(s)}));
const popt=()=>{const o={debug:0};try{const x=JSON.parse(localStorage.getItem('puzzlebox.peerhost')||'null');if(x&&typeof x==='object')Object.assign(o,x)}catch(e){}return o};
const etx=e=>{const t=e&&e.type;return t==='peer-unavailable'?'找不到這個房號，可能打錯，或房主已經離開':['network','server-error','socket-error','socket-closed'].includes(t)?'連不上連線伺服器，請確認手機有網路':t==='browser-incompatible'?'這個瀏覽器不支援連線':'連線出了問題，請再試一次'};
const ui=()=>{for(const f of UIF)f()},UIF=[];
/* 連線元件一則訊息最多約 16KB，頭像多就會超過、整條線斷掉：大的切成小段送，收到再拼回來 */
const tell=(c,m)=>{if(!c||!c.open)return;try{const j=JSON.stringify(m);if(j.length<4000)c.send(m);else for(let i=0,n=Math.ceil(j.length/4000);i<n;i++)c.send({t:'~',i,n,s:j.slice(i*4000,i*4000+4000)})}catch(e){}};
const whole=(c,m)=>{if(!m||m.t!=='~')return m;if(typeof m.s!=='string'||!(m.n>0&&m.n<200))return null;if(m.i===0)c.bf=[];if(!c.bf||c.bf.length!==m.i){c.bf=null;return null}c.bf.push(m.s);if(c.bf.length<m.n)return null;const j=c.bf.join('');c.bf=null;try{return JSON.parse(j)}catch(e){return null}};
/* 頭像只在對方還沒有的時候才送 */
const pub=c=>({t:'room',pl:N.pl.map(p=>{const q={id:p.id,nm:p.nm,on:p.on,pt:p.pt|0},h=c.sv||(c.sv={});if(h[p.id]!==p.av){h[p.id]=p.av;q.av=p.av}return q}),gid:N.gid,opt:N.opt,playing:N.playing,trip:N.trip,rn:N.rn,sit:!G||G.seats.some(q=>!q.bot&&q.id===c.pid)});
let an=0;const push=()=>{cs.forEach(c=>tell(c,pub(c)));keepHost();clearTimeout(an);an=setTimeout(announce,900);ui()};
let kh=0;const slim=l=>l.map(p=>({id:p.id,nm:p.nm,tk:p.tk,uid:p.uid,pt:p.pt|0,av:p.av}));const keepHost=()=>{if(!N.host||kh)return;kh=setTimeout(()=>{kh=0;if(!N.host)return;try{localStorage.setItem(HK,JSON.stringify({at:now(),uid:myUid(),code:N.code,rid:N.rid,ptk,nid,gid:N.gid,opt:N.opt,pl:slim(N.pl),gp:slim(gp),rn:N.rn,pw:N.pw,trip:N.trip,run:G&&!G.s.over?{id:N.gid,seats:G.seats,opt:G.X.opt,s:G.s}:null}))}catch(e){}},900)};
const oldHost=()=>{try{const h=JSON.parse(localStorage.getItem(HK));if(h&&h.code&&h.rid&&h.uid===myUid()&&now()-h.at<LONG)return h}catch(e){}return null};
async function awake(on){try{if(on&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}else if(!on&&lock){lock.release();lock=null}}catch(e){lock=null}}
/* 房主跟連線伺服器斷了：一直試到接回來，斷線的人才找得到這間 */
const redo=()=>{clearTimeout(rc);const p=peer;if(!p||!N.host||p.destroyed||!p.disconnected)return;try{p.reconnect()}catch(e){}rc=setTimeout(redo,3000)};
/* 跟連線伺服器的線可能早就死了、手機卻還以為連著（換 Wi-Fi、4G 最常見）：斷開重新登記同一個房號，朋友才找得到。已經連著的人不受影響 */
let ra=0,rq=0;const again0=()=>{const p=peer,w=8000-(now()-ra);if(!N.host||N.st!=='room'||!p||p.destroyed)return;/* 剛登記過就晚一點再登記，不能略過：可能是登記完網路才換的 */if(w>0&&w<=8000){clearTimeout(rq);rq=setTimeout(again0,w);return}ra=now();if(!p.disconnected)try{p.disconnect()}catch(e){}redo()};
/* 切回遊戲、網路回來：馬上接，不用等 */let lt=0/* 上次報平安 */,zz=0/* 睡著過 */;const wake=()=>{if(N.st==='idle'||document.hidden)return;awake(true);if(zz||now()-lt>9000)nap();else if(N.host)again0();else if(N.st==='room'&&now()-seen>9000)lost()};
/* 螢幕關過（整頁停住）再打開：線多半已經死了，只是手機不一定會說。房主重新登記房號，朋友才找得到；其他人馬上重撥，等待時間重新算，不能拿睡著的時間去扣 */
const nap=()=>{zz=0;lt=now();if(N.host){const p=peer;if(p&&!p.destroyed&&!p.disconnected&&N.st==='room')try{p.disconnect()}catch(e){}redo();announce()}else if(N.st==='re'){reAt=now();tries=0;clearTimeout(tm);shut();dial()}else if(N.st==='room')lost()};
document.addEventListener('visibilitychange',wake);addEventListener('online',wake);addEventListener('pageshow',wake);
const keepGuest=()=>{if(!N.host&&N.st==='room')try{localStorage.setItem(GK,JSON.stringify({at:now(),uid:myUid(),code:N.code,rid:N.rid,pw:N.pw}))}catch(e){}},oldGuest=()=>{try{const g=JSON.parse(localStorage.getItem(GK));if(g&&g.code&&g.rid&&g.uid===myUid()&&now()-g.at<LONG)return g}catch(e){}return null},forget=()=>{try{localStorage.removeItem(GK);localStorage.removeItem(HK)}catch(e){}};
addEventListener('pagehide',keepGuest);
function shut(slow){clearTimeout(tm);clearInterval(hb);const p=peer,o=con,l=[...cs.values()];peer=null;con=null;cs=new Map();const f=()=>{for(const c of[o,...l])try{c&&c.close()}catch(e){}try{p&&p.destroy()}catch(e){}};if(slow)setTimeout(f,400);else f()}/* slow：最後一句話（再見、離開）送得出去才關 */
/* keep：不是自己要走的，留著紀錄，之後還能按「回到剛剛的房間」 */
function leave(msg,keep){clearInterval(rb);clearTimeout(rc);if(N.st!=='idle'&&!keep)try{localStorage.removeItem(GK)}catch(e){}/* 跟房主說是真的要走，不是斷線 *//* 打到一半走用 gone：舊版房主看不懂、只會當成斷線，座位才會留著 */if(!N.host)tell(con,{t:N.playing?'gone':'x'});if(N.host){if(N.st==='room'){clearTimeout(an);PLIST.del(N.code,ptk)}cs.forEach(c=>tell(c,{t:'bye'}));try{localStorage.removeItem(HK)}catch(e){}}if(G){G.stop();G=null}const inRoom=N.st!=='idle';shut(inRoom);Object.assign(N,{st:'idle',host:false,code:'',rid:'',id:0,pl:[],gid:'',playing:false,trip:null,rn:'',pw:'',err:msg||''});awake(false);if(S&&S.mode==='net'){const m=S.root;S=null;if(m&&$('play').classList.contains('on'))levels(GM('party'))}if(inRoom)ui();else ui()}
const myName=()=>{try{return nmOf(JSON.parse(localStorage.getItem('puzzlebox.net')||'{}').nm)}catch(e){return''}};
const need=()=>{const nm=myName();if(!nm){if(window.META)META.askName();N.err='先取個暱稱，家人才認得你';ui();return''}return nm};
const noNet=()=>{if(!window.TRIAL&&can())return false;if(!window.TRIAL){N.err='連線房間要先由管理者開通帳號';ui();return true}N.err='試玩頁不能連線，正式上線後才能開房';ui();return true};
async function create(gid,old,own,o={}){if(noNet())return;const nm=need();if(!nm)return;if(N.st!=='idle')leave();N.st='conn';N.err='';ui();
  try{await peerLib()}catch(e){leave('連線元件下載失敗，請確認有網路');return}
  const go=k=>{const code=old?old.code:own||INV.code('party'),rid=old?old.rid:ridOf(code),p=peer=new Peer('pbx-party-'+rid,{...popt(),token:ptk=old&&old.ptk||rnd24()/* 同一把鑰匙重開，伺服器才會馬上把房號還給我 */});
    p.on('open',()=>{if(peer!==p)return;clearTimeout(rc);if(N.st==='room')return;
      if(old){nid=old.nid;gp=old.gp||[];Object.assign(N,{st:'room',host:true,code,rid,id:1,rn:rnOf(old.rn)||nm+'的房間',pw:pwOf(old.pw),gid:old.gid,opt:old.opt||{},playing:!!old.run||!!old.trip,trip:old.trip||null,pl:old.pl.map(q=>Object.assign({},q,{on:q.id===1}))});if(old.run&&DEF[old.run.id]){old.run.seats.forEach(q=>{if(!q.bot&&q.id!==1)q.off=1});begin(old.run)}}
      else{nid=2;gp=[];Object.assign(N,{st:'room',host:true,code,rid,id:1,rn:rnOf(o.rn)||nm+'的房間',pw:pwOf(o.pw),gid:gid||'',opt:{},playing:false,trip:null,pl:[{id:1,nm,av:avMe(),tk:tok(),uid:myUid(),on:true,pt:0}]})}
      beat();awake(true);push();clearInterval(rb);rb=setInterval(announce,15000);announce()});
    p.on('connection',hostCon);p.on('disconnected',()=>{if(peer===p){clearTimeout(rc);rc=setTimeout(redo,300)}});
    p.on('error',e=>{if(peer!==p)return;if(e.type==='unavailable-id'&&own){leave(`${own} 有人在用了，換一個房號`);return}if(e.type==='unavailable-id'&&k<(old?8:3)){p.destroy();setTimeout(()=>{if(peer===p)go(k+1)},old?4000:50)}else if(N.st==='conn')leave(old&&e.type==='unavailable-id'?'剛才的房號還沒釋放，請重新開一間':etx(e))})};go(0)}
function hostCon(c){c.at=now();
  const on=m=>{c.at=now();if(!m||typeof m!=='object')return;m=whole(c,m);if(!m)return;
    if(m.t==='hi'){if(c.pid)return;const tk=String(m.tk||'').slice(0,20),nm0=nmOf(m.nm)||'玩家',ud=/^[\w-]{1,128}$/.test(m.uid||'')?m.uid:'';let p=N.pl.find(q=>q.tk===tk&&tk);
      if(!p){/* 還在名單上的人有自己的鑰匙，不用再打密碼 */if(N.pw&&pwOf(m.pw)!==N.pw){tell(c,{t:'no',pw:1,e:m.pw?'密碼不對，再試一次':'這間要輸入密碼'});setTimeout(()=>c.close(),500);return}
        /* 離開過又回來：認鑰匙。從別的地方打開（LINE、Safari、主畫面各存各的）鑰匙會不同：這一局有同名、正斷線的座位，就是他 */
        p=gp.find(q=>q.tk===tk&&tk)||[...gp,...N.pl.filter(q=>!q.on)].find(q=>q.nm===nm0&&!(ud&&q.uid&&ud!==q.uid)&&G&&!G.s.over&&G.seats.some(z=>z.id===q.id&&z.off));
        if(!(p&&N.pl.includes(p))&&N.pl.length>=MAXP){tell(c,{t:'no',e:`房間滿了（最多 ${MAXP} 人）`});setTimeout(()=>c.close(),500);return}
        if(p){p.tk=tk;gp=gp.filter(q=>q!==p)}else p={id:nid++,tk,pt:0};
        if(!N.pl.includes(p)){N.pl.push(p);let nm=nm0,k=2;while(N.pl.some(q=>q!==p&&q.nm===nm))nm=nm0.slice(0,6)+k++;p.nm=nm;beep(880,.1)}}
      p.av=okAv(m.av);p.uid=ud;p.on=true;p.pm=m.pm?1:0;const o=cs.get(p.id);if(o&&o!==c){o.pid=0;try{o.close()}catch(e){}}c.pid=p.id;cs.set(p.id,c);tell(c,{t:'you',id:p.id});push();
      if(G){const i=G.seats.findIndex(q=>q.id===p.id&&!q.bot);if(i>=0){G.seats[i].off=0;goMsg(i);G.poke();DEF[N.gid].hello&&DEF[N.gid].hello(G.s,i,G.X)}}}
    else if(!c.pid)return;
    else if(m.t==='a'&&G){const i=G.seats.findIndex(q=>q.id===c.pid);if(i>=0)G.act(i,clean(m.a))}
    else if(m.t==='q')talk(c.pid,m.x|0);else if(m.t==='tc'&&PT.onTrip)PT.onTrip(c.pid,m);
    else if(m.t==='x'||m.t==='gone'){const id=c.pid;c.pid=0;cs.delete(id);drop(id,1)}};c.on('data',on);
  const gone=()=>{if(!c.pid||cs.get(c.pid)!==c)return;cs.delete(c.pid);drop(c.pid)};c.on('close',gone);c.on('error',gone)}
/* 斷線先保留座位（電腦代打）；自己按離開、被請離的名單上拿掉，但記在 gp，回來還是同一個人 */
function drop(id,out){const p=N.pl.find(q=>q.id===id);if(!p)return;p.on=false;if(out){N.pl=N.pl.filter(q=>q!==p);gp=[...gp,p].slice(-30)}if(G){const q=G.seats.find(q=>q.id===id);if(q){q.off=1;G.poke()}}push();if(!out)again0()}
function kick(id){if(!N.host||id===1)return;const c=cs.get(id);if(c){tell(c,{t:'no',e:'房主請你先離開房間'});c.pid=0;cs.delete(id);setTimeout(()=>{try{c.close()}catch(e){}},400)}drop(id,1)}
/* 每 4 秒互相報平安；12 秒沒消息就當斷線 */
function beat(){clearInterval(hb);seen=lt=now();zz=0;keepGuest();hb=setInterval(()=>{const t=now();/* 自己剛剛睡著（切到別的 App）：不能怪別人沒聲音，再給幾秒 */if(t-lt>9000){if(!document.hidden){cs.forEach(c=>{c.at=t-8000});nap();return}zz=1;seen=Math.max(seen,t-8000);cs.forEach(c=>{c.at=t-8000})}lt=t;keepGuest();if(N.host){cs.forEach((c,id)=>{tell(c,{t:'p'});if(t-c.at>14000){cs.delete(id);c.pid=0;try{c.close()}catch(e){}drop(id)}})}else{tell(con,{t:'p'});if(N.st==='room'&&t-seen>13000)lost()}},4000)}
async function join(code,pw){if(noNet())return;const nm=need();if(!nm)return;code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==5){N.err='房號是 5 個英文或數字';ui();return}const w=INV.kind(code);if(w&&w!=='party'){INV.go(w,code);return}if(N.st!=='idle')leave();N.st='conn';N.err='';N.code=code;N.rid=ridOf(code);N.pw=pwOf(pw);tries=0;ui();
  try{await peerLib()}catch(e){leave('連線元件下載失敗，請確認有網路');return}dial()}
function dial(){const rid=N.rid,p=peer=new Peer(popt());clearTimeout(tm);tm=setTimeout(()=>{if(peer===p&&(N.st==='conn'||N.st==='re'))again(!p.open?'連不上連線伺服器，請確認手機有網路':con&&con.open?'房主那邊沒有回應，請房主回到遊戲畫面，再加入一次':'兩支手機連不起來，請再試一次。還是不行的話，兩邊連同一個 Wi-Fi，或換成行動網路')},12000);
  p.on('open',()=>{if(peer!==p||con&&con.open)return;const c=con=p.connect('pbx-party-'+rid,{reliable:true,serialization:'json'});
    c.on('open',()=>{if(con!==c)return;clearTimeout(tm);tell(c,{t:'hi',nm:myName(),av:avMe(),tk:tok(),uid:may()?myUid():'',pm:may()?1:0,pw:N.pw})});
    c.on('data',m=>{if(con!==c||!m||typeof m!=='object')return;seen=now();const w=whole(c,m);w&&typeof w==='object'&&guest(w)});c.on('close',()=>{if(con===c)lost()})});
  p.on('error',e=>{if(peer!==p)return;again(etx(e))})}
function again(msg){const re=N.st==='re';if(!re){leave(msg);return}if(now()-reAt>HOLD){leave('接不回去，房主可能已經離開',1);return}shut();tm=setTimeout(dial,Math.min(6000,1500+500*++tries))}
function lost(){if(N.host||N.st!=='room')return;N.st='re';tries=0;reAt=now();shut();ui();S&&S.mode==='net'&&draw();tm=setTimeout(dial,700)}
/* 整頁重開：回到剛才加入的房間 */
function rejoin(){const g=oldGuest();if(!g||N.st!=='idle'||noNet()||!need())return;N.code=g.code;N.rid=g.rid;N.pw=pwOf(g.pw);N.st='re';N.err='';tries=0;reAt=now();ui();peerLib().then(()=>{if(N.st==='re')dial()},()=>leave('連線元件下載失敗，請確認有網路',1))}
function guest(m0){const m=clean(m0);
  if(m.t==='p')return;
  if(m.t==='you'){N.id=m.id;const re=N.st==='re';N.st='room';N.err='';tries=0;RBACK.last('party',N.code);beat();awake(true);if(re&&S)draw();ui()}
  else if(m.t==='no'){const c=N.code;if(!m.pw)RBACK.last();leave(m.e);if(m.pw)INV.askPw(c,m.e)}else if(m.t==='bye'){RBACK.last();leave('房主關閉了房間')}
  else if(m.t==='room'&&Array.isArray(m.pl)){const od=N.pl;N.pl=m.pl.map(p=>({id:p.id|0,nm:String(p.nm),on:!!p.on,pt:p.pt|0,av:p.av===undefined?(od.find(q=>q.id===p.id)||{}).av||'':okAv(p.av)}));N.rn=rnOf(m.rn);N.gid=okG(m.gid)?m.gid:'';N.opt=m.opt||{};N.playing=!!m.playing;N.sit=m.sit!==false;N.ov=m.sit===undefined;const t=m.trip;N.trip=t&&EXT[t.gid]&&Array.isArray(t.g)?t:null;ui()}
  else if(m.t==='go'&&DEF[m.gid]&&Array.isArray(m.seats)){N.gid=m.gid;N.playing=true;open({mode:'net',gid:m.gid,opt:m.opt||{},me:m.me|0,seats:m.seats.map(q=>({nm:String(q.nm),av:okAv(q.av),bot:!!q.bot})),send:a=>tell(con,{t:'a',a})})}
  else if(m.t==='v'&&S&&S.mode==='net'){S.got(m.v)}
  else if(m.t==='c'&&m.m){if(S&&S.mode==='net')cast(m.m)}
  else if(m.t==='end'){N.playing=false;ui()}
  else if(m.t==='back'){N.playing=false;closeNet()}}
/* 房主：開打 */
function goMsg(i){const q=G.seats[i],m={t:'go',gid:N.gid,opt:G.X.opt,me:i,seats:G.seats.map(z=>({nm:z.nm,av:z.av,bot:z.bot?1:0}))};if(q.id===1)open({mode:'net',host:1,gid:N.gid,opt:G.X.opt,me:i,seats:G.seats,send:a=>G&&G.act(i,clean(a))});else tell(cs.get(q.id),m)}
/* 人在房間、這一局卻不在手上（中途開了別款、畫面被收掉）：房主直接打開自己的座位；朋友重連一次，房主就會把整局再送過來（舊版房主也會） */
const resit=()=>{if(!N.playing||N.trip)return;if(N.host){const i=G?G.seats.findIndex(q=>q.id===1):-1;if(i>=0){goMsg(i);G.poke()}}else lost()};
function begin(keep){if(!keep&&EXT[N.gid]){PT.goTrip&&PT.goTrip();return}/* 要開通的遊戲：房裡每個人都要開通 */if(!keep&&PT.lack(N.gid)){N.msg=PT.lack(N.gid);ui();return}const def=DEF[N.gid];if(G)G.stop();let seats,opt;
  if(keep){seats=keep.seats;opt=keep.opt}else{const live=N.pl.filter(p=>p.on).slice(0,def.max);seats=live.map(p=>({id:p.id,nm:p.nm,av:p.av,uid:p.uid}));const bots=def.bot&&!def.noFill?Math.max(def.min-seats.length,Math.min((def.bmax||def.max)-seats.length,N.opt.bots==null?(def.fill||def.min)-seats.length:N.opt.bots|0)):0;for(let k=0;k<bots;k++)seats.push(mkBot(k,N.opt.lv));if(seats.length<def.min){N.msg=`這款至少要 ${def.min} 個人`;ui();return}
    if(def.seat!==0)shuf(seats);opt=Object.assign({tl:def.tl==null?40:def.tl},N.opt,{online:1})}
  N.playing=true;N.msg='';const to=(i,m)=>{const q=seats[i];if(q.id===1)return true;tell(cs.get(q.id),m)};
  G=run(N.gid,seats,opt,{view:(i,v)=>{if(to(i,{t:'v',v})&&S&&S.mode==='net')S.got(clean(v))},cast:(i,m)=>{if(seats[i].bot)return;if(to(i,{t:'c',m})&&S&&S.mode==='net')cast(clean(m))},
    end:o=>{const P=[5,3,2];let last=-1,rk=0;o.rank.forEach((r,k)=>{if(k&&r.sc!==o.rank[k-1].sc)rk=k;const p=N.pl.find(q=>q.id===seats[r.i].id&&!seats[r.i].bot);if(p)p.pt=(p.pt|0)+(P[rk]||1)});N.playing=false;cs.forEach(c=>tell(c,{t:'end'}));push()},saved:keepHost},keep&&keep.s);
  push();for(let i=0;i<seats.length;i++)if(!seats[i].bot)goMsg(i);G.poke()}
/* 結束這場，全部人回房間 */
function stopGame(){if(!N.host)return;if(N.trip){N.trip=null;N.playing=false;push();return}if(G){G.stop();G=null}N.playing=false;cs.forEach(c=>tell(c,{t:'back'}));closeNet();push()}
function closeNet(){if(S&&S.mode==='net'){S=null;if($('play').classList.contains('on'))levels(GM('party'))}ui()}
const setGame=(gid,opt)=>{if(!N.host||N.playing)return;if(gid&&gid!==N.gid){N.gid=gid;N.opt=Object.assign({},(load().opt||{})[gid])}if(opt){Object.assign(N.opt,opt);const o=load().opt||{};o[N.gid]=Object.assign({},N.opt);save({opt:o})}push()};
/* 快速留言 */
const QT=['快一點啦','太神啦','哈哈哈','手氣真好','拜託拜託','讓我想一下','再來一局','恭喜恭喜'];
function talk(id,x){if(!QT[x])return;const i=G?G.seats.findIndex(q=>q.id===id):-1;if(i>=0)G.X.cast({k:'say',i,t:QT[x]})}
const quick=x=>{if(N.st!=='room')return;if(N.host)talk(1,x);else tell(con,{t:'q',x})};

/* ---------- 這支手機正在玩的一場 S ---------- */
let S=null;const GM=id=>PT.ALL&&PT.ALL[id]||GAMES.find(g=>g.id===id);
function open(o){const old=S;S=Object.assign({v:null,ui:{},fresh:true,root:null,got(v){this.v0=this.v;this.v=v;this.at=now();DEF[this.gid].got&&DEF[this.gid].got(this,v,this.v0);draw()},redraw:()=>draw()},o);if(old&&old.stop)old.stop();if(S.mode==='net')play(GM(S.gid),0)}
/* 單機：自己坐 0 號，其他都是電腦 */
function solo(gid,opt){const def=DEF[gid],n=clamp((opt.bots==null?(def.fill||def.min)-1:opt.bots)+1,def.min===1?1:def.min,def.bmax||def.max),seats=[{id:1,nm:myName()||'你',av:avMe(),uid:myUid()}];const ks=shuf(BOTS.map((_,i)=>i));for(let k=1;k<n;k++)seats.push(mkBot(ks[k],opt.lv));local('solo',gid,seats,opt)}
function local(mode,gid,seats,opt){const def=DEF[gid];let H;opt=Object.assign({},opt,{tl:0});open({mode,gid,opt,me:0,seats,eye:0,vs:[],send:a=>H&&H.act(S.me,a),stop(){H&&H.stop()}});const me=S;
  H=run(gid,seats,opt,{view:(i,v)=>{if(S!==me)return;if(mode==='solo'){if(i===0)me.got(v)}else{me.vs[i]=v;eye(me)}},cast:(i,m)=>{if(S===me&&(i===me.me||mode==='pass'&&i===0&&m.k!=='err'))cast(m)},end:o=>{if(S===me)finish(o)}});me.H=H;H.poke()}
/* 一支手機輪流：輪到別人就先蓋住，換人按了才看 */
function eye(me){const def=DEF[me.gid],w=(me.vs.find(Boolean)||{}).w||[];if(w.length&&!w.includes(me.me)){me.me=w[0];if(!def.openHand)me.cur=1;me.ui={}}const v=me.vs[me.me];if(v)me.got(v)}
function finish(o){const me=S,id=me.gid,def=DEF[id],k=o.rank.findIndex(r=>r.i===0),win=!o.draw&&!!(k===0||o.rank[k]&&o.rank[k].sc===o.rank[0].sc);if(me.mode==='solo'){const r=rec(id,r=>{r.n++;if(win){r.w++;r.st=(r.st|0)+1;r.bs=Math.max(r.bs|0,r.st)}else if(!o.draw)r.st=0;const sc=o.rank[k]?o.rank[k].sc:0;if(sc>(r.b|0))r.b=sc});
    const g=GM(id);me.done=setTimeout(()=>{if(S!==me)return;const t=(o.rank[k]&&o.rank[k].tx)||'';g._ot=def.duel?(o.draw?'平手':win?'你贏了！':'輸了，差一點'):def.solo1?(o.title||'結束'):win?'第一名！':`第 ${k+1} 名`;g._nx=['再來一場',()=>play(g,0)];const x=`${def.duel&&win?o.why:t}${win&&r.st>1&&me.seats.length>1?`・連贏 ${r.st} 場`:''}`;if(win||k===1&&o.rank.length>3)me.ui0.win(win?3:2,x);else me.ui0.lose(g._ot,`${def.duel?o.why:x}。${def.tip||'再來一場就扳回來'}`)},window.__ptfast?50:2200)}
  else draw()}

/* ---------- 畫面 ---------- */
document.body.insertAdjacentHTML('beforeend',`<style id="ptcss">
#stage:has(.pty){padding:0!important;background:none!important;box-shadow:none!important;overflow:hidden;border-radius:20px;align-items:stretch}
#stage:has(.pty)::before,#stage:has(.pty)::after{display:none}
#play:has(.pty) #tip{display:none}#play:has(.pty) #mv{display:none}
.pty.held *{animation-play-state:paused!important}
#pz.net #pzre{display:none}#pz.net h2::after{content:"大家的時間都停住了，誰按繼續都可以";display:block;margin-top:6px;font-size:14px;font-weight:600;opacity:.75}
.pty{position:absolute!important;inset:0;color:#f7f3e6;font:600 15px/1.4 -apple-system,"PingFang TC","Noto Sans TC",system-ui,sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;overflow:hidden;--cw:58px}
.pty *{box-sizing:border-box}
.pty button{font-family:inherit}
.pty .bg{position:absolute;inset:0;border-radius:20px;background:var(--fel);box-shadow:inset 0 0 0 9px #4a2a16,inset 0 0 0 10px #d8a45c88,inset 0 0 0 12px #2a160a,inset 0 8px 70px 14px #000a}
.pty .bg::before{content:"";position:absolute;inset:12px;border-radius:10px;opacity:.5;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")}
.pty .bg::after{content:"";position:absolute;left:14%;right:14%;top:23%;height:34%;border:1.5px solid #ffe2a02e;border-radius:50%;box-shadow:0 0 0 5px #ffe2a010}
.pty.plain .bg{box-shadow:none;background:var(--k-bg)}.pty.plain .bg::before,.pty.plain .bg::after{display:none}
.pty .bg.plf{box-shadow:none;background:none}.pty .bg.plf::before{display:none}
.pty .bg.plb~.mid .pg,.pty .bg.plb~.mid .zq{background:none;text-shadow:0 1px 4px #000c}
.pty .ptop,.pty .mid,.pty .bot,.pty .fxl{position:absolute;left:0;right:0}
.pty .ptop{top:0;height:0}.pty .mid{top:0;bottom:0;pointer-events:none}.pty .mid>*{pointer-events:auto}
.pty .bot{bottom:0;padding:0 14px 14px}
.pty .fxl{top:0;bottom:0;pointer-events:none;z-index:8}
.pty .st{position:absolute;width:64px;margin-top:14px;margin-left:-32px;text-align:center;transition:left .3s,top .3s}
.pty .st .a{position:relative;display:block;width:46px;height:46px;margin:0 auto;border-radius:50%;background:#20304c center/cover;box-shadow:0 0 0 2px #0b1220,0 4px 9px #0008}
.pty .st.on .a{box-shadow:0 0 0 3px #ffd166,0 4px 12px #000a}
.pty .st.out{opacity:.5}.pty .st.off .a::after{content:"代打";position:absolute;inset:auto 0 0;font-size:11px;background:#000b;border-radius:0 0 23px 23px}
.pty .st b{display:block;margin-top:2px;font-size:12.5px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px #000c}
.pty .st small{display:block;font-size:12px;line-height:1.25;color:#ffe2a0;text-shadow:0 1px 2px #000c;white-space:nowrap}
.pty .st em{position:absolute;right:2px;top:-4px;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:#f7f3e6;color:#2a2236;font:800 13px/22px inherit;font-style:normal;box-shadow:0 1px 4px #0009}
.pty .st em.r{background:#e8404a;color:#fff}
.pty .bub{position:absolute;transform:translate(-50%,0);background:#fffaf0;color:#33241a;font-weight:800;font-size:14px;padding:5px 11px;border-radius:13px;white-space:nowrap;box-shadow:0 3px 10px #0007;animation:ptb 2.1s both}
@keyframes ptb{0%{opacity:0;scale:.6}8%{opacity:1;scale:1.06}14%{scale:1}85%{opacity:1}100%{opacity:0}}
.pty .cd,.pty .tl{display:block;flex:none;width:var(--cw);aspect-ratio:100/142;background:center/100% 100% no-repeat;filter:drop-shadow(0 2px 2px #0007);border:0;padding:0}
.pty .hand{display:flex;justify-content:center;padding-top:20px;min-height:calc(var(--cw)*1.42 + 20px)}
.pty .hand .cd{margin-right:var(--ov,0px);transition:translate .12s;cursor:pointer}.pty .hand .cd:last-child{margin-right:0}
.pty .hand .cd.up{translate:0 -18px}.pty .hand .cd.no{filter:brightness(.55)}
.pty .hand.tw{flex-wrap:wrap;row-gap:2px}
.pty .row{display:flex;gap:9px;align-items:center;margin-top:9px}
.pty .bt{flex:1;min-width:0;min-height:48px;border:0;border-radius:14px;background:#22304ee8;color:#f2f4fb;font-weight:800;font-size:16px;padding:0 8px;box-shadow:0 2px 0 #0006}
.pty .bt.g{background:#ffd166;color:#3a2600;flex:1.6}.pty .bt.r{background:#b8404c}.pty .bt:active{translate:0 1px}
.pty .bt:disabled{opacity:.4}
.pty .bt small{display:block;font-size:12px;font-weight:600;line-height:1.2;opacity:.85}
.pty .cen{position:absolute;left:0;right:0;top:40%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.pty .cds{display:flex;justify-content:center;gap:4px}
.pty .tag{display:inline-block;background:#0b1220b8;border-radius:11px;padding:3px 12px;font-size:14px;color:#ffe9b8}
.pty .pun{margin-top:10px;padding:12px 14px;border-radius:12px;background:#2a3352;font-size:16px;line-height:1.45}.pty .pun b{display:block;font-size:14px;color:#ffe2a0}
.pty .big{font-size:30px;font-weight:900;line-height:1.2}
.pty .say{text-align:center;min-height:22px;font-size:15px;color:#ffe9b8;text-shadow:0 1px 2px #000a}
.pty .tim{position:absolute;left:14px;right:14px;bottom:6px;height:4px;border-radius:2px;background:#0006;overflow:hidden;z-index:4}.pty .tim i{display:block;height:100%;background:#ffd166;transform-origin:left}
.pty .tim.hot i{background:#ff5a5a}
.pty .pn{background:#1b2239;border-radius:18px;padding:16px;color:#f2f4fb}
.pty .ovl{position:absolute;inset:0;z-index:9;background:#0b1020e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center}
.pty .ovl .pn{width:100%;max-width:360px;text-align:left}
.pty .ovl .rw{display:flex;align-items:center;gap:10px;min-height:46px;border-top:1px solid #ffffff14}.pty .ovl .rw:first-of-type{border:0}
.pty .ovl .rw i{width:36px;height:36px;border-radius:50%;background:#2d3757 center/cover;flex:none}.pty .ovl .rw b{flex:1;min-width:0}.pty .ovl .rw span{color:#ffe2a0;font-size:14px;text-align:right}
.pty .ovl .rw u{text-decoration:none;width:24px;font-weight:900;font-size:17px;color:#a3abc6}
.pty .ovl .bt{flex:none;width:100%;max-width:360px}
.pty .qk{position:absolute;left:12px;top:12px;z-index:6;width:42px;height:42px;border:0;border-radius:50%;background:#0b1220b8;color:#f2f4fb;display:grid;place-items:center;padding:0}
.pty .qk svg{width:22px;height:22px}
.pty .qkl{position:absolute;left:12px;top:60px;z-index:7;background:#1b2239;border-radius:16px;padding:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px;box-shadow:0 8px 24px #000a}
.pty .qkl button{border:0;border-radius:10px;background:#2d3757;color:#f2f4fb;font-weight:700;font-size:14px;min-height:44px;padding:0 12px}
.pty .err{position:absolute;left:50%;bottom:38%;transform:translateX(-50%);background:#e8404a;color:#fff;font-weight:800;padding:9px 16px;border-radius:14px;z-index:10;white-space:nowrap;max-width:94%;animation:ptb 2s both;box-shadow:0 4px 16px #0009}
.pty .hot{animation:pth 1s infinite alternate}@keyframes pth{to{filter:brightness(1.25)}}
.pty input,.pty textarea{user-select:text;-webkit-user-select:text;touch-action:auto;width:100%;min-height:48px;border-radius:14px;border:1px solid #3a4568;background:#11162a;color:#f2f4fb;padding:0 14px;font:700 17px inherit;font-family:inherit}
.pty .scr{position:absolute;inset:0;overflow-y:auto;padding:16px 14px;touch-action:pan-y;-webkit-overflow-scrolling:touch}
@media (prefers-reduced-motion:reduce){.pty .hot{animation:none}}
</style>`);
/* 桌布顏色 */
/* 沒有牌桌的聚會遊戲：背後放哪一張實景底圖、壓暗多少 */
const PSC={pline:['cinema',.5],psong:['desk90',.45],psing:['music',.5],pdraw:['desktop',.35],pspy:['saloon',.55],pact:['circus',.5],pbingo:['party',.35],pnum:['bank',.5],pbomb:['machine',.5],pxq:['tatami',.25],pgomo:['tatami',.25],pdark:['teahouse',.3]};
const FEL={green:'radial-gradient(120% 80% at 50% 34%,#2f8a62,#14573d 55%,#07281d)',red:'radial-gradient(120% 80% at 50% 34%,#a03a48,#661c2c 55%,#300a14)',blue:'radial-gradient(120% 80% at 50% 34%,#3a6aa8,#1c3d70 55%,#0a1a38)',teal:'radial-gradient(120% 80% at 50% 34%,#2f8f94,#135a64 55%,#062a34)',plum:'radial-gradient(120% 80% at 50% 34%,#7a4a9c,#4a2868 55%,#200e34)',wood:'radial-gradient(120% 80% at 50% 34%,#b07a48,#7a4a26 55%,#3a200e)'};
const ME=(k,x,y)=>`left:${x}%;top:${y}%`;
/* 對手圍成半圈：回傳每個座位的位置（百分比） */
const ringPos=(v,n)=>{const p=[];for(let j=1;j<n;j++){const a=Math.PI*j/n;p[(v.me+j)%n]=[n>5?9+82*(j-1)/(n-2):50-41*Math.cos(a),n===2?6:n>5?j%2?9.5:4.5:22-16*Math.sin(a)]}return p};
/* 一個座位：o.em 右上數字、o.red 變紅、o.sub 小字、o.out 出局、o.on 亮起來 */
const seat=(i,pos,o={})=>{const q=S.seats[i],v=S.v;return`<div class="st${(o.on==null?v.w.includes(i):o.on)?' on':''}${o.out?' out':''}${v.off[i]?' off':''}" data-s="${i}" style="left:${pos[0].toFixed(1)}%;top:${pos[1].toFixed(1)}%"><span class="a" style="background-image:url(${q.av})"></span>${o.em!=null?`<em class="${o.red?'r':''}">${o.em}</em>`:''}<b>${q.nm}</b>${o.sub!=null?`<small>${o.sub}</small>`:''}${o.x||''}</div>`};
const ring=(v,f)=>{const n=S.seats.length,p=ringPos(v,n);return S.seats.map((_,i)=>i===v.me?'':seat(i,p[i],f(i)||{})).join('')};
const nm=i=>i===S.v.me&&S.mode!=='pass'?'你':S.seats[i].nm;
function mount(root,ui0){S.root=root;S.ui0=ui0;const def=DEF[S.gid];PTREAL();root.className='pty g-'+S.gid+(def.plain?' plain':'');root.style.setProperty('--fel',FEL[def.felt]||FEL.green);
  root.innerHTML=`<div class="bg"></div><div class="ptop"></div><div class="mid"></div><div class="bot"></div><div class="fxl"></div>${S.mode==='net'?`<button class="qk" data-a="_q" aria-label="快速留言"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg></button>`:''}`;
  {const b=root.querySelector('.bg'),q=PSC[S.gid];if(q)PLT.css(b,q[0],q[1]);else if(!def.plain)PLT.css(b,'f-'+(def.felt||'green'),0,1)}
  root._h={};root.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||!S)return;const a=b.dataset.a,x=b.dataset.v,d=DEF[S.gid];
    if(a==='_q'){const o=root.querySelector('.qkl');if(o)o.remove();else root.insertAdjacentHTML('beforeend',`<div class="qkl">${QT.map((t,i)=>`<button data-a="_t" data-v="${i}">${t}</button>`).join('')}</div>`);return}
    if(a==='_t'){quick(+x);const o=root.querySelector('.qkl');o&&o.remove();return}
    if(a==='_eye'){S.cur=0;beep(620,.05);draw();return}if(a==='_again'){again1();return}if(a==='_room'){if(N.host&&S.mode==='net')stopGame();else levels(GM(S.mode==='net'?'party':S.gid));return}
    beep(560,.04);if(d.on&&d.on[a])d.on[a](S,x,b);else S.send({k:a,v:x==null?undefined:isNaN(x)||x===''?x:+x})};
  root.oninput=e=>{const b=e.target.closest('[data-i]');if(b)S.ui[b.dataset.i]=b.value};
  draw()}
const again1=()=>{if(S.mode==='net'){if(N.host)begin()}else play(GM(S.gid),0)};
/* 換一塊畫面，記住有 data-k 的東西原本在哪，滑過去 */
function patch(root,h){let ch=false;for(const k of['top','mid','bot'])if((h[k]||'')!==root._h[k])ch=true;if(!ch)return;
  const old={};if(!S.fresh)root.querySelectorAll('[data-k]').forEach(e=>{old[e.dataset.k]=e.getBoundingClientRect()});
  const act=document.activeElement,ai=act&&root.contains(act)&&act.dataset.i,sel=ai?[act.selectionStart,act.selectionEnd]:0,sc={};root.querySelectorAll('[data-sc]').forEach(e=>sc[e.dataset.sc]=e.scrollTop);
  for(const k of['top','mid','bot'])if((h[k]||'')!==root._h[k]){root._h[k]=h[k]||'';root.querySelector(k==='top'?'.ptop':'.'+k).innerHTML=h[k]||''}
  root.querySelectorAll('[data-sc]').forEach(e=>{if(sc[e.dataset.sc]!=null)e.scrollTop=sc[e.dataset.sc]});
  if(ai){const e=root.querySelector(`[data-i="${ai}"]`);if(e){e.focus();try{e.setSelectionRange(...sel)}catch(x){}}}
  if(S.fresh){S.fresh=false;return}if(window.__ptfast)return;
  root.querySelectorAll('[data-k]').forEach(e=>{const b=e.getBoundingClientRect(),a=old[e.dataset.k];let f=a;if(!a&&e.dataset.f){const s=root.querySelector(e.dataset.f);if(s)f=s.getBoundingClientRect()}
    if(!f||!b.width)return;const dx=f.left+f.width/2-b.left-b.width/2,dy=f.top+f.height/2-b.top-b.height/2;if(Math.abs(dx)+Math.abs(dy)<3)return;const z=a?f.width/b.width:.5;
    e.animate([{transform:`translate(${dx}px,${dy}px) scale(${z.toFixed(2)})`,opacity:a?1:.3},{transform:'none',opacity:1}],{duration:a?240:320,easing:'cubic-bezier(.2,.8,.3,1)',delay:+e.dataset.d||0,fill:'backwards'})})}
function draw(){if(!S||!S.root||!S.root.isConnected||!S.v)return;const root=S.root,def=DEF[S.gid],v=S.v;patch(root,def.paint(v,S)||{});def.after&&def.after(v,S,root);
  let o=root.querySelector('.ovl'),h='';
  if(S.mode==='net'&&N.st==='re')h=`<div class="big">斷線了，正在接回去</div><p>座位留著，先由電腦代打，接上就還給你。房主可能切到別的 App，等他回來就好。</p>`;
  else if(S.cur&&!v.over)h=`<i class="cav" style="width:92px;height:92px;border-radius:50%;background:#2d3757 center/cover;background-image:url(${S.seats[S.me].av})"></i><div class="big">換 ${S.seats[S.me].nm}</div><p>把手機交給 ${S.seats[S.me].nm}，其他人先別看。</p><button class="bt g" data-a="_eye">我是 ${S.seats[S.me].nm}，打開</button>`;
  else if(v.over&&S.mode!=='solo'&&!def.ownEnd)h=endHtml(v.over);
  if(!h){if(o)o.remove();S._o=''}else if(!o||S._o!==h){if(o)o.remove();S._o=h;root.insertAdjacentHTML('beforeend',`<div class="ovl">${h}</div>`)}
  timer();pzSync()}
/* ---------- 大家一起暫停 ---------- */
let held=null,goAt=0;
function pzSync(){const z=$('pz'),v=S&&S.mode==='net'&&S.v,on=v&&v.pz&&!v.over&&S.root&&S.root.isConnected;
  if(!on){if(held){const h=held;held=null;h.root&&h.root.classList.remove('held');const d=DEF[h.S.gid];d.hold&&S===h.S&&d.hold(h.S,false,performance.now()-h.at);z.classList.remove('net');z.querySelector('h2').textContent='暫停中';setPause(false)}return}
  if(!held){held={S,at:performance.now()};const d=DEF[S.gid];d.hold&&d.hold(S,true)}held.root=S.root;S.root.classList.add('held');
  const who=v.pz-1===v.me?'你':(S.seats[v.pz-1]||{}).nm||'有人';z.classList.add('net');z.querySelector('h2').textContent=who+'暫停了';
  if($('play').classList.contains('on')&&!z.classList.contains('on')&&!document.querySelector('.jnote')&&now()>goAt){PAUSED=true;z.classList.add('on')}}
setInterval(pzSync,500);
$('pause').addEventListener('click',()=>{if(S&&S.mode==='net'&&N.playing){goAt=0;S.send({k:'_pz',on:1})}});
$('pzgo').addEventListener('click',()=>{if(S&&S.mode==='net'&&S.v&&S.v.pz){goAt=now()+2000;S.send({k:'_pz',on:0})}});
const endHtml=o=>{let rk=0;return`<div class="big">${o.title||`${S.seats[o.rank[0].i].nm} 贏了！`}</div><div class="pn">${o.rank.map((r,k)=>{if(k&&r.sc!==o.rank[k-1].sc)rk=k;const q=S.seats[r.i];return`<div class="rw"><u>${rk+1}</u><i style="background-image:url(${q.av})"></i><b>${q.nm}</b><span>${r.tx||r.sc+' 分'}</span></div>`}).join('')}${o.pun?`<div class="pun"><b>${S.seats[o.pun.i].nm} 的小任務</b>${o.pun.t}</div>`:''}</div>${S.mode==='net'?N.host?'<button class="bt g" data-a="_again">再來一場</button><button class="bt" data-a="_room">回房間換別款</button>':'<p>等房主開下一場</p><button class="bt" data-a="_room">先回房間</button>':'<button class="bt g" data-a="_again">再來一場</button><button class="bt" data-a="_room">回大廳</button>'}`};
let tmi=0;function timer(){const root=S&&S.root;if(!root)return;let t=root.querySelector('.tim');const v=S.v;if(!v.lf||!v.tl||v.over){if(t)t.remove();return}if(!t){root.insertAdjacentHTML('beforeend','<div class="tim"><i></i></div>');t=root.querySelector('.tim')}const u=clamp((v.lf-(v.pz?0:now()-S.at))/v.tl,0,1);t.firstChild.style.transform=`scaleX(${u})`;t.classList.toggle('hot',u<.25);clearTimeout(tmi);tmi=setTimeout(()=>S&&S.v&&timer(),200)}
/* 主機傳來的即時訊息：說話泡泡、錯誤提示、音效、遊戲自己的（def.cast） */
function cast(m){if(!S||!S.root)return;const root=S.root,L=root.querySelector('.fxl');if(!L)return;
  if(m.k==='say'){const s=root.querySelector(`[data-s="${m.i}"]`),a=root.getBoundingClientRect();let x=a.width/2,y=a.height*.62;if(s){const b=s.getBoundingClientRect();x=b.left-a.left+b.width/2;y=b.top-a.top+b.height-6}L.querySelectorAll(`[data-b="${m.i}"]`).forEach(e=>e.remove());const e=document.createElement('div');e.className='bub';e.dataset.b=m.i;e.textContent=m.t;L.appendChild(e);const w=e.offsetWidth/2+8;e.style.left=clamp(x,w,a.width-w)+'px';for(let k=0;k<4;k++){const a=e.offsetWidth/2+4,x0=parseFloat(e.style.left);if(![...L.querySelectorAll('.bub')].some(o=>o!==e&&Math.abs(parseFloat(o.style.left)-x0)<o.offsetWidth/2+a&&Math.abs(parseFloat(o.style.top)-y)<32))break;y+=36}/* 泡泡撞在一起就往下排 */e.style.top=y+'px';setTimeout(()=>e.remove(),2100);beep(500+(m.i%5)*60,.06)}
  else if(m.k==='err'){root.querySelectorAll('.err').forEach(e=>e.remove());const e=document.createElement('div');e.className='err';e.textContent=m.t;root.appendChild(e);setTimeout(()=>e.remove(),2000);beep(190,.15)}
  else if(m.k==='snd')snd(m.t);
  else if(m.k==='pop')JOY.pop(m.t,m.c||'#ffd166',m.d||'');
  DEF[S.gid].cast&&DEF[S.gid].cast(m,S)}
const snd=t=>{if(window.__ptfast)return;if(t==='card'){beep(230,.05,'square',.04);beep(900,.02,'square',.02)}else if(t==='chess'){beep(420,.035,'triangle',.12);beep(1500,.018,'square',.025)}else if(t==='chcap'){beep(260,.07,'triangle',.16);beep(120,.14,'sine',.12,.03);beep(1700,.02,'square',.03)}else if(t==='win')[660,880,1175].forEach((f,k)=>beep(f,.18,'sine',.07,k*.09));else if(t==='bad')beep(180,.3,'sawtooth',.05);else if(t==='coin'){beep(1320,.07,'sine',.05);beep(1760,.12,'sine',.05,.06)}else if(t==='tick')beep(1000,.03,'square',.03);else if(t==='dice')for(let i=0;i<7;i++)beep(300+R()*500,.03,'square',.03,i*.05);else if(t==='boom'){beep(90,.6,'sawtooth',.12);beep(60,.8,'square',.09)}};

/* ---------- 撲克牌：c=(點數-2)*4+花色；點數 2～14（A），花色 0 梅花 1 方塊 2 紅心 3 黑桃；52 鬼牌、-1 牌背 ---------- */
const rk=c=>(c>>2)+2,su=c=>c&3,RN=r=>r<11?String(r):'JQKA'[r-11],SN=['梅花','方塊','紅心','黑桃'],SY=['♣','♦','♥','♠'],cn=c=>c===52?'鬼牌':SY[su(c)]+RN(rk(c));
const SP_=['M50 8C36 8 30 22 37 33C24 27 10 34 10 48C10 62 26 68 40 60C40 72 36 82 28 90H72C64 82 60 72 60 60C74 68 90 62 90 48C90 34 76 27 63 33C70 22 64 8 50 8Z','M50 4L86 50L50 96L14 50Z','M50 92C20 66 8 50 8 32C8 16 20 8 31 8C40 8 47 13 50 21C53 13 60 8 69 8C80 8 92 16 92 32C92 50 80 66 50 92Z','M50 5C62 24 90 38 90 60C90 74 78 82 66 78C62 77 59 75 57 72C58 82 62 88 70 94H30C38 88 42 82 43 72C41 75 38 77 34 78C22 82 10 74 10 60C10 38 38 24 50 5Z'];
const CL=['#1d2a3a','#d0342c','#d0342c','#1d2a3a'];
const pip=(s,x,y,z,f)=>`<path transform="translate(${x-z/2} ${y-z/2}) scale(${z/100})${f?` rotate(180 50 50)`:''}" d="${SP_[s]}" fill="${CL[s]}"/>`;
const PL={2:[[50,34],[50,112]],3:[[50,32],[50,73],[50,114]],4:[[33,36],[67,36],[33,110],[67,110]],5:[[33,36],[67,36],[50,73],[33,110],[67,110]],6:[[33,34],[67,34],[33,73],[67,73],[33,112],[67,112]],7:[[33,34],[67,34],[50,54],[33,73],[67,73],[33,112],[67,112]],8:[[33,34],[67,34],[50,54],[33,73],[67,73],[50,92],[33,112],[67,112]],9:[[33,31],[67,31],[33,59],[67,59],[50,73],[33,87],[67,87],[33,115],[67,115]],10:[[33,31],[67,31],[50,45],[33,59],[67,59],[33,87],[67,87],[50,101],[33,115],[67,115]]};
/* 人頭牌：上下對稱的半身像（原創：少年提燈、夫人持扇、長者戴冠） */
const court=(r,s)=>{const red=s===1||s===2,A=red?'#c8323c':'#24508c',B=red?'#f0b43c':'#e0a83a',C=red?'#7a1420':'#122c54',sk='#f6d7b8',hr=r===13?'#e9e2d2':red?'#7a3e1c':'#2a2230';
  const hat=r===11?`<path d="M34 33C36 17 64 15 67 32L62 35H38Z" fill="${A}"/><path d="M64 27C74 14 80 20 72 31Z" fill="${B}"/>`:r===12?`<path d="M34 30L38 18L45 26L50 14L55 26L62 18L66 30Z" fill="${B}" stroke="${C}" stroke-width="1"/><circle cx="50" cy="14" r="2.4" fill="${A}"/>`:`<path d="M31 30V13L40 21L50 9L60 21L69 13V30Z" fill="${B}" stroke="${C}" stroke-width="1.2"/><rect x="31" y="27" width="38" height="5" fill="${A}"/>`;
  const hair=r===12?`<path d="M34 32C30 50 30 60 35 66H65C70 60 70 50 66 32Z" fill="${hr}"/>`:`<path d="M36 32C33 42 35 50 38 52H62C65 50 67 42 64 32Z" fill="${hr}"/>`;
  const beard=r===13?`<path d="M38 45C39 60 61 60 62 45C58 50 42 50 38 45Z" fill="${hr}"/>`:'';
  const prop=r===11?`<g><path d="M24 72V44" stroke="${C}" stroke-width="2"/><rect x="19" y="42" width="10" height="13" rx="3" fill="${B}" stroke="${C}"/></g>`:r===12?`<path d="M22 66L14 46A20 20 0 0133 45Z" fill="${B}" stroke="${C}"/><path d="M22 66L19 45M22 66L27 44" stroke="${C}" stroke-width=".8"/>`:`<g><path d="M23 73V36" stroke="${B}" stroke-width="3"/><circle cx="23" cy="35" r="5" fill="${A}" stroke="${B}" stroke-width="2"/></g>`;
  return`<g>${hair}<path d="M18 73C20 58 34 54 50 54C66 54 80 58 82 73Z" fill="${A}"/><path d="M42 54L50 73L58 54Z" fill="${B}"/><path d="M26 73C27 64 31 60 35 58M74 73C73 64 69 60 65 58" stroke="${B}" stroke-width="2" fill="none"/><ellipse cx="50" cy="40" rx="13" ry="14.500" fill="${sk}"/>${hat}<path d="M43 39.500h4M53 39.500h4" stroke="#2a1c18" stroke-width="1.800" stroke-linecap="round"/><path d="M46.500 47.500Q50 50 53.500 47.500" stroke="#b04a3a" stroke-width="1.500" fill="none"/>${beard}${prop}</g>`};
const cardSvg=c=>{const W='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142">';
  if(c===-1)return W+`<defs><pattern id="p" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#a8303c"/><circle cx="6" cy="6" r="2" fill="#f0c878"/><path d="M0 0H12M0 0V12" stroke="#7a1c28" stroke-width="1.500"/></pattern></defs><rect x="1" y="1" width="98" height="140" rx="9" fill="#fffaf0" stroke="#b8a888"/><rect x="7" y="7" width="86" height="128" rx="5" fill="url(#p)" stroke="#d8a850" stroke-width="1.500"/><circle cx="50" cy="71" r="17" fill="#a8303c" stroke="#f0c878" stroke-width="2"/><path d="M50 58l4 9 9 .7-7 6 2.300 9.300-8.300-5-8.300 5 2.300-9.300-7-6 9-.7z" fill="#f0c878"/></svg>`;
  const F=`<defs><linearGradient id="g" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#f1ead9"/></linearGradient></defs><rect x="1" y="1" width="98" height="140" rx="9" fill="url(#g)" stroke="#a89a80"/>`;
  if(c===52)return W+F+`<g font-family="system-ui,sans-serif" font-weight="900" font-size="19" fill="#7a3ab0"><text x="15" y="24" text-anchor="middle">鬼</text><text x="85" y="132" text-anchor="middle">鬼</text></g><g transform="translate(50 74)"><path d="M-30-8C-34-34-14-40-8-22C-6-44 8-44 9-22C16-40 34-32 29-8Z" fill="#7a3ab0"/><path d="M-8-22C-6-44 8-44 9-22L0-10Z" fill="#f0b43c"/><circle cx="-31" cy="-20" r="4" fill="#f0b43c"/><circle cx="31" cy="-18" r="4" fill="#f0b43c"/><circle cx="1" cy="-40" r="4" fill="#c8323c"/><ellipse cy="6" rx="22" ry="22" fill="#fbe6d0"/><path d="M-12 1l6 5-6 5M12 1l-6 5 6 5" stroke="#2a1c18" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M-11 15Q0 27 11 15Z" fill="#c8323c"/></g></svg>`;
  const r=rk(c),s=su(c),t=RN(r),k=CL[s],idx=`<text x="${t==='10'?17:15}" y="29" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${t==='10'?27:31}" letter-spacing="${t==='10'?-3:0}" text-anchor="middle" fill="${k}">${t}</text>${pip(s,15,42,19)}`;
  let m;if(r===14)m=pip(s,52,74,s===3?62:54);else if(r>10)m=`<rect x="27" y="10" width="64" height="122" rx="4" fill="#fff8e4" stroke="${k}" stroke-opacity=".45"/><g transform="translate(18 7) scale(.82 .875)">${court(r,s)}<g transform="rotate(180 50 73)">${court(r,s)}</g></g>${pip(s,80,24,15)}${pip(s,38,118,15,1)}`;else m=PL[r].map(([x,y])=>pip(s,30+(x-30)*.98+(r===2||r===3?4:5),y,r>8?19:22,y>74)).join('');
  return W+F+m+idx+(r<11||r===14?`<g transform="rotate(180 50 71)">${idx}</g>`:'')+'</svg>'};
const CSSC=new Set();let shc=null;
const rule=(cls,u,real)=>{if(CSSC.has(cls))return cls;CSSC.add(cls);if(!shc){shc=document.createElement('style');document.head.appendChild(shc)}shc.sheet.insertRule(`.pty .${cls}.${cls}{background-image:url("${u}")}`,shc.sheet.cssRules.length);if(real)shc.sheet.insertRule(`.pho .pty .${cls}.${cls}{background-image:${real}}`,shc.sheet.cssRules.length);return cls};/* real：實拍圖備妥（<html class=pho>）後改用的底圖 */
const svgU=s=>'data:image/svg+xml,'+encodeURIComponent(s);
const cc=c=>rule('c'+(c<0?'b':c),CSSC.has('c'+(c<0?'b':c))?'':svgU(cardSvg(c)));
/* o：cl 額外 class、k 動畫用的名字、f 從哪飛來、a 按了做什麼、v 值、st 樣式 */
const card=(c,o={})=>`<${o.a?'button':'i'} class="cd ${cc(c)} ${o.cl||''}"${o.k!==0?` data-k="${o.k||'c'+c}"`:''}${o.f?` data-f='${o.f}'`:''}${o.a?` data-a="${o.a}" data-v="${o.v==null?c:o.v}" aria-label="${c<0?'牌背':cn(c)}"`:''}${o.d?` data-d="${o.d}"`:''}${o.st?` style="${o.st}"`:''}></${o.a?'button':'i'}>`;
/* 手牌：張數多就疊起來，保證放得下 */
const hand=(cs,o={})=>{const W=(S.root?S.root.clientWidth:380)-28,n=cs.length,cw=o.cw||60,gap=n>1?Math.min(6,(W-cw)/(n-1)-cw):0;return`<div class="hand" style="--cw:${cw}px;--ov:${gap.toFixed(1)}px">${cs.map(c=>card(c,{a:o.a||'sel',cl:(o.up&&o.up(c)?'up ':'')+(o.no&&o.no(c)?'no':''),f:o.f})).join('')}</div>`};
const btn=(a,t,o={})=>`<button class="bt ${o.c||''}" data-a="${a}"${o.v!=null?` data-v="${o.v}"`:''}${o.off?' disabled':''}>${t}${o.s?`<small>${o.s}</small>`:''}</button>`;
const deck=(j)=>shuf([...Array(j?53:52).keys()]);
const byRank=a=>a.slice().sort((x,y)=>x-y);

/* ---------- QR 碼（家人用相機一掃就進房）：位元組模式、容錯 L、版本 1～5 ---------- */
const QR=t=>{const D=[...new TextEncoder().encode(t)],CAP=[0,19,34,55,80,108],EC=[0,7,10,15,20,26];let V=1;while(V<6&&D.length+2>CAP[V])V++;if(V>5)return null;const n=17+4*V,b=[];const put=(v,l)=>{for(let i=l-1;i>=0;i--)b.push(v>>i&1)};put(4,4);put(D.length,8);D.forEach(x=>put(x,8));put(0,Math.min(4,CAP[V]*8-b.length));while(b.length%8)b.push(0);const w=[];for(let i=0;i<b.length;i+=8)w.push(parseInt(b.slice(i,i+8).join(''),2));for(let p=0;w.length<CAP[V];p++)w.push(p%2?17:236);
  const ex=[],lg=[];let x=1;for(let i=0;i<255;i++){ex[i]=x;lg[x]=i;x<<=1;if(x&256)x^=285}const mul=(a,c)=>a&&c?ex[(lg[a]+lg[c])%255]:0;let g=[1];for(let i=0;i<EC[V];i++){const h=Array(g.length+1).fill(0);g.forEach((c,j)=>{h[j]^=c;h[j+1]^=mul(c,ex[i])});g=h}const r=w.concat(Array(EC[V]).fill(0));for(let i=0;i<w.length;i++){const c=r[i];if(c)g.forEach((q,j)=>r[i+j]^=mul(q,c))}const all=w.concat(r.slice(w.length));
  const M=Array.from({length:n},()=>Array(n).fill(null)),fin=(a,c)=>{for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const y=a+i,z=c+j;if(y<0||z<0||y>=n||z>=n)continue;const m=Math.max(Math.abs(i-3),Math.abs(j-3));M[y][z]=m===3||m<2?1:0}};fin(0,0);fin(0,n-7);fin(n-7,0);if(V>1)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)M[n-7+i][n-7+j]=Math.max(Math.abs(i),Math.abs(j))!==1?1:0;for(let i=8;i<n-8;i++)M[6][i]=M[i][6]=i%2?0:1;
  const f='111011111000100';/* 容錯 L、遮罩 0 */for(let i=0;i<15;i++){const v=+f[i];if(i<6)M[8][i]=v;else if(i===6)M[8][7]=v;else if(i===7)M[8][8]=v;else if(i===8)M[7][8]=v;else M[14-i][8]=v;if(i<7)M[n-1-i][8]=v;else M[8][n-15+i]=v}M[n-8][8]=1;
  let k=0,up=true;for(let c=n-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<n;i++){const y=up?n-1-i:i;for(const z of[c,c-1])if(M[y][z]===null){const v=k<all.length*8?all[k>>3]>>(7-k%8)&1:0;k++;M[y][z]=v^((y+z)%2===0?1:0)}}up=!up}
  return`<svg viewBox="-3 -3 ${n+6} ${n+6}" shape-rendering="crispEdges" role="img" aria-label="掃描加入房間"><path fill="#fff" d="M-3-3h${n+6}v${n+6}h-${n+6}z"/><path fill="#11162a" d="${M.map((r,y)=>r.map((v,z)=>v?`M${z} ${y}h1v1h-1z`:'').join('')).join('')}"/></svg>`};
const link=()=>INV.url('party',N.code);

const def=(id,d)=>{DEF[id]=d;d.id=id};
return{OPEN,can,rnOf,pwOf,get roomsOk(){return roomsOk},lack:id=>{const g=PT.ALL&&PT.ALL[id];if(!OPEN||!g||!g.gate)return'';const l=may()?N.pl.filter(p=>p.on&&p.id!==1&&!p.pm).map(p=>p.nm):['你'];return l.length?`這款要管理者開通，${l.join('、')}還沒開通`:''},EXT,okG,toHost:m=>{if(!N.host)tell(con,m)},may,get rooms(){return rooms},watchRooms,announce,def,DEF,N,create,join,leave,begin,stopGame,setGame,kick,oldHost,push,quick,onUI:f=>UIF.push(f),solo,local,mount,open,get S(){return S},set S(v){S=v},get G(){return G},draw,load,save,recOf,rec,myName,nmOf,avMe,avBot,mkBot,shuf,pickN,one,rng2,now,fast,clean,
  ring,ringPos,seat,nm,card,cc,hand,btn,deck,byRank,rk,su,RN,SN,SY,cn,cardSvg,rule,svgU,QR,link,snd,cast,run,FEL,resume:()=>{const o=oldHost();if(o)create('',o)},rejoin,resit,oldGuest,forget,GM}})();
window.PT=PT;
/* 管理者關掉權限：馬上離開房間（28ze-perm.js 比這裡晚載入，所以等一下再接） */
setTimeout(()=>{if(window.PERM)PERM.on(()=>{if(!PT.can()){PT.watchRooms(false);if(PT.N.st!=='idle')PT.leave('管理者關掉了連線權限')}})},0);
