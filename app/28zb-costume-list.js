/* ===== 華服目錄與取得規則（衣箱）=====
   編號＝存檔欄位 cs，也＝cos/編號-名字.js 的檔名開頭；只能往後加，不能改號。cos/ 裡還沒有檔案的不會出現在遊戲裡。
   稀有度 r：0 普通（乾淨素雅）1 稀有（刺繡、織邊）2 史詩（金線、寶石、多層次）3 傳說（再加會動的光效）。看的是華麗程度，不是文化高低。
   怎麼拿 h：d 衣箱抽（重複換布料，布料可指定兌換）｜p 季節通行證（稀有第 25 階、史詩第 45 階，每季輪一套）
            f:節日 當次節慶代幣（普通 10、稀有 20、史詩 40、傳說 80）｜c:件數 收藏奇物達到件數。p／f／c 是限定，不進衣箱，也不能用布料換。 */
{
const SER=['極致華麗','中國歷代','日本','韓國','東南亞','南亞與草原','西亞','非洲','歐洲','美洲與大洋洲','台灣','職業工種'];
/* [名稱, 稀有度, 系列, 怎麼拿, 介紹, 光效(種類,色,色)] */
const DATA=[null,
['織金花月',2,1,'d','中國・明代：立領對襟襖配馬面裙，裙上兩道織金橫襴'],
['流水秋菊',2,2,'d','日本：振袖和服，流水與菊花從下襬往上開，左襟在上'],
['八刃寬袍',2,7,'d','奈及利亞・約魯巴：Agbada 三件式寬袍，領口與口袋滿繡'],
['金絲緋影',2,5,'d','印度：Sherwani 長外衣，腰果花金繡配頭巾'],
['星穹天衣',3,0,'d','原創：夜空漸層大裙，背後一輪星環',['star','#ffe9a8','#a9c4ff']],
['曜日聖裝',3,0,'d','原創：白金長外衣與緋紅披風，背後一輪日冕',['ember','#ffd97a','#ff9a5a']],
['深海珊瑚',3,0,'d','原創：珍珠、珊瑚與水波薄紗長裙',['bubble','#c8fff6','#ffb8c8']],
['霜晶雪冕',3,0,'f:xm','原創：冰晶肩飾與白毛披風',['snow','#ffffff','#bfe4ff']],
['熔金龍鱗',3,0,'c:160','原創：層層金鱗的禮裝鎧甲',['ember','#ffc24a','#ff6a3a']],
['夜薔薇',2,0,'d','原創：黑紅蕾絲層裙與薔薇刺繡'],
['機關孔雀',2,0,'p','原創：黃銅齒輪與孔雀尾羽拖襬'],
['琉璃花窗',2,0,'d','原創：彩色玻璃拼花長袍'],
['花間晚照',3,1,'d','中國・唐代：高腰襦裙配大袖衫與披帛',['petal','#ffc2d0','#ffe2b0']],
['雨過青瓷',0,1,'d','中國・宋代：直領對襟褙子，素雅青瓷色'],
['玄紋長引',1,1,'d','中國・漢代：曲裾深衣'],
['竹林清風',0,1,'d','中國・魏晉：寬袖長衫'],
['蝶落金粉',2,1,'f:cny','中國・清代：寬滾邊氅衣，蝴蝶與花'],
['夏夜螢火',0,2,'f:qx','日本：夏日浴衣'],
['松間月',1,2,'d','日本：羽織配袴'],
['紅梅重色',3,2,'c:130','日本・平安時代：十二單，層層疊色',['petal','#ffb0c4','#fff0d8']],
['杏花春水',0,3,'d','韓國：短上衣配高腰長裙的韓服'],
['翠羽唐衣',3,3,'d','韓國：唐衣配金箔長裙，不用王室龍鳳補子',['gold','#ffe08a','#8affd0']],
['墨笠書生',1,3,'p','韓國：書生長袍配黑笠'],
['金蓮舞影',3,4,'d','泰國：織金筒裙配披肩巾與金飾',['gold','#ffe08a','#ffb84a']],
['茉莉晨光',1,4,'d','泰國：長袖絲上衣配筒裙'],
['荷風五身',1,4,'d','越南：五身襖'],
['蝶袖鳳梨紗',0,4,'d','菲律賓：蝶袖禮服'],
['孔雀迴旋',3,5,'d','印度：Lehenga 大圓裙，鏡片與金繡',['star','#8affea','#ffd97a']],
['靛染流雲',0,5,'d','印度：靛藍紗麗'],
['蒼原烈風',1,5,'d','蒙古：Deel 長袍配腰帶'],
['鬱金香庭',3,6,'d','土耳其・鄂圖曼：織金 Kaftan，鬱金香紋',['petal','#ff9aa8','#ffe08a']],
['薔薇細密畫',1,6,'d','波斯：長袍配腰帶'],
['高原白棉',0,7,'d','衣索比亞：白棉長裙，彩色織邊'],
['阿特拉斯之夜',3,7,'d','摩洛哥：雙層禮袍配金腰帶',['star','#ffd97a','#8ad8ff']],
['鏡廳薔薇',3,8,'d','法國・18 世紀：法式長袍，背後箱褶',['gold','#ffe6b0','#ffc8da']],
['雪國金穗',2,8,'d','俄羅斯：Sarafan 配頭冠'],
['高地風笛',1,8,'d','蘇格蘭：高地禮服，自創格紋'],
['霧都茶會',2,8,'d','英國・維多利亞時代：後撐裙'],
['紅裙響板',1,8,'d','西班牙：佛朗明哥舞裙'],
['山谷牧歌',0,8,'d','阿爾卑斯：圍裙裝'],
['橄欖月桂',0,8,'d','古希臘：垂褶長衣'],
['銀扣騎士',3,9,'d','墨西哥：Charro 騎士禮服，滿排銀扣',['star','#ffffff','#ffd97a']],
['亮片花裙',1,9,'d','墨西哥：China Poblana 亮片裙'],
['爵士流蘇',0,9,'d','美國・1920 年代：流蘇舞裙'],
/* 第二批（45～74） */
['鳳棲雲夢',2,1,'d','中國・戰國楚地：直裾袍，鳳鳥花枝滿繡、寬錦緣'],
['金帳明珠',3,1,'d','中國・元代：織金大袍配高高的姑姑冠',['gold','#ffe08a','#ff9a8a']],
['策馬長風',2,1,'p','中國・明代：曳撒配寬簷大帽，雲與海浪紋'],
['霓虹夜曲',1,1,'d','中國・民國 1930 年代：斜襟盤釦旗袍，玉蘭繡'],
['藍衫歲月',0,10,'d','台灣・客家：大襟藍衫，闌干花邊與反折袖口'],
['霜紋裃影',1,2,'d','日本・江戶：武家肩衣與袴，自創霜花紋'],
['櫻道晨讀',0,2,'d','日本・大正：箭羽紋小袖配女學生袴'],
['水月紅羅',2,3,'d','韓國・高麗：金泥雲紋紅羅大袖衣配長裙'],
['爪哇晨紗',1,4,'d','印尼・爪哇：可巴雅上衣配蠟染裙'],
['金塔暮色',0,4,'d','緬甸：短上衣配波浪紋筒裙'],
['蓮池金緯',2,4,'d','柬埔寨：織金桑博配斜披肩巾'],
['雲谷虹織',1,5,'d','不丹：旗拉長裙，肩上一對銀扣'],
['月下茉香',0,5,'d','巴基斯坦：長衫、寬褲與長披巾'],
['絲路流火',2,5,'d','烏茲別克：絣織絲袍配繡花小帽'],
['沙海金紗',3,6,'d','阿拉伯海灣：滿繡金線的薄紗大袍',['star','#ffe08a','#9affd8']],
['尼羅晨曦',3,7,'c:190','古埃及：細褶白亞麻配彩珠寬領與蓮花',['gold','#ffe08a','#8fe8ff']],
['兩河流蘇',1,6,'d','美索不達米亞：一層層流蘇的長衣'],
['長街白袍',0,8,'d','古羅馬：斯托拉長衣配披裹'],
['碧海寬袍',2,7,'d','塞內加爾：大寬袍，滿版領口刺繡與高頭巾'],
['大地泥染',1,7,'p','馬利：泥染棉布衣裙，圖樣原創'],
['林間春宴',0,8,'d','歐洲・中世紀：合身長衣配垂袖'],
['翡冷翠之春',2,8,'d','義大利・文藝復興：高腰錦緞長裙，綁帶袖'],
['玫瑰宮廷',3,8,'d','英國・伊莉莎白時代：輪狀大皺領與珍珠錦緞',['petal','#ffb0c0','#fff0d0']],
['峽灣銀扣',1,8,'d','挪威：羊毛背心裙、花卉繡與銀飾'],
['麥浪紅繡',0,8,'d','烏克蘭：紅繡襯衫、織裙與花冠'],
['多瑙金繩',2,8,'d','匈牙利：金繩扣禮服外衣，肩披毛邊短外套'],
['雲端花裙',1,9,'d','秘魯・安地斯：多層寬裙、短外套與花邊平帽'],
['千褶白浪',3,9,'d','巴拿馬：滿繡白紗波耶拉，金鍊與顫珠頭飾',['gold','#ffe6a0','#ffffff']],
['彭巴草原',0,9,'d','阿根廷・高卓：寬褲、斗篷與寬腰帶'],
['扶桑海風',0,9,'d','夏威夷：荷洛庫長裙，花環自創'],
['赤焰逆行',1,11,'d','消防員：反光條消防衣、頭盔與氣瓶'],
['白帽掌勺',0,11,'d','廚師：雙排釦廚師服、圍裙與高帽'],
['晨光守護',0,11,'d','醫護：白袍、刷手服與聽診器'],
['藍圖工匠',0,11,'d','工程師：反光背心、安全帽與工具腰帶'],
['稻浪斗笠',0,11,'d','農夫：格子衫、吊帶工作褲與斗笠'],
['星海漫步',3,11,'d','太空人：發光線路太空衣與星雲披風',['star','#bfe8ff','#ffe9a8']],
['爐火千錘',1,11,'d','鐵匠：鉚釘皮圍裙、護腕與鐵鎚'],
['醒木春秋',0,11,'d','說書人：長衫馬褂與摺扇'],
['長路鏢旗',2,11,'p','鏢師：勁裝披風、斗笠與背後鏢旗'],
['怒海羅盤',2,11,'d','航海家：金邊長外套、三角帽與羅盤'],
['霓裳琵琶',3,11,'d','宮廷樂師：高腰羅裙、長披帛與琵琶',['gold','#ffe6a0','#ffc8d8']],
['雲上航線',1,11,'d','機師：金線肩章制服與大盤帽'],
['雪羽足尖',2,11,'d','芭蕾舞者：羽毛圓盤舞裙與水晶頭冠'],
['午夜戲法',2,11,'d','魔術師：燕尾服、星空披風與高禮帽'],
['霧巷追蹤',1,11,'d','偵探：風衣、格紋圍巾與呢帽'],
['極速彎道',1,11,'d','賽車手：拼色賽車服與護目鏡']];
const RN=['普通','稀有','史詩','傳說'],RC=['#b8c4d6','#6fc3ff','#c99aff','#ffc84a'],ODDS=[60,30,8.5,1.5],P3=30,P1=100,COST=120,DUP=[1,3,10,30],PRICE=[15,40,120,400],FT=[10,20,40,80],PT=[0,25,45,0];
const FN={cny:'新春團圓祭',qx:'七夕鵲橋節',xm:'聖誕星燈節'};
const L=DATA.map((d,id)=>d&&{id,n:d[0],r:d[1],s:d[2],h:d[3],t:d[4],fx:d[5]});
/* 換色款：編號＝原款＋1000（換色）／＋2000（換色加暗花，普通和稀有升一級）。原款在衣箱裡的，換色款也在衣箱裡；其他一律有原款就能用布料染 */
const DYE=[0,8,20,60,200];for(const[b,d]of Object.entries(window.COS_DYE||{})){const o=L[b];if(!o)continue;for(const k of[1,2]){const id=+b+k*1000,r=k===2&&o.r<2?o.r+1:o.r;L[id]={id,n:o.n+'・'+d[k*2-2],r,s:o.s,h:k===1&&o.h==='d'?'d':'y',t:o.t,fx:o.fx,b:+b}}}
const kin=id=>[id%1000,id%1000+1000,id%1000+2000].filter(has);
const has=id=>!!(L[id]&&(window.COS_FILES||{})[id%1000]),all=()=>L.filter(o=>o&&has(o.id)),pool=r=>all().filter(o=>o.h==='d'&&o.r===r);
const st=()=>{const M=META.M;if(!M.cb||typeof M.cb!=='object')M.cb={};const c=M.cb;if(!c.own)c.own={};for(const k of['cl','p3','p1','n'])c[k]=c[k]|0;return c};
const own=id=>!id||!!st().own[id];
/* 一抽：先看保底，再看機率；同稀有度裡每一套機會一樣 */
function roll(rnd){const c=st();c.n++;c.p3++;c.p1++;let x=rnd()*100,r=0;for(const k of[3,2,1]){if(x<ODDS[k]){r=k;break}x-=ODDS[k]}if(c.p1>=P1)r=3;else if(c.p3>=P3&&r<2)r=2;if(r>=2)c.p3=0;if(r===3)c.p1=0;
  const p=pool(r),o=p[Math.floor(rnd()*p.length)],dup=own(o.id);if(dup)c.cl+=DUP[r];else c.own[o.id]=1;return{id:o.id,r,dup,cl:dup?DUP[r]:0}}
const ready=()=>[0,1,2,3].every(r=>pool(r).length);
function draw(k,rnd){const M=META.M;if(!ready()||M.dust<COST*k)return null;M.dust-=COST*k;const out=[];for(let i=0;i<k;i++)out.push(roll(rnd||Math.random));META._sv();return out}
const price=o=>o.h==='y'?DYE[o.r+1]:PRICE[o.r],can=id=>{const o=L[id];return has(id)&&!own(id)&&(o.h==='d'||o.h==='y'&&own(o.b))};
function buy(id){const o=L[id],c=st();if(!can(id)||c.cl<price(o))return false;c.cl-=price(o);c.own[id]=1;META._sv();return true}
/* 通行證：這一季輪到哪一套 */
const passOf=(r,s)=>{const p=all().filter(o=>o.h==='p'&&o.r===r);return p.length?p[((s|0)%p.length+p.length)%p.length]:null};
/* 限定款：條件到了就送，永久保留 */
function sync(){const M=META.M,c=st(),got=[];const give=o=>{if(o&&!c.own[o.id]){c.own[o.id]=1;got.push(o.id)}};
  if(M.sz&&M.sz.s!=null){const t=Math.floor((M.sz.pt|0)/120);for(const r of[1,2])if(t>=PT[r])give(passOf(r,M.sz.s))}
  const n=META.CUR.filter(q=>(M.cu[q.id]|0)>0).length;for(const o of all()){const[k,v]=o.h.split(':');if(k==='c'&&n>=+v)give(o);if(k==='f'&&M.fs&&M.fs.id&&String(M.fs.id).replace(/\d+$/,'')===v&&(M.fs.t|0)>=FT[o.r])give(o)}
  if(got.length)META._sv();return got}
function how(id){const o=L[id],[k,v]=o.h.split(':'),M=META.M;if(k==='d')return`衣箱抽取，或用 ${PRICE[o.r]} 布料指定兌換`;
  if(k==='y')return own(o.b)?`有原款，用 ${price(o)} 布料就能染`:`先拿到原款「${L[o.b].n}」，再用 ${price(o)} 布料染`;
  if(k==='c')return`收藏 ${v} 件奇物就送（目前 ${META.CUR.filter(q=>(M.cu[q.id]|0)>0).length} 件）`;
  if(k==='f'){const on=M.fs&&String(M.fs.id||'').replace(/\d+$/,'')===v;return`${FN[v]}限定：當次節慶集到 ${FT[o.r]} 個節慶代幣${on?`（目前 ${M.fs.t|0} 個）`:''}`}
  const now=passOf(o.r,M.sz&&M.sz.s);return now&&now.id===id?`本季星軌通行證第 ${PT[o.r]} 階（目前第 ${Math.min(50,Math.floor((M.sz.pt|0)/120))} 階）`:`星軌通行證第 ${PT[o.r]} 階獎勵，之後的季節會輪到`}
window.COSD={kin,price,can,L,SER,RN,RC,ODDS,P3,P1,COST,DUP,PRICE,has,all,pool,st,own,roll,draw,buy,sync,how,ready,passOf};
/* 傳說款的動態光效：畫在人物上面一層。x,y＝腳底中心，h＝人物高 */
window.COSFX=(c,x,y,h,id,t)=>{const o=L[id];if(!o||!o.fx)return;const[k,a,b]=o.fx,n=h<110?7:18,f=v=>v-Math.floor(v);c.save();c.translate(x,y);
  for(let i=0;i<n;i++){const s1=f(Math.sin(i*12.99)*43758.5),s2=f(Math.sin(i*78.23)*24634.6),sp=.10+.12*s2,p=f(t*sp+s1),up=k==='ember'||k==='bubble'||k==='gold';let X=(s2-.5)*.95+Math.sin(t*1.3+i*2)*.03,Y=up?p*1.12:1.12-p*1.12,A=Math.min(1,p*5,(1-p)*4),r=h*(.008+.010*s1);
    if(k==='star'){X=(s2-.5)*1.05;Y=.06+s1*1.02;A=Math.max(0,Math.sin(t*(1.2+s2*1.6)+i*1.7))**3;r*=1.5}
    c.save();c.translate(X*h*.62,-Y*h);c.globalAlpha=A*.95;c.fillStyle=i%3?a:b;
    if(k==='star'||k==='gold'){c.globalCompositeOperation='lighter';const q=r*(k==='star'?1.9:1.2);c.beginPath();for(let j=0;j<8;j++){const w=j*Math.PI/4,d=j%2?q*.16:q;c.lineTo(Math.sin(w)*d,Math.cos(w)*d)}c.fill();c.globalAlpha*=.35;c.beginPath();c.arc(0,0,q*.55,0,7);c.fill()}
    else if(k==='petal'){c.rotate(t*1.2+i);c.scale(1,.45+.4*Math.sin(t*2+i));c.beginPath();c.moveTo(0,-r*1.5);c.bezierCurveTo(r*1.5,-r,r,r*1.3,0,r*1.5);c.bezierCurveTo(-r,r*1.3,-r*1.5,-r,0,-r*1.5);c.fill()}
    else if(k==='bubble'){c.globalAlpha*=.8;c.lineWidth=Math.max(.6,r*.22);c.strokeStyle=i%3?a:b;c.beginPath();c.arc(0,0,r*1.25,0,7);c.stroke();c.beginPath();c.arc(-r*.4,-r*.45,r*.28,0,7);c.fill()}
    else{if(k==='ember')c.globalCompositeOperation='lighter';c.beginPath();c.arc(0,0,r*.75,0,7);c.fill();c.globalAlpha*=.3;c.beginPath();c.arc(0,0,r*1.7,0,7);c.fill()}
    c.restore()}c.restore()};
}
