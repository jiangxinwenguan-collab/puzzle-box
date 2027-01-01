/* ===== 家庭聚會・牌桌類（二）：變色接龍、排七、抽鬼牌、撿紅點、心臟病、吹牛骰 ===== */
(()=>{const {def,ring,card,hand,btn,deck,byRank,rk,su,RN,SY,SN,cn,nm,shuf,rule,svgU}=PT,{goer,total,toggle}=PT.K,R=Math.random;
document.body.insertAdjacentHTML('beforeend',`<style>
.pty .cd.uc{filter:drop-shadow(0 2px 2px #0007)}.pty .dp{position:relative;border:0;background:none;padding:0}.pty .dp .cd+.cd{position:absolute;left:3px;top:-3px}.pty .dp small{display:block;font-size:12px;color:#ffe2a0;margin-top:3px}
.pty .dsk{display:flex;align-items:center;justify-content:center;gap:22px;--cw:78px}
.pty .pk4{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:220px}.pty .pk4 button{height:74px;border:0;border-radius:16px;display:grid;place-items:center}
.pty .dir{position:absolute;left:50%;top:40%;width:230px;height:150px;margin:-75px 0 0 -115px;opacity:.32}
.pty .s7{display:flex;justify-content:center;gap:9px;--cw:64px}.pty .s7>div{display:flex;flex-direction:column;align-items:center}.pty .s7 .cd{margin-bottom:calc(var(--h)*1px - var(--cw)*1.42)}.pty .s7 .cd:last-child{margin-bottom:0}.pty .s7 .gh{opacity:.16;filter:none}
.pty .fan{display:flex;justify-content:center;--cw:62px;padding:16px 8px 0;flex-wrap:nowrap}.pty .fan .cd{transition:translate .15s}.pty .fan .cd.pk{translate:0 -16px}
.pty .ptf{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;--cw:52px;padding:0 14px}.pty .cd.hit{outline:3px solid #ffd166;border-radius:7px;animation:pth .7s infinite alternate}.pty .cd.hot2{outline:3px solid #7ee0a0;border-radius:7px}
.pty .slap{display:block;width:210px;height:210px;margin:0 auto;border-radius:50%;border:0;background:#e8404a;color:#fff;font-size:34px;font-weight:900;box-shadow:0 10px 0 #8a1a24,0 18px 30px #000a}.pty .slap:active{translate:0 8px;box-shadow:0 2px 0 #8a1a24}
.pty .cnt{font-size:64px;font-weight:900;line-height:1;text-shadow:0 4px 10px #000a}
.pty .dcs{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}.pty .die{display:inline-block;vertical-align:middle;width:var(--dz,52px);aspect-ratio:1;background:center/100% no-repeat;filter:drop-shadow(0 3px 3px #0008)}.pty .die.m{border-radius:12px;outline:3px solid #ffd166}
.pty .bdp{display:flex;align-items:center;gap:10px;justify-content:center}.pty .bdp .bt{flex:none;width:54px}.pty .bdp b{font-size:26px;min-width:84px;text-align:center}
.pty .fcs{display:flex;gap:6px;justify-content:center;margin-top:8px}.pty .fcs button{border:0;border-radius:12px;padding:3px;background:none;width:50px;height:50px}.pty .fcs button.on{background:#ffd166}.pty .fcs .die{--dz:44px}
.pty.g-pliar .st .lb{display:inline-block;margin-top:2px;padding:1px 7px;border-radius:10px;background:#0b1220d0;color:#ffe9b8;font-size:13px;line-height:20px;white-space:nowrap}.pty.g-pliar .st .lb .die{--dz:18px;margin-left:2px;vertical-align:-4px}
.pty.g-pliar .st[data-a]{cursor:pointer;pointer-events:auto}.pty.g-pliar .st.pk .a{box-shadow:0 0 0 4px #ff5a62,0 4px 12px #000a}.pty.g-pliar .st.low .lb{margin-top:28px}.pty.g-pliar .st.pk{z-index:2}.pty.g-pliar .st.pk .lb{background:#e8404a;color:#fff}
.pty.g-pliar .bt .die{--dz:20px;margin-left:2px;vertical-align:-5px}
.pty .cup{width:92px;height:92px;margin:0 auto;border-radius:20px 20px 34px 34px/20px 20px 50px 50px;background:linear-gradient(90deg,#5a2418,#a84a30 40%,#4a1c12);box-shadow:inset 0 10px 0 #d89a4a,0 8px 14px #000a}
</style>`);

/* ---------- 變色接龍：四色＋四種形狀（紅圓、藍方、綠三角、黃星），看形狀也分得出來 ---------- */
/* 牌號 0～107：每色 25 張（0 一張、1～9 各兩張、跳過／反轉／加二各兩張），變色 4、變色加四 4 */
const UV=[0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12],uc=c=>c<100?c/25|0:4,uv=c=>c<100?UV[c%25]:c<104?13:14;
const UCOL=['#e0453a','#2f74d8','#2f9e58','#f0b020'],UN=['紅圓','藍方','綠三角','黃星'],UT=v=>v<10?String(v):['跳過','反轉','加二','變色','加四'][v-10];
const shp=(k,x,y,z,f)=>k===0?`<circle cx="${x}" cy="${y}" r="${z*.46}" fill="${f}"/>`:k===1?`<rect x="${x-z*.42}" y="${y-z*.42}" width="${z*.84}" height="${z*.84}" rx="${z*.1}" fill="${f}"/>`:k===2?`<path d="M${x} ${y-z*.46}L${x+z*.5} ${y+z*.4}H${x-z*.5}Z" fill="${f}" stroke="${f}" stroke-width="${z*.08}" stroke-linejoin="round"/>`:`<path transform="translate(${x} ${y}) scale(${z/100})" d="M0-52L15-18L52-15L23 9L33 46L0 25L-33 46L-23 9L-52-15L-15-18Z" fill="${f}" stroke="${f}" stroke-width="6" stroke-linejoin="round"/>`;
const ucSvg=c=>{const k=uc(c),v=uv(c),W='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142" font-family="system-ui,sans-serif" font-weight="900">',bg=k<4?UCOL[k]:'#262a3c';
  const four=(x,y,z)=>[0,1,2,3].map(q=>`<g>${shp(q,x+(q%2?1:-1)*z,y+(q>1?1:-1)*z,z*1.55,UCOL[q])}</g>`).join('');
  const m=v<10?`<text x="50" y="96" font-size="72" text-anchor="middle" fill="${UCOL[k]}">${v}</text>`:v===10?`<circle cx="50" cy="71" r="24" fill="none" stroke="${UCOL[k]}" stroke-width="9"/><path d="M34 88L66 54" stroke="${UCOL[k]}" stroke-width="9"/>`:v===11?`<path d="M30 62H62L52 50M70 80H38L48 92" fill="none" stroke="${UCOL[k]}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`:v===12?`<text x="50" y="90" font-size="54" text-anchor="middle" fill="${UCOL[k]}">+2</text>`:v===13?four(50,71,15):four(50,58,11)+`<text x="50" y="106" font-size="28" text-anchor="middle" fill="#262a3c">+4</text>`;
  const t=v<10?v:v===10?'⊘':v===11?'⇄':v===12?'+2':v===13?'變':'+4';
  return W+`<rect x="1" y="1" width="98" height="140" rx="11" fill="#fffdf6" stroke="#8a8478"/><rect x="6" y="6" width="88" height="130" rx="8" fill="${bg}"/><path d="M6 6H94V60L6 110Z" fill="#ffffff" opacity=".13"/><ellipse cx="50" cy="71" rx="35" ry="47" transform="rotate(14 50 71)" fill="#fffdf6"/>${m}<text x="18" y="29" font-size="21" text-anchor="middle" fill="#fff">${t}</text>${k<4?shp(k,18,42,15,'#fff'):''}<g transform="rotate(180 50 71)"><text x="18" y="29" font-size="21" text-anchor="middle" fill="#fff">${t}</text></g></svg>`};
const uBack='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142"><rect x="1" y="1" width="98" height="140" rx="11" fill="#fffdf6" stroke="#8a8478"/><rect x="6" y="6" width="88" height="130" rx="8" fill="#262a3c"/>'+[0,1,2,3].map(q=>shp(q,50+(q%2?17:-17),71+(q>1?17:-17),27,UCOL[q])).join('')+'</svg>';
const ucl=c=>'uc '+(c<0?rule('ub',svgU(uBack)):rule('u'+c,svgU(ucSvg(c))));
const ucard=(c,o={})=>`<${o.a?'button':'i'} class="cd ${ucl(c)} ${o.cl||''}"${o.k?` data-k="${o.k}"`:''}${o.f?` data-f='${o.f}'`:''}${o.a?` data-a="${o.a}" data-v="${c}" aria-label="${c<0?'牌堆':(uc(c)<4?UN[uc(c)]:'')+UT(uv(c))}"`:''}></${o.a?'button':'i'}>`;
const usrt=a=>a.sort((x,y)=>uc(x)-uc(y)||uv(x)-uv(y));
const uok=(s,c)=>{if(s.pen){return s.stk&&(uv(c)===14||uv(c)===12&&uv(s.top)===12)}return uc(c)===4||uc(c)===s.col||uv(c)===uv(s.top)&&uv(c)<13};
const udraw=(s,i,k)=>{const g=[];for(;k--;){if(!s.dk.length){s.dk=shuf(s.dis);s.dis=[]}if(!s.dk.length)break;const c=s.dk.pop();s.h[i].push(c);g.push(c)}usrt(s.h[i]);return g};
const udeal=(s,X)=>{let d=shuf([...Array(108).keys()]);while(uc(d[d.length-1])===4||uv(d[d.length-1])>9)d=shuf(d);s.top=d.pop();s.col=uc(s.top);s.dis=[];s.h=[...Array(X.n)].map(()=>usrt(d.splice(0,7)));s.dk=d;s.dir=1;s.pen=0;s.got=-1;s.one=-1;s.ph='go';s.fin=null;s.turn=s.st0==null?Math.floor(R()*X.n):s.st0};
const ustep=(s,X,k=1)=>{for(;k--;)s.turn=(s.turn+s.dir+X.n)%X.n;s.got=-1};
def('pcolor',goer({min:2,max:8,fill:4,felt:'plum',tl:25,tip:'留著變色牌最後用，剩兩張時記得先按「喊一張」',
  init(X){const s={sc:Array(X.n).fill(0),rd:1,RD:X.opt.rd||3,stk:X.opt.stk===0?0:1};udeal(s,X);return s},
  wait:s=>s.ph==='go'?[s.turn]:[],
  act(s,i,a,X){if(s.ph!=='go')return false;
    if(a.k==='catch'){const t=s.one;if(t<0||t===i)return false;s.one=-1;udraw(s,t,2);X.say(i,`抓到 ${X.nm(t)}！`);X.cast({k:'pop',t:'沒喊一張！',d:`${X.nm(t)} 多拿 2 張`,c:'#ff9a8a'});return}
    if(i!==s.turn)return false;
    if(a.k==='draw'){if(s.pen){const k=s.pen;s.pen=0;udraw(s,i,k);X.say(i,`拿 ${k} 張`);X.snd('bad');if(s.one>=0&&s.one!==i)s.one=-1;ustep(s,X);return}if(s.got>=0)return false;const g=udraw(s,i,1);X.snd('card');if(g.length&&uok(s,g[0])){s.got=g[0];return}X.say(i,'抽一張');ustep(s,X);return}
    if(a.k==='pass'){if(s.got<0)return'先抽一張才能過';ustep(s,X);return}
    if(a.k==='play'){const c=a.c;if(!s.h[i].includes(c))return false;if(s.got>=0&&c!==s.got)return'這次只能出剛抽到的那張';if(!uok(s,c))return s.pen?`要接加牌，或拿 ${s.pen} 張`:'顏色或數字要一樣';if(uc(c)===4&&!(a.col>=0&&a.col<4))return false;
      s.h[i].splice(s.h[i].indexOf(c),1);s.dis.push(s.top);s.top=c;s.col=uc(c)===4?a.col:uc(c);s.from=i;s.one=-1;X.snd('card');const v=uv(c);if(uc(c)===4)X.say(i,`變${UN[a.col]}！`);
      if(s.h[i].length===1){if(a.call)X.say(i,'剩一張！');else s.one=i}
      if(!s.h[i].length){const ls=s.h.map(h=>h.reduce((q,c)=>q+(uv(c)<10?uv(c):uv(c)<13?20:50),0)),sum=ls.reduce((a,b)=>a+b,0);s.sc[i]+=sum;s.fin={i,ls,sum};s.ph='end';s.st0=i;s.until=X.wait(4600);X.snd('win');return}
      if(v===12)s.pen+=2;if(v===14)s.pen+=4;
      if(v===11){s.dir*=-1;if(X.n===2){ustep(s,X,2);return}}
      if(v===10){ustep(s,X,2);return}
      ustep(s,X);if(s.pen&&!s.stk){const k=s.pen,t=s.turn;s.pen=0;udraw(s,t,k);X.say(t,`拿 ${k} 張`);ustep(s,X)}return}
    return false},
  go(s,X){if(s.rd>=s.RD){s.over=total(s,X);return}s.rd++;udeal(s,X)},
  think:(s,i,X)=>900+R()*900,
  bot(s,i,X){const lv=X.lv(i),h=s.h[i],p=(s.got>=0?[s.got]:h).filter(c=>uok(s,c));if(s.one>=0&&s.one!==i&&R()<[.25,.5,.8][lv])return{k:'catch'};if(!p.length)return s.got>=0?{k:'pass'}:{k:'draw'};const n=[0,1,2,3].map(k=>h.filter(c=>uc(c)===k).length),nxt=s.h[(s.turn+s.dir+X.n)%X.n].length;p.sort((a,b)=>{const w=c=>{const v=uv(c);return(v===14?(nxt<3?40:-20):v===13?-12:v>9?(nxt<4?25:6):v)+(uc(c)<4?n[uc(c)]*2:0)+R()*[30,8,2][lv]};return w(b)-w(a)});return{k:'play',c:p[0],col:n.indexOf(Math.max(...n)),call:R()<[.7,.88,.97][lv]?1:0}},
  view:(s,i)=>({h:s.h[i],n:s.h.map(h=>h.length),top:s.top,col:s.col,dir:s.dir,pen:s.pen,got:s.turn===i?s.got:-1,one:s.one,dk:s.dk.length,sc:s.sc,rd:s.rd,RD:s.RD,fin:s.fin,stk:s.stk,from:s.from}),
  paint(v,S){const my=v.w.includes(v.me),U=S.ui,s=v,ok=c=>my&&(v.got<0||c===v.got)&&uok(s,c);if(!my)U.pk=null;const cl2=UCOL[v.col];
    const W=(S.root?S.root.clientWidth:380)-28,n=v.h.length,cw=n>14?50:58,two=n>11,ln=two?[v.h.slice(0,Math.ceil(n/2)),v.h.slice(Math.ceil(n/2))]:[v.h];
    return{top:ring(v,i=>({em:v.n[i],red:v.n[i]===1,sub:`${v.sc[i]} 分`})),
      mid:v.fin?`<div class="ovl2"><div class="pn"><h4>${nm(v.fin.i)}出完了，+${v.fin.sum}</h4>${v.sc.map((x,i)=>`<div class="lr"><b>${nm(i)}</b><em>剩 ${v.fin.ls[i]} 分的牌</em><em>共 ${x}</em></div>`).join('')}</div></div>`
      :U.pk!=null?`<div class="cen" style="z-index:5"><span class="tag">要變成什麼顏色？</span><div class="pk4">${[0,1,2,3].map(k=>`<button data-a="col" data-v="${k}" style="background:${UCOL[k]}" aria-label="${UN[k]}"><svg width="44" height="44" viewBox="0 0 44 44">${shp(k,22,22,36,'#fff')}</svg></button>`).join('')}</div></div>`
      :`<svg class="dir" viewBox="0 0 230 150" fill="none" stroke="${cl2}" stroke-width="7" stroke-linecap="round"><g${v.dir<0?' transform="translate(230 0) scale(-1 1)"':''}><path d="M20 60C40 0 190 0 210 60M210 60l-18-9M210 60l8-19"/><path d="M210 92C190 150 40 150 20 92M20 92l18 9M20 92l-8 19"/></g></svg><div class="cen" style="top:41%"><div class="dsk"><button class="dp" data-a="draw"${my&&v.got<0?'':' disabled'} aria-label="抽牌">${ucard(-1)}${ucard(-1)}<small>${v.pen?`拿 ${v.pen} 張`:`剩 ${v.dk}`}</small></button><div>${ucard(v.top,{k:'u'+v.top,f:v.from==null?'':v.from===v.me?'.hand':`[data-s="${v.from}"]`})}<small style="display:block;font-size:13px;font-weight:800;margin-top:5px;color:${cl2};filter:brightness(1.35)">現在：${UN[v.col]}</small></div></div></div>`,
      bot:`<div class="say">${my?v.pen?`接加牌，或拿 ${v.pen} 張`:v.got>=0?'抽到可以出的牌，要出嗎？':v.h.some(ok)?'換你出牌':'沒牌可出，抽一張':v.fin?'':`等 ${nm(v.w[0])}`}</div>${ln.map(q=>`<div class="hand" style="--cw:${cw}px;padding-top:${two?6:16}px;min-height:0;--ov:${Math.min(4,(W-cw)/Math.max(1,q.length-1)-cw).toFixed(1)}px">${q.map(c=>ucard(c,{a:'pick',k:'u'+c,f:'.dp',cl:my&&!ok(c)?'no':''})).join('')}</div>`).join('')}<div class="row">${v.one>=0&&v.one!==v.me?btn('catch',`抓 ${nm(v.one)}！`,{c:'r',s:'他沒喊一張'}):btn('call',U.call?'已喊一張':'喊一張',{c:U.call?'r':'',off:v.h.length>2})}${v.got>=0?btn('pass','不出，過',{off:!my}):btn('draw',v.pen?`拿 ${v.pen} 張`:'抽一張',{c:my&&!v.h.some(ok)?'g':'',off:!my})}</div>`}},
  on:{call(S){S.ui.call=!S.ui.call;S.redraw()},pick(S,x){const c=+x,v=S.v;if(!v.w.includes(v.me)){return}if(uc(c)===4&&uok(v,c)&&(v.got<0||v.got===c)){S.ui.pk=c;S.redraw();return}S.send({k:'play',c,call:S.ui.call?1:0});S.ui.call=false},col(S,x){const c=S.ui.pk;S.ui.pk=null;S.send({k:'play',c,col:+x,call:S.ui.call?1:0});S.ui.call=false}}}));

/* ---------- 排七 ---------- */
const V7=c=>rk(c)===14?1:rk(c),ok7=(s,c)=>{const v=V7(c),k=su(c);if(s.first)return c===23;return v===7?!s.b[k]:!!s.b[k]&&(v===s.b[k][0]-1||v===s.b[k][1]+1)},s7=a=>a.sort((x,y)=>su(x)-su(y)||V7(x)-V7(y));
const deal7=(s,X)=>{const d=deck();s.h=[...Array(X.n)].map(()=>[]);d.forEach((c,i)=>s.h[(i+s.rd)%X.n].push(c));s.h.forEach(s7);s.b=[0,0,0,0];s.cv=s.h.map(()=>[]);s.first=1;s.turn=s.h.findIndex(h=>h.includes(23));s.ph='go';s.fin=null;s.last=-1};
def('psevens',goer({min:3,max:6,fill:4,felt:'teal',tl:30,tip:'卡在手上的 6 和 8 慢點出，別人就得蓋牌',
  init(X){const s={sc:Array(X.n).fill(0),rd:1,RD:X.opt.rd||2};deal7(s,X);return s},
  wait:s=>s.ph==='go'?[s.turn]:[],
  act(s,i,a,X){if(s.ph!=='go'||i!==s.turn||a.k!=='play'||!s.h[i].includes(a.v))return false;const c=a.v,can=s.h[i].some(q=>ok7(s,q));if(can&&!ok7(s,c))return s.first?'先出黑桃 7':'這張接不上去，有牌可以出就不能蓋牌';
    s.h[i].splice(s.h[i].indexOf(c),1);if(can){const k=su(c),v=V7(c);if(v===7)s.b[k]=[7,7];else if(v<7)s.b[k][0]=v;else s.b[k][1]=v;s.first=0;s.last=c;s.from=i;X.snd('card');if(v===1||v===13)X.say(i,`${SN[k]}到底了`)}else{s.cv[i].push(c);X.say(i,'蓋一張');X.snd('bad')}
    if(s.h.every(h=>!h.length)){const ls=s.cv.map(a=>a.reduce((q,c)=>q+V7(c),0));ls.forEach((v,j)=>s.sc[j]-=v);s.fin={ls,i:ls.indexOf(Math.min(...ls))};s.ph='end';s.until=X.wait(6000);X.snd('win');return}
    do s.turn=(s.turn+1)%X.n;while(!s.h[s.turn].length)},
  go(s,X){if(s.rd>=s.RD){s.over=total(s,X,v=>`蓋了 ${-v} 點`);return}s.rd++;deal7(s,X)},
  bot(s,i,X){const lv=X.lv(i),h=s.h[i],p=h.filter(c=>ok7(s,c));if(!p.length){return{k:'play',v:h.slice().sort((a,b)=>V7(a)-V7(b))[0]}}
    /* 出了會讓自己後面的牌接得上去的優先；會幫到別人的 6、8、7 先留著 */const w=c=>{const v=V7(c),k=su(c),mine=h.filter(q=>su(q)===k&&(v<=7&&V7(q)<v||v>=7&&V7(q)>v));let x=mine.reduce((a,q)=>a+V7(q),0)*1.4;const gap=v===1||v===13?9:0;return x+gap-(lv?Math.max(0,5-Math.abs(v-7))*1.8:0)+R()*[14,4,1][lv]};return{k:'play',v:p.sort((a,b)=>w(b)-w(a))[0]}},
  view:(s,i)=>({h:s.h[i],n:s.h.map(h=>h.length),b:s.b,cn:s.cv.map(a=>a.length),cv:s.fin?s.cv:s.cv.map((a,j)=>j===i?a:0),first:s.first,last:s.last,from:s.from,sc:s.sc,rd:s.rd,RD:s.RD,fin:s.fin}),
  paint(v,S){const my=v.w.includes(v.me),can=v.h.some(c=>ok7(v,c)),cover=my&&!can;const H=S.root?S.root.clientHeight:640,gh=Math.max(13,Math.min(23,(H-448)/12));
    return{top:ring(v,i=>({em:v.n[i],red:v.n[i]<3,sub:v.cn[i]?`蓋 ${v.cn[i]} 張`:'沒蓋牌'})),
      mid:v.fin?`<div class="ovl2"><div class="pn"><h4>${nm(v.fin.i)}蓋得最少</h4>${v.cv.map((a,i)=>`<div class="lr"><b>${nm(i)}</b><div class="cds">${a.slice(0,7).map(c=>card(c,{k:0})).join('')}</div><em class="m">${v.fin.ls[i]} 點</em></div>`).join('')}</div></div>`
      :`<div class="s7" style="--h:${gh.toFixed(1)};position:absolute;left:0;right:0;top:${Math.round(H*.155+52)}px">${[3,2,1,0].map(k=>`<div>${Array.from({length:13},(_,j)=>13-j).map(x=>{const c=((x===1?14:x)-2)*4+k,b=v.b[k],on=b&&x>=b[0]&&x<=b[1];return on?card(c,{f:v.last===c?(v.from===v.me?'.hand':`[data-s="${v.from}"]`):'',cl:v.last===c?'hot2':''}):card(c,{k:0,cl:'gh'})}).join('')}</div>`).join('')}</div>`,
      bot:`<div class="say">${my?v.first?'拿到黑桃 7，由你先出':cover?'沒牌可接，選一張蓋起來（點數越小越好）':'點亮著的牌接上去':v.fin?'':`等 ${nm(v.w[0])}`}${v.cv[v.me]&&v.cv[v.me].length&&!v.fin?`・已蓋 ${v.cv[v.me].reduce((a,c)=>a+V7(c),0)} 點`:''}</div>${hand(v.h,{a:'play',cw:v.h.length>14?50:56,no:c=>my&&can&&!ok7(v,c)})}`}},
  on:{play(S,x){S.send({k:'play',v:+x})}}}));

/* ---------- 抽鬼牌 ---------- */
const prs=h=>{const by={};h.forEach(c=>{if(c<52)(by[rk(c)]=by[rk(c)]||[]).push(c)});const out=[];Object.values(by).forEach(a=>{while(a.length>1)out.push([a.pop(),a.pop()])});return out};
const nxH=(s,n,i)=>{for(let k=1;k<n;k++){const j=(i+k)%n;if(s.h[j].length)return j}return-1};
def('poldmaid',{min:2,max:8,fill:4,felt:'plum',tl:20,keep:1,tip:'把鬼牌往上推，看看別人會不會上當',
  init(X){const d=deck(1),s={h:[...Array(X.n)].map(()=>[]),out:[],mv:0,pk:-1};d.forEach((c,i)=>s.h[i%X.n].push(c));s.pr=s.h.map(h=>{const p=prs(h);p.flat().forEach(c=>h.splice(h.indexOf(c),1));shuf(h);return p.length});s.lp=null;s.turn=Math.floor(R()*X.n);while(!s.h[s.turn].length)s.turn=(s.turn+1)%X.n;s.h.forEach((h,i)=>{if(!h.length)s.out.push(i)});s.tg=nxH(s,X.n,s.turn);return s},
  wait:s=>[s.turn],
  act(s,i,a,X){if(a.k==='up'){if(i!==s.tg||!s.h[i].includes(a.v))return false;const x=s.h[i].indexOf(a.v);s.pk=s.pk===x?-1:x;return}
    if(a.k==='mix'){if(!s.h[i].length||i===s.turn)return false;shuf(s.h[i]);if(i===s.tg)s.pk=-1;return}
    if(a.k!=='take'||i!==s.turn)return false;const t=s.tg,x=a.v|0;if(!(x>=0&&x<s.h[t].length))return false;const c=s.h[t].splice(x,1)[0];s.pk=-1;s.mv++;const m=c<52&&s.h[i].find(q=>q<52&&rk(q)===rk(c));
    if(m!=null&&m!==false){s.h[i].splice(s.h[i].indexOf(m),1);s.pr[i]++;s.lp={i,c:[c,m],n:s.mv};X.say(i,`湊到一對 ${RN(rk(c))}`);X.snd('coin')}else{s.h[i].splice(Math.floor(R()*(s.h[i].length+1)),0,c);X.snd('card');if(c===52){X.cast({k:'pop',t:'抽到鬼牌了！',c:'#c89aff',d:'下一輪把它推出去'},i);X.cast({k:'pop',t:'鬼牌送出去了！',c:'#7ee0a0'},t)}}
    for(const j of[i,t])if(!s.h[j].length&&!s.out.includes(j)){s.out.push(j);X.say(j,'我安全了！')}
    const L=s.h.map((h,j)=>h.length?j:-1).filter(j=>j>=0);if(L.length<=1){const z=L[0];if(z!=null)s.out.push(z);s.over={title:z!=null?`鬼牌在 ${X.nm(z)} 手上！`:'',rank:s.out.map((j,k)=>({i:j,sc:X.n-k,tx:j===z?'抓到鬼':`第 ${k+1} 個脫手`}))};X.snd('win');return}
    s.turn=nxH(s,X.n,i);s.tg=nxH(s,X.n,s.turn)},
  think:()=>1100+R()*1200,
  tick(s,X,t){/* 被抽的電腦偶爾也會推一張上來騙人 */if(X.isBot(s.tg)&&s.pk<0&&s.ub!==s.mv&&!X.isBot(s.turn)){s.ub=s.mv;if(R()<.45&&s.h[s.tg].length>1){const j=s.h[s.tg].indexOf(52);s.pk=j>=0&&R()<.6?j:Math.floor(R()*s.h[s.tg].length);return true}}},
  bot(s,i,X){const n=s.h[s.tg].length;let x=Math.floor(R()*n);if(s.pk>=0&&n>1&&R()<.6)while(x===s.pk)x=Math.floor(R()*n);return{k:'take',v:x}},
  view:(s,i)=>({h:s.h[i],n:s.h.map(h=>h.length),t:s.turn,tg:s.tg,pk:s.pk,pr:s.pr,out:s.out,lp:s.lp,mv:s.mv}),
  paint(v,S){const my=v.t===v.me,k=v.n[v.tg],W=(S.root?S.root.clientWidth:380)-40,cw=my?Math.min(74,Math.max(56,W/Math.max(k,4))):40,ov=k>1?Math.min(6,(W-cw)/(k-1)-cw):0;
    return{top:ring(v,i=>({em:v.n[i]||null,red:v.n[i]===1,out:!v.n[i],sub:v.n[i]?`${v.pr[i]} 對`:`第 ${v.out.indexOf(i)+1} 名`})),
      mid:`<div class="cen" style="top:44%"><span class="tag">${my?`從 ${nm(v.tg)} 手上抽一張`:v.n[v.me]||v.t===v.me?`${nm(v.t)} 要抽 ${nm(v.tg)} 的牌`:'你已經安全了，看戲吧'}</span><div class="fan" style="--cw:${cw}px;width:100%">${Array.from({length:k},(_,x)=>card(-1,{k:`o${v.mv}-${x}`,a:my?'take':0,v:x,cl:x===v.pk?'pk':'',st:`margin-right:${x<k-1?ov.toFixed(1):0}px`})).join('')}</div>${v.lp&&v.lp.n===v.mv?`<div class="cds" style="--cw:44px;margin-top:8px">${v.lp.c.map(c=>card(c,{f:`[data-s="${v.lp.i}"]`})).join('')}</div><span class="tag">${nm(v.lp.i)}湊到一對</span>`:''}</div>`,
      bot:`<div class="say">${v.tg===v.me?'換別人抽你的牌：點一張推上去騙他':my?'':`你湊了 ${v.pr[v.me]} 對`}</div>${v.h.length?hand(v.h,{a:'up',up:c=>v.tg===v.me&&v.h.indexOf(c)===v.pk}):'<div class="big" style="text-align:center;padding:30px 0">安全下莊！</div>'}<div class="row">${btn('mix','洗一下我的牌',{off:!v.h.length||my})}</div>`}},
  on:{up(S,x){if(S.v.tg===S.v.me)S.send({k:'up',v:+x})}}});

/* ---------- 撿紅點 ---------- */
const VT=c=>{const r=rk(c);return r===14?1:r},m10=(a,b)=>{const x=VT(a),y=VT(b);return x>9||y>9?x===y:x+y===10};
const pt10=(c,n)=>{const v=VT(c),k=su(c);if(k===1||k===2)return v===1?20:v>8?10:v;return v===1&&k===3&&n>2?30:v===1&&k===0&&n===4?40:0},TG=[0,0,105,80,70];
const deal10=(s,X)=>{let d;do{d=deck()}while([10,11,12,13,5].some(r=>d.slice(0,4).every(c=>VT(c)===r)));s.tb=d.splice(0,4);const k=24/X.n;s.h=[...Array(X.n)].map(()=>d.splice(0,k).sort((a,b)=>VT(a)-VT(b)));s.dk=d;s.got=s.h.map(()=>[]);s.turn=(s.rd-1)%X.n;s.fl=null;s.ph='play';s.fin=null;s.ev=null};
const grab=(s,i,c,t,X)=>{/* 桌上有三張一樣的 5、10、J、Q、K，第四張可以全部收走 */const m=s.tb.filter(q=>m10(c,q));let g=[];if(m.length===3&&VT(m[0])===VT(c))g=m;else if(t!=null&&m.includes(t))g=[t];else if(m.length===1)g=[m[0]];if(!g.length){s.tb.push(c);s.ev={i,c,g:[]};X.snd('card');return}s.tb=s.tb.filter(q=>!g.includes(q));const all=[c,...g];s.got[i].push(...all);const p=all.reduce((a,q)=>a+pt10(q,X.n),0);s.ev={i,c,g,p};if(p>=20)X.say(i,`+${p} 分！`);X.snd('coin')};
def('predten',{min:2,max:4,fill:4,felt:'green',tl:25,tip:'紅色大牌先撿，黑桃 A 有 30 分別放掉',
  init(X){const s={sc:Array(X.n).fill(0),rd:1,RD:X.opt.rd||2};deal10(s,X);return s},
  wait:s=>s.ph==='play'||s.ph==='pick'?[s.turn]:[],
  act(s,i,a,X){if(i!==s.turn)return false;
    if(s.ph==='play'&&a.k==='play'){if(!s.h[i].includes(a.c))return false;const m=s.tb.filter(q=>m10(a.c,q));if(m.length===2&&!m.includes(a.t))return'選桌上要吃哪一張';if(m.length===3&&VT(m[0])!==VT(a.c)&&!m.includes(a.t))return'選桌上要吃哪一張';s.h[i].splice(s.h[i].indexOf(a.c),1);grab(s,i,a.c,a.t,X);s.ph='flip';s.until=X.wait(750);return}
    if(s.ph==='pick'&&a.k==='pick'){if(!s.tb.includes(a.t)||!m10(s.fl,a.t))return false;const c=s.fl;s.fl=null;grab(s,i,c,a.t,X);s.ph='nx';s.until=X.wait(700);return}return false},
  tick(s,X,t){if(!s.until||t<s.until)return;s.until=0;
    if(s.ph==='flip'){s.fl=s.dk.pop();s.ph='fl2';s.until=X.wait(700);X.snd('card');return true}
    if(s.ph==='fl2'){const m=s.tb.filter(q=>m10(s.fl,q));if(m.length>1&&!(m.length===3&&VT(m[0])===VT(s.fl))){s.ph='pick';return true}const c=s.fl;s.fl=null;grab(s,s.turn,c,m[0],X);s.ph='nx';s.until=X.wait(650);return true}
    if(s.ph==='nx'){s.turn=(s.turn+1)%X.n;if(s.h.every(h=>!h.length)){const p=s.got.map(g=>g.reduce((a,c)=>a+pt10(c,X.n),0));s.fin={p};p.forEach((v,j)=>s.sc[j]+=v);s.ph='end';s.until=X.wait(6000);X.snd('win')}else s.ph='play';return true}
    if(s.ph==='end'){if(s.rd>=s.RD){s.over=total(s,X,v=>`${v} 分`);return true}s.rd++;deal10(s,X);return true}},
  think:()=>900+R()*900,
  bot(s,i,X){const n=X.n,lv=X.lv(i),val=(c,t)=>pt10(c,n)+pt10(t,n);if(s.ph==='pick')return{k:'pick',t:s.tb.filter(q=>m10(s.fl,q)).sort((a,b)=>pt10(b,n)-pt10(a,n))[0]};let b=null,bs=-1e9;s.h[i].forEach(c=>{const m=s.tb.filter(q=>m10(c,q));(m.length?m:[null]).forEach(t=>{let x=t==null?-pt10(c,n)*.8-(lv?s.h[i].filter(q=>m10(c,q)).length*-1.5:0):val(c,t)+3;x+=R()*[16,4,.5][lv];if(x>bs){bs=x;b={k:'play',c,t}}})});if(b.t==null)delete b.t;return b},
  view:(s,i,X)=>({h:s.h[i],n:s.h.map(h=>h.length),tb:s.tb,ph:s.ph,fl:s.fl,turn:s.turn,dk:s.dk.length,gt:s.got.map(g=>g.reduce((a,c)=>a+pt10(c,X.n),0)),red:s.got[i].filter(c=>pt10(c,X.n)),ev:s.ev,sc:s.sc,rd:s.rd,RD:s.RD,fin:s.fin,tg:TG[X.n]}),
  paint(v,S){const my=v.w.includes(v.me),U=S.ui,pk=v.ph==='pick'&&my;if(!v.h.includes(U.c))U.c=null;const src=pk?v.fl:U.c,hit=c=>src!=null&&my&&m10(src,c);
    return{top:ring(v,i=>({em:v.gt[i],sub:`共 ${v.sc[i]}`,on:v.turn===i})),
      mid:v.fin?`<div class="ovl2"><div class="pn"><h4>這局結算（${v.tg} 分平盤）</h4>${v.fin.p.map((x,i)=>`<div class="lr"><b>${nm(i)}</b><em>${x} 分</em><em class="${x<v.tg?'m':'p'}">${x>=v.tg?'+':''}${x-v.tg}</em><em>共 ${v.sc[i]}</em></div>`).join('')}</div></div>`
      :`<div class="cen" style="top:45%"><div class="ptf">${v.tb.map(c=>card(c,{a:hit(c)?'tb':0,cl:hit(c)?'hit':'',f:v.ev&&v.ev.c===c?(v.ev.i===v.me?'.hand':`[data-s="${v.ev.i}"]`):'.dkk'})).join('')}</div><div style="display:flex;gap:12px;align-items:center;--cw:44px"><span class="dkk">${card(-1,{k:0})}</span><span class="tag">牌堆 ${v.dk}</span>${v.fl!=null?card(v.fl,{f:'.dkk',st:'--cw:56px'}):''}</div><span class="tag">${pk?'翻到這張，選桌上要吃哪一張':v.ev&&v.ev.g.length?`${nm(v.ev.i)}用 ${cn(v.ev.c)} 吃 ${v.ev.g.map(cn).join(' ')}${v.ev.p?`　+${v.ev.p}`:''}`:'湊成 10，或 10、J、Q、K 配一樣的'}</span></div>`,
      bot:`<div class="say">第 ${v.rd}／${v.RD} 局・你撿到 ${v.gt[v.me]} 分${my&&!pk?U.c!=null?'・點桌上發亮的牌':'・選一張手牌':''}</div>${hand(v.h,{a:'hd',cw:62,up:c=>c===U.c,no:c=>my&&!pk&&v.tb.some(t=>v.h.some(q=>m10(q,t)))&&!v.tb.some(t=>m10(c,t))})}<div class="row">${btn('thr',U.c!=null&&!v.tb.some(t=>m10(U.c,t))?'放到桌上':'吃牌',{c:'g',off:!my||pk||U.c==null})}</div>`}},
  on:{hd(S,x){const v=S.v,c=+x;S.ui.c=S.ui.c===c?null:c;S.redraw()},tb(S,x){const v=S.v;if(v.ph==='pick')S.send({k:'pick',t:+x});else{S.send({k:'play',c:S.ui.c,t:+x});S.ui.c=null}},thr(S){const v=S.v,m=v.tb.filter(t=>m10(S.ui.c,t));if(m.length>1&&!(m.length===3&&VT(m[0])===VT(S.ui.c))){PT.cast({k:'err',t:'點桌上要吃的那一張'});return}S.send({k:'play',c:S.ui.c,t:m[0]});S.ui.c=null}}});

/* ---------- 心臟病：自動翻牌、輪流報數，牌和報的數字一樣就快拍 ---------- */
const nextFlip=(s,X)=>{s.ph='flip';s.sl={};s.until=X.wait(s.spd)};
def('psnap',{min:2,max:8,fill:4,felt:'red',tl:0,keep:1,tip:'聽到數字先看牌，不要急著拍，拍錯也要收牌',
  init(X){const d=deck(),s={h:[...Array(X.n)].map(()=>[]),pile:[],k:0,who:Math.floor(R()*X.n),spd:1300,cnt:0,msg:''};d.slice(0,Math.floor(52/X.n)*X.n).forEach((c,i)=>s.h[i%X.n].push(c));nextFlip(s,X);s.until=X.wait(2600);return s},
  wait:()=>[],
  tick(s,X,t){const n=X.n;
    if(s.ph==='flip'&&t>=s.until){let g=0;while(!s.h[s.who].length&&g++<n)s.who=(s.who+1)%n;const c=s.h[s.who].pop();s.k=s.k%13+1;s.cnt++;s.pile.push(c);s.c=c;s.by=s.who;s.t0=t;s.hit=VT7(c)===s.k;X.snd('card');s.bt={};s.sl={};for(let i=0;i<n;i++)if(X.isBot(i)){const lv=X.lv(i);if(s.hit)s.bt[i]=t+([900,680,480][lv]+R()*500)*PT.fast();else if(R()<[.035,.018,.006][lv])s.bt[i]=t+600*PT.fast()}s.ph='up';s.until=X.wait(s.hit?2300:s.spd);return true}
    if(s.ph==='up'){let ch=false;for(const i in s.bt)if(s.bt[i]&&t>=s.bt[i]){s.sl[i]=s.bt[i]-s.t0;s.bt[i]=0;ch=true}
      const w=Object.keys(s.sl).map(Number);if(!s.hit&&w.length){take(s,X,w[0],'拍錯了');return true}
      if(s.hit&&(w.length===n||t>=s.until)){let lo=0,v=-1;for(let i=0;i<n;i++){const x=s.sl[i]==null?1e9+i:s.sl[i];if(x>v){v=x;lo=i}}s.rk=w.sort((a,b)=>s.sl[a]-s.sl[b]).map(i=>[i,Math.round(s.sl[i])]);take(s,X,lo,s.sl[lo]==null?'沒拍到':'最慢');return true}
      if(t>=s.until){if(s.h.every(h=>!h.length)){fin(s,X);return true}s.who=(s.who+1)%n;s.ph='flip';s.until=0;return true}return ch}
    if(s.ph==='take'&&t>=s.until){if(s.h.some(h=>!h.length)||s.cnt>170){fin(s,X);return true}s.who=s.lo;s.k=0;s.spd=Math.max(620,s.spd*.93);nextFlip(s,X);return true}},
  act(s,i,a,X){if(a.k!=='slap'||s.ph!=='up'||s.sl[i]!=null||a.n!==s.cnt)return false;s.sl[i]=clamp(+a.ms||9999,60,9000);X.snd('tick')},
  bot:()=>null,
  view:(s,i)=>({n:s.h.map(h=>h.length),c:s.ph==='flip'&&!s.pile.length?null:s.c,k:s.k,pl:s.pile.length,by:s.by,ph:s.ph,cnt:s.cnt,sl:Object.keys(s.sl).map(Number),lo:s.lo,msg:s.msg,rk:s.ph==='take'?s.rk:0}),
  got(S,v,o){if(!o||o.cnt!==v.cnt)S.ui.t=performance.now()},
  hold(S,on,ms){if(!on)S.ui.t+=ms},/* 反應時間不把暫停算進去 */
  paint(v,S){const T='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');return{top:ring(v,i=>({em:v.n[i],red:v.n[i]<4,on:v.by===i&&v.ph==='up'||v.ph==='take'&&v.lo===i,sub:v.rk&&v.rk.find(r=>r[0]===i)?`${(v.rk.find(r=>r[0]===i)[1]/1000).toFixed(2)} 秒`:v.sl.includes(i)?'拍！':'　'})),
      mid:`<div class="cen" style="top:41%"><div class="cnt">${v.k?T[v.k-1]:'預備'}</div><div style="--cw:104px;position:relative;height:150px;width:120px;display:grid;place-items:center">${v.c!=null?card(v.c,{k:'s'+v.cnt,f:v.by===v.me?'.slap':`[data-s="${v.by}"]`}):card(-1,{k:0})}</div><span class="tag">${v.ph==='take'?`${nm(v.lo)}${v.msg}，收走 ${v.pl} 張`:`桌上 ${v.pl} 張`}</span></div>`,
      bot:`<div class="say">你剩 ${v.n[v.me]} 張・先出完的人贏</div><button class="slap" data-a="slap"${v.ph!=='up'||v.sl.includes(v.me)?' style="filter:brightness(.7)"':''}>拍！</button><div style="height:14px"></div>`}},
  on:{slap(S){if(S.v.ph==='up')S.send({k:'slap',n:S.v.cnt,ms:Math.round(performance.now()-S.ui.t)})}},
  after(v,S,root){const b=root.querySelector('.slap');if(b&&!b._d){b._d=1;b.addEventListener('pointerdown',e=>{e.preventDefault();DEFslap(S)})}}});
const DEFslap=S=>PT.DEF.psnap.on.slap(S);
const VT7=c=>rk(c)===14?1:rk(c);
const take=(s,X,i,m)=>{s.lo=i;s.msg=m;s.ph='take';if(m==='拍錯了')s.rk=0;s.h[i]=shuf([...s.h[i],...s.pile]);const k=s.pile.length;s.until=X.wait(2300);X.snd('bad');X.cast({k:'pop',t:m+'！',c:'#ff9a8a',d:`收走 ${k} 張`},i);s.hold=k};
const fin=(s,X)=>{s.over={rank:s.h.map((h,i)=>({i,sc:-h.length,tx:h.length?`剩 ${h.length} 張`:'全部出完'})).sort((a,b)=>b.sc-a.sc)};X.snd('win')};
/* 收牌後桌面清空，下一輪重新報 A */
{const d=PT.DEF.psnap,t0=d.tick;d.tick=(s,X,t)=>{const p=s.ph,r=t0(s,X,t);if(p==='take'&&s.ph==='flip')s.pile=[];return r}}

/* ---------- 吹牛骰 ---------- */
const dSvg=n=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e2dac8"/></linearGradient></defs><rect x="3" y="7" width="94" height="91" rx="20" fill="#a89a80"/><rect x="3" y="3" width="94" height="90" rx="20" fill="url(#g)"/>${({1:[[50,48]],2:[[28,26],[72,70]],3:[[27,25],[50,48],[73,71]],4:[[28,26],[72,26],[28,70],[72,70]],5:[[27,25],[73,25],[50,48],[27,71],[73,71]],6:[[28,22],[72,22],[28,48],[72,48],[28,74],[72,74]]})[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${n===1?17:9.5}" fill="${n===1||n===4?'#cc2f38':'#22304a'}"/><circle cx="${x-2}" cy="${y-3}" r="${n===1?5:2.6}" fill="#fff" opacity=".35"/>`).join('')}</svg>`;
const die=(n,c)=>`<i class="die ${rule('d'+n,svgU(dSvg(n)),`var(--pdi${n})`)} ${c||''}"></i>`;PT.K.die=die;
/* 誰都能抓、抓誰都行（本輪喊過的人，用他最後喊的算）。輪到自己抓上一家以外的都算「跳抓」，輸的人多扣（大話骰的「劈」） */
const roll=(s,X)=>{s.said={};s.q=s.q|0;s.jc=null;s.d=s.lf.map(k=>k>0?Array.from({length:5},()=>1+Math.floor(R()*6)).sort():[]);s.bid=null;s.one=1;s.ph='bid';s.res=null;X.snd('dice')};
const cntF=(s,f,one)=>s.d.reduce((a,h)=>a+h.filter(x=>x===f||one&&x===1).length,0),saidOf=(s,t)=>s.said&&s.said[t]||(s.bid&&s.bid.i===t?{n:s.bid.n,f:s.bid.f,one:s.one,q:0}:null),alive=s=>s.lf.map((k,i)=>k>0?i:-1).filter(i=>i>=0),nxA=(s,n,i)=>{do i=(i+1)%n;while(s.lf[i]<=0);return i};
def('pliar',{min:2,max:8,fill:4,felt:'wood',tl:30,tip:'誰喊太多都能抓：點他的頭像，再按紅色按鈕',
  init(X){const s={lf:Array(X.n).fill(X.opt.lf||3),out:[],rd:1};roll(s,X);s.turn=Math.floor(R()*X.n);return s},
  wait:s=>s.ph==='bid'?[s.turn]:[],
  act(s,i,a,X){if(a.k==='open'&&s.ph==='open'&&s.res&&s.res.by!==i)return'慢了一步，有人先抓了';if(s.ph!=='bid'||!(s.lf[i]>0))return false;const A=alive(s),mx=A.length*5;
    if(a.k==='open'){if(!s.bid)return'還沒有人喊';if(a.t==null&&i!==s.turn)return false;const t=a.t==null?s.bid.i:a.t|0,b=saidOf(s,t);if(t===i)return'不能抓自己';if(!b)return false;if(a.q!=null&&a.q!==b.q)return'他剛剛又喊了新的，看清楚再抓';
      const jump=!(i===s.turn&&t===s.bid.i),k=jump&&+X.opt.jx!==1?2:1,c=cntF(s,b.f,b.one),ok=c>=b.n,lo=ok?i:t;s.res={by:i,t,n:b.n,f:b.f,one:b.one,c,ok,lo,k,jump};s.lf[lo]=Math.max(0,s.lf[lo]-k);if(s.lf[lo]<=0)s.out.push(lo);X.say(i,jump?'跳抓！':'抓！');X.snd('dice');s.ph='open';s.until=X.wait(5600);return}
    if(i!==s.turn)return false;
    if(a.k==='bid'){const n=a.n|0,f=a.f|0;if(f<1||f>6||n<1)return false;if(n>mx)return`場上只有 ${mx} 顆骰子`;const mn=A.length+(s.bid?0:1);if(!s.bid&&n<Math.min(mx,A.length))return`第一次至少喊 ${Math.min(mx,A.length)} 個`;if(s.bid&&!(n>s.bid.n||n===s.bid.n&&(f===1?7:f)>(s.bid.f===1?7:s.bid.f)))return'要喊得更多，或同樣數量但點數更大';s.bid={i,n,f};if(f===1)s.one=0;(s.said=s.said||{})[i]={n,f,one:s.one,q:s.q=(s.q|0)+1};X.say(i,`${n} 個 ${f}`);s.turn=nxA(s,X.n,i);return}return false},
  tick(s,X,t){
    /* 電腦跳抓：每有人喊一次才想一次，很有把握、又過了擲硬幣才出手；下一位是真人就多等一下，讓真人先反應 */
    if(s.ph==='bid'){if(s.bid&&s.jq!==s.q){s.jq=s.q;s.jc=null;const A=alive(s),oth=(A.length-1)*5,c=[];for(const j of A){if(!X.seats[j].bot||j===s.turn)continue;const lv=X.lv(j),nz=(R()-.5)*[2.2,1.1,.5][lv];
          for(const k of A){const b=saidOf(s,k);if(k===j||!b)continue;const p=b.one&&b.f!==1?1/3:1/6,own=s.d[j].filter(x=>x===b.f||b.one&&x===1).length,z=(b.n-.5-own-oth*p-nz)/(Math.sqrt(oth*p*(1-p))||.01);if(z>[1.2,1.35,1.5][lv])c.push({i:j,t:k,q:b.q,z})}}
        if(c.length&&R()<.5){const b=c.sort((x,y)=>y.z-x.z)[0];s.jc={i:b.i,t:b.t,q:b.q,at:X.wait(X.isBot(s.turn)?700+R()*500:2600+R()*1400)}}}
      const j=s.jc;if(j&&t>=j.at){s.jc=null;this.act(s,j.i,{k:'open',t:j.t,q:j.q},X);return true}return}
    if(!s.until||t<s.until)return;s.until=0;const A=alive(s);if(A.length<2){const o=[A[0],...s.out.slice().reverse()];s.over={rank:o.map((i,k)=>({i,sc:X.n-k,tx:k?'沒命了':`剩 ${s.lf[i]} 條命`}))};X.snd('win');return true}s.turn=s.lf[s.res.lo]>0?s.res.lo:nxA(s,X.n,s.res.lo);s.rd++;roll(s,X);return true},
  think:()=>1300+R()*1500,
  bot(s,i,X){const lv=X.lv(i),A=alive(s),oth=(A.length-1)*5,me=s.d[i],own=f=>me.filter(x=>x===f||s.one&&f!==1&&x===1).length;
    /* 別人每顆骰子中的機率 */const p=f=>s.one&&f!==1?1/3:1/6,ex=f=>own(f)+oth*p(f),sd=f=>Math.sqrt(oth*p(f)*(1-p(f)))||.01;const nz=(R()-.5)*[2.2,1.1,.5][lv];
    if(s.bid){const z=(s.bid.n-.5-own(s.bid.f)-oth*p(s.bid.f)-nz)/sd(s.bid.f);if(z>.95||s.bid.n>=A.length*5)return{k:'open'}}
    const op=[];const lo=s.bid?s.bid.n:Math.min(A.length*5,A.length);for(let n=lo;n<=Math.min(lo+2,A.length*5);n++)for(let f=2;f<=6;f++){if(s.bid&&!(n>s.bid.n||f>(s.bid.f===1?7:s.bid.f)))continue;op.push({k:'bid',n,f,w:(ex(f)-n)/sd(f)*1+(R()-.5)*[1.6,.8,.7][lv]-(n-lo)*.15})}op.sort((a,b)=>b.w-a.w);const b=op[0];if(!b||s.bid&&b.w<-1.5)return s.bid?{k:'open'}:{k:'bid',n:lo,f:6};return{k:'bid',n:b.n,f:b.f}},
  view:(s,i)=>({d:s.d[i],all:s.ph==='open'?s.d:0,hp:s.lf,bid:s.bid,said:s.said||{},one:s.one,ph:s.ph,res:s.res,tot:alive(s).length*5,al:alive(s).length,rd:s.rd}),
  paint(v,S){const my=v.w.includes(v.me),U=S.ui,b=v.bid;let n=U.n,f=U.f;if(U.b!==(b?b.n+'/'+b.f+'/'+v.rd:'-'+v.rd)){U.b=b?b.n+'/'+b.f+'/'+v.rd:'-'+v.rd;f=b?b.f:3;n=b?b.n+1:Math.min(v.tot,v.al);if(b&&b.f!==1&&b.f<6){n=b.n;f=b.f+1}U.n=n;U.f=f}n=U.n=clamp(n,1,v.tot);const hearts=k=>'♥'.repeat(Math.max(0,k)),r=v.res,m=x=>r&&(x===r.f||r.one&&x===1)?'m':'';
    /* 選了要抓誰：記住當時那一喊，他又喊新的就要重選，按鈕不會在手指下換內容 */
    if(U.rd!==v.rd||v.ph!=='bid'){U.rd=v.rd;U.sel=null}const sel=U.sel,old=sel&&v.said[sel.t]&&v.said[sel.t].q!==sel.q,live=v.ph==='bid'&&v.hp[v.me]>0,say=(n,f)=>`${n}個${die(f)}`;
    const catchBt=sel?btn('open',old?'他又喊了，重點一次':`<span>抓${nm(sel.t)} ${say(sel.n,sel.f)}</span>${my&&b&&sel.t===b.i?'':`<small>跳抓・輸的扣 ${+S.opt.jx!==1?2:1} 次</small>`}`,{c:'r',off:old||!live}):btn('open',my&&b?`抓！<small>抓${nm(b.i)}</small>`:'抓！<small>先點要抓的人</small>',{c:'r',off:!my||!b});
    return{top:ring(v,i=>({out:v.hp[i]<=0&&!(v.all&&v.all[i].length),on:v.res?v.res.lo===i:v.w.includes(i),sub:`<span style="color:#ff8a8a">${hearts(v.hp[i])||'出局'}</span>`,x:v.all?`<div class="dcs" style="--dz:19px;gap:2px;margin:2px -14px 0">${v.all[i].map(x=>die(x,m(x))).join('')}</div>`:v.said[i]?`<span class="lb">${say(v.said[i].n,v.said[i].f)}</span>`:''})),
      mid:`<div class="cen" style="top:${S.root&&S.root.clientHeight<620?37:43}%">${b?`<div class="say">${r?`${nm(r.by)}${r.jump?'跳抓':'抓'}${nm(r.t)}喊的`:`${nm(b.i)}喊`}</div><div class="bdp"><span class="cnt">${(r||b).n}</span><span style="font-size:24px">個</span><span style="--dz:62px">${die((r||b).f)}</span></div>`:'<div class="cup"></div><span class="tag">搖好了，第一個人開始喊</span>'}${v.res?`<span class="tag" style="font-size:17px">場上有 ${v.res.c} 個，${v.res.ok?'沒吹牛！':'抓到了！'}${nm(v.res.lo)}少 ${v.res.k} 次機會</span>`:`<span class="tag">場上 ${v.tot} 顆骰子・${v.one?'1 可以當任何點數':'喊過 1，1 不再萬用'}</span>`}</div>`,
      bot:v.hp[v.me]<=0&&!v.d.length?`<div class="say" style="padding:30px">你沒命了，看其他人吹牛</div>`:`<div class="say">你的骰子（只有你看得到）　<span style="color:#ff8a8a">${hearts(v.hp[v.me])}</span></div><div class="dcs">${v.d.map(x=>die(x,m(x))).join('')}</div><div class="bdp" style="margin-top:10px">${btn('n','−',{v:-1,off:!my})}<b>${n} 個 ${U.f}</b>${btn('n','＋',{v:1,off:!my})}</div><div class="fcs">${[2,3,4,5,6,1].map(x=>`<button data-a="f" data-v="${x}" class="${x===U.f?'on':''}" aria-label="${x} 點">${die(x)}</button>`).join('')}</div><div class="row">${catchBt}${btn('say',`喊 ${n} 個 ${U.f}`,{c:'g',off:!my})}</div>`}},
  after(v,S,root){const U=S.ui;root.querySelectorAll('.ptop .st').forEach(e=>{const i=+e.dataset.s,n=S.seats.length;e.classList.toggle('low',n>5&&(i-v.me+n)%n%2===0);/* 人多時喊的牌子一高一低，才不會疊在一起 */if(v.ph!=='bid'||!v.said[i]||!(v.hp[v.me]>0))return;e.dataset.a='pick';e.dataset.v=i;e.classList.toggle('pk',!!U.sel&&U.sel.t===i)})},
  on:{pick(S,x){const t=+x,b=S.v.said[t],c=S.ui.sel;if(!b)return;S.ui.sel=c&&c.t===t&&c.q===b.q?null:{t,q:b.q,n:b.n,f:b.f};S.redraw()},open(S){const c=S.ui.sel,b=S.v.bid;if(c)S.send({k:'open',t:c.t,q:c.q});else if(b)S.send({k:'open',t:b.i,q:(S.v.said[b.i]||{}).q});S.ui.sel=null;S.redraw()},n(S,x){S.ui.n+=+x;S.redraw()},f(S,x){S.ui.f=+x;S.redraw()},say(S){S.send({k:'bid',n:S.ui.n,f:S.ui.f})}}});
})();
