/* ===== 可愛版人物（三）：二轉的四套外型 =====
   cv 20 燈壁衛士、21 晨斬劍豪（劍士的二轉，頭髮和臉沿用 cv 3）；22 星霧術士、23 織紋術士（法師的二轉，沿用 cv 5）。
   只寫衣服；手上的武器是手持物 92～95（另一個檔）。骨架比例和一轉相同，動作可以直接共用。 */
(()=>{
const A=window.AV3_,{V,ss}=A,VAR=A.chibi.VAR;
/* 披風：下緣高度 y0(a)、張開多少 fl(a)；a＝0 是正面、π 是背後 */
function cape(K,y0,fl,col,trim,nf,fc){const {cloth,grid,loft,FULL,prof,zc,lerp,TW,body,fab,sd}=K,cw=(a,t)=>prof(Math.max(lerp(y0(a),.585,t),.34))+.024+fl(a)*(1-t),pt=(a,t,off)=>{const y=lerp(y0(a),.585,t),w=cw(a,t)+off;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]};
  cloth.add(grid(64,16,(u,v)=>pt(u*FULL,v,.012),1),fab(col,44,[.1,.6]),body);cloth.add(grid(64,3,(u,v)=>pt(u*FULL,lerp(-.04,.04,v),.016),1),trim,body);
  for(let k=0;k<nf;k++){const a=(k+.5)*FULL/nf,P=[];for(let i=0;i<8;i++)P.push(pt(a,.10+.60*i/7,.014));cloth.add(loft(P,t=>[(.005*Math.pow(Math.sin(Math.PI*t),.7)+.0004)/TW,.002/TW],()=>[Math.sin(a),.4,Math.cos(a)],6),fc||sd(col,-.24),body)}}
const job=(n,b,wear)=>{VAR[n]=Object.assign({},VAR[b],{hs:b,wear})};
/* ---------- 20 燈壁衛士：藍白重甲，兩邊肩甲、胸甲上一盞燈徽、四片裙甲 ---------- */
job(20,3,K=>{const {cloth,grid,ell,B,J,V,GO,sd,fab,TW,TS,zc,body,prof,lathe,FULL,fold,ringY,arms,legs,pelvis,lerp,onS,zig,dots,strap}=K,PL0='#cfd8e6',PL=fab(PL0,40,[.1,.56],.2),PL2='#b9c2d0',NV='#2f4a8a',NV2='#223668',LAMP='#ffe08a',LE='#6a4a32';
  lathe(-.02,.60,0,FULL,0,fab(NV,40,[0,.5]),body,32,24,1);
  lathe(.13,.555,0,FULL,.012,PL,body,32,18,1,(a,y)=>.014*Math.exp(-Math.pow((y-.40)/.10,2))*(.6+.4*Math.cos(a)));lathe(.118,.134,0,FULL,.016,GO,body,32,3,1);ringY(.572,.058,.020,PL2,B.chest,1.2);ringY(.592,.054,.005,GO,B.chest,1);
  cloth.add(ell([0,.42,zc(.42)+(prof(.42)+.028)*.82/TW],[.030/TW,.036,.010/TW],10),GO,body);cloth.add(ell([0,.42,zc(.42)+(prof(.42)+.034)*.82/TW],[.018/TW,.024,.008/TW],8),LAMP,body);
  for(const s of[-1,1]){fold(s*.55,.52,.20,(a,y)=>prof(y)+.016,PL2,body,s*.15,.004);fold(Math.PI+s*.5,.50,.20,(a,y)=>prof(y)+.014,PL2,body,-s*.12,.004)}
  pelvis(NV2);ringY(.085,.110,.014,LE,B.spine,1.6);cloth.add(ell([0,.085,zc(.085)+.114*.82/TW],[.024/TW,.028/TS,.010/TW],8),GO,B.spine);
  for(const [a0,a1] of[[.62,2.30],[2.55,FULL-2.55],[FULL-2.30,FULL-.62]]){lathe(-.15,.07,a0,a1,.010,PL,B.hip,12,8,0,(a,y)=>.030*ss(.07,-.15,y));lathe(-.165,-.145,a0,a1,.013,NV,B.hip,12,3,0,()=>.030);lathe(-.064,-.056,a0,a1,.0115,PL2,B.hip,12,2,0,()=>.030*ss(.07,-.15,-.06))}
  /* 前面一片藍色布簾，金邊、燈形紋 */
  cloth.add(grid(6,16,(u,v)=>{const a=.50*(u-.5)*2,y=lerp(-.24,.08,v),w=prof(y)+.014+.030*ss(.07,-.15,y);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),fab(NV,40,[-.25,.05]),B.hip);
  cloth.add(grid(6,2,(u,v)=>{const a=.50*(u-.5)*2,y=lerp(-.255,-.235,v),w=prof(y)+.016+.030;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),GO,B.hip);
  cloth.add(ell([0,-.10,zc(0)+(prof(-.1)+.047)*.82/TW],[.022/TW,.030,.006/TW],8),GO,B.hip);cloth.add(ell([0,-.10,zc(0)+(prof(-.1)+.051)*.82/TW],[.012/TW,.018,.005/TW],8),LAMP,B.hip);
  {const f=(a,y)=>.014*Math.exp(-Math.pow((y-.40)/.10,2))*(.6+.4*Math.cos(a));zig(.175,.010,12,-1.3,1.3,.015,GO,body,f,.0035);dots(.525,7,-.9,.9,.016,GO,body,f,.006);dots(.525,5,Math.PI-.7,Math.PI+.7,.016,GO,body,f,.006);
   for(const s of[-1,1]){strap([onS(s*.95,.50,.014,f),onS(s*.80,.36,.016,f),onS(s*.95,.20,.014,f)],.004,'#8a94a8',body);strap([onS(s*.28,.345,.015,f),onS(s*.55,.30,.015,f),onS(s*.9,.30,.014,f)],.0035,'#8a94a8',body)}
   strap([onS(Math.PI,.53,.014),onS(Math.PI,.36,.016),onS(Math.PI,.16,.014)],.004,'#8a94a8',body);for(const a0 of[1.46,Math.PI,FULL-1.46])dots(-.10,3,a0-.45,a0+.45,.042,GO,B.hip,null,.006)}
  arms({up:NV,fore:PL2,band:PL0,hand:'#5a6a8a',trim:GO});
  for(const s of['L','R']){const k=s==='L'?1:-1,sh=[J['ua'+s][0],J['ua'+s][1]-.030,J['ua'+s][2]-.014],bb=B['ub'+s];cloth.add(ell(V.add(sh,[k*.006,.014,0]),[.072,.060,.076],14),PL0,bb);cloth.add(ell(V.add(sh,[k*.020,-.030,0]),[.068,.036,.072],14),PL2,bb);cloth.add(ell(V.add(sh,[k*.032,-.060,0]),[.062,.024,.066],12),PL0,bb);cloth.add(ell(V.add(sh,[k*.010,.054,0]),[.046,.012,.050],10),GO,bb);cloth.add(ell(V.add(sh,[k*.036,.006,.056]),[.010,.010,.010],6),GO,bb)}
  legs({thigh:NV,tr:.066,boot:'#c4ccd8',cuffc:GO,shoe:'#8a94a8',strap:NV});
  for(const q of['llL','llR'])cloth.add(ell([J[q][0],J[q][1]+.004,J[q][2]+.026],[.034,.044,.028],10),PL0,B[q])});
/* ---------- 21 晨斬劍豪：沒有肩甲，深藍短衣白襟，紅色短披風（背後長、前面短）、大腰帶和紅腰巾，前臂露出綁護腕 ---------- */
job(21,3,K=>{const {cloth,grid,ell,loft,B,GO,sd,fab,TW,TS,zc,body,prof,lathe,FULL,fold,ringY,arms,legs,pelvis,buttons,lerp,onS,zig,dots,strap}=K,NV='#2c3f72',CO='#ece6d6',RD='#c8402f',RD2='#9c2c22',TR='#e2d6ba',BT='#4a3428',FD=sd(NV,-.3),TF=(a,y)=>prof(y)+.004+.026*ss(.06,-.12,y);
  lathe(-.12,.60,0,FULL,0,fab(NV,40,[-.1,.5]),body,32,28,1,(a,y)=>.026*ss(.06,-.12,y));lathe(-.135,-.110,0,FULL,.004,CO,B.hip,32,3,1,()=>.026);
  for(const s of[-1,1]){cloth.add(grid(3,26,(u,v)=>{const a=s*(.22+.06*(u-.5)),y=lerp(-.12,.56,v),w=TF(a,y)+.003;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),CO,body);fold(s*1.2,.42,.14,TF,FD,body,-s*.4,.005);fold(s*.7,.03,-.09,TF,FD,B.hip,0,.005);fold(Math.PI+s*.6,.40,.12,TF,FD,body,s*.2,.0045)}
  cloth.add(grid(6,26,(u,v)=>{const a=.19*(u-.5)*2,y=lerp(-.12,.56,v),w=TF(a,y)+.002;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),sd(NV,-.22),body);buttons(GO,[.18,.28,.38,.48]);
  pelvis(TR);ringY(.075,.108,.018,BT,B.spine,1.6);ringY(.097,.108,.003,sd(BT,.3),B.spine,1);ringY(.053,.108,.003,sd(BT,.3),B.spine,1);cloth.add(ell([0,.075,zc(.075)+.114*.82/TW],[.032/TW,.036/TS,.010/TW],8),GO,B.spine);cloth.add(ell([0,.075,zc(.075)+.119*.82/TW],[.018/TW,.021/TS,.008/TW],8),RD,B.spine);
  {const P=[];for(let i=0;i<8;i++){const t=i/7;P.push([(.095+.014*t)/TW,.07-.26*t,zc(.06)+(.062-.012*t)/TW])}cloth.add(loft(P,t=>[(.024+.008*t)/TW,.006/TW],()=>[0,0,1],8),RD,B.hip)}
  cape(K,a=>.43-.33*Math.pow(Math.max(0,-Math.cos(a)),1.2)-.05*Math.max(0,Math.sin(a))+.014*Math.sin(a*7),a=>.036+.060*Math.max(0,-Math.cos(a)),RD,GO,9,RD2);ringY(.575,.058,.020,RD2,B.chest,1.1);cloth.add(ell([.06/TW,.535,zc(.5)+(prof(.5)+.040)*.82/TW],[.022/TW,.026,.012/TW],10),GO,body);
  {const f=(a,y)=>.026*ss(.06,-.12,y);zig(-.085,.009,14,.3,FULL-.3,.007,CO,B.hip,f,.0035);strap([onS(.62,.535,.044),onS(.3,.47,.048),onS(-.05,.455,.050),onS(-.45,.50,.046)],.004,GO,body);
   cloth.add(ell(onS(-.5,.40,.008),[.020/TW,.024,.006/TW],8),GO,body);cloth.add(ell(onS(-.5,.40,.012),[.011/TW,.014,.005/TW],6),RD,body);for(const s of[-1,1])strap([onS(Math.PI+s*.5,.09,.012),onS(Math.PI+s*.3,.02,.030),onS(Math.PI+s*.35,-.07,.032)],.010,RD,B.hip)}
  arms({up:NV,cuff:CO,band:BT,trim:GO});legs({thigh:TR,tr:.068,boot:BT,cuffc:RD,shoe:BT,strap:sd(BT,-.25)})});
/* ---------- 22 星霧術士：深藍星空長袍、背後長披肩、寬邊尖帽（帽尖一顆發亮的星） ---------- */
job(22,5,K=>{const {cloth,grid,ell,B,C,V,GO,sd,fab,TW,TS,zc,body,prof,lathe,FULL,fold,ringY,arms,legs,pelvis,onS,zig,dots,strap,bow}=K,RB='#27336b',RB2='#1a2350',ST='#ffe89a',GL='#9fd8e8',BT='#4a4f78',FD=sd(RB,-.4),RF=(a,y)=>.075*ss(.08,-.34,y)*(1+.05*Math.cos(a*6)),RW=(a,y)=>prof(y)+RF(a,y);
  lathe(-.34,.60,0,FULL,0,fab(RB,50,[-.35,.5]),body,36,32,1,RF);lathe(-.355,-.325,0,FULL,.004,GO,B.hip,36,3,1,(a,y)=>.075*(1+.05*Math.cos(a*6)));lathe(-.300,-.292,0,FULL,.003,GL,B.hip,36,2,1,(a,y)=>.075*.90*(1+.05*Math.cos(a*6)));
  for(let k=0;k<6;k++){const a=(2*k+1)*Math.PI/6;fold(a,.06,-.28-.02*(k%2),RW,FD,B.hip,0,.0085)}for(const s of[-1,1])fold(s*1.15,.30,.13,RW,FD,body,-s*.35,.006);
  [[.5,-.05,1],[1.1,-.20,.7],[1.9,-.10,1],[2.6,-.24,.8],[3.5,-.06,.7],[4.2,-.22,1],[5.0,-.12,.8],[5.7,-.26,1],[.9,.22,.6],[5.4,.20,.6],[2.9,.24,.7],[-.3,-.25,.7],[.15,-.16,.6]].forEach(([a,y,k],i)=>{const w=RW(a,y)+.004;cloth.add(ell([Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW],[.010*k/TW,.012*k,.010*k/TW],6),i%3?ST:GL,y>.03?body:B.hip)});
  ringY(.09,.108,.013,RB2,B.spine,1.5);cloth.add(ell([0,.09,zc(.09)+.112*.82/TW],[.022/TW,.026/TS,.009/TW],8),GO,B.spine);cloth.add(ell([0,.09,zc(.09)+.117*.82/TW],[.011/TW,.013/TS,.007/TW],8),GL,B.spine);
  cape(K,a=>.36-.26*Math.pow(Math.max(0,-Math.cos(a)),1.4)+.012*Math.cos(a*10),a=>.040+.040*Math.max(0,-Math.cos(a)),RB2,GL,10,sd(RB2,-.3));ringY(.575,.058,.020,RB2,B.chest,1.1);ringY(.596,.054,.005,GO,B.chest,1);
  cloth.add(ell([0,.505,zc(.5)+(prof(.5)+.046)*.82/TW],[.026/TW,.030,.012/TW],10),GO,body);cloth.add(ell([0,.505,zc(.5)+(prof(.5)+.054)*.82/TW],[.013/TW,.016,.008/TW],8),ST,body);
  zig(-.275,.012,12,0,FULL,.006,GL,B.hip,RF,.0035);for(const [a,b] of[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7]]){const S=[[.5,-.05],[1.1,-.20],[1.9,-.10],[2.6,-.24],[3.5,-.06],[4.2,-.22],[5.0,-.12],[5.7,-.26]],p=S[a],q=S[b];strap([onS(p[0],p[1],.004,RF),onS((p[0]+q[0])/2,(p[1]+q[1])/2,.004,RF),onS(q[0],q[1],.004,RF)],.0022,GL,B.hip,.003)}
  bow([.05/TW,.088,zc(.09)+.120*.82/TW],.016,RB2,B.spine);for(const s of[-1,1])strap([onS(s*.30,.50,.050),onS(s*.15,.455,.054),onS(0,.44,.056)],.0035,GO,body);
  pelvis(RB2);arms({up:RB2,fore:RB,wide:1,trim:GO});legs({thigh:RB2,tr:.056,boot:BT,cuffc:GO,shoe:BT,strap:sd(BT,-.3)});
  {const hy=C[1]+.094,tip=v=>[C[0]-.10*v*v,hy+.34*v,C[2]-.09*v*v],wv=a=>.018*Math.sin(a*2+1);
   cloth.add(grid(44,6,(u,v)=>{const a=u*FULL,r=.125+.205*v;return[C[0]+Math.sin(a)*r,hy-.035*v*v+wv(a)*v,C[2]+Math.cos(a)*r*.95]},1),fab(RB,30,[.6,1]),B.head);
   cloth.add(grid(44,6,(u,v)=>{const a=u*FULL,b=v*FULL,r=.330+.006*Math.cos(b);return[C[0]+Math.sin(a)*r,hy-.035+wv(a)+.006*Math.sin(b),C[2]+Math.cos(a)*r*.95]},1),GO,B.head);
   cloth.add(grid(32,12,(u,v)=>{const a=u*FULL,r=.160*Math.pow(1-v,.8)+.004,c=tip(v);return[c[0]+Math.sin(a)*r,c[1],c[2]+Math.cos(a)*r]},1),fab(RB,30,[.6,1.1]),B.head);
   cloth.add(grid(32,3,(u,v)=>{const a=u*FULL,r=.167-.010*v;return[C[0]+Math.sin(a)*r,hy+.004+.034*v,C[2]+Math.cos(a)*r]},1),GO,B.head);
   cloth.add(ell(V.add(tip(1),[0,.014,0]),[.032,.032,.032],10),ST,B.head);cloth.add(ell([C[0]+.085,hy+.10,C[2]+.100],[.016,.018,.008],6),ST,B.head);cloth.add(ell([C[0]-.055,hy+.17,C[2]+.072],[.011,.012,.006],6),GL,B.head)}});
/* ---------- 23 織紋術士：白色短袍配長褲、斜襟紫背心、手背和背上發光的紋、身邊浮著紋書和幾張書頁 ---------- */
job(23,5,K=>{const {cloth,grid,ell,loft,B,J,V,GO,sd,fab,TW,TS,zc,body,prof,lathe,FULL,fold,ringY,scarf,arms,legs,pelvis,lerp,onS,zig,dots,strap,pocket,cap}=K,TU='#eef0f4',VI='#6f5ea6',VI2='#4f417e',TR='#3c3f5c',BT='#6a6478',GL='#7ff0e0',FD=sd(TU,-.22),TF=(a,y)=>prof(y)+.004+.030*ss(.06,-.14,y);
  lathe(-.14,.60,0,FULL,0,fab(TU,40,[-.1,.5]),body,32,28,1,(a,y)=>.030*ss(.06,-.14,y));lathe(-.155,-.130,0,FULL,.004,VI,B.hip,32,3,1,()=>.030);lathe(-.118,-.110,0,FULL,.0035,GL,B.hip,32,2,1,()=>.030*.9);
  lathe(.10,.55,.50,FULL-.10,.008,fab(VI,40,[.1,.5]),body,30,20,0);for(const a of[.50,FULL-.13])cloth.add(grid(2,20,(u,v)=>{const aa=a+.03*u,y=lerp(.10,.55,v),w=prof(y)+.010;return[Math.sin(aa)*w/TW,y,zc(y)+Math.cos(aa)*w*.82/TW]}),GO,body);lathe(.092,.108,.50,FULL-.10,.010,GO,body,30,3,0);
  for(const s of[-1,1]){fold(s*1.3,.06,-.10,TF,FD,B.hip,0,.005);fold(Math.PI+s*.6,.04,-.11,TF,FD,B.hip,0,.005);fold(Math.PI+s*.5,.46,.16,(a,y)=>prof(y)+.008,GL,body,s*.25,.004)}fold(Math.PI,.50,.14,(a,y)=>prof(y)+.008,GL,body,0,.004);fold(.2,.06,-.09,TF,FD,B.hip,0,.005);
  pelvis(TR);ringY(.075,.107,.012,VI2,B.spine,1.5);cloth.add(ell([0,.075,zc(.075)+.111*.82/TW],[.020/TW,.024/TS,.009/TW],8),GO,B.spine);scarf('#58b0a6','#3f8a84',.22);
  {const f=(a,y)=>.030*ss(.06,-.14,y);zig(-.085,.009,14,0,FULL,.006,VI,B.hip,f,.0035);zig(.17,.010,8,.62,FULL-.22,.011,GL,body,null,.003);pocket(1.2,.0,.32,.08,VI2,B.hip,.012,f);
   const sc=onS(-1.15,.02,.030,f);cloth.add(cap([sc[0],sc[1]+.03,sc[2]-.03/TW],[sc[0],sc[1]-.01,sc[2]+.05/TW],.014,.014,8),'#fff8e0',B.hip);cloth.add(cap([sc[0],sc[1]+.012,sc[2]+.006/TW],[sc[0],sc[1]+.008,sc[2]+.014/TW],.0155,.0155,8),VI,B.hip)}
  arms({up:TU,cuff:VI,fore:TR,band:GL,trim:GO});legs({thigh:TR,tr:.062,boot:BT,cuffc:VI,shoe:BT,strap:sd(BT,-.3)});
  for(const s of['L','R']){const ha=J['ha'+s];cloth.add(ell([ha[0]+(s==='L'?1:-1)*.012,ha[1]-.012,ha[2]],[.026,.014,.030],8),GL,B['ha'+s])}
  {const bx=-.26/TW,by=.38,bz=zc(.3)+.11/TW;for(const s of[-1,1]){const p0=[bx,by,bz],p1=[bx+s*.100/TW,by+.01,bz+.040/TW];cloth.add(loft([p0,V.mix(p0,p1,.5),p1],t=>[.084,.012],()=>[0,0,1],6),VI2,B.chest);const q0=[bx+s*.004/TW,by,bz+.010/TW],q1=[bx+s*.093/TW,by+.01,bz+.050/TW];cloth.add(loft([q0,V.mix(q0,q1,.5),q1],t=>[.074,.008],()=>[0,0,1],6),'#fff8e0',B.chest);cloth.add(ell(V.add(V.mix(q0,q1,.55),[0,0,.010/TW]),[.022/TW,.028,.004/TW],6),GL,B.chest)}
   [[.9,.50],[2.0,.26],[3.0,.46],[4.1,.20],[5.2,.42]].forEach(([a,y],i)=>{const r=.27,p=[Math.sin(a)*r/TW,y,zc(y)+Math.cos(a)*r*.82/TW],t=[Math.cos(a)*.042/TW,.016*(i%2?1:-1),-Math.sin(a)*.042/TW];cloth.add(loft([V.add(p,t,-1),p,V.add(p,t,1)],()=>[.046,.0025],()=>[Math.sin(a),0,Math.cos(a)],6),'#fff8e0',B.chest);cloth.add(ell([p[0]+Math.sin(a)*.005/TW,p[1],p[2]+Math.cos(a)*.005/TW],[.012/TW,.015,.008/TW],6),GL,B.chest)})}});
})();
