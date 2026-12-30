# 假裝我不在：立體場景的產生程式

`hide/` 裡的場景檔都是這裡用 Blender（`bpy` 5.1，Cycles）先把光算好，再壓成遊戲看得懂的格式。

## 素材來源
- 家具、小物、木紋、磁磚等模型與材質，還有柑仔店對街的照片（`urban_alley_01`）：全部來自 [Poly Haven](https://polyhaven.com)，授權 CC0，可自由使用。
- 銀杏壁紙、地毯、零食包裝、海報、抽籤板、角色、噴瓶：自己畫、自己做的（`pat.py`、`pat1.py`、`body.py`、`hk.py` 的 `tool()`）。

## 重做場景
1. 找一個空資料夾，放進 `src/` 的內容：`*.py` 放 `src/`，`dl*.py`、`go2.sh` 放最外層。
2. 建 venv `v`，`pip install bpy pillow numpy`。
3. 用 `dl.py`、`dl2.py`、`dlh.py` 抓素材到 `assets/`（模型 `m/`、材質 `t/`、全景 `h/`）。
4. `python src/body.py`（角色），`bash go2.sh m0 512`、`bash go2.sh m1 512`（一張約 5 分鐘，RTX 3060 Ti）。
5. 回到合輯：`node tools/hide3d/pack.mjs <那個資料夾>/out`，再跑 `node tools/build.js`。

新增場景：照 `m1.py` 寫 `m2.py`，烘好後在 `app/26y2-hide.js` 的 `MAPS` 加一行，並放一張 `tex/hide-m2.webp`。
