# 益智合輯（puzzle-box）改程式須知

- 程式本體在 `app/*.js`：照檔名順序接起來就是一整支程式（外層是一個 `{ ... }` 區塊），
  由 `index.html` 裡的 `apploader` 抓下來接成一段執行。要改哪款遊戲就 `grep` 找到對應的檔案改。
- `index.html` 只剩畫面骨架與 CSS；**不要**再把程式塞回 `index.html`。
- 改完任何檔案（app/*.js、index.html、net.js、圖示…）**一定要跑** `node tools/build.js`，
  它會更新 `index.html` 的 `APP_FILES` 和 `sw.js` 的 `FILES` 指紋。沒跑的話 iPhone 抓不到新版（CI 也會擋）。
- 每次發布照舊：`sw.js` 的 `puzzlebox-vN` 加一、`APP_VER`（在 app/ 裡，`grep -n "APP_VER='" app/*.js`）加一，再跑一次 build。
- 新增程式檔：在 app/ 放新檔（檔名排序決定執行順序），跑 build 即可。
- 新遊戲要在 `app/28z9-home-groups.js` 的 `GROUPS` 填玩法分類；剛上架的放進 `NEWS` 第一批，卡片會標「新」。
- 測試要單一檔案時：`node tools/build.js --bundle /tmp/one.html` 會輸出跟以前一樣的單檔版。
- 合併仍是單檔 index.html 的舊分支：先在那個分支上跑 `node tools/build.js --split` 拆好，再合併。
- 排行榜：只有正式網址上的真人瀏覽器會寫進正式榜（`lbCanWrite`）。測試要驗寫入時，用假資料庫網址（`puzzlebox.lburl`），不要對正式榜寫任何資料。
- 存檔都在 localStorage（`puzzlebox.*`），拆檔不影響存檔。
