/* ===== 晨霧旅團（五之三）：屬性、精英、詞綴、套裝、天氣、研究、成就 MX ===== */
const MX=(()=>{const {RG}=MW,S=()=>MD.S,R=Math.random,hv=(k)=>S().gear.reduce((a,g)=>a+(g&&g.x?g.x.filter(q=>q[0]===k).reduce((s,q)=>s+q[1],0):0),0);
/* ---------- 四種屬性 ---------- */
const EL=[{n:'焰',c:'#ff8a4a',d:'灼燒，持續受傷'},{n:'霜',c:'#9ad8ff',d:'變慢，再累積就結凍'},{n:'雷',c:'#ffe45a',d:'電到旁邊的敵人'},{n:'葉',c:'#8fe07a',d:'纏住，受到的傷害增加'}];
/* [弱點, 不怕, 習性] 習性：0 白天 1 晚上 2 下雨 3 起霧 4 下雪 */
const WK={slime:[0,3,3],boar:[1,2,0],shroom:[0,3,2],wisp:[1,0,1],frogm:[2,1,2],crab:[2,0,0],beetle:[1,2,0],golem:[3,0,3],wolf:[0,1,1],icegolem:[0,1,4],gold:[2,3,3],tanuki:[0,3,0],parasol:[0,1,2],pcrab:[2,1,2],ink:[2,3,1],lion:[3,0,0],shard:[2,1,0],mcrab:[2,1,0],ember:[1,0,0],puff:[1,0,3],obsid:[3,0,1],gwolf:[0,2,1],ram:[2,1,0],tumble:[0,3,0],rider:[3,0,1],weasel:[1,2,3],bscorp:[1,0,0],sfin:[2,0,3],jar:[1,3,1],mbug:[3,2,0],guard:[3,0,1],armo:[2,1,0],thorn:[0,3,2],hwolf:[0,2,1],garg:[3,0,1],tins:[2,1,3]},WB=[[0,3],[0,3],[2,1],[3,0],[0,1],[2,1],[2,1],[1,0],[1,2],[1,0],[0,1]],HN=['白天','晚上','下雨時','起霧時','下雪時'];
const NOTE={slime:'把掉在地上的東西都吞進去，生氣時會跳起來砸人。',boar:'跑起來就停不住，記得往旁邊閃，不要往後退。',shroom:'白天都在打瞌睡，下雨才有精神噴孢子。',wisp:'替迷路的人提燈，現在連自己也迷路了。',frogm:'喜歡泡在淺水裡，跳得比看起來遠。',crab:'把落下的櫻花瓣黏在殼上，誰也不准碰。',beetle:'捲成一顆球衝過來，撞到東西才會停。',golem:'動作慢，但被牠踩到很痛。',wolf:'夜裡一起行動，會先繞一圈再撲過來。',icegolem:'站在雪裡不動時，看起來就像一塊冰。',tanuki:'躲在竹叢裡假裝是竹子，走近才會撲出來。',parasol:'撐開的傘擋得住正面，繞到旁邊，或等牠收傘出招。',pcrab:'總是兩隻一起，一左一右包過來。',ink:'吐出來的墨會弄花畫面，記得先打牠。',lion:'被打痛就縮成石頭，等牠鬆開再打，那時最怕痛。',shard:'剩一半體力會分出兩個假的，一碰就碎。',mcrab:'把鏡片背在身上，以為這樣就沒人看得到牠。',ember:'滾過來很燙，倒下後會爆開，別站太近。',puff:'溫泉的熱氣變的，會讓天上落下熱水。',gwolf:'先繞著你跑一圈，找到空隙才撲上來。',ram:'低頭就是要撞了，被頂到會飛得很遠。',tumble:'滾得越久越大團，趁牠還小先打散。',rider:'守著石屏關的石人，只會直直衝，往旁邊閃就好。',weasel:'專偷旅人的曦幣，偷到就跑，追上去能全部拿回來。',obsid:'冷掉的岩漿，走路很慢，拳頭很重。',bscorp:'尾巴上掛著一口鐘。聽到噹一聲，就是要砸下來了。',sfin:'在沙子裡游泳，只露出一片鰭。鑽進沙裡的時候打不太到。',jar:'住在罐子裡，罐子破了才肯好好說話，可是牠說的都是壞話。',mbug:'殼亮得像鏡子，招式打在正面會彈回來。繞到旁邊，或用普通攻擊。',guard:'永遠兩個一組。倒下一個，另一個會把他扶起來，要一起打倒。',armo:'裡面沒有人。打到一半頭會掉下來，頭還會在旁邊指揮身體。',thorn:'頭上的玫瑰每天要擦三次。會在地上種一圈荊棘，踩到很痛。',hwolf:'月亮越圓牠越有精神，白天就只是一隻想睡覺的大狗。',garg:'白天是石頭，打不太動也跑不快；晚上會飛，也比較怕痛。',tins:'打一打就會停下來，自己伸手轉背上的鑰匙。那時候打牠最痛。',gold:'膽子很小，看到人就跑。追得到算你厲害。'};
const PE={fox:0,owl:1,moth:2,sheep:3,frog:3,deer:2,koi:1,buffalo:3,jelly:1,capy:0,eagle:2,pony:0,sfox:1,camel:3,hedg:3,stag:3};
/* ---------- 精英特性 ---------- */
const TR={fire:{n:'炎紋',c:'#ff7a3a',d:'每隔幾秒在你腳下放火圈'},bolt:{n:'落雷',c:'#ffe45a',d:'四周會落下雷'},armor:{n:'厚甲',c:'#b8c4d8',d:'先打破護甲，屬性攻擊破得快'},swift:{n:'迅捷',c:'#8af0d0',d:'跑得快、出招也快'},leech:{n:'吸取',c:'#ff6a9a',d:'打中你會回復體力'},swarm:{n:'召群',c:'#c8a0ff',d:'剩一半體力時叫同伴來'},boom:{n:'爆裂',c:'#ff9a5a',d:'倒下後會爆開，快離開'}},TK=Object.keys(TR);
const traits=n=>{const L=TK.slice(),o=[];while(o.length<n)o.push(L.splice(R()*L.length|0,1)[0]);return o};
/* ---------- 詞綴 ---------- */
const AX={atk:['攻擊','%',6,10],hp:['體力','%',8,14],crit:['爆擊率','%',3,5],cdm:['爆擊傷害','%',12,20],skd:['技能傷害','%',8,14],cdr:['技能冷卻','%',4,7],run:['移動','%',3,5],dr:['受到傷害','%',3,5],sta:['屬性累積','%',15,25],pet:['靈獸傷害','%',10,18],gold:['曦幣','%',12,20],luck:['掉寶','%',8,14]},AK=Object.keys(AX),neg={cdr:1,dr:1};
const ax=(it,no=[])=>{const L=AK.filter(k=>!(it.x||[]).some(q=>q[0]===k)&&!no.includes(k)),k=L[R()*L.length|0],a=AX[k],big=it.r>=3&&R()<.22;return[k,Math.round((a[2]+R()*(a[3]-a[2]))*(.85+Math.min(.45,it.l*.012))*(big?1.5:1)*10)/10,big?1:0]};
const fill=it=>{const n=[0,1,2,3,3][it.r];it.x=[];for(let i=0;i<n;i++)it.x.push(ax(it));if(it.s===0&&it.r>0&&(it.r>1||R()<.55)&&it.e===undefined)it.e=R()*4|0;return MJ.mint(it)};
const axT=q=>`${AX[q[0]][0]} ${neg[q[0]]?'-':'+'}${q[1]}%`;
const rrC=it=>({g:Math.round((90+it.l*22)*Math.pow(1.35,it.rr||0)),o:4+(it.rr||0)*2});
const reroll=(it,i)=>{const c=rrC(it),s=S();if(s.gold<c.g||s.ore<c.o)return false;s.gold-=c.g;s.ore-=c.o;it.rr=(it.rr||0)+1;const o=it.x[i][0];it.x[i]=ax(it,[o]);return true};
/* ---------- 套裝：對應五隻王 ---------- */
const BM=['咕嚕的露珠','苔冠枝角','朝暮的鱗','將軍的岩核','狼王霜羽','千燈燈芯','鏡影碎片','熔殼片','蒼鬃','日蝕甲片','橡實勳章'],BC=['#8ad8ff','#8fd47a','#ffc0e0','#ff9a5a','#d4ecff','#ffd080','#cfeefa','#ff8a5a','#8af0e0','#ffc45a','#e0b050'];
const SET=[{n:'晨露',e:1,d:['體力 +15%','放技能後回復 8% 體力']},{n:'苔冠',e:3,d:['屬性累積 +40%','被纏住的敵人再多受 25% 傷害']},{n:'暮潮',e:2,d:['技能冷卻快 10%','完美閃避後，一招技能馬上能用']},{n:'赤將',e:0,d:['攻擊 +12%','連打第三下會震裂地面']},{n:'霜狼',e:1,d:['爆擊率 +10%','擊倒後 3 秒跑得快、打得快']},{n:'河燈',e:0,d:['技能傷害 +12%','技能連放越多，冷卻越快，最多快 30%']},{n:'長風',e:2,d:['移動 +8%、爆擊率 +6%','下馬後第一擊傷害加倍，一定爆擊']},{n:'日環',e:0,d:['攻擊 +8%、屬性累積 +20%','白天攻擊再 +18%；晚上每 5 秒回復 3% 體力']},{n:'橡冠',e:3,d:['體力 +14%、攻擊 +8%','每 9 秒長出一面橡木盾，擋掉一次傷害，擋到時震開附近的敵人']}],/* 套裝用哪隻王的素材 */SB=i=>i>5?i+2:i,SP=['之劍','戰衣','長靴','徽記'];
const cnt=i=>S().gear.filter(g=>g&&g.set===i).length,has4=i=>cnt(i)>=4,has2=i=>cnt(i)>=2;
const piece=(i,s,l)=>{const it={s,r:4,l,v:MD.val(s,4,l,1+R()*.05),n:SET[i].n+SP[s],set:i};if(s===0)it.e=SET[i].e;fill(it);if(s===0&&!MJ.fit(it))MJ.rename(it,MJ.kind());it.a=MD.AFF[R()*MD.AFF.length|0].k;return it};
const setNeed=i=>ME.gearM(i),setG=i=>400+RG[i].lv*90,canSet=i=>(S().bm[SB(i)]|0)>=4&&ME.can(setNeed(i))&&S().gold>=setG(i);
const forgeSet=(i,s)=>{if(!canSet(i))return null;S().bm[SB(i)]-=4;setNeed(i).forEach(([k,n])=>S().mat[k]-=n);S().gold-=setG(i);S().made++;return piece(i,s,Math.max(RG[i].lv+4,S().lv+1))};
/* 全部加起來 */const sum=()=>{const o={};for(const k of AK)o[k]=hv(k);if(has2(0))o.hp+=15;if(has2(1))o.sta+=40;if(has2(2))o.cdr+=10;if(has2(3))o.atk+=12;if(has2(4))o.crit+=10;if(has2(5))o.skd+=12;if(has2(6)){o.run+=8;o.crit+=6}if(has2(7)){o.atk+=8;o.sta+=20;if(has4(7)&&MX.sunny)o.atk+=18}if(has2(8)){o.hp+=14;o.atk+=8}const b=S().bath;if(b&&b.t>0)o[b.k]+=b.v;return o};
/* 一件裝備大概值多少，用來比較 */const W={atk:1.1,hp:.8,crit:1.6,cdm:.5,skd:.6,cdr:.8,run:.4,dr:1.3,sta:.3,pet:.3,gold:.15,luck:.2};const worth=it=>it.v*(1+(it.x||[]).reduce((a,q)=>a+q[1]*W[q[0]],0)*.012+(it.a?.06:0)+(it.e!==undefined?.05:0)+(it.set!==undefined?.10+.07*cnt(it.set):0));
/* ---------- 天氣：晴、雨、霧、雪 ---------- */
const WX=[{n:'晴',d:''},{n:'下雨',d:'雷變強、焰變弱'},{n:'起霧',d:'霧裡的魔物比較多'},{n:'下雪',d:'霜變強'}];
const elK=(e,w)=>w===1?(e===2?1.3:e===0?.7:1):w===3?(e===1?1.3:1):1;
const likes=(k,day,w)=>{const h=WK[k]?WK[k][2]:0,nt=day>.68||day<.03;return h===0?!nt&&w!==1:h===1?nt:h===2?w===1:h===3?w===2:w===3};
/* ---------- 魔物研究 ---------- */
const RT=[['打倒 10 隻',10,k=>S().kill[k]|0],['打中弱點 20 次',20,k=>(S().rs[k]||[0,0])[0]],['完美閃避牠的招式 3 次',3,k=>(S().rs[k]||[0,0])[1]]];
const know=k=>RT[0][2](k)>=10||RT[1][2](k)>=5,rs=(k,i)=>{if(!k||!WK[k])return;const s=S(),q=s.rs[k]=s.rs[k]||[0,0];q[i]++};
const rsDone=()=>Object.keys(WK).reduce((a,k)=>a+RT.filter(q=>q[2](k)>=q[1]).length,0);
/* ---------- 經驗 ---------- */
const xpK=l=>{const d=l-S().lv;return d>0?1+Math.min(.3,.06*d):d<-4?Math.max(.25,1-.09*(-d-4)):1};
/* ---------- 成就 ---------- */
const all=o=>Object.values(o).reduce((a,b)=>a+b,0),ACH=[['初次出發','打倒 10 隻魔物',10,()=>all(S().kill)],['草原好手','打倒 200 隻魔物',200,()=>all(S().kill)],['千霧散盡','打倒 1500 隻魔物',1500,()=>all(S().kill)],['點燈的人','點亮 3 座晨燈塔',3,()=>S().tow.filter(q=>q).length],['五燈齊明','點亮全部晨燈塔',5,()=>S().tow.filter(q=>q).length],['王者之友','擊敗 5 次王',5,()=>all(S().boss)],['霧中獵人','打倒 20 隻精英',20,()=>S().el|0],['巨影','打倒 3 次世界王',3,()=>S().wb|0],['看穿','完美閃避 30 次',30,()=>S().pf|0],['化學課','打出 40 次屬性反應',40,()=>S().re|0],['小小動物園','收集 4 種靈獸',4,()=>new Set(S().pets.map(p=>p.k)).size],['罕見的顏色','收集 3 隻稀有配色',3,()=>S().pets.filter(p=>p.r).length],['尋寶人','打開 15 個寶箱',15,()=>Object.keys(S().chest).length],['一箱不漏','打開 30 個寶箱',30,()=>Object.keys(S().chest).length],['跑商新手','任一聚落名聲 2 級',2,()=>Math.max(...S().rep.map((_,t)=>ME.rl(t)))],['五地商人','五個聚落都有 3 級名聲',5,()=>S().rep.filter((_,t)=>ME.rl(t)>=3).length],['巧手','製作 5 件裝備',5,()=>S().made|0],['整套','穿齊 4 件同一套裝',4,()=>Math.max(...SET.map((_,i)=>cnt(i)))],['研究員','完成 15 項魔物研究',15,()=>rsDone()],['見多識廣','讀到 14 頁見聞',14,()=>ME.lore()]];
const ach=()=>{const s=S(),L=[];ACH.forEach((a,i)=>{if(!s.ach[i]&&a[3]()>=a[2]){s.ach[i]=1;s.amber+=3;L.push(a)}});const d=rsDone();if(d>(s.rd|0)){s.amber+=d-s.rd;L.push(['魔物研究','完成一項研究']);s.rd=d}return L};
return{EL,WK,WB,HN,NOTE,PE,TR,traits,AX,ax,axT,fill,rrC,reroll,BM,BC,SB,SET,SP,cnt,has2,has4,piece,setNeed,setG,canSet,forgeSet,sum,worth,WX,elK,likes,RT,know,rs,get CAP(){return S().rn?80:60},xpK,ACH,ach}})();
