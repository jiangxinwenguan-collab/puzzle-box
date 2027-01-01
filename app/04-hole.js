/* 2 黑洞吞吞 */
/* v23 黑洞聯賽：永久升級三分支＋主動技能；電腦黑洞有不同個性 */
const HKEY='puzzlebox.hole';
const hLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(HKEY))}catch(e){}if(!s||typeof s!=='object')s={};s.lg=s.lg|0;s.coin=s.coin|0;s.wins=s.wins|0;s.runs=s.runs|0;s.sk=s.sk|0;s.up=s.up||{};return s};
const hSave=s=>{try{localStorage.setItem(HKEY,JSON.stringify(s))}catch(e){}};
const HBR=[['機動系','#3ad0ff',[['spd','渦輪引擎','移動速度 +8%'],['cd','技能充能','主動技能冷卻 -20%']]],['吞噬系','#ff5a6e',[['pull','無底深坑','東西掉得更快，洞口更早空出來'],['bite','挖牆腳','被挖空半邊的東西更快翻倒']]],['成長系','#5ee07a',[['size','起步加大','開局黑洞更大'],['grow','高效消化','每吞一樣東西長得更多']]]];
const HSK=[['震波','把周圍大樓全震倒，吞不下的直接崩成碎塊',s=>1,'#ffd447'],['衝刺','2 秒內速度變 2.2 倍，追人逃命都好用',s=>s.lg>=2,'#3ad0ff','聯賽 Lv 3 解鎖'],['地陷','6 秒內洞口撐大四成，整排房子一起掉下去',s=>s.wins>=4,'#b388ff','拿 4 次冠軍解鎖']];
const HPER={sweep:['掃街王','專吃路人和小東西，長得穩'],coward:['膽小鬼','看到別的黑洞就閃'],glutton:['大胃王','只挑大樓吃，長得慢但後勁強'],thief:['搗蛋鬼','搶金星、魔法塔、寶箱怪'],assassin:['刺客','比你大就一路追殺你']};
const hCost=lv=>50+lv*50;
/* 東西有多高（畫面上的高度）：要整個沉到洞口以下才算掉進去 */
const HTALL=o=>o.t==='b'?o.h+(o.tp||0)*.6:o.t==='man'?o.s*3.2:o.t==='car'||o.t==='boat'||o.t==='rub'?o.s:o.t==='tower'?o.s*6:o.t==='tree'||o.t==='palm'?o.s*2.6:o.s*2;
/* 底部輪廓上的點（跟畫出來的底座同一個角度）：哪幾點還踩在地上，決定它站著、歪掉還是掉下去 */
const HBASE=o=>{if(o.pts)return o.pts;const L=[];if(o.t==='b'){const X=[Math.cos(.17)*o.bw,Math.sin(.17)*o.bw*.7],Y=[Math.sin(.17)*o.bd/.7,Math.cos(.17)*o.bd];for(let i=0;i<4;i++){const [a,b]=[[-1,-1],[1,-1],[1,1],[-1,1]][i],[c,d]=[[1,-1],[1,1],[-1,1],[-1,-1]][i];for(let k=0;k<4;k++){const u=a+(c-a)*k/4,v=b+(d-b)*k/4;L.push([X[0]*u+Y[0]*v,-X[1]*u+Y[1]*v])}}}else for(let i=0;i<10;i++)L.push([Math.cos(i*.6283)*o.fr,Math.sin(i*.6283)*o.fr]);return o.pts=L};
/* 回傳還踩在地上的點數，以及重心是不是已經失去支撐（踩地的點全擠在同一側） */
function hStand(o,h){const L=HBASE(o),A=[];for(const p of L)if(hyp(o.x+p[0]-h.x,o.y+p[1]-h.y)>h.R)A.push(Math.atan2(p[1],p[0]));if(!A.length)return[0,1];A.sort((a,b)=>a-b);let g=A[0]+Math.PI*2-A[A.length-1];for(let i=1;i<A.length;i++)g=Math.max(g,A[i]-A[i-1]);return[A.length,g>Math.PI*1.02?1:0]}
/* 傾倒：o.tilt 是倒了幾度（0 站著、半圈的一半是躺平、再多就是頭下腳上），o.fd 是往哪個方向倒 */
const HTIP=o=>o.t==='tree'||o.t==='palm'||o.t==='windmill',HFLAT=o=>o.t==='car'||o.t==='boat'||o.t==='rub'||o.t==='pmoto'||o.t==='pbike'||o.t==='cow';
/* 只轉動、不拉長不壓扁：樹和小東西往左或往右轉；車子這種貼地的，車頭往下栽 */
const hSide=o=>Math.cos(o.fd||0)<0?-1:1;
function hLean(c,o){const t=o.tilt||0,f=o.fd||0;if(o.fallen)c.translate(-hSide(o)*Math.sin(t)*o.L/2,0);if(Math.abs(t)<.004)return;
  if(HFLAT(o)){const C=Math.cos(t),S=Math.sin(t)*HBODY.CS,cf=Math.cos(f),sf=Math.sin(f),k=(C-1);c.transform(1+k*cf*cf,k*cf*sf+S*cf,k*cf*sf,1+k*sf*sf+S*sf,0,0);return}c.rotate(hSide(o)*t)}
/* 倒下躺平之後：底部變成長條形，重心移到中間 */
function hLay(o){const S=hSide(o),L=o.L=HTALL(o),w=o.s*.5,P=[];for(let i=0;i<=6;i++){const u=(i/6-.5)*L;P.push([u,-w],[u,w])}P.push([L/2,0],[-L/2,0]);o.pts=P;o.rr=hyp(L/2,w);o.x+=S*L/2;o.fallen=1;o.tilt=Math.PI/2;o.top=0;o.hold=0}
/* 掉落中的畫法：地面以上照常看得到，地面以下只有洞口裡看得到，前緣的地面會擋住它。回傳縮放 */
function hSink(c,o){const h=o.by,z=o.z,f=o.bd||o.s,top=o.y+f*Math.max(-1,1-z/Math.max(3,f*.6));c.beginPath();c.rect(o.x-700,o.y-1200,1400,1200+top-o.y);c.moveTo(h.x+h.R,h.y);c.arc(h.x,h.y,h.R,0,Math.PI*2);c.clip();c.globalAlpha=clamp((o.zm-z)/(o.zm-o.tall),0,1);return 1-.08*Math.min(1,z/o.zm)}
/* ===== 黑洞吞吞：擬真世界城市（24 國、每國 6 城以上；不規則道路、河流橋梁、公共／私人設施、街道小物與垃圾、各國建築與穿著） ===== */
const HCB={side:1,gnd:['#545b68','#3a4c3c'],sw:'#7b8496',wall:['#b9b4a8','#c9c2b4','#9aa4ae','#d8cfc0'],roof:['#7a8794','#8a8f98'],hroof:['#8a4a3a','#6a7480'],hst:'pitch',ast:'brick',shop:'awning',win:['#ffe7a3','#fff2c8','#ffffff'],
  veh:[['car',.6],['taxi',.12],['bus',.06],['bike',.08],['moto',.06],['truck',.08]],car:['#f4f4f4','#c0c6d0','#2c3a55','#ff5a6e','#3a4a5a','#8a93a8'],taxi:'#ffd447',bus:'#3ad0ff',
  ppl:['#ff5a6e','#3ad0ff','#ffd447','#5ee07a','#f4f4f4','#4a5a7a','#1f2a44'],hats:[0,0,0,'cap'],robe:0,robeC:['#f4f4f4'],skin:['#ffd9b8','#e8b48a','#a0704a'],tree:['#2f7a3c','#3c8a44'],palm:0,
  land:'church',tower:'needle',trash:'bin',sky:1,props:[],sign:['CAFE','BAR','SHOP','DELI','BAKERY','BOOKS'],pol:'POLICE',cross:'+',mart:['#ff5a3a','#3a8a5a'],animal:null};
const HCOUNTRY=[
  ['台灣',['台北','新北','台中','台南','高雄','基隆','新竹','花蓮'],{ast:'balc',hst:'flat',shop:'sign',sign:['飯','麵','茶','藥','冰','粥','米','鞋'],wall:['#b9b4a8','#c9c2b4','#9aa4ae','#d8cfc0','#a8b0b8','#c4b8a0'],
    veh:[['car',.36],['moto',.38],['taxi',.12],['bus',.05],['gtruck',.03],['bike',.06]],ppl:['#ff5a6e','#3ad0ff','#ffd447','#5ee07a','#ff9fd2','#f4f4f4','#4a5a7a'],hats:[0,0,'cap','umb','helm'],skin:['#ffd9b8','#f0c8a0','#e8b48a'],
    land:'temple',tower:'pagoda',trash:'truck',pol:'警察',props:[['pmoto',60],['stall',14],['betel',3],['mail',4,'#2a8a4a'],['mail',4,'#d83a3a'],['pole',12],['vend',3],['hyd',4]],mart:['#2a9a5a','#ff7a2a'],tw:1}],
  ['日本',['東京','大阪','京都','名古屋','札幌','福岡','橫濱','神戶'],{side:-1,ast:'balc',hst:'pitch',shop:'sign',sign:['寿','酒','麺','本','薬','茶','屋','湯'],wall:['#d8d4cc','#c8c4bc','#b8bcc4','#e4e0d8'],hroof:['#3a4858','#4a5260','#2e3a48'],
    veh:[['car',.42],['kei',.12],['taxi',.1],['bike',.24],['bus',.06],['moto',.06]],car:['#f4f4f4','#1b2536','#c0c6d0','#3a4a5a','#d8dce4'],taxi:'#2c3a55',bus:'#5ee07a',
    ppl:['#1f2a44','#2c3a55','#f4f4f4','#3a3a44','#c8d2e2','#ff9fd2'],hats:[0,0,0,'umb','mask'],robe:.06,robeC:['#c84a6a','#4a6ac8','#e8a0b8'],skin:['#ffe0c4','#f4d0b0'],
    tree:['#3c8a44','#e8a0c0'],land:'shrine',tower:'lattice',trash:'sort',pol:'交番',props:[['vend',18],['pbike',30],['pole',18],['mail',4,'#d83a3a'],['hyd',4]],mart:['#3a7ad8','#5ee07a'],jp:1}],
  ['韓國',['首爾','釜山','仁川','大邱','大田','光州'],{ast:'tower',hst:'flat',shop:'sign',sign:['카페','식당','약국','빵'],wall:['#e8e8ec','#d8dce4','#c8ccd4','#f0ece4'],
    veh:[['car',.55],['taxi',.15],['bus',.1],['moto',.1],['truck',.1]],taxi:'#ff9f40',bus:'#3a8ad8',ppl:['#1b2536','#f4f4f4','#c8d2e2','#3a4a5a','#ff9fd2','#c8a878'],hats:[0,0,'cap','mask'],skin:['#ffe0c4','#f4d0b0'],
    land:'temple',tower:'tv',trash:'sort',pol:'경찰',props:[['pmoto',10],['stall',8],['vend',6],['mail',3,'#d83a3a']]}],
  ['中國',['北京','上海','廣州','深圳','成都','西安','杭州','重慶'],{ast:'tower',hst:'tile',hroof:['#5a6070','#8a4a3a'],shop:'sign',sign:['饭店','茶','面','药','超市','酒'],
    veh:[['car',.45],['moto',.25],['taxi',.12],['bus',.08],['bike',.1]],taxi:'#3ad070',bus:'#3ad0ff',hats:[0,0,'cap','mask'],skin:['#ffe0c4','#f4d0b0','#e8c0a0'],
    land:'temple',tower:'tv',trash:'sort',pol:'警察',props:[['pmoto',20],['pbike',20],['stall',10],['lantern',12],['mail',3,'#2a8a4a']],sky:3}],
  ['泰國',['曼谷','清邁','普吉','芭達雅','孔敬','華欣'],{side:-1,ast:'color',hst:'tin',shop:'sign',sign:['ร้าน','กาแฟ','ข้าว','น้ำ'],wall:['#f4e8c8','#e8d8b8','#c8e0d8','#f0c8b8','#d8d0c0'],
    veh:[['car',.3],['moto',.35],['tuk',.18],['taxi',.1],['bus',.07]],taxi:'#ff5ab0',bus:'#ff9f40',ppl:['#ff9f40','#ffd447','#f4f4f4','#3ad0ff','#ff5a6e','#c8382c'],hats:[0,0,'cap','helm','umb'],skin:['#e8c09a','#d8a878','#c89468'],
    palm:.4,land:'wat',tower:'needle',trash:'heap',props:[['pmoto',40],['stall',20],['spirit',8],['pole',14],['mail',3,'#d83a3a']]}],
  ['越南',['河內','胡志明市','峴港','海防','芽莊','順化'],{ast:'tube',hst:'tube',shop:'sign',sign:['PHỞ','CÀ PHÊ','BÁNH MÌ','CƠM'],wall:['#f4d878','#f0b8a0','#a8d8c8','#e8e0c8','#c8d8f0','#f4c0d0'],
    veh:[['moto',.62],['car',.2],['taxi',.08],['bus',.05],['bike',.05]],taxi:'#3ad070',ppl:['#f4f4f4','#ff5a6e','#3ad0ff','#ffd447','#5ee07a'],hats:['conical','conical','helm','helm',0],skin:['#e8c09a','#f0d0b0'],
    palm:.2,land:'temple',tower:'needle',trash:'heap',props:[['pmoto',70],['stall',20],['pole',18],['lantern',8]]}],
  ['印度',['孟買','德里','班加羅爾','清奈','加爾各答','齋浦爾'],{side:-1,ast:'color',hst:'flat',shop:'sign',sign:['CHAI','TEA','DHABA','PAN'],wall:['#f4c878','#e8a0b0','#a0c8e8','#f0e0c0','#c8e0a0','#f4a070'],
    veh:[['car',.3],['rick',.3],['moto',.25],['bus',.08],['truck',.07]],car:['#f4f4f4','#c0c6d0','#ffd447','#3a4a5a'],taxi:'#ffd447',bus:'#d84a3a',
    ppl:['#ff5ab0','#ff9f40','#ffd447','#f4f4f4','#3ad0ff','#5ee07a','#c8382c'],hats:[0,0,'turban',0],robe:.4,robeC:['#ff5ab0','#ff9f40','#ffd447','#5ee07a','#b06bff'],skin:['#c89468','#a0704a','#8a5a3a'],
    palm:.3,land:'hindu',tower:'needle',trash:'heap',animal:'cow',props:[['stall',16],['pmoto',20],['pole',10],['mail',3,'#d83a3a']]}],
  ['印尼',['雅加達','泗水','萬隆','峇里島','日惹','棉蘭'],{side:-1,ast:'color',hst:'tile',hroof:['#b05a3a','#a04a32'],sign:['WARUNG','KOPI','TOKO','SATE'],wall:['#f4e8c8','#c8e0d8','#f0d0a0','#e8c8d8'],
    veh:[['moto',.5],['car',.28],['bajaj',.08],['taxi',.08],['bus',.06]],taxi:'#3a8ad8',ppl:['#f4f4f4','#3ad070','#ff5a6e','#ffd447','#1b2536'],hats:[0,'helm','shayla','peci',0],skin:['#c89468','#a0704a','#e8b48a'],
    palm:.5,land:'mosque',tower:'needle',trash:'heap',cross:'C',props:[['pmoto',40],['stall',16],['cart',8,'#ff9f40']]}],
  ['阿聯',['杜拜','阿布達比','沙迦','阿治曼','拉斯海瑪','富查伊拉'],{gnd:['#6a6050','#6e6248'],sw:'#b8a888',ast:'arch',hst:'dome',wall:['#e8dcc4','#f0e8d8','#d8c8a8','#c8b898','#f4f0e8'],roof:['#d8c8a8','#c8b898'],hroof:['#d8c8a8','#e0d0b0'],win:['#bfe3ff','#ffe7a3','#ffffff'],
    veh:[['car',.5],['suv',.2],['taxi',.18],['bus',.06],['truck',.06]],car:['#f4f4f4','#d8dce4','#1b2536','#c0a060','#8a93a8'],taxi:'#e8d8a0',bus:'#5ac0e8',
    ppl:['#f4f4f4','#f4f4f4','#1b2536','#c8d2e2'],hats:['ghutra','ghutra','shayla',0],robe:.65,robeC:['#f4f4f4','#1b2536','#f0ece0'],skin:['#e8b48a','#c89468','#a0704a','#ffd9b8'],
    palm:.85,land:'mosque',tower:'needle',trash:'bin',sky:4,desert:1,cross:'C',sign:['CAFE','MALL','SHAWARMA','SOUQ'],props:[['camel',6],['shade',10],['fount',3],['bin',6]]}],
  ['埃及',['開羅','亞歷山卓','路克索','亞斯文','吉薩','塞得港'],{gnd:['#6a604c','#6a5e44'],sw:'#a8987a',ast:'arch',hst:'flat',wall:['#d8c098','#c8b088','#e0c8a0','#b8a080'],roof:['#c8b088','#b8a078'],
    veh:[['car',.45],['taxi',.2],['bus',.1],['rick',.1],['cart',.05],['truck',.1]],car:['#f4f4f4','#3a4a5a','#c0c6d0','#ffd447'],taxi:'#f4f4f4',
    ppl:['#f4f4f4','#d8c8a8','#3a4a5a','#1b2536','#8a6a4a'],hats:[0,'shayla','turban',0],robe:.5,robeC:['#d8c8a8','#f4f4f4','#3a4a5a','#5a6a8a'],skin:['#c89468','#a0704a','#e8b48a'],
    palm:.6,land:'mosque',tower:'needle',trash:'heap',desert:1,cross:'C',sign:['KOSHARY','CAFE','FUL'],props:[['camel',4],['cart',8,'#ff9f40'],['stall',10]]}],
  ['土耳其',['伊斯坦堡','安卡拉','伊茲密爾','安塔利亞','布爾薩','孔亞'],{ast:'arch',hst:'tile',hroof:['#b05a3a','#c06a44'],wall:['#f0e8d8','#e8d8c0','#d8c8b8','#c8d8e0'],
    veh:[['car',.5],['taxi',.2],['bus',.1],['dolmus',.1],['truck',.1]],taxi:'#ffd447',bus:'#3ad0ff',hats:[0,0,'shayla','cap'],skin:['#e8b48a','#ffd9b8','#c89468'],
    land:'mosque',tower:'needle',trash:'bin',cross:'C',sign:['KEBAP','ÇAY','SIMIT','LOKANTA'],props:[['cart',10,'#c8382c'],['mail',3,'#ffd447'],['stall',6]]}],
  ['俄羅斯',['莫斯科','聖彼得堡','新西伯利亞','喀山','葉卡捷琳堡','海參崴'],{gnd:['#8a92a0','#b8c0cc'],sw:'#c8d0dc',snow:1,ast:'panel',hst:'pitch',wall:['#c8ccd4','#d8d4cc','#b8bcc4','#e0d8c8','#c8b8a8'],hroof:['#4a6a8a','#5a4a3a'],
    veh:[['car',.5],['taxi',.15],['bus',.12],['truck',.13],['tram',.1]],car:['#f4f4f4','#1b2536','#8a93a8','#5a6a4a'],taxi:'#ffd447',bus:'#ffd447',
    ppl:['#1b2536','#3a3a44','#5a4a3a','#8a2a3a','#2c3a55'],hats:['fur','fur','fur',0,'tuque'],skin:['#ffe0c4','#ffd9b8'],tree:['#2a5a3a','#3a6a44'],
    land:'onion',tower:'tv',trash:'bin',pol:'ПОЛИЦИЯ',sign:['КАФЕ','АПТЕКА','БАР'],props:[['snowman',8],['kiosk',5],['bin',8]]}],
  ['德國',['柏林','慕尼黑','漢堡','法蘭克福','科隆','斯圖加特'],{hst:'timber',ast:'brick',wall:['#f0e8d8','#e8e0d0','#d8c8b0','#c8b8a0'],hroof:['#a84a32','#8a3a2a','#5a5e68'],
    veh:[['car',.5],['taxi',.1],['bike',.18],['bus',.08],['tram',.08],['truck',.06]],taxi:'#f0e8c8',ppl:['#1b2536','#3a4a5a','#c8d2e2','#5a6a4a','#8a2a3a'],hats:[0,0,'cap',0],
    land:'church',tower:'tv',trash:'sort',pol:'POLIZEI',sign:['CAFÉ','BÄCKER','BIER','APOTHEKE'],props:[['pbike',24],['morris',4],['mail',3,'#ffd447'],['bin',6]]}],
  ['法國',['巴黎','里昂','馬賽','尼斯','波爾多','史特拉斯堡'],{sw:'#a09888',ast:'haus',hst:'mansard',wall:['#e8dcc0','#e0d4b8','#d8ccb0','#ece4d0'],roof:['#5a6a7a','#4e5e6e'],hroof:['#5a6a7a','#4e5e6e'],
    veh:[['car',.48],['moto',.12],['bike',.2],['bus',.08],['taxi',.12]],taxi:'#1b2536',bus:'#5a8ac0',ppl:['#1b2536','#f4f4f4','#c8382c','#5a6a8a','#d8c8a0'],hats:[0,0,'beret','scarf'],
    land:'church',tower:'lattice',trash:'bin',sign:['CAFÉ','BISTRO','TABAC','PAIN'],props:[['cafe',16],['morris',6],['kiosk',3],['pbike',16],['mail',3,'#ffd447']]}],
  ['義大利',['羅馬','米蘭','威尼斯','佛羅倫斯','拿坡里','杜林'],{ast:'haus',hst:'tile',hroof:['#c06a44','#b05a3a','#d07a50'],roof:['#c06a44','#b05a3a'],wall:['#f0c890','#e8b080','#f4d8a8','#e0a070','#f0e0c0'],
    veh:[['car',.45],['moto',.3],['taxi',.08],['bus',.08],['bike',.09]],car:['#f4f4f4','#c8382c','#3a4a5a','#5a8ac0','#ffd447'],taxi:'#f4f4f4',
    ppl:['#1b2536','#f4f4f4','#5a6a8a','#c8a878','#3a4a5a'],hats:[0,0,0,'scarf'],land:'church',tower:'clock',trash:'bin',sign:['PIZZA','GELATO','BAR','TRATTORIA'],props:[['cafe',14],['pmoto',20],['fount',4],['cart',6,'#5ee07a']]}],
  ['西班牙',['馬德里','巴塞隆納','塞維亞','瓦倫西亞','畢爾包','格拉納達'],{ast:'haus',hst:'tile',hroof:['#c06a44','#b05a3a'],wall:['#f4f0e8','#f0e0c0','#e8d0a8','#f4e8d0'],
    veh:[['car',.5],['moto',.15],['taxi',.12],['bus',.08],['bike',.15]],taxi:'#f4f4f4',ppl:['#1b2536','#f4f4f4','#c8382c','#ffd447','#3a4a5a'],hats:[0,0,'cap',0],palm:.3,
    land:'church',tower:'clock',trash:'bin',sign:['TAPAS','BAR','CAFÉ','CHURROS'],props:[['cafe',14],['cart',6,'#ff9f40'],['mail',3,'#ffd447'],['fount',3]]}],
  ['英國',['倫敦','曼徹斯特','利物浦','愛丁堡','伯明罕','格拉斯哥'],{side:-1,hst:'pitch',ast:'brick',wall:['#9a5a44','#8a4a3a','#b06a4a','#d8d0c0','#7a5a4a'],hroof:['#3a3e48','#4a4248'],
    veh:[['car',.4],['cab',.22],['dbus',.15],['bike',.1],['truck',.08],['moto',.05]],car:['#f4f4f4','#1b2536','#8a93a8','#3a4a5a','#5a2a3a'],taxi:'#1b2536',bus:'#d82a2a',
    ppl:['#1b2536','#c8a878','#3a3a44','#5a6a8a','#8a2a3a'],hats:[0,0,'umb','umb','bowler'],land:'church',tower:'clock',trash:'bin',sign:['PUB','TEA','CHIPS','BOOKS'],props:[['phone',8],['mail',6,'#d82a2a'],['bin',8],['pbike',8]]}],
  ['荷蘭',['阿姆斯特丹','鹿特丹','海牙','烏特勒支','埃因霍溫','台夫特'],{hst:'gable',ast:'gable',wall:['#7a4a3a','#8a5a44','#5a3a2a','#c8b8a0','#3a3a44'],canal:1,
    veh:[['bike',.45],['car',.35],['tram',.08],['bus',.06],['truck',.06]],taxi:'#1b2536',bus:'#ffd447',ppl:['#ff9f40','#1b2536','#f4f4f4','#3a4a5a','#ffd447'],hats:[0,0,'cap'],
    land:'church',tower:'clock',trash:'bin',sign:['CAFÉ','KAAS','FRIET','BAR'],props:[['pbike',50],['windmill',2],['flower',10],['mail',3,'#ff9f40']]}],
  ['美國',['紐約','洛杉磯','芝加哥','舊金山','西雅圖','邁阿密','休士頓'],{ast:'brick',hst:'pitch',wall:['#8a4a3a','#9a5a44','#b0a08a','#7a6a5a','#a89c8c'],hroof:['#4a3a32','#5a5e68'],
    veh:[['car',.38],['taxi',.25],['suv',.12],['pickup',.1],['bus',.07],['truck',.08]],car:['#1b2536','#f4f4f4','#8a93a8','#ff5a6e','#3a4a5a'],taxi:'#ffc81e',bus:'#f4f4f4',
    ppl:['#1b2536','#3a4a5a','#ff5a6e','#f4f4f4','#8a6a4a','#5a6a8a'],hats:[0,0,'cap','cap','hood'],skin:['#ffd9b8','#e8b48a','#a0704a','#6a4a32'],palm:.1,
    land:'church',tower:'spire',trash:'pile',sky:3,sign:['DINER','PIZZA','DELI','BAR','DONUTS'],props:[['cart',6,'#3a8ad8'],['subway',5],['hyd',14],['mail',4,'#3a5ab0'],['news',4]],us:1}],
  ['加拿大',['多倫多','溫哥華','蒙特婁','卡加利','渥太華','魁北克市'],{gnd:['#8a92a0','#c0c8d4'],sw:'#c8d0dc',snow:1,hst:'pitch',ast:'brick',wall:['#c8b8a0','#a87a5a','#d8d0c0','#8a6a5a'],hroof:['#3a3e48','#6a3a2a'],
    veh:[['car',.35],['pickup',.25],['suv',.15],['taxi',.1],['bus',.08],['truck',.07]],taxi:'#f4f4f4',bus:'#d82a2a',ppl:['#c8382c','#1b2536','#3a4a5a','#f4f4f4','#ff9f40'],hats:['tuque','tuque',0,'cap'],
    tree:['#c8382c','#ff9f40','#2a5a3a'],land:'church',tower:'tv',trash:'bin',sign:['CAFÉ','POUTINE','DONUTS','BAR'],props:[['snowman',6],['mail',4,'#d82a2a'],['hyd',8]]}],
  ['墨西哥',['墨西哥城','瓜達拉哈拉','蒙特雷','坎昆','普埃布拉','瓦哈卡'],{ast:'color',hst:'flat',wall:['#f4a070','#3ad0c8','#f4d878','#e85a8a','#8ac850','#b06bff','#f0e8d8'],
    veh:[['car',.45],['beetle',.15],['taxi',.12],['bus',.1],['pickup',.1],['moto',.08]],taxi:'#ff5ab0',bus:'#5ee07a',ppl:['#ff5a6e','#ffd447','#f4f4f4','#3ad0ff','#5ee07a'],hats:[0,'sombrero','cap',0],skin:['#c89468','#e8b48a','#a0704a'],
    palm:.35,land:'church',tower:'needle',trash:'bin',sign:['TACOS','TIENDA','CAFÉ','PAN'],props:[['cart',12,'#ff5a6e'],['stall',10],['flower',6]]}],
  ['巴西',['里約','聖保羅','巴西利亞','薩爾瓦多','福塔雷薩','累西腓'],{ast:'color',hst:'flat',wall:['#f4d878','#3ad0c8','#f4a070','#e8e0d0','#8ac850','#5a8ad8'],
    veh:[['car',.45],['moto',.2],['bus',.12],['taxi',.13],['truck',.1]],taxi:'#ffd447',bus:'#5ee07a',ppl:['#ffd447','#5ee07a','#f4f4f4','#3ad0ff','#ff5a6e'],hats:[0,0,'cap',0],skin:['#c89468','#a0704a','#6a4a32','#e8b48a'],
    palm:.6,land:'church',tower:'needle',trash:'bin',sign:['BAR','AÇAÍ','PADARIA','LOJA'],props:[['cart',8,'#5ee07a'],['stall',8],['pmoto',14]]}],
  ['澳洲',['雪梨','墨爾本','布里斯本','伯斯','阿得雷德','坎培拉'],{side:-1,hst:'pitch',ast:'brick',hroof:['#b05a3a','#8a4a3a','#5a6070'],wall:['#e8dcc4','#c8b8a0','#d8c8b0','#f0e8d8'],
    veh:[['car',.45],['pickup',.15],['suv',.15],['taxi',.1],['bus',.08],['bike',.07]],taxi:'#f4f4f4',bus:'#3ad070',ppl:['#ffd447','#3ad0ff','#f4f4f4','#5ee07a','#ff9f40'],hats:[0,'cap','cowboy',0],
    tree:['#6a8a5a','#5a7a4a'],palm:.15,land:'church',tower:'needle',trash:'bin',sign:['CAFE','PUB','BAKERY','SURF'],props:[['kangaroo',5],['mail',4,'#d82a2a'],['bin',8],['cafe',8]]}],
  ['肯亞',['奈洛比','蒙巴薩','基蘇木','納庫魯','埃爾多雷特','馬林迪'],{side:-1,gnd:['#5a5444','#5a5a3a'],ast:'color',hst:'tin',wall:['#e8d8b8','#c8b8a0','#a8c8d8','#e8c890','#d8a888'],hroof:['#8a6a5a','#7a8a9a','#a05a3a'],
    veh:[['car',.35],['matatu',.3],['moto',.2],['truck',.1],['bus',.05]],ppl:['#ff5a6e','#3ad0ff','#ffd447','#5ee07a','#c8382c','#b06bff'],hats:[0,0,'cap','shayla'],robe:.15,robeC:['#c8382c','#3a6ac8','#ff9f40'],skin:['#6a4a32','#5a3a28','#8a5a3a'],
    tree:['#5a7a3a','#6a8a44'],palm:.2,land:'church',tower:'needle',trash:'heap',sign:['DUKA','HOTELI','CHAI','SHOP'],props:[['stall',16],['pmoto',14],['cart',6,'#ffd447']]}]
].map(([nm,cities,o])=>Object.assign({},HCB,o,{nm,cities}));
const HCITY=n=>{const NC=HCOUNTRY.length,C=HCOUNTRY[n%NC];return{C,city:C.cities[Math.floor(n/NC)%C.cities.length]}};
/* ---- 建築外觀（依國家風格）---- */
function hBImg(o){const st=o.st,k=o.kind,W=o.bw*2,Dp=o.bd*2,h=o.h,tp=o.tp||0;
  return spr(o.sk,W+4,Dp+h+tp+4,(x)=>{const X=2,Y=2+tp,wall=o.c,fy=Y+Dp,rr=rng(o.key*31+7),WIN=st.win;
    const rect=(a,b,c2,d,f)=>{x.fillStyle=f;x.fillRect(a,b,c2,d)};
    const txt=(s,a,b,z,f)=>{x.fillStyle=f;x.font=`bold ${z}px -apple-system,"PingFang TC",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,a,b)};
    if(k!=='tower'&&k!=='canopy'){rect(X,fy,W,h,wall);const g=x.createLinearGradient(X,0,X+W,0);g.addColorStop(0,'#ffffff22');g.addColorStop(.5,'#00000000');g.addColorStop(1,'#00000044');rect(X,fy,W,h,g)}
    const win=(a,b,w,hh,lit)=>rect(a,b,w,hh,lit?pick(rr,WIN):'#2a3550');
    const grid=(cw0,rh,arch,bars)=>{const cols=Math.max(1,Math.round(W/cw0)),rows=Math.max(1,Math.floor((h-6)/rh)),cw=(W-4)/cols;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=X+2+j*cw+cw*.15,b=fy+3+i*rh,w=cw*.7,hh=rh*.55;win(a,b,w,hh,rr()<.55);if(arch){x.fillStyle=wall;x.fillRect(a,b,w*.18,hh*.25);x.fillRect(a+w*.82,b,w*.18,hh*.25)}if(bars){x.strokeStyle='#00000066';x.lineWidth=.4;for(let q=1;q<3;q++){x.beginPath();x.moveTo(a+w*q/3,b);x.lineTo(a+w*q/3,b+hh);x.stroke()}}}return{rows,cols,cw}};
    const glass=()=>{rect(X,fy,W,h,shade(wall,-.15));const cols=Math.max(3,Math.round(W/4)),rows=Math.floor(h/5);for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)if(rr()<.5)rect(X+1+j*(W-2)/cols,fy+1+i*5,(W-2)/cols-1,3.5,rr()<.6?pick(rr,WIN):'#9fd3ff55');x.fillStyle='#ffffff18';x.fillRect(X,fy,W*.35,h)};
    const door=c=>rect(X+W/2-2.5,fy+h-6,5,6,c||'#3a2a1a');
    if(k==='sky'||(k==='office'&&st.ast!=='panel'))glass();
    else if(k==='apt'||k==='office'){const a=st.ast;
      if(a==='balc'||a==='tower'){const g2=grid(8,8,0,a==='balc');for(let i=1;i<=g2.rows;i++){rect(X,fy+i*8-1.5,W,1.2,shade(wall,.25));if(a==='balc')for(let j=0;j<g2.cols;j++)if(rr()<.35)rect(X+3+j*g2.cw,fy+i*8-4.5,2.4,2.2,'#d8dce4')}if(a==='tower')txt(String(101+o.key%900),X+W/2,fy+4,5,'#3a4a6a')}
      else if(a==='panel'){const g2=grid(6,6);x.strokeStyle='#00000033';x.lineWidth=.5;for(let i=0;i<=g2.rows;i++){x.beginPath();x.moveTo(X,fy+i*6+1);x.lineTo(X+W,fy+i*6+1);x.stroke()}}
      else if(a==='haus'){grid(7,9);for(let i=1;i*9<h-4;i++)rect(X+1,fy+i*9-2.5,W-2,.9,'#1b1f2a');rect(X,fy,W,3,shade(st.roof[0],-.1))}
      else if(a==='arch')grid(7,9,1);
      else if(a==='gable'){grid(6,8);door()}
      else if(a==='tube'){grid(W/2,8);for(let i=1;i*8<h;i++){rect(X,fy+i*8-1.2,W,1.2,'#f4f4f4aa');if(rr()<.5){x.fillStyle='#4fa85a';x.beginPath();x.arc(X+3+rr()*(W-6),fy+i*8-2,1.4,0,7);x.fill()}}}
      else{grid(7,9);door()}}
    else if(k==='shop'||k==='rest'||k==='mart'){grid(7,8);rect(X+1,fy+h-7,W-2,7,'#bfe3ffaa');door('#2a3550');
      if(k==='mart'){rect(X,fy+h-10,W,1.6,st.mart[0]);rect(X,fy+h-8.4,W,1.6,st.mart[1]);rect(X,fy+h-6.8,W,1,'#ff5a3a')}
      else if(st.shop==='sign'&&k!=='rest'){const n2=Math.max(1,Math.round(W/9));for(let q=0;q<n2;q++){const sx=X+2+q*(W-4)/n2,cc=pick(rr,['#ff5a6e','#ffd447','#3ad0ff','#5ee07a','#f4f4f4','#ff9f40']);rect(sx,fy+1,4.4,Math.min(h-9,14),cc);const t=[...pick(rr,st.sign)];for(let i=0;i<Math.min(3,t.length);i++)txt(t[i],sx+2.2,fy+3+i*4,3.6,'#1b1f2a')}}
      else{const aw=o.aw||'#c8382c';for(let q=0;q*3<W;q++)rect(X+q*3,fy+h-11,3,3.5,q%2?aw:'#f4f4f4');rect(X+2,fy+1.5,W-4,4,'#1b1f2a');txt(pick(rr,st.sign),X+W/2,fy+3.5,3.2,'#ffe7a3')}}
    else if(k==='house'){const hs=st.hst;if(hs==='timber'){x.strokeStyle='#5a3a22';x.lineWidth=1;x.strokeRect(X+.5,fy+.5,W-1,h-1);x.beginPath();x.moveTo(X,fy);x.lineTo(X+W/2,fy+h);x.lineTo(X+W,fy);x.stroke()}
      if(hs==='tube')grid(W/2,7);else{win(X+2,fy+2,W*.28,h*.4,rr()<.6);win(X+W-2-W*.28,fy+2,W*.28,h*.4,rr()<.6)}door()}
    else if(k==='factory'){grid(10,10);rect(X+W*.55,fy+h-9,W*.3,9,'#8a93a8');for(let q=0;q<4;q++)rect(X+W*.55,fy+h-9+q*2.2,W*.3,.5,'#5a6070')}
    else if(k==='school'){grid(7,8);rect(X+W/2-4,fy+1,8,8,'#f4f4f4');x.strokeStyle='#1b1f2a';x.lineWidth=.6;x.beginPath();x.arc(X+W/2,fy+5,3,0,7);x.moveTo(X+W/2,fy+5);x.lineTo(X+W/2,fy+3);x.moveTo(X+W/2,fy+5);x.lineTo(X+W/2+1.6,fy+5);x.stroke();door('#5a3a22')}
    else if(k==='hosp'){grid(7,8);rect(X+W/2-5,fy+h-8,10,8,'#bfe3ff');rect(X+W/2-6,fy+1,12,6,'#f4f4f4');x.fillStyle='#e02a2a';if(st.cross!=='C'){x.fillRect(X+W/2-1,fy+1.6,2,4.8);x.fillRect(X+W/2-2.4,fy+3,4.8,2)}else{x.beginPath();x.arc(X+W/2,fy+4,2.2,0,7);x.fill();x.fillStyle='#f4f4f4';x.beginPath();x.arc(X+W/2+1,fy+3.6,1.9,0,7);x.fill()}}
    else if(k==='police'){grid(7,8);rect(X,fy+2,W,4,'#2a4ab0');txt(st.pol,X+W/2,fy+4,3.2,'#fff');door('#1b2536')}
    else if(k==='fire'){grid(8,8);for(let q=0;q<2;q++){rect(X+3+q*(W/2),fy+h-11,W/2-6,11,'#f4f4f4');for(let i=0;i<5;i++)rect(X+3+q*(W/2),fy+h-11+i*2.2,W/2-6,.5,'#c0c6d0')}}
    else if(k==='canopy'){rect(X+2,fy,2,h,'#c0c6d0');rect(X+W-4,fy,2,h,'#c0c6d0');rect(X,fy,W,3,o.rc)}
    else if(k==='temple'){rect(X,fy,W,h,'#c8382c');for(let q=0;q<3;q++)rect(X+W*(.2+q*.25)-2,fy+h-8,4,8,'#5a2a1a');rect(X,fy,W,2,'#ffd447')}
    else if(k==='shrine'){rect(X,fy,W,h,'#a8642c');rect(X+W*.3,fy+h-8,W*.4,8,'#3a2a1a')}
    else if(k==='church'){grid(8,12,1);rect(X+W/2-3,fy+h-9,6,9,'#5a3a22');x.fillStyle='#bfe3ff';x.beginPath();x.arc(X+W/2,fy+5,3,0,7);x.fill()}
    else if(k==='mosque'||k==='hindu'||k==='wat'||k==='onion'){grid(8,10,1);rect(X+W/2-3,fy+h-9,6,9,'#3a2a1a')}
    else if(k!=='tower'){grid(7,8);door()}
    /* 屋頂 */
    const ry=Y,rc=o.rc;
    if(k==='tower'){}
    else if(k==='canopy'){rect(X,ry,W,Dp,rc);rect(X,ry+Dp-2,W,2,'#f4f4f4')}
    else if(k==='house'&&['pitch','tile','timber','mansard','gable'].includes(st.hst)){rect(X,ry,W,Dp/2,shade(rc,.15));rect(X,ry+Dp/2,W,Dp/2,shade(rc,-.12));if(st.hst==='tile'){x.fillStyle='#00000022';for(let q=1;q*2.5<Dp;q++)x.fillRect(X,ry+q*2.5,W,.6)}if(st.hst==='mansard'){rect(X+2,ry+Dp*.25,2,2,'#ffe7a3');rect(X+W-4,ry+Dp*.25,2,2,'#ffe7a3')}rect(X,ry+Dp/2-.6,W,1.2,shade(rc,-.35));
      if(st.hst==='gable'){x.fillStyle=wall;x.beginPath();x.moveTo(X,fy);for(let q=0;q<3;q++){x.lineTo(X+q*W/6,fy-q*3);x.lineTo(X+(q+1)*W/6,fy-q*3)}for(let q=2;q>=0;q--){x.lineTo(X+W-(q+1)*W/6,fy-q*3);x.lineTo(X+W-q*W/6,fy-q*3)}x.lineTo(X+W,fy);x.fill()}
      if(st.snow){x.fillStyle='#f4f8ffcc';x.fillRect(X,ry,W,Dp*.55)}if(o.chim)rect(X+W*.7,ry+1,3,3,'#7a4a3a')}
    else if(k==='house'&&st.hst==='tin'){rect(X,ry,W,Dp,rc);x.fillStyle='#ffffff22';for(let q=0;q*2<W;q++)x.fillRect(X+q*2,ry,.7,Dp)}
    else if(k==='temple'){rect(X,ry,W,Dp,'#e8a03a');rect(X,ry+Dp/2-1,W,2,'#ffd447');x.fillStyle='#3aa86a';x.fillRect(X-1,ry,3,3);x.fillRect(X+W-2,ry,3,3);x.fillStyle='#ffd447';x.beginPath();x.arc(X+W/2,ry+Dp/2,2.4,0,7);x.fill()}
    else if(k==='shrine'){rect(X,ry,W,Dp,'#3a3e48');rect(X,ry+Dp/2-.6,W,1.2,'#ffd447')}
    else if(k==='wat'){for(let q=0;q<3;q++)rect(X+q*2,ry+q*2,W-q*4,Dp-q*4,q%2?'#3aa86a':'#e8603a');x.fillStyle='#ffd447';x.beginPath();x.moveTo(X+W/2,ry-tp+2);x.lineTo(X+W/2+3,ry+Dp/2);x.lineTo(X+W/2-3,ry+Dp/2);x.fill()}
    else{rect(X,ry,W,Dp,k==='sky'?shade(wall,.15):rc||shade(wall,.18));x.strokeStyle=shade(wall,-.2);x.lineWidth=1.2;x.strokeRect(X+.6,ry+.6,W-1.2,Dp-1.2);
      if(st.snow&&k!=='sky'){x.fillStyle='#f4f8ffbb';x.fillRect(X+1.5,ry+1.5,W-3,Dp-3)}
      if(k==='sky'){x.strokeStyle='#ffd447';x.lineWidth=1.2;x.beginPath();x.arc(X+W/2,ry+Dp/2,Math.min(W,Dp)*.25,0,7);x.stroke();txt('H',X+W/2,ry+Dp/2+.5,Math.min(W,Dp)*.28,'#ffd447')}
      else if(k==='hosp'){x.fillStyle='#e02a2a';x.fillRect(X+W/2-1.5,ry+Dp/2-5,3,10);x.fillRect(X+W/2-5,ry+Dp/2-1.5,10,3)}
      else if(k==='factory'){x.fillStyle='#00000033';for(let q=0;q*5<W;q++)x.fillRect(X+q*5,ry,2.5,Dp);rect(X+W-6,ry-2,4,6,'#6a7080')}
      else if(k==='mall'){rect(X+W*.3,ry+Dp*.3,W*.4,Dp*.4,'#9fd3ff88')}
      else if(['apt','office','shop','mart','rest','house'].includes(k)){
        if(st.tw&&k!=='house'&&rr()<.7){rect(X+1.5,ry+1.5,W*.55,Dp*.6,'#3f7ac0');x.fillStyle='#ffffff33';for(let q=0;q*2<W*.55;q++)x.fillRect(X+1.5+q*2,ry+1.5,.6,Dp*.6)}
        if(rr()<.6){x.fillStyle=st.us?'#8a5a32':st.ast==='color'?'#1b1f2a':'#c8d0dc';x.beginPath();x.arc(X+W-5,ry+5,2.6,0,7);x.fill()}
        for(let q=0;q<Math.floor(W/8);q++)if(rr()<.5)rect(X+3+q*7,ry+Dp-5,3,2.4,'#a8b0bc');
        if(k==='house'&&st.hst==='dome'){x.fillStyle='#f4f4f4';x.beginPath();x.arc(X+W/2,ry+Dp/2,Math.min(W,Dp)*.25,0,7);x.fill()}}
      if(k==='church'){rect(X+W/2-3,ry-tp+6,6,tp+Dp/2-4,shade(wall,-.1));x.fillStyle='#5a6070';x.beginPath();x.moveTo(X+W/2,ry-tp+1);x.lineTo(X+W/2+3.5,ry-tp+8);x.lineTo(X+W/2-3.5,ry-tp+8);x.fill()}
      if(k==='mosque'){x.fillStyle=st.desert?'#e8c860':'#4a8ab0';x.beginPath();x.arc(X+W/2,ry+Dp/2,Math.min(W,Dp)*.32,0,7);x.fill();for(const sx of[X+2,X+W-4]){rect(sx,ry-tp+4,2.4,tp+Dp*.6,'#f4f0e8');x.fillStyle='#e8c860';x.beginPath();x.moveTo(sx+1.2,ry-tp);x.lineTo(sx+2.6,ry-tp+4);x.lineTo(sx-.2,ry-tp+4);x.fill()}}
      if(k==='onion'){for(const [dx,cc,r2] of[[0,'#e8c860',5],[-W*.3,'#3aa86a',3.4],[W*.3,'#c8382c',3.4]]){const cy=ry+Dp/2-tp*.4;rect(X+W/2+dx-r2*.6,cy,r2*1.2,tp*.4+Dp*.3,'#f0e8d8');x.fillStyle=cc;x.beginPath();x.ellipse(X+W/2+dx,cy,r2,r2*1.2,0,0,7);x.fill();x.beginPath();x.moveTo(X+W/2+dx,cy-r2*2.2);x.lineTo(X+W/2+dx+r2*.6,cy-r2*.6);x.lineTo(X+W/2+dx-r2*.6,cy-r2*.6);x.fill()}}
      if(k==='hindu'){x.fillStyle='#e89a5a';x.beginPath();x.moveTo(X+W/2,ry-tp+2);x.lineTo(X+W*.8,ry+Dp*.7);x.lineTo(X+W*.2,ry+Dp*.7);x.fill();x.fillStyle='#00000022';for(let q=0;q<6;q++)x.fillRect(X+W*.25,ry-tp+6+q*(tp+Dp*.6)/7,W*.5,.8)}}
    /* 地標塔 */
    if(k==='tower'){const bx=X+W/2,by=fy+h,top=2,tv=o.tw;rect(X,by-Dp,W,Dp,'#6a7080');
      if(tv==='lattice'){x.strokeStyle=st.jp?'#e8503a':'#8a6a4a';x.lineWidth=1.4;x.beginPath();x.moveTo(X,by);x.quadraticCurveTo(bx-2,by-h*.5,bx-1,top);x.moveTo(X+W,by);x.quadraticCurveTo(bx+2,by-h*.5,bx+1,top);x.stroke();x.lineWidth=.5;for(let q=1;q<14;q++){const yy=by-q*(by-top)/14,ww=W/2*(1-Math.pow(q/14,.6));x.beginPath();x.moveTo(bx-ww,yy);x.lineTo(bx+ww,yy-(by-top)/14);x.moveTo(bx+ww,yy);x.lineTo(bx-ww,yy-(by-top)/14);x.stroke()}rect(bx-W*.3,by-h*.32,W*.6,2,x.strokeStyle)}
      else if(tv==='tv'){rect(bx-2,top+6,4,by-top-6,'#c8ccd4');x.fillStyle='#c8ccd4';x.beginPath();x.moveTo(X+2,by);x.lineTo(bx-2,by-h*.3);x.lineTo(bx+2,by-h*.3);x.lineTo(X+W-2,by);x.fill();x.fillStyle='#d8dce4';x.beginPath();x.arc(bx,top+h*.22,6,0,7);x.fill();rect(bx-6,top+h*.22-1,12,2,'#9fd3ff');rect(bx-.6,top,1.2,10,'#e03a3a')}
      else if(tv==='clock'){rect(bx-7,top+16,14,by-top-16,'#c8b088');x.fillStyle='#5a6070';x.beginPath();x.moveTo(bx,top);x.lineTo(bx+8,top+18);x.lineTo(bx-8,top+18);x.fill();x.fillStyle='#fff8e0';x.beginPath();x.arc(bx,top+26,4.4,0,7);x.fill();x.strokeStyle='#1b1f2a';x.lineWidth=.6;x.beginPath();x.moveTo(bx,top+26);x.lineTo(bx,top+23);x.moveTo(bx,top+26);x.lineTo(bx+2,top+26);x.stroke();for(let q=0;q<8;q++)rect(bx-4,top+36+q*12,8,4,'#ffe7a3')}
      else if(tv==='pagoda'){const seg=8,sh=(by-top-10)/seg;for(let q=0;q<seg;q++){const yy=by-(q+1)*sh,ww=W/2*(1-q*.05);x.fillStyle='#5a9ab0';x.beginPath();x.moveTo(bx-ww,yy+sh);x.lineTo(bx-ww*.8,yy);x.lineTo(bx+ww*.8,yy);x.lineTo(bx+ww,yy+sh);x.fill();rect(bx-ww*.8,yy+sh-2,ww*1.6,1,'#bfe3ff')}rect(bx-1,top,2,12,'#c8d0dc')}
      else if(tv==='spire'){x.fillStyle='#b0b8c4';for(let q=0;q<4;q++){const ww=W/2*(1-q*.2),y0=by-(by-top-20)*q/4,y1=by-(by-top-20)*(q+1)/4;x.fillRect(bx-ww,y1,ww*2,y0-y1)}x.fillStyle='#d8dce4';x.beginPath();x.moveTo(bx,top);x.lineTo(bx+4,top+22);x.lineTo(bx-4,top+22);x.fill();for(let q=0;q<20;q++)rect(bx-W*.3+rr()*W*.5,top+30+rr()*(by-top-40),1.6,2,pick(rr,WIN))}
      else{x.fillStyle='#8fa4c8';x.beginPath();x.moveTo(bx-W/2,by);x.lineTo(bx-2,top+10);x.lineTo(bx+2,top+10);x.lineTo(bx+W/2,by);x.fill();x.fillStyle='#bfe3ff55';x.beginPath();x.moveTo(bx-W/2+3,by);x.lineTo(bx-1,top+12);x.lineTo(bx,by);x.fill();rect(bx-.6,top,1.2,12,'#d8dce4');for(let q=0;q<30;q++)rect(bx-W*.3+rr()*W*.6*(1-q/30),by-q*(by-top)/32,1.4,1.4,pick(rr,WIN))}}
  })}
/* ---- 交通工具（俯視，車頭朝右）---- */
function hVImg(vk,c,rid){return spr('hv'+vk+c+(rid||''),26,14,(x)=>{const R=(a,b,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
  if(vk==='moto'||vk==='bike'){x.fillStyle='#1b1f2a';x.fillRect(5,6,16,2);R(9,4.5,8,5,2,vk==='bike'?'#8a93a8':c);x.fillStyle=rid||'#3a4a5a';x.beginPath();x.arc(12,7,2.6,0,7);x.fill();x.fillStyle=vk==='moto'?'#f4f4f4':'#ffd9b8';x.beginPath();x.arc(13.4,7,1.6,0,7);x.fill();return}
  if(vk==='tuk'||vk==='rick'||vk==='bajaj'){const cc=vk==='rick'?'#ffd447':vk==='bajaj'?'#3a8ad8':c;R(4,3,14,8,3,'#1b1f2a');R(5,3.4,12,7.2,2.5,vk==='rick'?'#3a8a3a':cc);R(14,4,6,6,2,cc);x.fillStyle='#bfe3ff';x.fillRect(17,4.6,1.4,4.8);return}
  const L={bus:24,dbus:24,tram:25,gtruck:21,truck:21,firetr:23,matatu:20,dolmus:19,amb:20,pickup:20,suv:19,kei:15,beetle:17,cart:14}[vk]||19,Wd=vk==='kei'?8:10,y0=(14-Wd)/2,x0=(26-L)/2;
  x.fillStyle='#0006';x.fillRect(x0+2,y0-.6,4,1.6);x.fillRect(x0+L-7,y0-.6,4,1.6);x.fillRect(x0+2,y0+Wd-1,4,1.6);x.fillRect(x0+L-7,y0+Wd-1,4,1.6);
  if(vk==='cart'){R(x0,y0,L-4,Wd,1,'#8a5a32');R(x0+L-5,y0+2,5,Wd-4,1,'#6a4a2a');x.fillStyle='#a8886a';x.fillRect(x0+2,y0+1,L-8,Wd-2);return}
  const body=vk==='police'||vk==='amb'?'#f4f4f4':vk==='firetr'?'#e03a3a':vk==='gtruck'?'#ffd447':c;
  R(x0,y0,L,Wd,vk==='beetle'?4.5:2.6,body);
  if(['bus','dbus','tram','matatu','dolmus'].includes(vk)){x.fillStyle=vk==='dbus'?'#b01a1a':shade(body,.25);x.fillRect(x0+1.5,y0+1.5,L-3,Wd-3);x.fillStyle='#1b2536';for(let q=0;q<5;q++)x.fillRect(x0+2.5+q*(L-5)/5,y0+.5,(L-5)/5-1,1);if(vk==='matatu'){x.fillStyle='#ffd447';x.fillRect(x0+2,y0+3,L-4,1.2);x.fillStyle='#5ee07a';x.fillRect(x0+2,y0+5.5,L-4,1.2)}}
  else if(['truck','gtruck','firetr','pickup'].includes(vk)){x.fillStyle=vk==='pickup'?shade(body,-.25):'#c8ccd4';x.fillRect(x0+1,y0+1,L-8,Wd-2);if(vk==='firetr'){x.fillStyle='#8a93a8';x.fillRect(x0+2,y0+Wd/2-1,L-9,2)}R(x0+L-7,y0+1,6,Wd-2,1.5,'#1b2536');if(vk==='gtruck'){x.fillStyle='#3aa86a';x.fillRect(x0+2,y0+2,L-10,Wd-4)}}
  else{R(x0+L*.52,y0+1.2,L*.28,Wd-2.4,1.5,'#1b2536');x.fillRect(x0+L*.16,y0+1.4,L*.18,Wd-2.8);x.fillStyle='#ffffff55';x.fillRect(x0+L*.56,y0+1.6,1.6,Wd-3.2);
    if(vk==='taxi'||vk==='cab'){x.fillStyle=vk==='cab'?'#ffd447':'#fff6b0';x.fillRect(x0+L*.38,y0+Wd/2-1.6,3,3.2)}
    if(vk==='police'){x.fillStyle='#3a6ad8';x.fillRect(x0+L*.4,y0+1,2,Wd/2-1);x.fillStyle='#e03a3a';x.fillRect(x0+L*.4,y0+Wd/2,2,Wd/2-1)}
    if(vk==='amb'){x.fillStyle='#e03a3a';x.fillRect(x0+4,y0+Wd/2-.8,8,1.6);x.fillRect(x0+7.2,y0+1.5,1.6,Wd-3)}}
  x.fillStyle='#fff6b0';x.fillRect(x0+L-1,y0+1,1,2);x.fillRect(x0+L-1,y0+Wd-3,1,2);x.fillStyle='#ff4040';x.fillRect(x0,y0+1,1,1.6);x.fillRect(x0,y0+Wd-2.6,1,1.6)})}
/* 每種交通工具的車身長度（外接半徑，判斷能不能掉進洞用） */
const HVLEN={bus:12,dbus:12,tram:12.5,gtruck:10.5,truck:10.5,firetr:11.5,matatu:10,dolmus:9.5,amb:10,pickup:10,suv:9.5,kei:7.5,beetle:8.5,cart:7,moto:4.5,bike:4.5,tuk:5,rick:5,bajaj:5};
/* ---- 地圖產生 ---- */
function hCity(r,n,WW,WH,add){
  const {C:T,city}=HCITY(n),CS=8,GW=Math.ceil(WW/CS),GH=Math.ceil(WH/CS),G=new Int16Array(GW*GH),RIV=900,BLD=1000;
  const R=[],J=[],DEC=[],RIVS=[];
  const gv=(x,y)=>{const i=Math.floor(x/CS),j=Math.floor(y/CS);return i<0||j<0||i>=GW||j>=GH?-1:G[j*GW+i]};
  const stamp=(x,y,rad,v,over)=>{for(let j=Math.floor((y-rad)/CS);j<=Math.floor((y+rad)/CS);j++)for(let i=Math.floor((x-rad)/CS);i<=Math.floor((x+rad)/CS);i++){if(i<0||j<0||i>=GW||j>=GH)continue;if(hyp((i+.5)*CS-x,(j+.5)*CS-y)<=rad+1){const k=j*GW+i;if(over||!G[k])G[k]=v}}};
  const rfree=(x0,y0,x1,y1)=>{if(x0<6||y0<6||x1>WW-6||y1>WH-6)return false;for(let j=Math.ceil(y0/CS-.5);j<=Math.floor(y1/CS-.5);j++)for(let i=Math.ceil(x0/CS-.5);i<=Math.floor(x1/CS-.5);i++)if(G[j*GW+i])return false;return true};
  const rmark=(x0,y0,x1,y1,v)=>{for(let j=Math.max(0,Math.ceil(y0/CS-.5));j<=Math.min(GH-1,Math.floor(y1/CS-.5));j++)for(let i=Math.max(0,Math.ceil(x0/CS-.5));i<=Math.min(GW-1,Math.floor(x1/CS-.5));i++)G[j*GW+i]=v};
  const mk=(p,w,lv,keep)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const o={p,L,len:L[L.length-1],w,lv,id:R.length,j0:null,j1:null,jx:[]};if(!keep)R.push(o);return o};
  const at=(rd,u)=>{u=clamp(u,0,rd.len);let i=1;while(i<rd.p.length-1&&rd.L[i]<u)i++;const a=rd.p[i-1],b=rd.p[i],sl=rd.L[i]-rd.L[i-1]||1,f=(u-rd.L[i-1])/sl;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]};
  const nearU=(rd,x,y)=>{let bu=0,bd=1e9;for(let i=1;i<rd.p.length;i++){const a=rd.p[i-1],b=rd.p[i],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,f=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1),d=hyp(a[0]+dx*f-x,a[1]+dy*f-y);if(d<bd){bd=d;bu=rd.L[i-1]+f*Math.sqrt(l2)}}return bu};
  const wav=(x0,y0,x1,y1,amp)=>{const d=hyp(x1-x0,y1-y0),N=Math.ceil(d/34),nx=-(y1-y0)/d,ny=(x1-x0)/d,ph=r()*6,fq=.18+r()*.22,p=[];for(let i=0;i<=N;i++){const o=amp*Math.sin(ph+i*fq)+amp*.4*Math.sin(ph*2.3+i*fq*2.7);p.push([x0+(x1-x0)*i/N+nx*o,y0+(y1-y0)*i/N+ny*o])}return p};
  const stampRoad=(rd,v,over)=>{for(let i=1;i<rd.p.length;i++){const a=rd.p[i-1],b=rd.p[i],l=hyp(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=l;t+=4)stamp(a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l,rd.w/2+6,v,over)}};
  /* 河流（荷蘭多運河） */
  const RW=T.canal?30:T.desert?36:44;const addRiver=(p,w)=>{RIVS.push({p,w,rd:mk(p,w,9,1)});for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=hyp(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=l;t+=5)stamp(a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l,w/2+4,RIV,1)}};
  {const ry=WH*(.42+r()*.16);addRiver(wav(-60,ry,WW+60,ry+(r()-.5)*160,T.canal?20:46),RW);if(T.canal){addRiver(wav(-60,WH*.28,WW+60,WH*.28+(r()-.5)*60,14),26);addRiver(wav(-60,WH*.72,WW+60,WH*.72+(r()-.5)*60,14),26)}}
  const inRiver=(x,y)=>gv(x,y)===RIV;
  /* 幹道：兩直兩橫一斜，都是彎的 */
  const vx1=WW*(.2+r()*.12),vx2=WW*(.62+r()*.14),hy1=WH*(.08+r()*.06),hy2=WH*(.84+r()*.06);
  const art=[mk(wav(vx1,-40,vx1+(r()-.5)*120,WH+40,26),30,0),mk(wav(vx2,-40,vx2+(r()-.5)*120,WH+40,26),30,0),mk(wav(-40,hy1,WW+40,hy1+(r()-.5)*60,18),28,0),mk(wav(-40,hy2,WW+40,hy2+(r()-.5)*60,18),28,0)];
  {const d=r()<.5;art.push(mk(wav(d?-40:WW+40,WH*(.2+r()*.1),d?WW+40:-40,WH*(.7+r()*.1),18),24,0))}
  art.forEach(a=>stampRoad(a,a.id+1,1));
  for(let a=0;a<art.length;a++)for(let b=a+1;b<art.length;b++){const A=art[a],B=art[b];
    for(let i=1;i<A.p.length;i++)for(let k=1;k<B.p.length;k++){const p=A.p[i-1],q=A.p[i],s=B.p[k-1],t=B.p[k],d=(q[0]-p[0])*(t[1]-s[1])-(q[1]-p[1])*(t[0]-s[0]);if(!d)continue;
      const u=((s[0]-p[0])*(t[1]-s[1])-(s[1]-p[1])*(t[0]-s[0]))/d,v=((s[0]-p[0])*(q[1]-p[1])-(s[1]-p[1])*(q[0]-p[0]))/d;
      if(u>=0&&u<=1&&v>=0&&v<=1){const x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;if(x<10||y<10||x>WW-10||y>WH-10)continue;const ua=A.L[i-1]+u*(A.L[i]-A.L[i-1]),ub=B.L[k-1]+v*(B.L[k]-B.L[k-1]);
        J.push({x,y,big:1,rs:[[A,ua,B.w],[B,ub,A.w]]});A.jx.push({u:ua,rd:B,bu:ub});B.jx.push({u:ub,rd:A,bu:ua})}}}
  /* 支線與巷弄：從道路長出、會彎、撞到別條路就接成路口，巷子常是死巷 */
  const grow=(host,lv,maxL)=>{const u=50+r()*(host.len-100);if(u<50)return;const [x,y,a]=at(host,u);
    if(J.some(j=>hyp(j.x-x,j.y-y)<(lv===2?40:70))||inRiver(x,y))return;
    const sd=r()<.5?1:-1;let h=a+sd*Math.PI/2+(r()-.5)*.6;const w=lv===1?18:11,st=lv===1?20:14;
    let px=x+Math.cos(h)*(host.w/2+2),py=y+Math.sin(h)*(host.w/2+2);const p=[[x,y],[px,py]];let len=0,end=null;
    while(len<maxL){h+=(r()-.5)*(lv===1?.26:.5);const nx=px+Math.cos(h)*st,ny=py+Math.sin(h)*st;
      if(nx<-20||ny<-20||nx>WW+20||ny>WH+20){if(lv===1){p.push([nx,ny]);end='edge'}break}
      const v=gv(nx,ny),v2=gv(nx+Math.cos(h)*w*.6,ny+Math.sin(h)*w*.6);
      if(v===RIV||v2===RIV||v>=BLD)break;
      const hv=v>0&&v<RIV?v:v2>0&&v2<RIV?v2:0;
      if(hv&&!(hv===host.id+1&&len<70)){const o=R[hv-1],uu=nearU(o,nx,ny),q=at(o,uu);p.push([q[0],q[1]]);end={rd:o,u:uu};break}
      p.push([nx,ny]);px=nx;py=ny;len+=st}
    if(p.length<(lv===1?6:4))return;
    const rd=mk(p,w,lv);rd.j0={rd:host,u};host.jx.push({u,rd,bu:0});J.push({x,y,rs:[[rd,0,host.w]],lv});
    if(end&&end.rd){rd.j1=end;end.rd.jx.push({u:end.u,rd,bu:rd.len});J.push({x:p[p.length-1][0],y:p[p.length-1][1],rs:[[rd,rd.len,end.rd.w]],lv})}
    stampRoad(rd,rd.id+1,0);return rd};
  for(let k=0;k<70&&R.filter(o=>o.lv===1).length<15;k++)grow(r()<.6?pick(r,art):pick(r,R),1,180+r()*360);
  for(let k=0;k<90&&R.filter(o=>o.lv===2).length<24;k++)grow(pick(r,R.filter(o=>o.lv<2)),2,50+r()*130);
  /* 分區：市中心、住商混合、郊區 */
  const CC=[WW*(.38+r()*.24),WH*(.3+r()*.4)],zone=(x,y)=>{const d=hyp(x-CC[0],y-CC[1]);return d<280?0:d<500?1:2};
  const pr=(a,b)=>a+r()*(b-a),wc=()=>pick(r,T.wall);
  const front=(rd,u,sd,hw,hd,gap)=>{const [x,y,a]=at(rd,u);const nx=-Math.sin(a)*sd,ny=Math.cos(a)*sd,ext=Math.abs(nx)*hw+Math.abs(ny)*hd,d=rd.w/2+7+gap+ext;return[x+nx*d,y+ny*d,nx,ny,a]};
  let key=0,nSky=0;const skyMax=[2,3,5][Math.min(2,Math.floor(n/24))]+T.sky,B=[];
  const place=(o,lot,deco)=>{const hw=o.bw+(lot||0),hd=o.bd+(lot||0);
    for(let t=0;t<50;t++){const rd=pick(r,R),u=pr(10,rd.len-10),sd=r()<.5?1:-1,[cx,cy,nx,ny]=front(rd,u,sd,hw,hd,1);
      if(o.zone!=null&&zone(cx,cy)!==o.zone&&t<35)continue;
      if(!rfree(cx-hw-2,cy-hd-2,cx+hw+2,cy+hd+2))continue;
      rmark(cx-hw,cy-hd,cx+hw,cy+hd,BLD);o.x=cx;o.y=cy;if(deco)deco(o,cx,cy,hw,hd,nx,ny);return o}return null};
  const bld=(kind,bw,bd,h,ext)=>Object.assign({t:'b',kind,key:key++,st:T,bw,bd,h,c:wc(),rc:pick(r,T.roof)},ext||{});
  const addB=o=>{if(!o)return;delete o.zone;B.push(o);add(o);return o};
  const ppl=()=>{const rb=r()<T.robe;let hat=pick(r,T.hats);if(rb&&T.desert)hat=r()<.5?'ghutra':'shayla';return{c:rb?pick(r,T.robeC):pick(r,T.ppl),c2:pick(r,['#2a3448','#3a4a6a','#1b2536','#5a4a3a','#8a93a8']),skin:pick(r,T.skin),hat,robe:rb,s:3,flee:0,ph:r()*6}};
  /* 公共設施：學校、醫院、警局、消防隊、宗教建築、地標塔、公園、停車場、加油站、便利商店 */
  addB(place(bld('school',30,16,24,{c:T.desert?'#e8d8b8':'#d8a878'}),18,(o,x,y,hw,hd)=>{DEC.push({k:'track',x,y,w:hw*2,h:hd*2});o.y=y-hd+o.bd+2;add({t:'flag',x:x+hw-6,y:y+hd-6,s:3,c:'#ff5a6e'})}));
  addB(place(bld('hosp',26,20,58,{c:'#eef2f6'}),8,(o,x,y,hw,hd)=>{DEC.push({k:'plaza',x,y,w:hw*2,h:hd*2});add({t:'car',vk:'amb',rd:-1,x:x+hw-12,y:y+hd-5,s:7.6,ang:0,c:'#f4f4f4'})}));
  addB(place(bld('police',16,13,22,{c:'#c8d4e4'}),5,(o,x,y,hw,hd)=>{DEC.push({k:'plaza',x,y,w:hw*2,h:hd*2});add({t:'car',vk:'police',rd:-1,x:x-hw+9,y:y+hd-4,s:7.5,ang:0,c:'#f4f4f4'})}));
  addB(place(bld('fire',18,14,20,{c:'#d84a3a'}),6,(o,x,y,hw,hd)=>{DEC.push({k:'plaza',x,y,w:hw*2,h:hd*2});add({t:'car',vk:'firetr',rd:-1,x,y:y+hd-3,s:11,ang:0,c:'#e03a3a'})}));
  const LK=T.land,lsz=LK==='mosque'?24:LK==='wat'||LK==='hindu'?20:18;
  addB(place(bld(LK,lsz,lsz*.85,LK==='temple'?12:LK==='shrine'?10:18,{tp:{church:44,mosque:40,onion:30,hindu:36,wat:30}[LK]||0,c:{temple:'#c8382c',shrine:'#a8642c',church:'#c8bca8',mosque:'#f4f0e8',onion:'#f0e8d8',hindu:'#e8b88a',wat:'#f4f0e8'}[LK]}),10,(o,x,y,hw,hd)=>{DEC.push({k:LK==='temple'||LK==='wat'?'templeyd':'plaza',x,y,w:hw*2,h:hd*2});
    if(LK==='shrine')add({t:'torii',x,y:y+hd-2,s:6});if(LK==='temple'){add({t:'burner',x,y:y+hd-4,s:4});add({t:'lion',x:x-9,y:y+hd-2,s:3});add({t:'lion',x:x+9,y:y+hd-2,s:3})}}));
  addB(place(bld('tower',20,20,T.sky>3?240:170,{tw:T.tower,c:'#888',zone:0}),14,(o,x,y,hw,hd)=>DEC.push({k:'plaza',x,y,w:hw*2,h:hd*2})));
  for(let k=0;k<2;k++)place({bw:56,bd:44,zone:k?2:1},0,(o,x,y,hw,hd)=>{DEC.push({k:T.desert?'parkd':T.snow?'parks':'park',x,y,w:hw*2,h:hd*2});add({t:'fount',x,y,s:9});
    add({t:'slide',x:x+hw-18,y:y-hd+16,s:6});add({t:'swing',x:x-hw+18,y:y+hd-16,s:6});
    for(let q=0;q<14;q++){const a=r()*6.28,d=pr(24,Math.min(hw,hd)-6),px=x+Math.cos(a)*d*hw/hd,py=y+Math.sin(a)*d;add(r()<T.palm?{t:'palm',x:px,y:py,s:pr(7,9)}:{t:'tree',x:px,y:py,s:pr(7,10),c:pick(r,T.tree),snow:T.snow})}
    for(let q=0;q<4;q++)add({t:'bench',x:x+pr(-hw+10,hw-10),y:y+pr(-hd+10,hd-10),s:4});
    for(let q=0;q<7;q++)add({t:'man',x:x+pr(-hw+8,hw-8),y:y+pr(-hd+8,hd-8),...ppl()});
    if(T.snow)for(let q=0;q<2;q++)add({t:'snowman',x:x+pr(-hw+10,hw-10),y:y+pr(-hd+10,hd-10),s:4})});
  for(let k=0;k<3;k++)place({bw:36,bd:26},0,(o,x,y,hw,hd)=>{DEC.push({k:'lot',x,y,w:hw*2,h:hd*2});for(let i=0;i<5;i++)for(let j=0;j<2;j++)if(r()<.7)add({t:'car',vk:r()<.2?'suv':'car',rd:-1,x:x-hw+8+i*14.5,y:y+(j?10:-10),s:7.2,ang:Math.PI/2,c:pick(r,T.car)})});
  place({bw:26,bd:18,zone:2},0,(o,x,y,hw,hd)=>{DEC.push({k:'gas',x,y,w:hw*2,h:hd*2});add({t:'b',kind:'canopy',key:key++,st:T,bw:18,bd:10,h:10,x,y:y-2,c:'#f4f4f4',rc:pick(r,['#ff5a3a','#3a8a5a','#ffd447','#3a6ad8'])});for(let i=0;i<3;i++)add({t:'pump',x:x-12+i*12,y:y+3,s:3})});
  for(let k=0;k<(T.tw?6:4);k++)addB(place(bld('mart',12,9,13,{c:'#f4f4f4'})));
  /* 一般建築：大小差很多（小店 7 到摩天樓 36），依分區與國家風格 */
  const pickK=z=>{const q=r();if(z===0)return q<.26?'sky':q<.58?'office':q<.74?'apt':q<.88?'shop':'mall';if(z===1)return q<.36?'apt':q<.62?'shop':q<.82?'house':q<.92?'rest':'office';return q<.56?'house':q<.68?'factory':q<.78?'apt':q<.88?'shop':'farm'};
  for(let t=0;t<1800&&B.length<175;t++){const rd=pick(r,R),u=pr(8,rd.len-8),sd=r()<.5?1:-1,[x0,y0]=front(rd,u,sd,6,6,1),z=zone(x0,y0);let k=pickK(z);if(k==='sky'&&nSky>=skyMax)k='office';
    if(k==='farm'){if(!T.desert){const [cx,cy]=front(rd,u,sd,40,30,2);if(rfree(cx-42,cy-32,cx+42,cy+32)){rmark(cx-40,cy-30,cx+40,cy+30,BLD);DEC.push({k:T.snow?'fields':'field',x:cx,y:cy,w:80,h:60});add({t:'scare',x:cx,y:cy,s:4});for(let q=0;q<3;q++)add({t:'hay',x:cx+pr(-30,30),y:cy+pr(-22,22),s:4})}}continue}
    let o;const tall=T.sky>3?1.3:1;
    if(k==='sky')o=bld('sky',pr(22,36),pr(20,32),pr(100,170)*tall,{c:pick(r,['#7f8fb0','#8fa4c8','#6f7fa0','#5a8ab0','#8a9ab0','#a8b4c8'])});
    else if(k==='office')o=bld('office',pr(14,24),pr(12,20),pr(40,90));
    else if(k==='mall')o=bld('mall',pr(28,38),pr(18,26),pr(20,32),{c:pick(r,['#c8d2e2','#d8d0c0','#e8e4dc'])});
    else if(k==='apt')o=T.ast==='tube'?bld('apt',pr(5,7),pr(10,14),pr(30,48)):bld('apt',pr(11,18),pr(9,15),T.ast==='tower'?pr(50,80):pr(24,46));
    else if(k==='shop')o=bld('shop',pr(7,13),pr(6,10),pr(12,22),{aw:pick(r,['#ff5a6e','#3ad0ff','#ffd447','#5ee07a','#ff9f40','#b06bff'])});
    else if(k==='rest')o=bld('rest',pr(9,13),pr(7,10),pr(11,16),{aw:pick(r,['#c8382c','#2c7a4a','#1b2536'])});
    else if(k==='factory')o=bld('factory',pr(22,32),pr(14,22),pr(14,24),{c:pick(r,['#9aa4ae','#a8b0b8','#8a949e'])});
    else o=bld('house',T.hst==='tube'?pr(4.5,6):pr(6,11),pr(6,10),T.hst==='tube'?pr(18,30):pr(7,12),{rc:pick(r,T.hroof),chim:r()<.4});
    const lot=k==='house'?(T.hst==='tube'?1:5):k==='factory'?6:2,[cx,cy]=front(rd,u,sd,o.bw+lot,o.bd+lot,1);
    if(!rfree(cx-o.bw-lot-1,cy-o.bd-lot-1,cx+o.bw+lot+1,cy+o.bd+lot+1))continue;
    rmark(cx-o.bw-lot,cy-o.bd-lot,cx+o.bw+lot,cy+o.bd+lot,BLD);o.x=cx;o.y=cy;
    DEC.push({k:k==='house'&&lot>2?(T.desert?'sandyd':T.snow?'snowyd':'yard'):k==='factory'?'lot':'plaza',x:cx,y:cy,w:(o.bw+lot)*2,h:(o.bd+lot)*2});
    if(k==='sky')nSky++;addB(o);
    if(k==='house'&&lot>2&&!T.desert&&r()<.35)add({t:'tree',x:cx+(r()<.5?-1:1)*(o.bw+2),y:cy+o.bd+3,s:pr(5,6.5),c:pick(r,T.tree),snow:T.snow});
    if(k==='house'&&lot>2&&!T.snow&&r()<.2)add({t:'pool',x:cx,y:cy-o.bd-3,s:4});
    if(k==='rest'&&r()<.5)for(let q=0;q<2;q++)add({t:'cafe',x:cx-6+q*12,y:cy+o.bd+5,s:3.5,c:o.aw});
    if(k==='factory'){for(let q=0;q<2;q++)add({t:'crate',x:cx+pr(-o.bw,o.bw),y:cy+o.bd+3,s:4});add({t:'car',vk:'truck',rd:-1,x:cx-o.bw+10,y:cy+o.bd+4,s:10,ang:0,c:'#c0c6d0'})}}
  /* 空地：樹叢、沙漠 */
  for(let t=0;t<500;t++){const x=pr(10,WW-10),y=pr(10,WH-10);if(gv(x,y)!==0)continue;const z=zone(x,y);
    if(T.desert&&z===2){if(r()<.25)add({t:'palm',x,y,s:pr(6,8)});else if(r()<.2)add({t:'rock',x,y,s:3});continue}
    if(r()<(z===0?.25:.6)){r()<T.palm?add({t:'palm',x,y,s:pr(6,8)}):add({t:'tree',x,y,s:pr(6,9),c:pick(r,T.tree),snow:T.snow});stamp(x,y,6,BLD,0)}}
  /* 人行道上的東西：行道樹、路燈、紅綠燈、公車站 */
  const walk=(rd,u,sd,dd)=>{const [x,y,a]=at(rd,u),d=rd.w/2+(dd==null?3.5:dd);return[x-Math.sin(a)*d*sd,y+Math.cos(a)*d*sd,a]};
  const nearJ=(x,y,d)=>J.some(j=>hyp(j.x-x,j.y-y)<d);
  const okSpot=(x,y)=>{const v=gv(x,y);return v>0&&v<RIV};
  R.forEach(rd=>{if(rd.lv===2)return;const gap=rd.lv?52:40;for(let u=20;u<rd.len-10;u+=gap+r()*20)for(const sd of[-1,1]){const [x,y]=walk(rd,u,sd,5);if(okSpot(x,y)&&!nearJ(x,y,26)&&r()<.75)(r()<T.palm)?add({t:'palm',x,y,s:pr(6,7.5)}):add({t:'tree',x,y,s:pr(5.5,7),c:pick(r,T.tree),snow:T.snow})}
    for(let u=40;u<rd.len;u+=90+r()*30){const sd=(u|0)%2?1:-1,[x,y]=walk(rd,u,sd,6);if(okSpot(x,y))add({t:'lamp',x,y,s:3.2})}});
  J.forEach(j=>{if(!j.big&&j.lv===2)return;for(const [rd,u,ow] of j.rs)for(const s of j.big?[-1,1]:[1]){const uu=u<1?ow/2+10:u>rd.len-1?rd.len-ow/2-10:u+s*(ow/2+10);if(uu<0||uu>rd.len)continue;const [x,y]=walk(rd,uu,s,4);if(okSpot(x,y))add({t:'light',x,y,s:3})}});
  art.forEach(rd=>{for(let k=0;k<2;k++){const u=pr(80,rd.len-80),[x,y]=walk(rd,u,1,4);if(!okSpot(x,y)||nearJ(x,y,40))continue;add({t:'stop',x,y,s:5,c:T.bus});for(let q=0;q<3;q++){const [px,py]=walk(rd,u+pr(-10,10),1,5.5);add({t:'man',x:px,y:py,...ppl()})}}});
  /* 垃圾：各國處理方式不同（台灣等垃圾車、日本德國韓國分類、紐約路邊垃圾袋、部分國家路邊垃圾堆） */
  const sideSpot=()=>{for(let t=0;t<20;t++){const rd=pick(r,R),u=pr(10,rd.len-10),sd=r()<.5?1:-1,[x,y]=walk(rd,u,sd,pr(3,6));if(okSpot(x,y))return[x,y]}return null};
  for(let k=0;k<(T.trash==='heap'?110:T.trash==='sort'?25:70);k++){const p=sideSpot();if(p)add({t:'litter',x:p[0],y:p[1],s:1.6,v:Math.floor(r()*4),rot:r()*6})}
  if(T.trash==='pile')for(let k=0;k<16;k++){const p=sideSpot();if(p)for(let q=0;q<3+Math.floor(r()*4);q++)add({t:'bag',x:p[0]+pr(-5,5),y:p[1]+pr(-4,4),s:pr(2.6,3.4),c:pick(r,['#1b1f2a','#2a2f3a','#3a4a5a'])})}
  else if(T.trash==='truck')for(let k=0;k<7;k++){const p=sideSpot();if(p){add({t:'bag',x:p[0],y:p[1],s:3,c:'#4a8ac0'});add({t:'man',x:p[0]+4,y:p[1]+3,...ppl()})}}
  else if(T.trash==='sort')for(let k=0;k<10;k++){const p=sideSpot();if(p)add({t:'sortbin',x:p[0],y:p[1],s:3.6})}
  else if(T.trash==='heap')for(let k=0;k<8;k++){const p=sideSpot();if(p)for(let q=0;q<6;q++)add({t:q%2?'bag':'litter',x:p[0]+pr(-7,7),y:p[1]+pr(-5,5),s:q%2?pr(2.4,3.2):1.8,c:pick(r,['#3a4a5a','#4a8ac0','#f4f4f4','#ff5a6e']),v:q%4,rot:r()*6})}
  else for(let k=0;k<14;k++){const p=sideSpot();if(p){add({t:'bin',x:p[0],y:p[1],s:3.2,c:T.nm==='英國'?'#1b1f2a':'#3a8a5a'});if(r()<.4)add({t:'bag',x:p[0]+4,y:p[1]+2,s:2.6,c:'#2a2f3a'})}}
  /* 各國特色街道小物與動物 */
  for(const [pt,cnt,pc] of T.props)for(let k=0;k<cnt;k++){
    if(pt==='pmoto'||pt==='pbike'){const rd=pick(r,R),u=pr(10,rd.len-30),sd=r()<.5?1:-1;for(let q=0;q<(pt==='pmoto'?5:3);q++){const [x,y,a]=walk(rd,u+q*5,sd,pt==='pmoto'?2:5);if(okSpot(x,y))add({t:pt,x,y,s:pt==='pmoto'?3.6:3,ang:a+Math.PI/2,c:pick(r,['#f4f4f4','#ff5a6e','#3ad0ff','#1b2536','#ffd447','#8a93a8'])})}k+=pt==='pmoto'?4:2;continue}
    if(['camel','cow','kangaroo','windmill','snowman'].includes(pt)){let x,y,ok=0;for(let t=0;t<40&&!ok;t++){x=pr(20,WW-20);y=pr(20,WH-20);ok=gv(x,y)===0&&(pt==='snowman'||zone(x,y)>0)}if(!ok)continue;add({t:pt,x,y,s:{camel:6,cow:5,kangaroo:4,windmill:16,snowman:4}[pt],wd:r()*6});if(pt==='windmill')stamp(x,y,16,BLD,0);continue}
    const p=sideSpot();if(!p)continue;
    add({t:pt,x:p[0],y:p[1],c:pc||pick(r,['#ff5a6e','#ffd447','#ff9f40','#3ad0ff']),s:{stall:5,betel:5,vend:4,subway:5,news:4,cafe:3.5,morris:4,kiosk:5,phone:4,shade:6,fount:6,pole:3,spirit:3.6,lantern:2.4,cart:4.5,flower:2.6}[pt]||3.2})}
  /* 河上的船 */
  RIVS.forEach(rv=>{for(let k=0;k<(T.canal?3:4);k++)add({t:'boat',rd:rv.rd,u:r()*rv.rd.len,dir:r()<.5?1:-1,s:pr(6,9),c:pick(r,['#f4f4f4','#c8382c','#ffd447','#3a6a8a','#5a3a22']),sp:pr(12,22),x:0,y:0,ox:0,oy:0})});
  /* 行人（服裝依國家） */
  for(let k=0;k<140;k++){const rd=pick(r,R),u=pr(0,rd.len),sd=r()<.5?1:-1,[x,y]=walk(rd,u,sd);if(!okSpot(x,y))continue;
    if(zone(x,y)===2&&r()<.4)continue;add({t:'man',rd,u,sd,dir:r()<.5?-1:1,sp:pr(8,16),x,y,ox:0,oy:0,...ppl()})}
  /* 車流 */
  const pv=()=>{let q=r(),acc=0;for(const [k,w] of T.veh){acc+=w;if(q<acc)return k}return'car'};
  for(let k=0;k<46;k++){const vk=pv(),pool=R.filter(q=>vk==='tram'||vk==='bus'||vk==='dbus'?q.lv===0:q.lv<2||vk==='moto'||vk==='bike'),rd=pick(r,pool);
    const s={moto:3.8,bike:3.2,bus:12,dbus:12,tram:12.5,gtruck:10.5,truck:10.5,matatu:9.5,dolmus:9,taxi:7.6,cab:7.4,kei:6.4,suv:8.6,pickup:9,tuk:5.6,rick:5.6,bajaj:5.4,beetle:7,cart:5.4}[vk]||pr(7.2,8.4);
    add({t:'car',vk,rd,u:pr(0,rd.len),dir:r()<.5?-1:1,s,sp:{moto:62,bike:26,bus:40,dbus:38,tram:36,gtruck:24,truck:42,tuk:48,rick:46,cart:14}[vk]||pr(48,80),c:vk==='taxi'||vk==='cab'?T.taxi:vk==='bus'||vk==='dbus'||vk==='tram'?T.bus:pick(r,T.car),rid:pick(r,T.ppl),x:0,y:0,ox:0,oy:0})}
  if(T.animal==='cow')for(let k=0;k<6;k++){const rd=pick(r,R);add({t:'cow',rd,u:pr(0,rd.len),sd:r()<.5?1:-1,dir:1,sp:3,s:5,x:0,y:0,ox:0,oy:0,road:1})}
  return{T,city,R,J,DEC,at,RIVS,CC,zone,gv};
}
/* 車、人、船沿路移動；被黑洞推離道路後就脫離 */
function hNav(o,dt,C){const rd=o.rd;if(!rd||rd===-1)return;
  if(o.t==='boat'){o.u+=o.dir*o.sp*dt;if(o.u<0||o.u>rd.len){o.dir*=-1;o.u=clamp(o.u,0,rd.len)}const [x,y,a]=C.at(rd,o.u),off=o.dir*rd.w*.22;o.x=x-Math.sin(a)*off+o.ox;o.y=y+Math.cos(a)*off+o.oy;o.ang=a+(o.dir<0?Math.PI:0);return}
  const u0=o.u;o.u+=o.dir*o.sp*dt;
  if(o.t==='car'&&rd.jx.length){for(const j of rd.jx)if((u0-j.u)*(o.u-j.u)<0&&Math.random()<.35&&j.rd.lv<(o.vk==='moto'||o.vk==='bike'?3:2)){o.rd=j.rd;o.u=j.bu;o.dir=j.bu<=1?1:j.bu>=j.rd.len-1?-1:(Math.random()<.5?1:-1);break}}
  const R2=o.rd;
  if(o.u<0||o.u>R2.len){const e=o.u<0?R2.j0:R2.j1;
    if(e&&e.rd&&o.t==='car'){o.rd=e.rd;o.u=e.u;o.dir=Math.random()<.5?1:-1}
    else if(R2.lv===0&&o.t==='car'){o.u=o.u<0?R2.len:0}
    else{o.dir*=-1;o.u=clamp(o.u,0,R2.len)}}
  const [x,y,a]=C.at(o.rd,o.u);
  if(o.t==='car'){const lw=o.rd.lv===2?o.rd.w*.2:o.rd.w*(o.vk==='moto'||o.vk==='bike'?.38:.24),off=o.dir*C.T.side*lw;o.x=x-Math.sin(a)*off+o.ox;o.y=y+Math.cos(a)*off+o.oy;o.ang=a+(o.dir<0?Math.PI:0)}
  else{const d=o.road?0:o.rd.w/2+3.5;o.x=x-Math.sin(a)*d*o.sd+o.ox;o.y=y+Math.cos(a)*d*o.sd+o.oy;o.ang=a+(o.dir<0?Math.PI:0)}}
/* 地面（道路、人行道、河、各種場地）先畫成一張大圖 */
function hGround(C,WW,WH){const GS=1.5,cv=document.createElement('canvas');cv.width=WW*GS;cv.height=WH*GS;const x=cv.getContext('2d');x.scale(GS,GS);const T=C.T,r=rng(7);
  x.fillStyle=T.gnd[1];x.fillRect(0,0,WW,WH);const g=x.createRadialGradient(C.CC[0],C.CC[1],60,C.CC[0],C.CC[1],620);g.addColorStop(0,T.gnd[0]);g.addColorStop(.55,T.gnd[0]+'cc');g.addColorStop(1,T.gnd[1]+'00');x.fillStyle=g;x.fillRect(0,0,WW,WH);
  for(let i=0;i<500;i++){x.fillStyle=r()<.5?'#ffffff08':'#00000010';x.fillRect(r()*WW,r()*WH,4+r()*20,4+r()*20)}
  const tc={yard:'#3a6a3c',snowyd:'#dde4ec',sandyd:'#a8946a',plaza:shade(T.gnd[0],.12),lot:'#3a4050',park:'#3f7a44',parks:'#e4eaf2',parkd:'#a89468',templeyd:'#a8826a',gas:'#4a5060',track:'#3a7a44',field:'#6a7a3a',fields:'#e8ecf2'};
  for(const d of C.DEC){const X=d.x-d.w/2,Y=d.y-d.h/2,pk=d.k==='park'||d.k==='parks'||d.k==='parkd';x.fillStyle=tc[d.k]||'#556';x.beginPath();x.roundRect(X,Y,d.w,d.h,pk?16:3);x.fill();
    if(d.k==='lot'){x.strokeStyle='#ffffffaa';x.lineWidth=.8;for(let i=0;i<=5;i++){x.beginPath();x.moveTo(X+2+i*14.5,Y+3);x.lineTo(X+2+i*14.5,d.y-2);x.moveTo(X+2+i*14.5,d.y+2);x.lineTo(X+2+i*14.5,Y+d.h-3);x.stroke()}}
    if(d.k==='track'){x.strokeStyle='#c8503a';x.lineWidth=7;x.beginPath();x.roundRect(X+8,Y+8,d.w-16,d.h-16,(d.h-16)/2);x.stroke();x.strokeStyle='#ffffff88';x.lineWidth=.5;x.stroke()}
    if(pk){x.strokeStyle=d.k==='park'?'#c8b890':'#b8a888';x.lineWidth=5;x.beginPath();x.moveTo(X,d.y);x.quadraticCurveTo(d.x,d.y-30,X+d.w,d.y+10);x.moveTo(d.x,Y);x.quadraticCurveTo(d.x+20,d.y,d.x-10,Y+d.h);x.stroke();x.fillStyle='#3a8ac0';x.beginPath();x.ellipse(d.x+d.w*.25,d.y+d.h*.22,14,9,0,0,7);x.fill();x.fillStyle='#c8503a';x.fillRect(X+10,Y+10,30,18);x.strokeStyle='#fff';x.lineWidth=.6;x.strokeRect(X+12,Y+12,26,14)}
    if(d.k==='field'||d.k==='fields'){x.strokeStyle=d.k==='fields'?'#c8d0dc':'#8a9a4a';x.lineWidth=2;for(let i=4;i<d.h;i+=5){x.beginPath();x.moveTo(X+3,Y+i);x.lineTo(X+d.w-3,Y+i);x.stroke()}}
    if(d.k==='gas'){x.strokeStyle='#ffd447';x.lineWidth=1;x.strokeRect(X+3,Y+3,d.w-6,d.h-6)}
    if(d.k==='plaza'||d.k==='templeyd'){x.strokeStyle='#ffffff14';x.lineWidth=.5;for(let i=4;i<d.w;i+=6){x.beginPath();x.moveTo(X+i,Y);x.lineTo(X+i,Y+d.h);x.stroke()}}}
  for(const rv of C.RIVS){const line=(w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.lineCap='round';x.beginPath();rv.p.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()};
    line(rv.w+10,T.snow?'#c8d0dc':'#5a6a52');line(rv.w+4,'#8a9488');line(rv.w,T.snow?'#7aa0c8':'#1d4a78');line(rv.w*.5,T.snow?'#9ab8d8':'#2a5a8a');x.setLineDash([6,14]);line(1,'#ffffff33');x.setLineDash([])}
  const path=rd=>{x.beginPath();rd.p.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]))};
  const off=(rd,d)=>{x.beginPath();rd.p.forEach((p,i)=>{const a=rd.p[Math.max(0,i-1)],b=rd.p[Math.min(rd.p.length-1,i+1)],an=Math.atan2(b[1]-a[1],b[0]-a[0]),px=p[0]-Math.sin(an)*d,py=p[1]+Math.cos(an)*d;i?x.lineTo(px,py):x.moveTo(px,py)})};
  const RS=[...C.R].sort((a,b)=>b.lv-a.lv);x.lineJoin='round';x.lineCap='round';
  for(const rd of RS){path(rd);x.strokeStyle=T.snow?'#d8dee8':T.sw;x.lineWidth=rd.w+12;x.stroke()}
  for(const rd of RS){path(rd);x.strokeStyle=shade(T.sw,-.25);x.lineWidth=rd.w+2.5;x.stroke()}
  for(const rd of RS){path(rd);x.strokeStyle=rd.lv===2?'#3a4150':'#2b3140';x.lineWidth=rd.w;x.stroke();if(T.snow){x.strokeStyle='#ffffff22';x.lineWidth=rd.w*.3;x.stroke()}}
  /* 橋：路經過河的地方加欄杆 */
  for(const rd of RS){for(let u=0;u<rd.len;u+=3){const [px,py,a]=C.at(rd,u);if(C.gv(px,py)!==900)continue;for(const s of[-1,1]){x.fillStyle='#d8dce4';x.fillRect(px-Math.sin(a)*(rd.w/2+6)*s-1,py+Math.cos(a)*(rd.w/2+6)*s-1,2.2,2.2)}}}
  x.lineCap='butt';
  for(const rd of RS){if(rd.lv===0){x.strokeStyle='#ffd166cc';x.lineWidth=.9;off(rd,1.4);x.stroke();off(rd,-1.4);x.stroke();x.setLineDash([7,9]);x.strokeStyle='#ffffff99';x.lineWidth=.8;off(rd,rd.w/4);x.stroke();off(rd,-rd.w/4);x.stroke();x.setLineDash([]);x.strokeStyle='#ffffffaa';off(rd,rd.w/2-1.5);x.stroke();off(rd,-rd.w/2+1.5);x.stroke()}
    else if(rd.lv===1){x.setLineDash([5,7]);x.strokeStyle='#ffffff88';x.lineWidth=.8;path(rd);x.stroke();x.setLineDash([])}}
  const zebra=(rd,u)=>{if(u<0||u>rd.len)return;const [px,py,a]=C.at(rd,u);x.save();x.translate(px,py);x.rotate(a);x.fillStyle='#ffffffb0';for(let k=-rd.w/2+2;k<rd.w/2-1;k+=3.6)x.fillRect(-4,k,8,2);x.restore()};
  for(const j of C.J){if(j.lv===2)continue;for(const [rd,u,ow] of j.rs){if(j.big){zebra(rd,u-ow/2-9);zebra(rd,u+ow/2+9)}else zebra(rd,u<1?ow/2+8:rd.len-ow/2-8)}}
  return cv}
/* 行人（各國服裝） */
const HMHAT={cap:'cap',beret:'beret',helm:'helm',fur:'fur',tuque:'beanie',hood:'long',hijab:'long',shayla:'long',ghutra:'band',turban:'band',peci:'short',bowler:'slick',cowboy:'short',sombrero:'short',conical:'short',scarf:'short',mask:'short',umb:'short'};
function hLook(o){if(!o._lk){const hr=['#2a1a10','#3a2410','#1e1e28','#6a4020','#c8a060'][((o.ph*10)|0)%5];o._lk={sk:o.skin,hr,hs:HMHAT[o.hat]||(((o.ph*7)|0)%2?'short':'long'),hc:o.c2,tp:o.c,bt:o.c2,acc:'',ex:o.robe?['robe']:(o.hat==='scarf'?['scarf']:[])}}return o._lk}
function hDrawMan(c,o,s){if(window.FIG){hLook(o);
    const run=o.flee||o.mv,ph=((o.ph*(run?3:1))|0)%2,f=Math.cos(o.ph)<0?-1:1;if(SOLID.on()){if(!TOY12.tiny(c,o._lk,0,s*.95,s*3.4,f,o.flee?'hurt':'walk',ph)){hDrawMan0(c,o,s);return}}else FIG(c,0,s*.95,s*3.4,o._lk,{pose:o.flee?'hurt':'walk',ph,face:f,noShadow:1});
    if(o.hat==='umb'){c.fillStyle=pick(rng(o.ph*77|0),['#1b1f2a','#3a6ad8','#ff5a6e','#f4f4f4']);c.beginPath();c.arc(0,-s*2.5,s*1.2,Math.PI,0);c.fill();c.strokeStyle='#181022';c.lineWidth=.4;c.stroke()}
    else if(o.hat==='sombrero'||o.hat==='conical'||o.hat==='cowboy'){c.fillStyle=o.hat==='cowboy'?'#8a5a32':o.hat==='conical'?'#e8d8a0':'#d8b868';c.beginPath();if(o.hat==='conical'){c.moveTo(-s*.95,-s*2.2);c.lineTo(0,-s*2.95);c.lineTo(s*.95,-s*2.2)}else{c.ellipse(0,-s*2.2,s*.95,s*.22,0,0,7)}c.fill();c.strokeStyle='#181022';c.lineWidth=.35;c.stroke()}
    return}hDrawMan0(c,o,s)}
function hDrawMan0(c,o,s){const sw=Math.sin(o.ph)*s*.5;
  if(o.robe){c.fillStyle=o.c;c.beginPath();c.moveTo(-s*.5,-s*1.1);c.lineTo(s*.5,-s*1.1);c.lineTo(s*.65+sw*.15,s*.95);c.lineTo(-s*.65+sw*.15,s*.95);c.fill()}
  else{c.strokeStyle=o.c2||'#22283a';c.lineWidth=1;c.beginPath();c.moveTo(-s*.25,0);c.lineTo(-s*.25+sw,s*.9);c.moveTo(s*.25,0);c.lineTo(s*.25-sw,s*.9);c.stroke();D.rr(c,-s*.45,-s*1.1,s*.9,s*1.2,s*.3,o.c)}
  c.strokeStyle=o.skin;c.lineWidth=1;c.beginPath();c.moveTo(-s*.45,-s*.8);c.lineTo(-s*.45-(o.flee?s*.3:0),-s*.8+(o.flee?-s*.8:s*.6)+sw*.3);c.moveTo(s*.45,-s*.8);c.lineTo(s*.45+(o.flee?s*.3:0),-s*.8+(o.flee?-s*.8:s*.6)-sw*.3);c.stroke();
  D.ci(c,0,-s*1.5,s*.45,o.skin);const h=o.hat,hy=-s*1.75;
  if(h==='cap'){c.fillStyle=o.c2;c.fillRect(-s*.45,hy-s*.1,s*.9,s*.3);c.fillRect(0,hy+s*.1,s*.55,s*.12)}
  else if(h==='beret'){c.fillStyle='#1b1f2a';c.beginPath();c.ellipse(-s*.1,hy,s*.55,s*.22,-.2,0,7);c.fill()}
  else if(h==='bowler'){c.fillStyle='#1b1f2a';c.fillRect(-s*.6,hy+s*.12,s*1.2,s*.14);c.beginPath();c.arc(0,hy+s*.12,s*.4,Math.PI,0);c.fill()}
  else if(h==='ghutra'){c.fillStyle='#f4f4f4';c.beginPath();c.moveTo(-s*.6,hy+s*.9);c.lineTo(-s*.5,hy-s*.1);c.lineTo(s*.5,hy-s*.1);c.lineTo(s*.6,hy+s*.9);c.fill();c.fillStyle='#1b1f2a';c.fillRect(-s*.5,hy-s*.05,s,s*.14)}
  else if(h==='shayla'||h==='hijab'){c.fillStyle=o.robe?shade(o.c,-.2):'#3a4a6a';c.beginPath();c.arc(0,-s*1.5,s*.55,Math.PI*1.05,-Math.PI*.05);c.lineTo(s*.55,-s*1.1);c.lineTo(-s*.55,-s*1.1);c.fill()}
  else if(h==='conical'){c.fillStyle='#e8d8a0';c.beginPath();c.moveTo(-s*.95,hy+s*.3);c.lineTo(0,hy-s*.45);c.lineTo(s*.95,hy+s*.3);c.fill()}
  else if(h==='sombrero'){c.fillStyle='#d8b868';c.beginPath();c.ellipse(0,hy+s*.25,s*1,s*.22,0,0,7);c.fill();c.beginPath();c.arc(0,hy+s*.2,s*.35,Math.PI,0);c.fill()}
  else if(h==='cowboy'){c.fillStyle='#8a5a32';c.beginPath();c.ellipse(0,hy+s*.22,s*.8,s*.18,0,0,7);c.fill();c.fillRect(-s*.35,hy-s*.15,s*.7,s*.35)}
  else if(h==='fur'){c.fillStyle='#5a4a3a';c.beginPath();c.arc(0,hy+s*.1,s*.55,Math.PI,0);c.fill();c.fillRect(-s*.6,hy+s*.1,s*1.2,s*.2)}
  else if(h==='tuque'){c.fillStyle='#c8382c';c.beginPath();c.arc(0,hy+s*.15,s*.48,Math.PI,0);c.fill();D.ci(c,0,hy-s*.35,s*.15,'#f4f4f4')}
  else if(h==='turban'){c.fillStyle=pick(rng(o.ph*99|0),['#ff9f40','#c8382c','#ffd447','#f4f4f4']);c.beginPath();c.ellipse(0,hy+s*.1,s*.55,s*.35,0,0,7);c.fill()}
  else if(h==='peci'){c.fillStyle='#1b1f2a';c.fillRect(-s*.42,hy-s*.05,s*.84,s*.3)}
  else if(h==='helm'){c.fillStyle=o.c2;c.beginPath();c.arc(0,-s*1.55,s*.55,Math.PI,0);c.fill()}
  else if(h==='hood'){c.fillStyle=o.c;c.beginPath();c.arc(0,-s*1.5,s*.55,Math.PI*1.1,-Math.PI*.1);c.fill()}
  else if(h==='scarf'){c.fillStyle='#c8382c';c.fillRect(-s*.45,-s*1.15,s*.9,s*.22)}
  else if(h==='mask'){c.fillStyle='#f4f4f4';c.fillRect(-s*.3,-s*1.45,s*.6,s*.25)}
  else if(h==='umb'){c.fillStyle=o.c2==='#8a93a8'?'#1b1f2a':pick(rng(o.ph*77|0),['#1b1f2a','#3a6ad8','#ff5a6e','#f4f4f4']);c.beginPath();c.arc(0,-s*2,s*1.15,Math.PI,0);c.fill();c.fillStyle='#4a5060';c.fillRect(-.2,-s*2,.4,s*.9)}}
/* 街道小物的畫法 */
function hDrawProp(c,o,s,t){switch(o.t){
  case'tree':{const cc=o.c||'#2f7a3c';SP.shadow(c,s*.3,s*.5,s,s*.45,.35);c.fillStyle='#5a3a22';c.fillRect(-1.5,-s*.2,3,s*.6);D.ci(c,0,-s*.5,s,shade(cc,-.1));D.ci(c,-s*.3,-s*.8,s*.6,shade(cc,.2));D.ci(c,-s*.4,-s*.95,s*.25,shade(cc,.45));if(o.snow){c.fillStyle='#f4f8ffcc';c.beginPath();c.arc(-s*.2,-s*.9,s*.5,0,7);c.fill()}break}
  case'palm':SP.shadow(c,s*.3,s*.4,s*.8,s*.35,.3);c.strokeStyle='#8a6a3a';c.lineWidth=2;c.beginPath();c.moveTo(0,s*.4);c.quadraticCurveTo(s*.3,-s*.4,0,-s*1.4);c.stroke();c.strokeStyle='#3a8a3c';c.lineWidth=2.2;for(let k=0;k<6;k++){const a=k*1.05+.3;c.beginPath();c.moveTo(0,-s*1.4);c.quadraticCurveTo(Math.cos(a)*s*.7,-s*1.8+Math.sin(a)*s*.5,Math.cos(a)*s*1.2,-s*1.4+Math.sin(a)*s*.9);c.stroke()}break;
  case'bench':c.fillStyle='#8a5a32';c.fillRect(-s,-s*.4,s*2,s*.8);c.fillStyle='#5a3a22';c.fillRect(-s,-s*.9,s*2,s*.4);break;
  case'hyd':D.rr(c,-s*.6,-s*1.2,s*1.2,s*1.8,s*.4,'#e03a3a');D.ci(c,0,-s*1.2,s*.55,'#ff6b6b');break;
  case'bin':D.rr(c,-s*.7,-s,s*1.4,s*1.6,s*.2,o.c||'#3a8a5a');c.fillStyle='#00000044';c.fillRect(-s*.8,-s*1.1,s*1.6,s*.35);break;
  case'sortbin':for(let k=0;k<3;k++)D.rr(c,-s*1.2+k*s*.85,-s,s*.75,s*1.6,s*.15,['#3a6ad8','#5ee07a','#ffd447'][k]);break;
  case'lamp':c.fillStyle='#8a93a8';c.fillRect(-.6,-s*3,1.2,s*3.2);D.ci(c,0,-s*3,s*.5,'#fff2b0');SP.glow(c,0,-s*3,s*2,'#ffe7a3',.35);break;
  case'light':{c.fillStyle='#4a5060';c.fillRect(-.6,-s*3.2,1.2,s*3.4);D.rr(c,-s*.45,-s*4.4,s*.9,s*1.6,.6,'#1b1f2a');const ph=Math.floor((t+o.x*.01)/4)%3;['#ff4040','#ffd447','#3ad070'].forEach((cc,k)=>{c.fillStyle=k===ph?cc:'#333';c.fillRect(-s*.22,-s*4.25+k*s*.5,s*.44,s*.36)});break}
  case'stop':D.rr(c,-s*1.3,-s*1.2,s*2.6,s*.9,1,o.c);c.fillStyle='#bfe3ff55';c.fillRect(-s*1.2,-s*.4,s*2.4,s*.8);c.fillStyle='#4a5060';c.fillRect(-s*1.3,-s*.4,.8,s*.9);c.fillRect(s*1.2,-s*.4,.8,s*.9);break;
  case'mail':D.rr(c,-s*.6,-s*1.6,s*1.2,s*1.9,s*.4,o.c);c.fillStyle='#00000055';c.fillRect(-s*.35,-s*1.1,s*.7,s*.15);break;
  case'pole':c.fillStyle='#8a7a6a';c.fillRect(-.8,-s*5,1.6,s*5.2);c.fillRect(-s*.9,-s*4.6,s*1.8,.8);c.strokeStyle='#1b1f2a88';c.lineWidth=.4;c.beginPath();c.moveTo(-s*.9,-s*4.6);c.lineTo(-s*6,-s*4);c.moveTo(s*.9,-s*4.6);c.lineTo(s*6,-s*4.2);c.stroke();break;
  case'vend':D.rr(c,-s*.8,-s*2,s*1.6,s*2.2,.6,['#e03a3a','#3a6ad8','#f4f4f4'][(o.x|0)%3]);c.fillStyle='#bfe3ffcc';c.fillRect(-s*.6,-s*1.8,s*1.2,s*.9);c.fillStyle='#ffd447';for(let k=0;k<4;k++)c.fillRect(-s*.55+k*s*.3,-s*1.7,s*.18,s*.3);SP.glow(c,0,-s,s*1.6,'#bfe3ff',.3);break;
  case'stall':case'betel':D.rr(c,-s,-s*.4,s*2,s,.6,'#8a5a32');for(let k=0;k<4;k++){c.fillStyle=k%2?o.c:'#f4f4f4';c.fillRect(-s+k*s*.5,-s*1.3,s*.5,s*.9)}if(o.t==='betel'){SP.glow(c,0,-s,s*2.5,'#ff5ab0',.5);c.fillStyle='#ff5ab0';c.fillRect(-s,-s*1.5,s*2,s*.3)}SP.glow(c,0,-s*.6,s*2,'#ffe7a3',.35);break;
  case'cart':D.rr(c,-s,-s*.5,s*2,s*.9,.8,'#c8ccd4');c.fillStyle=o.c;c.beginPath();c.arc(0,-s*1.4,s*1.1,Math.PI,0);c.fill();c.fillStyle='#4a5060';c.fillRect(-.4,-s*1.4,.8,s);D.ci(c,-s*.6,s*.5,s*.25,'#1b1f2a');D.ci(c,s*.6,s*.5,s*.25,'#1b1f2a');break;
  case'subway':c.fillStyle='#1b1f2a';c.fillRect(-s,-s*.6,s*2,s*1.2);c.fillStyle='#4a5060';for(let k=0;k<4;k++)c.fillRect(-s*.8,-s*.5+k*s*.28,s*1.6,s*.1);D.ci(c,-s,-s*1.4,s*.35,'#5ee07a');D.ci(c,s,-s*1.4,s*.35,'#5ee07a');break;
  case'news':case'kiosk':D.rr(c,-s,-s*1.6,s*2,s*1.9,.6,o.t==='kiosk'?'#2a5a3a':'#3a6a3a');c.fillStyle='#ffe7a3';c.fillRect(-s*.8,-s*1.2,s*1.6,s*.6);break;
  case'cafe':c.fillStyle='#4a5060';c.fillRect(-.3,-s*1.6,.6,s*1.6);D.ci(c,0,-s*1.6,s*1.1,o.c||'#c8382c');c.fillStyle='#8a5a32';c.fillRect(-s*.9,s*.2,s*.5,s*.4);c.fillRect(s*.4,s*.2,s*.5,s*.4);break;
  case'morris':D.rr(c,-s*.7,-s*2.6,s*1.4,s*2.8,s*.6,'#2a5a3a');c.fillStyle='#f4e8c8';c.fillRect(-s*.6,-s*2,s*1.2,s*1.2);D.ci(c,0,-s*2.7,s*.55,'#2a5a3a');break;
  case'phone':D.rr(c,-s*.6,-s*2.6,s*1.2,s*2.8,.6,'#d82a2a');c.fillStyle='#bfe3ffaa';c.fillRect(-s*.45,-s*2.1,s*.9,s*1.5);break;
  case'shade':c.fillStyle='#d8c8a8';c.beginPath();c.moveTo(-s,-s*1.2);c.lineTo(s,-s*1.2);c.lineTo(s*.8,-s*.6);c.lineTo(-s*.8,-s*.6);c.fill();c.fillStyle='#8a7a6a';c.fillRect(-s*.8,-s*.6,.8,s*.8);c.fillRect(s*.7,-s*.6,.8,s*.8);break;
  case'fount':D.ci(c,0,0,s,'#8a93a8');D.ci(c,0,0,s*.8,'#3a8ac0');D.ci(c,0,-s*.3,s*.25,'#bfe3ff');SP.glow(c,0,-s*.4,s*.8,'#bfe3ff',.4);break;
  case'spirit':c.fillStyle='#8a5a32';c.fillRect(-.6,-s*1.6,1.2,s*1.8);D.rr(c,-s*.6,-s*2.4,s*1.2,s*.8,.3,'#ffd447');c.fillStyle='#c8382c';c.beginPath();c.moveTo(-s*.8,-s*2.4);c.lineTo(0,-s*3);c.lineTo(s*.8,-s*2.4);c.fill();break;
  case'lantern':c.strokeStyle='#4a3a2a';c.lineWidth=.3;c.beginPath();c.moveTo(-s*3,-s*4);c.lineTo(s*3,-s*4);c.stroke();for(const dx of[-2,0,2]){c.fillStyle='#e02a2a';c.beginPath();c.ellipse(dx*s,-s*3.4,s*.5,s*.6,0,0,7);c.fill();SP.glow(c,dx*s,-s*3.4,s*1.5,'#ff8a5a',.3)}break;
  case'flower':D.rr(c,-s*.6,-s*.3,s*1.2,s*.7,.3,'#8a5a32');for(let k=0;k<4;k++)D.ci(c,-s*.4+k*s*.27,-s*.5,s*.25,['#ff5a6e','#ffd447','#ff9fd2','#ff9f40'][k]);break;
  case'pump':D.rr(c,-s*.6,-s*1.6,s*1.2,s*1.8,.5,'#f4f4f4');c.fillStyle='#e03a3a';c.fillRect(-s*.6,-s*1.6,s*1.2,s*.4);c.fillStyle='#1b1f2a';c.fillRect(-s*.35,-s*1.1,s*.7,s*.4);break;
  case'slide':c.fillStyle='#ffd447';c.fillRect(-s,-s*1.5,s*.5,s*1.6);c.fillStyle='#ff5a6e';c.save();c.rotate(.5);c.fillRect(-s*.6,-s*1.5,s*.5,s*2.2);c.restore();break;
  case'swing':c.strokeStyle='#5a6070';c.lineWidth=1;c.beginPath();c.moveTo(-s,s*.3);c.lineTo(-s*.8,-s*1.4);c.lineTo(s*.8,-s*1.4);c.lineTo(s,s*.3);c.stroke();c.fillStyle='#3ad0ff';c.fillRect(-s*.5,-s*.2,s*.35,s*.2);c.fillRect(s*.2,-s*.2,s*.35,s*.2);break;
  case'pool':D.rr(c,-s*1.5,-s*.8,s*3,s*1.6,s*.4,'#5ad0f0');break;
  case'crate':D.rr(c,-s*.8,-s*.8,s*1.6,s*1.6,.3,'#a8763a');c.strokeStyle='#6a4a22';c.lineWidth=.5;c.strokeRect(-s*.7,-s*.7,s*1.4,s*1.4);break;
  case'scare':c.strokeStyle='#8a6a3a';c.lineWidth=1;c.beginPath();c.moveTo(0,s*.5);c.lineTo(0,-s*1.5);c.moveTo(-s,-s);c.lineTo(s,-s);c.stroke();D.ci(c,0,-s*1.6,s*.4,'#e8c890');break;
  case'hay':D.ci(c,0,0,s*.9,'#e8c860');c.strokeStyle='#b8983a';c.lineWidth=.5;c.beginPath();c.arc(0,0,s*.5,0,7);c.stroke();break;
  case'rock':D.ci(c,0,0,s,'#8a7a6a');break;
  case'flag':c.fillStyle='#c8ccd4';c.fillRect(-.4,-s*5,.8,s*5.2);c.fillStyle=o.c;c.fillRect(.4,-s*5,s*1.6,s);break;
  case'torii':c.fillStyle='#e8503a';c.fillRect(-s,-s*2.4,.9,s*2.6);c.fillRect(s-.9,-s*2.4,.9,s*2.6);c.fillRect(-s*1.3,-s*2.5,s*2.6,s*.35);c.fillRect(-s,-s*2,s*2,s*.2);break;
  case'burner':D.rr(c,-s*.8,-s*1.2,s*1.6,s*1.4,.4,'#8a6a3a');SP.glow(c,0,-s*1.4,s*1.4,'#ffb04a',.5);break;
  case'lion':D.ci(c,0,-s*.4,s*.7,'#a8a49c');break;
  case'litter':c.rotate(o.rot||0);c.fillStyle=['#f4f4f4','#c8382c','#3ad0ff','#c8a878'][o.v|0];if(o.v===1||o.v===2)c.fillRect(-s*.4,-s*.8,s*.8,s*1.6);else c.fillRect(-s*.7,-s*.5,s*1.4,s);break;
  case'bag':D.ci(c,0,-s*.4,s,o.c||'#1b1f2a');c.fillStyle='#ffffff22';c.beginPath();c.arc(-s*.3,-s*.7,s*.3,0,7);c.fill();c.fillStyle=o.c||'#1b1f2a';c.fillRect(-s*.15,-s*1.6,s*.3,s*.5);break;
  case'pmoto':case'pbike':c.rotate(o.ang||0);c.fillStyle='#1b1f2a';c.fillRect(-.6,-s,1.2,s*2);if(o.t==='pmoto')D.rr(c,-s*.4,-s*.5,s*.8,s*1.1,.6,o.c);else{c.strokeStyle='#8a93a8';c.lineWidth=.6;c.beginPath();c.arc(0,-s*.6,s*.4,0,7);c.moveTo(s*.4,s*.6);c.arc(0,s*.6,s*.4,0,7);c.stroke()}break;
  case'snowman':D.ci(c,0,0,s,'#f4f8ff');D.ci(c,0,-s*1.3,s*.65,'#ffffff');c.fillStyle='#ff9f40';c.fillRect(0,-s*1.35,s*.5,s*.15);c.fillStyle='#c8382c';c.fillRect(-s*.6,-s*.75,s*1.2,s*.2);break;
  case'camel':{const w=Math.sin(t*4+o.wd)*.6;c.fillStyle='#c8a068';c.beginPath();c.ellipse(0,-s*.6,s*1.1,s*.55,0,0,7);c.fill();D.ci(c,-s*.2,-s*1.1,s*.4,'#c8a068');c.fillRect(s*.8,-s*1.4,s*.3,s*.8);D.ci(c,s*1.1,-s*1.5,s*.3,'#c8a068');c.strokeStyle='#a8804a';c.lineWidth=.8;c.beginPath();c.moveTo(-s*.6,-s*.2);c.lineTo(-s*.6+w,s*.5);c.moveTo(s*.5,-s*.2);c.lineTo(s*.5-w,s*.5);c.stroke();break}
  case'cow':{c.rotate(o.ang||0);c.fillStyle='#f4f0e8';c.beginPath();c.ellipse(0,0,s,s*.5,0,0,7);c.fill();c.fillStyle='#3a3a3a';c.beginPath();c.arc(-s*.3,-s*.1,s*.25,0,7);c.fill();D.ci(c,s*1,0,s*.32,'#e8e0d0');c.strokeStyle='#c8b088';c.lineWidth=.6;c.beginPath();c.moveTo(s*1.1,-s*.3);c.lineTo(s*1.3,-s*.5);c.moveTo(s*1.1,s*.3);c.lineTo(s*1.3,s*.5);c.stroke();break}
  case'kangaroo':{const hop=Math.abs(Math.sin(t*5+o.wd))*s*.6;c.translate(0,-hop);c.fillStyle='#b07a4a';c.beginPath();c.ellipse(0,-s*.6,s*.5,s*.8,.3,0,7);c.fill();D.ci(c,s*.3,-s*1.5,s*.3,'#b07a4a');c.fillRect(-s*.8,-s*.2,s*.7,s*.2);break}
  case'windmill':{SP.shadow(c,0,s*.2,s*.5,s*.2,.35);c.fillStyle='#8a5a3a';c.beginPath();c.moveTo(-s*.4,0);c.lineTo(-s*.25,-s*1.6);c.lineTo(s*.25,-s*1.6);c.lineTo(s*.4,0);c.fill();c.save();c.translate(0,-s*1.6);c.rotate(t*1.2);c.fillStyle='#f4f0e8';for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.fillRect(-s*.08,0,s*.16,s*.9)}c.restore();break}
  case'boat':c.rotate(o.ang||0);c.fillStyle=o.c;c.beginPath();c.moveTo(s*1.3,0);c.lineTo(s*.6,-s*.5);c.lineTo(-s*1.1,-s*.5);c.lineTo(-s*1.1,s*.5);c.lineTo(s*.6,s*.5);c.fill();c.fillStyle='#f4f4f4';c.fillRect(-s*.6,-s*.3,s*.8,s*.6);break;
}}
const hole={id:'hole',cat:'act',name:'黑洞吞吞',color:'#b388ff',desc:'城市大亂鬥！走遍 24 國、150 座城市，每座城的道路、建築風格、車子、路人穿著和街頭小物都不一樣。拖動黑洞移動，等於在東西腳下開一個洞：塞得進洞口的才掉得下去；重心一懸空就會往洞裡傾倒，太大的會倒下來架在洞口。另一隻手指點畫面任何地方就放技能。比對手大就能把它吞掉。時間到最大的贏，先長到目標大小直接獲勝。另有原作的兩種玩法輪流出現：「生存戰」被吞就出局、活到最後的贏；「清城挑戰」一個人限時吃掉城市的指定比例。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="14" y="12" width="12" height="26" rx="2" fill="#7f8fb0"/><rect x="48" y="16" width="12" height="20" rx="2" fill="#9fb4d0"/><circle cx="30" cy="48" r="13" fill="#050a14" stroke="#b388ff" stroke-width="3"/><circle cx="54" cy="54" r="7" fill="#050a14" stroke="#ff6f61" stroke-width="2.5"/>',
  /* 聯賽與升級面板（放在選關頁的玩法區） */
  shop(box,re){
    const s=hLoad();
    const card=(on,ok,col,attr,t,d)=>`<button class="dxb${on?' on':''}" ${attr} ${ok?'':'disabled'} style="--hc:${col}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#05030c" stroke="${ok?col:'#4a5d7c'}" stroke-width="4"/></svg><b>${t}</b><small>${d}</small></button>`;
    box.insertAdjacentHTML('beforeend',`<div class="grw hshop"><h4>黑洞工坊<small>金幣 ● ${s.coin}・聯賽 Lv ${s.lg+1}・冠軍 ${s.wins} 次。升級和技能在關卡和聯賽都有效</small></h4>
      <div class="gbr"><b style="color:#ffd447">主動技能（另一隻手指點畫面任何地方）</b>${HSK.map((k,i)=>{const ok=k[2](s);return`<button data-k="${i}" ${ok?'':'disabled'} style="${s.sk===i&&ok?'border-color:#ffd98a;background:#2a2560':''}"><span>${k[0]}${s.sk===i&&ok?' ✓':''}</span><small>${ok?k[1]:k[4]}</small></button>`}).join('')}</div>`+
      HBR.map(([bn,bc,list])=>`<div class="gbr"><b style="color:${bc}">${bn}</b>${list.map(u=>{const lv=s.up[u[0]]|0,mx=lv>=3,c=hCost(lv);
        return`<button data-u="${u[0]}" ${mx||s.coin<c?'disabled':''}><span>${u[1]} <i>${'●'.repeat(lv)}${'○'.repeat(3-lv)}</i></span><small>${u[2]}</small><em>${mx?'已滿':'● '+c}</em></button>`}).join('')}</div>`).join('')+
      `<p class="dxp" style="margin:8px 0 0;font-size:12px;opacity:.8">對手個性：${Object.values(HPER).map(v=>`${v[0]}（${v[1]}）`).join('、')}。</p></div>`);
    box.querySelector('.hshop').onclick=e=>{const k=e.target.closest('[data-k]'),u=e.target.closest('[data-u]'),s2=hLoad();
      if(k&&!k.disabled){s2.sk=+k.dataset.k;hSave(s2);beep(760,0.08);re()}
      else if(u&&!u.disabled){const key=u.dataset.u,lv=s2.up[key]|0,c=hCost(lv);if(s2.coin>=c&&lv<3){s2.coin-=c;s2.up[key]=lv+1;hSave(s2);[660,880].forEach((f,q)=>beep(f,0.1,'sine',0.06,q*0.07));re()}}};
  },
  start(n0,el,ui){const XA={},CT={car:0,man:0,b:0,tr:0,ho:0},skOf=id=>{const s=hLoad(),q=HSKIN.get(id);return q&&HSKIN.has(q,s)?id:'base'};fc=FREE.run('hole');if(fc)n0=fc.lv;
    const hv=hLoad();hv.runs++;hSave(hv);const league=!fc&&MODES.S.k==='league'&&MODES.S.g&&MODES.S.g.id==='hole';const n=league?Math.min(59,hv.lg*5):n0,MODE=fc?fc.md:league||n0<2?'c':n0%4===2?'bat':n0%4===3?'solo':'c',HU=k=>hv.up[k]|0,skI=HSK[hv.sk]&&HSK[hv.sk][2](hv)?hv.sk:0;let skCd=0,dashT=0;
    const r=rng(n*157+5+(fc?fc.c*7919:0)),O=[],WW=960,WH=1280,T=MODE==='solo'?120:90;
    const add=o=>{o.a=1;o.tilt=0;o.vx=o.vx||0;o.vy=o.vy||0;o.hold=0;O.push(o);return o};
    for(const k of [...SPC.keys()])if(k.startsWith('hb'))SPC.delete(k);
    const CITY=hCity(r,fc?fc.c:league?hv.runs*7+hv.lg:n0,WW,WH,add);O.forEach((o,i)=>{if(o.t==='b'){o.sk='hb'+i+'_'+o.key;o.s=Math.max(o.bw,o.bd)}});const GND=hGround(CITY,WW,WH);
    const FR=o=>o.t==='b'?Math.max(...HBASE(o).map(p=>hyp(p[0],p[1]))):o.t==='car'?(HVLEN[o.vk]||o.s*1.25):o.t==='man'?o.s*.6:o.t==='boat'?o.s*1.25:o.t==='windmill'?o.s:o.s;
    for(let k=0;k<3;k++)add({t:'gold',x:80+r()*(WW-160),y:80+r()*(WH-160),s:5});
    if(n>=20)for(let k=0;k<(n<40?1:2);k++)add({t:'mimic',x:100+r()*(WW-200),y:100+r()*(WH-200),s:6});
    if(n>=10)add({t:'tower',x:WW*.3,y:WH*.4,s:9});
    O.forEach(o=>{o.fr=o.rr=FR(o)});
    const tot=O.reduce((a,o)=>a+o.s*o.s,0),goalR=Math.sqrt(13*13+tot*.16*(.38+Math.min(n,40)*.002+lvU(n0,0,.12)));
    /* 黑洞們：你＋電腦 */
    /* 電腦對手分強弱：弱的長得慢、容易被你吃掉；強的會追殺你 */
    /* 對手：依聯賽等級排出不同個性 */
    const up=Math.min(.08,hv.lg*.01)+(league?0:lvU(n0,0,.12)),PN=['咕嚕','啾啾','紅焰','金沙','阿影'],PC=['#7fd6ff','#ff9fd2','#ff5a6e','#ffd447','#5ee07a'];
    const LINE=[[['sweep',.42,11],['coward',.42,11],['glutton',.55,13]],[['sweep',.45,11],['thief',.5,12],['glutton',.55,13]],[['sweep',.48,12],['thief',.52,12],['glutton',.58,13],['assassin',.55,13]],[['coward',.5,12],['thief',.55,12],['glutton',.6,14],['assassin',.6,14]],[['sweep',.52,12],['thief',.56,12],['glutton',.62,14],['assassin',.62,14],['assassin',.58,13]]][Math.min(4,league?hv.lg:Math.floor(n0/12))];
    const SP0=[[WW/2,WH/2],[160,200],[WW-160,300],[WW/2,WH-200],[160,WH-260],[WW-160,WH-260]];
    const H=[{nm:'你',col:'#b388ff',sk:1,me:1,r:13+HU('size')*1.5,r0:13}].concat((MODE==='solo'?[]:LINE).map(([b,sk,r0],i)=>({nm:`${HPER[b][0]}・${PN[i]}`,beh:b,col:PC[i],sk:sk+up,r:r0,r0,rg:b==='sweep'?220:b==='coward'?260:420,th:b==='sweep'?.5:.6})));
    H.forEach((h,i)=>Object.assign(h,{R:h.r,skin:h.me?skOf(hv.skin):HSKIN.S[Math.floor(Math.random()*HSKIN.S.length)].id,x:SP0[i][0],y:SP0[i][1],tx:0,ty:0,think:0,dead:0,ate:0}));const me=H[0];
    let left=T,wide=0,shk=0,done=0,eatA=0;const SCAR=[];
    /* 吃到的數量記進造型里程碑 */const commit=()=>{const s=hLoad(),c=s.ct=s.ct||{};for(const k in CT){c[k]=(c[k]|0)+CT[k];CT[k]=0}c.r=Math.max(c.r|0,Math.round(me.r*2));hSave(s)};
    const goalP=.3+Math.min(n0,59)*.004+(league?0:lvU(n0,0,.18));
    const grow=(h,s)=>{h.r=Math.sqrt(h.r*h.r+s*s*.16*(h.me?1+.08*HU('grow'):1))};
    const crumble=o=>{o.a=0;const k=o.s*.5;for(let q=0;q<5;q++){const a=q*1.26+r(),m=o.P?HBODY.pt(o.P,0,o.P.H*(.1+q*.2),0):[o.x,o.y],dd=k*.35;add({t:'rub',x:clamp(m[0]+Math.cos(a)*dd,8,WW-8),y:clamp(m[1]+Math.sin(a)*dd,8,WH-8),s:k*(q===4?1.1:.85),fr:k*(q===4?1.1:.85),rr:k*(q===4?1.1:.85),c:o.c,vx:Math.cos(a)*40+Math.cos(o.fd||0)*50,vy:Math.sin(a)*40,rot:r()*6})}};
    const eat=(h,o)=>{if(h.dead)return;grow(h,o.s);if(h.me){eatA+=o.s*o.s;const k=o.t==='b'?'b':o.t==='car'?'car':o.t==='man'?'man':o.t==='tree'||o.t==='palm'?'tr':'';if(k)CT[k]++;if(o.t==='b'){shk=Math.min(7,o.s*.3);beep(70,0.22,'triangle',0.08)}else beep(300-Math.min(o.s,14)*9,0.07,'sine',0.045)}
      if(o.t==='gold'){grow(h,h.r*.5);if(h.me)JOY.pop('金星！體型暴增','#ffd166')}
      if(o.t==='mimic'&&h.me){grow(h,h.r*.7);PX.txt(200,280,'寶箱怪！','#ffd166',22)}
      if(o.t==='tower'&&h.me){wide=6;PX.txt(200,280,'魔法塔：洞口撐大 6 秒','#b388ff',20)}};
    /* 房子離開地基：留下一塊地基的痕跡 */
    const rise=(o,P)=>{if(!o.P){SCAR.push({x:o.x,y:o.y,w:o.bw,d:o.bd,s:o.key%4});if(SCAR.length>70)SCAR.shift()}o.P=P;o.top=1;o.rr=hyp(P.H,P.a,P.wl);if(o.brk&&o.fallen){crumble(o)}};
    const dust=(x,y,n,v,sz)=>{const [sx,sy]=scr(x,y);if(sx>-40&&sx<440&&sy>-40&&sy<700)PX.burst(sx,sy,'#cbb79a',n,v,sz)};
    const body=(o,dt)=>{let near=o.by&&!o.by.dead?o.by:null,nd=1e9;if(!near)for(const h of H)if(!h.dead){const d=hyp(o.x-h.x,o.y-h.y)-h.R;if(d<nd){nd=d;near=h}}
      if(!o.P){if(!near||nd>o.fr)return;const P=HBODY.wake(o,near);if(!P)return;P.kick=.8+(near.me?.35*HU('bite'):0);rise(o,P)}
      const P=o.P;if(o.a>=1&&nd>o.rr&&P.zz&&o.x>35&&o.y>35&&o.x<WW-35&&o.y<WH-35)return;o.pull=near&&near.me?1+.25*HU('pull'):1;if(P.kick&&Math.abs(P.th)>.01&&Math.abs(P.th)<.25)P.w+=Math.sign(P.th)*dt*P.kick;
      const was=P.th,slam=HBODY.step(P,nd<o.rr||o.by?near:null,dt,o),m=HBODY.com(P),lie=Math.abs(P.th);/* 倒在城市邊緣的，推回洞碰得到的地方 */const ex=clamp(m[0],36,WW-36)-m[0],ey=clamp(m[1],36,WH-36)-m[1];if(ex||ey){P.ox+=clamp(ex,-1,1);P.oy+=clamp(ey,-1,1);P.k++}o.x=clamp(m[0],4,WW-4);o.y=clamp(m[1],4,WH-4);P.hit=Math.max(0,P.hit-dt);
      /* 挖空的那一側掉碎屑 */if(near&&!P.zz&&lie>.02&&lie<1&&Math.random()<dt*9){const q=HBODY.pt(P,(Math.random()*2-1)*P.a,Math.random()*P.H*.3,P.wl);dust(q[0],q[1]-Math.max(0,q[2])*HBODY.CS,1,40,1.8)}
      if(lie>.4&&!P.sp&&!P.told&&o.a>=1&&near&&near.me&&nd<60){P.told=1;const [sx,sy]=scr(o.x,o.y);PX.txt(sx,sy-34,'倒下了！','#ffd166',16);beep(58,.35,'sawtooth',.03)}
      if(slam>55&&!P.hit&&lie>.35&&o.a>=1){P.hit=.5;P.cr=1;const f=Math.min(1,slam/220);for(let i=0;i<7;i++){const q=HBODY.pt(P,(i%2?1:-1)*P.a*.4,P.H*(i+.5)/7,(i%2?1:-1)*P.wl);if(q[2]<P.a*2.4+6)dust(q[0],q[1],3+f*5|0,70+f*130,2.6)}
        if(hyp(o.x-me.x,o.y-me.y)<me.r*3+140){shk=Math.max(shk,Math.min(7,o.s*.3*f+1));beep(o.brk?110:62,.4,o.brk?'sawtooth':'triangle',.08);beep(190,.12,'square',.025)}
        /* 旁邊的人車被震開 */for(const q of O)if(q!==o&&q.a>=1&&(q.t==='man'||q.t==='car')){const dx=q.x-o.x,dy=q.y-o.y,d=hyp(dx,dy)||1;if(d<P.H*.8){q.vx+=dx/d*70*f;q.vy+=dy/d*70*f;if(q.t==='man')q.flee=1}}}
      if(o.brk&&lie>1.3&&(P.hit>0||P.zz)){crumble(o);return}
      const tp=HBODY.top(P);
      /* 洞走了、房子又停回地面上：恢復成一般的房子，別的洞也能吃，也不用每格重畫 */if(o.a<1&&P.zz&&HBODY.low(P)>-1){o.a=1;o.by=null}
      /* 重心沉到洞口以下就回不來了 */
      if(o.a>=1&&m[2]<0&&near){o.a=.999;o.by=near;if(near.me){shk=Math.max(shk,2);dust(near.x,near.y,14,110,2.4);if(o.fr>14&&!P.told){const [sx,sy]=scr(near.x,near.y);PX.txt(sx,sy-20,'整棟掉下去！','#ffd166',14)}}}
      if(o.a<1){if(o.by.dead){o.a=0;return}if(tp<-(o.by.R*.9+14)){o.a=0;eat(o.by,o)}return}
      if(P.zz){if(lie<.03&&Math.abs(P.Y)<1){o.P=null;o.top=0;o.rr=o.fr;o.y=clamp(m[1],4,WH-4)}else{o.top=0;o.fallen=1;if(near&&near.me&&!P.big&&P.pg&&HBODY.low(P)<-2){P.big=1;const [sx,sy]=scr(o.x,o.y);PX.txt(sx,sy-24,'太大了，塞不進去！','#ffe27a',14)}}}else if(lie>.15)o.top=1};
    const scr=(x,y)=>{const z=cam.z;return[(x-cam.x)*z+200,(y-cam.y)*z+330]};
    const cam={x:me.x,y:me.y,z:1};
    const skMax=()=>12*(1-.2*HU('cd'));
    const useSk=()=>{if(me.dead||done)return;if(skCd>0){PX.txt(200,250,`${HSK[skI][0]}還要 ${Math.ceil(skCd)} 秒`,'#c8d2e2',14);return}skCd=skMax();const [sx,sy]=scr(me.x,me.y);
      if(skI===0){PX.ring(sx,sy,'#ffd447',140);beep(90,0.4,'sawtooth',0.07);JOY.pop('震波！','#ffd447');for(const o of O)if(o.a>=1&&o.t==='b'&&hyp(o.x-me.x,o.y-me.y)<170+me.r){if(o.fr>=me.r)o.brk=1;if(!o.fallen||o.brk)rise(o,HBODY.shove(o,me.x,me.y))}}
      if(skI===1){dashT=2;PX.burst(sx,sy,'#3ad0ff',20,220,3);beep(1200,0.15,'sine',0.06);JOY.pop('衝刺！','#3ad0ff')}
      if(skI===2){wide=6;shk=6;PX.ring(sx,sy,'#b388ff',160);beep(60,0.5,'sawtooth',0.07);JOY.pop('地陷！','#b388ff')}};
    const A=arena(el,{
      multi:1,btn:(x,y)=>inR(x,y,[300,540,92,92]),tap(x,y){PX.ring(x,y,HSK[skI][3],34);useSk()},
      update(dt){
        left-=dt;if(wide>0)wide-=dt;
        if(skCd>0)skCd-=dt;if(dashT>0)dashT-=dt;
        if(A.ptr.down&&!me.dead){const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy,d=hyp(dx,dy);if(d>6){const sp=Math.min(1,d/50)*(150+me.r)*(1+.08*HU('spd'))*(dashT>0?2.2:1);me.x+=dx/d*sp*dt;me.y+=dy/d*sp*dt}}
        /* 電腦：找最划算的目標、躲大的、追小的 */
        for(const h of H){h.R+=(h.r*(h.me&&wide>0?1.4:1)-h.R)*Math.min(1,dt*10);if(h.dead){h.dead-=dt;if(h.dead<=0){h.dead=0;h.x=80+Math.random()*(WW-160);h.y=80+Math.random()*(WH-160)}continue}
          h.x=clamp(h.x,h.r,WW-h.r);h.y=clamp(h.y,h.r,WH-h.r);if(h.me)continue;
          if((h.think-=dt)<=0){h.think=h.th;let best=-1;h.tx=h.x;h.ty=h.y;
            for(const o of O)if(o.a>=1&&o.fr<h.r*.96&&!o.top){const d=hyp(o.x-h.x,o.y-h.y);if(d<h.rg){
              const sp=o.t==='gold'||o.t==='mimic'||o.t==='tower';const v=h.beh==='glutton'?(o.t==='b'?o.s*o.s*o.s:o.s)/(d+80):h.beh==='thief'&&sp?999/(d+1):h.beh==='sweep'?(o.s<6?3:1)/(d+20):o.s*o.s/(d+50);if(v>best){best=v;h.tx=o.x;h.ty=o.y}}}
            if(best<0){h.tx=clamp(h.x+(Math.random()-.5)*400,40,WW-40);h.ty=clamp(h.y+(Math.random()-.5)*400,40,WH-40)}
            if(h.beh==='assassin'&&!me.dead&&h.r>me.r*1.22&&hyp(me.x-h.x,me.y-h.y)<520){h.tx=me.x;h.ty=me.y}
            for(const q of H)if(q!==h&&!q.dead){const d=hyp(q.x-h.x,q.y-h.y);if((q.r>h.r*1.15||(h.beh==='coward'&&q.r>h.r*.9))&&d<q.r+(h.beh==='coward'?260:150)){h.tx=h.x+(h.x-q.x)*2;h.ty=h.y+(h.y-q.y)*2;break}if(h.beh!=='coward'&&h.r>q.r*1.25&&d<280&&Math.random()<h.sk){h.tx=q.x;h.ty=q.y}}}
          const dx=h.tx-h.x,dy=h.ty-h.y,d=hyp(dx,dy);if(d>.5){const q=Math.min(d,(110+h.r*.8)*h.sk*dt);h.x+=dx/d*q;h.y+=dy/d*q}}
        /* 黑洞互吞 */
        for(const a of H)for(const b of H)if(a!==b&&!a.dead&&!b.dead&&a.r>b.r*1.2&&hyp(a.x-b.x,a.y-b.y)<a.r-b.r*.3){grow(a,b.r*1.6);a.ate++;if(a.me)CT.ho++;b.r=Math.max(b.r0,b.r*.55);b.dead=MODE==='bat'?1e9:2.5;if(MODE==='bat'){b.out=1;if(!b.me){const al=H.filter(h=>!h.out).length;JOY.pop(`${b.nm} 出局！`,b.col,`還剩 ${al} 個黑洞`)}}if(a.me&&b.sk<.7){grow(a,b.r*.8)}
          const [sx,sy]=scr(b.x,b.y);PX.burst(sx,sy,b.col,30,260,4);if(b.me){PX.txt(200,280,`被${a.nm}吞掉了！`,'#ff8fa3',24);beep(160,0.4,'sawtooth',0.06)}else if(a.me){PX.txt(200,280,`吞掉${b.nm}！`,'#ffd166',26);JOY.pop(`吞掉${b.nm}黑洞！`,b.col);beep(1320,0.2,'sine',0.07)}}
        /* 物件：洞不會吸東西，只是把腳下的地拿走。重心還在地上就站得住（稍微歪）；重心懸空、又放得進洞口，就往下掉。
           放不進去的房子和樹會越來越歪，撐不住就倒下崩塌 */
        for(const o of O){
          if(o.t==='b'){if(o.a>0)body(o,dt);continue}
          if(o.a<1){const h=o.by;if(!h||h.dead){o.a=0;continue}/* 自由落體；碰到洞壁才會被推回洞口範圍內 */o.vz+=(h.me?380*(1+.25*HU('pull')):380)*dt;o.z+=o.vz*dt;o.tilt=clamp(o.tilt+o.av*dt,o.fallen?.15:-1.2,o.fallen?3:1.2);
            const sc=o.fallen?Math.abs(Math.sin(o.tilt)):Math.cos(o.tilt),C=Math.cos(o.fd||0),S=Math.sin(o.fd||0),q=o.slip?Math.min(1,dt*7):1;for(const p of HBASE(o)){const u=(p[0]*C+p[1]*S)*sc,v=p[1]*C-p[0]*S,X=o.x+C*u-S*v-h.x,Y=o.y+S*u+C*v-h.y,d=hyp(X,Y);if(d>h.R){o.x-=X*(1-h.R/d)*q;o.y-=Y*(1-h.R/d)*q}}o.a=Math.max(.01,.999-o.z/o.zm);if(o.z>=o.zm){o.a=0;eat(h,o)}continue}
          /* 倒塌：越倒越快，高的慢、矮的快；倒完就躺在地上（被震波震碎的才會變碎塊） */
          if(o.top){o.tt+=dt;o.tilt=Math.min(Math.PI/2,Math.max(o.tilt,0)+o.tt*dt*14/(1+HTALL(o)/60));if(o.tilt>=Math.PI/2){if(hyp(o.x-me.x,o.y-me.y)<me.r*3+60){const [sx,sy]=scr(o.x,o.y);PX.burst(sx,sy,o.brk?o.c||'#aaa':'#cbb79a',18,200,3);beep(o.brk?120:75,0.3,o.brk?'sawtooth':'triangle',0.06);shk=Math.max(shk,Math.min(6,o.s*.25))}if(o.brk)crumble(o);else hLay(o)}continue}
          let near=null,nd=1e9;for(const h of H)if(!h.dead){const d=hyp(o.x-h.x,o.y-h.y)-h.R;if(d<nd){nd=d;near=h}}
          const onRd=o.rd&&o.rd!==-1;
          if(o.t==='man'){o.ph+=dt*(o.flee?16:onRd?8:2);if(!o.flee&&near&&nd<60+near.r*.6&&o.fr<near.r*1.5){o.flee=1;o.rd=-1;if(Math.random()<.3){const [sx,sy]=scr(o.x,o.y);PX.txt(sx,sy-10,'啊！','#fff',12)}}
            if(o.flee&&near){const dx=o.x-near.x,dy=o.y-near.y,d=hyp(dx,dy)||1;o.vx+=(dx/d*90-o.vx)*dt*3;o.vy+=(dy/d*90-o.vy)*dt*3}else if(onRd)hNav(o,dt,CITY)}
          else if(onRd){const slow=o.t==='car'&&near&&nd<80?.35:1;hNav(o,dt*slow,CITY)}
          if(o.t==='rub')o.rot+=dt*2;
          if(o.t==='camel'||o.t==='kangaroo'){o.wd+=dt;o.vx+=Math.cos(o.wd*.3)*6*dt;o.vy+=Math.sin(o.wd*.23)*6*dt}
          if(o.t==='mimic'&&near){const dx=o.x-near.x,dy=o.y-near.y,d=hyp(dx,dy)||1;if(d<220){o.vx+=dx/d*240*dt;o.vy+=dy/d*240*dt}}
          o.vx*=Math.pow(.2,dt);o.vy*=Math.pow(.2,dt);
          if(onRd&&o.rd){o.ox+=o.vx*dt;o.oy+=o.vy*dt;if(Math.abs(o.ox)+Math.abs(o.oy)>10)o.rd=-1}else{o.x=clamp(o.x+o.vx*dt,4,WW-4);o.y=clamp(o.y+o.vy*dt,4,WH-4)}
          if(!near){o.tilt*=.9;continue}
          const fr=o.fr,rest=o.fallen?Math.PI/2:0,ease=(v,k)=>{o.tilt+=(v-o.tilt)*Math.min(1,dt*k)};
          if(nd>o.rr){o.hold=Math.max(0,o.hold-dt);if(o.tilt!==rest)ease(rest,8);continue}
          const [n,tip]=hStand(o,near),fits=fr<=near.R,ang=Math.atan2(near.y-o.y,near.x-o.x);
          if(!o.fallen&&Math.abs(o.tilt)<.06)o.fd=ang;
          /* sp：0＝腳下全空，直直往下墜；±1＝越過洞緣翻進去 */
          const drop=sp=>{o.a=.999;o.by=near;o.z=0;o.vz=0;o.slip=sp;o.tall=o.fallen?o.s:HTALL(o);o.zm=o.tall+near.R*.7+(o.fallen&&sp?o.L*.5:0);o.av=sp?sp*2.6/(1+fr*.02):fr<9?(Math.random()-.5)*2.4:0;if(o.rd)o.rd=-1;if(o.t==='man')o.flee=1;
            if(near.me&&fr>9){const [sx,sy]=scr(o.x,o.y);PX.burst(sx,sy,'#cbb79a',Math.min(16,fr*.5|0),90,2.4);if(fr>14)PX.txt(sx,sy-20,o.t==='b'?'整棟掉下去！':'掉下去！','#ffd166',14)}};
          if(!n){drop(0);continue}
          if(!tip){/* 重心底下還有地：站得穩穩的 */o.hold=Math.max(0,o.hold-dt);ease(rest,8);continue}
          /* 重心懸空：往洞裡傾斜。塞得下就翻進去；底部比洞大就整棟倒下，架在洞口 */
          const sp=o.fallen&&Math.cos(ang-o.fd)<0?-1:1,need=.12+Math.min(.4,fr*.014);o.hold+=dt*(near.me?1+.25*HU('bite'):1);
          if(fits||HTIP(o)&&!o.fallen){ease(rest+sp*Math.min(.32,o.hold*.8),14);if(o.hold>need){if(fits)drop(sp);else{o.top=1;o.tt=0;if(near.me&&o.t==='b'){const [sx,sy]=scr(o.x,o.y);PX.txt(sx,sy-30,'倒下了！','#ffd166',16)}}}}
          else{ease(rest+sp*.12,8);if(near.me&&fr>9&&!o.told&&o.hold>.5){o.told=1;const [sx,sy]=scr(o.x,o.y);PX.txt(sx,sy-24,'太大了，塞不進去！','#ffe27a',14)}}}
        for(let i=O.length-1;i>=0;i--)if(O[i].a<=0)O.splice(i,1);
        /* 鏡頭 */
        cam.x+=(me.x-cam.x)*Math.min(1,dt*8);cam.y+=(me.y-cam.y)*Math.min(1,dt*8);if(shk>.1){cam.x+=(Math.random()-.5)*shk;cam.y+=(Math.random()-.5)*shk;shk*=Math.pow(.02,dt)}cam.z+=((Math.max(.42,Math.min(1.15,24/me.r)))-cam.z)*Math.min(1,dt*2);
        if(done)return;if(fc)fc.sc=[Math.round(me.r*2),Math.round(eatA/tot*100),me.ate,1+H.filter(h=>h.r>me.r).length];
        /* 原作的另外兩種玩法：清城（一個人在時間內吃掉城市的百分比）、生存戰（被吞就出局，活到最後） */
        if(MODE==='solo'){const p=eatA/tot;if(p>=goalP||left<=0){done=1;commit();const ok=p>=goalP,s2=hLoad(),g=Math.round(p*80)+Math.round(me.r*.5);s2.coin+=g;hSave(s2);
            if(ok)A.end(ui,true,left>40?3:2,`吃掉城市 ${Math.round(p*100)}%（目標 ${Math.round(goalP*100)}%）・賺到 ● ${g}`);else A.end(ui,false,0,`吃掉 ${Math.round(p*100)}%，目標 ${Math.round(goalP*100)}%・賺到 ● ${g}`,'時間到')}return}
        if(MODE==='bat'){const al=H.filter(h=>!h.out).sort((a,b)=>b.r-a.r);if(me.out||al.length===1||left<=0){done=1;commit();const win=!me.out&&al[0]===me,s2=hLoad(),g=(win?40:10)+me.ate*8+Math.round(me.r*.5);s2.coin+=g;if(win)s2.wins++;hSave(s2);
            if(win)A.end(ui,true,al.length===1?3:2,`${al.length===1?'最後一個存活的黑洞！':'時間到，存活的黑洞裡你最大'}・吞掉 ${me.ate} 個黑洞・賺到 ● ${g}`);
            else A.end(ui,false,0,`${me.out?'生存戰被吞就出局，先避開大黑洞、把自己養大':'時間到，還有存活的黑洞比你大'}・賺到 ● ${g}`,me.out?'出局了':'差一點')}return}
        const rank=[...H].sort((a,b)=>b.r-a.r);
        const big=rank[0];
        if(!fc&&big.r>=goalR||left<=0){done=1;commit();const pos=rank.indexOf(me)+1;{const s2=hLoad();const g=[40,25,15,10,6,4][pos-1]+Math.round(me.r);s2.coin+=g;if(pos===1){s2.wins++;if(league)s2.lg++}hSave(s2);setTimeout(()=>{const op=$('op');if(op)op.textContent+=`・賺到 ● ${g}${pos===1&&league?`・聯賽升到 Lv ${s2.lg+1}`:''}`},900)}const tbl=rank.map((h,i)=>`${i+1}. ${h.nm} ${Math.round(h.r*2)} 公尺`).join('、');
          if(pos===1)A.end(ui,true,me.r>=rank[1].r*1.25||me.r>=goalR?3:2,`${!fc&&me.r>=goalR?'最先長到目標大小！':'時間到，你最大！'}${tbl}`);
          else A.end(ui,false,0,`你第 ${pos} 名。${tbl}`,!fc&&big.r>=goalR?`${big.nm}先長到目標了`:'時間到，有人比你大')}
      },
      draw(c){
        if(GX12.on()){GX12.hole(c,A,{x:XA,scar:SCAR,free:fc,cam,H,O,WW,WH,GND,me,C:CITY,goalR,left,MODE,eatA,tot,goalP,wide,sk:HSK[skI],skCd,skM:skMax(),T});return}
        const z=cam.z;D.rr(c,0,0,400,640,0,'#0c1628');c.save();c.translate(200-cam.x*z,330-cam.y*z);c.scale(z,z);
        c.drawImage(GND,0,0,WW,WH);
        c.lineWidth=8;c.strokeStyle='#b388ff55';c.strokeRect(0,0,WW,WH);
        /* 黑洞（畫在物件下面，物件會掉進去） */
        for(const h of H){if(h.dead)continue;SP.glow(c,h.x,h.y,h.R*2.1,h.col,.45);HSKIN.draw(c,h.skin,h.x,h.y,h.R,A.t)}
        /* 物件依 y 排序，大樓有高度 */
        const vx0=cam.x-200/z-40,vx1=cam.x+200/z+40,vy0=cam.y-330/z-40,vy1=cam.y+310/z+260;
        const L=O.filter(o=>o.x>vx0&&o.x<vx1&&o.y>vy0&&o.y<vy1).sort((a,b)=>a.y-b.y);
        for(const o of L){if(o.P){c.fillStyle='#08082855';c.beginPath();HBODY.shadow(o.P).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(o.a>=1)c.fill();c.save();HBODY.flat(c,o,hBImg(o),o.by||me);c.restore();continue}c.save();const k=o.a<1&&o.by?hSink(c,o):1,s=o.s*k,x=o.x,y=o.y+(o.a<1?o.z:0);
          c.translate(x,y);hLean(c,o);
          switch(o.t){
            case'b':{const im=hBImg(o),w=im.width/2*k,hh=im.height/2*k;SP.shadow(c,o.bw*.3*k,o.bd*.6*k,o.bw*1.2*k,o.bd*.5*k,.35);c.drawImage(im,-w/2,o.bd*k-hh+2*k,w,hh);break}
            case'rub':{c.rotate(o.rot);c.fillStyle=shade(o.c,-.2);c.fillRect(-s,-s,s*2,s*2);c.fillStyle=o.c;c.fillRect(-s,-s,s*2,s*.8);c.fillStyle='#ffd98a';c.fillRect(-s*.6,-s*.1,s*.4,s*.3);c.fillRect(s*.2,-s*.1,s*.4,s*.3);break}
            case'car':{c.rotate(o.ang||0);const vk=o.vk||'car',two=vk==='moto'||vk==='bike',im=hVImg(vk,o.c,two?o.rid:''),Ls=two||vk==='tuk'||vk==='rick'||vk==='bajaj'?16:({bus:24,dbus:24,tram:25,gtruck:21,truck:21,firetr:23,matatu:20,dolmus:19,amb:20,pickup:20,suv:19,kei:15,beetle:17,cart:14}[vk]||19),sc=2*o.fr*k/Ls;SP.shadow(c,1,2,o.fr*k,o.fr*k*.45,.35);c.drawImage(im,-13*sc,-7*sc,26*sc,14*sc);break}
            case'man':hDrawMan(c,o,s);break;
            case'gold':SP.glow(c,0,0,s*4,'#ffd166',.6);SP.star(c,0,0,s*1.6,'#ffd166',A.t*2);break;
            case'mimic':{const lg=Math.sin(A.t*20)*s*.5;D.ln(c,-s*.6,s,-s*.6+lg,s*1.9,2,'#5a3408');D.ln(c,s*.6,s,s*.6-lg,s*1.9,2,'#5a3408');D.rr(c,-s*1.3,-s,s*2.6,s*2,s*.3,'#b8761e');D.rr(c,-s*1.3,-s,s*2.6,s*.8,s*.3,'#ffd98a');D.ci(c,0,0,s*.3,'#5a3408');break}
            case'tower':SP.glow(c,0,-s,s*3,'#b388ff',.5);D.rr(c,-s*.7,-s*2.6,s*1.4,s*3,s*.3,'#6a4ab0');c.fillStyle='#b388ff';c.beginPath();c.moveTo(0,-s*3.8);c.lineTo(s,-s*2.5);c.lineTo(-s,-s*2.5);c.fill();D.ci(c,0,-s*1.6,s*.35,'#ffe7ff');break;
            default:hDrawProp(c,o,s,A.t)}
          c.restore()}
        for(const h of H){if(h.dead)continue;const y=h.y-h.R*1.45-6;if(!h.me)D.tx(c,h.nm,h.x,y,Math.max(11,h.r*.35),h.col);if(H.length>1&&h===[...H].sort((a,b)=>b.r-a.r)[0])D.tx(c,'👑',h.x,y-(h.me?0:Math.max(11,h.r*.35)),Math.max(12,h.r*.4),'#ffd166')}
        c.restore();
        /* 排行榜與時間 */
        const rank=[...H].sort((a,b)=>b.r-a.r);D.rr(c,10,8,256,22+rank.length*17,12,'#0a1222cc');
        rank.forEach((h,i)=>{const y=24+i*17;D.tx(c,`${i+1}`,22,y,12,'#c8d2e2');D.bar(c,34,y-5,150,10,h.r/goalR,h.col);D.tx(c,`${h.nm}${h.out?'（出局）':h.dead?'（重生）':''}`,190,y,11,h.me?'#fff':'#c8d2e2','left')});
        D.rr(c,270,8,120,40,12,'#0a1222cc');D.tx(c,`${Math.ceil(Math.max(0,left))} 秒`,330,22,16,left<15?'#ff8fa3':'#ffcf8a');D.tx(c,MODE==='solo'?`已吃 ${Math.round(eatA/tot*100)}% / ${Math.round(goalP*100)}%`:MODE==='bat'?`生存戰・剩 ${H.filter(h=>!h.out).length} 個`:`目標 ${Math.round(goalR*2)} 公尺`,330,40,11,MODE==='solo'&&eatA/tot>=goalP?'#8ac926':'#c8d2e2');
        if(wide>0)D.tx(c,`洞口撐大 ${Math.ceil(wide)}`,200,96,14,'#b388ff');
        if(me.dead&&!me.out)D.tx(c,'重生中…',200,330,24,'#ff8fa3');
        {const k=HSK[skI];D.ci(c,346,586,40,'#0a1222cc');c.beginPath();c.moveTo(346,586);c.arc(346,586,40,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-Math.max(0,skCd)/skMax()));c.fillStyle=k[3]+'66';c.fill();D.tx(c,k[0],346,586,15,skCd>0?'#c8d2e2':k[3])}
        if(A.ptr.down){c.save();c.globalAlpha=.5;c.beginPath();c.arc(A.ptr.sx,A.ptr.sy,32,0,7);c.lineWidth=3;c.strokeStyle='#ffffff55';c.stroke();const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy,d=Math.min(32,hyp(dx,dy))/(hyp(dx,dy)||1);D.ci(c,A.ptr.sx+dx*d,A.ptr.sy+dy*d,13,'#ffffff');c.restore()}
        if(A.t<4&&MODE!=='c')D.tx(c,MODE==='solo'?`清城挑戰：${T} 秒內吃掉城市 ${Math.round(goalP*100)}%`:'生存戰：被吞就出局，活到最後的贏',200,550,16,'#ffd166');
        if(A.t<4.5){c.save();c.globalAlpha=Math.min(1,(4.5-A.t)*1.5);D.rr(c,90,150,220,44,14,'#0a1222cc');D.tx(c,`${CITY.T.nm}・${CITY.city}`,200,172,20,'#ffe7a3');c.restore()}
        if(A.t<3)D.tx(c,'一指拖著移動，另一指點哪裡都能放技能',200,580,16,'#fff');
        else if(A.t<6&&MODE!=='solo')D.tx(c,'吞掉比你小的黑洞有額外養分，小心刺客！',200,580,15,'#ffd166');
      }});
    return{_H:H,_O:O,_g:()=>goalR,destroy(){if(!done)commit();A.stop()},gift(){if(A.done)return'';grow(me,me.r*.9);return'黑洞瞬間變大'}};
  }};

