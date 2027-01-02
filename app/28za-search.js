/* ===== 首頁遊戲搜尋欄：找名稱、俗稱、玩法說明；打字時首頁其他區塊收起來，只留結果 ===== */
(()=>{
/* 俗稱和常見說法（正式名稱和玩法說明本來就找得到，這裡只補那兩邊沒寫到的詞）。新遊戲沒填也搜得到名稱和說明 */
const AKA={lowtide:'搜打撤 撤離 搜刮 拾荒 塔科夫 鴨科夫 背包 潛入 海底 廢墟 倖存 extraction shooter loot tarkov duckov',sect:'江湖 武俠 養成 門派 雜役 掃地 輪迴 投胎 多結局 劇情 文字 人生 活俠傳 鬼谷 修仙 wuxia life sim',
digdown:'挖礦 礦工 挖洞 往下挖 鑽頭 地心 礦石 寶石 挖寶 遺跡 化石 地底 探險 放置 升級 掘地 mining dig motherload dome',junkcrew:'自動打寶 放置 掛機 離線 轉生 裝備 刷寶 隊伍 家電 idle loot rpg afk',warmring:'雪地 求生 寒霜 冰雪 冬天 圈地 圍籬 砍樹 經營 廣告遊戲 熊 生存 放置 whiteout survival snow',pxq:'象棋 中國象棋 將棋 下棋 棋 連線 對戰 雙人 xiangqi chess',pgomo:'五子棋 五連棋 連珠 黑白棋 圍棋 下棋 棋 連線 對戰 雙人 gomoku',pdark:'暗棋 盲棋 台灣暗棋 翻棋 象棋 下棋 棋 連線 對戰 雙人 banqi',hide:'躲貓貓 捉迷藏 偽裝 變色龍 塗色 上色 變裝 道具 場景 3D 立體 朋友 連線 多人 meccha chameleon prop hunt',pigs:'豬 橫向 闖關 合作 互相幫忙 陷害 朋友 多人 雙人 電視 隊友 battleblock pico park',pinfort:'彈珠台 塔防 砲台 城牆 怪物 合成 bounce defense 彈跳防禦 肉鴿',party:'連線 多人 房間 開房 朋友 家人 聚餐 過年 一起玩',psing:'唱歌 KTV 接歌 歌詞 百萬 挑戰 音樂',psong:'猜歌 KTV 前奏 歌名 音樂 搶答 哼歌',pline:'電影 動漫 名言 金句 台詞 詩詞 問答',pmj:'麻將 台灣麻將 十六張 圍爐十六張 十三張 16張 13張 港式 日式 日麻 立直 花牌 胡牌 打牌 連線',pbig2:'大老二 撲克牌 步步高升 連線',holdem:'德州撲克 梭哈 撲克牌 籌碼 poker',thirteen:'十三支 十三張 羅宋 撲克牌',pcolor:'uno 變色牌 接龍 同花色',psevens:'排七 接龍 蓋牌 撲克牌',poldmaid:'抽鬼牌 潛烏龜 撲克牌',predten:'撿紅點 釣魚 撲克牌',psnap:'心臟病 拍桌 反應 撲克牌',pliar:'吹牛 骰子 大話骰 喝酒',pdraw:'你畫我猜 畫畫 猜謎',pspy:'臥底 狼人殺 投票 桌遊',pact:'比手畫腳 猜謎 團康 默契',pbingo:'賓果 bingo 連線 號碼',pnum:'終極密碼 猜數字 懲罰',pbomb:'炸彈 傳球 懲罰 團康',drift:'賽車 甩尾 飄移 跑車 開車 競速 狂野飆車',hills:'越野車 登山 吉普 爬坡 遠征 競速',pong:'桌球 乒乓球 球拍 對打 競技 連線 好友 朋友 對戰 雙人',rush:'闖關 淘汰賽 障礙賽 大逃殺 糖豆 競速',dragon:'龍舟 端午 划船 節奏 打鼓 音樂 競速',golf:'高爾夫 迷你高爾夫 推桿 果嶺 競技',bump:'相撲 擂台 碰撞 推人 競技 格鬥',carve:'滑雪 單板 雪山 滑板 特技 競速',ten:'短賽道 計時 極限 賽車 特技 競速 秒殺',shift:'直線加速 換檔 飆車 改車 改裝 賽車 零件 競速',sports:'奧運 田徑 短跑 跨欄 跳遠 標槍 鐵餅 游泳 接力 競技',beast:'賽馬 養馬 養成 寵物 動物 賽跑 訓練 孵蛋 競速',light:'雷射 反射 鏡子',blocks:'俄羅斯方塊 消行 拼方塊',water:'倒水 水排序 顏色排序 試管',knot:'繩子 線 打結',match:'寶石消除 三消 消消樂 連線消除',merge:'2048 合併 數字',park:'塞車 停車 移車 華容道',stroke:'一筆劃 路線',sudoku:'九宮格',pipe:'水管 管線',box:'倉庫番',mine:'掃雷 地雷',link:'接線 連連看',tiles:'數字推盤 華容道 15拼圖',screw:'螺絲 拆解 3d',bus:'公車 巴士 上車',hexa:'六角 堆疊 分類',crowd:'大砲 小人 射門 攻城',hole:'黑洞 吞噬 吃東西',draft:'卡牌 自走棋 抽卡',plane:'飛機 彈弓',paint:'佔地 塗地 占地',gears:'齒輪 合成 塔防',archery:'弓箭 丟矛 飛斧 對戰',kings:'打怪 闖關 rpg',slide:'滑水道 賽車 競速',survivor:'倖存者 生存 肉鴿 割草',blast:'打球 射球 彈珠',bag:'背包 整理 合成 肉鴿',bounce:'打磚塊 敲磚塊',conveyor:'卡片輸送帶 輸送帶 迴轉壽司 壽司 連線 盤子 餐廳 sushi',hexdef:'塔防 守城',ballx:'彈球 rpg 打怪',lord:'帶兵 數字門 攻城',mmk:'合成 魔物 怪物 塔防 魔王',crown:'皇冠 皇后 queens',nono:'數織 繪圖方塊 填格子 nonogram',arrow:'箭頭 射箭解謎',bridge:'數橋 架橋 橋',lumen:'關燈 開燈 點燈',loop:'數迴 迴圈 圍線',tangram:'七巧板',brew:'合成 訂單 煉金',trio:'三消蒐集 收集槽 疊牌 堆疊 抓大鵝 羊了個羊 三消',shelf:'整理貨架 櫃子 三消 收納',hue:'色彩排序 顏色 色塊',pixshot:'像素 射擊 消除',sand:'沙子 沙沙 俄羅斯方塊',bubble:'泡泡龍 射泡泡',bot:'機器人 寫程式 指令',rail:'火車 鐵軌 鐵路',fab:'工廠 生產線',pin:'拉桿 拔針 拔插銷',ring:'轉環 圓盤',fly:'3d 方塊 箭頭',roll:'滑板 滾球 鋼珠',metro:'捷運 地鐵 路線',drip:'彈珠 倍增 守城',serpent:'貪吃蛇 貪食蛇 蛇',jinnang:'三國 護送 塔防',brawl:'格鬥 打架 對打',tents:'帳篷 露營',akari:'燈泡 照明 美術館',takuzu:'太陽月亮 二進位',plots:'分割 田地 四角切',skyline:'大樓 摩天樓',kakuro:'數和 加法數獨',hexcell:'六角踩地雷 蜂窩',nuri:'數牆 小島',domino:'多米諾 接龍',codebox:'猜密碼 猜數字 1a2b',iceslide:'滑冰 企鵝',rollblock:'翻滾方塊',hellpush:'推石頭 地獄 便當',pegs:'孔明棋 跳棋 單人跳棋',jigsaw:'拼圖',spotdiff:'找不同 大家來找碴',hiddentown:'找東西 尋物 找物品',sweetdrop:'合成大西瓜 西瓜遊戲 水果合成 蛋糕',orbduel:'轉珠 珠子',dragonbead:'祖瑪 射珠',jellychain:'噗喲 魔法氣泡 果凍',dyecarpet:'染色 填色 flood',twinlink:'連連看 配對',runedeck:'卡牌 爬塔 肉鴿',jokerhand:'撲克牌 小丑牌 牌型',slotrent:'老虎機 拉霸 房租',pegquest:'彈珠台 打怪',dicearena:'骰子 擲骰',linesamurai:'忍者 切水果 畫線斬',gridmechs:'機甲 戰棋 機器人',hexlands:'蓋地圖 拼地圖 六角',islandtown:'蓋房子 城鎮 小島',dreamgate:'海關 檢查證件 審查',darkchess:'暗棋 象棋',bigtwo:'撲克牌 大老二 鋤大地',rushkitchen:'料理 煮菜 餐廳',gardenline:'植物 殭屍 塔防',bombcave:'炸彈超人 爆爆王 炸彈',hopcross:'過馬路 青蛙',starbarrage:'射擊 打飛機 彈幕',beatdash:'音樂 節奏 打拍子',starpool:'撞球 台球',sling:'彈射 彈珠 怪物彈珠',push:'推塔 塔防 貓咪 派兵',mahjong:'麻將 打牌 十六張 巷口十六張 十三張 16張 13張 港式 日式 日麻 立直 花牌 台灣麻將',cover:'射擊 掩體 槍戰',tactics:'戰棋 回合制 下棋 rpg',tricity:'卡牌 集換 對戰 牌組',diver:'潛水 釣魚 抓魚 餐廳 料理',pawn:'鑑定 古董 殺價 開店 經營',maze:'地下城 迷宮 第一人稱 rpg 打寶',ninth:'棒球 全壘打 投手 打擊'};
/* 同一個詞的不同寫法、常見打錯字 */
const FIX=[['蒐集','收集'],['搜集','收集'],['聯','連'],['臺','台'],['劃','畫'],['佈','布'],['鍊','鏈'],['裡','裏'],['貪食','貪吃']];
const BOPO=/[\u3105-\u312f\u31a0-\u31bf\u02c7\u02ca\u02cb\u02d9]/g;
const norm=s=>{let t=String(s||'').normalize('NFKC').toLowerCase();for(const[a,b]of FIX)t=t.split(a).join(b);return t};
const pack=s=>norm(s).replace(/[\s,，、。・:：\-_]+/g,'');
const find=q=>{
  const words=norm(q).split(/\s+/).map(pack).filter(Boolean),all=words.join('');
  const items=sortedGames().map(g=>({g,n:pack(g.name),a:norm((AKA[g.id]||'')+' '+HOMEG.name(g)).split(' ').map(pack),d:pack(g.desc)}));
  const hit=[];
  for(const it of items){let sum=0,ok=true;
    for(const w of words){const s=it.n===w?120:it.n.includes(w)?100:it.a.some(a=>a.includes(w))?70:w.length>1&&it.d.includes(w)?20:0;if(!s){ok=false;break}sum+=s}
    if(ok)hit.push([it.g,sum])}
  if(hit.length)return{near:false,list:hit.sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
  /* 完全對不上時，拿名稱和俗稱裡「大部分的字都有」的來猜 */
  const ch=[...new Set(all)];if(ch.length<2)return{near:true,list:[]};
  return{near:true,list:items.map(it=>{const k=it.n+it.a.join('');return[it.g,ch.filter(c=>k.includes(c)).length+ch.filter(c=>it.n.includes(c)).length*.1]}).filter(x=>x[1]>=Math.max(2,ch.length*.6)).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])};
};
const home$=$('home'),L=home$.querySelector('.L');
$('shop').insertAdjacentHTML('afterend',`<div id="gsearch" role="search"><label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="gq" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="搜尋遊戲名稱或玩法" aria-label="搜尋遊戲"></label><button id="gqx" type="button" aria-label="清除搜尋">✕</button></div><div id="gres" aria-live="polite"></div>`);
document.head.insertAdjacentHTML('beforeend',`<style id="searchcss">
#gsearch{display:flex;align-items:center;gap:8px;margin:14px 16px 0}
#gsearch label{flex:1;display:flex;align-items:center;gap:8px;height:44px;padding:0 12px;border-radius:14px;background:var(--k-card,#1b2239)}
#gsearch svg{width:18px;height:18px;flex:none;fill:none;stroke:var(--k-dim,#a3abc6);stroke-width:2.4;stroke-linecap:round}
#gq{flex:1;min-width:0;height:100%;border:0;outline:0;padding:0;background:none;color:var(--k-ink,#f2f4fb);font:inherit;font-size:16px;-webkit-appearance:none;appearance:none;user-select:text;-webkit-user-select:text}
#gq::placeholder{color:var(--k-dim,#a3abc6)}
#gq::-webkit-search-cancel-button{-webkit-appearance:none}
#gqx{display:none;flex:none;width:44px;height:44px;min-height:0;padding:0;border-radius:14px;background:var(--k-card,#1b2239);box-shadow:none;color:var(--k-dim,#a3abc6);font-size:16px}
#gres{display:none;padding:8px 16px 0}
#gres p{margin:8px 0;color:var(--k-dim,#a3abc6);font-size:13px}
#gres button{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;margin:0 0 8px;padding:8px;border-radius:14px;background:var(--k-card,#1b2239);box-shadow:none;color:var(--k-ink,#f2f4fb);text-align:left}
#gres img{width:42px;height:52px;flex:none;object-fit:cover;border-radius:9px}
#gres span{min-width:0;flex:1}
#gres b,#gres small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gres small{color:var(--k-dim,#a3abc6);font-size:12px;font-weight:500}
.L.typing #gqx{display:block}
.L.finding>:not(#gsearch):not(#gres){display:none!important}
.L.finding>#gsearch{margin-top:0}
.L.finding>#gres{display:block;padding-bottom:45vh}
</style>`);
const q=$('gq'),res=$('gres');
const render=()=>{
  L.classList.toggle('typing',!!q.value);
  const text=q.value.replace(BOPO,'').trim();
  if(!pack(text)){/* 注音還在拼的時候維持原畫面，不要閃「找不到」 */if(!q.value.trim()){L.classList.remove('finding');res.textContent=''}return}
  const{near,list}=find(text);
  L.classList.add('finding');
  res.innerHTML=(list.length?(near?'<p>沒有完全符合的，你可能在找：</p>':`<p>找到 ${list.length} 款</p>`):'<p>找不到這款遊戲，換個詞試試，例如「合成」「塔防」「數字」。</p>')
    +list.map(g=>`<button data-id="${g.id}"><img alt="" loading="lazy" decoding="async" src="${LUX.poster(g)}"><span><b>${g.name}</b><small>${g.desc}</small></span></button>`).join('');
};
const clear=()=>{q.value='';render();home$.scrollTop=0};
q.addEventListener('input',()=>{const was=L.classList.contains('finding');render();if(!was&&L.classList.contains('finding'))home$.scrollTop=0});
q.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter')q.blur();else if(e.key==='Escape')clear()});
$('gqx').onclick=()=>{clear();q.blur()};
/* 手指滑結果時收起鍵盤，看得到更多 */
res.addEventListener('touchmove',()=>{if(document.activeElement===q)q.blur()},{passive:true});
res.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b)return;q.blur();levels(GAMES.find(g=>g.id===b.dataset.id))});
/* 回到首頁或雲端同步重畫時，結果跟著更新（星數、排序） */
const h0=home;home=function(){h0();if(L.classList.contains('finding'))render()};
})();
