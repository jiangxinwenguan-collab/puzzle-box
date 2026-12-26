/* ===== 可愛版人物（二之二）：有專門工作的居民 =====
   一種工作一套行頭，換城鎮只換顏色、臉和頭髮，遠遠看衣服和手上的東西就知道他管什麼：
   強化＝皮圍裙大鐵鎚、打造＝護目鏡和剛打好的劍、料理＝廚師帽湯勺、珍品＝長外套和寶石匣、
   轉職＝旗子、委託＝告示板、買賣＝背貨架。
   人物編號 cv 30 起。加一個人：在 WHO 加一列。髮色放在 AV3_.chibi.folk.lk[cv]，畫的時候要一起傳。 */
(()=>{
const A=window.AV3_,{V,ss}=A,VAR=A.chibi.VAR,F=A.chibi.folk,{PO,H}=F,{dress,panel,cape,on,hand,disc,glasses,flower,beard,lock}=H;
/* 方塊：手上拿的東西。q 是手的座標 */
const slab=(K,q,b,x0,x1,y0,y1,z0,z1,c,pk)=>{const P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],p=[],f=[];for(const g of[[0,3,2,1],[5,6,7,4],[4,7,3,0],[1,2,6,5],[3,7,6,2],[4,0,1,5]]){const n=p.length/3;g.forEach(i=>p.push(...q(...P[i])));f.push(n,n+1,n+2,n,n+2,n+3)}(pk||K.cloth).add({p,f},c,b)};
/* ---------- 行頭 ---------- */
const top=(K,c,tr,o={})=>{const {lathe,fab,body,FULL,ringY,sd,B,pelvis}=K;lathe(-.02,.60,0,FULL,0,fab(c,40,[0,.5]),body,32,24,1);ringY(.560,.056,.013,sd(c,-.14),B.chest,1.1);pelvis(tr)};
/* 衣服下襬 */
const skirt=(K,y,k,c,hem)=>{const {lathe,fab,FULL,B,prof}=K,f=(a,v)=>(k+.006*Math.cos(a*6))*ss(.06,y,v);lathe(y,.07,0,FULL,.006,fab(c,40,[y,.05]),B.hip,48,12,1,f);if(hem)lathe(y-.010,y+.016,0,FULL,.010,hem,B.hip,48,3,1,f);return f};
const W={
 /* 打造：短皮裙、厚手套、剛出爐還發紅的劍 */
 make:c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,zc,prof}=K;top(K,c.a,c.t);const f=(a,y)=>.028*ss(.06,-.26,y);
  panel(K,-.27,.07,1.35,.016,fab(c.b,40,[-.2,.05]),B.hip,f);panel(K,-.282,-.262,1.36,.020,sd(c.b,-.3),B.hip,f,3);panel(K,.05,.36,.74,.018,fab(c.b,40,[.05,.4]),body);panel(K,.348,.368,.75,.022,sd(c.b,-.3),body,0,3);
  for(const s of[-1,1]){const P=[];for(let i=0;i<=14;i++){const t=i/14;P.push(on(K,s*(.60+t*2.1),.36+.21*Math.sin(Math.PI*Math.min(1,t*1.15)),.016))}cloth.add(K.loft(P,()=>[.016/TW,.006/TW],i=>V.nz([P[i][0],.3,P[i][2]-zc(.4)]),6),sd(c.b,-.3),body)}
  ringY(.062,.120,.014,sd(c.b,-.36),B.hip,1.6);gear.add(ell(on(K,0,.062,.034),[.028/TW,.028,.010/TW],8),GO,B.hip);
  /* 腰側一排工具 */for(const [a,h,q] of[[.95,.070,'#9aa2ae'],[1.12,.050,'#c9a050'],[1.30,.080,'#b8c0cc']]){const p=on(K,a,.03,.040);cloth.add(ell([p[0],p[1]-.05,p[2]],[.020/TW,.044,.018/TW],8),sd(c.b,-.2),B.hip);gear.add(cap(p,[p[0],p[1]+h,p[2]],.009/TW,.012/TW,8),q,B.hip)}
  arms({up:c.a,fore:null,band:sd(c.b,-.2),hand:'#8a5a38',trim:GO});legs({thigh:c.t,tr:.070,boot:c.s,cuffc:sd(c.s,.22),shoe:c.s,strap:sd(c.s,-.3)});
  const h=hand(K,'L'),R=(a,b,r0,r1,q,p=cloth)=>p.add(cap(h.q(...a),h.q(...b),r0,r1,10),q,h.b);R([0,-.10,0],[0,.045,0],.013,.013,'#5a3a2a');gear.add(ell(h.q(0,-.115,0),[.020,.018,.020],8),GO,h.b);R([-.062,.055,0],[.062,.055,0],.012,.012,GO,gear);
  slab(K,h.q,h.b,-.023,.023,.06,.24,-.006,.006,'#c8d2de',gear);slab(K,h.q,h.b,-.023,.023,.24,.36,-.006,.006,'#ffb070',gear);slab(K,h.q,h.b,-.023,.023,.36,.44,-.006,.006,'#ff8a3c',gear);R([0,.44,0],[0,.475,0],.018,.004,'#ff7a30',gear)},
 /* 料理：雙排扣白上衣、紅領巾、長圍裙、大湯勺 */
 cook:c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,scarf}=K;top(K,c.a,c.t);const f=skirt(K,-.22,.030,c.a,sd(c.a,-.10));
  for(const s of[-1,1])for(const y of[.18,.27,.36,.45])cloth.add(ell(on(K,s*.34,y,.006),[.011/TW,.011,.006/TW],7),c.b,body);
  panel(K,-.40,.07,.95,.014,fab(c.p,40,[-.4,.05]),B.hip,(a,y)=>f(a,Math.max(y,-.22))+.02*ss(-.2,-.4,y));panel(K,-.405,-.380,.96,.018,c.b,B.hip,(a,y)=>.030+.02*ss(-.2,-.4,y),3);
  ringY(.070,.116,.015,c.b,B.hip,1.5);{const p=on(K,Math.PI,.066,.030);for(const s of[-1,1]){cloth.add(ell([p[0]+s*.046/TW,p[1]+.004,p[2]-.012/TW],[.046/TW,.026,.014/TW],8),c.b,B.hip);cloth.add(cap([p[0]+s*.012/TW,p[1],p[2]-.01/TW],[p[0]+s*.034/TW,p[1]-.15,p[2]-.035/TW],.014/TW,.018/TW,6),c.b,B.hip)}}
  /* 圍裙口袋裡的蔥 */{K.lathe(-.19,-.06,.18,.56,.022,sd(c.p,-.08),B.hip,8,6,0,f);const p=on(K,.36,-.06,.040);for(const [d,l] of[[-.012,.09],[0,.115],[.012,.085]]){cloth.add(cap([p[0]+d,p[1]-.02,p[2]],[p[0]+d,p[1]+.02,p[2]],.008/TW,.008/TW,6),'#f4f8ec',B.hip);cloth.add(cap([p[0]+d,p[1]+.02,p[2]],[p[0]+d*2.6,p[1]+l,p[2]+.004],.008/TW,.006/TW,6),'#6fb04e',B.hip)}}
  scarf(c.b,sd(c.b,-.2),.12);arms({up:c.a,fore:c.a,cuff:c.b,trim:c.a});legs({thigh:c.t,tr:.062,shoe:c.s});
  const h=hand(K,'L'),R=(a,b,r0,r1,q,p=gear)=>p.add(cap(h.q(...a),h.q(...b),r0,r1,10),q,h.b);R([0,-.09,0],[0,.10,0],.012,.012,'#a8703c',cloth);R([0,.10,0],[0,.29,0],.008,.008,'#c4ccd6');gear.add(ell(h.q(0,.335,.030),[.056,.046,.056],14),'#c4ccd6',h.b);cloth.add(ell(h.q(0,.350,.046),[.046,.034,.046],12),'#f0a850',h.b)},
 /* 珍品：長外套、領巾別寶石、托著一只寶石匣 */
 rare:c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,zc,prof,FULL}=K;top(K,c.p,c.t);
  const f=(a,y)=>(.060+.010*Math.cos(a*6))*ss(.06,-.40,y);lathe(-.40,.075,.40,FULL-.40,.014,fab(c.a,40,[-.4,.05]),B.hip,44,18,0,f);lathe(-.412,-.386,.40,FULL-.40,.018,GO,B.hip,44,3,0,f);for(const s of[-1,1]){K.lathe(-.40,.075,s*.42-.035,s*.42+.035,.019,GO,B.hip,4,14,0,f);K.lathe(.06,.54,s*.40-.03,s*.40+.03,.015,GO,body,4,16)}
  lathe(.06,.585,.40,FULL-.40,.010,fab(c.a,40,[.05,.5]),body,40,20);for(const y of[.16,.24,.32])cloth.add(ell(on(K,0,y,.006),[.010/TW,.010,.006/TW],7),GO,body);
  /* 立領和大翻領 */for(const s of[-1,1])cloth.add(ell(on(K,s*.62,.46,.020),[.034/TW,.085,.014/TW],8),c.b,body);ringY(.575,.066,.022,c.b,B.chest,1.4);
  ringY(.066,.112,.013,c.b,B.hip,1.5);{const p=on(K,0,.500,.030);cloth.add(ell([p[0],p[1]-.045,p[2]],[.036/TW,.062,.014/TW],8),'#fdf6ea',body);cloth.add(ell([p[0],p[1],p[2]],[.044/TW,.024,.018/TW],8),'#fdf6ea',body);gear.add(ell([p[0],p[1],p[2]+.018/TW],[.016/TW,.018,.010/TW],8),c.g,body)}
  arms({up:c.a,fore:c.a,cuff:c.b,trim:GO,hand:'#fbf6ec'});legs({thigh:c.t,tr:.056,boot:c.s,cuffc:GO,shoe:c.s});
  /* 寶石匣：打開的蓋子、絨布、三顆寶石 */const h=hand(K,'L'),q=(x,y,z)=>h.q(x-.03,y+.045,z+.02);slab(K,q,h.b,-.10,.10,-.03,.035,-.065,.065,'#7a4a34');slab(K,q,h.b,-.105,.105,.028,.042,-.070,.070,GO);slab(K,q,h.b,-.088,.088,.036,.048,-.055,.055,c.b);slab(K,q,h.b,-.10,.10,.04,.17,-.080,-.066,'#7a4a34');slab(K,q,h.b,-.085,.085,.052,.158,-.066,-.060,c.b);
  for(const [x,g,r] of[[-.054,'#6fd0ff',.024],[0,c.g,.032],[.054,'#ff9ac0',.024]])gear.add(K.loft([[0,-r],[0,-r*.2],[0,r*.55],[0,r]].map(([,y])=>q(x,.062+r*.9+y,0)),t=>{const w=r*[.10,.95,.75,.35][Math.round(t*3)];return[w,w]},()=>[0,0,1],6),g,h.b)},
 /* 轉職：右襟短打、寬腰帶、手拿旗子 */
 job:c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,zc,prof,flow}=K;top(K,c.a,c.t);skirt(K,-.20,.040,c.a,c.b);
  /* 交疊的領子 */for(const [s,o] of[[1,.010],[-1,.016]]){const P=[];for(let i=0;i<=12;i++){const t=i/12;P.push(on(K,s*K.lerp(-.62,.95,t),K.lerp(.08,.56,t),o))}cloth.add(K.loft(P,()=>[.020/TW,.006/TW],i=>V.nz([P[i][0],0,P[i][2]-zc(.3)]),6),c.b,body)}
  ringY(.075,.106,.030,c.g,B.hip,1.9);ringY(.075,.118,.022,sd(c.g,-.18),B.hip,.35);{const p=on(K,.55,.055,.040);cloth.add(ell(p,[.030/TW,.030,.020/TW],8),sd(c.g,-.14),B.hip);for(const s of[0,1])flow.add(K.loft([p,[p[0]+.012,p[1]-.11,p[2]+.016],[p[0]+.030+s*.03,p[1]-.24+s*.05,p[2]+.014]],t=>[(.018+.012*t)/TW,.006/TW],()=>[0,0,1],8),s?c.g:sd(c.g,-.12),B.hip)}
  /* 背後斜插三支卷軸 */for(const [x,y,q] of[[-.05,.02,'#f2e4c0'],[.02,.06,'#e8d4a8'],[.08,.0,'#f2e4c0']]){const b=[x/TW,.12+y,zc(.2)-.135/TW],e=[(x+.10)/TW,.44+y,zc(.4)-.150/TW];cloth.add(cap(b,e,.026/TW,.026/TW,10),q,B.chest);cloth.add(cap(V.mix(b,e,.42),V.mix(b,e,.58),.029/TW,.029/TW,10),c.b,B.chest)}
  arms({up:c.a,fore:c.a,cuff:c.b,band:c.b,trim:c.g});legs({thigh:c.t,tr:.076,wrap:c.w||'#f2ead8',shoe:c.s});
  const h=hand(K,'L'),R=(a,b,r0,r1,q,p=cloth)=>p.add(cap(h.q(...a),h.q(...b),r0,r1,10),q,h.b);R([0,-.46,0],[0,.60,0],.012,.012,'#8a5c3a');gear.add(ell(h.q(0,.625,0),[.020,.030,.020],10),GO,h.b);R([-.02,.565,0],[.235,.565,0],.008,.008,'#8a5c3a');
  slab(K,h.q,h.b,.018,.222,.20,.555,-.005,.005,c.b);slab(K,h.q,h.b,.034,.206,.225,.535,-.008,.008,c.f||'#fbf3df');
  /* 旗上的四角星 */for(const [z0,z1] of[[.008,.012],[-.012,-.008]])for(let i=0;i<8;i++){const P=k=>{const a=k*Math.PI/4,r=k%2?.026:.088;return[.120+Math.sin(a)*r*.80,.385+Math.cos(a)*r]},p=P(i),q=P(i+1),z=z0>0?z1:z0;cloth.add({p:[...h.q(.120,.385,z*1.3),...h.q(p[0],p[1],z),...h.q(q[0],q[1],z)],f:z0>0?[0,2,1]:[0,1,2]},i%2?c.g:sd(c.g,.16),h.b)}},
 /* 委託：長背心、斜背信差包、抱著告示板 */
 quest:c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,zc,prof,FULL}=K;top(K,'#fbf3e2',c.t);const f=(a,y)=>.045*ss(.06,-.30,y);
  lathe(-.30,.075,.22,FULL-.22,.012,fab(c.a,40,[-.3,.05]),B.hip,44,14,0,f);lathe(-.310,-.288,.22,FULL-.22,.016,c.b,B.hip,44,3,0,f);lathe(.06,.57,.20,FULL-.20,.010,fab(c.a,40,[.05,.5]),body,40,20);for(const s of[-1,1])K.lathe(.06,.55,s*.21-.022,s*.21+.022,.014,c.b,body,4,16);ringY(.066,.110,.012,sd(c.a,-.3),B.hip,1.5);gear.add(ell(on(K,0,.066,.024),[.022/TW,.022,.010/TW],8),GO,B.hip);
  /* 斜背帶和插滿紙卷的包 */{const P=[];for(let i=0;i<=26;i++){const a=i/26*FULL,y=.32+.22*Math.sin(a);P.push(on(K,a,y,.022))}cloth.add(K.loft(P,()=>[.016/TW,.006/TW],i=>V.nz([P[i][0],0,P[i][2]-zc(.3)]),6),'#8a5a38',body);const p=on(K,-1.45,-.02,.070);cloth.add(ell(p,[.044/TW,.080,.074/TW],12),'#a87044',B.hip);cloth.add(ell([p[0]-.012/TW,p[1]+.035,p[2]],[.042/TW,.046,.077/TW],10),'#8a5a38',B.hip);for(const [z,l] of[[-.034,.10],[0,.13],[.034,.11]])cloth.add(cap([p[0]+.010/TW,p[1]+.04,p[2]+z/TW],[p[0]+.004/TW,p[1]+l,p[2]+z*1.3/TW],.015/TW,.015/TW,8),'#fbf3df',B.hip)}
  {const p=on(K,0,.535,.020);for(const s of[-1,1])cloth.add(ell([p[0]+s*.026/TW,p[1],p[2]],[.026/TW,.018,.012/TW],8),c.b,body)}
  arms({up:'#fbf3e2',fore:'#fbf3e2',cuff:c.a,trim:c.b});legs({thigh:c.t,tr:.060,boot:c.s,cuffc:sd(c.s,.25),shoe:c.s});
  /* 告示板：三張紙、圖釘 */const h=hand(K,'L'),q=(x,y,z)=>h.q(-.085+x,y+.055+z*.18,.035+z-y*.18);slab(K,q,h.b,-.125,.125,-.115,.155,-.010,.010,'#8a5c3a');slab(K,q,h.b,-.108,.108,-.098,.138,.009,.013,'#c89a64');for(const [x,y,w,k,z] of[[-.052,.060,.042,.060,'#fffaf0'],[.050,.070,.040,.050,'#ffe9b0'],[.006,-.048,.060,.040,'#fffaf0']]){slab(K,q,h.b,x-w,x+w,y-k,y+k,.013,.016,z);for(let i=0;i<3;i++)slab(K,q,h.b,x-w*.7,x+w*(.7-i*.25),y+k*.35-i*.024-.003,y+k*.35-i*.024+.003,.016,.0175,'#9a8468');gear.add(ell(q(x,y+k*.82,.018),[.009,.009,.007],8),i_(c.b),h.b)}},
 /* 買賣：背後高高的貨架，掛著布幌和葫蘆 */
 trade:c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,zc,prof,FULL,scarf}=K;top(K,c.a,c.t);skirt(K,-.24,.036,c.a,c.b);lathe(.06,.56,.34,FULL-.34,.010,fab(c.v,40,[.05,.5]),body,40,18);for(const s of[-1,1])K.lathe(.06,.54,s*.36-.026,s*.36+.026,.014,c.b,body,4,14);
  ringY(.066,.112,.016,c.b,B.hip,1.6);{const p=on(K,.7,-.02,.046);cloth.add(ell(p,[.044/TW,.052,.036/TW],12),'#d8a850',B.hip);cloth.add(ell([p[0],p[1]+.048,p[2]],[.022/TW,.014,.020/TW],8),c.b,B.hip)}
  /* 肩帶 */for(const s of[-1,1])cloth.add(cap(on(K,s*.62,.10,.024),on(K,s*.55,.50,.026),.012/TW,.012/TW,8),'#7a5236',body);
  /* 架子 */const z0=zc(.3)-.150/TW,z1=z0-.150/TW,X=.135/TW;for(const s of[-1,1])for(const z of[z0,z1])cloth.add(cap([s*X,-.02,z],[s*X,.86,z],.0095/TW,.0095/TW,8),'#8a5c3a',B.chest);for(const y of[.02,.30,.58,.84])cloth.add({p:[-X,y,z0,X,y,z0,X,y,z1,-X,y,z1,-X,y+.014,z0,X,y+.014,z0,X,y+.014,z1,-X,y+.014,z1],f:[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,2,3,7,2,7,6,1,2,6,1,6,5,3,0,4,3,4,7]},'#a8744a',B.chest);
  const zm=(z0+z1)/2;[[-.06,.11,.050,.085,c.b],[.06,.10,.048,.075,'#e8d4a8'],[-.055,.39,.052,.078,'#8ac0b0'],[.060,.38,.044,.070,'#f0a868'],[0,.67,.092,.075,c.g]].forEach(([x,y,w,k,q])=>{cloth.add(ell([x/TW,y,zm],[w/TW,k,.058/TW],10),q,B.chest);cloth.add(ell([x/TW,y+k*.95,zm],[w*.45/TW,.012,.028/TW],8),sd(q,-.25),B.chest)});
  /* 屋頂布棚和小旗 */for(const k of[1,-1])cloth.add(K.grid(12,8,(u,v)=>{const x=k*(u*2-1)*.185/TW,z=z0+.045/TW+(z1-z0-.09/TW)*v;return[x,.90+.075*Math.sin(Math.PI*v)-.012*Math.cos(u*Math.PI*6)+k*.003,z]}),k>0?c.b:sd(c.b,-.2),B.chest);
  scarf(c.g,sd(c.g,-.2),.10);arms({up:c.a,fore:c.a,cuff:c.b,band:'#7a5236',trim:c.b});legs({thigh:c.t,tr:.070,wrap:'#efe4d0',shoe:c.s});
  /* 手上一串銅錢 */const h=hand(K,'L');for(let i=0;i<5;i++)gear.add(ell(h.q(0,-.05-i*.026,.03),[.026,.011,.026],10),i%2?'#e8c060':'#d8a848',h.b);cloth.add(cap(h.q(0,.0,.02),h.q(0,-.18,.03),.004,.004,6),'#c23b34',h.b)}};
/* 特色島嶼 */
/* 船夫：短褂、紮起的褲腳、比人高的船槳 */
W.boat=c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,FULL,scarf}=K;top(K,c.p,c.t);const f=skirt(K,-.16,.030,c.a,c.b);lathe(.06,.57,.26,FULL-.26,.012,fab(c.a,40,[.05,.5]),body,40,18);for(const s of[-1,1])K.lathe(.06,.55,s*.27-.03,s*.27+.03,.016,c.b,body,4,14);ringY(.066,.116,.018,c.b,B.hip,1.6);
  /* 腰間一捆繩子 */{const p=on(K,1.0,.0,.050);for(let i=0;i<3;i++)cloth.add(ell([p[0]+i*.006,p[1]-i*.018,p[2]],[.040/TW,.048,.018/TW],10),i%2?'#c8a468':'#e0c088',B.hip);cloth.add(ell([p[0],p[1]-.018,p[2]+.006],[.016/TW,.022,.020/TW],8),'#8a6a3c',B.hip)}
  scarf(c.b,sd(c.b,-.2),.12);arms({up:c.p,fore:null,band:c.b,trim:c.b});legs({thigh:c.t,tr:.074,wrap:'#efe4d0',shoe:c.s});const h=hand(K,'L'),R=(a,b,r0,r1,q)=>cloth.add(cap(h.q(...a),h.q(...b),r0,r1,10),q,h.b);R([0,-.50,0],[0,.50,0],.014,.014,'#a8764a');slab(K,h.q,h.b,-.050,.050,.48,.78,-.009,.009,'#c8965c');slab(K,h.q,h.b,-.052,.052,.66,.72,-.011,.011,c.b);R([-.05,-.50,0],[.05,-.50,0],.013,.013,'#8a5c3a')};
/* 鑲嵌：綠圍裙、放大鏡片、鑷子夾著一顆發亮的石頭 */
W.inlay=c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW}=K;top(K,c.a,c.t);const f=skirt(K,-.20,.032,c.a,c.b);panel(K,-.34,.07,.80,.016,fab(c.p,40,[-.3,.05]),B.hip,(a,y)=>f(a,Math.max(y,-.20)));panel(K,.05,.40,.52,.018,fab(c.p,40,[.05,.4]),body);panel(K,-.35,-.325,.81,.020,c.b,B.hip,(a,y)=>.032,3);ringY(.066,.112,.016,c.b,B.hip,1.5);
  /* 胸前一排小寶石 */[c.g,'#ffd070','#8ae0c0'].forEach((q,i)=>gear.add(ell(on(K,(i-1)*.20,.31,.026),[.020/TW,.022,.012/TW],10),q,body));arms({up:c.a,fore:c.a,cuff:c.b,trim:GO,hand:'#6a5a70'});legs({thigh:c.t,tr:.060,shoe:c.s});
  const h=hand(K,'L'),R=(a,b,r0,r1,q)=>gear.add(cap(h.q(...a),h.q(...b),r0,r1,8),q,h.b);for(const s of[-1,1])R([s*.004,-.05,0],[s*.030,.10,.01],.006,.006,'#c8d0da'),R([s*.030,.10,.01],[s*.036,.17,.01],.006,.004,'#c8d0da');gear.add(K.loft([[0,.12],[0,.17],[0,.24],[0,.29]].map(([x,y])=>h.q(x,y,.01)),t=>{const w=.048*[.10,.95,.80,.06][Math.round(t*3)];return[w,w]},()=>[0,0,1],6),c.g,h.b)};
/* 守燈的人：長袍、短披肩、手提一盞大燈籠 */
W.wish=c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,FULL}=K;top(K,c.a,c.t);skirt(K,-.42,.052,c.a,c.b);ringY(.066,.112,.014,c.b,B.hip,1.5);lathe(.36,.585,0,FULL,.030,fab(c.b,40,[.36,.2]),body,44,10,1);ringY(.362,.022,.040,GO,B.chest,1.1);for(const s of[-1,1])gear.add(ell(on(K,s*.16,.52,.044),[.018/TW,.018,.010/TW],8),GO,body);
  arms({up:c.a,fore:c.a,cuff:c.b,trim:GO});legs({thigh:c.t,tr:.056,shoe:c.s});const h=hand(K,'L'),q=(x,y,z)=>h.q(x,y-.16,z);cloth.add(cap(h.q(0,.05,-.10),h.q(0,.02,.10),.010,.010,'#7a5236'),'#7a5236',h.b);gear.add(cap(h.q(0,0,.04),q(0,.03,.04),.004,.004,6),GO,h.b);cloth.add(ell(q(0,-.06,.04),[.080,.094,.080],16),'#ffcf6a',h.b);for(const y of[.028,-.148])gear.add(ell(q(0,y,.04),[.044,.014,.044],12),'#8a5a34',h.b);gear.add(cap(q(0,-.155,.04),q(0,-.235,.04),.006,.010,6),'#d8604a',h.b)};
/* ---------- 蒼原汗國：右衽長袍、寬腰帶、翹頭靴，只換手上的東西 ---------- */
const deel=item=>c=>K=>{const {cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,fab,body,TW,lathe,zc,FULL}=K;top(K,c.a,c.t);skirt(K,-.34,.050,c.a,c.b);
 /* 斜襟：從左胸繞到右腰，三顆布釦 */{const P=[];for(let i=0;i<=14;i++){const t=i/14;P.push(on(K,K.lerp(.10,-1.25,t),K.lerp(.55,.30,Math.pow(t,1.6)),.014))}cloth.add(K.loft(P,()=>[.020/TW,.006/TW],i=>V.nz([P[i][0],.2,P[i][2]-zc(.4)]),6),c.b,body);for(const t of[.35,.7,1]){const p=on(K,K.lerp(.10,-1.25,t),K.lerp(.55,.30,Math.pow(t,1.6)),.024);cloth.add(ell(p,[.016/TW,.014,.010/TW],8),c.g,body)}}
 ringY(.572,.060,.020,c.b,B.chest,1.4);ringY(.080,.124,.020,c.g,B.hip,1.8);ringY(.080,.128,.008,sd(c.g,-.25),B.hip,.4);{const p=on(K,-.8,.05,.040);for(const s of[0,1])cloth.add(cap(p,[p[0]-.02-s*.03,p[1]-.20+s*.04,p[2]+.012],.018/TW,.026/TW,8),s?c.g:sd(c.g,-.14),B.hip)}
 /* 腰刀和火石袋 */{const p=on(K,1.25,.03,.050);cloth.add(cap([p[0],p[1]+.05,p[2]],[p[0]+.02,p[1]-.16,p[2]-.02],.018/TW,.012/TW,8),'#6a4630',B.hip);gear.add(ell([p[0],p[1]+.07,p[2]],[.018/TW,.026,.016/TW],8),GO,B.hip)}
 if(c.f){/* 毛邊 */for(let i=0;i<30;i++){const a=i/30*FULL,p=on(K,a,.585,.046);cloth.add(ell(p,[.040/TW,.034,.030/TW],7),i%2?c.f:sd(c.f,-.07),B.chest)}}
 arms({up:c.a,fore:c.a,cuff:c.b,trim:c.g});legs({thigh:c.t,tr:.074,boot:c.s,cuffc:c.b,shoe:c.s});
 const h=hand(K,'L'),R=(a,b,r0,r1,q,p=cloth)=>p.add(cap(h.q(...a),h.q(...b),r0,r1,10),q,h.b),E=(a,r,q,p=cloth)=>p.add(ell(h.q(...a),r,12),q,h.b);item(K,c,h,R,E)};
W.arch=deel((K,c,h,R)=>{let p=null;for(let i=0;i<=14;i++){const u=i/7-1,q=[0,u*.44,.15*Math.cos(u*1.5)+(Math.abs(u)>.8?(Math.abs(u)-.8)*.5:0)-.12];if(p)R(p,q,.014,.014,Math.abs(u)<.2?'#c2493a':'#8a5a34');p=q}R([0,-.44,-.04],[0,.44,-.04],.004,.004,'#f8f4e4');
 /* 背後的箭袋 */const {TW,B,ell,cap,gear,cloth,zc}=K,b=[-.10/TW,.12,zc(.2)-.12/TW],e=[.08/TW,.50,zc(.4)-.13/TW];cloth.add(cap(b,e,.046/TW,.054/TW,12),'#7a4a30',B.chest);for(const [x,z] of[[-.02,0],[.02,.02],[0,-.02]])cloth.add(cap([e[0]+x/TW,e[1],e[2]+z/TW],[e[0]+(x+.03)/TW,e[1]+.14,e[2]+z/TW],.006/TW,.016/TW,6),'#f4ecd8',B.chest)});
/* 套馬桿：長桿頭上一圈繩 */W.horse=deel((K,c,h,R)=>{R([0,-.40,0],[0,.62,0],.012,.009,'#a8784a');let p=null;for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,q=[Math.sin(a)*.10,.73-Math.cos(a)*.11,0];if(p)R(p,q,.008,.008,'#e8d8b0');p=q}});
/* 賽馬旗 */W.race=deel((K,c,h,R,E)=>{R([0,-.42,0],[0,.66,0],.011,.011,'#8a5c3a');E([0,.68,0],[.018,.030,.018],K.GO,K.gear);for(let i=0;i<4;i++)for(let j=0;j<3;j++)slab(K,h.q,h.b,.014+i*.055,.069+i*.055,.44+j*.065-i*.012,.505+j*.065-i*.012,-.005,.005,(i+j)%2?'#fdf6ea':c.g)});
/* 十字鎬和頭燈 */W.mine=deel((K,c,h,R)=>{R([0,-.34,0],[0,.34,0],.014,.014,'#8a5c3a');for(const s of[-1,1]){R([0,.33,0],[s*.10,.32,0],.022,.018,'#8a94a4',K.gear);R([s*.10,.32,0],[s*.19,.27,0],.018,.004,'#b0bac8',K.gear)}});
/* 釣竿、一條魚 */W.fish=deel((K,c,h,R,E)=>{R([0,-.16,0],[0,.10,.02],.013,.012,'#5a3a2a');R([0,.10,.02],[.06,.74,.12],.009,.004,'#c89a5a');R([.06,.74,.12],[.06,.30,.16],.002,.002,'#f4f4f4');E([.06,.25,.16],[.028,.062,.020],'#a8d0e8');R([.06,.19,.16],[.06,.14,.16],.006,.026,'#7fb0d0')});
/* 一捲收起來的飛翼 */W.glide=deel((K,c,h,R)=>{const {TW,B,cap,cloth,zc}=K,b=[-.16/TW,-.06,zc(.2)-.13/TW],e=[.16/TW,.80,zc(.4)-.15/TW];cloth.add(cap(b,e,.050/TW,.030/TW,12),'#c23a34',B.chest);for(const u of[.25,.55,.8])cloth.add(cap(V.mix(b,e,u-.03),V.mix(b,e,u+.03),.054/TW,.052/TW,12),'#f4e8c8',B.chest);R([0,-.05,0],[0,.06,0],.010,.010,'#5a3a2a');R([0,.06,0],[0,.24,0],.004,.004,'#e8d8b0');slab(K,h.q,h.b,-.05,.05,.24,.34,-.004,.004,'#2f6fb0')});
/* 一捲花毯和毛線球 */W.weave=deel((K,c,h,R,E)=>{R([-.15,.05,.03],[.15,.05,.03],.062,.062,c.g);for(const x of[-.10,0,.10])R([x-.012,.05,.03],[x+.012,.05,.03],.065,.065,x?'#fdf0d8':'#3f78b8');E([.04,.145,.03],[.040,.040,.040],'#ff9ab0');E([-.045,.14,.03],[.034,.034,.034],'#8ad0c0')});
const i_=c=>c;
/* 每種行頭的站姿 */
const POSE={make:{pit:0,L:{u:[.52,-.80,.24],f:[.10,.10,.98],c:1},R:{u:[.66,-.72,-.12],f:[-.46,-.50,.52],c:.9}},cook:{pit:0,L:{u:[.50,-.80,.22],f:[.16,.36,.90],c:1},R:{u:[.70,-.66,-.20],f:[-.54,-.56,.46],c:.8}},
 rare:{pit:2,L:{u:[.36,-.88,.30],f:[-.16,.04,.98],c:.9},R:{u:[.42,-.86,.26],f:[-.50,.10,.86],c:.2}},job:{pit:-2,L:{u:[.56,-.78,.22],f:[.22,-.02,.96],c:1},R:{u:[.72,-.66,-.18],f:[-.56,-.52,.44],c:.9}},
 quest:{pit:1,L:{u:[.38,-.88,.26],f:[-.30,.06,.95],c:.9},R:{u:[.38,-.88,.24],f:[-.48,.30,.82],c:.4}},trade:{pit:3,L:{u:[.44,-.86,.22],f:[.12,.02,.98],c:1},R:{u:[.36,-.92,.06],f:[.10,-.90,.36],c:.5}},forge:PO[11]};POSE.boat=POSE.horse=POSE.race=POSE.mine=POSE.fish=POSE.arch=POSE.job;POSE.glide=POSE.trade;POSE.weave=POSE.quest;POSE.inlay=POSE.quest;POSE.wish={pit:1,L:{u:[.44,-.84,.32],f:[.10,-.06,.99],c:1},R:{u:[.34,-.92,.16],f:[-.40,-.10,.90],c:.4}};
/* ---------- 髮型：帽子另外加 ---------- */
const HR={
 /* 旁分短髮 */part(K){const {shell,tuft,qa}=K;shell(az=>54+46*ss(20,80,qa(az))+30*ss(100,150,qa(az)),1.07);for(let a=84;a<=276;a+=17)tuft(a,30,a+3,-46,.050,.03,1.06,.45);[[-50,10],[-34,18],[-16,24],[4,28]].forEach(([a,e],i)=>tuft(30-i*3,72,a,e,.046,.03,1.075+i*.006,.38));for(const [a,e] of[[36,20],[52,6]])tuft(36,72,a,e,.042,.02,1.075,.38);for(const s of[-1,1])tuft(s*62,30,s*72,-26,.028,.03,1.07)},
 /* 刺刺的短髮 */spike(K){const {shell,tuft,qa}=K;shell(az=>48+48*ss(20,80,qa(az))+30*ss(100,150,qa(az)),1.07);for(let a=80;a<=280;a+=18)tuft(a,10,a+4,-36,.048,.08,1.06,.5);for(let i=0;i<12;i++){const a=i/12*360;tuft(a,34,a+10,72+8*(i%2),.050,.075,1.07,.55)}for(let i=0;i<5;i++)tuft(i*72,66,i*72+30,86,.046,.11,1.08,.55);for(const a of[-30,-12,8,28])tuft(a*.5,70,a,24,.040,.09,1.09,.42)},
 /* 齊耳短髮 */bob(K){const {shell,tuft,qa}=K;shell(az=>62+46*ss(20,70,qa(az))+20*ss(100,150,qa(az)),1.07);for(let a=62;a<=298;a+=15)tuft(a,40,a+(a<180?-6:6),-58,.052,-.01,1.075,.5);[-44,-30,-16,-2,12,26,40].forEach((a,i)=>tuft(a*.6,74,a,4+2*(i%2),.042,0,1.078+(i%2)*.007,.4))},
 /* 兩條麻花辮 */braid(K){const {shell,tuft,qa,hair,sph,ell,B,HC,HC2,sd}=K;shell(az=>56+48*ss(20,78,qa(az))+32*ss(100,150,qa(az)),1.07);for(let a=88;a<=272;a+=16)tuft(a,50,a<180?a-24:a+24,-40,.050,0,1.065,.42);for(const s of[-1,1])[[14,20],[30,14],[46,4]].forEach(([a,e],i)=>tuft(s*4,76,s*a,e,.042,.01,1.076+(2-i)*.006,.36));
  for(const s of[-1,1]){const o=sph(s*104,-34,1.10);for(let i=0;i<7;i++)hair.add(ell([o[0]+s*(.012+.010*Math.sin(i)),o[1]-.030-i*.042,o[2]+.030+i*.006],[.030-.0016*i,.028,.028-.0016*i],8),i%2?HC:HC2,B.head);hair.add(ell([o[0]+s*.014,o[1]-.325,o[2]+.074],[.021,.012,.021],8),K.rib||'#e06a5a',B.head);hair.add(ell([o[0]+s*.014,o[1]-.352,o[2]+.076],[.017,.030,.017],8),HC,B.head)}},
 /* 低馬尾 */tail(K){const {shell,tuft,qa,sph,pony,B,HC,HC2,HC3,hair,ell}=K;shell(az=>54+48*ss(20,80,qa(az))+34*ss(100,150,qa(az)),1.07);for(let a=80;a<=280;a+=16)tuft(a,46,180+(a-180)*.4,-30,.050,0,1.065,.42);[[-46,6],[-30,18],[-12,26]].forEach(([a,e],i)=>tuft(16-i*3,74,a,e,.044,.02,1.076+i*.006,.36));[[30,20],[48,4]].forEach(([a,e])=>tuft(20,74,a,e,.044,.02,1.076,.36));const o=sph(180,-26,1.14);hair.add(ell(o,[.030,.024,.024],8),K.rib||'#4f8fb0',B.head);for(const [x,l,c] of[[0,.40,HC],[-.03,.34,HC2],[.03,.35,HC3]])lock(K,[o,[o[0]+x,o[1]-l*.35,o[2]-.050],[o[0]+x*1.3,o[1]-l*.72,o[2]-.045],[o[0]+x*.5,o[1]-l,o[2]-.010]],.040,.7,c,pony,B.head)},
 /* 兩個包包頭 */buns(K){const {shell,tuft,qa,sph,hair,ell,HC,HC2,B}=K;shell(az=>62+44*ss(20,75,qa(az))+26*ss(100,150,qa(az)),1.07);for(let a=84;a<=276;a+=16)tuft(a,-38,a<180?150:210,46,.050,0,1.062,.42);[-40,-26,-12,2,16,30,44].forEach((a,i)=>tuft(a*.6,72,a,6+2*(i%2),.040,0,1.076+(i%2)*.007,.4));for(const s of[-1,1]){tuft(s*60,40,s*72,-40,.024,.03,1.07);const o=sph(s*128,46,1.30);hair.add(ell(o,[.062,.058,.060],14),HC,B.head);hair.add(ell([o[0],o[1]-.014,o[2]],[.064,.014,.062],10),K.rib||'#e06a5a',B.head)}},
 /* 光頭頂一個小髻，老人家 */old(K){const {tuft,sph,hair,ell,HC,B}=K;for(let a=66;a<=294;a+=15)tuft(a,12,a+3,-44,.042,.05,1.045,.5);const o=sph(180,70,1.12);for(let a=0;a<360;a+=40)tuft(a,50,a+20,82,.030,0,1.03,.4);hair.add(ell(o,[.036,.040,.036],10),HC,B.head)}};
const HAT={
 /* 廚師帽 */cook(K){const {cloth,grid,sph,ell,lerp,B,sd,C}=K,w='#fffdf6';cloth.add(grid(48,5,(u,v)=>sph(u*360,lerp(26,46,v),1.17+.012*Math.sin(v*Math.PI)),1),w,B.head);const o=sph(0,90,1.0);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;cloth.add(ell([o[0]+Math.sin(a)*.074,o[1]+.062,o[2]-.012+Math.cos(a)*.074],[.066,.060,.066],12),i%2?w:sd(w,-.04),B.head)}cloth.add(ell([o[0],o[1]+.092,o[2]-.012],[.080,.050,.080],12),w,B.head)},
 /* 護目鏡推到額頭上 */gog(K){const {cloth,gear,grid,sph,ell,lerp,B,GO}=K;cloth.add(grid(48,4,(u,v)=>sph(u*360,lerp(26,37,v),1.17),1),'#5a3a2c',B.head);for(const s of[-1,1]){const o=sph(s*17,32,1.21);gear.add(ell(o,[.040,.036,.020],12),GO,B.head);gear.add(ell([o[0]+s*.002,o[1]+.002,o[2]+.010],[.030,.027,.018],12),'#7fc8e8',B.head)}},
 /* 信差帽 */cap(K){const {cloth,gear,grid,sph,ell,lerp,B,GO}=K,c=K.hat||'#4f8a6a';cloth.add(grid(56,10,(u,v)=>sph(u*360,lerp(30,89.9,v),1.15+.10*Math.sin(Math.PI*Math.min(1,v*1.25))),1),c,B.head);cloth.add(grid(56,4,(u,v)=>sph(u*360,lerp(27,36,v),1.19),1),K.sd(c,-.3),B.head);cloth.add(ell(sph(0,28,1.28),[.105,.012,.060],14),K.sd(c,-.3),B.head);gear.add(ell(sph(0,45,1.27),[.020,.020,.012],8),GO,B.head)},
 /* 小禮帽斜戴 */silk(K){const {cloth,grid,sph,B,GO,gear,sd,lerp}=K,c=K.hat||'#5a3f86',o=sph(28,62,1.10),n=V.nz(V.add(V.sub(o,K.C),[0,.05,0])),e1=V.nz(V.cr(n,[0,0,1])),e2=V.cr(n,e1);
  /* 沿著帽子的軸繞一圈一圈：[半徑, 高度] */const turn=(L,col,pk=cloth)=>pk.add(grid(36,L.length,(u,v)=>{const a=-u*Math.PI*2,[r,h]=L[Math.round(v*(L.length-1))];return V.add(V.add(V.add(o,n,h),e1,Math.cos(a)*r),e2,Math.sin(a)*r)},1),col,B.head);
  turn([[.001,-.004],[.100,-.002],[.106,.006],[.100,.012],[.062,.014]],c);turn([[.060,.010],[.056,.05],[.058,.09],[.064,.122],[.060,.128],[.001,.130]],c);turn([[.0605,.014],[.0625,.018],[.0605,.036],[.058,.040]],GO,gear)},
 /* 斗笠 */straw(K){const {cloth,grid,C,B,lerp,sd}=K,c='#d8b46a',o=K.sph(180,84,1.10);for(const [k,y] of[[1,0],[-1,-.010]])cloth.add(grid(40,8,(u,v)=>{const a=k*u*Math.PI*2,r=lerp(.30,.004,v);return[o[0]+Math.sin(a)*r,o[1]+y-.095+.150*Math.pow(v,.85),o[2]+.006+Math.cos(a)*r]},1),k>0?c:sd(c,-.3),B.head);cloth.add(grid(40,3,(u,v)=>{const a=u*Math.PI*2,r=.300-.006*v;return[o[0]+Math.sin(a)*r,o[1]-.100+.014*v,o[2]+.006+Math.cos(a)*r]},1),sd(c,-.25),B.head)},
 /* 草原皮帽：一圈毛邊、尖頂、兩片護耳 */fur(K){const {cloth,gear,grid,sph,ell,lerp,B,GO,sd}=K,c=K.hat||'#3f6fa0';cloth.add(grid(48,10,(u,v)=>{const p=sph(u*360,lerp(30,89.9,v),1.16+.04*Math.sin(Math.PI*v));p[1]+=.09*v*v;return p},1),c,B.head);const o=sph(0,90,1.0);gear.add(ell([o[0],o[1]+.112,o[2]],[.022,.026,.022],10),GO,B.head);for(let i=0;i<22;i++){const a=i/22*360,q=(a+180)%360-180,p=sph(a,31+(Math.abs(q)>150?-6:0),1.215);cloth.add(ell(p,[.044,.036,.040],8),i%2?'#8a6448':'#7a5640',B.head)}for(const s of[-1,1])for(let i=0;i<4;i++){const p=sph(s*98,20-i*13,1.20-i*.02);cloth.add(ell(p,[.026,.034,.038],8),i%2?'#8a6448':'#7a5640',B.head)}},
 /* 布頭巾 */wrap(K){const {cloth,grid,sph,ell,lerp,B,sd}=K,c=K.hat||'#e06a5a';cloth.add(grid(56,10,(u,v)=>sph(u*360,lerp(24-34*ss(70,150,Math.abs((u*360+180)%360-180)),89.9,v),1.15+.03*Math.sin(Math.PI*v)),1),c,B.head);const o=sph(180,2,1.20);cloth.add(ell(o,[.030,.026,.020],8),sd(c,-.2),B.head);for(const s of[-1,1])cloth.add(ell([o[0]+s*.036,o[1]-.045,o[2]-.006],[.022,.052,.012],8),c,B.head)}};
const BEARD={full(K){beard(K,[[-70,0,-60,-46,.030],[70,0,60,-46,.030],[-58,-30,-42,-66,.036,.02],[58,-30,42,-66,.036,.02],[-36,-52,-22,-84,.036,.04],[36,-52,22,-84,.036,.04],[-14,-58,-5,-92,.034,.06],[14,-58,5,-92,.034,.06]]);for(const s of[-1,1])K.tuft(s*2,-36,s*30,-43,.017,.02,1.015,.6)},must(K){for(const s of[-1,1])K.tuft(s*2,-37,s*36,-46,.020,.05,1.02,.7)},goat(K){beard(K,[[-8,-60,-3,-96,.026,.10],[8,-60,3,-96,.026,.10]]);for(const s of[-1,1])K.tuft(s*2,-37,s*28,-46,.013,.03,1.015,.6)}};
/* ---------- 身材 ---------- */
const BD={man:VAR[11],lady:VAR[14],tall:VAR[15],elder:VAR[13],granny:VAR[10],kid:VAR[12],slim:VAR[16]};
const EY=(s,c,o)=>Object.assign({s,w:s==='ro'?36:50,h:s==='ro'?46:60,az:27,el:-14,c,r:0,bw:1.1,bi:1,bo:1},o);
/* 編號：[工作, 身材, 髮型, 帽子, 髮色, 膚色, 眼睛, 配色, 其他{鬍子、眼鏡、髮帶}] */
const WHO={
 /* 旅團營地 */
 30:['make','tall','tail','gog','#6a4a8c','#f0c4a0',EY('iris','#5aa0a0',{bw:1.5,bi:-2,bo:2,mo:'smirk',la:1}),{a:'#e8dcc4',b:'#7a5a4a',t:'#4a5a6a',s:'#4a3830'},{rib:'#e8a040'}],
 31:['cook','man','part','cook','#3c2c28','#f4c8a4',EY('ro','#3a2a22',{sm:1,mo:'soft'}),{a:'#fffaf0',b:'#e0604a',p:'#fdf2dc',t:'#5a6478',s:'#5a4234'},{be:'must'}],
 32:['rare','slim','bob','silk','#c8a0d8','#fde4d8',EY('calm','#a070d0',{la:1,mo:'smirk'}),{a:'#6a4a9c',b:'#d8a0c0',p:'#fbf3e6',t:'#3c3454',s:'#40305c',g:'#ffd35a'},{hat:'#5a3f86'}],
 33:['job','tall','spike',0,'#2f3a52','#e8b48c',EY('iris','#3a7ab0',{bw:2,bi:-3,bo:2,mo:'grin'}),{a:'#3f7a8a',b:'#f2ead8',t:'#3a4256',s:'#5a4234',g:'#e88a3c',f:'#fbf3df'},{}],
 /* 曦嶼四個聚落 */
 34:['cook','kid','buns','cook','#d88a4a','#fddcc4',EY('iris','#6fa850',{mo:'cat',w:54,h:70}),{a:'#fbf6ea',b:'#7fb05a',p:'#eef6dc',t:'#7a6a50',s:'#8a5c3c'},{rib:'#7fb05a'}],
 35:['rare','elder','old',0,'#c4ccd8','#f2ccac',EY('ro','#4a3a34',{sm:1,nb:1,wr:1}),{a:'#3a6a8c',b:'#f0c8d4',p:'#fbf6ea',t:'#3a4456',s:'#3a3440',g:'#ff9ac0'},{be:'goat',gl:1}],
 36:['trade','man','spike','wrap','#6a3a24','#dca078',EY('ro','#3a241c',{bw:1.8,mo:'grin'}),{a:'#f0dcc0',v:'#b8603c',b:'#7a3a2a',g:'#f0b050',t:'#6a5a48',s:'#5a3c2c'},{hat:'#d8743c'}],
 37:['make','lady','buns','gog','#b8442c','#ecb890',EY('iris','#c88030',{bw:1.4,mo:'grin',la:1}),{a:'#f0d8b4',b:'#9a4a30',t:'#5a4a48',s:'#4a3028'},{rib:'#ffb060'}],
 38:['rare','slim','braid','silk','#9ab8d8','#fdece4',EY('calm','#5a90c8',{la:1,mo:'soft'}),{a:'#dce8f6',b:'#7f9ad0',p:'#ffffff',t:'#8a94b0',s:'#7a84a4',g:'#8ae0ff'},{hat:'#7f9ad0',rib:'#a99bd8'}],
 /* 青禾國：每鎮的商人 */
 40:['trade','elder','old','straw','#eceae2','#e8bc94',EY('ro','#3a2a22',{sm:1,wr:1}),{a:'#e8e0cc',v:'#5a8ab0',b:'#3f6484',g:'#8fd0d8',t:'#8a8470',s:'#7a5c40'},{be:'full'}],
 41:['trade','lady','braid','straw','#3a5a34','#f4d0ac',EY('iris','#5a9048',{mo:'soft'}),{a:'#f2f0d8',v:'#7fa858',b:'#4f7a3c',g:'#e8c860',t:'#7a8460',s:'#7a5c40'},{rib:'#e8c860'}],
 42:['trade','tall','part',0,'#2c2830','#f4d4b8',EY('iris','#a06a3a',{mo:'smirk'}),{a:'#fbf0e0',v:'#c25a44',b:'#8a3a34',g:'#ffc860',t:'#4a4450',s:'#3a3038'},{gl:1}],
 43:['trade','man','part','straw','#8a6a4a','#d8a078',EY('ro','#3a241c',{bw:1.7,mo:'grin'}),{a:'#f0e4c0',v:'#c89a48',b:'#8a6430',g:'#a8c860',t:'#8a7a58',s:'#6a4c34'},{be:'must'}],
 44:['trade','slim','tail',0,'#4a4e6a','#f8dcc8',EY('calm','#6070a8',{mo:'soft'}),{a:'#eef0f4',v:'#5a628a',b:'#3a4060',g:'#b0b8d8',t:'#5a5e70',s:'#3a3a48'},{rib:'#8a90c0'}],
 45:['trade','man','old','wrap','#9a9490','#d09a74',EY('ro','#2a201c',{bw:2.2,bi:-3}),{a:'#e0d4c0',v:'#8a7060',b:'#5a463c',g:'#d08050',t:'#5a5450',s:'#4a3a30'},{be:'full',hat:'#8a5a4a'}],
 /* 青禾國：其他工作 */
 46:['forge','tall','tail',0,'#4a6a94','#e4b088',EY('iris','#4a80b0',{bw:1.6,bi:-2,mo:'grin'}),{},{rib:'#f0b060'}],
 47:['cook','granny','buns','cook','#e4e0dc','#f6d4b8',EY('ro','#4a3a34',{sm:1,wr:1,mo:'soft'}),{a:'#f4f6e8',b:'#5a9a58',p:'#fbf8e8',t:'#6a7a5c',s:'#6a4c38'},{rib:'#5a9a58'}],
 48:['forge','man','spike',0,'#e0a040','#f0c098',EY('iris','#6a8a3a',{bw:2,mo:'grin'}),{},{}],
 49:['make','elder','old','gog','#b8b0a8','#e4b48e',EY('ro','#3a2a22',{bw:2,wr:1}),{a:'#d8dce4',b:'#4a5a78',t:'#4a4a58',s:'#3a343c'},{be:'must'}],
 50:['rare','lady','buns',0,'#241c28','#fde6d8',EY('iris','#c05070',{la:1,mo:'smirk',r:-.06}),{a:'#b03a4a',b:'#f2c870',p:'#fff6ea',t:'#4a2a34',s:'#5a2434',g:'#8af0c0'},{rib:'#f2c870'}],
 51:['job','elder','old',0,'#f2f0ea','#ecc09c',EY('ro','#3a2a22',{bw:1.8,wr:1}),{a:'#8a3a44',b:'#fbeed0',t:'#4a3a44',s:'#4a3830',g:'#e8c060',f:'#fff4d8'},{be:'goat'}],
 52:['quest','kid','part','cap','#7a4a2c','#fbd8bc',EY('iris','#4a90c0',{mo:'cat',w:54,h:70}),{a:'#4f8a6a',b:'#f0c860',t:'#5a5a48',s:'#6a4830'},{hat:'#4f8a6a'}],
 53:['cook','man','tail','wrap','#54402c','#dca47c',EY('ro','#3a241c',{mo:'grin',bw:1.5}),{a:'#f6ecd0',b:'#c8903a',p:'#fff8e4',t:'#7a6a48',s:'#6a4c34'},{hat:'#c8903a',be:'full'}],
 54:['quest','lady','bob','cap','#5a6cae','#fce2d2',EY('calm','#6a78c8',{la:1,mo:'soft'}),{a:'#4a5688',b:'#d8d0f0',t:'#3a4058',s:'#33344a'},{hat:'#4a5688',gl:1}],
 55:['forge','man','old',0,'#5a4a42','#c89068',EY('ro','#2a1c18',{bw:2.4,bi:-4}),{},{be:'full'}],
 56:['make','lady','spike','gog','#d8c890','#f6d0b0',EY('iris','#8a6ac0',{mo:'cat',la:1}),{a:'#efe2c8',b:'#6a6a4a',t:'#54584a',s:'#40403a'},{}],
 /* 特色島嶼 */
 57:['boat','lady','tail','straw','#5a78a8','#f8d8bc',EY('iris','#4a90b8',{mo:'grin',la:1}),{a:'#7fb4d0',b:'#f0f6fa',p:'#fbf8f0',t:'#5a7894',s:'#7a5c40'},{rib:'#ffffff'}],
 58:['quest','kid','bob','straw','#e0a868','#fcdcc0',EY('iris','#5ab0a8',{mo:'cat',w:54,h:70}),{a:'#f0a0a8',b:'#fff0dc',t:'#8a9ab0',s:'#8a6a4c'},{}],
 59:['inlay','slim','bob','gog','#dce8f4','#fdebe2',EY('calm','#7a9ad8',{la:1,mo:'soft'}),{a:'#e8eef6',b:'#8aa8d0',p:'#5a78a8',t:'#7a88a4',s:'#5a6484',g:'#bfefff'},{}],
 60:['boat','man','old','wrap','#e8e4de','#dca47c',EY('ro','#3a241c',{sm:1,wr:1,mo:'grin'}),{a:'#a8553c',b:'#f4dcb8',p:'#fbf3e4',t:'#5a5058',s:'#5a4234'},{be:'full',hat:'#f4f0e8'}],
 61:['cook','lady','buns','wrap','#7a3a34','#fbd8c0',EY('iris','#c0704a',{la:1,mo:'soft'}),{a:'#fff4e8',b:'#d87a5a',p:'#ffe8d8',t:'#8a6a64',s:'#6a4238'},{hat:'#d87a5a',rib:'#ffd8a0'}],
 62:['inlay','man','spike','gog','#4a4450','#d89c74',EY('ro','#3a2018',{bw:1.9,bi:-2}),{a:'#e0c8b4',b:'#7a4438',p:'#4a3c44',t:'#4a4048',s:'#3a3034',g:'#ffb070'},{be:'must'}],
 63:['wish','granny','buns',0,'#f0eef4','#f8dcc8',EY('calm','#7a6ab0',{wr:1,mo:'soft'}),{a:'#4a5488',b:'#8a90c4',t:'#3a4068',s:'#33344a'},{rib:'#ffd070'}],
 /* 蒼原汗國 */
 64:['trade','man','part','fur','#3a2a24','#d8a078',EY('ro','#3a241c',{mo:'grin',bw:1.6}),{a:'#3f6fa0',v:'#c8a050',b:'#7a3a2a',g:'#f0b050',t:'#5a4a40',s:'#5a3c2c'},{be:'must',hat:'#3f6fa0'}],
 65:['race','tall','braid','fur','#241c20','#e4b088',EY('iris','#4a90a8',{bw:1.5,bi:-2,mo:'soft',la:1}),{a:'#2f5f9c',b:'#f4d890',g:'#e8b040',t:'#3a3a50',s:'#5a3a28',f:'#f4ecdc'},{hat:'#2f5f9c',rib:'#e8b040'}],
 66:['arch','slim','tail','fur','#5a3a2a','#dca480',EY('iris','#6a9a40',{mo:'smirk'}),{a:'#a8483a',b:'#f0d8a0',g:'#3f78b8',t:'#4a4038',s:'#5a3c2c'},{hat:'#a8483a',rib:'#f0d8a0'}],
 67:['forge','man','spike',0,'#2c2426','#c89068',EY('ro','#2a1c18',{bw:2.2,bi:-3}),{},{be:'full'}],
 68:['cook','lady','braid','wrap','#6a3a2c','#f0c4a0',EY('iris','#a8683a',{la:1,mo:'soft'}),{a:'#fff6e8',b:'#3f78b8',p:'#f4e4cc',t:'#6a6058',s:'#6a4838'},{hat:'#3f78b8',rib:'#e8b040'}],
 69:['trade','tall','old','fur','#8a8480','#d09a74',EY('ro','#2a201c',{bw:2,sm:1,wr:1}),{a:'#8a5a34',v:'#d8b070',b:'#4a7a4a',g:'#e87a50',t:'#5a5048',s:'#4a3428'},{be:'full',hat:'#4a7a4a'}],
 70:['horse','lady','tail','fur','#a8683a','#ecbc94',EY('iris','#5a8ab0',{mo:'grin',la:1}),{a:'#e8dcc0',b:'#a8583a',g:'#c8783a',t:'#6a5a48',s:'#6a4630'},{hat:'#a8583a',rib:'#c8783a'}],
 71:['race','kid','spike',0,'#3c2c24','#e0a87c',EY('iris','#e0903a',{mo:'cat',w:54,h:70}),{a:'#d89a30',b:'#fdf2dc',g:'#c23a34',t:'#4a4a58',s:'#5a3a28'},{}],
 72:['rare','slim','bob','silk','#4a3a5a','#f8dcc8',EY('calm','#8a70c0',{la:1,mo:'smirk'}),{a:'#3a4a6a',b:'#e0e4ec',p:'#fbf6ea',t:'#3a3a48',s:'#33334a',g:'#a8d8ff'},{hat:'#3a4a6a'}],
 73:['trade','man','old','gog','#4a4448','#b8845c',EY('ro','#2a1c18',{bw:2.4,bi:-3}),{a:'#8a8490',v:'#4a4260',b:'#2f2a40',g:'#b8a0f0',t:'#4a4650',s:'#33303a'},{be:'full'}],
 74:['mine','elder','old','gog','#d8d4d0','#c89470',EY('ro','#3a2a22',{sm:1,wr:1,bw:1.8}),{a:'#5a5468',b:'#d8a850',g:'#d8a850',t:'#4a4450',s:'#3a3438'},{be:'full'}],
 75:['make','lady','bob','gog','#2a2434','#e8bc98',EY('iris','#8a70d0',{bw:1.6,mo:'smirk'}),{a:'#c8c4d0',b:'#3a3450',t:'#3a3848',s:'#2c2a38'},{}],
 76:['trade','slim','part','fur','#a8c0d8','#fde8dc',EY('calm','#5a98c8',{mo:'soft'}),{a:'#f0f6fa',v:'#7fb0d0',b:'#4a7a9c',g:'#d8f0ff',t:'#6a7a8a',s:'#5a6070'},{hat:'#7fb0d0'}],
 77:['fish','man','spike','fur','#5a4a40','#d8a078',EY('ro','#3a2a22',{sm:1,mo:'soft'}),{a:'#4a7a90',b:'#e8f0f4',g:'#e8a050',t:'#4a5058',s:'#5a4638',f:'#f4f4f0'},{be:'must',hat:'#4a7a90'}],
 78:['cook','granny','buns','wrap','#f0eeea','#f0c8a8',EY('ro','#4a3a34',{sm:1,wr:1,mo:'soft'}),{a:'#eef4f8',b:'#5a8ab0',p:'#fbf6ea',t:'#6a7480',s:'#5a5048'},{hat:'#5a8ab0'}],
 79:['trade','lady','tail','fur','#3a4a5a','#ecc4a4',EY('iris','#c8903a',{mo:'smirk',la:1}),{a:'#e8dcc4',v:'#a87a3c',b:'#6a4a2c',g:'#f0d080',t:'#5a5248',s:'#5a4030'},{hat:'#a87a3c',rib:'#f0d080'}],
 80:['glide','slim','braid','gog','#d8a860','#fcdcc4',EY('iris','#4aa0d0',{mo:'grin',la:1}),{a:'#4a90c0',b:'#fdf6ea',g:'#c23a34',t:'#4a5468',s:'#5a4438'},{rib:'#c23a34'}],
 81:['job','tall','tail','fur','#e8e4dc','#d8a884',EY('ro','#3a2a22',{bw:2,bi:-2,wr:1}),{a:'#4a5a50',b:'#f0e4c8',t:'#3a4038',s:'#4a3a30',g:'#c89a40',f:'#fbf3df'},{be:'goat',hat:'#4a5a50'}],
 82:['trade','lady','buns','wrap','#7a4a3c','#f4ccac',EY('iris','#c05a70',{la:1,mo:'soft'}),{a:'#fdf0e4',v:'#e08a9a',b:'#a8485c',g:'#8ad0c0',t:'#7a6068',s:'#6a4640'},{hat:'#e08a9a',rib:'#8ad0c0'}],
 83:['weave','granny','braid','wrap','#e8e0dc','#f0c4a4',EY('ro','#4a3a34',{sm:1,wr:1,mo:'soft'}),{a:'#b85a6c',b:'#fdf0d8',g:'#e8a04a',t:'#6a5058',s:'#5a3c34'},{hat:'#fdf0d8',rib:'#e8a04a'}],
 84:['quest','kid','bob','fur','#8a5a34','#fbd4b4',EY('iris','#5ab080',{mo:'cat',w:54,h:70}),{a:'#7a9a4a',b:'#fde8b0',t:'#5a5a48',s:'#6a4830'},{hat:'#7a9a4a'}]};
for(const n in WHO){const [jb,bd,h,hat,hc,sk,eye,c,o]=WHO[n],{tw,ts,ll,al,hd,R1,C2,R2}=BD[bd],q=VAR[n]={tw,ts,ll,al,hd,R1,C2,R2,gr:'L',eye,hc,sk,job:jb};
 q.hair=K=>{const k=Object.assign({},K,{rib:o.rib,hat:o.hat});HR[h](k);if(hat)HAT[hat](k);if(o.be)BEARD[o.be](k);if(o.gl)glasses(k,26,-15,15,'#a8794a')};
 q.wear=jb==='forge'?VAR[11].wear:W[jb](c);PO[n]=POSE[jb];F.lk[n]={chc:hc}}
})();
