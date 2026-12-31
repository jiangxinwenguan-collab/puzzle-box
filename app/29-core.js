/*AVA_START*/
/* ===== v60 紙娃娃捏角：全合輯共用角色（32x48 像素 → Scale2x×2 → 描邊光影，同怪咖擂台畫法） ===== */
(()=>{
const AK='puzzlebox.avatar';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mix=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const f=(s)=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);return'#'+(16777216+(f(16)<<16)+(f(8)<<8)+f(0)).toString(16).slice(1)};
/* ---------- 色盤 ---------- */
const SKIN=['#ffe6d2','#fcd8bc','#f6caa6','#f2c09a','#eab38a','#e0a67c','#d4986a','#c88a5c','#b8784c','#a6683e','#925a34','#7c4a2a','#663c22','#4e2e1a','#b8e6a8','#a6d8f4','#cdb8f4','#f6bcd8','#d8dce8','#ffd890'];
const HAIR=['#1e1a22','#2e2018','#3e2616','#5a3a1e','#7a4a24','#9a6234','#8a3a1e','#c8642a','#e08a48','#d8a84a','#f0d080','#f8ecc0','#e8e4dc','#9a9aa4','#f4f4f8','#d02a3a','#ff7aa8','#ffb8d0','#8a4ad0','#c0a0f0','#3a6ad8','#7ac8ff','#2ab8a8','#9ae8c8','#4aa83a','#ff9a2a','RAINBOW','GALAXY','#426292','#bc4868','#40a494','#f0b03c','#ced0de','#3c5678','#c4784c','#705c86','#963c2c'];
const EYEC=['#3a2414','#6a4020','#2a5ad0','#4aa0e0','#3a9a4a','#7ac04a','#8a6a2a','#8a8a9a','#8a3ad0','#d02a4a','#ff9a2a','#1e1a22','#2ab8a8','#e8b020','#b0681e','#c4862a','#885494','#5c7840'];
const CLO=['#f4f4f4','#d0d2dc','#9a9aa8','#4a4a58','#1e1e28','#c1121f','#ff4d6d','#ff8fab','#ffc2d4','#ff7a2a','#ffb703','#ffe066','#8ac926','#2a9d4a','#1b5e3a','#4cc9f0','#3a86ff','#1d3a8a','#14213d','#7b2cbf','#c77dff','#e6c8ff','#8a5a2e','#c8a070','#eadcc0','#5a3a1e','#2ec4b6','#a8ece4','#ffd6a5','#b5838d'];
const LIPC=['#d0606a','#ff4d6d','#c1121f','#ff8fab','#b5838d','#8a3ad0','#e07a4a','#5a1a24'];
/* ---------- 部位定義 ---------- */
const FS=[['蛋形',[5,8,9,9,10,10,10,10,10,10,10,10,9,9,8,7,6,3]],['圓臉',[5,8,9,10,10,10,10,10,10,10,10,10,10,9,9,8,7,4]],['方臉',[6,9,10,10,10,10,10,10,10,10,10,10,10,10,9,9,8,6]],['心形',[6,9,10,10,10,10,10,10,10,9,9,8,8,7,6,5,4,2]],
  ['長臉',[5,7,8,8,9,9,9,9,9,9,9,9,9,8,8,7,6,3]],['肉肉臉',[5,8,9,10,10,11,11,11,11,11,11,11,11,11,10,9,8,5]],['菱形',[4,7,8,9,10,10,11,11,10,10,10,9,9,8,7,6,5,2]],['梨形',[4,7,8,9,9,9,10,10,10,10,11,11,11,10,10,9,7,4]],...['熱血臉','銳利臉','誇張臉','冷酷臉','圓潤臉','粗獷臉'].map(n=>[n,[5,8,9,9,10,10,10,10,10,10,10,10,9,9,8,7,6,3]])];
/* v117 動漫立體人偶：身形，還有 6 款畫風的五官與髮型（接在舊款後面，全部一開始就能用） */
const GD=['男生','女生'],N3=(...n)=>n.map(x=>[x,[]]);
const EA=['一般','尖耳','大耳','小耳'];
const EY=[['圓眼',['.kk.','kppk','kiik','.kk.']],['大眼',['kkkk','kppk','kiik','kiik']],['豆豆眼',['....','.kk.','.kk.','....']],['杏仁眼',['....','.kkk','kpik','.kk.'],1],
  ['細長眼',['....','kkkk','kppk','....']],['瞇瞇笑',['....','.kk.','k..k','....']],['開心閉眼',['....','k..k','.kk.','....']],['睏睏眼',['....','ssss','kkkk','kppk']],
  ['驚訝眼',['.kk.','kwpk','kwwk','.kk.']],['貓眼',['k...','kkkk','kpik','.kk.'],1],['銳利眼',['....','kkkk','.kpk','..k.'],1],['長睫毛',['l.l.','kkkk','kppk','kiik'],1],
  ['星星眼',['.yy.','yyyy','.yy.','y..y'],0,'obs6'],['愛心眼',['....','r..r','rrrr','.rr.'],0,'alc1_0'],['眨眼',['.kk.','kppk','kiik','.kk.'],0,0,1],['漩渦眼',['kkkk','k..k','k.kk','kkk.']],
  ['下垂眼',['....','.kkk','kpik','kk..'],1],['閃亮大眼',['kkkk','kpwk','kiik','kiwk']],['半月眼',['....','kkkk','kiik','....']],['認真眼',['kkkk','kkkk','kppk','....']],['白眼',['.kk.','kwwk','kwwk','.kk.']],['叉叉眼',['k..k','.kk.','.kk.','k..k']],...N3('熱血眼','元氣眼','銳利細眼','沉靜眼','誇張圓眼','活潑圓眼','冷酷鳳眼','高傲鳳眼','親切眼','水潤眼','野性眼','豪氣眼')];
const BR=[['自然',['.bb.','b..b']],['平直',['....','bbbb']],['粗眉',['bbbb','bbbb']],['細眉',['....','.bbb']],['生氣',['bb..','..bb'],1],['擔心',['..bb','bb..'],1],['挑眉',['bbbb','....'],0,1],
  ['短眉',['....','.bb.']],['麻呂眉',['.bb.','.bb.']],['一字眉',['....','bbbb'],0,2],['濃彎眉',['.bbb','bb.b'],1],['無眉',[]],['彎月',['.bbb','b...'],1],...N3('熱血眉','元氣眉','壓低眉','淡細眉','誇張粗眉','高挑眉','冷峻眉','細挑眉','溫和眉','柔和眉','濃密眉','帥氣眉')];
const NS=[['無',[]],['小點',['....','..s.']],['鈕扣',['.hh.','.ss.']],['圓鼻',['.hh.','shhs','.ss.']],['尖鼻',['..h.','..h.','.ss.']],['寬鼻',['.hh.','shhs','sdds']],['鷹勾鼻',['..h.','..hs','.ss.']],
  ['鼻孔',['....','d..d']],['線條',['..s.','..s.','.ss.']],['小豬鼻',['.ss.','sdds','.ss.']],['紅鼻子',['.rr.','rrrr','.rr.']],['朝天鼻',['....','.hh.','sdds']],...N3('俐落短鼻','長鼻梁','粗線鼻','活潑鼻','高挺鼻','小圓鼻','大鼻頭')];
const MO=[['微笑',['k....k','.kkkk.']],['大笑',['kkkkkk','mttttm','.mggm.']],['抿嘴',['......','.kkkk.']],['壞笑',['.....k','kkkkk.']],['O 嘴',['..kk..','.kmmk.','..kk..']],['嘟嘴',['..ll..','.llll.','..ll..']],
  ['吐舌',['kkkkkk','..gg..','..gg..']],['小虎牙',['kkkkkk','.t..t.']],['不開心',['.kkkk.','k....k']],['露齒笑',['kkkkkk','tttttt','.kkkk.']],['貓嘴',['k.kk.k','.k..k.']],['口紅微笑',['l....l','.llll.']],
  ['哈哈',['kkkkkk','kmmmmk','.kggk.']],['波浪',['k.k.k.','.k.k.k']],['小嘴',['......','..kk..']],['驚訝',['..kk..','.kmmk.','.kmmk.','..kk..']],['鯊魚齒',['kkkkkk','tktktk'],'alc4_4'],['酷酷',['......','..kkkk']],...N3('熱血笑','元氣笑','冷靜','淺淺笑','大咧嘴','開懷大笑','冷淡','自信笑','開朗笑','狂野笑')];
const FH=['無','鬍渣','八字鬍','翹鬍子','山羊鬍','落腮鬍','長鬍子','下巴鬍','小撮鬍','絡腮短鬍','鬢角','八字＋山羊'];
const MK=[['無'],['雀斑'],['痣'],['疤痕'],['OK 繃'],['星星貼','obs1_7'],['淚痣'],['戰紋'],['貓鬍鬚'],['愛心貼'],['黑眼圈'],['彩虹彩繪'],['閃亮亮'],['花瓣']];
const BL=['無','淡淡','紅通通','曬傷'];
const HF=['光頭','平頭','短髮','旁分','齊瀏海','中分','刺蝟頭','捲髮','爆炸頭','龐克','油頭','亂髮','斜瀏海','公主切','波浪瀏海','呆毛','飛機頭','空氣瀏海','單邊剃','熱血瀏海','元氣瀏海','自然中分','長髮中分','上翹大束','活潑瀏海','冷酷斜瀏海','俐落斜分','圓弧瀏海','圓圓齊瀏海','狂野後梳','野性旁分'];
const HB=['無','耳下','鮑伯','及肩','長直髮','超長髮','大波浪','馬尾','高馬尾','雙馬尾','包包頭','雙丸子','麻花辮','側馬尾','低雙辮','蓬鬆短髮','亂翹短髮','清爽短髮','大刺髮','層次短髮','圓蓬短髮','狂野後翹','元氣高馬尾','俐落長直髮','捲捲雙馬尾','俐落鮑伯','圓鮑伯','野性長髮'];
const HS=['無','漸層','髮尾','挑染','條紋','陰陽','內層'];
const HT=[['無'],['棒球帽'],['反戴帽'],['毛帽'],['漁夫帽'],['牛仔帽'],['紳士帽'],['皇冠','san11'],['小皇冠'],['巫師帽','obs7'],['女巫帽','alc2'],['廚師帽'],['騎士盔','san1_0'],['耳機'],['兔耳'],['貓耳'],['蝴蝶結'],['花冠'],
  ['髮帶'],['光環','obs11'],['惡魔角','san2_9'],['派對帽'],['貝雷帽'],['草帽'],['海盜帽'],['聖誕帽'],['維京盔','san1_4'],['忍者頭帶'],['安全帽'],['飛行帽'],['狐狸耳'],['恐龍帽','san2_6'],['學士帽'],['帽兜'],['頭巾'],['偵探帽'],['警帽'],['熊耳'],['鹿角'],['小丑帽','san4_6'],['精靈帽'],['蘑菇帽'],['天線'],['蛋殼'],['草莓帽'],['魔法髮飾'],['熊熊頭套']];
const GL=[['無'],['圓框'],['方框'],['粗框'],['半框'],['墨鏡'],['飛行員'],['星星框'],['愛心墨鏡'],['單片眼鏡','clo2_7'],['護目鏡','clo2_8'],['VR 眼鏡'],['眼罩'],['3D 眼鏡'],['貓眼框'],['雷射護目']];
const ER=[['無'],['小鑽'],['圓圈'],['珍珠'],['流蘇'],['星星'],['愛心'],['十字'],['羽毛','obs10'],['月亮'],['耳骨夾']];
const NK=[['無'],['細項鍊'],['珍珠項鍊'],['領結'],['圍巾'],['獎牌','san4_9'],['金鍊','san3_7'],['項圈'],['花環'],['鈴鐺'],['領巾'],['星星墜']];
const TP=[['T 恤'],['V 領'],['背心'],['長袖'],['帽 T'],['毛衣'],['襯衫'],['襯衫領帶'],['西裝'],['皮衣'],['運動外套'],['球衣'],['水手服'],['洋裝'],['蓬蓬洋裝'],['吊帶工作服'],
  ['白袍','alc0'],['廚師服','san3_1'],['盔甲','san1_2'],['太空衣','obs2_5'],['浴衣'],['法袍'],['毛領大衣'],['花襯衫'],['背心外套'],['連身工作服'],['斗篷'],['平口上衣'],
  ['牛仔外套'],['學院制服'],['啦啦隊服'],['羽絨外套'],['毛衣背心'],['立領唐裝'],['晚禮服'],['熊熊連身裝'],['恐龍連身裝'],['雨衣'],['圍裙'],['棒球外套'],['魔法少女裝'],['騎士外袍','san1_6'],['偶像演出服']];
const PT=['素色','橫條','直條','圓點','格紋','星星','愛心','迷彩','漸層','閃電','花朵','斜紋','拼色'];
const BT=['長褲','牛仔褲','破洞褲','短褲','運動褲','工作褲','短裙','百褶裙','長裙','緊身褲','燈籠褲','吊帶褲','七分褲','南瓜褲','寬褲','蓬蓬紗裙','皮褲','西裝褲','牛仔短褲','格子裙','魚尾裙','運動短褲','喇叭褲','迷你蓬裙','工裝短褲'];
const SH=[['球鞋'],['帆布鞋'],['短靴'],['長靴'],['涼鞋'],['拖鞋'],['皮鞋'],['高跟鞋'],['雨靴'],['溜冰鞋','clo1_5'],['赤腳'],['毛毛靴'],['太空靴','obs2_4'],['襪子樂福鞋'],['長襪球鞋'],['馬丁靴'],['芭蕾舞鞋'],['木屐'],['高筒球鞋'],['兔兔拖鞋'],['精靈尖頭鞋']];
const BK=[['無'],['天使翅膀','alc4_9'],['惡魔翅膀','san2_2'],['蝴蝶翅膀','alc10'],['披風','san1_3'],['背包'],['吉他'],['貓尾巴'],['狐狸尾巴'],['噴射背包','obs2_6'],['龜殼'],['背劍'],['龍尾巴','alc4_8'],['光之翼','obs1_8'],['箭袋'],['小熊背包'],['機械翅膀','clo3_7'],['星星披風']];
const HD=[['無'],['氣球','clo3_9'],['冰淇淋'],['魔杖','san5'],['木劍','san1'],['花束'],['手機'],['珍奶','alc3_3'],['雨傘'],['棒棒糖'],['書'],['麥克風','clo4_4'],['旗子'],['燈籠','obs1_4'],['盾牌'],['鍋鏟'],['甜甜圈'],['釣竿'],['水槍'],['法杖','alc11'],['泰迪熊']];
const BD=['標準','苗條','壯碩','圓潤'];
const LOCKHC={26:'alc8',27:'obs9'};

/* ---------- 像素畫布 ---------- */
const K=2,BW=48*K,BH=64*K,OX=8,OY=12;let B=null;
/* v75 細像素：底圖 2 倍密度（96x128）。px/rc 仍以原本格子為單位，ell/ln 用細格子畫，曲線與斜線更細緻 */
/* v95 背面：WARD=1 時臉部五官不畫，圖層改用背面前後順序（帽子＞頭髮＞背飾＞身體＞手持物） */
let WARD=0;const FSK={eye:1,brow:1,mouth:1,fh:1,mk:1,gl:1},BPR={hat:4,hat2:4,hair:3,hairb:3,bk:2.5,hd:0};
const fp=(X,Y,c,t)=>{if(X<0||Y<0||X>=BW||Y>=BH)return;const i=Y*BW+X;if(WARD){if(FSK[t])return;const p=BPR[t]!=null?BPR[t]:1,q=B.t[i]&&BPR[B.t[i]]!=null?BPR[B.t[i]]:1;if(B.c[i]&&p<q)return}B.c[i]=c;B.t[i]=t||''};
const px=(x,y,c,t)=>{if(!c)return;x=Math.round(x);y=Math.round(y);const X=(x+OX)*K,Y=(y+OY)*K;for(let j=0;j<K;j++)for(let i=0;i<K;i++)fp(X+i,Y+j,c,t)};
const rc=(x,y,w,h,c,t)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,typeof c==='function'?c(x+i,y+j):c,t)};
const gt=(x,y)=>{const X=(x+OX)*K+1,Y=(y+OY)*K+1;return X<0||Y<0||X>=BW||Y>=BH?'':B.t[Y*BW+X]};
const mp=(x,y,c,t)=>{px(x,y,c,t);px(31-x,y,c,t)};
const mr=(x,y,w,h,c,t)=>{rc(x,y,w,h,c,t);rc(32-x-w,y,w,h,c,t)};
const ell=(cx,cy,rx,ry,c,t)=>{const f=typeof c==='function';for(let Y=Math.floor((cy-ry+OY)*K);Y<=Math.ceil((cy+ry+OY)*K);Y++)for(let X=Math.floor((cx-rx+OX)*K);X<=Math.ceil((cx+rx+OX)*K);X++){const xf=(X+.5)/K-OX,yf=(Y+.5)/K-OY,a=(xf-cx)/rx,b=(yf-cy)/ry;if(a*a+b*b<=1){const col=f?c(Math.floor(xf),Math.floor(yf)):c;if(col)fp(X,Y,col,t)}}};
const ln=(x0,y0,x1,y1,w,c,t)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*K));for(let k=0;k<=n;k++){const q=k/n,x=x0+(x1-x0)*q,y=y0+(y1-y0)*q,col=typeof c==='function'?c(q):c;if(!col)continue;const X0=Math.round((x-(w-1)/2+OX)*K),Y0=Math.round((y-(w-1)/2+OY)*K);for(let j=0;j<w*K;j++)for(let i=0;i<w*K;i++)fp(X0+i,Y0+j,col,t)}};
const tpl=(rows,x0,y0,map,t,mir)=>rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const col=map[r[i]];if(col)px(mir?x0+r.length-1-i:x0+i,y0+j,col,t)}});
const star=(cx,cy,c,t)=>{px(cx,cy-1,c,t);rc(cx-1,cy,3,1,c,t);px(cx,cy+1,c,t)};
const heart=(cx,cy,c,t)=>{px(cx-1,cy,c,t);px(cx+1,cy,c,t);rc(cx-1,cy+1,3,1,c,t);px(cx,cy+2,c,t)};
const OUTC='#1e1620';

/* ---------- 預設與隨機 ---------- */
const DEF={fs:0,ea:0,sk:3,ey:1,ec:0,br:0,bc:-1,ns:2,mo:0,lp:0,mk:0,bl:1,fh:0,fc:-1,hf:2,hb:1,hc:2,h2:10,hs:0,ht:0,htc:15,gl:0,glc:4,er:0,nk:0,nkc:5,tp:0,tc1:15,tc2:0,pt:0,bt:0,bc1:17,bc2:0,bp:0,sh:0,sc1:5,sc2:0,bk:0,bkc:5,hd:0,bd:0,po:0,gd:0,cs:0};
/* cs＝整套華服（28zb 目錄、cos/ 每套一個檔） */
const CO=window.COSD,cosOn=()=>on3()&&!!(window.AV3_&&AV3_.costume);
const SLOTS={fs:FS,ea:EA,sk:SKIN,ey:EY,ec:EYEC,br:BR,bc:HAIR,ns:NS,mo:MO,lp:LIPC,mk:MK,bl:BL,fh:FH,fc:HAIR,hf:HF,hb:HB,hc:HAIR,h2:HAIR,hs:HS,ht:HT,htc:CLO,gl:GL,glc:CLO,er:ER,nk:NK,nkc:CLO,tp:TP,tc1:CLO,tc2:CLO,pt:PT,bt:BT,bc1:CLO,bc2:CLO,bp:PT,sh:SH,sc1:CLO,sc2:CLO,bk:BK,bkc:CLO,hd:HD,bd:BD,po:ACT,gd:GD,cs:CO.L.map(o=>o?o.n:'不穿')};
/* 拉桿：0～100，50 是原本的樣子。身材：四種體型各有一組起點，舊存檔用自己體型的那組；臉：以選到的款式為準再微調 */
const TUNE={body:[['整體',[['wh','高矮','矮','高'],['ww','胖瘦','瘦','胖'],['wd','頭大小','小','大'],['wn','脖子粗細','細','粗'],['wj','脖子長短','短','長']]],['上半身',[['ws','肩寬','窄','寬'],['wb','胸圍','小','大'],['wa','腰圍','細','粗'],['wy','肚子','平','凸']]],['手',[['wr','上臂','細','粗'],['we','前臂','細','粗'],['wm','手臂長','短','長'],['wk','手掌','小','大']]],['下半身',[['wp','臀圍','小','大'],['wu','臀部','平','翹'],['wl','大腿','細','粗'],['wc','小腿','細','粗'],['wg','腿長','短','長'],['wf','腳掌','小','大']]]],
  face:[['臉',[['fw','臉寬','窄','寬'],['fl','臉長','短','長'],['fo','額頭','低','高'],['fk','臉頰','凹','鼓'],['fj','下顎','窄','寬'],['fn','下巴形狀','尖','方'],['fz','下巴長','短','長']]],['耳朵',[['rz','大小','小','大'],['ro','外張','貼','開']]]],
  skull:[['頭型',[['qr','整顆頭','圓','長'],['qw','頭寬','窄','寬'],['qh','頭頂高低','低','高'],['qt','頭頂寬窄','尖','寬'],['qb','後腦','扁','飽']]]],
  eyes:[['眼睛',[['ez','大小','小','大'],['eo','張開','瞇','圓'],['eg','寬度','窄','寬'],['ep','間距','近','遠'],['eu','高低','低','高'],['et','眼尾','垂','翹'],['ei','瞳孔','小','大']]]],
  brow:[['眉毛',[['by','高低','低','高'],['ba','角度','垂','揚'],['bw','粗細','細','粗'],['bn','長短','短','長'],['bg','間距','近','遠']]]],
  nose:[['鼻子',[['ni','大小','小','大'],['nw','寬度','窄','寬'],['nz','高挺','塌','挺'],['ny','長短','短','長']]]],
  mouth:[['嘴巴',[['mw','寬度','小','大'],['my','高低','低','高'],['mt','嘴唇','薄','厚'],['mc','嘴角','垂','揚']]]]};
const FACEC=['skull','face','eyes','brow','nose','mouth'],tk=c=>TUNE[c].flatMap(g=>g[1].map(q=>q[0])),SHP=tk('body').map(k=>[k]),FTK=FACEC.flatMap(tk),BDP=[{},{ww:22,ws:40},{ww:56,ws:82,wb:78,wa:46,wr:84,we:78,wl:70,wc:68,wn:70},{ww:86,wp:58}];
const bdp=b=>{const o={};SHP.forEach(([k])=>o[k]=(BDP[b]||{})[k]??50);return o},isBd=(a,b)=>{const o=bdp(b);return SHP.every(([k])=>a[k]===o[k])};
const lockOf=(k,v)=>{if(k==='hc'||k==='h2'||k==='bc'||k==='fc')return LOCKHC[v]||'';const L=SLOTS[k]&&SLOTS[k][v];if(!Array.isArray(L))return'';if(k==='ey')return L[3]||'';if(k==='mo')return L[2]||'';return typeof L[1]==='string'?L[1]:''};
const norm=a=>{const o=Object.assign({},DEF);if(a&&typeof a==='object')for(const k in DEF){const v=a[k];if(Number.isInteger(v)&&v>=(k==='bc'||k==='fc'?-1:0)&&v<SLOTS[k].length)o[k]=v}
  {const d=bdp(o.bd);for(const k in d){const v=a&&typeof a==='object'?a[k]:null;o[k]=Number.isInteger(v)&&v>=0&&v<=100?v:d[k]}for(const k of FTK){const v=a&&typeof a==='object'?a[k]:null;o[k]=Number.isInteger(v)&&v>=0&&v<=100?v:50}}
  /* 舊存檔沒有身形：穿裙子洋裝、留長髮的先當女生，之後隨時能改 */
  if(a&&typeof a==='object'&&!Number.isInteger(a.gd))o.gd=[13,14,30,34,40].includes(o.tp)||[6,7,8,15,19,20,23].includes(o.bt)||[4,5,6,9,11,14].includes(o.hb)?1:0;return o};
function srand(seed){let s=0;for(const ch of String(seed))s=Math.imul(s^ch.charCodeAt(0),16777619)>>>0;s=s||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
/* 隨機微調：多半落在中間，偶爾誇張 */
const rjit=(r,w=1)=>Math.max(0,Math.min(100,Math.round(50+(r()+r()-1)*50*w)));
function rand(seed,free){const r=seed===undefined?Math.random:srand(seed),pick=(k,w)=>{const n=SLOTS[k].length;for(let i=0;i<20;i++){const v=w?w(r):Math.floor(r()*n);if(!free||isOpen(k,v))return v}return free?(k==='bc'||k==='fc'?-1:DEF[k]):0};
  const a={};for(const k in DEF)a[k]=k==='cs'?0:pick(k);
  a.sk=pick('sk',r=>Math.floor(r()*(r()<.9?14:20)));a.hc=pick('hc',r=>Math.floor(r()*(r()<.65?12:26)));a.bc=-1;a.fc=-1;
  a.fh=r()<.75?0:a.fh;a.mk=r()<.6?0:a.mk;a.ht=r()<.45?0:a.ht;a.gl=r()<.6?0:a.gl;a.er=r()<.6?0:a.er;a.nk=r()<.6?0:a.nk;a.bk=r()<.65?0:a.bk;a.hd=r()<.6?0:a.hd;a.po=r()<.5?0:a.po;a.hs=r()<.7?0:a.hs;a.pt=r()<.5?0:a.pt;a.bp=r()<.7?0:a.bp;
  a.ey=r()<.5?pick('ey',r=>[0,1,3,11,17][Math.floor(r()*5)]):a.ey;a.mo=r()<.5?pick('mo',r=>[0,1,9,14][Math.floor(r()*4)]):a.mo;a.bl=r()<.6?1:a.bl;
  if([6,9,15].includes(a.ey))a.ey=0;{const d=bdp(a.bd);for(const k in d)a[k]=Math.max(0,Math.min(100,Math.round(d[k]+(r()-.5)*30)));for(const k of FTK)a[k]=rjit(r)}return norm(a)}
/* 收藏解鎖：跟星軌計畫的奇物連動 */
const owned=id=>{if(!id)return true;try{return(window.META&&META.M.cu&&META.M.cu[id]|0)>0}catch(e){return false}};
const curOf=id=>{try{return META.CUR.find(c=>c.id===id)}catch(e){return null}};
/* ---------- v73 解鎖：初始只開少量基本款，其餘跟著等級、季節通行證、節慶、收藏慢慢開放 ---------- */
const UK='puzzlebox.avul';let UL={};try{UL=JSON.parse(localStorage.getItem(UK))||{}}catch(e){UL={}}
const svUL=()=>{try{localStorage.setItem(UK,JSON.stringify(UL))}catch(e){}};
const PALK={tc1:'clo',tc2:'clo',bc1:'clo',bc2:'clo',sc1:'clo',sc2:'clo',htc:'clo',glc:'clo',nkc:'clo',bkc:'clo',hc:'hair',h2:'hair',bc:'hair',fc:'hair',ec:'eye',lp:'lip',sk:'skin'};
const uid=(k,v)=>(PALK[k]||k)+':'+v;
const isSt=v=>{const p=window.AV3&&AV3.PRE[v];return!!(p&&ED&&['gd','fs','ey','br','ns','mo','hf','hb'].every(k=>ED[k]===p.a[k]))};
const rng_=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const BASE=new Set([].concat(
  [0,1,2].map(v=>'fs:'+v),rng_(0,13).map(v=>'skin:'+v),['ea:0'],rng_(0,3).map(v=>'bd:'+v),
  [0,1,2,5].map(v=>'ey:'+v),[0,1,2,4,11].map(v=>'eye:'+v),[0,1,3,7].map(v=>'br:'+v),[0,1,2].map(v=>'ns:'+v),[0,2,14].map(v=>'mo:'+v),['lip:0','mk:0','bl:0','bl:1','fh:0'],
  [0,2,3,4].map(v=>'hf:'+v),[0,1,2,4].map(v=>'hb:'+v),[0,1,2,3,4,5,9,10].map(v=>'hair:'+v),['hs:0','ht:0','gl:0','er:0','nk:0','tp:0','tp:3','pt:0','bt:0','bt:3','bt:6','bp:0','sh:0','sh:1','bk:0','hd:0'],
  [0,2,4,5,6,10,12,15,16,17,19].map(v=>'clo:'+v),rng_(0,9).map(v=>'po:'+v),
  ['gd:0','gd:1'],rng_(8,13).map(v=>'fs:'+v),rng_(22,33).map(v=>'ey:'+v),rng_(13,24).map(v=>'br:'+v),rng_(12,18).map(v=>'ns:'+v),rng_(18,27).map(v=>'mo:'+v),rng_(19,30).map(v=>'hf:'+v),rng_(16,27).map(v=>'hb:'+v),rng_(28,36).map(v=>'hair:'+v),rng_(14,17).map(v=>'eye:'+v)));
/* 長相（臉、五官、頭髮、膚色、體型）全部免費；衣服配件照原本的方式開放。BASE 不動，衣服的等級順序才不會跑掉 */
const LOOKS=new Set(['fs','ea','skin','bd','gd','ey','eye','br','ns','mo','lip','mk','bl','fh','hf','hb','hair','hs']);
const FNM={ny:'新年星光祭',val:'情人星語節',kid:'童趣遊樂節',hal:'萬聖夜行祭',xm:'聖誕星燈節',cny:'新春團圓祭',lan:'元宵燈謎節',dw:'端午龍舟祭',qx:'七夕鵲橋節',mid:'中秋賞月節',ann:'週年慶'};
const FEST={'ht:25':'xm','ht:38':'xm','nk:4':'xm','ht:21':'ny','mk:12':'ny','hd:12':'ny','gl:8':'val','mk:9':'val','er:6':'val','ht:14':'kid','hd:9':'kid','hd:2':'kid','ht:15':'hal','bk:7':'hal','mk:8':'hal',
  'tp:33':'cny','nk:9':'cny','hb:11':'lan','hb:10':'lan','ht:18':'dw','nk:10':'dw','er:5':'qx','ht:17':'qx','er:9':'mid','bk:8':'mid','ht:30':'mid','tp:42':'ann'};
const PASSP=['tp:34','ht:46','gl:7','hd:20','sh:19','tp:40','ht:41','bk:15','tp:37','ht:37','tp:35','ht:44','gl:15','hd:16','bt:15','tp:36','ht:43','bk:10','tp:39','ht:45','tp:14','ht:42','sh:11','tp:21','bk:6'],PTIERS=[8,16,24,32,40];
/* 前髮、挑染改免費後，通行證空出來的兩格換成衣服；舊的兩個照樣不排進等級，其他衣服的等級才不會跑掉 */
const PASS0=['hf:8','hs:5'],PASS1=['tp:37','tp:39'];/* PASS1：原本靠等級也拿得到，照樣有效 */
let LVM=null;
function lvMap(){if(LVM)return LVM;LVM={};const keys=['tp','ht','hf','hb','clo','ey','bt','mo','sh','gl','hair','br','hd','nk','er','bk','mk','pt','fh','ns','hs','eye','bp','fs','lip','skin','ea'];
  const src={clo:CLO,hair:HAIR,eye:EYEC,lip:LIPC,skin:SKIN},bk={};
  keys.forEach(k=>{const L=src[k]||SLOTS[k];bk[k]=[];L.forEach((_,v)=>{const id=k+':'+v,sk=src[k]?({clo:'tc1',hair:'hc',eye:'ec',lip:'lp',skin:'sk'})[k]:k;if(BASE.has(id)||FEST[id]||(PASSP.includes(id)&&!PASS1.includes(id))||PASS0.includes(id)||lockOf(sk,v))return;bk[k].push(id)})});
  let i=0,more=true;while(more){more=false;for(const k of keys){const id=bk[k].shift();if(id){LVM[id]=2+Math.floor(i/2.5);i++;more=true}}}
  return LVM}
const curLv=()=>{try{return META.lvl().L|0}catch(e){return 1}};
function rule(k,v){if(k==='cs')return v?{t:'d'}:null;if(v<0||LOOKS.has(PALK[k]||k))return null;const id=uid(k,v);if(BASE.has(id))return null;const c=lockOf(k,v);if(c)return{t:'c',id:c};if(FEST[id])return{t:'f',f:FEST[id]};const pi=PASSP.indexOf(id);if(pi>=0)return{t:'p',i:pi};return{t:'l',L:lvMap()[id]||999}}
/* 全衣櫃：輸入開通碼的玩家可以穿全部衣服和配件。只放雜湊，碼不寫進程式；不動收藏、布料、星塵 */
let ALLC=0;const AKEY='puzzlebox.allclothes',AHASH='7c303bba3392a06cab462d5fd92f6861d8af126d065fe9725ac2a1e58cb71274',wearCo=id=>CO.own(id)||!!ALLC&&CO.has(id);
async function setAll(code){const c=String(code||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(!c)return false;
  try{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(c));if(Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('')!==AHASH)return false}catch(e){return false}
  ALLC=1;try{localStorage.setItem(AKEY,c)}catch(e){}return true}
try{const c=localStorage.getItem(AKEY);if(c)setTimeout(()=>setAll(c).then(ok=>{if(ok)refresh()}),0)}catch(e){}
function isOpen(k,v){if(k==='_st')return true;const r=rule(k,v);if(!r)return true;if(ALLC&&k!=='po'&&k!=='bd')return k!=='cs'||CO.has(v);if(r.t==='d')return CO.has(v)&&CO.own(v);if(UL[uid(k,v)])return true;if(r.t==='c')return owned(r.id);if(r.t==='l')return curLv()>=r.L;return PASS1.includes(uid(k,v))&&curLv()>=(lvMap()[uid(k,v)]||999)}
function offer(s){const n=PASSP.length;return PTIERS.map((t,j)=>({id:PASSP[(s*5+j)%n],t}))}
/* 節慶代幣、通行證階數到了就永久解鎖 */
function syncUL(){let ch=0;try{CO.sync().forEach((id,i)=>setTimeout(()=>META.toast(`得到華服「${CO.L[id].n}」`,'到「捏角色」的華服頁穿上','#ffd166'),500+i*700))}catch(e){}try{const M=META.M;
    if(M.fs&&M.fs.id&&(M.fs.t|0)>=10){const fk=String(M.fs.id).replace(/\d+$/,'');for(const id in FEST)if(FEST[id]===fk&&!UL[id]){UL[id]=1;ch=1}}
    for(const key in(M.fk||{})){const fk=key.replace(/\d+$/,'');for(const id in FEST)if(FEST[id]===fk&&!UL[id]){UL[id]=1;ch=1}}
    if(M.sz&&M.sz.s!=null){const tier=Math.floor((M.sz.pt|0)/120);offer(M.sz.s).forEach(o=>{if(tier>=o.t&&!UL[o.id]){UL[o.id]=1;ch=1}})}}catch(e){}
  if(ch)svUL();return ch}
function ruleText(k,v){const r=rule(k,v);if(!r)return'';if(r.t==='d')return CO.how(v);if(r.t==='c')return lockInfo(r.id);if(r.t==='l')return`升到 Lv ${r.L} 解鎖（現在 Lv ${curLv()}，玩任何遊戲都會加經驗）`;
  if(r.t==='f')return`${FNM[r.f]}限定：節慶期間玩遊戲集到 10 個節慶代幣就解鎖`;
  let s=0,t=0;try{s=META.M.sz.s|0;t=Math.floor((META.M.sz.pt|0)/120)}catch(e){}const o=offer(s).find(x=>x.id===uid(k,v));
  return o?`本季星軌通行證第 ${o.t} 階解鎖（目前第 ${t} 階）`:'之後季節的星軌通行證獎勵，換季時會輪到'}
function tag(k,v){if(k==='_st')return'';const r=rule(k,v);if(!r||isOpen(k,v))return r&&r.t==='c'?'✦':'';if(r.t==='l')return'Lv'+r.L;if(r.t==='c')return'🔒';if(r.t==='f')return({xm:'🎄',ny:'🎉',val:'💝',kid:'🎈',hal:'🎃',cny:'🧧',lan:'🏮',dw:'🐉',qx:'🎋',mid:'🥮',ann:'🎂'})[r.f]||'🎊';return'🎫'}
function openCount(){let a=0,b=0;for(const k in SLOTS){if(PALK[k]&&!['tc1','hc','ec','lp','sk'].includes(k))continue;SLOTS[k].forEach((_,v)=>{if(k==='cs'&&(!v||v>999||!CO.has(v)))return;b++;if(isOpen(k,v))a++})}return[a,b]}


/* ---------- 繪製主體 ---------- */
function build(a,pose,ph,view){B={c:new Array(BW*BH).fill(null),t:new Array(BW*BH).fill('')};const HL=[];WARD=view==='b'?1:0;try{
  const sk=SKIN[a.sk],skd=shade(sk,-.14),skd2=shade(sk,-.28),hcol=HAIR[a.hc],hc=/^#/.test(hcol)?hcol:hcol==='RAINBOW'?'#ff6a8a':'#3a2a7a';
  const hw=FS[a.fs][1],FW=y=>y<3?[5,7,8][Math.max(0,y)]||4:hw[Math.min(17,y-3)];
  const tw=[6,5,7,6][a.bd],round=a.bd===3,TL=16-tw,TR=15+tw;
  const c1=CLO[a.tc1],c2=CLO[a.tc2],b1=CLO[a.bc1],b2=CLO[a.bc2],s1=CLO[a.sc1],s2=CLO[a.sc2],hk=CLO[a.htc],gk=CLO[a.glc],nk=CLO[a.nkc],bkc=CLO[a.bkc];
  const fcol=a.fc<0?hc:(HAIR[a.fc][0]==='#'?HAIR[a.fc]:hc),bcol=a.bc<0?shade(hc,-.25):(HAIR[a.bc][0]==='#'?HAIR[a.bc]:hc);
  const walk=pose==='walk',lift=walk?[ph?2:0,ph?0:2]:[0,0],bob=walk&&ph?0:0;
  /* 手臂端點 */
  const SLx=TL-2,SRx=TR+2,SY=24;let hL=[SLx-(pose==='hurt'?2:0),33],hR=[SRx+(pose==='hurt'?2:0),33];
  if(walk){hL=[SLx+(ph?1:-1)*0,ph?32:34];hR=[SRx,ph?34:32]}
  if(pose==='atk')hR=[SRx+7,25];if(pose==='cast'||pose==='cheer'){hL=[SLx-2,14];hR=[SRx+2,14]}if(pose==='wave')hR=[SRx+3,15];if(pose==='guard'){hL=[13,28];hR=[18,28]}
  const top=TP[a.tp][0];const T={sl:.36,sc:c1,cuff:null,stripe:null,wide:0,glove:null,hide:0,legs:null,long:0,post:null,puff:null,noBelt:0};
  /* ===== 1. 背飾（最後面） ===== */
  const bk=a.bk;
  if(bk===1){[[-1]].forEach(()=>{for(let s=0;s<2;s++){const m=x=>s?31-x:x;for(let k=0;k<5;k++){ell(m(6-k*.6),22+k*3,4.5-k*.4,3,k%2?'#f4f6ff':'#e2e8fa','bk')}ell(m(8),20,4,3,'#ffffff','bk');for(let k=0;k<4;k++)px(m(4-k*.5),24+k*3,'#c8d0ea','bk')}})}
  if(bk===2){for(let s=0;s<2;s++){const m=x=>s?31-x:x,c=a.bkc===5?'#4a1a2a':bkc;ln(m(10),22,m(1),16,2,c,'bk');for(let k=0;k<4;k++){ln(m(1+k*2),16+k,m(2+k*2),31-k*2,1,shade(c,-.2),'bk');rc(m(1+k*2)-(s?1:0),17+k,2,12-k*2,c,'bk')}ln(m(1),16,m(1),12,1,c,'bk')}}
  if(bk===3){for(let s=0;s<2;s++){const m=x=>s?31-x:x;ell(m(5),19,5,6,bkc,'bk');ell(m(6),31,4,4.5,shade(bkc,-.12),'bk');ell(m(4),18,1.6,1.6,CLO[a.tc2]||'#fff','bk');ell(m(5),31,1.2,1.2,'#ffffff','bk');px(m(3),22,shade(bkc,.4),'bk')}}
  if(bk===4||bk===17){const c=a.bkc===5?(bk===17?'#1d3a8a':'#b0142a'):bkc;for(let y=22;y<=44;y++){const w=Math.min(12,8+((y-22)>>2));rc(16-w,y,w*2,1,y%3?c:shade(c,-.1),'bk')}rc(4,44,24,1,shade(c,-.3),'bk');mr(4,30,1,14,shade(CLO[a.tc2],-.05),'bk')}
  if(bk===5){mr(TL-2,25,2,9,bkc,'bk');mr(TL-2,25,2,1,shade(bkc,.3),'bk')}
  if(bk===6){ln(4,17,22,36,2,'#5a3a1e','bk');ell(23,36,5,4,bkc===CLO[5]?'#c87a2a':bkc,'bk');ell(20,33,3.5,3,bkc===CLO[5]?'#c87a2a':bkc,'bk');ell(22,35,1.3,1.3,'#2a1a10','bk');rc(3,15,3,3,'#2a1a10','bk')}
  if(bk===7){const c=a.bkc===5?hc:bkc;ln(20,36,27,33,2,c,'bk');ln(27,33,27,25,2,c,'bk');ln(27,25,25,22,2,c,'bk')}
  if(bk===8){const c=a.bkc===5?'#e8782a':bkc;ell(26,32,5,7,c,'bk');ell(27,26,3.5,3.5,'#ffffff','bk');ell(24,37,3,2,c,'bk')}
  if(bk===9){mr(5,22,4,12,'#a8b0c0','bk');mr(5,22,4,1,'#e8ecf4','bk');mr(6,24,2,1,'#ff4d6d','bk');mr(5,34,4,1,'#5a6070','bk');mr(6,35,2,2,'#ffb703','bk');mr(6,37,2,2,'#ff7a2a','bk');mr(7,39,1,1,'#ffe066','bk')}
  if(bk===10){const c=a.bkc===5?'#3a8a3a':bkc;ell(16,30,11,9,c,'bk');for(let k=0;k<5;k++)ell(6+k*5,30+(k%2?-2:2),2,2,shade(c,-.2),'bk')}
  if(bk===11){ln(5,14,22,38,2,'#5a3a1e','bk');rc(3,12,5,2,'#ffb703','bk');rc(4,10,3,2,'#c8ccd8','bk')}
  if(bk===13){for(let s=0;s<2;s++){const m=x=>s?31-x:x;ell(m(4),18,3,5.5,'#fff6c8','bk');ell(m(3),26,3,4,'#ffe89a','bk');ell(m(5),32,2.2,3,'#ffd84a','bk');ell(m(7),21,2.4,3,'#ffffff','bk')}}
  if(bk===14){rc(21,15,4,15,'#8a5a2e','bk');rc(21,15,4,1,'#c8a070','bk');for(let k=0;k<3;k++){rc(21+k,12,1,3,'#d8dce8','bk');px(21+k,11,k%2?'#ffffff':'#ff4d6d','bk')}}
  if(bk===15){ell(25,27,4,4.5,'#c8a070','bk');ell(22.5,23,1.4,1.4,'#c8a070','bk');ell(27.5,23,1.4,1.4,'#c8a070','bk');px(24,27,'#1e1620','bk');px(26,27,'#1e1620','bk');px(25,28,'#5a3a1e','bk')}
  if(bk===16){for(let s=0;s<2;s++){const m=x=>s?31-x:x;ln(m(10),23,m(1),15,2,'#8a92a4','bk');ln(m(10),26,m(0),25,2,'#a8b0c0','bk');ln(m(10),29,m(2),34,2,'#8a92a4','bk');px(m(1),15,'#4cc9f0','bk');px(m(0),25,'#4cc9f0','bk');px(m(2),34,'#4cc9f0','bk')}}
  if(bk===17){for(let k=0;k<7;k++)star(6+((k*7)%20),26+((k*5)%16),'#ffe066','bk')}
  if(bk===12){const c=a.bkc===5?'#2a9d4a':bkc;ln(18,36,24,41,4,c,'bk');ln(24,41,30,44,3,c,'bk');for(let k=0;k<4;k++)px(20+k*3,37+k*2-2,'#ffe066','bk')}
  /* ===== 2. 後髮 ===== */
  const hb=a.hb;const hbT='hairb';
  const backRows=(y0,y1,hwf)=>{for(let y=y0;y<=y1;y++){const w=hwf(y);if(w>0)rc(16-w,y,w*2,1,hc,hbT)}};
  if(hb>=1&&hb!==10&&hb!==11||hb===10||hb===11)backRows(0,10,y=>FW(Math.max(3,y))+(y<2?0:2));
  if(hb===1)backRows(3,14,y=>FW(y)+2);
  if(hb===2){backRows(3,19,y=>Math.max(FW(Math.min(y,12))+2,10));rc(7,20,18,1,hc,hbT)}
  if(hb===3)backRows(3,25,y=>y>22?9-(y-22):y>16?10:11);
  if(hb===4)backRows(3,34,y=>y>30?9-(y-30):y>16?10:11);
  if(hb===5)backRows(3,43,y=>y>39?9-(y-39):y>16?10:11);
  if(hb===6)backRows(3,33,y=>11+Math.round(Math.sin(y*.7)*1.2)-(y>30?y-30:0));
  if(hb===7){ell(26,9,3,3.5,hc,hbT);for(let y=10;y<=24;y++)rc(25+Math.round(Math.sin(y*.4)),y,3-(y>21?1:0),1,hc,hbT);rc(25,8,2,2,'#ff4d6d',hbT)}
  if(hb===8){ell(17,-2,4,3,hc,hbT);for(let y=-2;y<=20;y++)rc(22+Math.round(Math.sin((y+2)*.3)*2),y,3,1,hc,hbT);rc(20,-2,2,2,'#ff4d6d',hbT)}
  if(hb===9){for(const s of[0,1])for(let y=3;y<=28;y++){const w=y<8?3:y>24?2:4,x=s?27+Math.round(Math.sin(y*.3)):5-w+1-Math.round(Math.sin(y*.3));rc(x,y,w,1,hc,hbT)}mr(5,3,2,2,'#ff4d6d',hbT)}
  if(hb===10){ell(16,-1,4,3.2,hc,hbT);rc(14,1,4,1,'#ff4d6d',hbT)}
  if(hb===11){ell(8,0,3.5,3,hc,hbT);ell(24,0,3.5,3,hc,hbT)}
  if(hb===13){for(let y=4;y<=26;y++)rc(4-Math.round(Math.sin(y*.35)*1.5),y,3,1,hc,hbT);rc(4,5,3,2,'#ff4d6d',hbT)}
  if(hb===15)backRows(-1,14,y=>FW(Math.max(3,y))+3-((y*7)%3===0?1:0));
  /* ===== 3. 腿、下身、鞋 ===== */
  const legB=[44-lift[0],44-lift[1]],LX=[10,17];
  for(const s of[0,1])rc(LX[s],35,5,legB[s]-34,sk,'skin');
  const bt=a.bt;const bshade=(c)=>(x,y)=>x===LX[0]||x===LX[1]?shade(c,-.15):c;
  const legs=(y1,c,w0,t)=>{for(const s of[0,1]){const yb=Math.min(y1,legB[s]);rc(LX[s]-(w0||0),35,5+(w0||0)*2,yb-34,typeof c==='function'?c:bshade(c),t||'bot')}rc(10,35,12,2,c,t||'bot')};
  if([0,1,2,4,5,9,11,12,16].includes(bt)){legs(bt===12?41:44,b1);if(bt===9){for(const s of[0,1])rc(LX[s]+4,35,1,legB[s]-34,sk,'skin');rc(10,35,12,2,b1,'bot')}}
  if(bt===1||bt===2){for(const s of[0,1]){rc(LX[s]+1,36,1,legB[s]-36,shade(b1,.18),'bot2')}rc(10,35,12,1,shade(b1,-.25),'bot2');px(15,35,'#ffd166','bot2')}
  if(bt===2){mr(11,39,2,2,sk,'skin');mr(12,42,2,1,sk,'skin');mr(11,38,2,1,'#f4f4f4','bot2')}
  if(bt===3)legs(38,b1);
  if(bt===4){for(const s of[0,1]){rc(s?LX[s]+4:LX[s],35,1,legB[s]-35,b2,'bot2');rc(LX[s],legB[s]-1,5,2,shade(b1,-.2),'bot2')}}
  if(bt===5){mr(10,38,2,3,shade(b1,-.18),'bot2');mr(10,38,2,1,shade(b1,.2),'bot2')}
  if(bt===6)for(let y=35;y<=39;y++){const w=6+((y-35)>>1);rc(16-w,y,w*2,1,b1,'bot')}
  if(bt===7)for(let y=35;y<=40;y++){const w=6+((y-35)*.6|0);rc(16-w,y,w*2,1,(x)=>(x+(y>36?1:0))%3===0?shade(b1,-.18):b1,'bot')}
  if(bt===8){for(let y=35;y<=45;y++){const w=6+((y-35)*.35|0);rc(16-w,y,w*2,1,b1,'bot')}}
  if(bt===10){legs(43,b1,1);for(const s of[0,1])rc(LX[s],Math.min(43,legB[s])-0,5,1,b2,'bot2')}
  if(bt===11){}
  if(bt===13){for(let y=35;y<=39;y++){const w=y===35||y===39?7:8;rc(16-w,y,w*2,1,b1,'bot')}rc(9,39,14,1,b2,'bot2')}
  if(bt===14){for(const s of[0,1]){for(let y=35;y<=legB[s];y++){const ex=(y-35)/4|0;rc(s?16:16-6-ex,y,6+ex,1,b1,'bot')}}rc(15,37,2,8,shade(b1,-.3),'bot2')}
  if(bt===15){for(let y=35;y<=39;y++){const w=y<37?7:10-(y-37);rc(16-w,y,w*2,1,(x)=>(x+y)%2?b1:shade(b1,.2),'bot')}}
  if(bt===16){for(const s of[0,1])rc(LX[s]+1,36,1,legB[s]-37,shade(b1,.45),'bot2')}
  if(bt===17){legs(44,b1);for(const s of[0,1])rc(LX[s]+2,37,1,legB[s]-37,shade(b1,.18),'bot2');rc(10,35,12,1,'#2a1e18','bot2');px(15,35,'#c8ccd8','bot2')}
  if(bt===18){legs(37,b1);for(const s of[0,1])for(let x=0;x<5;x++)px(LX[s]+x,38,x%2?'#e8eef8':shade(b1,.35),'bot2');rc(10,35,12,1,shade(b1,-.25),'bot2');px(15,35,'#ffd166','bot2')}
  if(bt===19)for(let y=35;y<=40;y++){const w=6+((y-35)*.6|0);rc(16-w,y,w*2,1,(x)=>x%3===0&&y%3===0?mix(b1,b2,.85):x%3===0||y%3===0?mix(b1,b2,.5):b1,'bot2')}
  if(bt===20){for(let y=35;y<=46;y++){const w=y<=42?6:7+(y-43);rc(16-w,y,w*2,1,b1,'bot')}rc(9,43,14,1,shade(b1,.25),'bot2')}
  if(bt===21){legs(38,b1);rc(10,35,1,4,b2,'bot2');rc(21,35,1,4,b2,'bot2');rc(10,38,12,1,shade(b1,-.2),'bot2')}
  if(bt===22){for(const s of[0,1])for(let y=35;y<=legB[s];y++){const ex=y>42?2:y>39?1:0;rc(LX[s]-ex,y,5+ex*2,1,b1,'bot')}rc(10,35,12,2,b1,'bot')}
  if(bt===23){for(let y=35;y<=38;y++){const w=[7,8,8,7][y-35];rc(16-w,y,w*2,1,(x)=>(x+y)%3===0?shade(b1,.25):b1,'bot')}rc(9,35,14,1,b2,'bot2')}
  if(bt===24){legs(39,b1);mr(10,37,2,2,shade(b1,-.2),'bot2');mr(10,37,2,1,shade(b1,.2),'bot2');rc(10,39,12,1,shade(b1,-.2),'bot2')}
  /* 鞋子 */
  const sh=a.sh;for(const s of[0,1]){const yb=legB[s],x0=s?17:9,fy=yb+1;
    const shaft=(yt,c)=>rc(LX[s]-(s?0:0),yt,5,fy-yt,c,'shoe');
    if(sh===0){rc(x0,fy,6,2,s1,'shoe');rc(x0+1,fy,3,1,s2,'shoe2');rc(x0,fy+2,6,1,'#f4f4f4','shoe2')}
    if(sh===1){rc(x0,fy,6,2,s1,'shoe');rc(s?x0+3:x0,fy+1,3,1,'#f4f4f4','shoe2');rc(x0,fy+2,6,1,'#f4f4f4','shoe2');px(x0+2,fy,'#ffffff','shoe2')}
    if(sh===2){shaft(yb-3,s1);rc(x0,fy,6,2,s1,'shoe');rc(x0,fy+2,6,1,shade(s1,-.45),'shoe2');rc(LX[s],yb-3,5,1,shade(s1,.25),'shoe2')}
    if(sh===3){shaft(38,s1);rc(x0,fy,6,2,s1,'shoe');rc(x0,fy+2,6,1,shade(s1,-.45),'shoe2');rc(LX[s],38,5,1,s2,'shoe2')}
    if(sh===4){rc(x0,fy,6,2,sk,'skin');rc(x0,fy,6,1,s1,'shoe');px(x0+2,fy+1,s1,'shoe');rc(x0,fy+2,6,1,s2===CLO[0]?'#c8a070':s2,'shoe2')}
    if(sh===5){rc(x0,fy,6,2,sk,'skin');rc(x0,fy+1,6,1,s1,'shoe');rc(x0,fy+2,6,1,shade(s1,-.3),'shoe2')}
    if(sh===6){rc(x0,fy,6,3,s1===CLO[5]?'#3a2418':s1,'shoe');px(x0+(s?4:1),fy,'#ffffff','shoe2')}
    if(sh===7){rc(x0+1,fy,4,1,sk,'skin');rc(x0,fy+1,6,1,s1,'shoe');rc(s?x0+4:x0+1,fy+2,1,1,s1,'shoe');rc(s?x0:x0+3,fy+2,2,1,s1,'shoe');px(x0+(s?1:4),fy,s2,'shoe2')}
    if(sh===8){shaft(40,s1);rc(x0,fy,6,3,s1,'shoe');rc(LX[s]+1,41,1,4,shade(s1,.5),'shoe2')}
    if(sh===9){rc(x0,fy-1,6,3,s1,'shoe');rc(x0,fy+2,6,1,'#5a5a6a','shoe2');px(x0+1,fy+3,'#ffd040','shoe2');px(x0+4,fy+3,'#ffd040','shoe2')}
    if(sh===10){rc(x0+1,fy,5,2,sk,'skin');for(let k=0;k<3;k++)px(x0+(s?4-k:1+k),fy+1,skd,'skin')}
    if(sh===11){rc(LX[s]-1,yb-3,7,fy-yb+3,s1,'shoe');for(let k=0;k<7;k+=2)px(LX[s]-1+k,yb-4,s1,'shoe');rc(x0,fy,6,3,s1,'shoe');rc(x0,fy+2,6,1,shade(s1,-.3),'shoe2')}
    if(sh===12){rc(LX[s]-1,yb-2,7,fy-yb+2,s1,'shoe');rc(x0-1,fy,8,3,s1,'shoe');rc(LX[s]-1,yb-1,7,1,s2,'shoe2');rc(x0-1,fy+2,8,1,'#5a5a6a','shoe2')}
    if(sh===13){rc(LX[s],40,5,fy-40,s2,'shoe2');rc(x0,fy,6,3,s1,'shoe');rc(x0+1,fy,3,1,shade(s1,.25),'shoe2')}
    if(sh===15){rc(LX[s],yb-3,5,fy-yb+3,s1,'shoe');rc(x0,fy,6,2,s1,'shoe');rc(x0,fy+2,6,1,'#2a1e18','shoe2');for(let k=0;k<2;k++)px(LX[s]+2,yb-3+k*2,s2===s1?'#f4f4f4':s2,'shoe2');px(x0+1,fy+2,'#ffd040','shoe2');px(x0+4,fy+2,'#ffd040','shoe2')}
    if(sh===16){const c=s1===CLO[5]?'#ffc2d4':s1;rc(x0+1,fy,5,2,c,'shoe');rc(x0+1,fy+2,5,1,shade(c,-.2),'shoe2');px(LX[s]+1,yb-1,c,'shoe2');px(LX[s]+3,yb-2,c,'shoe2');px(LX[s]+1,yb-3,c,'shoe2');px(LX[s]+3,yb-4,c,'shoe2')}
    if(sh===17){const c=s1===CLO[5]?'#c8a070':s1;rc(x0+1,fy,5,2,sk,'skin');px(x0+3,fy,s2===CLO[0]?'#c1121f':s2,'shoe2');px(x0+3,fy+1,s2===CLO[0]?'#c1121f':s2,'shoe2');rc(x0,fy+2,6,1,c,'shoe');px(x0+1,fy+3,c,'shoe');px(x0+4,fy+3,c,'shoe')}
    if(sh===18){rc(LX[s],yb-2,5,fy-yb+2,s1,'shoe');rc(x0,fy,6,2,s1,'shoe');rc(x0,fy+2,6,1,'#f4f4f4','shoe2');px(s?LX[s]:LX[s]+4,yb-1,'#f4f4f4','shoe2');rc(s?x0+4:x0,fy+1,2,1,'#f4f4f4','shoe2');rc(LX[s],yb-2,5,1,s2===s1?'#f4f4f4':s2,'shoe2')}
    if(sh===19){const c=s1===CLO[5]?'#ffc2d4':s1;ell(x0+3,fy+1.5,3.4,2,c,'shoe');px(x0+1,fy-1,c,'shoe');px(x0+4,fy-1,c,'shoe');px(x0+1,fy,'#ff8fab','shoe2');px(x0+4,fy,'#ff8fab','shoe2');px(x0+2,fy+1,'#1e1620','shoe2');px(x0+4,fy+1,'#1e1620','shoe2')}
    if(sh===20){const c=s1===CLO[5]?'#2a9d4a':s1;rc(x0,fy+1,6,2,c,'shoe');rc(LX[s],fy,5,1,c,'shoe');const tx=s?x0+6:x0-1;px(tx,fy+1,c,'shoe');px(tx,fy,c,'shoe');px(s?tx-1:tx+1,fy-1,c,'shoe');px(s?tx-1:tx+1,fy-2,'#ffe066','shoe2')}
    if(sh===14){rc(LX[s],39,5,fy-39,'#f4f4f4','shoe2');rc(LX[s],40,5,1,s2,'shoe2');rc(LX[s],42,5,1,s2,'shoe2');rc(x0,fy,6,2,s1,'shoe');rc(x0,fy+2,6,1,'#f4f4f4','shoe2')}}
  /* ===== 4. 上衣 ===== */
  const body=(col,y1,t)=>{for(let y=23;y<=(y1||34);y++){const w=tw-(y===23?1:0)+(round&&y>=27&&y<=33?1:0);rc(16-w,y,w*2,1,col,t||'top')}};
  const tp=a.tp;const crew=()=>rc(14,23,4,1,shade(c1,-.28),'top2');
  const skirtFlare=(y0,y1,w0,w1,col)=>{for(let y=y0;y<=y1;y++){const w=Math.round(w0+(w1-w0)*(y-y0)/Math.max(1,y1-y0));rc(16-w,y,w*2,1,col,'top')}};
  if(tp===26){for(let y=22;y<=33;y++){const w=Math.min(11,6+(y-22));rc(16-w,y,w*2,1,c1,'top')}rc(5,29,22,1,c2,'top2');rc(5,31,22,1,c2,'top2');rc(14,22,4,1,sk,'skin');T.hide=1}
  else if(tp===27){body(c1);rc(TL,23,tw*2,2,sk,'skin');rc(TL,25,tw*2,1,c2,'top2');T.sl=0}
  else if(tp===25){body(c1);rc(15,23,1,11,'#d0d2dc','top2');rc(TL,32,tw*2,1,c2,'top2');T.sl=.92;T.legs=c1}
  else if(tp===24){body(c2);rc(TL,23,TL<10?6:5,11,c1,'top');rc(18,23,TR-17,11,c1,'top');px(14,27,'#ffd166','top2');px(14,30,'#ffd166','top2');T.sl=.92;T.sc=c2}
  else{body(c1);
    if(tp===0||tp===3){crew();T.sl=tp?0.92:.36}
    if(tp===1){rc(13,23,6,1,sk,'skin');rc(14,24,4,1,sk,'skin');rc(15,25,2,1,sk,'skin');px(13,24,c2,'top2');px(18,24,c2,'top2');px(14,25,c2,'top2');px(17,25,c2,'top2')}
    if(tp===2){rc(TL,23,2,3,sk,'skin');rc(TR-1,23,2,3,sk,'skin');rc(13,23,6,2,sk,'skin');T.sl=0}
    if(tp===4){T.sl=.95;rc(12,29,8,3,shade(c1,-.15),'top2');px(14,24,c2,'top2');px(14,25,c2,'top2');px(17,24,c2,'top2');px(17,25,c2,'top2')}
    if(tp===5){T.sl=.92;T.cuff=c2;rc(TL,33,tw*2,2,c2,'top2');rc(13,23,6,1,c2,'top2');for(let y=25;y<33;y+=2)rc(TL,y,tw*2,1,shade(c1,-.07),'top')}
    if(tp===6||tp===7){T.sl=.92;const cc=tp===7?'#f4f4f4':c2;if(tp===7){body('#f4f4f4');T.sc='#f4f4f4'}mp(13,23,cc,'top2');mp(14,23,cc,'top2');mp(14,24,cc,'top2');
      if(tp===6)for(let y=25;y<34;y+=2)px(15,y,c2,'top2');else{rc(15,23,2,1,shade(c2,-.2),'top2');rc(15,24,2,7,c2,'top2');px(15,31,c2,'top2')}}
    if(tp===8){T.sl=.92;rc(14,23,4,9,'#f4f4f4','top2');rc(15,24,2,6,c2,'top2');px(15,23,shade(c2,-.2),'top2');px(16,23,shade(c2,-.2),'top2');mp(13,24,shade(c1,-.2),'top2');mp(13,25,shade(c1,-.2),'top2');px(15,32,'#1e1e28','top2');px(15,34,'#1e1e28','top2')}
    if(tp===9){T.sl=.92;rc(14,23,4,11,c2,'top2');rc(13,23,1,11,shade(c1,-.3),'top2');rc(18,23,1,11,shade(c1,-.3),'top2');mp(12,23,shade(c1,.2),'top2');mp(12,24,shade(c1,.2),'top2')}
    if(tp===10){T.sl=.92;T.stripe=c2;rc(15,23,1,12,'#d0d2dc','top2');rc(13,23,6,1,c2,'top2');rc(TL,34,tw*2,1,c2,'top2')}
    if(tp===11){T.sl=.36;T.cuff=c2;crew();rc(13,23,6,1,c2,'top2');const D=[[1,1,1,0,1,0,1,0,1,1,1,1,0,0,1]];const dg='111101101101111',sev='111001001001001';for(let i=0;i<15;i++){if(sev[i]==='1')px(13+i%3,26+(i/3|0),c2,'top2');if(dg[i]==='1')px(17+i%3,26+(i/3|0),c2,'top2')}}
    if(tp===12){T.sl=.36;T.cuff=c2;rc(TL,23,tw*2,3,c2,'top2');rc(TL,25,tw*2,1,'#f4f4f4','top2');rc(14,23,4,2,sk,'skin');rc(14,26,4,2,'#d02a3a','top2');px(15,28,'#d02a3a','top2');px(16,28,'#d02a3a','top2')}
    if(tp===13){T.sl=.3;crew();rc(TL,30,tw*2,1,c2,'top2');skirtFlare(35,40,7,10,c1);T.long=40}
    if(tp===14){T.sl=.25;crew();rc(13,26,6,2,c2,'top2');px(15,28,c2,'top2');skirtFlare(31,44,8,13,c1);for(let y=36;y<=44;y+=4)rc(4,y,24,1,shade(c1,-.12),'top');T.long=44}
    if(tp===15){body(c2);T.sc=c2;rc(12,27,8,8,c1,'top');mr(12,23,2,5,c1,'top');px(12,27,'#ffd166','top2');px(19,27,'#ffd166','top2');crew()}
    if(tp===16){T.sl=.95;rc(14,24,4,10,c2,'top2');rc(13,23,1,12,shade(c1,-.2),'top2');rc(18,23,1,12,shade(c1,-.2),'top2');mr(TL,35,5,6,c1,'top');rc(TR-3,29,3,2,shade(c1,-.12),'top2');T.long=40}
    if(tp===17){T.sl=.92;rc(13,23,6,1,c2,'top2');for(let y=25;y<=32;y+=3){px(13,y,c2,'top2');px(18,y,c2,'top2')}}
    if(tp===18){T.sl=.95;T.glove=shade(c1,-.1);for(let y=26;y<=32;y+=3)rc(TL,y,tw*2,1,shade(c1,-.25),'top2');ell(TL-1,24,3,2.5,shade(c1,.2),'top2');ell(TR+1,24,3,2.5,shade(c1,.2),'top2');rc(TL,33,tw*2,1,c2,'top2');rc(15,27,2,3,c2,'top2')}
    if(tp===19){body(c1);for(let y=23;y<=34;y++){px(TL-1,y,c1,'top');px(TR+1,y,c1,'top')}rc(13,26,6,4,'#2a2a3a','top2');px(14,27,'#ff4d6d','top2');px(16,27,'#5ee07a','top2');px(17,28,c2,'top2');rc(12,22,8,1,'#c8ccd8','top2');T.sl=1;T.glove='#f4f4f4'}
    if(tp===20){T.sl=.9;T.wide=1;for(let y=35;y<=44;y++)rc(9,y,14,1,c1,'top');ln(13,23,18,29,1,c2,'top2');rc(TL,29,tw*2,3,c2,'top2');T.long=44}
    if(tp===21){T.sl=1;T.wide=1;skirtFlare(34,46,tw,11,c1);rc(15,23,2,24,c2,'top2');rc(5,46,22,1,c2,'top2');crew();T.long=46}
    if(tp===22){T.sl=.92;T.cuff=c2;mr(TL,35,6,6,c1,'top');rc(15,24,1,16,shade(c1,-.3),'top2');for(let x=11;x<=20;x++)px(x,22+((x*3)%2),c2,'top2');rc(11,23,10,1,c2,'top2');T.long=40}
    if(tp===28){T.sl=.92;rc(14,23,4,11,c2,'top2');rc(13,23,1,11,shade(c1,-.3),'top2');rc(18,23,1,11,shade(c1,-.3),'top2');mp(12,23,shade(c1,.2),'top2');mp(13,24,shade(c1,.2),'top2');mr(10,26,3,2,shade(c1,-.15),'top2');mr(10,28,3,1,shade(c1,.3),'top2');px(11,26,'#ffc83a','top2');px(20,26,'#ffc83a','top2')}
    if(tp===29){T.sl=.92;rc(14,23,4,9,'#f4f4f4','top2');rc(13,24,2,2,c2,'top2');rc(17,24,2,2,c2,'top2');rc(15,24,2,1,shade(c2,-.2),'top2');mp(13,26,shade(c1,-.25),'top2');mp(14,27,shade(c1,-.25),'top2');rc(10,27,2,2,'#ffc83a','top2');px(15,32,'#ffc83a','top2');px(16,32,'#ffc83a','top2')}
    if(tp===30){T.sl=0;rc(TL,23,2,3,sk,'skin');rc(TR-1,23,2,3,sk,'skin');rc(14,23,4,1,sk,'skin');for(let k=0;k<4;k++){px(12+k,26+k,c2,'top2');px(19-k,26+k,c2,'top2');px(12+k,27+k,c2,'top2');px(19-k,27+k,c2,'top2')}rc(TL,33,tw*2,2,c2,'top2');star(15,26,'#ffffff','top2')}
    if(tp===31){T.sl=1;T.cuff=shade(c1,-.2);for(let y=23;y<=34;y++){px(TL-1,y,c1,'top');px(TR+1,y,c1,'top');if(y%3===2)rc(TL-1,y,tw*2+2,1,shade(c1,-.18),'top2')}rc(15,23,1,12,shade(c1,-.35),'top2');T.post=()=>{rc(12,20,8,3,c1,'top2');rc(12,22,8,1,shade(c1,-.2),'top2')}}
    if(tp===32){body('#f4f4f4');T.sc='#f4f4f4';T.sl=.92;for(let y=24;y<=34;y++)for(let x=TL;x<=TR;x++){if(y<29&&Math.abs(x-15.5)<29-y-0.5)continue;px(x,y,((x+y)%4===0||(x-y+40)%4===0)?c2:c1,'top2')}rc(TL,34,tw*2,1,shade(c1,-.2),'top2');mp(13,23,'#f4f4f4','top2');mp(14,24,'#e0e0e8','top2')}
    if(tp===33){T.sl=.92;T.cuff=c2;rc(15,23,1,12,shade(c1,-.25),'top2');for(const y of[25,28,31]){rc(13,y,5,1,c2,'top2');px(12,y,c2,'top2')}T.post=()=>{rc(13,21,6,2,c2,'top2');rc(13,22,6,1,shade(c2,-.2),'top2')}}
    if(tp===34){T.sl=0;rc(TL,23,tw*2,2,sk,'skin');rc(TL,25,tw*2,1,shade(c1,.3),'top2');skirtFlare(35,42,6,7,c1);skirtFlare(43,46,8,12,c1);for(let k=0;k<12;k++)px(TL+((k*5)%(tw*2)),26+((k*7)%20),'#ffffff','top2');T.long=46}
    if(tp===35||tp===36){T.sl=1;T.glove=c1;T.legs=c1;T.noBelt=1;if(tp===35){ell(16,30,4,4,c2,'top2');px(16,24,shade(c1,-.3),'top2')}else{for(let y=25;y<=33;y+=2)rc(13,y,6,1,c2,'top2');for(let y=24;y<=34;y+=3){px(TL-1,y,c2,'top2');px(TR+1,y,c2,'top2')}}}
    if(tp===37){T.sl=.95;mr(TL,35,6,6,c1,'top');rc(15,23,1,17,shade(c1,-.3),'top2');for(const y of[26,30,34])px(14,y,'#f4f4f4','top2');rc(TL+1,24,1,8,shade(c1,.45),'top2');T.long=40}
    if(tp===38){body(c2);T.sc=c2;rc(12,26,8,9,c1,'top');rc(12,35,8,4,c1,'top');mr(12,23,1,3,c1,'top');rc(14,30,4,2,shade(c1,-.15),'top2');rc(TL,29,tw*2,1,shade(c1,-.25),'top2');T.long=38}
    if(tp===39){T.sl=.92;T.sc=c2;T.cuff=c1;rc(TL,33,tw*2,2,shade(c1,-.2),'top2');rc(TL,33,tw*2,1,'#f4f4f4','top2');rc(13,23,6,1,'#f4f4f4','top2');star(11,27,c2,'top2');for(let y=25;y<=31;y+=2)px(16,y,'#f4f4f4','top2')}
    if(tp===40){T.sl=.18;T.puff=c2;rc(12,24,3,3,c2,'top2');rc(17,24,3,3,c2,'top2');rc(15,25,2,2,'#ffe066','top2');skirtFlare(31,39,8,11,c1);rc(5,39,22,1,'#f4f4f4','top2');rc(6,35,20,1,shade(c1,.3),'top2');star(16,29,'#ffe066','top2');T.long=39}
    if(tp===41){body('#9aa0b0');T.sc='#9aa0b0';T.sl=.92;for(let y=23;y<=34;y++)for(let x=TL;x<=TR;x++)if((x+y)%2)px(x,y,'#848a9a','top2');rc(12,23,8,15,c1,'top');rc(15,26,2,7,c2,'top2');rc(13,28,6,2,c2,'top2');rc(TL,32,tw*2,1,'#5a3a1e','top2');px(15,32,'#ffc83a','top2');T.long=37}
    if(tp===42){T.sl=.36;T.cuff=c2;for(let y=23;y<=34;y++)for(let x=TL;x<=TR;x++)if((x*7+y*3)%5===0)px(x,y,shade(c1,.45),'top2');rc(TL,34,tw*2,1,c2,'top2');rc(13,23,6,1,c2,'top2');star(16,28,'#ffe066','top2')}
    if(tp===23){T.sl=.36;rc(14,23,4,1,sk,'skin');rc(15,24,2,1,sk,'skin');mp(13,23,shade(c1,.2),'top2');mp(14,24,shade(c1,.2),'top2')}
  }
  if(T.legs){for(const s of[0,1])rc(LX[s],35,5,legB[s]-34,T.legs,'top');rc(10,35,12,2,T.legs,'top');if(!T.noBelt)rc(10,35,12,1,c2,'top2')}
  /* ===== 5. 手臂 ===== */
  if(!T.hide){for(const s of[0,1]){const sx=s?SRx:SLx,h=s?hR:hL,sl=T.sl;
    ln(sx,SY,h[0],h[1]-1,3,(q)=>q<=sl?T.sc:sk,'arm');
    if(T.wide&&sl>.5){const mx=Math.round(sx+(h[0]-sx)*.8),my=Math.round(SY+(h[1]-SY)*.8);rc(mx-2,my-1,5,2,T.sc,'arm')}
    if(T.cuff&&sl>.3){const q=sl,cx=Math.round(sx+(h[0]-sx)*q),cy=Math.round(SY+(h[1]-1-SY)*q);rc(cx-1,cy,3,1,T.cuff,'top2')}
    if(T.stripe){ln(sx+(s?1:-1),SY,h[0]+(s?1:-1),h[1]-2,1,T.stripe,'top2')}
    rc(h[0]-1,h[1]-1,3,2,T.glove||sk,T.glove?'arm':'skin');px(h[0]-1,h[1],T.glove?shade(T.glove,-.2):skd,'skin')}
    if(T.puff){ell(SLx+.5,24.5,2.6,2,T.puff,'top2');ell(SRx+.5,24.5,2.6,2,T.puff,'top2')}}
  /* 吊帶褲肩帶 */
  if(bt===11){mr(12,23,2,7,b1,'bot');rc(12,29,8,6,b1,'bot');px(12,24,'#ffd166','bot2');px(19,24,'#ffd166','bot2');rc(14,31,4,2,shade(b1,-.18),'bot2')}
  /* 背包肩帶 */
  if(bk===5||bk===15){mr(TL+1,23,1,9,bk===15?'#8a5a2e':shade(bkc,-.2),'top2')}
  /* ===== 6. 脖子、頸飾 ===== */
  rc(13,20,6,3,skd,'skin');rc(13,22,6,1,skd2,'skin');if(T.post)T.post();
  if(tp===4)for(let x=10;x<=21;x++)for(let y=19;y<=22;y++){if(Math.abs(x-15.5)>3.5)px(x,y,shade(c1,-.12),'top2')}
  const nkI=a.nk;
  if(nkI===1||nkI===11){for(let x=13;x<=18;x++)px(x,23+(x===15||x===16?2:x===14||x===17?1:0),'#ffd166','nk');if(nkI===11)star(15.5,27,'#ffe066','nk')}
  if(nkI===2){for(let x=12;x<=19;x++)px(x,23+(x>=14&&x<=17?(x===15||x===16?2:1):0),'#fffaf0','nk')}
  if(nkI===3){rc(13,22,2,3,nk,'nk');rc(17,22,2,3,nk,'nk');rc(15,23,2,1,shade(nk,-.25),'nk')}
  if(nkI===4){rc(11,21,10,3,nk,'nk');rc(17,24,3,8,nk,'nk');for(let x=11;x<=20;x+=3)px(x,22,CLO[a.tc2]===nk?'#f4f4f4':CLO[a.tc2],'nk');rc(17,31,3,1,shade(nk,-.3),'nk')}
  if(nkI===5){ln(13,22,15,26,1,'#d02a3a','nk');ln(18,22,16,26,1,'#3a86ff','nk');ell(16,28,2,2,'#ffc83a','nk');px(15,27,'#fff3b0','nk')}
  if(nkI===6){for(let x=12;x<=19;x++)px(x,23+(x>=14&&x<=17?(x===15||x===16?2:1):0),x%2?'#ffc83a':'#e8a020','nk');rc(15,26,2,2,'#ffc83a','nk')}
  if(nkI===7){rc(13,21,6,1,nk,'nk');px(15,22,'#c8ccd8','nk')}
  if(nkI===8){for(let x=11;x<=20;x++){const y=23+(x>=13&&x<=18?(x>=15&&x<=16?2:1):0);px(x,y,['#ff4d6d','#ffe066','#ffffff','#ff8fab'][x%4],'nk');px(x,y+1,x%2?'#5ab84a':['#ff4d6d','#ffe066'][x%2],'nk')}}
  if(nkI===9){rc(13,21,6,1,'#d02a3a','nk');rc(15,22,2,2,'#ffc83a','nk')}
  if(nkI===10){for(let y=22;y<=26;y++){const w=Math.max(0,4-(y-22));rc(16-w,y,w*2,1,nk,'nk')}px(14,23,'#f4f4f4','nk');px(17,24,'#f4f4f4','nk')}
  /* ===== 7. 頭 ===== */
  /* 耳朵 */
  const eL=16-FW(11);
  if(a.ea===0){mr(eL-1,10,1,4,sk,'skin');mr(eL-1,11,1,2,skd,'skin')}
  if(a.ea===1){mr(eL-1,9,1,5,sk,'skin');mr(eL-2,8,1,4,sk,'skin');mr(eL-3,7,1,2,sk,'skin');mr(eL-1,10,1,2,skd,'skin')}
  if(a.ea===2){mr(eL-2,9,2,6,sk,'skin');mr(eL-1,10,1,4,skd,'skin')}
  if(a.ea===3){mr(eL-1,11,1,2,sk,'skin')}
  for(let r=0;r<18;r++){const w=hw[r];rc(16-w,3+r,w*2,1,sk,'skin')}
  for(let r=14;r<18;r++){const w=hw[r];px(16-w,3+r,skd,'skin');px(15+w,3+r,skd,'skin')}
  /* 臉部記號與腮紅 */
  const bl=a.bl;if(bl){const bc=bl===3?'#e85a4a':'#ff7a9a',t=bl===1?.35:.55;mr(9,14,3,1,(x,y)=>mix(sk,bc,t),'skin');if(bl>=2)mr(10,15,2,1,(x,y)=>mix(sk,bc,t*.7),'skin');if(bl===3)rc(14,13,4,1,(x)=>mix(sk,bc,.35),'skin')}
  const mk=a.mk;
  if(mk===1){[[10,14],[12,15],[11,16],[9,15]].forEach(([x,y])=>mp(x,y,mix(sk,'#8a4a2a',.45),'skin'))}
  if(mk===2)px(20,16,'#3a2418','skin');if(mk===6)px(11,14,'#3a2418','skin');
  if(mk===3){ln(9,8,12,14,1,'#c06a6a','skin')}
  if(mk===4){rc(19,14,4,2,'#f0d0a8','mk');px(20,14,'#d8b088','mk');px(21,15,'#d8b088','mk')}
  if(mk===5)star(21,15,'#ffd040','mk');if(mk===9)heart(21,14,'#ff4d6d','mk');
  if(mk===7){mr(8,14,4,1,'#d02a3a','mk');mr(8,16,4,1,'#d02a3a','mk')}
  if(mk===8){mr(6,15,4,1,'#4a3a3a','mk');mr(6,17,4,1,'#4a3a3a','mk')}
  if(mk===10)mr(10,14,4,1,mix(sk,'#5a3a6a',.35),'skin');
  if(mk===11){rc(8,14,3,1,'#ff4d6d','mk');rc(8,15,3,1,'#ffd040','mk');rc(8,16,3,1,'#4cc9f0','mk')}
  if(mk===12){[[9,13],[22,15],[20,12],[11,16]].forEach(([x,y])=>px(x,y,'#fffbe0','mk'))}
  if(mk===13){px(22,8,'#ff8fab','mk');px(23,9,'#ff8fab','mk');px(21,9,'#ff8fab','mk');px(22,10,'#ff8fab','mk');px(22,9,'#ffe066','mk')}
  /* 眼睛 */
  const hurt=pose==='hurt'||pose==='ko';
  const eyeMap={k:OUTC,w:'#ffffff',i:EYEC[a.ec],p:shade(EYEC[a.ec],-.55),s:skd,l:OUTC,y:'#ffd040',r:'#ff4d6d'};
  let ey=EY[a.ey];if(hurt)ey=EY[21];
  const er=ey[1],emir=ey[2];
  tpl(er,10,10,eyeMap,'eye',0);if(ey[4]&&!hurt)tpl(EY[5][1],18,10,eyeMap,'eye',0);else tpl(er,18,10,eyeMap,'eye',!!emir);
  er.forEach((r,j)=>{const i=r.search(/[pi]/);if(i>=0&&!HL.length){HL.push([10+i,10+j],[18+(emir?3-r.lastIndexOf(r[i]):i),10+j])}});if(ey[4])HL.length=Math.min(HL.length,1);
  /* 眉毛 */
  const bro=BR[a.br];if(bro[1].length){const bmap={b:bcol};const by=8-(bro[1].length>1?0:0);
    if(bro[3]===1){tpl(['bbbb'],10,7,bmap,'brow');tpl(['bbbb'],18,8,bmap,'brow')}
    else{tpl(bro[1],10,by,bmap,'brow',0);tpl(bro[1],18,by,bmap,'brow',!!bro[2]);if(bro[3]===2)rc(14,9,4,1,bcol,'brow')}}
  /* 鼻子 */
  const nsm={s:shade(sk,-.2),d:shade(sk,-.4),h:shade(sk,.15),r:'#ff5a5a'};tpl(NS[a.ns][1],14,13,nsm,'skin');
  /* 嘴巴 */
  const mom={k:'#4a1e24',m:'#5a1a24',t:'#ffffff',g:'#ff7a8a',l:LIPC[a.lp]};tpl((hurt?MO[4]:MO[a.mo])[1],13,16,mom,'mouth');
  /* 鬍子 */
  const fh=a.fh,fc=fcol;
  if(fh===1){for(let y=15;y<=20;y++)for(let x=16-hw[y-3];x<16+hw[y-3];x++){if(gt(x,y)==='skin'&&(x+y)%2===0&&!(y>=16&&y<=18&&x>=13&&x<=18))px(x,y,mix(sk,fc,.4),'skin')}}
  if(fh===2||fh===11){rc(12,15,8,1,fc,'fh');mp(11,16,fc,'fh')}
  if(fh===3){rc(13,15,6,1,fc,'fh');mp(12,15,fc,'fh');mp(11,14,fc,'fh');mp(10,13,fc,'fh')}
  if(fh===4||fh===11){rc(14,19,4,1,fc,'fh');rc(15,20,2,2,fc,'fh')}
  if(fh===5||fh===6){for(let y=14;y<=20;y++){const w=hw[y-3];for(let x=16-w;x<16+w;x++){if(y<16&&Math.abs(x-15.5)<w-2)continue;if(y>=16&&y<=18&&x>=13&&x<=18)continue;px(x,y,fc,'fh')}}rc(12,21,8,1,fc,'fh');rc(13,15,6,1,fc,'fh');
    if(fh===6)for(let y=22;y<=29;y++){const w=Math.max(1,4-((y-22)>>1));rc(16-w,y,w*2,1,fc,'fh')}}
  if(fh===7){for(let y=19;y<=21;y++){const w=hw[Math.min(17,y-3)];rc(16-w+1,y,(w-1)*2,1,fc,'fh')}}
  if(fh===8)rc(15,19,2,1,fc,'fh');
  if(fh===9){for(let y=12;y<=20;y++){const w=hw[y-3];px(16-w,y,fc,'fh');px(15+w,y,fc,'fh')}rc(12,20,8,1,fc,'fh')}
  if(fh===10){for(let y=8;y<=14;y++){const w=hw[y-3];px(16-w,y,fc,'fh');px(15+w,y,fc,'fh')}}
  /* 低雙辮（在臉前） */
  if(hb===14){for(const s of[0,1])for(let y=12;y<=32;y++){const x=s?22:7;rc(x,y,3,1,(y%3===0)?shade(hc,-.2):hc,hbT)}mr(7,32,3,1,'#ff4d6d',hbT)}
  if(hb===12){for(let y=12;y<=32;y++)rc(22+(y>20?1:0),y,3,1,y%3===0?shade(hc,-.2):hc,hbT);rc(23,33,3,1,'#ff4d6d',hbT)}
  /* ===== 8. 前髮 ===== */
  const hf=a.hf,HT_='hair';
  const cap=(y0,y1,ex,col)=>{for(let y=y0;y<=y1;y++){const w=(y<3?[5,7,8][Math.max(0,y)]||4:FW(y)+1)+(ex||0);rc(16-w,y,w*2,1,col||hc,HT_)}};
  const fringe=f=>{for(let x=16-FW(6);x<16+FW(6);x++){const yb=f(x);for(let y=3;y<=yb;y++)px(x,y,hc,HT_)}};
  const sides=(yT,w)=>{for(let y=3;y<=yT;y++){const fw=FW(y);rc(16-fw-1,y,w,1,hc,HT_);rc(15+fw-w+2,y,w,1,hc,HT_)}};
  if(hf===1)cap(1,4,0,mix(hc,sk,.4));
  if(hf===2||hf===15){cap(0,5);fringe(x=>5+(x%3===0?1:0));sides(9,1);if(hf===15){px(17,-1,hc,HT_);px(18,-2,hc,HT_);px(18,-3,hc,HT_);px(17,-4,hc,HT_)}}
  if(hf===3){cap(0,5);fringe(x=>x<13?4:Math.min(8,5+((x-13)>>1)));sides(10,1);rc(12,0,1,4,shade(hc,-.3),HT_)}
  if(hf===4){cap(0,6);fringe(x=>8);sides(12,2)}
  if(hf===5){cap(0,5);fringe(x=>4+Math.floor(Math.abs(x-15.5)/2));sides(13,2);rc(15,0,2,3,shade(hc,-.35),HT_)}
  if(hf===6){cap(1,5);for(let k=0;k<6;k++){const bx=Math.round(7+k*3.3);for(let j=0;j<4;j++){const w=4-j;rc(bx+(j>>1)+(k<3?0:0),1-j,w,1,hc,HT_)}}fringe(x=>5+(x%2));sides(8,1)}
  if(hf===7){cap(-1,6,1);fringe(x=>6+((x>>1)%2));sides(12,2);for(let y=-1;y<6;y+=2)for(let x=6;x<26;x+=3)if(gt(x+(y%4?1:0),y)===HT_)px(x+(y%4?1:0),y,shade(hc,-.22),HT_)}
  if(hf===8){ell(16,4,13,10,hc,HT_);fringe(x=>5);for(let k=0;k<26;k++){const x=4+(k*7)%25,y=-4+(k*5)%15;if(gt(x,y)===HT_)px(x,y,shade(hc,-.2),HT_)}}
  if(hf===9){cap(1,4,0,mix(hc,sk,.45));for(let y=-5;y<=4;y++)rc(13,y,6,1,(x)=>x===13||x===18?shade(hc,-.2):hc,HT_);for(let k=0;k<3;k++)rc(14+k*2-1,-6,1,1,hc,HT_)}
  if(hf===10){cap(-1,4);fringe(x=>4);for(let x=9;x<23;x+=4)rc(x,0,2,1,shade(hc,.3),HT_)}
  if(hf===11){cap(0,5);for(let k=0;k<9;k++){const x=6+(k*5)%20,y=-2+(k*3)%3;px(x,y,hc,HT_);px(x+1,y+1,hc,HT_)}fringe(x=>6+((x*7)%3));sides(10,1)}
  if(hf===12){cap(0,5);fringe(x=>Math.round(11-(x-7)*6/17));sides(11,2)}
  if(hf===13){cap(0,6);fringe(x=>7);for(let y=3;y<=19;y++){const fw=FW(Math.min(y,16));rc(16-fw-1,y,3,1,hc,HT_);rc(15+fw-1,y,3,1,hc,HT_)}}
  if(hf===14){cap(0,5);fringe(x=>6+Math.round(Math.sin(x*.9)*1.2));sides(12,2)}
  if(hf===16){cap(0,5);ell(16,0,9,4.5,hc,HT_);fringe(x=>4);rc(10,-3,8,1,shade(hc,.3),HT_)}
  if(hf===17){cap(0,5);fringe(x=>4+Math.min(6,Math.round(Math.abs(x-15.5)*.8)));sides(14,2)}
  if(hf===18){cap(0,5,0,null);for(let y=0;y<=8;y++)for(let x=4;x<15;x++)if(gt(x,y)===HT_)px(x,y,mix(hc,sk,.45),HT_);fringe(x=>x<15?4:Math.min(10,5+((x-15)>>1)));sides(12,0);for(let y=3;y<=14;y++){const fw=FW(y);rc(15+fw,y,2,1,hc,HT_)}}
  if(hf===0){}
  /* ===== 9. 耳環 ===== */
  const erI=a.er,ex=eL-1;
  const earR=(f)=>{for(const s of[0,1]){const m=x=>s?31-x:x;f(m)}};
  if(erI===1)earR(m=>{px(m(ex),14,'#bfe8ff','ear');px(m(ex),15,'#ffffff','ear')});
  if(erI===2)earR(m=>{px(m(ex),14,'#ffc83a','ear');px(m(ex)-1,15,'#ffc83a','ear');px(m(ex)+1,15,'#ffc83a','ear');px(m(ex),16,'#ffc83a','ear')});
  if(erI===3)earR(m=>{px(m(ex),14,'#fffaf0','ear');px(m(ex),15,'#e8e0d0','ear')});
  if(erI===4)earR(m=>{rc(m(ex),14,1,4,'#ffc83a','ear');px(m(ex),18,'#ff4d6d','ear')});
  if(erI===5)earR(m=>star(m(ex),16,'#ffe066','ear'));
  if(erI===6)earR(m=>heart(m(ex),14,'#ff4d6d','ear'));
  if(erI===7)earR(m=>{rc(m(ex),14,1,4,'#d0d2dc','ear');px(m(ex)-1,15,'#d0d2dc','ear');px(m(ex)+1,15,'#d0d2dc','ear')});
  if(erI===8)earR(m=>{rc(m(ex),14,1,2,'#ffc83a','ear');rc(m(ex)-1,16,2,4,'#2ec4b6','ear');px(m(ex),19,'#a8ece4','ear')});
  if(erI===9)earR(m=>{px(m(ex),14,'#ffe066','ear');px(m(ex)-1,15,'#ffe066','ear');px(m(ex),16,'#ffe066','ear')});
  if(erI===10)earR(m=>{px(m(ex),10,'#d0d2dc','ear');px(m(ex),12,'#d0d2dc','ear');px(m(ex),14,'#ffc83a','ear')});
  /* ===== 10. 眼鏡 ===== */
  const gl=a.gl,gk2=gk;
  const frame=(x0,y0,w,h,c,fill)=>{for(const s of[0,1]){const X=s?31-x0-w+1:x0;if(fill)rc(X+1,y0+1,w-2,h-2,fill,'gl');rc(X,y0,w,1,c,'gl');rc(X,y0+h-1,w,1,c,'gl');rc(X,y0,1,h,c,'gl');rc(X+w-1,y0,1,h,c,'gl')}};
  if(gl===1){for(const s of[0,1]){const X=s?18:9;rc(X+1,9,4,1,gk2,'gl');rc(X+1,14,4,1,gk2,'gl');rc(X,10,1,4,gk2,'gl');rc(X+5,10,1,4,gk2,'gl')}rc(15,11,2,1,gk2,'gl')}
  if(gl===2){frame(9,9,6,6,gk2);rc(15,11,2,1,gk2,'gl')}
  if(gl===3){frame(9,9,6,6,gk2);rc(9,10,6,1,gk2,'gl');rc(17,10,6,1,gk2,'gl');rc(15,10,2,2,gk2,'gl')}
  if(gl===4){rc(9,9,6,1,gk2,'gl');rc(17,9,6,1,gk2,'gl');rc(9,10,1,2,gk2,'gl');rc(22,10,1,2,gk2,'gl');rc(15,10,2,1,gk2,'gl')}
  if(gl===5){frame(9,10,6,4,gk2===CLO[4]?'#1e1e28':gk2,'#1a1a24');rc(15,11,2,1,gk2,'gl');px(10,11,'#6a6a7a','gl');px(18,11,'#6a6a7a','gl')}
  if(gl===6){for(const s of[0,1]){const X=s?17:9;rc(X,10,6,3,mix('#3a3a5a',gk2,.35),'gl');rc(X+1,13,4,1,mix('#3a3a5a',gk2,.35),'gl');rc(X,9,6,1,'#ffc83a','gl')}rc(15,10,2,1,'#ffc83a','gl')}
  if(gl===7){for(const s of[0,1]){const cx=s?20:11;px(cx,9,gk2,'gl');rc(cx-2,10,5,1,gk2,'gl');rc(cx-1,11,3,2,'#ffffff33'==='x'?gk2:gk2,'gl');px(cx-2,13,gk2,'gl');px(cx+2,13,gk2,'gl')}rc(15,11,2,1,gk2,'gl');rc(10,11,3,2,'#ffffff','gl');rc(19,11,3,2,'#ffffff','gl');px(11,11,OUTC,'gl');px(20,11,OUTC,'gl')}
  if(gl===8){const c=gk2===CLO[4]?'#ff4d6d':gk2;for(const s of[0,1]){const X=s?18:9;rc(X,10,2,1,c,'gl');rc(X+3,10,2,1,c,'gl');rc(X,11,5,1,c,'gl');rc(X+1,12,3,1,c,'gl');px(X+2,13,c,'gl')}rc(14,11,4,1,c,'gl');px(10,10,'#ffffff','gl')}
  if(gl===9){rc(18,9,5,1,'#ffc83a','gl');rc(18,14,5,1,'#ffc83a','gl');rc(17,10,1,4,'#ffc83a','gl');rc(23,10,1,4,'#ffc83a','gl');ln(23,14,24,20,1,'#ffc83a','gl')}
  if(gl===10){rc(4,10,24,2,gk2===CLO[4]?'#5a3a1e':gk2,'gl');ell(12,11,3,2.6,'#7ad8ff','gl');ell(20,11,3,2.6,'#7ad8ff','gl');px(11,10,'#ffffff','gl');px(19,10,'#ffffff','gl')}
  if(gl===11){rc(8,9,16,5,gk2===CLO[4]?'#2a2a3a':gk2,'gl');rc(9,12,14,1,'#4cc9f0','gl');rc(5,10,3,2,'#2a2a3a','gl');rc(24,10,3,2,'#2a2a3a','gl')}
  if(gl===12){ln(7,6,25,12,1,'#1e1e28','gl');rc(9,9,5,5,'#1e1e28','gl')}
  if(gl===13){frame(9,9,6,5,'#f4f4f4');rc(10,10,4,3,'#ff4d6d','gl');rc(18,10,4,3,'#4cc9f0','gl');rc(15,10,2,1,'#f4f4f4','gl')}
  if(gl===14){frame(9,10,6,4,gk2);px(8,9,gk2,'gl');px(23,9,gk2,'gl');rc(15,11,2,1,gk2,'gl')}
  if(gl===15){rc(7,10,18,3,gk2===CLO[4]?'#ff4d6d':gk2,'gl');rc(7,10,18,1,'#ffffff','gl');rc(6,10,1,3,'#2a2a3a','gl');rc(25,10,1,3,'#2a2a3a','gl')}
  /* ===== 11. 帽子 ===== */
  const ht=a.ht,hk2=hk;const dome=(y0,y1,col,ex)=>{for(let y=y0;y<=y1;y++){const k=y-y0,w=Math.min(11+(ex||0),[6,9,10][k]||11+(ex||0));rc(16-w,y,w*2,1,col,'hat')}};
  if(ht===1){dome(-1,4,hk2);rc(6,5,20,1,shade(hk2,-.15),'hat');rc(7,6,18,1,shade(hk2,-.35),'hat');px(15,-2,shade(hk2,-.2),'hat');px(16,-2,shade(hk2,-.2),'hat');rc(14,1,4,2,CLO[a.tc2]===hk2?'#f4f4f4':CLO[a.tc2],'hat2')}
  if(ht===2){dome(-1,4,hk2);rc(6,4,20,1,shade(hk2,-.3),'hat');rc(14,3,4,2,'#00000000'===''?hk2:shade(hk2,-.4),'hat2');rc(11,-2,10,1,shade(hk2,-.2),'hat')}
  if(ht===3){dome(-2,5,hk2);for(let x=6;x<26;x+=2)rc(x,0,1,4,shade(hk2,-.1),'hat');rc(6,4,20,3,(x)=>x%2?CLO[a.tc2]:shade(CLO[a.tc2],-.15),'hat2');ell(16,-3,2.6,2.2,CLO[a.tc2],'hat2')}
  if(ht===4){dome(0,4,hk2);rc(4,5,24,1,shade(hk2,-.15),'hat');rc(3,6,26,1,shade(hk2,-.3),'hat')}
  if(ht===5){const c=a.htc===15?'#8a5a2e':hk2;for(let y=-3;y<=3;y++)rc(9,y,14,1,c,'hat');px(15,-3,shade(c,-.3),'hat');px(16,-3,shade(c,-.3),'hat');rc(9,2,14,1,'#3a2418','hat2');rc(1,4,30,1,c,'hat');rc(3,5,26,1,shade(c,-.2),'hat');px(0,3,c,'hat');px(31,3,c,'hat')}
  if(ht===6){const c=a.htc===15?'#1e1e28':hk2;rc(9,-9,14,12,c,'hat');rc(9,0,14,2,a.htc===15?'#c1121f':CLO[a.tc2],'hat2');rc(5,3,22,2,c,'hat');rc(10,-9,3,9,shade(c,.2),'hat')}
  if(ht===7){rc(9,0,14,3,'#ffc83a','hat');for(const x of[9,13,16,19,22]){const xx=x===16?15:x;rc(xx,-3,x===16?2:1,3,'#ffc83a','hat');px(xx,-4,'#fff3b0','hat')}[[11,1,'#ff4d6d'],[15,1,'#4cc9f0'],[20,1,'#5ee07a']].forEach(([x,y,c])=>rc(x,y,x===15?2:1,1,c,'hat2'));rc(9,2,14,1,'#c88a10','hat')}
  if(ht===8){rc(10,3,12,1,'#d8dce8','hat');rc(15,0,2,3,'#d8dce8','hat');px(15,1,'#c77dff','hat2');px(16,1,'#c77dff','hat2');px(12,2,'#d8dce8','hat');px(19,2,'#d8dce8','hat')}
  if(ht===9||ht===10){const c=a.htc===15?(ht===9?'#3a2a9a':'#2a1a3a'):hk2;for(let y=-12;y<=2;y++){const w=Math.max(1,Math.round((y+12)*.62)),cx=16+(ht===10?Math.round((y+12<6?(6-(y+12))*-.8:0)):Math.round((y+12<5?(5-(y+12))*.6:0)));rc(cx-w,y,w*2,1,c,'hat')}rc(4,3,24,2,c,'hat');rc(6,1,20,1,ht===9?'#ffe066':CLO[a.tc2],'hat2');if(ht===9){star(13,-4,'#ffe066','hat2');star(18,-7,'#ffe066','hat2')}}
  if(ht===11){for(const [x,y,r] of[[11,-4,3.5],[16,-6,4],[21,-4,3.5],[16,-2,5]])ell(x,y,r,r*.9,'#ffffff','hat');rc(8,0,16,4,'#f4f4f4','hat');rc(8,3,16,1,'#d8dce8','hat')}
  if(ht===12){const c=a.htc===15?'#b8c0d0':hk2;dome(-2,4,c);for(let y=5;y<=13;y++){const fw=FW(y);rc(16-fw-1,y,2,1,c,'hat');rc(15+fw,y,2,1,c,'hat')}rc(15,4,2,4,c,'hat');rc(9,3,14,1,shade(c,-.25),'hat');for(let y=-6;y<=-2;y++)rc(15,y,2,1,'#c1121f','hat2');px(14,-5,'#c1121f','hat2')}
  if(ht===13){for(let x=7;x<=24;x++)px(x,x<10||x>21?1:-1,hk2,'hat');rc(10,-2,12,1,hk2,'hat');for(const s of[0,1]){const X=s?24:5;rc(X,8,3,7,hk2,'hat');rc(s?X:X+2,9,1,5,CLO[a.tc2],'hat2')}}
  if(ht===14){for(const x of[12,20]){ell(x,-5,2,6,hk2,'hat');ell(x,-4,1,4,'#ffb3c6','hat2')}rc(9,1,14,1,hk2,'hat')}
  if(ht===15||ht===30){const c=ht===30&&a.htc===15?'#e8782a':hk2;for(const s of[0,1]){const m=x=>s?31-x:x,h=ht===30?6:4;for(let j=0;j<h;j++)rc(m(8+(s?j>>1:0))-(s?(2-(j>>1)):0)+(s?0:j>>1),2-j,3-(j>>1),1,c,'hat');px(m(10),0,ht===30?'#ffffff':'#ffb3c6','hat2');px(m(10),1,ht===30?'#ffffff':'#ffb3c6','hat2')}}
  if(ht===16){const c=a.htc===15?'#ff4d6d':hk2;rc(18,-1,3,5,c,'hat');rc(25,-1,3,5,c,'hat');rc(19,0,8,3,c,'hat');rc(21,0,3,3,shade(c,-.25),'hat2');px(19,0,shade(c,.3),'hat')}
  if(ht===17){for(let x=7;x<=24;x+=2){px(x,3,'#5ab84a','hat');ell(x+.5,2,1.3,1.3,['#ff4d6d','#ffe066','#ffffff','#c77dff','#ff8fab'][(x>>1)%5],'hat2')}}
  if(ht===18){rc(7,4,18,2,hk2,'hat');rc(23,5,3,3,hk2,'hat');px(26,8,hk2,'hat')}
  if(ht===19){for(let x=9;x<=22;x++){px(x,-5,'#ffe066','hat');px(x,-3,'#ffc83a','hat')}px(8,-4,'#ffe066','hat');px(23,-4,'#ffe066','hat')}
  if(ht===20){const c=a.htc===15?'#8a1a2a':hk2;for(const s of[0,1]){const m=x=>s?31-x:x;rc(m(9)-(s?1:0),0,2,3,c,'hat');rc(m(8)-(s?1:0),-2,2,2,c,'hat');px(m(8),-3,c,'hat');px(m(9),-4,shade(c,.3),'hat')}}
  if(ht===21){for(let y=-9;y<=2;y++){const w=Math.max(1,Math.round((y+9)*.45));rc(16-w,y,w*2,1,(x)=>((y+30)>>1)%2?hk2:CLO[a.tc2],'hat')}ell(16,-10,1.6,1.6,'#ffe066','hat2')}
  if(ht===22){for(let y=-1;y<=3;y++){const w=y===-1?7:y===3?9:11;rc(16-w-(y>1?1:0),y,w*2,1,hk2,'hat')}px(16,-2,hk2,'hat')}
  if(ht===23){const c=a.htc===15?'#e8c870':hk2;rc(8,-2,16,5,c,'hat');rc(8,1,16,2,CLO[a.tc2],'hat2');rc(1,4,30,1,c,'hat');rc(2,5,28,1,shade(c,-.15),'hat');for(let x=2;x<30;x+=3)px(x,4,shade(c,-.2),'hat')}
  if(ht===24){const c=a.htc===15?'#1e1e28':hk2;rc(9,-3,14,7,c,'hat');rc(3,3,26,2,c,'hat');px(3,2,c,'hat');px(28,2,c,'hat');rc(4,1,3,2,c,'hat');rc(25,1,3,2,c,'hat');rc(15,-1,2,2,'#f4f4f4','hat2');px(14,1,'#f4f4f4','hat2');px(17,1,'#f4f4f4','hat2');rc(3,4,26,1,'#ffc83a','hat2')}
  if(ht===25){const c=a.htc===15?'#d02a3a':hk2;dome(-2,3,c);for(let k=0;k<7;k++)rc(18+k,-2+k,3,2,c,'hat');ell(26,6,2,2,'#ffffff','hat2');rc(6,3,20,3,'#ffffff','hat2')}
  if(ht===26){const c=a.htc===15?'#a8b0c0':hk2;dome(-1,4,c);rc(6,3,20,2,shade(c,-.3),'hat');for(const s of[0,1]){const m=x=>s?31-x:x;rc(m(5)-(s?1:0),0,2,3,'#f4ecd8','hat2');rc(m(4)-(s?1:0),-3,2,3,'#f4ecd8','hat2');px(m(4),-4,'#f4ecd8','hat2')}}
  if(ht===27){rc(7,4,18,2,hk2,'hat');rc(12,4,8,2,'#c8ccd8','hat2');px(14,4,'#6a6a7a','hat2');px(17,4,'#6a6a7a','hat2');ln(25,5,29,9,1,hk2,'hat');ln(25,6,28,11,1,hk2,'hat')}
  if(ht===28){const c=a.htc===15?'#ffc83a':hk2;dome(-2,4,c);rc(5,5,22,1,shade(c,-.2),'hat');rc(15,-2,2,7,shade(c,.25),'hat2')}
  if(ht===29){const c=a.htc===15?'#7a4a24':hk2;dome(-1,4,c);for(let y=5;y<=15;y++){const fw=FW(y);rc(16-fw-1,y,2,1,c,'hat');rc(15+fw,y,2,1,c,'hat')}ell(12,2,2.5,2,'#7ad8ff','hat2');ell(20,2,2.5,2,'#7ad8ff','hat2');rc(14,2,4,1,'#3a2418','hat2')}
  if(ht===31){const c=a.htc===15?'#5ab84a':hk2;for(let y=-2;y<=16;y++){const fw=y<3?[6,9,10,11,11][y+2]:FW(y)+2;rc(16-fw,y,y>=4?2:fw*2,1,c,'hat');if(y>=4)rc(16+fw-2,y,2,1,c,'hat')}for(let k=0;k<4;k++){px(15,-3-k*0,CLO[a.tc2]==='#f4f4f4'?'#ffe066':CLO[a.tc2],'hat2');rc(8+k*5,-3,2,2,'#ffe066','hat2')}px(10,1,'#ffffff','hat2');px(21,1,'#ffffff','hat2')}
  if(ht===32){const c=a.htc===15?'#1e1e28':hk2;rc(9,0,14,4,c,'hat');rc(4,-2,24,2,c,'hat');rc(4,-2,24,1,shade(c,.2),'hat');ln(16,-2,25,1,1,'#ffc83a','hat2');rc(25,1,1,5,'#ffc83a','hat2')}
  if(ht===33||ht===46){const c=ht===46&&a.htc===15?'#a8743a':hk2;for(let y=-2;y<=17;y++){const fw=y<3?[7,9,10,11,11][y+2]:FW(Math.min(y,16))+2;rc(16-fw,y,y>=4?3:fw*2,1,c,'hat');if(y>=4)rc(16+fw-3,y,3,1,c,'hat')}for(let y=4;y<=16;y++){const fw=FW(Math.min(y,16))+2;px(16-fw+2,y,shade(c,-.3),'hat');px(16+fw-3,y,shade(c,-.3),'hat')}}
  if(ht===35){const c=a.htc===15?'#a8845a':hk2;dome(-1,4,(x,y)=>(x%3===0||y%3===0)?shade(c,-.2):c);for(let y=5;y<=9;y++){const fw=FW(y);rc(16-fw-1,y,2,1,c,'hat');rc(15+fw,y,2,1,c,'hat')}rc(15,-2,2,1,shade(c,-.3),'hat')}
  if(ht===36){const c=a.htc===15?'#1d3a8a':hk2;dome(-1,3,c);rc(6,3,20,1,'#1e1e28','hat');rc(7,4,18,1,'#1e1e28','hat2');rc(15,0,2,2,'#ffc83a','hat2');rc(6,2,20,1,shade(c,-.25),'hat')}
  if(ht===37||ht===46){const c=ht===46?(a.htc===15?'#a8743a':hk2):(a.htc===15?'#8a5a2e':hk2);ell(8,0,2.8,2.8,c,'hat');ell(24,0,2.8,2.8,c,'hat');ell(8,0,1.4,1.4,'#ffb3c6','hat2');ell(24,0,1.4,1.4,'#ffb3c6','hat2')}
  if(ht===38){const c=a.htc===15?'#8a5a2e':hk2;for(const s of[0,1]){const m=x=>s?31-x:x;ln(m(10),2,m(8),-4,1,c,'hat');ln(m(8),-1,m(5),-3,1,c,'hat');ln(m(9),-3,m(11),-7,1,c,'hat');ln(m(8),-4,m(6),-8,1,c,'hat')}}
  if(ht===39){const c1h=hk2,c2h=CLO[a.tc2]===hk2?'#ffe066':CLO[a.tc2];rc(7,2,18,2,(x)=>(x>>1)%2?c1h:c2h,'hat');for(let j=0;j<6;j++){rc(9-j,1-j,4,1,c1h,'hat');rc(19+j,1-j,4,1,c2h,'hat')}ell(3.5,-5,1.6,1.6,'#ffe066','hat2');ell(28.5,-5,1.6,1.6,'#ffe066','hat2')}
  if(ht===40){const c=a.htc===15?'#2a9d4a':hk2;for(let y=-6;y<=3;y++){const w=Math.max(1,Math.round((y+7)*.95)),cx=16+Math.round((3-y)*.45);rc(cx-w,y,w*2,1,c,'hat')}ln(20,-7,25,-4,1,c,'hat');ell(26,-3,1.4,1.4,'#ffe066','hat2');rc(6,3,20,1,'#f4f4f4','hat2')}
  if(ht===41){const c=a.htc===15?'#e63946':hk2;ell(16,0.5,13,5.5,c,'hat');for(let y=5;y<=8;y++)for(let x=0;x<32;x++)if(gt(x,y)==='hat')px(x,y,y===5?'#f4ecd8':null);rc(4,5,24,1,'#f4ecd8','hat2');[[9,-1,1.6],[16,-3,2],[22,0,1.6],[12,2,1.1],[26,2,1]].forEach(([x,y,r])=>ell(x,y,r,r,'#ffffff','hat2'))}
  if(ht===42){const c=hk2;for(let x=7;x<=24;x++)px(x,x<10||x>21?2:1,c,'hat');ln(11,1,9,-6,1,'#2a2a3a','hat');ln(20,1,22,-6,1,'#2a2a3a','hat');const bc2=CLO[a.tc2]===CLO[0]?'#ff4d6d':CLO[a.tc2];ell(9,-7,1.7,1.7,bc2,'hat2');ell(22.5,-7,1.7,1.7,bc2,'hat2')}
  if(ht===43){for(let y=0;y<=4;y++){const w=[7,9,10,10,10][y];rc(16-w,y,w*2,1,'#fffaf0','hat')}for(let x=9;x<23;x++)px(x,-1,x%2?'#fffaf0':null,'hat');for(let x=7;x<25;x+=3)px(x,3,'#e8dcc8','hat2')}
  if(ht===44){dome(-2,4,'#e63946');for(let y=-1;y<=4;y+=2)for(let x=7+(y%4?1:0);x<25;x+=3)if(gt(x,y)==='hat')px(x,y,'#ffe066','hat2');rc(11,-3,10,1,'#5ab84a','hat2');px(10,-2,'#5ab84a','hat2');px(21,-2,'#5ab84a','hat2');rc(15,-5,2,2,'#3a8a3a','hat2')}
  if(ht===45){heart(23,1,hk2===CLO[15]?'#ff4d6d':hk2,'hat');px(20,0,'#ffffff','hat2');px(19,-1,'#ffffff','hat2');px(26,0,'#ffffff','hat2');px(27,-1,'#ffffff','hat2');star(9,2,'#ffe066','hat2')}
  if(ht===34){const c=hk2;dome(-1,4,c);for(let y=-1;y<=4;y++)for(let x=6;x<26;x++)if(gt(x,y)==='hat'&&(x+y*2)%5===0)px(x,y,CLO[a.tc2],'hat2');rc(25,3,2,2,c,'hat');rc(27,4,2,3,c,'hat')}
  /* ===== 12. 手持物 ===== */
  const hd=a.hd;let hx=hR[0],hy=hR[1]-1;
  if(hd===1){ln(hx,hy,hx+3,hy-12,1,'#d8dce8','hd');ell(hx+3,hy-16,3.2,4,CLO[a.tc2]===CLO[0]?'#ff4d6d':CLO[a.tc2],'hd');px(hx+2,hy-18,'#ffffff','hd');px(hx+3,hy-12,'#c8ccd8','hd')}
  if(hd===2){ln(hx,hy,hx,hy-4,2,'#e0a050','hd');ell(hx+.5,hy-6,2.2,2,'#ffb3c6','hd');ell(hx+.5,hy-8,1.8,1.6,'#a8ece4','hd');px(hx,hy-10,'#d02a3a','hd')}
  if(hd===3){ln(hx,hy+1,hx+4,hy-8,1,'#5a3a1e','hd');star(hx+4,hy-10,'#ffe066','hd');px(hx+5,hy-12,'#ffffff','hd')}
  if(hd===4){rc(hx-2,hy-1,5,1,'#5a3a1e','hd');ln(hx,hy-2,hx,hy-13,2,'#d8dce8','hd');px(hx,hy-14,'#ffffff','hd');rc(hx,hy,1,2,'#5a3a1e','hd')}
  if(hd===5){ln(hx,hy,hx,hy-4,1,'#3a8a3a','hd');[[-2,-6,'#ff4d6d'],[1,-7,'#ffe066'],[0,-5,'#ffffff'],[2,-5,'#c77dff'],[-1,-8,'#ff8fab']].forEach(([dx,dy,c])=>ell(hx+dx+.5,hy+dy+.5,1.3,1.3,c,'hd'))}
  if(hd===6){rc(hx-1,hy-4,3,5,'#1e1e28','hd');rc(hx,hy-3,1,3,'#7ad8ff','hd')}
  if(hd===7){rc(hx-1,hy-5,4,6,'#f4e8d4','hd');rc(hx-1,hy-1,4,2,'#3a2414','hd');px(hx,hy,'#1e1a22','hd');ln(hx+2,hy-5,hx+3,hy-9,1,'#ff4d6d','hd')}
  if(hd===8){const c=CLO[a.tc2]===CLO[0]?'#3a86ff':CLO[a.tc2];ln(hx,hy,hx,hy-14,1,'#3a2418','hd');for(let y=-19;y<=-14;y++){const w=Math.round(Math.sqrt(Math.max(0,36-(y+14)*(y+14)))*1.3);rc(hx-w,hy+y,w*2+1,1,(x)=>((x-hx+20)>>1)%2?c:shade(c,.3),'hd')}}
  if(hd===9){ln(hx,hy,hx,hy-5,1,'#f4f4f4','hd');ell(hx+.5,hy-8,3,3,'#ff4d6d','hd');px(hx,hy-9,'#ffffff','hd');px(hx+1,hy-7,'#ffe066','hd');px(hx-1,hy-8,'#ffe066','hd')}
  if(hd===10){rc(hx-2,hy-4,5,6,CLO[a.tc2]===CLO[0]?'#c1121f':CLO[a.tc2],'hd');rc(hx+2,hy-4,1,6,'#f4ecd8','hd')}
  if(hd===11){ln(hx,hy+1,hx,hy-4,1,'#2a2a3a','hd');ell(hx+.5,hy-6,1.8,1.8,'#9a9aa8','hd');px(hx,hy-7,'#ffffff','hd')}
  if(hd===12){ln(hx,hy+1,hx,hy-14,1,'#5a3a1e','hd');rc(hx+1,hy-14,7,5,CLO[a.tc2]===CLO[0]?'#ff4d6d':CLO[a.tc2],'hd');star(hx+4,hy-12,'#ffffff','hd')}
  if(hd===13){ln(hx,hy,hx,hy-3,1,'#3a2418','hd');rc(hx-2,hy-9,5,6,'#d02a3a','hd');rc(hx-2,hy-10,5,1,'#ffc83a','hd');rc(hx-2,hy-3,5,1,'#ffc83a','hd');rc(hx-1,hy-8,3,4,'#ff7a4a','hd')}
  if(hd===15){ln(hx,hy+1,hx,hy-7,1,'#5a3a1e','hd');rc(hx-1,hy-11,3,4,'#c8ccd8','hd');px(hx,hy-10,'#8a92a4','hd')}
  if(hd===16){ell(hx+.5,hy-3,3.2,3.2,'#e0a050','hd');ell(hx+.5,hy-3.5,2.8,2.4,'#ff8fab','hd');px(hx,hy-3,'#c88a40','hd');px(hx-1,hy-5,'#ffe066','hd');px(hx+2,hy-4,'#4cc9f0','hd');px(hx+1,hy-6,'#ffffff','hd')}
  if(hd===17){ln(hx,hy+1,hx+8,hy-14,1,'#5a3a1e','hd');ln(hx+8,hy-14,hx+9,hy-2,1,'#d8dce8','hd');px(hx+9,hy-1,'#ff4d6d','hd');px(hx+9,hy,'#ffffff','hd')}
  if(hd===18){const c=CLO[a.tc2]===CLO[0]?'#3a86ff':CLO[a.tc2];rc(hx-1,hy-3,6,2,c,'hd');rc(hx-1,hy-1,2,3,c,'hd');rc(hx+1,hy-5,2,2,'#ffe066','hd');px(hx+5,hy-3,'#ff7a2a','hd')}
  if(hd===19){ln(hx,hy+2,hx,hy-16,1,'#5a3a1e','hd');px(hx-1,hy-17,'#ffc83a','hd');px(hx+1,hy-17,'#ffc83a','hd');ell(hx+.5,hy-19,2,2,'#c77dff','hd');px(hx,hy-20,'#ffffff','hd')}
  if(hd===20){ell(hx+.5,hy-3,3,3.5,'#c8a070','hd');ell(hx+.5,hy-8,2.6,2.4,'#c8a070','hd');px(hx-2,hy-10,'#c8a070','hd');px(hx+3,hy-10,'#c8a070','hd');px(hx-1,hy-8,'#1e1620','hd');px(hx+2,hy-8,'#1e1620','hd');px(hx,hy-6,'#ff4d6d','hd');px(hx+1,hy-6,'#ff4d6d','hd')}
  if(hd===14){ell(hx+.5,hy-1,4,4.5,CLO[a.tc2]===CLO[0]?'#3a6ad8':CLO[a.tc2],'hd');ell(hx+.5,hy-1,2,2.4,'#ffc83a','hd')}
  /* v95 背面：後腦補滿頭髮（光頭／沒頭髮就是皮膚與後頸），整張左右鏡像（從背後看左右相反） */
  if(WARD){const hyB=a.hf===1?13:16,cut=X=>hyB+((X>>1)%3===0?1:0);
    for(let y=3;y<=20;y++){const w=hw[y-3];for(let X=(16-w+OX)*K;X<(16+w+OX)*K;X++)for(let j=0;j<K;j++){const Y=(y+OY)*K+j,i=Y*BW+X,t=B.t[i];if(!(t==='skin'||t===''))continue;
      if(a.hf!==0&&y<=cut(X)){B.c[i]=a.hf===1?mix(hc,sk,.4):hc;B.t[i]=a.hf===1?'hair':'hairb'}else{B.c[i]=y>=18?skd:sk;B.t[i]='skin'}}}
    for(let Y=0;Y<BH;Y++)for(let X=0;X<BW/2;X++){const i=Y*BW+X,j=Y*BW+BW-1-X,c=B.c[i],t=B.t[i];B.c[i]=B.c[j];B.t[i]=B.t[j];B.c[j]=c;B.t[j]=t}
    HL.length=0}
  /* ===== 後處理：頭髮挑染／特殊髮色、上衣與下身花紋 ===== */
  const special=HAIR[a.hc];
  const h2=HAIR[a.h2][0]==='#'?HAIR[a.h2]:'#ff7aa8';
  let hy0=99,hy1=-99,hasB=0;for(let i=0;i<BW*BH;i++)if(B.t[i]==='hairb'&&((i/BW|0)/K|0)-OY>12){hasB=1;break}for(let i=0;i<BW*BH;i++)if(B.t[i]==='hair'||B.t[i]==='hairb'){const y=(i/BW|0);if(y<hy0)hy0=y;if(y>hy1)hy1=y}
  for(let i=0;i<BW*BH;i++){const t=B.t[i];if(t!=='hair'&&t!=='hairb')continue;const X=i%BW,Y=i/BW|0,x=(X/K|0)-OX,y=(Y/K|0)-OY;let c=B.c[i];
    if(special==='RAINBOW'){const R=['#ff4d6d','#ff9a2a','#ffe066','#5ee07a','#4cc9f0','#7b6cf0','#c77dff'];c=R[((y+20)>>2)%7]}
    if(special==='GALAXY'){c=mix('#2a1a6a','#7a3ad0',Math.max(0,Math.min(1,(y+4)/30)));if((x*13+y*7)%23===0)c='#ffffff';else if((x*5+y*11)%31===0)c='#ffe066'}
    const hs=a.hs;const below=(Y+1<BH)&&(B.t[i+BW]!==t);
    if(hs===1&&Y>hy0+(hy1-hy0)*.45)c=mix(c,h2,Math.min(1,(Y-(hy0+(hy1-hy0)*.45))/Math.max(4,(hy1-hy0)*.45)));
    if(hs===2&&(t==='hairb'||!hasB)){let k=0;for(let d=1;d<=3*K;d++)if(Y+d<BH&&B.t[i+BW*d]!==t)k=1;if(k)c=h2}
    if(hs===3&&(x===10||x===11||x===20))c=h2;
    if(hs===4&&x%4===0)c=h2;
    if(hs===5&&x<16)c=h2;
    if(hs===6&&t==='hairb')c=h2;
    if(special[0]==='#'&&x%3===0&&y>2&&(y+x)%7!==0)c=shade(c,-.08);
    if(Y>0&&B.t[i-BW]!==t&&B.t[i-BW]!=='hair'&&x>=8&&x<=14&&y<8)c=shade(c,.32);
    B.c[i]=c}
  const pat=(p,c,cA,x,y)=>{switch(p){case 1:return y%3===0?cA:c;case 2:return x%3===0?cA:c;case 3:return(y%4===1&&(x+(y%8<4?0:2))%4===0)?cA:c;case 4:return x%4===0&&y%4===0?mix(c,cA,.8):x%4===0||y%4===0?mix(c,cA,.45):c;
    case 5:{const gx=((x+40)%6),gy=((y+40)%6),o=((y/6|0)%2)*3;const g2=(x+40+o)%6;return(g2===2&&(gy>=1&&gy<=3))||(gy===2&&g2>=1&&g2<=3)?cA:c}
    case 6:{const o=((y+40)/5|0)%2*3,gx=(x+40+o)%6,gy=(y+40)%5;return(gy===1&&(gx===1||gx===3))||(gy===2&&gx>=1&&gx<=3)||(gy===3&&gx===2)?cA:c}
    case 7:{const n=Math.sin(x*1.7+y*.9)+Math.sin(x*.6-y*1.3);return n>.8?cA:n<-.8?shade(c,-.3):c}
    case 8:return mix(c,cA,Math.max(0,Math.min(1,(y-23)/12)));
    case 9:return Math.abs(((x+y*1.2)%8+8)%8-4)<1&&y%6<4?cA:c;
    case 10:{const o=((y+40)/6|0)%2*3,gx=(x+40+o)%6,gy=(y+40)%6;return(gx===2&&gy===2)?'#ffe066':((gx===2&&(gy===1||gy===3))||(gy===2&&(gx===1||gx===3)))?cA:c}
    case 11:return((x+y)%4+4)%4===0?cA:c;
    case 12:return x<16?c:cA}return c};
  const tpP=tp===23&&a.pt===0?10:a.pt;
  for(let i=0;i<BW*BH;i++){const t=B.t[i];if(t!=='top'&&t!=='bot')continue;const x=(i%BW/K|0)-OX,y=((i/BW|0)/K|0)-OY;
    if(t==='top'&&tpP){const base=B.c[i];if(base===c1||(tp===24&&base===c1))B.c[i]=pat(tpP,c1,c2===c1?shade(c1,.4):c2,x,y)}
    if(t==='bot'&&a.bp){const base=B.c[i];if(base===b1)B.c[i]=pat(a.bp,b1,b2===b1?shade(b1,.4):b2,x,y)}}
  /* Q 版：把身體與腿各抽掉幾列，頭往下移，頭身比更可愛 */
  const DROP=[22,27,30,32,37,39,41,43],SH=DROP.length;
  {const nc=new Array(BW*BH).fill(null),nt=new Array(BW*BH).fill('');for(let Y=0;Y<BH;Y++){const y=(Y/K|0)-OY;if(DROP.includes(y))continue;const Y2=Y+DROP.filter(d=>d>y).length*K;if(Y2>=BH)continue;for(let X=0;X<BW;X++){nc[Y2*BW+X]=B.c[Y*BW+X];nt[Y2*BW+X]=B.t[Y*BW+X]}}B.c=nc;B.t=nt;HL.forEach(q=>q[1]+=SH)}
  /* 精緻化：上方物件投下的陰影、左亮右暗的體積、瞳孔下緣反光、頭髮光帶 */
  const G=t=>t==='hair'||t==='hairb'?'H':t==='skin'?'S':t==='top'||t==='top2'||t==='arm'||t==='nk'?'C':t==='bot'||t==='bot2'?'P':t==='shoe'||t==='shoe2'?'F':t==='eye'||t==='mouth'||t==='brow'?'E':t?'O':'';
  const nc=B.c.slice(),irisC=eyeMap.i;
  const colTop=new Array(BW).fill(-1);for(let X=0;X<BW;X++)for(let Y=0;Y<BH;Y++)if(B.t[Y*BW+X]==='hair'){colTop[X]=Y;break}
  for(let Y=1;Y<BH-1;Y++)for(let X=1;X<BW-1;X++){const i=Y*BW+X,c=B.c[i];if(!c)continue;const g=G(B.t[i]),ga=G(B.t[i-BW]);let k=0;
    if('SCPF'.includes(g)&&B.c[i-BW]&&ga!==g&&ga!=='E'&&ga!=='O'&&!(g==='S'&&ga==='C'))k-=.14;
    if('CPFHS'.includes(g)&&g!=='E'){const gr=B.c[i+1]?G(B.t[i+1]):'';const gl=B.c[i-1]?G(B.t[i-1]):'';if(gr!==g&&g!=='S')k-=.1;if(g==='S'&&!B.c[i+1])k-=.08;if(!gl&&g!=='S')k+=.07}
    if(B.t[i]==='eye'&&c===irisC&&B.c[i-BW]===irisC)k+=.3;
    if(B.t[i]==='hair'&&colTop[X]>=0&&Y>colTop[X]&&Y<=colTop[X]+K&&(X/K|0)-OX>=9&&(X/K|0)-OX<=13)k+=.18;
    if(k)nc[i]=shade(c,k)}
  B.c=nc;
  /* v75 每個配件各自的細輪廓：前景物件（配件＞頭髮＞上衣＞下身＞鞋＞皮膚）在交界畫一條細深線 */
  {const PR={O:6,H:5,C:4,P:3,F:2,S:1},oc=B.c.slice();
    for(let Y=1;Y<BH-1;Y++)for(let X=1;X<BW-1;X++){const i=Y*BW+X,c=B.c[i];if(!c)continue;const g=G(B.t[i]),pg=PR[g];if(!pg)continue;let hit=0;
      for(const j of [i-1,i+1,i-BW,i+BW]){if(!B.c[j])continue;const q=PR[G(B.t[j])];if(q&&q<pg){hit=1;break}}
      if(hit)oc[i]=mix(c,'#1a1026',.42)}
    B.c=oc}
  return HL}finally{WARD=0}}

/* ---------- 放大、描邊、光影（同擂台 brSprite） ---------- */
const SPC=new Map();
const hex2u=h=>{const v=parseInt(h.slice(1,7),16);return(255<<24|((v&255)<<16)|(v&0xff00)|(v>>16&255))>>>0};
/* ---------- v95 轉身＋立體光影：正面、背面兩張圖，每一列按連續區段當成一根圓柱，
   旋轉時把每個像素投影到新角度（z-buffer 決定前後），再依圓柱法線打左上方來的光 ---------- */
const TXC=new Map();
function tex(a,pose,ph,back){const k=JSON.stringify(a)+pose+ph+(back?'b':'');let T=TXC.get(k);if(T)return T;
  const HL=build(a,pose,ph,back?'b':0);T={c:B.c.map(c=>c?hex2u(c):0),t:B.t.slice(),HL};if(TXC.size>40)TXC.delete(TXC.keys().next().value);TXC.set(k,T);return T}
const LGX=-.45,LGZ=.89,DK=.85;
function compose(a,pose,ph,ang){const F=tex(a,pose,ph),Bk=ang?tex(a,pose,ph,1):null,N=BW*BH,cx=BW/2,th=ang*Math.PI/180,co=Math.cos(th),si=Math.sin(th);
  const out=new Uint32Array(N),zb=new Float32Array(N).fill(-1e9),tg=new Array(N).fill(''),body=t=>t&&t!=='bk'&&t!=='hd',map=new Int16Array(N).fill(-1);
  const put=(Y,xe0,z0,z1,zc,col,t,f,si0)=>{const u0=(xe0-cx)*co+z0*si+cx,u1=(xe0+1-cx)*co+z1*si+cx,d=-(xe0+.5-cx)*si+zc*co;let lo=Math.min(u0,u1),hi=Math.max(u0,u1),Xa=Math.ceil(lo-.5),Xb=Math.floor(hi-.5);
    if(Xa>Xb)Xa=Xb=Math.floor((lo+hi)/2);if(si0>=0)map[si0]=Xa;
    if(f!==1){const r=Math.min(255,(col&255)*f),g=Math.min(255,(col>>8&255)*f),b=Math.min(255,(col>>16&255)*f);col=(255<<24|b<<16|g<<8|r)>>>0}
    for(let X=Math.max(0,Xa);X<=Math.min(BW-1,Xb);X++){const o=Y*BW+X;if(d>zb[o]){zb[o]=d;out[o]=col;tg[o]=t}}};
  /* 每列找連續區段（正面∪背面鏡回來的輪廓），同一段共用一根圓柱；再上下各兩列平均，轉身時才不會一條一條 */
  const CR=new Float32Array(N),RR=new Float32Array(N),MID=new Float32Array(BH);
  for(let Y=0;Y<BH;Y++){const R=Y*BW;let st=-1;for(let X=0;X<=BW;X++){const on=X<BW&&((F.c[R+X]&&body(F.t[R+X]))||(Bk&&Bk.c[R+BW-1-X]&&body(Bk.t[R+BW-1-X])));
      if(on&&st<0)st=X;if(!on&&st>=0){const c0=(st+X)/2,r0=(X-st)/2;for(let q=st;q<X;q++){CR[R+q]=c0;RR[R+q]=r0}if(st<=cx&&X>=cx)MID[Y]=r0;st=-1}}}
  const cr=new Float32Array(BW),rr=new Float32Array(BW),rs=new Float32Array(BW);
  for(let Y=0;Y<BH;Y++){const R=Y*BW;
    /* 寬度用這一列的實際寬，厚度（前後深度）取上下幾列平均：橢圓柱 */
    for(let X=0;X<BW;){const r0=RR[R+X];if(!r0){rr[X]=0;X++;continue}const c0=CR[R+X],st=Math.round(c0-r0),en=Math.round(c0+r0),M=Math.min(BW-1,Math.floor(c0));let sr=0,n=0;
      for(let d=-4;d<=4;d++){const y=Y+d;if(y<0||y>=BH)continue;const j=y*BW+M,r=RR[j];if(r&&Math.abs(CR[j]-c0)<4&&Math.abs(r-r0)<8){sr+=r;n++}}
      for(let q=st;q<en;q++){cr[q]=c0;rr[q]=r0;rs[q]=sr/n}X=Math.max(en,X+1)}
    const mid=MID[Y];
    const zbk=(mid||8)*DK+2;const zf=(x,X)=>{const u=(x-cr[X])/rr[X],v=1-u*u;return v>0?DK*rs[X]*Math.sqrt(v):0};
    const lit=(X,sg)=>{const nx=(X+.5-cr[X])/rr[X],nz=sg*Math.sqrt(Math.max(0,1-nx*nx)),fa=-nx*si+nz*co;if(fa<-.15)return -1;const sx=nx*co+nz*si;return .84+.24*Math.max(0,sx*LGX+fa*LGZ)};
    for(let X=0;X<BW;X++){const i=R+X,c=F.c[i];if(!c)continue;const t=F.t[i];
      if(body(t)){const f=lit(X,1);if(f<0)continue;put(Y,X,zf(X,X),zf(X+1,X),zf(X+.5,X),c,t,f,i)}
      else if(t==='hd'){const z=zbk-1;put(Y,X,z,z,z,c,t,1,i)}
      else if(!Bk){const z=-(zbk+.4*Math.abs(X+.5-cx));put(Y,X,z,z,z,c,t,1,i)}}
    if(Bk)for(let Xb=0;Xb<BW;Xb++){const c=Bk.c[R+Xb];if(!c)continue;const t=Bk.t[R+Xb],X=BW-1-Xb;
      if(body(t)){const f=lit(X,-1);if(f<0)continue;put(Y,X,-zf(X,X),-zf(X+1,X),-zf(X+.5,X),c,t,f,-1)}
      else if(t==='bk'){const z=-(zbk+.4*Math.abs(X+.5-cx));put(Y,X,z,z,z,c,t,1,-1)}}}
  /* 眼睛反光點跟著移動，被轉到看不見就不畫 */
  const HL=[];F.HL.forEach(([x,y])=>{const X=(x+OX)*K,Y=(y+OY)*K,i=Y*BW+X;if(i<0||i>=N)return;const m=map[i];if(m<0||m>=BW||tg[Y*BW+m]!=='eye')return;HL.push([m/K-OX,y])});
  return{px:out,HL}}
/* v117 動漫立體人偶（29zy1～29zy5）：能用 WebGL2 就用，不行才退回舊的平面畫法 */
const on3=()=>{try{return!!(window.AV3&&AV3.ok())}catch(e){return false}};
const OLDN={fs:8,ey:22,br:13,ns:12,mo:18,hf:19,hb:16};const old2=a=>{const o=Object.assign({},a);for(const k in OLDN)if(o[k]>=OLDN[k])o[k]=DEF[k];return o};
function lookT(a){
  const hcol=HAIR[a.hc],hc=hcol[0]==='#'?hcol:hcol==='RAINBOW'?'#ff6a8a':'#3a2a7a';
  return{sk:SKIN[a.sk],hc,h2:HAIR[a.h2][0]==='#'?HAIR[a.h2]:'#ff7aa8',hsp:hcol[0]==='#'?'':hcol,CLO,eyec:EYEC[a.ec],lip:LIPC[a.lp],
    bcol:a.bc<0?shade(hc,-.3):(HAIR[a.bc][0]==='#'?HAIR[a.bc]:hc),fcol:a.fc<0?hc:(HAIR[a.fc][0]==='#'?HAIR[a.fc]:hc),HT,GL,ER,NK,BK,HD};
}
/* 近拍：頭像、縮圖、捏角色預覽都直接用那個大小畫，才清楚 */
function shot(a,view,w,h,o){a=norm(a);o=o||{};let pose=o.pose||'idle';if(pose==='act')pose='act:'+a.po;if(pose==='act:0')pose='idle';if(!on3())return null;return AV3.render(a,lookT(a),{pose,ph:o.ph|0,ang:o.ang|0,view,w,h,z:o.z})}
function sprite(a,pose,ph,flash,ang){a=norm(a);pose=pose||'idle';if(pose==='act')pose='act:'+a.po;if(pose==='act:0')pose='idle';ph=ph|0;ang=((Math.round((ang||0)/15)*15)%360+360)%360;const key=JSON.stringify(a)+pose+ph+(flash?1:0)+'@'+ang;let cv=SPC.get(key);if(cv)return cv;
  /* v96 日系動畫插畫風（app/29x～29zz）：回傳 384x512 畫布（邏輯 192x256 的 2 倍） */
  const T=lookT(a);
  cv=on3()&&AV3.sprite(a,pose,ph,ang,flash,T)||window.AVART.sprite(old2(a),pose.startsWith('bow')?(pose==='bow2'?'cast':'idle'):pose,ph,ang,flash,T);
  if(SPC.size>160)SPC.delete(SPC.keys().next().value);SPC.set(key,cv);return cv}

/* ---------- 存檔 ---------- */
let ME=null;
function mine(){if(ME)return ME;let s=null;try{s=JSON.parse(localStorage.getItem(AK))}catch(e){}
  if(!s){let pid='';try{pid=(JSON.parse(localStorage.getItem('puzzlebox.net'))||{}).pid||''}catch(e){}ME=rand(pid||'me',1);ME._auto=1}else ME=norm(s);return ME}
function save(a){ME=norm(a);try{localStorage.setItem(AK,JSON.stringify(ME))}catch(e){}HEADC.clear();refresh()}
/* 沒解鎖的服裝（例如雲端同步或碎片退回）先換回預設 */
function wearable(a){const o=Object.assign({},a);for(const k in SLOTS){if(!isOpen(k,o[k]))o[k]=k==='bc'||k==='fc'?-1:DEF[k]}return o}
/* 舊存檔：改版前已經穿在身上的款式直接算解鎖 */
if(!UL._m){try{const s=JSON.parse(localStorage.getItem(AK));if(s)for(const k in SLOTS){const v=s[k];if(Number.isInteger(v)&&v>=0&&rule(k,v)&&rule(k,v).t!=='c'&&rule(k,v).t!=='d')UL[uid(k,v)]=1}}catch(e){}UL._m=1;svUL()}

/* ---------- 遊戲內繪製 ---------- */
const SMC=new Map();
/* 遊戲裡的連續動作：走路、站著呼吸這類一輪切成 12～16 格輪流用（畫過就留著），換姿勢時中間補 4 格轉過去 */
const TRS=new Map(),LOOPS={walk:1,wave:1,cheer:1,idle:1};
function spr3(a,k,P,fit,flash){const key=JSON.stringify(a)+k+(flash?1:0);let cv=SPC.get(key);if(cv){SPC.delete(key);SPC.set(key,cv);return cv}cv=AV3.sprite(a,P(),0,0,flash,lookT(a),fit());if(!cv)return sprite(a,'idle',0,flash);if(SPC.size>160)SPC.delete(SPC.keys().next().value);SPC.set(key,cv);return cv}
function moving(a,pose,h,o,me){a=norm(a);if(pose==='act')pose='act:'+a.po;if(pose==='act:0')pose='idle';const M=AV3_.motion,now=performance.now(),loop=(LOOPS[pose]||pose.startsWith('act:'))&&!(pose==='idle'&&h<=60),fit=p=>AV3.fit(a,lookT(a),p,'full');
  const at=q=>{if(!loop)return{k:pose,p:pose,P:()=>AV3_.body.poseOf(pose,0,a.hd)};const n=h<=60?12:16,u=o.cy!=null?o.cy:pose==='walk'?(o.ph!=null&&!Number.isInteger(o.ph)?o.ph*1.6:now/620):now/1000/M.period(pose);let i=Math.floor((u-Math.floor(u))*n)%n;if(q)i-=i%4;return{k:pose+'~'+i+'/'+n,p:pose,P:()=>M.cyc(pose,i/n,a.hd)}};
  if(me){const id=(o.key||'')+Math.round(h/8)+'|'+a.hd;let S=TRS.get(id);if(!S||now-S.t>400){S={c:at(1),t0:-1e9};if(TRS.size>40)TRS.clear();TRS.set(id,S)}S.t=now;if(S.c.p!==pose){/* 同一格裡畫了兩個不同姿勢的自己：分不出誰是誰，就直接切換不補格 */if(now-S.t0<12)S.nb=now;S.f=S.c;S.c=at(1);S.t0=now-(S.nb&&now-S.nb<600?1e4:0)}else if(loop)S.c=at(1);
    const w=(now-S.t0)/(pose==='atk'||pose==='hurt'?100:160);if(w<1){const f=S.f,c=S.c,i=1+Math.floor(w*4),e=i/5,q=e*e*(3-2*e);return spr3(a,f.k+'>'+c.k+'#'+i,()=>M.mix(f.P(),c.P(),q),()=>{const x=fit(f.p);return x+(fit(c.p)-x)*q},o.flash)}}
  const c=at(0);return spr3(a,c.k,c.P,()=>fit(c.p),o.flash)}
function fig(c,x,y,h,o,a){o=o||{};const me=!a;a=a?(o.raw?norm(a):wearable(a)):wearable(mine());if(o.hold!=null)a=Object.assign({},a,{hd:o.hold});
  let pose=o.pose||'idle';if(pose==='ko')pose='hurt';const ph=o.ph!=null?o.ph:((performance.now()/180+x*.1)|0)%2;
  let sp=on3()?moving(a,pose,h,o,me):sprite(a,pose,pose==='walk'||pose.startsWith('act')?ph:0,o.flash);let ax=192,ay=480,s=h/320;
  if(h<=60){const hq=Math.round(h),ck=sp.__id||(sp.__id=Math.random().toString(36).slice(2));const k2=ck+'|'+hq;let sm=SMC.get(k2);
    if(!sm){const sc=Math.min(1,hq/384*2.5);sm=document.createElement('canvas');sm.width=Math.ceil(384*sc);sm.height=Math.ceil(512*sc);const q=sm.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(sp,0,0,sm.width,sm.height);sm.__s=sc;if(SMC.size>500)SMC.clear();SMC.set(k2,sm)}
    sp=sm;ax=192*sm.__s;ay=480*sm.__s;s=h/(320*sm.__s)}
  if(!o.noShadow&&window.SP&&SP.shadow)SP.shadow(c,x,y,h*.3,h*.07,.35);
  const f=o.face<0?-1:1;c.save();c.translate(x,y);c.scale(f*s,s);c.drawImage(sp,-ax,-ay);c.restore();if(a.cs&&h>60&&!o.flash&&cosOn())window.COSFX(c,x,y,h,a.cs,performance.now()/1000)}
/* 自己的角色畫成高度 h 時，頭（含半徑）和兩隻手相對腳底的位置；沒有立體人偶就回傳 null */
window.AVAT=(pose,h,av)=>{if(!on3())return null;const a=av?norm(av):Object.assign({},wearable(mine()),{hd:0}),v=AV3.marks&&AV3.marks(a,lookT(a),pose);if(!v)return null;const s=h/320,p=q=>[q[0]*s,q[1]*s];return{head:p(v.head),r:v.r*s,front:p(v.front),back:p(v.back)}};
const HEADC=new Map();
function head(a,size,pose){a=norm(a||mine());const k=JSON.stringify(a)+size+(pose||'');let cv=HEADC.get(k);if(cv)return cv;cv=shot(a,'head',size,size,{pose:pose||'idle'});if(cv){if(HEADC.size>300)HEADC.clear();HEADC.set(k,cv);return cv}const sp=sprite(a,pose||'idle',0);
  cv=document.createElement('canvas');cv.width=cv.height=size;const q=cv.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(sp,124,112,136,136,0,0,size,size);if(HEADC.size>300)HEADC.clear();HEADC.set(k,cv);return cv}
function headURL(a,size){const c=head(a,size);return c.__u||(c.__u=c.toDataURL())}
function headDraw(c,x,y,r,a){const im=head(wearable(a||mine()),96);c.save();c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#2a1f5a';c.fill();c.clip();c.drawImage(im,x-r*1.1,y-r*1.05,r*2.2,r*2.2);c.restore();c.save();c.lineWidth=Math.max(1.5,r*.14);c.strokeStyle='#ffd98a';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.restore()}

/* ---------- 接上共用人物 FIG：look 寫 'ME' 就畫玩家自己捏的角色 ---------- */
const FIG0=window.FIG;
window.FIG=function(c,x,y,h,L,o){if(L==='ME'||(L&&L.av))return fig(c,x,y,h,o,L&&L.av?L.av:null);return FIG0(c,x,y,h,L,o)};

/* ---------- 介面：捏角色 ---------- */
const CATS=[
  ['style','畫風','⭐',[['_st','一鍵套用（之後每個部位都能再換）',[],'h']]],
  ['body','身材','🧍',[['gd','身形',GD,'w'],['bd','體型（先選一個，再到「微調」用拉桿調）',BD,'w']]],
  ['skull','頭型','🗣️',[]],
  ['face','臉型','🙂',[['fs','臉型',FS,'h'],['sk','膚色',SKIN,'c'],['ea','耳朵',EA,'h']]],
  ['eyes','眼睛','👁️',[['ey','眼型',EY,'e'],['ec','瞳色',EYEC,'c']]],
  ['brow','眉毛','〰️',[['br','眉型',BR,'e'],['bc','眉色',HAIR,'c',1]]],
  ['nose','鼻子','👃',[['ns','鼻型',NS,'e']]],
  ['mouth','嘴巴','👄',[['mo','嘴型',MO,'e'],['lp','唇色',LIPC,'c']]],
  ['mark','臉部','✨',[['mk','記號',MK,'e'],['bl','腮紅',BL,'e']]],
  ['beard','鬍子','🧔',[['fh','鬍子',FH,'e'],['fc','鬍色',HAIR,'c',1]]],
  ['hairf','前髮','💇',[['hf','前髮',HF,'h'],['hc','髮色',HAIR,'c']]],
  ['hairb','後髮','👱',[['hb','後髮',HB,'h'],['hc','髮色',HAIR,'c']]],
  ['hairs','挑染','🌈',[['hs','挑染',HS,'h'],['h2','第二髮色',HAIR,'c']]],
  ['hat','帽子','🎩',[['ht','帽子',HT,'h'],['htc','帽子顏色',CLO,'c']]],
  ['glass','眼鏡','👓',[['gl','眼鏡',GL,'e'],['glc','鏡框顏色',CLO,'c']]],
  ['ear','耳環','💎',[['er','耳環',ER,'h']]],
  ['neck','項鍊','📿',[['nk','頸飾',NK,'b'],['nkc','顏色',CLO,'c']]],
  ['cos','華服','👑',[['cs','華服',SLOTS.cs,'p']]],
  ['top','上衣','👕',[['tp','上衣',TP,'b'],['tc1','主色',CLO,'c'],['tc2','副色',CLO,'c']]],
  ['tpat','衣服花紋','🔷',[['pt','上衣花紋',PT,'b'],['tc1','主色',CLO,'c'],['tc2','花紋色',CLO,'c']]],
  ['bot','下身','👖',[['bt','褲子裙子',BT,'l'],['bc1','主色',CLO,'c'],['bc2','副色',CLO,'c'],['bp','花紋',PT,'l']]],
  ['act','動作','🕺',[['po','招牌動作',ACT,'p']]],
  ['shoe','鞋子','👟',[['sh','鞋子',SH,'f'],['sc1','主色',CLO,'c'],['sc2','副色',CLO,'c']]],
  ['back','背飾','🪽',[['bk','背飾',BK,'w'],['bkc','顏色',CLO,'c']]],
  ['hand','手持','🎈',[['hd','手持',HD,'w']]]];
const css=`
#avov{position:fixed;inset:0;z-index:96;display:none;flex-direction:column;background:radial-gradient(120% 70% at 80% 0%,#4b2fa0,#1d1450 55%,#120c34);color:#f4ecff;padding-top:env(safe-area-inset-top)}
#avov.on{display:flex}
#avov .avh{display:flex;align-items:center;gap:8px;padding:10px 12px 6px}
#avov .avh h2{flex:1;margin:0;font-size:19px;color:#ffe9b8;letter-spacing:.05em}
#avov .avh button,#avov .avpz button{min-height:36px;padding:0 12px;border-radius:999px;background:#ffffff18;box-shadow:0 0 0 1.5px #ffd98a77 inset;color:#ffe9b8;font-weight:800;font-size:13px}
#avov .avpv{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:10px;height:clamp(170px,30vh,250px);margin:0 12px;border-radius:22px;background:radial-gradient(60% 60% at 50% 70%,#6a4ad0,#2a1f6a 70%);box-shadow:0 0 0 2px #ffd98a,0 0 0 4px #7a4a0e;overflow:hidden}
#avov .avpv:before{content:'';position:absolute;left:0;right:0;bottom:0;height:22%;background:linear-gradient(#3a2a8a,#241a5a);border-top:2px solid #ffd98a55}
#avov .avpv canvas{position:relative;flex:none;height:96%;width:auto;image-rendering:auto}
#avov .avpz{position:absolute;left:8px;top:8px;display:flex;gap:5px;flex-wrap:wrap;z-index:2}
#avov .avpz button{min-height:28px;padding:0 9px;font-size:11.5px}
#avov .avpz button.on{background:#ffd166;color:#3a2a00}
#avov .avpv{touch-action:pan-y}#avov .avrot{position:absolute;right:10px;bottom:8px;z-index:2;font-size:11px;font-weight:700;color:#ffe9b8aa;pointer-events:none}
#avov .avnm{position:absolute;right:10px;top:10px;z-index:2;font-weight:900;font-size:14px;color:#fff;text-shadow:0 2px 0 #0008;max-width:40%;text-align:right}
#avov .avnm small{display:block;font-size:10.5px;color:#d8cfff;font-weight:700}
#avtabs{padding:8px 12px 4px;flex:none}
#avtabs button{min-width:0;min-height:34px;padding:0 2px;border-radius:10px;background:#ffffff12;color:#d8cfff;font-weight:800;white-space:nowrap}
.avg1{display:flex;gap:4px}#avtabs .avg1 button{flex:1;font-size:14px}
.avg2{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:6px}#avtabs .avg2 button{font-size:12.5px}
#avtabs button.on{background:linear-gradient(180deg,#ffd98a,#e8a83a);color:#3a2400}
#avbody{flex:1;min-height:0;overflow-y:auto;padding:4px 12px 12px;-webkit-overflow-scrolling:touch}
#avbody h4{margin:10px 2px 6px;font-size:12.5px;color:#ffd98a;display:flex;justify-content:space-between}
#avbody h4 small{color:#b9acdf;font-weight:600}
.avsw{display:flex;flex-wrap:wrap;gap:7px}
.avsw button{width:30px;height:30px;border-radius:50%;box-shadow:0 0 0 2px #ffffff33 inset;position:relative}
.avsw button.on{box-shadow:0 0 0 3px #fff,0 0 0 5px #ffd166}
.avsw button.lk:after{content:'🔒';position:absolute;right:-5px;bottom:-5px;font-size:12px}
.avsw button.fl{background:conic-gradient(#888,#bbb,#888)!important;font-size:10px;color:#fff;font-weight:900}
.avsh{display:grid;gap:2px}.avsl{display:grid;grid-template-columns:58px 18px 1fr 18px 36px;align-items:center;gap:6px;min-height:42px;font-size:13px}.avsl b{font-weight:700}.avsl i{font-style:normal;font-size:11px;opacity:.7;text-align:center}.avsl input{width:100%;height:38px;margin:0;accent-color:var(--k-gold,#ffd166);touch-action:pan-y}.avsl button{width:36px;height:36px;min-height:0;padding:0;border-radius:50%;background:var(--k-card2,#ffffff18);color:inherit;font-size:15px}.avsl button:disabled{opacity:.22}
.avseg{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--k-card,#ffffff12);margin:2px 0 8px}.avseg button{flex:1;min-height:38px;border-radius:11px;color:inherit;font-weight:800;font-size:14px;opacity:.7}.avseg button.on{background:var(--k-card2,#ffffff2a);opacity:1}
.avtb{display:flex;gap:8px;margin:0 0 6px}.avtb button{flex:1;min-height:40px;border-radius:999px;background:var(--k-card2,#ffffff18);color:inherit;font-weight:700;font-size:13px}
#avzm{position:absolute;left:10px;bottom:10px;z-index:2;min-height:34px;padding:0 12px;border-radius:999px;background:var(--k-card2,#ffffff18);color:inherit;font-weight:700;font-size:12px}#avzm[hidden],#avpin[hidden],#avtip[hidden]{display:none}
#avpin{position:absolute;right:10px;bottom:10px;z-index:2;min-height:34px;padding:0 12px;border-radius:999px;background:var(--k-card2,#ffffff18);color:inherit;font-weight:700;font-size:12px}#avpin.on{background:#f4f4fa;color:#1a1c2e}
#avov .avpv.pin{height:clamp(230px,40vh,350px);touch-action:none}#avov .avpv.pin canvas{animation:none;height:100%}#avov .avpv.pin .avpz button[data-p]{display:none}#avov .avpv.pin .avrot{right:auto;left:50%;bottom:16px;transform:translateX(-50%);white-space:nowrap}
#avfx{position:absolute!important;left:50%;bottom:0;transform:translateX(-50%);pointer-events:none;animation:none!important}
#avinfo{display:none;margin:8px 12px 0;padding:10px 12px;border-radius:14px;background:#ffffff14;font-size:13px;line-height:1.5;color:#efe6ff}#avinfo.on{display:flex;flex-wrap:wrap;gap:10px;align-items:center}#avinfo .kin{flex-basis:100%;display:flex;gap:6px}#avinfo .kin button{flex:1;min-width:0;padding:0 6px;font-size:12px;background:#ffffff1f;color:#efe6ff;box-shadow:none}#avinfo .kin button.on{background:#fff;color:#2a1c50}#avinfo div{flex:1}#avinfo b{font-size:15px}#avinfo em{font-style:normal;font-weight:800;margin-left:6px}#avinfo small{display:block;color:#cfc2f5;font-size:12px}#avinfo button{flex:none;min-height:44px;padding:0 14px;border-radius:999px;font-weight:800;font-size:13px;background:linear-gradient(180deg,#ffe28a,#f0a830);color:#3a2400}#avinfo button:disabled{background:#ffffff18;color:#cfc2f5}
.cobox{padding:12px;border-radius:16px;background:#ffffff12;margin:2px 0 8px}.cobox p{margin:0 0 8px;font-size:12.5px;line-height:1.5;color:#efe6ff}.cobox .r{display:flex;gap:8px}.cobox .r button{flex:1;min-height:46px;border-radius:999px;font-weight:900;font-size:14px;background:#ffffff1c;color:#ffe9b8}.cobox .r button.go{background:linear-gradient(180deg,#ffe28a,#f0a830);color:#3a2400}.cobox .r button:disabled{opacity:.45}.cobox details{margin-top:8px;font-size:12px;color:#cfc2f5}.cobox summary{min-height:32px;line-height:32px;cursor:pointer}.cobox table{width:100%;border-collapse:collapse}.cobox td,.cobox th{padding:4px 2px;text-align:left;border-top:1px solid #ffffff1c;font-weight:600}
.avgr.co{grid-template-columns:repeat(3,1fr)}.avgr.co button{box-shadow:0 0 0 1.5px var(--rc) inset;font-size:12px}.avgr.co button canvas{aspect-ratio:3/4}.avgr.co button small{color:var(--rc);font-size:11px}.avgr.co button.on{box-shadow:0 0 0 3px #ffd166 inset}.avgr.co button.try{box-shadow:0 0 0 3px #fff inset}.avgr.co button.lk canvas{filter:brightness(.72) saturate(.7)}
#avdots{position:absolute;inset:0;z-index:1;pointer-events:none}#avdots i{position:absolute;width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:#ffffff30;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #1a1c2ecc;transition:transform .12s}#avdots i.on{background:var(--k-gold,#ffd166);transform:scale(1.45)}#avdots.drag i:not(.on){opacity:.25}
#avtip{position:absolute;z-index:3;transform:translate(-50%,-100%);padding:5px 10px;border-radius:10px;background:#1a1c2ef2;color:#fff;font-size:12.5px;font-weight:700;white-space:nowrap;pointer-events:none}
.avgr{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.avview{display:flex;gap:6px;align-items:center;position:sticky;top:-4px;z-index:3;padding:6px 0;background:var(--k-bg,#140e38)}
.avview select{flex:1;min-width:0;min-height:38px;border:0;border-radius:11px;padding:0 10px;background:var(--k-card2,#ffffff1f);color:var(--k-ink,#fff);font:800 13.5px/1 inherit;font-family:inherit}.avview option{color:#000;background:#fff}
.avview .avseg{margin:0 0 0 auto;padding:3px;flex:none}.avview .avseg button{min-width:44px;min-height:32px;padding:0 6px;font-size:13px}
#avbody.vs .avgr{grid-template-columns:repeat(6,1fr);gap:5px}#avbody.vs .avgr.co{grid-template-columns:repeat(5,1fr)}
#avbody.vs .avgr button{font-size:9.5px;padding:2px 1px 4px;border-radius:10px}#avbody.vs .avgr.co button small,#avbody.vs .avgr button .lkb{display:none}
.avgr button .no{position:absolute;top:6px;left:6px;font-size:10px;font-style:normal;background:#120c34b3;border-radius:6px;padding:1px 4px;color:#d8cfff;z-index:1}#avbody.vs .avgr button .no{top:3px;left:3px;font-size:8.5px;padding:0 2px}
.avgr button{position:relative;display:flex;flex-direction:column;align-items:center;padding:4px 2px 5px;border-radius:14px;background:#ffffff12;box-shadow:0 0 0 1.5px #ffffff22 inset;color:#efe6ff;font-size:10.5px;font-weight:700;line-height:1.15;min-height:0}
.avgr button canvas{width:100%;aspect-ratio:1;border-radius:10px;background:radial-gradient(70% 70% at 50% 40%,#5a3ab8,#2a1f6a)}
.avgr button.on{background:#ffd16633;box-shadow:0 0 0 2.5px #ffd166 inset}
.avgr button.lk canvas{filter:grayscale(.85) brightness(.55)}
.avgr button .lkb{position:absolute;top:6px;right:6px;font-size:12px;background:#120c34cc;border-radius:8px;padding:1px 4px;color:#ffd98a}
#avfoot{display:flex;gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom));background:#120c34ee;box-shadow:0 -1px 0 #ffd98a44;flex:none}
#avfoot button{flex:1;min-height:46px;border-radius:999px;font-weight:900;font-size:15px;background:#ffffff18;color:#ffe9b8}
#avfoot button.go{flex:2;background:linear-gradient(180deg,#ffe28a,#f0a830);color:#3a2400;box-shadow:0 3px 0 #7a4a0e}
#avmsg{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:3;max-width:88%;padding:7px 12px;border-radius:12px;background:#120c34ee;box-shadow:0 0 0 1.5px #ffd98a88;font-size:12px;font-weight:700;color:#ffe9b8;text-align:center;display:none}
#mnmchip{position:relative}#mnmchip .avnew{position:absolute;right:-4px;top:-6px;font-style:normal;font-size:9.5px;font-weight:900;color:#fff;background:#ff4d6d;border-radius:8px;padding:1px 4px;box-shadow:0 0 0 1.5px #fff}
.avul{margin:6px 2px 0;font-size:12px;color:#ffe9b8;line-height:1.45}.avul small{color:#cfc2f5;font-size:11px}

#mnmchip canvas{display:none;width:22px;height:22px;border-radius:50%;margin:-2px 2px -2px -5px;background:#2a1f5a;box-shadow:0 0 0 1.5px #ffd98a}
.mlb .avh2{width:40px;height:40px;border-radius:50%;flex:none;background:#2a1f5a;box-shadow:0 0 0 1.5px #ffd98a66;margin-right:6px;vertical-align:middle}
.L .bar .av.avp{position:relative;width:68px;height:68px;border-radius:22px;padding:0;overflow:visible;cursor:pointer;background:radial-gradient(90% 90% at 50% 30%,#6a4fd0,#2a1f5a 70%);box-shadow:0 0 0 2.5px #ffd98a,0 0 0 5px #7a4a0e,0 0 18px #ffd98a77,0 6px 16px #0008}.L .bar .av.avp canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:20px}.L .bar .av.avp .lvb{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);display:flex;align-items:baseline;gap:1px;padding:1px 7px;border-radius:999px;background:linear-gradient(135deg,#ffcf5c,#ff7a59);color:#3a1600;box-shadow:0 0 0 2px #1a1240;white-space:nowrap;line-height:1.15}.L .bar .av.avp .lvb small{font-size:9px}.L .bar .av.avp .lvb b{font-size:13px}.L .bar .av.avp .avnew{position:absolute;right:-6px;top:-7px;font-style:normal;font-size:10px;font-weight:900;color:#fff;background:#ff4d6d;border-radius:8px;padding:1px 5px;box-shadow:0 0 0 1.5px #fff}.L .bar .av.avp .avpen{position:absolute;right:-6px;bottom:8px;width:20px;height:20px;border-radius:50%;background:#ffe9b8;color:#3a2400;font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px #1a1240}.L .bar.avg{display:grid;grid-template-columns:68px 1fr auto auto auto auto;column-gap:8px;row-gap:2px;align-items:center;padding-top:4px;padding-bottom:10px}.L .bar.avg>.av{grid-area:1/1/3/2;margin-right:4px}.L .bar.avg>#sumstar{grid-area:1/3}.L .bar.avg>#snd2{grid-area:1/4}.L .bar.avg>#refresh{grid-area:1/5}.L .bar.avg>#cfg{grid-area:1/6}.L .bar.avg>.who{grid-area:2/2/3/7;min-width:0}.L .bar.avg #mnmchip{font-size:13px!important;padding:3px 11px!important}
`;
document.head.insertAdjacentHTML('beforeend',`<style id="avcss">${css}</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="avov"><div class="avh"><h2>捏角色</h2><button id="avrnd">🎲 隨機</button><button id="avundo">↶</button><button id="avx">✕</button></div>
<div class="avpv"><div class="avpz"><button data-p="act" class="on">招牌</button><button data-p="idle">站</button><button data-p="walk">走</button><button data-p="wave">揮手</button><button data-p="cheer">歡呼</button><button data-p="atk">出拳</button><button id="avturn">↻ 轉身</button></div><button id="avzm" hidden></button><div class="avrot"></div><button id="avpin" hidden></button><div id="avdots"></div><div id="avtip" hidden></div><div class="avnm" id="avnm"></div><canvas id="avcv" width="384" height="512"></canvas><canvas id="avfx" width="288" height="384" hidden></canvas><div id="avmsg"></div></div>
<div id="avinfo"></div><div id="avtabs"></div><div id="avbody"></div>
<div id="avfoot"><button id="avname">✏️ 改暱稱</button><button id="avok" class="go">完成</button></div></div>`);
const $=id=>document.getElementById(id);
let ED=null,HIST=[],CAT='style',POSE='act',ptm=0,THQ=[],thTm=0,thSeq=0,ANG=0;
function msg(t){const m=$('avmsg');m.textContent=t;m.style.display='block';clearTimeout(msg.t);msg.t=setTimeout(()=>m.style.display='none',2600)}
function lockInfo(id){const c=curOf(id);if(!c)return'收藏奇物解鎖';const need=[3,8,16,30][c.r]||3,have=Math.min(need,(META.M.fr&&META.M.fr[id])|0);return`收藏「${c.e} ${c.n}」解鎖（碎片 ${have} / ${need}，在星軌計畫的收藏頁組合）`}
/* 調臉、頭髮、帽子眼鏡時鏡頭拉近；按姿勢或「全身」就拉遠 */
let ZOOM=1,PIN=1,BZ=0,GRAB=null;const NEARC=[...FACEC,'mark','beard','hairf','hairb','hairs','hat','glass','ear'],canPin=()=>on3()&&!!TUNE[CAT],pinOn=()=>PIN&&ZOOM&&canPin(),
  /* 現在用哪個鏡頭：null 是原本的全身姿勢 */
  cam=()=>!ZOOM||!on3()?null:NEARC.includes(CAT)?(PIN&&['eyes','brow','nose','mouth'].includes(CAT)?'face':'near'):CAT==='body'&&PIN?['up','low','pv'][BZ]:null,near=()=>!!cam();
/* 還沒拿到的華服可以先試穿：只有預覽看得到，不會存 */
let TRY=0;const VED=()=>TRY&&CAT==='cos'?Object.assign({},ED,{cs:TRY}):ED;
function drawPv(){const ED_=VED();const v=cam(),zm=$('avzm'),pn=$('avpin'),pv=zm.parentNode,on=pinOn();zm.hidden=!on3()||!(NEARC.includes(CAT)||CAT==='body'&&PIN);zm.textContent=CAT==='body'?(v?['🔍 上半身','🔍 下半身','🧍 全身'][BZ]:'🔍 近看'):v?'🧍 全身':'🔍 看臉';
  pn.hidden=!canPin();pn.textContent=on?'✋ 用手捏：開':'✋ 用手捏：關';pn.classList.toggle('on',!!on);pv.classList.toggle('pin',!!on);pv.querySelector('.avrot').textContent=on?'':'↔ 左右拖曳轉身';pv.querySelector('.avrot').style.bottom=canPin()?'52px':'';
  if(v){const cv=$('avcv');if(ANG%15){const a=norm(ED_);AV3.render(a,lookT(a),{pose:'idle',ang:ANG,view:v,w:912,h:600,into:cv});dots();return}const k=v+JSON.stringify(ED_)+ANG;let im=PVC.get(k);if(!im){im=shot(ED_,v,912,600,{pose:'idle',ang:ANG});if(PVC.size>30)PVC.delete(PVC.keys().next().value);PVC.set(k,im)}if(cv.width!==912){cv.width=912;cv.height=600}const q=cv.getContext('2d');q.clearRect(0,0,912,600);q.drawImage(im,0,0);dots();return}
  dots();if(on3()){if($('avcv').width!==576||performance.now()-MV.last>90)live(0);return}
  const cv=$('avcv'),q=cv.getContext('2d');const ph=((performance.now()/(POSE==='act'?420:220))|0)%2,f=POSE==='walk'||POSE==='act'||POSE==='wave'?ph:0,k=JSON.stringify(ED_)+POSE+f+'@'+ANG;let im=PVC.get(k);if(!im){im=shot(ED_,'pv',576,768,{pose:POSE,ph:f,ang:ANG});if(im){if(PVC.size>30)PVC.delete(PVC.keys().next().value);PVC.set(k,im)}}
  if(cv.width!==576&&im){cv.width=576;cv.height=768}q.clearRect(0,0,cv.width,cv.height);if(im)q.drawImage(im,0,0);else q.drawImage(sprite(ED_,POSE,f,0,ANG),32,62,320,427,0,0,cv.width,cv.height)}
/* 全身預覽：每一格都重新算姿勢、直接畫，不再用兩張圖輪流切。換姿勢會從現在的樣子轉過去；鏡頭遠近整輪固定，只在換姿勢時慢慢調 */
const MV={p:'',t:0,k:1,from:null,P:null,fit:0,ss:1.5,ema:16,n:0,last:-1e9,skip:0};
function live(dt){const a=norm(VED()),T=lookT(a),M=AV3_.motion,cv=$('avcv');let p=POSE==='act'?'act:'+a.po:POSE;if(p==='act:0')p='idle';
  if(p!==MV.p){MV.from=MV.P;MV.k=MV.P?0:1;MV.t=0;MV.p=p}MV.t+=dt/1000;MV.k=Math.min(1,MV.k+dt/340);let P=M.at(p,MV.t,a.hd);if(MV.k<1&&MV.from)P=M.mix(MV.from,P,MV.k*MV.k*(3-2*MV.k));MV.P=P;
  const f=AV3.fit(a,T,p,'pv');MV.fit=MV.fit?MV.fit+(f-MV.fit)*(1-Math.exp(-dt/150)):f;MV.last=performance.now();
  AV3.render(a,T,{pose:P,ang:ANG,view:'pv',w:576,h:768,fit:MV.fit,ss:MV.ss,into:cv})}
/* 手機跟不上時自動把解析度降一點，寧可順 */
function pace(raw){if(THQ.length||raw>200)return;MV.ema+=(raw-MV.ema)*.06;if(++MV.n>50&&MV.ema>23&&MV.ss>1){MV.ss=Math.max(1,MV.ss-.25);MV.n=0;MV.ema=16}}
/* 很慢的機器（一格超過 0.12 秒、連續 4 格）：畫一格就空出一段時間，按鈕才按得動；變快就恢復每格都畫 */
function slow(raw){if(!MV.drew)return;MV.drew=0;if(THQ.length)return;if(raw>120){MV.sl=Math.min(8,(MV.sl||0)+1)}else MV.sl=Math.max(0,(MV.sl||0)-1);MV.wait=MV.sl>=4?Math.min(900,Math.max(MV.wait||0,raw*1.5)):MV.sl?MV.wait||0:0}
const PVC=new Map();
/* 用手捏：圓點貼在部位上，按住圓點拖就改那個部位；沒按到圓點就是轉身 */
let DOT=[];const TN={};for(const c in TUNE)for(const g of TUNE[c])for(const q of g[1])TN[q[0]]=q;
const ank=c=>{const cv=$('avcv'),W=cv.offsetWidth,H=cv.offsetHeight,x0=cv.offsetLeft,y0=cv.offsetTop,a=norm(ED);return AV3.anchors(a,lookT(a),c,{pose:'idle',ang:ANG,view:cam(),w:912,h:600}).map(d=>Object.assign(d,{x:x0+d.x*W,y:y0+d.y*H}))};
function dots(){const bx=$('avdots');DOT=pinOn()?ank(CAT):[];const w=bx.offsetWidth;DOT=DOT.filter(d=>d.x>8&&d.x<w-8);while(bx.children.length>DOT.length)bx.lastChild.remove();while(bx.children.length<DOT.length)bx.appendChild(document.createElement('i'));DOT.forEach((d,i)=>{const e=bx.children[i];e.style.left=d.x+'px';e.style.top=d.y+'px';e.classList.toggle('on',!!GRAB&&GRAB.id===d.id)});bx.classList.toggle('drag',!!GRAB);if(GRAB)tip()}
function tip(){const t=$('avtip'),d=DOT.find(q=>q.id===GRAB.id)||GRAB.d,w=$('avdots').offsetWidth;t.hidden=false;t.textContent=GRAB.mv&&GRAB.d.ax.length<2?`${GRAB.id} ${ED[GRAB.d.ax[0][0]]}`:GRAB.id+(GRAB.mv?'　'+GRAB.d.ax.filter(([k])=>GRAB.d.ax.length<2||ED[k]!==GRAB.v[k]).map(([k])=>`${TN[k][1]} ${ED[k]}`).join('・'):'');const hw=t.offsetWidth/2+6;t.style.left=Math.max(hw,Math.min(w-hw,d.x))+'px';t.style.top=Math.max(34,d.y-18)+'px'}
/* 手拖的時候，下面的拉桿一起動 */
function syncT(k){const e=$('avbody').querySelector(`[data-s="${k}"]`),b=$('avbody').querySelector(`[data-r="${k}"]`);if(e)e.value=ED[k];if(b)b.disabled=ED[k]===dfl(k)}
function loopPv(){if(!$('avov').classList.contains('on'))return;{const id=near()?0:VED().cs,f=$('avfx'),on=!!(id&&CO.L[id].fx&&cosOn());f.hidden=!on;if(on){const q=f.getContext('2d');q.clearRect(0,0,288,384);window.COSFX(q,144,372,325,id,performance.now()/1000)}}if(!near()&&on3()){const n=performance.now(),raw=n-(loopPv.t||n);loopPv.t=n;pace(raw);slow(raw);if(!MV.wait)live(Math.min(50,raw));else if(n-MV.last>=MV.wait)live(Math.min(300,n-(MV.lt||n)));if(MV.last>=n){MV.lt=n;MV.drew=1}}else if(!near()&&(POSE==='walk'||POSE==='act'||POSE==='wave')){const f=((performance.now()/(POSE==='act'?420:220))|0)%2;if(f!==loopPv.f){loopPv.f=f;drawPv()}}ptm=requestAnimationFrame(loopPv)}
function nm(){let s={};try{s=JSON.parse(localStorage.getItem('puzzlebox.net'))||{}}catch(e){}return String(s.nm||'').replace(/[\u0000-\u001f<>]/g,'').slice(0,8)}
function crop(kind,v,k){/* 縮圖：依部位裁頭部或全身 */
  const a=k==='_st'?Object.assign({},ED,AV3.PRE[v].a,Object.fromEntries(FTK.map(q=>[q,50])),{ht:0,gl:0}):Object.assign({},ED,{[k]:v},k==='bd'?bdp(v):{});if(k!=='cs'&&k!=='po')a.cs=0;if(['hf','hb','hs','hc','h2'].includes(k))a.ht=0;if(['ey','br','ns','mo','mk','bl','fh','ec','bc','lp','fc'].includes(k)&&[12,29,31,33].includes(a.ht))a.ht=0;
  if(k==='cs')return shot(a,'pv',144,192,{pose:'idle'});const pose=k==='po'?'act:'+v:k==='hd'?'wave':'idle',s3=shot(a,{h:'head',e:'face',b:'top',l:'leg',f:'foot',w:'full',p:'pv'}[kind]||'full',144,144,{pose,ang:k==='hb'?-140:0});if(s3)return s3;const sp=sprite(a,pose,0),cv=document.createElement('canvas');cv.width=cv.height=96;const q=cv.getContext('2d');q.imageSmoothingQuality='high';
  const R=({h:[52,52,88,88],e:[74,82,44,44],b:[42,100,108,76],l:[58,146,76,96],f:[66,212,60,32],w:[0,52,192,196]}[kind]||[0,0,192,256]).map(v=>v*2);
  const sw=R[2],sh=R[3],sc=Math.min(96/sw,96/sh);q.drawImage(sp,R[0],R[1],sw,sh,(96-sw*sc)/2,(96-sh*sc)/2,sw*sc,sh*sc);return cv}
function pump(){clearTimeout(thTm);const seq=thSeq;const t0=performance.now();const lv=on3()&&!near();while(THQ.length&&performance.now()-t0<(lv?4:14)){const j=THQ.shift();if(j.seq!==seq)continue;if(j.k==='cs'&&j.v&&!AV3_.costume.need(j.v)){AV3_.costume.load(j.v).then(ok=>{if(ok&&j.seq===thSeq){THQ.push(j);clearTimeout(thTm);thTm=setTimeout(pump,0)}});continue}const cv=crop(j.kind,j.v,j.k),dst=j.el;if(dst.isConnected){const x=dst.getContext('2d');x.clearRect(0,0,dst.width,dst.height);x.drawImage(cv,0,0,dst.width,dst.height);if(j.k==='cs')coIO_.m.set(String(j.v),dst)}}if(THQ.length)thTm=setTimeout(pump,lv?18:0)}
/* 分類收合：上排只放大類，下排只列目前大類的部位，都不用左右滑 */
const GRPS=[['整體',['style','body']],['臉',['skull','face','eyes','brow','nose','mouth','mark','beard']],['頭髮',['hairf','hairb','hairs']],['穿搭',['cos','top','tpat','bot','shoe']],['配件',['hat','glass','ear','neck','back','hand']],['動作',['act']]],GLAST={};
function go(id){CAT=id;ZOOM=1;TRY=0;$('avov').classList.remove('more');info();tabs();panel();drawPv();$('avbody').scrollTop=0}
function tabs(){const G=GRPS.map(([n,l])=>[n,l.map(id=>CATS.find(c=>c[0]===id)).filter(Boolean)]),g=G.findIndex(x=>x[1].some(c=>c[0]===CAT)),sub=G[g][1];GLAST[g]=CAT;
  $('avtabs').innerHTML=`<div class="avg1">${G.map(([n],i)=>`<button data-g="${i}" class="${i===g?'on':''}">${n}</button>`).join('')}</div>`+(sub.length>1?`<div class="avg2${sub.length<6?' one':''}">${sub.map(([id,n])=>`<button data-c="${id}" class="${id===CAT?'on':''}">${n}</button>`).join('')}</div>`:'');
  $('avtabs').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const i=+b.dataset.g;if(i!==g)go(GLAST[i]||G[i][1][0][0])});
  $('avtabs').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>go(b.dataset.c))}
/* 每頁上方切換：款式／微調 */
let TMODE=0;const dfl=k=>k in bdp(0)?bdp(ED.bd)[k]:50,hist=()=>{HIST.push(Object.assign({},ED));if(HIST.length>40)HIST.shift()},hasT=()=>!!TUNE[CAT]&&on3(),segH=()=>hasT()&&CATS.find(c=>c[0]===CAT)[3].length?`<div class="avseg"><button data-m="0" class="${TMODE?'':'on'}">款式</button><button data-m="1" class="${TMODE?'on':''}">微調</button></div>`:'',segB=()=>$('avbody').querySelectorAll('.avseg button').forEach(b=>b.onclick=()=>{TMODE=+b.dataset.m;panel();$('avbody').scrollTop=0});
function tune(){const B2=$('avbody'),ks=tk(CAT);thSeq++;THQ=[];
  B2.innerHTML=segH()+`<div class="avtb"><button id="avtr">🎲 隨機微調</button><button id="avt0">↺ 這頁還原</button></div>`+TUNE[CAT].map(([t,L])=>`${TUNE[CAT].length>1?`<h4>${t}</h4>`:''}<div class="avsh">${L.map(([k,n,lo,hi])=>`<div class="avsl"><b>${n}</b><i>${lo}</i><input type="range" min="0" max="100" value="${ED[k]}" data-s="${k}" aria-label="${n}"><i>${hi}</i><button data-r="${k}" aria-label="還原${n}" ${ED[k]===dfl(k)?'disabled':''}>↺</button></div>`).join('')}</div>`).join('');segB();
  let raf=0,held=0;const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawPv()})},mark=k=>{B2.querySelector(`[data-r="${k}"]`).disabled=ED[k]===dfl(k)};
  B2.querySelectorAll('.avsl input').forEach(e=>{const k=e.dataset.s;e.oninput=()=>{if(!held){held=1;hist()}const v=+e.value;ED=Object.assign({},ED,{[k]:Math.abs(v-dfl(k))<3?dfl(k):v});mark(k);draw()};e.onchange=()=>{held=0;e.value=ED[k]}});
  B2.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const k=b.dataset.r;hist();ED=Object.assign({},ED,{[k]:dfl(k)});B2.querySelector(`[data-s="${k}"]`).value=ED[k];mark(k);draw()});
  const all=f=>{hist();const o={};for(const k of ks)o[k]=f(k);ED=Object.assign({},ED,o);for(const k of ks){B2.querySelector(`[data-s="${k}"]`).value=ED[k];mark(k)}draw()};
  $('avtr').onclick=()=>all(()=>rjit(Math.random,CAT==='body'?.8:1));$('avt0').onclick=()=>all(dfl)}
function panel(){if(CAT==='cos')return cosPanel();if(hasT()&&(TMODE||!CATS.find(c=>c[0]===CAT)[3].length))return tune();const cat=CATS.find(c=>c[0]===CAT),B2=$('avbody');thSeq++;THQ=[];let h='';
  let lkN=0,lkO=0;cat[3].forEach(([k,label,L,kind,fol])=>{
    if(kind==='c'){h+=`<h4>${label}</h4><div class="avsw" data-k="${k}">${fol?`<button class="fl ${ED[k]===-1?'on':''}" data-v="-1">同髮</button>`:''}${L.map((c,i)=>{const lk=!isOpen(k,i);const bg=c==='RAINBOW'?'conic-gradient(#ff4d6d,#ffe066,#5ee07a,#4cc9f0,#c77dff,#ff4d6d)':c==='GALAXY'?'radial-gradient(#7a3ad0,#2a1a6a)':c;return`<button style="background:${bg}" class="${ED[k]===i?'on':''} ${lk?'lk':''}" data-v="${i}" aria-label="${label} ${i+1}"></button>`}).join('')}</div>`}
    else{const names=L.map(x=>Array.isArray(x)?x[0]:x);names.forEach((n,i)=>{lkN++;if(isOpen(k,i))lkO++});
      h+=`<h4>${label}<small>${names.length} 種</small></h4><div class="avgr" data-k="${k}" data-kind="${kind}">${names.map((n,i)=>{const lk=!isOpen(k,i),tg=tag(k,i);return`<button class="${(k==='_st'?isSt(i):k==='bd'?ED.bd===i&&(!on3()||isBd(ED,i)):ED[k]===i)?'on':''} ${lk?'lk':''}" data-v="${i}"><canvas width="144" height="144"></canvas>${esc(n)}${tg?`<span class="lkb">${tg}</span>`:''}</button>`}).join('')}</div>`}});
  if(cat[3].every(q=>LOOKS.has(PALK[q[0]]||q[0])||q[0]==='_st'))h=`<p class="avul">這一頁全部免費，隨時可以換。</p>`+h;else{const[a,b]=openCount();h=`<p class="avul">Lv ${curLv()}・全部款式已解鎖 <b>${a}</b> / ${b}　這一頁 ${lkO} / ${lkN}<br><small>灰色款式會慢慢開放：升等級（Lv）、星軌通行證（🎫）、節慶活動（🎄🎃…）、收藏奇物（🔒）。點一下可以看條件。</small></p>`+h}
  B2.innerHTML=segH()+(cat[3].some(q=>q[3]!=='c')?viewBar(0):'')+h;segB();viewB();
  B2.querySelectorAll('.avgr').forEach(g=>{const k=g.dataset.k,kind=g.dataset.kind;g.querySelectorAll('button').forEach(b=>{const v=+b.dataset.v;THQ.push({seq:thSeq,kind,v,k,el:b.querySelector('canvas')});b.onclick=()=>pick(k,v)})});
  B2.querySelectorAll('.avsw').forEach(g=>{const k=g.dataset.k;g.querySelectorAll('button').forEach(b=>b.onclick=()=>pick(k,+b.dataset.v))});
  pump()}
/* ---------- 顯示方式：縮圖大小（每頁共用）、華服排列。存在 puzzlebox.avview，跟著帳號走 ---------- */
const WKEY='puzzlebox.avview',WSORTS=[['ser','依系列分類'],['num','編號順序'],['new','新款在前'],['got','最近拿到'],['own','已擁有在前'],['rare','稀有度高在前']];
let CVW={z:'l',s:'ser'};
const loadView=()=>{let o={};try{o=JSON.parse(localStorage.getItem(WKEY))||{}}catch(e){}CVW={z:o.z==='s'?'s':'l',s:WSORTS.some(q=>q[0]===o.s)?o.s:'ser'}},saveView=()=>{try{localStorage.setItem(WKEY,JSON.stringify(CVW))}catch(e){}};
const viewBar=sort=>`<div class="avview">${sort?`<select aria-label="排列方式">${WSORTS.map(([k,n])=>`<option value="${k}" ${CVW.s===k?'selected':''}>${n}</option>`).join('')}</select>`:''}<div class="avseg">${[['s','小圖'],['l','大圖']].map(([k,n])=>`<button data-z="${k}" class="${CVW.z===k?'on':''}" aria-pressed="${CVW.z===k}">${n}</button>`).join('')}</div></div>`;
function viewB(){const B2=$('avbody'),bar=B2.querySelector('.avview');B2.classList.toggle('vs',CVW.z==='s');if(!bar)return;
  /* 換了大小或排列：已經捲過工具列的話，停在工具列的位置，從清單開頭看起 */
  const re=()=>{saveView();const past=bar.getBoundingClientRect().top<=B2.getBoundingClientRect().top+1;panel();if(past){const n=B2.querySelector('.avview').nextElementSibling;if(n)B2.scrollTop+=n.getBoundingClientRect().top-B2.getBoundingClientRect().top-52}};
  bar.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{if(CVW.z===b.dataset.z)return;CVW.z=b.dataset.z;re()});
  const sel=bar.querySelector('select');if(sel)sel.onchange=()=>{CVW.s=sel.value;re()}}
/* ---------- 華服頁：衣箱、便服、每個系列 ---------- */
const CASUAL=[['白 T 恤日常',{tp:0,tc1:0,pt:0,bt:0,bc1:17,bp:0,sh:0,sc1:0}],['條紋散步',{tp:3,tc1:15,tc2:0,pt:0,bt:3,bc1:4,bp:0,sh:0,sc1:5}],['輕便短裙',{tp:0,tc1:6,pt:0,bt:6,bc1:17,bp:0,sh:1,sc1:0}],['休閒外出',{tp:3,tc1:12,tc2:0,pt:0,bt:0,bc1:4,bp:0,sh:1,sc1:4}]];
function info(){const e=$('avinfo'),id=CAT==='cos'?TRY||ED.cs:0;e.classList.toggle('on',!!id);if(!id)return;const o=CO.L[id],mineIt=wearCo(id),c=CO.st(),p=CO.price(o),kin=CO.kin(id);
  e.innerHTML=`<div><b>${o.n}</b><em style="color:${CO.RC[o.r]}">${CO.RN[o.r]}</em><small>${o.t}</small>${CO.own(id)?'':`<small>${CO.how(id)}</small>`}</div>${mineIt?`<button id="avco0">脫下</button>`:''}${CO.can(id)?`<button id="avcob" ${c.cl<p?'disabled':''}>布料 ${c.cl}/${p}</button>`:''}${kin.length>1?`<span class="kin">${kin.map((k,i)=>`<button data-k="${k}" class="${k===id?'on':''}">${i?CO.L[k].n.split('・').pop():'原款'}${wearCo(k)?'':' 🔒'}</button>`).join('')}</span>`:''}`;
  e.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>pickCo(+b.dataset.k));
  if($('avco0'))$('avco0').onclick=()=>{hist();ED=Object.assign({},ED,{cs:0});TRY=0;info();drawPv();cosPanel(1)};
  if($('avcob'))$('avcob').onclick=()=>{if(!CO.buy(id))return;hist();ED=Object.assign({},ED,{cs:id});TRY=0;try{FX.confetti([CO.RC[o.r],'#fff'])}catch(e){}msg(`換到「${o.n}」，已經穿上`);info();drawPv();cosPanel(1)}}
const pickCo=v=>{if(wearCo(v)){if(ED.cs!==v||TRY){hist();ED=Object.assign({},ED,{cs:v})}TRY=0}else TRY=v;try{beep(760,.04,'sine',.04)}catch(e){}const w=COS_B(TRY||ED.cs);$('avbody').querySelectorAll('.co [data-v]').forEach(x=>{const q=+x.dataset.v;x.classList.toggle('on',!TRY&&w===q);x.classList.toggle('try',!!TRY&&w===q)});info();drawPv()};
let coIO=null;
/* 一張華服卡；No. 是固定編號（3000 起的存檔編號接在 999 後面） */
const coNo=id=>id<3000?id:id-2000;
function coCard(o){const K=CO.kin(o.id),kn=K.filter(CO.own).length,me=kn>0||!!ALLC;return`<button data-v="${o.id}" style="--rc:${CO.RC[o.r]}" class="${me?'':'lk'} ${COS_B(ED.cs)===o.id&&!TRY?'on':''} ${COS_B(TRY)===o.id?'try':''}"><i class="no">${coNo(o.id)}</i><canvas width="144" height="192"></canvas>${o.n}<small>${CO.RN[o.r]}・${kn}/${K.length} 款</small>${me?'':`<span class="lkb">${{d:'🔒',p:'🎫',f:'🎊',c:'🏛️'}[o.h[0]]}</span>`}</button>`}
function coList(A_,got){const BS=A_.filter(o=>!o.b),grid=(t,L)=>L.length?`<h4>${t}<small>${L.filter(got).length} / ${L.length} 套</small></h4><div class="avgr co">${L.map(coCard).join('')}</div>`:'';
  if(CVW.s==='ser')return CO.SER.map((sn,s)=>grid(sn,BS.filter(o=>o.s===s).sort((a,b)=>b.r-a.r||a.id-b.id))).join('');
  /* 最近拿到：own 裡記的是拿到的時間，舊存檔只記 1（不知道時間），排在有時間的後面 */
  const own=CO.st().own,at=new Map(BS.map(o=>[o.id,Math.max(0,...CO.kin(o.id).map(k=>own[k]|| 0))])),
    by={num:(a,b)=>a.id-b.id,new:(a,b)=>b.id-a.id,got:(a,b)=>at.get(b.id)-at.get(a.id)||b.id-a.id,own:(a,b)=>got(b)-got(a)||a.id-b.id,rare:(a,b)=>b.r-a.r||a.id-b.id}[CVW.s];
  return grid(WSORTS.find(q=>q[0]===CVW.s)[1],BS.slice().sort(by))}
function cosPanel(stay){const B2=$('avbody'),t0=B2.scrollTop;thSeq++;THQ=[];if(!cosOn()){B2.innerHTML='<p class="avul">這台裝置的瀏覽器不支援立體華服，請更新系統後再試。</p>';return}
  const c=CO.st(),A_=CO.all(),dust=META.M.dust|0,rd=CO.ready(),BS=A_.filter(o=>!o.b),got=o=>CO.kin(o.id).some(CO.own),n=BS.filter(got).length;/* 套數只算獨立版型，換色不另計 */
  B2.innerHTML=`<div class="cobox"><p>星塵 <b>${dust}</b>・布料 <b>${c.cl}</b>・已收 <b>${n}</b> / ${BS.length} 套<br>最多再 ${CO.P3-c.p3} 抽出史詩以上，最多再 ${CO.P1-c.p1} 抽出傳說</p><div class="r"><button data-n="1" ${!rd||dust<CO.COST?'disabled':''}>抽 1 次・${CO.COST}</button><button class="go" data-n="10" ${!rd||dust<CO.COST*10?'disabled':''}>抽 10 次・${CO.COST*10}</button></div>
  <details><summary>機率與規則</summary><table><tr><th>稀有度</th><th>機率</th><th>款數</th><th>重複得到</th><th>指定兌換</th></tr>${[3,2,1,0].map(r=>`<tr><td style="color:${CO.RC[r]}">${CO.RN[r]}</td><td>${CO.ODDS[r]}%</td><td>${CO.pool(r).length}</td><td>${CO.DUP[r]} 布料</td><td>${CO.PRICE[r]} 布料</td></tr>`).join('')}</table><p>款數含換色。同一個稀有度裡，每一款機會都一樣。連續 ${CO.P3-1} 抽沒有史詩以上，下一抽一定是史詩以上；連續 ${CO.P1-1} 抽沒有傳說，下一抽一定是傳說。星塵玩遊戲就會得到，不能用錢買。通行證、節慶、收藏的限定款不在衣箱裡。每套都有兩款換色：有原款之後，用布料就能染，普通 8、稀有 20、史詩 60、傳說 200。</p><p>${ALLC?'全衣櫃已開通 <button data-al="0">關閉</button>':'<button data-al="1">輸入開通碼</button>'}</p></details></div>
  ${viewBar(1)}<h4>便服<small>免費</small></h4><div class="avgr co" style="--rc:#ffffff44">${CASUAL.map(([m],i)=>`<button data-f="${i}"><canvas width="144" height="192"></canvas>${m}</button>`).join('')}</div>`+coList(A_,got);
  B2.scrollTop=stay?t0:0;
  B2.querySelectorAll('.cobox [data-n]').forEach(b=>b.onclick=()=>{const k=+b.dataset.n,R=CO.draw(k);if(!R)return;TRY=0;window.COSUI.show(R,Object.assign({},ED),id=>{if(id){hist();ED=Object.assign({},ED,{cs:id})}info();drawPv();cosPanel(1)})});
  B2.querySelector('[data-al]').onclick=async e=>{if(e.target.dataset.al==='0'){ALLC=0;try{localStorage.removeItem(AKEY)}catch(x){}TRY=0;ED=wearable(ED)}else{const code=prompt('輸入開通碼');if(code===null)return;if(!await setAll(code))return msg('開通碼不對');msg('全衣櫃已開通')}SPC.clear();info();drawPv();cosPanel(1);refresh()};
  B2.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{hist();ED=Object.assign({},ED,CASUAL[+b.dataset.f][1],{cs:0,ht:0,bk:0});TRY=0;info();drawPv();cosPanel(1)});
  B2.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;pickCo(CO.own(v)?v:CO.kin(v).find(CO.own)||v)});
  /* 捲到才畫縮圖；畫過的留著，換頁回來不用重畫 */
  if(coIO)coIO.disconnect();const base=JSON.stringify(Object.assign({},ED,{cs:0}));if(coIO_.k!==base){coIO_.k=base;coIO_.m.clear()}
  coIO=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){coIO.unobserve(e.target);const v=e.target.dataset.v,el=e.target.querySelector('canvas'),h=coIO_.m.get(v);if(v===undefined){const cv=shot(Object.assign({},ED,CASUAL[+e.target.dataset.f][1],{cs:0,ht:0,bk:0}),'pv',144,192,{pose:'idle'});if(cv)el.getContext('2d').drawImage(cv,0,0)}else if(h)el.getContext('2d').drawImage(h,0,0);else{THQ.push({seq:thSeq,kind:'p',v:+v,k:'cs',el})}}clearTimeout(thTm);thTm=setTimeout(pump,0)},{root:B2,rootMargin:'80px'});
  B2.querySelectorAll('.co button').forEach(b=>coIO.observe(b));viewB()}
const coIO_={k:'',m:new Map()};
function rethumb(){thSeq++;THQ=[];$('avbody').querySelectorAll('.avgr').forEach(g=>{const kk=g.dataset.k,kind=g.dataset.kind;g.querySelectorAll('button').forEach(b=>THQ.push({seq:thSeq,kind,v:+b.dataset.v,k:kk,el:b.querySelector('canvas')}))});pump()}
function pick(k,v){if(!isOpen(k,v)){msg(ruleText(k,v));try{beep(220,.08)}catch(e){}return}
  if(k==='_st'){HIST.push(Object.assign({},ED));if(HIST.length>40)HIST.shift();ED=Object.assign({},ED,AV3.PRE[v].a,{cs:0});for(const q of FTK)ED[q]=50;for(const q in AV3.PRE[v].a)if(!isOpen(q,ED[q]))ED[q]=HIST[HIST.length-1][q];try{beep(900,.05,'sine',.05)}catch(e){}drawPv();panel();return}
  if(ED[k]===v&&!(k==='bd'&&!isBd(ED,v)))return;HIST.push(Object.assign({},ED));if(HIST.length>40)HIST.shift();const off=ED.cs&&['tp','tc1','tc2','pt','bt','bc1','bc2','bp','sh','sc1','sc2','ht','htc','bk','bkc','nk','nkc'].includes(k);ED=Object.assign({},ED,{[k]:v},k==='bd'?bdp(v):{},off?{cs:0}:{});if(off)msg('已脫下華服，換回一般衣服');if(k==='bd'){drawPv();const t=$('avbody').scrollTop;panel();$('avbody').scrollTop=t;return}
  if(k==='tp'&&[13,14,20,21].includes(v)){}if(k==='po'){POSE='act';document.querySelectorAll('#avov .avpz button[data-p]').forEach(x=>x.classList.toggle('on',x.dataset.p==='act'))}
  try{beep(700+Math.random()*200,.04,'sine',.04)}catch(e){}drawPv();
  const cat=CATS.find(c=>c[0]===CAT);const kinds=cat[3].map(x=>x[3]);
  /* 只有顏色或同一格改變：更新選取框與縮圖 */
  $('avbody').querySelectorAll(`[data-k="${k}"] button`).forEach(b=>b.classList.toggle('on',+b.dataset.v===v));
  rethumb()}
function open(){/* 第一次開合輯時立體人偶還在背景下載，先別開捏角色（開了分類會被當成舊手機砍掉） */if(window.__av3wait){toastR('人物還在載入，好了會自動打開');window.__av3wait.open=open;return}loadView();syncUL();if(on3())CATS[0][3][0][2]=AV3.PRE.map(p=>p.n);else if(CATS[0][0]==='style'){CATS.shift();CATS.splice(CATS.findIndex(c=>c[0]==='skull'),1);CAT='face'}try{UL._seen=openCount()[0];svUL()}catch(e){}document.querySelectorAll('#mnmchip .avnew,.L .bar .av .avnew').forEach(x=>x.remove());ED=Object.assign({},wearable(mine()));delete ED._auto;HIST=[];TRY=0;$('avov').classList.remove('more');$('avov').classList.add('on');$('avnm').innerHTML=`${esc(nm()||'玩家')}<small>全合輯共用形象</small>`;tabs();panel();info();drawPv();cancelAnimationFrame(ptm);loopPv()}
function close(){$('avov').classList.remove('on');try{refresh()}catch(e){}cancelAnimationFrame(ptm);THQ=[]}
/* 清單捲超過一小段就放大清單；回到頂端才放回來（兩個門檻不同，才不會來回跳） */
$('avbody').addEventListener('scroll',()=>{const b=$('avbody'),c=$('avov').classList,t=b.scrollTop;if(t>60&&b.scrollHeight-b.clientHeight>240)c.add('more');else if(t<6)c.remove('more')},{passive:true});
$('avinfo').addEventListener('click',e=>{if(!e.target.closest('button'))$('avinfo').classList.toggle('open')});
$('avx').onclick=close;$('avzm').onclick=()=>{if(CAT==='body'&&ZOOM)BZ=(BZ+1)%3;else ZOOM=ZOOM?0:1;drawPv()};$('avpin').onclick=()=>{if(pinOn())PIN=0;else{PIN=1;ZOOM=1}drawPv()};
$('avok').onclick=()=>{save(ED);close();try{beep(784,.1);beep(1046,.14,'sine',.06,.1)}catch(e){}try{if(window.FX&&FX.confetti)FX.confetti(['#ffd166','#c77dff','#4cc9f0'])}catch(e){}};
$('avrnd').onclick=()=>{HIST.push(Object.assign({},ED));ED=rand(undefined,1);TRY=0;info();drawPv();panel()};
$('avundo').onclick=()=>{if(!HIST.length)return;ED=HIST.pop();TRY=0;info();drawPv();panel()};
$('avname').onclick=()=>{try{META.askName(false)}catch(e){}};
/* v95 預覽可以轉身：左右拖曳任意角度、按「轉身」每次轉 45 度、點兩下回正面 */
{const pv=document.querySelector('#avov .avpv');let x0=null,a0=0;let ar=0;/* 有立體人偶就一度一度轉；舊畫法每 15 度一張 */const setA=v=>{const g=on3()?1:15,q=((Math.round(v/g)*g)%360+360)%360;if(q!==ANG){ANG=q;if(!ar)ar=requestAnimationFrame(()=>{ar=0;drawPv()})}};
  let pid=null,sx=0,sy=0,raf=0,far=0;const loc=e=>{const r=pv.getBoundingClientRect();return[e.clientX-r.left-pv.clientLeft,e.clientY-r.top-pv.clientTop]},hit=(L,x,y,R)=>{let b=null,m=R;for(const d of L){const q=Math.hypot(d.x-x,d.y-y);if(q<m){m=q;b=d}}return b};
  pv.addEventListener('pointerdown',e=>{if(e.target.closest('button')||pid!==null)return;pid=e.pointerId;sx=e.clientX;sy=e.clientY;far=0;try{pv.setPointerCapture(pid)}catch(_){}
    if(pinOn()){const[x,y]=loc(e),d=hit(DOT,x,y,24);if(d){GRAB={id:d.id,d,v:Object.fromEntries(d.ax.map(([k])=>[k,ED[k]])),mv:0};dots();return}}
    x0=e.clientX;a0=ANG});
  pv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const dx=e.clientX-sx,dy=e.clientY-sy;far=Math.max(far,Math.hypot(dx,dy));
    if(GRAB){/* 每個方向先拖過 6px 才算，手指抖一下不會改到；拖約 140px 從頭到尾 */
      const o={};for(const[k,ux,uy]of GRAB.d.ax){const t=dx*ux+dy*uy,m=Math.max(0,Math.abs(t)-6)*Math.sign(t),v=Math.max(0,Math.min(100,Math.round(GRAB.v[k]+m*.72)));o[k]=m&&Math.abs(v-dfl(k))<3?dfl(k):v}
      if(Object.keys(o).every(k=>o[k]===ED[k]))return;if(!GRAB.mv){GRAB.mv=1;hist()}ED=Object.assign({},ED,o);for(const k in o)syncT(k);if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawPv()});return}
    if(x0==null||far<6)return;setA(a0+(e.clientX-x0)*(pinOn()?.8:1.4))});
  const up=e=>{if(e.pointerId!==pid)return;pid=null;x0=null;if(GRAB){const g=GRAB;GRAB=null;dots();clearTimeout(up.t);if(g.mv){$('avtip').hidden=true;if(!TMODE)rethumb()}else up.t=setTimeout(()=>{if(!GRAB)$('avtip').hidden=true},1200);return}
    /* 輕點臉上別的部位：直接跳到那一頁 */
    if(e.type==='pointerup'&&far<6&&pinOn()&&CAT!=='body'){const[x,y]=loc(e),d=hit(ank('part'),x,y,46);if(d&&d.id!==CAT&&CATS.some(c=>c[0]===d.id))go(d.id)}};
  pv.addEventListener('pointerup',up);pv.addEventListener('pointercancel',up);
  pv.addEventListener('dblclick',()=>setA(0));let tw=0;$('avturn').onclick=()=>{cancelAnimationFrame(tw);const to=(Math.floor(ANG/45+.02)+1)*45,a=ANG,t0=performance.now(),go=()=>{const w=Math.min(1,(performance.now()-t0)/380);setA(a+(to-a)*w*w*(3-2*w));if(w<1)tw=requestAnimationFrame(go)};go()}}
document.querySelectorAll('#avov .avpz button[data-p]').forEach(b=>b.onclick=()=>{POSE=b.dataset.p;ZOOM=0;document.querySelectorAll('#avov .avpz button[data-p]').forEach(x=>x.classList.toggle('on',x===b));drawPv()});
/* 改完暱稱後更新預覽上的名字 */
new MutationObserver(()=>{if($('avov').classList.contains('on'))$('avnm').innerHTML=`${esc(nm()||'玩家')}<small>全合輯共用形象</small>`}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});

/* 首頁小人：一輪動作只畫一次、存起來輪播，之後不用再算；看不到、在玩遊戲或開著捏角色時停下 */
let HUBA=null;
function hubGo(cv){const a=norm(wearable(mine())),pose=a.po?'act:'+a.po:'wave',k=JSON.stringify(a)+pose+(a.cs?+AV3_.costume.need(a.cs):'');if(HUBA&&HUBA.k===k&&HUBA.cv===cv){HUBA.show(1);return}if(HUBA)HUBA.off=1;
  const M=AV3_.motion,per=M.period(pose),n=Math.max(16,Math.min(60,Math.round(per*(per>2.5?16:30)))),F=[],H=HUBA={k,cv,off:0},T=lookT(a),fit=AV3.fit(a,T,pose,'pv');let vis=1,cur=-1;const q=cv.getContext('2d');
  H.show=f=>{const i=Math.floor(performance.now()/1000/per*n)%n;if(i===cur&&!f)return;cur=i;const im=F[i]||(F[i]=AV3.render(a,T,{pose:M.cyc(pose,i/n,a.hd),view:'pv',w:168,h:276,fit}));if(im){q.clearRect(0,0,168,276);q.drawImage(im,0,0)}};
  const io=new IntersectionObserver(E=>{vis=E[E.length-1].isIntersecting});io.observe(cv);
  const lp=()=>{if(H.off||!cv.isConnected){io.disconnect();if(HUBA===H)HUBA=null;return}if(vis&&!$('play').classList.contains('on')&&!$('avov').classList.contains('on')){H.show();requestAnimationFrame(lp)}else setTimeout(lp,400)};H.show(1);requestAnimationFrame(lp)}

/* ---------- 首頁：暱稱旁顯示頭像，點了打開捏角色；星軌工坊卡片站一個全身 ---------- */
function refresh(){syncUL();const ch=$('mnmchip');if(ch){if(!ch.__av){ch.__av=1;ch.onclick=e=>{e.stopPropagation();open()}}
    {const n=openCount()[0];if(UL._seen==null){UL._seen=n;svUL()}if(n>UL._seen&&!ch.querySelector('.avnew')){const b=document.createElement('i');b.className='avnew';b.textContent='新';ch.appendChild(b)}}
    const a=wearable(mine());let cv=ch.querySelector('canvas');if(!cv){cv=document.createElement('canvas');cv.width=cv.height=44;ch.insertBefore(cv,ch.firstChild)}
    const q=cv.getContext('2d');q.clearRect(0,0,44,44);q.drawImage(head(a,44),0,0);if(ch.lastChild.nodeType===3)ch.lastChild.textContent=ch.lastChild.textContent.replace(/^👤\s*/,'')}
  {const av=document.querySelector('.L .bar .av');if(av){if(!av.__p){av.__p=1;av.classList.add('avp');av.parentNode.classList.add('avg');av.removeAttribute('aria-hidden');av.setAttribute('role','button');av.setAttribute('aria-label','捏角色');const lb=document.createElement('span');lb.className='lvb';[...av.childNodes].forEach(n=>lb.appendChild(n));const cv=document.createElement('canvas');cv.id='avhubfig';cv.width=168;cv.height=276;const pen=document.createElement('i');pen.className='avpen';pen.textContent='✎';av.append(cv,lb,pen);av.onclick=e=>{e.stopPropagation();open()}}const n=openCount()[0],nb=av.querySelector('.avnew');if(n>(UL._seen||0)){if(!nb){const b=document.createElement('i');b.className='avnew';b.textContent='新';av.appendChild(b)}}else if(nb)nb.remove();const im=$('avhubfig');if(on3())hubGo(im);else{const q=im.getContext('2d'),a=wearable(mine()),ps=a.po?'act':'wave',g=shot(a,'pv',168,276,{pose:ps});q.clearRect(0,0,168,276);q.imageSmoothingQuality='high';if(g)q.drawImage(g,0,0);else q.drawImage(sprite(a,ps,0),56,48,272,446,0,0,168,276)}}}}
const fixChip=()=>{const ch=$('mnmchip');if(ch&&ch.firstChild&&ch.firstChild.nodeType===3)ch.firstChild.textContent=ch.firstChild.textContent.replace(/^👤\s*/,'');refresh()};
const rafOnce=f=>{let p=0;return()=>{if(p||$('play').classList.contains('on'))return;p=requestAnimationFrame(()=>{p=0;f()})}};
new MutationObserver(rafOnce(()=>{const ch=$('mnmchip');if(ch&&(!ch.querySelector('canvas')||/👤/.test(ch.textContent)))fixChip()})).observe(document.body,{childList:true,subtree:true,characterData:true});
setTimeout(fixChip,0);
/* 第一次取完暱稱就帶去捏角色 */
document.addEventListener('click',e=>{if(e.target&&e.target.id==='mnmgo'){setTimeout(()=>{let s=null;try{s=localStorage.getItem(AK)}catch(_){}if(!s&&!INV.busy()&&nm()&&!$('mnmov').classList.contains('on')){open();msg('先幫你隨機捏了一個，喜歡哪裡就改哪裡！')}},350)}},true);
/* ---------- 排行榜：每列加頭像（自己用自己的；其他人依編號產生固定的隨機形象） ---------- */
new MutationObserver(rafOnce(()=>{const l=document.getElementById('mlbl');if(!l)return;l.querySelectorAll(':scope>div').forEach(r=>{if(r.querySelector('.avh2'))return;const sp=r.querySelector('span');if(!sp)return;
    const me=r.classList.contains('me'),nmTxt=(sp.firstChild&&sp.firstChild.textContent)||'';const ra=(window.__LBAV||{})[r.dataset.pid];const a=me?wearable(mine()):ra?norm(ra):rand('lb|'+nmTxt,0);
    const im=new Image();im.className='avh2';im.alt='';im.src=headURL(a,60);r.insertBefore(im,sp)})})).observe(document.body,{childList:true,subtree:true});

/* 華服檔案抓好了：之前先用一般衣服頂著的圖全部重畫 */
const av3Hook=()=>{if(!cosOn())return;AV3_.costume.on(()=>{SPC.clear();SMC.clear();HEADC.clear();PVC.clear();if(HUBA){HUBA.off=1;HUBA=null}if($('avov').classList.contains('on'))drawPv();refresh();document.querySelectorAll('#mlbl .avh2').forEach(x=>x.remove())});AV3_.costume.need(wearable(mine()).cs)};setTimeout(av3Hook,0);
/* 立體人偶晚到：丟掉剛剛用平面人物畫的暫存，重畫首頁 */
window.__av3ready=()=>{SPC.clear();SMC.clear();HEADC.clear();PVC.clear();av3Hook();refresh()};
window.AV={open,shot,close,close,mine:()=>wearable(mine()),save,rand,fig,head,headURL,headDraw,sprite,/* 任意姿勢物件（AV3_.motion 給的）＋角度直接畫一張，fit 用同一個動作的鏡頭 */
  poseShot(a,P,ang,mo){a=norm(a);const T=lookT(a);return on3()?AV3.sprite(a,P,0,ang,0,T,AV3.fit(a,T,mo||'walk','full')):null},SLOTS,lockOf,norm,_build:build,_B:()=>B};
})();
/*AVA_END*/

window.PBX={ROOM,RBACK,INV,arena,D,PX,FX,JOY,beep,play,levels,home,serpent,hyp,clamp,inR,rng,pattern};
window.__T={lGen,wGen,kGen,wSolve,pGen,sGen,sdGen,ppGen,sbGen,sbSolve,mnGen,nlGen,tlGen,tlSolve,buGen,hxGen};
}
