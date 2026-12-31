/* ===== 衝衝淘汰賽・大螢幕模式（RUSHTV）=====
   電視或電腦開 …/tv（＝ #tv）當大畫面，大家用手機掃 QR 開 pad.html 當手把，最多 8 人看同一個畫面玩。
   連線：電視是主機（PeerJS 只負責牽線，操作走 WebRTC 直連），手把不用登入。
     手把→電視  hi{tok,nm,lk} 加入／重連、i{q,x,z,j,g,u,h} 搖桿、按了幾次跳／抓／道具、有沒有按住跳、me{nm,lk} 改名換角色、cmd{k,v} 隊長操作（mode、pm 豬隊友玩法、bots、go、quit）、vt{v} 內鬼模式投票
     電視→手把  you{faces,pigs} 收下、no{e} 拒絕、s{…} 目前狀態（有變才送；ph:'vote' 時 vt=[[id,名字,顏色,帽子]…]，投過就是 0）、v{k} 震動、pg 每 2 秒報平安（兩邊都送；手把 5 秒沒聲音就先由電腦代打，線沒斷的話一出聲就還他）
   斷線：位子留 60 秒（比賽中整場都留）。電視整頁重開：同一個代碼、名單和分數都在，這一場要重新開始。
   第三種玩法 pig（豬隊友大逃亡）整場交給 PIGM.match（26x2-pig.js）。
   兩種玩法：solo 各自衝（賽跑→生存→搶皇冠，比總分）、rope 綁在一起（全隊一條繩子，掉下去的人會被吊著拉回來）。
   場地、跑步物理、電腦選手全部用 RU（26s-race-rush1.js），這裡只有「多人一起看」需要的部分。 */
const RUSHTV=(()=>{const {V,M,mb,lerp,sm,ENV,TAU,T2,Msg}=RK,{SN,AN}=RU,esc=HUB.esc;
const COL=[['#ff5a5a','紅'],['#3a9aff','藍'],['#ffc83a','黃'],['#3cbf62','綠'],['#a866f0','紫'],['#ff8ac8','粉'],['#2cc8c0','青'],['#ff8a3a','橘']];
/* 角色：[骨架, 毛色, 褲子色, 名字] */
const LK=[['bear','#ffffff','#2a2a36','小熊'],['cat','#ffb060','#5a3424','小貓'],['frog','#7ae07a','#1c4a3a','青蛙'],['penguin','#2c3a60','#1c2a50','企鵝'],['rabbit','#fff0f6','#6a3a8a','兔兔'],['robot','#c8d2e4','#3a4458','機器人'],['lion','#ffcf6a','#2a2028','獅子'],['fox','#f08a3a','#2a1c4a','狐狸'],['koala','#a8b4c4','#3a4a5a','無尾熊'],['human','#ffd8b0','#2a3458','小子']];
const BOT=['小滾球','阿奔','嘟嘟','跳跳糖','麻糬','花椰菜','閃電豆','湯圓','呼呼','布丁','阿噗','橡皮擦'];
const PTS=[10,7,5,4,3,2,1,1],MAX=8,FILL=12,ROPE=3.3,LEASH=17;
/* 角色大頭：電視的計分板和手把的選角都用這張（手把加入時由電視傳過去） */
const face=(i,bg='none')=>{const [t,f]=LK[i],E=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,two=(x,y,r,c)=>E(32-x,y,r,c)+E(32+x,y,r,c);let b='',a='';
  if(t==='bear')b=two(17,16,8,'#2a2a36');else if(t==='koala')b=two(20,22,11,f)+two(20,22,6,'#ffd0dc');else if(t==='frog')b=two(12,15,9,f)+two(12,15,5,'#ffffff');else if(t==='lion')b=E(32,34,26,'#c8702a');
  else if(t==='cat'||t==='fox')b=`<path d="M12 30L14 8L30 18ZM52 30L50 8L34 18Z" fill="${f}"/>`;else if(t==='rabbit')b=`<ellipse cx="24" cy="12" rx="6" ry="14" fill="${f}"/><ellipse cx="40" cy="12" rx="6" ry="14" fill="${f}"/><ellipse cx="24" cy="13" rx="3" ry="9" fill="#ffb0c8"/><ellipse cx="40" cy="13" rx="3" ry="9" fill="#ffb0c8"/>`;else if(t==='robot')b=`<path d="M32 16V6" stroke="#8a94ac" stroke-width="3"/>${E(32,6,4,'#ff5a4a')}`;
  const hd=t==='robot'?`<rect x="12" y="16" width="40" height="36" rx="9" fill="${f}"/>`:E(32,35,20,f);
  if(t==='penguin')a=`<ellipse cx="32" cy="39" rx="14" ry="13" fill="#fff"/><path d="M27 39h10l-5 7z" fill="#ffb03a"/>`;else if(t==='human')a=`<path d="M12 33C12 8 52 8 52 33C44 24 22 24 12 33Z" fill="#3a2418"/><path d="M27 45q5 4 10 0" stroke="#a83a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;else if(t==='bear')a=two(8,33,6,'#2a2a36');
  if(!['penguin','human','robot','frog'].includes(t))a+=`<ellipse cx="32" cy="${t==='koala'?40:41}" rx="${t==='koala'?5:3.4}" ry="${t==='koala'?7:2.6}" fill="${t==='rabbit'?'#ff8aa8':'#2a2430'}"/>`;if(t==='frog')a+='<path d="M22 42q10 8 20 0" stroke="#1c4a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  const ey=t==='frog'?two(12,15,2.6,'#1a1424'):t==='bear'?two(8,33,2.6,'#ffffff'):two(8,34,3,'#1a1424');
  return`<svg viewBox="0 0 64 64" aria-hidden="true">${bg==='none'?'':E(32,32,32,bg)}${b}${hd}${a}${ey}</svg>`};

let box=null,A=null,peer=null,code='',P=[],nid=1,mode='solo',bots=1,err='',st='conn',lib=null;let pm='';/* 豬隊友的玩法：空＝逃出五間、end＝無盡、spy＝內鬼 */const pig=()=>mode==='pig';/* 手把上的豬頭：身體一份、帽子十份，手機自己組 */const pigs=()=>({b:PIGA.HEAD('#C#'),h:PIGA.HAT.map((h,i)=>[h[0],PIGA.hatS[i]])}),fc=p=>pig()?PIGA.face(p.lk,PIGA.COL[p.ci]):face(p.lk);
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>&"']/g,'').trim().slice(0,8),human=()=>P.filter(p=>p.on),cap=()=>human()[0];
const url=()=>location.origin+location.pathname.replace(/[^/]*$/,'')+'pad.html#'+code;

/* ---------- 連線（電視這邊是主機） ---------- */
const load=()=>window.Peer?Promise.resolve():lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>window.Peer?ok():no();s.onerror=()=>{lib=null;no()};document.head.appendChild(s)}));
const popt=()=>{const o={debug:0};try{const x=JSON.parse(localStorage.getItem('puzzlebox.peerhost')||'null');if(x&&typeof x==='object')Object.assign(o,x)}catch(e){}return o};
const KEY='rushtvs',HOLD=6e4,keep=p=>p.on||Date.now()-(p.z0||0)<HOLD,still=p=>{p.I.x=p.I.y=p.I.z=p.I.h=0};
/* 電視整頁重開要接得回來：代碼、鑰匙、名單、分數、玩法 */const save=()=>{if(st!=='on')return;try{sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),code,tk,nid,mode,pm,bots,P:P.map(p=>({id:p.id,tok:p.tok,ci:p.ci,lk:p.lk,nm:p.nm,pts:p.pts}))}))}catch(e){}};let tk='',rt=0;
const send=(p,m)=>{if(p.con&&p.con.open)try{p.con.send(m)}catch(e){}};
async function host(){try{await load()}catch(e){err='連線元件下載失敗，請確認這台有網路，再重新整理';ui();return}
  const CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let old='',sv=null;try{old=sessionStorage.getItem('rushtv')||'';sv=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(e){}tk=sv&&sv.code===old&&sv.tk||Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>CH[x%CH.length]).join('');
  if(sv&&sv.code===old&&Date.now()-sv.t<6e5&&!P.length){mode=sv.mode;pm=sv.pm;bots=sv.bots;nid=sv.nid;P=sv.P.map(p=>({...p,I:{x:0,y:0,z:0,j:0,h:0},q:0,jc:0,jq:0,gq:0,uq:0,on:0,con:null,z0:Date.now()}))}
  const go=n=>{/* 重新整理後沿用同一個代碼，手機會自己接回來 */code=old&&n<4?old:Array.from({length:5},()=>CH[Math.random()*CH.length|0]).join('');const q=peer=new Peer('pbx-tv-'+code,{...popt(),token:tk});
    q.on('open',()=>{if(peer!==q)return;clearTimeout(rt);st='on';err='';try{sessionStorage.setItem('rushtv',code)}catch(e){}ui()});q.on('connection',link);/* 跟連線伺服器斷了：一直試到接回來，不然斷線的手機找不到這台 */const redo=()=>{clearTimeout(rt);if(peer!==q||q.destroyed||!q.disconnected)return;try{q.reconnect()}catch(e){}rt=setTimeout(redo,3000)};q.on('disconnected',()=>{clearTimeout(rt);rt=setTimeout(redo,300)});
    q.on('error',e=>{if(peer!==q)return;if(e.type==='unavailable-id'&&n<8){q.destroy();setTimeout(()=>go(n+1),n<4?1500:100)}else if(st!=='on'){err='連不上連線伺服器，請確認這台有網路';ui();q.destroy();setTimeout(()=>go(0),5000)}})};go(0)}
function link(c){let p=null;c.on('data',m=>{if(!m||typeof m!=='object')return;if(p&&p.con===c){p.seen=Date.now();if(!p.on){/* 只是停了一下（切到別的 App），線沒斷 */p.on=1;p.last='';ui()}}
    if(m.t==='hi'){if(p)return;const tok=String(m.tok||'').slice(0,24);p=P.find(q=>q.tok===tok&&tok);
      if(!p){if(P.length>=MAX){/* 位子滿了，先清掉已經離開的人 */const i=P.findIndex(q=>!q.on&&(!G||!q.c));if(i>=0)P.splice(i,1)}if(P.length>=MAX){c.send({t:'no',e:`人滿了，最多 ${MAX} 人`});setTimeout(()=>c.close(),500);return}
        const ci=COL.findIndex((_,i)=>!P.some(q=>q.ci===i));p={id:nid++,tok,ci,pts:0,I:{x:0,y:0,z:0,j:0,h:0},q:0,jc:0,jq:0,gq:0,uq:0};P.push(p)}
      const o=p.con;if(o&&o!==c){try{o.send({t:'no',e:'這支手機已經在另一個分頁加入了'})}catch(e){}setTimeout(()=>{try{o.close()}catch(e){}},300)}p.con=c;p.on=1;p.seen=Date.now();p.q=0;p.jc=p.gc=p.uc=null;p.last='';p.nm=clean(m.nm)||p.nm||COL[p.ci][1]+'隊員';p.lk=pick(p,m.lk);c.send({t:'you',faces:LK.map((l,i)=>[l[3],face(i)]),pigs:pigs()});beep(880,.1);save();ui();return}
    if(!p||p.con!==c)return;
    if(m.t==='i'){if(!(m.q>p.q))return;p.q=m.q;const x=clamp(+m.x||0,-1,1),z=clamp(+m.z||0,-1,1);p.I.x=x;p.I.z=p.I.y=z;p.I.h=m.h?1:0;p.at=performance.now();const j=m.j|0;if(p.jc!==null&&j>p.jc){if(G&&G.pig)p.jq++;press(p)}p.jc=j;for(const [k,a,b] of[['g','gc','gq'],['u','uc','uq']]){const v=m[k]|0;if(p[a]!==null&&v>p[a])p[b]++;p[a]=v}}
    else if(m.t==='me'){p.nm=clean(m.nm)||p.nm;if(!G)p.lk=pick(p,m.lk);ui()}
    else if(m.t==='cmd'&&p===cap())cmd(m.k,m.v)
    else if(m.t==='pg')p.pg=1;else if(m.t==='vt'){if(G&&G.vote)G.vote(p,m.v)}
    else if(m.t==='bye'){p.on=0;p.z0=0;p.con=null;p.tok='';still(p);setTimeout(()=>c.close(),200);if(!G)P=P.filter(q=>q!==p);ui()}});
  const gone=()=>{if(!p||p.con!==c)return;if(p.on)p.z0=Date.now();p.on=0;p.con=null;still(p);ui()};c.on('close',gone);c.on('error',gone)}
/* 同一種角色先到先得，選到別人的就換下一個空的 */
const pick=(p,k)=>{k=clamp(k|0,0,LK.length-1);for(let i=0;i<LK.length;i++){const q=(k+i)%LK.length;if(!P.some(o=>o!==p&&o.lk===q))return q}return k};
function cmd(k,v){if(k==='mode'&&!G){mode=['rope','pig'].includes(v)?v:'solo';beep(620,.05)}else if(k==='pm'&&!G){pm=['end','spy'].includes(v)?v:'';beep(620,.05)}else if(k==='bots'&&!G){bots=v?1:0;beep(620,.05)}else if(k==='go'){if(!G){if(human().length)begin()}else if(G.ph==='res'||G.ph==='vote')G.next();else if(G.ph==='intro')G.skip()}else if(k==='quit'&&G)stop();ui()}
/* 每支手機現在該看到什麼 */
function tell(){const c=cap();P.forEach(p=>{if(!p.con)return;const r=G&&G.of(p)||{},s={t:'s',ph:G?G.ph:'lobby',c:COL[p.ci][0],nm:p.nm,lk:p.lk,used:P.filter(q=>q!==p).map(q=>q.lk),cap:p===c?1:0,mode,pm,vt:r.vt||0,bots,n:human().length,pts:p.pts,b:r.b||'',tx:r.tx||'',ms:r.ms||'',mk:r.mk||0,it:r.it||'',nx:G?G.nx:''},j=JSON.stringify(s);if(j!==p.last){p.last=j;send(p,s)}})}
/* 每 2 秒：互報平安、太久沒聲音的先交給電腦、大廳裡離開超過 60 秒的把位子讓出來 */let lt=0;const beat=()=>{const n=Date.now(),z=n-lt>7000;lt=n;let ch=0;for(const p of P){send(p,{t:'pg'});if(z)p.seen=n;else if(p.on&&p.pg&&n-p.seen>5000){p.on=0;p.z0=n;still(p);ch=1}}if(!G&&P.some(p=>!keep(p))){P.filter(p=>!keep(p)&&p.con).forEach(p=>{try{p.con.close()}catch(e){}p.con=null});P=P.filter(keep);ch=1}save();if(ch)ui()};
const buzz=(p,k)=>{if(p)send(p,{t:'v',k})};

/* ---------- 畫面外框（電視上的字都用網頁排，遠遠看也清楚） ---------- */
const CSS=`#tv{position:fixed;inset:0;z-index:99990;background:#141a30;color:#f2f4fb;font:600 2.2vh/1.45 system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}
body.tvon>*:not(#tv){display:none!important}#tv .gl{position:absolute;inset:0}#tv canvas{border-radius:0;display:block}#tv .ui{position:absolute;inset:0;pointer-events:none}#tv button{pointer-events:auto}
#tv .lob{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,38vw) 1fr;gap:4vw;padding:6vh 5vw;align-items:center;background:#141a30}
#tv h1{font-size:6.4vh;line-height:1.15;margin:0 0 1.4vh;font-weight:900}#tv .lob p{margin:0;color:#aab3d0;font-size:2.5vh}
#tv .qr{background:#fff;border-radius:3vh;padding:1.4vh;width:min(48vh,34vw);aspect-ratio:1;margin:3vh 0 2vh}#tv .qr svg{display:block;width:100%;height:100%}
#tv .code{font:900 6vh/1.1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.16em}
#tv .seats{display:grid;grid-template-columns:repeat(4,1fr);gap:2vh}#tv .seat{background:#1f2746;border-radius:2.6vh;padding:2vh 1vh 1.6vh;text-align:center;border:.5vh solid transparent;min-height:23vh}
#tv .seat svg{width:11vh;height:11vh;display:block;margin:0 auto 1vh}#tv .seat b{display:block;font-size:2.7vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tv .seat small{color:#aab3d0;font-size:1.9vh}#tv .seat.e{display:grid;place-items:center;color:#6d78a0;font-size:2.2vh}#tv .seat.off{opacity:.45}
#tv .how{background:#1f2746;border-radius:2.6vh;padding:2.4vh 3vh;margin-top:3vh;display:flex;align-items:center;gap:3vh}#tv .how div{flex:1}#tv .how b{font-size:3.2vh}#tv .how p{font-size:2.3vh}
#tv .go{border:0;border-radius:2.2vh;background:#ffd166;color:#3a2600;font-weight:900;font-size:3.2vh;line-height:1.1;font-family:inherit;padding:2.6vh 4vh}#tv .go:disabled{background:#39436a;color:#8d97ba}
#tv .er{color:#ff9f9f!important;margin-top:2vh!important}
#tv .top{position:absolute;left:3vw;top:3vh;display:flex;align-items:center;gap:2vh}#tv .top b{background:#141a30e0;border-radius:2vh;padding:1.2vh 2.4vh;font-size:3vh}#tv .top span{background:#141a30b8;border-radius:2vh;padding:1.2vh 2.2vh;font-size:2.4vh}
#tv .chips{position:absolute;left:0;right:0;bottom:2.6vh;display:flex;justify-content:center;gap:1.4vh}#tv .chip{background:#141a30e0;border-radius:2vh;padding:.8vh 2vh .8vh 1vh;display:flex;align-items:center;gap:1.2vh;border-bottom:.7vh solid var(--c)}#tv .chip svg{width:6vh;height:6vh}#tv .chip b{display:block;font-size:2.2vh;line-height:1.25}#tv .chip small{font-size:2vh;color:#d8def4;line-height:1.25;display:block}#tv .chip.x{opacity:.5}
#tv .res{position:absolute;inset:0;background:#141a30e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.3vh;padding:4vh}#tv .res h1{margin:0 0 .6vh}#tv .res>p{margin:0 0 2vh;color:#c4ccea;font-size:2.7vh}
#tv .row{display:grid;grid-template-columns:5vh 7vh 26vh 1fr 14vh;align-items:center;gap:2vh;background:#1f2746;border-radius:2vh;padding:.8vh 2.6vh;width:min(110vh,90vw);border-left:1.2vh solid var(--c)}#tv .row svg{width:7vh;height:7vh}#tv .row u{text-decoration:none;font-weight:900;font-size:3.4vh}#tv .row b{font-size:3vh}#tv .row small{color:#c4ccea;font-size:2.2vh}#tv .row i{font-style:normal;font-weight:900;font-size:3.4vh;text-align:right}
#tv .intro{position:absolute;left:0;right:0;bottom:9vh;background:#141a30d0;text-align:center;padding:2.4vh}#tv .intro h1{font-size:8vh;margin:0}#tv .intro p{margin:0;font-size:3.6vh}
#tv .stars svg{width:9vh;height:9vh;margin:0 1vh}#tv .corner{position:absolute;right:2.4vw;top:3vh;display:flex;gap:1.2vh}#tv .corner button{border:0;border-radius:1.6vh;background:#39436ad0;color:#f2f4fb;font-weight:700;font-size:2vh;font-family:inherit;padding:1.3vh 2vh}
@media (orientation:portrait){#tv .lob{grid-template-columns:1fr;overflow:auto;pointer-events:auto}}`;
const MD={solo:['各自衝','先賽跑、再比誰撐得久、最後搶皇冠。三回合加總，分數最高的人贏。'],rope:['綁在一起','全隊綁在同一條繩子上闖三關。有人掉下去會吊在半空，其他人站穩就能把他拉上來。'],pig:['豬隊友大逃亡','橫向闖五間廚房，要互相幫忙才過得去。每個人手機上有一個秘密任務，可能是救隊友，也可能是害隊友。'],end:['無盡大逃亡','大廚在後面追，路沒有盡頭。全隊共用肉包皮，看你們能一起跑多遠。'],spy:['內鬼模式','每間廚房都有一個人是內鬼，手機上會偷偷告訴他。逃完看線索，用手機投票抓出來。']};
const lobH=()=>{const c=cap();return`<div class="lob"><div><h1>${pig()?'豬隊友大逃亡':'衝衝淘汰賽'}</h1><p>用手機相機掃一下，手機就變成手把。<br>不用下載，也不用登入。</p><div class="qr">${st==='on'?PT.QR(url())||'':''}</div>${st==='on'?`<p>或用手機打開 ${esc(location.host)}/pad，輸入代碼</p><div class="code">${code}</div>`:`<p>${err?'':'正在準備連線…'}</p>`}${err?`<p class="er">${err}</p>`:''}</div>
  <div><div class="seats">${Array.from({length:MAX},(_,i)=>{const p=P[i];return p?`<div class="seat${p.on?'':' off'}" style="border-color:${COL[p.ci][0]}">${fc(p)}<b>${esc(p.nm)}</b><small>${p.on?p===c?'隊長':pig()?PIGA.HAT[p.lk][0]:LK[p.lk][3]:'斷線了'}</small></div>`:'<div class="seat e">等人加入</div>'}).join('')}</div>
  <div class="how"><div><b>${MD[pig()&&pm||mode][0]}</b><p>${MD[pig()&&pm||mode][1]}</p></div><button class="go" data-t="go"${c?'':' disabled'}>${c?'開始':'等第一個人加入'}</button></div>${c?`<p style="margin-top:2vh">${esc(c.nm)} 是隊長，可以在手機上換玩法、按開始。</p>`:''}</div></div>`};
let last='';function ui(){if(!box)return;const u=box.querySelector('.ui'),h=(G?G.html():lobH())+(G&&G.ph!=='res'?'':`<div class="corner"><button data-t="full">全螢幕</button><button data-t="exit">離開大螢幕</button></div>`);if(h!==last){last=h;u.innerHTML=h}tell()}
const panel=k=>`<div class="hbp"><h4>電視當畫面，手機當手把</h4><p>${k==='pig'?'最多 8 個人看同一個大螢幕一起逃，人不夠會補電腦豬。逃出廚房、無盡大逃亡、內鬼模式都能玩。':'最多 8 個人看同一個大螢幕一起玩。可以各自衝，也可以全隊綁在同一條繩子上。'}</p><p>1. 用電視或電腦的瀏覽器打開<br><b style="color:#f2f4fb;font-size:17px">${esc(location.host)}/tv</b></p><p>2. 每個人用手機掃畫面上的 QR 碼，不用下載、不用登入。</p><p>3. 第一個加入的人是隊長，由他${k==='pig'?'選「豬隊友」再':''}按開始。</p><div class="rw"><button class="bt" data-k="tv">把這台當大螢幕</button></div></div>`;
function open(k){if(box)return;if(k==='pig')mode='pig';const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);box=document.createElement('div');box.id='tv';box.innerHTML='<div class="gl"></div><div class="ui pgx"></div>';document.body.appendChild(box);const us=()=>box.querySelector('.ui').style.setProperty('--u',Math.min(innerHeight/100,innerWidth/178)+'px');us();addEventListener('resize',us);document.body.classList.add('tvon');
  box.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;if(t==='go'||t==='next')cmd('go');else if(t==='exit'){leave()}else if(t==='full')full()};
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}setInterval(ui,120);setInterval(beat,2000);addEventListener('pagehide',()=>{save();try{peer&&peer.destroy()}catch(e){}});ui();host()}
const full=()=>{const d=document;try{d.fullscreenElement?d.exitFullscreen():box.requestFullscreen&&box.requestFullscreen()}catch(e){}};
const leave=()=>{st='off';try{sessionStorage.removeItem('rushtv');sessionStorage.removeItem(KEY)}catch(e){}P.forEach(p=>send(p,{t:'no',e:'大螢幕已經關掉了'}));setTimeout(()=>{history.replaceState(null,'',location.pathname);location.reload()},250)};

/* ---------- 一整場 ---------- */
let G=null;const press=p=>{if(G)G.press(p)};
function stop(){if(G){G.kill();G=null}P=P.filter(keep);P.forEach(p=>{p.c=null;p.pts=0});ui()}
function begin(){P=P.filter(keep);P.forEach(p=>{p.pts=0;p.c=null;p.jq=p.gq=p.uq=0});G=pig()?pigG():match();ui()}
/* 豬隊友：大螢幕只負責把手機的操作和名單交過去 */
const pigG=()=>{const M=PIGM.match(box.querySelector('.gl'),{pl:P,mode:pm,night:P.length>4?1:0,fill:bots||pm==='spy'?Math.max(4,P.length):Math.max(2,P.length),kinds:['good','evil','silly'],buzz,tries:99,end:()=>setTimeout(stop,0)});return Object.defineProperties({pig:1,press(){},html:M.html,of:M.of,next:M.next,vote:M.vote,skip:M.skip,_:M._,kill(){M.kill();box.querySelector('.gl').innerHTML=''}},{ph:{get:()=>M.ph},nx:{get:()=>M.nx}})};

function match(){
  const rope=mode==='rope',shf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const segs=shf(RU.EASY.filter(s=>!rope||s!=='bnc'&&s!=='roll')),arn=shf(['star','bars','hex','bomb','wall'])[0],m=Msg(),say=m.say;let ti=Math.random()*10|0,th,env;
  let ph='intro',rd=0,w=null,R=[],HU=[],t=0,u0=0,cd=0,endT=0,fin=0,first=0,out=0,tU=0,falls=0,mesh=null,shake=0,resT=0,rows=null,stars=0,tot=0,over=false;const rigs=new Map(),cam={e:null,l:null};
  const mk=(p,i)=>({p,id:i,nm:p?p.nm:BOT[i%BOT.length],ci:p?p.ci:-1,lk:p?p.lk:(i*7+rd)%10,sk:lerp(.25,.7,Math.random()),sp:p?1:lerp(.82,.97,Math.random()),up:1,kb:1,dvp:1,pk:{}});
  /* ---- 開一回合 ---- */
  function setup(){th=RC.TH[ti=(ti+3)%10];env=ENV[th.e];w=RU.world(th,ti,Math.random()*9973|0);w.tv=1;const k=rope?.05+rd*.14:.16+rd*.1,kind=rope||rd===0?'race':rd===1?arn:'crown';
    if(kind==='race')RU.race(w,rope?segs.slice([0,4,8][rd],[4,8,13][rd]):segs.slice(0,6),k);else if(kind==='crown')RU.race(w,segs.slice(6,9),k,1);else RU.arena(w,kind,k);
    w.kind=kind;w.lim=rope?200:kind==='race'?150:kind==='crown'?110:kind==='star'?40:60;R=[];P.forEach(p=>{const c=mk(p,R.length);p.c=c;p.I.j=0;R.push(c)});
    const nb=rope?Math.max(0,2-R.length):bots?Math.max(0,FILL-R.length):Math.max(0,2-R.length);for(let i=0;i<nb;i++)R.push(mk(null,R.length));HU=R.filter(c=>c.p);if(kind==='star')for(let i=0;i<7;i++)star();
    const od=rope?R.map((_,i)=>i):shf(R.map((_,i)=>i)),n=R.length;R.forEach((c,i)=>{const o=od[i],a=w.arena;Object.assign(c,{x:rope?(o-(n-1)/2)*Math.min(1.6,8/n):(o%6-2.5)*1.5,z:rope?2.5:3.2+(o/6|0)*1.8,y:0,vx:0,vy:0,vz:0,h:Math.PI,on:1,s:null,stun:0,dive:0,dv:0,dj:0,inv:0,spin:0,ph:Math.random(),t:0,cy:0,pz:99,ck:0,fin:0,out:0,pt:0,ht:0,resp:0,far:0,reel:0,hang:0,trk:0,rk:0,ai:{t:Math.random()*.2,i:{x:0,z:0,j:0},ln:(o%6-2.5)*1.2}});
      if(a){const q=o/n*TAU,r=a==='hex'?5.2:a==='wall'?3.2:5;c.x=Math.cos(q)*r;c.z=Math.sin(q)*r*(a==='wall'?.7:a==='star'?.85:1);c.h=Math.atan2(-c.x,-c.z)}});
    t=0;endT=fin=first=out=tU=0;TM.fk=-1;TM.fn=0;ph='intro';u0=0;cam.e=null;rows=null;if(mesh)drop();mesh=null;beep(660,.1)}
  const star=()=>{for(let q=0;q<30;q++){const x=(Math.random()-.5)*15.5,z=(Math.random()-.5)*12.5;if(Math.abs(Math.abs(x)-4.5)<1.4&&Math.abs(Math.abs(z)-3)<1.4||Math.hypot(x,z)<1)continue;w.star.push({x,z,g:Math.random()<.16,p:Math.random()*6});return}};
  const crY=()=>w.crown.y+2.25+Math.sin(w.t*1.7)*.85,mid=c=>[c.x,c.y+.7,c.z];
  /* ---- 事件：聲音、震動、碎片 ---- */
  const ev=(k,c,q)=>{const v=A.v;if(k==='hit'){c.ht++;v.boom(mid(c),['#ffffff','#ffd35a'],10,6,.16,{l:.4});if(c.p){beep(140,.18,'square',.07);shake=.3;buzz(c.p,'hit')}}else if(k==='bump'){c.ht+=.3;v.boom(mid(c),'#8ae8ff',6,4,.12);if(c.p){beep(420,.12,'square',.05);buzz(c.p,'hit')}}else if(k==='jump'){if(c.p)beep(520,.07,'triangle',.03)}else if(k==='dive'){if(c.p)beep(360,.1,'triangle',.035)}else if(k==='bnc'){q.dip=1;if(c.p)beep(620,.2,'sine',.05)}else if(k==='door'){beep(210,.12,'square',.04);v.boom([q.x,q.y-1.3,q.z],['#ffffff',w.c[2]],16,6,.18)}else if(k==='bonk'&&c.p){beep(120,.15,'square',.06);buzz(c.p,'hit')}};
  const knock=c=>{if(c.out)return;c.out=1;c.falling=1;c.rk=++out;if(c.p){say(c.nm+' 出局','#ff9a8a',12);beep(220,.3,'triangle',.07);buzz(c.p,'out')}};
  const back=(c,k,why)=>{c.ck=k;c.resp=why==='far'?.9:.75;c.far=0;c.reel=c.hang=0};
  /* 同一段掉第四次，就直接送到下一個檢查點，小朋友和長輩才不會卡住 */const TM={},stuck=(o,k)=>{o.fk=o.fk===k?k:(o.fn=0,k);if(++o.fn<4||k>=w.ck.length-1)return k;o.fn=0;say('送你到下一段','#c8a0ff',12);return k+1};
  /* 跳：活著是跳／飛撲，出局的人改成搗蛋（機關加速） */
  function hit1(p){const c=p.c;if(ph==='intro'){return}if(!c||ph!=='run'||cd>0)return;if(c.out){if(w.arena&&t>=c.trk){c.trk=t+8;tU=2.5;say(c.nm+' 讓機關加速！','#ffb04a',12);beep(300,.3,'sawtooth',.05);buzz(p,'ok')}return}if(c.hang){c.reel+=.55;beep(300+c.reel*90,.05,'triangle',.03);return}p.I.j=1}
  /* ---- 繩子：相鄰兩人距離超過繩長就互相拉；站在地上的人比較拉不動，掛著的人會慢慢被捲上來 ---- */
  function tie(dt){const L=R;for(const c of L)c.hang=0;
    for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(a.resp>0||b.resp>0)continue;for(const [c,o] of[[a,b],[b,a]])if(!c.on&&!c.fin&&c.y<o.y-.7&&(o.on||o.fin||o.hang))c.hang=1}
    for(const c of L){if(c.hang){c.reel=Math.min(ROPE-.7,c.reel+dt*1.5);c.vx*=Math.exp(-dt*1.5);c.vz*=Math.exp(-dt*1.5);c.stun=0;c.spin=0;c.hgt=(c.hgt||0)+dt}else if(c.on)c.reel=c.hgt=0}
    /* 吊太久上不來：直接放到站著的隊友頭上 */for(let i=0;i<L.length;i++){const c=L[i],o=c.hgt>5&&L.filter(q=>q.on&&q.resp<=0||q.fin).sort((p,q)=>Math.abs(L.indexOf(p)-i)-Math.abs(L.indexOf(q)-i))[0];if(o){Object.assign(c,{x:o.x,z:o.z+.3,y:o.y+2.2,vx:0,vy:0,vz:0,hang:0,reel:0,hgt:0,inv:.8});if(c.p)buzz(c.p,'ok')}}
    for(let k=0;k<4;k++)for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(a.resp>0||b.resp>0)continue;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)||1,l=ROPE-Math.max(a.hang?a.reel:0,b.hang?b.reel:0);if(d<=l)continue;
      const g=c=>c.fin?0:c.on?.22:1,ia=g(a),ib=g(b),s=ia+ib;if(!s)continue;const nx=dx/d,ny=dy/d,nz=dz/d,e=Math.min(.35,(d-l)*.6)/s,rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz,q=rv>0?rv/s*.8:0;
      for(const [c,f,sg] of[[a,ia,1],[b,ib,-1]]){if(!f)continue;c.x+=nx*e*f*sg;c.z+=nz*e*f*sg;c.vx+=nx*q*f*sg;c.vz+=nz*q*f*sg;if(!c.on){c.y+=ny*e*f*sg;c.vy+=ny*q*f*sg}}}
    /* 捲到平台邊就翻上來 */for(let i=0;i<L.length;i++){const c=L[i];if(!c.hang||c.reel<1)continue;const o=[L[i-1],L[i+1]].filter(q=>q&&(q.on||q.fin)&&q.y>c.y).sort((p,q)=>Math.hypot(p.x-c.x,p.z-c.z)-Math.hypot(q.x-c.x,q.z-c.z))[0];if(o&&o.y-c.y<1.5&&t>(c.hop||0)){const dx=o.x-c.x,dz=o.z-c.z,l=Math.hypot(dx,dz)||1;c.hop=t+.8;c.vy=9.2;c.vx=dx/l*2.6;c.vz=dz/l*2.6;c.reel=0;c.dv=0;if(c.p){say(c.nm+' 被拉上來了','#8aecb0',11);buzz(c.p,'ok')}}}}
  /* ---- 一格 ---- */
  function sim(dt){t+=dt;const live=R.filter(c=>!c.out&&!c.fin);RU.step(w,dt*(tU>0?1.7:1),live);if(tU>0)tU-=dt;
    const act=HU.filter(c=>!c.fin&&!c.out&&c.resp<=0),lead=act.length?Math.min(...act.map(c=>c.z)):0;
    for(const c of R){if(c.out){if(c.y>-40){c.vy-=20*dt;c.y+=c.vy*dt}continue}
      if(c.fin){c.vx*=Math.exp(-dt*3);c.vz*=Math.exp(-dt*2);c.x+=c.vx*dt;c.z+=c.vz*dt;const g=RU.gnd(w,c.x,c.z,c.y+.6);if(g)c.y=Math.max(g.y,c.y-9*dt);continue}
      if(c.resp>0){c.resp-=dt;if(c.resp<=0){const k=w.ck[c.ck],i=R.indexOf(c);Object.assign(c,{x:rope?(i-(R.length-1)/2)*Math.min(1.4,7/R.length):(Math.random()-.5)*6,z:k.z-.4,y:k.y+3,vx:0,vy:0,vz:0,on:0,stun:0,dive:0,dv:0,inv:.8,h:Math.PI})}continue}
      let I=c.p&&c.p.I;const away=c.p&&!c.p.on;
      if(!c.p||away||auto){I=RU.brain(w,c,c.p?.8:c.sk,dt);
        if(w.crown&&c.z<w.fin+4.6){const dx=w.crown.x-c.x,dz=w.crown.z-c.z,l=Math.hypot(dx,dz)||1;I.x=dx/l;I.z=dz/l;if(l<2.1&&c.on&&crY()<w.crown.y+2.9&&(c.p||Math.random()<dt*1.6))I.j=1}
        /* 綁在一起時，電腦隊友跑太前面會停下來等 */if(rope){const i=R.indexOf(c),o=[R[i-1],R[i+1]].filter(q=>q&&!q.fin);if(o.some(q=>q.z-c.z>2||!q.on&&q.y<c.y-.6||q.resp>0)&&c.on&&!(c.s&&(c.s.drop||c.s.f))){I={x:0,z:0,j:0};c.ai.t=0}}}
      else if(performance.now()-(c.p.at||0)>2500)I.x=I.z=0;
      RU.runner(w,c,I,dt,ev);
      if(!w.arena){while(c.ck<w.ck.length-1&&c.z<w.ck[c.ck+1].z&&c.on)c.ck++;
        /* 大家看同一個畫面：落後太多就用泡泡接到前面最近的檢查點 */if(!rope&&c.p&&c.z-lead>LEASH){c.far+=dt;if(c.far>.9){let k=c.ck;for(let i=k;i<w.ck.length;i++)if(w.ck[i].z>lead-1)k=i;if(k>c.ck||c.z-w.ck[k].z>6){back(c,k,'far');say('泡泡接 '+c.nm+' 跟上','#c8a0ff',11);continue}}}else c.far=0;
        if(c.y<w.ck[c.ck].y-7&&!c.hang||c.y<w.ck[c.ck].y-14){if(rope){if(!endT&&R.every(o=>o.fin||!o.on)||c.y<w.ck[c.ck].y-14){falls++;const k=stuck(TM,Math.max(...R.map(o=>o.ck)));R.forEach(o=>{if(!o.fin)back(o,k)});say('全隊掉下去了','#ff9a8a',14);beep(170,.3,'triangle',.07);HU.forEach(o=>buzz(o.p,'fall'));break}}else{c.ht++;back(c,c.p?stuck(c,c.ck):c.ck);if(c.p){beep(170,.25,'triangle',.05);buzz(c.p,'fall')}}}
        if(w.crown){if(Math.hypot(c.x-w.crown.x,c.z-w.crown.z)<1.25&&Math.abs(c.y+1.4-crY())<1&&!w.got){c.fin=1;c.rk=1;w.got=c;fin=1;endT=2.2;A.v.boom([w.crown.x,crY(),w.crown.z],['#ffd35a','#ffffff','#ff8ac0'],40,8,.2,{l:1.1});say(c.nm+' 搶到皇冠！','#ffd35a',18);jing();buzz(c.p,'win')}}
        else if(c.z<w.fin){c.fin=1;c.rk=++fin;A.v.boom([c.x,c.y+2,c.z],['#ff5a7a','#ffd35a','#5ae0ff','#8aec8a'],30,7,.18,{l:1});if(c.p){if(!first&&!rope){first=t;if(HU.some(o=>!o.fin))say('20 秒內快跟上！','#ffe9b0',12)}say(rope?c.nm+' 到了':`${c.nm} 第 ${fin} 名`,COL[c.ci][0],14);jing();buzz(c.p,'win')}}}
      else{if(c.y<(w.low||-4.5))knock(c);else if(w.kind==='star'){const S=w.star;for(let i=S.length-1;i>=0;i--){const s=S[i];if(Math.hypot(s.x-c.x,s.z-c.z)<1&&c.y<1.4){S.splice(i,1);c.pt+=s.g?3:1;star();A.v.boom([s.x,.9,s.z],'#ffd35a',7,4,.13);if(c.p){beep(s.g?1040:820,.1,'sine',.05);buzz(c.p,'ok')}}}}}}
    RU.crowd(R.filter(c=>!c.out&&!c.fin&&c.resp<=0&&!c.hang));if(rope)tie(dt);
    if(endT){endT-=dt;if(endT<=0)close();return}
    if(rope){if(R.every(c=>c.fin)||t>w.lim)endT=1.2;return}
    const h=HU.filter(c=>!c.out);if(t>w.lim)endT=.8;else if(w.arena){if(w.kind!=='star'?h.length<=(HU.length>1?1:0)||R.filter(c=>!c.out).length<=1:!h.length)endT=1.3}else if(!w.crown&&(HU.every(c=>c.fin)||first&&t-first>20))endT=1.2}
  const jing=()=>[523,659,784].forEach((f,i)=>beep(f,.15,'triangle',.05,i*.08));
  /* 名次：先比過關或活著，再比位置／分數 */
  const order=()=>{const z=c=>c.fin?-1e4+c.rk:c.resp>0?w.ck[c.ck].z:c.z;return R.slice().sort((a,b)=>w.arena?(a.out-b.out)||(a.out?b.rk-a.rk:w.kind==='star'?b.pt-a.pt||a.ht-b.ht:a.ht-b.ht)||a.id-b.id:z(a)-z(b)||a.id-b.id)};
  function close(){endT=0;ph='res';resT=0;const O=order();
    if(rope){const ok=R.every(c=>c.fin),par=(-w.fin)/4.2+8;const s=!ok?0:falls===0&&t<par*1.25?3:falls<=1||t<par*1.6?2:1;stars+=s;tot+=t;rows={ok,s,t,falls};falls=0;over=rd===2}
    else{const mul=rd===2?2:1,h=O.filter(c=>c.p);rows=h.map((c,i)=>{const all=O.indexOf(c)===0&&R.length>HU.length,g=(PTS[i]||1)*mul+(all?3*mul:0);c.p.pts+=g;return{p:c.p,g,tx:w.kind==='star'?c.pt+' 顆星':w.arena?c.out?'撐到第 '+(R.length-c.rk+1)+' 名':'撐到最後':w.crown?w.got===c?'搶到皇冠':'差一點':c.fin?`全場第 ${c.rk} 名`:'沒跑完',all}});over=rd===2}
    if(over){jing();[784,988,1175].forEach((f,i)=>beep(f,.25,'triangle',.05,.3+i*.12))}else beep(660,.15);ui()}
  function next(){if(ph!=='res')return;if(over){stop();return}rd++;setup()}
  const title=()=>rope?`第 ${rd+1} 關`:['第一回合','第二回合','決賽'][rd],goal=()=>rope?'全隊都要到終點':w.arena?AN[w.arena]:w.crown?'衝上階梯，跳起來搶皇冠':'誰先衝到終點';
  const ST=on=>`<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.200.9-5.300 4.900 1.400 7.100L12 18l-6.300 3.500 1.400-7.100L1.800 9.500 9 8.600z" fill="${on?'#ffd166':'#39436a'}"/></svg>`;
  /* ---- 電視上的字 ---- */
  function html(){if(!w)return'';if(ph==='res'){const nx=`<p style="margin-top:2.4vh">${cap()?esc(cap().nm)+' 按手機上的「'+(over?'回大廳':'下一回合')+'」'+(over?'':`，或等 ${Math.max(0,Math.ceil(12-resT))} 秒`):'等手機連回來'}</p>`;
      if(rope)return`<div class="res"><h1>${over?`全隊拿到 ${stars} 顆星`:rows.ok?'全隊過關！':'時間到，差一點'}</h1><div class="stars">${over?Array.from({length:9},(_,i)=>ST(i<stars)).join(''):[0,1,2].map(i=>ST(i<rows.s)).join('')}</div><p>${over?`三關總共 ${Math.round(tot)} 秒`:`${Math.round(rows.t)} 秒，全隊掉下去 ${rows.falls} 次`}</p>${nx}</div>`;
      const L=over?rows.slice().sort((a,b)=>b.p.pts-a.p.pts):rows;return`<div class="res"><h1>${over?esc(L[0].p.nm)+' 是今天的冠軍！':title()+'結果'}</h1><p>${over?'三回合總分':goal()}</p>${L.map((r,i)=>`<div class="row" style="--c:${COL[r.p.ci][0]}"><u>${i+1}</u>${face(r.p.lk)}<b>${esc(r.p.nm)}</b><small>${over?(i?`差第一名 ${L[0].p.pts-r.p.pts} 分`:'最高分'):r.tx+(r.all?'，贏過所有電腦':'')}</small><i>${over?r.p.pts:'+'+r.g}</i></div>`).join('')}${nx}</div>`}
    if(ph==='intro')return`<div class="intro"><h1>${title()}</h1><p>${goal()}</p></div>`;
    const O=order().filter(c=>c.p),left=w.arena&&w.kind!=='star'?`剩 ${R.filter(c=>!c.out).length} 人`:rope?`${Math.floor(t)} 秒・掉下去 ${falls} 次`:first?`剩 ${Math.max(0,Math.ceil(20-(t-first)))} 秒`:`${Math.max(0,Math.ceil(w.lim-t))} 秒`;
    return`<div class="top"><b>${title()}</b><span>${goal()}</span><span>${left}</span></div><div class="chips">${HU.map(c=>`<div class="chip${c.out?' x':''}" style="--c:${COL[c.ci][0]}">${face(c.lk)}<div><b>${esc(c.nm)}</b><small>${!c.p.on?'斷線，電腦代打':c.out?'出局，可以搗蛋':c.fin?'到了':rope?c.hang?'吊在半空！':'':w.kind==='star'?c.pt+' 顆星':w.arena?'還在場上':'第 '+(O.indexOf(c)+1)+' 名'}</small></div></div>`).join('')}</div>`}
  const of=p=>{const c=p.c;if(ph==='res'){const r=rows&&!rope&&rows.findIndex(q=>q.p===p);return{tx:rope?(rows.ok?'全隊過關！':'時間到'):r>=0?over?`總分 ${p.pts}`:`第 ${r+1} 名，+${rows[r].g} 分`:''}}if(!c)return{tx:'下一回合就加入'};if(ph==='intro')return{tx:goal()};if(c.out)return{b:w.arena?t>=c.trk?'trick':'wait':'',tx:'出局了，按按鈕搗蛋'};if(c.fin)return{tx:'到終點了'};if(c.resp>0)return{tx:'馬上回來'};if(c.hang)return{b:'pull',tx:'狂按往上爬！'};return{b:c.on||c.cy>0?'jump':'dive',tx:''}};
  /* ---- 3D ---- */
  const drop=()=>{const v=A.v;[mesh.st,mesh.g,...mesh.pr.map(q=>q[0]),...w0.S.map(s=>s.m),...w0.H.map(h=>h.mm)].forEach(o=>o&&v.free(o))};let w0=null,gen=null;
  function build(){const v=A.v;w0=w;mesh={st:v.up(w.st),pr:[]};w.S.forEach(s=>{if(s.B){s.m=v.up(s.B);s.B=null}});w.H.forEach(h=>{h.mm=v.up(h.B);h.B=null});
    /* 兩側浮島 */const r=rng(rd*7+ti*31+3),big={tower:1,mesa:1,barn:1,cabin:1,pagoda:1,windmill:1,light:1,rocket:1,cake:1,dome:1},z1=w.arena?-70:w.z-70;let B=mb(),k=0,zc=w.arena?-14:26;const end=z=>{mesh.pr.push([v.up(B),zc,z]);B=mb();zc=z};
    for(let z=zc;z>z1;z-=9){for(const s of[-1,1]){const nm=th.props[Math.floor(r()*th.props.length)];if(nm==='boat')continue;const d=(big[nm]?27:18)+r()*24,y=-7+r()*7+(w.arena?-3:w.ck.reduce((a,q)=>q.z>z?q.y:a,0)),R0=3+r()*2.4+(big[nm]?4:0),gs=th.gm===4?0:th.gm;B.at(M.T(s*d,y,z+r()*5));B.mat(5).lathe(0,-4.6,0,[[1e-3,-R0*.7],[R0*.5,1],[R0*.92,3.5],[R0,4.3]],shade(th.neon?'#4a4470':'#9a8068',-.06),12,1);B.mat(gs).lathe(0,0,0,[[R0,-.3],[R0*1.03,-.1],[R0*.92,.12],[1e-3,.2]],th.g,16);RC.PROP[nm](B,r);B.id()}if(++k%5===0)end(z-9)}if(k%5)end(z1);
    const g=mb(),gy=-26,gc=th.lava?'#e0501c':th.sea||w.arena?(th.neon?'#3a3a9a':'#2a98d0'):th.g;g.mat(th.sea||w.arena&&!th.lava?3:th.lava?4:th.gm);for(let i=-6;i<6;i++)for(let j=-4;j<12;j++){const x=i*60,z=-j*60;g.quad([x,gy,z],[x,gy,z+60],[x+60,gy,z+60],[x+60,gy,z],gc,[0,1,0])}g.mat(0);if(!th.lava)for(let i=0;i<46;i++){const x=(r()-.5)*300,z=40-r()*(260-w.z);for(let q=0;q<4;q++)g.ball(x+q*5-8,gy+6+r()*3,z+r()*6,5+r()*4,2+r()*1.4,4+r()*2,th.neon?'#5a4a9a':'#ffffff',9)}mesh.g=v.up(g);
    if(!gen){const s=c=>{const B=mb();B.mat(7);const P=(i,z)=>{const a=i/10*TAU+Math.PI/2,q=i%2?.2:.46;return[Math.cos(a)*q,Math.sin(a)*q,z]};for(let i=0;i<10;i++){B.tri([0,0,.16],P(i,0),P(i+1,0),c);B.tri([0,0,-.16],P(i+1,0),P(i,0),c)}return v.up(B)},C=mb(),D=mb();C.mat(7).cyl(0,0,0,.52,.24,'#ffc83a','y',.56,20);for(let i=0;i<6;i++){const a=i/6*TAU;C.at(M.ch(M.R([0,1,0],a),M.T(.52,.1,0)));C.mat(7).lathe(0,0,0,[[.17,0],[1e-3,.46]],'#ffd35a',6,1).ball(0,.48,0,.08,.08,.08,'#ff5a7a',8)}C.id();D.mat(7).ball(0,0,0,.8,.8,.8,'#5ac8ff',18);D.mat(0).ball(.2,.35,.45,.18,.12,.1,'#ffffff',8);gen={s1:s('#ffd35a'),s3:s('#ff8a3a'),cr:v.up(C),dr:v.up(D)}}}
  const rig=c=>{const k=c.lk+'|'+c.ci;let r=rigs.get(k);if(!r){const l=LK[c.lk],co=c.p?COL[c.ci][0]:'#aeb8cc';r=RIG.bake(A.v,{t:l[0],f:l[1],c:co,c2:l[2],band:c.p?co:0},c.p?.8:.6);rigs.set(k,r)}return r};
  const pose=c=>{if(c.hang)return['fall',Math.floor(A.t*3+c.id)%2];if(c.stun>0&&!c.on||c.falling)return['fall',Math.floor(A.t*8+c.id)%2];if(c.stun>0)return['fall',0];if(c.dive>0)return['dive',0];if(c.fin||w.got===c)return['cheer',Math.floor(A.t*4+c.id*.3)%2];if(!c.on&&Math.abs(c.vy)>1.5)return['jump',0];if(Math.hypot(c.vx,c.vz)<.7)return['idle',0];return['run',Math.floor((c.ph-Math.floor(c.ph))*8)]};
  const chr=(c,sh)=>{if(c.out&&!c.falling||c.resp>0||c.y<-30)return;const [a,i]=pose(c),k=c.p?1.36:1.2;let m=M.ch(M.T(c.x,c.y,c.z),M.R([0,1,0],c.h));if(c.stun>0&&c.spin)m=M.ch(m,M.T(0,.8,0),M.R([1,0,0],-c.spin),M.T(0,-.8,0));A.v.draw(rig(c).get(a,i),M.ch(m,M.S(k)))};
  const smt=s=>{let y=s.y-(s.fy||0);if(s.dip>0)y-=s.dip*.18;if(s.drop&&s.tm>=0&&!s.off)y-=.06+.05*Math.sin(s.tm*60);if(s.door&&s.hp<=0)return M.ch(M.T(s.x,s.y-2.75,s.z),M.R([1,0,0],-s.ang),M.T(0,2.75,0));let q=M.T(s.x,y,s.z);if(s.a)q=M.ch(q,M.R([0,1,0],s.a));if(s.see)q=M.ch(q,M.R([0,0,1],Math.atan(s.tx)));if(s.rm)q=M.ch(q,M.T(0,-s.cy,0),M.R([0,0,1],s.rr||0),M.T(0,s.cy,0));if(s.pop>0)q=M.ch(q,M.S(1-s.pop*.5));return q};
  /* 鏡頭：把所有還在跑的真人都框進來，越分散拉得越遠 */
  function view(){if(ph==='intro'){const u=sm(0,1,u0);return w.arena?[[Math.sin(u*2.4)*18,lerp(15,10,u),Math.cos(u*2.4)*18],[0,0,0]]:[[lerp(12,0,u),lerp(w.y+12,8,u),lerp(w.fin+6,14,u)],[0,lerp(w.y,.5,u),lerp(w.fin-8,-6,u)]]}
    if(w.arena)return w.kind==='hex'?[[0,13,14.5],[0,-2,0]]:[[0,11.5,14.5],[0,-.6,.4]];let L=HU.filter(c=>!c.fin&&!c.out);if(!L.length)L=HU.length?HU:R;const zs=L.map(c=>c.resp>0?w.ck[c.ck].z:c.z),a=Math.min(...zs),b=Math.min(Math.max(...zs),a+LEASH+2),sp=b-a,x=L.reduce((s,c)=>s+c.x,0)/L.length,y=L.reduce((s,c)=>s+Math.max(c.resp>0?w.ck[c.ck].y:c.y,w.ck[c.ck].y-2),0)/L.length;/* 下緣留給名牌列，最後面的人不能被擋住 */return[[x*.45,y+6.6+sp*.32,b+10.5+sp*.12],[x*.6,y-.9-sp*.05,b-3.2-sp*.52]]}
  function draw3(v){if(!w)return;if(!mesh)build();const [e0,l0]=view();if(!cam.e||ph==='intro'){cam.e=e0.slice();cam.l=l0.slice()}else{const q=1-Math.exp(-Math.min(.1,A.t-cam.t)*4.5);for(let i=0;i<3;i++){cam.e[i]+=(e0[i]-cam.e[i])*q;cam.l[i]+=(l0[i]-cam.l[i])*q}}cam.t=A.t;const s=(Math.random()-.5)*shake*.5,eye=[cam.e[0]+s,cam.e[1]+s,cam.e[2]],cz=w.arena?0:cam.l[2];
    const near=z=>z-cz<26&&z-cz>-75,Sv=w.S.filter(s=>s.m&&s.y>-30&&near(s.z)),Hv=w.H.filter(h=>h.span||near(h.z)),C=R.filter(c=>near(c.z));w.S.forEach(s=>{if(s.dip>0)s.dip=Math.max(0,s.dip-.06)});
    v.shadow([0,cam.l[1],w.arena?0:cz-1],w.arena?14:19,env,()=>{v.draw(mesh.st);Sv.forEach(s=>s.z-cz>-28&&v.draw(s.m,smt(s)));Hv.forEach(h=>v.draw(h.mm,h.m(w.t)));C.forEach(c=>chr(c,1))});
    v.begin(eye,cam.l,46,env);v.draw(mesh.g);mesh.pr.forEach(([m,a,b])=>{if(b<eye[2]+4&&a>eye[2]-160)v.draw(m)});v.draw(mesh.st);Sv.forEach(s=>{if(s.off&&(s.fy||0)>14)return;v.draw(s.m,smt(s),s.drop&&s.tm>=0?{tint:[1.15,.72,.6]}:null)});Hv.forEach(h=>v.draw(h.mm,h.m(w.t),h.low?{glow:.06}:null));C.forEach(c=>chr(c));
    w.bl.forEach(o=>{if(!near(o.z))return;const n=8,g=o.d/n;for(let i=0;i<n;i++){const u=((i+w.t*o.bt/g)%n+n)%n,z=o.z-o.d/2+u*g+.2,s=Math.sign(o.bt),a=Math.min(1,u*1.5,(n-u)*1.5)*.8,y=o.y+.03,c=s<0?'#8aecb0':'#ff9a8a';for(const q of[-1,1])v.q4([o.x+q*.9,y,z-s*.35],[o.x+q*.55,y,z-s*.35],[o.x,y,z+s*.12],[o.x,y,z+s*.42],2,c,a,0)}});
    if(w.fans)w.fans.forEach(o=>{const on=o.on(w.t);for(let i=0;i<4;i++){const a=A.t*(on?22:3)+i*Math.PI/2,y=o.y+1.2,x=o.x*.93;v.q4([x,y,o.z],[x,y+Math.cos(a)*1.25,o.z+Math.sin(a)*1.25],[x,y+Math.cos(a+.6)*1.25,o.z+Math.sin(a+.6)*1.25],[x,y,o.z],2,'#5a7ac0',.85,0)}if(on&&Math.random()<.6)v.spawn({p:[o.x*.9,o.y+.3+Math.random()*2,o.z+(Math.random()-.5)*3],v:[o.v*2.2,0,0],c:'#ffffff',s:.09,l:.55,a:.6})});
    w.star.forEach(s=>{v.draw(s.g?gen.s3:gen.s1,M.ch(M.T(s.x,.85+Math.sin(A.t*3+s.p)*.12,s.z),M.R([0,1,0],A.t*2.4+s.p),M.S(s.g?1.5:1.15)),{glow:.25});v.flat(s.x,.03,s.z,.36,.36,0,0,'#000010',.3)});
    if(w.crown){const g=w.got;v.draw(gen.cr,g?M.ch(M.T(g.x,g.y+2.3,g.z),M.R([0,1,0],A.t*3)):M.ch(M.T(w.crown.x,crY(),w.crown.z),M.R([0,1,0],A.t*1.6),M.S(1.3)),{glow:.2});if(!g)v.dot([w.crown.x,crY(),w.crown.z],2,0,'#ffe07a',.5,1)}
    if(w.bm)w.bm.forEach(b=>{const u=clamp(b.t/b.T,0,1);if(b.t<b.T){v.flat(b.x,.03,b.z,b.r,b.r,0,3,'#ff4a4a',.9,0);v.flat(b.x,.035,b.z,b.r*u,b.r*u,0,1,'#ff5a4a',.35,0);v.draw(gen.dr,M.T(b.x,.8+(1-u)*17,b.z))}else if(!b.done){b.done=1;v.boom([b.x,.4,b.z],['#8ae8ff','#ffffff'],22,8,.2,{l:.6});v.spawn({p:[b.x,.4,b.z],l:.35,s:.6,gr:9,k:3,c:'#8ae8ff',add:1});beep(110,.12,'triangle',.04)}});
    /* 腳下影子＋自己顏色的圈 */C.forEach(c=>{if(c.out||c.resp>0)return;const g=RU.gnd(w,c.x,c.z,c.y,.4);if(!g)return;v.flat(c.x,g.y+.03,c.z,.5,.5,0,0,'#000010',.35);if(c.p)v.flat(c.x,g.y+.04,c.z,.8,.8,0,3,COL[c.ci][0],.95,0)});
    /* 繩子：下垂的一段一段，拉緊變直變紅 */if(rope)for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i];if(a.resp>0||b.resp>0)continue;const p=[a.x,a.y+.72,a.z],q=[b.x,b.y+.72,b.z],d=V.len(V.sub(q,p)),k=clamp(d/ROPE,0,1),sag=(1-k)*1.1,n=8;let o=p;for(let j=1;j<=n;j++){const u=j/n,z=V.add(p,V.mul(V.sub(q,p),u));z[1]-=Math.sin(u*Math.PI)*sag;v.line(o,z,.085,k>.97?(j%2?'#ff8a5a':'#ffd0a8'):j%2?'#ffb84a':'#fff0c8',1,0,2);o=z}}
    v.flush();v.drawP();v.flush()}
  /* 名字、倒數、提示字 */
  function hud(c){if(!w||ph==='res'||ph==='intro')return;const v=A.v,H=A.H,tg=[];HU.slice().sort((a,b)=>b.z-a.z).forEach(o=>{if(o.out)return;const q=o.resp>0?w.ck[o.ck]:o,p=v.scr([o.resp>0?0:q.x,q.y+(o.resp>0?3:2.05),q.z]);if(!p)return;const x=clamp(p[0],14,386),z=7.5,wd=o.nm.length*z+9;let y=clamp(p[1],24,H-34);/* 擠在一起時名字往上疊，不互相蓋住 */for(let k=0;k<8;k++){const q=tg.find(q=>Math.abs(q[0]-x)<(q[2]+wd)/2&&Math.abs(q[1]-y)<12);if(!q)break;y=q[1]-12.5}tg.push([x,y,wd]);c.fillStyle=COL[o.ci][0];c.beginPath();c.roundRect(x-wd/2,y-6,wd,12,6);c.moveTo(x-3,y+5.5);c.lineTo(x+3,y+5.5);c.lineTo(x,y+9.5);c.fill();T2(c,o.nm,x,y,z,['#ffc83a','#ff8ac8','#2cc8c0'].includes(COL[o.ci][0])?'#1a1430':'#ffffff',null)});
    if(cd>0){const k=Math.ceil(cd/.8),u=1-(cd/.8-Math.floor(cd/.8));c.save();c.translate(200,H*.42);c.scale(1.5-u*.5,1.5-u*.5);T2(c,String(k),0,0,46,'#ffd35a');c.restore()}c.save();c.translate(-46,H*.26);c.scale(.6,.6);m.draw(c,0);c.restore()}
  let auto=0;
  function update(dt){if(!w)return;m.step(dt);shake=Math.max(0,shake-dt*1.6);A.v.stepP(dt);if(ph==='intro'){u0+=dt/3;if(u0>=1){ph='run';cd=2.4;P.forEach(p=>p.I.j=0)}return}
    if(ph==='res'){resT+=dt;if(!over&&resT>12&&human().length)next();return}
    if(!human().length){/* 手機全斷線：先停著等 */idle+=dt;if(idle>60)stop();return}idle=0;
    if(cd>0){const a=Math.ceil(cd/.8);cd-=dt;const b=Math.ceil(cd/.8);if(b<a)beep(b?520:1040,b?.1:.3,'triangle',.07);if(cd>0){P.forEach(p=>p.I.j=0);RU.step(w,dt,R);if(w.arena==='wall')w.t=Math.max(0,w.t-dt);if(w.bm)w.bm=[];return}}
    for(let l=Math.min(dt,.05);l>1e-4&&ph==='run';){const h=Math.min(l,1/60);sim(h);l-=h}}
  let idle=0;A=RK.open(box.querySelector('.gl'),null,{wide:1,update,draw3,hud});if(!A.v){err='這台裝置的瀏覽器不支援 3D，請改用電腦接電視';A.stop();setTimeout(stop,0);return{ph:'lobby',nx:'',html:lobH,of:()=>({}),press(){},next(){},skip(){},kill(){}}}
  setup();
  return{get ph(){return ph},get nx(){return ph==='res'?over?'回大廳':'下一回合':''},html,of,press:hit1,next,skip(){if(u0>.15)u0=1},kill(){A.stop();A=null;box.querySelector('.gl').innerHTML=''},
    _:{get R(){return R},get w(){return w},get t(){return t},get rd(){return rd},get falls(){return falls},get rows(){return rows},set auto(x){auto=x},set rd(x){rd=x},setup,sim,get cd(){return cd},set cd(x){cd=x},set ph(x){ph=x},set arn(x){}}}}
/* 網址帶 #tv 就直接進大螢幕（tv.html 會轉過來） */
const hash=()=>{if(location.hash==='#tv')open()};addEventListener('hashchange',hash);setTimeout(hash,0);
return{open,panel,face,LK,COL,get mode(){return mode},get P(){return P},get G(){return G},get A(){return A},get code(){return code},cmd,_mode(x){mode=x}}})();
window.RUSHTV=RUSHTV;
