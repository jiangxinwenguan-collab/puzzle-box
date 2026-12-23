/* ========== 第 39 款「怪咖擂台」(id brawl)：參考 App Store《Fight me! Crazy guy clash》玩法的原創版 ==========
   轉盤抽怪咖鬥士 → 自動對打、玩家抓時機放技能（攻／防／補）→ 一層層往上爬，每 10 層頭目。
   創新：對手大招前頭上跳「！」→ 這時按防禦技能＝完美格擋；接力隊伍可換人；6 種擂台機關；對手個性。
   存檔 puzzlebox.brawl；window.__BR 可在 Playwright 自動模擬（auto 模式＋step(dt)）。 */
const BRKEY='puzzlebox.brawl';
const brLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(BRKEY))}catch(e){}if(!s||typeof s!=='object')s={};
  s.fl=s.fl|0;s.best=s.best|0;s.coin=s.coin|0;s.tk=s.tk==null?2:s.tk|0;s.wins=s.wins|0;s.runs=s.runs|0;s.spins=s.spins|0;s.perf=s.perf|0;
  if(!s.own||typeof s.own!=='object')s.own={gramps:{lv:1,st:1,sh:0}};
  if(!Array.isArray(s.team)||!s.team.length)s.team=['gramps'];s.team=s.team.filter(k=>s.own[k]).slice(0,3);if(!s.team.length)s.team=[Object.keys(s.own)[0]];
  if(!s.own[s.sel])s.sel=s.team[0];s.auto=!!s.auto;return s};
const brSave=s=>{try{localStorage.setItem(BRKEY,JSON.stringify(s))}catch(e){}};
const BRR=[['普通','#b8c4d8',1],['稀有','#3ad0ff',1.08],['史詩','#c07bff',1.16],['傳說','#ffb020',1.25]];
const BRSLOT=[0,14,39];/* 第 15 層開第 2 位、第 40 層開第 3 位 */
const brSlots=fl=>BRSLOT.filter(v=>fl>=v).length;
const brLvCost=lv=>Math.round(20+Math.pow(lv,1.5)*6);
const BRSTAR=[0,1,2,3,5];/* 升到下一星要的碎片 */
/* 鬥士：hp/atk/as(普攻間隔)/rg(射程)/mv(走速)；lk 外觀；sk 三個技能；ul 怒氣大招；p 被動 */
const BRF=[
 {k:'gramps',n:'公園阿公',r:0,hp:700,atk:43,as:1.0,rg:42,mv:55,q:'少年仔，阿公年輕時也是練過的！',
  lk:{sk:'#f0c8a0',hr:'#e8e8e8',hs:'bald',tp:'#8a5a3a',bt:'#5a5048',acc:'cane',ex:['mus','glass']},
  sk:[{n:'拐杖連打',ic:'🦯',t:'hit',v:.75,h:3,cd:5},{n:'假摔',ic:'🤕',t:'dodge',v:1.2,cd:8,ctr:1.6},{n:'泡老人茶',ic:'🍵',t:'heal',v:.24,cd:12}],
  ul:{n:'太極推手',t:'hit',v:4,kb:240,st:1.5},pas:'老當益壯：血量低於 30% 攻擊 +40%',p:{low:.4}},
 {k:'auntie',n:'掃地阿姨',r:0,hp:750,atk:39.1,as:1.0,rg:46,mv:55,q:'腳抬起來！我要拖地了！',
  lk:{sk:'#f0c0a0',hr:'#8a4ab0',hs:'perm',tp:'#e06a8a',bt:'#4a5a7a',acc:'mop',ex:['apron']},
  sk:[{n:'拖把勾回來',ic:'🧹',t:'hit',v:1.8,kb:-150,st:.4,cd:5},{n:'濕地板',ic:'💦',t:'shot',v:.5,st:.9,sp:260,cd:9,lo:1,zone:'water'},{n:'擦汗休息',ic:'🧻',t:'heal',v:.2,cd:11}],
  ul:{n:'年終大掃除',t:'hit',v:1.1,h:4,kb:60},pas:'地很滑：普攻 15% 機率讓對手滑倒 0.6 秒',p:{slip:.15}},
 {k:'rider',n:'外送小哥',r:0,hp:730,atk:44.5,as:.85,rg:40,mv:85,q:'您的餐點已送達……用拳頭！',
  lk:{sk:'#e8b890',hr:'#2a2a2a',hs:'helm',hc:'#2ec27e',tp:'#2ec27e',bt:'#3a3a4a',acc:'bag',ex:[]},
  sk:[{n:'機車衝撞',ic:'🛵',t:'hit',v:2.0,kb:160,dash:1,cd:6},{n:'保溫箱擋',ic:'📦',t:'guard',v:.32,cd:9},{n:'能量飲料',ic:'🥤',t:'buff',m:1.5,dur:4,cd:12}],
  ul:{n:'爆單連送',t:'shot',v:.9,h:6,sp:480},pas:'準時送達：走路速度最快，開場先手',p:{fast:1}},
 {k:'salary',n:'加班社畜',r:0,hp:830,atk:48.2,as:1.0,rg:44,mv:60,q:'這是我今天第三杯咖啡了……',
  lk:{sk:'#ecc6a2',hr:'#1e1e28',hs:'side',tp:'#e8ecf4',bt:'#2a3048',acc:'case',ex:['tie','glass']},
  sk:[{n:'公事包甩擊',ic:'💼',t:'hit',v:1.7,st:.6,cd:6},{n:'甩鍋',ic:'🫳',t:'guard',v:.25,rf:.6,cd:10},{n:'咖啡續命',ic:'☕',t:'heal',v:.3,cd:13}],
  ul:{n:'準時下班',t:'buff',m:2,dur:5,sp:1.6},pas:'被罵習慣了：受傷累積怒氣 +50%',p:{rage:1.5}},
 {k:'student',n:'補習班學生',r:0,hp:690,atk:46.9,as:.9,rg:160,mv:58,q:'考完這次我就要打電動！',
  lk:{sk:'#f2cba6',hr:'#2a1a10',hs:'short',tp:'#3a6ad0',bt:'#28324a',acc:'pencil',ex:['glass','pack']},
  sk:[{n:'橡皮擦連射',ic:'✏️',t:'shot',v:.6,h:3,cd:5},{n:'躲到桌下',ic:'🪑',t:'dodge',v:1,cd:8},{n:'熬夜猛讀',ic:'📚',t:'buff',m:1.6,dur:5,cd:13}],
  ul:{n:'期末考爆炸',t:'shot',v:4.2,sp:300,st:1,big:1},pas:'遠距離：站在後面丟東西',p:{}},
 {k:'coach',n:'健身教練',r:0,hp:770,atk:40.3,as:1.05,rg:44,mv:58,q:'再一下！再一下就好！',
  lk:{sk:'#d89a6a',hr:'#3a2414',hs:'short',tp:'#ff7a3a',bt:'#1e2a3e',acc:'bell',ex:['tank']},
  sk:[{n:'啞鈴砸',ic:'🏋️',t:'hit',v:2.1,cd:6},{n:'核心硬撐',ic:'💪',t:'guard',v:.36,cd:9},{n:'高蛋白',ic:'🥛',t:'heal',v:.16,m:1.3,dur:4,cd:12}],
  ul:{n:'深蹲震地',t:'chain',v:3,st:1.2},pas:'肌肉記憶：每次被打攻擊 +2%（最多 +30%）',p:{stack:1}},
 {k:'wrestler',n:'摔角大叔',r:1,hp:830,atk:39,as:1.2,rg:44,mv:50,q:'這一摔，你會記一輩子！',
  lk:{sk:'#e0a070',hr:'#c02030',hs:'mask',tp:'#e8c020',bt:'#c02030',acc:'',ex:['belt','bare']},
  sk:[{n:'過肩抱摔',ic:'🤼',t:'hit',v:2.6,st:1,up:520,kb:200,big:1,cd:7},{n:'鐵布衫',ic:'🛡️',t:'guard',v:.45,cd:10},{n:'摔角怒吼',ic:'📣',t:'debuff',m:.7,dur:6,cd:12}],
  ul:{n:'天降肘擊',t:'hit',v:5,st:1,dash:1},pas:'厚實：受到的傷害 -12%',p:{arm:.12}},
 {k:'boxer',n:'拳擊少女',r:1,hp:840,atk:37.5,as:.6,rg:40,mv:70,q:'左勾、右勾、再一拳！',
  lk:{sk:'#f4cfae',hr:'#d0402a',hs:'pony',tp:'#ffffff',bt:'#2a50c0',acc:'glove',ex:[]},
  sk:[{n:'刺拳連打',ic:'🥊',t:'hit',v:.6,h:5,st:.6,cd:5},{n:'滑步閃身',ic:'💨',t:'dodge',v:.9,ctr:1.2,cd:7},{n:'上勾拳',ic:'⤴️',t:'hit',v:2.3,st:.9,up:620,big:1,cd:8}],
  ul:{n:'百裂拳',t:'hit',v:.6,h:10},pas:'連擊：普攻最快',p:{}},
 {k:'ninja',n:'夜市忍者',r:1,hp:660,atk:38.8,as:.9,rg:140,mv:75,q:'……（其實是賣烤魷魚的）',
  lk:{sk:'#e8c0a0',hr:'#1a1a24',hs:'mask2',tp:'#2a2a3a',bt:'#2a2a3a',acc:'kunai',ex:['scarf']},
  sk:[{n:'手裡劍',ic:'✴️',t:'shot',v:.7,h:3,sp:520,cd:5},{n:'替身術',ic:'🪵',t:'dodge',v:1.2,ctr:1.8,cd:8},{n:'煙霧彈',ic:'💨',t:'debuff',blind:3,dur:3,cd:11}],
  ul:{n:'影分身',t:'summon',sum:{k:'clone',n:2}},pas:'身手敏捷：15% 機率閃過普攻',p:{eva:.15}},
 {k:'zombie',n:'殭屍上班族',r:1,hp:760,atk:39.7,as:1.1,rg:42,mv:42,q:'週一……又是週一……',
  lk:{sk:'#8cc08a',hr:'#3a4a30',hs:'messy',tp:'#7a8aa0',bt:'#3a3a48',acc:'',ex:['tie','rip']},
  sk:[{n:'咬一口',ic:'🧟',t:'hit',v:1.6,ls:.6,cd:6},{n:'屍毒口水',ic:'🤢',t:'shot',v:.3,dot:.5,sp:300,cd:8},{n:'裝死',ic:'💤',t:'dodge',v:1.4,hl:.15,cd:12}],
  ul:{n:'屍群加班',t:'summon',sum:{k:'zom',n:3}},pas:'不死：第一次倒下會以 40% 血復活',p:{rev:.4}},
 {k:'guard',n:'人肉盾牌保全',r:1,hp:1040,atk:29.1,as:1.2,rg:46,mv:45,q:'沒有登記，一律不准進！',
  lk:{sk:'#e6b88e',hr:'#20283a',hs:'cap',hc:'#20406a',tp:'#30508a',bt:'#20283a',acc:'shield',ex:['badge']},
  sk:[{n:'盾牌猛擊',ic:'🛡️',t:'hit',v:1.5,st:.8,cd:6},{n:'舉盾',ic:'🧱',t:'guard',v:.55,cd:8},{n:'登記反彈',ic:'📋',t:'guard',v:.2,rf:1,cd:12}],
  ul:{n:'鋼鐵堡壘',t:'guard',v:1.2,rf:.8,dur:5},pas:'人肉盾牌：護盾吸收量 +50%',p:{shb:.5}},
 {k:'monkey',n:'偷香蕉猴',r:1,hp:730,atk:40.1,as:.75,rg:120,mv:80,q:'吱吱！（你的東西現在是我的）',
  lk:{sk:'#c89060',hr:'#7a4a24',hs:'fur',tp:'#7a4a24',bt:'#7a4a24',acc:'banana',ex:['tail','ears2']},
  sk:[{n:'香蕉皮',ic:'🍌',t:'shot',v:.35,st:1.2,sp:280,lo:1,cd:7},{n:'順手牽羊',ic:'🫴',t:'steal',v:1.2,cd:8},{n:'盪吊燈',ic:'🐒',t:'dodge',v:1.4,cd:9}],
  ul:{n:'猴群鬧場',t:'summon',sum:{k:'mon',n:3}},pas:'手腳快：偷到的護盾和加成歸自己',p:{}},
 {k:'wolf',n:'月夜狼人',r:2,hp:690,atk:35,as:.85,rg:44,mv:70,q:'今晚……月亮好圓啊……',
  lk:{sk:'#8a8a9a',hr:'#5a5a6a',hs:'wolf',tp:'#4a3a5a',bt:'#3a3040',acc:'claw',ex:['tail','snout','rip']},
  sk:[{n:'狼爪撕裂',ic:'🐾',t:'hit',v:.8,h:3,dot:.4,cd:5},{n:'對月嚎叫',ic:'🌕',t:'buff',m:1.4,dur:6,night:1,cd:12},{n:'飛撲',ic:'🐺',t:'hit',v:2.8,dash:1,big:1,cd:8}],
  ul:{n:'血月狂宴',t:'hit',v:.9,h:8,ls:.5},pas:'日夜循環：每 10 秒切換，夜晚攻擊 ×1.35、吸血',p:{night:1}},
 {k:'chef',n:'爆炸主廚',r:2,hp:840,atk:46.4,as:1.0,rg:110,mv:55,q:'火候不夠？那就再加一點！',
  lk:{sk:'#f0c8a6',hr:'#3a2a1a',hs:'chef',tp:'#f4f4f4',bt:'#3a3a3a',acc:'pan',ex:['mus2']},
  sk:[{n:'埋油鍋',ic:'💣',t:'bomb',v:2.6,n2:1,cd:7},{n:'熱油潑灑',ic:'🔥',t:'shot',v:.6,dot:.7,sp:360,cd:7},{n:'平底鍋擋',ic:'🍳',t:'guard',v:.3,cd:9}],
  ul:{n:'滿漢全炸',t:'bomb',v:2.4,n2:4},pas:'料理鼠：炸彈範圍 +30%',p:{}},
 {k:'granny',n:'養貓阿嬤',r:2,hp:770,atk:37,as:1.1,rg:150,mv:50,q:'咪咪們，有人欺負阿嬤！',
  lk:{sk:'#f0c8a8',hr:'#c8c8d0',hs:'bun',tp:'#6a9a5a',bt:'#5a4a6a',acc:'yarn',ex:['glass']},
  sk:[{n:'喵喵出擊',ic:'🐈',t:'summon',sum:{k:'cat',n:2},cd:9},{n:'毛線球',ic:'🧶',t:'shot',v:.8,st:.8,sp:300,cd:6},{n:'唸經',ic:'📿',t:'heal',v:.18,mh:1,cd:11}],
  ul:{n:'貓咪大軍',t:'summon',sum:{k:'cat',n:5}},pas:'貓奴：貓咪攻擊 +30%',p:{}},
 {k:'sparky',n:'閃電水電工',r:2,hp:660,atk:38.4,as:1.0,rg:130,mv:58,q:'你家的電線……我幫你重拉一下。',
  lk:{sk:'#e6b88e',hr:'#2a2a2a',hs:'helm',hc:'#ffd020',tp:'#3a70c0',bt:'#2a3a5a',acc:'wrench',ex:['belt2']},
  sk:[{n:'漏電',ic:'⚡',t:'chain',v:1.6,st:.4,cd:6},{n:'短路火花',ic:'🔌',t:'shot',v:1.9,sp:620,cd:7},{n:'絕緣手套',ic:'🧤',t:'guard',v:.36,cd:9}],
  ul:{n:'城市大停電',t:'chain',v:4,st:1.3},pas:'導電：連鎖閃電打到所有召喚物',p:{}},
 {k:'deity',n:'廟口神偶',r:3,hp:610,atk:27.4,as:1.3,rg:56,mv:40,q:'（鑼鼓喧天，神偶大搖大擺地走來）',
  lk:{sk:'#2a2a2a',hr:'#e0b020',hs:'crown',tp:'#c02a2a',bt:'#e0b020',acc:'flag',ex:['beard','robe']},
  sk:[{n:'甩袖',ic:'🧧',t:'hit',v:2.0,kb:200,cd:6},{n:'鞭炮陣',ic:'🧨',t:'bomb',v:1.4,n2:3,cd:9},{n:'信徒加持',ic:'🙏',t:'heal',v:.18,m:1.3,dur:5,cd:12}],
  ul:{n:'遶境出巡',t:'hit',v:1.4,h:5,kb:80,st:1},pas:'巨大：不會被擊退、暈眩時間減半',p:{heavy:1}},
 {k:'alien',n:'外星觀光客',r:3,hp:640,atk:33,as:.95,rg:170,mv:60,q:'嗶——地球人，請合照。',
  lk:{sk:'#7ae07a',hr:'#7ae07a',hs:'alien',tp:'#c0c8e0',bt:'#8a90b0',acc:'ray',ex:['antenna']},
  sk:[{n:'雷射光線',ic:'🔫',t:'shot',v:1.8,sp:700,cd:6},{n:'綁架光束',ic:'🛸',t:'shot',v:.4,st:1.6,sp:400,cd:9},{n:'縮小槍',ic:'🔬',t:'debuff',m:.55,dur:5,cd:12}],
  ul:{n:'母艦降臨',t:'chain',v:4.5,st:1.2},pas:'科技：技能冷卻 -15%',p:{cdr:.15}},
 {k:'boba',n:'手搖店員',r:0,hp:640,atk:40.5,as:.9,rg:150,mv:62,q:'半糖少冰，珍珠加量！',
  lk:{sk:'#f4cfae',hr:'#5a3a24',hs:'twin',tp:'#7ac0a0',bt:'#3a3a4a',acc:'cup',ex:['apron']},
  sk:[{n:'珍珠連發',ic:'🧋',t:'shot',v:.5,h:4,cd:5},{n:'去冰',ic:'🧊',t:'debuff',m:.75,dur:5,cd:10},{n:'半糖補給',ic:'🥤',t:'heal',v:.2,cd:11}],
  ul:{n:'全糖爆擊',t:'shot',v:3.6,st:1,sp:320,big:1},pas:'手腳俐落：技能冷卻 -10%',p:{cdr:.1}},
 {k:'taxi',n:'小黃司機',r:0,hp:750,atk:42.1,as:1,rg:44,mv:70,q:'要去哪？我知道一條捷徑。',
  lk:{sk:'#e0a878',hr:'#2a2a2a',hs:'short',tp:'#ffd020',bt:'#3a3a48',acc:'wheel',ex:['glass']},
  sk:[{n:'喇叭震耳',ic:'📯',t:'hit',v:1.4,st:.8,cd:6},{n:'繞遠路',ic:'↩️',t:'dodge',v:1.1,ctr:1.4,cd:8},{n:'跳表加價',ic:'💹',t:'buff',m:1.5,dur:5,cd:12}],
  ul:{n:'深夜狂飆',t:'hit',v:4,dash:1,kb:260},pas:'老司機：走路快',p:{fast:1}},
 {k:'postman',n:'郵差大哥',r:0,hp:840,atk:50.3,as:1,rg:150,mv:60,q:'掛號信，要本人簽收喔。',
  lk:{sk:'#e8b890',hr:'#2a2a2a',hs:'cap',hc:'#2a7a3a',tp:'#2a7a3a',bt:'#2a3a2a',acc:'letter',ex:['pack']},
  sk:[{n:'掛號信',ic:'✉️',t:'shot',v:1.4,st:.6,cd:6},{n:'簽收',ic:'🖊️',t:'guard',v:.3,cd:9},{n:'包裹轟炸',ic:'📦',t:'bomb',v:1.8,n2:2,cd:9}],
  ul:{n:'年節爆量',t:'bomb',v:1.6,n2:4},pas:'使命必達：普攻 15% 機率爆擊兩倍',p:{crit:.15}},
 {k:'grill',n:'香腸攤老闆',r:0,hp:900,atk:47.8,as:1,rg:46,mv:55,q:'來來來，比大小贏一支！',
  lk:{sk:'#d89a6a',hr:'#1e1e1e',hs:'short',tp:'#c03a2a',bt:'#2a2a2a',acc:'skewer',ex:['apron','mus']},
  sk:[{n:'香腸串刺',ic:'🌭',t:'hit',v:1.8,dot:.4,cd:6},{n:'骰子比大小',ic:'🎲',t:'hit',v:2.6,big:1,cd:9},{n:'炭火烤一下',ic:'🔥',t:'buff',m:1.4,dur:5,cd:11}],
  ul:{n:'整攤翻桌',t:'hit',v:1.2,h:4,kb:180},pas:'炭火旁長大：被燒傷害減半',p:{fire:.5}},
 {k:'dancer',n:'廣場舞大嬸',r:0,hp:760,atk:35.9,as:.95,rg:56,mv:58,q:'音樂下！大家一起動起來！',
  lk:{sk:'#f0c4a4',hr:'#b03a6a',hs:'perm',tp:'#ff6ab0',bt:'#4a2a5a',acc:'fan',ex:[]},
  sk:[{n:'旋轉扇舞',ic:'🪭',t:'hit',v:.6,h:4,cd:5},{n:'音響開最大',ic:'🔊',t:'debuff',m:.75,dur:5,cd:10},{n:'扇子遮臉',ic:'🪭',t:'guard',v:.32,cd:9}],
  ul:{n:'全村一起跳',t:'summon',sum:{k:'dance',n:3}},pas:'跳不累：每秒回 1% 生命',p:{regen:.01}},
 {k:'keeper',n:'廟公阿伯',r:0,hp:780,atk:39.9,as:1.05,rg:140,mv:50,q:'先擲個筊，看神明怎麼說。',
  lk:{sk:'#e6b88e',hr:'#d8d8d8',hs:'bald',tp:'#8a2a2a',bt:'#2a2a2a',acc:'incense',ex:['glass','beard']},
  sk:[{n:'擲筊',ic:'🌙',t:'shot',v:1.2,st:.7,cd:6},{n:'香爐護身',ic:'🏮',t:'guard',v:.34,cd:9},{n:'平安符',ic:'🧧',t:'heal',v:.26,cd:12}],
  ul:{n:'聖筊三連',t:'shot',v:1.3,h:3,st:.6,big:1},pas:'有保庇：15% 機率閃過普攻',p:{eva:.15}},
 {k:'bento',n:'便當店阿伯',r:0,hp:840,atk:42,as:1.1,rg:46,mv:52,q:'排骨還是雞腿？快點決定！',
  lk:{sk:'#e0a878',hr:'#9a9a9a',hs:'side',tp:'#f4f4f4',bt:'#3a3a3a',acc:'spatula',ex:['apron2']},
  sk:[{n:'鍋鏟拍',ic:'🍳',t:'hit',v:1.9,kb:120,cd:6},{n:'飯菜加量',ic:'🍱',t:'heal',v:.25,cd:11},{n:'炸排骨',ic:'🍖',t:'bomb',v:2,cd:8}],
  ul:{n:'中午尖峰',t:'hit',v:.8,h:6},pas:'吃飽才有力：血量高於 70% 攻擊 +15%',p:{full:.15}},
 {k:'gamer',n:'網咖少年',r:0,hp:610,atk:43.4,as:.8,rg:160,mv:62,q:'等我這局打完……',
  lk:{sk:'#f0d0b0',hr:'#3a2a6a',hs:'messy',tp:'#2a2a3a',bt:'#2a3a5a',acc:'keyboard',ex:['phones']},
  sk:[{n:'連點狂按',ic:'⌨️',t:'shot',v:.45,h:5,sp:600,cd:5},{n:'掛網',ic:'💤',t:'dodge',v:1.1,cd:8},{n:'能量飲',ic:'⚡',t:'buff',m:1.5,sp:1.3,dur:5,cd:12}],
  ul:{n:'超神連殺',t:'shot',v:.7,h:8,sp:700},pas:'手速：普攻 15% 機率爆擊兩倍',p:{crit:.15}},
 {k:'slugger',n:'棒球少年',r:0,hp:710,atk:41.8,as:1,rg:48,mv:62,q:'下一球，全壘打！',
  lk:{sk:'#e8b890',hr:'#2a2a2a',hs:'cap',hc:'#2a4ab0',tp:'#f4f4f4',bt:'#e8e8e8',acc:'bat',ex:[]},
  sk:[{n:'觸擊',ic:'⚾',t:'shot',v:.9,st:.4,sp:520,cd:5},{n:'滑壘',ic:'💨',t:'dodge',v:.9,ctr:1.5,cd:8},{n:'全壘打',ic:'🏏',t:'hit',v:2.4,kb:300,big:1,cd:8}],
  ul:{n:'再見滿貫砲',t:'hit',v:4.4,kb:340,up:300},pas:'打擊手：把對手打去撞牆傷害加倍',p:{wall:1}},
 {k:'cop',n:'交通警察',r:1,hp:760,atk:38.2,as:1,rg:150,mv:58,q:'嗶嗶——你，靠邊停！',
  lk:{sk:'#e6b88e',hr:'#2a2a2a',hs:'cap',hc:'#f4f4f4',tp:'#2a4a8a',bt:'#1a2a4a',acc:'whistle',ex:['vest','badge']},
  sk:[{n:'吹哨',ic:'📢',t:'chain',v:1,st:.9,cd:7},{n:'開罰單',ic:'🧾',t:'shot',v:1.6,sp:520,cd:6},{n:'三角錐',ic:'🚧',t:'guard',v:.36,cd:9}],
  ul:{n:'全面臨檢',t:'debuff',m:.5,blind:3,dur:5},pas:'執法：對手被暈時你傷害 +25%',p:{bully:.25}},
 {k:'fire',n:'消防小隊長',r:1,hp:640,atk:29.2,as:1.05,rg:130,mv:55,q:'哪裡有火，我就往哪裡衝！',
  lk:{sk:'#e0a878',hr:'#2a2a2a',hs:'helm',hc:'#d02a2a',tp:'#d8b040',bt:'#2a2a2a',acc:'hose',ex:['vest']},
  sk:[{n:'強力水柱',ic:'💦',t:'shot',v:1.2,kb:200,zone:'water',cd:6},{n:'防火衣',ic:'🧯',t:'guard',v:.4,cd:9},{n:'破門斧',ic:'🪓',t:'hit',v:2.4,dash:1,big:1,cd:8}],
  ul:{n:'雲梯救援',t:'heal',v:.5,m:1.4,dur:6},pas:'不怕火：火焰與炸彈傷害減半',p:{fire:.5}},
 {k:'nurse',n:'急診護理師',r:1,hp:420,atk:20.8,as:1,rg:140,mv:62,q:'先別動，打一針就好。',
  lk:{sk:'#f4cfae',hr:'#2a1a14',hs:'bun',tp:'#9ad0e8',bt:'#9ad0e8',acc:'syringe',ex:[]},
  sk:[{n:'鎮定劑',ic:'💉',t:'shot',v:.8,st:1.1,sp:480,cd:7},{n:'急救包',ic:'🩹',t:'heal',v:.3,cd:10},{n:'口罩防護',ic:'😷',t:'guard',v:.3,cd:9}],
  ul:{n:'全員點滴',t:'heal',v:.6,mh:1},pas:'醫護：換人上場時，下一位補 20% 血',p:{tag:.2}},
 {k:'sumo',n:'相撲力士',r:1,hp:1030,atk:40,as:1.25,rg:46,mv:44,q:'（拍拍肚子，撒鹽）',
  lk:{sk:'#f0c0a0',hr:'#1a1a1a',hs:'topknot',tp:'#f0c0a0',bt:'#3a3a8a',acc:'',ex:['bare','belt3']},
  sk:[{n:'突張',ic:'🫸',t:'hit',v:.6,h:4,kb:60,cd:5},{n:'撒鹽淨場',ic:'🧂',t:'debuff',blind:2.5,dur:2.5,cd:10},{n:'四股踏',ic:'🦶',t:'chain',v:1.6,st:.9,cd:9}],
  ul:{n:'寄切出場',t:'hit',v:3,kb:420},pas:'穩如泰山：不會被擊退',p:{heavy:1}},
 {k:'mime',n:'默劇演員',r:1,hp:750,atk:39.8,as:.9,rg:46,mv:62,q:'（……）',
  lk:{sk:'#f8f8f8',hr:'#1a1a1a',hs:'beret',tp:'#1a1a1a',bt:'#1a1a1a',acc:'',ex:['stripe']},
  sk:[{n:'隱形牆',ic:'🫥',t:'guard',v:.3,rf:.8,cd:9},{n:'拉隱形繩',ic:'🪢',t:'hit',v:1.4,kb:-220,st:.5,cd:6},{n:'假裝被打',ic:'🎭',t:'dodge',v:1.2,ctr:1.8,cd:9}],
  ul:{n:'無聲謝幕',t:'hit',v:1.1,h:5,st:1},pas:'沉默：對手放大招前的「！」縮短，自己的大招也不會預告',p:{silent:1}},
 {k:'magic',n:'街頭魔術師',r:1,hp:640,atk:36.3,as:1,rg:150,mv:60,q:'請選一張牌，不要給我看。',
  lk:{sk:'#f0c8a8',hr:'#1a1a1a',hs:'tophat',tp:'#2a1a3a',bt:'#1a1a1a',acc:'wand',ex:['cape','mus2']},
  sk:[{n:'飛牌',ic:'🃏',t:'shot',v:.55,h:4,sp:560,cd:5},{n:'鴿子出籠',ic:'🕊️',t:'summon',sum:{k:'dove',n:3},cd:10},{n:'消失術',ic:'🎩',t:'dodge',v:1.3,cd:9}],
  ul:{n:'大變活人',t:'steal',v:3},pas:'障眼法：15% 機率閃過普攻',p:{eva:.15}},
 {k:'skater',n:'滑板少年',r:1,hp:680,atk:40.1,as:.85,rg:44,mv:90,q:'看我的 Kickflip！',
  lk:{sk:'#e8b890',hr:'#e0a020',hs:'beanie',hc:'#e04a2a',tp:'#3a8ac0',bt:'#4a4a4a',acc:'board',ex:[]},
  sk:[{n:'甩尾撞',ic:'🛹',t:'hit',v:1.9,dash:1,kb:160,cd:5},{n:'豚跳',ic:'⤴️',t:'dodge',v:.9,ctr:1.4,cd:7},{n:'空中轉體',ic:'🌀',t:'hit',v:.7,h:3,up:380,cd:8}],
  ul:{n:'極限連招',t:'hit',v:.9,h:6,dash:1},pas:'滑行：走路最快',p:{fast:1}},
 {k:'vamp',n:'吸血鬼房東',r:1,hp:860,atk:46.8,as:1,rg:44,mv:60,q:'房租……該繳了吧？',
  lk:{sk:'#e8e0e8',hr:'#1a1a2a',hs:'slick',tp:'#1a1a2a',bt:'#1a1a2a',acc:'',ex:['cape','fang']},
  sk:[{n:'催租咬',ic:'🦇',t:'hit',v:1.6,ls:.7,cd:6},{n:'化成蝙蝠',ic:'🦇',t:'dodge',v:1.2,hl:.1,cd:9},{n:'漲房租',ic:'📈',t:'debuff',m:.7,dur:6,cd:11}],
  ul:{n:'蝙蝠群',t:'summon',sum:{k:'bat',n:4}},pas:'吸血：普攻吸血 10%，但白天攻擊 -10%',p:{ls:.1,day:.1}},
 {k:'mummy',n:'木乃伊考古學家',r:2,hp:660,atk:31.8,as:1,rg:120,mv:50,q:'這具木乃伊……就是我自己。',
  lk:{sk:'#d8ccb0',hr:'#d8ccb0',hs:'wrap',tp:'#d8ccb0',bt:'#c8bca0',acc:'',ex:['bandage']},
  sk:[{n:'繃帶拉扯',ic:'🎗️',t:'shot',v:1.2,kb:-260,st:.6,sp:480,cd:6},{n:'詛咒',ic:'🪲',t:'shot',v:.4,dot:1,sp:360,cd:7},{n:'重新包紮',ic:'🩹',t:'heal',v:.28,cd:11}],
  ul:{n:'金字塔崩落',t:'bomb',v:1.8,n2:5},pas:'千年不壞：第一次倒下以 30% 血復活',p:{rev:.3}},
 {k:'robo',n:'掃地機器人',r:2,hp:690,atk:30.3,as:.9,rg:60,mv:56,q:'嗶。偵測到灰塵。開始清除。',
  lk:{sk:'#c8ccd8',hr:'#3a3a4a',hs:'robot',tp:'#8a90a8',bt:'#5a6078',acc:'vac',ex:['antenna2']},
  sk:[{n:'強力吸入',ic:'🌀',t:'hit',v:1.3,kb:-240,st:.5,cd:6},{n:'自動回充',ic:'🔋',t:'heal',v:.3,cd:11},{n:'防撞感應',ic:'📡',t:'guard',v:.4,cd:9}],
  ul:{n:'全屋清掃',t:'hit',v:.7,h:8,kb:30},pas:'金屬外殼：受到傷害 -12%',p:{arm:.12}},
 {k:'hopper',n:'跳跳殭屍',r:2,hp:840,atk:43.3,as:1.05,rg:46,mv:50,q:'（雙手平舉，一跳一跳靠近）',
  lk:{sk:'#a8c8a0',hr:'#1a1a1a',hs:'qing',tp:'#3a2a6a',bt:'#3a2a6a',acc:'',ex:['talis','arms']},
  sk:[{n:'跳壓',ic:'🦘',t:'hit',v:2.2,up:200,st:.6,cd:6},{n:'符咒定身',ic:'📜',t:'shot',v:.5,st:1.5,sp:400,cd:9},{n:'屏住呼吸',ic:'😶',t:'dodge',v:1.3,cd:9}],
  ul:{n:'百鬼夜跳',t:'summon',sum:{k:'zom',n:4}},pas:'殭屍跳：每次普攻都會往前跳近',p:{hop:1}},
 {k:'pirate',n:'海盜船長',r:2,hp:930,atk:46.7,as:1,rg:48,mv:58,q:'寶藏是我的，擂台也是我的！',
  lk:{sk:'#d89a6a',hr:'#1a1a1a',hs:'tricorn',tp:'#8a1a1a',bt:'#2a2a3a',acc:'saber',ex:['patch','beard']},
  sk:[{n:'彎刀連斬',ic:'🗡️',t:'hit',v:.8,h:3,cd:5},{n:'船砲轟擊',ic:'💣',t:'bomb',v:2.2,n2:2,cd:8},{n:'蘭姆酒',ic:'🍾',t:'heal',v:.2,m:1.3,dur:5,cd:11}],
  ul:{n:'全砲齊發',t:'bomb',v:1.8,n2:6},pas:'掠奪：打倒對手後回 25% 血',p:{loot:.25}},
 {k:'rocker',n:'搖滾吉他手',r:2,hp:690,atk:36.5,as:.95,rg:150,mv:60,q:'音量開到十一！',
  lk:{sk:'#f0c8a8',hr:'#1a1a1a',hs:'mohawk',tp:'#1a1a1a',bt:'#3a3a5a',acc:'guitar',ex:['studs']},
  sk:[{n:'破音和弦',ic:'🎸',t:'chain',v:1.4,st:.5,cd:6},{n:'跳水',ic:'🤘',t:'hit',v:2.4,dash:1,up:260,big:1,cd:9},{n:'安可',ic:'🎤',t:'buff',m:1.6,dur:5,cd:12}],
  ul:{n:'砸吉他',t:'hit',v:5,st:1.4,big:1},pas:'聲波：普攻是會穿透的音符',p:{}},
 {k:'ghost',n:'宿舍阿飄',r:2,hp:620,atk:42,as:.95,rg:130,mv:65,q:'你……佔到我的床位了……',
  lk:{sk:'#e8f0ff',hr:'#1a1a2a',hs:'long',tp:'#f4f8ff',bt:'#f4f8ff',acc:'',ex:['robe','float']},
  sk:[{n:'冷風吹',ic:'🌬️',t:'shot',v:.9,dot:.6,sp:300,cd:6},{n:'穿牆',ic:'👻',t:'dodge',v:1.6,ctr:1.2,cd:9},{n:'關燈',ic:'🌑',t:'debuff',blind:4,dur:4,cd:11}],
  ul:{n:'半夜敲門',t:'hit',v:1,h:6,st:.3},pas:'飄著走：30% 機率閃過普攻、不會踩到水灘',p:{eva:.3,float:1}},
 {k:'typhoon',n:'颱風阿伯',r:3,hp:510,atk:25.7,as:1,rg:130,mv:60,q:'明天放不放假？看我心情。',
  lk:{sk:'#d8e8f0',hr:'#8aa0c0',hs:'swirl',tp:'#3a5a8a',bt:'#2a3a5a',acc:'umbrella',ex:['beard']},
  sk:[{n:'強陣風',ic:'🌪️',t:'shot',v:1.3,kb:320,sp:420,cd:6},{n:'暴雨',ic:'🌧️',t:'chain',v:1.4,st:.5,cd:8},{n:'颱風眼',ic:'🌀',t:'dodge',v:1.4,ctr:2,cd:9}],
  ul:{n:'停班停課',t:'chain',v:3.5,st:2},pas:'起風：把對手吹去撞牆傷害加倍',p:{wall:1}},
 {k:'dragon',n:'舞龍隊長',r:3,hp:620,atk:28.9,as:.95,rg:56,mv:62,q:'龍頭在這！鑼鼓準備！',
  lk:{sk:'#e8b890',hr:'#1a1a1a',hs:'band',tp:'#e02a2a',bt:'#ffd040',acc:'dragon',ex:['vest2']},
  sk:[{n:'龍頭甩尾',ic:'🐉',t:'hit',v:.9,h:3,kb:80,cd:5},{n:'噴火',ic:'🔥',t:'shot',v:1.1,dot:.8,sp:380,zone:'fire',cd:8},{n:'鑼鼓助陣',ic:'🥁',t:'buff',m:1.5,dur:6,cd:12}],
  ul:{n:'金龍出巡',t:'summon',sum:{k:'dseg',n:5}},pas:'喜氣：每秒回 1% 生命',p:{regen:.01}},
 {k:'mecha',n:'機甲阿嬤',r:3,hp:780,atk:31.3,as:1.15,rg:150,mv:45,q:'阿嬤的孫子幫我改的，很好用喔。',
  lk:{sk:'#f0c8a8',hr:'#d8d8d8',hs:'bun',tp:'#7a8aa8',bt:'#5a6a88',acc:'cannon',ex:['mech','glass']},
  sk:[{n:'追蹤飛彈',ic:'🚀',t:'bomb',v:1.6,n2:3,cd:8},{n:'機甲裝甲',ic:'🛡️',t:'guard',v:.45,cd:9},{n:'加熱粥',ic:'🍲',t:'heal',v:.25,cd:11}],
  ul:{n:'阿嬤全火力',t:'shot',v:.8,h:10,sp:600},pas:'鋼鐵之軀：不會被擊退，受到傷害 -10%',p:{heavy:1,arm:.1}},
 {k:'chrono',n:'時間旅人',r:3,hp:520,atk:28.6,as:.9,rg:140,mv:66,q:'我從十分鐘後來的，你會輸。',
  lk:{sk:'#f0d0b0',hr:'#e8e8f0',hs:'long',tp:'#3a2a7a',bt:'#2a2a4a',acc:'clock',ex:['cape','glass']},
  sk:[{n:'時間停止',ic:'⏸️',t:'shot',v:.6,st:2,sp:500,cd:10},{n:'倒轉',ic:'⏪',t:'heal',v:.35,cd:11},{n:'加速',ic:'⏩',t:'buff',m:1.4,sp:1.6,dur:5,cd:12}],
  ul:{n:'時空裂縫',t:'chain',v:3.5,st:1.5},pas:'預知未來：技能冷卻 -20%',p:{cdr:.2}}
];
const BRMAP={};BRF.forEach(f=>BRMAP[f.k]=f);
/* 每人專屬普攻：m 近戰（fx 揮擊樣式）、p 飛行物（pk 樣子）、z 電擊、b 光束；every＝每第幾下觸發特殊效果 */
const BRBA={gramps:{t:'m',fx:'arc',c:'#d8a060',trip:.2,d:'拐杖畫弧，20% 絆倒對手'},
  auntie:{t:'m',fx:'wide',c:'#bfe8ff',w:70,zone:'water',every:4,d:'拖把掃一大片（連召喚物一起），每 4 下在地上留一灘水，踩到會滑倒'},
  rider:{t:'m',fx:'dash',c:'#2ec27e',every:3,m2:1.5,kb:110,d:'每 3 下騎車衝撞一次'},
  salary:{t:'m',fx:'arc',c:'#8a5a2a',every:4,st:.5,d:'公事包甩擊，每 4 下敲暈 0.5 秒'},
  student:{t:'p',pk:'eraser',sp:480,d:'丟會轉的橡皮擦'},
  coach:{t:'m',fx:'slam',c:'#ffb070',w:50,m:1.1,d:'啞鈴往地上砸，震到前面一小片'},
  wrestler:{t:'m',fx:'grab',c:'#ffd040',every:4,d:'每 4 下抓起來摔：對手飛上天、撞牆再扣血'},
  boxer:{t:'m',fx:'jab',c:'#ff5a5a',d:'一、二、三連拳，第三拳重擊打飛'},
  ninja:{t:'p',pk:'star',sp:580,pierce:1,d:'手裡劍會穿透，一路打到後面的召喚物'},
  zombie:{t:'m',fx:'bite',c:'#8cff8a',ls:.12,d:'咬人吸血 12%'},
  guard:{t:'m',fx:'bash',c:'#9fc0ff',kb:70,d:'盾牌推人，把對手推開'},
  monkey:{t:'p',pk:'banana',sp:300,arc:1,d:'香蕉拋物線丟過去'},
  wolf:{t:'m',fx:'claw',c:'#ffffff',h:2,d:'左右爪連抓兩下'},
  chef:{t:'p',pk:'oil',sp:380,zone:'fire',every:3,d:'潑熱油，每 3 下在地上燒起一片火'},
  granny:{t:'p',pk:'yarn',sp:240,arc:1,bounce:1,d:'毛線球會在地上彈跳'},
  sparky:{t:'z',c:'#bff4ff',st:.3,ch:.25,d:'電一下馬上打到，25% 麻痺 0.3 秒'},
  deity:{t:'m',fx:'wide',c:'#ffd447',w:84,kb:50,d:'大袖一甩，前面全部打到'},
  alien:{t:'b',c:'#7ae0ff',d:'雷射光束瞬間命中'},
  boba:{t:'p',pk:'pearl',sp:420,every:3,dbl:1,d:'彈珍珠，每 3 下一次射兩顆'},
  taxi:{t:'m',fx:'dash',c:'#ffd020',every:3,m2:1.5,kb:120,d:'每 3 下踩油門衝撞'},
  postman:{t:'p',pk:'letter',sp:440,d:'射信封，偶爾爆擊'},
  grill:{t:'m',fx:'arc',c:'#c05a2a',zone:'fire',every:5,d:'香腸串戳，每 5 下烤出一片炭火'},
  dancer:{t:'m',fx:'wide',c:'#ff9fd8',w:64,d:'扇子轉圈掃一片'},
  keeper:{t:'p',pk:'moon',sp:300,arc:1,d:'丟筊杯，拋物線飛過去'},
  bento:{t:'m',fx:'bash',c:'#f4f4f4',kb:80,d:'鍋鏟拍飛'},
  gamer:{t:'p',pk:'key',sp:620,d:'按鍵帽飛出去，速度最快'},
  slugger:{t:'m',fx:'arc',c:'#e0c080',every:4,m2:1.4,evkb:280,d:'球棒揮擊，每 4 下全力揮棒把人打去撞牆'},
  cop:{t:'p',pk:'ticket',sp:480,every:4,st:.5,d:'丟罰單，每 4 張讓對手愣住'},
  fire:{t:'b',c:'#7ad8ff',zone:'water',every:4,d:'水柱直射，每 4 下地上積水'},
  nurse:{t:'p',pk:'pill',sp:460,heal:.03,d:'丟藥丸，打中時自己回 3% 血'},
  sumo:{t:'m',fx:'jab',c:'#f0c0a0',d:'突張三連，第三下推飛'},
  mime:{t:'m',fx:'bash',c:'#ffffff',d:'推出隱形牆'},
  magic:{t:'p',pk:'card',sp:560,d:'射撲克牌'},
  skater:{t:'m',fx:'dash',c:'#3a8ac0',every:2,m2:1.3,kb:90,d:'每 2 下踩板衝過去'},
  vamp:{t:'m',fx:'bite',c:'#ff3a5a',d:'咬人吸血'},
  mummy:{t:'p',pk:'wrap',sp:420,every:3,pull:1,d:'甩繃帶，每 3 下把對手拉過來'},
  robo:{t:'m',fx:'slam',c:'#c8ccd8',w:44,d:'轉圈吸塵，震到一小片'},
  hopper:{t:'m',fx:'bash',c:'#a8c8a0',d:'雙手平舉往前跳撞'},
  pirate:{t:'m',fx:'arc',c:'#e0e0f0',every:4,st:.4,d:'彎刀揮砍，每 4 下砍到愣住'},
  rocker:{t:'p',pk:'note',sp:420,pierce:1,d:'音符聲波，會穿透'},
  ghost:{t:'p',pk:'wisp',sp:260,dot:.3,d:'飄出鬼火，打中會一直凍傷'},
  typhoon:{t:'p',pk:'wind',sp:380,kb:110,d:'小旋風，把人往後吹'},
  dragon:{t:'m',fx:'wide',c:'#ff5a2a',w:70,d:'龍身一甩打一大片'},
  mecha:{t:'p',pk:'shell',sp:340,arc:1,d:'迫擊砲拋物線轟過去'},
  chrono:{t:'z',c:'#c0a0ff',st:.3,ch:.2,d:'時光閃電，20% 讓對手停頓'}};
/* 召喚物 */
const BRMIN={cat:{n:'貓',hp:.12,atk:.45,lk:{sk:'#ff9f40',hr:'#ff9f40',hs:'cat',tp:'#ff9f40',bt:'#ff9f40',ex:['tail','ears2']}},
  clone:{n:'分身',hp:.18,atk:.5,lk:BRF[8].lk},zom:{n:'小殭屍',hp:.16,atk:.45,lk:BRF[9].lk},mon:{n:'小猴',hp:.12,atk:.45,lk:BRF[11].lk},
  gym:{n:'健身會員',hp:.14,atk:.4,lk:BRF[5].lk},sec:{n:'管委會保全',hp:.2,atk:.35,lk:BRF[10].lk},
  dance:{n:'舞伴',hp:.13,atk:.4,lk:{sk:'#f0c4a4',hr:'#3a3a3a',hs:'perm',tp:'#ffb040',bt:'#4a2a5a',ex:[]}},dove:{n:'鴿子',hp:.08,atk:.4,lk:{sk:'#f4f4f4',hr:'#f4f4f4',hs:'cat',tp:'#f4f4f4',bt:'#d8d8d8',ex:[]}},
  bat:{n:'蝙蝠',hp:.08,atk:.38,lk:{sk:'#3a2a4a',hr:'#3a2a4a',hs:'cat',tp:'#3a2a4a',bt:'#2a1a3a',ex:[]}},dseg:{n:'金龍',hp:.12,atk:.5,lk:{sk:'#ffd040',hr:'#e02a2a',hs:'cat',tp:'#ffd040',bt:'#e02a2a',ex:['tail']}}};
/* 頭目：每 10 層一個，靠階段變化與新招變強（不只數值） */
const BRB=[
 {b:'coach',n:'肌肉王館長',hp:1.6,atk:.9,ph:[{at:.66,say:'暖身結束！',buff:1.35},{at:.33,say:'會員們上！',sum:{k:'gym',n:3}}]},
 {b:'chef',n:'夜市雞排王',hp:1.6,atk:.95,ph:[{at:.66,say:'大火快炒！',skill:{n:'油鍋雨',ic:'🔥',t:'bomb',v:1.6,n2:3,cd:6}},{at:.33,say:'今晚加碼！',fast:.7}]},
 {b:'guard',n:'管委會主委',hp:1.8,atk:.9,ph:[{at:.66,say:'叫保全！',sum:{k:'sec',n:2}},{at:.33,say:'依規定反彈！',shield:.4}]},
 {b:'wolf',n:'血月狼王',hp:1.6,atk:1,ph:[{at:.66,say:'月亮出來了……',night:1},{at:.33,say:'嗷嗚——！',buff:1.3,fast:.8}]},
 {b:'deity',n:'千歲神偶',hp:1.5,atk:.9,ph:[{at:.66,say:'起駕！',sum:{k:'sec',n:2}},{at:.33,say:'神威顯赫！',skill:{n:'天降鞭炮',ic:'🧨',t:'bomb',v:1.3,n2:3,cd:7}}]},
 {b:'alien',n:'外星艦長',hp:1.3,atk:.9,ph:[{at:.66,say:'啟動護盾。',shield:.35},{at:.33,say:'呼叫艦隊。',sum:{k:'clone',n:3}}]}
];
const BRAR=[['公園廣場','麵包從天而降，點它幫自己補血'],['夜市巷口','每 10 秒日夜交替，狼人晚上超兇'],['大樓頂樓','強風會把所有人吹向一邊'],['施工工地','地上出現影子就快閃，磚塊會砸下來'],['老澡堂','地板超滑，被打飛得更遠'],['冠軍擂台','觀眾會丟道具進場，搶先點下去']];
const BRPER={brute:['莽夫','技能一好就放，不防守'],turtle:['龜派','看到你蓄力就舉盾'],medic:['補師','血少就補，開場帶護盾'],sly:['狡猾','會閃你的大招，等你防禦冷卻才出手'],berserk:['狂暴','血量低於 40% 攻擊和速度暴增']};
const brPers=(f,R)=>{const L=['brute'];if(f>=5)L.push('turtle');if(f>=15)L.push('medic');if(f>=28)L.push('sly');if(f>=45)L.push('berserk');return L[Math.floor(R()*L.length)]};
const brRng=n=>{let a=(n*9301+49297)%233280||7;return()=>{a=(a*16807)%2147483647;return a/2147483647}};
/* 第 f 層的敵隊（純邏輯，可 node 模擬） */
function brFoes(f){const R=brRng(f*13+5),boss=f%10===9,cnt=boss?(f>=79?2:1):brSlots(f);const out=[];
  const lvl=1+f*.55;
  if(boss){const B=BRB[Math.floor(f/10)%BRB.length];out.push({k:B.b,lv:lvl,st:1+Math.min(4,Math.floor(f/40)),boss:B,pers:f<15?'brute':brPers(f,R)})}
  while(out.length<cnt){const q=R(),rr=f<8?0:q<Math.min(.5,.08+f*.006)?(q<Math.min(.07,f*.0008)?3:q<Math.min(.22,.03+f*.003)?2:1):0;
    const pool=BRF.filter(x=>x.r===rr);const d=pool[Math.floor(R()*pool.length)];out.push({k:d.k,lv:Math.max(1,lvl-rr*2.5),st:1+Math.min(4,Math.floor(f/35)),pers:brPers(f,R)})}
  return out}
function brStats(d,lv,st,boss,f){const m=(1+.1*(lv-1))*(1+.15*(st-1))*(boss?Math.min(1.12,BRR[d.r][2]):BRR[d.r][2])*(f!=null&&f<5?.72+.056*f:1);return{hp:Math.round(d.hp*m*(boss?boss.hp:1)),atk:d.atk*m*(boss?boss.atk:1)}}
const brPow=(d,lv,st)=>{const s=brStats(d,lv,st);return Math.round(s.hp*.5+s.atk*12/d.as)};
/* ---------- 像素人物 ---------- */
function brFig(c,L,pose,ph,flash){
  const R=(x,y,w,h,col)=>{c.fillStyle=flash?'#ffffff':col;c.fillRect(x,y,w,h)};const ex=L.ex||[],sk=L.sk,dk=shade(sk,-.22),tp=L.tp,bt=L.bt,shoe='#241c2a',hr=L.hr;
  let la=0,lb=0;if(pose==='walk'){la=ph?1:-1;lb=-la}
  if(ex.includes('tail')){R(0,13,3,2,hr);R(-1,10,2,4,hr)}
  if(ex.includes('cape')){R(1,9,4,13,'#8a1a2a');R(1,9,4,1,'#c02a3a')}
  if(ex.includes('robe')){R(3,16,11,7,bt);R(3,22,11,1,shade(bt,-.3))}else{R(5+la,17,3,6,bt);R(9+lb,17,3,6,bt);R(4+la,23,4,1,shoe);R(9+lb,23,4,1,shoe)}
  if(ex.includes('pack')){R(1,10,3,7,'#c0402a');R(1,10,3,1,'#e06a4a')}
  if(L.acc==='bag'){R(0,8,5,8,'#e83a3a');R(0,8,5,1,'#ff7a6a');R(1,11,3,2,'#fff')}
  R(4,10,9,8,ex.includes('bare')?sk:tp);R(4,17,9,1,shade(tp,-.3));
  if(ex.includes('tank')){R(4,10,2,4,sk);R(11,10,2,4,sk)}
  if(ex.includes('bare')){R(4,13,9,1,dk);R(4,16,9,2,bt)}
  if(ex.includes('tie')){R(8,10,1,5,'#c03040');R(7,10,3,1,'#c03040')}
  if(ex.includes('apron')){R(5,12,7,6,'#f4f0e8');R(7,13,3,2,'#ffb0c0')}
  if(ex.includes('belt')){R(4,15,9,2,'#ffd040');R(7,15,3,2,'#fff2a0')}
  if(ex.includes('belt2')){R(4,15,9,1,'#5a3a1a');R(10,15,2,2,'#c0c0c0')}
  if(ex.includes('badge')){R(10,12,2,2,'#ffd040')}
  if(ex.includes('rip')){R(6,13,1,2,shade(tp,-.4));R(10,15,2,1,shade(tp,-.4))}
  if(ex.includes('apron2')){R(5,12,7,6,'#e8e8e8')}
  if(ex.includes('vest')){R(4,10,2,7,'#d8ff3a');R(11,10,2,7,'#d8ff3a');R(4,14,9,1,'#d8ff3a')}
  if(ex.includes('vest2')){R(5,10,7,7,'#ffd040');R(8,10,1,7,'#e02a2a')}
  if(ex.includes('belt3')){R(4,15,9,3,'#f4f4f4')}
  if(ex.includes('stripe')){for(let k=0;k<4;k++)R(4,10+k*2,9,1,'#f4f4f4')}
  if(ex.includes('studs')){R(5,11,1,1,'#c0c0c0');R(11,11,1,1,'#c0c0c0');R(5,14,1,1,'#c0c0c0')}
  if(ex.includes('bandage')){R(4,12,9,1,'#b8ac90');R(4,15,9,1,'#b8ac90')}
  if(ex.includes('mech')){R(3,9,11,9,'#7a8aa8');R(4,11,9,5,'#5a6a88');R(5,12,7,3,shade(sk,0));R(2,8,2,4,'#ffd040');R(13,8,2,4,'#ffd040')}
  if(ex.includes('scarf')){R(4,9,9,2,'#c02030');R(3,10,2,4,'#c02030')}
  /* 後手 */
  R(3,11,2,5,shade(ex.includes('bare')?sk:tp,-.2));R(3,16,2,1,sk);
  /* 頭 */
  const hy=pose==='atk'?2:2;R(4,hy,9,8,sk);R(4,hy+7,9,1,dk);
  if(ex.includes('snout')){R(11,hy+4,4,3,shade(sk,.1));R(14,hy+4,1,1,'#1a1420');R(12,hy+7,3,1,'#fff')}
  const eye=pose==='ko'?'#1a1420':'#1a1420';
  if(pose==='ko'){R(9,hy+4,2,1,eye);R(6,hy+4,2,1,eye)}else{R(10,hy+3,1,2,eye);R(7,hy+3,1,2,eye);if(L.hs==='alien'){R(6,hy+3,3,3,'#101018');R(10,hy+3,3,3,'#101018');R(7,hy+3,1,1,'#fff');R(11,hy+3,1,1,'#fff')}}
  if(ex.includes('glass')){R(6,hy+3,3,2,'#ffffff55');R(9,hy+3,3,2,'#ffffff55');R(6,hy+3,6,1,'#1a1420')}
  if(ex.includes('mus')){R(8,hy+6,4,1,hr)}if(ex.includes('mus2')){R(7,hy+6,6,1,'#3a2a1a')}if(ex.includes('beard')){R(5,hy+6,8,3,'#1a1a1a');R(6,hy+9,6,2,'#1a1a1a')}
  if(!ex.includes('mus')&&!ex.includes('beard')&&!ex.includes('snout')&&L.hs!=='mask2')R(9,hy+6,2,1,pose==='hurt'?'#601020':shade(sk,-.4));
  const H=L.hs;
  if(H==='bald'){R(4,hy+1,2,3,hr);R(12,hy+1,1,3,hr)}
  else if(H==='perm'){R(3,hy-2,11,4,hr);R(3,hy+1,2,4,hr);R(12,hy+1,2,3,hr);for(let i=0;i<5;i++)R(3+i*2,hy-3,1,1,hr)}
  else if(H==='helm'){R(3,hy-2,11,4,L.hc);R(3,hy+1,2,5,L.hc);R(12,hy+1,2,2,L.hc);R(5,hy-1,4,1,'#ffffff66')}
  else if(H==='side'){R(4,hy-1,9,3,hr);R(4,hy+1,2,2,hr)}
  else if(H==='short'){R(4,hy-1,9,3,hr);R(4,hy+1,1,3,hr)}
  else if(H==='mask'){R(4,hy,9,6,hr);R(6,hy+2,2,2,'#fff');R(9,hy+2,3,2,'#fff');R(7,hy+3,1,1,'#1a1420');R(10,hy+3,1,1,'#1a1420');R(4,hy+1,9,1,'#ffd040')}
  else if(H==='pony'){R(4,hy-1,9,3,hr);R(2,hy,3,2,hr);R(1,hy+2,2,4,hr)}
  else if(H==='mask2'){R(4,hy-1,9,4,hr);R(4,hy+5,9,3,hr);R(4,hy+1,1,4,hr);R(3,hy,2,1,'#c02030')}
  else if(H==='messy'){R(4,hy-1,9,2,hr);R(5,hy-2,1,1,hr);R(9,hy-2,2,1,hr);R(4,hy+1,1,2,hr)}
  else if(H==='cap'){R(4,hy-1,9,3,L.hc);R(12,hy+1,3,1,L.hc);R(7,hy,2,1,'#ffd040')}
  else if(H==='fur'){R(4,hy-1,9,2,hr);R(4,hy+1,2,6,hr);R(6,hy+3,6,5,shade(sk,.2));R(10,hy+3,1,2,'#1a1420');R(7,hy+3,1,2,'#1a1420')}
  else if(H==='wolf'){R(4,hy-1,9,2,hr);R(4,hy-3,2,2,hr);R(10,hy-3,2,2,hr);R(4,hy+1,2,6,hr);R(10,hy+3,1,1,'#ffd040')}
  else if(H==='chef'){R(4,hy-4,9,5,'#ffffff');R(3,hy-6,4,3,'#ffffff');R(7,hy-7,4,3,'#ffffff');R(10,hy-6,4,3,'#ffffff');R(4,hy,9,1,'#d8d8d8')}
  else if(H==='bun'){R(4,hy-1,9,2,hr);R(6,hy-4,5,3,hr);R(4,hy+1,2,4,hr)}
  else if(H==='crown'){R(3,hy-3,11,3,hr);R(3,hy-5,2,2,hr);R(7,hy-6,3,3,hr);R(12,hy-5,2,2,hr);R(8,hy-5,1,1,'#e02020');R(4,hy+3,2,2,'#e02020');R(11,hy+3,2,2,'#e02020');R(7,hy+1,3,1,'#fff')}
  else if(H==='alien'){R(3,hy-2,11,3,sk);R(2,hy,2,4,sk)}
  else if(H==='cat'){R(4,hy-2,2,2,hr);R(11,hy-2,2,2,hr);R(11,hy+5,3,1,'#fff')}
  else if(H==='twin'){R(4,hy-1,9,3,hr);R(2,hy+1,2,5,hr);R(13,hy+1,2,5,hr);R(2,hy+1,2,1,'#ff6a8a')}
  else if(H==='topknot'){R(4,hy-1,9,2,hr);R(7,hy-3,3,2,hr)}
  else if(H==='beret'){R(3,hy-2,10,3,'#c02a3a');R(7,hy-3,1,1,'#c02a3a')}
  else if(H==='tophat'){R(4,hy-1,9,1,hr);R(5,hy-6,7,5,'#1a1a1a');R(5,hy-2,7,1,'#c02a3a')}
  else if(H==='beanie'){R(4,hy-2,9,4,L.hc);R(4,hy+1,9,1,shade(L.hc,-.3));R(4,hy+2,1,3,hr)}
  else if(H==='slick'){R(4,hy-1,9,2,hr);R(7,hy+1,3,1,hr);R(4,hy+1,1,3,hr)}
  else if(H==='wrap'){for(let k=0;k<4;k++)R(4,hy+k*2,9,1,'#b8ac90');R(9,hy+3,3,1,'#1a1420')}
  else if(H==='robot'){R(3,hy+1,11,6,'#8a90a8');R(5,hy+3,7,2,'#1a2a3a');R(6,hy+3,2,1,'#7affc0');R(10,hy+3,2,1,'#7affc0')}
  else if(H==='qing'){R(3,hy-3,11,4,'#1a1a3a');R(7,hy-5,3,2,'#1a1a3a');R(7,hy-1,3,1,'#e02a2a')}
  else if(H==='tricorn'){R(2,hy-1,13,2,'#1a1a1a');R(5,hy-4,7,3,'#1a1a1a');R(8,hy-3,1,1,'#fff')}
  else if(H==='mohawk'){R(7,hy-5,3,6,'#ff2a8a');R(4,hy,9,1,hr)}
  else if(H==='long'){R(4,hy-1,9,3,hr);R(3,hy,2,10,hr);R(12,hy+1,2,8,hr)}
  else if(H==='swirl'){R(4,hy-2,9,3,hr);R(3,hy-4,4,2,hr);R(10,hy-5,4,3,'#c0d8f0')}
  else if(H==='band'){R(4,hy-1,9,2,hr);R(4,hy+1,9,1,'#e02a2a');R(2,hy+1,2,1,'#e02a2a')}
  if(ex.includes('fang')){R(9,hy+7,1,1,'#fff');R(11,hy+7,1,1,'#fff')}if(ex.includes('patch')){R(9,hy+2,3,3,'#1a1a1a');R(4,hy+2,9,1,'#1a1a1a')}if(ex.includes('talis')){R(7,hy+1,3,6,'#ffe040');R(8,hy+2,1,4,'#e02a2a')}if(ex.includes('phones')){R(3,hy+2,2,4,'#2a2a3a');R(4,hy-1,9,1,'#2a2a3a')}if(ex.includes('antenna2')){R(8,hy-3,1,3,'#3a3a4a');R(7,hy-4,3,1,'#ff3a3a')}
  if(ex.includes('antenna')){R(6,hy-5,1,3,'#7ae07a');R(10,hy-5,1,3,'#7ae07a');R(5,hy-6,2,2,'#ff5a8a');R(10,hy-6,2,2,'#ff5a8a')}
  if(ex.includes('ears2')){R(3,hy+2,2,2,shade(hr,.2))}
  /* 前手＋道具 */
  let hx=11,hy2=16;const arm=ex.includes('bare')||ex.includes('tank')?sk:tp;
  if(pose==='atk'){R(12,11,5,2,arm);R(17,11,2,2,sk);hx=17;hy2=11}
  else if(pose==='cast'){R(11,5,2,6,arm);R(11,4,2,1,sk);hx=11;hy2=4}
  else if(pose==='guard'){R(11,11,2,3,arm);R(12,9,3,2,arm);R(14,9,2,2,sk);hx=14;hy2=9}
  else{R(11,11,2,5,arm);R(11,16,2,1,sk)}
  const A=L.acc;
  if(A==='cane'){R(hx+1,hy2-1,1,9,'#8a5a2a');R(hx,hy2-2,3,1,'#8a5a2a')}
  else if(A==='mop'){R(hx+1,hy2-8,1,14,'#c0a070');R(hx-1,hy2+6,5,2,'#e8e8f0');R(hx-1,hy2+8,1,1,'#e8e8f0');R(hx+3,hy2+8,1,1,'#e8e8f0')}
  else if(A==='case'){R(hx-1,hy2,5,4,'#5a3a1a');R(hx,hy2-1,3,1,'#3a2410')}
  else if(A==='pencil'){R(hx,hy2-4,1,5,'#ffd040');R(hx,hy2-5,1,1,'#ff9fb0')}
  else if(A==='bell'){R(hx-2,hy2,1,3,'#3a3a3a');R(hx-1,hy2+1,4,1,'#8a8a8a');R(hx+3,hy2,1,3,'#3a3a3a')}
  else if(A==='glove'){R(hx-1,hy2-1,4,4,'#e02a2a');R(hx,hy2-1,2,1,'#ff7a6a')}
  else if(A==='kunai'){R(hx+1,hy2-2,1,4,'#c0c8d8');R(hx,hy2+1,3,1,'#5a3a1a')}
  else if(A==='shield'){R(hx-1,hy2-6,4,12,'#4a6aa0');R(hx,hy2-5,2,10,'#7a9ad0');R(hx,hy2-1,2,2,'#ffd040')}
  else if(A==='banana'){R(hx,hy2-3,1,4,'#ffe040');R(hx+1,hy2-4,1,2,'#ffe040');R(hx+1,hy2-5,1,1,'#6a4a1a')}
  else if(A==='claw'){R(hx+2,hy2-1,1,1,'#fff');R(hx+2,hy2+1,1,1,'#fff');R(hx+2,hy2+3,1,1,'#fff')}
  else if(A==='pan'){R(hx,hy2-1,4,1,'#3a3a3a');R(hx+3,hy2-4,5,5,'#2a2a30');R(hx+4,hy2-3,3,3,'#4a4a54')}
  else if(A==='yarn'){R(hx-1,hy2,4,4,'#ff5a8a');R(hx,hy2+1,2,1,'#ffb0c8')}
  else if(A==='wrench'){R(hx+1,hy2-5,1,7,'#a0a8b8');R(hx,hy2-7,3,2,'#a0a8b8');R(hx+1,hy2-7,1,1,'#00000000')}
  else if(A==='flag'){R(hx+1,hy2-12,1,16,'#8a5a2a');R(hx+2,hy2-12,5,6,'#ffd040');R(hx+3,hy2-10,3,2,'#e02020')}
  else if(A==='cup'){R(hx-1,hy2-2,4,5,'#e8d8b0');R(hx-1,hy2+1,4,2,'#3a2414');R(hx+1,hy2-5,1,3,'#ff6a8a')}
  else if(A==='wheel'){R(hx-2,hy2-3,6,1,'#2a2a2a');R(hx-2,hy2+2,6,1,'#2a2a2a');R(hx-2,hy2-3,1,6,'#2a2a2a');R(hx+3,hy2-3,1,6,'#2a2a2a')}
  else if(A==='letter'||A==='ticket'){R(hx-1,hy2-2,5,4,'#f4f0e0');R(hx,hy2-1,3,1,'#c03a2a')}
  else if(A==='skewer'){R(hx+1,hy2-7,1,9,'#c0a070');R(hx,hy2-7,3,4,'#c03a2a')}
  else if(A==='fan'){R(hx-2,hy2-5,6,4,'#ff3a6a');R(hx,hy2-1,2,2,'#8a5a2a')}
  else if(A==='incense'){R(hx+1,hy2-7,1,8,'#c08a4a');R(hx+1,hy2-8,1,1,'#ff5a2a')}
  else if(A==='spatula'){R(hx+1,hy2-6,1,7,'#5a3a1a');R(hx-1,hy2-9,4,3,'#c0c8d0')}
  else if(A==='keyboard'){R(hx-3,hy2-1,7,3,'#2a2a3a');R(hx-2,hy2,5,1,'#7ad0ff')}
  else if(A==='bat'){R(hx+1,hy2-11,2,12,'#c89a5a');R(hx+1,hy2-12,2,2,'#e0b070')}
  else if(A==='whistle'){R(hx,hy2-1,3,2,'#c0c8d8')}
  else if(A==='hose'){R(hx-1,hy2-1,5,2,'#c02a2a');R(hx+4,hy2-1,2,2,'#c0c0c0')}
  else if(A==='syringe'){R(hx,hy2-4,2,5,'#e0f4ff');R(hx,hy2-6,1,2,'#c0c0c0')}
  else if(A==='wand'){R(hx+1,hy2-6,1,7,'#1a1a1a');R(hx+1,hy2-7,1,1,'#fff')}
  else if(A==='board'){R(hx-5,hy2+7,10,1,'#e04a2a');R(hx-4,hy2+8,1,1,'#1a1a1a');R(hx+3,hy2+8,1,1,'#1a1a1a')}
  else if(A==='saber'){R(hx+1,hy2-9,1,9,'#e0e0f0');R(hx,hy2,3,1,'#ffd040')}
  else if(A==='guitar'){R(hx-3,hy2-1,5,5,'#e02a2a');R(hx+1,hy2-8,1,8,'#3a2414');R(hx-2,hy2+1,2,1,'#1a1a1a')}
  else if(A==='umbrella'){R(hx+1,hy2-10,1,11,'#3a3a3a');R(hx-4,hy2-12,11,2,'#3a6ad0');R(hx-2,hy2-13,7,1,'#3a6ad0')}
  else if(A==='dragon'){R(hx+1,hy2-6,1,8,'#8a5a2a');R(hx-1,hy2-10,6,5,'#e02a2a');R(hx+3,hy2-9,2,1,'#ffd040');R(hx,hy2-6,5,1,'#fff')}
  else if(A==='cannon'){R(hx-2,hy2-3,7,4,'#5a6a88');R(hx+4,hy2-2,2,2,'#2a2a2a')}
  else if(A==='clock'){R(hx-2,hy2-2,5,5,'#ffd040');R(hx-1,hy2-1,3,3,'#fff');R(hx,hy2-1,1,2,'#1a1a1a')}
  else if(A==='vac'){R(hx+1,hy2-2,1,8,'#8a90a8');R(hx-1,hy2+6,5,2,'#3a3a4a')}
  else if(A==='ray'){R(hx,hy2-1,5,2,'#c0c8e0');R(hx+4,hy2-2,2,4,'#7ae0ff');R(hx+1,hy2+1,1,2,'#8a90b0')}
}
/* 擂台背景（每個場地快取一張） */
function brBG(c,a,H){const key='brbg'+a+'|'+H;const b=spr(key,400,H,(x)=>{
  const GY=H-200,R=srnd(a*7+3);const sky=[['#7cc6ff','#d8f0ff'],['#10142e','#2a2050'],['#ff9a5a','#ffd0a0'],['#c8d0d8','#f0e8d0'],['#bfe6ef','#eaf8fa'],['#14101e','#2a1a34']][a];
  const g=x.createLinearGradient(0,0,0,GY);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);x.fillStyle=g;x.fillRect(0,0,400,H);
  const px=(X,Y,w,h,col)=>{x.fillStyle=col;x.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h))};
  if(a===0){for(let i=0;i<6;i++)px(R()*400,40+R()*80,40+R()*40,10,'#ffffffcc');for(let i=0;i<7;i++){const tx=i*64+R()*20,th=60+R()*50;px(tx+18,GY-th*.5,8,th*.5,'#7a4a2a');for(let k=0;k<3;k++)px(tx+4+k*6,GY-th-k*8+10,30-k*4,24,['#3a9a4a','#4ab05a','#5ac06a'][k])}px(40,GY-18,60,6,'#a0603a');px(44,GY-12,4,12,'#5a3a1a');px(92,GY-12,4,12,'#5a3a1a');px(300,GY-18,60,6,'#a0603a');px(304,GY-12,4,12,'#5a3a1a');px(352,GY-12,4,12,'#5a3a1a')}
  if(a===1){for(let i=0;i<40;i++)px(R()*400,R()*GY*.5,2,2,'#ffffffaa');for(let i=0;i<5;i++){const sx=i*82;px(sx+4,GY-90,74,90,['#3a2a4a','#4a2a3a','#2a3a4a'][i%3]);px(sx+8,GY-84,66,18,['#ff5a6e','#ffd447','#3ad0ff','#5ee07a','#ff9f40'][i]);px(sx+4,GY-50,74,6,'#ffffff22')}x.strokeStyle='#ffffff44';x.beginPath();x.moveTo(0,GY-120);x.quadraticCurveTo(200,GY-90,400,GY-120);x.stroke();for(let i=0;i<10;i++){const lx=20+i*40,ly=GY-118+Math.sin(i/9*Math.PI)*24;px(lx-5,ly,10,12,'#ff3a3a');px(lx-3,ly+2,6,8,'#ffb040')}}
  if(a===2){for(let i=0;i<12;i++){const bh=80+R()*160,bx=i*36-10;px(bx,GY-bh,34,bh,shade('#5a4a6a',R()*.2-.1));for(let w=0;w<8;w++)if(R()<.5)px(bx+6+(w%2)*14,GY-bh+10+Math.floor(w/2)*18,8,8,'#ffd890aa')}px(30,GY-60,40,40,'#8a8a90');px(34,GY-20,4,20,'#5a5a60');px(62,GY-20,4,20,'#5a5a60');for(let i=0;i<400;i+=16)px(i,GY-16,2,16,'#6a6a7a');px(0,GY-16,400,2,'#6a6a7a')}
  if(a===3){px(300,40,8,GY-40,'#e0a020');px(150,40,240,8,'#e0a020');px(170,48,2,80,'#3a3a3a');px(162,128,18,14,'#8a6a4a');for(let j=0;j<4;j++)for(let i=0;i<3;i++){px(20+i*40,GY-30-j*40,36,3,'#8a8a8a');px(20+i*40,GY-70-j*40+40,3,40,'#8a8a8a')}px(220,GY-24,50,24,'#c07a4a');px(230,GY-40,30,16,'#c07a4a')}
  if(a===4){for(let j=0;j<GY;j+=20)for(let i=0;i<400;i+=20)px(i+1,j+1,18,18,(i/20+j/20)%2?'#d8f0f4':'#c0e4ec');px(40,GY-120,320,70,'#5ab0d0');px(44,GY-116,312,62,'#8ad8ef');for(let i=0;i<5;i++)px(60+i*64,GY-110,30,30,'#ffffff55');px(0,GY-50,400,50,'#a0d8e4')}
  if(a===5){for(let i=0;i<3;i++){const gg=x.createRadialGradient(80+i*120,0,4,80+i*120,0,260);gg.addColorStop(0,'#fff8d066');gg.addColorStop(1,'#fff8d000');x.fillStyle=gg;x.fillRect(0,0,400,GY)}for(let j=0;j<4;j++)for(let i=0;i<22;i++){const cx=i*19+(j%2)*9,cy=GY-90+j*16;px(cx,cy,12,12,shade('#2a1a3a',R()*.2));px(cx+3,cy-6,6,6,shade('#3a2a4a',R()*.25))}for(let k=0;k<3;k++)px(0,GY-50+k*14,400,3,['#ff3a5a','#fff','#3a6aff'][k]);px(10,GY-60,8,60,'#c0c0c8');px(382,GY-60,8,60,'#c0c0c8')}
  /* 地面 */
  const gc=['#5aa04a','#3a3440','#7a7a84','#a07a4a','#e8f4f8','#e8e0d0'][a];px(0,GY,400,H-GY,gc);px(0,GY,400,4,shade(gc,.25));for(let i=0;i<60;i++)px(R()*400,GY+8+R()*120,3+R()*8,2,shade(gc,-.12));
  if(a===4)for(let i=0;i<400;i+=24)px(i,GY,1,200,'#b0ccd4');
  px(0,GY+150,400,H-GY-150,'#00000030')});c.drawImage(b,0,0,400,H)}
const brawl={id:'brawl',cat:'act',endless:true,name:'怪咖擂台',color:'#ff7a3a',
  desc:'轉盤抽出 45 位怪咖鬥士，丟進從上往下看的方形擂台。鬥士會自己直直跑、撞到圍繩照角度彈開，你只有兩個鍵：「攻擊」要等兩人靠近時按才打得到；「技能」每按一次輪流放三招，第四下是大招。對手頭上跳紅色「！」時剛好輪到防禦招＝完美格擋。一層層往上爬，每 10 層有頭目，後面能三人接力、點頭像換人。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#2a1a34"/><rect x="12" y="44" width="52" height="4" fill="#ff3a5a"/><rect x="12" y="50" width="52" height="3" fill="#fff"/><rect x="16" y="22" width="12" height="12" fill="#f0c8a0"/><rect x="16" y="20" width="12" height="3" fill="#e8e8e8"/><rect x="16" y="34" width="12" height="10" fill="#8a5a3a"/><rect x="48" y="22" width="12" height="12" fill="#8a8a9a"/><rect x="48" y="18" width="3" height="4" fill="#5a5a6a"/><rect x="57" y="18" width="3" height="4" fill="#5a5a6a"/><rect x="48" y="34" width="12" height="10" fill="#4a3a5a"/><path d="M34 26l8 4-8 4" fill="#ffd447"/><path d="M38 18l2 6M44 22l-3 4" stroke="#ffd447" stroke-width="2"/>',
  prog(){const s=brLoad();return`<span class="new">${s.best?`最高第 ${s.best} 層`:'擂台模式'}</span>`},
  lvName(){const s=brLoad();return`第 ${s.fl+1} 層`},
  lobby(pg,go,box,run){
    const s=brLoad(),me=this;const f=s.fl,boss=f%10===9,foes=brFoes(f),slots=brSlots(f);
    s.team=s.team.slice(0,slots);if(!s.team.length)s.team=[Object.keys(s.own)[0]];brSave(s);
    pg.innerHTML=`<div><b>${f+1}</b><small>目前樓層</small></div><div class="sv"><b>🪙 ${s.coin}</b><small>金幣</small></div><div><b>🎟 ${s.tk}</b><small>轉盤券</small></div>`;
    go.textContent=boss?`挑戰頭目（第 ${f+1} 層）`:`上擂台（第 ${f+1} 層）`;go.onclick=run;
    const por=(k,big)=>`<img class="brpo" src="${brPor3(k)}" alt="" ${big?'style="width:64px;height:84px"':''}>`;
    const d=BRMAP[s.sel],o=s.own[s.sel],need=BRSTAR[o.st]||0,cost=brLvCost(o.lv),inT=s.team.indexOf(s.sel);
    const skl=(x,lab)=>`<div class="brsk"><span>${x.ic||'✨'}</span><div><b>${lab}${x.n}</b><small>${brSkDesc(x)}</small></div></div>`;
    box.innerHTML=
      `<section class="chap"><h3><div><span>這一層的對手</span>${BRAR[Math.floor(f/10)%6][0]}：${BRAR[Math.floor(f/10)%6][1]}</div></h3><div class="brfoe">${foes.map(e=>{const dd=BRMAP[e.k];return`<div>${por(e.k)}<b>${e.boss?'👑 '+e.boss.n:dd.n}</b><small>戰力 ${brPow(dd,e.lv,e.st)*(e.boss?3:1)}｜${BRPER[e.pers][0]}</small></div>`}).join('')}</div><p class="dxp">${s.ls?`<b style="color:#8cff8a">連敗補正：對手累了，生命與攻擊 -${Math.round(Math.min(.3,.04*s.ls)*100)}%。</b>`:''}${foes.map(e=>`${BRPER[e.pers][0]}：${BRPER[e.pers][1]}`).filter((v,i,a)=>a.indexOf(v)===i).join('。')}。</p></section>`+
      `<section class="chap"><h3><div><span>出戰隊伍</span>${slots<3?`第 ${BRSLOT[slots]+1} 層開放第 ${slots+1} 位`:'三人接力'}</div></h3><div class="brteam">${[0,1,2].map(i=>i<slots?(s.team[i]?`<button data-slot="${i}">${por(s.team[i])}<small>${BRMAP[s.team[i]].n}</small></button>`:`<button data-slot="${i}" class="em"><b>＋</b><small>點下方鬥士加入</small></button>`):`<button disabled class="em"><b>🔒</b><small>第 ${BRSLOT[i]+1} 層</small></button>`).join('')}</div></section>`+
      `<section class="chap brspin"><h3><div><span>怪咖轉盤</span>抽新鬥士，重複的變升星碎片</div></h3><div class="brsr"><button data-spin="1" ${s.tk<1?'disabled':''}>🎟 用轉盤券</button><button data-spin="2" ${s.coin<200?'disabled':''}>🪙 200 金幣轉</button></div><p class="dxp">每贏 3 場送 1 張轉盤券，打倒頭目必送 1 張。機率：普通 52%、稀有 28%、史詩 11%、傳說 3%、金幣袋 6%。</p></section>`+
      `<section class="chap"><h3><div><span style="color:${BRR[d.r][1]}">${BRR[d.r][0]}・${d.n}</span>${'★'.repeat(o.st)}${'☆'.repeat(5-o.st)}</div><small>戰力 ${brPow(d,o.lv,o.st)}</small></h3>
        <div class="brdet">${por(d.k,1)}<div><p class="dxp">「${d.q}」</p><p class="dxp"><b>普攻</b> ${(BRBA[d.k]||{}).d||''}</p><p class="dxp"><b>被動</b> ${d.pas}</p></div></div>
        <p class="dxp">技能鍵依序輪流放：①→②→③→大招，再從頭開始。</p>${d.sk.map((x,i)=>skl(x,'①②③'[i]+' ')).join('')}${skl(d.ul,'④ 大招・')}
        <div class="dxu"><div><b>等級 Lv ${o.lv}</b><small>生命 ${brStats(d,o.lv,o.st).hp}、攻擊 ${Math.round(brStats(d,o.lv,o.st).atk)}；每級 +10%</small></div><button data-up="1" ${s.coin<cost?'disabled':''}>🪙 ${cost}</button></div>
        <div class="dxu"><div><b>升星 ${o.st}/5</b><small>${o.st>=5?'已經滿星':`碎片 ${o.sh}/${need}，每顆星 +15% 生命與攻擊`}</small></div><button data-star="1" ${o.st>=5||o.sh<need?'disabled':''}>${o.st>=5?'已滿':'升星'}</button></div>
        <div class="dxu"><div><b>${inT>=0?`在隊伍第 ${inT+1} 位`:'還沒上場'}</b><small>點這裡${inT>=0?'移出隊伍':'加入隊伍（滿了會換掉最後一位）'}</small></div><button data-team="1">${inT>=0?'移出':'上場'}</button></div></section>`+
      `<section class="chap"><h3><div><span>鬥士名冊</span>${Object.keys(s.own).length} / ${BRF.length}</div></h3><div class="brros">${BRF.map(x=>{const ow=s.own[x.k];return`<button data-k="${x.k}" ${ow?'':'disabled'} class="${s.sel===x.k?'on':''}" style="--hc:${BRR[x.r][1]}">${ow?por(x.k):`<img class="brpo sil" src="${brPor3(x.k,1)}" alt="">`}<small>${ow?x.n:'？？？'}</small>${ow?`<i>Lv${ow.lv}・${ow.st}★</i>`:''}</button>`}).join('')}</div></section>`+
      `<section class="chap"><h3><div><span>小撇步</span></div></h3><p class="dxp">鬥士自己移動、撞牆照角度反彈，你只管兩個鍵。近戰鬥士的「攻擊」要在兩人快碰到時按，按太早會揮空、要等冷卻。遠攻會朝對手丟，但對手在跑可能閃過。技能鍵輪流放三招和大招，看下一招是什麼再決定什麼時候按。對手頭上跳「！」時，如果你下一招剛好是盾或閃避，按下去就是完美格擋。地上道具 3 秒沒點會被對手撿走。右下「自動」會幫你按，但不會完美格擋。</p></section>`;
    box.onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const s2=brLoad();
      if(t.dataset.k){s2.sel=t.dataset.k;brSave(s2);beep(660,.06);me.lobby(pg,go,box,run);return}
      if(t.dataset.slot!=null){const i=+t.dataset.slot;if(s2.team[i]){s2.sel=s2.team[i];brSave(s2);me.lobby(pg,go,box,run)}return}
      if(t.dataset.up){const o2=s2.own[s2.sel],c=brLvCost(o2.lv);if(s2.coin>=c){s2.coin-=c;o2.lv++;brSave(s2);[660,880].forEach((f2,k)=>beep(f2,.1,'sine',.06,k*.07));me.lobby(pg,go,box,run)}return}
      if(t.dataset.star){const o2=s2.own[s2.sel],nd=BRSTAR[o2.st];if(o2.st<5&&o2.sh>=nd){o2.sh-=nd;o2.st++;brSave(s2);[660,880,1100].forEach((f2,k)=>beep(f2,.1,'sine',.06,k*.07));JOY.pop&&JOY.pop('升星！',BRMAP[s2.sel].n+' '+o2.st+'★');me.lobby(pg,go,box,run)}return}
      if(t.dataset.team){const i=s2.team.indexOf(s2.sel);if(i>=0){if(s2.team.length>1)s2.team.splice(i,1)}else{if(s2.team.length<brSlots(s2.fl))s2.team.push(s2.sel);else s2.team[s2.team.length-1]=s2.sel}brSave(s2);beep(760,.06);me.lobby(pg,go,box,run);return}
      if(t.dataset.spin){brSpin(+t.dataset.spin,()=>me.lobby(pg,go,box,run))}};
  },
  start(n,el,ui){
    /* v52：俯視方形擂台；角色自動移動、撞牆依入射角＝反射角彈開；玩家只按「攻擊」「技能」兩個鍵（技能鍵輪流放三招→大招） */
    const sv=brLoad();sv.runs++;brSave(sv);const f=sv.fl,boss=f%10===9,ar=Math.floor(f/10)%6;
    let shk=0,auto=sv.auto,spd=[1,2,3].includes(sv.spd2)?sv.spd2:1,timeL=boss?120:90,night=false,nightT=0,envT=3,wind=0,windT=0,endT=0,res=null,swapCd=0,slow=0;
    const T=[[],[]],act=[0,0],MIN=[],PR=[],BM=[],PK=[],FALL=[],SW=[],ZN=[],BEAM=[],BOLT=[];
    let BP=0,bpT=0;/* v56：實機底部被切掉的高度（邏輯座標），依可見範圍＋iPhone 安全區算 */
    const calcBP=()=>{try{const cv=el.querySelector('canvas');if(!cv)return;const r=cv.getBoundingClientRect(),sc=r.width/400;if(!sc)return;const gb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gapb'))||0;let vb=(window.visualViewport?visualViewport.height+(visualViewport.offsetTop||0):innerHeight)+gb;
      for(let p=el;p&&p!==document.body;p=p.parentElement){const cs=getComputedStyle(p);if(cs.overflowY!=='visible'||cs.overflow!=='visible')vb=Math.min(vb,p.getBoundingClientRect().bottom)}
      let sa=0;const pr=document.createElement('div');pr.style.cssText='position:fixed;bottom:0;height:0;padding-bottom:env(safe-area-inset-bottom)';document.body.appendChild(pr);sa=pr.getBoundingClientRect().height;pr.remove();
      const hid=Math.max(0,r.bottom-(Math.min(vb,innerHeight+gb-sa)));BP=Math.min(160,hid/sc+(hid>0?6:0))}catch(e){}};
    const HH=()=>A.H-BP;
    const KZ=()=>clamp(HH()/640,1,1.35);
    const AR=()=>{const H=HH();return{x0:22,x1:378,y0:138,y1:H-200}};
    const mercy=1-Math.min(.3,.04*(sv.ls|0));
    const mk=(k,side,lv,st,bs,pers)=>{const d=BRMAP[k],s=brStats(d,lv,st,bs,side?f:null),mm=side?mercy:1,a=side?-2.3+Math.random()*.6:-.8+Math.random()*.6;
      return{d,side,lv,st,mhp:Math.round(s.hp*mm),hp:Math.round(s.hp*mm),atk:s.atk*mm,as:d.as,rg:d.rg,mv:(48+d.mv*.75)*(d.p.fast?1.15:1),x:side?300:100,y:0,dx:Math.cos(a),dy:Math.sin(a),ix:0,iy:0,
        acd:.6+(side?.3:0),scd:2.5+(side?.6:0),si:0,sh:0,shT:0,rf:0,ga:-9,inv:0,ctr:0,stun:0,bm:1,bT:0,db:1,dbT:0,blind:0,dot:0,dotT:0,sp:1,spT:0,wind:null,pose:'idle',pT:0,
        sz:bs?1.4:1,alive:true,rev:d.p.rev||0,boss:bs,ph:0,fl:0,pers:pers||'brute',stk:0,q:[],extra:null,cdm:1-(d.p.cdr||0),ko:0,bump:0,z:0,vz:0,face:side?-1:1}};
    sv.team.slice(0,brSlots(f)).forEach(k=>{const o=sv.own[k];if(o)T[0].push(mk(k,0,o.lv,o.st))});
    brFoes(f).forEach(e=>{const u=mk(e.k,1,e.lv,e.st,e.boss,e.pers);if(u.pers==='medic'){u.sh=u.mhp*.2;u.shT=6}T[1].push(u)});
    const U=s=>T[s][act[s]];
    const foeOf=u=>U(1-u.side);
    const RAD=u=>15*KZ()*u.sz;
    const DST=(a,b)=>hyp(a.x-b.x,a.y-b.y);
    const say=(u,s,col)=>PX.txt(u.x,u.y-62*KZ()*u.sz,s,col||'#fff',15);
    const seq=u=>[...u.d.sk,u.d.ul];/* 技能鍵輪流順序 */
    const nextSk=u=>u.extra&&u.si%2===1&&u.boss?u.extra:seq(u)[u.si%4];
    const skCd=(u,sk)=>(sk===u.d.ul?8:Math.max(3,(sk.cd||6)*.6))*u.cdm*(u.boss&&u.bfast||1);
    const reach=u=>{const b=BRBA[u.d.k]||{};return (b.t==='m'?(b.w||40)*1.15:u.rg)*KZ()};
    const atkOf=u=>{let a=u.atk*u.bm*u.db;const p=u.d.p;if(p.low&&u.hp<u.mhp*.3)a*=1+p.low;if(p.night&&night)a*=1.35;if(p.stack)a*=1+Math.min(.3,u.stk*.02);if(u.pers==='berserk'&&u.hp<u.mhp*.4)a*=1.5;if(u.boss&&u.bbuf)a*=u.bbuf;if(p.full&&u.hp>u.mhp*.7)a*=1+p.full;if(p.day&&!night)a*=1-p.day;return a};
    const nrm=(a,b)=>{const d=hyp(b.x-a.x,b.y-a.y)||1;return[(b.x-a.x)/d,(b.y-a.y)/d]};
    function push(src,t,k){if(!t||t.d.p.heavy||!k)return;const[nx,ny]=src?nrm(src,t):[t.dx,t.dy];const m=ar===4?1.7:1;t.ix+=nx*k*m;t.iy+=ny*k*m;t.kbs=src&&src.d?src:t.kbs}
    function hurt(src,t,amt,o){o=o||{};if(!t||!t.alive||t.ko)return 0;
      if(t.inv>0){say(t,'閃開！','#9fe8ff');if(t.ctr&&src&&src.alive&&!o.ctr){hurt(t,src,atkOf(t)*t.ctr,{ctr:1,melee:1});say(src,'反擊！','#ffd447')}return 0}
      if(!o.ctr&&!o.env&&A.t-t.ga<.5&&!(t.side===0&&auto)){t.ga=-9;if(src&&o.melee&&DST(src,t)<140){src.stun=Math.max(src.stun,src.d.p.heavy?.6:1.2);src.wind=null}PX.ring(t.x,t.y-20,'#ffd447',60);PX.txt(t.x,t.y-80,'完美格擋！','#ffd447',22);slow=.35;if(t.side===0)sv.perf++;[880,1320].forEach((f2,k)=>beep(f2,.12,'square',.05,k*.06));return 0}
      if(src&&o.basic&&t.d.p.eva&&Math.random()<t.d.p.eva){say(t,'MISS','#9fe8ff');return 0}
      if(src&&src.blind>0&&o.basic&&Math.random()<.5){say(t,'MISS','#9aa7c0');return 0}
      let a=amt*(1-(t.d.p.arm||0));if(src&&o.basic&&src.d.p.crit&&Math.random()<src.d.p.crit){a*=2;PX.txt(t.x,t.y-90,'爆擊！','#ff5a5a',16)}if(src&&src.d.p.bully&&t.stun>0)a*=1+src.d.p.bully;if(o.bomb&&t.d.p.fire)a*=1-t.d.p.fire;
      if(t.sh>0){const b=Math.min(t.sh,a);t.sh-=b;a-=b;if(t.rf&&src&&!o.ctr&&!o.env)hurt(t,src,b*t.rf,{ctr:1})}
      if(a<=0){PX.txt(t.x,t.y-60,'擋下','#9fe8ff',14);return 0}
      t.hp-=a;t.fl=.12;if(t.d.p.stack)t.stk++;if(src&&o.ls)src.hp=Math.min(src.mhp,src.hp+a*o.ls);
      if(o.st)t.stun=Math.max(t.stun,o.st*(t.d.p.heavy?.5:1)),t.wind=null;
      if(o.kb){push(o.kb<0&&src?{x:2*t.x-src.x,y:2*t.y-src.y}:src,t,Math.abs(o.kb)*1.6);if(src&&src.d)t.kbs=src}
      if(!t.d.p.heavy){if(o.up){t.vz=o.up*.75;say(t,'飛起來了！','#ffd447')}else if(t.z>6&&src&&!o.env){t.vz=Math.max(t.vz,160);PX.txt(t.x,t.y-90,'空中追打！','#ff8ad0',15)}}
      if(o.dot){t.dot=o.dot*atkOf(src)/4;t.dotT=4}
      if(o.slip&&Math.random()<o.slip){t.stun=Math.max(t.stun,.6);say(t,'滑倒！','#9fe8ff')}
      PX.txt(t.x+(Math.random()-.5)*20,t.y-46*KZ()*t.sz-t.z,Math.round(a)+'',o.big?'#ffd447':t.side?'#fff':'#ff8a8a',o.big?22:15);PX.burst(t.x,t.y-20-t.z,o.big?'#ffd447':'#ffffff',o.big?14:5,o.big?220:120,3);
      if(o.big)shk=Math.max(shk,6);
      if(t.hp<=0)die(t);return a}
    function die(u){if(u.rev){u.rev=0;u.hp=u.mhp*.4;say(u,'復活了！','#8cff8a');PX.ring(u.x,u.y-20,'#8cff8a',50);return}
      {const k=U(1-u.side);if(k&&!k.ko&&k.d.p.loot){k.hp=Math.min(k.mhp,k.hp+k.mhp*k.d.p.loot);say(k,'掠奪！','#ffd447')}}
      u.hp=0;u.ko=1;u.pose='ko';u.wind=null;beep(180,.25,'sawtooth',.06);PX.burst(u.x,u.y-20,'#ffd447',16,200,4)}
    function hitMin(m,a){m.hp-=a;PX.txt(m.x,m.y-30,Math.round(a)+'','#ddd',12);if(m.hp<=0)PX.burst(m.x,m.y-10,'#ffffff',8,120,3)}
    const minsNear=(u,x,y,r)=>MIN.filter(m=>m.side!==u.side&&m.hp>0&&hyp(m.x-x,m.y-y)<r);
    /* 普攻（攻擊鍵）：近戰要夠近才打得到，遠攻瞄準對手目前位置 */
    function basic(u){const b=BRBA[u.d.k]||{t:u.rg>80?'p':'m'},t=foeOf(u);if(!t||t.ko)return;u.nb=(u.nb||0)+1;const ev=b.every&&u.nb%b.every===0,K=KZ();let a=atkOf(u)*(b.m||1)*(b.t==='m'?1.35:.65);
      u.pose='atk';u.pT=.2;u.face=t.x>=u.x?1:-1;const[nx,ny]=nrm(u,t);
      if(b.t==='m'){const rr=reach(u)+RAD(u)+RAD(t),dd=DST(u,t),sx=u.x+nx*Math.min(dd,rr)*.6,sy=u.y+ny*Math.min(dd,rr)*.6;
        SW.push({x:sx,y:sy-18*K,d:u.face,fx:b.fx,c:b.c,t:.24,mt:.24,w:b.w,cmb:u.cmb});
        minsNear(u,sx,sy,(b.w||40)*K+20).forEach(m=>hitMin(m,a*.8));
        if(dd>rr+(b.fx==='dash'&&ev?90*K:0)){say(u,'揮空','#9aa7c0');beep(200,.03,'sine',.02);return false}
        const o={melee:1,basic:1,ls:b.ls||u.d.p.ls||(u.d.p.night&&night?.15:0),slip:u.d.p.slip};let m=1;
        if(b.trip&&Math.random()<b.trip){o.st=.4;say(t,'絆倒！','#ffd447')}
        if(b.st&&ev)o.st=b.st;if(b.kb)o.kb=b.kb;if(b.evkb&&ev){m=b.m2;o.kb=b.evkb;o.big=1;say(u,'全力揮棒！','#ffd447')}
        if(b.fx==='jab'){u.cmb=(u.cmb||0)%3+1;if(u.cmb===3){m=1.6;o.kb=120;o.big=1}else m=.8}
        if(b.fx==='grab'&&ev){m=1.3;o.up=480;o.kb=180;o.big=1;say(u,'過肩摔！','#ffd447')}
        if(b.fx==='dash'&&ev){m=b.m2;o.kb=b.kb;o.big=1;PX.burst(u.x,u.y,'#ffffff',8,140,3);u.x=t.x-nx*(RAD(u)+RAD(t)+4);u.y=t.y-ny*(RAD(u)+RAD(t)+4)}
        if(b.zone&&ev)ZN.push({x:t.x,y:t.y,w:56*K,k:b.zone,side:u.side,src:u,t:5,mt:5});
        if(b.fx==='claw'){hurt(u,t,a*.6*m,o);u.q.push({t:.12,fn:()=>{if(!u.ko&&!t.ko)hurt(u,t,a*.6,{melee:1,basic:1})}})}else hurt(u,t,a*m,o);
        if(b.fx==='slam'){PX.burst(sx,sy,'#c8a880',10,160,3);shk=Math.max(shk,2)}
        beep(b.fx==='slam'||b.fx==='grab'?160:240,.05,'square',.035);return true}
      if(b.t==='z'||b.t==='b'){const rr=u.rg*1.6*K;if(DST(u,t)>rr){say(u,'太遠了','#9aa7c0');return false}
        if(b.t==='z')BOLT.push({x1:u.x,y1:u.y-20,x2:t.x,y2:t.y-20,t:.15});else BEAM.push({x1:u.x+nx*18,y1:u.y-22,x2:t.x,y2:t.y-22,t:.18,c:b.c});
        hurt(u,t,a,{basic:1,st:b.t==='z'&&Math.random()<b.ch?b.st:0});if(b.zone&&ev)ZN.push({x:t.x,y:t.y,w:56*K,k:b.zone,side:u.side,src:u,t:5,mt:5});beep(1400,.04,'sawtooth',.03);return true}
      const sp=(b.sp||420)*1.1,mkP=dd=>{const a2=Math.atan2(ny,nx)+dd;PR.push({x:u.x+Math.cos(a2)*18,y:u.y+Math.sin(a2)*18,vx:Math.cos(a2)*sp,vy:Math.sin(a2)*sp,z:22,arc:b.arc,life:1.6,bounce:b.bounce?2:0,pk:b.pk,rot:0,side:u.side,src:u,dmg:a,basic:1,pierce:b.pierce,hit:[],zone:b.zone&&ev?b.zone:0,st:b.st&&ev?b.st:0,kb:b.pull&&ev?-170:b.kb||0,dot:b.dot,heal:b.heal,c:'#fff',r:5})};
      mkP(0);if(b.dbl&&ev)u.q.push({t:.1,fn:()=>mkP(.12)});beep(520,.04,'triangle',.03);return true}
    function strike(u,sk){const t=foeOf(u);if(!t)return;const K=KZ();let dd=DST(u,t);const need=RAD(u)+RAD(t)+46*K;
      if(dd>need){const go=Math.min(dd-need+6,(sk.dash?300:130)*K),[nx,ny]=nrm(u,t);u.x+=nx*go;u.y+=ny*go;PX.burst(u.x,u.y,'#ffffff',6,120,3)}
      const n=sk.h||1;for(let i=0;i<n;i++)u.q.push({t:i*.13,fn:()=>{const tt=foeOf(u);if(!tt||!u.alive||u.ko)return;u.pose='atk';u.pT=.12;u.face=tt.x>=u.x?1:-1;
        SW.push({x:(u.x+tt.x)/2,y:(u.y+tt.y)/2-18*K,d:u.face,fx:'arc',c:'#ffd447',t:.2,mt:.2});
        if(DST(u,tt)>RAD(u)+RAD(tt)+70*K){const ms=minsNear(u,u.x,u.y,90*K);if(ms[0])hitMin(ms[0],atkOf(u)*sk.v);return}
        hurt(u,tt,atkOf(u)*sk.v,{melee:1,big:sk.big||sk.v>=2,st:i===n-1?sk.st:0,kb:i===n-1?sk.kb:0,up:i===n-1?sk.up:0,ls:sk.ls||(u.d.p.night&&night?.15:0),dot:sk.dot});beep(300+i*40,.05,'square',.04)}})}
    function shoot(u,sk){const n=sk.h||1;for(let i=0;i<n;i++)u.q.push({t:i*.12,fn:()=>{const t=foeOf(u);if(!u.alive||u.ko||!t)return;u.pose='atk';u.pT=.12;const[nx,ny]=nrm(u,t),sp=(sk.sp||420)*1.1,a2=Math.atan2(ny,nx)+(n>1?(i-(n-1)/2)*.08:0);
      PR.push({x:u.x+nx*18,y:u.y+ny*18,vx:Math.cos(a2)*sp,vy:Math.sin(a2)*sp,z:24,life:1.8,side:u.side,src:u,dmg:atkOf(u)*sk.v,st:sk.st,dot:sk.dot,kb:sk.kb,big:sk.big,lo:sk.lo,zone:sk.zone,c:u.d.lk.acc==='ray'?'#7ae0ff':sk.st?'#ffe040':sk.dot?'#8cff6a':'#ffffff',ic:sk.ic,r:sk.big?9:5});beep(500,.04,'triangle',.03)}})}
    function summon(u,sum,bs){const D=BRMIN[sum.k];for(let i=0;i<sum.n;i++){const a=Math.random()*6.28;MIN.push({side:u.side,k:sum.k,lk:D.lk,x:u.x+Math.cos(a)*24,y:u.y+Math.sin(a)*24,dx:Math.cos(a),dy:Math.sin(a),hp:u.mhp*D.hp*(bs?.6:1),mhp:u.mhp*D.hp,atk:atkOf(u)*D.atk*(u.d.k==='granny'?1.3:1),cd:.5,t:0,life:14})}say(u,sum.n+' 隻'+D.n+'！','#ffd447');beep(700,.1,'sine',.05)}
    function exec(u,sk,ult){const t=foeOf(u);u.pose='cast';u.pT=.3;if(ult)PX.ring(u.x,u.y-20,'#ff5a8a',70);
      switch(sk.t){
        case'hit':strike(u,sk);break;
        case'shot':shoot(u,sk);break;
        case'guard':u.sh=u.mhp*sk.v*(1+(u.d.p.shb||0));u.shT=sk.dur||3.5;u.rf=sk.rf||0;u.ga=A.t;u.pose='guard';u.pT=.5;say(u,sk.n,'#9fe8ff');beep(520,.08,'sine',.05);break;
        case'dodge':u.inv=sk.v;u.ctr=sk.ctr||1;u.ga=A.t;if(sk.hl)u.hp=Math.min(u.mhp,u.hp+u.mhp*sk.hl);say(u,sk.n,'#9fe8ff');beep(820,.06,'sine',.05);break;
        case'heal':{const h=u.mhp*sk.v;u.hp=Math.min(u.mhp,u.hp+h);PX.txt(u.x,u.y-70,'+'+Math.round(h),'#8cff8a',18);if(sk.m){u.bm=sk.m;u.bT=sk.dur}if(sk.mh)MIN.forEach(m=>{if(m.side===u.side)m.hp=m.mhp});beep(990,.1,'sine',.05);break}
        case'buff':u.bm=sk.m;u.bT=sk.dur;if(sk.sp){u.sp=sk.sp;u.spT=sk.dur}if(sk.night&&u.d.p.night){night=true;nightT=0}say(u,sk.n+'！','#ffb0d0');beep(660,.1,'sawtooth',.04);break;
        case'debuff':if(t){if(sk.m){t.db=sk.m;t.dbT=sk.dur}if(sk.blind)t.blind=sk.blind;say(t,sk.blind?'看不見！':'變弱了','#c0a0ff')}break;
        case'summon':summon(u,sk.sum);break;
        case'bomb':for(let i=0;i<(sk.n2||1);i++){const a=i*2.4,r=i?30+i*8:0;const A0=AR();BM.push({x:clamp((t?t.x:200)+Math.cos(a)*r,A0.x0+10,A0.x1-10),y:clamp((t?t.y:300)+Math.sin(a)*r,A0.y0+10,A0.y1-10),t:1.1+i*.15,side:u.side,src:u,dmg:atkOf(u)*sk.v,r:(u.d.k==='chef'?60:46)*KZ()})}beep(300,.1,'triangle',.05);break;
        case'chain':if(t){hurt(u,t,atkOf(u)*sk.v,{st:sk.st,big:1});MIN.forEach(m=>{if(m.side!==u.side&&m.hp>0)hitMin(m,atkOf(u)*sk.v*.6)});BOLT.push({x1:u.x,y1:u.y-20,x2:t.x,y2:t.y-20,t:.25})}beep(1200,.12,'sawtooth',.05);break;
        case'steal':if(t){strike(u,{v:sk.v,h:1});if(t.sh>0){u.sh+=t.sh;u.shT=3;t.sh=0;say(u,'偷到護盾！','#ffd447')}else if(t.bm>1){u.bm=t.bm;u.bT=t.bT;t.bm=1;t.bT=0;say(u,'偷到加成！','#ffd447')}else{u.hp=Math.min(u.mhp,u.hp+u.mhp*.1);say(u,'偷吃一口','#8cff8a')}}break}}
    const isBig=(sk,ult)=>ult||sk.big||sk.t==='bomb'||sk.t==='chain'||(sk.t==='hit'&&sk.v*(sk.h||1)>=2.4);
    /* 兩個鍵：0＝攻擊、1＝技能 */
    function press(u,k){if(!u||!u.alive||u.ko||u.stun>0||u.wind||u.z>4)return false;
      if(k===0){if(u.acd>0)return false;const hit=basic(u);u.acd=u.as*(hit===false?.6:1);return true}
      if(u.scd>0)return false;const sk=nextSk(u),ult=sk===u.d.ul;u.si++;u.scd=skCd(u,sk);
      if(isBig(sk,ult)&&!['guard','dodge','heal','buff'].includes(sk.t)){u.wind={t:(u.side?.6:.3)*(foeOf(u)&&foeOf(u).d.p.silent?.7:1),sk,ult,hid:u.d.p.silent};say(u,sk.n+'！',ult?'#ff8ad0':'#ffb0b0')}
      else{exec(u,sk,ult);if(!['guard','dodge','heal'].includes(sk.t))say(u,sk.n,u.side?'#ffb0b0':'#ffe9a8')}return true}
    /* 電腦（敵人，或玩家開自動）：看距離抓時機按鍵 */
    const sharp=Math.min(.9,.35+f*.012);
    function ai(u,dt){if(!u.alive||u.ko||u.stun>0||u.wind)return;u.aiT=(u.aiT||0)-dt;if(u.aiT>0)return;u.aiT=.1;const t=foeOf(u);if(!t||t.ko)return;const p=u.side?u.pers:'auto',sh=u.side?sharp:.6;
      const b=BRBA[u.d.k]||{},dd=DST(u,t),inR=b.t==='m'?dd<=reach(u)+RAD(u)+RAD(t):b.t==='z'||b.t==='b'?dd<=u.rg*1.6*KZ():true;
      if(u.acd<=0&&inR&&Math.random()<sh)press(u,0);
      if(u.scd>0)return;const sk=nextSk(u);u.hold=(u.hold||0)+.1;
      let go=true;if(sk.t==='heal')go=u.hp<u.mhp*(p==='medic'?.7:.55);else if(sk.t==='guard'||sk.t==='dodge')go=(t.wind&&!t.wind.hid)||dd<90*KZ()&&Math.random()<.3;else if(sk.t==='hit'||sk.t==='steal')go=dd<200*KZ();
      if(p==='sly'&&!t.stun&&sk===u.d.ul)go=go&&Math.random()<.4;if(p==='turtle'&&(sk.t==='guard'||sk.t==='dodge'))go=go||t.wind;if(p==='brute')go=go||Math.random()<.4;
      if(go||u.hold>(u.side?3.5-sharp*2:3)){u.hold=0;press(u,1)}}
    function swapTo(j){if(swapCd>0||j===act[0])return;const n=T[0][j];if(!n||!n.alive||n.ko)return;const o=U(0);if(o&&!o.ko&&(o.wind||o.stun>0))return;
      n.x=o?o.x:100;n.y=o?o.y:300;if(o&&o.d.p.tag)n.hp=Math.min(n.mhp,n.hp+n.mhp*o.d.p.tag);act[0]=j;swapCd=6;n.wind=null;const t=foeOf(n);if(t&&DST(t,n)<140)hurt(n,t,atkOf(n)*1.2,{melee:1,kb:120,big:1});say(n,'換我上！','#ffd447');beep(880,.1,'square',.05)}
    function next(s){const i=T[s].findIndex(u=>!u.ko);if(i<0)return false;const pv=T[s][act[s]];act[s]=i;const u=T[s][i];if(pv&&pv.d.p.tag)u.hp=Math.min(u.mhp,u.hp+u.mhp*pv.d.p.tag);
      const A0=AR();u.x=s?A0.x1-50:A0.x0+50;u.y=(A0.y0+A0.y1)/2;say(u,s?(u.boss?u.boss.n+' 登場！':'下一位！'):'換我上！','#ffd447');return true}
    function finish(win,why){if(res)return;const frac=T[1].reduce((a,u)=>a+(1-Math.max(0,u.hp)/u.mhp),0)/T[1].length;
      const s=brLoad();let earn,txt;if(win){earn=Math.round((40+12*f)*(boss?2.5:1));s.coin+=earn;s.wins++;s.ls=0;let tk=0;if(s.wins%3===0)tk++;if(boss)tk++;s.tk+=tk;s.fl=f+1;s.best=Math.max(s.best,s.fl);
        const lost=T[0].filter(u=>u.ko).length;txt=`${why||''}拿到 🪙 ${earn}${tk?`、🎟 ${tk} 張轉盤券`:''}。下一層：第 ${s.fl+1} 層${(s.fl%10===9)?'（頭目！）':''}${BRSLOT.includes(s.fl)&&s.fl?`。隊伍可以多帶一位了！`:''}`;res={ok:1,stars:lost===0&&U(0).hp>U(0).mhp*.5?3:2}}
      else{earn=Math.round((15+4*f)*Math.max(.3,frac));s.coin+=earn;s.ls=(s.ls|0)+1;txt=`${why||''}安慰獎 🪙 ${earn}。回大廳升級、升星，或抽新鬥士再來。`;res={ok:0}}
      brSave(s);res.txt=txt;endT=0}
    function applyPK(u,p){if(!u)return;if(p.k==='bread'){u.hp=Math.min(u.mhp,u.hp+u.mhp*.15);say(u,'+血','#8cff8a')}else if(p.k==='soda'){u.scd=0;say(u,'技能好了！','#ff8ad0')}else{const t=foeOf(u);if(t){hurt(u,t,atkOf(u)*1.5,{st:.8});say(t,'拖鞋爆擊！','#ffd447')}}beep(990,.08,'sine',.05)}
    /* 移動：等速直線，撞牆依入射角＝反射角彈開；互撞也彈開 */
    function bounce(o,r,isU){const A0=AR();let hit=0,nx=0,ny=0;/* v62 撞牆後隨機反彈角：離牆法線 20°~70°，不會卡在左右或上下來回 */
      if(o.x-r<A0.x0){o.x=A0.x0+r;if(o.dx<0)nx+=1;o.dx=Math.abs(o.dx);if(o.ix<0){hit=-o.ix;o.ix=-o.ix*.35}}
      if(o.x+r>A0.x1){o.x=A0.x1-r;if(o.dx>0)nx-=1;o.dx=-Math.abs(o.dx);if(o.ix>0){hit=o.ix;o.ix=-o.ix*.35}}
      if(o.y-r*.6<A0.y0){o.y=A0.y0+r*.6;if(o.dy<0)ny+=1;o.dy=Math.abs(o.dy);if(o.iy<0){hit=Math.max(hit,-o.iy);o.iy=-o.iy*.35}}
      if(o.y>A0.y1){o.y=A0.y1;if(o.dy>0)ny-=1;o.dy=-Math.abs(o.dy);if(o.iy>0){hit=Math.max(hit,o.iy);o.iy=-o.iy*.35}}
      if((nx||ny)&&o.dx!==undefined){const b=Math.atan2(ny,nx),a=(20+Math.random()*50)*Math.PI/180*(Math.random()<.5?-1:1);o.dx=Math.cos(b+a);o.dy=Math.sin(b+a)}
      if(isU&&hit>180){hurt(null,o,o.mhp*.05*(o.kbs&&o.kbs.d.p.wall?2:1),{env:1});say(o,'撞到圍繩！','#ff9f40');shk=Math.max(shk,5);PX.burst(o.x,o.y-20,'#ffffff',10,160,3);beep(140,.1,'sawtooth',.05)}}
    function collide(a,b,ra,rb,bumpDmg){const d=hyp(a.x-b.x,a.y-b.y);if(d>=ra+rb||d<=0)return false;const nx=(a.x-b.x)/d,ny=(a.y-b.y)/d,ov=(ra+rb-d)/2;
      a.x+=nx*ov;a.y+=ny*ov;b.x-=nx*ov;b.y-=ny*ov;
      const da=a.dx*nx+a.dy*ny;if(da<0){a.dx-=2*da*nx;a.dy-=2*da*ny}const db=b.dx*-nx+b.dy*-ny;if(db<0){b.dx+=2*db*nx;b.dy+=2*db*ny}return true}
    function move(u,dt){const sp=u.mv*(u.sp||1)*(u.stun>0?.25:1)*(u.wind?.4:1);u.x+=(u.dx*sp+u.ix)*dt;u.y+=(u.dy*sp*.8+u.iy)*dt;const fr=Math.pow(ar===4?.25:.06,dt);u.ix*=fr;u.iy*=fr;if(windT>0)u.x+=wind*80*dt*(u.d.p.heavy?.3:1);
      const l=hyp(u.dx,u.dy)||1;u.dx/=l;u.dy/=l;bounce(u,RAD(u),1);if(Math.abs(u.dx)>.15&&!u.pT)u.face=u.dx>0?1:-1;u.wT=(u.wT||0)+dt}
    const HND={tall:1,
      down(x,y){const H=HH();
        for(const p of PK)if(hyp(p.x-x,p.y-y)<34&&!p.gone){p.gone=1;applyPK(U(0),p);return}
        const by=H-112;if(hyp(x-112,y-by)<58){if(!press(U(0),0)&&U(0)&&U(0).acd>0)beep(160,.04,'sine',.03);return}
        if(hyp(x-288,y-by)<58){if(!press(U(0),1)&&U(0)&&U(0).scd>0)beep(160,.04,'sine',.03);return}
        T[0].forEach((u,j)=>{const bx=26+j*54,bb=H-30;if(x>bx-24&&x<bx+24&&y>bb-22&&y<bb+22)swapTo(j)});
        if(x>246&&x<314&&y>H-50){spd=spd===1?2:spd===2?3:1;const s=brLoad();s.spd2=spd;brSave(s);beep(500+spd*150,.06);return}
        if(x>320&&y>H-50){auto=!auto;const s=brLoad();s.auto=auto;brSave(s);beep(600,.06)}},
      update(dt){if(res){endT+=dt;if(endT>1.2&&!A.done){if(res.ok)A.end(ui,true,res.stars,res.txt);else A.end(ui,false,0,res.txt,'被打倒了')}return}
        if(slow>0){slow-=dt;dt*=.35}
        if(!HND.init){HND.init=1;const A0=AR();for(const s of [0,1])T[s].forEach(u=>{u.y=(A0.y0+A0.y1)/2+(s?-30:30);u.x=s?A0.x1-70:A0.x0+70})}
        timeL-=dt;if(timeL<=0){const a=T[0].reduce((s,u)=>s+Math.max(0,u.hp)/u.mhp,0)/T[0].length,b=T[1].reduce((s,u)=>s+Math.max(0,u.hp)/u.mhp,0)/T[1].length;finish(a>=b,a>=b?'時間到，血量比較多！':'時間到，對手血量比較多。');return}
        swapCd-=dt;const A0=AR();
        if(ar===1||T.some(s=>s.some(u=>u.d.p.night))){nightT+=dt;if(nightT>10){nightT=0;night=!night;PX.txt(200,150,night?'🌙 夜晚降臨':'☀️ 天亮了','#ffe9a8',20)}}
        envT-=dt;if(envT<=0){envT=ar===0?9:ar===2?8:ar===3?6.5:ar===5?6:99;const rx=()=>A0.x0+30+Math.random()*(A0.x1-A0.x0-60),ry=()=>A0.y0+30+Math.random()*(A0.y1-A0.y0-60);
          if(ar===0)PK.push({x:rx(),y:ry(),k:'bread',t:0});
          if(ar===5)PK.push({x:rx(),y:ry(),k:pick(Math.random,['bread','soda','slipper']),t:0});
          if(ar===2){wind=Math.random()<.5?-1:1;windT=1.4;PX.txt(200,160,wind>0?'強風 →':'← 強風','#dff',20);beep(200,.3,'sine',.03)}
          if(ar===3){const u=Math.random()<.5?U(0):U(1);FALL.push({x:clamp((u?u.x:200)+(Math.random()-.5)*50,A0.x0+20,A0.x1-20),y:clamp((u?u.y:300)+(Math.random()-.5)*50,A0.y0+20,A0.y1-20),t:1.2})}}
        if(windT>0)windT-=dt;
        for(let i=FALL.length-1;i>=0;i--){const b=FALL[i];b.t-=dt;if(b.t<=0){FALL.splice(i,1);PX.burst(b.x,b.y,'#c07a4a',14,180,4);beep(140,.12,'sawtooth',.05);[U(0),U(1)].forEach(u=>{if(u&&!u.ko&&hyp(u.x-b.x,u.y-b.y)<34)hurt(null,u,u.mhp*.12,{env:1,st:.5})})}}
        for(let i=PK.length-1;i>=0;i--){const p=PK[i];p.t+=dt;if(p.gone){PK.splice(i,1);continue}if(p.t>3.5){p.gone=1;const e=U(1);if(e&&!e.ko){applyPK(e,p);say(e,'被搶走了！','#ff8a8a')}}}
        for(const s of [0,1]){const u=U(s);if(!u)continue;
          if(u.ko){u.koT=(u.koT||0)+dt;if(u.koT>.9){u.koT=0;if(!next(s)){finish(s===1,s===1?'全部打倒！':'');return}}continue}
          u.acd-=dt;u.scd-=dt;u.inv=Math.max(0,u.inv-dt);u.stun=Math.max(0,u.stun-dt);u.fl=Math.max(0,u.fl-dt);u.pT=Math.max(0,u.pT-dt);if(u.pT<=0&&u.pose!=='ko')u.pose='walk';u.bump-=dt;
          u.blind=Math.max(0,u.blind-dt);if(u.shT>0){u.shT-=dt;if(u.shT<=0){u.sh=0;u.rf=0}}if(u.bT>0){u.bT-=dt;if(u.bT<=0)u.bm=1}if(u.dbT>0){u.dbT-=dt;if(u.dbT<=0)u.db=1}if(u.spT>0){u.spT-=dt;if(u.spT<=0)u.sp=1}
          if(u.slT>0)u.slT-=dt;if(u.d.p.regen&&u.hp<u.mhp)u.hp=Math.min(u.mhp,u.hp+u.mhp*u.d.p.regen*dt);
          if(u.dotT>0){u.dotT-=dt;u.hp-=u.dot*dt;if(u.hp<=0){die(u);continue}}
          if(u.z>0||u.vz){u.vz-=1300*dt;u.z=Math.max(0,u.z+u.vz*dt);u.stun=Math.max(u.stun,.05);if(u.z<=0&&u.vz<0){u.vz=0;PX.burst(u.x,u.y,'#d8c8a8',10,140,3);shk=Math.max(shk,3);beep(120,.08,'sawtooth',.04)}}
          for(let i=u.q.length-1;i>=0;i--){const q=u.q[i];q.t-=dt;if(q.t<=0){u.q.splice(i,1);q.fn()}}
          move(u,dt);
          if(u.boss&&u.boss.ph[u.ph]&&u.hp<u.mhp*u.boss.ph[u.ph].at){const P=u.boss.ph[u.ph++];say(u,P.say,'#ff8a8a');PX.ring(u.x,u.y-30,'#ff5a6e',80);shk=Math.max(shk,8);
            if(P.buff)u.bbuf=(u.bbuf||1)*P.buff;if(P.sum)summon(u,P.sum,1);if(P.skill)u.extra=P.skill;if(P.fast){u.bfast=P.fast;u.as*=P.fast;u.mv*=1.15}if(P.shield){u.sh=u.mhp*P.shield;u.shT=8;u.rf=.25}if(P.night){night=true;nightT=0}}
          if(u.stun>0)continue;
          if(u.wind){u.wind.t-=dt;u.pose='cast';if(u.wind.t<=0){const w=u.wind;u.wind=null;exec(u,w.sk,w.ult)}continue}
          if(s===1||auto)ai(u,dt)}
        const a=U(0),b=U(1);
        if(a&&b&&!a.ko&&!b.ko&&a.z<4&&b.z<4&&collide(a,b,RAD(a),RAD(b))){if(a.bump<=0&&b.bump<=0){a.bump=b.bump=.6;hurt(a,b,atkOf(a)*.25,{env:0});hurt(b,a,atkOf(b)*.25,{env:0});PX.ring((a.x+b.x)/2,(a.y+b.y)/2-16,'#ffffff',24);beep(260,.05,'square',.03)}}
        /* 召喚物：一樣自動彈來彈去，撞到敵人就咬一口 */
        for(let i=MIN.length-1;i>=0;i--){const m=MIN[i];m.life-=dt;m.t+=dt;m.cd-=dt;if(m.hp<=0||m.life<=0){MIN.splice(i,1);continue}
          const t=U(1-m.side);if(t&&!t.ko){const[nx,ny]=nrm(m,t);m.dx=m.dx*.97+nx*.06;m.dy=m.dy*.97+ny*.06;const l=hyp(m.dx,m.dy)||1;m.dx/=l;m.dy/=l}
          m.x+=m.dx*95*dt;m.y+=m.dy*80*dt;bounce(m,9*KZ());
          if(t&&!t.ko&&t.z<4&&collide(m,t,10*KZ(),RAD(t))&&m.cd<=0){m.cd=.8;hurt(U(m.side),t,m.atk,{basic:1});m.hop=.15}m.hop=Math.max(0,(m.hop||0)-dt)}
        for(let i=PR.length-1;i>=0;i--){const p=PR[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot=(p.rot||0)+dt*14;p.life-=dt;
          if(p.bounce){const A1=AR();if(p.x<A1.x0||p.x>A1.x1){p.vx*=-1;p.bounce--}if(p.y<A1.y0||p.y>A1.y1){p.vy*=-1;p.bounce--}}
          const t=U(1-p.side);let hm=null;for(const m of MIN)if(m.side!==p.side&&m.hp>0&&hyp(m.x-p.x,m.y-p.y)<14&&!p.lo&&!(p.hit&&p.hit.includes(m))){hm=m;break}
          if(hm){hitMin(hm,p.dmg);if(p.pierce)p.hit.push(hm);else{PR.splice(i,1);continue}}
          if(t&&!t.ko&&t.z<20&&hyp(t.x-p.x,t.y-p.y)<RAD(t)+6){PR.splice(i,1);hurt(p.src,t,p.dmg,{st:p.st,dot:p.dot,kb:p.kb,big:p.big,basic:p.basic,melee:DST(p.src,t)<120});if(p.heal)p.src.hp=Math.min(p.src.mhp,p.src.hp+p.src.mhp*p.heal);if(p.zone)ZN.push({x:t.x,y:t.y,w:56*KZ(),k:p.zone,side:p.side,src:p.src,t:5,mt:5});continue}
          const A1=AR();if(p.life<=0||p.x<A1.x0-30||p.x>A1.x1+30||p.y<A1.y0-30||p.y>A1.y1+30)PR.splice(i,1)}
        for(let i=BM.length-1;i>=0;i--){const b=BM[i];b.t-=dt;if(b.t<=0){BM.splice(i,1);PX.burst(b.x,b.y,'#ff9f40',22,240,5);PX.ring(b.x,b.y,'#ffd447',b.r);beep(90,.25,'sawtooth',.07);shk=Math.max(shk,5);const t=U(1-b.side);if(t&&!t.ko&&hyp(t.x-b.x,t.y-b.y)<b.r){hurt(b.src,t,b.dmg,{big:1,bomb:1});push(b,t,200)}MIN.forEach(m=>{if(m.side!==b.side&&hyp(m.x-b.x,m.y-b.y)<b.r)hitMin(m,b.dmg*.6)})}}
        for(const L of [SW,BEAM,BOLT])for(let i=L.length-1;i>=0;i--){L[i].t-=dt;if(L[i].t<=0)L.splice(i,1)}
        for(let i=ZN.length-1;i>=0;i--){const z=ZN[i];z.t-=dt;if(z.t<=0){ZN.splice(i,1);continue}const u=U(1-z.side);if(!u||u.ko||hyp(u.x-z.x,(u.y-z.y)*1.4)>z.w/2||u.z>6||u.d.p.float)continue;
          if(z.k==='water'){if(!(u.slT>0)&&!u.d.p.heavy){u.slT=2;u.stun=Math.max(u.stun,.5);u.wind=null;say(u,'踩到水滑倒！','#9fe8ff')}}
          else{u.hp-=atkOf(z.src)*.35*dt*(1-(u.d.p.fire||0));u.fT=(u.fT||0)+dt;if(u.fT>.5){u.fT=0;PX.txt(u.x,u.y-60,'燙！','#ff9f40',13)}if(u.hp<=0)die(u)}}
        for(const s of [0,1])T[s].forEach((u,j)=>{if(j!==act[s]&&!u.ko)u.hp=Math.min(u.mhp,u.hp+u.mhp*.03*dt)})},
      draw(c){if((bpT-=1)<=0){bpT=60;calcBP()}const H=HH(),K=KZ(),A0=AR();c.save();if(shk>0){c.translate((Math.random()-.5)*shk,(Math.random()-.5)*shk);shk=Math.max(0,shk-.6)}
        if(GX13.on()){GX13.brawl(c,{H,K,A0,ar,night,ZN,FALL,BM,PK,MIN,U,PR,SW,BEAM,BOLT,boss,f,timeL,T,act,nextSk,seq,foeOf,DST,reach,RAD,spd,auto,swapCd,t:A.t,BP,skCd});return}
        brRing(c,ar,H,A0);if(night){c.fillStyle='#0a0830aa';c.fillRect(0,0,400,H-180)}
        for(const z of ZN){const al=Math.min(1,z.t);c.globalAlpha=al*.85;if(z.k==='water'){c.fillStyle='#7ad8ff88';c.beginPath();c.ellipse(z.x,z.y,z.w/2,z.w/3,0,0,7);c.fill();c.fillStyle='#ffffffaa';c.fillRect(z.x-z.w/5,z.y-3,8,2);c.fillRect(z.x+z.w/8,z.y+4,5,2)}
          else{c.fillStyle='#ff6a2a55';c.beginPath();c.ellipse(z.x,z.y,z.w/2,z.w/3,0,0,7);c.fill();for(let k=0;k<6;k++){const a=k*1.05,fx=z.x+Math.cos(a)*z.w*.28,fy=z.y+Math.sin(a)*z.w*.18,fh=9+Math.sin(A.t*12+k*2)*4;c.fillStyle=k%2?'#ffb040':'#ff5a2a';c.beginPath();c.moveTo(fx-5,fy);c.quadraticCurveTo(fx,fy-fh*1.6,fx+5,fy);c.fill()}}c.globalAlpha=1}
        for(const b of FALL){const k=1-b.t/1.2;c.fillStyle='#00000055';c.beginPath();c.ellipse(b.x,b.y,14+k*12,7+k*5,0,0,7);c.fill();c.fillStyle='#c07a4a';c.fillRect(b.x-12,b.y-14-(1-k)*260,24,14);c.fillStyle='#e0a070';c.fillRect(b.x-12,b.y-14-(1-k)*260,24,3)}
        for(const b of BM){c.fillStyle='#00000040';c.beginPath();c.ellipse(b.x,b.y,b.r,b.r*.6,0,0,7);c.fill();c.strokeStyle=b.t<.4?'#ff3a3a':'#ffb040';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.ellipse(b.x,b.y,b.r,b.r*.6,0,0,7);c.stroke();c.setLineDash([]);c.fillStyle='#2a2a30';c.beginPath();c.arc(b.x,b.y-4,8,0,7);c.fill();c.fillStyle=(b.t*8|0)%2?'#ff3a3a':'#ffd447';c.fillRect(b.x-2,b.y-15,4,5)}
        for(const p of PK){if(p.gone)continue;if(p.t>2.5&&(p.t*8|0)%2)continue;c.fillStyle='#ffffff33';c.beginPath();c.arc(p.x,p.y,18,0,7);c.fill();D.tx(c,{bread:'🍞',soda:'🥤',slipper:'🩴'}[p.k],p.x,p.y,24,'#fff');c.strokeStyle='#ffd447';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,18,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-p.t/3.5));c.stroke()}
        /* 依 y 排序畫：後面的先畫 */
        const ents=[...MIN.map(m=>({y:m.y,m})),...[U(0),U(1)].filter(Boolean).map(u=>({y:u.y,u}))].sort((a,b)=>a.y-b.y);
        for(const e of ents){if(e.m){const m=e.m;c.fillStyle='#00000044';c.beginPath();c.ellipse(m.x,m.y,9*K,4*K,0,0,7);c.fill();c.save();c.translate(m.x,m.y-(m.hop?5:0));c.scale((m.dx<0?-1:1)*1.6*K,1.6*K);c.translate(-8,-24);c.globalAlpha=m.k==='clone'?.6:1;brSpriteDraw(c,m.lk,m.hop?'atk':'walk',(m.t*6|0)%2,false);c.restore();D.bar(c,m.x-12,m.y-46*K,24,3,m.hp/m.mhp,m.side?'#ff5a6e':'#5ee07a');continue}
          const u=e.u,s=3.3*u.sz*K;c.save();c.fillStyle='#00000055';c.beginPath();c.ellipse(u.x,u.y,RAD(u)*1.1,RAD(u)*.45,0,0,7);c.fill();
          if(!u.ko){c.strokeStyle=u.side?'#ff5a6e':'#5ee07a';c.lineWidth=2;c.globalAlpha=.8;c.beginPath();c.ellipse(u.x,u.y,RAD(u)*1.15,RAD(u)*.5,0,0,7);c.stroke();c.globalAlpha=1;
            const ax=u.x+u.dx*RAD(u)*1.5,ay=u.y+u.dy*RAD(u)*.7;c.fillStyle=u.side?'#ff5a6e':'#5ee07a';c.beginPath();c.arc(ax,ay,3,0,7);c.fill()}
          if(u.inv>0)c.globalAlpha=.5;c.translate(u.x,u.y-u.z-(u.pose==='walk'?Math.abs(Math.sin((u.wT||0)*10))*2:0));if(u.ko){c.rotate(-u.face*Math.PI/2);c.translate(0,-6)}else if(u.z>4)c.rotate(u.face*Math.min(.7,u.z/90));if(u.pose==='atk')c.rotate(u.face*.1);
          c.scale(u.face*s,s);c.translate(-8,-24);brSpriteDraw(c,u.d.lk,u.ko?'ko':u.pose,((u.wT||0)*7|0)%2,u.fl>0);c.restore();
          const top=u.y-u.z-84*u.sz*K;
          if(u.sh>0&&!u.ko){c.strokeStyle='#9fe8ffcc';c.lineWidth=3;c.beginPath();c.arc(u.x,u.y-u.z-32*u.sz*K,36*u.sz*K,0,7);c.stroke();c.fillStyle='#9fe8ff1a';c.fill()}
          if(u.stun>0&&!u.ko&&u.z<4){for(let k=0;k<3;k++){const a=A.t*5+k*2.1;D.tx(c,'★',u.x+Math.cos(a)*16,top+8+Math.sin(a)*4,12,'#ffd447')}}
          if(u.wind&&!u.ko&&!u.wind.hid){const big=u.side===1;D.ci(c,u.x,top-8,big?14:11,big?'#ff3a3a':'#ffb040');D.tx(c,'！',u.x,top-8,big?19:15,'#fff')}
          if(!u.ko){D.bar(c,u.x-20,top-22,40,5,Math.max(0,u.hp)/u.mhp,u.side?'#ff5a6e':'#5ee07a')}
          if(u.blind>0)D.tx(c,'💨',u.x+20,top,16,'#fff');if(u.db<1)D.tx(c,'⬇',u.x+20,top+14,13,'#c0a0ff');if(u.bm>1)D.tx(c,'⬆',u.x-20,top+14,13,'#ffb0d0')}
        for(const p of PR){c.save();c.fillStyle='#00000033';c.beginPath();c.ellipse(p.x,p.y,5,2.5,0,0,7);c.fill();c.restore();const q={...p,y:p.y-(p.z||20)-(p.arc?Math.sin(Math.min(1,(1.6-p.life)/.5)*Math.PI)*20:0)};if(p.ic&&p.r>6){D.tx(c,p.ic,q.x,q.y,22,'#fff');continue}if(p.pk){brProj(c,q);continue}c.fillStyle=p.c;c.beginPath();c.arc(q.x,q.y,p.r*.8,0,7);c.fill()}
        for(const w of SW)brSwoosh(c,w,w.y+18);
        for(const b of BEAM){const k=b.t/.18;c.save();c.globalAlpha=k;c.strokeStyle=b.c;c.lineWidth=9*k+2;c.lineCap='round';c.beginPath();c.moveTo(b.x1,b.y1);c.lineTo(b.x2,b.y2);c.stroke();c.strokeStyle='#ffffff';c.lineWidth=3;c.stroke();c.restore()}
        for(const b of BOLT){c.strokeStyle='#bff4ff';c.lineWidth=3;c.beginPath();c.moveTo(b.x1,b.y1);for(let k=1;k<=6;k++)c.lineTo(b.x1+(b.x2-b.x1)*k/6+(k<6?(Math.random()-.5)*16:0),b.y1+(b.y2-b.y1)*k/6+(k<6?(Math.random()-.5)*16:0));c.stroke()}
        c.restore();
        /* 上方 HUD */
        c.fillStyle='#0b0f1ecc';c.fillRect(0,0,400,98);
        D.tx(c,(boss?'👑 頭目戰・':'')+`第 ${f+1} 層・${BRAR[ar][0]}`,200,14,13,'#ffe9a8');D.tx(c,Math.ceil(timeL)+'',200,36,18,timeL<15?'#ff8a8a':'#fff');if(ar===1||night)D.tx(c,night?'🌙':'☀️',200,62,16,'#fff');
        [[0,10,'left'],[1,390,'right']].forEach(([s,x0,al])=>{const u=U(s);if(!u)return;const w=160,bx=s?x0-w:x0;
          D.tx(c,(u.boss?u.boss.n:u.d.n)+(s?`〔${BRPER[u.pers][0]}〕`:''),x0,30,13,u.boss?'#ffb040':BRR[u.d.r][1],al);
          D.bar(c,bx,42,w,12,Math.max(0,u.hp)/u.mhp,s?'#ff5a6e':'#5ee07a');if(u.sh>0)D.bar(c,bx,42,w*Math.min(1,u.sh/u.mhp),4,1,'#9fe8ff');D.tx(c,Math.max(0,Math.ceil(u.hp))+'',bx+w/2,48,10,'#fff');
          const nk=nextSk(u);D.tx(c,'下一招 '+nk.n,s?x0:x0,64,11,nk===u.d.ul?'#ff8ad0':'#9aa7c0',al);
          T[s].forEach((v,j)=>{const px=s?x0-8-j*18:x0+8+j*18;D.ci(c,px,82,6,v.ko?'#3a3a48':j===act[s]?'#ffd447':'#7a8aa0')})});
        /* 下方：攻擊、技能兩個大鍵 */
        const P0=U(0);c.fillStyle='#0b0f1ee6';c.fillRect(0,H-184,400,184+BP);c.fillStyle='#ffffff12';c.fillRect(0,H-180,400,2);
        if(P0){const by=H-112,ok=!P0.ko&&P0.stun<=0&&!P0.wind&&P0.z<4;
          const b0=BRBA[P0.d.k]||{},inR=foeOf(P0)&&(b0.t==='m'?DST(P0,foeOf(P0))<=reach(P0)+RAD(P0)+RAD(foeOf(P0)):b0.t==='p'?true:DST(P0,foeOf(P0))<=P0.rg*1.6*K);
          const ar0=P0.acd<=0&&ok;D.ci(c,112,by,54,ar0?(inR?'#e04a3a':'#7a3a3a'):'#2a3040');if(ar0&&inR&&b0.t!=='p'){c.strokeStyle='#ffd447';c.lineWidth=4;c.beginPath();c.arc(112,by,58+Math.sin(A.t*14)*3,0,7);c.stroke()}
          if(P0.acd>0){c.fillStyle='#000000aa';c.beginPath();c.moveTo(112,by);c.arc(112,by,54,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,P0.acd/P0.as));c.fill()}
          D.tx(c,'攻擊',112,by-8,22,'#fff');D.tx(c,b0.t==='m'?(inR?'打得到！':'靠近再按'):b0.t==='p'?'瞄準丟出':(inR?'射程內':'太遠'),112,by+18,11,'#ffe9a8');
          const nk=nextSk(P0),isU=nk===P0.d.ul,sr=P0.scd<=0&&ok;D.ci(c,288,by,54,sr?(isU?'#c03a8a':['guard','dodge'].includes(nk.t)?'#2a6a9a':nk.t==='heal'?'#2a8a4a':'#9a5a2a'):'#2a3040');
          if(sr&&U(1)&&U(1).wind&&!U(1).wind.hid&&['guard','dodge'].includes(nk.t)){c.strokeStyle='#ffd447';c.lineWidth=4;c.beginPath();c.arc(288,by,58+Math.sin(A.t*20)*3,0,7);c.stroke()}
          if(P0.scd>0){c.fillStyle='#000000aa';c.beginPath();c.moveTo(288,by);c.arc(288,by,54,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,P0.scd/skCd(P0,nk)));c.fill()}
          D.tx(c,nk.ic||'✨',288,by-14,26,'#fff');D.tx(c,(isU?'大招・':'')+nk.n,288,by+16,12,'#fff');D.tx(c,P0.scd>0?Math.ceil(P0.scd)+' 秒':'技能',288,by+32,11,P0.scd>0?'#9aa7c0':'#ffe9a8');
          const sq=seq(P0);sq.forEach((x,i)=>{D.ci(c,254+i*23,by+59,3.5,i===P0.si%4?'#ffd447':'#4a5a7a')})}
        T[0].forEach((u,j)=>{const bx=26+j*54,bb=H-30;c.globalAlpha=u.ko?.35:1;D.rr(c,bx-24,bb-22,48,44,8,j===act[0]?'#ffd44755':'#ffffff14');c.save();c.translate(bx,bb+18);c.scale(1.5,1.5);c.translate(-8,-24);brSpriteDraw(c,u.d.lk,'idle',0,false);c.restore();
          D.bar(c,bx-20,bb+18,40,4,Math.max(0,u.hp)/u.mhp,'#5ee07a');c.globalAlpha=1;if(j!==act[0]&&!u.ko&&swapCd>0)D.tx(c,Math.ceil(swapCd)+'',bx,bb,14,'#fff')});
        if(T[0].length>1)D.tx(c,'點頭像換人',26+T[0].length*54-10,H-30,11,'#9aa7c0','left');
        D.rr(c,250,H-46,62,30,15,spd>1?'#ffd040':'#2a3040');D.tx(c,'速度 '+spd+'x',281,H-31,12,spd>1?'#3a2a00':'#9aa7c0');D.rr(c,322,H-46,70,30,15,auto?'#5ee07a':'#2a3040');D.tx(c,auto?'自動 開':'自動 關',357,H-31,12,auto?'#0b2a14':'#9aa7c0')}
    };{const BRBASE=2;/* v62：舊的 2 倍速當作基礎 1x */const _u=HND.update;HND.update=dt=>{const m=spd*BRBASE,n=Math.ceil(m);for(let i=0;i<n;i++)_u(dt*m/n)}}const A=arena(el,HND);
    const api={destroy:A.stop,gift(){const u=U(0);if(!u||A.done||res)return'';u.scd=0;u.acd=0;u.hp=Math.min(u.mhp,u.hp+u.mhp*.3);return'技能馬上好、補血 30%'},
      _B:()=>({T,act,f,get spd(){return spd},get res(){return res},step(dt){A.t+=dt;HND.update(dt)},auto:v=>{auto=v},press:k=>press(U(0),k),A})};
    window.__BR=api._B;
    return api}
};
function brProj(c,p){c.save();c.translate(p.x,p.y);const d=p.vx<0?-1:1;
  if(p.pk==='eraser'){c.rotate(p.rot);c.fillStyle='#ff9fc0';c.fillRect(-6,-4,12,8);c.fillStyle='#3a6ad0';c.fillRect(-6,-4,4,8)}
  else if(p.pk==='star'){c.rotate(p.rot*1.6);c.fillStyle='#c8d0e0';c.beginPath();for(let k=0;k<8;k++){const r=k%2?2.5:9,a=k*Math.PI/4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.fillStyle='#2a2a3a';c.fillRect(-1.5,-1.5,3,3)}
  else if(p.pk==='banana'){c.rotate(p.rot);c.strokeStyle='#ffe040';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(0,0,8,.3,2.6);c.stroke();c.fillStyle='#6a4a1a';c.fillRect(6,-1,3,3)}
  else if(p.pk==='oil'){c.fillStyle='#ffb040';c.beginPath();c.ellipse(0,0,8,5,0,0,7);c.fill();c.fillStyle='#ff7a2a';c.beginPath();c.arc(-d*9,2,3,0,7);c.arc(-d*15,4,2,0,7);c.fill();c.fillStyle='#fff6';c.fillRect(-3,-3,4,2)}
  else if(p.pk==='pearl'){c.fillStyle='#3a2414';c.beginPath();c.arc(0,0,5,0,7);c.fill();c.fillStyle='#fff8';c.fillRect(-2,-3,2,2)}
  else if(p.pk==='letter'||p.pk==='ticket'){c.rotate(Math.sin(p.rot)*.4);c.fillStyle=p.pk==='letter'?'#f4f0e0':'#ffe8a0';c.fillRect(-8,-5,16,10);c.strokeStyle=p.pk==='letter'?'#c03a2a':'#3a3a3a';c.lineWidth=1.5;c.beginPath();c.moveTo(-8,-5);c.lineTo(0,1);c.lineTo(8,-5);c.stroke()}
  else if(p.pk==='moon'){c.rotate(p.rot);c.fillStyle='#c0302a';c.beginPath();c.arc(0,0,7,0,Math.PI);c.fill()}
  else if(p.pk==='key'){c.rotate(p.rot*.5);c.fillStyle='#e8e8f0';c.fillRect(-5,-5,10,10);c.fillStyle='#3a3a4a';c.fillRect(-2,-2,4,4)}
  else if(p.pk==='pill'){c.rotate(p.rot);c.fillStyle='#ff6a8a';c.fillRect(-6,-3,6,6);c.fillStyle='#fff';c.fillRect(0,-3,6,6)}
  else if(p.pk==='card'){c.rotate(p.rot*1.3);c.fillStyle='#fff';c.fillRect(-5,-7,10,14);c.fillStyle='#e02a2a';c.fillRect(-2,-2,4,4)}
  else if(p.pk==='wrap'){c.strokeStyle='#d8ccb0';c.lineWidth=4;c.beginPath();c.moveTo(-d*22,Math.sin(p.rot)*4);c.quadraticCurveTo(-d*10,-6,0,0);c.stroke()}
  else if(p.pk==='note'){c.fillStyle='#ffd447';c.beginPath();c.arc(-3,4,4,0,7);c.fill();c.fillRect(0,-8,2,12);c.fillRect(0,-8,7,2);c.globalAlpha=.4;c.strokeStyle='#ffd447';c.beginPath();c.arc(-d*6,0,12,-1,1);c.stroke()}
  else if(p.pk==='wisp'){c.fillStyle='#9fe8ff88';c.beginPath();c.arc(0,0,9+Math.sin(p.rot)*2,0,7);c.fill();c.fillStyle='#e8f8ff';c.beginPath();c.arc(0,0,4,0,7);c.fill()}
  else if(p.pk==='wind'){c.rotate(p.rot);c.strokeStyle='#dff4ff';c.lineWidth=2.5;c.beginPath();for(let k=0;k<3;k++)c.arc(0,0,4+k*4,k,k+3.5);c.stroke()}
  else if(p.pk==='shell'){c.rotate(Math.atan2(p.vy||0,p.vx));c.fillStyle='#5a6a48';c.fillRect(-8,-4,14,8);c.fillStyle='#c0302a';c.fillRect(6,-4,3,8)}
  else if(p.pk==='yarn'){c.rotate(p.rot*.6);c.fillStyle='#ff5a8a';c.beginPath();c.arc(0,0,8,0,7);c.fill();c.strokeStyle='#ffc0d8';c.lineWidth=1.5;c.beginPath();c.moveTo(-7,-3);c.quadraticCurveTo(0,4,7,-3);c.moveTo(-6,3);c.quadraticCurveTo(0,-5,6,4);c.stroke()}
  c.restore()}
function brSwoosh(c,w,gy){const k=w.t/w.mt,d=w.d;c.save();c.globalAlpha=Math.min(1,k*1.4);c.strokeStyle=w.c||'#fff';c.lineCap='round';
  if(w.fx==='arc'){c.lineWidth=6*k+1;c.beginPath();c.arc(w.x-d*10,w.y+4,30,d>0?-1.6+(1-k)*.6:Math.PI+1.6-(1-k)*.6,d>0?.6:Math.PI-.6,d<0);c.stroke()}
  else if(w.fx==='wide'){c.lineWidth=7*k+2;c.beginPath();c.ellipse(w.x+d*(w.w||60)*.3,w.y+20,(w.w||60)*.75,22,0,d>0?-1.4:Math.PI+1.4,d>0?1.2:Math.PI-1.2,d<0);c.stroke();c.globalAlpha*=.5;c.lineWidth=3;c.beginPath();c.ellipse(w.x+d*(w.w||60)*.3,w.y+24,(w.w||60)*.6,16,0,d>0?-1.2:Math.PI+1.2,d>0?1:Math.PI-1,d<0);c.stroke()}
  else if(w.fx==='jab'){c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(w.x-d*(20+i*6),w.y-8+i*8);c.lineTo(w.x-d*(4+i*2),w.y-8+i*8);c.stroke()}if(w.cmb===3){D.tx(c,'💥',w.x+d*6,w.y,26,'#fff')}else D.ci(c,w.x+d*4,w.y,6*k+2,'#ffffff')}
  else if(w.fx==='claw'){c.lineWidth=3;c.strokeStyle=w.fl?'#ff5a6e':'#ffffff';for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(w.x-12+i*7,w.y-18+(w.fl?20:0));c.lineTo(w.x+12+i*7,w.y+14-(w.fl?20:0));c.stroke()}}
  else if(w.fx==='bite'){c.lineWidth=4;c.beginPath();c.arc(w.x,w.y-4,12,Math.PI*1.1,Math.PI*1.9);c.stroke();c.beginPath();c.arc(w.x,w.y+8,12,Math.PI*.1,Math.PI*.9);c.stroke()}
  else if(w.fx==='bash'){c.lineWidth=5*k+1;c.beginPath();c.arc(w.x-d*8,w.y+6,22+(1-k)*16,d>0?-.9:Math.PI-.9,d>0?.9:Math.PI+.9);c.stroke()}
  else if(w.fx==='slam'){c.lineWidth=4*k+1;c.beginPath();c.ellipse(w.x,gy,14+(1-k)*(w.w||50),6+(1-k)*4,0,0,7);c.stroke()}
  else if(w.fx==='dash'){c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(w.x-d*(30+i*10),w.y-14+i*9);c.lineTo(w.x-d*(70+i*12),w.y-14+i*9);c.stroke()}D.ci(c,w.x,w.y,8*k+3,'#ffffff')}
  else if(w.fx==='grab'){c.lineWidth=4;c.beginPath();c.arc(w.x,w.y-10,26,Math.PI*1.1,Math.PI*1.9);c.stroke();D.tx(c,'💫',w.x,w.y-30,20,'#fff')}
  else{c.lineWidth=4;c.beginPath();c.arc(w.x,w.y,18,-1,1);c.stroke()}
  c.restore()}
/* v52 俯視擂台：外圍看台＋方形擂台（圍繩、角柱），每個場地不同主題 */
function brRing(c,a,H,A0){const key='brring'+a+'|'+H;const b=spr(key,400,H,(x)=>{const R=srnd(a*11+5);
  const th=[{out:'#2f5a2a',mat:'#5aa04a',mat2:'#4e9040',line:'#f4f4f4',rope:['#ffffff','#ffd447','#ffffff'],deco:'tree'},
    {out:'#141024',mat:'#3a3048',mat2:'#33293f',line:'#ff5a6e',rope:['#ff3a3a','#ffd447','#3ad0ff'],deco:'lantern'},
    {out:'#3a3440',mat:'#8a8a94',mat2:'#7e7e88',line:'#ffd447',rope:['#c0c0c8','#c0c0c8','#c0c0c8'],deco:'roof'},
    {out:'#5a4630',mat:'#b08a5a',mat2:'#a27e50',line:'#ffd020',rope:['#ffd020','#2a2a2a','#ffd020'],deco:'cone'},
    {out:'#8ac8d8',mat:'#e0f4f8',mat2:'#cfe9ef',line:'#3a9ac0',rope:['#ffffff','#7ad8ff','#ffffff'],deco:'tile'},
    {out:'#1a1022',mat:'#2a3a8a',mat2:'#263580',line:'#ffffff',rope:['#ff3a5a','#ffffff','#3a6aff'],deco:'crowd'}][a];
  x.fillStyle=th.out;x.fillRect(0,0,400,H);
  /* 看台／外圍裝飾 */
  for(let i=0;i<260;i++){const px=R()*400,py=R()*H;if(px>A0.x0-14&&px<A0.x1+14&&py>A0.y0-24&&py<A0.y1+16)continue;
    if(th.deco==='crowd'){x.fillStyle=shade('#3a2a4a',R()*.4-.1);x.beginPath();x.arc(px,py,5,0,7);x.fill();x.fillStyle=shade('#e0b090',R()*.3-.2);x.beginPath();x.arc(px,py-5,3,0,7);x.fill()}
    else if(th.deco==='tree'&&i<60){x.fillStyle='#24481f';x.beginPath();x.arc(px,py,10+R()*6,0,7);x.fill();x.fillStyle='#3a7a32';x.beginPath();x.arc(px-3,py-3,7+R()*4,0,7);x.fill()}
    else if(th.deco==='lantern'&&i<50){x.fillStyle='#ff3a3a';x.fillRect(px-4,py-5,8,10);x.fillStyle='#ffb040';x.fillRect(px-2,py-3,4,6)}
    else if(th.deco==='roof'&&i<40){x.fillStyle='#5a5a66';x.fillRect(px-10,py-8,20,16);x.fillStyle='#4a4a56';x.fillRect(px-8,py-6,16,4)}
    else if(th.deco==='cone'&&i<40){x.fillStyle='#ff7a2a';x.beginPath();x.moveTo(px,py-9);x.lineTo(px-6,py+5);x.lineTo(px+6,py+5);x.fill();x.fillStyle='#fff';x.fillRect(px-3,py-2,6,2)}
    else if(th.deco==='tile'&&i<200){x.fillStyle=(i%2?'#a8dce8':'#9ad4e2');x.fillRect(Math.floor(px/16)*16,Math.floor(py/16)*16,15,15)}}
  /* 擂台：檯面＋陰影＋邊框 */
  const pad=12;x.fillStyle='#00000066';x.fillRect(A0.x0-pad+6,A0.y0-pad-14+8,A0.x1-A0.x0+pad*2,A0.y1-A0.y0+pad*2+22);
  x.fillStyle=shade(th.mat,-.35);x.fillRect(A0.x0-pad,A0.y1+4,A0.x1-A0.x0+pad*2,14);
  x.fillStyle=th.mat;x.fillRect(A0.x0-pad,A0.y0-pad-14,A0.x1-A0.x0+pad*2,A0.y1-A0.y0+pad*2+12);
  for(let j=0;j<(A0.y1-A0.y0+40)/24;j++){x.fillStyle=j%2?th.mat2:th.mat;x.fillRect(A0.x0-pad,A0.y0-pad-14+j*24,A0.x1-A0.x0+pad*2,24)}
  x.strokeStyle=th.line;x.lineWidth=3;x.globalAlpha=.55;x.strokeRect(A0.x0+4,A0.y0-6,A0.x1-A0.x0-8,A0.y1-A0.y0+10);const cx=(A0.x0+A0.x1)/2,cy=(A0.y0+A0.y1)/2;x.beginPath();x.arc(cx,cy,46,0,7);x.stroke();x.globalAlpha=.18;x.fillStyle=th.line;x.font='900 34px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('怪咖',cx,cy);x.globalAlpha=1;
  for(let i=0;i<40;i++){x.fillStyle='#0000000f';x.fillRect(A0.x0+R()*(A0.x1-A0.x0),A0.y0+R()*(A0.y1-A0.y0),2+R()*10,2)}
  /* 四根角柱＋三條圍繩 */
  const P=[[A0.x0-pad+2,A0.y0-pad-12],[A0.x1+pad-2,A0.y0-pad-12],[A0.x0-pad+2,A0.y1+pad],[A0.x1+pad-2,A0.y1+pad]];
  th.rope.forEach((col,k)=>{const o=-k*5;x.strokeStyle='#00000055';x.lineWidth=3;const L=(a1,b1)=>{x.beginPath();x.moveTo(a1[0],a1[1]+o+3);x.lineTo(b1[0],b1[1]+o+3);x.stroke()};
    x.strokeStyle=col;x.lineWidth=2.5;[[0,1],[1,3],[3,2],[2,0]].forEach(([i,j])=>{x.beginPath();x.moveTo(P[i][0],P[i][1]+o);x.lineTo(P[j][0],P[j][1]+o);x.stroke()})});
  P.forEach(([px,py],i)=>{x.fillStyle='#00000055';x.fillRect(px-5,py-18,12,22);x.fillStyle=i===0?'#ff3a5a':i===3?'#3a6aff':'#d8d8e0';x.fillRect(px-6,py-20,12,22);x.fillStyle='#ffffff55';x.fillRect(px-6,py-20,4,22)})});
  c.drawImage(b,0,0,400,H)}
function brDetail(c,L,pose){const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},ex=L.ex||[],H=L.hs,hy=2,face=!['mask','mask2','alien','robot','wrap','qing'].includes(H)&&!ex.includes('snout'),human=face&&!['#8cc08a','#a8c8a0','#7ae07a','#8a8a9a','#c8ccd8','#2a2a2a','#e8f0ff','#f8f8f8','#d8ccb0'].includes(L.sk);
  if(face&&pose!=='ko'){const dk=shade(L.hr||'#2a2a2a',-.25);R(6.5,hy+2.25,2,.5,dk);R(9.5,hy+2.25,2,.5,dk);R(7.25,hy+3.1,.5,.5,'#ffffff');R(10.25,hy+3.1,.5,.5,'#ffffff');
    if(human){R(5.5,hy+5.5,1.25,.5,'#ff8a9a99');R(11.25,hy+5.5,1.25,.5,'#ff8a9a99');R(10.75,hy+4.5,.5,.75,shade(L.sk,-.2))}}
  if(!['bald','robot','wrap','alien','mask','cat'].includes(H)&&L.hr){R(6,hy-.75,3,.5,shade(L.hr,.35));R(9.5,hy-.25,1.5,.5,shade(L.hr,.25))}
  if(!ex.includes('bare')&&!ex.includes('robe')&&!ex.includes('mech')&&!ex.includes('apron')&&!ex.includes('apron2')&&L.tp){const lt=shade(L.tp,.3),dk=shade(L.tp,-.3);
    R(6.5,10,1.5,.75,lt);R(9,10,1.5,.75,lt);if(!ex.includes('tie')){R(8.4,12,.5,.5,dk);R(8.4,13.6,.5,.5,dk);R(8.4,15.2,.5,.5,dk)}R(4.25,10.5,.5,6,shade(L.tp,.15))}
  if(!ex.includes('robe')&&L.bt){R(5.5,18,1,4,shade(L.bt,.18));R(9.5,18,1,4,shade(L.bt,.18));R(4.5,23,1.5,.5,'#ffffff55');R(9.5,23,1.5,.5,'#ffffff55')}
  if(pose!=='atk'&&pose!=='cast'&&pose!=='guard'&&!ex.includes('bare')&&!ex.includes('tank')&&L.tp)R(11,15.5,2,.5,shade(L.tp,-.35))}
/* v56 角色加細節：眼白、耳朵、髮絲、嘴角、衣服皺褶口袋、袖口、皮帶扣、褲線、鞋帶鞋底、指節 */
function brDetail2(c,L,pose,ph){const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},ex=L.ex||[],H=L.hs,hy=2,sk=L.sk;
  const face=!['mask','mask2','alien','robot','wrap','qing'].includes(H)&&!ex.includes('snout');
  if(face&&pose!=='ko'){R(6.5,hy+3,.5,2,'#ffffffcc');R(9.5,hy+3,.5,2,'#ffffffcc');R(7,hy+4.6,1,.4,'#00000033');R(10,hy+4.6,1,.4,'#00000033');
    R(4.6,hy+3.5,.9,1.8,shade(sk,-.14));R(4.85,hy+3.9,.4,1,shade(sk,-.3));
    if(!ex.includes('beard')&&!ex.includes('mus')){R(11,hy+5.75,.4,.4,shade(sk,-.3));R(9,hy+7,2,.25,shade(sk,.12))}
    if(pose==='atk'||pose==='hurt'){R(9.25,hy+6,1.5,.5,'#ffffffaa')}
    R(4.25,hy+6.5,8.5,.25,shade(sk,-.1))}
  if(!['bald','robot','wrap','alien','mask','mask2','cat','helm'].includes(H)&&L.hr){const d=shade(L.hr,-.35),l=shade(L.hr,.45);
    for(let i=0;i<5;i++)R(4.5+i*1.6,hy-1+(i%2)*.5,.25,1.4,d);R(7.25,hy-1.25,1,.25,l);R(11,hy-.75,.75,.25,l)}
  const cloth=!ex.includes('bare')&&!ex.includes('robe')&&!ex.includes('mech')&&L.tp;
  if(cloth){const d=shade(L.tp,-.28),l=shade(L.tp,.22);R(4,10.6,9,.4,d);
    R(5,13.4,1.6,.25,d);R(5.5,14.1,1.2,.25,d);R(11,13,.25,3,l);
    if(!ex.includes('apron')&&!ex.includes('apron2')&&!ex.includes('vest2')){R(9.6,12,1.8,.25,d);R(9.6,12,.25,1.5,d);R(11.15,12,.25,1.5,d);R(9.6,13.4,1.8,.25,d)}
    R(3,15.4,2,.5,d);R(3.25,11.5,.4,3.5,l)}
  if(!ex.includes('robe')&&!ex.includes('belt')&&!ex.includes('belt2')&&!ex.includes('belt3')&&!ex.includes('bare')&&L.tp){R(4,17,9,.6,'#2a1e18');R(8,16.9,1.2,.8,'#e8c860');R(8.3,17.15,.6,.3,'#2a1e18')}
  if(!ex.includes('robe')&&L.bt&&pose!=='walk'){const d=shade(L.bt,-.25);R(7.3,18.4,.25,3.8,d);R(11.3,18.4,.25,3.8,d);R(5.2,20,1.4,.3,shade(L.bt,.25));R(9.2,20,1.4,.3,shade(L.bt,.25));
    R(4,23.75,4,.25,'#00000088');R(9,23.75,4,.25,'#00000088');R(5.5,23,1,.25,'#ffffffaa');R(10.5,23,1,.25,'#ffffffaa')}
  R(3.2,16.75,1.6,.25,shade(sk,-.25))}
/* v52 細緻角色：16x24 像素圖 → 兩次 Scale2x 放大平滑 → 描邊＋頂光＋底影，快取 */
const BRSPC=new Map();
function brSprite(L,pose,ph,flash){const key=JSON.stringify(L).length+'|'+(L.hs||'')+(L.tp||'')+(L.acc||'')+(L.sk||'')+(L.ex||[]).join()+'|'+pose+ph+(flash?1:0);let cv=BRSPC.get(key);if(cv)return cv;
  const W=32,H=40,OX=8,OY=12,b=document.createElement('canvas');b.width=W;b.height=H;const bx=b.getContext('2d');bx.translate(OX,OY);brFig(bx,L,pose,ph,flash);
  let src=new Uint32Array(bx.getImageData(0,0,W,H).data.buffer),w=W,h=H;
  const sc2=(s,w,h)=>{const o=new Uint32Array(w*h*4),P=(x,y)=>x<0||y<0||x>=w||y>=h?0:s[y*w+x],W2=w*2;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=P(x,y),A=P(x,y-1),B=P(x+1,y),C=P(x-1,y),Dd=P(x,y+1);let e0=p,e1=p,e2=p,e3=p;
      if(C===A&&C!==Dd&&A!==B)e0=A;if(A===B&&A!==C&&B!==Dd)e1=B;if(Dd===C&&Dd!==B&&C!==A)e2=C;if(B===Dd&&B!==A&&Dd!==C)e3=Dd;
      const i=(y*2)*W2+x*2;o[i]=e0;o[i+1]=e1;o[i+W2]=e2;o[i+W2+1]=e3}return o};
  src=sc2(src,w,h);w*=2;h*=2;src=sc2(src,w,h);w*=2;h*=2;
  if(!flash){/* 細節層：在 4 倍解析度上補眉毛、眼睛反光、腮紅、衣領鈕扣、袖口、頭髮光澤、鞋子反光 */
    const dc=document.createElement('canvas');dc.width=w;dc.height=h;const dx=dc.getContext('2d');dx.putImageData(new ImageData(new Uint8ClampedArray(src.buffer.slice(0)),w,h),0,0);dx.scale(4,4);dx.translate(OX,OY);brDetail(dx,L,pose);brDetail2(dx,L,pose,ph);
    src=new Uint32Array(dx.getImageData(0,0,w,h).data.buffer)}
  const out=new Uint8ClampedArray(src.buffer.slice(0)),al=i=>out[i*4+3]>40,o2=new Uint8ClampedArray(out);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=i*4;
    if(!al(i)){if(!flash&&((x>0&&al(i-1))||(x<w-1&&al(i+1))||(y>0&&al(i-w))||(y<h-1&&al(i+w)))){o2[k]=24;o2[k+1]=16;o2[k+2]=34;o2[k+3]=235}continue}
    if(flash)continue;let f=1;if(y>2&&!al(i-w*2))f=1.18;else if(y<h-3&&!al(i+w*3))f=.78;else if(x<w-3&&!al(i+3))f=.88;
    const n=((x*7+y*13)%5)/100;o2[k]=Math.min(255,out[k]*(f-n));o2[k+1]=Math.min(255,out[k+1]*(f-n));o2[k+2]=Math.min(255,out[k+2]*(f-n))}
  cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').putImageData(new ImageData(o2,w,h),0,0);BRSPC.set(key,cv);return cv}
function brSpriteDraw(c,L,pose,ph,flash){const sp=brSprite(L,pose,ph,flash);const sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(sp,-8,-12,32,40);c.imageSmoothingEnabled=sm}
function brSkDesc(x){const p=[];if(x.t==='hit')p.push(`近戰 ${x.h?x.h+' 下 ×':''}${Math.round(x.v*100)}% 攻擊`);if(x.t==='shot')p.push(`遠攻 ${x.h?x.h+' 發 ×':''}${Math.round(x.v*100)}%`);if(x.t==='guard')p.push(`護盾 ${Math.round(x.v*100)}% 生命`);if(x.t==='dodge')p.push(`無敵 ${x.v} 秒${x.ctr?'，被打會反擊':''}`);
  if(x.t==='heal')p.push(`回復 ${Math.round(x.v*100)}% 生命`);if(x.t==='buff')p.push(`攻擊 ×${x.m} ${x.dur} 秒`);if(x.t==='debuff')p.push(x.blind?`對手 ${x.blind} 秒內普攻一半打空`:`對手攻擊 ×${x.m} ${x.dur} 秒`);if(x.t==='summon')p.push(`召喚 ${x.sum.n} 隻${BRMIN[x.sum.k].n}`);if(x.t==='bomb')p.push(`埋 ${x.n2||1} 顆炸彈 ×${Math.round(x.v*100)}%`);if(x.t==='chain')p.push(`閃電 ×${Math.round(x.v*100)}%，打到全部召喚物`);if(x.t==='steal')p.push('打一下並偷走對手護盾或加成');
  if(x.st)p.push(`暈 ${x.st} 秒`);if(x.kb>0)p.push('擊飛');if(x.kb<0)p.push('把對手勾回來');if(x.up)p.push('打上天');if(x.zone)p.push('地上留一灘水');if(x.ls)p.push(`吸血 ${Math.round(x.ls*100)}%`);if(x.dot)p.push('持續傷害');if(x.rf)p.push(`反彈 ${Math.round(x.rf*100)}%`);if(x.m&&x.t==='heal')p.push(`攻擊 ×${x.m}`);if(x.sp)p.push('變快');if(x.night)p.push('立刻變夜晚');if(x.hl)p.push(`補 ${x.hl*100}% 血`);if(x.dash)p.push('衝刺');
  return p.join('，')+(x.cd?`｜冷卻 ${x.cd} 秒`:'')}
const BRPC={};
function brPortrait(k,sil){const key=k+(sil?'s':'');if(BRPC[key])return BRPC[key];const cv=document.createElement('canvas');cv.width=96;cv.height=120;const c=cv.getContext('2d');c.translate(8,8);c.scale(4,4);
  c.setTransform(1,0,0,1,0,0);const sp=brSprite(BRMAP[k].lk,'idle',0,!!sil);c.imageSmoothingEnabled=false;c.drawImage(sp,14,19,100,125,0,0,96,120);if(sil){c.globalCompositeOperation='source-in';c.fillStyle='#2a3450';c.fillRect(0,0,96,120)}
  return BRPC[key]=cv.toDataURL()}
function brPor3(k){const u=brPortrait(k);return GX13.on()?GX13.portrait(k,u):u}
function brSpin(mode,done){const s=brLoad();if(mode===1){if(s.tk<1)return;s.tk--}else{if(s.coin<200)return;s.coin-=200}s.spins++;
  const q=Math.random();let res;if(q<.06)res={coin:150+s.fl*12};else{const rr=q<.09?3:q<.2?2:q<.48?1:0;const pool=BRF.filter(x=>x.r===rr);res={k:pick(Math.random,pool).k}}
  let msg;if(res.coin){s.coin+=res.coin;msg=`金幣袋！🪙 ${res.coin}`}else{const o=s.own[res.k];if(o){o.sh++;msg=`重複了：${BRMAP[res.k].n} 升星碎片 +1`}else{s.own[res.k]={lv:Math.max(1,Math.floor(s.fl*.6)),st:1,sh:0};s.sel=res.k;if(s.team.length<brSlots(s.fl))s.team.push(res.k);msg=`新鬥士：${BRR[BRMAP[res.k].r][0]}・${BRMAP[res.k].n}！`}}
  brSave(s);
  /* 轉盤動畫 */
  const segs=['普通','稀有','普通','史詩','普通','稀有','傳說','金幣'],cols=['#5a6a8a','#1a7aa0','#5a6a8a','#7a4ab0','#5a6a8a','#1a7aa0','#c08010','#3a8a4a'];
  const target=res.coin?7:[[0,2,4],[1,5],[3],[6]][BRMAP[res.k].r][Math.floor(Math.random()*([3,2,1,1][BRMAP[res.k].r]))];
  const ov=document.createElement('div');ov.className='brov';const deg=360*5+(360-target*45-22.5);
  ov.innerHTML=`<div class="brwh"><svg viewBox="-110 -110 220 220"><g class="rot">${segs.map((t,i)=>{const a0=(i*45-90)*Math.PI/180,a1=((i+1)*45-90)*Math.PI/180;return`<path d="M0 0L${100*Math.cos(a0)} ${100*Math.sin(a0)}A100 100 0 0 1 ${100*Math.cos(a1)} ${100*Math.sin(a1)}Z" fill="${cols[i]}" stroke="#0b0f1e" stroke-width="2"/><text transform="rotate(${i*45+22.5}) translate(0 -66)" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">${t}</text>`}).join('')}<circle r="18" fill="#ffd447" stroke="#0b0f1e" stroke-width="3"/></g><path d="M-10 -112L10 -112L0 -92Z" fill="#fff"/></svg></div><div class="brres"></div>`;
  document.body.appendChild(ov);const g=ov.querySelector('.rot');g.style.transform='rotate(0deg)';
  let tick=0;const ti=setInterval(()=>{beep(600+(tick++%4)*80,.03,'square',.03)},110);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{g.style.transition='transform 2.4s cubic-bezier(.15,.7,.2,1)';g.style.transform=`rotate(${deg}deg)`}));
  setTimeout(()=>{clearInterval(ti);[660,880,1175].forEach((f,k)=>beep(f,.15,'sine',.07,k*.09));const r=ov.querySelector('.brres');
    r.innerHTML=`${res.k?`<img class="brpo" src="${brPor3(res.k)}" alt="" style="width:96px;height:120px">`:'<div style="font-size:64px">💰</div>'}<b>${msg}</b>${res.k?`<small>${BRMAP[res.k].q}</small>`:''}<button>好耶</button>`;r.classList.add('on');
    r.querySelector('button').onclick=()=>{ov.remove();done()}},2600)}

