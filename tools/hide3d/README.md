# 假裝我不在：立體場景的產生程式

`hide/` 裡的場景檔都是這裡用 Blender（`bpy` 5.1，Cycles）先把光算好，再壓成遊戲看得懂的格式。

## 素材來源
- 家具、小物、木紋、磁磚等模型與材質，還有柑仔店對街的照片（`urban_alley_01`）：全部來自 [Poly Haven](https://polyhaven.com)，授權 CC0，可自由使用。
- 銀杏壁紙、地毯、零食包裝、海報、抽籤板、角色、噴瓶：自己畫、自己做的（`pat.py`、`pat1.py`、`body.py`、`hk.py` 的 `tool()`）。
- 羅浮宮：建築、獅身人面像、女像柱與勝利女神的身體和翅膀、人形棺、石碑、皇冠、展示櫃都是自己做的（`m2.py`、`pat2.py`）；石像的頭取自 Poly Haven `marble_bust_01`。
- 羅浮宮牆上的畫：大都會美術館 Open Access（CC0），清單在最下面。不是羅浮宮實際掛的那幾幅。

## 羅浮宮的參考照片（只拿來看，沒有放進遊戲）
- 大畫廊：[1](https://commons.wikimedia.org/wiki/File:Int%C3%A9rieur_de_la_Grande_Galerie_du_Louvre.jpg)、[2](https://commons.wikimedia.org/wiki/File:Grande_Galerie_du_Louvre_(29998171360).jpg)、[天花板](https://commons.wikimedia.org/wiki/File:Ceiling_of_the_Grande_Galerie,_Louvre,_Paris.jpg)
- 金色長廊：[1](https://commons.wikimedia.org/wiki/File:Display_case_in_the_Galerie_d%27Apollon_(01).jpg)
- 女像柱廳：[1](https://commons.wikimedia.org/wiki/File:Salle_des_Cariatides_in_Paris-Louvre.jpg)
- 獅身人面像：[1](https://commons.wikimedia.org/wiki/File:Great_Sphinx_of_Tanis,_Paris_alt.jpg)、[2](https://commons.wikimedia.org/wiki/File:Great_Sphinx_Tanis_Louvre,_Paris.jpg)

## 重做場景
1. 找一個空資料夾，放進 `src/` 的內容：`*.py` 放 `src/`，`dl*.py`、`go2.sh` 放最外層。
2. 建 venv `v`，`pip install bpy pillow numpy`。
3. 用 `dl.py`、`dl2.py`、`dl3.py`、`dlh.py` 抓素材到 `assets/`（模型 `m/`、材質 `t/`、全景 `h/`）。
4. `python src/body.py`（角色），`bash go2.sh m0 512`、`bash go2.sh m1 512`、`bash go2.sh m2 512`（一張約 5 分鐘，RTX 3060 Ti）。
5. 回到合輯：`node tools/hide3d/pack.mjs <那個資料夾>/out`，再跑 `node tools/build.js`。

新增場景：照 `m1.py` 寫 `m3.py`，烘好後在 `app/26y2-hide.js` 的 `MAPS` 加一行，並放一張 `tex/hide-m3.webp`。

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
