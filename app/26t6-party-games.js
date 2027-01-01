/* ===== 家庭聚會・同樂類：你畫我猜、誰是臥底、比手畫腳、賓果、終極密碼、傳炸彈 ===== */
(()=>{const {def,shuf,pickN,one,rng2,nm,btn,load}=PT,{strip,bar}=PT.GK,R=Math.random;
document.body.insertAdjacentHTML('beforeend',`<style>
.pty .dw{position:relative;width:100%;flex:1;min-height:120px}
.pty .dcv{position:absolute;z-index:3;border-radius:16px;touch-action:none;background:#fffdf6;-webkit-touch-callout:none}
.pty .vt.dvt{grid-template-columns:repeat(3,1fr);max-height:100px;overflow-y:auto;touch-action:pan-y;flex:none}.pty .vt.dvt button{min-height:46px;gap:6px;font-size:13px;padding:5px 6px}.pty .vt.dvt i{width:28px;height:28px}
@media (orientation:landscape) and (max-height:500px){.pty .pg.dr{display:grid;grid-template-columns:minmax(0,1fr) 270px;grid-template-rows:auto auto auto minmax(0,1fr);column-gap:12px}.pty .pg.dr>*{grid-column:2;min-width:0}.pty .pg.dr>.hd,.pty .pg.dr>.stp{display:none}.pty .pg.dr>.dw{grid-column:1;grid-row:1/span 4;min-height:0;height:100%}.pty .pg.dr .pal{flex-wrap:wrap}.pty .pg.dr .vt.dvt{grid-template-columns:1fr 1fr;max-height:100%;align-content:start}}
.pty .pal{display:flex;gap:7px;justify-content:center;align-items:center}.pty .pal button{width:34px;height:44px;border:0;background:none;padding:5px 0}.pty .pal i{display:block;width:32px;height:32px;margin:auto;border-radius:50%;box-shadow:inset 0 0 0 2px #ffffff3a}.pty .pal .on i{box-shadow:0 0 0 3px #ffd166}.pty .pal .tx{width:auto;white-space:nowrap;padding:0 8px;border-radius:12px;background:#26314f;color:#f2f4fb;font:700 14px inherit;font-family:inherit}
.pty .wh{font-size:21px;font-weight:900;letter-spacing:5px;text-align:center;color:#ffe2a0}
.pty .gs{display:flex;gap:8px}.pty .gs input{flex:1;min-width:0}.pty .gs .bt{flex:none;width:92px}
.pty .bgw{font-size:44px;font-weight:900;line-height:1.25;color:#f2f4fb;overflow-wrap:anywhere}
.pty .b25{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:min(100%,46vh,calc(100vh - 424px),372px);margin:0 auto}.pty .b25 button{aspect-ratio:1;min-width:0;min-height:0;border:0;border-radius:12px;background:#26314f;color:#f2f4fb;font:800 21px inherit;font-family:inherit;padding:0}.pty .b25 .on{background:#c8404c}.pty .b25 .ln{background:#ffd166;color:#3a2600}.pty .b25 button.lt{outline:3px solid #fff}
.pty .ltr{display:flex;gap:7px;justify-content:center}.pty .ltr i{width:40px;height:40px;border-radius:50%;background:#26314f;color:#6c7699;display:grid;place-items:center;font:900 19px inherit;font-family:inherit;font-style:normal}.pty .ltr i.on{background:#ffd166;color:#3a2600}
.pty .rg{position:relative;width:100%;height:56px;border-radius:16px;background:#26314f;overflow:hidden}.pty .rg i{position:absolute;top:0;bottom:0;background:#2a8a5c;transition:left .35s,right .35s}.pty .rg b{position:absolute;top:0;line-height:56px;font-size:24px;padding:0 12px;transition:left .35s,right .35s}
.pty .kp{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.pty .kp button{min-height:50px;border:0;border-radius:13px;background:#26314f;color:#f2f4fb;font:800 21px inherit;font-family:inherit}.pty .kp .g{background:#ffd166;color:#3a2600;font-size:17px}
.pty .bmb{width:150px;height:150px;animation:pbm .5s infinite alternate ease-in-out}@keyframes pbm{to{transform:scale(1.08) rotate(3deg)}}
.pty .pun{background:#1b2239;border-radius:18px;padding:16px;font-size:19px;font-weight:800;line-height:1.5;color:#ffe2a0;width:100%}
.pty .vt{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pty .vt button{display:flex;align-items:center;gap:9px;min-height:56px;border:0;border-radius:15px;background:#26314f;color:#f2f4fb;font:700 16px inherit;font-family:inherit;padding:6px 10px;text-align:left;min-width:0}.pty .vt i{width:36px;height:36px;border-radius:50%;background:#3a4568 center/cover;flex:none}.pty .vt button.me{box-shadow:inset 0 0 0 2px #ffd166}
@media (prefers-reduced-motion:reduce){.pty .bmb{animation:none}}
@media (max-height:700px){.pty .bmb{width:110px;height:110px}.pty .kp button{min-height:44px}.pty .bgw{font-size:36px}}
</style>`);
const hd=(a,t)=>`<div class="hd"><b>${a}</b>${t?`<span>${t}</span>`:''}</div>`,rank=(s,f)=>({rank:s.sc.map((v,i)=>({i,sc:v,tx:f?f(v,i):`${v} 分`})).sort((a,b)=>b.sc-a.sc)}),qs=(h,x='')=>`<div class="qs"${x}>${h}</div>`,pg=(h,c='')=>({mid:`<div class="pg${c}">${h}</div>`});
/* 詞庫：內建分類＋自己加的 */
const own=()=>String(load().words||'').split(/[\n,，、\s]+/).map(x=>PT.clean(x).slice(0,12)).filter(Boolean);
const words=c=>{const W=PD.WORDS,a=c==='own'?own():c&&W[c]?W[c].split(' '):Object.values(W).flatMap(x=>x.split(' ')).concat(own());return a.length>5?a:a.concat(Object.values(W).flatMap(x=>x.split(' ')))};
const live=(X,i)=>!X.seats[i].off;

/* ---------- 你畫我猜 ----------
   筆畫存成「顏色,粗細,x,y,x,y…」，座標 0～999；畫的人每 90 毫秒送一次，主機轉給大家 */
const COL=['#1d2233','#e0453a','#f0a020','#2f9e58','#2f74d8','#8a5a3a','#fffdf6'],norm=t=>String(t||'').toLowerCase().replace(/[\s，。！？,.!?「」]/g,'').replace(/臺/g,'台');
const newDraw=(s,X)=>{s.ph='pick';s.ch=pickN(words(X.opt.cat).filter(w=>!s.used.includes(w)),3);if(s.ch.length<3)s.ch=pickN(words(X.opt.cat),3);s.ink=[];s.w='';s.hit=[];s.until=X.wait(20000)};
const startDraw=(s,X,w)=>{s.w=w;s.used.push(w);s.ph='go';s.d=(X.opt.sec||80)*1000*PT.fast();s.until=X.wait((X.opt.sec||80)*1000);s.gain=Array(X.n).fill(0)};
const endDraw=(s,X)=>{s.ph='show';s.until=X.wait(5000);if(s.hit.length){const g=30+Math.min(70,s.hit.length*25);s.gain[s.dr]=g;s.sc[s.dr]+=g}X.snd(s.hit.length?'win':'bad')};
const nextDraw=(s,X)=>{for(;;){s.k++;if(s.k>=s.N){s.over=rank(s);return}s.dr=s.k%X.n;if(live(X,s.dr))break}newDraw(s,X)};
def('pdraw',{min:2,max:10,fill:4,plain:1,tl:0,keep:1,noFill:1,openHand:0,tip:'先畫大概的外型，再補細節',
  init(X){const s={sc:Array(X.n).fill(0),gain:Array(X.n).fill(0),k:-1,N:X.n*(X.opt.rd||2),used:[]};nextDraw(s,X);return s},
  wait:s=>s.ph==='pick'?[s.dr]:[],
  act(s,i,a,X){
    if(a.k==='pick'){if(s.ph!=='pick'||i!==s.dr||!s.ch[a.v|0])return false;startDraw(s,X,s.ch[a.v|0]);return}
    if(a.k==='ink'){if(s.ph!=='go'||i!==s.dr||typeof a.p!=='string'||a.p.length>4000||!/^[\d,;]*$/.test(a.p))return false;if(s.ink.length<900)s.ink.push(a.p);X.seats.forEach((_,j)=>{if(j!==i)X.cast({k:'ink',p:a.p},j)});return false}
    if(a.k==='undo'||a.k==='wipe'){if(s.ph!=='go'||i!==s.dr)return false;if(a.k==='wipe')s.ink=[];X.seats.forEach((_,j)=>{if(j!==i)X.cast({k:'ink0'},j)});return}
    if(a.k==='say'){if(s.ph!=='go'||i===s.dr||s.hit.includes(i))return false;const t=PT.clean(String(a.t||'')).trim().slice(0,16);if(!t)return false;if(norm(t)===norm(s.w)){const l=Math.max(0,s.until-X.now())/s.d;s.hit.push(i);const g=40+Math.round(60*l)+(s.hit.length===1?20:0);s.gain[i]=g;s.sc[i]+=g;X.say(i,'猜中了！');X.snd('coin');if(X.seats.every((_,j)=>j===s.dr||s.hit.includes(j)||!live(X,j)))endDraw(s,X);return}X.say(i,t);if(X.online&&window.CHAT)CHAT.note(X.seats[i].id,t);const w=norm(s.w),q=norm(t);if([...q].filter(c=>w.includes(c)).length>=Math.max(1,w.length-1)&&w.length>1)X.cast({k:'err',t:'很接近了！'},i);return}
    if(a.k==='won'){/* 一支手機：大家用喊的，畫的人點誰猜中 */if(X.online||s.ph!=='go'||a.v===s.dr||!X.seats[a.v])return false;s.hit=[a.v|0];const g=40+Math.round(60*Math.max(0,s.until-X.now())/s.d);s.gain[a.v]=g;s.sc[a.v]+=g;endDraw(s,X);return}
    if(a.k==='give'){if(s.ph!=='go'||i!==s.dr)return false;endDraw(s,X);return}
    return false},
  tick(s,X,t){if(s.over)return;if(!live(X,s.dr)&&s.ph!=='show'){nextDraw(s,X);return true}if(t>=s.until){if(s.ph==='pick')startDraw(s,X,one(s.ch));else if(s.ph==='go')endDraw(s,X);else nextDraw(s,X);return true}},
  bot:null,
  /* 打字聊天：畫的人只能用現成短句；猜中的人只跟知道答案的人聊；還沒猜中的人打中答案就算猜中，別人看不到答案 */
  mum:v=>v.ph==='show'?null:v.dr===v.me?{only:1,t:'你在畫畫，先用現成短句，公布後就能打字'}:v.ph==='go'?{t:v.hit.includes(v.me)?'你猜中了，打的字只有畫的人和猜中的人看得到':'打中答案就算猜中'}:null,
  hush(s,i,x,X,pre){if(s.ph==='show'||i<0)return;if(i===s.dr)return(s.ph==='pick'?s.ch:[s.w]).some(w=>CHAT.has(x,w))?'這句跟答案太像了':undefined;if(s.ph!=='go')return;
    const k=CHAT.has(x,s.w),to=[s.dr,...s.hit];if(s.hit.includes(i))return pre&&!k?undefined:{to};if(!k)return;const a=CHAT.nz(x),w=CHAT.nz(s.w);if(a.includes(w))return a.length<=w.length+4?{act:{k:'say',t:s.w}}:{to};return{act:{k:'say',t:x}}},
  view(s,i,X){const me=i===s.dr,lf=(s.until-X.now())/(s.d||1);return{ph:s.ph,k:s.k,N:s.N,dr:s.dr,ch:me?s.ch:[],wd:me||s.ph==='show'||s.hit.includes(i)?s.w:'',len:[...s.w].length,sc:s.sc,gain:s.ph==='show'?s.gain:s.gain.map(()=>0),hit:s.hit,l:s.ph==='go'?Math.max(0,s.until-X.now()):0,d:s.d,on:X.online?1:0,hint:s.ph==='go'&&lf<.4&&s.w?[...s.w][0]:''}},
  paint(v,S){const me=v.dr===v.me,sh=v.ph==='show',D=nm(v.dr),bl=[...Array(v.len)].map((_,j)=>j===0&&v.hint?v.hint:'＿').join(''),U=S.ui;
    const st=strip(v,i=>({c:i===v.dr?'on':v.hit.includes(i)?'ok':'',sub:v.sc[i],em:sh&&v.gain[i]?`+${v.gain[i]}`:v.hit.includes(i)?'✓':null}));
    if(v.ph==='pick')return pg(hd(`第 ${v.k+1}／${v.N} 張`)+st+(me?qs('<div class="t">選一個來畫</div>')+`<div class="op w1">${v.ch.map((w,j)=>`<button data-a="pick" data-v="${j}" style="text-align:center;font-size:19px">${w}</button>`).join('')}</div>`:qs(`<div class="t">${D} 在選題目</div>`)));
    return pg(hd(`第 ${v.k+1}／${v.N} 張`,me?v.wd:`${D} 在畫`)+st+`<div class="wh">${v.wd||bl}</div><div class="dw"></div>${bar(v.l,v.d)}`+(sh?`<div class="qs" style="flex:none"><div class="t">${v.hit.length?`${v.hit.map(nm).join('、')} 猜中了`:'沒人猜中'}</div></div>`
      :me?`<div class="pal">${COL.map((c,j)=>`<button data-a="_c" data-v="${j}" class="${(U.c||0)===j?'on':''}" aria-label="${j===6?'橡皮擦':'顏色'}"><i style="background:${c}"></i></button>`).join('')}<button class="tx" data-a="wipe">清掉</button></div>`+(v.on?'':`<div class="vt dvt">${S.seats.map((q,i)=>i===v.dr?'':`<button data-a="won" data-v="${i}"><i style="background-image:url(${q.av})"></i>${q.nm} 猜中</button>`).join('')}</div>`)
      :v.hit.includes(v.me)?'<div class="qs" style="flex:none"><div class="k">你猜中了，等其他人</div></div>':`<div class="gs"><input data-i="g" maxlength="16" placeholder="打出你的答案" value="${PT.clean(U.g||'')}" enterkeyhint="send" autocomplete="off">${btn('_say','送出',{c:'g'})}</div>`),' dr')},
  hello(s,i,X){X.cast({k:'ink0'},i);s.ink.forEach(p=>X.cast({k:'ink',p},i))},
  cast(m,S){if(m.k==='ink0'){S._ik=[];fit(S);inkAll(S)}else if(m.k==='ink'){(S._ik=S._ik||[]).push(m.p);if(S._ik.length===1)fit(S);inkOne(S,m.p)}},
  after(v,S,root){let c=root.querySelector('.dcv');const h=root.querySelector('.dw');if(!h||v.over){if(c)c.remove();return}if(S._ck!==v.k){S._ck=v.k;S._ik=[];if(c)c.remove();c=null}
    if(!c){c=document.createElement('canvas');c.className='dcv';root.appendChild(c);wire(S,c)}
    fit(S);if(window.ResizeObserver&&S._dw!==h){S._ro&&S._ro.disconnect();S._dw=h;S._ro=new ResizeObserver(()=>{if(h.isConnected)fit(S)});S._ro.observe(h)}},
  on:{_c(S,x){S.ui.c=+x;S.redraw()},wipe(S){S._ik=[];fit(S);inkAll(S);S.send({k:'wipe'})},_say(S){const t=(S.ui.g||'').trim();if(!t)return;S.ui.g='';S.send({k:'say',t});const e=S.root.querySelector('[data-i=g]');if(e){e.value='';e.focus()}},pick(S,x){S.send({k:'pick',v:+x})}}});
const cvOf=S=>S.root&&S.root.querySelector('.dcv');
/* 白板＝畫布本身，看得到的白色都能畫。長寬比（高÷寬×100）記在每筆的第二格，第一筆決定整張圖的比例，
   所有人照同一個比例縮放，不同螢幕也不變形、不被切；舊版送來的 0 當 80 */
const fit=S=>{const c=cvOf(S),h=c&&S.root.querySelector('.dw');if(!h)return;const a=S.root.getBoundingClientRect(),b=h.getBoundingClientRect();if(!b.width||!b.height)return;
  const f=S._ik&&S._ik[0],r=clamp(f?(+f.split(',')[1]||80)/100:b.height/b.width,.65,1.35),w=Math.floor(Math.min(b.width,b.height/r)),t=Math.floor(w*r);
  Object.assign(c.style,{left:(b.left-a.left+(b.width-w)/2)+'px',top:(b.top-a.top+(b.height-t)/2)+'px',width:w+'px',height:t+'px'});
  const q=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*q),H=Math.round(t*q);if(c.width!==W||c.height!==H){c.width=W;c.height=H;inkAll(S)}};
const inkOne=(S,p)=>{const c=cvOf(S);if(!c)return;const x=c.getContext('2d'),W=c.width,H=c.height;x.lineCap=x.lineJoin='round';for(const l of p.split(';')){const a=l.split(',').map(Number);if(a.length<4)continue;x.strokeStyle=COL[a[0]]||COL[0];x.lineWidth=(a[0]===6?.075:.014)*Math.min(W,H);x.beginPath();x.moveTo(a[2]/999*W,a[3]/999*H);for(let i=4;i+1<a.length;i+=2)x.lineTo(a[i]/999*W,a[i+1]/999*H);if(a.length===4)x.lineTo(a[2]/999*W+.1,a[3]/999*H);x.stroke()}};
const inkAll=S=>{const c=cvOf(S);if(!c)return;c.getContext('2d').clearRect(0,0,c.width,c.height);(S._ik||[]).forEach(p=>inkOne(S,p))};
function wire(S,c){let cur=null,last=0;const at=e=>{const b=c.getBoundingClientRect();return[Math.round(clamp((e.clientX-b.left)/b.width,0,1)*999),Math.round(clamp((e.clientY-b.top)/b.height,0,1)*999)]};
  const can=()=>S.v&&S.v.ph==='go'&&S.v.dr===S.v.me;
  const flush=end=>{if(!cur||cur.length<4)return;const p=cur.join(',');(S._ik=S._ik||[]).push(p);S.send({k:'ink',p});last=Date.now();cur=end?null:[cur[0],cur[1],...cur.slice(-2)]};
  c.onpointerdown=e=>{if(!can())return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(x){}cur=[S.ui.c||0,Math.round(c.height/c.width*100),...at(e)];inkOne(S,cur.join(','))};
  c.onpointermove=e=>{if(!cur||!can())return;const p=at(e),n=cur.length;if(Math.abs(p[0]-cur[n-2])+Math.abs(p[1]-cur[n-1])<4)return;inkOne(S,[cur[0],0,cur[n-2],cur[n-1],...p].join(','));cur.push(...p);if(Date.now()-last>90||cur.length>300)flush()};
  c.onpointerup=c.onpointercancel=()=>flush(1);
  /* iPhone：畫到邊緣時不要捲動頁面或下拉重新整理 */
  for(const t of['touchstart','touchmove'])c.addEventListener(t,e=>{if(e.cancelable)e.preventDefault()},{passive:false})}

/* ---------- 誰是臥底 ----------
   人數配置：4～6 人 1 臥底、7～11 人 2、12 人 3（3 人也能玩，1 臥底）；白板可選。出處 m-calc.com/content/undercover-rules-vocabulary-guide */
const spyN=n=>n<7?1:n<12?2:3;
const newSpy=(s,X)=>{const p=shuf(one(PD.SPY.filter(p=>!s.used.includes(p[0]))||PD.SPY).slice()),r=Array(X.n).fill(0),o=shuf([...Array(X.n).keys()]);s.used.push(p[0],p[1]);let k=0;for(;k<spyN(X.n);k++)r[o[k]]=1;if(X.opt.wb&&X.n>=5)r[o[k]]=2;s.role=r;s.pr=p;s.out=Array(X.n).fill(0);s.seen=[];s.ph='look';s.rd=1;s.win=null;s.last=-1;s.until=0};
const aliveS=s=>s.out.map((o,i)=>o?-1:i).filter(i=>i>=0),turnS=(s,X)=>{s.ph='talk';s.ord=shuf(aliveS(s));s.at=0;s.until=X.online?X.wait(60000):0},voteS=(s,X)=>{s.ph='vote';s.vt=Array(X.n).fill(-1);s.until=X.online?X.wait(60000):0};
const judge=(s,X)=>{const a=aliveS(s),bad=a.filter(i=>s.role[i]).length,civ=a.length-bad;if(!bad)return'civ';if(bad>=civ)return'spy';return''};
const outS=(s,X,i)=>{s.last=i;if(i>=0)s.out[i]=1;const w=judge(s,X);if(w){s.win=w;s.ph='end';s.role.forEach((r,j)=>{if(w==='civ'?!r:!!r)s.sc[j]+=w==='civ'?2:r===2?5:4});X.snd('win');s.until=X.online?X.wait(9000):0}else{s.ph='res';s.until=X.online?X.wait(5000):0;X.snd('bad')}};
const countS=(s,X)=>{const c=Array(X.n).fill(0);s.vt.forEach(v=>{if(v>=0)c[v]++});const m=Math.max(...c),t=c.map((x,i)=>x===m?i:-1).filter(i=>i>=0);s.cnt=c;outS(s,X,m>0&&t.length===1?t[0]:-1)};
const nextSpy=(s,X)=>{if(s.g>=s.G){s.over=rank(s);return}s.g++;newSpy(s,X)};
def('pspy',{min:3,max:12,fill:5,plain:1,tl:0,keep:1,noFill:1,tip:'描述要像又不能太像，先聽別人怎麼說',
  init(X){const s={sc:Array(X.n).fill(0),used:[],g:1,G:X.opt.rd||3};newSpy(s,X);return s},
  wait(s,X){if(s.ph==='look')return X.seats.map((_,i)=>i).filter(i=>!s.seen.includes(i)&&live(X,i));if(!X.online)return[];if(s.ph==='talk')return[s.ord[s.at]];if(s.ph==='vote')return aliveS(s).filter(i=>s.vt[i]<0&&live(X,i));return[]},
  act(s,i,a,X){
    if(a.k==='seen'){if(s.ph!=='look'||s.seen.includes(i))return false;s.seen.push(i);if(X.seats.every((_,j)=>s.seen.includes(j)||!live(X,j)))turnS(s,X);return}
    if(a.k==='done'){if(s.ph!=='talk')return false;if(!X.online){voteS(s,X);return}if(i!==s.ord[s.at]&&X.seats[i].id!==1)return false;const t=PT.clean(String(a.t||'')).trim().slice(0,20);const own=s.pr[s.role[i]];if(t&&s.role[i]!==2&&window.CHAT&&CHAT.has(t,own))return'不能直接講出你的詞，換個說法';if(t){X.say(i,t);if(window.CHAT)CHAT.note(X.seats[i].id,t)}s.at++;if(s.at>=s.ord.length)voteS(s,X);else s.until=X.wait(60000);return}
    if(a.k==='vote'){const v=a.v|0;if(s.ph!=='vote'||s.out[v]||!X.seats[v])return false;if(!X.online){s.cnt=null;outS(s,X,v);return}if(s.out[i]||s.vt[i]>=0||v===i)return v===i?'不能投自己':false;s.vt[i]=v;if(aliveS(s).every(j=>s.vt[j]>=0||!live(X,j)))countS(s,X);return}
    if(a.k==='tie'){if(X.online||s.ph!=='vote')return false;s.cnt=null;outS(s,X,-1);return}
    if(a.k==='go'){if(X.online&&X.seats[i].id!==1)return false;if(s.ph==='res'){s.rd++;turnS(s,X);return}if(s.ph==='end'){nextSpy(s,X);return}}return false},
  tick(s,X,t){if(s.over||!X.online)return;if(s.ph==='look'&&X.seats.every((_,j)=>s.seen.includes(j)||!live(X,j))){turnS(s,X);return true}if(s.ph==='talk'&&!live(X,s.ord[s.at]))s.until=1;if(s.until&&t>=s.until){if(s.ph==='talk'){s.at++;if(s.at>=s.ord.length)voteS(s,X);else s.until=X.wait(60000)}else if(s.ph==='vote')countS(s,X);else if(s.ph==='res'){s.rd++;turnS(s,X)}else if(s.ph==='end')nextSpy(s,X);return true}},
  /* 打字聊天：不能打出自己的詞；出局的人只跟出局的人聊 */
  mum:v=>v.ph==='end'?null:v.out[v.me]?{t:'你出局了，打的字只有出局的人看得到'}:{t:'可以聊、可以辯，不能打出你的詞'},
  hush(s,i,x,X,pre){if(s.ph==='end'||i<0)return;const k=s.role[i]!==2&&CHAT.has(x,s.pr[s.role[i]]);if(s.out[i])return pre&&!k?undefined:{to:s.out.map((o,j)=>o?j:-1).filter(j=>j>=0)};if(k)return'不能直接講出你的詞，換個說法'},
  view(s,i,X){const e=s.ph==='end';return{ph:s.ph,g:s.g,G:s.G,rd:s.rd,wd:s.role[i]===2?'':s.pr[s.role[i]],wb:s.role[i]===2?1:0,sn:s.seen,out:s.out,ord:s.ord,at:s.at,vt:s.ph==='vote'?s.vt.map(x=>x>=0?1:0):[],my:s.vt?s.vt[i]:-1,cnt:s.ph==='res'||e?s.cnt:null,last:s.last,win:s.win,role:e?s.role:null,pr:e?s.pr:null,sc:s.sc,on:X.online?1:0,l:s.until&&(s.ph==='talk'||s.ph==='vote')?Math.max(0,s.until-X.now()):0,d:60000*PT.fast(),nb:spyN(X.n),wbn:s.role.includes(2)?1:0,host:X.seats[i].id===1?1:0}},
  paint(v,S){const rn=r=>r===1?'臥底':r===2?'白板':'平民',st=strip(v,i=>({c:v.ph==='talk'&&v.on&&v.ord[v.at]===i?'on':v.last===i&&(v.ph==='res'||v.ph==='end')?'no':v.role?v.role[i]?'no':'ok':'',em:v.ph==='look'&&v.sn.includes(i)||v.vt[i]?'✓':v.cnt&&v.cnt[i]?v.cnt[i]:null,sub:v.role?rn(v.role[i]):v.out[i]?'出局':`${v.sc[i]} 分`})),H=hd(`第 ${v.g}／${v.G} 場`,`${v.nb} 個臥底${v.wbn?'＋白板':''}`),secret=v.wb?'你是白板，沒有詞':v.wd;
    if(v.ph==='look')return pg(H+st+qs(v.sn.includes(v.me)?'<div class="t">等大家看完自己的詞</div>':`<div class="sp">只有你看得到，記住就按</div><div class="bgw">${secret}</div><div class="sp">你不會知道自己是不是臥底</div>`)+(v.sn.includes(v.me)?'':`<div class="row">${btn('seen','記住了，蓋起來',{c:'g'})}</div>`));
    const my=v.on&&!v.out[v.me]?`<button class="bt" style="flex:none;width:auto;padding:0 18px" data-a="_pk">${S.ui.pk?secret:'看一下我的詞'}</button>`:'';
    if(v.ph==='talk'){if(!v.on)return pg(H+st+qs(`<div class="t">從 ${nm(v.ord[0])} 開始，輪流描述一句</div><div class="c">不能直接講出詞，也不能跟別人說一樣的話。大家都說完再投票。</div>`)+`<div class="row">${btn('done','說完了，投票',{c:'g'})}</div>`);const me=v.ord[v.at]===v.me;return pg(H+st+qs(`<div class="t">${me?'換你描述':`聽 ${nm(v.ord[v.at])} 描述`}</div><div class="sp">說一句話，不能直接講出詞</div>${my}`)+bar(v.l,v.d)+(me?`<div class="gs"><input data-i="t" maxlength="20" placeholder="不在同一個地方就打字" value="${PT.clean(S.ui.t||'')}">${btn('_say','說完了',{c:'g'})}</div>`:''))}
    if(v.ph==='vote'){const can=v.on?!v.out[v.me]&&v.my<0:1;return pg(H+st+qs(`<div class="t">${v.on?v.out[v.me]?'等大家投票':v.my>=0?`你投給 ${nm(v.my)}`:'誰是臥底？':'一起倒數，同時指向臥底'}</div>${v.on?my:'<div class="sp">點票數最多的人</div>'}`,' style="flex:none;min-height:96px"')+`<div class="vt" style="overflow-y:auto">${S.seats.map((q,i)=>v.out[i]||v.on&&i===v.me?'':`<button data-a="vote" data-v="${i}" class="${v.my===i?'me':''}"${can?'':' disabled'}><i style="background-image:url(${q.av})"></i>${q.nm}</button>`).join('')}</div>${v.on?bar(v.l,v.d):`<div class="row">${btn('tie','平手，沒人出局')}</div>`}`)}
    if(v.ph==='res')return pg(H+st+qs(`<div class="t">${v.last<0?'票數一樣，沒人出局':`${nm(v.last)} 出局了`}</div><div class="sp">${v.last<0?'':'還有臥底沒抓到，'}再描述一輪</div>`)+(!v.on||v.host?`<div class="row">${btn('go','下一輪描述',{c:'g'})}</div>`:''));
    return pg(H+st+qs(`<div class="t">${v.win==='civ'?'抓到臥底，平民贏了！':'臥底贏了！'}</div><div class="c">平民的詞：${v.pr[0]}<br>臥底的詞：${v.pr[1]}</div>`)+(!v.on||v.host?`<div class="row">${btn('go',v.g>=v.G?'看總分':'下一場',{c:'g'})}</div>`:''))},
  on:{_pk(S){S.ui.pk=!S.ui.pk;S.redraw()},_say(S){const t=S.ui.t||'';S.ui.t='';S.send({k:'done',t})}}});

/* ---------- 比手畫腳 ----------
   分紅、藍兩隊。表演的人拿手機看題目，隊友猜；猜中按右邊，想跳過按左邊 */
const TM=['紅隊','藍隊'],nextAct=(s,X)=>{for(;;){s.k++;if(s.k>=s.N){s.over={title:s.pt[0]===s.pt[1]?'平手！':`${TM[s.pt[0]>s.pt[1]?0:1]} 贏了！`,rank:X.seats.map((_,i)=>({i,sc:s.pt[i%2],tx:`${TM[i%2]} ${s.pt[i%2]} 題`})).sort((a,b)=>b.sc-a.sc)};return}s.at=s.k%X.n;if(live(X,s.at))break}s.ph='rdy';s.hit=0;s.sk=0;s.until=0};
const drawW=(s,X)=>{const W=words(X.opt.cat);let a=W.filter(w=>!s.used.includes(w));if(!a.length){s.used=[];a=W}s.w=one(a);s.used.push(s.w)};
def('pact',{min:2,max:12,fill:4,plain:1,tl:0,keep:1,noFill:1,openHand:1,tip:'難的先跳過，猜中越多題越好',
  init(X){const s={sc:Array(X.n).fill(0),pt:[0,0],used:[],k:-1,N:X.n*(X.opt.rd||2)};nextAct(s,X);return s},wait:()=>[],
  mum:v=>v.ph==='go'&&v.at===v.me?{only:1,t:'你在表演，只能用動作和現成短句'}:null,hush:(s,i,x)=>s.ph==='go'&&i===s.at&&CHAT.has(x,s.w)?'這句跟答案太像了':undefined,
  act(s,i,a,X){if(X.online&&i!==s.at)return false;if(a.k==='go'&&s.ph==='rdy'){s.ph='go';s.d=(X.opt.sec||60)*1000*PT.fast();s.until=X.wait((X.opt.sec||60)*1000);drawW(s,X);return}if(a.k==='hit'&&s.ph==='go'){s.hit++;s.pt[s.at%2]++;X.snd('coin');drawW(s,X);return}if(a.k==='skip'&&s.ph==='go'){s.sk++;drawW(s,X);return}if(a.k==='next'&&s.ph==='end'){nextAct(s,X);return}return false},
  tick(s,X,t){if(s.over)return;if(X.online&&!live(X,s.at)){nextAct(s,X);return true}if(s.ph==='go'&&t>=s.until){s.ph='end';X.snd('boom');s.until=X.online?X.wait(6000):0;return true}if(s.ph==='end'&&s.until&&t>=s.until){nextAct(s,X);return true}},
  view(s,i,X){return{ph:s.ph,k:s.k,N:s.N,at:s.at,wd:s.ph==='go'&&(i===s.at||!X.online)?s.w:'',hit:s.hit,sk:s.sk,pt:s.pt,l:s.ph==='go'?Math.max(0,s.until-X.now()):0,d:s.d,on:X.online?1:0}},
  paint(v,S){const A=S.seats[v.at].nm,me=!v.on||v.at===v.me,t=v.at%2,st=strip(v,i=>({c:i===v.at?'on':'',sub:TM[i%2]})),H=hd(`第 ${v.k+1}／${v.N} 位`,`紅 ${v.pt[0]}：藍 ${v.pt[1]}`);
    if(v.ph==='rdy')return pg(H+st+qs(`<div class="k">${TM[t]}上場</div><div class="t">${me&&v.on?'換你表演':`${A} 表演`}</div><div class="c">只能用動作，不能出聲、不能指東西。${v.on?'':`把手機交給 ${A}，`}${TM[t]}的隊友來猜。</div>`)+(me?`<div class="row">${btn('go','開始計時',{c:'g'})}</div>`:''));
    if(v.ph==='go')return pg(H+st+qs(me?`<div class="bgw">${v.wd}</div><div class="sp">猜中 ${v.hit} 題</div>`:`<div class="t">看 ${A} 的動作</div><div class="big">猜中 ${v.hit} 題</div>${v.me%2===t?'<div class="sp">你是隊友，大聲喊答案</div>':'<div class="sp">另一隊上場，先看好戲</div>'}`)+bar(v.l,v.d)+(me?`<div class="row">${btn('skip','跳過')}${btn('hit','猜中了',{c:'g'})}</div>`:''));
    return pg(H+st+qs(`<div class="t">時間到！</div><div class="big">${A} 演出 ${v.hit} 題</div>`)+(me?`<div class="row">${btn('next',v.k+1>=v.N?'看結果':'換下一位',{c:'g'})}</div>`:''))}});

/* ---------- 賓果：5×5，1～25，輪流喊號 ---------- */
const LNS=[...Array(5)].flatMap((_,i)=>[[0,1,2,3,4].map(j=>i*5+j),[0,1,2,3,4].map(j=>j*5+i)]).concat([[0,6,12,18,24],[4,8,12,16,20]]),nLn=(b,c)=>LNS.filter(l=>l.every(k=>c.includes(b[k]))).length;
def('pbingo',{min:2,max:12,fill:4,plain:1,tl:20,tip:'先喊能同時幫到好幾條線的號碼',seat:1,
  init(X){return{b:X.seats.map(()=>shuf([...Array(25).keys()].map(x=>x+1))),c:[],turn:0,need:X.opt.ln||5,ph:'set',rd:X.seats.map((q,i)=>q.bot?1:0),until:X.online?X.wait(45000):0}},
  wait:(s,X)=>s.ph==='set'?s.rd.map((r,i)=>r?-1:i).filter(i=>i>=0):[s.turn],
  act(s,i,a,X){if(s.ph==='set'){if(a.k==='mix'&&!s.rd[i]){shuf(s.b[i]);return}if(a.k==='swap'&&!s.rd[i]){const p=a.p|0,q=a.q|0;if(p<0||q<0||p>24||q>24)return false;[s.b[i][p],s.b[i][q]]=[s.b[i][q],s.b[i][p]];return}if(a.k==='ok'||a.k==='call'){s.rd[i]=1;if(s.rd.every(Boolean)){s.ph='go'}return}return false}
    const v=a.v|0;if(a.k!=='call'||i!==s.turn||v<1||v>25||s.c.includes(v))return false;s.c.push(v);X.say(i,`${v} 號！`);X.snd('card');const n=s.b.map(b=>nLn(b,s.c)),m=n.filter(x=>x>=s.need).length;if(m||s.c.length===25){s.over=Object.assign({title:'賓果！'},{rank:n.map((x,j)=>({i:j,sc:x+(j===i&&x>=s.need?.5:0),tx:`${x} 條線`})).sort((a,b)=>b.sc-a.sc)});X.snd('win');return}s.turn=(s.turn+1)%X.n},
  think:()=>900+R()*1200,
  bot(s,i,X){if(s.ph==='set')return{k:'ok'};const b=s.b[i],L=b.filter(x=>!s.c.includes(x)),lv=X.lv(i);if(R()<[.6,.25,.05][lv])return{k:'call',v:one(L)};let best=L[0],bs=-1;for(const x of L){const k=b.indexOf(x),g=LNS.filter(l=>l.includes(k)).reduce((a,l)=>a+4**l.filter(q=>s.c.includes(b[q])).length,0)+R();if(g>bs){bs=g;best=x}}return{k:'call',v:best}},
  view(s,i,X){return{b:s.b[i],c:s.c,n:s.b.map(b=>nLn(b,s.c)),ph:s.ph,rd:s.rd,need:s.need,all:s.over?s.b:null}},
  paint(v,S){const my=v.w.includes(v.me)&&v.ph==='go',ln=new Set(LNS.filter(l=>l.every(k=>v.c.includes(v.b[k]))).flat()),set=v.ph==='set'&&!v.rd[v.me],lt=v.c[v.c.length-1];
    return pg(hd('賓果',`先連 ${v.need} 條線`)+strip(v,i=>({c:v.ph==='go'&&v.w.includes(i)?'on':'',sub:v.ph==='set'?v.rd[i]?'好了':'排號碼':`${v.n[i]} 條`}))+qs(`<div class="ltr">${[...Array(v.need)].map((_,k)=>`<i class="${v.n[v.me]>k?'on':''}">${v.need===5?'BINGO'[k]:k+1}</i>`).join('')}</div><div class="say">${set?'點兩格可以對調，排好就開始':v.ph==='set'?'等其他人排好':my?'換你喊一個號碼':v.w.length?`等 ${nm(v.w[0])} 喊號`:''}${lt&&v.ph==='go'?`　剛才喊 ${lt} 號`:''}</div><div class="b25">${v.b.map((x,k)=>`<button data-a="cell" data-v="${k}" class="${ln.has(k)?'ln':v.c.includes(x)?'on':''}${x===lt?' lt':''}${S.ui.p===k&&set?' lt':''}"${set||my&&!v.c.includes(x)?'':' disabled'}>${x}</button>`).join('')}</div>`)+(set?`<div class="row">${btn('mix','重新打亂')}${btn('ok','排好了',{c:'g'})}</div>`:''))},
  on:{cell(S,x){const k=+x,v=S.v;if(v.ph==='set'){if(S.ui.p==null){S.ui.p=k;S.redraw()}else{const p=S.ui.p;S.ui.p=null;S.send({k:'swap',p,q:k});S.redraw()}return}S.send({k:'call',v:v.b[k]})}}});

/* ---------- 終極密碼：1～100，猜中密碼的人輸 ---------- */
const newNum=(s,X)=>{s.lo=0;s.hi=(X.opt.mx||100)+1;s.x=rng2(2,s.hi-2);s.ph='go';s.last=null;s.lose=-1};
def('pnum',{min:2,max:12,fill:4,plain:1,tl:25,seat:1,openHand:1,tip:'範圍剩很小的時候，奇數還是偶數很重要',
  init(X){const s={sc:Array(X.n).fill(0),rd:1,RD:X.opt.rd||5,turn:0,deck:shuf(PD.PUN.slice())};newNum(s,X);return s},
  wait:s=>s.ph==='go'?[s.turn]:[],
  act(s,i,a,X){if(a.k==='next'){if(s.ph!=='end'||X.online&&X.seats[i].id!==1)return false;s.until=1;return}if(s.ph!=='go'||i!==s.turn||a.k!=='num')return false;const v=a.v|0;if(v<=s.lo||v>=s.hi)return`要在 ${s.lo+1} 到 ${s.hi-1} 之間`;s.last={i,v};X.say(i,String(v));if(v===s.x){s.ph='end';s.lose=i;s.sc[i]++;s.pun=s.deck[(s.rd-1)%s.deck.length];s.turn=i;s.until=X.wait(X.online?14000:X.opt.pass?6e5:9000);X.snd('boom');return}if(v<s.x)s.lo=v;else s.hi=v;s.turn=(s.turn+1)%X.n;X.snd('tick')},
  tick(s,X,t){if(s.ph==='end'&&t>=s.until&&!s.over){if(s.rd>=s.RD){s.over={title:'平安過關！',rank:s.sc.map((v,i)=>({i,sc:-v,tx:v?`踩到 ${v} 次`:'一次都沒踩到'})).sort((a,b)=>b.sc-a.sc)};return true}s.rd++;newNum(s,X);return true}},
  think:()=>1200+R()*1500,
  bot(s,i,X){const n=s.hi-s.lo-1;if(R()<.3)return{k:'num',v:R()<.5?s.lo+1:s.hi-1};return{k:'num',v:rng2(s.lo+1,s.hi-1)}},
  view(s,i,X){return{lo:s.lo,hi:s.hi,ph:s.ph,last:s.last,lose:s.lose,pun:s.ph==='end'?s.pun:'',x:s.ph==='end'?s.x:0,rd:s.rd,RD:s.RD,sc:s.sc,mx:X.opt.mx||100,host:X.seats[i].id===1?1:0}},
  paint(v,S){const my=v.w.includes(v.me),U=S.ui;if(!my&&S.mode!=='pass')U.n='';const n=U.n||'',a=v.lo+1,b=v.hi-1,L=(v.lo)/(v.mx)*100,Rr=(v.mx+1-v.hi)/v.mx*100;
    return pg(hd(`第 ${v.rd}／${v.RD} 局`)+strip(v,i=>({c:v.lose===i&&v.ph==='end'?'no':v.w.includes(i)?'on':'',sub:v.sc[i]?`踩 ${v.sc[i]} 次`:'平安'}))+(v.ph==='end'?qs(`<div class="t">密碼是 ${v.x}，${nm(v.lose)} 踩到了</div><div class="pun">${v.pun}</div>`)+(S.mode!=='net'||v.host?`<div class="row">${btn('next',v.rd>=v.RD?'看結果':'下一局',{c:'g'})}</div>`:'')
      :qs(`<div class="sp">密碼在這中間</div><div class="bgw">${a}～${b}</div><div class="rg"><i style="left:${L}%;right:${Rr}%"></i></div>${v.last?`<div class="sp">${nm(v.last.i)} 剛猜了 ${v.last.v}</div>`:''}<div class="t">${my?`${S.mode==='pass'?`${S.seats[v.me].nm}　`:''}${n||'猜一個數字，別猜中'}`:`等 ${nm(v.w[0])} 猜`}</div>`)+`<div class="kp">${[1,2,3,4,5,6,7,8,9,0].map(k=>`<button data-a="_k" data-v="${k}"${my?'':' disabled'}>${k}</button>`).join('')}</div><div class="row">${btn('_del','清掉',{off:!n})}${btn('_go','就猜這個',{c:'g',off:!(my&&+n>=a&&+n<=b)})}</div>`))},
  on:{_k(S,x){const m=String(S.v.mx).length;S.ui.n=String(+((S.ui.n||'')+x)).slice(0,m);S.redraw()},_del(S){S.ui.n='';S.redraw()},_go(S){const v=+S.ui.n;S.ui.n='';S.send({k:'num',v})}}});

/* ---------- 傳炸彈：說出一個符合題目的東西才能傳，爆炸時拿著的人輸 ---------- */
const BM=`<div class="bmw"><svg class="bmb" viewBox="0 0 120 120"><circle cx="54" cy="70" r="40" fill="#2a3048"/><circle cx="54" cy="70" r="40" fill="none" stroke="#4a5478" stroke-width="3"/><ellipse cx="40" cy="54" rx="11" ry="7" fill="#fff" opacity=".28" transform="rotate(-35 40 54)"/><rect x="72" y="28" width="17" height="15" rx="3" fill="#4a5478" transform="rotate(42 80 36)"/><path d="M86 30Q98 14 108 22" stroke="#c8a070" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="108" cy="21" r="8" fill="#ff8a3a"/><circle cx="108" cy="21" r="4" fill="#ffe9a0"/></svg></div>`;
const newBomb=(s,X)=>{const B=PD.BOMB.filter(b=>!s.used.includes(b));s.q=one(B.length?B:PD.BOMB);s.used.push(s.q);s.ph='rdy';s.until=0},lose=(s,X,i)=>{s.lose=i;s.sc[i]++;s.at=i;s.ph='end';s.pun=s.deck[(s.rd-1)%s.deck.length];s.until=X.online?X.wait(14000):0};
def('pbomb',{min:2,max:12,fill:4,plain:1,tl:0,keep:1,noFill:1,openHand:1,seat:1,tip:'先想好答案再接炸彈',
  init(X){const s={sc:Array(X.n).fill(0),rd:1,RD:X.opt.rd||5,at:0,used:[],deck:shuf(PD.PUN.slice()),lose:-1};newBomb(s,X);return s},wait:()=>[],
  act(s,i,a,X){const host=X.seats[i].id===1;
    if(a.k==='go'&&s.ph==='rdy'){if(X.online&&i!==s.at&&!host)return false;s.ph='go';s.boom=X.wait(rng2(18,48)*1000);X.snd('tick');return}
    if(a.k==='chg'&&s.ph==='rdy'){newBomb(s,X);return}
    if(a.k==='pass'&&s.ph==='go'&&X.online){if(i!==s.at)return false;let k=s.at;do{k=(k+1)%X.n}while(!live(X,k)&&k!==s.at);s.at=k;X.snd('card');return}
    if(a.k==='who'&&s.ph==='boom'&&X.seats[a.v]){lose(s,X,a.v|0);return}
    if(a.k==='next'&&s.ph==='end'){if(X.online&&!host)return false;s.until=1;return}return false},
  tick(s,X,t){if(s.over)return;if(s.ph==='go'){if(t>=s.boom){X.snd('boom');if(X.online)lose(s,X,s.at);else s.ph='boom';return true}if(!live(X,s.at)){s.at=(s.at+1)%X.n;return true}if(t-(s.tk||0)>Math.max(180,Math.min(900,(s.boom-t)/18+R()*200))){s.tk=t;X.snd('tick')}}if(s.ph==='end'&&s.until&&t>=s.until){if(s.rd>=s.RD){s.over={title:'炸彈拆完了！',rank:s.sc.map((v,i)=>({i,sc:-v,tx:v?`被炸 ${v} 次`:'毫髮無傷'})).sort((a,b)=>b.sc-a.sc)};return true}s.rd++;newBomb(s,X);return true}},
  view(s,i,X){return{ph:s.ph,q:s.q,at:s.at,rd:s.rd,RD:s.RD,sc:s.sc,lose:s.lose,pun:s.ph==='end'?s.pun:'',on:X.online?1:0,host:X.seats[i].id===1?1:0}},
  paint(v,S){const me=v.at===v.me,H=hd(`第 ${v.rd}／${v.RD} 顆`),st=strip(v,i=>({c:v.ph==='end'&&v.lose===i?'no':v.on&&v.ph==='go'&&v.at===i||v.ph==='rdy'&&v.at===i?'on':'',sub:v.sc[i]?`炸 ${v.sc[i]} 次`:'平安'}));
    if(v.ph==='rdy')return pg(H+st+qs(`<div class="sp">題目</div><div class="bgw" style="font-size:32px">${v.q}</div><div class="c">說出一個符合的才能傳給下一位，不能重複。${v.on?'':'手機就是炸彈，說完就遞出去。'}</div>`)+(!v.on||me||v.host?`<div class="row">${btn('chg','換題目')}${btn('go',`${S.seats[v.at].nm} 先開始`,{c:'g'})}</div>`:`<div class="say">等 ${nm(v.at)} 開始</div>`));
    if(v.ph==='go')return pg(H+st+qs(`<div class="t">${v.q}</div>${!v.on||me?BM:''}<div class="t">${v.on?me?'炸彈在你手上！':`${nm(v.at)} 拿著炸彈`:'說完快傳給下一位！'}</div>`)+(v.on&&me?`<div class="row">${btn('pass','說完了，傳出去',{c:'g'})}</div>`:''));
    if(v.ph==='boom')return pg(H+qs('<div class="bgw">爆炸了！</div><div class="t">手機在誰手上？</div>',' style="flex:none;min-height:130px"')+`<div class="vt">${S.seats.map((q,i)=>`<button data-a="who" data-v="${i}"><i style="background-image:url(${q.av})"></i>${q.nm}</button>`).join('')}</div>`);
    return pg(H+st+qs(`<div class="t">${nm(v.lose)} 被炸到了</div><div class="pun">${v.pun}</div>`)+(!v.on||v.host?`<div class="row">${btn('next',v.rd>=v.RD?'看結果':'下一顆',{c:'g'})}</div>`:''))}});
})();
