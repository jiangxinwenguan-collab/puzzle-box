/* ===== 退潮快跑：每趟不一樣的東西 TOD（規則，不含畫面） =====
   OD 每趟一件怪事（18 種）；BK 每區輪流出現的頭目（加進 TD.BO）和牠們的新招式；SP 少見的特殊房間（24 間，8 種玩法）。
   TMO.init 會呼叫 TOD.init(W,工具)，TMO.home 會呼叫 TOD.home。畫面在 26zt4c。遇過的記在 S.od。 */
const TOD=(()=>{const {AREA,IT,BO,EN}=TD,hy=Math.hypot,R=Math.random,TAU=Math.PI*2,pk=a=>a[Math.floor(R()*a.length)];
/* ---- 頭目：每區多兩隻。第一次去一定是原本那隻，之後輪流 ---- */
Object.assign(BO,{
 neon:{a:0,n:'半夜不關燈',s0:'整條街最亮的招牌。電費是誰在繳，一直是個謎',h:600,d:18,s:2,r:1,mv:['spin','march','slam'],x:155},
 pot:{a:0,n:'滾了三十年',s0:'麻辣鍋老闆說要關火，說了三十年',h:700,d:19,s:1.6,r:1.1,mv:['pool','lobs','ring'],x:160},
 mann:{a:1,n:'櫥窗大小姐',s0:'當季最新款。哪一季的，她不讓人問',h:700,d:19,s:2.4,r:.9,mv:['clone','burst','dash'],x:175},
 cash:{a:1,n:'刷卡機大人',s0:'請問要存發票載具嗎？不存也要打你',h:820,d:17,s:1.7,r:1,mv:['grab','march','toys'],x:180},
 horse:{a:2,n:'脫隊的木馬',s0:'轉了三十年，終於決定直直地跑',h:760,d:23,s:2.9,r:1,mv:['dash','spin','dash'],x:195},
 jack:{a:2,n:'驚喜盒先生',s0:'每次都說這是最後一次驚喜',h:780,d:22,s:1.6,r:1,mv:['dig','toys','ring'],x:195},
 hook:{a:3,n:'吊勾老大',s0:'看到什麼都想吊起來，包括你',h:980,d:25,s:1.7,r:1.15,mv:['suck','slam','lobs'],x:225},
 fork:{a:3,n:'堆高機小姐',s0:'駕照是自己印的',h:960,d:26,s:2.4,r:1.15,mv:['dash','march','call'],x:225},
 kraken:{a:4,n:'館長的寵物',s0:'館長說牠很乖，館長已經不在了',h:1000,d:21,s:1.8,r:1.25,mv:['suck','pool','grab'],x:245},
 puffk:{a:4,n:'河豚王阿爆',s0:'氣了三十年，還沒消氣',h:900,d:24,s:2,r:1.15,mv:['hop','spin','ring'],x:245},
 sat:{a:5,n:'迷路的衛星',s0:'一直在問地球在哪裡。就在你腳下啊',h:1120,d:26,s:2.2,r:1.1,mv:['bolt','spin','march'],x:285},
 moonb:{a:5,n:'值班的月亮',s0:'天上那顆是代班的',h:1200,d:27,s:1.7,r:1.25,mv:['suck','clone','lobs'],x:290}});
const boss=(S,a)=>{const A=AREA[a],L=[A.boss,...Object.keys(BO).filter(k=>BO[k].a===a)];if(!S.ct['b_'+A.boss])return A.boss;const n=k=>S.ct['k_'+k]|0,lo=Math.min(...L.map(n)),f=L.filter(k=>n(k)===lo);return R()<.55?pk(f):pk(L)};
/* ---- 怪事：[名字, 說明, 只在哪幾區（沒寫就都有）, 列車上不出現] ---- */
const OD={
 lights:['整區的電突然來了','什麼都看得很清楚。你也是'],
 feud:['有兩群人打起來了','躲遠一點看，打完再去撿'],
 thief:['有同行盯上同一個保險箱','照箭頭跑，比他早到就是你的'],
 ducks:['天上在掉鴨子','金色的那種可以賣很多錢'],
 giant:['這裡有一隻特別大的','吃得多，身上的東西也多'],
 stall:['以物易物的攤子開張了','給三樣便宜的，換一樣好的'],
 strike:['海鷗今天罷工','只要不打牠們，就不會理你'],
 quake:['地震！','牆會倒，多出很多近路'],
 ghost:['幽靈船靠岸了','搭牠回去賣價多三成，只停五十秒',0,1],
 stalk:['有個人一直跟著你','走得很慢，但是不會停。活著回去賣價多兩成五',0,1],
 map:['撿到半張藏寶圖','照著紫色箭頭去挖'],
 dance:['廣播開始放舞曲','每隔一陣子，大家都忍不住跳舞'],
 tiny:['大家都縮水了','敵人變小隻，跑得快，一打就倒'],
 late:['海忘了回來','這趟多五十秒'],
 cat:['有隻貓跟著你','牠鼻子很靈，會帶你去最好的箱子'],
 twin:['這裡有另一個你','打扮一模一樣，包包裡的東西也很好'],
 fish:['魚群從街上游過去','混在裡面沒人看得到你，還會慢慢補血'],
 legs:['箱子自己長腳跑了','追上去，打倒就是你的']};
/* ---- 特殊房間：a 地區、t 玩法、n 名字、d 進去時的說明 ---- */
const SP={
 clawr:{a:0,t:'gamble',n:'夾娃娃店',d:'站著別動：投一樣便宜的，夾一樣不知道什麼'},
 altar:{a:0,t:'shrine',n:'土地公的小廟',d:'站著拜一下：付三成血，換這趟的保佑'},
 noodle:{a:0,t:'rest',n:'還在營業的麵店',d:'坐三秒：血補滿，繃帶補滿'},
 mahr:{a:0,t:'pick',n:'三缺一的麻將間',d:'三張桌子只能翻一張'},
 bagr:{a:1,t:'pick',n:'最後三個福袋',d:'一人限購一個，拿了別的就沒了'},
 fitr:{a:1,t:'shrine',n:'會說話的試衣間',d:'站著試穿：付三成血，換一件看不見的好衣服'},
 napr:{a:1,t:'den',n:'保全的午休室',d:'全都睡著了。推輕一點就不會吵醒'},
 food:{a:1,t:'rest',n:'美食街的試吃攤',d:'站三秒：血補滿，繃帶補滿'},
 shot:{a:2,t:'target',n:'射擊攤',d:'走進圈圈就開始，十四秒打倒八個靶'},
 haunt:{a:2,t:'den',n:'鬼屋的休息室',d:'演鬼的都睡了。輕輕走，中間那箱是薪水'},
 hopr:{a:2,t:'order',n:'跳格子',d:'照亮的順序踩四塊地板'},
 wheel:{a:2,t:'gamble',n:'幸運大轉盤',d:'站著別動：投一樣便宜的，轉一樣不知道什麼'},
 cust:{a:3,t:'alarm',n:'海關查驗室',d:'站在圈裡開鎖，警報會一直響'},
 smug:{a:3,t:'pick',n:'走私的三個貨櫃',d:'只來得及開一個，想清楚'},
 bathr:{a:3,t:'rest',n:'船員澡堂',d:'泡三秒：血補滿，繃帶補滿'},
 code:{a:3,t:'order',n:'密碼鎖的貨櫃',d:'照亮的順序踩四塊地板'},
 dolph:{a:4,t:'order',n:'海豚表演池',d:'照亮的順序踩四塊地板，牠會鼓掌'},
 jroom:{a:4,t:'den',n:'水母的臥室',d:'牠們在睡。輕輕走，中間有東西'},
 feed:{a:4,t:'gamble',n:'餵食台',d:'站著別動：丟一樣便宜的下去，會吐一樣上來'},
 labr:{a:4,t:'shrine',n:'沒人看管的實驗室',d:'站著試喝：付三成血，換一種奇怪的能力'},
 zod:{a:5,t:'order',n:'星座地板',d:'照亮的順序踩四塊地板'},
 well:{a:5,t:'gamble',n:'會回話的許願井',d:'站著別動：丟一樣便宜的，許一個願'},
 chair:{a:5,t:'rest',n:'觀星躺椅',d:'躺三秒：血補滿，繃帶補滿'},
 caps:{a:5,t:'alarm',n:'掉下來的太空艙',d:'站在圈裡撬開，聲音會很大'}};
const PICK=[['武器櫃','gun',2],['寶貝櫃','case',2],['材料櫃','tool',2]],BLESS=['leech','reg','dbl','prc','bnc','xpl','shd','rcr','pet','stm'];

function init(W,K){const {spawn,ouch,hurt,drop,one,entry,noise,call,mv,ev,solid,wm,eshot,alert}=K,{H,M,o}=W,S=o.S,ar=AREA[o.ar],N=M.N,q=W.C.q,far=(x,z)=>hy(x-H.x,z-H.z),X=W.od={k:'',t:0,st:0,sp:null},T=(x,z)=>M.t[(z|0)*N+(x|0)];
 const say=(a,b,c)=>ev('say1',{a,b,c:c||'#ffe08a'}),near1=(x,z)=>!solid(x+1,z)&&!solid(x-1,z)&&!solid(x,z+1)&&!solid(x,z-1),spot=(a,b,f)=>M.free((x,z,j)=>M.ds[j]>4&&near1(x,z)&&far(x,z)>a&&far(x,z)<b&&(!f||f(x,z,j)),900);
 const common=()=>{const L=Object.keys(ar.en).filter(k=>!['mimic','rival','angler','puff'].includes(k));return pk(L.length?L:['crab'])};
 const box=(k,p,x)=>{const b=Object.assign({k,x:p.x,z:p.z,a:0,i:M.bx.length},x);M.t[(p.z|0)*N+(p.x|0)]=2;M.bx.push(b);return b};
 /* ---- 頭目的新招式：on 開始，run 每格（做完回傳 1） ---- */
 const warn=(x,z,r,t)=>ev('warn',{x,z,r,T:t});
 W.bm={
  spin:{on:(e,g)=>({t:.7/g,n:g>1?34:24,a:R()*TAU,c:0}),run(e,m,dt){if(m.t>0)return 0;m.c-=dt;if(m.c<=0){m.c=.075;m.n--;m.a+=.47;for(const b of[0,Math.PI])eshot(e,m.a+b,{v:6.2,l:1.7,d:e.dm*.6});if(m.n%4===0)ev('eshot',{e})}return m.n<=0}},
  march:{on(e,g){const a=Math.atan2(H.x-e.x,H.z-e.z),n=g>1?9:7;for(let i=1;i<=n;i++){const x=e.x+Math.sin(a)*i*1.7,z=e.z+Math.cos(a)*i*1.7;setL(i*.17,()=>warn(x,z,1.45,.7));setL(.7+i*.17,()=>{ev('slam',{x,z,r:1.45});if(far(x,z)<1.7)ouch(e.dm*1.1,e)})}return{t:1.1+n*.17}},run:(e,m)=>m.t<=0},
  pool:{on(e,g){const p=[[H.x,H.z]];for(let i=0;i<(g>1?6:4);i++)p.push([H.x+(R()-.5)*8,H.z+(R()-.5)*8]);p.forEach(a=>warn(a[0],a[1],1.7,1));return{t:1,p}},run(e,m){if(m.t>0)return 0;for(const a of m.p)if(T(a[0],a[1])!==1)X.pl.push({x:a[0],z:a[1],r:1.7,t:7,d:e.dm*.42,e});ev('slam',{x:m.p[0][0],z:m.p[0][1],r:1.7});return 1}},
  suck:{on:(e,g)=>{ev('suck',{e});return{t:2.1/g,g}},run(e,m,dt,D1){if(m.t>0){const a=Math.atan2(e.x-H.x,e.z-H.z),f=H.rt>0?0:2.5*m.g*dt;if(D1>1.4&&D1<12)mv(H,Math.sin(a)*f,Math.cos(a)*f,.3);if(!m.w&&m.t<.6){m.w=1;warn(e.x,e.z,3.2,m.t)}return 0}ev('slam',{x:e.x,z:e.z,r:3.2});if(D1<3.3)ouch(e.dm*1.3,e);return 1}},
  dig:{on(e,g){ev('dig',{e});return{t:1.5/g,n:g>1?3:2,T:1.5/g}},run(e,m,dt){e.y=-3;e.god=1;if(m.t>.75){m.x=H.x;m.z=H.z;return 0}if(!m.w){m.w=1;const p=solid(m.x,m.z)?[H.x,H.z]:[m.x,m.z];m.x=p[0];m.z=p[1];warn(m.x,m.z,2.3,.75)}if(m.t>0)return 0;e.x=m.x;e.z=m.z;e.y=0;e.god=0;ev('slam',{x:e.x,z:e.z,r:2.3});if(far(e.x,e.z)<2.5)ouch(e.dm*1.3,e);if(--m.n>0){m.t=m.T*.8;m.w=0;return 0}e.god=0;return 1}},
  clone:{on(e){for(let i=0;i<2;i++){const a=R()*TAU,x=e.x+Math.sin(a)*2.2,z=e.z+Math.cos(a)*2.2;if(solid(x,z)||W.en.filter(c=>c.cl&&!c.dead).length>3)continue;const c=spawn('gull',x,z,0,{k:e.k,d:Object.assign({},EN.gull,{n:e.d.n+'的分身',r:.5,x:4}),cl:1,gs:.55,r:.5});c.mh=e.mh*.035;c.hp=c.mh;c.st=2;c.cd=.8}ev('callb',{e});return{t:.8}},run:(e,m)=>m.t<=0},
  grab:{on:(e,g)=>{ev('line',{e,a:e.h,l:7,T:.65/g,w:.7});return{t:.65/g}},run(e,m){if(m.t>0)return 0;const a=e.h,dx=H.x-e.x,dz=H.z-e.z,f=dx*Math.sin(a)+dz*Math.cos(a),s=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));ev('reach',{e,a});if(f>0&&f<7.3&&s<.95&&H.rt<=0&&H.inv<=0){ouch(e.dm*.7,e);const b=W.bag.filter(b=>!b.lk&&!b.q).sort((a,b)=>b.v-a.v)[0];if(b){W.bag.splice(W.bag.indexOf(b),1);(e.took=e.took||[]).push(b);e.tk=e.hp;ev('steal',{e,b})}}return 1}}};
 const later=[],setL=(t,f)=>later.push({t,f});X.pl=[];
 /* ---- 特殊房間：找一塊 5x5 的空地 ---- */
 const open=(x,z,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(M.t[(z+b)*N+x+a])return 0;return 1},place=r=>{for(let n=0;n<2500;n++){const x=5+Math.floor(R()*(N-10)),z=5+Math.floor(R()*(N-15)),i=z*N+x;if(M.t[i]||M.ds[i]<16||!open(x,z,r)||M.ex.some(e=>hy(e.x-x,e.z-z)<6)||W.boss&&hy(W.boss.x-x,W.boss.z-z)<7||M.sw&&hy(M.sw.x-x,M.sw.z-z)<4)continue;return{x:x+.5,z:z+.5}}return null};
 const good=(n,x,z,k='safe')=>{for(let i=0;i<n;i++)drop(one(k,i?1:2),x,z)};
 const TY={
  gamble:{r:1.5,init(s){s.n=6},step(s,dt,d){if(s.n<1)return;if(d>1.9||H.v>.1){s.u=0;return}s.u+=dt/1.1;if(s.u<1)return;s.u=0;const b=W.bag.filter(b=>!b.lk&&!b.q).sort((a,b)=>a.v-b.v)[0];if(!b){ev('spm',{s:'包包是空的，沒東西可以投'});s.u=-2;return}W.bag.splice(W.bag.indexOf(b),1);s.n--;const v=R();ev('spin1',{x:s.x,z:s.z});if(v<.38)ev('spm',{s:pk(['差一點點！','銘謝惠顧','再來一次嘛','剛剛那個不算'])});else{const r=v<.72?1:v<.93?2:3;drop(one('safe',r),s.x,s.z+1.2);ev('spm',{s:r===3?'大獎！！':r===2?'中了！':'有東西出來',ok:1})}if(!s.n)ev('spm',{s:'沒電了，謝謝光臨'})}},
  shrine:{r:1.5,step(s,dt,d){if(s.n)return;if(d>1.9||H.v>.1){s.u=0;return}s.u+=dt/1.6;if(s.u<1)return;s.n=1;const k=pk(BLESS),b=TMO.BN[k];H.hp=Math.max(1,H.hp-H.mh*.3);for(const e in b[3])q[e]=(q[e]||0)+b[3][e];W.bless=k;say(b[0],'這趟有效：'+b[1],'#d8b8ff');ev('glow',{x:s.x,z:s.z})}},
  rest:{r:1.7,step(s,dt,d){if(s.n)return;if(d>2){s.u=0;return}s.u+=dt/3;if(s.u<1)return;s.n=1;H.hp=H.mh;H.med=Math.max(H.med,W.C.med);ev('heal',{});ev('spm',{s:'活過來了',ok:1})}},
  pick:{r:2.4,init(s){s.b=PICK.map((p,i)=>box(p[1],{x:s.x-1.8+i*1.8,z:s.z-.4},{sp:p[0],it:i===0?[one('gun',p[2]),one('gun',1)]:i===1?[one('vault',3),one('case',1)]:[entry('cry'),entry('chip'),entry('cog'),entry('cog')]}))},step(s){if(s.n)return;const b=W.sr&&W.sr.b;if(s.b.includes(b)&&W.sr.n>0||s.b.some(c=>c.op)){s.n=1;const g=s.b.find(c=>c===b||c.op);for(const c of s.b)if(c!==g){c.op=1;c.it=[]}ev('spm',{s:'另外兩個鎖上了'})}}},
  alarm:{r:1.9,step(s,dt,d){if(s.n)return;if(d>2){s.on=0;return}if(!s.on){s.on=1;ev('spm',{s:'警報響了'})}s.u+=dt/9;s.w=(s.w===undefined?1:s.w)-dt;if(s.w<=0){s.w=3.2;noise(s.x,s.z,15,'flare');const p=spot(8,15);if(p)for(let i=0;i<2;i++){const e=spawn(common(),p.x+(i?.4:0),p.z,i===0&&R()<.15);e.st=2;e.cd=1}ev('horn',{x:s.x,z:s.z})}if(s.u>=1){s.n=1;ev('spm',{s:'打開了！',ok:1});good(5,s.x,s.z+1)}}},
  order:{r:2.3,init(s){s.p=[[0,-1.6],[1.6,0],[0,1.6],[-1.6,0]].map(a=>({x:s.x+a[0],z:s.z+a[1]}));s.o=[0,1,2,3].sort(()=>R()-.5);s.i=0;s.c=0},step(s,dt,d){if(s.n)return;s.c+=dt;const j=s.p.findIndex(p=>far(p.x,p.z)<.72);if(j<0||d>3.2){s.lj=-1;if(d>5)s.i=0;return}if(j===s.lj)return;s.lj=j;if(s.o[s.i]===j){s.i++;ev('note',{i:s.i});if(s.i>3){s.n=1;ev('spm',{s:'答對了！',ok:1});good(4,s.x,s.z)}}else if(s.i>0&&s.o[s.i-1]!==j){s.i=0;s.c=-.6;ev('elec',{x:s.p[j].x,z:s.p[j].z,r:1});ouch(H.mh*.1/(1-W.C.def),null);ev('spm',{s:'順序錯了，再看一次'})}}},
  target:{r:3.1,init(s){s.g=[]},step(s,dt,d){if(s.n)return;if(!s.on){if(d<2.6){s.on=1;s.t=14;ev('spm',{s:'開始！'});for(let i=0;i<8;i++){const a=i/8*TAU+.3,r=2.7+i%2*.9;let x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(solid(x,z)||!W.los(s.x,s.z,x,z,1)){x=s.x+Math.sin(a)*1.8;z=s.z+Math.cos(a)*1.8}const e=spawn('crab',x,z,0,{k:'targ',d:Object.assign({},EN.crab,{n:'靶',x:0,ai:''}),tg:1,r:.4});e.mh=e.hp=Math.max(6,wm.dps*.55);e.st=2;e.h=Math.atan2(H.x-x,H.z-z);s.g.push(e)}}return}s.t-=dt;const k=s.g.filter(e=>e.dead).length;if(k!==s.hit){s.hit=k;ev('note',{i:k/2})}if(k>=8||s.t<=0){s.n=1;for(const e of s.g)e.dead=e.dead||2;if(k>=4){ev('spm',{s:k>=8?'全倒！大獎是你的':`打倒 ${k} 個，還不錯`,ok:1});good(k>=8?5:k>=6?3:2,s.x,s.z,k>=8?'vault':'case')}else ev('spm',{s:`只打倒 ${k} 個，下次再來`})}}},
  den:{r:3.2,init(s){s.b=[box('safe',s,{qt:1,it:[one('vault',2),one('vault',2),one('safe',1)]})];const k={napr:'guard',haunt:'crab',jroom:'jelly'}[s.k];for(let i=0;i<5;i++){const a=i/5*TAU+.5,x=s.x+Math.sin(a)*2.3,z=s.z+Math.cos(a)*2.3;if(solid(x,z))continue;const e=spawn(k,x,z);e.slp=1;e.h=a}},step(){}}};
 {const wait=(S.ct.out|0)<2&&!o.tr;if(!wait&&!o.nsp&&(o.sp||R()<(o.tr?.35:.6))){const L=Object.keys(SP).filter(k=>SP[k].a===o.ar),nw=L.filter(k=>!(S.od&&S.od['r_'+k])),k=o.sp||(nw.length&&R()<.6?pk(nw):pk(L)),t=TY[SP[k].t],p=place(2)||place(1);if(p){const s=X.sp={k,t:SP[k].t,x:p.x,z:p.z,u:0,n:0,r:t.r};s.t=0;s.ty=SP[k].t;if(t.init)t.init(s)}}}
 /* ---- 怪事 ---- */
 const big=(e,g,h)=>{e.gs=g;e.r*=g;e.mh*=h;e.hp=e.mh},bestB=()=>M.bx.filter(b=>!b.op&&!b.lock&&!(b.ft>0)&&TD.BX[b.k]&&b.k!=='corpse').map(b=>[b,(TD.BX[b.k].l+.6)*10/(6+far(b.x,b.z))]).sort((a,b)=>b[1]-a[1])[0];
 const GO={
  lights(){W.vr=Math.max(W.vr,11.5)*1.3;W.evk=1.2},
  feud(){const p=spot(13,26)||spot(8,40);if(!p)return 0;X.x=p.x;X.z=p.z;X.L=[];for(let i=0;i<10;i++){const s=i%2?1:-1,x=p.x+s*(1+R()*1.4),z=p.z+(R()-.5)*3.4;if(solid(x,z))continue;const e=spawn(i%2?'crab':'gull',x,z,i<2);e.own=1;e.fd=i%2?1:2;X.L.push(e)}X.t=22},
  thief(){const b=M.bx.filter(b=>!b.op&&(b.k==='safe')&&!b.sp&&far(b.x,b.z)>14).sort((a,b)=>far(a.x,a.z)-far(b.x,b.z))[0];if(!b)return 0;const L=[];for(let i=0;i<60;i++){const p=M.free((x,z)=>hy(x-b.x,z-b.z)>12&&far(x,z)>6,60);if(p)L.push(p)}if(!L.length)return 0;const d=far(b.x,b.z),p=L.sort((a,c)=>Math.abs(hy(a.x-b.x,a.z-b.z)-d*.8)-Math.abs(hy(c.x-b.x,c.z-b.z)-d*.8))[0],e=spawn('rival',p.x,p.z);b.mk=1;b.nt='搶先到';X.b=b;X.e=e;e.tb=b;e.pa=W.path(e.x,e.z,b.x,b.z,6000);e.pi=0;X.hold=1},
  ducks(){X.t=.5;X.n=26},giant(){const p=spot(14,40);if(!p)return 0;const e=spawn(common(),p.x,p.z,1);big(e,1.9,4.2);e.dm*=1.35;e.d=Object.assign({},e.d,{n:'特大號'+e.d.n,s:e.d.s*.85});X.e=e},
  stall(){const p=spot(9,24);if(!p)return 0;X.x=p.x;X.z=p.z;X.n=3;X.u=0},
  strike(){const g=e=>['gull','snip','bomb'].includes(e.k);for(let i=W.en.filter(g).length;i<7;i++){const p=spot(8,40);if(p)spawn('gull',p.x,p.z)}for(const e of W.en)if(g(e))e.stk=1},
  quake(){X.n=3;X.t=4},
  ghost(){const p=M.free((x,z,j)=>near1(x,z)&&!M.rm[j]&&far(x,z)>16&&far(x,z)<34&&M.ex.every(e=>hy(e.x-x,e.z-z)>6),1500);if(!p)return 0;X.ex={x:p.x,z:p.z,k:'boat',gh:1};M.ex.push(X.ex);X.t=50},
  stalk(){const p=spot(16,26);if(!p)return 0;const e=spawn('crab',p.x,p.z,0,{k:'stalk',d:Object.assign({},EN.crab,{n:'撐傘的人',s:1.55}),own:1,god:1});e.dm=H.mh*.34;X.e=e},
  map(){const p=spot(22,60)||spot(12,60);if(!p)return 0;X.b=box('drop',p,{mk:1,nt:'藏寶',dig:1,it:[one('vault',3),one('vault',2),one('safe',1),one('safe',1),entry('cry')]})},
  dance(){X.t=3},tiny(){const L=W.en.filter(e=>!e.boss&&!e.hide&&!e.slp);for(const e of L){big(e,.55,.4);e.d=Object.assign({},e.d,{s:e.d.s*1.25})}for(let i=0;i<12;i++){const p=spot(10,50);if(p){const e=spawn(common(),p.x,p.z);big(e,.55,.4)}}},
  late(){W.late(50)},cat(){X.x=H.x+1;X.z=H.z;X.h=0;X.v=0;X.ph=0},
  twin(){const p=spot(15,40);if(!p)return 0;const e=spawn('rival',p.x,p.z,0,{tw:1,d:Object.assign({},EN.rival,{n:'另一個你',s:3.3})});e.mh*=2.2;e.hp=e.mh;e.loot=[one('safe',2),one('safe',2),one('locker',1),one('gun',2)];X.e=e},
  fish(){X.a=R()*TAU;X.x=H.x;X.z=H.z-9;X.t=0},
  legs(){X.L=[];for(let i=0;i<6;i++){const p=spot(8,42);if(!p)continue;const e=spawn('mimic',p.x,p.z,0,{d:Object.assign({},EN.octo,{n:'逃跑的箱子',h:30,s:3.7,x:8,v:6}),lg:1});e.mh*=.55;e.hp=e.mh;e.loot=[one('case',1),one('crate',1)];X.L.push(e)}}};
 const ST={
  feud(dt){X.t-=dt;let n=0;for(const e of X.L){if(e.dead||!e.fd)continue;n++;if(far(e.x,e.z)<3.6&&W.los(e.x,e.z,H.x,H.z)&&W.hid<=0){e.fd=e.own=0;alert(e);continue}const t=X.L.filter(a=>!a.dead&&a.fd&&a.fd!==e.fd).sort((a,b)=>hy(a.x-e.x,a.z-e.z)-hy(b.x-e.x,b.z-e.z))[0];if(!t){e.fd=e.own=0;e.v=0;continue}const dx=t.x-e.x,dz=t.z-e.z,l=hy(dx,dz)||1;e.h=Math.atan2(dx,dz);e.v=0;if(l>1.1){mv(e,dx/l*1.6*dt,dz/l*1.6*dt,e.r*.8);e.v=1.6;e.ph+=1.6*dt}else{e.cd-=dt;if(e.cd<=0){e.cd=.5+R()*.5;e.at=.2;const d=t.mh*(.1+R()*.12);if(t.hp-d<=0){t.fd=0;hurt(t,1e9,{area:1})}else{t.hp-=d;t.hit=.14}ev('scuf',{x:t.x,z:t.z})}else e.at=0}}},
  thief(){if(X.b.op&&!X.w){X.w=1;X.b.mk=0;if(X.e.loot)ev('say1',{a:'被他先開走了',b:'追上去打倒，東西還是你的',c:'#ff9a8a'});else ev('spm',{s:'你比較快！',ok:1})}},
  ducks(dt){if(X.n<1||(X.t-=dt)>0)return;X.t=.55+R()*.5;X.n--;const a=R()*TAU,d=1.5+R()*7,x=H.x+Math.sin(a)*d,z=H.z+Math.cos(a)*d;if(x<4||z<4||x>N-4||z>N-4||solid(x,z))return;const g=R()<.16;W.mx.fall.push({k:'duck',x,z,t:1,T:1,g});setL(1,()=>{const b=entry(g?'gold':'duck');if(g){b.v=Math.round(b.v*.6)}drop(b,x,z);ev('quack',{x,z,g});noise(x,z,5,'duck');for(const e of W.en)if(!e.dead&&!e.boss&&!e.tg&&hy(e.x-x,e.z-z)<.9)hurt(e,e.mh*.25,{area:1,x,z,kb:1})})},
  giant(){if(X.e.dead&&!X.w){X.w=1;good(4,X.e.x,X.e.z);drop(one('vault',3),X.e.x,X.e.z);ev('spm',{s:'果然吃了很多',ok:1})}},
  stall(dt){if(X.n<1)return;const d=far(X.x,X.z);if(d>2||H.v>.1){X.u=0;return}X.u+=dt/1.4;if(X.u<1)return;X.u=0;const L=W.bag.filter(b=>!b.lk&&!b.q).sort((a,b)=>a.v-b.v).slice(0,3);if(L.length<3){ev('spm',{s:'「要三樣才換喔」'});X.u=-3;return}const r=Math.min(4,Math.max(2,Math.max(...L.map(b=>b.r))+1));for(const b of L)W.bag.splice(W.bag.indexOf(b),1);X.n--;drop(one('safe',r),X.x,X.z+1);ev('spm',{s:X.n?'「成交！再來啊」':'「收攤囉」',ok:1})},
  quake(dt){if(X.n<1||(X.t-=dt)>0)return;X.t=26+R()*14;X.n--;const L=[];for(let i=0;i<500&&L.length<9;i++){const a=R()*TAU,d=3+R()*13,x=H.x+Math.sin(a)*d|0,z=H.z+Math.cos(a)*d|0;if(x<5||z<5||x>N-6||z>N-10)continue;const j=z*N+x;if(M.t[j]!==1&&M.t[j]!==3)continue;if(!(M.t[j-1]===0&&M.t[j+1]===0||M.t[j-N]===0&&M.t[j+N]===0))continue;if(M.pr.some(p=>(p.big||p.k==='tank')&&hy(p.x-x,p.z-z)<4))continue;M.t[j]=0;L.push([x,z])}ev('quake',{L});noise(H.x,H.z,9,'quake');for(const p of L)if(R()<.3)drop(one('crate',0),p[0]+.5,p[1]+.5);for(const e of W.en)if(e.st===2&&!e.boss&&far(e.x,e.z)<14){e.slow=2;e.cd=Math.max(e.cd,1.2)}},
  ghost(dt){if(X.w)return;if(W.ex&&W.ex.e===X.ex)return;if((X.t-=dt)<=0){X.w=1;M.ex.splice(M.ex.indexOf(X.ex),1);ev('ghostx',{e:X.ex});ev('say1',{a:'幽靈船開走了',b:'',c:'#a8c8ff'})}},
  stalk(dt){const e=X.e,d=far(e.x,e.z);e.hit=0;if(e.nap>0){e.nap-=dt;e.v=0;return}X.p=(X.p||0)-dt;if(X.p<=0||!X.pa){X.p=1;X.pa=W.path(e.x,e.z,H.x,H.z,6000);X.pi=0}const n=d<2&&W.los(e.x,e.z,H.x,H.z)?[H.x,H.z]:X.pa[X.pi];if(n){const a=n[0]-e.x,b=n[1]-e.z,l=hy(a,b)||1;if(l<.35)X.pi++;const s=d>18?3:1.55;e.h=Math.atan2(a,b);e.x+=a/l*s*dt;e.z+=b/l*s*dt;e.v=s;e.ph+=s*dt}if(d<.95&&H.inv<=0&&H.rt<=0){ouch(e.dm/(1-W.C.def),e);e.nap=2.5;ev('spm',{s:'「你掉了東西。」'})}},
  map(){if(X.b.op&&!X.w){X.w=1;ev('spm',{s:'另外半張也在裡面',ok:1})}},
  dance(dt){W.dance=Math.max(0,(W.dance||0)-dt);if(W.dance<=0&&(X.t-=dt)<=0){X.t=16+R()*7;W.dance=6;ev('dance',{})}},
  cat(dt){const b=bestB(),to=b&&far(X.x,X.z)<5&&b[0];X.b=to||X.b;let tx=H.x,tz=H.z,k=1.3;if(to&&far(to.x,to.z)<40){X.p=(X.p||0)-dt;if(X.p<=0){X.p=.8;X.pa=W.path(X.x,X.z,to.x,to.z,5000);X.pi=0}const n=X.pa&&X.pa[X.pi];if(n){tx=n[0];tz=n[1];k=.25;if(hy(tx-X.x,tz-X.z)<.3)X.pi++}else{X.v=0;return}}else X.p=0;const a=tx-X.x,c=tz-X.z,l=hy(a,c);if(l<k){X.v=0;return}const s=far(X.x,X.z)>6&&!to?7:4.3;X.v=s;X.ph+=s*dt;X.h=Math.atan2(a,c);X.x+=a/l*s*dt;X.z+=c/l*s*dt;if(far(X.x,X.z)>14){X.x=H.x-.8;X.z=H.z}},
  twin(){if(X.e.dead&&!X.w){X.w=1;ev('spm',{s:'你打贏了自己',ok:1})}},
  fish(dt){X.t+=dt;const d=far(X.x,X.z),a=Math.atan2(H.x-X.x,H.z-X.z);X.a+=Math.sin(X.t*.5)*dt*.7+(d>13?((a-X.a+9.42)%TAU-Math.PI)*dt*1.4:0);X.x+=Math.sin(X.a)*2.5*dt;X.z+=Math.cos(X.a)*2.5*dt;X.x=Math.max(6,Math.min(N-6,X.x));X.z=Math.max(6,Math.min(N-6,X.z));X.in=d<3.1;if(X.in){W.hid=.25;H.hp=Math.min(H.mh,H.hp+H.mh*.025*dt)}},
  legs(){for(const e of X.L)if(!e.dead&&e.st<2&&far(e.x,e.z)<6.5&&W.los(e.x,e.z,H.x,H.z)){e.st=2;e.hide=0;ev('huh',{e})}}};
 {const wait=(S.ct.out|0)<1&&!o.tr,la=(S.od&&S.od.la)||[];if(!wait&&!o.nod){let L=Object.keys(OD).filter(k=>!(o.tr&&OD[k][3])&&!la.includes(k));const nw=L.filter(k=>!(S.od&&S.od[k]));if(nw.length&&R()<.6)L=nw;X.k=o.od||(o.tr&&R()<.35?'':pk(L));X.at=3.6}}
 W.hid=0;const s0=W.step;let told=0;W.step=(dt,ix,iz)=>{if(W.out||W.dead)return;W.hid=Math.max(0,W.hid-dt);s0(dt,ix,iz);if(W.dead)return;if(W.out){if(W.ex&&W.ex.e&&W.ex.e.gh)W.rm=(W.rm|0)+30;if(X.k==='stalk'&&X.go)W.rm=(W.rm|0)+25;return}
  for(let i=later.length-1;i>=0;i--){const l=later[i];if((l.t-=dt)<=0){later.splice(i,1);l.f();if(W.dead)return}}
  for(let i=X.pl.length-1;i>=0;i--){const p=X.pl[i];if((p.t-=dt)<=0){X.pl.splice(i,1);continue}if(far(p.x,p.z)<p.r){p.c=(p.c||0)-dt;if(p.c<=0){p.c=.6;ouch(p.d,p.e);if(W.dead)return}}}
  const B=W.boss;if(B&&B.took&&B.took.length&&(B.dead||B.hp<B.tk-B.mh*.09)){B.took.splice(0).forEach(b=>{b.no=0;drop(b,B.x,B.z)});ev('spm',{s:'東西掉出來了',ok:1})}
  if(X.k&&!X.go&&W.t>X.at){X.go=1;if(GO[X.k]()===0){X.k='';X.go=0}else{X.seen=1;const d=OD[X.k];say(d[0],d[1],'#ffc8f0');ev('odd',{k:X.k})}}if(X.go&&ST[X.k]){ST[X.k](dt);if(W.dead)return}
  const s=X.sp;if(s){const d=far(s.x,s.z);if(!told&&d<8&&W.seen[(s.z|0)*N+(s.x|0)]&&W.los(H.x,H.z,s.x,s.z+1)){told=1;s.seen=1;say(SP[s.k].n,SP[s.k].d,'#a8f0d8')}TY[s.ty].step(s,dt,d)}}}
/* 遇過的記下來：怪事、特殊房間 */
const home=(W,S)=>{const X=W.od;if(!X)return;const o=S.od||(S.od={la:[]});if(X.seen){if(!o[X.k]){o[X.k]=1;S.ct.od=(S.ct.od|0)+1}o.la.unshift(X.k);o.la.length=Math.min(6,o.la.length)}if(X.sp&&X.sp.seen&&!o['r_'+X.sp.k]){o['r_'+X.sp.k]=1;S.ct.sp=(S.ct.sp|0)+1}};
return{OD,SP,boss,init,home}})();
