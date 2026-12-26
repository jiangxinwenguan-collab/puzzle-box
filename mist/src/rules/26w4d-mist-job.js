/* ===== 晨霧旅團（五之四）：職業、轉職、熟練度、職業武器 MJ =====
   六個職業，各兩條二轉路線。劍士、法師的打法在 26w5a，弓手、刺客、鈴歌師、機關匠在 26w5a2。 */
const MJ=(()=>{const S=()=>MD.S,R=Math.random;
const LV1=5,LV2=18,LV3=40,LV4=60;
/* 主角新造型（2026-12-25 換上）；0 會退回舊人物 */let FIG=1;
const JOB={
 '':{n:'旅人',w:'sword',c:'#c8d2e0',d:'剛出發的旅人，用基本劍招。',sk:[0,1,2]},
 sword:{n:'守燈劍士',w:'sword',c:'#8ac0ff',rng:'近',wn:'單手劍',sk:[0,1,2],d:'站在最前面，越打燈越亮。',how:'三連斬的第三下打中，會點亮一格燈芯，最多三格。放技能會用掉燈芯，格數越多，範圍和傷害越大。',top:'每格燈芯的效果多一半',
  rt:{guard:{n:'燈壁衛士',c:'#ffe08a',wn:'單手劍加燈盾',sk:[7,8,9],d:'按住「盾」擋招。快被打到的那一下才舉，會直接反擊。',weak:'清怪比較慢',ad:{n:'曙城守護',s:[19,20],t:['學會「萬燈城牆」','學會「燎原反擊」'],d:'把光牆蓋成一座城，擋得越多，還回去越多。'}},blade:{n:'晨斬劍豪',c:'#ff9a7a',wn:'雙手大劍',sk:[10,11,12],d:'按住「蓄」存力，放開才砍，共三段威力。短按是閃避。',weak:'出招慢，揮空有破綻',ad:{n:'曉天劍聖',s:[0,21],t:['蓄力多一段，第三段開始劍氣會往前飛','學會「一線天」'],d:'蓄力多一段，劍氣會自己往前走。'}}}},
 mage:{n:'霧行法師',w:'staff',c:'#c0a0ff',rng:'遠',wn:'長杖',sk:[6,3,4],d:'混合元素，引發大爆炸。',how:'焰、霜、雷輪流放。同一個敵人連續中兩種不同元素，就會引發反應；重複放同一種沒有反應。',top:'元素反應傷害多三成',
  rt:{star:{n:'星霧術士',c:'#8aa8ff',wn:'星杖',sk:[13,15,14],d:'站定詠唱，威力和範圍大很多。走動或被打中會中斷。',weak:'近身很脆',ad:{n:'天河星主',s:[22,23],t:['學會「流星列」','學會「星域」'],d:'星星掉在哪裡，由你決定。'}},weave:{n:'織紋術士',c:'#8af0d8',wn:'紋書和短筆',sk:[16,17,18],d:'邊走邊放法術，走過的地方會留下法陣，最多三個。',weak:'單發傷害低，要會走位',ad:{n:'萬紋織師',s:[0,24],t:['法陣多一個，四個連成更大的方形','學會「紋陣同鳴」'],d:'四個法陣連成一張網，一起唱同一首歌。'}}}},
 bow:{n:'風羽弓手',w:'bow',c:'#8fd070',rng:'遠',wn:'短弓',sk:[25,26,27],d:'抓準放箭的瞬間。',how:'按住拉弓，弓弦閃光的那一下放開就是滿弓，傷害加倍還會穿過去。太早或太晚只是普通箭。',top:'滿弓的時間長一點',
  rt:{farb:{n:'遠星射手',c:'#a8d8ff',wn:'長弓',sk:[28,29,30],d:'離越遠越痛，要先站好位置。',weak:'被圍住很難受',ad:{n:'萬里星弓',s:[0,61],t:['滿弓的時候，旁邊多飛出兩支箭','學會「星河一線」'],d:'他說那顆星星本來就該往左一點。'}},trapb:{n:'林陷獵手',c:'#ffb060',wn:'短弩',sk:[31,32,33],d:'不用拉弓，邊跑邊連射，地上全是陷阱。',weak:'空地上打單隻王比較慢',ad:{n:'千林獵主',s:[0,62],t:['連環陷多放一個，爆得更大','學會「獵場」'],d:'整片森林都記得他把陷阱放在哪裡，只有他自己忘了。'}}}},
 dusk:{n:'暮影刺客',w:'knife',c:'#c890e8',rng:'近',wn:'雙短刃',sk:[34,35,36],d:'繞到背後，一口氣打完。',how:'每刀留下一個暮印，最多五個。從背後打一次留兩個，再用「引暮」全部引爆。',top:'引爆滿五個印時傷害多三成',
  rt:{moon:{n:'月隱刺客',c:'#a8a0ff',wn:'彎月雙刃',sk:[37,38,39],d:'先隱身，再挑時機出手。',weak:'一次面對一群比較吃力',ad:{n:'無月之主',s:[0,63],t:['背刺一次留三個暮印','學會「月蝕」'],d:'月亮沒有出來。他說是他請月亮休息一天。'}},leaf:{n:'飛葉刺客',c:'#90d870',wn:'葉形飛刃',sk:[40,41,42],d:'飛刃丟出去再收回來，來回各割一次。',weak:'飛刃沒收回來就沒得丟',ad:{n:'秋林葉主',s:[0,64],t:['飛刃從五片變七片','學會「不落葉」'],d:'秋天的時候他最忙，葉子跟飛刃分不清楚。'}}}},
 bell:{n:'鈴歌師',w:'bell',c:'#ffc060',rng:'中',wn:'手鈴',sk:[43,44,45],d:'搖出旋律，和靈獸一起打。',how:'往上揮是高音、橫著揮是中音、往下揮是低音，湊三個音變一首曲子。三高跑得快、三中回體力、三低震開、三種都有靈獸一起上。',top:'曲子的效果多三成',
  rt:{song:{n:'晨詠歌者',c:'#ffe8b0',wn:'鈴杖',sk:[46,47,48],d:'自己少出手，專心接曲子，主要靠靈獸打。',weak:'靈獸沒養好就弱',ad:{n:'百靈唱長',s:[0,65],t:['曲子效果多一半','學會「安可」'],d:'合唱團有一百隻，會看譜的只有牠。'}},fist:{n:'鐘拳武者',c:'#ff9a70',wn:'銅鐘拳套',sk:[49,50,51],d:'每一拳就是一個音，貼身連打湊曲子。',weak:'手短，要一直貼著敵人',ad:{n:'洪鐘拳師',s:[0,66],t:['鐘聲可以多存一格','學會「千鐘齊鳴」'],d:'鄰居說他早上練拳不用鬧鐘。'}}}},
 gear:{n:'機關匠',w:'hammer',c:'#f0b060',rng:'中',wn:'扳手鎚',sk:[52,53,54],d:'擺出機關幫自己打。',how:'打怪會掉零件，用零件擺機關，最多三個。用鎚子敲機關可以升級，也會撐久一點。',top:'機關傷害多三成',
  rt:{turret:{n:'燈砲技師',c:'#ffe080',wn:'肩扛燈砲',sk:[55,56,57],d:'先佈好陣地，再把敵人引進來。',weak:'換地方要重擺',ad:{n:'燈城築師',s:[0,67],t:['機關多擺一個','學會「全城齊射」'],d:'他蓋的城都很小，可是每一座都會回嘴。'}},forge:{n:'爐鎚鐵匠',c:'#ff8050',wn:'爐鎚',sk:[58,59,60],d:'不靠機關，自己衝。爐溫越高越痛，太熱要停下來散熱。',weak:'過熱那幾秒最危險',ad:{n:'熔心鎚王',s:[0,68],t:['過熱散得快一倍，散熱時還會噴火','學會「天火」'],d:'冬天的時候大家都想坐他旁邊。'}}}}};
const SOON=[];
/* 正在試打時用試打的職業，存檔不變 */
let T=null;/* 轉生後照等級一步一步拿回來 */const cur=()=>{if(T)return T;const s=S(),j=s.job||'',r=s.rt[j]||'';return s.rn&&s.lv<LV1?{job:'',rt:''}:{job:j,rt:s.rn&&s.lv<LV2?'':r}},/* 0 還沒轉生、1 轉生了、2 進階二轉 */nova=()=>{const s=S();return!s.rn||T?0:s.lv>=LV3&&cur().rt&&(s.jb[s.job]||{}).ad?2:1},adv=()=>nova()===2?route().ad:null,job=()=>JOB[cur().job]||JOB[''],route=()=>{const c=cur();return c.rt?JOB[c.job].rt[c.rt]:null},is=(j,r)=>{const c=cur();return c.job===j&&(r===undefined||c.rt===r)};
const name=()=>(adv()||route()||job()).n,list=()=>{const a=adv();return job().sk.concat(route()?route().sk:[],a?a.s.filter((q,i)=>q&&(i===0||S().lv>=LV4)):[])},slots=()=>S().rn&&!T?4:3;
const key=()=>{const c=cur();return c.job+(c.rt?'.'+c.rt:'')};
const eq=()=>{if(T)return T.eq;const s=S(),k=key(),L=list();let e=(s.je[k]||[]).filter(i=>L.includes(i));if(!e.length&&route())e=route().sk.slice(0,2).concat(route().ad.s.filter(i=>i&&L.includes(i)));for(const i of L)if(e.length<slots()&&!e.includes(i))e.push(i);return s.je[k]=e.slice(0,slots())};
const swapSk=i=>{const e=eq();if(!list().includes(i)||e.includes(i))return false;e.shift();e.push(i);return true};
/* 熟練度：每個職業分開練，最高 10 */
const book=j=>S().jb[j]=S().jb[j]||{x:0,l:1,tr:0,t:{},r:[]},mNeed=l=>Math.round(14*Math.pow(l,1.5)),ml=j=>{const b=S().jb[j===undefined?cur().job:j];return b?b.l:0};
const gain=n=>{const j=S().job;if(!j||T)return 0;const b=book(j);if(b.l>=10)return 0;b.x+=n;let u=0;while(b.l<10&&b.x>=mNeed(b.l)){b.x-=mNeed(b.l);b.l++;u=b.l}return u};
const MP=[[3,'技能冷卻快 5%'],[6,'技能傷害多 10%'],[10,'']];
/* ---------- 武器：每種職業用自己的，撿到別職的可以請工坊改 ---------- */
const WT={sword:{n:'劍',by:'劍士',suf:['長劍','輕劍','闊劍'],set:'之劍'},staff:{n:'杖',by:'法師',suf:['長杖','木杖','晶杖'],set:'之杖'},bow:{n:'弓',by:'弓手',suf:['長弓','輕弓','獵弓'],set:'之弓'},knife:{n:'刃',by:'刺客',suf:['雙刃','短刃','彎刃'],set:'之刃'},bell:{n:'鈴',by:'鈴歌師',suf:['手鈴','銀鈴','銅鈴'],set:'之鈴'},hammer:{n:'鎚',by:'機關匠',suf:['鐵鎚','輕鎚','重鎚'],set:'之鎚'}};
const kind=()=>(JOB[S().job]||JOB['']).w,wt=it=>it.w||'sword',fit=it=>it.s!==0||wt(it)===kind();
const rename=(it,w)=>{const o=WT[wt(it)],n=WT[w];let i=o.suf.findIndex(q=>it.n.endsWith(q));if(it.set!==undefined)it.n=it.n.replace(o.set,n.set);else if(i>=0)it.n=it.n.slice(0,-o.suf[i].length)+n.suf[i];it.w=w;return it};
/* 新武器：多半是自己用的；轉職前只會掉劍 */
const mint=(it,own)=>{if(it.s!==0||it.w)return it;const k=kind();return rename(it,own||!S().job||R()<.75?k:(L=>L[R()*L.length|0])(Object.keys(WT).filter(q=>q!==k)))};
const cvC=it=>({g:40+it.l*12,o:2}),convert=it=>{const c=cvC(it),s=S();if(s.gold<c.g||s.ore<c.o)return false;s.gold-=c.g;s.ore-=c.o;rename(it,kind());return true};
/* ---------- 換職業：武器各自留著，第一次換會拿到差不多強的練習武器 ---------- */
const set=(j,r)=>{const s=S(),a=kind(),g=s.gear[0];s.job=j;if(r!==undefined)s.rt[j]=r;const b=kind();if(a!==b){if(g)s.jw[a]=g;let n=s.jw[b];delete s.jw[b];if(!n&&g){n=Object.assign({},g,{x:(g.x||[]).map(q=>q.slice()),v:Math.max(6,Math.round(g.v*.9))});delete n.set;delete n.a;n.r=Math.min(2,n.r);n.n='練習'+WT[b].suf[0];n.w=b}s.gear[0]=n||null}book(j)};
const canA=()=>S().lv>=LV1,canB=()=>S().job&&S().lv>=LV2,/* 歸燈試煉：60 級（轉生過的人 40 級）、有二轉、熟練度 10 */canR=()=>{const s=S(),j=s.job,b=j&&s.jb[j];return[[s.rn?'40 級':'60 級',s.lv>=(s.rn?LV3:60)],['已經二轉',!!(j&&s.rt[j])],['熟練度 10',!!(b&&b.l>=10)]]};
/* 二轉：兩條都試過，選的那條要通過試煉 */
const okRt=(j,r)=>{const b=book(j),L=Object.keys(JOB[j].rt);return b.r.includes(r)||b.t[r]===2&&L.every(k=>b.t[k])};
const pickRt=(j,r)=>{if(!okRt(j,r))return false;const b=book(j);if(!b.r.includes(r))b.r.push(r);set(j,r);return true};
const call=()=>!T&&(S().lv>=LV1&&!S().job?1:canB()&&!book(S().job).r.length?2:0);
return{JOB,SOON,LV1,LV2,cur,job,route,is,name,list,eq,swapSk,book,mNeed,ml,gain,MP,WT,kind,wt,fit,mint,rename,cvC,convert,set,canA,canB,canR,nova,adv,slots,LV3,LV4,okRt,pickRt,call,try_:t=>{T=t},get T(){return T},get FIG(){return FIG},set FIG(q){FIG=q}}})();
