/* ===== v27 遊戲畫面放大：邊框變細、功能鍵移到上方同一排、加暫停 ===== */
(()=>{const st=document.createElement('style');st.id='v27';st.textContent=`
#play.scr{padding:calc(env(safe-area-inset-top) + 6px) calc(env(safe-area-inset-right) + 6px) max(6px,calc(env(safe-area-inset-bottom) - 16px)) calc(env(safe-area-inset-left) + 6px)!important}
#play .top{min-height:44px!important;padding:4px 6px!important;margin:0!important;gap:6px!important;border-radius:18px!important}
#play .top .rb{width:34px!important;height:34px!important;min-width:0!important;min-height:0!important;padding:0!important;border-radius:50%!important;flex:none!important;box-shadow:0 0 0 1.5px #ffd98a,0 0 0 3px #7a4a0e,0 3px 0 #10123a!important}
#play .top .rb svg{width:17px;height:17px}
#play .top .t{font-size:16px!important;min-width:0}
#play .top .t small{font-size:11px!important;line-height:1.5}
#play .top .mv{font-size:12px!important;padding:3px 8px!important;min-width:0!important;box-shadow:0 2px 0 #6a55c8!important}
#play .tools{display:flex;gap:7px;flex:none;align-items:center}
#play #reset{color:#fff}
#tip{margin:4px 0 0!important;font-size:12px!important;padding:2px 12px!important}
#tip:empty{display:none!important}
#play #stage,#play[data-w] #stage{margin:6px 0 4px!important;padding:3px!important;border-radius:16px!important;box-shadow:0 0 0 1.5px #ffd98acc,0 0 0 3px #5a3408,0 10px 24px #000a!important}
#play #stage::after,#play[data-w] #stage::after{background:none!important;box-shadow:inset 0 0 24px #0008!important}
#play #stage:has(.cv),#play[data-w] #stage:has(.cv){padding:0!important;margin:5px 0 2px!important;box-shadow:none!important;background:transparent!important}
#play .cv,#play[data-w] .cv{border-radius:12px!important;box-shadow:0 0 0 1.5px #ffd98acc,0 0 0 3px #5a3408,0 10px 24px #000a!important}
#play .bar{gap:8px!important;margin-top:2px!important}
#play .bar:not(:has(button:not([hidden]))){display:none!important}
#play .bar button,#play[data-w] .bar button{min-height:40px!important;font-size:14px!important;padding:0 10px!important;justify-content:center!important;gap:6px!important}
#play .bar svg,#play[data-w] .bar svg{width:28px!important;height:28px!important;padding:6px!important}
#pz{position:fixed;inset:0;z-index:20;display:none;align-items:center;justify-content:center;background:#050a14b0;padding:24px}
#pz.on{display:flex}
#pz .pzc{width:100%;max-width:280px;padding:22px 20px;border-radius:24px;text-align:center;background:linear-gradient(170deg,#242a6a,#161830 65%);box-shadow:0 0 0 2.5px #ffd98a,0 0 0 5px #7a4a0e,0 20px 60px #000a;animation:up .2s ease-out}
#pz h2{margin:0 0 16px;font-size:22px;color:#ffe9b8;letter-spacing:.1em}
#pz .pzb{display:block;width:100%;margin:10px 0 0;min-height:46px;border-radius:999px;font-weight:900;font-size:16px;color:#ffe9b8;background:linear-gradient(180deg,#2e3478,#1a1d4a);box-shadow:0 0 0 2px #ffd98a,0 4px 0 #0a0c26}
#pz .pzb.go{background:linear-gradient(180deg,#ffe78a,#ffab1f);color:#4a2600;box-shadow:0 0 0 2px #fff8,0 4px 0 #a35c08}
`;document.head.appendChild(st)})();
/* ===== v36 星軌工坊：全遊戲共同目標（星塵、連鎖、四館共鳴、天文台修復、委託、奇物收藏、成就、排行榜） ===== */
const META=(()=>{
  const {WINGS,WING_IDS,registerWing}=window.__W;
  const MK='puzzlebox.meta',DAY=864e5;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hsh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
  const dstr=t=>{const d=new Date(t||Date.now());return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  const moId=t=>{const d=new Date(t||Date.now());return`${d.getFullYear()}-M${String(d.getMonth()+1).padStart(2,'0')}`};
  const wkInfo=t=>{const d=new Date(t||Date.now());d.setHours(0,0,0,0);const wd=(d.getDay()+6)%7;const mon=new Date(d.getTime()-wd*DAY);
    const th=new Date(mon.getTime()+3*DAY),y=th.getFullYear(),j1=new Date(y,0,4),w=1+Math.round(((th-j1)/DAY-3+((j1.getDay()+6)%7))/7);
    return{id:`${y}-W${String(w).padStart(2,'0')}`,start:mon.getTime()}};
  let M={};try{M=JSON.parse(localStorage.getItem(MK)||'{}')||{}}catch(e){M={}}
  const D0={dust:0,life:0,stage:0,sand:0,pity:0,wE:{},cu:{},fr:{},ach:{},st:{},q:{},wk:{},ch:{c:0,last:'',t:0,ws:[],got:[],intro:0},boxes:0,title:'',cs:{},uf:{},reb:0,bx:{},lg:{d:'',n:0},sz:{},szh:[],xt:[],fs:{},fk:{}};
  for(const k in D0)if(M[k]===undefined||M[k]===null)M[k]=JSON.parse(JSON.stringify(D0[k]));
  if(!Array.isArray(M.ch.got))M.ch.got=[];
  const S=M.st;['wins','three','runs','res','maxChain','qd','endlMin','streak','bestStreak','lucky','night','bigday','frag','asm','ups','szSet','szAlb','fkN'].forEach(k=>S[k]=S[k]||0);S.g=S.g||{};S.days=S.days||{};if(M.xp===undefined)M.xp=M.life|0;if(!M.born)M.born=Date.now();
  const sv=()=>{try{localStorage.setItem(MK,JSON.stringify(M))}catch(e){}};

  /* ---------- 奇物收藏：四館各 12 件（普通 6、稀有 3、史詩 2、傳說 1） ---------- */
  const RAR=[['普通','#b9c8e4'],['稀有','#4cc9f0'],['史詩','#c77dff'],['傳說','#ffd166']];
  const CDEF={
    observatory:[['🔭','黃銅望遠鏡'],['📜','古星圖'],['🌙','月相盤'],['🧭','航海羅盤'],['⏳','星砂沙漏'],['🪐','小土星儀'],['🌠','流星標本'],['🔮','預言水晶球'],['🗝️','天穹鑰匙'],['🌌','銀河瓶'],['☄️','彗星尾羽'],['🌟','星核羅盤']],
    alchemy:[['🧪','試管組'],['⚗️','蒸餾瓶'],['🍄','螢光菇'],['🌿','月光草'],['🧂','星鹽罐'],['🍯','琥珀蜜'],['💎','翡翠原石'],['🐚','歌唱貝殼'],['🌈','虹彩藥水'],['🔥','不滅火種'],['🦋','蝶翼粉'],['💠','賢者之石']],
    clockwork:[['⚙️','黃銅齒輪'],['🔩','精工螺絲'],['🔧','調音扳手'],['🕰️','老座鐘'],['🔑','發條鑰匙'],['🧲','馬蹄磁石'],['🤖','發條人偶'],['🚂','蒸汽小火車'],['📡','星訊天線'],['🦉','機械貓頭鷹'],['🎶','自鳴音樂盒'],['♾️','永動擺']],
    sandbox:[['🛡️','橡木盾'],['🗡️','短劍'],['🏹','獵弓'],['🎯','箭靶'],['🧨','爆竹'],['🪄','見習魔杖'],['🐺','狼牙項鍊'],['🏰','城堡模型'],['🐎','木馬騎兵'],['🦄','獨角獸角'],['🥚','龍蛋'],['👑','龍晶王冠']]};
  /* v40：每館再加 4 個系列（各 10 件：普通 4、稀有 3、史詩 2、傳說 1），全部改成「碎片 → 集滿 → 組合」 */
  const SDEF={
    observatory:[['四季星空',[['🌸','春夜星籤'],['🎐','夏夜風鈴'],['🍁','秋分星燈'],['❄️','冬夜雪晶'],['🏮','七夕燈籠'],['🎑','賞月團扇'],['🌤️','晨昏線儀'],['🌈','極光緞帶'],['🌅','永晝之窗'],['🌗','日月雙子鏡']]],
      ['行星巡禮',[['🪨','隕石碎片'],['🔴','火星紅砂'],['🌕','滿月瓷盤'],['🔵','海王藍珠'],['🧊','冥王冰核'],['🛰️','老式衛星'],['🚀','紙摺火箭'],['🌍','地球儀擺件'],['☀️','太陽琉璃燈'],['🕳️','黑洞墨水瓶']]],
      ['星座手帖',[['🐏','牡羊銅鈴'],['🐂','金牛角杯'],['👯','雙子吊飾'],['🦀','巨蟹貝扣'],['🦁','獅子徽章'],['⚖️','天秤小秤'],['🦂','天蠍琥珀'],['🎯','射手星靶'],['🐐','魔羯角笛'],['🏺','寶瓶聖杯']]],
      ['觀測站雜貨',[['📓','觀星筆記'],['🖋️','星墨鋼筆'],['🕯️','守夜蠟燭'],['☕','熬夜咖啡杯'],['🧣','星紋圍巾'],['🔦','紅光手電筒'],['📷','長曝相機'],['📐','六分儀'],['🗺️','全天星圖卷軸'],['👁️','天眼透鏡']]]],
    alchemy:[['花草圖鑑',[['🌹','血月玫瑰'],['🌻','向陽花'],['🍀','四葉幸運草'],['🌵','沙漠仙人掌'],['🪷','夜光蓮'],['🌾','黃金麥穗'],['🌺','火焰扶桑'],['🎋','許願竹'],['🌲','雪松結晶'],['🌳','世界樹苗']]],
      ['晶礦原石',[['🧱','紅土磚'],['🔷','藍晶片'],['🔶','橙晶塊'],['🫧','泡泡水晶'],['💍','月長石戒'],['📿','黑曜念珠'],['🪩','鏡面球晶'],['⚱️','龍血砂甕'],['❄️','永凍冰晶'],['🌋','熔岩之心']]],
      ['藥舖瓶罐',[['🧴','潤喉糖漿'],['🫙','醃星果罐'],['🍵','安神茶'],['🧋','珍珠藥奶'],['🍷','葡萄靈液'],['🥛','月光牛奶'],['🍶','清酒靈瓶'],['🫖','永沸茶壺'],['🧉','雙生藥壺'],['💊','不老仙丹']]],
      ['奇異生物',[['🐌','螢光蝸牛'],['🐸','雨蛙'],['🐞','七星瓢蟲'],['🐝','蜜蜂女王'],['🦎','火蜥蜴'],['🦔','刺蝟藥師'],['🐙','墨水章魚'],['🦚','孔雀羽'],['🐉','小翠龍'],['🪶','不死鳥羽']]]],
    clockwork:[['機械玩具',[['🪀','溜溜球'],['🪁','風箏機'],['🎲','機關骰'],['🧸','發條小熊'],['🪆','套娃機構'],['🎠','旋轉木馬'],['🚁','竹蜻蜓機'],['🛸','飛碟模型'],['🎰','幸運拉霸'],['🤹','雜耍機器人']]],
      ['工匠工具',[['🔨','木槌'],['🪛','起子'],['🪚','手鋸'],['📏','鋼尺'],['🧰','老工具箱'],['⛓️','精鋼鏈條'],['🗜️','老虎鉗'],['🔬','精密放大鏡'],['🛠️','大師工具組'],['⚒️','雷神鍛錘']]],
      ['交通模型',[['🚲','腳踏車'],['🛵','小綿羊'],['🚗','金龜車'],['🚌','鐵皮巴士'],['⛵','帆船'],['🚡','纜車'],['🚃','路面電車'],['✈️','螺旋槳機'],['🚢','蒸汽郵輪'],['🎈','星際熱氣球']]],
      ['電氣研究',[['💡','燈泡'],['🔋','電池'],['🔌','插頭'],['📟','呼叫器'],['📻','真空管收音機'],['☎️','轉盤電話'],['⏰','雙鈴鬧鐘'],['🎛️','控制面板'],['📠','傳真機'],['⚡','閃電瓶']]]],
    sandbox:[['騎士裝備',[['🪖','鐵盔'],['🥾','皮靴'],['🧤','鐵手套'],['🧥','旅人披風'],['🪓','戰斧'],['🔱','三叉戟'],['⚔️','雙劍'],['🪬','護身符'],['🐴','戰馬徽章'],['🗿','巨像之首']]],
      ['怪物戰利品',[['🦴','骷髏骨'],['🕸️','蜘蛛網'],['🦇','蝙蝠翼'],['🐍','蛇鱗'],['👻','幽靈燈'],['🧟','殭屍手套'],['🐲','龍鱗'],['👹','鬼面具'],['🦑','海妖觸手'],['💀','魔王頭骨']]],
      ['冒險行囊',[['🎒','背包'],['🍖','烤肉'],['🧀','乳酪'],['🍞','乾糧'],['🪢','攀岩繩'],['⛺','帳篷'],['🪵','營火柴'],['🪙','古金幣'],['📯','號角'],['💰','龍窟寶藏']]],
      ['遊樂嘉年華',[['🎪','馬戲帳篷'],['🎟️','門票'],['🍭','棒棒糖'],['🍿','爆米花'],['🎡','摩天輪'],['🎢','雲霄飛車'],['🎭','雙面面具'],['🎆','煙火筒'],['🎇','仙女棒'],['🏆','星軌獎盃']]]]};
  const RBY=i=>i<6?0:i<9?1:i<11?2:3,RBS=i=>i<4?0:i<7?1:i<9?2:3;
  const CUR=[],SER=[];
  for(const w in CDEF){const s0={id:w.slice(0,3)+'S0',w,n:'初代珍藏',items:[]};SER.push(s0);
    CDEF[w].forEach(([e,n],i)=>{const c={id:w.slice(0,3)+i,w,e,n,r:RBY(i),s:s0.id};CUR.push(c);s0.items.push(c)});
    SDEF[w].forEach(([sn,list],si)=>{const se={id:w.slice(0,3)+'S'+(si+1),w,n:sn,items:[]};SER.push(se);
      list.forEach(([e,n],i)=>{const c={id:`${w.slice(0,3)}${si+1}_${i}`,w,e,n,r:RBS(i),s:se.id};CUR.push(c);se.items.push(c)})})}
  const CURM={},SERM={};CUR.forEach(c=>CURM[c.id]=c);SER.forEach(x=>SERM[x.id]=x);
  const WN=w=>CUR.filter(c=>c.w===w).length;
  const LEG={obs11:'連鎖加成上限 +3',alc11:'重複碎片換到的星砂 ×2',clo11:'失敗時連鎖只扣 1，不會減半',san11:'無盡類遊戲星塵 +30%'};
  const hasC=id=>(M.cu[id]|0)>0,owned=()=>CUR.filter(c=>hasC(c.id)).length,legN=()=>CUR.filter(c=>c.r===3&&hasC(c.id)).length;
  const S0=w=>SERM[w.slice(0,3)+'S0'].items;
  const setN=w=>S0(w).filter(c=>c.r===0).every(c=>hasC(c.id)),setF=w=>S0(w).every(c=>hasC(c.id));
  const serDone=x=>x.items.every(c=>hasC(c.id)),serN=w=>SER.filter(x=>x.w===w&&!/S0$/.test(x.id)&&serDone(x)).length;
  const FRAG=[3,8,16,30],FSAND=[1,2,3,6],FCOST=[4,6,10,16],DUP=[1,3,8,25],PITY=40;
  const frN=id=>M.fr[id]|0,ready=c=>!hasC(c.id)&&frN(c.id)>=FRAG[c.r],readyL=()=>CUR.filter(ready);
  /* v70 奇物升星：收藏後再撿碎片升 ★2～★5（每升一星需要的碎片越來越多） */
  const starOf=c=>hasC(c.id)?1+(M.cs[c.id]|0):0,upNeed=c=>FRAG[c.r]*starOf(c)*2,upReady=c=>hasC(c.id)&&starOf(c)<5&&(M.uf[c.id]|0)>=upNeed(c),actL=()=>CUR.filter(c=>ready(c)||upReady(c));
  const upTot=()=>CUR.reduce((a,c)=>a+(hasC(c.id)?(M.cs[c.id]|0):0),0);
  function upgrade(c,quiet){if(!upReady(c))return false;M.uf[c.id]=0;M.cs[c.id]=(M.cs[c.id]|0)+1;S.ups=(S.ups|0)+1;
    if(!quiet){toast(`「${c.n}」升到 ★${starOf(c)}！`,starOf(c)>=5?'滿星！星塵永久加成又多一點':'星塵永久 +0.05%',RAR[c.r][1]);beep(784,.08);beep(1175,.16,'sine',.06,.09)}return true}
  // 舊存檔轉換：原本整件的奇物照樣保留，之後一律改掉碎片
  if(!M.cv){const n=owned();M.cv=2;if(n)M.cvMsg=n;}
  function assemble(c,quiet){if(!ready(c))return false;M.fr[c.id]=0;M.cu[c.id]=1;S.asm=(S.asm|0)+1;
    if(!quiet){toast('組成「'+c.n+'」！',RAR[c.r][0]+'奇物'+(serDone(SERM[c.s])?`・${SERM[c.s].n}系列收齊！`:''),RAR[c.r][1]);beep(660,.08);beep(990,.16,'sine',.06,.09);
      if(c.r>=2)try{FX.confetti([RAR[c.r][1],'#fff','#ffd166'])}catch(e){}}return true}

  /* ---------- 天文台 12 階星座（共同目標） ---------- */
  const CONS0=['羅盤座','試管座','齒輪座','城堡座','望遠鏡座','熔爐座','鐘樓座','巨龍座','星蛇座','音樂盒座','王冠座','工坊座'];
  /* v70：天文台擴成 5 個星域共 60 階，修完可以重啟星域（轉生），一輪比一輪難 */
  const MAXS=60,DOM=['初光星域','銀河星域','星雲星域','極光星域','永恆星域'],CONS=Array.from({length:MAXS},(_,i)=>i<12?CONS0[i]:DOM[Math.floor(i/12)].slice(0,2)+'・'+CONS0[i%12]);
  const rbM=()=>1+0.5*(M.reb|0),pk=k=>(M.reb|0)>0||M.stage>=k;
  const stE=k=>Math.round(50*k*(k+1)/2*rbM()),stC=k=>Math.min(3*k,200),stD=k=>Math.round(80*k*rbM());
  const TRIAL0={3:['最高連鎖達到 5',()=>S.maxChain>=5],6:[`觸發四館共鳴 2 次（已 ${Math.min(2,S.res)} / 2，這輪集到 ${M.ch.got.length} / 4 館）`,()=>S.res>=2],9:['玩過 25 款不同遊戲',()=>Object.keys(S.g).length>=25],12:['收藏至少 1 件傳說奇物',()=>legN()>=1]};
  const trialOf=k=>{if(TRIAL0[k])return TRIAL0[k];if(k<=12||k%3)return null;const i=(k/3)%5;
    return i===0?[`玩家等級達到 ${k*2}`,()=>lvl().L>=k*2]:i===1?[`奇物升星累積 ${k*3} 星`,()=>upTot()>=k*3]:i===2?[`收齊 ${Math.ceil(k/12)} 套季節貼紙`,()=>(S.szSet|0)>=Math.ceil(k/12)]:i===3?[`完成 ${k*5} 個委託`,()=>S.qd>=k*5]:[`收藏 ${Math.min(6+Math.floor(k/6),20)} 件傳說奇物`,()=>legN()>=Math.min(6+Math.floor(k/6),20)]};
  const TRIAL=new Proxy({},{get:(o,k)=>trialOf(+k)});
  const PERK={1:'星塵永久 +4%（每修復一階都加，13 階起每階 +1%）',3:'每日委託多 1 個',6:'星盒價格 120 → 90',9:'連鎖加成上限 +2',12:'稱號「天文台守護者」＋每天一次免費星盒',24:'星盒每天前 4 個原價（原本 3 個）',36:'季節貼紙掉率 +10%',48:'通行證每日遊戲點數上限 +30',60:'可以重啟星域：歸零重來，換永久星徽（每枚星塵 +10%）'};
  const WS=()=>WING_IDS;
  const needs=k=>{const r=[];WS().forEach(w=>r.push([`${WINGS[w].short}能量 ${Math.floor(M.wE[w]||0)} / ${stE(k)}`,(M.wE[w]||0)>=stE(k)]));
    r.push([`收藏奇物 ${owned()} / ${stC(k)} 件`,owned()>=stC(k)]);r.push([`捐出星塵 ${stD(k)}（持有 ${Math.floor(M.dust)}）`,M.dust>=stD(k)]);
    if(TRIAL[k])r.push(['試煉：'+TRIAL[k][0],TRIAL[k][1]()]);return r};
  const canRestore=()=>M.stage<MAXS&&needs(M.stage+1).every(x=>x[1]);
  function restore(){if(!canRestore())return false;const k=M.stage+1;M.dust-=stD(k);M.stage=k;sv();toast(`點亮 ${CONS[k-1]}！`,`天文台修復到第 ${k} 階`+(PERK[k]&&k>1?'・'+PERK[k]:''),'#ffd166');
    try{FX.confetti(['#ffd166','#fff','#c77dff','#4cc9f0'])}catch(e){}[523,659,784,1047,1319].forEach((f,i)=>beep(f,.22,'sine',.06,i*.11));checkAch();return true}
  const chainCap=()=>10+(pk(9)?2:0)+(hasC('obs11')?3:0);
  const boxBase=()=>pk(6)?90:120;
  // v70：星盒每天前 3 個（24 階起 4 個）原價，之後每多開一個漲 50%
  const boxCost=()=>{const fn=pk(24)?4:3,n=M.bx.d===dstr()?(M.bx.n|0):0;return n<fn?boxBase():Math.round(boxBase()*(1+.5*(n-fn+1)))};
  const boxUse=()=>{const d=dstr();if(M.bx.d!==d)M.bx={d,n:0};M.bx.n++};

  /* ---------- 今日星象（每天一個閃耀分館、一款流星遊戲） ---------- */
  const omen=()=>{const d=dstr(),h=hsh('omen'+d),w=WS()[h%4],pool=GAMES.slice().sort((a,b)=>a.id<b.id?-1:1);const g=pool[(h>>>3)%pool.length];return{d,w,g:g.id}};

  /* ---------- 委託（每日 3～4 個、每週 1 個） ---------- */
  const QT={
    fin:(r)=>{const n=3+r%3;return{k:'fin',goal:n,t:`完成 ${n} 場遊戲`}},
    distinct:(r)=>{const n=3+r%3;return{k:'distinct',goal:n,t:`玩 ${n} 款不同的遊戲`,ids:[]}},
    wing:(r)=>{const w=WS()[r%4],n=2+(r>>>2)%2;return{k:'wing',w,goal:n,t:`在${WINGS[w].short}過關 ${n} 次`}},
    three:(r)=>{const n=2+r%3;return{k:'three',goal:n,t:`拿到 ${n} 次三星`}},
    chain:(r)=>{const n=3+r%3;return{k:'chain',goal:n,t:`連玩不同遊戲 ${n} 場`}},
    meteor:()=>{const g=GAMES.find(x=>x.id===omen().g);return{k:'meteor',goal:1,t:`在今日流星「${g?g.name:''}」完成 1 場`}},
    res:()=>({k:'res',goal:1,t:'觸發 1 次四館共鳴'}),
    endl:(r)=>{const n=4+r%4;return{k:'endl',goal:n,t:`無盡類遊戲累積玩 ${n} 分鐘`}},
    dust:(r)=>{const n=120+(r%4)*30;return{k:'dust',goal:n,t:`今天賺 ${n} 星塵`}}};
  const WQT=[r=>({k:'distinct',goal:12,t:'本週玩 12 款不同的遊戲',ids:[]}),r=>({k:'res',goal:3,t:'本週觸發 3 次四館共鳴'}),r=>({k:'dust',goal:1500,t:'本週賺 1500 星塵'}),r=>({k:'allw',goal:4,t:'本週四個分館各過關 5 次',cnt:{}})];
  function quests(){const d=dstr(),wk=wkInfo().id;
    if(M.q.d!==d){const r0=hsh('q'+d),keys=Object.keys(QT),n=pk(3)?4:3,list=[],used=new Set();
      const ks=keys.map((k,i)=>[hsh(k+d+r0),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);ks.slice(0,n).forEach(kk=>{used.add(kk);const q=QT[kk](hsh(kk+d));q.p=0;q.ok=0;list.push(q)});
      M.q.d=d;M.q.list=list;M.q.free=0}
    if(M.q.wk!==wk){const q=WQT[hsh('w'+wk)%WQT.length](0);q.p=0;q.ok=0;M.q.wk=wk;M.q.week=q}
    return M.q}
  function qStep(q,ev){if(q.ok)return false;const o=q.p;
    switch(q.k){case'fin':if(ev.ok)q.p++;break;case'distinct':if(ev.ok&&!q.ids.includes(ev.gid)){q.ids.push(ev.gid);q.p=q.ids.length}break;
      case'wing':if(ev.win&&ev.wing===q.w)q.p++;break;case'three':if(ev.stars===3)q.p++;break;case'chain':q.p=Math.max(q.p,ev.chain);break;
      case'meteor':if(ev.ok&&ev.meteor)q.p=1;break;case'res':if(ev.res)q.p++;break;case'endl':if(ev.endless)q.p=Math.round((q.p+ev.sec/60)*10)/10;break;
      case'dust':q.p+=ev.dust;break;case'allw':if(ev.win){q.cnt[ev.wing]=(q.cnt[ev.wing]|0)+1;q.p=WS().filter(w=>(q.cnt[w]|0)>=5).length}break}
    if(q.p>=q.goal){q.p=q.goal;q.ok=1;return true}return o!==q.p&&false}

  /* ---------- 成就 ---------- */
  const TIER=[['銅',10,'#e0a06a'],['銀',25,'#cfe0ff'],['金',60,'#ffd166'],['白金',120,'#9cf0ff'],['星耀',250,'#ff9fd2']];
  const playedN=()=>Object.keys(S.g).length;
  const ACH=[];
  const tiered=(id,n,f,goals,fmt)=>goals.forEach((g,i)=>ACH.push({id:id+i,n:n+' '+['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'][i],d:fmt(g),tier:i,f:()=>f()>=g,p:()=>[Math.min(f(),g),g]}));
  tiered('win','過關達人',()=>S.wins,[10,100,500,2000,8000],g=>`累積完成 ${g} 場勝利`);
  tiered('thr','三星收藏家',()=>S.three,[10,100,400,1500,5000],g=>`累積拿到 ${g} 次三星`);
  tiered('chn','連鎖術士',()=>S.maxChain,[5,10,13,14,15],g=>`連鎖達到 ${g}`);
  tiered('res','四館共鳴',()=>S.res,[1,10,40,150,500],g=>`觸發四館共鳴 ${g} 次`);
  tiered('cur','奇物鑑賞家',owned,[10,60,CUR.length],g=>`組成 ${g} 件不同奇物`);
  tiered('frg','碎片獵人',()=>S.frag,[50,300,1200,4000,12000],g=>`累積撿到 ${g} 片奇物碎片`);
  tiered('dus','星塵富翁',()=>M.life,[1000,10000,60000,300000,1500000],g=>`累積賺到 ${g} 星塵`);
  tiered('stg','天文台修復',()=>M.stage+(M.reb|0)*MAXS,[1,6,12,30,60],g=>`修復天文台到第 ${g} 階`);
  tiered('ply','分館巡禮',playedN,[10,25,GAMES.length],g=>`玩過 ${g} 款不同遊戲`);
  tiered('qst','委託專家',()=>S.qd,[10,60,200,800,2500],g=>`完成 ${g} 個委託`);
  tiered('stk','每日觀星',()=>S.bestStreak,[3,7,30,100,365],g=>`連續 ${g} 天上線遊玩`);
  tiered('leg','傳說收藏',legN,[1,6,CUR.filter(c=>c.r===3).length],g=>`收藏 ${g} 件傳說奇物`);
  tiered('box','開盒手',()=>M.boxes,[5,30,100,300,1000],g=>`打開 ${g} 個星盒`);
  tiered('end','無盡旅人',()=>S.endlMin,[30,180,600,2000,6000],g=>`無盡類遊戲累積 ${g} 分鐘`);
  tiered('ups','升星工匠',upTot,[10,100,300,600,CUR.length*4],g=>`奇物累積升 ${g} 星`);
  tiered('lvl','經驗老到',()=>lvl().L,[10,30,100,200,500],g=>`玩家等級達到 ${g}`);
  tiered('szs','貼紙收藏家',()=>S.szSet|0,[1,9,27,81,200],g=>`收齊 ${g} 套季節貼紙`);
  tiered('sza','相簿大師',()=>S.szAlb|0,[1,4,12],g=>`收齊 ${g} 本季節相簿`);
  tiered('fes','節慶常客',()=>S.fkN|0,[1,5,15,30,60],g=>`收集 ${g} 個節慶紀念物`);
  tiered('reb','星域輪迴',()=>M.reb|0,[1,3,10],g=>`重啟星域 ${g} 次`);
  ACH.push({id:'night',n:'夜貓子',d:'凌晨 0～4 點完成一場',tier:0,f:()=>S.night>0},{id:'lucky',n:'幸運星',d:'玩遊戲直接掉落傳說碎片',tier:2,f:()=>S.lucky>0},
    {id:'bigday',n:'一日巡禮',d:'同一天玩 12 款不同遊戲',tier:2,f:()=>S.bigday>=12,p:()=>[Math.min(S.bigday,12),12]});
  const wingAch=()=>WS().forEach(w=>{ACH.push({id:'sn_'+w,n:WINGS[w].short+'普通套組',d:`收齊${WINGS[w].short}「初代珍藏」6 件普通奇物（該館星塵 +10%）`,tier:1,f:()=>setN(w)},{id:'sf_'+w,n:WINGS[w].short+'全套',d:`收齊${WINGS[w].short}「初代珍藏」12 件（再 +15%、掉落率 +10%）`,tier:2,f:()=>setF(w)});
    SER.filter(x=>x.w===w&&!/S0$/.test(x.id)).forEach(x=>ACH.push({id:'se_'+x.id,n:x.n+'系列',d:`收齊${WINGS[w].short}「${x.n}」10 件（該館星塵 +4%）`,tier:1,f:()=>serDone(x),p:()=>[x.items.filter(c=>hasC(c.id)).length,10]}));
    ACH.push({id:'wa_'+w,n:WINGS[w].short+'大收藏家',d:`收齊${WINGS[w].short}全部 ${WN(w)} 件奇物`,tier:2,f:()=>CUR.filter(c=>c.w===w).every(c=>hasC(c.id)),p:()=>[CUR.filter(c=>c.w===w&&hasC(c.id)).length,WN(w)]})});
  const gameAch=()=>GAMES.forEach(g=>{const lab=g.name;
    if(g.endless){const f=()=>(S.g[g.id]&&S.g[g.id].f)|0;[5,25,80].forEach((n,i)=>ACH.push({id:`g_${g.id}_${i}`,gid:g.id,n:`${lab}・${['入門','熟練','精通'][i]}`,d:`完成 ${n} 場`,tier:i,f:()=>f()>=n,p:()=>[Math.min(f(),n),n]}))}
    else{const b=()=>prog(g);ACH.push({id:`g_${g.id}_0`,gid:g.id,n:`${lab}・入門`,d:g.free?'完成 10 場':'過 10 關',tier:0,f:()=>b().done>=10,p:()=>[Math.min(b().done,10),10]},
      {id:`g_${g.id}_1`,gid:g.id,n:`${lab}・熟練`,d:g.free?`完成 ${TOTAL} 場`:`過完全部 ${TOTAL} 關`,tier:1,f:()=>b().done>=TOTAL,p:()=>[b().done,TOTAL]},
      {id:`g_${g.id}_2`,gid:g.id,n:`${lab}・精通`,d:g.free?`拿滿 ${TOTAL*3} 顆星`:`${TOTAL} 關全部三星`,tier:2,f:()=>b().stars>=TOTAL*3,p:()=>[b().stars,TOTAL*3]})}});
  let achBuilt=false;const buildAch=()=>{if(achBuilt)return;achBuilt=true;wingAch();gameAch()};
  const pts=()=>ACH.reduce((a,x)=>a+(M.ach[x.id]?TIER[x.tier][1]:0),0);
  const TITLES=[[0,'見習觀星者'],[100,'星軌旅人'],[300,'分館巡禮者'],[600,'連鎖術士'],[1000,'共鳴大師'],[1600,'奇物鑑賞家'],[2500,'星象賢者'],[4000,'星軌傳說'],[6500,'星海領航者'],[10000,'永恆觀測者'],[15000,'星軌之神']];
  const titles=()=>{const p=pts(),t=TITLES.filter(x=>p>=x[0]).map(x=>x[1]);if(pk(12))t.push('天文台守護者');(M.xt||[]).forEach(x=>{if(!t.includes(x))t.push(x)});if(M.reb)t.push('星域重啟者'+(M.reb>1?' ×'+M.reb:''));return t};
  const title=()=>{const t=titles();return t.includes(M.title)?M.title:t[t.length-1]};
  function checkAch(quiet){buildAch();const fresh=[];ACH.forEach(a=>{if(!M.ach[a.id]&&a.f()){M.ach[a.id]=Date.now();fresh.push(a)}});if(fresh.length){sv();if(!quiet)fresh.slice(0,3).forEach(a=>toast('成就：'+a.n,`${a.d}・+${TIER[a.tier][1]} 點`,TIER[a.tier][2]))}return fresh}

  /* ---------- 加成 ---------- */
  function bonus(w,endless){const sp=Math.min(12,M.stage)*4+Math.max(0,M.stage-12)+(M.reb|0)*10;let b=sp/100,why=[];if(sp)why.push(`天文台 +${sp}%`);
    {const u=upTot();if(u){b+=u*.0005;why.push(`升星 +${(u*.05).toFixed(1)}%`)}}
    if(setN(w)){b+=.10;why.push('套組 +10%')}if(setF(w)){b+=.15;why.push('全套 +15%')}{const k=serN(w);if(k){b+=.04*k;why.push(`系列 ${k} 套 +${k*4}%`)}}
    if(endless&&hasC('san11')){b+=.3;why.push('龍晶王冠 +30%')}return[b,why]}

  /* ---------- 掉落 ---------- */
  function rollR(wts,minR){let t=0;const a=wts.map((v,i)=>i<minR?0:v);a.forEach(v=>t+=v);let x=Math.random()*t;for(let i=0;i<a.length;i++){x-=a[i];if(x<0)return i}return 3}
  // 掉碎片：先決定稀有度，再挑這館一件「還沒組成」的奇物（一半機率優先挑已經有碎片的，讓進度看得到）
  function grant(w,minR,wts,amt){if(M.pity>=PITY&&minR<2)minR=2;const r=rollR(wts||[72,21,6,1],minR);if(r>=2)M.pity=0;else M.pity++;
    const all=CUR.filter(c=>c.w===w&&c.r===r),open=all.filter(c=>!hasC(c.id)&&!ready(c)),part=open.filter(c=>frN(c.id)>0),upg=all.filter(c=>hasC(c.id)&&starOf(c)<5&&!upReady(c));
    let n=amt||(r===0?1+Math.floor(Math.random()*2):1);if(owned()<30)n*=2;S.frag+=n;
    // v70：還沒收藏的優先（前快），收過的碎片拿去升星（後慢、長尾），全部滿星才變星砂
    if(open.length&&(!upg.length||Math.random()<.75)){const pool=part.length&&Math.random()<.5?part:open,c=pool[Math.floor(Math.random()*pool.length)];
      M.fr[c.id]=Math.min(FRAG[r],frN(c.id)+n);return{c,n,dup:0,sand:0,have:M.fr[c.id],need:FRAG[r],rd:ready(c)}}
    if(upg.length){const c=upg[Math.floor(Math.random()*upg.length)],nd=upNeed(c);M.uf[c.id]=Math.min(nd,(M.uf[c.id]|0)+n);return{c,n,up:1,dup:0,sand:0,have:M.uf[c.id],need:nd,rd:upReady(c)}}
    const c=all[Math.floor(Math.random()*all.length)],sand=FSAND[r]*n*(hasC('alc11')?2:1);M.sand+=sand;return{c,n,dup:1,sand}}

/*LONG_START*/
  /* ================= v70 長期黏著度：等級、季節相簿、通行證、節慶、登入輪、每週活動 ================= */
  /* ---------- 玩家等級（經驗制、沒有上限，每 100 級一個段位、每 20 級一個小段） ---------- */
  const xpNeed=L=>Math.round(40+8*Math.pow(L,1.5));
  let lvC={xp:-1};
  function lvl(){const xp=Math.max(0,M.xp|0);if(lvC.xp===xp)return lvC.v;let L=1,r=xp;while(r>=xpNeed(L)&&L<5000){r-=xpNeed(L);L++}
    const v={L,cur:r,need:xpNeed(L),rank:rankName(L)};lvC={xp,v};return v}
  const RK=['青銅','白銀','黃金','白金','鑽石','星耀','傳奇','神話'];
  function rankName(L){const seg=Math.floor((L-1)/100);if(seg>=RK.length)return'神話'+'✦'.repeat(Math.min(5,seg-RK.length+1));return RK[seg]+['Ⅴ','Ⅳ','Ⅲ','Ⅱ','Ⅰ'][Math.floor(((L-1)%100)/20)]}
  if(M.lvc===undefined)M.lvc=lvl().L;
  function lvReward(L){const out=[];const sd=3+Math.floor(L/10);M.sand+=sd;out.push(`星砂 +${sd}`);
    if(L%5===0){const w=WS()[L%4];grant(w,0,null,2);grant(w,0,null,2);out.push('碎片 ×2 份')}
    if(L%10===0){const d=60*L/10|0;M.dust+=d;M.life+=d;grant(WS()[(L/10)%4],2,[0,0,80,20],2);out.push(`星塵 +${d}・史詩碎片`)}
    if(L%25===0){szPack(2);out.push('季節貼紙包 ×2')}
    return out}
  function xpAdd(n){M.xp=(M.xp|0)+Math.max(0,Math.round(n));const v=lvl(),ups=[];while((M.lvc|0)<v.L){M.lvc=(M.lvc|0)+1;ups.push([M.lvc,lvReward(M.lvc)])}return ups}

  /* ---------- 季節：每 6 週一季，主題與貼紙依日期自動產生（離線也會換季） ---------- */
  const SZ0=new Date(2026,11,14).getTime(),SZLEN=42;
  const dayIdx=t=>{const d=new Date(t||Date.now());return Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()-SZ0)/DAY)};
  const SZNM=[['霜雪','極光','冬星','暖爐'],['櫻語','晨曦','春雷','花信'],['潮汐','花火','螢火','夏夜'],['楓紅','月影','金穗','秋聲']];
  const SSETS=`甜點舖|🍓 草莓塔,🍮 焦糖布丁,🍩 糖霜甜甜圈,🍪 星星餅乾,🧁 杯子蛋糕,🍰 鮮奶油蛋糕,🥧 蘋果派,🍫 松露巧克力,🎂 七層星空蛋糕
海洋生物|🐠 熱帶魚,🦐 小蝦,🐡 河豚,🦀 寄居蟹,🐬 海豚,🐢 海龜,🦈 鯊魚,🐋 座頭鯨,🦑 深海巨魷
森林朋友|🐿️ 松鼠,🦔 刺蝟,🐇 白兔,🦉 貓頭鷹,🦊 赤狐,🦌 梅花鹿,🐻 棕熊,🐺 灰狼,🦄 森林獨角獸
夜市小吃|🍢 關東煮,🍡 糖葫蘆,🌽 烤玉米,🍗 炸雞排,🧋 珍珠奶茶,🥟 小籠包,🍜 牛肉麵,🦪 蚵仔煎,🍲 麻辣鍋
樂器行|🥁 小鼓,🪇 沙鈴,🎺 小號,🪈 長笛,🎸 吉他,🎻 小提琴,🎷 薩克斯風,🎹 平台鋼琴,🪕 星弦琴
天氣精靈|☁️ 雲朵,🌧️ 細雨,🌬️ 微風,🌫️ 晨霧,⛈️ 雷雲,🌪️ 龍捲,🌈 彩虹,❄️ 雪花王,☀️ 正午太陽
運動場|⚽ 足球,🏀 籃球,🏐 排球,🎾 網球,🏓 桌球拍,🥊 拳擊手套,🛹 滑板,🏅 金牌,🏆 冠軍盃
花園|🌷 鬱金香,🌼 雛菊,🪻 薰衣草,🌸 櫻花,🌹 玫瑰,🌻 向日葵,🪷 睡蓮,🌺 扶桑,💐 星光花束
旅行箱|🧳 行李箱,🗺️ 地圖,🎫 車票,📸 相機,🏕️ 營地,🚠 纜車,🏯 古城,🌋 火山口,🏝️ 秘密小島
魔法學院|🪄 魔杖,📕 咒語書,🧹 飛天掃帚,🎩 魔術帽,🔮 水晶球,🧿 護身眼,🪬 守護手,🐈‍⬛ 黑貓使魔,🧙 大魔導師
機器人工廠|🔩 螺帽,⚙️ 齒輪心,🔋 能量電池,🦾 機械臂,🦿 機械腿,📡 天線頭,💾 記憶晶片,🤖 管家機器人,🛸 母艦核心
恐龍化石|🦴 骨頭,🥚 化石蛋,🐾 足印,🪨 琥珀石,🦕 長頸龍,🦖 暴龍,🐊 古鱷,🦤 渡渡鳥,🐉 遠古巨龍
早餐店|🍳 荷包蛋,🥓 培根,🥞 鬆餅,🥐 可頌,🥯 貝果,🧇 格子鬆餅,🥪 三明治,☕ 拿鐵,🍽️ 黃金早午餐
水果攤|🍎 蘋果,🍌 香蕉,🍊 橘子,🍇 葡萄,🍑 水蜜桃,🍍 鳳梨,🥭 芒果,🍈 哈密瓜,🍉 星紋西瓜
太空站|🌑 新月,🌒 眉月,🛰️ 衛星,🔭 天文鏡,🪐 土星,☄️ 彗星,🚀 火箭,🌌 銀河,🌠 許願流星
文具盒|✏️ 鉛筆,🖍️ 蠟筆,📎 迴紋針,📌 圖釘,✂️ 剪刀,📏 直尺,🖌️ 畫筆,📒 手帳,🖋️ 金筆
農場|🐔 母雞,🐤 小雞,🐷 小豬,🐑 綿羊,🐄 乳牛,🐴 小馬,🐐 山羊,🦃 火雞,🐓 金冠公雞
雪國|⛄ 雪人,🧤 毛手套,🧣 圍巾,🎿 雪板,🛷 雪橇,🐧 企鵝,🦭 海豹,🐻‍❄️ 北極熊,🏔️ 冰山之巔
海盜船|🏴‍☠️ 海盜旗,🗡️ 彎刀,🦜 鸚鵡,🧭 羅盤,⚓ 船錨,💣 砲彈,🪝 鐵鉤,📜 藏寶圖,💰 黃金寶箱
玩具櫃|🪀 溜溜球,🧩 拼圖,🎲 骰子,🪁 風箏,🧸 泰迪熊,🪆 套娃,🚂 小火車,🎮 遊戲機,🎠 音樂木馬
燈會|🏮 燈籠,🎐 風鈴,🎏 鯉魚旗,🧧 紅包,🎋 許願竹,🎑 月見,🎇 仙女棒,🎆 煙火,🐲 舞龍
昆蟲記|🐜 螞蟻,🐛 毛毛蟲,🐌 蝸牛,🦗 蟋蟀,🐝 蜜蜂,🐞 七星瓢蟲,🪲 獨角仙,🦂 沙漠蠍,🦋 光翼鳳蝶
咖啡館|☕ 美式,🍵 抹茶,🧉 瑪黛茶,🥤 冰沙,🍹 水果茶,🧃 果汁,🍰 起司蛋糕,🥐 奶油可頌,🫖 骨瓷茶壺
雨林|🐸 樹蛙,🦎 變色龍,🐍 綠蛇,🦜 金剛鸚鵡,🦥 樹懶,🐒 猴子,🐆 美洲豹,🦩 紅鶴,🦚 翡翠孔雀
寶石礦|🪨 原石,🔷 藍寶,🔶 黃玉,🟢 祖母綠,🔴 紅寶,🟣 紫水晶,💎 鑽石,💍 鑽戒,👑 寶石王冠
童話書|🍎 毒蘋果,👠 玻璃鞋,🐸 青蛙王子,🧚 小仙子,🧜 人魚,🏰 城堡,🐉 守塔龍,🧞 神燈精靈,👸 星之公主
廚房|🥄 湯匙,🥢 筷子,🧂 鹽罐,🔪 主廚刀,🍳 平底鍋,🫕 起司鍋,🥘 海鮮鍋,🍲 燉鍋,👨‍🍳 主廚大作
交通工具|🚲 單車,🛴 滑板車,🚕 計程車,🚌 巴士,🚒 消防車,🚑 救護車,🚁 直升機,🚄 子彈列車,✈️ 噴射客機
美術館|🖼️ 名畫,🎨 調色盤,🖌️ 大筆刷,📜 古卷軸,🏺 古陶甕,🎭 戲劇面具,🗿 巨石像,🪞 魔鏡,🏛️ 星光神殿
萬聖派對|🍬 糖果,🕯️ 蠟燭,🕸️ 蛛網,🎃 南瓜燈,🦇 蝙蝠,👻 幽靈,💀 骷髏,🧟 殭屍,🧛 吸血伯爵`.split('\n').map(l=>{const[n,it]=l.split('|');return{n,it:it.split(',').map(x=>{const i=x.indexOf(' ');return[x.slice(0,i),x.slice(i+1)]})}});
  const ZR=[0,0,0,0,1,1,2,2,3],ZW=[60,25,11,4],ZSTAR=[1,2,4,8],ZPACK=40;
  // 收齊一套送的紙娃娃限定服裝（直接送綁定該服裝的奇物）
  const AVL=['obs6','alc0','san1','clo1_5','obs1_4','alc2','san1_0','obs7','alc3_3','clo2_7','san1_2','obs1_7','alc4_4','san1_3','clo2_8','obs2_4','alc8','san1_4','clo3_9','obs2_5','alc4_8','san2_2','obs2_6','clo4_4','san2_6','obs9','alc1_0','san3_1','obs10','alc10','san3_7','alc4_9','san2_9','san4_9','san5','obs11','san11'];
  function season(t){const di=dayIdx(t),s=Math.floor(di/SZLEN),st=SZ0+s*SZLEN*DAY,d=new Date(st),q=[0,0,1,1,1,2,2,2,3,3,3,0][d.getMonth()];
    const r=rng(hsh('season'+s)),idx=SSETS.map((_,i)=>i).sort(()=>r()-.5).slice(0,9);
    const sets=idx.map((ti,k)=>{const T=SSETS[ti];return{k,ti,n:T.n,items:T.it.map(([e,n],i)=>({id:`z${s}_${ti}_${i}`,e,n,r:ZR[i],set:k}))}});
    return{s,no:s+1,nm:SZNM[q][hsh('sn'+s)%4]+'季',start:st,end:st+SZLEN*DAY,left:Math.max(0,Math.ceil((st+SZLEN*DAY-Date.now())/DAY)),sets,all:sets.flatMap(x=>x.items)}}
  let szCache=null;const SZ=()=>{const s=Math.floor(dayIdx()/SZLEN);if(!szCache||szCache.s!==s)szCache=season();return szCache};
  function szCheck(){const Z=SZ();if(M.sz.s===Z.s)return;
    if(M.sz.s!==undefined){const old=season(SZ0+M.sz.s*SZLEN*DAY+DAY),n=Object.keys(M.sz.own||{}).length,cv=(M.sz.star|0);M.sand+=cv;
      M.szh.push({s:M.sz.s,nm:old.nm,n,sets:Object.keys(M.sz.done||{}).length,tier:passTier(M.sz.pt|0)});if(M.szh.length>60)M.szh=M.szh.slice(-60);
      setTimeout(()=>toast(`${old.nm}結束了`,`收了 ${n} / 81 張・剩下的季星換成星砂 +${cv}`,'#9cc8ff'),1500)}
    M.sz={s:Z.s,own:{},star:0,done:{},pt:0,gd:{d:'',v:0},fw:'',got:0};sv();
    setTimeout(()=>toast(`第 ${Z.no} 季「${Z.nm}」開始！`,'新的季節相簿與星軌通行證','#ffd166'),M.szh.length?4300:2000)}
  const szHas=id=>!!(M.sz.own&&M.sz.own[id]);
  function szRoll(minR){const Z=SZ();let a=ZW.map((v,i)=>i<(minR|0)?0:v),t=a.reduce((x,y)=>x+y,0),x=Math.random()*t,r=3;for(let i=0;i<4;i++){x-=a[i];if(x<0){r=i;break}}
    const pool=Z.all.filter(c=>c.r===r),c=pool[Math.floor(Math.random()*pool.length)];
    if(szHas(c.id)){M.sz.star=(M.sz.star|0)+ZSTAR[r];return{c,sz:1,dup:1,star:ZSTAR[r]}}
    M.sz.own[c.id]=1;const st=Z.sets[c.set],fin=st.items.every(x=>szHas(x.id))&&!M.sz.done[st.k];let rw='';
    if(fin){M.sz.done[st.k]=1;S.szSet=(S.szSet|0)+1;rw=setReward(st)}
    let alb=false;if(Z.all.every(x=>szHas(x.id))&&!M.sz.alb){M.sz.alb=1;alb=true;S.szAlb=(S.szAlb|0)+1;const t=Z.nm+'收藏家';if(!M.xt.includes(t))M.xt.push(t);M.dust+=2000;M.life+=2000;
      setTimeout(()=>{toast(`「${Z.nm}」相簿收齊！`,`稱號「${t}」＋星塵 2000`,'#ffd166');try{FX.confetti(['#ffd166','#fff','#ff9fd2','#9cc8ff'])}catch(e){}},600)}
    return{c,sz:1,dup:0,fin:fin?st.n:'',rw,alb}}
  function setReward(st){const id=AVL.find(x=>!hasC(x));M.sand+=30;
    if(id&&CURM[id]){M.cu[id]=1;const c=CURM[id];setTimeout(()=>toast(`收齊「${st.n}」！`,`獲得「${c.n}」＋解鎖紙娃娃限定服裝・星砂 +30`,'#ffd166'),300);return`${c.e} ${c.n}（限定服裝）`}
    const w=WS()[Math.floor(Math.random()*4)];grant(w,3,[0,0,0,1],3);setTimeout(()=>toast(`收齊「${st.n}」！`,'傳說碎片 ×3・星砂 +30','#ffd166'),300);return'傳說碎片 ×3'}
  function szPack(k){const out=[];for(let i=0;i<(k||1);i++)for(let j=0;j<4;j++)out.push(szRoll(j===0?1:0));return out}

  /* ---------- 星軌通行證：跟季節同步 50 階，每天能拿的點數有上限 ---------- */
  const PTIER=120,PMAX=50;
  const passTier=pt=>Math.min(PMAX,Math.floor(pt/PTIER));
  const PRW=i=>i===50?['稱號＋傳說碎片 ×5＋星塵 1000','🏆']:i%10===0?(i===10?['史詩碎片 ×4＋貼紙包','💜']:i===20?['季星 +40＋免費星盒','🎁']:i===30?['傳說碎片 ×3','🌟']:['貼紙包 ×2＋星砂 60','📦']):i%5===0?['季節貼紙包','📦']:i%3===0?[`星砂 +${8+i}`,'✨']:i%3===1?[`星塵 +${60+i*4}`,'✦']:['普通碎片 ×3','🧩'];
  function passGive(i){const w=WS()[i%4],Z=SZ();
    if(i===50){const t=Z.nm+'通行者';if(!M.xt.includes(t))M.xt.push(t);grant(w,3,[0,0,0,1],5);M.dust+=1000;M.life+=1000}
    else if(i%10===0){if(i===10){grant(w,2,[0,0,1,0],4);szPack(1)}else if(i===20){M.sz.star=(M.sz.star|0)+40;M.q.free2=(M.q.free2|0)+1}else if(i===30)grant(w,3,[0,0,0,1],3);else{szPack(2);M.sand+=60}}
    else if(i%5===0)szPack(1);else if(i%3===0)M.sand+=8+i;else if(i%3===1){M.dust+=60+i*4;M.life+=60+i*4}else grant(w,0,[1,0,0,0],3)}
  function passAdd(n,src){if(!n)return null;szCheck();const Z=M.sz,mul=evt().k==='pass'?1.5:1;let add=Math.round(n*mul);
    if(src==='game'){const d=dstr(),cap=100+(pk(48)?30:0);if(Z.gd.d!==d)Z.gd={d,v:0};add=Math.max(0,Math.min(add,cap-Z.gd.v));Z.gd.v+=add}
    if(!add)return null;const t0=passTier(Z.pt);Z.pt+=add;const t1=passTier(Z.pt),got=[];for(let i=t0+1;i<=t1;i++){passGive(i);got.push(i)}
    if(Z.pt>=PMAX*PTIER){const ex=Math.floor((Z.pt-PMAX*PTIER)/200),e0=Z.ex|0;if(ex>e0){M.sand+=20*(ex-e0);Z.ex=ex}}
    return{add,tier:t1,got}}

  /* ---------- 節慶年曆：國曆節日每年都有，農曆節日查表（2027～2031），另有你的週年 ---------- */
  const LUNAR={2027:{cny:'02-06',lan:'02-20',dw:'06-09',qx:'08-08',mid:'09-15'},2028:{cny:'01-26',lan:'02-09',dw:'05-28',qx:'08-26',mid:'10-03'},2029:{cny:'02-13',lan:'02-27',dw:'06-16',qx:'08-16',mid:'09-22'},
    2030:{cny:'02-03',lan:'02-17',dw:'06-05',qx:'08-05',mid:'09-12'},2031:{cny:'01-23',lan:'02-06',dw:'06-24',qx:'08-24',mid:'10-01'}};
  const FDEF={ny:['新年星光祭','🎉',-1,3],val:['情人星語節','💝',-1,2],kid:['童趣遊樂節','🎈',-1,2],hal:['萬聖夜行祭','🎃',-3,1],xm:['聖誕星燈節','🎄',-2,2],
    cny:['新春團圓祭','🧧',-1,5],lan:['元宵燈謎節','🏮',-1,1],dw:['端午龍舟祭','🐉',-2,1],qx:['七夕鵲橋節','🎋',-1,1],mid:['中秋賞月節','🥮',-2,1],ann:['週年慶','🎂',0,6]};
  function festList(y){const L=[['ny',`${y}-01-01`],['val',`${y}-02-14`],['kid',`${y}-04-04`],['hal',`${y}-10-31`],['xm',`${y}-12-25`]];
    const lu=LUNAR[y];if(lu)for(const k in lu)L.push([k,`${y}-${lu[k]}`]);
    const b=new Date(M.born);if(y>b.getFullYear())L.push(['ann',`${y}-${String(b.getMonth()+1).padStart(2,'0')}-${String(b.getDate()).padStart(2,'0')}`]);
    return L.map(([k,ds])=>{const[a,m,d]=ds.split('-').map(Number),F=FDEF[k],c=new Date(a,m-1,d).getTime();return{k,y,id:k+y,nm:k==='ann'?`${y-b.getFullYear()} 週年慶`:F[0],e:F[1],start:c+F[2]*DAY,end:c+(F[3]+1)*DAY}})}
  function fest(t){t=t||Date.now();const y=new Date(t).getFullYear();return[...festList(y-1),...festList(y)].find(f=>t>=f.start&&t<f.end)||null}
  function nextFest(){const t=Date.now(),y=new Date(t).getFullYear();return[...festList(y),...festList(y+1)].filter(f=>f.start>t).sort((a,b)=>a.start-b.start)[0]}
  const FLAD=[[5,'星砂 +20'],[15,'季節貼紙包'],[30,'節慶紀念物']];
  function festTok(n){const F=fest();if(!F)return null;if(M.fs.id!==F.id)M.fs={id:F.id,t:0,cl:0};const t0=M.fs.t;M.fs.t+=n;const got=[];
    FLAD.forEach(([need,lab],i)=>{if(t0<need&&M.fs.t>=need&&!(M.fs.cl>>i&1)){M.fs.cl|=1<<i;got.push(lab);
      if(i===0)M.sand+=20;else if(i===1)szPack(1);else{M.fk[F.id]={e:F.e,nm:F.nm,y:F.y};S.fkN=(S.fkN|0)+1;setTimeout(()=>toast(`得到節慶紀念物「${F.e} ${F.nm}」`,'放進回憶館了','#ffd166'),400)}}});
    return{F,t:M.fs.t,got}}
  function annGift(){const F=fest();if(!F||F.k!=='ann'||M.anv===F.y)return;M.anv=F.y;const n=F.y-new Date(M.born).getFullYear(),t=`${n} 週年玩家`;if(!M.xt.includes(t))M.xt.push(t);
    M.dust+=3000;M.life+=3000;grant(WS()[n%4],3,[0,0,0,1],5);sv();setTimeout(()=>{toast(`謝謝你陪伴星軌工坊 ${n} 年！`,`稱號「${t}」・星塵 3000・傳說碎片`,'#ffd166');try{FX.confetti(['#ffd166','#fff','#ff9fd2'])}catch(e){}},1200)}

  /* ---------- 每週活動（每週一換） ---------- */
  function evt(){const wk=wkInfo().id,h=hsh('evt'+wk),k=['frag','sticker','dust','wing','pass'][h%5],w=WS()[(h>>>4)%4];
    const T={frag:['碎片週','玩遊戲掉碎片的機率 +20%'],sticker:['貼紙週','季節貼紙掉率 ×1.5'],dust:['星塵週','所有遊戲星塵 ×1.15'],wing:[`${WINGS[w]?WINGS[w].short:''}慶典週`,`${WINGS[w]?WINGS[w].short:''}的遊戲星塵 ×1.5、能量 ×2`],pass:['通行證加速週','通行證點數 ×1.5']}[k];
    return{k,w,nm:T[0],d:T[1]}}

  /* ---------- 7 天登入輪（斷一天不會歸零，接著領下一天） ---------- */
  const LGR=[['星塵 +80','✦'],['星砂 +15','✨'],['季節貼紙包','📦'],['星塵 +150','✦'],['普通碎片 ×3 份','🧩'],['星砂 +30','✨'],['史詩碎片 ×4＋貼紙包 ×2','💜']];
  const lgCan=()=>M.lg.d!==dstr();
  function lgClaim(){if(!lgCan())return null;const i=(M.lg.n|0)%7,w=WS()[Math.floor(Math.random()*4)];M.lg={d:dstr(),n:(M.lg.n|0)+1};
    [()=>{M.dust+=80;M.life+=80},()=>M.sand+=15,()=>szPack(1),()=>{M.dust+=150;M.life+=150},()=>{for(let k=0;k<3;k++)grant(w,0,[1,0,0,0],2)},()=>M.sand+=30,()=>{grant(w,2,[0,0,1,0],4);szPack(2)}][i]();
    passAdd(20,'login');sv();checkAch(true);toast(`登入禮 第 ${i+1} 天`,LGR[i][0],'#ffd166');beep(784,.1);beep(1047,.16,'sine',.06,.1);return i}
/*LONG_END*/

  /* 四館共鳴進度：集到哪幾館、還差哪館、下一場該去哪款遊戲（不用連續，同館重複不會清空） */
  const rgCache={};
  const rgPick=w=>{const gs=GAMES.filter(g=>g.wing===w),td=dstr(Date.now()),pd=[...(M.tp&&M.tp.d===td?M.tp.ids:[]),...(S.today&&S.today.d===td?S.today.ids:[])],nw=gs.filter(g=>!pd.includes(g.id)),
      rnd=a=>a.length?a[Math.floor(Math.random()*a.length)]:null,c=rgCache[w];
    if(c&&c.d===td&&nw.some(g=>g.id===c.id))return gs.find(g=>g.id===c.id);
    const g=rnd(nw.filter(g=>g&&!g.endless&&nextLv(g)>=0))||rnd(nw.filter(g=>!g.endless))||rnd(nw)||rnd(gs.filter(g=>g&&!g.endless&&nextLv(g)>=0))||rnd(gs.filter(g=>!g.endless))||rnd(gs)||null;
    if(g)rgCache[w]={d:td,id:g.id};return g};
  function rgInfo(){GAMES.forEach(registerWing);const got=M.ch.got.filter(w=>WING_IDS.includes(w)),miss=WING_IDS.filter(w=>!got.includes(w));
    const w=miss[0];const tg=w?rgPick(w):null;return{got,miss,w,gid:tg?tg.id:'',gn:tg?tg.name:''}}
  const rgDots=r=>WING_IDS.map(w=>`<i class="${r.got.includes(w)?'on':''}" style="--c:${WINGS[w].gl}">${WINGS[w].short}</i>`).join('');
  const rgBar=(r,intro)=>`<div class="mrg"><div class="mrgt"><b>🎼 四館共鳴 ${r.got.length} / ${WING_IDS.length}</b><span>${r.miss.length?'還差：'+r.miss.map(w=>WINGS[w].short).join('、'):''}</span></div><div class="mrgd">${rgDots(r)}</div>${r.gid?`<button class="mrgb" data-rg="${r.gid}">下一場去 ${WINGS[r.w].short}：${esc(r.gn)} ›</button>`:''}${intro?`<small>四個分館各過關一場就共鳴，不用連續、順序隨意，同館重複玩也不會歸零。共鳴那一場星塵 ×1.5，必掉稀有以上奇物。</small>`:''}</div>`;
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rg]');if(!b)return;const g=GAMES.find(x=>x.id===b.dataset.rg);if(g){e.stopPropagation();levels(g)}},true);

  /* ---------- 一場結束：計算星塵、連鎖、共鳴、委託、成就 ---------- */
  let run={tok:0,t0:0,done:-1};
  function begin(){run.tok++;run.t0=Date.now()}
  function finish(kind,stars,title){
    const g=curG;if(!g||run.done===run.tok)return null;run.done=run.tok;registerWing(g);szCheck();
    const now=Date.now(),sec=Math.max(0,(now-run.t0)/1000),endless=!!g.endless,w=g.wing,d=dstr(now),om=omen();
    const win=kind==='win',ok=win||(endless&&sec>=30);
    const ch=M.ch;if(now-ch.t>45*60e3){ch.c=0;ch.ws=[];ch.last=''}
    const gs=S.g[g.id]||(S.g[g.id]={f:0,d:0,w:0});
    if(!M.tp||M.tp.d!==d)M.tp={d,ids:[]};if(!M.tp.ids.includes(g.id))M.tp.ids.push(g.id);
    // 每日上線連續天數
    if(!S.days[d]){// v102 休息卡：每連續 7 天存 1 張（最多 2 張），漏掉的天數自動用卡補，連續天數不歸零
      const l=Object.keys(S.days).filter(k=>S.days[k]).sort().pop(),miss=l?Math.max(0,Math.round((new Date(d+'T12:00:00')-new Date(l+'T12:00:00'))/DAY)-1):0;if(S.rest===undefined)S.rest=1;
      if(l&&miss<=S.rest){S.streak++;if(miss){S.rest-=miss;toast('休息卡幫你補上了',`連續 ${S.streak} 天沒有中斷・還有 ${S.rest} 張`,'#9cc8ff')}}else S.streak=1;
      if(S.streak%7===0)S.rest=Math.min(2,S.rest+1);S.bestStreak=Math.max(S.bestStreak,S.streak);S.days={[d]:1}}
    S.today=S.today&&S.today.d===d?S.today:{d,ids:[]};
    if(!ok){// 失敗：連鎖減半（永動擺只扣 1）
      const before=ch.c;ch.c=hasC('clo11')?Math.max(0,ch.c-1):Math.floor(ch.c/2);ch.t=now;const mas=window.MAS?MAS.gain(g,curN,{lose:1,sec}):null;sv();
      return{lose:1,mas,before,after:ch.c,gid:g.id}}
    // 連鎖
    let alt=false;if(ch.last!==g.id){ch.c++;if(ch.ws.length&&ch.ws[ch.ws.length-1]!==w)alt=true}
    ch.last=g.id;ch.t=now;ch.ws.push(w);if(ch.ws.length>4)ch.ws=ch.ws.slice(-4);
    const wasNew=!ch.got.includes(w);if(wasNew)ch.got.push(w);
    const res=WING_IDS.every(x=>ch.got.includes(x));if(res){ch.got=[];ch.ws=[];S.res++}
    const rg={first:!ch.intro};ch.intro=1;
    S.maxChain=Math.max(S.maxChain,ch.c);
    // 基本星塵
    let base,why=[];
    if(win){const s=Math.max(2,Math.min(3,stars||2));base=10*s+(endless?Math.min(18,Math.floor(curN/20)*2):Math.min(18,Math.floor(curN/10)*3));why.push(`${s} 星過關 ${base}`)}
    else{base=Math.max(4,Math.min(48,Math.round(sec/5)));why.push(`撐了 ${Math.round(sec)} 秒 ${base}`);if(/新紀錄/.test(title||'')){base+=15;why.push('新紀錄 +15')}}
    const cm=Math.min(ch.c,chainCap());let mult=1+0.1*Math.max(0,cm-1)+(alt?0.1:0);if(cm>1||alt)why.push(`連鎖 ${ch.c}${alt?'＋跨館':''} ×${mult.toFixed(1)}`);
    if(om.w===w){mult*=1.3;why.push(`今日閃耀${WINGS[w].short} ×1.3`)}
    const metFirst=om.g===g.id&&!(M.q.met===d);if(om.g===g.id){if(metFirst)M.q.met=d;mult*=metFirst?2:1.25;why.push(`今日流星 ×${metFirst?2:1.25}`)}
    if(res){mult*=1.5;why.push('四館共鳴 ×1.5')}
    const EV=evt(),FE=fest();if(EV.k==='dust'){mult*=1.15;why.push('星塵週 ×1.15')}if(EV.k==='wing'&&EV.w===w){mult*=1.5;why.push(EV.nm+' ×1.5')}if(FE){mult*=1.2;why.push(FE.nm+' ×1.2')}
    const [bb,bw]=bonus(w,endless);mult*=1+bb;why.push(...bw);
    const dust=Math.round(base*mult);M.dust+=dust;M.life+=dust;M.wE[w]=(M.wE[w]||0)+dust*(om.w===w?2:1)*(EV.k==='wing'&&EV.w===w?2:1);
    // 統計
    gs.f++;gs.d+=dust;if(win)gs.w++;if(win)S.wins++;else S.runs++;if(win&&stars>=3)S.three++;if(endless)S.endlMin=Math.round((S.endlMin+sec/60)*10)/10;
    if(new Date(now).getHours()<4)S.night++;if(!S.today.ids.includes(g.id))S.today.ids.push(g.id);S.bigday=Math.max(S.bigday,S.today.ids.length);
    // 週排行
    const wk=wkInfo(now).id;if(M.wk.id!==wk)M.wk={id:wk,g:{},all:0};M.wk.g[g.id]=(M.wk.g[g.id]|0)+dust;M.wk.all+=dust;
    {const mid=moId(now);if(!M.mo||M.mo.id!==mid)M.mo={id:mid,all:0};M.mo.all+=dust;M.tot=(M.tot==null?M.life:M.tot)+dust}
    // 掉落
    let p=.6+(win&&stars>=3?.2:0)+(ch.c>=3?.1:0)+(setF(w)?.1:0)+(EV.k==='frag'?.2:0),minR=0;if(res||metFirst){p=1;minR=1}
    const drops=[];if(Math.random()<p){const o=grant(w,minR);drops.push(o);if(o.c.r===3)S.lucky++}
    if(win&&stars>=3&&Math.random()<.35)drops.push(grant(w,0));
    // 委託
    const Q=quests(),ev={gid:g.id,wing:w,win,ok,stars:win?stars:0,endless,sec,chain:ch.c,res,dust,meteor:om.g===g.id};const qdone=[];
    [...Q.list,Q.week].forEach(q=>{if(qStep(q,ev)){qdone.push(q);S.qd++;const wkq=q===Q.week,rw=wkq?250:40;M.dust+=rw;M.life+=rw;q.rw=rw;
      const o=grant(w,wkq?2:0,null,wkq?4:2);q.drop=o;drops.push(o)}});
    // v70：季節貼紙、通行證、節慶代幣、經驗
    const szd=[];{let q=(win?.35:.25)+(win&&stars>=3?.15:0);if(pk(36))q*=1.1;if(EV.k==='sticker')q*=1.5;if(res||metFirst)q+=.3;if(Math.random()<q)szd.push(szRoll(0))}
    qdone.forEach(q=>szd.push(szRoll(q===Q.week?2:0)));
    let pp=null;const pa=(n,src)=>{const x=passAdd(n,src);if(x)pp={add:(pp?pp.add:0)+x.add,tier:x.tier,got:[...(pp?pp.got:[]),...x.got]}};
    pa(10,'game');if(win&&M.sz.fw!==d){M.sz.fw=d;pa(40,'fw')}qdone.forEach(q=>pa(q===Q.week?150:30,'quest'));
    const ft=festTok(win&&stars>=3?2:1),lvu=xpAdd(dust+(win?20:5));
    const mas=window.MAS?MAS.gain(g,curN,{win,stars,sec,rec:/新紀錄/.test(title||'')}):null;
    sv();const ach=checkAch(true);
    lbPush(g.id);
    return{mas,rg,dust,base,why,chain:ch.c,res,alt,drops,qdone,ach,gid:g.id,sz:szd,pp,ft,lvu}}

  /* ---------- 提示訊息 ---------- */
  const tq=[];let tbusy=false;
  function toast(t,s,c){tq.push([t,s,c]);if(!tbusy)tnext()}
  function tnext(){const x=tq.shift();if(!x){tbusy=false;return}tbusy=true;const el=$('mtoast');el.innerHTML=`<b style="color:${x[2]||'#ffd166'}">${esc(x[0])}</b><small>${esc(x[1]||'')}</small>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');setTimeout(()=>{el.classList.remove('on');setTimeout(tnext,250)},2600)}

  /* ---------- 結算畫面面板 ---------- */
  const cuChip=o=>`<span class="mcu" style="--rc:${RAR[o.c.r][1]}"><i>${o.c.e}</i><span class="mcut"><b>${esc(o.c.n)}碎片 ×${o.n}</b><small>${RAR[o.c.r][0]}${o.dup?`・已滿星 → 星砂 +${o.sand}`:o.up?(o.rd?'・可以升星了！':`・升 ★${starOf(o.c)+1} ${o.have} / ${o.need}`):o.rd?'・集滿了！去收藏組合':`・${o.have} / ${o.need}`}</small>${o.dup?'':`<u><s style="width:${(o.have/o.need*100).toFixed(0)}%"></s></u>`}</span></span>`;
  const szChip=o=>`<span class="mcu" style="--rc:${RAR[o.c.r][1]}"><i>${o.c.e}</i><span class="mcut"><b>${esc(o.c.n)}</b><small>${o.dup?`季節貼紙（重複）・季星 +${o.star}`:o.fin?`新貼紙！收齊「${esc(o.fin)}」`:'季節貼紙・新！'}</small></span></span>`;
  function panel(r){const el=$('orw');if(!el)return;if(!r){el.innerHTML='';return}
    if(r.lose){el.innerHTML=r.before?`<div class="mrl">連鎖 ${r.before} → ${r.after}<small>${hasC('clo11')?'永動擺保護：只扣 1':'失敗會讓連鎖減半，換別款遊戲再接再厲'}</small></div>`:'';if(r.mas)el.innerHTML+=MAS.line(r.mas);return}
    el.innerHTML=`<div class="mrd"><b>✦ 星塵 +${r.dust}</b><small>${r.why.map(esc).join('・')}</small></div>`+(r.mas?MAS.line(r.mas):'')+
      (r.res?`<div class="mres">四館共鳴！四個分館都過關了，進度重新開始</div>`:'')+
      (r.drops.length?`<div class="mdr">${r.drops.map(cuChip).join('')}</div>`:'')+(r.sz&&r.sz.length?`<div class="mdr">${r.sz.map(szChip).join('')}</div>`:'')+(actL().length?`<div class="mq" style="--tc:#ffd166">🧩 有 ${actL().length} 件奇物可以組合或升星<small>到星軌中心「收藏」</small></div>`:'')+
      (r.lvu&&r.lvu.length?r.lvu.slice(-2).map(([L,o])=>`<div class="mq">⭐ 升級！Lv ${L}（${lvl().rank}）<small>${o.join('・')}</small></div>`).join(''):'')+
      (r.ft&&r.ft.F?`<div class="mq">${r.ft.F.e} ${esc(r.ft.F.nm)}代幣 ${r.ft.t}${r.ft.got.length?'・得到 '+r.ft.got.join('、'):''}</div>`:'')+
      r.qdone.map(q=>`<div class="mq">委託完成：${esc(q.t)}<small>星塵 +${q.rw}</small></div>`).join('')+
      `<details class="mmore"><summary>本場詳情<span>連鎖 ${r.chain}${r.res?'':`・共鳴 ${rgInfo().got.length} / ${WING_IDS.length}`}${r.ach.length?`・成就 +${r.ach.length}`:''}</span></summary>`+(r.res?'':rgBar(rgInfo(),r.rg&&r.rg.first))+
      `<div class="mrc">${Array.from({length:Math.min(10,Math.max(4,r.chain))},(_,i)=>`<i class="${i<r.chain?'on':''}"></i>`).join('')}<span>連鎖 ${r.chain}${r.chain>=chainCap()?'（已達上限）':''}・下一款換不同遊戲 +1</span></div>`+
      (r.pp?`<div class="mq">🎟 星軌通行證 +${r.pp.add}・第 ${r.pp.tier} / 50 階${r.pp.got.length?'・解鎖 '+r.pp.got.map(i=>PRW(i)[1]).join(''):''}</div>`:'')+
      r.ach.slice(0,4).map(a=>`<div class="mq ac" style="--tc:${TIER[a.tier][2]}">成就：${esc(a.n)}<small>+${TIER[a.tier][1]} 點</small></div>`).join('')+'</details>';
    if(r.drops.some(o=>o.rd||o.c.r>=3)||(r.sz||[]).some(o=>o.fin))setTimeout(()=>{try{FX.confetti([RAR[r.drops[0].c.r][1],'#fff','#ffd166'])}catch(e){}},700)}

  /* ---------- 排行榜（全球：Firebase；離線：星軌對手） ---------- */
  const LBU=()=>{try{const x=localStorage.getItem('puzzlebox.lburl');if(x&&/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.firebasedatabase\.app\/?$/.test(x))return x.replace(/\/$/,'')}catch(e){}return'https://puzzle-box-rank-default-rtdb.asia-southeast1.firebasedatabase.app'};
  /* 只有正式網站上的真人玩家能寫排行榜：自動測試（localhost、無頭瀏覽器）一律不寫，免得假玩家混進榜。
     測試排行榜時把 puzzlebox.lburl 指向別的假資料庫即可照常寫。 */
  const lbCanWrite=()=>{if(!/\/\/puzzle-box-rank-default-rtdb\./.test(LBU()))return true;return!navigator.webdriver&&/^(puzzle\.jiangxinlab\.com|jiangxinwenguan-collab\.github\.io)$/.test(location.hostname)};
  const netS=()=>{let s={};try{s=JSON.parse(localStorage.getItem('puzzlebox.net'))||{}}catch(e){}return s};
  const pid=()=>{const s=netS();if(!/^[a-z0-9]{12}$/.test(s.pid||'')){s.pid=Array.from({length:12},()=>'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random()*36)]).join('');try{localStorage.setItem('puzzlebox.net',JSON.stringify(s))}catch(e){}}return s.pid};
  const myName=()=>String(netS().nm||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,8);
  const setName=(n,ok)=>{const s=netS();s.nm=nickClean(n);s.nt=Date.now();s.nk=ok?nickKey(n)+':'+pid():'';s.pid=pid();delete s.solo;try{localStorage.setItem('puzzlebox.net',JSON.stringify(s))}catch(e){}};
  const myAv=()=>{try{const a=window.AV&&window.AV.mine();return a?{a}:{}}catch(e){return{}}};const lbT={},lbQ=new Set();let lbTm=0;const LB={on:null,cache:{}};
  function lbPush(gid){lbQ.add(gid);lbQ.add('all');lbQ.add('prof');clearTimeout(lbTm);lbTm=setTimeout(lbFlush,2500)}
  /* 改名後每一張榜都要換成新名字。記住「哪個名字已經全部換好」（net.pn），上傳到一半關掉，下次開會接著補 */
  let lbRe=null;const lbRename=()=>{lbRe=new Set(['all',...Object.keys(M.wk.g||{})]);lbRe.forEach(lbPush)};
  const lbDone=g=>{if(!lbRe)return;lbRe.delete(g);if(lbRe.size)return;lbRe=null;const s=netS();s.pn=nickMark();try{localStorage.setItem('puzzlebox.net',JSON.stringify(s))}catch(e){}};
  /* 同一個人只留一筆：自己用過的編號（net.old）跟著成績一起上傳（o），看榜時同一組只留分數最高的那筆。
     SAME＝這個做法之前就分成兩筆、程式自己認不出來的 */
  const SAME=[['vz7ufl3wxcxi','da2hwwqh39m8']],LINK=new Map(),idOk=x=>/^[a-z0-9]{12}$/.test(x||'');
  const lbRoot=i=>{while(LINK.has(i))i=LINK.get(i);return i},lbLink=(a,b)=>{a=lbRoot(a);b=lbRoot(b);if(a!==b)LINK.set(b,a)};SAME.forEach(x=>lbLink(...x));
  const oldIds=()=>{const o=netS().old,me=pid();return(Array.isArray(o)?o:[]).filter(x=>idOk(x)&&x!==me).slice(-8)};
  const lbOne=L=>{const me=pid(),by=new Map();oldIds().forEach(i=>lbLink(me,i));L.forEach(x=>(x.o||[]).forEach(i=>lbLink(x.id,i)));
    [...L].sort((a,b)=>b.s-a.s).forEach(x=>{const r=lbRoot(x.id);if(!by.has(r))by.set(r,r===lbRoot(me)?{...x,id:me,me:true,n:myName()||x.n}:x)});return[...by.values()]};
  async function lbFlush(){if(!navigator.onLine||!lbCanWrite())return;const wk=M.wk.id;if(!wk)return;if(!nickOk()){await nickCheck();if(!nickOk())return}const tt=title();
    for(const gid of[...lbQ]){if(gid==='prof'){lbQ.delete(gid);try{await profPush()}catch(e){}continue}if(Date.now()-(lbT[gid]||0)<25e3){clearTimeout(lbTm);lbTm=setTimeout(lbFlush,26e3);continue}
      lbQ.delete(gid);lbT[gid]=Date.now();const nm=nickClean(myName()),s=gid==='all'?M.wk.all:(M.wk.g[gid]|0),old=oldIds();if(!s&&gid!=='all'){lbDone(gid);continue}let fail=0;
      const put=async(k,g2,v,mx)=>{try{const r=await fetch(`${LBU()}/lb/${k}/${g2}/${pid()}.json`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({n:nm,s:Math.min(v,mx),ti:tt.slice(0,8),t:{'.sv':'timestamp'}},old.length?{o:old}:{},myAv()))});LB.on=r.ok}catch(e){LB.on=false}if(!LB.on)fail=1};
      if(s)await put(wk,gid,s,gid==='all'?200000:50000);
      if(gid==='all'){if(M.mo&&M.mo.id===moId()&&M.mo.all>0)await put(M.mo.id,'all',M.mo.all,900000);const tv=Math.max(M.tot==null?0:M.tot,M.life|0);if(tv>0)await put('ALL','all',tv,20000000)}
      if(!fail&&nm===nickClean(myName()))lbDone(gid)}}
  const perId=per=>per==='mo'?moId():per==='tot'?'ALL':wkInfo().id;
  async function lbGet(gid,per){const wk=perId(per),k=wk+'/'+gid;
    try{const r=await fetch(`${LBU()}/lb/${wk}/${gid}.json?orderBy=${encodeURIComponent('"s"')}&limitToLast=50`,{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json()||{};
      let ban={};try{ban=await fetch(`${LBU()}/ban.json`,{cache:'no-store'}).then(r=>r.ok?r.json():{})||{}}catch(e){}
      LB.on=true;return LB.cache[k]=lbOne(Object.entries(j).filter(([id])=>!ban[id]).map(([id,v])=>({id,n:String(v.n||'玩家').slice(0,8),s:v.s|0,ti:String(v.ti||'').slice(0,8),a:v.a&&typeof v.a==='object'?v.a:null,o:Object.values(v.o||{}).filter(idOk).slice(0,8),me:id===pid()})))}
    catch(e){LB.on=false;return null}}
  /* ---------- 暱稱不重複：nick/<統一寫法> 只能新建，先搶到的人擁有；排行榜規則也只收「自己登記的暱稱」 ----------
     大小寫、全形半形、空白、看不見的字元都視為同一個。取名時沒網路先收下，連上後再確認，被用掉就請玩家改名（進度不動）。
     names/<編碼> 是舊版的登記表，v136 以前的人還在用，新版也一起查、一起登記。 */
  const nickClean=n=>{let t='';for(const c of String(n||'').normalize('NFKC').replace(/[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2027\u2800<>.#$[\]\/]/gu,'').replace(/\s+/g,' ').trim()){if((t+c).length>8)break;t+=c}return t.trim()};
  const nickKey=n=>nickClean(n).toLowerCase().replace(/ /g,''),nickMark=()=>nickKey(myName())+':'+pid();
  const nickOk=()=>!!myName()&&netS().nk===nickMark();
  const nickSet=v=>{const s=netS();s.nk=v;try{localStorage.setItem('puzzlebox.net',JSON.stringify(s))}catch(e){}};
  const nameKey=n=>{let t=String(n).normalize('NFKC').toLowerCase().replace(/\s+/g,'');return[...t].map(c=>c.codePointAt(0).toString(16)).join('_')};
  /* 'ok' 是自己的、'taken' 別人的、'bad' 不能用、'off' 現在確認不了 */
  async function nameClaim(n){const nm=nickClean(n),k=nickKey(nm);if(!k)return'bad';
    if(['神秘玩家','玩家','你',...BOTS].some(b=>nickKey(b)===k))return'taken';
    const own=j=>j.p===pid()||(j.x&&j.x[pid()]===true)?'ok':'taken',get=async u=>{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw 0;return r.json()},put=(u,b)=>fetch(u,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...b,p:pid(),t:{'.sv':'timestamp'}})});
    if(!navigator.onLine)return'off';
    try{const u=`${LBU()}/nick/${encodeURIComponent(k)}.json`,h=`${LBU()}/names/${nameKey(nm)}.json`;
      const j=await get(u);if(j)return own(j);
      const o=await get(h);if(o&&o.p&&o.p!==pid())return'taken';
      if(!lbCanWrite())return'ok';
      const w=await put(u,{n:nm});if(w.ok){if(!o)put(h,{}).catch(()=>{});return'ok'}
      const j2=await get(u);return j2?own(j2):'bad'}catch(e){return'off'}}
  let nickAsk=false,nickP=null;
  const nickCheck=()=>nickP||(nickP=(async()=>{const nm=myName();if(!nm)return;const st=await nameClaim(nm);if(myName()!==nm)return;
    if(st==='ok'){nickAsk=false;nickSet(nickMark());if(netS().pn!==nickMark())lbRename()}
    else if(st!=='off'){nickSet('');nickAsk=true;nickShow()}})().finally(()=>{nickP=null}));
  /* 正在玩的時候不打斷，回到首頁才問 */
  const nickShow=()=>{if(!nickAsk||!$('home').classList.contains('on')||$('mnmov').classList.contains('on'))return;nickAsk=false;const nm=myName();askName(false);$('mnmt').textContent='請換一個暱稱';$('mnmd').textContent=`「${nm}」已經有人用了。如果那就是你，登入帳號就能拿回來；不是的話換一個就好，進度和收藏都不會變。`;$('mnmx').textContent='稍後再改（先不上排行榜）'};
  window.addEventListener('online',()=>nickCheck());
  const BOTS=['觀星貓','銅齒輪','月光藥師','沙盤騎士','流星郵差','琉璃狐','發條鴞','極光旅人','夜航員','泡泡博士','星砂小鬼','黃銅鷹'];
  function bots(gid){const W=wkInfo(),f=Math.min(1,(Date.now()-W.start)/(7*DAY)*1.15),base=gid==='all'?2600:260;
    return BOTS.slice(0,10).map((n,i)=>{const h=hsh(W.id+gid+n),t=base*(.15+((h%1000)/1000)*.35+i*.11);return{id:'bot'+i,n,s:Math.round(t*Math.pow(f,.85+(h%7)/20)),bot:1,ti:'電腦對手'}})}
  function board(gid,online,per){const cur=M.wk.id===wkInfo().id;const sc=per==='mo'?(M.mo&&M.mo.id===moId()?M.mo.all|0:0):per==='tot'?Math.max(M.tot==null?0:M.tot,M.life|0):!cur?0:gid==='all'?(M.wk.all|0):(M.wk.g[gid]|0);const mine={id:pid(),n:myName()||'你',s:sc,me:1,ti:title()};
    let L=online?online.slice():[];if(!L.some(x=>x.me))L.push(mine);else L.forEach(x=>{if(x.me)x.s=Math.max(x.s,mine.s)});
    if(L.length<8)L=L.concat(per==='tot'||per==='mo'?[]:bots(gid));return L.sort((a,b)=>b.s-a.s)}

  /* ---------- 介面：首頁面板 ---------- */
  document.head.insertAdjacentHTML('beforeend',`<style id="metacss">
#mhub{position:relative;margin:6px 16px 18px;padding:14px 14px 12px;border-radius:24px;background:radial-gradient(120% 90% at 85% 0%,#4b2fa0 0%,#251a5c 45%,#160f3a 100%);box-shadow:0 0 0 2px #ffd98a,0 0 0 4px #7a4a0e,0 12px 30px #0009;color:#f4ecff;overflow:hidden}
.mbars{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;margin:10px 0 8px}
.mbars div{font-size:11px;color:#d8cfff}
.mbars i{display:block;height:7px;border-radius:9px;background:#ffffff1c;margin-top:3px;overflow:hidden}
.mbars i b{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--c1),var(--c3))}
.mrg{margin:4px 0 8px;padding:9px 11px;border-radius:14px;background:#ffffff10;box-shadow:0 0 0 1px #ffd98a55 inset}.mrgt{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#f0e6ff}.mrgt b{color:#ffd166}.mrgt span{color:#b9acdf;font-size:12px}
.mrgd{display:flex;gap:6px;margin:7px 0}.mrgd i{flex:1;text-align:center;font-style:normal;font-size:12px;font-weight:800;padding:5px 0;border-radius:999px;color:#8a7aa8;background:#ffffff0d;box-shadow:0 0 0 1px #ffffff22 inset}.mrgd i.on{color:#1a1030;background:var(--c);box-shadow:0 0 10px var(--c)}
.mrgb{width:100%;min-height:38px;border-radius:999px;background:#ffd166;color:#4a2600;font-weight:900;font-size:13px}.mrg small{display:block;margin-top:6px;font-size:11.5px;line-height:1.5;color:#cfc2f5}
.mchips{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}
.mchips span{font-size:11.5px;padding:4px 9px;border-radius:999px;background:#ffffff14;box-shadow:0 0 0 1px #ffffff22 inset;color:#f0e6ff}
.mchips span b{color:#ffd166}
.mql{display:flex;flex-direction:column;gap:5px;margin:2px 0 10px}
.mql div{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#e8ddff}
.mql div i{flex:none;width:58px;height:6px;border-radius:6px;background:#ffffff1c;overflow:hidden}.mql div i b{display:block;height:100%;background:#7dffcf}
.mql div.ok{opacity:.55;text-decoration:line-through}
.mql div span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mbtn{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
.mlg{display:block;width:100%;margin:0 0 8px;min-height:42px;border-radius:14px;font-weight:900;font-size:13px;color:#4a2600;background:linear-gradient(180deg,#ffe78a,#ffab1f);animation:mglow 1.4s ease-in-out infinite}
.mpass{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.mpass div{padding:7px 2px;border-radius:12px;background:#ffffff0d;text-align:center;font-size:10.5px;color:#cfc2f5;line-height:1.3}.mpass div i{display:block;font-style:normal;font-size:18px}.mpass div.on{background:#ffd16622;box-shadow:0 0 0 1.5px #ffd166 inset;color:#ffe9b8}.mpass div.nx{box-shadow:0 0 0 1.5px #9cc8ff inset}
.mbig{height:10px;border-radius:9px;background:#ffffff1c;overflow:hidden;margin:4px 0 10px}.mbig b{display:block;height:100%;background:linear-gradient(90deg,#9cc8ff,#ffd166)}
.mcg.z button{min-height:74px}.mcg.z button.no i{filter:brightness(0) invert(.3)}
.mbtn button{min-height:52px;padding:6px 2px;border-radius:14px;background:linear-gradient(180deg,#3a2c86,#241a5a);box-shadow:0 0 0 1.5px #ffd98a99,0 3px 0 #0e0a2a;color:#ffe9b8;font-size:11.5px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1.15}
.mbtn button i{font-style:normal;font-size:18px}
.mbtn button.hot{background:linear-gradient(180deg,#ffe78a,#ffab1f);color:#4a2600;animation:mglow 1.4s ease-in-out infinite}
@keyframes mglow{50%{box-shadow:0 0 0 2px #fff,0 0 18px #ffd166,0 3px 0 #a35c08}}
#meta .tabs2{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 10px;flex:none;scrollbar-width:none}
#meta .tabs2 button{flex:none;padding:8px 14px;border-radius:999px;background:#ffffff12;color:#e6dcff;font-weight:800;font-size:14px;box-shadow:0 0 0 1px #ffffff22 inset}
#meta .tabs2 button.on{background:linear-gradient(180deg,#ffe78a,#ffab1f);color:#4a2600}
#mbody{padding-bottom:40px;color:#efe6ff}
#mbody h4{margin:16px 0 8px;font-size:15px;color:#ffe9b8}
#mbody p.ds{margin:0 0 8px;font-size:12.5px;color:#c9b8ff;line-height:1.5}
.msky{width:100%;border-radius:20px;background:radial-gradient(90% 70% at 50% 30%,#2a1f6a,#0d0a26);box-shadow:0 0 0 1.5px #ffd98a88;display:block}
.mneed{display:flex;flex-direction:column;gap:6px}
.mneed div{display:flex;gap:8px;align-items:center;font-size:13.5px;padding:8px 10px;border-radius:12px;background:#ffffff0d}
.mneed div b{width:22px;height:22px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:13px;background:#ffffff1c}
.mneed div.ok b{background:#3ad08a;color:#04261a}
.mgo{display:block;width:100%;margin:12px 0 0;min-height:50px;border-radius:999px;font-weight:900;font-size:17px;color:#4a2600;background:linear-gradient(180deg,#ffe78a,#ffab1f);box-shadow:0 0 0 2px #fff8,0 4px 0 #a35c08}
.mgo:disabled{opacity:.4;filter:grayscale(.6)}
.mperk{display:flex;flex-direction:column;gap:4px;font-size:12.5px}
.mperk div{padding:6px 10px;border-radius:10px;background:#ffffff0a;color:#cfc2f5}.mperk div.on{color:#ffd166;background:#ffd16614}
.mcg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.mcg button{position:relative;padding:8px 2px 6px;border-radius:14px;background:#ffffff0d;box-shadow:0 0 0 1.5px var(--rc) inset;color:#fff;display:flex;flex-direction:column;align-items:center;gap:1px;min-height:84px}
.mcg button.no{opacity:.42;filter:grayscale(1)}.mcg button.no i{filter:brightness(0) invert(.35)}
.mcg i{font-style:normal;font-size:28px;line-height:1.2}.mcg b{font-size:11px;line-height:1.25}.mcg small{font-size:10px;color:var(--rc)}
.mcg em{position:absolute;right:5px;top:3px;font-style:normal;font-size:10px;color:#ffd166}
.mcg button.no{opacity:.62;filter:none}.mcg button.no b{color:#cfc2f5}.mcg button.rd{opacity:1;box-shadow:0 0 0 2px #ffd166 inset,0 0 12px #ffd16688;animation:mrdp 1.2s ease-in-out infinite}.mcg button.rd i{filter:none}.mcg small.go{color:#ffd166;font-weight:900}
@keyframes mrdp{50%{transform:scale(1.05)}}
.mcg u,.mcu u{display:block;width:78%;height:4px;margin-top:3px;border-radius:3px;background:#ffffff1c;overflow:hidden}.mcg u s,.mcu u s{display:block;height:100%;background:var(--rc);border-radius:3px}.mcu u{width:100%}.mcut{display:flex;flex-direction:column;min-width:0}
.mcw{display:grid!important;grid-template-columns:repeat(4,1fr);gap:5px}.mcw button{font-size:11.5px;padding:7px 2px!important;white-space:nowrap}
.mwh{display:flex;align-items:center;justify-content:space-between;margin:16px 0 8px}
.mwh b{font-size:15px;color:var(--wg)}.mwh small{font-size:11.5px;color:#c9b8ff}
.mboxr{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mboxr button{min-height:56px;border-radius:16px;background:linear-gradient(180deg,var(--w1),var(--w2));box-shadow:0 0 0 1.5px #ffd98a88,0 3px 0 #0008;color:#fff;font-weight:800;font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.mboxr button small{font-size:11px;opacity:.85}
.mboxr button:disabled{opacity:.4}
.mal{display:flex;flex-direction:column;gap:6px}
.mal div{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:14px;background:#ffffff0b}
.mal div.on{background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 22%,transparent),#ffffff08);box-shadow:0 0 0 1px var(--tc) inset}
.mal div>i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:13px;background:#ffffff14;color:#8f86b8}
.mal div.on>i{background:var(--tc);color:#2a1a00}
.mal div span{flex:1;min-width:0}.mal div span b{display:block;font-size:13.5px}.mal div span small{font-size:11.5px;color:#b9acdf}
.mal div em{font-style:normal;font-size:11.5px;color:#b9acdf;white-space:nowrap}
.mal div.qgo{cursor:pointer}.mal div.qgo:active{filter:brightness(1.2)}.mal div.qgo em{color:#7dffcf;font-weight:900}
.mlbsel{width:100%;padding:11px;border-radius:12px;background:#1d1550;color:#fff;font-size:15px;border:1.5px solid #ffd98a88;margin-bottom:8px}
.mlb{display:flex;flex-direction:column;gap:5px}
.mlb div{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:12px;background:#ffffff0b;font-size:14px}
.mlb div.me{background:linear-gradient(90deg,#ffd16633,#ffffff0b);box-shadow:0 0 0 1.5px #ffd166 inset}
.mlb div>b{width:26px;text-align:center;color:#ffd166}.mlb div span{flex:1;min-width:0}.mlb div span small{display:block;font-size:11px;color:#b9acdf}
.mlb div em{font-style:normal;font-weight:900;color:#ffe9b8}
.mname{display:flex;gap:8px;margin:0 0 10px}.mname input{flex:1;min-width:0;padding:10px;border-radius:12px;border:1.5px solid #ffd98a66;background:#1d1550;color:#fff;font-size:15px}
.mname button{padding:0 14px;border-radius:12px;background:#ffd166;color:#4a2600;font-weight:900}
.mtl{display:flex;flex-wrap:wrap;gap:6px}.mtl button{padding:7px 12px;border-radius:999px;background:#ffffff12;color:#e6dcff;font-size:13px;font-weight:700}.mtl button.on{background:#ffd166;color:#4a2600}
#orw{display:flex;flex-direction:column;gap:6px;margin:2px 0 10px;text-align:left}
#orw:empty{display:none}
#orw .mrd{padding:8px 12px;border-radius:14px;background:#ffd1661a;box-shadow:0 0 0 1px #ffd16666 inset}
#orw .mrd b{display:block;color:#ffd166;font-size:17px}#orw small{display:block;font-size:11.5px;color:#cfc2f5;line-height:1.45}
#orw .mres{padding:6px 12px;border-radius:12px;font-weight:900;font-size:13px;color:#2a1a00;background:linear-gradient(90deg,#7dffcf,#ffd166,#ff9fd2,#9cc8ff);text-align:center;animation:mglow 1.4s ease-in-out infinite}
#orw .mrc{display:flex;align-items:center;gap:4px;font-size:11.5px;color:#cfc2f5}
#orw .mrc i{width:10px;height:10px;border-radius:50%;background:#ffffff22}#orw .mrc i.on{background:#ffd166;box-shadow:0 0 6px #ffd166}
#orw .mrc span{margin-left:6px}
#orw .mrl{padding:8px 12px;border-radius:12px;background:#ff5a6e1a;color:#ffb0b8;font-weight:800;font-size:14px}
.mdr{display:flex;flex-wrap:wrap;gap:6px}
.mcu{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 6px;border-radius:12px;background:#ffffff10;box-shadow:0 0 0 1.5px var(--rc) inset;animation:up .3s ease-out}
.mcu i{font-style:normal;font-size:24px}.mcu b{font-size:13px;color:#fff}.mcu small{font-size:10.5px!important;color:var(--rc)!important}
#orw .mq{padding:6px 12px;border-radius:12px;background:#7dffcf18;color:#b8ffe6;font-weight:800;font-size:13px}#orw .mq.ac{background:#ffffff0d;color:var(--tc)}
#meta{background:radial-gradient(120% 60% at 80% 0%,#4b2fa0,#1d1450 50%,#0f0a2e)}
#ocard{max-height:calc(100dvh - 24px);overflow-y:auto}
#mtoast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 10px);transform:translate(-50%,-140%);z-index:80;min-width:220px;max-width:90vw;padding:10px 16px;border-radius:16px;background:linear-gradient(170deg,#3a2c86,#1a1446);box-shadow:0 0 0 2px #ffd98a,0 10px 30px #000a;transition:transform .35s cubic-bezier(.2,1.4,.4,1);pointer-events:none;text-align:center}
#mtoast.on{transform:translate(-50%,0)}#mtoast b{display:block;font-size:15px}#mtoast small{font-size:12px;color:#d8cfff}
.mlvc{grid-column:1/-1;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:10px;margin:10px 0 0;padding:10px 12px;border-radius:16px;background:#ffffff0d;box-shadow:0 0 0 1px #ffd98a55 inset;font-size:12.5px;color:#e6dcff;text-align:left}
.mlvc span{flex:1}.mlvc b{color:#ffd166}.mlvc button{flex:none;padding:8px 12px;border-radius:999px;background:#ffd166;color:#4a2600;font-weight:900;font-size:13px}
</style>`);
  document.body.insertAdjacentHTML('beforeend',`<section id="meta" class="scr"><div class="in top"><button id="mback" class="rb" aria-label="返回"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div class="t">星軌工坊<small id="msub"></small></div><div class="mv" id="mdust"></div></div><div class="tabs2" id="mtabs"></div><div class="scroll" style="flex:1"><div class="in" id="mbody"></div></div></section><div id="mtoast"></div>`);
  $('op').insertAdjacentHTML('afterend','<div id="orw"></div>');
  /* 星軌工坊：角色列和天文台面板合成一張卡 */
  {const hd=document.querySelector('.L>header'),sh=document.createElement('div');sh.id='shop';hd.before(sh);sh.append(hd);sh.insertAdjacentHTML('beforeend','<div id="mhub"></div>');
    hd.querySelector('.who').insertAdjacentHTML('beforeend','<button id="mhinfo"><span></span><b></b></button>');$('mhinfo').onclick=()=>open('main')}

  const consPts=k=>{const r=rng(hsh('cons'+k)),n=5+k%3,p=[];for(let i=0;i<n;i++)p.push([8+r()*64,8+r()*44]);return p};
  function skySvg(full){const cols=4,W=80,H=60;let s='';
    const b0=Math.floor(Math.min(M.stage,MAXS-1)/12)*12;
    for(let k=0;k<12;k++){const ox=(k%cols)*W,oy=Math.floor(k/cols)*H,lit=b0+k<M.stage,nxt=b0+k===M.stage,p=consPts(b0+k);
      s+=`<g transform="translate(${ox} ${oy})" opacity="${lit?1:nxt?.75:.32}"><path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${lit?'#ffd98a':'#8a80c0'}" stroke-width="${lit?1.6:1}" ${lit?'':'stroke-dasharray="2 3"'}/>${p.map(q=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${lit?2.6:1.6}" fill="${lit?'#fff6d0':'#9a90d0'}"/>`).join('')}${full?`<text x="40" y="57" text-anchor="middle" font-size="7.5" font-weight="800" fill="${lit?'#ffd166':nxt?'#e6dcff':'#8a80c0'}">${b0+k+1}・${CONS[b0+k].replace(/^..・/,'')}</text>`:''}</g>`}
    return`<svg class="msky" viewBox="0 0 320 180">${s}</svg>`}
  let hubOpen=false;/* 首頁只露重點，細節收在「今日進度」裡 */
  function hub(){const el=$('mhub');if(!el)return;GAMES.forEach(registerWing);quests();buildAch();szCheck();annGift();const om=omen(),og=GAMES.find(g=>g.id===om.g),k=M.stage+1,Q=M.q;
    const HB=[['main',canRestore()?'可修復':'主線','<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',canRestore()],
      ['quest','委託','<path d="M9 4h6v3H9zM7 5.5H5V21h14V5.5h-2M9 12h6M9 16h4"/>'],
      ['col',actL().length?'可升級 '+actL().length:'收藏','<path d="M12 3l8 6-8 12L4 9zM4 9h16"/>',actL().length],
      ['season','季節','<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'],
      ['ach','成就','<circle cx="12" cy="9" r="5.5"/><path d="M8.7 13.6L7.5 21l4.5-2.4 4.5 2.4-1.2-7.4"/>'],
      ['lb','排行','<path d="M5 20v-7M12 20V5M19 20v-10"/>']];
    const ch=M.ch,live=Date.now()-ch.t<45*60e3&&ch.c;
    $('mhinfo').firstChild.textContent=M.stage>=MAXS?'天文台全部修復！可以重啟星域':`天文台 ${M.stage} / ${MAXS} 階${M.reb?`（第 ${M.reb+1} 輪）`:''}・下一座：${CONS[M.stage]}`;$('mhinfo').lastChild.textContent=`✦ ${Math.floor(M.dust)} 星塵`;
    el.innerHTML=`${lgCan()?`<button class="mlg" id="mlg">🎁 領取登入禮・第 ${(M.lg.n|0)%7+1} 天：${LGR[(M.lg.n|0)%7][0]}</button>`:''}
      <div class="mbtn">${HB.map(([t,n,p,hot])=>`<button data-t="${t}" class="${hot?'hot':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>${n}</button>`).join('')}</div>
      <details class="mmore" ${hubOpen?'open':''}><summary>今日進度<span>委託 ${Q.list.filter(q=>q.ok).length} / ${Q.list.length}・共鳴 ${rgInfo().got.length} / ${WING_IDS.length}</span></summary>
      <div class="mql">${[...Q.list,Q.week].map((q,i)=>`<div class="${q.ok?'ok':''}"><span>${i===Q.list.length?'【週】':''}${esc(q.t)}</span><i><b style="width:${(q.p/q.goal*100).toFixed(0)}%"></b></i></div>`).join('')}${window.MAS?MAS.hubRow():''}</div>
      ${rgBar(rgInfo(),!M.ch.intro)}
      ${M.stage<MAXS?`<div class="mbars">${WS().map(w=>{const W=WINGS[w],e=M.wE[w]||0;return`<div style="--c1:${W.c1};--c3:${W.gl}">${W.short} ${Math.floor(e)} / ${stE(k)}<i><b style="width:${Math.min(100,e/stE(k)*100).toFixed(1)}%"></b></i></div>`}).join('')}</div>`:''}
      <div class="mchips"><span>🔗 連鎖 <b>${live?ch.c:0}</b></span><span>今日閃耀 <b>${WINGS[om.w].short}</b></span><span>流星 <b>${og?esc(og.name):''}</b></span><span>⭐ Lv <b>${lvl().L}</b> ${lvl().rank}</span><span>🗓 ${SZ().nm} <b>剩 ${SZ().left} 天</b></span><span>🎟 通行證 <b>${passTier(M.sz.pt|0)}/50</b></span><span>📣 <b>${evt().nm}</b></span>${fest()?`<span>${fest().e} <b>${esc(fest().nm)}</b></span>`:''}</div></details>`;
    const dt=el.querySelector('.mmore');dt.ontoggle=()=>{hubOpen=dt.open}}
  $('mhub').addEventListener('click',e=>{if(e.target.closest('.mmore')&&!e.target.closest('button,[data-t]'))return;const lb=e.target.closest('#mlg');if(lb){lgClaim();hub();return}const b=e.target.closest('button[data-t],.mql [data-t]');open(b?b.dataset.t:'main')});

  /* ---------- 介面：星軌中心 ---------- */
  const TABS=[['main','主線'],['quest','委託'],['col','收藏'],['season','季節'],['ach','成就'],['lb','排行榜']];
  let tabNow='main',lbG='all',lbP='wk',achF='all',colW='';
  function open(t,gid){tabNow=t||'main';if(gid)lbG=gid;stop();render();show('meta');$('mbody').parentNode.scrollTop=0}
  $('mback').onclick=()=>home();
  $('mtabs').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b){tabNow=b.dataset.t;beep(620,.06);render();$('mbody').parentNode.scrollTop=0}});
  function render(){quests();buildAch();checkAch(true);
    $('mtabs').innerHTML=TABS.map(([k,n])=>`<button data-t="${k}" class="${k===tabNow?'on':''}">${n}</button>`).join('');
    $('mdust').textContent='✦ '+Math.floor(M.dust);$('msub').textContent=`${title()}・成就 ${pts()} 點`;
    const B=$('mbody');
    if(tabNow==='main'){const k=M.stage+1;
      B.innerHTML=`${skySvg(1)}<p class="ds">所有遊戲賺的星塵都會灌進天文台。四個分館的能量都要達標、收藏夠多奇物、再捐出星塵，就能點亮下一座星座。共 5 個星域 60 階，前 12 階每階星塵永久 +4%，之後每階 +1%。全部修完可以重啟星域，換永久星徽。${M.reb?`<br>目前第 ${M.reb+1} 輪：需求 ×${rbM()}、星徽 ${M.reb} 枚（星塵 +${M.reb*10}%）。`:''}</p>`+
        (M.stage<MAXS?`${k===6?rgBar(rgInfo(),!M.ch.intro):''}<h4>修復第 ${k} 階：${CONS[k-1]}</h4><div class="mneed">${needs(k).map(([t,ok])=>`<div class="${ok?'ok':''}"><b>${ok?'✓':''}</b>${esc(t)}</div>`).join('')}</div><button class="mgo" id="mrest" ${canRestore()?'':'disabled'}>點亮${CONS[k-1]}</button>`:`<h4>天文台全部修復！</h4><p class="ds">重啟星域：天文台階數和分館能量歸零，下一輪需求再多 50%，但會得到一枚永久星徽（星塵 +10%）。奇物、等級、季節、成就都保留。</p><button class="mgo" id="mreb">重啟星域（進入第 ${(M.reb|0)+2} 輪）</button>`)+
        `<h4>修復獎勵</h4><div class="mperk">${Object.entries(PERK).map(([s,t])=>`<div class="${pk(+s)?'on':''}">第 ${s} 階・${t}</div>`).join('')}</div>
        <h4>規則</h4><p class="ds">・過關星塵＝星數 ×10＋關卡深度；無盡類看撐多久，破紀錄再加。<br>・<b>連鎖</b>：每換一款不同遊戲過關 +1，每層星塵 +10%（上限 ${chainCap()} 層）；和上一場不同分館再 +10%。失敗會讓連鎖減半，45 分鐘沒玩會歸零。<br>・<b>四館共鳴</b>：四個分館各過關一場就集滿（不用連續、順序隨意、同館重複不會清空），該場 ×1.5、必掉稀有以上奇物，集滿後進度重來。<br>・<b>今日閃耀分館</b>星塵 ×1.3、能量 ×2；<b>今日流星</b>遊戲第一場 ×2 並必掉奇物，之後 ×1.25。<br>・奇物以<b>碎片</b>掉落，只會掉該分館的；碎片集滿就能組成奇物。每館有 5 個系列：初代珍藏收齊普通 6 件該館星塵 +10%、全套再 +15%；其他系列每收齊一套該館 +4%。</p>`;
      const r=$('mrest');if(r)r.onclick=()=>{if(restore())render()};
      const rb=$('mreb');if(rb)rb.onclick=()=>{if(M.stage<MAXS)return;if(!rb.dataset.ok){rb.dataset.ok=1;rb.textContent='再按一次確認重啟';return}M.reb=(M.reb|0)+1;M.stage=0;M.wE={};sv();checkAch();
        toast(`星域重啟！第 ${M.reb+1} 輪`,`得到星徽 ×${M.reb}：星塵永久 +${M.reb*10}%`,'#ffd166');try{FX.confetti(['#ffd166','#fff','#c77dff','#4cc9f0'])}catch(e){}render()}}
    else if(tabNow==='quest'){const Q=M.q;
      B.innerHTML=`${rgBar(rgInfo(),true)}<p class="ds">每天換一批委託，完成就自動領獎：每日 40 星塵＋2 片奇物碎片＋季節貼紙＋通行證 30 點；每週委託 250 星塵＋4 片史詩以上碎片＋稀有以上貼紙＋通行證 150 點。</p><h4>今日委託</h4><div class="mal">${Q.list.map(q=>qRow(q)).join('')}</div><h4>本週委託</h4><div class="mal">${qRow(Q.week)}</div>${window.MAS?MAS.html():''}
      <h4>今日星象</h4><div class="mal">${(()=>{const om=omen(),g=GAMES.find(x=>x.id===om.g);return`<div class="on" style="--tc:${WINGS[om.w].gl}"><i>✦</i><span><b>閃耀分館：${WINGS[om.w].name}</b><small>這館的遊戲星塵 ×1.3、天文台能量 ×2</small></span></div><div class="on" style="--tc:#ffd166"><i>☄</i><span><b>流星遊戲：${g?esc(g.name):''}</b><small>今天第一場 ×2 且必掉奇物</small></span><button class="mlvb" data-go="${om.g}" style="padding:7px 12px;border-radius:999px;background:#ffd166;color:#4a2600;font-weight:900">去玩</button></div>`})()}</div>`;
      if(window.MAS)MAS.bind(B);
      B.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const g=GAMES.find(x=>x.id===b.dataset.go);if(g)levels(g)});
      B.querySelectorAll('[data-qg]').forEach(b=>b.onclick=()=>{const q=[...Q.list,Q.week][+b.dataset.qg],g=q&&qTarget(q);if(g){qPrev=g.id;levels(g)}})}
    else if(tabNow==='col'){const cost=boxCost(),free=(pk(12)&&M.q.free!==dstr())||(M.q.free2|0)>0,rl=actL();if(!WS().includes(colW))colW=WS()[0];
      const cv=M.cvMsg?`<div class="mq" style="--tc:#7dffcf">收藏升級完成：你原本的 ${M.cvMsg} 件奇物都保留了，之後新奇物改成撿碎片組合。</div>`:'';if(M.cvMsg){delete M.cvMsg;sv()}
      const card=c=>{const own=hasC(c.id),f=frN(c.id),nd=FRAG[c.r],rd=ready(c),st=starOf(c),ur=upReady(c),uf=M.uf[c.id]|0,un=own?upNeed(c):1;return`<button class="${own?'':'no'}${rd||ur?' rd':''}" data-c="${c.id}" style="--rc:${RAR[c.r][1]}">${own?`<em>★${st}</em>`:''}<i>${c.e}</i><b>${own||f?esc(c.n):'？？？'}</b>${own?(st>=5?`<small>${RAR[c.r][0]}・滿星</small>`:ur?`<small class="go">點我升星</small>`:`<small>升★${st+1} ${uf}/${un}</small><u><s style="width:${(uf/un*100).toFixed(0)}%"></s></u>`):rd?`<small class="go">點我組合</small>`:`<small>🧩 ${f} / ${nd}</small><u><s style="width:${(f/nd*100).toFixed(0)}%"></s></u>`}</button>`};
      B.innerHTML=cv+`<p class="ds">已組成 ${owned()} / ${CUR.length} 件・升星 ${upTot()} / ${CUR.length*4}・星砂 ${M.sand}<br>玩遊戲會掉<b>奇物碎片</b>，集滿就能組成奇物（普通 3、稀有 8、史詩 16、傳說 30 片）。收藏後再撿到的碎片用來<b>升星 ★2～★5</b>，每升一星星塵永久 +0.05%；滿星後才會變星砂。點奇物可以花星砂補 1 片。</p>`+
      (rl.length?`<button class="mgo" id="masm">🧩 一次組合／升星 ${rl.length} 件</button>`:'')+
      `<h4>星盒</h4><p class="ds">花星塵開一個指定分館的星盒，得到 3 份碎片（共 6 片以上），史詩、傳說機率比玩遊戲高。每天前 ${pk(24)?4:3} 個 ${boxBase()} 星塵，之後每多開一個漲價（現在 ${cost}）${free?'。現在有免費星盒可以開！':''}。連續 ${PITY} 次沒出史詩，下一次一定出。</p>
      <div class="mboxr">${WS().map(w=>`<button data-box="${w}" style="--w1:${WINGS[w].c1};--w2:${WINGS[w].c2}" ${M.dust>=cost||free?'':'disabled'}>${WINGS[w].short}星盒<small>${free?'免費':'✦ '+cost}</small></button>`).join('')}</div>
      <div id="mboxo" class="mdr" style="margin-top:8px"></div>
      <div class="mtl mcw" style="margin:16px 0 4px">${WS().map(w=>{const n=CUR.filter(c=>c.w===w&&hasC(c.id)).length,r=CUR.filter(c=>c.w===w&&ready(c)).length;return`<button data-cw="${w}" class="${w===colW?'on':''}">${WINGS[w].short} ${n}/${WN(w)}${r?' 🧩':''}</button>`}).join('')}</div>`+
      SER.filter(x=>x.w===colW).map(x=>{const n=x.items.filter(c=>hasC(c.id)).length,s0=/S0$/.test(x.id),W=WINGS[colW];
        return`<div class="mwh" style="--wg:${W.gl}"><b>${esc(x.n)}</b><small>${n} / ${x.items.length}${s0?(setF(colW)?'・全套 +25%':setN(colW)?'・普通套組 +10%':'・普通 6 件 +10%、全套 +25%'):serDone(x)?'・已收齊 +4%':'・收齊 +4%'}</small></div><div class="mcg">${x.items.map(card).join('')}</div>`}).join('')+
      `<h4>傳說奇物效果</h4><div class="mperk">${Object.entries(LEG).map(([id,t])=>`<div class="${hasC(id)?'on':''}">${CURM[id].e} ${CURM[id].n}：${t}</div>`).join('')}</div>`;
      B.querySelectorAll('[data-cw]').forEach(b=>b.onclick=()=>{colW=b.dataset.cw;beep(620,.05);const y=$('mbody').parentNode.scrollTop;render();$('mbody').parentNode.scrollTop=y});
      const ma=$('masm');if(ma)ma.onclick=()=>{const l=actL();l.forEach(c=>{if(!assemble(c,true))upgrade(c,true)});sv();checkAch();beep(660,.08);beep(990,.18,'sine',.06,.1);
        try{FX.confetti(['#ffd166','#fff',...l.slice(0,3).map(c=>RAR[c.r][1])])}catch(e){}toast(`組合／升星 ${l.length} 件奇物！`,l.slice(0,4).map(c=>c.n).join('、')+(l.length>4?'…':''),'#ffd166');render()};
      B.querySelectorAll('[data-box]').forEach(b=>b.onclick=()=>{const fr=pk(12)&&M.q.free!==dstr(),f2=(M.q.free2|0)>0;if(!fr&&!f2&&M.dust<boxCost())return;if(fr)M.q.free=dstr();else if(f2)M.q.free2--;else{M.dust-=boxCost();boxUse()}M.boxes++;
        const os=[grant(b.dataset.box,0,[58,29,10,3],3),grant(b.dataset.box,0,[58,29,10,3],2),grant(b.dataset.box,0,[58,29,10,3])];sv();checkAch();beep(523,.1);beep(784,.14,'sine',.06,.12);if(os.some(o=>o.c.r>=2))try{FX.confetti(['#c77dff','#fff','#ffd166'])}catch(e){}
        colW=b.dataset.box;render();$('mboxo').innerHTML=os.map(cuChip).join('')});
      B.querySelectorAll('.mcg button[data-c]').forEach(b=>b.onclick=()=>{const c=CURM[b.dataset.c];if(!c)return;const sy=$('mbody').parentNode.scrollTop;if(ready(c)){assemble(c);sv();checkAch();render();$('mbody').parentNode.scrollTop=sy;return}
        if(upReady(c)){upgrade(c);sv();checkAch();render();$('mbody').parentNode.scrollTop=sy;return}const own=hasC(c.id);if(own&&starOf(c)>=5){toast(c.n,'已經滿星了','#ffd166');return}
        const need=FCOST[c.r];if(M.sand<need){toast('星砂不夠',`補 1 片${c.n}碎片需要 ${need} 星砂，目前 ${M.sand}`,'#ff9fb0');return}
        M.sand-=need;if(own)M.uf[c.id]=(M.uf[c.id]|0)+1;else M.fr[c.id]=frN(c.id)+1;sv();beep(880,.08);if(ready(c))toast(c.n+' 碎片集滿了','再點一次就能組合',RAR[c.r][1]);if(upReady(c))toast(c.n+' 可以升星了','再點一次升星',RAR[c.r][1]);const y=$('mbody').parentNode.scrollTop;render();$('mbody').parentNode.scrollTop=y})}
    else if(tabNow==='season'){szCheck();const Z=SZ(),zs=M.sz,n=Object.keys(zs.own||{}).length,pt=zs.pt|0,tr=passTier(pt),F=fest(),NF=nextFest(),EV=evt(),FD=t=>{const d=new Date(t);return`${d.getMonth()+1}/${d.getDate()}`};
      const zc=c=>{const h=szHas(c.id);return`<button class="${h?'':'no'}" data-z="${c.id}" style="--rc:${RAR[c.r][1]}"><i>${c.e}</i><b>${h?esc(c.n):'？？？'}</b><small>${RAR[c.r][0]}</small></button>`};
      const lo=Math.max(1,Math.min(tr-1,PMAX-9)),tl=[];for(let i=lo;i<lo+10&&i<=PMAX;i++)tl.push(i);
      B.innerHTML=`<h4>第 ${Z.no} 季「${Z.nm}」・剩 ${Z.left} 天</h4><p class="ds">${FD(Z.start)}～${FD(Z.end-DAY)}。每 6 週換一本新相簿，只有當季拿得到。玩遊戲、完成委託、通行證和登入禮都會給<b>季節貼紙</b>；重複的貼紙變成<b>季星</b>，可以開季節寶庫。收齊一套送紙娃娃限定服裝（綁定的奇物直接送），收齊整本送限定稱號。季末沒用完的季星換成星砂。</p>
        <div class="mchips"><span>已收 <b>${n} / 81</b></span><span>收齊 <b>${Object.keys(zs.done||{}).length} / 9</b> 套</span><span>季星 <b>${zs.star|0}</b></span></div>
        <button class="mgo" id="mzpk" ${(zs.star|0)>=ZPACK?'':'disabled'}>📦 開季節寶庫・${ZPACK} 季星（4 張）</button><div id="mzo" class="mdr" style="margin-top:8px"></div>
        <h4>🎟 星軌通行證・第 ${tr} / ${PMAX} 階</h4><div class="mbig"><b style="width:${(tr>=PMAX?100:(pt%PTIER)/PTIER*100).toFixed(1)}%"></b></div>
        <p class="ds">每 ${PTIER} 點升一階，獎勵自動領取。點數：每場 +10（每天上限 ${100+(pk(48)?30:0)}，今天已拿 ${zs.gd&&zs.gd.d===dstr()?zs.gd.v:0}）、每天第一場勝利 +40、每日委託 +30、每週委託 +150、登入禮 +20。50 階之後每 200 點再送星砂。</p>
        <div class="mpass">${tl.map(i=>`<div class="${i<=tr?'on':i===tr+1?'nx':''}"><i>${PRW(i)[1]}</i>${i} 階<br>${PRW(i)[0]}</div>`).join('')}</div>
        <h4>📣 本週活動：${EV.nm}</h4><p class="ds">${EV.d}（每週一換）</p>
        <h4>${F?F.e+' 節慶進行中：'+esc(F.nm):'🎊 節慶年曆'}</h4>${F?`<p class="ds">${FD(F.start)}～${FD(F.end-DAY)}，所有遊戲星塵 ×1.2，每場得到節慶代幣（三星 ×2）。代幣 ${M.fs.id===F.id?M.fs.t:0}：${FLAD.map(([k,l],i)=>`${M.fs.id===F.id&&(M.fs.cl>>i&1)?'✓':''}${k} 個 ${l}`).join('、')}。</p>`:''}
        <p class="ds">${NF?`下一個節慶：${NF.e} ${esc(NF.nm)}（${FD(NF.start)} 開始）。`:''}每年都有新年、情人節、兒童節、春節、元宵、端午、七夕、中秋、萬聖、聖誕，還有你開始玩的週年慶。</p>`+
        Z.sets.map(st=>{const k=st.items.filter(c=>szHas(c.id)).length;return`<div class="mwh" style="--wg:#ffe9b8"><b>${esc(st.n)}</b><small>${k} / 9${zs.done&&zs.done[st.k]?'・已收齊 ✓':'・收齊送限定服裝'}</small></div><div class="mcg z">${st.items.map(zc).join('')}</div>`}).join('')+
        `<h4>回憶館</h4><p class="ds">${M.szh.length?M.szh.slice().reverse().map(h=>`第 ${h.s+1} 季「${esc(h.nm)}」${h.n}/81 張・${h.sets} 套・通行證 ${h.tier} 階`).join('<br>'):'過去的季節會留在這裡。'}</p>
        ${Object.keys(M.fk).length?`<div class="mchips">${Object.values(M.fk).map(f=>`<span>${f.e} ${esc(f.nm)} ${f.y}</span>`).join('')}</div>`:''}`;
      const zp=$('mzpk');if(zp)zp.onclick=()=>{if((M.sz.star|0)<ZPACK)return;M.sz.star-=ZPACK;const os=szPack(1);sv();checkAch();beep(523,.1);beep(784,.14,'sine',.06,.12);if(os.some(o=>o.c.r>=2))try{FX.confetti(['#c77dff','#fff','#ffd166'])}catch(e){}
        const y=$('mbody').parentNode.scrollTop;render();$('mbody').parentNode.scrollTop=y;$('mzo').innerHTML=os.map(szChip).join('')}}
    else if(tabNow==='ach'){const all=ACH.length,got=ACH.filter(a=>M.ach[a.id]).length,ts=titles(),cur=title();
      const F=[['all','全部'],['main','主要'],['game','各遊戲'],['done','已達成']];
      const list=ACH.filter(a=>achF==='all'||(achF==='main'&&!a.gid)||(achF==='game'&&a.gid)||(achF==='done'&&M.ach[a.id])).sort((a,b)=>(!!M.ach[b.id]-!!M.ach[a.id])||0);
      B.innerHTML=`<p class="ds">已達成 ${got} / ${all}・成就點數 ${pts()}（銅 10、銀 25、金 60）。點數夠多會解鎖稱號，排行榜上會顯示。</p><h4>稱號</h4><div class="mtl">${ts.map(t=>`<button data-ti="${esc(t)}" class="${t===cur?'on':''}">${esc(t)}</button>`).join('')}</div>
        <p class="ds" style="margin-top:6px">下一個稱號：${(TITLES.find(x=>x[0]>pts())||[0,'已全部解鎖'])[1]}${TITLES.find(x=>x[0]>pts())?`（${TITLES.find(x=>x[0]>pts())[0]} 點）`:''}</p>
        <div class="mtl" style="margin:12px 0 8px">${F.map(([k,n])=>`<button data-af="${k}" class="${k===achF?'on':''}">${n}</button>`).join('')}</div>
        <div class="mal">${list.map(a=>{const on=!!M.ach[a.id],T=TIER[a.tier],p=a.p&&!on?a.p():null;return`<div class="${on?'on':''}" style="--tc:${T[2]}"><i>${T[0]}</i><span><b>${esc(a.n)}</b><small>${esc(a.d)}</small></span><em>${on?'+'+T[1]:p?`${Math.floor(p[0])}/${p[1]}`:''}</em></div>`}).join('')}</div>`;
      B.querySelectorAll('[data-ti]').forEach(b=>b.onclick=()=>{M.title=b.dataset.ti;sv();lbPush('all');render()});
      B.querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>{achF=b.dataset.af;render()})}
    else if(tabNow==='lb'){if(lbP!=='wk')lbG='all';const opts=[['all','總榜（全部遊戲）'],...GAMES.map(g=>[g.id,g.name])];
      B.innerHTML=`<div class="mname"><span class="mnmv">👤 ${esc(myName()||'尚未取暱稱')}<small>${esc(title())}</small></span><button id="mnmok">改暱稱</button></div>
        <div class="mtl" style="margin:0 0 8px">${[['wk','週榜'],['mo','月榜'],['tot','總榜']].map(([k,n])=>`<button data-lp="${k}" class="${k===lbP?'on':''}">${n}</button>`).join('')}</div>
        <select class="mlbsel" id="mlbs" ${lbP==='wk'?'':'hidden'}>${opts.map(([v,n])=>`<option value="${v}" ${v===lbG?'selected':''}>${esc(n)}</option>`).join('')}</select>
        <p class="ds" id="mlbn">${lbP==='mo'?`本月（${moId()}，每月 1 號重置）比的是所有遊戲賺到的星塵。`:lbP==='tot'?'總榜：累積賺到的星塵，不重置。':`本週（${wkInfo().id}，每週一重置）比的是在這款遊戲賺到的星塵。`}載入中…</p><button class="mlbme" id="mlbme">🪪 看我的名片・編輯展示櫃</button><p class="ds" style="margin-top:4px">點任何一位玩家，就能看他的名片、各款成績跟你的差距，還能一鍵挑戰他的影子。</p><div class="mlb" id="mlbl"></div>`;
      $('mnmok').onclick=()=>askName(false);
      $('mlbs').onchange=e=>{lbG=e.target.value;drawLb()};B.querySelectorAll('[data-lp]').forEach(b=>b.onclick=()=>{lbP=b.dataset.lp;render()});drawLb()}}
  /* 委託點了直接跳到對應遊戲：分館委託→該館遊戲；流星→今日流星遊戲；無盡委託→無盡遊戲；其餘→今天還沒玩過的遊戲。
     能挑的都是點下去當場隨機挑，跟上一次點到的不同款（限定聚會遊戲要湊人，不挑） */
  let qPrev='';
  const qTarget=q=>{const rnd=gs=>{const m=gs.filter(g=>g.id!==qPrev),c=m.length?m:gs;return c[Math.floor(Math.random()*c.length)]||null},
      pick=gs=>{const a=gs.filter(g=>g&&!g.gate),n=a.filter(g=>!g.endless),o=n.filter(g=>nextLv(g)>=0),td=(S.today&&S.today.d===dstr(Date.now())&&S.today.ids)||[],f=o.filter(g=>!td.includes(g.id));return rnd(f.length?f:o.length?o:n.length?n:a)};
    if(q.k==='res'){const x=rgInfo();return x.gid?GAMES.find(g=>g.id===x.gid):null}
    if(q.k==='wing')return pick(GAMES.filter(g=>g.wing===q.w));
    if(q.k==='meteor')return GAMES.find(g=>g.id===omen().g)||null;
    if(q.k==='endl')return rnd(GAMES.filter(g=>g.endless&&!g.gate));
    if(q.k==='distinct'||q.k==='chain'){const ex=q.k==='distinct'?(q.ids||[]):recentIds().slice(0,1);return pick(GAMES.filter(g=>!ex.includes(g.id)))||pick(GAMES)}
    return pick(GAMES)};
  const qRow=q=>{const tg=qTarget(q);return`<div class="${q.ok?'on':''}${tg?' qgo':''}" style="--tc:#7dffcf"${tg?` data-qg="${[...M.q.list,M.q.week].indexOf(q)}"`:''}><i>${q.ok?'✓':''}</i><span><b>${esc(q.t)}</b><small>${q.ok?'已完成':`進度 ${Math.floor(q.p*10)/10} / ${q.goal}`}</small></span>${tg?`<em>${q.k==='chain'?'去下一款':'去玩'} ›</em>`:''}</div>`};
  async function drawLb(){const g=lbG,l=$('mlbl');if(!l)return;const per=lbP,pre=LB.cache[perId(per)+'/'+g];l.innerHTML=lbRows(board(g,pre||null,per));
    const on=await lbGet(g,per);if(lbG!==g||lbP!==per||!$('mlbl'))return;$('mlbl').innerHTML=lbRows(board(g,on,per));
    $('mlbn').textContent=on?(per==='mo'?`本月（${moId()}）全球排行：所有遊戲賺到的星塵，每月 1 號重置。`:per==='tot'?'總榜：累積賺到的星塵，不重置。':`本週（${wkInfo().id}）全球排行：比的是在${g==='all'?'所有遊戲':'這款遊戲'}賺到的星塵，每週一重置。`):`目前連不上全球排行，先跟星軌電腦對手比（他們的分數會隨著這週慢慢變高）。連上網後成績會自動上傳。`;
    if(!myName()){$('mlbn').insertAdjacentHTML('beforeend','<br>你還沒取暱稱，成績先存在這支手機。<button class="mlbme" id="mlbnm">取暱稱或登入，把成績放上榜</button>');$('mlbnm').onclick=()=>askName(true)}}
  const lbRows=L=>{lbLast=L.slice(0,40);const AVM=window.__LBAV||(window.__LBAV={});lbLast.forEach(x=>{if(x.a)AVM[x.id]=x.a});return lbLast.map((x,i)=>`<div class="${x.me?'me':''}" data-pi="${i}" data-pid="${esc(x.id)}"><b>${i+1}</b><span>${esc(x.n)}${x.me?'（你）':''}<small>${esc(x.ti||'')}</small></span><em>✦ ${x.s}</em></div>`).join('')};

  /* ---------- 暱稱：第一次進遊戲就要取，全合輯（排行榜、星蛇、好友房、影子賽）共用 ---------- */
  document.body.insertAdjacentHTML('beforeend',`<div id="mnmov"><div class="mnmc"><div class="mnmi">✦</div><h2 id="mnmt">歡迎來到星軌工坊</h2><p id="mnmd">先取一個暱稱，排行榜、星蛇對戰、好友房間都會用這個名字。</p><input id="mnmin" maxlength="8" placeholder="暱稱（1～8 個字）" autocomplete="nickname"><p class="mnme" id="mnme"></p><button id="mnmgo" class="mgo">開始冒險</button><button id="mnmlog" class="mnmb"><b>登入已有的帳號</b><small>接回原本的暱稱、進度和排名</small></button><button id="mnmsolo" class="mnmb"><b>單機遊玩</b><small>不取暱稱、不上排行榜，進度存在這支手機</small></button><button id="mnmx" class="mnmx">取消</button></div></div>`);
  document.head.insertAdjacentHTML('beforeend',`<style>
#mnmov{position:fixed;inset:0;z-index:97;display:none;align-items:center;justify-content:center;padding:22px;background:#07051acc}
#mnmov.on{display:flex}
.mnmc{width:100%;max-width:340px;padding:24px 20px 18px;border-radius:26px;text-align:center;color:#efe6ff;background:radial-gradient(120% 80% at 80% 0%,#4b2fa0,#1d1450 60%,#120c34);box-shadow:0 0 0 2.5px #ffd98a,0 0 0 5px #7a4a0e,0 20px 60px #000c;animation:up .25s ease-out}
.mnmi{width:64px;height:64px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;font-size:30px;color:#ffd166;background:#120c34;box-shadow:0 0 0 2.5px #ffd98a,0 0 24px #ffd16666}
.mnmc h2{margin:0 0 6px;font-size:21px;color:#ffe9b8}.mnmc p{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:#cfc2f5}
#mnmin{width:100%;box-sizing:border-box;padding:13px;border-radius:14px;border:2px solid #ffd98a88;background:#120c34;color:#fff;font-size:18px;text-align:center}
.mnme{min-height:18px;margin:6px 0 0!important;color:#ff9fb0!important;font-size:12.5px!important}
.mnmb{display:block;width:100%;margin-top:10px;min-height:52px;padding:7px 12px;border-radius:16px;background:#ffffff14;color:#f4ecff;font-size:15px;line-height:1.35}.mnmb b{display:block}.mnmb small{display:block;font-size:12px;color:#c9b8ff}.mnmb[hidden],.mnmx[hidden]{display:none}
.mnmx{display:block;width:100%;margin-top:8px;min-height:40px;border-radius:999px;background:transparent;color:#b9acdf;font-weight:700}
.mnmv{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;padding:6px 12px;border-radius:12px;background:#1d1550;box-shadow:0 0 0 1.5px #ffd98a66 inset;font-weight:800;font-size:15px}
.mnmv small{font-size:11px;color:#b9acdf;font-weight:600}
#mnmchip{display:inline-flex!important;align-items:center;gap:4px;width:auto!important;height:auto!important;min-width:0!important;min-height:0!important;max-width:9em;margin-left:6px;padding:9px 13px!important;min-height:36px!important;margin-top:-6px;margin-bottom:-6px;line-height:1.3;border-radius:999px;font-size:11.5px;font-weight:800;color:#ffe9b8;background:#ffffff18;box-shadow:0 0 0 1px #ffd98a66 inset;vertical-align:middle;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
</style>`);
  const BAD=/[\u0000-\u001f<>]/;
  /* boot＝剛開遊戲：三選一（取暱稱、登入、單機遊玩）。其他地方要名字（連線、改名）就不給單機，但可以取消 */
  let askB=false;
  function askName(first,boot){const ov=$('mnmov'),inp=$('mnmin');const cur=myName();first=first||!cur;askB=boot===true;$('mnmsolo').hidden=!askB;$('mnmlog').hidden=boot==='inv'||!(window.PERM&&PERM.state()==='out');/* 從邀請連結進來：登入會離開頁面、斷掉邀請，只問名字就好 */
    $('mnmt').textContent=first?'歡迎來到星軌工坊':'修改暱稱';$('mnmd').textContent=first?'先取一個暱稱，排行榜、星蛇對戰、好友房間都會用這個名字。':'改完之後，排行榜、星蛇對戰、好友房間都會一起換成新名字。';
    $('mnmgo').textContent=first?'開始冒險':'儲存';$('mnmx').hidden=!!boot;$('mnmx').textContent='取消';inp.value=cur;$('mnme').textContent='';ov.classList.add('on');if(!boot)setTimeout(()=>{try{inp.focus()}catch(e){}},250)}
  /* 剛登入回來、還在接雲端進度時先不問：帳號原本的暱稱馬上就會回來 */
  function askBoot(n){if(myName()||netS().solo||$('mnmov').classList.contains('on'))return;const v=GDRV.get();if($('permov').classList.contains('on')||((v&&v.n||SYNC.st)&&n<40))return void setTimeout(()=>askBoot(n+1),500);askName(true,true)}
  $('mnmlog').onclick=()=>{$('mnmov').classList.remove('on');PERM.login();if(askB)setTimeout(()=>askBoot(0),500)};
  $('mnmsolo').onclick=()=>{const s=netS();s.solo=1;try{localStorage.setItem('puzzlebox.net',JSON.stringify(s))}catch(e){}$('mnmov').classList.remove('on');nameChip();toast('單機遊玩','想上排行榜或跟朋友連線時，點上面的「取暱稱」就好，進度都會留著','#ffd166')};
  $('mnmgo').onclick=()=>{const v=$('mnmin').value.trim();if(!v){$('mnme').textContent='請輸入暱稱';return}if(BAD.test(v)){$('mnme').textContent='暱稱不能有 < > 等符號';return}if(/[.#$[\]\/]/.test(v)){$('mnme').textContent='暱稱不能有 . # $ [ ] / 這些符號';return}if([...v].length>8){$('mnme').textContent='最多 8 個字';return}
    const go=$('mnmgo');if(go.disabled)return;go.disabled=true;$('mnme').textContent='確認名稱中…';
    nameClaim(v).then(st=>{go.disabled=false;if(st==='taken'){$('mnme').textContent=`「${nickClean(v)}」已經有人用了。${$('mnmlog').hidden?'換一個吧':'如果那就是你，按下面登入；不是就換一個'}`;return}if(st==='bad'){$('mnme').textContent='這個名稱不能用，換一個吧';return}$('mnme').textContent='';
    nickAsk=false;setName(v,st==='ok');$('mnmov').classList.remove('on');toast('你好，'+myName()+'！',st==='ok'?'暱稱已設定，全合輯都會用這個名字':'現在沒有網路，連上後會再確認有沒有人用','#ffd166');beep(784,.12);lbRename();nameChip();if($('meta').classList.contains('on'))render()})};
  $('mnmin').addEventListener('keydown',e=>{if(e.key==='Enter')$('mnmgo').click()});
  $('mnmx').onclick=()=>$('mnmov').classList.remove('on');
  function nameChip(){const h=document.querySelector('.L .who h1');if(!h)return;let c=$('mnmchip');if(!c){c=document.createElement('button');c.id='mnmchip';c.onclick=e=>{e.stopPropagation();askName(false)};}c.textContent='👤 '+(myName()||'取暱稱');if(c.parentNode!==h)h.appendChild(c)}
  /* ---------- 掛上原本的流程 ---------- */
  const W0=ui.win,L0=ui.lose;
  ui.win=function(s,text){const r=finish('win',Math.max(2,Math.min(3,s||2)),text);W0.call(ui,s,text);panel(r);if(r&&r.ach.length)r.ach.slice(0,2).forEach(a=>setTimeout(()=>toast('成就：'+a.n,a.d,TIER[a.tier][2]),900))};
  ui.lose=function(t,x){const r=finish('lose',0,t);L0.call(ui,t,x);panel(r);if(r&&r.ach&&r.ach.length)r.ach.slice(0,2).forEach(a=>setTimeout(()=>toast('成就：'+a.n,a.d,TIER[a.tier][2]),900))};
  const P0=play;play=function(g,n){P0(g,n);begin();panel(null)};
  const H0=home;home=function(){H0();hub();nameChip();if(!window.__nc&&myName()){window.__nc=1;nickCheck()}nickShow();const v=lvl();try{$('lvnum').textContent=v.L;$('xpbar').style.width=(v.cur/v.need*100).toFixed(1)+'%';$('sumdone').textContent=`${v.rank}・再 ${v.need-v.cur} 經驗升級`}catch(e){}};
  const V0=levels;levels=function(g){V0(g);registerWing(g);const gs=S.g[g.id]||{},wk=M.wk.id===wkInfo().id?(M.wk.g[g.id]|0):0,om=omen();buildAch();
    const box=$('hero');box.querySelectorAll('.mlvc').forEach(e=>e.remove());
    box.insertAdjacentHTML('beforeend',`<div class="mlvc"><span>本週星塵 <b>✦ ${wk}</b>・熟練 <b>Lv ${window.MAS?MAS.lv(g).L:1}</b> ${window.MAS?MAS.lv(g).rank:''}<br><small>${WINGS[g.wing].short}・${om.g===g.id?'今日流星 ×2！':om.w===g.wing?'今日閃耀分館 ×1.3':'奇物從這館掉落'}${gs.f?`・累積 ${gs.f} 場`:''}</small></span><button data-lb="${g.id}">排行榜</button></div>`);
    box.querySelector('[data-lb]').onclick=()=>open('lb',g.id)};
  // 舊存檔補助：用現有星星換算初始能量與星塵（只做一次）
  if(!M.boot){M.boot=1;GAMES.forEach(registerWing);let tot=0;GAMES.forEach(g=>{const p=prog(g);if(!p.stars)return;tot+=p.stars;M.wE[g.wing]=(M.wE[g.wing]||0)+p.stars*5;S.g[g.id]=S.g[g.id]||{f:p.done,d:0,w:p.done}});
    M.dust+=tot*3;M.life+=tot*3;sv();if(tot)setTimeout(()=>toast('星軌工坊開放！',`依你已拿到的 ${tot} 顆星，送 ${tot*3} 星塵與分館能量`,'#ffd166'),1200)}
  setTimeout(()=>checkAch(true),0);
  if(!myName())setTimeout(()=>askBoot(0),600);
  window.addEventListener('online',()=>{lbQ.add('all');lbFlush()});
  /*PROF_START*/
  /* ---------- v84 玩家資料頁：排行榜點人看名片（得意之作、展示櫃、紙娃娃、最常玩、徽章、動態、一鍵挑戰） ---------- */
  const PK='puzzlebox.prof';let PF={};try{PF=JSON.parse(localStorage.getItem(PK)||'{}')||{}}catch(e){PF={}}
  PF.g=PF.g||{};PF.feed=Array.isArray(PF.feed)?PF.feed:[];PF.show=Array.isArray(PF.show)?PF.show:[];PF.snap=PF.snap||null;
  const pfSv=()=>{try{localStorage.setItem(PK,JSON.stringify(PF))}catch(e){}};
  const pg=id=>PF.g[id]||(PF.g[id]={});
  /* 最快通關存成 q=99999-秒×10（雲端同步合併時數字取大＝取最快） */
  const ftOf=o=>o&&o.q>0?Math.round((99999-o.q))/10:0;
  const fmtT=s=>!s?'—':s<60?`${s.toFixed(s<10?1:0)} 秒`:s<3600?`${Math.floor(s/60)} 分 ${Math.round(s%60)} 秒`:`${Math.floor(s/3600)} 時 ${Math.round(s%3600/60)} 分`;
  const fmtH=s=>!s?'0 分':s<3600?`${Math.max(1,Math.round(s/60))} 分`:`${(s/3600).toFixed(s<36000?1:0)} 小時`;
  const ago=t=>{const d=(Date.now()-t)/1000;return d<90?'剛剛':d<3600?`${Math.round(d/60)} 分鐘前`:d<86400?`${Math.round(d/3600)} 小時前`:d<172800?'昨天':`${Math.round(d/86400)} 天前`};
  const feedAdd=txt=>{PF.feed.unshift([Date.now(),String(txt).slice(0,40)]);PF.feed=PF.feed.slice(0,14);pfSv()};
  const GM=id=>GAMES.find(g=>g.id===id);
  const hiOf=g=>{if(!g||g.endless)return 0;const b=save[g.id]||{};let h=0;for(const k in b)if(/^\d+$/.test(k))h=Math.max(h,+k+1);return h};
  /* 遊玩時間：在遊戲畫面、沒暫停、App 在前景時每 5 秒累加 */
  let ptDirty=0;
  setInterval(()=>{if(!curG||PAUSED||document.visibilityState!=='visible'||!$('play').classList.contains('on')||$('ov').classList.contains('on'))return;
    const o=pg(curG.id);o.pt=(o.pt|0)+5;if(++ptDirty>=6){ptDirty=0;pfSv()}},5000);
  /* 每場的時間與星塵 */
  let pfT0=Date.now(),pfDone=0;
  const P1=play;play=function(g,n){pfT0=Date.now();pfDone=0;P1(g,n);chipShow()};
  function pfEnd(win,life0){if(pfDone)return;pfDone=1;const g=curG;if(!g)return;const o=pg(g.id),sec=(Date.now()-pfT0)/1000,dust=Math.max(0,Math.round(M.life-life0));
    const nm=g.name,rec=[];
    if(dust>(o.bs|0)&&dust>0){if(o.bs)rec.push(`${nm}單場星塵新紀錄 ✦${dust}`);o.bs=dust}
    if(g.endless&&sec>(o.ls|0)){o.ls=Math.round(sec)}
    if(win&&!g.endless&&!g.free&&sec>=1){const q=Math.round(99999-sec*10);if(q>(o.q|0)){if(o.q)rec.push(`${nm}最快通關 ${fmtT(sec)}`);o.q=q;o.fn=curN}}
    if(win&&!g.endless&&!g.free){const h=curN+1;if(h>(o.hi|0)){if(h>=10&&h%10===0)rec.push(`${nm}打到第 ${h} 關`);o.hi=h}}
    rec.slice(0,1).forEach(feedAdd);pfSv();pfSnap();chEnd(win,sec,dust);lbPush('prof')}
  {const W1=ui.win,L1=ui.lose;
    ui.win=function(s,text){const l0=M.life;W1.call(ui,s,text);try{pfEnd(true,l0)}catch(e){}};
    ui.lose=function(t,x){const l0=M.life;L1.call(ui,t,x);try{pfEnd(false,l0)}catch(e){}}}
  /* 最近動態：比對上次快照，自動記下升級、天文台、收藏、成就 */
  function pfSnap(){const L=lvl().L,own=CUR.filter(c=>hasC(c.id)).map(c=>c.id),ach=ACH.filter(a=>M.ach[a.id]).map(a=>a.id);
    const s=PF.snap;PF.snap={L,st:M.stage,own:own.length,ach:ach.length,reb:M.reb|0};
    if(!s){pfSv();return}
    if(M.stage>s.st)feedAdd(`點亮天文台第 ${M.stage} 階：${CONS[M.stage-1]}`);
    if((M.reb|0)>(s.reb|0))feedAdd(`重啟星域，進入第 ${(M.reb|0)+1} 輪`);
    if(L>s.L)feedAdd(`升到 Lv ${L}（${lvl().rank}）`);
    if(own.length>s.own){const nw=CUR.filter(c=>hasC(c.id)).sort((a,b)=>b.r-a.r)[0];const best=CUR.filter(c=>hasC(c.id)&&c.r>=2).slice(-1)[0];feedAdd(`收藏 +${own.length-s.own}（共 ${own.length} 件）${best?'・'+best.e+best.n:''}`)}
    if(ach.length>s.ach){const a=ACH.filter(a=>M.ach[a.id]).sort((x,y)=>M.ach[y.id]-M.ach[x.id])[0];if(a)feedAdd(`達成成就「${a.n}」`)}
    pfSv()}
  setTimeout(()=>{try{pfSnap()}catch(e){}},1500);
  /* 展示櫃：自己挑 3 件；沒挑就自動放最稀有、星最高的 */
  const showList=()=>{let L=PF.show.filter(id=>CURM[id]&&hasC(id));if(L.length<3){const auto=CUR.filter(c=>hasC(c.id)&&!L.includes(c.id)).sort((a,b)=>b.r-a.r||starOf(b)-starOf(a));L=L.concat(auto.slice(0,3-L.length).map(c=>c.id))}return L.slice(0,3)};
  /* 徽章：成就裡等級最高、最新的 8 個 */
  const badgeIds=()=>ACH.filter(a=>M.ach[a.id]).sort((a,b)=>b.tier-a.tier||M.ach[b.id]-M.ach[a.id]).slice(0,8).map(a=>a.id);
  /* 我的資料（也是上傳的內容） */
  function myProf(){const L=lvl(),g={};
    GAMES.forEach(x=>{const o=PF.g[x.id]||{},f=(S.g[x.id]&&S.g[x.id].f)|0,hi=Math.max(hiOf(x),o.hi|0);
      if(!f&&!hi&&!o.pt&&!o.bs)return;g[x.id]=[hi,ftOf(o),o.fn|0,o.bs|0,o.pt|0,f,o.ls|0]});
    let av=null;try{av=window.AV?window.AV.mine():null}catch(e){}
    return{v:1,L:L.L,rk:L.rank,ti:title(),av,st:M.stage|0,reb:M.reb|0,own:CUR.filter(c=>hasC(c.id)).length,tot:CUR.length,
      ap:pts(),an:ACH.filter(a=>M.ach[a.id]).length,sk:S.streak|0,bsk:S.bestStreak|0,wins:S.wins|0,
      show:showList().map(id=>[id,starOf(CURM[id])]),bd:badgeIds(),g,feed:PF.feed.slice(0,8),born:M.born|0}}
  let pfLast=0,pfSig='';
  async function profPush(){if(!navigator.onLine||!lbCanWrite())return;const wk=M.wk.id;if(!wk)return;const p=myProf(),sig=JSON.stringify(p);
    if(sig===pfSig||Date.now()-pfLast<60e3)return;pfLast=Date.now();
    try{const r=await fetch(`${LBU()}/lb/${wk}/prof/${pid()}.json`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({n:nickClean(myName()),s:0,ti:title().slice(0,8),t:{'.sv':'timestamp'},p})});if(r.ok)pfSig=sig}catch(e){}}
  /* 電腦對手也有一張固定的名片 */
  function botProf(x){const h=hsh('bp'+x.n);let z=h;const r=()=>{z=Math.imul(z^z>>>15,2246822507)+0x6b43a9b5>>>0;return(z%10000)/10000};
    const pool=GAMES.slice().sort(()=>r()-.5).slice(0,5+Math.floor(r()*5)),g={};
    pool.forEach((x2,i)=>{const hi=x2.endless?0:5+Math.floor(r()*(60-i*5));g[x2.id]=[hi,x2.endless?0:Math.round((18+r()*120)*10)/10,Math.max(0,hi-1),Math.round(30+r()*90),Math.round((1800+r()*36000)/(i+1)),Math.round(8+r()*80/(i+1)),x2.endless?Math.round(60+r()*400):0]});
    const own=CUR.filter((c,i)=>r()<.35);const L2=8+Math.floor(r()*40);
    return{v:1,bot:1,L:L2,rk:'電腦對手',ti:x.ti||'電腦對手',st:Math.floor(r()*14),own:own.length,tot:CUR.length,ap:Math.round(200+r()*1200),an:Math.round(15+r()*60),sk:1+Math.floor(r()*9),bsk:5+Math.floor(r()*30),
      show:own.sort((a,b)=>b.r-a.r).slice(0,3).map(c=>[c.id,1+Math.floor(r()*3)]),bd:ACH.filter(()=>r()<.12).sort((a,b)=>b.tier-a.tier).slice(0,6).map(a=>a.id),g,
      feed:[[Date.now()-r()*7e6,`點亮天文台第 ${1+Math.floor(r()*12)} 階`],[Date.now()-8e6-r()*6e7,`升到 Lv ${L2}`]]}}
  const PC={};
  async function getProf(x){if(x.me)return myProf();if(x.bot)return botProf(x);if(PC[x.id]&&Date.now()-PC[x.id].t<120e3)return PC[x.id].p;
    try{const r=await fetch(`${LBU()}/lb/${wkInfo().id}/prof/${x.id}.json`,{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();const p=j&&j.p&&typeof j.p==='object'?j.p:null;PC[x.id]={t:Date.now(),p};return p}catch(e){return undefined}}
  /* ---------- 一鍵挑戰：開同一關，跟對方的成績（影子）比 ---------- */
  let CH=null;
  function chipShow(){let c=$('pfch');if(!CH||!curG||curG.id!==CH.gid){if(c)c.remove();if(CH&&curG&&curG.id!==CH.gid)CH=null;return}
    if(!c){c=document.createElement('div');c.id='pfch';document.body.appendChild(c)}
    c.innerHTML=`👻 挑戰 <b>${esc(CH.n)}</b> 的影子：${CH.ft&&!curG.endless&&!curG.free?`⏱ ${fmtT(CH.ft)}・`:''}✦ ${CH.bs}`}
  function chEnd(win,sec,dust){if(!CH||!curG||curG.id!==CH.gid)return;const c=CH,g=curG;CH=null;const ch=$('pfch');if(ch)ch.remove();
    let ok,line;
    if(!g.endless&&!g.free&&c.ft&&c.n0===curN){ok=win&&sec<c.ft;line=win?(ok?`比 ${c.n} 快了 ${fmtT(c.ft-sec)}！`:`還差 ${fmtT(sec-c.ft)} 就追上 ${c.n}`):`${c.n} 的影子先到終點了`}
    else{ok=dust>c.bs;line=ok?`星塵 ✦${dust} 贏過 ${c.n} 的 ✦${c.bs}！`:`星塵 ✦${dust}，${c.n} 是 ✦${c.bs}，再加油`}
    if(ok)feedAdd(`在${g.name}挑戰贏了 ${c.n}`);
    setTimeout(()=>{const op=$('op');if(op)op.textContent+=`・👻 ${line}`;try{JOY.pop(ok?'挑戰成功！':'挑戰失敗',ok?'#ffd166':'#c9b8ff',line)}catch(e){}if(ok)try{FX.confetti(['#ffd166','#fff','#c77dff'])}catch(e){}},700)}
  function challenge(x,gid,row){const g=GM(gid);if(!g)return;const [hi,ft,fn,bs]=row;
    CH={gid,n:x.n,ft:ft||0,bs:bs|0,n0:g.endless||g.free?-1:(ft?fn:Math.max(0,hi-1))};pfClose();
    if(g.endless||g.free){levels(g);toast(`挑戰 ${x.n} 的影子`,`在這場賺到超過 ✦${bs|0} 星塵就贏`,'#c77dff')}else play(g,CH.n0)}
  /* ---------- 名片畫面 ---------- */
  document.head.insertAdjacentHTML('beforeend',`<style id="pfcss">
#pfov{position:fixed;inset:0;z-index:88;display:none;background:#07051a;overflow-y:auto;-webkit-overflow-scrolling:touch;bottom:calc(0px - var(--gapb,0px))!important}
#pfov.on{display:block}
.pfc{max-width:460px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) 14px calc(30px + env(safe-area-inset-bottom));color:#efe6ff;animation:up .22s ease-out}
.pfx{position:sticky;top:6px;float:right;width:38px;height:38px;border-radius:50%;border:0;background:#2a1f5a;color:#ffe9b8;font-size:20px;box-shadow:0 0 0 1.5px #ffd98a88;z-index:2}
.pfh{display:flex;gap:14px;align-items:center;padding:16px;border-radius:22px;background:radial-gradient(120% 90% at 85% 0%,#4b2fa0,#1d1450 60%,#120c34);box-shadow:0 0 0 2px #ffd98a,0 0 0 4px #7a4a0e,0 12px 30px #0008}
.pfh canvas{width:96px;height:144px;image-rendering:pixelated;flex:none;border-radius:16px;background:radial-gradient(circle at 50% 70%,#ffd98a33,#0000 65%)}
.pfh h2{margin:0;font-size:22px;color:#ffe9b8}.pfh .pft{display:inline-block;margin:4px 0;padding:2px 10px;border-radius:99px;background:#ffd16622;color:#ffd166;font-size:12px;font-weight:800}
.pfh .pfl{font-size:13px;color:#cfc2f5;line-height:1.55}.pfh .pfl b{color:#fff}
.pfs{margin-top:14px;padding:12px;border-radius:18px;background:#160f3c;box-shadow:0 0 0 1.5px #ffffff14 inset}
.pfs h3{margin:0 0 8px;font-size:15px;color:#ffe9b8;display:flex;align-items:center;gap:6px}.pfs h3 small{margin-left:auto;font-size:11px;color:#b9acdf;font-weight:400}
.pfst{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px}.pfst div{padding:8px 4px;border-radius:12px;background:#ffffff0d;text-align:center;font-size:11px;color:#b9acdf}.pfst b{display:block;font-size:17px;color:#fff}
.pfcase{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pfcase div{padding:10px 4px 8px;border-radius:14px;text-align:center;background:linear-gradient(#ffffff10,#ffffff04);box-shadow:0 0 0 2px var(--rc) inset,0 0 16px -4px var(--rc)}
.pfcase i{display:block;font-style:normal;font-size:34px;line-height:1.2}.pfcase b{display:block;font-size:12px;margin-top:2px}.pfcase small{font-size:11px;color:var(--rc)}.pfcase .em{opacity:.4;box-shadow:0 0 0 1.5px #ffffff22 inset}
.pfgm{display:flex;flex-direction:column;gap:6px}
.pfgr{display:grid;grid-template-columns:1fr auto;gap:2px 8px;padding:9px 11px;border-radius:13px;background:#ffffff0b;border:0;color:inherit;text-align:left;font:inherit;box-shadow:inset 4px 0 0 var(--gc)}
.pfgr>b{font-size:14px}.pfgr>em{font-style:normal;font-size:12px;font-weight:800;color:#ffd166;align-self:center;padding:5px 10px;border-radius:99px;background:#ffd16622}
.pfcl{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:5px;margin-top:4px}.pfcl span{padding:5px 8px;border-radius:9px;background:#00000033;line-height:1.3}.pfcl small{display:block;font-size:10.5px;color:#b9acdf}.pfcl b{font-size:14px;color:#fff}.pfcl u{display:block;text-decoration:none;font-size:11px;color:#cfc2f5}.pfgr i{font-style:normal}.pfgr .up{color:#7dffcf}.pfgr .dn{color:#ff9fb2}
.pfmore{width:100%;margin-top:6px;padding:8px;border:0;border-radius:12px;background:#ffffff10;color:#cfc2f5;font:inherit;font-size:13px}
.pftop{display:flex;flex-direction:column;gap:6px}.pftop div{display:flex;align-items:center;gap:8px;font-size:13px}.pftop i{font-style:normal;width:22px;text-align:center;font-weight:900;color:#ffd166}
.pftop span{flex:1;min-width:0}.pftop u{display:block;height:6px;border-radius:9px;background:var(--gc);margin-top:3px;text-decoration:none}.pftop em{font-style:normal;color:#ffe9b8;font-weight:800;font-size:12px}
.pfbd{display:flex;flex-wrap:wrap;gap:6px}.pfbd span{padding:5px 10px;border-radius:99px;font-size:12px;background:#ffffff0d;box-shadow:0 0 0 1.5px var(--tc) inset;color:#fff}.pfbd span small{color:var(--tc);margin-right:4px;font-weight:900}
.pffd div{display:flex;gap:8px;font-size:13px;padding:6px 0;border-bottom:1px dashed #ffffff14}.pffd div:last-child{border:0}.pffd small{margin-left:auto;flex:none;color:#b9acdf;font-size:11px}
.pfnote{font-size:12px;color:#b9acdf;margin:6px 0 0;line-height:1.5}
.pfpick{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-height:300px;overflow-y:auto}.pfpick button{padding:6px 2px;border:0;border-radius:12px;background:#ffffff0b;color:#fff;font-size:24px;box-shadow:0 0 0 1.5px var(--rc) inset;opacity:.6}.pfpick button.on{opacity:1;background:#ffd16633;box-shadow:0 0 0 2.5px #ffd166 inset}.pfpick button small{display:block;font-size:9.5px;color:#cfc2f5}
.mlb div[data-pi]{cursor:pointer}.mlb div[data-pi]:active{transform:scale(.98)}
.mlbme{display:block;width:100%;margin:8px 0 2px;padding:10px;border:0;border-radius:14px;background:linear-gradient(90deg,#7a4dff,#c77dff);color:#fff;font:inherit;font-weight:800}
#pfch{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 58px);z-index:40;padding:6px 14px;border-radius:99px;background:#1d1450ee;color:#efe6ff;font-size:12.5px;box-shadow:0 0 0 1.5px #c77dff,0 6px 18px #0008;white-space:nowrap;pointer-events:none}
#pfch b{color:#ffd166}
body:not(:has(#play.on)) #pfch{display:none}
</style>`);
  document.body.insertAdjacentHTML('beforeend','<div id="pfov"><div class="pfc" id="pfc"></div></div>');
  function pfClose(){$('pfov').classList.remove('on')}
  $('pfov').addEventListener('click',e=>{if(e.target.id==='pfov')pfClose()});
  const avCanvas=(a,seed)=>{const cv=document.createElement('canvas');cv.width=96;cv.height=144;try{const A=window.AV;const sp=A.sprite(a?A.norm(a):A.rand(seed,0),'act',0);const x=cv.getContext('2d');x.imageSmoothingQuality='high';
      const k=Math.min(96/sp.width,144/sp.height);x.drawImage(sp,(96-sp.width*k)/2,144-sp.height*k,sp.width*k,sp.height*k)}catch(e){}return cv};
  const num=v=>Math.max(0,+v||0);
  function diffTag(a,b,lowWin){if(!a||!b||a===b)return'';const up=lowWin?b<a:b>a;return` <i class="${up?'up':'dn'}">${up?'▲':'▼'}</i>`}
  let pfAll=false;
  async function openProf(x){pfAll=false;const C=$('pfc');C.innerHTML='<p class="pfnote" style="text-align:center;margin-top:40vh">載入名片中…</p>';$('pfov').classList.add('on');$('pfov').scrollTop=0;beep(700,.06);
    const p=await getProf(x);if(!$('pfov').classList.contains('on'))return;drawProf(x,p)}
  function drawProf(x,p){const C=$('pfc'),me=!!x.me;
    if(!p){C.innerHTML=`<button class="pfx" id="pfx">✕</button><div class="pfh"><span id="pfav"></span><div><h2>${esc(x.n)}</h2><span class="pft">${esc(x.ti||'')}</span><div class="pfl">本週星塵 <b>✦ ${x.s|0}</b></div></div></div>
      <p class="pfnote" style="margin-top:14px">${p===undefined?'現在連不上網，看不到這位玩家的名片。':'這位玩家還沒更新到有名片的版本，等他下次玩過一場就會出現。'}</p>`;
      $('pfav').replaceWith(avCanvas(null,'lb|'+x.n));$('pfx').onclick=pfClose;return}
    const mine=myProf(),gs=Object.entries(p.g||{}).filter(([id,r])=>GM(id)&&Array.isArray(r)).map(([id,r])=>[id,r.map(num)]);
    /* 得意之作：先排有紀錄、分數高的 */
    gs.sort((a,b)=>(b[1][3]-a[1][3])||(b[1][0]-a[1][0]));
    const gRow=([id,r])=>{const g=GM(id),m=mine.g[id]||[0,0,0,0,0,0,0];const [hi,ft,fn,bs,pt,f,ls]=r;
      const bits=[],cell=(k,v,mv,d)=>`<span><small>${k}</small><b>${v}</b>${me?'':`<u>你 ${mv}${d}</u>`}</span>`;
      if(hi)bits.push(cell('最高關卡',`第 ${hi} 關`,m[0]?`第 ${m[0]} 關`:'—',diffTag(hi,m[0])));
      if(ft)bits.push(cell(`最快通關・第 ${fn+1} 關`,fmtT(ft),m[1]?fmtT(m[1]):'—',diffTag(ft,m[1],1)));
      if(ls)bits.push(cell('最久撐',fmtT(ls),m[6]?fmtT(m[6]):'—',diffTag(ls,m[6])));
      bits.push(cell('單場最高星塵',`✦ ${bs}`,`✦ ${m[3]||0}`,diffTag(bs,m[3])));
      return`<button class="pfgr" data-cg="${esc(id)}" style="--gc:${esc(g.color||'#c77dff')}"><b>${esc(g.name)}</b><em>${me?'再玩':'👻 挑戰'}</em><div class="pfcl">${bits.join('')}</div></button>`};
    const top=gs.slice().sort((a,b)=>b[1][4]-a[1][4]||b[1][5]-a[1][5]).slice(0,3),tmax=Math.max(1,...top.map(t=>t[1][4]||t[1][5]));
    const wsum={};gs.forEach(([id,r])=>{const g=GM(id);if(g&&g.wing)wsum[g.wing]=(wsum[g.wing]||0)+(r[4]||r[5]*60)});const fw=Object.entries(wsum).sort((a,b)=>b[1]-a[1])[0];
    const totPt=gs.reduce((a,[,r])=>a+r[4],0);
    const show=(p.show||[]).filter(s=>Array.isArray(s)&&CURM[s[0]]).slice(0,3);
    const bd=(p.bd||[]).map(id=>ACH.find(a=>a.id===id)).filter(Boolean);
    const feed=(p.feed||[]).filter(f=>Array.isArray(f)).slice(0,8);
    const n=esc(x.n);
    C.innerHTML=`<button class="pfx" id="pfx">✕</button>
      <div class="pfh"><span id="pfav"></span><div><h2>${n}${me?'<small style="font-size:13px;color:#cfc2f5">（你）</small>':''}</h2><span class="pft">${esc(p.ti||x.ti||'')}</span>
        <div class="pfl">Lv <b>${num(p.L)}</b>・${esc(p.rk||'')}<br>天文台第 <b>${num(p.st)}</b> 階${p.reb?`・第 ${num(p.reb)+1} 輪`:''}<br>本週星塵 <b>✦ ${x.s|0}</b></div></div></div>
      <div class="pfst"><div><b>${num(p.own)}</b>收藏 / ${num(p.tot)}</div><div><b>${num(p.an)}</b>成就</div><div><b>${num(p.sk)}</b>連續天數</div><div><b>${fmtH(totPt).replace(' ','')}</b>總遊玩</div></div>
      <div class="pfs"><h3>🏆 收藏展示櫃${me?'<small><button class="pfmore" id="pfed" style="width:auto;margin:0;padding:3px 10px">編輯</button></small>':''}</h3>
        <div class="pfcase">${[0,1,2].map(i=>{const s=show[i];if(!s)return'<div class="em"><i>？</i><b>空位</b><small>&nbsp;</small></div>';const c=CURM[s[0]],st=Math.max(1,Math.min(5,num(s[1])));return`<div style="--rc:${RAR[c.r][1]}"><i>${c.e}</i><b>${esc(c.n)}</b><small>${RAR[c.r][0]}・${'★'.repeat(st)}</small></div>`}).join('')}</div>
        <div id="pfpk"></div></div>
      <div class="pfs"><h3>⭐ 得意之作<small>${me?'點一款直接再玩':'點一款跟他的影子比'}</small></h3><div class="pfgm" id="pfgm">${gs.length?gs.slice(0,5).map(gRow).join(''):'<p class="pfnote">還沒有紀錄。</p>'}</div>
        ${gs.length>5?`<button class="pfmore" id="pfall">看全部 ${gs.length} 款</button>`:''}
        ${me?'':'<p class="pfnote">「你」那行是你的成績：▲ 代表你比他好、▼ 代表他領先。</p>'}</div>
      <div class="pfs"><h3>🎮 最常玩${fw?`<small>偏好${esc((WINGS[fw[0]]||{}).short||'')}</small>`:''}</h3><div class="pftop">${top.length?top.map(([id,r],i)=>{const g=GM(id);return`<div><i>${i+1}</i><span>${esc(g.name)}<u style="--gc:${esc(g.color||'#c77dff')};width:${Math.max(6,Math.round((r[4]||r[5])/tmax*100))}%"></u></span><em>${r[4]?fmtH(r[4]):r[5]+' 場'}</em></div>`}).join(''):'<p class="pfnote">還沒有紀錄。</p>'}</div></div>
      <div class="pfs"><h3>🎖️ 成就徽章<small>${num(p.ap)} 點・最長連續 ${num(p.bsk)} 天</small></h3><div class="pfbd">${[
        num(p.bsk)>=7?`<span style="--tc:#7dffcf"><small>🔥</small>連續 ${num(p.bsk)} 天</span>`:'',
        num(p.st)>=12?`<span style="--tc:#9cc8ff"><small>🔭</small>天文台 ${num(p.st)} 階</span>`:'',
        ...bd.map(a=>`<span style="--tc:${TIER[a.tier][2]}"><small>${TIER[a.tier][0]}</small>${esc(a.n)}</span>`)].join('')||'<p class="pfnote">還沒有徽章。</p>'}</div></div>
      <div class="pfs"><h3>📰 最近動態</h3><div class="pffd">${feed.length?feed.map(([t,s])=>`<div><span>${esc(String(s).slice(0,40))}</span><small>${ago(num(t))}</small></div>`).join(''):'<p class="pfnote">最近沒有新動態。</p>'}</div></div>`;
    $('pfav').replaceWith(avCanvas(p.av&&typeof p.av==='object'?p.av:null,'lb|'+x.n));
    $('pfx').onclick=pfClose;
    const bind=()=>C.querySelectorAll('[data-cg]').forEach(b=>b.onclick=()=>{const r=gs.find(q=>q[0]===b.dataset.cg);if(!r)return;beep(820,.06);
      if(me){pfClose();const g=GM(r[0]);g.endless||g.free?levels(g):play(g,r[1][0]?Math.min(TOTAL-1,r[1][0]):0)}else challenge(x,r[0],r[1])});
    bind();
    if($('pfall'))$('pfall').onclick=()=>{$('pfgm').innerHTML=gs.map(gRow).join('');$('pfall').remove();bind()};
    if($('pfed'))$('pfed').onclick=()=>pickShow(x);
  }
  function pickShow(x){const box=$('pfpk');if(!box)return;const L=CUR.filter(c=>hasC(c.id)).sort((a,b)=>b.r-a.r||starOf(b)-starOf(a));
    let sel=showList();
    const draw=()=>{box.innerHTML=L.length?`<p class="pfnote">挑最多 3 件（已選 ${sel.length}），按完成就會放上名片。</p><div class="pfpick">${L.map(c=>`<button data-pc="${c.id}" class="${sel.includes(c.id)?'on':''}" style="--rc:${RAR[c.r][1]}">${c.e}<small>${esc(c.n.slice(0,4))}</small></button>`).join('')}</div><button class="mlbme" id="pfok">完成</button>`:'<p class="pfnote">還沒有收藏，玩遊戲撿碎片組合奇物就能展示。</p>';
      box.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{const id=b.dataset.pc;sel=sel.includes(id)?sel.filter(y=>y!==id):sel.concat(id).slice(-3);beep(660,.04);draw()});
      if($('pfok'))$('pfok').onclick=()=>{PF.show=sel.slice(0,3);pfSv();lbPush('prof');drawProf(x,myProf())}};draw()}
  /* 排行榜列：點了開名片 */
  let lbLast=[];
  $('mbody').addEventListener('click',e=>{const r=e.target.closest('#mlbl>div[data-pi]');if(r){const x=lbLast[+r.dataset.pi];if(x)openProf(x);return}
    if(e.target.id==='mlbme')openProf({id:pid(),n:myName()||'你',me:1,s:M.wk.id===wkInfo().id?(M.wk.all|0):0,ti:title()})});
  window.__PF={myProf,openProf,PF,challenge,get CH(){return CH}};
  /*PROF_END*/
  return{lbOne,nickOk,nickCheck,nickClean,M,toast,open,askName,finish,omen,quests,restore,ACH,CUR,SER,grant,assemble,_sv:sv,hub,board,wkInfo,_ui:ui,lvl,SZ,szRoll,passAdd,fest,festList,evt,lgClaim,upgrade,starOf,upTot,szCheck};
})();
