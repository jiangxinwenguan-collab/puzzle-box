# 豬隊友大逃亡的 3D 產圖程式
遊戲裡的 `tex/pig-*.webp` 都是這裡用 Blender（bpy，Cycles CPU）算出來的，沒有外部素材。
1. 把這個資料夾複製到 `/tmp/bl`，建 venv `/tmp/bl/v`，`pip install bpy pillow numpy`，建 `/tmp/bl/out`。
2. `pig.py <零件名…>`、`prop.py`、`bg.py f0…f4 m0…m4`、`ter.py 0…4`（一次只跑一支，全部約 40 分鐘）。
   `deco.py`（地板裝飾、菜刀、告示牌）、`fire.py`（火焰，直接寫進 tex/）、`liq.py 0…4`（液體，一個場景 16 張）。
3. `compile.py`：描邊、排圖集、寫進 `tex/`，並更新 `app/26x1b-pig-tex.js` 的座標表。
4. `node tools/build.js`。
場景編號：0 冷藏庫、1 砧板台、2 爐火區、3 點心坊、4 後巷。
