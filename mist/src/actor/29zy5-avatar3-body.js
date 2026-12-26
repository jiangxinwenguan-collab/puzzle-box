/* ===== 動漫立體人偶（四）：身體、衣褲鞋、骨架姿勢，組起來畫成一張圖（window.AV3） ===== */
(()=>{
const A=window.AV3_,{arr,V,M,ss,hex}=A,H=window.AVD3.H,RB=H.rb,BI={};RB.forEach((b,i)=>BI[b]=i);const D=Math.PI/180,HM=29,HI=30,HEADW=.78,SIDE=4,NECKW=.9;
/* ---------- 衣服對照（編號同舊紙娃娃）：g 用哪件模型、ns 去掉袖子、s2 袖子用副色、y 只留這個高度以上（褲長）、one 連身 ---------- */
const TP=[{g:'tee'},{g:'tee'},{g:'tee',ns:1},{g:'long'},{g:'long'},{g:'long'},{g:'shirt'},{g:'shirt'},{g:'suit'},{g:'jack'},{g:'jack',s2:1},{g:'tee',s2:1},{g:'tee'},{g:'halt'},{g:'ruff'},{g:'over'},{g:'jack'},{g:'shirt'},{g:'long'},{g:'long'},{g:'kimo'},{g:'kimo'},{g:'jack'},{g:'shirt'},{g:'jack',ns:1},{g:'over'},{g:'long'},{g:'ruff',top:1},
  {g:'jack'},{g:'suit'},{g:'crop',ns:1},{g:'jack'},{g:'long',s2:1},{g:'shirt'},{g:'halt'},{g:'long'},{g:'long'},{g:'jack'},{g:'over'},{g:'jack',s2:1},{g:'ruff'},{g:'suit'},{g:'suit'}];
const ONE={halt:1,ruff:1,over:1,kimo:1};
const BT=[{g:'slac'},{g:'jean'},{g:'jean'},{g:'slac',y:-.24},{g:'slac'},{g:'slac'},{g:'penc'},{g:'flar'},{g:'halt'},{g:'legg'},{g:'slac'},{g:'slac'},{g:'slac',y:-.60},{g:'shor'},{g:'slac'},{g:'flar'},{g:'legg'},{g:'slac'},{g:'shor'},{g:'flar',pt:4},{g:'halt'},{g:'slac',y:-.12},{g:'jean'},{g:'flar'},{g:'slac',y:-.30}];
const LONGB=new Set(['slac','jean','legg']);
const SH=['snea','snea','boot','boot','','','leat','leat','boot','snea','','boot','boot','leat','snea','boot','leat','','snea','snea','leat'];
/* ---------- 姿勢 ---------- */
const nz=V.nz,cr=V.cr;
/* 由骨頭方向 d 與彎曲軸 h 決定整根骨頭的朝向（從休息姿勢 d0,h0 轉過去） */
const face2=(d0,h0,d,h)=>M.mm(M.fr(d,h),M.T(M.fr(d0,h0)));
const REST={};/* Jw：身材變形後的關節位置（軀幹和腿用）；J：原本的關節（手和頭用） */
function rest(g,SH){const key=g+(SH?SH.id:'');if(REST[key])return REST[key];const J0=H.j[g],J=Object.assign({},J0),R={J:J0,Jw:J};if(SH)for(const b of['hip','spine','chest','clL','clR','uaL','uaR','ulL','ulR','llL','llR','ftL','ftR'])J[b]=A.warp(SH,J0[b]);for(const[s,k]of[['L',1],['R',-1]]){const u=nz(V.sub(J0['la'+s],J0['ua'+s])),f=nz(V.sub(J['ha'+s],J['la'+s]));let h=cr(u,f);h=V.len(h)>.05?nz(h):nz(cr(u,[0,0,1]));const w=nz(V.sub(J['e'+s],J['ha'+s]));let kn=V.sub(J['i'+s],J['p'+s]);kn=nz(V.add(kn,w,-V.dot(kn,w)));const n0=V.mul(cr(kn,w),-k);
    R[s]={k,u,f,h,w,kn,ca:cr(w,n0),t:nz(V.sub(J['ll'+s],J['ul'+s])),q:nz(V.sub(J['ft'+s],J['ll'+s])),a1:V.len(V.sub(J['ll'+s],J['ul'+s])),a2:V.len(V.sub(J['ft'+s],J['ll'+s]))}}if(Object.keys(REST).length>80)for(const q in REST)delete REST[q];return REST[key]=R}
/* 2D 動作表 → 立體：手的角度從正下方算、往外為正；第三個數字越大手越在身體前面 */
/* 先換成連續的數字，兩個姿勢之間才能慢慢轉：[上臂角, 前臂相對上臂的角, 0, 上臂往前, 前臂往前, 手指彎, 有沒有彎肘, 是不是在身體前面, 是不是自然垂手] */
function canon(q){if(q.length===9)return q;const z=q[2]||0,d=q[1]-q[0],bent=Math.abs(d)>70,uz=q[3]!==undefined?q[3]:z>=8?.42:bent?.16:.05,fr=z>=8?.62+(z-8)*.05:z>0?.3:0;let r=d;while(r<=-200)r+=360;while(r>160)r-=360;
  return[q[0],r,0,uz,q[4]!==undefined?q[4]:fr||(bent?.30:.22),q[5]!==undefined?q[5]:Math.acos(-nz([Math.sin(q[0]*D),-Math.cos(q[0]*D),uz])[1])/D>100?-.22:q===IDLE?.14:.05,bent?1:0,z>=8?1:0,q===IDLE?1:0]}
function armDir(q,s){const d=(a,f)=>nz([s*Math.sin(a*D),-Math.cos(a*D),f]);return{u:d(q[0],q[3]),f:d(q[0]+q[1],q[4]),c:q[5]}}
const IDLE=[7,2,0,-.06,.2];
/* 手上拿東西時垂著的手改成彎起來拿 */
const HOLD=[12,38,9,.10,.95,1];
function poseOf(pose,ph,hd){if(typeof pose==='object')return pose;const P=poseOf_(pose,ph);if(hd){if(P.r===IDLE||pose==='walk')P.r=HOLD;else{P.r=P.r.slice();while(P.r.length<5)P.r.push(undefined);P.r[5]=1}P.hd=hd}return P}
function poseOf_(pose,ph){const P={l:IDLE,r:IDLE,L:[0,0,0],R:[0,0,0],dy:0,ln:0,tl:0};
  if(pose&&pose.startsWith('act:')){const T=window.AVACT||[],row=T[+pose.slice(4)|0]||T[0]||[0,0,{}],F=(ph&&row[3])||row[2]||{};for(const k in F)P[k]=F[k];if(F.r&&F.r[0]===13&&F.r[1]===3)P.r=IDLE;if(F.l&&F.l[0]===13&&F.l[1]===3)P.l=IDLE;return P}
  if(pose==='walk'){const s=ph?1:-1;P.wk=s;P.l=[8,4,0,-.42*s,.02-.35*s+.25];P.r=[8,4,0,.42*s,.02+.35*s+.25];P.dy=1.5}
  /* 展示衣服：手微微張開，看得到袖子 */
  if(pose==='show'){P.l=[30,38,0,.02,.22,.12];P.r=[30,38,0,.02,.22,.12]}if(pose==='spread'){P.l=[66,72,0,.0,.12];P.r=[66,72,0,.0,.12]}
  if(pose==='wave')P.r=[ph?118:122,ph?140:168];
  if(pose==='cheer'||pose==='cast'){P.l=[128,172];P.r=[128,172];if(pose==='cheer'){P.m=1}}
  if(pose==='atk'){P.r=[86,88,0,.75,.75,1];P.l=[28,-125,8,.1,.75,1];P.ln=5;P.L=[6,0,0];P.R=[5,0,0];P.b=4;P.ak=1}
  /* 拿弓：前手往前伸握弓，拉弓時後手拉到胸前 */
  if(pose==='bow'||pose==='bow2'){P.r=[58,64,0,.25,.25,1];if(pose==='bow2'){P.l=[34,-100,9,.15,.6,1];P.ln=-2;P.b=4}P.L=[6,0,0];P.R=[5,0,0]}
  /* 投擲蓄力（矛、飛斧）：後手舉到耳後，前手指向目標，身體往後仰 */
  if(pose==='throw'){P.l=[104,200,0,-.25,-.1,1];P.r=[70,82,0,.45,.45,.2];P.ln=-6;P.L=[7,0,0];P.R=[6,0,0];P.b=4}
  if(pose==='guard'){P.l=[22,-140,10,.6,.7,1];P.r=[22,-140,10,.6,.7,1];P.dy=4;P.L=[5,0,1];P.R=[5,0,1];P.b=4}
  if(pose==='hurt'){P.l=[48,70];P.r=[48,70];P.ln=-7;P.L=[4,0,1];P.R=[4,0,1];P.dy=4;P.e=21;P.m=15;P.b=5}
  return P}
const pose_atk=P=>P.hd!==1&&P.hd!==8?P.ak||0:0;
/* 手臂長度（上臂、前臂、手掌）和肩寬的修正：原始男生模型前臂和手掌偏長、肩膀偏寬 */
const ARM={m:[.96,.89,.87,-.016],f:[1,1,.96,0]};
function skel(g,SH,P,floor){const R=rest(g,SH),J=R.J,Jw=R.Jw,AG=SH.arm,LG=SH.leg,CF=SH.cf,FA=SH.fa,FT=SH.ft,LL=SH.ll,K=SH.k,AL=[ARM[g][0]*SH.al,ARM[g][1]*SH.al,ARM[g][2]*SH.hn,ARM[g][3]],ftH=(rest(g).J.ftL[1]+floor)*(FT-1),WB=/^(hip|spine|chest|cl.|ul.|ll.|ft.)$/,O=new Float32Array(120*4),G={};
  /* set：把骨頭 b 放好。r 整體旋轉、at 關節位置、sc 沿 ax 以外兩個方向的粗細 */
  const set=(b,r,at,sc,ax,ln_=1)=>{let m=r;if(sc&&(sc!==1||ln_!==1)){const q=ln_-sc,a=ax,S=[sc+q*a[0]*a[0],q*a[0]*a[1],q*a[0]*a[2],q*a[1]*a[0],sc+q*a[1]*a[1],q*a[1]*a[2],q*a[2]*a[0],q*a[2]*a[1],sc+q*a[2]*a[2]];m=M.mm(r,S)}const t=V.sub(at,M.mv(m,(WB.test(b)?Jw:J)[b]));G[b]={m,t,r};const i=BI[b]*12;for(let k=0;k<3;k++)O.set([m[k*3],m[k*3+1],m[k*3+2],t[k]],i+k*4)};
  const pt=(b,p)=>V.add(M.mv(G[b].m,p),G[b].t),up=[0,1,0],rz=a=>M.rot([0,0,1],-a*D),GS=SH.gs||1,dy=-(P.dy||0)*.0098*GS+(LL-1)*(Jw.ulL[1]-Jw.ftL[1])+ftH;
  /* pit 往前傾、hy 骨盆轉、hr 骨盆左右傾、tw 胸口轉、hz 骨盆前後移（連續動作用，平常都是 0） */const pit_=P.pit||0,rx=a=>a?M.rot([1,0,0],a*D):M.I,ry=a=>M.rot(up,a*D),tw_=P.tw||0,ln=P.ln||0;const TW=SH.tw||1,TS=SH.ts||1;set('hip',M.mm(rx(pit_*.4),M.mm(rz(ln*.25+(P.hr||0)),ry((P.wk||0)*5+(P.hy||0)))),V.add(Jw.hip,[-ln*.002+(P.sx||0)*GS,dy+floor,(P.hz||0)*GS]),TW,up,TS);set('spine',M.mm(rx(pit_*.75),M.mm(rz(ln*.65),ry(((P.hy||0)+tw_)*.5))),pt('hip',Jw.spine),TW,up,TS);const cR=M.mm(rx(pit_),M.mm(rz(ln),ry(-(P.wk||0)*6+tw_)));const KF=P.K;if(KF){/* 動作庫的一格：骨盆、胸口、頭各有自己的角度，長度照腿長放大 */const E=(p,r,y)=>M.mm(M.rot([1,0,0],p),M.mm(M.rot([0,0,1],r),M.rot(up,y))),mid=(i,j,w)=>[0,1,2].map(k=>KF[i+k]+(KF[j+k]-KF[i+k])*w),LN=(J.ulL[1]-J.ftL[1])*LL,/* 可愛版每個人腿長不同：骨盆高度 0 一律等於兩腿剛好打直，不然有的人膝蓋繃死、有的人像蹲著 */sit=SH.ch?(R.L.a1+R.L.a2)*LL*.998-(Jw.hip[1]+TS*(Jw.ulL[1]-Jw.hip[1])+(LL-1)*(Jw.ulL[1]-Jw.ftL[1])-J.ftL[1]):0;set('hip',E(KF[3],KF[4],KF[5]),V.add(Jw.hip,[KF[0]*LN,KF[1]*LN+sit+(LL-1)*(Jw.ulL[1]-Jw.ftL[1])+ftH+floor,KF[2]*LN]),TW,up,TS);set('spine',E(...mid(3,6,.5)),pt('hip',Jw.spine),TW,up,TS);const q=E(KF[6],KF[7],KF[8]);for(let i=0;i<9;i++)cR[i]=q[i]}const br=P.br||0;set('chest',cR,V.add(pt('spine',Jw.chest),[0,br*.0035,br*.0012]),TW,up,TS);
  /* 手舉多高（0 垂下～1 舉過頭），肩膀、上身、衣服下襬都跟著動 */
  /* 身材變寬變厚時，手讓開身體 */
  const GP=P.grip||{},aD=(q,k)=>{if(P.ar){const w=P.ar[k>0?'L':'R'];return{u:nz([k*w.u[0],w.u[1],w.u[2]]),f:nz([k*w.f[0],w.f[1],w.f[2]]),c:w.c||0,id:0}}q=A.grip.arm(q,GP[k>0?'L':'R'],canon);const o=SH.out*(1-ss(35,80,Math.abs(q[0])));if(o){q=q.slice();q[0]+=o;q[1]-=o*.6*q[6]}const r=armDir(q,k);if(SH.fwd&&q[7])r.f=nz(V.add(r.f,[0,0,1],SH.fwd*3.2*q[7]));r.id=q[8];return r};
  const RS={};for(const s of['L','R']){const q=aD(s==='L'?P.r:P.l,1);RS[s]=ss(50,160,Math.acos(Math.max(-1,Math.min(1,-q.u[1])))/D)}
  G.lift=(RS.L+RS.R)*.5;
  const tl=P.tl||0;set('neck',M.mm(M.mm(rx(pit_*.6),ry(tw_*.45)),rz(ln*.8+tl*.45)),pt('chest',J.neck),SH.nk*NECKW,up,1+SH.nl/(J.head[1]-J.neck[1]));set('head',M.mm(M.mm(rx(pit_*.25+(P.hp||0)),ry(tw_*.12)),rz(ln*.6+tl)),pt('neck',J.head));if(KF){const E=(p,r,y)=>M.mm(M.rot([1,0,0],p),M.mm(M.rot([0,0,1],r),M.rot(up,y))),h=w=>E(...[0,1,2].map(k=>KF[6+k]+(KF[9+k]-KF[6+k])*w));set('neck',h(.5),pt('chest',J.neck),SH.nk*NECKW,up,1+SH.nl/(J.head[1]-J.neck[1]));set('head',h(1),pt('neck',J.head));
    /* 大頭版翻滾時頭會插進地面：先算頭多低，再把整個人抬高到剛好碰地 */if(SH.cb&&!P.lf){const c=pt('head',V.add(J.head,[0,.135*SH.hd,.0])),nd=.150*SH.hd-c[1];if(nd>.005){const K2=KF.slice();const LN_=(J.ulL[1]-J.ftL[1])*LL;K2[1]+=nd/LN_;for(const o of[13,21])K2[o]+=nd/LN_*ss(.10,.35,K2[o]);return skel(g,SH,Object.assign({},P,{K:K2,lf:1}),floor)}}}
  for(const s of['L','R']){const Q=R[s],k=Q.k,q=aD(k>0?P.r:P.l,k);let u=M.mv(cR,q.u),f=M.mv(cR,q.f);const raise=Math.acos(Math.max(-1,Math.min(1,-q.u[1])))/D;
    set('cl'+s,M.mm(cR,M.rot([0,0,1],k*(-5+RS[s]*30+br*1.1)*D)),V.add(pt('chest',Jw['cl'+s]),M.mv(cR,[k*(.010*RS[s]+AL[3]),(g==='m'?.078:.066)*RS[s],0])),TW,up,TS);
    /* 36、37：胸側專用。跟著肩關節一起往上，但幾乎不轉（鎖骨轉 30 度會把肩膀下面的胸側往外甩，舉手時胸口就變寬）；手垂下時跟鎖骨完全一樣 */
    {const m=M.mm(M.mm(cR,M.rot([0,0,1],k*(-5+RS[s]*SIDE+br*1.1)*D)),[TW,0,0,0,TS,0,0,0,TW]),t=V.sub(pt('cl'+s,Jw['ua'+s]),M.mv(m,Jw['ua'+s])),i=(k>0?36:37)*12;for(let c=0;c<3;c++)O.set([m[c*3],m[c*3+1],m[c*3+2],t[c]],i+c*4)}
    /* 雙手握劍：另一隻手伸到劍柄尾端，手肘自己算；手短搆不到時盡量伸過去 */
    let two=0;if(s==='R'&&P.two&&G.hd){const S0=pt('clR',Jw.uaR),T=V.add(M.mv(G.hd.m,[0,-.072,0]),G.hd.t),ax=nz(M.mv(G.hd.m,[0,1,0])),a1=V.len(V.sub(J.laR,J.uaR))*AL[0],a2=V.len(V.sub(J.haR,J.laR))*AL[1],ap=nz(V.sub(T,S0)),sd=nz(V.add(ap,ax,-V.dot(ap,ax))),W=V.add(T,sd,-(SH.ch?.040:.078)*AL[2]);let d=V.sub(W,S0),l=V.len(d);const l0=Math.min(l,(a1+a2)*.995);d=V.mul(d,1/l);const x=(a1*a1-a2*a2+l0*l0)/(2*l0),y=Math.sqrt(Math.max(0,a1*a1-x*x)),po=M.mv(cR,[-.55,-.8,-.15]),n=nz(V.add(po,d,-V.dot(po,d))),u2=nz(V.add(V.mul(d,x),n,y)),f2=nz(V.sub(V.mul(d,l0),V.mul(u2,a1)));two=P.two;u=nz(V.mix(u,u2,two));f=nz(V.mix(f,f2,two));q.c=q.c+(1-q.c)*two;q.two=[ax,sd]}
    /* 手肘彎曲軸：上臂轉向前臂；幾乎打直時用身體前方當參考，手肘就不會反折 */
    let h=cr(u,f);const h0=cr(u,M.mv(cR,[-k*.15*(1-ss(138,162,raise)),0,1]));h=nz(V.add(h,nz(h0),Math.max(.02,.35-V.len(h))));
    const cl=G['cl'+s].r,R0=M.mm(M.aim(M.mv(cl,Q.u),u),cl),Ru=face2(Q.u,Q.h,u,h),tw=(Ra,Rb,ax)=>{const v=cr(ax,Math.abs(ax[1])>.9?[1,0,0]:[0,1,0]),w=M.mv(Rb,M.mv(M.T(Ra),v));const a=V.add(v,ax,-V.dot(v,ax)),b=V.add(w,ax,-V.dot(w,ax));return Math.atan2(V.dot(cr(a,b),ax),V.dot(a,b))};
    set('ua'+s,M.mm(M.rot(u,tw(R0,Ru,u)*.35),R0),pt('cl'+s,Jw['ua'+s]),AG,Q.u,AL[0]);set('ub'+s,Ru,pt('ua'+s,J['ub'+s]),AG,Q.u,AL[0]);
    const Rf=face2(Q.f,nz(V.add(Q.h,Q.f,-V.dot(Q.h,Q.f))),f,h);set('la'+s,Rf,pt('ub'+s,J['la'+s]),FA,Q.f,AL[1]);
    /* 手掌：食指側朝手肘彎的方向（自然的虎口方向），垂手時掌心朝大腿 */
    let kn=cr(h,f);kn=M.mv(M.rot(f,k*16*q.id*D),kn);if(P.kn)kn=M.mv(cR,[P.kn[0]*k,P.kn[1],P.kn[2]]);if(k<0&&P.sn)/* 盾：手背（盾面）朝 sn */kn=cr(M.mv(cR,P.sn),f);kn=nz(V.add(kn,f,-V.dot(kn,f)));let fw=f;if(k<0&&P.wb&&P.sn){/* 手腕往手背翹 wb 成：推出去時掌心朝前 */fw=nz(V.add(f,M.mv(cR,P.sn),P.wb));kn=nz(V.add(kn,fw,-V.dot(kn,fw)))}if(two){fw=nz(V.mix(f,q.two[1],two*.8));kn=nz(V.mix(kn,q.two[0],two));kn=nz(V.add(kn,fw,-V.dot(kn,fw)))}/* 手上有東西：手腕轉到握得住的角度 */const gp=GP[s],W=gp&&A.grip.wrist(gp,f,kn,cR,k,gp.hd?P.sd?M.mv(cR,nz([k*P.sd[0],P.sd[1],P.sd[2]])):M.mv(M.mm(rz(ln*.8+pose_atk(P)*38),M.rot([1,0,0],(pose_atk(P)*20+8)*D)),up):null);const Rh=face2(Q.w,Q.kn,W?W[0]:fw,W?W[1]:kn);const t=tw(Rf,Rh,f);
    set('lb'+s,M.mm(M.rot(f,t*.5),Rf),pt('la'+s,J['lb'+s]),1+(FA-1)*.75,Q.f,AL[1]);set('ha'+s,Rh,pt('lb'+s,J['ha'+s]),AL[2],Q.w,AL[2]);
    if(gp&&!gp.fix){const h=G['ha'+s],[m,t]=A.grip.place(gp,s,R,p=>V.add(M.mv(h.m,p),h.t),W,cR),i=(gp.hd?HI:A.grip.GB[s])*12;for(let k=0;k<3;k++)O.set([m[k*3],m[k*3+1],m[k*3+2],t[k]],i+k*4);if(gp.hd){if(SH.cb){/* 大頭版手短腳短，劍也縮短一點 */const z=.80;for(let k=0;k<3;k++)for(let c=0;c<3;c++)O[i+k*4+c]*=z;G.hd={m:m.map(v=>v*z),t}}else G.hd={m,t}}}const c=gp?0:q.c,cA=M.mv(Rh,Q.ca);set('f1'+s,M.mm(M.rot(cA,c*78*D),Rh),pt('ha'+s,J['f1'+s]),AL[2],Q.w,AL[2]);set('f2'+s,M.mm(M.rot(cA,c*178*D),Rh),pt('f1'+s,J['f2'+s]),AL[2],Q.w,AL[2]);set('th'+s,M.mm(M.rot(cA,Math.max(0,c)*42*D),Rh),pt('ha'+s,J['th'+s]),AL[2],Q.w,AL[2]);
    /* 腿：腳踝要到哪裡，膝蓋自己算 */
    const g_=(k>0?P.R:P.L)||[0,0,0],Hp=pt('hip',Jw['ul'+s]);let An=[J['ft'+s][0]*.66*(SH.fx||1)+(Jw['ul'+s][0]-J['ul'+s][0])*.6+k*Math.max(0,LG-1)*.05+k*g_[0]*.0098,J['ft'+s][1]+floor+ftH-g_[1]*.0098,J['ft'+s][2]],kp=Math.max(0,g_[2]),kn_=Math.max(0,-g_[2]);let kd=[k*(.75*kp-.45*kn_+.06*(1-kp-kn_)),0,1-.3*kp-.1*kn_],pit=0;
    const gt=P['g'+s];let fr_=null;if(KF){const o=s==='L'?12:20,LN=(J.ulL[1]-J.ftL[1])*LL;An=[J['ft'+s][0]*.70*(SH.fx||1)+(Jw['ul'+s][0]-J['ul'+s][0])*.6+KF[o]*LN,J['ft'+s][1]+floor+ftH+KF[o+1]*LN,J['ft'+s][2]+KF[o+2]*LN];kd=[KF[o+5],KF[o+6],KF[o+7]];fr_=M.mm(M.rot(up,KF[o+4]),M.rot([1,0,0],KF[o+3]))}else if(gt){const st=P.st||1;An[2]+=gt[0]*st*GS;An[1]+=gt[1]*st*GS;pit=gt[2]*st;if(gt[3])An[0]+=k*gt[3]*GS}else if(P.wk){const w=P.wk*k;const st=P.st||1;An[2]+=(w>0?.24:-.26)*st;An[1]+=w>0?.015:.075*st;pit=(w>0?-14:34)*st}
    let d=V.sub(An,Hp),l=V.len(d);const a1=Q.a1*LL,a2=Q.a2*LL,mxl=(a1+a2)*.9995;if(l>mxl){d=V.mul(d,mxl/l);l=mxl}const e=nz(d),x=(a1*a1-a2*a2+l*l)/(2*l),y=Math.sqrt(Math.max(0,a1*a1-x*x)),n=nz(V.add(kd,e,-V.dot(kd,e))),Kn=V.add(V.add(Hp,e,x),n,y),t1=nz(V.sub(Kn,Hp)),t2=nz(V.sub(V.add(Hp,d),Kn));
    const ax=nz(cr(n,e)),a0=nz(cr([k*.06,0,1],Q.t));set('ul'+s,face2(Q.t,a0,t1,nz(V.add(ax,t1,-V.dot(ax,t1)))),Hp,LG,Q.t,LL);set('ll'+s,face2(Q.q,nz(V.add(a0,Q.q,-V.dot(a0,Q.q))),t2,nz(V.add(ax,t2,-V.dot(ax,t2)))),pt('ul'+s,Jw['ll'+s]),CF,Q.q,LL);
    pit+=Math.min(48,Math.max(0,-g_[1])*1.4)*ss(4,10,-g_[1]);const yaw=Math.atan2(kd[0],kd[2])*.75;set('ft'+s,fr_||M.mm(M.rot(up,yaw),M.rot([1,0,0],pit*D)),pt('ll'+s,Jw['ft'+s]),FT,up,FT)}
  /* 華服用：33＝裙子（跟著骨盆，長度跟腿長走）、31/32＝前臂的大袖、34/35＝上臂的大袖（袖兜順著重力往下垂） */
  {const m=M.mm(G.hip.m,[1,0,0,0,LL,0,0,0,1]),t=V.sub(pt('hip',Jw.hip),M.mv(m,Jw.hip)),w=(i,m,t)=>{for(let k=0;k<3;k++)O.set([m[k*3],m[k*3+1],m[k*3+2],t[k]],i*12+k*4)};w(33,m,t);
   for(const[s,i,i2]of[['L',31,34],['R',32,35]]){const Q=R[s],up_=Math.max(0,M.mv(G['la'+s].r,Q.f)[1]),dn=ss(-.75,-.97,M.mv(G['la'+s].r,Q.f)[1]),g_=nz([Q.k*(.40*up_+.05),-1,-.10-.22*dn]);
    for(const[b,ax,ix]of[['la',Q.f,i],['ub',Q.u,i2]]){const h0=nz(V.add([0,-1,0],ax,ax[1])),L=G[b+s],d=V.sub(g_,M.mv(L.m,h0)),m=L.m.map((v,j)=>v+d[j/3|0]*h0[j%3]),c=J['la'+s];w(ix,m,V.sub(V.add(M.mv(L.m,c),L.t),M.mv(m,c)))}}}
  /* 可愛版的裙襬骨頭 38、39：跟骨盆一樣大小，繞著髖關節照大腿轉 */
  if(SH.ch)for(const[s,i]of[['L',38],['R',39]]){const Q=R[s],a=M.mv(G.hip.r,Q.t),b=M.mv(G['ul'+s].r,Q.t),x=cr(a,b),l=V.len(x),m=l>1e-5?M.mm(M.rot(V.mul(x,1/l),Math.atan2(l,V.dot(a,b))*.92),G.hip.m):G.hip.m,t=V.sub(pt('hip',Jw['ul'+s]),M.mv(m,Jw['ul'+s]));for(let k=0;k<3;k++)O.set([m[k*3],m[k*3+1],m[k*3+2],t[k]],i*12+k*4)}
  /* 頭的模型座標 → 身體座標 */
  {const S=g==='m'?1.02:1.0,hj=J.head,q=G.head,b=[0,hj[1]-(g==='m'?.022:.026)-1.375*S,hj[2]+.022*S],t=V.add(M.mv(q.m,b),q.t),i=HM*12;for(let k=0;k<3;k++)O.set([q.m[k*3]*S,q.m[k*3+1]*S,q.m[k*3+2]*S,t[k]],i+k*4)}
  /* rol 往前翻滾幾度（繞著身體中間轉） */
  if(P.rol){const m=M.rot([1,0,0],P.rol*D),c=[0,.56,.10];for(let b=0;b<40;b++){const i=b*12,q=[],t=[O[i+3]-c[0],O[i+7]-c[1],O[i+11]-c[2]];for(let k=0;k<3;k++)for(let j=0;j<3;j++)q.push(m[k*3]*O[i+j]+m[k*3+1]*O[i+4+j]+m[k*3+2]*O[i+8+j]);const u=M.mv(m,t);for(let k=0;k<3;k++){O[i+k*4]=q[k*3];O[i+k*4+1]=q[k*3+1];O[i+k*4+2]=q[k*3+2];O[i+k*4+3]=u[k]+c[k]+(k===1?-(P.rdy||0):0)}}}
  /* 高矮：整個人放大縮小，頭只跟一點點，才會有頭身比的差別 */
  if(K!==1||SH.hd!==1){const hr=Math.pow(K,.35)*SH.hd,a=pt('head',J.head);for(let b=0;b<40;b++){const h=b===HM||b===BI.head,r=h?hr:K;for(let k=0;k<3;k++){const i=b*12+k*4;for(let c=0;c<3;c++)O[i+c]*=r;O[i+3]=h?K*a[k]+hr*(O[i+3]-a[k]):O[i+3]*K}}}
  /* 頭的寬度收窄（原本的模型正面看起來扁）：只壓左右，臉、頭髮、帽子、耳環、捏臉圓點都跟著走 */
  for(const b of[HM,BI.head])for(let k=0;k<3;k++)O[b*12+k*4]*=HEADW*(SH.hw||1);
  /* 可愛版：頭往後、往下收一點，貼著領口，脖子幾乎看不到 */
  if(SH.cb===1)for(const b of[HM,BI.head]){const i=b*12,z=nz([O[i+2],O[i+6],O[i+10]]),y=nz([O[i+1],O[i+5],O[i+9]]);for(let k=0;k<3;k++)O[i+k*4+3]-=z[k]*.024+y[k]*.014}
  return{B:O,K,pt:(b,p)=>V.mul(pt(b,(WB.test(b)&&Jw[b]&&p===J[b]?Jw[b]:p)),K),G,lift:G.lift,head:p=>[0,1,2].map(k=>{const i=HM*12+k*4;return O[i]*p[0]+O[i+1]*p[1]+O[i+2]*p[2]+O[i+3]})}}
/* ---------- 模型快取 ---------- */
const GC=new Map();A.reset.push(()=>{GC.clear();FC.clear();HC.clear()});
const lim=(m,n)=>{while(m.size>n){const k=m.keys().next().value;const v=m.get(k);m.delete(k);(Array.isArray(v)?v:[v]).forEach(q=>A.free(q&&q.g||q))}};
const hit=(m,k)=>{const v=m.get(k);if(v!==undefined){m.delete(k);m.set(k,v)}return v};
/* 腋下：靠身體這側的點少跟著上臂跑，舉手時才不會拉出一片三角布 */
function armpit(p,bi,bw,g){const J=H.j[g],bI=bi.slice(),bW=bw.slice(),ar=new Set(['ua','ub','la','lb','ha'].flatMap(b=>[BI[b+'L'],BI[b+'R']]));for(let i=0;i<bi.length;i+=3){if(p[i+1]>J.uaL[1]-.015||p[i+1]<J.uaL[1]-.24||Math.abs(p[i])>J.uaL[0]*1.25)continue;let w=0,c=-1,mn=-1;const cl=BI[p[i]>0?'clL':'clR'];for(let k=0;k<3;k++){if(ar.has(bi[i+k]))w+=bw[i+k]/255;else if(bi[i+k]===cl)c=k;if(mn<0||bw[i+k]<bw[i+mn])mn=k}
    /* 腋下往上提：離腋下越近，越跟著鎖骨抬 */
    const nr=Math.max(0,1-Math.hypot((Math.abs(p[i])-J.uaL[0]*.86)/(J.uaL[0]*.34),(p[i+1]-(J.uaL[1]-.105))/.12)),up=nr*nr*(3-2*nr)*.85*(1-ss(.035,.075,Math.abs(p[i+2]-J.uaL[2]-.01)));if(w<.02&&up<.02)continue;if(c<0)c=mn;const t=w*ss(.25,.95,w);let sum=0;for(let k=0;k<3;k++){if(k===c)continue;bW[i+k]=ar.has(bi[i+k])?(w>0?bw[i+k]*t/w:0):bw[i+k]*(1-up);sum+=bW[i+k]}bI[i+c]=cl;bW[i+c]=Math.max(0,255-sum)}return[bI,bW]}
/* 一件衣服：drop 不要的區塊、y 以下剪掉 */
function garment(n,g,o){const k=n+g+(o.ns||'')+'|'+(o.y||'')+(o.top||'')+(o.bot||'')+(o.nk||'')+(o.fk||'');let m=hit(GC,k);if(m)return m;const p=arr(`${n}_p${g}`),r=arr(n+'_r'),q=arr(n+'_f'),bi0=arr(n+'_i'),bw0=arr(n+'_w'),out=[];for(let i=0;i<q.length;i+=4){const a=q[i];if(o.ns&&(r[a]===5||[q[i],q[i+1],q[i+2],q[i+3]].some(v=>/^(ua|ub)/.test(RB[bi0[v*3]])&&bw0[v*3]>90&&p[v*3+1]<H.j[g].uaL[1]-.045)))continue;if(o.top&&r[a]>0)continue;if(o.nk&&r[a]===2)continue;const y=(p[q[i]*3+1]+p[q[i+1]*3+1]+p[q[i+2]*3+1]+p[q[i+3]*3+1])/4;if(o.y!==undefined&&y<o.y-.05)continue;if(o.bot&&y>.095)continue;out.push(q[i],q[i+1],q[i+2],q[i+3])}
  const f=A.quads(out),N=A.soften(A.normals(p,f),f,2);let[bi,bw]=n[0]==='t'?armpit(p,arr(n+'_i'),arr(n+'_w'),g):[arr(n+'_i'),arr(n+'_w')];
  /* 無袖：袖口不要跟著上臂跑，舉手才不會翹起來 */
  if(o.ns){bi=bi.slice();for(let i=0;i<bi.length;i++)if(/^(ua|ub|la)/.test(RB[bi[i]]))bi[i]=BI['cl'+RB[bi[i]].slice(-1)]}
  let P2=p;
  /* 寬鬆度：沿法線往外撐 */
  if(o.fat){P2=p.slice();const N1=A.soften(A.normals(p,f),f,8);let tp=-9;if(o.fk&&o.fk[0]==='B')for(const i of f)tp=Math.max(tp,p[i*3+1]);for(let i=0;i<r.length;i++){let d=o.fat(p[i*3+1],r[i]);if(tp>-9)d*=1-ss(tp-.125,tp-.045,p[i*3+1]);/* 褲襠中間不撐，左右腿才不會黏住 */if(o.leg)d*=ss(-.2,.35,N1[i*3]*Math.sign(p[i*3])+(p[i*3+1]>0?.6:0));for(let c=0;c<3;c++)P2[i*3+c]+=N1[i*3+c]*d}}
  m=A.mesh({p:P2,n:N,r,bi,bw,f},{});let y0=9;for(const i of f)y0=Math.min(y0,p[i*3+1]);m.y0=y0;m.id=k;GC.set(k,m);lim(GC,60);return m}
function skinMesh(g,list,gr){const k='sk'+g+A.grip.keyOf(gr)+list.map(x=>x[0]+(x[1].ns||'')+(x[1].y||'')+(x[1].top||'')+(x[1].bot||'')+(x[1].keep?x[1].fk:'')).join();let m=hit(GC,k);if(m)return m;let p=arr('sk_p'+g),bi=arr('sk_i');const q=arr('sk_f'),n=p.length/3,del=new Uint8Array(n),armB=new Set(['ua','ub','la','lb'].flatMap(b=>[BI[b+'L'],BI[b+'R']]));
  for(const[nm,o]of list){const d=arr(nm+'_d');for(let i=0;i<n;i++)if(d[i>>3]>>(7-(i&7))&1){if(o.ns&&(armB.has(bi[i*3])||Math.abs(p[i*3])>H.j[g].uaL[0]*.70&&p[i*3+1]>H.j[g].uaL[1]-.13))continue;if(o.keep&&o.keep(p[i*3],p[i*3+1],p[i*3+2]))continue;if(o.y!==undefined&&p[i*3+1]<o.y+.01)continue;if(o.top&&p[i*3+1]<.16)continue;if(o.bot&&p[i*3+1]>.10)continue;del[i]=1}}
  /* 長袖：前臂的皮膚藏起來，手腕轉動時才不會穿出袖子 */
  {const o=list[0][1],r=arr(list[0][0]+'_r'),gp=arr(`${list[0][0]}_p${g}`),J=H.j[g];let far=0;if(!o.ns&&!o.arm)for(let i=0;i<r.length;i++)far=Math.max(far,Math.abs(gp[i*3]));if(far>J.lbL[0]+.02)for(const s of['L','R']){const u=nz(V.sub(J['ha'+s],J['la'+s])),ids=new Set([BI['la'+s],BI['lb'+s]]);for(let i=0;i<n;i++)if(ids.has(bi[i*3])){const d=V.dot(V.sub([p[i*3],p[i*3+1],p[i*3+2]],J['ha'+s]),u);if(d<-.012)del[i]=1}}}
  const F=[];for(let i=0;i<q.length;i+=4)if(!(del[q[i]]&&del[q[i+1]]&&del[q[i+2]]&&del[q[i+3]]))F.push(q[i],q[i+1],q[i+2],q[i+3]);
  const full=A.quads(q);let N=skinMesh['n'+g]||(skinMesh['n'+g]=A.soften(A.normals(p,full),full,6));if(gr){p=p.slice();bi=bi.slice();for(const s of['L','R'])if(gr[s])A.grip.skin(g,s,gr[s],rest(g),p,bi);const N2=A.soften(A.normals(p,full),full,2);N=N.slice();const hb=new Set([BI.haL,BI.haR]);for(let i=0;i<n;i++)if(hb.has(bi[i*3])||hb.has(bi[i*3+1]))for(let c=0;c<3;c++)N[i*3+c]=N2[i*3+c]}const[b2,w2]=armpit(p,bi,arr('sk_w'),g);m=A.mesh({p,n:N,bi:b2,bw:w2,f:A.quads(F)},{});let y0=9;for(let i=1;i<p.length;i+=3)y0=Math.min(y0,p[i]);m.y0=y0;GC.set(k,m);lim(GC,60);return m}
/* 脖子：從下巴底下接到領口的一根柱子，上端跟頭、下端跟胸 */
function tube(g,nk,sk){const J=H.j[g],S=g==='m'?1.02:1,ty=y=>(y-1.375)*S+J.head[1]-(g==='m'?.022:.026),tz=z=>(z+.022)*S+J.head[2],a=[0,ty(nk.ym)+.012,(tz(nk.z0)+tz(nk.z1))/2],b=V.add(J.neck,[0,-.055,-.005]),r0=[nk.w*1.012*S,(nk.z1-nk.z0)/2*1.012*S],r1=g==='m'?[.066,.062]:[.056,.054],N=28,K=10,p=[],f=[],bi=[],bw=[];
  for(let j=0;j<K;j++){const t=j/(K-1),c=V.mix(a,b,t),k=t**2.2,rx=r0[0]+(r1[0]-r0[0])*k,rz=r0[1]+(r1[1]-r0[1])*k,w=t<.7?(q=>[q,255-q,0])(Math.round(255*(1-ss(.04,.66,t)))):[0,Math.round(255*(1-t)/.3),255-Math.round(255*(1-t)/.3)];for(let i=0;i<N;i++){const q=2*Math.PI*i/N;p.push(c[0]+rx*Math.sin(q),c[1],c[2]+rz*Math.cos(q));bi.push(4,3,2);bw.push(...w);if(j<K-1){const x=j*N+i,y=j*N+(i+1)%N;f.push(x,x+N,y,y,x+N,y+N)}}}
  const P=new Float32Array(p),F=new Uint16Array(f);return A.mesh({p:P,n:A.normals(P,F),bi:new Uint8Array(bi),bw:new Uint8Array(bw),f:F},{})}
const FC=new Map(),HC=new Map();
const pick=(a,k)=>k.map(x=>a[x]).join();
/* 貼圖跟拉桿無關，分開存：拖拉桿時只重算形狀，才會順 */
const TXC=new Map();A.reset.push(()=>TXC.clear());
function faceOf(a,X,T){const k0=pick(a,['gd','fs','ey','ns','mo','lp','mk','bl','fh','ea'])+[a.br,X.e,X.b,X.m,T.sk,T.bcol,T.fcol,T.eyec],k=k0+'|'+pick(a,A.face.FK);let v=hit(FC,k);if(v)return v;const L=A.face.build(a,X,T);let n=0;/* 貼圖快取滿了要在組這張臉之前清：組到一半才清，會把剛掛上去的臉皮貼圖刪掉，臉就變成一片黑 */if(TXC.size>40){for(const x of TXC.values())A.gl.deleteTexture(x);TXC.clear();FC.forEach(l=>l.forEach(A.free));FC.clear()}v=L.map(q=>{const o=Object.assign({},q.o,{bone:HM,face:1}),tx=o.tx;delete o.tx;const g=A.mesh(q.m,o);if(typeof tx==='function'){const tk=k0+'#'+n++;let t=TXC.get(tk);if(!t){t=A.texOf(tx());TXC.set(tk,t)}g.tex=t;g.keep=1}else if(tx)g.tex=A.texOf(tx);return g});v.push(tube(a.gd?'f':'m',L.neck));v.sh=L.F.sh;v.eye=L.eye;v.ear=L.ear;FC.set(k,v);lim(FC,24);return v}
function hairOf(a,T){const k=pick(a,['hf','hb','hs'])+T.hc+(a.hs?T.h2:'')+T.hsp+(T.cov||'');let v=hit(HC,k);if(v)return v;v=(A.hair.build(a,T)||[]).map(q=>A.mesh(q.m,Object.assign({sway:'h'},q.o,{bone:HM})));HC.set(k,v);lim(HC,30);return v}
const mirror=B=>{const M2=new A.acc.Bag();for(const[g0,c]of B.o){const p=g0.p.map((v,i)=>i%3?v:-v);M2.add({p,f:g0.f,hard:g0.hard},c)}return M2};
/* 小腿外面套一層：靴筒、襪子（腳踝到 y1 的皮膚往外撐） */
function legShell(g,y1,off,over,sock){const k='leg'+g+y1.toFixed(3)+off+over+(sock?1:0);let m=hit(GC,k);if(m)return m;const p=arr('sk_p'+g),q=arr('sk_f'),an=H.j[g].ftL[1],F=[];for(let i=0;i<q.length;i+=4){let ok=1;for(let j=0;j<4;j++){const y=p[q[i+j]*3+1];if(y>y1||y<an+(sock?.010:-.040))ok=0}if(ok)F.push(q[i],q[i+1],q[i+2],q[i+3])}
  const f=A.quads(F),N=skinMesh['n'+g]||(skinMesh['n'+g]=A.soften(A.normals(p,A.quads(q)),A.quads(q),6)),P=p.slice();EC=new Map();
  /* 上緣的點全部拉到同一個高度，筒口才會平整；下緣收進鞋子裡 */
  for(let i=0;i<F.length;i+=4)for(let j=0;j<4;j++){const a=F[i+j],b=F[i+(j+1)%4];if(a===b)continue;const k=Math.min(a,b)*65536+Math.max(a,b);EC.set(k,(EC.get(k)||0)+1)}
  const top=new Set();for(const[k,n]of EC)if(n===1)for(const v of[Math.floor(k/65536),k%65536])if(p[v*3+1]>y1-.07)top.add(v);
  for(const v of new Set(f)){const y=p[v*3+1],t=top.has(v)?1:0,lo=Math.min(off,.003),o=(lo+(off-lo)*ss(an-.012,an+.05,y))*(1+.25*t);for(let c=0;c<3;c++)P[v*3+c]+=N[v*3+c]*o;if(t)P[v*3+1]=y1}
  m=A.mesh({p:P,n:N,bi:arr('sk_i'),bw:arr('sk_w'),f},{});GC.set(k,m);return m}
/* 衣服表面有多深（項鍊、肩帶才能貼在衣服上） */
function surf(g,ms,id){const k=g+id;let S=surf[k];if(S)return S;const T=new Map(),W=.022,q=(x,y,s)=>Math.round(x/W)+'|'+Math.round(y/W)+'|'+s;let back=0,hb=0;const J=H.j[g],yc=J.chest[1]+(J.neck[1]-J.chest[1])*.45;
  for(const m of ms){const p=m.at.p,F=m.at.f,n=m.at.n;const seen=new Uint8Array(p.length/3);for(const v of F)seen[v]=1;for(let i=0;i<seen.length;i++)if(seen[i]){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(y<-.1||Math.abs(x)>.3)continue;if(Math.abs(x)<.1&&Math.abs(y-yc)<.10)back=Math.min(back,z);if(Math.abs(x)<.04&&Math.abs(y-J.hip[1]-.03)<.03)hb=Math.min(hb,z);const s=n[i*3+2]>=-.15?1:-1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const h=q(x+a*W,y+b*W,s),o=T.get(h);if(o===undefined||z*s>o*s)T.set(h,z)}}}
  S=(x,y,s)=>{const v=T.get(q(x,y,s));return v===undefined?null:v};S.back=back;S.hip=hb;S.r=g==='m'?.068:.057;const L=surf.L||(surf.L=[]);L.push(k);if(L.length>24)delete surf[L.shift()];return surf[k]=S}
const AC=new Map();A.reset.push(()=>AC.clear());
function accOf(a,T,g,F,sk,top){const C=T.CLO,R=[],put=(k,fn)=>{let v=hit(AC,k);if(!v){v=fn().map(q=>A.mesh(q.m,q.o));AC.set(k,v);lim(AC,60)}R.push(...v)},c=(v,d)=>v===undefined||v===d?null:C[v],A_=A.acc,J=H.j[g],S=()=>surf(g,[sk,top],top.id);
  if(a.ht)put('t'+a.ht+c(a.htc,15),()=>A_.hat(a.ht,c(a.htc,15)));
  if(a.gl)put('g'+a.gl+c(a.glc,4)+F.eye.map(v=>v.toFixed(3)),()=>A_.glasses(a.gl,c(a.glc,4),F.eye));
  if(a.er)put('e'+a.er+F.ear.map(v=>v.toFixed(3)),()=>A_.earring(a.er,F.ear));
  if(a.nk)put('n'+a.nk+c(a.nkc,5)+g+top.id,()=>A_.neck(a.nk,c(a.nkc,5),S(),J).map(q=>({m:q.m,o:Object.assign({},q.o,{bias:.012})})));
  if(a.bk)put('b'+a.bk+c(a.bkc,5)+g+top.id+([7].includes(a.bk)?T.hc:''),()=>A_.back(a.bk,c(a.bkc,5),S(),J,T.hc));
  if(a.hd)put('h'+a.hd,()=>A_.hand(a.hd));return R}
/* ---------- 組一個人 ---------- */
const v4=(h,k=1)=>[...hex(h).map(v=>Math.min(1,v*k)),1],lumOf=h=>{const c=hex(h);return c[0]*.3+c[1]*.59+c[2]*.11},cols=L=>new Float32Array(L.flat());
function person(a,pose,ph,T){if(a.ch&&A.chibi)return A.chibi.person(a,pose,ph,T);if(a.cs&&A.costume){const r=A.costume.person(a,pose,ph,T);if(r)return r}if(a.tp===35||a.tp===36)a=Object.assign({},a,{bt:4,bc1:a.tc1,bc2:a.tc1,bp:a.pt});const g=a.gd?'f':'m',P=poseOf(pose,ph,a.hd),X={e:P.e,b:P.b,m:P.m},parts=[],wear=[],c1=T.CLO[a.tc1],c2=T.CLO[a.tc2],b1=T.CLO[a.bc1],b2=T.CLO[a.bc2],s1=T.CLO[a.sc1],s2=T.CLO[a.sc2];
  const b0=BT[a.bt]||BT[0],t0=TP[a.tp]||TP[0],skirt=/flar|penc|halt/.test(b0.g),t1=skirt&&(!ONE[t0.g]||t0.top)&&t0.g!=='crop'?Object.assign({y:b0.g==='flar'?.075:.06},t0):t0,sh=SH[a.sh]||'',one=ONE[t1.g]&&!t1.top,tn='t_'+t1.g,bn=b0.g==='halt'?'t_halt':'b_'+b0.g,W=v4('#ffffff');
  const CL=A.cloth,ft=CL.FT[a.tp],fb=CL.FB[a.bt],J=H.j[g];
  const t=ft?Object.assign({},t1,{fat:ft,fk:'T'+a.tp}):t1,b=fb?Object.assign({},b0,{fat:fb,fk:'B'+a.bt,leg:/slac|jean|legg|shor/.test(b0.g)}):b0;
  wear.push([tn,t]);if(!one)wear.push([bn,b.g==='halt'?Object.assign({bot:1},b):b]);if(sh)wear.push(['s_'+sh,{}]);
  const inner=lumOf(c1)>.86?c2===c1?'#c8d4ee':c2:c2,trim=t.g==='suit'?(lumOf(c1)<.4?'#c23a4a':'#2a3560'):t.g==='jack'?null:c2;
  const TC=cols([v4(c1),t.g==='suit'?v4(c2===c1?'#f4f4f4':c2):t.g==='ruff'?v4(c2):v4(inner),trim?v4(trim):v4(c1,.9),v4(lumOf(c1)<.2?'#8a8a9a':'#2a2a36'),v4(b1),t.s2?v4(c2):v4(c1),W,W]),BC=cols([v4(b1),v4(b2),v4(b2),v4('#c8a860'),v4(b1),W,W,W]),SC=cols([v4(s1),v4(lumOf(s2)>.9&&lumOf(s1)>.9?'#c8ccd8':s2),v4('#f0f0f4'),v4(lumOf(s1)<.2?'#8a8a9a':'#3a3a46'),W,W,W,W]);
  const pa=(p,r,y0,y1,c,base)=>p?{pt:[p,r,y0,y1],pc:hex(c===base?(lumOf(base)>.5?'#6a6a7a':'#d8d8e4'):c)}:{};
  const deco=(k,id,x,y)=>{const u=CL.decal(k,id,x,y,T.sk);return u?{kd:CL.kd(J),kt:u}:{}};
  const m0=garment(tn,g,t);if(!one){const q=garment(bn,g,wear[1][1]);parts.push(Object.assign({bias:skirt?.0035:0,clip:b.y!==undefined?b.y:-9,g:q,col:bn==='t_halt'?cols([v4(b1),W,W,W,W,W,W,W]):BC},pa(a.bp||b.pt||0,bn==='t_halt'?0:4,-.4,.1,b2,b1),deco('b',a.bt,b1,b2)));if(a.bt===4||a.bt===21){const q=parts[parts.length-1];if(q.kd){q.kd=q.kd.slice();q.kd[3]=2;q.sc3=hex(b2===b1?'#f8f8fa':b2)}}}
  /* 蓬裙的內層：同一件裙子往下移一點，永遠跟外層同寬 */
  if(!one&&(a.bt===15||a.bt===23)){const q=parts[parts.length-1].g,k=a.bt===15?[[-.034,A.acc.shapes.sd(b1,.35)],[-.066,A.acc.shapes.sd(b1,.6)]]:[[-.034,b2===b1?A.acc.shapes.sd(b1,.5):b2]];k.forEach(([l,c],i)=>parts.push({g:q,lift:l,wide:-.03-.03*i,bias:-.004-.004*i,col:cols(Array(8).fill(v4(c)))}))}
  parts.push(Object.assign({g:m0,col:TC,bias:skirt?.0022:.0075,clip:t.y!==undefined?t.y:-9},pa(a.tp===23&&!a.pt?10:a.pt,0,.25,.55,c2,c1),deco('t',a.tp,c1,c2)));
  let y0;if(sh){const q=garment('s_'+sh,g,LONGB.has(b.g)&&b.y===undefined&&!one||t.g==='over'||t.g==='kimo'?{nk:1}:{});parts.push({g:q,col:SC});y0=q.y0}if(a.hd)P.grip={L:Object.assign({hd:1},A.grip.hdSpec(a.hd))};const sk=skinMesh(g,wear,P.grip),F=faceOf(a,X,T);if(y0===undefined)y0=sk.y0;
  const SK=cols([v4(T.sk),W,W,W,W,W,W,W]),so={shade:F.sh,olc:[.38,.22,.2],thr:.40};parts.push(Object.assign({g:sk,col:SK},so));F.forEach((q,i)=>parts.push(i===F.length-1?Object.assign({g:q,col:SK},so):{g:q}));
  /* 衣服的立體零件、鞋子零件、靴筒和襪子 */
  {const put=(k,fn)=>{let v=hit(AC,k);if(!v){v=fn();AC.set(k,v);lim(AC,60)}v.forEach(q=>parts.push({g:q}))};
    put('x'+[a.tp,a.bt,g,c1,c2,b1,b2,m0.id],()=>CL.extra(a,g,J,surf(g,[sk,m0],m0.id),T.CLO).flatMap(([B,bn_,bi_])=>B.out(BI[bn_],Object.assign({hipx:bn_==='hip'||a.tp===26},bi_?{bias:bi_}:{})).map(q=>A.mesh(q.m,q.o))));
    /* 褲管寬的蓋住靴筒，貼身的塞進靴子 */
    const long=!one&&LONGB.has(b.g)&&b.y===undefined,leg=!(t.g==='over'||t.g==='kimo'||long&&(b.g==='slac'||a.bt===22));
    put('s'+[a.sh,g,s1,s2,y0,leg],()=>{const B=CL.shoeBits(a,g,J,T.CLO,y0,leg);return B.out(BI.ftL).concat(mirror(B).out(BI.ftR)).map(q=>A.mesh(q.m,q.o))});
const sd_=CL.SD[a.sh];if(leg&&sd_){const an=J.ftL[1],tight=long&&!one;if(!(tight&&sd_.leg[1]<.01))parts.push({g:legShell(g,an+(J.llL[1]-an)*sd_.leg[0],sd_.leg[1]+(tight?.013:0),tight,sd_.leg[2]===0),col:cols([v4(['#f4f4f6',s1,s2][sd_.leg[2]]),W,W,W,W,W,W,W]),bias:.001})}}
  T.cov=a.ht?A.acc.COV[a.ht]:undefined;accOf(a,T,g,F,sk,m0).forEach(q=>parts.push(q.o.blend?{g:q}:{g:q}));
  hairOf(a,T).forEach(q=>parts.push(q.o.tie?{g:q,col:cols([v4(T.h2&&a.hs===0&&T.h2!=='#ff7aa8'?T.h2:'#ffc84a'),W,W,W,W,W,W,W])}:{g:q}));
  let SH_=A.shape(a);if(/flar/.test(b0.g)&&SH_.leg>1)SH_=Object.assign({},SH_,{out:SH_.out+(SH_.leg-1)*26});const S=skel(g,SH_,P,-y0+(CL.UP[a.sh]||0));if(!one)parts.forEach(q=>{if(q.g===m0)q.lift=.030*S.lift});{const w=Math.max(0,SH_.leg-1)*.62+Math.max(0,SH_.X[0])*.10,w2=Math.max(0,SH_.arm-1)*.30;parts.forEach(q=>{if(q.g.o.hipx)q.wide=a.tp===26?w2:a.bt===20?w*1.5+Math.max(0,SH_.X[0])*.16:w})}S.U=A.shapeU(SH_);return{parts,sk:S,P,U1:SH_.Q[1]+SH_.H[1]*.6}}
/* 鏡頭：full 全身（跟舊圖同尺寸比例，腳底在 480/512）；其餘是近拍 */
const VIEW={full:{hh:256/215,y:224/215},pv:{y:1.05,hh:1.13},head:{b:[0,1.468,-.005],hh:.205},face:{b:[0,1.425,.02],hh:.115},near:{b:[0,1.462,0],hh:.205},top:{j:'chest',d:[0,.02,0],hh:.40},leg:{y:.50,hh:.56},foot:{y:.11,hh:.20},bust:{b:[0,1.42,0],hh:.30},/* 用手捏身材時的上半身、下半身 */up:{j:'chest',d:[0,.09,0],hh:.47},low:{y:.50,hh:.56},/* 可愛大頭版的全身 */cb:{y:.66,hh:.80}};
const fitOf=(a,S,v)=>{const J=H.j[a.gd?'f':'m'],y=Math.max(S.pt('f2L',J.f2L)[1],S.pt('f2R',J.f2R)[1])+.09*S.K;return Math.max(1,y/(v.y+v.hh)*1.005)};
/* 一整輪動作要用同一個鏡頭遠近，不然手一抬整個人就跟著縮放 */
const FITC=new Map();function fitCyc(a,T,pose,view){const v=VIEW[view||'full'],k=[a.gd,a.cs,a.sh,a.hd,pose,view]+A.shape(a).id;let f=FITC.get(k);if(f)return f;f=1;for(let i=0;i<12;i++)f=Math.max(f,fitOf(a,person(a,A.motion.cyc(pose,i/12,a.hd),0,T).sk,v));if(FITC.size>200)FITC.clear();FITC.set(k,f);return f}
function camOf(a,T,o){const w=o.w||384,h=o.h||512,Q=person(a,o.pose||'idle',o.ph|0,T),v=VIEW[o.view||'full'],S=Q.sk;let c;if(v.b)c=S.head(v.b);else if(v.j)c=V.add(S.pt(v.j,H.j[a.gd?'f':'m'][v.j]),v.d);else c=[0,v.y,0];/* 高個子把手舉到最高會超出畫面：整張稍微縮小，腳還是踩在同一個位置 */
  let fit=1;if(!v.b&&!v.j&&v.hh>1){fit=o.fit||fitOf(a,S,v);c[1]*=fit}
  /* 頭頂捏得很高時鏡頭往後退一點 */const tall=o.view==='near'||o.view==='head'?Math.max(0,Q.U1):0;if(tall)c=V.add(c,[0,tall*.06,0]);
  const hh=(v.hh+tall*.07)*(o.z||1)*fit,near=!!v.b,pm=h/2/hh;
  return{Q,S,c,hh,near,pm,w,h}}
function render(a,T,o){if(!A.boot())return null;A.tqWant=o.tq||((o.h||512)<=200?.25:.5);const{Q,S,c,hh,near,pm,w,h}=camOf(a,T,o);/* 大頭版：臉和頭髮不接陰影，大臉上才不會有碎碎的影子 */if(a.cb)Q.parts=Q.parts.map(q=>q.g.o.bone===HM&&!q.g.at.bi?Object.assign({},q,{recv:0},q.g.o.face?{shade:[.95,.90,.90]}:{}):q);
  if(o.out)o.out.S=S;return A.draw(Q.parts,S.B,{shape:S.U,ang:-(o.ang||0),c,hh,w,h,ss:o.ss||(h<=200?3:2),lw:o.flash?0:o.lw!=null?o.lw:Math.max(.55,Math.min(3.2,pm*.0021+.35)),sr:near?.42:a.cb?.85:1.25,sc:near?c:a.cb?[0,.6,0]:[0,.95,0],white:o.flash,into:o.into,sway:o.sway,ink:o.ink,rim:o.rim!=null?o.rim:a.ch?.7:0/* 可愛版人物預設有一點邊緣光 */})}
/* 6 款畫風的一鍵套用（男、女各一）：臉型 眼 眉 鼻 嘴 前髮 後髮 髮色 瞳色 膚色 上衣(款,主,副) 下身(款,主) 鞋(款,主) */
const PRE=[['熱血少年',0,[8,22,13,12,18,19,16,28,14,1],[9,9,0],[1,17],[0,5]],['熱血少女',1,[8,23,14,12,19,20,22,29,15,0],[15,26,24],[0,17],[0,10]],['銳利寫實・男',0,[9,24,15,13,20,21,17,0,11,1],[8,4,0],[17,4],[6,4]],['銳利寫實・女',1,[9,25,16,13,21,22,23,1,0,0],[9,2,0],[9,3],[2,4]],
  ['誇張大膽・男',0,[10,26,17,14,22,23,18,30,11,1],[4,11,0],[3,3],[1,16]],['誇張大膽・女',1,[10,27,18,15,23,24,24,31,11,0],[15,6,24],[3,6],[0,0]],['冷酷成熟・男',0,[11,28,19,16,24,25,19,32,3,1],[22,18,0],[17,3],[2,4]],['冷酷成熟・女',1,[11,29,20,16,25,26,25,33,16,0],[29,19,0],[7,4],[7,4]],
  ['圓潤親切・男',0,[12,30,21,17,26,27,20,5,1,1],[3,13,0],[1,23],[1,22]],['圓潤親切・女',1,[12,31,22,17,26,28,26,34,17,0],[13,28,0],[0,0],[1,0]],['粗獷野性・男',0,[13,32,23,18,27,29,21,35,13,2],[9,5,4],[1,3],[15,22]],['粗獷野性・女',1,[13,33,24,18,27,30,27,36,12,6],[24,14,0],[9,4],[11,25]]
].map(([n,gd,f,t,b,s])=>({n,a:{gd,fs:f[0],ey:f[1],br:f[2],ns:f[3],mo:f[4],hf:f[5],hb:f[6],hc:f[7],ec:f[8],sk:f[9],bc:-1,hs:0,mk:0,bl:f[0]===12?2:1,fh:0,lp:0,ea:0,tp:t[0],tc1:t[1],tc2:t[2],pt:0,bt:b[0],bc1:b[1],bp:0,sh:s[0],sc1:s[1]}}));
A.body={garment,skinMesh,armpit,faceOf,hairOf,accOf,surf,skel,poseOf,canon,cols,v4,legShell,BI,HM,SH};
A.camOf=camOf;A.joints=g=>H.j[g];
/* 遊戲要知道頭和手實際畫在哪裡（打中判定、把武器放到手上）：回傳 384x512 畫布上相對腳底中心的座標；front＝面向那一側的手，back＝另一手 */
const MKS=new Map();function marks(a,T,pose){const k=JSON.stringify(a)+pose;let v=MKS.get(k);if(v)return v;const f=fitCyc(a,T,pose,'full'),V_=VIEW.full,pm=256/(V_.hh*f),S=person(a,pose,0,T).sk,J=H.j[a.gd?'f':'m'],px=p=>[p[0]*pm,256-(p[1]-V_.y*f)*pm-480],h0=S.head([0,1.435,0]),h1=S.head([0,1.55,0]);
  v={head:px(h0),r:Math.hypot(h1[0]-h0[0],h1[1]-h0[1],h1[2]-h0[2])*pm,front:px(S.pt('f1L',J.f1L)),back:px(S.pt('f1R',J.f1R))};if(MKS.size>60)MKS.clear();if(!a.cs||A.costume&&A.costume.has(a.cs))MKS.set(k,v);return v}
window.AV3={marks:(...q)=>A.boot()?marks(...q):null,fit:(...q)=>A.boot()?fitCyc(...q):1,PRE,ok:()=>A.boot(),render,view:VIEW,sprite:(a,pose,ph,ang,flash,T,fit)=>render(a,T,{pose,ph,ang,flash,fit})};
/* 嘴巴裡面的小貼圖先解開（沒解開前用單色） */
try{const im=new Image();im.onload=()=>{FC.clear()};im.src='data:image/png;base64,'+H.tx.mo;A.mouthImg=im}catch(e){}
})();
