/* ===== 動漫立體人偶（五之一）：握持。手上有東西時，每根手指各自彎到剛好包住它，大拇指從另一邊扣住 =====
   拿法：r 握桿（扇柄、劍、手杖）、k 握桿但保持原本的方向（橫桿、掛著東西的桿子）、h 勾提把（籃子、包包、提燈）、
         c 托在掌心（碗、盤子）、C 浮在掌心上、p 夾著薄片（紙、板夾、書）、f 只握拳（東西不動）
   華服寫法：在物件裡寫 grip:{R:'r',L:'h'}（R＝人物的右手＝畫面左邊，道具掛在 BI.haR）；抓不準時給陣列 ['r',{p:[離手腕的距離],a:[桿子方向],r:粗細}] */
(()=>{
const A=window.AV3_,{V,M,ss}=A,nz=V.nz,cr=V.cr,D=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),GB={L:38,R:39};
/* 每根手指的關節（公尺，男生的手；[往指尖, 往掌心]）：指根、第一節、第二節、指尖；h 是手指一半的厚度、kn 是左右位置 */
const FG=[{kn:22,h:8,j:[[104,10],[133,24],[150,37],[166,55]]},{kn:-3,h:8.5,j:[[106,9],[138,24],[157,42],[171,61]]},{kn:-25,h:8,j:[[100,8],[127,23],[142,42],[152,60]]},{kn:-43,h:7,j:[[88,9],[106,24],[112,40],[117,53]]}];
const PALM=23,TH=[40,25,4],TIP=[119,43,50],SPLIT=[8,-14.5,-34.5];
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
/* 桿子中心在手掌上的位置（毫米） */
const rodAt=r=>[90+.3*r,PALM+r];
/* 一根手指三節各要轉到幾度，才會貼著半徑 r 的圓 */
function curl(f,r){const mc=f.j[0],C=[mc[0]-9+.3*r,PALM+r],R=r+f.h,out=[];let J=mc,prev=-9;for(let i=0;i<3;i++){const d=[C[0]-J[0],C[1]-J[1]],l=Math.hypot(...d);let a=Math.atan2(d[1],d[0]);if(i&&a<prev-.6)a+=Math.PI*2;a-=l>R?Math.asin(R/l):Math.PI/2;a=i?cl(a,prev,prev+[0,108,74][i]*D):cl(a,4*D,92*D);out.push(a);const L=Math.hypot(f.j[i+1][0]-f.j[i][0],f.j[i+1][1]-f.j[i][1]);J=[J[0]+L*Math.cos(a),J[1]+L*Math.sin(a)];prev=a}return out}
const FLAT={p:[[10,17,24],[9,15,22],[11,18,26],[15,24,32]],c:[[16,34,50],[14,32,48],[17,36,52],[22,42,58]],C:[[14,24,34],[10,20,28],[12,22,32],[18,30,40]]};
/* 每種握法：四指角度和大拇指尖要到哪裡 */
function shapeOf(k,r){const a=FG.map((f,i)=>FLAT[k]?FLAT[k][i].map(v=>v*D):curl(f,r));if(k==='c'||k==='C')return{a,th:null};if(k==='p')return{a,th:[112,16,PALM+r*2+13]};
  const[w,p]=rodAt(r);/* 細的桿子大拇指壓在食指外面，粗的扣在另一邊 */const t=ss(14,34,r),q=(88+34*t)*D;return{a,th:[w+Math.cos(q)*(r+12)+8*(1-t),22+4*t,p+Math.sin(q)*(r+9)+15*(1-t)]}}
/* ---------- 把手的皮膚捏成握住的樣子（在休息姿勢上算好，之後整隻手跟著手掌骨頭走） ---------- */
const HV={};
/* 手部頂點：座標換成 [指尖方向, 食指側, 掌心方向]，並分好哪根手指 */
function verts(g,s,R){const k=g+s;if(HV[k])return HV[k];const{BI}=A.body,p=A.arr('sk_p'+g),bi=A.arr('sk_i'),bw=A.arr('sk_w'),f=A.arr('sk_f'),J=R.J['ha'+s],q=R[s],pl=V.mul(cr(q.w,q.kn),q.k),sc=V.dot(V.sub(R.J['f1'+s],J),q.w)/.099,ids=new Set([BI['ha'+s],BI['f1'+s],BI['f2'+s],BI['th'+s]]),L=[],at=new Map();
  for(let i=0;i<p.length/3;i++){let on=0,th=0,fw=0;for(let c=0;c<3;c++){const w=bw[i*3+c],b=bi[i*3+c];if(w&&ids.has(b))on+=w;if(b===BI['th'+s])th+=w;if(b===BI['f1'+s]||b===BI['f2'+s])fw+=w}if(on<250)continue;const d=V.sub([p[i*3],p[i*3+1],p[i*3+2]],J),e=[V.dot(d,q.w),V.dot(d,q.kn),V.dot(d,pl)].map(v=>v*1000/sc);at.set(i,L.length);L.push({i,e,th:th/255,fw:fw/255,fi:-1})}
  /* 指縫以上：相連的一塊就是一根手指 */
  const pa=L.map((_,i)=>i),fd=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i},up=v=>v.fw>.5&&v.e[0]>(v.e[1]<-34.5?108:123);for(let i=0;i<f.length;i+=4){let a=-1;for(let c=0;c<4;c++){const j=at.get(f[i+c]);if(j===undefined||!up(L[j]))continue;if(a<0)a=j;else pa[fd(j)]=fd(a)}}
  const mean={};L.forEach((v,j)=>{if(up(v)){const r=fd(j),m=mean[r]||(mean[r]=[0,0]);m[0]+=v.e[1];m[1]++}});L.forEach((v,j)=>{if(up(v)){const m=mean[fd(j)],x=m[0]/m[1];if(m[1]>12){v.fi=0;FG.forEach((q_,i)=>{if(Math.abs(q_.kn-x)<Math.abs(FG[v.fi].kn-x))v.fi=i})}}});
  return HV[k]={L,sc,J,w:q.w,kn:q.kn,pl}}
const turn=(e,j,a)=>{const c=Math.cos(a),s=Math.sin(a),x=e[0]-j[0],y=e[2]-j[1];return[j[0]+c*x-s*y,e[1],j[1]+s*x+c*y]};
function bend(e,F,a){let q=e;for(let i=2;i>=0;i--){const J=F.j,r1=ang(J[i],J[i+1]),r0=i?ang(J[i-1],J[i]):0,da=(a[i]-(i?a[i-1]:0))-(r1-r0),m=i?(r0+r1)/2:r1*.5,b=[11,7,6][i],t=(e[0]-J[i][0])*Math.cos(m)+(e[2]-J[i][1])*Math.sin(m);q=turn(q,J[i],da*ss(-b,b,t))}return q}
const near=(x,b)=>cl((x-b)/9+.5,0,1);
function form(e,v,S){let q=e;if(v.fw>.01&&v.th<.6){let u;if(v.fi>=0)u=bend(e,FG[v.fi],S.a[v.fi]);else{/* 指縫附近：左右兩根手指慢慢混 */const k=e[1],w=[near(k,SPLIT[0]),0,0,0];w[1]=near(k,SPLIT[1])-w[0];w[2]=near(k,SPLIT[2])-w[1]-w[0];w[3]=1-w[0]-w[1]-w[2];u=[0,0,0];w.forEach((x,i)=>{if(x>.001)u=V.add(u,bend(e,FG[i],S.a[i]),x)})}q=V.mix(e,u,Math.min(1,v.fw*1.4))}
  if(v.th>.01&&S.th){const a=V.sub(TIP,TH),b=V.sub(S.th,TH),ax=cr(a,b),l=V.len(ax);if(l>1e-6)q=V.add(TH,M.mv(M.rot(ax,Math.atan2(l,V.dot(a,b))*ss(.05,.95,v.th)),V.sub(q,TH)))}return q}
/* 把 P（皮膚頂點）和骨頭編號改好 */
function skin(g,s,sp,R,P,bi){const h=verts(g,s,R),S=shapeOf(sp.k,sp.rq),{BI}=A.body,ha=BI['ha'+s],mv=new Set([BI['f1'+s],BI['f2'+s],BI['th'+s]]);for(const v of h.L){const q=form(v.e,v,S).map(x=>x*h.sc/1000),o=V.add(V.add(V.add(h.J,h.w,q[0]),h.kn,q[1]),h.pl,q[2]);for(let c=0;c<3;c++){P[v.i*3+c]=o[c];if(mv.has(bi[v.i*3+c]))bi[v.i*3+c]=ha}}}
const RQ=[4,7,10,14,19,26,34];
const quant=r=>RQ.reduce((a,b)=>Math.abs(b-r*1000)<Math.abs(a-r*1000)?b:a);
const keyOf=G=>G?['L','R'].map(s=>G[s]?s+(FLAT[G[s].k]?G[s].k:'r')+G[s].rq:'').join(''):'';
/* ---------- 從道具的模型找出要抓哪裡 ---------- */
/* 主成分：回傳 [最長方向, 中間, 最薄方向, 中心, 各方向長度] */
function pca(L){const n=L.length,c=[0,0,0];L.forEach(p=>{for(let i=0;i<3;i++)c[i]+=p[i]/n});let m=[0,0,0,0,0,0,0,0,0];for(const p of L){const d=V.sub(p,c);for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[i*3+j]+=d[i]*d[j]/n}
  const pow=(m,v)=>{for(let i=0;i<60;i++){const u=M.mv(m,v);if(V.len(u)<1e-14)break;v=nz(u)}return v},a=pow(m,nz([.31,.9,.29])),la=V.dot(a,M.mv(m,a)),m2=m.map((v,i)=>v-la*a[i/3|0]*a[i%3]),b=pow(m2,nz(cr(a,[.5,.2,.8]))),n_=nz(cr(a,b)),ext=u=>{let lo=9,hi=-9;for(const p of L){const t=V.dot(V.sub(p,c),u);lo=Math.min(lo,t);hi=Math.max(hi,t)}return[lo,hi]};return{a,b,n:n_,c,ea:ext(a),eb:ext(b),en:ext(n_)}}
/* 華服：把掛在手骨上的道具拆出來改掛握持骨頭；手套、手環留在手上 */
function prep(O,C,g,id){const G=C.grip||GRIP[window.COS_B(id)];if(!G)return null;const{BI}=A.body,J=window.AVD3.H.j[g],out={};
  for(const s of['L','R']){let k=G[s],o={};if(!k)continue;if(typeof k!=='string')[k,o]=k;const ha=J['ha'+s],B=BI['ha'+s],sg=s==='L'?1:-1;if(k==='f'){out[s]={k,rq:4,fix:1};continue}
    const comps=[];for(const q of O){const m=q.m,n=m.p.length/3;if(!m.bi&&q.o.bone!==B)continue;const on=new Uint8Array(n);let any=0;for(let i=0;i<n;i++){if(!m.bi)on[i]=1;else for(let c=0;c<3;c++)if(m.bi[i*3+c]===B&&m.bw[i*3+c]>200)on[i]=1;any|=on[i]}if(!any)continue;
      const pa=new Int32Array(n).map((_,i)=>i),fd=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i},W=new Map();for(let i=0;i<n;i++)if(on[i]){const t=m.p[i*3].toFixed(4)+m.p[i*3+1].toFixed(4)+m.p[i*3+2].toFixed(4),w=W.get(t);if(w===undefined)W.set(t,i);else pa[fd(i)]=fd(w)}for(let i=0;i<m.f.length;i+=3){const a=m.f[i];if(!on[a])continue;pa[fd(m.f[i+1])]=fd(a);pa[fd(m.f[i+2])]=fd(a)}
      const T=new Map();for(let i=0;i<n;i++)if(on[i]){const r=fd(i);if(!T.has(r))T.set(r,[]);T.get(r).push(i)}
      for(const L of T.values()){const P=L.map(i=>[m.p[i*3],m.p[i*3+1],m.p[i*3+2]]),lo=[0,1,2].map(c=>Math.min(...P.map(p=>p[c]))),hi=[0,1,2].map(c=>Math.max(...P.map(p=>p[c]))),mid=V.mix(lo,hi,.5);if(V.len(V.sub(mid,ha))<(o.g||.035)&&Math.max(...V.sub(hi,lo))<.14)continue;comps.push({q,L,P})}}
    if(!comps.length)continue;const all=comps.flatMap(c=>c.P);let sp={k,r:o.r||.008};const S0=V.add(ha,[sg*.026,-.086,.036]);
    if(k==='r'||k==='k'){let best=null;const nr=all.filter(p=>V.len(V.sub(p,S0))<.05);for(const c of comps){if(c.P.length<6)continue;const loc=c.P.filter(p=>V.len(V.sub(p,S0))<.055),q=pca(loc.length>=24?loc:c.P),le=q.ea[1]-q.ea[0],wd=q.eb[1]-q.eb[0],t=cl(V.dot(V.sub(S0,q.c),q.a),q.ea[0],q.ea[1]),pt=V.add(q.c,q.a,t),d=V.len(V.sub(pt,S0)),e=d+(le<wd*1.6?.06:0)+(le<.05?.04:0);if(!best||e<best.e){const ds=c.P.map(p=>{const v=V.sub(p,q.c);return V.len(V.add(v,q.a,-V.dot(v,q.a)))}).filter(v=>v>.002).sort((x,y)=>x-y);best={e,pt,a:q.a,r:ds[ds.length>>1]||.008}}}
      sp.p=o.p?V.add(ha,[o.p[0]*sg,o.p[1],o.p[2]]):best.pt;sp.a=o.a?nz([o.a[0]*sg,o.a[1],o.a[2]]):best.a;sp.r=o.r||cl(best.r,.003,.034);
      /* 東西主要在哪一頭，那一頭就朝大拇指 */const far=[0,0];for(const p of all){const t=V.dot(V.sub(p,sp.p),sp.a);far[t>0?1:0]=Math.max(far[t>0?1:0],Math.abs(t))}if(!o.a&&(Math.min(...far)>.45?sp.a[1]<0:far[0]>far[1]))sp.a=V.mul(sp.a,-1);sp.bot=0;for(const p of all)sp.bot=Math.max(sp.bot,-V.dot(V.sub(p,sp.p),sp.a));if(sp.bot<.45||o.stay)sp.bot=0}

    else if(k==='h'){const c0=all.filter(p=>Math.hypot(p[0]-S0[0],p[2]-S0[2])<.10),y=Math.max(...(c0.length?c0:all).map(p=>p[1])),t=all.filter(p=>p[1]>y-.004&&Math.hypot(p[0]-S0[0],p[2]-S0[2])<.12),n=t.length||1;sp.p=o.p?V.add(ha,[o.p[0]*sg,o.p[1],o.p[2]]):V.add(t.reduce((a,b)=>V.add(a,b,1/n),[0,0,0]),[0,-sp.r,0])}
    else if(k==='c'||k==='C'){const y=Math.min(...all.map(p=>p[1])),q=[0,2].map(i=>(Math.min(...all.map(p=>p[i]))+Math.max(...all.map(p=>p[i])))/2);sp.p=o.p?V.add(ha,[o.p[0]*sg,o.p[1],o.p[2]]):[q[0],y,q[1]]}
    else if(k==='p'){const q=pca(all);let n=o.n?nz([o.n[0]*sg,o.n[1],o.n[2]]):Math.abs(q.n[2])>.2||1?q.n:[0,0,1];if(n[2]<0)n=V.mul(n,-1);const dn=nz(V.add([0,-1,0],n,n[1])),sd=cr(dn,n),e=u=>{let lo=9,hi=-9,x;for(const p of all){x=V.dot(p,u);lo=Math.min(lo,x);hi=Math.max(hi,x)}return[lo,hi]},d=e(dn),x=e(sd),z=e(n);sp.n=n;sp.dn=dn;sp.r=o.r||cl((z[1]-z[0])/2,.002,.02);sp.p=o.p?V.add(ha,[o.p[0]*sg,o.p[1],o.p[2]]):V.add(V.add(V.mul(dn,d[0]+.030),sd,(x[0]+x[1])/2),n,(z[0]+z[1])/2)}
    if(o.y)sp.yaw=M.rot([0,1,0],o.y*sg*D);
    /* 斜著拿的扇子：流蘇先反轉回來，擺好之後才會垂直往下掛 */if(o.t){const H=comps.filter(c=>{const y=c.P.map(p=>p[1]);return Math.max(...y)<sp.p[1]+.002&&Math.min(...y)<sp.p[1]-o.t});if(H.length){const T=H.flatMap(c=>c.P).reduce((a,b)=>b[1]>a[1]?b:a),Q=M.T(aim(sp.a,[0,1,0]));for(const{q:{m},L}of H)for(const i of L){const p=V.add(T,M.mv(Q,V.sub([m.p[i*3],m.p[i*3+1],m.p[i*3+2]],T))),n=M.mv(Q,[m.n[i*3],m.n[i*3+1],m.n[i*3+2]]);for(let c=0;c<3;c++){m.p[i*3+c]=p[c];m.n[i*3+c]=n[c]}}}}
    sp.rq=FLAT[k]?k==='p'?quant(sp.r):10:quant(sp.r);if(o.s)sp.s=o.s;out[s]=sp;
    for(const{q,L}of comps){const m=q.m,n=m.p.length/3;if(!m.bi){m.bi=new Uint8Array(n*3).fill(B);m.bw=new Uint8Array(n*3);for(let i=0;i<n;i++)m.bw[i*3]=255}for(const i of L){m.bi[i*3]=GB[s];m.bw[i*3]=255;m.bw[i*3+1]=m.bw[i*3+2]=0}}}
  return Object.keys(out).length?out:null}
/* ---------- 姿勢 ---------- */
/* 手垂著的時候，改成適合拿那樣東西的手臂；舉手、出拳等動作照原本的手臂 */
const ARM={r:[15,33,0,.08,.92,0,.3,1,0],k:[15,33,0,.08,.92,0,.3,1,0],c:[13,58,0,.04,1.5,0,.6,1,0],C:[13,58,0,.04,1.5,0,.6,1,0],p:[17,20,0,.04,.45,0,.1,0,0],h:[15,3,0,.0,.14,0,0,0,0]};
function arm(q,sp,canon){q=canon(q);const T=sp&&ARM[sp.k];if(!T)return q;const w=(1-ss(42,66,Math.abs(q[0])))*(1-ss(16,48,Math.abs(q[1])));if(!w)return q;const t=T.slice();t[0]=Math.max(t[0],q[0]*(sp.k==='h'?1:.75));t[3]+=(q[3]>.03||q[3]<-.07?q[3]:0)*.22;t[4]+=(q[3]>.03||q[3]<-.07?q[3]:0)*.25;return q.map((v,i)=>v+(t[i]-v)*w)}
/* 決定手腕：f 前臂方向、kn 原本的虎口方向、cR 身體。回傳 [指尖方向, 虎口方向, 桿子方向] */
function wrist(sp,f,kn,cR,k,dv){const up=M.mv(cR,[0,1,0]);
  if(sp.k==='c'||sp.k==='C'){let e=V.add(f,up,-V.dot(f,up));e=nz(V.add(e,M.mv(cR,[k*.3,0,1]),Math.max(0,.4-V.len(e))));const a=Math.acos(cl(V.dot(f,e),-1,1)),t=Math.min(1,62*D/Math.max(a,1e-4)),w=nz(V.mix(f,e,t)),p=nz(V.add(up,w,-V.dot(up,w)));return[w,V.mul(cr(p,w),k),p]}
  if(sp.k==='p'){const z=M.mv(cR,[-k*.12,.10,1]),b=V.dot(f,z)/V.len(z),e=nz(V.add(f,z,-V.dot(f,z)/V.dot(z,z))),a=Math.asin(cl(Math.abs(b),0,1)),t=Math.min(1,55*D/Math.max(a,1e-4)),w=nz(V.mix(f,e,t)),p=nz(V.add(z,w,-V.dot(z,w)));return[w,V.mul(cr(p,w),k),p]}
  if(sp.k==='h'||sp.k==='f')return[f,kn,null];
  const d=dv||(sp.k==='k'?M.mv(cR,sp.a):M.mv(cR,nz([k*.13,1,.26])));let e=V.add(d,f,-V.dot(d,f));const l=V.len(e),kn0=nz(V.add(kn,f,-V.dot(kn,f)));e=nz(V.add(e,kn0,Math.max(0,.5-l)));const o=V.dot(e,kn0);if(o<.1)e=nz(V.add(e,kn0,(.1-o)*1.6));
  const t=cl(-Math.asin(cl(V.dot(f,d),-1,1)),-38*D,38*D),w=nz(V.add(V.mul(f,Math.cos(t)),e,Math.sin(t))),n=nz(V.add(V.mul(e,Math.cos(t)),f,-Math.sin(t)));
  /* 桿子在手心裡本來就斜 14 度，再斜一點也握得住 */
  const pr=nz(V.add(d,cr(w,n),-V.dot(d,cr(w,n)))),b=Math.atan2(V.dot(pr,w),V.dot(pr,n)),b2=cl(b,-10*D,34*D);return[w,n,nz(V.add(V.mul(n,Math.cos(b2)),w,Math.sin(b2)))]}
/* 上下顛倒時在畫面上轉半圈，正面才會繼續朝前 */const RZ=[-1,0,0,0,-1,0,0,0,1],aim=(a,b)=>V.dot(a,b)<-.4?M.mm(M.aim(M.mv(RZ,a),b),RZ):M.aim(a,b);
/* 道具的位置和方向。hp(點)：手掌骨頭把休息姿勢的點搬到現在的位置；R 休息姿勢；回傳 [矩陣, 位移] */
function place(sp,s,R,hp,W,cR,floor){const Q=R[s],J=R.J['ha'+s],sc=V.dot(V.sub(R.J['f1'+s],J),Q.w)/.099/1000,pl=V.mul(cr(Q.w,Q.kn),Q.k),P=(w,k,p)=>hp(V.add(V.add(V.add(J,Q.w,w*sc),Q.kn,k*sc),pl,p*sc)),r=sp.r*1000/(sc*1000);let m,at;
  if(sp.k==='c'||sp.k==='C'){m=M.mm(aim([0,1,0],nz(V.mix(M.mv(cR,[0,1,0]),W[2],sp.k==='c'?.6:.15))),cR);at=P(sp.k==='c'?100:112,-4,sp.k==='c'?PALM+1:PALM+75)}
  else if(sp.k==='p'){/* 夾著的紙板往下垂正一點 */const dw=M.mv(cR,[0,-1,0]),q_=V.dot(dw,W[0]);m=M.mm(M.fr(q_>0?nz(V.mix(W[0],dw,.6*Math.min(1,q_*1.6))):W[0],W[2]),M.T(M.fr(sp.dn,sp.n)));at=P(128,2,PALM+5+r)}
  else{const[w,p]=rodAt(r);at=sp.at?V.add(V.add(J,Q.w,sp.at[0]),pl,sp.at[1]):P(w,0,p);if(sp.at)at=hp(at);if(sp.k==='h')m=cR;else{m=M.mm(aim(M.mv(cR,sp.a),W[2]),cR);if(sp.bot){const y=at[1]-sp.bot*W[2][1];if(W[2][1]>.4&&y<.012)at=V.add(at,W[2],Math.min(.34,(.012-y)/W[2][1]))}}}
  if(sp.yaw)m=M.mm(m,sp.yaw);return[m,V.sub(at,M.mv(m,sp.p))]}
/* 一般手持物（29zy6 的 hand）怎麼拿：原點就在手心 */
const HD={1:['r',.004],2:['r',.018],3:['r',.0085],4:['r',.0125],5:['r',.018],6:['r',.019,[0,-.038,0]],7:['r',.034],8:['r',.0062],9:['r',.0055],10:['p',.017,[0,.048,0]],11:['r',.015],12:['r',.0085],13:['r',.006],14:['r',.008],15:['r',.0085],16:['r',.012],17:['r',.0095],18:['r',.014],19:['r',.0105],20:['r',.026],90:['r',.0115],91:['r',.015],92:['r',.0115],93:['r',.0130],94:['r',.0155],95:['r',.0110]};
const hdSpec=h=>{const q=HD[h]||HD[3];return{k:q[0],r:q[1],rq:quant(q[1]),p:q[2]||[0,0,0],a:[0,1,0],dn:[0,-1,0],n:[0,0,1],bot:h===19?.42:h===91||h===94?.54:0}};
/* ---------- 1～370 套華服的拿法（之後的新款直接寫在自己的檔案裡） ---------- */
const GRIP={};(`132L:r 140L:h 150L:h 155L:r 156L:r 174L:h 176L:r 177L:r 178L:r 179L:h 189L:h 190L:h 195L:C 195R:r 196L:r 196R:r 199L:h 200L:r 200R:r 205R:h 206L:h 207L:f 207R:f 208L:h 208R:r 209L:c 212R:h 215L:h 225L:r 227L:p 227R:r 228R:c 236R:r 237R:r 244L:h 244R:r 245R:r 246R:h 248R:r 250L:r 251R:r 255R:r 257R:r 274R:r 278R:r 285R:r 287R:k 291R:k 292L:f 294R:r 295L:h 295R:r 298L:h 301R:r 305R:r 307L:h 307R:r 312R:r 314R:r 315R:h 317R:r 318R:r 319L:c 319R:r 322L:c 322R:r 325R:r 326R:r 327R:r 328L:h 328R:r 329L:h 330L:h 332R:p 333L:h 334L:f 334R:r 335R:r 336L:h 336R:r 337R:r 338R:r 339L:f 339R:r 341R:r 342R:r 343R:r 345L:r 345R:r 346R:r 347L:h 348L:h 351R:p 352L:c 352R:h 353L:h 353R:r 354L:h 354R:r 355L:p 355R:r 356L:h 356R:p 357L:h 357R:h 358L:k 358R:p 359R:r 360L:h 360R:r 361R:r 362R:r 363L:h 364R:r 365R:r 366L:p 366R:r 367L:k 367R:r 368R:r 370R:k`).split(' ').forEach(t=>{const[,i,s,k]=t.match(/^(\d+)([LR]):(\w)$/);(GRIP[i]=GRIP[i]||{})[s]=k});
/* 自動抓不準的，寫明位置 */
const DN=[0,-1,0],UP=[0,1,0];Object.entries({'156L':['r',{p:[.014,-.105,.019],a:[-.07,.827,.558],r:.018}],'174L':['r',{p:[.025,-.070,.040],a:DN,r:.0085}],'178L':['r',{p:[.025,-.050,.045],a:DN,r:.007}],'208R':['r',{g:.074}],'236R':['r',{a:UP}],'317R':['r',{a:UP}],'346R':['r',{a:UP}],'244L':['r',{p:[.028,-.025,.030],a:DN,r:.0085,y:62}],'246R':['h',{y:-70}],'333L':['h',{y:-55}],'228R':['c',{y:-75}],'248R':['r',{y:65}],'307L':['p',{p:[.028,-.110,.050],n:[.33,0,.94],r:.02}],'352R':['r',{p:[.017,-.100,.036],a:UP,r:.009}],'341R':['r',{t:.045}],'342R':['r',{p:[.026,-.080,.040],t:.1}]}).forEach(([k,v])=>{(GRIP[k.slice(0,-1)]=GRIP[k.slice(0,-1)]||{})[k.slice(-1)]=v});
A.grip={GB,GRIP,prep,skin,keyOf,arm,wrist,place,hdSpec};
})();
