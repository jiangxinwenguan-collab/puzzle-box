# 破銅爛鐵小隊的圖和平衡

全部在雲端就能做：`pip install bpy pillow numpy`，模型、材質、環境光都來自 Poly Haven（CC0）。

1. `python3 fetch.py`：下載模型到 `/tmp/bl/m`
2. `python3 sprites.py`：算角色、武器、怪物、頭目、裝備（105 張，透明背景）到 `/tmp/bl/s`
3. `python3 scenes.py`：算十段路的背景（左右可以接起來）到 `/tmp/bl/b`
4. `python3 pack.py`：併成 `scene/junk-*.webp`，座標寫進 `app/26zj2a-junk-atlas.js`

- 背景：6.56 公尺寬＝畫面 800 單位，1 公尺＝122 單位；走路線離圖片底邊 0.35 公尺。頂樓、工地、海邊、回收場的天空是透明的，由程式畫。
- 圖名：`h-` 角色、`w-` 武器、`e-` 怪物、`b-` 頭目、`i-` 其他裝備。身體沒有眼睛手腳，接點寫在 `26zj2b` 的 `RG`（角色）、`ER`／`BR`（怪物、頭目）。
- 平衡：`node tools/junk3d/sim.js 12 quiet`。目前第一次回爐約一個半小時，12 小時約到第 149 站、回爐 10 次。
