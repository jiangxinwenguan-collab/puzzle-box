# 選手、觀眾、擂台材質（衝衝淘汰賽、碰碰擂台、大螢幕版）

程式端在 `app/26r1-race-show.js`（SHOW）：選手＝`scene/mascot.bin`，材質＝`scene/show-c.webp`（顏色）＋`show-n.webp`（法線、粗糙度），觀眾＝`scene/show-crowd.webp`。

```
pip install numpy scipy scikit-image pillow
python3 -I chars.py out        # 十隻選手：有號距離場捏形狀 → 網格、骨頭權重、毛色，輸出 mascot.bin（約 35 秒）
python3 -I mats.py tx out      # 12 種 Poly Haven 材質併成一張，輸出 show-c.webp、show-n.webp
cp out/mascot.bin out/show-*.webp ../../scene/ && node ../build.js
```

- 改角色：`chars.py` 裡每隻一段（形狀、顏色、毛長）；動作在 SHOW 的 `pose()`，不在檔案裡。
- 觀眾圖：合輯自己的紙娃娃引擎畫的 48 人 × 2 動作（站著看、歡呼），16×6 格。
- 材質來源（Poly Haven，CC0）：leather_white、rough_linen、wood_floor_deck、weathered_brown_planks、metal_plate、rubberized_track、marble_cliff_02、rock_face_03、cliff_side、brushed_concrete、blue_metal_plate、hinoki_planks。
