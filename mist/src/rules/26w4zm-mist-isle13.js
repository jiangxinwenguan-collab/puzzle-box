/* ===== 晨霧旅團（五之七，十二續）：龜背島的規則 MI13（不畫畫面，畫面在 26w4zn）=====
   大烏龜走了三十年還沒走到終點，每三個小時走到另一座城旁邊，經過的時候才爬得上去。魔物、王、買賣都跟著玩家的等級。
   疊疊龜：烏龜在上面左右晃，按「放」就掉下來疊上去。塔會搖，疊歪會越搖越大；疊得剛剛好會連續加分。沒疊到的會自己走掉，走掉三隻就結束。左邊「穩住」讓塔停一下。
   龜殼百貨：六個攤子，每次遇到賣的都不一樣，每樣只有一個。
   魔物：犰狳捲成球會撞到自己人、樹懶很慢才發現自己被打、獾會收過路費（打倒他加倍還你）。
   兔飛飛：跑起來打不到。站到跑道旁邊，他衝過來的時候按「伸腳」；讓他跑完三圈他會得意到睡著。
   對外狀態都在 U，26w4zn 只讀不改。存檔在 S.isl.tu：n 疊過幾次、bt 最高幾隻、pf 最多連續幾次剛剛好、kn 看過的路牌、ms 領過的里程碑、wp 這次從哪裡上來、vs 最後一次上來的時段、bs [時段, 買走了哪幾攤]、jk 聽過幾個冷笑話、eg 買蛋的時段。 */
const MI13=(()=>{const {TAU,lerp}=MG,hyp=Math.hypot,R=Math.random,pick=a=>a[R()*a.length|0],clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const RN=(d,n)=>{let h=(d*2654435761+n*40503)>>>0;h=Math.imul(h^h>>>15,2246822519)>>>0;return((h^h>>>13)>>>0)/4294967296};
/* 烏龜會經過的地方（空地是 tools/test/isle13/spots.js 量出來的）；f 要先去過哪一國 */
const PORT=[{on:1,o:'Q',ti:5,n:'竹音村',p:[-880,2040.6],f:5},{on:1,o:'Q',ti:2,n:'石屏關',p:[-476,1679.5],f:5},{on:2,o:'C',ti:1,n:'千馬集',p:[430,8169.6],f:6},{on:3,o:'J',ti:2,n:'銅鈴驛鎮',p:[-770,14165.4],f:7},{on:4,o:'X',ti:3,n:'磨坊丘鎮',p:[-530,22075.4],f:8},{on:5,o:'F',ti:3,n:'冰橋鎮',p:[-650,29165.4],f:9},{on:6,o:'Y',ti:4,n:'樹頂村',p:[430,35514],f:10}];
/* 疊疊龜：k 顏色、s 大小、w 接得到的寬度、a 牠說的話 */
const TU=[{k:'turt',n:'普通的龜',s:1.5},{k:'tuA',n:'怕高的龜',s:1.5},{k:'tuB',n:'大隻的龜',s:1.95},{k:'tuC',n:'小隻的龜',s:1.15},{k:'tuD',n:'很有自信的龜',s:1.5}];
const HI={3:'「下面的，你還好嗎？」「……還好。」',6:'比你高了',10:'最上面那隻說：「我看到尾巴了。」是大烏龜的',14:'有一隻鳥停下來問路',18:'最下面那隻問：「我什麼時候可以走？」',22:'雲說：「借過。」',27:'「上面有點冷。」「那你蓋殼啊。」',32:'最上面那隻說：「我看到終點了！」',34:'牠說，看錯了，是鳥',40:'月亮往旁邊讓了一點',50:'最下面那隻睡著了。大家都不敢講話'};
const MS=['「……我想起來我有事。」','「上面的風景我看過了。」','「我只是路過。」','「你們疊，我走走。」'];
const SG=['「終點往這邊！你慢慢來，我先去等你。\n——兔」','「我在這棵樹下睡一下。五分鐘就好。\n——兔」','「我睡過頭了。」\n（日期是三十年前。）','「我追到了。他在前面，還在走。\n我不好意思叫他。」','「他走一步，會停一下，往後面看。\n他好像在等我。\n可是我不敢走到他前面。我怕我又睡著。」'];
const JK=['「為什麼烏龜不搶劫？因為跑不掉。」','「石頭最怕什麼？布。」','「我以前是一座山，後來減肥。」','「有一隻蝸牛被烏龜撞了，他說：太快了，我沒看清楚。」','「我朋友也是石頭。我們感情很硬。」','「你知道我為什麼不走嗎？因為我是石頭。」','「哪一種烏龜最香？滷……我不說了，這裡是烏龜的背。」','「我講完了。」\n（它沒有講完，它在等你轉身。）','「我剛剛那個笑話，你三天後會懂。」','「沒有了。真的沒有了。……騙你的，也是真的沒有了。」'];
const NW=['「本報訊：昨天的今天，就是前天的明天。」','「本報訊：大烏龜轉了一個彎。過程持續到下個月。」','「尋物：有人在尾巴附近掉了一座涼亭。」','「天氣：昨天很晴。請大家把昨天的衣服拿出來曬。」','「體育：賽跑場第三十年，目前烏龜領先。」'];
const GOOD=[{n:'不知道是什麼的蛋',d:'「我也不知道。它會動。下次遇到我們，它應該就好了。」',c:70},{n:'昨天的報紙',d:'「今天的還沒到。我們走得比較慢。」',c:14},{n:'會講冷笑話的石頭',d:'「它話很多，所以便宜賣。不退貨。」',c:6},{n:'福袋',d:'「裡面是什麼？我也很想知道。」',c:45},{n:'別人訂的藥水，三瓶',d:'「他說馬上來拿。那是去年。」',c:26},{n:'只試穿過一次的裝備',d:'「尺寸不合。是烏龜試穿的。」',c:130},{n:'一桶礦石',d:'「其中一顆是饅頭，我找不到是哪一顆。」',c:60},{n:'一大捆草藥',d:'「有一朵花是從隔壁攤偷摘的，不要講。」',c:48},{n:'沒寄出去的包裹',d:'「地址寫『很遠』。我們就先放著。」',c:80},{n:'一疊龜甲片',d:'「不痛，牠們自己換下來的，跟剪指甲一樣。」',c:62},{n:'慢半拍的時鐘',d:'「它現在還在昨天。裡面卡了兩顆亮亮的東西。」',c:90},{n:'跑得快藥水',d:'「喝了會跑很快。副作用是停不下來，大概兩分鐘。」',c:30}];
let U=null;
function bind(G,Q){const S=G.S,P=()=>G.P,L=MI.L,ID=L.findIndex(q=>q.k==='tur'),T=MI.X.tur,I=Q.I,o={};for(const k of['tick','act','mon','hit','arrive','pace'])o[k]=Q[k];const op={plan:I.plan,lure:I.lure,killed:I.killed},E=S.isl;
 E.tu=Object.assign({n:0,bt:0,pf:0,kn:0,ms:0,wp:0,vs:0,bs:null,jk:0,eg:0},E.tu);const C=E.tu;
 U={E,T,ID,C,TU,GOOD,fs:0,g:null,sh:null,rn:null,say:null,up:null,cf:30,q:[],ft:0,gh:null};
 const slot=()=>U.fs||Math.floor(Date.now()/108e5),cur=()=>{/* fp：試玩頁指定第一次在哪裡，上島就清掉 */if(C.fp)return PORT[C.fp-1];const D=PORT.filter(q=>S.found[q.f]);return D.length&&S.lv>=24?D[RN(slot(),7)*D.length|0]:null},here=()=>MW.on&&MI.here===ID,port=()=>here()?PORT[C.wp]||PORT[0]:cur();
 const W=p=>[L[ID].x+p[0],L[ID].z+p[1]],bp=(f,l=.14,t='triangle',v=.06,d=0)=>beep(f,l,t,v,d),chord=(a,l=.4,v=.05,g=.1)=>a.forEach((f,i)=>bp(f,l,'sine',v,i*g)),tip=(k,a,b)=>{if(!S.tip[k]){S.tip[k]=1;(G.tq=G.tq||[]).push([a,b])}},auto=()=>S.auto&&!(P().man>0),
  king=()=>G.boss&&G.boss.bi===28&&!G.boss.dead?G.boss:null,bossUp=()=>{const m=king();return m&&m.st!=='wait'&&m.st!=='rise'},lv=()=>MD.wl(clamp(S.lv,24,82)),give=c=>{S.fm.tur=(S.fm.tur|0)+c;G.num_(P().x,P().y+3.1,P().z,'龜甲片 +'+c,'#d8f0a8',.95)},num=(s,c='#ffffff',k=1.2)=>G.num_(P().x,P().y+2.5,P().z,s,c,k),dist=q=>hyp(q[0]-P().x,q[1]-P().z);
 Object.assign(U,{here,king,bossUp,W,slot,cur,port,signs:()=>SG.filter((_,i)=>C.kn>>i&1).length});
 const G_=f=>({get:f,enumerable:true});I.st[ID]=Object.defineProperties({b:'大烏龜尾巴垂下來的繩梯',c:'#c8e890'},{on:G_(()=>(port()||{on:-9}).on),o:G_(()=>(port()||PORT[0]).o),ti:G_(()=>(port()||PORT[0]).ti),n:G_(()=>(port()||PORT[0]).n),p:G_(()=>(port()||PORT[0]).p),lv:G_(()=>[Math.max(24,S.lv-1),Math.max(24,S.lv)+2])});
 /* ================= 疊疊龜 ================= */
 const HT=.50,mk=n=>{const r=R();return{i:n<2?0:r<.42?0:r<.60?1:r<.74?2:r<.88?3:4}};
 const begin=()=>{if(U.g||!here())return;MUI.close(G);const w=W([T.STK[0],T.STK[1]+3.6]),p=P();U.yw=G.cam.yaw;p.x=w[0]-2.6;p.z=w[1];p.y=MW.H(p.x,p.z);p.f=Math.PI;p.vx=p.vz=0;U.g={t:0,L:[{i:2,x:0}],y:TU[2].s*HT,n:0,ox:0,ph:0,c:mk(0),life:3,cb:0,mc:0,st:2,hd:0,dr:null,gone:[],lean:0,ms:null,ae:.9,cy:0,wb:0};G.mons=[];G.tele=[];G.shots=[];G.fight=false;G.goal=G.path=G.mark=null;G.packs.forEach(q=>{q.on=0;q.used=0});chord([330,392,494],.2,.06,.07);G.bigT('疊疊龜','晃到正上方的時候按「放」。疊得越正，塔越不會搖','#d8f0a8');tip('stk1','疊疊龜','最下面那隻很穩，不用擔心牠。左邊的「穩住」可以讓塔停一下，連續三次剛剛好會多一次')};
 const sp=()=>{const g=U.g;return(1.55+Math.min(2.4,g.n*.05))*(g.hd>0?.45:1)*(g.c.i===4?1.18:1)},hx=(g,ph=g.ph)=>{/* 懶得一直晃：高了以後有的會在邊邊停一下 */const u=Math.sin(ph);return 2.5*(g.n>11&&g.c.i===1?Math.sign(u)*Math.pow(Math.abs(u),.55):u)},
  amp=()=>{const g=U.g;return g.hd>0?0:Math.min(.115,.0045*Math.max(0,g.n-2)+Math.abs(g.ox)*.02+g.wb)},lean=t=>amp()*Math.sin(t*1.25),topx=t=>U.g.ox+lean(t)*U.g.y;
 const DT=.26,drop=()=>{const g=U.g;if(!g||g.end||g.dr||g.nx>0)return;g.dr={t:0,x:hx(g)};bp(420,.08,'sine',.05)};
 const say=(s,c='#fff6e4')=>{U.g.ms={s,c,t:3}};
 const land=()=>{const g=U.g,d=TU[g.c.i],tx=topx(g.t),dx=g.dr.x-tx,b=TU[g.L[g.L.length-1].i],tol=.36*(d.s+b.s)*.62;g.dr=null;if(Math.abs(dx)<=tol){const pf=Math.abs(dx)<.17;g.n++;if(pf){g.cb++;g.mc=Math.max(g.mc,g.cb);g.ox*=.55;g.wb=Math.max(0,g.wb-.012);g.pt=.5;chord([523+g.cb*26,784+g.cb*39],.14,.06,.04);num(g.cb>1?'剛剛好 ×'+g.cb:'剛剛好','#ffe06a',1.15);if(g.cb%3===0&&g.st<3){g.st++;say('連續三次剛剛好，多一次「穩住」','#c8ffd8')}}else{g.cb=0;g.ox+=dx*.72;g.wb=Math.min(.05,g.wb+Math.abs(dx)*.010);bp(200,.12,'triangle',.07)}g.L.push({i:g.c.i,x:g.ox});g.y+=d.s*HT;if(HI[g.n])say(HI[g.n]);if(Math.abs(g.ox)>2.1){g.c=mk(g.n);topple('歪太多了……');return}g.sc=.18}else{g.life--;g.cb=0;g.wb=Math.min(.06,g.wb+.012);g.gone.push({i:g.c.i,x:tx+dx,y:g.y,t:0,s:Math.sign(dx)||1});say(d.n+'走掉了。'+pick(MS),'#ffd0b8');bp(150,.3,'sine',.07);if(g.life<=0){g.c=mk(g.n);topple('大家都走了');return}}g.c=mk(g.n);g.nx=.22;g.ph=(R()<.5?0:Math.PI)+(-.5+R())*.6};
 const topple=s=>{const g=U.g;if(g.end)return;g.end=1;g.et=0;g.why=s;g.la=lean(g.t);G.sh=.6;[392,349,311,262,196].forEach((f,i)=>bp(f,.16,'triangle',.06,i*.09));C.n++;const n=g.n,nw=n>C.bt;if(nw)C.bt=n;C.pf=Math.max(C.pf,g.mc);const v=Math.round(MD.mgold(lv())*Math.min(110,n*1.7+g.mc*1.5));S.gold+=v;const f=Math.ceil(n/4);if(n)S.fm.tur=(S.fm.tur|0)+f;let am=0;[8,15,25,40].forEach((q,i)=>{if(n>=q&&!(C.ms>>i&1)){C.ms|=1<<i;am+=[2,3,5,12][i]}});S.amber+=am;G.xp(MD.mxp(S.lv)*(1.5+n*.8));g.r={v,n,f:n?f:0,am,nw};MD.save()};
 const steady=()=>{const g=U.g;if(!g||g.end||g.st<1||g.hd>0)return;g.st--;g.hd=3.2;say('大家吸了一口氣');bp(330,.4,'sine',.05)};
 const close=()=>{if(!U.g)return;U.g=null;if(P().st==='talk'&&!G.say)P().st='';if(U.yw!==undefined)G.cam.yaw=U.yw;G.cam.y=P().y;U.cf=auto()?90:15};
 const stkStep=dt=>{const g=U.g,p=P();p.st='talk';p.vx=p.vz=0;p.f=Math.PI-.5;for(const q of g.gone)q.t+=dt;g.gone=g.gone.filter(q=>q.t<4);if(g.ms&&(g.ms.t-=dt)<=0)g.ms=null;if(g.pt>0)g.pt-=dt;if(g.sc>0)g.sc-=dt;if(g.end){g.et+=dt;if(auto()&&g.et>4)close();return}g.t+=dt;if(g.hd>0)g.hd-=dt;
  if(g.dr){g.dr.t+=dt;if(g.dr.t>=DT)land();return}if(g.nx>0){g.nx-=dt;return}g.ph+=sp()*dt;
  if(auto()){g.ae-=dt;if(g.n>13&&g.st>0&&amp()>.075&&!(g.hd>0))steady();if(g.ae<=0&&Math.abs(hx(g)-topx(g.t+DT))<.10+(g.er||0)){g.ae=.35;g.er=R()<.25?R()*(.75+g.n*.03):R()*(.2+g.n*.008);drop()}}};
 /* ================= 龜殼百貨 ================= */
 const shop=()=>{const s=slot(),a=GOOD.map((_,i)=>[RN(s,i+30),i]).sort((x,y)=>x[0]-y[0]).slice(0,6).map(q=>q[1]);if(!C.bs||C.bs[0]!==s)C.bs=[s,0];return a},SP=T.SHP.map(q=>W([q[0]+Math.sin(q[2])*1.5,q[1]+Math.cos(q[2])*1.5])),
  price=i=>Math.max(50,Math.round(GOOD[i].c*MD.mgold(lv())/50)*50),shAt=()=>{let b=-1,e=2.3;SP.forEach((q,i)=>{const d=dist(q);if(d<e){e=d;b=i}});return b},sold=k=>{shop();return C.bs[1]>>k&1};
 const look=k=>{P().st='talk';U.sh={k,i:shop()[k],t:0,ph:sold(k)?'no':'ask',s:sold(k)?'「賣完了。這隻烏龜走到下一座城，就會有新的。」':''};bp(440,.08)},shut=()=>{U.sh=null;if(!G.say)P().st=''};
 const buy=()=>{const d=U.sh;if(!d||d.ph!=='ask')return;const i=d.i,c=price(i);if(S.gold<c){d.ph='no';d.s='「錢不夠。沒關係，我們走得很慢，你還追得上。」';bp(200,.14,'sine',.06);return}S.gold-=c;C.bs[1]|=1<<d.k;d.ph='got';const g=MD.mgold(lv());let s='';
  if(i===0){C.eg=slot();s='蛋在你的背包裡動了一下。\n下次再遇到大烏龜，就知道是什麼了。'}else if(i===1){G.xp(MD.mxp(S.lv)*14);s=pick(NW)+'\n長知識了，經驗增加'}else if(i===2){s=JK[C.jk%JK.length];C.jk++}else if(i===3){const v=Math.round(g*GOOD[3].c*(R()<.12?4:.3+R()*1.5));S.gold+=v;s=v>c?'裡面是曦幣 '+v+'！\n「……我可以買回來嗎？」':'裡面是曦幣 '+v+'。\n「福氣是看不見的。」'}else if(i===4){S.pot=Math.max(S.pot|0,Math.min(Q.J&&Q.J.pm?Q.J.pm():9,(S.pot|0)+3));s='藥水收好了。\n（有一瓶貼著「不要給別人」。）'}else if(i===5){G.drop_(MD.roll(lv()+1,8,1.9),P().x+.8,P().z+.8);s='衣服放在地上了。\n殼的地方有點鬆。'}else if(i===6){S.ore+=45;s='礦石 +45。\n饅頭也在裡面，還是熱的。'}else if(i===7){S.herb+=32;s='草藥 +32。\n隔壁攤一直看著你。'}else if(i===8){const K=Object.keys(MIS.FM).filter(k=>k!=='tur'),k=pick(K);S.fm[k]=(S.fm[k]|0)+6;s='你打開來：'+MIS.FM[k].n+' ×6。\n附了一張卡片：「希望你還住在那裡。」'}else if(i===9){give(6);s='龜甲片 +6。\n有一片上面刻著「我換過了」。'}else if(i===10){S.amber+=2;s='霧珀 +2。\n時鐘走了一下，變成今天早上。'}else{U.ft=120;s='你的腳開始自己動了。\n「往前跑就對了！往前！」'}
  d.s=s;chord([523,659,784],.16,.06,.06);MD.save()};
 const hatch=()=>{if(!C.eg||C.eg===slot())return;const r=R();if(r<.25){C.eg=slot();G.bigT('蛋裂開了','裡面是另一顆蛋。','#fff0c0')}else{C.eg=0;const has=S.pets.some(q=>q.k==='turt');if(!has||r<.6){S.pets.push({k:'turt',r:R()<.15?1:0,lv:Math.max(1,S.lv-1),xp:0,st:2});G.bigT('蛋孵出來了！','是一隻小陸龜。牠看著你，慢慢地眨了一下眼睛','#d8f0a8')}else{S.amber+=5;G.bigT('蛋孵出來了！','裡面是五顆霧珀。蛋殼上寫著「驚喜」','#ffe0a0')}}chord([392,523,659,784],.3,.06,.12);MD.save()};
 /* ================= 魔物的脾氣 ================= */
 const later=(t,m,s,c)=>U.q.push({t,x:m.x,y:m.y+2.4,z:m.z,s,c});
 const armaT=(m,dt)=>{const d=m.st==='dash';if(d){for(const q of G.mons)if(q!==m&&!q.dead&&!q.B&&q.st!=='wait'&&!(m.rh||(m.rh=[])).includes(q)&&hyp(q.x-m.x,q.z-m.z)<q.r+m.r+.5){m.rh.push(q);q.stun=Math.max(q.stun||0,1.2);G.hurtMon(q,1.5,{nc:1,pet:1,im:1});G.num_(q.x,q.y+2.2,q.z,pick(['「看路！」','撞到了！']),'#ffe0b0',1.05);bp(260,.1,'square',.05)}m.dd=1}else if(m.dd){m.dd=0;m.rh=null;m.stun=1.5;G.num_(m.x,m.y+2.1,m.z,'轉太多圈了','#e8d8c0',1.0)}};
 /* ================= 兔飛飛 ================= */
 const RR=13,cln=m=>{G.tele=G.tele.filter(t=>t.m!==m);m.wind=0;m.air=0;m.x0=undefined;m.st='chase'},ctr=()=>W(T.ARN),pa=()=>{const c=ctr();return[Math.atan2(P().x-c[0],P().z-c[1]),dist(c)]},wr=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
 const fell=(m,s)=>{U.rn=null;m.rl=0;m.um=1;m.arms=0;U.ut=6.5;m.sg=0;G.sh=.6;G.say_(s,'#ffe06a',20);G.ring_(m.x,m.z,4,'#ffe0a0',.5);bp(500,.12,'square',.06);bp(300,.2,'square',.06,.1);bp(130,.3,'sine',.09,.22);U.fl=(U.fl|0)+1};
 const gap=()=>{const r=U.rn;if(!r||r.t<.9)return 9;const [a]=pa();return wr(a-r.a)*RR};/* 還有幾公尺跑到你面前 */
 const nearT=()=>{const [,d]=pa();return Math.abs(d-RR)<3.6};
 const trip=()=>{const m=king(),r=U.rn;if(!m||!r||r.tc>0)return;const g=gap();if(nearT()&&g>-1.2&&g<r.w*RR*.42+1.2){r.go=.12;P().at=null;num('伸！','#ffe06a',1.2)}else{r.tc=.7;num(g>0&&g<14?'太早了':'他還沒到','#ffc8b0',1.05);bp(240,.1,'sine',.05)}};
 const kingStep=(m,dt)=>{const p=P(),c=ctr();if(m.st==='wait'||m.st==='rise'||m.dead){U.rn=null;U.rt=6;m.rl=0;m.um=0;m.np=0;U.fl=0;U.ls=3;return 0}
  if(m.um||m.np){U.ut-=dt;m.mv=0;m.wind=0;if(U.ut<=0){U.say={s:m.um?pick(['「我沒有跌倒。我在看地板。」','「是這條路自己高起來的。」']):'「我沒有睡著！……現在第幾圈？」',t:2.6};m.um=0;m.np=0;U.rt=8+R()*2;cln(m)}return 1}
  const r=U.rn;if(r){r.t+=dt;r.tc-=dt;m.wind=0;m.rl=1;if(r.t<.9){/* 先跑到起跑線 */const x=c[0]+Math.sin(r.a)*RR,z=c[1]+Math.cos(r.a)*RR,k=1-Math.exp(-dt*9);m.x=lerp(m.x,x,k);m.z=lerp(m.z,z,k);m.f=r.a+Math.PI/2;m.ph+=dt*12;m.y=MW.H(m.x,m.z);return 1}
   if(r.go!==undefined&&(r.go-=dt)<=0){fell(m,pick(['絆倒了！「是誰的腳！」','「啊——」他滾了三圈','跌倒了。號碼布蓋在臉上']));return 1}
   r.a+=r.w*dt;r.L+=r.w*dt;m.x=c[0]+Math.sin(r.a)*RR;m.z=c[1]+Math.cos(r.a)*RR;m.y=MW.H(m.x,m.z);m.f=r.a+Math.PI/2;m.mv=1;m.ph+=dt*22;const d=hyp(m.x-p.x,m.z-p.z);if(d<1.7&&!(p.inv>0)&&!p.die&&!(r.hc>0)&&r.go===undefined){r.hc=1.2;const M=G.ST().hp;p.hp=Math.max(M*.05,p.hp-M*.11);p.hurt=.3;G.sh=.4;num('「借過！」','#ffb0a0',1.15);bp(180,.15,'square',.07)}r.hc=(r.hc||0)-dt;
   if(auto()&&r.tc<=0&&nearT()&&r.go===undefined){const g=gap();if(g>0&&g<r.w*RR*.3&&R()<dt*3.2)trip()}
   const lp=Math.floor(r.L/TAU);if(lp>r.lp){r.lp=lp;if(lp<3){U.say={s:lp===1?'「一圈！」':'「兩圈！你看得到我嗎？」',t:1.6};bp(660+lp*110,.1,'square',.05)}}if(r.L>=TAU*3){U.rn=null;m.rl=0;m.np=1;U.ut=4.2;U.say={s:'「第一名！……贏太多了，先睡五分鐘。」',t:3.4};chord([523,523,659],.14,.06,.1)}return 1}
  U.rt-=dt;if(U.rt<=0&&m.st==='chase'&&!p.die){cln(m);const [a]=pa();U.rn={a:wr(a+1.6),t:0,L:0,lp:0,w:1.12+Math.min(.35,(U.fl|0)*.07),tc:0};U.say={s:'「預備——我先跑了！」',t:1.8};bp(880,.1,'square',.06);bp(880,.1,'square',.06,.2);bp(1320,.3,'square',.06,.4);tip('race','他開始跑了，打不到','站到跑道旁邊，他衝到你面前的時候按「伸腳」。站在跑道正中間會被撞');return 1}
  U.ls-=dt;if(U.ls<=0){U.ls=7+R()*4;U.say={s:pick(['「我有熱身三十年。」','「比賽還沒結束！他還沒到！」','「你有沒有看到一隻烏龜？很慢的。」','「我這次不會睡著。這次真的不會。」']),t:2.4}}return 0};
 /* ================= 接到遊戲上 ================= */
 Q.pace=()=>o.pace()*(U.ft>0?1.4:1);
 Q.hit=(m,q,num_)=>{let k=o.hit(m,q,num_);if(!here())return k;if(m.bi===28)return k*(m.um?1.75:m.np?1.45:U.rn?.1:.72);if(m.k==='slth'){if(m.wind>0)k*=1.45;if(!(m.sq>G.t)){m.sq=G.t+3;later(1.7,m,pick(['「……痛。」','「剛剛是不是有人打我？」','「……你好。」']),'#e8e0c8')}}return k};
 Q.mon=(m,dt)=>{if(!here()||m.dead)return o.mon(m,dt);if(m.bi===28&&kingStep(m,dt))return 1;if(m.k==='arma'&&!m.B)armaT(m,dt);return o.mon(m,dt)};
 I.killed=m=>{op.killed(m);if(!here()||m.gone)return;if(m.k==='slth')later(1.6,m,'（他現在才倒下來）','#e8e0c8');if(m.k==='badg'&&m.tl){const v=m.tl*2;S.gold+=v;num('過路費加倍退還 +'+v,'#ffe06a',1.15);m.tl=0}if(m.bi!==28)return;U.say=null;U.rn=null;give(6);U.up={x:m.x,z:m.z,t:0};G.say_('他坐下來，喘了一口三十年的氣','#ffe8b0',19);chord([392,494,587,784],.5,.06,.18)};
 I.canB=(c=>i=>i===28?MI.here===ID:c(i))(I.canB);
 I.lure=()=>{const m=king();if(m&&here()&&bossUp()){const c=ctr(),[a,d]=pa();if(U.rn){if(Math.abs(d-10.2)>.9)return{x:c[0]+Math.sin(a)*10.2,z:c[1]+Math.cos(a)*10.2,r:.5};return{x:P().x,z:P().z,r:3}}if(d>18)return{x:c[0],z:c[1],r:9}}return op.lure()};
 I.plan=()=>{const p=P();if(here()&&!G.fight&&!G.boss){if(U.g||U.sh)return{x:p.x,z:p.z,r:9,k:'turw'};if(auto()&&U.cf<=0){const w=W([T.STK[0],T.STK[1]+4]);return{x:w[0],z:w[1],r:2.2,k:'turb'}}}return op.plan()};
 Q.arrive=g=>g.k==='turb'?(begin(),1):g.k==='turw'?1:o.arrive(g);
 const sgAt=()=>T.SG.findIndex(q=>dist(W(q))<2.8),read=i=>{const f=!(C.kn>>i&1);C.kn|=1<<i;P().st='talk';G.say={w:-1,i:0,L:[SG[i]],t:0,n:'舊路牌　'+T.SG[i][2]};bp(392,.3,'sine',.05);bp(523,.4,'sine',.05,.14);if(f){S.amber+=1;MD.save()}};
 /* 跟大烏龜說話：牠回答的永遠是上一題 */const TK=[['你問：「你要去哪裡？」','「……早。」'],['你問：「背上那麼多人，重不重？」','「……終點。」'],['你問：「你有吃早餐嗎？」','「……不重。有人在上面，比較不無聊。」'],['你說：「你走得很快欸。」','「……吃了。昨天的。」'],['你問：「你知道兔子還在睡嗎？」','「……謝謝。這是我的全力。」'],['你說：「那我先走囉。」','「……知道。所以我走慢一點，等他。」'],['你又說了一次：「早安。」','「……好。路上小心。」']],
  talk=()=>{const i=(C.tk||0)%TK.length;C.tk=(C.tk||0)+1;U.tk={t:0,q:TK[i][0],a:TK[i][1]};bp(330,.2,'sine',.05)};
 Q.act=()=>{if(!here())return o.act();const p=P();if(U.g||U.sh)return null;if(U.rn&&king()&&!p.die&&nearT()&&U.rn.t>.9)return['伸腳',trip];if(!G.fight&&!G.boss&&!p.boat&&p.st===''&&!p.die){if(dist(W(T.STK))<5.2)return['疊疊龜',begin];const k=shAt();if(k>=0)return['看看',()=>look(k)];const a=o.act();if(a)return a;if(dist(W([0,-106]))<13&&!U.tk)return['跟牠說話',talk];const i=sgAt();if(i>=0)return[C.kn>>i&1?'再看一次':'看路牌',()=>read(i)];return a}return o.act()};
 {const b=Q.C.busy,s=Q.C.stop;Q.C.busy=()=>b()||!!U.g||!!U.sh;Q.C.stop=()=>{s();if(U.g)close();if(U.sh)shut()}}
 let was=0,hp0=0,bt=0;
 Q.tick=(dt,now)=>{const h0=here();if(!h0){const q=cur();if(q)C.wp=PORT.indexOf(q)}o.tick(dt,now);const h=here(),p=P(),hp=p.hp;if(U.ft>0)U.ft-=dt;if(U.tk){const a=U.tk.t;U.tk.t+=dt;if(a<5&&U.tk.t>=5)bp(82,1.1,'sine',.09);if(U.tk.t>10||!h)U.tk=null}
  /* 龜甲片鑲在衣甲：站著不動被打，少痛一點（到哪裡都有效） */const e=S.inl&&S.inl[1];if((p.mv||0)<.15)bt+=dt;else bt=0;U.gd=e&&e.k==='tur'&&bt>.5?1:0;if(U.gd&&hp<hp0-1&&!p.die)p.hp=Math.min(hp0,hp+(hp0-hp)*[.22,.32,.44][e.l-1]);
  if(h&&hp<hp0-1&&!(U.tl>0)){const m=G.mons.find(m=>m.k==='badg'&&!m.dead&&hyp(m.x-p.x,m.z-p.z)<4.2);if(m){const v=Math.min(S.gold,Math.round(MD.mgold(lv())*2.5));if(v>0){S.gold-=v;m.tl=(m.tl||0)+v;U.tl=5;num('過路費 -'+v,'#ffb0a0',1.1);bp(900,.06,'square',.04);bp(700,.08,'square',.04,.07)}}}if(U.tl>0)U.tl-=dt;hp0=p.hp;
  if(!!h!==!!was){was=h;if(U.g)close();U.sh=null;U.up=null;U.rn=null;U.q=[];U.cf=24;if(h){C.fp=0;C.vs=slot();hatch();shop()}}if(!h)return;U.cf-=dt;for(const q of U.q)if((q.t-=dt)<=0)G.num_(q.x,q.y,q.z,q.s,q.c,1.0);U.q=U.q.filter(q=>q.t>0);if(U.say&&(U.say.t-=dt)<=0)U.say=null;if(!king())U.rn=null;
  if(U.sh){U.sh.t+=dt;p.st='talk';p.vx=p.vz=0;if(p.die||p.boat)shut()}
  if(U.g){if(p.die||p.boat)close();else{stkStep(dt);const g=U.g;if(g){const w=W(T.STK),c=G.cam,ty=g.end?Math.max(0,g.y*Math.max(0,1-g.et*.8)):g.y;g.cy+=(ty-g.cy)*(1-Math.exp(-dt*4));c.x=w[0];c.z=w[1];c.yaw=0;c.pi=.16;c.d=9.6+Math.min(3,g.cy*.12);c.y=MW.H(...w)+g.cy-.4}}}
  if(U.up){const a=U.up;a.t+=dt;if(a.t>2.8&&!a.s){a.s=1;G.bigT('大烏龜停下來了','三十年來第一次。牠把頭轉過來，看著兔子','#ffe8b0');chord([330,392,494,659],.5,.05,.16);if(!S.pets.some(q=>q.k==='harp')){S.pets.push({k:'harp',r:R()<.12?1:0,lv:Math.max(1,S.lv),xp:0,st:2});if(S.team.length>1)S.team.pop();S.team.push(S.pets.length-1);G.mkPets();(G.tq=G.tq||[]).push(['小飛毛腿加入旅團','兔飛飛的姪子。牠說牠有設鬧鐘'])}MD.save()}if(a.t>7)U.up=null}};
 Object.assign(U,{begin,close,drop,land,steady,topple,hx,topx,lean,amp,HT,DT,look,shut,buy,shop,sold,price,shAt,SP,trip,gap,nearT,RR,read,SGT:SG});I.Z13=U;return U}
return{bind,PORT,TU,GOOD,SG}})();
