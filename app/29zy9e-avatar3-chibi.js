/* ===== 可愛版人物（全新模型，不是拿寫實人偶縮放）=====
   做法參考可愛大頭身 3D 遊戲的共通畫法：頭是一顆光滑的圓球、五官用畫的貼在臉上、頭髮是幾大塊、沒有脖子、
   身體是簡單的錐形、手是圓球手套、靴子偏大。比例照 RO 遊戲內站姿量到的數字（含頭髮約 3.5 頭身）。角色與服裝原創。
   只沿用骨架（A.body.skel）和動作，所以走路、慢跑、揮劍都直接能用。用法：人物資料加 ch:1。 */
(()=>{
const A=window.AV3_,{V,ss,hex}=A,D=Math.PI/180,HEADW=.78;
/* 骨架比例：腿、軀幹、手各縮多少（寬度不縮，下面的模型直接照最後要的粗細做） */
const TW=.62,TS=.665,LL=.37,AL=.56;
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
  add(s,col,bone){const k=this.p.length/3,p=new Float32Array(s.p),f=new Uint32Array(s.f),n=A.normals(p,f),fn=typeof col==='function',c0=fn?null:hex(col).map(v=>Math.round(v*255));for(let i=0;i<p.length;i+=3){const c=fn?col(p[i],p[i+1],p[i+2]):c0;this.p.push(p[i],p[i+1],p[i+2]);this.n.push(n[i],n[i+1],n[i+2]);this.c.push(c[0],c[1],c[2],255);const w=typeof bone==='function'?bone(p[i],p[i+1],p[i+2]):[[bone,1]];let s_=0;for(let j=0;j<3;j++){const q=w[j]||[0,0],v=j===2||!w[j+1]?255-s_:Math.round(q[1]*255);this.bi.push(q[0]);this.bw.push(w[j]?Math.max(0,v):0);s_+=w[j]?Math.max(0,v):0;if(!w[j+1]){for(let z=j+1;z<3;z++){this.bi.push(0);this.bw.push(0)}break}}this.y0=Math.min(this.y0,p[i+1])}for(const v of s.f)this.f.push(v+k);return this}
  mesh(o){return A.mesh({p:new Float32Array(this.p),n:new Float32Array(this.n),c:new Uint8Array(this.c),bi:new Uint8Array(this.bi),bw:new Uint8Array(this.bw),f:new Uint32Array(this.f)},o||{})}}
const sd=(h,k)=>'#'+hex(h).map(v=>Math.round(255*(k<0?v*(1+k):v+(1-v)*k)).toString(16).padStart(2,'0')).join('');
/* ---------- 臉：直接畫在一張圖上，貼在頭的前面 ---------- */
const AZ=66,E0=-62,E1=40,FW=768,FH=544;
function faceTex(T,X){const c=document.createElement('canvas');c.width=FW;c.height=FH;const x=c.getContext('2d'),dk='#2e1c1a',px=az=>(az+AZ)/(2*AZ)*FW,py=el=>(E1-el)/(E1-E0)*FH,blink=X&&X.blink;
  /* 腮紅很淡 */
  for(const s of[-1,1]){const g=x.createRadialGradient(px(s*40),py(-31),2,px(s*40),py(-31),46);g.addColorStop(0,'rgba(240,120,110,.34)');g.addColorStop(1,'rgba(240,120,110,0)');x.fillStyle=g;x.fillRect(px(s*40)-52,py(-31)-52,104,104)}
  /* 眼睛：直長的深色橢圓，上緣一條較寬的眼線，左上一點亮光，下緣帶一點褐色 */
  for(const s of[-1,1]){const cx=px(s*27),cy=py(-15),w=44,h=78;x.save();x.translate(cx,cy);x.scale(s,1);
    if(blink){x.strokeStyle=dk;x.lineWidth=10;x.lineCap='round';x.beginPath();x.moveTo(-w,8);x.quadraticCurveTo(0,24,w,6);x.stroke();x.restore();continue}
    const g=x.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#241512');g.addColorStop(.55,'#3a231d');g.addColorStop(1,'#8a5a44');x.fillStyle=g;x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.92)';x.beginPath();x.ellipse(-w*.30,-h*.46,w*.26,h*.16,-.3,0,7);x.fill();
    x.strokeStyle=dk;x.lineCap='round';x.lineWidth=12;x.beginPath();x.moveTo(-w*1.12,-h*.66);x.quadraticCurveTo(0,-h*1.20,w*1.22,-h*.60);x.stroke();x.restore()}
  /* 眉毛：細細一筆，多半被瀏海蓋住 */
  x.strokeStyle='rgba(90,56,44,.8)';x.lineWidth=6;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.moveTo(px(s*17),py(8));x.quadraticCurveTo(px(s*27),py(11),px(s*37),py(7));x.stroke()}
  /* 嘴：很小的一筆 */
  {const mx=px(0),my=py(-44);if(X&&X.open){x.fillStyle='#a8463c';x.beginPath();x.ellipse(mx,my+4,13,11,0,0,7);x.fill()}
   else{x.strokeStyle='#9a5246';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(mx-11,my);x.quadraticCurveTo(mx,my+7,mx+11,my);x.stroke()}}
  return c}
/* ---------- 建模型（休息姿勢的骨架座標） ---------- */
const CACHE=new Map();A.reset.push(()=>CACHE.clear());
function build(a,T,X){const key=[a.gd,T.sk,T.hc,T.eyec,X.blink?1:0,X.open?1:0].join();let M=CACHE.get(key);if(M)return M;const J=window.AVD3.H.j.m,B=A.body.BI;
  const SK=T.sk||'#fbd9c2',HC=(()=>{const a=hex(T.hc||'#5b78ad'),b=hex('#c9b3a0');return'#'+a.map((v,i)=>Math.round(255*(v*.68+b[i]*.32)).toString(16).padStart(2,'0')).join('')})(),HC2=sd(HC,.16),HC3=sd(HC,-.14),SHI='#63b3a8',SHI2='#3f8a84',VE='#3b4c78',VE2='#f0e4c4',NE='#ee7a62',NE2='#cf5a48',TR='#dcc9a0',TR2='#bfa97e',BR='#5a4648',BR2='#3c2e32',BR3='#7b6264',GO='#e8c060',LE='#a8683e';
  /* 布料的顏色：往下漸漸變深，再加幾道斜的皺褶暗紋（f 皺褶密度、g 上下漸層的範圍 [y低,y高]） */
  const fab=(h,f=38,g=[-.8,.6],k=.20)=>{const c=hex(h);return(x,y,z)=>{const w=Math.pow(.5+.5*Math.sin(y*f+x*f*.7+z*f*.5+Math.sin(x*23+z*17)*1.3),5),m=1-k*w-.16*(1-ss(g[0],g[1],y));return c.map((v,i)=>Math.round(255*Math.min(1,v*m*(i===2?1+.05*w:1))))}};
  const cloth=new Pack(),skin=new Pack(),hair=new Pack();
  /* --- 頭：上面是圓的頭蓋，下面往前長出臉頰和下巴（側面看下巴在臉的前下方，不是往脖子縮） --- */
  const C=[0,J.head[1]+.152,J.head[2]-.046],R1=[.137,.140,.146],C2=[0,-.078,.052],R2=[.104,.094,.096];
  const rad=d=>{const t1=1/Math.hypot(d[0]/R1[0],d[1]/R1[1],d[2]/R1[2]);let a=0,b=0,c=-1;for(let q=0;q<3;q++){a+=d[q]*d[q]/R2[q]/R2[q];b+=-2*C2[q]*d[q]/R2[q]/R2[q];c+=C2[q]*C2[q]/R2[q]/R2[q]}const t2=(-b+Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a);return Math.pow(Math.pow(t1,9)+Math.pow(t2,9),1/9)};
  const dir=(az,el)=>[Math.sin(az*D)*Math.cos(el*D),Math.sin(el*D),Math.cos(az*D)*Math.cos(el*D)],TILT=13*D,ct=Math.cos(TILT),st=Math.sin(TILT),sph=(az,el,k=1)=>{const d=dir(az,el),r=rad(d)*k,y=d[1]*r,z=d[2]*r;/* 整顆頭往上抬一點：動作裡頭會微微低下，抬回來側面才不會像低頭駝背 */return[C[0]+d[0]*r,C[1]+y*ct+z*st,C[2]-y*st+z*ct]};
  skin.add(grid(48,36,(u,v)=>sph(u*360,lerp(-89.9,89.9,v)),1),SK,B.head);
  for(const s of[-1,1])skin.add(ell(sph(s*88,-16,.99),[.016,.030,.024],10),SK,B.head);
  /* 脖子：短短一截 */
  skin.add(cap([0,.53,-.014],[0,J.head[1]+.03,J.head[2]-.050],.036/TW,.034/TW,12),SK,B.neck);
  /* 臉的貼圖片 */
  const fg=grid(29,23,(u,v)=>sph(lerp(-AZ,AZ,u),lerp(E1,E0,v),1.005)),uv=[];for(let i=0;i<29;i++)for(let j=0;j<23;j++)uv.push(i/28,j/22);
  const fp=new Float32Array(fg.p),ff=new Uint16Array(fg.f),face=A.mesh({p:fp,n:A.normals(fp,ff),uv:new Float32Array(uv),f:ff},{bone:B.head});face.tex=A.texOf(faceTex(T,X));
  /* --- 頭髮：貼頭的底層，上面疊三層一束一束的髮束（瀏海、頭頂往外放射、後腦和髮尾），髮尾收尖往外翹 --- */
  const edge=az=>{const q=Math.abs(((az+180)%360+360)%360-180);return 52+50*ss(20,80,q)+38*ss(100,150,q)};
  hair.add(grid(40,14,(u,v)=>{const az=u*360,th=edge(az)*v;return sph(az,90-th,1.085)},1),HC3,B.head);
  let tn=0;const tuft=(a0,e0,a1,e1,W,lift=0,base=1.08,th=.40)=>{const P=[],n=11;for(let i=0;i<n;i++){const t=i/(n-1);P.push(sph(lerp(a0,a1,t),lerp(e0,e1,t),base+.03+.045*Math.sin(Math.PI*t)+lift*2.6*t*t*t))}hair.add(loft(P,t=>{const w=Math.max(.0012,W*Math.pow(Math.sin(Math.PI*(.14+.86*t)),1.1)*(1-.2*t));return[w,Math.max(.001,w*th)]},i=>V.sub(P[i],C),10),[HC,HC2,HC,HC3][tn++%4],B.head)};
  /* 後腦下層：髮尾到脖子，往外翹 */
  for(const [a,e,l] of[[104,-46,.10],[126,-52,.13],[150,-56,.15],[172,-58,.13],[194,-58,.15],[216,-54,.14],[238,-50,.12],[258,-46,.10]])tuft(a-6,34,a+2,e,.050,l,1.07);
  /* 頭頂放射層：從頭頂偏後的髮旋往四周，髮尾離開頭皮翹起來 */
  for(const [a,e,l,w] of[[62,-6,.10,.046],[88,-14,.16,.050],[114,-6,.20,.050],[140,-12,.17,.052],[166,-4,.21,.052],[190,-14,.17,.052],[214,-4,.21,.052],[240,-12,.17,.050],[266,-6,.19,.050],[290,-14,.13,.046]])tuft(a+10,80,a,e,w,l,1.10);
  /* 鬢角：蓋住耳朵垂到臉頰旁 */
  tuft(-64,48,-74,-34,.036,.05,1.07);tuft(66,48,76,-34,.036,.05,1.07);tuft(-80,46,-92,-26,.038,.10,1.08);tuft(82,46,94,-26,.038,.10,1.08);
  /* 瀏海：七束，長短不一，垂到眼睛上緣，中間偏一邊分 */
  for(const [a0,a1,e,w] of[[-40,-56,2,.040],[-28,-38,8,.042],[-16,-20,3,.042],[-2,-4,9,.040],[10,10,-2,.036],[20,26,7,.042],[32,42,3,.042],[44,58,4,.040]])tuft(a0*.6+4,72,a1,e,w,.015,1.09,.34);
  /* 頭頂兩撮翹毛 */
  tuft(150,84,40,70,.022,.20,1.10);tuft(200,82,300,64,.020,.16,1.10);
  /* --- 身體：襯衫、敞開的背心、領巾、腰帶和腰包 --- */
  const zc=y=>lerp(J.hip[2],-.016,ss(-.02,.20,y));
  const body=(x,y,z)=>[[B.hip,1-ss(.06,.17,y)],[B.chest,ss(.17,.32,y)],[B.spine,0]];
  const PR=[[-.02,.102],[.06,.106],[.14,.100],[.22,.098],[.32,.106],[.43,.106],[.50,.094],[.55,.064],[.60,.038]],prof=y=>{let i=0;while(i<PR.length-2&&y>PR[i+1][0])i++;return lerp(PR[i][1],PR[i+1][1],ss(PR[i][0],PR[i+1][0],y))};
  const lathe=(y0,y1,a0,a1,off,col,bone,nu=32,nv=24,cyc=0,fn)=>cloth.add(grid(nu,nv,(u,v)=>{const a=lerp(a0,a1,u),y=lerp(y0,y1,v),w=prof(y)+off+(fn?fn(a,y):0);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]},cyc),col,bone);
  lathe(-.02,.60,0,2*Math.PI,0,fab(SHI,44,[.0,.5]),body,32,26,1);
  /* 背心：前面敞開，下襬略外張，邊緣一圈深色 */
  lathe(.060,.535,.42,2*Math.PI-.42,.009,fab(VE,40,[.05,.5]),body,30,22,0,(a,y)=>.012*ss(.22,.06,y));
  lathe(.046,.066,.42,2*Math.PI-.42,.012,VE2,body,30,3,0,(a,y)=>.012);
  for(const s of[-1,1])cloth.add(grid(4,22,(u,v)=>{const a=s*(.42+.10*(u-.5)),y=lerp(.05,.53,v),w=prof(y)+.011+.012*ss(.22,.06,y);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),VE2,body);
  /* 襯衫前襟的釦子 */
  for(const y of[.20,.30,.40])cloth.add(ell([0,y,zc(y)+(prof(y)+.002)*.82/TW],[.009/TW,.009/TS,.005/TW],6),SHI2,body);
  /* 褲腰、腰帶、釦環、右邊的腰包 */
  cloth.add(ell([0,-.012,J.hip[2]],[.100/TW,.092,.082/TW],16),fab(TR,36,[-.1,.08]),B.hip);
  lathe(-.03,.052,0,2*Math.PI,.004,TR,B.hip,32,4,1);
  const ringY=(y,r,t,col,bone,k=1)=>cloth.add(grid(32,9,(u,v)=>{const a=u*2*Math.PI,b=v*2*Math.PI,w=r+t*Math.cos(b);return[Math.sin(a)*w/TW,y+t*k*Math.sin(b)/TS,zc(y)+Math.cos(a)*w*.82/TW]},1),col,bone);
  ringY(.058,.104,.011,LE,B.hip,1.5);cloth.add(ell([0,.058,zc(.058)+.106*.82/TW],[.020/TW,.024/TS,.009/TW],8),GO,B.hip);
  cloth.add(ell([-.106/TW,.004,J.hip[2]+.030/TW],[.030/TW,.050,.042/TW],10),LE,B.hip);cloth.add(ell([-.112/TW,.028,J.hip[2]+.030/TW],[.030/TW,.026,.045/TW],10),sd(LE,.2),B.hip);
  /* 領巾：繞脖子一圈，前面打結垂兩個小角 */
  cloth.add(grid(28,10,(u,v)=>{const a=u*2*Math.PI,b=v*2*Math.PI,t=.030*(1+.12*Math.cos(a*5)),w=.060+t*Math.cos(b);return[Math.sin(a)*w/TW,.566+t*1.1*Math.sin(b)/TS-.016*Math.cos(a)/TS,zc(.566)+.002+Math.cos(a)*w*.90/TW]},1),NE,B.chest);
  
  for(const s of[-1,1]){const P=[];for(let i=0;i<9;i++){const t=i/8;P.push([(s*.030+s*.022*t)/TW,.565-.25*t,-.016-(.085+.030*t+.012*Math.sin(t*5+s))/TW])}cloth.add(loft(P,t=>[(.026+.008*t)/TW,.007/TW],()=>[0,0,-1],8),s>0?fab(NE,60,[.3,.6]):NE2,B.chest)}
  /* --- 手：捲到手肘的襯衫袖、露出的前臂收細、皮護腕、有手指的手 --- */
  for(const s of['L','R']){const ua=J['ua'+s],la=J['la'+s],ha=J['ha'+s],w=V.nz(V.sub(J['e'+s],ha)),u=V.nz(V.sub(la,ua)),fd=V.nz(V.sub(ha,la)),td=V.nz(V.sub(J['th'+s],ha)),nn=V.nz(V.cr(w,td)),lat=V.nz(V.cr(nn,w));
    cloth.add(cap(V.add(ua,u,.004),V.add(la,u,-.030),.060,.057,16),fab(SHI,46,[.25,.5]),B['ub'+s]);cloth.add(cap(V.add(la,u,-.070),V.add(la,u,-.028),.060,.062,16),SHI2,B['ub'+s]);
    skin.add(cap(V.add(la,fd,-.01),V.add(ha,fd,-.02),.047,.040),SK,B['la'+s]);cloth.add(cap(V.add(ha,fd,-.095),V.add(ha,fd,-.040),.044,.043),LE,B['la'+s]);
    /* 手掌是扁的，四根手指並排，拇指另外 */
    skin.add(loft([V.add(ha,w,-.012),V.add(ha,w,.004),V.add(ha,w,.026),V.add(ha,w,.046),V.add(ha,w,.056)],t=>{const r=.046*Math.pow(Math.sin(Math.PI*(.12+.80*t)),.5);return[r,r*.56]},()=>nn,12),SK,B['ha'+s]);
    for(let i=0;i<4;i++){const o=V.add(V.add(ha,w,.046),lat,(i-1.5)*.020);skin.add(cap(o,V.add(V.add(o,w,.030-(i===0||i===3?.005:0)),nn,-.004),.013,.011,8),SK,B['f1'+s]||B['ha'+s])}
    {const o=V.add(V.add(ha,w,.012),td,.016);skin.add(cap(o,V.add(V.add(o,td,.022),w,.016),.015,.012,8),SK,B['th'+s]||B['ha'+s])}}
  /* --- 腿：寬鬆的長褲，褲管往下略寬蓋住鞋口；鞋子大而圓、有鞋頭和鞋底 --- */
  for(const s of['L','R']){const ul=J['ul'+s],ll=J['ll'+s],ft=J['ft'+s],d=V.nz(V.sub(ft,ll));
    cloth.add(cap(ul,V.add(ll,d,.02),.072,.068),fab(TR,34,[-.4,.06]),B['ul'+s]);cloth.add(cap(V.add(ll,d,-.03),V.add(ft,d,-.03),.066,.066),fab(BR,30,[-.8,-.3],.14),B['ll'+s]);
    cloth.add(grid(20,6,(uu,v)=>{const a=uu*2*Math.PI,b=v*2*Math.PI,c=V.add(ll,d,.035),e1=[1,0,0],e2=V.cr(d,e1),r=.070+.010*Math.cos(b);return[0,1,2].map(q=>c[q]+(e1[q]*Math.cos(a)+e2[q]*Math.sin(a))*r+d[q]*.040*Math.sin(b))},1),VE2,B['ll'+s]);
    cloth.add(ell([ft[0],ft[1]-.020,ft[2]+.034],[.072,.056,.118],14),BR,B['ft'+s]);cloth.add(ell([ft[0],ft[1]-.026,ft[2]+.104],[.060,.044,.054],10),BR3,B['ft'+s]);cloth.add(ell([ft[0],ft[1]-.068,ft[2]+.034],[.075,.014,.122],10),BR2,B['ft'+s])}
  M={y0:cloth.y0,parts:[
    {g:skin.mesh(),shade:[.90,.72,.66],olc:[.42,.22,.16],thr:.40,recv:0},
    {g:cloth.mesh(),shade:[.66,.54,.58],olc:[.30,.17,.14],thr:.46},
    {g:hair.mesh(),shade:[.66,.52,.56],olc:[.30,.16,.14],thr:.48,spec:.955,recv:0},
    {g:face,flat:1,blend:1,noline:1,nocast:1}]};
  CACHE.set(key,M);if(CACHE.size>6){const k=CACHE.keys().next().value,o=CACHE.get(k);CACHE.delete(k);o.parts.forEach(q=>A.free(q.g))}return M}
/* 骨架的比例（給 A.body.skel 用） */
let SH=null;const shape=()=>SH||(SH=Object.assign({},A.shape({gd:0}),{id:'chibi',ch:1,cb:2,k:1,hd:.87,hw:1/HEADW,nk:1,nl:-.06,ts:TS,tw:TW,ll:LL,al:AL,hn:1.15,arm:1,fa:1,leg:1,cf:1,ft:1,fx:.62,gs:LL,out:0,fwd:0,on:0}));
const HAND=new Map();A.reset.push(()=>HAND.clear());
function person(a,pose,ph,T){const B=A.body,P=Object.assign({},B.poseOf(pose,ph,a.hd)),X={blink:P.e===21||P.blink,open:P.m===1||P.m===15},M=build(a,T,X),parts=M.parts.slice();
  if(a.hd){P.grip={L:Object.assign({hd:1},A.grip.hdSpec(a.hd))};let h=HAND.get(a.hd);if(!h){h=A.acc.hand(a.hd).map(q=>A.mesh(q.m,q.o));HAND.set(a.hd,h)}h.forEach(g=>parts.push({g}))}
  const S_=shape(),S=B.skel('m',S_,P,-M.y0);S.U=A.shapeU(S_);return{parts,sk:S,P,U1:0}}
A.chibi={person,shape,build};
})();
