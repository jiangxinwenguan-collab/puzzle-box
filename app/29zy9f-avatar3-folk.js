/* ===== 可愛版人物（二）：晨霧旅團的居民 =====
   和主角同一套畫法（29zy9e 的描邊立體），這裡只寫每個人自己的髮型、衣服、配件和站姿。
   cv 10 露婆婆、11 阿鎚、12 布布、13 苔爺爺、14 櫻緣、15 赤鈴、16 白榆。
   用法和主角一樣：AV.poseTo(…,{ch:1,cv:10,view:'cb'})；站姿 AV3_.chibi.folk.idle(cv, t 秒)。 */
(()=>{
const A=window.AV3_,{V,ss}=A,VAR=A.chibi.VAR,D=Math.PI/180;
/* ---------- 共用小零件 ---------- */
/* 長裙：腰到 y1，越下面越寬，下襬有波浪 */
const FL=(k,y1,n=8,w=.012)=>(a,y)=>(k+w*Math.cos(a*n))*ss(.06,y1,y);
function dress(K,y1,k,col,hem,hem2,n=8){const {lathe,fold,fab,FULL,B,prof,sd}=K,f=FL(k,y1,n),F=(a,y)=>prof(y)+.005+f(a,y);
  lathe(y1,.07,0,FULL,.004,fab(col,40,[y1,.05]),B.hip,56,18,1,f);if(hem)lathe(y1-.014,y1+.020,0,FULL,.008,hem,B.hip,56,3,1,f);if(hem2)lathe(y1+.045,y1+.056,0,FULL,.007,hem2,B.hip,56,2,1,f);
  for(let i=0;i<n;i++){const a=(2*i+1)*Math.PI/n;fold(a,.03,y1+.07+.03*(i%2),F,sd(col,-.28),B.hip,0,.0075)}return F}
/* 前面一片（圍裙、衣襟）：跟著裡面衣服的寬度 f 走 */
const panel=(K,y0,y1,a0,off,col,bone,f,nv=16)=>K.lathe(y0,y1,-a0,a0,off,col,bone,22,nv,0,f||(()=>0));
/* 斗篷、披肩：下緣高度 yb(a)、張開多少 k */
function cape(K,yb,k,layers,wave=8,top=.585){const {cloth,grid,FULL,prof,zc,lerp,TW,body}=K,w=(a,t)=>prof(Math.max(lerp(yb(a),top,t),.34))+.024+k*(1-t)*(1+.10*Math.cos(a*wave)*(1-t));
  for(const [v0,v1,off,col,nv] of layers)cloth.add(grid(64,nv,(u,v)=>{const a=u*FULL,t=lerp(v0,v1,v),y=lerp(yb(a),top,t),r=w(a,t)+off;return[Math.sin(a)*r/TW,y,zc(y)+Math.cos(a)*r*.82/TW]},1),col,body);
  return(a,t,off=.016)=>{const y=lerp(yb(a),top,t),r=w(a,t)+off;return[Math.sin(a)*r/TW,y,zc(y)+Math.cos(a)*r*.82/TW]}}
/* 腰上的一點：角度、高度、離身體多遠 */
const on=(K,a,y,off)=>{const r=K.prof(y)+off;return[Math.sin(a)*r/K.TW,y,K.zc(y)+Math.cos(a)*r*.82/K.TW]};
/* 手的方向：w 手指、l 握把、m 掌心（握住的東西順著 l 放） */
const hand=(K,s)=>{const J=K.J,ha=J['ha'+s],w=V.nz(V.sub(J['e'+s],ha)),td=V.nz(V.sub(J['th'+s],ha)),nn=V.nz(V.cr(w,td)),l=V.nz(V.cr(nn,w)),g=(nn[0]*(s==='L'?1:-1)<0)?1:-1,m=[nn[0]*g,nn[1]*g,nn[2]*g],up=V.dot(td,l)>0?1:-1,L=[l[0]*up,l[1]*up,l[2]*up];const G=A.body.skel('m',A.chibi.shape(K.a.cv),idle(K.a.cv,0),1).G['ha'+s].r,T=A.M.T(G),ax=[[1,0,0],[0,1,0],[0,0,1]].map(v=>A.M.mv(T,v));/* q：照人站著的方向（左右、上下、前後）放，杖和鎚子才會直直立著 */const o0=A.chibi.at(ha,w,L,m,.040,0,.034),q=(x,y,z)=>V.add(V.add(V.add(o0,ax[0],x),ax[1],y),ax[2],z);return{q,ax,o:A.chibi.at(ha,w,L,m,.040,0,.034),w,l:L,m,b:K.B['ha'+s],p:(x,y,z)=>A.chibi.at(A.chibi.at(ha,w,L,m,.040,0,.034),w,L,m,x,y,z)}};
/* 貼在布上的小圓點：扁的，不會鼓成一顆球 */
const disc=(K,a,y,off,r,col,bone,e=1)=>{const p=on(K,a,y,off),n=[Math.sin(a),0,Math.cos(a)];K.cloth.add(K.loft([-1,-.6,.6,1].map(t=>V.add(p,n,t*.003/K.TW)),t=>{const q=t>.2&&t<.8?r:r*.75;return[q*e/K.TW,q]},()=>[0,1,0],10),col,bone)};
/* 圓框眼鏡：貼著臉前面 */
const glasses=(K,az,el,r,col)=>{const {hair,loft,sph,B,cap}=K;for(const s of[-1,1]){const P=[];for(let i=0;i<=20;i++){const q=i/20*Math.PI*2;P.push(sph(s*az+r*Math.cos(q),el+r*.95*Math.sin(q),1.055))}hair.add(loft(P,()=>[.0042,.0042],()=>[0,0,1],6),col,B.head);hair.add(cap(sph(s*(az+r),el+2,1.055),sph(s*84,el+4,1.06),.0036,.0036,5),col,B.head)}hair.add(cap(sph(-(az-r),el+2,1.06),sph(az-r,el+2,1.06),.0040,.0040,5),col,B.head)};
/* 五瓣小花 */
const flower=(K,p,n,r,col,mid,bone,pk)=>{const e1=V.nz(V.cr(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),e2=V.cr(n,e1);for(let i=0;i<5;i++){const q=i/5*Math.PI*2,c=V.add(V.add(p,e1,Math.cos(q)*r*.62),e2,Math.sin(q)*r*.62);pk.add(K.ell(c,[r*.46,r*.46,r*.46],8),col,bone)}pk.add(K.ell(V.add(p,n,r*.30),[r*.30,r*.30,r*.30],6),mid,bone)};
/* 下巴的鬍子：每束從臉往下 */
const beard=(K,L)=>{for(const [a0,e0,a1,e1,w,l] of L)K.tuft(a0,e0,a1,e1,w,l||0,1.0,.5)};
/* 垂下來的一條（鬍子、長髮、辮子）：P 起點、經過點 */
const lock=(K,P,w,t,col,pk,bone)=>{const Q=[],n=12,m=P.length-1;for(let i=0;i<n;i++){const u=i/(n-1)*m,k=Math.min(m-1,Math.floor(u)),f=u-k,p0=P[Math.max(0,k-1)],p1=P[k],p2=P[k+1],p3=P[Math.min(m,k+2)];Q.push([0,1,2].map(q=>.5*(2*p1[q]+(p2[q]-p0[q])*f+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*f*f+(3*p1[q]-p0[q]-3*p2[q]+p3[q])*f*f*f)))}pk.add(K.loft(Q,u=>{const r=Math.max(.0012,w*Math.pow(Math.sin(Math.PI*(.16+.83*u)),.7));return[r,r*t]},()=>[0,0,1],10),col,bone)};

/* ==================== 10 露婆婆：以前的守燈人，圍裙口袋裡藏著燈芯 ==================== */
VAR[10]={tw:.64,ts:.60,ll:.40,al:.55,hd:.92,R1:[.137,.136,.146],C2:[0,-.068,.046],R2:[.112,.094,.098],eye:{mo:'soft',s:'ro',w:30,h:38,az:26,el:-15,wr:1,bc:'rgba(150,140,140,.95)',bw:1.2,bi:2,bo:-2},hc:'#d8dbe2',sk:'#f8d8c0',
 hair(K){const {shell,tuft,qa,hair,ell,sph,B,HC,HC2,HC3,GO,cap,loft,C}=K;shell(az=>58+46*ss(20,75,qa(az))+28*ss(100,150,qa(az)),1.075);
  /* 中分往後梳，全部收到頭頂後面的髮髻 */
  for(const s of[-1,1])[[8,26,40,18],[20,30,62,4],[34,34,78,-12],[52,36,88,-26]].forEach(([a0,,a1,e],i)=>tuft(s*a0*.35,80-i*3,s*a1,e,.050,0,1.075+(3-i)*.006,.38));
  for(let a=92;a<=268;a+=16)tuft(a,-38-10*Math.sin((a-90)*D),180+(a-180)*.30,56,.050,0,1.065,.42);
  for(const s of[-1,1])tuft(s*72,-8,s*82,-44,.018,.03,1.07);
  const o=sph(180,64,1.42);hair.add(ell(o,[.084,.074,.080],16),HC,B.head);for(let i=0;i<7;i++){const q=i/7*Math.PI*2,P=[];for(let j=0;j<8;j++){const t=j/7,b=q+t*1.5;P.push([o[0]+Math.cos(b)*.086*Math.sin(Math.PI*(.12+.76*t)),o[1]+.076*Math.cos(Math.PI*(.12+.76*t)),o[2]+Math.sin(b)*.082*Math.sin(Math.PI*(.12+.76*t))])}hair.add(loft(P,t=>[.016*Math.sin(Math.PI*(.1+.8*t))+.002,.007],j=>V.sub(P[j],o),6),i%2?HC2:HC3,B.head)}
  hair.add(ell(sph(180,60,1.16),[.060,.022,.058],12),'#b0596a',B.head);
  /* 髮簪：一頭是琥珀色的露珠 */
  hair.add(cap([o[0]-.115,o[1]+.030,o[2]+.01],[o[0]+.115,o[1]-.012,o[2]+.01],.0055,.0055,6),'#8a6240',B.head);hair.add(ell([o[0]-.128,o[1]+.034,o[2]+.01],[.019,.022,.019],10),'#f0a83c',B.head);
  glasses(K,26,-15,15,'#a8794a')},
 wear(K){const {lathe,fab,body,FULL,cloth,ell,cap,ringY,arms,legs,sd,GO,B,loft,TW,TS,zc,prof,pelvis,fold,gear,lerp}=K,DR='#5d8088',AP='#f4ead2',SH='#b9697a',SH2='#8f4759';
  lathe(-.02,.60,0,FULL,0,fab(DR,40,[0,.5]),body,32,24,1);pelvis(DR);const F=dress(K,-.44,.085,DR,sd(DR,-.22),'#a9c4c4');
  /* 圍裙：胸前一片、裙面一片、荷葉邊、兩個口袋 */
  const f=(a,y)=>F(a,y)-prof(y);panel(K,-.37,.075,.92,.010,fab(AP,40,[-.4,.05]),B.hip,f);panel(K,-.395,-.362,.95,.016,sd(AP,-.10),B.hip,(a,y)=>f(a,y)+.006*Math.cos(a*26),4);panel(K,.06,.40,.50,.010,fab(AP,40,[.05,.4]),body);
  ringY(.066,.107,.010,AP,B.hip,1.6);for(const s of[-1,1]){const p=on(K,Math.PI+s*.18,.05,.016);cloth.add(ell([p[0]+s*.045/TW,p[1]+.004,p[2]-.012/TW],[.048/TW,.026,.012/TW],10),AP,B.hip);cloth.add(loft([p,[p[0]+s*.02/TW,p[1]-.10,p[2]-.03/TW],[p[0]+s*.03/TW,p[1]-.21,p[2]-.045/TW]],()=>[.018/TW,.004/TW],()=>[0,0,-1],6),sd(AP,-.06),B.hip)}
  for(const s of[-1,1]){K.lathe(-.20,-.07,s*.46-.20,s*.46+.20,.016,sd(AP,-.07),B.hip,10,7,0,f);K.lathe(-.078,-.064,s*.46-.205,s*.46+.205,.019,SH,B.hip,10,2,0,f)}
  /* 口袋裡露出來的燈芯，還留著一點光 */
  {const p=on(K,.46,-.060,.026+f(.46,-.06));cloth.add(cap([p[0],p[1]-.03,p[2]],[p[0]+.006,p[1]+.040,p[2]],.009,.009,8),'#c9b48a',B.hip);gear.add(ell([p[0]+.008,p[1]+.062,p[2]],[.017/TW,.026,.017/TW],10),'#ffcf5e',B.hip);gear.add(ell([p[0]+.008,p[1]+.058,p[2]+.006],[.009/TW,.014,.013/TW],8),'#fff3c4',B.hip)}
  /* 手織披肩：三角尖垂在背後，波浪邊加流蘇，胸前打結別一顆扣 */
  const yb=a=>.37-.16*Math.pow(Math.max(0,-Math.cos(a)),2)-.03*Math.abs(Math.sin(a)),q=cape(K,yb,.040,[[0,1,.012,fab(SH,44,[.2,.6]),14],[-.05,.06,.017,SH2,3],[.20,.25,.0145,'#e9b7a6',2],[.33,.36,.0145,SH2,2],[.46,.51,.0145,'#e9b7a6',2]],10);
  for(let i=0;i<34;i++){const a=i/34*FULL,p=q(a,-.03);cloth.add(cap(p,[p[0]*1.02,p[1]-.045,p[2]],.0042/TW,.0052/TW,5),i%2?SH2:SH,body)}
  ringY(.576,.056,.020,SH2,B.chest,1.1);{const p=on(K,0,.50,.062);cloth.add(ell(p,[.026/TW,.022,.014/TW],10),SH2,B.chest);gear.add(ell([p[0],p[1],p[2]+.012/TW],[.012/TW,.014,.008/TW],8),GO,B.chest);for(const s of[-1,1])cloth.add(loft([p,[s*.030/TW,.45,p[2]+.004/TW],[s*.040/TW,.38,p[2]+.006/TW]],t=>[.016/TW*(1+.4*t),.005/TW],()=>[0,0,1],8),SH,B.chest)}
  arms({up:DR,fore:DR,cuff:null,trim:AP});legs({thigh:DR,tr:.054,wrap:'#efe4d0',shoe:'#7a4a3c'})}};

/* ==================== 11 鐵匠 阿鎚：手臂粗、鬍子短、皮圍裙。赤鈴的弟弟，兩人同樣的磚紅色頭髮 ==================== */
VAR[11]={tw:.80,ts:.70,ll:.50,al:.60,hd:.84,gr:'L',R1:[.138,.136,.146],C2:[0,-.078,.050],R2:[.116,.100,.098],eye:{s:'iris',w:44,h:50,az:27,el:-13,c:'#c07a3a',r:.03,bw:2.3,bi:-3,bo:1,bc:'rgba(110,46,28,.95)',mo:'grin'},hc:'#a8482c',sk:'#eab48c',
 hair(K){const {shell,tuft,qa,hair,grid,sph,B,HC,ell,sd,loft,lerp}=K,BD='#efe3c6';shell(az=>50+50*ss(20,80,qa(az))+30*ss(100,150,qa(az)),1.07);
  for(let a=84;a<=276;a+=20)tuft(a,14,a+3,-42,.046,.05,1.06);for(const [a,e] of[[20,50],[60,40],[100,34],[140,30],[180,32],[220,30],[260,34],[300,40],[340,50]])tuft(a+14,84,a,e+4,.056,.035,1.08);
  for(const [a,e] of[[-46,22],[-28,30],[-10,24],[10,30],[28,24],[46,28]])tuft(a*.6,74,a,e+6,.042,.07,1.09,.4);
  /* 汗巾：擰成一條，後面打結 */
  hair.add(grid(48,6,(u,v)=>{const az=u*360;return sph(az,lerp(9,23,v)+5*ss(60,150,qa(az)),1.13+.020*Math.sin(v*Math.PI)+.006*Math.sin(az*D*14+v*4))},1),BD,B.head);const o=sph(180,22,1.18);hair.add(ell(o,[.026,.024,.020],8),sd(BD,-.12),B.head);for(const s of[-1,1])hair.add(loft([o,[o[0]+s*.03,o[1]-.045,o[2]-.02],[o[0]+s*.05,o[1]-.095,o[2]-.018]],t=>[.018*(1-.3*t),.006],()=>[0,0,-1],8),BD,B.head);
  /* 落腮短鬍加八字鬍 */
  beard(K,[[-72,2,-66,-40,.030],[72,2,66,-40,.030],[-64,-24,-50,-62,.036],[64,-24,50,-62,.036],[-46,-50,-34,-78,.036,.02],[46,-50,34,-78,.036,.02],[-28,-60,-18,-88,.036,.05],[28,-60,18,-88,.036,.05],[-10,-60,-4,-92,.034,.08],[10,-60,6,-92,.034,.08],[0,-58,0,-86,.030,.05]]);
  for(const s of[-1,1])tuft(s*2,-36,s*30,-43,.017,.02,1.015,.6)},
 wear(K){const {lathe,fab,body,FULL,cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,J,loft,TW,zc,prof,pelvis,skin,SK,grid,belt,fold,buttons}=K,SI='#efe3c6',AP='#8a5532',AP2='#5f3820',TR='#475064',BT='#4a382c',ST='#9aa2ae';
  lathe(.03,.57,0,FULL,.004,fab(SI,40,[0,.5]),body,32,24,1,(a,y)=>.012*Math.exp(-Math.pow((y-.40)/.10,2)));ringY(.560,.056,.012,sd(SI,-.12),B.chest,1.1);pelvis(TR);
  const f=(a,y)=>.030*ss(.06,-.34,y);panel(K,-.36,.07,1.02,.016,fab(AP,40,[-.3,.05]),B.hip,f);panel(K,-.372,-.350,1.03,.020,AP2,B.hip,f,3);panel(K,.05,.44,.62,.022,fab(AP,40,[.05,.45]),body,(a,y)=>.006);panel(K,.430,.452,.63,.026,AP2,body,()=>.006,3);
  for(const s of[-1,1]){K.lathe(-.345,.05,s*1.0-.03,s*1.0+.03,.019,AP2,B.hip,4,12,0,f);
   /* 肩帶貼著肩膀繞到背後交叉 */const Q=[[.52,.43],[.80,.51],[1.45,.572],[2.2,.53],[3.05,.32],[3.75,.09]],P=[],aa=[];for(let i=0;i<=24;i++){const t=i/24*4.999,k=t|0,e=t-k,a=s*K.lerp(Q[k][0],Q[k+1][0],e);aa.push(a);P.push(on(K,a,K.lerp(Q[k][1],Q[k+1][1],e),.030-.006*ss(.4,.8,i/24)))}cloth.add(loft(P,()=>[.017/TW,.006/TW],i=>[Math.sin(aa[i]),Math.abs(Math.cos(aa[i]))<.4?1:.2,Math.cos(aa[i])],8),AP2,B.chest);gear.add(ell(on(K,s*.52,.405,.036),[.013/TW,.013,.007/TW],8),GO,body)}
  ringY(.062,.122,.013,AP2,B.hip,1.6);gear.add(ell([0,.062,zc(.06)+.128*.82/TW],[.028/TW,.028,.010/TW],8),GO,B.hip);cloth.add(ell([0,.062,zc(.06)+.133*.82/TW],[.015/TW,.015,.008/TW],8),AP2,B.hip);
  K.lathe(-.20,-.05,-.36,.36,.022,sd(AP,.10),B.hip,12,7,0,f);K.lathe(-.062,-.046,-.37,.37,.025,AP2,B.hip,12,2,0,f);
  /* 口袋裡的鑿子和鉗子 */
  for(const [a,h,c] of[[-.20,.050,'#c9a050'],[-.05,.075,ST],[.14,.060,'#b5653a']]){const p=on(K,a,-.05,.034);(c===ST?gear:cloth).add(cap([p[0],p[1]-.02,p[2]],[p[0],p[1]+h,p[2]+.004],.008/TW,.010/TW,8),c,B.hip)}
  arms({up:null,fore:null,band:AP2,hand:'#7a5236',trim:GO});
  for(const s of['L','R']){const ua0=J['ua'+s],ua=[ua0[0],ua0[1]-.030,ua0[2]-.014],la=J['la'+s],ha=J['ha'+s],u=V.nz(V.sub(la,ua)),fd=V.nz(V.sub(ha,la));skin.add(K.tube(V.add(ua,u,-.004),V.add(la,u,-.01),[[0,.060],[.45,.066],[1,.052]]),SK,B['ub'+s]);skin.add(K.tube(V.add(la,fd,-.004),V.add(ha,fd,-.03),[[0,.052],[.35,.058],[1,.042]]),SK,B['la'+s])}
  legs({thigh:TR,tr:.082,boot:BT,cuffc:sd(BT,.2),shoe:BT,strap:sd(BT,-.3)});
  /* 大鐵鎚：柄朝下，鎚頭放在地上 */
  const h=hand(K,'L'),L=.44,R=(a,b,r0,r1,c,p=cloth)=>p.add(cap(h.q(...a),h.q(...b),r0,r1,10),c,h.b);R([0,-L,0],[0,.075,0],.0125,.0145,'#9a6a40');for(const y of[-.06,-.04,.04,.06])R([0,y-.005,0],[0,y+.005,0],.0158,.0158,AP2);R([0,.078,0],[0,.088,0],.017,.017,GO,gear);
  gear.add(loft([-.115,-.105,-.040,.040,.105,.115].map(t=>h.q(t*.8,-L-.02,t*.6)),t=>{const r=[.050,.062,.056,.056,.062,.050][Math.round(t*5)];return[r,r]},()=>h.ax[1],8),ST,h.b);gear.add(loft([-.030,.030].map(t=>h.q(t*.8,-L-.02,t*.6)),()=>[.061,.061],()=>h.ax[1],8),GO,h.b)}};

/* ==================== 12 小旅伴 布布：最小的一位，熊耳毛帽、雲朵斗篷、比人還大的包袱 ==================== */
VAR[12]={tw:.62,ts:.56,ll:.38,al:.50,hd:1.0,R1:[.140,.134,.146],C2:[0,-.060,.044],R2:[.120,.094,.100],eye:{s:'iris',w:54,h:72,az:28,el:-15,c:'#4f9fd8',r:.05,bw:1,bi:4,bo:2,mo:'cat'},hc:'#b87a40',sk:'#fddcc4',
 hair(K){const {shell,tuft,qa,hair,cloth,grid,sph,B,ell,lerp,cap,sd,fab}=K,HT='#7fbfe8',CR='#fbf3e2';shell(az=>70+36*ss(20,70,qa(az))+18*ss(100,150,qa(az)),1.05);
  for(let a=76;a<=284;a+=16)tuft(a,18,a+4,-40-6*Math.cos(a*.4),.046,.10,1.05,.5);[[-52,-2],[-36,6],[-20,-2],[-4,7],[12,0],[28,7],[44,0],[56,-4]].forEach(([a,e],i)=>tuft(a*.75,38,a,e-3,.040,.05,1.055+(i%2)*.008,.4));for(const s of[-1,1])tuft(s*64,30,s*74,-38,.032,.07,1.06);
  /* 毛線帽：直條紋、捲邊、兩顆熊耳朵 */
  cloth.add(grid(72,16,(u,v)=>{const az=u*360,e=lerp(13,89.9,v);return sph(az,e+4*ss(60,150,qa(az))*(1-v),1.17+.030*Math.sin(Math.PI*v)+.007*Math.cos(az*D*24)*(1-v))},1),HT,B.head);cloth.add(grid(60,9,(u,v)=>{const az=u*360,b=v*Math.PI*2;return sph(az,13+6*Math.sin(b)+4*ss(60,150,qa(az)),1.20+.035*Math.cos(b)+.005*Math.cos(az*D*30))},1),CR,B.head);
  for(const s of[-1,1]){const o=sph(s*78,54,1.27);cloth.add(ell(o,[.050,.050,.034],14),HT,B.head);cloth.add(ell([o[0]+s*.002,o[1]+.002,o[2]+.020],[.031,.031,.022],12),'#f6b6b0',B.head)}
  /* 帽子正面別一片小雲 */{const o=sph(26,15,1.255);for(const [x,y,r] of[[-.022,0,.013],[0,.008,.018],[.022,0,.013]])cloth.add(ell([o[0]+x,o[1]+y,o[2]+.004],[r,r*.95,.009],8),'#ffffff',B.head)}},
 wear(K){const {lathe,fab,body,FULL,cloth,gear,flow,ell,cap,ringY,arms,legs,sd,GO,B,J,loft,TW,TS,zc,prof,pelvis,scarf}=K,CP='#8fcbee',CP2='#5b9ccb',CR='#fbf3e2',TR='#5b6a92',BT='#a8683e',PK='#d99a4e';
  lathe(-.13,.60,0,FULL,.004,fab(CR,40,[0,.5]),body,32,26,1,(a,y)=>.030*ss(.06,-.13,y));lathe(-.142,-.118,0,FULL,.007,PK,B.hip,32,3,1,()=>.030);pelvis(TR);
  const yb=a=>.13+.020*Math.cos(a*2),q=cape(K,yb,.085,[[0,1,.012,fab(CP,44,[.1,.6]),16],[-.03,.045,.017,CR,3]],7);
  /* 斗篷上的雲 */
  for(const [a,t] of[[.62,.32],[-.62,.32],[1.9,.38],[-1.9,.38],[Math.PI,.30]]){const n=[Math.sin(a),0,Math.cos(a)],e=[Math.cos(a),0,-Math.sin(a)],p=q(a,t,.014);for(const [x,y,r] of[[-.030,0,.017],[-.008,.012,.024],[.020,.004,.020],[.040,-.004,.012]])cloth.add(ell([p[0]+e[0]*x/TW,p[1]+y/TS,p[2]+e[2]*x/TW],[(r*Math.abs(e[0])+.006)/TW,r/TS,(r*Math.abs(e[2])+.006)/TW],8),'#ffffff',body)}
  scarf('#f2a15a','#d9813c',.26);
  arms({up:CP,fore:CR,band:PK,hand:'#f6b46a'});legs({thigh:TR,tr:.074,wrap:CR,shoe:BT,strap:sd(BT,-.25)});
  /* 大包袱：圓滾滾的布包，上面捲一卷地圖和毯子，旁邊掛鍋子和鈴鐺 */
  {const zb=zc(.3)-.235/TW;cloth.add(ell([0,.30,zb],[.165/TW,.30,.125/TW],18),fab('#f0b45c',30,[0,.6]),B.chest);for(const s of[-1,1])cloth.add(loft([[0,.60,zb],[s*.10/TW,.52,zb-.095/TW],[s*.13/TW,.30,zb-.105/TW],[s*.08/TW,.06,zb-.07/TW]],()=>[.014/TW,.006/TW],()=>[0,0,-1],6),'#c97f35',B.chest);cloth.add(ell([0,.60,zb],[.034/TW,.040,.032/TW],10),'#c97f35',B.chest);for(const s of[-1,1])cloth.add(ell([s*.050/TW,.645,zb],[.046/TW,.040,.020/TW],10),'#f0b45c',B.chest);
   cloth.add(cap([-.19/TW,.66,zb+.085/TW],[.19/TW,.70,zb+.085/TW],.036,.036,12),CR,B.chest);for(const s of[-1,1])cloth.add(ell([s*.198/TW,.68+s*.02,zb+.085/TW],[.006/TW,.024,.024],8),'#d9c08e',B.chest);cloth.add(cap([-.02/TW,.68,zb+.085/TW],[.02/TW,.684,zb+.085/TW],.0385,.0385,12),'#c9504a',B.chest);
   /* 小鍋 */gear.add(ell([-.175/TW,.18,zb+.02/TW],[.018/TW,.075,.065/TW],12),'#9aa2ae',B.chest);gear.add(cap([-.175/TW,.25,zb+.02/TW],[-.175/TW,.36,zb+.02/TW],.008/TW,.008/TW,6),'#9aa2ae',B.chest);gear.add(ell([.17/TW,.10,zb+.03/TW],[.024/TW,.034,.024/TW],10),GO,B.chest);cloth.add(cap([.17/TW,.13,zb+.03/TW],[.15/TW,.24,zb+.02/TW],.004/TW,.004/TW,5),'#c97f35',B.chest)}
  /* 背帶在胸前打結 */for(const s of[-1,1])cloth.add(loft([[.25,.40],[.6,.47],[1.2,.55]].map(([a,y])=>on(K,s*a,y,.062)),()=>[.012/TW,.005/TW],i=>{const a=s*[.25,.6,1.2][i];return[Math.sin(a),.3,Math.cos(a)]},6),'#c97f35',B.chest)}};

/* ==================== 13 苔爺爺：守燈會的長老，帽子上長了苔和小菇，白鬍子一直到腰 ==================== */
VAR[13]={tw:.68,ts:.62,ll:.42,al:.56,hd:.90,gr:'L',R1:[.137,.136,.146],C2:[0,-.074,.050],R2:[.110,.094,.098],eye:{s:'ro',w:40,h:44,az:27,el:-14,sm:1,wr:1,nb:1},hc:'#eceae2',sk:'#f2c8a6',
 hair(K){const {shell,tuft,qa,hair,cloth,gear,grid,sph,B,ell,lerp,cap,sd,fab,HC,HC2,HC3,C,loft}=K,MO='#7d9a4c',MO2='#5c7a38';shell(az=>66+36*ss(20,70,qa(az))+20*ss(100,150,qa(az)),1.05);
  for(let a=70;a<=290;a+=18)tuft(a,14,a+3,-46,.048,.06,1.055,.5);
  /* 粗白眉，尾巴往下垂 */
  for(const s of[-1,1]){tuft(s*12,5,s*38,-1,.022,.0,1.03,.8,HC);tuft(s*30,2,s*48,-16,.017,.02,1.035,.8,HC2)}
  /* 八字鬍和長鬍子：長鬍子貼著胸前往下，分五束 */
  for(const s of[-1,1])tuft(s*2,-37,s*40,-52,.024,.05,1.02,.7,HC);
  beard(K,[[-70,-6,-56,-52,.032],[70,-6,56,-52,.032],[-52,-34,-34,-74,.036,.03],[52,-34,34,-74,.036,.03]]);
  const c=sph(0,-58,1.02);for(const [x,l,w,z,col] of[[-.046,.20,.038,0,HC3],[.046,.20,.038,0,HC2],[-.024,.28,.040,.014,HC],[.024,.27,.040,.012,HC3],[0,.33,.042,.026,HC2]])lock(K,[[x*1.0,c[1]+.02,c[2]-.02+z*.4],[x*1.35,c[1]-l*.40,c[2]+.030+z],[x*1.0,c[1]-l*.75,c[2]+.036+z],[x*.4,c[1]-l,c[2]+.020+z]],w,.55,col,hair,B.head);
  hair.add(ell([0,c[1]-.205,c[2]+.055],[.036,.014,.030],8),'#c9a050',B.head);
  /* 大帽子：帽簷寬、帽尖往後軟軟垂下，長滿苔 */
  const HTC=fab('#8a6a42',30,[.6,1.2]);cloth.add(grid(56,9,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI*2,r=.185+.075*Math.cos(b)+.010*Math.cos(a*5),y=.072+.018*Math.sin(b)-.030*Math.cos(b)*(1+.3*Math.cos(a*3));return[C[0]+Math.sin(a)*r,C[1]+y,C[2]+.008+Math.cos(a)*r]},1),HTC,B.head);
  {const P=[[0,.03,0],[0,.10,-.002],[0,.17,-.012],[.004,.235,-.045],[.012,.265,-.100],[.022,.250,-.150],[.030,.205,-.180]].map(q=>[C[0]+q[0],C[1]+q[1],C[2]+q[2]+.004]),R=[.172,.160,.125,.082,.054,.034,.018];cloth.add(loft(P,t=>{const r=R[Math.round(t*6)];return[r,r]},()=>[1,0,0],28),MO,B.head);cloth.add(ell(P[6],[.024,.026,.024],10),'#c9a050',B.head)}
  cloth.add(grid(48,4,(u,v)=>{const a=u*Math.PI*2,y=lerp(.056,.090,v),r=.172;return[C[0]+Math.sin(a)*r,C[1]+y,C[2]+.004+Math.cos(a)*r]},1),'#6b4a2e',B.head);
  /* 苔塊、小菇、一片蕨葉 */
  for(const [a,y,r,k] of[[30,.12,.150,.034],[75,.10,.158,.030],[130,.14,.142,.036],[200,.11,.155,.034],[250,.15,.136,.030],[320,.11,.155,.028],[350,.17,.118,.024],[60,.19,.108,.026]]){const n=[Math.sin(a*D),.25,Math.cos(a*D)];cloth.add(ell([C[0]+n[0]*r,C[1]+y,C[2]+n[2]*r-.006],[k,k*.62,k],10),k>.031?MO2:'#94b45c',B.head)}
  for(const [a,y,r,k] of[[-24,.105,.172,1],[-38,.098,.176,.72],[-14,.094,.180,.6]]){const x=C[0]+Math.sin(a*D)*r,z=C[2]+Math.cos(a*D)*r;cloth.add(cap([x,C[1]+y-.01,z],[x,C[1]+y+.034*k,z+.004],.0085*k,.0070*k,8),'#f6ead2',B.head);cloth.add(ell([x,C[1]+y+.040*k,z+.004],[.026*k,.018*k,.026*k],10),'#e08a4a',B.head);for(const [dx,dz] of[[-.010,.018],[.011,.016],[0,.024]])cloth.add(ell([x+dx*k,C[1]+y+.050*k-(dz>.02?.006*k:0),z+.004+dz*k*.8],[.0042*k,.0036*k,.0042*k],6),'#fff6e4',B.head)}},
 wear(K){const {lathe,fab,body,FULL,cloth,gear,ell,cap,ringY,arms,legs,sd,GO,B,J,loft,TW,TS,zc,prof,pelvis}=K,RB='#8c7a4e',RB2='#5f5232',LF='#6f8f46',LF2='#4f6f30',BT='#5a4632';
  lathe(-.02,.60,0,FULL,0,fab(RB,40,[0,.5]),body,32,24,1);pelvis(RB);const F=dress(K,-.46,.070,RB,RB2,'#c9b06a',6),f=(a,y)=>F(a,y)-prof(y);panel(K,-.44,.07,.16,.008,RB2,B.hip,f);panel(K,.05,.55,.14,.006,RB2,body);
  /* 草繩腰帶、垂下的繩結、一小罐燈苔油 */
  K.cloth.add(K.grid(60,9,(u,v)=>{const a=u*FULL,b=v*FULL,w=.110+.015*Math.cos(b)+.003*Math.cos(a*26+b);return[Math.sin(a)*w/TW,.062+.018*Math.sin(b)/TS,zc(.06)+Math.cos(a)*w*.82/TW]},1),'#d4b878',B.hip);{const p=on(K,-.42,.05,.022);for(const s of[-1,1])cloth.add(loft([p,[p[0]+s*.014/TW,p[1]-.10,p[2]+.022/TW],[p[0]+s*.020/TW,p[1]-.20-.03*s,p[2]+.034/TW]],()=>[.008/TW,.008/TW],()=>[0,0,1],6),'#d4b878',B.hip);cloth.add(ell(p,[.022/TW,.024,.014/TW],8),'#d4b878',B.hip)}
  {const p=on(K,.80,-.03,.044);gear.add(ell(p,[.036/TW,.046,.036/TW],12),'#8fc06a',B.hip);cloth.add(cap([p[0],p[1]+.040,p[2]],[p[0],p[1]+.062,p[2]],.016/TW,.016/TW,8),'#b08a5a',B.hip);cloth.add(cap([p[0],p[1]+.004,p[2]],[p[0],p[1]+.012,p[2]],.0375/TW,.0375/TW,12),'#d4b878',B.hip)}
  /* 葉子斗篷：兩層葉片，一片壓一片 */
  cape(K,a=>.36,.035,[[0,1,.010,fab(LF2,40,[.3,.6]),12]],8);
  for(const [n,y0,y1,k,c0,c1] of[[14,.42,.20,.052,LF2,'#5f8238'],[12,.56,.34,.026,LF,'#86a654']])for(let i=0;i<n;i++){const a=(i+(n===12?.5:0))/n*FULL,P=[];for(let j=0;j<8;j++){const t=j/7,y=K.lerp(y0,y1,t),r=prof(Math.max(y,.30))+k*(.35+.9*t);P.push([Math.sin(a)*r/TW,y,zc(y)+Math.cos(a)*r*.82/TW])}const w=n===14?.044:.046;cloth.add(loft(P,t=>[w/TW*Math.pow(Math.sin(Math.PI*(.18+.80*t)),.75)+.0004,.006/TW],()=>[Math.sin(a),.25,Math.cos(a)],8),i%2?c0:c1,body);cloth.add(loft(P.slice(1,7).map(p=>V.add(p,[Math.sin(a),.2,Math.cos(a)],.0072/TW)),()=>[.0022/TW,.0018/TW],()=>[Math.sin(a),.25,Math.cos(a)],5),sd(c0,-.2),body)}
  ringY(.578,.056,.018,'#c9b06a',B.chest,1.1);
  arms({up:LF2,fore:RB,wide:1,trim:'#c9b06a'});legs({thigh:RB,tr:.054,boot:BT,shoe:BT});
  /* 彎木杖，頂端掛一盞小燈 */
  const h=hand(K,'L'),R=(a,b,r0,r1,c,p=cloth)=>p.add(cap(h.q(...a),h.q(...b),r0,r1,10),c,h.b),Q=[];{const S=[[0,-.47],[.008,-.22],[-.004,0],[.008,.22],[.004,.40],[.030,.50],[.085,.54],[.135,.50]];for(let i=0;i<=28;i++){const u=i/28*6.999,k=u|0,f=ss(0,1,u-k);Q.push(h.q(K.lerp(S[k][0],S[k+1][0],u-k),K.lerp(S[k][1],S[k+1][1],u-k),0))}}cloth.add(loft(Q,t=>[.0155-.004*t,.0155-.004*t],()=>h.ax[2],8),'#8a6240',h.b);
  R([.135,.50,0],[.135,.462,0],.003,.003,'#5a3a26');R([.135,.462,0],[.135,.448,0],.014,.030,GO,gear);gear.add(ell(h.q(.135,.408,0),[.034,.034,.034],12),'#ffd977',h.b);R([.135,.378,0],[.135,.366,0],.028,.022,GO,gear);cloth.add(ell(h.q(-.004,.20,.012),[.018,.022,.018],8),'#7d9a4c',h.b);cloth.add(ell(h.q(.012,.17,-.010),[.014,.018,.014],8),'#94b45c',h.b)}};

/* ==================== 14 櫻緣：渡船商會，價錢寫清楚、算盤不離手 ==================== */
VAR[14]={tw:.55,ts:.66,ll:.53,al:.58,hd:.86,gr:'L',R1:[.135,.140,.145],C2:[0,-.080,.050],R2:[.098,.096,.094],eye:{s:'iris',w:52,h:64,az:27,el:-14,c:'#b0587a',r:-.06,la:1,bw:.9,bi:1,bo:2,mo:'smirk'},hc:'#4e1c3e',sk:'#fde4d4',
 hair(K){const {shell,tuft,qa,hair,cloth,sph,B,ell,cap,HC,HC2,HC3,C,GO,loft}=K;shell(az=>56+46*ss(20,80,qa(az))+34*ss(100,150,qa(az)),1.07);
  for(let a=84;a<=276;a+=16)tuft(a,44,150+(a-180)*.45,-46,.050,0,1.065,.42);
  [[-34,14],[-50,6],[-64,-8],[-74,-24]].forEach(([a,e],i)=>tuft(18-i*3,74-i*2,a,e,.044,.01,1.074+(3-i)*.007,.36));[[34,12],[50,2],[64,-14]].forEach(([a,e],i)=>tuft(22+i*2,74-i*2,a,e,.042,.01,1.074+(2-i)*.007,.36));
  /* 臉旁兩條長鬢髮 */
  for(const s of[-1,1]){const o=sph(s*70,-2,1.09);lock(K,[o,[o[0]+s*.012,o[1]-.10,o[2]+.012],[o[0]+s*.004,o[1]-.19,o[2]+.020],[o[0]-s*.010,o[1]-.25,o[2]+.014]],.022,.6,HC2,hair,B.head)}
  /* 低髮髻放在一邊，插一枝櫻花 */
  const o=sph(146,-22,1.34);hair.add(ell(o,[.070,.064,.066],14),HC,B.head);for(let i=0;i<5;i++){const q=i/5*Math.PI*2,P=[];for(let j=0;j<8;j++){const t=j/7,b=q+t*1.6,r=Math.sin(Math.PI*(.12+.76*t));P.push([o[0]+Math.cos(b)*.072*r,o[1]+.066*Math.cos(Math.PI*(.12+.76*t)),o[2]+Math.sin(b)*.068*r])}hair.add(loft(P,t=>[.014*Math.sin(Math.PI*(.1+.8*t))+.002,.006],j=>V.sub(P[j],o),6),i%2?HC2:HC3,B.head)}
  for(const [az,el,r,c] of[[74,30,.036,'#f6a8ba'],[92,20,.030,'#fbd0d8'],[60,40,.026,'#fbd0d8']]){const p=sph(az,el,1.19);flower(K,p,V.nz(V.sub(p,C)),r,c,'#f3c04e',B.head,cloth)}
  {const p=sph(92,14,1.20);for(const [d,l] of[[0,.075],[.016,.055]]){cloth.add(cap([p[0],p[1],p[2]-d],[p[0]+.004,p[1]-l,p[2]-d],.0026,.0026,5),GO,B.head);cloth.add(ell([p[0]+.004,p[1]-l-.010,p[2]-d],[.010,.012,.010],8),'#f6a8ba',B.head)}}},
 wear(K){const {lathe,fab,body,FULL,cloth,gear,flow,ell,cap,ringY,arms,legs,sd,GO,B,J,loft,TW,TS,zc,prof,pelvis,grid,lerp}=K,JK='#f2b7c2',JK2='#d9859a',IN='#fff6ee',SK2='#46548c',SA='#3a3f6e',SH='#7a4a3c';
  lathe(-.02,.60,0,FULL,0,fab(JK,40,[0,.5]),body,32,24,1);pelvis(SK2);const F=dress(K,-.46,.060,SK2,'#f2b7c2','#f2b7c2',10),f=(a,y)=>F(a,y)-prof(y);
  /* 裙襬上飄著花瓣 */
  for(const [a,y,r] of[[.35,-.30,.018],[.62,-.22,.014],[-.30,-.35,.017],[-.72,-.26,.015],[1.4,-.32,.017],[-1.4,-.30,.017],[2.4,-.33,.018],[-2.3,-.25,.015],[3.1,-.31,.016],[-.05,-.24,.012]]){disc(K,a,y,.008+f(a,y),r,'#f9cdd5',B.hip,.7)}
  /* 交領：左右衣襟斜斜疊在一起，露出一圈白裡 */
  for(const [s,o,c,w] of[[1,.006,IN,.030],[1,.010,JK2,.020],[-1,.012,IN,.030],[-1,.016,JK2,.020]]){const P=[];for(let i=0;i<12;i++){const t=i/11,a=s*lerp(1.0,-.55,t),y=lerp(.575,.17,t);P.push(on(K,a,y,o+(w>.025?.0:.002)))}const Q=w>.025?P:P.map(p=>[p[0]+s*.026/TW,p[1]-.010,p[2]]);cloth.add(loft(Q,()=>[w/TW*.75,.005/TW],i=>[Math.sin(s*lerp(1.0,-.55,i/11)),0,Math.cos(s*lerp(1.0,-.55,i/11))],8),c,body)}
  ringY(.588,.050,.014,IN,B.chest,1.5);ringY(.578,.060,.012,JK2,B.chest,1.3);
  /* 寬腰帶、金繩、背後的大蝴蝶結 */
  lathe(.045,.185,0,FULL,.014,fab(SA,40,[.05,.2]),body,32,6,1);for(const y of[.050,.180])lathe(y-.006,y+.006,0,FULL,.017,'#f2b7c2',body,32,2,1);ringY(.115,.117,.006,GO,body,1.2);cloth.add(ell(on(K,0,.115,.024),[.020/TW,.018,.010/TW],8),'#f6a8ba',body);gear.add(ell(on(K,0,.115,.032),[.008/TW,.008,.006/TW],8),GO,body);
  {const z=zc(.12)-.125/TW;for(const s of[-1,1]){cloth.add(ell([s*.085/TW,.155,z-.022/TW],[.082/TW,.068,.032/TW],12),SA,B.spine);cloth.add(ell([s*.088/TW,.155,z-.034/TW],[.056/TW,.042,.028/TW],10),'#5a64a0',B.spine);flow.add(loft([[s*.02/TW,.12,z-.02/TW],[s*.055/TW,-.02,z-.040/TW],[s*.075/TW,-.20,z-.060/TW]],t=>[(.030+.012*t)/TW,.006/TW],()=>[0,0,-1],8),SA,B.spine)}cloth.add(ell([0,.145,z-.030/TW],[.030/TW,.040,.030/TW],10),'#f2b7c2',B.spine)}
  arms({up:JK,fore:JK,wide:1,trim:IN});for(const s of['L','R']){const la=J['la'+s],ha=J['ha'+s],d=V.nz(V.sub(ha,la));/* 袖口垂下的袖袋 */cloth.add(ell(V.add(V.add(la,d,.13),[0,-1,0],.050),[.062,.058,.050],12),JK,B['la'+s])}
  legs({thigh:SK2,tr:.052,wrap:'#fff6ee',shoe:SH});
  /* 算盤 */
  const h=hand(K,'L'),q=(x,y,z)=>h.q(-.055+y*.96+x*.27,.050-x*.93+y*.27,.030+x*.24-z),R=(a,b,r,c,p=cloth)=>p.add(cap(a,b,r,r,6),c,h.b),W=.150,H=.058;for(const s of[-1,1]){R(q(s*H,-W,0),q(s*H,W,0),.010,'#7a4a2c');R(q(-H,s*W,0),q(H,s*W,0),.010,'#7a4a2c')}R(q(.022,-W,0),q(.022,W,0),.006,'#7a4a2c');for(let i=0;i<7;i++){const y=(i-3)*.040;R(q(-H,y,0),q(H,y,0),.0025,'#d9b98a');for(const x of[-.044,-.028,-.012+(i%3===0?.014:0),.040])cloth.add(ell(q(x,y,0),[.014,.014,.014],7),i%2?'#f6a8ba':'#e07a8e',h.b)}}};

/* ==================== 15 赤鈴：赤岩工坊的大師傅，阿鎚的姊姊，耳邊掛著紅鈴 ==================== */
VAR[15]={tw:.57,ts:.68,ll:.57,al:.60,hd:.83,R1:[.134,.140,.145],C2:[0,-.084,.050],R2:[.097,.098,.094],eye:{s:'iris',w:50,h:60,az:27,el:-13,c:'#d8862e',r:-.12,la:1,bw:1.6,bi:-4,bo:3,bc:'rgba(110,46,28,.95)',mo:'smirk'},hc:'#a8482c',sk:'#f2c29c',
 hair(K){const {shell,tuft,qa,hair,cloth,gear,pony,grid,sph,B,ell,cap,lerp,HC,HC2,HC3,sd,GO,loft}=K,BD='#3a3438';shell(az=>52+48*ss(20,80,qa(az))+36*ss(100,150,qa(az)),1.07);
  for(let a=78;a<=282;a+=17)tuft(a,-40,180+(a-180)*.35,52,.052,0,1.06,.42);
  /* 往上撥的瀏海，兩邊各垂一束 */
  [[-48,26],[-30,38],[-12,30],[8,40],[26,30],[44,36]].forEach(([a,e],i)=>tuft(a*.5,58,a,e-14,.040,.05,1.07+(i%2)*.010,.4));for(const s of[-1,1]){tuft(s*58,40,s*70,-34,.026,.08,1.075);tuft(s*52,44,s*60,-8,.022,.08,1.085)}
  hair.add(grid(48,5,(u,v)=>{const az=u*360;return sph(az,lerp(22,33,v)+8*ss(60,150,qa(az)),1.165+.010*Math.sin(v*Math.PI))},1),BD,B.head);{const o=sph(0,27,1.20);gear.add(ell(o,[.022,.017,.012],8),'#ff9a3c',B.head);gear.add(cap([o[0]-.024,o[1],o[2]-.006],[o[0]+.024,o[1],o[2]-.006],.0045,.0045,6),GO,B.head)}
  /* 高馬尾：五大束往後甩 */
  const o=sph(180,58,1.18);hair.add(ell(o,[.036,.036,.036],10),'#c23b34',B.head);for(const [x,l,w,z,c] of[[0,.42,.056,-.12,HC],[-.045,.36,.046,-.10,HC2],[.045,.36,.046,-.10,HC3],[-.022,.30,.042,-.15,HC3],[.022,.32,.042,-.15,HC2]])lock(K,[o,[o[0]+x*.9,o[1]+.045,o[2]+z*.62],[o[0]+x*1.5,o[1]-l*.35,o[2]+z],[o[0]+x*1.3,o[1]-l*.75,o[2]+z*.95],[o[0]+x*.6,o[1]-l,o[2]+z*.60]],w,.8,c,pony,B.head);
  /* 紅鈴耳環 */
  for(const s of[-1,1]){const p=sph(s*86,-34,1.10);gear.add(cap(p,[p[0]+s*.004,p[1]-.022,p[2]],.0026,.0026,5),GO,B.head);gear.add(ell([p[0]+s*.004,p[1]-.040,p[2]],[.019,.020,.019],10),'#d8392f',B.head);gear.add(ell([p[0]+s*.004,p[1]-.042,p[2]],[.0205,.0045,.0205],8),GO,B.head)}},
 wear(K){const {lathe,fab,body,FULL,cloth,gear,flow,ell,cap,ringY,arms,legs,sd,GO,B,J,loft,TW,TS,zc,prof,pelvis,fold,skin,SK,grid,lerp,scarf}=K,TP='#3d3a44',CR='#c23b34',CR2='#8c2622',TR='#c09a6c',BT='#5a3a2c',LT='#7a4a2e';
  lathe(-.02,.56,0,FULL,0,fab(TP,40,[0,.5]),body,32,24,1);ringY(.555,.052,.010,CR,B.chest,1.3);for(const [s,y] of[[1,.38],[1,.28],[1,.18]])for(const q of[-1,1])cloth.add(cap(on(K,q*.13,y,.006),on(K,-q*.13,y+.045,.006),.0045/TW*.7,.0045/TW*.7,5),CR,body);
  /* 皮胸甲只有左邊，斜背帶 */
  cloth.add(grid(44,3,(u,v)=>{const a=u*FULL,y=.33-.20*Math.sin(a)+(v-.5)*.040,w=prof(y)+.010;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]},1),LT,body);gear.add(ell(on(K,.35,.262,.014),[.018/TW,.020,.008/TW],8),GO,body);
  pelvis(TR);
  /* 外套脫下來綁在腰上：後面一大片、前面袖子打結 */
  lathe(-.34,.075,.95,FULL-.95,.016,fab(CR,40,[-.3,.05]),B.hip,40,16,0,(a,y)=>.012*ss(.05,-.03,y)+(.040+.012*Math.cos(a*8))*ss(.06,-.34,y));lathe(-.354,-.326,.95,FULL-.95,.014,'#f0c27a',B.hip,40,3,0,(a,y)=>.040+.012*Math.cos(a*8));for(const a of[1.6,2.4,3.14,3.9,4.7])fold(a,.03,-.26,(a,y)=>prof(y)+.012+(.040+.012*Math.cos(a*8))*ss(.06,-.34,y),CR2,B.hip,0,.007);
  ringY(.072,.110,.024,CR,B.hip,1.5);{const p=on(K,-.12,.060,.036);cloth.add(ell(p,[.036/TW,.034,.022/TW],10),CR2,B.hip);for(const s of[-1,1])cloth.add(loft([p,[p[0]+s*.034/TW,p[1]-.09,p[2]+.012/TW],[p[0]+s*.046/TW,p[1]-.21+.03*s,p[2]+.014/TW]],t=>[(.026+.010*t)/TW,.014/TW],()=>[0,0,1],8),CR,B.hip)}
  /* 鑿子腰包 */
  {const p=on(K,1.25,.0,.050);cloth.add(ell(p,[.026/TW,.060,.050/TW],10),LT,B.hip);for(const [z,c,g] of[[-.022,'#9aa2ae',1],[0,'#e0a050',0],[.022,'#9aa2ae',1]])(g?gear:cloth).add(cap([p[0]+.004,p[1]+.03,p[2]+z/TW],[p[0]+.010,p[1]+.105,p[2]+z/TW],.0085/TW,.0105/TW,8),c,B.hip)}
  /* 橘色小晶石項鍊 */
  gear.add(ell(on(K,0,.455,.016),[.014/TW,.024,.010/TW],6),'#ff9a3c',body);
  arms({up:null,fore:null,band:LT,hand:'#7a4a2e',trim:GO});for(const s of['L']){const la=J['la'+s],ha=J['ha'+s],d=V.nz(V.sub(ha,la));cloth.add(cap(V.add(la,d,.02),V.add(ha,d,-.05),.053,.048,14),LT,B['la'+s]);for(const t of[.05,.09,.13])cloth.add(cap(V.add(la,d,t),V.add(la,d,t+.008),.0545,.0545,12),sd(LT,-.3),B['la'+s])}
  legs({thigh:TR,tr:.064,boot:BT,cuffc:CR,shoe:BT,strap:sd(BT,-.3)})}};

/* ==================== 16 白榆：聽雪祠的人，每天把天空的顏色記進本子裡 ==================== */
VAR[16]={tw:.53,ts:.68,ll:.55,al:.58,hd:.85,gr:'L',R1:[.134,.141,.145],C2:[0,-.082,.050],R2:[.097,.097,.094],eye:{s:'calm',w:50,h:62,az:27,el:-15,c:'#6fb2e0',r:.04,la:1,bw:.8,bo:-2,bc:'rgba(130,140,170,.9)'},hc:'#dfe8fb',sk:'#fdeae0',
 hair(K){const {shell,tuft,qa,hair,cloth,gear,sph,B,ell,cap,HC,HC2,HC3,C}=K;shell(az=>62+44*ss(20,75,qa(az))+24*ss(100,150,qa(az)),1.075);
  for(let a=80;a<=280;a+=20)tuft(a,60,a,-36,.060,-.01,1.075,.45);
  /* 齊瀏海、齊下巴的短鬢，後面長直髮到腰 */
  [-46,-33,-20,-7,6,19,32,45].forEach((a,i)=>tuft(a*.6,76,a,1+2*Math.cos(a*.1),.044,-.004,1.078+(i%2)*.007,.40));for(const s of[-1,1]){tuft(s*56,52,s*66,-44,.040,-.01,1.085,.45);tuft(s*64,52,s*80,-46,.044,-.01,1.080,.45)}
  for(let i=0;i<9;i++){const a=(100+i*20),o=sph(a,-14,1.06),n=[Math.sin(a*D),0,Math.cos(a*D)],l=.44+.03*(i%2)+.05*Math.sin((i/8)*Math.PI);lock(K,[o,[o[0]+n[0]*.012,o[1]-l*.35,o[2]+n[2]*.030-.010],[o[0]*1.05,o[1]-l*.72,o[2]-.030],[o[0]*.95,o[1]-l,o[2]-.024]],.044,.5,[HC,HC2,HC3][i%3],hair,B.head)}
  /* 雪花髮飾和兩條淡紫緞帶 */
  {const p=sph(58,24,1.25),n=V.nz(V.sub(p,C)),e1=V.nz(V.cr([0,1,0],n)),e2=V.cr(n,e1);for(let i=0;i<6;i++){const q=i/6*Math.PI*2,d=V.add([e1[0]*Math.cos(q),e1[1]*Math.cos(q),e1[2]*Math.cos(q)],e2,Math.sin(q));gear.add(cap(p,V.add(p,d,.042),.0050,.0034,6),'#cfe6fa',B.head);for(const s of[-1,1]){const z=V.add(p,d,.024),g=V.add([d[0]*.6,d[1]*.6,d[2]*.6],V.cr(n,d),s*.8);gear.add(cap(z,V.add(z,g,.016),.0032,.0024,5),'#cfe6fa',B.head)}}gear.add(ell(V.add(p,n,.004),[.010,.010,.010],8),'#8fb8f0',B.head);for(const s of[0,1])cloth.add(K.loft([p,[p[0]+.012+s*.012,p[1]-.07,p[2]-.010-s*.014],[p[0]+.008+s*.018,p[1]-.15-s*.03,p[2]-.012-s*.018]],()=>[.009,.0025],()=>n,6),s?'#a99bd8':'#c8bdec',B.head)}},
 wear(K){const {lathe,body,FULL,cloth,gear,flow,ell,cap,ringY,arms,legs,sd,GO,B,J,loft,TW,TS,zc,prof,pelvis,fold,fab,lerp}=K,CO='#eef2fa',BL='#9dbfe6',LV='#a99bd8',LV2='#7f70b8',BT='#8a93ae',SI='#b9c2d0';
  /* 長外衣：白色往下慢慢變成雪天的藍 */
  const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),c0=hx(CO),c1=hx(BL),snow=(x,y)=>{const k=ss(-.16,-.50,y);return c0.map((v,i)=>Math.round(lerp(v,c1[i],k)))};
  lathe(-.02,.60,0,FULL,0,fab(CO,40,[0,.5]),body,32,24,1);pelvis(CO);const f=FL(.072,-.52,6),F=(a,y)=>prof(y)+.005+f(a,y);lathe(-.52,.07,0,FULL,.004,snow,B.hip,56,24,1,f);lathe(-.534,-.508,0,FULL,.009,'#ffffff',B.hip,56,3,1,f);for(let i=0;i<6;i++)fold((2*i+1)*Math.PI/6,.03,-.42,F,'#b8c4dc',B.hip,0,.0075);
  panel(K,-.51,.07,.11,.008,LV,B.hip,f);panel(K,.05,.56,.09,.006,LV,body);for(const s of[-1,1]){K.lathe(-.51,.07,s*.125-.014,s*.125+.014,.010,SI,B.hip,3,18,0,f);K.lathe(.05,.55,s*.105-.012,s*.105+.012,.008,SI,body,3,16,0)}
  /* 下襬的小雪點 */
  for(let i=0;i<16;i++){const a=.4+i/16*(FULL-.8),y=-.34-.10*((i*7%5)/5),r=.006+.003*(i%3);disc(K,a,y,.008+f(a,y),r,'#ffffff',B.hip)}
  ringY(.085,.108,.018,LV2,B.spine,1.6);gear.add(ell([0,.085,zc(.085)+.120*.82/TW],[.018/TW,.022,.009/TW],8),'#cfe6fa',B.spine);for(const s of[-1,1])flow.add(loft([on(K,Math.PI+s*.1,.07,.026),on(K,Math.PI+s*.18,-.10,.075),on(K,Math.PI+s*.22,-.30,.110)],t=>[(.020+.008*t)/TW,.005/TW],()=>[0,0,-1],8),s>0?LV:LV2,B.spine);
  /* 毛領短披肩 */
  cape(K,a=>.36-.03*Math.cos(a),.036,[[0,1,.012,fab('#d8e4f6',44,[.3,.6]),12],[-.05,.05,.017,'#ffffff',3],[.12,.15,.0145,LV,2]],8);
  for(let i=0;i<18;i++){const a=i/18*FULL,r=.074+.006*(i%2);cloth.add(ell([Math.sin(a)*r/TW,.572-.012*Math.cos(a)+.004*(i%2),zc(.57)+Math.cos(a)*r*.86/TW],[.030/TW,.036,.030/TW],9),i%2?'#ffffff':'#f0f4fb',B.chest)}
  gear.add(ell(on(K,0,.500,.056),[.017/TW,.020,.010/TW],8),'#8fb8f0',body);
  arms({up:'#d8e4f6',fore:CO,wide:1,trim:LV});for(const s of['L','R']){const la=J['la'+s],ha=J['ha'+s],d=V.nz(V.sub(ha,la)),p=V.add(ha,d,-.028);for(let i=0;i<9;i++){const q=i/9*FULL,e1=V.nz(V.cr(d,[0,0,1])),e2=V.cr(d,e1);cloth.add(ell(V.add(V.add(p,e1,Math.cos(q)*.056),e2,Math.sin(q)*.056),[.020,.020,.020],7),'#ffffff',B['la'+s])}}
  legs({thigh:CO,tr:.052,boot:BT,cuffc:'#ffffff',shoe:BT});
  /* 記天空顏色的本子：封面深藍、一排彩色書籤 */
  const h=hand(K,'L'),q=(x,y,z)=>h.q(-.050+x*.98+y*.10,.035+y*.95-x*.10-z*.25,.040-z+y*-.25),slab=(x0,x1,y0,y1,z0,z1,c)=>{const P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],p=[],fc=[];for(const g of[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]]){const b=p.length/3;g.forEach(i=>p.push(...q(...P[i])));fc.push(b,b+1,b+2,b,b+2,b+3)}cloth.add({p,f:fc},c,h.b)};
  slab(-.075,.085,-.105,.105,.002,.010,'#4a5a94');slab(-.068,.078,-.098,.098,-.024,.002,'#fbf6ea');slab(-.075,.085,-.105,.105,-.032,-.024,'#4a5a94');slab(-.079,-.072,-.105,.105,-.032,.010,'#38457a');gear.add(ell(q(.005,0,-.030),[.022,.022,.012],8),'#cfe6fa',h.b);['#f49a6a','#f6d26a','#8fd0b0','#7fb4ea','#b79be0'].forEach((c,i)=>slab(.078,.104+.006*(i%2),-.080+i*.036,-.060+i*.036,-.016,-.010,c))}};

/* ---------- 站姿：底子是法師的站立，手和重心照每個人擺 ---------- */
const PO={
 10:{pit:7,L:{u:[.30,-.90,.24],f:[-.62,-.10,.78],c:.4},R:{u:[.30,-.90,.24],f:[-.62,-.16,.78],c:.4}},
 11:{pit:0,L:{u:[.62,-.78,.12],f:[.18,-.40,.90],c:1},R:{u:[.72,-.66,-.22],f:[-.40,-.62,.42],c:.9}},
 12:{pit:-2,L:{u:[.66,-.52,.20],f:[.30,.92,.24],c:-.1},R:{u:[.56,-.82,.05],f:[.20,-.70,.60],c:.4},wave:1},
 13:{pit:7,L:{u:[.42,-.84,.30],f:[.22,-.12,.96],c:1},R:{u:[.34,-.92,.10],f:[-.30,-.50,.80],c:.5}},
 14:{pit:0,L:{u:[.38,-.90,.20],f:[-.10,.10,.98],c:1},R:{u:[.40,-.88,.16],f:[-.50,.30,.80],c:.2}},
 15:{pit:-2,L:{u:[.74,-.62,-.24],f:[-.62,-.56,.44],c:.9},R:{u:[.74,-.62,-.24],f:[-.62,-.56,.44],c:.9}},
 16:{pit:0,L:{u:[.34,-.92,.20],f:[-.30,.16,.94],c:1},R:{u:[.34,-.92,.18],f:[-.56,.06,.82],c:.3}}};
function idle(cv,t){const q=PO[cv],T=[4.2,3.6,2.4,4.6,3.6,3.2,4.4][cv-10],u=(t/T+cv*.137)%1,b=Math.sin(u*Math.PI*2),P=A.moves.job.mage.idle(u,0),K=P.K=P.K.slice();K[6]+=q.pit*D;K[9]-=q.pit*.8*D;K[10]=(K[10]||0);
  const nz=V.nz,g=(s,k)=>({u:nz([q[s].u[0],q[s].u[1],q[s].u[2]+.015*b*k]),f:nz([q[s].f[0]+(q.wave&&s==='L'?.32*Math.sin(t*5.2):0),q[s].f[1]+.012*b,q[s].f[2]]),c:q[s].c});P.ar={L:g('L',1),R:g('R',-1)};P.ex=t%(3.3+cv*.17)<.14&&!VAR[cv].eye.sm?'blink':cv===12?(t%9<2.6?'smile':'normal'):'normal';return P}
A.chibi.folk={idle,PO};
})();
