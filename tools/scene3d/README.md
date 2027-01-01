# 實景底圖（scene/）怎麼做的

`scene/*.webp` 是遊戲盤面外圍、牌桌、舞台的背景圖；`scene/d-*.webp` 是 512 見方的灰階細紋（中間值＝不變），疊在程式畫的場景上。
程式端在 `app/28x0-fx-plate.js`：要換哪款遊戲的背景，改 `TAB`（或聚會遊戲的 `PSC`，在 `app/26t0-party-kit.js`）就好。

## 重做或加一張

```
mkdir -p /tmp/bl/o && python3 -m venv /tmp/bl/v && /tmp/bl/v/bin/pip install bpy pillow numpy   # bpy 就是 Blender，不用另外裝
cd tools/scene3d
/tmp/bl/v/bin/python tops.py tea          # 俯視桌面、地面（一張約 30～60 秒，只用 CPU）→ /tmp/bl/o/tea.webp
/tmp/bl/v/bin/python pano.py bank       # 全景照片裁成直式
/tmp/bl/v/bin/python felts.py && /tmp/bl/v/bin/python felt_tone.py   # 六色牌桌
/tmp/bl/v/bin/python det.py               # 細紋
cp /tmp/bl/o/tea.webp ../../scene/ && node ../build.js
```

- 底圖 800×1800，對應遊戲座標 400×900。高度不足 900 的手機：上半貼上緣、下半貼下緣，所以中間不要放重要的東西，道具放上下兩端。
- `pf.py out.jpg 代號…` 可以先看全景照片長什麼樣、角度幾度。
- 圖還沒下載好或離線抓不到時，遊戲會自動用原本程式畫的場景。

## 整張重做的場景（v183）

```
pip install bpy pillow numpy opencv-python-headless && python3 fetch_big.py      # 素材到 /tmp/bl
# 尋寶小鎮：八款房子、樹、攤位、路燈、橋（d 白天、s 雪、n 夜），一張約 7 秒
for m in d s n; do python3 -I town.py h0,h1,h2,h3,h4,h5,h6,h7,t0,t1,t2,t3,t4,s0,s1,s2,l0,b0 $m F$m 400 40; python3 -I town_pack.py F$m ../../scene/town-$m.webp; done
# 射箭對決遠景：0 夕陽峽谷、1 月夜雪山、2 晨霧石林（先用 260 8 看小圖，定稿 800 40，一張 2～5 分鐘）
python3 -I archery.py 0 A 800 40 && python3 -I archery_mix.py 0 A arc-0.jpg
# 滿壘時刻球場：bat 打擊視角、mnd 投球視角；第三個數字 1＝觀眾歡呼的第二張（只用上半截）
python3 -I ninth.py bat N 0 800 32 && python3 -I ninth_mix.py bat N 0 nb-bat.jpg
```

- 圖集版面：房子 400×400 一格共 8 格，第三列樹 5 格＋路燈（220），第四列攤位 3 格＋橋（280）。加房子款式：`town.py` 的 `house(k)`，再改 `app/28ye-fx-games7.js` 的 `town()`。
- 球場照遊戲座標建（本壘 0,0、中外野 +z），鏡頭數字要跟 `app/26va1-baha-ninth.js` 的 `cam` 一致，地平線固定在 bat 320、mnd 250。
- 選手與擂台材質在 `tools/show3d/`。
## 棋子、方塊、道具（scene/s-*.webp）

`piece.py` 是造型工具（圓角方塊、車床、圓管、星形、木頭石頭金屬玻璃材質），`sh_*.py` 是每個造型，`sheets.py` 負責算圖、併圖、寫登記表 `app/28x1b-fx-photo-list.js`。

```
cd tools/scene3d && pip install bpy pillow
TH=2 python3 sheets.py block only=tyblk sm=20   # 先看一個造型（小圖在 /tmp/bl/p/）
python3 sheets.py --pack block                  # 併圖並寫登記表，再 node ../build.js
```

- 造型代號就是遊戲裡 `SOLID.strip` 的第一個參數；登記了就自動換成實拍圖，遊戲程式不用改（`app/28x1a-fx-photo.js`）。
- 可換色的造型（`t=True`、材質用 `tint()`）只要算一次，遊戲裡要什麼顏色就乘什麼顏色。
- 一次全部重算：每個 `sheets.py <名字>` 前面加 `SHARD=0/4 SKIP=1`（分四份同時跑、算過的跳過），四核約一小時；再 `sheets.py --pack`。
- 小圖上太暗、太小的，不用重算，改 `sheets.py` 的 `TUNE`（提亮、放大）再併圖。
- 金屬不要用全金屬（縮到 40 點會發黑），`gold()`、`brass()` 已留四成本色。
- 分類：a 方塊六角、b 瓷磚小物、c 石頭水管、d 營地小島大樓、e 收集品果凍、f 車子人物、g 機關鏡子、h 甜點車站公車、p 聚會道具（網頁元件，樣式在 `app/28x1d-fx-party-real.js`）。
- 消掉時要碎開：`PHO.smash(S.fx, 圖, x, y, 半徑)`。

## 素材來源

全部來自 [Poly Haven](https://polyhaven.com)，授權 CC0（公有領域、可商用、免標示）。

- 全景照片：circus＝circus_arena、cinema＝cinema_hall、bank＝bank_vault、machine＝boiler_room、music＝music_hall_01、bund＝shanghai_bund、saloon＝cowboy_town_saloon、milky＝dikhololo_night
- 材質：asphalt_02、black_walnut_veneer_02、brown_leather、brown_mud_dry、brown_planks_05、brown_planks_07、castle_brick_02_red、coast_sand_01、coast_sand_rocks_02、cobblestone_floor_08、concrete_floor_02、concrete_pavement、dark_wood、floral_jacquard、forest_ground_04、forest_leaves_03、gingham_check、herringbone_parquet、hessian_230、knitted_fleece、large_sandstone_blocks_01、leafy_grass、marble_01、medieval_blocks_05、metal_plate、metal_plate_02、mossy_cobblestone、oak_veneer_01、quatrefoil_jacquard_fabric、rock_wall_10、rosewood_veneer1、rough_linen、rusty_metal_02、slate_floor_02、snow_02、sparse_grass、terracotta_floor_tiles、velour_velvet、walnut_veneer、weathered_brown_planks、weathered_planks、white_oak_veneer、white_plaster_02、wood_floor_worn
- v183 材質：baseball_playground、brick_wall_10、brushed_concrete、clay_roof_tiles_02、cliff_side、grey_roof_tiles、leafy_grass、old_stone_wall_02、painted_plaster_wall、rock_face_03、roof_slates_02、thatch_roof_angled、weathered_planks、white_planks_clean；模型 fir_tree_01、quiver_tree_02、tree_small_02；天空 kloofendal_misty_morning_puresky、qwantani_moonrise_puresky、qwantani_sunset_puresky
- 棋子道具另外用到的材質：aerial_grass_rock、brick_wall_001、clay_plaster、coast_sand_05、concrete_floor_worn_001、farm_soil、marble_cliff_03、moon_flat_macro_01、palm_tree_bark、pine_bark、rock_08、rock_boulder_dry、rough_block_wall、rusty_metal_04、white_maple_veneer、white_plaster_rough_01、white_stucco；模型 wooden_lantern_01
- 模型：adjustable_wrench、ammo_box、antique_ceramic_vase_01、binder_notebook、book_encyclopedia_set_01、brass_candleholders、brass_diya_lantern、brass_goblets、brass_pot_01、brass_pot_02、brass_vase_03、cardboard_box_01、carrot_cake、carved_wooden_elephant、carved_wooden_plate、chemistry_set、chinese_stool、cigarette_case、coast_land_rocks_02、coast_land_rocks_04、coast_rocks_01、coast_rocks_03、combination_wrench、croissant、dry_branches_medium_01、fern_02、fir_sapling、fir_sapling_medium、fire_hydrant、fish_knife、food_apple_01、food_avocado_01、food_ginger_01、food_lime_01、food_lychee_01、food_pears_asian_01、food_pomegranate_01、garden_gloves_01、garden_sprinkler_01、hand_plane_no4、hand_truck、handsaw_wood、hatchet、industrial_storage_cart、jug_01、lemon、lifebuoy、mantel_clock_01、measuring_tape_01、metal_toolbox、namaqualand_boulder_03、namaqualand_boulder_05、old_military_crate、ornate_medieval_dagger、ornate_medieval_mace、periwinkle_plant、picke_dirty_01、pipe_wrench、planter_pot_clay、plastic_crate_01、pliers、pot_enamel_01、potted_plant_01、potted_plant_02、potted_plant_04、rock_07、rock_09、rock_moss_set_01、rock_moss_set_02、round_spectacles、sand_rocks_small_01、screwdrivers_02、seadogs_compass、shrub_02、shrub_03、shrub_04、small_oil_can_01、stationery_supplies、stone_fire_pit、strawberry_chocolate_cake、sweet_potato、tea_set_01、throw_pillows_01、tongue_groove_pliers、treasure_chest、tree_stump_01、trowel_01、vintage_binocular、vintage_hand_drill、vintage_pocket_watch、watering_can_metal_01、wicker_basket_01、wicker_basket_02、wooden_bowl_01、wooden_bowl_02、wooden_broom、wooden_bucket_01、wooden_bucket_02、wooden_candlestick、wooden_crate_01、wooden_crate_02、wooden_cutting_board、wooden_hammer_01、wooden_lantern_01、wooden_spoon、yellow_onion
