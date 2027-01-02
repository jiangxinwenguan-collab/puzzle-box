# 師父，地掃好了：產圖

- 場景：`python3 -I tools/sect/scene.py yard 800 36`（要 `pip install bpy`，約一分鐘一張）→ `python3 tools/sect/ink.py yard scene/sect-yard.webp` 上水墨淡彩。`sheet.py` 把很多張拼成一張看。
- 人物：參數在 `cast.json`，`bake.js` 用合輯自己的立體人偶算出表情和動作；`beast.js` 畫驢和雞；`pack.py` 把兩邊打包成 `scene/sect-*-f.webp`（四種表情）、`-b.webp`（六個動作）。
