/* ===== 麻將玩法（巷口、圍爐兩款共用）：幾張、有沒有花、怎麼算分，都收在一個規則物件 Q 裡 =====
   Q={s:算分 tw 台灣算台／hk 港式算番／jp 日式立直, n:手牌 16 或 13, f:有沒有花 1／0, x:這種算分的細項}
     x：tw 0 正花正字、1 見花見字、2 花不算台；hk 幾番起胡 0／1／3；jp 食斷 1 可以、0 不行
   存檔和連線都只傳字串（例如 tw-16-1-0），parse 會把奇怪的值修成合理的規則。
   13 張少一組：牌理（BK.MJ.shan 等）是照五組寫的，所以 13 張一律當成「外面已經有一組」來算，就是 off(Q)。
   規則來源（2026-12-31 查）：
     台灣 144 張有花（北部常見）／136 張無花（南部常見）、正花正字與見花見字：ala8.net/blog/taiwan-mahjong-house-rules
     港式番數、半辣上、自摸三家各付一半：en.wikipedia.org/wiki/Hong_Kong_mahjong_scoring_rules；三番起胡、無花一番、一台花兩番：hk01.com 730031
     日式役、符、點數：en.wikipedia.org/wiki/Japanese_mahjong_yaku、Japanese_mahjong_scoring_rules；
     三萬點起、振聽、食替、流局聽牌罰符：EMA Riichi Rulebook 2025（mahjong.dk）
   共同取捨：同一張牌好幾家能胡時，只算離打牌的人最近的那家。 */
const MR=(()=>{const MJ=BK.MJ,{cnt,shan,split,HN,FW}=MJ,R=Math.random;
const PRE=[['tw-16-1-0','台灣 16 張','有花・算台'],['tw-16-0-0','台灣 16 張','無花・算台'],['hk-13-1-3','港式 13 張','有花・算番'],['jp-13-0-1','日式 13 張','無花・立直']],XS={tw:[0,1,2],hk:[0,1,3],jp:[1,0]},DX={tw:0,hk:3,jp:1};
const norm=q=>{const s=XS[q.s]?q.s:'tw',n=s==='tw'&&+q.n!==13?16:13,f=s==='jp'?0:+q.f===0?0:1;let x=XS[s].includes(+q.x)?+q.x:DX[s];if(s==='tw'&&!f&&x===2)x=0;return{s,n,f,x}};
const parse=t=>{const a=String(t||'').split('-');return norm({s:a[0],n:a[1],f:a[2]===undefined?1:a[2],x:a[3]===undefined?NaN:a[3]})},str=q=>[q.s,q.n,q.f,q.x].join('-'),fix=t=>str(parse(t));
const base=q=>`${{tw:'台灣',hk:'港式',jp:'日式'}[q.s]} ${q.n} 張`,sub=q=>q.s==='jp'?`無花・${q.x?'食斷可以':'食斷不行'}`:`${q.f?'有花':'無花'}・${q.s==='hk'?q.x?q.x+' 番起胡':'沒有番也能胡':['正花正字','見花見字','花不算台'][q.x].slice(q.f||q.x!==0?0:2)}`;
const title=q=>base(q)+'・'+(q.f?'有花':'無花'),full=q=>base(q)+'・'+sub(q);
/* 開桌前改細項：回傳 [標題,[[規則字串,字]…]] */
const rows=q=>{const w=o=>str(norm(Object.assign({},q,o))),r=[['手牌',[[w({s:q.n===16?q.s:'tw',n:16,x:q.s==='tw'?q.x:NaN}),'16 張'],[w({n:13}),'13 張']]]];if(q.n===13)r.push(['算分',[['tw','台數'],['hk','港式番'],['jp','日式立直']].map(([s,t])=>[s===q.s?str(q):w({s,x:NaN}),t])]);if(q.s!=='jp')r.push(['花牌',[[w({f:1}),'有花'],[w({f:0}),'無花']]]);
  r.push(q.s==='tw'?['字牌和花牌',[[w({x:0}),q.f?'正花正字':'正字'],[w({x:1}),q.f?'見花見字':'見字']].concat(q.f?[[w({x:2}),'花不算台']]:[])]:q.s==='hk'?['幾番起胡',[[w({x:0}),'不限'],[w({x:1}),'1 番'],[w({x:3}),'3 番']]]:['吃碰後的斷么',[[w({x:1}),'可以胡'],[w({x:0}),'不行']]]);return r};
/* 算分表：桌上點規則、開桌前都看得到 */
const help=q=>{const n=q.n===16?'五組三張加一對':'四組三張加一對';if(q.s==='tw')return[[n+'就能胡。'+(q.f?'摸到花牌會自動補一張。':'沒有花牌，一共 136 張。')+'每次胡牌算底 3 分再加台數；放槍的人付，自摸三家都付。'],['1 台','莊家、門清、自摸、獨聽、搶槓、槓上開花、海底、中發白'+(q.x===1?'、每組風牌':'、圈風、門風')+(q.f&&q.x===0?'、自己位置的花':q.f&&q.x===1?'、每張花':'')],['2 台','平胡、全求人、三暗刻'+(q.f&&q.x!==2?'、一整組花':'')+(q.x===1&&q.f?'、無字無花':'')],['4 台','混一色、碰碰胡、小三元'],['5 台','四暗刻'],['8 台','清一色、大三元、小四喜'+(q.n===16?'、五暗刻':'')+(q.f?'、八仙過海':'')],['16 台','大四喜、字一色、天胡'],['莊家','莊家輸贏多 1 台，連莊每次再多 2 台']];
  if(q.s==='hk')return[[n+`，${q.x?`至少要 ${q.x} 番才能胡`:'沒有番也能胡'}。放槍的人付全部，自摸三家各付一半。最多算 10 番。`],['1 番','平糊、自摸、門前清、中發白、圈風、門風、搶槓、槓上、海底'+(q.f?'、沒摸到花、自己位置的花':'')],...(q.f?[['2 番','一整組花']]:[]),['3 番','對對糊、混一色'],['5 番','小三元（含兩組刻子）'],['6 番','小四喜'],['7 番','清一色'],['8 番','大三元（含三組刻子）'],['10 番','大四喜、字一色、清么九、坎坎胡、十三么、九子連環、十八羅漢'+(q.f?'、八花齊':'')],['付分','0 番 2 分，1 番 4，2 番 8，3 番 16，4 番 32，5 番 48，6 番 64，7 番 96，8 番 128，9 番 192，10 番 256']];
  return[[n+'，而且至少要有一個役才能胡，寶牌不算役。每人 30,000 點開始。不吃不碰聽牌時可以立直：付 1,000 點，之後摸什麼打什麼。'],['1 番','立直、一發、門清自摸、平和、斷么九、一盃口、中發白、場風、自風、海底、河底、嶺上、搶槓'],['2 番','七對子、對對和、三暗刻、三色、一氣、混全帶、小三元、混老頭、三槓子、兩立直'],['3 番','混一色、純全帶、二盃口'],['6 番','清一色'],['役滿','國士無雙、四暗刻、大三元、字一色、綠一色、清老頭、四喜和、九蓮寶燈、四槓子、天和、地和'],['少一番','三色、一氣、混全帶、純全帶、混一色、清一色有吃碰就少 1 番'],['振聽','自己打過要胡的牌，或剛放過沒胡，就只能自摸'],['食替','吃碰之後，不能馬上打同一張，也不能打同一組順子的另一頭'],['流局','沒聽牌的人一共付 3,000 點給聽牌的人；莊家聽牌就連莊']]};
const html=t=>{const q=parse(t),[a,...b]=help(q);return`<h4>${full(q)}</h4><p>${a[0]}</p><dl>${b.map(([x,y])=>`<dt>${x}</dt><dd>${y}</dd>`).join('')}</dl><p style="margin-top:10px">好幾家同時能胡同一張時，算離打牌的人最近的那家。</p>`};
const wall=q=>{const W=[];for(let k=0;k<34;k++)for(let i=0;i<4;i++)W.push(k);if(q.f)for(let k=34;k<42;k++)W.push(k);return W};
const off=q=>q.n===13?1:0,/* 最後幾張不能摸；日式另外抽 10 張當寶牌指示，所以只剩 4 張 */dead=(q,kg)=>q.s==='tw'?16+kg:q.s==='hk'?14:4;
const ORP=[0,8,9,17,18,26,27,28,29,30,31,32,33];
const p7=c=>{let p=0,k=0;for(let i=0;i<34;i++){if(c[i])k++;if(c[i]>1)p++}return 6-p+Math.max(0,7-k)},p13=c=>{let k=0,p=0;ORP.forEach(i=>{if(c[i])k++;if(c[i]>1)p=1});return 13-k-p};
const sh=(c,m,q)=>{let a=shan(c,m+off(q));if(!m&&q.s!=='tw'){a=Math.min(a,p13(c));if(q.s==='jp')a=Math.min(a,p7(c))}return a};
const done=(h,m,q)=>sh(cnt(h),m,q)===-1;
const waits=(h,m,q)=>{const c=cnt(h),w=[];for(let k=0;k<34;k++){if(c[k]>=4)continue;c[k]++;if(sh(c,m,q)===-1)w.push(k);c[k]--}return w};
const next=k=>k<27?k%9===8?k-8:k+1:k<31?k===30?27:k+1:k===33?31:k+1;/* 寶牌指示的下一張 */

/* ---------- 算分。o：Q hand（含胡的那張） melds fl win self seat round dealer n f{eight,rob,kong,last,heaven,earth} mix ri（1 立直 2 兩立直） ip dora ura
   回傳 {ok 能不能胡,ex,sum,fu,base,lim} ---------- */
const judge=o=>o.Q.s==='hk'?hk(o):o.Q.s==='jp'?jp(o):Object.assign({ok:true},MJ.tally(Object.assign({},o,{rule:{mix:o.mix||4,fl:o.Q.f&&o.Q.x!==2?1:0,any:o.Q.x===1,hf:o.Q.f}})));
const parts=(S,o)=>{const tr=S.ms.filter(m=>m[1]).map(m=>m[0]),sq=S.ms.filter(m=>!m[1]).map(m=>m[0]),pg=o.melds.filter(m=>m.t!=='chi'),TR=tr.concat(pg.map(m=>m.k[0])),SQ=sq.concat(o.melds.filter(m=>m.t==='chi').map(m=>Math.min(...m.k)));return{tr,sq,TR,SQ,pr:S.pr,kg:pg.filter(m=>m.k.length===4).length}};
const end9=k=>k>26||k%9===0||k%9===8;
const nine=(h,win)=>{if(h.length!==14||h.some(k=>k>26)||new Set(h.map(k=>k/9|0)).size>1)return false;const c=Array(9).fill(0);h.forEach(k=>c[k%9]++);return c.every((v,i)=>v>=(i%8?1:3))};
function hk(o){const{Q,hand,melds,fl,win,self,seat,round}=o,F=o.f||{},all=hand.concat(...melds.map(m=>m.k)),MAX=10,lim=n=>({ok:true,ex:[[n,MAX]],sum:MAX,lim:1});
  if(F.eight)return lim('八花齊');if(F.heaven)return lim('天胡');if(F.earth)return lim('地胡');if(!melds.length&&p13(cnt(hand))===-1)return lim('十三么');
  const su=new Set(all.filter(k=>k<27).map(k=>k/9|0)),ho=all.some(k=>k>26),clr=melds.every(m=>m.t==='an'),E=[],P=(n,v)=>E.push([n,v]);
  if(self)P('自摸',1);if(clr)P('門前清',1);if(F.rob)P('搶槓',1);if(F.kong)P('槓上自摸',1);if(F.last)P('海底',1);
  if(Q.f){if(!fl.length)P('無花',1);[34,38].forEach(b=>{const g=fl.filter(k=>k>=b&&k<b+4);if(g.length===4)P('一台花',2);else if(g.includes(b+seat))P('正花・'+FW[b+seat-34],1)})}
  let best=null;split(cnt(hand)).forEach(S=>{const p=parts(S,o),e=[],A=(n,v)=>e.push([n,v]),dr=p.TR.filter(k=>k>30).length,wi=p.TR.filter(k=>k>26&&k<31).length;let L='';
    if(wi===4)L='大四喜';else if(p.kg===4)L='十八羅漢';else if(!su.size)L='字一色';else if(p.TR.length===4&&!ho&&all.every(end9))L='清么九';else if(p.TR.length===4&&clr&&(self||S.pr===win))L='坎坎胡';else if(!melds.length&&nine(hand,win))L='九子連環';
    if(L){best={s:99,L};return}
    if(p.SQ.length===4)A('平糊',1);if(p.TR.length===4)A('對對糊',3);if(su.size===1)A(ho?'混一色':'清一色',ho?3:7);if(p.TR.length===4&&all.every(end9))A('花么九',1);
    if(dr===3)A('大三元',8);else{if(dr===2&&S.pr>30)A('小三元',5);else p.TR.filter(k=>k>30).forEach(k=>A(HN[k-27]+'刻',1))}
    if(wi===3&&S.pr>26&&S.pr<31)A('小四喜',6);else p.TR.filter(k=>k>26&&k<31).forEach(k=>{if(k-27===round)A('圈風・'+HN[k-27],1);if(k-27===seat)A('門風・'+HN[k-27],1)});
    const s=e.reduce((a,b)=>a+b[1],0);if(!best||s>best.s)best={s,e}});
  if(!best)return{ok:false,ex:[],sum:0};if(best.L)return lim(best.L);const ex=E.concat(best.e),sum=Math.min(MAX,ex.reduce((s,e)=>s+e[1],0));return{ok:sum>=Q.x,ex,sum}}
const LIM=[[13,8000,'累計役滿'],[11,6000,'三倍滿'],[8,4000,'倍滿'],[6,3000,'跳滿'],[5,2000,'滿貫']];
function jp(o){const{Q,hand,melds,win,self,seat,round}=o,F=o.f||{},all=hand.concat(...melds.map(m=>m.k)),clr=melds.every(m=>m.t==='an'),su=new Set(all.filter(k=>k<27).map(k=>k/9|0)),ho=all.some(k=>k>26),val=k=>k>30||k-27===seat||k-27===round;
  const C=[],B=[];/* 跟拆法無關的役 */if(o.ri)B.push([o.ri>1?'兩立直':'立直',o.ri]);if(o.ip&&o.ri)B.push(['一發',1]);if(self&&clr)B.push(['門清自摸',1]);if(F.kong)B.push(['嶺上開花',1]);else if(F.last)B.push([self?'海底撈月':'河底撈魚',1]);if(F.rob)B.push(['搶槓',1]);
  if(all.every(k=>!end9(k))&&(clr||Q.x))B.push(['斷么九',1]);if(su.size===1)B.push(ho?['混一色',clr?3:2]:['清一色',clr?6:5]);
  const Y=[];if(F.heaven)Y.push('天和');if(F.earth)Y.push('地和');if(!su.size)Y.push('字一色');if(all.every(k=>k===32||[19,20,21,23,25].includes(k)))Y.push('綠一色');if(!ho&&all.every(end9))Y.push('清老頭');
  const push=(e,fu,y)=>{const ym=Y.concat(y||[]);let ex,sum,b,lim='';if(ym.length){ex=ym.map(n=>[n,13]);sum=13*ym.length;b=8000*ym.length;lim=ym.length>1?ym.length+' 倍役滿':'役滿';fu=0}else{ex=B.concat(e);if(!ex.length)return;const dn=I=>(I||[]).reduce((s,d)=>s+all.filter(k=>k===next(d)).length,0),d=dn(o.dora),u=o.ri?dn(o.ura):0;if(d)ex.push(['寶牌',d]);if(u)ex.push(['裡寶牌',u]);sum=ex.reduce((s,q)=>s+q[1],0);const L=LIM.find(q=>sum>=q[0]);if(L){b=L[1];lim=L[2]}else{b=fu*Math.pow(2,2+sum);if(b>=2000){b=2000;lim='滿貫'}}}C.push({ok:true,ex,sum,fu,base:b,lim})};
  if(!melds.length&&p13(cnt(hand))===-1)push([],0,['國士無雙']);
  if(!melds.length&&p7(cnt(hand))===-1){const e=[['七對子',2]];if(all.every(end9))e.push(['混老頭',2]);push(e,25)}
  split(cnt(hand)).forEach(S=>{const p=parts(S,o),wi=p.TR.filter(k=>k>26&&k<31).length,dr=p.TR.filter(k=>k>30).length,pl=[];
    /* 胡的那張算在哪一組，會影響符數和暗刻，全部試過挑最高的 */if(S.pr===win)pl.push(['p']);if(p.tr.includes(win))pl.push(['t']);[...new Set(p.sq)].forEach(s=>{if(win>=s&&win<=s+2)pl.push(['s',s])});
    pl.forEach(([w,s])=>{const e=[],A=(n,v)=>e.push([n,v]),y=[],an=p.tr.length+melds.filter(m=>m.t==='an').length-(w==='t'&&!self?1:0),two=w==='s'&&!(win===s+1||win===s+2&&s%9===0||win===s&&s%9===6);
      if(dr===3)y.push('大三元');if(wi===4)y.push('大四喜');else if(wi===3&&S.pr>26&&S.pr<31)y.push('小四喜');if(an===4)y.push('四暗刻');if(p.kg===4)y.push('四槓子');if(!melds.length&&nine(hand))y.push('九蓮寶燈');
      const pf=clr&&p.SQ.length===4&&!val(S.pr)&&two;if(pf)A('平和',1);
      if(clr){const c={};p.SQ.forEach(k=>c[k]=(c[k]||0)+1);const t=Object.values(c).reduce((a,v)=>a+(v>>1),0);if(t===2)A('二盃口',3);else if(t===1)A('一盃口',1)}
      for(let i=0;i<7;i++)if([0,9,18].every(b=>p.SQ.includes(b+i))){A('三色同順',clr?2:1);break}for(let i=0;i<9;i++)if([0,9,18].every(b=>p.TR.includes(b+i)))A('三色同刻',2);
      if([0,9,18].some(b=>[0,3,6].every(i=>p.SQ.includes(b+i))))A('一氣通貫',clr?2:1);
      p.TR.forEach(k=>{if(k>30)A(HN[k-27]+'刻',1);else if(k>26){if(k-27===round)A('場風・'+HN[k-27],1);if(k-27===seat)A('自風・'+HN[k-27],1)}});
      if(p.TR.length===4)A('對對和',2);if(an===3)A('三暗刻',2);if(p.kg===3)A('三槓子',2);if(dr===2&&S.pr>30)A('小三元',2);
      if(all.every(end9)){A('混老頭',2)}else if(end9(S.pr)&&p.TR.every(end9)&&p.SQ.length&&p.SQ.every(k=>k%9===0||k%9===6))A(ho?'混全帶么九':'純全帶么九',(ho?2:3)-(clr?0:1));
      let fu=20;if(pf)fu=self?20:30;else{if(clr&&!self)fu+=10;if(self)fu+=2;if(val(S.pr))fu+=2;if(w==='p'||w==='s'&&!two)fu+=2;let used=0;p.tr.forEach(k=>{const op=w==='t'&&!self&&k===win&&!used&&(used=1);fu+=(op?2:4)*(end9(k)?2:1)});melds.forEach(m=>{if(m.t==='chi')return;const h=end9(m.k[0])?2:1;fu+=m.k.length===4?(m.t==='an'?16:8)*h:2*h});if(fu===20)fu=30;fu=Math.ceil(fu/10)*10}
      push(e,fu,y)})});
  return C.sort((a,b)=>b.base-a.base||b.sum-a.sum||b.fu-a.fu)[0]||{ok:false,ex:[],sum:0}}
/* 付分（港式、日式）。o：p 誰胡 from 誰放槍（null＝自摸） dl 莊家 ln 本場 st 桌上的立直棒 */
const HV=[2,4,8,16,32,48,64,96,128,192,256],up=x=>Math.ceil(x/100)*100;
const pay=(q,T,o)=>{const d=[0,0,0,0],self=o.from==null;for(let i=0;i<4;i++){if(i===o.p||!self&&i!==o.from)continue;let x;if(q.s==='hk')x=self?HV[T.sum]/2:HV[T.sum];else{const D=o.p===o.dl;x=self?up(T.base*(D||i===o.dl?2:1))+o.ln*100:up(T.base*(D?6:4))+o.ln*300}d[i]-=x;d[o.p]+=x}if(q.s==='jp')d[o.p]+=o.st*1000;return d};
const score=(q,T)=>q.s==='tw'?`${T.sum} 台`:q.s==='hk'?T.lim?'爆番':`${T.sum} 番`:T.lim?T.lim:`${T.sum} 番 ${T.fu} 符`;
const noTen=t=>{const n=t.filter(Boolean).length;return t.map(x=>n===0||n===4?0:x?3000/n:-3000/(4-n))};
/* 吃碰之後不能馬上打的牌（日式食替） */
const swap=(q,k,v)=>{if(q.s!=='jp')return[];const r=[k];if(v){const a=Math.min(...v),b=Math.max(...v);if(k<a&&b===a+1&&b%9<8)r.push(b+1);if(k>b&&b===a+1&&a%9>0)r.push(a-1)}return r};
/* 立直：打哪幾張還聽牌 */
const ready=(h,m,q)=>q.s!=='jp'||m.some(x=>x.t!=='an')?[]:[...new Set(h)].filter(k=>{const g=h.slice();g.splice(g.indexOf(k),1);return sh(cnt(g),m.length,q)===0&&waits(g,m.length,q).length});
/* 立直後只能暗槓剛摸到、而且聽的牌不變的那張 */
const riKong=(h,m,q,k,dr)=>{if(k!==dr)return false;const a=h.slice();a.splice(a.lastIndexOf(dr),1);return String(waits(a,m.length,q))===String(waits(h.filter(x=>x!==k),m.length+1,q))};

/* ---------- 電腦（港式、日式）：不能只求快，還要湊得出番或役 ----------
   先列出幾條路（隨便湊、混一色、碰碰胡、斷么），每條路算「還差幾張」加上這條路的難度，走最近的那條。
   V：{Q,h,m,f,seat,round,seen,lv,danger(k)→0～1,dora:[指示牌]} */
const F_=(q,V)=>{let n=0;if(q.f){if(!V.f.length)n++;[34,38].forEach(b=>{const g=V.f.filter(k=>k>=b&&k<b+4);n+=g.length===4?2:g.includes(b+V.seat)?1:0})}return n};
const isV=(k,V)=>k>30||k-27===V.seat||k-27===V.round;
const plans=(V,c,m)=>{const q=V.Q,op=m.some(x=>x.t!=='an'),vt=m.filter(x=>x.t!=='chi'&&isV(x.k[0],V)).length+[27,28,29,30,31,32,33].filter(k=>c[k]>2&&isV(k,V)).length,P=[],ts=[].concat(...m.map(x=>x.k));let s0;
  if(q.s==='hk'){const f=F_(q,V)+vt;s0=f>=q.x?0:op?9:q.x===1?0:f>=1?1.4:2.2}else s0=!op||vt?0:9;P.push([null,s0]);
  const fh=q.s==='hk'?(q.x>2?.1:1.6):1.6;for(let s=0;s<3;s++)if(ts.every(k=>k>26||(k/9|0)===s))P.push([k=>k>26||(k/9|0)===s,fh]);if(!m.some(x=>x.t==='chi'))P.push(['p',q.s==='hk'&&q.x>2?.4:1.3]);if(q.s==='jp'&&q.x&&op&&ts.every(k=>!end9(k)))P.push([k=>!end9(k),0]);else if(q.s==='jp'&&q.x&&!op)P.push([k=>!end9(k),.7]);return P};
const dist=(p,c,m,q)=>{if(p===null)return sh(c,m,q);if(p==='p'){const N=5-off(q)-m;let T=0,D=0;c.forEach(v=>{if(v>2)T++;else if(v===2)D++});T=Math.min(T,N);return 2*(N-T)-Math.min(D,N-T)-(D>N-T?1:0)}return shan(c.map((v,k)=>p(k)?v:0),m+off(q))};
const near=(V,c,m)=>{let b=99,w=null;for(const p of plans(V,c,m)){const d=dist(p[0],c,m.length,V.Q)+p[1];if(d<b){b=d;w=p}}return[b,w]};
const disc=(V,ban=[])=>{const q=V.Q,c=cnt(V.h),L=[],nd=(V.dora||[]).map(next);for(const k of new Set(V.h)){if(ban.includes(k))continue;c[k]--;const[d,p]=near(V,c,V.m);L.push({k,d,p});c[k]++}const m=Math.min(...L.map(r=>r.d));
  L.forEach(r=>{const k=r.k;let u=0;if(r.d<m+.6){c[k]--;const d0=r.d-r.p[1];for(let x=0;x<34;x++){const l=4-V.seen[x]-c[x]-(x===k?1:0);if(l<=0||c[x]>3)continue;c[x]++;if(dist(r.p[0],c,V.m.length,q)<d0)u+=l;c[x]--}c[k]++}r.uk=u;const real=r.d-r.p[1];r.v=-(r.d-m)*120+u*(real<=0?9:3)+(k>26?(isV(k,V)?-2:6)-(c[k]-1)*14:Math.abs(k%9-4)*1.6)-nd.filter(x=>x===k).length*14-(V.danger?V.danger(k):0)*(r.d>=2?190:r.d>=1?80:20)*[.3,.8,1][V.lv]+R()*[34,7,1][V.lv]});return L.sort((a,b)=>b.v-a.v)};
/* 別人打的牌要不要：拿了之後真的更近、而且還湊得出番才拿 */
const claim=(V,k,o)=>{const c=cnt(V.h),b0=near(V,c,V.m)[0];let best=null;const t=(kind,use,v)=>{const c2=c.slice();use.forEach(x=>c2[x]--);const m=V.m.concat([{t:kind==='gang'?'kong':kind,k:kind==='gang'?[k,k,k,k]:[k,...use]}]);let b=99;if(kind==='gang')b=near(V,c2,m)[0];else{const bn=swap(V.Q,k,kind==='chi'?v:null);for(let x=0;x<34;x++)if(c2[x]&&!bn.includes(x)){c2[x]--;b=Math.min(b,near(V,c2,m)[0]);c2[x]++}}const g=b0-b;if((kind==='gang'?g>=0&&(V.Q.s!=='jp'||V.m.some(x=>x.t!=='an')):g>.55)&&(!best||g>best.g))best={k:kind,v,g}};
  if(o.gang)t('gang',[k,k,k]);if(o.pong)t('pong',[k,k]);(o.chi||[]).forEach(v=>t('chi',v,v));if(best&&V.lv===0&&R()<.35)return null;return best};
const selfKong=(V,k)=>{const c=cnt(V.h),b0=near(V,c,V.m)[0];if(c[k]===4){c[k]=0;return near(V,c,V.m.concat([{t:'an',k:[k,k,k,k]}]))[0]<=b0}c[k]--;return near(V,c,V.m)[0]<=b0};
return{PRE,norm,parse,str,fix,title,full,base,sub,rows,help,html,wall,off,dead,sh,done,waits,next,judge,pay,score,noTen,swap,ready,riKong,disc,claim,selfKong}})();
BK.MR=MR;
