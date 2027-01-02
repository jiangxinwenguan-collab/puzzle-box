/* ===== 假裝我不在（2）：規則、動作、電腦玩家 HIDE =====
   HIDE.Match(v,cfg) 是一整場：v 是 HGL.open 回來的畫面；cfg={mode:'paint'|'prop',host,me,list:[{id,nm,bot}],seed,lv,times,seek:[id…],send,on}
   房主（單人也是房主）算電腦玩家、抓到誰、分數、時間；其他人只送自己的位置、顏料、噴水。
   姿勢＝每根骨頭轉多少（骨盆、胸、頭、左上臂、左前臂、右上臂、右前臂、左大腿、左小腿、右大腿、右小腿）。 */
const HIDE=(()=>{
const M=HGL.M,K=HGL.K,TAU=Math.PI*2,hyp=Math.hypot,wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a},lerp=(a,b,t)=>a+(b-a)*t;
/* ---------- 姿勢 ---------- */
const ps=(n,root,b={})=>{const p=new Float32Array(36);p.set(root||[0,0,0]);for(const k in b)p.set(b[k],3+k*3);return{n,p}};
const POSE=[
  ps('站直',0,{3:[-1.12,0,0],4:[-.12,0,0],5:[1.12,0,0],6:[.12,0,0]}),
  ps('大字',0,{3:[.28,0,0],4:[.12,0,0],5:[-.28,0,0],6:[-.12,0,0],7:[.42,0,0],9:[-.42,0,0]}),
  ps('舉高',0,{3:[1.45,0,0],4:[.38,0,0],5:[-1.45,0,0],6:[-.38,0,0]}),
  ps('縮成球',0,{1:[0,.55,0],2:[0,.55,0],3:[-.55,0,-1.15],4:[-.3,0,-1.0],5:[.55,0,1.15],6:[.3,0,1.0],7:[0,-2.05,0],8:[0,2.2,0],9:[0,-2.05,0],10:[0,2.2,0]}),
  ps('坐地上',0,{1:[0,-.08,0],3:[-.95,0,-.35],4:[-.2,0,-.3],5:[.95,0,.35],6:[.2,0,.3],7:[.12,-1.5,0],8:[0,.1,0],9:[-.12,-1.5,0],10:[0,.1,0]}),
  ps('坐椅子',0,{3:[-1.0,0,-.5],4:[-.1,0,-.5],5:[1.0,0,.5],6:[.1,0,.5],7:[.06,-1.5,0],8:[0,1.5,0],9:[-.06,-1.5,0],10:[0,1.5,0]}),
  ps('趴下',[0,1.5708,0],{2:[0,-.35,0],3:[1.2,0,0],4:[.25,0,0],5:[-1.2,0,0],6:[-.25,0,0],7:[.16,0,0],9:[-.16,0,0]}),
  ps('躺平',[0,-1.5708,0],{2:[0,.12,0],3:[-1.0,0,0],4:[-.1,0,0],5:[1.0,0,0],6:[.1,0,0]}),
  ps('側躺',[1.5708,0,0],{1:[0,.25,0],2:[0,.2,0],3:[-1.05,0,-.3],4:[0,0,-.4],5:[1.05,0,.5],6:[0,0,.9],7:[0,-.8,0],8:[0,1.0,0],9:[0,-.5,0],10:[0,.8,0]}),
  ps('倒立',[Math.PI,0,0],{3:[1.35,0,0],4:[.2,0,0],5:[-1.35,0,0],6:[-.2,0,0],7:[.1,0,0],9:[-.1,0,0]}),
  ps('單腳',0,{3:[1.25,0,0],4:[.75,0,0],5:[-1.25,0,0],6:[-.75,0,0],7:[.95,0,0],8:[-1.9,0,0]}),
  ps('彎腰',0,{1:[0,.95,0],2:[0,-.35,0],3:[-.75,0,-.2],4:[0,0,-.2],5:[.75,0,.2],6:[0,0,.2],0:[0,.35,0],7:[0,-.35,0],9:[0,-.35,0]}),
  ps('茶壺',0,{3:[-.75,0,.35],4:[-1.75,0,0],5:[-.55,0,0],6:[-.9,0,0]}),
  ps('蹲著',0,{1:[0,.35,0],3:[-.95,0,-.9],4:[-.2,0,-.6],5:[.95,0,.9],6:[.2,0,.6],7:[.35,-1.75,0],8:[0,2.25,0],9:[-.35,-1.75,0],10:[0,2.25,0]})];
const PAR=[-1,0,1,1,3,1,5,0,7,0,9];
const rot=(x,y,z)=>{let m=x?M.RX(x):null;if(y)m=m?M.mul(M.RY(y),m):M.RY(y);if(z)m=m?M.mul(M.RZ(z),m):M.RZ(z);return m};
function bones(J,P,x,y,z,a,out){out=out||new Float32Array(176);const W=[];for(let i=0;i<11;i++){const j=J[i],q=PAR[i],o=3+i*3;let m;if(q<0){m=M.mul(M.mul(M.T(x,y,z),M.mul(M.RZ(a),M.S(K))),M.T(j[0],j[1],j[2]));const r=rot(P[0],P[1],P[2]);if(r)m=M.mul(m,r)}else{const k=J[q];m=M.mul(W[q],M.T(j[0]-k[0],j[1]-k[1],j[2]-k[2]))}const r=rot(P[o],P[o+1],P[o+2]);if(r)m=M.mul(m,r);W.push(m);out.set(M.mul(m,M.T(-j[0],-j[1],-j[2])),i*16)}return out}
/* 走路、跑步、噴水的動作 */
/* f 步伐（一圈 2π）、k 速度 0～1（慢走→快跑）、arm 右手端著噴霧、go 0 站著；回傳這一刻腳離地多高（人高的幾倍） */
const LEG=.31,gait=(P,f,k,arm,go)=>{P.fill(0);const g=GAIT.at(go?f/TAU:0,GAIT.sp(k)),N=Math.hypot;let up=9;P[7]=g.lean;P[5]=-g.py;P[8]=g.py-g.tw;
  /* 手臂：世界方向→胸口座標→骨頭角度（e：左 1、右 -1） */const A=(i,e,q)=>{const cl=Math.cos(g.lean),sl=Math.sin(g.lean),loc=d=>{const F=d[2],U=d[1];return[F*cl-U*sl,Math.max(.22,Math.abs(d[0])),F*sl+U*cl]},[u,w]=GAIT.arm(q.a),ang=d=>{const n=N(...d);return[e*Math.asin(d[2]/n),Math.atan2(-e*d[0],d[1])]},a=loc(u),[rx,rz]=ang(a),n=N(...a),o=i*3+3;P[o]=rx;P[o+2]=rz;
    /* 前臂要換到上臂的座標 */const v=loc(w),y=e*v[1],c=Math.cos(-rz),s=Math.sin(-rz),X=v[0]*c-y*s,Y=v[0]*s+y*c,c2=Math.cos(-rx),s2=Math.sin(-rx),r2=ang([X,e*(Y*c2-v[2]*s2),Y*s2+v[2]*c2]);P[o+3]=r2[0];P[o+5]=r2[1]};
  A(3,1,g.l);A(5,-1,g.r);for(const[i,q]of[[7,g.l],[9,g.r]]){const[t,n]=GAIT.leg(g.hy,q.f,g.hz);P[i*3+4]=-t;P[i*3+7]=n;up=Math.min(up,q.f[1]-.08)}
  if(!go){for(let i=0;i<36;i++)P[i]=0;P[12]=-1.08;P[15]=-.1;P[18]=1.08;P[21]=.1;up=0}if(arm){P[18]=.42;P[20]=1.32;P[21]=.1;P[23]=.18}return Math.max(0,up)*LEG/.865};
/* 身體上幾顆球：壓暗地板、擋路、判斷看不看得到 */
const SPH=[[0,0,0,.38,.14],[1,0,0,.57,.125],[2,0,0,.80,.155],[4,0,.42,.49,.056],[6,0,-.42,.49,.056],[8,.03,.098,.055,.062],[10,.03,-.098,.055,.062],[7,0,.083,.24,.066],[9,0,-.083,.24,.066]];
const xf=(B,i,p)=>{const o=i*16;return[B[o]*p[0]+B[o+4]*p[1]+B[o+8]*p[2]+B[o+12],B[o+1]*p[0]+B[o+5]*p[1]+B[o+9]*p[2]+B[o+13],B[o+2]*p[0]+B[o+6]*p[1]+B[o+10]*p[2]+B[o+14]]};
const FLY=15,EYE=.86*K,RAD=.17*K,SPD0=1.25;
/* 躲的人至少要露出多少（0~1）：從找的人走得到（或飛得到）的地方看，身體沒被場景擋住的比例 */
const SHOW=.3,PTS=[[0,0,0],[.75,0,0],[-.75,0,0],[0,.75,0],[0,-.75,0],[0,0,.75],[0,0,-.75]];

/* ---------- 場地：擋路、找路 ---------- */
function World(v,off){const J=v.J,[NX,NY]=J.vn,rm=new Set(off||[]);
  const ring=(r)=>{const L=[[0,0]];for(let i=0;i<8;i++){const a=i*TAU/8;L.push([Math.cos(a)*r,Math.sin(a)*r])}if(r>.3)for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;L.push([Math.cos(a)*r*.55,Math.sin(a)*r*.55])}return L},RG={};
  const hit=(x,y,z,r=RAD,h=.8*K)=>{const R=RG[r]||(RG[r]=ring(r)),k0=Math.floor((z+.021)*10),k1=Math.floor((z+h-.001)*10);for(const[a,b]of R){const i=Math.floor((x+a)*10),j=Math.floor((y+b)*10);for(let k=k0;k<=k1;k++)if(v.vox(i,j,k))return true}return false};
  /* 站的地方真正的高度（格子是 10 公分，差一點點用射線補） */
  const top=(x,y,z)=>{const q=v.ray([x,y,z+.12],[0,0,-1],.25);return q&&q.n[2]>.5?q.p[2]:z};
  const C=.2,gx=Math.ceil(J.size[0]/C),gy=Math.ceil(J.size[1]/C),fr=new Uint8Array(gx*gy);for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)fr[j*gx+i]=J.ml?0:hit((i+.5)*C,(j+.5)*C,0)?0:1;/* 每一格站起來的高度：有樓梯平台的場地（J.ml）從出生點一格一格走過去量 */const hz=new Float32Array(gx*gy);
  const at=(x,y)=>clamp(Math.floor(y/C),0,gy-1)*gx+clamp(Math.floor(x/C),0,gx-1),ctr=k=>[(k%gx+.5)*C,((k/gx|0)+.5)*C];
  if(J.ml){const k0=at(...J.spawn),Q=[k0],sup=(x,y,z)=>{if(z<.05)return true;return hit(x,y,z-.03,.07,.02)};fr[k0]=1;hz[k0]=J.spawn[2]||0;for(let s=0;s<Q.length;s++){const c=Q[s],x=c%gx,y=c/gx|0;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Y=y+j,q=Y*gx+X;if(X<0||Y<0||X>=gx||Y>=gy||fr[q])continue;const px=(X+.5)*C,py=(Y+.5)*C;for(const d of[0,-.1,.1]){const z=Math.round((hz[c]+d)*10)/10;if(z<0||hit(px,py,z,.07)||!sup(px,py,z))continue;fr[q]=1;hz[q]=z;Q.push(q);break}}}}/* 太小塊的平面是柱腳、展台邊，不是路；夠寬的一階才算階梯 */if(J.ml){const z=new Uint8Array(gx*gy);for(let k=0;k<fr.length;k++)if(fr[k]&&!z[k]){const L=[k];z[k]=1;for(let s=0;s<L.length;s++){const c=L[s],x=c%gx,y=c/gx|0;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Y=y+j,q=Y*gx+X;if(X<0||Y<0||X>=gx||Y>=gy||z[q]||!fr[q]||hz[q]!==hz[k])continue;z[q]=1;L.push(q)}}if(L.length<9)for(const q of L)fr[q]=0}}/* 真正站的高度：階梯邊緣可能低一階 */const hs=hz.slice();if(J.ml)for(let k=0;k<fr.length;k++)if(fr[k]&&hz[k]>.05){const c=[(k%gx+.5)*C,((k/gx|0)+.5)*C];for(let i=0;i<2&&hs[k]>.05&&!hit(c[0],c[1],hs[k]-.03,RAD,.02);i++)hs[k]=Math.round(hs[k]*10-1)/10}
  const lev=(a,b)=>!J.ml||Math.abs(hz[a]-hz[b])<.11,ht=(x,y)=>hs[at(x,y)];
  const near=(x,y,ok=k=>fr[k])=>{let b=-1,bd=1e9;for(let k=0;k<fr.length;k++)if(ok(k)){const c=ctr(k),d=hyp(c[0]-x,c[1]-y);if(d<bd){bd=d;b=k}}return b};
  /* 到 k 的距離圖：直走 1、斜走 1.4 */
  const field=k=>{const D=new Float32Array(fr.length).fill(1e9),B=[[k]];D[k]=0;for(let s=0;s<B.length;s++){const L=B[s];if(!L)continue;for(const c of L){if(D[c]<s-.5&&D[c]*5<s-4)continue;const x=c%gx,y=c/gx|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=gx||Y>=gy)continue;const q=Y*gx+X;if(!fr[q]||!lev(q,c)||i&&j&&(!fr[y*gx+X]||!fr[Y*gx+x]))continue;const d=D[c]+(i&&j?1.414:1);if(d<D[q]-.01){D[q]=d;const t=Math.round(d*5);(B[t]=B[t]||[]).push(q)}}}}return D};
  const s0=J.spawn||[J.size[0]*.45,J.size[1]*.5],home=near(s0[0],s0[1]),HF=field(home);for(let k=0;k<fr.length;k++)if(HF[k]>1e8)fr[k]=0;const FL=[];for(let k=0;k<fr.length;k++)if(fr[k])FL.push(k);
  const clear=(x,y,X,Y)=>{const n=Math.ceil(hyp(X-x,Y-y)/.1);let o=at(x,y);for(let i=1;i<=n;i++){const t=i/n,q=at(lerp(x,X,t),lerp(y,Y,t));if(!fr[q]||!lev(q,o))return false;o=q}return true};
  /* 往距離圖低的地方走：看得到的最遠一格 */
  const next=(D,x,y)=>{let k=at(x,y);if(D[k]>1e8)k=near(x,y);let g=ctr(k);for(let s=0;s<9&&D[k]>0;s++){const X=k%gx,Y=k/gx|0;let b=k;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=(Y+j)*gx+X+i;if(X+i>=0&&X+i<gx&&Y+j>=0&&Y+j<gy&&D[q]<D[b]-.01&&lev(q,k)&&(!(i&&j)||fr[Y*gx+X+i]&&fr[(Y+j)*gx+X]))b=q}if(b===k)break;k=b;const c=ctr(k);if(s>0&&!clear(x,y,c[0],c[1]))break;g=c}return g};
  const los=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hyp(...d);if(l<.05)return true;return!v.ray(a,d.map(q=>q/l),l-.04)};
  return{v,J,hit,top,at,ht,ctr,near,field,next,clear,los,fr,FL,home,HF,gx,gy,C,off:rm}}

/* 變成東西以後的碰撞半徑：小東西要能放在架上 */
const radOf=q=>clamp(Math.min(q.dim[0],q.dim[1])*.42,q.st?.02:.12,.4);
/* ---------- 一場 ---------- */
function Match(v,cfg){
  /* 大場地走快一點；水要噴得到天花板 */const SPD=SPD0*(cfg.sp||1),RNG=Math.max(3.8,v.J.size[2]+.7);
  const J=v.J,BJ=v.BJ.J,prop=cfg.mode==='prop',host=!!cfg.host,r=rng(cfg.seed),R=rng((Math.random()*1e9)|0);
  /* 物品模式：每局抽走幾件原本的東西，不能靠死背 */
  const off=[];if(prop){const n=Math.floor(J.inst.length*.22);for(const i of shuffle(r,J.inst.map((_,i)=>i)))if(off.length<n&&J.ivx)off.push(i)}v.setOff&&v.setOff(off);
  const W=World(v,off),types=J.props.map((p,i)=>i).filter(i=>{const q=J.props[i];return q.name&&(!q.st||q.z<.06&&q.dim[2]>.2&&q.dim[2]<2.4&&Math.max(q.dim[0],q.dim[1])<1.5)}),deco=J.props.map((q,i)=>({i,x:q.x,y:q.y,z:q.z})).filter(o=>J.props[o.i].st&&J.props[o.i].dim[2]>.1&&o.z<(J.ml?3.2:1.6));
  const orig=J.inst.map(([i,x,y,z,a],k)=>({i,k,x,y,z,a,m:M.mul(M.T(x,y,z),M.RZ(a))})).filter(o=>!off.includes(o.k));
  const emit=(t,d)=>cfg.on&&cfg.on(t,d),send=m=>cfg.send&&cfg.send(m);
  /* 每個姿勢離地多高、往每個方向多寬 */
  const ext=new Map(),bnd=(i,a)=>{const k=i*100+(Math.round(wrap(a)/TAU*36)+36)%36;let e=ext.get(k);if(!e){e=v.bounds(bones(BJ,POSE[i].p,0,0,0,a));ext.set(k,e)}return e};
  const S={mode:cfg.mode,ph:'hide',t:cfg.times.hide,T:cfg.times.hide,W,orig,off,types,P:[],me:null,ps:POSE,over:false,first:0,fx:[],round:cfg.round||0};
  const mk=(o,i)=>{const c=W.ctr(W.FL[Math.floor(r()*W.FL.length)]),s=W.ctr(W.home),seek=cfg.seek.includes(o.id),k=i/cfg.list.length*TAU,q=W.ctr(W.near(s[0]+Math.cos(k)*.5,s[1]+Math.sin(k)*.5));
    const p={id:o.id,nm:o.nm,bot:!!o.bot,role:seek?'s':'h',seek0:seek,out:0,x:q[0],y:q[1],z:W.ht(q[0],q[1]),vz:0,a:k+Math.PI,t:0,ps:0,wl:null,pr:-1,lk:0,on:1,spd:0,gz:0,P:POSE[0].p.slice(),f:0,wet:0,soap:1,sp:0,sc:0,bold:0,catch:0,mvT:-9,seenT:-9,ops:[],paint:v.paintNew(),B:new Float32Array(176),sph:[],mid:[q[0],q[1],.45*K],al:1,tx:null,sn:0,ach:0};
    if(seek)dress(p);return p};
  /* 清潔員的打扮：黃圍裙、橡膠手套、雨鞋 */
  function dress(p){v.paintClear(p.paint);const s=(a,b,n,r,c,hard=.93)=>v.stroke(p.paint,{a,b,n,r,c,hard,o:1});const Y=[.98,.77,.20],G=[.95,.42,.45],K=[.16,.34,.42],Wt=[.98,.97,.92];
    for(const q of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]])s([q[0]*.12,q[1]*.12,.37],[q[0]*.11,q[1]*.11,.54],q,.14,Y);
    for(const e of[1,-1]){for(const q of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,e,0]]){s([0,e*.39,.50],[0,e*.50,.45],q,.095,G);s([.0,e*.35,.515],[0,e*.355,.513],q,.045,Wt)}for(const q of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,-1],[0,0,1]]){s([.02,e*.10,.02],[.03,e*.10,.11],q,.105,K)}}
    s([.11,0,.43],[.11,0,.43],[1,0,0],.055,Wt);s([.12,0,.445],[.12,0,.445],[1,0,0],.032,[.35,.72,.86]);
    /* 頭巾 */for(const q of[[0,0,1],[1,0,.6],[-1,0,.3],[0,1,.5],[0,-1,.5]])s([q[0]*.09,q[1]*.10,.925],[q[0]*.04,q[1]*.04,.96],q,.112,Y);for(const q of[[-1,0,0],[0,1,0],[0,-1,0]])s([q[0]*.14,q[1]*.14,.835],[q[0]*.14,q[1]*.14,.885],q,.086,Y)}
  S.P=cfg.list.map(mk);S.me=S.P.find(p=>p.id===cfg.me)||null;const by=id=>S.P.find(p=>p.id===id);S.by=by;
  const hs=()=>S.P.filter(p=>p.role==='h'),sk=()=>S.P.filter(p=>p.role==='s');S.left=()=>hs().filter(p=>!p.gone).length;

  /* ---- 身體大小 ---- */
  const dimR=p=>p.pr>=0?radOf(J.props[p.pr]):RAD,dimH=p=>p.pr>=0?Math.max(J.props[p.pr].st?.03:.15,J.props[p.pr].dim[2]*.92):(p.ps&&p.lk?.5:.8)*K;
  const blocked=(p,x,y,z)=>{if(W.hit(x,y,z,dimR(p),dimH(p)))return true;/* 會撞到別人變的東西和躲著的人：鬼可以用身體去撞 */for(const q of S.P){if(q===p||q.gone||q.role===p.role&&q.role==='s'||S.ph==='hide'&&q.role!==p.role)continue;const R2=(q.pr>=0?dimR(q)+.04:.15*K)+RAD*.8,d=hyp(q.x-x,q.y-y);if(d<R2&&(q.pr>=0?z<q.z+J.props[q.pr].dim[2]&&z+.8*K>q.z:Math.abs(q.mid[2]-z-.4*K)<.7*K)&&d<hyp(q.x-p.x,q.y-p.y)-1e-4)return true}return false};
  /* dx,dy 這一格想走的量；up 貼牆時的上下 */
  const topZ=p=>J.size[2]-(p.pr>=0?J.props[p.pr].dim[2]:K)-.02;
  /* 飛：沒有重力，碰到東西就停 */
  S.fly=(p,on)=>{if(on){p.fl=1;p.wl=null;p.vz=0;p.on=1;p.gz=0;for(let i=0;i<4;i++){const z=Math.min(topZ(p),p.z+.04);if(blocked(p,p.x,p.y,z))break;p.z=Math.max(p.z,z)}}else if(p.fl){p.fl=0;p.on=0;p.vz=0}};
  const fuel=p=>p.fu===undefined?1:p.fu;S.fuel=fuel;
  function move(p,dx,dy,dt,jump,up){
    if(p.fl){up=up||0;const n=Math.max(1,Math.ceil(hyp(dx,dy,up)/.04)),st=blocked(p,p.x,p.y,p.z);for(let i=0;i<n;i++){const X=p.x+dx/n,Y=p.y+dy/n,Z=clamp(p.z+up/n,0,Math.max(0,topZ(p))),ok=(x,y,z)=>{if(st&&z>=p.z&&x>.1&&y>.1&&x<J.size[0]-.1&&y<J.size[1]-.1||!blocked(p,x,y,z)){p.x=x;p.y=y;p.z=z;return 1}return 0};if(!ok(X,Y,Z)){ok(X,p.y,p.z);ok(p.x,Y,p.z);ok(p.x,p.y,Z)}}p.vz=0;p.on=1;p.gz=0;return}
    if(p.wl){const[nx,ny]=p.wl,tx=-ny,ty=nx,s=dx*tx+dy*ty,e=wallOff(p);let x=p.x+tx*s,y=p.y+ty*s,z=clamp(p.z+(up||0),0,J.size[2]-K);const o=[x-nx*e+nx*.3,y-ny*e+ny*.3,z+.45*K],h=v.ray(o,[-nx,-ny,0],.75);if(h&&Math.abs(h.n[0]*nx+h.n[1]*ny)>.8){const X=h.p[0]+nx*(e+.008),Y=h.p[1]+ny*(e+.008);if(!v.ray([p.x+nx*.12,p.y+ny*.12,p.z+.45*K],[(X-p.x)||1e-6,(Y-p.y)||1e-6,(z-p.z)||1e-6].map((q,_,a)=>q/hyp(...a)),hyp(X-p.x,Y-p.y,z-p.z)+.12)||hyp(s,up||0)<1e-5){p.x=X;p.y=Y;p.z=z}}if(up<0&&p.z<=0){p.wl=null;p.z=0}p.spd=hyp(s,up||0)/dt;p.vz=0;p.on=1;return}
    const n=Math.max(1,Math.ceil(hyp(dx,dy)/.05));for(let i=0;i<n;i++){const X=p.x+dx/n,Y=p.y+dy/n,go=(x,y)=>{if(!blocked(p,x,y,p.z)){p.x=x;p.y=y;return 1}if(p.on)for(const s of[.1,.2])if(!blocked(p,x,y,p.z+s)){p.x=x;p.y=y;p.z+=s;return 1}return 0};if(!go(X,Y)){go(X,p.y);go(p.x,Y)}}
    if(jump&&p.on){p.vz=3.75;p.on=0;emit('jump',p)}
    /* 腳下就是地：站穩，不要每一格都往下掉再彈回來 */if(p.on&&p.vz<=0&&W.hit(p.x,p.y,p.z-.03,dimR(p)*.85,.02)&&!W.hit(p.x,p.y,p.z,dimR(p)*.85,dimH(p))){p.vz=0;p.gz=W.top(p.x,p.y,p.z)-p.z;return}
    p.vz=Math.max(-7,p.vz-9.8*dt);let dz=p.vz*dt;const m=Math.max(1,Math.ceil(Math.abs(dz)/.06));p.on=0;for(let i=0;i<m;i++){const z=p.z+dz/m;if(W.hit(p.x,p.y,z,dimR(p)*.85,dimH(p))){if(dz<0){p.z=Math.max(0,Math.ceil(z*10-1e-4)/10);if(W.hit(p.x,p.y,p.z,dimR(p)*.85,.1))p.z=Math.max(0,z-dz/m);p.on=1}p.vz=0;break}p.z=z}
    if(p.on)p.gz=W.top(p.x,p.y,p.z)-p.z}
  const wallOff=p=>{if(p.pr>=0){const q=J.props[p.pr];return q.st?q.dim[0]/2:Math.min(q.dim[0],q.dim[1])/2}const e=bnd(p.ps,p.a),[nx,ny]=p.wl;return Math.max(nx*(nx>0?-e.lo[0]:-e.hi[0])+ny*(ny>0?-e.lo[1]:-e.hi[1]),.1*K)};
  /* 旁邊有沒有牆可以貼 */
  const wallAt=p=>{let b=null;for(let i=0;i<16;i++){const a=i*TAU/16,h=v.ray([p.x,p.y,p.z+.5*K],[Math.cos(a),Math.sin(a),0],.3);if(h&&Math.abs(h.n[2])<.2&&(!b||h.t<b.t))b=h}if(!b)return null;/* 要夠大一片：上下左右都在同一個平面 */const n=b.n,t=[-n[1],n[0]];for(const[u,w]of[[.16,.2],[-.16,.2],[.16,-.25],[-.16,-.25]]){const o=[b.p[0]+n[0]*.1+t[0]*u*K,b.p[1]+n[1]*.1+t[1]*u*K,b.p[2]+w*K],h=v.ray(o,[-n[0],-n[1],0],.16);if(!h)return null}const l=hyp(n[0],n[1]);return[n[0]/l,n[1]/l]};
  S.wallAt=wallAt;
  S.stick=p=>{if(p.wl){p.wl=null;p.on=0;return false}const n=wallAt(p);if(!n)return false;p.wl=n;p.fl=0;p.a=Math.atan2(n[1],n[0]);move(p,0,0,.016,0,0);const e=wallOff(p),h=v.ray([p.x,p.y,p.z+.5*K],[-n[0],-n[1],0],.8);if(h){p.x=h.p[0]+n[0]*(e+.008);p.y=h.p[1]+n[1]*(e+.008)}return true};
  S.setPose=(p,i)=>{p.ps=i;if(p.wl)move(p,0,0,.016,0,0)};
  S.turn=(p,d)=>{p.a=wrap(p.a+d);if(p.wl)move(p,0,0,.016,0,0)};

  /* ---- 露出比例：不能整個人埋在東西裡 ---- */
  const samples=p=>{const L=[];if(p.pr>=0){const d=J.props[p.pr].dim,c=Math.cos(p.a),s=Math.sin(p.a);for(const i of[-.45,0,.45])for(const j of[-.45,0,.45])for(const k of[.15,.5,.9]){if(!i&&!j&&k===.5)continue;const u=i*d[0],w=j*d[1];L.push([p.x+u*c-w*s,p.y+u*s+w*c,p.z+k*d[2],1])}}else for(const[x,y,z,r]of p.sph)for(const q of PTS)L.push([x+q[0]*r,y+q[1]*r,z+q[2]*r,r*r]);return L};
  const open_=(e,q)=>{const d=[q[0]-e[0],q[1]-e[1],q[2]-e[2]],l=hyp(...d);return l<.01||!v.ray(e,d.map(x=>x/l),l-.008)};
  /* 找的人能站的位置往這邊看；躲在高處的再加上飛到同樣高度的視角 */
  const eyesOn=p=>{const m=p.mid,E=[];for(const d of[.45,1,1.9])for(let i=0;i<12;i++){const a=(i+d)*TAU/12,x=m[0]+Math.cos(a)*d,y=m[1]+Math.sin(a)*d;if(x<0||y<0||x>J.size[0]||y>J.size[1])continue;const k=W.at(x,y);if(!W.fr[k])continue;const z=W.ht(x,y)+EYE;E.push([x,y,z]);if(m[2]>z+.15)E.push([x,y,Math.min(m[2]+.05,J.size[2]-.05)])}return E};
  /* need 有給：只管過不過門檻，過了就停、確定過不了的視角提早放棄。回傳 {k:露出比例,eye:看得最清楚的位置,at:看得到的那些點的中心} */
  function expo(p,need){const L=samples(p);let tot=0;for(const q of L)tot+=q[3];const R_={k:0,eye:null,at:null};for(const e of eyesOn(p)){let a=0,left=tot,x=0,y=0,z=0;const min=Math.max(R_.k,need?need-1e-6:0)*tot;for(const q of L){left-=q[3];if(open_(e,q)){a+=q[3];x+=q[0]*q[3];y+=q[1]*q[3];z+=q[2]*q[3]}if(a+left<min)break}if(a/tot>R_.k){R_.k=a/tot;R_.eye=e;R_.at=[x/a,y/a,z/a]}if(need&&R_.k>=need)break}return R_}
  S.expo=expo;S.SHOW=SHOW;
  const place=(p,q)=>{p.x=q.x;p.y=q.y;p.z=q.z;p.wl=q.wl;p.vz=0;if(q.ps!==undefined){p.ps=q.ps;p.a=q.a;p.pr=q.pr}p.spd=0;body(p,.016,1)};
  const passes=p=>expo(p,SHOW).k>=SHOW;
  /* 露出不夠：近的話退回上一個合格的樣子，不然往旁邊找最近的合格位置 */
  function enforce(p){if(passes(p)){p.good=snap(p);return false}const old={x:p.x,y:p.y,z:p.z,wl:p.wl,ps:p.ps,a:p.a,pr:p.pr};const g=p.good;if(g&&hyp(g.x-p.x,g.y-p.y,g.z-p.z)<.6){place(p,g);if(passes(p))return true;place(p,old)}
    for(let r=.04;r<1.2;r+=.04)for(let i=0;i<12;i++){const a=i*TAU/12+r*7,X=old.x+Math.cos(a)*r,Y=old.y+Math.sin(a)*r;if(X<.05||Y<.05||X>J.size[0]-.05||Y>J.size[1]-.05)continue;const Z0=W.ht(X,Y);for(const Z of Math.abs(Z0-old.z)<.01?[old.z]:[old.z,Z0]){p.x=old.x;p.y=old.y;p.z=old.z;if(Z!==Z0&&!p.fl&&!W.hit(X,Y,Z-.04,dimR(p)*.85,.03))continue;if(blocked(p,X,Y,Z))continue;place(p,{x:X,y:Y,z:Z,wl:null});if(passes(p)){p.on=1;p.gz=0;p.good=snap(p);return true}}}
    /* 附近都不行：到最近的空地站直 */p.pr=old.pr;const c=W.ctr(W.near(old.x,old.y));place(p,{x:c[0],y:c[1],z:W.ht(c[0],c[1]),wl:null,ps:0,a:old.a,pr:old.pr});p.on=1;p.gz=0;return true}
  S.enforce=enforce;
  let xT=0;const still=p=>p.spd<.05&&(p.on||p.wl||p.fl)&&!(p.bot&&p.br&&p.br.st!=='stay');
  function guard(dt){xT-=dt;if(xT>0)return;xT=.25;for(const p of S.P){if(p.role!=='h'||p.gone||!still(p))continue;const s=[p.x,p.y,p.z,p.a].map(x=>Math.round(x*100)).concat(p.ps,p.pr).join();if(s===p.sig)continue;p.sig=s;if(enforce(p)){p.tx=null;p.sig='';send({t:'fx',id:p.id,d:pack(p)});emit('fix',p)}}}

  /* ---- 這一格的骨頭 ---- */
  const G=new Float32Array(36);
  function body(p,dt,snap){
    if(p.pr>=0){const d=J.props[p.pr].dim;p.m=M.mul(M.T(p.x,p.y,p.z+(p.on||p.wl?p.gz:0)),M.RZ(p.a));p.mid=[p.x,p.y,p.z+d[2]*.5];p.air=!p.on||!!p.fl;p.sph=[];return}
    const mv=p.spd>.25&&!p.wl&&!p.fl,wk=mv||!p.on&&!p.wl,up=wk||p.role==='s'?gait(G,p.f,clamp(p.spd/1.3,.1,1),p.role==='s',wk):0,tg=wk||p.role==='s'?G:POSE[p.ps].p;if(mv)p.f+=dt*TAU*p.spd/(GAIT.cyc(GAIT.sp(clamp(p.spd/1.3,.1,1)))*LEG/.865*K);else if(p.role==='s'){G[8]=Math.sin(performance.now()*.002+p.id)*.03}
    const k=snap?1:1-Math.exp(-dt*(mv?32:11));let df=0;for(let i=0;i<36;i++){const d=tg[i]-p.P[i];df=Math.max(df,Math.abs(d));p.P[i]+=d*k}if(df<.002)p.P.set(tg);
    if(p.role==='s'){p.P[7]=lerp(p.P[7],-p.t*.0,.2);p.P[10]=-p.t*.6}
    const gh=mv||p.role==='s'||p.wl?0:-bnd(p.ps,0).lo[2]-(p.ps?.002:0);p.ph=snap||p.ph===undefined?gh:p.ph+(gh-p.ph)*k;p.dz=p.ph+(p.on?p.gz:0);bones(BJ,p.P,p.x,p.y,p.z+p.dz,p.a,p.B);
    /* 膝蓋彎的時候身體跟著降，踩地的那隻腳貼著地；騰空就浮起來 */if(mv){let lo=9;for(const i of[8,10])for(const x of[-.02,.1]){const o=i*16,y=i===8?.098:-.098;lo=Math.min(lo,p.B[o+2]*x+p.B[o+6]*y+p.B[o+10]*.005+p.B[o+14])}const d=p.z+p.dz+up*K-lo;p.dz+=d;for(let i=0;i<11;i++)p.B[i*16+14]+=d}
    p.sph=SPH.map(s=>[...xf(p.B,s[0],[s[1],s[2],s[3]]),s[4]*K]);const a=p.sph[1],b=p.sph[2];p.mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]}
  S.body=body;
  /* 畫面要的格式 */
  S.char=p=>({B:p.B,paint:p.paint,ref:p.ref||(p.ref=v.lum(p.mid,[0,0,0])),sph:p.sph,mid:p.mid,tint:p.tint,wet:clamp(p.wet*1.4,0,1),face:1});
  S.vis=p=>!p.gone;
  S.props=()=>{const L=orig.map(o=>({i:o.i,m:o.m,tint:o.tint}));for(const p of S.P)if(!p.gone&&p.pr>=0&&p.m)L.push({i:p.pr,m:p.m,air:p.air,tint:p.tint});return L};
  S.chars=(skip)=>S.P.filter(p=>!p.gone&&p.pr<0&&p!==skip).map(S.char);
  const others=p=>({props:S.props(),chars:S.P.filter(q=>q!==p&&!q.gone&&q.pr<0&&q.role==='h').map(S.char)});

  /* ---- 顏料：每一筆都是一個小陣列，連線時照樣傳 ---- */
  const r3=x=>Math.round(x*1000)/1000,run=(p,o)=>{const c=n=>[(n>>16)/255,(n>>8&255)/255,(n&255)/255];if(o[0]==='s')v.stroke(p.paint,{a:o.slice(1,4),b:o.slice(4,7),n:o.slice(7,10),r:o[10],c:c(o[11]),hard:o[12],o:1});else if(o[0]==='f')v.fill(p.paint,c(o[1]));else if(o[0]==='c')v.paintClear(p.paint);else if(o[0]==='e')v.stroke(p.paint,{a:o.slice(1,4),b:o.slice(1,4),n:o.slice(4,7),r:o[7],c:[0,0,0],hard:.35,o:1,erase:1});else if(o[0]==='b'){const sv=[p.x,p.y];v.camo(p.paint,S.char(p),o[1],others(p),o[2],o[3])}};
  let out=[];S.op=(p,o,quiet)=>{if(o[0]==='u'){let i=p.ops.length-1;while(i>=0&&p.ops[i][0]!=='g')i--;if(i<0)return false;p.ops.length=i;v.paintClear(p.paint);for(const q of p.ops)run(p,q)}else{if(o[0]!=='e')p.ops.push(o);run(p,o)}if(!quiet)out.push(o);return true};
  S.strokeOp=(a,b,n,rad,col,hard)=>['s',...a.map(r3),...b.map(r3),...n.map(r3),r3(rad),col,hard];
  S.recv=(id,l)=>{const p=by(id);if(p)for(const o of l)S.op(p,o,1)};

  /* ---- 噴水 ---- */
  S.eye=p=>[p.x,p.y,p.z+EYE+(p.on?p.gz:0)];
  const aim=(p,s=0)=>{const a=p.a+(R()-.5)*s,t=p.t+(R()-.5)*s;return[Math.cos(a)*Math.cos(t),Math.sin(a)*Math.cos(t),Math.sin(t)]};
  const boxHit=(p,o,d)=>{const e=.012+hyp(p.x-o[0],p.y-o[1])*.012,q=J.props[p.pr].dim.map(x=>x+e*2),c=Math.cos(-p.a),s=Math.sin(-p.a),X=o[0]-p.x,Y=o[1]-p.y,O=[X*c-Y*s,X*s+Y*c,o[2]-p.z],D=[d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]];let a=0,b=99;for(let i=0;i<3;i++){const lo=i<2?-q[i]/2:0,hi=i<2?q[i]/2:q[2],u=(lo-O[i])/(D[i]||1e-9),w=(hi-O[i])/(D[i]||1e-9);a=Math.max(a,Math.min(u,w));b=Math.min(b,Math.max(u,w))}return a<b?a:0};
  /* 噴一下：回傳打到哪、打到誰 */
  function spray(p){const o=S.eye(p);let best=null,who=null;const W0=v.ray(o,aim(p,.03),RNG);for(let k=0;k<5;k++){const d=aim(p,k?.10:.02),w=v.ray(o,d,RNG);let lim=w?w.t:RNG;for(const q of S.P){if(q.role!=='h'||q.gone)continue;const m=q.mid,L=(m[0]-o[0])*d[0]+(m[1]-o[1])*d[1]+(m[2]-o[2])*d[2];if(L<-.3||L>RNG+.5||hyp(m[0]-o[0]-d[0]*L,m[1]-o[1]-d[1]*L,m[2]-o[2]-d[2]*L)>(q.pr>=0?.95:.7*K))continue;if(q.pr>=0){const t=boxHit(q,o,d);if(t&&t<lim){lim=t;who=q;best={t,p:o.map((x,i)=>x+d[i]*t),n:d.map(x=>-x)}}}else{const h=v.hitBody(q.B,o,d);if(h&&h.t<lim){lim=h.t;who=q;best={t:h.t,p:o.map((x,i)=>x+d[i]*h.t),n:d.map(x=>-x),rp:h.p,rn:h.n}}else if(L>1&&L<lim+.05&&hyp(m[0]-o[0]-d[0]*L,m[1]-o[1]-d[1]*L,m[2]-o[2]-d[2]*L)<(p.wide?.055:.03)+L*(p.wide?.026:.018)){/* 遠的目標很小，差一點點也算噴到 */lim=L;who=q;best={t:L,p:m.slice(),n:d.map(x=>-x)}}}}if(who)break}
    return{who,h:best||W0,o}}
  /* 房主：噴到了 */
  function wetHit(q,b,rp,rn){if(q.gone||q.role!=='h'||S.ph!=='seek')return;q.wet+=.27;q.wetT=S.clk;if(rp){const o=['e',...rp.map(r3),...rn.map(r3),.16];S.op(q,o,1);send({t:'k',id:q.id,l:[o]})}emit('wet',q);send({t:'wt',id:q.id,w:r3(q.wet)});if(q.wet>=1)caught(q,b)}
  function caught(q,b){q.gone=1;q.cT=S.T-S.t;const p=by(b);q.at=snap(q);if(p){p.catch++;p.sc+=60}send({t:'c',id:q.id,by:b,s:q.at});emit('caught',{q,p});setTimeout(()=>{if(S.over||S.ph!=='seek')return;S.join(q);send({t:'j',id:q.id})},1600);if(!S.left())setTimeout(()=>{if(S.ph==='seek')phase('show')},1700)}
  /* 被抓到的人變成清潔員一起找 */
  S.join=q=>{if(!q.at)q.at=snap(q);q.role='s';q.gone=0;q.pr=-1;q.wl=null;q.fl=0;q.fu=1;q.wet=0;q.ps=0;q.lk=0;q.on=1;q.vz=0;q.ref=0;const c=W.ctr(W.home);q.x=c[0];q.y=c[1];q.z=W.ht(q.x,q.y);if(!q.ops0)q.ops0=q.ops;q.ops=[];if(!q.op0){q.op0=q.paint;q.paint=v.paintNew()}dress(q);q.br=null;emit('join',q)};
  /* 斷線回來的人：把整局現況打包給他；S.apply 用在剛開好的新一局上 */
  S.back=id=>{const p=by(id);if(p){p.bot=false;p.br=null;p.tx=null;p.nw=undefined;p.goal=null;p.left=0}};
  S.full=()=>{const L=[{t:'sn',ph:S.ph,v:r3(S.t),n0:S.n0,P:S.P.map(p=>({d:pack(p),ro:p.role,g:p.gone?1:0,at:p.at||0,ct:p.cT,w:r3(p.wet),c:p.catch,s:Math.round(p.sc),b:Math.round(p.bold)}))}];for(const p of S.P)[p.ops0||[],p.ops].forEach((o,z)=>{for(let i=0;i<o.length;i+=90)L.push({t:'so',id:p.id,z,l:o.slice(i,i+90)})});L.push({t:'sf'});return L};
  S.apply=(h,O)=>{for(const e of h.P){const p=by(e.d[0]);if(!p)continue;const ink=z=>{for(const m of O)if(m.id===p.id&&m.z===z)for(const o of m.l)S.op(p,o,1)};if(e.at&&!p.seek0){ink(0);if(e.ro==='s'){p.at=e.at;S.join(p)}}ink(1);if(e.at)p.at=e.at;unpack(p,e.d);p.a=e.d[4];p.t=e.d[5];if(p===S.me)p.tx=null;p.gone=e.g;p.cT=e.ct;p.wet=e.w;p.catch=e.c;p.sc=e.s;p.bold=e.b}if(h.ph!==S.ph)phase(h.ph,1);S.n0=h.n0;S.t=h.v;if(h.ph==='seek')force=Math.min(force,h.v)};
  const snap=p=>({x:p.x,y:p.y,z:p.z,a:p.a,ps:p.ps,wl:p.wl,pr:p.pr,P:Array.from(p.P,r3),gz:p.gz,on:p.on,fl:p.fl});
  S.keep=()=>{for(const p of S.P)if(p.role==='h'&&!p.at)p.at=snap(p)};

  /* 揭曉用：每個躲的人當時的樣子 */
  S.ghosts=()=>S.P.filter(p=>p.at&&!p.seek0).map(p=>{const q={...p,...p.at,role:'h',gone:0,spd:0,wet:0,ref:0,tint:null,P:Float32Array.from(p.at.P),B:new Float32Array(176),ph:undefined,paint:p.op0||p.paint,p,found:p.cT};if(q.pr<0&&!(q.ps===0))q.P.set(POSE[q.ps].p);body(q,.016,1);return q});
  /* ---- 階段 ---- */
  S.clk=0;function phase(ph,quiet){if(S.ph===ph&&S.clk>0)return;if(ph==='show')S.keep();S.ph=ph;S.T=S.t=cfg.times[ph]||999;S.first=1;if(ph==='seek'){for(const p of S.P){p.ref=0;p.mvT=-9;if(p.role==='s'&&p.bot)p.br=null}const n=hs().length;S.n0=n}
    if(ph==='show'&&host){const L=hs().filter(p=>!p.gone);for(const p of L)p.sc+=50;if(!L.length)for(const p of S.P)if(p.seek0)p.sc+=Math.round(S.t0left||0)}
    if(host&&!quiet)send({t:'ph',ph,sc:S.P.map(p=>[p.id,Math.round(p.sc),p.catch,Math.round(p.bold)])});emit('phase',ph)}
  S.phase=phase;
  S.sneeze=p=>{if(p.gone||p.role!=='h')return;p.snT=S.clk;/* 只有自己看得到自己抖一下：別人要用聽的找 */if(p===S.me)p.ach=.5;if(host&&S.ph==='seek')p.sc+=8;emit('sneeze',p);for(const q of S.P)if(q.role==='s'&&q.bot&&q.br)q.br.hear=[p.mid[0]+(R()-.5)*1.6,p.mid[1]+(R()-.5)*1.6,p.id]};

  /* ===== 電腦玩家 ===== */
  const LV=clamp(cfg.lv||0,0,10),sees=(e,q)=>W.los(e,q.mid)||(q.pr<0&&q.sph.length&&(W.los(e,q.sph[2].slice(0,3))||W.los(e,q.sph[0].slice(0,3))));
  function walk(p,D,dt,sp){const g=W.next(D,p.x,p.y),dx=g[0]-p.x,dy=g[1]-p.y,l=hyp(dx,dy),c=D[W.at(p.x,p.y)];if(l<.03||c<.5){p.spd=0;return true}const s=Math.min(l,sp*dt);p.spd=sp;p.wa=Math.atan2(dy,dx);const ox=p.x,oy=p.y;move(p,dx/l*s,dy/l*s,dt);if(hyp(p.x-ox,p.y-oy)<s*.2){p.stk=(p.stk||0)+dt;if(p.stk>.4){p.x=lerp(p.x,g[0],.3);p.y=lerp(p.y,g[1],.3);p.z=Math.max(p.z,W.ht(p.x,p.y));p.stk=0}}else p.stk=0;return false}
  /* 找一個躲的位置 */
  const free=(x,y,me,rad)=>S.P.every(q=>q===me||!q.goal||hyp(q.goal.x-x,q.goal.y-y)>rad);
  function spot(p){for(let n=0;n<120;n++){const k=W.FL[Math.floor(R()*W.FL.length)],[x,y]=W.ctr(k),z0=W.ht(x,y);if(!free(x,y,p,.8))continue;let b=null;for(let i=0;i<16;i++){const a=i*TAU/16,h=v.ray([x,y,z0+(prop?.5:.5*K)],[Math.cos(a),Math.sin(a),0],prop?1.1:.75);if(h&&Math.abs(h.n[2])<.3&&(!b||h.t<b.t))b=h}
      if(prop){if(!b&&R()<.75)continue;const L=types.filter(i=>J.props[i].dim[2]>.2),i=L[Math.floor(R()*L.length)],d=J.props[i].dim,rad=Math.min(.42,Math.max(d[0],d[1])*.5);let X=x,Y=y,a=R()*TAU;if(b){const na=Math.atan2(b.n[1],b.n[0]);X=b.p[0]+b.n[0]*(rad+.05);Y=b.p[1]+b.n[1]*(rad+.05);a=na+(R()-.5)*.5+Math.PI/2}if(W.hit(X,Y,z0,rad,d[2]*.9)||W.ht(X,Y)!==z0||orig.some(o=>hyp(o.x-X,o.y-Y)<rad+.2))continue;return{x:X,y:Y,z:z0,a,pr:i,k:W.near(X,Y),n:b&&b.n}}
      if(!b)continue;const nx=b.n[0],ny=b.n[1],l=hyp(nx,ny),na=Math.atan2(ny,nx),W1=[0,1,2,4,10,3,12],wall=LV>3&&R()<.12+LV*.03;let ps=W1[Math.floor(R()*W1.length)],a=na;const e=bnd(ps,a);const w=Math.max(nx*(nx>0?-e.lo[0]:-e.hi[0])+ny*(ny>0?-e.lo[1]:-e.hi[1]),.08*K)/l,X=b.p[0]+nx*(w+.01),Y=b.p[1]+ny*(w+.01);if(v.ray([X,Y,z0+.5*K],[nx/l,ny/l,0],1)||v.vox(Math.floor((X+nx/l*.08)*10),Math.floor((Y+ny/l*.08)*10),Math.round(z0*10)+1))continue;let z=z0;if(wall){z=z0+.4+R()*.9;const o=v.ray([X+nx*.1,Y+ny*.1,z+.5*K],[-nx/l,-ny/l,0],.7);if(!o||Math.abs(o.t-.1-w)>.12)z=z0}
      const d=1.1,eye=[X+nx/l*d,Y+ny/l*d,z0+EYE];const h=v.ray([X,Y,z+.8*K],[nx/l,ny/l,0],d);if(h){eye[0]=X+nx/l*(h.t-.1);eye[1]=Y+ny/l*(h.t-.1)}/* 從正面看過去要看得到人，不能卡進貨架或家具裡 */let bad=0;for(const q of[.15*K,.35*K,.55*K,.75*K])for(const o of[-.17*K,0,.17*K])if(q<e.hi[2]&&!bad){const sx=-ny/l*o,sy=nx/l*o;if(!W.los([eye[0]+sx,eye[1]+sy,z+q],[X+sx+nx*.02/l,Y+sy+ny*.02/l,z+q]))bad=1}if(bad)continue;return{x:X,y:Y,z,a,ps,wl:z>z0?[nx/l,ny/l]:null,eye,k:W.near(X,Y)}}
    const[x,y]=W.ctr(W.FL[Math.floor(R()*W.FL.length)]),z=W.ht(x,y);return{x,y,z,a:R()*TAU,ps:3,pr:prop?types[0]:-1,eye:[x+1.5,y,z+EYE],k:W.at(x,y)}}
  const ghost=(p,g)=>{const q={...p,x:g.x,y:g.y,z:g.z,a:g.a,ps:g.ps,wl:g.wl,pr:-1,on:1,gz:0,spd:0,P:POSE[g.ps].p.slice(),B:new Float32Array(176),ph:undefined,ref:0,role:'h'};body(q,.016,1);return q};
  const Q=()=>cfg.hq?cfg.hq+(R()-.5)*.1:clamp(.16+LV*.075+(R()-.5)*.16,.05,.95);
  function hider(p,dt){const b=p.br||(p.br={st:'plan',n:1+Math.floor(LV/2),best:null,wait:R()*1.2,sn:14+R()*25});b.wait-=dt;
    if(b.st==='plan'){if(b.wait>0)return;b.wait=.12;const g=spot(p);if(prop){b.best=g;b.n=0}else{g.q=Q();g.sd=Math.floor(R()*90);const q=ghost(p,g);const o=others(p);v.camo(p.paint,S.char(q),g.eye,o,g.q,g.sd);const c=v.contrast(g.eye,S.char(q),{...o,chars:[...o.chars]});v.paintClear(p.paint);g.c=c.k;if(!b.best||g.c<b.best.c)b.best=g;b.n--}if(b.n<=0){p.goal=b.best;b.D=W.field(b.best.k);b.st='go';if(prop&&R()<.6)b.early=1}}
    else if(b.st==='go'){const g=p.goal;if(b.early&&p.pr<0){p.pr=g.pr;emit('morph',p)}if(walk(p,b.D,dt,SPD*.95)){b.st='set';b.u=0;b.f=[p.x,p.y,p.z,p.a]}else p.a=wrap(p.a+wrap(p.wa-p.a)*Math.min(1,dt*9))}
    else if(b.st==='set'){const g=p.goal;b.u=Math.min(1,b.u+dt/(g.z?1.1:.45));const e=b.u*b.u*(3-2*b.u);p.x=lerp(b.f[0],g.x,e);p.y=lerp(b.f[1],g.y,e);p.z=lerp(b.f[2],g.z,e);p.a=wrap(b.f[3]+wrap(g.a-b.f[3])*e);p.spd=b.u<1?.5:0;p.on=1;if(b.u>=1){p.spd=0;p.gz=0;if(g.wl)p.wl=g.wl;if(prop){if(p.pr<0){p.pr=g.pr;emit('morph',p)}p.lk=1}else p.ps=g.ps;b.st='paint';b.wait=.7}}
    else if(b.st==='paint'){if(b.wait<0){b.st='stay';p.ref=0;if(!prop){const g=p.goal,o=['b',g.eye.map(r3),r3(g.q),g.sd];S.op(p,o,1);send({t:'k',id:p.id,l:[o]});emit('morph',p)}}}
    else{/* 躲好了：被噴到就跑 */if(S.ph==='seek'&&p.wet>.2&&!b.run&&R()<.5+LV*.04){b.run=1;const s=sk()[0];let bk=null,bd=-1;for(let i=0;i<14;i++){const k=W.FL[Math.floor(R()*W.FL.length)],c=W.ctr(k),d=hyp(c[0]-s.x,c[1]-s.y);if(d>bd){bd=d;bk=k}}b.D=W.field(bk);p.wl=null;p.fl=0;p.lk=0;emit('run',p)}
      if(b.run===1){if(walk(p,b.D,dt,SPD*1.02)){b.run=2;p.spd=0;if(!prop){p.goal=null}}else p.a=wrap(p.a+wrap(p.wa-p.a)*Math.min(1,dt*9));if(!p.on||p.z>0)move(p,0,0,dt)}
      if(S.ph==='seek'){b.sn-=dt;if(b.sn<0){b.sn=16+R()*26;S.sneeze(p);send({t:'sz',id:p.id})}}}}
  /* 當鬼的電腦：走走看看，覺得怪就靠近噴 */
  const BIG=cfg.sp>1?1.6:1,/* 大場地東西多，物品模式要多懷疑一點才抓得到 */skill=prop?(.46+LV*.06)*BIG:.85+LV*.09,TH=.28-LV*.016;
  function seeker(p,dt){const b=p.br||(p.br={sus:new Map(),chk:4,st:'roam',D:null,look:0,lt:0,seen:new Float32Array(W.fr.length),idle:6+R()*8,spT:0});const e=S.eye(p),turn=(a,sp=4.2)=>{p.a=wrap(p.a+clamp(wrap(a-p.a),-sp*dt,sp*dt))};
    b.chk-=dt;if(b.chk<=0){b.chk=.3;for(const k of W.FL){const c=W.ctr(k),dx=c[0]-p.x,dy=c[1]-p.y,d=hyp(dx,dy);if(d<3&&Math.abs(wrap(Math.atan2(dy,dx)-p.a))<.8)b.seen[k]=S.clk}
      let bestS=1,bq=null;const o=others(null);for(const q of hs()){if(q.gone)continue;const dx=q.mid[0]-p.x,dy=q.mid[1]-p.y,d=hyp(dx,dy,q.mid[2]-e[2]);let s=b.sus.get(q.id)||0;const vis=d<7.5&&Math.abs(wrap(Math.atan2(dy,dx)-p.a))<.75&&sees(e,q);if(vis){const w=clamp(1.7-d/3.2,.06,1.35),mv=S.clk-q.mvT<.35;let g;if(q.pr>=0||prop)g=(mv?.8:(.012+LV*.002)*w)+(q.pr<0?.6:0);else{const ch=o.chars.find(c=>c.B===q.B),c=ch?v.contrast(e,ch,o):{k:0};/* 走動時角度一直變，顏色一定對不準；所以正面（玩家自己看到的融入度）佔大部分 */if(!(q.kfT>S.clk-6)||q.mvT>q.kfT){q.kfT=S.clk;q.kf=S.blend(q,S.view(q))}c.k=q.kf*.7+c.k*.3;q.lk_=c.k;g=Math.pow(Math.max(0,c.k-TH),1.4)*.5*w+(mv?.5*w:0)}s+=g*skill*(q.wet>.05?3:1)}else s=Math.max(0,s-.035);b.sus.set(q.id,s);if(s>bestS){bestS=s;bq=q}}
      if(bq&&(b.tq!==bq||b.st!=='go')){b.tq=bq;b.st='go';b.D=W.field(W.near(bq.x,bq.y));b.fT=0;b.sT=0;b.pt=null;emit('sus',{p,q:bq})}
      if(b.st==='go'&&b.tq&&S.clk-b.tq.mvT<.6&&!b.pt)b.D=W.field(W.near(b.tq.x,b.tq.y))}
    if(b.hear&&b.st!=='go'){b.D=W.field(W.near(b.hear[0],b.hear[1]));b.st='hear';b.lk=[b.hear[0],b.hear[1]];const s=b.sus.get(b.hear[2])||0;b.sus.set(b.hear[2],s+.12*skill);b.hear=null;b.lt=0}
    p.sp=0;if(p.fl&&b.st!=='go')S.fly(p,0);if(!p.fl&&!p.on)move(p,0,0,dt);
    if(b.st==='go'){const q=b.tq,m=b.pt||q.mid,d=hyp(m[0]-p.x,m[1]-p.y),l=b.pt?W.los(e,m)||d<.5:sees(e,q);if(!b.pt&&(!q||q.gone)){b.st='roam';b.D=null;return}b.fT+=dt;const ta=Math.atan2(m[1]-p.y,m[0]-p.x),tt=Math.atan2(m[2]-e[2],d);p.t=lerp(p.t,tt,Math.min(1,dt*6));
      /* 人在高處、下面看不到或太高：飛上去抓 */const hi=m[2]-e[2];if(!p.fl&&!b.pt&&hi>.45&&fuel(p)>.5&&d<1.3&&(!l||hi>1.3))S.fly(p,1);
      if(p.fl){const z=clamp(hi-.05,-1,1),s=SPD*.9*dt,g=d>.7?s/d:0;move(p,(m[0]-p.x)*g,(m[1]-p.y)*g,dt,0,Math.abs(z)>.08?Math.sign(z)*s*.9:0);p.spd=.1;b.fT-=dt*.5}
      if(d<.9&&l&&(!p.fl||Math.abs(hi)<1.2)){p.spd=0;turn(ta,3.4+LV*.25);if(Math.abs(wrap(ta-p.a))<.14&&p.soap>.03){p.sp=1;b.sT+=dt}if(b.sT>(b.pt?.55:2.2)){b.st='roam';b.D=null;if(b.pt)b.pt=null;else b.sus.set(q.id,.35)}}
      else if(p.fl)turn(ta,5);else{if(walk(p,b.D,dt,SPD*1.0)&&!l){b.st='roam';b.D=null;b.pt=null;if(q)b.sus.set(q.id,.4);return}turn(p.wa===undefined?ta:l?ta:p.wa,5)}
      if(b.fT>9){b.st='roam';b.D=null;if(q)b.sus.set(q.id,.3);b.pt=null}return}
    /* 閒晃：去很久沒看的地方；偶爾懷疑一件普通的東西 */
    b.idle-=dt;if(b.idle<0&&b.st==='roam'){b.idle=prop?(4+R()*5-LV*.2)/BIG:7+R()*9;const L=[...orig,...(prop?deco:[]),...(prop?hs().filter(q=>q.pr>=0&&!q.gone).map(q=>({x:q.x,y:q.y,z:q.z,i:q.pr,q})):[])].filter(o=>{const d=hyp(o.x-p.x,o.y-p.y);return d<3.5&&d>.8&&W.los(e,[o.x,o.y,o.z+J.props[o.i].dim[2]+.06])});if(L.length&&R()<(prop?.8:.35)){const o=L[Math.floor(R()*L.length)];b.pt=o.q?null:[o.x,o.y,o.z+J.props[o.i].dim[2]*.5];b.st='go';b.tq=o.q||null;b.fT=0;b.sT=0;b.D=W.field(W.near(o.x,o.y));return}}
    if(!b.D){let bk=W.home,bs=-1e9;for(let i=0;i<26;i++){const k=W.FL[Math.floor(R()*W.FL.length)],c=W.ctr(k),d=hyp(c[0]-p.x,c[1]-p.y),s=S.clk-(b.seen[k]||-30)-Math.abs(d-3)*3+R()*9;if(s>bs){bs=s;bk=k}}b.D=W.field(bk);b.st=b.st==='hear'?'hear':'roam';b.lt=0}
    if(b.lt>0){p.spd=0;b.lt-=dt;turn(b.la,1.9);p.t=lerp(p.t,b.tt||0,Math.min(1,dt*2));if(b.lt<=0&&--b.ln>0){b.lt=.8+R()*.6;b.la=p.a+(R()<.5?-1:1)*(.7+R()*.9);b.tt=(R()-.6)*.5}else if(b.lt<=0){b.D=null;b.st='roam'}}
    else if(walk(p,b.D,dt,SPD*.95)){b.ln=2+Math.floor(R()*2);b.lt=1;b.la=b.st==='hear'?Math.atan2(b.lk[1]-p.y,b.lk[0]-p.x):p.a+(R()-.5)*2.4;b.tt=-.1}
    else{turn(p.wa+Math.sin(S.clk*1.1+p.id)*.55,3.2);p.t=lerp(p.t,-.08,Math.min(1,dt*2))}}

  /* ---- 每一格 ---- */
  let nT=0,zT=0,bT=0,spT=0,last='',force=30;
  const pack=p=>[p.id,r3(p.x),r3(p.y),r3(p.z),r3(p.a),r3(p.t),p.ps,p.wl?p.wl.map(r3):0,p.pr,r3(p.spd),(p.on?1:0)|(p.sp?2:0)|(p.lk?4:0)|(p.fl?8:0),r3(p.gz)];
  const unpack=(p,d)=>{p.tx=[d[1],d[2],d[3],d[4],d[5]];if(hyp(p.x-d[1],p.y-d[2],p.z-d[3])>1.6||p.nw===undefined){p.x=d[1];p.y=d[2];p.z=d[3];p.a=d[4];p.nw=1}const s=p.sp;if(d[9]>.05)p.mvT=S.clk;p.ps=clamp(d[6]|0,0,POSE.length-1);p.wl=d[7]||null;if(p.pr!==d[8]){p.pr=clamp(d[8]|0,-1,J.props.length-1);p.ref=0;emit('morph',p)}p.spd=d[9];p.on=d[10]&1;p.sp=d[10]>>1&1;p.lk=d[10]>>2&1;p.fl=d[10]>>3&1;p.gz=d[11]};
  S.msg=(m,from)=>{if(m.t==='p'&&host){const p=by(from);if(p&&!p.gone&&Array.isArray(m.d)){m.d[0]=p.id;unpack(p,m.d)}}
    else if(m.t==='q'&&!host){for(const d of m.l){const p=by(d[0]);if(p&&p!==S.me)unpack(p,d)}}
    else if(m.t==='k'){const id=host?from:m.id;if(id!==cfg.me||m.l[0]&&m.l[0][0]==='e')S.recv(id,m.l.slice(0,400));if(host)send({t:'k',id:from,l:m.l,x:from})}
    else if(m.t==='h'&&host){const q=by(m.id),p=by(from);if(q&&p&&p.role==='s'&&hyp(q.x-p.x,q.y-p.y)<RNG+1.2)wetHit(q,from,m.p,m.n)}
    else if(m.t==='fx'&&!host){const p=by(m.id);if(p&&p===S.me&&!p.gone){const d=m.d;p.x=d[1];p.y=d[2];p.z=d[3];p.a=d[4];p.ps=clamp(d[6]|0,0,POSE.length-1);p.wl=d[7]||null;p.pr=clamp(d[8]|0,-1,J.props.length-1);p.gz=d[11];p.vz=0;p.on=1;p.tx=null;emit('fix',p)}}
    else if(m.t==='wt'&&!host){const q=by(m.id);if(q){q.wet=m.w;q.wetT=S.clk;emit('wet',q)}}
    else if(m.t==='c'&&!host){const q=by(m.id);if(q){q.gone=1;q.cT=S.T-S.t;q.at=m.s;const p=by(m.by);if(p)p.catch++;emit('caught',{q,p})}}
    else if(m.t==='j'&&!host){const q=by(m.id);if(q)S.join(q)}
    else if(m.t==='sz'){const id=host?from:m.id,p=by(id);if(p&&p!==S.me){if(S.clk-(p.snT||-9)>1)S.sneeze(p);if(host)send({t:'sz',id})}}
    else if(m.t==='z'&&!host){S.t=m.v;for(const[i,s,c,b]of m.sc){const p=by(i);if(p){p.sc=s;p.catch=c;p.bold=b}}}
    else if(m.t==='ph'&&!host){for(const[i,s,c,b]of m.sc||[]){const p=by(i);if(p){p.sc=s;p.catch=c;p.bold=b}}phase(m.ph)}};
  S.gone=id=>{const p=by(id);if(!p)return;if(host){/* 斷線的人：讓電腦接手 */p.bot=true;p.br=p.role==='s'?null:{st:'stay',sn:20};p.tx=null;emit('left',p)}else p.left=1};
  S.step=(dt,ctl)=>{dt=Math.min(dt,.05);S.clk+=dt;S.t-=dt;const me=S.me,run=S.ph==='hide'||S.ph==='seek';
    if(host&&S.t<=0&&run){S.t0left=0;phase(S.ph==='hide'?'seek':'show')}
    if(S.t<0)S.t=0;
    /* 自己 */if(me&&!me.gone&&run&&ctl){const still=me.role==='s'&&S.ph==='hide';if(!still){const w=hyp(ctl.x,ctl.y);if(me.fl&&me.role==='h'&&S.ph==='seek'&&(w>.06||ctl.jump)){S.fly(me,0);emit('drop',me)}if(w>.06||ctl.jump||!me.on||(me.wl||me.fl)&&ctl.up){if(me.lk)me.lk=0;const s=SPD*(me.role==='s'?1.12:1)*(me.wl?.55:1)*dt;me.spd=me.wl?0:Math.min(1,w)*SPD;move(me,ctl.x*s,ctl.y*s,dt,ctl.jump,me.wl||me.fl?(ctl.up||0)*s:0);if(me.fl&&ctl.up){me.mvT=S.clk;me.ref=0}if(w>.06&&me.role==='h'&&!me.wl&&me.pr<0)me.a=wrap(me.a+wrap(Math.atan2(ctl.y,ctl.x)-me.a)*Math.min(1,dt*12));if(w>.06){me.mvT=S.clk;me.ref=0}}else{me.spd=0;if(!me.wl)move(me,0,0,dt)}}else me.spd=0;
      if(me.role==='s'){me.a=ctl.a;me.t=ctl.t;me.sp=ctl.spray&&S.ph==='seek'&&me.soap>0?1:0}}
    /* 電腦 */if(host&&run)for(const p of S.P){if(!p.bot||p.gone)continue;if(p.role==='h')hider(p,dt);else if(S.ph==='seek')seeker(p,dt);else p.spd=0;if(p.spd>.05)p.mvT=S.clk}
    /* 別台手機的人：補間 */for(const p of S.P)if(p.tx&&p!==me&&!p.bot||p.tx&&!host&&p!==me){const k=1-Math.exp(-dt*13),t=p.tx;p.x+=(t[0]-p.x)*k;p.y+=(t[1]-p.y)*k;p.z+=(t[2]-p.z)*k;p.a=wrap(p.a+wrap(t[3]-p.a)*k);p.t+=(t[4]-p.t)*k}
    for(const p of S.P){if(p.role==='s'&&(p===me||host&&p.bot)){/* 找人的飛行體力：一次最多飛 FLY 秒，落地 6 秒回滿 */if(p.fl){p.fu=Math.max(0,fuel(p)-dt/FLY);if(p.fu<=0||S.ph!=='seek'){S.fly(p,0);emit('tired',p)}}else if(p.on)p.fu=Math.min(1,fuel(p)+dt/6);if(p.sp)p.soap=Math.max(0,p.soap-dt/6.5);else p.soap=Math.min(1,p.soap+dt/16);if(p.soap<=0)p.sp=0}if(p.role==='h'&&S.clk-(p.wetT||0)>1.2)p.wet=Math.max(0,p.wet-dt*.12);if(p.ach>0)p.ach-=dt;if(!p.gone)body(p,dt)}
    /* 躲好開始找以後，房主檢查每個人露出夠不夠 */if(host&&S.ph==='seek')guard(dt);
    /* 噴水 */spT-=dt;if(spT<=0&&S.ph==='seek'){spT=.1;for(const p of S.P){if(!p.sp||p.gone||p.role!=='s')continue;const s=spray(p);emit('spray',{p,...s});if(s.who&&(p===me||host&&p.bot)){if(host)wetHit(s.who,p.id,s.h.rp,s.h.rn);else send({t:'h',id:s.who.id,p:s.h.rp&&s.h.rp.map(r3),n:s.h.rn&&s.h.rn.map(r3)})}}}
    /* 分數：活越久越高；鬼就在旁邊還沒被發現，加倍 */if(host&&S.ph==='seek'){bT-=dt;if(bT<=0){bT=.25;for(const q of hs()){if(q.gone)continue;q.sc+=.25;let near=0;for(const p of sk()){if(p.gone)continue;const dx=q.mid[0]-p.x,dy=q.mid[1]-p.y,d=hyp(dx,dy,q.mid[2]-p.z-EYE);if(d<1.8&&Math.abs(wrap(Math.atan2(dy,dx)-p.a))<.6&&sees(S.eye(p),q))near=1}q.near=near;if(near){q.sc+=.9;q.bold+=.25}}}
      if(S.left())S.t0left=S.t;/* 最後 30 秒大家忍不住打噴嚏 */if(S.t<force&&S.left()){force-=14;for(const q of hs())if(!q.gone){S.sneeze(q);send({t:'sz',id:q.id})}}}
    /* 送出去 */if(cfg.send){nT-=dt;if(nT<=0){nT=.08;if(host)send({t:'q',l:S.P.filter(p=>!p.gone).map(pack)});else if(me&&!me.gone){const d=pack(me),s=JSON.stringify(d);if(s!==last||(me.kp=(me.kp||0)+1)>8){last=s;me.kp=0;send({t:'p',d})}}if(out.length&&me){send({t:'k',id:me.id,l:out.splice(0,120)})}}
      if(host){zT-=dt;if(zT<=0){zT=1;send({t:'z',v:r3(S.t),sc:S.P.map(p=>[p.id,Math.round(p.sc),p.catch,Math.round(p.bold)])})}}}else out.length=0};
  /* 目前從那邊看過來多明顯（0~100 的融入度） */
  S.blend=(p,eye)=>{const o={props:S.props(),chars:S.chars()},ch=o.chars.find(c=>c.B===p.B);if(!ch)return 1;/* 只看自己和場景，別人剛好擋在前面不算 */o.chars=[ch];return v.contrast(eye,ch,o).k};
  S.view=(p,far=1.1)=>{/* 最可能被看到的方向：身體前方空的那邊，眼睛在清潔員的高度；沿著看得到的那條線退，才不會退到家具後面 */const f=p.wl||[Math.cos(p.a),Math.sin(p.a)],zt=EYE+W.ht(p.x,p.y)-p.mid[2];let b=null;for(const da of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,3.1]){const a=Math.atan2(f[1],f[0])+da,l=hyp(far,zt),d=[Math.cos(a)*far/l,Math.sin(a)*far/l,zt/l],h=v.ray(p.mid,d,l),t=h?Math.max(h.t*.5,h.t-.05):l;if(!b||t>b.t+.25)b={t,d};if(t>far*.7)break}return p.mid.map((x,i)=>x+b.d[i]*b.t)};
  S.free=()=>{S.over=true;for(const p of S.P){v.paintFree(p.paint);v.paintFree(p.op0)}v.setOff&&v.setOff([])};
  S.bones=(P,x,y,z,a)=>bones(BJ,P,x,y,z,a);S.move=move;S.dress=dress;S.wetHit=wetHit;S.ghost=ghost;S.spot=spot;S.others=others;S.bnd=bnd;
  for(const p of S.P){body(p,.016,1)}return S}
return{FLY,SHOW,POSE,radOf,Match,World,bones,EYE,wrap}})();
