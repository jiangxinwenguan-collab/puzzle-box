/* ===== 家庭聚會：每款遊戲的大廳、聚會房間、親友出題 =====
   沒有權限的帳號：看不到 猜歌、接唱、台詞王 和聚會房間，其他款可以單機或一支手機輪流玩。
   權限由 28ze-perm.js 的 PERM 決定（代號 party），隨時可能變，所以 GAMES 會跟著加入或拿掉。 */
(()=>{const {N,DEF,load,save,recOf,btn}=PT,esc=HUB.esc,seg=HUB.seg;
/* 選項：[鍵,標題,[[值,字]…],預設] */
const LV=['lv','電腦',[[0,'輕鬆'],[1,'普通'],[2,'厲害']],1],bots=(a,b,d)=>['bots','電腦人數',Array.from({length:b-a+1},(_,i)=>[a+i,String(a+i)]),d];
const RD=(L,d,u='局')=>['rd','打幾'+u,L.map(x=>[x,x?x+' '+u:'打到最後']),d];
const TL=['tl','每步幾秒',[[30,'30'],[60,'60'],[120,'120'],[0,'不限']],60];
const CATW=['cat','題目',[['','全部'],...Object.keys(PD.WORDS).map(k=>[k,k]),['own','自己的']],''];
document.body.insertAdjacentHTML('beforeend',`<style>
.mrb{margin:0 0 14px;color:#f2f4fb}.mrb>span{display:block;font-size:14px;color:#a3abc6;margin:0 0 6px}
.mru{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mru button{border:0;border-radius:12px;min-height:58px;background:#2d3757;color:#f2f4fb;font-family:inherit;padding:6px}.mru button b{display:block;font-size:16px}.mru button small{font-size:13px;color:#c3cae0}.mru button.on{background:#ffd166;color:#3a2600}.mru button.on small{color:#5a4210}
.mrs{margin:8px 0;font-size:14px;color:#ffe2a0}.mrb .rw{display:flex;gap:8px;margin-bottom:10px}.mrb .bt{flex:1;border:0;border-radius:12px;min-height:44px;background:#22304e;color:#f2f4fb;font:700 15px inherit;font-family:inherit}
.mrh{background:#141b30;border-radius:14px;padding:12px 14px;margin-bottom:10px}.mrh h4{margin:0 0 6px;font-size:16px;color:#ffd166}.mrh p{margin:0;font-size:14px;line-height:1.6;color:#d5dbee}.mrh dl{margin:0}.mrh dt{color:#ffe2a0;font-size:13px;margin-top:8px}.mrh dd{margin:0;font-size:14px;line-height:1.55;color:#e6eaf6}
</style>`);
/* 麻將規則自己畫一塊：四個常用的，下面可以改細項。x[2] 不是清單而是物件時：norm 修正值、html 畫面、sum 一行說明 */
let ruMore=0,ruHelp=0;const BK_RU={norm:v=>BK.MR.fix(v),sum:v=>BK.MR.full(BK.MR.parse(v)),html:(v,seg)=>{const M=BK.MR,q=M.parse(v),t=M.str(q);return`<div class="mru">${M.PRE.map(([k,a,b])=>`<button data-k="opt.ru" data-v="${k}" class="${k===t?'on':''}"><b>${a}</b><small>${b}</small></button>`).join('')}</div><p class="mrs">現在：${M.full(q)}</p><div class="rw"><button class="bt" data-k="rumore">${ruMore?'收起細項':'自己改細項'}</button><button class="bt" data-k="ruhelp">${ruHelp?'收起算分表':'看怎麼算分'}</button></div>${ruMore?M.rows(q).map(([n,l])=>`<div class="opr"><span>${n}</span>${seg('opt.ru',t,l)}</div>`).join(''):''}${ruHelp?`<div class="mrh">${M.html(t)}</div>`:''}`}};
/* m：玩法 s 單機、p 一支手機輪流、n 連線；gate：要開通才看得到 */
const L=[
['pbig2','圍爐大老二','#2f8a62','spn','四個人輪流出牌，最先出完的贏。可以跟電腦打，也可以全家每人一支手機打同一桌。',[RD([1,3,5,10],3),['a2','順子 A2345',[[0,'最小'],[1,'第二大']],0],['bu','步步高',[[1,'開'],[2,'開・鐵支同花順可回來壓'],[0,'關']],1],bots(1,3,3),LV],[['t','點牌選起來，再按「出牌」；大不過就按「過」'],['s','步步高：這一輪按過「過」就不能再出，等下一輪（開桌前可以改）'],['g','最快把手上的牌出完'],['h','可以出單張、對子、五張（順子、葫蘆、鐵支、同花順）；鐵支和同花順能壓任何牌'],['w','比大小先看點數，2 最大、3 最小；一樣大再比花色，黑桃最大']]],
['holdem','圍爐德州','#a03a48','spn','每人兩張暗牌，配桌上五張牌，湊最大的五張。每人 1,000 籌碼，只在這桌算，不是錢。',[RD([10,15,25,0],15),bots(1,8,5),LV,['re','輸光了',[['','出局'],[1,'再領一份']],'']],[['t','輪到你就選蓋牌、跟，或加注'],['g','用手上兩張加桌上五張，湊出最大的五張牌'],['h','也可以加注把別人嚇跑，全部人蓋牌就直接贏'],['w','籌碼只在這桌算，跟錢沒有關係']]],
['thirteen','圍爐十三支','#3a6aa8','spn','十三張牌分成三墩，跟每個人比三次。',[RD([1,3,5],3),bots(1,3,3),LV],[['t','點牌放進頭墩（3 張）、中墩（5 張）、尾墩（5 張），也可以按「幫我排」'],['g','每一墩分別跟別人比大小，贏一墩拿一分'],['w','尾墩要比中墩大，中墩要比頭墩大，排反了就全輸'],['h','三墩都贏同一個人叫打槍，分數加倍']]],
['pmj','圍爐麻將','#1f8a62','sn','四個人一桌，可以都是真人，缺人就電腦補。台灣 16 張、13 張、港式、日式，有花無花都能選。',[['ru','玩什麼規則',BK_RU,'tw-16-1-0'],RD([1,4,8],1),LV],[['t','點一下牌會浮起來，再點一次就打出去'],['g','16 張湊五組三張加一對，13 張湊四組加一對，就能胡牌'],['h','別人打的牌可以吃、碰、槓；快聽牌時會提示你聽什麼'],['w','只算台數和籌碼，沒有錢']]],
['pcolor','變色接龍','#7a4a9c','spn','跟桌上的牌同顏色或同數字就能出，先出完的贏。',[RD([1,3,5],3),bots(1,7,3),LV],[['t','點一張亮著的牌就打出去，沒牌可出就抽一張'],['g','先把手牌出完'],['h','變色牌什麼時候都能出，還能指定下一個顏色'],['w','剩兩張要出之前先按「喊一張」，忘了喊會被罰抽兩張']]],
['psevens','圍爐排七','#2f8f94','spn','從 7 開始往兩邊接，卡住別人，最後蓋的點數最少就贏。',[RD([1,3,5],3),bots(2,5,3),LV],[['t','點亮著的牌接到桌上'],['g','蓋掉的牌點數加起來最少的人贏'],['h','有 6 或 8 先別急著出，可以卡住別人'],['w','沒有牌可以接時，要選一張蓋掉']]],
['poldmaid','抽鬼牌','#7a3ab0','spn','從下一位手上抽一張，湊成一對就丟掉。最後拿著鬼牌的人輸。',[bots(1,7,3)],[['t','點對方的牌背抽一張'],['g','兩張一樣的會自動丟掉，先丟光的先安全'],['h','輪到別人抽你時，可以把一張牌往上推，騙他抽'],['w','鬼牌沒有對象，最後拿著它的人輸']]],
['predten','圍爐撿紅點','#2a8a5c','spn','用手牌撿桌上的牌，湊成十就收走，紅色牌才有分。',[RD([1,3,5],1),bots(1,3,3),LV],[['t','點手牌，再點桌上亮起來的牌'],['g','兩張加起來是 10 就能收走；10、J、Q、K 要一樣的才能收'],['h','紅色牌才算分，黑桃 A 有 30 分'],['w','收不了就會把牌留在桌上給別人撿']]],
['psnap','心臟病','#c8404c','sn','輪流翻牌、跟著喊數字，數字一樣就搶著拍桌。',[bots(1,7,3),LV],[['t','牌會自動翻，跟著喊 1、2、3……K'],['g','翻出來的數字跟喊的一樣就快拍，最慢的人收走整疊牌'],['w','拍錯了也要收牌'],['h','先把手上的牌丟完的人贏']]],
['pliar','吹牛骰','#b07a48','spn','每人五顆骰子只有自己看得到，輪流喊，覺得他吹牛就抓。',[['lf','幾次機會',[[2,'2'],[3,'3'],[5,'5']],3],bots(1,7,3),LV],[['t','選幾顆、幾點，再按「喊」；不相信上一位就按「抓」'],['g','全桌加起來沒有他喊的那麼多，喊的人扣一次機會'],['h','1 可以當任何點數，但有人喊過 1 就不行了'],['w','喊的一定要比上一位大']]],
['psing','接唱闖關','#e0709a','spn','挑一個分類，官方影片放到一半停住，接唱下一句。唱對往上疊分數，第 2、5、8 關有保底。',[RD([3,5,8],5,'首')],[['t','挑分類，影片唱到一半會停，換你唱下一句'],['g','唱對升一關，分數從 100 疊到 10,000'],['h','每人有一次再聽、一次找人幫唱、一次換歌'],['w','唱錯掉回保底，三次機會用完就停；對錯由大家看影片判定']],1],
['psong','猜歌大會','#e8a03a','sn','聽前奏搶答歌名。連線時可以放 YouTube 官方影片、自己放音樂，或哼歌給大家猜。',[['src','怎麼玩',[['tune','聽旋律'],['yt','放影片猜歌名'],['own','自己放音樂'],['hum','哼歌']],'tune'],['cat','歌單',[['all','全部'],['國語','國語'],['台語','台語'],['韓語','韓語'],['日語','日語'],['動漫','動漫'],['英語','英語']],'all'],['dj','誰放歌',[[0,'輪流'],[1,'房主一直放']],0],['bank','親友出的歌',[[1,'一起出'],[0,'先不要']],1],RD([5,8,12],8,'題'),bots(0,7,3),LV],[['t','聽音樂，點歌名；越快分數越高'],['g','題數出完，分數最高的贏'],['h','連續答對會加分'],['w','放歌的人看得到答案，這題就不搶答']],1],
['pline','經典台詞王','#4a7ac8','sn','周星馳、電影台重播片、動漫的經典句子：猜作品、猜角色、補上缺的那句。連線時還會輪流上場演一段。',[['src','題目',[['mix','混合'],['star','周星馳'],['tv','電影台'],['movie','電影'],['anime','動漫'],['poem','詩詞'],['bank','親友出的']],'mix'],['act','換你演',[[1,'要'],[0,'不要']],1],['slow','答案停多久',[[0,'一般'],[1,'久一點']],0],RD([8,12,20],12,'題'),bots(0,7,3),LV],[['t','看情境和台詞，點一個答案'],['g','越快答對分數越高，題數出完分數最高的贏'],['h','連續答對會加分'],['w','自己出的題目自己不能答']],1],
['pdraw','你畫我猜','#3a8ae0','pn','一個人畫，其他人猜。連線時邊畫大家邊看到。',[CATW,['sec','時間',[[60,'60 秒'],[80,'80 秒'],[120,'120 秒']],80],RD([1,2,3],2,'輪')],[['t','三個詞選一個，用手指畫出來'],['g','猜的人打出答案，越快越高分；有人猜中畫的人也加分'],['h','時間剩不多時會露出第一個字'],['w','不能寫字、不能講出來']]],
['pspy','誰是臥底','#5a6a9c','pn','大家拿到同一個詞，臥底拿到很像的另一個。輪流描述，投票抓出臥底。',[['wb','白板',[['','不要'],[1,'加一個（5 人以上）']],''],RD([1,3,5],3,'場')],[['t','看自己的詞，輪流說一句描述，再投票'],['g','平民抓光臥底就贏；臥底撐到剩一半就贏'],['h','描述要像，但不要太明顯'],['w','不能直接講出詞；你不會知道自己是不是臥底']]],
['pact','比手畫腳','#e0803a','pn','分紅藍兩隊，一個人演、隊友猜，時間內猜中越多越好。',[CATW,['sec','時間',[[45,'45 秒'],[60,'60 秒'],[90,'90 秒']],60],RD([1,2,3],2,'輪')],[['t','猜中按右邊，太難按左邊跳過'],['g','兩隊輪流上場，總題數多的贏'],['w','只能用動作，不能出聲、不能指東西']]],
['pbingo','圍爐賓果','#c84a7a','sn','每人一張 25 格的號碼，輪流喊號，先連滿線的贏。',[['ln','連幾條',[[3,'3 條'],[5,'5 條']],5],bots(1,11,3),LV],[['t','開始前可以打亂或對調號碼；輪到你就點一個號碼喊出來'],['g','先連成指定條數的人贏，直、橫、斜都算'],['h','先喊能同時幫到好幾條線的號碼']]],
['pnum','終極密碼','#3a9c8a','spn','1 到 100 有一個密碼，輪流猜，範圍越來越小，踩到的人接受懲罰。',[['mx','範圍',[[50,'1～50'],[100,'1～100'],[500,'1～500']],100],RD([1,3,5,10],5),bots(1,7,3)],[['t','打一個數字，按「就猜這個」'],['g','別猜中密碼，猜中的人要抽懲罰'],['h','範圍剩很小時，算一下輪到自己還剩幾個']]],
['pbomb','傳炸彈','#d8503a','pn','說出一個符合題目的東西，才能把炸彈傳給下一位，爆炸時拿著的人輸。',[RD([3,5,8],5,'顆')],[['t','說出答案就把手機（或炸彈）傳出去'],['g','別在自己手上爆炸'],['w','不能重複別人說過的，也不知道什麼時候會爆']]],
['pxq','圍爐象棋','#b5402c','spn','楚河漢界，兩個人對下，把對方的將帥將死就贏。房間裡人多的話，其他人觀戰猜輸贏，下完輪流上場。',[RD([1,3,5],1,'盤'),TL,LV],[['t','點自己的棋，再點亮綠點的地方就走過去'],['g','讓對方的將帥逃不掉，或讓對方沒有棋可走'],['w','馬被卡住腳、象被塞住象眼就不能走；炮要隔一顆棋才能吃'],['w','兩邊的將帥不能直接面對面；也不能一直重複將軍']]],
['pgomo','圍爐五子棋','#4a4e6a','spn','黑白輪流下，先把五顆連成一線的贏，橫、直、斜都算。人多可以觀戰、輪流上場。',[['fb','規則',[['','自由下'],[1,'黑棋有禁手']],''],RD([1,3,5],3,'盤'),TL,LV],[['t','點一下先看位置，再點一次同一格或按「下這裡」才算數'],['g','先連成五顆的人贏'],['w','對方連三顆、兩頭都空時就要擋，等他連四顆就來不及了'],['w','選「黑棋有禁手」時，黑棋不能下三三、四四、長連，會標紅色 ×']]],
['pdark','圍爐暗棋','#a8602c','spn','台灣從小玩到大的暗棋，棋子全部蓋著，翻到什麼顏色就是哪一方。人多可以觀戰、輪流上場。',[['md','玩法',[['','一般'],[1,'連吃'],[3,'半副棋']],''],['ed','僵住時',[['','算和棋'],[1,'比剩下的棋']],''],RD([1,3,5],1,'盤'),TL,LV],[['t','點蓋著的棋把它翻開；點自己的棋再點格子走一步'],['g','把對方的棋吃光，或讓對方沒有棋可走'],['w','大吃小：將、士、象、車、馬、炮、卒；卒可以吃將，將不能吃卒'],['w','炮平常走一步，吃棋一定要隔一顆棋跳過去']]]];
const T={};L.forEach(x=>T[x[0]]=x);
const optOf=id=>{const o=Object.assign({},...T[id][5].map(([k,,,d])=>({[k]:d})),(load().opt||{})[id]);return o};
const setOpt=(id,k,v)=>{const x=T[id][5].find(q=>q[0]===k),c=x[2].norm?[x[2].norm(v)]:x[2].find(q=>String(q[0])===String(v));if(!c)return;const o=load().opt||{};o[id]=Object.assign({},o[id],{[k]:c[0]});save({opt:o});if(N.host&&N.gid===id&&!N.playing)PT.setGame(id,{[k]:c[0]})};
const clean4=o=>{const r={};for(const k in o)if(o[k]!=='')r[k]=o[k];return r};
const modeOf=id=>{const a=T[id][3],m=(load().md||{})[id];return m&&a.includes(m)&&(m!=='n'||PT.may())?m:a[0]==='n'?'p':a[0]};
const setMode=(id,m)=>{const o=load().md||{};o[id]=m;save({md:o})};
const MN={s:'自己玩',p:'一支手機輪流',n:'連線'};
/* 選項列：單機和輪流用不到的先收起來 */
const optRows=(id,m)=>T[id][5].filter(([k])=>!(m!=='s'&&k==='lv'&&m!=='n')&&!(m==='p'&&k==='bots')&&!(m==='n'&&k==='bots')&&!(m!=='n'&&k==='tl')&&!(id==='psong'&&m==='s'&&['src','cat','dj','bank'].includes(k))&&!(id==='psing'&&m==='s')&&!(id==='psong'&&m==='n'&&k==='cat'&&!['yt','hum'].includes(optOf(id).src))).map(([k,t,l])=>{const v=optOf(id)[k];if(l.html)return`<div class="mrb"><span>${t}</span>${l.html(v,seg)}</div>`;return`<div class="opr"><span>${t}</span>${seg('opt.'+k,v,l)}</div>`}).join('');
document.head.insertAdjacentHTML('beforeend',`<style>
.opr{margin:0 0 12px}.opr>span{display:block;color:#a3abc6;font-size:14px;margin:0 0 6px}
.opr .sg,.hbp .sg{display:flex;flex-wrap:wrap;gap:4px;background:#11162a;border-radius:12px;padding:4px}.opr .sg button,.hbp .sg button{flex:1 0 auto;min-width:44px;min-height:44px;border:0;border-radius:10px;background:none;color:#a3abc6;font:700 15px inherit;font-family:inherit;padding:0 10px}.opr .sg button.on,.hbp .sg button.on{background:#2d3757;color:#f2f4fb}
.hbp textarea{width:100%;box-sizing:border-box;min-height:96px;border-radius:12px;border:1px solid #2f3856;background:#11162a;color:#f2f4fb;padding:10px 12px;font:600 16px/1.5 inherit;font-family:inherit;margin:0 0 10px}
.pnm{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pnm input{margin:0!important;min-width:0}
.prm{display:flex;gap:14px;align-items:center}.prm .q{width:132px;flex:none;border-radius:12px;overflow:hidden}.prm .q svg{display:block;width:100%}.prm>div:last-child{flex:1;min-width:0}.prm .cd{font-size:30px;letter-spacing:4px;text-align:left;margin:0 0 6px}
.ppl{display:flex;align-items:center;gap:10px;min-height:50px;border-top:1px solid #ffffff14}.ppl:first-of-type{border:0}.ppl i{width:38px;height:38px;border-radius:50%;background:#2d3757 center/cover;flex:none}.ppl b{flex:1;min-width:0;font-size:16px}.ppl small{color:#ffe2a0;font-size:14px}.ppl.off{opacity:.5}
.pgm{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:0 0 12px}.pgm button{min-height:50px;border:0;border-radius:12px;background:#11162a;color:#c9d0e6;font:700 14px/1.25 inherit;font-family:inherit;padding:4px}.pgm button.on{background:#2d3757;color:#fff;box-shadow:inset 0 0 0 2px #ffd166}
#ptpill{position:fixed;left:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;display:none;min-height:46px;border:0;border-radius:23px;padding:0 18px;background:#2d3757;color:#f2f4fb;font:700 15px inherit;font-family:inherit;box-shadow:0 4px 16px #000a}
#ptpill.on{display:block}
</style>`);

/* ---------- 親友出題 ---------- */
let bk='song',bmsg='',bbusy=false;const K=PT.BKIND;
const F={song:[['a','歌名'],['b','歌手'],['c','YouTube 連結']],line:[['a','台詞（最多三、四句，用／分開）'],['b','出自哪部作品'],['c','哪個角色說的（可以不填）']],quiz:[['a','題目，例如：阿公最愛吃什麼？'],['b','答案'],['c','錯的答案一'],['d','錯的答案二'],['e','錯的答案三']]};
const mineDoc=async k=>(await PERM.bank.list()).find(x=>x.mine&&x.kind===k);
const bankTab=()=>{const B=PT.BANK;if(!B.at&&!bbusy){bbusy=true;PT.bankPull().then(()=>{bbusy=false;if(!B.at){B.at=1;bmsg='題庫現在讀不到，請確認網路'}ref()})}
  const m=B.list.filter(x=>x.mine&&x.kind===bk),ot=B.list.filter(x=>!x.mine),mine=B[bk].filter(q=>q.by===uid());
  return`<div class="hbp"><h4>偷偷加題目</h4><p>大家加的會混在一起出。你加的題目輪到時，你自己不能搶答。</p>${seg('bk',bk,Object.keys(K).map(k=>[k,K[k][0]]))}<div style="height:10px"></div>
  ${F[bk].map(([k,t])=>`<input data-bf="${k}" maxlength="${k==='a'?200:120}" placeholder="${t}" aria-label="${t}">`).join('')}${bmsg?`<p class="er">${esc(bmsg)}</p>`:''}<div class="rw"><button class="bt g" data-k="badd"${bbusy?' disabled':''}>加進題庫</button></div></div>
  <div class="hbp"><h4>我加的${K[bk][0]} <small style="color:#a3abc6">${mine.length}</small></h4>${mine.length?mine.map((q,i)=>`<div class="ln"><b>${bk==='quiz'?q.q:bk==='line'?q.t:q.n}</b><button class="bt" data-k="bdel" data-v="${i}">刪掉</button></div>`).join(''):`<p>還沒有。</p>`}</div>
  ${ot.length?`<div class="hbp"><h4>別人加的</h4><p>只看得到數量，題目玩的時候才會出現。</p>${ot.map(x=>`<div class="ln"><b>${x.nm||'家人'}</b><small>${(K[x.kind]||['題目'])[0]} ${x.n} 題</small></div>`).join('')}</div>`:''}`};
const uid=()=>{try{return PERM.uid()}catch(e){return''}};
async function bankPut(f){if(bbusy)return;bbusy=true;bmsg='';ref();try{const d=await mineDoc(bk),L=String(d?d.text:'').split('\n').filter(Boolean),n=f(L);if(typeof n==='string')bmsg=n;else{if(!L.length&&d)await PERM.bank.del(d.id);else if(L.length)await PERM.bank.save({id:d&&d.id,kind:bk,title:K[bk][0],text:L.join('\n')});await PT.bankPull()}}catch(e){bmsg='沒有存成功：'+(e.message||'請再試一次')}bbusy=false;ref()}
const ruOn={rumore:()=>{ruMore=!ruMore},ruhelp:()=>{ruHelp=!ruHelp}};
const bankOn={bk:v=>{bk=v;bmsg=''},badd:(_,b)=>{const box=b.closest('.hbp'),g=k=>{const e=box.querySelector(`[data-bf=${k}]`);return e?e.value.replace(/[｜|\n]/g,' ').trim():''},a=g('a'),b2=g('b');
    if(!a||!b2){bmsg=`${F[bk][0][1].split('（')[0].split('，')[0]}和${F[bk][1][1]}都要填`;return}if(bk==='song'&&!PT.ytId(g('c'))){bmsg='YouTube 連結看起來不對，請從 YouTube 按分享複製';return}
    if(bk==='line'&&a.split('／').length>4){bmsg='台詞最多四句';return}const row=F[bk].map(([k])=>g(k)).join('｜').replace(/｜+$/,'');
    bankPut(L=>{if(L.includes(row))return'這題已經加過了';if(L.join('\n').length+row.length>19000)return'這一類已經放滿了';L.push(row)});return false},
  bdel:v=>{if(!confirm('要刪掉這題嗎？'))return false;const q=PT.BANK[bk].filter(q=>q.by===uid())[+v];if(!q)return false;bankPut(L=>{const i=L.findIndex(l=>{const p=PT.parseBank(bk,l)[0];return p&&(bk==='quiz'?p.q===q.q:bk==='line'?p.t===q.t:p.id===q.id)});if(i<0)return'找不到這題';L.splice(i,1)});return false}};
let cur='';const ref=()=>{if(cur)HUB.refresh(cur)};

/* ---------- 每款遊戲的大廳 ---------- */
const names=n=>{const a=(load().nms||[]).slice(0,12);return Array.from({length:n},(_,i)=>PT.nmOf(a[i])||(i?`玩家${i+1}`:PT.myName()||'玩家1'))};
const pnOf=id=>{const d=DEF[id];return clamp((load().pn||4),Math.max(2,d.min),Math.min(12,d.pmax||d.max))};
const beginLocal=(id,m)=>{const o=clean4(optOf(id));delete o._;if(m==='p'){o.pass=1;const n=pnOf(id);PT.local('pass',id,names(n).map((nm,i)=>({id:i+1,nm,av:i?PT.avBot('p'+i+nm):PT.avMe()})),o)}else{if(id==='psong')o.src='tune';if(id==='psing')o.bots=0;PT.solo(id,o)}};
const lobby=(g,pg,go,box)=>{const id=g.id,m=modeOf(id),r=recOf(id),has=T[id][3];cur=id;
  const play1=()=>{if(m==='n'){if(N.st==='room'){if(N.host)PT.setGame(id);levels(PT.GM('party'))}else{levels(PT.GM('party'));PT.create(id)}}else play(g,0)};
  const set=()=>`${has.length>1?`<div class="opr"><span>怎麼玩</span>${seg('md',m,[...has].map(k=>[k,MN[k]]))}</div>`:''}
    ${m==='n'?`<div class="hbp"><h4>每人一支手機</h4><p>${N.st==='room'?`你在 ${N.code} 房間。`:'開房後把房號給家人，大家在「聚會房間」就看得到。'}缺人可以加電腦。</p></div>`:''}
    ${m==='p'?`<div class="hbp"><h4>${pnOf(id)} 個人</h4>${DEF[id].pmax===DEF[id].min?'':`<div class="rw" style="margin-bottom:10px"><button class="bt" data-k="pn" data-v="-1">少一個</button><button class="bt" data-k="pn" data-v="1">多一個</button></div>`}<div class="pnm">${names(pnOf(id)).map((n,i)=>`<input data-nm="${i}" maxlength="8" value="${esc(n)}" aria-label="第 ${i+1} 位的名字">`).join('')}</div></div>`:''}
    ${optRows(id,m)}${(id==='pdraw'||id==='pact')&&optOf(id).cat==='own'?`<div class="hbp"><h4>自己的題目</h4><p>用空格或換行分開，至少 6 個。</p><textarea data-wd>${esc(load().words||'')}</textarea></div>`:''}`;
  const gated=T[id][7],tabs=[['p','玩法',set]];if(gated&&PT.may())tabs.push(['b','親友出題',bankTab]);
  HUB.show(g,pg,go,box,{stats:[[r.n,'玩過'],id==='psing'?[r.b||0,'最高分']:[r.w,'第一名'],[r.bs|0,'最長連贏']],go:[m==='n'?N.st==='room'?'回聚會房間':'開房間':m==='p'?'開始，輪流玩':'開始',play1],tabs,
    on:Object.assign({md:v=>{if(v==='n'&&!PT.can()){if(window.PERM&&PERM.state()==='out')PERM.login();else toastR('連線要先由管理者開通帳號');return false}setMode(id,v)},pn:v=>{save({pn:clamp(pnOf(id)+ +v,Math.max(2,DEF[id].min),Math.min(12,DEF[id].pmax||DEF[id].max))})}},ruOn,bankOn,Object.fromEntries(T[id][5].map(([k])=>['opt.'+k,v=>{setOpt(id,k,v)}]))),
    after(b){b.oninput=e=>{const t=e.target;if(t.dataset.nm!=null){const a=names(12);a[+t.dataset.nm]=t.value;save({nms:a})}else if(t.dataset.wd!=null)save({words:t.value.slice(0,3000)})}}})};
/* 圖示和海報：用遊戲裡的零件拼 */
const ic=(t,c)=>`<rect x="8" y="8" width="60" height="60" rx="16" fill="${c}"/><text x="38" y="50" font-size="32" font-weight="900" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif">${t}</text>`;
const IC={pbig2:'二',holdem:'注',thirteen:'支',pmj:'中',pcolor:'變',psevens:'7',poldmaid:'鬼',predten:'10',psnap:'拍',pliar:'骰',psing:'唱',psong:'♪',pline:'詞',pdraw:'畫',pspy:'誰',pact:'演',pbingo:'25',pnum:'?',pbomb:'爆',pxq:'帥',pgomo:'五',pdark:'暗',party:'聚'};
const TH={pbig2:'felt',holdem:'felt',thirteen:'felt',pmj:'felt',pcolor:'stage',psevens:'felt',poldmaid:'night',predten:'felt',psnap:'tavern',pliar:'tavern',psing:'stage',psong:'stage',pline:'gallery',pdraw:'gallery',pspy:'night',pact:'stage',pbingo:'candy',pnum:'library',pbomb:'city',pxq:'library',pgomo:'gallery',pdark:'tavern',party:'tavern'};
const ALL=PT.ALL={};
L.forEach(([id,name,color,,desc,,how,gate],i)=>{const g=ALL[id]={id,wing:'sandbox',cat:'board',endless:true,hubBack:'回大廳',name,color,desc,icon:ic(IC[id],color),gate,poster:h=>`<rect width="200" height="250" fill="${color}"/>${h.glow?h.glow(100,110,90,.6):''}<text x="100" y="150" font-size="92" font-weight="900" text-anchor="middle" fill="#fff">${IC[id]}</text>`,
    lvName:()=>PT.S&&PT.S.mode==='net'?`房間 ${N.code}`:MN[modeOf(id)],prog(){const r=recOf(id);return r.n?`玩過 ${r.n} 場・第一名 ${r.w} 次`:`<span class="new">全家一起玩</span>`},
    lobby(pg,go,box){lobby(this,pg,go,box)},
    start(n,el,ui){const d=document.createElement('div');el.appendChild(d);if(!(PT.S&&PT.S.mode==='net'&&PT.S.gid===id)){if(PT.S&&PT.S.stop)PT.S.stop();beginLocal(id,modeOf(id)==='s'?'s':'p')}const S=PT.S;PT.mount(d,ui);
      return{destroy(){clearTimeout(S.done);if(S.mode==='net'){S.root=null;S.fresh=true}else{S.stop&&S.stop();if(PT.S===S)PT.S=null}}}}};
  XK.how[id]=how;XK.scn(id,TH[id],70+i);if(!gate)GAMES.push(g)});

/* ---------- 聚會房間 ---------- */
let jc='';
const gname=id=>{const g=ALL[id]||PT.EXT[id]&&GAMES.find(g=>g.id===id);return g?g.name:'還沒選遊戲'};
/* 有自己房間的遊戲：說明人數怎麼分 */
const extTxt=id=>{const m=PT.EXT[id].max,n=N.pl.filter(p=>p.on).length,s=PT.tables(n,m);return n<2?'至少要兩個人，等家人進房再開始。':`按開始，全部人一起過去，不用再打房號。${n>m?m===2?`兩個人一桌，分成 ${s.length} 桌同時打${n%2?'，多一個人先休息，下次優先上場':''}。`:`一間最多 ${m} 人，會分成 ${s.length} 間（${s.join('、')} 人）。`:''}玩完再一起回來。`};
const tripTxt=()=>{const x=PT.myTable();return x&&x.c!=='-'?'回去一起玩':'其他人還在玩'};
const tripBox=()=>{const t=N.trip,nm=i=>esc((N.pl.find(p=>p.id===i)||{nm:'（離開了）'}).nm),me=PT.myTable(),one=t.g.length<2;return`${t.g.map((x,i)=>`<div class="ln"><b>${one?'':`第 ${i+1} ${PT.EXT[t.gid].max===2?'桌':'間'}　`}${x.m.map(nm).join('、')}</b><small>${x.c==='-'?'結束了':x.c?'進行中':'準備中'}</small></div>`).join('')}${t.o.length?`<p>${t.o.map(nm).join('、')} 這次先休息，下次優先上場。</p>`:''}`};
const room=()=>{const h=N.host,G=N.gid&&T[N.gid],list=L.filter(x=>x[3].includes('n')&&(!x[7]||PT.may()));
  const url=PT.link(),qr=PT.QR(url)||'';
  return`<div class="hbp"><div class="prm"><div class="q">${qr}</div><div><div class="cd">${N.code}</div><p>${PT.OPEN?'朋友在首頁按「加入房間」打房號，或掃 QR。':'開通的家人按「加入房間」就看得到這間，也可以打房號或掃 QR。'}</p><button class="bt" data-k="share">傳給朋友</button></div></div></div>
  ${N.asks.map((a,i)=>`<div class="hbp"><h4>${esc(a.nm)} 想進房間</h4><div class="rw"><button class="bt g" data-k="askok" data-v="${i}">讓他進來</button><button class="bt" data-k="askno" data-v="${i}">不要</button></div></div>`).join('')}
  <div class="hbp"><h4>${N.playing?`正在玩 ${gname(N.gid)}`:h?'選一款來玩':`房主選了：${gname(N.gid)}`}</h4>${N.trip?tripBox():''}${N.playing?h?`<div class="rw"><button class="bt" data-k="stop">${N.trip?'全部叫回來':'結束這場'}</button></div>`:'':h?`<div class="pgm">${Object.keys(PT.EXT).filter(k=>GAMES.some(g=>g.id===k)).map(k=>`<button data-k="game" data-v="${k}" class="${N.gid===k?'on':''}">${gname(k)}</button>`).join('')}${list.map(x=>`<button data-k="game" data-v="${x[0]}" class="${N.gid===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>${PT.EXT[N.gid]?`<p>${extTxt(N.gid)}</p>`:''}`:G?`<p>${G[4]}</p>`:''}${!h&&G&&G[5][0]&&G[5][0][2].sum?`<p><b style="color:#ffe2a0">這桌規則：${G[5][0][2].sum(N.opt[G[5][0][0]])}</b></p>${ruHelp?`<div class="mrh">${BK.MR.html(N.opt.ru)}</div>`:''}<div class="rw"><button class="bt" data-k="ruhelp">${ruHelp?'收起算分表':'看怎麼算分'}</button></div>`:''}
  ${h&&N.gid&&PT.lack(N.gid)?`<p class="er">${esc(PT.lack(N.gid))}</p>`:''}${h&&G&&!N.playing?optRows(N.gid,'n')+(DEF[N.gid].bot&&!DEF[N.gid].noFill?botRow():''):''}${N.msg?`<p class="er">${N.msg}</p>`:''}</div>
  <div class="hbp"><h4>${N.pl.filter(p=>p.on).length} 個人在房間</h4>${N.pl.map(p=>`<div class="ppl${p.on?'':' off'}"><i style="background-image:url(${p.av})"></i><b>${p.nm}${p.id===1?'（房主）':''}</b><small>${p.on?`${p.pt|0} 分`:'斷線了'}</small>${h&&p.id!==1?`<button class="bt" data-k="kick" data-v="${p.id}">請離</button>`:''}</div>`).join('')}</div>
  <div class="hbp"><div class="rw"><button class="bt" data-k="leave">${h?'關掉房間':'離開房間'}</button></div></div>`};
const botRow=()=>{const d=DEF[N.gid],n=N.pl.filter(p=>p.on).length,mx=Math.max(0,(d.bmax||d.max)-n),mn=Math.max(0,d.min-n),v=clamp(N.opt.bots==null?Math.max(0,(d.fill||d.min)-n):N.opt.bots|0,mn,mx);if(d.duel)return`<p>${n>2?`先抽兩個人下，其他 ${n-2} 人觀戰，下完輪流上場。`:n<2?'只有你一個人，會先跟電腦下。':'兩個人對下。'}</p>`;return`<div class="opr"><span>加幾個電腦</span>${seg('bots',v,Array.from({length:Math.min(8,mx-mn+1)},(_,i)=>[mn+i,String(mn+i)]))}</div>`};
const idle=()=>{const x=oldR(),old=x&&x.o,R=PT.rooms.filter(r=>!r.mine);
  return`${N.err?`<p class="er">${N.err}</p>`:''}${old?`<div class="hbp"><h4>剛剛的房間 ${old.code}</h4><p>${old.run?`${gname(old.run.id)} 還沒打完，可以接回去。`:'還留著，可以接回去。'}</p><div class="rw"><button class="bt" data-k="resume">回到這間</button></div></div>`:''}
  ${PT.may()?`<div class="hbp"><h4>家人開的房間</h4>${R.length?R.map(r=>`<div class="ln"><b>${r.nm} 的房間<br><small>${r.gid?gname(r.gid):'還在選遊戲'}・${r.n} 人</small></b><button class="bt" data-k="join" data-v="${r.code}">加入</button></div>`).join(''):'<p>現在沒有人開房。你可以開一間，家人這一頁就會看到。</p>'}</div>`:''}
  <div class="hbp"><h4>用房號加入</h4><input data-jc maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="5 個英文或數字" value="${esc(jc)}"><div class="rw"><button class="bt" data-k="join">加入</button></div></div>`};
ALL.party={id:'party',wing:'sandbox',cat:'board',endless:true,hubBack:'回房間',name:'聚會房間',color:'#e0703a',desc:'每人一支手機，一起玩麻將、大老二、象棋、猜歌、你畫我猜、假裝我不在。開一間房，家人直接加入。',icon:ic('聚','#e0703a'),gate:1,
  poster:h=>`<rect width="200" height="250" fill="#e0703a"/><text x="100" y="150" font-size="92" font-weight="900" text-anchor="middle" fill="#fff">聚</text>`,
  prog(){return N.st==='room'?`房間 ${N.code}`:'<span class="new">家人一起連線</span>'},
  lobby(pg,go,box){cur='party';PT.watchRooms(true);const r=N.st==='room',h=N.host,on=N.pl.filter(p=>p.on).length,live=PT.S&&PT.S.mode==='net';
    const g=N.st==='idle'?['開一間房',()=>INV.sheet('new')]:N.st==='conn'?['取消連線',()=>PT.leave()]:N.st==='re'?['離開房間',()=>PT.leave()]:N.playing&&live?['回到牌桌',()=>play(PT.GM(PT.S.gid),0)]:h?[N.trip?tripTxt():N.gid?'開始':'選一款遊戲',()=>{if(N.trip)PT.tripBack();else if(!N.gid)$('lv').querySelector('.pgm').scrollIntoView({behavior:'smooth',block:'center'});else if(!N.playing)PT.begin()}]:N.trip?[tripTxt(),()=>PT.tripBack()]:['等房主開始',()=>{}];
    HUB.show(this,pg,go,box,{stats:r?[[N.code,'房號'],[on,'人'],[(N.pl.find(p=>p.id===N.id)||{}).pt|0,'我的分數']]:[[PT.rooms.length,'間房'],[Object.values(load().rec||{}).reduce((a,x)=>a+x.n,0),'玩過'],[Object.values(load().rec||{}).reduce((a,x)=>a+x.w,0),'第一名']],go:g,
      tabs:[['r','房間',()=>N.st==='idle'?idle():N.st==='room'?room():`<div class="hbp"><h4>${N.st==='re'?'斷線了，正在接回去':N.wait?'等房主讓你進去':'連線中…'}</h4><p>${N.st==='re'?`房間 ${N.code}。房主可能切到別的 App，等他回來就會自動接上。`:N.wait?'房主按「讓他進來」就會進房。':'通常幾秒就好。'}</p></div>`],...(PT.may()?[['b','親友出題',bankTab]]:[])],
      on:Object.assign({join:v=>{PT.join(v||jc);return false},resume:()=>{RBACK.PTY.go();return false},leave:()=>{if(N.host&&N.pl.length>1&&!confirm('關掉房間，大家都會離開，確定嗎？'))return false;PT.leave();return false},share:()=>{INV.share('party','來「聚會房間」一起玩！',N.code).then(t=>t&&toastR(t));return false},kick:v=>{PT.kick(+v);return false},game:v=>{PT.setGame(v);return false},askok:v=>{PT.answer(+v,1);return false},askno:v=>{PT.answer(+v,0);return false},tback:()=>{PT.tripBack();return false},stop:()=>{if(!confirm(N.trip?'大家玩到一半的也會結束，要全部叫回來嗎？':'要結束這一場嗎？'))return false;PT.stopGame();return false},bots:v=>{PT.setGame(N.gid,{bots:+v});return false}},ruOn,bankOn,Object.fromEntries((N.gid&&T[N.gid]?T[N.gid][5]:[]).map(([k])=>['opt.'+k,v=>{setOpt(N.gid,k,v);return false}]))),
      after(b){b.oninput=e=>{if(e.target.dataset.jc!=null){jc=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'');e.target.value=jc}}}})},
  start(n,el,ui){setTimeout(()=>levels(ALL.party),0);return{destroy(){}}}};
XK.how.party=[['t','按「開一間房」，家人在這一頁就看得到，按加入就進來'],['g','房主選遊戲、按開始，換遊戲不用重新加入'],['h','掉線會由電腦先代打，接回來就還給你；整晚的分數會一直累計'],['w','每支手機都要連網路；房主的手機不要關掉']];XK.scn('party',TH.party,99);

/* ---------- 權限變了：遊戲跟著出現或消失 ---------- */
const sync=()=>{const on=PT.may();let ch=false;for(const id in ALL){const g=ALL[id];if(!g.gate)continue;const i=GAMES.indexOf(g),on=id==='party'?PT.can():PT.may();if(on&&i<0){GAMES.push(g);ch=true}else if(!on&&i>=0){GAMES.splice(i,1);ch=true}}
  if(!on){PT.BANK.at=0;PT.BANK.list=[];PT.BANK.song=[];PT.BANK.line=[];PT.BANK.quiz=[];if(curG&&curG.gate&&!(curG.id==='party'&&PT.can())&&!$('home').classList.contains('on'))home()}
  if(ch&&$('home').classList.contains('on'))home();if(PT.can())hash()};
/* 連結或 QR 進來：#pt=房號。還沒登入就先登入，回來再接著加入 */
const PJ='puzzlebox.sync.ptjoin';
const hash=()=>{const m=location.hash.match(/^#pt=([A-Z0-9]{5})$/i);if(m){try{localStorage.setItem(PJ,JSON.stringify([m[1].toUpperCase(),Date.now()]))}catch(e){}history.replaceState(history.state,'',location.pathname+location.search)}
  let j=null;try{j=JSON.parse(localStorage.getItem(PJ))}catch(e){}if(!j||Date.now()-j[1]>9e5)return;
  if(PT.can()){localStorage.removeItem(PJ);levels(ALL.party);PT.join(j[0])}else if(m&&window.PERM){const s=PERM.state();if(s==='out')PERM.login();else if(s==='no')toastR('這個帳號還沒開通，請找管理者')}};
/* 房間有變化就重畫；正在打字先不動 */
let sg='';PT.onUI(()=>{pill();if(cur!=='party'&&!(cur&&modeOf(cur)==='n'))return;const s=JSON.stringify([N.wait,N.asks.map(a=>a.nm),N.trip,N.st,N.code,N.gid,N.opt,N.playing,N.err,N.msg,N.pl.map(p=>[p.id,p.nm,p.on,p.pt,p.av?1:0]),PT.rooms.map(r=>[r.code,r.nm,r.gid,r.n])]);if(s===sg)return;const a=document.activeElement;if(a&&a.closest&&a.closest('#lv')&&/INPUT|TEXTAREA/.test(a.tagName)&&N.st==='idle'&&!N.err)return;sg=s;ref()});
document.body.insertAdjacentHTML('beforeend','<button id="ptpill"></button>');
const P=$('ptpill'),pill=()=>{const S=PT.S,net=S&&S.mode==='net'&&N.playing,at=$('levels').classList.contains('on')&&curG===ALL.party,inG=S&&S.root&&S.root.isConnected,pl=$('play').classList.contains('on');const on=N.st!=='idle'&&!at&&!inG&&(!pl||net);P.classList.toggle('on',on);if(on)P.textContent=net?'回到牌桌':N.trip&&PT.myTable()?PT.myTable().h===N.id?'大家回聚會房間':'回聚會房間':`回房間 ${N.code}`};
P.onclick=()=>{if(N.trip){PT.tripOut();return}if(PT.S&&PT.S.mode==='net'&&N.playing)play(PT.GM(PT.S.gid),0);else levels(ALL.party)};
setInterval(()=>{pill();const at=$('levels').classList.contains('on')&&curG===ALL.party&&!document.hidden;if(N.st!=='conn')PT.watchRooms(at&&N.st==='idle')},1000);
setTimeout(()=>{sync();if(window.PERM)PERM.on(sync);if(!PT.can())hash()},0);
/* 整頁重開（手機把網頁收掉、不小心關掉）：10 分鐘內直接回去，再久就問。跟好友房間用同一張卡片 */
const oldR=RBACK.PTY.get=()=>{const h=PT.oldHost(),g=PT.oldGuest(),host=!!h&&(!g||h.at>g.at),o=host?h:g;return o?{host,o}:null};RBACK.PTY.go=()=>{const x=oldR();levels(ALL.party);if(x)x.host?PT.resume():PT.rejoin()};
setTimeout(()=>{const x=oldR(),{host,o}=x||{};/* 剛才在玩的遊戲房間接得回去：那張卡片就好，聚會房間會跟著接回來 */const s=ROOM.saved();if(!o||s&&o.at<=s.t+6e4||RBACK.inv||!PT.can()||N.st!=='idle'||document.getElementById('rback'))return;
  RBACK.ask({at:o.at,t:'剛才的聚會房間還在等你',c:o.code,b:host&&!o.run?'回到房間':'回到剛才那局',ok:RBACK.PTY.go,no:()=>PT.forget(),live:()=>N.st==='idle'&&PT.can()&&!!(PT.oldHost()||PT.oldGuest())})},1500);addEventListener('hashchange',hash);
})();
