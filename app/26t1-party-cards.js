/* ===== 家庭聚會・牌桌類（一）：大老二、德州撲克、十三支 ===== */
(()=>{const {def,ring,card,hand,btn,deck,byRank,rk,su,RN,SY,cn,nm,shuf}=PT,R=Math.random;
/* 共用：一局結束後停一下再發下一局。s.until 到了就叫 def.go */
const goer=d=>{d.tick=(s,X,t)=>{if(s.until&&t>=s.until){s.until=0;d.go(s,X);return true}};return d};
const total=(s,X,f)=>({rank:s.sc.map((v,i)=>({i,sc:v,tx:f?f(v,i):`${v>0?'+':''}${v} 分`})).sort((a,b)=>b.sc-a.sc)});
const toggle=(S,x)=>{const a=S.ui.sel=S.ui.sel||[],i=a.indexOf(+x);i<0?a.push(+x):a.splice(i,1);beep(500,.03);S.redraw()};
const table=(v,rows)=>`<div class="ovl2"><div class="pn">${rows}</div></div>`;
PT.K={goer,total,toggle};
document.body.insertAdjacentHTML('beforeend',`<style>
.pty .ovl2{position:absolute;left:0;right:0;top:36%;transform:translateY(-50%);display:flex;justify-content:center;padding:0 22px}
.pty .ovl2 .pn{width:100%;max-width:340px;background:#141b30f2;padding:12px 16px}
.pty .ovl2 h4{margin:0 0 6px;font-size:19px;text-align:center;color:#ffd166}
.pty .lr{display:flex;align-items:center;gap:8px;min-height:32px;border-top:1px solid #ffffff14;font-size:15px}.pty .lr b{flex:1;text-align:left}.pty .lr em{font-style:normal;min-width:56px;text-align:right}.pty .lr em.p{color:#7ee0a0}.pty .lr em.m{color:#ff9a8a}.pty .lr .cds{--cw:26px;gap:1px}
.pty .pot{font-size:20px;font-weight:900;color:#ffe2a0;text-shadow:0 2px 4px #000a}
.pty .bdr{--cw:56px}.pty .cd.ph{background:#0003;border:2px dashed #ffffff30;border-radius:7px;filter:none}
.pty .st .cds{--cw:26px;gap:1px;margin-top:2px}.pty .st .cds .cd{margin-left:-6px}.pty .st .cds .cd:first-child{margin-left:0}
.pty .st .bet{position:absolute;left:50%;top:100%;transform:translateX(-50%);background:#0b1220c0;border-radius:9px;padding:1px 8px;font-size:12.5px;font-weight:800;color:#ffd166;white-space:nowrap;margin-top:2px}
.pty .mec{display:flex;align-items:flex-end;justify-content:center;gap:12px}.pty .mec .cds{--cw:78px;gap:0}.pty .mec .cds .cd+.cd{margin-left:-20px;rotate:5deg}.pty .mec .cds .cd:first-child{rotate:-5deg}
.pty .mei{min-width:96px;text-align:left;line-height:1.35}.pty .mei b{display:block;font-size:21px;color:#ffe2a0}.pty .mei small{display:block;font-size:13px}
.pty .mei.rt{text-align:right}
.pty .amt{display:flex;align-items:center;gap:8px;margin-top:8px}.pty .amt b{flex:1;text-align:center;font-size:22px;color:#ffe2a0}.pty .amt .bt{flex:none;width:58px;min-height:44px}.pty .amt .bt.w{width:auto;flex:1;font-size:14px}
.pty .r13{display:flex;align-items:center;gap:8px;margin:0 auto 6px;width:100%;max-width:370px}.pty .r13 .cds{gap:3px;flex:1;justify-content:flex-start;--cw:52px}.pty .r13 span{width:50px;flex:none;font-size:13px;text-align:right;color:#ffe2a0;line-height:1.3}
.pty .r13 .cd.pk{translate:0 -8px;outline:3px solid #ffd166;border-radius:7px}
.pty .r13.bad span{color:#ff9a8a}
</style>`);

/* ---------- 大老二 ---------- */
const q2=c=>({r:rk(c)===2?15:rk(c),s:su(c),c}),v2=c=>{const q=q2(c);return q.r*4+q.s},srt2=a=>a.slice().sort((x,y)=>v2(x)-v2(y));
const C3=(3-2)*4;/* 梅花 3 */
/* 步步高：0 關、1 過了整輪不能出、2 過了只能用鐵支同花順回來壓 */
const bu2=o=>o.bu==null?1:+o.bu,bomb2=(h,cur,a2)=>XK.B2.All(h.map(q2),cur,a2).some(p=>p.t>=7);
const deal2=(s,X)=>{const n=X.n,per=n===3?17:13;let d=deck();const u=d.slice(0,n*per);if(!u.includes(C3))u[Math.floor(R()*u.length)]=C3;s.h=[...Array(n)].map((_,i)=>srt2(u.slice(i*per,i*per+per)));s.turn=s.h.findIndex(h=>h.includes(C3));s.cur=null;s.own=-1;s.first=1;s.ps=Array(n).fill(0);s.ph='go';s.fin=null};
def('pbig2',goer({min:2,max:4,fill:4,felt:'green',tl:40,tip:'小牌趁自己先出的時候丟掉，2 留著搶回出牌權',
  init(X){const s={sc:Array(X.n).fill(0),rd:1,RD:X.opt.rd||3,bu:bu2(X.opt),a2:+X.opt.a2?1:0};deal2(s,X);return s},
  wait:s=>s.ph==='go'?[s.turn]:[],
  act(s,i,a,X){if(s.ph!=='go'||i!==s.turn)return false;
    if(a.k==='pass'){if(!s.cur)return'輪到你先出，不能過';s.ps[i]=1;X.say(i,'過')}
    else if(a.k==='play'){const cs=Array.isArray(a.v)?[...new Set(a.v)]:[];if(!cs.length||!cs.every(c=>s.h[i].includes(c)))return false;const p=XK.B2.Type(cs.map(q2),s.a2);if(!p)return'這不是可以出的牌型';if(s.first&&!cs.includes(C3))return'第一手要包含梅花 3';if(s.ps[i]&&p.t<7)return'你這輪過了，只能用鐵支、同花順';if(!XK.B2.Beat(p,s.cur))return s.cur&&s.cur.n!==cs.length&&p.t<7?`要出 ${s.cur.n} 張`:'沒有比桌上的大';
      s.cur={t:p.t,k:p.k,n:cs.length,c:p.cs.map(q=>q.c)};s.own=i;s.first=0;if(s.bu)s.ps[i]=0;else s.ps.fill(0);s.h[i]=s.h[i].filter(c=>!cs.includes(c));X.snd('card');if(p.t>1)X.say(i,XK.B2.TN[p.t]+(p.t>=7?'！':''));else if(s.h[i].length===1)X.say(i,'剩一張！');
      if(!s.h[i].length){const ls=s.h.map(h=>{const k=h.length;return k*(k>=13?3:k>=10?2:1)*(k>1&&h.some(c=>rk(c)===2)?2:1)});let sum=0;ls.forEach((v,j)=>{if(j!==i){s.sc[j]-=v;sum+=v}});s.sc[i]+=sum;s.fin={i,ls,sum};s.ph='end';s.until=X.wait(5200);X.snd('win');return}}
    else return false;
    for(let g=0;g<X.n;g++){s.turn=(s.turn+1)%X.n;if(s.turn===s.own){s.cur=null;s.ps.fill(0);break}if(!s.ps[s.turn]||s.bu===2&&bomb2(s.h[s.turn],s.cur,s.a2))break}},
  go(s,X){if(s.rd>=s.RD){s.over=total(s,X);return}s.rd++;deal2(s,X)},
  bot(s,i,X){const lv=X.lv(i),h=s.h[i].map(q2),p=XK.B2.Ai(h,s.cur,{first:s.first,noise:[22,8,2][lv],wise:[.1,.45,.85][lv],bu:s.bu,a2:s.a2,bomb:!!s.ps[i],min:Math.min(...s.h.filter((_,j)=>j!==i).map(z=>z.length))});return p?{k:'play',v:p.cs.map(q=>q.c)}:{k:'pass'}},
  view:(s,i)=>({h:s.h[i],n:s.h.map(h=>h.length),cur:s.cur,own:s.own,ps:s.ps,bu:s.bu,a2:s.a2,first:s.first,sc:s.sc,rd:s.rd,RD:s.RD,fin:s.fin,left:s.fin?s.h:0}),
  paint(v,S){const my=v.w.includes(v.me),sel=S.ui.sel=(S.ui.sel||[]).filter(c=>v.h.includes(c));
    const p=sel.length?XK.B2.Type(sel.map(q2),v.a2):null,ok=p&&XK.B2.Beat(p,v.cur)&&(!v.ps[v.me]||p.t>=7)&&(!v.first||sel.includes(C3));
    return{top:ring(v,i=>({em:v.n[i],red:v.n[i]<4,sub:v.ps[i]?'過':`${v.sc[i]} 分`})),
      mid:v.fin?table(v,`<h4>${nm(v.fin.i)}先出完了</h4>${v.sc.map((x,i)=>`<div class="lr"><b>${nm(i)}</b><div class="cds">${v.left[i].slice(0,8).map(c=>card(c,{k:0})).join('')}</div><em class="${i===v.fin.i?'p':'m'}">${i===v.fin.i?'+'+v.fin.sum:'-'+v.fin.ls[i]}</em><em>共 ${x}</em></div>`).join('')}`):`<div class="cen"><div class="cds">${v.cur?v.cur.c.map(c=>card(c,{f:v.own===v.me?'.hand':`[data-s="${v.own}"]`})).join(''):''}</div><span class="tag">${v.cur?`${nm(v.own)}・${XK.B2.TN[v.cur.t]}`:my?'換你先出，想出什麼都可以':`等 ${nm(v.w[0])} 出牌`}</span></div>`,
      bot:`<div class="say">第 ${v.rd}／${v.RD} 局・你 ${v.sc[v.me]} 分${v.first&&my?'・第一手要有梅花 3':''}${v.ps[v.me]?(my?'・你過了，只能用鐵支、同花順':'・你這輪過了'):v.bu?'・步步高':''}</div>${hand(v.h,{up:c=>sel.includes(c)})}<div class="row">${btn('pass','過',{off:!my||!v.cur})}${btn('tip','幫我挑',{off:!my})}${btn('play','出牌',{c:'g',off:!my||!ok})}</div>`}},
  on:{sel:toggle,play(S){S.send({k:'play',v:S.ui.sel});S.ui.sel=[]},pass(S){S.ui.sel=[];S.send({k:'pass'})},
    tip(S){const v=S.v,h=v.h.map(q2);let a=XK.B2.All(h,v.cur,v.a2);if(v.first)a=a.filter(p=>p.cs.some(q=>q.c===C3));if(v.ps[v.me])a=a.filter(p=>p.t>=7);if(!a.length){PT.cast({k:'err',t:'沒有牌可以出，按「過」'});return}const b=XK.B2.Ai(h,v.cur,{first:v.first,noise:0,wise:0,bu:v.bu,a2:v.a2,bomb:!!v.ps[v.me],min:Math.min(...v.n.filter((_,j)=>j!==v.me))});const ks=p=>p.cs.map(q=>q.c).sort().join();a.sort((x,y)=>(b&&ks(y)===ks(b))-(b&&ks(x)===ks(b))||x.cs.length-y.cs.length||x.k-y.k);S.ui.ti=((S.ui.tk===v.h.length+'|'+v.own?S.ui.ti:-1)+1)%a.length;S.ui.tk=v.h.length+'|'+v.own;S.ui.sel=a[S.ui.ti].cs.map(q=>q.c);S.redraw()}}}));

/* ---------- 撲克五張牌比大小：回傳數字，越大越強；第一碼是牌型 ---------- */
const HN=['高牌','一對','兩對','三條','順子','同花','葫蘆','鐵支','同花順'];
const num=(t,a)=>{let v=t;for(let i=0;i<5;i++)v=v*15+(a[i]||0);return v},T15=15**5,typ=v=>Math.floor(v/T15);
const strt=b=>{for(let h=14;h>5;h--)if((b>>(h-4)&31)===31)return h;return(b&0x403c)===0x403c?5:0};
const ev=cs=>{const n=Array(15).fill(0),sb=[0,0,0,0],sc=[0,0,0,0];let bits=0;for(const c of cs){const r=rk(c),s=su(c);n[r]++;bits|=1<<r;sb[s]|=1<<r;sc[s]++}
  const f=sc.findIndex(x=>x>=5);if(f>=0){const h=strt(sb[f]);if(h)return num(8,[h])}
  const q=[],t=[],p=[],o=[];for(let r=14;r>1;r--){if(n[r]===4)q.push(r);else if(n[r]===3)t.push(r);else if(n[r]===2)p.push(r);else if(n[r])o.push(r)}
  const top=(ex,k)=>{const a=[];for(let r=14;r>1&&a.length<k;r--)if(n[r]&&!ex.includes(r))a.push(r);return a};
  if(q.length)return num(7,[q[0],...top([q[0]],1)]);if(t.length&&(t.length>1||p.length))return num(6,[t[0],Math.max(t[1]||0,p[0]||0)]);
  if(f>=0){const a=[];for(let r=14;r>1&&a.length<5;r--)if(sb[f]>>r&1)a.push(r);return num(5,a)}
  const h=strt(bits);if(h)return num(4,[h]);if(t.length)return num(3,[t[0],...top([t[0]],2)]);if(p.length>1)return num(2,[p[0],p[1],...top([p[0],p[1]],1)]);if(p.length)return num(1,[p[0],...top([p[0]],3)]);return num(0,top([],5))};
PT.K.ev=ev;PT.K.typ=typ;PT.K.HN=HN;

/* ---------- 德州撲克 ---------- */
const BL=[10,20,30,50,80,120,200,300,500,800,1200],ALV=6;
const inn=s=>s.st.map((_,i)=>i).filter(i=>s.in[i]&&!s.fd[i]);
const deal=(s,X)=>{const n=X.n;s.hn++;const sb=BL[Math.min(BL.length-1,Math.floor((s.hn-1)/ALV))];s.sb=sb;s.bb=sb*2;
  for(let i=0;i<n;i++)if(s.st[i]<=0&&X.opt.re&&s.buy[i]<9){s.buy[i]++;s.st[i]=s.ST}
  s.in=s.st.map(v=>v>0?1:0);const d=deck();s.h=s.in.map(q=>q?[d.pop(),d.pop()]:[]);s.dk=d;s.bd=[];s.bet=Array(n).fill(0);s.tot=Array(n).fill(0);s.fd=Array(n).fill(0);s.la=Array(n).fill('');s.ph=0;s.win=null;s.show=0;
  const nx=i=>{do i=(i+1)%n;while(!s.in[i]);return i};s.btn=s.btn<0?Math.floor(R()*n):s.btn;s.btn=nx(s.btn);const two=s.in.filter(Boolean).length===2,a=two?s.btn:nx(s.btn),b=nx(a);put(s,a,s.sb);put(s,b,s.bb);s.la[a]='小盲';s.la[b]='大盲';s.sbi=a;s.bbi=b;s.cur=s.bb;s.mr=s.bb;s.act=Array(n).fill(0);s.cr=Array(n).fill(1);s.turn=b;next(s,X)};
const put=(s,i,v)=>{v=Math.min(v,s.st[i]);s.st[i]-=v;s.bet[i]+=v;s.tot[i]+=v;return v};
const next=(s,X)=>{const n=X.n,L=inn(s);if(L.length===1)return award(s,X);
  for(let k=1;k<=n;k++){const i=(s.turn+k)%n;if(s.in[i]&&!s.fd[i]&&s.st[i]>0&&(!s.act[i]||s.bet[i]<s.cur)){/* 其他人都全下、自己也跟到了，就不用再問 */if(s.bet[i]>=s.cur&&L.every(j=>j===i||s.st[j]===0))continue;s.turn=i;return}}
  /* 這一輪下注結束 */s.turn=-1;s.until=X.wait(700)};
const street=(s,X)=>{const n=X.n;s.bet.fill(0);s.cur=0;s.mr=s.bb;s.act.fill(0);s.cr.fill(1);s.la.fill('');if(s.ph===3)return award(s,X);s.ph++;const k=s.ph===1?3:1;for(let i=0;i<k;i++)s.bd.push(s.dk.pop());X.snd('card');
  const L=inn(s),can=L.filter(i=>s.st[i]>0);if(can.length<2){s.show=1;s.turn=-1;s.until=X.wait(1500);return}s.turn=s.btn;next(s,X)};
function award(s,X){const L=inn(s),n=X.n,w=Array(n).fill(0);s.turn=-1;s.bet.fill(0);
  if(L.length===1){w[L[0]]=s.tot.reduce((a,b)=>a+b,0);s.win={w,t:''}}
  else{s.show=1;const v=s.h.map((h,i)=>L.includes(i)?ev([...h,...s.bd]):-1);let pv=0;const lv=[...new Set(L.map(i=>s.tot[i]))].sort((a,b)=>a-b);lv.forEach((l,q)=>{let pot=0;s.tot.forEach(t=>{pot+=Math.max(0,Math.min(t,q===lv.length-1?1e9:l)-pv)});const el=L.filter(i=>s.tot[i]>=l),m=Math.max(...el.map(i=>v[i])),W=el.filter(i=>v[i]===m),e=Math.floor(pot/W.length);let od=pot-e*W.length;for(let k=1;k<=n;k++){const i=(s.btn+k)%n;if(W.includes(i)){w[i]+=e+(od>0?1:0);od--}}pv=l});
    s.win={w,ty:v.map(x=>x<0?'':HN[typ(x)])}}
  w.forEach((x,i)=>{s.st[i]+=x});s.ph=9;s.until=X.wait(L.length===1?2600:6200);X.snd('coin')}
/* 電腦：隨機補完公牌試算贏面 */
const eq=(h,bd,op,N)=>{const u=new Set([...h,...bd]),d=[];for(let c=0;c<52;c++)if(!u.has(c))d.push(c);let w=0;for(let t=0;t<N;t++){const need=5-bd.length+op*2;for(let i=0;i<need;i++){const j=i+Math.floor(R()*(d.length-i)),z=d[i];d[i]=d[j];d[j]=z}const b=[...bd,...d.slice(0,5-bd.length)],me=ev([...h,...b]);let k=5-bd.length,win=1;for(let o=0;o<op;o++){const x=ev([d[k],d[k+1],...b]);k+=2;if(x>me){win=0;break}if(x===me)win=.5}w+=win}return w/N};
const hdOver=(s,X)=>{const v=s.st.map((x,i)=>x-s.ST*(1+s.buy[i]));return{title:0,rank:s.st.map((x,i)=>({i,sc:x-s.ST*s.buy[i],tx:`${x} 籌碼${s.buy[i]?`・補過 ${s.buy[i]} 次`:''}`})).sort((a,b)=>b.sc-a.sc||(s.out[b.i]||1e9)-(s.out[a.i]||1e9))}};
def('holdem',{min:2,max:9,fill:6,felt:'red',tl:40,tip:'手牌不好早點蓋掉，有大牌再多下一點',
  init(X){const s={ST:1000,st:Array(X.n).fill(1000),buy:Array(X.n).fill(0),out:Array(X.n).fill(0),btn:-1,hn:0,HN:X.opt.rd==null?15:X.opt.rd};deal(s,X);return s},
  wait:s=>s.turn>=0?[s.turn]:[],
  tick(s,X,t){if(!s.until||t<s.until)return;s.until=0;if(s.ph===9){s.st.forEach((v,i)=>{if(v<=0&&!s.out[i])s.out[i]=s.hn});const al=s.st.filter(v=>v>0).length;if(al<2&&!X.opt.re||s.HN&&s.hn>=s.HN){s.over=hdOver(s,X);return true}deal(s,X)}else street(s,X);return true},
  act(s,i,a,X){if(i!==s.turn)return false;const need=s.cur-s.bet[i];
    if(a.k==='fold'){s.fd[i]=1;s.la[i]='蓋牌';X.say(i,'蓋牌')}
    else if(a.k==='call'){const v=put(s,i,need);s.la[i]=!need?'過牌':s.st[i]?`跟 ${v}`:'全下';X.say(i,s.la[i]);X.snd(need?'coin':'tick')}
    else if(a.k==='raise'){let to=Math.floor(+a.v);const mx=s.bet[i]+s.st[i];if(!(to>s.cur))return'加注要比現在的注更高';if(!s.cr[i])return'前面的全下不夠一次加注，這裡只能跟或蓋';to=Math.min(to,mx);if(to<s.cur+s.mr&&to<mx)return`最少要加到 ${s.cur+s.mr}`;const up=to-s.cur;put(s,i,to-s.bet[i]);if(up>=s.mr){s.mr=up;s.cr.fill(1)}s.cur=to;s.act.fill(0);s.la[i]=s.st[i]?`加到 ${to}`:'全下';X.say(i,s.la[i]+(s.st[i]?'':'！'));X.snd('coin')}
    else return false;s.act[i]=1;s.cr[i]=0;next(s,X)},
  think:(s,i,X)=>700+R()*1100,auto:(s,i)=>s.cur>s.bet[i]?{k:'fold'}:{k:'call'},
  bot(s,i,X){const lv=X.lv(i),op=inn(s).length-1,pot=s.tot.reduce((a,b)=>a+b,0),need=Math.min(s.st[i],s.cur-s.bet[i]),e=eq(s.h[i],s.bd,Math.min(4,op),lv?160:70)+(R()-.5)*[.24,.12,.05][lv],odds=need/(pot+need||1),fair=1/(op+1),mx=s.bet[i]+s.st[i];
    const rs=f=>{let to=s.cur+Math.max(s.mr,Math.round((pot+need)*f/s.sb)*s.sb);if(to>mx*.7)to=mx;return s.cr[i]&&to>s.cur?{k:'raise',v:to}:{k:'call'}};
    if(e>fair*1.9+.06||e>.8)return R()<.75?rs(e>.85?.9:.55):{k:'call'};if(e>fair*1.35&&R()<[.15,.35,.5][lv]&&s.cur<=s.bb*3)return rs(.5);
    if(!need){return R()<[.03,.08,.14][lv]?rs(.5):{k:'call'}}const big=need>s.st[i]*.35;if(e>odds*(big?1.25:1.02)+(big?.08:-.02)&&e>fair*(big?1.15:.75))return{k:'call'};if(!s.ph&&need<=s.bb&&e>fair*.72)return{k:'call'};return R()<[0,.02,.05][lv]&&!big?rs(.7):{k:'fold'}},
  view(s,i){const m=s.cur-s.bet[i];return{h:s.h[i],bd:s.bd,st:s.st,bet:s.bet,fd:s.fd,in:s.in,la:s.la,pot:s.tot.reduce((a,b)=>a+b,0),btn:s.btn,sb:s.sb,hn:s.hn,HN:s.HN,ph:s.ph,win:s.win,sh:s.show?s.h.map((h,j)=>s.fd[j]?0:h):0,need:Math.min(m,s.st[i]),cur:s.cur,mn:Math.min(s.cur+s.mr,s.bet[i]+s.st[i]),mx:s.bet[i]+s.st[i],cr:s.cr[i],hd:s.h[i].length&&s.bd.length?HN[typ(ev([...s.h[i],...s.bd]))]:s.h[i].length&&rk(s.h[i][0])===rk(s.h[i][1])?'一對':''}},
  paint(v,S){const my=v.w.includes(v.me),U=S.ui,am=U.am=clamp(U.am||v.mn,v.mn,v.mx);if(!my)U.rs=0;const W=v.win;
    return{top:ring(v,i=>({out:!v.in[i]||v.fd[i],on:W?W.w[i]>0:v.w.includes(i),em:i===v.btn?'莊':null,sub:v.in[i]?v.st[i]:'出局',x:(v.sh&&v.sh[i]&&v.sh[i].length?`<div class="cds">${v.sh[i].map(c=>card(c,{k:'c'+c})).join('')}</div>`:v.in[i]&&!v.fd[i]&&!v.sh?`<div class="cds">${card(-1,{k:'b'+i+'a'})}${card(-1,{k:'b'+i+'b'})}</div>`:'')+(W&&W.w[i]?`<span class="bet">+${W.w[i]}${W.ty?' '+W.ty[i]:''}</span>`:v.sh&&W&&W.ty&&W.ty[i]?`<span class="bet">${W.ty[i]}</span>`:v.la[i]&&!W?`<span class="bet">${v.la[i]}</span>`:'')})),
      mid:`<div class="cen" style="top:47%"><div class="pot">底池 ${v.pot}</div><div class="cds bdr">${[0,1,2,3,4].map(k=>v.bd[k]!=null?card(v.bd[k],{f:'.pot',d:k*70}):'<i class="cd ph"></i>').join('')}</div><span class="tag">第 ${v.hn}${v.HN?`／${v.HN}`:''} 手・盲注 ${v.sb}/${v.sb*2}</span></div>`,
      bot:`${!v.in[v.me]?`<div class="say" style="padding:30px 0">你的籌碼用完了，看其他人打完</div>`:`<div class="mec"><div class="mei"><small>${v.btn===v.me?'莊家・':''}籌碼</small><b>${v.st[v.me]}</b><small>${W&&W.w[v.me]?`贏 ${W.w[v.me]}`:v.bet[v.me]?`這輪下了 ${v.bet[v.me]}`:'&nbsp;'}</small></div><div class="cds" style="${v.fd[v.me]?'opacity:.45':''}">${v.h.map(c=>card(c,{f:'.pot'})).join('')}</div><div class="mei rt"><small>你的牌</small><b>${v.hd||'—'}</b><small>&nbsp;</small></div></div>`}
      ${U.rs&&my?`<div class="amt">${btn('st','−',{v:-1})}<b>加到 ${am}</b>${btn('st','＋',{v:1})}</div><div class="amt">${[['最小',v.mn],['半池',v.cur+Math.round((v.pot+v.need)*.5)],['一池',v.cur+v.pot+v.need],['全下',v.mx]].map(([t,x])=>`<button class="bt w" data-a="am" data-v="${x}">${t}</button>`).join('')}</div><div class="row">${btn('rs','返回',{v:0})}${btn('ok',am>=v.mx?`全下 ${am}`:`確定加到 ${am}`,{c:'g'})}</div>`
      :`<div class="row">${btn('fold','蓋牌',{off:!my})}${btn('rs','加注',{v:1,off:!my||!v.cr||v.mx<=v.cur})}${btn('call',v.need?(v.need>=v.st[v.me]?`全下跟 ${v.need}`:`跟 ${v.need}`):'過牌',{c:'g',off:!my})}</div>`}`}},
  on:{rs(S,x){S.ui.rs=+x;S.ui.am=0;S.redraw()},am(S,x){S.ui.am=clamp(+x,S.v.mn,S.v.mx);S.redraw()},st(S,x){S.ui.am=clamp(S.ui.am+x*S.v.sb*2,S.v.mn,S.v.mx);S.redraw()},ok(S){S.ui.rs=0;S.send({k:'raise',v:S.ui.am})}}});

/* ---------- 十三支 ---------- */
const v3=cs=>{const v=ev(cs),t=typ(v);return v};
const rowN=(v,k)=>HN[typ(v)];
/* 牌型在各墩大概能贏多少人（排牌用） */
const PW=[[0,.62,.9,1.25],[.03,.22,.5,.68,.8,.88,.97,1.2,1.35],[0,.04,.16,.27,.42,.62,.8,1.05,1.2]];
const pw=(r,v)=>{const t=typ(v),hi=Math.floor(v/15**4)%15,b=PW[r],lo=b[t],nx=b[t+1]||lo+.1;return lo+(nx-lo)*Math.max(0,(hi-2)/13)*.92+(r===0&&t===1&&hi>10?.08:0)};
const arr13=(h,K)=>{const mk=[],bit=new Map();const rec=(st,k,m,a)=>{if(k===5){mk.push([m,ev(a),a.slice()]);return}for(let i=st;i<=13-(5-k);i++){a.push(h[i]);rec(i+1,k+1,m|1<<i,a);a.pop()}};rec(0,0,0,[]);mk.forEach(q=>bit.set(q[0],q));
  /* 後墩先留最強的 160 種就夠了 */const B=mk.slice().sort((a,b)=>b[1]-a[1]).slice(0,160),out=[];const F=new Map();
  for(const b of B)for(const m of mk){if(b[0]&m[0]||m[1]>b[1])continue;const fm=8191&~(b[0]|m[0]);let f=F.get(fm);if(!f){const a=h.filter((_,i)=>fm>>i&1);f=[ev(a),a];F.set(fm,f)}if(f[0]>m[1])continue;const p=[pw(0,f[0]),pw(1,m[1]),pw(2,b[1])];out.push([p[0]+p[1]+p[2]+Math.min(...p)*.35,f,m,b])}
  out.sort((a,b)=>b[0]-a[0]);const R0=[],ty=new Set();for(const o of out){const k=[typ(o[1][0]),typ(o[2][1]),typ(o[3][1])].join();if(ty.has(k))continue;ty.add(k);R0.push([...byD(o[1][1]),...byD(o[2][2]),...byD(o[3][2])]);if(R0.length>=K)break}return R0};
const byD=a=>{const n={};a.forEach(c=>n[rk(c)]=(n[rk(c)]||0)+1);return a.slice().sort((x,y)=>n[rk(y)]-n[rk(x)]||y-x)};
/* 特殊牌型：直接攤牌 */
const natural=h=>{const n={},s=[0,0,0,0];h.forEach(c=>{n[rk(c)]=(n[rk(c)]||0)+1;s[su(c)]++});const k=Object.keys(n).length;if(k===13)return['一條龍',13];const pr=Object.values(n).reduce((a,x)=>a+(x>>1),0);if(pr===6)return['六對半',3];if(s.every(x=>[0,3,5,8,10,13].includes(x)))return['三同花',3];
  const c=Array(16).fill(0);h.forEach(q=>{c[rk(q)]++});const run=(L,i)=>{if(i===3)return c.every((x,j)=>j<2||j>14||!x);const l=L[i];for(let st=1;st+l-1<=14;st++){const id=[];for(let z=0;z<l;z++)id.push(st+z===1?14:st+z);if(id.every(q=>c[q]>0)){id.forEach(q=>c[q]--);const r=run(L,i+1);id.forEach(q=>c[q]++);if(r)return true}}return false};if(run([5,5,3],0))return['三順子',3];return null};
const RB=(r,v)=>{const t=typ(v);return r===0?t===3?3:0:r===1?t===6?1:t===7?3:t===8?4:0:t===7?2:t===8?3:0};
const deal13=(s,X)=>{const d=deck();s.h=[...Array(X.n)].map((_,i)=>d.slice(i*13,i*13+13).sort((a,b)=>b-a));s.nt=s.h.map(natural);s.ar=s.nt.map(x=>x?1:null);s.ph='set';s.res=null;s.rv=0;s.pre=0};
def('thirteen',{min:2,max:4,fill:4,felt:'blue',tl:90,tip:'後墩要最大、頭墩最小；先求三墩都不要太弱',
  init(X){const s={sc:Array(X.n).fill(0),rd:1,RD:X.opt.rd||3};deal13(s,X);return s},
  wait:(s,X)=>s.ph==='set'?s.ar.map((a,i)=>a?-1:i).filter(i=>i>=0):[],think:()=>1500+R()*3000,
  tick(s,X,t){if(s.ph==='set'&&s.ar.every(Boolean)){score13(s,X);s.ph='rv';s.rv=0;s.until=X.wait(1000);return true}
    if(s.until&&t>=s.until){s.until=0;if(s.rv<4){s.rv++;X.snd('card');s.until=X.wait(s.rv===4?5600:1900);if(s.rv===4)s.res.d.forEach((v,i)=>s.sc[i]+=v);return true}if(s.rd>=s.RD){s.over=total(s,X);return true}s.rd++;deal13(s,X);return true}},
  act(s,i,a,X){if(s.ph!=='set'||a.k!=='set'||s.ar[i]||!Array.isArray(a.v))return false;const v=a.v;if(v.length!==13||new Set(v).size!==13||!v.every(c=>s.h[i].includes(c)))return false;const f=ev(v.slice(0,3)),m=ev(v.slice(3,8)),b=ev(v.slice(8));if(f>m||m>b)return'後墩要比中墩大，中墩要比頭墩大';s.ar[i]=v;X.say(i,'排好了')},
  bot(s,i,X){const a=arr13(s.h[i],3),lv=X.lv(i);return{k:'set',v:a[lv===0&&R()<.5?Math.min(a.length-1,1+(R()*2|0)):0]}},
  view:(s,i)=>({h:s.h[i],ph:s.ph,rv:s.rv,dn:s.ar.map(Boolean),nt:s.ph==='rv'?s.nt:s.nt.map((x,j)=>j===i?x:null),ar:s.ph==='rv'?s.ar.map((a,j)=>s.nt[j]?s.h[j]:s.rv>=3?a:[...a.slice(0,s.rv>0?3:0),...(s.rv>1?a.slice(3,8):[])]):0,res:s.rv?{r:s.res.r.slice(0,s.rv),d:s.rv>3?s.res.d:0,g:s.rv>3?s.res.g:[]}:0,sc:s.sc,rd:s.rd,RD:s.RD}),
  got(S,v){if(v.ph==='set'&&S.ui.hk!==v.h.join()){S.ui={hk:v.h.join(),alt:arr13(v.h,4),ai:0,pk:-1};S.ui.ar=(S.ui.alt[0]||v.h).slice()}},
  paint(v,S){const U=S.ui,L=['頭墩','中墩','後墩'],cut=[[0,3],[3,8],[8,13]];
    if(v.ph==='rv'){const n=S.seats.length;return{top:'',mid:`<div class="scr">${S.seats.map((q,i)=>{const a=v.ar[i],g=v.res&&v.res.g||[];return`<div class="pn" style="padding:9px 12px;margin-bottom:8px;background:#141b30d8"><div class="lr" style="border:0"><b>${nm(i)}${v.nt[i]?`・${v.nt[i][0]}`:''}</b>${v.res&&v.res.d?`<em class="${v.res.d[i]<0?'m':'p'}">${v.res.d[i]>0?'+':''}${v.res.d[i]}</em><em>共 ${v.sc[i]}</em>`:v.res?`<em>${v.res.r.reduce((s,r)=>s+r[i],0)}</em>`:''}</div>${v.nt[i]?`<div class="cds" style="--cw:27px;gap:0;flex-wrap:wrap">${v.h&&a.map(c=>card(c,{k:0})).join('')}</div>`:`<div style="display:flex;gap:10px;justify-content:center">${cut.map(([x,y],r)=>`<div style="text-align:center"><div class="cds" style="--cw:27px;gap:0">${Array.from({length:y-x},(_,k)=>a[x+k]!=null?card(a[x+k],{k:0}):card(-1,{k:0})).map(h=>h.replace('class="cd','style="margin-left:-5px" class="cd')).join('')}</div><small style="font-size:12px;color:#ffe2a0">${a[y-1]!=null?rowN(ev(a.slice(x,y))):L[r]}</small></div>`).join('')}</div>`}${g.filter(z=>z[0]===i).map(z=>`<div class="tag" style="margin-top:4px">${z[2]?'全壘打！三家都打槍':'打槍 '+nm(z[1])}</div>`).join('')}</div>`}).join('')}</div>`,bot:''}}
    const my=v.w.includes(v.me),A=U.ar,ev3=cut.map(([x,y])=>ev(A.slice(x,y))),bad=[ev3[0]>ev3[1],ev3[1]>ev3[2],ev3[1]>ev3[2]||0];
    return{top:ring(v,i=>({on:!v.dn[i],sub:v.dn[i]?'排好了':'排牌中'})),mid:v.nt[v.me]?`<div class="cen"><div class="big">${v.nt[v.me][0]}！</div><span class="tag">特殊牌型，直接攤牌不用排</span></div>`:'',
      bot:v.nt[v.me]?`${hand(byD(v.h),{a:'_',cw:52})}`:`<div class="say">第 ${v.rd}／${v.RD} 局・你 ${v.sc[v.me]} 分・${my?'點兩張牌就能對調':'等其他人排好'}</div>${cut.map(([x,y],r)=>`<div class="r13${r<2&&bad[r]?' bad':''}"><div class="cds">${A.slice(x,y).map((c,k)=>card(c,{a:'pk',v:x+k,cl:U.pk===x+k?'pk':''})).join('')}</div><span>${L[r]}<br>${rowN(ev3[r])}</span></div>`).join('')}<div class="row">${btn('alt',`換排法`,{off:!my,s:`${U.ai+1}／${U.alt.length}`})}${btn('ok',bad[0]||bad[1]?'大小順序不對':'排好了',{c:'g',off:!my||bad[0]||bad[1]})}</div>`}},
  on:{pk(S,x){const U=S.ui;x=+x;if(U.pk<0)U.pk=x;else{const t=U.ar[x];U.ar[x]=U.ar[U.pk];U.ar[U.pk]=t;U.pk=-1}S.redraw()},alt(S){const U=S.ui;U.ai=(U.ai+1)%U.alt.length;U.ar=U.alt[U.ai].slice();U.pk=-1;S.redraw()},ok(S){S.send({k:'set',v:S.ui.ar})}}});
function score13(s,X){const n=X.n,d=Array(n).fill(0),r=[0,1,2].map(()=>Array(n).fill(0)),g=[],V=s.ar.map((a,i)=>s.nt[i]?null:[ev(a.slice(0,3)),ev(a.slice(3,8)),ev(a.slice(8))]),shot=Array(n).fill(0),P=[];
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(s.nt[i]||s.nt[j]){const x=(s.nt[i]?s.nt[i][1]:0)-(s.nt[j]?s.nt[j][1]:0);P.push([i,j,x,0]);continue}let x=0,w=0;for(let k=0;k<3;k++){const a=V[i][k],b=V[j][k];let q=a>b?1+RB(k,a):a<b?-1-RB(k,b):0;w+=Math.sign(a-b);r[k][i]+=q;r[k][j]-=q;x+=q}const z=w===3?1:w===-3?-1:0;if(z){shot[z>0?i:j]++;x*=2}P.push([i,j,x,z])}
  P.forEach(([i,j,x,z])=>{if(z){const a=z>0?i:j,b=z>0?j:i;if(n===4&&shot[a]===3)x*=2;else g.push([a,b,0])}d[i]+=x;d[j]-=x});shot.forEach((k,i)=>{if(n===4&&k===3)g.push([i,-1,1])});s.res={r,d,g}}
PT.K.arr13=arr13;PT.K.score13=score13;PT.K.natural=natural;PT.K.award=award;
})();
