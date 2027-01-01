/* ===== 家庭聚會・搶答類：猜歌大會（psong）、經典台詞王（pline） =====
   題目在開局時由主機亂數抽好，畫面上不會先看到。有版權的歌詞不放進程式：歌詞題用 YouTube 官方播放器放歌、暫停、大家接唱。
   YouTube 規定（developers.google.com/youtube/terms/required-minimum-functionality）：播放器至少 200×200、不能被任何東西蓋住、
   要露出一半以上才能自動播。所以只有「放歌的人」那支手機出現播放器，完整露出，那個人這一題不搶答。 */
(()=>{const {def,shuf,pickN,one,rng2,nm,btn,load,save}=PT,R=Math.random;
document.body.insertAdjacentHTML('beforeend',`<style>
.pty .pg{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;padding:12px 14px 16px;pointer-events:auto;background:#11162a;border-radius:20px}
.pty .pg .hd{display:flex;align-items:center;gap:8px;min-height:42px;font-size:15px;color:#a3abc6}.pty .pg .hd b{color:#f2f4fb;font-size:16px}.pty .pg .hd span{margin-left:auto;background:#22304e;color:#f2f4fb;border-radius:11px;padding:4px 12px;font-size:14px}
.pty .stp{display:flex;flex-wrap:wrap;gap:6px 4px;justify-content:center}
.pty .stp>div{position:relative;width:52px;text-align:center;font-size:12px;line-height:1.3}.pty .stp i{display:block;width:36px;height:36px;margin:0 auto 2px;border-radius:50%;background:#2d3757 center/cover}
.pty .stp b{display:block;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pty .stp small{display:block;font-size:12px;color:#ffe2a0;font-weight:800}
.pty .stp .on i{box-shadow:0 0 0 3px #ffd166}.pty .stp .ok i{box-shadow:0 0 0 3px #4fc98a}.pty .stp .no i{box-shadow:0 0 0 3px #e8606a}.pty .stp .off{opacity:.45}
.pty .stp em{position:absolute;right:2px;top:-4px;min-width:19px;height:19px;border-radius:10px;background:#4fc98a;color:#06281a;font:800 12px/19px inherit;font-style:normal}
.pty .qs{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;overflow-y:auto;touch-action:pan-y}
.pty .qs .t{font-size:22px;font-weight:800;line-height:1.5;color:#f2f4fb}.pty .qs .t.l{font-size:18px}.pty .qs .z{font-size:16px;color:#c9d0e6;line-height:1.5}.pty .qs .c{font-size:15px;color:#a3abc6;line-height:1.6;background:#1b2239;border-radius:14px;padding:10px 14px;width:100%}
.pty .qs .k{font-size:15px;color:#ffe2a0;font-weight:800}.pty .qs .sp{color:#a3abc6;font-size:14px}
.pty .op{display:grid;grid-template-columns:1fr 1fr;gap:9px}.pty .op.w1{grid-template-columns:1fr}
.pty .op button{min-height:62px;border:0;border-radius:15px;background:#26314f;color:#f2f4fb;font:800 16px/1.35 inherit;font-family:inherit;padding:8px 10px;overflow-wrap:anywhere}.pty .op.w1 button{min-height:52px;text-align:left;padding:8px 14px;font-size:15px}
.pty .op button.me{background:#3d5590;box-shadow:inset 0 0 0 2px #9cb8ff}.pty .op button.ok{background:#2a8a5c}.pty .op button.no{background:#8a3440}.pty .op button.dim{opacity:.45}
.pty .op button small{display:block;font-size:12.5px;font-weight:600;color:#c9d0e6;margin-top:2px}
.pty .pgt{height:6px;border-radius:3px;background:#26314f;overflow:hidden;flex:none}.pty .pgt i{display:block;height:100%;background:#ffd166;transform-origin:left;animation:pgt linear both}@keyframes pgt{to{transform:scaleX(0)}}
.pty .bz{display:block;width:min(210px,52vw);aspect-ratio:1;border-radius:50%;border:0;background:#e8404a;color:#fff;font:900 30px/1.2 inherit;font-family:inherit;box-shadow:0 10px 0 #8a1a24,0 18px 30px #000a}.pty .bz:active{translate:0 8px;box-shadow:0 2px 0 #8a1a24}.pty .bz:disabled{background:#4a5270;box-shadow:0 10px 0 #2d3450}
.pty .yth{width:100%;height:max(210px,min(54vw,250px));flex:none;border-radius:12px;background:#000}
.pty .ytb{position:absolute;z-index:3;border-radius:0;overflow:hidden;background:#000}.pty .ytb iframe,.pty .ytb>div{width:100%;height:100%;border:0;display:block}
.pty .eq{display:flex;gap:7px;align-items:flex-end;height:74px}.pty .eq i{width:11px;border-radius:6px;background:#ffd166;height:20%;animation:peq .5s infinite alternate ease-in-out}.pty .eq i:nth-child(2n){animation-duration:.37s}.pty .eq i:nth-child(3n){animation-duration:.61s;background:#7fb2ff}@keyframes peq{to{height:100%}}
.pty .pg .row{margin-top:0}
@media (max-height:700px){.pty .stp i{width:28px;height:28px}.pty .stp>div{width:46px}.pty .qs .t{font-size:19px}.pty .op button{min-height:52px}.pty .yth{height:210px}}
@media (prefers-reduced-motion:reduce){.pty .eq i{animation:none;height:60%}}
</style>`);

/* ---------- 共用小零件 ---------- */
/* 一排玩家：f(i) 回傳 {c 框色 on/ok/no, sub 下面的字, em 右上小字} */
const strip=(v,f)=>`<div class="stp">${S().seats.map((q,i)=>{const o=f(i)||{};return`<div class="${o.c||''}${v.off&&v.off[i]?' off':''}" data-s="${i}"><i style="background-image:url(${q.av})"></i>${o.em!=null?`<em>${o.em}</em>`:''}<b>${nm(i)}</b><small>${o.sub==null?'':o.sub}</small></div>`}).join('')}</div>`;
const S=()=>PT.S;
/* 倒數條：剩 l 毫秒、總長 d */
const bar=(l,d)=>l>0?`<div class="pgt"><i style="animation-duration:${d}ms;animation-delay:${Math.round(l-d)}ms"></i></div>`:'';
const head=(v,tag)=>`<div class="hd"><b>第 ${v.r+1}／${v.n} 題</b>${tag?`<span>${tag}</span>`:''}</div>`;
PT.GK={strip,bar,head};

/* ---------- 合成音旋律 ---------- */
const TN=(()=>{let ac=null,tm=[],on=0;const KEY={C:60,'#C':61,D:62,E:64,F:65,G:67,A:69},DEG=[0,0,2,4,5,7,9,11];
  const parse=t=>{let b=0;return t.s.split(/\s+/).map(x=>{if(x==='-'){return{h:1}}const m=x.match(/^([#b]?)([0-7])([\^_]*)(\/{0,2})(\.?)$/);if(!m)return null;const d=(m[4]==='//'?.25:m[4]==='/'?.5:1)*(m[5]?1.5:1),o=(m[3].match(/\^/g)||[]).length-(m[3].match(/_/g)||[]).length;return{p:m[2]==='0'?0:KEY[t.k]+DEG[+m[2]]+(m[1]==='#'?1:m[1]==='b'?-1:0)+o*12,d}}).reduce((a,n)=>{if(!n)return a;if(n.h){if(a.length)a[a.length-1].d+=1}else a.push(n);return a},[])};
  const stop=()=>{on++;tm.forEach(clearTimeout);tm=[]};
  /* 播放：回傳總秒數；done 播完呼叫 */
  const play=(t,done)=>{stop();const N=parse(t),q=60/t.b,tot=N.reduce((a,n)=>a+n.d*q,0);if(typeof muted!=='undefined'&&muted||window.__ptfast||navigator.webdriver){return tot}
    try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);let x=ac.currentTime+.12;const me=on;
      N.forEach(n=>{const l=n.d*q;if(n.p){const f=440*2**((n.p-69)/12);[[1,.5,'triangle'],[2,.16,'sine'],[3,.06,'sine']].forEach(([m,g,w])=>{const o=ac.createOscillator(),v=ac.createGain();o.type=w;o.frequency.value=f*m;v.gain.setValueAtTime(0,x);v.gain.linearRampToValueAtTime(g,x+.012);v.gain.exponentialRampToValueAtTime(.001,x+Math.min(1.6,l*1.15+.12));o.connect(v);v.connect(out);o.start(x);o.stop(x+Math.min(1.7,l*1.15+.2))})}x+=l});
      const iv=setInterval(()=>{if(me!==on){clearInterval(iv);try{out.gain.linearRampToValueAtTime(0,ac.currentTime+.1);setTimeout(()=>out.disconnect(),200)}catch(e){}}},80);tm.push(setTimeout(()=>{clearInterval(iv);done&&done()},tot*1000+200))}catch(e){}return tot};
  return{parse,play,stop}})();
PT.tune=TN;

/* ---------- YouTube 官方嵌入播放器（只出現在放歌的那支手機） ---------- */
const Y=(()=>{let lib=null,p=null,box=null,cur='',cb=null,ready=false;
  const api=()=>window.YT&&window.YT.Player?Promise.resolve():lib||(lib=new Promise((ok,no)=>{const old=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{old&&old();ok()};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{lib=null;no()};document.head.appendChild(s);setTimeout(()=>{if(!(window.YT&&window.YT.Player)){lib=null;no()}},15000)}));
  const kill=()=>{cur='';ready=false;try{p&&p.destroy()}catch(e){}p=null;if(box){box.remove();box=null}};
  /* 對齊畫面上預留的 .yth 位置；播放器上面不放任何東西 */
  const fit=root=>{const h=root.querySelector('.yth');if(!h){if(box)kill();return false}if(box&&box.parentNode!==root)kill();if(!box){box=document.createElement('div');box.className='ytb';root.appendChild(box)}const a=root.getBoundingClientRect(),b=h.getBoundingClientRect();box.style.cssText=`left:${b.left-a.left}px;top:${b.top-a.top}px;width:${b.width}px;height:${b.height}px`;return true};
  const err=c=>c===101||c===150?'這部影片不開放在別的網頁播放':c===100?'影片已經被移除':c===153?'影片拒絕在這個頁面播放':'影片播不出來';
  /* 放一部影片：on.play 真的有聲音了、on.err 不能播 */
  const show=(root,id,sec,on)=>{cb=on;if(!fit(root))return;if(cur===id)return;cur=id;const fail=t=>{if(cur===id&&cb.err)cb.err(t)};
    api().then(()=>{if(cur!==id||!box)return;
      if(p&&ready){p.loadVideoById({videoId:id,startSeconds:sec||0});return}
      if(p)return;const d=document.createElement('div');box.appendChild(d);
      p=new YT.Player(d,{width:'100%',height:'100%',videoId:id,playerVars:{playsinline:1,rel:0,start:Math.floor(sec||0),origin:location.origin},events:{onReady(){ready=true;if(cur!==id){p.loadVideoById({videoId:cur,startSeconds:0});return}try{p.playVideo()}catch(e){}},onStateChange(e){if(e.data===1&&cb.play)cb.play();if(e.data===0&&cb.end)cb.end()},onError(e){if(cb.err)cb.err(err(e.data))}}})}).catch(()=>fail('連不上 YouTube，請確認網路'))};
  return{show,fit,kill,playing(){try{const s=p.getPlayerState();return s===1||s===3}catch(e){return false}},pause(){try{p.pauseVideo()}catch(e){}},play(){try{p.playVideo()}catch(e){}},seek(t){try{p.seekTo(t,true)}catch(e){}},time(){try{return p.getCurrentTime()||0}catch(e){return 0}}}})();
PT.Y=Y;
/* 大家暫停時，歌也停；繼續時原本在放的才接著放 */
PT.holdSong=(S,on)=>{if(on){S._yp=Y.playing();Y.pause();TN.stop();S._ap=!!(S._au&&!S._au.paused);if(S._ap)S._au.pause()}else{if(S._yp)Y.play();if(S._ap&&S._au)S._au.play().catch(()=>{})}};
const ytId=u=>{const m=String(u||'').match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/)||String(u||'').trim().match(/^([\w-]{11})$/);return m?m[1]:''};
const ytSec=u=>{const m=String(u||'').match(/[?&#](?:t|start)=(?:(\d+)m)?(\d+)s?/);return m?(+m[1]||0)*60+ +m[2]:0};

/* ---------- 親友自己加的題目 ----------
   song：歌名｜歌手｜YouTube 連結｜暫停在第幾秒（可省略）；line：台詞｜作品｜角色（可省略）；quiz：題目｜答案｜錯的選項…（可省略） */
const BKIND={song:['歌曲','歌名｜歌手｜YouTube 連結'],line:['台詞','台詞｜作品'],quiz:['問答','題目｜答案｜錯的答案｜錯的答案']};
const parseBank=(kind,text)=>String(text||'').split(/\r?\n/).map(l=>PT.clean(l.trim()).slice(0,300)).filter(Boolean).map(l=>{const f=l.split(/[｜|\t]/).map(x=>x.trim());
  if(kind==='song'){const u=f.find(x=>ytId(x))||'',o=f.filter(x=>x!==u),z=o.find((x,i)=>i>1&&/^\d+$/.test(x));return f[0]&&ytId(u)?{n:o[0],a:o[1]&&!/^\d+$/.test(o[1])?o[1]:'',id:ytId(u),st:ytSec(u),pz:z?+z:0}:null}
  if(kind==='line')return f[0]&&f[1]?{t:f[0],z:'',w:f[1],r:f[2]||'',c:''}:null;
  if(kind==='quiz')return f[0]&&f[1]?{q:f[0],a:f[1],x:f.slice(2).filter(Boolean)}:null;return null}).filter(Boolean);
/* 開場前先抓一次大家的題目，放在記憶體；離開就沒有 */
const BANK={song:[],line:[],quiz:[],at:0,list:[]};
const bankPull=async()=>{try{if(!(window.PERM&&PERM.has('party')))return;const L=await PERM.bank.list();BANK.list=L.map(x=>({id:x.id,kind:x.kind,title:PT.clean(String(x.title||'')),nm:PT.clean(String(x.nm||'')),mine:!!x.mine,by:x.by,n:parseBank(x.kind,x.text).length}));for(const k of['song','line','quiz'])BANK[k]=L.filter(x=>x.kind===k).flatMap(x=>parseBank(k,x.text).map(q=>Object.assign(q,{by:x.by,bn:PT.clean(String(x.nm||''))})));BANK.at=Date.now()}catch(e){}};
Object.assign(PT,{parseBank,BANK,bankPull,BKIND,ytId});
/* 歌詞服務接口：之後選定有授權的服務再接上。get(歌) 回傳 {lines:[…],credit:'…'}，只在那一題的記憶體裡用，出完就丟，不存檔、不快取 */
PT.lyric={get:null};

/* ---------- 選擇題 ---------- */
/* 四個選項：答案加三個不一樣的 */
const four=(a,pool)=>{const o=[a],P=shuf(pool.filter(x=>x&&x!==a).filter((x,i,l)=>l.indexOf(x)===i));for(const x of P){if(o.length>3)break;if(!o.includes(x))o.push(x)}shuf(o);return{op:o,a:o.indexOf(a)}};
const lang=t=>/[\u3040-\u30ff]/.test(t)?2:/[A-Za-z]{3}/.test(t)?1:0;
const yr=w=>PD.WY[w]?`（${PD.WY[w]}）`:'';
const lineQ=(l,pool,want)=>{const T=['w'];if(l.r&&!/[與、]/.test(l.r))T.push('r');if(l.c||/／/.test(l.t))T.push('f','f');let k=want||one(T);
  const A=l.t.split('／').map(x=>x.trim()),Z=l.z?l.z.split('／').map(x=>x.trim()):[],by={by:l.by,bn:l.bn};
  if(k==='f'){const last=x=>{const a=x.t.split('／');return a[a.length-1].trim()},zz=x=>x.z?x.z.split('／').pop().trim():'',P=pool.filter(x=>x.w!==l.w&&lang(last(x))===lang(last(l))),q=four(last(l),P.map(last));if(q.op.length<4)k='w';else return Object.assign({ty:'補上這一句',c:`《${l.w}》${l.c}`,L:A.length>1?A.slice(0,-1).map((t,i)=>[t,Z[i]||'']).concat([['？','']]):[['「　？　」','']],w1:1,sm:q.op.map(o=>{const x=pool.find(y=>last(y)===o);return x?zz(x):''}),inf:`《${l.w}》${yr(l.w)}${l.r?`　${l.r}`:''}`},q,by)}
  if(k==='r'){const q=four(l.r,pool.filter(x=>x.w!==l.w&&x.r&&!/[與、]/.test(x.r)).map(x=>x.r));if(q.op.length===4)return Object.assign({ty:'這句是誰說的',c:l.c,L:A.map((t,i)=>[t,Z[i]||'']),inf:`《${l.w}》${yr(l.w)}${l.r}`},q,by)}
  return Object.assign({ty:'出自哪一部',c:l.c,L:A.map((t,i)=>[t,Z[i]||'']),inf:`《${l.w}》${yr(l.w)}${l.r?`　${l.r}`:''}`},four(l.w,pool.map(x=>x.w)),by)};
const poemQ=(p,all)=>{const k=R();if(p.l.length>2&&k<.72){const i=Math.floor(R()*(p.l.length-1)),a=p.l[i+1],P=shuf(all.filter(x=>x!==p).flatMap(x=>x.l).concat(p.l.filter((x,j)=>j!==i+1&&j!==i))),same=P.filter(x=>x.length===a.length);return Object.assign({ty:'接下一句',c:'',L:(i?[[p.l[i-1],'']]:[]).concat([[p.l[i],''],['？','']]),inf:`${p.a}〈${p.n}〉`},four(a,same.length>5?same:P))}
  const i=Math.floor(R()*Math.max(1,p.l.length-2)),L=p.l.slice(i,i+3).map(x=>[x,'']);return k<.86?Object.assign({ty:'作者是誰',c:'',L,inf:`${p.a}〈${p.n}〉`},four(p.a,all.map(x=>x.a))):Object.assign({ty:'這首叫什麼',c:'',L,inf:`${p.a}〈${p.n}〉`},four(p.n,all.map(x=>x.n)))};
const quizQ=(x,all)=>Object.assign({ty:'問答',c:'',L:[[x.q,'']],inf:x.a,by:x.by,bn:x.bn},x.x.length>2?four(x.a,x.x):four(x.a,x.x.concat(all.map(y=>y.a))));
/* 最近出過的先不出，存最近 160 題 */
const fresh=(k,L,key,n)=>{const h=(load().seen||{})[k]||[],a=shuf(L.filter(x=>!h.includes(key(x)))),b=shuf(L.filter(x=>h.includes(key(x)))),r=a.concat(b).slice(0,n);const all=load().seen||{};all[k]=r.map(key).concat(h).slice(0,Math.min(160,Math.floor(L.length*.7)));save({seen:all});return r};
/* 電影題：港片、國片當主菜，外語片最多一成五。star 是周星馳專場，tv 是電影台專場（全部華語） */
const STAR=['九品芝麻官','唐伯虎點秋香','喜劇之王','食神','功夫','少林足球','國產凌凌漆','齊天大聖東遊記','齊天大聖西遊記','威龍闖天關','鹿鼎記','武狀元蘇乞兒','逃學威龍','破壞之王','賭聖','賭俠','家有囍事'];
const film=(k,n)=>{const Z=PD.movies.filter(x=>!x.z),L=k==='star'?Z.filter(x=>STAR.includes(x.w)):Z,F=PD.movies.filter(x=>x.z),key=x=>x.t.slice(0,14),w=k==='movie'?Math.min(3,Math.floor(n*.15)):0,s=k==='star'?0:Math.ceil((n-w)*.6);
  /* 周星馳佔華語題六成，其他重播片四成 */
  const take=(h,P,m)=>m>0?fresh(h,P,key,m):[];const out=k==='star'?take('ms',L,n):take('ms',Z.filter(x=>STAR.includes(x.w)),s).concat(take('mh',Z.filter(x=>!STAR.includes(x.w)),n-w-s));
  return out.map(l=>lineQ(l,k==='star'?L:Z)).concat(take('mf',F,w).map(l=>lineQ(l,F)))};
const makeLines=(opt,n)=>{const K=opt.src||'mix',use=opt.bank!==0,M=PD.movies,A=PD.anime,P=PD.POEMS,out=[],B=use?BANK:{line:[],quiz:[]};
  const add=(t,m)=>{if(m<1)return;if(t==='movie'||t==='tv'||t==='star')out.push(...film(t,m));if(t==='anime')fresh('an',A,x=>x.t.slice(0,14),m).forEach(l=>out.push(lineQ(l,A)));if(t==='poem')for(let i=0;i<m;i++)out.push(poemQ(one(P),P))};
  const mine=shuf(B.line.map(l=>['l',l]).concat(B.quiz.map(q=>['q',q]))).slice(0,K==='bank'?n:Math.ceil(n*.4));mine.forEach(([t,x])=>out.push(t==='l'?lineQ(x,B.line.concat(M.filter(m=>lang(m.t)===lang(x.t))),B.line.length+M.length>3?0:'w'):quizQ(x,B.quiz)));
  const left=n-out.length;if(K==='mix'){const a=Math.ceil(left*.6),b=Math.ceil((left-a)*.6);add('movie',a);add('anime',b);add('poem',left-a-b)}else add(K==='bank'?'movie':K,left);return shuf(out.filter(q=>q.op.length>1)).slice(0,n)};
const pts=(s,i,ok,l,d)=>{if(!ok){s.st[i]=0;s.gain[i]=0;return}const g=50+Math.round(50*Math.max(0,Math.min(1,l/d)))+Math.min(5,s.st[i])*10;s.st[i]++;s.gain[i]=g;s.sc[i]+=g;s.ok[i]++};
/* 打字聊天：還在作答時，選項、第幾個都不能講，才不會報答案；出題的人只能用現成短句 */
const noAns='作答中不能講選項，公布後再聊',mumQ=v=>v.ph!=='q'?null:v.bl?{only:1,t:'這題是你出的，先用現成短句'}:{t:'作答中可以聊天，不能講選項'};
const hushQ=(s,x)=>{const q=s.Q[s.r];if(s.ph==='q'&&q&&q.op&&(q.op.concat(q.sm||[]).some(o=>CHAT.has(x,o))||/第[一二三四1-4][個题題]?|選[一二三四1-4abcd]|[上下左右中]面?那個/i.test(x)))return noAns};
const fin=(s,X)=>({rank:s.sc.map((v,i)=>({i,sc:v,tx:`${v} 分・對 ${s.ok[i]} 題`})).sort((a,b)=>b.sc-a.sc)});
const uid=(X,i)=>X.seats[i].uid||'';
const block=(s,i,X)=>{const q=s.Q[s.r];return i===s.dj||!!(q&&q.by&&uid(X,i)===q.by)};
const base=X=>({sc:Array(X.n).fill(0),ok:Array(X.n).fill(0),st:Array(X.n).fill(0),gain:Array(X.n).fill(0),r:0,dj:-1});
const ask=(s,X,d)=>{s.ph='q';s.or=[];s.an=Array(X.n).fill(-1);s.gain=Array(X.n).fill(0);s.d=d*1000*(window.__ptfast||1);s.until=X.wait(d*1000)};
/* 公布答案時大家的反應：搶第一、獨得、連勝、斷掉、全倒 */
const SAY={first:['搶第一！','這題我會！','背到爛了！','想都不用想'],only:['只有我會！','你們都沒看電視喔'],hot:n=>one([`連對 ${n} 題！`,`${n} 連勝，誰來擋我`,'今天手氣很好']),cold:['我的連勝啊…','剛剛太得意了'],no:['手滑，真的手滑','我剛剛在吃東西','題目有問題吧','我是故意讓你們的','這部我睡著了','差一點點啦']};
const cheer=(s,X)=>{if(X.n<2)return;const ok=(s.or||[]).filter(i=>s.gain[i]>0),no=(s.or||[]).filter(i=>!s.gain[i]);
  if(!ok.length){X.snd('bad');X.cast({k:'pop',t:'全軍覆沒',d:one(['沒關係，喝口水再來','題目贏了這一回合','這題回去問阿公']),c:'#ff9d8a'});return}
  if(ok.length===X.n&&X.n>2)X.cast({k:'pop',t:'全員答對',d:'根本就是一家人',c:'#9be7a8'});
  const hot=ok.filter(i=>s.st[i]>=3).sort((a,b)=>s.st[b]-s.st[a])[0],f=ok[0];
  X.say(f,ok.length===1&&X.n>2?one(SAY.only):s.st[f]>=3?SAY.hot(s.st[f]):one(SAY.first));if(hot!=null&&hot!==f)X.say(hot,SAY.hot(s.st[hot]));
  const c=no.find(i=>(s.bk||{})[i]>=3),l=c!=null?c:no.length&&R()<.7?one(no):-1;if(l>=0)X.say(l,one(c!=null?SAY.cold:SAY.no))};
const reveal=(s,X,ms)=>{s.ph='show';s.sh=s.until=X.wait(ms);X.snd('win');if(s.or&&s.or.length)cheer(s,X)};
const answer=(s,i,a,X)=>{const q=s.Q[s.r],v=a.v|0;if(s.ph!=='q'||s.an[i]>=0||block(s,i,X)||v<0||v>=q.op.length)return false;s.an[i]=v;s.or.push(i);s.bk=s.bk||{};s.bk[i]=s.st[i];pts(s,i,v===q.a,s.until-X.now(),s.d);if(s.hum&&v===q.a)s.sc[s.dj]+=25};
const allIn=(s,X)=>X.seats.every((q,i)=>s.an[i]>=0||block(s,i,X)||q.off);
const botAns=(s,i,X)=>{const q=s.Q[s.r];return{k:'ans',v:R()<[.3,.52,.74][X.lv(i)]?q.a:rng2(0,q.op.length-1)}};
const opts=(v,q)=>`<div class="op${q.w1||q.op.some(o=>o.length>13)?' w1':''}">${q.op.map((o,k)=>{const c=v.ph==='show'?k===q.a?'ok':k===v.my?'no':'dim':k===v.my?'me':v.my>=0?'dim':'';return`<button data-a="ans" data-v="${k}" class="${c}"${v.ph==='q'&&v.my<0&&!v.bl?'':' disabled'}>${o}${q.sm&&q.sm[k]?`<small>${q.sm[k]}</small>`:''}</button>`}).join('')}</div>`;
const stripQ=v=>strip(v,i=>({c:v.ph==='show'?v.gain[i]>0?'ok':v.did[i]?'no':'':i===v.dj?'on':'',em:v.ph==='show'?v.gain[i]>0?`+${v.gain[i]}`:null:v.did[i]?'✓':null,sub:i===v.dj?v.hum?'哼歌':'放歌':v.sc[i]}));

/* 換你演：每 4 題插一段，輪流把剛剛那句演出來，其他人給掌聲。不用懂電影，長輩小孩都能拿分 */
const STY=['用嬰兒的聲音','用新聞主播的語氣','像在罵小孩','像在菜市場叫賣','用機器人的聲音','像剛睡醒','像在跟偶像告白','用氣音，像在講祕密','像中了頭獎','用阿公阿嬤的語氣','一邊打噴嚏一邊說','用唱的','用最慢的速度','像在哭又像在笑','配上一個誇張的動作','用你最帥的樣子'];
const CLAP=[['笑死',3],['有像',2],['再練練',1]];
const real=(X,i)=>!X.seats[i].bot&&!X.seats[i].off;
const goAct=(s,X)=>{const P=X.seats.map((_,i)=>i).filter(i=>real(X,i));if(!X.online||X.opt.act===0||P.length<2)return false;s.ac=s.ac||Array(X.n).fill(0);const m=Math.min(...P.map(i=>s.ac[i])),L=P.filter(i=>s.ac[i]===m),q=s.Q[s.r];s.pf=L.sort((a,b)=>s.sc[a]-s.sc[b])[0];s.ac[s.pf]++;
  /* 外文句子演中文版；問答題沒有台詞，改抽一句華語電影 */
  const t=q.ty==='問答'?one(PD.movies.filter(x=>!x.z)).t.replace(/／/g,'　'):q.ty==='補上這一句'||q.ty==='接下一句'?(q.sm&&q.sm[q.a])||q.op[q.a]:q.L.map(l=>l[1]||l[0]).join('　');s.at={t,s:one(STY)};s.ph='act';s.vt=Array(X.n).fill(0);s.gain=Array(X.n).fill(0);s.an=Array(X.n).fill(-1);s.d=45000*(window.__ptfast||1);s.until=X.wait(45000);X.say(s.pf,'換我演！');return true};
const endAct=(s,X)=>{const V=s.vt.filter(Boolean),a=V.length?V.reduce((x,y)=>x+y,0)/V.length:0,g=Math.round(a*30);s.gain[s.pf]=g;s.sc[s.pf]+=g;s.ph='clap';s.until=X.wait(2800);X.snd(a>=2?'win':'coin');X.cast({k:'pop',t:a>2.5?'影帝等級':a>=1.8?'有兩下子':a?'精神可嘉':'大家看傻了',d:`${X.nm(s.pf)} +${g}`,c:'#ffd166'})};
const nextL=(s,X)=>{if(s.r+1>=s.Q.length)s.over=fin(s,X);else{s.r++;ask(s,X,20)}};
def('pline',{min:1,max:12,fill:4,plain:1,tl:0,keep:1,seat:0,tip:'先看情境再看台詞，越快答對分數越高',
  init(X){const s=base(X);s.Q=makeLines(X.opt,X.opt.rd||12);ask(s,X,X.online?30:20);return s},
  wait:(s,X)=>s.ph==='q'?X.seats.map((_,i)=>i).filter(i=>s.an[i]<0&&!block(s,i,X)):[],
  think:()=>2500+R()*11000,bot:botAns,mum:mumQ,hush:(s,i,x)=>hushQ(s,x),
  act(s,i,a,X){if(a.k==='clap'){if(s.ph!=='act'||i===s.pf||s.vt[i]||![1,2,3].includes(a.v|0))return false;s.vt[i]=a.v|0;X.say(i,CLAP.find(c=>c[1]===s.vt[i])[0]);return}if(a.k==='pass'){if(s.ph!=='act'||i!==s.pf)return false;X.say(i,'我害羞，下次');nextL(s,X);return}return a.k==='ans'?answer(s,i,a,X):false},
  tick(s,X,t){if(s.over)return;if(s.ph==='q'&&(t>=s.until||allIn(s,X))){reveal(s,X,X.opt.slow?7000:4200);return true}if(s.ph==='show'&&t>=s.until){if((s.r+1)%4||!goAct(s,X))nextL(s,X);return true}if(s.ph==='act'){if(X.seats[s.pf].off){nextL(s,X);return true}if(t>=s.until||X.seats.every((_,i)=>i===s.pf||s.vt[i]||!real(X,i))){endAct(s,X);return true}}if(s.ph==='clap'&&t>=s.until){nextL(s,X);return true}},
  view(s,i,X){if(s.ph==='act'||s.ph==='clap')return{ph:s.ph,r:s.r,n:s.Q.length,pf:s.pf,at:s.at,my:s.vt[i],did:s.vt.map(x=>x?1:0),gain:s.gain,sc:s.sc,l:s.ph==='act'?Math.max(0,s.until-X.now()):0,d:s.d};const q=s.Q[s.r],sh=s.ph==='show';return{ph:s.ph,r:s.r,n:s.Q.length,q:{ty:q.ty,c:q.c,L:q.L,op:q.op,sm:q.sm,w1:q.w1,bn:q.bn,a:sh?q.a:-1,inf:sh?q.inf:''},my:s.an[i],did:s.an.map(x=>x>=0?1:0),gain:sh?s.gain:s.gain.map(()=>0),sc:s.sc,dj:-1,bl:block(s,i,X)?1:0,l:Math.max(0,s.until-X.now()),d:s.d}},
  paint(v){if(v.at){const me=v.pf===v.me,D=nm(v.pf),on=v.ph==='act';return{mid:`<div class="pg">${head(v,'換你演')}${strip(v,i=>({c:i===v.pf?'on':'',em:on?v.did[i]?'✓':null:v.gain[i]?`+${v.gain[i]}`:null,sub:v.sc[i]}))}<div class="qs"><div class="c">${me?'站起來，把這句演給大家看':`看 ${D} 表演`}</div><div class="t">${v.at.t}</div><div class="k">${v.at.s}</div></div>${on?bar(v.l,v.d):'<div class="pgt"></div>'}<div class="row">${!on?'':me?btn('pass','我害羞，跳過'):CLAP.map(([t,n])=>`<button class="bt${n===3?' g':''}" data-a="clap" data-v="${n}"${v.my?' disabled':''}>${t}</button>`).join('')}</div></div>`}}
    const q=v.q,long=q.L.reduce((a,l)=>a+l[0].length,0)>46;return{mid:`<div class="pg">${head(v,q.ty)}${stripQ(v)}<div class="qs">${q.c?`<div class="c">${q.c}</div>`:''}${q.L.map(([t,z])=>`<div class="t${long?' l':''}">${t}</div>${z?`<div class="z">${z}</div>`:''}`).join('')}${q.bn?`<div class="sp">${q.bn} 出的題目</div>`:''}${v.bl?'<div class="k">這題是你出的，這次換大家答</div>':v.ph==='show'?`<div class="k">${q.inf}</div>`:''}</div>${v.ph==='q'?bar(v.l,v.d):'<div class="pgt"></div>'}${opts(v,q)}</div>`}}});

/* ---------- 猜歌大會 ---------- */
const songPool=opt=>{let L=PD.songs();const c=opt.cat;if(c&&c!=='all')L=L.filter(x=>x.c===c);return L};
const makeSongs=(X,n)=>{const o=X.opt,m=o.src||'tune';
  if(m==='tune'){const T=PD.TUNES.map((t,i)=>i);return fresh('tn',T,x=>x,n).map(i=>Object.assign({tn:i,inf:PD.TUNES[i].h},four(PD.TUNES[i].n,PD.TUNES.map(t=>t.n))))}
  if(m==='own')return Array.from({length:n},()=>({}));
  const L=songPool(o),B=o.bank===0?[]:BANK.song,all=L.concat(B),pick=shuf(B).slice(0,Math.ceil(n*.4)).concat(fresh('sg',L,x=>x.id,n*2)),key=x=>`${x.n}`;
  /* 多準備幾題，播不出來的直接換下一首 */
  return shuf(pick.slice(0,n*2)).map(x=>{const f=four(key(x),all.filter(y=>!x.c||!y.c||y.c===x.c).length>5?all.filter(y=>!x.c||!y.c||y.c===x.c).map(key):all.map(key));return Object.assign({id:x.id,n:x.n,ar:x.a,y:x.y,st:x.st||0,pz:x.pz||0,by:x.by,bn:x.bn,inf:[x.a,x.y].filter(Boolean).join('・'),h:x.h||''},f)})};
const nextDj=(s,X)=>{const m=s.m;if(m==='tune'){s.dj=-1;return}if(m!=='hum'&&X.opt.dj===1){s.dj=Math.max(0,X.seats.findIndex(q=>q.id===1));return}for(let k=0;k<X.n;k++){s.dj=(s.dj+1)%X.n;if(!X.seats[s.dj].bot&&!X.seats[s.dj].off)return}};
const beginS=(s,X)=>{s.an=Array(X.n).fill(-1);s.gain=Array(X.n).fill(0);s.bz=[];s.wr=[];s.jd=0;const m=s.m;if(m==='tune')ask(s,X,22);else if(m==='hum'){ask(s,X,45)}else if(m==='own'){s.ph='buzz';s.until=0}else{s.ph='load';s.until=0}};
const nextS=(s,X)=>{if(s.done>=s.n){s.over=fin(s,X);return}s.r++;if(!s.Q[s.r]){s.over=fin(s,X);return}nextDj(s,X);beginS(s,X)};
def('psong',{hold:(S,on)=>PT.holdSong(S,on),min:1,max:12,fill:4,plain:1,tl:0,keep:1,seat:0,tip:'前三秒就敢按，分數最高',
  init(X){const s=base(X),n=X.opt.rd||8;s.m=X.opt.src||'tune';if(!X.online&&s.m!=='tune')s.m='tune';s.hum=s.m==='hum'?1:0;s.Q=makeSongs(Object.assign({},X,{opt:Object.assign({},X.opt,{src:s.m})}),n);s.n=Math.min(n,s.Q.length);s.done=0;s.pz=(load().pz)||{};nextDj(s,X);beginS(s,X);return s},
  wait:(s,X)=>s.ph==='q'?X.seats.map((_,i)=>i).filter(i=>s.an[i]<0&&!block(s,i,X)):[],
  think:()=>2500+R()*13000,bot:botAns,
  mum:v=>v.dj===v.me&&v.ph!=='show'&&v.m!=='own'?{only:1,t:'你知道答案，先用現成短句，公布後就能打字'}:mumQ(v),
  hush(s,i,x){const q=s.Q[s.r];if(i===s.dj&&s.ph!=='show'&&q&&q.n&&CHAT.has(x,q.n))return'這句跟歌名太像了';return hushQ(s,x)},
  act(s,i,a,X){const q=s.Q[s.r],dj=i===s.dj;
    if(a.k==='ans')return answer(s,i,a,X);
    if(a.k==='buzz'){if(s.ph!=='buzz'||dj||block(s,i,X)||s.bz.includes(i)||s.wr.includes(i))return false;s.bz.push(i);if(s.bz.length===1){X.snd('coin');X.say(i,'我來！')}return}
    if(!dj&&!(X.seats[i].id===1&&a.k==='skip'))return false;
    if(a.k==='on'){if(s.ph!=='load')return false;if(s.m==='yt')ask(s,X,30);else{s.ph='sing'}return}
    if(a.k==='skip'){if(s.ph==='show')return false;X.cast({k:'pop',t:'換一首',d:a.t?PT.clean(String(a.t)).slice(0,30):'',c:'#9cc8ff'});s.r++;if(!s.Q[s.r])s.over=fin(s,X);else beginS(s,X);return}
    if(a.k==='hold'){if(s.ph!=='sing')return false;s.ph='buzz';if(a.v>5&&a.m){s.pz[q.id]=Math.round(a.v);save({pz:s.pz})}return}
    if(a.k==='rest'){if(s.ph!=='buzz'||s.m!=='sing')return false;s.ph='check';return}
    if(a.k==='good'){if(!(s.ph==='check'||s.ph==='buzz'&&s.m==='own')||!s.bz.length)return false;const w=s.bz[0],g=s.m==='sing'?150:100;s.gain[w]=g;s.sc[w]+=g;s.ok[w]++;s.done++;reveal(s,X,4500);return}
    if(a.k==='bad'){if(!s.bz.length)return false;const w=s.bz.shift();s.wr.push(w);s.sc[w]=Math.max(0,s.sc[w]-30);X.say(w,'可惜');X.snd('bad');if(s.ph==='check'){s.done++;reveal(s,X,4000)}return}
    if(a.k==='none'){if(s.ph!=='buzz'&&s.ph!=='check')return false;s.done++;reveal(s,X,3500);return}
    return false},
  tick(s,X,t){if(s.over)return;if(s.dj>=0&&X.seats[s.dj].off&&s.ph!=='show'){nextDj(s,X);beginS(s,X);return true}if(s.ph==='q'&&(t>=s.until||allIn(s,X))){s.done++;reveal(s,X,s.m==='yt'?8000:4500);return true}if(s.ph==='show'&&t>=s.until){nextS(s,X);return true}},
  view(s,i,X){const q=s.Q[s.r]||s.Q[s.Q.length-1]||{},sh=s.ph==='show',dj=i===s.dj,see=sh||dj,ch=s.m!=='own'&&s.m!=='sing';return{m:s.m,ph:s.ph,r:s.done-(sh?1:0),n:s.n,k:s.r,dj:s.dj,hum:s.hum,q:{op:ch&&!(dj&&!sh)?q.op:[],a:sh?q.a:-1,inf:sh?q.inf:'',tn:q.tn,bn:q.bn,n:see?q.tn==null?q.n:sh?PD.TUNES[q.tn].n:'':'',ar:see?q.ar:'',h:see?q.h:'',id:dj&&(s.m==='yt'||s.m==='sing')?q.id:'',st:dj?q.st:0,pz:dj?s.pz[q.id]||q.pz||0:0},bz:s.bz,wr:s.wr,my:s.an[i],did:s.an.map(x=>x>=0?1:0),gain:sh?s.gain:s.gain.map(()=>0),sc:s.sc,bl:block(s,i,X)?1:0,l:s.ph==='q'?Math.max(0,s.until-X.now()):0,d:s.d}},
  paint(v,S){const q=v.q,dj=v.dj===v.me,D=v.dj>=0?nm(v.dj):'',TT={tune:'聽旋律猜歌',yt:'YouTube 猜歌',sing:'歌詞接唱',own:'自己放音樂',hum:'哼歌猜歌'}[v.m],sh=v.ph==='show',eq='<div class="eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';let b='',o='';
    const who=v.bz.length?nm(v.bz[0]):'',ans=`<div class="t">${q.n||''}</div><div class="k">${q.inf||q.ar||''}</div>`;
    if(v.m==='tune'){b=sh?ans:`${eq}<div class="sp">${S.mode==='net'&&!S.host&&!S.ui.snd?'聲音從房主的手機放出來':'這首歌叫什麼名字？'}</div>`;o=(sh?'':`<div class="row">${btn('_play','再聽一次')}</div>`)+bar(v.l,v.d)+opts(v,q)}
    else if(v.m==='hum'){b=dj&&!sh?`<div class="sp">把這首歌哼給大家聽，不能唱出歌詞裡的歌名</div><div class="t">${q.n}</div><div class="k">${q.ar||''}</div>${q.h?`<div class="c">${q.h}</div>`:''}`:sh?ans:`<div class="t">聽 ${D} 哼歌</div><div class="sp">越快答對分數越高</div>`;o=bar(v.l,v.d)+(dj?sh?'':`<div class="row">${btn('skip','不會這首，換一首')}</div>`:opts(v,q))}
    else if(dj&&(v.m==='yt'||v.m==='sing')){/* 放歌的手機：播放器在最上面，完整露出來 */
      b=`<div class="yth"></div>`+(v.ph==='load'?`<div class="t">按影片上的播放鍵</div><div class="sp">${v.m==='yt'?'畫面會出現歌名，別讓大家看到。真的有聲音了才開始計時':'把手機轉給大家看，或投影到電視'}</div>`:v.ph==='q'?`<div class="t">大家正在猜</div><div class="sp">${v.did.filter(Boolean).length} 個人答了</div>`:v.ph==='sing'?`<div class="t">${q.n}</div><div class="sp">${q.pz?'會自動停在記住的地方，也可以自己按停':'唱到一句的結尾就按停，下次會記得停在這裡'}</div>`:v.ph==='buzz'?`<div class="t">${who?`${who} 先唱`:'等大家搶唱下一句'}</div><div class="sp">唱完再繼續播，看影片對答案</div>`:v.ph==='check'?`<div class="t">${who||'沒有人'} 唱對了嗎？</div>`:ans);
      o=v.ph==='load'||v.ph==='q'?`<div class="row">${btn('skip','播不出來，換一首')}</div>`:v.ph==='sing'?`<div class="row">${btn('skip','換一首')}${btn('_hold','停在這裡，大家接',{c:'g'})}</div>`:v.ph==='buzz'?`<div class="row">${btn('none','沒人會，公布')}${btn('_rest','繼續播，對答案',{c:'g',off:!v.bz.length})}</div>`:v.ph==='check'?`<div class="row">${btn('bad','不對',{c:'r',off:!v.bz.length})}${btn('good','唱對了',{c:'g',off:!v.bz.length})}</div>`:''}
    else if(dj){b=`<div class="t">${v.bz.length?`${who} 搶到了`:'放一首歌給大家猜'}</div><div class="sp">${v.bz.length?'聽他的答案，判對或不對':'用你平常的音樂 App 或電視放都可以，也可以選手機裡的歌曲檔'}</div>${v.bz.length>1?`<div class="sp">後面還有 ${v.bz.slice(1).map(nm).join('、')}</div>`:''}<label class="bt" style="display:grid;place-items:center;flex:none;width:100%;max-width:300px">選手機裡的歌曲<input class="fl" type="file" accept="audio/*" multiple style="position:absolute;width:1px;height:1px;opacity:0"></label><div class="flp"></div>`;o=sh?'':`<div class="row">${btn('none','公布，換下一首')}${v.bz.length?btn('bad','不對',{c:'r'})+btn('good','答對',{c:'g'}):''}</div>`}
    else if(v.m==='yt'){b=sh?ans+(q.h?`<div class="c">${q.h}</div>`:''):v.ph==='load'?`<div class="t">${D} 正在準備歌曲</div><div class="sp">聽到音樂就開始</div>`:v.bl?'<div class="k">這首是你加的，這次換大家猜</div>':eq;o=bar(v.l,v.d)+(v.ph==='load'?'':opts(v,q))}
    else{const can=v.ph==='buzz'&&!v.bz.includes(v.me)&&!v.wr.includes(v.me)&&!v.bl;b=sh?(q.n?ans:`<div class="t">${v.gain.some(g=>g>0)?`${nm(v.gain.findIndex(g=>g>0))} 答對了`:'這題沒人答對'}</div>`):v.ph==='load'||v.ph==='sing'?`<div class="t">看 ${D} 的畫面</div>${eq}<div class="sp">音樂停了就搶著唱下一句</div>`:v.ph==='check'?`<div class="t">${who||'沒有人'} 唱對了嗎？</div><div class="sp">看影片上的歌詞對答案</div>`:`<button class="bz" data-a="buzz"${can?'':' disabled'}>${v.bz.includes(v.me)?`第 ${v.bz.indexOf(v.me)+1} 個`:v.wr.includes(v.me)?'答錯了':v.m==='sing'?'我會唱':'我知道'}</button><div class="sp">${who?`${who} 先${v.m==='sing'?'唱':'說'}`:v.bl?'這首是你加的，換大家猜':'搶到的人直接說出來'}</div>`}
    if(q.bn&&!sh&&v.m!=='own')b+=`<div class="sp">${q.bn} 出的題目</div>`;
    return{mid:`<div class="pg">${head(v,TT)}${stripQ(v)}<div class="qs"${b.includes('yth')?' style="justify-content:flex-start"':''}>${b}</div>${o}</div>`}},
  after(v,S,root){const dj=v.dj===v.me&&!v.over,q=v.q;
    if(v.m==='tune'){const key=v.k+v.ph;if(S._tk!==key){S._tk=key;if(v.ph==='q'&&(S.mode!=='net'||S.host||S.ui.snd))TN.play(PD.TUNES[q.tn],()=>{if(PT.S===S&&S.v.ph==='q'&&S.v.k===v.k)TN.play(PD.TUNES[q.tn])});if(v.ph!=='q')TN.stop()}}
    if((v.m==='yt'||v.m==='sing')&&dj&&q.id){const k=v.k;Y.show(root,q.id,q.st||(v.m==='yt'&&!q.st?30+(k*17)%35:q.pz?Math.max(0,q.pz-22):25),{play(){if(PT.S===S&&S.v.ph==='load'&&S.v.k===k)S.send({k:'on'})},err(t){if(PT.S===S&&S.v.k===k&&S.v.ph!=='show')S.send({k:'skip',t})}});
      clearInterval(S._pw);if(v.ph==='sing'&&q.pz)S._pw=setInterval(()=>{if(PT.S!==S||S.v.ph!=='sing'||S.v.k!==k){clearInterval(S._pw);return}if(Y.time()>=q.pz){clearInterval(S._pw);Y.pause();S.send({k:'hold',v:q.pz})}},120)}
    else if(!dj||v.over)Y.kill();else Y.fit(root);
    if(v.m==='own'&&dj){const f=root.querySelector('.fl');if(f&&!f._b){f._b=1;f.onchange=()=>{S._fl=[...f.files].slice(0,60);S._fi=0;files(S,root)}}files(S,root)}else if(S._au){S._au.pause();S._au=null}},
  on:{_play(S){const v=S.v;if(S.mode==='net'&&!S.host)S.ui.snd=1;if(v.q.tn!=null)TN.play(PD.TUNES[v.q.tn]);S.redraw()},
    _hold(S){const t=Y.time();Y.pause();S.send({k:'hold',v:t,m:1})},_rest(S){Y.play();S.send({k:'rest'})}}});
/* 手機裡的歌曲檔：只在這支手機播放，不上傳、不傳給別人 */
const files=(S,root)=>{const b=root.querySelector('.flp');if(!b||!S._fl||!S._fl.length)return;if(!S._au){S._au=new Audio();S._au.controls=true;S._au.style.cssText='width:100%;max-width:300px';const go=()=>{if(S._ur)URL.revokeObjectURL(S._ur);S._ur=URL.createObjectURL(S._fl[S._fi]);S._au.src=S._ur;S._au.play().catch(()=>{})};S._go=go;go()}if(b.firstChild!==S._au)b.appendChild(S._au);if(S._fk!==S.v.k){if(S._fk!=null){S._fi=(S._fi+1)%S._fl.length;S._go()}S._fk=S.v.k}};
/* 離開畫面就停音樂、收掉播放器 */
setInterval(()=>{const S=PT.S;if(!S||!['psong','psing'].includes(S.gid)||!S.root||!S.root.isConnected){TN.stop();Y.kill();if(S&&S._au)S._au.pause()}},700);
})();
