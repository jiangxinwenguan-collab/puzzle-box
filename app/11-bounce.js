/* 13 萬球打磚塊（v35 重做：小磚塊＋磚縫、真實球體物理、積分永久兌換球、加球／整排／整列／爆炸元素） */
const BKBKEY='puzzlebox.bounce';
const bkLoad=()=>{let s={};try{s=JSON.parse(localStorage.getItem(BKBKEY)||'{}')}catch(e){}s.p=Math.max(0,s.p|0);if(!s.own||typeof s.own!=='object'||Array.isArray(s.own))s.own={};s.own.basic=1;if(!s.sel||!s.own[s.sel])s.sel='basic';return s};
const bkSave=s=>{try{localStorage.setItem(BKBKEY,JSON.stringify(s))}catch(e){}};
/* 球體資料：r 遊戲半徑、dmg 每次碰撞傷害（質量）、cnt 每發顆數倍率、e 彈性係數、sp 初速倍率、drag 空氣阻力、
   mag 馬格努斯效應（旋轉會轉彎）、fr 摩擦（碰撞時把滑動變成旋轉）、I 轉動慣量係數（實心 0.4、空心 0.67）、
   pierce 撞碎磚塊後保留的速度（重的球會直接輾過去）、pen 直接穿過磚塊的機率（中子）、sh 形狀（el 橢圓、irr 不規則、shut 羽毛球） */
const BALLS=[
 {k:'basic',n:'基本球',real:'練習用橡膠球',tag:'均衡好控制',r:4,dmg:1,cnt:1,e:1,I:.4,fr:.15,price:0},
 {k:'bb',n:'BB 彈',real:'直徑 6 mm・0.2 g',tag:'小到能鑽過磚縫',r:1.7,dmg:1,cnt:1.5,e:.95,drag:.1,I:.4,fr:.1,price:40},
 {k:'marble',n:'玻璃彈珠',real:'直徑 16 mm・5 g',tag:'數量多、很彈',r:3,dmg:1,cnt:1.35,e:.97,I:.4,fr:.1,price:60},
 {k:'pingpong',n:'乒乓球',real:'直徑 40 mm・2.7 g',tag:'很會旋轉、會轉彎',r:4,dmg:1,cnt:1.6,sp:1.1,e:.92,drag:.2,mag:1.4,fr:.35,I:.67,price:90},
 {k:'neutron',n:'中子',real:'直徑約 1.7 飛米・1.67×10⁻²⁷ kg',tag:'最小的球：鑽縫，還會直接穿過磚塊',r:1.1,dmg:1,cnt:2,sp:1.15,e:1,I:.4,fr:0,pen:.4,price:150},
 {k:'super',n:'彈力球',real:'直徑 32 mm・16 g',tag:'每彈一次都變快',r:4,dmg:1,cnt:1.2,e:1.07,I:.4,fr:.3,price:180},
 {k:'shuttle',n:'羽毛球',real:'球頭 25 mm・5 g（不規則）',tag:'阻力大、慢慢飄，數量多',r:4.5,dmg:1,cnt:1.8,e:.8,drag:.9,vmin:.45,I:.4,fr:0,sh:'shut',price:200},
 {k:'golf',n:'高爾夫球',real:'直徑 42.7 mm・45.9 g',tag:'酒窩減阻，飛得快',r:4.2,dmg:2,cnt:1,sp:1.25,e:.9,mag:.5,fr:.2,I:.4,price:220},
 {k:'steel',n:'軸承鋼珠',real:'直徑 10 mm・4 g',tag:'小而重，傷害 3',r:2.4,dmg:3,cnt:1,e:.8,I:.4,fr:.1,price:300},
 {k:'tennis',n:'網球',real:'直徑 67 mm・58 g',tag:'絨毛摩擦大、旋轉強',r:5.5,dmg:2,cnt:1,e:.85,mag:.7,fr:.5,I:.67,price:320},
 {k:'baseball',n:'棒球',real:'直徑 73 mm・145 g',tag:'縫線帶出變化球',r:5.6,dmg:3,cnt:.85,e:.75,mag:.6,fr:.3,I:.4,price:420},
 {k:'billiard',n:'撞球',real:'直徑 57 mm・170 g',tag:'幾乎不損失速度',r:5,dmg:3,cnt:.9,e:.97,fr:.05,I:.4,price:450},
 {k:'volley',n:'排球',real:'直徑 210 mm・270 g',tag:'大顆輕盈',r:8.5,dmg:3,cnt:.75,e:.9,drag:.15,mag:.4,fr:.3,I:.67,price:600},
 {k:'beach',n:'沙灘球',real:'直徑 600 mm・150 g',tag:'超大但很輕，會飄',r:14,dmg:2,cnt:.6,e:.9,drag:.35,vmin:.5,mag:.3,fr:.3,I:.67,price:700},
 {k:'soccer',n:'足球',real:'直徑 220 mm・430 g',tag:'香蕉球：旋轉會大幅轉彎',r:9,dmg:4,cnt:.65,e:.85,mag:.9,fr:.35,I:.67,price:750},
 {k:'basket',n:'籃球',real:'直徑 240 mm・620 g',tag:'大顆又很彈',r:9.5,dmg:4,cnt:.6,e:.98,fr:.4,I:.67,price:800},
 {k:'rugby',n:'橄欖球',real:'長 280 mm・440 g（橢圓）',tag:'橢圓形，彈跳方向難預測',r:8.5,dmg:5,cnt:.6,e:.85,fr:.4,I:.5,sh:{el:[10.5,6.2]},price:900},
 {k:'shot',n:'鉛球',real:'直徑 120 mm・7.26 kg',tag:'超重：打碎就直接輾過去',r:5.5,dmg:8,cnt:.4,e:.35,I:.4,fr:.1,pierce:.75,price:1000},
 {k:'bowling',n:'保齡球',real:'直徑 218 mm・7.3 kg',tag:'重量級，一路撞穿',r:8.6,dmg:8,cnt:.4,e:.5,I:.4,fr:.2,pierce:.8,price:1200},
 {k:'phobos',n:'火衛一',real:'約 27×22 km・1.07×10¹⁶ kg（馬鈴薯形）',tag:'不規則衛星，亂彈又能輾',r:9,dmg:7,cnt:.4,e:.7,I:.4,fr:.3,pierce:.7,sh:{irr:[[2,.18,.3],[3,.08,1.7],[5,.05,.9]]},price:1400},
 {k:'asteroid',n:'小行星',real:'約 490 m・7.3×10¹⁰ kg（以貝努為例）',tag:'坑坑疤疤的岩塊',r:12,dmg:9,cnt:.35,e:.6,I:.4,fr:.3,pierce:.75,sh:{irr:[[3,.1,.5],[4,.07,2.1],[7,.05,1]]},price:1700},
 {k:'moon',n:'月球',real:'直徑 3,474 km・7.35×10²² kg',tag:'衛星級，傷害 14',r:16,dmg:14,cnt:.3,e:.7,I:.4,fr:.2,pierce:.8,price:2200},
 {k:'mars',n:'火星',real:'直徑 6,779 km・6.42×10²³ kg',tag:'紅色行星，傷害 18',r:18,dmg:18,cnt:.28,e:.7,I:.4,fr:.2,pierce:.82,price:2800},
 {k:'earth',n:'地球',real:'直徑 12,742 km・5.97×10²⁴ kg',tag:'我們的家，傷害 25',r:22,dmg:25,cnt:.25,e:.7,I:.33,fr:.2,pierce:.85,price:3600},
 {k:'jupiter',n:'木星',real:'直徑 139,820 km・1.90×10²⁷ kg',tag:'最大的行星，一路輾平',r:30,dmg:45,cnt:.2,e:.7,I:.25,fr:.2,pierce:.9,price:5000}];
/* v36 擴充：更多球（含意想不到的：會分裂、會複製、越滾越大、會追蹤、會爆炸、會飄、會破的） */
BALLS.push(
 {k:'boba',n:'粉圓',real:'珍奶裡的 Q 彈粉圓・直徑約 10 mm',tag:'Q 彈到越彈越快',r:3.5,dmg:1,cnt:1.6,e:1.04,fr:.4,I:.4,art:{c:'#2a1a14',p:'glass'},price:130},
 {k:'fisheg',n:'鮭魚卵',real:'直徑約 6 mm',tag:'晶瑩剔透、一次很多顆',r:3,dmg:1,cnt:1.5,e:.9,I:.4,fr:.1,art:{c:'#ff7a2a',p:'glass'},price:70},
 {k:'bubble',n:'肥皂泡泡',real:'直徑約 50 mm・幾乎沒重量',tag:'輕飄飄，碰兩下就破掉',r:7,dmg:1,cnt:1.5,e:.95,drag:.4,vmin:.45,life:2,wallPop:1,I:.67,fr:0,art:{c:'#bfefff',p:'bubble'},price:100},
 {k:'pollen',n:'花粉',real:'直徑約 0.03 mm（表面長滿刺）',tag:'刺刺的，亂彈',r:2,dmg:1,cnt:1.8,e:.9,drag:.3,I:.4,fr:.3,sh:{irr:[[10,.16,0]]},art:{c:'#ffd447',p:'spiky'},price:110},
 {k:'squash',n:'壁球',real:'直徑 40 mm・24 g',tag:'不太彈，貼著磚塊打',r:3.4,dmg:1,cnt:1.3,e:.55,I:.67,fr:.3,art:{c:'#1a1a1a',p:'dots',c2:'#ffd447'},price:140},
 {k:'pearl',n:'珍珠',real:'直徑約 8 mm・1 g',tag:'小又硬，傷害 2',r:2.6,dmg:2,cnt:1.1,e:.9,I:.4,fr:.1,art:{c:'#f4eee6',p:'pearl'},price:160},
 {k:'tangyuan',n:'湯圓',real:'直徑約 25 mm・15 g',tag:'黏黏的，撞到就黏住旋轉',r:4.5,dmg:2,cnt:1,e:.35,fr:.8,I:.4,art:{c:'#fff4f0',p:'plain'},price:240},
 {k:'proton',n:'質子',real:'直徑約 1.7 飛米・帶正電',tag:'比中子重一點，也能穿磚',r:1.2,dmg:2,cnt:1.6,sp:1.1,e:1,I:.4,fr:0,pen:.25,glow:1,art:{c:'#ff8a80'},price:260},
 {k:'brEgg',n:'滷蛋',real:'長 55 mm・50 g（橢圓）',tag:'橢圓形亂滾',r:5,dmg:2,cnt:1,e:.6,fr:.3,I:.4,sh:{el:[6,4.5]},art:{c:'#8a5a2a',p:'plain'},price:280},
 {k:'gongwan',n:'貢丸',real:'直徑約 30 mm・20 g',tag:'彈牙！每彈一次都變快',r:5,dmg:2,cnt:1,e:1.06,fr:.3,I:.4,art:{c:'#d8c8b0',p:'spots',c2:'#a89070'},price:340},
 {k:'fieldhockey',n:'曲棍球',real:'直徑 73 mm・160 g（實心塑膠）',tag:'硬梆梆，傷害 3',r:4,dmg:3,cnt:1,e:.6,I:.4,fr:.2,art:{c:'#ffffff',p:'dots',c2:'#c8d0dc'},price:360},
 {k:'egg',n:'生雞蛋',real:'長 57 mm・60 g（橢圓）',tag:'一碰就破，蛋液濺一圈',r:5,dmg:5,cnt:.9,e:.5,fr:.2,I:.4,life:1,splash:26,sh:{el:[6,4.6]},art:{c:'#fff2dc',p:'plain'},price:380},
 {k:'yarn',n:'毛線球',real:'直徑約 80 mm・50 g',tag:'摩擦超大，旋轉後拐大彎',r:6,dmg:2,cnt:.9,e:.7,fr:.9,mag:1.2,I:.5,art:{c:'#ff7ad9',p:'yarn'},price:380},
 {k:'cricket',n:'板球',real:'直徑 72 mm・160 g',tag:'硬皮縫線',r:5.6,dmg:3,cnt:.85,e:.6,mag:.4,fr:.3,I:.4,art:{c:'#b3202a',p:'seam',c2:'#ffffff'},price:400},
 {k:'balloon',n:'氣球',real:'直徑約 250 mm・3 g',tag:'會往上飄（反重力），碰 4 下就爆',r:9,dmg:1,cnt:1,e:.9,drag:.3,g:-260,life:4,wallPop:1,I:.67,fr:.1,sh:{el:[8,9.5]},art:{c:'#ff3b5c',p:'plain'},price:420},
 {k:'softball',n:'壘球',real:'直徑 97 mm・185 g',tag:'比棒球大一號',r:6.2,dmg:3,cnt:.8,e:.65,mag:.5,fr:.3,I:.4,art:{c:'#e8ff3a',p:'seam',c2:'#d33'},price:440},
 {k:'jaialai',n:'迴力球',real:'直徑 51 mm・130 g',tag:'世界上最快的球',r:4.3,dmg:3,cnt:.9,sp:1.4,e:.9,I:.4,fr:.2,art:{c:'#f4ecd8',p:'seam',c2:'#6a4a2a'},price:480},
 {k:'tumbleweed',n:'風滾草',real:'直徑約 600 mm・很輕',tag:'枝枝蔓蔓，彈得亂七八糟',r:9,dmg:2,cnt:.6,e:1,drag:.4,vmin:.5,I:.5,fr:.4,sh:{irr:[[7,.12,0],[13,.06,1]]},art:{c:'#b08a4a',p:'twig'},price:480},
 {k:'dodge',n:'躲避球',real:'直徑 180 mm・300 g',tag:'軟軟大顆',r:8,dmg:2,cnt:.9,e:.95,fr:.3,I:.67,art:{c:'#e8343a',p:'plain'},price:520},
 {k:'handball',n:'手球',real:'直徑 190 mm・450 g',tag:'抓地力好',r:6.8,dmg:3,cnt:.75,e:.8,fr:.5,mag:.5,I:.67,art:{c:'#3a6ad0',p:'panel',c2:'#ffffff'},price:520},
 {k:'waterballoon',n:'水球炸彈',real:'直徑約 80 mm・200 g',tag:'一撞就爆開，水花打一大片',r:7,dmg:3,cnt:.8,e:.5,life:1,splash:40,I:.5,fr:.1,art:{c:'#3ad0ff',p:'glass'},price:520},
 {k:'waterpolo',n:'水球',real:'直徑 220 mm・420 g',tag:'表面有紋路，好抓',r:7,dmg:3,cnt:.75,e:.8,fr:.7,mag:.5,I:.67,art:{c:'#ffd447',p:'panel',c2:'#1f6fd0'},price:560},
 {k:'takraw',n:'藤球',real:'直徑 140 mm・170 g（藤條編的）',tag:'鏤空編織，輕又彈',r:7,dmg:3,cnt:.8,e:1,fr:.3,I:.67,art:{c:'#d8b060',p:'weave'},price:580},
 {k:'crystal',n:'水晶球',real:'直徑 100 mm・1.4 kg',tag:'透明實心，很重',r:7,dmg:5,cnt:.6,e:.85,I:.4,fr:.1,art:{c:'#c9a7ff',p:'glass'},price:650},
 {k:'croquet',n:'槌球',real:'直徑 92 mm・450 g（實木）',tag:'木頭硬球，傷害 5',r:6,dmg:5,cnt:.65,e:.55,I:.4,fr:.2,art:{c:'#2a8a4a',p:'stripe',c2:'#ffffff'},price:680},
 {k:'snowball',n:'雪球',real:'一開始拳頭大小',tag:'越滾越大（每打碎一塊就變大）',r:4,dmg:2,cnt:.9,e:.4,fr:.3,I:.4,grow:2.4,sh:{irr:[[5,.05,0]]},art:{c:'#f4fbff',p:'snow'},price:700},
 {k:'armadillo',n:'犰狳',real:'捲起來約 200 mm・1.2 kg',tag:'遇到危險捲成一顆球',r:6.5,dmg:4,cnt:.7,e:.9,fr:.3,I:.5,sh:{el:[7.5,6.2]},art:{c:'#a8907a',p:'armor'},price:760},
 {k:'hedgehog',n:'刺蝟',real:'捲起來約 150 mm・800 g',tag:'刺扎進磚塊，撞碎就鑽過去',r:6,dmg:3,cnt:.8,e:.7,fr:.4,I:.4,pierce:.6,sh:{irr:[[14,.12,0]]},art:{c:'#7a5a3a',p:'spiky'},price:820},
 {k:'cell',n:'細胞',real:'直徑約 0.01–0.1 mm',tag:'撞到磚塊有機會分裂成兩顆',r:4.5,dmg:1,cnt:1,e:.9,I:.5,fr:.1,div:.12,art:{c:'#9bffb0',p:'cell'},price:850},
 {k:'gym',n:'健身球',real:'直徑 650 mm・1.2 kg',tag:'超大顆軟球',r:17,dmg:3,cnt:.5,e:.9,drag:.2,fr:.4,I:.67,art:{c:'#7a5cff',p:'plain'},price:900},
 {k:'dung',n:'糞金龜的糞球',real:'直徑約 50 mm（糞金龜推的）',tag:'臭臭的，越滾越大',r:6,dmg:4,cnt:.7,e:.3,fr:.5,I:.4,grow:1.8,sh:{irr:[[3,.08,0],[6,.06,1]]},art:{c:'#6a4a24',p:'clump'},price:900},
 {k:'virus',n:'病毒顆粒',real:'直徑約 0.1 微米',tag:'打碎磚塊就複製出一顆新的',r:3,dmg:1,cnt:1.1,e:.9,I:.4,fr:.1,infect:1,sh:{irr:[[9,.18,0]]},art:{c:'#ff5a8a',p:'virus'},price:950},
 {k:'puffer',n:'河豚',real:'鼓起來約 300 mm',tag:'一被撞就鼓起來變大',r:5,dmg:3,cnt:.8,e:.8,fr:.3,I:.5,grow:2,growHit:1,sh:{irr:[[12,.12,0]]},art:{c:'#ffd98a',p:'puffer'},price:980},
 {k:'coconut',n:'椰子',real:'長 250 mm・1.4 kg（硬殼）',tag:'硬殼砸下去會輾過',r:7.5,dmg:6,cnt:.6,e:.4,fr:.3,I:.4,pierce:.5,sh:{el:[8.5,7]},art:{c:'#6a4424',p:'fiber'},price:980},
 {k:'eye',n:'眼球',real:'直徑約 24 mm',tag:'會盯著最近的磚塊轉彎追過去',r:5,dmg:2,cnt:.9,e:.85,I:.4,fr:.1,hom:3.5,art:{c:'#3a8ad0',p:'eye'},price:1100},
 {k:'disco',n:'迪斯可球',real:'直徑 300 mm・貼滿小鏡片',tag:'撞到時常常射出整排或整列光束',r:7,dmg:2,cnt:.7,e:.85,I:.67,fr:.2,beam:.22,art:{c:'#c8d4e6',p:'mirror'},price:1300},
 {k:'watermelon',n:'西瓜',real:'長 300 mm・5 kg',tag:'一撞就破，噴出 6 顆西瓜籽',r:11,dmg:6,cnt:.5,e:.3,I:.4,fr:.2,life:1,split:['seed',6],sh:{el:[12,10]},art:{c:'#2a8a3a',p:'melon'},price:1500},
 {k:'firework',n:'煙火球',real:'直徑約 75 mm（煙火彈）',tag:'每撞一下就炸開一圈',r:4.5,dmg:2,cnt:.8,e:.8,I:.4,fr:.1,boom:28,bcd:.3,art:{c:'#ff4f9a',p:'stripe',c2:'#ffd447'},price:1600},
 {k:'pluto',n:'冥王星',real:'直徑 2,377 km・1.3×10²² kg（矮行星）',tag:'被降級的矮行星，照樣能輾',r:10,dmg:10,cnt:.3,e:.7,I:.4,fr:.2,pierce:.78,art:{c:'#d8c0a8',p:'heart'},price:1900},
 {k:'cannon',n:'砲彈',real:'直徑 120 mm・6 kg（實心鐵）',tag:'有重力、會爆炸、還會輾過去',r:6,dmg:8,cnt:.4,e:.4,g:120,I:.4,fr:.1,pierce:.7,boom:34,bcd:.35,art:{c:'#2a2c33',p:'metal'},price:2000},
 {k:'mercury',n:'水星',real:'直徑 4,879 km・3.3×10²³ kg',tag:'離太陽最近的行星',r:12,dmg:11,cnt:.3,e:.7,I:.35,fr:.2,pierce:.8,art:{c:'#9a9088',p:'crater'},price:2000},
 {k:'wrecking',n:'拆除大鐵球',real:'直徑 600 mm・2.7 公噸',tag:'有重力往下砸，一路拆光',r:14,dmg:12,cnt:.25,e:.3,g:300,I:.4,fr:.1,pierce:.85,art:{c:'#3a3d45',p:'metal'},price:2400},
 {k:'comet',n:'彗星',real:'彗核約 10 km・拖著長長的尾巴',tag:'超快，拖著冰塵尾巴輾過去',r:7,dmg:8,cnt:.35,sp:1.5,e:.7,I:.4,fr:.1,pierce:.7,tail:1,art:{c:'#cfe8ff',p:'ice',c2:'#9be7ff'},price:2600},
 {k:'venus',n:'金星',real:'直徑 12,104 km・4.87×10²⁴ kg',tag:'厚厚雲層，傷害 20',r:19,dmg:20,cnt:.24,e:.7,I:.33,fr:.2,pierce:.84,art:{c:'#e8c070',p:'swirl'},price:3000},
 {k:'uranus',n:'天王星',real:'直徑 50,724 km・8.68×10²⁵ kg',tag:'躺著自轉的冰巨星',r:21,dmg:26,cnt:.22,e:.7,I:.23,fr:.2,pierce:.86,art:{c:'#9fe8e8',p:'plain'},price:4000},
 {k:'neptune',n:'海王星',real:'直徑 49,244 km・1.02×10²⁶ kg',tag:'風最強的行星',r:21,dmg:28,cnt:.22,e:.7,I:.23,fr:.2,pierce:.86,art:{c:'#3a5ae8',p:'band',c2:'#2a44c0'},price:4200},
 {k:'saturn',n:'土星',real:'直徑 116,460 km・5.68×10²⁶ kg',tag:'有光環，橫著掃一大片',r:15,dmg:30,cnt:.2,e:.7,I:.21,fr:.2,pierce:.86,sh:{el:[34,15]},art:{c:'#e8d0a0',p:'ring',c2:'#c8b088'},price:4400},
 {k:'whitedwarf',n:'白矮星',real:'跟地球一樣大，卻有太陽的質量',tag:'小小一顆，傷害 40',r:4,dmg:40,cnt:.4,e:.8,I:.4,fr:.1,pierce:.95,glow:1,art:{c:'#eef4ff',p:'star'},price:6000},
 {k:'neutronstar',n:'中子星',real:'直徑約 20 km・一茶匙重十億噸',tag:'鑽得進磚縫的超重星體，傷害 60',r:1.9,dmg:60,cnt:.4,e:.8,I:.4,fr:0,pierce:.97,glow:1,art:{c:'#9fc8ff',p:'star'},price:7000},
 {k:'sun',n:'太陽',real:'直徑 1,392,700 km・1.99×10³⁰ kg',tag:'恆星級，傷害 90',r:40,dmg:90,cnt:.15,e:.7,I:.07,fr:.1,pierce:.95,art:{c:'#ffb020',p:'star'},price:8000},
 {k:'blackhole',n:'黑洞',real:'連光都逃不出去',tag:'吞掉碰到的一切，連周圍都吸進去',r:3.5,dmg:9999,cnt:.25,e:.9,I:.4,fr:0,pierce:1,boom:24,bcd:.12,bd:9999,art:{c:'#000000',p:'hole'},price:9999},
 {k:'seed',n:'西瓜籽',hide:1,real:'',tag:'',r:2.4,dmg:2,cnt:1,e:.8,I:.4,fr:.1,sh:{el:[2.6,1.6]},art:{c:'#1a1410',p:'plain'},price:0});
BALLS.sort((a,b)=>a.price-b.price);
const BALL=Object.fromEntries(BALLS.map(D=>{D.Rm=D.sh&&D.sh.el?D.sh.el[0]:D.sh&&D.sh.irr?D.r*(1+D.sh.irr.reduce((a,h)=>a+h[1],0)):D.r;return[D.k,D]}));
/* 支撐函數：rel 方向（相對球的旋轉角）上，球心到表面的距離 */
const bSupp=(D,rel)=>{const s=D.sh;if(!s||s==='shut')return D.r;if(s.el){const c=Math.cos(rel),q=Math.sin(rel);return Math.sqrt(s.el[0]*s.el[0]*c*c+s.el[1]*s.el[1]*q*q)}let v=1;for(const h of s.irr)v+=h[1]*Math.cos(h[0]*rel+h[2]);return D.r*v};
/* 通用球體美術：依 art.p 花紋畫 */
function genArt(x,D,cx,cy,R){
  const A=D.art||{},c=A.c||'#cccccc',c2=A.c2||'#ffffff',p=A.p||'plain',sc=R/D.r;
  const path=()=>{x.beginPath();if(D.sh&&D.sh.el&&p!=='ring')x.ellipse(cx,cy,D.sh.el[0]*sc,D.sh.el[1]*sc,0,0,7);else if(D.sh&&D.sh.irr){for(let i=0;i<=72;i++){const t=i/72*6.283,rr=bSupp(D,t)*sc;i?x.lineTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr):x.moveTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr)}x.closePath()}else x.arc(cx,cy,p==='ring'?D.sh.el[1]*sc:R,0,7)};
  const RR=p==='ring'?D.sh.el[1]*sc:D.sh&&D.sh.el?D.sh.el[0]*sc:R;
  const grad=(a,b)=>{const g=x.createRadialGradient(cx-RR*.35,cy-RR*.4,RR*.08,cx,cy,RR*1.15);g.addColorStop(0,shade(a,.45));g.addColorStop(.6,a);g.addColorStop(1,shade(b||a,-.5));return g};
  const dot=(px,py,r,f)=>{x.beginPath();x.arc(px,py,r,0,7);x.fillStyle=f;x.fill()};
  const rnd=srnd(D.k.length*97+D.k.charCodeAt(0));
  const line=(pts,col,w)=>{x.beginPath();pts.forEach((q,i)=>i?x.lineTo(cx+q[0]*RR,cy+q[1]*RR):x.moveTo(cx+q[0]*RR,cy+q[1]*RR));x.strokeStyle=col;x.lineWidth=w*RR;x.stroke()};
  if(p==='star'||p==='hole'){/* 發光星體／黑洞 */
    if(p==='hole'){const g=x.createRadialGradient(cx,cy,R*.5,cx,cy,R*1.25);g.addColorStop(0,'#ff9a3a');g.addColorStop(.5,'#ff5a1a80');g.addColorStop(1,'#ff5a1a00');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*1.25,0,7);x.fill();x.beginPath();x.ellipse(cx,cy,R*1.2,R*.32,-.3,0,7);x.strokeStyle='#ffd08a';x.lineWidth=R*.12;x.stroke();dot(cx,cy,R*.7,'#000');return}
    const g=x.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,'#ffffff');g.addColorStop(.45,shade(c,.3));g.addColorStop(.8,c);g.addColorStop(1,shade(c,-.3));dot(cx,cy,R,g);
    if(D.k==='sun'){x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();for(let i=0;i<40;i++){dot(cx+(rnd()-.5)*R*1.8,cy+(rnd()-.5)*R*1.8,R*(.05+rnd()*.08),'#ff8a0040')}x.restore()}return}
  if(p==='ring'){const a=D.sh.el[0]*sc,b=D.sh.el[1]*sc;x.beginPath();x.ellipse(cx,cy,a,a*.3,-.25,Math.PI,2*Math.PI);x.strokeStyle=c2;x.lineWidth=a*.12;x.stroke()}
  path();x.fillStyle=grad(c);if(p==='glass'||p==='bubble'){x.globalAlpha=p==='bubble'?.35:.85}x.fill();x.globalAlpha=1;
  x.save();path();x.clip();
  switch(p){
    case'bubble':{const g=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);['#ff7ad9','#ffd447','#5ee07a','#3ad0ff','#b06bff'].forEach((q,i)=>g.addColorStop(i/4,q+'55'));x.beginPath();x.arc(cx,cy,R*.92,0,7);x.strokeStyle=g;x.lineWidth=R*.14;x.stroke();break}
    case'glass':dot(cx+R*.25,cy+R*.3,R*.35,shade(c,.2)+'80');break;
    case'dots':for(let i=0;i<14;i++)dot(cx+(rnd()-.5)*RR*1.7,cy+(rnd()-.5)*RR*1.7,RR*.08,c2);break;
    case'spots':for(let i=0;i<10;i++)dot(cx+(rnd()-.5)*RR*1.7,cy+(rnd()-.5)*RR*1.7,RR*(.06+rnd()*.08),c2);break;
    case'pearl':{const g=x.createLinearGradient(cx-R,cy,cx+R,cy);g.addColorStop(0,'#ffd8f040');g.addColorStop(.5,'#c8f0ff40');g.addColorStop(1,'#fff0c840');x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);break}
    case'spiky':case'virus':case'puffer':for(let i=0;i<16;i++)dot(cx+(rnd()-.5)*RR*1.5,cy+(rnd()-.5)*RR*1.5,RR*.07,shade(c,-.35));if(p==='virus')for(let i=0;i<9;i++){const a=i/9*6.283;dot(cx+Math.cos(a)*RR*1.02,cy+Math.sin(a)*RR*1.02,RR*.16,'#ffd0e0')}if(p==='puffer'){dot(cx+RR*.35,cy-RR*.2,RR*.18,'#fff');dot(cx+RR*.4,cy-RR*.2,RR*.09,'#111')}break;
    case'seam':line([[-.55,-.85],[-.2,-.3],[-.2,.3],[-.55,.85]],c2,.08);line([[.55,-.85],[.2,-.3],[.2,.3],[.55,.85]],c2,.08);break;
    case'panel':line([[-1,0],[1,0]],c2,.1);line([[0,-1],[-.4,0],[0,1]],c2,.1);line([[.5,-.9],[.2,0],[.5,.9]],c2,.1);break;
    case'yarn':for(let i=0;i<9;i++){x.beginPath();x.ellipse(cx,cy,RR*(.3+rnd()*.7),RR*(.1+rnd()*.3),rnd()*3.14,0,7);x.strokeStyle=shade(c,(rnd()-.5)*.6);x.lineWidth=RR*.08;x.stroke()}break;
    case'twig':case'fiber':for(let i=0;i<(p==='twig'?14:22);i++){const a=rnd()*6.28,l=RR*(.4+rnd()*.8);x.beginPath();x.moveTo(cx+Math.cos(a)*l*-.6,cy+Math.sin(a)*l*-.6);x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.strokeStyle=shade(c,p==='twig'?.2:-.3);x.lineWidth=RR*.05;x.stroke()}break;
    case'weave':for(let i=0;i<7;i++)for(let j=0;j<7;j++)dot(cx+(i-3)*RR*.34+(j%2)*RR*.17,cy+(j-3)*RR*.3,RR*.09,'#3a2a14');break;
    case'stripe':x.fillStyle=c2;x.fillRect(cx-RR,cy-RR*.18,RR*2,RR*.36);break;
    case'snow':for(let i=0;i<12;i++)dot(cx+(rnd()-.5)*RR*1.6,cy+(rnd()-.5)*RR*1.6,RR*.1,'#d8ecff');break;
    case'armor':for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(cx+i*RR*.28,cy-RR);x.quadraticCurveTo(cx+i*RR*.36,cy,cx+i*RR*.28,cy+RR);x.strokeStyle=shade(c,-.4);x.lineWidth=RR*.07;x.stroke()}break;
    case'cell':dot(cx+RR*.15,cy+RR*.1,RR*.38,'#4a9a5a');dot(cx+RR*.1,cy+RR*.05,RR*.16,'#2a6a3a');for(let i=0;i<6;i++)dot(cx+(rnd()-.5)*RR*1.4,cy+(rnd()-.5)*RR*1.4,RR*.06,'#ffffff80');break;
    case'clump':for(let i=0;i<10;i++)dot(cx+(rnd()-.5)*RR*1.6,cy+(rnd()-.5)*RR*1.6,RR*(.1+rnd()*.12),shade(c,(rnd()-.5)*.5));break;
    case'eye':dot(cx,cy,RR,'#fbfbf6');for(let i=0;i<5;i++)line([[-1,(rnd()-.5)],[-.5,(rnd()-.5)*.6],[-.3,(rnd()-.5)*.4]],'#e85a5a',.03);dot(cx+RR*.25,cy,RR*.45,c);dot(cx+RR*.3,cy,RR*.22,'#0a0a0a');dot(cx+RR*.2,cy-RR*.1,RR*.08,'#fff');break;
    case'mirror':for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){x.fillStyle=shade(c,(rnd()-.5)*.8);x.fillRect(cx+i*RR*.2+.3,cy+j*RR*.2+.3,RR*.2-.6,RR*.2-.6)}break;
    case'melon':for(let i=-3;i<=3;i++){x.beginPath();x.ellipse(cx,cy,RR*Math.abs(i)*.3+.1,RR,0,0,7);x.strokeStyle='#1a5a24';x.lineWidth=RR*.1;x.stroke()}break;
    case'heart':x.beginPath();x.ellipse(cx+RR*.2,cy+RR*.2,RR*.42,RR*.36,.3,0,7);x.fillStyle='#f4e8dc';x.fill();break;
    case'metal':{const g=x.createLinearGradient(cx-RR,cy-RR,cx+RR,cy+RR);g.addColorStop(0,'#ffffff40');g.addColorStop(.5,'#ffffff00');x.fillStyle=g;x.fillRect(cx-RR,cy-RR,RR*2,RR*2);break}
    case'crater':for(let i=0;i<10;i++)dot(cx+(rnd()-.5)*RR*1.6,cy+(rnd()-.5)*RR*1.6,RR*(.06+rnd()*.12),'#00000035');break;
    case'ice':for(let i=0;i<8;i++)dot(cx+(rnd()-.5)*RR*1.5,cy+(rnd()-.5)*RR*1.5,RR*.12,'#ffffff70');break;
    case'swirl':for(let i=0;i<5;i++){x.beginPath();x.ellipse(cx,cy+(i-2)*RR*.35,RR*1.1,RR*.12,(rnd()-.5)*.4,0,7);x.fillStyle=shade(c,(rnd()-.5)*.4)+'90';x.fill()}break;
    case'band':for(let i=0;i<6;i++){x.fillStyle=i%2?c2:c;x.fillRect(cx-RR,cy-RR+i*RR/3,RR*2,RR/3)}dot(cx-RR*.3,cy+RR*.1,RR*.14,'#1a2a8a');break;
    case'ring':for(let i=0;i<7;i++){x.fillStyle=shade(c,(i%2?-.12:.06));x.fillRect(cx-RR,cy-RR+i*RR*2/7,RR*2,RR*2/7+.5)}break;
  }
  x.restore();
  if(p==='ring'){const a=D.sh.el[0]*sc;x.beginPath();x.ellipse(cx,cy,a,a*.3,-.25,0,Math.PI);x.strokeStyle=c2;x.lineWidth=a*.12;x.stroke();x.beginPath();x.ellipse(cx,cy,a*.82,a*.24,-.25,0,Math.PI);x.strokeStyle=shade(c2,-.25);x.lineWidth=a*.05;x.stroke()}
  if(p!=='eye'&&p!=='bubble'){x.save();x.globalAlpha=.3;x.beginPath();x.ellipse(cx-RR*.32,cy-RR*.38,RR*.34,RR*.2,-.6,0,7);x.fillStyle='#fff';x.fill();x.restore()}
  if(p==='bubble'){x.save();x.globalAlpha=.8;x.beginPath();x.ellipse(cx-R*.35,cy-R*.4,R*.22,R*.12,-.6,0,7);x.fillStyle='#fff';x.fill();x.restore()}
}
/* 球的美術（畫在 x 上，中心 cx,cy，半徑 R） */
function ballArt(x,D,cx,cy,R){
  const C=(r,f)=>{x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=f;x.fill()};
  const rg=(a,b,c2)=>{const g=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,a);g.addColorStop(.6,b);g.addColorStop(1,c2);return g};
  const clip=()=>{x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip()};
  const arcL=(ox,oy,rr,a0,a1,col,w)=>{x.beginPath();x.arc(cx+ox*R,cy+oy*R,rr*R,a0,a1);x.strokeStyle=col;x.lineWidth=w*R;x.stroke()};
  const shine=()=>{x.save();x.globalAlpha=.35;x.beginPath();x.ellipse(cx-R*.32,cy-R*.38,R*.38,R*.24,-.6,0,7);x.fillStyle='#fff';x.fill();x.restore()};
  const craters=(n,seed,col)=>{const r=srnd(seed);for(let i=0;i<n;i++){const a=r()*6.28,d=r()*R*.75,s=R*(.08+r()*.16);x.beginPath();x.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,s,0,7);x.fillStyle=col;x.fill();x.beginPath();x.arc(cx+Math.cos(a)*d+s*.25,cy+Math.sin(a)*d+s*.25,s*.7,0,7);x.fillStyle='#ffffff18';x.fill()}};
  const irr=(col,seed,cr)=>{x.beginPath();for(let i=0;i<=48;i++){const t=i/48*6.283,rr=bSupp(D,t)*R/D.r;i?x.lineTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr):x.moveTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr)}x.closePath();const g=x.createRadialGradient(cx-R*.4,cy-R*.4,R*.1,cx,cy,R*1.3);g.addColorStop(0,shade(col,.3));g.addColorStop(1,shade(col,-.45));x.fillStyle=g;x.fill();x.save();x.clip();craters(cr,seed,'#00000040');x.restore()};
  switch(D.k){
    case'basic':C(R,rg('#ffffff','#dfe9f7','#8aa0c0'));break;
    case'bb':C(R,rg('#fff6c4','#ffd447','#b8860b'));break;
    case'marble':C(R,rg('#e8fbff','#7fd6f0aa','#1d6b8a'));clip();x.lineWidth=R*.28;x.strokeStyle='#ff5a6e';x.beginPath();x.moveTo(cx-R,cy+R*.3);x.bezierCurveTo(cx-R*.3,cy-R*.6,cx+R*.2,cy+R*.7,cx+R,cy-R*.3);x.stroke();x.restore();break;
    case'pingpong':C(R,rg('#fff3e0','#ff9f40','#c45f0c'));break;
    case'neutron':{const g=x.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#b9d4ff');g.addColorStop(1,'#4f7bff00');C(R,g);C(R*.42,'#e8f0ff');x.fillStyle='#2a3a8a';x.font=`900 ${R*.5}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText('n',cx,cy+R*.03);break}
    case'super':{clip();['#ff5a6e','#ffd447','#5ee07a','#3ad0ff','#b06bff'].forEach((c2,i)=>{x.fillStyle=c2;x.fillRect(cx-R,cy-R+i*R*.4,R*2,R*.42)});x.restore();x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=rg('#ffffff55','#ffffff00','#00000055');x.fill();break}
    case'golf':{C(R,rg('#ffffff','#eef2f6','#9aa5b4'));clip();for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const px=cx+i*R*.3+(j%2)*R*.15,py=cy+j*R*.28;x.beginPath();x.arc(px,py,R*.07,0,7);x.fillStyle='#00000022';x.fill()}x.restore();break}
    case'shuttle':{/* 朝 +x 飛：前面軟木球頭、後面羽毛裙 */x.beginPath();x.moveTo(cx+R*.2,cy-R*.35);x.lineTo(cx-R,cy-R*.95);x.lineTo(cx-R,cy+R*.95);x.lineTo(cx+R*.2,cy+R*.35);x.closePath();x.fillStyle='#f4f7ff';x.fill();x.strokeStyle='#9aa7c0';x.lineWidth=R*.08;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(cx+R*.2,cy+i*R*.12);x.lineTo(cx-R,cy+i*R*.45);x.stroke()}
      x.fillStyle='#ff5a6e';x.fillRect(cx-R*.25,cy-R*.5,R*.18,R);x.beginPath();x.arc(cx+R*.42,cy,R*.45,0,7);x.fillStyle=rg('#fff4dc','#e8c890','#a07840');x.fill();break}
    case'steel':C(R,rg('#ffffff','#b8c2cf','#4a5566'));break;
    case'tennis':C(R,rg('#f4ffb0','#d7f04a','#8a9e1a'));arcL(-1.05,0,.75,-1.1,1.1,'#ffffff',.12);arcL(1.05,0,.75,2.04,4.24,'#ffffff',.12);break;
    case'baseball':{C(R,rg('#ffffff','#f4f0e6','#b0a890'));arcL(-1.1,0,.8,-1,1,'#d33',.07);arcL(1.1,0,.8,2.14,4.14,'#d33',.07);x.strokeStyle='#d33';x.lineWidth=R*.06;for(let i=-3;i<=3;i++){const a=i*.28,px=cx-1.1*R+Math.cos(a)*R*.8,py=cy+Math.sin(a)*R*.8;x.beginPath();x.moveTo(px-R*.08,py-R*.06);x.lineTo(px+R*.08,py+R*.06);x.stroke();const qx=cx+1.1*R-Math.cos(a)*R*.8;x.beginPath();x.moveTo(qx-R*.08,py+R*.06);x.lineTo(qx+R*.08,py-R*.06);x.stroke()}break}
    case'billiard':C(R,rg('#6a6a6a','#111111','#000000'));C(R*.45,'#ffffff');x.fillStyle='#111';x.font=`900 ${R*.55}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText('8',cx,cy+R*.04);break;
    case'volley':{C(R,rg('#ffffff','#f6f0d8','#a89e78'));clip();arcL(-.9,-.9,1.1,0,1.6,'#3a6ad0',.22);arcL(.9,.9,1.1,3.14,4.7,'#ffd447',.22);arcL(.9,-1.3,1.2,1.6,3.1,'#9aa5b4',.05);x.restore();break}
    case'beach':{clip();['#ff5a6e','#ffffff','#3ad0ff','#ffd447','#ffffff','#5ee07a'].forEach((c2,i)=>{x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,i*1.047,(i+1)*1.047);x.closePath();x.fillStyle=c2;x.fill()});x.restore();C(R*.2,'#ffffff');x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=rg('#ffffff33','#ffffff00','#00000055');x.fill();break}
    case'soccer':{C(R,rg('#ffffff','#f2f2f2','#9a9a9a'));const pg=(px,py,s,rot)=>{x.beginPath();for(let i=0;i<5;i++){const a=rot+i*1.2566;x.lineTo(px+Math.cos(a)*s,py+Math.sin(a)*s)}x.closePath();x.fillStyle='#1a1a1a';x.fill()};clip();pg(cx,cy,R*.32,-1.57);for(let i=0;i<5;i++){const a=-1.57+i*1.2566+.63;pg(cx+Math.cos(a)*R*.95,cy+Math.sin(a)*R*.95,R*.3,a)}x.restore();break}
    case'basket':{C(R,rg('#ffc38a','#f08a24','#9a4a0a'));x.strokeStyle='#2a1406';x.lineWidth=R*.07;x.beginPath();x.moveTo(cx-R,cy);x.lineTo(cx+R,cy);x.moveTo(cx,cy-R);x.lineTo(cx,cy+R);x.stroke();clip();arcL(-1.25,0,.9,-1.2,1.2,'#2a1406',.07);arcL(1.25,0,.9,1.94,4.34,'#2a1406',.07);x.restore();break}
    case'rugby':{const a=D.sh.el[0]/D.r,b=D.sh.el[1]/D.r;x.beginPath();x.ellipse(cx,cy,R*a*.98,R*b*.98,0,0,7);const g=x.createRadialGradient(cx-R*.3,cy-R*.3,R*.1,cx,cy,R*a);g.addColorStop(0,'#c98a52');g.addColorStop(1,'#5a2a0c');x.fillStyle=g;x.fill();x.strokeStyle='#ffffff';x.lineWidth=R*.08;x.beginPath();x.moveTo(cx-R*.45,cy-R*.05);x.lineTo(cx+R*.45,cy-R*.05);x.stroke();for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(cx+i*R*.18,cy-R*.18);x.lineTo(cx+i*R*.18,cy+R*.08);x.stroke()}break}
    case'shot':C(R,rg('#9aa0aa','#4a4f58','#15171c'));break;
    case'bowling':{C(R,rg('#7a7cff','#2b2d9a','#0c0c3a'));clip();x.globalAlpha=.35;x.strokeStyle='#ff7ad9';x.lineWidth=R*.18;x.beginPath();x.moveTo(cx-R,cy+R*.5);x.bezierCurveTo(cx-R*.2,cy-R,cx+R*.4,cy+R,cx+R,cy-R*.2);x.stroke();x.restore();[[-.18,-.42],[.18,-.42],[0,-.1]].forEach(([a,b2],i)=>{x.beginPath();x.arc(cx+a*R,cy+b2*R,R*(i==2?.14:.11),0,7);x.fillStyle='#05051a';x.fill()});break}
    case'phobos':irr('#8a7360',11,7);break;
    case'asteroid':irr('#7d7a78',23,9);break;
    case'moon':C(R,rg('#f4f4f4','#c4c4c4','#6a6a72'));clip();craters(12,5,'#8a8a9244');x.restore();break;
    case'mars':{C(R,rg('#ffb08a','#c1440e','#5a1a04'));clip();craters(6,9,'#6a200844');x.beginPath();x.ellipse(cx,cy-R*.92,R*.4,R*.16,0,0,7);x.fillStyle='#fff6f0';x.fill();x.restore();break}
    case'earth':{C(R,rg('#7fc8ff','#1f6fd0','#0a2a6a'));clip();const r=srnd(77);x.fillStyle='#3faa4a';[[-.3,-.2,.42,.3],[.35,.25,.3,.42],[.2,-.55,.25,.16],[-.45,.45,.2,.14]].forEach(([a,b2,w,h])=>{x.beginPath();x.ellipse(cx+a*R,cy+b2*R,w*R,h*R,r()*3,0,7);x.fill()});x.fillStyle='#ffffffb0';[[-.1,-.6,.5,.07],[.1,.05,.6,.06],[-.3,.65,.45,.07]].forEach(([a,b2,w,h])=>{x.beginPath();x.ellipse(cx+a*R,cy+b2*R,w*R,h*R,-.2,0,7);x.fill()});x.restore();break}
    case'jupiter':{clip();const bands=['#f2e2c4','#c9925a','#ead2a8','#a86a3a','#f0dcb8','#c08050','#e8d0a8','#9a6038','#ecdcbc'];bands.forEach((c2,i)=>{x.fillStyle=c2;x.fillRect(cx-R,cy-R+i*R*2/bands.length,R*2,R*2/bands.length+1)});x.beginPath();x.ellipse(cx+R*.3,cy+R*.32,R*.2,R*.12,0,0,7);x.fillStyle='#c8462a';x.fill();x.restore();x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=rg('#ffffff22','#ffffff00','#00000077');x.fill();break}
    default:genArt(x,D,cx,cy,R);return;
  }
  if(!D.sh&&D.k!=='neutron')shine();
}
const bSpr=D=>{const S=D.Rm*2+4+(D.art&&D.art.p==='hole'?D.r:0);return spr('ball_'+D.k,S,S,(x,w,h)=>ballArt(x,D,w/2,h/2,D.r))};
const BICON={};const bIcon=D=>BICON[D.k]||(BICON[D.k]=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');const R=D.sh&&D.sh.el?38*D.r/D.sh.el[0]:D.sh&&D.sh.irr?32:D.art&&D.art.p==='hole'?28:38;ballArt(x,D,48,48,R);return c.toDataURL()})());
const bounce={id:'bounce',cat:'act',name:'萬球打磚塊',color:'#2ec4b6',desc:'經典打磚塊：按住往上拖瞄準，放開就發射一整串球，球打到底會回來。磚塊很小、中間有縫，夠小的球（BB 彈、中子）能鑽進縫裡打到後面。每回合磚牆往下兩排，碰到紅線就輸。撞到「+1」多一顆球、紫色光束打整排、藍色光束打整列、炸彈炸一圈、橘色炸藥磚被打碎會爆炸、圓圈裡三個向上箭頭會把球打亂、隨機往上散射。過關賺積分，在選關頁的「球體收藏館」永久兌換從中子到木星的各種球，每顆球的大小、重量、彈性、旋轉、形狀都不一樣。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/>'+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>(r*5+c)%7===3?'':`<rect x="${13+c*11}" y="${13+r*7}" width="9" height="5" rx="1" fill="${['#ff5a6e','#ffd447','#5ee07a','#3ad0ff'][r]}"/>`).join('')).join('')+'<circle cx="26" cy="52" r="8" fill="#f08a24"/><path d="M18 52h16M26 44v16" stroke="#2a1406" stroke-width="1.2"/><circle cx="46" cy="48" r="3" fill="#fff"/><circle cx="54" cy="56" r="1.6" fill="#b9d4ff"/><path d="M38 64L46 50" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 2"/>',
  /* 選關頁：球體收藏館（兌換與換球） */
  shop(box,re){
    const s=bkLoad(),have=Object.keys(s.own).length;
    if(!document.getElementById('bshopcss'))document.head.insertAdjacentHTML('beforeend',`<style id="bshopcss">#modes .bgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}#modes .bgrid button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:1px;padding:8px 4px 7px;border-radius:12px;border:1px solid #ffffff22;background:#0f1330;color:#fff;font:inherit;cursor:pointer;text-align:center;min-width:0}#modes .bgrid img{width:44px;height:44px}#modes .bgrid b{font-size:13px}#modes .bgrid small{font-size:10px;opacity:.72;line-height:1.3;word-break:break-all}#modes .bgrid em{font-style:normal;font-size:12px;color:#ffd98a;margin-top:2px}#modes .bgrid .on{border:2px solid #ffd98a;background:#2a2560}#modes .bgrid .lk img{filter:brightness(0) drop-shadow(0 0 1.5px #8fa6d8);opacity:.8}#modes .bgrid .lk b{opacity:.6;letter-spacing:2px}#modes .bgrid .lk{opacity:.6}#modes .bgrid .lk.can{opacity:1;border-color:#ffd98a88}.bshop{grid-column:1/-1}</style>`);
    box.insertAdjacentHTML('beforeend',`<div class="grw bshop"><h4>球體收藏館<small>積分 ✦ ${s.p}・已收集 ${have}/${BALLS.filter(D=>!D.hide).length}。過關賺積分，永久兌換新球；點已擁有的球就換上（關卡和其他玩法都用這顆）</small></h4><div class="bgrid">`+
      BALLS.filter(D=>!D.hide).map(D=>{const own=s.own[D.k],on=s.sel===D.k,can=!own&&s.p>=D.price;return own?`<button data-b="${D.k}" class="${on?'on':''}"><img src="${bIcon(D)}" alt=""><b>${D.n}${on?' ✓':''}</b><small>${D.real}</small><small>${D.tag}</small><em>${on?'使用中':'換上'}</em></button>`
        :`<button data-b="${D.k}" class="lk${can?' can':''}"><img src="${bIcon(D)}" alt=""><b>？？？</b><small>還沒取得</small><em>✦ ${D.price}</em></button>`}).join('')+`</div></div>`);
    box.querySelector('.bshop').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;const s2=bkLoad(),D=BALL[b.dataset.b];
      if(s2.own[D.k]){s2.sel=D.k;bkSave(s2);beep(760,0.08);re()}
      else if(s2.p>=D.price){s2.p-=D.price;s2.own[D.k]=1;s2.sel=D.k;bkSave(s2);[660,880,1175].forEach((f,q)=>beep(f,0.12,'sine',0.06,q*0.08));JOY.pop('解鎖：'+D.n,'#ffd98a',D.tag);re()}
      else{beep(220,0.12,'sawtooth',0.04);JOY.pop(`還差 ${D.price-s2.p} 積分`,'#ff9f80','過關就能賺積分')}};
  },
  start(n0,el,ui){const n=hardN(n0,1.6);const XA={};const nE=AE(n);
    const sv=bkLoad(),own=BALLS.filter(q=>sv.own[q.k]);let BD=BALL[sv.sel];
    const r=rng(n0*263+1),PW=25,PH=15,BW=21,BHt=11,COLS=16,Y0=42,TOPW=38,AH=arenaH(el),ROWS=35+Math.floor((AH-640)/PH),LY=Y0+ROWS*PH,GY=AH-36,XR=Math.floor((ROWS-35)/4);
    const IRON=n0>=10,PT=n0>=20?[{x:60,y:300},{x:340,y:200}]:null,REGEN=n0>=30;
    let G=[],turn=0,spawned=0,waves=Math.min(14,5+Math.floor(nE/6))+XR,nb=3+Math.floor(nE/6),extra=0,balls=[],toFire=0,fireT=0,aim=null,lx=200,nx0=null,phase='aim',flyT=0,coins=0,broken=0,shots=0,sy=0,bolts=[],idc=1,booms=[];
    const hpBase=k=>Math.max(1,Math.round((1+k*.45+nE*.06)*(.55+r()*.9)));
    const mkRow=k=>{const row=new Array(COLS).fill(null);const fill=Math.min(.75,.45+nE*.004);
      for(let c=0;c<COLS;c++){if(r()<fill){const hp=hpBase(k),q=r(),ty=q<.05?'tnt':IRON&&q<.13?'iron':REGEN&&q<.19?'regen':'';row[c]={hp:ty==='iron'?Math.ceil(hp*1.5):hp,mx:hp,ty,f:0}}
        else if(r()<.12){const q=r();row[c]={it:q<.34?'add':q<.5?'row':q<.66?'col':q<.78?'bomb':q<.9?'scat':'coin',id:idc++}}}
      return row};
    const addRows=()=>{const k=spawned++;const a=mkRow(k),b=mkRow(k);/* 每次至少一個 +1 */if(r()<.75){const c=Math.floor(r()*COLS);a[c]={it:'add',id:idc++}}G.unshift(a,b)};
    for(let i=0;i<5+XR;i++)addRows();spawned=0;/* 開場 10 排，之後還有 waves 次增援 */
    const vol=()=>Math.max(1,Math.round((nb+extra)*BD.cnt));
    const v0=()=>560*(BD.sp||1);
    const brickRect=(rr,c)=>[c*PW+2,Y0+rr*PH+2];
    const anyBrick=()=>G.some(row=>row&&row.some(o=>o&&!o.it));
    const kill=(o,rr,c)=>{G[rr][c]=null;broken++;const [X,Y]=brickRect(rr,c);PX.burst(X+10,Y+5,o.ty==='tnt'?'#ff9f40':o.ty==='iron'?'#c9d4e6':bCol(o.mx),5,110,2);if(o.ty==='tnt')booms.push({x:X+10,y:Y+5,R:48,d:3+Math.floor(nE/4)})};
    const dmgB=(o,rr,c,d)=>{if(!o||o.it||o.hp<=0)return;o.hp-=d;o.f=.1;if(o.hp<=0)kill(o,rr,c)};
    const blast=(x,y,R,d,hole)=>{if(hole){PX.ring(x,y,'#b06bff',R)}else{PX.ring(x,y,'#ffb347',R);PX.burst(x,y,'#ffd166',14,200,3);beep(160,0.18,'sawtooth',0.05)}
      for(let rr=Math.max(0,Math.floor((y-R-Y0)/PH));rr<=Math.floor((y+R-Y0)/PH)&&rr<G.length;rr++)if(G[rr])for(let c=Math.max(0,Math.floor((x-R)/PW));c<=Math.min(COLS-1,Math.floor((x+R)/PW));c++){const o=G[rr][c];if(!o||o.it)continue;const [X,Y]=brickRect(rr,c);if(hyp(X+10-x,Y+5-y)<=R)dmgB(o,rr,c,d)}};
    const trig=(o,rr,c,b)=>{const [X,Y]=brickRect(rr,c),cx=X+10,cy=Y+5;
      if(o.it==='add'){G[rr][c]=null;nb++;PX.txt(cx,cy,'+1 球','#9be7ff',15);beep(1175,0.08,'sine',0.05)}
      else if(o.it==='coin'){G[rr][c]=null;coins+=3;PX.txt(cx,cy,'+3 積分','#ffd98a',14);beep(1400,0.06,'sine',0.04)}
      else if(o.it==='bomb'){G[rr][c]=null;booms.push({x:cx,y:cy,R:52,d:4+Math.min(30,b.D.dmg)*2+Math.floor(nE/3)})}
      else if(o.it==='scat'){const sp=Math.max(200,hyp(b.vx,b.vy)),an=-Math.PI*(.12+Math.random()*.76);b.vx=Math.cos(an)*sp;b.vy=Math.sin(an)*sp;b.w+=(Math.random()-.5)*8;PX.ring(cx,cy,'#7dffb0',18);beep(900+Math.random()*300,0.04,'triangle',0.03)}
      else if(o.it==='row'){o.used=1;bolts.push({x:0,y:cy,tx:400,ty:cy,l:.22,c:'#ff4fd8'});G[rr].forEach((q,cc)=>dmgB(q,rr,cc,Math.min(60,b.D.dmg)));beep(1320,0.03,'sawtooth',0.02)}
      else if(o.it==='col'){o.used=1;bolts.push({x:cx,y:Y0,tx:cx,ty:LY,l:.22,c:'#4cc9f0'});G.forEach((row,r2)=>row&&dmgB(row[c],r2,c,Math.min(60,b.D.dmg)));beep(1100,0.03,'sawtooth',0.02)}};
    /* 每顆球帶自己的球種 b.D 與大小倍率 b.s（雪球會變大、西瓜會噴出籽、細胞會分裂） */
    const SUP=(b,rel)=>bSupp(b.D,rel)*(b.s||1),RM=b=>b.D.Rm*(b.s||1),CAP=110;
    const mkBall=(Q,x,y,vx,vy)=>({D:Q,x,y,vx,vy,a:0,w:0,s:1,age:0,life:Q.life||0});
    const recall=b=>{b.gh=99;b.vx=0;b.vy=1400;b.w=0};
    const pop=b=>{b.home=1;b.gone=1;PX.burst(b.x,b.y,(b.D.art&&b.D.art.c)||'#ffffff',8,140,2.5)};
    /* 剛體碰撞：法線 nx,ny（從障礙物指向球心）；用支撐函數算接觸點偏移 → 衝量同時改變速度與自轉；摩擦把滑動轉成旋轉 */
    const collide=(b,nx,ny,pen)=>{const Q=b.D,R=Q.r*(b.s||1);b.x+=nx*(pen+.01);b.y+=ny*(pen+.01);
      const th=Math.atan2(-ny,-nx),rel=th-b.a,h=SUP(b,rel),dh=Q.sh&&Q.sh!=='shut'?(SUP(b,rel+.01)-SUP(b,rel-.01))/.02:0;
      const ux=Math.cos(th),uy=Math.sin(th),rcx=h*ux-dh*uy,rcy=h*uy+dh*ux,I=(Q.I||.4)*R*R;
      const vrx=b.vx-b.w*rcy,vry=b.vy+b.w*rcx,vn=vrx*nx+vry*ny;if(vn>=0)return;
      const rn=rcx*ny-rcy*nx,j=-(1+Q.e)*vn/(1+rn*rn/I);b.vx+=j*nx;b.vy+=j*ny;b.w+=j*rn/I;
      if(Q.fr){const tx=-ny,ty=nx,vt=vrx*tx+vry*ty,rt=rcx*ty-rcy*tx;let jt=-vt/(1+rt*rt/I);jt=clamp(jt,-Q.fr*j,Q.fr*j);b.vx+=jt*tx;b.vy+=jt*ty;b.w+=jt*rt/I}
      b.w=clamp(b.w,-700/R,700/R);b.bn=(b.bn||0)+1};
    const norm=b=>{const Q=b.D,s=hyp(b.vx,b.vy)||1,V=560*(Q.sp||1),lo=V*(Q.vmin||.6),hi=V*1.6;let k=1;if(s<lo)k=lo/s;else if(s>hi)k=hi/s;b.vx*=k;b.vy*=k;const S=s*k;if(Math.abs(b.vy)<S*.14){b.vy=(b.vy<0?-1:1)*S*.14;const q=Math.sqrt(Math.max(0,S*S-b.vy*b.vy));b.vx=(b.vx<0?-1:1)*q}};
    /* 特殊球撞到磚塊後的效果 */
    const special=(b,hits,killed)=>{const Q=b.D;
      if(Q.grow&&(killed||Q.growHit)&&b.s<Q.grow){b.s=Math.min(Q.grow,b.s+(Q.growHit?.12:.07))}
      if(Q.div&&balls.length<CAP&&Math.random()<Q.div){const a=.5,c=Math.cos(a),q=Math.sin(a);const nb2=mkBall(Q,b.x,b.y,b.vx*c-b.vy*q,b.vx*q+b.vy*c);nb2.s=b.s;balls.push(nb2);PX.ring(b.x,b.y,'#9bffb0',10)}
      if(Q.infect&&killed&&balls.length<CAP){for(let i=0;i<killed&&balls.length<CAP;i++){const a=Math.random()*6.28,V=hyp(b.vx,b.vy);balls.push(mkBall(Q,b.x,b.y,Math.cos(a)*V,-Math.abs(Math.sin(a))*V))}}
      if(Q.beam&&Math.random()<Q.beam){const q=hits[0],[X,Y]=brickRect(q.rr,q.c);if(Math.random()<.5){bolts.push({x:0,y:Y+5,tx:400,ty:Y+5,l:.22,c:'#ff4fd8'});G[q.rr].forEach((o,cc)=>dmgB(o,q.rr,cc,Q.dmg))}else{bolts.push({x:X+10,y:Y0,tx:X+10,ty:LY,l:.22,c:'#4cc9f0'});G.forEach((row,r2)=>row&&dmgB(row[q.c],r2,q.c,Q.dmg))}}
      if(Q.boom&&!(b.bc>0)){b.bc=Q.bcd||.25;booms.push({x:b.x,y:b.y,R:Q.boom,d:Q.bd||Q.dmg,hole:Q.k==='blackhole'})}
      if(Q.split&&!b.sp){b.sp=1;const S=BALL[Q.split[0]],V=hyp(b.vx,b.vy);for(let i=0;i<Q.split[1]&&balls.length<CAP;i++){const a=-Math.PI*(.15+.7*i/(Q.split[1]-1||1));balls.push(mkBall(S,b.x,b.y,Math.cos(a)*V,Math.sin(a)*V))}}
      if(b.life){b.life--;if(b.life<=0){if(Q.splash)booms.push({x:b.x,y:b.y,R:Q.splash,d:Q.dmg});pop(b)}}};
    const stepBall=(b,s)=>{const Q=b.D;
      if(Q.drag){const k=Math.exp(-Q.drag*s);b.vx*=k;b.vy*=k}
      if(Q.g&&!(b.gh>50))b.vy+=Q.g*s;
      if(Q.mag&&b.w){const ang=Q.mag*b.w*Q.r*.0016*s,c=Math.cos(ang),q=Math.sin(ang),vx=b.vx;b.vx=vx*c-b.vy*q;b.vy=vx*q+b.vy*c}
      b.w*=Math.exp(-.5*s);b.x+=b.vx*s;b.y+=b.vy*s;b.a=Q.sh==='shut'?Math.atan2(b.vy,b.vx):b.a+b.w*s;if(b.gh>0)b.gh-=s;if(b.bc>0)b.bc-=s;
      b.age+=s;if(b.age>16&&!(b.gh>50))recall(b);
      if(b.home)return;
      /* 牆 */const wall=(nx,ny,cur)=>{const pen=SUP(b,Math.atan2(-ny,-nx)-b.a)-cur;if(pen>0){collide(b,nx,ny,pen);norm(b);if(b.life&&Q.wallPop){b.life--;if(b.life<=0)pop(b)}}};
      wall(1,0,b.x);wall(-1,0,400-b.x);if(!(b.gh>50))wall(0,1,b.y-TOPW);
      if(b.y>GY+6&&b.vy>0){b.home=1;if(nx0===null)nx0=clamp(b.x,16,384);return}
      if(b.gh>50)return;
      if(PT){if(b.pc>0)b.pc-=s;else if(hyp(b.x-PT[0].x,b.y-PT[0].y)<14){b.x=PT[1].x;b.y=PT[1].y;b.vx*=1.15;b.vy*=1.15;b.pc=.35;PX.ring(PT[1].x,PT[1].y,'#ff9f40',26)}}
      const Rm=RM(b),c0=Math.max(0,Math.floor((b.x-Rm-2)/PW)),c1=Math.min(COLS-1,Math.floor((b.x+Rm+2)/PW)),r0=Math.max(0,Math.floor((b.y-Rm-2-Y0)/PH)),r1=Math.min(G.length-1,Math.floor((b.y+Rm+2-Y0)/PH));
      let hits=null;
      for(let rr=r0;rr<=r1;rr++){const row=G[rr];if(!row)continue;for(let c=c0;c<=c1;c++){const o=row[c];if(!o)continue;const [X,Y]=brickRect(rr,c);
        if(o.it){if(hyp(b.x-X-10,b.y-Y-5)<Math.max(6,Rm*.7+5)&&!(b.tg&&b.tg.has(o.id))){(b.tg||(b.tg=new Set)).add(o.id);trig(o,rr,c,b)}continue}
        if(b.gh>0)continue;
        const px=clamp(b.x,X,X+BW),py=clamp(b.y,Y,Y+BHt);let dx=b.x-px,dy=b.y-py,d=hyp(dx,dy),nx,ny;
        if(d<1e-6){const L=b.x-X,Rr=X+BW-b.x,T=b.y-Y,Bt=Y+BHt-b.y,m=Math.min(L,Rr,T,Bt);nx=m===L?-1:m===Rr?1:0;ny=m===T?-1:m===Bt?1:0;if(!nx&&!ny)ny=1;d=-m}else{nx=dx/d;ny=dy/d}
        const h=SUP(b,Math.atan2(-ny,-nx)-b.a);if(d<h)(hits||(hits=[])).push({o,rr,c,nx,ny,pen:h-d})}}
      if(hits){let killed=0;
        if(Q.pen&&Math.random()<Q.pen){hits.forEach(q=>{dmgB(q.o,q.rr,q.c,Q.dmg);if(q.o.hp<=0)killed++});b.gh=26/Math.max(200,hyp(b.vx,b.vy));special(b,hits,killed);return}
        let all=true;hits.forEach(q=>{dmgB(q.o,q.rr,q.c,Q.dmg);if(q.o.hp>0)all=false;else killed++});
        special(b,hits,killed);if(b.home)return;
        if(Q.pierce&&all){b.vx*=Q.pierce;b.vy*=Q.pierce;norm(b);if(Q.r>8&&Math.random()<.3)beep(140,0.04,'triangle',0.03);return}
        let sx=0,sy2=0,mp=0;hits.forEach(q=>{sx+=q.nx*q.pen;sy2+=q.ny*q.pen;mp=Math.max(mp,q.pen)});const L=hyp(sx,sy2)||1;collide(b,sx/L,sy2/L,mp);norm(b);beep(560+Math.min(8,b.bn)*40,0.015,'sine',0.02)}
    };
    /* 眼球：盯著最近的磚塊轉彎 */
    const homing=(b,dt)=>{if(!b.D.hom||b.gh>50)return;if(!(b.ht>0)||!b.tgt||!b.tgt.o||b.tgt.o.hp<=0){b.ht=.25;let bd=1e9,t=null;for(let rr=0;rr<G.length;rr++){const row=G[rr];if(!row)continue;for(let c=0;c<COLS;c++){const o=row[c];if(!o||o.it)continue;const [X,Y]=brickRect(rr,c),d=hyp(X+10-b.x,Y+5-b.y);if(d<bd){bd=d;t={o,x:X+10,y:Y+5}}}}b.tgt=t}b.ht-=dt;
      if(b.tgt){const want=Math.atan2(b.tgt.y-b.y,b.tgt.x-b.x),cur=Math.atan2(b.vy,b.vx);let d=want-cur;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;const a=clamp(d,-b.D.hom*dt,b.D.hom*dt),V=hyp(b.vx,b.vy);b.vx=Math.cos(cur+a)*V;b.vy=Math.sin(cur+a)*V}};
    /* 磚塊顏色：血量越高越偏紅紫 */
    const BC=['#5ee0d0','#4cc9f0','#5ee07a','#a8e05e','#ffd447','#ffb347','#ff8a50','#ff5a6e','#ff4f9a','#d65cff','#9a6bff','#6a7bff'];
    function bCol(hp){return BC[Math.min(BC.length-1,Math.floor(Math.log2(Math.max(1,hp))*1.5))]}
    const endTurn=()=>{turn++;G.forEach(row=>row&&row.forEach((o,c)=>{if(o&&o.it&&o.used)row[c]=null;if(o&&o.ty==='regen'&&o.hp<o.mx*2)o.hp+=1}));
      if(spawned<waves)addRows();else G.unshift(new Array(COLS).fill(null),new Array(COLS).fill(null));sy=-2*PH;
      while(G.length&&!(G[G.length-1]||[]).some(Boolean))G.pop();
      for(let rr=ROWS;rr<G.length;rr++)if(G[rr])G[rr].forEach((o,c)=>{if(o&&o.it)G[rr][c]=null});
      lx=nx0===null?lx:nx0;nx0=null;phase='aim';
      const lose=G.some((row,rr)=>rr>=ROWS&&row&&row.some(o=>o&&!o.it));
      if(lose){const pts=Math.floor(broken/25)+coins;const s=bkLoad();s.p+=pts;bkSave(s);A.end(ui,false,0,`磚牆壓到紅線了${pts?`・積分 +${pts}`:''}`,'防線失守');return}
      if(spawned>=waves&&!anyBrick()){const st=lvStars(waves*2+6-turn,waves*2+4,waves);const pts=20+3*n+10*st+coins;const s=bkLoad();s.p+=pts;bkSave(s);
        A.end(ui,true,st,`用了 ${turn} 回合・積分 +${pts}（共 ${s.p}）`)}};
    const A=arena(el,{tall:1,
      down(x,y){if(phase==='aim'&&inR(x,y,[4,2,170,34])&&!shots&&own.length>1){const i=own.indexOf(BD);BD=own[(i+1)%own.length];const s=bkLoad();s.sel=BD.k;bkSave(s);beep(760,0.06);PX.txt(90,60,BD.n,'#9be7ff',16);A.ptr.sw=1;return}A.ptr.sw=0;
        if(phase==='fly'&&inR(x,y,[318,GY+2,78,30])&&flyT>2.5){balls.forEach(b=>{if(!b.home)recall(b)});toFire&&(nb>0)&&(toFire=0);A.ptr.sw=1}},
      up(x,y){if(A.ptr.sw||phase!=='aim')return;const ax=x-lx,ay=y-GY;if(ay>-12||Math.abs(ax)>-ay*7)return;const d=hyp(ax,ay);aim=[ax/d,ay/d];toFire=vol();extra=0;fireT=0;phase='fly';flyT=0;shots++;beep(700,0.06)},
      update(dt){
        if(sy<0)sy=Math.min(0,sy+dt*140);
        bolts=bolts.filter(q=>(q.l-=dt)>0);G.forEach(row=>row&&row.forEach(o=>{if(o&&o.f>0)o.f-=dt}));
        if(phase!=='fly')return;flyT+=dt;const ff=flyT>12?3:flyT>5?2:1;
        for(let k=0;k<ff;k++){
          if(toFire&&(fireT-=dt)<=0){fireT=Math.max(.035,.07*Math.min(1.6,BD.r/4));toFire--;const V=v0();balls.push(mkBall(BD,lx,GY,aim[0]*V,aim[1]*V))}
          for(let bi=0;bi<balls.length;bi++){const b=balls[bi];if(b.home)continue;homing(b,dt);const sp=hyp(b.vx,b.vy)*dt,n2=Math.min(40,Math.max(1,Math.ceil(sp/Math.max(1.2,Math.min(b.D.r*(b.s||1),4)))));for(let i=0;i<n2&&!b.home;i++)stepBall(b,dt/n2)}
          while(booms.length){const q=booms.shift();blast(q.x,q.y,q.R,q.d,q.hole)}
          if(!toFire&&balls.length&&balls.every(b=>b.home)){balls=[];endTurn();break}}
      },
      draw(c){
        if(GX10.on())GX10.bounce(c,A,{x:XA,G,Y0,PH,PW,COLS,BW,BHt,LY,GY,sy,PT,bolts,balls,bCol,lx,home:phase!=='aim'});else{D_bg(c);
        c.save();c.translate(0,sy);
        for(let rr=0;rr<G.length;rr++){const row=G[rr];if(!row)continue;const Y=Y0+rr*PH+2;if(Y>LY+20)break;for(let cc=0;cc<COLS;cc++){const o=row[cc];if(!o)continue;const X=cc*PW+2;
          if(o.it){const cx=X+10,cy=Y+5,p=1+Math.sin(A.t*5+o.id)*.08;c.save();c.translate(cx,cy);c.scale(p,p);
            if(o.it==='add'){c.beginPath();c.arc(0,0,6.5,0,7);c.lineWidth=2;c.strokeStyle='#9be7ff';c.stroke();D.ln(c,-3,0,3,0,2,'#fff');D.ln(c,0,-3,0,3,2,'#fff')}
            else if(o.it==='coin'){D.ci(c,0,0,5.5,'#ffd447');D.tx(c,'✦',0,.5,7,'#8a5a00')}
            else if(o.it==='scat'){c.beginPath();c.arc(0,0,6.8,0,7);c.fillStyle='#7dffb033';c.fill();c.lineWidth=1.5;c.strokeStyle='#7dffb0';c.stroke();for(const dx of[-3.2,0,3.2]){D.ln(c,dx,2.6,dx,-2.6,1.2,'#fff');D.ln(c,dx-1.5,-1,dx,-2.8,1.2,'#fff');D.ln(c,dx+1.5,-1,dx,-2.8,1.2,'#fff')}}
            else if(o.it==='bomb'){D.ci(c,0,1,5.5,'#2a2a3a');D.ln(c,2,-3,5,-6,1.5,'#c9a060');D.ci(c,5.5,-6.5,1.8,A.t*8%2<1?'#ffd166':'#ff5a6e')}
            else{const col=o.it==='row'?'#ff4fd8':'#4cc9f0';c.globalAlpha=o.used?.45:1;if(o.it==='col')c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,6.5,0,7);c.fillStyle=col+'33';c.fill();c.lineWidth=1.6;c.strokeStyle=col;c.stroke();D.ln(c,-5,0,5,0,2,'#fff');SP.poly(c,[[-7,0],[-4,-2.5],[-4,2.5]],'#fff');SP.poly(c,[[7,0],[4,-2.5],[4,2.5]],'#fff')}
            c.restore();continue}
          const col=o.ty==='iron'?'#8d9bb3':o.ty==='tnt'?'#ff7a2a':bCol(o.hp);c.fillStyle=col;c.fillRect(X,Y,BW,BHt);c.fillStyle='#ffffff55';c.fillRect(X,Y,BW,2);c.fillStyle='#00000040';c.fillRect(X,Y+BHt-2,BW,2);
          if(o.ty==='iron'){c.fillStyle='#4a5566';c.fillRect(X+1.5,Y+4.5,1.6,1.6);c.fillRect(X+BW-3,Y+4.5,1.6,1.6)}else if(o.ty==='tnt'){c.fillStyle='#7a1a00';c.fillRect(X,Y+4,3,3);c.fillRect(X+BW-3,Y+4,3,3)}else if(o.ty==='regen'){c.strokeStyle='#2bff7a';c.lineWidth=1.2;c.strokeRect(X+.6,Y+.6,BW-1.2,BHt-1.2)}
          if(o.f>0){c.fillStyle=`rgba(255,255,255,${o.f*6})`;c.fillRect(X,Y,BW,BHt)}
          c.font='800 8.5px -apple-system,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#0b1020';c.fillText(String(Math.ceil(o.hp)),X+BW/2,Y+BHt/2+.5)}}
        c.restore();
        c.save();c.globalAlpha=.55+.3*Math.sin(A.t*4);D.ln(c,0,LY+1,400,LY+1,2,'#ff6f61');c.restore();
        if(PT){[['#4cc9f0',0],['#ff9f40',1]].forEach(([col,k])=>{SP.glow(c,PT[k].x,PT[k].y,22,col,.5);c.lineWidth=3;c.strokeStyle=col;c.beginPath();c.arc(PT[k].x,PT[k].y,11+Math.sin(A.t*5+k)*2,0,7);c.stroke()})}
        bolts.forEach(q=>{c.save();c.globalAlpha=Math.min(1,q.l*5);D.ln(c,q.x,q.y,q.tx,q.ty,5,q.c);D.ln(c,q.x,q.y,q.tx,q.ty,1.6,'#fff');c.restore()});
        }const drawB=(Q,x,y,a,s)=>{s=s||1;if(Q.r*s<2.6){const col=(Q.art&&Q.art.c)||(Q.k==='bb'?'#ffd447':Q.k==='steel'?'#d8e0ea':'#ffffff');if(Q.glow||Q.k==='neutron'){c.fillStyle=col+'50';c.beginPath();c.arc(x,y,Q.r*3.2,0,7);c.fill()}c.fillStyle=Q.k==='neutron'?'#e8f0ff':col;c.beginPath();c.arc(x,y,Q.r*s,0,7);c.fill();return}const S=bSpr(Q),sz=(Q.Rm*2+4)*s;if(Q.tail){c.save();c.globalAlpha=.35;D.ln(c,x,y,x-Math.cos(Math.atan2(BV[1],BV[0]))*Q.r*4,y-Math.sin(Math.atan2(BV[1],BV[0]))*Q.r*4,Q.r*1.4,Q.art.c2||'#9be7ff');c.restore()}c.save();c.translate(x,y);c.rotate(a);c.drawImage(S,-sz/2,-sz/2,sz,sz);c.restore()};let BV=[0,-1];
        balls.forEach(b=>{if(!b.home){BV=[b.vx,b.vy];drawB(b.D,b.x,b.y,b.a,b.s)}});
        /* 發射台與瞄準線 */
        if(phase==='aim'){
          if(A.ptr.down&&!A.ptr.sw){const ax=A.ptr.x-lx,ay=A.ptr.y-GY;if(ay<-12&&Math.abs(ax)<=-ay*7){const d=hyp(ax,ay),ux=ax/d,uy=ay/d;let px=lx,py=GY,k=0,hit=false;
            for(let i=0;i<180&&!hit;i++){px+=ux*4;py+=uy*4;if(px<BD.Rm||px>400-BD.Rm||py<TOPW+BD.Rm)hit=true;else{const rr=Math.floor((py-Y0)/PH),cc=Math.floor(px/PW);if(rr>=0&&rr<G.length&&G[rr]){for(let dc=-1;dc<=1&&!hit;dc++){const o=G[rr][cc+dc];if(o&&!o.it){const [X,Y]=brickRect(rr,cc+dc);if(hyp(px-clamp(px,X,X+BW),py-clamp(py,Y,Y+BHt))<BD.r)hit=true}}}}
              if(i%4===2){c.globalAlpha=Math.max(.15,1-i/180);D.ci(c,px,py,2,'#ffffff');c.globalAlpha=1}}
            c.save();c.globalAlpha=.5;c.beginPath();c.arc(px,py,Math.max(3,BD.r),0,7);c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke();c.restore()}}
          drawB(BD,lx,GY,0);D.tx(c,'×'+vol(),lx+BD.Rm+14,GY,13,'#dfeaf7')}
        else{if(nx0!==null)drawB(BD,nx0,GY,0);
          if(flyT>2.5){D.rr(c,318,GY+2,78,30,15,'#2a3d63');D.tx(c,'⏬ 收球',357,GY+17,13,'#fff')}
          if(flyT>5)D.tx(c,flyT>12?'▶▶▶':'▶▶',30,GY+17,13,'#9be7ff')}
        /* 頂部資訊 */
        D.rr(c,4,2,170,34,12,'#0a1222cc');{const ic=bSpr(BD),q=Math.min(26,BD.Rm*2+4);if(BD.r<2.6)D.ci(c,22,19,4,(BD.art&&BD.art.c)||(BD.k==='bb'?'#ffd447':'#e8f0ff'));else c.drawImage(ic,22-q/2,19-q/2,q,q)}
        D.tx(c,BD.n,42,13,12,'#fff','left');D.tx(c,!shots&&own.length>1?'點這裡換球':`傷害 ${BD.dmg}・每發 ${vol()} 顆`,42,27,10,'#9fb4d0','left');
        D.rr(c,180,2,216,34,12,'#0a1222cc');D.tx(c,`援軍 ${Math.max(0,waves-spawned)} 波・+1 球累積 ${nb}`,288,13,11.5,'#dfeaf7');D.tx(c,`積分 ✦ ${sv.p}${coins?' +'+coins:''}`,288,27,10.5,'#ffd98a');
        if(phase==='aim'&&!A.ptr.down&&turn<1)D.tx(c,'按住往上拖瞄準，放開發射',200,LY+18,13,'#ffffffcc');
      }});
    const D_bg=c=>D.rr(c,0,0,400,640,0,'#0f1a2b');
    return{destroy:A.stop,giftAt:[4,12],gift(){if(A.done)return'';extra+=8;return'下一發多 8 顆球'},_B:()=>({G,get balls(){return balls},get toFire(){return toFire},get nb(){return nb},get phase(){return phase},fire(ax,ay){const d=hyp(ax,ay);aim=[ax/d,ay/d];toFire=vol();extra=0;fireT=0;phase='fly';flyT=0;shots++},get turn(){return turn},get D(){return BD},A})};
  }};

