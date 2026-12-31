# 假裝我不在：立體場景的產生程式

`hide/` 裡的場景檔都是這裡用 Blender（`bpy` 5.1，Cycles）先把光算好，再壓成遊戲看得懂的格式。

## 素材來源
- 家具、小物、木紋、磁磚等模型與材質，還有柑仔店對街的照片（`urban_alley_01`）：全部來自 [Poly Haven](https://polyhaven.com)，授權 CC0，可自由使用。
- 銀杏壁紙、地毯、零食包裝、海報、抽籤板、角色、噴瓶：自己畫、自己做的（`pat.py`、`pat1.py`、`body.py`、`hk.py` 的 `tool()`）。
- 羅浮宮：建築、獅身人面像、女像柱與勝利女神的身體和翅膀、人形棺、石碑、皇冠、展示櫃都是自己做的（`m2.py`、`pat2.py`）；石像的頭取自 Poly Haven `marble_bust_01`。
- 羅浮宮雕像館、埃及館、繪畫館：建築、石馬、石獅、法老像、石柱、石棺、彩繪墓室的牆、紅廳天花板都是自己做的（`m3.py`～`m5.py`、`pat3.py`）；銅像、樹幹、小物來自 Poly Haven。
- 便利商店：店面、貨架、商品包裝、雜誌、招牌、窗外夜景全部自己畫、自己做（`m6.py`、`pat4.py`）。「月亮超商」和所有商品名都是編的，沒有真實品牌。
- 老餐廳：建築、桌椅、餐具、彩色玻璃、花磚、磚畫、酒標自己畫、自己做（`m7.py`、`pat5.py`），原創的一間，不是哪家店；蛋糕、可頌、酒桶、鍋子、收銀機等小物來自 Poly Haven。
- 羅浮宮牆上的畫：大都會美術館 Open Access（CC0），清單在最下面。不是羅浮宮實際掛的那幾幅。

## 參考照片（只拿來看，沒有放進遊戲）
- 大畫廊：[1](https://commons.wikimedia.org/wiki/File:Int%C3%A9rieur_de_la_Grande_Galerie_du_Louvre.jpg)、[2](https://commons.wikimedia.org/wiki/File:Grande_Galerie_du_Louvre_(29998171360).jpg)、[天花板](https://commons.wikimedia.org/wiki/File:Ceiling_of_the_Grande_Galerie,_Louvre,_Paris.jpg)
- 金色長廊：[1](https://commons.wikimedia.org/wiki/File:Display_case_in_the_Galerie_d%27Apollon_(01).jpg)
- 女像柱廳：[1](https://commons.wikimedia.org/wiki/File:Salle_des_Cariatides_in_Paris-Louvre.jpg)
- 獅身人面像：[1](https://commons.wikimedia.org/wiki/File:Great_Sphinx_of_Tanis,_Paris_alt.jpg)、[2](https://commons.wikimedia.org/wiki/File:Great_Sphinx_Tanis_Louvre,_Paris.jpg)
- 雕像館（馬利中庭、皮傑中庭）：[1](https://commons.wikimedia.org/wiki/File:Louvre-CourMarly.jpg)、[2](https://commons.wikimedia.org/wiki/File:Canopy_of_the_Marly_inner_courtyardsof_the_Louvre_museum_(1).jpg)、[3](https://commons.wikimedia.org/wiki/File:Cour_Marly_(27678589739).jpg)、[4](https://commons.wikimedia.org/wiki/File:Cour_Marly_(31397952316).jpg)、[5](https://commons.wikimedia.org/wiki/File:Cour_Marly_and_one_of_the_Marly_horses.jpg)、[6](https://commons.wikimedia.org/wiki/File:Cour_Puget,_Louvre_23_November_2006.jpg)、[7](https://commons.wikimedia.org/wiki/File:Cour_Puget_(300120180).jpg)、[8](https://commons.wikimedia.org/wiki/File:Cour_Puget_2,_Palais_du_Louvre,_Paris_25_April_2012.jpg)、[9](https://commons.wikimedia.org/wiki/File:Cour_Puget,_Louvre_Museum,_Paris_28_May_2017.jpg)
- 埃及館：[1](https://commons.wikimedia.org/wiki/File:Egyptian_antiquities_in_the_Louvre_-_Room_12_D20141107.jpg)、[2](https://commons.wikimedia.org/wiki/File:Egyptian_antiquities_in_the_Louvre,_room_324_(2941218856).jpg)、[3](https://commons.wikimedia.org/wiki/File:Egyptian_statues_in_the_Louvre,_Room_324_(730).jpg)、[4](https://commons.wikimedia.org/wiki/File:Lion_du_S%C3%A9rap%C3%A9um,_N_432_A_(134).jpg)、[5](https://commons.wikimedia.org/wiki/File:Crypte_d%27Osiris_(Louvre).jpg)、[6](https://commons.wikimedia.org/wiki/File:Ancient_Egypt_Stone_Hieroglyphic_Reliefs_(28128742090).jpg)、[7](https://commons.wikimedia.org/wiki/File:Louvre_Egyptologie_-_Vases_Ramses_II.jpg)
- 繪畫館（紅廳、麥迪奇畫廊）：[1](https://commons.wikimedia.org/wiki/File:P1080650_Louvre_salle_rwk.JPG)、[2](https://commons.wikimedia.org/wiki/File:Louvre_-_panoramio_-_anibal_amaro_(5).jpg)、[3](https://commons.wikimedia.org/wiki/File:Louvre_Gallery_(5987329572).jpg)、[4](https://commons.wikimedia.org/wiki/File:Room_75,_Louvre_Museum,_25_September_2019.jpg)、[5](https://commons.wikimedia.org/wiki/File:Salle_Daru_(29663932033).jpg)、[6](https://commons.wikimedia.org/wiki/File:Salle_Daru_du_Louvre_(30612872064).jpg)、[7](https://commons.wikimedia.org/wiki/File:0_Galerie_M%C3%A9dicis_-_Louvre_-_Paris_Jul_1983.JPG)、[8](https://commons.wikimedia.org/wiki/File:Flanders_exposition_at_the_Richelieu_wing_of_the_Louvre.jpg)、[9](https://commons.wikimedia.org/wiki/File:Galerie_M%C3%A9dicis_(Palais_du_Louvre)_2012-10-08.jpg)、[10](https://commons.wikimedia.org/wiki/File:Galerie_M%C3%A9dicis_in_the_Louvre_Museum,_2019_82.jpg)
- 便利商店：[1](https://commons.wikimedia.org/wiki/File:7-Eleven_inside_MRT_station_Taoyuan_May_2026.jpg)、[2](https://commons.wikimedia.org/wiki/File:711%E5%90%83%E5%AE%8C%E7%9A%84%E4%BE%BF%E7%95%B6%E5%9E%83%E5%9C%BE.jpg)、[3](https://commons.wikimedia.org/wiki/File:An_Open_Refrigerated_Display_Cases_in_a_7-11_Store_in_Taiwan.jpg)、[4](https://commons.wikimedia.org/wiki/File:In_a_7-Eleven_store_in_Taichung.jpg)、[5](https://commons.wikimedia.org/wiki/File:An_old_man_got_Quintuple_Stimulus_Vouchers_at_FamilyMart_Futai_Store_cashier_20211008.jpg)、[6](https://commons.wikimedia.org/wiki/File:Bottled_Water_Boxes_Stacked_at_Family_Mart_Xindong_Store_20150820.jpg)、[7](https://commons.wikimedia.org/wiki/File:COVID_19_pandemic_-_Asia_-_034.jpg)、[8](https://commons.wikimedia.org/wiki/File:COVID_19_pandemic_-_Asia_-_091.jpg)、[9](https://commons.wikimedia.org/wiki/File:FamilyMart_Futai_Store_cashier_20221001.jpg)、[10](https://commons.wikimedia.org/wiki/File:Hot_Food_and_Non-Food_Products_in_FamilyMart.JPG)、[11](https://commons.wikimedia.org/wiki/File:Interior_of_FamilyMart_Sendong_Store_20161019.jpg)、[12](https://commons.wikimedia.org/wiki/File:People_waiting_at_FamilyMart_Futai_Store_cashier_20231113.jpg)、[13](https://commons.wikimedia.org/wiki/File:2024_%E3%82%B3%E3%83%B3%E3%83%93%E3%83%8B%E3%81%AE%E9%9B%91%E8%AA%8C%E3%82%B3%E3%83%BC%E3%83%8A%E3%83%BC%E3%81%84%E3%81%9A%E3%82%8C%E7%84%A1%E3%81%8F%E3%81%AA%E3%82%8B%E3%82%93%E3%81%98%E3%82%83%E3%81%AA%E3%81%84%E3%81%8B%E3%81%A8%E6%80%9D%E3%81%86_(53893395753).jpg)、[14](https://commons.wikimedia.org/wiki/File:Binnenkant_gemakswinkel_Seven_Eleven_in_Honjo_1-ch%C5%8Dme,_-12_oktober_2018.jpg)、[15](https://commons.wikimedia.org/wiki/File:Lunches_of_Seven-Eleven.jpg)、[16](https://commons.wikimedia.org/wiki/File:Prepared_Food_at_7-Eleven,_Tokyo_(230640214).jpg)、[17](https://commons.wikimedia.org/wiki/File:Asahi_Beer_Products_at_FamilyMart_Moriguchi_Station_East.jpg)、[18](https://commons.wikimedia.org/wiki/File:Muji_2012_(8158320011).jpg)、[19](https://commons.wikimedia.org/wiki/File:Tokyo_(49372531086).jpg)、[20](https://commons.wikimedia.org/wiki/File:Underwear_in_Japan_2011_(5770272690).jpg)、[21](https://commons.wikimedia.org/wiki/File:7-11_selling_all_kinds_of_snacks_in_Taiwan.jpg)、[22](https://commons.wikimedia.org/wiki/File:7-Eleven_store_in_Taiwan_2008.jpg)、[23](https://commons.wikimedia.org/wiki/File:7-Eleven_Zhengtang_Store_cashier_and_socially_distancing_(51693225962).jpg)、[24](https://commons.wikimedia.org/wiki/File:CTBC_Bank_ATM_and_7-Eleven_Dongji_Store_cold_beverage_refrigerator_20240329.jpg)、[25](https://commons.wikimedia.org/wiki/File:Interior_of_7-Eleven_Chaofu_Store_in_New_Year_Eve_20151231.jpg)
- 老餐廳（巴黎老餐廳、專業廚房、酒窖）：[1](https://commons.wikimedia.org/wiki/File:Le_Train_Bleu_-_Flickr_-_kkmarais.jpg)、[2](https://commons.wikimedia.org/wiki/File:Kitchen_at_CIA_Copia.jpg)、[3](https://commons.wikimedia.org/wiki/File:Meals_on_Wheels_kitchen,_Fairfield.jpg)、[4](https://commons.wikimedia.org/wiki/File:Copped_Hall_wine_cellar,_Epping,_Essex,_England_02.jpg)、[5](https://commons.wikimedia.org/wiki/File:Cantina_Kasher_Piccola_Gerusalemme_Pitigliano.jpg)、[6](https://commons.wikimedia.org/wiki/File:Bouillon_Chartier_-2.JPG)、[7](https://commons.wikimedia.org/wiki/File:Chartier_Bouillon_Parisien_restaurant.JPG)、[8](https://commons.wikimedia.org/wiki/File:Chez_Chartier_2.JPG)、[9](https://commons.wikimedia.org/wiki/File:Chez_Chartier_3.JPG)、[10](https://commons.wikimedia.org/wiki/File:Paris_Chartier_1304.jpg)、[11](https://commons.wikimedia.org/wiki/File:Une_vue_de_l%27int%C3%A9rieur_Bouillon_Chartier_Grands_Boulevards_(ao%C3%BBt_2023).JPG)、[12](https://commons.wikimedia.org/wiki/File:Bouillon_Racine,_3_rue_Racine,_Paris_6e.jpg)、[13](https://commons.wikimedia.org/wiki/File:Paris_Boullion_Camille_Chartier.JPG)、[14](https://commons.wikimedia.org/wiki/File:Brasserie_Bofinger_(16083013427).jpg)、[15](https://commons.wikimedia.org/wiki/File:Bouillon_Julien_1122024.jpg)、[16](https://commons.wikimedia.org/wiki/File:Bouillon_Julien_1509560.jpg)、[17](https://commons.wikimedia.org/wiki/File:Brasserie_Julien_01.jpg)、[18](https://commons.wikimedia.org/wiki/File:Brasserie_Julien_02.jpg)、[19](https://commons.wikimedia.org/wiki/File:Brasserie_Julien_03.jpg)、[20](https://commons.wikimedia.org/wiki/File:Brasserie_Julien_04.jpg)

## 重做場景
1. 找一個空資料夾，放進 `src/` 的內容：`*.py` 放 `src/`，`dl*.py`、`go2.sh` 放最外層。
2. 建 venv `v`，`pip install bpy pillow numpy`。
3. 用 `dl.py`、`dl2.py`、`dl3.py`、`dl5.py`、`dlh.py` 抓素材到 `assets/`（模型 `m/`、材質 `t/`、全景 `h/`）。
4. `python src/body.py`（角色），`bash go2.sh m0 512`、`bash go2.sh m1 512`、`bash go2.sh m2 512`，`m3`～`m7` 也一樣（一張約 5 分鐘，RTX 3060 Ti）。
   `kit2.py`、`kit3.py` 是從 `m2.py`、`m3.py` 切出來的共用零件，改了那兩個檔要再跑 `mk2.py`、`mk3.py`。
5. `python src/mk_low.py <那個資料夾>/out/m0 …` 做手機用的縮小貼圖。回到合輯：`node tools/hide3d/pack.mjs <那個資料夾>/out`，再跑 `node tools/build.js`。

小場地：`bash go2.sh m7s 512`（名稱最後加 `s`）。同一個場景照 `crop.py` 的 `CUT` 表切出一塊、門洞補上關著的門，再單獨打光；沒開的廳不會下載也不會計算。遊戲裡是 `MAPS` 那一行的 `s:{…}`。切線要避開樓梯，切完用俯視圖確認每個地方都走得到。

新增場景：照 `m7.py` 寫 `m8.py`，烘好後在 `app/26y2-hide.js` 的 `MAPS` 加一行，並放一張 `tex/hide-m8.webp`。

## 畫作清單（大都會美術館，CC0）
- Rosa Bonheur, *The Horse Fair* — https://www.metmuseum.org/art/collection/search/435702
- Canaletto (Giovanni Antonio Canal), *Piazza San Marco* — https://www.metmuseum.org/art/collection/search/435839
- Annibale Carracci, *The Coronation of the Virgin* — https://www.metmuseum.org/art/collection/search/435853
- Jean Siméon Chardin, *Soap Bubbles* — https://www.metmuseum.org/art/collection/search/435888
- Honoré Daumier, *The Third-Class Carriage* — https://www.metmuseum.org/art/collection/search/436095
- Gerard David, *The Rest on the Flight into Egypt* — https://www.metmuseum.org/art/collection/search/436101
- Jacques Louis David, *The Death of Socrates* — https://www.metmuseum.org/art/collection/search/436105
- Jacques Louis David, *Antoine Laurent Lavoisier (1743–1794) and Marie Anne Lavoisier (Marie Anne Pierrette Paulze, 1758–1836)* — https://www.metmuseum.org/art/collection/search/436106
- El Greco (Domenikos Theotokopoulos), *View of Toledo* — https://www.metmuseum.org/art/collection/search/436575
- Guercino (Giovanni Francesco Barbieri), *Samson Captured by the Philistines* — https://www.metmuseum.org/art/collection/search/436603
- Georges de La Tour, *The Fortune-Teller* — https://www.metmuseum.org/art/collection/search/436838
- Georges de La Tour, *The Penitent Magdalen* — https://www.metmuseum.org/art/collection/search/436839
- Nicolas de Largillierre (or Largillière), *André François Alloys de Theys d'Herculais (1692–1779)* — https://www.metmuseum.org/art/collection/search/436847
- Sir Thomas Lawrence, *Elizabeth Farren (born about 1759, died 1829), Later Countess of Derby* — https://www.metmuseum.org/art/collection/search/436851
- Fra Filippo Lippi, *Portrait of a Woman with a Man at a Casement* — https://www.metmuseum.org/art/collection/search/436896
- Edouard Manet, *The Spanish Singer* — https://www.metmuseum.org/art/collection/search/436944
- Edouard Manet, *Young Lady in 1866* — https://www.metmuseum.org/art/collection/search/436964
- Luis Meléndez, *The Afternoon Meal (La Merienda)* — https://www.metmuseum.org/art/collection/search/437053
- Jean-François Millet, *Haystacks: Autumn* — https://www.metmuseum.org/art/collection/search/437097
- Nicolas Poussin, *The Abduction of the Sabine Women* — https://www.metmuseum.org/art/collection/search/437329
- Rembrandt (Rembrandt van Rijn), *Self-Portrait* — https://www.metmuseum.org/art/collection/search/437397
- Hyacinthe Rigaud, *Portrait of a General Officer* — https://www.metmuseum.org/art/collection/search/437463
- Hyacinthe Rigaud, *Louis XV (1710–1774) as a Child* — https://www.metmuseum.org/art/collection/search/437464
- Hans Memling, *The Annunciation* — https://www.metmuseum.org/art/collection/search/437490
- Peter Paul Rubens, *Rubens, Helena Fourment (1614–1673), and Their Son Frans (1633–1678)* — https://www.metmuseum.org/art/collection/search/437532
- Jan Steen, *Merry Company on a Terrace* — https://www.metmuseum.org/art/collection/search/437749
- Joseph Mallord William Turner, *Whalers* — https://www.metmuseum.org/art/collection/search/437854
- Johannes Vermeer, *Study of a Young Woman* — https://www.metmuseum.org/art/collection/search/437879
- Johannes Vermeer, *Young Woman with a Water Pitcher* — https://www.metmuseum.org/art/collection/search/437881
- Antoine Watteau, *Mezzetin* — https://www.metmuseum.org/art/collection/search/437926
- Valentin de Boulogne, *Lute Player* — https://www.metmuseum.org/art/collection/search/439933
- Georges Seurat, *Study for "A Sunday on La Grande Jatte"* — https://www.metmuseum.org/art/collection/search/437658
- Giovanni Battista Tiepolo, *The Apotheosis of the Spanish Monarchy* — https://www.metmuseum.org/art/collection/search/437792
- Jacob de Wit, *Allegory of the Arts* — https://www.metmuseum.org/art/collection/search/437946
- Jacob de Wit, *Allegory of Government: Wisdom Defeating Discord* — https://www.metmuseum.org/art/collection/search/437948
- Giovanni Battista Tiepolo, *The Glorification of the Barbaro Family* — https://www.metmuseum.org/art/collection/search/437798
- Emanuel Leutze, *Washington Crossing the Delaware* — https://www.metmuseum.org/art/collection/search/11417
- Frederic Edwin Church, *Heart of the Andes* — https://www.metmuseum.org/art/collection/search/10481
- Albert Bierstadt, *The Rocky Mountains, Lander's Peak* — https://www.metmuseum.org/art/collection/search/10154
- Giovanni Battista Tiepolo, *Allegory of the Planets and Continents* — https://www.metmuseum.org/art/collection/search/437790
- Pieter Bruegel the Elder, *The Harvesters* — https://www.metmuseum.org/art/collection/search/435809
- Vincent van Gogh, *Wheat Field with Cypresses* — https://www.metmuseum.org/art/collection/search/436535
- Edouard Manet, *Boating* — https://www.metmuseum.org/art/collection/search/436947
- Velázquez (Diego Rodríguez de Silva y Velázquez), *Juan de Pareja (ca. 1608–1670)* — https://www.metmuseum.org/art/collection/search/437869
- Joseph Mallord William Turner, *Venice, from the Porch of Madonna della Salute* — https://www.metmuseum.org/art/collection/search/437853
- Goya (Francisco de Goya y Lucientes), *Manuel Osorio Manrique de Zuñiga (1784–1792)* — https://www.metmuseum.org/art/collection/search/436545
- Thomas Cole, *View from Mount Holyoke, Northampton, Massachusetts, after a Thunderstorm—The Oxbow* — https://www.metmuseum.org/art/collection/search/10497
- Winslow Homer, *The Gulf Stream* — https://www.metmuseum.org/art/collection/search/11122
- John Singer Sargent, *Madame X (Virginie Amélie Avegno Gautreau)* — https://www.metmuseum.org/art/collection/search/12127
- Rembrandt (Rembrandt van Rijn), *Aristotle with a Bust of Homer* — https://www.metmuseum.org/art/collection/search/437394
- Asher Brown Durand, *The Beeches* — https://www.metmuseum.org/art/collection/search/10786
- Camille Corot, *A Woman Reading* — https://www.metmuseum.org/art/collection/search/435991
- Vincent van Gogh, *Cypresses* — https://www.metmuseum.org/art/collection/search/437980
