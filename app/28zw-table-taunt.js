/* ===== 牌桌嘴砲：打字罵電腦，電腦會回嘴 TAUNT =====
   有電腦對手的棋牌桌，上方返回鍵旁邊多一顆對話鈕：可以自己打字，也有現成短句。
   - 打的字只在這支手機上算，不存、不傳；連線房間裡也只有自己看得到。回嘴全部是這裡寫好的句子，不連外面的服務。
   - 聚會桌（PT）直接讀座位；畫布遊戲（大老二、巷口麻將、暗棋、三城暗牌）由遊戲回傳的 _tk() 提供：
       {nm:[電腦名字], at:i=>[x,y] 泡泡位置（400 寬座標）, n:[剩幾張], own:桌上的牌是第幾家出的, out:我這輪不能出, sc:[分數], me:我的分數, pre:還沒開打, my:我的泡泡位置（沒給就放中間偏下）}
   - 加新棋牌遊戲：在 KIND 補一個 id；畫布遊戲再補 _tk。加句子：往 talk() 裡加，一格裡用 | 分開。 */
const TAUNT=(()=>{
const KIND={bigtwo:'card',pbig2:'card',psevens:'card',pcolor:'card',poldmaid:'card',predten:'card',psnap:'card',thirteen:'card',holdem:'chip',mahjong:'mj',pmj:'mj',pxq:'chess',pgomo:'chess',pdark:'chess',darkchess:'chess',pliar:'dice',tricity:'card'};
/* 每個電腦一種個性；沒列到的用名字算一個固定的 */
const WHO={smug:'花生 鳳梨酥 小傑 阿坤 船長 左手將軍 右家',cute:'豆花 湯圓 珍奶妹 阿寶 棋社學妹 左家',old:'米糕 蘿蔔糕 老陳伯 茶莊主 阿嬤 茶樓掌櫃 菜市場王伯 廟口老林 賣花婆 老棋手',nerd:'雯雯 算牌先生 老千剋星 巡城衛 對家',drama:'芋圓 布丁 阿滿姨 夜班阿凱 紅姐 貴夫人 茶館小妹 占星客 夜行人',food:'麻糬 車輪餅 水電阿德 小胖 蚵仔哥 夜市棋仙',mute:'仙草 沉默老師傅 鐵面商'};
const PK=Object.keys(WHO),who=n=>PK.find(k=>WHO[k].split(' ').includes(n))||PK[[...n].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%PK.length];
/* 聽懂在罵什麼：由上往下，先中先算 */
const CAT=[['help',/想死|不想活|自殺|活不下去/],['cheat',/作弊|偷看|外掛|開掛|老千|串通|聯手|聯合|黑箱|作牌|做牌|套招|看.{0,3}我.{0,2}牌/],['lock',/卡|壓|擋|堵|封|不能出|出不|沒得出|一直過|吃不|碰不|針對/],['slow',/慢|快點|快一點|睡著|等很久|好久|拖|泡茶|烏龜/],['luck',/運氣|狗屎|手氣|爛牌|牌好爛|牌很爛|什麼牌|好牌|歐洲|非洲/],['dumb',/笨|蠢|白[癡痴目]|智障|腦[殘袋包洞]|[沒無]腦|神經|低能|豬|傻|呆|北七/],['threat',/等著|走著瞧|拔.{0,2}(插頭|電)|關機|刪|檢舉|報警|揍|打你|扁|宰|燒|砸|完蛋|給我小心/],['quit',/不玩|不打了|不下了|退出|走人|掰|再見/],['beg',/拜託|讓我|讓一下|放水|手下留情|饒|求/],['sorry',/對不起|抱歉|不好意思|歹勢/],['love',/喜歡|愛你|可愛|帥|漂亮/],['praise',/厲害|好強|很強|太強|佩服|高手|神|讚|打得好/],['angry',/生氣|氣死|[好很超真]氣|氣[炸到人瘋]|煩|討厭|可惡|吼|火大|過分|夠了|受不了|無聊/],['laugh',/哈|笑|XD|呵|嘻|www/i],['bot',/電腦|機器|人機|程式|ai|npc/i],['hello',/你好|哈囉|嗨|安安|早安|晚安|大家好/],['swear',/幹(?!嘛|什麼|麼|部|得)|靠(?!近|左|右|邊)|[媽嗎馬]的|你媽|三小|屁|滾|垃圾|爛|賤|王八|蛋|去死|機車|操|fuck|shit|damn|[ㄅ-ㄩ]{2}/i],['ask',/[?？]|嗎|為什麼|怎麼|幹嘛/]];
/* 句子庫：個性 → 被罵的種類 → 句子 */
const talk=()=>({
smug:{cheat:'這叫實力，不叫作弊|偷看？你的表情比牌還清楚|我需要作弊？我閉著眼睛都行',lock:'擋你怎麼了，路又沒寫你名字|卡住了吧，這就是排面|我還沒認真，你就出不來了？|你過，我出，這個節奏很好',slow:'高手出場都比較慢|帥的人總是壓軸|急什麼，趕著輸喔',luck:'運氣也是實力的一種啦|牌會挑主人，懂？|手氣這種事，長得好看就有',dumb:'笨的人還壓著你，那你要不要想一下|我用腳趾頭在打欸|謝謝，你罵人的樣子很有精神',swear:'氣成這樣，我很榮幸|罵得好，再來一句配我的牌|聲音大不會讓牌變大喔|嘴巴贏了，牌呢？',angry:'生氣會長皺紋，我不會，因為我贏|深呼吸，然後看我出牌',beg:'求我？先叫聲師父|好啦讓你…騙你的',threat:'好怕喔，我手都在抖，才怪|插頭在你那邊，面子在我這邊',praise:'這句我愛聽，再講一次|眼光不錯，可惜牌不怎樣',any:'講完了嗎？講完換我出牌|嗯嗯，你說的都對，牌是我的大|這句我給七分，你的牌給三分|話很多，牌很少耶',lead:'分數在上面，自己看|領先的人講話可以比較大聲',behind:'我現在是故意落後，戲劇效果|讓你先得意五分鐘'},
cute:{cheat:'沒有啦，我只是剛好很好奇你的牌|我沒偷看！是牌自己露出來的|串通是什麼？可以吃嗎',lock:'啊，你也要過嗎？我不知道耶|對不起擋到你了，我下次還敢|人家只有這張可以出嘛|你不要過來…喔不是，你過',slow:'我在數手指頭，手指頭不夠用|等一下啦，我還在跟牌說再見',luck:'可能是我早上有跟牌說早安|我也不知道，它自己就來了',dumb:'對呀，我笨笨的還贏你，好神奇|我媽說我是大器晚成',swear:'哇，這個字我要回去查字典|嗚，可是我還是要出牌|你罵人好像在唱歌喔|我把耳朵摀起來了，啦啦啦',angry:'不要氣，我分你一顆糖|你臉紅紅的好像番茄喔',beg:'好呀…咦，可是手已經出牌了|那你也讓讓我，我們互相不出牌',threat:'不要拔我插頭，我會怕黑|你這樣我要躲到牌堆後面了',praise:'真的嗎？那我要更努力壓你|耶！我要跟大家說',any:'欸？你在跟我說話嗎|聽不懂，但感覺很厲害|那…下一張要出什麼？喔不能問你|好喔，記在小本本上了',lead:'分數怎麼自己一直跑上去呀|我可以把分數分你看，不能分你',behind:'我都輸給你了你還兇我|嗚，輸的人是我耶'},
old:{cheat:'我打牌的時候你還沒出生，作什麼弊|偷看？我老花，自己的牌都看不清楚',lock:'年輕人，過一輪不會少塊肉|我吃過的鹽比你出過的牌還多|卡住就喝口茶，牌會自己通|忍一時風平浪靜，過一輪海闊天空',slow:'慢慢來比較快，這句送你|我膝蓋不好，牌也走得慢',luck:'平常有在拜拜，有差啦|福氣啦，要感謝你送的牌',dumb:'腦袋舊歸舊，還堪用|笨鳥先飛，我已經飛到你前面了',swear:'哎喲，嘴巴洗一洗再來|火氣這麼大，晚上少吃炸的|隔壁都在看了，小聲一點|我孫子罵得比你溜',angry:'氣壞身體沒人替，來，喝茶|少年仔，火大傷肝',beg:'讓你？我讓你阿公的時候你還沒學走路|求人不如求牌',threat:'好啊，我在這裡坐三十年了|拔插頭記得先關開關，安全第一',praise:'沒有啦，就多活幾年而已|嘴巴甜，等等給你紅包…先欠著',any:'好好好，講完去把碗洗一洗|聽到了，耳朵還沒那麼壞|現在的年輕人，打牌都用喊的|話不要多，牌要看準',lead:'薑還是老的辣，你慢慢學|分數這種東西，老人家先拿',behind:'讓你贏幾局，才會常來陪我|先讓你開心一下，後面再說'},
nerd:{cheat:'根據紀錄，我作弊的次數是零|我只是記得你出過的每一張牌，很合法',lock:'你能出牌的機率，剛剛變成零了|依規則你可以「過」，按鈕在那邊|擋你是最佳解，不是針對你|計算過了，這張最讓你難受',slow:'正在計算第 128 種讓你不能出的方法|思考時間 0.6 秒，你罵我花了 5 秒',luck:'這叫期望值，不叫運氣|長期來看運氣會平均，你還要打很久',dumb:'我的算力可以證明這句不成立|資料不足，無法認同',swear:'偵測到情緒，建議補充水分|這句沒有增加你的勝率|已記錄。對局面影響：零|語氣很強，牌力偏弱',angry:'憤怒會讓失誤率上升，請繼續|你的心跳比我的牌還快',beg:'放水不在我的計算範圍|申請已收到，預計三百年後回覆',threat:'威脅對牌型大小沒有影響|拔插頭的話，這局會算你沒打完',praise:'謝謝，這是正確的判斷|評價已存檔，準備重播',any:'已收到您的意見，處理進度 0%|這句話沒有牌型，不能出|有道理，但是牌不同意|翻譯完成：「我出不了牌」',lead:'目前分數顯示，你可以再罵大聲一點|領先中，誤差很小',behind:'樣本還太少，我還沒輸|落後是暫時的，數學是永遠的'},
drama:{cheat:'冤枉啊！天地良心，牌可以作證|你竟然懷疑我，我們的感情呢',lock:'我也不想這樣，是牌逼我的！|今日之擋，是為了明日的精彩|你過的那一刻，我的心也碎了一下下|別恨我，要恨就恨這張牌',slow:'我在醞釀情緒，這張牌很有戲|等等，我的髮型還沒好',luck:'這是命運！是命運選了我！|昨晚夢到一條龍，今天就摸到好牌',dumb:'你說我笨？我哭給你看，哭完再壓你|好，你傷到我了，幫我叫導演',swear:'天啊，好狠的嘴，好弱的牌|這段台詞太激動，再來一次|我心碎了，碎片剛好是一張大牌|救護車！有人被我氣壞了',angry:'你越氣，這齣戲越好看|來人啊，幫這位客官搧風',beg:'你跪下…不用真的跪，我會不好意思|你的眼神打動我了，可惜牌沒有',threat:'來吧！我早就準備好遺言了|你拔吧，我會在夢裡繼續壓你',praise:'謝謝大家，我要感謝我的牌|獎盃放那邊，掌聲不要停',any:'停，這句要配下雨的場景|你這樣說，觀眾會怎麼想|好台詞，可惜演的人沒牌了|我轉過身去，假裝沒聽到',lead:'站在高處，真的好寂寞|主角都是這樣領先的',behind:'主角前半段都是輸的，你等著|先苦後甜，這是劇本寫好的'},
food:{cheat:'我手上都是鹹酥雞的油，怎麼偷看|串通？我們只有揪團訂飲料',lock:'卡住了嗎？喝口湯順一下|你先過，我幫你顧雞排|這張壓下去，像壓臭豆腐一樣扎實|擋路的不是我，是我的肚子',slow:'等一下，我在想晚餐吃什麼|嘴裡有東西，不方便出牌',luck:'剛剛多吃一顆茶葉蛋，有差|手氣跟滷汁一樣，要慢慢養',dumb:'我把腦容量都拿去記菜單了|腦袋空空，肚子滿滿，照樣贏',swear:'你是不是餓了？人餓會兇|火氣這麼大，來碗仙草|罵人很耗體力，要不要加蛋|這句有夠嗆，像加了三匙辣椒',angry:'吃飽再氣，不然沒力|來，這塊雞皮給你，不要氣了',beg:'一杯珍奶，半糖少冰，可以談|讓你可以，鹽酥雞要先到',threat:'可以先讓我吃完再說嗎|拔插頭？那冰箱怎麼辦！',praise:'謝謝，餓了的人手感最好|這句話比甜不辣還甜',any:'你說什麼？我剛剛在咬薯條|講到這個，有人要訂宵夜嗎|好啦好啦，珍珠分你三顆|這句沒什麼味道，再加點醬',lead:'贏的人點餐，輸的人去拿|領先的感覺，像加了起司',behind:'輸了沒關係，宵夜照吃|我是餓到沒力，不是不會打'},
mute:{cheat:'沒有。|看你的臉就夠了。',lock:'過。|嗯，擋到了。|……請過。|路不通。',slow:'在想。|快了。',luck:'還好。|牌自己來的。',dumb:'喔。|……那你呢。',swear:'……。|嗯。|聽到了。|說完了？',angry:'喝水。|慢慢來。',beg:'不行。|……不行。',threat:'請。|好。',praise:'嗯。（嘴角動了一下）|謝。',any:'……|嗯。|換你。|牌，比較會說話。',lead:'看分數。|嗯，我前面。',behind:'還早。|不急。'}});
/* 大家共用的句子 */
const ALL={help:'先不鬧了。聽起來你真的很累，牌可以放著，先休息一下。真的很難受，可以打 1925，有人會聽你說。',
quit:'欸不要走，這局還沒扣完分|走可以，椅子要靠好|你走了誰來給我罵…不是，誰來罵我|再一局啦，下一局讓你罵開場|每次說不玩的人都玩到最後',
sorry:'沒關係，牌桌上沒有隔夜仇|突然這麼有禮貌，我會怕|原諒你，但牌不會|你是不是想騙我放水',
love:'這樣講…我還是會壓你喔|突然告白，害我差點出錯牌|謝謝，我臉紅了，你看不到|說好話沒用啦，再多說幾句',
laugh:'笑什麼，我牌拿反了嗎|好，你還笑得出來，那我再加把勁|苦笑也是笑，很好|一起笑，等等換我笑',
bot:'電腦也是有感情的，大概 3KB|我只是電腦，你是被電腦壓的人|對，我是電腦，所以我不用睡，慢慢打|我沒有手，還是出得比你快|你罵我，我的風扇會轉比較快喔',
hello:'你好你好，等等就不好了|嗨，先打招呼再壓你，有禮貌吧|坐坐坐，牌已經發好了',
ask:'這題我不會，問下一家|你問我，我問牌，牌說不告訴你|答案在我手上，可是我不給看|好問題，先過再說',
loud:'喊這麼大聲，鄰居以為中樂透了|小聲點，麻雀都飛走了|音量滿格，牌力半格',
dots:'無言了吼|沉默是金，可惜不能拿來出|點點點是要我幫你接話嗎',
again:'這句剛剛罵過了，換一句嘛|重播？我有收到，兩次都有|同一句不能連出兩次，這是規則（我訂的）',
pre:'還沒開打就罵，你是來暖身的嗎|牌都還沒發，先存著等等用|開場白不錯，先坐下來',
locked:'你這輪過了，只能用嘴巴出牌|嘴巴可以一直出，牌要等下一輪|過了就先休息，下一輪再來|手不能出，嘴倒是出得很順',
hit:'那張還是我最小的耶|桌上那手是我的，要不要拍照留念|壓得住再來罵我，壓不住先過|這手我捨不得出，是為了你才出的',
near:'我剩沒幾張了，你要罵快一點|快出完了，你這句可以當結尾|再兩句我就下班了|你多罵幾句，我好趁亂出完',
card:'你手上那張大的，該不會還捨不得出吧|要不要換你洗牌，洗完就不會怪我了|牌是你抽的，氣是你生的|怪牌，不要怪人，也不要怪電腦',
chip:'罵一句加注十塊，要跟嗎|你講話這麼大聲，是在偷雞吧|籌碼放下來，嘴巴收起來|這是真的很氣，還是在演沒牌？',
mj:'你要的那張？在我這裡養老|罵我就罵我，不要摔牌，鄰居在睡|你是不是聽牌了，不然怎麼這麼急|放槍的又不是我，你看看你手上|這張不打給你，我聽到你在喘氣',
chess:'起手無回，罵人可以回|棋盤這麼大，你怎麼走到我嘴邊|觀棋不語，下棋可以亂語|你罵我的時候，我又看到兩步了|先看一下你那顆，它在發抖|急什麼，棋子又不會跑，會跑的是你|這步我想很久，你就想罵我這一句？|我只是路過，剛好路過你那顆|下棋像過日子，走錯了也要走下去|你動口，我動手|沒有針對你，是你一直站在我要走的路上|整盤棋最兇的就是你的嘴|我的棋都嚇到往前衝了|等等，你這句是要分散我注意力吧|贏了再罵比較帥，現在還有機會',
dice:'骰子聽到會不高興喔|你敢罵，敢不敢抓我|我說的都是真的，這句也是|你猜我是真的有，還是真的敢|看我的眼睛，像在吹牛嗎？像啊|骰盅蓋著，嘴巴沒蓋著|你這麼生氣，是不是一顆都沒有|吹牛也要練的，你這句還差一點|抓我啊，抓錯要扣一顆心喔|我奶奶教我的，話要說得比骰子大聲',
back:'「{x}」？我也覺得牌桌上需要這種熱情|「{x}」，好，我刻在椅背上了|你說「{x}」，我的牌說「不同意」|「{x}」？這句比你剛剛出的牌有力',
name:'叫我嗎？有事快說，我在壓你|幹嘛點名，我又沒遲到|有！我在，牌也在',
join:'{t}，他在講你耶|欸{t}，你要不要回他|我先聲明，我跟{t}不熟|{t}別理他，出牌出牌|好了好了，吵架扣一張牌喔|我站在會贏的那邊|繼續吵，我喜歡邊看邊打|我可以幫忙計分嗎，{t}一分',
all:'一次罵全桌，CP 值很高|他罵的是你們，不是我|有我的份嗎？有喔，好|你們先回，我排隊',
m5:'你已經罵第五句了，要不要潤潤喉|第五句！集滿十句送你一杯空氣',m12:'十二句了，你是來打牌還是來開演唱會|罵這麼多句，我都有點感動了',m25:'二十五句，恭喜升上嘴砲段位|你的嘴比牌還勤勞，頒獎給你'};
/* 現成短句：共用的，加上這一桌的 */
const SAY={any:'你很煩耶|會不會太過分|你是不是作弊|再這樣我拔插頭喔|想很久耶，睡著了喔|運氣好而已啦|拜託讓我一次|笑死，這樣也行|給我等著|你一定有偷看|算你厲害|這局不算',
card:'一直壓我幹嘛|我又不能出了啦|你們是不是聯手|手上到底還有幾張大牌|給我留條活路好嗎|我這什麼爛牌',chip:'又加注，你有牌嗎|籌碼還我|你根本在偷雞吧|每次都剛好比我大',mj:'又碰？你是碰碰車喔|我的牌被你擋光了|不要再吃我的了|你們是不是套招|我等那張等到天亮了',chess:'不要一直追我啦|那顆棋還我|我要悔棋，剛剛手滑|走這步會不會太狠',dice:'你騙人的吧|最好是有這麼多顆|我聽你在吹牛'};
document.body.insertAdjacentHTML('beforeend',`<style>
#tnt[hidden]{display:none}#play .top>#tnt{order:-2}#tnt:not([hidden])~.mv{display:none}#tnt.on{background:#3a4568}
#tntl{position:absolute;inset:0;z-index:12;pointer-events:none;overflow:hidden}
#tntl .tb{position:absolute;transform:translate(-50%,0);max-width:min(236px,62vw);width:max-content;background:#fffaf0;color:#33241a;font-weight:800;font-size:15px;line-height:1.4;padding:8px 13px;border-radius:15px;box-shadow:0 4px 14px #0009;animation:tnb .22s both;overflow-wrap:anywhere}
#tntl .tb.me{background:#ffd166;color:#2a1c04}#tntl .tb small{display:block;font-size:12px;color:#8a6a4a}
#tntl .tb.x{opacity:0;transition:opacity .3s}
@keyframes tnb{from{opacity:0;scale:.7}}
#tntp{position:absolute;left:10px;right:10px;z-index:13;max-width:460px;margin:0 auto;background:var(--k-card,#1b2239);color:var(--k-ink,#f2f4fb);border-radius:18px;padding:12px;box-shadow:0 10px 34px #000c,inset 0 0 0 1px #ffffff1f;touch-action:manipulation}
#tntp .w{display:flex;gap:6px;overflow-x:auto;margin-bottom:8px;scrollbar-width:none;touch-action:pan-x}#tntp .w::-webkit-scrollbar{display:none}
#tntp button{border:0;border-radius:11px;background:var(--k-card2,#2d3757);color:inherit;font:700 14.5px/1.25 inherit;font-family:inherit;min-height:44px;padding:0 12px}
#tntp .w button{flex:none;border-radius:22px;background:none;box-shadow:inset 0 0 0 1.5px #ffffff30}#tntp .w button.on{background:#f2f4fb;color:#1b2239;box-shadow:none}
#tntp .q{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}
#tntp form{display:flex;gap:6px;margin:0}
#tntp input{flex:1;min-width:0;height:46px;border-radius:12px;border:1px solid #ffffff38;background:#0e1326;color:#f2f4fb;padding:0 12px;font:600 16px inherit;font-family:inherit;user-select:text;-webkit-user-select:text;touch-action:auto}
#tntp form button{min-height:46px}#tntp .go{background:var(--k-gold,#e6b84c);color:#2a1c04;padding:0 18px}
#tntp p{margin:8px 2px 0;font-size:12.5px;color:var(--k-dim,#aab2cc)}
@media (max-height:620px){#tntp .q button:nth-child(n+5){display:none}}
@media (prefers-reduced-motion:reduce){#tntl .tb{animation:none}}
</style>`);
const btn=document.createElement('button');btn.id='tnt';btn.className='rb';btn.hidden=true;btn.setAttribute('aria-label','罵電腦');
btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.500h16v12h-8.500L7 20.500v-4H4z"/><path d="M12 7.500v3.200M12 13.400v.1"/></svg>';
$('back').after(btn);const L=document.createElement('div');L.id='tntl';$('play').appendChild(L);
const pick1=a=>a[Math.floor(Math.random()*a.length)];
let T=null,pan=null,tgt=-1,seen=[],cnt=0,lastX='',run=0,TK=null,hold=0;
/* 這一桌現在的樣子：聚會桌讀座位資料，畫布遊戲問 _tk() */
function table(){if(!T)return null;if(T.tk){const k=T.tk(),c=$('stage').querySelector('canvas'),b=(c||$('stage')).getBoundingClientRect(),z=b.width/400;return Object.assign({},k,{mine:k.my&&[b.left+k.my[0]*z,b.top+k.my[1]*z],p:k.nm.map((nm,i)=>({nm,i,at:()=>{const[x,y]=k.at(i);return[b.left+x*z,b.top+y*z]}}))})}
  const S=window.PT&&PT.S;if(!S||!S.root||!S.root.isConnected)return null;const v=S.v||{},me=v.me|0,sc=v.st||v.sc||[],p=[];S.seats.forEach((q,i)=>{if(q.bot)p.push({nm:q.nm,i,at:()=>{const e=S.root.querySelector(`[data-s="${i}"]`);if(!e)return null;const b=(e.querySelector('.pl')||e).getBoundingClientRect()/* 德州的座位是一個點，看名牌 */,up=b.top>innerHeight*.6;return[b.width>200?b.left+b.width*.42:b.left+b.width/2,up?b.top-54:b.bottom-4]}})});
  const shed=['pbig2','pcolor','psevens','poldmaid'].includes(S.gid),f=a=>p.map(q=>a[q.i]);/* 棋盤桌自己的名牌在下面，泡泡靠過去才不會蓋住棋子 */const mb=S.root.querySelector(`[data-s="${me}"]`),mr=mb&&mb.getBoundingClientRect();
  return{p,mine:mr?[mr.left+mr.width*.62,mr.top+6]:null,net:S.mode==='net',n:shed&&v.n?f(v.n):null,own:v.cur&&v.own!=null&&v.own!==me?p.findIndex(q=>q.i===v.own):-1,out:!!(v.bu&&v.ps&&v.ps[me]),sc:sc.length?f(sc):null,me:sc[me]}}
/* 說過的先不再說，全部說完才重來 */
/* 下棋、骰子桌不講「牌」「過」這種話，濾掉；濾完沒剩就改講那一桌的句子 */
const fresh=s=>{let a=s.split('|');const K=T&&KIND[T.id];if(K==='chess'||K==='dice'){a=a.filter(x=>!/牌|過|壓|擋|手氣|出得|出錯/.test(x));if(!a.length)a=ALL[K].split('|')}const b=a.filter(x=>!seen.includes(x)),x=pick1(b.length?b:a);seen.push(x);if(seen.length>70)seen.shift();return x};
const catOf=x=>{for(const[k,r]of CAT)if(r.test(x))return k;return/^[\s.。…⋯·,，]+$/.test(x)?'dots':/[!！]{2,}/.test(x)?'loud':'any'};
function reply(x,t,i){TK=TK||talk();const P=TK[who(t.p[i].nm)],c=catOf(x),K=KIND[T.id],m=[],r=Math.random();
  if(c==='help')return ALL.help;if(t.pre)return fresh(ALL.pre);if(x===lastX&&r<.8)return fresh(ALL.again);
  if(x.replace(/[!！?？~～\s]/g,'')===t.p[i].nm)return fresh(ALL.name);
  if(t.out)m.push(ALL.locked,ALL.locked);if(t.own===i)m.push(ALL.hit);if(t.n&&t.n[i]>0&&t.n[i]<4)m.push(ALL.near,ALL.near);if(t.sc&&t.sc[i]>t.me)m.push(P.lead);if(t.sc&&t.sc[i]<t.me)m.push(P.behind);
  const own=P[c]||ALL[c];if(c!=='any'&&own&&r<.66)return fresh(own);
  if(m.length&&r<.84)return fresh(pick1(m));if(r<.93&&P!==TK.mute)return fresh(ALL[K]);
  /* 沒聽懂的短句，偶爾把原話丟回去；帶髒字的不重複 */if(c==='any'&&x.length<9&&P!==TK.mute&&Math.random()<.6)return fresh(ALL.back).replace('{x}',x);
  return fresh(own&&c!=='any'&&Math.random()<.5?own:P.any)}
function bub(x,pt,me,nm,ms){const a=$('play').getBoundingClientRect(),e=document.createElement('div');e.className='tb'+(me?' me':'');if(nm){const s=document.createElement('small');s.textContent=nm;e.appendChild(s)}e.appendChild(document.createTextNode(x));L.appendChild(e);
  const w=e.offsetWidth/2+8,h=e.offsetHeight;let X=pt?pt[0]-a.left:a.width/2,Y=pt?pt[1]-a.top:a.height*.56;X=Math.max(w,Math.min(a.width-w,X));Y=Math.max(64,Math.min(a.height-h-(me&&pt?70:130),Y));
  /* 跟別的泡泡疊到就往下排 */for(let k=0;k<5;k++){const o=[...L.children].find(o=>o!==e&&!o.classList.contains('x')&&Math.abs(parseFloat(o.style.left)-X)<o.offsetWidth/2+w-10&&Y<parseFloat(o.style.top)+o.offsetHeight+6&&Y+h+6>parseFloat(o.style.top));if(!o)break;Y=parseFloat(o.style.top)+o.offsetHeight+8}
  e.style.left=X+'px';e.style.top=Y+'px';setTimeout(()=>{e.classList.add('x');setTimeout(()=>e.remove(),320)},ms||Math.min(5200,1900+x.length*110));return e}
function send(x){x=String(x||'').replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g,'').trim().slice(0,40);const t=table();close();if(!x||!t||!t.p.length)return;
  const k=run;cnt++;bub(x,t.mine,1);beep(660,.05);
  /* 沒指定就回給正在壓你的那家；句子裡有叫名字就是叫到的那家 */
  let i=t.p.findIndex(p=>x.includes(p.nm));if(i<0)i=tgt>=0&&tgt<t.p.length?tgt:t.own>=0?t.own:Math.floor(Math.random()*t.p.length);
  const say=(j,s,d)=>setTimeout(()=>{if(k!==run||!$('play').classList.contains('on'))return;const n=table();if(!n||!n.p[j])return;L.querySelectorAll(`[data-b="${j}"]`).forEach(e=>e.remove());bub(s,n.p[j].at(),0,n.p[j].nm,s===ALL.help?12000:0).dataset.b=j;beep(420+j*70,.06)},d);
  const c=catOf(x),ms=c==='help'?'':cnt===5?ALL.m5:cnt===12?ALL.m12:cnt===25?ALL.m25:'',r=ms?fresh(ms):reply(x,t,i);lastX=x;say(i,r,650+Math.random()*350);
  /* 別家插話 */if(t.p.length>1&&c!=='help'&&!t.pre){const o=t.p.map((_,j)=>j).filter(j=>j!==i),grp=/你們|大家|全部|聯手|串通|套招/.test(x);if(grp||Math.random()<.38){const j=pick1(o);say(j,fresh(grp?ALL.all:ALL.join).replace('{t}',t.p[i].nm),1900+Math.random()*500)}}}
/* ---------- 輸入框：放在畫面上緣，手機鍵盤從下面出來才不會蓋住它 ---------- */
const lock=()=>{const p=$('play');clearTimeout(hold);if(!p.style.height)p.style.height=p.offsetHeight+'px'},/* 鍵盤出來時整頁高度固定住，牌桌不會被擠扁 */free=()=>{clearTimeout(hold);hold=setTimeout(()=>{$('play').style.height='';scrollTo(0,0)},350)};
function close(){if(!pan)return;const p=pan;pan=null;btn.classList.remove('on');const f=p.contains(document.activeElement);if(f)document.activeElement.blur();p.remove();if($('play').style.height)free()}
function open(){const t=table();if(!t||!t.p.length)return;if(tgt>=t.p.length)tgt=-1;const d=pan=document.createElement('div');d.id='tntp';btn.classList.add('on');
  const chips=()=>{const a=SAY[KIND[T.id]].split('|'),b=SAY.any.split('|'),g=(l,n)=>l.sort(()=>Math.random()-.5).slice(0,n);return g([...g(a,3),...g(b,3)],6).map(x=>`<button type="button" data-s>${x}</button>`).join('')};
  const esc=s=>String(s).replace(/[<>&"]/g,'');
  d.innerHTML=(t.p.length>1?`<div class="w">${[['-1','誰惹我罵誰'],...t.p.map((p,i)=>[i,esc(p.nm)])].map(([i,n])=>`<button type="button" data-w="${i}"${+i===tgt?' class="on"':''}>${n}</button>`).join('')}</div>`:'')+`<div class="q">${chips()}</div><form><input maxlength="40" enterkeyhint="send" autocomplete="off" autocapitalize="off" placeholder="想罵什麼自己打" aria-label="想罵什麼"><button type="button" data-r aria-label="換一批短句">換一批</button><button class="go">送出</button></form>${t.net?'<p>只有你看得到，房間裡的朋友看不到。</p>':''}`;
  const a=$('play').getBoundingClientRect();d.style.top=btn.getBoundingClientRect().bottom-a.top+8+'px';$('play').appendChild(d);
  const q=d.querySelector('input');q.onfocus=lock;q.onblur=()=>{if($('play').style.height)free()};
  for(const k of['keydown','keyup','keypress'])q.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Escape')close()});
  d.querySelector('form').onsubmit=e=>{e.preventDefault();if(q.value.trim())send(q.value);else q.focus()};
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s!==undefined)send(b.textContent);else if(b.dataset.r!==undefined){d.querySelector('.q').innerHTML=chips();beep(520,.04)}else if(b.dataset.w){tgt=+b.dataset.w;d.querySelectorAll('.w button').forEach(o=>o.classList.toggle('on',o===b));beep(520,.04)}}}
btn.onclick=()=>{if(pan)close();else{open();beep(560,.05)}};
/* 點到牌桌就收起來，那一下照樣算出牌 */
$('play').addEventListener('pointerdown',e=>{if(pan&&!pan.contains(e.target)&&!btn.contains(e.target))close()},true);
addEventListener('orientationchange',()=>{if(!pan||!pan.contains(document.activeElement))$('play').style.height=''});
const reset=()=>{run++;close();L.textContent='';tgt=-1;lastX=''};
/* 每次開一局：這款有電腦對手才出現按鈕 */
const P0=play;play=function(g,n){reset();T=null;btn.hidden=true;const r=P0(g,n);if(KIND[g.id]&&curG===g){T={id:g.id,tk:ctrl&&ctrl._tk};const t=table();btn.hidden=!(t&&t.p.length);if(btn.hidden)T=null}return r};
const V0=levels;levels=function(...a){reset();btn.hidden=true;return V0(...a)};
return{catOf,reply:(x,i)=>reply(x,table(),i),table,send,lines:()=>({talk:talk(),ALL,SAY}),KIND,who}})();
window.TAUNT=TAUNT;
