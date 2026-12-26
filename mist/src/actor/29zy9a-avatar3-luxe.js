/* ===== 動漫立體人偶（九之一）：華服工具。布料紋樣畫筆（顏色＋材質兩張圖）、依身形貼合的裙子／大袖／衣襟／披風 =====
   材質圖：R＝金屬、G＝高低（刺繡凸起）、B＝緞面光。骨頭 31/32/34/35＝大袖、33＝裙子（見 29zy5 的 skel） */
(()=>{
const A=window.AV3_,{V,M,ss}=A,Z=A.acc.shapes,D=Math.PI/180,TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const {sd}=Z,mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
const rnd=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
/* ---------- 紋樣畫筆 ---------- 座標都用原尺寸寫；A.tq 是實際畫多細（手機預覽 .5、縮圖 .25、出成果圖 1） */
class Tex{
  constructor(w,h,base='#fff',sheen=.4){this.w=w;this.h=h;/* 特別大的圖（大裙、披風）在手機上再縮一點，省記憶體 */const q=(A.tq||1)*(A.tq<1&&w*h>5e6?.72:1),mk=()=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*q));c.height=Math.max(1,Math.round(h*q));return c};this.cv=mk();this.mv=mk();this.c=this.cv.getContext('2d');this.m=this.mv.getContext('2d');for(const x of[this.c,this.m])x.scale(this.cv.width/w,this.cv.height/h),x.lineJoin=x.lineCap='round';this.sheen=sheen;this.c.fillStyle=base;this.c.fillRect(0,0,w,h);this.m.fillStyle=this.mat(0,.35,sheen);this.m.fillRect(0,0,w,h)}
  mat(m,h,s){return`rgb(${m*255|0},${h*255|0},${(s===undefined?this.sheen:s)*255|0})`}
  /* 位移、旋轉、縮放後再畫 */
  at(x,y,r,s,fn){const sx=Array.isArray(s)?s[0]:s,sy=Array.isArray(s)?s[1]:s;for(const q of[this.c,this.m]){q.save();q.translate(x,y);q.rotate((r||0)*D);q.scale(sx,sy)}fn(this);for(const q of[this.c,this.m])q.restore();return this}
  clip(d,fn){for(const q of[this.c,this.m]){q.save();q.clip(d)}fn(this);for(const q of[this.c,this.m])q.restore();return this}
  fill(d,col,o={}){this.c.fillStyle=col;this.c.fill(d);this.m.fillStyle=this.mat(o.m||0,o.h===undefined?.5:o.h,o.s);this.m.fill(d);return this}
  line(d,w,col,o={}){this.c.strokeStyle=col;this.c.lineWidth=w;this.c.stroke(d);this.m.strokeStyle=this.mat(o.m||0,o.h===undefined?.5:o.h,o.s);this.m.lineWidth=w;this.m.stroke(d);return this}
  /* 金線：外圈深色壓邊，中間凸起 */
  gold(d,w,col='#e8b548',o={}){this.line(d,w*1.7,o.edge||sd(col,-.62),{m:.35,h:.42});this.line(d,w,col,{m:1,h:.80});this.line(d,w*.35,sd(col,.35),{m:1,h:1});return this}
  goldF(d,col='#e8b548',w=3){this.line(d,w*2.2,sd(col,-.62),{m:.35,h:.42});this.fill(d,col,{m:1,h:.78});this.line(d,w*.7,sd(col,.35),{m:1,h:1});return this}
  /* 上下漸層（底布） */
  grad(st,o={}){const g=this.c.createLinearGradient(0,0,o.x?this.w:0,o.x?0:this.h);st.forEach(([t,c])=>g.addColorStop(t,c));this.c.fillStyle=g;this.c.fillRect(0,0,this.w,this.h);return this}
  /* 挖空（V 領露出皮膚） */
  cut(d){this.c.save();this.c.globalCompositeOperation='destination-out';this.c.fillStyle='#000';this.c.fill(d);this.c.restore();return this}
  rect(x,y,w,h,col,o={}){const d=new Path2D();d.rect(x,y,w,h);return this.fill(d,col,o)}
  /* 布紋：很細的織線，近看才看得到 */
  weave(n=4,k=.007){const c=this.c;c.save();c.globalAlpha=k;for(let y=0;y<this.h;y+=n){c.fillStyle=(y/n)%2?'#fff':'#000';c.fillRect(0,y,this.w,n/2)}c.restore();return this}
  up(){const a=A.texOf(this.cv),b=A.texOf(this.mv);const g=A.gl,x=g.getExtension('EXT_texture_filter_anisotropic');if(x)for(const t of[a,b]){g.bindTexture(g.TEXTURE_2D,t);g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8)}this.cv.width=this.mv.width=1;return[a,b]}}
const P=s=>new Path2D(s),circ=(r,x=0,y=0)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p};
const poly=q=>{const p=new Path2D();q.forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));p.closePath();return p};
/* 渦卷線：由外往內捲 n 圈，尾巴拉直 */
const curl=(r,n=1.4,tail=0,s=1)=>{const p=new Path2D();if(tail){p.moveTo(s*r*.2,tail);p.quadraticCurveTo(s*r*1.25,tail*.5,s*r,0)}else p.moveTo(s*r,0);const N=40;for(let i=1;i<=N;i++){const t=i/N,a=-t*n*TAU,q=r*(1-t*.86);p.lineTo(s*(Math.cos(a)*q),Math.sin(a)*q)}return p};
/* 花：k 層花瓣，外深內淺，金線收邊 */
function flower(T,r,cols,o={}){const L=o.layers||3,n=o.n||8,notch=o.notch===undefined?.14:o.notch;for(let l=0;l<L;l++){const R=r*(1-l*.27),m=Math.max(5,n-l),w=Math.PI/m*1.28;for(let i=0;i<m;i++)T.at(0,0,(i+l*.5)*360/m+l*9,1,t=>{const x=Math.sin(w)*R*.62,d=P(`M0 0C${-x*1.5} ${-R*.30} ${-x*1.5} ${-R*.98} ${-x*.42} ${-R}Q${-x*.1} ${-R*(1.02-notch*.3)} 0 ${-R*(1-notch)}Q${x*.1} ${-R*(1.02-notch*.3)} ${x*.42} ${-R}C${x*1.5} ${-R*.98} ${x*1.5} ${-R*.30} 0 0Z`);
  const g=t.c.createLinearGradient(0,-R,0,0);g.addColorStop(0,cols[l%cols.length]);g.addColorStop(1,sd(cols[l%cols.length],-.38));t.fill(d,g,{h:.55+l*.10,s:.5});t.line(d,r*(o.lw||.030),o.gold||'#f0c860',{m:o.flat?0:1,h:.86});for(const q of[-.3,0,.3])t.line(P(`M0 ${-R*.30}Q${q*x*1.2} ${-R*.55} ${q*x*1.5} ${-R*.78}`),r*.010,sd(cols[l%cols.length],-.22),{h:.45})})}
  T.goldF(circ(r*.13),o.gold||'#f0c860',r*.012);for(let i=0;i<12;i++){const a=i*30*D;T.goldF(circ(r*.026,Math.sin(a)*r*.20,Math.cos(a)*r*.20),o.gold||'#f0c860',r*.006)}return T}
const leafP=(l,w)=>P(`M0 0C${w} ${-l*.25} ${w*.8} ${-l*.75} 0 ${-l}C${-w*.8} ${-l*.75} ${-w} ${-l*.25} 0 0Z`);
function leaf(T,l,w,col,gold='#e8b548'){const g=T.c.createLinearGradient(-w,0,w,0);g.addColorStop(0,sd(col,-.25));g.addColorStop(1,sd(col,.15));T.fill(leafP(l,w),g,{h:.55,s:.4}).line(leafP(l,w),l*.030,gold,{m:1,h:.8}).line(P(`M0 0L0 ${-l*.86}`),l*.022,gold,{m:1,h:.75});for(const k of[.25,.45,.65])T.line(P(`M0 ${-l*k}L${w*.5} ${-l*(k+.15)}M0 ${-l*k}L${-w*.5} ${-l*(k+.15)}`),l*.012,gold,{m:1,h:.65});return T}
/* 如意雲 */
const cloudP=(s=1)=>P(`M${-60*s} ${18*s}C${-86*s} ${18*s} ${-86*s} ${-14*s} ${-58*s} ${-14*s}C${-60*s} ${-44*s} ${-22*s} ${-50*s} ${-14*s} ${-30*s}C${-4*s} ${-58*s} ${40*s} ${-50*s} ${34*s} ${-20*s}C${60*s} ${-30*s} ${76*s} ${2*s} ${52*s} ${18*s}Z`);
function cloud(T,s,col,gold,o={}){if(col)T.fill(cloudP(s),col,{h:.5,s:.6});T.gold(cloudP(s),(o.w||4)*s,gold);for(const[x,y,r]of[[-52,2,12],[-14,-10,15],[28,-4,15]])T.at(x*s,y*s,20,s,t=>t.gold(curl(r,1.1),(o.w||4)*.8,gold));return T}
/* 金屬卷草（巴洛克）：一大一小兩個渦卷加葉片 */
function acanth(T,s,gold){T.gold(curl(38*s,1.35,70*s),6*s,gold).at(-8*s,58*s,-150,1,t=>t.gold(curl(20*s,1.2,26*s,-1),4.5*s,gold));for(const[x,y,r,l]of[[34,-30,38,34],[46,2,84,30],[36,34,120,30],[2,-44,-8,30],[-20,70,-60,26]])T.at(x*s,y*s,r,1,t=>t.goldF(leafP(l*s,9*s),gold,1.6*s));T.goldF(circ(6*s),gold,1.5*s);return T}
const starP=(r,k=.4,n=4)=>poly(Z.star(r,k,n).map(v=>[v[0],-v[1]]));
/* ---------- 身形外殼：每個高度、每個方向身體有多厚（衣襟、腰帶、裙子都貼著它） ---------- */
const HU={};
function hull(g){if(HU[g])return HU[g];const B=A.body,H=window.AVD3.H,J=H.j[g],p=A.arr('sk_p'+g),bi=A.arr('sk_i'),bw=A.arr('sk_w'),q=A.arr('t_long_p'+g),qi=A.arr('t_long_i'),qw=A.arr('t_long_w'),arm=new Set(['ua','ub','la','lb','ha','f1','f2','th'].flatMap(b=>[B.BI[b+'L'],B.BI[b+'R']])),NY=82,NA=72,y0=-.90,dy=.02,cz=.018,R=Array.from({length:NY},()=>new Float32Array(NA));
  const put=(P,I,W)=>{for(let i=0;i<P.length;i+=3){let a=0;for(let k=0;k<3;k++)if(arm.has(I[i+k]))a+=W[i+k];if(a>110)continue;const x=P[i],z=P[i+2]-cz,r=Math.hypot(x,z),t=((Math.atan2(x,z)/TAU*NA)+NA)%NA,j=(P[i+1]-y0)/dy;for(let a_=Math.floor(j)-0;a_<=Math.floor(j)+1;a_++)for(let b=Math.floor(t);b<=Math.floor(t)+1;b++)if(a_>=0&&a_<NY){const k=(b+NA)%NA;R[a_][k]=Math.max(R[a_][k],r)}}};put(p,bi,bw);put(q,qi,qw);
  /* 補洞、抹平 */
  for(const r of R){if(!r.some(v=>v))continue;for(let pass=0;pass<40&&r.some(v=>!v);pass++){const c=r.slice();for(let i=0;i<NA;i++)if(!c[i]){const a=c[(i+1)%NA],b=c[(i+NA-1)%NA];r[i]=a&&b?(a+b)/2:a||b}}}
  let S=R;for(let k=0;k<3;k++)S=S.map((r,j)=>r.map((v,i)=>{let s=0,w=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=S[j+a]&&S[j+a][(i+b+NA)%NA];if(q){const u=(a?1:2)*(b?1:2);s+=q*u;w+=u}}return w?s/w:0}));
  const f=(th,y)=>{const t=((th*D/TAU*NA)%NA+NA)%NA,j=cl((y-y0)/dy,0,NY-1.001),a=j|0,b=t|0,u=j-a,v=t-b,c=(b+1)%NA;return mix(mix(S[a][b],S[a][c],v),mix(S[a+1][b],S[a+1][c],v),u)};
  /* 腿之間會凹進去，裙子和腰帶用外擴的橢圓 */
  const pos=(th,y,o=0)=>{const r=f(th,y)+o,a=th*D;return[Math.sin(a)*r,y,cz+Math.cos(a)*r]};
  /* 正面某個左右位置 x、高度 y 的衣服表面 */
  const at=(x,y,o=0)=>{let th=0;for(let i=0;i<12;i++)th=th*.4+.6*Math.asin(cl(x/(f(th,y)+o),-1,1))/D;return pos(th,y,o)};
  /* 最近的皮膚點的骨頭權重 */
  const[ai,aw]=B.armpit(p,bi,bw,g),near=(x,y,z)=>{let b=0,d=9;for(let i=0;i<p.length;i+=3){const e=(p[i]-x)**2+(p[i+1]-y)**2+(p[i+2]-z)**2;if(e<d){let a=0;for(let k=0;k<3;k++)if(arm.has(ai[i+k]))a+=aw[i+k];if(a>150)continue;d=e;b=i}}return[ai[b],ai[b+1],ai[b+2],aw[b],aw[b+1],aw[b+2]]};
  return HU[g]={f,pos,at,near,cz,J}}
/* ---------- 建模 ---------- */
/* fn(u,v)→{p,w:[b,b,b,w,w,w],ao,uv,c}；o.c 朝外的中心 */
function sheet(nu,nv,fn,o={}){const n=nu*nv,p=new Float32Array(n*3),uv=new Float32Array(n*2),c=new Uint8Array(n*4),bi=new Uint8Array(n*3),bw=new Uint8Array(n*3),f=[],ctr=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const k=i*nv+j,q=fn(i/(nu-1),j/(nv-1),i,j);p.set(q.p,k*3);uv.set(q.uv||[i/(nu-1),j/(nv-1)],k*2);const a=(q.ao===undefined?1:q.ao)*255;c.set([a,a,Math.min(255,a+(255-a)*.18),255],k*4);bi.set(q.w.slice(0,3),k*3);bw.set(q.w.slice(3).map(Math.round),k*3);ctr.push(q.o||[0,q.p[1],.015]);if(i<nu-1&&j<nv-1&&!(o.hole&&o.hole(i,j)))f.push(k,k+nv,k+nv+1,k,k+nv+1,k+1)}
  let F=new Uint32Array(f),N=A.normals(p,F),s=0;for(let i=0;i<n;i++)s+=N[i*3]*(p[i*3]-ctr[i][0])+N[i*3+1]*(p[i*3+1]-ctr[i][1])*.2+N[i*3+2]*(p[i*3+2]-ctr[i][2]);if((s<0)!==!!o.inv){for(let i=0;i<F.length;i+=3){const t=F[i];F[i]=F[i+1];F[i+1]=t}for(let i=0;i<N.length;i++)N[i]=-N[i]}return{p,n:N,uv,c,bi,bw,f:F}}
const SK=33,one=b=>[b,0,0,255,0,0];
/* 皺褶曲線：大小不一的圓褶（-1～1，正的凸出） */
const folds=(th,n,seed=0)=>{const a=th*D,w=a*n+.55*Math.sin(a*2+seed)+.35*Math.sin(a*3+seed*2.1);return(Math.sin(w)*.72+Math.sin(w*2+1.1+seed)*.20+Math.sin(a*(n*.5|0)+seed)*.25)};
/* 褶裙：一刀一刀壓好的褶子 */
const knife=(th,n)=>{const t=((th*n/360)%1+1)%1;return t<.82?-1+2*t/.82:1-2*(t-.82)/.18};
/* 裙子：y0→y1，a0→a1（度，0＝正前、90＝左手邊），hem=[寬,深]，o.train 後襬拖多長 */
function skirt(g,o){const H=hull(g),J=H.J,B=A.body,nu=o.nu||181,nv=o.nv||34,a0=o.a0===undefined?-180:o.a0,a1=o.a1===undefined?180:o.a1,off=o.off||.012,[hx,hz]=o.hem,L=o.y0-o.y1,hy=J.hip[1];
  return sheet(nu,nv,(u,v)=>{const th=mix(a0,a1,u),a=th*D,bk=Math.max(0,-Math.cos(a)),tr=(o.train||0)*bk**(o.trp||1.6),len=L*(1+(o.dip?o.dip(th):0))+tr,s=v*len,H0=o.y0-(o.floor||-.862),cor=.06;let y=o.y0-s,out=0;if(tr>0&&s>H0-cor){const e=s-(H0-cor);if(e<cor*1.57){y=o.y0-(H0-cor)-Math.sin(e/cor)*cor;out=(1-Math.cos(e/cor))*cor}else{y=o.y0-H0;out=cor+e-cor*1.57}y+=.004}
    const t=cl(s/L),sh=t**(o.pw||.85),er=1/Math.hypot(Math.sin(a)/hx,Math.cos(a)/hz),of=o.off0===undefined?off:mix(o.off0,off,ss(0,.35,t)),rt=H.f(th,o.y0)+of;let r=mix(rt,er,sh);const yy=Math.max(y,J.hip[1]-.12);r=Math.max(r,H.f(th,yy)+of*.8);if(o.bell)r+=o.bell*Math.sin(Math.PI*cl(t))**1.2*(o.bellx?Math.abs(Math.sin(a))**1.5:1);
    const fo=o.fold?o.fold(th,v):0,am=(o.am||.02)*t**(o.fp||.9)*(o.fm?o.fm(th):1);r+=fo*am+out;const k=.6*ss(hy+.02,hy-.34,y),l=ss(-.10,.10,Math.sin(a)*r),kk=k*(o.leg===undefined?1:o.leg)*(1-cl(out*6));
    return{p:[Math.sin(a)*r,y,H.cz+Math.cos(a)*r+(o.zs||0)*t],w:y>hy+.03?H.near(...H.pos(th,y)):[SK,B.BI.ulL,B.BI.ulR,255*(1-kk),255*kk*l,255*kk*(1-l)],ao:mix(1,mix(.60,1.04,cl(fo*.5+.5)),cl(am*38))>1?1:mix(1,mix(.60,1.04,cl(fo*.5+.5)),cl(am*38)),uv:o.uv?o.uv(u,v,th):[u,v]}},o)}
/* 貼著身體的一條帶子：pts=[[方向,高度]...]，w 寬、off 離身體多遠、h 鼓起 */
function band(g,pts,w,off,o={}){const H=hull(g),n=o.n||Math.max(24,pts.length*10),nv=o.nv||7,Q=o.raw?pts:smooth2(pts,n),m=Q.length,W=t=>typeof w==='function'?w(t):w,OF=t=>typeof off==='function'?off(t):off;
  return sheet(m,nv,(u,v,i)=>{const q=Q[i],a=Q[Math.max(0,i-1)],b=Q[Math.min(m-1,i+1)],r=H.f(q[0],q[1])||.05,dx=(b[0]-a[0])*D*r,dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,s=(v-.5)*W(u),th=q[0]-dy/l*s/r/D,y=q[1]+dx/l*s,e=Math.abs(v*2-1),p=H.pos(th,y,OF(u)+(o.h||.004)*(1-e**6)-(e>.99?(o.sink||.006):0));return{p,w:o.w||H.near(...p),uv:o.uv?o.uv(u,v):[u,v],ao:e>.99?.7:1}},o)}
const smooth2=(P,n)=>{const o=[],Q=[P[0].map((v,i)=>2*v-P[1][i]),...P,P[P.length-1].map((v,i)=>2*v-P[P.length-2][i])];for(let k=0;k<n;k++){const t=(P.length-1-1e-9)*k/(n-1),i=t|0,u=t-i,[a,b,c,d]=[Q[i],Q[i+1],Q[i+2],Q[i+3]];o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u)))}return o};
/* 貼身的衣身：y0（上緣，可以是方向的函式）→y1 */
function bodice(g,y0,y1,off,o={}){const H=hull(g),F=(f,...a)=>typeof f==='function'?f(...a):f,a0=o.a0===undefined?-180:o.a0,a1=o.a1===undefined?180:o.a1;return sheet(o.nu||97,o.nv||22,(u,v)=>{const th=mix(a0,a1,u),y=mix(F(y0,th),F(y1,th),v),p=H.pos(th,y,F(off,v,th));return{p,w:H.near(...p),uv:o.uv?o.uv(u,v,th,y):[u,v]}},o)}
/* 大袖：t0→t1（0 肩、1 手腕），r(t) 粗細、dp(t) 往下垂多深。uv：x 沿手臂、y 由上往下 */
function sleeve(g,k,o){const B=A.body,J=window.AVD3.H.j[g],s=k>0?'L':'R',S=J['ua'+s],E=J['la'+s],Wr=J['ha'+s],lU=V.len(V.sub(E,S)),lF=V.len(V.sub(Wr,E)),te=lU/(lU+lF),dU=V.nz(V.sub(E,S)),dF=V.nz(V.sub(Wr,E)),dn=d=>V.nz(V.add([0,-1,0],d,d[1])),hU=dn(dU),hF=dn(dF),nu=o.nu||49,nv=o.nv||34,t0=o.t0||0,t1=o.t1||1;
  return sheet(nu,nv,(u,v)=>{const t=mix(t0,t1,u),e=ss(te-.16,te+.16,t),d=V.nz(V.mix(dU,dF,e)),h=V.nz(V.mix(hU,hF,e)),lat=V.cr(d,h),q=t<te?V.add(S,dU,lU*t/te):V.add(E,dF,lF*(t-te)/(1-te)),c=q,r=o.r(t)*(o.raw?1:mix(.70,1,ss(t0,t0+.13,t))),dp=o.dp?o.dp(t):0,a=v*TAU,cs=-Math.cos(a),sn=Math.sin(a),/* cs=-1 上緣、1 下緣 */ dwn=cl((cs+1)/2),depth=cs<0?cs*r:r*cs+dp*(o.flat?cl((cs+.0)):cs**.8),fl=dp>.02?1-.62*ss(0,.7,cl(depth/(dp+r))):1,wob=o.wob?o.wob*Math.sin(t*(o.wn||26)+depth*9+(sn>0?0:1.3))*cl(depth/.12)*(dp>.02?1:.5):0;
    const L=sn*r*(o.lat||1)*fl+wob+Math.sign(sn)*.002,p=V.add(V.add(c,h,depth),lat,L),w1=ss(te-.09,te+.10,t),sh=1-ss(.02,.20,t),ub=B.BI['ub'+s],ua=B.BI['ua'+s],cb=B.BI['cl'+s],gv=cl((depth-r*.3)/(r+.05)),X=t<.30&&dp<.02?[[ua,(1-sh)*(1-ss(.1,.3,t))],[cb,sh*.8],[ub,(1-sh)*ss(.1,.3,t)+sh*.2]]:[[k>0?31:32,w1*gv],[k>0?34:35,(1-w1)*gv],[B.BI['la'+s],w1*(1-gv)],[ub,(1-w1)*(1-gv)*(1-sh)],[cb,(1-w1)*(1-gv)*sh]].sort((a,b)=>b[1]-a[1]).slice(0,3),w=[X[0][0],X[1][0],X[2][0],255*X[0][1],255*X[1][1],255*X[2][1]];
    const tot=w[3]+w[4]+w[5];return{p,w:[w[0],w[1],w[2],w[3]*255/tot,w[4]*255/tot,w[5]*255/tot],o:c,uv:[t,cl((depth+r)/(r*2+(o.D||dp||.0001)))],ao:.84+.16*cl(.5+wob/(o.wob||1)*.5+.2)}},o)}
/* 披風：從肩膀往下，a0～a1 包到前面多少 */
function mantle(g,o){const H=hull(g),J=H.J,B=A.body,sx=J.uaL[0],ny=J.neck[1],nu=o.nu||121,nv=o.nv||40,ch=B.BI.chest;return sheet(nu,nv,(u,v)=>{const th=mix(o.a0,o.a1,u),a=th*D,Lg=ny-.02-o.y1+(o.train||0)*Math.max(0,-Math.cos(a)),s=v*Lg,dome=.16;let r,y;const top=.072,sw=sx*(o.sw||1.16);const q=cl(s/dome);r=mix(top,sw,Math.sin(q*Math.PI/2));y=ny+(o.up||.0)-.02-((r-top)/(sw-top))**2.4*(o.dr||.095)-Math.max(0,s-dome*.72);const t=cl((s-dome)/(Lg-dome));const sq=1/Math.hypot(Math.sin(a),Math.cos(a)/(.62+.10*t));r=mix(top,r*sq,q**.5);r+=t*(o.fl||.16);const fo=o.fold?o.fold(th):0;r+=fo*(o.am||.03)*t**.8;const fy=-.858;let out=0;if(y<fy){out=fy-y;y=fy+.003*out;r+=out}return{p:[Math.sin(a)*r,y,-.005+Math.cos(a)*r-(o.back||0)*t],w:(k=>{const c=ss(.45,1,q)*Math.sin(a)**2*(1-ss(.0,.35,t))*(o.cl===undefined?.75:o.cl);return[ch,SK,Math.sin(a)>0?B.BI.clL:B.BI.clR,255*(1-k)*(1-c),255*k,255*(1-k)*c]})(ss(.25,.9,t)*.75),ao:mix(1,mix(.60,1,cl(fo*.5+.5)),cl(t*2)),uv:o.uv?o.uv(u,v,th):[u,v]}},o)}
/* 空中的一條布：中心線 P、寬度方向 N（函式） */
function ribbon(P0,w,nrm,bone,o={}){const n=o.n||40,Q=smooth2(P0,n);return sheet(n,o.nv||5,(u,v,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(n-1,i+1)],T=V.nz(V.sub(b,a)),N=V.nz(typeof nrm==='function'?nrm(u):nrm),W=V.nz(V.cr(T,N)),s=(v-.5)*(typeof w==='function'?w(u):w),p=V.add(V.add(Q[i],W,s),N,-(o.cup||0)*(2*v-1)**2);return{p,w:Array.isArray(bone)?bone:typeof bone==='function'?bone(p,u):one(bone),o:V.add(p,N,-.05),uv:o.uv?o.uv(u,v):[u,v]}},o)}
A.lux={Tex,P,circ,poly,curl,flower,leaf,leafP,cloud,cloudP,acanth,starP,hull,sheet,folds,knife,skirt,band,bodice,sleeve,mantle,ribbon,smooth2,one,SK,rnd,mixc,mix,cl};
})();
