/* 9 水上滑道（v32：3D 高塔滑道，從塔頂一路往下滑；v119：不再是同一座螺旋塔，每關賽道都是一段一段畫出來的自由曲線）
   對照原作 aquapark.io：從高塔滑下、扭曲旋轉、陡降加速平段減速、側撞把對手擠出滑道、飛出滑道落到下層抄捷徑、掉在地上出局。
   強化：空中可操控方向（慣性＋重力）、落點預測圈、中央終點泳池可以直接跳進去、扭轉水道、飛躍跳台、斷軌、大碗公、大迴圈。 */
const SLR=2.3,SLPH=1.42,SLPOOL=11.5,SLG=16,SLGA=15;
/* 大碗公：碗面是旋轉曲面，半徑 SLB.R、中間的洞半徑 SLB.h；高度＝洞口高度＋slBowlH(離中心距離) */
const SLB={R:12.6,h:2.1,in:10.4,out:2.5,D:5.2},slBowlH=r=>SLB.D*Math.pow(Math.max(0,r-SLB.h)/(SLB.R-SLB.h),1.7);
/* v119 賽道：像畫筆一樣一段一段往前畫（直衝、S 彎、髮夾彎、駝峰、塗鴉曲線、一圈螺旋、斷軌、大碗公、大迴圈…），
   每畫一段就檢查有沒有撞到前面畫過的滑道，撞到就換一段；彎道半徑照預估速度放大，不會過彎就被甩飛。最後整條平移，讓終點落在泳池。 */
function slTrack(n,seed,strict){
  const r=rng(seed),nE=AE(n),goal=Math.min(n<60?860:1180,440+nE*6.5),gk=1.45+Math.min(.75,nE*.009),RM=74,A=[],bowls=[],segs=[],pick=a=>a[Math.floor(r()*a.length)];
  let zi=0;
  const st0={x:0,y:0,z:0,yaw:r()*6.283,pit:-.12,v:9},cp=s=>({...s});
  const push=(L,s,o)=>L.push({x:s.x,y:s.y,z:s.z,yaw:s.yaw,pit:s.pit,v:s.v,ft:0,gap:0,kick:0,tw:0,zi,...o});
  const vstep=(s,a)=>{s.v=Math.max(6,Math.min(34,Math.sqrt(Math.max(36,s.v*s.v+2*(-14*Math.sin(s.pit)-.0062*s.v*s.v-.25+(a||0))))))};
  const go=(s)=>{const c=Math.cos(s.pit);s.x+=Math.cos(s.yaw)*c;s.z+=Math.sin(s.yaw)*c;s.y+=Math.sin(s.pit)};
  /* 一般路段：f(i,L,s)→[轉彎率, 目標坡度]；q＝坡度每公尺最多變多少 */
  const run=(s,L,f,o={},q=.045)=>{const out=[];for(let i=0;i<L;i++){const [w,p]=f(i,L,s);s.yaw+=w;s.pit+=Math.max(-q,Math.min(q,p-s.pit));go(s);vstep(s,o.push);push(out,s,o.pt)}return out};
  const rad=v=>Math.max(8.5,v*v/(SLG*gk)),ez=(i,L,e=7)=>Math.min(1,(i+1)/e,(L-i)/e);
  const slp=s=>s.v<14?-.34:s.v<19?-.23:s.v>26?-.05:-.15;
  const turn=(s,a,p)=>{const R=rad(s.v+1),L=Math.max(12,Math.round(Math.abs(a)*R+7)),k=a/(L-6);return run(s,L,(i,l)=>[k*ez(i,l),p])};
  /* 彎道多半往場地中間彎，才不會一直撞牆折返 */
  const inw=(s,b)=>{const c=Math.sign(Math.cos(s.yaw)*-s.z+Math.sin(s.yaw)*s.x)||1;return r()<b?c:-c};
  const T={
    chute(s){const p=-(.42+r()*.2+Math.min(.12,nE*.002)),L=24+Math.floor(r()*16);return[...run(s,L,()=>[0,p],{pt:{lb:1}},.06),...run(s,12,()=>[0,-.06],{pt:{lb:1}})]},
    hair(s){return turn(s,inw(s,.6)*(2.5+r()*.8),slp(s))},
    bend(s){return turn(s,inw(s,.8)*(.8+r()*1),slp(s))},
    ess(s){let d=pick([-1,1]);const out=[],c=3+Math.floor(r()*3),a=.9+r()*.5;for(let k=0;k<c;k++){out.push(...turn(s,d*a*(k?1.7:1),slp(s)));d=-d}return out},
    camel(s){const c=2+Math.floor(r()*2),W=26,w=pick([0,0,.012,-.012]);return run(s,c*W,(i)=>[w,-.12-.36*Math.cos(i/W*6.283)],{pt:{lb:2}},.075)},
    doodle(s){const L=64+Math.floor(r()*36),a=r()*6.3,b=r()*6.3,f1=.05+r()*.03,f2=.1+r()*.05,g=.09+r()*.04;return run(s,L,(i,l,q)=>[(Math.sin(i*f1+a)*.75+Math.sin(i*f2+b)*.5)/rad(q.v)*ez(i,l),slp(q)-.05+.2*Math.sin(i*g+b)])},
    helix(s){return turn(s,pick([-1,1])*(5.6+r()*1.2),-.17)},
    tunnel(s){let d=pick([-1,1]);const R=rad(s.v+2)*1.15;return run(s,40,(i,l)=>[(i<20?d:-d)/R*Math.sin((i%20)/20*Math.PI),-.15],{pt:{ft:1}})},
    climb(s){return[...run(s,20,()=>[0,-.4],{},.06),...run(s,32,(i)=>[0,i<26?.24:-.05],{push:12,pt:{ft:2}})]},
    drop(s){return[...run(s,22,(i)=>[0,i<17?-1.02:-.5],{pt:{ft:3}},.11),...run(s,16,()=>[0,-.04],{},.075)]},
    funnel(s){return run(s,46,()=>[0,-.14],{pt:{ft:4}})},
    rapid(s){return run(s,30,()=>[0,-.17],{pt:{ft:5}})},
    twist(s){return run(s,42,()=>[0,-.15],{pt:{tw:1}})},
    /* 斷軌：衝上翹起的尾端飛出去，空中那段就是拋物線，下面再接另一截滑道 */
    gap(s){const out=run(s,16,()=>[0,-.34],{},.06);out.push(...run(s,9,(i)=>[0,i<2?0:.2],{},.07));out[out.length-1].kick=2;s.v=Math.max(13,s.v);const G=Math.round(Math.min(20,8+Math.min(5,nE*.05)+s.v*.22+r()*3));let vx=s.v*Math.cos(s.pit),vy=s.v*Math.sin(s.pit);
      for(let i=0;i<G;i++){const l=Math.hypot(vx,vy),dt=1/l;s.pit=Math.atan2(vy,vx);go(s);vy-=SLG*dt;push(out,s,{gap:1,ft:8})}
      s.pit=Math.min(-.12,s.pit+.24);s.v*=.9;out.push(...run(s,20,(i)=>[0,i<6?s.pit:-.1],{},.05));return out},
    /* 大迴圈：直直翻一圈，往旁邊錯開一個滑道寬 */
    loop(s){const out=[...run(s,18,()=>[0,-.42],{},.06),...run(s,10,()=>[0,0],{},.06)];s.pit=0;const R=6.6,L=Math.round(6.283*R),d=pick([-1,1]),x0=s.x,y0=s.y,z0=s.z,cx=Math.cos(s.yaw),cz=Math.sin(s.yaw);
      for(let i=1;i<=L;i++){const a=i/L*6.283,sh=d*5.6*(i/L-Math.sin(a)/6.283),f=R*Math.sin(a);push(out,{...s,x:x0+cx*f-cz*sh,y:y0+R*(1-Math.cos(a)),z:z0+cz*f+cx*sh},{ft:7,lp:a})}
      s.x=x0-cz*d*5.6;s.z=z0+cx*d*5.6;s.v=16;out.push(...run(s,14,()=>[0,-.12]));return out},
    /* 大碗公：切進碗邊，越轉越裡面，從中間的洞掉到下面的滑道 */
    bowl(s,b){const out=run(s,16,(i)=>[0,-.1]);const d=pick([-1,1]),nx=-Math.sin(s.yaw)*d,nz=Math.cos(s.yaw)*d,C=[s.x+nx*SLB.in,s.z+nz*SLB.in],th0=Math.atan2(-nz,-nx),tn=(1.6+r()*.7)*6.283,yb=s.y-slBowlH(SLB.in);
      const B={x:C[0],z:C[1],y:yb,d,ex:Math.cos(s.yaw),ez:Math.sin(s.yaw),px:s.x,pz:s.z};let th=0;
      while(th<tn){const q=th/tn,ro=SLB.in+(SLB.out-SLB.in)*Math.pow(q,.85);th+=1/Math.hypot(ro,(SLB.in-SLB.out)/tn);const a=th0+d*th;push(out,{x:C[0]+Math.cos(a)*ro,y:yb+slBowlH(ro),z:C[1]+Math.sin(a)*ro,yaw:a+d*Math.PI/2,pit:0,v:11},{ft:6,ro,th:a,bw:B})}
      const e=out[out.length-1];e.kick=3;const ya=e.yaw+(r()-.5)*1.6,Y=yb-7,back=5,x1=C[0]-Math.cos(ya)*back,z1=C[1]-Math.sin(ya)*back;for(let i=1;i<=4;i++){const u=i/5;push(out,{x:e.x+(x1-e.x)*u,y:e.y+(Y+1-e.y)*u,z:e.z+(z1-e.z)*u,yaw:ya,pit:-.2,v:9},{gap:1,ft:8})}
      Object.assign(s,{x:x1,y:Y+1,z:z1,yaw:ya,pit:-.2,v:9});out.push(...run(s,24,()=>[0,-.24]));b.push(B);return out}
  };
  /* 撞到前面的滑道、碗或起點高塔嗎？ */
  const bad=(L,nb)=>{const n0=A.length,tx=-3*Math.cos(st0.yaw),tz=-3*Math.sin(st0.yaw);
    for(let i=0;i<L.length;i+=2){const p=L[i];if(Math.hypot(p.x,p.z)>RM)return true;if(n0+i>16&&Math.hypot(p.x-tx,p.z-tz)<6.6)return true;
      for(let j=0;j<n0-(i<16?16-i:0);j+=2){const q=A[j];if(Math.abs(p.x-q.x)<6&&Math.abs(p.z-q.z)<6&&Math.abs(p.y-q.y)<7&&Math.hypot(p.x-q.x,p.z-q.z)<6)return true}
      for(let j=0;j<i-24;j+=2){const q=L[j];if(p.ft===7&&q.ft===7||p.ft===6||q.ft===6&&p.y<q.y-4)continue;if(Math.abs(p.y-q.y)<7&&Math.hypot(p.x-q.x,p.z-q.z)<(p.ft===7||q.ft===7?4.8:5.4))return true}
      for(const b of bowls)if(p.y>b.y-4.6&&p.y<b.y+12&&Math.hypot(p.x-b.x,p.z-b.z)<SLB.R+3)return true}
    for(const b of nb){if(Math.hypot(b.x,b.z)>RM-8||Math.hypot(b.x-tx,b.z-tz)<SLB.R+4)return true;for(let j=0;j<n0-4;j+=2){const q=A[j];if(q.y>b.y-6&&q.y<b.y+12&&Math.hypot(q.x-b.x,q.z-b.z)<SLB.R+3)return true}}
    return false};
  const SP=[['gap',0],['bowl',0],['tunnel',1],['loop',2],['climb',3],['rapid',5],['drop',6],['twist',9],['funnel',12]].filter(f=>n>=f[1]).map(f=>f[0]),CN=['chute','chute','bend','ess','camel','doodle','ess','camel','doodle','hair'];
  /* 這一關的招牌設施：每關換順序，斷軌或大碗公至少一個 */
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let fe=sh(SP),nf=Math.min(6,2+Math.floor(nE/9));fe=[...fe.slice(0,nf)];if(!fe.includes('gap')&&!fe.includes('bowl'))fe[0]=pick(['gap','bowl']);if(n%3===0&&!fe.includes('bowl'))fe.unshift('bowl');const must=fe.includes('bowl')?'bowl':'gap';
  while(fe.length<nf+Math.floor(goal/330))fe.push(pick(SP));
  let s=cp(st0),last='',hist=[],back=0,cn=1,hel=0;push(A,s);A.push(...run(s,14,()=>[0,-.25]));
  const add=(k)=>{const q=cp(s),nb=[],keepZ=zi;zi=segs.length+1;const L=T[k](q,nb);if(bad(L,nb)){zi=keepZ;return false}hist.push([A.length,s,bowls.length,last,cn,fe.slice(),hel]);A.push(...L);bowls.push(...nb);s=q;segs.push(k);last=k;return true};
  while(A.length<goal){let ok=false;
    if(cn<=0&&fe.length)for(let t=0;t<fe.length*5&&!ok;t++){const k=fe[t%fe.length];if(k===last)continue;if(add(k)){fe.splice(t%fe.length,1);cn=1+Math.floor(r()*2);ok=true}}
    if(!ok)for(let t=0;t<48&&!ok;t++){let k=t<32?pick(CN):pick(['bend','bend','bend','hair','chute']);if(k===last||t<32&&segs.length>1&&k===segs[segs.length-2]||k==='chute'&&s.v>23||k==='camel'&&s.v<9)continue;if(t<32&&!hel&&r()<.04)k='helix';ok=add(k);if(ok){cn--;if(k==='helix')hel=1}}
    if(!ok){if(++back>14||!hist.length)return null;const b=Math.min(hist.length,1+Math.floor(r()*3)+(back>7?2:0));let h;for(let i=0;i<b;i++){h=hist.pop();segs.pop()}A.length=h[0];s=h[1];bowls.length=h[2];last=h[3];cn=h[4];fe=h[5];hel=h[6]}}
  if(strict&&(!segs.includes(must)||segs.filter(k=>k==='hair').length>segs.length*.22||segs.filter(k=>k==='ess'||k==='camel'||k==='chute'||k==='doodle').length<segs.length*.22))return null;
  /* 收尾：放平滑進泳池，池子上空要淨空 */
  for(let t=0;t<60;t++){const q=cp(s),L=[];zi=segs.length+1;if(t>3)L.push(...turn(q,(r()-.5)*Math.min(6,1.5+t*.1),t>30?-.3:-.14));L.push(...run(q,26,()=>[0,-.05]));if(bad(L,[]))continue;const ox=q.x+Math.cos(q.yaw)*3,oz=q.z+Math.sin(q.yaw)*3;let ok=true;const all=[...A,...L];
    for(let j=0;j<all.length-18&&ok;j++){const p=all[j];if(p.y<q.y+9&&Math.hypot(p.x-ox,p.z-oz)<SLPOOL+5)ok=false;if(p.y<q.y-.2)ok=false}for(const b of bowls)if(b.y<q.y+9&&Math.hypot(b.x-ox,b.z-oz)<SLPOOL+SLB.R+2||b.y-8<q.y)ok=false;
    if(!ok)continue;const dy=2.2-q.y;for(const p of all){p.x-=ox;p.z-=oz;p.y+=dy}for(const b of bowls){b.x-=ox;b.z-=oz;b.px-=ox;b.pz-=oz;b.y+=dy}return{A:all,bowls,segs}}
  return null}
function slGen(n){
  const nE=AE(n),V=S3.V,r=rng(n*97+4);let tr=null,tries=0;for(;tries<200&&!tr;tries++)tr=slTrack(n,n*7919+tries*104729+11,tries<28);
  const {A,bowls,segs}=tr,N=A.length,pull=k=>Uint8Array.from(A,p=>p[k]||0),FT=pull('ft'),gap=pull('gap'),kick=pull('kick'),tw=pull('tw'),zone=pull('zi'),lab=pull('lb'),VE=Float32Array.from(A,p=>p.v);
  const P=A.map(p=>[p.x,p.y,p.z]),Y=Float32Array.from(P,p=>p[1]),T=[],S=[],U=[],K=new Float32Array(N),KV=new Float32Array(N),SL=new Float32Array(N).fill(1),TI=new Array(N);
  for(let i=0;i<N;i++){const a=i&&(gap[i-1]!==gap[i])?i:Math.max(0,i-1),b=i<N-1&&gap[i+1]!==gap[i]?i:Math.min(N-1,i+1);T[i]=V.nrm(V.sub(P[a===b?Math.min(N-1,i+1):b],P[a===b?i:a]));
    const h=[-Math.sin(A[i].yaw),0,Math.cos(A[i].yaw)];U[i]=V.nrm(V.cross(h,T[i]));S[i]=V.cross(T[i],U[i])}
  const smooth=(a,w)=>{const c=a.slice();for(let i=w;i<N-w;i++){let q=0;for(let k=-w;k<=w;k++)q+=c[i+k];a[i]=q/(2*w+1)}};
  for(let i=1;i<N-1;i++){if(gap[i-1]||gap[i]||gap[i+1])continue;const d=V.sub(T[i+1],T[i-1]);K[i]=-V.dot(d,S[i])/2;KV[i]=V.dot(d,U[i])/2}
  smooth(K,2);smooth(KV,2);
  /* 傾斜：照這一段的預估速度內傾；扭轉水道、龍捲漏斗另外左右翻 */
  const B=new Float32Array(N);for(let i=0;i<N;i++)B[i]=FT[i]===7||FT[i]===6||gap[i]?0:Math.max(-1.05,Math.min(1.05,Math.atan(VE[i]*VE[i]*K[i]/SLG)*.82));
  for(const [m,f,a] of [[tw,3,.8],[FT,4,1.05]])for(let i=0;i<N;i++){const on=j=>m===tw?tw[j]:FT[j]===4;if(!on(i)||on(i-1))continue;let e=i;while(e<N&&on(e))e++;for(let k=i;k<e;k++){const q=(k-i)/(e-i)*Math.PI;B[k]=a*Math.sin(q)*Math.sin(q*f)}i=e}
  smooth(B,4);
  const PH=new Float32Array(N);for(let i=0;i<N;i++)PH[i]=FT[i]===1?Math.PI:FT[i]===4?1.95:FT[i]===7?1.7:SLPH+Math.min(.3,Math.abs(B[i])*.35);
  {const c=PH.slice();for(let i=4;i<N-4;i++){let q=0,ok=1;for(let k=-4;k<=4;k++){q+=c[i+k];if(FT[i+k]===1)ok=0}if(ok)PH[i]=q/9}}
  /* 碗裡：兩邊方向貼著碗面 */
  for(let i=0;i<N;i++)if(FT[i]===6){const a=A[i],e=.05,sl=(slBowlH(a.ro+e)-slBowlH(a.ro-e))/(2*e),c=Math.cos(a.th),q=Math.sin(a.th);U[i]=V.nrm([-c*sl,1,-q*sl]);S[i]=V.nrm(V.mul([c,sl,q],-a.bw.d));T[i]=V.cross(U[i],S[i])}
  const Sb=[],Ub=[];for(let i=0;i<N;i++){const c=Math.cos(B[i]),s=Math.sin(B[i]);Sb[i]=V.add(V.mul(S[i],c),V.mul(U[i],s));Ub[i]=V.sub(V.mul(U[i],c),V.mul(S[i],s))}
  /* 起飛點要落到哪裡：斷軌接下一截、碗底的洞接下面的滑道 */
  const KT=new Map(),KV0=new Map();for(let i=0;i<N;i++)if(kick[i]){let j=i+1;while(j<N-2&&gap[j])j++;KT.set(i,Math.min(N-2,j+(kick[i]===3?5:3)));KV0.set(i,VE[i])}
  const land=i=>{for(let k=Math.max(0,i-3);k<Math.min(N,i+45);k++)if(gap[k]){let j=k;while(j<N-2&&gap[j])j++;return j+3}return i};
  /* 飛躍跳台、加速墊、逆流墊：只放在直一點、前面沒有設施的地方 */
  const pad=new Int8Array(N),calm=(i,a,b,k)=>{for(let q=i-a;q<=i+b;q++)if(q<0||q>=N||gap[q]||kick[q]||pad[q]||tw[q]||FT[q]||Math.abs(K[q])>k)return false;return true};
  if(n>=10){const c=Math.min(5,1+Math.floor((nE-10)/18));for(let q=0,t=0;q<c&&t<160;t++){const i=50+Math.floor(r()*(N-130));if(!calm(i,12,34,.045))continue;kick[i]=1;q++}}
  for(let i=36;i<N-40;i++)if(calm(i,16,26,.05)){pad[i]=1;i+=55+Math.floor(r()*40)}
  if(n>=4)for(let i=90;i<N-40;i++)if(calm(i,16,14,.09)){pad[i]=r()<.5?-2:2;i+=100+Math.floor(r()*70)}
  /* 空間格子：找落點 */
  const grid=new Map(),gk=(x,z)=>(Math.floor(x/5)+500)*4096+(Math.floor(z/5)+500);
  for(let i=0;i<N;i++){if(FT[i]===6)continue;const k=gk(P[i][0],P[i][2]);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i)}
  const near=(x,z,f)=>{const cx=Math.floor(x/5),cz=Math.floor(z/5);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const a=grid.get((cx+dx+500)*4096+(cz+dz+500));if(a)for(const i of a)if(f(i))return true}return false};
  for(const b of bowls){b.i0=A.findIndex(p=>p.bw===b);b.i1=b.i0;while(A[b.i1+1]&&A[b.i1+1].bw===b)b.i1++}
  const RO=Float32Array.from(A,p=>p.ro||0),TH=Float32Array.from(A,p=>p.th||0),BW=A.map(p=>p.bw||null);
  /* 捷徑標記：從邊緣飛出去，算得到下面有滑道（或泳池）接得住 */
  const mark=new Map();
  for(let i=30;i<N-60;i+=3){if(gap[i]||kick[i]||FT[i])continue;let hitM=null;for(const sg of [1,-1]){const L=V.add(V.add(P[i],V.mul(Sb[i],sg*SLR)),V.mul(Ub[i],SLR)),v0=V.add(V.mul(T[i],Math.max(12,VE[i])*.9),V.mul(Sb[i],sg*4)),ok=(p,dh)=>{const dy=L[1]-p[1];if(dy<6||dy>dh)return false;const tf=(v0[1]+Math.sqrt(v0[1]*v0[1]+2*SLG*dy))/SLG;return Math.hypot((p[0]-L[0])/tf-v0[0],(p[2]-L[2])/tf-v0[2])<7.5};
      if(i>N*.66&&N-i>45&&ok([0,0,0],70)){hitM={sg,j:N};break}
      for(let j=Math.min(N-20,i+Math.max(90,Math.round(N*.24)));j>i+60;j-=2)if(FT[j]===0&&!gap[j]&&ok(P[j],36)){if(!hitM||j>hitM.j)hitM={sg,j};break}}
    if(hitM){let ok=true;for(let k=i-14;k<i;k++)if(mark.has(k))ok=false;if(ok)mark.set(i,hitM)}}
  /* 落點判定：滑道、大碗公、泳池、地面 */
  function hit(p,v,hole){
    if(Math.hypot(p[0],p[2])<SLPOOL&&p[1]<.5)return{pool:1};
    if(p[1]<.05)return{ground:1};
    if(!hole)for(const b of bowls){const d=Math.hypot(p[0]-b.x,p[2]-b.z);if(d>SLB.R||d<SLB.h)continue;const up=p[1]-b.y-slBowlH(d);if(up<-.6||up>1.6||v&&v[1]>0)continue;let q=b.i0,e=1e9;for(let i=b.i0;i<b.i1;i++){const h=Math.hypot(P[i][0]-p[0],P[i][2]-p[2]);if(h<e){e=h;q=i}}return{i:q,phi:Math.max(-.9,Math.min(.9,(RO[q]-d)*b.d/SLR))}}
    let res=null;
    near(p[0],p[2],i=>{if(gap[i]||i>=N-1||FT[i]===7)return false;const d=V.sub(p,P[i]);if(Math.abs(V.dot(d,T[i]))>.8)return false;const lat=V.dot(d,Sb[i]);if(Math.abs(lat)>SLR*.98)return false;
      const ph=Math.asin(lat/SLR),sf=SLR*(1-Math.cos(ph)),up=V.dot(d,Ub[i]);if(up<sf-.6||up>sf+1.6)return false;if(v&&V.dot(v,Ub[i])>0)return false;res={i:i+Math.max(0,Math.min(.99,V.dot(d,T[i]))),phi:ph};return true});
    return res}
  /* 看全景用：整座滑道的中心和大小 */
  const lo=[1e9,1e9],hi=[-1e9,-1e9];let top=0;for(const p of P){lo[0]=Math.min(lo[0],p[0]);hi[0]=Math.max(hi[0],p[0]);lo[1]=Math.min(lo[1],p[2]);hi[1]=Math.max(hi[1],p[2]);top=Math.max(top,p[1])}
  const view={x:(lo[0]+hi[0])/2,z:(lo[1]+hi[1])/2,r:Math.max(hi[0]-lo[0],hi[1]-lo[1])/2,top};
  return{N,P,T,S,U,Sb,Ub,K,KV,B,SL,Y,zone,tw,gap,kick,pad,mark,hit,near,FT,PH,VE,KT,KV0,land,bowls,RO,TH,BW,lab,segs,view,tries};
}
const SLC=['#ff7aa8','#ffc93c','#2bc4c4','#a77bff','#ff9a3c','#4cc9f0'];
/* 3D 模型工具 */
function slMeshBuilder(){
  const P=[],Nn=[],C0=[],V=S3.V,rgb=S3.rgb;
  const tri=(a,b,c,n,col)=>{const k=rgb(col);if(!n)n=V.nrm(V.cross(V.sub(b,a),V.sub(c,a)));for(const p of [a,b,c]){P.push(p[0],p[1],p[2]);Nn.push(n[0],n[1],n[2]);C0.push(k[0],k[1],k[2])}};
  const quad=(a,b,c,d,col,n,n2)=>{if(n2){const k=rgb(col);[[a,n],[b,n],[c,n2],[a,n],[c,n2],[d,n2]].forEach(([p,q])=>{P.push(...p);Nn.push(...q);C0.push(...k)})}else{tri(a,b,c,n,col);tri(a,c,d,n,col)}};
  const box=(x,y,z,hx,hy,hz,col)=>{const v=(i,j,k)=>[x+i*hx,y+j*hy,z+k*hz];
    quad(v(-1,1,-1),v(1,1,-1),v(1,1,1),v(-1,1,1),col,[0,1,0]);quad(v(-1,-1,-1),v(1,-1,-1),v(1,-1,1),v(-1,-1,1),shade(col,-.3),[0,-1,0]);
    quad(v(-1,-1,1),v(1,-1,1),v(1,1,1),v(-1,1,1),shade(col,-.05),[0,0,1]);quad(v(-1,-1,-1),v(1,-1,-1),v(1,1,-1),v(-1,1,-1),shade(col,-.12),[0,0,-1]);
    quad(v(1,-1,-1),v(1,1,-1),v(1,1,1),v(1,-1,1),shade(col,-.08),[1,0,0]);quad(v(-1,-1,-1),v(-1,1,-1),v(-1,1,1),v(-1,-1,1),shade(col,-.15),[-1,0,0])};
  const cone=(x,y,z,r0,r1,h,col,seg=10)=>{for(let k=0;k<seg;k++){const a=k/seg*6.283,b=(k+1)/seg*6.283,sl=(r0-r1)/h;
    const p=(ang,rr,yy)=>[x+Math.cos(ang)*rr,yy,z+Math.sin(ang)*rr],na=V.nrm([Math.cos(a),sl,Math.sin(a)]),nb=V.nrm([Math.cos(b),sl,Math.sin(b)]);
    quad(p(a,r0,y),p(b,r0,y),p(b,r1,y+h),p(a,r1,y+h),col,na,nb)}};
  const sphere=(x,y,z,rx,ry,rz,col,seg=10)=>{for(let i=0;i<seg/2;i++)for(let k=0;k<seg;k++){const f=(a,b)=>{const t=a/(seg/2)*Math.PI,u=b/seg*Math.PI*2;return[Math.sin(t)*Math.cos(u),Math.cos(t),Math.sin(t)*Math.sin(u)]};
    const q=[f(i,k),f(i,k+1),f(i+1,k+1),f(i+1,k)].map(d=>[[x+d[0]*rx,y+d[1]*ry,z+d[2]*rz],d]);const k3=rgb(col);[[0,1,2],[0,2,3]].forEach(t=>t.forEach(j=>{P.push(...q[j][0]);Nn.push(...q[j][1]);C0.push(...k3)}))}};
  const torus=(x,y,z,R,r,col,su=16,sv=8)=>{const k3=rgb(col);for(let i=0;i<su;i++)for(let j=0;j<sv;j++){const f=(a,b)=>{const u=a/su*6.283,v=b/sv*6.283,c=[Math.cos(u),0,Math.sin(u)],n=[c[0]*Math.cos(v),Math.sin(v),c[2]*Math.cos(v)];return[[x+c[0]*R+n[0]*r,y+n[1]*r,z+c[2]*R+n[2]*r],n]};
    const q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];[[0,1,2],[0,2,3]].forEach(t=>t.forEach(m=>{P.push(...q[m][0]);Nn.push(...q[m][1]);C0.push(...k3)}))}};
  const disc=(x,y,z,r0,r1,col,seg=48)=>{for(let k=0;k<seg;k++){const a=k/seg*6.283,b=(k+1)/seg*6.283;quad([x+Math.cos(a)*r0,y,z+Math.sin(a)*r0],[x+Math.cos(b)*r0,y,z+Math.sin(b)*r0],[x+Math.cos(b)*r1,y,z+Math.sin(b)*r1],[x+Math.cos(a)*r1,y,z+Math.sin(a)*r1],col,[0,1,0])}};
  /* 兩點之間的圓管 */
  const beam=(a,b,r,col,seg=6)=>{const d=V.nrm(V.sub(b,a)),u=V.nrm(V.cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),w=V.cross(d,u),f=k=>{const q=k/seg*6.283;return V.add(V.mul(u,Math.cos(q)),V.mul(w,Math.sin(q)))};
    for(let k=0;k<seg;k++){const n=f(k),q=f(k+1),A=V.add(a,V.mul(n,r)),B=V.add(a,V.mul(q,r)),C=V.add(b,V.mul(q,r)),D=V.add(b,V.mul(n,r)),k3=rgb(col);for(const[z,o]of[[A,n],[B,q],[C,q],[A,n],[C,q],[D,n]]){P.push(...z);Nn.push(...o);C0.push(...k3)}}};
  return{P,N:Nn,C:C0,tri,quad,box,cone,sphere,torus,disc,beam};
}
function slUpload(gl,m){const n=m.P.length/3,buf=new Float32Array(n*9);for(let i=0;i<n;i++){buf[i*9]=m.P[i*3];buf[i*9+1]=m.P[i*3+1];buf[i*9+2]=m.P[i*3+2];buf[i*9+3]=m.N[i*3];buf[i*9+4]=m.N[i*3+1];buf[i*9+5]=m.N[i*3+2];buf[i*9+6]=m.C[i*3];buf[i*9+7]=m.C[i*3+1];buf[i*9+8]=m.C[i*3+2]}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);return{b,n}}
/* 整座場景照 45 公尺見方切塊，看不到的塊不畫；m.dd 列的三角形段（遊客、躺椅、草叢這些小東西）遠了也不畫 */
function slChunks(gl,m){const n=m.P.length/9,K=new Map(),P=m.P,B=new Float32Array(n*27);for(let i=0;i<n;i++){const o=i*9,x=(P[o]+P[o+3]+P[o+6])/3,z=(P[o+2]+P[o+5]+P[o+8])/3,d=m.dd.some(q=>i>=q[0]&&i<q[1])?1:0,k=Math.floor(x/45)*64+Math.floor(z/45)+d*9000;let c=K.get(k);if(!c)K.set(k,c={t:[],d,a:[1e9,1e9,1e9],b:[-1e9,-1e9,-1e9]});c.t.push(i);for(let j=0;j<9;j++){const v=P[o+j],q=j%3;if(v<c.a[q])c.a[q]=v;if(v>c.b[q])c.b[q]=v}}
  let w=0;const L=[];for(const c of K.values()){const s=w*3;for(const i of c.t){for(let j=0;j<3;j++)for(let q=0;q<3;q++){const o=w*27+j*9+q,e=i*9+j*3+q;B[o]=P[e];B[o+3]=m.N[e];B[o+6]=m.C[e]}w++}L.push({s,n:w*3-s,d:c.d,c:c.a.map((v,q)=>(v+c.b[q])/2),r:Math.hypot(...c.a.map((v,q)=>(c.b[q]-v)/2))})}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,B,gl.STATIC_DRAW);
  return{b,draw(V,e){/* 視錐六面裡用左右上下四面 */const F=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,c])=>{const f=[0,1,2,3].map(i=>V[i*4+3]+a*V[i*4]+c*V[i*4+1]),l=Math.hypot(f[0],f[1],f[2]);return f.map(v=>v/l)});let s=-1,n=0;for(const c of L){const p=c.c,ok=!(c.d&&Math.hypot(p[0]-e[0],p[1]-e[1],p[2]-e[2])-c.r>60)&&F.every(f=>f[0]*p[0]+f[1]*p[1]+f[2]*p[2]+f[3]>-c.r);if(ok&&s>=0&&s+n===c.s)n+=c.n;else{if(n)gl.drawArrays(gl.TRIANGLES,s,n);if(ok){s=c.s;n=c.n}else{s=-1;n=0}}}if(n)gl.drawArrays(gl.TRIANGLES,s,n)}}}
function slWorld(G,n){
  const m=slMeshBuilder(),V=S3.V,{N,P,T,Sb,Ub,zone,gap,kick,pad,mark}=G,NS=12;
  const at=(s,ph,rr=SLR)=>{const i=Math.max(0,Math.min(N-2,Math.floor(s))),f=Math.max(0,Math.min(1,s-i)),bw=G.BW[i];
    if(bw){const g=G.BW[i+1]?f:0,th=G.TH[i]+(g?G.TH[i+1]-G.TH[i]:0)*g,ro=Math.max(SLB.h+.1,Math.min(SLB.R-.3,G.RO[i]+(g?G.RO[i+1]-G.RO[i]:0)*g-bw.d*ph*SLR)),sl=(slBowlH(ro+.05)-slBowlH(ro-.05))*10,c=Math.cos(th),q=Math.sin(th),nn=V.nrm([-c*sl,1,-q*sl]),sb=V.nrm(V.mul([c,sl,q],-bw.d)),cs=Math.cos(ph),sn=Math.sin(ph);
      /* 騎乘姿勢用 sb·cosφ＋ub·sinφ 當側向，所以把基底轉回去，結果才會貼著碗面 */
      return{p:V.add([bw.x+c*ro,bw.y+slBowlH(ro),bw.z+q*ro],V.mul(nn,SLR-rr)),n:nn,sb:V.sub(V.mul(sb,cs),V.mul(nn,sn)),ub:V.add(V.mul(nn,cs),V.mul(sb,sn)),t:V.cross(nn,sb)}}
    const L=(a,b)=>V.add(V.mul(a[i],1-f),V.mul(a[i+1],f)),p=L(P),sb=L(Sb),ub=L(Ub),c=V.add(p,V.mul(ub,SLR));
    return{p:V.add(c,V.add(V.mul(sb,Math.sin(ph)*rr),V.mul(ub,-Math.cos(ph)*rr))),n:V.nrm(V.add(V.mul(sb,-Math.sin(ph)),V.mul(ub,Math.cos(ph)))),sb,ub,t:L(T)}};
  /* 滑道本體：內側水面、兩邊彩色管壁、外殼、白色邊緣 */
  const FC=G.FT,ftB=i=>FC[i]===6||FC[i+1]===6,LIT=['#ff5fa2','#ffd166','#4cc9f0','#7cff9b','#b388ff'];
  for(let i=0;i<N-1;i++){if(gap[i]||gap[i+1]||ftB(i))continue;const ft=FC[i],ph=G.PH[i],ns=ph>2.5?24:ph>1.6?16:NS,zc=ft===4?'#ff9a3c':ft===2?'#4f7bff':ft===7?(i%4<2?'#ff4f8b':'#ffc93c'):SLC[zone[i]%SLC.length],band=(i>>1)%2,pr=(ft===1)===(FC[i+1]===1)?G.PH[i+1]/ph:1;/* 下一格的牆高不同時，邊緣要順順接過去 */
    for(let k=0;k<ns;k++){const a=-ph+2*ph*k/ns,b=-ph+2*ph*(k+1)/ns,A0=at(i,a),A1=at(i+1,a*pr),B0=at(i,b),B1=at(i+1,b*pr),mid=Math.abs((a+b)/2);
      const col=ft===1?(mid<.75?(band?'#2f8fd0':'#3a9fe0'):i%6===0?LIT[(i/6|0)%5]:(mid>2.3?'#16214a':'#1e2d63')):mid<.75?(band?'#46c8f6':'#5ad3fb'):mid<1.05?(band?'#8fe3ff':'#a8ebff'):(band?zc:shade(zc,.12));
      m.quad(A0.p,A1.p,B1.p,B0.p,col,A0.n,B0.n);
      const O=(s,ph)=>at(s,ph,SLR+.22);const oa0=O(i,a),ob0=O(i,b);m.quad(oa0.p,O(i+1,a*pr).p,O(i+1,b*pr).p,ob0.p,shade(zc,-.18),V.mul(A0.n,-1),V.mul(B0.n,-1))}
    if(ph<3)for(const e of [-ph,ph]){const a=at(i,e),b=at(i+1,e*pr),c=at(i+1,e*pr,SLR+.22),d=at(i,e,SLR+.22);m.quad(a.p,b.p,c.p,d.p,'#ffffff',a.ub);const lift=V.mul(a.ub,.06);m.quad(V.add(a.p,lift),V.add(b.p,lift),V.add(c.p,lift),V.add(d.p,lift),'#ffffff',a.ub)}}
  /* 加速墊（黃色箭頭）、逆流墊（紅白條紋，在半邊）、跳台、捷徑旗 */
  const flat=(s0,s1,p0,p1,col,lift=.04)=>{const a=at(s0,p0),b=at(s1,p0),c=at(s1,p1),d=at(s0,p1);m.quad(V.add(a.p,V.mul(a.n,lift)),V.add(b.p,V.mul(b.n,lift)),V.add(c.p,V.mul(c.n,lift)),V.add(d.p,V.mul(d.n,lift)),col,a.n)};
  for(let i=0;i<N;i++){
    if(pad[i]===1)for(let q=0;q<3;q++){const s=i+q*1.3;flat(s,s+.55,-.5,-.05,'#ffd166',.05);flat(s+.55,s+1.1,-.05,-.5,'#ffb703',.05);flat(s,s+.55,.05,.5,'#ffd166',.05);flat(s+.55,s+1.1,.5,.05,'#ffb703',.05)}
    if(Math.abs(pad[i])===2){const sg=Math.sign(pad[i]);for(let q=0;q<4;q++)flat(i+q*.8,i+q*.8+.8,sg*.1,sg*1.05,q%2?'#ffffff':'#ff4d5e',.05)}
    if(kick[i]){const a0=at(i-2.5,-.75),a1=at(i,-.75),b0=at(i-2.5,.75),b1=at(i,.75),h=kick[i]===2?.9:.7;
      const up=(o,k)=>V.add(o.p,V.mul(o.n,k));if(kick[i]===3)continue;m.quad(up(a0,.05),up(a1,h),up(b1,h),up(b0,.05),'#ffd166',a1.n);m.quad(up(a1,.05),up(a1,h),up(b1,h),up(b1,.05),'#c98a24',a1.t);
      for(let q=0;q<3;q++){const s=i-2.2+q*.7;flat(s,s+.35,-.6,.6,'#ff9a3c',.08+(h-.05)*((s+2.5-i)/2.5))}}
    const mk=mark.get(i);if(mk){const l=at(i,mk.sg*SLPH,SLR+.1),bp=V.add(l.p,V.mul(l.ub,.15)),out=V.nrm([l.sb[0]*mk.sg,0,l.sb[2]*mk.sg]),gold=mk.j>=N?'#7ff0ff':'#ffd166';
      m.box(bp[0],bp[1]+.6,bp[2],.06,.6,.06,'#ffffff');const top=[bp[0],bp[1]+1.25,bp[2]];m.tri(V.add(top,V.mul(l.t,-.55)),V.add(top,V.mul(l.t,.55)),V.add(top,V.mul(out,1.2)),[0,1,0],gold);
      m.tri(V.add(V.add(top,[0,-.35,0]),V.mul(l.t,-.4)),V.add(V.add(top,[0,-.35,0]),V.mul(l.t,.4)),V.add(V.add(top,[0,-.35,0]),V.mul(out,.9)),[0,1,0],shade(gold,-.2))}}
  for(let i=0;i<N-2;i++){const ft=FC[i];
    if(ft===2&&i%3===0){flat(i,i+.5,-.35,.35,'#e8fbff',.06);flat(i+.5,i+1.2,-.12,.12,'#9be7ff',.07)}
    if(ft===5&&i%5===0){const a=at(i,-1.1),b=at(i,1.1),c=at(i+1.2,1.1),d=at(i+1.2,-1.1),mid0=at(i+.6,-1.1),mid1=at(i+.6,1.1),h=.35;
      m.quad(a.p,V.add(mid0.p,V.mul(mid0.n,h)),V.add(mid1.p,V.mul(mid1.n,h)),b.p,'#e8fbff',a.n);m.quad(V.add(mid0.p,V.mul(mid0.n,h)),d.p,c.p,V.add(mid1.p,V.mul(mid1.n,h)),'#bdefff',a.n)}}
  /* 大碗公：碗面、碗外殼、白邊、支柱；滑道切進來的地方留一個開口 */
  for(const b of G.bowls){const NR=20,NA=56,f=(k,q,o)=>{const a=q/NA*6.283,ro=SLB.h+(SLB.R-SLB.h)*k/NR,sl=(slBowlH(ro+.05)-slBowlH(ro-.05))*10,nn=V.nrm([-Math.cos(a)*sl,1,-Math.sin(a)*sl]),p=[b.x+Math.cos(a)*ro,b.y+slBowlH(ro),b.z+Math.sin(a)*ro];return{p:o?V.sub(p,V.mul(nn,.25)):p,n:o?V.mul(nn,-1):nn}};
    const open=(k,q)=>{const p=f(k+.5,q+.5).p,dx=p[0]-b.px,dz=p[2]-b.pz,al=dx*b.ex+dz*b.ez,la=Math.abs(-dx*b.ez+dz*b.ex),ro=SLB.h+(SLB.R-SLB.h)*(k+.5)/NR;return al<.5&&al>-9&&la<2.5&&ro>SLB.in-.4};
    for(let q=0;q<NA;q++){for(let k=0;k<NR;k++){if(open(k,q))continue;const A=f(k,q),B=f(k+1,q),C=f(k+1,q+1),D=f(k,q+1),wet=k<NR-3,sw=((q+k*2)>>2)%2;
        m.quad(A.p,B.p,C.p,D.p,wet?(sw?'#46c8f6':'#5ad3fb'):((q>>2)%2?'#ff7aa8':'#ffffff'),A.n,B.n);const a=f(k,q,1),e=f(k+1,q,1),c=f(k+1,q+1,1),d=f(k,q+1,1);m.quad(a.p,e.p,c.p,d.p,(q>>2)%2?'#e8578c':'#ff9a3c',a.n,e.n)}
      if(!open(NR-1,q)){const A=f(NR,q),B=f(NR,q+1),a=f(NR,q,1),c=f(NR,q+1,1),up=[0,.12,0];m.quad(V.add(A.p,up),V.add(B.p,up),V.add(c.p,up),V.add(a.p,up),'#ffffff',[0,1,0]);m.quad(A.p,B.p,V.add(B.p,up),V.add(A.p,up),'#ffffff',A.n)}}
    m.torus(b.x,b.y+.02,b.z,SLB.h,.16,'#ffd166',24,6);
    for(let q=0;q<8;q++){const a=q/8*6.283+.2,x=b.x+Math.cos(a)*(SLB.R-.8),z=b.z+Math.sin(a)*(SLB.R-.8),h=b.y+slBowlH(SLB.R-.8)-.4;if(Math.hypot(x,z)<SLPOOL+2||G.near(x,z,j=>P[j][1]<h&&Math.hypot(P[j][0]-x,P[j][2]-z)<3.4))continue;m.box(x,h/2,z,.3,h/2,.3,'#e9eef5')}}
  /* 支柱：下面沒有別的滑道才立 */
  for(let i=4;i<N-6;i+=7){if(gap[i]||FC[i]===6||FC[i]===7||G.bowls.some(b=>P[i][1]>b.y&&Math.hypot(P[i][0]-b.x,P[i][2]-b.z)<SLB.R+1))continue;const b=V.sub(P[i],V.mul(Ub[i],.3)),x=b[0],z=b[2];if(Math.hypot(x,z)<SLPOOL+2)continue;
    if(G.near(x,z,j=>P[j][1]<b[1]-1.5&&Math.hypot(P[j][0]-x,P[j][2]-z)<3.6))continue;
    m.beam([x,0,z],[x,b[1]-.9,z],.24,'#e9eef5',8);m.cone(x,0,z,.9,.55,.35,'#b9b4aa',8);for(const k of[-1,1])m.beam([x,b[1]-1.6,z],V.add(b,V.mul(Sb[i],k*1.1)),.13,'#c9d4e4',5);for(let yy=6;yy<b[1]-2;yy+=9)m.cone(x,yy,z,.36,.36,.22,'#a9b8ce',8)}
  /* 起點高塔 */
  {const p=P[0],t=T[0],c=V.sub(p,V.mul(t,3)),h=p[1]-.4,X=c[0],Z=c[2],w=2.3,cr=[[-w,-w],[w,-w],[w,w],[-w,w]],st=5,nl=Math.max(1,Math.round(h/st)),dh=h/nl;
    cr.forEach(([a,b])=>{m.beam([X+a,0,Z+b],[X+a,h,Z+b],.2,'#eef3fa',8);m.cone(X+a,0,Z+b,.8,.5,.5,'#b9b4aa',8)});
    for(let y=0;y<nl;y++){const y0=y*dh,y1=y0+dh;cr.forEach(([a,b],k)=>{const[e,f]=cr[(k+1)%4];m.beam([X+a,y1,Z+b],[X+e,y1,Z+f],.12,'#ff7aa8',5);m.beam([X+a,y?y0:.4,Z+b],[X+e,y1,Z+f],.07,'#c3cfdf',4);m.beam([X+e,y?y0:.4,Z+f],[X+a,y1,Z+b],.07,'#c3cfdf',4)});
      /* 繞著爬的樓梯：一層一段 */
      const[a,b]=cr[y%4],[e,f]=cr[(y+1)%4],o=.62,L=q=>[X+(a+(e-a)*q)*o,y0+dh*q,Z+(b+(f-b)*q)*o];for(let q=0;q<9;q++){const u=L((q+.5)/9);m.box(u[0],u[1],u[2],.42,.05,.42,'#dfe7f2')}}
    m.box(X,h+.2,Z,3.4,.2,3.4,'#f3f6fb');m.box(X,h+.02,Z,3.5,.1,3.5,'#ff7aa8');
    for(const k of[-1,1]){for(let q=0;q<5;q++)m.beam([X+k*3.2,h+.3,Z-3.2+q*1.6],[X+k*3.2,h+1.5,Z-3.2+q*1.6],.06,'#ffffff',5);for(const y of[.9,1.5])m.beam([X+k*3.2,h+y,Z-3.2],[X+k*3.2,h+y,Z+3.2],.07,'#ffffff',5)}}
  slScape(m,G,n);
  return{m,at};
}
/* 滑道外面的樂園：泳池平台、陽傘躺椅、更衣亭、遊客、步道、樹林、遠山 */
function slScape(m,G,n){const P=G.P,r=rng(n*31+7),R0=SLPOOL,pt=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d],low=(x,z,h)=>!G.near(x,z,j=>P[j][1]<h),pick=a=>a[r()*a.length|0];
  m.disc(0,0,0,0,330,'#6cc46a',64);
  m.disc(0,.05,0,R0,R0+11,'#ece5d8',64);for(const d of[3.6,7.3,10.8])m.disc(0,.07,0,R0+d,R0+d+.22,'#c9bda6',64);m.disc(0,.08,0,R0,R0+.7,'#ffffff',64);m.disc(0,.09,0,R0+.7,R0+.95,'#3aa8d8',64);
  m.disc(0,.03,0,0,R0,'#2fb8ef',48);m.disc(0,.035,0,0,R0*.55,'#4fd0fa',32);
  for(let k=0;k<26;k++){const[x,z]=pt(k/26*6.283,R0-1.3);m.sphere(x,.1,z,.26,.22,.26,k%2?'#ff6f61':'#ffffff',6)}
  const SKN=['#ffd9b8','#e8b48a','#b87848','#7a4a2c'],CL=['#ff5a6e','#ffc83a','#3a8aff','#ff8a3a','#a86aff','#f4f4f4','#ff7ac0'],HR=['#2a1c14','#5a3820','#15121a','#8a5a2a'];
  /* 遊客：站著、坐著、躺在躺椅上 */
  const man=(x,z,a,y,ly)=>{const c=pick(CL),k=pick(SKN),h=pick(HR),s=.9+r()*.2,q=(u,v,w)=>[x+(Math.cos(a)*u-Math.sin(a)*w)*s,y+v*s,z+(Math.sin(a)*u+Math.cos(a)*w)*s];
      if(ly){m.beam(q(0,.1,.1),q(0,.32,-.55),.2,c,6);m.beam(q(-.1,.1,.1),q(-.12,.08,.95),.085,k,5);m.beam(q(.1,.1,.1),q(.12,.08,.95),.085,k,5);const e=q(0,.5,-.82);m.sphere(...e,.17,.17,.17,k,7);m.sphere(e[0],e[1]+.05,e[2],.18,.16,.18,h,6);return}
      for(const u of[-.11,.11])m.beam(q(u,0,0),q(u*.9,.82,0),.085,k,5);m.beam(q(0,.7,0),q(0,.92,0),.2,c,7);m.beam(q(0,.9,0),q(0,1.38,0),.19,r()<.5?c:k,7);const up=r()<.3;for(const u of[-1,1])m.beam(q(u*.22,1.34,0),q(u*(up?.38:.3),up?1.85:.82,up?0:.06),.06,k,5);const e=q(0,1.62,0);m.sphere(...e,.17,.19,.17,k,7);m.sphere(e[0],e[1]+.06,e[2],.19,.17,.19,h,6)};
  /* 陽傘：八片布，一片一色 */
  const para=(x,z,c)=>{m.beam([x,0,z],[x,2.7,z],.05,'#e8e2d4',5);for(let k=0;k<8;k++){const a=k/8*6.283,b=(k+1)/8*6.283,A=[x+Math.cos(a)*1.5,2.25,z+Math.sin(a)*1.5],B=[x+Math.cos(b)*1.5,2.25,z+Math.sin(b)*1.5];m.tri([x,2.85,z],A,B,null,k%2?c:'#fffaf0');m.quad(A,B,[B[0],2.05,B[2]],[A[0],2.05,A[2]],k%2?c:'#fffaf0')}m.sphere(x,2.9,z,.08,.08,.08,c,5)};
  const bed=(x,z,a,c)=>{const q=(u,y,w)=>[x+Math.cos(a)*u-Math.sin(a)*w,y,z+Math.sin(a)*u+Math.cos(a)*w];for(const u of[-.3,.3]){m.beam(q(u,0,.8),q(u,.34,.8),.04,'#f4f0e6',4);m.beam(q(u,0,-.3),q(u,.34,-.3),.04,'#f4f0e6',4)}m.quad(q(-.34,.36,.95),q(.34,.36,.95),q(.34,.36,-.35),q(-.34,.36,-.35),c,[0,1,0]);m.quad(q(-.34,.36,-.35),q(.34,.36,-.35),q(.34,.82,-.95),q(-.34,.82,-.95),c)};
  const palm=(x,z,h)=>{const b=(r()-.5)*1.6,e=(r()-.5)*1.6;let p=[x,0,z];for(let k=1;k<=5;k++){const u=k/5,q=[x+b*u*u,h*u,z+e*u*u];m.beam(p,q,.24-.02*k,k%2?'#9a7048':'#86603c',7);p=q}
      for(let k=0;k<9;k++){const a=k/9*6.283+r()*.4,L=2.3+r()*.7,dx=Math.cos(a),dz=Math.sin(a),ry=.5+r()*.5,f=(u,w)=>[p[0]+dx*L*u-dz*w,p[1]+ry*Math.sin(u*2.2)-u*u*1.5,p[2]+dz*L*u+dx*w];for(let i=0;i<3;i++){const u=i/3,v=(i+1)/3,w=.38*Math.sin(u*2.6+.35),t=.38*Math.sin(Math.min(3.1,v*2.6+.5)),c=k%2?'#3c9a48':'#2f8a40';for(const s of[-1,1])m.quad(f(u,0),f(v,0),V0(f(v,s*t),-.18),V0(f(u,s*w),-.18),c)}}
      for(let k=0;k<3;k++)m.sphere(p[0]+Math.cos(k*2.1)*.22,p[1]-.2,p[2]+Math.sin(k*2.1)*.22,.15,.17,.15,'#6a4424',5)};
  const V0=(p,y)=>[p[0],p[1]+y,p[2]];
  const dd=m.dd=[],nt=()=>m.P.length/9;dd.push([nt()]);
  for(let k=0;k<22;k++){const a=k/22*6.283+.1,[x,z]=pt(a,R0+5.5);if(!low(x,z,5))continue;const c=CL[k%5],f=a+Math.PI/2;para(x,z,c);for(const u of[-1,1]){const[bx,bz]=pt(a+u*.055,R0+4.6);bed(bx,bz,f,pick(['#ffffff','#bfe6ff','#ffe3b0']));if(r()<.6)man(bx,bz,f,.36,1)}}
  for(let k=0;k<46;k++){const[x,z]=pt(r()*6.283,R0+(k<14?1.6:7.6)+r()*2.6);if(low(x,z,3.5))man(x,z,r()*6.283,.05)}
  for(let k=0;k<12;k++){const[x,z]=pt(r()*6.283,R0*(.25+r()*.6));if(!low(x,z,4))continue;const c=pick(CL);m.torus(x,.16,z,.55,.2,c,12,6);m.sphere(x,.42,z,.17,.19,.17,pick(SKN),7);m.sphere(x,.5,z,.18,.15,.18,pick(HR),6)}
  dd[0].push(nt());
  for(let k=0;k<20;k++){const[x,z]=pt(k/20*6.283,R0+12.6);if(low(x,z,9))palm(x,z,4.6+r()*1.8)}
  /* 更衣亭、點心攤 */
  for(let k=0;k<9;k++){const a=k/9*6.283+.3+r()*.25,d=R0+17+r()*5,[x,z]=pt(a,d);if(!low(x,z,7))continue;const c=CL[k%7];m.box(x,1.25,z,1.9,1.25,1.5,'#fbf3e4');m.box(x,.15,z,2.05,.15,1.65,'#a89c88');m.box(x,1.1,z,.55,1.1,1.53,'#5a86a8');for(const s of[-1,1]){m.box(x+s*1.2,1.5,z,.35,.4,1.53,'#8fd0ee')}
      for(const[s,w]of[[1,0],[-1,0]])m.quad([x-2.3,2.4,z+s*2],[x+2.3,2.4,z+s*2],[x+2.3,3.7,z],[x-2.3,3.7,z],c);for(const s of[-1,1])m.tri([x+s*1.9,2.5,z-1.6],[x+s*1.9,2.5,z+1.6],[x+s*1.9,3.55,z],[s,0,0],'#fbf3e4')}
  /* 步道：從泳池往外散開 */
  for(let k=0;k<5;k++){const a=k/5*6.283+r()*.6,w=1.3;let q=null;const f=r()*6;for(let d=R0+10.6;d<150;d+=5){const b=a+Math.sin(d*.03+f)*.28,[x,z]=pt(b,d),L=[x-Math.sin(b)*w,.05,z+Math.cos(b)*w],O=[x+Math.sin(b)*w,.05,z-Math.cos(b)*w];if(q)m.quad(q[0],q[1],O,L,'#e6dcc8',[0,1,0]);q=[L,O]}}
  /* 樹林：成團長，近的疏、遠的密 */
  const leaf=(x,z,s)=>{const c=pick(['#2f8a3c','#3f9c40','#56a83c','#2a7a44','#74b03e']),h=s*(1.1+r()*.5);m.beam([x,0,z],[x,h+s*.4,z],.13*s,'#7a5638',6);const a=r()*6.283;for(let k=0;k<4;k++){const b=a+k*2.09,d=k<3?s*.62:0;m.sphere(x+Math.cos(b)*d,h+(k<3?s*(.55+r()*.35):s*1.35),z+Math.sin(b)*d,s*(.82+r()*.2),s*(.72+r()*.15),s*(.82+r()*.2),shade(c,k<3?-.08+r()*.08:.1),6)}};
  const fir=(x,z,s)=>{const c=pick(['#1f6a3c','#2a7a46','#256048']);m.beam([x,0,z],[x,s,z],.13*s,'#6a4a30',6);for(let k=0;k<4;k++){const y=s*(.55+k*.72),R=s*(1.15-k*.25),H=s*1.15,a=r()*6.283;for(let q=0;q<9;q++){const b=a+q/9*6.283,e=b+.349,d=b-.349,p=[x+Math.cos(b)*R,y-.14*s,z+Math.sin(b)*R],u=[x+Math.cos(d)*R*.66,y+.12*s,z+Math.sin(d)*R*.66],v=[x+Math.cos(e)*R*.66,y+.12*s,z+Math.sin(e)*R*.66];m.tri([x,y+H,z],u,p,null,shade(c,.03*k));m.tri([x,y+H,z],p,v,null,shade(c,.05+.03*k))}}};
  for(let k=0;k<80;k++){const[cx,cz]=pt(r()*6.283,50+Math.sqrt(r())*122),t=r()<.5,N=3+r()*5|0;for(let i=0;i<N;i++){const x=cx+(r()-.5)*15,z=cz+(r()-.5)*15;if(Math.hypot(x,z)<48||G.near(x,z,()=>true))continue;(t?leaf:fir)(x,z,1.5+r()*1.5)}}
  dd.push([nt()]);
  for(let k=0;k<70;k++){const[x,z]=pt(r()*6.283,R0+15+r()*60);if(!low(x,z,3))continue;const s=.5+r()*.6,c=pick(['#3c9440','#4fa544']);m.sphere(x,s*.5,z,s*1.1,s*.8,s,c,7);if(r()<.5)for(let q=0;q<5;q++)m.sphere(x+(r()-.5)*s*1.5,s*(.75+r()*.45),z+(r()-.5)*s*1.5,.1,.1,.1,pick(['#ff7ab0','#fff0f4','#ffd23a']),4)}
  dd[1].push(nt());
  /* 遠山：一圈高低起伏的山脊 */
  const g=[];for(let i=0;i<4096;i++)g.push(r());const ns=(x,y,w)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,h=y-Y,u=f*f*(3-2*f),v=h*h*(3-2*h),q=(a,b)=>g[((a%w+w)%w*37+b*131)&4095];return(q(X,Y)*(1-u)+q(X+1,Y)*u)*(1-v)+(q(X,Y+1)*(1-u)+q(X+1,Y+1)*u)*v};
  const A=120,B=11,H=(i,j)=>{const u=i/A,d=j/(B-1);let a=0,k=.55,w=9;for(let o=0;o<4;o++){a+=k*(1-Math.abs(ns(u*w,d*w*.28+o*7,w)*2-1));w*=2;k*=.5}return Math.pow(Math.min(1,d*1.35),1.5)*Math.pow(a,2.3)*105*(.45+.75*ns(u*7,40,7))-(j?0:1)},
    vt=(i,j)=>{const a=i/A*6.283,d=182+j/(B-1)*130;return[Math.cos(a)*d,H((i+A)%A,j),Math.sin(a)*d]},nr=(i,j)=>{const V=S3.V,n=V.nrm(V.cross(V.sub(vt(i,Math.min(B-1,j+1)),vt(i,Math.max(0,j-1))),V.sub(vt(i+1,j),vt(i-1,j))));return n[1]<0?V.mul(n,-1):n};
  for(let i=0;i<A;i++)for(let j=0;j<B-1;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],c=S3.rgb('#7ab088');for(const k of[0,1,2,0,2,3]){m.P.push(...vt(...q[k]));m.N.push(...nr(...q[k]));m.C.push(...c)}}}
function slRiderMesh(){const t=slMeshBuilder(),h=slMeshBuilder();
  t.torus(0,.28,0,.62,.24,'#ffffff');t.sphere(0,.62,.08,.32,.38,.3,'#e6e6e6',10);t.box(.36,.6,-.05,.08,.08,.28,'#dddddd');t.box(-.36,.6,-.05,.08,.08,.28,'#dddddd');
  h.sphere(0,1.12,0,.26,.26,.26,'#ffd9b8',14);
  /* v59 臉部細節：眼白、瞳孔、反光、眉毛、鼻子、嘴、耳朵、蓬鬆頭髮、泳鏡、手腳 */
  [1,-1].forEach(k=>{h.sphere(k*.095,1.16,-.205,.07,.08,.04,'#ffffff',8);h.sphere(k*.095,1.155,-.24,.042,.05,.02,'#1a1a2a',6);h.sphere(k*.08,1.175,-.255,.015,.015,.01,'#ffffff',4);
    h.box(k*.1,1.255,-.22,.06,.014,.012,'#3a2418');h.sphere(k*.255,1.12,0,.05,.075,.05,'#f4c8a0',6);
    h.sphere(k*.4,.78,-.22,.075,.075,.075,'#ffd9b8',6);h.sphere(k*.2,.5,-.6,.08,.06,.12,'#ffd9b8',6)});
  h.sphere(0,1.1,-.26,.035,.035,.03,'#f0b890',6);h.box(0,1.03,-.24,.06,.012,.01,'#a03a3a');h.sphere(0,1.02,-.245,.035,.018,.01,'#ff7a8a',5);
  h.sphere(0,1.3,.04,.26,.13,.26,'#5a3a2a',10);h.sphere(.12,1.36,-.08,.1,.08,.1,'#6a4630',6);h.sphere(-.13,1.35,-.05,.1,.08,.1,'#4a2e20',6);h.sphere(0,1.27,.2,.18,.12,.1,'#5a3a2a',8);
  h.box(0,1.215,-.05,.27,.025,.22,'#2a2a3a');[1,-1].forEach(k=>h.sphere(k*.1,1.215,-.25,.065,.045,.02,'#5fd8ff',6));
  const g=slMeshBuilder();g.torus(0,0,0,1,.12,'#ffffff',24,4);return{t,h,g}}

const slide={id:'slide',cat:'act',name:'水上滑道',color:'#4cc9f0',desc:'3D 高塔滑水道：從塔頂一路往下滑，每關賽道都不一樣：直衝、S 彎、髮夾彎、駝峰、斷軌飛越、大碗公、大迴圈、隧道…。陡的地方會加速，平的地方會減速。左右拖動控制位置，速度太快過彎會被甩出滑道。飛出去後一樣能拖動控制方向（有慣性也會被重力往下拉）：落在下面那層滑道就是抄捷徑，掉進中央泳池直接抵達終點，掉在地上就摔落。金色小旗是可以跳的捷徑點。從側面撞對手能把他擠出滑道。前三名過關。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M30 10C60 24 16 44 46 66" fill="none" stroke="#4cc9f0" stroke-width="14" stroke-linecap="round"/><circle cx="38" cy="38" r="5" fill="#ffd166"/>',
  start(n,el,ui){
    const fc=FREE.run('slide');if(fc)n=fc.v;const G=slGen(n),{N,P,T,S,Sb,Ub,K,SL,gap,kick,pad,mark,hit}=G,{M,V}=S3;
    el.innerHTML='<div class="sl3"><canvas class="gl"></canvas><canvas class="ov"></canvas><button type="button" class="sldiff"></button></div>';
    const wrap=el.firstChild,dbtn=wrap.querySelector('.sldiff'),cv=wrap.querySelector('.gl'),ov=wrap.querySelector('.ov'),ox=ov.getContext('2d');
    const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});
    if(!gl){el.innerHTML='<p style="padding:20px">這台裝置不支援 3D 畫面（WebGL）。</p>';return{}}
    gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.enable(gl.DEPTH_TEST);
    const PR=GX12.on()?GX12.prog3(gl,'slide'):S3.prog(gl,S3.VS,S3.FS),W3=slWorld(G,n),at=W3.at,world=slChunks(gl,W3.m),RM=slRiderMesh(),mT=slUpload(gl,RM.t),mH=slUpload(gl,RM.h),mG=slUpload(gl,RM.g),SKY=PR.fx?(()=>{const q=slMeshBuilder();q.sphere(0,0,0,1,1,1,'#ffffff',24);return slUpload(gl,q)})():null;
    let W=1,H=1,dpr=QG.dpr();
    function resize(){dpr=QG.dpr();const r=wrap.getBoundingClientRect();W=Math.max(10,r.width);H=Math.max(10,r.height);cv.width=ov.width=Math.round(W*dpr);cv.height=ov.height=Math.round(H*dpr)}
    /* 參賽者 */
    const TR=[['小弱',n<10?1.2:1.12,5,1.6,.8],['中等',1,11,3.2,1],['強敵',.9-Math.min(.06,n*.001),19,5,1.5]],BTt=n<10?[0,0,0,1,1]:n<20?[0,0,1,1,2]:n<40?[0,1,1,2,2]:[1,1,2,2,2],BN=['咕嚕','阿肥','焰焰','金金','小藍'],BC=['#ff6f61','#8ac926','#b388ff','#ffd166','#4cc9f0'];
    const DIF=(()=>{const v=+localStorage.getItem('puzzlebox.slidediff');return v>=0&&v<=2&&localStorage.getItem('puzzlebox.slidediff')!==null?v:1})(),DN=['簡單','普通','困難'];
    const mk=(o)=>Object.assign({s:1,phi:0,phv:0,v:4,air:null,dead:0,fin:0,lastS:1,pd:-1,kk:-1,plan:null,lane:0,boost:0,inv:0,spin:0},o);
    /* 新賽道可抄的近路比螺旋塔少，後面關卡的對手改成滑得更快來補難度 */
    TR.forEach(x=>x[1]*=(1+Math.max(0,.16-n*.0032))*(1-Math.max(0,Math.min(.17,.05+(n-50)*.0008))*(n>=50?1:0))*[1.12,1,.95][DIF]);const me=mk({me:1,nm:'你',col:'#ff9fd2',tier:1,cd:1,phi:0});
    const bots=BTt.map((t,i)=>mk({nm:TR[t][0]+'・'+BN[i],col:BC[i],tier:t,cd:TR[t][1],kp:TR[t][2],kd:TR[t][3],wt:TR[t][4],phi:[-.9,.9,-.9,0,.9][i],s:[4,4,1.5,1.5,1.5][i],lane:[-.5,-.25,.25,.5,0][i]}));
    const all=[me,...bots];me.s=4;dbtn.textContent=`難度：${DN[DIF]} ↻`;dbtn.onclick=()=>{localStorage.setItem('puzzlebox.slidediff',String((DIF+1)%3));play(slide,n)};
    /* 對手個性：穩健（從不抄捷徑）、看心情、愛冒險；至少一個穩健 */{const pr=rng(n*71+5),ps=bots.map(()=>pr()<.34?0:pr()<.55?1:2);ps[Math.floor(pr()*5)]=0;bots.forEach((b,i)=>{b.pers=ps[i]})}
    const HEART0=Math.max(1,(n<10?3:n<30?2:1)+[1,0,-1][DIF]);let hearts=HEART0,finCnt=0,t=0,done=false,ko=0,shortN=0,raf=0,lastT=0,gone=false,steer=0,msg=[],respawnT=0,endT=0;
    const toast=(s,c='#fff',z=22)=>{const o=msg.find(m=>m.s===s);if(o){o.t=1.6;return}msg.push({s,c,z,t:1.6})};
    /* 物理 */
    const gfrom=R=>{const i=Math.max(0,Math.min(N-2,Math.floor(R.s)));return i};
    function launch(R,extra){const i=gfrom(R),a=at(R.s,R.phi),cs=V.add(V.mul(Sb[i],Math.cos(R.phi)),V.mul(Ub[i],Math.sin(R.phi)));
      const v=V.add(V.add(V.mul(T[i],R.v),V.mul(cs,R.phv*SLR*.8)),extra||[0,0,0]);if(R.me&&!extra){v[0]*=.78;v[2]*=.78}R.air={p:V.add(a.p,V.mul(a.n,.3)),v,t:0,from:R.s,slow:R.me&&!extra?1:0};R.spin=0;
      if(R.plan&&!R.me){const A=R.air,tg=R.plan.j>=N?[0,0,0]:V.add(P[R.plan.j],V.mul(Ub[R.plan.j],.4)),dy=A.p[1]-tg[1],tf=(A.v[1]+Math.sqrt(Math.max(0,A.v[1]*A.v[1]+2*SLG*Math.max(.1,dy))))/SLG,miss=br()<[.4,.15,.05][R.tier]?1.35:1;
        const want=[(tg[0]-A.p[0])/tf*miss,(tg[2]-A.p[2])/tf*miss],dv=[want[0]-A.v[0],want[1]-A.v[2]],l=Math.hypot(...dv),k=Math.min(1,12/(l||1));A.v[0]+=dv[0]*k;A.v[2]+=dv[1]*k;R.plan.go=1}
      if(R.me){beep(660,0.15,'sine',0.05);if(!extra)toast('飛出滑道！拖動控制方向','#fff',19)}}
    function land(R,h){const from=R.air.from;R.air=null;R.s=h.i;R.phi=Math.max(-SLPH+.05,Math.min(SLPH-.05,h.phi));R.phv=0;R.pi=Math.floor(h.i);R.kk=-1;R.v=Math.max(5,R.v*.85);R.lastS=R.s;R.plan=null;
      if(R.me){const gain=Math.round(R.s-from);beep(520,0.1,'sine',0.05);const b=wrap.getBoundingClientRect();FX.burst(b.left+W/2,b.top+H*.62,'#9be7ff',14);
        if(gain>40){shortN++;toast(`抄捷徑！+${gain} 公尺`,'#ffd166',26);beep(1175,0.15,'sine',0.06,.08)}else if(gain<-5)toast(`掉回後面了 ${gain} 公尺`,'#ff9f40',20);else toast('落回滑道','#9be7ff',18)}}
    function die(R){R.air=null;R.kk=-1;if(R.me){hearts--;beep(150,0.4,'sine',0.07);const b=wrap.getBoundingClientRect();FX.burst(b.left+W/2,b.top+H*.6,'#ff6f61',18);
        if(hearts<=0){R.dead=1;endT=1.2;JOY.pop('摔落地面！','#ff6f61','沒有命了');return}R.dead=2;respawnT=1.8;JOY.pop('摔落地面！','#ff6f61',`剩 ${hearts} 條命，從剛剛的滑道重來`)}
      else{R.dead=1;if(Math.abs(R.s-me.s)<120)toast(`${R.nm} 摔落出局`,'#ff8fa3',17)}}
    function finish(R,how){R.fin=++finCnt;R.air=null;
      if(R.me){winFxSlide(how)}else if(finCnt<=3&&!me.fin)toast(`${R.nm} 第 ${R.fin} 名抵達`,'#9be7ff',16)}
    function winFxSlide(how){const p=me.fin;done=true;if(fc)fc.sc=[p,Math.round((t-3)*10)];const b=wrap.getBoundingClientRect();FX.burst(b.left+W/2,b.top+H*.55,'#7ff0ff',30);
      const extra=(how==='jump'?'直接跳進終點泳池！':'')+(shortN?`抄捷徑 ${shortN} 次`:'')+(ko?`・撞出 ${ko} 人`:'');
      if(p<=3){if(how==='jump')JOY.pop('直接跳進終點！','#7ff0ff','從空中飛進泳池');setTimeout(()=>{if(!gone){winFx();ui.win(p===1?3:2,`第 ${p} 名抵達終點`+(extra?'，'+extra:''))}},how==='jump'?900:300)}
      else setTimeout(()=>{if(!gone)ui.lose(`第 ${p} 名`,'要前三名才過關，試試抄捷徑！')},500)}
    function ride(R,dt,ctl){
      let i=gfrom(R);
      if(R.s>=N-1.6){R.v=Math.min(R.v,7);launch(R,[0,2,0]);return}
      if(gap[i]){launch(R,[0,0,0]);return}
      /* 速度快時一格畫面會跨過好幾公尺，所以往回看有沒有跨過起飛點 */
      let ki=-1;for(let k=Math.max(0,Math.min(i,(R.pi===undefined?i:R.pi)+1));k<=i;k++)if(kick[k]&&R.kk!==k&&(kick[k]>1||Math.abs(R.phi)<.9)){ki=k;break}R.pi=i;
      if(ki>=0){i=ki;R.kk=i;R.s=Math.max(i,Math.min(R.s,i+.99));
        if(kick[i]===3){const j=G.KT.get(i),p0=at(R.s,R.phi).p,q=V.add(P[j],V.mul(Ub[j],.2)),tu=Math.sqrt(2*Math.max(1,p0[1]-q[1])/SLG);R.air={p:p0,v:[(q[0]-p0[0])/tu,0,(q[2]-p0[2])/tu],t:0,from:R.s,hole:1};R.v=11;R.phi=0;R.phv=0;R.spin=0;if(R.me){toast('從碗底掉下去！','#9be7ff',24);beep(392,0.25,'sine',0.05)}return}
        let j;if(kick[i]===2)j=G.KT.get(i);else j=Math.min(N-2,i+Math.round(R.v*.8));
        const p0=at(R.s,R.phi).p,dh=Math.hypot(P[j][0]-p0[0],P[j][2]-p0[2]),vm=(G.KV0.get(i)||0)*(n<30?.3:.55),tu=kick[i]===2?dh/Math.max(R.v,vm,9):dh/R.v*1.15,tf=kick[i]===2?(R.v<vm?dh/R.v:tu):dh/R.v,vy=(P[j][1]+.2-p0[1]+.5*SLG*tu*tu)/tu;R.air={p:V.add(p0,V.mul(Ub[i],.3)),v:[(P[j][0]-p0[0])/tf,vy,(P[j][2]-p0[2])/tf],t:0,from:R.s};R.spin=0;if(R.me){toast(kick[i]===2?'斷軌飛越！':'飛躍跳台！','#9be7ff',24);beep(784,0.1,'sine',0.05)}return}
      if(pad[i]&&R.pd!==i){const pp=pad[i];if(pp===1&&Math.abs(R.phi)<.6){R.pd=i;R.v=Math.min(36,R.v+8);R.boost=1.2;if(R.me){toast('加速！','#ffd166',22);beep(1175,0.12,'sine',0.05)}}
        else if(Math.abs(pp)===2&&R.phi*Math.sign(pp)>.05){R.pd=i;R.v*=.58;if(R.me){toast('逆流減速！','#ff4d5e',20);beep(160,0.2,'square',0.05)}}}
      const ft=G.FT[i];if(R.me&&ft!==R.lf){R.lf=ft;const FN=['','進入隧道！','上坡水上雲霄：噴射水柱推你上坡','垂直落體！','龍捲漏斗：沿著高牆左右甩','激流波浪段：小心被彈飛','大碗公！往裡面拖會比較快掉下去','大迴圈！'];if(ft&&FN[ft]){toast(FN[ft],ft===3||ft===7?'#ff9fd2':'#9be7ff',ft===2||ft>=4&&ft<7?18:24);beep(880,0.1,'sine',0.05)}}
      if(R.me){const lb=G.lab[i];if(lb&&lb!==R.lb)toast(lb===1?'直衝滑道！':'駝峰波浪！','#9be7ff',22);R.lb=lb}
      if(ft===2)R.v+=24*dt;
      if(ft===7&&R.v<15.5)R.v=Math.min(15.5,R.v+60*dt);
      /* 大碗公：靠裡面的圈比較短，會比較快轉到洞口；太快會被甩向碗邊 */
      if(ft===6){const b=G.BW[i],ro=Math.max(SLB.h+.4,Math.min(SLB.R-.5,G.RO[i]-b.d*R.phi*SLR)),sl=(slBowlH(ro+.05)-slBowlH(ro-.05))*10;R.phv+=((-b.d*(R.v*R.v/ro-SLGA*sl)*.12-R.phi*3)/SLR+(ctl||0))*dt;R.phv*=Math.exp(-2.2*dt);R.phi=Math.max(-1,Math.min(1,R.phi+R.phv*dt));if(ro>SLB.R-.6||ro<SLB.h+.5)R.phv*=.5;
        R.v+=(1.2-.0062*R.cd*R.v*R.v)*dt;R.v=Math.max(9,Math.min(20,R.v));R.s+=R.v*dt*Math.max(.7,Math.min(1.5,G.RO[i]/ro));R.lastS=R.s;R.boost=Math.max(0,R.boost-dt);if(R.inv>0)R.inv-=dt;return}
      if(ft===5&&i%5===0&&R.bp!==i&&R.v>12){R.bp=i;launch(R,V.mul(Ub[i],2.5+R.v*.08));return}
      const sb=Sb[i],ub=Ub[i],c=Math.cos(R.phi),s=Math.sin(R.phi);
      const aphi=(-SLGA*(c*sb[1]+s*ub[1])+R.v*R.v*K[i]*(c*V.dot(S[i],sb)+s*V.dot(S[i],ub))-Math.max(-7,R.v*R.v*G.KV[i])*(c*V.dot(G.U[i],sb)+s*V.dot(G.U[i],ub)))/SLR;
      R.phv+=aphi*dt;if(ctl)R.phv+=ctl*dt;R.phv*=Math.exp(-1.3*dt);R.phi+=R.phv*dt;
      R.v+=(-14*T[i][1]-.0062*R.cd*R.v*R.v*(i>N-40?3:1)-.25)*dt;R.v=Math.max(3,R.v);R.boost=Math.max(0,R.boost-dt);
      R.s+=R.v*dt/SL[i];R.lastS=R.s;
      if(R.inv>0){R.phi=Math.max(-1.2,Math.min(1.2,R.phi));R.inv-=dt}
      if(ft===7)R.phi=Math.max(-1.1,Math.min(1.1,R.phi));if(ft===1){if(Math.abs(R.phi)>2.75){R.phi=Math.sign(R.phi)*2.75;R.phv*=-.4}}else if(Math.abs(R.phi)>G.PH[i])launch(R);}
    function fly(R,dt,acc){const A=R.air;A.t+=dt;if(acc){A.v[0]+=acc[0]*dt;A.v[2]+=acc[2]*dt}A.v[1]-=SLG*dt;A.v=V.mul(A.v,Math.exp(-.05*dt));if(A.slow){const q=Math.exp(-.35*dt);A.v[0]*=q;A.v[2]*=q}A.p=V.add(A.p,V.mul(A.v,dt));R.spin+=dt;
      if(A.t>.12){const h=hit(A.p,A.v,A.hole);if(h){if(h.pool)finish(R,'jump');else if(h.ground)die(R);else land(R,h)}}
      if(R.air&&(A.t>9||A.p[1]<-2))die(R)}
    /* 預測落點（不再操控的話） */
    function predict(){const A=me.air,q=A.slow?Math.exp(-.35*.05):1;let p=A.p.slice(),v=A.v.slice();for(let k=0;k<150;k++){v[1]-=SLG*.05;v[0]*=q;v[2]*=q;p=V.add(p,V.mul(v,.05));if(k>1){const h=hit(p,v,A.hole);if(h)return{p,h}}}return null}
    /* 機器人 */
    const br=rng(n*53+11);
    function botStep(R,dt){
      if(R.air){let acc=null;if(R.plan){const tg=R.plan.j>=N?[0,0,0]:P[R.plan.j],A=R.air,dy=A.p[1]-tg[1],tt=(A.v[1]+Math.sqrt(Math.max(0,A.v[1]*A.v[1]+2*SLG*Math.max(0,dy))))/SLG,
        dv=[(tg[0]-A.p[0])/Math.max(tt,.25)-A.v[0],0,(tg[2]-A.p[2])/Math.max(tt,.25)-A.v[2]],l=Math.hypot(dv[0],dv[2]),k=Math.min(l*4,14)/(l||1);acc=[dv[0]*k,0,dv[2]*k]}
        fly(R,dt,R.plan&&R.plan.go===1?acc:null);return}
      const i=gfrom(R),mkI=mark.get(i);
      if(mkI&&!R.plan&&R.v>11&&br()<[0,.28,.8][R.pers]*[.5,.8,1][R.tier]*[.3,1,1.5][DIF]*(n<10?.25:n<25?.6:1))R.plan={sg:mkI.sg,j:mkI.j,i};
      if(R.plan&&R.s>R.plan.i+12)R.plan=null;
      const tg=R.plan?R.plan.sg*2.4:R.lane+(Math.abs(pad[i+3]||0)===2?-Math.sign(pad[i+3])*.5:0);
      const ctl=R.plan?(tg-R.phi)*14-R.phv*2:(tg-R.phi)*R.kp-R.phv*R.kd;
      ride(R,dt,ctl)}
    /* 碰撞 */
    function bump(dt){if(t<5)return;for(const b of bots){if(b.dead||b.fin||b.air||me.air||me.dead||me.fin)continue;b.bc=Math.max(0,(b.bc||0)-dt);if(b.bc)continue;
      const ds=b.s-me.s,dl=(b.phi-me.phi)*SLR;if(Math.abs(ds)>1.4||Math.abs(dl)>1.05)continue;b.bc=.6;
      const side=Math.abs(dl)>.35||Math.abs(me.phv-b.phv)>1.2;
      if(side){const sg=Math.sign(dl||1),pw=(1.3+Math.min(2,Math.abs(me.phv)*.5)+(me.boost>0?1.2:0))/b.wt;b.phv+=sg*pw*2.2;me.phv-=sg*b.wt*1.1;
        if(me.me){beep(260,0.12,'square',0.05);if(pw>1.6){toast(`撞！${b.nm}`,'#ff9fd2',18);b.knock=1}else if(b.tier===2)toast(`${b.nm}太重了，加速時再撞`,'#ff8fa3',16)}}
      else{if(ds>0){me.v=Math.max(3,me.v-2.5);b.v+=2.5;toast('從後面撞只會幫他加速','#ffcf8a',15)}else{me.v+=2.5;b.v=Math.max(3,b.v-2.5)}beep(300,0.08)}}}
    /* 鏡頭 */
    let eye=[G.view.x+95,P[0][1],G.view.z],look=[0,P[0][1]*.4,0],upv=[0,1,0],VP=M.id(),fov=1.5;
    function camera(dt){let e,l,u=[0,1,0];
      if(t<2.4&&!me.dead){const w=G.view,a=Math.atan2(P[0][2]-w.z,P[0][0]-w.x)-1.9+t*.25,d=Math.min(150,Math.max(w.r*1.9,w.top*.9)+10);e=[w.x+Math.cos(a)*d,w.top*.8+16,w.z+Math.sin(a)*d];l=[w.x,w.top*.44,w.z]}
      else if(me.air&&me.air.t>0||me.dead){const A=me.air||{p:me.deadP||eye,v:[0,0,0]},h0=V.nrm([A.v[0]||1e-3,0,A.v[2]||1e-3]);camD=camD?V.nrm(V.add(camD,V.mul(V.sub(h0,camD),Math.min(1,dt*2)))):h0;const hv=camD;e=V.add(V.sub(A.p,V.mul(hv,8)),[0,4.5,0]);l=V.add(A.p,V.add(V.mul(hv,4),[0,-2.2,0]))}
      else if(G.FT[gfrom(me)]===7){/* 大迴圈改從側後方看，才看得出整個人翻了一圈 */let i=gfrom(me),j=i;while(G.FT[i-1]===7)i--;while(G.FT[j+1]===7)j++;const a=at(me.s,0).p,c=V.mul(V.add(P[i],P[j]),.5),h=V.nrm([T[i][0],0,T[i][2]]),sd=V.dot(V.sub(P[j],P[i]),S[i])>0?-1:1;e=V.add(V.add(c,V.mul(h,-12)),V.add(V.mul(S[i],sd*11),[0,8.5,0]));l=V.add(V.mul(V.add(c,[0,6,0]),.55),V.mul(a,.45))}
      else if(G.FT[gfrom(me)]===6){const i=gfrom(me),a=at(me.s,me.phi),b=G.BW[i],c=[b.x-a.p[0],0,b.z-a.p[2]];e=V.add(V.sub(a.p,V.mul(a.t,7.5)),V.add([0,6.4,0],V.mul(c,-.12)));l=V.add(a.p,V.add(V.mul(a.t,5),V.add(V.mul(c,.35),[0,-1.5,0])))}
      else if(G.FT[gfrom(me)]===1){const i=gfrom(me),a=at(me.s,0);e=V.add(V.sub(a.p,V.mul(T[i],5)),V.mul(Ub[i],SLR*1.2));l=V.add(a.p,V.add(V.mul(T[i],7),V.mul(Ub[i],.7)));u=Ub[i]}
      else{const i=gfrom(me),a=at(me.s,me.phi*.4);e=V.add(V.sub(a.p,V.mul(T[i],9)),V.add([0,5.6,0],V.mul(Ub[i],.6)));l=V.add(a.p,V.add(V.mul(T[i],9),[0,-2.6,0]));
        /* 急彎時鏡頭沿著滑道跟在後面，不然會跑到牆外被擋住 */
        let ok=i>10&&i<N-10;for(let k=i-9;ok&&k<=i+9;k++)if(gap[k]||G.FT[k]===6||G.FT[k]===7)ok=false;if(ok){const w=Math.min(1,Math.abs(K[i])*14),b=at(me.s-8.5,me.phi*.2),f=at(me.s+8.5,0);e=V.add(V.mul(e,1-w),V.mul(V.add(b.p,V.add([0,6.2,0],V.mul(Ub[i],.5))),w));l=V.add(V.mul(l,1-w*.7),V.mul(V.add(f.p,[0,-1.2,0]),w*.7))}
        u=V.nrm(V.add([0,1,0],V.mul(Sb[i],-Math.sin(G.B[i])*.5)))}
      if(!me.air)camD=null;const k=t<2.4?1:Math.min(1,dt*(t<3.4?2.2:me.air?2.6:5.5));eye=V.add(eye,V.mul(V.sub(e,eye),k));look=V.add(look,V.mul(V.sub(l,look),Math.min(1,dt*(me.air?4.5:7))));upv=V.nrm(V.add(upv,V.mul(V.sub(u,upv),k)));
      fov+=((t<2.4?1.5:me.boost>0||me.v>24?1.22:1.05)-fov)*Math.min(1,dt*3);
      const f=V.nrm(V.sub(look,eye)),s=V.nrm(V.cross(f,upv)),uu=V.cross(s,f),Vm=M.id();
      Vm[0]=s[0];Vm[4]=s[1];Vm[8]=s[2];Vm[1]=uu[0];Vm[5]=uu[1];Vm[9]=uu[2];Vm[2]=-f[0];Vm[6]=-f[1];Vm[10]=-f[2];Vm[12]=-V.dot(s,eye);Vm[13]=-V.dot(uu,eye);Vm[14]=V.dot(f,eye);
      VP=M.mul(M.P(fov,W/H,.3,700),Vm);return{s,f}}
    let camS=[1,0,0];
    function riderM(R){let x,y,z,o;
      if(R.air){const f=V.nrm(R.air.v),rt=V.nrm(V.cross(f,[0,1,0])),up=V.cross(rt,f),a=Math.sin(R.spin*3)*.4;o=R.air.p;x=V.add(V.mul(rt,Math.cos(a)),V.mul(up,Math.sin(a)));z=V.mul(f,-1);y=V.cross(z,x)}
      else{const a=at(R.s,R.phi),i=gfrom(R),cs=V.add(V.mul(a.sb,Math.cos(R.phi)),V.mul(a.ub,Math.sin(R.phi)));o=a.p;x=cs;y=a.n;z=V.mul(T[i],-1)}
      const m=M.id();m[0]=x[0];m[1]=x[1];m[2]=x[2];m[4]=y[0];m[5]=y[1];m[6]=y[2];m[8]=z[0];m[9]=z[1];m[10]=z[2];m[12]=o[0];m[13]=o[1];m[14]=o[2];return m}
    const bind=mm=>{gl.bindBuffer(gl.ARRAY_BUFFER,mm.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,36,24)};
    const proj=p=>{const m=VP,x=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return w>.1?[(x/w*.5+.5)*W,(1-(y/w*.5+.5))*H,w]:null};
    let pred=null,predN=0,camD=null;
    function draw(){
      if(cv.width!==Math.round(W*dpr))resize();
      gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(PR.p);
      gl.uniformMatrix4fv(PR.u.uVP,false,VP);gl.uniform3f(PR.u.uCam,...eye);gl.uniform1f(PR.u.uA,1);gl.uniform1f(PR.u.uU,0);gl.uniform3f(PR.u.uHi,0,0,0);gl.uniformMatrix4fv(PR.u.uM,false,M.id());
      if(SKY){gl.uniform1f(PR.u.uT,t%600);gl.uniform1f(PR.u.uF,1);gl.disable(gl.DEPTH_TEST);gl.uniformMatrix4fv(PR.u.uM,false,M.ch(M.T(...eye),M.S(300)));bind(SKY);gl.drawArrays(gl.TRIANGLES,0,SKY.n);gl.enable(gl.DEPTH_TEST);gl.uniform1f(PR.u.uF,0);gl.uniformMatrix4fv(PR.u.uM,false,M.id())}
      bind(world);world.draw(VP,eye);
      for(const R of all){if(R.dead||(R.fin&&!R.air))continue;const m=riderM(R);if(!R.me&&Math.hypot(m[12]-eye[0],m[13]-eye[1],m[14]-eye[2])<3.2)continue;gl.uniformMatrix4fv(PR.u.uM,false,m);gl.uniform1f(PR.u.uU,1);gl.uniform3f(PR.u.uK,...S3.rgb(R.col));
        gl.uniform3f(PR.u.uHi,R.me?.08:0,R.me?.05:0,R.me?.08:0);bind(mT);gl.drawArrays(gl.TRIANGLES,0,mT.n);gl.uniform1f(PR.u.uU,0);gl.uniform3f(PR.u.uHi,0,0,0);bind(mH);gl.drawArrays(gl.TRIANGLES,0,mH.n)}
      if(pred){const p=pred.p,m=M.ch(M.T(p[0],p[1]+.15,p[2]),M.S(1.6+.25*Math.sin(t*10)));gl.uniformMatrix4fv(PR.u.uM,false,m);gl.uniform1f(PR.u.uU,1);
        const c=pred.h.pool?'#7ff0ff':pred.h.ground?'#ff4d5e':pred.h.i-me.air.from>40?'#ffd166':'#ffffff';gl.uniform3f(PR.u.uK,...S3.rgb(c));gl.uniform3f(PR.u.uHi,.4,.4,.4);bind(mG);gl.drawArrays(gl.TRIANGLES,0,mG.n);gl.uniform3f(PR.u.uHi,0,0,0)}
      hud()}
    function rank(){const sc=R=>R.fin?1e6-R.fin:R.dead===1?-1:(R.air?R.air.from:R.s);const m=sc(me);return 1+bots.filter(b=>sc(b)>m).length}
    function hud(){const c=ox;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
      if(PR.fx){const pr=R=>Math.max(0,Math.min(1,(R.fin?N:(R.air?R.air.from:R.s))/N)),tag=[];let flag='';for(const b of bots){b.pb=pr(b);if(b.dead||b.fin)continue;const q=proj(V.add(b.air?b.air.p:at(b.s,b.phi).p,[0,2,0]));if(q&&q[2]<=70&&q[2]>=4)tag.push([b,q])}
        if(!me.air&&!me.dead&&!done&&t>3.2){const i=gfrom(me);for(let k=i;k<i+30;k++)if(mark.has(k)){flag=mark.get(k).j>=N?'金旗：往內側飛出去就是終點泳池！':'前面金旗：從那一側飛出去有捷徑';break}}
        GX12.slHud(c,{W,H,t,me,bots,prog:pr(me),rank:me.fin||rank(),hearts:Math.max(0,hearts),H0:HEART0,done,pred,msg,tag,flag,spd:Math.round((me.air?Math.hypot(...me.air.v):me.v)*3.6),AVd:window.AV&&AV.headDraw});return}
      const txt=(s,x,y,z,col,al='center',st=1)=>{c.font=`900 ${z}px -apple-system,"PingFang TC",system-ui,sans-serif`;c.textAlign=al;c.textBaseline='middle';if(st){c.lineWidth=4;c.strokeStyle='#0a1222';c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)};
      /* 名牌 */
      for(const b of bots){if(b.dead||b.fin)continue;const p=b.air?b.air.p:at(b.s,b.phi).p,q=proj(V.add(p,[0,2,0]));if(!q||q[2]>70||q[2]<4)continue;txt(b.nm,q[0],q[1],Math.max(10,15-q[2]/10),b.tier===2?'#ff8fa3':b.tier?'#ffd447':'#9be7a0')}
      /* 速度線 */
      if((me.v>23||me.boost>0)&&!me.air&&!me.dead){c.save();c.globalAlpha=.35;c.strokeStyle='#fff';c.lineWidth=2;for(let k=0;k<14;k++){const a=k/14*6.283+t*.7,r0=Math.min(W,H)*.42,r1=r0+30+((t*400+k*37)%60);c.beginPath();c.moveTo(W/2+Math.cos(a)*r0,H*.55+Math.sin(a)*r0);c.lineTo(W/2+Math.cos(a)*r1,H*.55+Math.sin(a)*r1);c.stroke()}c.restore()}
      /* 上方資訊 */
      c.fillStyle='#0a1222b0';c.beginPath();c.roundRect?c.roundRect(10,8,W-20,50,14):c.rect(10,8,W-20,50);c.fill();
      const prog=Math.max(0,Math.min(1,(me.fin?N:(me.air?me.air.from:me.s))/N));c.fillStyle='#ffffff22';c.fillRect(20,18,W-150,9);c.fillStyle='#4cc9f0';c.fillRect(20,18,(W-150)*prog,9);
      for(const b of bots){if(b.dead)continue;const pb=Math.min(1,(b.fin?N:(b.air?b.air.from:b.s))/N);c.fillStyle=b.col;c.fillRect(20+(W-150)*pb-1.5,15,3,15)}
      txt(`第 ${me.fin||rank()} 名`,W-22,24,17,'#ffd166','right');if(window.AV)AV.headDraw(c,W-104,24,13);
      txt(`${Math.round((me.air?Math.hypot(...me.air.v):me.v)*3.6)} km/h`,20,44,13,'#fff','left',0);
      txt('❤'.repeat(Math.max(0,hearts))+'♡'.repeat(Math.max(0,HEART0-hearts)),W-22,44,14,'#ff6f81','right',0);
      if(t<3.2&&!done){const k=Math.ceil(3-t);txt(k>0?String(k):'出發！',W/2,H*.38,k>0?64:44,'#fff');if(t<2.6)txt('左右拖動控制位置',W/2,H*.38+56,17,'#ffd166')}
      if(me.air&&!me.dead){txt('空中也能拖動控制方向',W/2,H-64,16,'#fff');if(pred){const h=pred.h;txt(h.pool?'會掉進終點泳池！':h.ground?'會摔到地上！快拖回滑道':(h.i-me.air.from>40?`落點：下層滑道（捷徑 +${Math.round(h.i-me.air.from)} 公尺）`:'落點：滑道'),W/2,H-38,17,h.pool?'#7ff0ff':h.ground?'#ff6f81':'#ffd166')}}
      else if(!me.dead&&!done&&t>3.2){const i=gfrom(me);for(let k=i;k<i+30;k++)if(mark.has(k)){txt(mark.get(k).j>=N?'金旗：往內側飛出去就是終點泳池！':'前面金旗：從那一側飛出去有捷徑',W/2,H-40,15,'#ffd166');break}}
      msg.forEach((m,k)=>{c.save();c.globalAlpha=Math.min(1,m.t*2);txt(m.s,W/2,H*.3-k*30-(1.6-m.t)*20,m.z,m.c);c.restore()})}
    function update(dt){t+=dt;
        if(t>3){
          const ctl=steer;steer=0;
          if(me.dead===2){respawnT-=dt;if(respawnT<=0){me.dead=0;me.s=Math.max(1,G.land(Math.max(1,Math.floor(me.lastS-6))));me.pi=undefined;me.phi=0;me.phv=0;me.v=6;me.inv=2;toast('重新出發！','#9be7ff',22)}}
          else if(me.dead===1){endT-=dt;if(endT<=0&&!done){done=true;ui.lose('摔落地面','飛出去之前看一下落點圈：黃色是捷徑、紅色是地面。')}}
          else if(!me.fin){if(me.air){const r=camS,hv=V.nrm([r[0],0,r[2]]);fly(me,dt,null);if(me.air){me.air.v[0]+=hv[0]*ctl*.05;me.air.v[2]+=hv[2]*ctl*.05}}else{me.phi+=ctl*.0105;if(ctl)me.phv+=(ctl*.0105/dt-me.phv)*.18;ride(me,dt,0)}}
          for(const b of bots)if(!b.dead&&!b.fin)botStep(b,dt);
          bump(dt);
          if(!me.fin&&!done&&finCnt>=3){done=true;setTimeout(()=>{if(!gone)ui.lose('前三名都被搶走了','試試從金旗那邊飛出去抄捷徑')},400)}
        }else steer=0;
        msg.forEach(m=>m.t-=dt);msg=msg.filter(m=>m.t>0).slice(-3);
        pred=me.air&&!me.dead?((predN=(predN+1)%4)===1||!pred?predict():pred):null}
    /* 主迴圈 */
    function loop(ts){raf=0;if(gone)return;const dt=Math.min(.04,(ts-(lastT||ts))/1000);lastT=ts;if(!PAUSED&&!done)QG.tick(ts,resize);
      if(!PAUSED&&!done)update(dt);
      if(me.dead&&!me.deadP)me.deadP=at(me.lastS,0).p;if(!me.dead)me.deadP=null;
      camS=camera(dt).s;draw();if(!gone)raf=requestAnimationFrame(loop)}
    /* 觸控 */
    let lx=null;
    const pd=e=>{e.preventDefault();lx=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch(_){}};
    const pm=e=>{if(lx===null)return;steer+=(e.clientX-lx)*(390/Math.max(300,W));lx=e.clientX};
    const pu=()=>{lx=null};
    cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
    const keys={};const kd=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=1;e.preventDefault()}},ku=e=>{keys[e.key]=0};window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
    const kt=setInterval(()=>{if(keys.ArrowLeft)steer-=9;if(keys.ArrowRight)steer+=9},16);
    const ro=new ResizeObserver(resize);ro.observe(wrap);resize();
    raf=requestAnimationFrame(loop);
    return{destroy(){gone=true;if(raf)cancelAnimationFrame(raf);ro.disconnect();clearInterval(kt);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);const x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext()},
      giftAt:[6,14],gift(){if(done||me.dead||me.fin)return'';me.boost=4;me.inv=4;me.v=Math.min(36,me.v+8);return'衝浪加速 4 秒，不會被甩出去'},
      _S:()=>({update,G,me,bots,all,ride,fly,launch,hit,get t(){return t},set steer(v){steer=v},predict})};
  }};

/* 10 怪物倖存者 */
/*SV2_START 倖存者 v79 美術：暗色地板（不跟寶石撞色）、精緻怪物（快取成圖）、武器特效*/
const SV2=(()=>{
  const O='#14091a',TAU=Math.PI*2;
  const mk=(w,h)=>{const k=document.createElement('canvas');k.width=Math.max(1,Math.ceil(w));k.height=Math.max(1,Math.ceil(h));return k};
  const lg=(x,y0,y1,a,b)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const rg=(x,cx,cy,r,a,b)=>{const g=x.createRadialGradient(cx-r*.35,cy-r*.45,r*.08,cx,cy,r);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const st=(x,w)=>{x.lineWidth=w;x.strokeStyle=O;x.lineJoin='round';x.lineCap='round';x.stroke()};
  const el=(x,cx,cy,rx,ry,f,w)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,TAU);x.fillStyle=f;x.fill();if(w)st(x,w)};
  const eye=(x,cx,cy,r,fc,iris,glow)=>{if(glow){x.save();x.shadowColor=iris;x.shadowBlur=r*2.2;}el(x,cx,cy,r,r*1.08,'#fff8f0',Math.max(.8,r*.32));if(glow)x.restore();el(x,cx+fc*r*.32,cy+r*.12,r*.58,r*.66,iris);el(x,cx+fc*r*.38,cy+r*.18,r*.28,r*.34,'#120610');el(x,cx+fc*r*.12-r*.18,cy-r*.28,r*.2,r*.2,'#fff')};
  const shadow=(x,cx,cy,rx)=>{if(RLF.mute){RLF.mute.push([cx,cy,rx]);return}x.save();x.globalAlpha=.38;el(x,cx,cy,rx,rx*.36,'#000');x.restore()};

  /* ── 地板：低彩度、低亮度，沒有任何亮點，寶石與怪物才跳得出來 ── */
  let FL=null;const FS=480;
  const floor=()=>{if(FL)return FL;const k=mk(FS*2,FS*2),x=k.getContext('2d');x.scale(2,2);const r=srnd(7907);
    x.fillStyle='#262a24';x.fillRect(0,0,FS,FS);
    const wrap=f=>{for(const dx of[-FS,0,FS])for(const dy of[-FS,0,FS]){x.save();x.translate(dx,dy);f();x.restore()}};
    for(let i=0;i<34;i++){const px=r()*FS,py=r()*FS,rr=50+r()*110,col=['#2d3229','#22261f','#2a2924','#2f3329','#24282a'][i%5];wrap(()=>{const g=x.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,col);g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(px-rr,py-rr,rr*2,rr*2)})}
    // 泥土小徑
    for(let i=0;i<3;i++){const y0=r()*FS,amp=20+r()*30,ph=r()*6;wrap(()=>{x.strokeStyle='#2e2b25';x.lineWidth=22+r()*10;x.lineCap='round';x.beginPath();for(let s=0;s<=24;s++){const px=s*FS/24,py=y0+Math.sin(s/24*TAU+ph)*amp;s?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()})}
    // 平坦石板（低對比）
    for(let i=0;i<9;i++){const px=r()*FS,py=r()*FS,w=26+r()*30,h=18+r()*16,a=(r()-.5)*.5;wrap(()=>{x.save();x.translate(px,py);x.rotate(a);x.fillStyle='#1d201b';x.beginPath();x.roundRect(-w/2+1.5,-h/2+2,w,h,5);x.fill();x.fillStyle='#30332d';x.beginPath();x.roundRect(-w/2,-h/2,w,h,5);x.fill();x.strokeStyle='#272a25';x.lineWidth=1;x.beginPath();x.moveTo(-w*.3,-h/2+2);x.lineTo(-w*.05,0);x.lineTo(-w*.2,h/2-2);x.stroke();x.restore()})}
    // 裂縫
    for(let i=0;i<14;i++){let px=r()*FS,py=r()*FS;const pts=[[px,py]];for(let s=0;s<4;s++){px+=(r()-.5)*22;py+=(r()-.5)*22;pts.push([px,py])}wrap(()=>{x.strokeStyle='#1b1d18';x.lineWidth=1.1;x.beginPath();pts.forEach((p,j)=>j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()})}
    // 暗色草叢（同色系、只差一點亮度）
    for(let i=0;i<170;i++){const px=r()*FS,py=r()*FS,n=3+Math.floor(r()*4),col=r()<.5?'#323c2c':'#2b3427';wrap(()=>{x.strokeStyle=col;x.lineWidth=1.3;x.lineCap='round';x.beginPath();for(let k=0;k<n;k++){const a=-Math.PI/2+(k-(n-1)/2)*.32;x.moveTo(px+k-n/2,py);x.quadraticCurveTo(px+Math.cos(a)*3,py-3,px+Math.cos(a)*6+(k-n/2),py+Math.sin(a)*7)}x.stroke()})}
    // 小碎石（暗灰、帶下緣陰影，不發亮）
    for(let i=0;i<60;i++){const px=r()*FS,py=r()*FS,s=1.2+r()*2.2;wrap(()=>{el(x,px+.6,py+.8,s,s*.7,'#1a1c18');el(x,px,py,s,s*.7,'#383a34')})}
    FL=k;return k};

  /* ── 怪物：程式繪製，每種體型 6 個動畫影格先畫成圖再貼，iPhone 上不掉幀 ── */
  const MC=new Map(),SC=2;
  const DR={
    // 小魔蝠：一般小怪
    bat(x,r,ph,fc){const fl=Math.sin(ph*TAU),by=Math.sin(ph*TAU)*r*.12;shadow(x,0,r*1.35,r*.8);x.translate(0,by-r*.15);
      for(const s of[-1,1]){x.save();x.scale(s,1);x.beginPath();x.moveTo(r*.45,-r*.1);x.quadraticCurveTo(r*1.3,-r*(.9+fl*.6),r*2.05,-r*(.35+fl*.75));x.lineTo(r*1.75,r*.05-fl*r*.3);x.quadraticCurveTo(r*1.55,-r*.05,r*1.3,r*.3-fl*r*.15);x.quadraticCurveTo(r*1.05,r*.1,r*.8,r*.45-fl*r*.05);x.quadraticCurveTo(r*.6,r*.2,r*.4,r*.35);x.closePath();x.fillStyle=lg(x,-r,r*.5,'#6b3fa8','#2d1650');x.fill();st(x,r*.14);
        x.strokeStyle='#8a5cc8';x.lineWidth=r*.07;x.beginPath();x.moveTo(r*.5,0);x.lineTo(r*1.3,r*.28-fl*r*.15);x.moveTo(r*.55,-r*.05);x.lineTo(r*1.75,r*.02-fl*r*.3);x.stroke();x.restore()}
      x.beginPath();x.moveTo(-r*.55,-r*.45);x.lineTo(-r*.42,-r*1.05);x.lineTo(-r*.12,-r*.62);x.moveTo(r*.55,-r*.45);x.lineTo(r*.42,-r*1.05);x.lineTo(r*.12,-r*.62);x.fillStyle='#4a2580';x.fill();st(x,r*.12);
      x.beginPath();x.ellipse(0,0,r*.72,r*.78,0,0,TAU);x.fillStyle=rg(x,0,0,r*.8,'#9a6ad8','#3a1a68');x.fill();st(x,r*.15);
      el(x,0,r*.32,r*.4,r*.3,'#b58ae0');
      eye(x,-r*.27,-r*.14,r*.2,fc,'#ff3355',1);eye(x,r*.27,-r*.14,r*.2,fc,'#ff3355',1);
      x.fillStyle='#fff';x.beginPath();x.moveTo(-r*.16,r*.2);x.lineTo(-r*.09,r*.42);x.lineTo(-r*.02,r*.2);x.moveTo(r*.16,r*.2);x.lineTo(r*.09,r*.42);x.lineTo(r*.02,r*.2);x.fill()},
    // 食人魔：大隻
    ogre(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1.02,r*1.05);
      for(const s of[-1,1]){const lf=s*sw*r*.12;x.beginPath();x.roundRect(s*r*.45-r*.2,r*.55+lf*.3,r*.4,r*.45-Math.max(0,lf),r*.12);x.fillStyle='#5a2e1e';x.fill();st(x,r*.1)}
      x.beginPath();x.moveTo(-r*.95,r*.6);x.quadraticCurveTo(-r*1.1,-r*.5,-r*.5,-r*.82);x.quadraticCurveTo(0,-r*1.05,r*.5,-r*.82);x.quadraticCurveTo(r*1.1,-r*.5,r*.95,r*.6);x.quadraticCurveTo(0,r*.82,-r*.95,r*.6);x.fillStyle=rg(x,0,-r*.1,r*1.15,'#d0784a','#5e2818');x.fill();st(x,r*.12);
      x.save();x.scale(fc,1);// 棍棒
      x.save();x.translate(r*.85,r*.05);x.rotate(-.5+sw*.35);x.beginPath();x.moveTo(-r*.08,0);x.lineTo(-r*.16,-r*1.05);x.quadraticCurveTo(0,-r*1.3,r*.16,-r*1.05);x.lineTo(r*.08,0);x.closePath();x.fillStyle=lg(x,-r*1.2,0,'#a5733f','#5e3a1a');x.fill();st(x,r*.1);x.fillStyle='#d8d2c0';for(let k=0;k<3;k++){const yy=-r*(.55+k*.2);x.beginPath();x.moveTo(-r*.13,yy);x.lineTo(-r*.27,yy-r*.05);x.lineTo(-r*.12,yy-r*.1);x.moveTo(r*.13,yy);x.lineTo(r*.27,yy-r*.05);x.lineTo(r*.12,yy-r*.1);x.fill()}x.restore();
      x.restore();
      el(x,0,r*.3,r*.55,r*.3,'#e4a06e');x.strokeStyle='#9a5230';x.lineWidth=r*.05;x.beginPath();x.moveTo(-r*.25,r*.22);x.lineTo(r*.25,r*.22);x.moveTo(-r*.2,r*.38);x.lineTo(r*.2,r*.38);x.stroke();
      for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.42,-r*.72);x.quadraticCurveTo(s*r*.75,-r*1.05,s*r*.62,-r*1.42);x.quadraticCurveTo(s*r*.5,-r*1.05,s*r*.2,-r*.86);x.closePath();x.fillStyle=lg(x,-r*1.4,-r*.7,'#fff6dc','#b8a77a');x.fill();st(x,r*.08)}
      x.beginPath();x.moveTo(-r*.5,-r*.42);x.lineTo(-r*.08,-r*.28);x.moveTo(r*.5,-r*.42);x.lineTo(r*.08,-r*.28);st(x,r*.12);
      eye(x,-r*.27,-r*.18,r*.13,fc,'#ffcc33',1);eye(x,r*.27,-r*.18,r*.13,fc,'#ffcc33',1);
      x.beginPath();x.moveTo(-r*.32,r*.02);x.quadraticCurveTo(0,r*.12,r*.32,r*.02);st(x,r*.08);
      x.fillStyle='#fff6dc';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.25,r*.04);x.lineTo(s*r*.3,-r*.18);x.lineTo(s*r*.15,r*.06);x.fill();st(x,r*.04)}},
    // 衝鋒野豬
    boar(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*.95,r*1.05);x.scale(fc,1);
      for(const [lx,s] of[[-r*.5,1],[r*.35,-1],[-r*.25,-1],[r*.6,1]]){x.beginPath();x.roundRect(lx-r*.1,r*.35+s*sw*r*.06,r*.2,r*.5,r*.08);x.fillStyle='#4a2610';x.fill();st(x,r*.08)}
      x.beginPath();for(let k=0;k<6;k++){const xx=-r*.75+k*r*.26;x.moveTo(xx,-r*.45);x.lineTo(xx+r*.08,-r*.95+(k%2)*r*.15);x.lineTo(xx+r*.2,-r*.42)}x.fillStyle='#3a1c0c';x.fill();st(x,r*.06);
      x.beginPath();x.ellipse(-r*.1,0,r*.95,r*.62,0,0,TAU);x.fillStyle=rg(x,-r*.1,0,r*.95,'#f0a050','#8a4214');x.fill();st(x,r*.13);
      x.beginPath();x.ellipse(r*.55,-r*.05,r*.5,r*.48,0,0,TAU);x.fillStyle=rg(x,r*.55,-r*.05,r*.5,'#f4b064','#9a4e18');x.fill();st(x,r*.12);
      x.beginPath();x.moveTo(r*.25,-r*.42);x.lineTo(r*.32,-r*.82);x.lineTo(r*.52,-r*.48);x.fillStyle='#7a3a10';x.fill();st(x,r*.08);
      el(x,r*.98,r*.08,r*.22,r*.2,'#f4a898',r*.08);el(x,r*.95,r*.04,r*.04,r*.06,'#5a1a10');el(x,r*1.04,r*.04,r*.04,r*.06,'#5a1a10');
      x.beginPath();x.moveTo(r*.82,r*.2);x.quadraticCurveTo(r*.98,r*.38,r*.9,-r*.05);x.fillStyle='#fff8e8';x.fill();st(x,r*.06);
      eye(x,r*.58,-r*.17,r*.12,1,'#ff5a1a',1);
      x.beginPath();x.moveTo(r*.42,-r*.34);x.lineTo(r*.72,-r*.24);st(x,r*.1)},
    // 浮游魔眼：會射擊
    eyeb(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.45,r*.7);x.translate(0,b*r*.1-r*.2);
      for(let k=0;k<5;k++){const xx=(k-2)*r*.28;x.beginPath();x.moveTo(xx,r*.55);for(let s=1;s<=6;s++){const yy=r*.55+s*r*.14;x.lineTo(xx+Math.sin(ph*TAU+s*.9+k)*r*.14,yy)}x.lineWidth=r*.2;x.strokeStyle=O;x.lineCap='round';x.stroke();x.lineWidth=r*.11;x.strokeStyle=k%2?'#7a3aa8':'#9b5de5';x.stroke()}
      x.beginPath();x.arc(0,0,r*.92,0,TAU);x.fillStyle=rg(x,0,0,r*.92,'#fff8fc','#b9a2cf');x.fill();st(x,r*.14);
      x.strokeStyle='#d0405a';x.lineWidth=r*.05;for(let k=0;k<6;k++){const a=k*1.05+.3;x.beginPath();x.moveTo(Math.cos(a)*r*.88,Math.sin(a)*r*.88);x.quadraticCurveTo(Math.cos(a+.2)*r*.62,Math.sin(a+.2)*r*.62,Math.cos(a-.1)*r*.5,Math.sin(a-.1)*r*.5);x.stroke()}
      const ix=fc*r*.18;x.save();x.shadowColor='#c77dff';x.shadowBlur=r*.8;el(x,ix,r*.05,r*.46,r*.48,rg(x,ix,r*.05,r*.48,'#e0b0ff','#6a2aa8'));x.restore();
      x.beginPath();x.ellipse(ix,r*.05,r*.12,r*.34,0,0,TAU);x.fillStyle='#14061e';x.fill();el(x,ix-r*.18,-r*.14,r*.1,r*.1,'#fff');
      x.beginPath();x.arc(0,0,r*.92,Math.PI*1.08,Math.PI*1.92);x.quadraticCurveTo(0,-r*(.35+Math.max(0,b)*.1),-r*.9*Math.cos(Math.PI*.08),-r*.9*Math.sin(Math.PI*.08)*-1-0);x.closePath();x.fillStyle='#4a2070';x.fill();st(x,r*.1)},
    // 分裂果凍
    jelly(x,r,ph,fc,mini){const q=Math.sin(ph*TAU),sx=1+q*.08,sy=1-q*.08;shadow(x,0,r*.9,r*.95);x.translate(0,r*.1);x.scale(sx,sy);
      x.beginPath();x.moveTo(-r*.95,r*.7);x.quadraticCurveTo(-r*1.05,-r*.3,-r*.35,-r*.85);x.quadraticCurveTo(0,-r*1.15,r*.35,-r*.85);x.quadraticCurveTo(r*1.05,-r*.3,r*.95,r*.7);x.quadraticCurveTo(r*.5,r*.85,0,r*.72);x.quadraticCurveTo(-r*.5,r*.85,-r*.95,r*.7);x.closePath();
      x.fillStyle=rg(x,0,-r*.1,r*1.1,'#ffb0d8','#c2337a');x.globalAlpha=.92;x.fill();x.globalAlpha=1;st(x,r*.13);
      if(!mini){el(x,-r*.15,r*.3,r*.3,r*.26,'#8a1a55aa');el(x,r*.35,r*.05,r*.16,r*.14,'#8a1a5588');x.strokeStyle='#ffffff55';x.lineWidth=r*.06;x.beginPath();x.moveTo(-r*.6,r*.05);x.quadraticCurveTo(0,r*.2,r*.6,r*.05);x.stroke()}
      el(x,-r*.45,-r*.5,r*.22,r*.13,'#ffffffcc');
      eye(x,-r*.3,-r*.2,r*.2,fc,'#3a0a2a');eye(x,r*.3,-r*.2,r*.2,fc,'#3a0a2a');
      x.beginPath();x.arc(0,-r*.02,r*.12,.2,Math.PI-.2);st(x,r*.07)},
    // 金色史萊姆
    gold(x,r,ph,fc){const q=Math.sin(ph*TAU);shadow(x,0,r*.9,r*.95);x.translate(0,r*.1);x.scale(1+q*.06,1-q*.06);
      x.beginPath();x.moveTo(-r*.95,r*.7);x.quadraticCurveTo(-r*1.05,-r*.4,0,-r*.85);x.quadraticCurveTo(r*1.05,-r*.4,r*.95,r*.7);x.quadraticCurveTo(0,r*.9,-r*.95,r*.7);x.closePath();x.fillStyle=rg(x,0,-r*.1,r*1.1,'#fff2a8','#c88a00');x.fill();st(x,r*.13);
      el(x,-r*.42,-r*.42,r*.2,r*.12,'#ffffffdd');
      x.beginPath();x.moveTo(-r*.5,-r*.72);x.lineTo(-r*.5,-r*1.12);x.lineTo(-r*.25,-r*.92);x.lineTo(0,-r*1.22);x.lineTo(r*.25,-r*.92);x.lineTo(r*.5,-r*1.12);x.lineTo(r*.5,-r*.72);x.closePath();x.fillStyle=lg(x,-r*1.2,-r*.7,'#fff0a0','#e09a00');x.fill();st(x,r*.08);el(x,0,-r*.88,r*.09,r*.09,'#ff4d6d');
      eye(x,-r*.3,-r*.15,r*.18,fc,'#5a3a00');eye(x,r*.3,-r*.15,r*.18,fc,'#5a3a00');
      x.beginPath();x.arc(0,r*.08,r*.16,.1,Math.PI-.1);x.fillStyle='#8a3a00';x.fill()},
    // 深淵魔王：頭目
    // 骷髏兵（倒下後會再爬起來一次）
    skel(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1.05,r*.8);
      for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.25,r*.45);x.lineTo(s*r*.3+s*sw*r*.1,r*1);st(x,r*.26);x.beginPath();x.moveTo(s*r*.25,r*.45);x.lineTo(s*r*.3+s*sw*r*.1,r*1);x.lineWidth=r*.14;x.strokeStyle='#e8e2d0';x.stroke()}
      x.beginPath();x.roundRect(-r*.42,-r*.05,r*.84,r*.55,r*.15);x.fillStyle='#2a2030';x.fill();st(x,r*.1);x.strokeStyle='#e8e2d0';x.lineWidth=r*.09;for(let k=0;k<3;k++){x.beginPath();x.moveTo(-r*.32,r*.06+k*r*.14);x.lineTo(r*.32,r*.06+k*r*.14);x.stroke()}
      x.save();x.scale(fc,1);x.beginPath();x.moveTo(r*.45,r*.1);x.lineTo(r*.95,-r*.25+sw*r*.1);st(x,r*.24);x.lineWidth=r*.12;x.strokeStyle='#e8e2d0';x.stroke();x.beginPath();x.moveTo(r*.85,-r*.15);x.lineTo(r*1.25,-r*1.05);x.lineWidth=r*.18;x.strokeStyle=O;x.stroke();x.lineWidth=r*.09;x.strokeStyle='#c8d0dc';x.stroke();x.restore();
      x.beginPath();x.arc(0,-r*.48,r*.55,0,TAU);x.fillStyle=rg(x,0,-r*.48,r*.55,'#fffbee','#c8bea0');x.fill();st(x,r*.12);x.fillRect(-r*.3,-r*.1,r*.6,r*.18);
      el(x,-r*.2,-r*.5,r*.15,r*.17,'#1a0a14');el(x,r*.2,-r*.5,r*.15,r*.17,'#1a0a14');x.save();x.shadowColor='#5ef0ff';x.shadowBlur=r*.4;el(x,-r*.2+fc*r*.03,-r*.5,r*.06,r*.06,'#7ff6ff');el(x,r*.2+fc*r*.03,-r*.5,r*.06,r*.06,'#7ff6ff');x.restore();
      x.fillStyle='#1a0a14';for(let k=0;k<4;k++)x.fillRect(-r*.2+k*r*.11,-r*.17,r*.05,r*.12)},
    bones(x,r){shadow(x,0,r*.5,r*.9);x.strokeStyle='#e8e2d0';x.lineWidth=r*.14;x.lineCap='round';[[-.6,.3,.2,.1],[-.2,.5,.6,.2],[0,.1,.5,.55]].forEach(([a,b,c,d])=>{x.beginPath();x.moveTo(a*r,b*r);x.lineTo(c*r,d*r);x.stroke()});x.beginPath();x.arc(-r*.1,0,r*.4,0,TAU);x.fillStyle='#e8e2d0';x.fill();st(x,r*.1);el(x,-r*.22,-r*.03,r*.1,r*.12,'#1a0a14');el(x,r*.05,-r*.03,r*.1,r*.12,'#1a0a14')},
    // 幽靈（會短暫隱形瞬移）
    ghost(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.4,r*.6);x.translate(0,b*r*.12-r*.2);x.globalAlpha=.88;
      x.beginPath();x.moveTo(-r*.8,r*.1);x.quadraticCurveTo(-r*.85,-r*.95,0,-r*.95);x.quadraticCurveTo(r*.85,-r*.95,r*.8,r*.1);for(let k=0;k<4;k++){const xx=r*.8-k*r*.4;x.quadraticCurveTo(xx-r*.1,r*(.85+((k+Math.floor(ph*6))%2)*.2),xx-r*.4,r*.55)}x.closePath();x.fillStyle=rg(x,0,-r*.3,r*1.1,'#f4f8ff','#8aa0d8');x.fill();x.globalAlpha=1;st(x,r*.12);
      el(x,-r*.28+fc*r*.08,-r*.35,r*.15,r*.22,'#1a1040');el(x,r*.28+fc*r*.08,-r*.35,r*.15,r*.22,'#1a1040');el(x,fc*r*.08,r*.05,r*.16,r*.2,'#1a1040');
      x.save();x.scale(fc,1);x.beginPath();x.moveTo(r*.7,-r*.1);x.quadraticCurveTo(r*1.15,-r*.2+b*r*.2,r*1.05,-r*.55);st(x,r*.22);x.lineWidth=r*.12;x.strokeStyle='#d8e0ff';x.stroke();x.restore()},
    // 毒菇怪（死掉會留下毒霧）
    shroom(x,r,ph,fc){const q=Math.sin(ph*TAU);shadow(x,0,r*.95,r*.85);
      for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.3-r*.12,r*.55+(s*q>0?-r*.06:0),r*.24,r*.4,r*.08);x.fillStyle='#d8c8a8';x.fill();st(x,r*.08)}
      x.beginPath();x.roundRect(-r*.45,-r*.1,r*.9,r*.75,r*.25);x.fillStyle=rg(x,0,r*.2,r*.6,'#fff4dc','#c8b090');x.fill();st(x,r*.1);
      x.beginPath();x.moveTo(-r*1.05,r*.02);x.quadraticCurveTo(-r*1.05,-r*1.05,0,-r*1.08+q*r*.05);x.quadraticCurveTo(r*1.05,-r*1.05,r*1.05,r*.02);x.quadraticCurveTo(0,-r*.2,-r*1.05,r*.02);x.fillStyle=rg(x,0,-r*.5,r*1.1,'#c87aff','#5a1a8a');x.fill();st(x,r*.12);
      [[-.5,-.45,.17],[.15,-.75,.13],[.55,-.35,.15],[-.1,-.35,.1]].forEach(([a,b,c])=>el(x,a*r,b*r,c*r,c*r*.85,'#d8ff7a'));
      eye(x,-r*.18,r*.22,r*.13,fc,'#3a0a4a');eye(x,r*.18,r*.22,r*.13,fc,'#3a0a4a');x.beginPath();x.arc(0,r*.42,r*.1,Math.PI+.3,-.3);st(x,r*.06)},
    // 蜘蛛（會吐絲讓你變慢）
    spider(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*.85,r*1.1);
      for(const s of[-1,1])for(let k=0;k<4;k++){const ky=-r*.25+k*r*.22,kk=(k%2?1:-1)*sw*r*.12;x.beginPath();x.moveTo(s*r*.3,ky);x.quadraticCurveTo(s*r*.95,ky-r*.55+kk,s*r*1.25,ky+r*.55+kk);st(x,r*.2);x.lineWidth=r*.1;x.strokeStyle='#3a2a2a';x.stroke()}
      el(x,0,r*.15,r*.68,r*.6,rg(x,0,r*.15,r*.7,'#5a4a4a','#1a1010'),r*.12);x.fillStyle='#ff3d3d';x.beginPath();x.moveTo(0,0);x.lineTo(r*.14,r*.2);x.lineTo(0,r*.4);x.lineTo(-r*.14,r*.2);x.fill();
      el(x,fc*r*.1,-r*.45,r*.38,r*.32,'#3a2a2a',r*.1);[[-.16,-.5],[.16,-.5],[-.07,-.62],[.07,-.62]].forEach(([a,b],i)=>{x.save();x.shadowColor='#ff3d3d';x.shadowBlur=r*.3;el(x,a*r+fc*r*.1,b*r,r*(i<2?.08:.06),r*(i<2?.08:.06),'#ff4d4d');x.restore()});
      x.fillStyle='#e8e2d0';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.1+fc*r*.1,-r*.22);x.lineTo(s*r*.05+fc*r*.1,-r*.08);x.lineTo(s*r*.16+fc*r*.1,-r*.2);x.fill()}},
    // 石像巨人（又慢又硬，不會被擊退）
    golem(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1.02,r*1.1);
      for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.4-r*.22,r*.5+(s*sw>0?-r*.06:0),r*.44,r*.5,r*.1);x.fillStyle='#6a7080';x.fill();st(x,r*.08)}
      for(const s of[-1,1]){x.save();x.translate(s*r*.95,r*.05+s*sw*r*.08);x.beginPath();x.roundRect(-r*.25,-r*.35,r*.5,r*.85,r*.15);x.fillStyle=rg(x,0,0,r*.5,'#9aa2b0','#4a505e');x.fill();st(x,r*.08);x.restore()}
      x.beginPath();x.moveTo(-r*.8,r*.6);x.lineTo(-r*.9,-r*.4);x.lineTo(-r*.45,-r*.85);x.lineTo(r*.45,-r*.85);x.lineTo(r*.9,-r*.4);x.lineTo(r*.8,r*.6);x.closePath();x.fillStyle=rg(x,0,-r*.2,r*1.1,'#b0b8c8','#545a6a');x.fill();st(x,r*.1);
      x.strokeStyle='#3a3e4a';x.lineWidth=r*.05;x.beginPath();x.moveTo(-r*.5,-r*.6);x.lineTo(-r*.2,-r*.1);x.lineTo(-r*.45,r*.3);x.moveTo(r*.55,-r*.3);x.lineTo(r*.3,r*.15);x.stroke();
      [[-.55,.35],[.6,-.55],[.1,.4]].forEach(([a,b])=>el(x,a*r,b*r,r*.12,r*.08,'#5a8a4a'));
      x.save();x.shadowColor='#ffb347';x.shadowBlur=r*.6;x.fillStyle='#ffcf5a';x.fillRect(-r*.4+fc*r*.05,-r*.45,r*.28,r*.1);x.fillRect(r*.12+fc*r*.05,-r*.45,r*.28,r*.1);x.beginPath();x.moveTo(0,-r*.05);x.lineTo(r*.15,r*.15);x.lineTo(0,r*.35);x.lineTo(-r*.15,r*.15);x.fill();x.restore()},
    // 自爆蟲（靠近會亮起然後爆炸）
    bomber(x,r,ph,fc,lit){const q=Math.sin(ph*TAU*2);shadow(x,0,r*.9,r*.9);
      for(const s of[-1,1])for(let k=0;k<3;k++){x.beginPath();x.moveTo(s*r*.4,r*.2+k*r*.15);x.lineTo(s*r*.85,r*.55+k*r*.15+(k%2?q:-q)*r*.08);st(x,r*.12)}
      el(x,0,r*.05,r*.78,r*.7,rg(x,0,0,r*.8,lit?'#ffffff':'#ff8a5a','#a02a10'),r*.12);
      x.strokeStyle='#5a1008';x.lineWidth=r*.07;x.beginPath();x.moveTo(-r*.5,-r*.25);x.quadraticCurveTo(0,-r*.05,r*.5,-r*.25);x.moveTo(-r*.6,r*.15);x.quadraticCurveTo(0,r*.35,r*.6,r*.15);x.stroke();
      x.beginPath();x.moveTo(r*.05,-r*.6);x.quadraticCurveTo(r*.3,-r*1.05,r*.15,-r*1.15);st(x,r*.12);x.save();x.shadowColor='#ffd166';x.shadowBlur=r;el(x,r*.15,-r*1.15,r*.14,r*.14,'#ffe066');x.restore();
      eye(x,-r*.25,-r*.12,r*.16,fc,'#3a0a00');eye(x,r*.25,-r*.12,r*.16,fc,'#3a0a00');x.beginPath();x.moveTo(-r*.25,r*.25);x.lineTo(r*.25,r*.25);st(x,r*.08)},
    // 毒蛇（蛇行前進）
    snake(x,r,ph,fc){shadow(x,0,r*.7,r*1.1);x.save();x.scale(fc,1);const pts=[];for(let k=0;k<6;k++){const xx=-r*1.1+k*r*.38;pts.push([xx,Math.sin(ph*TAU+k*1.1)*r*.22+r*.2])}
      x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.lineWidth=r*.62;x.strokeStyle=O;x.stroke();x.lineWidth=r*.45;x.strokeStyle='#5ab84a';x.stroke();x.lineWidth=r*.12;x.strokeStyle='#d8f07a';x.setLineDash([r*.15,r*.2]);x.stroke();x.setLineDash([]);
      const [hx,hy]=pts[5];x.beginPath();x.ellipse(hx+r*.2,hy-r*.12,r*.42,r*.32,-.2,0,TAU);x.fillStyle=rg(x,hx+r*.2,hy-r*.12,r*.42,'#8ad86a','#2a7a2a');x.fill();st(x,r*.1);
      eye(x,hx+r*.32,hy-r*.25,r*.11,1,'#ffd000');x.strokeStyle='#ff4d6d';x.lineWidth=r*.06;x.beginPath();x.moveTo(hx+r*.6,hy-r*.05);x.lineTo(hx+r*.82,hy-r*.05+Math.sin(ph*TAU*3)*r*.05);x.lineTo(hx+r*.9,hy-r*.12);x.moveTo(hx+r*.82,hy-r*.05);x.lineTo(hx+r*.9,hy+r*.02);x.stroke();x.restore()},
    // 冰精靈（被碰到會變慢）
    wisp(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.3,r*.6);x.translate(0,b*r*.15-r*.25);
      x.save();x.shadowColor='#9fe4ff';x.shadowBlur=r;for(let k=0;k<6;k++){const a=k*1.047+ph*TAU*.5;x.beginPath();x.moveTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);x.lineTo(Math.cos(a+.25)*r*1.05,Math.sin(a+.25)*r*1.05);x.lineTo(Math.cos(a+.5)*r*.5,Math.sin(a+.5)*r*.5);x.fillStyle='#c8f2ff';x.fill();st(x,r*.06)}x.restore();
      el(x,0,0,r*.62,r*.62,rg(x,0,0,r*.62,'#ffffff','#5ab8e8'),r*.1);eye(x,-r*.2,-r*.05,r*.14,fc,'#0a3a6a');eye(x,r*.2,-r*.05,r*.14,fc,'#0a3a6a');x.beginPath();x.arc(0,r*.18,r*.1,.2,Math.PI-.2);st(x,r*.05)},
    // 死靈法師（保持距離、召喚蝙蝠）
    necro(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.05,r*.8);
      x.beginPath();x.moveTo(-r*.7,r*1);x.quadraticCurveTo(-r*.6,-r*.2,-r*.35,-r*.55);x.lineTo(r*.35,-r*.55);x.quadraticCurveTo(r*.6,-r*.2,r*.7,r*1);for(let k=0;k<4;k++)x.lineTo(r*.7-k*r*.35-r*.18,r*(.8+(k%2)*.15));x.closePath();x.fillStyle=lg(x,-r*.5,r,'#3a2a5a','#140a24');x.fill();st(x,r*.1);
      x.fillStyle='#b388ff';x.fillRect(-r*.08,-r*.4,r*.16,r*1.2);
      x.beginPath();x.moveTo(-r*.55,-r*.3);x.quadraticCurveTo(-r*.6,-r*1.25,0,-r*1.35);x.quadraticCurveTo(r*.6,-r*1.25,r*.55,-r*.3);x.quadraticCurveTo(0,-r*.55,-r*.55,-r*.3);x.fillStyle='#2a1a44';x.fill();st(x,r*.1);
      el(x,fc*r*.05,-r*.62,r*.32,r*.3,'#0a0612');x.save();x.shadowColor='#c77dff';x.shadowBlur=r*.5;el(x,-r*.12+fc*r*.05,-r*.65,r*.07,r*.05,'#e0b0ff');el(x,r*.12+fc*r*.05,-r*.65,r*.07,r*.05,'#e0b0ff');x.restore();
      x.save();x.scale(fc,1);x.beginPath();x.moveTo(r*.7,r*.9);x.lineTo(r*.85,-r*.9);st(x,r*.14);x.lineWidth=r*.07;x.strokeStyle='#8a6a4a';x.stroke();x.save();x.shadowColor='#c77dff';x.shadowBlur=r*(.6+b*.3);el(x,r*.86,-r*1.05,r*.2,r*.2,'#e8c8ff',r*.06);x.restore();x.restore()},
    // 盾騎士（正面擋子彈，只吃一半傷害）
    knight(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1.02,r*.9);
      for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.3-r*.13,r*.5+(s*sw>0?-r*.05:0),r*.26,r*.45,r*.06);x.fillStyle='#5a6070';x.fill();st(x,r*.07)}
      x.beginPath();x.roundRect(-r*.5,-r*.2,r*1,r*.8,r*.15);x.fillStyle=lg(x,-r*.2,r*.6,'#c8d0dc','#6a7080');x.fill();st(x,r*.09);
      x.beginPath();x.arc(0,-r*.48,r*.42,Math.PI,0);x.lineTo(r*.42,-r*.2);x.lineTo(-r*.42,-r*.2);x.closePath();x.fillStyle=lg(x,-r*.9,-r*.2,'#eef2f8','#8a92a2');x.fill();st(x,r*.09);
      x.fillStyle='#1a1020';x.fillRect(-r*.3+fc*r*.05,-r*.45,r*.6,r*.08);x.save();x.shadowColor='#ff4d5e';x.shadowBlur=r*.3;x.fillStyle='#ff6b7a';x.fillRect(-r*.2+fc*r*.08,-r*.44,r*.12,r*.06);x.fillRect(r*.08+fc*r*.08,-r*.44,r*.12,r*.06);x.restore();
      x.beginPath();x.moveTo(0,-r*.9);x.quadraticCurveTo(-r*.2,-r*1.25,r*.1,-r*1.35);x.quadraticCurveTo(r*.05,-r*1.05,r*.05,-r*.9);x.fillStyle='#e63946';x.fill();st(x,r*.05);
      x.save();x.scale(fc,1);x.beginPath();x.moveTo(r*.45,-r*.45);x.lineTo(r*1.05,-r*.45);x.lineTo(r*1.05,r*.3);x.quadraticCurveTo(r*.75,r*.75,r*.45,r*.3);x.closePath();x.fillStyle=lg(x,-r*.45,r*.6,'#4a7ad8','#1a3a8a');x.fill();st(x,r*.09);
      x.strokeStyle='#ffd166';x.lineWidth=r*.08;x.beginPath();x.moveTo(r*.75,-r*.35);x.lineTo(r*.75,r*.35);x.moveTo(r*.55,-r*.05);x.lineTo(r*.95,-r*.05);x.stroke();x.restore()},
    // 寶箱怪（偽裝成寶箱，靠近才咬人）
    mimic(x,r,ph,fc,awake){const q=awake?Math.abs(Math.sin(ph*TAU)):0;shadow(x,0,r*.75,r*1);
      x.beginPath();x.roundRect(-r,-r*.1,r*2,r*.8,r*.1);x.fillStyle=lg(x,-r*.1,r*.7,'#a0602a','#5e3214');x.fill();st(x,r*.1);
      if(awake){x.fillStyle='#5a0a14';x.beginPath();x.moveTo(-r*.9,-r*.1);x.lineTo(r*.9,-r*.1);x.lineTo(r*.8,-r*.1-q*r*.6);x.lineTo(-r*.8,-r*.1-q*r*.6);x.fill();x.fillStyle='#fff6e0';for(let k=0;k<6;k++){const xx=-r*.75+k*r*.3;x.beginPath();x.moveTo(xx,-r*.1);x.lineTo(xx+r*.12,-r*.32);x.lineTo(xx+r*.24,-r*.1);x.fill()}
        x.fillStyle='#ff6b8a';x.beginPath();x.ellipse(r*.1,-r*.05,r*.45,r*.12,0,0,TAU);x.fill()}
      x.save();x.translate(0,-r*.1);x.rotate(-q*.35);x.beginPath();x.moveTo(-r,0);x.quadraticCurveTo(-r,-r*.75,0,-r*.78);x.quadraticCurveTo(r,-r*.75,r,0);x.closePath();x.fillStyle=lg(x,-r*.8,0,'#c47a36','#7a4018');x.fill();st(x,r*.1);
      if(awake){x.fillStyle='#fff6e0';for(let k=0;k<6;k++){const xx=-r*.75+k*r*.3;x.beginPath();x.moveTo(xx,0);x.lineTo(xx+r*.12,r*.22);x.lineTo(xx+r*.24,0);x.fill()}eye(x,-r*.35,-r*.4,r*.16,fc,'#ff2040',1);eye(x,r*.35,-r*.4,r*.16,fc,'#ff2040',1)}x.restore();
      x.fillStyle='#ffd166';for(const xx of[-r*.7,r*.55]){x.fillRect(xx,-r*.85+(awake?-q*r*.3:0)*0,r*.15,r*1.5)}x.beginPath();x.roundRect(-r*.18,-r*.25,r*.36,r*.35,r*.06);x.fillStyle='#ffe066';x.fill();st(x,r*.06)},
    // ── 地圖專屬怪物 ──
    yeti(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1.02,r*1.05);for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.4-r*.2,r*.5+(s*sw>0?-r*.06:0),r*.4,r*.48,r*.15);x.fillStyle='#d8e4f0';x.fill();st(x,r*.08)}
      for(const s of[-1,1]){x.beginPath();x.ellipse(s*r*.9,r*.1+s*sw*r*.08,r*.25,r*.45,s*.3,0,TAU);x.fillStyle='#e8f0fa';x.fill();st(x,r*.08)}
      x.beginPath();x.moveTo(-r*.85,r*.6);for(let k=0;k<=8;k++){const a=Math.PI+k*Math.PI/8;x.lineTo(Math.cos(a)*r*(.9+(k%2)*.08),Math.sin(a)*r*(.95+(k%2)*.08)-r*.05)}x.lineTo(r*.85,r*.6);x.quadraticCurveTo(0,r*.8,-r*.85,r*.6);x.fillStyle=rg(x,0,-r*.2,r*1.1,'#ffffff','#9ab0c8');x.fill();st(x,r*.1);
      el(x,0,-r*.15,r*.5,r*.4,'#7a9ab8');eye(x,-r*.2,-r*.25,r*.12,fc,'#2a5a9a');eye(x,r*.2,-r*.25,r*.12,fc,'#2a5a9a');x.beginPath();x.moveTo(-r*.25,r*.02);x.quadraticCurveTo(0,r*.12,r*.25,r*.02);st(x,r*.07);x.fillStyle='#fff';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.18,r*.03);x.lineTo(s*r*.13,r*.18);x.lineTo(s*r*.08,r*.05);x.fill()}},
    lion(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*.95,r*1);x.scale(fc,1);for(const [lx,s] of[[-r*.5,1],[r*.3,-1]]){x.beginPath();x.roundRect(lx-r*.12,r*.35+s*sw*r*.06,r*.26,r*.5,r*.08);x.fillStyle='#7a8088';x.fill();st(x,r*.08)}
      x.beginPath();x.ellipse(-r*.15,r*.1,r*.75,r*.5,0,0,TAU);x.fillStyle=rg(x,-r*.15,0,r*.8,'#c8ccd4','#6a7078');x.fill();st(x,r*.1);
      x.beginPath();for(let k=0;k<12;k++){const a=k*TAU/12,rr=k%2?r*.62:r*.5;x.lineTo(r*.45+Math.cos(a)*rr,-r*.25+Math.sin(a)*rr)}x.closePath();x.fillStyle='#4a8a7a';x.fill();st(x,r*.08);
      el(x,r*.5,-r*.25,r*.38,r*.36,rg(x,r*.5,-r*.25,r*.4,'#d8dce4','#7a8088'),r*.09);eye(x,r*.6,-r*.36,r*.12,1,'#e63946',1);el(x,r*.82,-r*.15,r*.1,r*.08,'#3a3a40');
      x.beginPath();x.arc(r*.55,-r*.05,r*.16,.1,Math.PI-.1);x.fillStyle='#8a1a20';x.fill();st(x,r*.05);el(x,r*.42,r*.05,r*.12,r*.12,'#e63946',r*.05)},
    lantern(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.35,r*.6);x.translate(0,b*r*.12-r*.2);x.strokeStyle=O;x.lineWidth=r*.1;x.beginPath();x.moveTo(0,-r*1.05);x.lineTo(0,-r*.75);x.stroke();
      x.fillStyle='#3a2a1a';x.fillRect(-r*.4,-r*.85,r*.8,r*.15);x.fillRect(-r*.4,r*.65,r*.8,r*.15);
      x.save();x.shadowColor='#ff6a3d';x.shadowBlur=r*.8;el(x,0,0,r*.72,r*.72,rg(x,0,0,r*.75,'#ffb070','#c81e1e'));x.restore();st(x,r*.1);
      x.strokeStyle='#8a1010';x.lineWidth=r*.05;for(const s of[-.4,0,.4]){x.beginPath();x.ellipse(0,0,r*.72*Math.abs(s)+.01,r*.7,0,0,TAU);x.stroke()}
      eye(x,-r*.22,-r*.08,r*.15,fc,'#1a0a00');eye(x,r*.22,-r*.08,r*.15,fc,'#1a0a00');x.beginPath();x.arc(0,r*.18,r*.18,.1,Math.PI-.1);x.fillStyle='#5a0a0a';x.fill();
      x.fillStyle='#ffd166';for(let k=0;k<3;k++)x.fillRect(-r*.15+k*r*.12,r*.8,r*.06,r*.3+Math.sin(ph*TAU+k)*r*.05)},
    fox(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.3,r*.6);x.translate(0,b*r*.1-r*.15);x.save();x.scale(fc,1);
      for(let k=0;k<3;k++){x.save();x.translate(-r*.25,r*.25);x.rotate(-.9+k*.55+b*.08);x.beginPath();x.moveTo(0,-r*.18);x.bezierCurveTo(-r*.5,-r*.45,-r*1.1,-r*.35,-r*1.25,0);x.bezierCurveTo(-r*1.1,r*.35,-r*.5,r*.45,0,r*.18);x.closePath();x.globalAlpha=.92;x.fillStyle=lg(x,-r*.3,r*.3,'#bfe8ff','#3a7aff');x.fill();x.globalAlpha=1;st(x,r*.07);el(x,-r*1.05,0,r*.18,r*.14,'#ffffff');x.restore()}
      el(x,0,r*.2,r*.5,r*.42,rg(x,0,r*.2,r*.5,'#ffffff','#e8c8a0'),r*.09);
      x.beginPath();x.moveTo(-r*.35,-r*.25);x.lineTo(-r*.3,-r*.9);x.lineTo(-r*.05,-r*.45);x.lineTo(r*.15,-r*.45);x.lineTo(r*.45,-r*.9);x.lineTo(r*.5,-r*.25);x.quadraticCurveTo(r*.55,r*.1,r*.1,r*.15);x.quadraticCurveTo(-r*.45,r*.1,-r*.35,-r*.25);x.fillStyle=rg(x,0,-r*.3,r*.6,'#ffffff','#f0d8b8');x.fill();st(x,r*.08);
      x.fillStyle='#e63946';x.fillRect(-r*.02,-r*.48,r*.14,r*.14);x.beginPath();x.moveTo(-r*.25,-r*.2);x.lineTo(-r*.05,-r*.15);x.moveTo(r*.15,-r*.15);x.lineTo(r*.35,-r*.2);x.lineWidth=r*.08;x.strokeStyle='#c81e4a';x.stroke();el(x,r*.05,0,r*.06,r*.05,'#3a1a1a');x.restore();
      x.save();x.shadowColor='#5ab8ff';x.shadowBlur=r;el(x,fc*r*.8,-r*.7,r*.15,r*.18,'#bfe8ff');x.restore()},
    mummy(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1.02,r*.85);for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.28-r*.15,r*.45+(s*sw>0?-r*.06:0),r*.3,r*.52,r*.1);x.fillStyle='#d8ccb0';x.fill();st(x,r*.07)}
      x.save();x.scale(fc,1);x.beginPath();x.roundRect(r*.3,-r*.15,r*.8,r*.24,r*.1);x.fillStyle='#e0d4b8';x.fill();st(x,r*.07);x.restore();
      x.beginPath();x.roundRect(-r*.55,-r*1,r*1.1,r*1.55,r*.4);x.fillStyle=rg(x,0,-r*.3,r*1,'#f4ecd8','#a8987a');x.fill();st(x,r*.09);
      x.strokeStyle='#8a7a5a';x.lineWidth=r*.05;for(let k=0;k<7;k++){x.beginPath();x.moveTo(-r*.55,-r*.8+k*r*.22);x.lineTo(r*.55,-r*.7+k*r*.22+(k%2)*r*.08);x.stroke()}
      x.fillStyle='#1a0a14';x.fillRect(-r*.4,-r*.55,r*.8,r*.18);x.save();x.shadowColor='#5aff8a';x.shadowBlur=r*.4;el(x,-r*.17+fc*r*.04,-r*.46,r*.08,r*.06,'#8aff9a');el(x,r*.17+fc*r*.04,-r*.46,r*.08,r*.06,'#8aff9a');x.restore();
      x.beginPath();x.moveTo(r*.3,r*.3);x.quadraticCurveTo(r*.5,r*.6,r*.35,r*.85);x.lineWidth=r*.12;x.strokeStyle='#e0d4b8';x.stroke()},
    scarab(x,r,ph,fc){const sw=Math.sin(ph*TAU*2);shadow(x,0,r*.75,r*.9);for(const s of[-1,1])for(let k=0;k<3;k++){x.beginPath();x.moveTo(s*r*.3,-r*.2+k*r*.3);x.lineTo(s*r*.95,-r*.4+k*r*.4+(k%2?sw:-sw)*r*.1);st(x,r*.14)}
      el(x,0,r*.1,r*.7,r*.6,rg(x,0,0,r*.7,'#5ad8c8','#0a4a5a'),r*.12);x.strokeStyle='#08303a';x.lineWidth=r*.08;x.beginPath();x.moveTo(0,-r*.3);x.lineTo(0,r*.68);x.stroke();el(x,-r*.25,-r*.05,r*.15,r*.1,'#bfffee88');
      el(x,0,-r*.5,r*.38,r*.25,'#1a5a5a',r*.1);x.fillStyle='#ffd166';x.beginPath();x.moveTo(-r*.15,-r*.6);x.lineTo(0,-r*1);x.lineTo(r*.15,-r*.6);x.fill();st(x,r*.05);el(x,-r*.15+fc*r*.05,-r*.52,r*.07,r*.07,'#ffd166');el(x,r*.15+fc*r*.05,-r*.52,r*.07,r*.07,'#ffd166')},
    jackal(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1,r*.9);x.scale(fc,1);for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.28-r*.12,r*.45+(s*sw>0?-r*.06:0),r*.24,r*.52,r*.08);x.fillStyle='#2a2a3a';x.fill();st(x,r*.07)}
      x.beginPath();x.roundRect(-r*.45,-r*.25,r*.9,r*.8,r*.2);x.fillStyle=lg(x,-r*.25,r*.55,'#3a3a4e','#14141e');x.fill();st(x,r*.08);x.fillStyle='#ffd166';x.fillRect(-r*.45,-r*.05,r*.9,r*.12);x.fillRect(-r*.08,-r*.05,r*.16,r*.6);
      x.beginPath();x.moveTo(-r*.25,-r*.25);x.lineTo(-r*.25,-r*1.05);x.lineTo(-r*.05,-r*.6);x.lineTo(r*.1,-r*.6);x.lineTo(r*.15,-r*1.05);x.lineTo(r*.3,-r*.5);x.lineTo(r*.85,-r*.4);x.lineTo(r*.8,-r*.25);x.closePath();x.fillStyle='#2a2a3a';x.fill();st(x,r*.08);
      x.save();x.shadowColor='#ffd166';x.shadowBlur=r*.4;el(x,r*.22,-r*.5,r*.08,r*.06,'#ffe066');x.restore();
      x.beginPath();x.moveTo(r*.65,r*.1);x.lineTo(r*.75,-r*1.1);st(x,r*.14);x.lineWidth=r*.07;x.strokeStyle='#ffd166';x.stroke();x.beginPath();x.arc(r*.75,-r*1.15,r*.14,0,TAU);x.fillStyle='#5ad8c8';x.fill();st(x,r*.05)},
    drone(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.35,r*.7);x.translate(0,b*r*.1-r*.3);
      for(const s of[-1,1]){x.strokeStyle=O;x.lineWidth=r*.12;x.beginPath();x.moveTo(s*r*.4,0);x.lineTo(s*r*.95,-r*.2);x.stroke();x.save();x.globalAlpha=.55;el(x,s*r*.95,-r*.32,r*.45,r*.1,'#bfe8ff');x.restore();x.fillStyle='#4a4a5a';x.fillRect(s*r*.95-r*.06,-r*.32,r*.12,r*.14)}
      el(x,0,0,r*.6,r*.48,rg(x,0,0,r*.6,'#e0e8f4','#6a7a90'),r*.1);x.fillStyle='#1a2030';x.beginPath();x.roundRect(-r*.4,-r*.15,r*.8,r*.3,r*.15);x.fill();
      x.save();x.shadowColor='#ff3d6a';x.shadowBlur=r*.6;el(x,fc*r*.15,0,r*.12,r*.12,'#ff5a7a');x.restore();x.strokeStyle='#5ef0ff';x.lineWidth=r*.05;x.beginPath();x.moveTo(-r*.3,r*.3);x.lineTo(r*.3,r*.3);x.stroke()},
    robot(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1.02,r*1);for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.38-r*.18,r*.45+(s*sw>0?-r*.05:0),r*.36,r*.52,r*.06);x.fillStyle='#3a4050';x.fill();st(x,r*.07)}
      for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.92-r*.2,-r*.25+s*sw*r*.06,r*.4,r*.7,r*.1);x.fillStyle='#5a6478';x.fill();st(x,r*.07)}
      x.beginPath();x.roundRect(-r*.7,-r*.45,r*1.4,r*.98,r*.15);x.fillStyle=lg(x,-r*.45,r*.5,'#8a96ac','#3a4258');x.fill();st(x,r*.09);
      x.save();x.shadowColor='#5ef0ff';x.shadowBlur=r*.5;x.fillStyle='#5ef0ff';x.fillRect(-r*.25,-r*.05,r*.5,r*.08);x.fillRect(-r*.25,r*.12,r*.5,r*.08);x.restore();
      x.beginPath();x.roundRect(-r*.42,-r*1.05,r*.84,r*.6,r*.12);x.fillStyle='#a0acc0';x.fill();st(x,r*.08);x.fillStyle='#14182a';x.fillRect(-r*.32,-r*.9,r*.64,r*.25);
      x.save();x.shadowColor='#ff3d6a';x.shadowBlur=r*.5;x.fillStyle='#ff5a7a';x.fillRect(-r*.24+fc*r*.06,-r*.83,r*.16,r*.1);x.fillRect(r*.08+fc*r*.06,-r*.83,r*.16,r*.1);x.restore();
      x.strokeStyle=O;x.lineWidth=r*.06;x.beginPath();x.moveTo(r*.2,-r*1.05);x.lineTo(r*.3,-r*1.3);x.stroke();el(x,r*.3,-r*1.32,r*.07,r*.07,'#ffd166')},
    glitch(x,r,ph,fc){shadow(x,0,r*1.02,r*.7);const g=Math.floor(ph*6)%3;
      x.beginPath();x.roundRect(-r*.45,-r*.15,r*.9,r*1.05,r*.2);x.fillStyle='#2a1a4a';x.fill();st(x,r*.08);el(x,0,-r*.5,r*.45,r*.45,'#7af0c8',r*.09);
      x.globalCompositeOperation='lighter';x.globalAlpha=.6;x.fillStyle='#ff2a8a';x.fillRect(-r*.5+g*r*.1,-r*.7+g*r*.2,r*.6,r*.12);x.fillStyle='#2af0ff';x.fillRect(-r*.1-g*r*.1,r*.1+g*r*.15,r*.7,r*.1);x.globalCompositeOperation='source-over';x.globalAlpha=1;
      x.fillStyle='#14082a';x.fillRect(-r*.25+fc*r*.05,-r*.6,r*.14,r*.18);x.fillRect(r*.1+fc*r*.05,-r*.6,r*.14,r*.18);x.fillStyle='#14082a';for(let k=0;k<4;k++)x.fillRect(-r*.2+k*r*.11,-r*.3,r*.07,r*.06+(k%2)*r*.04)},
    invader(x,r,ph,fc){const P=['..X.....X..','...X...X...','..XXXXXXX..','.XX.XXX.XX.','XXXXXXXXXXX','X.XXXXXXX.X','X.X.....X.X','...XX.XX...'],P2=['..X.....X..','X..X...X..X','X.XXXXXXX.X','XXX.XXX.XXX','XXXXXXXXXXX','.XXXXXXXXX.','..X.....X..','.X.......X.'],Q=Math.floor(ph*6)%2?P2:P,s=r*2/11;
      shadow(x,0,r*.95,r*.9);x.fillStyle=O;Q.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='X')x.fillRect(-r+i*s-s*.25,-r*.8+j*s-s*.25,s*1.5,s*1.5)}));
      Q.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='X'){x.fillStyle=j<3?'#9aff6a':'#5ad84a';x.fillRect(-r+i*s,-r*.8+j*s,s+.3,s+.3)}}));x.fillStyle='#14082a';x.fillRect(-r+4*s,-r*.8+3*s,s,s);x.fillRect(-r+6*s,-r*.8+3*s,s,s)},
    pixslime(x,r,ph,fc,mini){const q=Math.floor(ph*6)%2,s=r/4;shadow(x,0,r*.9,r*.95);const M=q?['..XXXX..','.XXXXXX.','XXXXXXXX','XXXXXXXX','XXXXXXXX']:['...XX...','.XXXXXX.','XXXXXXXX','XXXXXXXX','.XXXXXX.'];
      x.save();x.translate(0,r*.2);M.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='X'){x.fillStyle=O;x.fillRect(-r+i*s-1,-r*.8+j*s*1.2-1,s+2,s*1.2+2)}}));M.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='X'){x.fillStyle=j<1?'#8ae0ff':j<3?'#3ab8ff':'#1a78d8';x.fillRect(-r+i*s,-r*.8+j*s*1.2,s+.3,s*1.2+.3)}}));
      x.fillStyle='#fff';x.fillRect(-r+2*s,-r*.8+2*s*1.2,s,s*1.2);x.fillRect(-r+5*s,-r*.8+2*s*1.2,s,s*1.2);x.fillStyle='#14082a';x.fillRect(-r+(2+(fc>0?.5:0))*s,-r*.8+2.4*s*1.2,s*.5,s*.6);x.fillRect(-r+(5+(fc>0?.5:0))*s,-r*.8+2.4*s*1.2,s*.5,s*.6);x.restore()},
    blockm(x,r,ph,fc,lit){shadow(x,0,r*.9,r*.95);const C=['#ff5a5a','#ffd166','#5ad84a','#5ab8ff'],s=r*.95;[[-1,-1],[0,-1],[-1,0],[0,0]].forEach(([a,b],i)=>{x.beginPath();x.rect(a*s,b*s,s,s);x.fillStyle=lit?'#ffffff':C[i];x.fill();st(x,r*.1);x.fillStyle='#ffffff66';x.fillRect(a*s+s*.1,b*s+s*.1,s*.8,s*.15)});
      eye(x,-r*.35,-r*.25,r*.18,fc,'#14082a');eye(x,r*.35,-r*.25,r*.18,fc,'#14082a');x.beginPath();x.moveTo(-r*.3,r*.4);x.lineTo(r*.3,r*.4);st(x,r*.1);x.beginPath();x.moveTo(0,-r);x.lineTo(r*.2,-r*1.35);st(x,r*.1);x.save();x.shadowColor='#ffd166';x.shadowBlur=r;el(x,r*.2,-r*1.38,r*.12,r*.12,'#ffe066');x.restore()},
    paint(x,r,ph,fc){const q=Math.sin(ph*TAU);shadow(x,0,r*.9,r*.95);x.translate(0,r*.1);x.scale(1+q*.07,1-q*.07);const C=['#ff5a8a','#ffd166','#5ab8ff'];
      x.beginPath();x.moveTo(-r*.95,r*.7);x.quadraticCurveTo(-r*1.1,-r*.4,-r*.2,-r*.9);x.quadraticCurveTo(r*.2,-r*1.2,r*.5,-r*.8);x.quadraticCurveTo(r*1.1,-r*.4,r*.95,r*.7);x.quadraticCurveTo(0,r*.95,-r*.95,r*.7);x.closePath();const g=x.createLinearGradient(-r,-r,r,r);g.addColorStop(0,C[0]);g.addColorStop(.5,C[1]);g.addColorStop(1,C[2]);x.fillStyle=g;x.fill();st(x,r*.12);
      for(let k=0;k<3;k++){x.beginPath();x.moveTo(-r*.6+k*r*.5,r*.75);x.quadraticCurveTo(-r*.55+k*r*.5,r*1.05,-r*.5+k*r*.5,r*.75);x.fillStyle=C[k];x.fill()}
      eye(x,-r*.3,-r*.2,r*.2,fc,'#2a0a3a');eye(x,r*.3,-r*.2,r*.2,fc,'#2a0a3a');x.beginPath();x.arc(0,r*.12,r*.15,.2,Math.PI-.2);st(x,r*.07);x.save();x.rotate(.5);x.fillStyle='#c8a070';x.fillRect(r*.1,-r*1.25,r*.12,r*.5);x.fillStyle='#3a2a1a';x.fillRect(r*.08,-r*1.35,r*.16,r*.14);x.restore()},
    statue(x,r,ph,fc){shadow(x,0,r*1.02,r*.85);x.beginPath();x.roundRect(-r*.6,r*.6,r*1.2,r*.4,r*.05);x.fillStyle='#b8b0a8';x.fill();st(x,r*.08);
      x.beginPath();x.moveTo(-r*.45,r*.6);x.quadraticCurveTo(-r*.6,-r*.1,-r*.3,-r*.35);x.lineTo(r*.3,-r*.35);x.quadraticCurveTo(r*.6,-r*.1,r*.45,r*.6);x.closePath();x.fillStyle=lg(x,-r*.35,r*.6,'#f8f4ee','#b8b0a4');x.fill();st(x,r*.08);
      x.strokeStyle='#a8a098';x.lineWidth=r*.04;for(let k=0;k<4;k++){x.beginPath();x.moveTo(-r*.3+k*r*.2,-r*.25);x.quadraticCurveTo(-r*.35+k*r*.2,r*.2,-r*.25+k*r*.2,r*.58);x.stroke()}
      x.beginPath();x.arc(0,-r*.65,r*.35,0,TAU);x.fillStyle=rg(x,0,-r*.65,r*.35,'#ffffff','#c8c0b4');x.fill();st(x,r*.08);
      x.fillStyle='#8a8278';for(let k=0;k<5;k++){x.beginPath();x.arc(-r*.28+k*r*.14,-r*.92,r*.08,0,TAU);x.fill()}
      x.strokeStyle='#4a4440';x.lineWidth=r*.05;x.beginPath();x.moveTo(-r*.18,-r*.68);x.lineTo(-r*.06,-r*.68);x.moveTo(r*.06,-r*.68);x.lineTo(r*.18,-r*.68);x.stroke();x.strokeStyle='#6a6460';x.beginPath();x.moveTo(r*.25,-r*.5);x.lineTo(r*.15,-r*.2);x.lineTo(r*.3,r*.1);x.stroke()},
    frame(x,r,ph,fc){const j=Math.abs(Math.sin(ph*TAU));shadow(x,0,r*.95,r*.85*(1-j*.3));x.translate(0,-j*r*.3);
      x.beginPath();x.roundRect(-r*.85,-r*.95,r*1.7,r*1.7,r*.08);x.fillStyle=lg(x,-r,r,'#ffd166','#a8740a');x.fill();st(x,r*.1);x.fillStyle='#1a2a4a';x.fillRect(-r*.62,-r*.72,r*1.24,r*1.24);
      const g=x.createLinearGradient(0,-r*.7,0,r*.5);g.addColorStop(0,'#3a5aa8');g.addColorStop(1,'#1a2a5a');x.fillStyle=g;x.fillRect(-r*.62,-r*.72,r*1.24,r*1.24);x.strokeStyle='#ffd166';x.lineWidth=r*.06;x.beginPath();for(let k=0;k<3;k++){x.moveTo(-r*.5,-r*.3+k*r*.25);x.quadraticCurveTo(0,-r*.55+k*r*.25,r*.5,-r*.3+k*r*.25)}x.stroke();
      eye(x,-r*.25,-r*.1,r*.16,fc,'#14082a');eye(x,r*.25,-r*.1,r*.16,fc,'#14082a');x.beginPath();x.moveTo(-r*.3,r*.25);for(let k=0;k<5;k++)x.lineTo(-r*.3+k*r*.15,r*.25+(k%2?r*.1:0));x.lineWidth=r*.05;x.strokeStyle='#fff';x.stroke();
      for(const s of[-1,1]){el(x,s*r*.85,-r*.95,r*.12,r*.12,'#ffe066',r*.05);el(x,s*r*.85,r*.75,r*.12,r*.12,'#ffe066',r*.05)}},
    flame(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.3,r*.6);x.translate(0,b*r*.1-r*.2);x.save();x.shadowColor='#ff6a1f';x.shadowBlur=r;
      x.beginPath();x.moveTo(0,-r*1.3-b*r*.15);x.bezierCurveTo(r*.5,-r*.8,r*.95,-r*.2,r*.75,r*.35);x.quadraticCurveTo(r*.5,r*.85,0,r*.8);x.quadraticCurveTo(-r*.5,r*.85,-r*.75,r*.35);x.bezierCurveTo(-r*.95,-r*.2,-r*.4,-r*.6,-r*.2,-r*1.05);x.quadraticCurveTo(-r*.05,-r*.7,0,-r*1.3-b*r*.15);x.fillStyle=lg(x,-r*1.2,r*.8,'#fff0a0','#ff3d10');x.fill();x.restore();st(x,r*.09);
      x.beginPath();x.moveTo(0,-r*.5);x.quadraticCurveTo(r*.45,0,r*.3,r*.45);x.quadraticCurveTo(0,r*.65,-r*.3,r*.45);x.quadraticCurveTo(-r*.45,0,0,-r*.5);x.fillStyle='#fff6c0';x.fill();
      eye(x,-r*.2,r*.05,r*.13,fc,'#5a1000');eye(x,r*.2,r*.05,r*.13,fc,'#5a1000');x.beginPath();x.arc(0,r*.3,r*.1,.2,Math.PI-.2);st(x,r*.05)},
    fishman(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1,r*.85);x.scale(fc,1);for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.3-r*.13,r*.45+(s*sw>0?-r*.06:0),r*.26,r*.5,r*.08);x.fillStyle='#2a7a8a';x.fill();st(x,r*.07)}
      x.beginPath();x.ellipse(0,0,r*.62,r*.72,0,0,TAU);x.fillStyle=rg(x,0,0,r*.72,'#7ae0d0','#1a6a7a');x.fill();st(x,r*.1);el(x,r*.05,r*.2,r*.35,r*.35,'#d8f8e8');
      x.beginPath();x.moveTo(-r*.2,-r*.65);x.lineTo(-r*.05,-r*1.05);x.lineTo(r*.1,-r*.7);x.lineTo(r*.25,-r*1);x.lineTo(r*.35,-r*.6);x.closePath();x.fillStyle='#ff8a5a';x.fill();st(x,r*.06);
      eye(x,r*.25,-r*.25,r*.17,1,'#1a3a4a');x.beginPath();x.moveTo(r*.3,r*.02);x.lineTo(r*.6,r*.05);st(x,r*.07);
      x.beginPath();x.moveTo(r*.65,r*.2);x.lineTo(r*.75,-r*1.1);st(x,r*.12);x.lineWidth=r*.06;x.strokeStyle='#c8a060';x.stroke();x.fillStyle='#d8e0e8';x.beginPath();x.moveTo(r*.6,-r*1.05);x.lineTo(r*.75,-r*1.4);x.lineTo(r*.9,-r*1.05);x.moveTo(r*.75,-r*1.1);x.lineTo(r*.75,-r*1.4);x.fill();st(x,r*.04)},
    jellyf(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.4,r*.6);x.translate(0,b*r*.15-r*.25);
      for(let k=0;k<5;k++){const xx=(k-2)*r*.25;x.beginPath();x.moveTo(xx,r*.2);for(let s=1;s<=5;s++)x.lineTo(xx+Math.sin(ph*TAU+s+k)*r*.12,r*.2+s*r*.2);x.lineWidth=r*.07;x.strokeStyle='#ff9fe0';x.stroke()}
      x.beginPath();x.moveTo(-r*.85,r*.25);x.quadraticCurveTo(-r*.95,-r*.85,0,-r*.85);x.quadraticCurveTo(r*.95,-r*.85,r*.85,r*.25);x.quadraticCurveTo(0,r*.05-b*r*.1,-r*.85,r*.25);x.closePath();x.globalAlpha=.85;x.fillStyle=rg(x,0,-r*.3,r*.9,'#ffe0f8','#b84ad8');x.fill();x.globalAlpha=1;st(x,r*.09);
      el(x,-r*.35,-r*.45,r*.18,r*.1,'#ffffffcc');eye(x,-r*.25,-r*.15,r*.13,fc,'#4a0a5a');eye(x,r*.25,-r*.15,r*.13,fc,'#4a0a5a')},
    book(x,r,ph,fc){const f=Math.sin(ph*TAU);shadow(x,0,r*1.35,r*.7);x.translate(0,f*r*.1-r*.3);
      for(const s of[-1,1]){x.save();x.scale(s,1);x.beginPath();x.moveTo(0,-r*.55);x.lineTo(r*.95,-r*(.6+f*.25));x.lineTo(r*.95,r*(.45-f*.25));x.lineTo(0,r*.55);x.closePath();x.fillStyle=s>0?'#8a2a3a':'#7a2232';x.fill();st(x,r*.09);
        x.beginPath();x.moveTo(r*.08,-r*.48);x.lineTo(r*.85,-r*(.52+f*.25));x.lineTo(r*.85,r*(.38-f*.25));x.lineTo(r*.08,r*.48);x.closePath();x.fillStyle='#f8f0dc';x.fill();x.strokeStyle='#a89a80';x.lineWidth=r*.04;for(let k=0;k<4;k++){x.beginPath();x.moveTo(r*.2,-r*.3+k*r*.2);x.lineTo(r*.75,-r*(.32+f*.2)+k*r*.2);x.stroke()}x.restore()}
      x.save();x.shadowColor='#c77dff';x.shadowBlur=r*.6;eye(x,0,-r*.05,r*.25,fc,'#7a2aff',1);x.restore()},
    lavaslime(x,r,ph,fc,mini){const q=Math.sin(ph*TAU);shadow(x,0,r*.9,r*.95);x.translate(0,r*.1);x.scale(1+q*.08,1-q*.08);
      x.beginPath();x.moveTo(-r*.95,r*.7);x.quadraticCurveTo(-r*1.05,-r*.4,0,-r*.88);x.quadraticCurveTo(r*1.05,-r*.4,r*.95,r*.7);x.quadraticCurveTo(0,r*.9,-r*.95,r*.7);x.closePath();x.fillStyle=rg(x,0,-r*.1,r*1.1,'#4a3a3a','#1a1010');x.fill();st(x,r*.12);
      x.save();x.shadowColor='#ff6a1f';x.shadowBlur=r*.5;x.strokeStyle='#ff8a2a';x.lineWidth=r*.1;x.beginPath();x.moveTo(-r*.6,r*.1);x.lineTo(-r*.2,-r*.25);x.lineTo(r*.1,r*.15);x.lineTo(r*.6,-r*.2);x.moveTo(-r*.3,r*.5);x.lineTo(r*.2,r*.4);x.stroke();x.restore();
      x.save();x.shadowColor='#ffd166';x.shadowBlur=r*.4;el(x,-r*.3+fc*r*.05,-r*.35,r*.14,r*.12,'#ffe066');el(x,r*.3+fc*r*.05,-r*.35,r*.14,r*.12,'#ffe066');x.restore()},
    pumpkin(x,r,ph,fc,lit){const q=Math.sin(ph*TAU);shadow(x,0,r*.9,r*1);x.translate(0,r*.1);x.scale(1,1-q*.05);
      x.beginPath();x.moveTo(0,-r*.8);x.lineTo(r*.15,-r*1.2);st(x,r*.18);x.lineWidth=r*.1;x.strokeStyle='#4a7a2a';x.stroke();
      for(const k of[-.55,.55,0]){el(x,k*r,0,r*(k?.55:.6),r*.75,rg(x,k*r,-r*.2,r*.8,lit?'#ffffff':'#ffb040','#c85a10'),r*.1)}
      x.save();x.shadowColor='#ffd166';x.shadowBlur=r*.6;x.fillStyle=lit?'#ff3d1f':'#ffe066';x.beginPath();x.moveTo(-r*.45,-r*.25);x.lineTo(-r*.25,-r*.45);x.lineTo(-r*.1,-r*.2);x.closePath();x.moveTo(r*.45,-r*.25);x.lineTo(r*.25,-r*.45);x.lineTo(r*.1,-r*.2);x.closePath();
      x.moveTo(-r*.5,r*.15);x.lineTo(-r*.3,r*.3);x.lineTo(-r*.15,r*.15);x.lineTo(0,r*.32);x.lineTo(r*.15,r*.15);x.lineTo(r*.3,r*.3);x.lineTo(r*.5,r*.15);x.quadraticCurveTo(0,r*.6,-r*.5,r*.15);x.fill();x.restore()},
    alien(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*1,r*.7);for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.2,r*.4);x.lineTo(s*r*.3+s*sw*r*.1,r*.95);st(x,r*.2);x.lineWidth=r*.1;x.strokeStyle='#8ad8a0';x.stroke()}
      x.beginPath();x.roundRect(-r*.3,-r*.05,r*.6,r*.55,r*.2);x.fillStyle='#c8d0dc';x.fill();st(x,r*.08);
      x.beginPath();x.moveTo(0,-r*1.15);x.bezierCurveTo(r*.85,-r*1.15,r*.75,-r*.15,0,0);x.bezierCurveTo(-r*.75,-r*.15,-r*.85,-r*1.15,0,-r*1.15);x.fillStyle=rg(x,0,-r*.6,r*.8,'#bff8c8','#4aa86a');x.fill();st(x,r*.09);
      for(const s of[-1,1]){x.save();x.translate(s*r*.28+fc*r*.04,-r*.5);x.rotate(s*.5);el(x,0,0,r*.22,r*.12,'#0a1410');el(x,-s*r*.06,-r*.03,r*.06,r*.04,'#8affc8');x.restore()}
      x.strokeStyle=O;x.lineWidth=r*.05;x.beginPath();x.moveTo(-r*.2,-r*1.05);x.lineTo(-r*.35,-r*1.4);x.moveTo(r*.2,-r*1.05);x.lineTo(r*.35,-r*1.4);x.stroke();el(x,-r*.35,-r*1.43,r*.08,r*.08,'#ff5ad8');el(x,r*.35,-r*1.43,r*.08,r*.08,'#ff5ad8')},
    cloudm(x,r,ph,fc){const b=Math.sin(ph*TAU);shadow(x,0,r*1.35,r*.8);x.translate(0,b*r*.1-r*.3);
      x.save();x.globalAlpha=.8;x.strokeStyle='#9fdcff';x.lineWidth=r*.06;for(let k=0;k<4;k++){const xx=-r*.45+k*r*.3,yy=r*.45+((ph*3+k*.3)%1)*r*.5;x.beginPath();x.moveTo(xx,yy);x.lineTo(xx-r*.05,yy+r*.15);x.stroke()}x.restore();
      [[-.5,.05,.45],[.5,.05,.45],[0,-.2,.6],[-.25,.25,.4],[.25,.25,.4]].forEach(([a,c2,s])=>el(x,a*r,c2*r,s*r,s*r,'#4a5068',r*.1));[[-.5,.05,.45],[.5,.05,.45],[0,-.2,.6],[-.25,.25,.4],[.25,.25,.4]].forEach(([a,c2,s])=>el(x,a*r,c2*r,s*r*.9,s*r*.9,rg(x,a*r,c2*r,s*r,'#b8c0d8','#5a6078')));
      x.save();x.shadowColor='#ffe066';x.shadowBlur=r*.5;x.fillStyle='#ffe066';x.beginPath();x.moveTo(r*.15,r*.35);x.lineTo(-r*.05,r*.75);x.lineTo(r*.08,r*.72);x.lineTo(-r*.08,r*1.1);x.lineTo(r*.25,r*.6);x.lineTo(r*.1,r*.62);x.closePath();x.fill();x.restore();
      eye(x,-r*.22,-r*.1,r*.14,fc,'#1a1a3a');eye(x,r*.22,-r*.1,r*.14,fc,'#1a1a3a');x.beginPath();x.moveTo(-r*.4,-r*.32);x.lineTo(-r*.08,-r*.22);x.moveTo(r*.4,-r*.32);x.lineTo(r*.08,-r*.22);st(x,r*.07)},
    gummy(x,r,ph,fc,mini){const q=Math.sin(ph*TAU);shadow(x,0,r*.95,r*.85);x.translate(0,r*.05);x.scale(1+q*.06,1-q*.06);x.globalAlpha=.9;
      for(const s of[-1,1]){el(x,s*r*.55,-r*.75,r*.22,r*.22,'#ff5a8a',r*.07);el(x,s*r*.35,r*.75,r*.25,r*.18,'#ff5a8a',r*.07)}
      x.beginPath();x.ellipse(0,r*.25,r*.62,r*.58,0,0,TAU);x.fillStyle=rg(x,0,r*.2,r*.65,'#ffb0c8','#e02a6a');x.fill();st(x,r*.09);
      x.beginPath();x.ellipse(0,-r*.4,r*.55,r*.48,0,0,TAU);x.fillStyle=rg(x,0,-r*.45,r*.55,'#ffc0d8','#e83a7a');x.fill();st(x,r*.09);x.globalAlpha=1;
      el(x,-r*.25,-r*.6,r*.12,r*.07,'#ffffffcc');el(x,-r*.18+fc*r*.04,-r*.42,r*.07,r*.08,'#2a0a1a');el(x,r*.18+fc*r*.04,-r*.42,r*.07,r*.08,'#2a0a1a');el(x,fc*r*.04,-r*.28,r*.08,r*.05,'#8a1a3a')},
    raptor(x,r,ph,fc){const sw=Math.sin(ph*TAU);shadow(x,0,r*.95,r*1.1);x.scale(fc,1);
      for(const s of[-1,1]){x.beginPath();x.moveTo(-r*.1+s*r*.12,r*.25);x.lineTo(-r*.15+s*sw*r*.2,r*.6);x.lineTo(-r*.05+s*sw*r*.25,r*.9);st(x,r*.18);x.lineWidth=r*.1;x.strokeStyle='#4a8a3a';x.stroke()}
      x.beginPath();x.moveTo(-r*.5,0);x.quadraticCurveTo(-r*1.3,-r*.1,-r*1.5,-r*.4);x.quadraticCurveTo(-r*1.1,r*.15,-r*.4,r*.35);x.closePath();x.fillStyle='#5aa84a';x.fill();st(x,r*.08);
      x.beginPath();x.ellipse(-r*.1,r*.1,r*.6,r*.4,-.2,0,TAU);x.fillStyle=rg(x,-r*.1,0,r*.6,'#8ad86a','#3a7a2a');x.fill();st(x,r*.09);x.fillStyle='#2a5a1a';for(let k=0;k<3;k++)x.fillRect(-r*.4+k*r*.25,-r*.15,r*.1,r*.25);
      x.beginPath();x.moveTo(r*.25,-r*.05);x.quadraticCurveTo(r*.35,-r*.6,r*.55,-r*.7);x.lineTo(r*1.05,-r*.55);x.lineTo(r*1,-r*.3);x.lineTo(r*.55,-r*.3);x.quadraticCurveTo(r*.45,0,r*.4,r*.15);x.closePath();x.fillStyle=rg(x,r*.6,-r*.5,r*.5,'#9ae07a','#3a7a2a');x.fill();st(x,r*.08);
      eye(x,r*.6,-r*.58,r*.1,1,'#ffd000',1);x.fillStyle='#fff';for(let k=0;k<4;k++){x.beginPath();x.moveTo(r*.62+k*r*.1,-r*.32);x.lineTo(r*.66+k*r*.1,-r*.22);x.lineTo(r*.7+k*r*.1,-r*.32);x.fill()}
      x.beginPath();x.moveTo(r*.3,r*.05);x.lineTo(r*.5,r*.2);x.lineTo(r*.45,r*.3);st(x,r*.08)},
    boss(x,r,ph,fc){const fl=Math.sin(ph*TAU);shadow(x,0,r*1.02,r*1.2);x.translate(0,fl*r*.03);
      for(const s of[-1,1]){x.save();x.scale(s,1);x.beginPath();x.moveTo(r*.55,-r*.25);x.quadraticCurveTo(r*1.3,-r*(1.15+fl*.25),r*1.95,-r*(.95+fl*.3));x.lineTo(r*1.7,-r*.45);x.quadraticCurveTo(r*1.5,-r*.4,r*1.35,-r*.1);x.quadraticCurveTo(r*1.15,-r*.2,r*.95,r*.15);x.quadraticCurveTo(r*.8,-r*.05,r*.6,r*.2);x.closePath();x.fillStyle=lg(x,-r*1.2,r*.2,'#5a2a7a','#1e0a30');x.fill();st(x,r*.07);
        x.strokeStyle='#7a4a9a';x.lineWidth=r*.035;x.beginPath();x.moveTo(r*.6,-r*.15);x.lineTo(r*1.35,-r*.1);x.moveTo(r*.62,-r*.2);x.lineTo(r*1.7,-r*.45);x.stroke();x.restore()}
      for(const s of[-1,1]){x.beginPath();x.roundRect(s*r*.4-r*.17,r*.55,r*.34,r*.42,r*.1);x.fillStyle='#3a0c1e';x.fill();st(x,r*.06);x.fillStyle='#f0e6d0';for(let k=0;k<3;k++){x.beginPath();x.moveTo(s*r*.4-r*.15+k*r*.12,r*.95);x.lineTo(s*r*.4-r*.1+k*r*.12,r*1.05);x.lineTo(s*r*.4-r*.05+k*r*.12,r*.95);x.fill()}}
      x.beginPath();x.moveTo(-r*.8,r*.62);x.quadraticCurveTo(-r*.98,-r*.35,-r*.45,-r*.7);x.quadraticCurveTo(0,-r*.88,r*.45,-r*.7);x.quadraticCurveTo(r*.98,-r*.35,r*.8,r*.62);x.quadraticCurveTo(0,r*.82,-r*.8,r*.62);x.fillStyle=rg(x,0,-r*.1,r*1,'#b8304e','#3a0818');x.fill();st(x,r*.07);
      x.save();x.shadowColor='#ff3df0';x.shadowBlur=r*.5;x.beginPath();x.moveTo(0,r*.05);x.lineTo(r*.18,r*.3);x.lineTo(0,r*.55);x.lineTo(-r*.18,r*.3);x.closePath();x.fillStyle='#ff7af0';x.fill();x.restore();st(x,r*.04);
      x.strokeStyle='#ff7af088';x.lineWidth=r*.03;x.beginPath();x.arc(0,r*.3,r*.3,0,TAU);x.stroke();
      for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.3,-r*.62);x.bezierCurveTo(s*r*.7,-r*.85,s*r*1.05,-r*1.05,s*r*.75,-r*1.5);x.bezierCurveTo(s*r*.85,-r*1.1,s*r*.5,-r*.95,s*r*.12,-r*.72);x.closePath();x.fillStyle=lg(x,-r*1.5,-r*.6,'#fff2d8','#8a7a5a');x.fill();st(x,r*.05);
        x.strokeStyle='#6a5a3a';x.lineWidth=r*.025;for(let k=1;k<4;k++){x.beginPath();x.moveTo(s*r*(.3+k*.12),-r*(.68+k*.08));x.lineTo(s*r*(.22+k*.14),-r*(.78+k*.1));x.stroke()}}
      x.beginPath();x.moveTo(-r*.48,-r*.42);x.lineTo(-r*.08,-r*.25);x.moveTo(r*.48,-r*.42);x.lineTo(r*.08,-r*.25);st(x,r*.08);
      x.save();x.shadowColor='#ffe066';x.shadowBlur=r*.4;for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.42,-r*.3);x.quadraticCurveTo(s*r*.25,-r*.12,s*r*.1,-r*.22);x.quadraticCurveTo(s*r*.25,-r*.32,s*r*.42,-r*.3);x.fillStyle='#ffe066';x.fill()}x.restore();
      x.beginPath();x.moveTo(-r*.3,-r*.02);x.quadraticCurveTo(0,r*.12,r*.3,-r*.02);x.lineTo(r*.22,r*.08);x.quadraticCurveTo(0,r*.2,-r*.22,r*.08);x.closePath();x.fillStyle='#1a0208';x.fill();st(x,r*.04);
      x.fillStyle='#fff';for(let k=0;k<4;k++){const xx=-r*.2+k*r*.13;x.beginPath();x.moveTo(xx,r*.02);x.lineTo(xx+r*.05,r*.11);x.lineTo(xx+r*.1,r*.03);x.fill()}}
  };
  const spr=(ty,r,fr,fc,fl)=>{const R=Math.round(r),key=ty+'|'+R+'|'+fr+'|'+fc+'|'+fl;let k=MC.get(key);if(k)return k;
    const pad=R*2.25,sz=pad*2;k=mk(sz*SC,sz*SC);const x=k.getContext('2d');x.scale(SC,SC);x.translate(pad,pad);
    const b0=ty.split('_')[0],fx=ty.includes('_');DR[b0==='mini'?'jelly':b0](x,R,fr/6,fc,b0==='mini'||fx);
    if(fl){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,255,255,.82)';x.fillRect(0,0,k.width,k.height)}
    k.pad=pad;if(MC.size>600)MC.clear();MC.set(key,k);return k};
  const tyOf=e=>e.boss?(e.bd||'boss'):e.gold?'gold':e.bh==='mini'?(e.src==='pixslime'?'pixslime_m':'mini'):e.ty==='dash'?'boar':e.ty==='shoot'?'eyeb':e.ty==='split'?'jelly':e.bh==='skel'?(e.down>0?'bones':'skel'):e.bh==='bomber'?e.ty+(e.lit>0&&Math.floor(e.lit*10)%2?'_l':''):e.ty==='mimic'?(e.awake?'mimic_a':'mimic'):e.ty&&DR[e.ty]?e.ty:e.r>12?'ogre':'bat';
  const drawMon=(c,e,sx,sy,t,fc)=>{const ty=tyOf(e),ph=e.ph||(e.ph=Math.random()*6),sp=ty==='bat'?14:ty==='boss'||ty==='golem'?5:ty==='mimic'||ty==='bones'?0:9,fr=Math.floor((t*sp+ph))%6;
    const k=spr(ty,e.r,fr,fc,e.hf>0?1:0),p=k.pad;c.drawImage(k,sx-p,sy-p,p*2,p*2)};

  /* ── 特效 ── */
  const jag=(x0,y0,x1,y1,n,amp)=>{const pts=[[x0,y0]];for(let i=1;i<n;i++){const t=i/n;pts.push([x0+(x1-x0)*t+(Math.random()-.5)*amp,y0+(y1-y0)*t+(Math.random()-.5)*amp*.4])}pts.push([x1,y1]);return pts};
  const bolt=(x,y)=>{const top=jag(x+(Math.random()-.5)*60,y-240,x,y,9,34),br=[];for(let k=0;k<2;k++){const i=2+Math.floor(Math.random()*5),[bx,by]=top[i];br.push(jag(bx,by,bx+(Math.random()-.5)*70,by+30+Math.random()*40,4,16))}return[top,...br]};
  const line=(c,pts,ox,oy)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]+ox,p[1]+oy):c.moveTo(p[0]+ox,p[1]+oy))};
  const drawBolt=(c,z,ox,oy)=>{const a=Math.min(1,z.l*5);c.save();c.lineCap='round';c.lineJoin='round';
    z.pts.forEach((pts,i)=>{const w=i?.6:1;c.globalAlpha=a*.35;c.strokeStyle='#4aa8ff';c.lineWidth=12*w;line(c,pts,ox,oy);c.stroke();c.globalAlpha=a*.8;c.strokeStyle='#9fdcff';c.lineWidth=5*w;c.stroke();c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=2*w;c.stroke()});
    const age=(.3-z.l)/.3,rr=6+age*30;c.globalAlpha=a;c.strokeStyle='#bfe8ff';c.lineWidth=3*(1-age)+1;c.beginPath();c.ellipse(z.x+ox,z.y+oy,rr,rr*.45,0,0,TAU);c.stroke();
    SP.glow(c,z.x+ox,z.y+oy,34,'#9fdcff',a*.9);c.restore()};
  const dagger=(c,x,y,a,gold)=>{c.save();c.translate(x,y);c.rotate(a);
    c.globalAlpha=.35;c.fillStyle=gold?'#ffd166':'#bfe8ff';c.beginPath();c.moveTo(-26,-2);c.lineTo(4,-3);c.lineTo(4,3);c.lineTo(-26,2);c.fill();c.globalAlpha=1;
    c.beginPath();c.moveTo(12,0);c.lineTo(0,-3.4);c.lineTo(-2,-3.4);c.lineTo(-2,3.4);c.lineTo(0,3.4);c.closePath();c.fillStyle=gold?'#fff0b0':'#eef6ff';c.fill();c.strokeStyle=O;c.lineWidth=1.3;c.stroke();
    c.strokeStyle=gold?'#c88a00':'#8aa4c0';c.lineWidth=1;c.beginPath();c.moveTo(-1,0);c.lineTo(10,0);c.stroke();
    c.fillStyle='#ffd166';c.fillRect(-3.5,-5.5,2.4,11);c.strokeStyle=O;c.lineWidth=1;c.strokeRect(-3.5,-5.5,2.4,11);
    c.fillStyle='#7a3a1a';c.fillRect(-9,-1.8,5.6,3.6);c.strokeRect(-9,-1.8,5.6,3.6);c.restore()};
  const shot=(c,b,x,y)=>{const sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp;c.save();c.lineCap='round';
    const g=c.createLinearGradient(x-ux*30,y-uy*30,x,y);g.addColorStop(0,'#ffb70300');g.addColorStop(1,'#ffd166dd');c.strokeStyle=g;c.lineWidth=7;c.beginPath();c.moveTo(x-ux*30,y-uy*30);c.lineTo(x,y);c.stroke();
    c.strokeStyle='#fff8d0';c.lineWidth=2.5;c.beginPath();c.moveTo(x-ux*14,y-uy*14);c.lineTo(x,y);c.stroke();c.restore();
    SP.glow(c,x,y,14,'#ffd166',.8);c.beginPath();c.arc(x,y,4.2,0,TAU);c.fillStyle='#fffbe8';c.fill();c.lineWidth=1.2;c.strokeStyle='#ff9f1a';c.stroke()};
  const axe=(c,x,y,rot,R,ev)=>{for(let k=RAW.axe1?0:3;k>=0;k--){c.save();c.translate(x,y);c.rotate(rot-k*.38);c.globalAlpha=k?.16/k*2:1;const s=R/16;c.scale(s,s);
      c.beginPath();c.moveTo(-2,14);c.lineTo(-2,-14);c.lineTo(2,-14);c.lineTo(2,14);c.closePath();c.fillStyle='#8a5a2e';c.fill();c.strokeStyle=O;c.lineWidth=1.6;if(!k)c.stroke();
      c.beginPath();if(ev){c.moveTo(1,-13);c.quadraticCurveTo(22,-16,26,4);c.quadraticCurveTo(16,-6,1,-6);}else{c.moveTo(1,-14);c.quadraticCurveTo(16,-16,16,-4);c.quadraticCurveTo(16,6,1,4);}c.closePath();
      c.fillStyle=ev?'#b388ff':'#d8e2ee';c.fill();if(!k){c.stroke();c.strokeStyle='#ffffff';c.lineWidth=1.4;c.beginPath();ev?(c.moveTo(6,-13),c.quadraticCurveTo(20,-13,24,1)):(c.moveTo(12,-12),c.quadraticCurveTo(15,-4,12,2));c.stroke()}
      c.restore()}};
  const holy=(c,h,x,y,t)=>{const age=h.l0-h.l,s=Math.min(1,age/.22),R=h.r*s,a=Math.min(1,h.l*2);c.save();c.globalAlpha=a;
    const F=h.fire,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,F?'#ffd06655':'#bff8ff55');g.addColorStop(.75,F?'#ff5a1f44':'#5ad8f033');g.addColorStop(1,F?'#ff8a3d88':'#a8f4ff88');c.fillStyle=g;c.beginPath();c.ellipse(x,y,R,R*.62,0,0,TAU);c.fill();
    c.strokeStyle=F?'#ffd0a0':'#e6fdff';c.lineWidth=2;c.globalAlpha=a*(.6+.3*Math.sin(t*10));c.stroke();
    c.setLineDash([6,8]);c.lineDashOffset=-t*30;c.strokeStyle='#bff8ff';c.lineWidth=1.4;c.globalAlpha=a*.7;c.beginPath();c.ellipse(x,y,R*.7,R*.7*.62,0,0,TAU);c.stroke();c.setLineDash([]);
    if(age<.25){c.globalAlpha=(1-age/.25);c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.ellipse(x,y,R*1.15,R*.7,0,0,TAU);c.stroke()}
    for(let k=0;k<10;k++){const a2=k*2.4+h.r,d=R*(.15+((k*37)%10)/12),px=x+Math.cos(a2)*d,py=y+Math.sin(a2)*d*.62-((t*36+k*11)%30);c.globalAlpha=a*(1-((t*36+k*11)%30)/30);if(F){c.fillStyle=k%2?'#ffd166':'#ff6a1f';c.beginPath();c.moveTo(px,py-6);c.quadraticCurveTo(px+3,py,px,py+2);c.quadraticCurveTo(px-3,py,px,py-6);c.fill()}else{c.fillStyle='#ffffff';c.fillRect(px-.8,py-3,1.6,6);c.fillRect(px-3,py-.8,6,1.6)}}
    c.restore()};
  const chest=(c,x,y,t)=>{c.save();c.translate(x,y);c.globalAlpha=.55;for(let k=0;k<8;k++){c.save();c.rotate(t*.8+k*.785);const g=c.createLinearGradient(0,0,0,-60);g.addColorStop(0,'#ffe066aa');g.addColorStop(1,'#ffe06600');c.fillStyle=g;c.beginPath();c.moveTo(-5,0);c.lineTo(0,-60);c.lineTo(5,0);c.fill();c.restore()}c.globalAlpha=1;
    const by=Math.sin(t*4)*2;shadow(c,0,14,18);c.translate(0,by);
    c.beginPath();c.roundRect(-17,-4,34,18,3);c.fillStyle=lg(c,-4,14,'#a0602a','#5e3214');c.fill();st(c,1.6);
    c.beginPath();c.moveTo(-17,-4);c.quadraticCurveTo(-17,-16,0,-17);c.quadraticCurveTo(17,-16,17,-4);c.closePath();c.fillStyle=lg(c,-17,-4,'#c47a36','#7a4018');c.fill();st(c,1.6);
    c.fillStyle='#ffd166';for(const xx of[-12,9]){c.fillRect(xx,-15,3,29);c.strokeStyle=O;c.lineWidth=1;c.strokeRect(xx,-15,3,29)}
    c.beginPath();c.roundRect(-4,-7,8,9,2);c.fillStyle='#ffe066';c.fill();st(c,1.2);el(c,0,-3.5,1.4,1.6,'#3a1a00');c.restore()};
  const GEMC={1:['#22b8ff','#9ff6ff','#e6fdff','#5ef0ff',1],2:['#2ee87a','#a8ffcc','#effff4','#5effa0',1.2],3:['#ff2e5a','#ffa0b4','#fff0f3','#ff5e7e',1.55]};
  const gem=(c,x,y,t,ph,tier)=>{const G=GEMC[tier||1],s=G[4],b=Math.sin(t*5+ph)*1.6;el(c,x,y+6*s,4.2*s,1.5*s,'#00000066');y+=b-2;
    SP.glow(c,x,y,13*s,G[3],.55);c.beginPath();c.moveTo(x,y-7*s);c.lineTo(x+5*s,y-1.5*s);c.lineTo(x,y+6*s);c.lineTo(x-5*s,y-1.5*s);c.closePath();c.fillStyle=G[0];c.fill();c.lineWidth=1.4;c.strokeStyle='#041a2a';c.stroke();
    c.beginPath();c.moveTo(x,y-7*s);c.lineTo(x+5*s,y-1.5*s);c.lineTo(x,y-.5*s);c.closePath();c.fillStyle=G[1];c.fill();c.beginPath();c.moveTo(x,y-7*s);c.lineTo(x-5*s,y-1.5*s);c.lineTo(x,y-.5*s);c.closePath();c.fillStyle=G[2];c.fill();
    const tw=(t*1.3+ph)%3;if(tw<.35){const k=Math.sin(tw/.35*Math.PI)*5*s,sx=x+3*s,sy=y-7*s;c.save();c.fillStyle='#fff';c.beginPath();c.moveTo(sx,sy-k);c.lineTo(sx+.8,sy);c.lineTo(sx,sy+k);c.lineTo(sx-.8,sy);c.fill();c.beginPath();c.moveTo(sx-k,sy);c.lineTo(sx,sy+.8);c.lineTo(sx+k,sy);c.lineTo(sx,sy-.8);c.fill();c.restore()}};
  // 世界座標的短暫特效：命中火花、死亡煙圈、傷害數字
  const FX=[];
  const add=o=>{if(FX.length<160)FX.push(o)};
  const hit=(x,y,c,d,cr,h,an)=>{add({k:'sp',x,y,l:.26,m:.26,c:c||'#fff3b0',a:an==null?Math.random()*6:an,h,cr});if(d!=null&&(cr||d>=3)&&FX.filter(f=>f.k==='n').length<12)add({k:'n',x:x+(Math.random()-.5)*8,y:y-8,l:cr?.8:.55,m:cr?.8:.55,v:d>=10?Math.round(d):Math.round(d*10)/10,cr})};
  const ring=(x,y,r,c)=>add({k:'ring',x,y,r,c,l:.4,m:.4});const boom=(x,y,r,c,h)=>add({k:'boom',x,y,r,c,h,l:.6,m:.6,a:Math.random()*6});
  /* 出手的一瞬間：手邊閃光、冰環 */const cast=(x,y,h,r)=>{if(SOLID.on())add(h==='nova'?{k:'nova',x,y,r,l:.5,m:.5}:{k:'cast',x,y,h,r:r||40,l:.2,m:.2,a:Math.random()*6})};const want=()=>{};
  const die=(x,y,c,r,h)=>add({k:'die',x,y,l:.5,m:.5,c,h,r:r||10});
  const step=dt=>{for(const f of FX)f.l-=dt;for(let i=FX.length-1;i>=0;i--)if(FX[i].l<=0)FX.splice(i,1)};
  const drawFX=(c,ox,oy)=>{c.save();for(const f of FX){const x=f.x+ox,y=f.y+oy,q=1-f.l/f.m;
    if(f.k==='sp'){c.globalAlpha=1-q;c.strokeStyle=f.c;c.lineWidth=2.2;c.lineCap='round';for(let k=0;k<5;k++){const a=f.a+k*1.257,r0=3+q*6,r1=6+q*14;c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.stroke()}c.fillStyle='#fff';c.beginPath();c.arc(x,y,4*(1-q),0,TAU);c.fill()}
    else if(f.k==='die'){c.globalAlpha=(1-q)*.85;c.strokeStyle=f.c;c.lineWidth=4*(1-q)+1;c.beginPath();c.ellipse(x,y,f.r*(.6+q*1.6),f.r*(.3+q*.8),0,0,TAU);c.stroke();c.fillStyle='#d8c8f0';for(let k=0;k<5;k++){const a=k*1.257+f.r,d=f.r*(.3+q*1.2);c.globalAlpha=(1-q)*.6;c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.5-q*12,f.r*.35*(1-q*.6),0,TAU);c.fill()}
      c.globalAlpha=(1-q);c.fillStyle='#ffffff';c.beginPath();c.ellipse(x,y-q*30-4,3,5,0,0,TAU);c.fill()}
    else if(f.k==='n'){c.globalAlpha=Math.min(1,(1-q)*2);const sz=f.cr?16+4*Math.max(0,1-q*4):12;c.font=`800 ${sz}px -apple-system,sans-serif`;c.textAlign='center';c.lineWidth=3;c.strokeStyle='#1a0a14';const yy=y-q*22;c.strokeText(f.v,x,yy);c.fillStyle=f.cr?'#ffe066':'#fff6d0';c.fillText(f.v,x,yy)}
    else if(f.k==='ring'){c.globalAlpha=1-q;c.strokeStyle=f.c;c.lineWidth=6*(1-q)+1;c.beginPath();c.ellipse(x,y,f.r*(.3+q*.7),f.r*(.3+q*.7)*.62,0,0,TAU);c.stroke()}
    else if(f.k==='boom'){const R2=f.r*(.4+Math.sqrt(q)*.75);if(q<.35){const k=1-q/.35;c.globalAlpha=k;const g=c.createRadialGradient(x,y,0,x,y,R2*.8);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#fff0a0');g.addColorStop(1,f.c+'00');c.fillStyle=g;c.beginPath();c.ellipse(x,y,R2*.8,R2*.6,0,0,TAU);c.fill()}
      c.globalAlpha=(1-q)*.9;c.strokeStyle=f.c;c.lineWidth=5*(1-q)+1;c.beginPath();c.ellipse(x,y,R2,R2*.68,0,0,TAU);c.stroke();c.strokeStyle='#fff6d0';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,R2*.92,R2*.62,0,0,TAU);c.stroke();
      for(let k=0;k<5;k++){const a=f.a+k*1.26,d=R2*(.25+q*.45);c.globalAlpha=(1-q)*.3;c.fillStyle='#c8c0b8';c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.6-q*16,f.r*.22*(.6+q),0,TAU);c.fill()}
      c.strokeStyle='#ffd166';c.lineWidth=2;c.lineCap='round';for(let k=0;k<10;k++){const a=f.a*3+k*.628,d0=R2*(.3+q*.9),d1=d0+6*(1-q);c.globalAlpha=1-q;c.beginPath();c.moveTo(x+Math.cos(a)*d0,y+Math.sin(a)*d0*.68);c.lineTo(x+Math.cos(a)*d1,y+Math.sin(a)*d1*.68);c.stroke()}}}

    c.restore()};
  const reset=()=>{FX.length=0};

  /* ── 每張地圖的地板（都壓低亮度與彩度，讓水晶和怪物跳出來） ── */
  const FLS={};
  const PAL={grave:['#25222b','#2b2832','#201d26','#3a3442'],forest:['#1d2a1f','#23331f','#18241a','#2e3e26'],snow:['#56677c','#61738a','#4c5d72','#7488a0'],dungeon:['#2a2623','#322d29','#221f1c','#3c3631'],temple:['#3a1f1f','#432525','#331a1a','#5a3a22'],desert:['#5e4c33','#6a573b','#54442d','#7a6644'],cyber:['#11131d','#161a28','#0d0f18','#1a3a4a'],pixel:['#191a2c','#1f2036','#15162a','#2a2c48'],museum:['#3a3430','#433c37','#332e2a','#4e4640'],grass:['#2a3420','#33421f','#202c18','#42582a']};
  const floorStyle=(st0,P2,pat2)=>{if(SOLID.on()){const f=GX14.floor(st0,P2||PAL[st0]||PAL.grass,pat2||st0);if(f)return f}if(FLS[st0])return FLS[st0];const pat=pat2||st0;if(st0==='grass'){FLS.grass=floor();return FLS.grass}
    const k=mk(FS*2,FS*2),x=k.getContext('2d');x.scale(2,2);const r=srnd(st0.length*131+st0.charCodeAt(0)*7);
    const P={grave:['#25222b','#2b2832','#201d26','#3a3442'],forest:['#1d2a1f','#23331f','#18241a','#2e3e26'],snow:['#56677c','#61738a','#4c5d72','#7488a0'],dungeon:['#2a2623','#322d29','#221f1c','#3c3631'],
      temple:['#3a1f1f','#432525','#331a1a','#5a3a22'],desert:['#5e4c33','#6a573b','#54442d','#7a6644'],cyber:['#11131d','#161a28','#0d0f18','#1a3a4a'],pixel:['#191a2c','#1f2036','#15162a','#2a2c48'],museum:['#3a3430','#433c37','#332e2a','#4e4640']}[st0]||P2||['#262a24','#2d3229','#22261f','#323c2c'];
    x.fillStyle=P[0];x.fillRect(0,0,FS,FS);
    const wrap=f=>{for(const dx of[-FS,0,FS])for(const dy of[-FS,0,FS]){x.save();x.translate(dx,dy);f();x.restore()}};
    for(let i=0;i<26;i++){const px=r()*FS,py=r()*FS,rr=50+r()*100,col=P[1+(i%2)];wrap(()=>{const g=x.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,col);g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(px-rr,py-rr,rr*2,rr*2)})}
    if(pat==='dungeon'||pat==='temple'){const bw=st0==='temple'?48:60,bh=st0==='temple'?24:40;for(let j=0;j*bh<FS;j++)for(let i=-1;i*bw<FS;i++){const px=i*bw+(j%2?bw/2:0),py=j*bh;x.strokeStyle=P[2];x.lineWidth=2;x.strokeRect(px,py,bw,bh);x.fillStyle='#ffffff06';x.fillRect(px+2,py+2,bw-4,3)}
      if(pat==='temple')for(let i=0;i<10;i++){const px=r()*FS,py=r()*FS;wrap(()=>{x.strokeStyle=P[3];x.lineWidth=1.5;x.beginPath();x.arc(px,py,10,0,TAU);x.moveTo(px-14,py);x.lineTo(px+14,py);x.moveTo(px,py-14);x.lineTo(px,py+14);x.stroke()})}}
    if(pat==='museum'){const s=60;for(let j=0;j*s<FS;j++)for(let i=0;i*s<FS;i++){x.fillStyle=(i+j)%2?P[1]:P[2];x.fillRect(i*s,j*s,s,s)}x.strokeStyle='#4a4440';x.lineWidth=1;for(let i=0;i<18;i++){let px=r()*FS,py=r()*FS;x.beginPath();x.moveTo(px,py);for(let k=0;k<5;k++){px+=(r()-.5)*40;py+=(r()-.3)*30;x.lineTo(px,py)}x.stroke()}}
    if(pat==='pixel'){const s=24;for(let j=0;j*s<FS;j++)for(let i=0;i*s<FS;i++)if((i+j)%2){x.fillStyle=P[1];x.fillRect(i*s,j*s,s,s)}for(let i=0;i<30;i++){x.fillStyle=P[3];x.fillRect(Math.floor(r()*20)*24+10,Math.floor(r()*20)*24+10,4,4)}}
    if(pat==='cyber'){x.strokeStyle='#1c2234';x.lineWidth=1;for(let i=0;i<=FS;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,FS);x.moveTo(0,i);x.lineTo(FS,i);x.stroke()}x.strokeStyle=P[3];x.lineWidth=2;for(let i=0;i<12;i++){let px=Math.floor(r()*12)*40,py=Math.floor(r()*12)*40;wrap(()=>{x.beginPath();x.moveTo(px,py);x.lineTo(px+40*(1+Math.floor(r()*3)),py);x.lineTo(px+40*(1+Math.floor(r()*3)),py+40);x.stroke();x.fillStyle=P[3];x.fillRect(px-3,py-3,6,6)})}}
    if(pat==='desert'){x.strokeStyle=P[3];x.lineWidth=1.5;for(let i=0;i<40;i++){const px=r()*FS,py=r()*FS,w=30+r()*60;wrap(()=>{x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+w/2,py-6,px+w,py);x.stroke()})}}
    if(pat==='snow'){for(let i=0;i<80;i++){const px=r()*FS,py=r()*FS;wrap(()=>{x.fillStyle=P[3];x.beginPath();x.ellipse(px,py,3+r()*6,1.5+r()*2,0,0,TAU);x.fill()})}}
    if(pat==='grave'||pat==='forest'){for(let i=0;i<150;i++){const px=r()*FS,py=r()*FS,n=3+Math.floor(r()*3);wrap(()=>{x.strokeStyle=P[3];x.lineWidth=1.3;x.lineCap='round';x.beginPath();for(let k=0;k<n;k++){x.moveTo(px+k*2-n,py);x.lineTo(px+k*2-n+(r()-.5)*4,py-4-r()*4)}x.stroke()})}}
    if(pat==='forest'){x.strokeStyle='#2a2418';x.lineWidth=4;for(let i=0;i<8;i++){let px=r()*FS,py=r()*FS;wrap(()=>{x.beginPath();x.moveTo(px,py);x.bezierCurveTo(px+30,py+(r()-.5)*40,px+60,py+(r()-.5)*40,px+90,py+(r()-.5)*30);x.stroke()})}}
    if(pat==='plank'){for(let j=0;j*30<FS;j++){x.fillStyle=j%2?P[1]:P[2];x.fillRect(0,j*30,FS,30);x.fillStyle='#00000040';x.fillRect(0,j*30+28,FS,2);for(let i=0;i<4;i++){const px=((j*137+i*121)%FS);x.fillRect(px,j*30,2,28)}}}
    if(pat==='crater'){for(let i=0;i<16;i++){const px=r()*FS,py=r()*FS,rr=8+r()*22;wrap(()=>{x.fillStyle=P[2];x.beginPath();x.ellipse(px,py,rr,rr*.7,0,0,TAU);x.fill();x.strokeStyle=P[3];x.lineWidth=1.5;x.beginPath();x.ellipse(px,py-1,rr,rr*.7,0,Math.PI*1.1,Math.PI*1.9);x.stroke()})}}
    if(pat==='wave'){x.strokeStyle=P[3];x.lineWidth=1.4;for(let i=0;i<30;i++){const px=r()*FS,py=r()*FS;wrap(()=>{x.beginPath();for(let k=0;k<4;k++)x.arc(px+k*10,py,5,Math.PI,0);x.stroke()})}for(let i=0;i<20;i++){const px=r()*FS,py=r()*FS;wrap(()=>{x.strokeStyle=P[3];x.lineWidth=1;x.beginPath();x.arc(px,py,2+r()*3,0,TAU);x.stroke()})}}
    if(pat==='bubble'){for(let i=0;i<40;i++){const px=r()*FS,py=r()*FS,rr=3+r()*10;wrap(()=>{x.strokeStyle=P[3];x.lineWidth=1.2;x.beginPath();x.arc(px,py,rr,0,TAU);x.stroke();x.fillStyle=P[3]+'55';x.beginPath();x.arc(px-rr*.3,py-rr*.3,rr*.25,0,TAU);x.fill()})}}
    for(let i=0;i<14;i++){let px=r()*FS,py=r()*FS;const pts=[[px,py]];for(let s=0;s<4;s++){px+=(r()-.5)*22;py+=(r()-.5)*22;pts.push([px,py])}wrap(()=>{x.strokeStyle=P[2];x.lineWidth=1.1;x.beginPath();pts.forEach((p,j)=>j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()})}
    FLS[st0]=k;return k};
  /* ── 地形物件：障礙（擋路）與區域（各種效果） ── */
  const terr=(c,o,t,on)=>{const x=o.x,y=o.y,r=o.r;c.save();
    switch(o.k){
    case'rock':shadow(c,x+2,y+r*.5,r*1.1);el(c,x,y,r,r*.75,rg(c,x,y,r,'#6a6e74','#34373c'),1.6);el(c,x-r*.3,y-r*.3,r*.3,r*.15,'#8a8e94');break;
    case'tomb':shadow(c,x+3,y+r*.9,r);c.beginPath();c.moveTo(x-r*.7,y+r*.8);c.lineTo(x-r*.7,y-r*.3);c.arc(x,y-r*.3,r*.7,Math.PI,0);c.lineTo(x+r*.7,y+r*.8);c.closePath();c.fillStyle=lg(c,y-r,y+r,'#8a8694','#4a4654');c.fill();st(c,1.6);c.strokeStyle='#3a3644';c.lineWidth=1.4;c.beginPath();c.moveTo(x-r*.35,y-r*.2);c.lineTo(x+r*.35,y-r*.2);c.moveTo(x-r*.35,y+r*.1);c.lineTo(x+r*.35,y+r*.1);c.stroke();el(c,x+r*.3,y+r*.6,r*.25,r*.12,'#3a5a3a');break;
    case'tree':shadow(c,x+3,y+r*.7,r*1.1);c.fillStyle='#4a3424';c.fillRect(x-r*.18,y,r*.36,r*.7);c.strokeStyle=O;c.lineWidth=1.4;c.strokeRect(x-r*.18,y,r*.36,r*.7);[[0,-.3,1],[-.55,0,.7],[.55,.05,.7],[0,-.85,.65]].forEach(([a,b,s])=>{el(c,x+a*r,y+b*r,r*s,r*s*.9,rg(c,x+a*r,y+b*r,r*s,'#3a6a3a','#142a18'),1.4)});break;
    case'icepil':shadow(c,x+2,y+r*.6,r);c.beginPath();c.moveTo(x-r*.6,y+r*.6);c.lineTo(x-r*.4,y-r*.9);c.lineTo(x,y-r*1.3);c.lineTo(x+r*.35,y-r*.7);c.lineTo(x+r*.65,y+r*.6);c.closePath();c.fillStyle=lg(c,y-r,y+r,'#e8f8ff','#6aa8d8');c.fill();st(c,1.5);c.strokeStyle='#ffffff';c.lineWidth=1.5;c.beginPath();c.moveTo(x-r*.3,y-r*.6);c.lineTo(x-r*.1,y+r*.3);c.stroke();break;
    case'pillar':case'post':case'pedestal':case'obelisk':{const col={pillar:['#7a746c','#3a3632'],post:['#d83a3a','#7a1414'],pedestal:['#f4f0ea','#a8a098'],obelisk:['#c8a868','#6a5430']}[o.k];shadow(c,x+3,y+r*.7,r*.9);
      if(o.k==='obelisk'){c.beginPath();c.moveTo(x-r*.5,y+r*.7);c.lineTo(x-r*.3,y-r*1.4);c.lineTo(x,y-r*1.75);c.lineTo(x+r*.3,y-r*1.4);c.lineTo(x+r*.5,y+r*.7);c.closePath();c.fillStyle=lg(c,y-r*1.7,y+r,col[0],col[1]);c.fill();st(c,1.6);c.fillStyle='#4a3a20';for(let k=0;k<3;k++)c.fillRect(x-r*.15,y-r*.9+k*r*.45,r*.3,r*.15)}
      else{c.beginPath();c.roundRect(x-r*.5,y-r*1.3,r,r*2,3);c.fillStyle=lg(c,y-r*1.3,y+r*.7,col[0],col[1]);c.fill();st(c,1.6);c.fillStyle=o.k==='post'?'#ffd166':'#ffffff22';c.fillRect(x-r*.6,y-r*1.4,r*1.2,r*.22);c.fillRect(x-r*.6,y+r*.55,r*1.2,r*.22);c.strokeRect(x-r*.6,y-r*1.4,r*1.2,r*.22);
        if(o.k==='post'){SP.glow(c,x,y-r*1.6,18,'#ff6a3d',.7);el(c,x,y-r*1.75,r*.35,r*.4,'#ff5a3a',1.2)}}break}
    case'server':shadow(c,x+3,y+r*.7,r);c.beginPath();c.roundRect(x-r*.7,y-r*1.1,r*1.4,r*1.8,3);c.fillStyle=lg(c,y-r,y+r,'#3a4460','#1a2030');c.fill();st(c,1.6);for(let k=0;k<4;k++){c.fillStyle='#0a0e18';c.fillRect(x-r*.55,y-r*.95+k*r*.4,r*1.1,r*.28);c.fillStyle=(Math.floor(t*4+k+o.x)%3)?'#5ef0ff':'#ff5a7a';c.fillRect(x+r*.3,y-r*.88+k*r*.4,r*.12,r*.12)}break;
    case'pblock':c.fillStyle=O;c.fillRect(x-r-1.5,y-r-1.5,r*2+3,r*2+3);c.fillStyle='#c8642a';c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle='#e8944a';c.fillRect(x-r,y-r,r*2,r*.3);c.strokeStyle='#6a2a10';c.lineWidth=2;c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y);c.moveTo(x-r*.5,y);c.lineTo(x-r*.5,y+r);c.moveTo(x+r*.5,y);c.lineTo(x+r*.5,y+r);c.stroke();break;
    case'bamboo':shadow(c,x+3,y+r*.6,r);for(let k=-1;k<=1;k++){const bx=x+k*r*.5,h=r*(2.2+((k+2)%2)*.6);c.fillStyle='#5a9a4a';c.fillRect(bx-r*.16,y+r*.5-h,r*.32,h);c.strokeStyle=O;c.lineWidth=1.2;c.strokeRect(bx-r*.16,y+r*.5-h,r*.32,h);for(let j=1;j<4;j++){c.fillStyle='#3a6a2a';c.fillRect(bx-r*.2,y+r*.5-h*j/4,r*.4,2)}el(c,bx+r*.3,y+r*.5-h+4,r*.35,r*.1,'#6ab85a')}break;
    case'crystal':case'candy':case'coral':{const C=o.k==='crystal'?['#c8a8ff','#6a3ac8']:o.k==='candy'?['#ffb0d8','#e83a8a']:['#ff9a7a','#c83a4a'];shadow(c,x+2,y+r*.6,r);
      if(o.k==='candy'){c.fillStyle='#f4f0ea';c.fillRect(x-2,y-r*.3,4,r);c.strokeStyle=O;c.lineWidth=1;c.strokeRect(x-2,y-r*.3,4,r);el(c,x,y-r*.8,r*.65,r*.65,C[0],1.6);c.strokeStyle=C[1];c.lineWidth=3;c.beginPath();for(let a=0;a<12;a+=.3)c.lineTo(x+Math.cos(a)*a*r*.05,y-r*.8+Math.sin(a)*a*r*.05);c.stroke()}
      else for(let k=0;k<3;k++){const a=-.4+k*.4,h=r*(1.3+(k===1?.5:0));c.save();c.translate(x+(k-1)*r*.35,y+r*.5);c.rotate(a);c.beginPath();if(o.k==='crystal'){c.moveTo(-r*.22,0);c.lineTo(-r*.22,-h*.75);c.lineTo(0,-h);c.lineTo(r*.22,-h*.75);c.lineTo(r*.22,0)}else{c.moveTo(-r*.15,0);c.quadraticCurveTo(-r*.3,-h*.5,-r*.1,-h);c.quadraticCurveTo(r*.1,-h*.6,r*.15,0)}c.closePath();c.fillStyle=lg(c,-h,0,C[0],C[1]);c.fill();st(c,1.3);c.restore()}break}
    case'barrel':case'shelf':case'cactus':case'pumpkinp':
      if(o.k==='barrel'){shadow(c,x+2,y+r*.7,r);c.beginPath();c.roundRect(x-r*.7,y-r,r*1.4,r*1.7,r*.3);c.fillStyle=lg(c,y-r,y+r,'#b07a3a','#6a4218');c.fill();st(c,1.5);c.fillStyle='#4a4a52';c.fillRect(x-r*.72,y-r*.6,r*1.44,3);c.fillRect(x-r*.72,y+r*.25,r*1.44,3)}
      else if(o.k==='shelf'){shadow(c,x+3,y+r*.7,r*1.1);c.beginPath();c.roundRect(x-r,y-r*1.4,r*2,r*2.1,2);c.fillStyle='#5a3a24';c.fill();st(c,1.5);const BC=['#c83a3a','#3a6ac8','#3a9a5a','#c8a03a','#8a3ac8'];for(let j=0;j<3;j++){c.fillStyle='#3a2414';c.fillRect(x-r*.9,y-r*1.3+j*r*.65+r*.5,r*1.8,3);for(let i=0;i<6;i++){c.fillStyle=BC[(i+j*2)%5];c.fillRect(x-r*.85+i*r*.28,y-r*1.25+j*r*.65,r*.22,r*.5)}}}
      else if(o.k==='cactus'){shadow(c,x+2,y+r*.6,r*.8);const P=()=>{c.beginPath();c.roundRect(x-r*.25,y-r*1.4,r*.5,r*1.9,r*.25);c.roundRect(x-r*.75,y-r*.9,r*.3,r*.7,r*.15);c.roundRect(x+r*.45,y-r*1.1,r*.3,r*.6,r*.15)};P();c.fillStyle='#4a9a4a';c.fill();st(c,1.5);el(c,x,y-r*1.45,r*.15,r*.12,'#ff5a8a')}
      else{shadow(c,x+2,y+r*.6,r);for(const k of[-.5,.5,0])el(c,x+k*r,y,r*(k?.55:.62),r*.7,rg(c,x+k*r,y-r*.2,r*.7,'#ffb040','#c85a10'),1.4);c.fillStyle='#3a2a10';c.beginPath();c.moveTo(x-r*.4,y-r*.1);c.lineTo(x-r*.2,y-r*.35);c.lineTo(x-r*.05,y-r*.1);c.moveTo(x+r*.4,y-r*.1);c.lineTo(x+r*.2,y-r*.35);c.lineTo(x+r*.05,y-r*.1);c.fill();c.fillStyle='#4a7a2a';c.fillRect(x-2,y-r*.95,4,r*.3)}break;
    case'lava':{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffd166');g.addColorStop(.45,'#ff5a1f');g.addColorStop(1,'#5a100000');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,TAU);c.fill();c.strokeStyle='#2a0a04';c.lineWidth=3;c.beginPath();c.ellipse(x,y,r*.92,r*.56,0,0,TAU);c.stroke();for(let k=0;k<3;k++){const ph=(t*.7+k*.33+o.ph)%1;c.globalAlpha=1-ph;el(c,x+Math.cos(k*2.1+o.ph)*r*.4,y+Math.sin(k*2.1)*r*.2-ph*8,2+ph*4,2+ph*4,'#ffe066')}break}
    case'heal':{c.globalAlpha=o.cd>0?.35:1;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#bfffd0cc');g.addColorStop(1,'#2ad08a00');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,TAU);c.fill();c.strokeStyle='#bfffd0';c.lineWidth=2;c.beginPath();c.ellipse(x,y,r*.75,r*.46,0,0,TAU);c.stroke();if(o.cd<=0){c.fillStyle='#ffffff';for(let k=0;k<4;k++){const py=y-((t*20+k*8)%30),px=x+(k-1.5)*r*.3;c.globalAlpha=1-((t*20+k*8)%30)/30;c.fillRect(px-1,py-4,2,8);c.fillRect(px-4,py-1,8,2)}}break}
    case'wind':{c.strokeStyle='#e8f4ff';c.lineCap='round';for(let k=0;k<5;k++){const ph=(t*1.2+k*.2)%1;c.globalAlpha=.55*Math.sin(ph*Math.PI);c.lineWidth=2;const ox2=(ph-.5)*r*1.6,oy2=(k-2)*r*.22;const ax=Math.cos(o.a),ay=Math.sin(o.a);c.beginPath();c.moveTo(x+ax*ox2-ay*oy2*1.5,y+ay*ox2+ax*oy2);c.lineTo(x+ax*(ox2+r*.35)-ay*oy2*1.5,y+ay*(ox2+r*.35)+ax*oy2);c.stroke()}c.globalAlpha=.18;el(c,x,y,r,r*.62,'#bfe8ff');break}
    case'swamp':{c.globalAlpha=.85;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#2a4a1aee');g.addColorStop(1,'#1a2a1000');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,TAU);c.fill();c.globalAlpha=1;c.strokeStyle='#4a6a2a';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,r*.82,r*.5,0,0,TAU);c.stroke();for(let k=0;k<4;k++){const ph=((t*.8+k*.27+o.x*.01)%1+1)%1;c.globalAlpha=1-ph;c.strokeStyle='#8aaa5a';c.beginPath();c.arc(x+Math.cos(k*1.7)*r*.4,y+Math.sin(k*1.7)*r*.25,2+ph*5,0,TAU);c.stroke()}break}
    case'ice':{const g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#cfefffcc');g.addColorStop(.5,'#8ac8f0aa');g.addColorStop(1,'#cfefffcc');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,TAU);c.fill();c.strokeStyle='#ffffff';c.lineWidth=1.5;c.stroke();c.globalAlpha=.7;c.beginPath();c.moveTo(x-r*.5,y-r*.2);c.lineTo(x-r*.1,y-r*.35);c.moveTo(x+r*.1,y+r*.2);c.lineTo(x+r*.45,y);c.stroke();break}
    case'spike':case'shock':{const s=r;c.fillStyle=o.k==='spike'?'#3a3430':'#1a2234';c.fillRect(x-s,y-s*.6,s*2,s*1.2);c.strokeStyle=on?(o.k==='spike'?'#ff5a5a':'#5ef0ff'):'#5a544e';c.lineWidth=2;c.strokeRect(x-s,y-s*.6,s*2,s*1.2);
      if(o.k==='spike'){for(let i=0;i<4;i++)for(let j=0;j<2;j++){const px=x-s*.75+i*s*.5,py=y-s*.2+j*s*.5;if(on){c.fillStyle='#d8dce4';c.beginPath();c.moveTo(px-4,py+3);c.lineTo(px,py-10);c.lineTo(px+4,py+3);c.fill();c.strokeStyle=O;c.lineWidth=1;c.stroke()}else el(c,px,py,2.5,1.5,'#1a1614')}}
      else{c.strokeStyle='#2a3a5a';c.lineWidth=1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(x-s+i*s/2,y-s*.6);c.lineTo(x-s+i*s/2,y+s*.6);c.stroke()}if(on){SP.glow(c,x,y,s*1.4,'#5ef0ff',.6);c.strokeStyle='#e0ffff';c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();let px=x-s,py=y-s*.3+k*s*.3;c.moveTo(px,py);for(let q=1;q<=6;q++)c.lineTo(x-s+q*s/3,py+(Math.random()-.5)*10);c.stroke()}}}
      if(!on&&o.warn){c.globalAlpha=.5+.5*Math.sin(t*30);c.strokeStyle='#ffd166';c.lineWidth=2;c.strokeRect(x-s,y-s*.6,s*2,s*1.2)}break}
    case'cracker':if(o.cd>0){c.globalAlpha=.3}shadow(c,x,y+10,10);for(let k=0;k<5;k++){const px=x-8+k*4;c.fillStyle=k%2?'#e63946':'#ff5a5a';c.fillRect(px,y-8+Math.abs(k-2)*2,4,14);c.strokeStyle=O;c.lineWidth=1;c.strokeRect(px,y-8+Math.abs(k-2)*2,4,14)}c.fillStyle='#ffd166';c.fillRect(x-10,y-1,20,3);c.strokeStyle='#c8a878';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y-8);c.quadraticCurveTo(x+4,y-14,x+7,y-13);c.stroke();if(o.cd<=0&&Math.floor(t*8)%2)SP.star(c,x+7,y-13,3,'#ffd166',t*5);break;
    case'sand':{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#3a2a14dd');g.addColorStop(1,'#6a563800');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,TAU);c.fill();c.strokeStyle='#8a7048';c.lineWidth=1.5;for(let k=0;k<3;k++){c.beginPath();c.ellipse(x,y,r*(.3+k*.22),r*(.3+k*.22)*.62,0,t*(1+k*.3),t*(1+k*.3)+4);c.stroke()}break}
    case'boost':{c.fillStyle='#2a2a40';c.beginPath();c.roundRect(x-r,y-r*.45,r*2,r*.9,6);c.fill();c.strokeStyle='#ffd166';c.lineWidth=2;c.stroke();for(let k=0;k<3;k++){const ph=(t*3+k/3)%1;c.globalAlpha=.4+.6*(1-ph);c.strokeStyle='#ffe066';c.lineWidth=3;const px=x-r*.6+k*r*.5;c.beginPath();c.moveTo(px-5,y-7);c.lineTo(px+3,y);c.lineTo(px-5,y+7);c.stroke()}break}
    case'paintpool':{const C=['#ff5a8a','#ffd166','#5ab8ff','#8aff6a'];for(let k=0;k<4;k++){c.globalAlpha=.6;el(c,x+Math.cos(k*1.6)*r*.35,y+Math.sin(k*1.6)*r*.2,r*.55,r*.35,C[k])}c.globalAlpha=1;c.strokeStyle='#ffffffaa';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,r*.9,r*.55,0,0,TAU);c.stroke();break}
    }c.restore()};
  const crown=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-10,4);c.lineTo(-11,-6);c.lineTo(-5,-1);c.lineTo(0,-9);c.lineTo(5,-1);c.lineTo(11,-6);c.lineTo(10,4);c.closePath();c.fillStyle='#ffd166';c.fill();c.strokeStyle=O;c.lineWidth=1.4;c.stroke();el(c,0,0,2,2,'#e63946');c.restore()};
  const shard=(c,x,y,a,ev)=>{c.save();c.translate(x,y);c.rotate(a);const g=c.createLinearGradient(-22,0,0,0);g.addColorStop(0,'#bfefff00');g.addColorStop(1,'#bfefffaa');c.fillStyle=g;c.fillRect(-22,-2,22,4);
    c.beginPath();c.moveTo(9,0);c.lineTo(0,-3.5);c.lineTo(-7,0);c.lineTo(0,3.5);c.closePath();c.fillStyle=ev?'#e6f8ff':'#9fe4ff';c.fill();c.strokeStyle='#0a3a5a';c.lineWidth=1.2;c.stroke();c.fillStyle='#ffffff';c.beginPath();c.moveTo(9,0);c.lineTo(0,-3.5);c.lineTo(0,0);c.fill();c.restore()};
  const boomer=(c,x,y,rot,ev,vx,vy)=>{for(let k=RAW.boomer1?0:3;k>=0;k--){c.save();c.translate(x-vx*.012*k,y-vy*.012*k);c.rotate(rot-k*.5);c.globalAlpha=k?.18:1;const s=ev?1.35:1;c.scale(s,s);
      c.lineCap='round';c.lineJoin='round';const P2=()=>{c.beginPath();c.moveTo(-13,7);c.quadraticCurveTo(-4,-2,0,-7);c.quadraticCurveTo(4,-2,13,7)};P2();c.lineWidth=8;c.strokeStyle=k?(ev?'#ffe066':'#e0a050'):O;c.stroke();
      if(!k){P2();c.lineWidth=5.5;c.strokeStyle=ev?'#ffd040':'#d08a3a';c.stroke();c.beginPath();c.moveTo(-11,5);c.quadraticCurveTo(-3,-2.5,0,-6);c.lineWidth=1.6;c.strokeStyle=ev?'#fff8c0':'#ffd8a0';c.stroke();c.fillStyle='#ff4d5e';c.beginPath();c.arc(0,-5,1.8,0,TAU);c.fill()}c.restore()}};
  const slash=(c,x,y,s)=>{const q=1-s.l/s.l0,a=q<.3?q/.3:1-(q-.3)/.7;c.save();c.translate(x,y);c.scale(s.s,1);c.globalAlpha=Math.max(0,a);
    const w=s.w,h=s.h,sw=.4+q*.6;c.beginPath();c.moveTo(4,h*.2);c.quadraticCurveTo(w*.5*sw+10,-h*1.1,w*sw,-h*.1);c.quadraticCurveTo(w*.55*sw,-h*.45,4,h*.2);c.closePath();
    const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,s.ev?'#ff2e5a00':'#ffffff00');g.addColorStop(.6,s.ev?'#ff6b8acc':'#e8f0ffcc');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fill();
    c.strokeStyle=s.ev?'#ffb0c0':'#ffffff';c.lineWidth=2;c.beginPath();c.moveTo(10,0);c.quadraticCurveTo(w*.5*sw+10,-h*1.1,w*sw,-h*.1);c.stroke();
    c.globalAlpha=Math.max(0,a)*.5;c.beginPath();c.moveTo(4,h*.5);c.quadraticCurveTo(w*.5*sw,h*.1-h*.6,w*sw*.92,h*.35);c.lineWidth=3;c.strokeStyle=s.ev?'#ff6b8a':'#c8d8ff';c.stroke();c.restore()};
  const orb=(c,x,y,a,ev,cx,cy,r)=>{c.save();c.globalAlpha=.35;c.lineCap='round';c.strokeStyle=ev?'#ffe066':'#b388ff';c.lineWidth=8;c.beginPath();c.ellipse(cx,cy,r,r,0,a-.9,a);c.stroke();c.globalAlpha=.15;c.lineWidth=1;c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();c.restore();
    SP.glow(c,x,y,24,ev?'#ffe066':'#b388ff',.8);const g=c.createRadialGradient(x-3,y-3,1,x,y,9);g.addColorStop(0,ev?'#fffbe0':'#f0e6ff');g.addColorStop(1,ev?'#e0a000':'#6a3ac8');c.fillStyle=g;c.beginPath();c.arc(x,y,9,0,TAU);c.fill();c.strokeStyle=O;c.lineWidth=1.4;c.stroke();
    c.save();c.translate(x,y);c.rotate(-.4);c.strokeStyle=ev?'#fff6c0':'#e0d0ff';c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,14,4,0,0,TAU);c.stroke();c.restore()};
  const aura=(c,x,y,r,t,ev)=>{c.save();const pu=1+.04*Math.sin(t*8);const g=c.createRadialGradient(x,y,r*.3,x,y,r*pu);g.addColorStop(0,ev?'#ff3d9a00':'#ff8a3d00');g.addColorStop(.8,ev?'#ff3d9a22':'#ff8a3d22');g.addColorStop(1,ev?'#ff3d9a66':'#ffb36666');c.fillStyle=g;c.beginPath();c.ellipse(x,y+4,r*pu,r*pu*.7,0,0,TAU);c.fill();
    c.strokeStyle=ev?'#ff8ac8':'#ffc890';c.globalAlpha=.55;c.lineWidth=1.6;c.setLineDash([3,7]);c.lineDashOffset=t*20;c.beginPath();c.ellipse(x,y+4,r*pu*.92,r*pu*.64,0,0,TAU);c.stroke();c.setLineDash([]);
    for(let k=0;k<8;k++){const a=t*1.5+k*.785,px=x+Math.cos(a)*r*.85,py=y+4+Math.sin(a)*r*.6-((t*30+k*9)%14);c.globalAlpha=.6;c.fillStyle=ev?'#ff8ac8':'#ffb070';c.beginPath();c.moveTo(px,py-5);c.quadraticCurveTo(px+2.5,py,px,py+2);c.quadraticCurveTo(px-2.5,py,px,py-5);c.fill()}c.restore()};
  const fireball=(c,x,y,vx,vy,t,ev,mini)=>{const s=mini?.6:ev?1.3:1,sp=Math.hypot(vx,vy)||1,ux=vx/sp,uy=vy/sp;c.save();
    for(let k=6;k>=1;k--){const px=x-ux*k*5*s+Math.sin(t*30+k)*1.5,py=y-uy*k*5*s+Math.cos(t*27+k)*1.5;c.globalAlpha=.5*(1-k/7);c.fillStyle=k>3?'#7a2a10':'#ff6a1f';c.beginPath();c.arc(px,py,(7-k*.6)*s,0,TAU);c.fill()}
    c.globalAlpha=1;SP.glow(c,x,y,26*s,ev?'#ff3d1f':'#ff8a1f',.8);const g=c.createRadialGradient(x-2,y-2,1,x,y,8*s);g.addColorStop(0,'#fffbe0');g.addColorStop(.5,'#ffc040');g.addColorStop(1,ev?'#e02010':'#ff5a10');c.fillStyle=g;c.beginPath();c.arc(x,y,8*s,0,TAU);c.fill();c.restore()};
  const mine=(c,x,y,t,arm)=>{shadow(c,x,y+6,9);el(c,x,y,9,6,'#3a3f48',1.4);el(c,x,y-1.5,6,3.6,'#5a606a');const on=arm?Math.floor(t*6)%2:Math.floor(t*3)%2;if(on)SP.glow(c,x,y-3,10,'#ff4d5e',.9);el(c,x,y-3,2.2,1.6,on?'#ff4d5e':'#6a1a20')};
  const lamp=(c,x,y,t)=>{shadow(c,x,y+12,10);c.save();c.beginPath();c.roundRect(x-6,y-4,12,16,2);c.fillStyle='#6a6a72';c.fill();st(c,1.4);c.beginPath();c.moveTo(x-10,y-4);c.lineTo(x,y-13);c.lineTo(x+10,y-4);c.closePath();c.fillStyle='#4a4a52';c.fill();st(c,1.4);
    c.fillStyle='#2a1a10';c.fillRect(x-3.5,y-1,7,7);const fl=1+.15*Math.sin(t*12);SP.glow(c,x,y+2,22*fl,'#ffb347',.75);c.fillStyle='#ffd166';c.beginPath();c.moveTo(x,y-1-3*fl);c.quadraticCurveTo(x+3,y+3,x,y+5);c.quadraticCurveTo(x-3,y+3,x,y-1-3*fl);c.fill();c.restore()};
  const pick=(c,k,x,y,t)=>{const b=Math.sin(t*4+x)*1.5;shadow(c,x,y+8,7);y+=b-2;SP.glow(c,x,y,16,k==='meat'?'#ff9f80':k==='mag'?'#ff5a6e':k==='bomb'?'#ff8a3d':k==='watch'?'#bfe8ff':'#ffd166',.5);c.save();c.lineJoin='round';
    if(k==='coin'){SP.coin(c,x,y,5.5)}
    else if(k==='bag'){c.beginPath();c.moveTo(x-7,y+6);c.quadraticCurveTo(x-9,y-3,x-3,y-5);c.lineTo(x+3,y-5);c.quadraticCurveTo(x+9,y-3,x+7,y+6);c.closePath();c.fillStyle='#c98a3a';c.fill();st(c,1.4);c.fillStyle='#ffd166';c.font='800 8px sans-serif';c.textAlign='center';c.fillText('$',x,y+4)}
    else if(k==='meat'){c.save();c.translate(x,y);c.rotate(-.6);c.fillStyle='#f4ead8';c.fillRect(2,-2,8,4);c.beginPath();c.arc(10,-2.5,2.4,0,TAU);c.arc(10,2.5,2.4,0,TAU);c.fill();c.beginPath();c.ellipse(-2,0,7,6,0,0,TAU);c.fillStyle='#c8642a';c.fill();st(c,1.3);el(c,-4,-2,2.5,1.5,'#f0a060');c.restore()}
    else if(k==='mag'){c.lineCap='butt';c.lineWidth=5;c.strokeStyle=O;c.beginPath();c.arc(x,y-1,6,Math.PI,0,false);c.lineTo(x+6,y+6);c.moveTo(x-6,y-1);c.lineTo(x-6,y+6);c.stroke();c.lineWidth=3;c.strokeStyle='#e63946';c.beginPath();c.arc(x,y-1,6,Math.PI,0,false);c.stroke();c.strokeStyle='#e8eef4';c.beginPath();c.moveTo(x+6,y+1);c.lineTo(x+6,y+6);c.moveTo(x-6,y+1);c.lineTo(x-6,y+6);c.stroke()}
    else if(k==='bomb'){el(c,x,y+1,7,7,'#2a2a34',1.4);el(c,x-2.5,y-1.5,2,1.4,'#6a6a80');c.strokeStyle='#c8a878';c.lineWidth=1.6;c.beginPath();c.moveTo(x+4,y-5);c.quadraticCurveTo(x+7,y-9,x+9,y-8);c.stroke();if(Math.floor(t*10)%2)SP.star(c,x+9,y-8,3,'#ffd166',t*5)}
    else if(k==='watch'){el(c,x,y,7,7,'#ffd166',1.4);el(c,x,y,5,5,'#fffbe8');c.strokeStyle=O;c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-3.5);c.moveTo(x,y);c.lineTo(x+2.5,y+1);c.stroke();c.fillStyle='#ffd166';c.fillRect(x-1.5,y-10,3,3)}
    c.restore()};
  const web=(c,x,y,t)=>{c.save();c.translate(x,y);c.rotate(t*3);c.strokeStyle='#f4f4f4';c.lineWidth=1.2;for(let k=0;k<6;k++){const a=k*1.047;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*8,Math.sin(a)*8);c.stroke()}[3.5,7].forEach(r=>{c.beginPath();for(let k=0;k<=6;k++){const a=k*1.047;k?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(r,0)}c.stroke()});c.restore()};
  const webOn=(c,x,y,t)=>{c.save();c.globalAlpha=.7;c.strokeStyle='#f0f0f0';c.lineWidth=1;for(let k=0;k<5;k++){const a=k*1.25+t;c.beginPath();c.moveTo(x+Math.cos(a)*16,y+Math.sin(a)*20);c.quadraticCurveTo(x,y,x+Math.cos(a+2)*16,y+Math.sin(a+2)*20);c.stroke()}c.restore()};
  const poison=(c,x,y,r,l,t,ph)=>{c.save();const a=Math.min(1,l*1.5);for(let k=0;k<6;k++){const an=ph+k*1.05+t*.4,d=r*.45,px=x+Math.cos(an)*d,py=y+Math.sin(an)*d*.6-Math.sin(t*2+k)*3;const g=c.createRadialGradient(px,py,0,px,py,r*.6);g.addColorStop(0,'#b0ff5a88');g.addColorStop(1,'#7a2aa800');c.globalAlpha=a*.8;c.fillStyle=g;c.beginPath();c.arc(px,py,r*.6,0,TAU);c.fill()}
    c.globalAlpha=a*.6;c.strokeStyle='#c8ff7a';c.lineWidth=1.5;c.setLineDash([3,5]);c.beginPath();c.ellipse(x,y,r,r*.65,0,0,TAU);c.stroke();c.setLineDash([]);for(let k=0;k<5;k++){const px=x+Math.cos(k*1.3+ph)*r*.6,py=y+Math.sin(k*1.3+ph)*r*.4-((t*20+k*9)%20);c.globalAlpha=a*(1-((t*20+k*9)%20)/20);el(c,px,py,2.2,2.2,'#d8ff9a')}c.restore()};
  const ebullet=(c,x,y,t,big,col)=>{const r=big?6:4.5;if(col==='l'){SP.glow(c,x,y,14,'#ff3d6a',.9);el(c,x,y,3,3,'#ffffff');return}SP.glow(c,x,y,r*3,big?'#ff3d5a':col==='f'?'#ff8a1f':'#c77dff',.8);el(c,x,y,r,r,big?'#ff6b80':col==='f'?'#ffb040':'#d8a0ff',1.4);el(c,x-r*.3,y-r*.3,r*.35,r*.35,'#fff')};
  const cage=(c,x,y,r,t)=>{c.save();c.strokeStyle='#ff3d5a';c.globalAlpha=.25+.1*Math.sin(t*5);c.lineWidth=10;c.beginPath();c.ellipse(x,y,r,r,0,0,TAU);c.stroke();c.globalAlpha=1;
    const n=36;for(let i=0;i<n;i++){const a=i/n*TAU,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;shadow(c,px,py+5,5);c.beginPath();c.roundRect(px-3,py-16,6,20,2);c.fillStyle='#5a5f6a';c.fill();st(c,1.2);c.beginPath();c.moveTo(px-3,py-16);c.lineTo(px,py-22);c.lineTo(px+3,py-16);c.fillStyle='#b8c0cc';c.fill();st(c,1)}
    c.strokeStyle='#8a909a';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.restore()};
  const ice=(c,x,y,r)=>{c.save();c.globalAlpha=.55;c.beginPath();c.moveTo(x-r,y+r*.6);c.lineTo(x-r*1.05,y-r*.6);c.lineTo(x-r*.3,y-r*1.2);c.lineTo(x+r*.7,y-r*1.05);c.lineTo(x+r*1.1,y-r*.1);c.lineTo(x+r*.8,y+r*.75);c.closePath();c.fillStyle='#bfefff';c.fill();c.globalAlpha=.9;c.strokeStyle='#ffffff';c.lineWidth=1.4;c.stroke();c.beginPath();c.moveTo(x-r*.5,y-r*.8);c.lineTo(x-r*.2,y-r*.2);c.stroke();c.restore()};
  const dust=(c,x,y,r,fc)=>{c.save();c.globalAlpha=.5;c.fillStyle='#b8a890';for(let k=0;k<3;k++){c.beginPath();c.arc(x-fc*(r+6+k*7),y+r*.7-k,4-k,0,TAU);c.fill()}c.strokeStyle='#ffffff88';c.lineWidth=1.5;for(let k=0;k<3;k++){c.beginPath();c.moveTo(x-fc*(r+4),y-r*.4+k*r*.45);c.lineTo(x-fc*(r+20),y-r*.4+k*r*.45);c.stroke()}c.restore()};
  let VG=null,VGH=0;const vignette=(c,H)=>{if(!VG||VGH!==H){VGH=H;VG=mk(200,Math.round(H/2));const x=VG.getContext('2d'),g=x.createRadialGradient(100,H/4,H/8,100,H/4,H/2.6);g.addColorStop(0,'#0000');g.addColorStop(1,'#000a');x.fillStyle=g;x.fillRect(0,0,200,H/2)}c.drawImage(VG,0,0,400,H)};
  const tile=(c,x,y,s,ic,col,lv,ev)=>{if(SOLID.on())return GX14.U.tile(c,x,y,s,ic,col,lv,ev);c.save();c.beginPath();c.roundRect(x,y,s,s,6);c.fillStyle='#0a1222dd';c.fill();c.lineWidth=ev?2.4:1.4;c.strokeStyle=ev?'#ffd166':col||'#3a5070';c.stroke();
    c.font=`${Math.round(s*.6)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(ic,x+s/2,y+s/2-1);
    if(lv){for(let i=0;i<5;i++){c.fillStyle=i<lv?(ev?'#ffd166':'#7fe3ff'):'#2a3a50';c.fillRect(x+3+i*(s-6)/5,y+s-4,(s-6)/5-1,2.5)}}if(ev){c.font='800 8px sans-serif';c.fillStyle='#ffd166';c.fillText('★',x+s-6,y+7)}c.restore()};
  const slots=(c,H,W,P,EV,UN,WD,PD,UNI)=>{const y=H-58,s=24;c.save();c.beginPath();c.roundRect(8,y-4,384,56,12);c.fillStyle='#0a1222aa';c.fill();c.restore();
    const ws=Object.keys(W).map(k=>[WD[k].ic,WD[k].c,W[k],EV[k]]).concat(Object.keys(UN).map(k=>{const u=UNI.find(q=>q.k===k);return[u.ic,u.c,5,1]}));
    for(let i=0;i<6;i++){const w=ws[i];if(w)tile(c,14+i*(s+4),y,s,w[0],w[1],w[2],w[3]);else{c.beginPath();c.roundRect(14+i*(s+4),y,s,s,6);c.strokeStyle='#ffffff18';c.lineWidth=1;c.stroke()}}
    const ps=Object.keys(P);for(let i=0;i<6;i++){const k=ps[i];if(k)tile(c,14+i*(s+4),y+s+3,s,PD[k].ic,'#3a6a9a',P[k]);else{c.beginPath();c.roundRect(14+i*(s+4),y+s+3,s,s,6);c.strokeStyle='#ffffff18';c.lineWidth=1;c.stroke()}}
    c.save();c.font='700 10px sans-serif';c.fillStyle='#9fb6d6';c.textAlign='left';c.fillText('武器',190,y+14);c.fillText('被動',190,y+s+17);c.restore()};
  const btn=(c,x,y,w,h,txt,col,dis)=>{if(SOLID.on())return GX14.U.btn(c,x,y,w,h,txt,col,dis);c.save();c.globalAlpha=dis?.4:1;c.beginPath();c.roundRect(x,y+3,w,h,12);c.fillStyle=shade(col,-.45);c.fill();c.beginPath();c.roundRect(x,y,w,h,12);const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(col,.2));g.addColorStop(1,col);c.fillStyle=g;c.fill();c.strokeStyle=O;c.lineWidth=1.5;c.stroke();
    c.font='800 15px -apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1a0f08';c.fillText(txt,x+w/2,y+h/2+1);c.restore()};
  const card=(c,x,y,w,h,col,sel)=>{if(SOLID.on())return GX14.U.card(c,x,y,w,h,col,sel);c.save();c.beginPath();c.roundRect(x,y,w,h,14);const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#26365a');g.addColorStop(1,'#141e36');c.fillStyle=g;c.fill();c.lineWidth=sel?3:1.6;c.strokeStyle=sel?'#ffd166':col;c.stroke();c.fillStyle=col;c.globalAlpha=.9;c.fillRect(x+10,y,w-20,3);c.restore()};
  const T_=(c,s,x,y,sz,col,al,wt)=>{if(SOLID.on())return GX14.U.T(c,s,x,y,sz,col,al||'center');c.save();c.font=`${wt||700} ${sz}px -apple-system,"PingFang TC",sans-serif`;c.textAlign=al||'center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y);c.restore()};
  const EMO=(c,s,x,y,sz)=>{if(SOLID.on())return GX14.U.em(c,s,x,y,sz*1.15);c.save();c.font=`${sz}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);c.restore()};
  const ui=(c,H,T0,G,o)=>{c.save();c.fillStyle='#050a14d0';c.fillRect(0,0,400,H);c.restore();const u=G.ui;
    if(u.k==='org'){T_(c,'選擇出身',200,T0+20,24,'#ffe6a8',0,800);T_(c,`🗺️ ${o.MP.n}　🪙${o.sv.g}`,200,T0+48,13,'#ffd9a0');
      o.ORG.forEach((q,i)=>{const x=24+(i%2)*180,y=T0+70+Math.floor(i/2)*130,sel=G.org===q.k;card(c,x,y,172,120,o.WD[q.w].c,sel);EMO(c,o.WD[q.w].ic,x+86,y+34,30);T_(c,q.n,x+86,y+66,17,'#fff',0,800);T_(c,'起手：'+o.WD[q.w].n,x+86,y+88,12,'#cfe0ff');T_(c,q.d,x+86,y+106,11,'#9fe0a0')});
      btn(c,24,T0+340,170,54,'🪙 永久強化','#8ad0ff');btn(c,206,T0+340,170,54,'出發 ▶','#ffd166');c.save();c.beginPath();c.roundRect(24,T0+404,352,42,12);c.fillStyle=G.blood?'#5a0a1aee':'#1a1e2ecc';c.fill();c.lineWidth=2;c.strokeStyle=G.blood?'#ff4d5e':'#4a5470';c.stroke();c.restore();T_(c,`🌙 血月異變：${G.blood?'開':'關'}`,40,T0+418,14,G.blood?'#ffb0b8':'#cfe0ff','left',800);T_(c,'怪更強、機關加倍、金幣 ×2',40,T0+436,11,G.blood?'#ff8a8a':'#8a98b8','left')}
    else if(u.k==='shop'){T_(c,`永久強化　🪙${o.sv.g}`,200,T0+16,20,'#ffe6a8',0,800);
      o.PU.forEach((q,i)=>{const x=24+(i%2)*180,y=T0+40+Math.floor(i/2)*62,lv=o.sv.pu[q[0]]||0,mx=lv>=q[3],cost=o.puC(q[0]);card(c,x,y,172,56,mx?'#ffd166':'#3a6a9a');T_(c,q[1],x+12,y+17,15,'#fff','left',800);T_(c,q[2],x+12,y+39,11,'#bcd0ee','left');
        for(let k=0;k<q[3];k++){c.fillStyle=k<lv?'#ffd166':'#2a3a50';c.fillRect(x+110+k*11,y+11,9,6)}T_(c,mx?'已滿':'🪙'+cost,x+160,y+39,12,mx?'#ffd166':o.sv.g>=cost?'#9fffa0':'#ff8a8a','right',800)});
      btn(c,110,T0+370,180,48,'返回','#cfe0ff')}
    else if(u.k==='arc'){T_(c,'抽一張星卡',200,T0+20,24,'#ffe6a8',0,800);T_(c,'會改變這一局的規則',200,T0+48,12,'#bcd0ee');
      o.arcOpts.forEach((a,i)=>{const y=T0+70+i*100;card(c,30,y,340,88,'#b388ff');EMO(c,'🌟',70,y+44,30);T_(c,a[1],110,y+30,18,'#fff','left',800);T_(c,a[2],110,y+58,13,'#d8c8ff','left')})}
    else if(u.k==='lv'){T_(c,G.banM?'點一張卡把它封印':'升級！選一個',200,T0+24,22,G.banM?'#ff8a8a':'#ffe6a8',0,800);const cs=u.cs,ch=Math.min(92,300/cs.length+8);
      if(u.hold)T_(c,'先放開手指，再點想要的卡',200,T0+47,13,'#9fe0ff');
      cs.forEach((q,i)=>{const f=o.cardInfo(q),y=T0+60+i*(ch+8),sl=u.t==null?1:Math.max(0,Math.min(1,(u.t-i*.06)/.26)),pr=u.pr&&inR(u.pr[0],u.pr[1],[24,y,352,ch]);c.save();c.globalAlpha=sl;c.translate(0,(1-sl)*(1-sl)*46);card(c,24,y,352,ch,f.col,pr);c.save();c.beginPath();c.roundRect(36,y+ch/2-26,52,52,10);c.fillStyle='#0a1222';c.fill();c.strokeStyle=f.col;c.lineWidth=1.5;c.stroke();c.restore();EMO(c,f.ic,62,y+ch/2,30);
        T_(c,f.n,100,y+ch*.27,17,'#fff','left',800);if(f.lv)T_(c,f.lv,366,y+ch*.27,13,f.lv.startsWith('新')?'#9fffa0':'#7fe3ff','right',800);T_(c,f.d,100,y+ch*.55,13,'#d6e4ff','left');if(f.h)T_(c,f.h,100,y+ch*.8,11,'#ffd98a','left');c.restore()});
      const by=T0+60+cs.length*(ch+8)+10;btn(c,24,by,110,46,`重抽 ${G.rr}`,'#8ad0ff',G.rr<=0);btn(c,145,by,110,46,'跳過 +1血','#cfe0ff',G.skip<=0);btn(c,266,by,110,46,`封印 ${G.ban}`,G.banM?'#ff8a8a':'#ffb0b0',G.ban<=0)}
    else if(u.k==='chest'){const tt=u.t;c.save();c.translate(200,T0+120);c.globalAlpha=.6;for(let k=0;k<12;k++){c.save();c.rotate(tt*.6+k*.52);const g=c.createLinearGradient(0,0,0,-170);g.addColorStop(0,'#ffe066cc');g.addColorStop(1,'#ffe06600');c.fillStyle=g;c.beginPath();c.moveTo(-10,0);c.lineTo(0,-170);c.lineTo(10,0);c.fill();c.restore()}c.restore();
      API.chest(c,200,T0+130,tt);T_(c,`寶箱開出 ${u.cnt} 個獎勵！`,200,T0+40,22,'#ffe6a8',0,800);
      u.res.forEach((r,i)=>{const sh=Math.min(1,Math.max(0,(tt-.3-i*.25)*4));if(sh<=0)return;const y=T0+190+i*54;c.save();c.globalAlpha=sh;card(c,50,y,300,46,r.c,0);EMO(c,r.ic,84,y+23,24);T_(c,r.n,112,y+23,16,'#fff','left',800);c.restore()});
      if(tt>.5)T_(c,'點一下繼續',200,T0+200+u.res.length*54+20,13,'#cfe0ff')}
  };

  const RAW={cast,want,floor,FS,drawMon,tyOf,bolt,drawBolt,dagger,shot,axe,holy,chest,gem,hit,die,ring,boom,step,drawFX,reset,el,shadow,floorStyle,terr,crown,shard,boomer,slash,orb,aura,web,webOn,poison,fireball,mine,lamp,pick,ebullet,cage,ice,dust,vignette,slots,ui,DR,FX},API=Object.assign({},RAW);
  /* 能用立體畫法就換成 GX14 的，否則照舊 */
  for(const k in RAW)if(typeof RAW[k]==='function')API[k]=(...a)=>SOLID.on()&&GX14.sv[k]?GX14.sv[k](RAW,...a):RAW[k](...a);
  return API;
})();
/*SV2_END*/
/* 倖存者的獵場：各有怪物組、地板、地形機關與頭目 */
const SVMAPS=[
  {k:'grass',n:'迷霧草原',d:'一切的起點',mons:['','big','snake','dash','bomber','split'],boss:['boss','深淵魔王'],sol:'rock',zon:[]},
  {k:'grave',n:'幽冥墓園',d:'墓碑會擋路，骷髏倒下還會爬起來',mons:['skel','ghost','necro','','shoot'],boss:['necro','巫妖王'],sol:'tomb',zon:[]},
  {k:'forest',n:'毒沼森林',d:'踩進沼澤會變慢',mons:['spider','shroom','snake','split'],boss:['spider','巨蛛女王'],sol:'tree',zon:['swamp']},
  {k:'snow',n:'永凍冰原',d:'冰面會打滑',mons:['wisp','golem','yeti','ghost'],boss:['yeti','雪怪之王'],sol:'icepil',zon:['ice']},
  {k:'dungeon',n:'地下迷城',d:'尖刺陷阱會定時升起，寶箱也可能是怪',mons:['knight','mimic','bomber','skel','shoot'],boss:['knight','黑鐵騎士'],sol:'pillar',zon:['spike']},
  {k:'temple',n:'廟會夜市',d:'踩到鞭炮會炸飛周圍的妖怪',mons:['lion','lantern','fox',''],boss:['fox','九尾狐仙'],sol:'post',zon:['cracker']},
  {k:'desert',n:'沙海神殿',d:'流沙會把你往中間拉',mons:['mummy','scarab','jackal','split'],boss:['mummy','沙海法老'],sol:'obelisk',zon:['sand']},
  {k:'cyber',n:'霓虹機械城',d:'電網地板會定時放電',mons:['drone','robot','glitch','bomber'],boss:['robot','主機核心'],sol:'server',zon:['shock']},
  {k:'pixel',n:'像素街機',d:'踩加速板可以衝刺',mons:['invader','pixslime','blockm','glitch'],boss:['invader','像素大魔王'],sol:'pblock',zon:['boost']},
  {k:'museum',n:'夢幻美術館',d:'踩顏料池攻速變快；雕像只在你停下時前進',mons:['paint','statue','frame','ghost'],boss:['statue','大理石巨像'],sol:'pedestal',zon:['paintpool']},
  {k:'volcano',n:'熔岩火山',d:'岩漿會燙傷，別踩進去',mons:['flame','lavaslime','golem','bomber'],boss:['golem','熔岩巨人'],sol:'rock',zon:['lava'],fl:[['#2a1a16','#33201a','#20120e','#5a2a14'],'crater']},
  {k:'reef',n:'深海珊瑚礁',d:'海流會把你推走',mons:['fishman','jellyf','snake','split'],boss:['fishman','深海魚人王'],sol:'coral',zon:['wind'],fl:[['#123a4a','#16465a','#0e2e3c','#2a6a7a'],'wave']},
  {k:'sky',n:'天空浮島',d:'強風會把你吹偏',mons:['cloudm','ghost','wisp','drone'],boss:['cloudm','雷雲巨靈'],sol:'crystal',zon:['wind'],fl:[['#4a5a7a','#55688a','#3e4e6c','#7a8aaa'],'snow']},
  {k:'bamboo',n:'竹林古道',d:'泥地會變慢，泉水可以回血',mons:['lion','fox','snake','lantern'],boss:['lion','石獅王'],sol:'bamboo',zon:['swamp','heal'],fl:[['#24301e','#2b3a24','#1e2818','#3a4a2a'],'forest']},
  {k:'hallow',n:'南瓜萬聖夜',d:'南瓜燈靠近會爆炸',mons:['pumpkin','ghost','skel',''],boss:['pumpkin','南瓜大王'],sol:'pumpkinp',zon:['swamp'],fl:[['#231a2a','#2b2032','#1c1422','#4a2a3a'],'grave']},
  {k:'candy',n:'糖果王國',d:'踩顏料糖漿攻速變快',mons:['gummy','paint','pixslime','split'],boss:['gummy','軟糖巨熊'],sol:'candy',zon:['paintpool'],fl:[['#4a2a44','#55304e','#40243a','#7a4a6a'],'museum']},
  {k:'jurassic',n:'侏羅紀叢林',d:'迅猛龍會衝刺，沼澤會變慢',mons:['raptor','snake','spider','scarab'],boss:['raptor','暴龍王'],sol:'tree',zon:['swamp'],fl:[['#1c2c1a','#22361e','#162414','#2e4a26'],'forest']},
  {k:'ufo',n:'外星基地',d:'電網地板會定時放電',mons:['alien','drone','robot','glitch'],boss:['alien','外星艦長'],sol:'server',zon:['shock'],fl:[['#141a22','#1a222c','#10141a','#2a4a3a'],'cyber']},
  {k:'library',n:'魔法圖書館',d:'書櫃擋路，魔力泉可以回血',mons:['book','statue','ghost','necro'],boss:['book','禁書之王'],sol:'shelf',zon:['heal'],fl:[['#3a2a1e','#432f22','#32241a','#5a3e28'],'plank']},
  {k:'mine',n:'水晶礦坑',d:'尖刺陷阱會定時升起',mons:['golem','scarab','bomber','wisp'],boss:['golem','水晶巨像'],sol:'crystal',zon:['spike'],fl:[['#221c2e','#2a2238','#1a1424','#4a3a6a'],'crater']},
  {k:'harbor',n:'海盜港灣',d:'海風會把你推走，寶箱可能是怪',mons:['fishman','skel','snake','mimic'],boss:['fishman','鬼船長'],sol:'barrel',zon:['wind'],fl:[['#3a3024','#44382a','#30281e','#5a4a36'],'plank']},
  {k:'snowfest',n:'雪國祭典',d:'冰面會打滑',mons:['yeti','lantern','wisp','fox'],boss:['yeti','雪祭巨人'],sol:'post',zon:['ice'],fl:[['#4e5a6e','#58667c','#465264','#7a8aa0'],'snow']},
  {k:'arena',n:'古代競技場',d:'尖刺陷阱會定時升起',mons:['knight','lion','jackal','big'],boss:['knight','角鬥士王'],sol:'pillar',zon:['spike'],fl:[['#5a4a36','#665440','#4e402e','#7a6448'],'desert']},
  {k:'sun',n:'太陽神殿',d:'流沙會把你往中間拉',mons:['jackal','mummy','scarab','raptor'],boss:['mummy','太陽石像'],sol:'obelisk',zon:['sand'],fl:[['#4a3a24','#54422a','#403220','#6a5a2a'],'dungeon']},
  {k:'fjord',n:'極北冰峽',d:'冰面打滑，強風吹襲',mons:['yeti','skel','wisp','golem'],boss:['yeti','霜之巨人'],sol:'icepil',zon:['ice','wind'],fl:[['#4a5868','#546474','#40505e','#6a7a8a'],'snow']},
  {k:'steam',n:'蒸汽工廠',d:'蒸氣會把你推走，地板會放電',mons:['robot','drone','bomber','blockm'],boss:['robot','蒸汽機兵'],sol:'server',zon:['wind','shock'],fl:[['#2e2a26','#38332e','#26221e','#5a4a2a'],'cyber']},
  {k:'casino',n:'霓虹賭場',d:'寶箱可能是怪，加速板可以衝刺',mons:['mimic','glitch','paint','frame'],boss:['frame','頭獎魔畫'],sol:'pblock',zon:['boost'],fl:[['#2a1030','#34143a','#220c28','#5a2a5a'],'museum']},
  {k:'dream',n:'夢境花園',d:'泉水回血，顏料池加攻速',mons:['jellyf','gummy','paint','frame'],boss:['jellyf','夢境水母'],sol:'candy',zon:['heal','paintpool'],fl:[['#3a2a4a','#443256','#32243e','#5a4a7a'],'bubble']},
  {k:'moon',n:'月球表面',d:'隕石坑會把你往中間拉',mons:['alien','invader','drone','glitch'],boss:['invader','月面霸主'],sol:'rock',zon:['sand'],fl:[['#3a3c44','#44464e','#34363c','#55575f'],'crater']},
  {k:'abyss',n:'終焉黑洞',d:'岩漿與電網交錯，最後的試煉',mons:['necro','golem','robot','statue','fox',''],boss:['boss','終焉魔王'],sol:'crystal',zon:['lava','shock'],fl:[['#140a1a','#1a0e22','#0e0614','#3a1a4a'],'crater']}];
const survivor={id:'survivor',cat:'act',name:'怪物倖存者',color:'#8ac926',desc:'拖動移動，武器全自動攻擊。撿藍色經驗水晶升級，三選一拿武器或被動（武器 6 格、被動 6 格，可重抽、跳過、封印）。武器滿級＋對應被動，開精英或頭目寶箱就會進化；兩把指定武器滿級還能合體。打破燈台撿雞腿、磁鐵、炸彈、懷錶。撐過時間就過關，金幣回來買永久強化。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><circle cx="38" cy="38" r="7" fill="#9be7ff"/><g fill="#ff6f61"><circle cx="16" cy="18" r="5"/><circle cx="60" cy="22" r="5"/><circle cx="18" cy="58" r="5"/><circle cx="58" cy="56" r="5"/></g><path d="M44 34L56 24" stroke="#ffd166" stroke-width="3"/>',
  start(n,el,ui){const fc=FREE.run('survivor');if(fc)n=fc.m*10+5;let nE=fc?4+Math.round(fc.m*.8):AE(n);const TAU=Math.PI*2,R=Math.random;/* 獵場：撐越久越難，每 80 秒算一輪，每輪都有精英和頭目 */let rd=0;
    /* ── 存檔：金幣、永久強化、上次出身 ── */
    const SK='puzzlebox.surv';let sv;try{sv=JSON.parse(localStorage.getItem(SK))||{}}catch(e){sv={}}sv.g=sv.g||0;sv.pu=sv.pu||{};const save=()=>{try{localStorage.setItem(SK,JSON.stringify(sv))}catch(e){}};
    const pk=k=>PK('survivor',k);
    /* ── 規則表（研究整理：/mnt/project-files/survivor-v79/） ── */
    const WD={
      wand:{n:'星光彈',ic:'🔮',d:'自動射向最近的怪',ev:'星河法杖',p:'tome',c:'#ffd166'},
      knife:{n:'飛刀',ic:'🗡️',d:'往面向方向連射，會穿透',ev:'千刃風暴',p:'shoe',c:'#dfeaf7'},
      axe:{n:'旋轉斧',ic:'🪓',d:'往上拋出再落下，劈穿一排',ev:'死神鐮刀',p:'candle',c:'#f8961e'},
      bolt:{n:'雷擊',ic:'⚡',d:'隨機落雷劈附近的怪',ev:'雷神之怒',p:'crown',c:'#9be7ff'},
      holy:{n:'聖水',ic:'💧',d:'丟出聖水，地上持續灼燒',ev:'聖域',p:'magnet',c:'#7ee0ff'},
      orb:{n:'守護星球',ic:'🪐',d:'星球繞身旋轉撞開怪',ev:'永恆星環',p:'dup',c:'#b388ff'},
      boom:{n:'迴旋鏢',ic:'🪃',d:'丟出去會飛回來，來回都打',ev:'雙月迴旋',p:'clover',c:'#ffb703'},
      whip:{n:'鞭斬',ic:'🌙',d:'左右橫掃一大片',ev:'血月長鞭',p:'heart',c:'#ff6b8a'},
      aura:{n:'灼熱光環',ic:'🔥',d:'身邊一圈持續傷害並推開',ev:'噬魂光環',p:'armor',c:'#ff8a3d'},
      fire:{n:'火球',ic:'☄️',d:'慢速大火球，爆炸範圍傷害',ev:'地獄火雨',p:'might',c:'#ff5a1f'},
      ice:{n:'冰晶',ic:'❄️',d:'四面八方射冰片，可能凍住怪',ev:'永凍新星',p:'tome',c:'#bfefff'},
      mine:{n:'地雷',ic:'💣',d:'在腳下埋雷，碰到就炸',ev:'連鎖雷陣',p:'dup',c:'#ff4d5e'}};
    const PD={
      might:{n:'力量藥',ic:'💪',d:'傷害 +10%'},tome:{n:'空白魔典',ic:'📖',d:'冷卻 −8%'},candle:{n:'燭台',ic:'🕯️',d:'攻擊範圍 +10%'},
      dup:{n:'複製鏡',ic:'🪞',d:'投射物數量 +1（1、3、5 級）'},magnet:{n:'磁石',ic:'🧲',d:'吸取範圍 +25%'},shoe:{n:'跑鞋',ic:'👟',d:'移動速度 +10%'},
      armor:{n:'鎧甲',ic:'🛡️',d:'8% 機率擋下傷害'},heart:{n:'心之瓶',ic:'❤️',d:'血量上限 +1'},clover:{n:'四葉草',ic:'🍀',d:'幸運 +10%（暴擊、四選一、寶箱）'},crown:{n:'王冠',ic:'👑',d:'經驗 +10%'}};
    const UNI=[{a:'orb',b:'boom',k:'halo',n:'日月雙輪',ic:'☯️',c:'#ffe066'},{a:'bolt',b:'ice',k:'blizz',n:'冰雷暴雪',ic:'🌨️',c:'#9be7ff'}];
    const ORG=[{k:'mage',n:'星術師',w:'wand',d:'冷卻 −10%'},{k:'blade',n:'刀客',w:'knife',d:'移速 +10%'},{k:'wood',n:'樵夫',w:'axe',d:'血量 +2'},{k:'pri',n:'祭司',w:'holy',d:'每 20 秒回 1 血'}];
    const ARC=[['crit','銳眼之星','暴擊率 +20%，暴擊 2.5 倍'],['greed','貪婪之星','金幣 ×2，但怪物血量 +20%'],['curse','詛咒之星','經驗 ×1.6，但怪物多 40%'],['giant','巨人之星','攻擊範圍 +35%，移速 −10%'],['swift','疾風之星','冷卻 −15%，移速 +15%'],['vamp','血月之星','每殺 40 隻回 1 血'],['twin','雙子之星','所有投射物 +1'],['lucky','幸運之星','幸運 +30%，重抽 +2'],['nova','超新星','每 8 秒自身爆出一圈星爆']];
    const PU=[['might','力量','傷害 +5%',5],['cd','冷卻','冷卻 −3%',5],['area','範圍','範圍 +5%',5],['hp','體魄','血量 +1',3],['mag','磁力','吸取 +15%',5],['luck','幸運','幸運 +5%',5],['spd','步伐','移速 +5%',5],['rr','重抽','每局重抽 +1',3],['rev','復活','每局復活 1 次',1],['amt','分身','投射物 +1',1]];
    const puC=k=>{const tot=Object.values(sv.pu).reduce((a,b)=>a+b,0);return 60*((sv.pu[k]||0)+1)+15*tot};
    /* ── 局內狀態 ── */
    const T=fc?80:Math.min(75+n*1.2,200);
    const G={t:0,kills:0,gold:0,lv:1,xp:0,need:3,rr:3+(sv.pu.rr||0),skip:1,ban:2,banM:0,rev:sv.pu.rev||0,arc:null,org:sv.org||'mage',ui:null,blood:!!sv.blood};
    const p={x:0,y:0,hp:6,mhp:6,inv:0,fc:1};const W={},P={},EV={},UN={},BAN=new Set();const WT={};let face=[1,0];
    let EZ=[],E=[],B=[],X=[],AX=[],HP2=[],ZP=[],OR=[],BM=[],SL=[],MN=[],FB=[],EB=[],PK2=[],LP=[],boss=null,cage=null,chest=null,alt=null,magT=0,frzT=0,zap=0,nova=0,regT=0,lampT=3,sp=0,ringT=24,elite1=false,elite2=false,bossDone=false,auraT=0,lsK=0,mf=0;
    let altT=n>=20?12:1e9;
    const st=()=>{const pl=k=>P[k]||0,a=G.arc,u=sv.pu;return{
      dmg:(1+.1*pl('might')+.05*(u.might||0))*(a==='greed'?1:1),cd:(1-.08*pl('tome')-.03*(u.cd||0)-.08*pk('rate')-(G.org==='mage'?.1:0)-(a==='swift'?.15:0)),
      area:1+.1*pl('candle')+.05*(u.area||0)+(a==='giant'?.35:0),amt:Math.floor((pl('dup')+1)/2)+(u.amt||0)+(a==='twin'?1:0),
      mag:62*(1+.25*pl('magnet')+.15*(u.mag||0)+.25*pk('mag')),spd:130*(1+.1*pl('shoe')+.05*(u.spd||0)+.06*pk('spd')+(G.org==='blade'?.1:0)+(a==='swift'?.15:a==='giant'?-.1:0)),
      blk:.08*pl('armor'),luck:.1*pl('clover')+.05*(u.luck||0)+(a==='lucky'?.3:0),xpm:(1+.1*pl('crown'))*(a==='curse'?1.6:1),crit:.05+.05*pl('clover')+(a==='crit'?.2:0),cm:a==='crit'?2.5:2}};
    let hk='',sk=0;/* hk：這一下是哪把武器打的（決定火花樣子）；sk：畫面震動 */let S=st();const reS=()=>{S=st();S.cd=Math.max(.35,S.cd)};
    const setHP=()=>{const m=6+pk('hp')+(P.heart||0)+(sv.pu.hp||0)+(G.org==='wood'?2:0);if(m>p.mhp)p.hp+=m-p.mhp;p.mhp=m;p.hp=Math.min(p.hp,m)};
    const CY=()=>A.H/2,TOP=()=>Math.max(70,A.H/2-250);
    /* ── 傷害與擊殺 ── */
    const kill=e=>{G.kills++;const v=e.boss?30:e.elite?15:e.r>12?3:e.bh==='mini'?1:e.gold?2:1;X.push({x:e.x,y:e.y,v,ph:R()*6});
      if(R()<.06+S.luck*.1)PK2.push({x:e.x+6,y:e.y,k:'coin'});
      if(e.gold){for(let k=0;k<6;k++)X.push({x:e.x+(R()-.5)*40,y:e.y+(R()-.5)*40,v:2,ph:R()*6});PK2.push({x:e.x,y:e.y,k:'bag'});JOY.pop('金色史萊姆！','#ffd166','寶石與金幣大放送');beep(1175,.12,'sine',.05)}
      if(e.bh==='split')for(let k=0;k<2;k++)E.push({x:e.x+(k?10:-10),y:e.y,hp:.5+nE*.02,mhp:1,sp:95,r:7,ty:'mini',bh:'mini',src:e.ty,ph:R()*6});
      if(e.elite||e.boss)chest={x:e.x,y:e.y};if(e.bh==='shroom')EZ.push({x:e.x,y:e.y,r:44,l:3.5,ph:R()*6});if(e.bh==='mimic'){PK2.push({x:e.x,y:e.y,k:'bag'});for(let k=0;k<3;k++)X.push({x:e.x+(R()-.5)*30,y:e.y+(R()-.5)*30,v:10,ph:R()*6,big:1})}if(e.bh==='bomber'&&e.lit>0)boomAt(e);
      if(G.arc==='vamp'&&(++lsK)%40===0&&p.hp<p.mhp)p.hp++;
      if(EV.whip&&G.kills%30===0&&p.hp<p.mhp){p.hp++;SV2.hit(p.x,p.y-20,'#ff6b8a')}
      SV2.die(e.x,e.y,e.boss?'#ff3df0':e.gold?'#ffd166':'#c8a8ff',e.r,hk);if(G.kills%3===0)beep(560+R()*120,.03,'sine',.025)};
    const boomAt=e=>{if(e.bm)return;e.bm=1;SV2.boom(e.x,e.y,64,'#ff6a1f');beep(110,.15,'sawtooth',.05);if(!p.inv&&hyp(p.x-e.x,p.y-e.y)<62){p.hp--;p.inv=.8}E.forEach(o=>{if(o!==e&&o.hp>0&&hyp(o.x-e.x,o.y-e.y)<62)dmgE(o,6)})};
    const dmgE=(e,d,kb,src)=>{if(e.hp<=0||e.down>0||e.hid)return;if(e.bh==='knight'&&src)d*=.45;if(e.bh==='golem'||e.bh==='mimic')kb=0;let c=R()<S.crit;d*=S.dmg*(c?S.cm:1);e.hp-=d;if(!(e.hf>-.15))e.hf=.07;SV2.hit(e.x+(R()-.5)*e.r,e.y-e.r*.3,c?'#ffe066':'#fff3b0',d,c,hk,hk==='knife'||hk==='axe'||hk==='whip'?Math.atan2(e.y-p.y,e.x-p.x)+(R()-.5)*1.2+(hk==='knife'?0:.9):null);
      if(kb&&!e.boss){const dx=e.x-p.x,dy=e.y-p.y,l=hyp(dx,dy)||1;e.x+=dx/l*kb;e.y+=dy/l*kb}if(e.hp<=0){if(e.bh==='skel'&&!e.rv){e.rv=1;e.down=2;e.hp=.01;return}kill(e)}};
    const near=(k,rng)=>E.filter(e=>e.hp>0&&hyp(e.x-p.x,e.y-p.y)<rng).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y)).slice(0,k);
    /* ── 武器發射 ── */
    const fire=(k,L,ev,boost)=>{const a=S.area,am=S.amt+(boost||0);
      if(k==='wand'){const ts=near(1+Math.floor(L/2)+am+(ev?2:0),360);ts.forEach((t,i)=>{const d=hyp(t.x-p.x,t.y-p.y)||1;B.push({k:'wand',x:p.x,y:p.y,vx:(t.x-p.x)/d*440,vy:(t.y-p.y)/d*440,l:1,dm:1+.4*L+(ev?1.5:0),pc:ev?2:0,ev})});if(ts.length)SV2.cast(p.x,p.y-8,'star',34);mf=.08;return ts.length?(ev?.18:Math.max(.3,.8-.08*L)):.2}
      if(k==='knife'){const c=Math.ceil(L/2)+am+(ev?3:0),ang=Math.atan2(face[1],face[0]);for(let q=0;q<c;q++){const an=ang+(q-(c-1)/2)*.12,off=(q%2?1:-1)*q*3;B.push({k:'knife',x:p.x+Math.cos(an+1.57)*off,y:p.y+Math.sin(an+1.57)*off,vx:Math.cos(an)*600,vy:Math.sin(an)*600,l:.75,dm:1+.5*L+(ev?1:0),pc:1+pk('pierce')+(ev?2:0),ev})}return ev?.16:Math.max(.3,.95-.1*L)}
      if(k==='axe'){const c=Math.ceil(L/2)+am+(ev?2:0);for(let q=0;q<c;q++)AX.push({x:p.x,y:p.y,vx:(q-(c-1)/2)*70+(R()-.5)*60,vy:-360-R()*60,l:1.7,dm:3+L+(ev?4:0),hs:new Set(),r:(ev?26:16)*a,ev,rot:R()*6});return ev?.7:1.6-.1*L}
      if(k==='bolt'){const ts=shuffle(R,E.filter(e=>e.hp>0&&hyp(e.x-p.x,e.y-p.y)<280)).slice(0,L+am+(ev?5:0));hk='bolt';ts.forEach(e=>{dmgE(e,3+L+(ev?4:0));ZP.push({x:e.x,y:e.y,l:.3,pts:SV2.bolt(e.x,e.y),fz:boost===9});if(ev)E.forEach(o=>{if(o!==e&&hyp(o.x-e.x,o.y-e.y)<50*a)dmgE(o,2+L*.5)});if(boost===9&&R()<.5)e.fz=1.6});hk='';if(ts.length&&ev)sk=Math.max(sk,1.5);if(ts.length)beep(1500,.04,'square',.02);return ev?.8:2.3-.2*L}
      if(k==='holy'){const c=Math.max(1,Math.ceil(L/3)+(am>1?1:0)+(ev?1:0));for(let q=0;q<c;q++){const an=R()*TAU,dd=ev?0:60+R()*90;HP2.push({x:p.x+Math.cos(an)*dd,y:p.y+Math.sin(an)*dd,r:((ev?80:36)+6*L)*a,l:ev?3.2:2.2,l0:ev?3.2:2.2,dm:3+L+(ev?3:0),fol:ev})}return ev?1.4:3-.25*L}
      if(k==='orb'){const c=1+Math.floor(L/2)+am+(ev?1:0);OR=[];for(let q=0;q<c;q++)OR.push({a:q*TAU/c,l:ev?1e9:3+L*.3,dm:2+L+(ev?2:0),r:(64+4*L)*a,ev,hs:new Map()});return ev?999:4.5}
      if(k==='boom'){const ts=near(1+Math.floor(L/3)+am+(ev?1:0),340);(ts.length?ts:[{x:p.x+face[0]*100,y:p.y+face[1]*100}]).forEach(t=>{const d=hyp(t.x-p.x,t.y-p.y)||1;BM.push({x:p.x,y:p.y,vx:(t.x-p.x)/d*480,vy:(t.y-p.y)/d*480,t:0,dm:2+L+(ev?3:0),hs:new Set(),ev,back:0})});return ev?.9:1.9-.12*L}
      if(k==='whip'){const sides=L>=2||ev?[1,-1]:[p.fc];sides.forEach((s,i)=>SL.push({s,l:.3,l0:.3,dl:i*.1,w:(110+8*L)*a*(ev?1.3:1),h:(34+3*L)*a,dm:2+L+(ev?3:0),hit:0,ev}));return Math.max(.6,1.35-.1*L)}
      if(k==='aura')return .5;
      if(k==='fire'){const c=Math.ceil(L/3)+(am>0?1:0)+(ev?2:0);for(let q=0;q<c;q++){const t=near(3,320)[q]||null,an=t?Math.atan2(t.y-p.y,t.x-p.x):R()*TAU;FB.push({k:'fire',x:p.x,y:p.y,vx:Math.cos(an)*230,vy:Math.sin(an)*230,l:1.6,dm:4+L+(ev?4:0),r:(46+5*L)*a*(ev?1.3:1),ev})}SV2.cast(p.x,p.y-6,'fire',54);return ev?1.2:2.6-.2*L}
      if(k==='ice'){const c=4+L+am*2+(ev?6:0);for(let q=0;q<c;q++){const an=q*TAU/c+G.t;B.push({k:'ice',x:p.x,y:p.y,vx:Math.cos(an)*380,vy:Math.sin(an)*380,l:.7,dm:1+.4*L,pc:ev?2:0,fz:ev?1:.25+.05*L,ev})}SV2.cast(p.x,p.y+4,'nova',ev?120:84);return ev?1.3:2.4-.2*L}
      if(k==='mine'){const c=1+Math.floor(L/3)+(am>1?1:0);for(let q=0;q<c;q++)MN.push({x:p.x+(R()-.5)*30,y:p.y+(R()-.5)*30,arm:.5,l:12,dm:5+L*1.5+(ev?4:0),r:(50+4*L)*a,ev});return ev?1.2:2.6-.2*L}
      return 1};
    const unionOf=k=>UNI.find(u=>u.k===k);
    const fireAll=dt=>{const tick=(key,fn)=>{WT[key]=(WT[key]||0)-dt;if(WT[key]<=0)WT[key]=fn()*S.cd};
      for(const k in W)tick(k,()=>fire(k,W[k],EV[k]));
      if(UN.halo){tick('halo1',()=>{fire('orb',5,1,1);return 999});tick('halo2',()=>fire('boom',5,1,1)*.8)}
      if(UN.blizz){tick('blz1',()=>fire('bolt',5,1,9));tick('blz2',()=>fire('ice',5,1,1))}};
    /* ── 升級卡 ── */
    const wCount=()=>Object.keys(W).length+Object.keys(UN).length,pCount=()=>Object.keys(P).length;
    const cardInfo=c=>{if(c.t==='w'){const w=WD[c.k],l=W[c.k]||0;return{ic:w.ic,n:w.n,lv:l?`Lv${l+1}`:'新武器',d:w.d,h:`進化：滿級＋${PD[w.p].ic}${PD[w.p].n}`,col:w.c}}
      if(c.t==='p'){const q=PD[c.k],l=P[c.k]||0;const ws=Object.keys(WD).filter(k=>WD[k].p===c.k).map(k=>WD[k].ic).join('');return{ic:q.ic,n:q.n,lv:l?`Lv${l+1}`:'新被動',d:q.d,h:'可讓這些進化：'+ws,col:'#8ad0ff'}}
      if(c.t==='g')return{ic:'🪙',n:'金幣袋',lv:'',d:'金幣 +15',h:'',col:'#ffd166'};return{ic:'🍗',n:'烤雞腿',lv:'',d:'回 2 格血',h:'',col:'#ff9f80'}};
    const pool=()=>{const L=[];Object.keys(WD).forEach(k=>{if(BAN.has('w'+k)||UN.halo&&(k==='orb'||k==='boom')||UN.blizz&&(k==='bolt'||k==='ice'))return;if(W[k]){if(W[k]<5)L.push({t:'w',k,w:3})}else if(wCount()<6)L.push({t:'w',k,w:1})});
      Object.keys(PD).forEach(k=>{if(BAN.has('p'+k))return;if(P[k]){if(P[k]<5)L.push({t:'p',k,w:2})}else if(pCount()<6)L.push({t:'p',k,w:1})});return L};
    const offer=()=>{const L=pool(),o=[],cnt=R()<S.luck*.6?4:3;while(o.length<cnt&&L.length){const tot=L.reduce((a,c)=>a+c.w,0);let r=R()*tot,i=0;for(;i<L.length;i++){r-=L[i].w;if(r<=0)break}o.push(L.splice(Math.min(i,L.length-1),1)[0])}
      if(!o.length)o.push({t:'g'},{t:'m'});return o};
    const take=c=>{if(c.t==='w')W[c.k]=(W[c.k]||0)+1,WT[c.k]=0;else if(c.t==='p')P[c.k]=(P[c.k]||0)+1;else if(c.t==='g')G.gold+=15;else p.hp=Math.min(p.mhp,p.hp+2);reS();setHP();beep(880,.1)};
    /* ── 寶箱：進化 > 合體 > 升級 ── */
    const openChest=()=>{const r=R(),cnt=r<.05+S.luck*.15?5:r<.25+S.luck*.3?3:1,res=[];
      for(let i=0;i<cnt;i++){const evk=Object.keys(W).find(k=>W[k]>=5&&!EV[k]&&P[WD[k].p]);
        if(evk){EV[evk]=1;WT[evk]=0;res.push({ic:WD[evk].ic,n:'進化！'+WD[evk].ev,c:'#ffd166'});continue}
        const u=UNI.find(u=>!UN[u.k]&&W[u.a]>=5&&W[u.b]>=5);if(u){delete W[u.a];delete W[u.b];delete EV[u.a];delete EV[u.b];UN[u.k]=1;OR=[];res.push({ic:u.ic,n:'合體！'+u.n,c:'#ff9fd2'});continue}
        const up=Object.keys(W).filter(k=>W[k]<5);const pp=Object.keys(P).filter(k=>P[k]<5);
        if(up.length){const k=pick(R,up);W[k]++;res.push({ic:WD[k].ic,n:`${WD[k].n} Lv${W[k]}`,c:WD[k].c})}
        else if(pp.length){const k=pick(R,pp);P[k]++;res.push({ic:PD[k].ic,n:`${PD[k].n} Lv${P[k]}`,c:'#8ad0ff'})}
        else{G.gold+=20;res.push({ic:'🪙',n:'金幣 +20',c:'#ffd166'})}}
      G.gold+=5+Math.floor(R()*10);reS();setHP();G.ui={k:'chest',res,t:0,cnt};beep(1320,.3,'sine',.06)};
    /* ── 開局：出身 → 星卡 ── */
    const begin=()=>{TC.clear();const o=ORG.find(o=>o.k===G.org)||ORG[0];W[o.w]=1;
      for(let i=0;i<pk('start');i++){const k=pick(R,Object.keys(PD));P[k]=(P[k]||0)+1}
      if(G.arc==='lucky')G.rr+=2;reS();setHP();p.hp=p.mhp;G.ui=null;JOY.pop((G.blood?'🌙血月・':'')+MP.n,G.blood?'#ff6b7a':'#ffd166',MP.d+'｜'+o.n+' '+WD[o.w].ic+WD[o.w].n)};
    let arcOpts=shuffle(R,ARC.slice()).slice(0,3);
    G.ui={k:'org'};
    const cap0=120+Math.floor(nE/2);
    const MT={skel:[1.6,52,11],ghost:[1.2,66,11],shroom:[2,40,12],spider:[1.3,86,11],golem:[9,28,19],bomber:[1,84,10],snake:[1.4,72,11],wisp:[1.2,62,10],necro:[3,45,13],knight:[3.5,44,13],mimic:[6,0,13],
      yeti:[4.5,42,16],lion:[1.8,60,12],lantern:[1.4,52,11],fox:[1.3,66,11],mummy:[6,30,15],scarab:[.45,104,7],jackal:[1.8,62,12],drone:[1.3,58,11],robot:[8,30,17],glitch:[1.4,64,11],invader:[1.4,70,11],pixslime:[2,50,11],blockm:[1.2,80,11],paint:[2,42,12],statue:[3.5,40,14],frame:[1.8,60,12],flame:[1.3,60,11],fishman:[1.8,60,12],jellyf:[1.3,55,11],book:[1.3,58,11],lavaslime:[2.2,48,12],pumpkin:[1.2,80,11],alien:[1.4,64,11],cloudm:[3,44,13],gummy:[2,50,12],raptor:[1.9,64,13]};
    const BEH={lion:'dash',jackal:'dash',frame:'dash',lantern:'shoot',drone:'shoot',fox:'ghost',glitch:'ghost',mummy:'golem',robot:'golem',yeti:'big',scarab:'swarm',invader:'snake',pixslime:'split',blockm:'bomber',paint:'shroom',statue:'statue',flame:'shoot',fishman:'dash',jellyf:'wisp',book:'shoot',lavaslime:'split',pumpkin:'bomber',alien:'ghost',cloudm:'necro',gummy:'split',raptor:'dash'};
    const MP=SVMAPS[Math.floor(n/10)%SVMAPS.length];
    const pickTy=()=>{const L=MP.mons.map(k=>[k,k===''?18:/^(necro|golem|robot|mummy|statue)$/.test(k)?4:10]).concat([['gold',1.2]]);let s=L.reduce((a,b)=>a+b[1],0)*R();for(const[k,w]of L){s-=w;if(s<=0)return k}return''};
    /* 地形：以 360 格切塊、用座標當種子，走到哪都產生得一樣 */
    const CHS=360,TC=new Map();const chunk=(cx,cy)=>{const key=cx+','+cy;let L=TC.get(key);if(L)return L;L=[];const rr=rng(((cx*73856093)^(cy*19349663)^(n*83492791))>>>0);
      const ns=MP.k==='grass'?1+Math.floor(rr()*2):2+Math.floor(rr()*2);for(let i=0;i<ns;i++){const x=(cx+rr())*CHS,y=(cy+rr())*CHS;if(hyp(x,y)<90)continue;L.push({k:MP.sol,x,y,r:MP.sol==='rock'?8+rr()*6:MP.sol==='pblock'?14:MP.sol==='tree'?18:13,solid:1})}
      MP.zon.forEach(z=>{const c=(z==='cracker'?2:1+Math.floor(rr()*2))*(G.blood?2:1);for(let i=0;i<c;i++){const x=(cx+rr())*CHS,y=(cy+rr())*CHS;if(hyp(x,y)<70&&z!=='cracker')continue;L.push({k:z,x,y,r:z==='cracker'?10:z==='spike'||z==='shock'?26:z==='boost'?24:z==='heal'?30:z==='lava'?28+rr()*22:46+rr()*30,ph:rr()*3,cd:0,a:rr()*TAU})}});
      if(TC.size>120)TC.clear();TC.set(key,L);return L};
    const near9=()=>{const cx=Math.floor(p.x/CHS),cy=Math.floor(p.y/CHS),L=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)L.push(...chunk(cx+i,cy+j));return L};
    const zOn=o=>((G.t+o.ph)%3.2)>2.2,zWarn=o=>{const q=(G.t+o.ph)%3.2;return q>1.6&&q<=2.2};
    const spawn=(ty,o)=>{const an=R()*TAU,d=o&&o.d||380,hpm=(G.arc==='greed'?1.2:1)*(G.blood?1.6:1)*(1+nE*.025+G.t*.009)*Math.pow(1.42,rd);
      const b={ty:'',x:p.x+Math.cos(an)*d,y:p.y+Math.sin(an)*d,ph:R()*6};
      if(ty==='big')Object.assign(b,{hp:4.5*hpm,sp:40,r:16});
      else if(ty==='dash')Object.assign(b,{ty:'dash',hp:1.6*hpm,sp:60,r:11,st:R()*3});
      else if(ty==='shoot')Object.assign(b,{ty:'shoot',hp:1.4*hpm,sp:55,r:10});
      else if(ty==='split')Object.assign(b,{ty:'split',hp:2*hpm,sp:50,r:11});
      else if(ty==='gold')Object.assign(b,{gold:1,hp:3*hpm,sp:70,r:10});
      else if(ty==='elite')Object.assign(b,{elite:1,hp:(26+nE*2.2)*hpm*.6,sp:46,r:22});
      else if(MT[ty])Object.assign(b,{ty,hp:MT[ty][0]*hpm,sp:MT[ty][1]*(1+nE*.004),r:MT[ty][2]});
      else Object.assign(b,{hp:1*hpm,sp:58+R()*24+nE*.4,r:10});
      if(rd)b.sp*=1+Math.min(.6,rd*.07);if(o&&o.x!=null){b.x=o.x;b.y=o.y}b.bh=BEH[b.ty]||b.ty;if(G.blood)b.sp*=1.12;if(b.bh==='dash'&&b.st==null)b.st=R()*3;b.mhp=b.hp;E.push(b);return b};
    const LPICK=[['meat',30],['coin',30],['mag',14],['bomb',10],['watch',8],['bag',8]];
    const lampDrop=l=>{let t=R()*100,k='coin';for(const[q,w]of LPICK){t-=w;if(t<=0){k=q;break}}PK2.push({x:l.x,y:l.y,k})};
    const usePick=q=>{if(q.k==='meat'){p.hp=Math.min(p.mhp,p.hp+2);PX.txt(200,CY()-50,'+2 血','#ff9f80',16)}
      else if(q.k==='coin'){G.gold+=1*(G.arc==='greed'?2:1)}else if(q.k==='bag'){G.gold+=10*(G.arc==='greed'?2:1);PX.txt(200,CY()-50,'+10 金幣','#ffd166',16)}
      else if(q.k==='mag'){magT=2;PX.txt(200,CY()-50,'磁鐵！全圖經驗吸過來','#5ef0ff',16)}
      else if(q.k==='bomb'){zap=.5;E.forEach(e=>{if(hyp(e.x-p.x,e.y-p.y)<300)dmgE(e,e.boss?20:999)});beep(90,.4,'sawtooth',.06)}
      else if(q.k==='watch'){frzT=5;PX.txt(200,CY()-50,'時間停止 5 秒','#bfe8ff',16)}beep(990,.08,'sine',.05)};
    /* 選單只認「選單跳出來之後才按下去」的那一下：移動中放開手指、剛跳出來 0.4 秒內的亂點、按了又滑走，都不算 */
    let dnU=null;const ready=u=>u&&(u.t==null||u.t>.4);
    const HN={tall:1,multi:1,
      down(){dnU=ready(G.ui)?G.ui:null},
      tap(x,y){if(ready(G.ui))HN.pick(x,y)},
      up(x,y,dx,dy,cancel){const u=dnU;dnU=null;if(!cancel&&u&&u===G.ui&&hyp(dx,dy)<40)HN.pick(x,y)},
      pick(x,y){const u=G.ui;if(!u)return;const T0=TOP();
        if(u.k==='org'){ORG.forEach((o,i)=>{if(inR(x,y,[24+(i%2)*180,T0+70+Math.floor(i/2)*130,172,120])){G.org=sv.org=o.k;save();beep(700,.06)}});
          if(inR(x,y,[24,T0+404,352,42])){G.blood=sv.blood=!G.blood;save();TC.clear();beep(G.blood?220:660,.1);return}if(inR(x,y,[24,T0+340,170,54])){G.ui={k:'shop'};return}if(inR(x,y,[206,T0+340,170,54])){G.ui={k:'arc'};beep(880,.08)}return}
        if(u.k==='shop'){PU.forEach((q,i)=>{const r=[24+(i%2)*180,T0+40+Math.floor(i/2)*62,172,56];if(inR(x,y,r)){const lv=sv.pu[q[0]]||0,c=puC(q[0]);if(lv<q[3]&&sv.g>=c){sv.g-=c;sv.pu[q[0]]=lv+1;save();beep(1100,.1);G.rr=3+(sv.pu.rr||0);G.rev=sv.pu.rev||0}else beep(200,.08)}});if(inR(x,y,[110,T0+370,180,48]))G.ui={k:'org'};return}
        if(u.k==='arc'){arcOpts.forEach((a,i)=>{if(inR(x,y,[30,T0+70+i*100,340,88])){G.arc=a[0];begin()}});return}
        if(u.k==='chest'){if(u.t>.5){G.ui=G.pend||null;G.pend=null}return}
        if(u.k==='lv'){const cs=u.cs,ch=Math.min(92,300/cs.length+8);cs.forEach((c,i)=>{if(inR(x,y,[24,T0+60+i*(ch+8),352,ch])){if(G.banM){BAN.add(c.t+c.k);G.ban--;G.banM=0;cs.splice(i,1);if(!cs.length)G.ui=null;beep(300,.08)}else{take(c);G.ui=null}}});
          const by=T0+60+cs.length*(ch+8)+10;if(inR(x,y,[24,by,110,46])&&G.rr>0){G.rr--;u.cs=offer();beep(660,.06)}if(inR(x,y,[145,by,110,46])&&G.skip>0){p.hp=Math.min(p.mhp,p.hp+1);G.ui=null}if(inR(x,y,[266,by,110,46])&&G.ban>0)G.banM=!G.banM}},
      update(dt){S.cd=Math.max(.35,S.cd);if(G.ui){if(G.ui.t!=null)G.ui.t+=dt;return}G.t+=dt;const t=G.t;
        let tvx=0,tvy=0;if(A.ptr.down){const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy,d=hyp(dx,dy);if(d>6){face=[dx/d,dy/d];if(Math.abs(dx)>3)p.fc=dx<0?-1:1;const sl=(p.slow>0?.55:1)*(p.swamp?.6:1)*(p.boost>0?1.6:1);tvx=dx/d*S.spd*sl*Math.min(1,d/40);tvy=dy/d*S.spd*sl*Math.min(1,d/40)}}
        if(p.ice){const k=Math.min(1,dt*1.6);p.vx=(p.vx||0)+(tvx*1.15-(p.vx||0))*k;p.vy=(p.vy||0)+(tvy*1.15-(p.vy||0))*k}else{p.vx=tvx;p.vy=tvy}p.x+=p.vx*dt;p.y+=p.vy*dt;
        p.slow=Math.max(0,(p.slow||0)-dt);p.boost=Math.max(0,(p.boost||0)-dt);p.haste=Math.max(0,(p.haste||0)-dt);
        if(cage){const dx=p.x-cage.x,dy=p.y-cage.y,d=hyp(dx,dy);if(d>cage.r-12){p.x=cage.x+dx/d*(cage.r-12);p.y=cage.y+dy/d*(cage.r-12)}}
        /* 地形效果 */
        {const TO=near9();p.swamp=0;p.ice=0;for(const o of TO){const dx=p.x-o.x,dy=p.y-o.y,dd=hyp(dx,dy);
          if(o.solid){const mn=o.r+9;if(dd<mn&&dd>0){p.x=o.x+dx/dd*mn;p.y=o.y+dy/dd*mn}for(const e of E){if(e.boss&&cage)continue;const ex=e.x-o.x,ey=e.y-o.y,ed=hyp(ex,ey),en=o.r+e.r*.8;if(ed<en&&ed>0){e.x=o.x+ex/ed*en;e.y=o.y+ey/ed*en}}continue}
          if(o.k==='heal'){o.cd=Math.max(0,o.cd-dt);if(o.cd<=0&&hyp(dx,dy/.62)<o.r&&p.hp<p.mhp){o.cd=25;p.hp++;PX.txt(200,CY()-40,'泉水 +1 血','#7dff8a',14);beep(880,.12,'sine',.05)}continue}
          if(o.k==='cracker'){o.cd=Math.max(0,o.cd-dt);if(o.cd<=0&&dd<18){o.cd=12;SV2.boom(o.x,o.y,95,'#ff3d1f');SV2.ring(o.x,o.y,110,'#ffd166');E.forEach(e=>{if(hyp(e.x-o.x,e.y-o.y)<95)dmgE(e,10,24)});beep(180,.2,'sawtooth',.06);PX.txt(200,CY()-50,'砰！鞭炮炸開','#ffd166',16)}continue}
          if(hyp(dx,dy/.62)>=o.r)continue;
          if(o.k==='swamp')p.swamp=1;else if(o.k==='ice')p.ice=1;else if(o.k==='sand'){if(dd>4){p.x-=dx/dd*48*dt;p.y-=dy/dd*48*dt}}else if(o.k==='wind'){p.x+=Math.cos(o.a)*70*dt;p.y+=Math.sin(o.a)*70*dt}else if(o.k==='lava'){if(!p.inv){p.hp--;p.inv=1;beep(150,.12,'sawtooth',.05);PX.txt(200,CY()-40,'好燙！','#ff8a3d',14)}}else if(o.k==='boost'){if(!(p.boost>0))beep(990,.06,'square',.03);p.boost=1.4}else if(o.k==='paintpool'){if(!(p.haste>0))PX.txt(200,CY()-40,'攻速提升！','#ff9fd2',14);p.haste=2.5}
          else if((o.k==='spike'||o.k==='shock')&&zOn(o)&&!p.inv){p.hp--;p.inv=.9;if(o.k==='shock')p.slow=.8;beep(150,.12,'square',.05)}}}
        p.inv=Math.max(0,p.inv-dt);mf=Math.max(0,mf-dt);frzT=Math.max(0,frzT-dt);SV2.step(dt);
        /* 生怪：每 15 秒換一批組成，越後面越密 */
        const cap=cap0;if(!cage&&(sp-=dt)<=0&&E.length<cap){sp=Math.max(.3,.85-t*.003-nE*.003)/(G.arc==='curse'?1.4:1)/(G.blood?1.25:1);const bn=1+Math.floor(t/30)+Math.min(3,Math.floor(nE/50));for(let q=0;q<bn;q++){const z=R();
          spawn(pickTy())}}
        if(!cage&&(ringT-=dt)<=0&&t>18){ringT=30;const c=16+Math.min(20,nE/2);for(let i=0;i<c;i++){const an=i*TAU/c;spawn('',{x:p.x+Math.cos(an)*330,y:p.y+Math.sin(an)*330})}PX.txt(200,CY()-90,'包圍圈來了！','#ff8a8a',18)}
        if(fc&&t>=T*(rd+1)){rd++;elite1=elite2=bossDone=false;nE+=12;PX.txt(200,CY()-90,`第 ${rd+1} 輪，怪物變強了`,'#ffd166',18);beep(520,.2,'triangle',.06)}const rt=t-T*rd;
        if(!elite1&&rt>T*.3){elite1=1;spawn('elite');JOY.pop('精英怪出現！','#ffb703','打倒牠掉寶箱')}
        if(!elite2&&rt>T*.8){elite2=1;spawn('elite');spawn('elite',{d:420})}
        if(!bossDone&&!boss&&rt>=T*.55){bossDone=1;boss=spawn('',{d:200});Object.assign(boss,{boss:1,ty:MP.boss[0]==='boss'?'':MP.boss[0],bd:MP.boss[0],bh:MP.boss[0]==='boss'?'':(BEH[MP.boss[0]]||MP.boss[0]),st:0,hp:(30+nE*2.5)*(1+t*.004)*Math.pow(1.35,rd)*(G.blood?1.8:1),sp:46,r:28,bt:2});boss.mhp=boss.hp;cage={x:p.x,y:p.y,r:220,t:0};JOY.pop(MP.boss[1]+'出現！','#ff4d5e','鐵籠封住了，打倒牠才能出去');E.forEach(e=>{if(!e.boss&&hyp(e.x-cage.x,e.y-cage.y)>cage.r)e.hp=0});E=E.filter(e=>e.hp>0)}
        if(boss&&boss.hp<=0){boss=null;cage=null;PX.txt(200,CY()-70,'頭目倒下！撿寶箱','#ffd166',20)}
        fireAll(dt*(p.haste>0?1.5:1));
        if(G.arc==='nova'&&(nova+=dt)>8){nova=0;E.forEach(e=>{if(hyp(e.x-p.x,e.y-p.y)<120*S.area)dmgE(e,4,14)});SV2.ring(p.x,p.y,120*S.area,'#ffe066')}
        if(G.org==='pri'&&(regT+=dt)>=20){regT=0;if(p.hp<p.mhp)p.hp++}
        if(pk('regen')&&(auraT+=dt)>=24-5*pk('regen')){auraT=0;if(p.hp<p.mhp){p.hp++;PX.txt(200,CY()-40,'自癒 +1','#7dff8a',14)}}
        if(W.aura){const L=W.aura,ev=EV.aura,r=(46+7*L)*S.area*(ev?1.35:1);WT.au=(WT.au||0)-dt;if(WT.au<=0){WT.au=.5;hk='aura';E.forEach(e=>{if(hyp(e.x-p.x,e.y-p.y)<r+e.r*.5){dmgE(e,.8+.35*L+(ev?1:0),ev?6:4);if(ev&&e.hp<=0&&R()<.1&&p.hp<p.mhp)p.hp++}});hk=''}}
        /* 投射物 */
        for(const b of B){hk=b.k==='wand'&&b.ev?'wandE':b.k;b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;for(const e of E)if(e.hp>0&&!(b.hs&&b.hs.has(e))&&hyp(e.x-b.x,e.y-b.y)<e.r+5){dmgE(e,b.dm,0,1);if(e.bh==='knight')SV2.hit(e.x,e.y-e.r*.2,'#9fc8ff');if(b.k==='ice'&&R()<b.fz)e.fz=1.6;(b.hs||(b.hs=new Set())).add(e);if(b.hs.size>(b.pc||0)+pk('pierce'))b.l=0;break}}
        hk='axe';for(const a of AX){a.vy+=620*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.l-=dt;a.rot+=dt*14;for(const e of E)if(e.hp>0&&!a.hs.has(e)&&hyp(e.x-a.x,e.y-a.y)<e.r+a.r){a.hs.add(e);dmgE(e,a.dm,6)}}
        for(const h of HP2){hk=h.fire?'fire':'holy';h.l-=dt;if(h.fol){h.x+=(p.x-h.x)*dt*3;h.y+=(p.y-h.y)*dt*3}h.tk=(h.tk||0)-dt;if(h.tk<=0){h.tk=.3;for(const e of E)if(hyp(e.x-h.x,(e.y-h.y)/.62)<h.r)dmgE(e,h.dm*.3)}}
        hk='orb';const orbR=OR.length;OR.forEach(o=>{o.a+=dt*(o.ev?4.2:3.4);o.l-=dt;const ox=p.x+Math.cos(o.a)*o.r,oy=p.y+Math.sin(o.a)*o.r;o.x=ox;o.y=oy;for(const e of E)if(e.hp>0&&hyp(e.x-ox,e.y-oy)<e.r+12){const lt=o.hs.get(e)||0;if(t-lt>.5){o.hs.set(e,t);dmgE(e,o.dm,18)}}});OR=OR.filter(o=>o.l>0);if(orbR&&!OR.length)beep(300,.05);
        hk='boom';for(const m of BM){m.t+=dt;const k=m.t<.45?1:-1.6;if(m.t>=.45&&!m.back){m.back=1;m.hs.clear()}if(m.back){const dx=p.x-m.x,dy=p.y-m.y,d=hyp(dx,dy)||1;m.vx+=(dx/d*560-m.vx)*dt*5;m.vy+=(dy/d*560-m.vy)*dt*5;if(d<16)m.done=1}else{m.vx*=1-dt*1.6;m.vy*=1-dt*1.6}m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.t>3)m.done=1;for(const e of E)if(e.hp>0&&!m.hs.has(e)&&hyp(e.x-m.x,e.y-m.y)<e.r+(m.ev?18:13)){m.hs.add(e);dmgE(e,m.dm,8)}}
        hk='whip';for(const s of SL){if(s.dl>0){s.dl-=dt;continue}s.l-=dt;if(!s.hit){s.hit=1;for(const e of E){const rx=(e.x-p.x)*s.s,ry=e.y-(p.y-6);if(rx>-10&&rx<s.w+e.r&&Math.abs(ry)<s.h+e.r)dmgE(e,s.dm,10)}}}
        hk='fire';for(const f of FB){f.x+=f.vx*dt;f.y+=f.vy*dt;f.l-=dt;if(E.some(e=>e.hp>0&&hyp(e.x-f.x,e.y-f.y)<e.r+10))f.l=0;if(f.l<=0){E.forEach(e=>{if(hyp(e.x-f.x,e.y-f.y)<f.r+e.r*.5)dmgE(e,f.dm,12)});SV2.boom(f.x,f.y,f.r,f.ev?'#ff3d1f':'#ff8a1f',f.ev?'hell':'fire');sk=Math.max(sk,f.ev?3:f.k==='mini'?1:2);if(f.ev)HP2.push({x:f.x,y:f.y,r:f.r*.8,l:1.6,l0:1.6,dm:3,fire:1});beep(140,.12,'sawtooth',.04)}}
        hk='mine';for(const m of MN){m.arm-=dt;m.l-=dt;if(m.arm<=0&&E.some(e=>e.hp>0&&hyp(e.x-m.x,e.y-m.y)<e.r+12))m.l=0;if(m.l<=0){E.forEach(e=>{if(hyp(e.x-m.x,e.y-m.y)<m.r+e.r*.5)dmgE(e,m.dm,14)});SV2.boom(m.x,m.y,m.r,'#ffd166','gold');sk=Math.max(sk,2.5);if(m.ev)for(let k=0;k<3;k++){const an=R()*TAU;FB.push({k:'mini',x:m.x,y:m.y,vx:Math.cos(an)*160,vy:Math.sin(an)*160,l:.35,dm:m.dm*.6,r:m.r*.7})}beep(120,.1,'sawtooth',.04)}}
        hk='';sk=Math.max(0,sk-dt*12);ZP=ZP.filter(z=>(z.l-=dt)>0);B=B.filter(b=>b.l>0);AX=AX.filter(a=>a.l>0);HP2=HP2.filter(h=>h.l>0);BM=BM.filter(m=>!m.done);SL=SL.filter(s=>s.l>0);FB=FB.filter(f=>f.l>0);MN=MN.filter(m=>m.l>0);
        /* 怪物行動 */
        for(const e of E){e.hf=Math.max(-.2,(e.hf||0)-dt);if(frzT>0&&!e.boss)continue;if(e.fz>0){e.fz-=dt;continue}const d=hyp(p.x-e.x,p.y-e.y)||1;let m=e.sp;
          if(e.bh==='dash'){e.st+=dt;const q=e.st%3;m=q>2.4?e.sp*4.4:q>1.8?0:e.sp*.8;e.ch=q>2.4}
          if(e.down>0){e.down-=dt;if(e.down<=0){e.hp=e.mhp*.5;SV2.ring(e.x,e.y,30,'#7ff6ff')}continue}
          if(e.bh==='statue')m=A.ptr.down?0:e.sp*1.6;
          if(e.bh==='ghost'){e.gt=(e.gt==null?2+R()*2:e.gt)-dt;e.hid=e.gt<.6;if(e.gt<=0){e.gt=3+R();const k=Math.min(80,d-30)/d;e.x+=(p.x-e.x)*k;e.y+=(p.y-e.y)*k;e.hid=false;SV2.ring(e.x,e.y,24,'#c8d8ff')}}
          if(e.bh==='snake'||e.bh==='spider'||e.bh==='ghost'){const w=Math.cos(t*(e.bh==='spider'?7:4)+e.ph*3)*(e.bh==='spider'?80:55);e.x+=-(p.y-e.y)/d*w*dt;e.y+=(p.x-e.x)/d*w*dt}
          if(e.bh==='spider'&&(e.wt=(e.wt==null?2+R()*2:e.wt)-dt)<=0&&d<260){e.wt=4.5;EB.push({x:e.x,y:e.y,vx:(p.x-e.x)/d*170,vy:(p.y-e.y)/d*170,l:2.2,web:1})}
          if(e.bh==='bomber'){if(!e.lit&&d<58)e.lit=.9;if(e.lit>0){m=0;e.lit-=dt;if(e.lit<=0){e.lit=.01;boomAt(e);e.hp=0;kill(e);continue}}}
          if(e.bh==='necro'){m=d<180?-e.sp*.6:d<230?0:e.sp;if((e.nt=(e.nt==null?2.5:e.nt)-dt)<=0&&E.length<cap0){e.nt=6;for(let k=0;k<3;k++){const an=k*2.09;const b=spawn('',{x:e.x+Math.cos(an)*24,y:e.y+Math.sin(an)*24});b.hp*=.6}SV2.ring(e.x,e.y,40,'#c77dff')}}
          if(e.bh==='mimic'){if(!e.awake){m=0;if(d<85){e.awake=1;e.sp=108;PX.txt(200,CY()-60,'是寶箱怪！','#ff6b8a',18);beep(220,.2,'square',.05)}}}
          if(e.bh==='shoot'){m=d<140?-e.sp*.5:d<190?0:e.sp;if((e.ft=(e.ft==null?1.5:e.ft)-dt)<=0){e.ft=2.4;EB.push({x:e.x,y:e.y,vx:(p.x-e.x)/d*150,vy:(p.y-e.y)/d*150,l:3,col:e.ty==='lantern'?'f':e.ty==='drone'?'l':''})}}
          if(e.boss){e.bt-=dt;if(e.bt<=0){e.bt=3.2;if(e.bk=(e.bk||0)+1,e.bk%2){const RN=G.blood?16:10;for(let k=0;k<RN;k++){const an=k*TAU/RN;EB.push({x:e.x,y:e.y,vx:Math.cos(an)*130,vy:Math.sin(an)*130,l:3,big:1})}}else{e.dash=.7;if(e.bk%4===0){const mk2=MP.mons.filter(k=>k!=='mimic'&&k!=='necro')[0]||'';for(let k=0;k<4;k++)spawn(mk2,{x:e.x+Math.cos(k*1.57)*40,y:e.y+Math.sin(k*1.57)*40})}}}if(e.dash>0){e.dash-=dt;m=e.sp*2.8}}
          e.x+=(p.x-e.x)/d*m*dt;e.y+=(p.y-e.y)/d*m*dt;
          if(d<e.r+9&&!p.inv&&!e.hid&&!(e.bh==='mimic'&&!e.awake)&&!(e.bh==='bomber'&&e.lit>0)){if(e.bh==='wisp')p.slow=1.5;if(R()<S.blk){p.inv=.4;SV2.hit(p.x,p.y-20,'#bfe8ff')}else{p.hp-=(e.boss&&nE>=20?2:1)+(rd>3?1:0);p.inv=.8;beep(140,.15,'sine',.06)}}}
        /* 怪物互相推開，避免疊成一坨 */
        for(let i=0;i<E.length;i+=1){const a=E[i],j=(i*7+Math.floor(t*60))%E.length,b=E[j];if(a===b)continue;const dx=a.x-b.x,dy=a.y-b.y,d=hyp(dx,dy),mn=(a.r+b.r)*.8;if(d>0&&d<mn){const k=(mn-d)/d*.5;if(!a.boss){a.x+=dx*k;a.y+=dy*k}if(!b.boss){b.x-=dx*k;b.y-=dy*k}}}
        if(cage)E.forEach(e=>{const dx=e.x-cage.x,dy=e.y-cage.y,d=hyp(dx,dy);if(d>cage.r){e.x=cage.x+dx/d*cage.r;e.y=cage.y+dy/d*cage.r}});
        for(const q of EB){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt;if(!p.inv&&hyp(q.x-p.x,q.y-p.y)<(q.big?13:10)){q.l=0;if(q.web){p.slow=2;PX.txt(200,CY()-40,'被蛛絲纏住！','#e8e8e8',14);continue}p.hp--;p.inv=.8;beep(140,.15,'sine',.06)}}EB=EB.filter(q=>q.l>0);EZ.forEach(z=>{z.l-=dt;if(!p.inv&&hyp(p.x-z.x,(p.y-z.y)/.65)<z.r){p.hp--;p.inv=.9;beep(160,.12,'sine',.05)}});EZ=EZ.filter(z=>z.l>0);
        E=E.filter(e=>e.hp>0&&hyp(e.x-p.x,e.y-p.y)<900);
        /* 燈台與地上道具 */
        if((lampT-=dt)<=0){lampT=7;if(LP.length<4){const an=R()*TAU;LP.push({x:p.x+Math.cos(an)*(180+R()*120),y:p.y+Math.sin(an)*(180+R()*120),hp:1,ph:R()*6})}}
        LP=LP.filter(l=>{if(hyp(l.x-p.x,l.y-p.y)>700)return false;const hit=B.some(b=>hyp(b.x-l.x,b.y-l.y)<14)||AX.some(a=>hyp(a.x-l.x,a.y-l.y)<a.r+8)||OR.some(o=>hyp(o.x-l.x,o.y-l.y)<20)||BM.some(m=>hyp(m.x-l.x,m.y-l.y)<18)||SL.some(s=>s.hit&&s.l>.18&&(l.x-p.x)*s.s>-10&&(l.x-p.x)*s.s<s.w&&Math.abs(l.y-p.y)<s.h+10)||HP2.some(h=>hyp(h.x-l.x,h.y-l.y)<h.r)||ZP.some(z=>z.l>.28&&hyp(z.x-l.x,z.y-l.y)<20)||(W.aura&&hyp(l.x-p.x,l.y-p.y)<(46+7*W.aura)*S.area);if(hit){lampDrop(l);SV2.die(l.x,l.y,'#ffcf7a',10);return false}return true});
        PK2=PK2.filter(q=>{const d=hyp(q.x-p.x,q.y-p.y);if(d<S.mag*.6&&q.k==='coin'){q.x+=(p.x-q.x)/d*300*dt;q.y+=(p.y-q.y)/d*300*dt}if(d<16){usePick(q);return false}return d<900});
        if(chest&&hyp(chest.x-p.x,chest.y-p.y)<24){chest=null;openChest();return}
        if((altT-=dt)<=0){altT=22;const an=R()*TAU;alt={x:p.x+Math.cos(an)*150,y:p.y+Math.sin(an)*150}}
        if(alt&&hyp(alt.x-p.x,alt.y-p.y)<20){alt=null;magT=1.6;PX.txt(200,CY()-60,'磁石祭壇！經驗洪流','#38bdf8',20);beep(1320,.2,'sine',.06)}
        magT=Math.max(0,magT-dt);
        /* 經驗水晶：太多就把遠的合成一顆紅水晶 */
        if(X.length>140){const far=X.filter(g=>hyp(g.x-p.x,g.y-p.y)>260);if(far.length>20){let v=0;far.forEach(g=>{v+=g.v;g.got=2});const f=far[0];X.push({x:f.x,y:f.y,v,ph:0,big:1})}X=X.filter(g=>g.got!==2)}
        for(const g of X){const d=hyp(p.x-g.x,p.y-g.y)||1;if(d<S.mag||magT>0||g.pull){g.pull=1;const v=magT>0?Math.max(320,d*3):Math.max(260,420-d);g.x+=(p.x-g.x)/d*v*dt;g.y+=(p.y-g.y)/d*v*dt}if(d<12){g.got=1;G.xp+=g.v*S.xpm}}
        X=X.filter(g=>!g.got);
        if(G.xp>=G.need){G.xp-=G.need;G.need=Math.round(G.need*1.12+1.5);G.lv++;G.ui={k:'lv',cs:offer(),t:0};beep(1000,.15)}
        if(p.hp<=0){if(G.rev>0){G.rev--;p.hp=p.mhp;p.inv=2.5;zap=.6;E.forEach(e=>{if(!e.boss&&hyp(e.x-p.x,e.y-p.y)<300)e.hp=0});E=E.filter(e=>e.hp>0);JOY.pop('復活！','#ffd166','永久強化的復活生效')}else{finish(false)}}
        else if(!fc&&t>=T)finish(true);
      },
      draw(c){const H=A.H,cy=H/2,t=A.t,ox=200-p.x+(G.ui?0:Math.sin(t*91)*sk),oy=cy-p.y+(G.ui?0:Math.cos(t*77)*sk);SV2.want(W,EV,UN,G.ui&&G.ui.cs);
        /* 地圖本體在 28yu（地面）、28yv（擺設）、28yw（機關與氣氛）；不支援時退回原本的地板 */
        const nm=SVM.on();if(nm){SVM.want(MP.k,MP.zon)}if(!nm||!SVM.ground(c,MP.k,ox,oy,H)){const fl=SV2.floorStyle(MP.k,MP.fl&&MP.fl[0],MP.fl&&MP.fl[1]),fs=SV2.FS,fx=((ox%fs)+fs)%fs-fs,fy=((oy%fs)+fs)%fs-fs;for(let i=fx;i<400;i+=fs)for(let j=fy;j<H;j+=fs)c.drawImage(fl,i,j,fs,fs)}if(nm)SVM.under(c,MP.k,t,ox,oy,H);if(G.blood){c.save();c.globalCompositeOperation='multiply';c.fillStyle='#d86a6a';c.fillRect(0,0,400,H);c.restore()}
        const TOv=near9().filter(o=>{const x=o.x+ox,y=o.y+oy;return x>-90&&x<490&&y>-80&&y<H+130});TOv.forEach(o=>{if(!o.solid){o.warn=zWarn(o);if(nm&&SVM.zone(c,MP.k,o,o.x+ox,o.y+oy,t,zOn(o)))return;SV2.terr(c,{...o,x:o.x+ox,y:o.y+oy},t,zOn(o))}});const PR=nm?TOv.filter(o=>o.solid).sort((a,b)=>a.y-b.y):[];if(nm)PR.forEach(o=>SVP.sh(c,MP.k,o,o.x+ox,o.y+oy));else TOv.forEach(o=>{if(o.solid)SV2.terr(c,{...o,x:o.x+ox,y:o.y+oy},t)});
        /* 擺設跟怪物、主角一起照前後順序畫；擋到主角時變半透明 */
        let pi=0;const props=y=>{while(pi<PR.length&&PR[pi].y+6<y){const o=PR[pi++],x=o.x+ox,yy=o.y+oy;SVP.dr(c,MP.k,o,x,yy,t,Math.abs(x-200)<46&&yy>cy+6&&yy<cy+110?.5:1)}};
        if(cage)SV2.cage(c,cage.x+ox,cage.y+oy,cage.r,t);
        c.save();c.globalAlpha=.07;c.beginPath();c.ellipse(200,cy+4,S.mag,S.mag*.62,0,0,TAU);c.fillStyle='#5ef0ff';c.fill();c.restore();
        HP2.forEach(h=>SV2.holy(c,h,h.x+ox,h.y+oy,t));EZ.forEach(z=>SV2.poison(c,z.x+ox,z.y+oy,z.r,z.l,t,z.ph));
        MN.forEach(m=>SV2.mine(c,m.x+ox,m.y+oy,t,m.arm>0));
        if(alt){const ax=alt.x+ox,ay=alt.y+oy;SP.glow(c,ax,ay,30,'#38bdf8',.7);D.rr(c,ax-12,ay-4,24,16,4,'#5a6a8a');SP.star(c,ax,ay-10,10,'#38bdf8',t*2)}
        LP.forEach(l=>SV2.lamp(c,l.x+ox,l.y+oy,t+l.ph));
        PK2.forEach(q=>SV2.pick(c,q.k,q.x+ox,q.y+oy,t));
        X.forEach(g=>SV2.gem(c,g.x+ox,g.y+oy,t,g.ph,g.big?3:g.v>=3?2:1));
        if(chest)SV2.chest(c,chest.x+ox,chest.y+oy,t);
        if(W.aura)SV2.aura(c,200,cy,(46+7*W.aura)*S.area*(EV.aura?1.35:1),t,EV.aura);
        const vis=E.filter(e=>{const x=e.x+ox,y=e.y+oy;return x>-60&&x<460&&y>-60&&y<H+60}).sort((a,b)=>a.y-b.y);
        let pd=false;const drawP=()=>{pd=true;if(!(p.inv&&Math.floor(t*20)%2)){const mv=A.ptr.down&&!G.ui;SV2.shadow(c,200,cy+16,13);if(mf>0)SP.glow(c,200,cy-6,26,'#ffe066',mf*8);FIG(c,200,cy+16,GX14.on()?46:40,'ME',{pose:mv?'walk':'idle',face:p.fc});if(p.slow>0)SV2.webOn(c,200,cy,t)}};
        for(const e of vis){if(!pd&&e.y+oy>cy+2){props(p.y+10);drawP()}props(e.y+e.r*.6);const x=e.x+ox,y=e.y+oy,fc=p.x<e.x?-1:1;
          if(e.boss||e.elite)SP.glow(c,x,y+e.r*.6,e.r*1.8,e.boss?'#ff3df0':'#ffb703',.35+.15*Math.sin(t*6));
          if(e.bh==='dash'){const q=e.st%3;if(q>1.8&&q<2.4){c.save();c.globalAlpha=.6;c.strokeStyle='#ff4d5e';c.lineWidth=3;c.setLineDash([6,5]);c.beginPath();c.moveTo(x,y);c.lineTo(x+(p.x-e.x)*.5,y+(p.y-e.y)*.5);c.stroke();c.restore();D.tx(c,'!',x,y-e.r-14,18,'#ff4d5e')}if(e.ch)SV2.dust(c,x,y,e.r,fc)}
          if(e.hid){c.save();c.globalAlpha=.22}SV2.drawMon(c,e,x,y,t,fc);if(e.hid)c.restore();if(e.boss&&e.bd!=='boss')SV2.crown(c,x,y-e.r*1.45,1.3);if(e.bh==='bomber'&&e.lit>0){c.save();c.globalAlpha=.35;c.strokeStyle='#ff4d1f';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.ellipse(x,y,62,42,0,0,TAU);c.stroke();c.restore()}
          if(e.fz>0||frzT>0&&!e.boss)SV2.ice(c,x,y,e.r);
          if((e.elite)&&e.hp<e.mhp)if(GX14.on())GX6.bar(c,x-20,y-e.r-16,40,7,Math.max(0,e.hp/e.mhp),'#ffe9a0','#e09010');else{D.rr(c,x-18,y-e.r-14,36,5,2,'#0a0a14');D.rr(c,x-17,y-e.r-13,34*Math.max(0,e.hp/e.mhp),3,1,'#ffb703')}}
        if(!pd){props(p.y+10);drawP()}props(1e9);
        OR.forEach(o=>SV2.orb(c,o.x+ox,o.y+oy,o.a,o.ev||UN.halo,200,cy,o.r));
        SL.forEach(s=>{if(s.dl<=0)SV2.slash(c,200,cy-6,s)});
        AX.forEach(a=>SV2.axe(c,a.x+ox,a.y+oy,a.rot,a.r,a.ev));
        BM.forEach(m=>SV2.boomer(c,m.x+ox,m.y+oy,m.t*22,m.ev,m.vx,m.vy));
        B.forEach(b=>{const x=b.x+ox,y=b.y+oy;if(b.k==='knife')SV2.dagger(c,x,y,Math.atan2(b.vy,b.vx),b.ev);else if(b.k==='ice')SV2.shard(c,x,y,Math.atan2(b.vy,b.vx),b.ev);else SV2.shot(c,b,x,y)});
        FB.forEach(f=>SV2.fireball(c,f.x+ox,f.y+oy,f.vx,f.vy,t,f.ev,f.k==='mini'));
        EB.forEach(q=>q.web?SV2.web(c,q.x+ox,q.y+oy,t):SV2.ebullet(c,q.x+ox,q.y+oy,t,q.big,q.col));
        ZP.forEach(z=>SV2.drawBolt(c,z,ox,oy));
        SV2.drawFX(c,ox,oy);
        if(nm)SVM.over(c,MP.k,t,ox,oy,H);else SV2.vignette(c,H);if(G.blood){c.save();c.globalAlpha=.1+.03*Math.sin(t*2);c.fillStyle='#ff1a2a';c.fillRect(0,0,400,H);c.restore();SP.glow(c,352,96,30,'#ff3d4a',.6);SV2.el(c,352,96,13,13,'#ff5a5a');SV2.el(c,347,92,4,3,'#ffb0b0')}
        if(zap>0){zap-=1/60;c.save();c.globalAlpha=Math.min(1,zap*2);c.fillStyle='#fff6e0';c.fillRect(0,0,400,H);c.restore()}
        if(frzT>0){c.save();c.globalAlpha=.12+.04*Math.sin(t*8);c.fillStyle='#9fdcff';c.fillRect(0,0,400,H);c.restore()}
        /* HUD */
        if(GX14.on())GX14.U.hud(c,{G,T,p,boss,MP,rd:fc?rd+1:0});else{
        D.rr(c,10,8,380,62,14,'#0a1222cc');D.bar(c,18,16,250,9,fc?G.t/T-rd:G.t/T,'#8ac926');D.tx(c,fc?`${Math.floor(G.t)} 秒`:`${Math.max(0,Math.ceil(T-G.t))} 秒`,382,21,15,'#fff','right');
        D.bar(c,18,32,250,7,G.xp/G.need,'#3ad0ff');D.tx(c,`Lv ${G.lv}`,278,36,12,'#7fe3ff','left');D.tx(c,`💀${G.kills}  🪙${G.gold}`,382,40,12,'#ffd9a0','right');
        for(let i=0;i<p.mhp;i++)SP.heart(c,24+i*15,57,5.5,i<p.hp?'#ff6f61':'#2c3f5c');
        if(boss){D.rr(c,80,76,240,14,7,'#0a1222');D.bar(c,83,79,234,8,boss.hp/boss.mhp,'#ff4d5e');D.tx(c,MP.boss[1],200,100,12,'#ffb4a8')}}
        SV2.slots(c,H,W,P,EV,UN,WD,PD,UNI);
        if(A.ptr.down&&!G.ui&&GX14.on())GX14.U.stick(c,A.ptr);else if(A.ptr.down&&!G.ui){c.save();c.globalAlpha=.45;c.beginPath();c.arc(A.ptr.sx,A.ptr.sy,32,0,7);c.lineWidth=3;c.strokeStyle='#ffffff66';c.stroke();const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy,d=Math.min(28,hyp(dx,dy)),an=Math.atan2(dy,dx);c.fillStyle='#ffffff55';c.beginPath();c.arc(A.ptr.sx+Math.cos(an)*d,A.ptr.sy+Math.sin(an)*d,13,0,7);c.fill();c.restore()}
        if(G.ui){G.ui.hold=A.ptr.down&&dnU!==G.ui;G.ui.pr=A.ptr.down&&dnU===G.ui&&hyp(A.ptr.x-A.ptr.sx,A.ptr.y-A.ptr.sy)<40?[A.ptr.x,A.ptr.y]:null}if(G.ui)SV2.ui(c,H,TOP(),G,{MP,ORG,PU,sv,puC,arcOpts,WD,PD,cardInfo,W,P});
      }};
    const A=arena(el,HN);
    const finish=ok=>{if(A.done)return;if(fc){const q=Math.floor(G.t),earn=(G.gold+Math.floor(q/4)+rd*15)*(G.blood?2:1)*(fc.day?2:1);sv.g+=earn;sv.best=Math.max(sv.best||0,G.kills);save();fc.sc=[q,G.kills,earn];return A.end(ui,q>=60,q>=240?3:q>=120?2:1,`撐了 ${Math.floor(q/60)} 分 ${q%60} 秒・Lv ${G.lv}・擊倒 ${G.kills}・金幣 +${earn}`,'被怪物淹沒了')}
      const earn=(G.gold+(ok?10+n*2:Math.floor(G.t/10)))*(G.blood?2:1);sv.g+=earn;sv.best=Math.max(sv.best||0,G.kills);save();
      if(ok)A.end(ui,true,lvStars(p.hp/p.mhp,.6,.3),`撐過 ${Math.round(T)} 秒・Lv ${G.lv}・擊倒 ${G.kills}・金幣 +${earn}`);else A.end(ui,false,0,`撐了 ${Math.floor(G.t)} 秒・擊倒 ${G.kills}・金幣 +${earn}`,'被怪物淹沒了')};
    SV2.reset();
    const ctrl={destroy:A.stop,gift(){if(A.done||G.ui)return'';const k=E.filter(e=>!e.boss).length;E.forEach(e=>{if(!e.boss){e.hp=0;kill(e)}});E=E.filter(e=>e.hp>0);zap=.5;beep(90,.4,'sawtooth',.06);return`閃電劈倒 ${k} 隻怪物`},
      _S:()=>({pickTy,MP,G,W,P,EV,UN,p,get E(){return E},get X(){return X},take,offer,begin,openChest,spawn,setArc:a=>{G.arc=a},S:()=>S,step:dt=>HN.update(dt),A})};
    return ctrl;
  }};

