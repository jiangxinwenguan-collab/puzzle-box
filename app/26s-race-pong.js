/* ===== 旋風桌球：一對一 3D 桌球 ===== */
(()=>{const {V,M,mb,rgb,lerp,sm,ENV,TAU,T2,pill,rbtn,Msg}=RK,TW=1.52,TL=2.74,TY=1.52,BR=.085,G=12.5,OZ=-3.35,SC=2.5;
/* 對手：t 種類、hb 習慣、wk 弱點（0 短球 1 遠角 2 追身 3 下旋 4 側旋 5 快球）、sk 絕技 */
const OP=[{n:'胖達',t:'bear',f:'#ffffff',c:'#3a4a8a',c2:'#2a2a36',hb:'力氣大，老是往你左手邊打',wk:0,wt:'腳步慢，怕短球',sk:0,pw:.2,sp:-.9,k:0},
 {n:'咪嚕',t:'cat',f:'#ffb060',c:'#ff7a3a',c2:'#5a3424',hb:'腳很快，愛打大角度',wk:2,wt:'打她正中間會手忙腳亂',sk:3,pw:0,sp:.9,k:1},
 {n:'呱呱',t:'frog',f:'#7ae07a',c:'#2a9a6a',c2:'#1c4a3a',hb:'看到高球一定跳殺',wk:3,wt:'接不好下旋球',sk:0,pw:.12,sp:.2,k:2},
 {n:'企丸',t:'penguin',f:'#2c3a60',c:'#3a7ae0',c2:'#1c2a50',hb:'愛用下旋球慢慢磨',wk:5,wt:'怕又快又重的球',sk:2,pw:-.2,sp:.1,k:3},
 {n:'兔莉',t:'rabbit',f:'#fff0f6',c:'#ff6aa8',c2:'#8a3a6a',hb:'球會轉彎，落地往旁邊跑',wk:1,wt:'兩邊大角度跑不到',sk:3,pw:0,sp:0,k:4},
 {n:'鐵罐',t:'robot',f:'#c8d2e4',c:'#5a6a8a',c2:'#3a4458',hb:'一左一右，照順序打',wk:4,wt:'算不出側旋的落點',sk:1,pw:.08,sp:.4,k:5},
 {n:'狐小刀',t:'fox',f:'#f08a3a',c:'#7a3ae0',c2:'#2a1c4a',hb:'連打幾拍就突然放短球',wk:5,wt:'怕又快又重的球',sk:1,pw:0,sp:.5,k:6},
 {n:'無尾阿寶',t:'koala',f:'#a8b4c4',c:'#4ab88a',c2:'#3a4a5a',hb:'守得很穩，等你失誤',wk:0,wt:'懶得往前跑，怕短球',sk:2,pw:-.12,sp:-.3,k:3},
 {n:'獅達',t:'lion',f:'#ffcf6a',c:'#e83a3a',c2:'#2a2028',hb:'什麼都會，越後面越兇',wk:3,wt:'急著進攻，下旋容易打掛網',sk:0,pw:.16,sp:.5,k:7}];
/* 絕技 */
const SKL=[{n:'烈焰球',c:'#ff7a3a',d:'超快又不會掛網'},{n:'分身球',c:'#b07aff',d:'三顆球，只有一顆是真的'},{n:'急停球',c:'#5ae0ff',d:'過網就停，對手撲空'},{n:'彎月球',c:'#ffd35a',d:'大弧線，落地再轉彎'}];
/* 球拍 sp 速度、sn 旋轉、ct 控制 */
const RK4=[{n:'晨光直拍',c:'#e83a3a',c2:'#2a2e40',un:0,a:[3,3,3],d:'三項平均，最好上手'},{n:'疾風快攻',c:'#3a8aff',c2:'#ffd35a',un:4,a:[5,2,2],d:'球速最快，要打得準'},{n:'漩渦膠皮',c:'#8a4ae0',c2:'#5ae0a0',un:12,a:[3,5,2],d:'旋轉最強，落地拐得兇'},{n:'磐石守護',c:'#2a9a6a',c2:'#ffe9c0',un:25,a:[2,3,5],d:'拍面大，不容易漏接'}];
/* 球桌：0 標準 1 圓桌 2 會移動的洞 3 會升降的網 4 彈力柱 5 冰面 */
const TB=['標準球桌','圓桌','黑洞桌','升降網','彈力柱','冰面桌'];
/* 世界排名：199 位電腦選手，名次＝實力；gate 名次是三戰兩勝的門神 */
const NP=199,PN=['快手','鐵拍','小','阿','老','閃電','迷糊','冷面','愛笑','左手','夜貓','飛毛腿','大力','慢半拍','鐵壁','旋風'],GATE=[150,100,50,20,10,1],hue=['#e8553a','#3a7ae0','#2a9a6a','#8a4ae0','#e0a02a','#e05a9a','#2a9ab8','#5a6a8a'];
const pro=r=>{if(r===1)return{...OP[8],n:'獅達',id:1};const q=rng(r*37+5),o=OP[(r*5+Math.floor(r/8))%8];return{...o,n:GATE.includes(r)?'門神'+o.n.slice(-2):PN[Math.floor(q()*PN.length)]+o.n.slice(-2),c:hue[Math.floor(q()*8)],id:r}};
const lvR=r=>clamp(.03+.97*Math.pow((NP+1-r)/NP,1.25),0,1);
/* 巡迴賽十站：b 球桌、un 需要的名次、lv 強度 */
const EV=[['草原公開賽',0,200],['海岸盃',1,180],['峽谷大獎賽',0,160],['雪嶺冰上賽',5,140],['霓虹夜場',2,115],['熔岩爭霸',4,90],['甜點邀請賽',1,65],['古都大師賽',3,40],['森林名人賽',2,20],['星際總決賽',5,8]].map((a,i)=>({n:a[0],b:a[1],un:a[2],lv:.05+.09*i}));
let PD=null;const pd=()=>PD||(PD=Object.assign({r:NP+1,w:0,l:0,st:0,bs:0,ls:0,ev:{},day:{}},RK.opt('pong','tour',0)||{})),pdS=()=>RK.setOpt('pong','tour',pd());
/* 下一批可以挑戰的人：穩、搏、大躍進 */
const near=()=>{const R=pd().r;if(R<=1)return[2,3,4].map(r=>r);const o=[...new Set([Math.max(1,R-3),Math.max(1,R-9),Math.max(1,R-20)])];const g=GATE.find(x=>x<R&&x>=o[o.length-1]);if(g)o[o.findIndex(x=>x<=g)]=g;return[...new Set(o)].filter(x=>GATE.every(q=>!(q<R&&x<q)))};
const icon='<rect x="6" y="6" width="64" height="64" rx="10" fill="#1f5a8a"/><path d="M6 44l64-14v40H6z" fill="#2a7ab8"/><path d="M6 46l64-14" stroke="#fff" stroke-width="3"/><g transform="rotate(-32 32 36)"><rect x="28" y="50" width="8" height="18" rx="3" fill="#c89058" stroke="#1a1430" stroke-width="2"/><ellipse cx="32" cy="36" rx="16" ry="18" fill="#e83a3a" stroke="#1a1430" stroke-width="2.5"/><path d="M20 46q12 7 24 0" stroke="#1a1430" stroke-width="2.5" fill="none"/></g><circle cx="58" cy="20" r="6.5" fill="#ffb84a" stroke="#1a1430" stroke-width="2"/><path d="M40 10q8 1 12 5M44 24l7-2" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/>';
/* ---- 場地 ---- */
function hall(th,ti,n){const R=rng(n*17+5),g=mb(),P=mb();const z0=10,far=RC.PROP;
  /* 外圍地面、木平台 */g.mat(th.gm);for(let i=-9;i<9;i++)for(let j=-9;j<5;j++)g.quad([i*8,-.5,j*8],[i*8,-.5,j*8+8],[i*8+8,-.5,j*8+8],[i*8+8,-.5,j*8],shade(th.g,((i*7+j*5)%3)*.03),[0,1,0]);
  g.mat(8);for(let i=0;i<17;i++)g.box(-6.8+i*.85,-.25,-.5,.83,.5,17,shade(th.neon?'#4a4470':th.lava?'#6a4a40':'#c8935c',((i*5)%4-1.5)*.05));
  g.mat(0).box(0,.012,-.5,9.6,.025,13,shade(th.ka,-.3)).box(0,.02,-.5,9.2,.025,12.6,shade(th.neon?'#2a2a6a':'#2f7a68',0));[[0,-6.7,9,.08],[0,5.7,9,.08]].forEach(([x,z,w,d])=>g.box(x,.036,z,w,.01,d,'#ffffff'));[-4.5,4.5].forEach(x=>g.box(x,.036,-.5,.08,.01,12.4,'#ffffff'));
  /* 地上的場館標誌 */{const lz=4.35,ry=.04,w='#ffffff';g.mat(0).lathe(0,ry,lz,[[1.02,0],[.94,0]],w,40).lathe(0,ry,lz,[[.8,0],[1e-3,0]],shade(th.ka,.05),36);g.at(M.ch(M.T(0,ry+.012,lz),M.R([0,1,0],.55)));g.lathe(0,0,-.12,[[.42,0],[1e-3,0]],w,26).box(0,0,.42,.16,.01,.46,w);g.id();for(const s of[-1,1])for(let i=0;i<4;i++)g.box(s*(1.5+i*.42),ry,lz,.22,.01,.5-i*.09,shade(th.ka,.12))}
  /* 圍板：印著圖樣 */for(let i=0;i<7;i++){const x=-6+i*2,cc=[th.ka,'#24365e',th.ka,'#ffffff',th.ka,'#24365e',th.ka][i];g.mat(0).box(x,.5,-8.1,1.92,1,.14,cc).box(x,.5,-8.0,1.4,.12,.05,i===3?th.ka:'#ffffff').box(x,.72,-8.0,.9,.1,.05,i===3?th.ka:'#ffd35a').box(x,.03,-8.1,1.98,.1,.4,'#2a3044')}
  [-1,1].forEach(s=>{for(let i=0;i<7;i++){const z=-7+i*2.1;g.mat(0).box(s*6.7,.5,z,.14,1,2,i%2?'#24365e':th.ka).box(s*6.62,.5,z,.05,.12,1.4,'#ffffff')}});
  /* 看台與觀眾 */P.at(M.T(0,-.3,-11.2));RC.stand(P,R);[-1,1].forEach(s=>{P.at(M.ch(M.T(s*11,-.3,-4),M.R([0,1,0],-s*1.15)));RC.stand(P,R)});P.id();
  /* 記分大螢幕 */g.mat(7).box(0,6.4,-15.6,7.2,3.3,.4,'#22283c').box(-3.2,2.6,-15.7,.35,6,.35,'#5a6478').box(3.2,2.6,-15.7,.35,6,.35,'#5a6478');g.mat(4).box(0,6.4,-15.36,6.7,2.8,.04,'#12264a');
  /* 燈架 */[-1,1].forEach(s=>{g.mat(7).cyl(s*7.4,4.6,-7.5,.12,10,'#8a92a8','y',.09,8).box(s*7.1,9.6,-7.4,2,.9,.3,'#2a3044');g.mat(4);for(let i=0;i<4;i++)g.ball(s*7.1-.7+i*.46,9.6,-7.2,.18,.18,.09,'#fff8dc',9)});
  /* 三角旗 */const FC=[th.ka,'#ffffff','#ffd35a','#4ac8ff'];for(let i=0;i<22;i++){const u=i/22,x=-7.2+u*14.4,y=8.8-Math.sin(u*Math.PI)*1.5,x2=x+.62,y2=8.8-Math.sin((i+1)/22*Math.PI)*1.5;P.mat(0).tri([x,y,-7.6],[(x+x2)/2,y-.75,-7.6],[x2,y2,-7.6],FC[i%4],[0,.2,1]).tri([x,y,-7.6],[x2,y2,-7.6],[(x+x2)/2,y-.75,-7.6],FC[i%4],[0,.2,-1])}
  /* 遠處景物 */const bigP={tower:1,mesa:1,barn:1,cabin:1,pagoda:1,windmill:1,light:1,rocket:1,cake:1,dome:1,hut:1};for(let i=0;i<34;i++){const a=-Math.PI*(.06+.88*R()),nm=th.props[Math.floor(R()*th.props.length)];if(nm==='boat')continue;const d=(bigP[nm]?30:22)+R()*24,x=Math.cos(a)*d,z=Math.sin(a)*d-6;P.at(M.ch(M.T(x,-.6,z),M.R([0,1,0],R()*6),M.S(1+R()*.5)));far[nm](P,R)}P.id();
  /* 裁判桌與毛巾籃 */g.mat(8).box(-5.4,.6,-1,.9,1.2,1.8,'#8a5a34').box(-5.4,1.24,-1,1.1,.1,2,'#e8c890');g.mat(0).box(-5.3,1.45,-1.3,.3,.32,.5,'#ffffff').ball(-5.3,1.4,-.5,.1,.1,.1,'#ffb84a',9);g.mat(8).lathe(5.3,0,2.4,[[.4,0],[.5,.7],[.44,.7]],'#a87848',12);g.mat(0).ball(5.3,.7,2.4,.42,.16,.42,'#ffffff',11);
  return[g,P]}
function table(k,th){const B=mb(),c=['#1f6ab0','#7a3aa8','#2a2a5a','#1a7a68','#b84a3a','#a8dcf4'][k],w='#ffffff',e=k===5?'#5aa8d8':'#e8f0ff';
  if(k===1){B.mat(0);const N=36;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,p=q=>[Math.cos(q)*TW*1.12,0,Math.sin(q)*TL],A=p(a),C=p(b);B.tri([0,TY,0],[C[0],TY,C[2]],[A[0],TY,A[2]],c,[0,1,0]);const m=(q,s)=>[q[0]*s,TY+.004,q[2]*s];B.quad(m(A,.955),m(C,.955),m(C,1),m(A,1),w,[0,1,0]);B.quad([A[0],TY-.14,A[2]],[A[0],TY,A[2]],[C[0],TY,C[2]],[C[0],TY-.14,C[2]],shade(c,-.3),V.nrm([A[0]+C[0],0,A[2]+C[2]]))}}
  else{B.mat(k===5?7:0).box(0,TY-.07,0,TW*2,.14,TL*2,c);B.mat(0);[-1,1].forEach(s=>B.box(s*(TW-.03),TY+.003,0,.06,.006,TL*2,w).box(0,TY+.003,s*(TL-.03),TW*2,.006,.06,w));B.box(0,TY-.17,0,TW*1.9,.08,TL*1.94,shade(c,-.4))}
  B.mat(0).box(0,TY+.004,0,.026,.006,TL*1.98,e);
  /* 腳架、輪子 */B.mat(7);[-1,1].forEach(s=>[-1,1].forEach(q=>B.box(s*1.1,.72,q*1.75,.1,1.4,.1,'#3a4256').cyl(s*1.1,.07,q*1.75,.09,.07,'#1a1c28','x',undefined,10)));[-1.75,1.75].forEach(z=>B.box(0,.35,z,2.2,.08,.08,'#5a6478'));B.box(0,.9,0,.08,.08,3.6,'#5a6478');return B}
function net(){const B=mb(),W=TW+.28;B.mat(7);[-1,1].forEach(s=>B.box(s*W,TY+.13,0,.07,.42,.07,'#2a3044').box(s*W,TY-.1,0,.1,.12,.16,'#ff5a4a'));B.mat(0);for(let i=0;i<=40;i++)B.box(-W+i*W/20,TY+.15,0,.008,.3,.008,'#1c2438');for(let i=0;i<5;i++)B.box(0,TY+.03+i*.055,0,W*2,.008,.008,'#1c2438');B.box(0,TY+.3,0,W*2,.036,.024,'#ffffff');return B}
function bat(c,c2){const B=mb();B.mat(0);const m=B.m0;B.at(M.ch(m,M.R([1,0,0],Math.PI/2)));const r=.3;B.lathe(0,0,0,[[1e-3,-.05],[r,-.05],[r*1.03,-.035],[r*1.03,-.012]],'#1c1e2a',26,1).lathe(0,0,0,[[r*1.05,-.014],[r*1.05,.014]],'#e8c890',26,1).lathe(0,0,0,[[r*1.03,.012],[r*1.03,.035],[r,.05],[1e-3,.05]],c,26,1);B.at(m);B.mat(8).box(0,-.4,0,.1,.3,.075,'#c89058',1.3,1).box(0,-.27,0,.2,.1,.07,'#d8a468',1.5,1);B.mat(0).box(0,-.5,0,.115,.05,.09,c2);return B}
const PG={id:'pong',wing:'sandbox',cat:'act',endless:true,hubBack:'回排名榜',name:'旋風桌球',color:'#3aa0e8',
 desc:'一對一 3D 桌球。手指拖著球拍跑，球來的時候往上滑就擊球：滑越快球越重，往左右斜著滑可以打角度，往下拉是下旋球。擊球後再往旁邊拖一下，球會帶側旋。每位對手都有習慣和弱點。連續對打會累積氣勢，集滿可以放絕技。沒有關卡：從世界排名第 200 名開始往上打，挑一個對手，贏了就搶走他的名次；十站巡迴賽各有不同球桌和獎盃，今日怪桌每天換一次。',
 icon,lvName:n=>n>=3000?'今日怪桌':n>=2000?EV[n-2000].n:`挑戰第 ${n-1000} 名`,
 prog(){const R=pd().r;return`<span class="new">${pd().w||pd().l?`世界第 ${R} 名`:'爬世界排名'}</span>`},
 lobby(pg,go,box){lobby(this,pg,go,box)},
 start(n0,el,ui){
  const D0=pd(),day=n0>=3000,cup=!day&&n0>=2000,ev0=cup?EV[n0-2000]:null,rk=day||cup?0:clamp(n0-1000,1,NP),boss=GATE.includes(rk),sd=day?HUB.day()%99991:n0,dr=rng(sd*7+3),defd=D0.r<rk;
  /* 連敗時對手稍微放鬆 */const lvl=clamp((day?.12+lvR(D0.r)*.7:cup?ev0.lv:lvR(rk))-Math.min(3,D0.ls)*.03,0,1);let n=0;while(n<499&&AE(n)/230<lvl)n++;
  const ti=day?Math.floor(dr()*10):cup?n0-2000:(Math.floor(rk/20)+3)%10,tk=day?1+Math.floor(dr()*5):cup?ev0.b:rk>150?0:[0,0,1,0,3,2,0,4,5][rk%9],th=RC.TH[ti],env=ENV[th.e],r=rng((Math.random()*1e9)|0),up=k=>PK('pong',k),PTS=boss||cup?3:5,mx0=D0.w;
  let kt=clamp(RK.opt('pong','kt',0),0,3),sk=clamp(RK.opt('pong','sk',0),0,3),eco,ph='pre',t=0,spin=0,mesh=null;const lk=i=>mx0<RK4[i].un,m=Msg(),say=m.say;
  const o0=(sd*3)%8,FO=cup?[OP[o0],OP[(o0+3)%8],n0===2009?OP[8]:OP[(o0+5)%8]]:day?[{...OP[Math.floor(dr()*8)]}]:[pro(rk)];let mi=0,op=FO[0],os=0;
  const S={me:0,op:0,gm:0,go:0,lost:0,hi:0,ral:0};let sv=0,svN=0,st='wait',wt=0,slow=1,shake=0,ended=false,win=0;
  const pad={x:0,y:TY+.5,z:3.3,vx:0,vy:0,sw:0,tilt:0,hx:0},o={x:0,z:OZ,tx:0,tz:OZ,y:0,ph:0,rd:0,sw:9,tc:9,hx:0,hy:0,ki:0,arm:0,mv:0,cel:0,sad:0,seq:0,air:0};let ki=0,arm=false,fg=null,hist=[],lasthit=-9,fol=null,keys={},auto=null;
  const b={p:[0,2.2,3.2],v:[0,0,0],ax:0,g:G,top:0,sd:0,on:0,by:0,sv:0,bn:[0,0],a:0,tr:[],fk:[],sk:-1,dead:0,cord:0};let rec=[],rp=null,wall=0;
  const nH=()=>tk===3?.32+.2*Math.sin(t*1.1):.32,holes=()=>tk===2?[-1,1].map(s=>[Math.sin(t*.55+s)*.85,s*(1.55+.35*Math.cos(t*.4)),.36]):[],posts=tk===4?[[-.8,-1.25],[.8,-1.25],[-.8,1.25],[.8,1.25]]:[];
  const inT=(x,z)=>tk===1?(x/(TW*1.12))**2+(z/TL)**2<=1.01:Math.abs(x)<=TW+.03&&Math.abs(z)<=TL+.03,inH=(x,z)=>holes().some(h=>Math.hypot(x-h[0],z-h[1])<h[2]);
  /* ---- 球的物理（一步） ---- */
  const step=(b,dt,ev)=>{const y0=b.p[1],z0=b.p[2];b.v[1]-=b.g*dt;b.v[0]+=b.ax*dt;for(let i=0;i<3;i++)b.p[i]+=b.v[i]*dt;
    if(z0*b.p[2]<=0&&z0!==b.p[2]&&Math.abs(b.p[0])<TW+.3){const h=TY+nH();if(b.p[1]<h+BR*.3&&b.p[1]>TY-.1){if(b.p[1]>h-.07){b.v[2]*=.55;b.v[1]=1.6;b.cord=1;ev&&ev('cord')}else{b.p[2]=z0;b.v[2]*=-.12;b.v[0]*=.3;ev&&ev('net')}}}
    if(b.v[1]<0&&y0>=TY+BR-.02&&b.p[1]<TY+BR&&inT(b.p[0],b.p[2])){if(inH(b.p[0],b.p[2])){ev&&ev('hole');b.v=[0,-3,0];b.p[1]=TY-.3;return}b.p[1]=TY+BR;const q=tk===5?.8:.9;b.v[1]=Math.min(5.6,-b.v[1]*q+(b.top<0?.35:0));if(b.top>0)b.v[2]*=1+.12*b.top;else b.v[2]*=1+.3*b.top;if(tk===5)b.v[2]*=1.08;b.v[0]+=b.sd*1.25;b.ax*=.25;b.g=G;b.top*=.4;b.sd*=.3;if(b.stop){b.v[2]*=.12;b.v[0]*=.2;b.v[1]*=.55;b.stop=0}ev&&ev('bounce')}
    for(const q of posts){const dx=b.p[0]-q[0],dz=b.p[2]-q[1],d=Math.hypot(dx,dz);if(d<.19&&b.p[1]<TY+.42&&b.p[1]>TY){const nx=dx/d,nz=dz/d,k=b.v[0]*nx+b.v[2]*nz;if(k<0){b.v[0]-=2*k*nx;b.v[1]+=1.2;const f=Math.sign(b.v[2]);b.v[2]-=.9*k*nz;if(Math.sign(b.v[2])!==f)b.v[2]=f*Math.abs(b.v[2])*.6;ev&&ev('post')}}}};
  /* 從 p 打到 (x,z) 落點：T 秒；回傳速度 */
  const solve=(p,x,z,T,g,ax)=>[(x-p[0]-.5*ax*T*T)/T,(TY+BR-p[1]+.5*g*T*T)/T,(z-p[2])/T];
  const clear=(p,z,T,g)=>{const u=p[2]/(p[2]-z)*T,vy=(TY+BR-p[1]+.5*g*T*T)/T;return p[1]+vy*u-.5*g*u*u-(TY+nH()+.1)};
  /* 預測球什麼時候、在哪裡到達 z 平面 */
  const pred=(z,s=Math.sign(z))=>{const q={p:b.p.slice(),v:b.v.slice(),ax:b.ax,g:b.g,top:b.top,sd:b.sd,stop:b.stop};let u=0,bn=b.dead?0:b.bn[s>0?0:1];while(u<2.2){step(q,1/90,k=>{if(k==='bounce'){if(Math.sign(q.p[2])===s)bn++}});u+=1/90;if(bn>1||q.p[1]<.2)return{x:q.p[0],y:Math.max(.6,q.p[1]),z:q.p[2],t:u,sh:1};if((q.p[2]-z)*s>=0&&bn)return{x:q.p[0],y:q.p[1],z:q.p[2],t:u}}return{x:q.p[0],y:TY+.5,z,t:u,sh:1}};
  /* ---- 出球 ---- */
  function shoot(by,x,z,T,top,sd,skill,lift){const s=by?-1:1;b.by=by;b.sv=0;b.bn=[0,0];b.top=top;b.sd=sd;b.cord=0;b.stop=0;b.fk=[];b.sk=skill===undefined?-1:skill;b.on=1;
    if(skill===0){T=Math.min(T,.4)*.86;b.top=1}if(skill===2){z=s*-.62;T=.72;b.top=-.4;b.stop=1}if(skill===3){sd=b.sd=(x>0?-1:1)*2.2;}
    b.g=G*(1+.55*Math.max(0,b.top)-.18*Math.max(0,-b.top));b.ax=sd*(skill===3?7:3.2);let k=0;const lim=lift===undefined?1.7:lift,T0=T;while(clear(b.p,z,T,b.g)<0&&T<T0*lim&&k++<60)T*=1.02;if(skill===0||skill===3)while(clear(b.p,z,T,b.g)<0&&k++<160)T*=1.02;b.v=solve(b.p,x,z,T,b.g,b.ax);b.spd=Math.hypot(...b.v);
    if(skill===1)b.fk=[-1,1].map(q=>({p:b.p.slice(),v:solve(b.p,clamp(x+q*(1.1+Math.random()*.3),-1.4,1.4),z,T*1.02,b.g,0),g:b.g,ax:0,top:0,sd:0,a:1}));S.ral++;S.hi=Math.max(S.hi,S.ral)}
  /* 玩家擊球：vx,vy 是手指滑動速度（邏輯像素／秒） */
  function hit(){const R4=RK4[kt],off=b.p[0]-pad.x,[vx,vy]=auto?auto.v:swv(),pw=-vy/1050,ct=(R4.a[2]-3)*.04+up('ct')*.03;let top,sd=0,T,z,x,lift;const good=Math.abs(off)<.17;const hi=clamp((b.p[1]-TY-.75)/1.1,0,1);
    const ang=clamp(vx/Math.max(420,Math.abs(vy)),-1.2,1.2);x=clamp(pad.x*.15+ang*1.75+off*.7,-2.2,2.2);if(Math.abs(x)>1.32)x=Math.sign(x)*(1.32+(Math.abs(x)-1.32)*Math.max(.05,.3-ct*2));
    if(vy>260){/* 下旋切球 */const q=clamp(vy/1100,0,1);top=-(.55+.45*q)*(1+(R4.a[1]-3)*.08);T=lerp(1.02,.86,q);z=-lerp(1.1,2.2,q)}
    else{const q=clamp(pw,0,1.25);top=clamp(q*.85,0,1)*(1+(R4.a[1]-3)*.06);T=lerp(.98,.5,Math.min(1,q))*(1-(R4.a[0]-3)*.035-up('sp')*.025)*(1-.2*hi*Math.min(1,q));z=-lerp(1.35,2.42,Math.min(1,q));if(q>1.12&&hi<.4){z-=(q-1.12)*2.6*(1-ct*4);lift=1.12}}
    if(good){T*=.95;ki=Math.min(1,ki+.03)}const sp=1+Math.min(.3,S.ral*.013);T/=sp;let kk;if(arm){kk=sk;arm=false;ki=0;x=clamp(x,-1.25,1.25);z=Math.max(z,-2.45);say(SKL[sk].n+'！',SKL[sk].c,32);slow=.45;beep(330,.3,'sawtooth',.05);beep(990,.35,'sine',.06,.08);shake=.25}
    shoot(0,x,z,T,top,sd,kk,lift);ki=Math.min(1,ki+.055+.03*Math.min(1,Math.abs(pw))+up('ki')*.012);o.ki=Math.min(1,o.ki+.05);pad.sw=1;lasthit=t;fol=fg?{x:fg.x,y:fg.y,t}:null;fx(good||kk!==undefined?1:0,b.p,kk);snd(Math.min(1.2,Math.abs(pw)));if(good&&pw>.85)say('正中拍心','#ffe07a',17);think()}
  /* 擊球後再拖一下＝側旋 */
  const follow=()=>{if(!fol||!fg||b.by!==0||!b.on)return;const u=t-fol.t;if(u>.2){fol=null;return}const dx=fg.x-fol.x;if(Math.abs(dx)>26&&b.bn[1]===0&&u>.03){const s=clamp(dx/70,-1,1)*(1+(RK4[kt].a[1]-3)*.13+up('sn')*.08);/* 保持落點，改成弧線 */const Tr=clamp((b.p[2]+2)/Math.abs(b.v[2]||1),.12,.9);b.sd=-0+s*1.15;const a=-s*5;b.v[0]-=(a-b.ax)*Tr/2;b.ax=a;b.sd=s*1.2;fol=null;say('側旋','#8ae8ff',16);if(A.v)A.v.boom(b.p.slice(),'#8ae8ff',7,3,.13);think()}};
  const swv=()=>{let bx=0,by=0,k=0;const T=A.t;for(let i=1;i<hist.length;i++){const a=hist[i-1],c=hist[i],d=c.t-a.t;if(T-c.t>.17||d<=0)continue;const vx=(c.x-a.x)/d,vy=(c.y-a.y)/d,l=Math.hypot(vx,vy);if(l>k){k=l;bx=vx;by=vy}}return[bx*.9,by*.9]};
  const snd=p=>{beep(420+p*260,.05,'square',.05+p*.03);beep(1400,.03,'sine',.04)};
  const fx=(k,p,s)=>{const v=A.v;if(!v)return;const q=p.slice();v.boom(q,s!==undefined?[SKL[s].c,'#ffffff']:k?['#ffd35a','#ffffff']:'#ffffff',s!==undefined?30:k?14:6,s!==undefined?7:4,.13,{l:.35});if(k)v.spawn({p:q,l:.25,s:.3,gr:4,k:3,c:s!==undefined?SKL[s].c:'#ffe9a0',add:1})};
  /* ---- 對手 ---- */
  const SKo=()=>clamp(.12+lvl*.82+(mi*.06)+(boss?.1:cup?-.1:0)+(S.ral>8?-.04:0),0,1);
  function think(){/* 玩家出球後，對手判斷要跑去哪 */const k=SKo();let q=pred(OZ);if(q.sh&&q.z>OZ){q=pred(Math.max(-1.9,q.z+.0)+.0)||q}let x=q.x,bad=0;
    const wk=op.wk,hard=b.spd>9.2,far=Math.abs(q.x-o.x)>1.3,short=q.z>-2.3;const w=(wk===0&&short)||(wk===1&&Math.abs(q.x)>1.15)||(wk===2&&Math.abs(q.x-o.x)<.28&&S.ral>1)||(wk===3&&b.top<-.3)||(wk===4&&Math.abs(b.sd)>.4)||(wk===5&&hard);
    /* 看錯旋轉、看錯分身 */if(Math.abs(b.sd)>.4&&r()>k*.8+.12)x-=b.sd*.45;if(b.sk===1&&r()<.62-.25*k)x+=(r()<.5?-1:1)*1.3;if(b.sk===2)bad=.65-.3*k;if(b.sk===3&&r()>k*.6)x-=b.sd*.35;if(b.sk===0)bad=.5-.22*k;
    o.tx=clamp(x,-2.5,2.5);o.tz=q.sh?Math.max(OZ,Math.min(-1.7,q.z)):OZ;o.rd=lerp(.3,.09,k)*(b.sk===0?1.5:1);o.tc=q.t;o.hx=q.x;o.hy=q.y;
    o.err=lerp(.15,.0,k)+(w?lerp(.3,.1,k):0)+bad+clamp((b.spd-8.5)*.022,0,.16)*(1-k*.5)+clamp(Math.abs(b.top)-.75,0,1)*.1*(1-k)+Math.max(0,S.ral-8)*.007}
  const ospd=()=>lerp(2.7,6.2,SKo())+op.sp*.7;
  function oppHit(){const k=SKo(),q=r();o.sw=0;o.air=b.p[1]>TY+1.35&&(op.k===2||k>.6)?1:0;const e=o.err;
    if(q<e*.55){/* 失誤：掛網或出界 */const net=r()<.55;b.p[1]=Math.max(b.p[1],TY+.25);shoot(1,(r()-.5)*2,net?1.2:TL+.5+r()*.7,net?.42:.75,0,0,undefined,1);if(net){b.v[1]=Math.min(b.v[1],1.4)}fx(0,b.p);snd(.3);return}
    if(q<e){/* 勉強回高球，機會來了 */shoot(1,(r()-.5)*1.6,1.7+r()*.5,1.25,0,0);fx(0,b.p);snd(.1);say('機會球！','#ffd35a',22);o.sad=.5;return}
    let p=clamp(.15+k*.72+op.pw+(r()-.5)*.25+(o.air?.35:0),0,1.15),x,z=lerp(1.6,2.4,r()),top=p*.9,sd=0,kk;const away=-Math.sign(pad.x||(r()-.5));
    if(op.k===0)x=r()<.75?-.95:.6;else if(op.k===1)x=away*(1+.25*r());else if(op.k===5){o.seq^=1;x=o.seq?1.0:-1.0}else x=(r()<.35+.4*k?away:(r()<.5?-1:1))*lerp(.3,1.32,Math.min(1,k+.15)*r()**lerp(.7,.3,k));
    if((op.k===3||op.k===7&&r()<.3)&&r()<.65){top=-(.5+.4*k);p*=.4}if(op.k===4||(k>.45&&r()<.3)){sd=(r()<.5?-1:1)*lerp(.3,1.05,k);p*=.9}if((op.k===6&&S.ral>4||k>.55)&&r()<.22&&n>12){z=.95;p=0;top=-.6}
    x=clamp(x,-1.36,1.36);let T=lerp(1.08,.55,p)*(1-.16*k*(o.air?1:0))*(1-.1*Math.max(0,k-.5)*2);T/=1+Math.min(.34,S.ral*.013);if(o.ki>=1&&(boss||n>=12||cup&&mi>1)){kk=op.sk;o.ki=0;say(op.n+'：'+SKL[kk].n,SKL[kk].c,26);beep(180,.4,'sawtooth',.06);slow=.5;if(kk===0)T=.54}else o.ki=Math.min(1,o.ki+.06+.05*lvl);
    if(kk===0){/* 給玩家的烈焰球稍慢一點，接得到 */b.sk=0;shoot(1,x,2.2,T,1,0);b.sk=0;b.skc=1}else shoot(1,x,z,T,top,sd,kk);fx(kk!==undefined?1:0,b.p,kk);snd(p);ki=Math.min(1,ki+.03);fol=null}
  /* ---- 計分 ---- */
  function point(me,why){if(st!=='play')return;st='point';wt=me?1.15:1.4;b.dead=1;if(me)S.me++;else{S.op++;S.lost++}say(why,me?'#8aec8a':'#ff9a8a',22);if(me){[660,880,1175].forEach((f,i)=>beep(f,.12,'triangle',.06,i*.06));o.sad=1;if(A.v)A.v.boom([0,3.4,0],['#ff5a7a','#ffd35a','#5ae0ff','#8aec8a'],26,6,.18,{l:1})}else{beep(196,.25,'triangle',.07);o.cel=1.2}
    S.ral0=S.ral;S.ral=0;if(S.me>=PTS||S.op>=PTS){const w=S.me>S.op;wt=1.1;st='game';win=w}}
  function nextGame(){const w=win;if(boss){if(w)S.gm++;else S.go++;if(S.gm<2&&S.go<2){say(`第 ${S.gm+S.go+1} 局`,'#ffffff',34);S.me=S.op=0;serve(S.gm+S.go&1);return}return over(S.gm>S.go)}
    if(cup&&w&&mi<2){mi++;op=FO[mi];S.me=S.op=0;ki=Math.max(ki,.3);o.ki=0;say(mi===1?'晉級四強！':'闖進決賽！','#ffd35a',34);ph='card';wt=2.6;mkOpp();o.x=0;o.sad=o.cel=0;return}over(w)}
  function over(w){if(ended)return;ended=true;st='end';const x=boss?`局數 ${S.gm}：${S.go}`:`${S.me}：${S.op}`,R0=D0.r;let ti2='',tx='',gn=0;
    if(w){D0.w++;D0.st++;D0.ls=0;D0.bs=Math.max(D0.bs,D0.st);say(cup?'冠軍！':boss?'闖過門神！':'獲勝！','#ffd35a',42);o.sad=3;[523,659,784,1047].forEach((f,i)=>beep(f,.2,'triangle',.07,i*.1))}else{D0.l++;D0.st=0;D0.ls++;o.cel=3}
    if(cup){const e=n0-2000,q=w?3:mi,p=D0.ev[e]|0;D0.ev[e]=Math.max(p,q);if(w){D0.r=Math.max(1,D0.r-(p<3?6:2));gn=p<3?8:3}else gn=mi;ti2=w?'冠軍！':mi===2?'亞軍':'四強';tx=w?`${ev0.n}冠軍`:mi===2?'決賽差一點，冠軍獎盃還在等你':`停在${['八強','四強'][mi]||'八強'}`}
    else if(day){const k=HUB.day(),b=D0.day.k===k?D0.day:{k,h:0,w:0};b.h=Math.max(b.h,S.hi);b.w=b.w||(w?1:0);D0.day=b;gn=w?4:1;ti2='贏了！';tx=`今天最長對打 ${b.h} 拍`}
    else if(w){if(rk<D0.r)D0.r=rk;gn=boss?6:rk<R0?2:1;ti2=D0.r<R0?`升到第 ${D0.r} 名！`:'守住了！'}
    const L=near().filter(x=>x<D0.r),nx=L[0],c0=EV.findIndex((e,i)=>D0.r<=e.un&&!(D0.ev[i]>=3)),nu=RK4.find(q=>q.un>D0.w),ne=EV.find(e=>e.un<D0.r);
    const tip=!w?(boss?S.gm===1:S.op-S.me<2)?'只差一點，再打一次就贏了':op.wt:nu&&nu.un-D0.w<=3?`再贏 ${nu.un-D0.w} 場拿到${nu.n}`:ne&&D0.r-ne.un<=12?`再升 ${D0.r-ne.un} 名就能打${ne.n}`:D0.st>1?`${D0.st} 連勝中`:D0.r>1?`離第一名還有 ${D0.r-1} 名`:'世界第一，守住王座';
    pdS();if(gn)GROW.earn('pong',gn);RK.best('pong',0,S.hi,1);PG._ot=ti2;if(w&&!cup&&!day&&nx)PG._nx=[`挑戰第 ${nx} 名`,()=>play(PG,1000+nx)];
    A.after(1.6,()=>w||cup&&mi===2?A.win(cup?(w?3:2):boss?(S.go?2:3):S.lost<=1?3:S.lost<=3?2:1,`${tx?tx+'・':''}${x}・最長 ${S.hi} 拍${gn?`・星晶 +${gn}`:''}。${tip}`):A.lose(cup?`停在${['八強','四強'][mi]||'八強'}`:`${op.n} 獲勝`,`${x}・最長 ${S.hi} 拍。${tip}`))}
  function serve(who){sv=who;st='serve';b.on=0;b.dead=0;b.fk=[];b.sk=-1;b.tr=[];S.ral=0;fol=null;wt=who?1.05:0;o.tx=0;o.tz=OZ;o.sad=0;o.cel=0;rec=[]}
  const nextServe=()=>{svN++;serve(Math.floor(svN/2)&1)};
  function serveHit(who,vx,vy){const s=who?-1:1;b.p=who?[o.x+.5,TY+.75,OZ+.35]:[pad.x,TY+.7,pad.z-.2];b.top=0;b.sd=0;b.by=who;b.bn=[0,0];b.on=1;b.sv=1;b.dead=0;b.stop=0;b.cord=0;const p=who?clamp(.2+SKo()*.7,0,.9):clamp(-vy/1300,.1,1),ang=who?(r()-.5)*1.4:clamp(vx/Math.max(420,-vy),-1,1);const x=clamp(who?ang*1.4:pad.x*.2+ang*1.5,-1.25,1.25);b.g=G;b.ax=0;const z1=s*1.75,x1=lerp(b.p[0],x,.35),T1=.26;b.v=solve(b.p,x1,z1,T1,G,0);b.nx=[x,-s*lerp(1.4,2.2,p),lerp(.72,.52,p),who&&r()<lvl*.6?(r()-.5)*1.6:0];st='play';S.ral=1;b.spd=7;snd(.4);if(who)o.sw=0;else{pad.sw=1;lasthit=t}}
  const ev=k=>{const z=Math.sign(b.p[2])>0?0:1;/* 0 玩家半邊 1 對手半邊 */if(k==='bounce'){beep(780,.03,'sine',.06);if(A.v){A.v.spawn({p:[b.p[0],TY+.02,b.p[2]],l:.2,s:.12,gr:1.6,k:3,c:'#ffffff',a:.7})}if(b.dead)return;b.bn[z]++;
      if(b.sv&&z===b.by&&b.bn[z]===1){/* 發球：自己這邊彈一下再過網 */const q=b.nx;let T=q[2];while(clear(b.p,q[1],T,G)<0&&T<1.2)T*=1.03;b.ax=0;b.g=G;b.v=solve(b.p,q[0],q[1],T,G,0);b.sd=q[3];b.sv=2;if(b.by===0)think();return}
      if(z===b.by){point(b.by===1,b.by?'對手失誤':'沒有過網');return}if(b.bn[z]>1){point(z===1,z===1?'漂亮，得分！':'彈了兩下');return}if(!inEdge())return}
    else if(k==='net'){beep(150,.12,'triangle',.08);if(!b.dead){point(b.by===1,b.by?'對手掛網':'掛網了')}}
    else if(k==='cord'){beep(500,.05,'triangle',.06);say('擦網！','#ffe9a0',18);if(b.by===0)think()}
    else if(k==='post'){beep(900,.08,'square',.05);if(A.v)A.v.boom(b.p.slice(),'#ff8ad8',9,4,.14);if(b.by===0&&b.bn[1])think()}
    else if(k==='hole'){beep(120,.3,'sine',.09);if(!b.dead)point(b.by===0?(z===1):(z===0?false:true),z===1?'進洞得分！':'掉進洞了')}};
  const inEdge=()=>{const e=tk===1?0:TW-Math.abs(b.p[0]);if(tk!==1&&(e<.06||TL-Math.abs(b.p[2])<.06)&&!b.dead){say('擦邊！','#ffe9a0',20)}return 1};
  const REACH=()=>.47+(RK4[kt].a[2]-3)*.045+up('ct')*.03+(n<10?.19:n<50?.11:n<120?.04:0);
  function sim(dt){t+=dt;if(st==='serve'){if(sv){wt-=dt;o.tc=wt;o.hx=o.x+.5;o.hy=TY+.75;b.p=[o.x+.5,TY+.4+Math.sin(clamp(1-wt,0,1)*Math.PI)*.95,OZ+.35];if(wt<=0)serveHit(1)}else{b.p=[pad.x+.02,TY+.72+Math.abs(Math.sin(t*3))*.12,pad.z-.35];if(auto&&(wt+=dt)>.6)serveHit(0,...auto.v)}}
    else{if(b.on||b.dead){const ob=b.p[2];step(b,dt,ev);b.a+=dt*(12+b.top*20);b.fk.forEach(f=>{step(f,dt)});if(b.p[2]>1.2&&b.by===1)b.fk.forEach(f=>f.a=Math.max(0,f.a-dt*4));if(b.p[2]<-1.4&&b.by===0)b.fk.forEach(f=>f.a=Math.max(0,f.a-dt*5));
        if(st==='play'){if(b.p[1]<.12||Math.abs(b.p[0])>7||Math.abs(b.p[2])>8.5){if(b.by===0)point(b.bn[1]>0,b.bn[1]>0?'得分！':'出界了');else point(b.bn[0]===0,b.bn[0]===0?'對手出界':'漏接了')}
          /* 玩家擊球 */if(b.by===1&&b.bn[0]===1&&b.v[2]>-.5&&b.p[2]>=pad.z-.22&&ob<pad.z+.55&&b.p[1]>.55){const d=Math.abs(b.p[0]-pad.x);if(d<REACH()){b.p[0]=lerp(b.p[0],pad.x,.25);hit()}}
          /* 對手擊球 */if(b.by===0&&b.bn[1]===1&&b.p[2]<=o.z+.42&&b.p[1]>.5){if(Math.abs(b.p[0]-(o.x+.0))<.92&&!b.mis){oppHit()}else b.mis=1}if(b.by===1)b.mis=0}
        if(b.dead&&b.p[1]<.09){b.p[1]=.09;b.v[1]=Math.abs(b.v[1])*.6;b.v[0]*=.8;b.v[2]*=.8;if(b.v[1]<.4)b.v[1]=0}}
      if(st==='point'&&(wt-=dt)<=0)nextServe();if(st==='game'&&(wt-=dt)<=0){st='idle';if(rec.length>50&&S.ral0>1&&A.v&&!auto){rp={i:Math.max(0,rec.length-200),n:rec.length}}else nextGame()}}
    /* 對手移動 */if(o.rd>0)o.rd-=dt;else{const s=ospd()*dt,dx=clamp(o.tx-o.x,-s,s),dz=clamp(o.tz-o.z,-s*.8,s*.8);o.x+=dx;o.z+=dz;o.mv=lerp(o.mv,(Math.abs(dx)+Math.abs(dz))/dt/6,Math.min(1,dt*10));o.vx=dx/dt;o.ph+=(Math.abs(dx)+Math.abs(dz))*4.2}if(b.by===1&&st==='play'&&o.sw>.25){o.tx=0;o.tz=OZ}
    o.tc-=dt;o.sw+=dt;o.sad=Math.max(0,o.sad-dt);o.cel=Math.max(0,o.cel-dt);if(st==='play'||st==='game'||st==='point'){rec.push([...b.p,pad.x,pad.y,pad.z,o.x,o.z,Math.min(o.sw,2),o.tc,o.hx,o.hy,o.ph,o.mv,pad.sw,b.sk]);if(rec.length>400)rec.shift()}}
  const mvPad=(fx,fy)=>{pad.gx=clamp((fx-200)/150*1.75,-2.7,2.7);pad.gz=clamp(lerp(1.75,4.1,(fy-A.H*.5)/(A.H*.4)),1.75,4.1)};
  const swing=q=>{const [vx,vy]=swv();if(st==='serve'&&!sv&&vy<-380)serveHit(0,vx,vy)};
  const sBtn=()=>[48,A.H-56,34],inC=(q,b)=>Math.hypot(q.x-b[0],q.y-b[1])<b[2]+10;
  const A=RK.open(el,ui,{
    down(q){if(ph==='pre'){preTap(q);return}if(rp){rp.i=1e9;return}if(inC(q,sBtn())){q.b=1;if(ki>=1&&!arm){arm=true;beep(880,.12);beep(1320,.15,'sine',.05,.06)}else if(ki<1)beep(180,.06);return}if(fg&&A.fingers.has(fg.id))return;fg=q;hist=[{x:q.x,y:q.y,t:A.t}];mvPad(q.x,q.y-30)},
    move(q){if(q!==fg)return;hist.push({x:q.x,y:q.y,t:Math.max(A.t,(hist[hist.length-1]||{t:0}).t+.004)});if(hist.length>14)hist.shift();mvPad(q.x,q.y-30);swing();follow()},
    up(q){if(q===fg){fg=null}},
    update(dt){A.runQ();if(ph==='pre'){spin+=dt;return}m.step(dt);if(ph==='card'){spin+=dt;if((wt-=dt)<=0){ph='run';svN=0;serve(0)}return}
      const kx=(keys.r?1:0)-(keys.l?1:0);if(kx)pad.gx=clamp((pad.gx||0)+kx*dt*6,-2.7,2.7);if(pad.gx!==undefined){const px=pad.x;pad.x+=(pad.gx-pad.x)*Math.min(1,dt*28);pad.z+=(pad.gz-pad.z||0)*Math.min(1,dt*20);pad.vx=lerp(pad.vx,(pad.x-px)/dt,Math.min(1,dt*14))}pad.y+=((st==='play'&&b.by===1&&b.bn[0]?clamp(b.p[1],TY+.1,TY+1.4):TY+.5)-pad.y)*Math.min(1,dt*14);pad.sw=Math.max(0,pad.sw-dt*4.5);
      if(rp){rp.i+=dt*62;if(rp.i>=rp.n){rp=null;nextGame()}return}
      const mp=S.me===PTS-1&&S.op===PTS-1;slow+=((mp&&st==='play'&&b.by===1&&b.bn[0]?.72:1)-slow)*Math.min(1,dt*(slow<.9?4:8));if(!A.man)for(let l=dt*slow;l>1e-4;){const h=Math.min(l,1/120);sim(h);l-=h}
      shake=Math.max(0,shake-dt*1.5);trail(dt);A.v&&A.v.stepP(dt)},draw3,hud});RK.wire(A,ui);
  const trail=()=>{b.tr.push(b.p.slice());if(b.tr.length>13)b.tr.shift();if(b.on&&b.sk>=0&&A.v)A.v.spawn({p:b.p.slice(),v:[(Math.random()-.5)*1.5,Math.random()*1.5,(Math.random()-.5)*1.5],c:SKL[b.sk].c,s:.13,l:.4,add:1,k:Math.random()<.5?4:0})};
  const start=()=>{if(lk(kt)){beep(170,.1);return}RK.setOpt('pong','kt',kt);RK.setOpt('pong','sk',sk);if(A.v){mesh&&(mesh.bat=A.v.up(bat(RK4[kt].c,RK4[kt].c2)))}pad.gx=0;pad.gz=3.3;ph='card';wt=1.9;beep(660,.1)};
  /* ---- 畫面 ---- */
  const mkOpp=()=>{if(A.v)o.k=RIG.make(A.v,{t:op.t,f:op.f,c:op.c,c2:op.c2,band:boss?'#ffd35a':n%3?op.c:0})};
  function build(){const v=A.v,W=hall(th,ti,n);mesh={g:v.up(W[0]),p:v.up(W[1]),t:v.up(table(tk,th)),n:v.up(net()),bat:v.up(bat(RK4[kt].c,RK4[kt].c2)),ob:v.up(bat('#2a2e40',op.c))};const q=mb();q.mat(0).ball(0,0,0,BR,BR,BR,(i,j)=>rgb(j%7===0?'#ffffff':'#ffb03a'),16);mesh.b=v.up(q);const h=mb();h.mat(0).lathe(0,.006,0,[[.36,0],[1e-3,.001]],'#08081a',22);h.mat(4).torus(0,.012,0,.36,.02,'#8a5aff','y',24,6);mesh.h=v.up(h);const po=mb();po.mat(7).lathe(0,0,0,[[.17,0],[.17,.3],[.14,.36],[1e-3,.4]],'#ff5ab0',16);po.mat(4).torus(0,.2,0,.172,.022,'#ffffff','y',18,6);mesh.po=v.up(po);const hn=mb();hn.mat(0).ball(0,-.42,0,.13,.12,.13,'#ffd8b0',12);for(let i=0;i<4;i++)hn.ball(-.06+i*.042,-.36-(i%2)*.01,.085,.028,.075,.04,'#f4c8a0',7);hn.ball(.1,-.37,-.02,.035,.09,.04,'#f4c8a0',7);const ar=mb();ar.mat(0).lathe(0,0,0,[[1e-3,-.06],[.09,0],[.086,.12],[.105,.5],[.125,.95],[.12,1.2]],'#ffd8b0',16).cyl(0,.2,0,.108,.17,'#ffffff','y',.112,16).cyl(0,.2,0,.113,.05,RK4[kt].c,'y',undefined,16).lathe(0,0,0,[[.13,1.02],[.15,1.0],[.153,1.1],[.165,1.8],[.18,3],[.19,4.4]],RK4[kt].c,18).torus(0,1.03,0,.142,.02,'#ffffff','y',18,6).cyl(0,1.3,0,.16,.06,'#ffffff','y',undefined,18);mesh.ar=v.up(ar);hn.id();mesh.hn=v.up(hn);mkOpp()}
  /* 對手姿勢 */
  const pose=(x,z,sw,tc,hx,hy,phs,mv,mood)=>{const p=RIG.P0(),i=1/SC,s=Math.sin(phs),br=Math.sin(A.t*2.6)*.008;const w=clamp(mv,0,1);p.hip=[0,.355+br+Math.abs(Math.cos(phs))*.03*w,0];p.lean=.26;p.fl=[-.13-w*.03,.03+Math.max(0,s)*.08*w,.02+s*.05*w];p.fr=[.13+w*.03,.03+Math.max(0,-s)*.08*w,.02-s*.05*w];p.hl=[-.24,.6,.17];p.ht=[0,clamp((b.p[0]-x)*.18,-.5,.5),0];
    const rest=[.23,.6,.24],lx=clamp((hx-x)*i,-.33,.36),ly=clamp((hy)*i,.42,.92),bk=lx<-.06,wind=bk?[-.25,ly-.06,.06]:[lx+.12,ly-.1,-.18],con=[lx,ly,.3],fo=bk?[.26,ly+.16,.22]:[-.1,ly+.2,.26];let a;
    if(sw<.42){const u=sw/.42;a=u<.3?con.map((q,j)=>lerp(q,fo[j],sm(0,1,u/.3))):fo.map((q,j)=>lerp(q,rest[j],sm(.3,1,u)));p.tw=(bk?.5:-.55)*(1-u)*-1;p.lean=.26+.14*(1-u)}else if(tc>0&&tc<.5){const u=1-tc/.5;a=u<.62?rest.map((q,j)=>lerp(q,wind[j],sm(0,.62,u))):wind.map((q,j)=>lerp(q,con[j],sm(.62,1,u)**1.6));p.tw=(bk?1:-1)*.6*(u<.62?sm(0,.62,u):1-sm(.62,1,u)*1.4);p.hip[1]-=.03*Math.sin(u*Math.PI)}else a=rest;p.hr=a;p.sw=bk;
    if(mood>0){const q=Math.abs(Math.sin(A.t*9));p.hip=[0,.4+q*.12,0];p.lean=-.05;p.hl=[-.26,.95+q*.05,.05];p.hr=[.26,.95+q*.05,.05];p.fl=[-.09,.03+q*.1,0];p.fr=[.09,.03+q*.1,0];p.ht=[-.15,0,0];p.tw=0}else if(mood<0){p.lean=.42;p.ht=[.5,Math.sin(A.t*6)*.12,0];p.hl=[-.17,.36,.2];p.hr=[.17,.36,.2];p.tw=0}return p};
  function drawO(x,z,sw,tc,hx,hy,phs,mv,mood,ry=0){const v=A.v,p=pose(x,z,sw,tc,hx,hy,phs,mv,mood),R=M.ch(M.T(x,.05+(o.air&&sw<.4?Math.sin(sw/.4*Math.PI)*.5:0),z-.55),M.R([0,1,0],ry),M.S(SC)),h=RIG.draw(v,o.k,R,p,o.ki>=1&&Math.sin(A.t*8)>0?{glow:.14}:null);if(h)v.draw(mesh.ob,M.ch(h[0],M.S(.72/SC*1.15),M.R([1,0,0],-.35),M.R([0,0,1],p.sw?1.1:-.5),M.T(0,.42,0)))}
  function draw3(v){if(!mesh)build();let eye,look,fv=55;const D=rp?rec[Math.min(rec.length-1,rp.i|0)]:null,bp=D?D.slice(0,3):b.p,wide=ph!=='run';
    if(ph==='pre'||ph==='card'){const a=ph==='pre'?Math.sin(spin*.3)*.5:-.5+spin*.05;eye=[Math.sin(a)*4.4,3.1,o.z+Math.cos(a)*4.6];look=[0,1.5,o.z-.3];if(ph==='pre'){look[1]=1.0;eye[1]=3.2;eye[2]+=1.1;eye[0]*=1.2}fv=56}
    else if(rp){const u=clamp((rp.i-rp.n+200)/200,0,1),a=lerp(.5,.2,u);eye=[Math.sin(a)*10.4,4.9-u*.7,Math.cos(a)*10.4];look=[bp[0]*.25,1.35,.5+bp[2]*.12];fv=56}
    else{const q=(Math.random()-.5)*shake*.4;eye=[pad.x*.3+q,4.75+q,8.7];look=[pad.x*.12,1.15,-.35];const mp=S.me===PTS-1&&S.op===PTS-1;A.zm=lerp(A.zm||0,mp?1:0,.03);eye[2]-=A.zm*.35;fv=A.H>700?56:58}
    v.shadow([0,1,-.5],8.5,env,()=>{v.draw(mesh.t);v.draw(mesh.n);v.draw(mesh.p);v.draw(mesh.b,M.ch(M.T(...bp),M.S(1.3)));D?drawO(D[6],D[7],D[8],D[9],D[10],D[11],D[12],D[13],0):drawO(o.x,o.z,o.sw,o.tc,o.hx,o.hy,o.ph,o.mv,o.cel>0?1:o.sad>0?-1:0);if(ph==='run')v.draw(mesh.bat,batM(D))});
    v.begin(eye,look,fv,env);v.draw(mesh.g);v.draw(mesh.p);v.draw(mesh.t);const nh=nH();v.draw(mesh.n,M.ch(M.T(0,TY*(1-nh/.32)+0,0),M.S(1,nh/.32,1)));
    holes().forEach(h=>v.draw(mesh.h,M.T(h[0],TY,h[1])));posts.forEach(q=>v.draw(mesh.po,M.T(q[0],TY,q[1]),{glow:.1+.1*Math.sin(A.t*5)}));
    if(D)drawO(D[6],D[7],D[8],D[9],D[10],D[11],D[12],D[13],0);else drawO(o.x,o.z,o.sw,o.tc,o.hx,o.hy,o.ph,o.mv,ph==='pre'||o.cel>0?(ph==='pre'?(spin%5<1.4?1:0):1):o.sad>0?-1:0);
    if(ph==='run'){/* 球：影子、尾巴、分身 */const sh=(p,a)=>{const on=inT(p[0],p[2])&&p[1]>TY-.05;const y=on?TY+.012:.05;v.flat(p[0],y,p[2],.13+(p[1]-y)*.03,.13+(p[1]-y)*.03,0,0,'#000010',a*clamp(.75-(p[1]-y)*.16,.2,.75),0)};sh(bp,1);
      if(!D&&b.on){const c=b.sk>=0?SKL[b.sk].c:b.top<-.3?'#8aecc8':Math.abs(b.sd)>.4||Math.abs(b.ax)>1?'#8ae8ff':b.spd>9?'#ffb84a':'#ffffff',w=b.sk>=0?.17:.085;for(let i=1;i<b.tr.length;i++)v.line(b.tr[i-1],b.tr[i],w*i/b.tr.length,c,.75*i/b.tr.length,1)}
      if(b.sk>=0&&(b.on||D))v.dot(bp,.4,0,SKL[b.sk].c,.75,1);v.draw(mesh.b,M.ch(M.T(...bp),M.R([1,.3,0],b.a||0)),{glow:.12});if(!D)b.fk.forEach(f=>{if(f.a>0&&f.p[1]>TY){v.draw(mesh.b,M.T(...f.p),{glow:.12,a:.85*f.a});sh(f.p,.5*f.a);v.dot(f.p,.36,0,'#b07aff',.4*f.a,1)}});
      /* 落點提示：早期關卡看得到球會到哪 */if(!D&&st==='play'&&b.by===1&&b.bn[0]===0&&!b.sv&&n<30){const q=land();if(q)v.flat(q[0],TY+.02,q[1],.22,.22,0,3,'#ffe07a',.8,.6)}
      v.draw(mesh.bat,batM(D));const bm=batM(D);if(!D){v.draw(mesh.hn,bm);/* 手臂從手腕接回畫面下方的肩膀 */const h=M.ch(bm,M.T(0,-.46,0)),w=[h[12],h[13],h[14]],d=V.sub([pad.x*.45+.55,1.3,7.6],w),l=V.len(d);v.draw(mesh.ar,M.ch(M.T(...w),M.R([0,1,0],Math.atan2(d[0],d[2])),M.R([1,0,0],Math.acos(d[1]/l)),M.S(1)))}else{v.flush();v.doll([D[3],0,D[5]+.7],3.3,Math.PI,{lazy:1,hold:0})}}
    v.drawP();v.flush();if(ph==='pre'||ph==='card'){}}
  const land=()=>{const q={p:b.p.slice(),v:b.v.slice(),ax:b.ax,g:b.g,top:0,sd:0};let k=0,f=0;while(!f&&k++<160)step(q,1/90,e=>{if(e==='bounce'||e==='hole'||e==='net')f=1});return f&&q.p[2]>0?[q.p[0],q.p[2]]:null};
  const batM=D=>{const x=D?D[3]:pad.x,y=D?D[4]:pad.y,z=D?D[5]:pad.z,s=D?D[14]:pad.sw,vx=D?0:pad.vx;return M.ch(M.T(x,y,z-s*.55),M.R([0,1,0],clamp(-x*.16-vx*.03,-.7,.7)),M.R([1,0,0],-.28-s*.75),M.R([0,0,1],clamp(-x*.32,-.75,.75)),M.S(1.12))};
  /* ---- 介面 ---- */
  function preTap(q){const y=A.H-352;if(inR(q.x,q.y,[222,14,164,40])){RK.setOpt('rk','eco',RK.eco()?0:1);beep(520,.05);return}for(let i=0;i<4;i++){if(inR(q.x,q.y,[14+i*94,y+86,90,78])){kt=i;beep(560,.05);return}if(inR(q.x,q.y,[14+i*94,y+192,90,62])){sk=i;beep(620,.05);return}}if(inR(q.x,q.y,[60,A.H-88,280,64]))start()}
  const batI=(c,k,x,y,s)=>{c.save();c.translate(x,y);c.rotate(-.5);c.scale(s,s);c.fillStyle='#c89058';c.beginPath();c.roundRect(-3.5,8,7,16,3);c.fill();c.fillStyle=RK4[k].c;c.strokeStyle='#0a1222';c.lineWidth=2;c.beginPath();c.ellipse(0,-2,13,14.5,0,0,7);c.fill();c.stroke();c.fillStyle=RK4[k].c2;c.fillRect(-9,8,18,3);c.restore()};
  const skI=(c,k,x,y,r)=>{c.save();c.translate(x,y);const C=SKL[k].c;if(k===0){c.fillStyle=C;c.beginPath();c.moveTo(-r*1.3,r*.9);c.quadraticCurveTo(-r*.7,-r*.7,r*.3,-r*.8);c.quadraticCurveTo(0,r*.5,-r*1.3,r*.9);c.fill();c.fillStyle='#ffe9a0';c.beginPath();c.arc(r*.25,-r*.1,r*.55,0,7);c.fill()}else if(k===1){[[-.7,.35,.45],[.7,.35,.45],[0,-.3,1]].forEach(([a,b,al])=>{c.globalAlpha*=al;c.fillStyle=al<1?C:'#ffffff';c.beginPath();c.arc(a*r,b*r,r*.5,0,7);c.fill();c.globalAlpha/=al})}else if(k===2){c.fillStyle='#ffffff';c.beginPath();c.arc(0,-r*.1,r*.5,0,7);c.fill();c.strokeStyle=C;c.lineWidth=r*.22;c.lineCap='round';[-.75,0,.75].forEach(a=>{c.beginPath();c.moveTo(a*r,r*.7);c.lineTo(a*r,r*1.0);c.stroke()});c.beginPath();c.moveTo(-r,r*.68);c.lineTo(r,r*.68);c.stroke()}else{c.strokeStyle=C;c.lineWidth=r*.28;c.lineCap='round';c.beginPath();c.arc(-r*.2,r*.2,r*.95,-1.5,.4);c.stroke();c.fillStyle='#ffffff';c.beginPath();c.arc(-r*.15,-r*.75,r*.42,0,7);c.fill()}c.restore()};
  function preHud(c){const H=A.H,y=H-352;RK.fade(c,y-50,H);pill(c,14,14,196,58);T2(c,boss?'門神戰':cup?ev0.n:day?'今日怪桌':`世界第 ${rk} 名`,112,34,18);T2(c,boss?`三戰兩勝・每局 ${PTS} 分`:cup?`連贏三位・每場 ${PTS} 分`:`先得 ${PTS} 分・${TB[tk]}`,112,56,13,'#b8c8e0');RK.tog(c,222,14,164,'省電畫質',RK.eco());
    T2(c,op.n,200,y-14,25);T2(c,op.hb,200,y+13,14,'#ffffff');T2(c,'弱點：'+op.wt,200,y+36,14,'#ffd35a');T2(c,'球拍',18,y+68,14,'#ffffff',null,'left');T2(c,lk(kt)?`贏 ${RK4[kt].un} 場解鎖`:RK4[kt].d,386,y+68,13,lk(kt)?'#ff9a8a':'#b8c8e0',null,'right');
    RK4.forEach((q,i)=>{const X=14+i*94,Y=y+86;c.fillStyle=kt===i?'#2a3c64':'#172640';c.beginPath();c.roundRect(X,Y,90,78,14);c.fill();c.lineWidth=kt===i?3:1;c.strokeStyle=kt===i?'#ffc93c':'#ffffff20';c.stroke();c.globalAlpha=lk(i)?.4:1;batI(c,i,X+24,Y+26,.95);['速','旋','控'].forEach((s,j)=>{T2(c,s,X+50,Y+14+j*15,11,'#b8c8e0',null);for(let u=0;u<5;u++){c.fillStyle=u<q.a[j]?q.c:'#ffffff22';c.fillRect(X+59+u*5.4,Y+10+j*15,4,8)}});T2(c,q.n,X+45,Y+64,13,'#ffffff',null);c.globalAlpha=1});
    T2(c,'絕技',18,y+178,14,'#ffffff',null,'left');T2(c,SKL[sk].d,386,y+178,13,'#b8c8e0',null,'right');SKL.forEach((q,i)=>{const X=14+i*94,Y=y+192;c.fillStyle=sk===i?'#2a3c64':'#172640';c.beginPath();c.roundRect(X,Y,90,62,14);c.fill();c.lineWidth=sk===i?3:1;c.strokeStyle=sk===i?q.c:'#ffffff20';c.stroke();skI(c,i,X+45,Y+23,11);T2(c,q.n,X+45,Y+48,13,'#ffffff',null)});RK.big(c,'上場',H-84,!lk(kt))}
  function hud(c){const H=A.H;if(ph==='pre'){preHud(c);return}
    if(ph==='card'){RK.fade(c,H*.55,H);const a=clamp(wt*3,0,1);c.globalAlpha=a;T2(c,cup?['八強賽','四強賽','決賽'][mi]:boss?'門神登場':day?'今日怪桌':defd?'衛冕戰':`第 ${rk} 名`,200,H*.62,18,'#ffd35a');T2(c,op.n,200,H*.62+38,38);T2(c,op.hb,200,H*.62+76,16,'#d8e4f8');T2(c,'弱點：'+op.wt,200,H*.62+102,15,'#ffd35a');c.globalAlpha=1;m.draw(c,H*.2);return}
    const mp=S.me===PTS-1&&S.op===PTS-1;/* 記分牌 */pill(c,96,10,208,62,'#0e1830e0');c.fillStyle=RK4[kt].c;c.fillRect(110,62,82,3);c.fillStyle=op.c;c.fillRect(208,62,82,3);T2(c,'你',126,28,14,'#b8c8e0',null);T2(c,op.n,273,28,op.n.length>3?12:14,'#b8c8e0',null);T2(c,String(S.me),168,38,34);T2(c,String(S.op),228,38,34);T2(c,'：',199,36,22,'#b8c8e0');const sx=sv?268:128;c.fillStyle='#ffb84a';c.beginPath();c.arc(sx,48,5,0,7);c.fill();
    if(boss){for(let i=0;i<2;i++){[[100-i*14,S.gm],[300+i*14,S.go]].forEach(([x,g],j)=>{c.fillStyle=i<g?'#ffd35a':'#ffffff30';c.beginPath();c.arc(j?316+i*14:84-i*14,40,5,0,7);c.fill()})}}
    if(cup)T2(c,['八強賽','四強賽','決賽'][mi],50,38,14,'#ffe9b0');if(rp){T2(c,'精彩重播',200,H*.2,22,'#ffd35a');T2(c,'點一下跳過',200,H-36,14,'#ffffff');c.fillStyle='#0a1222';c.fillRect(0,0,400,8);c.fillRect(0,H-8,400,8);return}
    if(mp&&st!=='end')T2(c,'賽末點',200,90,17,'#ff9a5a');else if(S.ral>3)T2(c,S.ral+' 拍',200,90,16,'#ffffff');
    /* 對手氣勢 */pill(c,314,14,74,16,'#0a1222b0');c.fillStyle=o.ki>=1?SKL[op.sk].c:'#8a9ac0';if(o.ki>.03){c.beginPath();c.roundRect(316,16,70*o.ki,12,6);c.fill()}
    const sb=sBtn();rbtn(c,...sb,arm?'#ffd35a':ki>=1?SKL[sk].c:'#4a5674',ki>=1,ki,(c,x,y,r)=>skI(c,sk,x,y-2,r*.42));if(ki>=1)T2(c,arm?'下一拍發動':'絕技',sb[0],sb[1]-48,14,'#ffffff');
    if(st==='serve'){if(!sv)T2(c,'往上滑發球',200,H*.86,19,'#ffe9b0');else T2(c,op.n+' 發球',200,H*.86,17,'#d8e4f8')}else if(n<2&&S.hi<5&&st==='play'&&b.by===1)T2(c,'球靠近時往上滑',200,H*.88,17,'#ffe9b0');
    m.draw(c,H*.2)}
  const kd=e=>{const k=e.key,d=e.type==='keydown';if(k==='ArrowLeft'||k==='a')keys.l=d;else if(k==='ArrowRight'||k==='d')keys.r=d;else if((k===' '||k==='ArrowUp'||k==='ArrowDown')&&d){if(ph==='pre'){if(k===' ')start()}else{const s=k==='ArrowDown'?600:-800,x=((keys.r?1:0)-(keys.l?1:0))*400;hist=[{x:0,y:0,t:A.t-.02},{x:x*.02,y:s*.02,t:A.t+.05}];hist[1].t=A.t;swing()}}else if(k==='Shift'&&d&&ki>=1)arm=true;else return;e.preventDefault()};addEventListener('keydown',kd);addEventListener('keyup',kd);
  /* ---- 自動試玩：q 0~1 ---- */
  const bot=(q,dt)=>{if(!auto)auto={v:[0,-700],e:0,by:0,c:0};if(st==='play'&&b.by===1){if(auto.c!==S.ral){auto.c=S.ral;auto.e=(Math.random()-.5)*lerp(1.35,.5,q)*(1+clamp((b.spd-7)*.16,0,.8)+(Math.abs(b.sd)>.4?.35:0)+(Math.abs(b.p[0]+b.v[0]*.6-pad.x)>1?.25:0));const s=Math.random();auto.v=[(o.x>0?-1:1)*Math.random()*lerp(200,620,q)*(s<.8?1:-1),op.wk===3&&q>.5&&s<.4?500:-lerp(350,1020,q*(.6+.4*Math.random()))];auto.rd=lerp(.32,.12,q)}auto.rd-=dt;if(auto.rd<0){const p=pred(3.3,1);const s=lerp(4.5,9,q)*dt;pad.gx=pad.x=pad.x+clamp(p.x+auto.e-pad.x,-s,s);const gz=p.sh?clamp(p.z,1.75,3.3):3.3;pad.gz=pad.z=pad.z+clamp(gz-pad.z,-s,s)}}else{const s=3.5*dt;pad.gx=pad.x=pad.x+clamp(-pad.x,-s,s);pad.gz=pad.z=pad.z+clamp(3.3-pad.z,-s,s)}if(ki>=1)arm=true};
  return{destroy(){removeEventListener('keydown',kd);removeEventListener('keyup',kd);A.stop()},gift(){if(ph!=='run'||ended)return'';ki=1;return'氣勢集滿，可以放絕技'},giftAt:[20,40],_every:.05,_bot(){if(ph==='pre')start();bot(.75,.05)},_A:A,
    _sim(q=.7){ph='run';svN=0;serve(0);const nv=A.v;A.v=null;let k=0,tot=0;while(!ended&&k<60*600){if(ph==='card'){ph='run';svN=0;serve(0)}bot(q,1/60);sim(1/60);A.t+=1/60;k++}A.v=nv;return{win:!!win,s:S.me+':'+S.op,g:S.gm+':'+S.go,mi,t:Math.round(k/60),hi:S.hi,op:op.n,tk}},_G:()=>({S,b,o,pad,start,sim,bot,auto:q=>{if(ph==='run'&&!rp)bot(q,1/60)},serve,get ph(){return ph},set ph(x){ph=x},get st(){return st},get ki(){return ki},set ki(x){ki=x},done:()=>ended,me:{},setRp(){rp={i:Math.max(0,rec.length-200),n:rec.length}},rec})}}};
/* 大廳：排名榜、巡迴賽 */
function lobby(g,pg,go,box){const D=pd(),L=near(),nx=L.filter(r=>r<D.r)[0]||L[0],k=HUB.day(),dr=rng(k%99991*7+3),dti=Math.floor(dr()*10),dtk=1+Math.floor(dr()*5),face=(p,s=40)=>`<span style="flex:none;width:${s}px;height:${s}px;border-radius:${s/2}px;background:${p.c};display:grid;place-items:center;color:#fff;font:800 ${s*.42}px sans-serif">${HUB.esc(p.n.slice(-2,-1))}</span>`,img=(i,t)=>`<img class="im" loading="lazy" alt="" src="${RR.url('pong-'+i+'.webp')}"${t||''}>`;
  const lad=()=>{const R=D.r,tag=['穩穩來','拚一下','大躍進'],a=[];for(let q=Math.max(1,R-4);q<=Math.min(NP+1,R+2);q++)a.push(q);if(a[0]>1)a.unshift(1);return`<div class="hbp"><h4>${R>1?'挑一個對手，贏了就搶走名次':'衛冕戰：守住世界第一'}</h4>${L.map((r,i)=>{const p=pro(r);return`<div class="ln">${face(p)}<b>第 ${r} 名　${p.n}<br><small>${GATE.includes(r)?'門神：三戰兩勝':p.hb}</small></b><button class="bt" data-k="vs" data-v="${r}">${R>1?GATE.includes(r)?'闖關':tag[i]||'挑戰':'應戰'}</button></div>`}).join('')}</div>
    <div class="hbp"><h4>世界排名</h4>${a.map(q=>q===R?`<div class="ln" style="color:#ffd166">${face({n:'你你',c:'#c8902a'},30)}<b>第 ${q} 名　你</b><span>${D.w} 勝 ${D.l} 敗</span></div>`:(p=>`<div class="ln">${face(p,30)}<b>第 ${q} 名　${p.n}<br><small>${p.wt}</small></b></div>`)(pro(q<R?q:q-1))).join('')}</div>`};
  const tour=()=>`<div class="hbg"><button class="hbc w" data-k="day" style="display:flex;align-items:center">${img(dti,' style="width:44%;flex:none"')}<span class="bd"><b>今日怪桌：${TB[dtk]}</b><small>每天換球桌和對手</small><small>${D.day.k===k?`今天最長 ${D.day.h} 拍${D.day.w?'・已獲勝':''}`:'還沒打'}</small></span></button>${EV.map((e,i)=>{const ok=D.r<=e.un,q=D.ev[i]|0;return`<button class="hbc${ok?'':' lk'}" data-k="ev" data-v="${i}" ${ok?'':'disabled'}>${img(i)}<span class="bd"><b>${e.n}</b><small>${TB[e.b]}・連贏三場</small><small style="display:flex;align-items:center;gap:6px;${q>2?'color:#ffd166':''}">${ok?`${HUB.cup(q>0,q>2?'#ffd166':q>1?'#c8d2e4':'#d8945a',18)}${['還沒奪牌','打進四強','亞軍','冠軍'][q]}`:`升到第 ${e.un} 名開放`}</small></span></button>`}).join('')}</div>`;
  const nw=EV.filter((e,i)=>D.ev[i]>=3).length;
  HUB.show(g,pg,go,box,{stats:[[D.r+'<small> 名</small>','世界排名'],[nw+'<small> / 10</small>','冠軍獎盃'],[D.bs,'最長連勝']],go:[D.r>1?`挑戰第 ${nx} 名`:'衛冕世界第一',()=>play(g,1000+nx)],tabs:[['rank','排名賽',lad],['tour','巡迴賽',tour],['up','練習室',()=>GROW.panel(g)]],on:{vs:v=>{play(g,1000+ +v);return false},ev:v=>{play(g,2000+ +v);return false},day:()=>{play(g,3000);return false}}})}
GROW.DEF.pong=[['手感系','#ff6a5a',[['sp','快攻底板','球速提高'],['sn','黏性膠皮','側旋更強']]],['穩定系','#5ac8ff',[['ct','減震握把','拍面更大、角度更準'],['ki','鬥志頭帶','氣勢累積更快']]]];
XK.add(PG,'day',163,[['d','手指拖著球拍跑，球來時往上滑就擊球，滑越快球越重'],['s','斜著滑打角度，往下拉是下旋；擊球後再往旁邊拖是側旋'],['g','先得 5 分獲勝，搶走對手的世界名次；輸了不會掉名次，連敗時對手會放鬆一點'],['h','連續對打累積氣勢，集滿後按左下角，下一拍放絕技'],['w','打太大力、角度太大會出界；球在自己這邊彈兩下就失分']]);
})();
