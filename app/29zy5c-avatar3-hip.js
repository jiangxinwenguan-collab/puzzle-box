/* ===== 動漫立體人偶（五之三）：叉腰的手貼在衣服外面 =====
   先量這一身衣服（腰帶、裙襬、外套、盔甲）在腰側實際鼓到哪裡，手掌再貼著那個表面擺，厚衣服就往外推、裙子斜就跟著斜。
   量的是休息姿勢上掛在軀幹和裙子骨頭的面；掛在手臂上的（袖子）跟著手走，不算。 */
(()=>{
const A=window.AV3_,{ss}=A,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ST=.008,NZ=54,Z0=-.13,CACHE=new Map();let UID=0,TB=null;
const HW={m:.142,f:.130};
/* 腰側的高度圖：每個（高度, 前後）格子裡，衣服最外面離中線多遠。lim 以外的當成披風，不算 */
function profile(parts,g,SH,far=.27,NY=48,y0=SH.Y[1]-.23,near=0){const B=A.body,BI=B.BI,Jh=A.joints(g).hip[1],base=Math.abs(A.warp(SH,[HW[g],SH.Y[1],0])[0]),R=[new Float32Array(NY*NZ),new Float32Array(NY*NZ)];if(!TB)TB=new Set(['hip','spine','chest','ulL','ulR','clL','clR'].map(b=>BI[b]).concat(33,36,37));
  for(const q of parts){const m=q.g.at,o=q.g.o,p=m.p,n=p.length/3;if(!m.bi&&!TB.has(o.bone||0)||o.blend)continue;const bias=Math.max(0,q.bias!==undefined?q.bias:o.bias||0)*3,wide=1+(q.wide||0),sk=!m.bi&&o.bone===33,X=new Float32Array(n*3),ok=new Uint8Array(n);let lim=base+far,shut=!near;
    for(let i=0;i<n;i++){let y=p[i*3+1];if(y<y0-.12||y>y0+NY*ST+.12)continue;let w=0,s=sk?1:0;if(m.bi)for(let c=0;c<3;c++){const b=m.bi[i*3+c];if(TB.has(b))w+=m.bw[i*3+c];if(b===33)s+=m.bw[i*3+c]/255}else w=255;if(w<140)continue;const v=A.warp(SH,[p[i*3],y,p[i*3+2]]);if(s)v[1]+=(v[1]-Jh)*(SH.ll-1)*s;X[i*3]=v[0]*wide;X[i*3+1]=(v[1]-y0)/ST;X[i*3+2]=(v[2]*wide-Z0)/ST;ok[i]=s>.9?2:1;if(!shut&&v[2]>.05&&Math.abs(v[0])<.05&&v[1]<SH.Y[1]-.02)shut=true}if(!shut)lim=base+near;/* 前面沒有合起來、又不是整片跟著裙子骨頭的大片布＝披風，不算 */

    const f=m.f;for(let t=0;t<f.length;t+=3){const a=f[t],b=f[t+1],c=f[t+2];if(!ok[a]||!ok[b]||!ok[c])continue;const lm=ok[a]===2?base+far:lim;const ax=X[a*3],bx=X[b*3],cx=X[c*3],k=ax+bx+cx>0?1:-1;if(k*Math.max(k*ax,k*bx,k*cx)*k<.03)continue;const ay=X[a*3+1],by=X[b*3+1],cy=X[c*3+1],az=X[a*3+2],bz=X[b*3+2],cz=X[c*3+2],lo=Math.max(0,Math.floor(Math.min(ay,by,cy))),hi=Math.min(NY-1,Math.ceil(Math.max(ay,by,cy))),l2=Math.max(0,Math.floor(Math.min(az,bz,cz))),h2=Math.min(NZ-1,Math.ceil(Math.max(az,bz,cz)));if(lo>hi||l2>h2)continue;
      const M=R[k>0?0:1],de=(by-ay)*(cz-az)-(cy-ay)*(bz-az),put=(i,j,x)=>{x=x*k+bias;const h=i*NZ+j;if(x<lm&&x>M[h])M[h]=x};
      for(const[y,z,x]of[[ay,az,ax],[by,bz,bx],[cy,cz,cx]]){const i=Math.round(y),j=Math.round(z);if(i>=0&&i<NY&&j>=0&&j<NZ)put(i,j,x)}
      if(Math.abs(de)>1e-6)for(let i=lo;i<=hi;i++)for(let j=l2;j<=h2;j++){const u=((i-ay)*(cz-az)-(cy-ay)*(j-az))/de,v=((by-ay)*(j-az)-(i-ay)*(bz-az))/de;if(u>=-.02&&v>=-.02&&u+v<=1.02)put(i,j,ax+(bx-ax)*u+(cx-ax)*v)}}}
  /* 正面的輪廓：同一個高度，前面有沒有更寬的東西（圍裙、垂下來的披巾）會擋住手 */
  const F=R.map(M=>{const o=new Float32Array(NY*NZ);for(let i=0;i<NY;i++){let x=0;for(let j=NZ-1;j>=0;j--){x=Math.max(x,M[i*NZ+j]);o[i*NZ+j]=x}}return o});return{R,F,y0}}
/* 找位置的幾種規則 [多遠以內算衣服, 正面有東西擋住時最多再往外多少, 手的高度從哪裡找起, 前後]；
   0 是大家共用的，少數特別的（單邊披風、斗篷、大花瓣）用 OPT 指定，是用全部華服自動比對露出多少手選出來的 */
const Z_=[-.02,0,.02],VAR=[[.27,.07,-.02,Z_],[.38,.07,-.02,Z_],[.27,.16,-.02,Z_],[.38,.16,-.02,Z_],[.17,.07,-.02,Z_],[.27,.12,.07,Z_],[.27,.12,-.02,[.03,.05,.07]],[.38,.16,-.02,[.03,.05,.07]],[.17,.07,-.02,[.05,.07,.09]],[.27,.16,-.02,[.07,.09,.11]]],OPT={};
'3:5,22:1,28:2,33:6,41:5,42:5,73:9,76:5,105:5,108:2,120:5,128:7,131:5,132:5,149:2,163:5,179:5,215:1,246:8,303:1,324:6,351:1,388:5,397:6,398:6,452:5,466:6,504:5,597:6,628:5,724:7,756:5,765:6,774:2,788:5,814:5,843:1,903:7,945:2,996:5,999:5'.split(',').forEach(t=>{const[i,v]=t.split(':');OPT[i]=+v});
/* t＋編號＝一般上衣：26 是披風外套 */
/* 手上綁著盾牌或彩球的：那隻手照舊垂著，不叉腰（盾會插進身體） */
OPT.t26=5;
const STAY=new Set([207,334,339,378,387,431,487,748]);
/* 手掌的取樣點：離手腕多遠、左右多寬、那裡的手有多厚 */
const PT=[[0,.020,.022],[.03,.028,.017],[.06,.036,.016],[.09,.040,.016],[.12,.036,.014],[.15,.026,.013]],DY=-.70,DZ=.71;
/* 回傳 {L,R}：手腕要放的位置 x,y,z（休息姿勢座標）和手掌往外斜多少 t */
const keyOf=parts=>parts.map(q=>(q.g.uid||(q.g.uid=++UID))+(q.wide?'w'+q.wide.toFixed(3):'')).join();
function fit(parts,g,SH,cs){const NY=48;const va=VAR[OPT[cs]||0],key=cs+'~'+(OPT[cs]||0)+'~'+keyOf(parts)+'|'+SH.id+(SH.out||0).toFixed(1);let v=CACHE.get(key);if(v)return v;const{R,F,y0}=profile(parts,g,SH,va[0]),hn=SH.hn;v={};
  for(const[s,M,E]of[['L',R[0],F[0]],['R',R[1],F[1]]]){const at=(y,z)=>{const i=Math.round((y-y0)/ST),j=Math.round((z-Z0)/ST);if(i<0||i>=NY||j<0||j>=NZ)return 0;let x=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=M[cl(i+a,0,NY-1)*NZ+cl(j+b,0,NZ-1)];if(q>x)x=q}return Math.max(x,Math.min(x+va[1],E[i*NZ+j]))};let best=null;
    for(let dy=va[2];dy<=va[2]+.105;dy+=.015)for(const z of va[3]){const y=SH.Y[1]+.012+dy,X=PT.map(([d,w,h])=>{let x=0;for(const e of[-1,-.5,0,.5,1])x=Math.max(x,at(y+(DY*d+DZ*w*e)*hn,z+(DZ*d-DY*w*e)*hn));return x+h*hn});
      for(let t=-.30;t<=.71;t+=.05){const l=Math.hypot(1,t);let x=0;PT.forEach(([d],i)=>x=Math.max(x,X[i]-t*d*hn/l));let gap=0;PT.forEach(([d],i)=>gap+=x+t*d*hn/l-X[i]);const c=x+gap/6*1.2+Math.abs(dy-va[2]-.02)*.45+Math.abs(z-va[3][1])*.2+Math.abs(t+.05)*.035;if(!best||c<best.c)best={c,x,y,z,t}}}
    v[s]=best}
  if(CACHE.size>80)CACHE.clear();CACHE.set(key,v);return v}
/* ---------- 垂著的手讓開衣服 ----------
   從腰到大腿量一次衣服的側面；手碰到裙子時，整隻手臂以肩膀為中心往外轉到剛好貼著布，手肘照原本彎的樣子，所以動作還是連續的。 */
const NS=88,SC=new Map();
/* 斗篷整片蓋住手的幾套：斗篷也算進去，手貼在斗篷外面 */
const OVER=new Set([70,110,166,261,303,316,329,335,351,359,506,597,611,724,729,811,846]);
function sides(parts,g,SH,cs){const ov=OVER.has(cs),key=(ov?'o':'')+keyOf(parts)+'|'+SH.id;let v=SC.get(key);if(v)return v;const y0=SH.Y[1]-.50,{R}=profile(parts,g,SH,.42,NS,y0,ov?.42:.13);
  /* 先取附近最外面、再抹平，手滑過皺褶才不會抖 */
  const M=R.map(a=>{const w=(A_,f)=>{const o=new Float32Array(NS*NZ);for(let i=0;i<NS;i++)for(let j=0;j<NZ;j++)o[i*NZ+j]=f((d,e)=>A_[cl(i+d,0,NS-1)*NZ+cl(j+e,0,NZ-1)]);return o};let o=w(a,q=>Math.max(q(0,0),q(1,0),q(-1,0),q(0,1),q(0,-1)));for(let k=0;k<4;k++){o=w(o,q=>(q(-1,0)+q(0,0)+q(1,0)+q(-2,0)+q(2,0))/5);o=w(o,q=>(q(0,-1)+q(0,0)+q(0,1)+q(0,-2)+q(0,2))/5)}return o});
  v={M,y0};if(SC.size>60)SC.clear();SC.set(key,v);return v}
const look=(m,y0,y,z)=>{const a=(y-y0)/ST,b=(z-Z0)/ST;if(a<0||a>=NS-1||b<0||b>=NZ-1)return 0;const i=a|0,j=b|0,u=a-i,v=b-j,h=i*NZ+j;return(m[h]*(1-v)+m[h+1]*v)*(1-u)+(m[h+NZ]*(1-v)+m[h+NZ+1]*v)*u};
/* 肩膀 S、上臂 u、前臂 f（都是骨盆座標），k 左右；回傳要往外轉幾弧度 */
const turnZ=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]},SP=[[0,.020],[.05,.016],[.10,.014],[.15,.010]],U_=1.12,F_=.72;
function clear(T,k,S,u,f,a1,a2,hn){const m=T.M[k>0?0:1],deep=a=>{const U=turnZ(u,k*a*U_),F=turnZ(f,k*a*F_);let d=-9;for(const[l,h]of SP){const r=a2+l*hn,x=(S[0]+U[0]*a1+F[0]*r)*k,y=S[1]+U[1]*a1+F[1]*r,z=S[2]+U[2]*a1+F[2]*r,q=look(m,T.y0,y,z);if(q>.05)d=Math.max(d,(q+h-x)*ss(.02,.09,x))}return d};
  /* 手臂越往下垂越要讓；往前伸、舉起來就不管。快碰到時先慢慢讓，手才不會頓一下 */
  const W=[0,1,2].map(i=>u[i]*a1+f[i]*a2),hang=ss(.45,.85,-W[1]/Math.hypot(...W));if(!hang)return 0;let p=deep(0),t=p/.5;if(p>0){t=.5;for(let i=1;i<=22;i++){const a=i*.04,d=deep(a);if(d<=0){t=(i-1+p/(p-d))*.04;break}p=d}}
  return t<-.12?0:Math.min(.6,.5*(t+Math.hypot(t,.05))-.005*ss(0,-.12,t))*hang}
/* 這個姿勢有手叉腰才量 */
const want=P=>[P.l,P.r].some(q=>A.body.canon(q)[9]>0);
A.reset.push(()=>{CACHE.clear();SC.clear()});A.hip={clear,turnZ,U_,F_,fit,want,DY,DZ,profile,VAR,OPT,STAY,OVER,set:(P,parts,g,SH,cs)=>{cs=cs>0?window.COS_B(cs):cs;P.side=sides(parts,g,SH,cs);if(want(P))P.hipf=fit(parts,g,SH,cs)}};
})();
