/* ===== 圍爐德州的牌桌畫面 HT：橢圓桌、荷官、籌碼與發牌動作 =====
   只管畫面，規則和下注在 26t1（def('holdem')）。單機、輪流、連線共用這一張。
   - 桌子 scene/poker.webp：上 300、下 250（以 770 高為準）不變形，中間直的拉長；荷官 scene/dealer-0、-1.webp 是連續動作圖集。產圖在 tools/poker3d/。
   - 動作全部是「看到新狀態之後補演」：主機不會等動畫，人走得比動畫快時直接跳到最新畫面。
   - 位置都由 geo() 算（點），改版面只改這裡。 */
const HT=(()=>{
const {card,btn,nm,rk,su,RN}=PT,FW=165,FH=190,CUT=164,COLS=8;
/* 荷官圖集：片段 → [從第幾格, 幾格]；跟 tools/poker3d/bake.js 的 SEQ、N 同順序 */
const CL={idle:[0,8],dealL:[8,6],dealC:[14,6],dealR:[20,6],flip:[26,8],gather:[34,8],pushL:[42,7],pushC:[49,7],pushR:[56,7],blink:[63,1],talk:[64,1]},WHO=['小滿','阿澤'];
const live=()=>!window.__ptfast&&!document.hidden;
/* ---------- 版面 ---------- */
function geo(v,n){const r=PT.S.root,W=r.clientWidth||374,H=r.clientHeight||770,k=clamp(H/770,.66,1.06),u=clamp(H/770,.80,1),y1=Math.round(H-(H<640?204:238)),P=[],o=n-1,L=Math.ceil(o/2),y0=Math.round(Math.min(k*196,y1-(H<640?274:305)*(L>2)))/* 人多又矮：第一排往上坐到荷官兩旁 */,F={1:[.10],2:[.06,.90],3:[0,.30,.90],4:[0,.295,.705,1]},by=y0+(y1-y0)*(H<640&&L>2?.5:.52);
  for(let j=1;j<n;j++){const left=j<=L,c=left?L:o-L,q=left?L-j:j-L-1/* 從我開始順時針：左邊由下往上，右邊由上往下 */;P[(v.me+j)%n]={x:left?34:W-34,y:y0+(y1-y0)*F[c][q],s:left?1:-1}}
  return{W,H,k,u,P,by,dz:clamp(k*.86,.6,.9),cw:Math.min(46,Math.floor((W-(H<640?150:138))/5)),py:Math.max(y0+(by-y0)*.36,k*171+24),wy:L>3?y0+(y1-y0)*.87-13:0,my:y1+(H<640?22:30)}}
/* ---------- 籌碼：依面額疊，越多越高 ---------- */
const DN=[[1000,5],[500,4],[200,3],[50,2],[10,1]];
function chips(n,sz,mc,mr){const C=[];let r=n;for(const[d,k]of DN){let q=Math.floor(r/d);r-=q*d;while(q>0&&C.length<mc){const m=Math.min(q,mr);C.push([k,m]);q-=m}}if(!C.length)C.push([1,1]);
  const st=Math.round(sz*.17),h=sz+st*(Math.max(...C.map(c=>c[1]))-1),w=sz+(C.length-1)*Math.round(sz*.86),B=[];C.forEach(([k,m],i)=>{for(let j=m-1;j>=0;j--)B.push(`var(--pch${k}) ${i*Math.round(sz*.86)}px ${h-sz-j*st}px/${sz}px ${sz}px no-repeat`)});
  return`<i class="chs" style="width:${w}px;height:${h}px;background:${B.join(',')}"></i>`}
/* 最好的五張是哪幾張：攤牌時亮起來 */
const best=a=>{const ev=PT.K.ev,t=ev(a);if(a.length<6)return a;for(let i=0;i<a.length;i++)for(let j=a.length>6?i+1:i;j<a.length;j++){const b=a.filter((_,k)=>k!==i&&k!==j);if(ev(b)===t)return b}return a};
const dir=(v,i,n)=>{const g=geo(v,n).P[i];return i===v.me?'C':g.s>0?'L':'R'};
/* ---------- 畫面 ---------- */
function paint(v,S){const n=S.seats.length,G=geo(v,n),W=v.win,my=v.w.includes(v.me),U=S.ui,am=U.am=clamp(U.am||v.mn,v.mn,v.mx);if(!my)U.rs=0;
  const lit=new Set();if(W&&W.ty&&v.sh)W.w.forEach((x,i)=>{if(x&&v.sh[i]&&v.sh[i].length)best([...v.sh[i],...v.bd]).forEach(c=>lit.add(c))});
  const lc=c=>lit.size?lit.has(c)?'lit':'dim':'';
  const seat=i=>{const p=G.P[i],q=S.seats[i],off=!v.in[i]||v.fd[i],w=W&&W.w[i],on=W?w:v.w.includes(i),sh=v.sh&&v.sh[i]&&v.sh[i].length;
    return`<div class="st ${p.s>0?'sl':'sr'}${on?' on':''}${w?' wn':''}${off?' out':''}${v.off[i]?' off':''}${v.la[i]==='全下'&&!W?' all':''}" data-s="${i}" style="left:${p.x}px;top:${p.y.toFixed(0)}px"><span class="a" style="background-image:url(${q.av})"></span><div class="pl"><b>${q.nm}</b><small>${v.in[i]?v.st[i]:'出局'}</small></div>
      ${v.la[i]&&!W?`<u class="la${v.la[i]==='全下'?' r':''}">${v.la[i].split(' ')[0]}</u>`:''}
      ${sh?`<div class="hc sh">${v.sh[i].map((c,k)=>card(c,{k:'h'+i+k,cl:lc(c)})).join('')}</div>`:v.in[i]&&!v.fd[i]&&!v.sh?`<div class="hc">${[0,1].map(k=>card(-1,{k:'h'+i+k})).join('')}</div>`:''}
      ${W&&W.ty&&W.ty[i]?`<u class="ty">${W.ty[i]}</u>`:''}${v.bet[i]?`<span class="bt_" data-bt="${i}">${chips(v.bet[i],20,1,5)}<b>${v.bet[i]}</b></span>`:''}</div>`};
  const d=v.btn===v.me?[G.W/2-88,G.my+2]:[G.P[v.btn].x+G.P[v.btn].s*33,G.P[v.btn].y-27],wn=W?W.w.map((x,i)=>x?i:-1).filter(i=>i>=0):[];
  const big=U.rs&&my;
  return{top:S.seats.map((_,i)=>i===v.me?'':seat(i)).join('')+`<i class="dbtn" data-k="dbtn" style="left:${d[0].toFixed(0)}px;top:${d[1].toFixed(0)}px">莊</i>`,
    mid:`<div class="ptp" style="top:${G.py.toFixed(0)}px">${chips(v.pot,26,4,6)}<b><small>底池</small>${v.pot}</b></div>
      <div class="bdr" style="top:${G.by.toFixed(0)}px;--cw:${G.cw}px">${[0,1,2,3,4].map(k=>v.bd[k]!=null?card(v.bd[k],{k:'bd'+k,cl:lc(v.bd[k])}):'<i class="cd ph"></i>').join('')}</div>
      <div class="hif${W?' w':''}" style="top:${(W&&G.wy||G.by+G.cw*.71+17).toFixed(0)}px">${W?`${wn.map(nm).join('、')}${wn.length>1?' 平分':''} 贏 ${W.w.reduce((a,b)=>a+b,0)}${W.ty&&wn.length?`・${W.ty[wn[0]]}`:''}`:`第 ${v.hn}${v.HN?`／${v.HN}`:''} 手・盲注 ${v.sb}/${v.sb*2}`}</div>
      ${v.bet[v.me]?`<span class="bt_ me" data-bt="${v.me}" style="top:${G.my.toFixed(0)}px">${chips(v.bet[v.me],22,1,5)}<b>${v.bet[v.me]}</b></span>`:''}`,
    bot:`${!v.in[v.me]?`<div class="say" style="padding:30px 0">你的籌碼用完了，看其他人打完</div>`:`<div class="mec${my?' on':''}${big?' sm':''}${W&&W.w[v.me]?' wn':''}"><div class="mei"><small>我的籌碼</small><b>${v.st[v.me]}</b></div><div class="cds${v.fd[v.me]?' fd':''}">${v.h.map((c,k)=>card(c,{k:'m'+k,cl:v.sh&&W&&W.w[v.me]?lc(c):''})).join('')}</div><div class="mei rt"><small>${v.fd[v.me]?'這手':'我的牌'}</small><b>${v.fd[v.me]?'已蓋牌':v.hd||'—'}</b></div></div>`}
      ${big?`<div class="amt">${btn('st','−',{v:-1})}<b>加到 ${am}</b>${btn('st','＋',{v:1})}</div><div class="amt">${[['最小',v.mn],['半池',v.cur+Math.round((v.pot+v.need)*.5)],['一池',v.cur+v.pot+v.need],['全下',v.mx]].map(([t,x])=>`<button class="bt w" data-a="am" data-v="${x}">${t}</button>`).join('')}</div><div class="row">${btn('rs','返回',{v:0})}${btn('ok',am>=v.mx?`全下 ${am}`:`確定加到 ${am}`,{c:'g'})}</div>`
      :`<div class="row">${btn('fold','蓋牌',{off:!my})}${btn('rs','加注',{v:1,off:!my||!v.cr||v.mx<=v.cur})}${btn('call',v.need?(v.need>=v.st[v.me]?`全下跟 ${v.need}`:`跟 ${v.need}`):'過牌',{c:'g',off:!my})}</div>`}`}}
/* ---------- 荷官：一張畫布，動作播完回到待命（呼吸、眨眼、說話） ---------- */
function dealer(root){const cv=document.createElement('canvas'),c=cv.getContext('2d'),say=document.createElement('div');cv.width=FW*2;cv.height=FH*2;cv.className='dlr';say.className='dsay';root.querySelector('.bg').after(cv,say);
  let who=-1,im=null,q=[],raf=0,tm=0,cur=-1,lip=0,bye=0;
  const put=k=>{if(!im||k===cur)return;cur=k;c.clearRect(0,0,FW*2,FH*2);c.drawImage(im,k%COLS*FW*2,(k/COLS|0)*FH*2,FW*2,FH*2,0,0,FW*2,FH*2)};
  const rest=()=>{clearTimeout(tm);if(bye||!root.isConnected)return;if(!raf&&!document.hidden){const t=performance.now(),b=t%3900<130,a=(t/1000%3.4)/3.4*8|0;put(t<lip&&(t/150|0)%2?CL.talk[0]:b?CL.blink[0]:CL.idle[0]+a)}tm=setTimeout(rest,performance.now()<lip?75:130)};
  const step=t=>{raf=0;if(!root.isConnected)return;while(q.length&&t>=q[0].t+q[0].d)q.shift();const a=q[0];if(!a){rest();return}if(t>=a.t){const[f,n]=CL[a.k];put(f+Math.min(n-1,(t-a.t)/a.d*n|0))}raf=requestAnimationFrame(step)};
  return{get on(){return!!im},get who(){return who},
    play(k,d,w=0){if(!live())return;const t=performance.now()+w,l=q[q.length-1];if(l&&t<l.t+l.d*.6)return;q.push({k,d,t});if(!raf)raf=requestAnimationFrame(step)},
    say(t,ms=2300){if(!live()||!im)return;lip=performance.now()+Math.min(1500,300+t.length*90);say.textContent=t;say.classList.add('on');clearTimeout(say._t);say._t=setTimeout(()=>say.classList.remove('on'),ms);rest()},
    sit(w,f){if(w===who)return;who=w;const o=PLT.img('dealer-'+w),go=()=>{if(who!==w||!root.isConnected)return;const mv=im&&live();cv.style.opacity=0;setTimeout(()=>{if(who!==w)return;im=o.el;cur=-1;rest();cv.style.opacity=1;f&&f()},mv?280:0)};rdy=()=>o.el.decode().then(go,go);/* 圖很大，先解好再上場才不會頓一下 */if(o.ok)rdy();else o.el.addEventListener('load',rdy,{once:true})},
    stop(){bye=1;cancelAnimationFrame(raf);clearTimeout(tm)}}}
/* ---------- 補演動作 ---------- */
const EZ='cubic-bezier(.2,.75,.3,1)';
function fx(root){const L=root.querySelector('.fxl'),R0=()=>root.getBoundingClientRect(),at=e=>{if(!e)return null;const a=R0(),b=e.getBoundingClientRect();return b.width?{x:b.left-a.left+b.width/2,y:b.top-a.top+b.height/2,w:b.width}:null},q=s=>root.querySelector(s),
  hid={};/* 還在飛的東西：真的那張先藏起來，飛到才露出來 */
  const sync=()=>{const t=performance.now();for(const k in hid){const e=q(k);if(t>=hid[k]){delete hid[k];if(e)e.style.visibility=''}else if(e)e.style.visibility='hidden'}},
  hide=(k,ms)=>{hid[k]=performance.now()+ms;const e=q(k);if(e)e.style.visibility='hidden';setTimeout(sync,ms+8)},
  /* 一個東西從 a 飛到 b，轉 r 度、大小 z0→z1 */
  fly=(h,a,b,o={})=>{if(!a||!b)return;L.insertAdjacentHTML('beforeend',h);const e=L.lastElementChild;e.classList.add('hfl');const T=(p,z,r)=>`translate(${p.x}px,${p.y}px) translate(-50%,-50%) rotate(${r}deg) scale(${z})`;const m=e.animate([{transform:T(a,o.z0||1,o.r0||0),opacity:o.a0==null?1:o.a0},{transform:T(b,o.z1||1,o.r1||0),opacity:o.a1==null?1:o.a1}],{duration:o.d||300,delay:o.w||0,easing:o.e||EZ,fill:'both'});m.onfinish=m.oncancel=()=>e.remove()};
  return{at,q,hide,sync,fly}}
const back=w=>`<i class="cd cb" style="--cw:${w}px"></i>`;
const deck=G=>({x:G.W/2+36*G.dz/.86*.95,y:(CUT+6)*G.dz});
function dealAnim(A,v,n,G){const o=[];for(let r=0;r<2;r++)for(let j=1;j<=n;j++){const i=(v.btn+j)%n;if(v.in[i])o.push([i,r])}const st=clamp(950/o.length,55,120),D=deck(G);let lk=-999;
  o.forEach(([i,r],k)=>{const key=i===v.me?`.mec [data-k="m${r}"]`:`[data-s="${i}"] [data-k="h${i}${r}"]`,b=A.f.at(A.f.q(key));if(!b)return;const w=k*st,me=i===v.me;A.f.fly(back(me?78:24),D,b,{w,d:me?330:250,z0:me?.3:.9,r0:-20,r1:me?0:200+r*12-6});A.f.hide(key,w+(me?330:250));if(me)setTimeout(()=>{const e=A.f.q(key);e&&e.animate([{transform:'perspective(500px) rotateY(80deg)',filter:'brightness(.6)'},{transform:'none',filter:'none'}],{duration:170,easing:'ease-out'})},w+330);
    if(w-lk>=170){lk=w;A.d.play('deal'+(me?'C':G.P[i].s>0?'L':'R'),Math.max(165,st),w)}});return o.length*st+250}
const clone=(v,i,sz,h=5)=>`<span class="bt_ htc">${chips(v,sz||20,1,h)}</span>`;
function betAnim(A,i,amt,v,w=0){const k=`[data-bt="${i}"]`,b=A.f.at(A.f.q(k+' .chs')),a=i===v.me?A.f.at(A.f.q('.mec .mei b')):A.f.at(A.f.q(`[data-s="${i}"] .a`));if(!b||!a)return;A.f.fly(clone(amt,i),a,b,{w,d:240,a0:.4});A.f.hide(k,w+230)}
function gather(A,bets,pos,G){const t={x:G.W/2,y:G.py-6};let c=0;bets.forEach((x,i)=>{if(x&&pos[i]){A.f.fly(clone(x,i),pos[i],t,{w:90+c*18,d:360,z1:.9,a1:.2,e:'cubic-bezier(.5,0,.3,1)'});c++}});if(c)A.d.play('gather',520)}
const says=(A,t,p=1)=>{if(Math.random()<p)A.d.say(t)};
/* 桌上公牌有什麼看頭 */
const look=bd=>{const r={},s={};bd.forEach(c=>{r[rk(c)]=(r[rk(c)]||0)+1;s[su(c)]=(s[su(c)]||0)+1});const p=Object.keys(r).filter(k=>r[k]>1).pop(),f=Object.values(s).some(k=>k>=3);return f?'同花有機會喔':p?`桌上一對 ${RN(+p)}`:Math.max(...bd.map(rk))<9?'都是小牌':''};
function street(A,v,G,from){const D=deck(G),nw=v.bd.length-from,s0=A.f.at(A.f.q(`[data-k="bd${from}"]`));if(!s0)return;A.d.play('flip',560);
  for(let k=0;k<nw;k++){const key=`[data-k="bd${from+k}"]`,b=A.f.at(A.f.q(key));A.f.fly(back(G.cw),D,s0,{w:60+k*26,d:220,z0:.55,r0:-14});A.f.hide(key,290+k*26);
    setTimeout(()=>{const e=A.f.q(key);e&&b&&e.animate([{transform:`translateX(${s0.x-b.x}px) perspective(420px) rotateY(-88deg)`,filter:'brightness(.65)'},{transform:`translateX(${(s0.x-b.x)*.35}px) perspective(420px) rotateY(-20deg)`,offset:.55},{transform:'none',filter:'none'}],{duration:250+k*50,easing:'ease-out'})},292+k*26)}
  const t=look(v.bd);setTimeout(()=>{t?says(A,t,.75):from?says(A,from===3?'第四張':'最後一張',.5):says(A,'三張公牌',.6)},420)}
function award(A,v,n,G,w){const ws=v.win.w.map((x,i)=>x?i:-1).filter(i=>i>=0),a={x:G.W/2,y:G.py-6};if(!ws.length)return;
  A.d.play('push'+(ws.length>1?'C':dir(v,ws[0],n)),640,w);ws.forEach((i,j)=>{const b=i===v.me?A.f.at(A.f.q('.mec .mei b')):A.f.at(A.f.q(`[data-s="${i}"] .a`));for(let k=0;k<4;k++)A.f.fly(clone(Math.max(10,Math.round(v.win.w[i]/4)),i,22,2),{x:a.x+(k-1.5)*14,y:a.y},b,{w:w+230+k*55+j*40,d:430,a1:.35,z1:.8,e:'cubic-bezier(.45,0,.25,1)'})});
  clearTimeout(A.pt);A.pt=setTimeout(()=>A.root.classList.add('paid'),w+300);const t=v.win.ty&&v.win.ty[ws[0]];setTimeout(()=>A.d.say(ws.length>1?'平手，底池平分':ws[0]===v.me?t?`${t}，恭喜！`:'這一池是你的':t?`${nm(ws[0])}，${t}`:`${nm(ws[0])}收下底池`,2600),w+200)}
/* 每次畫面更新後：跟上一次比，少了什麼、多了什麼，補演出來 */
function after(v,S,root){let A=root._ht;if(!A){root.style.setProperty('--ht',root.clientHeight+'px');A=root._ht={root,f:fx(root),d:dealer(root)}}const n=S.seats.length,G=geo(v,n),p=A.p,win=!!v.win;
  root.classList.toggle('rsz',!!S.ui.rs&&v.w.includes(v.me));root.style.setProperty('--tk',G.k);root.style.setProperty('--dz',G.dz);
  A.p={hn:v.hn,ph:v.ph,bet:v.bet.slice(),fd:v.fd.slice(),la:v.la.slice(),bd:v.bd.length,win,w:v.w.length,me:v.me,sb:v.sb};
  const ps=[];root.querySelectorAll('[data-bt]').forEach(e=>{ps[+e.dataset.bt]=A.f.at(e.querySelector('.chs'))});const op=A.pos||[];A.pos=v.bet.some(x=>x)?ps:op;
  const wh=Math.floor((v.hn-1)/6)%2,hi=()=>{if(!A.hi||A.hi!==wh+1){const f=!A.hi;A.hi=wh+1;setTimeout(()=>A.d.say(f?`我是${WHO[wh]}，祝大家好手氣`:`換手，我是${WHO[wh]}`),f?1300:200)}};A.d.sit(wh,hi);
  if(v.hn!==(p||{}).hn||!win){if(!win)root.classList.remove('paid');clearTimeout(win?0:A.pt)}
  if(!live()||p&&p.me!==v.me){A.f.sync();return}
  const fresh=!p?v.ph===0&&!win&&!v.la.some((x,i)=>x&&!/盲/.test(x)&&i!==v.me):v.hn!==p.hn;
  if(fresh){const ms=dealAnim(A,v,n,G);v.bet.forEach((x,i)=>{if(x)betAnim(A,i,x,v,40)});if(p){if(v.sb>p.sb)A.d.say(`盲注升到 ${v.sb}／${v.sb*2}`);else if(v.HN&&v.hn===v.HN)A.d.say('最後一手');else says(A,['發牌囉','新的一手','請看牌'][v.hn%3],.35)}}
  else if(p){if(!win)v.bet.forEach((x,i)=>{if(x>p.bet[i])betAnim(A,i,x-p.bet[i],v)});
    v.fd.forEach((x,i)=>{if(x&&!p.fd[i]){const a=i===v.me?{x:G.W/2,y:G.H-120}:{x:G.P[i].x+G.P[i].s*36,y:G.P[i].y+6};for(let k=0;k<2;k++)A.f.fly(back(24),a,deck(G),{w:k*40,d:340,a1:0,r1:160,z1:.8})}});
    v.la.forEach((x,i)=>{if(x==='全下'&&p.la[i]!=='全下')A.d.say(`${nm(i)}全下！`)});
    const end=!v.w.length&&p.w&&!win&&v.bet.some(x=>x);if(end)gather(A,v.bet,A.pos,G);
    if(v.bd.length>p.bd&&!win)street(A,v,G,p.bd);
    if(win&&!p.win){const g=p.bet.some(x=>x)&&p.w;if(g)gather(A,p.bet,op,G);award(A,v,n,G,g?380:v.sh?700:120)}}
  A.f.sync()}
/* 說「跟、過、蓋」的泡泡拿掉：座位上已經有標籤，泡泡會蓋住牌 */
function cast(m,S){if(m.k==='say'&&/^(蓋牌|過牌|跟 \d|加到 \d|全下)/.test(m.t))S.root.querySelectorAll(`.bub[data-b="${m.i}"]`).forEach(e=>e.remove())}
const bg=b=>{const q=PLT.img('poker'),go=()=>{b.style.setProperty('--tbl',`url("${PLT.url('poker')}")`);b.classList.add('ok')};if(q.ok)go();else q.el.addEventListener('load',go);PLT.img('dealer-0')};
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(PT.S&&PT.S.gid==='holdem')PT.draw()},120)});
document.body.insertAdjacentHTML('beforeend',`<style>
.g-holdem .bg{background:#1a0c0f;box-shadow:none}.g-holdem .bg::before{inset:calc(112px*var(--tk,1)) 12px calc(102px*var(--tk,1));border-radius:170px;opacity:1;background:#1a5c41;box-shadow:inset 0 0 0 26px #3d2018}.g-holdem .bg::after{display:none}
.g-holdem .bg.ok::before{display:none}.g-holdem .bg.ok{border:0 solid #0000;border-image:var(--tbl) 39% 0 32.5% fill/calc(300px*var(--tk,1)) 0 calc(250px*var(--tk,1))/0 stretch}
.g-holdem .dlr{position:absolute;left:50%;top:0;width:${FW}px;height:${FH}px;margin-left:-${FW/2}px;transform-origin:50% 0;transform:scale(var(--dz,.86));pointer-events:none;transition:opacity .28s}
.g-holdem .dsay{position:absolute;left:calc(50% + 46px*var(--dz,.86));top:10px;z-index:7;max-width:calc(50% - 46px);background:#fffaf0;color:#33241a;font-weight:800;font-size:13.5px;line-height:1.35;padding:6px 11px;border-radius:13px 13px 13px 3px;box-shadow:0 3px 10px #0007;opacity:0;scale:.8;transform-origin:0 100%;transition:opacity .15s,scale .15s;pointer-events:none}.g-holdem .dsay.on{opacity:1;scale:1}
.g-holdem .st{width:0;height:0;margin:0;transition:none}.g-holdem .st.out{opacity:1}.g-holdem .st.out .a,.g-holdem .st.out .pl{filter:grayscale(.7) brightness(.66)}
.g-holdem .st .a{position:absolute;left:-23px;top:-31px;margin:0;box-shadow:0 0 0 2px #120a0c,0 0 0 3.5px #b98a48,0 5px 10px #000b}
.g-holdem .st .pl{position:absolute;left:-32px;top:15px;width:64px;padding:1px 2px 3px;border-radius:9px;background:#140d12e8;box-shadow:0 2px 6px #0008,inset 0 0 0 1px #ffffff1c}
.g-holdem .st .pl b{margin:0;font-size:12.5px;line-height:15px}.g-holdem .st .pl small{font-size:13px;line-height:15px;font-weight:800;font-variant-numeric:tabular-nums}
.g-holdem .st.on .a{box-shadow:0 0 0 2px #120a0c,0 0 0 5px #ffd166,0 0 22px 7px #ffd166aa}.g-holdem .st.on .pl{background:#ffd166}.g-holdem .st.on .pl b,.g-holdem .st.on .pl small{color:#2a1a00;text-shadow:none}
.g-holdem .st.on:not(.wn) .a::before{content:"";position:absolute;inset:-9px;border-radius:50%;border:2.5px solid #ffe7a8;animation:htp 1s infinite ease-out}@keyframes htp{0%{scale:.92;opacity:1}100%{scale:1.3;opacity:0}}
.g-holdem .st.all .a{box-shadow:0 0 0 2px #120a0c,0 0 0 4.5px #e8404a,0 5px 10px #000b}
.g-holdem u{text-decoration:none}.g-holdem .st .la{position:absolute;left:0;top:-40px;transform:translateX(-50%);padding:0 7px;border-radius:8px;background:#f7f3e6;color:#2a2236;font-size:12px;font-weight:800;line-height:17px;white-space:nowrap;box-shadow:0 2px 4px #0008}.g-holdem .st .la.r{background:#e8404a;color:#fff}.g-holdem .st.out .la{background:#3a3540;color:#c9c3cf}
.g-holdem .hc{position:absolute;top:-19px;display:flex;--cw:22px}.g-holdem .sl .hc{left:25px}.g-holdem .sr .hc{right:25px}.g-holdem .hc .cd+.cd{margin-left:-9px;rotate:9deg}.g-holdem .hc .cd:first-child{rotate:-5deg}
.g-holdem .hc.sh{--cw:33px;top:-28px;z-index:3}.g-holdem .hc.sh .cd+.cd{margin-left:-5px;rotate:4deg}.g-holdem .hc.sh .cd:first-child{rotate:-3deg}
.g-holdem .st .ty{position:absolute;top:13px;padding:0 8px;border-radius:9px;background:#0b1220e0;color:#ffe2a0;font-size:12.5px;font-weight:800;line-height:19px;white-space:nowrap;z-index:4}.g-holdem .sl .ty{left:35px}.g-holdem .sr .ty{right:35px}.g-holdem .wn .ty{background:#ffd166;color:#2a1a00}
.g-holdem .chs{display:block;flex:none;filter:drop-shadow(0 2px 2px #000a)}
.g-holdem .bt_{position:absolute;display:flex;align-items:flex-end;gap:3px}.g-holdem .bt_ b{display:block;margin:0;font-size:14px;line-height:19px;font-weight:900;color:#fff3cf;text-shadow:0 1px 2px #000,0 0 4px #000a;font-variant-numeric:tabular-nums;overflow:visible}
.g-holdem .sl .bt_{left:36px;bottom:-39px}.g-holdem .sr .bt_{right:36px;bottom:-39px;flex-direction:row-reverse}.g-holdem .bt_.me{left:50%;transform:translate(-50%,-50%)}.g-holdem .bt_.me b{font-size:16px}
.g-holdem .hfl{position:absolute;left:0;top:0;bottom:auto;right:auto;will-change:transform}
.g-holdem .dbtn{position:absolute;width:22px;height:22px;margin:-11px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff,#efe6d2 60%,#c9bb9c);color:#5a1420;font:900 12.5px/22px inherit;font-family:inherit;font-style:normal;text-align:center;box-shadow:0 2px 0 #9a8a68,0 4px 5px #0009,inset 0 0 0 1.5px #a8202e}
.g-holdem .ptp{position:absolute;left:50%;transform:translate(-50%,-50%);display:flex;align-items:flex-end;gap:7px;white-space:nowrap}.g-holdem .ptp b{font-size:23px;line-height:26px;font-weight:900;color:#ffe2a0;text-shadow:0 2px 4px #000c;font-variant-numeric:tabular-nums}.g-holdem .ptp small{display:block;font-size:12.5px;line-height:14px;color:#e9f3ec}
.g-holdem .ptp,.g-holdem .ptp .chs{transition:opacity .25s}.g-holdem.paid .ptp{opacity:0}
.g-holdem .bdr{position:absolute;left:50%;transform:translate(-50%,-50%);display:flex;gap:4px}.g-holdem .bdr .cd{filter:drop-shadow(0 3px 3px #0009)}.g-holdem .cd.ph{background:#0000;border:1.5px solid #f3dca066;border-radius:5px;filter:none}
.g-holdem .cd.dim{filter:brightness(.5)}.g-holdem .cd.lit{filter:drop-shadow(0 0 1px #ffd166) drop-shadow(0 0 6px #ffc43a)}.g-holdem .bdr .lit{translate:0 -5px}
.g-holdem .hif{position:absolute;left:50%;transform:translateX(-50%);padding:1px 10px;border-radius:10px;font-size:13px;line-height:20px;color:#dcebe2;background:#06261a8c;white-space:nowrap}.g-holdem .hif.w{z-index:5;background:#ffd166;color:#2a1a00;font-size:16px;font-weight:900;line-height:26px;width:max-content;max-width:262px;white-space:normal;text-align:center;line-height:22px;padding:3px 12px;animation:htw .3s .5s both}@keyframes htw{from{opacity:0;scale:.8}}
.g-holdem .mec{display:flex;align-items:center;justify-content:center;gap:8px}.g-holdem .mec .cds{--cw:78px;gap:0;transition:opacity .2s;padding:0 4px}.g-holdem .mec .cds .cd{filter:drop-shadow(0 4px 5px #000a)}.g-holdem .mec .cds .cd.lit{filter:drop-shadow(0 0 8px #ffc43a)}.g-holdem .mec .cds .cd+.cd{margin-left:-20px;rotate:5deg}.g-holdem .mec .cds .cd:first-child{rotate:-5deg}.g-holdem .mec .cds.fd{opacity:.45}.g-holdem .mec.sm .cds{--cw:52px}.g-holdem.rsz .bot{padding-top:9px;border-radius:16px 16px 0 0;background:#1a0f14f2;box-shadow:0 -1px 0 #b98a4877}
.g-holdem .mei{flex:1;min-width:0;padding:4px 9px 6px;border-radius:12px;background:#140d12e0;box-shadow:inset 0 0 0 1px #ffffff1c;line-height:1.3}.g-holdem .mei b{display:block;font-size:20px;color:#ffe2a0;white-space:nowrap;font-variant-numeric:tabular-nums}.g-holdem .mei small{display:block;font-size:12.5px;color:#d9d2dc}.g-holdem .mei.rt{text-align:right}
.g-holdem .mec.on .mei{box-shadow:inset 0 0 0 2px #ffd166}.g-holdem .mec.on .cds{filter:drop-shadow(0 0 9px #ffd16699)}.g-holdem .mec.wn .mei:first-child{background:#ffd166}.g-holdem .mec.wn .mei:first-child *{color:#2a1a00}
@media (max-height:690px){.g-holdem .st .ty{top:5px}.g-holdem .sl .bt_,.g-holdem .sr .bt_{bottom:-28px}.g-holdem .st .la{top:-34px}.g-holdem .mec .cds{--cw:66px}.g-holdem .st .a{width:40px;height:40px;left:-20px;top:-26px}.g-holdem .st .pl{top:10px}}
@media (prefers-reduced-motion:reduce){.g-holdem .st.on .a::before{animation:none!important}}
</style>`);
return{paint,after,cast,bg,best,chips}})();
