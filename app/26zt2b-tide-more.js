/* ===== 退潮快跑：越玩越多的東西 TMO（規則，不含畫面） =====
   HZ 每個地區自己的機關；OP 出發前可選的任務；TB 自找麻煩；海底列車（一站接一站）；修好渡輪。
   TC.make 最後會呼叫 TMO.init(W,工具)，TC.P 會加上 TMO.add(S)，TC.home 會呼叫 TMO.home。 */
const TMO=(()=>{const {AREA,IT,CH,BO}=TD,hy=Math.hypot,R=Math.random,TAU=Math.PI*2,pk=a=>a[Math.floor(R()*a.length)];
/* 任務：開到第幾區才會出現（at＝海圖室等級）、酬勞倍數 */
const OP={
 esc:{n:'帶鄰居回來',at:1,g:1,d:'有人困在裡面。找到後會跟著你走，一起站進出口才算。走路會碎念，會引來敵人',go:'鄰居',ok:'一起站進出口'},
 hunt:{n:'追獵',at:2,g:1.3,d:'三隻特別兇的躲在城裡，地圖上有標記。全部打倒再回來',go:'目標',ok:'可以回去了'},
 haul:{n:'搬大件',at:3,g:1.6,d:'一件大東西，要空出三分之一的包包。扛著走得慢，還會有人來搶',go:'大件',ok:'扛去出口'},
 pump:{n:'守住抽水站',at:4,g:1.5,d:'站在抽水站旁邊撐 24 秒，敵人會一波一波來。守住當場就噴出好東西',go:'抽水站',ok:'可以回去了'}};
const HAUL=['麵攤的大冰櫃','櫥窗裡的大熊','旋轉木馬的白馬','沒人領的引擎','會發光的標本缸','天文台的大鏡片'],WHO=['賣雞蛋糕的阿伯','等了三十年的櫃姐','扮玩偶的工讀生','吊車司機','夜班飼育員','數星星的老師'];
const HUN=['街口一霸','欠很多錢的那隻','聽說會加班的那隻','昨天搶你便當的','把路占住的','半夜唱歌的'];
/* 自找麻煩：任一地區浪高開到 4 才有。加成是賣價和經驗 */
const TB={swarm:['人潮','敵人多一半',30],elite:['狠角色','強的那種變多',35],fast:['急潮','漲潮快很多',35],glass:['玻璃心','血量只有一半',45],nomed:['忘了帶繃帶','沒有繃帶可以用',25],dark:['頭燈沒電','看得到的範圍小三成',25],nomap:['地圖濕掉了','沒有小地圖和箭頭',20],few:['少兩個出口','只剩小船和燈塔',25],loud:['新鞋會叫','腳步聲大一倍',20],small:['包包破洞','少三成格子',30],boss:['頭目醒著','一進去就來找你',40]};
/* 列車上的強化：[名字, 說明, 稀有度, 效果]；後面幾個會改變打法 */
const BN={
 dmg:['磨利一點','傷害 +25%',0,{dmg:25}],rate:['手速','射速 +20%',0,{rate:20}],hp:['便當','血量 +25%',0,{hp:25}],spd:['跑鞋','跑速 +7%',0,{spd:7}],cap:['再塞一格','包包 +8 格',0,{cap:8}],srch:['手腳俐落','搜尋快 40%',0,{srch:40}],luck:['好預感','好東西 +25%',0,{luck:25}],crit:['瞄準心臟','暴擊率 +12%、暴擊傷害 +30%',1,{crit:12,cdmg:30}],leech:['以戰養戰','打倒敵人回 4% 血',1,{leech:4}],sneak:['貓步','偷襲傷害 +120%、更安靜',1,{sneak:120,quiet:25}],roll:['翻不完','翻滾冷卻少 30%',1,{roll:30}],reg:['越戰越勇','血越少傷害越高，最多 +60%',1,{rage:60}],
 dbl:['多一發','每次多射一發',2,{dbl:1}],prc:['穿過去','子彈多穿一個敵人',2,{prc:1}],bnc:['彈回來','子彈會多彈兩次',2,{bnc:2}],xpl:['連鎖','打倒的敵人會爆炸，炸到旁邊的',2,{xpl:1}],shd:['氣泡罩','每隔一陣子擋掉一次攻擊',2,{shd:1}],rcr:['翻滾鴨','翻滾時留下一顆鴨鴨炸彈',2,{rcr:1}],pet:['幽靈水手','多一個夥伴跟著你開火',2,{pet:1}],stm:['踩電線','腳邊的敵人每兩秒被電一次',2,{stm:1}]};
/* 下一站的規則 */
const ST={norm:['普通站','沒什麼特別的',0],rich:['寶庫站','保險箱多兩個，敵人也多',0],boss:['頭目站','打倒頭目，車門才會開。掉很多好東西',0],calm:['休息站','敵人很少，補回一半的血',0],rush:['趕時間','漲潮很快，寶貝賣價 +20%',20],elit:['狠角色站','強敵很多，寶貝賣價 +25%',25],dark:['停電站','看不遠，好東西 +40%',0]};
/* 列車改裝：用車票換，一直有效 */
const RU={dm:['工具間','車上傷害 +4%',15],hp:['臥鋪','每站多補 6% 血',8],cap:['行李車廂','車上多 2 格',10],lk:['餐車','車上好東西 +5%',10],pay:['頭等艙','下車賣價 +4%',10],sf:['保險櫃','車上倒下多保住 2 格',8],rr:['換一批','每趟多重抽 1 次強化',5],st:['直達車','從更後面的站出發，並先拿強化',6]};
const rcost=(k,l)=>Math.ceil((k==='st'||k==='rr'?4:2)*Math.pow(1.34,l));
/* 修好渡輪：[名字, 說明, 條件[種類,數量,文字], 錢, 材料, 長期效果, 效果文字] */
const SH=[
 ['補船殼的洞','船漏水三十年了，它只是不說',['out',8,'平安回來 8 次'],2e3,{plank:20,bolt:20},{hp:6},'血量 +6%'],
 ['鋪甲板','踩下去終於不會叫了',['op',3,'完成 3 個任務'],1e4,{plank:45,cloth:25},{dmg:6},'傷害 +6%'],
 ['接好廣播','「各位旅客，本船誤點一萬天」',['bk',3,'打倒過 3 種頭目'],4e4,{wire:60,chip:8},{gold:8},'賣價 +8%'],
 ['點亮主燈','海上第一次有人看得到我們',['fc',5,'六個地區都開了'],1e5,{glass:90,batt:45},{luck:8},'好東西 +8%'],
 ['修錨機','它放得下，也收得起來',['op',12,'完成 12 個任務'],2.5e5,{pipe:80,cog:22},{roll:10},'翻滾冷卻少 10%'],
 ['一號引擎','咳了三聲，活過來了',['rl',6,'海底列車到第 6 站'],6e5,{oil:260,cog:80},{spd:3},'跑速 +3%'],
 ['整理客房','每間都放了一雙藍白拖',['tr',50,'收藏 50 種'],1.5e6,{cloth:500,plank:500},{cap:5},'包包 +5 格'],
 ['二號引擎','兩顆心臟一起跳',['bk',6,'六個頭目都打倒過'],4e6,{cog:180,oil:500,cry:80},{dmg:10},'傷害 +10%'],
 ['海圖桌','上面畫著海去了哪裡',['dmx',50,'到過危險 50'],1e7,{chip:260,glass:1000},{ext:15},'出口等待少 15%'],
 ['船長室','門牌還是空白的，等你寫',['rl',12,'海底列車到第 12 站'],6e7,{cry:320,moon:50},{srch:15},'搜尋快 15%'],
 ['裝上螺旋槳','比想像中大很多',['tb',30,'帶著三個以上麻煩回來 30 次'],4e8,{pipe:1800,cog:600,moon:120},{hp:14},'血量 +14%'],
 ['點火','三十年來第一聲汽笛',['rl',20,'海底列車到第 20 站'],3e9,{moon:300,cry:900},{gold:30},'賣價 +30%']];
const sval=(S,c)=>{const k=c[0];return Math.min(c[1],k==='out'?S.ct.out|0:k==='op'?S.ct.op|0:k==='bk'?AREA.filter(a=>S.ct['b_'+a.boss]).length:k==='fc'?S.fc.chart|0:k==='rl'?S.ct.rl|0:k==='tr'?Object.keys(S.tr).length:k==='dmx'?S.dmx:k==='tb'?S.ct.tb3|0:0)};
/* 全部修好以後：遠洋，一級一級沒有盡頭 */
const sea=l=>({n:'遠洋 '+(l+1),c:['rl',Math.min(60,21+l),'海底列車到第 '+Math.min(60,21+l)+' 站'],g:Math.round(5e9*Math.pow(1.7,l)),m:{moon:Math.round(260*Math.pow(1.1,l)),cry:Math.round(700*Math.pow(1.1,l)),cog:Math.round(600*Math.pow(1.1,l))}});
const step_=S=>{const l=S.ship|0;if(l>=SH.length){const s=sea(l-SH.length);return{n:s.n,d:'往更遠的海開',c:s.c,g:s.g,m:s.m,t:'傷害、血量各 +2%'}}const s=SH[l];return{n:s[0],d:s[1],c:s[2],g:s[3],m:s[4],t:s[6]}};
const sok=S=>{const s=step_(S);return sval(S,s.c)>=s.c[1]&&TC.can(S,s)};
const build=S=>{if(!sok(S))return 0;TC.pay(S,step_(S));S.ship=(S.ship|0)+1;return 1};
/* 長期加成：渡輪；在列車上再加強化和改裝 */
const add=(S,run)=>{const a={},p=o=>{for(const k in o)a[k]=(a[k]||0)+o[k]},l=S.ship|0;SH.slice(0,l).forEach(s=>p(s[5]));if(l>SH.length)p({dmg:(l-SH.length)*2,hp:(l-SH.length)*2});if(run){const u=S.ru||{};p({dmg:(u.dm|0)*4,cap:(u.cap|0)*2,luck:(u.lk|0)*5});run.bo.forEach(k=>p(BN[k][3]))}return a};
const open={op:S=>Object.keys(OP).filter(k=>(S.fc.chart|0)>=OP[k].at),tb:S=>S.wv.some(v=>v>=4),rail:S=>(S.fc.chart|0)>=5},tbm=S=>Math.min(5,2+Math.floor(Math.max(...S.wv)/5));
/* ---- 海底列車 ---- */
const D0=S=>Math.max(6,Math.round(S.dmx*.62)),rD=(S,n)=>D0(S)+Math.round((n-1)*3.2+Math.max(0,n-10)*1.6);
const ride=S=>{const u=S.ru||{},k=u.st|0;S.rail={n:1+k*2,s0:1+k*2,bag:[],hp:1,med:2,xp:0,bo:[],ar:Math.floor(R()*6),st:'norm',ph:'go',rr:u.rr|0,pay:0,seed:1+Math.floor(R()*1e9),own:k};return S.rail};
const offer=S=>{const r=S.rail,K=Object.keys(BN),L=[];while(L.length<3){const k=pk(K),q=BN[k][2];if(L.includes(k)||R()<q*.22||q===2&&r.bo.filter(x=>x===k).length>=3)continue;L.push(k)}r.of=L;return L};
const routes=S=>{const r=S.rail,n=r.n,o=[],K=Object.keys(ST).filter(k=>k!=='boss'&&(k!=='calm'||r.hp<.75));const bs=n%5===0;while(o.length<2){const a=Math.floor(R()*6),k=bs?'boss':pk(K);if(o.some(q=>q.ar===a||!bs&&q.st===k)||a===r.ar)continue;o.push({ar:a,st:k})}r.rt=o;return o};
/* 一站結束：東西留在車上，等玩家選下車或繼續 */
const arrive=(W,S)=>{TOD.home(W,S);const r=S.rail,u=S.ru||{};r.bag=W.bag.map(b=>Object.assign({},b,{no:0}));r.xp=Math.round(W.xp+12+W.D);r.hp=Math.min(1,W.H.hp/W.H.mh+.2+(u.hp|0)*.06);r.med=Math.min(W.C.med+1,W.H.med+1);TC.cnt(W,S);W.kills=W.opened=W.sn=0;W.dk=[];r.pay+=ST[r.st][2];r.done=(r.done|0)+1;S.ct.rl=Math.max(S.ct.rl|0,r.n);r.D=W.D;r.n++;r.ph='pick';r.of=null;r.rt=null};
const go=(S,i)=>{const r=S.rail,q=r.rt[i];r.ar=q.ar;r.st=q.st;r.ph='go';r.seed=1+Math.floor(R()*1e9);if(q.st==='calm')r.hp=Math.min(1,r.hp+.5)};
const rpay=S=>{const r=S.rail,u=S.ru||{};return(r.done|0)*8+r.pay+(u.pay|0)*4},rtk=(r,ok)=>Math.floor((r.done|0)*(ok?1.5:.7)+((r.done|0)>=5?ok?2:1:0));
const off=S=>{const r=S.rail,C=TC.P(S,r),b=r.bag,us=()=>b.reduce((a,x)=>a+x.s,0);const W={bag:b,o:{ar:r.ar,wv:0,tr:1,tb:[]},C,out:1,wx:{},kills:0,opened:0,sn:0,xp:r.xp,D:r.D||1,dk:[],qk:[],used:us,cap:()=>C.cap,fullb:()=>{const u=us()/C.cap;return u>=.97?.5:u>=.8?.25:u>=.5?.1:0},rm:rpay(S)};const o=TC.home(W,S);o.tk=rtk(r,1);S.tk=(S.tk|0)+o.tk;o.st=r.n-1;S.rail=null;return o};

/* ---- 一趟開始前就要改的數字 ---- */
const pre=(o,C)=>{const t=o.tb||[],h=k=>t.includes(k);if(h('glass'))C.hp=Math.round(C.hp*.5);if(h('nomed'))C.med=0;if(h('small'))C.cap=Math.round(C.cap*.7);if(o.tr)C.safe+=((o.S.ru||{}).sf|0)*2;return{n:(h('swarm')?1.5:1)*(o.tr?({rich:1.3,calm:.35})[o.tr.st]||.85:1),el:(h('elite')?.2:0)+(o.tr&&o.tr.st==='elit'?.3:0),vr:(h('dark')||o.tr&&o.tr.st==='dark')?.68:1,td:(h('fast')?.55:1)*(o.tr?o.tr.st==='rush'?.42:.62:1),luck:o.tr&&o.tr.st==='dark'?40:0,loud:h('loud')?2:1,safe:o.tr&&o.tr.st==='rich'?2:0}};
/* ---- 每個地區的機關 ---- */
function init(W,K){const {spawn,ouch,hurt,boom,drop,one,entry,noise,call,mv,ev,solid,vk,wm}=K,{H,M,o,D}=W,ar=AREA[o.ar],N=M.N,q=W.C.q,X=W.mx={dv:[],pools:[],off:0,t:10+R()*6,n:0,ride:null,low:0,fall:[]};const dm=12*1.5*TC.pw(1.075,D-1),far=(x,z)=>hy(x-H.x,z-H.z),T=(x,z)=>M.t[(z|0)*N+(x|0)];
  const later=[],at=(t,f)=>later.push({t,f}),blast=(x,z,r,k,eh=.5)=>{if(k==='elec')ev('elec',{x,z,r});else ev(k==='drop'?'slam':'boom',{x,z,r,k});for(const e of W.en)if(!e.dead&&!e.hide&&hy(e.x-x,e.z-z)<r+e.r){hurt(e,e.mh*(e.boss?.05:e.el?eh*.6:eh),{area:1,x,z,kb:1,slow:k==='elec'?1:0})}if(far(x,z)<r+.25)ouch(dm,null,x,z)},warn=(x,z,r,T_)=>{if(far(x,z)<26)ev('warn',{x,z,r,T:T_,hz:1})};
  const spot=(a,b)=>{const an=R()*TAU,d=a+R()*(b-a);return[H.x+Math.sin(an)*d,H.z+Math.cos(an)*d]},dev=(k,n,f)=>{for(let i=0;i<n;i++){const p=M.free((x,z,j)=>M.ds[j]>8&&f(x,z,j)&&X.dv.every(d=>hy(d.x-x,d.z-z)>8),300);if(p)X.dv.push({k,x:p.x,z:p.z,u:0,on:0})}};
  const near1=(x,z)=>!solid(x+1,z)&&!solid(x-1,z);
  if(!o.calm){if(ar.id==='old')dev('hyd',7,(x,z,j)=>!M.rm[j]&&near1(x,z));if(ar.id==='aqua'){dev('brk',5,(x,z)=>near1(x,z));for(let i=0;i<26;i++){const p=M.free((x,z,j)=>M.ds[j]>7&&X.pools.every(a=>hy(a.x-x,a.z-z)>5.5),80);if(p)X.pools.push({x:p.x,z:p.z,r:2+R()*.9,q:i%3})}}
    if(ar.id==='old')X.cars=M.pr.filter(p=>p.k==='car').map(p=>({p,on:0}));if(ar.id==='park')X.rides=M.pr.filter(p=>p.big&&/ferris|carou|tower|swing/.test(p.k))}
  const HZ={
   old(dt){for(const c of X.cars||[]){if(c.on>0){c.on-=dt;c.b=(c.b||0)-dt;if(c.b<=0){c.b=1.1;ev('horn',{x:c.p.x,z:c.p.z});noise(c.p.x,c.p.z,11,'car')}}else if(!c.u&&H.v>3&&far(c.p.x,c.p.z)<1.7){c.u=1;c.on=4.5;ev('car',{x:c.p.x,z:c.p.z})}}},
   mall(dt){if(X.sale&&(X.sale.t-=dt)<=0){if(!X.sale.b.op)X.sale.b.mk=0;X.sale=null}if(X.clr&&(X.clr.t-=dt)<=0){const c=X.clr;X.clr=null;if(far(c.x,c.z)<7.5){for(let i=0;i<3;i++){const p=M.free((x,z)=>hy(x-c.x,z-c.z)<11&&hy(x-c.x,z-c.z)>5,300);if(p){const e=spawn(i?'vac':'guard',p.x,p.z);e.st=2;e.cd=1}}ev('say1',{a:'清場人員到了',b:'現在離開還來得及'})}else ev('say1',{a:'清場完畢，沒有人',b:''})}
    if((X.t-=dt)<=0){X.t=30+R()*10;if(X.n++%2===0){const L=M.bx.filter(b=>!b.op&&!b.lock&&!b.mk&&BXK.includes(b.k)&&far(b.x,b.z)>7&&far(b.x,b.z)<30),b=L.length&&pk(L);if(b){b.mk=1;b.it=[one('vault',2),one('vault',1),one('case',2)];X.sale={b,t:32};b.sale=1;ev('say1',{a:'限時特賣，只有 32 秒',b:'金色記號那一箱，全是好東西',c:'#ffe08a'})}}else{X.clr={x:H.x,z:H.z,t:7};ev('say1',{a:'廣播：現在開始清場',b:'7 秒內離開這一帶',c:'#ffb0a0'});ev('warn',{x:H.x,z:H.z,r:7.5,T:7,hz:1,sf:1})}}},
   park(dt){if(X.ride){const r=X.ride;r.t+=dt;if(r.t>2.4&&r.k!=='ferris'&&r.k!=='tower'){r.p.sp=(r.p.sp||0)+dt*6;r.b-=dt;if(r.b<=0){r.b=.55;for(const e of W.en)if(!e.dead&&hy(e.x-r.p.x,e.z-r.p.z)<5+e.r)hurt(e,e.mh*(e.boss?.03:.3),{area:1,x:r.p.x,z:r.p.z,kb:3});if(far(r.p.x,r.p.z)<5.1){ouch(dm*.7,null);const a=Math.atan2(H.x-r.p.x,H.z-r.p.z);mv(H,Math.sin(a)*1.6,Math.cos(a)*1.6,.3)}}}if(r.t>9.5){X.ride=null;ev('ridef',{x:r.p.x,z:r.p.z});for(let i=0;i<2;i++){const a=R()*TAU;drop(one('case',i?1:2),r.p.x+Math.sin(a)*4.2,r.p.z+Math.cos(a)*4.2)}}}
    else if((X.t-=dt)<=0&&X.rides&&X.rides.length){X.t=15+R()*8;const p=X.rides.slice().sort((a,b)=>far(a.x,a.z)-far(b.x,b.z))[R()<.75?0:1]||X.rides[0];if(far(p.x,p.z)>24)return;X.ride={p,k:p.k,t:0,b:0};ev('ride',{p});if(p.k==='ferris')for(let i=0;i<9;i++){const a=R()*TAU,d=R()*6,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d,t=2.2+i*.55;at(t-1,()=>{warn(x,z,1.7,1);X.fall.push({k:'cab',x,z,t:1,T:1,c:i})});at(t,()=>blast(x,z,1.7,'drop'))}else if(p.k==='tower')for(let i=0;i<3;i++){at(.6+i*2.4,()=>warn(p.x,p.z,5.6,1.7));at(2.3+i*2.4,()=>blast(p.x,p.z,5.6,'drop',.4))}else warn(p.x,p.z,5.1,2.4)}},
   port(dt){if((X.t-=dt)<=0){X.t=12+R()*7;ev('crane',{});for(let i=0;i<4;i++){const[x,z]=i?spot(2,8):[H.x,H.z];if(x<3||z<3||x>N-4||z>N-4||T(x,z)===1)continue;const d=i*.35;at(d+.01,()=>{warn(x,z,1.9,1.7);X.fall.push({k:'box',x,z,t:1.7,T:1.7,c:i})});at(1.7+d,()=>{blast(x,z,1.9,'drop',.7);noise(x,z,9,'flare');if(R()<.5&&!T(x,z))for(let j=0;j<1+(R()<.3);j++)drop(one('crate',R()<.3?2:1),x,z)})}}},
   aqua(dt){X.off=Math.max(0,X.off-dt);if((X.t-=dt)<=0){X.t=5;X.n++;if(!X.off)for(const p of X.pools)if(p.q===X.n%3&&far(p.x,p.z)<22){warn(p.x,p.z,p.r,1.5);at(1.5,()=>{if(!X.off)blast(p.x,p.z,p.r,'elec',.35)})}}},
   star(dt){if(X.low>0){X.low-=dt;if(X.low<=0)ev('say1',{a:'重力回來了',b:'',c:'#c8b8ff'})}if((X.t-=dt)<=0){X.t=13+R()*7;if(X.n++%3===2){X.low=10;ev('say1',{a:'失重了',b:'10 秒內跑得飛快，包包也沒有重量',c:'#c8b8ff'})}else{ev('meteor',{});for(let i=0;i<6;i++){const[x,z]=i?spot(1,7.5):[H.x,H.z];if(x<3||z<3||x>N-4||z>N-4)continue;const d=i*.28;at(d+.01,()=>{warn(x,z,1.5,1.5);X.fall.push({k:'met',x,z,t:1.5,T:1.5})});at(1.5+d,()=>{blast(x,z,1.5,'met',.6);if(!T(x,z)&&R()<.28)drop(R()<.3?entry('cry'):one('desk',2),x,z)})}}}}};
  const BXK=['crate','bin','shelf','locker','fridge','desk','tool','vend','case'];
  /* ---- 任務 ---- */
  let P=null;if(o.op){const k=o.op,free=(a,b)=>M.free((x,z,j)=>M.ds[j]>a&&M.ds[j]<b&&near1(x,z),900)||M.free((x,z,j)=>M.ds[j]>20);P=W.op={k,st:0,t:0,nm:k==='esc'?WHO[o.ar]:k==='haul'?HAUL[o.ar]:k==='pump'?'抽水站':'目標'};if(k==='hunt'){P.L=[];const nn=HUN.slice();for(let i=0;i<3;i++){const p=free(22,90),e=spawn(pk(Object.keys(ar.en).filter(k=>k!=='mimic'&&k!=='puff'&&k!=='rival')),p.x,p.z,1);e.mh*=1.9;e.hp=e.mh;e.dm*=1.2;e.hunt=1;e.nm=nn.splice(Math.floor(R()*nn.length),1)[0];P.L.push(e)}P.x=P.L[0].x;P.z=P.L[0].z}else{const p=free(30,80);P.x=p.x;P.z=p.z;if(k==='esc'){P.h=0;P.v=0;P.ph=0;P.hp=1;P.sit=0;P.nz=6}if(k==='haul')P.s=Math.round(W.C.cap*.34)}}
  const opS=dt=>{if(!P)return;const d=P.x===undefined?0:far(P.x,P.z);if(P.k==='hunt'){const n=P.L.filter(e=>e.dead).length;if(n!==P.n){P.n=n;if(n)ev('op',{s:n>=3?'三隻都解決了':`還有 ${3-n} 隻`,ok:n>=3})}P.st=n>=3?2:0;const e=P.L.filter(e=>!e.dead).sort((a,b)=>far(a.x,a.z)-far(b.x,b.z))[0];if(e){P.x=e.x;P.z=e.z}}
    else if(P.k==='pump'){if(P.st===2)return;const on=d<2.9;if(on&&!P.st){P.st=1;P.w=1.5;ev('op',{s:'抽水機動了，守住它'})}if(P.st===1){P.t=Math.max(0,P.t+(on?dt:-dt*.5));P.w-=dt;if(P.w<=0){P.w=5.2;const n=2+(D>20?1:0)+(P.t>14?1:0);for(let i=0;i<n;i++){const p=M.free((x,z)=>hy(x-P.x,z-P.z)>8&&hy(x-P.x,z-P.z)<16,300);if(p){const e=spawn(pk(Object.keys(ar.en).filter(k=>k!=='mimic'&&k!=='rival'&&k!=='angler')),p.x,p.z,R()<.12);e.st=2;e.cd=1}}ev('wave',{})}if(P.t>=24){P.st=2;ev('op',{s:'守住了！',ok:1});for(let i=0;i<4;i++)drop(one('safe',i<2?2:1),P.x,P.z)}}}
    else if(P.k==='haul'){if(P.st===2){P.x=H.x;P.z=H.z;P.w=(P.w===undefined?9:P.w)-dt;if(P.w<=0){P.w=21;call(2+(D>25?1:0));ev('op',{s:'有人看上你的大件了'})}return}if(d<1.6){if(W.used()+P.s>W.C.cap){if(!P.no){P.no=1;ev('op',{s:`要空出 ${P.s} 格才扛得動`})}}else{P.t+=dt;if(P.t>1.8){P.st=2;W.hs=P.s;ev('op',{s:'扛起來了，去出口',ok:1});noise(H.x,H.z,10,'open')}}}else{P.t=0;if(d>3)P.no=0}}
    else{/* 帶人：跟著主角走 */if(!P.st){if(d<1.7){P.st=2;ev('op',{s:P.nm+'：「我跟你走！」',ok:1})}return}P.nz-=dt;if(P.nz<=0){P.nz=10+R()*5;ev('chat',{});noise(P.x,P.z,6.5,'chat')}if(P.sit>0){P.sit-=dt;P.v=0;if(P.sit<=0)P.hp=1;return}for(const e of W.en)if(!e.dead&&e.st===2&&!e.hide&&hy(e.x-P.x,e.z-P.z)<1.3)P.hp-=dt*.35;if(P.hp<=0){P.sit=5;ev('op',{s:P.nm+'腿軟了，等一下'});return}let tx=0,tz=0;if(d>1.5){if(W.los(P.x,P.z,H.x,H.z)&&d<9){tx=H.x-P.x;tz=H.z-P.z;P.pa=null}else{P.pt=(P.pt||0)-dt;if(!P.pa||P.pt<=0){P.pa=W.path(P.x,P.z,H.x,H.z,3000);P.pi=0;P.pt=.7}const n=P.pa[P.pi];if(n){tx=n[0]-P.x;tz=n[1]-P.z;if(hy(tx,tz)<.3)P.pi++}}const l=hy(tx,tz)||1,s=Math.min(5.2,2.6+d*.6);P.v=s;P.ph+=s*dt;P.h=Math.atan2(tx,tz);mv(P,tx/l*s*dt,tz/l*s*dt,.26)}else P.v=0}};
  TOD.init(W,K);
  /* 醒著的頭目：離太遠就沿路找過來 */
  const B=W.boss;if(B&&(o.tb||[]).includes('boss')||B&&o.tr&&o.tr.st==='boss'){if((o.tb||[]).includes('boss')){B.sl=0;B.st=2;B.cd=2;B.pa=null;at(1.2,()=>ev('say1',{a:B.d.n+'醒著',b:'牠正往你這邊走',c:'#ffb0a0'}))}}
  if(o.tr){const r=o.tr;W.bag=r.bag.map(b=>Object.assign({},b));H.hp=Math.max(1,H.mh*r.hp);H.med=r.med;W.xp=r.xp;M.sw=null;M.ex.forEach(e=>{e.k='tram'})}if((o.tb||[]).includes('few')){M.ex.length=Math.min(2,M.ex.length);M.sw=null}
  const s0=W.step;W.step=(dt,ix,iz)=>{if(W.out||W.dead)return;s0(dt,ix,iz);if(W.out||W.dead)return;for(let i=later.length-1;i>=0;i--){const l=later[i];if((l.t-=dt)<=0){later.splice(i,1);l.f();if(W.dead)return}}for(let i=X.fall.length-1;i>=0;i--)if((X.fall[i].t-=dt)<=0)X.fall.splice(i,1);
    if(!o.calm)HZ[ar.id](dt);for(const d of X.dv){if(d.on>0){d.on-=dt;if(d.k==='hyd')for(const e of W.en)if(!e.dead&&hy(e.x-d.x,e.z-d.z)<4){const a=Math.atan2(e.x-d.x,e.z-d.z);mv(e,Math.sin(a)*5*dt,Math.cos(a)*5*dt,e.r*.8,e.d.fly);e.slow=1;if(e.boss)e.slow=.4}continue}if(d.us)continue;if(far(d.x,d.z)<1.35){d.u+=dt;if(d.k==='hyd'?d.u>.25&&W.en.some(e=>!e.dead&&e.st===2&&hy(e.x-d.x,e.z-d.z)<6):d.u>1){d.us=1;if(d.k==='hyd'){d.on=5;ev('hyd',{d})}else{X.off=40;ev('brk',{d})}}}else d.u=0}
    opS(dt);if(q.shd){if(H.sh)X.sg=0;else{X.sg=(X.sg||0)+dt;if(X.sg>12/q.shd){H.sh=1;ev('shd',{})}}}
    if(q.pet){X.pt=(X.pt||0)-dt;if(X.pt<=0){X.pt=.75/q.pet;const e=W.en.filter(e=>!e.dead&&e.st===2&&!e.hide&&far(e.x,e.z)<7.5&&W.los(H.x,H.z,e.x,e.z,1)).sort((a,b)=>far(a.x,a.z)-far(b.x,b.z))[0];if(e)W.pj.push({x:H.x,z:H.z,a:Math.atan2(e.x-H.x,e.z-H.z),v:14,d:Math.max(4,W.wm.dps*.22),l:.6,me:1,w:'sling',pr:0,bn:0,ao:0,kb:0,slow:0,hm:2,hs:null,pet:1})}}
    if(q.stm){X.st=(X.st||0)-dt;if(X.st<=0){X.st=2;let n=0;for(const e of W.en)if(!e.dead&&!e.hide&&e.st===2&&far(e.x,e.z)<2.8){hurt(e,W.wm.dps*.5*q.stm,{area:1,slow:1});n=1}if(n)ev('elec',{x:H.x,z:H.z,r:2.6})}}
    if(B&&!B.dead&&(o.tb||[]).includes('boss')&&far(B.x,B.z)>12){B.pt=(B.pt||0)-dt;if(B.pt<=0||!B.pa2){B.pt=2;B.pa2=W.path(B.x,B.z,H.x,H.z,6000);B.pj2=0}const n=B.pa2[B.pj2];if(n){const a=n[0]-B.x,b=n[1]-B.z,l=hy(a,b)||1;if(l<.4)B.pj2++;B.h=Math.atan2(a,b);B.x+=a/l*B.d.s*1.3*dt;B.z+=b/l*B.d.s*1.3*dt;B.v=2;B.ph+=dt*2}}};
}
/* 任務成功了沒、麻煩加成、車票 */
const home=(W,S,ok)=>{TOD.home(W,S);const o=W.o,t=o.tb||[],P=W.op,r={m:1,g:0,tk:0};if(W.rm)r.m*=1+W.rm/100;if(t.length){r.m*=1+t.reduce((a,k)=>a+TB[k][2],0)/100;if(ok){r.tk+=Math.floor(t.length/2);if(t.length>=3)S.ct.tb3=(S.ct.tb3|0)+1}}
  if(P){const d=P.st===2&&(P.k!=='esc'||hy(P.x-W.H.x,P.z-W.H.z)<7);r.op={k:P.k,ok:ok&&d?1:0};if(ok&&d){r.g+=Math.round(190*OP[P.k].g*TC.pw(TC.KV,W.D-1)/10)*10;r.tk+=1+(W.D>=30?1:0);S.ct.op=(S.ct.op|0)+1;S.ct['op_'+P.k]=(S.ct['op_'+P.k]|0)+1}}
  if(o.tr&&!ok){r.tk+=rtk(S.rail,0);r.st=S.rail.n;S.rail=null}if(!o.tr||!ok)S.tk=(S.tk|0)+r.tk;return r};
return{OP,TB,BN,ST,RU,SH,rcost,sval,step_,sok,build,add,open,tbm,rD,ride,offer,routes,arrive,go,rpay,rtk,off,pre,init,home}})();
