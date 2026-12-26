/* ===== 晨霧旅團（五之七，十一續）：汐鳴諸島的規則 MI12（不畫畫面，畫面在 26w4zl）=====
   顧澡堂：九十秒，一口大池子。按住「加柴」會變熱，放開慢慢變涼，左邊「加冷水」馬上降。客人都有自己喜歡的溫度，待在舒服的範圍就會越泡越開心，泡夠了笑著離開、給小費；太熱太冷會生氣走掉。
     客人自己也會改變水溫：炭甲蟲會加熱、雪影狐會變冷、砂岩偶讓水溫變得很慢、竹葉狸會偷偷加柴（他說不是他）。所以重點是「誰跟誰一起泡」。
   撒鹽撿竹蟶：退潮的沙灘有洞，撒鹽，等它跳出來，馬上按「拔！」。
   魔物：彈塗魚會自己吵架（吵架的時候不理你、打起來更痛）、毛巾鬼會把自己摺好、水獺掉下來的肥皂誰踩到誰滑倒。
   澡大人：泡著的時候幾乎打不痛。等他打瞌睡，過去把頭上的柚子拿走，他會站起來找，那時候打最痛；每找到一次就多疊一顆。
   對外狀態都在 U，26w4zl 只讀不改。存檔在 S.isl.xi：n 顧過幾次、sv 笑著離開的客人、bt 一次最多幾位、kn 看過的木牌、cl 撿到幾隻竹蟶、cb 連續幾隻、ms 領過的里程碑。 */
const MI12=(()=>{const {TAU,lerp}=MG,hyp=Math.hypot,R=Math.random,pick=a=>a[R()*a.length|0],clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
/* 客人：k 長相、lo～hi 舒服的溫度、e 每秒讓水變熱多少、t 要泡幾秒、$ 小費、a 進來說的話、b 走的時候、c 生氣的時候 */
const GU=[
 {k:'sheep',n:'芽角羊',lo:37,hi:42,e:0,t:8,$:3,a:'咩。（牠自己帶了小毛巾）',b:'毛都蓬起來了，牠卡在門口',c:'毛縮水了，牠變成小號的'},
 {k:'slime',n:'霧史萊姆',lo:33,hi:38,e:0,t:7,$:3,a:'「我會融化嗎？」有可能',b:'泡完變大了一點，是吸水了',c:'「我沒事，我只是比較薄。」'},
 {k:'snfox',n:'雪影狐',lo:31,hi:36,e:-.55,t:8,$:5,a:'「不要太熱，我是認真的。」水會慢慢變涼',b:'他尾巴的冰，掉了一小塊給你',c:'「我就說我是認真的。」'},
 {k:'golem',n:'砂岩偶',lo:39,hi:46,e:0,t:12,$:6,sl:1,a:'……（他坐下來，水溫變得很難改）',b:'……（他笑了，應該是笑）',c:'……（他裂了一條縫）'},
 {k:'ember',n:'炭甲蟲',lo:41,hi:48,e:.75,t:8,$:5,a:'「我自己有帶火。」水會慢慢變熱',b:'「這才叫熱水。」他滅掉了，很滿足',c:'「噗嘶——」他熄火了，很生氣'},
 {k:'tanuki',n:'竹葉狸',lo:37,hi:43,e:0,t:10,$:4,tk:1,a:'「我只是來泡澡的。」他手上有木柴',b:'「不是我加的柴喔。」沒有人問他',c:'「誰加那麼多柴！」就是他'},
 {k:'pgho',n:'水手鬼',lo:34,hi:40,e:-.2,t:7,$:4,a:'「……借……過……」大家都借過了',b:'他變得比較看得見了',c:'「……好……冷……」明明是他自己冷'},
 {k:'frog',n:'荷葉蛙',lo:32,hi:37,e:0,t:7,$:3,a:'「水慢慢變熱的時候要叫我喔。」',b:'「呱。我有聽過一個很可怕的故事。」',c:'「就是這個！就是那個故事！」'},
 {k:'octp',n:'小章魚',lo:34,hi:39,e:0,t:8,$:4,a:'牠八隻腳，一隻一隻放進來',b:'八隻手，一隻一隻跟你握手',c:'牠把水弄黑，走了'},
 {k:'chik',n:'發條小雞',lo:39.4,hi:41.6,e:0,t:7,$:12,a:'「四十點五度。不要四十一點七度。」',b:'「剛好。剛好。剛好。」牠很感動',c:'「差零點一度。」牠記下來了'},
 {k:'stld',n:'小流星',lo:43,hi:49,e:.5,t:8,$:7,a:'「我剛從天上下來，好冷喔。」',b:'牠亮得大家都閉上眼睛',c:'牠變暗了一點點'},
 {k:'pufn',n:'滑肚海鸚',lo:31,hi:36,e:0,t:6,$:3,a:'牠用滑的進來，水灑了一半',b:'牠用滑的出去',c:'「太熱！魚會熟！」牠嘴裡有魚'},
 {k:'buffalo',n:'水牛',lo:35,hi:43,e:0,t:12,$:7,ov:1,a:'嘩啦——。他一坐下來，水少了一半，涼了',b:'「哞。」水又回來了一點',c:'「哞。」這一聲比較短'}];
const TX=['「毛巾鬼：不是鬼，是毛巾。\n不要對他潑熱水，會縮水。」','「水獺：每次都偷肥皂。\n不用追。他洗得很乾淨，是好事。」','「狸：他會說不是他加的柴。\n是他。」','「石頭人：太燙的時候不會說。\n看到他裂開，就幫他開一點冷水。」','「最大的那一位：怕冷，話很少。\n左邊的肩膀他自己抓不到，要幫他刷。\n今天太晚了。答應他，下次刷。」\n（日期是三十年前，起霧的前一天。）'];
const CL=['一隻竹蟶！牠看起來很驚訝','兩隻竹蟶抱在一起','一隻竹蟶，牠把鹽還給你了','竹蟶。牠旁邊還有一小罐胡椒'],FN=['一隻襪子。是左腳的','你拔到一隻手。貝屋村的阿伯在下面找鑰匙','另一個人的鏟子。沙子裡說：「還我。」','一張紙條：「我搬家了，不要撒鹽」'];
let U=null;
function bind(G,Q){const S=G.S,P=()=>G.P,L=MI.L,ID=L.findIndex(q=>q.k==='xim'),T=MI.X.xim,I=Q.I,o={};for(const k of['tick','act','mon','hit','arrive'])o[k]=Q[k];const op={plan:I.plan,lure:I.lure,killed:I.killed},E=S.isl;
 E.xi=Object.assign({n:0,sv:0,bt:0,kn:0,cl:0,cb:0,ms:0},E.xi);const C=E.xi;
 U={E,T,ID,C,GU,g:null,ho:T.HO.map(()=>({s:0,t:0})),sk:0,sp:[],say:null,up:null,cf:25,sl:null,wr:0,cl:0};
 const here=()=>MW.on&&MI.here===ID,W=p=>[L[ID].x+p[0],L[ID].z+p[1]],bp=(f,l=.14,t='triangle',v=.06,d=0)=>beep(f,l,t,v,d),chord=(a,l=.4,v=.05,g=.1)=>a.forEach((f,i)=>bp(f,l,'sine',v,i*g)),tip=(k,a,b)=>{if(!S.tip[k]){S.tip[k]=1;(G.tq=G.tq||[]).push([a,b])}},auto=()=>S.auto&&!(P().man>0),
  king=()=>G.boss&&G.boss.bi===27&&!G.boss.dead?G.boss:null,bossUp=()=>{const m=king();return m&&m.st!=='wait'&&m.st!=='rise'},lv=()=>MD.wl(42),give=c=>{S.fm.xim=(S.fm.xim|0)+c;G.num_(P().x,P().y+3.1,P().z,'香香皂 +'+c,'#ffc0d4',.95)},num=(s,c='#ffffff',k=1.2)=>G.num_(P().x,P().y+2.5,P().z,s,c,k),dist=q=>hyp(q[0]-P().x,q[1]-P().z);
 const BEG=[11.4,20.6];/* 灶旁邊，站著顧火的地方 */
 Object.assign(U,{here,king,bossUp,W,BEG,notes:()=>TX.filter((_,i)=>C.kn>>i&1).length});
 I.st[ID]={on:1,o:'Q',ti:4,n:'白鷺渡',b:'一艘掛著澡堂布簾的小船',c:'#ffd0d8',lv:[38,45],f:0};
 /* ================= 顧澡堂 ================= */
 const mk=()=>{const g=U.g;let k,n=0;do k=R()*GU.length|0;while(n++<20&&(g.q.some(q=>q.i===k)||g.in.some(q=>q.i===k)||g.t<14&&(k===9||k===12||k===5)));return{i:k,p:26,h:0,a:0,t:0}},
  say=(s,c='#fff6e4')=>{U.g.ms={s,c,t:3.2}};
 const begin=()=>{if(U.g||!here())return;MUI.close(G);U.g={t:0,T:90,w:38,q:[],in:[],out:[],sl:[0,0,0,0],n:0,bad:0,tp:0,cb:0,mc:0,cc:0,wt:26+R()*10,wd:0,tk:3,ms:null,ae:0,fr:.4};for(let i=0;i<3;i++)U.g.q.push(mk());const w=W(BEG),p=P();p.x=w[0];p.z=w[1];p.y=MW.H(...w);p.f=Math.atan2(W(T.BA)[0]-w[0],W(T.BA)[1]-w[1]);p.vx=p.vz=0;U.yw=G.cam.yaw;G.mons=[];G.tele=[];G.shots=[];G.fight=false;G.goal=G.path=G.mark=null;G.packs.forEach(q=>{q.on=0;q.used=0});chord([392,494,587,784],.2,.06,.07);G.bigT('今天換你顧澡堂','按住「加柴」變熱，放開變涼。水溫線要停在客人的顏色裡面','#ffe0d0');tip('bath1','誰跟誰一起泡','每位客人喜歡的溫度不一樣，有的還會自己把水變熱變冷。兩個人的顏色有重疊，才適合一起泡')};
 const slot=()=>U.g.sl.indexOf(0),ok=(a,b)=>Math.min(GU[a.i].hi,GU[b.i].hi)-Math.max(GU[a.i].lo,GU[b.i].lo);
 const enter=()=>{const g=U.g,s=slot();if(!g||g.end||s<0||!g.q.length)return 0;const c=g.q.shift(),d=GU[c.i];c.s=s;c.t=0;g.sl[s]=1;g.in.push(c);g.q.push(mk());if(d.ov)g.w-=2.6;say(d.n+'　'+d.a);bp(300,.16,'sine',.07);bp(220,.3,'triangle',.05,.05);return 1},
  skip=()=>{const g=U.g;if(!g||g.end)return;g.q.push(g.q.shift());bp(520,.08,'triangle',.05)},
  cold=()=>{const g=U.g;if(!g||g.end||g.cc>0)return;g.w=Math.max(28,g.w-3);g.cc=1.6;bp(700,.12,'sine',.05);bp(480,.2,'sine',.05,.06)};
 const leave=(c,hp)=>{const g=U.g,d=GU[c.i];g.sl[c.s]=0;g.in.splice(g.in.indexOf(c),1);g.out.push({i:c.i,s:c.s,hp,t:0});if(hp){const k=g.in.filter(q=>inB(q)).length;g.n++;C.sv++;g.cb++;g.mc=Math.max(g.mc,g.cb);const v=Math.round(d.$*(1+.3*k)*(1+Math.min(10,g.cb-1)*.1));g.tp+=v;c.v=v;g.out[g.out.length-1].v=v;say(d.n+'　'+d.b,'#c8ffd8');chord([523,659+g.cb*20,784+g.cb*30],.14,.05,.05)}else{g.bad++;g.cb=0;say(d.n+'　'+d.c,'#ffc0b0');bp(180,.3,'sawtooth',.05)}};
 const inB=c=>U.g.w>=GU[c.i].lo&&U.g.w<=GU[c.i].hi;
 const fin=()=>{const g=U.g;if(!g||g.end)return;g.end=1;g.et=0;C.n++;const nw=g.n>C.bt;if(nw)C.bt=g.n;const v=Math.round(MD.mgold(lv())*g.tp*.42);S.gold+=v;const n=Math.ceil(g.n/3);if(n)S.fm.xim=(S.fm.xim|0)+n;let am=0;[4,8,12,16].forEach((q,i)=>{if(g.n>=q&&!(C.ms>>i&1)){C.ms|=1<<i;am+=[2,3,5,10][i]}});S.amber+=am;G.xp(MD.mxp(S.lv)*(2+g.n*1.4));g.r={v,n,am,nw};chord(g.n>5?[523,659,784,1047,1319]:[392,523],.3,.06,.09);MD.save()};
 const close=()=>{if(!U.g)return;U.g=null;if(P().st==='talk'&&!G.say)P().st='';if(U.yw!==undefined)G.cam.yaw=U.yw;U.cf=auto()?90:15};
 const bathStep=dt=>{const g=U.g,p=P(),H=MW.H(...W(T.BA));p.st='talk';p.vx=p.vz=0;p.f=Math.atan2(W(T.BA)[0]-p.x,W(T.BA)[1]-p.z);
  for(const q of g.out)q.t+=dt;g.out=g.out.filter(q=>q.t<2.4);if(g.end){g.et+=dt;if(auto()&&g.et>3.5)close();return}
  g.t+=dt;g.cc-=dt;if(g.ms&&(g.ms.t-=dt)<=0)g.ms=null;let hold=!!(G.held&&G.held('fire'));
  if(auto()){/* 自動：瞄準大家舒服範圍的中間 */let lo=28,hi=50;for(const c of g.in){lo=Math.max(lo,GU[c.i].lo);hi=Math.min(hi,GU[c.i].hi)}g.ae-=dt;const q=g.q[0],d=GU[q.i];const l2=g.in.length?lo:28,h2=g.in.length?hi:50,ov=Math.min(h2,d.hi)-Math.max(l2,d.lo);if(g.ae<=0){g.ae=1.3+R();if(slot()>=0){if(!g.in.length||ov>1.6)enter();else skip()}}const m=lo>hi?(lo+hi)/2:(lo+hi)/2;hold=g.in.length?g.w<m:g.w<(d.lo+d.hi)/2;if(g.w>m+2.5&&g.in.length&&R()<.05)cold()}
  g.hold=hold;g.fr+=((hold?1:.25)-g.fr)*Math.min(1,dt*4);let v=(hold?3.0:-1.15);if(g.wd>0){g.wd-=dt;v-=1.3}g.wt-=dt;if(g.wt<=0){g.wt=24+R()*10;g.wd=5;say('冷風從門縫鑽進來了，多加一點柴','#b8e0ff');bp(240,.6,'sine',.05)}
  let e=0,sl=1;for(const c of g.in){const d=GU[c.i];e+=d.e;if(d.sl)sl=.55;if(d.tk&&(g.tk-=dt)<=0){g.tk=5+R()*3;c.tw=1.2;g.w+=2.2;say('水突然變熱了。竹葉狸看著旁邊：「不是我。」','#ffe0a0');bp(600,.1,'square',.04)}}g.w=clamp(g.w+(v*sl+e)*dt,28,50);
  for(const c of g.in.slice()){const d=GU[c.i];c.t+=dt;if(c.tw>0)c.tw-=dt;if(c.t<.7)continue;if(inB(c)){c.h+=dt/d.t;c.a=Math.max(0,c.a-dt*.7);if(c.h>=1)leave(c,1)}else{const q=Math.max(d.lo-g.w,g.w-d.hi);c.a+=dt*(.55+Math.min(1.2,q*.22));c.h=Math.max(0,c.h-dt*.02);if(c.a>=4.2)leave(c,0)}}
  for(const c of g.q.slice()){c.p-=dt;if(c.p<=0){g.q.splice(g.q.indexOf(c),1);g.q.push(mk());say(GU[c.i].n+'等太久，去隔壁吃蛋了','#d8dce8')}}
  if(g.t>=g.T-10&&!g.wn){g.wn=1;G.say_('快要打烊了','#ffb070',19);bp(660,.5,'sine',.07)}if(g.t>=g.T)fin()};
 /* ================= 撒鹽撿竹蟶 ================= */
 const HP=T.HO.map(W),hoAt=()=>{let b=-1,e=2.6;HP.forEach((q,i)=>{const d=dist(q);if(d<e){e=d;b=i}});return b},
  salt=i=>{const h=U.ho[i];h.s=1;h.t=.9+R()*1.9;P().f=Math.atan2(HP[i][0]-P().x,HP[i][1]-P().z);bp(900,.06,'triangle',.04);bp(1200,.05,'triangle',.03,.05);tip('salt','等牠跳出來','鹽撒下去，竹蟶會以為漲潮了，自己跳出來。看到牠再按「拔！」，太早會把牠嚇回去')},
  pull=i=>{const h=U.ho[i];if(h.s===1){h.s=3;h.t=9;U.sk=0;num('太早了，牠縮回去了','#ffc8b0',1.1);bp(200,.16,'sine',.06);return}if(h.s!==2)return;h.s=3;h.t=11;U.sk++;C.cb=Math.max(C.cb,U.sk);const fun=R()<.16;U.gt={t:0,s:fun?pick(FN):pick(CL),fun,x:HP[i][0],z:HP[i][1]};if(!fun)C.cl++;S.gold+=Math.round(MD.mgold(lv())*(fun?2:1.2)*(1+Math.min(8,U.sk)*.12));G.xp(MD.mxp(S.lv)*.4);if(R()<.28)give(1);num(U.sk>1?'連續 '+U.sk+' 隻':'拔到了！','#fff0a0',1.2);bp(520+U.sk*40,.1,'triangle',.07);bp(780+U.sk*50,.14,'sine',.06,.06)};
 const holes=dt=>{for(const h of U.ho){if(!h.s)continue;h.t-=dt;if(h.t>0)continue;if(h.s===1){h.s=2;h.t=Math.max(.75,1.5-U.sk*.07);bp(1000,.07,'sine',.08)}else if(h.s===2){h.s=3;h.t=9;U.sk=0;num('牠把鹽吐在你腳上，回去了','#d8e8ff',1.05)}else h.s=0}if(U.gt&&(U.gt.t+=dt)>2.4)U.gt=null};
 /* ================= 魔物的脾氣 ================= */
 const slip=dt=>{for(const s of U.sp){s.t+=dt;if(s.t<.5)continue;const p=P();if(!U.sl&&!p.boat&&p.st!=='talk'&&!p.die&&!(p.air>0)&&hyp(s.x-p.x,s.z-p.z)<1.05){s.g=1;U.sl={t:.55,f:p.mv>.2?Math.atan2(p.vx||Math.sin(p.f),p.vz||Math.cos(p.f)):p.f,h:[]};num('滑——倒——','#ffd0e0',1.3);bp(900,.4,'sine',.06);continue}for(const m of G.mons)if(!m.dead&&!m.B&&m.k!=='wild'&&m.st!=='wait'&&(s.o!==m||s.t>4)&&hyp(s.x-m.x,s.z-m.z)<m.r+.7){s.g=1;m.stun=1.8;m.wind=0;G.num_(m.x,m.y+2.3,m.z,'滑倒了','#ffd0e0',1.15);G.hurtMon(m,.8,{nc:1,pet:1,im:1});bp(700,.25,'sine',.05);break}}U.sp=U.sp.filter(s=>!s.g&&s.t<14);
  if(U.sl){const s=U.sl,p=P();s.t-=dt;const q=MW.step(p.x,p.z,Math.sin(s.f)*13*dt,Math.cos(s.f)*13*dt,.4);p.x=q[0];p.z=q[1];for(const m of G.mons)if(!m.dead&&m.st!=='wait'&&!s.h.includes(m)&&hyp(m.x-p.x,m.z-p.z)<m.r+1.1){s.h.push(m);if(!m.B)m.stun=Math.max(m.stun||0,1);G.hurtMon(m,1.6,{nc:1,pet:1,im:1})}if(s.t<=0){if(s.h.length>1)num('一次滑倒 '+s.h.length+' 個','#fff0a0',1.2);U.sl=null}}};
 const LN=['「這塊泥是我的！」','「我先吐泡泡的！」','「你剛剛說什麼？」','「我媽媽說是我的！」','「你的鰭沒有我的高！」'];
 const mudT=(m,dt)=>{m.yt=(m.yt===undefined?1.5+R()*3:m.yt)-dt;if(m.yl){const q=m.ym;if(!q||q.dead||m.yt<=0){m.yl=0;m.yt=7+R()*5;return 0}m.f=Math.atan2(q.x-m.x,q.z-m.z);m.mv=0;m.wind=0;return 1}if(m.yt<=0){m.yt=2;if(m.st==='chase'&&!m.E){const q=G.mons.find(q=>q!==m&&q.k==='mudk'&&!q.dead&&!q.yl&&!q.E&&q.st==='chase'&&hyp(q.x-m.x,q.z-m.z)<8);if(q){for(const [a,b] of[[m,q],[q,m]]){a.yl=1;a.ym=b;a.yt=3.2;G.tele=G.tele.filter(t=>t.m!==a)}G.num_(m.x,m.y+2.3,m.z,pick(LN),'#ffe0b0',1.0);G.num_(q.x,q.y+2.9,q.z,pick(LN),'#b8e8ff',1.0);bp(300,.1,'square',.04);bp(360,.1,'square',.04,.14);return 1}}}return 0};
 /* ================= 澡大人 ================= */
 const cln=m=>{G.tele=G.tele.filter(t=>t.m!==m);m.wind=0;m.air=0;m.x0=undefined;m.st='chase'};
 const LZ=['「……水，還可以。」','「你要不要也下來？」','「哈……」（他忘了要打噴嚏）','「先洗過才能進來喔。」','「……今天星期幾？」','「左邊……沒事。」'];
 const near=m=>hyp(m.x-P().x,m.z-P().z)<m.r+3.4;
 const yank=()=>{const m=king();if(!m||!m.np||!near(m))return;m.arms--;chord([660,880],.12,.06,.05);if(m.arms>0){num('還有 '+m.arms+' 顆','#ffe06a',1.2);return}m.np=0;m.um=1;U.lost=(U.lost|0)+1;U.ut=8.5;cln(m);m.wd=R()*TAU;G.say_(pick(['「……我的柚子呢？」','「頭上……輕輕的。」','「誰有看到我的柚子？黃色的，圓的。」']),'#ffe06a',20);bp(260,.4,'sine',.07);G.sh=.4;give(1)};
 const kingStep=(m,dt)=>{if(m.st==='wait'||m.st==='rise'||m.dead){m.arms=1;m.np=m.st==='wait'?1:0;m.um=0;U.nt=6;U.lost=0;U.ls=4;return 0}
  const c=W(T.ARN);if(m.um){U.ut-=dt;m.wind=0;m.wt=(m.wt||0)-dt;if(m.wt<=0){m.wt=1+R();m.wd=Math.atan2(c[0]-m.x,c[1]-m.z)+(R()-.5)*(hyp(c[0]-m.x,c[1]-m.z)>8?.8:5)}m.f+=clamp(((m.wd-m.f+9.42)%TAU+TAU)%TAU-Math.PI,-4*dt,4*dt);const q=MW.step(m.x,m.z,Math.sin(m.f)*3.0*dt,Math.cos(m.f)*3.0*dt,1);m.x=q[0];m.z=q[1];m.y=MW.H(m.x,m.z);m.mv=.7;m.ph+=dt*7;if(U.ut<=0){m.um=0;m.arms=Math.min(3,1+U.lost);m.mv=0;U.nt=8+R()*2;U.say={s:m.arms>1?'「找到了。這次多放一'+(m.arms>2?'兩':'')+'顆，比較安心。」':'「找到了。」',t:3};cln(m);bp(392,.3,'sine',.06)}return 1}
  if(m.np){U.ut-=dt;m.mv=0;m.wind=0;if(auto()&&near(m)&&R()<dt*1.6)yank();if(m.np&&U.ut<=0){m.np=0;m.arms=Math.max(1,m.arms);U.nt=7+R()*2;U.say={s:'「……嗯？我沒有睡著。」',t:2.4}}return 1}
  U.nt-=dt;if(U.nt<=0&&m.st==='chase'){m.np=1;U.ut=6.5;cln(m);m.sg=0;U.say={s:'「呼……」（他打瞌睡了）',t:2.4};bp(196,.5,'sine',.06);tip('yuzu','他睡著了','靠過去按「拿走柚子」。頭上沒有柚子，他就會站起來找，那時候打他最痛');return 1}
  U.ls-=dt;if(U.ls<=0){U.ls=6+R()*4;U.say={s:pick(LZ),t:2.6}}m.wx=m.x;m.wz=m.z;return 0};
 /* ================= 接到遊戲上 ================= */
 Q.hit=(m,q,num_)=>{let k=o.hit(m,q,num_);if(!here())return k;if(m.bi===27)return k*(m.um?1.75:.34);if(m.yl)k*=1.5;if(m.fu)k*=1.6;if(!m.dead&&m.hp<m.mhp*.55&&!m.np){if(m.k==='ottr'){m.np=1;U.sp.push({x:m.x,z:m.z,t:0,o:m});G.num_(m.x,m.y+2.2,m.z,pick(['肥皂掉了！','「我的肥皂！」（不是你的）']),'#ffd0e0',1.15);bp(800,.15,'sine',.05);if(R()<.3)give(1)}else if(m.k==='towl'){m.np=1;m.fu=1;m.fut=2.6;m.stun=2.6;m.wind=0;G.tele=G.tele.filter(t=>t.m!==m);G.num_(m.x,m.y+2.2,m.z,pick(['他把自己摺好了','「……摺起來，你就看不到我」']),'#ffffff',1.1);bp(500,.12,'triangle',.05)}}return k};
 Q.mon=(m,dt)=>{if(!here()||m.dead)return o.mon(m,dt);if(m.bi===27){if(kingStep(m,dt))return 1;const r=o.mon(m,dt);if(m.wx!==undefined&&m.st!=='wait'&&m.st!=='rise'){/* 懶得走路，最多挪一點點 */const c=W(T.ARN),d=hyp(m.x-c[0],m.z-c[1]);if(d>9){m.x=lerp(m.x,c[0],.02);m.z=lerp(m.z,c[1],.02)}}return r}if(m.fu&&(m.fut-=dt)<=0)m.fu=0;if(m.k==='mudk'&&!(m.stun>0)&&mudT(m,dt))return 1;return o.mon(m,dt)};
 I.killed=m=>{op.killed(m);if(m.gone||m.bi!==27)return;U.say=null;give(6);U.up={x:m.x,z:m.z,f:m.f,t:0};G.say_('他慢慢坐回水裡','#ffe8b0',19);chord([392,494,587,784],.5,.06,.18)};
 I.canB=(c=>i=>i===27?MI.here===ID:c(i))(I.canB);
 I.lure=()=>{const m=king();if(m&&here()&&bossUp()){if(m.np)return{x:m.x,z:m.z,r:m.r+2.4};const p=P(),c=W(T.ARN);if(hyp(c[0]-p.x,c[1]-p.z)>17)return{x:c[0],z:c[1],r:9}}return op.lure()};
 I.plan=()=>{const p=P();if(here()&&!G.fight&&!G.boss){if(U.g)return{x:p.x,z:p.z,r:9,k:'ximw'};if(auto()&&U.cf<=0&&S.lv>=34){const w=W([BEG[0]+1.5,BEG[1]+2]);return{x:w[0],z:w[1],r:2.4,k:'ximb'}}}return op.plan()};
 Q.arrive=g=>g.k==='ximb'?(begin(),1):g.k==='ximw'?1:o.arrive(g);
 const ntAt=()=>T.NT.findIndex(q=>dist(W(q))<2.8),read=i=>{const f=!(C.kn>>i&1);C.kn|=1<<i;P().st='talk';G.say={w:-1,i:0,L:[TX[i]],t:0,n:'老闆娘的木牌　'+T.NT[i][2]};bp(330,.3,'sine',.05);bp(494,.4,'sine',.05,.14);if(f){S.amber+=1;MD.save()}};
 Q.act=()=>{if(!here())return o.act();const p=P();if(U.g)return null;const b=king();if(b&&b.np&&bossUp()&&near(b)&&p.st===''&&!p.die)return['拿走柚子',yank];
  if(!p.boat&&p.st===''&&!p.die){const i=hoAt();if(i>=0&&U.ho[i].s===2)return['拔！',()=>pull(i)];if(i>=0&&U.ho[i].s===1)return['拔！',()=>pull(i)];if(!G.fight&&!G.boss){if(dist(W(BEG))<3.6)return['顧澡堂',begin];const a=o.act();if(a)return a;const j=ntAt();if(j>=0)return[C.kn>>j&1?'再看一次':'看木牌',()=>read(j)];if(i>=0&&!U.ho[i].s)return['撒鹽',()=>salt(i)];return a}}return o.act()};
 {const b=Q.C.busy,s=Q.C.stop;Q.C.busy=()=>b()||!!U.g;Q.C.stop=()=>{s();if(U.g)close()}}
 let was=0,hp0=0,qt=0;
 Q.tick=(dt,now)=>{o.tick(dt,now);const h=here(),p=P(),hp=p.hp;
  /* 香香皂鑲在衣甲：被打到有機會滑開，那一下還給你（到哪裡都有效） */const e=S.inl&&S.inl[1];qt-=dt;if(e&&e.k==='xim'&&hp<hp0-1&&!p.die&&R()<[.14,.20,.28][e.l-1]){p.hp=hp0;qt=.5;num(pick(['滑開了','滑～','抓不到']),'#ffd0e0',1.1);bp(900,.12,'sine',.05)}U.hl=qt>0?1:0;
  if(h&&hp<hp0-1&&!(U.wr>-6)){if(G.mons.some(m=>m.k==='towl'&&!m.dead&&hyp(m.x-p.x,m.z-p.z)<4)){U.wr=1.5;num('誰關燈？','#ffffff',1.2)}}hp0=p.hp;
  if(!!h!==!!was){was=h;if(U.g)close();U.up=null;U.sp=[];U.sl=null;U.sk=0;U.wr=-9;U.cf=22}if(!h)return;U.cf-=dt;if(U.wr>-9)U.wr-=dt;holes(dt);slip(dt);if(U.say&&(U.say.t-=dt)<=0)U.say=null;
  if(U.g){if(p.die||p.boat)close();else{bathStep(dt);if(U.g){const w=W([T.BA[0]-3.4,T.BA[1]+2.2]),c=G.cam;c.x=w[0];c.z=w[1];c.yaw=-1.0;c.pi=.60;c.d=18.5}}}
  if(U.up){const a=U.up;a.t+=dt;if(a.t>2.8&&!a.s){a.s=1;G.bigT('水還是熱的','「三十年前，她說下次幫我刷。……我怕我一起來，她剛好來。」','#ffe8b0');chord([330,392,494,659],.5,.05,.16);if(!S.pets.some(q=>q.k==='yuzp')){S.pets.push({k:'yuzp',r:R()<.12?1:0,lv:Math.max(1,S.lv),xp:0,st:2});if(S.team.length>1)S.team.pop();S.team.push(S.pets.length-1);G.mkPets();(G.tq=G.tq||[]).push(['小柚子加入旅團','在他頭上坐了三十年，長腳了。牠說想去看看別人的頭'])}MD.save()}if(a.t>7)U.up=null}};
 Object.assign(U,{begin,close,fin,enter,skip,cold,inB,slot,salt,pull,hoAt,yank,near,read,ok});I.Z12=U;return U}
return{bind,GU,TX}})();
