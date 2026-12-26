/* ===== 晨霧旅團（五之七，八續）：雲上嶼的規則 MI9（不畫畫面，畫面在 26w4zf）=====
   雲梯：一層一層往上爬，魔物越上面越壯，每一層有一種怪癖。清掉一層就從三張加持裡挑一張，可以疊。
     每五層有一個很想你的王；打贏可以繼續，也可以把籃子放下去，全部拿走。中途倒下，籃子裡撿得回六成。
   老胡：愛漂亮的胡兀鷲。牠飛上去的時候打不到，會對著你丟骨頭；站在鑼旁邊再閃開，骨頭砸到鑼，牠就頭昏掉下來。
   對外狀態都在 U，26w4zf 只讀不改。存檔在 S.isl：sk {b 最高層、n 爬過幾次、w 看過頂樓}。 */
const MI9=(()=>{const {TAU}=MG,hyp=Math.hypot,R=Math.random,pick=a=>a[R()*a.length|0];
/* 加持：k、名字、說明、顏色、w 自動挑的時候多想要 */
const BL=[{k:'pow',n:'吃飽了',d:'傷害 +20%',c:'#ff9a6a',w:5},{k:'duo',n:'影子幫忙',d:'25% 機率影子再打一下',c:'#a890ff',w:5},{k:'ring',n:'走路有風',d:'每 3.5 秒往外震一圈',c:'#8ad8ff',w:4},{k:'bone',n:'天上掉骨頭',d:'每 2.6 秒掉一根砸最近的',c:'#f4e4c0',w:4},{k:'boom',n:'大家一起',d:'打倒的會爆開，燙到旁邊的',c:'#ffb040',w:4},{k:'sip',n:'喝一口湯',d:'每打倒一隻回 4% 血',c:'#ff8aa8',w:5},{k:'cold',n:'冰腳印',d:'靠近你的會變慢，變慢的更痛',c:'#c0f0ff',w:3},{k:'nap',n:'午睡時間',d:'每層開始，全部先睡 3 秒',c:'#c8d0ff',w:3},{k:'umb',n:'雨傘',d:'每層擋掉 3 下，不會痛',c:'#8affc8',w:4},{k:'tiny',n:'縮水',d:'魔物變小隻，打你少痛 15%',c:'#ffc8f0',w:3},{k:'king',n:'不怕大隻的',d:'打王傷害 +35%',c:'#ffd84a',w:3},{k:'pal',n:'夥伴吃兩碗',d:'靈獸傷害變兩倍',c:'#a8e07a',w:3},{k:'greed',n:'貪心一點',d:'籃子裝得多一半，但是比較痛',c:'#ffe06a',w:1},{k:'none',n:'什麼都沒有',d:'真的。……下一張會算兩張',c:'#d8d8e0',w:1}];
/* 每層的怪癖 */
const QK=[{k:'',n:''},{k:'big',n:'今天每一隻都吃太多'},{k:'mini',n:'帶小孩來上班'},{k:'fast',n:'趕著下班'},{k:'pop',n:'倒下會爆，快閃'},{k:'photo',n:'正在拍團體照'},{k:'rich',n:'今天發薪水'},{k:'dance',n:'放音樂就忍不住跳舞'},{k:'twin',n:'打倒會變成兩隻小的'},{k:'nap',n:'有一半還沒睡醒'}];
/* 牆上刻的字，一層一句 */
const WL=['第一個爬上來的人寫：腿好酸。','第二個人寫：我也是。','有人刻了一碗麵。很像。','「再五層就到了。」底下有人補：「你三十年前就這樣寫。」','「王也會來爬。牠們說這裡空氣好。」','這裡刻著一個身高表，最高到膝蓋。旁邊寫：一歲。','「不要往下看。」……箭頭畫的是往上。','有人在這裡求婚。下面寫：她說好，但是先下去再說。','「我爸說上面有龍。」「我爸說上面是空的。」','「一半了。」這三個字被劃掉，改成「大概」。','牆上掛著一條乾掉的毛巾，已經變成化石。','「爬上來是為了什麼？」「忘了。」「那我陪你。」','一整面都是正字，數到一半，畫了一隻貓。','「霧來的那一年，我們把梯子收起來，說等霧散了再放下去。」','「後來沒有人記得要放。」','「霧散了。有沒有人在下面？」這行字刻得特別深。','「有。」……字很新，好像是剛剛刻的。','這裡有一個籃子，裡面是一雙小孩的鞋。鞋底是乾淨的，沒踩過地。','「上面沒有龍。我看過了。不要告訴小孩。」','最後一層沒有刻字。有一張椅子，椅子對著來的方向。'];
const KS=['slime','wolf','crab','mtur','telb','stjl','cham','clod','bskt'];
const WAIT='「等一下，這根不漂亮，我換一根。」',SAY=['「不要拍這一邊，那一邊比較好看。」','「這個紅色是我自己染的，用土。很貴的土。」','「站好，我要丟了。你不要動，會歪。」'];
let U=null;
function bind(G,Q){const S=G.S,P=()=>G.P,L=MI.L,ID=L.findIndex(q=>q.k==='sky'),T=MI.X.sky,I=Q.I,o={};for(const k of['tick','act','mon','hit','pace','can'])o[k]=Q[k];const op={plan:I.plan,lure:I.lure,killed:I.killed},E=S.isl,fall=Q.K.fall,lost=Q.R.lost,blk=Q.K.block;
 E.sk=Object.assign({b:0,n:0,w:0,v:0},E.sk);const C=E.sk,ST=[T.PL[1][0],T.PL[1][1]];
 U={E,T,ID,C,BL,QK,r:null,fly:0,dg:0,say:null,gg:[0,0,0],bn:[],um:0,cf:0};
 const here=()=>MW.on&&MI.here===ID,W=p=>[L[ID].x+p[0],L[ID].z+p[1]],bp=(f,l=.14,t='triangle',v=.06,d=0)=>beep(f,l,t,v,d),chord=(a,l=.4,v=.05,g=.1)=>a.forEach((f,i)=>bp(f,l,'sine',v,i*g)),tip=(k,a,b)=>{if(!S.tip[k]){S.tip[k]=1;(G.tq=G.tq||[]).push([a,b])}},auto=()=>S.auto&&!(P().man>0),
  king=()=>G.boss&&G.boss.bi===24&&!G.boss.dead?G.boss:null,bossUp=()=>{const m=king();return m&&m.st!=='wait'&&m.st!=='rise'},n=k=>U.r?U.r.b[k]|0:0,give=c=>{S.fm.sky=(S.fm.sky|0)+c;G.num_(P().x,P().y+3.1,P().z,'雲絮 +'+c,'#f0f4ff',.95)};
 Object.assign(U,{here,king,bossUp,W});
 I.st[ID]={on:7,o:'W',ti:2,n:'回聲村',b:'從天上垂下來的一個籃子',c:'#ffe8d8',lv:[78,80],f:0};
 const clear=()=>{G.mons=[];G.tele=[];G.shots=[];G.goal=G.path=G.mark=null;G.boss=null;G.jclear&&G.jclear();G.packs.forEach(q=>{q.on=0;q.used=0;q.cd=9})};
 /* ================= 雲梯 ================= */
 const f5=f=>f%5===0,lvR=()=>Math.max(70,S.lv);
 const go=()=>{if(U.r||!here())return;MUI.close(G);clear();const p=P(),c=W([ST[0],ST[1]+6]);p.x=c[0];p.z=c[1];p.y=MW.H(...c);p.f=Math.PI;p.st='';p.hop=null;p.hp=G.ST().hp;G.cam.x=p.x;G.cam.z=p.z;G.cam.y=p.y;G.cam.yaw=0;if(!G.pets.length)G.mkPets();U.r={f:0,ph:'up',t:0,b:{},bag:{g:0,o:0,a:0,m:0},ms:[],q:0,cs:null,x2:0,sh:0,rt:0,bt:0,k:0};C.n++;G.bigT('雲梯','每層挑一張加持。倒下也撿得回六成','#ffe8d8');next()};
 const next=()=>{const r=U.r;r.f++;r.ph='up';r.t=0;r.tw=0;r.wr=0;r.wd=0;r.cs=null;r.sh=3*n('umb');r.q=r.f<2||r.f%5===0?0:1+(R()*(QK.length-1)|0);r.fx=1;chord([392,494,587,784],.3,.05,.07)};
 const spawn=()=>{const r=U.r,f=r.f,c=W(ST),q=QK[r.q].k,lv=MD.wl(lvR()),HK=(1+f*.12)*Math.pow(1.13,f),AK=1.3*Math.pow(1.13,f)*(1+.2*n('greed'))*Math.pow(.85,n('tiny')),sz=n('tiny')?.72:1;r.ms=[];
  const put=(k,x,z,h=1,s=1,o={})=>{const w=MW.push(x,z,.6),m=G.mon(k,w[0],w[1],lv,Object.assign({ev:1,ag:1,al2:1,sk9:1,st:'chase',s:s*sz,cd:1.4+R()*2},o));m.mhp*=.46*HK*h;m.hp=m.mhp;m.atk*=AK*(h<.6?.6:1);r.ms.push(m);return m};U.put=put;
  if(f%5===0){const L_=[0,1,3,4,8,9,10,12,18,19].filter(i=>MD.BOSS[i]&&i!==r.lb),i=pick(L_),b=MD.BOSS[i];r.lb=i;const m=G.mon('slime',c[0],c[1]-8,lv,{k:'boss',m:b.k,B:Object.assign({},b,{n:'很想你的'+b.n,at:'雲梯 '+f+' 層',say:pick(['「又是你！我就知道你會來！」','「我爬了三天。你不可以輸太快喔。」','「上次那場不算，我鞋帶鬆了。」','「這裡風景很好，我們邊打邊看。」'])}),bi:6,wi:i,r:b.r,s:b.s,ph2:0,ev:1,ag:1,sk9:1,st:'chase',cd:2,mhp:MD.mhp(lv)*(26+f*3.2),d:{n:b.n,sp:2.8,mv:b.mv[0],r:b.r,fly:b.fly}});m.atk*=.72*AK;r.ms.push(m);G.boss=m;G.bigT('很想你的 '+b.n,'「'+f+' 層」　'+m.B.say,'#ffd08a')}
  else{let N=Math.min(9,3+Math.ceil(f*.45)),h=1,s=1;if(q==='big'){N=Math.max(2,N-2);h=1.7;s=1.45}if(q==='mini'){N=Math.min(12,N*2);h=.42;s=.62}const K2=[pick(KS),pick(KS)],a0=R()*TAU;for(let i=0;i<N;i++){const a=q==='photo'?Math.PI+(i-N/2)*.16:a0+i/N*TAU,d=q==='photo'?13:12+R()*5,m=put(K2[i%2],c[0]+Math.sin(a)*d,c[1]+Math.cos(a)*d,h,s);if(q==='fast')m.slow=0,m.fst=1;if(q==='nap'&&i%2)m.stun=5}if(QK[r.q].n)G.say_(QK[r.q].n,'#ffe8b0',19)}
  if(n('nap'))for(const m of r.ms)m.stun=Math.max(m.stun||0,m.B?1.6*n('nap'):3*n('nap'));r.ph='go';r.t=0;r.n0=r.ms.length;G.fight=true};
 const deal=()=>{const r=U.r,A=BL.slice(),L_=[];while(L_.length<3){const i=R()*A.length|0;L_.push(A.splice(i,1)[0])}r.cs=L_;r.ph='pick';r.t=0;tip('skyp','三選一','同一張可以疊很多次。沒空挑的話，過一會兒會自己幫你挑')};
 const take=i=>{const r=U.r;if(!r||r.ph!=='pick'||!r.cs[i])return;const c=r.cs[i],k=r.x2?2:1;r.x2=c.k==='none'?1:0;if(c.k!=='none')r.b[c.k]=(r.b[c.k]|0)+k;G.num_(P().x,P().y+2.6,P().z,c.n+(k>1&&c.k!=='none'?' ×2':''),c.c,1.3);chord([660,880],.2,.05,.06);next()};
 const bank=win=>{const r=U.r,b=r.bag,k=win?1:.6,f=win?r.f:r.f-1,nb=f>C.b,g=Math.round(b.g*k),q=Math.round(b.o*k),m=Math.round(b.m*k);let a=win?b.a:Math.floor(b.a*k);if(nb){for(let i=C.b+1;i<=f;i++)a+=i%5===0?3:0;C.b=f}for(const e of r.ms)if(!e.dead){e.dead=1;e.dt=2}S.gold+=g;S.ore+=q;S.amber+=a;U.r=null;G.boss=null;G.tele=[];if(m)give(m);const p=P();p.die=0;p.st='';p.hp=G.ST().hp;p.air=0;const c=W([ST[0],ST[1]+T.PL[1][2]-5]);p.x=c[0];p.z=c[1];p.y=MW.H(...c);G.packs.forEach(q=>{q.on=0;q.used=0;q.cd=2});U.sum=[win?'籃子放下去了':'爬到第 '+r.f+' 層，睡著了',f,g,q,a,nb,r.k];G.bigT(U.sum[0],(nb?'新紀錄 '+f+' 層！　':'')+'曦幣 +'+g+'　晶石 +'+q+(a?'　霧珀 +'+a:''),nb?'#ffe06a':'#ffe8d8');chord(win?[523,659,784,1047]:[392,330,294],.4,.06,.12);U.cf=100;
  if(C.b>=10&&!S.pets.some(a=>a.k==='brdl')){S.pets.push({k:'brdl',r:R()<.12?1:0,lv:Math.max(1,S.lv),xp:0,st:2});if(S.team.length>1)S.team.pop();S.team.push(S.pets.length-1);G.mkPets();(G.tq=G.tq||[]).push(['籃子裡多了一團毛球','小胡子加入旅團。牠說牠也要爬'])}MD.save()};
 const cleared=()=>{const r=U.r,f=r.f,gr=1+.5*n('greed'),bs=f%5===0,rich=QK[r.q].k==='rich'?2:1;r.bag.g+=Math.round(MD.mgold(MD.wl(lvR()))*(bs?30:7)*(1+f*.06)*gr*rich);r.bag.o+=Math.round((bs?10:2)*(1+f*.05)*gr);if(bs)r.bag.a+=1+(f/10|0);if(f%2===0)r.bag.m+=bs?2:1;G.xp(MD.mxp(S.lv)*(bs?22:7));G.boss=null;G.tele=[];P().hp=Math.min(G.ST().hp,P().hp+G.ST().hp*.12);chord([523,659,784],.25,.06,.08);
  if(f===20&&!C.w){C.w=1;S.amber+=10;(G.tq=G.tq||[]).push(['雲梯的頂樓','一張椅子，一封信。「上面沒有東西。漂亮的在你後面。」你回頭，整片大陸都亮著。霧珀 +10'])}if(bs){r.ph='rest';r.t=0}else deal()};
 const more=()=>{const r=U.r;if(r&&r.ph==='rest')deal()},down=()=>{const r=U.r;if(r&&r.ph==='rest')bank(1)};
 const near6=(x,z,d,f)=>{for(const m of U.r.ms)if(!m.dead&&hyp(m.x-x,m.z-z)<d+m.r)f(m)};
 const runT=dt=>{const r=U.r,p=P(),c=W(ST);r.t+=dt;/* 不能走出雲梯台 */const d=hyp(p.x-c[0],p.z-c[1]),R0=T.PL[1][2]-3;if(d>R0){p.x=c[0]+(p.x-c[0])/d*R0;p.z=c[1]+(p.z-c[1])/d*R0}
  if(r.ph==='up'){if(r.t>1.25&&!G.big)spawn();return}
  if(r.ph==='pick'){if(r.t>(auto()?4:26)){let b=0,e=-1;r.cs.forEach((q,i)=>{const w=q.w*(.6+R())*(q.k==='sip'&&p.hp<G.ST().hp*.6?2:1);if(w>e){e=w;b=i}});take(b)}return}
  if(r.ph==='rest'){if(auto()&&r.t>6){/* 自動爬：追平紀錄就收工 */if(p.hp>G.ST().hp*.5&&r.f<Math.max(10,C.b))more();else down()}return}
  /* 越上面出手越快、紅圈越急；拖太久，躲在邊邊的會自己走過來 */const qk=Math.max(.52,1-.018*r.f);for(const t of G.tele)if(!t.q9&&t.m&&(t.m.sk9||t.m.hp===1)){t.q9=1;t.T*=qk}const L9=r.ms.filter(m=>!m.dead);if(r.t>22&&L9.length<3&&!L9.some(m=>m.B)&&(r.tw||0)<r.t){r.tw=r.t+8;for(const m of L9){const a=R()*TAU;m.x=c[0]+Math.sin(a)*5;m.z=c[1]+Math.cos(a)*5;m.y=MW.H(m.x,m.z);G.ring_(m.x,m.z,2,'#ffe8d8',.4)}}
  for(const m of r.ms){if(m.dead)continue;m.ag=1;/* 不會跑回家補血 */m.hx=p.x;m.hz=p.z;if(m.B&&!G.boss)G.boss=m;if(m.st==='chase'&&!(m.stun>0))m.cd-=dt*Math.min(1.6,.05*r.f);const e=hyp(m.x-c[0],m.z-c[1]);if(e>R0+1){m.x=c[0]+(m.x-c[0])/e*R0;m.z=c[1]+(m.z-c[1])/e*R0}if(m.fst&&m.st==='chase'&&!(m.stun>0)){m.cd-=dt*.8}if(QK[r.q].k==='dance'&&!m.B){const k=(r.t+.0)%5;if(k<1.5&&r.t>5){m.stun=Math.max(m.stun||0,.15);m.f+=dt*9;m.dn=1}else m.dn=0}if(n('cold')&&hyp(m.x-p.x,m.z-p.z)<5.5+n('cold'))m.slow=Math.max(m.slow||0,.5)}
  if(n('ring')&&(r.rt+=dt)>3.5){r.rt=0;G.ring_(p.x,p.z,6.5,'#8ad8ff',.45);near6(p.x,p.z,6,m=>G.hurtMon(m,1.3*n('ring'),{pet:1,nc:1,kb:3}))}
  if(n('bone')&&(r.bt+=dt)>2.6){r.bt=0;let b=null,e=99;near6(p.x,p.z,40,m=>{const d=hyp(m.x-p.x,m.z-p.z);if(d<e){e=d;b=m}});if(b)U.bn.push({x:b.x,z:b.z,t:0,T:.4,m:b,k:2.0*n('bone')})}
  /* 太久沒清掉：台子邊邊開始散成雲，越站越痛 */const lm=f5(r.f)?75:45;if(r.t>lm){if(!r.wr){r.wr=1;G.say_('雲要把台子收走了，快一點！','#ffb0a0',20)}if((r.wd=(r.wd||0)+dt)>1){r.wd=0;const d=G.ST().hp*(.02+(r.t-lm)*.0025);p.hp-=d;G.num_(p.x,p.y+2.2,p.z,Math.round(d),'#c8b0e0',.95);if(p.hp<=0){p.hp=1;bank(0);return}}}
  if(r.ms.every(m=>m.dead)&&r.t>.6)cleared()};
 Q.K.fall=m=>{if(!m.sk9||!U.r)return fall(m);const r=U.r,p=P(),q=QK[r.q].k;m.hp=0;m.dead=1;m.dt=m.dt||0;r.k++;if(m.B){G.sh=1;G.ts=.25;G.slo=1;G.tele=[]}else G.tele=G.tele.filter(t=>t.m!==m);bp(300+r.k%6*40,.1,'triangle',.05);if(n('sip')){const h=G.ST().hp*.04*n('sip');p.hp=Math.min(G.ST().hp,p.hp+h);G.num_(p.x,p.y+2.2,p.z,'+'+Math.round(h),'#8cf0a0',.8)}
  if(n('boom')&&!m.bm){G.ring_(m.x,m.z,4,'#ffb040',.35);near6(m.x,m.z,3.8,e=>{if(e!==m&&!e.dead){e.bm=e.bm||0;G.hurtMon(e,1.2*n('boom'),{pet:1,nc:1})}})}if(q==='pop'&&!m.B)G.tele.push({t:0,T:1.0,a:2.6,b:0,f:0,col:1,skip:false,k:1,m:{k:m.k,d:m.d,x:m.x,z:m.z,y:m.y,s:m.s,r:m.r,st:'chase',stun:0,dead:0,hp:1,mhp:1},dmg:m.atk*1.1,x:m.x,z:m.z});if(q==='twin'&&!m.B&&!m.tw&&r.ms.length<22)for(const s of[-1,1]){const e=U.put(MD.MON[m.k]?m.k:'slime',m.x+s*1.2,m.z,.3,.6);e.tw=1}return 1};
 Q.R.lost=()=>{if(U.r&&here()){bank(0);return 1}return lost()};
 Q.K.block=t=>{const r=U.r;if(r&&r.sh>0&&r.ph==='go'&&here()){r.sh--;P().inv=.6;G.num_(P().x,P().y+2.4,P().z,'雨傘！剩 '+r.sh,'#8affc8',1.1);bp(880,.08,'triangle',.05);return true}return blk?blk(t):0};
 /* ================= 老胡 ================= */
 const cln=m=>{G.tele=G.tele.filter(t=>t.m!==m);m.wind=0;m.x0=undefined;m.st='chase'};
 const gongAt=(x,z,d)=>T.GONG.findIndex(g=>{const w=W(g);return hyp(w[0]-x,w[1]-z)<d});
 const kingStep=(m,dt)=>{const p=P();if(m.st==='wait'||m.st==='rise'||m.dead){U.fly=0;U.ft=9;m.hv=0;U.nb=0;U.rg=0;m.um=0;U.mk=null;return 0}
  if(m.stun>0){m.hv=Math.max(0,(m.hv||0)-dt*24);m.air=0;return 0}m.um=0;m.dz=0;
  if(U.fly>0){U.fly-=dt;m.mv=0;m.wind=0;m.hv=Math.min(6.4,(m.hv||0)+dt*8);const a=G.t*.7,c=W(T.ARN);m.x+=(c[0]+Math.sin(a)*9-m.x)*dt*1.2;m.z+=(c[1]+Math.cos(a)*9-m.z)*dt*1.2;m.f=Math.atan2(p.x-m.x,p.z-m.z);
   if(m.hv>5){if(!U.mk)U.mk={x:p.x,z:p.z,t:0};const k=U.mk;k.t+=dt;if(k.t<1.7){const s=Math.min(1,dt*5);k.x+=(p.x-k.x)*s;k.z+=(p.z-k.z)*s}else if(!k.lk){k.lk=1;k.g=gongAt(k.x,k.z,3.4);G.tele.push({t:0,T:.95,a:2.9,b:0,f:0,col:1,skip:false,k:1,m,dmg:m.atk*1.35,x:k.x,z:k.z});bp(980,.1,'square',.04)}else if(k.t>2.65){G.sh=Math.max(G.sh,.4);U.bn.push({x:k.x,z:k.z,t:.95,T:1,k:0});const g=k.g;U.mk=null;U.nb++;if(g>=0){/* 噹 */U.gg[g]=1;U.rg++;const w=W(T.GONG[g]);for(let i=0;i<3;i++)G.ring_(w[0],w[1],4+i*5,'#ffe08a',.6+i*.25);chord([196,392,588],1.4,.09,.02);m.hp=Math.max(m.mhp*.02,m.hp-m.mhp*.045);cln(m);m.stun=6.5;m.um=1;U.fly=0;U.ft=8;U.nb=0;G.say_(['噹——！牠頭昏掉下來了','噹——！牠的鬍子歪了','噹——！牠說這個音不準'][(U.rg-1)%3],'#ffe08a',20)}else{bp(160,.14,'square',.05);if(U.nb>2)U.fly=Math.min(U.fly,.05)}}}
   if(U.fly<=0&&!m.stun){U.fly=0;U.ft=7;U.nb=0;U.mk=null;cln(m)}return 1}
  if(m.hv>0){m.hv=Math.max(0,m.hv-dt*14);return 1}m.hv=undefined;U.ft-=dt;if(U.ft<=0&&m.st==='chase'){cln(m);U.fly=12;U.nb=0;m.hv=.1;U.say={s:pick(SAY),t:3};bp(1200,.5,'sawtooth',.04);tip('gong3','引牠砸鑼','牠會對著你丟骨頭。站到鑼旁邊，看到紅圈再閃開');return 1}return 0};
 /* ================= 接到遊戲上 ================= */
 Q.hit=(m,q,num)=>{let k=o.hit(m,q,num);const e=S.inl&&S.inl[0];if(e&&e.k==='sky'&&U.dg>0)k*=1+[.18,.26,.38][e.l-1];if(m.bi===24)return k*(m.um?1.5:m.hv>1?.04:.9);const r=U.r;if(r&&m.sk9){k*=1+.2*n('pow');if(m.B)k*=1+.35*n('king');if(q.pet)k*=1+n('pal');if(m.slow>0)k*=1+.18*n('cold');if(!q.nc&&!q.pet&&n('duo')&&R()<Math.min(.8,.25*n('duo')))setTimeout(()=>{if(!m.dead&&U.r===r)G.hurtMon(m,.8,{nc:1,pet:1})},120)}return k};
 Q.mon=(m,dt)=>{if(m.bi===24&&here()&&kingStep(m,dt))return 1;return o.mon(m,dt)};
 Q.can=q=>U.r&&q!==P()?!!q.sk9:o.can(q);
 I.killed=m=>{op.killed(m);if(m.bi===24&&!m.gone){U.fly=0;U.mk=null;give(6);G.say_('牠躺在地上說：「有拍到嗎？剛剛那個角度。」','#ffe8d8',19)}};
 I.canB=(c=>i=>i===24?here()===true||MI.here===ID:c(i))(I.canB);
 I.lure=()=>{const m=king();if(m&&here()&&bossUp()&&U.fly<=0){const c=W(T.ARN),p=P();if(hyp(c[0]-p.x,c[1]-p.z)>21)return{x:c[0],z:c[1],r:12}}if(m&&here()&&U.fly>0){const p=P(),k=U.mk;if(!k||!k.lk){const g=T.GONG.map(W).sort((a,b)=>hyp(a[0]-p.x,a[1]-p.z)-hyp(b[0]-p.x,b[1]-p.z))[0];return{x:g[0],z:g[1],r:1.4}}const f=Math.atan2(p.x-k.x,p.z-k.z)||.5;return{x:k.x+Math.sin(f)*6,z:k.z+Math.cos(f)*6,r:.8}}return op.lure()};
 I.plan=()=>{const p=P();if(!here())return op.plan();if(U.r){if(U.r.ph!=='go'){const c=W([ST[0],ST[1]+5]);return{x:c[0],z:c[1],r:2.5,k:'sky'}}return{x:p.x,z:p.z,r:9,k:'sky'}}if(!G.fight&&!G.boss&&auto()&&U.cf<=0&&p.hp>G.ST().hp*.7&&S.lv>=78){const c=W([T.STAIR[0],T.STAIR[1]+4]);return{x:c[0],z:c[1],r:1.6,k:'skyg'}}return op.plan()};
 /* 石柱之間只能走石橋：先到這邊的橋頭，再走到對面 */const edge=(a,b)=>{const p=T.PL[a],q=T.PL[b],d=hyp(q[0]-p[0],q[1]-p[1]),k=(p[2]-4)/d;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]},near1=(u,v)=>T.PL.map((c,i)=>[hyp(u-c[0],v-c[1])-c[2],i]).sort((a,b)=>a[0]-b[0])[0][1],hopTo=(a,b)=>{const pv={[a]:a},q=[a];while(q.length){const i=q.shift();for(const [x,y] of T.BR)for(const [m,n_] of[[x,y],[y,x]])if(m===i&&pv[n_]===undefined){pv[n_]=i;q.push(n_)}}let c=b;while(pv[c]!==a)c=pv[c];return c};
 const way=t=>{const p=P(),u=p.x-L[ID].x,v=p.z-L[ID].z,tu=t.x-L[ID].x,tv=t.z-L[ID].z,b=near1(tu,tv);for(const [i,j] of T.BR){/* 已經在橋上 */const A=edge(i,j),B=edge(j,i),x=B[0]-A[0],z=B[1]-A[1],l2=x*x+z*z,k=((u-A[0])*x+(v-A[1])*z)/l2;if(k<.02||k>.98||hyp(u-A[0]-x*k,v-A[1]-z*k)>4)continue;const f=j===b||i!==b&&hopTo(i,b)===j?B:A,w=W(f),d=hyp(w[0]-p.x,w[1]-p.z)||1;return{x:w[0]+(w[0]-p.x)/d*2.5,z:w[1]+(w[1]-p.z)/d*2.5,r:1.2,k:'way'}}
  const a=near1(u,v);if(a===b)return t;const c=hopTo(a,b),A=edge(a,c),w=W(A);if(hyp(w[0]-p.x,w[1]-p.z)<2.2){const B=W(edge(c,a));return{x:B[0],z:B[1],r:1.2,k:'way'}}return{x:w[0],z:w[1],r:1.2,k:'way'}};
 const ort=Q.route;Q.route=t=>{const g=ort(t);return g&&here()&&!U.r&&MI.at(g.x,g.z)===L[ID]?way(g):g};
 const hold=m=>{const u=m.x-L[ID].x,v=m.z-L[ID].z;if(T.on(u,v)){m.gx=m.x;m.gz=m.z;return}if(m.gx!==undefined&&hyp(m.gx-m.x,m.gz-m.z)<9){m.x=m.gx;m.z=m.gz}else{const c=T.PL[near1(u,v)],w=W(c),d=hyp(m.x-w[0],m.z-w[1])||1;m.x=w[0]+(m.x-w[0])/d*(c[2]-3);m.z=w[1]+(m.z-w[1])/d*(c[2]-3)}m.y=MW.H(m.x,m.z)};
 const oa=Q.arrive;Q.arrive=g=>g.k==='sky'?1:g.k==='skyg'?(go(),1):oa(g);
 Q.act=()=>{if(!here())return o.act();if(U.r)return null;const p=P(),w=W(T.STAIR);if(!G.fight&&!G.boss&&!p.boat&&hyp(w[0]-p.x,w[1]-p.z)<6)return['往上爬',go];return o.act()};
 let was=0;
 Q.tick=(dt,now)=>{o.tick(dt,now);const h=here(),p=P();U.dg=Math.max(0,U.dg-dt);if(p.st==='dodge')U.dg=3;if(!!h!==!!was){was=h;if(U.r&&!h)U.r=null;U.fly=0;U.mk=null;U.bn=[];U.cf=14}if(!h)return;U.cf-=dt;U.gg=U.gg.map(q=>Math.max(0,q-dt*.7));if(U.say&&(U.say.t-=dt)<=0)U.say=null;
  for(const b of U.bn){b.t+=dt/(b.T||.4)*(b.k?1:.2);if(b.t>=1&&!b.h){b.h=1;G.ring_(b.x,b.z,2.4,'#f4e4c0',.3);bp(140,.1,'square',.05);if(b.k&&U.r)near6(b.x,b.z,2,m=>G.hurtMon(m,b.k,{pet:1,nc:1,stun:.5}))}if(b.t>1.5)b.end=1}U.bn=U.bn.filter(b=>!b.end);
  if(!p.boat)hold(p);for(const m of G.mons)if(!m.dead&&!(m.hv>1))hold(m);
  if(U.r)runT(dt);if(!king()){U.fly=0;U.mk=null}};
 Object.assign(U,{go,take,more,down,n});I.Z9=U;return U}
return{bind,BL,QK,WL}})();
