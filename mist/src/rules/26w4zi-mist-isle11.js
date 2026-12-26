/* ===== 晨霧旅團（五之七，十續）：千帆礁的規則 MI11（不畫畫面，畫面在 26w4zj）=====
   以物易物：島上不收錢。跟九九領一顆鈕扣，每艘船都掛出「要什麼」，拿對東西去換，一路換上去，最好換到一艘船。
     換的時候可以直接換，也可以講價（誇他、裝可憐、激他）。每個船家吃的那一套是固定的，講對了一次跳兩級；試過就會記在本子上。
     起風的時候要按「抓緊」，不然手上的東西會飛出去，掉進海裡就只剩差一級的。
   陣風：島上每隔一陣子吹一次。順風打更痛，逆風比較輕；被風吹著打的魔物會滑走，滑進海裡就「撲通」。
   八爪掌櫃：一邊打一邊跟你談條件，每張契約下面都有很小的細則。不說話就是同意。
   對外狀態都在 U，26w4zj 只讀不改。存檔在 S.isl.sa：bt 最高換到第幾級、ft 換到船最快幾秒、n 換過幾輪、kn 解開的繩結、md 知道脾氣的船家、sp 撲通幾隻、ms 領過的里程碑。 */
const MI11=(()=>{const {TAU,lerp}=MG,hyp=Math.hypot,R=Math.random,pick=a=>a[R()*a.length|0],clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
/* 每一級有幾樣可能的東西，每一輪抽一樣 */
const IT=[['一顆鈕扣'],['彎掉的湯匙','只剩左邊的襪子','沒有墨水的筆'],['半塊餅乾（有咬痕）','會漏水的杯子','寫滿「啊」的筆記本'],['只剩骨頭的傘','走音的口琴','一罐昨天的空氣'],['很兇的仙人掌','三條腿的椅子','不會浮的救生圈'],['會打呼的枕頭','只照背後的鏡子','自己會跑的輪子'],['裝了海浪聲的罐子','自稱是狗的鵝','下半套的盔甲'],['會回嘴的地圖','一座很小的燈塔','不肯下來的熱氣球'],['一整車的月光','打開是別人家的門','海盜的假鬍子（真的）'],['會講笑話的鐘','能飛十公分的床','還在噴的噴泉'],['半條街','房子的二樓','還有客人的餐廳'],['島的權狀（島要自己找）','明天的日出','國王的午睡'],['一艘船']];
/* 船家：名字、吃哪一套（0 誇他 1 裝可憐 2 激他）、平常說的話 */
const TR=[['賣雨的 阿漏',1,'我的船在漏水。所以我就改賣雨了。'],['修船的 鐵釘嬸',2,'沒有我修不好的東西。……你那個不算東西。'],['睡著的 老浮',1,'呼……呼……要換……嗎……呼……'],['養鵝的 呱叔',0,'呱。（他看你沒反應）呱？'],['算命的 半準',2,'我算到你會來。沒算到你會帶這個。'],['賣鏡子的 雙雙',0,'你看這面鏡子，裡面那個人好好看，是我。'],['洗衣服的 泡泡姨',0,'你衣服上那塊，我從剛剛就很想洗。'],['打鼓的 咚哥',2,'咚！這是「你好」。咚咚！這是「快點」。'],['賣繩子的 打結伯',1,'這條繩子是我打的結。我解不開，就拿來賣了。'],['退休的 海盜奶奶',2,'我年輕的時候不用換的，我用搶的。'],['撿瓶子的 小瓶',0,'瓶子裡都是空的！可是每一個空的都不一樣！'],['賣風的 呼呼',1,'剛剛那陣是我放的。……我是說風。'],['唱歌走音的 啦啦',0,'啦～～～（遠方有一隻海鷗掉下來）'],['反悔的 阿悔',2,'換！……不要。……換！……你先不要看我。']];
const HG=['誇他','裝可憐','激他'],
OPEN=['「我找這個找了二十年！……其實是昨天才想要的。」','「你怎麼會有這個？不要說，說了就不神祕了。」','「你確定要換？……好，你沒有說不要。」','「終於！我老婆說，沒有這個就不要回家。」','「這個！我小時候弄丟的，跟這個一模一樣，不過那個是藍的。」','「你等一下，我假裝考慮。……好了。」','「我不是很想要。（手已經伸出來了）」','「用這個，換我這個。誰吃虧都不要說。」'],
RIGHT=[['「你說我有眼光？……再說一次，我拿更好的給你。」','「哎唷，不要這樣講啦。（從船底拖出一個更大的）」','「三十年來第一個看出來的！這個你拿去！」'],['「你這樣看我，我晚上會睡不著。這個給你啦。」','「好可憐……你比我的船還可憐。拿去拿去。」','「不要哭，你哭我也要哭了，我一哭船會沉。」'],['「你說我拿不出來？你等著！」（真的拿出來了）','「誰說我小氣！給你最大的！」','「哼，嚇死你。……有嚇到嗎？」']],
WRONG=[['「你誇的那個，是隔壁的船。」','「你在推銷什麼？我才是賣東西的。」'],['「我比你還可憐，你先聽我說。」（他說了很久）','「你剛剛走過來的時候，是用跳的。」'],['「……你好兇。我要去旁邊坐一下。」','「對，我就是拿不出來。」（他很坦然）']],
MYS=['一個不知道裝什麼的布包','上面寫著「不要打開」的盒子'],
GONE=['海還給你一個比較差的。海也會講價。','一隻章魚把它撿走，留下一樣差一點的，還找了零。','「噗通。」海面冒出一個泡泡，好像在說謝謝。'];
/* 換到第幾級，九九幫你記多少 */const RW=[0,2,4,7,10,15,20,26,33,41,51,63,95];
const TX=['「綁給隔壁阿勇家。阿勇不會認路，綁緊一點。」\n（下面另一個人的字：我會認路。是你們不會。）','「霧，第九天。聽不到隔壁的聲音，就拉一下繩子。」\n（下一行：對面也拉了一下。還在。）','「有人說想解開去看看外面。大家說好，等霧散了就去。」\n（旁邊很小的字：霧散的那天，沒有人提。）','「這個結要打得讓小孩也解得開。不然哪天想走的人，會走不了。」\n（你輕輕一拉，它就開了。）','「最後一條，給掌櫃的抓著。他手最多，不會累。先不要放喔。」\n（三十年了。八隻手，都還抓著。）'];
/* 掌櫃的契約：說的話、細則、好不好 */
const DL={off:['「全部八折！連你被我打，也打八折！」','細則：你打我也是八折',0],med:['「兩瓶藥，換我一隻手！」','細則：手三天後會自己長回來',1],ten:['「你先讓我打一下，我讓你打十下！」','細則：沒有細則，是真的',1],two:['「買一送一！你打我一下，算兩下！」','細則：我打你也是',1],gift:['「現在成交，送你一份神祕禮物！」','細則：禮物是我的墨汁',0],frd:['「我們當朋友好不好？朋友不打朋友。」','細則：友情只有五秒，他會趁機吃飯',0],lot:['「抽獎！一百個獎，每個都有獎！」','細則：九十九個是衛生紙',1],plz:['「拜託啦，今天還沒有開張……」','細則：他真的還沒有開張',1]};
let U=null;
function bind(G,Q){const S=G.S,P=()=>G.P,L=MI.L,ID=L.findIndex(q=>q.k==='sai'),T=MI.X.sai,I=Q.I,o={};for(const k of['tick','act','mon','hit','arrive'])o[k]=Q[k];const op={plan:I.plan,lure:I.lure,killed:I.killed},E=S.isl;
 E.sa=Object.assign({bt:0,ft:0,n:0,kn:0,md:0,sp:0,ms:0},E.sa);const C=E.sa;
 U={E,T,ID,C,IT,TR,HG,DL,g:null,dg:null,w:{s:0,t:14,d:.8},pl:[],dl:null,bf:null,say:null,up:null,cf:25};
 const here=()=>MW.on&&MI.here===ID,W=p=>[L[ID].x+p[0],L[ID].z+p[1]],bp=(f,l=.14,t='triangle',v=.06,d=0)=>beep(f,l,t,v,d),chord=(a,l=.4,v=.05,g=.1)=>a.forEach((f,i)=>bp(f,l,'sine',v,i*g)),tip=(k,a,b)=>{if(!S.tip[k]){S.tip[k]=1;(G.tq=G.tq||[]).push([a,b])}},auto=()=>S.auto&&!(P().man>0),
  king=()=>G.boss&&G.boss.bi===26&&!G.boss.dead?G.boss:null,bossUp=()=>{const m=king();return m&&m.st!=='wait'&&m.st!=='rise'},lv=()=>MD.wl(58),give=c=>{S.fm.sai=(S.fm.sai|0)+c;G.num_(P().x,P().y+3.1,P().z,'帆布片 +'+c,'#ffe8c8',.95)},num=(s,c='#ffffff',k=1.2)=>G.num_(P().x,P().y+2.5,P().z,s,c,k),dist=q=>hyp(q[0]-P().x,q[1]-P().z);
 /* 船家站的地方 */const tp=i=>{const b=T.BT[i],s=Math.sin(b[2]),c=Math.cos(b[2]);return W([b[0]+s*1.2+c*1.6,b[1]+c*1.2-s*1.6])},TP=TR.map((_,i)=>tp(i));
 const DSK=[-9.5,31.4];
 Object.assign(U,{here,king,bossUp,W,TP,DSK,knots:()=>TX.filter((_,i)=>C.kn>>i&1).length,know:i=>C.md>>i&1});
 I.st[ID]={on:4,o:'X',ti:2,n:'玫瑰港城',b:'一艘船票寫著「請給一顆鈕扣」的帆船',c:'#ffb070',lv:[55,60],f:0};
 /* ================= 換東西 ================= */
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const begin=()=>{if(U.g||!here())return;MUI.close(G);const nm=IT.map(a=>pick(a)),B=shuf(TR.map((_,i)=>i)),of=[];/* 第 0～11 級各有一艘船要；剩下兩艘什麼都收 */for(let t=0;t<12;t++)of[B[t]]={w:t};of[B[12]]={my:1};of[B[13]]={my:1};U.g={t:0,T:100,it:0,nm,of,ln:0,gw:9,gs:0,fl:null,best:0,seen:0};U.dg=null;chord([392,523,659],.2,.06,.07);G.bigT('一顆鈕扣','船上掛的牌子寫著他想要什麼。拿對東西去換，鐘響就收攤','#ffe8b0');tip('swap','以物易物','走到掛著「要你手上那樣」的船旁邊按「換」。可以直接換，也可以講價，講對了會拿到更好的')};
 const nmOf=()=>U.g?U.g.nm[U.g.it]:'';
 const fin=(ship)=>{const g=U.g;if(!g||g.end)return;g.end=1;g.et=0;U.dg=null;g.fl=null;C.n++;const t=g.it,nw=t>C.bt,v=Math.round(MD.mgold(lv())*RW[t]*(nw?1.5:1));if(nw)C.bt=t;S.gold+=v;const n=Math.ceil(t/2.5);if(n)S.fm.sai=(S.fm.sai|0)+n;let am=0;[3,6,9,12].forEach((q,i)=>{if(t>=q&&!(C.ms>>i&1)){C.ms|=1<<i;am+=[2,3,5,12][i]}});S.amber+=am;let rec=0;if(ship){const s=Math.round(g.t);if(!C.ft||s<C.ft){C.ft=s;rec=1}}G.xp(MD.mxp(S.lv)*(2+t*1.5));g.r={v,n,am,nw,rec,t};chord(t>5?[523,659,784,1047,1319]:[392,330],.3,.06,.09);if(t>8)G.sh=.6;MD.save()};
 const close=()=>{U.g=null;U.dg=null;if(P().st==='talk'&&!G.say)P().st='';U.cf=auto()?80:15};
 const at=()=>{const g=U.g;if(!g||g.end||g.fl||U.dg)return -1;let b=-1,e=3.4;TP.forEach((q,i)=>{const d=dist(q);if(d<e){e=d;b=i}});return b};
 const can=i=>{const f=U.g.of[i];return!f.dn&&(f.my||f.w===U.g.it)};
 const talk=i=>{const g=U.g,f=g.of[i];P().st='talk';P().f=Math.atan2(TP[i][0]-P().x,TP[i][1]-P().z);P().vx=P().vz=0;bp(440,.08);if(f.dn)U.dg={i,ph:'no',t:0,s:'「換過了，不能退。……你也不要想把它偷拿回去，我有在看。」'};else if(can(i))U.dg={i,ph:'ask',t:0,s:f.my?'「我什麼都收！換到什麼，看你的運氣。先說好，不能退。」':pick(OPEN)};else U.dg={i,ph:'no',t:0,s:TR[i][2]+'\n要「'+g.nm[f.w]+'」才換。'}};
 const got=(n,s,ok)=>{const g=U.g,d=U.dg,a=g.nm[g.it],f=g.of[d.i];f.dn=1;g.it=clamp(g.it+n,0,12);g.best=Math.max(g.best,g.it);g.ln++;g.T+=4;Object.assign(d,{ph:'got',t:0,s,ok,a,b:g.nm[g.it],n});chord(n>1?[523,659,784,1047]:n>0?[523,784]:[330,262],.2,.06,.06);G.xp(MD.mxp(S.lv)*.6);if(n>0)num(n>1?'賺到了！':'換到了','#fff0a0',1.2)};
 const deal=k=>{/* -1 直接換；0 1 2 講價 */const g=U.g,d=U.dg;if(!d||d.ph!=='ask')return;const i=d.i,f=g.of[i];if(f.my){const n=R()<.62?1+(R()*3|0):-1;got(g.it+n>12?12-g.it:n,n>0?'你打開來：是'+g.nm[clamp(g.it+n,0,12)]+'！\n他假裝早就知道。':'你打開來：是'+g.nm[clamp(g.it+n,0,12)]+'。\n「不能退喔。」',n>0);return}
  if(k<0){got(1,'「成交！」他把東西塞給你，然後馬上把船開遠了一點點。',1);return}const ok=TR[i][1]===k,q=C.md>>i&1;if(ok||!q){if(ok)C.md|=1<<i}got(ok?Math.min(2,12-g.it):1,pick((ok?RIGHT:WRONG)[k]),ok);if(!ok){g.t+=9;num('浪費 9 秒','#ffb0a0',1.1)}};
 const next=()=>{const d=U.dg;if(!d)return;const g=U.g;U.dg=null;if(!G.say)P().st='';if(g&&g.it>=12)fin(1)};
 /* 東西被風吹走 */
 const grab=()=>{const g=U.g;if(g&&g.gs>0&&!g.hd){g.hd=1;num('抓住了！','#a8ffd8',1.2);bp(880,.12,'sine',.06)}},
  fly=()=>{const g=U.g,p=P(),d=U.w.d;let w=[p.x,p.z];for(let k=0;k<30;k++){const a=d+(R()-.5)*(.5+k*.14),r=5+R()*4.5,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(MW.H(x,z)>1.4&&MW.walk(x,z)){w=[x,z];break}}g.fl={a:p.x,b:p.z,x:w[0],z:w[1],t:0,T:7};num('飛走了！','#ffb0a0',1.3);bp(700,.3,'sawtooth',.05);tip('flyi','手上的東西飛走了','七秒內跑過去撿回來，不然會掉進海裡')};
 const runStep=dt=>{const g=U.g,p=P();if(g.end){g.et+=dt;p.st='talk';if(auto()&&g.et>3.5)close();return}
  if(U.dg){const d=U.dg;d.t+=dt;p.st='talk';p.vx=p.vz=0;if(auto()){if(d.ph==='ask'&&d.t>1.1){const i=d.i;deal(C.md>>i&1?TR[i][1]:R()<.45?R()*3|0:-1)}else if(d.ph!=='ask'&&d.t>1.5)next()}return}
  g.t+=dt;if(g.t>=g.T-10&&!g.wn){g.wn=1;G.say_('快要收攤了','#ffb070',19);bp(660,.5,'sine',.07)}if(g.t>=g.T){fin(0);return}
  if(g.fl){const f=g.fl;f.t+=dt;if(f.t>.8&&hyp(f.x-p.x,f.z-p.z)<1.7){g.fl=null;num('撿回來了','#a8ffd8',1.2);chord([523,784],.14,.06,.05)}else if(f.t>f.T){g.fl=null;if(g.it>0)g.it--;G.say_(pick(GONE),'#a8d8ff',16);bp(160,.3,'sine',.08)}return}
  if(g.gs>0){g.gs-=dt;if(auto()&&!g.hd&&g.gs<g.ga&&R()<.5)grab();if(g.gs<=0){U.w.s=2;U.w.t=2.4;if(!g.hd)fly()}}else{g.gw-=dt;if(g.gw<=0){g.gw=12+R()*8;g.gs=1.35;g.hd=0;g.ga=R()<.82?.8:-1;U.w.d=R()*TAU;U.w.s=1;U.w.t=1.35;bp(240,.5,'sine',.06);bp(300,.5,'sine',.05,.2)}}};
 /* ================= 陣風 ================= */
 const wind=dt=>{const w=U.w;w.t-=dt;if(U.g)return void(w.t<=0&&w.s&&(w.s=0,w.t=6));if(w.t<=0){w.s=(w.s+1)%3;if(w.s===1){w.t=1.3;const m=G.fight&&G.mons.find(m=>!m.dead&&m.ag);w.d=m&&R()<.5?Math.atan2(m.x-P().x,m.z-P().z)+(R()-.5):R()*TAU;bp(230,.5,'sine',.04)}else if(w.s===2){w.t=5.5;if(G.fight)tip('gale','起風了','順著風打比較痛，逆風比較輕。順風把魔物打進海裡，會直接「撲通」')}else w.t=11+R()*7}};
 const al=(x,z)=>Math.cos(Math.atan2(x-P().x,z-P().z)-U.w.d);
 const splash=m=>{const n=MW.H(m.x,m.z);U.pl.push({x:m.x+Math.sin(U.w.d)*1.6,z:m.z+Math.cos(U.w.d)*1.6,t:0});C.sp++;m.sp1=1;G.num_(m.x,m.y+2.4,m.z,pick(['撲通！','咚——撲通','「我不會游……我會游。」']),'#a8e8ff',1.3);bp(180,.25,'sine',.08);bp(420,.2,'triangle',.05,.08);S.gold+=Math.round(MD.mgold(lv())*1.5);if(R()<.3)give(1);G.hurtMon(m,400,{nc:1,pet:1,im:1})};
 /* ================= 八爪掌櫃 ================= */
 const cln=m=>{G.tele=G.tele.filter(t=>t.m!==m);m.wind=0;m.air=0;m.x0=undefined;m.st='chase'},cut=(m,k)=>{m.hp=Math.max(m.mhp*.02,m.hp-m.mhp*k);m.hurt=.2},down=(m,t,s)=>{cln(m);m.stun=t;m.um=1;if(s)G.say_(s,'#ffe08a',19)};
 const offer=m=>{let k;if(U.no>=2||m.hp<m.mhp*.3&&R()<.4)k='plz';else{const A=['off','ten','two','gift','frd','lot','med'].filter(q=>q!==U.lk&&(q!=='med'||S.pot>1));k=pick(A)}U.lk=k;U.dl={k,t:0,T:7,ar:1.2+R()*1.2};cln(m);m.sg=1;m.mv=0;bp(523,.1,'square',.05);bp(659,.12,'square',.05,.1);tip('deal','他要跟你談條件','看清楚下面很小的細則，再按「成交」或「不要」。不說話就是同意')};
 const ans=y=>{const d=U.dl,m=king();if(!d||!m)return;U.dl=null;m.sg=0;const p=P(),k=d.k,hp=G.ST().hp;if(!y){U.no=(U.no|0)+1;U.say={s:pick(['「哼，不識貨。」','「你很難做生意耶。」','「隔壁沒有比較便宜！」']),t:2.2};m.cd=.1;U.dt=9+R()*3;bp(200,.16,'square',.05);return}
  U.no=0;U.ok=(U.ok|0)+1;U.dt=12+R()*4;chord([523,659,784],.2,.05,.06);if(k==='off')U.bf={me:.8,he:.72,t:12,s:'全部八折'};else if(k==='med'){S.pot-=2;cut(m,.09);down(m,3,'一隻手，兩瓶藥，銀貨兩訖')}else if(k==='ten'){p.hp=Math.max(hp*.05,p.hp-hp*.22);p.hurt=.3;G.sh=.6;G.red=1;num('先讓他打一下','#ffb0a0',1.2);down(m,6.5,'換你打十下')}else if(k==='two')U.bf={me:1.8,he:1.6,t:11,s:'買一送一'};else if(k==='gift'){p.slow=Math.max(p.slow||0,3.5);U.ink=3.2;give(4);num('墨汁！還有帆布片','#c8b8ff',1.2);bp(120,.3,'sawtooth',.06)}else if(k==='frd'){U.frd=5;m.hp=Math.min(m.mhp,m.hp+m.mhp*.03);p.hp=Math.min(hp,p.hp+hp*.35);U.say={s:'「朋友，吃飯了沒？」（他吃了）',t:4}}else if(k==='lot'){if(R()<.34){cut(m,.06);down(m,7,'頭獎！獎品是老闆躺平七秒')}else{p.hp=Math.min(hp,p.hp+hp*.14);num('衛生紙一包，擦一擦','#f0f4ff',1.2)}}else if(k==='plz'){cut(m,.10);down(m,5,'「謝謝惠顧！」他高興到放開兩隻手')}};
 const FALL=['第一隻手放下來了。「這隻本來就比較懶。」','第二隻手也放了','三隻了。「不要緊，還有五隻。」','一半了。他看了看自己空空的手','剩三隻。繩子鬆了一點','剩兩隻。「我答應過他們的……」','最後一隻。他抓得好緊'];
 const kingStep=(m,dt)=>{const p=P();if(m.st==='wait'||m.st==='rise'||m.dead){U.dl=null;U.bf=null;U.dt=7;U.no=0;U.ok=0;U.frd=0;m.arms=8;m.a0=m.a0||m.atk;m.um=0;m.sg=0;return 0}
  m.a0=m.a0||m.atk;if(U.bf&&(U.bf.t-=dt)<=0)U.bf=null;m.atk=m.a0*(U.bf?U.bf.he:1);const n=clamp(Math.ceil(m.hp/m.mhp*8),1,8);if(n<m.arms){m.arms=n;G.say_(FALL[7-n],'#ffd0b0',17);bp(220+n*30,.25,'sine',.06);G.ring_(m.x,m.z,3,'#ffb070',.4)}
  if(U.frd>0){U.frd-=dt;m.mv=0;m.wind=0;m.sg=0;return 1}if(m.stun>0){if(U.dl){U.dl=null;m.sg=0}return 0}m.um=0;
  if(U.dl){const d=U.dl;d.t+=dt;m.mv=0;m.wind=0;m.sg=1;m.f=Math.atan2(p.x-m.x,p.z-m.z);if(auto()&&d.t>d.ar)ans(DL[d.k][2]?R()<.88:R()<.3);else if(d.t>d.T){num('不說話就是同意','#ffd0b0',1.1);ans(1)}return 1}
  U.dt-=dt;if(U.dt<=0&&m.st==='chase'&&!p.die){offer(m);return 1}return 0};
 /* ================= 接到遊戲上 ================= */
 Q.hit=(m,q,num_)=>{let k=o.hit(m,q,num_);const e=S.inl&&S.inl[0];if(e&&e.k==='sai'&&G.t%9<3)k*=1+[.24,.36,.52][e.l-1];if(!here())return k;if(U.w.s===2&&m.k!=='wild'){const a=al(m.x,m.z);if(a>.4)k*=1.4;else if(a<-.4)k*=.85;if(!m.B)m.hw=1.3}if(m.bi===26)return k*(U.frd>0?0.02:1)*(m.um?1.5:U.dl?.55:.92)*(U.bf?U.bf.me:1);if(m.k==='pelm'&&!m.np&&m.hp<m.mhp*.55){m.np=1;m.stun=1.4;G.num_(m.x,m.y+2.6,m.z,pick(['貨掉了！','「簽收！簽收！」','「易碎！易碎！」']),'#ffd0a0',1.2);bp(300,.2,'square',.05);if(R()<.3)give(1)}return k};
 Q.mon=(m,dt)=>{if(!here()||m.dead)return o.mon(m,dt);if(m.bi===26&&kingStep(m,dt))return 1;if(!m.B&&m.k!=='wild'){m.rl=m.k==='snkb'&&m.st==='dash'?1:0;if(m.hw>0)m.hw-=dt;if(U.w.s===2&&m.st!=='wait'&&!m.sp1){const v=(m.hw>0?5.4:1.0)/(m.r+.5)*.9,x=m.x+Math.sin(U.w.d)*v*dt,z=m.z+Math.cos(U.w.d)*v*dt;if(m.hw>0&&MW.H(m.x+Math.sin(U.w.d)*1.7,m.z+Math.cos(U.w.d)*1.7)<-.4){splash(m);return 1}const q=MW.step(m.x,m.z,x-m.x,z-m.z,m.r*.5);m.x=q[0];m.z=q[1];m.y=MW.H(m.x,m.z);/* 被吹著滑的時候站不穩，不能出手 */if(m.hw>0&&!m.E){m.wind=0;m.mv=.8;m.ph+=dt*16;m.f+=dt*5;if(m.st!=='chase'){G.tele=G.tele.filter(t=>t.m!==m);m.st='chase';m.x0=undefined}return 1}}}return o.mon(m,dt)};
 I.killed=m=>{op.killed(m);if(m.gone||m.bi!==26)return;U.dl=null;U.bf=null;U.frd=0;give(6);U.up={x:m.x,z:m.z,t:0};G.say_('八隻手，都放下來了','#ffe8b0',19);chord([392,330,392,523,659],.5,.06,.16)};
 I.canB=(c=>i=>i===26?MI.here===ID:c(i))(I.canB);
 I.lure=()=>{const m=king();if(m&&here()&&bossUp()){const p=P(),c=W(T.ARN);if(hyp(c[0]-p.x,c[1]-p.z)>16)return{x:c[0],z:c[1],r:9}}return op.lure()};
 I.plan=()=>{const p=P();if(here()&&!G.fight&&!G.boss){const g=U.g;if(g){if(g.end||U.dg)return{x:p.x,z:p.z,r:9,k:'saiw'};if(g.fl)return{x:g.fl.x,z:g.fl.z,r:1.2,k:'saiw'};if(g.aw!==g.ln||g.ad===undefined){g.aw=g.ln;g.ad=TR.findIndex((_,i)=>!g.of[i].dn&&g.of[i].w===g.it);if(g.ad<0||R()<.12){const k=TR.findIndex((_,i)=>g.of[i].my&&!g.of[i].dn);if(k>=0)g.ad=k}}if(g.ad>=0){const q=TP[g.ad];return{x:q[0],z:q[1],r:2.4,k:'sait',i:g.ad}}return{x:p.x,z:p.z,r:9,k:'saiw'}}if(auto()&&U.cf<=0&&S.lv>=45){const w=W(DSK);return{x:w[0],z:w[1],r:2,k:'saib'}}}return op.plan()};
 Q.arrive=g=>g.k==='saib'?(begin(),1):g.k==='saiw'?1:g.k==='sait'?(U.g&&!U.dg&&!U.g.fl&&at()>=0&&(can(at())?talk(at()):U.g.ad=undefined),1):o.arrive(g);
 const knAt=()=>T.KN.findIndex(q=>dist(W(q))<3),untie=i=>{const f=!(C.kn>>i&1);C.kn|=1<<i;P().st='talk';G.say={w:-1,i:0,L:[TX[i]],t:0,n:T.KN[i][2]};bp(260,.4,'sine',.05);bp(390,.4,'sine',.05,.18);if(f){S.amber+=1;MD.save()}};
 Q.act=()=>{if(!here())return o.act();const p=P(),g=U.g;if(g){if(g.end||U.dg)return null;if(g.gs>0&&!g.hd)return['抓緊',grab];const i=at();return i>=0?[can(i)?'換':'問問',()=>talk(i)]:null}if(!G.fight&&!G.boss&&!p.boat&&p.st===''){if(dist(W(DSK))<3.4)return['領鈕扣',begin];const a=o.act();if(a)return a;const i=knAt();if(i>=0)return[C.kn>>i&1?'再看一次':'解繩結',()=>untie(i)];return a}return o.act()};
 {const b=Q.C.busy,s=Q.C.stop;Q.C.busy=()=>b()||!!(U.g&&(U.dg||U.g.end));Q.C.stop=()=>{s();if(U.g)close()}}
 let was=0;
 Q.tick=(dt,now)=>{o.tick(dt,now);const h=here(),p=P();if(!!h!==!!was){was=h;if(U.g)close();U.dl=null;U.up=null;U.pl=[];U.w.s=0;U.w.t=12;U.cf=22}if(!h)return;U.cf-=dt;wind(dt);if(U.ink>0)U.ink-=dt;if(U.say&&(U.say.t-=dt)<=0)U.say=null;for(const q of U.pl)q.t+=dt;U.pl=U.pl.filter(q=>q.t<1.4);if(!king()){U.dl=null;U.bf=null;U.frd=0}
  if(U.g){if(p.die||p.boat)close();else runStep(dt)}
  if(U.up){const a=U.up;a.t+=dt;if(a.t>2.6&&!a.s){a.s=1;G.bigT('掌櫃放手了','「三十年沒有人來，我只是想要有人，跟我講價。」','#ffe8b0');chord([330,392,494,659],.5,.05,.16);if(!S.pets.some(q=>q.k==='octp')){S.pets.push({k:'octp',r:R()<.12?1:0,lv:Math.max(1,S.lv),xp:0,st:2});if(S.team.length>1)S.team.pop();S.team.push(S.pets.length-1);G.mkPets();(G.tq=G.tq||[]).push(['小章魚加入旅團','牠抱著你的腿，要跟你討價還價，看可不可以多吃一餐'])}MD.save()}if(a.t>7)U.up=null}};
 Object.assign(U,{begin,close,fin,talk,deal,next,grab,fly,ans,offer:()=>offer(king()),can,at,nmOf,untie});I.Z11=U;return U}
return{bind,IT,TR,TX,DL}})();
