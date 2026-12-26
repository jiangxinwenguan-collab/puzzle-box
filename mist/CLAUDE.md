# 晨霧旅團 改程式須知

開放世界養成 RPG，獨立的網頁遊戲，網址在益智合輯底下的 `/mist/`。先讀 `docs/交接.md`、`docs/要求與退件.md`；動手前查 `docs/設計現況.md` 和 `docs/工作筆記.md`。

- 程式在 `src/<層>/*.js`，照**檔名**排序（不看資料夾）接成一整段執行。檔名不能重複。
- 改完任何檔案都要跑 `node mist/tools/build.js`，再跑 `node mist/tools/test/rules.js`。CI 會擋沒跑 build 的提交。
- GitHub 檢查省著用：推上去前先在自己這邊跑完 `node tools/build.js --check && node mist/tools/build.js --check && node mist/tools/test/rules.js`，全過才推；同一個功能的修改集中一次推。檢查只在 PR 上跑。GitHub 額度用完時，這三行在自己這邊全過才合併。
- 發布：`sw.js` 的 `mist-vN` 和 `src/app/zz-boot.js` 的 `MIST_VER` 一起加一，再 build。**只有專案主人說「上」才能合併到 main 上線。**
- 不可引用合輯的 `app/`。需要合輯的東西就複製一份過來改。合輯那邊也不要引用 `mist/`。
- 存檔鍵一律 `mist.` 開頭。合輯的 `puzzlebox.*` 只准讀 `puzzlebox.sync.own`（目前登入的是哪個帳號），其他不讀不寫。
- 每個帳號的進度完全獨立，絕不自動合併。
- `rules/`、`world/` 不可碰 WebGL、畫布或網頁元素（`rules.js` 會測）。換引擎只換 `view/`、`actor/`。
- 大材質、模型放 `assets/`，用 `MIST_URL('檔名')` 拿網址，進遊戲用到才下載。不要塞進程式檔。
- 這個程式庫是公開的：不放 Email、帳號、私人對話、來路不明或有版權的圖。
