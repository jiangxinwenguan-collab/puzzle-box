/* ===== 可愛版人物（全新模型，不是拿寫實人偶縮放）=====
   做法參考可愛大頭身 3D 遊戲的共通畫法：頭是一顆光滑的圓球、五官用畫的貼在臉上、頭髮是幾大塊、沒有脖子、
   身體是簡單的錐形、手是圓球手套、靴子偏大。比例照 RO 遊戲內站姿量到的數字（含頭髮約 3.5 頭身）。角色與服裝原創。
   只沿用骨架（A.body.skel）和動作，所以走路、慢跑、揮劍都直接能用。用法：人物資料加 ch:1。 */
(()=>{
const A=window.AV3_,{V,ss,hex}=A,D=Math.PI/180,HEADW=.78;
/* 骨架比例：腿、軀幹、手各縮多少（寬度不縮，下面的模型直接照最後要的粗細做） */
const TW=.62,TS=.665,LL=.41,AL=.56;
/* ---------- 形狀工具：都回傳 {p:[...],f:[...]} ---------- */
const grid=(nu,nv,fn,cu)=>{const p=[],f=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)p.push(...fn(cu?i/nu:i/(nu-1),j/(nv-1)));for(let i=0;i<(cu?nu:nu-1);i++)for(let j=0;j<nv-1;j++){const a=i*nv+j,b=((i+1)%nu)*nv+j;f.push(a,b,b+1,a,b+1,a+1)}return{p,f}};
const ell=(c,r,n=20)=>grid(n+6,n,(u,v)=>{const a=u*2*Math.PI,e=(v-.5)*Math.PI;return[c[0]+r[0]*Math.sin(a)*Math.cos(e),c[1]+r[1]*Math.sin(e),c[2]+r[2]*Math.cos(a)*Math.cos(e)]},1);
/* 沿著一條線的管子：P 經過的點、R(t)→[寬,厚]、N(i) 每一點「厚」的方向 */
const loft=(P,R,N,k=12)=>{const m=P.length;return grid(k,m,(u,v)=>{const i=Math.round(v*(m-1)),T=V.nz(V.sub(P[Math.min(m-1,i+1)],P[Math.max(0,i-1)]));let n=N?N(i):Math.abs(T[1])>.9?[1,0,0]:[0,1,0];n=V.nz(V.add(n,T,-V.dot(n,T)));const b=V.cr(T,n),r=R(i/(m-1)),a=u*2*Math.PI;return[0,1,2].map(q=>P[i][q]+b[q]*Math.cos(a)*r[0]+n[q]*Math.sin(a)*r[1])},1)};
/* 兩端是圓的柱子（手臂、腿） */
const cap=(a,b,ra,rb,k=14)=>{const d=V.sub(b,a),L=V.len(d),P=[],R=[],n=7;for(let i=0;i<=n;i++){const q=i/n*Math.PI/2;P.push(V.add(a,d,-ra*Math.cos(q)/L));R.push(ra*Math.sin(q))}for(let i=1;i<6;i++){P.push(V.add(a,d,i/6));R.push(ra+(rb-ra)*i/6)}for(let i=n;i>=0;i--){const q=i/n*Math.PI/2;P.push(V.add(b,d,rb*Math.cos(q)/L));R.push(rb*Math.sin(q))}return loft(P,t=>{const r=Math.max(1e-4,R[Math.round(t*(P.length-1))]);return[r,r]},null,k)};
const lerp=(a,b,t)=>a+(b-a)*t;
/* ---------- 把很多形狀收成一塊模型：每個點記顏色和跟哪根骨頭 ---------- */
class Pack{constructor(){this.p=[];this.n=[];this.c=[];this.bi=[];this.bw=[];this.f=[];this.y0=9}
  add(s,col,bone){const k=this.p.length/3,p=new Float32Array(s.p),f=new Uint32Array(s.f),n=A.normals(p,f),c=hex(col).map(v=>Math.round(v*255));for(let i=0;i<p.length;i+=3){this.p.push(p[i],p[i+1],p[i+2]);this.n.push(n[i],n[i+1],n[i+2]);this.c.push(c[0],c[1],c[2],255);const w=typeof bone==='function'?bone(p[i],p[i+1],p[i+2]):[[bone,1]];let s_=0;for(let j=0;j<3;j++){const q=w[j]||[0,0],v=j===2||!w[j+1]?255-s_:Math.round(q[1]*255);this.bi.push(q[0]);this.bw.push(w[j]?Math.max(0,v):0);s_+=w[j]?Math.max(0,v):0;if(!w[j+1]){for(let z=j+1;z<3;z++){this.bi.push(0);this.bw.push(0)}break}}this.y0=Math.min(this.y0,p[i+1])}for(const v of s.f)this.f.push(v+k);return this}
  mesh(o){return A.mesh({p:new Float32Array(this.p),n:new Float32Array(this.n),c:new Uint8Array(this.c),bi:new Uint8Array(this.bi),bw:new Uint8Array(this.bw),f:new Uint32Array(this.f)},o||{})}}
const sd=(h,k)=>'#'+hex(h).map(v=>Math.round(255*(k<0?v*(1+k):v+(1-v)*k)).toString(16).padStart(2,'0')).join('');
/* ---------- 臉：直接畫在一張圖上，貼在頭的前面 ---------- */
const AZ=66,E0=-52,E1=40,FW=768,FH=512;
function faceTex(T,X){const c=document.createElement('canvas');c.width=FW;c.height=FH;const x=c.getContext('2d'),eye=T.eyec||'#2f9a8a',dk='#3a2b33',px=az=>(az+AZ)/(2*AZ)*FW,py=el=>(E1-el)/(E1-E0)*FH,blink=X&&X.blink;
  /* 腮紅 */
  for(const s of[-1,1]){const g=x.createRadialGradient(px(s*41),py(-30),2,px(s*41),py(-30),44);g.addColorStop(0,'rgba(255,128,128,.50)');g.addColorStop(1,'rgba(255,128,128,0)');x.fillStyle=g;x.fillRect(px(s*41)-50,py(-30)-50,100,100)}
  /* 眼睛：直長形、位置偏低，上眼線粗、虹膜上深下淺、兩顆亮點 */
  for(const s of[-1,1]){const cx=px(s*26),cy=py(-10),w=68,h=98;x.save();x.translate(cx,cy);x.scale(s,1);
    if(blink){x.strokeStyle=dk;x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(-w,6);x.quadraticCurveTo(0,26,w,2);x.stroke();x.restore();continue}
    x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fillStyle='#fff';x.fill();x.save();x.clip();
    const g=x.createLinearGradient(0,-h,0,h);g.addColorStop(0,sd(eye,-.62));g.addColorStop(.45,eye);g.addColorStop(1,sd(eye,.45));x.fillStyle=g;x.beginPath();x.ellipse(1,5,w*.84,h*.90,0,0,7);x.fill();
    x.fillStyle=sd(eye,-.78);x.beginPath();x.ellipse(1,-2,w*.40,h*.46,0,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(2,h*.62,w*.50,h*.20,0,0,7);x.fill();
    x.fillStyle=dk;x.beginPath();x.ellipse(0,-h*1.02,w*1.25,h*.36,0,0,7);x.fill();x.restore();
    x.fillStyle='#fff';x.beginPath();x.ellipse(-w*.34,-h*.36,w*.30,h*.22,-.3,0,7);x.fill();x.beginPath();x.ellipse(w*.36,h*.34,w*.14,h*.10,0,0,7);x.fill();
    /* 上眼線和眼尾 */
    x.strokeStyle=dk;x.lineCap='round';x.lineWidth=13;x.beginPath();x.moveTo(-w*1.02,-h*.42);x.bezierCurveTo(-w*.8,-h*1.12,w*.7,-h*1.16,w*1.06,-h*.50);x.stroke();
    x.lineWidth=3.5;x.strokeStyle='rgba(58,43,51,.55)';x.beginPath();x.ellipse(0,0,w,h,0,.25*Math.PI,.75*Math.PI);x.stroke();x.restore()}
  /* 眉毛 */
  x.strokeStyle=sd(T.hc||'#3f6ea8',-.35);x.lineWidth=9;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.moveTo(px(s*15),py(21));x.quadraticCurveTo(px(s*25),py(25),px(s*35),py(20));x.stroke()}
  /* 嘴：小小的笑 */
  {const mx=px(0),my=py(-37);if(X&&X.open){x.fillStyle='#b9473f';x.strokeStyle=dk;x.lineWidth=4;x.beginPath();x.moveTo(mx-24,my-6);x.quadraticCurveTo(mx,my+2,mx+24,my-6);x.quadraticCurveTo(mx+16,my+30,mx,my+30);x.quadraticCurveTo(mx-16,my+30,mx-24,my-6);x.fill();x.stroke();x.fillStyle='#f08a80';x.beginPath();x.ellipse(mx,my+21,11,7,0,0,7);x.fill()}
   else{x.strokeStyle='#8a4038';x.lineWidth=5.5;x.lineCap='round';x.beginPath();x.moveTo(mx-22,my);x.quadraticCurveTo(mx,my+19,mx+22,my);x.stroke()}}
  return c}
/* ---------- 建模型（休息姿勢的骨架座標） ---------- */
const CACHE=new Map();A.reset.push(()=>CACHE.clear());
function build(a,T,X){const key=[a.gd,T.sk,T.hc,T.eyec,X.blink?1:0,X.open?1:0].join();let M=CACHE.get(key);if(M)return M;const J=window.AVD3.H.j.m,B=A.body.BI;
  const SK=T.sk||'#ffe2cc',HC=T.hc||'#3f6ea8',TE='#2f9a98',TE2='#1f6f78',CR='#fff3dc',CO='#f0705a',CO2='#d2503e',BR='#a5673a',BR2='#6b4226',NV='#2f3d63',GO='#f3c452';
  const cloth=new Pack(),skin=new Pack(),hair=new Pack();
  /* --- 頭：一顆光滑的球，略寬 --- */
  const C=[0,J.head[1]+.132,J.head[2]+.004],R=[.143,.147,.146],sph=(az,el,k=1)=>[C[0]+R[0]*k*Math.sin(az*D)*Math.cos(el*D),C[1]+R[1]*k*Math.sin(el*D),C[2]+R[2]*k*Math.cos(az*D)*Math.cos(el*D)];
  skin.add(ell(C,R,28),SK,B.head);for(const s of[-1,1])skin.add(ell(sph(s*88,-12,.99),[.020,.034,.026],10),SK,B.head);
  /* 臉的貼圖片 */
  const fg=grid(25,19,(u,v)=>sph(lerp(-AZ,AZ,u),lerp(E1,E0,v),1.004)),uv=[];for(let i=0;i<25;i++)for(let j=0;j<19;j++)uv.push(i/24,j/18);
  const fp=new Float32Array(fg.p),ff=new Uint16Array(fg.f),face=A.mesh({p:fp,n:A.normals(fp,ff),uv:new Float32Array(uv),f:ff},{bone:B.head});face.tex=A.texOf(faceTex(T,X));
  /* --- 頭髮：一頂貼頭的髮殼，加幾大束瀏海和後面翹起來的髮尾 --- */
  const edge=az=>{const q=Math.abs(((az+180)%360+360)%360-180);return 50+45*ss(18,78,q)+36*ss(96,150,q)};
  hair.add(grid(40,14,(u,v)=>{const az=u*360,th=edge(az)*v;return sph(az,90-th,1.055)},1),HC,B.head);
  const tuft=(a0,e0,a1,e1,W,lift=0,th=.42)=>{const P=[],n=11;for(let i=0;i<n;i++){const t=i/(n-1);P.push(sph(lerp(a0,a1,t),lerp(e0,e1,t),1.07+.035*Math.sin(Math.PI*t)+lift*t*t))}hair.add(loft(P,t=>{const w=Math.max(.0015,W*Math.pow(Math.sin(Math.PI*(.10+.90*t)),.75)*(1-.35*t));return[w,Math.max(.0012,w*th)]},i=>V.sub(P[i],C),12),HC,B.head)};
  /* 瀏海（由左到右），中間一束尖尖垂到兩眼中間 */
  tuft(-6,66,-34,13,.050);tuft(10,68,-3,7,.056);tuft(26,66,26,12,.050);tuft(-36,60,-54,14,.046);tuft(42,60,56,13,.046);
  /* 鬢角 */
  tuft(-72,44,-84,-10,.026,.02);tuft(74,44,86,-10,.026,.02);
  /* 兩側和後面的髮尾：往外翹，側面和背面的輪廓才不會是一顆球 */
  tuft(-98,30,-114,-38,.046,.10);tuft(100,30,116,-38,.046,.10);tuft(-128,20,-140,-52,.056,.20);tuft(130,20,142,-52,.056,.20);tuft(-160,24,-168,-58,.058,.22);tuft(164,24,172,-58,.058,.22);tuft(180,40,181,-50,.050,.14);
  /* 頭頂的呆毛 */
  {const t0=sph(10,84,1.04),P=[t0,V.add(t0,[.012,.040,-.006]),V.add(t0,[.040,.066,-.016]),V.add(t0,[.074,.064,-.024]),V.add(t0,[.094,.046,-.028])],Q=A.acc&&A.acc.shapes&&A.acc.shapes.smooth?A.acc.shapes.smooth(P,12):P;hair.add(loft(Q,t=>{const w=.018*(1-t)+.002;return[w,w*.6]},()=>[0,0,1],10),HC,B.head)}
  /* --- 身體：短上衣（下襬外張）、圍巾、腰帶 --- */
  const zc=y=>y<.068?J.hip[2]:y<.263?lerp(J.hip[2],J.chest[2],ss(.068,.263,y)):lerp(J.chest[2],J.neck[2],ss(.263,.586,y));
  const body=(x,y,z)=>[[B.hip,1-ss(.06,.17,y)],[B.chest,ss(.17,.32,y)],[B.spine,0]];
  const PR=[[-.120,.130],[-.105,.136],[-.04,.122],[.04,.100],[.105,.086],[.18,.090],[.30,.096],[.42,.094],[.49,.082],[.54,.062],[.585,.042]],prof=y=>{let i=0;while(i<PR.length-2&&y>PR[i+1][0])i++;return lerp(PR[i][1],PR[i+1][1],ss(PR[i][0],PR[i+1][0],y))};
  cloth.add(grid(32,30,(u,v)=>{const a=u*2*Math.PI,y=lerp(-.120,.585,v),w=prof(y)*(y<.02?1+.06*Math.cos(a*6)*ss(.02,-.11,y):1);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.80/TW]},1),TE,body);
  /* 下襬的奶油色滾邊、前襟一條 */
  cloth.add(grid(32,4,(u,v)=>{const a=u*2*Math.PI,y=lerp(-.130,-.095,v),w=(prof(-.120)+.004)*(1+.06*Math.cos(a*6));return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.80/TW]},1),CR,B.hip);
  cloth.add(grid(5,24,(u,v)=>{const y=lerp(-.093,.50,v),w=prof(y)+.003,a=lerp(-.20,.20,u);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.80/TW]}),CR,body);
  /* 褲子（上衣底下）、腰帶和釦子 */
  cloth.add(ell([0,-.010,J.hip[2]],[.066/TW,.085,.056/TW],14),NV,B.hip);
  const ringY=(y,r,t,col,bone,k=1)=>cloth.add(grid(32,9,(u,v)=>{const a=u*2*Math.PI,b=v*2*Math.PI,w=r+t*Math.cos(b);return[Math.sin(a)*w/TW,y+t*k*Math.sin(b)/TS,zc(y)+Math.cos(a)*w*.80/TW]},1),col,bone);
  ringY(.112,.090,.013,BR2,B.spine,1.5);cloth.add(ell([0,.112,zc(.112)+.092*.8/TW],[.022/TW,.026/TS,.010/TW],10),GO,B.spine);
  /* 圍巾：脖子一大圈（把脖子整個蓋住），背後垂兩條 */
  cloth.add(grid(32,12,(u,v)=>{const a=u*2*Math.PI,b=v*2*Math.PI,t=.034*(1+.10*Math.cos(a*5)),w=.074+t*Math.cos(b);return[Math.sin(a)*w/TW,.578+t*1.05*Math.sin(b)/TS-.012*Math.cos(a)/TS,zc(.578)+.004+Math.cos(a)*w*.92/TW]},1),CO,B.chest);
  for(const s of[-1,1]){const P=[];for(let i=0;i<9;i++){const t=i/8;P.push([(s*.030+s*.016*t)/TW,.575-(.02+.30*t)/TS*.8,zc(.5)-(.070+.030*t+.012*Math.sin(t*5+s))/TW])}cloth.add(loft(P,t=>[(.026+.006*t)/TW,.007/TW],()=>[0,0,-1],8),s>0?CO:CO2,B.chest)}
  /* --- 手：蓬袖、長手套、圓圓的手 --- */
  for(const s of['L','R']){const k=s==='L'?1:-1,ua=J['ua'+s],la=J['la'+s],ha=J['ha'+s],w=V.nz(V.sub(J['e'+s],ha)),u=V.nz(V.sub(la,ua));
    const fd=V.nz(V.sub(ha,la));cloth.add(cap(V.add(ua,u,.005),V.add(la,u,-.035),.054,.050,16),CR,B['ub'+s]);cloth.add(cap(V.add(la,u,-.075),V.add(la,u,-.035),.054,.052,16),TE2,B['ub'+s]);
    cloth.add(cap(la,V.add(ha,fd,-.05),.040,.040),CR,B['la'+s]);cloth.add(cap(V.add(ha,fd,-.085),V.add(ha,fd,-.02),.050,.046),sd(BR,.18),B['la'+s]);
    cloth.add(ell(V.add(ha,w,.040),[.047,.047,.047],12),BR,B['ha'+s]);cloth.add(ell(V.add(V.add(ha,w,.030),V.nz(V.sub(J['th'+s],ha)),.040),[.020,.020,.020],8),BR,B['ha'+s])}
  /* --- 腿：短褲管、大靴子（反折靴口、圓鞋頭） --- */
  for(const s of['L','R']){const ul=J['ul'+s],ll=J['ll'+s],ft=J['ft'+s],d=V.nz(V.sub(ft,ll));
    cloth.add(cap(ul,ll,.056,.050),NV,B['ul'+s]);cloth.add(cap(V.add(ll,d,-.02),ft,.060,.054),BR,B['ll'+s]);
    cloth.add(grid(20,7,(uu,v)=>{const a=uu*2*Math.PI,b=v*2*Math.PI,c=V.add(ll,d,.03),e1=[1,0,0],e2=V.cr(d,e1),r=.062+.012*Math.cos(b);return[0,1,2].map(q=>c[q]+(e1[q]*Math.cos(a)+e2[q]*Math.sin(a))*r+d[q]*.045*Math.sin(b))},1),sd(BR,.18),B['ll'+s]);
    cloth.add(ell([ft[0],ft[1]-.022,ft[2]+.040],[.058,.048,.098],14),BR2,B['ft'+s]);cloth.add(ell([ft[0],ft[1]-.062,ft[2]+.036],[.060,.012,.100],10),sd(BR2,-.35),B['ft'+s])}
  M={y0:cloth.y0,parts:[
    {g:skin.mesh(),shade:[.95,.88,.88],olc:[.42,.26,.24],thr:.36,recv:0},
    {g:cloth.mesh(),shade:[.70,.66,.80],olc:[.24,.20,.28],thr:.47},
    {g:hair.mesh(),shade:[.72,.70,.86],olc:[.14,.18,.30],thr:.50,spec:.955,recv:0},
    {g:face,flat:1,blend:1,noline:1,nocast:1}]};
  CACHE.set(key,M);if(CACHE.size>6){const k=CACHE.keys().next().value,o=CACHE.get(k);CACHE.delete(k);o.parts.forEach(q=>A.free(q.g))}return M}
/* 骨架的比例（給 A.body.skel 用） */
let SH=null;const shape=()=>SH||(SH=Object.assign({},A.shape({gd:0}),{id:'chibi',ch:1,cb:2,k:1,hd:1,hw:1/HEADW,nk:1,nl:-.06,ts:TS,tw:TW,ll:LL,al:AL,hn:1.15,arm:1,fa:1,leg:1,cf:1,ft:1,fx:.62,gs:LL,out:0,fwd:0,on:0}));
const HAND=new Map();A.reset.push(()=>HAND.clear());
function person(a,pose,ph,T){const B=A.body,P=Object.assign({},B.poseOf(pose,ph,a.hd)),X={blink:P.e===21||P.blink,open:P.m===1||P.m===15},M=build(a,T,X),parts=M.parts.slice();
  if(a.hd){P.grip={L:Object.assign({hd:1},A.grip.hdSpec(a.hd))};let h=HAND.get(a.hd);if(!h){h=A.acc.hand(a.hd).map(q=>A.mesh(q.m,q.o));HAND.set(a.hd,h)}h.forEach(g=>parts.push({g}))}
  const S_=shape(),S=B.skel('m',S_,P,-M.y0);S.U=A.shapeU(S_);return{parts,sk:S,P,U1:0}}
A.chibi={person,shape,build};
})();
