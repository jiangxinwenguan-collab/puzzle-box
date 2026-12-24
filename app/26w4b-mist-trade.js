/* ===== 晨霧旅團（五之二）：物資、製作、各地買賣、聚落名聲、見聞錄 ME =====
   幣：曦幣 S.gold、晶石 S.ore、霧珀 S.amber。物資 S.mat[id]。行情每 20 分鐘遊玩時間換一次，不靠時鐘、不催人。 */
const ME=(()=>{const {RG}=MW,CAP=99;
/* k：0 植物 1 礦石 2 魔物素材 3 特產（只能買賣） */
const G=[
 ['夜露草',0,0,12,'#8fd47a'],['溪紋石',0,1,14,'#9fb4bc'],['史萊姆膠',0,2,13,'#7fd8a8'],
 ['燈苔',1,0,22,'#7fe0c0'],['霧木炭',1,1,25,'#8a7f90'],['菇傘粉',1,2,24,'#e09a78'],
 ['櫻瓣',2,0,34,'#ffb0cc'],['湖珠',2,1,39,'#a8dcf4'],['亮殼片',2,2,37,'#f0a890'],
 ['沙棘果',3,0,50,'#ffa04a'],['赤岩鐵',3,1,58,'#d0704a'],['滾岩甲',3,2,55,'#b88a68'],
 ['雪絨花',4,0,74,'#eef4ff'],['冰心晶',4,1,86,'#9cd8ff'],['霜牙',4,2,80,'#d4e0f4'],
 ['草編帽',0,3,46,'#e4c878'],['螢燈',1,3,84,'#ffd870'],['櫻茶',2,3,125,'#f490b4'],['赤陶杯',3,3,180,'#e07850'],['雪鈴',4,3,260,'#c8e4ff']].map((q,i)=>({i,n:q[0],rg:q[1],k:q[2],p:q[3],c:q[4]}));
const of=(rg,k)=>k===3?15+rg:rg*3+k,KN=['植物','礦石','魔物素材','特產'];
/* 五個聚落：npc 是在遊戲裡的編號（0 露婆婆 1 阿鎚 2 布布，之後是各地商人） */
const TOWN=[
 {n:'旅團營地',f:'晨霧旅團',npc:2,who:'布布',pre:0,say:'今天想帶什麼走？越遠的地方賣得越貴喔。'},
 {n:'燈苔村',f:'守燈會',npc:3,who:'苔爺爺',pre:10,say:'燈亮了，客人才走得到這裡。看看吧。'},
 {n:'櫻渡市集',f:'渡船商會',npc:4,who:'櫻緣',pre:4,say:'價錢都寫在牌子上，公道，不二價。'},
 {n:'赤岩工坊',f:'赤岩工坊',npc:5,who:'赤鈴',pre:7,say:'石頭會說話。好石頭，才配好價錢。'},
 {n:'聽雪祠',f:'聽雪人',npc:6,who:'白榆',pre:11,say:'雪下得慢，價錢也不急。坐一下再走。'}];
/* 聚落之間多遠：0 本地 1 隔壁 2 遠方 */
const AD=[[0,1],[0,2],[0,3],[1,2],[2,3],[2,4]],far=(a,b)=>a===b?0:AD.some(q=>q[0]===a&&q[1]===b||q[0]===b&&q[1]===a)?1:2,FF=[.62,1.04,1.40];
const S=()=>MD.S,RL=[0,60,180,420,850,1600],rl=t=>{const v=S().rep[t]|0;let l=0;while(l<5&&v>=RL[l+1])l++;return l};
const EP=1200,ep=()=>Math.floor(S().play/EP),left=()=>EP-S().play%EP,hs=(a,b,c)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const mk=()=>{const s=S();if(!s.mk||s.mk.e!==ep())s.mk={e:ep(),b:{},s:{}};return s.mk};
/* 今天的行情：.82～1.22；每個聚落每次有一樣外地貨缺貨，高價收 */
const want=t=>{const L=G.filter(g=>g.rg!==t&&(S().tow[g.rg]||g.rg===0));return L.length?L[Math.floor(hs(ep(),t,77)*L.length)].i:-1};
const wave=(t,i)=>.82+.40*hs(ep(),t*31+7,i);
const mid=(t,i)=>G[i].p*FF[far(t,G[i].rg)]*wave(t,i);
const buyP=(t,i)=>Math.max(1,Math.round(mid(t,i)*(1-.02*rl(t))));
const sellP=(t,i)=>Math.max(1,Math.round(mid(t,i)*(want(t)===i?1.35:.86)*(1+.02*rl(t))*Math.pow(.965,mk().s[t+'_'+i]|0)));
const stock=(t,i)=>Math.max(0,(G[i].k===3?6+rl(t)*2:8+rl(t))-(mk().b[t+'_'+i]|0));
const goods=t=>[of(t,3),of(t,0),of(t,1),of(t,2)];
const have=i=>S().mat[i]|0,add=(i,n=1)=>{S().mat[i]=Math.min(CAP,have(i)+n)};
const rep=(t,n)=>{const a=rl(t);S().rep[t]=(S().rep[t]|0)+n;const b=rl(t);if(b>a){S().amber+=2+b;return b}return 0};
/* 一趟能背的特產有限，名聲越高背越多 */
const cargo=()=>12+S().rep.reduce((a,_,t)=>a+rl(t)*2,0),load=()=>[15,16,17,18,19].reduce((a,i)=>a+have(i),0);
const buy=(t,i,n=1)=>{const s=S();let c=0,up=0;for(;c<n;c++){const p=buyP(t,i);if(!stock(t,i))return{c,up,why:c?'':'賣完了，下次行情再來'};if(s.gold<p)return{c,up,why:c?'':'曦幣不夠'};if(G[i].k===3?load()>=cargo():have(i)>=CAP)return{c,up,why:c?'':'背不下了'};s.gold-=p;add(i);mk().b[t+'_'+i]=(mk().b[t+'_'+i]|0)+1;up=rep(t,1)||up}return{c,up,why:''}};
const sell=(t,i,n=1)=>{const s=S();let c=0,g=0,up=0;for(;c<n&&have(i)>0;c++){const p=sellP(t,i);s.gold+=p;g+=p;s.mat[i]--;mk().s[t+'_'+i]=(mk().s[t+'_'+i]|0)+1;const far_=far(t,G[i].rg);if(G[i].k===3&&far_)up=rep(t,2+far_)||up;else if(c%2===0)up=rep(t,1)||up}return{c,g,up}};
/* ---------- 製作：馬上做好，不用等 ---------- */
const FOOD=[
 {k:'heal',n:'晨露湯',d:'10 分鐘內慢慢回復體力',m:[[0,2],[2,1]]},{k:'atk',n:'獵人燉鍋',d:'10 分鐘內攻擊 +15%',m:[[5,2],[6,2]],t:1},{k:'luck',n:'尋寶茶',d:'10 分鐘內更容易掉好東西',m:[[6,2],[9,1]],t:2},{k:'run',n:'暖身糖',d:'10 分鐘內移動 +12%、爆擊 +6%',m:[[9,1],[12,2]],t:3},{k:'snack',n:'靈獸點心',d:'下一次抓靈獸，成功率 +25%',m:[[3,2],[0,2]]}];
const can=m=>m.every(([i,n])=>have(i)>=n),use=m=>m.forEach(([i,n])=>S().mat[i]-=n);
const cook=f=>{if(!can(f.m))return false;use(f.m);const s=S();if(f.k==='snack')s.snack++;else s.buff={k:f.k,t:600,n:f.n};return true};
const gearM=(rg)=>[[of(rg,1),4],[of(rg,2),4],[of(rg,0),2]],gearG=rg=>120+RG[rg].lv*45,tier=()=>{let b=0;S().tow.forEach((q,i)=>{if(q&&RG[i].lv>RG[b].lv)b=i});return b};
const forge=(rg,s)=>{const m=gearM(rg),g=gearG(rg);if(!can(m)||S().gold<g)return null;use(m);S().gold-=g;const it=MD.roll(Math.max(RG[rg].lv+2,Math.min(S().lv,RG[rg].lv+4)),rg,2,s);S().made++;return it};
/* 珍品櫃：只收霧珀 */
const RARE=[{k:'gear',n:'指定部位的稀有裝備',a:12,r:1},{k:'snack',n:'靈獸點心 三份',a:4,r:0},{k:'ore',n:'晶石 二十顆',a:5,r:0},{k:'bm',n:'王的素材 兩個',a:14,r:2,d:'從已經打敗過的王裡隨機一種'},{k:'deer',n:'星角鹿的線索',a:10,r:2,d:'下一次遇到的靈獸一定是星角鹿'}];
/* ---------- 見聞錄：世界觀一點一點讀到 ---------- */
const st=()=>S(),LORE=[
 [()=>1,'曦嶼','島上有五座晨燈塔。老人說，燈亮著，顏色就在。'],
 [()=>st().q>0,'最後的守燈人','露婆婆年輕時守過草原的燈。燈熄那天，她把燈芯藏進圍裙，一藏就是三十年。'],
 [()=>st().tow[0],'和霧鯨的約定','三百年前燈匠和霧鯨朝暮說好：島民每天點燈，牠吃掉夜裡的霧，傍晚再吐成晚霞。'],
 [()=>st().boss[0],'咕嚕的身世','咕嚕原本是營地養來洗碗的小史萊姆。吃了太多霧，才忘記自己愛乾淨。'],
 [()=>st().tow[1],'守燈會','苔爺爺的祖先造了五座塔。商路斷了以後，守燈會不再讓外人靠近，連修塔的油也不收。'],
 [()=>st().boss[1],'苔冠巨鹿','牠背上的苔每年春天換一次。村裡的孩子都在牠的影子下睡過午覺。'],
 [()=>rl(1)>=2,'斷掉的油路','點一座燈要五樣東西：草芯、燈苔油、湖珠鏡、赤岩鐵架、冰心晶。少一個聚落，燈就點不起來。'],
 [()=>st().tow[2],'渡船商會','櫻緣的外婆立下規矩：價錢要寫在牌子上，讓最不會算數的人也看得懂。'],
 [()=>rl(2)>=2,'最後一次大市集','三十年前的秋天，五個聚落在湖邊談晶石的價錢。談了三天，最後每個人都從不同的路離開。'],
 [()=>st().tow[3],'兩姊弟','赤鈴和阿鎚在工坊一起長大。斷路那天阿鎚正在草原送貨，從此沒有回去過。'],
 [()=>st().boss[3],'赤岩將軍','牠是工坊的守門石像，只記得一道命令：不讓任何人帶走晶石。沒有人來告訴牠，仗早就不用打了。'],
 [()=>rl(3)>=2,'晶石的真相','晶石會發光，是因為霧鯨的晚霞落在石頭裡。大家搶的，其實是牠送的禮物。'],
 [()=>st().tow[4],'聽雪人','白榆的祠裡有一面牆，寫滿每一天的天色。最近三十年，每天都是同一個字：灰。'],
 [()=>rl(4)>=2,'白榆的筆記','「那年先說要漲價的不是峽谷，是我們。」這一頁被撕下來過，又黏了回去。'],
 [()=>st().boss[4],'霜冠狼王','牠追著霧跑，是想把牠的狼群從霧裡找回來。'],
 [()=>st().boss[2],'朝暮','霧鯨醒了。傍晚的天邊出現三十年來第一道晚霞，五個聚落的人都抬起頭。'],
 [()=>st().boss[2]&&st().rep.every((_,t)=>rl(t)>=3),'新的大市集','五個聚落的人又在湖邊坐下來。這一次，牌子上的價錢是大家一起寫的。']];
const lore=()=>LORE.filter(q=>q[0]()).length;
return{G,KN,of,TOWN,far,rl,RL,ep,left,want,wave,buyP,sellP,stock,goods,have,add,rep,cargo,load,buy,sell,FOOD,can,cook,gearM,gearG,tier,forge,RARE,LORE,lore,CAP}})();
