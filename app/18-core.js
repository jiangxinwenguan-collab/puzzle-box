/* ===== v18 星軌奇工坊 ===== */
.L .who h1 small{display:inline-block;margin-left:8px;font-size:11px;font-weight:700;letter-spacing:.15em;color:#ffd98a;vertical-align:middle;padding:2px 7px;border-radius:99px;box-shadow:0 0 0 1px #ffd98a66 inset}
.L h3.wh{margin-top:24px}
.wings{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 16px}
.wg{position:relative;overflow:hidden;min-height:88px;display:flex;flex-direction:column;justify-content:center;padding:12px 12px 14px 84px;border-radius:22px;text-align:left;color:#fff;background:radial-gradient(120% 90% at 0% 0%,color-mix(in srgb,var(--w1) 70%,#fff2) ,transparent 60%),linear-gradient(160deg,var(--w1),var(--w2));box-shadow:0 0 0 2px #ffd98a88,0 0 0 4px #5a340888,0 10px 22px #0007,0 0 30px -8px var(--wg)}
.wg::before{content:"";position:absolute;inset:4px;border-radius:18px;border:1px solid #ffffff2a;pointer-events:none}
.wg::after{content:"";position:absolute;right:-30px;top:-30px;width:90px;height:90px;border-radius:50%;background:radial-gradient(closest-side,#ffffff30,transparent);pointer-events:none}
.wg.on{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--wg),0 10px 26px #000a,0 0 36px var(--wg)}
.wg .isl{position:absolute;left:8px;top:50%;width:68px;height:68px;margin-top:-34px;border-radius:50%;background:radial-gradient(circle at 40% 30%,#ffffff40,#0000 60%),radial-gradient(circle,var(--w2),#000a);box-shadow:0 0 0 2px #ffd98a,0 0 0 4px #5a3408,0 8px 0 -2px #0006,0 0 18px var(--wg);animation:isl 4s ease-in-out infinite alternate}
.wg:nth-child(2) .isl{animation-delay:-1s}.wg:nth-child(3) .isl{animation-delay:-2s}.wg:nth-child(4) .isl{animation-delay:-3s}
@keyframes isl{to{transform:translateY(-4px)}}
.wg .isl svg{width:100%;height:100%;filter:drop-shadow(0 2px 2px #0008)}
.wg b{display:block;font-size:16px;line-height:1.2;text-shadow:0 2px 0 #0006}
.wg small{display:block;font-size:11px;color:#ffe9b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wg>i{display:block;height:5px;margin-top:6px;border-radius:9px;background:#0006;overflow:hidden;position:relative}
.wg>i::after{content:"";position:absolute;inset:0;width:var(--p);background:linear-gradient(90deg,#ffd98a,var(--wg));border-radius:9px}
.L h3.wsh{padding-left:12px;position:relative}
.L h3.wsh::before{content:"";position:absolute;left:0;top:3px;bottom:3px;width:5px;border-radius:4px;background:linear-gradient(var(--w1),#ffd98a)}
@media (prefers-reduced-motion:reduce){.wg .isl{animation:none}}
/* 關卡頁：分館色調、章節新機關 */
#levels[data-w]{background:radial-gradient(90% 40% at 50% -5%,color-mix(in srgb,var(--wc,#3d5cff) 45%,transparent),transparent 70%),linear-gradient(180deg,#161830,#0d0e20)}
#levels[data-w=observatory]{--wc:#3d5cff}#levels[data-w=alchemy]{--wc:#13a37a}#levels[data-w=clockwork]{--wc:#d98a1a}#levels[data-w=sandbox]{--wc:#c2378a}
.twb{margin:-2px 0 10px;padding:8px 12px;border-radius:14px;font-size:13px;line-height:1.45;color:#e8f2ff;background:linear-gradient(90deg,#ffd98a22,#ffffff08);box-shadow:0 0 0 1px #ffd98a55 inset}
.twb b{display:inline-block;margin-right:6px;padding:0 7px;border-radius:99px;background:linear-gradient(180deg,#ffe58f,#d9962a);color:#3a2000;font-size:11px;font-weight:900;letter-spacing:.1em}

/* 遊戲頁：四層景深 ① 分館材質底 ② 魔法陣/齒輪裝飾 ③ 棋盤 ④ 粒子 */
#play[data-w]{background:#161830}
#amb .wbk{position:absolute;inset:0;display:block}
#amb .wdk{position:absolute;inset:0;display:block;pointer-events:none}
#amb .wd{position:absolute;width:150vmin;height:150vmin;left:50%;top:46%;margin:-75vmin 0 0 -75vmin;opacity:.9;animation:wspin 120s linear infinite}
@keyframes wspin{to{transform:rotate(360deg)}}
#play[data-w=clockwork] #amb .wd{animation-duration:60s}
#play[data-w=observatory] #amb .wbk{background:radial-gradient(1.5px 1.5px at 20% 30%,#fff,#0000),radial-gradient(1px 1px at 70% 20%,#fff,#0000),radial-gradient(1.5px 1.5px at 85% 70%,#fffc,#0000),radial-gradient(1px 1px at 35% 85%,#fffa,#0000),radial-gradient(60% 40% at 15% 5%,#3d5cff66,#0000 70%),radial-gradient(50% 35% at 90% 90%,#7b5cff44,#0000 70%),linear-gradient(180deg,#141a4a,#0d1030 60%,#080a1e)}
#play[data-w=alchemy] #amb .wbk{background:radial-gradient(55% 35% at 50% 0%,#7dffcf33,#0000 70%),radial-gradient(40% 30% at 10% 95%,#13a37a55,#0000 70%),repeating-linear-gradient(90deg,#0000 0 46px,#00000030 46px 48px),repeating-linear-gradient(88deg,#ffffff05 0 3px,#0000 3px 9px),linear-gradient(180deg,#1c2a2a,#14201e 55%,#2a1a10)}
#play[data-w=clockwork] #amb .wbk{background:radial-gradient(50% 30% at 80% 0%,#ffb84a44,#0000 70%),radial-gradient(circle at 10px 10px,#ffffff14 0 2px,#0000 3px) 0 0/40px 40px,repeating-linear-gradient(135deg,#0000 0 14px,#00000022 14px 28px),linear-gradient(180deg,#2a2420,#1a1612 60%,#100c08)}
#play[data-w=clockwork] #amb .wbk::after{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;background:repeating-linear-gradient(135deg,#f5b400 0 14px,#1a1612 14px 28px);opacity:.55}
#play[data-w=sandbox] #amb .wbk{background:radial-gradient(60% 40% at 50% 0%,#ff6fb533,#0000 70%),radial-gradient(45% 30% at 0% 100%,#c2378a44,#0000 70%),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M0 30h60M30 0v60' stroke='%23ffffff0c' stroke-width='1'/%3E%3C/svg%3E"),linear-gradient(180deg,#2a1438,#1a0e26 60%,#10081a)}
/* 章節換膚：晨曦→烈日→暮光→極光→深淵（用靜態色層，不用濾鏡，iPhone 比較順） */
#amb .wbk::before{content:"";position:absolute;inset:0;pointer-events:none}
#play[data-ch="1"] #amb .wbk::before{background:radial-gradient(90% 50% at 50% 0%,#ff9a3c40,transparent 70%)}
#play[data-ch="2"] #amb .wbk::before{background:radial-gradient(90% 55% at 50% 0%,#ff5a2a4a,transparent 70%),linear-gradient(0deg,#ff7a2a22,transparent 40%)}
#play[data-ch="3"] #amb .wbk::before{background:radial-gradient(90% 55% at 50% 0%,#c13cff40,transparent 70%),linear-gradient(0deg,#ff6fb522,transparent 45%)}
#play[data-ch="4"] #amb .wbk::before{background:radial-gradient(90% 55% at 30% 0%,#2affc840,transparent 70%),radial-gradient(70% 40% at 90% 20%,#3c8cff40,transparent 70%)}
#play[data-ch="5"] #amb .wbk::before{background:linear-gradient(180deg,#00000055,#0000 40%,#00000066),radial-gradient(60% 40% at 50% 100%,#8a2be240,transparent 70%)}
/* 效能：動畫層交給 GPU、去掉大面積模糊 */
#amb::before,#home .sky::before{filter:none!important;will-change:transform}
#amb .wd{will-change:transform}
#amb i{will-change:opacity,transform}
/* 上方列：深空紫藍＋鎏金 */
#play[data-w] .top{background:linear-gradient(180deg,#242a6acc,#161838e6);box-shadow:0 0 0 1.5px #ffffff1c inset,0 0 0 2.5px #d9962a,0 0 0 4px #5a3408,0 10px 26px #0009}
#play[data-w] .rb{background:radial-gradient(circle at 35% 28%,#8fa8ff,#3d4cc8 60%,#1e2470);box-shadow:0 0 0 2.5px #ffd98a,0 0 0 4.5px #7a4a0e,0 4px 0 #10123a,0 8px 14px #0008}
/* 舞台：雙框體鎏金黃銅＋星座刻線＋四角飾 */
#play[data-w] #stage{border-radius:26px;box-shadow:0 0 0 3px #161830,0 0 0 5px #ffd98a,0 0 0 8px #b8761e,0 0 0 9.5px #5a3408,0 0 0 11px #ffd98a55,0 22px 50px #000c,0 0 80px -10px var(--ac)}
#play[data-w] #stage::after{box-shadow:inset 0 0 0 1.5px #ffd98a33,inset 0 0 0 6px #0000,inset 0 0 0 7px #ffd98a1a,inset 0 0 46px #000a;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Cpath d='M3 41V14Q3 3 14 3H41' fill='none' stroke='%23ffd98a' stroke-width='3'/%3E%3Cpath d='M9 41V18Q9 9 18 9H41' fill='none' stroke='%23b8761e' stroke-width='1.5'/%3E%3Ccircle cx='14' cy='14' r='5' fill='%2338bdf8' stroke='%23ffd98a' stroke-width='2'/%3E%3Ccircle cx='12.5' cy='12.5' r='1.5' fill='%23fff'/%3E%3Cpath d='M24 9l1.5 3 3 1.5-3 1.5L24 18l-1.5-3-3-1.5 3-1.5z' fill='%23ffd98a'/%3E%3C/svg%3E") 0 0/44px no-repeat,
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Cg transform='matrix(-1 0 0 1 44 0)'%3E%3Cpath d='M3 41V14Q3 3 14 3H41' fill='none' stroke='%23ffd98a' stroke-width='3'/%3E%3Cpath d='M9 41V18Q9 9 18 9H41' fill='none' stroke='%23b8761e' stroke-width='1.5'/%3E%3Ccircle cx='14' cy='14' r='5' fill='%23a855f7' stroke='%23ffd98a' stroke-width='2'/%3E%3Ccircle cx='12.5' cy='12.5' r='1.5' fill='%23fff'/%3E%3C/g%3E%3C/svg%3E") 100% 0/44px no-repeat,
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Cg transform='matrix(1 0 0 -1 0 44)'%3E%3Cpath d='M3 41V14Q3 3 14 3H41' fill='none' stroke='%23ffd98a' stroke-width='3'/%3E%3Cpath d='M9 41V18Q9 9 18 9H41' fill='none' stroke='%23b8761e' stroke-width='1.5'/%3E%3Ccircle cx='14' cy='14' r='5' fill='%2310b981' stroke='%23ffd98a' stroke-width='2'/%3E%3C/g%3E%3C/svg%3E") 0 100%/44px no-repeat,
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Cg transform='matrix(-1 0 0 -1 44 44)'%3E%3Cpath d='M3 41V14Q3 3 14 3H41' fill='none' stroke='%23ffd98a' stroke-width='3'/%3E%3Cpath d='M9 41V18Q9 9 18 9H41' fill='none' stroke='%23b8761e' stroke-width='1.5'/%3E%3Ccircle cx='14' cy='14' r='5' fill='%23d97706' stroke='%23ffd98a' stroke-width='2'/%3E%3C/g%3E%3C/svg%3E") 100% 100%/44px no-repeat}
#play[data-w] #stage:has(.cv){box-shadow:none}
#play[data-w] #stage:has(.cv)::after{background:none;box-shadow:none}
#play[data-w] .cv{box-shadow:0 0 0 3px #161830,0 0 0 5px #ffd98a,0 0 0 8px #b8761e,0 0 0 9.5px #5a3408,0 22px 50px #000c,0 0 70px -12px var(--ac)!important}
/* 底部功能鍵：寶石鑲嵌徽章 */
#play[data-w] .bar button{border-radius:999px;background:linear-gradient(180deg,#2e3478,#1a1d4a);color:#ffe9b8;text-shadow:0 1.5px 0 #0008;box-shadow:0 0 0 2px #ffd98a,0 0 0 3.5px #5a3408,0 5px 0 #0a0c26,0 9px 16px #0008;padding-left:8px;justify-content:flex-start;gap:8px}
#play[data-w] .bar button::before{display:none}
#play[data-w] .bar button:active{transform:translateY(3px);box-shadow:0 0 0 2px #ffd98a,0 0 0 3.5px #5a3408,0 2px 0 #0a0c26}
#play[data-w] .bar svg{width:42px;height:42px;padding:9px;flex:none;border-radius:50%;color:#fff;background:radial-gradient(circle at 35% 28%,#ffffffd0 0 8%,transparent 30%),conic-gradient(from 20deg,var(--g1),var(--g2),var(--g1),var(--g2),var(--g1));box-shadow:0 0 0 2.5px #ffd98a,0 0 0 4px #7a4a0e,inset 0 -4px 6px #0006,0 0 12px var(--g1);filter:none}
#play[data-w] #undo{--g1:#38bdf8;--g2:#1d4ed8}
#play[data-w] #reset{--g1:#a855f7;--g2:#6d28d9}
#play[data-w] .bar #hint{--g1:#10b981;--g2:#047857;color:#ffe9b8;text-shadow:0 1.5px 0 #0008}
#play[data-w] .bar #hint svg{background:radial-gradient(circle at 35% 28%,#ffffffd0 0 8%,transparent 30%),conic-gradient(from 20deg,#fde047,#d97706,#fde047,#d97706,#fde047)}
#play[data-w] #tip{background:linear-gradient(180deg,#242a6a,#161838);box-shadow:0 0 0 1.5px #ffd98a80 inset,0 4px 12px #0007;color:#fff2c4}
/* 色盲符號 */
.tube i .gl{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#ffffffb8;box-shadow:0 1px 2px #0006;pointer-events:none;z-index:2}
.tube i .gl svg{width:100%;height:100%;display:block}
.glyw .gly{opacity:.85}
#play[data-g=screw] .glyw circle.bg{fill:#fff}
/* 結算：星軌音樂盒 */
.mbx{position:relative;width:150px;height:92px;margin:2px auto 0}
.mbx svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 8px 10px #0009)}
.mbx .lid{transform-origin:80px 40px;animation:lid .7s .15s cubic-bezier(.3,1.6,.5,1) both}
@keyframes lid{from{transform:rotateX(0) scaleY(.25) translateY(110px)}to{transform:none}}
.mbx .cyl{animation:cyl .35s linear infinite}
@keyframes cyl{50%{transform:translateY(1px)}}
.mbx .key{transform-origin:138px 62px;animation:spin 1.2s linear infinite}
.mbx i{position:absolute;top:30px;left:50%;font-style:normal;font-size:20px;color:#ffd98a;text-shadow:0 0 8px #ffd98a;opacity:0;animation:note 2.2s ease-out infinite}
.mbx i:nth-of-type(2){animation-delay:.55s;margin-left:-30px;color:#9cc8ff}.mbx i:nth-of-type(3){animation-delay:1.1s;margin-left:24px;color:#ffa8e0}.mbx i:nth-of-type(4){animation-delay:1.6s;margin-left:-8px;color:#7dffcf}
@keyframes note{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(14px,-70px) scale(1.2) rotate(15deg)}}
.card.lose .mbx,.card.lose .orank{display:none}
.orank{margin:-8px 0 14px;font-size:13px;color:#ffe9b8;line-height:1.5}.orank b{color:#ffd98a}.orank small{color:#b9c4ff}
#ov .card:not(.lose){background:radial-gradient(90% 50% at 50% 0%,#3d4cc855,transparent 70%),linear-gradient(170deg,#242a6a,#161830 65%);box-shadow:0 0 0 2.5px #ffd98a,0 0 0 5px #7a4a0e,0 0 0 6.5px #ffd98a55,0 20px 60px #000a,0 0 90px -16px #ffd98a}
#ov .card .stars span.on{color:#ffd98a;text-shadow:0 0 14px #ffd98a,0 0 2px #fff}
@media (prefers-reduced-motion:reduce){#amb .wd,.mbx *{animation:none!important}.mbx i{display:none}}
</style>`);

/* ========== v18 星軌奇工坊：四大分館、全域視覺、結算音樂盒 ========== */
const WINGS={
  observatory:{name:'星象測繪館',short:'星象館',tag:'空間拓撲・連線・數字邏輯',c1:'#3d5cff',c2:'#101a52',gl:'#9cc8ff',
    chap:['晨星羅盤','銀河航圖','月蝕暗室','極光天穹','黃道迷宮','星核深淵'],
    em:'<circle cx="38" cy="38" r="24" fill="none" stroke="#ffd98a" stroke-width="3"/><ellipse cx="38" cy="38" rx="24" ry="9" fill="none" stroke="#ffd98a" stroke-width="2.5" transform="rotate(-25 38 38)"/><ellipse cx="38" cy="38" rx="9" ry="24" fill="none" stroke="#c9a24a" stroke-width="2.5" transform="rotate(-25 38 38)"/><circle cx="38" cy="38" r="7" fill="#9cc8ff"/><path d="M58 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/>'},
  alchemy:{name:'煉金萃取室',short:'煉金室',tag:'合成・消除・液體與晶體',c1:'#13a37a',c2:'#0b3a2e',gl:'#7dffcf',
    chap:['晨曦工坊','琉璃溫室','烈日熔爐','翡翠秘庫','暮光星塔','極光深淵'],
    em:'<path d="M31 12h14v14l14 26a8 8 0 01-7 12H24a8 8 0 01-7-12l14-26z" fill="#ffffff22" stroke="#ffd98a" stroke-width="3" stroke-linejoin="round"/><path d="M22 48h32l4 8a5 5 0 01-4.5 6h-31a5 5 0 01-4.5-6z" fill="#7dffcf"/><circle cx="33" cy="42" r="3" fill="#7dffcf"/><circle cx="42" cy="34" r="2" fill="#7dffcf"/><rect x="28" y="8" width="20" height="6" rx="3" fill="#c9a24a"/>'},
  clockwork:{name:'精密發條局',short:'發條局',tag:'機械拆解・路徑調度・輸送',c1:'#d98a1a',c2:'#3a2208',gl:'#ffd27a',
    chap:['黃銅學徒','蒸氣管廊','齒輪迴廊','鍛鐵熔爐','星軌鐘樓','永動核心'],
    em:'<g transform="translate(38 38)"><path d="'+(()=>{let d='';for(let i=0;i<10;i++){const a=i/10*Math.PI*2,b=a+Math.PI/10;d+=(i?'L':'M')+(Math.cos(a-.12)*25).toFixed(1)+' '+(Math.sin(a-.12)*25).toFixed(1)+'L'+(Math.cos(a+.12)*25).toFixed(1)+' '+(Math.sin(a+.12)*25).toFixed(1)+'L'+(Math.cos(b-.1)*19).toFixed(1)+' '+(Math.sin(b-.1)*19).toFixed(1)+'L'+(Math.cos(b+.1)*19).toFixed(1)+' '+(Math.sin(b+.1)*19).toFixed(1)}return d+'Z'})()+'" fill="#ffd27a" stroke="#6a3a08" stroke-width="2.5"/><circle r="9" fill="#6a3a08"/><circle r="4" fill="#ffd27a"/></g>'},
  sandbox:{name:'魔導沙盤殿',short:'沙盤殿',tag:'動作・塔防・肉鴿無盡',c1:'#c2378a',c2:'#3a0e2e',gl:'#ffa8e0',
    chap:['沙盤序章','林間戰線','烈焰峽谷','冰晶要塞','暗影王城','星界終戰'],
    em:'<path d="M18 62V30l6-5 6 5v-8l8-7 8 7v8l6-5 6 5v32z" fill="#c9a24a" stroke="#5a3408" stroke-width="2.5" stroke-linejoin="round"/><rect x="33" y="44" width="10" height="18" rx="5" fill="#3a1e08"/><path d="M38 15V4l12 4-12 4" fill="#ff6fb5" stroke="#5a3408" stroke-width="2"/><circle cx="24" cy="38" r="3" fill="#ffe9a8"/><circle cx="52" cy="38" r="3" fill="#ffe9a8"/>'}
};
const WING_OF={light:'observatory',knot:'observatory',stroke:'observatory',link:'observatory',sudoku:'observatory',tiles:'observatory',
  water:'alchemy',match:'alchemy',hexa:'alchemy',blocks:'alchemy',merge:'alchemy',
  screw:'clockwork',pipe:'clockwork',park:'clockwork',bus:'clockwork',box:'clockwork',mine:'clockwork',gears:'clockwork',conveyor:'clockwork'};
const WING_IDS=Object.keys(WINGS);
/* 新遊戲只要宣告 wing（或不填：動作類自動進沙盤殿、其他進星象館）就會自動套用整套框體、背景、章節名 */
function registerWing(g){
  if(!g.wing||!WINGS[g.wing])g.wing=WING_OF[g.id]||(g.cat==='act'?'sandbox':'observatory');
  if(!g.chap)g.chap=WINGS[g.wing].chap;
  if(!g.subtitle)g.subtitle=WINGS[g.wing].name+'・第 '+(GAMES.indexOf(g)+1)+' 號儀器';
  return g}
const RANKS=['見習調律者','星軌學徒','黃銅技師','煉金工匠','星象術士','發條大師','奇工坊主'];
const rankOf=lv=>RANKS[Math.min(RANKS.length-1,Math.floor((lv-1)/4))];
/* 分館分類：取代原本的益智／動作頁籤（排序仍照使用者自訂） */
CATS.length=0;CATS.push(['all','全部',g=>true],...WING_IDS.map(w=>[w,WINGS[w].short,g=>g.wing===w]));
if(tab!=='all'&&!WINGS[tab])tab='all';
/* 首頁：四大分館浮空島 */
document.getElementById('tabs').insertAdjacentHTML('beforebegin','<h3 class="wh">星軌天文台 <small>四大分館</small></h3><div class="wings" id="wings"></div>');
const home0=home;
home=function(){
  GAMES.forEach(registerWing);
  home0();
  const lv=+$('lvnum').textContent||1;$('sumdone').textContent=rankOf(lv)+'・'+$('sumdone').textContent;
  document.querySelector('.L .who h1').innerHTML='星軌奇工坊<small>益智合輯</small>';
  $('wings').innerHTML=WING_IDS.map(w=>{const W=WINGS[w],gs=GAMES.filter(g=>g.wing===w);let st=0,mx=0;gs.forEach(g=>{if(g.endless)return;st+=prog(g).stars;mx+=TOTAL*3});
    return`<button class="wg${tab===w?' on':''}" data-w="${w}" style="--w1:${W.c1};--w2:${W.c2};--wg:${W.gl}"><span class="isl"><svg viewBox="0 0 76 76" aria-hidden="true">${W.em}</svg></span><b>${W.name}</b><small>${gs.length} 座儀器・★ ${st}</small><i style="--p:${mx?Math.round(st/mx*100):0}%"></i></button>`}).join('');
  [...$('car').querySelectorAll('.tag')].forEach(t=>{if(t.textContent==='今日推薦')t.textContent='今日星象儀'});
  if(tab==='all')[...$('cards').querySelectorAll('h3')].forEach((h,k)=>{const w=WING_IDS[k];if(!w)return;h.className='wsh';h.style.setProperty('--w1',WINGS[w].c1);h.firstChild.textContent=WINGS[w].name+' '});
};
$('wings').addEventListener('click',e=>{const b=e.target.closest('.wg');if(!b)return;tab=tab===b.dataset.w?'all':b.dataset.w;beep(620,.08);home();$('tabs').scrollIntoView({behavior:'smooth',block:'start'})});

/* 進入遊戲：掛上分館與章節（章節換膚） */
const WAMB={
  observatory:`<svg class="wd" viewBox="0 0 400 400"><g fill="none" stroke="#9cc8ff" stroke-opacity=".35"><circle cx="200" cy="200" r="180" stroke-width="1.5"/><circle cx="200" cy="200" r="150" stroke-dasharray="2 8" stroke-width="3"/><circle cx="200" cy="200" r="110" stroke-width="1"/>${Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2;return`<path d="M${200+Math.cos(a)*172} ${200+Math.sin(a)*172}L${200+Math.cos(a)*186} ${200+Math.sin(a)*186}"/>`}).join('')}<path d="M200 20V380M20 200H380" stroke-dasharray="4 10"/><path d="M80 120L150 90L210 130L290 100L330 160" stroke="#fff" stroke-opacity=".5"/></g><g fill="#fff">${[[80,120],[150,90],[210,130],[290,100],[330,160]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5"/>`).join('')}</g></svg>`,
  alchemy:`<svg class="wd" viewBox="0 0 400 400"><g fill="none" stroke="#7dffcf" stroke-opacity=".32" stroke-width="2"><circle cx="200" cy="200" r="170"/><path d="M200 40L338 280H62Z"/><path d="M200 360L62 120H338Z"/><circle cx="200" cy="200" r="70"/><circle cx="200" cy="200" r="120" stroke-dasharray="6 6"/></g></svg>`,
  clockwork:`<svg class="wd" viewBox="0 0 400 400"><g fill="none" stroke="#ffd27a" stroke-opacity=".28" stroke-width="10" stroke-dasharray="14 10"><circle cx="120" cy="140" r="80"/><circle cx="290" cy="260" r="110"/></g><g fill="none" stroke="#ffd27a" stroke-opacity=".22" stroke-width="3"><circle cx="120" cy="140" r="30"/><circle cx="290" cy="260" r="40"/><path d="M0 360H400M0 372H400"/></g></svg>`,
  sandbox:`<svg class="wd" viewBox="0 0 400 400"><g fill="none" stroke="#ffa8e0" stroke-opacity=".28" stroke-width="2"><path d="M20 340L120 250L200 300L300 210L380 260"/><path d="M60 60h80v50H60zM260 50h90v60h-90z" stroke-dasharray="5 5"/><circle cx="200" cy="170" r="60" stroke-dasharray="3 7"/></g><path d="M200 120v-40l26 9-26 9" fill="#ffa8e044"/></svg>`
};
$('amb').insertAdjacentHTML('afterbegin','<b class="wbk"></b><b class="wdk"></b>');
const play0=play;
play=function(g,n){registerWing(g);const P=$('play'),ch=g.endless?0:Math.floor(n/10);
  P.dataset.w=g.wing;P.dataset.ch=ch%6;
  if(P._w!==g.wing){P._w=g.wing;P.querySelector('.wdk').innerHTML=WAMB[g.wing]}
  play0(g,n);
  const tw=g.twists&&!g.endless&&g.twists.filter(t=>t.ch<=ch).pop();
  if(tw&&tw.ch===ch&&n%10===0)setTimeout(()=>{if(curG===g&&curN===n&&$('play').classList.contains('on'))JOY.note(tw.title,tw.desc,WINGS[g.wing].gl,'本章新機關')},1300);
};
/* 選關卡：章節橫幅顯示本章新機關 */
const levels0=levels;
levels=function(g){registerWing(g);$('levels').dataset.w=g.wing;levels0(g);
  if(g.twists&&!g.lobby)[...$('lv').querySelectorAll('section.chap')].forEach(s=>{const ch=+s.dataset.ch,t=g.twists.filter(t=>t.ch===ch).pop();if(t)s.querySelector('h3').insertAdjacentHTML('afterend',`<p class="twb"><b>新機關</b>${t.title}：${t.desc}</p>`)});
  const h=$('lvttl');h.innerHTML=`${g.name}<small>${g.subtitle}</small>`};

/* --- 色盲友善：顏色＋星座符號雙重編碼 --- */
const GLYPH=['<circle r="4.2" fill="none" stroke-width="2.6"/><path d="M0-8.5V-6.5M0 6.5V8.5M-8.5 0H-6.5M6.5 0H8.5M-6 -6l1.4 1.4M4.6 4.6L6 6M-6 6l1.4-1.4M4.6-4.6L6-6" stroke-width="2.2"/>', // 太陽
  '<path d="M3-7.5a7.5 7.5 0 100 15 6 6 0 010-15z" stroke-width="2.4" stroke-linejoin="round"/>', // 月亮
  '<path d="M0-8l2.4 5 5.4.6-4 3.7 1.1 5.4L0 4l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" stroke-width="2" stroke-linejoin="round"/>', // 星
  '<path d="M0-7.5L7.5 6H-7.5Z" stroke-width="2.4" stroke-linejoin="round" fill="none"/>', // 三角
  '<path d="M-8-1.5q2-3 4 0t4 0 4 0 4 0M-8 4q2-3 4 0t4 0 4 0 4 0" stroke-width="2.2" fill="none" stroke-linecap="round"/>', // 波紋
  '<path d="M0-8L7 0 0 8-7 0Z" stroke-width="2.4" stroke-linejoin="round" fill="none"/>', // 菱形
  '<circle r="6.5" fill="none" stroke-width="2.4"/><circle r="2" stroke-width="0"/>', // 星環
  '<path d="M-6-6L6 6M6-6L-6 6" stroke-width="2.8" stroke-linecap="round"/>', // 十字
  '<path d="M-7 7V-1L0-7 7-1V7Z" stroke-width="2.4" stroke-linejoin="round" fill="none"/>', // 房屋
  '<path d="M2-8L-4 1H1L-2 8 5-2H0Z" stroke-width="1.8" stroke-linejoin="round"/>', // 閃電
  '<path d="M0 7C-9 0-6-8 0-3 6-8 9 0 0 7Z" stroke-width="2.2" stroke-linejoin="round" fill="none"/>', // 心
  '<rect x="-6" y="-6" width="12" height="12" rx="2" stroke-width="2.4" fill="none"/>' // 方
];
const GLYC={};COLORS.forEach((c,i)=>GLYC[c.toLowerCase()]=i);
const glyIdx=c=>{c=(c||'').toLowerCase();if(c.startsWith('rgb')){const m=c.match(/\d+/g);if(m)c='#'+m.slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join('')}
  if(GLYC[c]!==undefined)return GLYC[c];let h=0;for(const ch of c)h=(h*31+ch.charCodeAt(0))%997;return h%GLYPH.length};
const glySvg=(c,s)=>`<g class="gly" transform="scale(${s||1})" fill="#0b0f1ecc" stroke="#0b0f1ecc">${GLYPH[glyIdx(c)]}</g>`;
window.glyphFor=glyIdx;window.glySvg=glySvg;
/* 畫布用：在 (x,y) 畫出顏色對應的符號 */
D.glyph=(c,x,y,col,sz)=>{const i=glyIdx(col);c.save();c.translate(x,y);const k=(sz||10)/9;c.scale(k,k);c.strokeStyle='#0b0f1ecc';c.fillStyle='#0b0f1ecc';c.lineWidth=2.4;c.lineCap='round';c.lineJoin='round';
  const P=s=>new Path2D(s);
  const sh=[()=>{c.beginPath();c.arc(0,0,4.2,0,7);c.stroke();c.stroke(P('M0-8.5V-6.5M0 6.5V8.5M-8.5 0H-6.5M6.5 0H8.5M-6 -6l1.4 1.4M4.6 4.6L6 6M-6 6l1.4-1.4M4.6-4.6L6-6'))},
    ()=>c.fill(P('M3-7.5a7.5 7.5 0 100 15 6 6 0 010-15z')),
    ()=>c.fill(P('M0-8l2.4 5 5.4.6-4 3.7 1.1 5.4L0 4l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z')),
    ()=>c.stroke(P('M0-7.5L7.5 6H-7.5Z')),()=>c.stroke(P('M-8-1.5q2-3 4 0t4 0 4 0 4 0M-8 4q2-3 4 0t4 0 4 0 4 0')),()=>c.stroke(P('M0-8L7 0 0 8-7 0Z')),
    ()=>{c.beginPath();c.arc(0,0,6.5,0,7);c.stroke();c.beginPath();c.arc(0,0,2,0,7);c.fill()},()=>c.stroke(P('M-6-6L6 6M6-6L-6 6')),()=>c.stroke(P('M-7 7V-1L0-7 7-1V7Z')),
    ()=>c.fill(P('M2-8L-4 1H1L-2 8 5-2H0Z')),()=>c.stroke(P('M0 7C-9 0-6-8 0-3 6-8 9 0 0 7Z')),()=>c.strokeRect(-6,-6,12,12)];
  sh[i]();c.restore()};
const addGly=(el,col,x,y,s)=>{if(!col||col==='none')return;const k=glyIdx(col)+'|'+x+'|'+y+'|'+s;let g=el.querySelector(':scope>.glyw');if(g&&g.dataset.k===k)return;if(g)g.remove();
  g=document.createElementNS(NS,'g');g.setAttribute('class','glyw');g.dataset.k=k;g.setAttribute('transform',`translate(${x} ${y})`);g.style.pointerEvents='none';g.innerHTML=glySvg(col,s);el.appendChild(g)};
const GLYDEC={
  water(st){st.querySelectorAll('.tube i').forEach(i=>{const c=i.style.background||i.style.backgroundColor;let s=i.querySelector('.gl');if(!c){if(s)s.remove();return}
    const k=String(glyIdx(c));if(s&&s.dataset.k===k)return;if(!s){s=document.createElement('span');s.className='gl';i.appendChild(s)}s.dataset.k=k;s.innerHTML=`<svg viewBox="-10 -10 20 20">${glySvg(c)}</svg>`})},
  bus(st){st.querySelectorAll('svg g[transform*="scale"]:not(.gly)').forEach(g=>{const b=g.querySelector(':scope>path');if(!b)return;addGly(g,b.getAttribute('fill'),0,12,.85)})},
};
for(const id in GLYDEC){const f0=DEC[id],f1=GLYDEC[id];DEC[id]=st=>{if(f0)f0(st);f1(st)}}
/* ---------- 益智類：格子與棋子補細節（上緣亮邊、下緣陰影、角落反光、描邊） ---------- */
(()=>{const NS='http://www.w3.org/2000/svg';
const hx=v=>v&&/^#[0-9a-fA-F]{6}$/.test(v);
const lum=v=>{const n=parseInt(v.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
function cellFx(st){const sv=st.querySelector('svg');if(!sv)return;const vb=(sv.getAttribute('viewBox')||'0 0 1000 1000').split(/[ ,]+/).map(Number),VW=vb[2]||1000;
  sv.querySelectorAll('rect').forEach(r=>{if(r.dataset.v59||r.closest('defs,clipPath,mask,pattern,.v59'))return;let f=r.getAttribute('fill');const w=+r.getAttribute('width'),h=+r.getAttribute('height');
    if(!hx(f)){const cf=getComputedStyle(r).fill,m=cf&&cf.match(/rgb\((\d+),\s*(\d+),\s*(\d+)/);f=m?'#'+[m[1],m[2],m[3]].map(v=>(+v).toString(16).padStart(2,'0')).join(''):(cf&&cf.startsWith('url')?'#808080':null)}
    if(!hx(f)||!(w>=26&&h>=26)||w>VW*.6||+(r.getAttribute('opacity')||1)<.6)return;r.dataset.v59=1;
    let n=r.nextSibling;if(!(n&&n.classList&&n.classList.contains('v59'))){n=document.createElementNS(NS,'g');n.setAttribute('class','v59');n.style.pointerEvents='none';r.parentNode.insertBefore(n,r.nextSibling)}
    const x=+r.getAttribute('x')||0,y=+r.getAttribute('y')||0,rx=Math.min(+r.getAttribute('rx')||0,w/2),dark=lum(f)<.35,tf=r.getAttribute('transform')||'';
    n.setAttribute('transform',tf);
    n.innerHTML=`<rect x="${x+2}" y="${y+2}" width="${w-4}" height="${Math.min(h*.34,h-4)}" rx="${Math.max(0,rx-2)}" fill="#fff" opacity="${dark?.07:.2}"/>`+
      `<rect x="${x+rx*.6+2}" y="${y+h-Math.max(3,h*.08)-1}" width="${Math.max(0,w-rx*1.2-4)}" height="${Math.max(3,h*.08)}" rx="2" fill="#000" opacity=".18"/>`+
      `<circle cx="${x+Math.max(6,rx*.9)}" cy="${y+Math.max(6,rx*.9)}" r="${Math.max(1.5,Math.min(w,h)*.045)}" fill="#fff" opacity="${dark?.25:.55}"/>`+
      `<rect x="${x+.75}" y="${y+.75}" width="${w-1.5}" height="${h-1.5}" rx="${rx}" fill="none" stroke="#181022" stroke-opacity="${dark?.5:.35}" stroke-width="1.5"/>`});
  /* 位置變了要跟著重算 */
  sv.querySelectorAll('rect[data-v59]').forEach(r=>{const k=[r.getAttribute('x'),r.getAttribute('y'),r.getAttribute('width'),r.getAttribute('height'),r.getAttribute('fill'),r.getAttribute('transform')].join();if(r.dataset.k&&r.dataset.k!==k){delete r.dataset.v59}r.dataset.k=k})}
const PZ='light,water,knot,match,merge,park,stroke,sudoku,pipe,box,mine,link,tiles,bus,hexa,blocks'.split(',');
const EXTRA={
  mine(st){st.querySelectorAll('svg rect[data-v59]').forEach(r=>{const n=r.nextSibling;if(!n||n.dataset.g)return;const f=r.getAttribute('fill')||'';const x=+r.getAttribute('x'),y=+r.getAttribute('y'),w=+r.getAttribute('width');
    const s=(x*7+y*13)%5;if(f==='#33507a'){n.dataset.g=1;let h='';for(let i=0;i<4;i++){const gx=x+w*(.2+i*.2),gy=y+w*.3;h+=`<path d="M${gx} ${gy}l-2 -8M${gx} ${gy}l2.5 -7M${gx} ${gy}l.3 -9" stroke="#bff07a" stroke-width="2" stroke-linecap="round" opacity=".85"/>`}h+=`<circle cx="${x+w*(.3+s*.1)}" cy="${y+w*.68}" r="2.4" fill="#3a2a1a" opacity=".5"/><circle cx="${x+w*(.62-s*.05)}" cy="${y+w*.8}" r="1.8" fill="#3a2a1a" opacity=".45"/>`;if(s<2)h+=`<g transform="translate(${x+w*.72} ${y+w*.7})"><circle r="2.2" fill="#ffd166"/><circle cx="3" r="1.6" fill="#fff"/><circle cx="-3" r="1.6" fill="#fff"/><circle cy="-3" r="1.6" fill="#fff"/><circle cy="3" r="1.6" fill="#fff"/></g>`;n.insertAdjacentHTML('beforeend',h)}})},
};
for(const id of PZ){const f0=DEC[id];DEC[id]=st=>{if(f0)f0(st);cellFx(st);if(EXTRA[id])EXTRA[id](st)}}
})();


/* --- 結算：星軌音樂盒 --- */
$('os').insertAdjacentHTML('beforebegin',`<div class="mbx" aria-hidden="true"><svg viewBox="0 0 160 96"><defs><linearGradient id="mbB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe09a"/><stop offset=".5" stop-color="#d9962a"/><stop offset="1" stop-color="#7a4a0e"/></linearGradient><linearGradient id="mbL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3aa8"/><stop offset="1" stop-color="#1e1458"/></linearGradient></defs>
<g class="lid"><path d="M28 40L40 6H120L132 40Z" fill="url(#mbL)" stroke="#ffd98a" stroke-width="3" stroke-linejoin="round"/><path d="M66 22l4-8 4 8 8 1-6 5 2 8-8-4-8 4 2-8-6-5z" fill="#ffd98a"/></g>
<rect x="24" y="40" width="112" height="46" rx="8" fill="url(#mbB)" stroke="#5a3408" stroke-width="3"/><rect x="34" y="48" width="92" height="22" rx="5" fill="#2a1806"/>
<g class="cyl"><rect x="40" y="52" width="80" height="14" rx="7" fill="#ffe8b0"/>${Array.from({length:14},(_,i)=>`<circle cx="${44+i*5.6}" cy="${54+((i*7)%10)}" r="1.4" fill="#7a4a0e"/>`).join('')}</g>
<g fill="#ffd98a"><circle cx="30" cy="80" r="3"/><circle cx="130" cy="80" r="3"/></g><path d="M136 58h10a4 4 0 010 8h-4" stroke="#ffd98a" stroke-width="4" fill="none" stroke-linecap="round" class="key"/></svg><i>♪</i><i>♫</i><i>♪</i><i>✦</i></div>`);
$('op').insertAdjacentHTML('afterend','<p id="orank" class="orank"></p>');
const winSync0=ui.win;ui.win=function(s,text){winSync0.call(ui,s,text);setTimeout(()=>{try{autoSync()}catch(e){}},1500)};// 過關時自動雲端備份
const win0=ui.win;
ui.win=function(s,text){win0.call(ui,s,text);
  setTimeout(()=>{const v=window.META&&META.lvl?META.lvl():{L:1,cur:0,need:1,rank:''};
    const W=WINGS[curG.wing]||WINGS.observatory;
    $('orank').innerHTML=`<b>${v.rank}</b>・Lv ${v.L}・再 ${v.need-v.cur} 經驗升級<br><small>${W.name}・${curG.chap&&!curG.endless?chName(curG,Math.floor(curN/10)):''}</small>`;
    $('ocard').dataset.w=curG.wing;
    // 音樂盒旋律
    const mel=[784,988,1175,1568,1319,1175,1568];mel.forEach((f,k)=>beep(f,.22,'sine',.035,.75+k*.14));
  },460)};
const lose0=ui.lose;ui.lose=function(t,x){$('orank').innerHTML='';lose0.call(ui,t,x)};

/* --- v18 第3階段：益智類每章新機關（章節橫幅與說明） --- */
document.head.insertAdjacentHTML('beforeend',`<style id="v18p3">/* v18 第3階段：每章新機關 */
.grid8 i.ice::after{content:"";position:absolute;inset:0;border-radius:9px;background:linear-gradient(135deg,#e0f6ffcc,#7dd3fc88 50%,#e0f6ffaa);box-shadow:inset 0 0 0 2px #fff;pointer-events:none}
.grid8 i.ice1::after{opacity:.55}
.grid8 i.ice::before{content:"🎁"!important;position:absolute;inset:0!important;display:grid;place-items:center;font-size:15px;border:0!important;z-index:2}
.tray>div{position:relative}
.tray .rot{position:absolute;right:2px;top:-4px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:14px;font-weight:900;color:#3a2000;background:linear-gradient(180deg,#ffe58f,#d9962a);box-shadow:0 2px 0 #7a4a0e;pointer-events:none}
.tube.cork::after{content:"";position:absolute;left:8px;right:8px;top:-14px;height:20px;border-radius:6px 6px 3px 3px;background:repeating-linear-gradient(90deg,#b07a42 0 4px,#9a6634 4px 8px);box-shadow:0 2px 0 #5a3410,inset 0 2px 0 #e0b07a}
.tube.cork{opacity:.75}
.tube i.hid{background:repeating-linear-gradient(135deg,#4a4f6a 0 6px,#3a3e56 6px 12px)!important}
.tube i.hid::after{content:"?";position:absolute;inset:0;display:grid;place-items:center;font-weight:900;color:#fff;font-size:17px;text-shadow:0 1px 2px #000}
#play[data-g=knot] .ed.pb:not(.x){stroke:#5aa8ff}
#play[data-g=knot] .ed.pg:not(.x){stroke:#f2c14e}
#play[data-g=knot] .nd.pin{fill:#a855f7;stroke:#f3e8ff;filter:drop-shadow(0 0 12px #a855f7)}
.g48 i.rune{box-shadow:inset 0 0 0 3px #ffd166,0 0 14px #ffd166!important}
.g48 i.rune:empty::after{content:"×2";position:absolute;inset:0;display:grid;place-items:center;color:#ffd166;font-weight:900;font-size:.8em;text-shadow:0 0 8px #ffd166;animation:tw 1.6s ease-in-out infinite}
#play[data-g=park] .cars>g.ghost{opacity:.62}
#play[data-g=park] .cars>g.ghost>rect{stroke-dasharray:10 6}
#play[data-g=park] .cars>g.gold>rect{filter:drop-shadow(0 0 8px #f5c542)}
#play[data-g=park] .ggate{filter:drop-shadow(0 0 6px #f5c542)}
.arw{fill:#ffd98a;stroke:#5a3408;stroke-width:4;stroke-linejoin:round;pointer-events:none;opacity:.92}
.ptl{pointer-events:none}.ptl circle{fill:none;stroke:#38bdf8;stroke-width:5}.ptl circle:nth-child(2){stroke:#a855f7;stroke-dasharray:8 6}.ptl circle:nth-child(3){fill:#38bdf8;stroke:none;opacity:.7}
.ptl{animation:spin 4s linear infinite;transform-box:fill-box;transform-origin:center}
.prism path:first-child{fill:#c7f9ff;stroke:#38bdf8;stroke-width:5;stroke-linejoin:round;opacity:.9}.prism .pd{stroke:#38bdf8;stroke-width:6;stroke-dasharray:6 6;fill:none}
.prl{fill:#fff;stroke:#8a6a2a;stroke-width:3;pointer-events:none}
.cage{fill:none;stroke:#a855f7;stroke-width:3;stroke-dasharray:7 6;pointer-events:none}
.cgs{font-size:22px;font-weight:900;fill:#a855f7;pointer-events:none}
#play[data-g=pipe] .pp.wet2 rect.pq,#play[data-g=pipe] .pp.wet2 circle.pq{fill:#b9a5ff}
.turb{pointer-events:none}.turb.on path{stroke:#7dffcf}.turb.on{filter:drop-shadow(0 0 6px #7dffcf)}
.mag{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);min-height:36px;padding:0 16px;border-radius:999px;font-size:14px;font-weight:800;color:#3a2000;background:linear-gradient(180deg,#ffe58f,#d9962a);box-shadow:0 3px 0 #7a4a0e;z-index:3}
.mag.on{background:linear-gradient(180deg,#bff3ff,#38bdf8);box-shadow:0 0 0 3px #fff,0 0 16px #38bdf8}
.mag:disabled{opacity:.45}
.pad2{pointer-events:none}.pad2 circle{fill:#38bdf833;stroke:#38bdf8;stroke-width:5}.pad2 circle+circle{fill:none;stroke-dasharray:6 6}
#play[data-g=mine] g.cry rect{fill:#16406a!important;stroke:#38bdf8;stroke-width:3}
.brg rect{fill:#8a6a3a;stroke:#ffd98a;stroke-width:3;opacity:.85}.brg path{stroke:#5a3a12;stroke-width:4}.brg{pointer-events:none}
.rly{pointer-events:none;opacity:.95}.rly.on{fill:#ffd98a;filter:drop-shadow(0 0 6px #ffd98a)}
#play[data-g=tiles] .tl.lk rect:first-child{fill:#ffd98a!important;stroke:#b8761e;stroke-width:4}
.frn.off{opacity:.35}
</style>`);
blocks.twists=[{ch:1,title:'旋轉羅盤',desc:'點一下下方的形狀就能轉 90 度，不怕卡死'},{ch:3,title:'冰封寶箱格',desc:'冰格要被消除兩次才會打開，打開多送 2 行'},{ch:4,title:'連鎖超新星',desc:'連續 3 回合有消除，送一個十字星爆方塊'}];
water.twists=[{ch:1,title:'神秘藥層',desc:'下層的藥水先用問號蓋住，露到最上面才看得到顏色'},{ch:2,title:'軟木塞備用管',desc:'多一根封住的空試管，完成任何一管瓶塞就彈開'}];
knot.twists=[{ch:1,title:'引力行星',desc:'紫色行星釘在原地不能拖，但它已經在正確位置，可以當參考'},{ch:3,title:'雙層相位線',desc:'線分成藍、金兩層，只有同色的線交叉才算'}];
match3.twists=[{ch:1,title:'星座圖騰',desc:'消出 L、T 或十字形，召喚流星多炸 6 顆寶石'},{ch:3,title:'暗影史萊姆',desc:'史萊姆不能消，在牠旁邊消除就淨化，噴出彩虹石清掉十字'}];
merge.twists=[{ch:1,title:'×2 符文格',desc:'發光的符文格會讓停在上面的數字直接翻倍'},{ch:3,title:'微型黑洞',desc:'每走 8 步充能一次，點任何一個數字把它吸掉'}];
parking.twists=[{ch:1,title:'金補給艇',desc:'把金色飛艇開到右邊的金色星門，它會飛走讓出空間，還有驚喜'},{ch:3,title:'幽靈飛艇',desc:'淡藍色的幽靈飛艇可以直接穿過別的車'}];
stroke.twists=[{ch:1,title:'單向風向標',desc:'箭頭格只能順著箭頭的方向走過去'},{ch:3,title:'蟲洞跳躍格',desc:'走進藍色傳送陣會立刻跳到另一個傳送陣，接著往下畫'}];
sudoku.twists=[{ch:1,title:'鍊金珍珠',desc:'兩格中間有白珍珠，代表這兩格的數字剛好差 1'},{ch:3,title:'殺手求和框',desc:'虛線框住的格子，加起來等於左上角的小數字'}];
pipes.twists=[{ch:1,title:'水車渦輪',desc:'水流到渦輪格時，渦輪會轉起來，自動修好旁邊的管子'},{ch:3,title:'雙源匯流',desc:'多了紫色月光泉，太陽泉和月光泉要各自接成一片，不能混流'}];
sokoban.twists=[{ch:1,title:'磁力手套',desc:'按下方的磁力手套，再點緊貼你的箱子，就能把它往回拉一格'},{ch:3,title:'星門傳送陣',desc:'站在一個藍色傳送陣上，點另一個傳送陣就能瞬間移動'}];
mines.twists=[{ch:1,title:'星光護盾',desc:'開局自帶一層護盾，誤踩一次地雷只會碎盾並自動插旗'},{ch:3,title:'藍水晶礦脈',desc:'挖到藍水晶會自動掃描周圍一圈，安全的挖開、地雷插旗'}];
numlink.twists=[{ch:1,title:'中繼星站',desc:'白色星星外框是什麼顏色，那個顏色的線就一定要經過它'},{ch:3,title:'立體天橋',desc:'天橋格可以讓兩條線一橫一直交叉通過（線在天橋上要直直走）'}];
tiles.twists=[{ch:1,title:'星砂連線',desc:'橫排出現像 4-5-6 這樣連續的三個數字就收集星砂，集滿 3 顆自動歸位 3 步'},{ch:3,title:'星座鎖列',desc:'從最上排開始排好的列會變金色鎖住，不怕不小心弄亂'}];
busjam.twists=[{ch:1,title:'神秘斗篷客',desc:'還走不到的乘客披著灰斗篷，前面讓出路才揭曉顏色'},{ch:3,title:'星靈快車',desc:'連續 4 位乘客直接上車，候車位多一格（每關最多 2 次）'}];
screws.twists=[{ch:1,title:'磁力擴充槽',desc:'連續 5 顆螺絲直接裝箱，暫存格多一格（每關最多 2 次）'},{ch:3,title:'萬用熔爐',desc:'暫存格滿的時候，熔爐會把螺絲直接熔掉救急（共 3 次）'}];
hexsort.twists=[{ch:1,title:'彩虹萬用晶片',desc:'偶爾出現彩虹晶片，放下去會變成旁邊最多的那個顏色'},{ch:3,title:'冰封晶座',desc:'盤面有結冰的格子，在它旁邊消除一次就會解凍'}];
light.twists=[{ch:1,title:'傳送蟲洞',desc:'光射進一個蟲洞，會從另一個蟲洞用同樣方向射出來'},{ch:3,title:'分光稜鏡',desc:'光經過稜鏡會多分出一道側光，去照亮另一顆寶石'}];

crowd.twists=[{ch:2,title:'翻轉門・護盾門・加速墊',desc:'翻轉門每 2.5 秒在 ×2 和 -3 之間翻面；藍色護盾門讓小兵多 1 點血；踩過藍色加速墊跑更快。敵方多了盾兵和會補血的祭司'},{ch:3,title:'巨人門・寶箱鎖門・彈跳柱',desc:'巨人門把小兵變成小巨人；寶箱鎖門要灌滿指定人數才爆開送一大群人；橘色彈跳柱會把小兵彈歪。敵方多了快腿和左右閃的騎兵'},{ch:4,title:'火焰門・減半門・旋轉刀片・砲塔',desc:'火焰門讓小兵著火；紅色 ÷2 門會砍掉一半人；旋轉刀片碰到就沒了；敵方基地有砲塔會轟你的人群。新敵人：自爆兵、分裂史萊姆、投石手'},{ch:5,title:'移動牆・空降兵・三座基地',desc:'紫色牆會左右移動；空降兵會在紅圈處降落偷襲；攻城戰要連破三座基地'}];
hole.twists=[{ch:2,title:'長腳寶箱怪',desc:'會逃跑的寶箱怪，追上吞掉 +10 秒、黑洞變大'}];
blast.twists=[{ch:2,title:'隕石掉寶',desc:'打爆大隕石會掉道具：綠色三向散射、藍色時間凍結'}];
survivor.twists=[{ch:2,title:'星辰磁石祭壇',desc:'碰到藍色祭壇，全地圖的經驗寶石一口氣吸過來'}];
gears.twists=[{ch:1,title:'冰霜齒輪',desc:'商店開始賣冰霜齒輪：打中的敵人會變慢；新敵人快腿、坦克陸續出現'},{ch:2,title:'過載超頻',desc:'戰鬥中點馬達，5 秒內全部齒輪轉速 ×2，之後要冷卻；盾兵出現，砲台比弓箭有效'},{ch:3,title:'雷電齒輪',desc:'商店開始賣雷電齒輪：碰兩次齒放一道雷，連鎖打 3 隻'}];
plane.twists=[{ch:2,title:'上升氣流柱',desc:'飛進綠色螺旋氣流會被免費往上抬'}];
slide.twists=[{ch:1,title:'扭轉水道',desc:'彩色扭轉段的滑道會左右翻轉傾斜，水流會把你往低的那邊推，要一直修正'},{ch:1,title:'強弱對手',desc:'強敵比較重、會抄捷徑；加速中從側面撞才擠得動他'},{ch:2,title:'飛躍跳台',desc:'衝上黃色跳台會飛起來，空中可以拖動，順勢落到下面那圈滑道'},{ch:3,title:'斷橋',desc:'滑道中間斷開一截，速度夠快才飛得過去，太慢就會掉下去'}];
archery.twists=[{ch:2,title:'移動靶標',desc:'治療蘋果會在空中飄來飄去，射中回 1 血'}];
conveyor.twists=[{ch:2,title:'萬用星卡',desc:'金色星卡送出去一定能直接裝進目前的箱子'}];
kings.twists=[{ch:2,title:'部位破壞',desc:'沒被打中的情況下連續打 8 下，打碎星角讓巨獸暈眩 3 秒'}];

/* v21 補上企劃的其他規則 */
const _tw=(g,a)=>{g.twists=(g.twists||[]).concat(a).sort((x,y)=>x.ch-y.ch)};
hole.twists=[{ch:1,title:'城市大亂鬥',desc:'電腦黑洞一起搶食，比對手大 1.2 倍就能吞掉它'},{ch:2,title:'第四個對手＋魔法塔',desc:'多一個電腦黑洞；吞掉魔法塔 6 秒磁力'},{ch:3,title:'長腳寶箱怪',desc:'會逃跑的寶箱怪，追上吞掉體型暴增'},{ch:4,title:'摩天大樓區',desc:'更多摩天大樓，太大吞不下的會先搖晃、再崩塌成碎塊'}];
_tw(draft,[{ch:2,title:'站位換位',desc:'開戰前點兩張卡就能互換前後排'},{ch:3,title:'神器附魔',desc:'選完四人後再三選一神器：吸血劍、守護盾、疾風弓'},{ch:1,title:'職業羈絆',desc:'湊兩個同職業觸發羈絆：雙法流星雨、雙盾荊棘反傷、雙弓齊射'}]);
_tw(plane,[{ch:2,title:'星環連擊',desc:'連續穿過 3 個星環觸發超音速衝刺'},{ch:3,title:'雷雨雲',desc:'灰色雷雨雲會把你往下壓、掉速，繞過去'}]);
_tw(paint,[{ch:2,title:'巨型染缸',desc:'6 能量派出大染缸，走到中線爆開塗滿一大片'},{ch:3,title:'中立圖騰',desc:'先把中央圖騰四周塗成自己顏色，圖騰會往敵陣噴一整條'},{ch:4,title:'冰封領域',desc:'佔領上方角落，那一區凍結 10 秒，敵人塗不掉'}]);
_tw(archery,[{ch:2,title:'元素箭',desc:'有時拿到分裂箭（一次三支）、火焰箭（傷害加倍）或磁力箭（自動追頭）'}]);
_tw(kings,[{ch:2,title:'完美閃避',desc:'怪物出手前最後一刻閃開，額外充能'},{ch:4,title:'舉盾彈反',desc:'怪物蓄力時往上滑，擋下攻擊還反彈傷害'}]);
_tw(survivor,[{ch:2,title:'武器進化',desc:'武器升到 5 級、又有對應被動，開精英或頭目寶箱就會進化'}]);
_tw(blast,[{ch:2,title:'金屬護甲球＋閃現',desc:'有些隕石包著鐵甲要先破甲；連點兩下可以閃現衝刺、短暫無敵'}]);
_tw(bag,[{ch:1,title:'熔鑄配方',desc:'把配方裡的兩件道具疊在一起，熔成新道具（商店卡片發光＝可熔鑄）'},{ch:2,title:'背包擴充',desc:'花金幣擴充背包，最大 7×5 格，放得下更多流派'},{ch:3,title:'流派共鳴',desc:'兩系道具各 3 件以上＝雙系流派，兩系武器效果互相共鳴'}]);
_tw(bounce,[{ch:2,title:'鐵甲磚',desc:'灰色鐵甲磚血量多一半，重的球（鋼珠、保齡球、行星）比較好打'},{ch:3,title:'傳送門',desc:'球掉進藍色門會從橘色門加速飛出'},{ch:4,title:'再生磚',desc:'綠框磚每回合回 1 點血，要一口氣打掉'}]);
_tw(conveyor,[{ch:2,title:'連鎖閃電',desc:'連續 3 張卡直接進箱，下一個箱子只要 2 張就滿'}]);
_tw(hexdef,[{ch:2,title:'三系砲塔',desc:'點 3 級以上的塔切換形態：雷射、寒冰減速、迫擊範圍'},{ch:1,title:'拖曳換位',desc:'把塔拖到不同等級的塔上，兩座互換位置'}]);
_tw(ballx,[{ch:2,title:'場地機關',desc:'踩回復泉慢慢補血；撞到彈簧牆放出全螢幕斬擊'}]);
_tw(lord,[{ch:2,title:'兵種轉化門',desc:'聖殿門讓士兵變強 1.5 倍；弓箭門先射掉下一隊一半敵人'},{ch:3,title:'攻城投石車',desc:'攻城戰開打前，投石車先砸掉一部分守軍'}]);
_tw(mmk,[{ch:2,title:'跨種族融合',desc:'同階的火焰小鬼和酸液史萊姆拖在一起，變成熔岩毒龍'},{ch:3,title:'隕石陣',desc:'城牆上的隕石陣每 8 秒砸最前面的敵人'}]);
_tw(drip,[{ch:1,title:'城牆反射鏡',desc:'新技能卡：彈珠落到底會再彈上去，再翻倍一次'}]);
_tw(merge,[{ch:2,title:'暗物質黑石',desc:'在黑石旁邊合併兩次就能把它打碎'}]);
_tw(knot,[{ch:3,title:'彈性橡皮筋',desc:'虛線是橡皮筋，拉太長會變紅，算沒解開'}]);
_tw(sudoku,[{ch:2,title:'透視鏡',desc:'驚喜禮物會直接揭開一整個九宮格'}]);
_tw(hexsort,[{ch:3,title:'連鎖震盪波',desc:'一次消 15 片以上，周圍每疊再震掉 2 片'}]);
