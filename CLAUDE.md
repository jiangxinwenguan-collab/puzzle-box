# 益智合輯（puzzle-box）改程式須知

- 程式本體在 `app/*.js`：照檔名順序接起來就是一整支程式（外層是一個 `{ ... }` 區塊）。要改哪款遊戲就 `grep` 找到對應的檔案改。
- 手機實際下載的是 `pack/*`：由 `node tools/build.js` 從 `app/*.js` 壓縮、併檔產生，**不要手改**；合併撞到就隨便取一邊，再跑一次 build。
- `pack/a*`＝首頁要用的、`b*`＝遊戲內容（背景補齊）、`c*`＝立體人偶。哪些大函式放 b 寫在 `tools/lazy.json`，只影響快慢、不影響對錯；加了新遊戲就跑 `node tools/lazy-scan.js` 重新產生再 build，首頁才不會變重。
- 第一次開時首頁先出來，遊戲還在下載：從首頁打開遊戲一律走 `levels()`／`play()`（`28zz-lazy-gate.js` 會等它下載好）。
- `index.html` 只剩畫面骨架與 CSS；**不要**再把程式塞回 `index.html`。
- 改完任何檔案（app/*.js、index.html、net.js、圖示…）**一定要跑** `node tools/build.js`，
  它會重新產生 `pack/`，並更新 `index.html` 的 `APP_FILES` 和 `sw.js` 的 `FILES` 指紋。沒跑的話 iPhone 抓不到新版（CI 也會擋）。
- 每次發布照舊：`sw.js` 的 `puzzlebox-vN` 加一、`APP_VER`（在 app/ 裡，`grep -n "APP_VER='" app/*.js`）加一，再跑一次 build。
- 新增程式檔：在 app/ 放新檔（檔名排序決定執行順序），跑 build 即可。
- 新遊戲要在 `app/28z9-home-groups.js` 的 `GROUPS` 填玩法分類；剛上架的放進 `NEWS` 第一批，卡片會標「新」。
- 測試要單一檔案時：`node tools/build.js --bundle /tmp/one.html` 會輸出跟以前一樣的單檔版。
- 合併仍是單檔 index.html 的舊分支：先在那個分支上跑 `node tools/build.js --split` 拆好，再合併。
- 排行榜：只有正式網址上的真人瀏覽器會寫進正式榜（`lbCanWrite`）。測試要驗寫入時，用假資料庫網址（`puzzlebox.lburl`），不要對正式榜寫任何資料。
- 存檔都在 localStorage（`puzzlebox.*`），拆檔不影響存檔。
- 限定項目（要開通才看得到的遊戲）：`app/28ze-perm.js` 的 `APPS` 加一行，遊戲用 `PERM.has('代號')` 判斷、內容放 `PERM.app('代號')` 的資料庫；真正的門是資料庫規則 `tools/db-rules.json`（改了要貼到 Firebase 主控台才生效）。機密內容不要寫進程式庫。
- 每個登入帳號的進度完全獨立：`acct-slot.js` 在遊戲程式之前執行，換帳號時整份互換、絕不合併。新存檔鍵一律用 `puzzlebox.` 開頭才會跟著帳號走。不要改成在遊戲執行中直接換存檔。
- 大螢幕模式（電視當畫面、手機當手把）：電視開 `tv.html`（轉到 `#tv`），程式在 `app/26s-race-rush3-tv.js`；手機手把是獨立小頁 `pad.html`（不載入整個合輯、不用登入）。兩邊的訊息格式寫在前者開頭，要一起改。
- 實景底圖：`scene/*.webp`（Blender 算的桌面、全景照片、`d-*` 細紋），哪款用哪張寫在 `app/28x0-fx-plate.js` 的 `TAB`；新遊戲的場景走 `SOLID.scene` 就能直接加一行套用。做法見 `tools/scene3d/README.md`。
- 立體選手、觀眾、場館材質（衝衝淘汰賽、碰碰擂台、大螢幕版）：`app/26r1-race-show.js` 的 `SHOW`，場景與機關畫法共用 `26s-race-rush1b-view.js`（手機版和大螢幕版要一起改）；產圖程式在 `tools/show3d/`、`tools/scene3d/`。
- `scene/` 的圖是玩到才下載（加上背景慢慢補），`tex/` 是安裝時就存好；大圖放 `scene/`。
- 線上房間列表（聚會房間）：`app/26t0a-party-list.js`，資料庫 `pub`（公開：房名、人數、有沒有鎖）和 `pubk`（房主鑰匙，讀不到）。密碼只由房主的手機核對，絕不寫進資料庫。
- 圍爐德州的牌桌畫面（橢圓桌、荷官、籌碼、發牌動作）：`app/26t1a-party-holdem.js` 的 `HT`，規則在 `26t1`；圖是 `scene/poker.webp`、`scene/dealer-*.webp`，產圖在 `tools/poker3d/`。聚會遊戲想換掉整個桌面就在 `PT.def` 給 `bg`、`after`、`cast`。
- 牌桌嘴砲（打字罵電腦）：`app/28zw-table-taunt.js`。新的棋牌遊戲在 `KIND` 補 id；畫布畫的遊戲再回傳 `_tk()`（電腦名字、泡泡位置、剩幾張）。玩家罵電腦的字不存、不傳。
- 房間打字聊天：`app/28zx-room-chat.js`（聚會房間、星蛇、飄移、桌球、躲貓貓共用，打字框跟嘴砲同一個）。新的聚會遊戲有答案或秘密的，要在 `PT.def` 寫 `mum`（誰只能用短句）和 `hush`（擋洩漏答案），由房主檢查；短句加在 `GAME`、`NOW`。顯示一律用 textContent。
- 雪原圈暖記：`app/26z0`（模型 WMD、畫圖 WGL）`26z1`（六區、廠房、人名資料 WRD）`26z2`（規則 WRM，不含畫面，可以在 node 單獨跑自動玩家調難度）`26z3`（存檔 WST、畫面 WVW）`26z4`（大廳、無盡長夜、下一個冬天）。改數值後用 `/mnt/project-files/warm-ring/tools/par.sh` 把六區各跑一次，確定都過得了關。
- 人物走路、跑步、騰空動作：`app/26q9-gait.js` 的 `GAIT`（用法寫在檔頭），係數在 `app/26q8-gait-data.js`（由 `tools/motion/run_cycle.py` 從 Ajian Motion 的 BVH 產生，MIT，不要手改；換別段動作改腳本裡的 `CLIPS` 再跑；授權聲明不可拿掉）。用的有：全能運動會 `ATH.run`、吉祥物 `RIG.run`／`RIG.air`（衝衝淘汰賽、大螢幕、碰碰擂台）、紙娃娃 `29zy5b` 的 `cyc('walk'|'run'|'air')`、假裝我不在 `26y1` 的 `gait`。步伐快慢用 `GAIT.hz(速度,全速,腿長)` 算，腳才不會滑。
- 破銅爛鐵小隊（自動打寶）：`app/26zj0`（資料 JKD）`26zj0b`（里程碑、怪癖、岔路、深夜加班的牌、合體絕招、派遣、第二專長、頭目的招 JKM）`26zj1`（規則 JKC，不含畫面，可以在 node 單獨跑自動玩家調平衡，腳本在 `tools/junk3d/sim.js`）`26zj2a`（圖集座標，產生的不要手改）`26zj2b`（戰鬥畫面 JKV：手腳眼睛即時畫，裝備圖直接穿上身）`26zj3`（存檔 `puzzlebox.junk`、五頁介面 JKU）`26zj4`（登記）。加裝備、傳家寶：資料加一行＋`tools/junk3d/sprites.py` 算圖＋`pack.py`。
- 後院挖到地心：`app/26zk1`（資料 DGD）`26zk2`（規則 DGM，不含畫面）`26zk2b`（圖集座標，產生的不要手改）`26zk3`（WebGL2 畫圖 DGL）`26zk4`（存檔 DGS、遊戲畫面 DGV）`26zk5`（基地頁面 DGU、大廳）。改數值後用 `tools/dig3d/bot.js` 跑自動玩家，確定 12 層都過得了；每顆星球的專屬機關在 `MX`／`DGM.mech`，隨身道具在 `GD`；產圖見 `tools/dig3d/README.md`。
