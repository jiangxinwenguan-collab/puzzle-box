/* ===== 晨霧旅團（五）：資料、存檔、公式 MD ===== */
const MD=(()=>{const {POI,TOW,BOS,RG}=MW,KEY='puzzlebox.mist';
/* 招式：t 形狀 circ 圓 leap 跳過去砸 cone 扇形 line 衝撞 shot 射線 rain 落雨 ring 環；w 預告秒數；d 傷害倍率 */
const MON={
 slime:{n:'霧史萊姆',r:.6,sp:2.3,mv:[{t:'leap',R:1.9,w:1.05,d:1}],rg:0},
 boar:{n:'刺背山豬',r:.65,sp:2.8,mv:[{t:'line',L:8,W:.95,w:.8,d:1.2}],rg:0,hp:1.25},
 shroom:{n:'瞌睡菇兵',r:.6,sp:2.1,mv:[{t:'cone',R:3.5,a:.62,w:.9,d:1}],rg:1},
 wisp:{n:'迷路燈魂',r:.5,sp:2.6,far:6.5,mv:[{t:'shot',L:11,W:.5,w:.75,d:.9}],rg:1,hp:.8,fly:1},
 frogm:{n:'泥沼蛙',r:.6,sp:2.6,mv:[{t:'leap',R:2.2,w:1.05,d:1.1}],rg:2},
 crab:{n:'櫻殼蟹',r:.65,sp:2.2,mv:[{t:'cone',R:3.1,a:.85,w:.85,d:1.15}],rg:2,hp:1.3},
 beetle:{n:'滾岩蟲',r:.7,sp:2.6,mv:[{t:'line',L:10,W:1.0,w:.75,d:1.2,roll:1}],rg:3,hp:1.2},
 golem:{n:'砂岩偶',r:.8,sp:1.7,mv:[{t:'circ',R:2.9,w:1.2,d:1.5}],rg:3,hp:1.8},
 wolf:{n:'霜牙狼',r:.6,sp:3.8,mv:[{t:'line',L:8,W:.9,w:.62,d:1.1},{t:'cone',R:2.8,a:.7,w:.7,d:1}],rg:4},
 icegolem:{n:'冰晶偶',r:.8,sp:1.8,mv:[{t:'circ',R:3,w:1.15,d:1.5},{t:'rain',R:1.6,c:3,w:1.15,d:1}],rg:4,hp:1.8},
 tanuki:{n:'竹葉狸',r:.6,sp:3.4,mv:[{t:'cone',R:3.4,a:.75,w:.7,d:1.1},{t:'leap',R:2.1,w:.95,d:1.1}],rg:5,hide:1},
 parasol:{n:'紙傘妖',r:.6,sp:2.5,mv:[{t:'circ',R:3.1,w:1.0,d:1.2},{t:'line',L:9,W:.9,w:.8,d:1.1}],rg:5,um:1,hp:.85},
 pcrab:{n:'泥塘蟹將',r:.7,sp:3.0,mv:[{t:'cone',R:3.5,a:.95,w:.85,d:1.2}],rg:5,hp:1.35,pair:1},
 ink:{n:'墨點蛾',r:.5,sp:2.8,far:6.5,mv:[{t:'shot',L:12,W:.6,w:.8,d:.8}],rg:5,hp:.85,fly:1,ink:1},
 lion:{n:'石獅崽',r:.65,sp:2.7,mv:[{t:'line',L:8,W:1.0,w:.8,d:1.3},{t:'circ',R:2.8,w:1.05,d:1.3}],rg:5,hp:1.5,hard:1},
 /* 特色島嶼：isl 是哪座島，只在那裡出現 */
 shard:{n:'鏡片靈',r:.5,sp:2.7,far:6,mv:[{t:'shot',L:12,W:.55,w:.75,d:.9},{t:'fan',L:9,W:.5,c:3,w:.95,d:.8}],rg:5,isl:'mir',hp:.85,fly:1,img:1},
 mcrab:{n:'鏡殼蟹',r:.7,sp:2.8,mv:[{t:'cone',R:3.5,a:.9,w:.85,d:1.2},{t:'line',L:7,W:.9,w:.8,d:1.1}],rg:5,isl:'mir',hp:1.3},
 ember:{n:'炭甲蟲',r:.7,sp:2.9,mv:[{t:'line',L:11,W:1.0,w:.75,d:1.2,roll:1}],rg:5,isl:'tang',hp:1.1,pop:1},
 puff:{n:'湯煙靈',r:.5,sp:2.6,far:6,mv:[{t:'rain',R:1.6,c:3,w:1.1,d:.9}],rg:5,isl:'tang',hp:.9,fly:1},
 obsid:{n:'黑曜偶',r:.8,sp:1.9,mv:[{t:'circ',R:3.1,w:1.1,d:1.5},{t:'cone',R:4,a:.6,w:.9,d:1.2}],rg:5,isl:'tang',hp:1.8},
 gold:{n:'金光史萊姆',r:.55,sp:5.2,mv:[],flee:1,hp:.9,k:'slime'}};
const BOSS=[
 {k:'slimeK',n:'史萊姆王 咕嚕',s:2.5,r:1.7,lv:4,mv:[[{t:'leap',R:3.6,w:1.25,d:1.2},{t:'circ',R:4.6,w:1.3,d:1}],[{t:'rain',R:1.8,c:5,w:1.2,d:.9},{t:'call',m:'slime',c:3,w:.9}],[{t:'leap',R:3.6,w:1.0,d:1.2,x:3}]],say:'草原變成灰色的，都是因為霧太好吃了！'},
 {k:'deerK',n:'苔冠巨鹿',s:2.1,r:1.6,lv:10,mv:[[{t:'line',L:15,W:1.7,w:.9,d:1.3},{t:'cone',R:6.2,a:.7,w:.95,d:1.1}],[{t:'rain',R:1.9,c:6,w:1.2,d:.9}],[{t:'fan',L:14,W:.8,c:5,w:1.05,d:1}]],say:'森林忘了自己的綠色，只剩牠還守著。'},
 {k:'whale',n:'霧鯨 朝暮',s:1.15,r:2.4,lv:29,fly:1,mv:[[{t:'circ',R:5.6,w:1.45,d:1.3},{t:'shot',L:20,W:1.5,w:1.0,d:1.2}],[{t:'rain',R:2.1,c:8,w:1.25,d:1},{t:'ring',R:7,W:2.8,w:1.3,d:1.1}],[{t:'fan',L:18,W:1,c:7,w:1.1,d:1.1},{t:'leap',R:4.6,w:1.1,d:1.3,x:2}]],say:'五座燈塔都亮了，天上的大影子慢慢降下來。'},
 {k:'golemK',n:'赤岩將軍',s:2.2,r:1.8,lv:21,mv:[[{t:'circ',R:5,w:1.3,d:1.3},{t:'fan',L:13,W:1.0,c:3,w:.95,d:1.1}],[{t:'rain',R:2,c:7,w:1.2,d:1}],[{t:'ring',R:6.4,W:2.6,w:1.25,d:1.2},{t:'circ',R:5,w:1.0,d:1.3,x:2}]],say:'峽谷的風停了，牠的腳步聲卻越來越大。'},
 {k:'wolfK',n:'霜冠狼王',s:2.1,r:1.5,lv:27,mv:[[{t:'line',L:14,W:1.5,w:.72,d:1.1,x:2},{t:'cone',R:6,a:.62,w:.8,d:1.1}],[{t:'rain',R:1.9,c:6,w:1.1,d:1},{t:'call',m:'wolf',c:2,w:.9}],[{t:'fan',L:15,W:.9,c:5,w:.95,d:1.1},{t:'line',L:14,W:1.5,w:.6,d:1.1,x:3}]],say:'雪地上只有一排腳印，走到你面前停住了。'},
 {k:'koiK',n:'千燈鯉',s:3.4,r:2.0,lv:32,fly:1,mv:[[{t:'line',L:17,W:1.8,w:.95,d:1.2},{t:'cone',R:6.6,a:.8,w:.95,d:1.1}],[{t:'ring',R:7,W:2.8,w:1.25,d:1.1},{t:'rain',R:2,c:7,w:1.2,d:1}],[{t:'leap',R:4.8,w:1.05,d:1.3,x:2},{t:'fan',L:16,W:1,c:7,w:1.05,d:1.1}]],say:'河燈一盞一盞往湖心漂，全停在牠的背上。'},
 {k:'shade',n:'鏡中影',s:1.5,r:1.5,lv:28,hm:30,rec:6900,at:'鏡潮島',mv:[[{t:'line',L:9,W:1,w:.7,d:1.1}],[{t:'circ',R:4.6,w:.95,d:1.3}],[{t:'leap',R:3.8,w:.9,d:1.4}]],say:'水面上的你抬起頭，先一步拔出了武器。'},
 {k:'lcrab',n:'熔殼巨蟹',s:3.0,r:2.0,lv:34,hm:26,rec:8800,at:'湯煙島',mv:[[{t:'cone',R:6,a:.9,w:.95,d:1.2},{t:'circ',R:5,w:1.2,d:1.2}],[{t:'rain',R:2,c:7,w:1.2,d:1}],[{t:'fan',L:14,W:1,c:7,w:1.05,d:1.1},{t:'circ',R:5.4,w:1.0,d:1.3,x:2}]],say:'冷掉的殼像石頭一樣硬。牠最討厭熱水。'}];
/* 靈獸：role 0 補血 1 遠攻 2 拉怪 3 撲咬 4 冰凍 5 星雨 */
const PET={sheep:{n:'芽角羊',r1:'櫻霞芽角羊',rg:0,role:0,d:'每 8 秒幫你補血',c:'#a8cf6a'},moth:{n:'燈籠蛾',r1:'月藍燈籠蛾',rg:1,role:1,d:'從遠處射出光彈',c:'#ffb45c'},frog:{n:'荷葉蛙',r1:'蜜桃荷葉蛙',rg:2,role:2,d:'把敵人拉到一起再壓下去',c:'#72bc58'},fox:{n:'燭尾狐',r1:'夜紫燭尾狐',rg:3,role:3,d:'撲咬並點燃敵人',c:'#f08040'},owl:{n:'雪團梟',r1:'暖陽雪團梟',rg:4,role:4,d:'拍翅膀讓敵人變慢',c:'#a8c8f0'},koi:{n:'錦鯉靈',r1:'夜空錦鯉靈',rg:5,role:0,d:'每 8 秒幫你補血，水邊跑得更快',c:'#ff9a6a'},buffalo:{n:'水牛',r1:'雪白水牛',rg:5,role:3,d:'低頭撞過去，平常可以騎',c:'#8a7f90'},jelly:{n:'鏡水母',r1:'霞光鏡水母',rg:5,isl:'mir',role:4,d:'放出冷冷的漣漪讓敵人變慢',c:'#bfe0ff'},capy:{n:'泡湯水豚',r1:'白玉水豚',rg:5,isl:'tang',role:0,d:'很放鬆，每 8 秒幫你補血',c:'#c89a68'},deer:{n:'星角鹿',r1:'銀河星角鹿',rg:-1,role:5,d:'召來星雨，也補一點血',c:'#ffe6a4'}};
const SLOT=['武器','衣甲','鞋子','護符'],RAR=['普通','精良','稀有','傳說','套裝'],RC=['#c8d2e0','#7fd88a','#6ab8ff','#ffb84a','#5ff0c8'],RM=[1,1.28,1.62,2.05,2.05];
const PRE=[['木紋','新芽','晨露','草編'],['霧燈','苔石','林影','螢火'],['櫻瓣','湖心','漣漪','花見'],['赤岩','風蝕','夕焰','沙鳴'],['霜牙','鏡雪','冰稜','極光'],['青竹','墨玉','河燈','煙雨']],SUF=[['長劍','輕劍','闊劍'],['旅衣','皮甲','斗篷'],['短靴','旅鞋','長靴'],['墜飾','指環','鈴鐺']];
/* 特殊能力（稀有以上才有） */
const AFF=[{k:'fire',n:'閃避後放一圈火'},{k:'vamp',n:'每次擊倒回復 4% 體力'},{k:'crit',n:'爆擊率多 12%'},{k:'cd',n:'技能冷卻快 15%'},{k:'gold',n:'金幣多 25%'},{k:'chain',n:'第三下多射出一道劍光'},{k:'pet',n:'靈獸傷害多 30%'}];
const TAL=[{n:'劍',c:'#ff9a7a',d:['攻擊 +5%','連打第三下更大、更痛','爆擊傷害 +40%']},{n:'風',c:'#8ae0c8',d:['移動與閃避 +4%','完美閃避後 3 秒加速','閃避冷卻 -25%']},{n:'光',c:'#ffe08a',d:['體力 +6%','技能傷害 +20%','快倒下時護盾一次（60 秒）']}];
/* 全部的招式；哪個職業會哪幾招寫在 26w4d */
const SK=[{n:'旋風斬',cd:6,c:'#8ae8ff',d:'轉一大圈，連打四下'},{n:'晨光波',cd:8,c:'#ffe08a',d:'往前射出一道光，穿過敵人'},{n:'躍星擊',cd:13,c:'#ffb0d8',d:'跳向敵人重擊，打暈附近的敵人'},{n:'霜環',cd:7,c:'#bfe8ff',el:1,d:'身邊結出一圈霜，變慢再累積到結凍'},{n:'雷鏈',cd:6,c:'#ffe45a',el:2,d:'雷在敵人之間跳五次'},{n:'葉護',cd:18,c:'#9fe08a',el:3,d:'回復體力，6 秒內受傷減半'},{n:'焰球',cd:5,c:'#ff9a5a',el:0,d:'丟出火球，炸開並灼燒'},
 {n:'燈壁',cd:14,c:'#ffe08a',d:'身前展開光牆，擋住後把傷害打回去'},{n:'盾衝',cd:8,c:'#c8d8f0',d:'舉盾往前衝，撞暈路上的敵人'},{n:'守夜',cd:16,c:'#ffc890',d:'把敵人引過來，6 秒內受傷減半'},{n:'破曉',cd:14,c:'#fff0a0',d:'一刀劈開地面，直線上全部打中'},{n:'迴身大斬',cd:8,c:'#ffb070',d:'轉身橫掃一大圈'},{n:'不退',cd:16,c:'#ff9a7a',d:'6 秒內蓄力更快、不會被打斷，受傷也變少'},
 {n:'星落',cd:22,c:'#a8b8ff',d:'詠唱三秒，整個畫面下起星雨'},{n:'霧鎖',cd:13,c:'#c8d0ff',d:'大片的霧，裡面的敵人全部變慢'},{n:'凝星',cd:15,c:'#dfe8ff',d:'下一招不用詠唱'},{n:'三紋相連',cd:9,c:'#8af0d8',d:'三個法陣連成三角形，裡面全部爆開'},{n:'換位',cd:7,c:'#8ad8ff',d:'和最遠的法陣交換位置'},{n:'紋盾',cd:15,c:'#a8f0c8',d:'擋下兩次攻擊'}];
/* 主線：只指方向，想先去哪都可以 */
const Q=[
 {k:'talk',w:0,n:'和露婆婆說話',say:['醒來啦？昨晚的霧又近了一點。','只要點亮晨燈塔，附近的顏色就會回來。','先去草原練練手，路上看到什麼都可以撿。'],g:60},
 {k:'kill',m:'slime',c:3,n:'打倒霧史萊姆',g:80},{k:'tower',i:0,n:'點亮草原的晨燈塔',g:150},{k:'catch',c:1,n:'抓一隻靈獸當夥伴',g:150},{k:'up',c:1,n:'強化一次裝備',g:120},{k:'boss',i:0,n:'挑戰史萊姆王 咕嚕',g:300},
 {k:'talk',w:2,n:'問布布怎麼做生意',say:['這是草編帽，營地自己編的，這裡最便宜。','帶到別的聚落去賣，越遠賣得越貴。每個地方的價錢都不一樣喔。','等你點亮森林的燈，就幫我問問苔爺爺還收不收帽子！'],g:200},{k:'tower',i:1,n:'點亮森林的晨燈塔',g:400},{k:'talk',w:3,n:'拜訪燈苔村的苔爺爺',say:['三十年了，第一次有外人把燈點亮。','當年聚落為了晶石的價錢吵架，誰也不肯再送油來，燈才會熄。','草編帽？……我以前也有一頂。拿來我看看。'],g:450},{k:'boss',i:1,n:'喚醒苔冠巨鹿',g:700},{k:'tower',i:2,n:'點亮湖心的晨燈塔',g:800},{k:'talk',w:4,n:'見見渡船商會的櫻緣',say:['歡迎來到櫻渡市集。以前這裡停滿了船，現在只剩我一盞燈籠。','燈亮一座，商路就通一條。你點的不是燈，是大家願意再見面的理由。','峽谷的人脾氣硬，帶封信去比較好說話。'],g:850},{k:'talk',w:1,n:'幫阿鎚帶信給姊姊',say:['我姊姊赤鈴在峽谷。斷路那天我剛好出門送貨，就這樣過了三十年。','信我寫了好多封，都沒有人能送。這一封，拜託你了。'],g:900},{k:'tower',i:3,n:'點亮峽谷的晨燈塔',g:1100},{k:'talk',w:5,n:'把信交給赤鈴',say:['……這個字，歪得跟小時候一模一樣。','他還活著就好。好，工坊的爐子重新開，你帶材料來，我替你打。','小心將軍。牠還在守一場早就結束的仗。'],g:1200},{k:'boss',i:3,n:'擊敗赤岩將軍',g:1600},{k:'tower',i:4,n:'點亮雪地的晨燈塔',g:2000},{k:'talk',w:6,n:'聽白榆說從前的事',say:['我每天記下天空的顏色。三十年，都是灰的。','大家都說是峽谷先漲價。其實先開口的是我們，我爺爺把那一頁撕掉了。','牠會吞掉顏色，是因為再也等不到早上的光。'],g:2200},{k:'boss',i:4,n:'追上霜冠狼王',g:2600},
 {k:'talk',w:0,n:'回去找露婆婆',say:['五座塔都亮了，你聽，湖那邊有歌聲。','那是霧鯨。牠不是壞，只是太孤單，才把顏色都吞進肚子裡。','去湖心吧，讓牠想起天空的樣子。'],g:500},{k:'boss',i:2,n:'安撫霧鯨 朝暮',g:5000}, /* 青禾國：w 7～12 是六個城鎮的人 */
 {k:'ferry',n:'到海灣搭霧鯨過海',g:800},{k:'talk',w:7,n:'問白鷺渡的渡娘',say:['霧鯨背上下來的客人？三十年沒見過了。','這裡是青禾國。燈塔滅了以後，運河的水慢慢變灰，船也不太敢走夜路。','往北是竹海，先去那邊的燈塔看看。竹子裡會動的，不一定是竹子。'],g:900},{k:'kill',m:'tanuki',c:4,n:'打倒竹葉狸',g:1100},{k:'tower',i:5,n:'點亮竹海的晨燈塔',g:1500},{k:'talk',w:8,n:'去竹音村找笛匠小篁',say:['燈一亮，竹子的聲音都不一樣了。你聽。','這支竹笛給你。在野外吹一吹，附近的靈獸會過來看你。','運河通了，坐船去京城吧，比走路快多了。'],g:1200,gv:'flute'},{k:'boat',n:'到碼頭坐一次小船',g:800},{k:'talk',w:9,n:'見臨燈京的紙燈師明瓦',say:['我們做燈的，最怕的不是風，是沒有人點。','每年放河燈，燈會漂到海裡。今年全停在蓮湖，一盞都沒出去。','有東西把燈都背走了。先把城東的燈塔點亮，水路才看得清楚。'],g:1300},{k:'tower',i:6,n:'點亮運河邊的晨燈塔',g:1800},{k:'kill',m:'pcrab',c:4,n:'打倒泥塘蟹將',g:1400},{k:'talk',w:10,n:'到稻香鎮找禾伯',say:['蟹將趕跑了？太好了，再晚幾天秧苗都要被夾光。','來，喝茶。新茶帶去京城，價錢很好。','晚上到水邊放一盞河燈，隔天運氣會好一點。我們從小就這樣。'],g:1400},{k:'river',n:'在碼頭放一盞河燈',g:900},{k:'talk',w:11,n:'拜訪墨溪城的書院',say:['書院有一幅畫，畫的是千燈鯉。牠本來每年帶著河燈游到海裡。','三十年前海上起霧，牠找不到出口，就把燈一盞一盞背著，等天亮。','背上的燈亮著的時候，打牠沒有用。先把燈打滅。'],g:1500},{k:'tower',i:7,n:'點亮石峰下的晨燈塔',g:2000},{k:'talk',w:12,n:'去石屏關問守關人',say:['關門外面就是蒼原。霧太厚，現在誰都不能出去。','石獅崽是我養的，霧一來就不認人了。打歸打，別太用力。','湖那邊晚上會發光。你要去的話，把藥帶滿。'],g:1600},{k:'boss',i:5,n:'安撫千燈鯉',g:4200},{k:'talk',w:9,n:'回京城告訴明瓦',say:['我看到了！河燈一整排，順著運河往海上去了。','三十年前放的那些，也都在裡面。','你留下來多住幾天吧。這裡的路，都認得你了。'],g:2600},/* 特色島嶼 */{k:'isle',i:0,n:'從白鷺渡搭船到鏡潮島',g:2200},{k:'boss',i:6,n:'穿過倒影，挑戰鏡中影',g:4600},{k:'isle',i:2,n:'從臨燈京搭溫泉船到湯煙島',g:2400},{k:'bath',n:'泡一次溫泉',g:1500},{k:'boss',i:7,n:'火山噴發時，打倒熔殼巨蟹',g:5200},{k:'end',n:'自由旅行，想去哪就去哪',g:0}],Q0=Q.findIndex(q=>q.k==='ferry');
/* ---------- 存檔 ---------- */
const fresh=()=>({v:1,t:0,x:POI.camp[0]+1,z:POI.camp[1]+4,lv:1,xp:0,gold:0,ore:0,herb:0,gear:[{s:0,r:0,l:1,v:6,n:'木紋長劍'},null,null,null],bag:[],up:[0,0,0,0],pets:[],team:[],tal:[0,0,0],tp:0,tow:[0,0,0,0,0,0,0,0],boss:[0,0,0,0,0,0,0,0],tv:[0,0,0,0,0,0],seen2:'',flute:0,boat:0,river:0,chest:{},q:0,qp:0,side:[],sn:0,seen:'',aff:{},auto:1,sk:[],job:'',rt:{},jb:{},je:{},jw:{},pot:3,bm:[0,0,0,0,0,0,0,0],fm:null,inl:null,isl:null,lan:null,bath:null,rs:{},rd:0,ach:{},el:0,wb:0,pf:0,re:0,tip:{},best:1,kill:{},pity:0,day:.14,amber:0,mat:{},rep:[0,0,0,0,0,0],mk:null,buff:null,snack:0,made:0,lr:0,deer:0,aid:1,eco:0,zm:1,swap:1,left:0,junk:0,found:{},play:0});
let S=null,bk=0;const load=()=>{let o=null;const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};o=rd(KEY);if(!o||o.v!==1)o=rd(KEY+'.bak');S=Object.assign(fresh(),o&&o.v===1?o:{});while(S.sk.length<SK.length)S.sk.push(1);/* 舊存檔只有五區，補上青禾國的位置 */for(const [k,n] of[['tow',8],['boss',8],['bm',8],['rep',6],['tv',6]])while(S[k].length<n)S[k].push(0);return S},save=()=>{if(!S)return;S.t=Date.now();try{const j=JSON.stringify(S);localStorage.setItem(KEY,j);/* 每十分鐘另外留一份備份 */if(S.t-bk>6e5){bk=S.t;localStorage.setItem(KEY+'.bak',j)}}catch(e){}};
/* ---------- 公式 ---------- */
const star=k=>{const n=S.kill[k]|0;return n>=300?4:n>=120?3:n>=40?2:n>=10?1:0},STN=[10,40,120,300];
const stars=()=>Object.keys(MON).reduce((a,k)=>a+star(k),0)+S.boss.reduce((a,n)=>a+(n>=10?3:n>=3?2:n?1:0),0);
const g=i=>S.gear[i]?S.gear[i].v:0,aff=k=>S.gear.some(q=>q&&q.a===k),tl=(i,n)=>S.tal[i]>=n;
const stat=()=>{const L=S.lv,st=stars(),f=i=>1+S.up[i]*.06,s={},q=MX.sum();s.x=q;s.atk=(1+q.atk/100+MJ.ml()*.01)*(12+L*2.3+g(0))*f(0)*(1+Math.min(8,S.tal[0])*.05)*(1+st*.01);s.hp=(1+q.hp/100)*(110+L*17+g(1))*f(1)*(1+Math.min(8,S.tal[2])*.06)*(1+st*.01);s.def=(g(2))*f(2);s.sp=(g(3))*f(3);const bf=S.buff&&S.buff.t>0?S.buff.k:'';if(bf==='atk')s.atk*=1.15;s.crit=.08+(aff('crit')?.12:0)+(bf==='run'?.06:0)+q.crit/100;s.cd=(tl(0,8)?2.2:1.8)+q.cdm/100;s.run=6.1*(1+Math.min(8,S.tal[1])*.04)*(bf==='run'?1.12:1)*(1+q.run/100);s.sk=1+s.sp*.006+(tl(2,4)?.2:0)+q.skd/100;s.cdr=(aff('cd')?.85:1)*(1-Math.min(40,q.cdr)/100);s.dr=1-Math.min(45,q.dr)/100;s.el=S.gear[0]&&S.gear[0].e;s.pow=Math.round(s.atk*5*(1+(s.crit-.08)*.7+q.cdm*.0008+q.skd*.002)+s.hp*.6+s.def*4+s.sp*3+S.team.reduce((a,i)=>a+(S.pets[i]?S.pets[i].lv*9+S.pets[i].r*30:0),0));return s};
const mhp=L=>58*(1+.34*(L-1)+.05*(L-1)*(L-1)),matk=L=>16*(1+.36*(L-1)+.07*(L-1)*(L-1)),need=L=>Math.round(36*Math.pow(L,1.72)),mxp=L=>9+4*L,mgold=L=>5+2.2*L;
const val=(s,r,l,k=1)=>Math.round([4+l*1.9,20+l*11,3+l*1.4,3+l*1.3][s]*RM[r]*k);
/* 掉一件裝備。稀有度機率寫在背包畫面上；越久沒掉稀有品，機率越高，60 件必出 */
const ODD=[.60,.29,.095,.015];const roll=(l,rg,boost=0,s)=>{if(S.buff&&S.buff.t>0&&S.buff.k==='luck')boost+=.5;if(s===undefined){s=Math.random()*4|0;/* 比較常掉最弱的那個部位 */if(Math.random()<.35){let b=0,w=1e9;for(let i=0;i<4;i++){const z=S.gear[i]?S.gear[i].v/val(i,0,10):0;if(z<w){w=z;b=i}}s=b}}boost+=MX.sum().luck/100;let u=Math.random();S.pity++;const p3=ODD[3]*(1+boost*3)+Math.max(0,S.pity-30)*.01,p2=ODD[2]*(1+boost*2)+Math.max(0,S.pity-15)*.006,p1=ODD[1]*(1+boost);let r=S.pity>=60||u<p3?3:u<p3+p2?2:u<p3+p2+p1?1:0;if(boost>=2&&r<1)r=1;if(r>=2)S.pity=0;const it={s,r,l,v:val(s,r,l,.94+Math.random()*.12),n:PRE[rg][Math.random()*4|0]+SUF[s][Math.random()*3|0]};if(r>=2)it.a=AFF[Math.random()*AFF.length|0].k;return MX.fill(it)};
const scrap=it=>({g:Math.round((6+it.l*3)*RM[it.r]),o:[1,2,5,14,16][it.r]});
const upc=i=>({g:Math.round(40*Math.pow(1.21,S.up[i])*(1+S.up[i]*.35)),o:2+Math.floor(S.up[i]*.9+S.up[i]*S.up[i]*.12)});
/* 自動或離線時，哪個地區打得贏又最划算 */
/* 主線走完後，舊地方的魔物也會跟著變強 */const wl=l=>S.q>=Q0?Math.max(l,S.lv-3+Math.floor(l/6)):l;
const farm=()=>{if(MW.on||S.z>1000)return 5;const p=stat().pow;let b=0;for(let i=1;i<5;i++)if(S.tow[i]&&p>=RG[i].rec*.92)b=RG[i].rec>RG[b].rec?i:b;return b};
const away=()=>{if(!S.t)return null;const h=Math.min(12,(Date.now()-S.t)/36e5);if(h<.05)return null;const b=farm(),L=wl(RG[b].lv+2),n=Math.floor(h*60*5*.6);const it=[];for(let i=0;i<Math.min(12,Math.floor(h*1.6+Math.random()));i++)it.push(roll(L,b,0));it.forEach(q=>{if(q.r===3){q.r=2;q.v=val(q.s,2,q.l);q.x.length=2}});return{h,b,n,g:Math.round(n*mgold(L)),x:Math.round(n*mxp(L)*.8),o:Math.floor(n*.10),q:it}};
/* 委託：完成一個馬上接下一個 */
const side=()=>{const p=stat().pow,ok=MW.on?[5]:RG.map((_,i)=>i).filter(i=>i<5&&p>=RG[i].rec*.8),r=ok[Math.random()*ok.length|0]||0,ms=Object.keys(MON).filter(k=>MON[k].rg===r&&!MON[k].isl),u=Math.random();S.sn++;const L=RG[r].lv+1;if(u<.55){const m=ms[Math.random()*ms.length|0],c=6+(Math.random()*5|0);return{k:'kill',m,c,p:0,g:Math.round(c*mgold(L)*1.6),o:3}}if(u<.72)return{k:'herb',c:4,p:0,g:Math.round(60+L*14),o:5};if(u<.88)return{k:'ore',c:4,p:0,g:Math.round(60+L*14),o:5};return{k:'chest',c:1,p:0,g:Math.round(90+L*18),o:6}};
const sideN=q=>q.k==='kill'?'擊倒 '+MON[q.m].n:q.k==='herb'?'採集植物':q.k==='ore'?'敲礦石':'找到寶箱';
return{KEY,wl,MON,BOSS,PET,SLOT,RAR,RC,AFF,TAL,SK,Q,Q0,STN,ODD,load,save,fresh,star,stars,stat,aff,tl,mhp,matk,need,mxp,mgold,val,roll,scrap,upc,farm,away,side,sideN,get S(){return S},set S(x){S=x}}})();
