/* ===== 晨霧旅團（五之七，九續）：鯨骨島的規則 MI10（不畫畫面，畫面在 26w4zh）=====
   大型釣魚：拋竿、等牠真的咬、拉上來。釣到的可以拿去量（賣錢），也可以當餌釣更大的；一路接下去，斷線就全部沒了。
     量魚的時候可以吹牛：多說一點賣得貴，被抓包只剩一半。阿實在旁邊的時候最好說實話。
     每種大魚都有自己的脾氣：狂奔、跳起來、攤平、把你往海裡拖、鑽石縫。
   跑掉的那條：大家一喊牠有多大，牠就真的變大。戳破牛皮牠會縮水；牠跳過頭頂的時候甩竿勾下來，越大摔得越重。
   對外狀態都在 U，26w4zh 只讀不改。存檔在 S.isl.bn：sz 每種最大幾公分、n 釣過幾條、bt 指頭魚存量、rod 竿子、jk 雜物、br 最大的牛皮、cv 讀過的刻字、sn 見過跑掉的那條、ch 最長接幾條。 */
const MI10=(()=>{const {TAU,lerp}=MG,hyp=Math.hypot,R=Math.random,pick=a=>a[R()*a.length|0],clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
/* 魚：名字、最小、最大（公分）、值幾倍、重 0～1、脾氣、顏色、一句話 */
const FS=[{n:'指頭魚',lo:7,hi:15,g:1,w:.05,md:['run'],c:['#a8c8d0','#ffffff','#e8b05a'],d:'跟手指一樣長。大家都說自己那條比較像手臂。'},
{n:'藍背條紋',lo:26,hi:52,g:3,w:.2,md:['run'],c:['#3a7aa8','#e8f0f0','#2a4a68'],d:'被釣上來會一直抖，好像很冷。'},
{n:'圓滾滾鮪',lo:110,hi:260,g:8,w:.45,md:['run','run'],c:['#34507a','#e4e4ec','#f0c848'],d:'只會一件事：往前衝。沒有想過要去哪裡。'},
{n:'尖嘴將軍',lo:180,hi:390,g:18,w:.55,md:['run','jump'],c:['#2a5ac0','#dce8f4','#3a3a88'],d:'會跳起來看你是誰，然後覺得不怎麼樣。'},
{n:'月亮餅',lo:150,hi:310,g:36,w:.85,md:['flat','run'],c:['#7a8894','#dfe6ea','#5a6672'],d:'看起來只有前半條。牠說後半條忘在家裡。'},
{n:'提燈婆婆',lo:90,hi:170,g:55,w:.7,md:['run','pull'],c:['#8a6a50','#c8a888','#ffe08a'],d:'她也在釣魚。她釣的是你。'},
{n:'老石頭',lo:190,hi:280,g:85,w:1,md:['dive','run','dive'],c:['#77805c','#c4c49c','#c89a2a'],d:'一百歲了，住在同一個石縫。房租沒漲過。'}];
const JK=[['一隻左腳的靴子','裡面住了一家蝦。牠們看你一眼，把門關上。'],['另一隻左腳的靴子','所以真的有人兩隻都是左腳。'],['寫著「還我」的瓶子','沒有寫是誰，也沒有寫還什麼。壓力很大。'],['別人的釣竿','竿子上刻著「釣到再還你」。下面有十一個名字。'],['一頂帽子','風大那天，全村一起掉的。這是第七頂。'],['平底鍋','還是溫的。不要問。'],['半張藏寶圖','寶藏畫在另外半張。這半張畫的是廁所。'],['一把很短的尺','上面的數字被改過，十公分寫成一公尺。'],['村長的假牙','隔天村長說話突然變清楚了。'],['一封泡過水的信','「我沒有釣到。我只是喜歡坐在這裡。」']];
/* 站在後面看的人說的話 */
const OLD=['「你這樣拿竿不對。」（他沒有說哪樣才對。）','「我上次在這裡，釣到一條這——麼大的。」手快要張到隔壁村了。','「不要出聲。」「我沒有。」「你剛剛出聲了。」','「魚會看人。牠覺得你還可以。」','「我阿公說，海裡的魚都是同一條，只是走得很快。」','後面有人在賭你會先釣到靴子。','一隻海鸚坐在你旁邊，假裝也有釣竿。'],
LIE=['大家安靜了三秒，然後很用力地拍手。','「我就說吧！」說話的人剛剛還在睡覺。','有人當場把自己的紀錄擦掉。','後面的爺爺哭了。他說那條是他二十年前放走的。'],
CAUGHT=['有人把魚翻過來，下面壓著尺。','阿實說：「可是牠剛剛只有這樣。」全村都很安靜。','你的手張太開，撞到旁邊的人。露餡了。','海鸚笑到從竿子上掉下去。'],
TRUE_=['「……喔。」大家有點失望，不過記下來了。','阿實用力點頭，拿出本子寫了兩次。','量魚的人說，三十年來第一次尺不用彎。'],
BR=['「比船還大！」','「一口一座島！」','「牠打噴嚏就是海嘯！」','「我阿公看到牠的左邊，我爸看到右邊！」','「牠放屁，隔壁村淹水！」','「眼睛跟月亮一樣！」'],PP=['其實三十四公分','你有量過嗎','證據呢','那是浮木'];
const TX=['「第一天。牠游到淺灘就不走了。很老了，眼睛跟碗一樣大。」','「第二天。推不動牠。我們拿水桶，一桶一桶往牠背上潑。全村都來了，連吵架的那兩家也來了。」','「第三天。牠唱歌，很低，桌上的碗都在震。我們不會唱，就跟著哼。」','「第四天早上，很安靜。」','（這一行刻在頭骨最裡面，要蹲下來才看得到。）「孩子問我，牠怎麼來的。我說，是阿公釣的。孩子笑了，好幾天來第一次。所以大家都這樣說了。……長大的人看到這裡，請不要說出去。」'];
const COST=[4,8,14,22,32];let U=null;
function bind(G,Q){const S=G.S,P=()=>G.P,L=MI.L,ID=L.findIndex(q=>q.k==='wbn'),T=MI.X.wbn,I=Q.I,o={};for(const k of['tick','act','mon','hit','sail','arrive'])o[k]=Q[k];const op={plan:I.plan,lure:I.lure,killed:I.killed},E=S.isl;
 E.bn=Object.assign({sz:[],n:0,bt:0,rod:0,jk:0,br:0,cv:0,sn:0,ch:0},E.bn);const C=E.bn;for(let i=0;i<FS.length;i++)C.sz[i]=C.sz[i]|0;
 U={E,T,ID,C,FS,JK,f:null,big:0,bb:[],lp:null,say:null,up:null,cf:20,rd:0};
 const here=()=>MW.on&&MI.here===ID,W=p=>[L[ID].x+p[0],L[ID].z+p[1]],bp=(f,l=.14,t='triangle',v=.06,d=0)=>beep(f,l,t,v,d),chord=(a,l=.4,v=.05,g=.1)=>a.forEach((f,i)=>bp(f,l,'sine',v,i*g)),tip=(k,a,b)=>{if(!S.tip[k]){S.tip[k]=1;(G.tq=G.tq||[]).push([a,b])}},auto=()=>S.auto&&!(P().man>0),
  king=()=>G.boss&&G.boss.bi===25&&!G.boss.dead?G.boss:null,bossUp=()=>{const m=king();return m&&m.st!=='wait'&&m.st!=='rise'},lv=()=>MD.wl(52),give=c=>{S.fm.wbn=(S.fm.wbn|0)+c;G.num_(P().x,P().y+3.1,P().z,'鯨骨片 +'+c,'#f4ead0',.95)};
 Object.assign(U,{here,king,bossUp,W,kinds:()=>C.sz.filter(q=>q>0).length,cost:()=>COST[C.rod],reads:()=>TX.filter((_,i)=>C.cv>>i&1).length});
 I.st[ID]={on:4,o:'X',ti:1,n:'玫瑰港城',b:'一艘自稱很大的小船',c:'#f4ead0',lv:[48,55],f:0};
 /* ================= 釣魚 ================= */
 const start=()=>{if(U.f||!here())return;MUI.close(G);const p=P(),w=W([T.FS[0],T.FS[1]+1.6]);p.st='';p.at=null;p.hop=null;p.cast=null;p.air=0;p.mv=p.mvd=p.mt=0;G.mons=[];G.tele=[];G.shots=[];G.goal=G.path=G.mark=null;G.packs.forEach(q=>{q.on=0;q.used=0});G.wild.forEach(q=>q.on=0);p.x=w[0];p.z=w[1];p.y=MW.H(...w);p.f=Math.PI;G.cam.yaw=.1;const b=C.bt>0?0:-1;if(b===0)C.bt--;U.f=p.boat={bf:1,ph:'cast',t:0,b,L:[],kid:R()<.34,msg:b===0?'先掛一條指頭魚，直接釣大一號的':'空的鉤子，先釣一條小的'};if(R()<.7)U.old=pick(OLD);tip('bfsh','小魚釣大魚','釣到的魚可以拿去量，也可以掛上去當餌，釣更大的。線斷了，掛著的那條就沒了')};
 const end=()=>{const p=P();U.f=null;p.boat=null;const w=W([T.FS[0],T.FS[1]+4.6]);p.x=w[0];p.z=w[1];p.y=MW.H(...w);G.eye=null;U.cf=auto()?95:20;MD.save()};
 const ph=(k,x)=>{const f=U.f;f.ph=k;f.t=0;Object.assign(f,x||{})};
 const wait=()=>{const n=R()*2.4|0,T_=1.6+R()*2.2;ph('wait',{T:T_+n*.9,nb:Array.from({length:n},(_,i)=>.7+i*1.15+R()*.4),nn:0,msg:'等牠整顆沉下去',ar:.18+R()*.35});if(R()<.4)U.old=pick(OLD)};
 const lost=(s,all=1)=>{const f=U.f,b=f.b;bp(200,.25,'sawtooth',.05);if(all)f.b=-1;ph('lost',{msg:s,sub:all&&b>=0?'掛著的'+FS[b].n+'也沒了':'餌還在，再來一次',keep:!all})};
 const bite=()=>{const f=U.f;let k=f.b+1;if(k<6&&f.pw>.93&&R()<.45){k++;f.lk=1}else f.lk=0;if(k>=7){k=7}else if(f.b>=0&&R()<.12){ph('junk',{j:pickJ()});return}
  if(k>6){ph('gone',{k:7,d:30,x:0,tn:.5,st:1,cm:0});G.sh=1;chord([82,110,98],1.2,.08,.35);return}
  const q=FS[k],cm=Math.round(lerp(q.lo,q.hi,clamp(Math.pow(R(),1.7)*.72+f.pw*.30,0,1)));ph('fight',{k,cm,d:11+k*3.2,d0:11+k*3.2,x:0,h:R()<.5?-1:1,ht:1.2,tn:.35,st:1,md:'n',mt:1.0+R(),sl:0,hi:0,dv:0,ms:0,nx:0,msg:f.lk?'哇，直接來一條更大的！':k>1?'好重！':'有了！'});G.hit=.08;chord([523,784],.18,.06,.06)};
 const pickJ=()=>{const A=JK.map((_,i)=>i).filter(i=>!(C.jk>>i&1)),i=A.length&&R()<.8?pick(A):R()*JK.length|0;U.f.jn=!(C.jk>>i&1);C.jk|=1<<i;bp(180,.2,'square',.05);if(U.f.jn){S.amber+=1;if(JK.every((_,k)=>C.jk>>k&1)){S.amber+=8;(G.tq=G.tq||[]).push(['十樣雜物都撈起來了','海裡乾淨多了。霧珀 +8'])}}S.fm.wbn=(S.fm.wbn|0)+1;return i};
 const MS={run:'牠在衝，放手！',jump:'跳起來了，壓竿！',flat:'牠攤平了，等一下',pull:'她在拖你，連點站穩！',dive:'牠要鑽石縫，不能放！',n:'收線'};
 const landed=()=>{const f=U.f,k=f.k,nw=!C.sz[k],rec=f.cm>C.sz[k];C.n++;f.L.push(k);C.ch=Math.max(C.ch,f.L.length);if(rec)C.sz[k]=f.cm;if(nw){S.amber+=2;if(U.kinds()===FS.length){S.amber+=12;(G.tq=G.tq||[]).push(['七種都釣到了','量魚台的人把尺收起來，說不用量了，相信你。霧珀 +12'])}}G.xp(MD.mxp(S.lv)*(1+k*1.6));G.sh=Math.max(G.sh,.2+k*.08);chord([523,659,784,1047],.25,.06,.07);ph('land',{nw,rec,msg:FS[k].n+'　'+cmT(f.cm)})};
 const cmT=c=>c>=100?(c/100).toFixed(2).replace(/0$/,'')+' 公尺':c+' 公分';
 const fight=dt=>{const f=U.f,q=FS[f.k],p=P(),j=G.joy&&G.joy();f.mt-=dt;f.ht-=dt;let lean=j&&j.on?clamp(j.dx/40,-1,1):0,reel=!!(G.held&&G.held('reel'))||f.pd>0;f.pd=(f.pd||0)-dt;if(j&&j.on)p.man=2;
  if(auto()){f.ae=(f.ae||0)-dt;if(f.ae<=0){f.ae=.4+R()*.5;f.er=R()<.05}lean=-f.h;reel=f.er?f.md==='run':f.md==='dive'||f.md==='n'&&f.tn<.86&&f.nx!=='run'}
  if(f.ht<=0){f.h=-f.h;f.ht=1.3+R()*1.8}f.x=clamp(f.x+(f.h*(f.md==='run'?.75:.35)+lean*.42)*dt,-1,1);f.lean=lean;f.reel=reel;const ok=lean*f.h<-.35,run=f.md==='run',w=q.w;f.ok=ok;
  if(f.mt<=0){if(f.md==='pull'&&f.ms<6){f.d+=9;f.st=Math.min(1,f.st+.2);G.num_(p.x,p.y+2.4,p.z,'差點下水','#8ad8ff',1.2);G.sh=.5}if(f.md==='jump'&&!f.jp){f.tn+=.38;f.d+=3;G.num_(p.x,p.y+2.4,p.z,'被甩了一下','#ffb0a0',1.1)}
   if(f.md==='n'&&(f.nx||f.d>5&&R()<(f.st>.25?1:.45))){{if(!f.nx){/* 先抖一下，再真的動 */f.nx=pick(q.md);f.mt=.44-.035*f.k;bp(640,.06,'square',.04);bp(640,.06,'square',.04,.1);return}f.md=f.nx;f.nx=0;f.mt={run:1.0+R()*1.0+f.k*.08,jump:.95,flat:1.7,pull:2.7,dive:2.1}[f.md];f.jp=0;f.ms=0;f.at=.2+R()*.6;f.dv=0;f.my=0;f.sl=0;bp({run:240,jump:880,flat:160,pull:130,dive:110}[f.md],.16,'square',.045)}}else{f.md='n';f.mt=1.5+R()*1.4}}
  let tg=.10;if(f.md==='n')tg=reel?.42+.22*w+(ok?0:.24*w):.10;else if(run)tg=reel?1.30+.05*f.k:(ok?.34:.50)+.12*w;else if(f.md==='jump')tg=reel?.95:.45;else if(f.md==='flat')tg=reel?1.12:.40;else if(f.md==='pull')tg=.60+.1*w;else if(f.md==='dive')tg=reel?.82:.30;tg*=1-.05*C.rod;f.tn+=(tg-f.tn)*Math.min(1,dt*2.1);
  if(auto()){if(f.md==='jump'&&!f.jp&&(f.at-=dt)<0&&!f.my){f.my=1;if(R()<.75)press()}if(f.md==='pull'&&(f.at-=dt)<0){f.at=.30;press()}}
  if(reel&&f.md!=='flat'&&!run)f.d-=(2.4+C.rod*.16)*(ok?1.55:.85)*(1-.22*w)*(f.md==='dive'?.35:1)*(f.st<.3?1.35:1)*dt;if(run)f.d+=(ok?.9:2.4+1.6*w)*dt;if(f.md==='pull')f.d+=1.0*dt;f.st=Math.max(0,f.st-dt*(ok?.075:.03)*(run?1.5:1));
  if(f.md==='dive'&&!reel){f.dv+=dt;if(f.dv>.95){lost('線卡在石縫裡，斷了');return}}
  f.hi=f.tn>=1?f.hi+dt:0;if(f.hi>.22){G.sh=.4;lost(f.k>3?'啪！線斷了，牠還回頭看你一眼':'啪！線斷了');return}
  f.sl=f.tn<.13?f.sl+dt:0;if(f.sl>2.6){lost('線太鬆，牠自己把鉤子吐掉了');return}if(f.d>f.d0+12){lost('線放到底，牠還在跑');return}if(f.d<2.2){landed();return}if(f.t>100)lost('牠贏了。牠有一整天的時間')};
 /* 主要按鈕：看現在在做什麼 */
 const press=()=>{const f=U.f;if(!f)return;const p=P();if(f.ph==='cast'){f.pw=.5+.5*Math.sin(f.t*3.2-1.2);bp(300+f.pw*500,.22,'sine',.06);G.num_(p.x,p.y+2.5,p.z,f.pw>.93?'漂亮，好遠！':f.pw>.6?'不錯':'掉在腳邊','#d8f4ff',1.1);ph('fly')}
  else if(f.ph==='wait'){bp(220,.1,'sine',.05);G.num_(p.x,p.y+2.4,p.z,'太早了，牠只是聞一下','#c8d2e0',1);wait()}
  else if(f.ph==='bite')bite();
  else if(f.ph==='fight'){if(f.md==='jump'){if(!f.jp){f.jp=1;f.st=Math.max(0,f.st-.24);f.d=Math.max(3,f.d-4);G.num_(p.x,p.y+2.5,p.z,'壓住了！','#a8ffd8',1.2);chord([660,990],.14,.06,.05)}}else if(f.md==='pull'){f.ms++;bp(300+f.ms*50,.06,'triangle',.05);if(f.ms===6){f.mt=0;f.st=Math.max(0,f.st-.28);f.d=Math.max(3,f.d-5);G.num_(p.x,p.y+2.5,p.z,'站穩了，換她嚇一跳','#a8ffd8',1.2)}}else f.pd=.18}
  else if(f.ph==='junk'||f.ph==='lost'){if(f.t>.5)again()}else if(f.ph==='told'&&f.t>.5)end()};
 const again=()=>{const f=U.f;if(!f)return;ph('cast',{msg:f.b>=0?'掛著'+FS[f.b].n+'，釣更大的':'空的鉤子，先釣一條小的'})};
 const useB=()=>{const f=U.f;if(!f||f.ph!=='land')return;f.b=f.k;chord([392,523],.16,.05,.07);ph('cast',{msg:f.k===6?'把老石頭掛上去？……海突然很安靜':'掛著'+FS[f.k].n+'，釣更大的'})};
 const meas=()=>{const f=U.f;if(f&&f.ph==='land')ph('brag',{msg:'大家圍過來了，你要怎麼說？'})};
 const BG=[['照實說',1,1,1],['多說一點',1.6,1.6,.72],['說到天上',4,3,.34]];U.BG=BG;U.odd=i=>{const k=U.f&&U.f.kid;return i?BG[i][3]*(k?i>1?.3:.5:1):1};
 const tell=i=>{const f=U.f;if(!f||f.ph!=='brag')return;const b=BG[i],ok=R()<U.odd(i),v=Math.round(MD.mgold(lv())*FS[f.k].g*2.2*(.7+.6*(f.cm-FS[f.k].lo)/(FS[f.k].hi-FS[f.k].lo))*(1+.12*(f.L.length-1))*(i?ok?b[2]:.5:f.kid?1.5:1)),cl=Math.round(f.cm*b[1]);S.gold+=v;const n=Math.max(1,Math.ceil(f.k*.8));S.fm.wbn=(S.fm.wbn|0)+n;if(f.k===0&&!i&&C.bt<9)C.bt++;const nb=i&&ok&&cl>C.br;if(nb)C.br=cl;ph('told',{ok,i,v,n,cl,nb,msg:i?(ok?'「'+cmT(cl)+'！」':'被抓包了'):cmT(f.cm)+'，一公分都沒多',sub:i?pick(ok?LIE:f.kid&&R()<.6?[CAUGHT[1]]:CAUGHT.filter((_,k)=>k!==1||f.kid)):f.kid?TRUE_[1]:pick([TRUE_[0],TRUE_[2]])});chord(ok?[659,784,1047]:[330,262],.25,.06,.08)};
 const upg=()=>{const c=COST[C.rod];if(c===undefined||(S.fm.wbn|0)<c)return;S.fm.wbn-=c;C.rod++;chord([392,523,784],.2,.06,.07);G.num_(P().x,P().y+2.6,P().z,'鯨骨竿 '+C.rod+' 級','#ffe8b0',1.3);MD.save()};
 const sail=dt=>{const f=U.f,p=P(),w=W([T.FS[0],T.FS[1]+1.6]);p.x=w[0];p.z=w[1];p.y=MW.H(...w);p.f=Math.PI;f.t+=dt;p.man=Math.max(0,(p.man||0)-dt);G.sh=Math.max(0,G.sh-dt*2.6);const A=auto();
  if(f.ph==='cast'){if(A&&f.t>1.3&&Math.sin(f.t*3.2-1.2)>.55+R()*.4)press()}
  else if(f.ph==='fly'){if(f.t>.8){bp(900,.12,'sine',.05);wait()}}
  else if(f.ph==='wait'){if(f.nn<f.nb.length&&f.t>f.nb[f.nn]){f.nn++;f.nz=.35;bp(620,.06,'sine',.035)}f.nz=(f.nz||0)-dt;if(f.t>f.T)ph('bite',{msg:'沉下去了，拉！',W:f.b>3?.85:1.05}),bp(990,.1,'square',.045),bp(990,.1,'square',.045,.13)}
  else if(f.ph==='bite'){if(A&&f.t>f.ar)bite();else if(f.t>f.W){if(f.b>=0&&R()<.4)lost('牠把餌吃完，還打了一個嗝');else lost('晚了一點，牠走了',0)}}
  else if(f.ph==='fight')fight(dt);
  else if(f.ph==='gone'){/* 跑掉的那條 */f.x=Math.sin(f.t*.9)*.7;f.tn=.5+.45*Math.min(1,f.t/5);if(f.t>2.2&&!f.a){f.a=1;G.sh=1;f.msg='整片海都是牠的影子'}if(f.t>4.2&&f.a<2){f.a=2;f.msg='「你知道我有多大嗎？」'}if(f.t>6){const nw=!C.sn,gg=MD.mgold(lv())*(nw?160:60);C.sn=1;f.b=-1;S.amber+=nw?8:3;S.gold+=gg;give(6);G.sh=1;bp(90,.5,'sawtooth',.07);ph('told',{ok:1,i:0,v:Math.round(gg),n:6,msg:'啪！跑掉了',sub:'後面三十個人同時說：「就是那條！」有人往東灘指。',gone:1})}}
  else if(A){if(f.ph==='lost'&&f.t>1.8){if(f.L.length>2||R()<.4)end();else again()}else if(f.ph==='junk'&&f.t>2.2)again();else if(f.ph==='land'&&f.t>1.8){if(f.k<Math.min(6,2+U.kinds())&&R()<.72||f.k===6&&!C.sn)useB();else meas()}else if(f.ph==='brag'&&f.t>1.6)tell(f.kid?0:R()<.7?1:0);else if(f.ph==='told'&&f.t>2.8)end()}
  const k=G.cam,sh=f.ph==='land'||f.ph==='brag'||f.ph==='told',fg=f.ph==='fight'||f.ph==='gone',e=Math.min(1,dt*3),fz=sh?-1:fg?-6.5:-4;f.cz=f.cz===undefined?fz:f.cz+(fz-f.cz)*e;k.x=p.x;k.z=p.z+f.cz;k.yaw+=((sh?.42:.10)-k.yaw)*e;k.pi+=((sh?.14:.36)-k.pi)*e;k.d+=((sh?6.6:fg?11.5:9.5)-k.d)*e};
 {const b=Q.C.busy,s=Q.C.stop;Q.C.busy=()=>b()||!!U.f;Q.C.stop=()=>{s();if(U.f){U.f=null;P().boat=null}}}
 Q.sail=dt=>{if(!U.f||P().boat!==U.f)return o.sail(dt);const p=P();p.st='';p.at=null;p.hop=null;p.mv=0;p.mvd=0;p.vx=p.vz=0;p.hurt=0;sail(dt)};
 /* ================= 跑掉的那條 ================= */
 const cln=m=>{G.tele=G.tele.filter(t=>t.m!==m);m.wind=0;m.air=0;m.x0=undefined;m.st='chase'},size=m=>{m.s0=m.s0||m.s;m.r0=m.r0||m.r;m.a0=m.a0||m.atk;const t=m.s0*(.86+.17*U.big);m.s+=(t-m.s)*.12;m.r=m.r0*(.9+.10*U.big);m.atk=m.a0*(1+.10*U.big)};
 const slam=m=>{const n=1+U.big,d=m.mhp*(.022+.016*n);m.hp=Math.max(m.mhp*.02,m.hp-d);m.hurt=.2;U.lp=null;m.hv=0;m.fu=0;cln(m);m.stun=5.5;m.um=1;U.lt=12+R()*3;G.sh=1;G.hit=.12;G.ring_(m.x,m.z,4+n,'#ffe08a',.6);G.num_(m.x,m.y+3.6,m.z,'-'+Math.round(d),'#ffe08a',1.5);G.say_(n>3?'整條摔下來，地都在晃！':n>1?'勾到了！摔得很響':'勾到了，不過有點小條','#ffe08a',20);chord([110,165,330,523],.4,.08,.04);U.big=0;U.hk=(U.hk|0)+1;U.say={s:pick(['「那是我故意掉下來的。」','「不要量！現在不要量！」','「我今天沒有吃飽！」']),t:2.6}};
 const leap=(m,n)=>{const p=P(),c=W(T.ARN);cln(m);const f=Math.atan2(p.x-m.x,p.z-m.z);let x=p.x+Math.sin(f)*7,z=p.z+Math.cos(f)*7;const d=hyp(x-c[0],z-c[1]);if(d>15){x=c[0]+(x-c[0])/d*15;z=c[1]+(z-c[1])/d*15}m.f=f;U.lp={a:m.x,b:m.z,x,z,t:0,T:1.9,n,try:0,ar:.36+R()*.3};bp(180,.6,'sine',.07);G.tele.push({t:0,T:1.9,a:3.0+U.big*.5,b:0,f:0,col:1,skip:false,k:1,m,dmg:m.atk*1.15,x,z,lp:1});tip('runl','牠跳過來了','牠飛過你頭上的時候按「甩竿」，把牠勾下來。牠越大，摔得越重')};
 const canH=()=>{const l=U.lp;return l&&l.t>.24&&l.t<.80&&!l.try},hook=()=>{const l=U.lp,m=king();if(!l||!m||l.try)return;l.try=1;const p=P(),d=hyp(m.x-p.x,m.z-p.z);if(d<5.5+U.big*.6)slam(m);else{G.num_(p.x,p.y+2.5,p.z,'沒勾到','#c8d2e0',1.1);bp(220,.12,'sine',.05)}};
 const kingStep=(m,dt)=>{const p=P();if(m.st==='wait'||m.st==='rise'||m.dead){U.bb=[];U.big=1;U.bt=5;U.lt=9;U.lp=null;U.hk=0;m.um=0;m.hv=0;return 0}size(m);
  /* 圍觀的人喊的牛皮，會往牠身上飄 */U.bt-=dt;if(U.bt<=0&&U.bb.length<2){U.bt=m.hp<m.mhp*.45?4.4:6;const c=W(T.ARN),a=R()*TAU;U.bb.push({x:c[0]+Math.sin(a)*17,z:c[1]+Math.cos(a)*17,t:0,s:pick(BR)});bp(520,.1,'triangle',.05);tip('brag','大家在幫牠吹牛','牛皮飄到牠身上，牠就會變大、變兇。走過去碰一下就戳破了')}
  for(const b of U.bb){b.t+=dt;const d=hyp(m.x-b.x,m.z-b.z)||1,v=b.t<1?1.5:3.6;b.x+=(m.x-b.x)/d*v*dt;b.z+=(m.z-b.z)/d*v*dt;if(hyp(b.x-p.x,b.z-p.z)<1.9&&!p.die){b.end=1;U.big=Math.max(0,U.big-1);m.hp=Math.max(m.mhp*.02,m.hp-m.mhp*.012);G.num_(b.x,MW.H(b.x,b.z)+2.4,b.z,pick(PP),'#ffffff',1.2);bp(1200,.07,'square',.05);bp(500,.12,'sine',.05,.05);U.pp=(U.pp|0)+1}else if(d<m.r+.7){b.end=1;if(U.big<4){U.big++;G.num_(m.x,m.y+3.4+U.big*.4,m.z,'變大了！','#ffb070',1.3);bp(200+U.big*40,.3,'sawtooth',.05);if(U.big===4)G.say_('牠現在真的跟大家說的一樣大了','#ffb070',19)}}}U.bb=U.bb.filter(b=>!b.end);
  if(m.stun>0){m.hv=0;return 0}m.um=0;
  const l=U.lp;if(l){l.t+=dt/l.T;const u=Math.min(1,l.t);m.x=lerp(l.a,l.x,u);m.z=lerp(l.b,l.z,u);m.y=MW.H(m.x,m.z);m.hv=Math.sin(u*Math.PI)*5.6+.6;m.fu=u;m.mv=0;m.wind=0;m.x0=undefined;if(auto()&&u>l.ar&&canH()){if(R()<.7)hook();else l.try=1}if(U.lp&&u>=1){m.hv=0;m.fu=0;G.sh=.6;bp(100,.25,'square',.07);U.lp=null;if(l.n>1){leap(m,l.n-1)}else{U.lt=11+R()*4;m.st='rec';m.t=0}}return 1}
  U.lt-=dt;if(U.lt<=0&&m.st==='chase'){U.say={s:pick(['「看好了，這叫飛魚！」','「你們站遠一點，我怕壓到！」','「有沒有人在畫我？」']),t:2.4};leap(m,m.hp<m.mhp*.5?3:2);return 1}return 0};
 /* ================= 接到遊戲上 ================= */
 Q.hit=(m,q,num)=>{let k=o.hit(m,q,num);const e=S.inl&&S.inl[0];if(e&&e.k==='wbn'&&(m.B||m.E||(m.s||1)>1.2))k*=1+[.12,.18,.26][e.l-1];if(m.bi===25)return k*(m.um?1.55:m.hv>1?.25:.9);if(m.k==='cocr'&&!m.np){if(m.hp<m.mhp*.62){m.np=1;m.stun=1.6;G.num_(m.x,m.y+2.2,m.z,pick(['我的家！','鍋子！','貸款還沒繳完！']),'#ffd0a0',1.2);bp(420,.2,'square',.05)}else k*=.72}else if(m.np)k*=1.2;return k};
 Q.mon=(m,dt)=>{if(m.bi===25&&here()&&kingStep(m,dt))return 1;if(m.k==='anlg'&&!m.dead&&!m.sn9){const p=P(),d=hyp(m.x-p.x,m.z-p.z);if(d<2.9||m.hp<m.mhp){m.sn9=1;m.hid=0;m.st='chase';m.ag=1;m.al=1;m.cd=1.5;G.num_(m.x,m.y+2.2,m.z,pick(['上鉤的是你','我也在釣魚','謝謝光臨']),'#ffe08a',1.2);bp(140,.2,'sawtooth',.06);if(d<4)G.tele.push({t:0,T:.75,a:2.7,b:0,f:0,col:0,skip:false,k:1,m,dmg:m.atk*1.1,x:m.x,z:m.z})}else{m.hid=1;m.mv=0;m.wind=0;m.al=1;return 1}}return o.mon(m,dt)};
 I.killed=m=>{op.killed(m);if(m.gone)return;if(m.k==='pufn'&&here()&&C.bt<9&&R()<.32){C.bt++;G.num_(m.x,m.y+2.4,m.z,'指頭魚 +1','#c8f0ff',1);tip('bait','嘴裡掉出一條魚','指頭魚可以當餌。帶到北邊的舌尖釣台，直接從大一號的開始釣')}
  if(m.bi===25){U.bb=[];U.lp=null;U.big=0;give(6);U.up={x:m.x,z:m.z,t:0,n:0};G.say_('牠一直縮，一直縮','#ffe8b0',19)}};
 I.canB=(c=>i=>i===25?MI.here===ID:c(i))(I.canB);
 I.lure=()=>{const m=king();if(m&&here()&&bossUp()&&!m.um){const p=P(),c=W(T.ARN);if(hyp(c[0]-p.x,c[1]-p.z)>21)return{x:c[0],z:c[1],r:12};const b=U.bb.find(b=>hyp(b.x-p.x,b.z-p.z)<9);if(b&&!U.lp&&U.big>1)return{x:b.x,z:b.z,r:1.2}}return op.lure()};
 I.plan=()=>{if(here()&&!G.fight&&!G.boss&&auto()&&U.cf<=0&&S.lv>=40){const w=W([T.FS[0],T.FS[1]+3]);return{x:w[0],z:w[1],r:1.8,k:'bnf'}}return op.plan()};
 Q.arrive=g=>g.k==='bnf'?(start(),1):o.arrive(g);
 const cvAt=()=>{const p=P();return T.CV.findIndex(q=>{const w=W(q);return hyp(w[0]-p.x,w[1]-p.z)<3.2})},read=i=>{const f=!(C.cv>>i&1);C.cv|=1<<i;P().st='talk';G.say={w:-1,i:0,L:[TX[i]],t:0,n:T.CV[i][2]+'上的刻字'};bp(330,.6,'sine',.05);if(f){S.amber+=1;MD.save()}};
 Q.act=()=>{if(!here())return o.act();const p=P();if(canH()&&king())return['甩竿',hook];if(!G.fight&&!G.boss&&!p.boat&&p.st===''){const w=W(T.FS);if(hyp(w[0]-p.x,w[1]-p.z)<6)return['釣大魚',start];const a=o.act();if(a)return a;const i=cvAt();if(i>=0)return['讀刻字',()=>read(i)];return a}return o.act()};
 let was=0;
 Q.tick=(dt,now)=>{o.tick(dt,now);const h=here(),p=P();if(!!h!==!!was){was=h;if(U.f&&!h){U.f=null;p.boat=null}U.bb=[];U.lp=null;U.up=null;U.cf=16}if(!h)return;U.cf-=dt;if(U.say&&(U.say.t-=dt)<=0)U.say=null;if(!king()){U.lp=null;U.bb=[]}
  if(U.up){const a=U.up;a.t+=dt;if(a.t>2.4&&!a.s){a.s=1;G.bigT('三十四公分','量了三次。「……不要告訴他們。」','#ffe8b0');chord([392,330,392,523],.3,.05,.14);if(!S.pets.some(q=>q.k==='runf')){S.pets.push({k:'runf',r:R()<.12?1:0,lv:Math.max(1,S.lv),xp:0,st:2});if(S.team.length>1)S.team.pop();S.team.push(S.pets.length-1);G.mkPets();(G.tq=G.tq||[]).push(['小跑加入旅團','牠自己跳進你的水桶，說要換一個地方當大魚'])}MD.save()}if(a.t>6)U.up=null}};
 Object.assign(U,{start,end,press,useB,meas,tell,upg,cmT,MS,leap:()=>leap(king(),2)});I.Z10=U;return U}
return{bind,FS,JK,TX}})();
