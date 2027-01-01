/* ===== 房間打字聊天 CHAT：聚會房間、星蛇、彎道流星、旋風桌球、假裝我不在共用 =====
   - 走原本的房間連線（PT.chan、ROOM.chan），不經過資料庫、不存檔，關掉房間就沒了。
   - 房主是總機：檢查長度、頻率、有沒有洩漏答案（各遊戲的 mum、hush，寫法見 26t0 開頭），再轉給看得到的人。
   - 訊息：tx 一句話、txn 沒送出去的原因、txl 斷線時漏掉的話。畫面一律用 textContent，不會被當成程式。
   - 打字框跟「罵電腦」同一個（28zw-table-taunt.js），這裡只管傳話、紀錄、靜音、現成短句。
   - 加句子：往 WORD、GAME、NOW 裡加，用 | 分開；{n} 會換成正在等的那個人。 */
const CHAT=(()=>{
const MAX=40,KEEP=50,ST={};
const tidy=x=>String(x==null?'':x).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200c\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').replace(/[\u0300-\u036f]{3,}/g,'').replace(/\s+/g,' ').trim(),cut=x=>[...tidy(x)].slice(0,MAX).join('');
/* ---------- 比對答案：不管空格、標點、全形、大小寫、臺台 ---------- */
const nz=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/臺/g,'台').replace(/[^\p{L}\p{N}]/gu,'');
/* 中文說出六成以上就算，英文要整個字 */
const has=(x,w)=>{const a=nz(x),b=nz(w),L=b.length;if(!L)return false;const k=/^[a-z0-9]+$/.test(b)||L<3?L:Math.max(2,Math.ceil(L*.6));for(let i=0;i+k<=L;i++)if(a.includes(b.slice(i,i+k)))return true;return false};
/* ---------- 現在這支手機在哪個房間 ---------- */
const live=c=>c&&(c.on||c.re);
const cur=()=>{const p=window.PT&&PT.chan,r=ROOM.chan;/* 聚會房間帶大家去玩別款：繼續用聚會房間聊，分桌也聊得到 */if(live(p)&&PT.N.trip)return p;return live(r)?r:live(p)?p:null};
const of=c=>{let s=ST[c.k];if(!s||s.code!==c.code)s=ST[c.k]={code:c.code,log:[],last:0,un:0,mute:load(c),rate:{},gag:new Set(),sent:[],n:0};return s};
/* 靜音名單只記在這支手機、這個房間 */
const SK=c=>'pbchat.'+c.k+c.code,load=c=>{try{return new Set(JSON.parse(sessionStorage.getItem(SK(c))||'[]'))}catch(e){return new Set()}};
const who=(c,id)=>c.pl.find(p=>p.id===id);
/* ---------- 房主：收話、檢查、轉出去 ---------- */
const rate=(s,id,x)=>{const t=Date.now(),r=s.rate[id]||(s.rate[id]={k:5,t,x:'',a:0});r.k=Math.min(5,r.k+(t-r.t)/1600);r.t=t;if(r.k<1)return'講太快了，休息幾秒';if(x===r.x&&t-r.a<5000)return'這句剛剛講過了';r.k--;r.x=x;r.a=t};
const put=(c,s,id,x,to,q)=>{const p=who(c,id);if(!p)return;const m={t:'tx',n:s.n=Math.max(s.n+1,Date.now()),i:id,nm:p.nm,x};if(to)m.p=1;if(q)m.q=1;s.sent.push([m,to]);if(s.sent.length>30)s.sent.shift();
  for(const o of c.pl)if(!to||to.includes(o.id)||o.id===id)o.id===c.me?rx(c,m):c.to(o.id,m)};
let pre=null;/* 現成短句的總表：只能用短句的人，房主要認得出來 */const isPre=(c,x)=>{if(!pre){pre=new Set();const add=o=>{for(const k in o)typeof o[k]==='string'?o[k].split('|').forEach(l=>pre.add(l)):add(o[k])};add([WORD,NOW,GAME])}let y=x;for(const p of c.pl)y=y.split(p.nm).join('{n}');return pre.has(x)||pre.has(y)};
function got(c,id,m){if(!c.host)return;const s=of(c),p=who(c,id),no=e=>id===c.me?rx(c,{t:'txn',e}):c.to(id,{t:'txn',e}),x=cut(typeof m.x==='string'?m.x:'');if(!p||!x)return;
  if(p.gg||s.gag.has(id))return no('房主先不讓你打字');const e=rate(s,id,x);if(e)return no(e);
  const G=c.k==='pt'&&PT.G;let to=null;if(G&&!G.s.over){const i=G.seats.findIndex(q=>q.id===id&&!q.bot),D=PT.DEF[PT.N.gid],k=isPre(c,x);
    if(i>=0&&D.mum){const u=D.mum(G.view(i));if(u&&u.only&&!k)return no(u.t)}
    const h=D.hush&&D.hush(G.s,i,x,G.X,k);if(typeof h==='string')return no(h);if(h&&h.act){G.act(i,h.act);return}if(h&&h.to)to=h.to.map(j=>G.seats[j].id)}
  put(c,s,id,x,to)}
/* 遊戲裡用打字說的話（描述、猜的答案）：泡泡遊戲自己畫，這裡只留紀錄 */
const note=(id,x)=>{const c=PT.chan;if(c.host&&id)put(c,of(c),id,cut(x),null,1)};
const back=(c,id)=>{if(!c.host)return;const l=of(c).sent.filter(([m,to])=>!to||to.includes(id)||m.i===id).slice(-20).map(a=>a[0]);if(l.length)c.to(id,{t:'txl',l})};
/* ---------- 每支手機：收到話 ---------- */
function rx(c,m){const s=of(c);if(m.t==='txn'){TAUNT.warn(cut(m.e));return}if(m.t==='txl'){if(Array.isArray(m.l))m.l.slice(-20).forEach(o=>o&&add(c,s,o,1));ui();return}if(m.t==='tx'){add(c,s,m);ui()}}
function add(c,s,m,old){const n=+m.n||0,x=cut(m.x),id=m.i|0;if(!x||n<=s.last||s.mute.has(id))return;s.last=n;const me=id===c.me,o={id,nm:cut(m.nm).slice(0,8)||'玩家',x,me,p:!!m.p};s.log.push(o);if(s.log.length>KEEP)s.log.shift();if(c!==cur())return;
  const open=TAUNT.room();if(!me&&!open)s.un++;if(old||m.q||open)return;if(!TAUNT.seat(o)&&!seen())feed(o);if(!me)beep(640,.05)}
/* 送出；回傳 false＝沒送，字要留著 */
function say(x){const c=cur();x=cut(x);if(!c||!x)return false;if(!c.on){TAUNT.warn('正在重新連線，接上再送');return false}if(c.host)got(c,c.me,{x});else c.up({t:'tx',x});return true}
const mute=(id,on)=>{const c=cur();if(!c)return;const s=of(c);on?s.mute.add(id):s.mute.delete(id);if(on)s.log=s.log.filter(o=>o.id!==id);try{sessionStorage.setItem(SK(c),JSON.stringify([...s.mute]))}catch(e){}ui()};
const gag=(id,on)=>{const c=cur();if(!c||!c.host||id===c.me)return;const s=of(c),p=who(c,id);on?s.gag.add(id):s.gag.delete(id);if(p)p.gg=on?1:0;c.push();ui()};
/* 現在打字有什麼限制（說明給自己看，真正擋的是房主） */
const S=()=>{const s=window.PT&&PT.S;return s&&s.mode==='net'&&s.v&&s.root&&s.root.isConnected?s:null};
const rule=()=>{const c=cur(),p=c&&who(c,c.me),s=S();if(p&&p.gg)return{only:2,t:'房主先不讓你打字'};if(!s||s.v.over||c.k!=='pt')return null;const D=PT.DEF[s.gid];return D.mum&&D.mum(s.v)||null};
/* ---------- 現成短句 ---------- */
const WORD={
催人:'快一點啦|我泡麵都軟了|等到花都謝了|你是在等公車喔|手機是不是沒電了|還在嗎？有呼吸就好|再想下去要收鐘點費了|我先去洗個澡再回來|等你這一手，我從國小等到畢業|是卡住還是睡著了|先出再後悔啦|你對遊戲也已讀不回喔|這題不用寫申論|倒數三、二、一…好啦再給你三秒|我腳都麻了|外送都到了你還沒好|想這麼久，是在選總統嗎|我的耐心剩 3%',
嘴砲:'就這樣？|你是不是有什麼誤會|先別得意|我讓你的啦|等等你就笑不出來了|精神可嘉，技術再練|我還沒認真耶|輸了不要說沒吃飽|你的自信哪裡買的|嘴巴很會，手呢|不要逼我用左手|我先幫你叫車回家|來啊，互相傷害啊|記住你現在的笑容|敢不敢再說一次|這麼有把握，那碗你洗|你負責嘴，我負責贏|我閉眼睛都可以|你這招我阿公用過了|話不要說太滿，會溢出來',
稱讚:'太神啦|高手在民間|這一手我服|教我教我|請收下我的膝蓋|你是不是偷偷補習|今天的你在發光|可以幫我簽名嗎|這波我給滿分|師父在上，受我一拜|有練過喔|厲害到我想關機|恭喜恭喜|好啦，你最棒|全場最佳就是你|剛剛那下好帥|這個可以放進族譜|手氣真好，借我摸一下',
求饒:'放過我吧|我上有老下有小|手下留情|讓一把會怎樣|拜託拜託|我請你喝飲料|我錯了，真的|給新手一條活路|大哥大姐，有話好說|我投降輸一半|今天是我生日（騙你的）|我已經沒有臉可以丟了|可不可以先欠著|看在宵夜的份上|不要再打了，我會哭|我們不是說好要當好朋友嗎|給我留個全屍',
爆笑:'哈哈哈哈|笑到肚子痛|我剛剛噴茶了|我截圖了|這可以笑一整年|救命，太好笑|旁邊的人以為我瘋了|等一下，讓我笑完|笑到假牙掉出來|剛剛發生什麼事|這什麼神展開|我看了什麼|空氣突然安靜|笑死，這樣也行|鄰居來敲門了|我笑到手機掉了|這段請重播',
表情:'😂|😭|😡|👍|🙏|🎉|😱|🤔|💤|🔥|❤️|👏|😏|🤣|🥲|💪|🙈|🤡',
離開一下:'我去上個廁所|等我一下，有電話|我回來了|可以先暫停嗎|瓦斯還開著，等我|小孩在叫我|門鈴響了，等我|我去倒杯水|手機剩 5%|網路有點卡|先幫我顧一下|垃圾車來了！',
閒聊:'誰要訂飲料|我半糖少冰|宵夜吃什麼|你們那邊有下雨嗎|明天還要上班，再一場就好|說好最後一場，這是第五次了|誰的電視那麼大聲|吃飽沒|今天誰洗碗|大家都還沒睡喔|下次約出來玩|冰箱還有布丁嗎|媽，我在忙啦|過年要多練習|阿嬤說她也要玩'};
const NOW={
host:'我開好了，快進來|還有誰要來|要玩哪一款，大家說|我要按開始囉|人到齊就開|要上廁所的快去|遲到的請喝飲料|想玩哪款先講，晚講就我決定|今天誰都不准早退|再揪一個，比較熱鬧|規則看一下，等等不要說不知道',
guest:'房主快開始啦|我準備好了|換一款好不好|我要玩這款|等一下，還有人要來|我來了我來了|先說好，輸的洗碗|人好少，再揪一下|房主在嗎|這款我不會，教我|大家晚安|今天換誰輸|我熱身完了',
wait:'你們玩到哪了|快點打完，換我|我在外面偷聽|下一場算我一個|誰現在第一名|我先去拿零食|打完叫我一聲',
mine:'讓我想一下|不要催，我在通靈|是我喔？|好難喔|這一步很關鍵，大家安靜|給我十秒|我選擇相信直覺|我手指太粗，等等|先問過祖先|想好了，應該啦|壓力好大，不要看我|再催我就更慢',
slow:'{n}，換你了啦|{n}還在嗎|{n}睡著了喔|{n}快一點，我泡麵軟了|誰去敲{n}的門|{n}是不是去上廁所了|{n}慢慢來，不急（很急）|大家一起幫{n}倒數|{n}，你的手機在等你|{n}想到入定了',
lead:'領先的風景真好|不好意思，手感來了|前面的空氣比較新鮮|我會記得你們的|謝謝大家成全|你們要不要先去休息|有人看到第二名嗎，太遠了',
behind:'我在蹲低，等等要跳了|先贏的是紙，後贏的才是金|我是來交朋友的|還沒結束啦|等我熱身完|劇本不是這樣寫的|先讓你們開心一下|我在後面幫大家斷後|從後面數我是第一',
win:'承讓承讓|低調，低調|獎盃寄到我家|這叫實力|再一場，讓你們報仇|不好意思，順手就贏了|得獎感言可以講多久|謝謝評審，謝謝我的手指|碗就麻煩你們了',
last:'再來一場！剛剛不算|剛剛是我弟在玩|我在讓你們|這局當練習|下一場你們就知道|好啦，碗我洗|我手機太小支，看不清楚|輸得很有風度，有吧|我要申請重播|一定是椅子的問題',
mid:'再來一局|這場好好玩|差一點點而已|下一場換我贏|再一場就睡|恭喜第一名，今天請客|我穩穩地普通|剛剛那段太刺激了',
near:'{n}快出完了！|大家顧一下{n}|不要再讓{n}出了|{n}剩沒幾張，危險|有人擋一下{n}嗎|{n}在偷笑了，快',
nearme:'我快出完囉|你們還好嗎|猜猜看我剩什麼|先幫我準備掌聲|倒數計時開始|不要看我，看牌'};
const GAME={
pbig2:'一直壓我幹嘛|這手牌可以包便當了|二在誰手上，出來面對|黑桃二自首減刑|我只剩小的了|再出對子我真的會哭|這副牌誰洗的|過，我過，我都過|先讓我出一張好嗎|留一手，你懂的|鐵支？不要嚇我|你手上到底還有幾張大的|我的牌只適合看|順子在排隊了',
holdem:'又加注，你真的有嗎|我聞到偷雞的味道|跟了，死就死|籌碼不是這樣丟的|河牌你好狠|我這手牌很會演|你的眼神出賣你了|蓋牌保平安|看一張要這麼貴喔|我是來捐籌碼的|手在抖，是冷氣太強|全下之前先深呼吸|我沒在演，我真的沒牌',
thirteen:'這副可以打槍全桌|排牌比排隊還難|頭墩輕輕放過我|不要打我槍|我排到懷疑人生|尾墩很有料喔|糟糕，排反了|按「幫我排」不丟臉|這牌長得好散|三墩都輸也很整齊|你們都排好了喔|十三張沒有一張聽話',
pmj:'不要碰，讓我摸一張|那張我等到天亮了|小心，有人聽牌了|誰放槍誰請客|又補花，我是花店喔|摸到這張我會哭|你的牌河很可疑|自摸！…還沒啦|上家給點好吃的|我這副七零八落|打這張應該安全吧|你是碰碰車喔|牌搬來搬去還是一樣爛|這張打下去我心好痛',
pcolor:'又換顏色！|叫我抽這麼多，還是朋友嗎|有人忘了喊一張|我手上可以開文具店了|不要再叫我抽了|反轉！回去吃自己|我就是沒有這個顏色啦|手牌比我的頭髮還多|剛剛誰跳過我，記住了|這張留給你，特別版|抽到手軟了',
psevens:'誰把六藏起來，出來|卡人的良心不會痛嗎|我蓋的都是大牌，心好痛|拜託放一張八|黑桃是誰卡的|我知道是你|只剩可以蓋的了|蓋到手軟|有路大家走好嗎|我的牌在塞車|過路費給你，放行吧',
poldmaid:'抽這張，相信我|不要抽那張！（快抽）|鬼不在我這，真的|我的表情很自然吧|你手在抖喔|抽到什麼，講一下嘛|鬼來了鬼來了|恭喜，它是你的了|最左邊那張很不錯|笑那麼開心，鬼走了吼|我什麼都沒有，真的',
predten:'紅的都被你撿光了|桌上沒有我要的|黑桃 A 在哪裡|我來打掃桌面的|留一張紅的給我|撿到發票都沒這麼開心|這張先養著|差一點就能撿|你是不是看得到我的牌|黑的都給我，謝謝喔|今天適合撿東西',
psnap:'誰的手那麼快|我手拍紅了|拍錯了啦！|手指比腦袋快|不要亂騙我|心臟真的要病了|我聽到自己的心跳|是網路慢，不是我慢|預備…拍！|桌子要壞了|剛剛那下是幻覺|眼睛快抽筋了',
pliar:'你騙人的吧|最好是有這麼多顆|我說的都是真的，這句也是|敢抓我嗎|我從來不吹牛（這句就是）|你再往上喊試試看|看我的眼睛|抓下去啦，怕什麼|這樣喊良心過得去嗎|我信你，才怪|我的骰子在偷笑|先喊先贏，後面的自己想辦法|你的語氣很可疑',
psing:'原唱要哭了|這個音也太高了吧|大家一起唱|給點掌聲好嗎|歌詞是自己編的吧|安可！安可！|耳朵好幸福（救命）|這首我會！|走音也是一種風格|麥克風給我|鄰居也會唱了|拍手，不要停|剛剛那句可以當鈴聲',
psong:'這首我媽洗碗都在唱|歌名在嘴邊出不來|這首一出，年齡就露餡了|再放一次嘛|我只會唱副歌|旋律很熟，就是想不起來|誰的手那麼快|KTV 一定會點|給點提示啦|我用哼的可以嗎|耳朵已經站起來了',
pline:'這片我看過一百遍|電視重播到我會背了|這題送分吧|我真的沒看過啦|再給一次機會|第一反應是對的，可惡|演得比本人還像|不要笑，我很認真在演|導演喊卡|這句我用過，被打|爆米花呢|題目在欺負年輕人',
pdraw:'這是什麼啦|畫得很好，但我看不懂|抽象派大師是你|再多畫一點|這是活的嗎|我知道了！…不知道|線條很有想法|可以畫大一點嗎|用猜的比用看的準|畫家哭了|轉過來看有比較像嗎|給個提示啦',
pdrawme:'我畫得很明顯了吧|不要笑我的畫|這是抽象派|再看仔細一點|我盡力了|用心看，不要用眼睛看|不對不對|差一點點了|等一下，還沒畫完|你們想太多了|很像了吧，承認啊|手指太粗，不能怪我',
pspy:'我覺得你怪怪的|不是我，真的不是我|你講得好像在背答案|這描述也太安全了吧|心虛的人先講話|我是好人啦|投我會後悔喔|你眼神飄了|這句可以套在任何東西上|先投再說|剛剛有人停頓三秒|你是不是沒看清楚自己的詞|越解釋越可疑',
pact:'這是在抽筋嗎|再演一次|動作大一點|完全看不懂|最佳演員就是你|隊友快猜|笑到沒辦法猜|時間快到了|這個我會演|有點像又不太像|對面不要偷笑|這身段可以喔',
pactme:'看我的手|不是這個|就是這樣，繼續猜|我盡力了|再想想|好累，流汗了|你們是隊友還是敵人|我演得很清楚了吧|差一點點|換個方向想',
pbingo:'我差一個就連線了|不要喊那個|怎麼都喊我沒有的|我的號碼都在角落睡覺|賓…還沒|連這麼快，有問題喔|喊個吉利的|號碼是誰洗的|中間那格救救我|你是不是在看我的號碼',
pnum:'夾起來了，夾起來了|範圍在呼吸了|我有不好的預感|就是你了，踩下去|命運交給你了|我先幫你想懲罰|安全下莊|手在抖|踩到的要甘願|數學課我都在睡覺|這個範圍很危險喔|深呼吸，慢慢選',
pbomb:'不要傳給我|聽到滴答聲了|快爆了快爆了|你慢慢想沒關係|隨便講一個啊|這個剛剛講過了啦|就是要炸你|傳那麼快幹嘛|我躲遠一點|手機會不會真的燙',
pbombme:'快快快快快|我不想要這個|腦袋一片空白|誰來救我|接好！|等一下等一下|我明明知道，就是講不出來|平常不是這樣的',
pxq:'起手無回喔|這步很毒耶|你的車在看哪裡|先喝口茶|拿走我的馬，我心很痛|你是不是偷看棋譜|我這叫棄車保帥|再兩步你就知道了|你的炮好吵|先讓我後悔三秒|老師傅都這樣下',
pgomo:'你擋得好快|這裡風水不錯|我看到一條路了|不要一直堵我|連線中，請稍候|這格是我先看到的|你漏看了吧，嘿嘿|眼睛看花了|棋盤上都是我的心事|這一顆下得有感情',
pdark:'翻到什麼就是什麼|我翻到的都是小兵|不要靠近我的將|這顆會是什麼呢|運氣棋啦運氣棋|你的炮在瞄誰|跑給你追|縮在角落比較安全|翻下去，不要怕|大的都去你那邊了',
watch:'觀棋不語真君子|我是觀眾，配瓜子|兩位加油|誰輸誰請客|這盤有看頭|站著看腳好痠|我什麼都沒說|下完換我|空氣好緊張|我先選邊站|看得我手好癢',
race:'彎道見|不好意思，借過|誰推我！|煞車是什麼|我在後面吃灰|又撞牆了啦|你的車尾燈好漂亮|我在逛風景，等我|甩尾甩到頭暈|最後一圈拚了|我的車有自己的想法|第一名等一下啦',
pong:'這球有鬼|好球！|擦邊啦|手滑手滑|再來一球|這球會轉彎|我還沒準備好|不要那麼兇|撿球撿到腰痠|換你發球|你手是彈簧喔|剛剛那球我有看到，真的',
serp:'不要撞我|大隻的走開|我好小，放過我|繞圈圈包住你|剛剛誰把我吃了|謝謝你的點心|我只是路過|快長大快長大|後面有人！|又要從頭來了|太擠了啦|你擋到我的路了',
hide:'我變得超像的|不要往這邊走|他來了嗎|這裡沒有人（真的）|我腳麻了|剛剛那個是你吧|安靜，有人過來了|找到你了|躲到自己都找不到自己|這面牆怪怪的|數完了沒|我只是一張椅子|誰在偷笑|不要動，千萬不要動'};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},sp=s=>s?s.split('|'):[];
let wk='',w0=0;
/* 依現在的遊戲和狀況挑 n 句：這款遊戲的約一半，其他看輪到誰、輸贏、剩幾張 */
function nowSay(n){const c=cur();if(!c)return[];const s=S(),A=[];let g='',to='';const live=c.k==='pt'&&PT.N.playing;
  if(s&&c.k==='pt'){const v=s.v,me=v.me,N=i=>s.seats[i].nm,sc=v.sc||v.st,W=v.w||[];g=s.gid;
    if(v.over){const r=v.over.rank,k=r.findIndex(q=>q.i===me),x=k<0?-1:r[k].sc;return mix(sp(x<0&&k<0?NOW.mid:x===r[0].sc?NOW.win:x===r[r.length-1].sc?NOW.last:NOW.mid)).slice(0,n)}
    if(g==='pdraw'&&v.dr===me)g='pdrawme';if(g==='pact'&&v.at===me)g='pactme';if(g==='pbomb'&&v.at===me)g='pbombme';if(['pxq','pgomo','pdark'].includes(g)&&!v.p.includes(me))g='watch';
    const u=rule();if(u&&u.only)return mix(sp(g.endsWith('me')?GAME[g]:WORD.爆笑+'|'+(GAME[g]||''))).slice(0,n);
    if(W.includes(me))A.push(NOW.mine);else if(W.length===1){const k=W[0]+'.'+JSON.stringify(v.w);if(k!==wk){wk=k;w0=Date.now()}to=N(W[0]);if(!s.seats[W[0]].bot){A.push(NOW.slow);if(Date.now()-w0>8000)A.push(NOW.slow)}}
    if(['pbig2','pcolor','psevens','poldmaid'].includes(s.gid)&&v.n){const i=v.n.findIndex((x,j)=>j!==me&&x>0&&x<4);if(v.n[me]>0&&v.n[me]<4)A.push(NOW.nearme);else if(i>=0)A.push(NOW.near.split('{n}').join(N(i)))}
    else if(Array.isArray(sc)&&sc.length>1&&typeof sc[me]==='number'){const o=sc.filter((_,j)=>j!==me);if(sc[me]>Math.max(...o))A.push(NOW.lead);else if(sc[me]<Math.min(...o))A.push(NOW.behind)}
  }else if($('play').classList.contains('on')&&ROOM.st!=='idle')g=INV.kind(ROOM.code);else return mix(sp(live&&c.k==='pt'?NOW.wait:c.host?NOW.host:NOW.guest)).slice(0,n);
  const a=mix(sp(GAME[g])),b=A.length?mix([...new Set(A.flatMap(sp))]):[],h=b.length?Math.ceil(n/2):n,r=mix(a.slice(0,h).concat(b.slice(0,n-Math.min(h,a.length))));return r.map(x=>x.replace('{n}',to))}
const lines=(k,n)=>k==='現在'?nowSay(n):k==='表情'?sp(WORD.表情):mix(sp(WORD[k])).slice(0,n);
/* ---------- 房間頁的聊天卡、角落的聊天鈕、沒有座位可以冒泡泡時的小訊息 ---------- */
document.body.insertAdjacentHTML('beforeend',`<style>
#rccard .l{margin:0 0 10px;min-height:22px}#rccard .l div{font-size:15px;line-height:1.5;overflow-wrap:anywhere;color:#f2f4fb}#rccard .l b{color:#8fd0ff;margin-right:6px;font-size:14px}#rccard .l i{font-style:normal;color:#a3abc6}
#rccard .f{display:block;width:100%;min-height:46px;border:1px solid #2f3856;border-radius:12px;background:#11162a;color:#a3abc6;text-align:left;padding:0 14px;font:600 16px inherit;font-family:inherit}
#rcpill{position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;display:none;min-height:46px;border:0;border-radius:23px;padding:0 18px;background:#1f6fb0;color:#fff;font:700 15px inherit;font-family:inherit;box-shadow:0 4px 16px #000a}#rcpill.on{display:block}
#rcpill.np{z-index:61;bottom:auto;top:calc(env(safe-area-inset-top) + 64px)}
/* 假裝我不在：整個畫面都是 3D，放左上角返回鍵下面（橫拿時放右邊一格） */#rcpill.hg{z-index:9001;right:auto;bottom:auto;left:calc(env(safe-area-inset-left) + 12px);top:calc(env(safe-area-inset-top) + 62px);border-radius:12px;min-height:44px;padding:0 11px;background:#1b1915d9;font-size:14px}
@media (max-height:480px){#rcpill.hg{left:calc(env(safe-area-inset-left) + 86px);top:calc(env(safe-area-inset-top) + 10px)}}
body:has(#hgo) #rcfeed{z-index:9002;top:calc(env(safe-area-inset-top) + 112px)}
#rcfeed{position:fixed;left:10px;right:64px;top:calc(env(safe-area-inset-top) + 64px);z-index:70;pointer-events:none;display:flex;flex-direction:column;align-items:flex-start;gap:5px}
#rcfeed div{max-width:min(300px,100%);background:#e3f2ffee;color:#12263a;font-weight:700;font-size:15px;line-height:1.35;padding:6px 12px;border-radius:14px;box-shadow:0 3px 10px #0008;overflow-wrap:anywhere;transition:opacity .3s}#rcfeed div.x{opacity:0}#rcfeed b{color:#1f6fb0;margin-right:6px}
#pz:not(.net) #pzrc{display:none}
</style><button id="rcpill"></button><div id="rcfeed" aria-live="polite"></div>`);
const E=HUB.esc,pill=$('rcpill');
const card=()=>{const c=window.PT&&PT.chan,s=c&&live(c)?of(c):null,l=s?s.log.slice(-4):[];return`<h4>聊天</h4><div class="l">${l.length?l.map(o=>`<div><b>${E(o.me?'你':o.nm)}</b>${E(o.x)}</div>`).join(''):'<div><i>還沒有人說話，先打聲招呼</i></div>'}</div><button class="f" data-rc>說點什麼，全房都看得到</button>`};
const seen=()=>{const e=$('rccard');if(!e||!$('levels').classList.contains('on'))return false;const b=e.getBoundingClientRect();return b.top<innerHeight-60&&b.bottom>80};
const feed=o=>{const F=$('rcfeed'),d=document.createElement('div'),b=document.createElement('b');b.textContent=o.me?'你':o.nm;d.append(b,o.x);F.appendChild(d);while(F.children.length>3)F.firstChild.remove();setTimeout(()=>{d.classList.add('x');setTimeout(()=>d.remove(),320)},4200+o.x.length*50)};
function ui(){const e=$('rccard');if(e)e.innerHTML=card();TAUNT.sync();tick()}
function tick(){const c=cur(),s=c&&of(c),hg=!!$('hgo'),np=!hg&&!!TAUNT.over(),on=!!c&&(hg||np||$('levels').classList.contains('on')&&!seen()&&!TAUNT.room());if(s&&(seen()||TAUNT.room()))s.un=0;pill.classList.toggle('on',on);pill.classList.toggle('hg',hg);pill.classList.toggle('np',np);if(on)pill.textContent=s.un?`聊天 ${s.un}`:'聊天';TAUNT.sync()}
pill.onclick=()=>TAUNT.toggle();document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-rc]'))TAUNT.open(1)});
setInterval(tick,500);
/* 全房暫停時也能聊 */$('pzgo').insertAdjacentHTML('afterend','<button id="pzrc" class="pzb" data-rc>打字聊天</button>');
const hide=()=>{$('rcfeed').textContent='';if(!$('hgo'))pill.classList.remove('on')};
return{hide,cur,got,rx,back,note,say,mute,gag,rule,lines,cats:()=>['現在',...Object.keys(WORD)],has,nz,card,log:()=>{const c=cur();return c?of(c).log:[]},muted:()=>{const c=cur();return c?[...of(c).mute].map(id=>[id,(who(c,id)||{nm:'離開的人'}).nm]):[]},who:id=>{const c=cur();return c&&who(c,id)},unread:()=>{const c=cur();return c?of(c).un:0},count:()=>{const c=cur();return c?c.pl.filter(p=>p.on!==false&&!p.zz).length:0},my:S,all:()=>({WORD,NOW,GAME})}})();
window.CHAT=CHAT;
