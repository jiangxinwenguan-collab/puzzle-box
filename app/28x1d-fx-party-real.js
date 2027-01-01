/* ===== 聚會遊戲的實拍道具：賓果木格與號碼球、金庫按鍵與螢幕、大炸彈、拍桌鈕、骰子、籌碼、棋子、畫框 =====
   圖在 scene/s-party.webp、s-pbig.webp（做法 tools/scene3d/sh_p.py）。開桌時才下載，備妥後 <html> 加上 pho，下面的樣式才生效；沒備妥就是 26t 各檔原本的樣式。 */
const PTREAL=()=>PHO.vars('pho',{pbc0:'pbc/0',pbc1:'pbc/1',pbc2:'pbc/2',pb0:['pbl','#4a5370'],pb1:['pbl','#e8303c'],pb2:['pbl','#ffa41c'],pb3:['pbl','#1fae54'],pb4:['pbl','#1f84ea'],pb5:['pbl','#9a42e0'],
  pvk0:'pvk/0',pvk1:'pvk/1',pdi1:'pdi/1',pdi2:'pdi/2',pdi3:'pdi/3',pdi4:'pdi/4',pdi5:'pdi/5',pdi6:'pdi/6',pch1:['pch','#e02838'],pch2:['pch','#1f6fe0'],pch3:['pch','#1a9a50'],pch4:['pch','#22262f'],
  pcx0:'pcx/0',pcx1:'pcx/1',pgo0:'pgo/0',pgo1:'pgo/1',pbo:'pbomb',psl0:'pslap/0',psl1:'pslap/1',pcu:'pcup',pfs:'pfr/steel',pfh:'pfr/white',
  ...Object.fromEntries(['#1d2233','#e0453a','#f0a020','#2f9e58','#2f74d8','#8a5a3a','#fffdf6'].map((c,i)=>['pcp'+i,['pcp',c]]))});
document.head.insertAdjacentHTML('beforeend',`<style>
/* 賓果：楓木格，喊到的蓋上紅章，連成線變金的 */
.pho .pty .b25{gap:2px}
.pho .pty .b25 button{border-radius:0;background:var(--pbc0) center/100% 100%;color:#4a2209;font-weight:900;font-size:25px;text-shadow:0 1px 0 #fff9;filter:drop-shadow(0 3px 2px #0009)}
.pho .pty .b25 .on{background-image:var(--pbc1);color:#fff6e4;text-shadow:0 -1px 1px #5a0008}
.pho .pty .b25 .ln{background-image:var(--pbc2);color:#4a2400;text-shadow:0 1px 0 #ffeaa8}
.pho .pty .b25 button.lt{outline:0;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 7px #ffd166);z-index:1}
.pho .pty .b25 .on.lt,.pho .pty .b25 .ln.lt{animation:prst .34s cubic-bezier(.3,1.5,.5,1) both}@keyframes prst{0%{scale:1.5;opacity:.2;rotate:-9deg}60%{scale:.93}}
.pho .pty .ltr i{width:46px;height:46px;background:var(--pb0) center/100% 100%;color:#1b2030;font-size:18px;filter:drop-shadow(0 3px 3px #0009)}
.pho .pty .ltr i.on{color:#1a1420;background-color:transparent;animation:prbl .5s cubic-bezier(.3,1.6,.5,1) both}@keyframes prbl{0%{translate:0 -26px;rotate:-160deg}}
.pho .pty .ltr i.on{background-image:var(--pb1)}.pho .pty .ltr i.on:nth-child(2){background-image:var(--pb2)}.pho .pty .ltr i.on:nth-child(3){background-image:var(--pb3)}.pho .pty .ltr i.on:nth-child(4){background-image:var(--pb4)}.pho .pty .ltr i.on:nth-child(5){background-image:var(--pb5)}
/* 說明小字：底下是照片，灰字會看不清 */
.pty .sp{color:#e2e7f5;text-shadow:0 1px 3px #000c}
/* 終極密碼：金庫面板，鋼鍵按下去會陷進去 */
.pho .pty.g-pnum .bgw{width:100%;padding:8px 6px;font:800 46px/1.15 ui-monospace,"SF Mono",Menlo,Consolas,monospace;letter-spacing:.02em;color:#8dffbe;text-shadow:0 0 14px #1fe07a,0 0 3px #1fe07a;border:15px solid transparent;border-image:var(--pfs) 34 stretch;background:repeating-linear-gradient(0deg,#0000 0 2px,#0004 2px 3px),radial-gradient(90% 120% at 50% 40%,#0c2a1c,#04100a) padding-box;border-radius:8px}
.pho .pty .rg{height:44px;border-radius:0;border:9px solid transparent;border-image:var(--pfs) 34 stretch;background:#05100b padding-box}
.pho .pty .rg i{background:linear-gradient(#8dffbe,#1fae62 45%,#0d6a3a);box-shadow:0 0 16px #1fe07a99}
.pho .pty .kp{gap:3px;grid-template-columns:repeat(5,minmax(0,68px));justify-content:center}
.pho .pty .kp button{min-height:0;aspect-ratio:1;border-radius:0;background:var(--pvk0) center/100% 100%;color:#14181f;font-size:24px;font-weight:900;text-shadow:0 1px 0 #fffb}
.pho .pty .kp button:active{background-image:var(--pvk1);color:#0a5a30;padding-top:3px}
.pho .pty .kp button:disabled{filter:brightness(.72)}
/* 炸彈 */
.pho .pty .bmb{width:min(250px,32vh);height:min(250px,32vh);background:var(--pbo) center/100% 100%;filter:drop-shadow(0 16px 12px #000a);overflow:visible}.pho .pty .bmb>*{display:none}
.pho .pty .bmw{position:relative;display:inline-block;line-height:0}.pho .pty .bmw::after{content:"";position:absolute;left:83%;top:16%;width:96px;height:96px;margin:-48px;border-radius:50%;background:radial-gradient(circle,#fff 0 7%,#ffe27a 15%,#ff8a1ecc 28%,#ff4a0055 46%,#0000 66%);mix-blend-mode:screen;animation:prfu .13s infinite alternate}@keyframes prfu{0%{scale:.72;rotate:0deg}100%{scale:1.12;rotate:24deg}}
/* 拍桌鈕 */
.pho .pty .slap{width:232px;height:232px;background:var(--psl0) center/100% 100%;box-shadow:none;filter:drop-shadow(0 14px 12px #000b);text-shadow:0 -2px 2px #6a0008,0 2px 6px #0006;font-size:38px}
.pho .pty .slap:active{translate:0;background-image:var(--psl1);box-shadow:none;padding-top:10px}
/* 骰子、骰盅、籌碼 */
.pho .pty .die{scale:1.1;filter:drop-shadow(0 5px 4px #0009)}.pho .pty .die.m{outline:0;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 9px #ffc43a)}
.pho .pty .fcs button.on{background:none}.pho .pty .fcs .on .die{outline:3px solid #ffd166;outline-offset:1px;border-radius:9px;filter:drop-shadow(0 0 8px #ffb020)}
.pho .pty .cup{width:150px;height:150px;border-radius:0;background:var(--pcu) center/100% 100%;box-shadow:none;filter:drop-shadow(0 10px 8px #000a)}
.pho .pty .pot::before{content:"";display:block;width:132px;height:56px;margin:0 auto -4px;background:${[[1,0,22],[1,0,16],[1,0,10],[2,37,24],[2,37,18],[3,74,22],[3,74,16],[3,74,10],[3,74,4],[4,18,30]].reverse().map(([k,x,y])=>`var(--pch${k}) ${x+10}px ${y-8}px/40px 40px no-repeat`).join(',')};filter:drop-shadow(0 4px 3px #0009)}
/* 你畫我猜：白板鋁框、筆蓋 */
.pho .pty .dcv{outline:0;box-shadow:0 10px 22px #000a}
.pho .pty .dw{position:relative}.pho .pty .dw::before{content:"";position:absolute;inset:-11px;border:16px solid transparent;border-image:var(--pfh) 30 stretch}
.pho .pty .pal button i{border-radius:0;box-shadow:none;background:center/100% 100%!important;filter:drop-shadow(0 3px 2px #0009)}${[0,1,2,3,4,5,6].map(i=>`.pho .pty .pal button:nth-child(${i+1}) i{background-image:var(--pcp${i})!important}`).join('')}
/* 棋子 */
.pho .pty .zq .pc{filter:drop-shadow(0 4px 3px #0009)}
@media (prefers-reduced-motion:reduce){.pho .pty .b25 button,.pho .pty .ltr i,.pho .pty .bmw::after{animation:none!important}}
@media (max-height:700px){.pho .pty .slap{width:190px;height:190px}.pho .pty.g-pnum .bgw{font-size:36px}}
</style>`);
