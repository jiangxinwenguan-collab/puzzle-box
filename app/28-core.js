/* ========== v41 操作說明：每款第一次進來自動跳出、右上「?」隨時再看 ========== */
const HOWTO=(()=>{
  const H={
    light:[['t','點鏡子，它會轉個方向'],['g','把光線折到每一顆寶石上就過關'],['w','灰色鏡子轉不動，黑色方塊會擋光']],
    blocks:[['d','把下方的形狀拖進格子放下'],['g','排滿一整行或一整列就消除，消到目標行數過關'],['w','三塊都放不下就輸了']],
    water:[['t','先點一管，再點要倒進去的那一管'],['w','只能倒在同色上面或空管裡'],['g','每種顏色各自集中到一管就過關']],
    knot:[['d','按住圓點拖到別的位置'],['w','紅色的線代表還有交叉'],['g','所有線都不交叉就過關']],
    match:[['s','按住寶石往旁邊滑，和相鄰的交換（也可以先點一顆再點旁邊那顆）'],['g','三顆以上同色連成一線就消除'],['t','四顆、L 形、五顆會做出特殊寶石，兩顆特殊寶石互換有組合技']],
    merge:[['s','往上下左右滑動，全部數字一起移動'],['g','相同數字碰在一起合成兩倍，做出目標數字過關']],
    park:[['d','按住車子沿著它的方向前後拖'],['g','把路讓開，讓紅色的車從右邊出口開出去']],
    stroke:[['d','從亮起的起點按住，一路拖過所有格子'],['w','每格只能走一次，往回拖可以收回']],
    crowd:[['t','出戰前先選砲台（13 種攻擊模式）、兵種、冠軍、大招（打贏開寶箱拿卡片，集滿就能升級）'],['h','按住螢幕一直發射小人，左右滑動瞄準；手指放在砲台下方就不會擋到畫面'],['d','穿過「×2」「+5」門人變多；牆、彈跳柱、刀片會擋路'],['g','一直按著會集冠軍能量；殺敵集滿右下紫色鈕就能放大招'],['w','關卡有攻城（多座基地）、守城、限時掠奪、頭目戰']],
    hole:[['d','手指在螢幕上拖，黑洞就往那個方向走'],['g','把洞移到東西腳下，塞得進洞口的才會掉下去；太大的會倒下來架在洞口'],['t','另一隻手指點畫面任何地方就放技能，不影響移動'],['w','比電腦黑洞大才能吞掉它，反過來你也會被吞']],
    draft:[['t','每回合從三張卡點一張加進隊伍'],['g','隊伍會自動對戰，打倒一位接著打下一位，你有 3 條命'],['t','劍剋斧、斧剋槍、槍剋劍；同職業再選一次會升星']],
    plane:[['d','按住飛機往後拉，放開用彈弓彈出去'],['h','飛行中按住螢幕機頭上揚，放開往下俯衝'],['g','穿過光圈加速、撿金幣，看能飛過幾個地標']],
    paint:[['t','開打前點卡片挑 6 張帶上場，再按「開戰」'],['t','點下方一張手牌選它，再點棋盤下半部（藍色區）放下去'],['g','士兵往上走把格子塗成藍色，時間到藍色多就贏'],['w','卡片要花能量，能量會慢慢回滿；看到金色油漆桶快點它']],
    gears:[['d','把下方商店的齒輪卡片拖到想要的格子上場（點一下會自動放）；中央核心有 12 齒'],['d','把齒輪拖到核心那一串旁邊；同款拖在一起合成，齒數相加（最多 24 齒）'],['g','按「開戰」：齒跟旁邊的齒真的咬到才出手，亮點就是咬得到的地方，挪位置可以改變咬合']],
    archery:[['t','按左右走位，再從下面挑一種武器'],['d','往後拉瞄準，放開射出；藍色的影子是上一次的路線'],['g','把對手血量打光，或把他打進水裡就贏']],
    kings:[['t','在大廳選職業，一層一隻怪物，往塔頂爬'],['s','怪物亮起左或右的警示時，往反方向滑開閃避'],['t','怪物喘氣時點螢幕攻擊，能量滿按「必殺」']],
    slide:[['d','左右拖動控制在滑道上的位置'],['w','太快過彎會被甩出去；飛出去後還能拖動控制落點'],['g','掉進中央泳池直接到終點，前三名開下一條賽道']],
    survivor:[['d','手指拖動讓角色移動，武器全自動攻擊'],['t','撿藍、綠、紅經驗水晶升級，三選一拿武器或被動；可重抽、跳過、封印'],['h','武器 5 級＋對應被動，開寶箱進化；兩把指定武器滿級會合體'],['w','打破燈台掉雞腿、磁鐵、炸彈、懷錶'],['g','沒有時間上限，撐越久越好；金幣回來買永久強化']],
    blast:[['d','左右拖動砲台，會自動往上射擊；球上的數字打到 0 會裂開，全部打爆就過關'],['t','開場和能量滿時挑強化卡，同一條路線練到第 3 級會進化；縮骨砲和巨砲只能選一邊'],['w','帶刺的掉落物會強迫砲台變大、增肥或生鏽，要躲開；圓的是好東西'],['w','被球砸到會扣一條命，砲台越大越容易被砸到']],
    bag:[['t','點商店或背包裡的道具，會跳出介紹卡：效果、系別、小故事、熔鑄配方'],['d','拖進背包擺位置；拖到另一件上＝熔鑄新道具或同款升星；拖出背包＝賣掉'],['h','輔助道具（磨刀石、火種、齒輪…）會加強「相鄰」的武器'],['g','同系湊 2／4／6 件發動套裝，組出 105 種流派；按「出發」自動戰鬥']],
    bounce:[['d','按住往上拖，看虛線瞄準'],['t','放開就發射一整串球'],['w','磚牆每回合往下兩排，碰到紅線就輸']],
    conveyor:[['d','手指滑過同色的盤子連起來，連 3 盤以上再放手'],['g','一疊盤子會送給點那個顏色的客人，連越長小費越多'],['w','客人等太久會氣走，走三位就打烊'],['t','帶子上出現貓就點牠趕走；金盤是萬用，什麼顏色都能接']],
    hexdef:[["t","下面三張塔卡挑一張，再點空格放下（也可以直接拖過去）"],["d","把兩座同種同級的拖在一起，合成更強的"],["t","點砲塔看射程和數字，上面可以打開全部射程、加速"],["g","擋住一波接一波的怪物，每五波有首領"]],
    sudoku:[['t','點一格，再按下方數字填入'],['g','每列、每行、每個粗框裡數字都不能重複'],['t','按「✎」切換筆記模式寫候選數字']],
    pipe:[['t','點水管讓它轉 90 度'],['g','讓水從中間流到每一格，而且沒有開口漏水']],
    box:[['s','滑動或點旁邊的格子移動小人'],['w','只能推不能拉箱子'],['g','把每個箱子推到圓圈上就過關']],
    mine:[['t','點格子挖開，數字是周圍八格的地雷數'],['h','長按（或切換「插旗」）標記地雷'],['g','挖開所有安全的格子就過關，不用猜']],
    link:[['d','從一個圓點拖到同數字的另一個圓點'],['g','每一對都連起來、格子全部填滿就過關'],['w','線不能交叉'],['t','星星上寫幾號，就要讓幾號線走過它（第 11 關起）'],['t','木頭天橋上兩條線可以一橫一直交叉（第 31 關起）']],
    tiles:[['t','點和空格同一排或同一列的方塊，它就滑過去'],['g','排回 1、2、3…的順序，空格在右下角']],
    screw:[['d','拖曳可以 360 度轉動物件，兩指拖動平移'],['t','點螺絲把它拆下來，顏色對上方箱子就裝進去'],['w','被擋住的螺絲拆不動，暫存格滿了就輸']],
    bus:[['t','點乘客讓他走出去（前面要有路）'],['g','顏色跟公車一樣就上車，坐滿三人開走'],['w','顏色不對會坐候車位，候車位滿了就輸']],
    hexa:[['t','點下方一疊六角片，再點空格放上去'],['g','相鄰同色會自動合在一起，疊到 10 片消除'],['w','格子全滿就輸，卡住時用鎚子或刷新']],
    mmk:[['t','按「召喚」放出隨機魔物'],['d','把同種同階的魔物拖在一起合成進化'],['g','擋住一波波冒險者；怒氣滿了放「魔王之怒」']],
    drip:[['h','按住倒出彈珠'],['d','按著左右拖動瞄準，掉進「×2」杯子會翻倍'],['g','砸倒往上爬的怪物，守住城牆撐越多波越好']],
    serpent:[['d','手指拖動轉向；另一隻手指點畫面任何地方就衝刺'],['g','吃星屑變長；碰到比你短的蛇就整條吞掉'],['w','撞上比你長的蛇身就出局；別人的頭撞你身體，出局的是牠'],['d','衝刺會耗體力，放開就快速回復'],['g','繞成圈後放開手指，圈會自己越收越小']],
    lord:[['d','左右拖動，帶部隊穿過數字門'],['g','藍色「+」「×」加兵、紅色「−」「÷」減兵，挑划算的走'],['w','兵力要比守軍多才攻得下城堡']],
    ballx:[['t','點場地讓球衝過去'],['t','下方三個技能可以自己按，或開「自動」'],['g','打贏開寶箱，再決定繼續深入還是帶金幣回家']],
    brawl:[['g','鬥士會自己在擂台裡跑，撞到圍繩照角度彈開'],['t','左鍵「攻擊」：等兩人靠近、按鈕發亮時按；右鍵「技能」：輪流放三招，第四下是大招'],['w','對手頭上跳「！」時，下一招若是盾或閃避，按下去＝完美格擋'],['s','右下「速度」可切 1x／2x／3x，「自動」讓鬥士自己出招'],['h','回大廳用轉盤抽新鬥士，用金幣升級、碎片升星']],
    jinnang:[['d','把武將拖到陣位上，他會自動迎敵'],['t','每波打完三選一兵器；謀略滿了點錦囊妙計'],['g','護送小主公的車駕走越遠越好']]
  };
  const ICON={
    t:'<path d="M10 11V5.5a1.6 1.6 0 013.2 0V11l4.3.9a2 2 0 011.6 2.2l-.6 4.6A3 3 0 0115.5 21h-4a3 3 0 01-2.4-1.2L6 15.6a1.5 1.5 0 012.3-1.9L10 15.5" fill="currentColor"/><path d="M6.5 6.5a5 5 0 0110.2-.6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>',
    d:'<circle cx="6" cy="16" r="3" fill="currentColor"/><path d="M8.5 14L18 6M13 6h5v5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    s:'<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    h:'<circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8" fill="none" stroke-dasharray="3 3"/>',
    g:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" fill="currentColor"/>',
    w:'<path d="M12 3L22 20H2z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 9v5M12 17v.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
  };
  const LAB={t:'點',d:'拖',s:'滑',h:'按住',g:'目標',w:'注意'};
  const KEY='puzzlebox.howto';let seen={};try{seen=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  const steps=g=>H[g.id]||String(g.desc||'').split('。').filter(Boolean).slice(0,3).map((s,i)=>[i?'g':'t',s]);
  function html(g){return`<ol class="hwl">${steps(g).map(([k,t])=>`<li class="hw-${k}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]||ICON.t}</svg><small>${LAB[k]||''}</small></i><span></span></li>`).join('')}</ol><details class="hwd"><summary>完整規則</summary><p></p></details>`}
  function open(g){if(!g)return;const st=steps(g);
    JOY.note(g.name,'',g.color,'怎麼玩',d=>{d.classList.add('hw');const p=d.querySelector('p');p.outerHTML=html(g);
      d.querySelectorAll('.hwl span').forEach((s,i)=>s.textContent=st[i][1]);d.querySelector('.hwd p').textContent=g.desc||''});
    seen[g.id]=1;try{localStorage.setItem(KEY,JSON.stringify(seen))}catch(e){}}
  const P=play;play=function(g,n){P(g,n);if(!seen[g.id])setTimeout(()=>{if(curG===g&&$('play').classList.contains('on'))open(g)},450)};
  const b=document.createElement('button');b.id='help';b.className='rb';b.setAttribute('aria-label','怎麼玩');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 9a3 3 0 115.2 2c-1.2 1-2.4 1.6-2.4 3.2"/><path d="M12 18.2v.3"/></svg>';
  b.onclick=()=>open(curG);$('reset').parentNode.insertBefore(b,$('reset'));
  const pb=document.createElement('button');pb.className='pzb';pb.textContent='怎麼玩';pb.onclick=()=>{setPause(false);open(curG)};$('pzbk').after(pb);
  /* 遊戲上方列只留重來、暫停；說明和音效都收進暫停選單 */
  const sb=document.createElement('button');sb.className='pzb';const st=()=>sb.textContent=muted?'音效：關':'音效：開';sb.onclick=()=>{$('snd').onclick();st()};st();pb.after(sb);
  const SP=setPause;setPause=function(v){SP(v);st()};
  /* 選關頁也放一顆「怎麼玩」 */
  const lb=document.createElement('button');lb.id='lvhow';lb.type='button';lb.textContent='？ 怎麼玩';$('lvdesc').after(lb);
  const L=levels;levels=function(g){L(g);lb.onclick=()=>open(g)};
  return{open,H,seen:()=>seen};
})();
Object.assign(HOWTO.H,{
  crown:[['t','點一下格子畫「×」，再點一下放星冠，第三下清掉'],['g','每一列、每一行、每一個色區都剛好一頂星冠'],['w','星冠不能相鄰，斜角也不行；衝突會變紅']],
  bot:[['t','點下方指令按鈕，把指令依序放進程式槽；點槽裡的指令可以拿掉'],['g','按「上發條」，人偶照順序執行，把藍色燈座全部點亮就過關'],['w','跳：往上一階或往下跳；前進只能走同高度。P1、P2 是副程式，放 ① 會跑一次 P1']],
  rail:[['d','從起點站拖到終點站畫出鐵軌，經過的格子會自動鋪好'],['t','同格兩條共用一端的軌道是道岔，點一下切換方向；按「擦掉」可以清除'],['g','按「發車」：每台車都要開進同色的站，兩台同向進同一格會合體混色']],
  fab:[['t','先選下面的工具，再點格子放下；點放好的機器會轉方向'],['d','用輸送帶按住拖曳，一次鋪一長條；路上放切割、旋轉、刷漆、組合機加工'],['g','把訂單上的零件送進收貨站，交滿數量過關；卡住了可以按提示看加工步驟']],
  pin:[['t','點黃銅銷子把它拔出來，上面的珠子就會掉下去'],['g','讓足夠的彩色珠掉進杯子；灰色珠要先碰到彩色珠才會變色'],['w','炸彈碰到珠子會爆炸，炸到杯子就失敗；先拔橘色側門把炸彈倒出去']],
  ring:[['d','手指沿著轉盤畫圈轉動，或按下方按鈕一格一格轉'],['g','交叉點的珠子會被帶到另一個轉盤；把每顆珠子轉回同色底座']],
  fly:[['t','點方塊，它會沿著箭頭方向飛走；被擋住就飛不出去'],['d','在空白處拖曳可以 360 度轉動，看看背面的箭頭'],['g','全部方塊飛光就過關；圓點代表朝你飛、叉叉代表往裡面飛']],
  roll:[['t','點空格旁邊的軌道板，它會滑進空格（也可以往空格方向滑）'],['g','接出一條從鋼珠到洞口的完整軌道就過關；釘鉚釘的板子不能動'],['w','軌道經過全部星星板可以拿到三顆星']],
  metro:[['d','從車站按住拖到另一個車站拉出路線；從頭尾車站再拖出去可以延長'],['g','列車自動來回載客，乘客會去頭上那個形狀的車站，可以轉乘'],['w','車站人太多會出現紅圈，紅圈滿了就失敗；每週選一項獎勵；過河要用隧道']],
  nono:[['t','切換「塗色／打叉」，點一格，或按住拉一整排'],['g','旁邊數字是連續塗色的長度，照數字拼出星圖'],['w','塗錯或叉錯會扣一顆心，三顆用完就失敗']],
  arrow:[['t','點一支星箭，它會往箭頭方向整條滑出去'],['w','前方被擋住會撞回來、扣一顆心'],['g','想好順序，把所有星箭清出盤面']],
  bridge:[['d','從一座島往上下左右拖到另一座島搭橋'],['t','再拖一次變兩條、第三次拆掉，也可以直接點橋'],['g','每座島的橋數等於數字，而且全部連成一片'],['w','橋不能交叉']],
  lumen:[['t','點一盞星燈，它和上下左右會一起切換'],['g','把整片星燈全部熄滅'],['w','第 120 關起有三段亮度：金→粉→熄']],
  loop:[['t','點兩個星點中間畫線，再點一下打叉'],['d','也可以從星點按住拖著畫'],['g','圍成一整圈；數字是那格四邊被圍到幾條']],
  tangram:[['d','把下方拼片拖進上面的星座剪影'],['t','點拼片轉 90 度，按「翻面」左右翻轉'],['g','全部拼片剛好填滿剪影就過關']],
  brew:[['t','點有＋號的材料爐產出一級材料（花 1 點能量）'],['d','同種同級的兩個材料拖在一起合成高一級'],['g','訂單發亮時點它交貨，完成全部訂單過關'],['w','能量用完又沒東西能合、能交就失敗']],
  trio:[['t','點亮著的牌飛進收集槽；拿走上面那張，底下還有下一張'],['g','槽裡湊齊 3 張一樣的就消掉，桌面清光過關'],['w','7 格塞滿還沒湊成三張就失敗']],
  shelf:[['d','把材料拖到別格的空位（或先點再點空位）'],['g','同一格湊齊 3 件一樣的就收走，清空藥櫃過關'],['h','前排清空時後排會往前推，上方淡淡的是後排預覽']],
  hue:[['d','把一塊色卡拖到另一塊上交換（或點兩塊）'],['g','排回平順的漸層就過關'],['w','有小圓點的色卡固定不動，可以當參考']],
  pixshot:[['t','點下方隊伍最前面的晶靈，牠會跳上輸送帶'],['g','經過時自動打掉正前方第一顆同色晶石，打光整幅畫過關'],['w','繞完還有彈藥會進候補格，5 格滿了就失敗']],
  sand:[['d','左右拖動移動方塊，點一下旋轉'],['s','往下快速一滑直接落下'],['g','同色沙從左牆連到右牆就消除，達到次數過關'],['w','沙子堆到最上面就失敗']],
  bubble:[['d','按住拖動瞄準，放開發射，可以靠牆反彈'],['g','3 顆同色相連就消掉，斷開的會掉下來，清光過關'],['w','一直沒消到天花板會下壓，碰到紅線就失敗']]
});
Object.assign(HOWTO.H,XK.how);/* v102 新增 42 款的說明（寫在各遊戲檔裡） */
window.META=META;window.__allG=GAMES;home();

/*V59_START*/
/* ===== v59 全遊戲細緻化（擂台等級）：共用角色、殘影、打擊特效 ===== */
(()=>{
const OUT='#181022';
/* 影格計數：給殘影比對上一格位置 */
let TF=0;(function f(){TF++;requestAnimationFrame(f)})();
const TRL={f:-1,prev:new Map(),cur:new Map(),
  /* 回傳上一格同種物件的位移（找最近的） */
  mv(key,x,y){if(this.f!==TF){this.f=TF;this.prev=this.cur;this.cur=new Map()}
    let a=this.cur.get(key);if(!a){a=[];this.cur.set(key,a)}if(a.length<160)a.push(x,y);
    const p=this.prev.get(key);if(!p||p.length>320)return null;let best=1e9,bx=0,by=0;
    for(let i=0;i<p.length;i+=2){const dx=x-p[i],dy=y-p[i+1],d=dx*dx+dy*dy;if(d<best){best=d;bx=dx;by=dy}}
    return best<900?[bx,by,Math.sqrt(best)]:null}};
window.TRL=TRL;
/* 殘影：速度夠快就在後方畫兩層淡淡的影子 */
function ghost(c,m,min,fn){if(!m||m[2]<min||m[2]>30)return;const a0=c.globalAlpha;for(let k=2;k>=1;k--){c.globalAlpha=a0*(k===1?.32:.16);fn(-m[0]*k*1.1,-m[1]*k*1.1)}c.globalAlpha=a0}

/* ---------- 小角色 v2：描邊、手腳、眉毛、虹膜、雙反光、嘴巴、質感 ---------- */
const blob0=SP.blob;
SP.blob=function(c,x,y,r,col,o){o=o||{};if(r<3.5||!isHex(col))return blob0(c,x,y,r,col,o);
  const R=Math.max(4,Math.round(r)),k=o.kind||'blob',t=performance.now()/1000,fr=((t*7+x*.05+y*.03)|0)%2,key=`b2|${col}|${R}|${k}|${o.up?1:0}|${fr}`,pad=R*.85;
  const im=spr(key,R*2+pad*2,R*2+pad*2+R*.3,(x2,w,h)=>{const cx=w/2,cy=pad+R*.95,dk=shade(col,-.45),lt=shade(col,.45),lw=Math.max(1.2,R*.14);
    /* 腳（左右交替） */
    if(k!=='slime'){[-1,1].forEach(s=>{const fy=cy+R*.82+(fr?(s>0?-R*.08:0):(s<0?-R*.08:0));x2.beginPath();x2.ellipse(cx+s*R*.42,fy,R*.3,R*.2,0,0,7);x2.fillStyle=k==='hero'?'#4a2e1c':shade(col,-.55);x2.fill();x2.lineWidth=lw*.8;x2.strokeStyle=OUT;x2.stroke();
      x2.fillStyle='#ffffff40';x2.beginPath();x2.ellipse(cx+s*R*.36,fy-R*.07,R*.12,R*.05,0,0,7);x2.fill()})}
    /* 手 */
    if(k!=='slime'){[-1,1].forEach(s=>{const hy=cy+R*.15+(fr?s:-s)*R*.06;x2.beginPath();x2.arc(cx+s*R*1.0,hy,R*.22,0,7);x2.fillStyle=k==='hero'?'#ffd9b8':shade(col,.1);x2.fill();x2.lineWidth=lw*.75;x2.strokeStyle=OUT;x2.stroke()})}
    /* 身體輪廓 */
    const body=()=>{x2.beginPath();if(k==='slime'){x2.moveTo(cx-R,cy+R*.75);x2.bezierCurveTo(cx-R*1.05,cy-R*.6,cx-R*.5,cy-R*1.1,cx,cy-R*1.08);x2.bezierCurveTo(cx+R*.5,cy-R*1.1,cx+R*1.05,cy-R*.6,cx+R,cy+R*.75);x2.quadraticCurveTo(cx,cy+R*1.05,cx-R,cy+R*.75)}else x2.ellipse(cx,cy,R,R*.95,0,0,7)};
    if(k==='goblin'){[-1,1].forEach(s=>{SP.poly(x2,[[cx+s*R*.7,cy-R*.4],[cx+s*R*1.5,cy-R*.9],[cx+s*R*.86,cy-R*.02]],col,OUT,lw);SP.poly(x2,[[cx+s*R*.8,cy-R*.38],[cx+s*R*1.3,cy-R*.72],[cx+s*R*.9,cy-R*.18]],'#ff9fb0')})}
    body();const g=x2.createRadialGradient(cx-R*.35,cy-R*.45,R*.1,cx,cy,R*1.2);g.addColorStop(0,lt);g.addColorStop(.5,col);g.addColorStop(1,dk);x2.fillStyle=g;x2.fill();
    x2.save();body();x2.clip();
    /* 肚子、底部陰影、斑點質感 */
    x2.fillStyle=shade(col,.38);x2.globalAlpha=.5;x2.beginPath();x2.ellipse(cx,cy+R*.55,R*.6,R*.42,0,0,7);x2.fill();x2.globalAlpha=1;
    x2.fillStyle='#00000030';x2.beginPath();x2.ellipse(cx+R*.2,cy+R*1.05,R*1.1,R*.4,0,0,7);x2.fill();
    const rr=srnd(R*13+col.charCodeAt(2));x2.fillStyle=shade(col,-.22);for(let i=0;i<Math.min(9,R*.6);i++){x2.globalAlpha=.5;x2.beginPath();x2.arc(cx+(rr()-.5)*R*1.6,cy+(rr()-.6)*R*1.2,R*(.05+rr()*.06),0,7);x2.fill()}x2.globalAlpha=1;
    if(k==='slime'){x2.fillStyle='#ffffff55';[[-.4,.35,.1],[.35,.5,.07],[.1,.65,.05]].forEach(([a,b,s])=>{x2.beginPath();x2.arc(cx+a*R,cy+b*R,s*R,0,7);x2.fill()})}
    x2.restore();
    body();x2.lineWidth=lw;x2.strokeStyle=OUT;x2.stroke();
    /* 邊緣反光 */
    x2.save();x2.strokeStyle='#ffffff';x2.globalAlpha=.45;x2.lineWidth=Math.max(1,R*.08);x2.beginPath();x2.arc(cx,cy,R*.84,Math.PI*1.05,Math.PI*1.45);x2.stroke();x2.globalAlpha=.25;x2.beginPath();x2.arc(cx,cy,R*.84,Math.PI*.05,Math.PI*.3);x2.stroke();x2.restore();
    if(k==='slime'){x2.fillStyle=shade(col,-.1);[-.6,.1,.55].forEach((q,i)=>{x2.beginPath();x2.ellipse(cx+q*R,cy+R*(.85+i%2*.1),R*.12,R*.22,0,0,7);x2.fill();x2.lineWidth=lw*.6;x2.strokeStyle=OUT;x2.stroke()})}
    if(k==='blob'&&R>=6){x2.strokeStyle=OUT;x2.lineWidth=lw*.8;x2.beginPath();x2.moveTo(cx+R*.05,cy-R*.92);x2.quadraticCurveTo(cx+R*.25,cy-R*1.35,cx+R*.45,cy-R*1.2);x2.stroke();x2.fillStyle=lt;x2.beginPath();x2.arc(cx+R*.45,cy-R*1.2,R*.13,0,7);x2.fill();x2.stroke()}
    if(k==='hero'){x2.beginPath();x2.arc(cx,cy-R*.15,R*1.02,Math.PI*1.08,Math.PI*1.92);x2.lineTo(cx+R*.78,cy-R*.35);x2.lineTo(cx-R*.78,cy-R*.35);x2.closePath();
      const hg=x2.createLinearGradient(0,cy-R*1.15,0,cy-R*.35);hg.addColorStop(0,'#fff3c0');hg.addColorStop(.45,'#e0a83a');hg.addColorStop(1,'#8a5a14');x2.fillStyle=hg;x2.fill();x2.lineWidth=lw*.8;x2.strokeStyle=OUT;x2.stroke();
      x2.fillStyle='#8a5a14';x2.fillRect(cx-R*.78,cy-R*.45,R*1.56,R*.12);x2.fillStyle='#fff3c0';[-.5,0,.5].forEach(q=>{x2.beginPath();x2.arc(cx+q*R,cy-R*.39,R*.05,0,7);x2.fill()});
      x2.fillStyle='#ff4d6d';x2.beginPath();x2.moveTo(cx,cy-R*1.12);x2.quadraticCurveTo(cx+R*.6,cy-R*1.6,cx+R*.8,cy-R*1.0);x2.quadraticCurveTo(cx+R*.3,cy-R*1.2,cx,cy-R*1.0);x2.fill();x2.lineWidth=lw*.6;x2.stroke();
      x2.fillStyle='#ffd166';x2.beginPath();x2.arc(cx,cy-R*1.1,R*.16,0,7);x2.fill();x2.stroke();
      /* 圍巾 */
      x2.fillStyle='#e63946';x2.beginPath();x2.ellipse(cx,cy+R*.5,R*.72,R*.14,0,0,7);x2.fill();x2.fillRect(cx+R*.3,cy+R*.5,R*.18,R*.4);x2.lineWidth=lw*.6;x2.strokeStyle=OUT;x2.stroke()}
    /* 臉 */
    const ey=o.up?cy-R*.38:cy-R*.12,es=R*.27,iris=k==='goblin'?'#ffcf3a':k==='slime'?'#3a8a4a':'#3a6ad0';
    [-1,1].forEach(s=>{const ex=cx+s*R*.36;x2.fillStyle='#fff';x2.beginPath();x2.ellipse(ex,ey,es,es*1.18,0,0,7);x2.fill();x2.lineWidth=Math.max(.8,R*.06);x2.strokeStyle=OUT;x2.stroke();
      const py=ey+(o.up?-es*.25:es*.15);x2.fillStyle=iris;x2.beginPath();x2.arc(ex+s*es*.1,py,es*.62,0,7);x2.fill();x2.fillStyle='#0a0612';x2.beginPath();x2.arc(ex+s*es*.1,py,es*.34,0,7);x2.fill();
      x2.fillStyle='#fff';x2.beginPath();x2.arc(ex+s*es*.1-es*.22,py-es*.25,es*.2,0,7);x2.fill();x2.beginPath();x2.arc(ex+s*es*.1+es*.2,py+es*.22,es*.09,0,7);x2.fill()});
    /* 眉毛 */
    x2.strokeStyle=OUT;x2.lineCap='round';x2.lineWidth=Math.max(1,R*.11);const angry=k==='slime'||k==='goblin';
    [-1,1].forEach(s=>{x2.beginPath();if(angry){x2.moveTo(cx+s*R*.62,ey-es*1.55);x2.lineTo(cx+s*R*.16,ey-es*.95)}else{x2.moveTo(cx+s*R*.55,ey-es*1.35);x2.quadraticCurveTo(cx+s*R*.36,ey-es*1.7,cx+s*R*.16,ey-es*1.4)}x2.stroke()});
    if(k!=='goblin'){x2.fillStyle='#ff7aa8';x2.globalAlpha=.5;[-1,1].forEach(q=>{x2.beginPath();x2.ellipse(cx+q*R*.6,cy+R*.16,R*.16,R*.09,0,0,7);x2.fill()});x2.globalAlpha=1}
    /* 嘴 */
    if(!o.up){const my=cy+R*.36;if(angry){x2.fillStyle='#2a0a14';x2.beginPath();x2.moveTo(cx-R*.3,my);x2.quadraticCurveTo(cx,my-R*.12,cx+R*.3,my);x2.quadraticCurveTo(cx,my+R*.16,cx-R*.3,my);x2.fill();x2.fillStyle='#fffbe8';[-1,1].forEach(q=>{x2.beginPath();x2.moveTo(cx+q*R*.2,my-R*.04);x2.lineTo(cx+q*R*.13,my+R*.12);x2.lineTo(cx+q*R*.06,my-R*.03);x2.fill()})}
      else{x2.fillStyle='#5a1a24';x2.beginPath();x2.arc(cx,my-R*.04,R*.2,.1,Math.PI-.1);x2.closePath();x2.fill();x2.fillStyle='#ff7a8a';x2.beginPath();x2.ellipse(cx,my+R*.1,R*.1,R*.05,0,0,7);x2.fill();x2.lineWidth=Math.max(.8,R*.07);x2.strokeStyle=OUT;x2.beginPath();x2.arc(cx,my-R*.04,R*.2,.1,Math.PI-.1);x2.stroke()}}
    x2.fillStyle='#ffffff77';x2.beginPath();x2.ellipse(cx-R*.42,cy-R*.58,R*.22,R*.12,-.6,0,7);x2.fill();x2.fillStyle='#ffffffaa';x2.beginPath();x2.arc(cx-R*.18,cy-R*.72,R*.05,0,7);x2.fill()});
  const sw=im.width/2,sh=im.height/2,top=y-R*.95-pad;
  const m=TRL.mv(key.slice(0,-2),x,y);
  if(!o.noShadow)SP.shadow(c,x,y+R*1.05,R*.85,R*.26,.32);
  const q=Math.sin(t*7+x*.37+y*.13)*.05,qw=sw*(1-q*.6),qh=sh*(1+q);
  ghost(c,m,4,(dx,dy)=>c.drawImage(im,x+dx-qw/2,top+dy+sh-qh,qw,qh));
  c.drawImage(im,x-qw/2,top+sh-qh,qw,qh)};

/* ---------- 擂台級人物：共用怪咖擂台的像素角色（4 倍放大、描邊光影、細節） ---------- */
/* FIG(c,x 腳底,y 腳底,高度,look,{pose,face,ph,flash,key}) look 同擂台：sk 膚 hr 髮 hs 髮型 tp 上衣 bt 褲 acc 手持 ex[] */
const FIGC=new Map();
function FIG(c,x,y,h,L,o){o=o||{};if(typeof brSprite!=='function')return;if(SOLID.on()&&L&&L.sk&&TOY12.draw(c,L,x,y,h,o.face<0?-1:1,o.pose||'idle',o.ph,{flash:o.flash,shadow:o.noShadow?0:1}))return;const pose=o.pose||'idle',ph=o.ph!=null?o.ph:((performance.now()/180+x*.1)|0)%2;
  let sp=brSprite(L,pose,ph,o.flash),s=h/24/4;const f=o.face<0?-1:1;
  /* 小尺寸先縮好快取，避免每格都從大圖縮小 */
  if(h<=48){const hq=Math.round(h),k2=sp.__id||(sp.__id=Math.random().toString(36).slice(2)),ck=k2+'|'+hq;let sm=FIGC.get(ck);
    if(!sm){const sc2=hq/96*Math.max(2.5,40/hq);sm=document.createElement('canvas');sm.width=Math.ceil(128*sc2);sm.height=Math.ceil(160*sc2);const q=sm.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(sp,0,0,sm.width,sm.height);sm.__s=sc2;if(FIGC.size>900)FIGC.clear();FIGC.set(ck,sm)}
    sp=sm;s=s*4/(sm.__s*4)*1}
  const W2=sp===undefined?0:sp.width,H2=sp.height,ax=sp.__s?64*sp.__s:64,ay=sp.__s?144*sp.__s:144;
  const m=o.key?TRL.mv('fig'+o.key,x,y):null;
  if(!o.noShadow)SP.shadow(c,x,y,h*.32,h*.08,.35);
  const draw=(dx,dy)=>{c.save();c.translate(x+dx,y+dy);c.scale(f*s,s);c.drawImage(sp,-ax,-ay);c.restore()};
  ghost(c,m,5,draw);draw(0,0)}
window.FIG=FIG;
/* 常用造型 */
const LK={
  knight:{sk:'#f2cba6',hr:'#6a4020',hs:'helm',hc:'#9fb4d0',tp:'#5a7ab0',bt:'#3a4058',acc:'shield',ex:['cape','belt']},
  archerG:{sk:'#f0c8a0',hr:'#5a3a1a',hs:'cap',tp:'#3f9f3a',bt:'#4a3a2a',acc:'',ex:['belt','pack']},
  archerR:{sk:'#e8b890',hr:'#2a1a10',hs:'band',tp:'#c1121f',bt:'#3a2a2a',acc:'',ex:['belt','scarf']},
  mage:{sk:'#f2cba6',hr:'#c8c8d8',hs:'long',tp:'#6a4ab0',bt:'#3a2a5a',acc:'wand',ex:['robe','beard']},
  rogue:{sk:'#e8b890',hr:'#1e1e28',hs:'wrap',tp:'#2a3a2a',bt:'#1e2a1e',acc:'kunai',ex:['scarf','belt2']},
  warrior:{sk:'#e8b890',hr:'#8a3a1a',hs:'spike',tp:'#a03a2a',bt:'#4a3a2a',acc:'',ex:['bare','belt3','bandage']},
  ranger:{sk:'#f2cba6',hr:'#2a6a3a',hs:'pony',tp:'#5a8a3a',bt:'#3a4a2a',acc:'',ex:['belt','pack']},
  guard:{sk:'#ecc6a2',hr:'#3a2a1a',hs:'helm',hc:'#c8ccd8',tp:'#7d8aa0',bt:'#3a4058',acc:'shield',ex:['belt']},
  axe:{sk:'#e8b890',hr:'#a04a1a',hs:'messy',tp:'#ff8c5a',bt:'#4a3a2a',acc:'',ex:['vest','belt3','beard']},
  hero:{sk:'#f2cba6',hr:'#3a2410',hs:'short',tp:'#4cc9f0',bt:'#2a3a5a',acc:'',ex:['scarf','belt']},
  king:{sk:'#f2cba6',hr:'#d8a030',hs:'crown',tp:'#c1121f',bt:'#3a2a5a',acc:'',ex:['cape','belt2']},
};
window.LK=LK;

/* ---------- 打擊特效：火花拖尾、白色閃光星、衝擊圈 ---------- */
const burst0=PX.burst;
PX.burst=function(x,y,col,k=10,sp=140,sz=3){burst0(x,y,col,k,sp,sz);if(PARTS.length>300)return;
  const n=Math.min(6,2+(k>>2));for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(1+Math.random()*.9);PARTS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.22+Math.random()*.12,ml:.34,c:'#fff7d6',s:sz,g:0,stk:1})}
  PARTS.push({x,y,vx:0,vy:0,l:.16,ml:.16,c:col,g:0,fl:sz*4+6})};
const step0=PX.step;
PX.step=function(c,dt){const sp=[];for(const p of PARTS)if(p.stk||p.fl)sp.push(p);
  if(sp.length){for(const p of sp){const k=Math.max(0,(p.l-dt)/p.ml);c.save();c.lineCap='round';c.globalAlpha=Math.min(1,k*1.6);
    if(p.stk){c.strokeStyle=p.c;c.lineWidth=p.s*.7*k+.6;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.05,p.y-p.vy*.05);c.stroke()}
    else{const R=p.fl*(1.3-k*.5);c.translate(p.x,p.y);c.rotate(p.l*8);c.fillStyle='#ffffff';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?R*.28:R;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.globalAlpha*=.6;c.fillStyle=p.c;c.beginPath();c.arc(0,0,R*.35,0,7);c.fill()}
    c.restore()}}
  /* 讓原本的 step 只畫非特殊粒子，再一起移動、淘汰 */
  for(const p of sp){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p._h=1}
  PARTS=PARTS.filter(p=>!p._h);step0(c,dt);const rest=PARTS;PARTS=rest.concat(sp.filter(p=>p.l>0));for(const p of sp)p._h=0};
})();
window.CRU=[{sk:'#f2cba6',hr:'#3a2410',hs:'cap',tp:'#4cc9f0',bt:'#2a3a5a',acc:'',ex:['belt']},{sk:'#e8b890',hr:'#1e1e28',hs:'short',tp:'#3a9ad0',bt:'#2a3a5a',acc:'',ex:['belt']},{sk:'#f0c8a0',hr:'#6a4020',hs:'pony',tp:'#5ab8e8',bt:'#2a3a5a',acc:'',ex:['belt']}];
/* ---------- 場景加料：每款動作遊戲的背景補上道具、光影與層次（快取成圖，不影響效能） ---------- */
(()=>{const O='#181022';
const rock=(x,px,py,r,col)=>{col=col||'#6a6f7a';SP.shadow(x,px+r*.2,py+r*.55,r*1.05,r*.35,.35);x.beginPath();x.moveTo(px-r,py+r*.4);x.quadraticCurveTo(px-r*1.05,py-r*.5,px-r*.2,py-r*.75);x.quadraticCurveTo(px+r*.8,py-r*.8,px+r,py+r*.1);x.quadraticCurveTo(px+r*.9,py+r*.55,px,py+r*.55);x.closePath();
  const g=x.createLinearGradient(px-r,py-r,px+r,py+r);g.addColorStop(0,shade(col,.3));g.addColorStop(1,shade(col,-.35));x.fillStyle=g;x.fill();x.lineWidth=1.5;x.strokeStyle=O;x.stroke();x.strokeStyle='#ffffff55';x.lineWidth=1.2;x.beginPath();x.moveTo(px-r*.6,py-r*.3);x.quadraticCurveTo(px-r*.3,py-r*.65,px+r*.2,py-r*.62);x.stroke();x.strokeStyle='#00000055';x.beginPath();x.moveTo(px+r*.1,py-r*.2);x.lineTo(px+r*.35,py+r*.15);x.stroke()};
const mush=(x,px,py,s,col)=>{x.fillStyle='#f4ead8';x.beginPath();x.roundRect(px-s*.25,py-s*.6,s*.5,s*.7,s*.15);x.fill();x.lineWidth=1.2;x.strokeStyle=O;x.stroke();x.beginPath();x.ellipse(px,py-s*.6,s*.7,s*.45,0,Math.PI,0);x.closePath();x.fillStyle=col||'#e63946';x.fill();x.stroke();x.fillStyle='#fff';[[-.35,-.8,.1],[.2,-.9,.12],[.45,-.7,.08]].forEach(([a,b,r])=>{x.beginPath();x.arc(px+a*s,py+b*s,r*s,0,7);x.fill()})};
const bush=(x,px,py,R,col)=>{SP.shadow(x,px,py+R*.55,R*1.2,R*.3,.3);[[-.6,.1,.65],[.6,.15,.6],[0,-.2,.8]].forEach(([a,b,s])=>{const g=x.createRadialGradient(px+a*R-R*.2,py+b*R-R*.3,1,px+a*R,py+b*R,R*s);g.addColorStop(0,shade(col,.35));g.addColorStop(1,shade(col,-.35));x.fillStyle=g;x.beginPath();x.arc(px+a*R,py+b*R,R*s,0,7);x.fill();x.lineWidth=1.2;x.strokeStyle=shade(col,-.6);x.stroke()});
  for(let i=0;i<3;i++){x.fillStyle=['#ff6f91','#ffd166','#ffffff'][i];x.beginPath();x.arc(px+(i-1)*R*.45,py-R*.35+(i%2)*R*.3,R*.09,0,7);x.fill()}};
const torch=(x,px,py)=>{x.fillStyle='#5a3a24';x.fillRect(px-2,py,4,16);x.strokeStyle=O;x.lineWidth=1;x.strokeRect(px-2,py,4,16);x.fillStyle='#3a2a1a';x.fillRect(px-4,py-2,8,4);
  const g=x.createRadialGradient(px,py-8,1,px,py-8,40);g.addColorStop(0,'#ffcf6aaa');g.addColorStop(1,'#ff8a2a00');x.fillStyle=g;x.fillRect(px-40,py-48,80,80);
  x.fillStyle='#ff7a1a';x.beginPath();x.moveTo(px-5,py-2);x.quadraticCurveTo(px-6,py-10,px,py-17);x.quadraticCurveTo(px+6,py-10,px+5,py-2);x.fill();x.fillStyle='#ffe08a';x.beginPath();x.moveTo(px-2.5,py-2);x.quadraticCurveTo(px-3,py-7,px,py-11);x.quadraticCurveTo(px+3,py-7,px+2.5,py-2);x.fill()};
const skull=(x,px,py,s)=>{x.fillStyle='#e8e0cc';x.beginPath();x.arc(px,py,s,Math.PI,0);x.lineTo(px+s*.7,py+s*.7);x.lineTo(px-s*.7,py+s*.7);x.closePath();x.fill();x.lineWidth=1;x.strokeStyle=O;x.stroke();x.fillStyle='#2a1e18';x.beginPath();x.arc(px-s*.38,py+s*.05,s*.25,0,7);x.arc(px+s*.38,py+s*.05,s*.25,0,7);x.fill()};
const bone=(x,px,py,s,a)=>{x.save();x.translate(px,py);x.rotate(a);x.fillStyle='#e8e0cc';x.strokeStyle=O;x.lineWidth=1;x.fillRect(-s,-s*.15,s*2,s*.3);[-1,1].forEach(q=>{x.beginPath();x.arc(q*s,-s*.18,s*.2,0,7);x.arc(q*s,s*.18,s*.2,0,7);x.fill()});x.restore()};
const crate=(x,px,py,s)=>{SP.shadow(x,px+s*.5,py+s+2,s*.6,s*.15,.4);const g=x.createLinearGradient(px,py,px,py+s);g.addColorStop(0,'#c08a50');g.addColorStop(1,'#8a5a2e');x.fillStyle=g;x.fillRect(px,py,s,s);x.strokeStyle=O;x.lineWidth=1.5;x.strokeRect(px,py,s,s);x.strokeStyle='#5a3a1a';x.lineWidth=2;x.strokeRect(px+3,py+3,s-6,s-6);x.beginPath();x.moveTo(px+3,py+3);x.lineTo(px+s-3,py+s-3);x.stroke();x.fillStyle='#ffffff30';x.fillRect(px+1,py+1,s-2,2)};
const stripes=(x,px,py,w,h)=>{x.save();x.beginPath();x.rect(px,py,w,h);x.clip();x.fillStyle='#ffc832';x.fillRect(px,py,w,h);x.fillStyle='#1a1a1a';for(let i=-h;i<w+h;i+=16){x.beginPath();x.moveTo(px+i,py+h);x.lineTo(px+i+8,py+h);x.lineTo(px+i+8+h,py);x.lineTo(px+i+h,py);x.fill()}x.restore();x.strokeStyle=O;x.lineWidth=1.5;x.strokeRect(px,py,w,h)};
const pipe=(x,pts,w,col)=>{x.lineCap='round';x.lineJoin='round';[[w+3,O],[w,col],[w*.35,shade(col,.45)]].forEach(([lw,cl],i)=>{x.lineWidth=lw;x.strokeStyle=cl;x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]-(i===2?w*.2:0)):x.moveTo(p[0],p[1]-(i===2?w*.2:0)));x.stroke()});pts.slice(1,-1).forEach(([a,b])=>{x.fillStyle=shade(col,-.3);x.beginPath();x.arc(a,b,w*.75,0,7);x.fill();x.strokeStyle=O;x.lineWidth=1.2;x.stroke()})};
const gauge=(x,px,py,r)=>{D.ci(x,px,py,r,'#c8ccd8');x.strokeStyle=O;x.lineWidth=1.5;x.beginPath();x.arc(px,py,r,0,7);x.stroke();x.fillStyle='#f4f4ec';x.beginPath();x.arc(px,py,r*.75,0,7);x.fill();x.strokeStyle='#c1121f';x.lineWidth=1.5;x.beginPath();x.moveTo(px,py);x.lineTo(px+r*.5,py-r*.4);x.stroke();for(let i=0;i<7;i++){const a=Math.PI*.8+i*Math.PI*1.4/6;x.strokeStyle='#333';x.lineWidth=1;x.beginPath();x.moveTo(px+Math.cos(a)*r*.55,py+Math.sin(a)*r*.55);x.lineTo(px+Math.cos(a)*r*.7,py+Math.sin(a)*r*.7);x.stroke()}};
const planet=(x,px,py,r,col,ring)=>{const g=x.createRadialGradient(px-r*.4,py-r*.4,r*.1,px,py,r);g.addColorStop(0,shade(col,.45));g.addColorStop(1,shade(col,-.5));x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.save();x.beginPath();x.arc(px,py,r,0,7);x.clip();x.globalAlpha=.25;for(let i=0;i<4;i++){x.fillStyle=i%2?'#fff':'#000';x.fillRect(px-r,py-r*.6+i*r*.35,r*2,r*.12)}x.restore();if(ring){x.strokeStyle=shade(col,.3)+'aa';x.lineWidth=r*.18;x.beginPath();x.ellipse(px,py,r*1.7,r*.45,-.35,0,7);x.stroke()}};
const fence=(x,px,py,n)=>{for(let i=0;i<n;i++){const fx=px+i*14;x.fillStyle='#a87a4a';x.fillRect(fx,py-14,6,18);x.strokeStyle=O;x.lineWidth=1;x.strokeRect(fx,py-14,6,18);x.beginPath();x.moveTo(fx,py-14);x.lineTo(fx+3,py-18);x.lineTo(fx+6,py-14);x.fillStyle='#a87a4a';x.fill();x.stroke()}x.fillStyle='#8a5a2e';x.fillRect(px-2,py-9,n*14,3);x.fillRect(px-2,py-2,n*14,3)};
const cloud=(x,px,py,s,a)=>{x.save();x.globalAlpha=a||.9;x.fillStyle='#fff';[[0,0,1],[-.8,.2,.7],[.8,.2,.75],[.35,-.35,.7]].forEach(([q,w,r])=>{x.beginPath();x.arc(px+q*s,py+w*s,r*s,0,7);x.fill()});x.fillStyle='#c8d8f0';x.beginPath();x.ellipse(px,py+s*.55,s*1.5,s*.25,0,0,7);x.fill();x.restore()};
const SCX={
  survivor(x){},
  _sv(x){const r=srnd(301);for(let i=0;i<18;i++)rock(x,r()*400,r()*640,5+r()*9,['#6a6f7a','#7a6a5a','#5a6a5a'][i%3]);for(let i=0;i<14;i++)mush(x,r()*400,r()*640,6+r()*5,['#e63946','#b388ff','#ffb703'][i%3]);for(let i=0;i<10;i++)bone(x,r()*400,r()*640,5+r()*3,r()*3);for(let i=0;i<5;i++)skull(x,r()*400,r()*640,5);for(let i=0;i<8;i++)bush(x,r()*400,r()*640,10+r()*6,'#3a7a3a')},
  kings(x){const r=srnd(302);for(let i=0;i<16;i++){const sx=i*26+r()*10,l=20+r()*50;x.fillStyle=shade('#2a1838',r()*.2);x.beginPath();x.moveTo(sx-10,0);x.lineTo(sx,l);x.lineTo(sx+10,0);x.fill();x.strokeStyle='#ffffff18';x.beginPath();x.moveTo(sx-4,0);x.lineTo(sx,l-4);x.stroke()}
    torch(x,30,250);torch(x,370,250);torch(x,24,450);torch(x,376,450);for(let i=0;i<7;i++)rock(x,r()*400,500+r()*130,6+r()*8,'#4a3a5a');skull(x,60,600,7);skull(x,340,590,6);bone(x,90,612,7,.4);bone(x,310,618,6,-.6);bone(x,250,624,5,1.2)},
  draft(x){x.fillStyle='#b8860b';[[6,6],[394,6],[6,634],[394,634]].forEach(([a,b])=>{x.beginPath();x.moveTo(a,b);x.lineTo(a+(a<200?40:-40),b);x.lineTo(a,b+(b<320?40:-40));x.closePath();x.fill();x.strokeStyle=O;x.lineWidth=1.5;x.stroke()});const r=srnd(303);
    for(let j=0;j<19;j++)for(const px of[10,390]){x.fillStyle='#2a1a10';x.beginPath();x.arc(px,j*34+17,2,0,7);x.fill();x.fillStyle='#ffffff40';x.beginPath();x.arc(px-.6,j*34+16.4,.8,0,7);x.fill()}
    x.strokeStyle='#5a3a2455';x.lineWidth=4;x.beginPath();x.arc(330,560,22,0,6);x.stroke();for(let i=0;i<6;i++)SP.coin(x,30+r()*40,40+r()*40,6)},
  gears(x){pipe(x,[[-10,190],[14,190],[14,250],[-10,250]],8,'#8a6a3a');pipe(x,[[410,200],[388,200],[388,260],[410,260]],8,'#6a7a8a');stripes(x,0,628,400,12);stripes(x,0,0,400,8)},
  conveyor(x){stripes(x,0,0,400,10);pipe(x,[[-10,90],[40,90],[40,10]],9,'#7a8a9a');pipe(x,[[410,140],[360,140],[360,-10]],9,'#8a6a3a');crate(x,8,560,34);crate(x,358,568,28);crate(x,20,530,22)},
  blast(x){planet(x,56,250,16,'#7a5cff',1);planet(x,350,420,12,'#ff8a5a');const r=srnd(304);for(let i=0;i<5;i++){x.fillStyle='#ffffff';x.globalAlpha=.8;SP.star(x,r()*400,r()*300,2+r()*2,'#fff6c8');x.globalAlpha=1}},
  bounce(x){planet(x,330,90,30,'#ff9f5a',1);planet(x,40,260,10,'#4cc9f0');const g=x.createRadialGradient(120,420,10,120,420,160);g.addColorStop(0,'#ff6fd833');g.addColorStop(1,'#ff6fd800');x.fillStyle=g;x.fillRect(0,260,300,320)},
  plane(x){const r=srnd(305);[[0,'#3a2050aa',520],[1,'#2a1840cc',560]].forEach(([k,col,b])=>{x.fillStyle=col;x.beginPath();x.moveTo(0,640);for(let i=0;i<=20;i++)x.lineTo(i*20,b-((i*37+k*11)%7)*9-(i%3)*12);x.lineTo(400,640);x.fill()});
    for(let i=0;i<16;i++){const bx=i*25+r()*8,bh=20+r()*45;x.fillStyle='#1a1030';x.fillRect(bx,600-bh,20,bh+40);for(let j=0;j<bh/9;j++)if(r()<.5){x.fillStyle='#ffd08a';x.fillRect(bx+4+(j%2)*8,604-bh+j*9,4,4)}}
    for(let i=0;i<5;i++)cloud(x,r()*400,200+r()*200,10+r()*10,.35+r()*.3);for(let i=0;i<6;i++){const bx=250+r()*120,by=260+r()*80;x.strokeStyle='#2a1838';x.lineWidth=1.5;x.beginPath();x.moveTo(bx-5,by);x.quadraticCurveTo(bx-2,by-3,bx,by);x.quadraticCurveTo(bx+2,by-3,bx+5,by);x.stroke()}},
  hexdef(x){const r=srnd(306);for(let i=0;i<10;i++)rock(x,r()*400,r()*640,4+r()*6,'#7a7f8a');for(let i=0;i<8;i++)mush(x,r()*400,r()*640,6,['#e63946','#ffb703'][i%2]);fence(x,10,30,6);fence(x,300,620,6);for(let i=0;i<6;i++)bush(x,r()*400,r()*640,9+r()*5,'#3a8a44')},
  crowd(x){fence(x,6,150,4);fence(x,340,150,4);const r=srnd(307);for(let i=0;i<10;i++)rock(x,r()<.5?10+r()*40:350+r()*40,180+r()*400,5+r()*5);for(let i=0;i<6;i++)bush(x,r()<.5?20+r()*30:350+r()*30,200+r()*380,10,'#3a8a44');for(let i=0;i<5;i++)mush(x,r()<.5?20+r()*40:340+r()*40,200+r()*380,6,'#e63946')},
  paint(x){const r=srnd(308);x.strokeStyle='#ffffff10';x.lineWidth=1;for(let i=0;i<400;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i+6,640);x.stroke()}for(let i=0;i<14;i++){const px=r()*400,py=r()*640,cl=['#ff6f61','#4cc9f0','#ffd166','#8ac926'][i%4];x.fillStyle=cl+'40';x.beginPath();x.arc(px,py,6+r()*10,0,7);x.fill();for(let k=0;k<6;k++){const a=r()*6.28,d=10+r()*14;x.beginPath();x.arc(px+Math.cos(a)*d,py+Math.sin(a)*d,1+r()*2.5,0,7);x.fill()}}},
  serpent(x){const r=srnd(309);for(let i=0;i<3;i++){const g=x.createRadialGradient(r()*400,r()*640,10,r()*400,r()*640,180);g.addColorStop(0,['#5ee0c022','#b388ff22','#ff6fd822'][i]);g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,400,640)}planet(x,340,80,18,'#5ee0c0',1)},
  drip(x){const r=srnd(312);for(let i=0;i<60;i++){const gx=r()*400,gy=430+r()*210;x.strokeStyle=r()<.5?'#3a5a3a':'#2a4a2a';x.lineWidth=1.4;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx-2,gy-6);x.moveTo(gx,gy);x.lineTo(gx+2,gy-5);x.stroke()}for(let i=0;i<7;i++)rock(x,r()*400,450+r()*180,5+r()*7,'#5a6070');for(let i=0;i<4;i++)mush(x,r()*400,460+r()*170,6,['#b388ff','#4cc9f0'][i%2]);bone(x,80,600,6,.5);skull(x,330,610,5)},
  archery(x){const r=srnd(310);x.fillStyle='#1a1430';x.beginPath();x.moveTo(0,640);for(let i=0;i<=20;i++)x.lineTo(i*20,560-((i*53)%5)*6-(i%2)*8);x.lineTo(400,640);x.fill();for(let i=0;i<12;i++){const tx=r()*400,ty=540+r()*40;x.fillStyle='#120e24';x.beginPath();x.moveTo(tx,ty-24);x.lineTo(tx-8,ty);x.lineTo(tx+8,ty);x.fill()}},
};
window.SVDECO=q=>{const r=srnd(311),P=()=>16+r()*168;rock(q,40,150,8,'#6a6f7a');rock(q,170,60,5,'#7a6a5a');mush(q,120,30,7,'#e63946');bone(q,70,80,5,.7);skull(q,150,170,4.5)};
for(const id in SCX)if(SCN[id]){const f0=SCN[id];SCN[id]=x=>{f0(x);x.save();SCX[id](x);x.restore()}}
SCC.clear();
})();
/* 大怪物加細節：腹甲紋、角環、頭頂疤痕、輪廓反光 */
const mon0=SP.monster;
SP.monster=function(c,x,y,R,col,t,o){mon0(c,x,y,R,col,t,o);o=o||{};if(o.flash)return;const br=1+Math.sin(t*3)*.025;c.save();c.translate(x,y);c.scale(1/br,br);
  c.strokeStyle=shade(col,-.55);c.lineWidth=R*.025;c.globalAlpha=.7;for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,R*.42+i*R*.15,R*(.5-i*.08),R*.1,0,.15*Math.PI,.85*Math.PI);c.stroke()}
  c.globalAlpha=1;c.strokeStyle='#5a4630';c.lineWidth=R*.03;[-1,1].forEach(s=>{for(let k=0;k<2;k++){const hy=-R*(1.0+k*.15),hx=s*R*(.55+k*.08);c.beginPath();c.moveTo(hx-R*.09,hy+R*.03);c.lineTo(hx+R*.09,hy-R*.03);c.stroke()}});
  c.strokeStyle=shade(col,-.65);c.lineWidth=R*.03;c.beginPath();c.moveTo(R*.12,-R*.78);c.lineTo(R*.28,-R*.62);[0,1,2].forEach(i=>{const px=R*(.15+i*.06),py=-R*(.75-i*.06);c.moveTo(px-R*.04,py+R*.04);c.lineTo(px+R*.04,py-R*.04)});c.stroke();
  c.strokeStyle='#ffffff';c.globalAlpha=.35;c.lineWidth=R*.04;c.beginPath();c.arc(0,-R*.05,R*.93,Math.PI*1.12,Math.PI*1.4);c.stroke();c.globalAlpha=1;
  c.fillStyle=shade(col,-.3);for(let i=0;i<5;i++){c.beginPath();c.arc(R*(-.55+i*.12),-R*(.62+Math.sin(i)*.05),R*.025,0,7);c.fill()}
  c.restore()};
/*V59_END*/
