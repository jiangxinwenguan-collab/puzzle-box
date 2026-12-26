/* ===== 可愛版人物（五）：轉生之後的外型 =====
   cv 140 旅人、141 劍士、142 法師（其他四職在 29zy9l2）：白底燈紋的旅裝，剛轉生回來時穿的；
   cv 150 曙城守護、151 曉天劍聖、152 天河星主、153 萬紋織師：40 級的進階二轉。
   進階二轉沿用二轉衣服的版型，用 dye() 整套換色，再加上各自的新東西。手上的武器是手持物 120～123。 */
(()=>{
const A=window.AV3_,{V,ss}=A,VAR=A.chibi.VAR,TAU=Math.PI*2;
const job=(n,b,wear)=>{VAR[n]=Object.assign({},VAR[b],{hs:VAR[b].hs||b,wear})};
/* 換色：把衣服裡用到的顏色照表換掉；skip 是不要畫的骨頭（例如拿掉帽子） */
const dye=(K,M,skip)=>{const f=v=>typeof v==='string'?M[v]||v:v&&v.constructor===Object?Object.fromEntries(Object.entries(v).map(([k,q])=>[k,f(q)])):v,O={};for(const k in K)O[k]=typeof K[k]==='function'?(...a)=>K[k](...a.map(f)):K[k];O.cloth={add:(g,c,b)=>{if(b===undefined||b!==skip)K.cloth.add(g,f(c),b);return O.cloth}};return O};
/* 貼著身體表面的點 */const on=(K,a,y,o)=>{const w=K.prof(y)+o;return[Math.sin(a)*w/K.TW,y,K.zc(y)+Math.cos(a)*w*.82/K.TW]};
/* 飄帶：從 p 往後下方飄，寬 w */
const ribbon=(K,p,dx,len,w,c,b,o={})=>{const P=[];for(let i=0;i<=10;i++){const t=i/10;P.push([p[0]+dx*t/K.TW,p[1]-len*t*(1-.25*t),p[2]-(o.back||.20)*Math.pow(t,.8)/K.TW+.022*Math.sin(t*7+(o.ph||0))])}K.cloth.add(K.loft(P,t=>[w*(1-.25*t)/K.TW,.004/K.TW],()=>[.25,0,-1],6),c,b)};
/* 背後的光環：一圈加上長短不同的光芒，像剛升起的太陽 */
const halo=(K,y,z,r,n,c,c2,b)=>{const {cloth,loft,ell,TW}=K,P=[];for(let i=0;i<=36;i++){const a=i/36*TAU;P.push([Math.sin(a)*r/TW,y+Math.cos(a)*r,z])}cloth.add(loft(P,()=>[.008/TW,.008],()=>[0,0,1],6),c,b);for(let i=0;i<n;i++){const a=i/n*TAU,l=i%2?.045:.085,q=(d)=>[Math.sin(a)*(r+d)/TW,y+Math.cos(a)*(r+d),z];cloth.add(loft([q(.012),q(.012+l*.5),q(.012+l)],t=>[.011*(1-t)+.0008,.004],()=>[0,0,1],6),i%2?c2:c,b);if(!(i%2))cloth.add(ell(q(0),[.013/TW,.013,.011],6),c2,b)}};
const star=(K,p,r,c,b)=>{const {cloth}=K,P=[],F=[];for(let i=0;i<10;i++){const a=i/10*TAU,q=i%2?r*.45:r;P.push(p[0]+Math.sin(a)*q,p[1]+Math.cos(a)*q,p[2])}P.push(p[0],p[1],p[2]+r*.35,p[0],p[1],p[2]-r*.35);for(let i=0;i<10;i++){const j=(i+1)%10;F.push(10,j,i,11,i,j)}(K.glow||cloth).add({p:P,f:F},c,b)};
/* ---------- 轉生回來穿的白色旅裝：下襬一圈小燈、胸口一盞燈 ---------- */
const white=(ac,ac2,lv)=>K=>{const {glow,cloth,grid,ell,B,GO,sd,fab,TW,TS,zc,body,prof,lathe,FULL,fold,ringY,scarf,arms,legs,pelvis,lerp,zig,dots,strap,onS}=K,WH='#fbf7ee',WH2='#e4dccb',LAMP='#ffdf8a',TR='#6d6a80',BT='#7a5f50',f=(a,y)=>.052*ss(.07,-.26,y)*(1+.05*Math.cos(a*7)),RW=(a,y)=>prof(y)+f(a,y);
  lathe(-.02,.60,0,FULL,0,fab(WH,40,[0,.5]),body,32,24,1);lathe(-.26,.08,.30,FULL-.30,.006,fab(WH,40,[-.26,.05]),B.hip,40,16,0,f);lathe(-.275,-.245,.30,FULL-.30,.010,GO,B.hip,40,3,0,f);
  for(let k=0;k<5;k++)fold(1.0+k*1.07,.05,-.22,RW,sd(WH,-.16),B.hip,0,.006);
  /* 一圈小燈紋 */for(let i=0;i<9;i++){const a=.55+i*(FULL-1.1)/8,w=RW(a,-.19)+.010,p=[Math.sin(a)*w/TW,-.19,zc(-.19)+Math.cos(a)*w*.82/TW];glow.add(ell(p,[.013/TW,.018,.009/TW],8),LAMP,B.hip);cloth.add(ell([p[0],p[1]+.022,p[2]],[.009/TW,.005,.008/TW],6),GO,B.hip)}
  for(const s of[-1,1])cloth.add(grid(4,18,(u,v)=>{const a=s*(.30+.12*(u-.5)),y=lerp(.08,.53,v),w=prof(y)+.010;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),ac,body);
  cloth.add(ell(on(K,0,.36,.014),[.030/TW,.036,.012/TW],10),GO,body);glow.add(ell(on(K,0,.36,.022),[.018/TW,.024,.010/TW],8),LAMP,body);
  pelvis(TR);ringY(.080,.110,.014,ac2,B.spine,1.5);cloth.add(ell([0,.080,zc(.08)+.114*.82/TW],[.020/TW,.024/TS,.009/TW],8),GO,B.spine);scarf(ac,ac2,.30);
  if(lv){zig(.16,.010,10,-1.2,1.2,.011,GO,body,null,.0035);for(const s of['L','R']){const J=K.J,k=s==='L'?1:-1,sh=[J['ua'+s][0]+k*.010,J['ua'+s][1]-.018,J['ua'+s][2]-.012];cloth.add(ell(sh,[.060,.040,.064],12),WH2,B['ub'+s]);cloth.add(ell([sh[0]+k*.008,sh[1]-.024,sh[2]],[.060,.012,.064],10),GO,B['ub'+s])}}
  arms({up:WH,cuff:ac,band:lv?GO:WH2,trim:GO});legs({thigh:TR,tr:.062,boot:BT,cuffc:WH2,shoe:BT,strap:sd(BT,-.25)})};
job(140,1,white('#ee9a5a','#c8703a',0));job(141,3,white('#5a8ad0','#36599a',1));job(142,5,white('#a88ae0','#7a5cb8',1));
/* ---------- 150 曙城守護：象牙白金重甲、長披風、兩邊肩上各一盞燈、背後一輪日出 ---------- */
job(150,20,K=>{const D=dye(K,{'#2f4a8a':'#c8553a','#223668':'#93392c','#cfd8e6':'#fdf8ec','#b9c2d0':'#eadcc0','#8a94a8':'#c9a050','#5a6a8a':'#93392c','#c4ccd8':'#fdf8ec'});VAR[20].wear(D);const {cloth,ell,loft,B,J,TW,sd,GO,ringY}=K;
  const {body}=K,cw=t=>K.lerp(-.40,.56,t),gb=K.a.gx&&K.a.gx.b,own=!(K.a.gx&&K.a.gx.gl)&&!(gb&&(gb.r>2||gb.s===2&&gb.t<10));if(own){K.cloak.add(K.grid(40,16,(u,v)=>{const a=Math.PI+(u-.5)*2.5,y=cw(v),w=K.prof(Math.max(y,.34))+.034+.115*(1-v)*(1+.10*Math.cos(u*TAU*5));return[Math.sin(a)*w/TW,y,K.zc(y)+Math.cos(a)*w*.82/TW]},0),K.fab('#fdf8ec',44,[-.4,.5]),body);
  K.cloak.add(K.grid(40,3,(u,v)=>{const a=Math.PI+(u-.5)*2.5,y=-.405+v*.030,w=K.prof(.34)+.040+.115*(1+.10*Math.cos(u*TAU*5));return[Math.sin(a)*w/TW,y,K.zc(y)+Math.cos(a)*w*.82/TW]},0),GO,body)}
  for(const s of['L','R']){const k=s==='L'?1:-1,q=[J['ua'+s][0]+k*.016,J['ua'+s][1]+.040,J['ua'+s][2]-.014],b=B['ub'+s];cloth.add(ell([q[0],q[1],q[2]],[.030,.010,.030],8),GO,b);cloth.add(ell([q[0],q[1]+.034,q[2]],[.021,.028,.021],10),'#ffe89a',b);K.glow.add(ell([q[0],q[1]+.034,q[2]],[.0215,.0285,.0215],10),'#ffe89a',b);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,c=(y,r)=>[q[0]+Math.sin(a)*r,q[1]+y,q[2]+Math.cos(a)*r];cloth.add(loft([c(.004,.022),c(.034,.026),c(.060,.020)],()=>[.0032,.0032],()=>[1,0,0],5),GO,b)}cloth.add(ell([q[0],q[1]+.066,q[2]],[.026,.011,.026],8),GO,b);cloth.add(ell([q[0],q[1]+.080,q[2]],[.006,.008,.006],6),GO,b)}
  if(!(K.a.gx&&K.a.gx.full))halo(K,.60,K.zc(.5)-(own?.255:.21)/TW,.235,16,GO,'#ffd98a',B.chest)});
/* ---------- 151 曉天劍聖：深紅長外衣（下襬開衩）、白襟、背後四條飄帶 ---------- */
job(151,21,K=>{const R1='#8e1f30',R2='#5e1322';VAR[21].wear(dye(K,{'#2c3f72':'#fbf4e6','#b8453c':'#c8323c'}));const {cloth,grid,ell,B,GO,sd,fab,TW,zc,body,prof,lathe,FULL,fold,lerp,ringY,J}=K,f=(a,y)=>.105*ss(.10,-.40,y)*(1+.07*Math.cos(a*6)),RW=(a,y)=>prof(y)+.014+f(a,y);
  lathe(.08,.545,.62,FULL-.62,.016,fab(R1,40,[.1,.5]),body,34,20,0);lathe(-.40,.10,.55,FULL-.55,.014,fab(R1,40,[-.4,.1]),B.hip,44,22,0,f);lathe(-.415,-.380,.55,FULL-.55,.018,GO,B.hip,44,3,0,f);
  for(const s of[-1,1]){cloth.add(grid(3,22,(u,v)=>{const a=s*(.60+.07*(u-.5)),y=lerp(.08,.545,v),w=prof(y)+.020;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),GO,body);cloth.add(grid(3,18,(u,v)=>{const a=s*(.56+.05*(u-.5)),y=lerp(-.40,.09,v),w=RW(a,y)+.004;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),GO,B.hip);fold(s*1.35,.06,-.36,RW,R2,B.hip,0,.008);fold(Math.PI+s*.5,.06,-.36,RW,R2,B.hip,0,.008)}
  ringY(.095,.124,.018,R2,B.spine,1.6);cloth.add(ell([0,.095,zc(.095)+.130*.82/TW],[.028/TW,.030,.012/TW],8),GO,B.spine);
  for(const [s,l,p] of[[-1,.62,0],[1,.70,2],[-.45,.78,4],[.45,.66,1]])ribbon(K,[s*.05/TW,.50,zc(.5)-.105/TW],s*.17,l,.020,Math.abs(s)>.5?'#ffcf6a':'#e8434a',B.chest,{ph:p,back:.26});cloth.add(ell([0,.51,zc(.5)-.112/TW],[.040/TW,.026,.022/TW],8),GO,B.chest)});
/* ---------- 152 天河星主：不戴帽，頭上一圈星冠；夜紫長袍、銀河披肩 ---------- */
job(152,22,K=>{VAR[22].wear(dye(K,{'#27336b':'#3a2a86','#1a2350':'#231858','#9fd8e8':'#bfe6ff','#4a4f78':'#5a4a98'},K.B.head));const {cloth,loft,ell,B,C,GO,TW,zc}=K,P=[],r=.215,y=C[1]+.150,q=a=>[C[0]+Math.sin(a)*r,y+.030*Math.cos(a)*-1+.012,C[2]-.02+Math.cos(a)*r*.95];for(let i=0;i<=40;i++)P.push(q(i/40*TAU));cloth.add(loft(P,()=>[.0065,.0065],()=>[0,1,0],6),GO,B.head);
  for(let i=0;i<9;i++){const a=i/9*TAU,p=q(a),b=i%3===0;star(K,[p[0],p[1]+(b?.052:.026),p[2]],b?.052:.026,b?'#fff0a8':'#bfe6ff',B.head)}
  for(let i=0;i<14;i++){const a=Math.PI+(i-6.5)*.17,yy=.30-.46*((i*37)%14)/14,w=K.prof(Math.max(yy,.3))+.10;cloth.add(ell([Math.sin(a)*w/TW,yy,zc(yy)+Math.cos(a)*w*.82/TW],[.009/TW,.010,.009/TW],6),i%3?'#ffffff':'#ffe89a',yy>0?B.chest:B.hip)}
  for(const s of[-1,1])ribbon(K,[s*.05/TW,.42,zc(.42)-.12/TW],s*.12,.66,.026,'#8a7ae8',B.chest,{ph:s,back:.15})});
/* ---------- 153 萬紋織師：米金長袍、青綠襟、背後三本浮空的紋書 ---------- */
job(153,23,K=>{const TE='#1d6f74',TE2='#124a50';VAR[23].wear(dye(K,{'#eef0f4':'#fdf4dc','#6f5ea6':TE,'#4f417e':TE2,'#7ff0e0':'#ffd36a','#58b0a6':'#e8b04a','#3f8a84':'#b8822a','#3c3f5c':'#3a4a58'}));const {cloth,ell,loft,B,GO,TW,zc,prof,lathe,FULL,fab,fold,sd}=K,f=(a,y)=>.080*ss(.08,-.36,y)*(1+.05*Math.cos(a*7)),RW=(a,y)=>prof(y)+.012+f(a,y);
  lathe(-.36,.07,.70,FULL-.70,.012,fab('#fdf4dc',40,[-.36,.05]),B.hip,44,18,0,f);lathe(-.375,-.335,.70,FULL-.70,.016,TE,B.hip,44,3,0,f);lathe(-.325,-.313,.70,FULL-.70,.015,GO,B.hip,44,2,0,f);for(let k=0;k<4;k++)fold(1.35+k*1.2,.05,-.31,RW,sd('#fdf4dc',-.2),B.hip,0,.007);
  /* 金線織出來的方格紋 */for(let i=0;i<8;i++){const a=.95+i*(FULL-1.9)/7,p=(da,y)=>{const w=RW(a+da,y)+.006;return[Math.sin(a+da)*w/TW,y,zc(y)+Math.cos(a+da)*w*.82/TW]};cloth.add(loft([p(0,-.13),p(.13,-.20),p(0,-.27),p(-.13,-.20),p(0,-.13)],()=>[.0032/TW,.0032],()=>[Math.sin(a),0,Math.cos(a)],5),GO,B.hip)}
  [[2.35,.60,'#1d6f74'],[Math.PI,.80,'#c8503c'],[3.93,.60,'#6f5ea6']].forEach(([a,y,c],i)=>{const r=.36,o=[Math.sin(a)*r/TW,y,zc(.5)+Math.cos(a)*r*.82/TW],t=[Math.cos(a)/TW,0,-Math.sin(a)/TW],n=[Math.sin(a),0,Math.cos(a)];/* 攤開的書：封面在外、書頁在內 */for(const s of[-1,1]){const P=k=>[0,.5,1].map(u=>[o[0]+t[0]*s*.095*u+n[0]*(.034*u*u+k)/TW,o[1]+.010*u,o[2]+t[2]*s*.095*u+n[2]*(.034*u*u+k)/TW]);cloth.add(loft(P(0),()=>[.066,.005],()=>[n[0],0,n[2]],4),c,B.chest);cloth.add(loft(P(.010),()=>[.058,.005],()=>[n[0],0,n[2]],4),'#fff8e0',B.chest)}cloth.add(ell([o[0]-n[0]*.004/TW,o[1],o[2]-n[2]*.004/TW],[.012/TW,.070,.010/TW],6),GO,B.chest)})});
/* ---------- 接上裝備換色（29zy9k）：剪裁照轉生的造型，顏色照身上的裝備 ---------- */
const BASE={140:1,141:3,142:5,150:20,151:21,152:22,153:23};
/* [我的顏色, 對應二轉那套的哪個顏色] */const SAME={140:[['#ee9a5a','#63b3a8'],['#c8703a','#3b4c78']],141:[['#5a8ad0','#35477a'],['#36599a','#35477a']],142:[['#a88ae0','#6f5ea6'],['#7a5cb8','#4f417e']],
 150:[['#c8553a','#2f4a8a'],['#93392c','#223668'],['#eadcc0','#b9c2d0'],['#c9a050','#8a94a8']],151:[['#fbf4e6','#ece6d6'],['#8e1f30','#c8402f'],['#5e1322','#9c2c22'],['#e8434a','#c8402f']],152:[['#3a2a86','#27336b'],['#231858','#1a2350'],['#bfe6ff','#9fd8e8'],['#8a7ae8','#9fd8e8'],['#5a4a98','#4a4f78'],['#fff0a8','#ffe89a']],153:[['#fdf4dc','#eef0f4'],['#1d6f74','#6f5ea6'],['#124a50','#4f417e'],['#ffd36a','#7ff0e0'],['#e8b04a','#58b0a6'],['#b8822a','#3f8a84'],['#3a4a58','#3c3f5c']]};
/* 頭上已經有自己東西的，不再戴裝備的帽子 */const NH=new Set([152]);
const C_=A.chibi,oldG=C_.gear;C_.gear=(gx,of,cv)=>{const b=BASE[of];if(!b)return oldG(gx,of,cv);const r=oldG(NH.has(of)?Object.assign({},gx,{nh:1}):gx,b,b);if(r&&r.dye){r.dye=Object.assign({},r.dye);for(const[m,o]of SAME[of])if(r.dye[o])r.dye[m]=r.dye[o]}return r};
/* 收武器的位置跟原本的職業一樣 */{const L=A.moves&&A.moves.sheath;if(L)for(const k in BASE)L.HOL[k]=L.HOL[BASE[k]]}
/* ---------- 進階的武器：握的東西不變，外面再加一層光 ---------- */
const S=A.acc.shapes,{ball,ring,tube,mv,puff,lathe}=S,cache=new Map();A.reset.push(()=>cache.clear());
const swordG=(l,w,c,c2)=>{const B=new A.acc.Bag(),P=[],n=9;for(const s of[-1,1]){const p=[],f=[];for(let i=0;i<=n;i++){const t=i/n,y=.10+(l-.02)*t,k=w*(1.0+.10*Math.sin(t*9))*(t>.86?(1-t)/.14:1);p.push(s*k,y,.001,s*(k+.016*(1-t*.4)),y+.012,0)}for(let i=0;i<n;i++){const a=i*2;f.push(a,a+1,a+3,a,a+3,a+2,a,a+3,a+1,a,a+2,a+3)}B.add({p,f,hard:1},c)}for(let i=0;i<3;i++)B.add(ball([(i-1)*w*2.2,.30+l*.24*i,0],[.008,.016,.008],8),c2);return B};
const MK={150:()=>swordG(.66,.036,'#ffe08a','#fff6d8').out(30,{flat:1,noline:1,nocast:1}),151:()=>swordG(.96,.080,'#ff9a5a','#ffe6b0').out(30,{flat:1,noline:1,nocast:1}),
 152:()=>{const B=new A.acc.Bag();for(const[r,v]of[[.135,[.2,1,.3]],[.170,[-.5,.8,.1]]])B.add(ring([0,.86,0],V.nz(v),r,.0042),'#bfe6ff');for(let i=0;i<5;i++){const a=i*TAU/5;B.add(mv(puff(S.star(.026,.42),.010),A.M.I,[Math.cos(a)*.155,.86+.05*Math.sin(a*2),Math.sin(a)*.10]),i%2?'#bfe6ff':'#fff0a8')}return B.out(30,{flat:1,noline:1,nocast:1})},
 153:()=>{const B=new A.acc.Bag();for(const k of[0,1]){const P=[];for(let i=0;i<=24;i++){const t=i/24,a=t*TAU*1.3+k*Math.PI;P.push([Math.cos(a)*(.030+.045*t),.10+.26*t,Math.sin(a)*(.030+.045*t)])}B.add(tube(P,t=>.0050*Math.sin(Math.PI*(.06+.9*t))+.0006,{n:36}),k?'#fff0b8':'#ffd36a')}return B.out(30,{flat:1,noline:1,nocast:1})}};
/* 雙層燈盾：原本的圓盾外面再套一圈有八盞小燈的外環 */
const outer=()=>{const B=new A.acc.Bag(),W=new A.acc.Bag(),J=window.AVD3.H.j.m,ha=J.haR,w=V.nz(V.sub(J.eR,ha)),td=V.nz(V.sub(J.thR,ha)),nn=V.nz(V.cr(w,td)),g=nn[0]*-1<0?1:-1,n=nn.map(v=>-v*g),x=V.nz(V.cr(w,n)),m=[x[0],n[0],w[0],x[1],n[1],w[1],x[2],n[2],w[2]],at=V.add(V.add(ha,w,-.050),n,.050),R=.205;B.add(mv(lathe([[R*1.02,-.020],[R*1.22,-.014],[R*1.26,0],[R*1.20,.010],[R*1.02,.004]],{n:44}),m,at),'#fdf8ec');B.add(mv(lathe([[R*1.24,-.010],[R*1.30,-.002],[R*1.24,.006]],{n:44}),m,at),'#e8bd58');for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;W.add(mv(ball([Math.sin(a)*R*1.12,.010,Math.cos(a)*R*1.12],[.015,.010,.015],8),m,at),'#ffe89a')}const b=A.body.BI.haR;return[B.out(b),W.out(b,{flat:1,noline:1,nocast:1})].flat()};
const up=cv=>{let r=cache.get(cv);if(!r){r=MK[cv]().map(q=>({g:A.mesh(q.m,q.o),flat:1,noline:1,nocast:1}));if(cv===150)outer().forEach((q,i)=>r.push(i?{g:A.mesh(q.m,q.o),flat:1,noline:1,nocast:1}:{g:A.mesh(q.m,q.o),shade:[.62,.52,.58],olc:[.28,.18,.16],thr:.46,recv:0}));cache.set(cv,r)}return r};
const oldP=C_.person;C_.person=(a,pose,ph,T)=>{const r=oldP(a,pose,ph,T);if(MK[a.cv]&&a.hd&&!(r.P&&r.P.sh>.3))up(a.cv).forEach(q=>r.parts.push(q));return r};
/* 給 29zy9l2 接著加 */C_.reb={white,halo,star,ribbon,BASE,SAME,MK,NH};
})();
