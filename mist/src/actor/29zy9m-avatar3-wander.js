/* ===== 可愛版人物（七）：劍士的點陣版外型 cv 24 =====
   給「像素小人站在立體街景裡」的畫法用（26w5f 會把它縮成七十幾格高、描深色邊）。
   所以這裡不做小花紋，只做縮小後還看得到的東西：大片的衣褶深淺、會往後飛的馬尾、圍巾、外套後襬、斜插的紅劍鞘。 */
(()=>{
const A=window.AV3_,{V,ss}=A,VAR=A.chibi.VAR,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),hx=h=>A.hex(h).map(v=>v*255),px=c=>c.map(v=>Math.round(cl(v,0,255)));
/* 四階顏色：0 最深～3 最亮，中間自己接 */
const tone=L=>{const C=L.map(hx);return t=>{t=cl(t,0,2.999);const i=Math.floor(t);return px(mix(C[i],C[i+1],t-i))}};
const NAVY=['#1b2036','#2f3858','#485678','#7483a4'],CREAM=['#8d7660','#c2a987','#e6d5b2','#f8eed6'],CORAL=['#7c2726','#b5413a','#dd6450','#f39579'],
 DARK=['#17181f','#282b36','#3b404e','#565d6c'],BOOT=['#2e1a14','#53301f','#7c4c2e','#a8744a'],HAIR=['#7a4620','#b57a34','#dca650','#f6d88a'],GOLD=['#7d5320','#b98334','#e2b45a','#fbe3a0'];

function hair(K){const {sph,tuft,shell,qa,loft,pony,ell,B,C,lerp,cloth}=K,H=tone(HAIR),add=K.hair.add,
 /* 順著髮流一條深一條淺；頭頂亮、髮尾和脖子邊暗 */
 hc=(sd,k=0)=>(x,y,z)=>{const dx=x-C[0],dy=y-C[1],dz=z-C[2],r=Math.hypot(dx,dy,dz)||1,el=Math.asin(cl(dy/r,-1,1))/Math.PI*180,az=Math.atan2(dx,dz)/Math.PI*180;return H(1.45+k*1.5+.85*Math.exp(-Math.pow((el-46)/17,2))-.75*ss(12,-50,el)+.20*Math.sin(az*.20+sd*2.1))};
 const T=(a0,e0,a1,e1,W,l,b,th,k=0,s=0)=>tuft(a0,e0,a1,e1,W,l,b,th,hc(s||a1*.05,k));
 /* 髮際線從鬢角往下、繞過耳朵後面到脖子 */K.hair.add(K.grid(90,16,(u,v)=>{const az=u*360,th=(54+40*ss(20,80,qa(az))+38*ss(99,118,qa(az)))*v;return sph(az,90-th,1.07-.058*ss(.62,1,v))},1),hc(0,-.75),B.head);
 /* 後面和兩側的頭髮全部往後腦的馬尾根部收 */
 for(const [a,e,w,k] of[[66,58,.050,.1],[84,40,.052,-.2],[104,22,.050,.15],[120,2,.046,-.35],[134,-20,.042,-.55],[-66,58,.050,-.1],[-84,40,.052,.2],[-104,22,.050,-.15],[-120,2,.046,-.35],[-134,-20,.042,-.55],[150,-32,.040,-.65],[-150,-32,.040,-.65]]){const s=a<0?-1:1;T(a,e,s*176,16+e*.10,w,-.008,1.075,.42,k,a)}
 for(const [a,k] of[[34,.25],[-4,-.1],[-38,.3],[14,.1]])T(a,60,a<0?-172:172,30,.056,0,1.09,.40,k,a);
 /* 瀏海：從右邊的分線往左掃，尖端長短不一；兩側各一撮長鬢髮 */
 for(const [a0,e0,a1,e1,w,l,k] of[[22,66,-58,-6,.050,.03,-.15],[24,68,-38,-2,.046,.05,.25],[26,68,-20,6,.044,.06,-.05],[28,66,-3,2,.038,.06,.30],[34,64,20,10,.036,.05,-.1],[36,62,42,4,.044,.05,.2],[40,58,60,-4,.044,.04,-.15]])T(a0,e0,a1,e1,w,l,1.10,.36,k,a1);
 for(const s of[-1,1]){T(s*58,42,s*66,-42,.036,.05,1.09,.40,s>0?.1:-.2);T(s*74,34,s*92,-34,.030,.09,1.09,.40,-.4);T(s*64,46,s*80,-22,.040,.05,1.075,.40,-.15)}
 for(const [a,e] of[[150,62],[-150,56],[172,72]])T(a*.4,84,a,e-20,.024,.05,1.10,.4,.35);
 /* 髮帶和長馬尾：五束，長短不同，尾端散開 */
 const o=sph(180,22,1.12);cloth.add(ell(o,[.040,.034,.030],10),tone(CORAL)(1.6).reduce((h,v)=>h+v.toString(16).padStart(2,'0'),'#'),B.head);
 for(const [dx,L,w,ph,k] of[[0,.54,.060,0,.15],[-.062,.46,.050,1.2,-.45],[.062,.49,.050,2.3,-.35],[-.026,.42,.046,3.1,.5],[.034,.37,.044,4.2,.4],[.010,.50,.040,5.2,-.7]]){const P=[];for(let i=0;i<14;i++){const t=i/13;P.push([o[0]+dx*(.3+1.5*t)+.018*Math.sin(t*5+ph),o[1]+.030*Math.sin(Math.PI*Math.min(1,t*2.4))-L*Math.pow(t,1.15),o[2]-.034-dx*dx*9-.085*Math.sin(Math.PI*Math.min(1,t*1.1)*.62)-(k>0?.020:0)])}
  pony.add(loft(P,t=>{const q=w*Math.pow(Math.sin(Math.PI*(.20+.79*t)),.75);return[q,q*.85]},()=>[0,0,-1],10),(x,y,z)=>{const t=(o[1]-y)/L;return H(1.65+k+.55*Math.exp(-Math.pow((t-.22)/.16,2))-.85*ss(.45,1,t)+.35*Math.sin(x*210+ph))},B.head)}}

function wear(K){const {cloth,flow,cloak,gear,grid,ell,loft,cap,tube,B,J,sd,TW,TS,zc,body,prof,lathe,FULL,ringY,lerp,onS,SK,strap}=K,/* 泥染過的上衣 */N=tone(A.chibi.coat?[.36,.66,1,1.42].map(k=>'#'+px(hx(A.chibi.coat).map(v=>k>1?v+(255-v)*(k-1):v*k)).map(v=>v.toString(16).padStart(2,'0')).join('')):NAVY),R=tone(CORAL),D=tone(DARK),BO=tone(BOOT),W=tone(CREAM),G='#d9a94e',hexs=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
 const Az=(x,y,z)=>Math.atan2(x*TW,(z-zc(y))*TW/.82);
 /* 上衣：胸口亮、腋下和腰帶上緣暗，兩側各三道斜褶 */
 const top=(x,y,z)=>{const a=Az(x,y,z),f=Math.sin(Math.abs(a)*5.2+y*21);return N(1.75+.75*ss(.30,.50,y)-1.1*ss(.22,.10,y)-.55*Math.exp(-Math.pow((Math.abs(a)-1.57)/.34,2))+.62*f*ss(.55,.30,y)-(Math.cos(a)<0?.15:0))};
 lathe(-.02,.60,0,FULL,.004,top,body,48,30,1);
 /* 前襟：金邊直下，領口翻開露出米白裡布 */
 for(const s of[-1,1])cloth.add(grid(3,26,(u,v)=>{const y=lerp(.06,.53,v),a=s*(.075+.10*ss(.36,.53,y)+.055*(u-.5)),w=prof(y)+.010;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),G,body);
 cloth.add(grid(5,10,(u,v)=>{const y=lerp(.36,.56,v),a=(u-.5)*2*(.16*ss(.34,.54,y)),w=prof(y)+.007;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),hexs(W(2.1)),body);
 cloth.add(grid(4,3,(u,v)=>onS(.62+(u-.5)*.40,.385+(v-.5)*.012,.012)),G,body);
 /* 斜背的皮帶、兩排金釦：縮小後胸前才有東西看 */
 cloth.add(grid(26,3,(u,v)=>{const a=lerp(-.95,.95,u),y=lerp(.47,.085,u)+(v-.5)*.040,w=prof(y)+.015;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),(x,y,z)=>BO(1.5+.9*Math.cos(Az(x,y,z))-(Math.abs((x*TW*2.2+y)%.06)<.006?.8:0)),body);
 for(const s of[-1,1])for(const y of[.155,.235,.315]){const a=s*.27,w=prof(y)+.012;gear.add(ell([Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW],[.013/TW,.015/TS,.008/TW],7),'#f0c868',B.spine)}
 /* 下襬上面再一道細金線 */lathe(-.236,-.226,.46,FULL-.46,.011,'#b98a3c',B.hip,64,2,0,a=>.056+.019*Math.cos(a*7));
 /* 下襬：前面左右兩片往外撇，露出裡布和褲子 */
 const K_=(a,y)=>(.060+.020*Math.cos(a*7))*ss(.07,-.26,y),skc=(x,y,z)=>{const a=Az(x,y,z);return N(1.7+1.05*Math.cos(a*7)*ss(.05,-.16,y)-.75*ss(.02,.07,y)+.25*ss(-.12,-.26,y)-(Math.cos(a)<-.2?.10:0))};
 lathe(-.27,.07,.42,FULL-.42,.008,skc,B.hip,64,16,0,K_);lathe(-.285,-.255,.42,FULL-.42,.012,G,B.hip,64,3,0,a=>.060+.020*Math.cos(a*7));
 /* 裡布：衣襬的內側是米白色 */lathe(-.275,.06,.40,FULL-.40,.000,(x,y,z)=>W(.35+.7*ss(.0,-.24,y)+.3*Math.cos(Az(x,y,z)*7)),B.hip,48,10,0,K_);
 for(const s of[-1,1])cloth.add(grid(3,14,(u,v)=>{const a=s*(.40+.10*(u-.5)),y=lerp(-.28,.05,v),w=prof(y)+.014+K_(a,y);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),(x,y,z)=>W(1.2+.8*ss(.05,-.2,y)),B.hip);
 /* 後襬兩片長尾，跑起來會飛 */
 for(const s of[-1,1])cloak.add(grid(10,16,(u,v)=>{const a=Math.PI+s*lerp(.05,1.02,u),t=v,y=lerp(.05,-.40+.06*u,t),w=prof(Math.max(y,-.2))+.020+.105*t+.012*Math.sin(u*9)*t;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.90/TW]}),(x,y,z)=>{const a=Az(x,y,z);return y<-.355+.02*Math.sin(a*3)?hx(G):N(1.45+.8*Math.sin(a*9)*ss(.02,-.2,y)+.35*ss(-.1,-.35,y)-.6*ss(-.02,.05,y))},B.hip);
 cloth.add(ell([0,-.012,J.hip[2]],[.100/TW,.092,.082/TW],16),(x,y)=>D(1.4+4*y),B.hip);
 /* 皮帶、扣環、斜掛的第二條帶子 */
 ringY(.080,.110,.018,(x,y,z)=>BO(1.0+1.1*Math.max(0,Math.cos(Az(x,y,z)))),B.spine,1.5);gear.add(ell([0,.080,zc(.08)+.118*.82/TW],[.030/TW,.034/TS,.010/TW],8),hx(G).length?G:G,B.spine);cloth.add(ell([0,.080,zc(.08)+.124*.82/TW],[.014/TW,.017/TS,.008/TW],8),'#3a2116',B.spine);
 cloth.add(grid(40,3,(u,v)=>{const a=u*FULL,y=.035-.055*Math.cos(a-1.9)+(v-.5)*.030,w=prof(y)+.026+.018*ss(.05,-.03,y);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]},1),(x,y,z)=>BO(1.3+.8*Math.cos(Az(x,y,z))),B.hip);
 cloth.add(ell([.112/TW,.000,zc(0)+.050/TW],[.036/TW,.048,.044/TW],10),(x,y)=>BO(1.7+14*y),B.hip);
 /* 圍巾：厚厚一圈、前面塌一點，背後一長一短兩條尾巴 */
 for(const [y0,r,t,k] of[[.545,.076,.036,0],[.590,.066,.032,.35]])cloth.add(grid(36,10,(u,v)=>{const a=u*FULL,b=v*FULL,q=t*(1+.16*Math.cos(a*5+y0*40)),w=r+q*Math.cos(b);return[Math.sin(a)*w/TW,y0+q*1.05*Math.sin(b)/TS-.022*Math.cos(a)/TS,zc(.566)+.004+Math.cos(a)*w*.92/TW]},1),(x,y,z)=>{const a=Az(x,y,z);return R(1.35+k+.70*Math.sin(a*5+y*60)+.5*ss(y0-.02,y0+.03,y))},B.chest);
 for(const [s,L,wd,ph,k] of[[1,.60,.040,0,.2],[-1,.40,.034,1.6,-.3]]){const P=[];for(let i=0;i<14;i++){const t=i/13;P.push([(s*.040+s*.030*t+.012*Math.sin(t*6+ph))/TW,.585-L*t,-.020-(.085+.045*Math.sin(t*2.2)+.016*Math.sin(t*7+ph))/TW])}
  flow.add(loft(P,t=>[wd*(.75+.55*t)/TW,(.020-.006*t)/TW],()=>[0,0,-1],10),(x,y,z)=>R(1.6+k+.75*Math.sin((.585-y)/L*11+x*30+ph)-(y<.585-L*.93?.9:0)),B.chest)}
 /* 肩上一層沙灰色的短披肩，下緣金邊 */{const S=tone(['#4d4a55','#7f7a80','#b5aea6','#ddd5c4']),yb=a=>.405+.035*Math.cos(a*2)+.012*Math.cos(a*9),wd=(a,t)=>prof(Math.max(lerp(yb(a),.58,t),.42))+.020+.044*(1-t)*(1+.12*Math.cos(a*9)),pt=(a,t,o)=>{const y=lerp(yb(a),.58,t),w=wd(a,t)+o;return[Math.sin(a)*w*1.10/TW,y,zc(y)+Math.cos(a)*w*.86/TW]};cloth.add(grid(54,9,(u,v)=>pt(u*FULL,v,.004),1),(x,y,z)=>{const a=Az(x,y,z);return S(1.45+.9*Math.cos(a*9)*ss(.56,.42,y)+.4*ss(.44,.54,y))},body);cloth.add(grid(54,3,(u,v)=>pt(u*FULL,lerp(-.05,.07,v),.008),1),G,body)}
 /* 袖子：上臂有褶、寬大的反摺袖口 */
 for(const s of['L','R']){const sg=s==='L'?1:-1,ua0=J['ua'+s],ua=[ua0[0],ua0[1]-.030,ua0[2]-.014],la=J['la'+s],ha=J['ha'+s],u=V.nz(V.sub(la,ua)),f=V.nz(V.sub(ha,la)),along=(o,d)=>(x,y,z)=>V.dot(V.sub([x,y,z],o),d);
  const sh=along(ua,u),fo=along(la,f),L1=V.len(V.sub(la,ua)),L2=V.len(V.sub(ha,la));
  cloth.add(tube(V.add(ua,u,.002),V.add(la,u,-.010),[[0,.058],[.35,.060],[.8,.052],[1,.050]],18),(x,y,z)=>{const t=sh(x,y,z)/L1;return N(1.9-.9*ss(.35,1,t)+.8*Math.sin(t*15+x*40)*ss(.2,.6,t)+.4*ss(.25,-.05,t))},B['ub'+s]);
  cloth.add(ell([sg*.088/TW,.488,J.hip[2]],[.044/TW,.054,.066/TW],12),(x,y)=>N(1.6+8*(y-.488)),B.chest);
  cloth.add(tube(V.add(la,f,.006),V.add(la,f,L2-.062),[[0,.050],[.5,.054],[1,.060]],18),(x,y,z)=>{const t=fo(x,y,z)/L2;return N(1.45+.95*Math.sin(t*17+z*35)+.35*t)},B['la'+s]);
  cloth.add(cap(V.add(la,f,L2-.076),V.add(la,f,L2-.040),.066,.070,16),(x,y,z)=>BO(1.7+.9*Math.sin(fo(x,y,z)*90)),B['la'+s]);gear.add(cap(V.add(la,f,L2-.082),V.add(la,f,L2-.076),.068,.068,16),G,B['la'+s]);cloth.add(cap(V.add(la,f,L2-.034),V.add(la,f,L2-.026),.054,.054,14),hexs(W(1.7)),B['la'+s])}
 /* 手沿用共用的做法，袖子自己做所以 up、fore 都不給 */
 K.arms({up:NAVY[1],fore:NAVY[1],hand:null});
 /* 褲子蓬到膝下、綁帶長靴：靴子自己上深淺 */
 K.legs({thigh:'#33384a',tr:.070,boot:'#6e432a',cuffc:'#8a5836',shoe:'#5a3422',strap:'#2e1a14'});
 for(const s of['L','R']){const ul=J['ul'+s],ll=J['ll'+s],d=V.nz(V.sub(ll,ul)),Lg=V.len(V.sub(ll,ul));const c=(x,y,z)=>{const t=V.dot(V.sub([x,y,z],ul),d)/Lg;return D(1.5+.75*Math.sin(t*13+x*60)-.8*ss(.9,1.15,t))};cloth.add(tube(V.add(ul,d,-.01),V.add(ll,d,.0),[[0,.066],[.55,.072],[.85,.074],[1,.060]],18),c,B['ul'+s]);
  const ft=J['ft'+s],e=V.nz(V.sub(ft,ll));cloth.add(ell(V.add(ll,e,.010),[.066,.040,.066],14),c,B['ll'+s])}}
/* 女劍士：照年年給的設計圖（2027-01-01）。pal 是這套衣服的配色，glove 是手套用的布 */
VAR[24]=Object.assign({},VAR[3],{tw:.58,ts:.72,ll:.60,al:.66,hd:1.12,nl:-.045,full:{body:'body_f',wear:'wear_sword_f',glove:'cream',lk:{hs:'long',hc:'caramel',sk:'porcelain',ey:'amber'},
 pal:{coat:['#1b2540','#2a3a60','#3d5382','#7088b4'],cream:['#7d7079','#b3a4a6','#dcd1c9','#f6efe6'],boot:['#7a6c70','#ae9f9b','#d6cac0','#f2e9de'],ribbon:['#7f727b','#b8a9aa','#ded3cc','#f7f0e8'],gold:['#74501f','#b38a3e','#dcba6a','#f8e8b0'],leather:['#2a1b19','#49312b','#6a4a3f','#94705f'],lining:['#6e6270','#9a8d98','#c2b5b8','#e0d6d4'],gem:['#8a4812','#cc8a2a','#f2c462','#fff2c8']}},
 /* 頭是 Blender 做的（tools/blender/hero.py）；這裡只放五官的位置：nose 鼻影、mouth 嘴的仰角、mw 嘴放大幾倍 */
 head:{nose:[-28],mouth:-37.5,mw:.95},
 eye:{s:'iris',px:2,w:76,h:64,az:25,el:-16,c:'#d8982c',bw:1,bc:'rgba(138,84,56,.9)',bi:-1,bo:-3,r:0,mo:'gentle'},hc:'#d9a548',sk:'#fbd8ba',hs:24,tail:1,hair,wear,mb:241});
/* 男劍士：同一套動作，也照設計圖（2027-01-01）。肩膀寬、眉毛粗、眼睛細長。人物資料給 lk.g＝'m' 就會換成這個 */
VAR[241]=Object.assign({},VAR[24],{tw:.64,ts:.75,al:.67,hd:1.10,nl:-.066,mb:0,full:{body:'body_m',wear:'wear_sword_m',glove:'leather',lk:{hs:'short',hc:'umber',sk:'porcelain',ey:'slate'},pal:Object.assign({},VAR[24].full.pal,{pant:['#0c0e16','#141824','#1f2533','#3a4254'],leather:['#2c1a16','#4e3027','#744a3a','#a67a5e'],boot:['#331e18','#573629','#805340','#b08468'],steel:['#454e5c','#76818f','#aeb7c2','#eaf0f5'],accent:['#4a131c','#7c1e27','#a63036','#cf6058'],cream:['#7d7079','#b3a4a6','#dcd1c9','#f6efe6']})},head:{nose:[-28],mouth:-38,mw:.98},
 eye:{s:'iris',px:2,ml:1,w:72,h:55,az:25,el:-15.5,c:'#4f6f9e',bw:2.3,bc:'#3a2a27',bi:-6,bo:1,r:-.05,mo:'gentle'}});
/* 紅劍鞘斜插在腰後，跑的時候橫著往後伸 */
A.moves.sheath.HOL[24]={sc:'#a8322c',b:'hip',p:[-.145,.060,.060],d:[-.16,-.42,-.89],n:[1,0,-.16],r:{u:[.05,-.80,.60],f:[-.92,-.22,.30]}};
})();
