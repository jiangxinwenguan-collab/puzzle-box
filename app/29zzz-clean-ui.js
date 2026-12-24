
/* ===== v102 乾淨介面：放在所有樣式最後面，統一外框、底色、按鈕 =====
   原則：深色素底、同一種卡片、金色只給「最重要的那一顆按鈕」、不發光不轉動。遊戲裡的棋子和角色美術不動。 */
document.body.insertAdjacentHTML('beforeend',`<style id="cleanui">
:root{--k-bg:#11162a;--k-card:#1b2239;--k-card2:#252d48;--k-line:#ffffff14;--k-ink:#f2f4fb;--k-dim:#a3abc6;--k-gold:#ffd166;--k-goldink:#3a2600;--ubg:#11162a;--ucard:#1b2239;--ucard2:#252d48;--uink:#f2f4fb;--udim:#a3abc6;--uline:#2f3856}
html,body{background:var(--k-bg)!important}
/* ---------- 首頁 ---------- */
#home{background:var(--k-bg)}
#home .sky{display:none}
.L .bar{align-items:center}
.L .bar .av.avp{box-shadow:none!important;background:var(--k-card2)!important}
.L .bar .av .lvb,.L .bar .av .avpen{box-shadow:none!important}
.L .bar .av .lvb{background:var(--k-card2)!important;color:var(--k-ink)!important}
.L .bar .av .avpen{background:var(--k-ink)!important;color:var(--k-bg)!important}
#sumstar,#refresh{display:none}
.L .ib{background:none;box-shadow:none;color:var(--k-dim)}
.L .xp{background:var(--k-card2)}.L .xp i{background:var(--k-gold)}
.L .xpt{color:var(--k-dim);font-size:12px}
#mnmchip{background:var(--k-card2)!important;box-shadow:none!important;color:var(--k-ink)!important}
.L .car{margin-top:18px}
.L .hx>div{height:168px;border-radius:20px;background:var(--k-card);box-shadow:none}
.L .hx>div::after{display:none}
.L .hx .big{width:auto;right:0;top:0;bottom:0;height:100%;aspect-ratio:4/5;transform:none;filter:none}
.L .hx .big img.po{width:100%;height:100%;object-fit:cover;border-radius:0;aspect-ratio:auto}
.L .hx .tag{background:none;color:var(--k-dim);padding:0;font-size:13px;font-weight:600;letter-spacing:0}
.L .hx h2{font-size:26px;text-shadow:none;margin-top:4px}
.L .hx .go2{background:var(--k-gold);color:var(--k-goldink);box-shadow:none;font-size:15px;font-weight:800;padding:0 18px}
.L .dots i{background:#ffffff2a}.L .dots i.on{background:var(--k-dim)}
.L h3{margin:26px 16px 10px;font-size:18px}
.L h3 small{color:var(--k-dim)}
.L h3.wsh{padding-left:0}.L h3.wsh::before{display:none}
.L .ct{width:auto;max-width:170px;background:var(--k-card);box-shadow:none;border-radius:16px;padding-right:14px}
.L .ct small,.L .ct .new{color:var(--k-dim)}
.L .tabs{margin-top:26px;gap:6px;scrollbar-width:none}.L .tabs::-webkit-scrollbar{display:none}
.L .tabs button{background:none;color:var(--k-dim);box-shadow:none;padding:0 13px}
.L .tabs button.on{background:var(--k-card2);color:var(--k-ink);box-shadow:none}
.gc .pt{border-radius:16px;box-shadow:none}
.gc b{font-size:14px;font-weight:700}
.gc small.sb{position:static;display:block;padding:0;background:none;color:var(--k-dim);font-size:12px;font-weight:500}
/* 名牌：看起來 26px 高，透明邊框把可以按的範圍補到 36px，不會壓到經驗條 */
.L .bar.avg #mnmchip{min-height:36px!important;padding:0 11px!important;margin-top:-8px;margin-bottom:-8px;border:solid transparent!important;border-width:5px 0!important;background-clip:padding-box!important}
/* 星軌復興計畫面板 */
#mhub{margin:22px 16px 0;padding:16px;border-radius:20px;background:var(--k-card);box-shadow:none;color:var(--k-ink)}
#mhub .hd{min-height:112px!important;padding-right:92px!important;flex-direction:column;align-items:flex-start!important;gap:6px}
#mhub .hd>svg,#mhub .hd::after{display:none}
#mhub .mt{flex:none}
#mhub .mt b{color:var(--k-ink)}#mhub .mt span{color:var(--k-dim);font-size:13px;font-weight:500}
#mhub .hd .dz{margin:2px 0 0!important;text-align:left;font-size:20px;color:var(--k-gold)}#mhub .dz small{display:inline;margin-left:5px;color:var(--k-dim);font-size:13px}
#avhubfig{animation:none!important;filter:none!important;width:72px!important;height:118px!important;top:-6px!important;right:6px!important}
#mhub .avtap{top:auto!important;bottom:-4px;right:12px!important;background:var(--k-card2)!important;color:var(--k-ink)!important;box-shadow:none!important;padding:3px 9px!important;font-size:11px!important}
.mlg{min-height:44px;margin:12px 0 0;background:var(--k-gold);color:var(--k-goldink);animation:none;font-size:14px}
.mbtn{margin-top:12px;gap:2px}
.mbtn button{background:none;box-shadow:none;color:var(--k-dim);font-weight:600;font-size:12px;gap:4px}
.mbtn button svg{width:23px;height:23px;color:var(--k-ink)}
.mbtn button.hot{background:none;color:var(--k-gold);animation:none}.mbtn button.hot svg{color:var(--k-gold)}
.mmore{margin-top:10px;border-top:1px solid var(--k-line);text-align:left}
.mmore summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;font-size:14px;font-weight:700;cursor:pointer;list-style:none;color:var(--k-ink)}
.mmore summary::-webkit-details-marker{display:none}
.mmore summary span{margin-left:auto;color:var(--k-dim);font-size:12.5px;font-weight:500}
.mmore summary::after{content:"";width:7px;height:7px;margin:-3px 3px 0 2px;border:solid var(--k-dim);border-width:0 2px 2px 0;transform:rotate(45deg)}
.mmore[open] summary::after{transform:rotate(225deg);margin-top:4px}
.mbars div,.mql div{color:var(--k-dim)}
.mbars i b,.mql div i b{background:var(--k-ink)!important;opacity:.75}
.mchips span{background:none;box-shadow:none;padding:2px 8px 2px 0;color:var(--k-dim)}.mchips span b{color:var(--k-ink)}
.mrg{background:none;box-shadow:none;padding:4px 0}
.mrgt b{color:var(--k-ink)}.mrgt span,.mrg small{color:var(--k-dim)}
.mrgd i{box-shadow:none;background:var(--k-card2);color:var(--k-dim);font-weight:600}.mrgd i.on{box-shadow:none;background:var(--k-ink);color:var(--k-bg)}
.mrgb{background:var(--k-card2);color:var(--k-ink);font-weight:700}
/* ---------- 選關卡 ---------- */
#levels{background:var(--k-bg)!important}
#play .top .t small,.top .t small{background:none!important;box-shadow:none!important;color:var(--k-dim)!important;font-weight:500;letter-spacing:0;padding:0}
.rb{background:var(--k-card)!important;box-shadow:none!important}
.top .mv,#play .top .mv{background:none!important;box-shadow:none!important;color:var(--k-ink)!important}
.hero{background:var(--k-card);box-shadow:none;border-radius:20px;padding:16px;row-gap:12px}
.hero::after{display:none}
.hero{grid-template-columns:64px minmax(0,1fr)}
.hero .ic{width:64px;height:64px;border-radius:16px;box-shadow:none;background:var(--k-card2)}.hero svg{width:48px;height:48px}
#lvdesc{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--k-dim)}
#lvhow{background:none;box-shadow:none;color:var(--k-ink);padding:0;margin:-6px 0 0;min-height:32px;font-weight:700}
.hero .stat{gap:0}
.hero .stat div{background:none;box-shadow:none}
.hero .stat .sv b{color:var(--k-ink)}
.hero .go,.mgo{background:var(--k-gold);color:var(--k-goldink);box-shadow:none;border-radius:14px}
.mlvc{background:none;box-shadow:none;border-top:1px solid var(--k-line);border-radius:0;margin:0;padding:12px 0 0;color:var(--k-dim)}
.mlvc b{color:var(--k-ink)}.mlvc button,.mlvb{background:var(--k-card2)!important;color:var(--k-ink)!important;font-weight:700!important}
#modes h4 small{color:var(--k-dim);opacity:1}
#modes>button,#orun button{background:var(--k-card);border:0;border-radius:16px}
.grw{background:var(--k-card);border:0}.gbr button{background:var(--k-card2);border:0}
.chap{background:var(--k-card);box-shadow:none;border-radius:16px}
.chap h3 span{color:var(--k-dim);letter-spacing:0;font-size:13px;font-weight:500}
.chap h3 small{color:var(--k-dim)}#lv .chap.all small{color:var(--k-dim)}
.route svg.trk .lit{filter:none!important}
.nd2{background:var(--k-card2);box-shadow:none}
.nd2.done{background:#3a4568;color:var(--k-ink);box-shadow:none}
.nd2.cur{background:var(--k-gold);color:var(--k-goldink);box-shadow:none;animation:none}
.nd2:disabled{background:var(--k-card);box-shadow:none}
.nd2 .flag{background:none;color:var(--k-gold)}
.twb{background:var(--k-card2);box-shadow:none;color:var(--k-dim)}.twb b{background:none;color:var(--k-ink);padding:0;letter-spacing:0}
/* ---------- 遊戲中：只清外框和背景，盤面裡的東西不動 ---------- */
#play,#play[data-w]{background:var(--k-bg)}
#amb{display:none!important}
#play .top,#play[data-w] .top{background:none!important;box-shadow:none!important}
#play .top .rb{width:40px!important;height:40px!important;box-shadow:none!important}
#play[data-w] .rb{background:var(--k-card)!important}
#play #help,#play #snd{display:none}
#play .top .mv{font-size:14px!important}
#play[data-w] #tip{background:none;box-shadow:none;color:var(--k-dim);font-size:13px!important}
#play #stage,#play[data-w] #stage{box-shadow:none!important}
#play[data-w] #stage:not(:has(.cv)){background:#161c33!important}
#play[data-w] #stage:not(:has(.cv))::before{background:none!important}
#play #stage::after,#play[data-w] #stage::after{display:none}
#play .cv,#play[data-w] .cv{box-shadow:none!important}
#play[data-w] .bar button{background:var(--k-card);color:var(--k-ink);text-shadow:none;box-shadow:none;border-radius:14px;min-height:46px!important}
#play[data-w] .bar button:active{transform:scale(.98);box-shadow:none}
#play[data-w] .bar svg,#play[data-w] .bar #hint svg{background:none;box-shadow:none;color:var(--k-ink);padding:2px!important;width:24px!important;height:24px!important}
#play[data-w] .bar #hint{color:var(--k-ink);text-shadow:none}
#intro div{text-shadow:none}
/* 木框、金邊改成素色格子底 */
.grid8,.g48{background:#0d1222;box-shadow:none}
.grid8 i:not(.f):not(.rock):not(.pv),.g48 i:empty:not(.rock){background:var(--k-card2)!important;box-shadow:none!important}
#play[data-w] #stage .board rect.tile{fill:var(--k-card2);stroke:#ffffff10;stroke-width:1.5}
/* ---------- 過關卡、暫停、說明、提示條 ---------- */
.card,#ov .card,#ov .card:not(.lose),#pz .pzc,.jnote>div{background:var(--k-card)!important;box-shadow:0 16px 48px #0007!important;border-radius:22px}
.card::before{display:none}
.mbx{display:none}
.card h2,.card.lose h2{background:none;color:var(--k-ink);-webkit-text-fill-color:currentColor;filter:none;font-size:28px}
.card .lvl{color:var(--k-dim);letter-spacing:0;font-weight:500;font-size:13px}
#ov .card .stars span.on{color:var(--k-gold);text-shadow:none}
.card .row button{background:var(--k-card2)}
.card .row button.main{background:var(--k-gold);color:var(--k-goldink);box-shadow:none}
.card .home{box-shadow:none;margin-top:4px;min-height:40px}
.orank{color:var(--k-dim)}.orank b{color:var(--k-ink)}
#orw .mrd,#orw .mq,#orw .mq.ac{background:none;box-shadow:none;padding:2px 0;color:var(--k-ink);font-weight:600}
#orw .mrd{text-align:center}#orw .mrd b{color:var(--k-gold)}
#orw .mres{background:var(--k-card2);color:var(--k-gold);animation:none}
.mcu{background:var(--k-card2);box-shadow:none;animation:none}
#pz h2{color:var(--k-ink);letter-spacing:0}
#pz .pzb{background:var(--k-card2);color:var(--k-ink);box-shadow:none;border-radius:14px;font-weight:700}
#pz .pzb.go{background:var(--k-gold);color:var(--k-goldink);box-shadow:none}
.hwl li{background:none;box-shadow:none;padding:4px 0}
.hwl i svg,.hwl li.hw-g i svg,.hwl li.hw-w i svg{background:var(--k-card2);color:var(--k-ink)}
.hwl i small,.hwl li.hw-g i small,.hwl li.hw-w i small{color:var(--k-dim)}
.vline{color:var(--k-ink)}.vline span b,.vline small{color:var(--k-ink)}.vline small{color:var(--k-dim)}.vline>i b{background:var(--k-ink);opacity:.75}
/* 沒有訊息時整個藏起來：有瀏海的 iPhone 上只往上推不夠遠，會露出一條空膠囊 */
#mtoast{visibility:hidden;opacity:0;transition:transform .35s cubic-bezier(.2,1.4,.4,1),opacity .2s,visibility 0s .35s}
#mtoast.on{visibility:visible;opacity:1;transition-delay:0s}
#mtoast{background:var(--k-card2);box-shadow:0 8px 24px #0006}#mtoast small{color:var(--k-dim)}
/* ---------- 星軌計畫頁、捏角色 ---------- */
#meta{background:var(--k-bg)}
#meta .tabs2 button{background:none;box-shadow:none;color:var(--k-dim);font-weight:700}
#meta .tabs2 button.on{background:var(--k-card2);color:var(--k-ink)}
#mbody{color:var(--k-ink)}#mbody h4{color:var(--k-ink);margin-top:22px}#mbody p.ds{color:var(--k-dim)}
.msky{background:var(--k-card);box-shadow:none}
.mneed div,.mal div,.mlb div,.mperk div{background:var(--k-card)}
.mal div.on{background:var(--k-card);box-shadow:none}
.mperk div{color:var(--k-dim)}.mperk div.on{background:var(--k-card);color:var(--k-ink)}
.mal div.qgo em{color:var(--k-gold)}
.mlb div.me{background:var(--k-card2);box-shadow:none}
.mboxr button{background:var(--k-card);box-shadow:none}
.mcg button{background:var(--k-card);box-shadow:none}
.mcg button.rd{box-shadow:0 0 0 1.5px var(--k-gold) inset;animation:none}
.mpass div{background:var(--k-card)}
.mtl button{background:var(--k-card);color:var(--k-dim)}.mtl button.on{background:var(--k-card2);color:var(--k-ink)}
.mlbsel{background:var(--k-card);border:0}
#avov{background:var(--k-bg)}
#avov .avh h2,#avbody h4{color:var(--k-ink)}
#avov .avpv{background:var(--k-card);box-shadow:none}#avov .avpv:before{display:none}
#avov .avh button,#avov .avpz button,#avfoot button{background:var(--k-card2);box-shadow:none;color:var(--k-ink)}
#avov .avpz button.on{background:var(--k-ink);color:var(--k-bg)}
#avtabs .avg1 button{background:none;color:var(--k-dim)}#avtabs .avg2 button{background:var(--k-card);color:var(--k-dim)}#avtabs .avg1 button.on,#avtabs .avg2 button.on{background:var(--k-card2);color:var(--k-ink);box-shadow:none}#avtabs .avg2 button.on{background:var(--k-ink);color:var(--k-bg)}
.avgr button{background:var(--k-card);box-shadow:none}.avgr button canvas{background:var(--k-card2)}
.avgr button.on{background:var(--k-card2);box-shadow:0 0 0 2px var(--k-gold) inset}
#avfoot{background:var(--k-bg);box-shadow:none}#avfoot button.go{background:var(--k-gold);color:var(--k-goldink);box-shadow:none}
/* ---------- 出戰配置與道具卡、暱稱列、玩家名片、存檔面板 ---------- */
#play .top .t{text-shadow:none;letter-spacing:0;font-weight:800}
#play .grid8,#play .grid8.m3,#play .g48{background:#0d1222!important;box-shadow:none!important}
#play .tray>div{background:var(--k-card2)!important;box-shadow:none!important}
.bgc{background:var(--k-card);box-shadow:0 16px 48px #0007;color:var(--k-ink)}
.bgtabs button{background:var(--k-card2);color:var(--k-dim);font-weight:700}.bgtabs button.on{background:var(--k-ink);color:var(--k-bg)}
.crhd b{color:var(--k-ink)}.crhd small,.crc small{color:var(--k-dim)}
.crc{background:var(--k-card2);border:0;padding:11px 12px}.crc.lk{background:none;box-shadow:0 0 0 1px var(--k-line) inset}.crc.on{background:var(--k-card2);box-shadow:0 0 0 2px var(--k-gold) inset}
.crpb span{background:var(--k-ink)}.crbt button,.crbt button.up{background:#3a4568;color:var(--k-ink)}
.mnmv,.mname input{background:var(--k-card)!important;border:0!important;box-shadow:none!important}.mname button{background:var(--k-card2);color:var(--k-ink)}
.mlbme{background:var(--k-card2)!important;box-shadow:none!important;color:var(--k-ink)!important}
#pfov{background:var(--k-bg)}.pfh,.pfs{background:var(--k-card);box-shadow:none}.pfh h2,.pfs h3{color:var(--k-ink)}
.pfx{background:var(--k-card2);color:var(--k-ink);box-shadow:none}.pfh .pft{background:none;padding:0}
.pfcase div{background:var(--k-card2);box-shadow:none}
#cfgov>div{background:var(--k-card)!important;box-shadow:none!important}
#cfgov .cfgb{background:var(--k-card2)!important}#cfgov #cfgsync{background:var(--k-gold)!important;color:var(--k-goldink)}
/* v125 安卓矮畫面：首頁名牌的「新」會被圓角切掉（大頭像上已經有一顆，名牌這顆不顯示） */
.L .bar.avg #mnmchip .avnew{display:none}
/* v125 捏角色：讓下面的清單變大 */
#avtabs{padding:6px 12px 2px}
@media (max-width:400px){#avov .avnm{top:44px}}
.avg2.one{display:flex}#avtabs .avg2.one button{flex:1}
#avov .avpv:not(.pin){height:clamp(160px,27vh,240px);flex:none}
#avinfo{margin-top:6px;padding:8px 10px}#avinfo.on{gap:6px 8px}
#avinfo div{min-width:0}#avinfo small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#avinfo.open small{white-space:normal}
#avinfo button{min-height:38px;padding:0 12px}
#avinfo .kin button{min-height:32px}
/* 清單往下捲時，預覽縮小、說明收起來；捲回最上面就恢復 */
#avov.more .avpv:not(.pin){height:clamp(140px,21vh,200px)}
/* 穿著華服往下捲：預覽和名稱並排，清單再多出一大塊 */
#avov.on.more:has(#avinfo.on){display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);grid-template-rows:auto auto auto minmax(0,1fr) auto}
#avov.on.more:has(#avinfo.on)>*{grid-column:1/-1}
#avov.on.more:has(#avinfo.on)>.avpv{grid-column:1;grid-row:2;margin-right:0}
#avov.on.more:has(#avinfo.on)>#avinfo{grid-column:2;grid-row:2;margin:0 12px 0 8px;align-content:center;align-self:stretch}
#avov.more:has(#avinfo.on) #avinfo .kin{flex-wrap:wrap}#avov.more:has(#avinfo.on) #avinfo .kin button{flex:1 0 auto}
#avov.more #avinfo:not(.open) small{display:none}
#avov.more .avpv:not(.pin) .avpz,#avov.more .avpv:not(.pin) .avnm,#avov.more .avpv:not(.pin) .avrot{display:none}
</style>`);
/* 正式版的程式會比頁面下半部的樣式早或晚跑完，統一搬到最後面才蓋得住 */
{const f=()=>document.body.appendChild(document.getElementById('cleanui'));document.readyState==='loading'?addEventListener('DOMContentLoaded',f):f()}
