/* 荷官連續動作圖集：用合輯的立體人偶（AV3）擺姿勢、一格一格算好。用法見 README.md
   node bake.js sheet out.jpg 片段…    看動作    ｜    node bake.js pack 0|1 輸出資料夾 */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const RT=path.join(__dirname,'../../'),A=RT+'app/',HERE=__dirname+'/',[,,mode,a1,a2,...rest]=process.argv;
/* 髮色、瞳色、膚色直接寫色碼；編號對照 29-core 的 PRE */
const WHO=[
 {a:{gd:1,fs:12,ey:31,br:22,ns:17,mo:26,lp:0,hf:25,hb:22,hc:0,ec:0,sk:0,bc:-1,hs:0,mk:0,bl:1,fh:0,ea:0,tp:0,tc1:0,tc2:0,pt:0,bt:0,bc1:0,bp:0,sh:0,sc1:0},
  T:{sk:'#fcd8bc',hc:'#4a2c22',bcol:'#3a221c',fcol:'#4a2c22',eyec:'#7a4a20'},
  C:{id:'a',shirt:'#fbf7ef',placket:'#ece4d6',cuff:'#ffffff',vest:'#7a1c30',vest2:'#55101f',bow:'#241a22'}},
 {a:{gd:0,fs:11,ey:28,br:19,ns:16,mo:24,lp:0,hf:16,hb:20,hc:0,ec:0,sk:1,bc:-1,hs:0,mk:0,bl:0,fh:0,ea:0,tp:0,tc1:0,tc2:0,pt:0,bt:0,bc1:0,bp:0,sh:0,sc1:0},
  T:{sk:'#f2c8a4',hc:'#23232e',bcol:'#1c1a22',fcol:'#23232e',eyec:'#3c5678'},
  C:{id:'b',shirt:'#e9eef6',placket:'#d3dcea',cuff:'#f6f9ff',vest:'#23483f',vest2:'#16302a',stripe:'#3b6a5e',bow:'#c8963c'}}];
const W=330,H=380;
/* ---------- 姿勢：只寫手腕要到哪裡（公尺；x 畫面右為正、y 離桌面高、z 往鏡頭），手肘自己算 ---------- */
const HOLD={R:[-.10,.075,.30],L:[.12,.075,.25],c:[.5,.7]};/* R＝畫面左邊的手（荷官右手，負責發牌），L＝拿牌的手 */
const K=o=>Object.assign({},HOLD,o);
const SEQ={
 idle:[[0,K({})],[1,K({br:1})],[2,K({})]],
 dealL:[[0,K({})],[.3,K({R:[.03,.10,.32],tw:3})],[.62,K({R:[-.33,.11,.40],tw:-7,c:[.1,.7]})],[1,K({})]],
 dealC:[[0,K({})],[.3,K({R:[.03,.10,.32],tw:3})],[.62,K({R:[-.05,.10,.47],tw:0,c:[.1,.7]})],[1,K({})]],
 dealR:[[0,K({})],[.3,K({R:[.02,.10,.32],tw:4})],[.62,K({R:[.16,.13,.43],tw:8,c:[.1,.7]})],[1,K({})]],
 flip:[[0,K({})],[.22,K({R:[.02,.09,.34],tw:2})],[.5,K({R:[-.16,.06,.44],tw:-4,c:[.15,.7]})],[.8,K({R:[.14,.06,.45],tw:5,c:[.1,.7]})],[1,K({})]],
 gather:[[0,K({})],[.38,K({R:[-.33,.06,.42],L:[.33,.06,.42],c:[.25,.25],ln:5})],[.78,K({R:[-.085,.055,.34],L:[.085,.055,.34],c:[.35,.35],ln:2})],[1,K({})]],
 pushL:[[0,K({})],[.25,K({R:[-.06,.06,.32],L:[.07,.06,.32],c:[.2,.2]})],[.62,K({R:[-.30,.06,.44],L:[-.13,.06,.45],c:[.15,.15],tw:-9,ln:6})],[1,K({})]],
 pushC:[[0,K({})],[.25,K({R:[-.09,.06,.30],L:[.09,.06,.30],c:[.2,.2]})],[.62,K({R:[-.09,.06,.48],L:[.09,.06,.48],c:[.15,.15],ln:7})],[1,K({})]],
 pushR:[[0,K({})],[.25,K({R:[-.07,.06,.32],L:[.06,.06,.32],c:[.2,.2]})],[.62,K({R:[.13,.06,.45],L:[.30,.06,.44],c:[.15,.15],tw:9,ln:6})],[1,K({})]]};
/* 每段幾格；第一格都等於待命姿勢，所以段與段之間接得起來 */
const N={idle:8,dealL:6,dealC:6,dealR:6,flip:8,gather:8,pushL:7,pushC:7,pushR:7};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/GL Driver|Feedback/.test(m.text())||console.log(m.text()));
await p.setContent('<body></body>');
let s=fs.readFileSync(A+'28z-avatar-acts.js','utf8')+fs.readFileSync(A+'28za9-costume-dyes.js','utf8');for(const f of fs.readdirSync(A).filter(f=>/^29zy\d/.test(f)).sort())s+=fs.readFileSync(A+f,'utf8')+'\n';
/* 桌緣以下、桌緣以後的身體不畫：只留伸到桌面上的手 */
s=s.replace('if(R0.y<clip)discard;','if(R0.y<clip)discard;if(P.y<CUT.x&&P.z<CUT.y)discard;').replace('uniform vec4 pt;uniform vec3 pc;','uniform vec4 pt;uniform vec3 pc;uniform vec2 CUT;').replace("gl.uniform3fv(u.vd,vd);","gl.uniform3fv(u.vd,vd);gl.uniform2f(u.CUT,...(cam.cut||[-9,-9]));")
 .replace('A.body={garment','A.rest=rest;A.body={garment');
await p.addScriptTag({content:s});await p.evaluate(l=>{window.__L=l},rest[0]||'[]');
const src=fs.readFileSync(HERE+'uniform.js','utf8');
const jobs=mode!=='pack'?mode==='try'?[]:rest.length?rest:['idle']:Object.keys(SEQ),who=mode!=='pack'?[+a2||0]:[+a1];
const out=await p.evaluate(async({WHO,who,jobs,SEQ,N,W,H,src,mode,cos})=>{const A=window.AV3_,{V,M}=A;if(!AV3.ok())throw Error('no gl');await new Promise(r=>setTimeout(r,300));
 const w=WHO[who[0]],g=w.a.gd?'f':'m';A.costume.CS[9001]=null;A.costume.add(9001,src,{CO:w.C});window.COS_B=window.COS_B||(x=>x);
 const a=Object.assign({},w.a,{cs:9001,hd:0}),T=Object.assign({hsp:'',h2:'#ff7aa8',lip:'#c8606a',CLO:Array(40).fill('#333344')},w.T);
 const lp=(x,y,t)=>x+(y-x)*t,mix=(p,q,t)=>{const o={};for(const k of['R','L'])o[k]=p[k].map((v,i)=>lp(v,q[k][i],t));o.c=p.c.map((v,i)=>lp(v,q.c[i],t));for(const k of['tw','ln','br'])o[k]=lp(p[k]||0,q[k]||0,t);return o};
 const at=(S,t)=>{let i=0;while(i<S.length-2&&t>S[i+1][0])i++;let u=Math.max(0,Math.min(1,(t-S[i][0])/(S[i+1][0]-S[i][0])));u=u*u*(3-2*u);return mix(S[i][1],S[i+1][1],u)};
 const DG=180/Math.PI;let deck=null,Ty=null,base=null;
 const render=(q,o={})=>{/* 先擺直立的身體找肩膀，再解手肘 */
  const P={L:[3,0,0],R:[3,0,0],dy:0,ln:0,tl:(q.tw||0)*.55,br:q.br||0,kn:[-1,.15,.1],m:o.m||0,e:o.e||0,b:0,l:[7,2],r:[7,2]};
  const c0=A.camOf(a,T,{w:W,h:H,pose:P,view:'bust'}),J=A.joints(g);if(Ty===null)Ty=c0.S.pt('chest',J.chest)[1]-(g==='f'?.10:.12);
  const sol=(s,side,tg)=>{const sh=c0.S.pt('ub'+side,J['ua'+side]),R=A.rest(g).J,a1=V.len(V.sub(J['la'+side],J['ua'+side])),a2=V.len(V.sub(J['ha'+side],J['la'+side]));const sg=[tg[0],Ty+tg[1],tg[2]-.04];let d=V.sub(sg,sh),l=V.len(d);const mx=(a1+a2)*.985;if(l>mx){d=V.mul(d,mx/l);l=mx}const e=V.nz(d),x=(a1*a1-a2*a2+l*l)/(2*l),y=Math.sqrt(Math.max(0,a1*a1-x*x)),pole=[s*.55,-.75,-.25],n=V.nz(V.add(pole,e,-V.dot(pole,e))),El=V.add(V.add(sh,e,x),n,y),u=V.nz(V.sub(El,sh)),f=V.nz(V.sub(V.add(sh,d),El));
   const ang=v=>Math.atan2(s*v[0],-v[1])*DG,hh=v=>Math.hypot(v[0],v[1])||1e-3;let r=ang(f)-ang(u);while(r>180)r-=360;while(r<-180)r+=360;return[ang(u),r,0,u[2]/hh(u),f[2]/hh(f),q.c[s<0?0:1],1,1,0,0]};
  P.l=sol(-1,'R',q.R);P.r=sol(1,'L',q.L);
  const Q=A.camOf(a,T,{w:W,h:H,pose:P,view:'bust'});/* 前傾：整個上半身繞著腰轉 */
  const sk=Q.S,hh=.464,c=[0,Ty+.345,.12],cam={pitch:16,c,hh,w:W,h:H,ss:3,lw:1.5,sr:.62,sc:[0,Ty+.2,.1],shape:sk.U,ang:0,cut:[Ty+.0,.17]};
  /* 牌堆固定放在桌上，左手搭著 */
  for(let i=0;i<12;i++)sk.B[38*12+i]=[1,0,0,0,0,1,0,0,0,0,1,0][i];
  if(!deck){const Z=A.acc.shapes,k=new A.costume.Kit(),q=(w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]];for(let i=0;i<6;i++)k.c.add(Z.mv(Z.ext(q(.046,.064),.0036),Z.mm(Z.ry(-16+i*.8),Z.rx(-90)),[.150,Ty+.002+i*.0042,.27]),i%2?'#fbf6ea':'#d8cfbe');k.c.add(Z.mv(Z.ext(q(.042,.060),.002),Z.mm(Z.ry(-12),Z.rx(-90)),[.150,Ty+.0275,.27]),'#a8303c');deck=k.out(38,{}).map(q=>({g:A.mesh(q.m,q.o)}))}
  const k=A.draw(Q.Q.parts.concat(deck),sk.B,cam);
  /* 手在桌面上的影子：把桌緣前面的東西往下壓到桌面 */
  const B2=new Float32Array(sk.B);for(let b=0;b<40;b++)for(let i=0;i<4;i++){const y=sk.B[b*12+4+i];B2[b*12+i]+=.25*(y-(i===3?Ty:0));B2[b*12+8+i]+=.10*(y-(i===3?Ty:0));B2[b*12+4+i]=i===3?Ty:0}
  const sh=A.draw(Q.Q.parts.filter(x=>!(x.g.o&&x.g.o.blend)),B2,Object.assign({},cam,{white:1,lw:0,cut:[Ty+.01,.17],ss:1}));
  const o2=document.createElement('canvas');o2.width=W;o2.height=H;const x=o2.getContext('2d');const t=document.createElement('canvas');t.width=W;t.height=H;const y=t.getContext('2d');y.drawImage(sh,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#04100c';y.fillRect(0,0,W,H);x.globalAlpha=.5;x.filter='blur(5px)';x.drawImage(t,0,0);x.filter='none';x.globalAlpha=1;x.drawImage(k,0,0);return o2};
 const fr=[];if(mode==='try'){const L=JSON.parse(window.__L);for(const o of L){Object.assign(a,o);fr.push([JSON.stringify(o),render(SEQ.idle[0][1],o.p||{})])/* p:{e,m}＝眼睛、嘴型 */}jobs=[]}for(const j of jobs){const S=SEQ[j],n=N[j],end=S[S.length-1][0];for(let i=0;i<n;i++)fr.push([j,render(at(S,end*i/n))])}
 if(mode==='pack'||jobs.includes('idle')){fr.push(['blink',render(SEQ.idle[0][1],{e:5})]);fr.push(['talk',render(SEQ.idle[0][1],{m:1})])}
 const cols=8,cv=document.createElement('canvas');cv.width=W*cols;cv.height=H*Math.ceil(fr.length/cols);const c=cv.getContext('2d');if(mode!=='pack'){c.fillStyle='#1d6b4c';c.fillRect(0,0,9999,9999)}
 const ix={};fr.forEach(([j,im],i)=>{c.drawImage(im,i%cols*W,(i/cols|0)*H);if(mode!=='pack'){c.fillStyle='#fff';c.font='20px sans-serif';c.fillText(j+' '+i,i%cols*W+8,(i/cols|0)*H+22)}(ix[j]=ix[j]||[i,0])[1]++});
 return{d:cv.toDataURL(mode!=='pack'?'image/jpeg':'image/webp',mode!=='pack'?.85:.86),ix,n:fr.length}},{WHO,who,jobs,SEQ,N,W,H,src,mode});
const f=mode!=='pack'?a1:a2+'/dealer-'+a1+'.webp';fs.writeFileSync(f,Buffer.from(out.d.split(',')[1],'base64'));console.log(f,fs.statSync(f).size,JSON.stringify(out.ix));await b.close()})()
