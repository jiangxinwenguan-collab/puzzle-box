/* ===== 晨霧旅團（五之四）：職業、轉職、熟練度、職業武器 MJ =====
   先做守燈劍士與霧行法師，各兩條二轉路線；其他四職只列名字。戰鬥動作在 26w5a。 */
const MJ=(()=>{const S=()=>MD.S,R=Math.random;
const LV1=5,LV2=18,LV3=40,LV4=60;
/* 主角新造型（年年 2026-12-25 同意換上）；0 會退回舊人物 */let FIG=1;
const JOB={
 '':{n:'旅人',w:'sword',c:'#c8d2e0',d:'剛出發的旅人，用基本劍招。',sk:[0,1,2]},
 sword:{n:'守燈劍士',w:'sword',c:'#8ac0ff',rng:'近',wn:'單手劍',sk:[0,1,2],d:'站在最前面，越打燈越亮。',how:'三連斬的第三下打中，會點亮一格燈芯，最多三格。放技能會用掉燈芯，格數越多，範圍和傷害越大。',top:'每格燈芯的效果多一半',
  rt:{guard:{n:'燈壁衛士',c:'#ffe08a',wn:'單手劍加燈盾',sk:[7,8,9],d:'按住「盾」擋招。快被打到的那一下才舉，會直接反擊。',weak:'清怪比較慢',ad:{n:'曙城守護',s:[19,20],t:['學會「萬燈城牆」','學會「燎原反擊」'],d:'把光牆蓋成一座城，擋得越多，還回去越多。'}},blade:{n:'晨斬劍豪',c:'#ff9a7a',wn:'雙手大劍',sk:[10,11,12],d:'按住「蓄」存力，放開才砍，共三段威力。短按是閃避。',weak:'出招慢，揮空有破綻',ad:{n:'曉天劍聖',s:[0,21],t:['蓄力多一段，第三段開始劍氣會往前飛','學會「一線天」'],d:'蓄力多一段，劍氣會自己往前走。'}}}},
 mage:{n:'霧行法師',w:'staff',c:'#c0a0ff',rng:'遠',wn:'長杖',sk:[6,3,4],d:'混合元素，引發大爆炸。',how:'焰、霜、雷輪流放。同一個敵人連續中兩種不同元素，就會引發反應；重複放同一種沒有反應。',top:'元素反應傷害多三成',
  rt:{star:{n:'星霧術士',c:'#8aa8ff',wn:'星杖',sk:[13,15,14],d:'站定詠唱，威力和範圍大很多。走動或被打中會中斷。',weak:'近身很脆',ad:{n:'天河星主',s:[22,23],t:['學會「流星列」','學會「星域」'],d:'星星掉在哪裡，由你決定。'}},weave:{n:'織紋術士',c:'#8af0d8',wn:'紋書和短筆',sk:[16,17,18],d:'邊走邊放法術，走過的地方會留下法陣，最多三個。',weak:'單發傷害低，要會走位',ad:{n:'萬紋織師',s:[0,24],t:['法陣多一個，四個連成更大的方形','學會「紋陣同鳴」'],d:'四個法陣連成一張網，一起唱同一首歌。'}}}}};
const SOON=[['風羽弓手','抓準放箭的瞬間','遠'],['暮影刺客','繞到背後，一口氣打完','近'],['鈴歌師','搖出旋律，和靈獸一起打','中'],['機關匠','擺出機關幫自己打','中']];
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
const WT={sword:{n:'劍',by:'劍士',suf:['長劍','輕劍','闊劍'],set:'之劍'},staff:{n:'杖',by:'法師',suf:['長杖','木杖','晶杖'],set:'之杖'}};
const kind=()=>(JOB[S().job]||JOB['']).w,wt=it=>it.w||'sword',fit=it=>it.s!==0||wt(it)===kind();
const rename=(it,w)=>{const o=WT[wt(it)],n=WT[w];let i=o.suf.findIndex(q=>it.n.endsWith(q));if(it.set!==undefined)it.n=it.n.replace(o.set,n.set);else if(i>=0)it.n=it.n.slice(0,-o.suf[i].length)+n.suf[i];it.w=w;return it};
/* 新武器：多半是自己用的；轉職前只會掉劍 */
const mint=(it,own)=>{if(it.s!==0||it.w)return it;const k=kind();return rename(it,own||!S().job||R()<.75?k:Object.keys(WT).filter(q=>q!==k)[0])};
const cvC=it=>({g:40+it.l*12,o:2}),convert=it=>{const c=cvC(it),s=S();if(s.gold<c.g||s.ore<c.o)return false;s.gold-=c.g;s.ore-=c.o;rename(it,kind());return true};
/* ---------- 換職業：武器各自留著，第一次換會拿到差不多強的練習武器 ---------- */
const set=(j,r)=>{const s=S(),a=kind(),g=s.gear[0];s.job=j;if(r!==undefined)s.rt[j]=r;const b=kind();if(a!==b){if(g)s.jw[a]=g;let n=s.jw[b];delete s.jw[b];if(!n&&g){n=Object.assign({},g,{x:(g.x||[]).map(q=>q.slice()),v:Math.max(6,Math.round(g.v*.9))});delete n.set;delete n.a;n.r=Math.min(2,n.r);n.n=(b==='staff'?'練習長杖':'練習長劍');n.w=b}s.gear[0]=n||null}book(j)};
const canA=()=>S().lv>=LV1,canB=()=>S().job&&S().lv>=LV2,/* 歸燈試煉：60 級（轉生過的人 40 級）、有二轉、熟練度 10 */canR=()=>{const s=S(),j=s.job,b=j&&s.jb[j];return[[s.rn?'40 級':'60 級',s.lv>=(s.rn?LV3:60)],['已經二轉',!!(j&&s.rt[j])],['熟練度 10',!!(b&&b.l>=10)]]};
/* 二轉：兩條都試過，選的那條要通過試煉 */
const okRt=(j,r)=>{const b=book(j),L=Object.keys(JOB[j].rt);return b.r.includes(r)||b.t[r]===2&&L.every(k=>b.t[k])};
const pickRt=(j,r)=>{if(!okRt(j,r))return false;const b=book(j);if(!b.r.includes(r))b.r.push(r);set(j,r);return true};
const call=()=>!T&&(S().lv>=LV1&&!S().job?1:canB()&&!book(S().job).r.length?2:0);
return{JOB,SOON,LV1,LV2,cur,job,route,is,name,list,eq,swapSk,book,mNeed,ml,gain,MP,WT,kind,wt,fit,mint,rename,cvC,convert,set,canA,canB,canR,nova,adv,slots,LV3,LV4,okRt,pickRt,call,try_:t=>{T=t},get T(){return T},get FIG(){return FIG},set FIG(q){FIG=q}}})();
