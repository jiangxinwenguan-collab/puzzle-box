/* ===== 晨霧旅團（五之九）：路上的奇遇和閒話 MFUN =====
   走在路上每隔一陣子會遇到怪怪的小傢伙：有的要你選，有的要一起玩一小段（追便當賊、找偷笑的草、木頭人、趕小羊、跟拍子）。
   靈獸和居民也會自言自語。遇過的寫進奇遇簿（S.fun）。放手的時候會自己玩，親手玩獎勵多一半。 */
const MFUN=(()=>{const {TAU,lerp,wrap}=MG,hyp=Math.hypot,R=Math.random,pick=L=>L[R()*L.length|0];
/* w：出現的國家（0 曦嶼、1 青禾、2 蒼原、3 金砂、4 橡冠，沒寫就到處有）。結果：[說的話, 曦幣倍數, 霧珀] */
const E_=[
 {k:'bill',n:'會算帳的羊',m:'sheep',s:.8,t:'ask',a:'咩。你昨天踩到我的草，一共十七根，請付錢。',h:'有隻羊拿著帳單在等你',o:[['付錢',[['牠數了三遍，找你一大把錢。看來牠不會減法。',9,0],['「謝謝惠顧。」牠把錢吃了，吐出一顆亮亮的東西。',0,1]]],['跟牠講道理',[['你們辯論了很久。牠承認那是自己吃掉的。',5,0],['牠聽到一半睡著了，帳單變成你的。背面夾著錢。',6,0]]]]},
 {k:'tail',n:'尾巴比長短',m:'fox',m2:'fox',s:.8,t:'ask',a:'你來得正好！說，我們兩個誰的尾巴比較長？',h:'兩隻狐狸吵得臉紅脖子粗',o:[['左邊的長',[['左邊那隻得意地轉圈，把自己繞暈了，口袋裡的錢掉滿地。',6,0]]],['一樣長',[['兩隻都不滿意，決定一起生你的氣，然後手牽手走了。',4,1],['牠們拿出尺量，真的一樣長。你成了傳說中的裁判。',7,0]]]]},
 {k:'lotto',n:'賣彩券的鬼火',m:'wisp',s:.9,t:'ask',a:'一張一百。中獎率我也不知道，我只是一團火。',h:'一團火在擺攤',cost:100,o:[['買一張',[['「恭喜，三獎！」三獎是一句祝福，還有零錢。',3,0],['「頭獎！」牠比你還激動，差點把獎金燒了。',16,1],['沒中。牠不好意思，把自己的午餐錢分你一半。',2,0]]],['勸牠早點回家',[['牠想了想，覺得有道理，臨走前塞給你一把硬幣。',4,0]]]]},
 {k:'nap',n:'擋路睡覺',m:'golem',s:.8,t:'ask',a:'……呼……再五分鐘……五百年也可以……',h:'路上多了一塊會打呼的石頭',o:[['小聲繞過去',[['牠翻了個身，背後壓著一袋不知道誰的錢。五百年前的吧。',7,0]]],['大喊起床',[['牠嚇到跳起來，頭上長的蘑菇掉了一地，全歸你。',5,1],['牠坐起來說：「早安。」又睡著了。你覺得自己也該睡。',4,0]]]]},
 {k:'wishk',n:'許願蛙',m:'frogm',s:.75,t:'ask',a:'呱。我可以實現一個願望，不過我耳朵不太好。',h:'一隻蛙自稱什麼都辦得到',o:[['我要很多錢',[['「很多鹽？」你得到一袋鹽，轉手賣了不錯的價錢。',6,0],['「很多錢？好。」居然聽對了。',12,0]]],['我要變強',[['「變牆？」牠認真地幫你砌了一小面牆。牆裡有寶貝。',4,1]]]]},
 {k:'map',n:'迷路的藏寶圖',m:'boar',s:.75,t:'ask',a:'我有一張藏寶圖，可是我看不懂左邊是哪一邊。',h:'一隻山豬把地圖拿反了',o:[['幫牠看圖',[['寶藏就在牠自己坐的地方。你們對分。',9,0],['圖上畫的是牠家廚房。牠請你吃了一頓。',3,1]]],['跟牠一起迷路',[['迷路途中撿到的錢，比寶藏還多。',8,0]]]]},
 {k:'song',n:'只會一句的歌手',m:'moth',s:.9,t:'ask',a:'啦啦啦，月亮好大……後面我忘了。你接。',h:'有人在練唱，練了一整天同一句',o:[['像一顆蛋',[['「天才！」牠哭著把演唱會的門票錢都給你。',8,0]]],['我也忘了',[['你們一起哼了三分鐘沒有歌詞的歌。意外地好聽。',5,1]]]]},
 {k:'fish',n:'岸上的錦鯉',m:'koi',s:.75,t:'ask',w:[1],a:'別扶我，我在練習走路。運河太擠了。',h:'一條魚站在路中間',o:[['稱讚牠站得很直',[['牠一高興又跳回水裡，濺了你一身水和一身錢。',7,0]]],['教牠抬左腳',[['牠沒有左腳。你們尷尬地看著對方，牠送你一片會發光的鱗。',3,1]]]]},
 {k:'umb',n:'怕淋雨的雨傘',m:'parasol',s:.85,t:'ask',w:[1],a:'快下雨了，借我躲一下好不好？',h:'一把傘在找傘',o:[['提醒牠是傘',[['牠撐開自己看了看：「對耶！」開心地轉走了，甩出好多硬幣。',7,0]]],['幫牠擋雨',[['你們擠在一起等雨。根本沒下雨。牠說這是牠最好的一天。',4,1]]]]},
 {k:'shop2',n:'鼬的二手攤',m:'weasel',s:.85,t:'ask',w:[2],a:'便宜賣！這個錢包很新，剛剛還在你身上。',h:'一隻鼬在賣你的東西',o:[['買回來',[['裡面的錢比原本還多。牠算錯了，你決定不說。',8,0]]],['叫牠還',[['「客人好兇。」牠還了錢包，附贈一張道歉卡和零錢。',5,1]]]]},
 {k:'stone',n:'問路的石像騎兵',m:'rider',s:.72,t:'ask',w:[2],a:'請問，三百年前的戰場怎麼走？我好像遲到了。',h:'一尊石像騎著馬在看路牌',o:[['已經打完了',[['「太好了，我本來就不想去。」牠卸下錢袋，輕鬆地騎走了。',9,0]]],['往北走',[['牠敬了個禮，往南走了。石像果然沒有方向感。',4,1]]]]},
 {k:'goat',n:'比瞪眼',m:'ram',s:.8,t:'ask',w:[2],a:'……（牠一直瞪著你）',h:'一隻羊擋在前面，眼睛都不眨',o:[['瞪回去',[['風吹過來，牠先眨眼了。大角羊界震動。',8,0],['你眨眼了。牠安慰你：「你撐得比上一個久。」',4,1]]],['假裝沒看到',[['牠覺得很受傷，追上來硬塞錢給你，要你記得牠。',7,0]]]]},
 {k:'lunch',n:'便當小偷',m:'fox',s:.8,t:'chase',a:'牠咬走了你的便當！',h:'有股便當的香味正在跑走',win:'便當搶回來了，只被咬了一口。',lose:'牠吃完了，還把盒子洗乾淨還你。',w:[0,1]},
 {k:'mirage',n:'海市蜃樓',m:'camel',s:.95,t:'ask',w:[3],a:'你好，我是海市蜃樓。請不要太靠近，我會不見。',h:'遠遠有一隻半透明的駱駝',o:[['伸手摸牠',[['摸到了。牠很驚訝：「原來我是真的。」高興得送你一袋錢。',10,0]]],['當作沒看到',[['「謝謝，終於有人尊重我的職業。」',5,1]]]]},
 {k:'jarw',n:'燈罐許願',m:'jar',s:.9,t:'ask',w:[3],a:'擦我三下，可以許三個願望。前兩個已經被用掉了。',h:'一個罐子在路中間清喉嚨',o:[['我要錢',[['牠翻了翻罐子，把零錢都倒給你。「下個月才發薪水。」',11,0]]],['我要好運',[['「好運喔……這個我自己也想要。」牠分你一半。',4,2]]]]},
 {k:'guardq',n:'下班的石衛',m:'guard',s:.72,t:'ask',w:[3],a:'站住！口令！……其實我也忘了，你隨便說一個。',h:'一尊石衛坐在路邊脫鞋子',o:[['芝麻開門',[['「那是隔壁棚的。」他還是放你過去，還給了過路費。',8,0]]],['今天天氣真好',[['「正確！三百年來第一個答對的。」他激動得掉了一塊石頭。',6,1]]]]},
 {k:'bugd',n:'鏡子裡的比賽',m:'mbug',s:.95,t:'light',w:[3],a:'牠照鏡子的時候不要動，牠會以為你是牠！',h:'一隻甲蟲對著自己的殼整理觸角',win:'你摸到牠的殼了，上面映出一個很帥的人。',lose:'牠越看自己越滿意，忘了在跟你玩。'},
 {k:'finr',n:'沙裡的魚鰭',m:'sfin',s:.85,t:'chase',w:[3],a:'牠咬走了別人的涼鞋！',h:'一隻涼鞋在沙子上游泳',win:'涼鞋追回來了。另一隻涼鞋在追你。',lose:'涼鞋游走了，它看起來很自由。'},
 {k:'foxh',n:'沙狐躲貓貓',m:'sfox',s:.9,t:'hide',w:[3],a:'三隻沙狐躲起來了，可是耳朵都露在外面！',h:'地上有三對很大的耳朵',win:'三隻都找到了。牠們說耳朵不算，要重來。',lose:'天黑了，牠們自己走出來問晚餐吃什麼。'},
 {k:'armq',n:'找不到身體的頭',m:'armo',s:.9,t:'ask',w:[4],a:'請問有看到一副身體嗎？很高，不太會聽話。',h:'一副盔甲在路邊摸自己的脖子',o:[['在你後面',[['「它一直在我後面？難怪找不到！」它開心得忘了收回一袋錢。',11,0]]],['沒有頭也很帥',[['「真的嗎？那我今天先不戴了。」',6,1]]]]},
 {k:'tinq',n:'幫忙轉一下',m:'tins',s:.95,t:'ask',w:[4],a:'不……好……意……思……可……以……幫……我……轉……',h:'一個錫兵講話越來越慢',o:[['轉三圈',[['「謝謝謝謝謝謝謝謝謝謝！」轉太多了，他跑著去買東西給你。',10,0]]],['轉一圈就好',[['「剛剛好。你很懂。」他敬了一個很標準的禮。',5,1]]]]},
 {k:'gargl',n:'石像的一二三',m:'garg',s:.95,t:'light',w:[4],a:'它背對你的時候才能走，它回頭就別動！',h:'一尊石像背對著你，肩膀在抖',win:'你摸到石像了。它說它平常是負責嚇鴿子的。',lose:'它數到一半變回石頭了，要等到晚上才算完。'},
 {k:'rosec',n:'玫瑰走秀',m:'thorn',s:.9,t:'beat',w:[4],a:'它在走台步，圈圈縮到剛好的時候按「跳」！',h:'一團荊棘頂著玫瑰，走路一扭一扭',win:'它說你是今年最好的觀眾，送你一片花瓣和一袋錢。',lose:'它踩到自己的藤跌倒了，說那是設計好的。'},
 {k:'hedgh',n:'刺蝟躲貓貓',m:'hedg',s:.95,t:'hide',w:[4],a:'三隻刺蝟縮成球，混在栗子裡！',h:'地上的栗子有幾顆在呼吸',win:'三隻都找到了。旁邊那個真的是栗子，你跟它道歉。',lose:'牠們睡著了，打呼的聲音像小鋸子。'},
 {k:'stagr',n:'鹿角上的帽子',m:'stag',s:.95,t:'chase',w:[4],a:'女王的帽子掛在牠的角上！',h:'一頂很貴的帽子在樹林裡跳',win:'帽子追回來了。女王說牠戴起來比較好看。',lose:'牠回頭看了你一眼，帽子很適合牠。'},
 {k:'hat',n:'偷帽子的鼬',m:'weasel',s:.85,t:'chase',w:[2],a:'牠戴走了別人的帽子！',h:'一頂帽子自己在跑',win:'帽子追回來了。帽子裡還有另外三頂帽子。',lose:'牠戴起來其實滿好看的，就送牠吧。'},
 {k:'grass',n:'偷笑的草',m:'tumble',s:.55,t:'hide',a:'七團草裡有三團在偷笑，找出來！',h:'草叢裡有人憋笑憋得很辛苦',win:'三團都笑到滾走了，邊滾邊掉錢。',lose:'牠們笑到沒力氣，自己站出來投降。'},
 {k:'statue',n:'木頭人',m:'owl',s:1.1,t:'light',a:'牠背對你的時候才能走，牠回頭就別動！',h:'有隻貓頭鷹背對著你數數',win:'你摸到牠了。牠嚇得羽毛都豎起來。',lose:'牠數到睡著了，算平手。',w:[0,1]},
 {k:'statue2',n:'石頭人',m:'ram',s:.9,t:'light',w:[2],a:'牠背對你的時候才能走，牠回頭就別動！',h:'有隻大角羊背對著你數數',win:'你摸到牠的角了。牠說再來一次，牠還沒準備好。',lose:'牠數到一百以後忘了接下來是多少。'},
 {k:'lamb',n:'趕小羊回圈',m:'sheep',s:.42,t:'herd',a:'繞到小羊後面，把牠們趕進圈圈！',h:'五隻小羊走丟了，還覺得自己很勇敢',win:'五隻全部到齊。牠們說是自己走進去的。',lose:'剩下的小羊自己回家了，其實牠們認得路。'},
 {k:'dance',n:'跳舞的蘑菇',m:'shroom',s:.9,t:'beat',a:'圈圈縮到剛好的時候按「跳」！',h:'地上傳來咚咚咚的聲音',win:'蘑菇群起立鼓掌，雖然牠們沒有手。',lose:'蘑菇說你的舞步很有個人風格。'}];
/* 自言自語：靈獸 */
const PL={any:['走累了可以揹我嗎？','前面那朵雲長得像你。','我剛剛是不是走過頭了？','你有沒有聽到肚子叫？不是我。','今天的影子比較瘦。','等一下，我踩到自己的腳。'],
 sheep:['這裡的草，八分。','我不胖，我只是毛多。','數我可以幫助睡眠喔。'],moth:['那盞燈好漂亮，我去撞一下。','我會發光，所以晚上我最大。'],frog:['呱。沒事，只是想呱。','下雨我就贏了。'],fox:['尾巴沒有燒起來，本來就這樣。','剛剛那個便當不是我拿的。'],owl:['現在是白天嗎？那我在夢遊。','我的脖子可以轉一圈，你不行。'],
 koi:['我在空中游，不要問原理。','水在哪？水呢？'],buffalo:['慢慢走，草又不會跑。','你騎我，那誰騎你？'],jelly:['我九成五是水，剩下的是好奇心。'],capy:['沒差。','都可以。','急什麼。'],pony:['剛剛那段算暖身。','我可以跑更快，但是髮型會亂。'],eagle:['從上面看，你很小一點。'],sfox:['我聽到三公里外有人在開餅乾。','沙子進耳朵了，兩邊都是。'],camel:['我不渴，我只是在想水。','吐你口水是有原因的，原因我忘了。'],hedg:['我不是在害怕，我是在當球。','抱我之前先通知。'],stag:['我的角又長了，門變小了。','我用跳的，比較省路。'],deer:['我的角上有鳥在睡，小聲點。']};
const CX={night:['好黑，你走前面。','星星比昨天多三顆，我數過。'],rain:['下雨了，我聞起來會像溼毛巾。','雨是天上的水牛在洗澡。'],fight:['剛剛那下我有幫忙喔，精神上。','打完要不要吃點什麼？'],low:['你流血了！喔，是番茄醬？不是？','先喝藥水啦！'],ride:['風好大，我的耳朵在後面。','慢一點，我的早餐還在。']};
/* 居民：照工作 */
const NL={up:['敲一下亮一下，敲兩下鄰居罵一下。'],shop:['今天不二價。明天也不二價。後天再說。'],cook:['鹽放了兩次，就當作是加倍的愛。'],side:['有件小事想拜託人，不過說來話長……'],horse:['那匹馬昨天贏了，今天在擺架子。'],fish:['魚今天請假。'],arch:['我射中過月亮，不過沒有人看到。'],star:['昨天有顆星星遲到，我記它一支警告。'],bid:['剛剛那個客人哭著走的。我也是。'],escort:['駱駝今天心情好，走得比昨天快一步。'],glass:['剛剛那個不是破掉，是變成兩個。'],salt:['我今天撈到一片雲，濕的。'],ruin:['挖到了！……喔，是我的鏟子。'],camel:['牠剛剛點頭了，還是打嗝，我分不出來。'],joust:['今天是第三天，明天也是。'],shipx:['那個洞是通風用的。'],clockx:['噓，它在睡。'],cookx:['評審是我，因為我最餓。'],winex:['忍住，這是最難的一步。'],huntx:['月亮剛剛有動。'],any:['旅團的人來了，快把衣服收一收。','昨天的霧裡有人在唱歌，還走音。','你的靈獸剛剛對我眨眼睛。','這條路以前沒這麼直，是我走直的。']};
function bind(G,Q){const S=G.S,P=()=>G.P,o={};for(const k of['tick','hud','dyn','fx','act'])o[k]=Q[k];const oL=Q.I.lure;S.fun=Object.assign({n:{},g:0},S.fun);const F={},cc=()=>+MW.on||0;let E=null,wait=26,bT=14,bub=[],last='';
 const open=()=>{const p=P();return!(p.boat||p.die||G.boss||G.panel||G.cat||G.say||G.ev||G.wb&&hyp(G.wb.x-p.x,G.wb.z-p.z)<40||Q.C.busy()||Q.J.on()||Q.K.on()||MJ.T||p.st==='talk'||S.q<3||MI.here>=0&&MW.on)};
 const okA=(x,z)=>MW.on?Q.okAt(x,z):MW.H(x,z)>.5&&MW.walk(x,z),pc=Q.pace;/* 木頭人要躡手躡腳 */Q.pace=()=>E&&E.st==='play'&&E.d.t==='light'?.5:pc();
 const flat=(x,z,r)=>{const y=P().y;for(const [a,b] of[[0,0],[r,0],[-r,0],[0,r],[0,-r]]){const u=x+a,w=z+b,s=MW.push(u,w,.6);if(!okA(u,w)||!MW.walk(u,w)||Math.abs(MW.H(u,w)-y)>3.2||hyp(s[0]-u,s[1]-w)>.05)return 0}return 1};
 const okD=E=>!E.w||E.w.includes(cc());
 F.spawn=k=>{const p=P(),L=E_.filter(e=>k?e.k===k:okD(e)&&e.k!==last);if(!L.length)return 0;/* 沒遇過的優先 */const nw=L.filter(e=>!S.fun.n[e.k]),d=pick(nw.length&&(k||R()<.75)?nw:L),big=d.t==='ask'||d.t==='beat'?1.6:4.5,h=G.path&&G.path[0]&&hyp(G.path[0][0]-p.x,G.path[0][1]-p.z)>1?Math.atan2(G.path[0][0]-p.x,G.path[0][1]-p.z):p.f;
  for(let i=0;i<26;i++){const a=h+(R()-.5)*(.5+i*.2),r=11+R()*4,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(!flat(x,z,big))continue;last=d.k;E={d,x,z,y:MW.H(x,z),f:Math.atan2(p.x-x,p.z-z),t:0,st:'wait',ph:0,mv:0,life:45,hand:0,A:[]};G.say_(d.h,'#d8f0ff',17);beep(784,.12,'sine',.05);beep(1047,.16,'sine',.05,.12);return 1}return 0};
 const lv=()=>S.lv,coin=k=>Math.round(MD.mgold(lv())*k);
 const pay=(g,am,msg)=>{const d=E.d,first=!S.fun.n[d.k],c=coin(g*(E.hand>1.5&&d.t!=='ask'?1.5:1));S.fun.n[d.k]=(S.fun.n[d.k]|0)+1;S.gold+=c;S.amber+=am;G.xp(MD.mxp(lv())*(d.t==='ask'?3:6));if(c)G.say_('曦幣 +'+c+(E.hand>1.5&&d.t!=='ask'?'　親手玩多一半':''),'#ffe08a',18);if(am)G.say_('霧珀 +'+am,'#ffb060',18);if(first){const n=Object.keys(S.fun.n).length;G.say_('奇遇簿：'+d.n+'　'+n+' / '+E_.length,'#c8f0ff',17);if(n%5===0||n===E_.length){S.amber+=n===E_.length?15:4;G.bigT(n===E_.length?'奇遇簿寫滿了':'奇遇 '+n+' 種',n===E_.length?'霧珀 +15，全世界的怪傢伙都認識你':'霧珀 +4，繼續遇見怪傢伙','#a8e8ff')}}MD.save();E.msg=msg;E.st='bye';E.t=0;wait=48+R()*34};
 const rel=()=>{const p=P();if(E&&E.lock){E.lock=0;p.st=''}};
 const start=()=>{const p=P(),d=E.d;E.t=0;G.goal=G.path=null;if(d.t==='ask'){E.st='ask';E.lock=1;p.st='talk';p.mv=0;p.at=null;p.f=Math.atan2(E.x-p.x,E.z-p.z);return}
  E.st='play';E.T={chase:32,hide:38,light:42,herd:55,beat:99}[d.t];E.c=0;E.A=[];const at=(r0,r1)=>{for(let i=0;i<30;i++){const a=R()*TAU,r=r0+R()*(r1-r0),x=E.x+Math.sin(a)*r,z=E.z+Math.cos(a)*r;if(flat(x,z,.8)&&E.A.every(q=>hyp(q.x-x,q.z-z)>3))return[x,z]}return[E.x+R()*4-2,E.z+R()*4-2]};
  if(d.t==='hide')for(let i=0;i<7;i++){const [x,z]=at(4,15);E.A.push({x,z,f:R()*6,on:i<3,g:0,w:R()*3})}
  if(d.t==='herd'){for(let i=0;i<5;i++){const [x,z]=at(4,8);E.A.push({x,z,f:R()*6,mv:0,ph:0,in:0,w:0})}}
  if(d.t==='light'){E.gx=p.x;E.gz=p.z;const a=Math.atan2(E.x-p.x,E.z-p.z);for(const r of[21,18,15,12]){const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(flat(x,z,1)){E.x=x;E.z=z;break}}E.look=0;E.lt=2.2;E.f0=Math.atan2(E.gx-E.x,E.gz-E.z);E.f=E.f0+Math.PI}
  if(d.t==='chase'){E.run=2.6;E.cx=E.x;E.cz=E.z}
  if(d.t==='beat'){E.lock=1;p.st='talk';p.mv=0;p.f=Math.atan2(E.x-p.x,E.z-p.z);E.b=0;E.ok=0;E.bt=1.5;E.B=1.5}
  G.bigT(d.n,d.a,'#c8f0ff')};
 const fin=w=>{const d=E.d;rel();pay(w?11:4,w?1:0,w?d.win:d.lose);if(w){[523,659,784,1047].forEach((f,i)=>beep(f,.14,'triangle',.06,i*.08));G.ring_(P().x,P().z,3.5,'#a8e8ff',.6)}else beep(330,.2,'sine',.05)};
 F.choose=i=>{if(!E||E.st!=='ask'||E.t<.4)return;const d=E.d;if(d.cost&&i===0){if(S.gold<d.cost)i=1;else S.gold-=d.cost}const r=pick(d.o[i][1]);rel();pay(r[1],r[2],r[0]);beep(880,.12,'triangle',.06)};
 F.beat=()=>{if(!E||E.d.t!=='beat'||E.st!=='play'||E.hitb===E.b)return;E.hitb=E.b;const e=Math.abs(E.bt),g=e<.17;E.ok+=g?1:0;E.fb=[g?(e<.08?'剛剛好！':'跳得好'):E.bt>0?'太早':'太晚',.5,g];beep(g?523*Math.pow(1.122,[0,2,4,7,9,12,14,16][E.b]):180,.16,g?'triangle':'sawtooth',.06);E.hop=.35};
 const run=(q,a,sp,dt)=>{const x=q.x+Math.sin(a)*sp*dt,z=q.z+Math.cos(a)*sp*dt,s=MW.push(x,z,.5);if(okA(s[0],s[1])&&MW.H(s[0],s[1])>.2){q.x=s[0];q.z=s[1]}else q.tw=(q.tw||0)+dt*6;q.f+=wrap(a-q.f)*Math.min(1,dt*10);q.mv=1;q.ph=(q.ph||0)+dt*sp*2.2};
 const play=dt=>{const p=P(),d=E.d;E.T-=dt;G.mons=G.mons.filter(m=>m.B);G.tele=[];G.fight=0;if(G.joy()&&G.joy().on)E.hand+=dt;if(d.t!=='hide'&&d.t!=='beat'){/* 鏡頭慢慢轉向要看的東西 */const k=G.cam,w=wrap(Math.atan2(E.x-p.x,E.z-p.z)+Math.PI-k.yaw);if(E.t<1.2||Math.abs(w)>.5)k.yaw+=w*Math.min(1,dt*(E.t<1.2?4:.9))}
  if(d.t==='chase'){const D=hyp(p.x-E.x,p.z-E.z);E.run-=dt;if(D<1.7&&E.hopT===undefined){E.c++;beep(660+E.c*120,.12,'triangle',.06);G.ring_(E.x,E.z,2,'#ffe08a',.4);S.gold+=coin(1);if(E.c>=3)return fin(1);G.say_(['','嘿嘿，換邊！','最後一次機會！'][E.c],'#ffffff',18);E.hopT=.5;E.ha=Math.atan2(E.x-p.x,E.z-p.z)+(R()-.5)*1.6}
   if(E.hopT!==undefined){E.hopT-=dt;run(E,E.ha+(E.tw||0),12,dt);E.air=Math.sin(Math.max(0,E.hopT)/.5*Math.PI)*1.3;if(E.hopT<=0){E.hopT=undefined;E.air=0;E.run=2.4}}
   else if(E.run>0){let a=Math.atan2(E.x-p.x,E.z-p.z);const cd=hyp(E.x-E.cx,E.z-E.cz);if(cd>14)a+=wrap(Math.atan2(E.cx-E.x,E.cz-E.z)-a)*.6;run(E,a+Math.sin(G.t*2.3)*.7+(E.tw||0),6.1,dt)}else{E.mv=0;E.f+=wrap(Math.atan2(p.x-E.x,p.z-E.z)-E.f)*Math.min(1,dt*8);if(E.run<-.9){E.run=2.4+R()*1.6;E.tw=0}}}
  else if(d.t==='hide'){for(const q of E.A){q.w-=dt;if(q.on&&!q.g&&q.w<0){q.w=1.6+R()*2.2;q.j=.7}if(q.j>0)q.j-=dt;if(!q.g&&hyp(q.x-p.x,q.z-p.z)<1.6){q.g=1;if(q.on){E.c++;q.j=1;beep(700+E.c*140,.14,'triangle',.06);G.num_(q.x,MW.H(q.x,q.z)+1.6,q.z,'找到了','#ffe08a')}else{beep(200,.14,'sine',.05);G.num_(q.x,MW.H(q.x,q.z)+1.6,q.z,'只是草','#c8d2c0');E.T-=3}}}if(E.c>=3)return fin(1)}
  else if(d.t==='light'){E.lt-=dt;if(E.lt<=0){E.look=E.look?0:1;E.lt=E.look?1.1+R()*.8:.75+R()*1.1;E.lg=.40;if(E.look)beep(392,.16,'square',.03)}E.f+=wrap(E.f0+(E.look?0:Math.PI)-E.f)*Math.min(1,dt*11);if(E.look){E.lg-=dt;if(E.lg<0&&(p.mvd||0)>.9&&!E.back){E.back=1;E.c++;const a=Math.atan2(E.gx-p.x,E.gz-p.z),r=Math.min(5,hyp(E.gx-p.x,E.gz-p.z));if(r>.8)p.hop={x:p.x,z:p.z,a:p.x+Math.sin(a)*r,b:p.z+Math.cos(a)*r,t:0};G.say_('被看到了！退五步','#ffb0a0',18);beep(196,.25,'sawtooth',.05)}}else E.back=0;if(hyp(E.x-p.x,E.z-p.z)<2.3)return fin(1)}
  else if(d.t==='herd'){let n=0;for(const q of E.A){const r=hyp(q.x-E.x,q.z-E.z);if(r<2.9){if(!q.in){q.in=1;beep(780+R()*200,.1,'triangle',.05);G.num_(q.x,MW.H(q.x,q.z)+1.3,q.z,'咩！','#ffffff')}n++;q.mv=0;q.w+=dt;if(r>2.2)run(q,Math.atan2(E.x-q.x,E.z-q.z),1.5,dt);continue}const D=hyp(p.x-q.x,p.z-q.z);if(D<4.4){q.tw=(q.tw||0)*.95;run(q,Math.atan2(q.x-p.x,q.z-p.z)+q.tw,4.4*(1.35-D/6),dt)}else{q.mv=0;q.w-=dt;if(q.w<-2){q.w=R()*2;q.f+=R()*2-1}}}E.c=n;if(n>=5)return fin(1)}
  else if(d.t==='beat'){{const k=G.cam;k.yaw+=wrap(p.f+Math.PI+.6-k.yaw)*Math.min(1,dt*3)}E.bt-=dt;if(E.fb)E.fb[1]-=dt;E.hop=Math.max(0,(E.hop||0)-dt);if(S.auto&&!(p.man>0)&&E.hitb!==E.b&&E.bt<.05-(E.b%4===2?.24:0))F.beat();if(E.bt<-.3){if(E.hitb!==E.b)E.fb=['錯過了',.5,0];E.b++;E.B=Math.max(.62,1.15-E.b*.07);E.bt+=E.B;if(E.b>=8)return fin(E.ok>=5)}}
  if(E&&E.st==='play'&&E.T<=0)fin(d.t==='herd'?E.c>=4:d.t==='hide'?E.c>=3:0)};
 F.busy=()=>!!E&&E.st==='play';F.stop=()=>{rel();E=null};
 /* ---------- 閒話 ---------- */
 const talk=()=>{const p=P(),n=G.npc.find(q=>hyp(q.x-p.x,q.z-p.z)<8&&ME.live(q.t));if(n&&R()<.6&&!bub.some(b=>b.n===n)){bub.push({n,s:pick((NL[n.jb]||[]).concat(NL.any)),t:4.2});return}const q=pick(G.pets.filter(q=>q.i>=0));if(!q)return;const nt=G.Z&&G.Z.E&&G.Z.E.nt>.4,c=p.hp<G.ST().hp*.35?'low':G.fight?'fight':p.mt>.8&&R()<.5?'ride':G.wx.k==='rain'&&R()<.6?'rain':nt&&R()<.5?'night':0;bub.push({p:q,s:pick(c?CX[c]:R()<.55?PL[q.p.k]||PL.any:PL.any),t:3.8})};
 Q.tick=(dt,now)=>{o.tick(dt,now);const p=P();for(const b of bub)b.t-=dt;bub=bub.filter(b=>b.t>0&&(b.n||G.pets.includes(b.p)));if(!p.boat&&!p.die&&p.st!=='talk'){bT-=dt;if(bT<=0){bT=16+R()*20;talk()}}
  if(!E){if(open()&&!G.fight)wait-=dt;if(wait<=0&&open()&&!G.fight){if(G.mons.some(m=>m.B)||Q.town(p.x,p.z)&&R()<.5||!F.spawn())wait=7}return}
  E.t+=dt;G.evT=Math.max(G.evT,14);const D=hyp(E.x-p.x,E.z-p.z);
  if(p.die||p.boat||Q.C.busy()||G.boss||D>70){F.stop();wait=30;return}
  if(E.st==='wait'){E.f+=wrap(Math.atan2(p.x-E.x,p.z-E.z)-E.f)*Math.min(1,dt*4);if(!G.fight)E.life-=dt;if(E.life<=0){E=null;wait=40;return}if(S.auto&&!(p.man>0)&&D<2.9&&!G.fight&&p.st==='')start()}
  else if(E.st==='ask'){const k=G.cam;k.yaw+=wrap(p.f+Math.PI+.75-k.yaw)*Math.min(1,dt*3);E.f+=wrap(Math.atan2(p.x-E.x,p.z-E.z)-E.f)*Math.min(1,dt*6);p.st='talk';p.mv=0;p.vx=p.vz=0;if(S.auto&&E.t>9)F.choose(R()<.5?0:1)}
  else if(E.st==='play')play(dt);
  else if(E.t>(E.msg.length*.09+2.4)){E=null}else if(E.t>1.6&&E.d.t==='ask'){run(E,Math.atan2(E.x-p.x,E.z-p.z)+.5,2.4,dt)}};
 /* 放手時自己去看、自己玩 */
 Q.I.lure=()=>{const L=oL&&oL();if(L||!E||G.boss)return L||null;const p=P(),d=E.d,st={x:p.x,z:p.z,r:9};if(E.st==='wait')return G.fight?null:{x:E.x,z:E.z,r:2.6};if(E.st!=='play')return null;if(d.t==='chase')return{x:E.x,z:E.z,r:.6};if(d.t==='beat')return st;if(d.t==='light')return E.look||E.lt<.16&&(E.c+E.gx*9|0)%3?st:{x:E.x,z:E.z,r:1.8};
  if(d.t==='hide'){const q=E.A.filter(q=>!q.g&&(q.on?q.j>0||q===E.go:0))[0];if(q)E.go=q;return q?{x:q.x,z:q.z,r:.8}:st}
  if(d.t==='herd'){const q=E.A.filter(q=>!q.in).sort((a,b)=>hyp(a.x-E.x,a.z-E.z)-hyp(b.x-E.x,b.z-E.z))[0];if(!q)return st;const a=Math.atan2(q.x-E.x,q.z-E.z),bx=q.x+Math.sin(a)*2.4,bz=q.z+Math.cos(a)*2.4,s=wrap(Math.atan2(p.x-q.x,p.z-q.z)-a);if(Math.abs(s)>.9){/* 先繞到後面，不要從中間穿過去 */const k=Math.atan2(p.x-q.x,p.z-q.z)-Math.sign(s)*.7;return{x:q.x+Math.sin(k)*5.2,z:q.z+Math.cos(k)*5.2,r:.5}}return{x:bx,z:bz,r:.4}}return null};
 Q.act=()=>{if(E&&E.st==='wait'&&!G.fight&&hyp(E.x-P().x,E.z-P().z)<4.5)return['看看',()=>{P().man=0;start()}];if(E&&E.st==='play'&&E.d.t==='beat')return['跳',()=>{E.hand+=1;F.beat()}];if(E&&E.st!=='wait'&&E.st!=='bye')return null;return o.act()};
 /* ---------- 畫 ---------- */
 Q.dyn=(v,sh,D,mr)=>{o.dyn(v,sh,D,mr);if(!E)return;const t=G.t,d=E.d,one=(k,x,z,f,s,x2={})=>{if(!sh&&!v.see(x,MW.H(x,z)+.6,z,2.5))return;const a=x2.air||0;MM.draw(v,G.mm(k),mr(x,MW.H(x,z)+a,z,f,s),{t:t+(x2.sd||0),mv:x2.mv||0,ph:x2.ph||0,wind:0,act:x2.act||0,air:a,dz:0,run:x2.mv>.8?1:0,sd:x2.sd||1},sh?{}:{ol:.024})};
  if(d.t==='hide'&&E.st==='play'){E.A.forEach((q,i)=>one(d.m,q.x,q.z,q.f+(q.j>0?Math.sin(t*26)*.22:0),d.s*(q.g&&!q.on?.8:1)*(1+(q.j>0?.10*Math.abs(Math.sin(t*20)):0)),{sd:i,air:q.g&&q.on?Math.abs(Math.sin(t*7+i))*.4:0}));return}
  if(d.t==='herd'&&E.st!=='wait'){E.A.forEach((q,i)=>one(d.m,q.x,q.z,q.f,d.s,{sd:i,mv:q.mv,ph:q.ph,air:q.in?Math.abs(Math.sin(t*5+i))*.12:0}));if(E.st==='play')return}
  const hop=d.t==='beat'?Math.max(0,Math.sin((E.hop||0)/.35*Math.PI))*.7:E.st==='bye'?Math.abs(Math.sin(t*6))*.25:E.air||0;one(d.m,E.x,E.z,E.f,d.s,{mv:E.mv,ph:E.ph,air:hop});if(d.m2)one(d.m2,E.x+Math.cos(E.f)*1.5,E.z-Math.sin(E.f)*1.5,E.f+.4,d.s*.96,{sd:4,mv:E.mv,ph:E.ph,air:hop});if(d.t==='beat')for(let i=0;i<4;i++)one(d.m,E.x+Math.sin(E.f+1.1+i*1.36)*2.3,E.z+Math.cos(E.f+1.1+i*1.36)*2.3,E.f,.5,{sd:i+2,air:hop*(.6+i*.15)})};
 Q.fx=(v,Z,nt)=>{o.fx(v,Z,nt);if(!E)return;const t=G.t,y=MW.H(E.x,E.z);if(E.st==='wait')v.dot([E.x,y+.2,E.z],2.2+.2*Math.sin(t*3),3,'#a8e8ff',.5,1);if(E.st==='play'&&E.d.t==='herd'){for(let i=0;i<22;i++){const a=i/22*TAU+t*.2,x=E.x+Math.sin(a)*2.9,z=E.z+Math.cos(a)*2.9;v.dot([x,MW.H(x,z)+.25,z],.35,0,'#ffe8a8',.9,1)}}};
 const wrapT=(s,n)=>{const L=[];for(let i=0;i<s.length;i+=n)L.push(s.slice(i,i+n));/* 標點不放行首 */for(let i=1;i<L.length;i++)while(/^[，。！？、」…]/.test(L[i])){L[i-1]+=L[i][0];L[i]=L[i].slice(1)}return L.filter(q=>q)};
 const bubble=(c,TT,box,v,x,y,z,W,s,a=1)=>{const q=v.scr([x,y,z],W);if(!q||q[2]>34)return;const L=wrapT(s,11),w=Math.max(...L.map(l=>l.length))*14.5+20,h=L.length*19+12,X=clamp(q[0]-w/2,8,392-w),Y=clamp(q[1]-h-12,190,W-230);c.globalAlpha=a;box(c,X,Y,w,h,11,'#fffdf4f2','#2a344870');c.beginPath();const px=clamp(q[0],X+14,X+w-14);c.moveTo(px-6,Y+h-.5);c.lineTo(px+6,Y+h-.5);c.lineTo(px,Y+h+8);c.closePath();c.fillStyle='#fffdf4';c.fill();L.forEach((l,i)=>TT(c,l,X+w/2,Y+16+i*19,14.5,'#2a3448','center','#fffdf400'));c.globalAlpha=1};
 Q.hud=(c,W,btn,box,TT)=>{o.hud(c,W,btn,box,TT);const v=G.Z&&G.Z.v,p=P();if(!v||G.panel)return;for(const b of bub){const q=b.n||b.p;if(b.p&&(p.boat))continue;bubble(c,TT,box,v,q.x,(b.n?MW.H(q.x,q.z)+2.3:q.y+1.5),q.z,W,b.s,Math.min(1,b.t*2,(4.2-b.t)*5))}
  if(!E)return;const d=E.d,y=MW.H(E.x,E.z)+1.9*d.s+.5+(E.air||0);
  if(E.st==='wait'){const q=v.scr([E.x,y,E.z],W);if(q&&q[2]<60){const b=Math.sin(G.t*5)*3;c.beginPath();c.arc(q[0],q[1]-14+b,13,0,TAU);c.fillStyle='#a8e8ff';c.fill();TT(c,'？',q[0],q[1]-13+b,18,'#12304a','center')}}
  if(E.st==='bye')bubble(c,TT,box,v,E.x,y,E.z,W,E.msg,1);
  if(E.st==='ask'){/* 對話和兩個選項：兩個都在右手拇指碰得到的地方 */const L=wrapT(d.a,20),h=50+L.length*26+124,Y=W-h-14;box(c,12,Y,376,h,18,'#101a2ef6','#a8e8ff50');box(c,26,Y-15,d.n.length*16+22,30,15,'#a8e8ff',null);TT(c,d.n,37,Y+1,15,'#12304a');L.forEach((l,i)=>TT(c,l,30,Y+38+i*26,17,'#f2f6ff'));d.o.forEach((q,i)=>{const b=Y+h-120+i*56;box(c,96,b,280,48,14,'#2a3b62','#a8e8ff60');TT(c,q[0]+(d.cost&&i===0?'（'+d.cost+' 曦幣）':''),236,b+25,17,'#ffffff','center');btn(96,b,0,()=>F.choose(i),{w:280,h:48})});if(S.auto){const u=clamp(1-E.t/9,0,1);box(c,30,Y+h-10,346*u,3,1.5,'#a8e8ff90',null)}}
  if(E.st==='play'){const s={chase:'抓到 '+E.c+' / 3',hide:'找到 '+E.c+' / 3',light:E.look?'別動！':'快走！',herd:'進圈 '+E.c+' / 5',beat:'跳對 '+E.ok+' / 5'}[d.t],hot=d.t==='light'&&E.look;box(c,120,W*.20,160,50,14,hot?'#5a1e2af0':'#14203af0',hot?'#ff9a90':'#a8e8ff90');TT(c,s,200,W*.20+18,20,hot?'#ffd0c8':'#e8f8ff','center');TT(c,d.t==='beat'?'第 '+Math.min(8,E.b+1)+' / 8 拍':'還有 '+Math.ceil(E.T)+' 秒',200,W*.20+38,13,'#b8c8e0','center');
   box(c,290,W*.20+4,62,42,12,'#14203af0');TT(c,'不玩了',321,W*.20+25,14,'#dfe7f8','center');btn(290,W*.20+4,0,()=>{F.stop();wait=60},{w:62,h:42});
   if(d.t==='beat'){const q=v.scr([p.x,p.y+.9,p.z],W);if(q){const u=clamp(E.bt/E.B,-.2,1);c.lineWidth=5;c.strokeStyle='#ffffffb0';c.beginPath();c.arc(q[0],q[1],46,0,TAU);c.stroke();c.lineWidth=4;c.strokeStyle=Math.abs(E.bt)<.17?'#ffc84a':'#8af0ff';c.beginPath();c.arc(q[0],q[1],Math.max(6,46+u*70),0,TAU);c.stroke();if(E.fb&&E.fb[1]>0)TT(c,E.fb[0],q[0],q[1]-70,24,E.fb[2]?'#ffe08a':'#ffb0a0','center','#1a2438')}}}};
 F.page=()=>{const n=Object.keys(S.fun.n).length;return`<h4>奇遇簿　${n} / ${E_.length}</h4><p><small>走在路上會遇到。看到藍色「？」就靠過去；放手時旅團會自己去看，親手玩獎勵多一半。</small></p>`+E_.map(e=>{const k=S.fun.n[e.k];return`<div class="c"><i class="dot" style="background:${k?'#a8e8ff':'#26344f'}"></i><div><b>${k?e.n:'？？？'}</b><small>${e.h}${e.w?'（'+e.w.map(i=>['曦嶼','青禾國','蒼原汗國','金砂諸城','橡冠王國'][i]).join('、')+'）':''}${k?'<br>遇過 '+k+' 次':''}</small></div></div>`}).join('')};
 F.t={get e(){return E},start,L:E_,say(s){bub.push({p:G.pets[0],s,t:3.8})}};return F}
return{bind,L:E_}})();
