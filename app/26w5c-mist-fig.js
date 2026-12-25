/* ===== 晨霧旅團（六之三）：主角的新造型與職業動作 MFG =====
   照遊戲當下的狀態挑動作、接順、每格畫一張，再貼進 3D 世界。
   二轉的招式先借用同職業相近的動作，等專屬武器和動作做好再換。 */
const MFG=(()=>{const {TAU,wrap}=MG,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const SW=600,SH=540,CZ=.94,FIT=1.22,SC=1.12,HW=2*256/215*FIT*SC,CK=(256/215*FIT)/(.8*CZ),FOOT=.5+.66/(1.6*CZ);
const J=()=>AV3_.moves.job,PR=()=>AV3_.moves.pro;
/* 分段對時間：遊戲裡打中的那一刻，正好是動作打中的那一格 */
const map=(x,q)=>{for(let i=1;i<q.length;i++)if(x<=q[i][0])return q[i-1][1]+(q[i][1]-q[i-1][1])*cl((x-q[i-1][0])/(q[i][0]-q[i-1][0]));return q[q.length-1][1]};
const HIT=.34,SEG=[[.05,.17,.27],[.27,.36,.48],[.48,.62,.86]],BIG=[.44,.62,.92];
const SK={0:['spin',[[0,.12],[.28,.36],[.79,.69],[1.05,1]]],1:['wave',[[0,.08],[.34,.47],[.75,1]]],2:['leap',[[0,.12],[.5,.545],[.95,1]]],
 6:['fire',[[0,.12],[.40,.57],[.75,1]]],3:['frost',[[0,.10],[.40,.49],[.8,1]]],4:['bolt',[[0,.10],[.40,.54],[.8,1]]],13:['bolt',[[0,.42],[.12,.54],[.5,.9]]],14:['frost',[[0,.12],[.35,.49],[.7,1]]],15:['frost',[[0,.05],[.3,.34]]],
 7:['wave',[[0,.1],[.12,.3],[.4,.36]]],8:['jog',[[0,.1],[.42,.7]]],9:['wave',[[0,.1],[.2,.36],[.5,.5]]],10:['combo',[[0,.44],[.55,.62],[1.0,.88]]],11:['spin',[[0,.18],[.26,.40],[.72,.92]]],12:['leap',[[0,.05],[.4,.16]]]};
const LOOK={'':{cv:1,hd:90},sword:{cv:3,hd:90},mage:{cv:5,hd:91}},RL={guard:{cv:20,hd:90},blade:{cv:21,hd:90},star:{cv:22,hd:91},weave:{cv:23,hd:91}},look=()=>{const c=MJ.cur();return RL[c.rt]||LOOK[c.job]};
/* 走動時上半身施法：腿用跑步的，手和身體用施法的 */
const legs=(P,Q)=>{const K=P.K.slice();for(let i=12;i<28;i++)K[i]=Q.K[i];return Object.assign({},P,{K})};
/* 腿長照造型的數字算，造型改了步幅自己跟著變 */const leg=()=>.8625*AV3_.chibi.VAR[look().cv].ll*CK*SC;
/* 鏡頭拉遠後人變小，圖也跟著算小一點：邊緣比較乾淨，手機也比較輕 */const sz=G=>[.9,.7,.55][G.S.zm===undefined?1:G.S.zm];
function make(){let LEG=.8;let last=null,prev=null,bl=1,st='',ph=0,wv=0,tw0=0,dy0=0,f0=0,cvs=document.createElement('canvas'),tex=null,acc=1,out=null,g=.7,idle=0,ft=0;const SP={s:{p:[0,0,0],v:[0,0,0],K:42,C:8.5,w:1},h:{p:[0,0,0],v:[0,0,0],K:95,C:12,w:.6}};
 const spring=(dt,v,turn,P)=>{wv+=dt*(5+v*3);const tw=((P.K?P.K[8]:0)+(P.yaw||0)*Math.PI/180),rt=cl(wrap(tw-tw0)/Math.max(dt,.008),-9,9),y=P.K?P.K[1]*.38:0,vy=cl((y-dy0)/Math.max(dt,.008),-3,3);tw0=tw;dy0=y;const O={};for(const k in SP){const q=SP[k],b=cl(v/2.4),T=[(-turn*.22-rt*.07)*q.w+.03*Math.sin(wv*.3),(.40*b-vy*.20)*q.w,(-.80*b-.06-.05*Math.sin(wv*.35))*q.w];for(let i=0;i<3;i++){q.v[i]+=((T[i]-q.p[i])*q.K-q.v[i]*q.C)*dt;q.p[i]=cl(q.p[i]+q.v[i]*dt,-.9,i===2?.05:.9)}const A={s:.010+.022*b,h:.004+.008*b}[k];O[k]=[[...q.p,A],k==='s'?[.55,.42,wv,1.3]:[.72,.42,wv,1.3]]}return O};
 /* 現在該做哪個動作：[名字, 姿勢] */
 function pick(G,P,dt){const c=MJ.cur().job,m=c==='mage',j=J()[m?'mage':'sword'],hd=look().hd,A=(n,u)=>j[n](cl(u,0,.999),hd);
  const spd=P.mvd||0,run=()=>{const V=PR().gaitV(g)*LEG,T=PR().gaitT(g);return ph=(ph+dt*Math.min(2.2,spd/V)/T)%1};
  const loco=()=>{const want=spd<1.7?0:cl((spd/LEG-1.2)/4.6,.25,m?.60:.95);g+=(want-g)*Math.min(1,dt*6);const u=run();if(g<.12)return['walk',j.walk(u,hd)];const Q=j.jog(u,hd),K=PR().gait(u,g);/* 腿照速度跨步，上半身用職業自己的跑法 */const L=Q.K.slice();for(let i=12;i<28;i++)L[i]=K[i];L[1]=Q.K[1]*.5+K[1]*.5;return['jog',Object.assign({},Q,{K:L})]};
  if(P.die)return['down',A('down',P.die/1.4)];
  if(P.st==='dodge')return['roll',A('roll',map(P.t,m?[[0,.05],[.42,.95]]:[[0,.06],[.42,.84]]))];
  if(P.st==='skill'&&SK[P.si]){const q=SK[P.si];if(q[0]==='jog')return['jog',j.jog(P.t*1.6%1,hd)];return['s'+P.si,A(q[0],map(P.t,q[1]))]}
  if(P.cast){const n=(SK[P.cast.i]||SK[3])[0],k={fire:.46,frost:.36,bolt:.44}[n]||.4;return['cast',A(n,k*Math.min(1,P.cast.t/Math.min(P.cast.T,.9))*(1+.02*Math.sin(P.cast.t*9)))]}
  if(P.sf){const n={3:'frost',4:'bolt',6:'fire',16:'bolt',18:'frost'}[P.sf.i]||'atk',Q=A(n==='frost'?'atk':n,map(P.sf.t,n==='atk'||n==='frost'?[[0,.2],[.15,.46],[.45,1]]:[[0,.3],[.15,.56],[.45,1]]));return['sf',spd>.8?legs(Q,loco()[1]):Q]}
  if(P.at){const u=P.at.t/P.at.T;if(m){const Q=A('atk',map(u,[[0,.05],[P.at.hf||HIT,.46],[1,1]]));return['atk'+(P.at.n|0),spd>1.2?legs(Q,loco()[1]):Q]}const s=P.at.bg!==undefined?BIG:SEG[P.at.i];return['at'+(P.at.n|0),A('combo',map(u,[[0,s[0]],[P.at.hf||HIT,s[1]],[1,s[2]]]))]}
  if(P.hold)return['hold',A('combo',.48+.05*Math.min(1,P.chg*2)+.004*Math.sin(P.chg*30))];
  if(P.bl)return[P.cnt>0?'cnt':'bl',A('wave',P.cnt>0?.5:.33)];
  if(P.hurt>0&&spd<1.2)return['hit',A('hit',1-P.hurt/.3)];
  if(spd>.35){idle=0;return loco()}
  idle+=dt;ph=0;const n=G.fight?'guard':'idle';return[n,j[n](G.t/j.T[n]%1,hd)]}
 return{step(G,dt){const P=G.P;ft=Math.max(0,ft-dt);LEG=leg();const [n,Q]=pick(G,P,dt);if(n!==st){/* 換動作時從現在的姿勢接過去 */prev=last;bl=/^(at|s\d|roll|hit|cnt|sf)/.test(n)?.35:0;st=n}bl=Math.min(1,bl+dt/.16);let p=Q;if(prev&&prev.K&&bl<1)p=J().mix(prev,Q,bl*bl*(3-2*bl));last=p;if((!p.ex||p.ex==='normal')&&G.t%3.7<.13)p=Object.assign({},p,{ex:'blink'});out=p;acc+=dt;P.fd=dt},
  draw(G,v,eye){if(!out)return;const P=G.P,c=MJ.cur().job,L=look(),y=P.y+(P.air||0)*(P.st==='skill'&&P.si===2?.25:1);const th=Math.atan2(eye[0]-P.x,eye[2]-P.z),ang=(((wrap(P.f-th)*180/Math.PI+(out.yaw||0))%360)+360)%360;
   /* 省電時一秒少畫幾張 */if(!tex||acc>(G.S.eco?.055:.018)){const d=Math.min(acc,.034);acc=0;const s=AV.poseTo(AV3.PRE[0].a,out,ang,cvs,SW*sz(G),SH*sz(G),FIT,QG.q<.8?1.3:2,{sway:spring(d,Math.min(4,(P.mvd||0)/LEG),wrap(P.f-f0)/Math.max(d,.008),out),view:'cb',z:CZ,ch:1,cv:L.cv,hd:L.hd,rim:.5});f0=P.f;if(s)tex=v.tex(s,tex)}
   if(!tex)return;const w=HW*SW/SH,h=HW,o={},p=(x,z)=>[x,y-h*(1-FOOT),z];if(P.hurt>0)o.tint=[1.5,.75,.7];else if(P.buff>0){const k=1.15+.12*Math.sin(G.t*12);o.tint=[k,k,k*.85]}
   if(P.st==='dodge')for(let i=3;i>0;i--){const b=Math.min(P.t,.12*i)*9;v.board(tex,p(P.x-P.dx*b*.35*i*.5,P.z-P.dz*b*.35*i*.5),w,h,[0,0,1,1],{a:.18/i,nz:1,tint:[.7,1.1,1.4]})}
   v.board(tex,p(P.x,P.z),w,h,[0,0,1,1],o)}}}
/* ---------- 居民：同一套畫法，站著呼吸、眨眼；一格最多重畫一位，越遠畫得越省 ---------- */
const FW=600,FHH=540,one=document.createElement('canvas'),cvOf=(G,q)=>q.t?12+q.t:10+G.npc.indexOf(q);let fl=-1;
const shotF=(cv,t,ang,ss,k=.7)=>AV.poseTo(AV3.PRE[0].a,AV3_.chibi.folk.idle(cv,t),ang,one,FW*k,FHH*k,FIT,ss,{view:'cb',z:CZ,ch:1,cv,rim:.5});
/* 進遊戲前先把營地的人準備好，走近才不會頓一下 */const warm=cv=>{for(const t of[1,3,.05])shotF(cv,t,0,1)};
function folk(G,v,q,eye){const d=Math.hypot(eye[0]-q.x,eye[2]-q.z),ang=((wrap(q.f-Math.atan2(eye[0]-q.x,eye[2]-q.z))*180/Math.PI)%360+360)%360,gap=(G.S.eco?.3:QG.q<.8?.16:.085)*(d>32?4:1),da=Math.abs(wrap((ang-(q.an||0))*Math.PI/180));
 if(!q.tx||fl!==G.t&&(G.t-q.dr>gap||G.t<q.dr||da>.10)){fl=G.t;const s=shotF(cvOf(G,q),G.t,ang,QG.q<.8?1.3:2,sz(G));if(s){q.tx=v.tex(s,q.tx);q.dr=G.t;q.an=ang}}
 if(q.tx)v.board(q.tx,[q.x,q.y-HW*(1-FOOT),q.z],HW*FW/FHH,HW,[0,0,1,1],{})}
return{make,HIT,folk,warm}})();
