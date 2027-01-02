# 後院挖到地心：產圖與調難度

- 自動玩家：`node tools/dig3d/bot.js [最多幾分鐘] [種子] [第幾顆星球，0 是地球] [v]`。改 `26zk1`、`26zk2` 的數值後用 2～3 個種子各跑 400～600 分鐘，確定 12 層都過得了。
- 小圖：`base.py`（共用材質、打光、輸出顏色圖＋法線圖）、`world.py`（車、鑽頭、礦、機關、怪物、夥伴、守門的、房子）、`relic.py`（60 件遺物、28 個零件）。要有 `bpy`、`pillow`、`numpy`。
  `python world.py all /tmp/dg/w 24`（最後是取樣數）；`SHARD=i/N` 可以分幾份一起算，`SKIP=1` 跳過算好的。
- 排圖檢查：`python sheet.py 輸出.jpg '資料夾/relics-*.png' 110 12`。
- 打包：`python pack.py 小圖資料夾 岩石照片資料夾 scene`，輸出 `scene/dig-*.webp` 和座標 `app/26zk2b-dig-atlas.js`，再跑 `node tools/build.js`。
  `dig-a` 小東西、`dig-b` 守門的和房子、`dig-u` 遺物和零件、`dig-r` 岩石顏色、`dig-rh` 岩石高度；檔名多一個 n 的是法線圖。
- 岩石照片來自 Poly Haven（CC0），檔名就是 `pack.py` 裡 `T` 的名稱，抓 1k 的 diffuse 和 displacement，存成 `名稱_d.jpg`、`名稱_h.jpg`。
