/* ===== 旋風桌球：一對一 3D 桌球 ===== */
(()=>{const {V,M,mb,rgb,lerp,sm,ENV,TAU,T2,pill,Msg}=RK,TW=1.52,TL=2.74,TY=1.52,BR=.085,G=12.5,OZ=-3.35,SC=2.5;
/* 對手：t 種類、hb 習慣、wk 弱點（0 短球 1 遠角 2 追身 3 下旋 4 側旋 5 快球） */
const OP=[{n:'胖達',t:'bear',f:'#ffffff',c:'#3a4a8a',c2:'#2a2a36',hb:'力氣大，老是往你左手邊打',wk:0,wt:'腳步慢，怕短球',pw:.1,sp:-.9,k:0},
 {n:'咪嚕',t:'cat',f:'#ffb060',c:'#ff7a3a',c2:'#5a3424',hb:'腳很快，愛打大角度',wk:2,wt:'打她正中間會手忙腳亂',pw:0,sp:.9,k:1},
 {n:'呱呱',t:'frog',f:'#7ae07a',c:'#2a9a6a',c2:'#1c4a3a',hb:'看到高球一定跳殺',wk:3,wt:'接不好下旋球',pw:.12,sp:.2,k:2},
 {n:'企丸',t:'penguin',f:'#2c3a60',c:'#3a7ae0',c2:'#1c2a50',hb:'愛用下旋球慢慢磨',wk:5,wt:'怕又快又重的球',pw:-.04,sp:.4,k:3},
 {n:'兔莉',t:'rabbit',f:'#fff0f6',c:'#ff6aa8',c2:'#8a3a6a',hb:'球會轉彎，落地往旁邊跑',wk:1,wt:'兩邊大角度跑不到',pw:0,sp:0,k:4},
 {n:'鐵罐',t:'robot',f:'#c8d2e4',c:'#5a6a8a',c2:'#3a4458',hb:'一左一右，照順序打',wk:4,wt:'算不出側旋的落點',pw:.08,sp:.4,k:5},
 {n:'狐小刀',t:'fox',f:'#f08a3a',c:'#7a3ae0',c2:'#2a1c4a',hb:'連打幾拍就突然放短球',wk:5,wt:'怕又快又重的球',pw:.1,sp:.7,k:6},
 {n:'無尾阿寶',t:'koala',f:'#a8b4c4',c:'#4ab88a',c2:'#3a4a5a',hb:'守得很穩，等你失誤',wk:0,wt:'懶得往前跑，怕短球',pw:-.12,sp:-.3,k:3},
 {n:'獅達',t:'lion',f:'#ffcf6a',c:'#e83a3a',c2:'#2a2028',hb:'什麼都會，越後面越兇',wk:3,wt:'急著進攻，下旋容易打掛網',pw:.16,sp:.5,k:7}];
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
/* 好友對戰：這一場的設定（房主按開始時決定），tl 是這個房間裡的累計勝負 */
const NC={pts:11,ti:0,f:1,tl:[0,0],code:''},frOf=nm=>{const f=pd().fr||(pd().fr={});return Array.isArray(f[nm])?f[nm]:[0,0]},frAdd=(nm,w)=>{const a=frOf(nm).slice();a[w?0:1]++;const f=pd().fr;delete f[nm];f[nm]=a;const k=Object.keys(f);if(k.length>20)delete f[k[0]];pdS()};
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
/* 發球用的左手（只有手掌，網格在 26s-race-pong-hand.js）：解開成三角形，同位置的法線平均成平滑面 */
const HANDS=4.1/* 公尺→遊戲單位 */;
function hand(f){const B=mb();B.mat(0);const H=PONG_HAND,dec=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u},P=new Int16Array(dec(H.p[f]).buffer),I=new Uint16Array(dec(H.i).buffer),C=dec(H.c),n=P.length/3,v=[],N=[];for(let i=0;i<n;i++){v.push([P[i*3]*1e-4*HANDS,P[i*3+1]*1e-4*HANDS,P[i*3+2]*1e-4*HANDS]);N.push([0,0,0])}
  for(let k=0;k<I.length;k+=3){const a=I[k],b=I[k+1],c=I[k+2],f=V.cross(V.sub(v[b],v[a]),V.sub(v[c],v[a]));for(const q of[a,b,c])for(let d=0;d<3;d++)N[q][d]+=f[d]}
  for(let i=0;i<n;i++)N[i]=V.nrm(N[i]);const col=i=>[C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255];for(const i of I)B.v(v[i],N[i],col(i));/* 卡通描邊：往外推一點、三角形反向，只有邊緣看得到 */const line=[.36,.17,.11],E=.0017*HANDS,o=i=>V.add(v[i],V.mul(N[i],E));for(let k=0;k<I.length;k+=3)for(const i of[I[k],I[k+2],I[k+1]])B.v(o(i),[0,-1,0],line);/* 手腕戴護腕 */const w=H.wr.map(x=>x*HANDS);/* 白色護腕，把切口收乾淨 */const m=B.m0;B.at(M.ch(m,M.T(w[0],w[1],w[2]-.012),M.S(w[3]*1.13,w[4]*1.2,1)));B.cyl(0,0,0,1,.09,'#ffffff','z',.96,24);B.cyl(0,0,.012,1.025,.022,'#e8473c','z',1.015,24);B.at(m);return B}
function bat(c,c2){const B=mb();B.mat(0);const m=B.m0;B.at(M.ch(m,M.R([1,0,0],Math.PI/2)));const r=.3;B.lathe(0,0,0,[[1e-3,-.05],[r,-.05],[r*1.03,-.035],[r*1.03,-.012]],'#1c1e2a',26,1).lathe(0,0,0,[[r*1.05,-.014],[r*1.05,.014]],'#e8c890',26,1).lathe(0,0,0,[[r*1.03,.012],[r*1.03,.035],[r,.05],[1e-3,.05]],c,26,1);B.at(m);B.mat(8).box(0,-.4,0,.1,.3,.075,'#c89058',1.3,1).box(0,-.27,0,.2,.1,.07,'#d8a468',1.5,1);B.mat(0).box(0,-.5,0,.115,.05,.09,c2);return B}
const PG={id:'pong',wing:'sandbox',cat:'act',endless:true,hubBack:'回排名榜',name:'旋風桌球',color:'#3aa0e8',
 desc:'一對一 3D 桌球。手指怎麼揮，球就怎麼走：滑多快，球就多重；往哪邊滑，球就往哪邊去；往上推球拍靠近球桌，往下拉就退後；碰到球那一刻手指往哪個方向刷，球就往哪個方向轉，上下左右斜的 360 度都行，不必往前揮；不揮只擋，會借對方的力彈回去。手指放在畫面哪裡都可以，像筆電觸控板一樣滑。沒有技能，純粹比球技；每位對手都有習慣和弱點。沒有關卡：從世界排名第 200 名開始往上打，挑一個對手，贏了就搶走他的名次；十站巡迴賽各有不同球桌和獎盃，今日怪桌每天換一次。也可以開房間，把房號傳給朋友，兩支手機連線對打。先得 5 分獲勝，打太大力會出界，球在自己這邊彈兩下就失分；好友對戰先得 11 分（或 5 分）且要贏兩分，每人輪流發兩球。',
 icon,lvName:n=>n>=4000?'好友對戰':n>=3000?'今日怪桌':n>=2000?EV[n-2000].n:`挑戰第 ${n-1000} 名`,
 prog(){const R=pd().r;return`<span class="new">${pd().w||pd().l?`世界第 ${R} 名`:'爬世界排名'}</span>`},
 lobby(pg,go,box){lobby(this,pg,go,box)},
 start(n0,el,ui){
  const D0=pd(),NET=n0===4000,FR=NET?ROOM.pl.find(p=>p.id!==ROOM.id)||{nm:'朋友'}:null,day=!NET&&n0>=3000,cup=!NET&&!day&&n0>=2000,ev0=cup?EV[n0-2000]:null,rk=NET||day||cup?0:clamp(n0-1000,1,NP),boss=GATE.includes(rk),sd=day?HUB.day()%99991:n0,dr=rng(sd*7+3),defd=D0.r<rk;
  /* 連敗時對手稍微放鬆 */const lvl=clamp((day?.12+lvR(D0.r)*.7:cup?ev0.lv:lvR(rk))-Math.min(3,D0.ls)*.03,0,1);let n=0;while(n<499&&AE(n)/230<lvl)n++;/* 兩個人的拍面、失誤容許都一樣 */if(NET)n=20;
  const ti=NET?NC.ti:day?Math.floor(dr()*10):cup?n0-2000:(Math.floor(rk/20)+3)%10,tk=day?1+Math.floor(dr()*5):cup?ev0.b:0,th=RC.TH[ti],env=ENV[th.e],r=rng((Math.random()*1e9)|0),up=k=>NET?0:PK('pong',k),PTS=NET?NC.pts:boss||cup?3:5,mx0=D0.w;
  let kt=clamp(RK.opt('pong',NET?'ktn':'kt',0),0,3),eco,ph='pre',t=0,spin=0,mesh=null;const lk=i=>!NET&&mx0<RK4[i].un,m=Msg(),say=m.say;
  const o0=(sd*3)%8,FO=NET?[{...OP[0],n:FR.nm,hb:'',wt:'',wk:0}]:cup?[OP[o0],OP[(o0+3)%8],n0===2009?OP[8]:OP[(o0+5)%8]]:day?[{...OP[Math.floor(dr()*8)]}]:[pro(rk)];let mi=0,op=FO[0],os=0;
  const S={me:0,op:0,gm:0,go:0,lost:0,hi:0,ral:0};let sv=0,svN=0,st='wait',wt=0,slow=1,shake=0,ended=false,win=0;
  const pad={x:0,y:TY+.5,z:3.3,gx:0,gz:3.3,vx:0,vz:0,sw:0,sp:0,rl:0,rc:0,sq:0,tr:[],so:[0,0,0,0,0,0],so2:[0,0,0,0,0,0],sn:[0,0,0],st:[]},o={x:0,z:OZ,tx:0,tz:OZ,y:0,ph:0,rd:0,sw:9,tc:9,hx:0,hy:0,mv:0,cel:0,sad:0,seq:0,air:0};let fg=null,hist=[],keys={},auto=null,ks=null,clk=null,hold=null,shot=null,kick=[0,0],woo=0;
  const b={p:[0,2.2,3.2],v:[0,0,0],ax:0,g:G,top:0,sd:0,on:0,by:0,sv:0,bn:[0,0],a:0,tr:[],dead:0,cord:0};let rec=[],rp=null;
  /* 連線狀態：rn 第幾球、f 誰先發（1 我先）、rb 朋友的球拍、rt 來回延遲、off 畫面上的球追到真正位置的差距 */
  const N={rn:0,f:0,gm:0,rdy:[0,0],rb:{x:0,y:TY+.48,z:3.3,rl:0,pt:0,sw:0,sp:0,rc:0},to:null,rt:[],D:.12,pT:0,piT:0,q:0,ms:'',sa:0,ac:0,k:1,s:0,r:0,arr:0,off:[0,0,0],bye:'',res:null,hold:0};
  const nH=()=>tk===3?.32+.2*Math.sin(t*1.1):.32,holes=()=>tk===2?[-1,1].map(s=>[Math.sin(t*.55+s)*.85,s*(1.55+.35*Math.cos(t*.4)),.36]):[],posts=tk===4?[[-.8,-1.25],[.8,-1.25],[-.8,1.25],[.8,1.25]]:[];
  const inT=(x,z)=>tk===1?(x/(TW*1.12))**2+(z/TL)**2<=1.01:Math.abs(x)<=TW+.03&&Math.abs(z)<=TL+.03,inH=(x,z)=>holes().some(h=>Math.hypot(x-h[0],z-h[1])<h[2]);
  /* ---- 球的物理（一步） ---- */
  const step=(b,dt,ev)=>{const y0=b.p[1],z0=b.p[2];b.v[1]-=b.g*dt;b.v[0]+=b.ax*dt;for(let i=0;i<3;i++)b.p[i]+=b.v[i]*dt;
    if(z0*b.p[2]<=0&&z0!==b.p[2]&&Math.abs(b.p[0])<TW+.3){const h=TY+nH();if(b.p[1]<h+BR*.3&&b.p[1]>TY-.1){if(b.p[1]>h-.07){b.v[2]*=.55;b.v[1]=1.6;b.cord=1;ev&&ev('cord')}else{b.p[2]=z0;b.v[2]*=-.12;b.v[0]*=.3;ev&&ev('net')}}}
    if(b.v[1]<0&&y0>=TY+BR-.02&&b.p[1]<TY+BR&&inT(b.p[0],b.p[2])){if(inH(b.p[0],b.p[2])){ev&&ev('hole');b.v=[0,-3,0];b.p[1]=TY-.3;return}b.p[1]=TY+BR;const q=tk===5?.8:.9;b.v[1]=Math.min(5.6,-b.v[1]*q+(b.top<0?.35:0));if(b.top>0)b.v[2]*=1+.12*b.top;else b.v[2]*=1+.3*b.top;if(tk===5)b.v[2]*=1.08;b.v[0]+=b.sd*(b.by&&!NET?1.25:1.55);b.ax*=.25;b.g=G;b.top*=.4;b.sd*=.3;ev&&ev('bounce')}
    for(const q of posts){const dx=b.p[0]-q[0],dz=b.p[2]-q[1],d=Math.hypot(dx,dz);if(d<.19&&b.p[1]<TY+.42&&b.p[1]>TY){const nx=dx/d,nz=dz/d,k=b.v[0]*nx+b.v[2]*nz;if(k<0){b.v[0]-=2*k*nx;b.v[1]+=1.2;const f=Math.sign(b.v[2]);b.v[2]-=.9*k*nz;if(Math.sign(b.v[2])!==f)b.v[2]=f*Math.abs(b.v[2])*.6;ev&&ev('post')}}}};
  /* 從 p 打到 (x,z) 落點：T 秒；回傳速度 */
  const solve=(p,x,z,T,g,ax)=>[(x-p[0]-.5*ax*T*T)/T,(TY+BR-p[1]+.5*g*T*T)/T,(z-p[2])/T];
  const clear=(p,z,T,g)=>{const u=p[2]/(p[2]-z)*T,vy=(TY+BR-p[1]+.5*g*T*T)/T;return p[1]+vy*u-.5*g*u*u-(TY+nH()+.1)};
  /* 預測球什麼時候、在哪裡到達 z 平面 */
  const pred=(z,s=Math.sign(z))=>{const q={p:b.p.slice(),v:b.v.slice(),ax:b.ax,g:b.g,top:b.top,sd:b.sd};let u=0,bn=b.dead?0:b.bn[s>0?0:1];while(u<2.2){step(q,1/90,k=>{if(k==='bounce'){if(Math.sign(q.p[2])===s)bn++}});u+=1/90;if(bn>1||q.p[1]<.2)return{x:q.p[0],y:Math.max(.6,q.p[1]),z:q.p[2],t:u,sh:1};if((q.p[2]-z)*s>=0&&bn)return{x:q.p[0],y:q.p[1],z:q.p[2],t:u}}return{x:q.p[0],y:TY+.5,z,t:u,sh:1}};
  /* ---- 出球 ---- */
  function shoot(by,x,z,T,top,sd,lift){const s=by?-1:1;b.by=by;b.sv=0;b.bn=[0,0];b.top=top;b.sd=sd;b.cord=0;b.on=1;
    b.g=G*(1+(by?.55:.85)*Math.max(0,b.top)-(by?.18:.34)*Math.max(0,-b.top));b.ax=sd*(by?3.2:9.5);let k=0;const lim=lift===undefined?1.7:lift,T0=T;while(clear(b.p,z,T,b.g)<0&&T<T0*lim&&k++<60)T*=1.02;b.v=solve(b.p,x,z,T,b.g,b.ax);b.spd=Math.hypot(...b.v);S.ral++;S.hi=Math.max(S.hi,S.ral)}
  /* ---- 手勢：直接讀手指的真實軌跡（含一格之內的細點與時間），換算成連續的力道、方向、摩擦 ---- */
  const now=()=>clk===null?performance.now()/1000:clk;
  /* 最近 .045 秒的滑動速度（最小平方直線，比只看兩點穩） */
  const vel=i=>{const e=hist[i];let n=0,st=0,sx=0,sy=0,tt=0,tx=0,ty=0;for(let j=i;j>=0&&(e.t-hist[j].t<=.045||n<2)&&e.t-hist[j].t<.12;j--){const q=hist[j],t=q.t-e.t;n++;st+=t;sx+=q.x;sy+=q.y;tt+=t*t;tx+=t*q.x;ty+=t*q.y}const d=n*tt-st*st;return n<2||d<1e-9?[0,0]:[(n*tx-st*sx)/d,(n*ty-st*sy)/d]};
  /* 手指往來球那邊滑、拍子還沒到位的那一段是「接球」：不算旋轉和力道；到位之後的滑動才是「刷球」。x 是扣掉接球之後的手勢位置，rx 是手指真正的位置 */
  let am=null,amT=-1,ch=null;const gap=()=>{if(st!=='play'||b.by!==1||hold||!(b.v[2]>0))return 0;if(t!==amT){amT=t;am=pred(pad.z-.1,1).x}return clamp(am,-2.6,2.6)-pad.gx};
  const feed=(x,y,t)=>{const l=hist[hist.length-1];if(l&&t<=l.t)return;let c=0,dx=0,g=0;if(l){dx=x-l.rx;g=gap();if(dx*g>0)c=dx*sm(.14,.36,Math.abs(g));/* 同一下接球滑過頭一點點，還是算接球；但衝過球很多就是「刷過去」，整下都算旋球（靠邊的球容許滑過頭多一點） */if(ch&&(t-ch.last>.07||dx*ch.s<0||!ch.brush&&t-ch.t0>.3))ch=null;if(!ch&&Math.abs(c)>Math.abs(dx)*.5)ch={s:Math.sign(dx),t0:l.t,am};if(ch){ch.last=t;if(!ch.brush&&(pad.gx+dx/68-ch.am)*ch.s>.3+.4*sm(.7,1.2,Math.abs(ch.am))){ch.brush=1;for(let k=1;k<hist.length;k++)if(hist[k].t>ch.t0){const e=hist[k];e.x=hist[k-1].x+e.rx-hist[k-1].rx;const v=vel(k);e.vx=v[0];e.vy=v[1];e.sp=Math.hypot(...v)}}c=ch.brush?0:dx}}
  hist.push({x:l?hist[hist.length-1].x+dx-c:x,rx:x,y,z:pad.gz,t});while(hist.length>90||t-hist[0].t>.6)hist.shift();const e=hist[hist.length-1],v=vel(hist.length-1);e.vx=v[0];e.vy=v[1];e.sp=Math.hypot(...v);if(l)drag(dx,y-l.y)};
  /* 回傳 sp 快慢（這一揮最快的時候）、ux,uy 方向（碰球那一刻手指正在往哪刷）、len 這一揮有多長 */
  let lat=null;/* 球快到時刷過的那一下先記著：人手常常早一點點刷完，球碰到拍子時照樣算 */
  const gest=()=>{const g=gest0(),T=now();if(auto||!lat||T-lat.t>.3)return g;const k=1-clamp((T-lat.t-.13)/.17,0,1);return lat.sp*k>g.sp?{...lat,sp:lat.sp*k,vy:lat.uy*lat.sp*k}:g};
  const latch=()=>{if(auto||!inZone())return;const g=gest0();if(g.sp>240&&g.len>34&&(!lat||now()-lat.t>.3||g.sp>=lat.sp*(1-(now()-lat.t)*3)))lat={...g,t:now(),at:path.map(q=>({x:q.x,z:q.z}))}};
  /* 剛剛在球快到時刷過：那一下掃過的地方再算 .25 秒，早一點刷完也打得到 */const reachPts=()=>lat&&lat.at&&now()-lat.t<.25?path.concat(lat.at):path;
  const gest0=()=>{const T=now(),as=(v,len)=>{const sp=Math.hypot(...v)||1;return{sp,ux:v[0]/sp,uy:v[1]/sp,vy:v[1],len}};if(auto)return as(auto.v,auto.l||130);if(ks&&T-ks.t<.18)return as(ks.v,130);
    let k=0,b=-1;for(let i=hist.length-1;i>=0;i--){const a=T-hist[i].t;if(a>.15)break;const w=hist[i].sp*(1-clamp((a-.04)/.11,0,1));if(w>k){k=w;b=i}}if(b<0||k<25)return{sp:0,ux:0,uy:-1,vy:0,len:0};
    let e=hist.length-1;while(e>b&&hist[e].sp<hist[b].sp*.45)e--;const E=hist[e],ux=E.vx/E.sp,uy=E.vy/E.sp;let len=0;for(let i=e;i>0&&E.t-hist[i-1].t<.32&&hist[i-1].sp>90;i--)len+=Math.hypot(hist[i].x-hist[i-1].x,hist[i].y-hist[i-1].y);/* 引拍量 0～1：往前揮之前 .4 秒內手指往下拉的距離 */let bk=0;if(uy<-.3){let low=b;while(low>0&&E.t-hist[low-1].t<.4&&hist[low-1].y>hist[low].y+.2)low--;while(low>0&&E.t-hist[low-1].t<.4&&Math.abs(hist[low-1].y-hist[low].y)<=.2)low--;let top=low;while(top>0&&E.t-hist[top-1].t<.6&&hist[top-1].y<=hist[top].y+.5)top--;bk=clamp((hist[low].y-hist[top].y-15)/60,0,1)}return{sp:k,ux,uy,vy:uy*k,len,bk}};
  /* 手勢→力道 p、旋轉：360 度，往哪個方向刷就往哪個方向轉（top 上下、sd 左右），刷越快、越長轉越多；x 橫向帶球 */
  /* 力道看往前滑多快：每秒 200 點以下沒有力道，約 1600 到頂；橫刷、下切的速度只算一部分。揮之前先往後拉（引拍）再多一點 */
  const POW=g=>{const x=clamp((g.sp*(.45+.55*clamp(-g.uy,0,1))-200)/1400,0,1);return clamp(1-(1-x)**1.7+(g.bk||0)*.12*sm(250,700,g.sp),0,1)};
  const stroke=g=>{const R4=RK4[kt],p=POW(g),u=-g.uy,w=sm(-.45,.45,u),m=Math.min(1.3,1.32*(1-Math.exp(-g.sp/480))*(.45+.55*clamp((g.len-14)/56,0,1))*sm(150,620,g.sp)*(1+(R4.a[1]-3)*.07+up('sn')*.05));
    /* 上下各留 20 度、左右各留 10 度：差不多直的就當直的，手指歪一點不會亂拐 */const D=.35,D2=.17,a=Math.atan2(Math.abs(g.ux),Math.abs(u)),a2=clamp((a-D)/(Math.PI/2-D-D2),0,1)*Math.PI/2;return{p,w,m,u,top:m*Math.cos(a2)*(u<0?-1:1),sd:m*Math.sin(a2)*Math.sign(g.ux),x:1.3*Math.tanh(g.ux*g.sp/900)*(1-.4*g.ux*g.ux)}};
  const easy=n<10?.25:n<40?.55:1;
  /* 碰到球：球先黏在拍面上一瞬間（越重越久），這段時間手指怎麼帶，球就怎麼走 */
  function touch(){const g=gest(),q=stroke(g),off=clamp(b.p[0]-pad.x,-REACH()*.6,REACH()*.6);hold={cx:b.p[0],t:0,d:.006+.016*q.p,off,p:q.p,it:b.top0||0,is:b.sd0||0,sp:b.spd||6,sv:0};pad.sq=.6+q.p*.8;pad.rc=.35+q.p;const sweet=1-clamp(Math.abs(off)/REACH(),0,1)**2;pock(q.p,sweet,Math.abs(q.top)+Math.abs(q.sd));buzz(6+q.p*22);spark(q.p,sweet)}
  function holdStep(dt){const h=hold;h.t+=dt;const g=gest();if(!h.sv)b.p=[b.p[0],lerp(b.p[1],pad.y,.2),Math.min(b.p[2],Math.max(pad.z-.13,b.p[2]-.3))];else b.p=[lerp(b.p[0],clamp(pad.x-.1,(h.x0??(h.x0=b.p[0]))-.4,h.x0+.4),.5),lerp(b.p[1],pad.y,.5),lerp(b.p[2],pad.z-.13,.5)];if(h.t<h.d)return;hold=null;if(h.sv)serveHit(0,g.sp>h.g.sp?g:h.g);else hit(g,h)}
  /* 球出去後 .09 秒內手指才揮起來（人手常常慢一點點）：照比較用力的這一下重算 */let late=null;
  function lateStep(dt){const l=late;l.t+=dt;if(st!=='play'||b.by!==0||b.bn[1]){late=null;return}const g=gest();if(g.sp>l.sp*1.15+90&&g.uy<.5){S.ral--;hit(g,l.h,l)}if(late===l&&l.t>=.09)late=null}
  function hit(g,h,redo){const R4=RK4[kt],q=stroke(g),R=REACH(),sweet=1-clamp(Math.abs(h.off)/R,0,1)**2,good=Math.abs(h.off)<.17,ct=(R4.a[2]-3)*.04+up('ct')*.03,hi=clamp((b.p[1]-TY-.75)/1.1,0,1);let{p,top,sd}=q,x,z,T,lift;
    /* 不揮只擋：借對方的力 */const pb=Math.max(p,clamp(.16+(h.sp-5)*.035,.1,.36));p=pb*lerp(.82,1,sweet);
    x=h.cx*.24+q.x*1.25+h.off*.36;
    const Td=lerp(1.28,NET?.5:.33,p**.9)*(1-(R4.a[0]-3)*.035-up('sp')*.025)*(1-.2*hi*p),zd=-lerp(1.2,2.42,p),Tc=lerp(1.2,.72,p),zc=-lerp(.95,2.25,p);T=lerp(Tc,Td,q.w);z=lerp(zc,zd,q.w);
    /* 又快又平、球又低：容易飛出界，帶上旋就壓得住 */const wild=Math.max(0,p-.95)*(1-clamp(top,0,1)*.8)*(1-hi*.85)*q.w;if(wild>0){z-=wild*7*(1-ct*4)*easy;lift=1.15}
    /* 對方的旋轉會吃進來：擋上旋會冒高偏長，碰側旋會被帶偏，自己摩擦越多越不受影響 */const eat=(1-clamp(Math.abs(top)+Math.abs(sd)*.5,0,1)*.8)*(1-ct*3)*(1-up('ki')*.12)*easy;if(h.it>0){z-=h.it*.32*eat;T*=1+.12*h.it*eat}x+=h.is*.42*eat;
    if(Math.abs(x)>1.32)x=Math.sign(x)*(1.32+(Math.abs(x)-1.32)*Math.max(.05,.34*Math.min(1,easy+.15)-ct*2));
    if(good)T*=.96;T/=1+Math.min(.3,S.ral*.013);
    late=redo?redo:{t:0,h};late.sp=g.sp;shoot(0,x,z,T,top,sd,lift);/* 下旋來球沒有往上刷：會往下掉 */if(h.it<0){const d=-h.it*clamp(.42-top,0,1)*q.w*easy*(1-ct*3);if(d>0)b.v[1]-=d*1.5}
    if(NET)ROOM.send({t:redo?'hu':'h',rn:N.rn,k:S.ral,p:b.p,v:b.v,x:[b.ax,b.g,b.top,b.sd,b.spd],q:p});after(q,p,sweet);if(!redo&&p>.82)say('重擊！','#ffb84a',24);else if(good&&p>.6&&!redo)say('正中拍心','#ffe07a',17);think()}
  /* 出球後：拍子順勢帶出去、鏡頭往前頂一下、下方顯示這一拍的力道與旋轉 */
  const after=(q,p,sweet)=>{lat=null;pad.sw=1;{const g=gest(),d=swingDir(g);if(sg)sg.d=d;else if(q.p>.12&&(g.sp>150||q.m>.2))sg={d,t:0}}/* 只有往前揮才往前送，擋球和刷球拍子留在原地 */pad.sp=q.p*clamp(q.u,0,1);kick[0]=p;kick[1]=q.x;if(p>.7)shake=Math.max(shake,(p-.7)*.35);shot={p,m:q.m,top:q.top,sd:q.sd,sweet,l:.9}};
  /* 旋轉名稱：八個方向，每 45 度一種；箭頭則照實際角度畫 */
  const KD=['右側旋','右側上旋','上旋','左側上旋','左側旋','左側下旋','下旋','右側下旋'],kind=q=>q.m<.2?(q.p<.3?'輕擋':'平擊'):KD[(Math.round(Math.atan2(q.top,q.sd)/(Math.PI/4))+8)%8];
  /* 擊球聲：短促的木板聲＋膠皮聲，力道越大越亮越脆，摩擦多會有刷的聲音 */
  let nz=null;const pock=(p,sweet,spn,far)=>{if(muted||navigator.webdriver)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime,G0=(far?.35:1)*(.35+.65*p),out=ac.createGain();out.gain.value=G0;out.connect(ac.destination);if(!nz){nz=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const ns=(f,Q,g,d,at=0)=>{const s=ac.createBufferSource(),l=ac.createBiquadFilter(),e=ac.createGain();s.buffer=nz;l.type='bandpass';l.frequency.value=f;l.Q.value=Q;e.gain.setValueAtTime(g,t+at);e.gain.exponentialRampToValueAtTime(1e-4,t+at+d);s.connect(l).connect(e).connect(out);s.start(t+at);s.stop(t+at+d+.01)},tn=(f,f2,g,d,ty)=>{const s=ac.createOscillator(),e=ac.createGain();s.type=ty||'sine';s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f2,t+d);e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(1e-4,t+d);s.connect(e).connect(out);s.start(t);s.stop(t+d+.01)};
    const f=(620+620*p)*(.72+.28*sweet)*(far?.88:1);ns(f*2.6,1.4,.75,.016+.012*p);ns(9500,.8,.1+.25*p*sweet,.012);tn(f,f*.86,.34,.045+.03*sweet);tn(f*2.32,f*2.1,.13*sweet,.03);if(p>.45)tn(190,70,.4*(p-.45)/.55,.075);if(spn>.5)ns(4200,.9,.16*Math.min(1.6,spn),.07,.006)}catch(e){}};
  /* 球落桌：更高更短的一聲 */const tock=(k=1)=>{if(muted||navigator.webdriver)return;beep(1080,.03,'sine',.09*k);beep(2250,.016,'triangle',.04*k)};
  const buzz=ms=>{try{if(!muted&&navigator.vibrate)navigator.vibrate(Math.round(ms))}catch(e){}};
  const spark=(p,sweet)=>{const v=A.v;if(!v)return;const q=b.p.slice();v.spawn({p:q,l:.1+.07*p,s:.13+.12*p,gr:.9+1.5*p,k:3,c:sweet>.85?'#ffe9a0':'#ffffff',a:.5+.5*p,add:1});if(p>.35)v.boom(q,sweet>.85?['#ffd35a','#ffffff']:'#ffffff',Math.round(p*12),2+4*p,.07+.05*p,{l:.28})};
  const fx=(k,p)=>{const v=A.v;if(!v)return;const q=p.slice();v.boom(q,k?['#ffd35a','#ffffff']:'#ffffff',k?14:6,4,.13,{l:.35});if(k)v.spawn({p:q,l:.25,s:.3,gr:4,k:3,c:'#ffe9a0',add:1})};
  /* ---- 對手 ---- */
  const SKo=()=>clamp(.12+lvl*.75+(mi*.06)+(boss?.1+.08*lvl:cup?-.1:0)+(S.ral>8?-.04:0),0,1);
  function think(){if(NET){plan();return}/* 玩家出球後，對手判斷要跑去哪 */const k=SKo();let q=pred(OZ);if(q.sh&&q.z>OZ){q=pred(Math.max(-1.9,q.z+.0)+.0)||q}let x=q.x,bad=0;
    const wk=op.wk,hard=b.spd>9.2,far=Math.abs(q.x-o.x)>1.3,short=q.z>-2.3;const w=(wk===0&&short)||(wk===1&&Math.abs(q.x)>1.15)||(wk===2&&Math.abs(q.x-o.x)<.28&&S.ral>1)||(wk===3&&b.top<-.3)||(wk===4&&Math.abs(b.sd)>.4)||(wk===5&&hard);
    /* 看錯旋轉 */if(Math.abs(b.sd)>.4&&r()>k*.8+.12)x-=b.sd*.45;
    o.tx=clamp(x,-2.5,2.5);o.tz=q.sh?Math.max(OZ,Math.min(-1.7,q.z)):OZ;o.rd=lerp(.3,.09,k);o.tc=q.t;o.hx=q.x;o.hy=q.y;
    /* v173 出球變乾淨好打，中段以上的對手失誤要跟著收斂，勝率才和以前差不多 */o.err=lerp(1,.35,sm(.08,.42,lvl))*(lerp(.15,.0,k)+(w?lerp(.3,.1,k):0)+bad+clamp((b.spd-8.5)*.022,0,.16)*(1-k*.5)+clamp(Math.hypot(b.top,b.sd)-.7,0,1)*(.07+.2*(1-k))+Math.max(0,S.ral-8)*.007)}
  const ospd=()=>lerp(2.7,6.2,SKo())+op.sp*.7;
  function oppHit(){const k=SKo(),q=r();o.sw=0;b.top0=b.sd0=0;o.air=b.p[1]>TY+1.35&&(op.k===2||k>.6)?1:0;const e=o.err;
    if(q<e*.55){/* 失誤：掛網或出界 */const net=r()<.55;b.p[1]=Math.max(b.p[1],TY+.25);shoot(1,(r()-.5)*2,net?1.2:TL+.5+r()*.7,net?.42:.75,0,0,1);if(net){b.v[1]=Math.min(b.v[1],1.4)}fx(0,b.p);pock(.2,.3,0,1);return}
    if(q<e){/* 勉強回高球，機會來了 */shoot(1,(r()-.5)*1.6,1.7+r()*.5,1.25,0,0);fx(0,b.p);pock(.1,.4,0,1);say('機會球！','#ffd35a',22);o.sad=.5;return}
    let p=clamp(.15+k*.72+op.pw+(r()-.5)*.25+(o.air?.35:0),0,1.15),x,z=lerp(1.6,2.4,r()),top=p*.9,sd=0;const away=-Math.sign(pad.x||(r()-.5));
    if(op.k===0)x=r()<.75?-.95:.6;else if(op.k===1)x=away*(1+.25*r());else if(op.k===5){o.seq^=1;x=o.seq?1.0:-1.0}else x=(r()<.35+.4*k?away:(r()<.5?-1:1))*lerp(.3,1.32,Math.min(1,k+.15)*r()**lerp(.7,.3,k));
    if((op.k===3||op.k===7&&r()<.3)&&r()<.65){top=-(.5+.4*k);p*=lerp(.4,.85,k)}if(op.k===4&&r()<.7||(k>.45&&r()<.3)){sd=(r()<.5?-1:1)*lerp(.3,.85,k);p*=op.k===4?.8:.9}if((op.k===6&&S.ral>4||k>.55)&&r()<.22&&n>12){z=.95;p=.12+.2*k;top=-.6}
    x=clamp(x,-1.36,1.36);let T=lerp(1.08,.55,p)*(1-.16*k*(o.air?1:0))*(1-.1*Math.max(0,k-.5)*2);T/=1+Math.min(.34,S.ral*.013);
    shoot(1,x,z,T,top,sd);fx(0,b.p);pock(clamp(p,0,1),1,Math.abs(top),1);b.top0=top;b.sd0=sd}
  /* ---- 計分 ---- */
  function point(me,why,far){if(st!=='play')return;/* 連線時：球已經落在朋友那邊，接不接得到由朋友那邊說了算 */if(NET&&!far){if(b.by===0&&b.bn[1]>0)return;if(b.by===1)ROOM.send({t:'pt',rn:N.rn,w:me?1:0,y:why,s:[S.me+(me?1:0),S.op+(me?0:1)]})}st='point';wt=me?1.15:1.4;b.dead=1;if(me)S.me++;else{S.op++;S.lost++}say(why,me?'#8aec8a':'#ff9a8a',22);if(me){[660,880,1175].forEach((f,i)=>beep(f,.12,'triangle',.06,i*.06));o.sad=1;if(A.v)A.v.boom([0,3.4,0],['#ff5a7a','#ffd35a','#5ae0ff','#8aec8a'],26,6,.18,{l:1})}else{beep(196,.25,'triangle',.07);o.cel=1.2}
    S.ral0=S.ral;S.ral=0;if((S.me>=PTS||S.op>=PTS)&&(!NET||Math.abs(S.me-S.op)>1)){const w=S.me>S.op;wt=1.1;st='game';win=w}}
  function nextGame(){const w=win;if(NET){netOver(w);return}if(boss){if(w)S.gm++;else S.go++;if(S.gm<2&&S.go<2){say(`第 ${S.gm+S.go+1} 局`,'#ffffff',34);S.me=S.op=0;serve(S.gm+S.go&1);return}return over(S.gm>S.go)}
    if(cup&&w&&mi<2){mi++;op=FO[mi];S.me=S.op=0;say(mi===1?'晉級四強！':'闖進決賽！','#ffd35a',34);ph='card';wt=2.6;mkOpp();o.x=0;o.sad=o.cel=0;return}over(w)}
  function over(w){if(ended)return;ended=true;st='end';const x=boss?`局數 ${S.gm}：${S.go}`:`${S.me}：${S.op}`,R0=D0.r;let ti2='',tx='',gn=0;
    if(w){D0.w++;D0.st++;D0.ls=0;D0.bs=Math.max(D0.bs,D0.st);say(cup?'冠軍！':boss?'闖過門神！':'獲勝！','#ffd35a',42);o.sad=3;[523,659,784,1047].forEach((f,i)=>beep(f,.2,'triangle',.07,i*.1))}else{D0.l++;D0.st=0;D0.ls++;o.cel=3}
    if(cup){const e=n0-2000,q=w?3:mi,p=D0.ev[e]|0;D0.ev[e]=Math.max(p,q);if(w){D0.r=Math.max(1,D0.r-(p<3?6:2));gn=p<3?8:3}else gn=mi;ti2=w?'冠軍！':mi===2?'亞軍':'四強';tx=w?`${ev0.n}冠軍`:mi===2?'決賽差一點，冠軍獎盃還在等你':`停在${['八強','四強'][mi]||'八強'}`}
    else if(day){const k=HUB.day(),b=D0.day.k===k?D0.day:{k,h:0,w:0};b.h=Math.max(b.h,S.hi);b.w=b.w||(w?1:0);D0.day=b;gn=w?4:1;ti2='贏了！';tx=`今天最長對打 ${b.h} 拍`}
    else if(w){if(rk<D0.r)D0.r=rk;gn=boss?6:rk<R0?2:1;ti2=D0.r<R0?`升到第 ${D0.r} 名！`:'守住了！'}
    const L=near().filter(x=>x<D0.r),nx=L[0],c0=EV.findIndex((e,i)=>D0.r<=e.un&&!(D0.ev[i]>=3)),nu=RK4.find(q=>q.un>D0.w),ne=EV.find(e=>e.un<D0.r);
    const tip=!w?(boss?S.gm===1:S.op-S.me<2)?'只差一點，再打一次就贏了':op.wt:nu&&nu.un-D0.w<=3?`再贏 ${nu.un-D0.w} 場拿到${nu.n}`:ne&&D0.r-ne.un<=12?`再升 ${D0.r-ne.un} 名就能打${ne.n}`:D0.st>1?`${D0.st} 連勝中`:D0.r>1?`離第一名還有 ${D0.r-1} 名`:'世界第一，守住王座';
    pdS();if(gn)GROW.earn('pong',gn);RK.best('pong',0,S.hi,1);PG._ot=ti2;if(w&&!cup&&!day&&nx)PG._nx=[`挑戰第 ${nx} 名`,()=>play(PG,1000+nx)];
    A.after(1.6,()=>w||cup&&mi===2?A.win(cup?(w?3:2):boss?(S.go?2:3):S.lost<=1?3:S.lost<=3?2:1,`${tx?tx+'・':''}${x}・最長 ${S.hi} 拍${gn?`・星晶 +${gn}`:''}。${tip}`):A.lose(cup?`停在${['八強','四強'][mi]||'八強'}`:`${op.n} 獲勝`,`${x}・最長 ${S.hi} 拍。${tip}`))}
  /* 發球：先高拋，球往下掉的時候揮拍；沒揮到就接住重拋，不扣分 */let toss=null;
  /* REL 秒放手。之前球一直在掌心裡跟著手走：先往下收 .12 秒，再加速往上送；放手後才照拋物線飛 */
  const TY0=TY+.62,TG=6,DIP=.12,REL=.42,LIFT=.6,TV=Math.min(3,2*LIFT/(REL-DIP))/* 放手那一刻手的速度＝球速 */,AP=REL+TV/TG,BR0=BR+PONG_HAND.top*HANDS;
  const handY=u=>u<DIP?-.2*Math.sin(u/DIP*Math.PI/2):u<REL?-.2+LIFT*((u-DIP)/(REL-DIP))**2:-.2+LIFT+TV*.06*(1-Math.exp(-(u-REL)/.06));
  const tossY=u=>u<REL?TY0+handY(u):TY0+LIFT-.2+TV*(u-REL)-.5*TG*(u-REL)**2;
  /* 球掉到拍子的高度附近才算打到：早一點揮的先記著，拍子不用自己跑去接 */
  const hittable=()=>toss&&toss.t>AP&&tossY(toss.t)<TY0+.5&&tossY(toss.t)>TY0-.3;
  /* 左手托球的位置：在球拍左邊 */const handAt=()=>[pad.x-.72,TY0-BR0,Math.max(TL+.2,pad.z-.3)];
  const tossUp=()=>{if(st!=='serve'||sv||toss||hold)return;const h=handAt();toss={t:0,x0:h[0],x:pad.x-.33,z:h[2],h,q:null};beep(520,.06,'sine',.05);if(NET)ROOM.send({t:'ts',rn:N.rn,x:toss.x,z:toss.z})};
  function serve(who){toss=null;pad.hin=0;sv=who;path=[];pad.sn=[0,0,0];late=null;sg=null;N.arr=0;st='serve';b.on=0;b.dead=0;b.tr=[];S.ral=0;hold=null;b.top0=b.sd0=0;b.spd=6;wt=who?1.05:0;o.tx=0;o.tz=OZ;o.sad=0;o.cel=0;rec=[]}
  const nextServe=()=>{if(NET){N.rn++;serve(netSv());return}svN++;serve(Math.floor(svN/2)&1)};
  function serveHit(who,g){const s=who?-1:1,q=who?null:stroke(g);if(!who){sg={d:swingDir(g),t:0};if(!D0.sk){D0.sk=1;pdS()}/* 發過球就不再提示 */}b.p=who?[o.x+.5,b.p[1],OZ+.35]:b.p.slice();toss=null;b.top=0;b.sd=0;b.by=who;b.bn=[0,0];b.on=1;b.sv=1;b.dead=0;b.cord=0;const p=who?clamp(.2+SKo()*.7,0,.9):clamp((q.p-.2)/.7,.05,1),x=clamp(who?(r()-.5)*1.96:pad.x*.2+q.x*1.15,-1.3,1.3);b.g=G;b.ax=0;const z1=s*1.75,x1=lerp(b.p[0],x,.35),T1=.26;b.v=solve(b.p,x1,z1,T1,G,0);b.nx=[x,-s*lerp(1.2,2.25,p),lerp(.8,.5,p),who?(r()<lvl*.6?(r()-.5)*1.6:0):q.sd,who?0:q.top*.8];st='play';S.ral=1;b.spd=7;if(NET)ROOM.send({t:'sv',rn:N.rn,p:b.p,v:b.v,nx:b.nx,q:q.p,s:[S.me,S.op]});if(who){o.sw=0;pock(.4,1,0,1)}else after(q,q.p,1)}
  const ev=k=>{const z=Math.sign(b.p[2])>0?0:1;/* 0 玩家半邊 1 對手半邊 */if(k==='bounce'){tock(b.dead?.5:1);if(A.v){A.v.spawn({p:[b.p[0],TY+.02,b.p[2]],l:.2,s:.12,gr:1.6,k:3,c:'#ffffff',a:.7})}if(b.dead)return;b.bn[z]++;
      if(b.sv&&z===b.by&&b.bn[z]===1){/* 發球：自己這邊彈一下再過網 */const q=b.nx;let T=q[2];const tp=q[4]||0;b.g=G*(1+.55*Math.max(0,tp)-.18*Math.max(0,-tp));b.ax=q[3]*(b.by&&!NET?0:2.4);while(clear(b.p,q[1],T,b.g)<0&&T<1.2)T*=1.03;b.v=solve(b.p,q[0],q[1],T,b.g,b.ax);b.sd=b.sd0=q[3];b.top=b.top0=tp;b.sv=2;if(b.by===0)think();return}
      if(z===b.by){point(b.by===1,b.by?'對手失誤':'沒有過網');return}if(b.bn[z]>1){point(z===1,z===1?'漂亮，得分！':'彈了兩下');return}if(!inEdge())return}
    else if(k==='net'){beep(150,.12,'triangle',.08);if(!b.dead){point(b.by===1,b.by?'對手掛網':'掛網了')}}
    else if(k==='cord'){beep(500,.05,'triangle',.06);say('擦網！','#ffe9a0',18);if(b.by===0)think()}
    else if(k==='post'){beep(900,.08,'square',.05);if(A.v)A.v.boom(b.p.slice(),'#ff8ad8',9,4,.14);if(b.by===0&&b.bn[1])think()}
    else if(k==='hole'){beep(120,.3,'sine',.09);if(!b.dead)point(b.by===0?(z===1):(z===0?false:true),z===1?'進洞得分！':'掉進洞了')}};
  const inEdge=()=>{const e=tk===1?0:TW-Math.abs(b.p[0]);if(tk!==1&&(e<.06||TL-Math.abs(b.p[2])<.06)&&!b.dead){say('擦邊！','#ffe9a0',20)}return 1};
  const isMp=()=>NET?Math.max(S.me,S.op)>=PTS-1&&S.me!==S.op:S.me===PTS-1&&S.op===PTS-1;
  const REACH=()=>.5+(RK4[kt].a[2]-3)*.045+up('ct')*.03+(n<10?.19:n<50?.11:n<120?.04:0);
  /* 打到沒打到看拍子掃過的範圍：平常看最近 .14 秒；正在快刷時從起刷的地方算起，往哪個方向刷都不會把球刷丟 */let path=[];const swept=x=>{let lo=pad.x,hi=pad.x;for(const q of reachPts()){lo=Math.min(lo,q.x);hi=Math.max(hi,q.x)}return Math.max(0,lo-x,x-hi)},sweptZ=()=>reachPts().reduce((m,q)=>Math.max(m,q.z),pad.z),frontZ=()=>reachPts().reduce((m,q)=>Math.min(m,q.z),pad.z);
  function sim(dt){t+=dt;{const h=hist[hist.length-1],fast=!auto&&fg&&h&&now()-h.t<.07&&h.sp>250;path.push({x:pad.x,z:pad.z,t,fast});while(path.length>1&&(t-path[0].t>.34||t-path[0].t>.07&&!(fast&&path[1].fast)))path.shift()}/* 球拍緊跟手指 */{const px=pad.x,pz=pad.z;if(!auto){pad.x+=(pad.gx-pad.x)*Math.min(1,dt*110);pad.z+=(pad.gz-pad.z)*Math.min(1,dt*110)}pad.vx=lerp(pad.vx,clamp((pad.x-px)/dt,-14,14),Math.min(1,dt*22));pad.vz=lerp(pad.vz,clamp((pad.z-pz)/dt,-18,18),Math.min(1,dt*22))}
    pad.y+=((st==='play'&&b.by===1&&b.bn[0]?clamp(b.p[1],TY+.12,TY+1.4):TY+.48)-pad.y)*Math.min(1,dt*20);if(hold){holdStep(dt);return}if(late)lateStep(dt);if(st==='serve'){if(sv&&NET){const q=N.rb;if(toss){toss.t+=dt;b.p=[toss.x,Math.max(TY0-.2,tossY(toss.t)),toss.z];if(toss.t>1.8)toss=null}else b.p=[-q.x-.02,TY+.72+Math.abs(Math.sin(t*3))*.12,Math.min(-TL-.2,.35-q.z)]}else if(sv){wt-=dt;o.tc=wt;o.hx=o.x+.5;o.hy=TY+1.4;/* 電腦也是先拋高、落下來才打 */b.p=[o.x+.5,tossY(clamp(1.5-wt,0,1.45)),OZ+.35];if(wt<=0)serveHit(1)}else{/* 自己發球要站在桌尾外面 */pad.gz=Math.max(pad.gz,TL+.4);wt+=dt;
        if(!toss){const h=handAt();b.p=[h[0],h[1]+BR0,h[2]];pad.hin=Math.min(1,(pad.hin||0)+dt*5);/* 手裡的球 */if(auto&&wt>.6)tossUp()}
        else{toss.t+=dt;b.p=[lerp(toss.x0,toss.x,sm(REL,AP+.2,toss.t)),tossY(toss.t),toss.z];const g=gest(),sw=g.sp>260&&g.len>20;/* 揮得早一點也算：記住，球一落下就打 */if(sw&&toss.t>AP-.2)toss.q={g,t:toss.t};
          if(hittable()){if((toss.rg=(toss.rg||0)-dt)<=0&&A.v){toss.rg=.16;A.v.spawn({p:b.p.slice(),l:.3,s:.16,gr:.7,k:3,c:'#ffe07a',a:.9})}const q0=sw?g:toss.q&&toss.t-toss.q.t<.45?toss.q.g:null;if(q0){hold={t:0,d:.05,off:0,s0:q0.sp,p:0,sv:1,g:q0};const q=stroke(q0);pock(q.p,1,Math.abs(q.sd));buzz(8+q.p*14);pad.sq=.6;spark(q.p,1)}}
          if(!hold&&toss.t>AP&&b.p[1]<=TY0-.3){toss=null;wt=.25;pad.hin=0}}}}
    else{if(b.on||b.dead){const ob=b.p[2];if(!NET||tick(dt))step(b,dt,ev);b.a+=dt*(6+Math.abs(b.top)*34+Math.abs(b.sd)*24);
        if(st==='play'){if(b.p[1]<.12||Math.abs(b.p[0])>7||Math.abs(b.p[2])>8.5){if(b.by===0)point(b.bn[1]>0,b.bn[1]>0?'得分！':'出界了');else point(b.bn[0]===0,b.bn[0]===0?'對手出界':'漏接了')}
          /* 玩家擊球 */latch();if(b.by===1&&b.bn[0]===1&&b.v[2]>-.5&&ob<sweptZ()+(NET?.7:1.3)&&!(NET&&b.lost)&&b.p[1]>.55&&swept(b.p[0])<REACH()&&b.p[2]>=frontZ()-.2){/* 球飛到拍面才算碰到：拍子絕不自己往前撲 */touch();return}
          /* 對手擊球 */if(!NET&&b.by===0&&b.bn[1]===1&&b.p[2]<=o.z+.42&&b.p[1]>.5){if(Math.abs(b.p[0]-(o.x+.0))<.92&&!b.mis){oppHit()}else b.mis=1}if(b.by===1)b.mis=0;/* 漏接了：先告訴朋友，他那邊的球才不會停在半空等 */if(NET&&b.by===1&&b.bn[0]&&!b.lost&&b.p[2]>sweptZ()+.7){b.lost=1;ROOM.send({t:'ms',rn:N.rn,k:S.ral})}}
        if(b.dead&&b.p[1]<.09){b.p[1]=.09;b.v[1]=Math.abs(b.v[1])*.6;b.v[0]*=.8;b.v[2]*=.8;if(b.v[1]<.4)b.v[1]=0}}
      if(st==='point'&&(wt-=dt)<=0)nextServe();if(st==='game'&&(wt-=dt)<=0){st='idle';if(rec.length>50&&S.ral0>1&&A.v&&!auto){rp={i:Math.max(0,rec.length-200),n:rec.length}}else nextGame()}}
    /* 對手移動 */if(o.rd>0)o.rd-=dt;else{const s=ospd()*dt,dx=clamp(o.tx-o.x,-s,s),dz=clamp(o.tz-o.z,-s*.8,s*.8);o.x+=dx;o.z+=dz;o.mv=lerp(o.mv,(Math.abs(dx)+Math.abs(dz))/dt/6,Math.min(1,dt*10));o.vx=dx/dt;o.ph+=(Math.abs(dx)+Math.abs(dz))*4.2}if(b.by===1&&st==='play'&&o.sw>.25){o.tx=0;o.tz=OZ}
    o.tc-=dt;o.sw+=dt;o.sad=Math.max(0,o.sad-dt);o.cel=Math.max(0,o.cel-dt);if(st==='play'||st==='game'||st==='point'){rec.push([...b.p,pad.x,pad.y,pad.z,o.x,o.z,Math.min(o.sw,2),o.tc,o.hx,o.hy,o.ph,o.mv,pad.sw,N.rb.x,N.rb.y,N.rb.z,N.rb.sw,...pad.so2]);if(rec.length>400)rec.shift()}}
  /* 像觸控板：手指在哪裡都行，只看滑了多少。球快到拍子前面時，快速的滑動算「刷球」，任何方向都不會把拍子帶離球 */
  const inZone=()=>{if(!(st==='play'&&b.by===1&&b.v[2]>0&&(b.bn[0]===1||b.p[2]>.4)))return 0;const u=clamp((frontZ()-.2-b.p[2])/b.v[2],0,1);return u<.3&&swept(b.p[0]+b.v[0]*u)<REACH()*1.15};
  /* 球拍隨時一比一跟著手指（左右、前後都是），不判斷你是在走位還是揮拍；力道只看碰到球那一刻往前滑多快 */
  const ZN=1.7,ZF=4.7;
  const drag=(dx,dy)=>{pad.gx=clamp(pad.gx+dx/68,-2.6,2.6);pad.gz=clamp(pad.gz+dy/70,ZN,ZF)};
  /* 手指停在哪，拍子就停在哪（左右、前後都是），不會自己跑 */

  /* ---- 好友連線 ----
     兩邊各自把自己放在近端，傳過去時左右、前後對調。球的飛行一步固定 1/120 秒，兩支手機算出來一模一樣，所以只傳「揮拍那一刻」。
     接球的人看到的永遠是完整、原速的球；網路延遲藏在自己打出去的那段：飛向朋友時稍微放慢，等朋友回擊的消息剛好到。 */
  const H1=1/120,num=a=>Array.isArray(a)&&a.every(x=>typeof x==='number'&&isFinite(x)),flip=a=>[-a[0],a[1],-a[2]];
  const netSv=()=>{const q=S.me+S.op,k=(q>=2*(PTS-1)?q:Math.floor(q/2))&1;return N.f?k:1-k};
  /* 我打出去的球多久會到朋友面前；自己失誤（掛網、出界）就不用等 */
  const plan=keep=>{if(!keep&&!b.cord)N.s=N.r=0;const pz=N.pz=N.rb.z,zz=.17-pz,q={p:b.p.slice(),v:b.v.slice(),ax:b.ax,g:b.g,top:b.top,sd:b.sd,by:0};let u=0,bn=b.bn[1],f=0;while(u<2.6&&!f){step(q,H1,k=>{if(k==='net'||k==='bounce'&&q.p[2]>0)f=1;else if(k==='bounce'&&++bn>1)f=2});u+=H1;if(q.p[2]<=zz&&bn)f=2;else if(q.p[2]<=-3.3)f=bn?2:q.p[2]<-6||q.p[1]<.5?1:0;else if(q.p[1]<.5&&!f)f=bn?2:1}N.arr=f===2?N.s+u:0};
  const tick=dt=>{let k=1;if(st==='play'&&b.by===0&&N.arr){/* 朋友往前或往後站，會合點跟著改 */if(Math.abs(N.pz-N.rb.z)>.1&&N.s<N.arr)plan(1);N.r+=dt;const l=N.arr-N.s,d=N.D-(N.r-N.s);if(l<=0)k=Math.max(.06,1+l*7);else if(N.s>.09&&d>0)k=Math.max(.34,l/(l+d))}N.k=k;N.ac+=dt*k;if(N.ac<dt-1e-9)return 0;N.ac-=dt;if(st==='play'&&b.by===0)N.s+=dt;return 1};
  /* 畫面上球的位置：補上不到一步的零頭，並平順追上朋友傳來的位置 */
  const ballP=()=>{if(!NET)return b.p;const e=b.on&&st!=='serve'&&!hold&&!(b.dead&&b.p[1]<.1)?N.ac+N.sa*N.k:0;return b.p.map((x,i)=>x+b.v[i]*e+N.off[i])};
  const newGame=f=>{N.f=f;N.gm++;N.rdy=[0,0];N.rn=0;N.res=null;S.me=S.op=S.ral=S.hi=S.lost=0;b.on=0;b.dead=0;b.tr=[];hold=null;rp=null;shot=null;rec=[];st='wait';win=0;pad.gx=0;pad.gz=3.5;reBat();ph='card';wt=1.9;beep(660,.1)};
  const ready=()=>{if(N.rdy[0]||N.bye)return;N.rdy[0]=1;RK.setOpt('pong','ktn',kt);ROOM.send({t:'rd',kt});beep(660,.1);bothGo()};
  const bothGo=()=>{if(!ROOM.host||!N.rdy[0]||!N.rdy[1]||N.bye)return;/* 第一局抽籤，之後輪流先發 */const f=N.gm?1-N.f:Math.random()<.5?1:0;ROOM.send({t:'go',f:1-f});newGame(f)};
  const netOver=w=>{NC.tl[w?0:1]++;frAdd(FR.nm,w);const gn=w?3:1;GROW.earn('pong',gn);N.res={w,s:S.me+'：'+S.op,hi:S.hi,gn};st='end';ph='res';wt=.6;spin=0;(w?[523,659,784,1047]:[392,330]).forEach((f,i)=>beep(f,.2,'triangle',.07,i*.1))};
  const bye=s=>{if(N.bye)return;N.bye=s;N.rdy=[0,0];if(ph!=='res'){ph='res';wt=.6;spin=0;rp=null;hold=null;st='end'}};
  const toRoom=()=>{if(N.cut)ROOM.leave();HUB.tab('pong','vs');levels(PG)};
  /* ---- 斷線接回：兩邊先停住（hold），接上後比分以打得比較多的那邊為準，這一球重發 ----
     sy 朋友→房主：我這邊的現況；sr 房主→朋友：照這個接著打（g），或只告訴對方我準備好了沒；sq 房主請朋友報現況 */
  const mid=()=>N.gm>0&&!N.res&&!N.bye&&(ph==='card'||ph==='run'),stat=()=>({gm:N.gm,f:N.f,s:[S.me,S.op],rn:N.rn,hi:S.hi,kt,ot:N.kt|0,rd:N.rdy[0],live:mid()?1:0});
  const reBat=()=>{const q=RK4[N.kt|0];op.c=q.c;op.c2=q.c2;if(A.v&&mesh){A.v.free(mesh.ob);mesh.ob=A.v.up(bat(q.c,q.c2));A.v.free(mesh.bat);mesh.bat=A.v.up(bat(RK4[kt].c,RK4[kt].c2))}};
  const cont=()=>{N.hold=N.q=0;N.rdy=[0,0];N.ac=N.sa=0;N.off=[0,0,0];ph='run';rp=null;hold=null;fg=null;b.on=b.dead=0;b.tr=[];rec=[];if((S.me>=PTS||S.op>=PTS)&&Math.abs(S.me-S.op)>1){win=S.me>S.op;st='game';wt=.8;return}serve(netSv());say('接回來了，這一球重打','#8aec8a',20)};
  const sync=o=>{if(o.live&&num(o.s)&&!mid()&&!(N.res&&N.gm===o.gm)){/* 房主這邊什麼都不記得：照朋友的 */N.gm=o.gm|0;N.f=o.f?0:1;N.res=null;S.me=o.s[1];S.op=o.s[0];N.kt=clamp(o.kt|0,0,3);kt=clamp(o.ot|0,0,3);ph='run';reBat()}
    if(mid()||N.res&&o.live&&o.gm===N.gm){if(o.live&&num(o.s)&&o.gm===N.gm&&o.s[0]+o.s[1]>S.me+S.op){S.me=o.s[1];S.op=o.s[0]}N.rn=Math.max(N.rn,o.rn|0)+1;ROOM.send({t:'sr',g:{gm:N.gm,f:1-N.f,s:[S.op,S.me],rn:N.rn,hi:S.hi,kt,mk:N.kt|0}});if(mid())cont();else N.hold=0;return}
    N.hold=N.q=0;ROOM.send({t:'sr',rd:N.rdy[0],kt});if(o.rd){N.rdy[1]=1;N.kt=clamp(o.kt|0,0,3);bothGo()}};
  const onMsg=m=>{N.q=0;const T=m.t;if(N.hold===2){/* 對方只是暫停了一下，線沒有斷 */N.hold=0;ROOM.send(ROOM.host?{t:'sq'}:{t:'sy',o:stat()})}
    if(T==='sy'){if(ROOM.host&&m.o)sync(m.o);return}if(T==='sq'){if(!ROOM.host)ROOM.send({t:'sy',o:stat()});return}
    if(T==='sr'){const g=m.g;N.hold=0;if(!g){if(m.rd){N.rdy[1]=1;N.kt=clamp(m.kt|0,0,3)}return}if(!num(g.s)||N.res&&N.gm===g.gm)return;if(N.gm!==g.gm)kt=clamp(g.mk|0,0,3);N.gm=g.gm|0;N.f=g.f?1:0;N.rn=g.rn|0;N.res=null;S.me=g.s[0];S.op=g.s[1];S.hi=Math.max(S.hi,g.hi|0);N.kt=clamp(g.kt|0,0,3);reBat();cont();return}
    if(T==='p'){if(num(m.a)&&m.a.length===8)N.to=m.a}
    else if(T==='pi')ROOM.send({t:'po',a:m.a});
    else if(T==='po'){const d=(performance.now()-m.a)/1000;if(d>=0&&d<5){N.rt.push(d);if(N.rt.length>7)N.rt.shift();const l=N.rt.slice().sort((a,b)=>a-b);N.D=clamp(l[Math.floor(l.length*.7)]+.055,.06,.7)}}
    else if(T==='rd'){N.rdy[1]=1;N.kt=clamp(m.kt|0,0,3);bothGo()}
    else if(T==='go'){if(!ROOM.host)newGame(m.f?1:0)}
    else if(T==='bk')bye(FR.nm+' 回房間了');
    else if(T==='start')netStart(m);
    else if(T==='sv'){if(!num(m.p)||!num(m.v)||!num(m.nx)||!num(m.s)||m.rn!==N.rn&&m.rn!==N.rn+1)return;if(ph==='card')ph='run';N.rn=m.rn;S.me=m.s[1];S.op=m.s[0];serve(1);const x=m.nx;b.p=flip(m.p);b.v=flip(m.v);b.nx=[-x[0],-x[1],x[2],-x[3],x[4]];Object.assign(b,{top:0,sd:0,lost:0,by:1,bn:[0,0],on:1,sv:1,dead:0,cord:0,g:G,ax:0,spd:7,mis:0});N.ac=0;N.off=[0,0,0];st='play';S.ral=1;N.rb.sw=1;N.rb.sp=+m.q||0;pock(clamp(+m.q||0,0,1),1,0,1)}
    else if(T==='h'){if(m.rn!==N.rn||st!=='play'||b.by!==0||!num(m.p)||!num(m.v)||!num(m.x))return;const o1=ballP(),x=m.x,q=clamp(+m.q||0,0,1);b.p=flip(m.p);b.v=flip(m.v);Object.assign(b,{ax:-x[0],g:x[1],top:x[2],sd:-x[3],spd:x[4],top0:x[2],sd0:-x[3],lost:0,by:1,bn:[0,0],sv:0,cord:0,mis:0});N.ac=0;N.off=o1.map((z,i)=>z-b.p[i]);S.ral=m.k|0;S.hi=Math.max(S.hi,S.ral);N.rb.sw=1;N.rb.sp=q;{/* 朋友那邊的左右要對調 */const l=Math.hypot(x[2],x[3]);N.rb.sd=l<.12?[0,1,q]:[-x[3]/l,x[2]/l,q];N.rb.st=0}fx(0,b.p);pock(q,1,Math.abs(x[2])+Math.abs(x[3]),1)}
    else if(T==='hu'){if(m.rn!==N.rn||st!=='play'||b.by!==1||b.bn[0]||m.k!==S.ral||!num(m.p)||!num(m.v)||!num(m.x))return;const o1=ballP(),x=m.x;b.p=flip(m.p);b.v=flip(m.v);Object.assign(b,{ax:-x[0],g:x[1],top:x[2],sd:-x[3],spd:x[4],top0:x[2],sd0:-x[3]});N.ac=0;N.off=o1.map((z,i)=>z-b.p[i])}
    else if(T==='ts'){if(m.rn!==N.rn||st!=='serve'||!sv||!num([m.x,m.z]))return;toss={t:0,x0:-m.x,x:-m.x,z:-m.z}}
    else if(T==='ms'){if(m.rn===N.rn&&m.k===S.ral&&b.by===0)N.arr=0}
    else if(T==='pt'){if(m.rn!==N.rn||st!=='play'||!num(m.s))return;S.me=m.s[1]-(m.w?0:1);S.op=m.s[0]-(m.w?1:0);point(!m.w,m.w?{'對手掛網':'掛網了','對手失誤':'沒有過網','對手出界':'出界了'}[m.y]||FR.nm+' 得分':'得分！',1)}};
  const netUp=dt=>{const q=N.rb;/* 太久沒消息：先停住等他 */if(!N.bye&&(N.q+=dt)>3&&!N.hold&&mid())N.hold=2;if((N.pT-=dt)<=0){N.pT=1/30;const f=x=>Math.round(x*1e3)/1e3;ROOM.send({t:'p',a:[pad.x,pad.y,pad.z,pad.rl,pad.pt||0,pad.sw,pad.sp,pad.rc].map(f)})}
    if((N.piT-=dt)<=0){N.piT=N.rt.length<4?.25:1;ROOM.send({t:'pi',a:performance.now()})}
    if(N.to){const u=Math.min(1,dt*24),a=N.to;['x','y','z','rl','pt'].forEach((k,i)=>q[k]+=(a[i]-q[k])*u)}q.sw=Math.max(0,q.sw-dt*4.2);o.x=-q.x;const e=Math.exp(-dt*13);N.off=N.off.map(x=>x*e)};
  /* ---- 揮拍動作：引拍 → 加速揮出 → 擊中 → 順勢收拍 ----
     手勢決定這一拍怎麼揮（方向、快慢），拍子自己把整套做完。只改畫出來的拍子，碰球位置照舊；沒有手勢就不揮，只跟著來球稍微側身準備。
     姿勢是 [左右,上下,前後,俯仰,轉向,傾斜]；擊中那一刻全部歸零，球正好打在拍面上 */
  const swingDir=g=>{const q=stroke(g),l=Math.hypot(q.sd,q.top);return l<.12?[0,1,q.p]:[q.sd/l,q.top/l,q.p]};
  /* 前三個是位移，一律 0：拍子在哪只由手指決定，揮拍感靠拍面角度、手腕和軌跡 */const windPose=([sx,su,p])=>{const k=.3+.8*p;return[0,0,0,su*.7*k,sx*1.1*k,sx*.75*k]};
  const flowPose=([sx,su,p])=>{const k=.3+.8*p;return[0,0,0,-su*1.15*k,-sx*1.3*k,-sx*.9*k]};
  const swingAt=(w,t)=>{const F=flowPose(w.d),u=t<.13?1-(1-t/.13)**3:t<.2?1:1-sm(.2,.5,t);return F.map(x=>x*u)};
  let sg=null;/* 打出去的那一下 */
  function swingFx(dt){let to=[0,0,0,0,0,0],rate=16;
    if(sg){sg.t+=dt;if(sg.t>=.5)sg=null;else{to=swingAt(sg,sg.t);rate=60}}
    if(!sg&&!hold&&st==='play'&&b.by===1&&b.v[2]>0){const tti=(pad.z-.16-b.p[2])/b.v[2];if(tti<.6&&tti>-.05){const g=gest();
        if(g.sp>450){/* 引拍拉滿後，算好時間揮到球上 */const W=windPose(swingDir(g)),u=tti>.13?1-sm(.3,.5,tti)*.4:sm(0,1,clamp(tti/.13,0,1));to=W.map(x=>x*u);rate=tti>.13?18:55}
        else{const side=clamp((b.p[0]+b.v[0]*tti-pad.x)*3,-1,1),u=(1-sm(.25,.6,tti))*sm(0,.1,tti);to=[0,0,0,.12*u,-side*.35*u,-side*.3*u]}}}
    else if(!sg&&st==='serve'&&!sv&&toss){const g=gest();if(g.sp>450)to=windPose(swingDir(g)).map(x=>x*.6)}
    if(hold)to=[0,0,0,0,0,0],rate=60;const k=Math.min(1,dt*rate);pad.so=pad.so.map((x,i)=>x+(to[i]-x)*k);
    const d=Math.exp(-dt*11);if(!hold)pad.sn=pad.sn.map(x=>x*d);const o=pad.so.map((x,i)=>x+(pad.sn[i]||0));pad.so2=o;pad.st.push([pad.x+o[0],pad.y+o[1],pad.z+o[2]]);if(pad.st.length>9)pad.st.shift()}
  const A=RK.open(el,ui,{maxd:2,/* 3D 最多用 2 倍解析度，3 倍的手機才不會掉格 */
    down(q){if(ph==='res'){resTap(q);return}if(ph==='pre'){preTap(q);return}if(rp){rp.i=1e9;return}if(fg&&A.fingers.has(fg.id))return;fg=q;hist=[];feed(q.x,q.y,now())},
    raw(q,x,y,t){if(q===fg)feed(x,y,clk===null?t:clk)},
    up(q){if(q===fg){fg=null;if(ph==='run'&&!rp&&A.t-q.t<.35&&Math.hypot(q.x-q.sx,q.y-q.sy)<14)tossUp()}},
    update(dt){A.runQ();if(NET)netUp(dt);if(ph==='pre'||ph==='res'){wt-=ph==='res'?dt:0;spin+=dt;return}m.step(dt);if(NET&&N.hold){spin+=dt;return}if(ph==='card'){spin+=dt;if((wt-=dt)<=0){ph='run';svN=0;serve(NET?netSv():0)}return}
      const kx=(keys.r?1:0)-(keys.l?1:0);if(kx)pad.gx=clamp(pad.gx+kx*dt*6,-2.7,2.7);padFx(dt);swingFx(dt);
      if(rp){rp.i+=dt*62;if(rp.i>=rp.n){rp=null;nextGame()}return}
      const mp=isMp();slow+=((!NET&&mp&&st==='play'&&b.by===1&&b.bn[0]?.72:1)-slow)*Math.min(1,dt*(slow<.9?4:8));if(NET){if(!A.man)for(N.sa+=dt;N.sa>=H1&&ph==='run';N.sa-=H1)sim(H1)}else if(!A.man)for(let l=dt*slow;l>1e-4;){const h=Math.min(l,1/120);sim(h);l-=h}
      shake=Math.max(0,shake-dt*1.5);trail(dt);A.v&&A.v.stepP(dt)},draw3,hud});RK.wire(A,ui);
  /* 球拍的手感動畫：翻面、後座、殘影 */
  const padFx=dt=>{pad.sw=Math.max(0,pad.sw-dt*4.2);pad.rc=Math.max(0,pad.rc-dt*7);pad.sq=Math.max(0,pad.sq-dt*9);kick[0]*=Math.exp(-dt*9);if(shot&&(shot.l-=dt)<=0)shot=null;const h=hist[hist.length-1],on=fg&&h&&now()-h.t<.06,g=on?h:null;pad.rl+=((g?clamp(g.vx/1500,-1,1):0)-pad.rl)*Math.min(1,dt*16);pad.pt=(pad.pt||0)+((g?clamp(-g.vy/1500,-1,1):0)-(pad.pt||0))*Math.min(1,dt*18);const s=g?g.sp:0;if(s>1100&&!woo&&!muted&&!navigator.webdriver&&A.t-(pad.wt||-1)>.25){woo=1;pad.wt=A.t;beep(210+s*.05,.09,'sine',.018)}if(s<500)woo=0;pad.tr.push([pad.x,pad.y,pad.z]);if(pad.tr.length>7)pad.tr.shift()};
  const trail=()=>{b.tr.push(ballP().slice());if(b.tr.length>(Math.abs(b.top)+Math.abs(b.sd)>.6?22:13))b.tr.shift();};
  const start=()=>{if(NET){ready();return}if(lk(kt)){beep(170,.1);return}RK.setOpt('pong','kt',kt);if(A.v){mesh&&(mesh.bat=A.v.up(bat(RK4[kt].c,RK4[kt].c2)))}pad.gx=0;pad.gz=3.5;ph='card';wt=1.9;beep(660,.1)};
  /* ---- 畫面 ---- */
  const mkOpp=()=>{if(A.v&&mesh&&mesh.ob){A.v.free(mesh.ob);mesh.ob=A.v.up(bat(op.c,op.c2))}if(A.v)o.k=RIG.make(A.v,{t:op.t,f:op.f,c:op.c,c2:op.c2,band:boss?'#ffd35a':n%3?op.c:0})};
  function build(){const v=A.v,W=hall(th,ti,n);mesh={g:v.up(W[0]),p:v.up(W[1]),t:v.up(table(tk,th)),n:v.up(net()),bat:v.up(bat(RK4[kt].c,RK4[kt].c2)),ob:v.up(bat(op.c,op.c2)),hd:[0,1,2].map(f=>v.up(hand(f)))};const q=mb();q.mat(0).ball(0,0,0,BR,BR,BR,(i,j)=>rgb(j%7===0?'#ffffff':'#ffb03a'),16);mesh.b=v.up(q);const h=mb();h.mat(0).lathe(0,.006,0,[[.36,0],[1e-3,.001]],'#08081a',22);h.mat(4).torus(0,.012,0,.36,.02,'#8a5aff','y',24,6);mesh.h=v.up(h);const po=mb();po.mat(7).lathe(0,0,0,[[.17,0],[.17,.3],[.14,.36],[1e-3,.4]],'#ff5ab0',16);po.mat(4).torus(0,.2,0,.172,.022,'#ffffff','y',18,6);mesh.po=v.up(po);mkOpp()}
  /* 對手姿勢 */
  const pose=(x,z,sw,tc,hx,hy,phs,mv,mood)=>{const p=RIG.P0(),i=1/SC,s=Math.sin(phs),br=Math.sin(A.t*2.6)*.008;const w=clamp(mv,0,1);p.hip=[0,.355+br+Math.abs(Math.cos(phs))*.03*w,0];p.lean=.26;p.fl=[-.13-w*.03,.03+Math.max(0,s)*.08*w,.02+s*.05*w];p.fr=[.13+w*.03,.03+Math.max(0,-s)*.08*w,.02-s*.05*w];p.hl=[-.24,.6,.17];p.ht=[0,clamp((b.p[0]-x)*.18,-.5,.5),0];
    const rest=[.23,.6,.24],lx=clamp((hx-x)*i,-.33,.36),ly=clamp((hy)*i,.42,.92),bk=lx<-.06,wind=bk?[-.25,ly-.06,.06]:[lx+.12,ly-.1,-.18],con=[lx,ly,.3],fo=bk?[.26,ly+.16,.22]:[-.1,ly+.2,.26];let a;
    if(sw<.42){const u=sw/.42;a=u<.3?con.map((q,j)=>lerp(q,fo[j],sm(0,1,u/.3))):fo.map((q,j)=>lerp(q,rest[j],sm(.3,1,u)));p.tw=(bk?.5:-.55)*(1-u)*-1;p.lean=.26+.14*(1-u)}else if(tc>0&&tc<.5){const u=1-tc/.5;a=u<.62?rest.map((q,j)=>lerp(q,wind[j],sm(0,.62,u))):wind.map((q,j)=>lerp(q,con[j],sm(.62,1,u)**1.6));p.tw=(bk?1:-1)*.6*(u<.62?sm(0,.62,u):1-sm(.62,1,u)*1.4);p.hip[1]-=.03*Math.sin(u*Math.PI)}else a=rest;p.hr=a;p.sw=bk;
    if(mood>0){const q=Math.abs(Math.sin(A.t*9));p.hip=[0,.4+q*.12,0];p.lean=-.05;p.hl=[-.26,.95+q*.05,.05];p.hr=[.26,.95+q*.05,.05];p.fl=[-.09,.03+q*.1,0];p.fr=[.09,.03+q*.1,0];p.ht=[-.15,0,0];p.tw=0}else if(mood<0){p.lean=.42;p.ht=[.5,Math.sin(A.t*6)*.12,0];p.hl=[-.17,.36,.2];p.hr=[.17,.36,.2];p.tw=0}return p};
  /* 對打時對手只有一支球拍：引拍、碰球、收拍的軌跡沿用上面的姿勢；開場介紹才看得到人 */
  const oBat=(x,z,sw,tc,hx,hy,phs,mv,mood)=>{const a=pose(x,z,sw,tc,hx,hy,phs,mv,0).hr,T=A.t;let X=x+a[0]*SC,Y=.05+a[1]*SC+Math.sin(T*2.6)*.02+(o.air&&sw<.4?Math.sin(sw/.4*Math.PI)*.35:0),Z=z-.55+a[2]*SC,rz=clamp(-a[0]*2.6,-1.25,1.25),ry=clamp((o.vx||0)*-.06,-.4,.4),rx=.12;const e=sw<.3?Math.sin(sw/.3*Math.PI):0;rx+=e*.7;Y=Math.max(Y,TY+.44);
    if(mood>0){const q=Math.abs(Math.sin(T*8));X=x;Y=TY+.7+q*.45;ry=T*9;rz=0;rx=0}else if(mood<0){X=x+Math.sin(T*5)*.06;Y=TY+.36;rz=Math.sin(T*5)*.2;rx=.75}
    A.v.draw(mesh.ob,M.ch(M.T(X,Y,Z),M.R([0,1,0],ry),M.R([1,0,0],rx),M.R([0,0,1],rz),M.S(1.2)))};
  /* 朋友：開場和結果看得到他的紙娃娃，對打時只有球拍 */
  let shp=0;const drawF=D=>{const v=A.v,q=N.rb;if(ph==='run'){v.draw(mesh.ob,M.ch(M.R([0,1,0],Math.PI),batL(D?D[15]:q.x,D?D[16]:q.y,D?D[17]:q.z,D?D[18]:q.sw*q.sp,D?0:q.rl,D?0:q.pt,D?0:q.rc,0,D||!q.sd?undefined:swingAt({d:q.sd},q.st+=1/60)),M.S(1.18)));return}if(!shp){v.flat(0,.05,OZ-.4,.7,.45,0,0,'#000010',.5,0);v.doll([0,.04,OZ-.4],2.75,0,{id:'fr',av:FR.av&&typeof FR.av==='object'?FR.av:undefined,hold:0,pose:'idle'})}};
  function drawO(x,z,sw,tc,hx,hy,phs,mv,mood,ry=0){const v=A.v;if(ph==='run'){oBat(x,z,sw,tc,hx,hy,phs,mv,mood);return}const p=pose(x,z,sw,tc,hx,hy,phs,mv,mood),R=M.ch(M.T(x,.05+(o.air&&sw<.4?Math.sin(sw/.4*Math.PI)*.5:0),z-.55),M.R([0,1,0],ry),M.S(SC)),h=RIG.draw(v,o.k,R,p);if(h)v.draw(mesh.ob,M.ch(h[0],M.S(.72/SC*1.15),M.R([1,0,0],-.35),M.R([0,0,1],p.sw?1.1:-.5),M.T(0,.42,0)))}
  function draw3(v){if(!mesh)build();let eye,look,fv=55;const D=rp?rec[Math.min(rec.length-1,rp.i|0)]:null,bp=D?D.slice(0,3):ballP(),wide=ph!=='run';
    if(ph==='pre'||ph==='card'||ph==='res'){const a=ph!=='card'?Math.sin(spin*.3)*.5:-.5+spin*.05;eye=[Math.sin(a)*4.4,3.1,o.z+Math.cos(a)*4.6];look=[0,1.5,o.z-.3];if(ph!=='card'){look[1]=1.0;eye[1]=3.2;eye[2]+=1.1;eye[0]*=1.2}fv=56}
    else if(rp){const u=clamp((rp.i-rp.n+200)/200,0,1),a=lerp(.5,.2,u);eye=[Math.sin(a)*10.4,4.9-u*.7,Math.cos(a)*10.4];look=[bp[0]*.25,1.35,.5+bp[2]*.12];fv=56}
    else{const q=(Math.random()-.5)*shake*.4;eye=[pad.x*.4+q,5.85+q-kick[0]*.05,10.1-kick[0]*.2];look=[pad.x*.24+kick[1]*kick[0]*.06,1.12,-.5];const mp=isMp();A.zm=lerp(A.zm||0,mp?1:0,.03);eye[2]-=A.zm*.35;fv=(A.H>700?57:59)-kick[0]*1.1}
    v.shadow([0,1,-.5],8.5,env,()=>{v.draw(mesh.t);v.draw(mesh.n);v.draw(mesh.p);v.draw(mesh.b,M.ch(M.T(...bp),M.S(1.3)));shp=1;NET?drawF(D):D?drawO(D[6],D[7],D[8],D[9],D[10],D[11],D[12],D[13],0):drawO(o.x,o.z,o.sw,o.tc,o.hx,o.hy,o.ph,o.mv,o.cel>0?1:o.sad>0?-1:0);if(ph==='run')v.draw(mesh.bat,batM(D))});shp=0;
    v.begin(eye,look,fv,env);v.draw(mesh.g);v.draw(mesh.p);v.draw(mesh.t);const nh=nH();v.draw(mesh.n,M.ch(M.T(0,TY*(1-nh/.32)+0,0),M.S(1,nh/.32,1)));
    holes().forEach(h=>v.draw(mesh.h,M.T(h[0],TY,h[1])));posts.forEach(q=>v.draw(mesh.po,M.T(q[0],TY,q[1]),{glow:.1+.1*Math.sin(A.t*5)}));
    if(NET)drawF(D);else if(D)drawO(D[6],D[7],D[8],D[9],D[10],D[11],D[12],D[13],0);else drawO(o.x,o.z,o.sw,o.tc,o.hx,o.hy,o.ph,o.mv,ph==='pre'||o.cel>0?(ph==='pre'?(spin%5<1.4?1:0):1):o.sad>0?-1:0);
    if(ph==='run'){/* 球：影子、尾巴、分身 */const sh=(p,a)=>{const on=inT(p[0],p[2])&&p[1]>TY-.05;const y=on?TY+.012:.05;v.flat(p[0],y,p[2],.13+(p[1]-y)*.03,.13+(p[1]-y)*.03,0,0,'#000010',a*clamp(.75-(p[1]-y)*.16,.2,.75),0)};sh(bp,1);
      if(!D&&b.on){const c=b.top<-.3?'#8aecc8':Math.abs(b.sd)>.4||Math.abs(b.ax)>1?'#8ae8ff':b.spd>9?'#ffb84a':'#ffffff',w=.085;for(let i=1;i<b.tr.length;i++)v.line(b.tr[i-1],b.tr[i],w*i/b.tr.length,c,.75*i/b.tr.length,1)}
      {const q=D?0:hold?.34*Math.min(1.3,pad.sq+.4):0,tl=Math.hypot(b.top,b.sd)||1;v.draw(mesh.b,M.ch(M.T(...bp),M.S(1+q*.45,1+q*.45,1-q),M.R(V.nrm([-(Math.abs(b.top)<.05?.05:b.top)/tl*(b.by?-1:1),b.sd/tl,.001]),b.a||0)),{glow:.12})};
      /* 落點提示：早期關卡看得到球會到哪 */if(!D&&st==='play'&&b.by===1&&b.bn[0]===0&&!b.sv&&n<30){const q=land();if(q)v.flat(q[0],TY+.02,q[1],.22,.22,0,3,'#ffe07a',.8,.6)}
      if(!D){for(let i=1;i<pad.tr.length;i++){const a=pad.tr[i-1],c=pad.tr[i],l=V.len(V.sub(c,a));if(l>.05)v.line(a,c,.3*i/pad.tr.length,RK4[kt].c,Math.min(.5,l*1.3)*i/pad.tr.length,.5)}for(let i=1;i<pad.st.length;i++){const a=pad.st[i-1],c=pad.st[i],l=V.len(V.sub(c,a));if(l>.09)v.line(a,c,.34*i/pad.st.length,'#ffffff',Math.min(.6,(l-.07)*4)*i/pad.st.length,.6)}}v.flush();v.draw(mesh.bat,batM(D));if(!D&&st==='serve'&&!sv){/* 左手掌：托著球往上送，放手後往左下收走 */const u=toss?toss.t:0,out=toss?sm(REL+.22,REL+.52,u):1-sm(0,1,pad.hin||0);if(out<1){const h=toss?toss.h:handAt(),up=toss?handY(Math.min(u,REL+.08)):0,tilt=toss?sm(DIP,REL,u)*.28:0;/* 握著 → 放手打開 → 球離手後合起來 */v.draw(mesh.hd[!toss||u<REL-.05||u>REL+.24?0:u<REL||u>REL+.17?1:2],M.ch(M.T(h[0]-out*2.2,h[1]+up-out*.9,h[2]+out*.5),M.R([0,1,0],-.35),M.R([1,0,0],.16+tilt)),{glow:.06})}}}
    v.drawP();v.flush();if(ph==='pre'||ph==='card'){}}
  const land=()=>{const q={p:b.p.slice(),v:b.v.slice(),ax:b.ax,g:b.g,top:0,sd:0};let k=0,f=0;while(!f&&k++<160)step(q,1/90,e=>{if(e==='bounce'||e==='hole'||e==='net')f=1});return f&&q.p[2]>0?[q.p[0],q.p[2]]:null};
  const batL=(x,y,z,s,rl,pt,rc,h,o=ZO)=>{const e=Math.sin(Math.min(1,s)*Math.PI*.5)*.4;return M.ch(M.T(x+o[0],Math.max(TY+.12,y+o[1]),z+o[2]),M.R([0,1,0],clamp(-x*.12-rl*.4,-.95,.95)+o[4]),M.R([1,0,0],-.3-e*.35-pt*.25+rc*.16+o[3]),M.R([0,0,1],clamp(-x*.5-rl*.3,-1.35,1.35)+o[5]),M.S(.98))},batM=D=>{const x=D?D[3]:pad.x,y=D?D[4]:pad.y,z=D?D[5]:pad.z,s=D?D[14]:pad.sw*pad.sp,rl=D?0:pad.rl,pt=D?0:(pad.pt||0),rc=D?0:pad.rc,h=D?0:hold?hold.off:0;return batL(x,y,z,s,rl,pt,rc,h,D?D.slice(19,25):pad.so2)},ZO=[0,0,0,0,0,0];
  /* ---- 介面 ---- */
  function preTap(q){const y=A.H-272;if(NET&&N.rdy[0])return;if(inR(q.x,q.y,[222,14,164,40])){RK.setOpt('rk','eco',RK.eco()?0:1);beep(520,.05);return}for(let i=0;i<4;i++){if(inR(q.x,q.y,[14+i*94,y+86,90,78])){kt=i;beep(560,.05);return}}if(inR(q.x,q.y,[60,A.H-88,280,64]))start()}
  const batI=(c,k,x,y,s)=>{c.save();c.translate(x,y);c.rotate(-.5);c.scale(s,s);c.fillStyle='#c89058';c.beginPath();c.roundRect(-3.5,8,7,16,3);c.fill();c.fillStyle=RK4[k].c;c.strokeStyle='#0a1222';c.lineWidth=2;c.beginPath();c.ellipse(0,-2,13,14.5,0,0,7);c.fill();c.stroke();c.fillStyle=RK4[k].c2;c.fillRect(-9,8,18,3);c.restore()};
  /* 對戰結果：再來一局、換球拍、回房間 */
  const resTap=q=>{if(wt>0)return;const y=A.H-168;if(N.bye){if(inR(q.x,q.y,[60,A.H-88,280,64]))toRoom();return}if(inR(q.x,q.y,[60,y,280,64])){ready();return}if(N.rdy[0])return;if(inR(q.x,q.y,[60,y+72,134,56])){ph='pre';beep(560,.05)}else if(inR(q.x,q.y,[206,y+72,134,56]))toRoom()};
  const sbtn=(c,s,x,y,on)=>{c.globalAlpha=on?1:.45;c.fillStyle='#2a3c64';c.beginPath();c.roundRect(x,y,134,50,16);c.fill();T2(c,s,x+67,y+26,17,'#ffffff',null);c.globalAlpha=1};
  function resHud(c){const H=A.H,R=N.res,y=H-168;RK.fade(c,H*.42,H);
    if(N.bye){T2(c,N.bye,200,H*.6,22);if(R)T2(c,`上一局 ${R.s}`,200,H*.6+36,16,'#d8e4f8');RK.big(c,N.cut||ROOM.st==='idle'?'回大廳':'回房間',H-84);return}
    T2(c,R.w?'你贏了！':FR.nm+' 贏了',200,H*.53,36,R.w?'#ffd35a':'#ffffff');T2(c,R.s,200,H*.53+46,34);T2(c,`最長 ${R.hi} 拍・星晶 +${R.gn}`,200,H*.53+80,15,'#d8e4f8');T2(c,`今天 ${NC.tl[0]} 勝 ${NC.tl[1]} 敗`,200,H*.53+104,15,'#ffd35a');
    if(N.rdy[1]&&!N.rdy[0])T2(c,FR.nm+' 想再來一局！',200,y-14,16,'#8aec8a');RK.big(c,N.rdy[0]?`等 ${FR.nm} 按再來一局`:'再來一局',y+4,!N.rdy[0]);sbtn(c,'換球拍',60,y+72,!N.rdy[0]);sbtn(c,'回房間',206,y+72,!N.rdy[0])}
  function preHud(c){const H=A.H,y=H-272;RK.fade(c,y-50,H);pill(c,14,14,196,58);T2(c,NET?'好友對戰':boss?'門神戰':cup?ev0.n:day?'今日怪桌':`世界第 ${rk} 名`,112,34,18);T2(c,NET?`先得 ${PTS} 分・要贏兩分`:boss?`三戰兩勝・每局 ${PTS} 分`:cup?`連贏三位・每場 ${PTS} 分`:`先得 ${PTS} 分・${TB[tk]}`,112,56,13,'#b8c8e0');RK.tog(c,222,14,164,'省電畫質',RK.eco());
    T2(c,op.n,200,y-14,25);if(NET){const a=frOf(FR.nm);T2(c,a[0]+a[1]?`你跟他的戰績：${a[0]} 勝 ${a[1]} 敗`:'第一次對打',200,y+13,14);T2(c,N.rdy[1]?'對方準備好了':'對方正在挑球拍',200,y+36,14,N.rdy[1]?'#8aec8a':'#b8c8e0')}else{T2(c,op.hb,200,y+13,14,'#ffffff');T2(c,'弱點：'+op.wt,200,y+36,14,'#ffd35a')}T2(c,'球拍',18,y+68,14,'#ffffff',null,'left');T2(c,lk(kt)?`贏 ${RK4[kt].un} 場解鎖`:RK4[kt].d,386,y+68,13,lk(kt)?'#ff9a8a':'#b8c8e0',null,'right');
    RK4.forEach((q,i)=>{const X=14+i*94,Y=y+86;c.fillStyle=kt===i?'#2a3c64':'#172640';c.beginPath();c.roundRect(X,Y,90,78,14);c.fill();c.lineWidth=kt===i?3:1;c.strokeStyle=kt===i?'#ffc93c':'#ffffff20';c.stroke();c.globalAlpha=lk(i)?.4:1;batI(c,i,X+24,Y+26,.95);['速','旋','控'].forEach((s,j)=>{T2(c,s,X+50,Y+14+j*15,11,'#b8c8e0',null);for(let u=0;u<5;u++){c.fillStyle=u<q.a[j]?q.c:'#ffffff22';c.fillRect(X+59+u*5.4,Y+10+j*15,4,8)}});T2(c,q.n,X+45,Y+64,13,'#ffffff',null);c.globalAlpha=1});
    RK.big(c,NET?N.rdy[0]?`等 ${op.n} 準備`:'準備好了':'上場',H-84,NET?!N.rdy[0]:!lk(kt))}
  /* 斷線等待：蓋在最上面 */const holdHud=c=>{if(!NET||!N.hold||N.bye)return;const H=A.H;pill(c,40,H*.4,320,92,'#0a1222f0');T2(c,ROOM.re?'斷線了，正在接回去':`等 ${FR.nm} 回來`,200,H*.4+34,21,'#ffd35a');T2(c,ROOM.re?'接上就從現在的比分繼續':'比分留著，回來就接著打',200,H*.4+64,14,'#d8e4f8')};
  function hud(c){hud0(c);holdHud(c)}
  function hud0(c){const H=A.H;if(ph==='res'){resHud(c);return}if(ph==='pre'){preHud(c);return}
    if(ph==='card'){RK.fade(c,H*.55,H);const a=clamp(wt*3,0,1);c.globalAlpha=a;T2(c,NET?`第 ${N.gm} 局`:cup?['八強賽','四強賽','決賽'][mi]:boss?'門神登場':day?'今日怪桌':defd?'衛冕戰':`第 ${rk} 名`,200,H*.62,18,'#ffd35a');T2(c,op.n,200,H*.62+38,38);if(NET)T2(c,N.f?'你先發球':'對方先發球',200,H*.62+76,17,'#d8e4f8');else{T2(c,op.hb,200,H*.62+76,16,'#d8e4f8');T2(c,'弱點：'+op.wt,200,H*.62+102,15,'#ffd35a')}c.globalAlpha=1;m.draw(c,H*.2);return}
    const mp=isMp();/* 記分牌 */pill(c,96,10,208,62,'#0e1830e0');c.fillStyle=RK4[kt].c;c.fillRect(110,62,82,3);c.fillStyle=op.c;c.fillRect(208,62,82,3);T2(c,'你',126,28,14,'#b8c8e0',null);T2(c,NET&&op.n.length>4?op.n.slice(0,3)+'…':op.n,NET?276:273,28,op.n.length>3?12:14,'#b8c8e0',null);T2(c,String(S.me),168,38,34);T2(c,String(S.op),228,38,34);T2(c,'：',199,36,22,'#b8c8e0');const sx=sv?268:128;c.fillStyle='#ffb84a';c.beginPath();c.arc(sx,48,5,0,7);c.fill();
    if(boss){for(let i=0;i<2;i++){[[100-i*14,S.gm],[300+i*14,S.go]].forEach(([x,g],j)=>{c.fillStyle=i<g?'#ffd35a':'#ffffff30';c.beginPath();c.arc(j?316+i*14:84-i*14,40,5,0,7);c.fill()})}}
    if(cup)T2(c,['八強賽','四強賽','決賽'][mi],50,38,14,'#ffe9b0');if(rp){T2(c,'精彩重播',200,H*.2,22,'#ffd35a');T2(c,'點一下跳過',200,H-36,14,'#ffffff');c.fillStyle='#0a1222';c.fillRect(0,0,400,8);c.fillRect(0,H-8,400,8);return}
    if(NET){const d=Math.round((N.D-.055)*1000);T2(c,`延遲 ${d}`,50,38,13,d<90?'#8aec8a':d<200?'#ffd35a':'#ff9a8a');}
    if(NET&&S.me===S.op&&S.me>=PTS-1&&st!=='end')T2(c,'平手，連贏兩分才算贏',200,90,16,'#ff9a5a');else if(mp&&st!=='end')T2(c,'賽末點',200,90,17,'#ff9a5a');else if(S.ral>3)T2(c,S.ral+' 拍',200,90,16,'#ffffff');
    if(st==='serve'&&!sv&&!D0.sk)T2(c,!toss?'點一下拋球':'球落下時揮拍',200,H-22,15,'#ffe9b0');
    /* 旋球回饋：記分牌下面一小條，一下就消失 */
    if(shot&&st!=='serve'){const q=shot,a=Math.atan2(q.top,q.sd),t=q.m<.2?'平擊':kind(q)+' '+['→','↗','↑','↖','←','↙','↓','↘'][(Math.round(a/(Math.PI/4))+8)%8];c.globalAlpha=clamp(q.l*4,0,1);pill(c,140,104,120,24,'#0a122299');T2(c,t,200,116,13,'#ffe9b0',null);c.globalAlpha=1}
    m.draw(c,Math.max(H*.2,178))}
  const kd=e=>{const k=e.key,d=e.type==='keydown';if(k==='ArrowLeft'||k==='a')keys.l=d;else if(k==='ArrowRight'||k==='d')keys.r=d;else if((k===' '||k==='ArrowUp'||k==='ArrowDown')&&d){if(ph==='pre'){if(k===' ')start()}else{tossUp();const s=k==='ArrowDown'?700:-1000,x=((keys.r?1:0)-(keys.l?1:0))*400;ks={t:now(),v:[x,s]}}}else return;e.preventDefault()};addEventListener('keydown',kd);addEventListener('keyup',kd);
  /* ---- 自動試玩：q 0~1 ---- */
  const bot=(q,dt)=>{if(!auto)auto={v:[0,-700],e:0,by:0,c:0};if(st==='play'&&b.by===1){if(auto.c!==S.ral){auto.c=S.ral;auto.e=(Math.random()-.5)*lerp(1.35,.5,q)*(1+clamp((b.spd-7)*.16,0,.8)+(Math.abs(b.sd)>.4?.35:0)+(Math.abs(b.p[0]+b.v[0]*.6-pad.x)>1?.25:0));const s=Math.random();auto.v=[(o.x>0?-1:1)*Math.random()*lerp(200,760,q)*(s<.8?1:-1),op.wk===3&&q>.5&&s<.4?600:-lerp(420,1500,q*(.6+.4*Math.random()))];auto.l=lerp(80,190,q);auto.rd=lerp(.32,.12,q)}auto.rd-=dt;if(auto.rd<0){const p=pred(3.3,1);const s=lerp(4.5,9,q)*dt;pad.gx=pad.x=pad.x+clamp(p.x+auto.e-pad.x,-s,s);const gz=p.sh?clamp(p.z,1.75,3.3):3.3;pad.gz=pad.z=pad.z+clamp(gz-pad.z,-s,s)}}else{const s=3.5*dt;pad.gx=pad.x=pad.x+clamp(-pad.x,-s,s);pad.gz=pad.z=pad.z+clamp(3.3-pad.z,-s,s)}};
  if(NET){const rs=$('reset');if(rs)rs.hidden=true;ROOM.on.msg=onMsg;ROOM.on.gone=()=>bye(FR.nm+' 離開了');ROOM.on.end=()=>bye(ROOM.err||'連線中斷了');
    ROOM.on.off=ROOM.on.lost=()=>{if(!N.bye)N.hold=1};ROOM.on.re=()=>ROOM.send({t:'sy',o:stat()});ROOM.on.back=(id,f)=>{if(f)ROOM.to(id,{t:'start',p:PTS,ti})};
    if(ROOM.host){const x=NC.rs;NC.rs=0;if(x){/* 房主整頁重開：從存下來的比分接著打 */N.gm=x.gm|0;N.f=x.f?1:0;N.rn=x.rn|0;S.me=x.s[0]|0;S.op=x.s[1]|0;S.hi=x.hi|0;kt=clamp(x.kt|0,0,3);N.kt=clamp(x.ot|0,0,3);if(x.live)ph='run';N.hold=1}ROOM.x={toJSON:()=>({p:PTS,ti,...stat()})};ROOM.save()}else ROOM.send({t:'sy',o:stat()})}
  return{destroy(){if(NET){const rs=$('reset');if(rs)rs.hidden=false;ROOM.on.msg=ROOM.on.gone=ROOM.on.end=ROOM.on.off=ROOM.on.back=ROOM.on.lost=ROOM.on.re=null;ROOM.x=0;if(ROOM.st==='play'){if(!N.go)ROOM.send({t:'bk'});ROOM.st='room';ROOM.save();if(ROOM.host)ROOM.push()}}removeEventListener('keydown',kd);removeEventListener('keyup',kd);A.stop()},_every:.05,_bot(){if(ph==='pre')start();bot(.75,.05)},_A:A,
    _sim(q=.7){ph='run';svN=0;serve(0);const nv=A.v;A.v=null;let k=0,tot=0;while(!ended&&k<60*600){if(ph==='card'){ph='run';svN=0;serve(0)}bot(q,1/60);sim(1/60);A.t+=1/60;k++}A.v=nv;return{win:!!win,s:S.me+':'+S.op,g:S.gm+':'+S.go,mi,t:Math.round(k/60),hi:S.hi,op:op.n,tk}},_G:()=>({N,newGame,ready,ballP,get win(){return win},S,b,o,pad,feed,gest,stroke,get shot(){return shot},get hold(){return hold},set clk(x){clk=x},set fg(x){fg=x},start,sim,bot,auto:q=>{if(ph==='run'&&!rp)bot(q,1/60)},serve,get ph(){return ph},set ph(x){ph=x},get st(){return st},done:()=>ended,me:{},setRp(){rp={i:Math.max(0,rec.length-200),n:rec.length}},rec})}}};
/* 房主按開始：兩邊用同一份設定進場 */
const netStart=m=>{NC.pts=m.p===5?5:11;NC.ti=clamp(m.ti|0,0,9);if(NC.code!==ROOM.code){NC.code=ROOM.code;NC.tl=[0,0]}ROOM.st='play';play(PG,4000);ROOM.st='play'};
let msgV='';
const myInfo=()=>{let av=null;try{av=window.AV&&AV.mine?AV.mine():null}catch(e){}return{av}};
/* 大廳：排名榜、巡迴賽、好友對戰 */
function lobby(g,pg,go,box){const D=pd(),L=near(),nx=L.filter(r=>r<D.r)[0]||L[0],k=HUB.day(),dr=rng(k%99991*7+3),dti=Math.floor(dr()*10),dtk=1+Math.floor(dr()*5),face=(p,s=40)=>`<span style="flex:none;width:${s}px;height:${s}px;border-radius:${s/2}px;background:${p.c};display:grid;place-items:center;color:#fff;font:800 ${s*.42}px sans-serif">${HUB.esc(p.n.slice(-2,-1))}</span>`,img=(i,t)=>`<img class="im" loading="lazy" alt="" src="${RR.url('pong-'+i+'.webp')}"${t||''}>`;
  const lad=()=>{const R=D.r,tag=['穩穩來','拚一下','大躍進'],a=[];for(let q=Math.max(1,R-4);q<=Math.min(NP+1,R+2);q++)a.push(q);if(a[0]>1)a.unshift(1);return`<div class="hbp"><h4>${R>1?'挑一個對手，贏了就搶走名次':'衛冕戰：守住世界第一'}</h4>${L.map((r,i)=>{const p=pro(r);return`<div class="ln">${face(p)}<b>第 ${r} 名　${p.n}<br><small>${GATE.includes(r)?'門神：三戰兩勝':p.hb}</small></b><button class="bt" data-k="vs" data-v="${r}">${R>1?GATE.includes(r)?'闖關':tag[i]||'挑戰':'應戰'}</button></div>`}).join('')}</div>
    <div class="hbp"><h4>世界排名</h4>${a.map(q=>q===R?`<div class="ln" style="color:#ffd166">${face({n:'你你',c:'#c8902a'},30)}<b>第 ${q} 名　你</b><span>${D.w} 勝 ${D.l} 敗</span></div>`:(p=>`<div class="ln">${face(p,30)}<b>第 ${q} 名　${p.n}<br><small>${p.wt}</small></b></div>`)(pro(q<R?q:q-1))).join('')}</div>`};
  const tour=()=>`<div class="hbg"><button class="hbc w" data-k="day" style="display:flex;align-items:center">${img(dti,' style="width:44%;flex:none"')}<span class="bd"><b>今日怪桌：${TB[dtk]}</b><small>每天換球桌和對手</small><small>${D.day.k===k?`今天最長 ${D.day.h} 拍${D.day.w?'・已獲勝':''}`:'還沒打'}</small></span></button>${EV.map((e,i)=>{const ok=D.r<=e.un,q=D.ev[i]|0;return`<button class="hbc${ok?'':' lk'}" data-k="ev" data-v="${i}" ${ok?'':'disabled'}>${img(i)}<span class="bd"><b>${e.n}</b><small>${TB[e.b]}・連贏三場</small><small style="display:flex;align-items:center;gap:6px;${q>2?'color:#ffd166':''}">${ok?`${HUB.cup(q>0,q>2?'#ffd166':q>1?'#c8d2e4':'#d8945a',18)}${['還沒奪牌','打進四強','亞軍','冠軍'][q]}`:`升到第 ${e.un} 名開放`}</small></span></button>`}).join('')}</div>`;
  const R=ROOM,e=HUB.esc;R.at('pong');const cp=R.cfg.p===5?5:11;
  const vs=()=>(R.st==='idle'?`<div class="hbp"><h4>跟朋友連線對打</h4><p>一個人開房間，把 5 碼房號傳給朋友，兩支手機即時對打。沒有能力加成，四支球拍都能用，純比球技。</p>${R.err?`<p class="er">${e(R.err)}</p>`:''}<div class="rw"><button class="bt g" data-k="mkr">開房間</button></div><div style="height:10px"></div><input id="rcode" maxlength="5" placeholder="輸入朋友的房號" autocapitalize="characters" autocomplete="off"><div class="rw"><button class="bt" data-k="jnr">加入</button></div></div>`
    :R.st==='conn'?`<div class="hbp"><h4>連線中</h4><p>${e(R.err)||'正在找房間，通常幾秒就好。'}</p><button class="bt" data-k="lvr">取消</button></div>`
    :`<div class="hbp"><h4>房號</h4><div class="cd">${e(R.code)}</div><div class="rw"><button class="bt" data-k="shr">傳給朋友</button><button class="bt" data-k="lvr">離開</button></div>${msgV?`<p style="margin-top:8px">${e(msgV)}</p>`:''}<div style="height:8px"></div>${R.pl.map(p=>`<div class="ln"><b>${e(p.nm)}${p.id===R.id?'（你）':''}</b><small>${p.id===1?R.quiet||R.re?'房主・暫時沒回應':'房主':p.zz?'暫時沒回應':''}</small></div>`).join('')}<div class="ln"><b>先得幾分</b>${R.host?HUB.seg('npt',cp,[[5,'5 分'],[11,'11 分']]):`<small>${cp} 分</small>`}</div>${R.host?`<button class="bt g" style="width:100%;margin-top:10px" data-k="gor" ${R.pl.length>1?'':'disabled'}>${R.pl.length>1?'開始對打':'等朋友加入'}</button>`:`<p style="margin-top:10px">${R.re?'斷線了，正在接回去。':R.quiet?'房主暫時沒回應，請他回到遊戲畫面。':'等房主按開始。'}</p>`}</div>`)
    +(L=>L.length?`<div class="hbp"><h4>對戰紀錄</h4>${L.map(([k,a])=>`<div class="ln"><b>${e(k)}</b><span>${a[0]|0} 勝 ${a[1]|0} 敗</span></div>`).join('')}</div>`:'')(Object.entries(D.fr||{}).filter(a=>Array.isArray(a[1])).reverse().slice(0,8));
  R.on.ui=()=>{if($('levels').classList.contains('on')&&curG===g){const f=document.activeElement;if(f&&f.id==='rcode'&&R.st==='idle'&&!R.err)return;HUB.refresh('pong')}};R.on.msg=(m,from)=>{if(m.t==='start'&&!R.host)netStart(m);/* 朋友接回來了，但我已經回房間 */else if(m.t==='sy'&&R.host)R.to(from,{t:'bk'})};
  const nw=EV.filter((e,i)=>D.ev[i]>=3).length;
  HUB.show(g,pg,go,box,{stats:[[D.r+'<small> 名</small>','世界排名'],[nw+'<small> / 10</small>','冠軍獎盃'],[D.bs,'最長連勝']],go:[D.r>1?`挑戰第 ${nx} 名`:'衛冕世界第一',()=>play(g,1000+nx)],tabs:[['rank','排名賽',lad],['tour','巡迴賽',tour],['vs','好友對戰',vs],['up','練習室',()=>GROW.panel(g)]],on:{vs:v=>{play(g,1000+ +v);return false},ev:v=>{play(g,2000+ +v);return false},day:()=>{play(g,3000);return false},
    mkr:()=>{msgV='';R.create('pong',myInfo(),{p:11,max:2});return false},jnr:()=>{msgV='';R.join('pong',box.querySelector('#rcode').value,myInfo());return false},lvr:()=>{msgV='';R.leave();return false},
    shr:async()=>{msgV=await INV.share('pong','來「旋風桌球」跟我對打！',R.code);HUB.refresh('pong')},
    npt:v=>{R.cfg.p=+v;R.push();return false},gor:()=>{if(R.pl.length<2)return false;const m={t:'start',p:cp,ti:Math.floor(Math.random()*10)};R.send(m);netStart(m);return false}}})}
INV.mk.pong=()=>{HUB.tab('pong','vs');levels(PG);msgV='';ROOM.create('pong',myInfo(),{p:11,max:2})};RBACK('pong',{name:'旋風桌球',go(s){HUB.tab('pong','vs');levels(PG);ROOM.on.resumed=x=>{if(x&&x.s){NC.rs=x;netStart({p:x.p,ti:x.ti})}};ROOM.resume(s)}});
/* 朋友傳來的網址 #pp=房號 */
const hash=()=>{const a=location.hash.match(/#pp=([A-Za-z0-9]{5})/);if(!a)return;history.replaceState(null,'',location.pathname+location.search);HUB.tab('pong','vs');levels(PG);ROOM.join('pong',a[1],myInfo())};setTimeout(hash,900);addEventListener('hashchange',hash);
GROW.DEF.pong=[['手感系','#ff6a5a',[['sp','快攻底板','球速提高'],['sn','黏性膠皮','側旋更強']]],['穩定系','#5ac8ff',[['ct','減震握把','拍面更大、角度更準'],['ki','止旋膠皮','對方的旋轉影響更小']]]];
XK.add(PG,'day',163,[['t','點一下拋球，球落下時揮拍'],['d','拖手指移動球拍，往前揮就打出去'],['s','往哪邊刷，球就往那邊轉']]);
})();
