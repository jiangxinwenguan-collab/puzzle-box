/* ===== 家庭聚會・圍爐十六張：台灣十六張麻將，四個人可以都是真人（牌理和牌面跟「巷口十六張」共用 BK.MJ） ===== */
(()=>{const {def,btn,nm,shuf,rule}=PT,R=Math.random,WD='東南西北',MJ=()=>BK.MJ;
document.body.insertAdjacentHTML('beforeend',`<style>
.pty .tl{width:var(--tw,24px);aspect-ratio:72/97;filter:drop-shadow(0 1px 1px #0008)}
.pty .mjt{position:absolute;left:12px;right:12px;top:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
.pty .mjs{position:relative;background:#0b122075;border-radius:14px;padding:5px 6px;min-height:92px}.pty .mjs.on{box-shadow:0 0 0 2px #ffd166}
.pty .mjs .hd{display:flex;gap:6px;align-items:center}.pty .mjs .a{width:34px;height:34px;border-radius:50%;background:#20304c center/cover;flex:none}
.pty .mjs b{display:block;font-size:13px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pty .mjs small{font-size:12px;color:#ffe2a0;display:block;line-height:1.25;white-space:nowrap}
.pty .mjs .wd,.pty .mjm .wd{position:absolute;right:5px;top:5px;width:20px;height:20px;border-radius:6px;background:#22304e;font-size:13px;line-height:20px;text-align:center;font-weight:900}.pty .wd.z{background:#e8404a!important}
.pty .ml{display:flex;flex-wrap:wrap;gap:1px 5px;--tw:15px;margin-top:4px}.pty .ml span{display:flex}
.pty .mjr{position:absolute;left:12px;right:12px;top:134px;bottom:0;display:grid;grid-template-columns:88px 1fr 88px;gap:5px;pointer-events:none}
.pty .rv{display:flex;flex-wrap:wrap;align-content:flex-start;gap:1px;--tw:21px}.pty .rv .tl.l{outline:2px solid #ffd166;border-radius:4px;z-index:2}
.pty .mjc{display:flex;flex-direction:column;gap:6px;align-items:center}.pty .mjc .rv{justify-content:center;min-height:58px}
.pty .inf{background:#0b1220a8;border-radius:14px;padding:6px 14px;text-align:center;font-size:14px;color:#ffe2a0;line-height:1.35}.pty .inf b{font-size:20px;color:#fff}
.pty .mjh{display:flex;justify-content:center;flex-wrap:wrap;gap:3px 1px;--tw:min(40px,calc((100vw - 46px)/9))}.pty .mjh .tl{transition:translate .12s}.pty .mjh .tl.up{translate:0 -9px}.pty .mjh .tl.nw{margin-left:7px}
.pty .mjm{position:relative;display:flex;align-items:flex-end;gap:10px;min-height:32px;margin-bottom:6px}.pty .mjm .ml{--tw:21px;flex:1;margin:0}.pty .mjm .me2{font-size:13px;line-height:1.3;color:#ffe2a0}
.pty .cho{display:flex;gap:7px;margin-top:8px;flex-wrap:wrap}.pty .cho .bt{flex:1 1 72px}.pty .cho .tls{display:inline-flex;--tw:22px;vertical-align:middle}
.pty .win17{display:flex;flex-wrap:wrap;justify-content:center;gap:1px;--tw:25px;margin:6px 0}.pty .win17 span{display:flex;margin-right:4px}
.pty .tai{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:6px 0}.pty .tai i{font-style:normal;background:#2d3757;border-radius:9px;padding:2px 9px;font-size:13.5px}
</style>`);
const TC=new Set(),tcl=k=>{const n='mj'+(k<0?'b':k);if(!TC.has(n)){TC.add(n);rule(n,MJ().tileIm(k,true).toDataURL())}return n};
const tile=(k,o={})=>`<${o.a?'button':'i'} class="tl ${tcl(k)} ${o.cl||''}"${o.k?` data-k="${o.k}"`:''}${o.f?` data-f='${o.f}'`:''}${o.a?` data-a="${o.a}" data-v="${o.v==null?k:o.v}" aria-label="${MJ().name(k)}"`:''}></${o.a?'button':'i'}>`;
const seatW=(s,p)=>(p-s.dl+4)%4,left=s=>s.wb-s.wf+1-16-s.kg,srt=h=>h.sort((a,b)=>a-b),hu=(s,p,k)=>{const c=MJ().cnt(k==null?s.h[p]:[...s.h[p],k]);return MJ().shan(c,s.m[p].length)===-1};
const deal=(s,X)=>{const W=[];for(let k=0;k<34;k++)for(let i=0;i<4;i++)W.push(k);for(let k=34;k<42;k++)W.push(k);s.w=shuf(W);s.wf=0;s.wb=143;s.kg=0;s.h=[[],[],[],[]];s.m=[[],[],[],[]];s.f=[[],[],[],[]];s.r=[[],[],[],[]];for(let q=0;q<16;q++)for(let j=0;j<4;j++)s.h[(s.dl+j)%4].push(s.w[s.wf++]);for(let j=0;j<4;j++)flower(s,(s.dl+j)%4);s.h.forEach(srt);s.res=null;s.last=null;s.op=null;s.t1=1;s.hn=(s.hn||0)+1;draw(s,X,s.dl)};
const flower=(s,p)=>{let g=0,l=-1;for(;;){const i=s.h[p].findIndex(k=>k>33);if(i<0)break;s.f[p].push(s.h[p].splice(i,1)[0]);l=s.w[s.wb--];s.h[p].push(l);g++}return g?l:null};
const draw=(s,X,p,tail)=>{if(left(s)<=0){s.ph='end';s.res={dw:1,d:[0,0,0,0]};s.until=X.wait(5000);return}s.turn=p;let k=tail?s.w[s.wb--]:s.w[s.wf++];s.h[p].push(k);if(k>33){k=flower(s,p);X.say(p,'補花')}s.dr=k;s.kd=!!tail;s.ph='disc';if(s.f[p].length===8)win(s,X,p,k,{self:1,eight:1})};
const kongs=(s,p)=>{if(left(s)<=1)return[];const c=MJ().cnt(s.h[p]),o=[];for(let k=0;k<34;k++)if(c[k]===4)o.push(k);s.m[p].forEach(m=>{if(m.t==='pong'&&c[m.k[0]])o.push(m.k[0])});return o};
const chis=(s,p,k)=>{if(k>26)return[];const c=MJ().cnt(s.h[p]),n=k%9,o=[];[[-2,-1],[-1,1],[1,2]].forEach(([a,b])=>{if(n+a>=0&&n+b<9&&c[k+a]&&c[k+b])o.push([k+a,k+b])});return o};
const claims=(s,X,p,k,rob)=>{const op=[null,null,null,null];let any=0;for(let j=1;j<4;j++){const q=(p+j)%4,o={};if(hu(s,q,k))o.ron=1;if(!rob&&left(s)>0){const c=s.h[q].filter(x=>x===k).length;if(c>1)o.pong=1;if(c===3&&left(s)>1)o.gang=1;if(j===1){const h=chis(s,q,k);if(h.length)o.chi=h}}if(Object.keys(o).length){op[q]=o;any=1}}
  if(any){s.op=op;s.an=[null,null,null,null];s.rob=rob||null;s.ph='claim'}else if(rob)doneKong(s,X,rob);else{s.ph='gap';s.until=X.wait(420)}};
const rem=(s,p,k,n=1)=>{while(n--)s.h[p].splice(s.h[p].indexOf(k),1)};
const doneKong=(s,X,r)=>{const m=s.m[r.p].find(m=>m.t==='pong'&&m.k[0]===r.k);rem(s,r.p,r.k);m.t='kong';m.k=[r.k,r.k,r.k,r.k];s.kg++;s.op=null;srt(s.h[r.p]);draw(s,X,r.p,1)};
const PR=a=>!a?0:a.k==='ron'?3:a.k==='pong'||a.k==='gang'?2:a.k==='chi'?1:0,PO=o=>o.ron?3:o.pong?2:1;
const settle=(s,X)=>{const p=s.last.p,k=s.last.k,ord=s.rob?[1,2,3].map(j=>(s.rob.p+j)%4):[1,2,3].map(j=>(p+j)%4);let b=-1,bp=0;ord.forEach(q=>{const x=PR(s.an[q]);if(x>bp){bp=x;b=q}});
  /* 還沒回答的人如果能搶更優先的，就繼續等 */for(const q of ord)if(s.op[q]&&!s.an[q]&&(PO(s.op[q])>bp||PO(s.op[q])===bp&&ord.indexOf(q)<ord.indexOf(b)))return;
  const a=b<0?null:s.an[b],rob=s.rob;s.op=null;s.rob=null;
  if(!a||!bp){if(rob)doneKong(s,X,rob);else{s.ph='gap';s.until=X.wait(120)}return}
  if(a.k==='ron'){if(rob){rem(s,rob.p,rob.k);win(s,X,b,rob.k,{from:rob.p,rob:1})}else{s.r[p].pop();win(s,X,b,k,{from:p})}return}
  s.r[p].pop();s.t1=0;if(a.k==='pong'){rem(s,b,k,2);s.m[b].push({t:'pong',k:[k,k,k]});X.say(b,'碰！')}else if(a.k==='gang'){rem(s,b,k,3);s.m[b].push({t:'kong',k:[k,k,k,k]});s.kg++;X.say(b,'槓！');X.snd('card');draw(s,X,b,1);return}else{const v=a.v;rem(s,b,v[0]);rem(s,b,v[1]);s.m[b].push({t:'chi',k:[...v,k].sort((x,y)=>x-y),e:k});X.say(b,'吃！')}
  X.snd('card');s.turn=b;s.dr=-1;s.kd=false;s.ph='disc'};
function win(s,X,p,k,o){const T=MJ().tally({hand:o.from==null?s.h[p].slice():[...s.h[p],k],melds:s.m[p],fl:s.f[p],win:k,self:o.self,seat:seatW(s,p),round:s.rw,dealer:p===s.dl,n:s.ln,f:{eight:o.eight,rob:o.rob,kong:s.kd&&o.self,last:left(s)<=0,heaven:s.t1&&o.self&&p===s.dl&&!s.r[p].length,earth:0},rule:{mix:4,fl:1}});
  const d=[0,0,0,0],DI=3,ex=p===s.dl?0:1+s.ln*2;for(let q=0;q<4;q++){if(q===p||o.from!=null&&q!==o.from)continue;const x=DI+T.sum+(q===s.dl?ex:0);d[q]-=x;d[p]+=x}d.forEach((x,i)=>s.sc[i]+=x);
  s.res={p,k,from:o.from==null?-1:o.from,ex:T.ex,sum:T.sum,h:(o.from==null?s.h[p].slice():[...s.h[p],k]).sort((a,b)=>a-b),d};s.op=null;s.ph='end';s.until=X.wait(9000);X.say(p,o.self?'自摸！':'胡！');X.snd('win')}
const next=(s,X)=>{const r=s.res;if(r.dw||r.p===s.dl)s.ln++;else{s.ln=0;s.dl=(s.dl+1)%4;s.rot++;if(s.rot%4===0)s.rw=(s.rw+1)%4}if(s.rot>=s.RD*4){s.over=PT.K.total(s,X);return}deal(s,X)};
/* 電腦：哪張打出去離胡牌最近、能進最多張 */
const seen=(s,p)=>{const c=Array(34).fill(0);s.r.forEach(a=>a.forEach(k=>c[k]++));s.m.forEach((a,q)=>a.forEach(m=>{if(m.t!=='an'||q===p)m.k.forEach(k=>c[k]++)}));return c};
const bestD=(s,p,lv)=>{const sn=seen(s,p),A=MJ().evalD(s.h[p],s.m[p].length,sn),m=Math.min(...A.map(r=>r.sh)),c=MJ().cnt(s.h[p]),op=Math.max(...s.m.map((a,q)=>q===p?0:a.length)),dg=(op>2?1:op===2?.4:0)+(left(s)<34?.6:0);A.forEach(r=>{const k=r.k;let v=-(r.sh-m)*140+r.uk*(m?3:9)+(k>26?6-(c[k]-1)*18:Math.abs(k%9-4)*1.6);if(lv>0&&m>0)v-=(sn[k]>2?0:sn[k]===2?.35:k>26?.75:1)*dg*(m>1?80:36)*(lv===2?1:.6);r.v=v+R()*[34,8,1][lv]});return A.sort((a,b)=>b.v-a.v)[0].k};
const gain=(s,p,use)=>{const c=MJ().cnt(s.h[p]),n=s.m[p].length,a=MJ().shan(c,n);use.forEach(x=>c[x]--);let b=99;for(let x=0;x<34;x++)if(c[x]){c[x]--;b=Math.min(b,MJ().shan(c,n+1));c[x]++}return a-b};
def('pmj',{min:4,max:4,fill:4,felt:'green',tl:35,tip:'先湊中間的牌，字牌沒成對就早點打',
  init(X){const s={sc:[0,0,0,0],dl:Math.floor(R()*4),ln:0,rot:0,rw:0,RD:X.opt.rd||1};s.d0=s.dl;deal(s,X);return s},
  wait:s=>s.ph==='disc'?[s.turn]:s.ph==='claim'?[0,1,2,3].filter(q=>s.op[q]&&!s.an[q]):[],
  tick(s,X,t){if(!s.until||t<s.until)return;s.until=0;if(s.ph==='gap')draw(s,X,(s.last.p+1)%4);else if(s.ph==='end')next(s,X);return true},
  act(s,i,a,X){if(s.ph==='claim'){const o=s.op[i];if(!o||s.an[i])return false;if(a.k!=='pass'&&!o[a.k])return false;if(a.k==='chi'&&!(Array.isArray(a.v)&&o.chi.some(c=>c[0]===a.v[0]&&c[1]===a.v[1])))return false;s.an[i]={k:a.k,v:a.v};settle(s,X);return}
    if(s.ph!=='disc'||i!==s.turn)return false;
    if(a.k==='hu'){if(s.dr<0||!hu(s,i))return false;win(s,X,i,s.dr,{self:1});return}
    if(a.k==='kong'){const k=a.v;if(s.dr<0||!kongs(s,i).includes(k))return false;X.say(i,'槓！');s.t1=0;if(s.h[i].filter(x=>x===k).length===4){rem(s,i,k,4);s.m[i].push({t:'an',k:[k,k,k,k]});s.kg++;srt(s.h[i]);draw(s,X,i,1)}else{s.last={k,p:i};claims(s,X,i,k,{p:i,k})}return}
    if(a.k==='disc'){if(!s.h[i].includes(a.v))return false;rem(s,i,a.v);srt(s.h[i]);s.r[i].push(a.v);s.last={k:a.v,p:i};s.dr=-1;if(s.r.every(r=>r.length))s.t1=0;X.snd('card');claims(s,X,i,a.v);return}return false},
  think:(s,i)=>s.ph==='claim'?500+R()*500:750+R()*900,auto:(s,i)=>s.ph==='claim'?{k:'pass'}:{k:'disc',v:s.dr>=0?s.dr:s.h[i][s.h[i].length-1]},
  bot(s,i,X){const lv=X.lv(i);if(s.ph==='claim'){const o=s.op[i],k=s.last.k;if(o.ron)return{k:'ron'};const hon=k>30||k-27===s.rw||k-27===seatW(s,i),c=MJ().cnt(s.h[i]),a0=MJ().shan(c,s.m[i].length);if(o.gang){c[k]-=3;if(MJ().shan(c,s.m[i].length+1)<=a0)return{k:'gang'}}if(o.pong){const g=gain(s,i,[k,k]);if(g>0||hon&&g>=0)return{k:'pong'}}if(o.chi&&lv>0||o.chi&&R()<.5){const b=o.chi.map(v=>[gain(s,i,v),v]).sort((a,b)=>b[0]-a[0])[0];if(b[0]>0&&(s.m[i].length||a0<3||R()<.6))return{k:'chi',v:b[1]}}return{k:'pass'}}
    if(s.dr>=0&&hu(s,i))return{k:'hu'};if(s.dr>=0)for(const k of kongs(s,i)){const c=MJ().cnt(s.h[i]),a=MJ().shan(c,s.m[i].length),four=c[k]===4;c[k]=four?0:c[k]-1;if(MJ().shan(c,s.m[i].length+(four?1:0))<=a)return{k:'kong',v:k}}return{k:'disc',v:bestD(s,i,lv)}},
  view(s,i){const my=s.ph==='disc'&&s.turn===i;return{h:s.h[i],n:s.h.map(h=>h.length),m:s.m.map((a,q)=>a.map(m=>m.t==='an'&&q!==i&&s.ph!=='end'?{t:'an',k:[-1,-1,-1,-1]}:m)),f:s.f,r:s.r,last:s.last,ph:s.ph,turn:s.turn,dr:s.turn===i&&s.ph==='disc'?s.dr:-1,hu:my&&s.dr>=0&&hu(s,i),kg:my&&s.dr>=0?kongs(s,i):[],op:s.ph==='claim'&&!s.an[i]?s.op[i]:null,lf0:left(s),dl:s.dl,ln:s.ln,rw:s.rw,rot:s.rot,RD:s.RD,sc:s.sc,res:s.res,sh:s.ph==='end'?s.h:0}},
  got(S,v){if(v.hu&&!S.ui.hb)beep(980,.2);S.ui.hb=v.hu},
  paint(v,S){const M=MJ(),me=v.me,my=v.ph==='disc'&&v.turn===me,U=S.ui;if(!my||!v.h.includes(U.p))U.p=null;const H=S.root?S.root.clientHeight:640,sw=p=>(p-v.dl+4)%4;
    const mel=q=>v.m[q].map(m=>`<span>${m.k.map((k,j)=>tile(m.t==='an'&&q===me&&(j===0||j===3)?-1:k)).join('')}</span>`).join('');
    const sc=q=>`<div class="mjs${v.turn===q&&v.ph==='disc'?' on':''}" data-s="${q}"><div class="hd"><span class="a" style="background-image:url(${S.seats[q].av})"></span><div style="min-width:0"><b>${nm(q)}</b><small>${v.sc[q]} 分${v.off[q]?'・代打':''}</small></div></div><i class="wd${q===v.dl?' z':''}" style="font-style:normal">${WD[sw(q)]}</i><small style="color:#ffb8c8">${v.f[q].length?'花 '+v.f[q].map(k=>M.FW[k-34]).join(''):'　'}</small><div class="ml">${mel(q)}</div></div>`;
    const riv=q=>`<div class="rv">${v.r[q].map((k,j)=>tile(k,{k:`r${q}-${v.rot}-${v.ln}-${j}`,f:q===me?'.mjh':`[data-s="${q}"]`,cl:v.last&&v.last.p===q&&j===v.r[q].length-1&&v.ph!=='end'?'l':''})).join('')}</div>`;
    const A=[(me+3)%4,(me+2)%4,(me+1)%4],cn={},hd=v.h.slice();let nw=-1;if(v.dr>=0){const x=hd.lastIndexOf(v.dr);if(x>=0){hd.splice(x,1);nw=v.dr}}
    const T1=(k,c)=>{cn[k]=(cn[k]||0)+1;return tile(k,{a:'t',v:k,k:`h${k}-${cn[k]}`,cl:`${c||''}${U.p===k&&U.pc===(c||'')+cn[k]?' up':''}`}).replace('data-a="t"',`data-a="t" data-c="${(c||'')+cn[k]}"`)};
    let tg='';if(my&&U.p!=null){const h=v.h.slice();h.splice(h.indexOf(U.p),1);const w=M.waits(h,v.m[me].length);tg=w.length?`打這張就聽 ${w.map(M.name).join('、')}`:`再點一次打出${M.name(U.p)}`}else if(!my&&v.ph!=='end'&&v.h.length%3===1){const w=M.waits(v.h,v.m[me].length);if(w.length)tg='聽 '+w.map(M.name).join('、')}
    const r=v.res;return{top:'',
      mid:r?`<div class="scr" style="display:flex;align-items:center"><div class="pn" style="width:100%;background:#141b30f2">${r.dw?`<h4 style="margin:0;text-align:center;font-size:21px;color:#ffd166">流局，${nm(v.dl)}連莊</h4>`:`<h4 style="margin:0;text-align:center;font-size:21px;color:#ffd166">${nm(r.p)}${r.from<0?'自摸':`胡 ${nm(r.from)} 的牌`}・${r.sum} 台</h4><div class="win17">${v.m[r.p].map(m=>`<span>${m.k.map(k=>tile(k)).join('')}</span>`).join('')}${(()=>{const h=r.h.slice();h.splice(h.lastIndexOf(r.k),1);return`<span>${h.map(k=>tile(k)).join('')}</span>`+tile(r.k,{cl:'l'})})()}</div><div class="tai">${r.ex.map(e=>`<i>${e[0]} ${e[1]}</i>`).join('')||'<i>沒有台，只算底</i>'}</div>`}${v.sc.map((x,q)=>`<div class="lr"><b>${nm(q)}</b><em class="${r.d[q]<0?'m':'p'}">${r.d[q]>0?'+':''}${r.d[q]}</em><em>共 ${x}</em></div>`).join('')}</div></div>`
      :`<div class="mjt">${A.map(sc).join('')}</div><div class="mjr">${riv(A[0])}<div class="mjc">${riv(A[1])}<div class="inf"><b>${WD[v.rw]}風${WD[v.rot%4]}局</b>${v.ln?`<br>連 ${v.ln}`:''}<br>剩 ${Math.max(0,v.lf0)} 張</div>${riv(me)}</div>${riv(A[2])}</div>`,
      bot:r?'':`<div class="mjm"><div class="me2"><i class="wd${me===v.dl?' z':''}" style="position:static;display:inline-block;font-style:normal;margin-right:4px">${WD[sw(me)]}</i>${v.sc[me]} 分<br>${v.f[me].length?'花 '+v.f[me].map(k=>M.FW[k-34]).join(''):''}</div><div class="ml">${mel(me)}</div></div><div class="say" style="font-size:14px">${tg||(my?'換你打牌，點一張浮起來，再點一次打出':v.op?`${nm(v.last.p)}打出 ${M.name(v.last.k)}`:'')}</div><div class="mjh">${hd.map(k=>T1(k)).join('')}${nw>=0?T1(nw,'nw'):''}</div>
      ${v.op?`<div class="cho">${btn('pass','過')}${v.op.chi?v.op.chi.map(c=>`<button class="bt" data-a="chi" data-v="${c}">吃 <span class="tls">${[...c,v.last.k].sort((a,b)=>a-b).map(k=>tile(k)).join('')}</span></button>`).join(''):''}${v.op.pong?btn('pong','碰'):''}${v.op.gang?btn('gang','槓'):''}${v.op.ron?btn('ron','胡！',{c:'g'}):''}</div>`:my&&(v.hu||v.kg.length)?`<div class="cho">${v.kg.map(k=>btn('kong','槓 '+M.name(k),{v:k})).join('')}${v.hu?btn('hu','自摸！',{c:'g'}):''}</div>`:'<div class="cho"><div style="height:48px"></div></div>'}`}},
  on:{t(S,x,b){const v=S.v;if(v.ph!=='disc'||v.turn!==v.me)return;const k=+x;if(S.ui.p===k&&S.ui.pc===b.dataset.c){S.ui.p=null;S.send({k:'disc',v:k})}else{S.ui.p=k;S.ui.pc=b.dataset.c;S.redraw()}},chi(S,x){S.send({k:'chi',v:x.split(',').map(Number)})}}});
PT.K.mj={win,claims};
})();
