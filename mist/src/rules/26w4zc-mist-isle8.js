/* ===== 晨霧旅團（五之七，七續）：沉星島的規則 MI8（不畫畫面，畫面在 26w4zd）=====
   很輕的島：打中魔物六下牠就浮起來（石牆裡面三下），浮著的時候打不還手、越打越痛；在空中打倒就會飛出去，算你打了幾公尺。
   接流星：一陣四顆，地上會先亮一圈。站進去就接得到，最後一刻按「接住」是漂亮接住。沒接的會砸在地上，旁邊的魔物一起倒楣。
   願望：有些流星裡面夾著別人許的願，一共十二張。
   沉星 阿重：背上黏滿大家的願望石，飛不回去。牠把東西吸過去再放掉的時候，石頭會浮起來，拍回去打牠；三顆就會掉一層。
   對外狀態都在 U，26w4zd 只讀不改。存檔在 S.isl：st ct fl8 far ws pf8。 */
const MI8=(()=>{const {TAU,lerp,wrap}=MG,hyp=Math.hypot,R=Math.random,pick=a=>a[R()*a.length|0],KS=['mtur','telb','stjl'];
/* 十二張願望：[寫的人, 內容] */
const WS=[['稻香鎮，六歲','希望明天不要上學。\n（背面，字變漂亮了：後來我當了老師。對不起，各位同學。）'],['石屏關的守衛','希望對面那個人先跟我打招呼。\n（同一顆星，另一張：希望對面那個人先跟我打招呼。）'],['磨坊丘鎮，匿名','希望我先生做的湯可以好喝一點。不用很多，一點就好。'],['鷹嘴崖鎮的小孩','我想飛。\n（下面有大人的字：請不要讓他真的飛。）'],['獵月村的狼','（只有一個腳印。看起來很誠懇。）'],['沉沙村的考古隊','希望挖到寶藏。\n（又一張：希望挖到廁所。）'],['霜號城，很小聲','希望有人可以跟我說話大聲一點，我耳朵不好，三十年都沒聽到。'],['千階城的議員','希望今天散會。'],['無燈城，三百年前','希望可以多睡五分鐘。'],['玫瑰港城的船長','希望她還在碼頭。\n（星星在旁邊寫：她在。她也寄了一張。）'],['旅團營地，很舊的紙','希望有一天有人來接我的班，不用很厲害，會笑就好。'],['沒有名字','不知道要許什麼。你掉下來的時候會痛嗎？']];
/* 往下看的望遠鏡 */
const SCP=['你看到一隻眼睛。牠也在看你。','你看到坑底有一隻刺蝟，正在用尾巴寫字。寫的是「燙」。','你看到自己的後腦勺。……這支望遠鏡繞了一圈。','什麼都沒有。旁邊的觀測員說，什麼都沒有也要記下來，他記了三十年。','你看到一隻鏡鷺。牠也架好了望遠鏡，在寫你的觀察紀錄。','你看到湖底有一點點光，一亮一暗。好像在打呼。','鏡頭蓋沒有打開。觀測員假裝沒看到。','你看到湖面上的星星。數了一下，比天上少一顆。'],
RK=['「希望考試及格」','「希望長高」','「希望牠快點好起來」','「想再見一次」','「希望雨停」','「希望她原諒我」','「想要一隻狗」','「希望沒有人忘記我」','「希望爸爸早點回家」'];
let U=null;
function bind(G,Q){const S=G.S,P=()=>G.P,L=MI.L,ID=L.findIndex(q=>q.k==='sta'),T=MI.X.sta,I=Q.I,o={};for(const k of['tick','act','arrive','mon','hit','pace'])o[k]=Q[k];const op={plan:I.plan,lure:I.lure,killed:I.killed},E=S.isl;
 for(const k of['st','ct','fl8','far','ws','pf8'])E[k]=E[k]|0;
 U={E,T,ID,WS,mt:[],sc:14,ch:0,n:0,fly:[],rk:[],gv:0,gt:9,hits:0,shot:[],up:null,say:null,wn:[]};
 const here=()=>MW.on&&MI.here===ID,W=p=>[L[ID].x+p[0],L[ID].z+p[1]],cd=q=>hyp(q.x-L[ID].x-T.C[0],q.z-L[ID].z-T.C[1]),light=q=>here()&&cd(q)<T.RW-1,bp=(f,l=.14,t='triangle',v=.06,d=0)=>beep(f,l,t,v,d),chord=(a,l=.4,v=.05,g=.1)=>a.forEach((f,i)=>bp(f,l,'sine',v,i*g)),tip=(k,a,b)=>{if(!S.tip[k]){S.tip[k]=1;(G.tq=G.tq||[]).push([a,b])}},auto=()=>S.auto&&!(P().man>0),
  king=()=>G.boss&&G.boss.bi===23&&!G.boss.dead?G.boss:null,bossUp=()=>{const m=king();return m&&m.st!=='wait'&&m.st!=='rise'},lv=()=>MD.wl(65),give=(n,s)=>{S.fm.sta=(S.fm.sta|0)+n;G.num_(P().x,P().y+3.1,P().z,'星砂 +'+n+(s||''),'#ffe8a0',.95)};
 Object.assign(U,{here,light,king,bossUp,cnt:()=>WS.filter((_,i)=>E.ws>>i&1).length});
 I.st[ID]={on:6,o:'Y',ti:2,n:'火羽鎮',b:'掛著一顆星星的打撈船',c:'#ffe8a0',lv:[62,68],p:[-360,36592],sea:[-360,36612],f:0};
 /* ================= 浮起來 ================= */
 const launch=m=>{m.fl={h:.05,v:light(m)?4.9:3.7,n:0};m.wind=0;m.st='chase';G.tele=G.tele.filter(t=>t.m!==m);bp(520,.12,'sine',.05);bp(780,.16,'sine',.04,.06);tip('lite','身體變輕了','在這座島上打幾下，魔物就會浮起來，越靠近坑底越快。浮著的時候打倒牠，會飛很遠')};
 const land=m=>{const n=m.fl.n;m.fl=null;m.air=0;m.lc=0;m.stun=Math.max(m.stun||0,.6);G.ring_(m.x,m.z,1.6,'#d8c8ff',.3);if(n>5)G.num_(m.x,m.y+2.2,m.z,'浮空 '+n+' 下','#d8c8ff',1.1)};
 const away=m=>{const p=P(),n=m.fl?m.fl.n:0,d=Math.round(16+n*5+R()*14+(p.hk>0?12:0)),f=Math.atan2(m.x-p.x,m.z-p.z),r=d>E.far;E.fl8++;U.fly.push({k:m.k,x:m.x,z:m.z,y:m.y+(m.fl?m.fl.h:0)+.6,f,d,t:0,T:1.5,s:m.s||1});if(r)E.far=d;if(r||G.t-(U.fn||0)>.35)U.fn=G.t,G.num_(m.x,m.y+3,m.z,'飛了 '+d+' 公尺'+(r&&E.fl8>1?'，新紀錄！':''),r?'#ffe06a':'#e8dcff',r?1.4:1.05);chord([523,784,1175],.2,.05,.06);if(R()<.22)give(1)};
 /* ================= 接流星 ================= */
 const shower=()=>{const p=P();U.n=4;U.nt=.2;U.lm=null;U.ch=0;chord([1568,1318,1047],.5,.035,.12);G.say_(pick(['有星星要掉下來了','天上有人鬆手了','頭頂在發光，伸手']),'#ffe8a0',18);tip('metr','接流星','站進亮起來的圈圈就接得到。快落地的時候按「接住」，會多拿一份')};
 const drop=()=>{const p=P(),l=U.lm||p;for(let k=0;k<30;k++){const a=R()*TAU,d=3+R()*4.5,x=l.x+Math.sin(a)*d,z=l.z+Math.cos(a)*d;if(!MW.walk(x,z)||MW.H(x,z)<.9||hyp(x-p.x,z-p.z)>11)continue;U.lm={x,z};U.mt.push({x,z,t:0,T:2.7,pr:0});return}};
 const wish=()=>{const L_=WS.map((_,i)=>i).filter(i=>!(E.ws>>i&1));if(!L_.length)return;const i=pick(L_);E.ws|=1<<i;U.wn.push(i);if(U.cnt()===12){S.amber+=8;(G.tq=G.tq||[]).push(['十二個願望都讀完了','霧珀 +8'])}};
 const catch_=q=>{const p=P(),g=Math.round(MD.mgold(lv())*(q.pr?5:2.5));E.ct++;U.ch++;if(q.pr)E.pf8++;S.gold+=g;give(q.pr?2:1);G.num_(p.x,p.y+2.3,p.z,q.pr?'漂亮！':'接到了',q.pr?'#fff0a0':'#ffe8c8',q.pr?1.5:1.15);bp(784+U.ch*110,.16,'triangle',.07);bp(1175+U.ch*160,.24,'sine',.05,.07);U.gl=1;if(E.ct%4===2||R()<.12)wish();if(U.ch===4){S.amber+=1;G.say_('四顆全部接到，霧珀 +1','#ffe08a',19)}
  if(E.ct>=12&&!S.pets.some(a=>a.k==='stld')){S.pets.push({k:'stld',r:R()<.12?1:0,lv:Math.max(1,S.lv),xp:0,st:2});if(S.team.length>1)S.team.pop();S.team.push(S.pets.length-1);G.mkPets();chord([659,784,988,1319],.5,.06,.12);G.bigT('這一顆不肯放手','你把手打開，牠抱住你的大拇指。小流星加入旅團。','#ffe8a0')}MD.save()};
 const miss=q=>{G.ring_(q.x,q.z,3,'#ffb070',.45);G.sh=Math.max(G.sh,.35);bp(90,.25,'sawtooth',.06);let n=0;for(const m of G.mons)if(!m.dead&&!m.B&&m.k!=='wild'&&hyp(m.x-q.x,m.z-q.z)<3+m.r){G.hurtMon(m,2.4,{pet:1,nc:1,im:1,kb:4,stun:.8});if(!m.dead&&light(m)&&!m.fl)launch(m);n++}if(n)G.num_(q.x,MW.H(q.x,q.z)+2,q.z,n>1?'砸中 '+n+' 隻':'砸中了','#ffc890',1.15);U.ch=0};
 const nearM=()=>{const p=P();return U.mt.find(q=>hyp(q.x-p.x,q.z-p.z)<1.9)},press=()=>{const q=nearM();if(!q)return;const l=q.T-q.t;if(l<.55){q.pr=1;q.t=q.T}else{G.num_(P().x,P().y+2.3,P().z,'太早了','#c8d2e0',.9)}};
 const metStep=dt=>{const p=P();if(U.n>0){U.nt-=dt;if(U.nt<=0){U.nt=1.15;U.n--;drop()}}else if(!U.mt.length&&!bossUp()&&p.st!=='talk'&&!p.die&&!p.boat){U.sc-=dt;if(U.sc<=0){U.sc=30+R()*16;shower()}}
  for(const q of U.mt){q.t+=dt;const d=hyp(q.x-p.x,q.z-p.z);if(auto()&&d<1.7&&q.T-q.t<.4&&!q.pr&&q.ar===undefined){q.ar=R()<.45;if(q.ar)q.pr=1}if(q.t>=q.T){q.end=1;if(d<1.9&&!p.die)catch_(q);else miss(q)}}U.mt=U.mt.filter(q=>!q.end);
  if(U.wn.length&&!G.big&&!(U.say&&U.say.t>0)){const i=U.wn.shift();U.say={i,t:7,n:U.cnt()};bp(1319,.3,'sine',.04)}if(U.say&&(U.say.t-=dt)<=0)U.say=null};
 /* ================= 沉星 阿重 ================= */
 const cln=m=>{G.tele=G.tele.filter(t=>t.m!==m);m.wind=0;m.air=0;m.x0=undefined;m.st='chase'};
 const kingStep=(m,dt)=>{const p=P();if(m.st==='wait'||m.st==='rise'||m.dead){U.gv=0;U.gt=8;U.hits=0;U.rk=[];U.shot=[];m.um=0;return 0}
  for(const s of U.shot){s.t+=dt/.38;if(s.t>=1){s.end=1;const d=m.mhp*.036;m.hp=Math.max(m.mhp*.02,m.hp-d);m.hurt=.2;U.hits++;G.num_(m.x,m.y+3.4,m.z,'-'+Math.round(d),'#ffe08a',1.4);G.sh=Math.max(G.sh,.5);bp(150,.2,'square',.07);bp(880,.3,'sine',.05,.05);if(U.hits%3===0){cln(m);m.stun=6;m.um=1;U.rk=[];U.gv=0;U.gt=11;G.say_(['背上掉了一層！牠好像輕了一點','又掉了一層，牠往上飄了一下','快要全部掉光了'][Math.min(2,U.hits/3-1)],'#ffe08a',20);chord([392,523,659,784],.35,.06,.08)}}}U.shot=U.shot.filter(s=>!s.end);
  if(m.stun>0)return 0;m.um=0;
  if(U.gv>0){U.gv-=dt;m.mv=0;m.wind=0;m.sg=1;const t=5.6-U.gv;if(t<1.5){/* 吸過去 */const d=hyp(m.x-p.x,m.z-p.z),f=Math.atan2(m.x-p.x,m.z-p.z);if(d>m.r+2.2){const[x,z]=MW.step(p.x,p.z,Math.sin(f)*3.2*dt,Math.cos(f)*3.2*dt,.36);p.x=x;p.z=z}}else{if(!U.rl){U.rl=1;G.ring_(m.x,m.z,9,'#d8c8ff',.7);chord([262,392,587],.5,.06,.05);const c=R()*TAU;for(let i=0;i<4;i++){const a=c+i*TAU/4,x=m.x+Math.sin(a)*(m.r+3.4),z=m.z+Math.cos(a)*(m.r+3.4);U.rk.push({x,z,t:0,s:pick(RK),a})}G.say_('石頭浮起來了，拍回去打牠','#e8dcff',19);tip('rk8','浮起來的願望石','走到旁邊按「拍過去」。打中三顆，牠背上就會掉一層')}p.air=Math.max(p.air||0,.5*Math.sin(Math.min(1,(t-1.5)/1.2)*Math.PI))}
   for(const r of U.rk)r.t+=dt;U.rc=(U.rc||0)-dt;if(auto()&&U.rc<=0&&rock()){U.rc=.55;slap()}if(U.gv<=0||U.rl&&!U.rk.length&&!U.shot.length){U.gv=0;U.gt=10+R()*3;U.rk=[];m.sg=0;p.air=0}return 1}
  m.sg=0;U.gt-=dt;if(U.gt<=0&&m.st==='chase'){cln(m);U.gv=5.6;U.rl=0;bp(110,1.2,'sine',.08);U.bs={s:pick(['「好重……」','「不能放手，我答應過他們……」','「借我抓一下……」']),t:2.4};return 1}return 0};
 const rock=()=>{const p=P();return U.rk.find(r=>r.t>.35&&hyp(r.x-p.x,r.z-p.z)<2.6)},slap=()=>{const r=rock(),m=king();if(!r||!m)return;U.rk=U.rk.filter(q=>q!==r);const p=P();p.f=Math.atan2(r.x-p.x,r.z-p.z);U.shot.push({x:r.x,z:r.z,y:MW.H(r.x,r.z)+1.6,t:0,m});G.num_(r.x,MW.H(r.x,r.z)+2.7,r.z,r.s,'#fff0c8',1);bp(330,.08,'square',.06);bp(660,.1,'triangle',.05,.04)};
 /* ================= 接到遊戲上 ================= */
 Q.hit=(m,q,num)=>{let k=o.hit(m,q,num);const e=S.inl&&S.inl[0];if(e&&e.k==='sta'&&(m.stun>0||m.fl||m.slow>0))k*=1+[.15,.22,.32][e.l-1];if(m.bi===23)return k*(m.um?1.5:U.gv>0?.7:.9);if(!m.B&&m.k!=='wild'&&here()&&m.st!=='wait'){if(m.fl){m.fl.n++;m.fl.v=Math.max(m.fl.v,2.1);k*=1+Math.min(.6,m.fl.n*.07)}else{m.lc=(m.lc|0)+1;if(m.lc>=(light(m)?3:6))launch(m)}}return k};
 Q.mon=(m,dt)=>{if(m.fl){if(m.dead){return o.mon(m,dt)}const f=m.fl;f.v-=3.9*dt;f.h+=f.v*dt;m.mv=0;m.ph+=dt*9;m.f+=dt*1.6;m.wind=0;if(m.stun>0)m.stun-=dt;if(f.h<=0)land(m);else m.air=f.h;return 1}if(m.bi===23&&here()&&kingStep(m,dt))return 1;return o.mon(m,dt)};
 I.killed=m=>{op.killed(m);if(m.gone)return;if(!m.B&&m.k!=='wild'&&here()&&(m.fl||light(m)&&m.lc>1&&R()<.5))away(m);if(m.bi===23){U.gv=0;U.rk=[];U.shot=[];P().air=0;give(6);U.up={x:m.x,z:m.z,y:m.y+1.4,t:0};chord([262,330,392,523,659,784,1047],.9,.07,.22);G.say_('背上的石頭全部掉光了。牠輕輕地，浮了起來','#ffe8a0',19)}};
 I.lure=()=>{const m=king();if(m&&here()&&U.gv>0&&U.rl&&U.rk.length){const p=P(),r=U.rk.slice().sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z))[0];return{x:r.x,z:r.z,r:1.9}}if(here()&&!m&&U.mt.length){const p=P(),q=U.mt.find(q=>hyp(q.x-p.x,q.z-p.z)<12);if(q)return{x:q.x,z:q.z,r:1.2}}return op.lure()};
 I.plan=()=>{const p=P();if(here()&&!G.fight&&!G.boss){const q=U.mt.slice().sort((a,b)=>a.t<b.t?1:-1)[0];if(q)return{x:q.x,z:q.z,r:.7,k:'sta'};if(U.n>0)return{x:p.x,z:p.z,r:9,k:'sta'}}return op.plan()};
 Q.arrive=g=>g.k==='sta'?1:o.arrive(g);
 const scope=()=>{E.scp=((E.scp===undefined?R()*SCP.length|0:E.scp)+1)%SCP.length;P().st='talk';G.say={w:-1,i:0,L:[S.boss[23]&&E.scp%4===0?'你看到湖底空空的。抬頭，天上多了一顆，特別亮。牠好像在揮手。':SCP[E.scp]],t:0,n:'往下看的望遠鏡'};bp(988,.1,'triangle',.05)};
 Q.act=()=>{if(!here())return o.act();if(rock()&&king())return['拍過去',slap];const q=nearM();if(q&&q.T-q.t<1.5)return['接住',press];const a=o.act();if(a||G.fight||P().boat)return a;const w=W(T.TEL);if(P().st===''&&hyp(w[0]-P().x,w[1]-P().z)<4.6)return['看一眼',scope];return a};
 Q.pace=()=>light(P())?o.pace()*1.14:o.pace();
 let was=0;
 Q.tick=(dt,now)=>{o.tick(dt,now);const h=here(),p=P();if(!!h!==!!was){was=h;U.mt=[];U.n=0;U.sc=10;U.fly=[];U.rk=[];U.shot=[];U.gv=0;U.up=null;U.lm=null}if(!h)return;U.gl=Math.max(0,(U.gl||0)-dt*1.5);if(U.bs&&(U.bs.t-=dt)<=0)U.bs=null;metStep(dt);for(const f of U.fly){f.t+=dt;if(f.t>f.T){f.end=1;bp(2093,.25,'sine',.035)}}U.fly=U.fly.filter(f=>!f.end);
  if(U.up){const a=U.up;a.t+=dt;if(a.t>4&&!a.s){a.s=1;G.bigT('阿重回家了','「你們的願望我都看過了。大部分，你們自己就做得到。」','#ffe8a0')}if(a.t>11)U.up=null}if(!king()&&(U.rk.length||U.gv)){U.rk=[];U.gv=0;p.air=0}};
 I.Z8=U;return U}
return{bind,WS}})();
