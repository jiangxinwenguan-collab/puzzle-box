# 圍爐德州：橢圓牌桌和荷官的產圖

畫面程式在 `app/26t1a-party-holdem.js`，這裡只管圖。

- `table.py`：橢圓桌（皮革邊、木圈、絨布、籌碼盤、背景牆）。要 Blender 的 Python（`bpy`）。
  `python table.py 1000 56` → `/tmp/bl/o/poker.png`（約 2 分鐘），再轉成 `scene/poker.webp`（品質 86）。
  桌子上 39%、下 32.5% 是弧形，中間是直的，手機多高都只拉長中間；改了比例要一起改程式裡的 `border-image`。
- `bake.js`：荷官連續動作圖集，用遊戲自己的立體人偶算，制服在 `uniform.js`。
  - 看動作：`NODE_PATH=$(npm root -g) node bake.js sheet /tmp/a.jpg 0 dealL pushR`
  - 試髮型、表情：`node bake.js try /tmp/a.jpg 0 '[{"hb":"22"},{"p":{"e":5}}]'`
  - 出圖：`node bake.js pack 0 /tmp/out`（0 小滿、1 阿澤，各約 2 分鐘），再壓成 `scene/dealer-N.webp`（品質 74）。
  - 每格 330×380、一排 8 格。片段順序跟 `26t1a` 的 `CL` 一樣，要一起改。
