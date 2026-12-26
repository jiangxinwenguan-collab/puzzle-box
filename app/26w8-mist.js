/* ===== 晨霧旅團（九）：放進遊戲清單 ===== */
const mist={id:'mist',cat:'act',endless:true,name:'晨霧旅團',color:'#8fd0c0',desc:'開放世界養成 RPG。一座島、五種地貌，想去哪就去哪：點亮晨燈塔讓顏色回來、抓靈獸、採集製作、到各個聚落買賣。平常自動冒險，手指一拖就換你走位、閃招；關掉也會累積獎勵。',
  icon:'<rect width="76" height="76" rx="18" fill="#3b5470"/><circle cx="38" cy="27" r="19" fill="#ffe7a0" opacity=".35"/><path d="M0 58Q18 44 38 54T76 50V76H0Z" fill="#6fae84"/><path d="M31 60 34 34h8l3 26Z" fill="#f1e8d6"/><path d="M29 34h18v-3H29Z" fill="#d8a848"/><circle cx="38" cy="25" r="5" fill="#fff3bf"/><path d="M28 19 38 8l10 11Z" fill="#4f7f9c"/><path d="M0 64q20-8 40 0t36-2v14H0Z" fill="#dfe8ee" opacity=".55"/>',
  prog(){const s=MD.load();return`<span class="new">${s.t?s.lv+' 級・燈塔 '+s.tow.filter(q=>q).length+'/'+(s.q>=MD.Q0?8:5):'新的旅程'}</span>`},lvName:()=>'曦嶼',
  lobby(pg,go,box){const s=MD.load(),st=MD.stat();pg.innerHTML=`<div><b>${s.lv}</b><small>等級</small></div><div class="sv"><b>${st.pow}</b><small>戰力</small></div><div><b>${s.tow.filter(q=>q).length}/${s.q>=MD.Q0?8:5}</b><small>點亮的燈塔</small></div>`;go.textContent=s.t?'繼續旅行':'出發';go.onclick=()=>play(mist,0);box.innerHTML=`<section class="chap"><h3><div><span>曦嶼</span>${ME.lore()} / ${ME.LORE.length} 頁見聞</div></h3><p class="dxp">放開手會自己冒險，拖一下就換你走。關掉後最多累積 12 小時的收穫，沒有體力、沒有抽卡，也不會因為沒上線而少東西。</p></section>`;box.onclick=null},
  start(n,el,ui){const g=MIST.start(n,el,ui);return{destroy(){g.stop()},_g:g}}};
GAMES.push(mist);
XK.how.mist=[['d','左下角的框拖著走，框外滑一下就往那邊揮；放手 3 秒會自己冒險'],['s','地上紅色範圍快亮滿時，在走路框裡甩一下閃開，下一擊會加倍'],['t','靈獸打累後按「抓」，圓圈剛好重疊時再按一次'],['g','點亮五座晨燈塔，讓顏色回來；想先去哪裡都可以'],['g','把特產帶到遠方聚落賣，價錢更好；材料能做料理和裝備']];
