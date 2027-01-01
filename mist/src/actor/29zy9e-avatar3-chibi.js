/* ===== 可愛版人物（全新模型，不是拿寫實人偶縮放）=====
   做法參考可愛大頭身 3D 遊戲的共通畫法：頭是一顆光滑的圓球、五官用畫的貼在臉上、頭髮是幾大塊、沒有脖子、
   身體是簡單的錐形、手是圓球手套、靴子偏大。比例照 RO 遊戲內站姿量到的數字（含頭髮約 3.5 頭身）。角色與服裝原創。
   只沿用骨架（A.body.skel）和動作，所以走路、慢跑、揮劍都直接能用。用法：人物資料加 ch:1。 */
(()=>{
const A=window.AV3_,{V,ss,hex}=A,D=Math.PI/180,HEADW=.78;
/* 骨架比例：腿、軀幹、手各縮多少（寬度不縮，下面的模型直接照最後要的粗細做） */
let TW=.62,TS=.665,LL=.37,AL=.56;
/* ---------- 形狀工具：都回傳 {p:[...],f:[...]} ---------- */
const grid=(nu,nv,fn,cu)=>{const p=[],f=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)p.push(...fn(cu?i/nu:i/(nu-1),j/(nv-1)));for(let i=0;i<(cu?nu:nu-1);i++)for(let j=0;j<nv-1;j++){const a=i*nv+j,b=((i+1)%nu)*nv+j;f.push(a,b,b+1,a,b+1,a+1)}return{p,f}};
const ell=(c,r,n=20)=>grid(n+6,n,(u,v)=>{const a=u*2*Math.PI,e=(v-.5)*Math.PI;return[c[0]+r[0]*Math.sin(a)*Math.cos(e),c[1]+r[1]*Math.sin(e),c[2]+r[2]*Math.cos(a)*Math.cos(e)]},1);
/* 沿著一條線的管子：P 經過的點、R(t)→[寬,厚]、N(i) 每一點「厚」的方向 */
const loft=(P,R,N,k=12)=>{const m=P.length;return grid(k,m,(u,v)=>{const i=Math.round(v*(m-1)),T=V.nz(V.sub(P[Math.min(m-1,i+1)],P[Math.max(0,i-1)]));let n=N?N(i):Math.abs(T[1])>.9?[1,0,0]:[0,1,0];n=V.nz(V.add(n,T,-V.dot(n,T)));const b=V.cr(T,n),r=R(i/(m-1)),a=u*2*Math.PI;return[0,1,2].map(q=>P[i][q]+b[q]*Math.cos(a)*r[0]+n[q]*Math.sin(a)*r[1])},1)};
/* 兩端是圓的柱子（手臂、腿） */
const cap=(a,b,ra,rb,k=14)=>{const d=V.sub(b,a),L=V.len(d),P=[],R=[],n=7;for(let i=0;i<=n;i++){const q=i/n*Math.PI/2;P.push(V.add(a,d,-ra*Math.cos(q)/L));R.push(ra*Math.sin(q))}for(let i=1;i<6;i++){P.push(V.add(a,d,i/6));R.push(ra+(rb-ra)*i/6)}for(let i=n;i>=0;i--){const q=i/n*Math.PI/2;P.push(V.add(b,d,rb*Math.cos(q)/L));R.push(rb*Math.sin(q))}return loft(P,t=>{const r=Math.max(1e-4,R[Math.round(t*(P.length-1))]);return[r,r]},null,k)};
const lerp=(a,b,t)=>a+(b-a)*t;
/* 粗細會變的柱子（小腿肚、腳踝）：R＝[[位置0～1,半徑],…] */
const tube=(a,b,R,k=14)=>{const d=V.sub(b,a),L=V.len(d),rr=t=>{let i=0;while(i<R.length-2&&t>R[i+1][0])i++;return lerp(R[i][1],R[i+1][1],ss(R[i][0],R[i+1][0],t))},P=[],Q=[],n=7,m=12,ra=rr(0),rb=rr(1);for(let i=0;i<=n;i++){const q=i/n*Math.PI/2;P.push(V.add(a,d,-ra*Math.cos(q)/L));Q.push(ra*Math.sin(q))}for(let i=1;i<m;i++){P.push(V.add(a,d,i/m));Q.push(rr(i/m))}for(let i=n;i>=0;i--){const q=i/n*Math.PI/2;P.push(V.add(b,d,rb*Math.cos(q)/L));Q.push(rb*Math.sin(q))}return loft(P,t=>{const r=Math.max(1e-4,Q[Math.round(t*(P.length-1))]);return[r,r]},null,k)};
/* ---------- 把很多形狀收成一塊模型：每個點記顏色和跟哪根骨頭 ---------- */
/* 骨盆以下的布（外套下襬、長袍）：左半邊跟左腿、右半邊跟右腿，走路時腿才不會穿出來。38、39＝裙襬專用骨頭（skel 裡算） */
const skirt=(w,x,y)=>{if(y>.03||w[0][0]!==A.body.BI.hip)return w;const k=ss(.03,-.13,y),l=ss(-.085,.085,x);return[[w[0][0],1-k],[38,k*l],[39,k*(1-l)]]};
class Pack{constructor(){this.p=[];this.n=[];this.c=[];this.bi=[];this.bw=[];this.f=[];this.y0=9}
  add(s,col,bone){const k=this.p.length/3,p=new Float32Array(s.p),f=new Uint32Array(s.f),n=s.n||A.normals(p,f),fn=typeof col==='function',c0=fn?null:hex(col).map(v=>Math.round(v*255));for(let i=0;i<p.length;i+=3){const c=fn?col(p[i],p[i+1],p[i+2],i/3):c0;this.p.push(p[i],p[i+1],p[i+2]);this.n.push(n[i],n[i+1],n[i+2]);this.c.push(c[0],c[1],c[2],255);const w=skirt(typeof bone==='function'?bone(p[i],p[i+1],p[i+2]):[[bone,1]],p[i],p[i+1]);let s_=0;for(let j=0;j<3;j++){const q=w[j]||[0,0],v=j===2||!w[j+1]?255-s_:Math.round(q[1]*255);this.bi.push(q[0]);this.bw.push(w[j]?Math.max(0,v):0);s_+=w[j]?Math.max(0,v):0;if(!w[j+1]){for(let z=j+1;z<3;z++){this.bi.push(0);this.bw.push(0)}break}}this.y0=Math.min(this.y0,p[i+1])}for(const v of s.f)this.f.push(v+k);return this}
  mesh(o){return A.mesh({p:new Float32Array(this.p),n:new Float32Array(this.n),c:new Uint8Array(this.c),bi:new Uint8Array(this.bi),bw:new Uint8Array(this.bw),f:new Uint32Array(this.f)},o||{})}}
/* 裝備換色表：建模型時把這套衣服原本的顏色換成裝備的顏色（29zy9k） */
let DYE=null,SKIP=null;const dye=h=>DYE&&DYE[h]||h;
const sd=(h,k)=>'#'+hex(dye(h)).map(v=>Math.round(255*(k<0?v*(1+k):v+(1-v)*k)).toString(16).padStart(2,'0')).join('');
/* ---------- 五個版本的設定（cv 1～5）：臉型、眼睛、髮型、體型、服裝都不同 ---------- */
const VAR={
 1:{tw:.62,ts:.665,ll:.50,al:.56,hd:.87,R1:[.137,.140,.146],C2:[0,-.078,.052],R2:[.104,.094,.096],eye:{s:'ro',w:44,h:78,az:27,el:-15},hc:'#4d73ad',sk:'#fbd9c2'},
 2:{tw:.70,ts:.64,ll:.33,al:.54,hd:.92,R1:[.142,.136,.146],C2:[0,-.066,.046],R2:[.118,.092,.100],eye:{s:'ro2',w:48,h:70,az:30,el:-12},hc:'#a5603a',sk:'#fcd6bc'},
 3:{tw:.57,ts:.70,ll:.55,al:.60,hd:.80,R1:[.132,.140,.144],C2:[0,-.086,.050],R2:[.094,.098,.092],eye:{s:'iris',w:50,h:66,az:26,el:-14,c:'#3f8fd0',r:-.07,bw:1.35,bi:-3,mo:'smirk'},hc:'#e0b45a',sk:'#fde0c8'},
 4:{tw:.72,ts:.66,ll:.35,al:.58,hd:.88,R1:[.140,.136,.146],C2:[0,-.072,.050],R2:[.112,.096,.098],eye:{s:'dot',w:30,h:44,az:29,el:-14},hc:'#3a3f48',sk:'#f0c29c'},
 6:{tw:.54,ts:.66,ll:.57,al:.60,hd:.84,R1:[.135,.140,.145],C2:[0,-.082,.050],R2:[.097,.096,.093],eye:{s:'iris',w:52,h:68,az:27,el:-14,c:'#4fa06a',r:-.04,la:1,bo:3,bw:.9},hc:'#9a6238',sk:'#fde0c8'},
 7:{tw:.50,ts:.70,ll:.59,al:.62,hd:.79,R1:[.132,.140,.144],C2:[0,-.088,.050],R2:[.093,.098,.092],eye:{s:'calm',w:52,h:58,az:26,el:-13,c:'#c0544e',r:-.13,bw:1.5,bi:-7,bo:2},hc:'#30343f',sk:'#f6d2b8'},
 8:{tw:.55,ts:.62,ll:.44,al:.54,hd:.93,R1:[.138,.138,.146],C2:[0,-.074,.048],R2:[.106,.094,.097],eye:{s:'iris',w:56,h:74,az:28,el:-14,c:'#d0863a',r:.09,la:1,bi:4,bo:1,bw:.85,mo:'cat'},hc:'#ea8f98',sk:'#fde4d4'},
 9:{tw:.74,ts:.63,ll:.42,al:.55,hd:.93,R1:[.140,.137,.146],C2:[0,-.070,.048],R2:[.112,.094,.098],eye:{s:'iris',w:54,h:64,az:29,el:-13,c:'#7a5a3a',bw:1.7,bi:-1,fr:1,mo:'grin'},hc:'#d06a2c',sk:'#f8d4b4'},
 5:{tw:.56,ts:.68,ll:.51,al:.58,hd:.84,R1:[.134,.142,.146],C2:[0,-.084,.050],R2:[.098,.098,.094],eye:{s:'calm',w:50,h:62,az:27,el:-15,c:'#8a6fd0',r:.05,bw:.8,bo:-2},hc:'#cfd3e2',sk:'#fde4d4'}};
/* ---------- 臉：直接畫在一張圖上，貼在頭的前面 ---------- */
const AZ=66,E0=-62,E1=40,FW=768,FH=544;
function faceTex(T,X,cf){const c=document.createElement('canvas');c.width=FW;c.height=FH;const x=c.getContext('2d'),dk='#2e1c1a',px=az=>(az+AZ)/(2*AZ)*FW,py=el=>(E1-el)/(E1-E0)*FH,ex=(X&&X.ex)||'normal',blink=(X&&X.blink)||ex==='blink',E=cf.eye,mad=ex==='angry'||ex==='cast';
  if(!E.nr)for(const s of[-1,1]){const g=x.createRadialGradient(px(s*41),py(-33),2,px(s*41),py(-33),46);g.addColorStop(0,'rgba(240,120,110,.34)');g.addColorStop(1,'rgba(240,120,110,0)');x.fillStyle=g;x.fillRect(px(s*41)-52,py(-33)-52,104,104)}
  if(E.fr){x.fillStyle='rgba(170,96,70,.55)';for(const s of[-1,1])for(const [a,e] of[[33,-29],[39,-27],[45,-30],[36,-33],[42,-34]]){x.beginPath();x.arc(px(s*a),py(e),3.2,0,7);x.fill()}}
  for(const s of[-1,1]){const cx=px(s*E.az),cy=py(E.el),w=E.w,h=E.h;x.save();x.translate(cx,cy);x.scale(s,1);x.rotate(E.r||0);x.lineCap='round';
    if(blink){x.strokeStyle=dk;x.lineWidth=10;x.beginPath();x.moveTo(-w,8);x.quadraticCurveTo(0,24,w,6);x.stroke();x.restore();continue}
    if(ex==='smile'||E.sm&&ex==='normal'){x.strokeStyle=dk;x.lineWidth=12;x.beginPath();x.moveTo(-w*1.05,h*.18);x.quadraticCurveTo(0,-h*.62,w*1.05,h*.18);x.stroke();x.restore();continue}
    if(ex==='hurt'){x.strokeStyle=dk;x.lineWidth=12;x.lineJoin='round';x.beginPath();x.moveTo(w*.9,-h*.42);x.lineTo(-w*.7,0);x.lineTo(w*.9,h*.42);x.stroke();x.restore();continue}
    if(ex==='surprised')x.scale(.86,.92);
    if(E.px===2){/* 照設計圖：眼白看得到、上睫毛厚、琥珀色由深到亮；亮點固定在畫面左上 */const cb=w*-.10,lash=()=>{x.beginPath();x.moveTo(-w*1.06,-h*.34);x.bezierCurveTo(-w*.80,-h*1.20,w*.34,-h*1.44,w*.98,-h*.40);x.quadraticCurveTo(w*1.14,-h*.10,w*1.40,h*.06);x.quadraticCurveTo(w*1.18,h*.20,w*.96,h*.26);x.bezierCurveTo(w*.84,-h*.34,w*.34,-h*.96,-w*.16,-h*.98);x.bezierCurveTo(-w*.58,-h*.98,-w*.84,-h*.66,-w*1.06,-h*.34);x.closePath()};
      x.beginPath();x.moveTo(-w*.98,-h*.10);x.bezierCurveTo(-w*.70,-h*1.10,w*.70,-h*1.20,w*1.02,-h*.02);x.bezierCurveTo(w*.92,h*.66,w*.42,h*1.02,-w*.10,h*1.0);x.bezierCurveTo(-w*.62,h*.98,-w*.94,h*.52,-w*.98,-h*.10);x.save();x.clip();x.fillStyle='#fffaf7';x.fillRect(-w*1.2,-h*1.3,w*2.4,h*2.6);x.fillStyle='rgba(150,110,120,.30)';x.fillRect(-w*1.2,-h*1.3,w*2.4,h*.78);
      const g=x.createLinearGradient(0,-h*.95,0,h*.98);const mx_=(k,r)=>{const a=hex(E.c),b=[.34,.13,.10];return'#'+a.map((v,i)=>Math.round(255*(v*(1-k)+b[i]*k)*r).toString(16).padStart(2,'0')).join('')};g.addColorStop(0,mx_(.9,.9));g.addColorStop(.32,mx_(.72,1));g.addColorStop(.56,mx_(.34,1));g.addColorStop(.80,sd(E.c,.12));g.addColorStop(1,sd(E.c,.48));x.fillStyle=mx_(.95,.8);x.beginPath();x.ellipse(cb,h*.04,w*.72,h*1.0,0,0,7);x.fill();x.fillStyle=g;x.beginPath();x.ellipse(cb,h*.04,w*.64,h*.92,0,0,7);x.fill();x.fillStyle=mx_(.95,.7);x.beginPath();x.ellipse(cb,h*.04,w*.24,h*.36,0,0,7);x.fill();
      x.fillStyle='rgba(255,246,214,.75)';x.beginPath();x.ellipse(cb,h*.66,w*.34,h*.16,0,0,7);x.fill();x.restore();x.fillStyle='#fff';x.beginPath();x.ellipse(cb-s*w*.30,-h*.36,w*.23,h*.25,0,0,7);x.fill();x.beginPath();x.ellipse(cb+s*w*.30,h*.40,w*.09,h*.10,0,0,7);x.fill();
      x.fillStyle='#3a1b18';if(E.ml){/* 男生：上眼皮平、外側沒有翹 */x.beginPath();x.moveTo(-w*1.04,-h*.34);x.bezierCurveTo(-w*.70,-h*1.02,w*.44,-h*1.22,w*1.08,-h*.50);x.lineTo(w*1.14,-h*.12);x.bezierCurveTo(w*.80,-h*.72,-w*.30,-h*.96,-w*1.04,-h*.34)}else lash();x.fill();x.strokeStyle='#3a1b18';x.lineWidth=5;for(const q of E.ml?[]:[0,1]){x.beginPath();x.moveTo(w*(.98-.26*q),-h*(.50+.24*q));x.quadraticCurveTo(w*(1.16-.24*q),-h*(.62+.26*q),w*(1.28-.24*q),-h*(.86+.24*q));x.stroke()}x.strokeStyle='rgba(110,58,48,.8)';x.lineWidth=5;x.beginPath();x.moveTo(-w*.30,h*1.04);x.quadraticCurveTo(w*.50,h*1.04,w*.86,h*.52);x.stroke();x.strokeStyle='rgba(150,86,70,.6)';x.lineWidth=4;x.beginPath();x.moveTo(-w*.66,-h*1.22);x.quadraticCurveTo(w*.10,-h*1.62,w*.90,-h*1.08);x.stroke()}
    else if(E.px){x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.save();x.clip();x.fillStyle='#fff6ee';x.fillRect(-w,-h,2*w,2*h);const g=x.createLinearGradient(0,-h,0,h);g.addColorStop(0,sd(E.c,-.80));g.addColorStop(.42,sd(E.c,-.45));g.addColorStop(.62,E.c);g.addColorStop(1,sd(E.c,.55));x.fillStyle=g;x.beginPath();x.ellipse(-2,2,w*.76,h*.98,0,0,7);x.fill();x.fillStyle=sd(E.c,-.86);x.beginPath();x.ellipse(-2,-h*.06,w*.34,h*.40,0,0,7);x.fill();x.fillStyle='rgba(60,24,20,.38)';x.fillRect(-w,-h,2*w,h*.42);x.restore();x.fillStyle='#fff';x.beginPath();x.ellipse(-w*.32,-h*.34,w*.27,h*.20,-.3,0,7);x.fill();x.strokeStyle=dk;x.lineWidth=20;x.beginPath();x.moveTo(-w*.98,-h*.46);if(E.ml){/* 男生：上眼皮平一點、沒有翹起來的睫毛 */x.moveTo(-w*.98,-h*.62);x.bezierCurveTo(-w*.4,-h*1.02,w*.6,-h*1.04,w*1.12,-h*.58)}else{x.bezierCurveTo(-w*.6,-h*1.10,w*.6,-h*1.14,w*1.12,-h*.52);x.lineTo(w*1.34,-h*.62)}x.stroke();x.strokeStyle='rgba(96,44,34,.75)';x.lineWidth=9;x.beginPath();x.moveTo(-w*.45,h*.98);x.quadraticCurveTo(w*.2,h*1.08,w*.72,h*.80);x.stroke()}
    else if(E.s==='ro'||E.s==='ro2'){const g=x.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#241512');g.addColorStop(.55,E.s==='ro2'?'#4a2a1c':'#3a231d');g.addColorStop(1,E.s==='ro2'?'#b0703c':'#8a5a44');x.fillStyle=g;x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fill();
      x.fillStyle='rgba(255,255,255,.92)';x.beginPath();x.ellipse(-w*.30,-h*.46,w*(E.s==='ro2'?.34:.26),h*(E.s==='ro2'?.22:.16),-.3,0,7);x.fill();
      x.strokeStyle=dk;x.lineWidth=12;x.beginPath();x.moveTo(-w*1.12,-h*.66);x.quadraticCurveTo(0,-h*1.20,w*1.22,-h*.60);x.stroke()}
    else if(E.s==='dot'){x.fillStyle=dk;x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(-w*.3,-h*.4,w*.28,h*.22,0,0,7);x.fill();x.strokeStyle=dk;x.lineWidth=9;x.beginPath();x.moveTo(-w*1.3,-h*1.5);x.lineTo(w*1.4,-h*1.25);x.stroke()}
    else{/* iris／calm：有眼白和彩色虹膜；calm 上眼皮是平的，眼神比較沉 */
      x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.save();x.clip();x.fillStyle='#fff';x.fillRect(-w,-h,2*w,2*h);const g=x.createLinearGradient(0,-h,0,h);g.addColorStop(0,sd(E.c,-.6));g.addColorStop(.5,E.c);g.addColorStop(1,sd(E.c,.45));x.fillStyle=g;x.beginPath();x.ellipse(2,4,w*.80,h*.92,0,0,7);x.fill();x.fillStyle=sd(E.c,-.78);x.beginPath();x.ellipse(2,0,w*.36,h*.44,0,0,7);x.fill();
      if(E.s==='calm'){x.fillStyle=cf.sk;x.fillRect(-w*1.2,-h*1.1,w*2.4,h*.62)}x.restore();
      x.fillStyle='#fff';x.beginPath();x.ellipse(-w*.30,-h*(E.s==='calm'?.12:.36),w*.24,h*.18,-.3,0,7);x.fill();
      x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.ellipse(w*.30,h*.42,w*.11,h*.09,0,0,7);x.fill();x.strokeStyle='rgba(60,36,30,.5)';x.lineWidth=3.5;x.beginPath();x.ellipse(0,0,w,h,0,.2*Math.PI,.8*Math.PI);x.stroke();
      x.strokeStyle=dk;x.lineWidth=13;x.beginPath();if(E.s==='calm'){x.moveTo(-w*1.10,-h*.44);x.quadraticCurveTo(0,-h*.60,w*1.24,-h*.40);x.lineTo(w*1.42,-h*.52)}else{x.moveTo(-w*1.08,-h*.50);x.bezierCurveTo(-w*.7,-h*1.16,w*.7,-h*1.20,w*1.22,-h*.62);x.lineTo(w*1.40,-h*.80)}x.stroke();if(E.la){x.lineWidth=6;for(const q of[0,1]){x.beginPath();x.moveTo(w*(1.06-.26*q),-h*(.66+.14*q));x.lineTo(w*(1.40-.22*q),-h*(1.02+.16*q));x.stroke()}}
      x.strokeStyle='rgba(120,70,58,.55)';x.lineWidth=4;x.beginPath();if(E.s==='calm'){x.moveTo(-w*.9,-h*.78);x.quadraticCurveTo(0,-h*.92,w*1.0,-h*.74)}else{x.moveTo(-w*.8,-h*1.22);x.quadraticCurveTo(0,-h*1.44,w*.9,-h*1.26)}x.stroke()}
    if(mad||ex==='sad'){const k=mad?1:-1;x.fillStyle=cf.sk;/* 直接擦掉，不要蓋膚色：蓋的邊緣會留一圈細框 */if(cf.head)x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(-w*1.5,-h*1.6);x.lineTo(w*1.5,-h*1.6);x.lineTo(w*1.5,-h*(k>0?.86:.30));x.lineTo(-w*1.5,-h*(k>0?.26:.80));x.closePath();x.fill();x.globalCompositeOperation='source-over';x.strokeStyle=dk;x.lineWidth=12;x.beginPath();x.moveTo(w*1.3,-h*(k>0?.84:.30));x.lineTo(-w*1.2,-h*(k>0?.28:.78));x.stroke()}
    x.restore()}
  if(E.wr){/* 眼角和臉頰的笑紋 */x.strokeStyle='rgba(170,100,80,.55)';x.lineWidth=4;x.lineCap='round';for(const s of[-1,1]){for(const q of[-1,0,1]){x.beginPath();x.moveTo(px(s*(E.az+15)),py(E.el-1+q*3));x.lineTo(px(s*(E.az+20)),py(E.el+q*6));x.stroke()}x.beginPath();x.moveTo(px(s*13),py(-35));x.quadraticCurveTo(px(s*19),py(-41),px(s*17),py(-48));x.stroke()}}
  x.strokeStyle=E.bc||'rgba(90,56,44,.8)';x.lineWidth=E.nb?.01:(cf.eye.s==='dot'?0.01:ex==='normal'?6:8)*(E.bw||1);x.lineCap='round';{const BI=({angry:-10,cast:-6,sad:8,hurt:7,surprised:8,smile:3}[ex]||0)+(E.bi||0),BO=({angry:4,cast:2,sad:-4,hurt:-2,surprised:8,smile:3}[ex]||0)+(E.bo||0);for(const s of[-1,1]){x.beginPath();x.moveTo(px(s*(E.az-10)),py(E.el+24+BI));x.quadraticCurveTo(px(s*E.az),py(E.el+27+(BI+BO)/2),px(s*(E.az+10)),py(E.el+23+BO));x.stroke()}}
  if(E.s==='iris'||E.s==='calm'){x.strokeStyle=E.px===2?'rgba(190,104,86,.7)':E.px?'rgba(196,104,80,.85)':'rgba(190,110,90,.55)';x.lineWidth=E.px===2?6:E.px?9:4;x.lineCap='round';x.beginPath();{const n=cf.head?cf.head.nose[0]:-29;E.px===2?(x.moveTo(px(0),py(n-2)),x.lineTo(px(0),py(n-3.2))):(x.moveTo(px(1.5),py(n-1)),x.lineTo(px(0),py(n-4)))}x.stroke()}
  {const mx=px(0),my=py(cf.head?cf.head.mouth:-45),mw=cf.head&&cf.head.mw||1;x.save();x.translate(mx,my);x.scale(mw,mw);x.translate(-mx,-my);x.lineCap='round';if(ex==='smile'){x.fillStyle='#a8463c';x.strokeStyle='#7a3a30';x.lineWidth=4;x.beginPath();x.moveTo(mx-22,my-6);x.lineTo(mx+22,my-6);x.quadraticCurveTo(mx+18,my+22,mx,my+22);x.quadraticCurveTo(mx-18,my+22,mx-22,my-6);x.fill();x.stroke()}
   else if(ex==='angry'||ex==='sad'){x.strokeStyle='#9a5246';x.lineWidth=5.5;x.beginPath();x.moveTo(mx-14,my+7);x.quadraticCurveTo(mx,my-5,mx+14,my+7);x.stroke()}
   else if(ex==='hurt'){x.strokeStyle='#9a5246';x.lineWidth=5.5;x.lineJoin='round';x.beginPath();x.moveTo(mx-18,my+4);x.lineTo(mx-9,my-3);x.lineTo(mx,my+4);x.lineTo(mx+9,my-3);x.lineTo(mx+18,my+4);x.stroke()}
   else if(ex==='surprised'||ex==='cast'){x.fillStyle='#a8463c';x.beginPath();x.ellipse(mx,my+4,ex==='cast'?11:10,ex==='cast'?9:14,0,0,7);x.fill()}
   else if(X&&X.open){x.fillStyle='#a8463c';x.beginPath();x.ellipse(mx,my+4,13,11,0,0,7);x.fill()}
   else{x.strokeStyle=E.px?'#8a3c32':'#9a5246';x.lineWidth=E.px?10:5;x.lineCap='round';x.beginPath();if(E.mo==='grin'){x.fillStyle='#a8463c';x.moveTo(mx-27,my-7);x.lineTo(mx+27,my-7);x.quadraticCurveTo(mx+22,my+22,mx,my+22);x.quadraticCurveTo(mx-22,my+22,mx-27,my-7);x.fill();x.fillStyle='#fff';x.fillRect(mx-21,my-6,42,8);x.beginPath();x.lineWidth=4.5;x.moveTo(mx-28,my-7);x.lineTo(mx+28,my-7)}else if(E.mo==='cat'){x.moveTo(mx-17,my-2);x.quadraticCurveTo(mx-8,my+10,mx,my);x.quadraticCurveTo(mx+8,my+10,mx+17,my-2)}else if(E.mo==='gentle'){x.lineWidth=7;x.moveTo(mx-42,my-5);x.quadraticCurveTo(mx,my+17,mx+42,my-5)}else if(E.mo==='soft'){x.moveTo(mx-19,my-3);x.quadraticCurveTo(mx,my+13,mx+19,my-3)}else if(E.mo==='smirk'){E.px?(x.moveTo(mx-20,my),x.quadraticCurveTo(mx+2,my+13,mx+22,my-5)):(x.moveTo(mx-11,my+2),x.quadraticCurveTo(mx+2,my+8,mx+14,my-4))}else if(E.s==='dot'){x.moveTo(mx-16,my-2);x.quadraticCurveTo(mx,my+12,mx+16,my-2)}else if(E.s==='calm'){x.moveTo(mx-9,my+2);x.lineTo(mx+9,my+2)}else{x.moveTo(mx-11,my);x.quadraticCurveTo(mx,my+7,mx+11,my)}x.stroke()}x.restore()}
  return c}
/* 五官貼的那一塊：直接拿頭的正面，稍微往外浮一點，貼圖座標照方向算 */
function facePatch(H,C){const p=[],n=[],uv=[],f=[],M=new Map(),at=i=>{let k=M.get(i);if(k!==undefined)return k;const x=H.p[i*3],y=H.p[i*3+1],z=H.p[i*3+2];k=p.length/3;M.set(i,k);p.push(C[0]+x+H.n[i*3]*.0010,C[1]+y+H.n[i*3+1]*.0010,C[2]+z+H.n[i*3+2]*.0010);n.push(H.n[i*3],H.n[i*3+1],H.n[i*3+2]);const az=Math.atan2(x,z)/D,el=Math.asin(y/Math.hypot(x,y,z))/D;uv.push((az+AZ)/(2*AZ),(E1-el)/(E1-E0));return k},ok=i=>{const x=H.p[i*3],y=H.p[i*3+1],z=H.p[i*3+2],l=Math.hypot(x,y,z);return i<H.nh&&Math.abs(Math.atan2(x,z)/D)<AZ-1&&y/l<Math.sin((E1-1)*D)&&y/l>Math.sin((E0+1)*D)&&l>.10};
  for(let t=0;t<H.f.length;t+=3)if(ok(H.f[t])&&ok(H.f[t+1])&&ok(H.f[t+2]))f.push(at(H.f[t]),at(H.f[t+1]),at(H.f[t+2]));return{p:new Float32Array(p),n:new Float32Array(n),uv:new Float32Array(uv),f:new Uint16Array(f)}}
/* ---------- 分開做的零件（VAR 的 full；資料在 window.AVP，由 tools/blender/hero.py 產生） ----------
   一個人＝身體（臉、手）＋髮型＋衣服＋武器，各自一個檔，可以互換。每個點只記材質編號、深淺、環境陰影，顏色在這裡才決定。
   人物資料加 lk＝{hs:髮型, hc:髮色, sk:膚色, ey:眼睛顏色}，沒給就用 VAR 的 full 裡寫的。 */
const MATS=['skin','hair','coat','cream','accent','leather','boot','pant','gold','lining','steel','gem','ribbon'];
const BASE={coat:['#1c2740','#2f476c','#4c6c94','#86a8c0'],cream:['#a08a78','#d0bda2','#efe2c8','#fff6e2'],accent:['#4f1520','#8c2629','#b83e34','#dc7458'],leather:['#3d2418','#6b4126','#96613a','#c08a56'],boot:['#33201a','#583826','#7d5236','#a87850'],pant:['#1f2028','#31323e','#474855','#666773'],gold:['#6b4320','#a8742f','#d9ab52','#f4d98e'],lining:['#151a28','#202940','#2f3c58','#465672'],steel:['#66788c','#a9bccb','#e4eef4','#ffffff'],gem:['#c2571c','#ffb040','#fff0b0','#fffbe8'],ribbon:['#5a1220','#9c2430','#cc3f3c','#ee8068']};
/* 可以選的顏色：[顯示用, 深到淺四階] */const LK={
 hc:{honey:['#d3923c','#5c2c18','#a05a26','#d3923c','#f8d888'],caramel:['#cf9466','#77463a','#ad7153','#d39c70','#f8dab0'],umber:['#4c3a34','#1c1312','#30231f','#4a3832','#927a68'],chestnut:['#8a4a2c','#30150f','#5e2e1c','#8a4a2c','#c98a58'],black:['#3c3f52','#14141f','#262836','#3c3f52','#7c86a4'],rose:['#d87a86','#5c2436','#a44a5e','#d87a86','#f8c0bc'],silver:['#b8bfd0','#565c74','#8890a8','#b8bfd0','#eef2fa'],forest:['#5a8a6a','#1c3630','#365c4c','#5a8a6a','#a0cca0']},
 sk:{porcelain:'#fde3d3',fair:'#fadcc4',light:'#f7d2b4',tan:'#dca47c',deep:'#9c6448'},
 ey:{slate:'#4f6f9e',teal:'#2f7f9c',amber:'#d8982c',green:'#3c8a50',violet:'#7656b4',rose:'#b84a68'}};
const rmp=h=>{const c=hex(h),f=k=>c.map(v=>k<0?v*(1+k):v+(1-v)*k),t=(a,g,k)=>a.map((v,i)=>v*(1-k)+g[i]*k);return[t(f(-.68),[.10,.06,.16],.35),t(f(-.40),[.12,.08,.20],.18),c,t(f(.40),[1,.96,.86],.2)]},skr=h=>{const c=hex(h);return[[c[0]*.52,c[1]*.36,c[2]*.32],[c[0]*.80,c[1]*.655,c[2]*.60],c,c.map(v=>v+(1-v)*.4)]};
const FB={};function part(name){if(FB[name])return FB[name];const O=window.AVP[name],R={nh:O.nh,prof:O.prof};if(O.tab)R.tab=new Uint16Array(b64u(O.tab).buffer);
  for(const k in O){const q=O[k];if(!q||!q.z)continue;const n=q.n,T=q.t*3,u=A.inflate(b64u(q.z),n*(q.s?18:12)+T*2);let o=0;const m={p:new Float32Array(n*3),n:new Float32Array(n*3),k:new Uint8Array(n*3),f:new Uint16Array(T)};
    for(let j=0;j<3;j++){let v=0;for(let i=0;i<n;i++){const x=j*n+i;v=v+u[x]+(u[n*3+x]<<8)&65535;m.p[i*3+j]=q.lo[j]+(q.hi[j]-q.lo[j])*v/65535}}o=n*6;
    /* 差值從第一欄一路接到最後一欄 */const col=(d,g)=>{let v=0;for(let j=0;j<3;j++){v=0;for(let i=0;i<n;i++){v=v+u[o+j*n+i]&255;d[i*3+j]=g?g(v):v}}o+=n*3};
    col(m.n,v=>(v<<24>>24)/127);col(m.k);{let v=0;for(let i=0;i<T;i++){v=v+u[o+i]+(u[o+T+i]<<8)&65535;m.f[i]=v}o+=T*2}if(q.s){m.bi=new Uint8Array(n*3);m.bw=new Uint8Array(n*3);col(m.bi);col(m.bw)}R[k]=m}return FB[name]=R}
const b64u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* 上色：P＝{材質:四階顏色} */
function paint(m,P){const n=m.k.length/3,c=new Uint8Array(n*4);for(let i=0;i<n;i++){const R=P[m.k[i*3]],t=Math.min(2.999,m.k[i*3+1]/80),j=t|0,u=t-j,a=m.k[i*3+2]/200;for(let q=0;q<3;q++)c[i*4+q]=Math.min(255,Math.round(255*a*(R[j][q]*(1-u)+R[j+1][q]*u)));c[i*4+3]=255}return Object.assign({},m,{c})}
/* 這個人用哪些零件、什麼顏色 */
function lookOf(cf,a){const L=Object.assign({},cf.full.lk,a.lk);return{hs:window.AVP['hair_'+L.hs]?L.hs:cf.full.lk.hs,hc:L.hc,sk:LK.sk[L.sk]||L.sk,ey:LK.ey[L.ey]||L.ey,body:cf.full.body,wear:cf.full.wear,pal:cf.full.pal}}
/* 裝備換色：精良以上的衣甲、還有染色，才會改衣服的顏色；普通裝備維持職業本來的配色 */
function pals(L,GR){const P={},d=GR&&GR.tint||{};for(const k in BASE)P[k]=d[k]?rmp(d[k]):(L.pal&&L.pal[k]||BASE[k]).map(hex);P.skin=skr(L.sk);P.hair=(LK.hc[L.hc]?LK.hc[L.hc].slice(1).map(hex):rmp(L.hc));return MATS.map(k=>P[k])}
function fullParts(a,cf,J,GR){const L=lookOf(cf,a),P=pals(L,GR),B=A.body.BI,gr=a.gr||'',F=part(L.body),H=part('hair_'+L.hs),W=part(L.wear),pc=m=>paint(m,P),/* 戴手套的衣服：手用布的顏色 */PH=cf.full.glove?[P[MATS.indexOf(cf.full.glove)],...P.slice(1)]:P,hands=[];
  for(const s of['L','R']){const h=paint((F.h_grip?F:part('body_f'))[gr.includes(s)?'h_grip':'h_open'],PH);if(s==='L'){hands.push([h,B.haL]);continue}const p=h.p.slice(),n=h.n.slice(),f=h.f.slice();for(let i=0;i<p.length;i+=3){p[i]*=-1;n[i]*=-1}for(let i=0;i<f.length;i+=3){f[i]=h.f[i+1];f[i+1]=h.f[i]}hands.push([{p,n,c:h.c,f},B.haR])}
  const C=[0,J.head[1]+.152,J.head[2]-.036],q=F.skin,Q={nh:F.nh,p:q.p.slice(0,F.nh*3),n:q.n,f:q.f.filter((_,i)=>{const t=i-i%3;return q.f[t]<F.nh&&q.f[t+1]<F.nh&&q.f[t+2]<F.nh})};for(let i=0;i<Q.p.length;i+=3)for(let j=0;j<3;j++)Q.p[i+j]-=C[j];
  /* 戴帽子：帽子裡的頭髮壓平 */const rad=(az,el)=>{const e=Math.min(29.999,(el+90)/6),z=Math.min(29.999,Math.abs(az)/6),i=e|0,j=z|0,x=e-i,y=z-j,T=(i,j)=>F.tab[i*31+j]/1e5;return(T(i,j)*(1-y)+T(i,j+1)*y)*(1-x)+(T(i+1,j)*(1-y)+T(i+1,j+1)*y)*x},cv=GR&&GR.cov,flat=m=>{if(!cv)return m;const p=m.p.slice();for(let i=0;i<p.length;i+=3){const x=p[i]-C[0],y=p[i+1]-C[1],z=p[i+2]-C[2],r=Math.hypot(x,y,z)||1,az=Math.atan2(x,z)/D,el=Math.asin(y/r)/D,q0=rad(az,el),m=q0*(cv.k-.015),r0=q0*.97,e=cv.e(az),w=ss(-8,4,el-e)*(cv.t?1-ss(4,46,el-e-cv.t):1);if(r>r0&&w>0){/* 越外層還是越外面，髮束才不會疊在同一層閃爍 */const k=1+((r0+(m-r0)*(1-Math.exp((r0-r)/(m-r0))))/r-1)*w;p[i]=C[0]+x*k;p[i+1]=C[1]+y*k;p[i+2]=C[2]+z*k}}return Object.assign({},m,{p})};
  /* 有披風時，外套後擺收到披風裡面 */const tuck=m=>{if(!(GR&&GR.cape))return m;const p=m.p.slice(),W0=F.prof.reduce((a,q)=>Math.abs(q[0]-.30)<Math.abs(a[0]-.30)?q:a)[1];for(let i=0;i<p.length;i+=3){const y=p[i+1];if(y>.26)continue;const x=p[i]*cf.tw,z=(p[i+2]-J.hip[2])*cf.tw/.9,r=Math.hypot(x,z),q=W0-.040+.058*(.565-y)/.95+.118*ss(.25,-.20,y);if(z<0&&r>q){const k=1+(q/r-1)*ss(0,-.03,z);p[i]*=k;p[i+2]=J.hip[2]+(p[i+2]-J.hip[2])*k}}return Object.assign({},m,{p})};
  let y0=9;for(let i=1;i<W.cloth.p.length;i+=3)y0=Math.min(y0,W.cloth.p[i]);const sk={shade:[.90,.72,.66],olc:[.42,.22,.16],thr:.40,recv:0,ink:[4,0,0,0]},cl={shade:[.70,.60,.66],olc:[.24,.14,.14],thr:.44,recv:0,ink:[6,0,0,0]},hr={ink:[6,...C],shade:[.68,.52,.50],olc:[.26,.12,.10],thr:.45,recv:0};
  const o=[Object.assign({g:A.mesh(pc(q))},sk),...hands.map(([m,bone])=>Object.assign({g:A.mesh(m,{bone})},sk)),Object.assign({g:A.mesh(pc(tuck(W.cloth)))},cl),{g:A.mesh(pc(tuck(W.gear))),shade:[.60,.46,.40],olc:[.24,.14,.14],thr:.46,spec:.90,recv:0},Object.assign({g:A.mesh(pc(flat(H.hair))),spec:2},hr),...(H.pony?[Object.assign({g:A.mesh(pc(flat(H.pony)),{sway:'h'})},hr)]:[])];
  /* 髮帶、蝴蝶結：戴帽子時拿掉 */if(H.tie&&!(cv&&!cv.t))o.push(Object.assign({g:A.mesh(pc(H.tie))},cl));/* 裝備有披風就不穿自己的披肩 */if(W.cloak&&!(GR&&GR.cape))o.push(Object.assign({g:A.mesh(pc(W.cloak)),cloak:1},cl));if(W.flow&&!(GR&&GR.cape))o.push(Object.assign({g:A.mesh(pc(W.flow),{sway:'s'})},cl));
  return{y0,face:facePatch(Q,C),parts:o,rad,prof:F.prof,sk:L.sk,ey:L.ey}}
/* 劍和劍鞘：bone 30 手上的東西、32 腰上的劍鞘 */
function fullArm(k,bone){const m=paint(part('arm_sword')[k],MATS.map(q=>(q==='leather'?/* 劍鞘：深褐皮 */['#2a1a16','#47302a','#674638','#94705c']:BASE[q]||BASE.cream).map(hex)));return[A.mesh({p:m.p,n:m.n,c:m.c,f:m.f},{bone,spec:k==='w_sword'?.86:.93,shade:[.62,.54,.56],olc:[.22,.14,.14]})]}
/* ---------- 建模型（休息姿勢的骨架座標） ---------- */
const CACHE=new Map();A.reset.push(()=>CACHE.clear());
/* 各項可以各自選：chs 髮型、chc 髮色、cey 眼睛、cof 服裝、cbd 體型和臉型、csk 膚色、ex 表情；沒給就用 cv 那一組的 */
/* VAR 的項目可以寫 hs:n＝髮型沿用第 n 套（二轉沿用一轉的頭髮） */
const pick=a=>{const cv=VAR[a.cv]?a.cv:1,/* lk.g==='m'：男生的體型和臉（VAR 的 mb） */mb=a.lk&&a.lk.g==='m'&&VAR[cv].mb||cv,ok=v=>VAR[v]?v:cv,h=ok(a.chs);return{cv,hs:VAR[h].hs||h,of:ok(a.cof),bd:ok(a.cbd||mb),ey:ok(a.cey||mb)}};
const faceKey=X=>[X.blink?1:0,X.open?1:0,X.ex||''].join(),dropM=M=>{M.base.forEach(q=>A.free(q.g));M.FC.forEach(q=>A.free(q.g))};
function build(a,T,X){const K=pick(a),cv=K.cv,hs=K.hs,of=K.of,cf=Object.assign({},VAR[K.bd],{eye:VAR[K.ey].eye,sk:a.csk||VAR[K.bd].sk}),key=[cv,hs,of,K.bd,K.ey,a.wp||'',a.chc||'',a.csk||'',a.nc?1:0,a.gr||'',a.hd?1:0,T.hc,a.gx?a.gx.k:'',a.lk?JSON.stringify(a.lk):''].join();let M=CACHE.get(key);if(M){CACHE.delete(key);CACHE.set(key,M);return M.look(T,X)}const GR=a.gx&&A.chibi.gear?A.chibi.gear(a.gx,of,cv):null;DYE=GR&&GR.dye;A.chibi.coat=a.gx&&a.gx.dy||0;const J=window.AVD3.H.j.m,B=A.body.BI;TW=cf.tw;TS=cf.ts;LL=cf.ll;AL=cf.al;
  const mixh=(h,g,k)=>{const a=hex(h),b=hex(g);return'#'+a.map((v,i)=>Math.round(255*(v*(1-k)+b[i]*k)).toString(16).padStart(2,'0')).join('')};
  const SK=cf.sk,HC=mixh(a.chc||(a.cv?null:T.hc)||VAR[hs].hc,'#c9b3a0',.25),HC2=sd(HC,.16),HC3=sd(HC,-.14),GO='#e8c060',LE='#a8683e';
  const fab=(h,f=38,g=[-.8,.6],k=.20)=>{const c=hex(dye(h));return(x,y,z)=>{const w=0,m=(1-.14*(1-ss(g[0],g[1],y)))*(1-.17*Math.exp(-Math.pow((y-.585)/.05,2)))*(1-.11*Math.exp(-Math.pow((y-.066)/.03,2)));return c.map((v,i)=>Math.round(255*Math.min(1,v*m*(i===2?1+.05*w:1))))}};
  const FU=cf.full?fullParts(a,cf,J,GR):null;if(FU){cf.sk=FU.sk;cf.eye=Object.assign({},cf.eye,{c:FU.ey})}
  const cloth=new Pack(),skin=new Pack(),hair=new Pack(),gear=new Pack(),/* 會飄的：圍巾尾巴、馬尾 */flow=new Pack(),pony=new Pack(),/* 發光的零件 */glow=new Pack(),/* 披風 */cloak=new Pack();
  /* 金屬（扣子、金邊、肩甲、扳手）另外一塊，才打得出亮點 */
  {const cadd=cloth.add.bind(cloth),MET=new Set([GO,'#b9c2d0','#9aa2ae','#c8d0dc','#c9a050','#dfe6f0']);cloth.add=(s,col,bone)=>{if(SKIP&&SKIP(s,bone))return cloth;if(typeof col==='string'&&MET.has(col))gear.add(s,dye(col),bone);else cadd(s,typeof col==='string'?dye(col):col,bone);return cloth}}
  /* --- 頭：圓的頭蓋加往前下的臉頰和下巴 --- */
  const C=[0,J.head[1]+.152,J.head[2]-.036],R1=cf.R1,C2=cf.C2,R2=cf.R2;
  const rad=FU?d=>FU.rad(Math.atan2(d[0],d[2])/D,Math.asin(Math.max(-1,Math.min(1,d[1])))/D):d=>{const t1=1/Math.hypot(d[0]/R1[0],d[1]/R1[1],d[2]/R1[2]);let a=0,b=0,c=-1;for(let q=0;q<3;q++){a+=d[q]*d[q]/R2[q]/R2[q];b+=-2*C2[q]*d[q]/R2[q]/R2[q];c+=C2[q]*C2[q]/R2[q]/R2[q]}const t2=(-b+Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a);const t=Math.pow(Math.pow(t1,9)+Math.pow(t2,9),1/9);return t};
  const dir=(az,el)=>[Math.sin(az*D)*Math.cos(el*D),Math.sin(el*D),Math.cos(az*D)*Math.cos(el*D)],TILT=(a.tilt==null?0:a.tilt)*D,ct=Math.cos(TILT),st=Math.sin(TILT),sph=(az,el,k=1)=>{const d=dir(az,el),r=rad(d)*k,y=d[1]*r,z=d[2]*r;return[C[0]+d[0]*r,C[1]+y*ct+z*st,C[2]-y*st+z*ct]};
  if(!FU){skin.add(grid(48,36,(u,v)=>sph(u*360,lerp(-89.9,89.9,v)),1),SK,B.head);for(const s of[-1,1])skin.add(ell(sph(s*88,-16,.99),[.016,.030,.024],10),SK,B.head);
    skin.add(cap([0,.53,-.002],[0,J.head[1]+.03,J.head[2]-.040],.036/TW,.034/TW,12),SK,B.neck)}
  const fg=FU?FU.face:(()=>{const g=grid(29,23,(u,v)=>sph(lerp(-AZ,AZ,u),lerp(E1,E0,v),1.005)),uv=[];for(let i=0;i<29;i++)for(let j=0;j<23;j++)uv.push(i/28,j/22);const p=new Float32Array(g.p),f=new Uint16Array(g.f);return{p,f,n:A.normals(p,f),uv:new Float32Array(uv)}})(),faceOf=(T,X)=>{const g=A.mesh(fg,{bone:B.head});g.tex=A.texOf(faceTex(T,X,cf));return{g,flat:1,blend:1,noline:1,nocast:1}};
  /* --- 頭髮工具 --- */
  /* 髮色不是單色：頭頂往下一圈亮帶（斷成幾段）、髮尾和靠脖子的地方深一點；垂下來的馬尾有順著髮流的深淺條 */
  const hcf=h=>{const c=hex(h);return(x,y,z)=>{const dx=x-C[0],dy=y-C[1],dz=z-C[2],r=Math.hypot(dx,dy,dz)||1,el=Math.asin(Math.max(-1,Math.min(1,dy/r)))/D,az=Math.atan2(dx,dz),far=ss(.19,.26,r),hl=(1-far)*Math.exp(-Math.pow((el-40-5*Math.sin(az*3))/8,2))*(.55+.45*Math.sin(az*11+1)),m=1+.26*hl-.20*ss(5,-60,el)*(1-.5*far)-.06*ss(70,90,el)+far*.09*Math.sin(x*150+z*110);return c.map(v=>Math.round(255*Math.max(0,Math.min(1,v*m+.10*hl))))}};
  /* 戴帽子：把帽子裡的頭髮壓平，才不會穿出來 */if(GR&&GR.cov){const h0=hair.add.bind(hair),cv_=GR.cov;hair.add=(s,col,bone)=>{const p=s.p;for(let i=0;i<p.length;i+=3){const x=p[i]-C[0],y=p[i+1]-C[1],z=p[i+2]-C[2],r=Math.hypot(x,y,z)||1,az=Math.atan2(x,z)/D,el=Math.asin(y/r)/D,q=sph(az,el,cv_.k),m=Math.hypot(q[0]-C[0],q[1]-C[1],q[2]-C[2]),w=ss(-8,4,el-cv_.e(az))*(cv_.t?1-ss(4,46,el-cv_.e(az)-cv_.t):1);if(r>m&&w>0){const k=1+(m/r-1)*w;p[i]=C[0]+x*k;p[i+1]=C[1]+y*k;p[i+2]=C[2]+z*k}}return h0(s,col,bone)}}
  const hadd=hair.add.bind(hair),HS=new Set([HC,HC2,HC3]),HCD=sd(HC,-.32);hair.add=(s,col,bone)=>hadd(s,typeof col==='string'&&HS.has(col)?hcf(col):col,bone);{const padd=pony.add.bind(pony);pony.add=(s,col,bone)=>padd(s,typeof col==='string'&&HS.has(col)?hcf(col):col,bone)}
  const shell=(edge,k)=>hair.add(grid(40,14,(u,v)=>{const az=u*360,th=edge(az)*v;return sph(az,90-th,k)},1),HC3,B.head),qa=az=>Math.abs(((az+180)%360+360)%360-180);
  let tn=0;const tuft=(a0,e0,a1,e1,W,lift=0,base=1.08,th=.40,col)=>{const P=[],n=11;for(let i=0;i<n;i++){const t=i/(n-1);P.push(sph(lerp(a0,a1,t),lerp(e0,e1,t),base+.03+.045*Math.sin(Math.PI*t)+lift*2.6*t*t*t))}hair.add(loft(P,t=>{const w=Math.max(.0012,W*Math.pow(Math.sin(Math.PI*(.14+.86*t)),1.1)*(1-.2*t));return[w,Math.max(.001,w*th)]},i=>V.sub(P[i],C),10),col||[HC,HC2,HC,HC3][tn++%4],B.head);
    /* 每束頭髮上兩條細細的髮流線 */
    if(W>=.034)for(const k of[-.46,.40]){const Q=P.map((p,i)=>{const T=V.nz(V.sub(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)])),nr=V.nz(V.sub(p,C)),b=V.nz(V.cr(T,nr)),t=i/(n-1),w=Math.max(.0012,W*Math.pow(Math.sin(Math.PI*(.14+.86*t)),1.1)*(1-.2*t));return V.add(V.add(p,b,k*w),nr,Math.max(.001,w*th)*Math.sqrt(1-k*k)+.0006)});hadd(loft(Q,t=>[.0030*Math.sin(Math.PI*(.08+.86*t))+.0003,.0014],i=>V.sub(Q[i],C),5),HCD,B.head)}};
  /* 居民等人物的髮型和服裝寫在別的檔案（29zy9f），用這包工具做 */const KT={A,V,ss,D,J,B,C,sph,tuft,shell,qa,hair,skin,cloth,gear,flow,pony,HC,HC2,HC3,SK,GO,sd,fab,grid,ell,loft,cap,tube,lerp,TW,TS,a};
  if(FU);else if(VAR[hs].hair)VAR[hs].hair(KT);
  else if(hs===1){/* 分層尖髮束 */shell(az=>52+50*ss(20,80,qa(az))+38*ss(100,150,qa(az)),1.085);
    for(const [a,e,l] of[[104,-46,.10],[126,-52,.13],[150,-56,.15],[172,-58,.13],[194,-58,.15],[216,-54,.14],[238,-50,.12],[258,-46,.10]])tuft(a-6,34,a+2,e,.050,l,1.07);
    for(const [a,e,l,w] of[[62,-6,.10,.046],[88,-14,.16,.050],[114,-6,.20,.050],[140,-12,.17,.052],[166,-4,.21,.052],[190,-14,.17,.052],[214,-4,.21,.052],[240,-12,.17,.050],[266,-6,.19,.050],[290,-14,.13,.046]])tuft(a+10,80,a,e,w,l,1.10);
    tuft(-64,48,-74,-34,.036,.05,1.07);tuft(66,48,76,-34,.036,.05,1.07);tuft(-80,46,-92,-26,.038,.10,1.08);tuft(82,46,94,-26,.038,.10,1.08);
    for(const [a0,a1,e,w] of[[-40,-56,2,.040],[-28,-38,8,.042],[-16,-20,3,.042],[-2,-4,9,.040],[10,10,-2,.036],[20,26,7,.042],[32,42,3,.042],[44,58,4,.040]])tuft(a0*.6+4,72,a1,e,w,.015,1.09,.34);
    tuft(150,84,40,70,.022,.20,1.10);tuft(200,82,300,64,.020,.16,1.10)}
  else if(hs===2){/* 蘑菇頭：厚厚一圈往內收，齊眉的寬瀏海，頭頂一根小翹毛 */shell(az=>70+38*ss(20,70,qa(az))+16*ss(100,150,qa(az)),1.10);
    for(let a=70;a<=290;a+=20)tuft(a,60,a+3,-40-8*Math.cos((a-180)*D),.062,-.012,1.10,.5);
    for(const a of[-58,-44,-30,-16,-2,12,26,40,54])tuft(a*.5,74,a,3+4*Math.cos(a*.2),.050,0,1.10,.45);
    tuft(-62,50,-72,-36,.044,-.01,1.09);tuft(62,50,72,-36,.044,-.01,1.09);tuft(20,86,60,74,.016,.22,1.08)}
  else if(hs===3){/* 短髮分三層：後腦往下的髮束、頭頂往四周的髮束、前面短瀏海加一撮往上翹 */shell(az=>50+48*ss(20,80,qa(az))+36*ss(100,150,qa(az)),1.075);
    for(const [a,e,l] of[[100,-40,.08],[120,-48,.11],[142,-52,.12],[162,-55,.11],[180,-56,.13],[198,-55,.11],[218,-52,.12],[240,-48,.11],[260,-40,.08]])tuft(a-4,30,a+2,e,.046,l,1.06);
    for(const [a,e,l] of[[70,6,.07],[96,-10,.12],[122,0,.15],[148,-12,.13],[172,-2,.16],[196,-12,.13],[220,0,.15],[246,-10,.13],[272,2,.12],[294,8,.07]])tuft(a+12,80,a,e,.050,l,1.09);
    for(const [a,e] of[[-48,12],[-32,18],[-16,10],[0,19],[16,11],[32,18],[48,13]])tuft(a*.6-4,70,a,e,.040,.03,1.08,.36);
    tuft(-70,46,-80,0,.030,.07,1.07);tuft(70,46,80,0,.030,.07,1.07);hair.add(ell(sph(60,84,1.095),[.046,.012,.046],10),HC,B.head)}
  else if(hs===4){/* 頭巾加亂髮：頭巾綁在額頭上，後面打結垂兩條 */const BD='#d9a441';shell(az=>52+48*ss(20,80,qa(az))+36*ss(100,150,qa(az)),1.075);
    for(let a=80;a<=280;a+=22)tuft(a,10,a+6,-48,.050,.16,1.07);
    for(const a of[40,75,110,150,190,230,265,300,330])tuft(a+8,82,a,34,.050,.10,1.09);
    for(const [a,e] of[[-50,6],[-32,-2],[-12,8],[8,0],[28,10],[48,4]])tuft(a*.8,58,a,e-6,.040,.05,1.06,.36);
    hair.add(grid(40,6,(u,v)=>sph(u*360,lerp(20,38,v)+6*ss(60,150,qa(u*360)),1.15+.012*Math.sin(v*Math.PI)),1),BD,B.head);
    hair.add(ell(sph(180,34,1.16),[.022,.020,.018],8),sd(BD,-.15),B.head);for(const s of[-1,1]){const o=sph(180,34,1.16),P=[];for(let i=0;i<7;i++){const t=i/6;P.push([o[0]+s*(.01+.045*t),o[1]-.15*t,o[2]-.02-.03*Math.sin(t*3)])}hair.add(loft(P,t=>[.020*(1-.4*t),.005],()=>[0,0,-1],8),s>0?BD:sd(BD,-.12),B.head)}
    tuft(-66,20,-78,-30,.034,.08,1.07);tuft(66,20,78,-30,.034,.08,1.07)}
  else if(hs===6){/* 弓手：中分瀏海、長鬢角、高馬尾、耳邊兩根羽毛 */shell(az=>54+46*ss(20,80,qa(az))+36*ss(100,150,qa(az)),1.07);
    for(let a=80;a<=280;a+=20)tuft(a,-40,180+(a-180)*.3,44,.054,.0,1.06,.45);for(let a=104;a<=256;a+=19)tuft(a,-26,a+5,-58-6*Math.cos(a*.3),.036,.05,1.055,.4);
    [[-8,-30,8],[-14,-46,2],[-20,-60,-8],[8,30,8],[14,46,2],[20,60,-8]].forEach(([a0,a1,e],i)=>tuft(a0,74,a1,e,.044,.03,1.075+(i%3)*.008,.36));
    tuft(-66,44,-76,-44,.032,.05,1.07);tuft(66,44,76,-44,.032,.05,1.07);
    {const o=sph(118,30,1.12),P=[];for(let i=0;i<12;i++){const t=i/11;P.push([o[0]+.050*Math.sin(Math.PI*t*.8)-.030*t,o[1]-.40*t*(.4+.6*t),o[2]+.150*t-.02*Math.sin(Math.PI*t)])}hair.add(loft(P,t=>{const w=.046*Math.pow(Math.sin(Math.PI*(.16+.82*t)),.6);return[w,w*.75]},()=>[1,0,0],10),HC2,B.head);hair.add(ell(o,[.028,.024,.028],8),'#5f9a4a',B.head)}
    for(const [de,l] of[[0,.15],[-14,.12]]){const o=sph(-74,26+de,1.10),P=[];for(let i=0;i<7;i++){const t=i/6;P.push([o[0]-.02*t,o[1]+.03*t+de*.0006,o[2]-l*t])}hair.add(loft(P,t=>[.024*Math.pow(Math.sin(Math.PI*(.1+.86*t)),.8),.004],()=>[1,0,0],8),de?'#5f9a4a':'#f4f0e4',B.head);hair.add(cap(P[0],P[6],.0030,.0016,5),de?'#3f7434':'#c9b78e',B.head)}}
  else if(hs===7){/* 刺客：往一邊撥的尖瀏海，後面短而外翹 */shell(az=>52+48*ss(20,80,qa(az))+36*ss(100,150,qa(az)),1.075);
    for(const [a,e,l] of[[104,-44,.10],[126,-50,.13],[150,-54,.15],[172,-56,.13],[194,-56,.15],[216,-52,.14],[238,-48,.12],[258,-44,.10]])tuft(a-6,34,a+2,e,.048,l,1.065);
    for(const [a,e,l] of[[70,0,.08],[96,-12,.14],[124,-4,.17],[152,-12,.15],[180,-2,.18],[208,-12,.15],[236,-4,.17],[264,-12,.14],[290,0,.08]])tuft(a+10,80,a,e,.050,l,1.09);
    [[-58,6],[-42,-6],[-26,-14],[-10,-8],[8,4],[26,12]].forEach(([a1,e],i)=>tuft(30,72,a1,e,.044,.04,1.072+i*.008,.36));tuft(44,66,58,8,.038,.04,1.08,.36);
    tuft(-68,44,-78,-20,.030,.07,1.07);tuft(68,44,78,-10,.030,.07,1.07);hair.add(ell(sph(60,84,1.09),[.044,.012,.044],10),HC,B.head)}
  else if(hs===8){/* 鈴歌師：齊瀏海、雙馬尾、頭頂一條掛鈴鐺的髮帶 */shell(az=>60+44*ss(20,75,qa(az))+30*ss(100,150,qa(az)),1.085);
    for(let a=80;a<=280;a+=20)tuft(a,56,a+2,-42-7*Math.cos(a*.31),.058,-.008,1.08,.5);for(let a=110;a<=250;a+=20)tuft(a,-28,a-4,-60,.036,.04,1.06,.4);
    [-50,-36,-22,-8,6,20,34,48].forEach((a,i)=>tuft(a*.55,74,a,5+3*Math.cos(a*.2),.046,0,1.085+(i%2)*.006,.42));tuft(-62,48,-72,-30,.036,.0,1.08);tuft(62,48,72,-30,.036,.0,1.08);
    for(const s of[-1,1]){const o=sph(s*108,14,1.11),P=[];for(let i=0;i<11;i++){const t=i/10;P.push([o[0]+s*(.060*Math.sin(Math.PI*t*.7)+.020*t),o[1]-.33*t+.02*Math.sin(Math.PI*t),o[2]-.03*t])}hair.add(loft(P,t=>{const w=.046*Math.pow(Math.sin(Math.PI*(.14+.84*t)),.6);return[w,w*.8]},()=>[0,0,1],10),s>0?HC:HC2,B.head);hair.add(ell(o,[.024,.026,.026],8),'#f3ead0',B.head);hair.add(ell([o[0]+s*.022,o[1]-.03,o[2]+.012],[.017,.017,.017],8),GO,B.head)}
    hair.add(grid(30,4,(u,v)=>{const t=lerp(-1,1,u);return sph(t<0?-90:90,90-Math.abs(t)*78,1.125+.012*Math.sin(v*Math.PI)).map((q,i)=>i===2?q+(v-.5)*.036+.012:q)}),'#f3ead0',B.head)}
  else if(hs===9){/* 機關匠：亂亂的短瀏海、兩條短辮子、推到額頭上的護目鏡 */shell(az=>54+46*ss(20,80,qa(az))+36*ss(100,150,qa(az)),1.075);
    for(let a=84;a<=276;a+=24)tuft(a,50,a+3,-40,.056,.04,1.07,.5);
    for(const a of[40,80,120,160,200,240,280,320])tuft(a+10,82,a,30,.052,.10,1.09);
    [[-50,6],[-32,-4],[-14,6],[4,-2],[22,8],[40,0],[54,8]].forEach(([a,e],i)=>tuft(a*.7,56,a,e-4,.040,.05,1.06+(i%2)*.006,.36));
    for(const s of[-1,1]){const o=sph(s*138,-34,1.06);for(let i=0;i<4;i++)hair.add(ell([o[0]+s*.018*i,o[1]-.040*i,o[2]-.008*i],[.030-.004*i,.028-.003*i,.030-.004*i],8),i%2?HC2:HC,B.head);hair.add(ell([o[0]+s*.07,o[1]-.155,o[2]-.03],[.014,.016,.014],6),'#58b0a6',B.head)}
    hair.add(grid(40,5,(u,v)=>sph(u*360,lerp(20,36,v)+6*ss(60,150,qa(u*360)),1.15+.010*Math.sin(v*Math.PI)),1),'#5a3d2a',B.head);
    for(const s of[-1,1]){const o=sph(s*17,29,1.19);hair.add(ell([o[0]-.012,o[1]+.012,o[2]+.036],[.008,.006,.003],6),'#ffffff',B.head);hair.add(ell(o,[.040,.036,.026],12),'#c9a050',B.head);hair.add(ell([o[0],o[1],o[2]+.012],[.030,.027,.020],10),'#7fd0d8',B.head)}hair.add(ell(sph(0,29,1.18),[.012,.010,.012],6),'#c9a050',B.head)}
  else{/* 旁分長瀏海，後面綁低馬尾 */shell(az=>56+46*ss(20,80,qa(az))+36*ss(100,150,qa(az)),1.07);
    for(let a=70;a<=290;a+=20)tuft(a,50,180+(a-180)*.25,-52,.056,.02,1.06,.45);
    /* 後腦第二層：從頭頂往四周散開的短髮束，長短不一，蓋掉一球一球的感覺；頸邊兩撮散髮、馬尾綁一條絲帶 */
    for(let a=82;a<=278;a+=24.5)tuft(a+7,80,a,-6-12*Math.cos(a*.41),.050,.05,1.095,.40);for(const s of[-1,1])tuft(180+s*36,-28,180+s*46,-64,.030,.07,1.06,.4);hair.add(ell(sph(180,-50,1.13),[.030,.020,.024],8),'#58b0a6',B.head);
    [[10,6],[26,-2],[42,-12],[58,-22],[72,-34]].forEach(([a1,e],i)=>tuft(-34+i*3,70-i*2,a1,e,.046,.03,1.075+i*.009,.36,i%2?HC:HC2));
    [[-48,8],[-62,-10],[-74,-34]].forEach(([a1,e],i)=>tuft(-38-i*3,70-i*2,a1,e,.040,.03,1.075+i*.009,.36,i%2?HC2:HC));
    {const o=sph(180,-50,1.10),P=[];for(let i=0;i<10;i++){const t=i/9;P.push([o[0]+.02*Math.sin(t*4),o[1]-.30*t,o[2]-.02-.05*Math.sin(t*2.6)])}pony.add(loft(P,t=>{const w=.034*Math.pow(Math.sin(Math.PI*(.2+.78*t)),.7);return[w,w*.7]},()=>[0,0,-1],10),HC2,B.head);hair.add(ell(o,[.026,.016,.024],8),'#7a5fc0',B.head)}}
  /* --- 身體工具 --- */
  const zc=y=>J.hip[2];
  const body=(x,y,z)=>[[B.hip,1-ss(.06,.17,y)],[B.chest,ss(.17,.32,y)],[B.spine,0]];
  const PR=FU?FU.prof:[[-.30,.104],[-.02,.102],[.06,.106],[.14,.100],[.22,.098],[.32,.106],[.43,.106],[.50,.094],[.55,.064],[.60,.038]],prof=y=>{let i=0;while(i<PR.length-2&&y>PR[i+1][0])i++;return lerp(PR[i][1],PR[i+1][1],ss(PR[i][0],PR[i+1][0],y))};
  const lathe=(y0,y1,a0,a1,off,col,bone,nu=32,nv=24,cyc=0,fn)=>cloth.add(grid(nu,nv,(u,v)=>{const a=lerp(a0,a1,u),y=lerp(y0,y1,v),w=prof(y)+off+(fn?fn(a,y):0);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]},cyc),col,bone),FULL=2*Math.PI;
  /* 皺褶線：貼在衣服表面、兩頭收尖的細深色線。wf(a,y)＝那個位置衣服的半徑 */
  const fold=(a0,y0,y1,wf,col,bone,da=0,wd=.0055)=>{const P=[],n=9;for(let i=0;i<n;i++){const t=i/(n-1),a=a0+da*t,y=lerp(y0,y1,t),w=wf(a,y)+.0015;P.push([Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW])}cloth.add(loft(P,t=>[(wd*Math.pow(Math.sin(Math.PI*t),.7)+.0004)/TW,.0022/TW],i=>{const a=a0+da*i/(n-1);return[Math.sin(a),0,Math.cos(a)]},6),col,bone)};
  const ringY=(y,r,t,col,bone,k=1)=>cloth.add(grid(32,9,(u,v)=>{const a=u*FULL,b=v*FULL,w=r+t*Math.cos(b);return[Math.sin(a)*w/TW,y+t*k*Math.sin(b)/TS,zc(y)+Math.cos(a)*w*.82/TW]},1),col,bone);
  const belt=(col,y=.058)=>{ringY(y,.104,.011,col,B.hip,1.5);cloth.add(ell([0,y,zc(y)+.106*.82/TW],[.020/TW,.024/TS,.009/TW],8),GO,B.hip)};
  const scarf=(col,col2,tails)=>{cloth.add(grid(28,10,(u,v)=>{const a=u*FULL,b=v*FULL,t=.030*(1+.12*Math.cos(a*5)),w=.060+t*Math.cos(b);return[Math.sin(a)*w/TW,.566+t*1.1*Math.sin(b)/TS-.016*Math.cos(a)/TS,zc(.566)+.002+Math.cos(a)*w*.90/TW]},1),col,B.chest);
    if(tails)for(const s of[-1,1]){const P=[];for(let i=0;i<9;i++){const t=i/8;P.push([(s*.030+s*.022*t)/TW,.565-tails*t,-.016-(.085+.030*t+.012*Math.sin(t*5+s))/TW])}flow.add(loft(P,t=>[(.026+.008*t)/TW,.007/TW],()=>[0,0,-1],8),s>0?fab(col,60,[.3,.6]):col2,B.chest)}};
  /* 手臂：o.up 上臂顏色（null＝光著）、o.cuff 袖口、o.fore 前臂顏色（null＝皮膚）、o.wide 寬袖、o.band 護腕、o.hand 手的顏色 */
  const arms=o=>{if(GR)o=GR.arms(o);for(const s of['L','R']){const ua0=J['ua'+s],ua=[ua0[0],ua0[1]-.030,ua0[2]-.014],la=J['la'+s],ha=J['ha'+s],w=V.nz(V.sub(J['e'+s],ha)),u=V.nz(V.sub(la,ua)),fd=V.nz(V.sub(ha,la)),td=V.nz(V.sub(J['th'+s],ha)),nn=V.nz(V.cr(w,td)),lat=V.nz(V.cr(nn,w)),HK=o.hand||SK,pk=o.hand?cloth:skin;
    if(o.up){cloth.add(tube(V.add(ua,u,.004),V.add(la,u,-.030),[[0,.053],[.35,.055],[.8,.046],[1,.045]],16),fab(o.up,60,[.25,.5],.26),B['ub'+s]);cloth.add(ell([(s==='L'?1:-1)*.088/TW,.485,J.hip[2]],[.040/TW,.050,.062/TW],12),o.up,B.chest);for(const q of[-.050,-.026])cloth.add(cap(V.add(la,u,q),V.add(la,u,q+.008),.0500,.0500,12),sd(o.up,-.22),B['ub'+s]);if(o.cuff)cloth.add(cap(V.add(la,u,-.070),V.add(la,u,-.028),.060,.062,16),o.cuff,B['ub'+s])}else{skin.add(tube(V.add(ua,u,.004),V.add(la,u,-.01),[[0,.049],[.35,.050],[.85,.041],[1,.042]],14),SK,B['ub'+s]);skin.add(ell([(s==='L'?1:-1)*.088/TW,.485,J.hip[2]],[.040/TW,.050,.062/TW],12),SK,B.chest)}
    if(o.fore)cloth.add(o.wide?cap(V.add(la,fd,-.01),V.add(ha,fd,-.02),.050,.070):tube(V.add(la,fd,-.01),V.add(ha,fd,-.02),[[0,.046],[.25,.050],[.8,.037],[1,.036]]),fab(o.fore,60,[-.2,.4],.26),B['la'+s]);else skin.add(tube(V.add(la,fd,-.01),V.add(ha,fd,-.02),[[0,.043],[.25,.047],[.8,.035],[1,.034]]),SK,B['la'+s]);
    if(o.up&&o.fore&&!o.wide)cloth.add(ell(V.add(la,[0,0,-.010]),[.050,.052,.052],10),sd(o.fore,-.10),B['la'+s]);
    if(o.band)cloth.add(cap(V.add(ha,fd,-.095),V.add(ha,fd,-.040),o.fore?.044:.044,o.fore?.050:.043),o.band,B['la'+s]);if(o.trim){const r=o.wide?.066:o.band?.047:.041,q=o.wide?-.040:-.098;cloth.add(cap(V.add(ha,fd,q),V.add(ha,fd,q+.009),r,r+.001,14),o.trim,B['la'+s])}
    /* 手：扁的手掌，四根手指各兩節、往掌心彎，拇指兩節貼在食指旁 */
    const pd=V.sc?0:0,sgn=(nn[0]*(s==='L'?1:-1)<0)?1:-1,pm=[nn[0]*sgn,nn[1]*sgn,nn[2]*sgn],at=(b,x,y,z)=>V.add(V.add(V.add(b,w,x),lat,y),pm,z);
    pk.add(loft([-.014,-.002,.014,.030,.044,.052].map(t=>V.add(ha,w,t)),t=>{const r=.042*Math.pow(Math.sin(Math.PI*(.12+.76*t)),.42);return[r,r*.55]},()=>nn,14),HK,B['ha'+s]);
    const gr=a.gr||'';if(gr.includes(s)){/* 握住東西：手指一節一節繞過握把，大拇指從另一邊壓在手指上。握把中心離手腕 .040、離掌心 .034 */
      const tdl=V.dot(td,lat)>0?1:-1,q=(b,e,ra,rb,c)=>pk.add(cap(b,e,ra,rb,10),c,B['ha'+s]);
      for(let i=0;i<4;i++){const FK=sd(HK,i%2?-.07:0),y=(i-1.5)*.0205,o=i===3||i===0?.002:0,P=[[.044,.004],[.0635-o,.020],[.0625-o,.041],[.048,.0555-o],[.033,.0545-o]].map(([x,z])=>at(ha,x,y,z));for(let j=0;j<4;j++)q(P[j],P[j+1],[.0112,.0112,.0108,.0102][j],[.0112,.0108,.0102,.0094][j],FK)}
      const T=[[.004,.026,.010],[.024,.036,.030],[.042,.026,.058],[.050,.008,.0665]].map(([x,y,z])=>at(ha,x,y*tdl,z));for(let j=0;j<3;j++)q(T[j],T[j+1],[.0140,.0130,.0118][j],[.0130,.0118,.0104][j],sd(HK,-.12))}
    else{for(let i=0;i<4;i++){const L=[.030,.035,.033,.027][i],FK=sd(HK,i%2?-.06:0),k0=at(ha,.042,(i-1.5)*.0212,0),k1=at(k0,L,(i-1.5)*.0012,.010),k2=at(k1,L*.60,0,.022),k3=at(k2,L*.10,0,.020);pk.add(cap(k0,k1,.0106,.0100,10),FK,B['ha'+s]);pk.add(cap(k1,k2,.0100,.0094,10),FK,B['ha'+s]);pk.add(cap(k2,k3,.0094,.0086,10),FK,B['ha'+s])}
    {/* 大拇指從虎口往外張開，跟四指分得出來 */const tl=V.dot(td,lat)>0?1:-1,t0=at(ha,.008,tl*.030,.004),t1=at(ha,.032,tl*.052,.013),t2=at(ha,.053,tl*.056,.026);pk.add(cap(t0,t1,.0135,.0120,8),sd(HK,-.10),B['ha'+s]);pk.add(cap(t1,t2,.0120,.0105,8),sd(HK,-.10),B['ha'+s])}}}};
  /* 腿：o.thigh 大腿顏色、o.tr 大腿粗細；o.boot 長靴顏色（null＝長褲蓋到腳踝，顏色同大腿）、o.cuffc 靴口或褲腳一圈、o.shoe 鞋、o.toe 鞋頭、o.wrap 小腿綁腿 */
  const legs=o=>{if(GR)o=GR.legs(o);const S=.86;for(const s of['L','R']){const ul=J['ul'+s],ll=J['ll'+s],ft=J['ft'+s],d=V.nz(V.sub(ft,ll)),tr=(o.tr||.068)*.80,sx=s==='L'?1:-1;
    /* 腿要細長：大腿往膝蓋收、小腿肚微凸、腳踝最細，兩腿中間留縫 */
    cloth.add(tube(V.add(ul,[sx*.004,0,0]),V.add(ll,d,.02),[[0,tr+.004],[.5,tr-.002],[1,tr-.012]]),fab(o.thigh,50,[-.4,.06],.26),B['ul'+s]);
    const lc=o.boot||o.wrap||o.thigh,CR=o.boot?[[0,.050],[.24,.055],[.72,.040],[1,.043]]:o.wrap?[[0,.041],[.26,.047],[.78,.034],[1,.037]]:[[0,.047],[.35,.048],[1,.052]],cr=t=>{let i=0;while(i<CR.length-2&&t>CR[i+1][0])i++;return lerp(CR[i][1],CR[i+1][1],ss(CR[i][0],CR[i+1][0],t))};
    cloth.add(tube(V.add(ll,d,-.03),V.add(ft,d,-.03),CR),fab(lc,30,[-.8,-.3],.14),B['ll'+s]);
    cloth.add(ell([ll[0],ll[1]+.006,ll[2]+.020],[.033,.040,.032],10),sd(o.wrap?o.thigh:lc,o.wrap?.10:-.10),B['ll'+s]);
    if(o.boot)[.40,.54,.68].forEach(t=>{const p=V.mix(ll,ft,t),r=cr(t);for(const q of[-1,1])cloth.add(cap([p[0]-.019,p[1]+q*.007,p[2]+r-.003],[p[0]+.019,p[1]-q*.007,p[2]+r-.003],.0040,.0040,6),sd(o.boot,.34),B['ll'+s])});
    if(o.wrap)[.30,.48,.66].forEach(t=>{const p=V.mix(ll,ft,t),r=cr(t);cloth.add(cap(V.add(p,d,-.0015),V.add(p,d,.0015),r+.0008,r+.0008,12),sd(o.wrap,-.14),B['ll'+s])});
    if(o.cuffc){const at=o.boot||o.wrap?V.add(ll,d,.035):V.add(ft,d,-.035),r0=o.boot?.052:o.wrap?tr-.004:.053;cloth.add(grid(20,6,(uu,v)=>{const a=uu*FULL,b=v*FULL,e1=[1,0,0],e2=V.cr(d,e1),r=r0+.008*Math.cos(b);return[0,1,2].map(q=>at[q]+(e1[q]*Math.cos(a)+e2[q]*Math.sin(a))*r+d[q]*.034*Math.sin(b))},1),o.cuffc,B['ll'+s])}
    /* 鞋：比腳踝大一號就好，有鞋頭、鞋跟、鞋底和一圈淺色的邊 */
    const sh=(c,r,col,n=12)=>cloth.add(ell([ft[0]+c[0]*S,ft[1]+c[1]*S,ft[2]+c[2]*S],[r[0]*S,r[1]*S,r[2]*S],n),col,B['ft'+s]);
    sh([0,-.026,.012],[.058,.050,.078],o.shoe,14);sh([0,-.036,.076],[.054,.038,.060],o.shoe);sh([0,-.070,.032],[.062,.011,.110],sd(o.shoe,-.4));sh([0,-.050,-.046],[.044,.030,.038],sd(o.shoe,-.28),10);sh([0,-.060,.032],[.0635,.007,.1115],sd(o.shoe,.26));
    for(const q of[-.074,-.054])cloth.add(cap(V.add(ft,d,q),V.add(ft,d,q+.006),cr(.9)+.003,cr(.9)+.003,12),sd(o.boot||o.thigh,-.22),B['ll'+s]);
    if(o.strap){cloth.add(cap(V.add(ft,d,-.032),V.add(ft,d,-.018),cr(1)+.006,cr(1)+.007,12),o.strap,B['ll'+s]);cloth.add(ell([ft[0]+sx*(cr(1)+.006),ft[1]-.004,ft[2]+.030],[.010,.012,.010],8),GO,B['ll'+s]);sh([0,-.050,.116],[.046,.020,.024],sd(o.shoe,.18),10)}}};
  const pelvis=col=>{cloth.add(ell([0,-.012,J.hip[2]],[.100/TW,.092,.082/TW],16),fab(col,36,[-.1,.08]),B.hip);lathe(-.03,.052,0,FULL,.004,col,B.hip,32,4,1)};
  /* 細節零件：onS 衣服表面上的一點、zig 鋸齒繡邊、dots 一排小釘或珠、strap 貼身的帶子、pocket 口袋加蓋、bow 蝴蝶結 */
  const onS=(a,y,off=0,fn)=>{const w=prof(y)+off+(fn?fn(a,y):0);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]};
  const zig=(y,amp,n,a0,a1,off,col,bone,fn,th=.0045)=>{const m=Math.max(4,Math.round(n*2*(a1-a0)/FULL));cloth.add(grid(m+1,3,(u,v)=>{const a=lerp(a0,a1,u),yy=y+amp*(Math.round(u*m)%2?-1:1)+(v-.5)*2*th;return onS(a,yy,off,fn)}),col,bone)};
  const dots=(y,n,a0,a1,off,col,bone,fn,r=.006)=>{for(let i=0;i<n;i++){const p=onS(lerp(a0,a1,(i+.5)/n),y,off,fn);cloth.add(ell(p,[r/TW,r,r*.6/TW],6),col,bone)}};
  const strap=(pts,wd,col,bone,th=.005)=>cloth.add(loft(pts,()=>[wd/TW,th/TW],i=>V.nz([pts[i][0],0,pts[i][2]-zc(0)+1e-4]),6),col,bone);
  const pocket=(a,y,w,h,col,bone,off=.012,fn)=>{cloth.add(grid(5,5,(u,v)=>onS(a+(u-.5)*w,y+(v-.5)*h,off,fn)),col,bone);cloth.add(grid(5,3,(u,v)=>onS(a+(u-.5)*w*1.10,y+h*.5-v*h*.36,off+.004,fn)),sd(col,.18),bone);cloth.add(ell(onS(a,y+h*.16,off+.006,fn),[.006/TW,.007,.004/TW],6),GO,bone)};
  const bow=(p,r,col,bone)=>{for(const k of[-1,1]){cloth.add(ell([p[0]+k*r*.95/TW,p[1],p[2]],[r/TW,r*.62,r*.45/TW],8),col,bone);cloth.add(loft([p,[p[0]+k*r*.5/TW,p[1]-r*1.2,p[2]],[p[0]+k*r*.9/TW,p[1]-r*2.3,p[2]]],t=>[r*.34*(1-.3*t)/TW,r*.10/TW],()=>[0,0,1],6),col,bone)}cloth.add(ell(p,[r*.36/TW,r*.40,r*.5/TW],6),sd(col,-.18),bone)};
  const buttons=(col,ys)=>{for(const y of ys)cloth.add(ell([0,y,zc(y)+(prof(y)+.002)*.82/TW],[.009/TW,.009/TS,.005/TW],6),col,body)};
  Object.assign(KT,{zc,body,prof,lathe,FULL,fold,ringY,belt,scarf,arms,legs,pelvis,buttons,onS,zig,dots,strap,pocket,bow,glow,cloak});
  /* 一套衣服整套畫出來；KT.base(編號, 換色表, 不要畫的零件) 讓別的造型拿去改 */const dress=of=>{
  if(VAR[of].wear)VAR[of].wear(KT);
  else if(of===1){/* 霧青襯衫、深藍背心、珊瑚圍巾、沙色短褲、深色長靴 */const SHI='#63b3a8',VE='#3b4c78',CR='#f0e4c4',TR='#dcc9a0',BT='#5a4648';
    lathe(-.02,.60,0,FULL,0,fab(SHI,44,[0,.5]),body,32,26,1);lathe(.060,.535,.42,FULL-.42,.009,fab(VE,40,[.05,.5]),body,30,22,0,(a,y)=>.012*ss(.22,.06,y));lathe(.046,.066,.42,FULL-.42,.012,CR,body,30,3,0,()=>.012);
    for(const s of[-1,1])cloth.add(grid(4,22,(u,v)=>{const a=s*(.42+.10*(u-.5)),y=lerp(.05,.53,v),w=prof(y)+.011+.012*ss(.22,.06,y);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),CR,body);
    buttons('#3f8a84',[.20,.30,.40]);pelvis(TR);belt(LE);cloth.add(ell([-.106/TW,.004,J.hip[2]+.030/TW],[.030/TW,.050,.042/TW],10),LE,B.hip);scarf('#ee7a62','#cf5a48',.25);
    arms({up:SHI,cuff:'#3f8a84',band:LE});legs({thigh:TR,boot:BT,cuffc:CR,shoe:BT,toe:'#7b6264'})}
  else if(of===2){/* 米色長上衣、苔綠短斗篷（有兜帽）、棕長褲、圓頭鞋 */const TU='#efe2c2',CA='#7f9c5c',CA2='#5e7a44',TR='#8a6a4c',SH='#6b4a34';
    lathe(-.13,.60,0,FULL,0,fab(TU,40,[-.1,.5]),body,32,28,1,(a,y)=>.030*ss(.05,-.13,y));lathe(-.145,-.118,0,FULL,.004,'#c9b78e',B.hip,32,3,1,()=>.030);
    pelvis(TR);belt(LE,.05);
    lathe(.22,.585,0,FULL,.012,fab(CA,30,[.2,.6],.14),body,36,16,1,(a,y)=>(.030+.050*ss(.50,.22,y))*(1+.05*Math.cos(a*7)));lathe(.205,.232,0,FULL,.016,CA2,body,36,3,1,(a,y)=>.080*(1+.05*Math.cos(a*7)));
    cloth.add(ell([0,.575,zc(.575)-.085/TW],[.085/TW,.060,.060/TW],12),fab(CA,30,[.4,.7],.1),B.chest);ringY(.578,.060,.018,CA2,B.chest,1);cloth.add(ell([0,.530,zc(.53)+.105/TW],[.018/TW,.022,.010/TW],8),GO,B.chest);
    arms({up:CA,fore:TU,band:'#c9b78e'});legs({thigh:TR,cuffc:sd(TR,-.15),shoe:SH})}
  else if(of===3){/* 白色長外套（前面開衩）、深藍袖、皮手套、單邊肩甲、長靴、背上一把劍 */const CO='#ece6d6',NV='#35477a',BT='#6a4a32',ST='#b9c2d0',FD=sd(CO,-.24),SK_=(a,y)=>prof(y)+.006+(.050+.014*Math.cos(a*8))*ss(.07,-.24,y),TF=(a,y)=>prof(y);
    lathe(.0,.60,0,FULL,0,fab(CO,56,[0,.5]),body,32,26,1);lathe(-.24,.07,.30,FULL-.30,.006,fab(CO,46,[-.3,.05]),B.hip,48,12,0,(a,y)=>(.050+.014*Math.cos(a*8))*ss(.07,-.24,y));
    lathe(-.255,-.228,.30,FULL-.30,.010,NV,B.hip,48,3,0,a=>.050+.014*Math.cos(a*8));lathe(-.212,-.203,.30,FULL-.30,.009,GO,B.hip,48,2,0,a=>(.050+.014*Math.cos(a*8))*.86);
    /* 下襬的摺：順著布往下，落在波浪凹下去的地方；腰帶上方兩側各兩道斜摺；背中線一條縫線 */
    for(let k=0;k<8;k++){const a=(2*k+1)*Math.PI/8;if(a>.4&&a<FULL-.4)fold(a,.035,-.20-.02*(k%2),SK_,FD,B.hip,0,.0065)}
    for(const s of[-1,1]){fold(s*1.25,.43,.13,TF,FD,body,-s*.45,.005);fold(s*1.05,.34,.12,TF,FD,body,-s*.30,.004);fold(Math.PI+s*.55,.40,.12,TF,FD,body,s*.25,.0045)}fold(Math.PI,.52,.10,TF,sd(CO,-.14),body,0,.003);
    for(const s of[-1,1]){cloth.add(grid(4,26,(u,v)=>{const a=s*(.10+.10*(u-.5)),y=lerp(.08,.56,v),w=prof(y)+.004;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),NV,body);cloth.add(grid(3,14,(u,v)=>{const a=s*(.30+.05*(u-.5)),y=lerp(-.235,.07,v),w=SK_(a,y)+.002;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),NV,B.hip)}
    buttons(GO,[.16,.25,.34,.43,.51]);pelvis(NV);ringY(.085,.108,.014,BT,B.spine,1.6);ringY(.103,.108,.003,sd(BT,.25),B.spine,1);ringY(.067,.108,.003,sd(BT,.25),B.spine,1);cloth.add(ell([0,.085,zc(.085)+.112*.82/TW],[.026/TW,.030/TS,.010/TW],8),GO,B.spine);cloth.add(ell([0,.085,zc(.085)+.116*.82/TW],[.014/TW,.017/TS,.008/TW],8),BT,B.spine);
    cloth.add(ell([-.098/TW,.030,zc(0)+.045/TW],[.028/TW,.046,.040/TW],10),sd(BT,.12),B.hip);cloth.add(ell([-.104/TW,.052,zc(0)+.045/TW],[.028/TW,.024,.043/TW],10),sd(BT,.28),B.hip);cloth.add(ell([-.128/TW,.040,zc(0)+.045/TW],[.006/TW,.008,.007/TW],6),GO,B.hip);
    ringY(.570,.052,.016,NV,B.chest,1.2);ringY(.586,.052,.004,GO,B.chest,1);
    {const f=(a,y)=>(.050+.014*Math.cos(a*8))*ss(.07,-.24,y);zig(-.185,.011,14,.34,FULL-.34,.017,GO,B.hip,f);dots(-.155,10,.5,FULL-.5,.015,NV,B.hip,f,.005);
     for(const s of[-1,1]){cloth.add(ell(onS(s*.40,.548,.010),[.030/TW,.020,.012/TW],8),CO,B.chest);cloth.add(ell(onS(s*.40,.540,.016),[.007/TW,.007,.005/TW],6),GO,B.chest)}
     cloth.add(ell(onS(.52,.44,.008),[.018/TW,.022,.006/TW],8),GO,body);cloth.add(ell(onS(.52,.44,.012),[.010/TW,.013,.005/TW],6),'#ffe08a',body);
     strap([onS(Math.PI-.55,.17,.008),onS(Math.PI,.17,.009),onS(Math.PI+.55,.17,.008)],.016,NV,body);for(const s of[-1,1])cloth.add(ell(onS(Math.PI+s*.5,.17,.013),[.008/TW,.008,.005/TW],6),GO,body);
     }
    arms({up:NV,fore:NV,band:BT,hand:'#8a6240',trim:GO});{const sh=[J.uaL[0],J.uaL[1]-.030,J.uaL[2]-.014];cloth.add(ell(V.add(sh,[.004,.012,0]),[.064,.056,.068],14),ST,B.ubL);cloth.add(ell(V.add(sh,[.018,-.030,0]),[.062,.034,.066],14),sd(ST,-.12),B.ubL);cloth.add(ell(V.add(sh,[.030,-.058,0]),[.058,.022,.062],12),sd(ST,-.24),B.ubL);cloth.add(ell(V.add(sh,[.030,.030,.050]),[.010,.010,.010],6),GO,B.ubL)}
    legs({thigh:NV,tr:.058,boot:BT,cuffc:sd(BT,.25),shoe:BT,strap:sd(BT,-.25)});
    {const zb=y=>J.hip[2]-(prof(y)*.82+.020)/TW,a0=[.105/TW,.50,zb(.50)],b0=[-.11/TW,.02,zb(.10)],dd=V.nz(V.sub(a0,b0));
     cloth.add(grid(40,3,(u,v)=>{const a=u*FULL,y=.31+.19*Math.sin(a)+(v-.5)*.036,w=prof(y)+.010;return[Math.sin(a)*w/TW,y,J.hip[2]+Math.cos(a)*w*.82/TW]},1),'#6b4a2e',body);cloth.add(ell([-.05/TW,.24,J.hip[2]+(prof(.24)+.012)*.82/TW],[.014/TW,.018,.008/TW],8),GO,body);
     /* 手上有劍時，劍鞘由 29zy9i 畫，劍才插得進去；有披風時也不畫 */if(!a.hd&&!(GR&&GR.cape)){cloth.add(loft([b0,V.mix(b0,a0,.5),a0],t=>[.022/TW,.009/TW],()=>[0,0,-1],8),'#5a3d2a',B.chest);cloth.add(ell(V.add(b0,dd,.01),[.024/TW,.020,.012/TW],8),GO,B.chest);cloth.add(loft([a0,V.add(a0,dd,.02)],t=>[a.hd?.026/TW:.050/TW,a.hd?.011/TW:.010/TW],()=>[0,0,-1],8),GO,B.chest);if(!a.hd){cloth.add(cap(V.add(a0,dd,.02),V.add(a0,dd,.11),.012/TW,.012/TW,8),'#3c3a48',B.chest);cloth.add(ell(V.add(a0,dd,.125),[.018/TW,.018,.018/TW],8),GO,B.chest)}}}}
  else if(of===4){/* 無袖皮背心、露手臂綁護腕布、赭黃腰帶（側邊垂一條）、墨綠燈籠褲、綁腿 */const JE='#b5653a',SA='#d9a441',TR='#3f5a4e',WR='#eadfc6',SH='#5a4030';
    lathe(-.02,.56,0,FULL,0,SK,body,32,22,1);lathe(.05,.545,.20,FULL-.20,.008,fab(JE,36,[.05,.5]),body,30,22,0,(a,y)=>.010*ss(.2,.05,y));
    for(const s of[-1,1])cloth.add(grid(4,22,(u,v)=>{const a=s*(.20+.09*(u-.5)),y=lerp(.05,.54,v),w=prof(y)+.010;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),sd(JE,-.25),body);
    for(const s of[-1,1])cloth.add(ell([s*.118/TW,.495,-.016],[.030/TW,.030,.060/TW],10),sd(JE,-.25),B.chest);
    pelvis(TR);ringY(.07,.106,.024,SA,B.hip,1.5);cloth.add(ell([.085/TW,.07,zc(.07)+.07/TW],[.026/TW,.03,.022/TW],8),sd(SA,-.15),B.hip);{const P=[];for(let i=0;i<7;i++){const t=i/6;P.push([(.092+.012*t)/TW,.06-.20*t,zc(.06)+(.070-.010*t)/TW])}cloth.add(loft(P,t=>[.022/TW,.006/TW],()=>[0,0,1],8),SA,B.hip)}
    cloth.add(cap([-.03/TW,.50,zc(.5)+.092/TW],[.03/TW,.50,zc(.5)+.092/TW],.006,.006,6),GO,B.chest);
    arms({band:WR});legs({thigh:TR,tr:.088,wrap:WR,cuffc:TR,shoe:SH})}
  else if(of===6){/* 弓手：米白短上衣、草綠短斗篷（葉片形下緣）、皮手套、棕短褲、長靴、腰後箭筒 */const TU='#f1e8d0',GR='#6fa24e',GR2='#4f7c38',TR='#8a6540',BT='#6a4a32',FD=sd(TU,-.22),TF=(a,y)=>prof(y)+.020*ss(.06,-.09,y);
    lathe(-.09,.60,0,FULL,0,fab(TU,40,[-.1,.5]),body,32,26,1,(a,y)=>.020*ss(.06,-.09,y));lathe(-.105,-.082,0,FULL,.004,GR2,B.hip,32,3,1,()=>.020);for(const s of[-1,1]){fold(s*1.2,.30,.11,TF,FD,body,-s*.4,.005);fold(s*.6,.03,-.07,TF,FD,B.hip,0,.005);fold(Math.PI+s*.6,.03,-.07,TF,FD,B.hip,0,.005)}
    pelvis(TR);belt(LE,.06);ringY(.074,.105,.0025,sd(LE,.30),B.hip,1);ringY(.046,.105,.0025,sd(LE,.30),B.hip,1);
    /* 腰包（有蓋子和扣子）、斜背的箭筒帶 */
    cloth.add(ell([-.100/TW,.020,zc(0)+.040/TW],[.030/TW,.044,.040/TW],10),sd(LE,-.08),B.hip);cloth.add(ell([-.106/TW,.042,zc(0)+.040/TW],[.030/TW,.024,.043/TW],10),sd(LE,.18),B.hip);cloth.add(ell([-.132/TW,.030,zc(0)+.040/TW],[.006/TW,.008,.007/TW],6),GO,B.hip);
    cloth.add(grid(40,3,(u,v)=>{const a=u*FULL,y=.30-.20*Math.sin(a)+(v-.5)*.034,w=prof(y)+.011;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]},1),'#7a5236',body);
    {const y0=a=>.39-.05*Math.pow(Math.abs(Math.cos(a)),2)*(Math.cos(a)<0?1.8:1)-.20*Math.pow(Math.max(0,-Math.sin(a)),1.5)+.022*Math.abs(Math.sin(a*4)),cw=(a,t)=>prof(Math.max(lerp(y0(a),.585,t),.34))+.024+(.040+.030*Math.max(0,-Math.sin(a)))*(1-t),cg=(v0,v1,off,col,nv)=>cloth.add(grid(64,nv,(u,v)=>{const a=u*FULL,t=lerp(v0,v1,v),y=lerp(y0(a),.585,t),w=cw(a,t)+off;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]},1),col,body);cg(0,1,.012,fab(GR,44,[.3,.6]),14);cg(-.04,.05,.016,GR2,3);
     for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4,P=[];for(let i=0;i<8;i++){const t=.10+.60*i/7,y=lerp(y0(a),.585,t),w=cw(a,t)+.014;P.push([Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW])}cloth.add(loft(P,t=>[(.005*Math.pow(Math.sin(Math.PI*t),.7)+.0004)/TW,.002/TW],()=>[Math.sin(a),.4,Math.cos(a)],6),GR2,body)}
     ringY(.575,.056,.018,GR2,B.chest,1.1);cloth.add(ell([0,.520,zc(.5)+(prof(.5)+.046)*.82/TW],[.018/TW,.022,.010/TW],8),GO,body)}
    {const f=(a,y)=>.020*ss(.06,-.09,y);zig(-.060,.008,14,0,FULL,.006,GR2,B.hip,f,.0035);
     for(const y of[.30,.255,.21])for(const s of[-1,1])strap([onS(-s*.085,y+.014,.004),onS(0,y,.006),onS(s*.085,y-.014,.004)],.0032,LE,body);for(const y of[.32,.275,.23,.185])for(const s of[-1,1])cloth.add(ell(onS(s*.095,y,.005),[.005/TW,.005,.004/TW],6),GO,body);
     cloth.add(ell([0,.555,zc(.5)-.092/TW],[.075/TW,.052,.050/TW],10),fab(GR,30,[.4,.6]),B.chest);
     const d=V.nz(V.sub(J.llR,J.ulR)),p=V.mix(J.ulR,J.llR,.50);cloth.add(cap(V.add(p,d,-.009),V.add(p,d,.009),.052,.051,12),LE,B.ulR);cloth.add(cap([p[0]-.052,p[1]+.045,p[2]+.012],[p[0]-.050,p[1]-.060,p[2]+.012],.012,.007,8),'#5a3a26',B.ulR);cloth.add(cap([p[0]-.052,p[1]+.050,p[2]+.012],[p[0]-.052,p[1]+.085,p[2]+.012],.007,.007,6),'#3c3a48',B.ulR);cloth.add(ell([p[0]-.052,p[1]+.048,p[2]+.012],[.016,.005,.012],6),GO,B.ulR)}
    arms({up:TU,fore:TU,band:LE,hand:'#8a6240',trim:GR2});legs({thigh:TR,boot:BT,cuffc:GR2,shoe:BT,strap:sd(BT,-.25)});
    {const q0=[.04/TW,.12,zc(0)-.125/TW],q1=[.125/TW,.52,zc(0)-.120/TW],dd=V.nz(V.sub(q1,q0));cloth.add(cap(q0,q1,.036/TW,.040/TW,12),fab('#7a5236',30,[.1,.5]),B.spine);cloth.add(cap(V.add(q0,dd,.00),V.add(q0,dd,.03),.038/TW,.039/TW,12),'#5a3a26',B.spine);cloth.add(cap(V.add(q0,dd,.17),V.add(q0,dd,.185),.040/TW,.040/TW,12),GO,B.spine);cloth.add(cap(V.add(q0,dd,.20),V.add(q0,dd,.205),.0405/TW,.0405/TW,12),'#5a3a26',B.spine);cloth.add(cap(V.add(q1,dd,-.03),V.add(q1,dd,-.015),.042/TW,.042/TW,12),GO,B.spine);for(let i=0;i<3;i++){const o=V.add(q1,[(i-1)*.016/TW,0,(i%2)*.012/TW]);cloth.add(cap(o,V.add(o,dd,.10),.004/TW,.004/TW,6),'#c9b78e',B.spine);cloth.add(loft([V.add(o,dd,.07),V.add(o,dd,.10),V.add(o,dd,.13)],t=>[.016/TW*Math.sin(Math.PI*(.15+.8*t)),.003/TW],()=>[1,0,0],6),i===1?'#f4f0e4':GR,B.spine)}}}
  else if(of===7){/* 刺客：深灰貼身短外套、暮紫蒙面圍巾（背後長長垂下）、細腿褲綁腿、腰間小鈴鐺、腰後雙短刃 */const JK='#4a4d5c',JK2='#2f3140',SC='#8a4468',SC2='#6a3050',TR='#34364a',WR='#b9b3c0',SH='#2c2c38',FD=sd(JK,-.30),TF=(a,y)=>prof(y)+.004;
    lathe(-.02,.60,0,FULL,0,JK2,body,32,24,1);lathe(.035,.545,.16,FULL-.16,.006,fab(JK,40,[.05,.5]),body,32,22,0,(a,y)=>.016*ss(.16,.035,y));lathe(.022,.042,.16,FULL-.16,.009,SC,body,32,3,0,()=>.016);
    for(const s of[-1,1]){cloth.add(grid(3,22,(u,v)=>{const a=s*(.16+.05*(u-.5)),y=lerp(.03,.54,v),w=prof(y)+.008+.016*ss(.16,.035,y);return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),SC,body);fold(s*1.2,.40,.10,TF,FD,body,-s*.4,.005);fold(Math.PI+s*.5,.40,.10,TF,FD,body,s*.2,.0045)}
    pelvis(TR);ringY(.055,.104,.010,SH,B.hip,1.5);lathe(.050,.056,.16,FULL-.16,.0235,sd(JK,.22),body,32,2,0);for(const s of[-1,1]){cloth.add(ell([s*.100/TW,.020,zc(0)+.035/TW],[.024/TW,.036,.034/TW],10),'#3c3a48',B.hip);cloth.add(ell([s*.106/TW,.038,zc(0)+.035/TW],[.024/TW,.018,.036/TW],10),sd('#3c3a48',.16),B.hip);cloth.add(ell([s*.128/TW,.028,zc(0)+.035/TW],[.005/TW,.007,.006/TW],6),SC,B.hip);fold(s*.75,.50,.30,TF,FD,body,s*.25,.004)}cloth.add(ell([.070/TW,.020,zc(0)+.090/TW],[.017/TW,.019,.017/TW],8),GO,B.hip);cloth.add(cap([.070/TW,.045,zc(0)+.090/TW],[.070/TW,.036,zc(0)+.090/TW],.003,.003,6),SH,B.hip);
    /* 蒙面：圍巾拉高蓋住嘴和鼻子，脖子一大圈，背後兩條長尾 */
    cloth.add(grid(28,10,(u,v)=>sph(lerp(-88,88,u),lerp(-20,-88,v),1.03)),SC,B.head);cloth.add(grid(28,10,(u,v)=>{const a=u*FULL,b=v*FULL,t=.036*(1+.12*Math.cos(a*5)),w=.066+t*Math.cos(b);return[Math.sin(a)*w/TW,.580+t*1.1*Math.sin(b)/TS,zc(.58)+Math.cos(a)*w*.90/TW]},1),SC,B.chest);
    for(const s of[-1,1]){const P=[];for(let i=0;i<12;i++){const t=i/11;P.push([(s*.030+s*.075*t+.02*Math.sin(t*5))/TW,.575-.62*t,zc(0)-(.095+(s>0?.26:.10)*t+.030*Math.sin(t*7+s))/TW])}cloth.add(loft(P,t=>[(.034+.030*t)/TW,(.022-.010*t)/TW],()=>[0,0,-1],8),s>0?fab(SC,40,[-.1,.6]):SC2,B.chest)}
    /* 兜帽：罩住後腦，前緣框住臉，後面一個尖；外套後襬比前面長、分成兩片燕尾 */
    cloth.add(grid(36,16,(u,v)=>{const az=lerp(64,296,u),el=lerp(89,-52,v),pk=.10*Math.exp(-Math.pow((az-180)/40,2)-Math.pow((el-30)/30,2));return sph(az,el,1.33+pk+.22*Math.exp(-Math.pow((az-180)/115,2))*ss(88,55,el)+.02*ss(110,64,Math.abs(az-180)))}),fab(JK,40,[.5,1]),B.head);cloth.add(grid(4,16,(u,v)=>{const s_=u<.5?-1:1,az=180+s_*(116+4*(u<.5?u*2:(u-.5)*2)),el=lerp(89,-52,v);return sph(az,el,1.375+.22*Math.exp(-Math.pow(116/115,2))*ss(88,55,el))}),SC,B.head);
    lathe(-.24,.04,1.15,FULL-1.15,.008,fab(JK,40,[-.3,.05]),B.hip,30,10,0,(a,y)=>(.030+.030*Math.abs(Math.sin((a-Math.PI)*1.5)))*ss(.04,-.24,y)-.2*Math.pow(Math.abs(a-Math.PI)/2,2)*ss(-.02,-.24,y)*.0);lathe(-.252,-.232,1.15,FULL-1.15,.011,SC,B.hip,30,3,0,(a,y)=>.030+.030*Math.abs(Math.sin((a-Math.PI)*1.5)));
    {const HN='#2a2b36';for(const [m,s] of[[0,1],[Math.PI,-1]])strap([onS(m+s*.75,.54,.012),onS(m+s*.40,.42,.014),onS(m,.31,.015),onS(m-s*.45,.20,.014),onS(m-s*.85,.10,.012)],.015,HN,body);cloth.add(ell(onS(.25,.375,.020),[.016/TW,.018,.006/TW],8),'#9aa2ae',body);
     for(const y of[.46,.30,.14])cloth.add(ell(onS(.21,y,.012),[.007/TW,.008,.005/TW],6),'#9aa2ae',body);
     const d=V.nz(V.sub(J.llL,J.ulL)),p=V.mix(J.ulL,J.llL,.48);for(const q of[-.03,.03])cloth.add(cap(V.add(p,d,q-.006),V.add(p,d,q+.006),.049,.048,12),HN,B.ulL);cloth.add(ell([p[0]+.046,p[1],p[2]+.012],[.016,.040,.026],8),'#3c3a48',B.ulL);for(const k of[-1,0,1])cloth.add(cap([p[0]+.052,p[1]+.030,p[2]+.012+k*.014],[p[0]+.052,p[1]+.062,p[2]+.012+k*.014],.0045,.0045,5),'#c8d0dc',B.ulL)}
    arms({up:JK,fore:JK,band:WR,trim:SC,hand:'#3c3a48'});legs({thigh:TR,tr:.058,wrap:WR,cuffc:TR,shoe:SH});
    for(const s of[-1,1]){const q0=[s*.03/TW,.075,zc(0)-.105/TW],q1=[s*.15/TW,.035,zc(0)-.085/TW],dd=V.nz(V.sub(q1,q0));cloth.add(loft([q0,V.mix(q0,q1,.5),q1],t=>[.018/TW*(1-.5*t),.007/TW],()=>[0,0,-1],8),'#3c3a48',B.hip);cloth.add(cap(V.add(q0,dd,-.05),q0,.009/TW,.010/TW,8),LE,B.hip);cloth.add(ell(q0,[.020/TW,.008,.012/TW],8),GO,B.hip)}}
  else if(of===8){/* 鈴歌師：奶油色蓬袖上衣、橘色束腰、暖橘寬襬長裙褲、腰間一串鈴鐺 */const BL='#f6ecd6',OR='#e88a4a',OR2='#c96a30',SH='#a8683e',FD=sd(OR,-.26),SKW=(a,y)=>prof(y)+.004+(.075+.012*Math.cos(a*8))*ss(.06,-.36,y);
    lathe(.02,.60,0,FULL,0,fab(BL,40,[.1,.5]),body,32,24,1);ringY(.560,.050,.014,BL,B.chest,1.1);cloth.add(ell([0,.530,zc(.5)+(prof(.53)+.006)*.82/TW],[.022/TW,.014,.010/TW],8),OR,B.chest);for(const s of[-1,1])cloth.add(loft([[0,.53,zc(.5)+(prof(.53)+.010)*.82/TW],[s*.02/TW,.50,zc(.5)+(prof(.5)+.012)*.82/TW],[s*.03/TW,.45,zc(.5)+(prof(.45)+.010)*.82/TW]],t=>[.008/TW,.003/TW],()=>[0,0,1],6),OR,B.chest);
    lathe(.06,.24,0,FULL,.007,fab(OR2,40,[.05,.25]),body,32,8,1);for(const y of[.10,.15,.20])cloth.add(cap([-.012/TW,y,zc(y)+(prof(y)+.010)*.82/TW],[.012/TW,y,zc(y)+(prof(y)+.010)*.82/TW],.003,.003,6),BL,body);
    lathe(-.36,.07,0,FULL,.004,fab(OR,40,[-.4,.05]),B.hip,48,16,1,(a,y)=>(.075+.012*Math.cos(a*8))*ss(.06,-.36,y));lathe(-.375,-.348,0,FULL,.008,BL,B.hip,48,3,1,a=>.075+.012*Math.cos(a*8));lathe(-.322,-.313,0,FULL,.007,BL,B.hip,48,2,1,a=>(.075+.012*Math.cos(a*8))*.90);
    for(let k=0;k<8;k++){const a=(2*k+1)*Math.PI/8;fold(a,.04,-.30-.02*(k%2),SKW,FD,B.hip,0,.008)}fold(0,.02,-.33,SKW,FD,B.hip,0,.006);fold(Math.PI,.02,-.33,SKW,FD,B.hip,0,.006);
    ringY(.065,.106,.008,BL,B.hip,1.4);for(const a of[.5,.85,1.2]){const bx=Math.sin(a)*.118/TW,bz=zc(0)+Math.cos(a)*.118*.82/TW;cloth.add(ell([bx,.035,bz],[.014/TW,.016,.014/TW],8),GO,B.hip);cloth.add(ell([bx,.036,bz],[.0155/TW,.004,.0155/TW],8),sd(GO,-.25),B.hip);cloth.add(ell([bx+Math.sin(a)*.012/TW,.026,bz+Math.cos(a)*.010/TW],[.004/TW,.007,.004/TW],6),'#5a3a26',B.hip);cloth.add(cap([bx,.050,bz],[bx*.92,.064,zc(0)+(bz-zc(0))*.92],.003,.003,5),OR2,B.hip)}lathe(.238,.246,0,FULL,.008,BL,body,32,2,1);lathe(.056,.064,0,FULL,.008,sd(OR2,-.2),body,32,2,1);
    {const f=(a,y)=>(.075+.012*Math.cos(a*8))*ss(.06,-.36,y);zig(-.295,.013,16,0,FULL,.013,BL,B.hip,f);dots(-.255,16,0,FULL,.011,GO,B.hip,f,.0055);
     dots(.552,14,0,FULL,.010,BL,B.chest,null,.014);bow([0,.205,zc(.2)-(prof(.2)+.030)*.82/TW],.050,OR,body);cloth.add(ell([0,.205,zc(.2)-(prof(.2)+.052)*.82/TW],[.012/TW,.014,.012/TW],8),GO,body);
     for(const s of[-1,1])strap([onS(s*.5,.245,.010),onS(s*.42,.16,.011),onS(s*.5,.07,.010)],.0035,BL,body)}
    arms({up:BL,cuff:OR,fore:null,band:OR,trim:GO});for(const s of['L','R']){const ua0=J['ua'+s],ua=[ua0[0],ua0[1]-.030,ua0[2]-.014],u=V.nz(V.sub(J['la'+s],ua));cloth.add(ell(V.add(ua,u,.085),[.070,.070,.070],12),BL,B['ub'+s])}
    legs({thigh:OR2,tr:.058,wrap:BL,shoe:SH,strap:sd(SH,-.25)})}
  else if(of===9){/* 機關匠：芥黃短袖上衣、棕色吊帶工作褲（胸前口袋）、厚手套、厚底靴、超大工具背包（上面捲睡袋、側邊插扳手） */const SHI='#e9c46a',OV='#8a5a38',OV2='#6a4228',GL='#d9b98a',BT='#4f4038',PK='#b08a5a',FD=sd(OV,-.28),TF=(a,y)=>prof(y)+.010;
    lathe(-.02,.60,0,FULL,0,fab(SHI,40,[.1,.5]),body,32,24,1);ringY(.565,.050,.012,sd(SHI,-.15),B.chest,1.1);
    lathe(.0,.40,-.62,.62,.010,fab(OV,40,[0,.4]),body,16,14,0);lathe(.0,.20,.62,FULL-.62,.010,fab(OV,40,[0,.2]),body,30,8,0);cloth.add(grid(8,5,(u,v)=>{const a=lerp(-.30,.30,u),y=lerp(.22,.33,v),w=prof(y)+.016;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),OV2,body);
    for(const s of[-1,1]){cloth.add(grid(3,26,(u,v)=>{const a0=s*.52,y=lerp(.38,.60,v<.5?v*2:1),a=v<.5?a0:lerp(a0,s*(Math.PI-.52),(v-.5)*2),yy=v<.5?y:lerp(.60,.20,(v-.5)*2),w=prof(Math.min(yy,.56))+.014;return[Math.sin(a+s*.06*(u-.5)*2)*w/TW,yy,zc(yy)+Math.cos(a)*w*.82/TW]}),OV2,body);cloth.add(ell([Math.sin(s*.52)*(prof(.39)+.016)/TW,.39,zc(.39)+Math.cos(.52)*(prof(.39)+.016)*.82/TW],[.012/TW,.014,.008/TW],8),GO,body);fold(s*1.3,.18,.03,TF,FD,body,0,.005)}
    for(const q of['llL','llR'])cloth.add(ell([J[q][0],J[q][1]-.004,J[q][2]+.062],[.032,.036,.012],8),q==='llL'?PK:'#58b0a6',B[q]);for(const s of[-1,1]){fold(s*.9,.12,.02,TF,FD,body,0,.004)}
    {const p1=onS(.12,.335,.020),p2=onS(-.10,.335,.020);cloth.add(cap(p1,[p1[0],p1[1]+.060,p1[2]],.0055,.0045,6),'#d05a4a',body);cloth.add(ell([p1[0],p1[1]+.066,p1[2]],[.005,.008,.005],5),'#f4e2b8',body);cloth.add(cap(p2,[p2[0],p2[1]+.050,p2[2]],.0045,.0045,6),'#9aa2ae',body);cloth.add(ell([p2[0],p2[1]+.058,p2[2]],[.012/TW,.010,.005/TW],6),'#9aa2ae',body);
     strap([onS(-.34,.335,.017),onS(0,.335,.019),onS(.34,.335,.017)],.003,sd(OV,.30),body);for(const s of[-1,1]){cloth.add(ell(onS(s*.36,.565,.006),[.030/TW,.018,.014/TW],8),sd(SHI,-.14),B.chest);pocket(s*1.25,-.03,.36,.075,OV2,B.hip,.013)}
     ringY(.072,.110,.010,OV2,B.hip,1.4);cloth.add(ell(onS(0,.072,.016),[.016/TW,.018,.007/TW],8),GO,B.hip);const h=onS(-1.0,.05,.022);cloth.add(cap(h,[h[0],h[1]-.11,h[2]],.007,.007,6),'#8a6240',B.hip);cloth.add(cap([h[0],h[1]-.115,h[2]-.022/TW],[h[0],h[1]-.115,h[2]+.022/TW],.016,.016,8),'#9aa2ae',B.hip)}
    pelvis(OV);arms({up:SHI,cuff:sd(SHI,-.18),band:OV2,hand:GL});legs({thigh:OV,tr:.080,cuffc:OV2,shoe:BT,strap:sd(BT,-.3)});
    {const zb=zc(.3)-(.070+.095)/TW;cloth.add(ell([0,.30,zb],[.150/TW,.26,.115/TW],16),fab(PK,30,[0,.6]),B.chest);cloth.add(ell([0,.36,zb-.07/TW],[.105/TW,.13,.070/TW],12),sd(PK,-.14),B.chest);cloth.add(cap([-.15/TW,.535,zb-.01/TW],[.15/TW,.535,zb-.01/TW],.058,.058,12),'#58b0a6',B.chest);for(const s of[-1,1])cloth.add(cap([s*.10/TW,.47,zb-.01/TW],[s*.10/TW,.60,zb-.01/TW],.008,.008,6),OV2,B.chest);
     /* 背包蓋子、兩條扣帶和金扣、睡袋兩頭的捲紋和綁帶 */
     cloth.add(ell([0,.40,zb-.085/TW],[.128/TW,.115,.045/TW],12),sd(PK,.12),B.chest);for(const s of[-1,1]){cloth.add(cap([s*.060/TW,.19,zb-.122/TW],[s*.060/TW,.44,zb-.126/TW],.011,.011,6),OV2,B.chest);cloth.add(ell([s*.060/TW,.27,zb-.130/TW],[.016/TW,.018,.008/TW],8),GO,B.chest);cloth.add(ell([s*.208/TW,.535,zb-.01/TW],[.006/TW,.046,.046],10),'#3f8a84',B.chest);cloth.add(ell([s*.212/TW,.535,zb-.01/TW],[.005/TW,.022,.022],8),'#9fd8cf',B.chest);cloth.add(cap([s*.075/TW,.535,zb-.01/TW],[s*.090/TW,.535,zb-.01/TW],.0605,.0605,12),OV2,B.chest)}
     for(const s of[-1,1])cloth.add(ell([s*.155/TW,.16,zb+.01/TW],[.040/TW,.075,.060/TW],10),sd(PK,-.2),B.chest);{const w0=[.175/TW,.20,zb+.01/TW],w1=[.215/TW,.62,zb-.01/TW];cloth.add(cap(w0,w1,.012,.012,8),'#9aa2ae',B.chest);cloth.add(ell(w1,[.034/TW,.030,.014/TW],8),'#9aa2ae',B.chest)}cloth.add(ell([0,.36,zb-.14/TW],[.020/TW,.024,.010/TW],8),GO,B.chest)}}
  else{/* 紫色及膝長袍、寬袖、米白短披肩、長圍巾、灰軟靴 */const RB='#6f5ea6',RB2='#4f417e',CP='#f6ecd6',BT='#8c8a98',FD=sd(RB,-.42),RW=(a,y)=>prof(y)+.060*ss(.08,-.26,y)*(1+.05*Math.cos(a*6));
    lathe(-.26,.60,0,FULL,0,fab(RB,50,[-.3,.5]),body,36,30,1,(a,y)=>.060*ss(.08,-.26,y)*(1+.05*Math.cos(a*6)));lathe(-.275,-.245,0,FULL,.004,GO,B.hip,36,3,1,(a,y)=>.060*(1+.05*Math.cos(a*6)));lathe(-.228,-.219,0,FULL,.003,GO,B.hip,36,2,1,(a,y)=>.060*.88*(1+.05*Math.cos(a*6)));
    /* 長袍的摺：從腰帶往下，落在下襬波浪凹下去的地方；腰帶上方兩側各一道斜摺 */
    for(let k=0;k<6;k++){const a=(2*k+1)*Math.PI/6;fold(a,.06,-.21-.02*(k%2),RW,FD,B.hip,0,.0085)}for(const a of[.55,-.55,Math.PI-.5,Math.PI+.5])fold(a,.03,-.14,RW,FD,B.hip,0,.006);
    for(const s of[-1,1])fold(s*1.15,.30,.13,RW,FD,body,-s*.35,.006);
    cloth.add(grid(4,30,(u,v)=>{const a=.09*(u-.5)*2,y=lerp(-.25,.5,v),w=RW(a,y)+.004;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),RB2,body);for(const s of[-1,1])cloth.add(grid(2,30,(u,v)=>{const a=s*(.105+.012*u),y=lerp(-.25,.5,v),w=RW(a,y)+.0055;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]}),GO,body);
    ringY(.09,.106,.012,RB2,B.spine,1.5);cloth.add(ell([0,.09,zc(.09)+.108*.82/TW],[.020/TW,.024/TS,.009/TW],8),GO,B.spine);
    {const P=[];for(let i=0;i<7;i++){const t=i/6;P.push([(.075+.010*t)/TW,.085-.15*t,zc(0)+(.085+.014*ss(0,1,t))/TW])}cloth.add(loft(P,t=>[.006/TW,.006/TW],()=>[0,0,1],6),GO,B.hip);cloth.add(ell([.085/TW,-.075,zc(0)+.099/TW],[.014/TW,.020,.014/TW],8),'#58b0a6',B.hip)}
    if(!a.nc){const y0=a=>.345-.050*Math.pow(Math.abs(Math.cos(a)),1.5)+.012*Math.cos(a*10),cw=(a,t)=>prof(Math.max(lerp(y0(a),.585,t),.34))+.026+.046*(1-t)*(1+.10*Math.cos(a*10)*(1-t)),cg=(v0,v1,off,col,nv)=>cloth.add(grid(60,nv,(u,v)=>{const a=u*FULL,t=lerp(v0,v1,v),y=lerp(y0(a),.585,t),w=cw(a,t)+off;return[Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW]},1),col,body);cg(0,1,.012,fab(CP,44,[.3,.6]),14);cg(-.05,.05,.016,'#c9b78e',3);cg(.10,.13,.0135,'#c9b78e',2);
      for(let k=0;k<10;k++){const a=(2*k+1)*Math.PI/10,P=[];for(let i=0;i<8;i++){const t=.06+.62*i/7,y=lerp(y0(a),.585,t),w=cw(a,t)+.014;P.push([Math.sin(a)*w/TW,y,zc(y)+Math.cos(a)*w*.82/TW])}cloth.add(loft(P,t=>[(.005*Math.pow(Math.sin(Math.PI*t),.7)+.0004)/TW,.002/TW],()=>[Math.sin(a),.4,Math.cos(a)],6),sd(CP,-.22),body)}
      cloth.add(ell([0,.505,zc(.5)+(prof(.5)+.050)*.82/TW],[.022/TW,.026,.012/TW],10),GO,body);cloth.add(ell([0,.505,zc(.5)+(prof(.5)+.058)*.82/TW],[.011/TW,.014,.008/TW],8),'#7a5fc0',body)}
    scarf('#58b0a6','#3f8a84',.34);pelvis(RB2);
    {const f=(a,y)=>.060*ss(.08,-.26,y)*(1+.05*Math.cos(a*6));zig(-.190,.012,12,.14,FULL-.14,.006,GO,B.hip,f);dots(-.155,12,.2,FULL-.2,.006,'#58b0a6',B.hip,f,.0055);
     pocket(-1.15,.015,.34,.085,'#8a6240',B.hip,.012,f);bow([.045/TW,.088,zc(.09)+.120*.82/TW],.017,RB2,B.spine);
     for(const s of[-1,1])strap([onS(s*.30,.50,.052),onS(s*.15,.455,.056),onS(0,.44,.058)],.0035,GO,body)}
    arms({up:a.nc?RB:CP,fore:RB,wide:1,trim:GO});legs({thigh:RB2,tr:.056,boot:BT,cuffc:sd(BT,.25),shoe:BT,strap:sd(BT,-.3)})}
  };KT.base=(n,M,skip)=>{const D0=DYE;DYE=Object.assign({},M,D0);SKIP=skip||null;dress(n);DYE=D0;SKIP=null};if(!FU)dress(of);
  if(a.wp){/* 靜態圖用的手上武器（正式的手持物由動作那邊做）：桿子順著手指方向就是直立握著 */const ha=J.haL,w=V.nz(V.sub(J.eL,ha)),td=V.nz(V.sub(J.thL,ha)),nn=V.nz(V.cr(w,td)),lat=V.nz(V.cr(nn,w)),o=V.add(ha,w,.03),rod=(t0,t1,r,col,ax=w)=>cloth.add(cap(V.add(o,ax,t0),V.add(o,ax,t1),r,r,8),col,B.haL);
    if(a.wp==='staff'){rod(-.62,.34,.012,'#8a6240');cloth.add(ell(V.add(o,w,-.66),[.045,.045,.045],10),'#9fd8e8',B.haL);cloth.add(ell(V.add(o,w,-.62),[.030,.016,.030],8),GO,B.haL)}
    else if(a.wp==='bow'){const P=[];for(let i=0;i<13;i++){const t=i/12*2-1;P.push(V.add(V.add(o,w,t*.42),lat,.16*(1-t*t)))}cloth.add(loft(P,t=>[.012,.010],()=>nn,8),'#8a6240',B.haL);rod(-.42,.42,.003,'#f4f0e4')}
    else if(a.wp==='dagger'){for(const hb of[B.haL,B.haR]){const h2=hb===B.haL?ha:J.haR,w2=hb===B.haL?w:V.nz(V.sub(J.eR,h2)),l2=hb===B.haL?lat:V.nz(V.cr(V.nz(V.cr(w2,V.nz(V.sub(J.thR,h2)))),w2)),o2=V.add(h2,w2,.03);cloth.add(loft([V.add(o2,l2,.03),V.add(o2,l2,.17),V.add(V.add(o2,l2,.28),w2,.03)],t=>[.022*(1-.8*t),.004],()=>nn,6),'#c8d0dc',hb);cloth.add(cap(V.add(o2,l2,-.04),V.add(o2,l2,.03),.010,.010,6),'#3c3a48',hb)}}
    else if(a.wp==='bell'){rod(-.03,.06,.010,'#8a6240');cloth.add(ell(V.add(o,w,.115),[.055,.058,.055],12),GO,B.haL);cloth.add(ell(V.add(o,w,.165),[.064,.013,.064],10),sd(GO,-.15),B.haL)}
    else if(a.wp==='wrench'){rod(-.36,.10,.016,'#8a6240');cloth.add(cap(V.add(V.add(o,w,-.38),lat,-.10),V.add(V.add(o,w,-.38),lat,.10),.052,.052,10),'#9aa2ae',B.haL)}}
  if(GR){DYE=null;if(FU)KT.lite=1;GR.wear(KT)}DYE=null;
  const soft=of===4&&cv===4;
  if(FU){const cl={ink:[2,0,0,0],shade:[.66,.54,.58],olc:[.30,.17,.14],thr:.46,recv:0},P=FU.parts;M={y0:FU.y0,parts:P};if(cloth.f.length)P.push(Object.assign({g:cloth.mesh()},cl));if(gear.p.length)P.push(Object.assign({g:gear.mesh()},cl,{spec:.90}))}
  else M={y0:cloth.y0,parts:[
    {g:skin.mesh(),ink:[4,0,0,0],shade:[.90,.72,.66],olc:[.42,.22,.16],thr:.40,recv:0,noline:soft},
    {g:cloth.mesh(),ink:[2,0,0,0],shade:[.66,.54,.58],olc:[.30,.17,.14],thr:.46,noline:soft,recv:0},
    ...(gear.p.length?[{g:gear.mesh(),shade:[.60,.46,.40],olc:[.30,.17,.14],thr:.46,spec:.90,recv:0,noline:soft}]:[]),
    {g:hair.mesh(),ink:[1,...C],shade:[.66,.52,.56],olc:[.30,.16,.14],thr:.48,spec:hs===5?2:.955,recv:0,noline:soft}]};
  if(cloak.f.length)M.parts.push({g:cloak.mesh({sway:VAR[of].tail?'a':'c'}),ink:[2,0,0,0],shade:[.66,.54,.58],olc:[.30,.17,.14],thr:.46,recv:0,cloak:1});
  if(glow.f.length)M.parts.push({g:glow.mesh(),flat:1,noline:1,nocast:1});
  if(flow.f.length)M.parts.splice(2,0,{g:flow.mesh({sway:'s'}),ink:[2,0,0,0],shade:[.66,.54,.58],olc:[.30,.17,.14],thr:.46,noline:soft,recv:0});if(pony.f.length)M.parts.splice(3,0,{g:pony.mesh({sway:'h'}),ink:[3,...C],shade:[.66,.52,.56],olc:[.30,.16,.14],thr:.48,noline:soft,recv:0});
  M.base=M.parts;M.FC=new Map();{const v=new Map();M.look=(T,X)=>{const k=faceKey(X);let r=v.get(k);if(!r){const f=faceOf(T,X);M.FC.set(k,f);v.set(k,r={y0:M.y0,parts:[...M.base,f]})}return r}}
  CACHE.set(key,M);if(CACHE.size>24){const k=CACHE.keys().next().value,o=CACHE.get(k);CACHE.delete(k);dropM(o)}return M.look(T,X)}
/* 骨架的比例（給 A.body.skel 用），每個版本一份 */
const SHC={},shape=cv=>{const c=VAR[cv]||VAR[1];return SHC[cv]||(SHC[cv]=Object.assign({},A.shape({gd:0}),{id:'chibi'+cv,ch:1,cb:2,k:1,hd:c.hd,hw:1/HEADW,nk:1,nl:c.nl===undefined?-.06:c.nl,ts:c.ts,tw:c.tw,ll:c.ll,al:c.al,hn:1.15,arm:1,fa:1,leg:1,cf:1,ft:1,fx:.62,gs:c.ll,out:0,fwd:0,on:0}))};
const HAND=new Map();A.reset.push(()=>HAND.clear());
/* 手上的武器：裝備有自己的造型就用裝備的（29zy9k），沒有就用原本的手持物 */
function weapon(a){const w=a.gx&&a.gx.w&&A.chibi.arm,own=!w&&a.hd===90&&VAR[a.cv]&&VAR[a.cv].full,k=w?a.hd+'|'+a.gx.wk:own?'own'+a.hd:a.hd;let h=HAND.get(k);if(!h){h=own?fullArm('w_sword',30):w&&A.chibi.arm(a.hd,a.gx.w)||A.acc.hand(a.hd).map(q=>A.mesh(q.m,q.o));HAND.set(k,h);if(HAND.size>16)for(const o of HAND.keys())if(typeof o==='string'&&o!==k){HAND.get(o).forEach(q=>A.free(q.g||q));HAND.delete(o);break}}return h}
function person(a,pose,ph,T){const B=A.body,P=Object.assign({},B.poseOf(pose,ph,a.hd)),X={blink:P.e===21||P.blink,open:P.m===1||P.m===15,ex:a.ex||P.ex||''},M=build(Object.assign({},a,{gr:a.hd&&!(P.sh>.5)?(P.two>.45?'LR':'L'):(VAR[a.cv]&&VAR[a.cv].gr)||''}),T,X),parts=M.parts.slice();
  if(a.hd){if(!(P.sh>.5))P.grip={L:Object.assign({hd:1,at:[.040,.034]},A.grip.hdSpec(a.hd))};weapon(a).forEach(q=>parts.push(q.g?q:{g:q}))}
  const S_=shape(pick(a).bd),S=B.skel('m',S_,P,-M.y0);/* 翻滾、倒地時披風收短，才不會插進地面 */if(a.gx){const u=V.nz(V.sub(S.pt('chest',[0,.6,0]),S.pt('chest',[0,.3,0])))[1],k=Math.max(1-ss(.45,.85,u),1-ss(.42,.62,S.pt('chest',[0,.5,0])[1]));if(k>.02)for(let i=0;i<parts.length;i++)if(parts[i].cloak)parts[i]=Object.assign({},parts[i],{clip:-.42+.72*k})}S.U=A.shapeU(S_);return{parts,sk:S,P,U1:0}}
A.chibi={fullArm,at:(b,w,l,m,x,y,z)=>V.add(V.add(V.add(b,w,x),l,y),m,z),person,shape,build,weapon,VAR,EX:['normal','blink','smile','angry','sad','surprised','hurt','cast']};
})();
