/* ===== 晨霧旅團（六之三）：主角的新造型與職業動作 MFG =====
   照遊戲當下的狀態挑動作、接順、每格畫一張，再貼進 3D 世界。
   二轉的動作在 29zy5e，對應表是下面的 S2。 */
const MFG=(()=>{const {TAU,wrap}=MG,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const SW=600,SH=540,CZ=.94,FIT=1.22,SC=1.12,HW=2*256/215*FIT*SC,CK=(256/215*FIT)/(.8*CZ),FOOT=.5+.66/(1.6*CZ);
const J=()=>AV3_.moves.job,PR=()=>AV3_.moves.pro;
/* 分段對時間：遊戲裡打中的那一刻，正好是動作打中的那一格 */
const map=(x,q)=>{for(let i=1;i<q.length;i++)if(x<=q[i][0])return q[i-1][1]+(q[i][1]-q[i-1][1])*cl((x-q[i-1][0])/(q[i][0]-q[i-1][0]));return q[q.length-1][1]};
const HIT=.34,SEG=[[.05,.17,.27],[.27,.36,.48],[.48,.62,.86]],BIG=[.44,.62,.92];
const SK={0:['spin',[[0,.12],[.28,.36],[.79,.69],[1.05,1]]],1:['wave',[[0,.08],[.34,.47],[.75,1]]],2:['leap',[[0,.12],[.5,.545],[.95,1]]],
 6:['fire',[[0,.12],[.40,.57],[.75,1]]],3:['frost',[[0,.10],[.40,.49],[.8,1]]],4:['bolt',[[0,.10],[.40,.54],[.8,1]]],13:['bolt',[[0,.42],[.12,.54],[.5,.9]]],14:['frost',[[0,.12],[.35,.49],[.7,1]]],15:['frost',[[0,.05],[.3,.34]]],
 7:['wave',[[0,.1],[.12,.3],[.4,.36]]],8:['jog',[[0,.1],[.42,.7]]],9:['wave',[[0,.1],[.2,.36],[.5,.5]]],10:['combo',[[0,.44],[.55,.62],[1.0,.88]]],11:['spin',[[0,.18],[.26,.40],[.72,.92]]],12:['leap',[[0,.05],[.4,.16]]],19:['wave',[[0,.1],[.12,.3],[.7,.40]]],20:['spin',[[0,.12],[.35,.36],[.9,.95]]],21:['wave',[[0,.2],[.18,.47],[.5,1]]],22:['bolt',[[0,.42],[.15,.54],[.6,.9]]],23:['frost',[[0,.10],[.12,.49],[.7,1]]]};
/* 二轉自己的三招，還有星霧、織紋改過放法的一轉三招 */
const REL=['release',[[0,.10],[.40,.40],[.8,.95]]];
const S2={guard:{7:['wall',[[0,.14],[.12,.42],[.4,.70]]],8:['rush',0],9:['vigil',[[0,.12],[.2,.36],[.5,.66]]],19:['wall',[[0,.14],[.15,.42],[.7,.70]]],20:['vigil',[[0,.10],[.35,.36],[.9,.80]]]},blade:{10:['dawn',[[0,.12],[.55,.545],[1,.90]]],11:['sweep',[[0,.08],[.26,.36],[.72,.95]]],12:['firm',[[0,.16],[.10,.42],[.4,.62]]],21:['sweep',[[0,.10],[.17,.36],[.5,.95]]]},
 star:{3:REL,4:REL,6:REL,13:['starfall',[[0,.24],[.12,.52],[.5,.82]]],14:['mist',[[0,.10],[.35,.46],[.7,.95]]],15:['still',[[0,.10],[.10,.40],[.3,.68]]],22:['starfall',[[0,.24],[.15,.52],[.6,.82]]],23:['still',[[0,.10],[.12,.40],[.7,.72]]]}};
const LOOK={'':{cv:1,hd:90},sword:{cv:24,hd:90,px:1,z:1.0},mage:{cv:5,hd:91,z:1.12},bow:{cv:6,hd:96,z:1.02},dusk:{cv:7,hd:99},bell:{cv:8,hd:102},gear:{cv:9,hd:105,z:1.02}},/* z：武器長的，畫布多留一點空間 */RL={guard:{cv:20,hd:92,z:1.02},blade:{cv:21,hd:93,z:1.32},star:{cv:22,hd:94,z:1.32},weave:{cv:23,hd:95},farb:{cv:170,hd:97,z:1.22},trapb:{cv:171,hd:98},moon:{cv:172,hd:100,z:1.02},leaf:{cv:173,hd:101},song:{cv:174,hd:103,z:1.22},fist:{cv:175,hd:104},turret:{cv:176,hd:106,z:1.12},forge:{cv:177,hd:107,z:1.28}},/* 轉生後：白色旅裝、進階二轉 */NW={'':{cv:140,hd:90},sword:{cv:141,hd:90},mage:{cv:142,hd:91,z:1.12},bow:{cv:143,hd:96,z:1.02},dusk:{cv:144,hd:99},bell:{cv:145,hd:102},gear:{cv:146,hd:105,z:1.02}},AD={guard:{cv:150,hd:92,z:1.12},blade:{cv:151,hd:93,z:1.32},star:{cv:152,hd:94,z:1.38},weave:{cv:153,hd:95,z:1.05},farb:{cv:154,hd:97,z:1.26},trapb:{cv:155,hd:98,z:1.12},moon:{cv:156,hd:100,z:1.12},leaf:{cv:157,hd:101,z:1.05},song:{cv:158,hd:103,z:1.26},fist:{cv:159,hd:104,z:1.05},turret:{cv:160,hd:106,z:1.15},forge:{cv:161,hd:107,z:1.30}},look=()=>{const c=MJ.cur(),n=MJ.nova(),b=RL[c.rt]||LOOK[c.job];return n===2?AD[c.rt]||b:n&&!c.rt?NW[c.job]||b:b};
/* 弓拉開的時候換成有弦有箭的那一把 */const DR={96:108,97:109},hdo=(L,o)=>o&&o.dr&&DR[L.hd]||L.hd;
/* 四個新職業：招式照 26w5a2 的表，打中那一刻對準動作打中的那一格 */const j4=i=>{const a=MJ4.A[i];return[a[0],[[0,.06],[a[2],a[1]],[a[3],.92]]]};
/* 走動時上半身施法：腿用跑步的，手和身體用施法的 */
const legs=(P,Q)=>{const K=P.K.slice();for(let i=12;i<28;i++)K[i]=Q.K[i];for(let i=0;i<3;i++)K[i]=Q.K[i];return Object.assign({},P,{K})};
/* 點陣小人（樣板：劍士和墨燈街的人）：全身約 127 格高，一秒 24 張、轉身分 32 個方向（原本 14 張、16 個方向，動作看起來一頓一頓） *//* 樣板先固定穿這一套，只有武器跟著裝備換 */let gk='',gq=null;const only=()=>{const g=MGL.gx();if(g.wk+g.dy!==gk){gk=g.wk+g.dy;gq=MGL.make([g.w,null,null,null],1)}return gq};
const ROW=160,COL=Math.round(ROW*SW/SH),PSS=4,DIR=11.25,/* 切回原本動作時連張數一起切，才比得出差別 */stp=()=>AV3_.moves.real.on?1/24:1/14,snap=a=>Math.round(a/DIR)*DIR;
/* 點陣小人的地上人影：把同一張圖放倒，往太陽的反方向拉長 */
const H_=(x,z)=>MW.H(x,z);const cast=(G,v,t,x,y,z,w,h,foot)=>{const e=v.env.sun,l=Math.hypot(e[0],e[2])||1,L=Math.min(1.05,Math.max(.62,l/Math.max(.2,e[1]))),nt=v.env.nt||0,d=[-e[0]/l*L,0,-e[2]/l*L],q=[e[2]/l,0,-e[0]/l],s=q[0]*v.R[0]+q[2]*v.R[2]<0?-1:1,k=h*foot,up=MW.on&&MST.warm(x,z)>.9?.15:.06;v.board(t,[x-d[0]*k,y+up,z-d[2]*k],w,h,[0,0,1,1],{up:d,rt:[q[0]*s,0,q[2]*s],a:(.50+.28*Math.max(0,e[1]))*(1-.45*nt),nz:1,gs:1,rk:0,tint:[.02,.02,.05]})};
/* 腿長照造型的數字算，造型改了步幅自己跟著變 */const leg=()=>.8625*AV3_.chibi.VAR[look().cv].ll*CK*SC;
/* 鏡頭拉遠後人變小，圖也跟著算小一點：邊緣比較乾淨，手機也比較輕 */const sz=G=>Math.min(.95,Math.max(.42,15/(G.cd||21.7)))*Math.min(1.35,Math.max(1,MLX.scale()/2));
const SEAT={lady:.56,buffalo:1.22,pony:1.36,camel:1.94,stag:1.40,husk:1.18,rein:1.18,basil:1.42,whbW:2.3,spib:1.19};
function make(){let LEG=.8;let fw=null,vf=null,vt=0,ph=0,wv=0,tw0=0,dy0=0,v0=0,f0=0,cvs=document.createElement('canvas'),tex=null,acc=1,out=null,g=0,rn=false,sh=0,far=0,wm=-1,px=null,raw=null,idle=0,ft=0;const SP={s:{p:[0,0,0],v:[0,0,0],K:46,C:6.6,w:1},h:{p:[0,0,0],v:[0,0,0],K:84,C:9,w:.85}};
 const spring=(dt,v,turn,P)=>{wv+=dt*(5+v*3);const tw=((P.K?P.K[8]:0)+(P.yaw||0)*Math.PI/180),rt=cl(wrap(tw-tw0)/Math.max(dt,.008),-9,9),y=P.K?P.K[1]*.38:0,vy=cl((y-dy0)/Math.max(dt,.008),-3,3);tw0=tw;dy0=y;/* 突然煞停或衝出去時，頭髮和衣襬先留在原地，慢半拍才跟上 */const ax=cl((v-v0)/Math.max(dt,.008),-14,14);v0=v;const O={};for(const k in SP){const q=SP[k],b=cl(v/2.4),T=[(-turn*.26-rt*.11)*q.w+.03*Math.sin(wv*.3),(.46*b-vy*.32)*q.w,(-1.0*b-.06-.05*Math.sin(wv*.35)-ax*.05)*q.w];for(let i=0;i<3;i++){q.v[i]+=((T[i]-q.p[i])*q.K-q.v[i]*q.C)*dt;q.p[i]=cl(q.p[i]+q.v[i]*dt,-1.1,i===2?.24:1.05)}const A={s:.010+.022*b,h:.004+.008*b}[k];O[k]=[[...q.p,A],k==='s'?[.55,.42,wv,1.3]:[.72,.42,wv,1.3]]}/* 武器背在披風外面時會壓住披風，飄得比較小 */if(sh>0){const H_=AV3_.moves.sheath.HOL[look().cv];if(H_&&((H_.s||H_).b==='chest')){const k=1-.8*sh,q=O.s[0];for(let i=0;i<4;i++)q[i]*=k}}return O};
 /* 一次跨大步時，彈簧分幾小步算才不會抖 */const spring2=(d,P,turn)=>{let O;const n=Math.max(1,Math.ceil(d/.024));for(let i=0;i<n;i++)O=spring(d/n,Math.min(4,(P.mvd||0)/LEG),turn,out);return O};
 /* 現在該做哪個動作：[名字, 姿勢] */
 function pick(G,P,dt){const c=MJ.cur().job,m=c==='mage',rt=MJ.cur().rt||'',j=J()[rt]||J()[c]||J().sword,S_=S2[rt]||{},hd=look().hd,A=(n,u)=>(j[n]||J().sword[n]||j.idle)(cl(u,0,.999),hd);
  const spd=P.mvd||0,v=spd/LEG,jb=rt||c,kg=jb==='mage'||jb==='star'?.85:jb==='weave'?.9:1;
  /* 走和跑：慢的用走，快的用跑，中間留一點緩衝才不會一直切換。一步跨多大由速度決定，腳踩在地上不會滑 */
  const loco=()=>{rn=rn?v>1.45:v>1.75;g+=((rn?cl((v-1.7)/4.6,.02):0)-g)*Math.min(1,dt*7);const G_=rn?Math.max(.01,g):0;PR().JG=G_;ph=(ph+dt*Math.min(2.9,v/(j.gaitL||PR().gaitL)(G_*kg)))%1;return rn?['jog',j.jog(ph,hd)]:['walk',j.walk(ph,hd)]};
  /* 武器收著的時候，手改成空手的擺法 */const free=q=>sh>0?[q[0],AV3_.moves.sheath.arms(q[1],sh,q[0],ph,jb,look().cv)]:q;
  /* 邊走邊出招：腿照走，名字加 m，讓播放器知道要重新接 */const on=(n,Q,v)=>spd>v&&(P.inp===undefined||P.inp>.15)?[n+'m',legs(Q,loco()[1])]:[n,Q];
  if(P.die)return['down',A('down',P.die/1.4)];
  if(P.st==='dodge')return['roll',A('roll',map(P.t,m?[[0,.05],[.42,.95]]:[[0,.06],[.42,.84]]))];
  if(P.st==='skill'&&P.si>24){let q=j4(P.si);if(!j[q[0]])q=[j.put?'put':j.throw_?'throw_':Object.keys(j.at)[0],q[1]];if(P.si===58){const k=(P.t-.10)/.335%1;return['s58',A('slam',P.t<.1?.1:.16+.60*k)]}const w=P.si===35||P.si===50||P.si===63?P.t*2.4%1:map(P.t,q[1]);return['s'+P.si,A(P.si===50?'roll5':P.si===63?'sw'+((P.t*8|0)%3):q[0],P.si===63?.15+.6*(P.t*8%1):P.si===35?.08+.84*P.t/.62:P.si===50?.05+.9*P.t/.66:w)]}
  if(P.st==='skill'&&SK[P.si]){const q=S_[P.si]||SK[P.si];if(q[0]==='rush'){PR().JG=1;ph=(ph+dt*Math.min(2.9,v/PR().gaitL(1)))%1;return['rush',j.rush(ph,hd)]};return['s'+P.si,A(q[0],map(P.t,q[1]))]}
  if(P.cast&&j.chant)return['cast',j.chant(P.cast.t/3,hd)];
  if(P.cast){const n=(SK[P.cast.i]||SK[3])[0],k={fire:.46,frost:.36,bolt:.44}[n]||.4;return['cast',A(n,k*Math.min(1,P.cast.t/Math.min(P.cast.T,.9))*(1+.02*Math.sin(P.cast.t*9)))]}
  if(P.sf&&rt==='weave'){const n={16:'tri',17:'swap',18:'seal',24:'tri'}[P.sf.i]||'draw',a=j.at[n][0],Q=A(n,map(P.sf.t,[[0,n==='draw'?.12:a*.35],[.22,a],[.62,.96]]));return on('sf',Q,.8)}
  if(P.sf){const n={3:'frost',4:'bolt',6:'fire',16:'bolt',18:'frost'}[P.sf.i]||'atk',Q=A(n==='frost'?'atk':n,map(P.sf.t,n==='atk'||n==='frost'?[[0,.2],[.15,.46],[.45,1]]:[[0,.3],[.15,.56],[.45,1]]));return on('sf',Q,.8)}
  if(P.at&&P.at.cl){const q=P.at.cl,u=P.at.t/P.at.T,n=j[q[0]]?q[0]:Object.keys(j.at)[0];return on('at'+(P.at.n|0),A(n,map(u,[[0,.06],[P.at.hf||HIT,q[1]],[1,.92]])),1)}
  if(P.at){const u=P.at.t/P.at.T;if(m){const Q=A(j.atk2&&P.at.n%2?'atk2':'atk',map(u,[[0,.05],[P.at.hf||HIT,.46],[1,1]]));return on('atk'+(P.at.n|0),Q,1.2)}if(j.sw0)return on('at'+(P.at.n|0),A('sw'+P.at.i,map(u,[[0,.10],[P.at.hf||HIT,.38],[1,.86]])),1);const s=P.at.bg!==undefined?BIG:SEG[P.at.i];return on('at'+(P.at.n|0),A('combo',map(u,[[0,s[0]],[P.at.hf||HIT,s[1]],[1,s[2]]])),1)}
  if(P.hold&&j.aim){const u=Math.min(1,P.chg/G.J4.SW()[0]);return on('hold',j.aim(u,hd),.5)}
  if(P.hold&&j.charge){const Q=j.charge(Math.min(1,P.chg/1.2)+(P.chg>1.35?.012*Math.sin(P.chg*55):0),hd);return on('hold',Q,.8)}
  if(P.hold)return['hold',A('combo',.48+.05*Math.min(1,P.chg*2)+.004*Math.sin(P.chg*30))];
  if(P.bl&&j.block)return P.cnt>0?['cnt',A('counter',.16+(1-P.cnt/.4)*.6)]:['bl',j.block(G.t/j.T.block%1,hd)];
  if(P.bl)return[P.cnt>0?'cnt':'bl',A('wave',P.cnt>0?.5:.33)];
  if(P.hurt>0&&spd<1.2)return['hit',A('hit',1-P.hurt/.3)];
  /* 放開手指就直接煞停，不用等速度慢慢掉到零 */if(spd>.35&&!(P.inp<.05)&&!(P.mt>.5)){idle=0;return free(loco())}
  idle+=dt;ph=0;rn=false;g=0;const n=G.fight?'guard':'idle';return free([n,j[n](G.t/j.T[n]%1,hd)])}
 /* 收劍、拔劍：附近沒有怪、跑了一小段就收起來；怪靠近先拔出來；按攻擊或技能就在起手時一起拔，不會慢 */
 function sheath(G,P,dt){if(MJ4.mine()){sh=0;return}const S=AV3_.moves.sheath,act=P.at||P.hold||P.bl||P.sf||P.cast||P.st==='skill';if(act||G.fight){far=0;sh=Math.max(0,sh-dt/(act?S.NOW:S.OUT));return}if(P.die||P.st==='dodge')return;far=(P.mvd||0)/LEG>2?far+dt:sh>0?far:0;if(sh>0||far>.6)sh=Math.min(1,sh+dt/S.IN)}
 /* 騎乘：坐在鞍上（目前只有劍士這套動作有）。SEAT 是坐騎背上多高，坐騎模型的單位；出招時腿照樣夾著坐騎 */
 let sit=0,rk=null;const seat=(G,P)=>{const j=J()[MJ.cur().rt]||J()[MJ.cur().job]||J().sword;if(!j.ride||!AV3_.moves.real.on||!(P.mt>0))return null;/* 鯨背島的巨獸：背的高度遊戲自己會加（rh） */if(P.rh){const r=G.QH.I.Z7&&G.QH.I.Z7.ride;return{j,off:(r&&r.i===0?1.3/* 大石頭背最高 */:.62)-.99*LEG,rh:P.rh,ph:G.t*5,go:cl(P.mv||0)}}const q=G.pets.find(q=>SEAT[q.k.replace(/1$/,'')]&&Math.hypot(q.x-P.x,q.z-P.z)<.7);const h=q?SEAT[q.k.replace(/1$/,'')]*(q.s||1):SEAT.pony*.96;return{j,h,off:h-.99*LEG,ph:q?q.ph||0:G.t*9,go:cl(P.mv===undefined?1:q?P.mv:1)}};
 return{step(G,dt){const P=G.P;ft=Math.max(0,ft-dt);LEG=leg();sheath(G,P,dt);let [n,Q]=pick(G,P,dt);rk=seat(G,P);sit=rk?P.mt:0;if(rk&&P.mt>.45&&!P.die&&P.st!=='dodge'){const R=rk.j.ride(rk.ph,rk.go,.02-(rk.off+(rk.rh||0))/LEG,look().hd);if(/^(idle|guard|walk|jog)$/.test(n)){n='ride';Q=R}else{n+='r';Q=legs(Q,R)}}/* 轉身也要時間，不會一格就轉到底 */if(vf===null)vf=P.f;const df=wrap(P.f-vf),k=P.st==='dodge'||P.at||P.st==='skill'?22:13,dv=df*(1-Math.exp(-dt*k));vf=wrap(vf+dv);vt+=(cl(dv/Math.max(dt,.008),-6,6)-vt)*Math.min(1,dt*10);
   fw=fw||AV3_.moves.flow();let p=fw.step(dt,n,Q,{v:n==='roll'?0:(P.mvd||0)/LEG,turn:vt,pivot:df,noStep:/m$/.test(n)});if((!p.ex||p.ex==='normal')&&G.t%3.7<.13)p=Object.assign({},p,{ex:'blink'});p.sh=sh;p.sht=G.t;out=p;acc+=dt;P.fd=dt},
  draw(G,v,eye){if(!out)return;const P=G.P,c=MJ.cur().job,L=look(),Z=L.z||CZ,y=P.y+(P.air||0)*(P.st==='skill'&&P.si===2?.25:1)+(rk?rk.off*sit+.32*Math.sin(Math.PI*cl(sit)):(P.mt||0)*.62)+(P.rh||0);const th=Math.atan2(eye[0]-P.x,eye[2]-P.z),ang=(((wrap(vf-th)*180/Math.PI+(out.yaw||0))%360)+360)%360;
   /* 跟遊戲畫面同一個速度重畫，動作才順；省電或手機跟不上時一秒少畫幾張 */if(L.px){const STP=stp(),act=P.at||P.st||P.sf;if(!tex||acc>=(act?STP*.7:STP)){const d=Math.min(acc,.12);acc=acc>.2?0:acc%(act?STP*.7:STP);const r=Math.sqrt(Z/CZ),gw=Math.round(COL*r),gh=Math.round(ROW*r),s=AV.poseTo(AV3.PRE[0].a,out,snap(ang),cvs,gw*PSS,gh*PSS,FIT,1,{sway:spring2(d,P,wrap(vf-f0)/Math.max(d,.008)),view:'cb',z:Z,ch:1,cv:L.cv,hd:hdo(L,out),rim:.35,lw:PSS*.34,ink:1,gx:only()});MGL.warm(L.cv,L.hd);f0=vf;if(s){raw=v.tex(s,raw);px=v.pix(raw,px,gw,gh);tex=px.t}}}
   else if(!tex||tex.g||acc>(MLX.eco()?.030:MLX.lo()?.024:.012)){const d=Math.min(acc,.05);acc=0;/* 空手的身體先做好一份，第一次收劍才不會頓一下 */if(wm!==L.cv){wm=L.cv;AV.poseTo(AV3.PRE[0].a,Object.assign({},out,{sh:1}),0,cvs,8,8,FIT,1,{view:'cb',z:Z,ch:1,cv:L.cv,hd:L.hd,gx:MGL.gx()})}const s=AV.poseTo(AV3.PRE[0].a,out,ang,cvs,SW*sz(G)*Math.sqrt(Z/CZ),SH*sz(G)*Math.sqrt(Z/CZ),FIT,MLX.lo()?1.3:2,{sway:spring(d,Math.min(4,(P.mvd||0)/LEG),wrap(vf-f0)/Math.max(d,.008),out),view:'cb',z:Z,ch:1,cv:L.cv,hd:hdo(L,out),rim:.5,gx:MGL.gx()});MGL.warm(L.cv,L.hd);f0=vf;if(s)tex=v.tex(s,tex&&tex.g?null:tex)}
   if(!tex)return;const h=HW*Z/CZ,w=h*SW/SH,o={},p=(x,z)=>[x,y-h*(.5-.66/(1.6*Z)),z];if(P.hurt>0)o.tint=[1.5,.75,.7];else if(P.buff>0){const k=1.15+.12*Math.sin(G.t*12);o.tint=[k,k,k*.85]}if(P.tk){/* 鏡中影：比主角大一點、顏色像影子 */const s=P.s;o.tint=P.tk;v.board(tex,[P.x,y-h*s*(.5-.66/(1.6*Z)),P.z],w*s,h*s,[0,0,1,1],o);return}/* 站在鏡面上，映出倒影 */if(G.QH&&G.QH.I.refl()){const dx=eye[0]-P.x,dz=eye[2]-P.z,d=Math.hypot(dx,dz)||1,u=[dx/d,0,dz/d],q=d/Math.max(2,eye[1]-P.y),k=h*(.5-.66/(1.6*Z))*q;v.board(tex,[P.x-u[0]*k,Math.max(.05,P.y+.05),P.z-u[2]*k],w,h*q,[0,0,1,1],{up:u,a:.42,nz:1,tint:[.72,.90,1.1]})}
   if(P.st==='dodge')for(let i=3;i>0;i--){const b=Math.min(P.t,.12*i)*9;v.board(tex,p(P.x-P.dx*b*.35*i*.5,P.z-P.dz*b*.35*i*.5),w,h,[0,0,1,1],{a:.18/i,nz:1,tint:[.7,1.1,1.4]})}
   if(tex.g){if(!(sit>.5))cast(G,v,tex,P.x,H_(P.x,P.z),P.z,w,h,.5-.66/(1.6*Z));o.nc=1}/* 騎著的時候往鏡頭這邊挪一點，靠近鏡頭的那條腿才會在坐騎身體前面 */const bk=sit*.46/(Math.hypot(eye[0]-P.x,eye[2]-P.z)||1);v.board(tex,p(P.x+(eye[0]-P.x)*bk,P.z+(eye[2]-P.z)*bk),w,h,[0,0,1,1],o)}}}
/* ---------- 居民：同一套畫法，站著呼吸、眨眼；一格最多重畫一位，越遠畫得越省 ---------- */
const FW=600,FHH=540,one=document.createElement('canvas'),cvOf=(G,q)=>MN.cv(G,q);let fl=-1;
const shotF=(cv,t,ang,ss,k=.7,lk)=>AV.poseTo(AV3.PRE[0].a,AV3_.chibi.folk.idle(cv<10?10+cv%7:cv,t),ang,one,FW*k,FHH*k,FIT,ss,Object.assign({view:'cb',z:CZ,ch:1,cv,rim:.5},AV3_.chibi.folk.lk[cv],lk));
/* 進遊戲前先把營地的人準備好，走近才不會頓一下 */const warm=cv=>{for(const t of[1,3,.05])shotF(cv,t,0,1)};
function folk(G,v,q,eye){const pf=q.bg||MW.on&&MST.warm(q.x,q.z)>.2;const d=Math.hypot(eye[0]-q.x,eye[2]-q.z),ang=((wrap(q.f-Math.atan2(eye[0]-q.x,eye[2]-q.z))*180/Math.PI)%360+360)%360,/* 人多的時候每個人少畫幾張 */gap=(MLX.eco()?.3:MLX.lo()?.16:.085)*(d>9?1.8:1)*(d>32?4:1),da=Math.abs(wrap((ang-(q.an||0))*Math.PI/180));
 if(!q.tx||fl!==G.t&&(G.t-q.dr>gap||G.t<q.dr||da>.10)){fl=G.t;const s=pf?shotF(cvOf(G,q),G.t,snap(ang),1,COL*PSS/FW,Object.assign({lw:PSS*.34,ink:1,rim:.35},q.lk)):shotF(cvOf(G,q),G.t,ang,MLX.lo()?1.3:2,sz(G),q.lk);if(s){if(pf){q.rw=v.tex(s,q.rw);q.po=v.pix(q.rw,q.po,COL,ROW);q.tx=q.po.t}else q.tx=v.tex(s,q.tx&&q.tx.g?null:q.tx);q.dr=G.t;q.an=ang}}
 if(q.tx&&q.tx.g)cast(G,v,q.tx,q.x,q.y,q.z,HW*FW/FHH,HW,1-FOOT);if(q.tx)v.board(q.tx,[q.x,q.y-HW*(1-FOOT),q.z],HW*FW/FHH,HW,[0,0,1,1],{nc:!!q.tx.g})}
return{make,HIT,folk,warm,look}})();
