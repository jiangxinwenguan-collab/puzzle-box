/* ===== 會動的 3D 運動員 RIG（桌球、闖關賽、擂台、運動會等共用） =====
   RIG.make(v,{t:種類,c:衣服色,f:毛色,c2:褲子色})：把各部位做成模型。
   RIG.draw(v,m,根矩陣,姿勢,畫法)：手腳給目標點，中間的關節自己算；回傳右手矩陣，可以再掛東西。
   角色面向 +z，站直約 1.35 高；姿勢裡的座標都是還沒放大的角色座標。 */
const RIG=(()=>{const {V,M,mb,rgb,TAU}=RK,A1=.165,L1=.2;
const HEAD={
  bear(B,f){[-1,1].forEach(s=>B.ball(s*.17,.36,0,.085,.085,.055,'#2a2a36',10).ball(s*.095,.2,.165,.07,.085,.05,'#2a2a36',10));eyes(B);nose(B,'#1a1424')},
  cat(B,f){[-1,1].forEach(s=>{B.cone(s*.14,.33,0,.085,.17,f,7).cone(s*.14,.335,.025,.05,.12,'#ffb8c0',7);for(let i=0;i<2;i++)B.box(s*.21,.13+i*.035,.13,.12,.008,.008,'#ffffff')});eyes(B);nose(B,'#ff7a8a');for(let i=0;i<3;i++)B.box(0,.405-i*.012,-.02-i*.075,.17,.03,.03,shade(f,-.28))},
  frog(B,f){[-1,1].forEach(s=>B.ball(s*.125,.36,.06,.09,.09,.09,f,11).ball(s*.125,.37,.115,.062,.066,.05,'#ffffff',10).ball(s*.125,.37,.155,.03,.036,.02,'#1a1424',8));B.box(0,.115,.205,.17,.016,.03,'#2a6a3a');[-1,1].forEach(s=>B.ball(s*.16,.13,.15,.035,.025,.02,'#ff9ab0',7))},
  penguin(B,f){B.ball(0,.17,.07,.18,.17,.17,'#ffffff',13);eyes(B,.08,.2);B.ball(0,.14,.245,.055,.03,.065,'#ffa030',8)},
  rabbit(B,f){[-1,1].forEach(s=>B.ball(s*.09,.52,-.02,.052,.2,.042,f,10).ball(s*.09,.52,.01,.028,.145,.024,'#ff9ab8',9));eyes(B);nose(B,'#ff7a9a');B.box(0,.085,.215,.05,.045,.012,'#ffffff')},
  robot(B,f){B.mat(4).box(0,.22,.2,.29,.1,.03,'#5af0ff');B.mat(7).cyl(0,.45,0,.018,.16,'#8a94a8','y',undefined,7);[-1,1].forEach(s=>B.cyl(s*.23,.2,0,.06,.05,'#5a6478','x',undefined,10));B.mat(4).ball(0,.54,0,.04,.04,.04,'#ff5a5a',8);B.mat(0)},
  lion(B,f){for(let i=0;i<13;i++){const a=i/13*TAU;B.ball(Math.cos(a)*.225,.19+Math.sin(a)*.225,-.03,.09,.09,.09,i%2?'#c8702a':'#b0601e',9)}B.ball(0,.19,.045,.2,.195,.19,f,15);eyes(B);nose(B,'#6a3420')},
  fox(B,f){[-1,1].forEach(s=>B.cone(s*.15,.32,0,.08,.19,f,7).cone(s*.15,.33,.025,.045,.13,'#3a2418',7));B.ball(0,.12,.14,.13,.09,.11,'#ffffff',11);eyes(B);B.ball(0,.13,.255,.03,.024,.024,'#1a1424',7)},
  koala(B,f){[-1,1].forEach(s=>B.ball(s*.23,.3,0,.11,.11,.05,f,11).ball(s*.23,.3,.03,.07,.07,.03,'#ffd0dc',10));eyes(B,.09,.21);B.ball(0,.16,.22,.045,.065,.04,'#2a2430',9)},
  human(B,f,o){const hr=o.hr||'#3a2418';B.ball(0,.26,-.03,.215,.17,.2,hr,14).ball(0,.33,.06,.2,.08,.15,hr,12);[-1,1].forEach(s=>B.ball(s*.2,.18,.0,.035,.05,.03,f,7));eyes(B,.08,.17);B.box(0,.085,.2,.07,.014,.012,'#a83a3a')}};
const eyes=(B,x=.09,y=.2)=>[-1,1].forEach(s=>{B.ball(s*x,y,.188,.034,.048,.022,'#1a1424',9).ball(s*x+.012,y+.018,.207,.012,.015,.008,'#ffffff',6)});
const nose=(B,c)=>{B.ball(0,.135,.21,.03,.021,.021,c,8);B.box(-.018,.1,.21,.03,.008,.01,'#5a3a34').box(.018,.1,.21,.03,.008,.01,'#5a3a34')};
const cap=(r0,r1,c,m=0)=>{const B=mb();B.mat(m);B.lathe(0,0,0,[[1e-3,-.07],[r0*.75,-.05],[r0,.03],[r1,.97],[r1*.75,1.04],[1e-3,1.06]],c,10);return B};
function make(v,o){const f=o.f||'#ffd8b0',c=o.c||'#ff5a5a',c2=o.c2||'#2a3458',R=o.t==='robot'?7:0,k={},U=(n,B)=>k[n]=v.up(B);
  /* 軀幹：上衣有領口、號碼布、下襬滾邊 */let B=mb();B.mat(R).lathe(0,0,0,[[1e-3,-.02],[.135,0],[.15,.05],[.145,.14],[.155,.25],[.12,.33],[.05,.365],[1e-3,.37]],c,16);B.mat(0).torus(0,.02,0,.142,.016,shade(c,-.3),'y',18,6).torus(0,.35,0,.062,.017,'#ffffff','y',14,6);B.box(0,.2,.15,.13,.1,.014,'#ffffff',.96,1).box(-.022,.2,.159,.02,.062,.006,shade(c,-.35)).box(.026,.225,.159,.045,.014,.006,shade(c,-.35)).box(.026,.175,.159,.045,.014,.006,shade(c,-.35)).box(.026,.2,.159,.045,.012,.006,shade(c,-.35));B.box(0,.2,-.15,.16,.12,.014,'#ffffff');[-1,1].forEach(s=>B.box(s*.138,.16,0,.02,.24,.07,'#ffffff'));
  if(o.t==='penguin'||o.t==='frog')B.mat(0).ball(0,.12,.05,.115,.12,.115,'#ffffff',12);U('torso',B);
  B=mb();B.mat(0).ball(0,0,0,.14,.095,.125,c2,13).box(0,.05,0,.27,.03,.24,'#ffffff');if(o.t==='cat'||o.t==='lion'||o.t==='fox'){for(let i=0;i<6;i++)B.ball(0,.02+i*i*.008,-.13-i*.045,o.t==='fox'?.05+.02*Math.sin(i*.6):.026,.03+(o.t==='fox'?.02:0),.035,i>4?(o.t==='lion'?'#c8702a':'#ffffff'):f,8)}else if(o.t==='rabbit'||o.t==='bear'||o.t==='koala')B.ball(0,.03,-.14,.05,.05,.05,o.t==='bear'?'#2a2a36':'#ffffff',8);U('hip',B);
  B=mb();B.mat(R);if(o.t==='robot')B.box(0,.2,0,.4,.34,.36,f,.92,.92);else B.ball(0,.19,0,.225,.21,.21,f,18);HEAD[o.t]&&HEAD[o.t](B,f,o);if(o.band){B.mat(0).torus(0,.28,0,.2,.026,o.band,'y',20,7).box(.05,.27,-.22,.05,.12,.02,o.band).box(-.04,.25,-.22,.05,.15,.02,o.band)}U('head',B);
  const lf=o.t==='bear'?'#2a2a36':f;U('a1',cap(.056,.047,c,R));U('a2',cap(.043,.036,lf,R));U('l1',cap(.072,.056,c2,R));U('l2',cap(.05,.04,lf,R));
  B=mb();B.mat(R).ball(0,0,0,.05,.05,.05,lf,10);U('hand',B);B=mb();B.mat(0).ball(0,.0,.035,.056,.044,.098,o.shoe||'#ffffff',11).box(0,-.034,.035,.1,.022,.18,shade(c,-.1)).box(0,.02,.05,.1,.012,.05,c);U('foot',B);return k}
/* 從 p 指到 q 的骨頭矩陣（沿 y 軸拉長） */
const bone=(p,q)=>{const d=V.sub(q,p),L=V.len(d)||1e-4,y=V.mul(d,1/L),x=V.nrm(V.cross(y,Math.abs(y[2])>.95?[1,0,0]:[0,0,1])),z=V.cross(x,y),m=new Float32Array(16);m.set([x[0],x[1],x[2],0,y[0]*L,y[1]*L,y[2]*L,0,z[0],z[1],z[2],0,p[0],p[1],p[2],1]);return m};
/* 兩節骨頭的中間關節 */
const ik=(a,t,l1,l2,pole)=>{let d=V.sub(t,a),L=V.len(d);const mx=(l1+l2)*.995;if(L>mx){d=V.mul(d,mx/L);L=mx;t=V.add(a,d)}if(L<.02){d=[0,-.02,0];L=.02}const u=V.mul(d,1/L),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));let p=V.sub(pole,V.mul(u,V.dot(pole,u)));p=V.nrm(p);return[V.add(V.add(a,V.mul(u,x)),V.mul(p,h)),t]};
/* 站姿預設值 */
const P0=()=>({hip:[0,.4,0],lean:0,side:0,tw:0,ht:[0,0,0],hl:[-.24,.5,.1],hr:[.24,.5,.1],fl:[-.09,.03,0],fr:[.09,.03,0],pl:0,pr:0});
function draw(v,k,m,p,o){const H=p.hip||[0,.4,0],hm=M.ch(m,M.T(H[0],H[1],H[2]),M.R([0,1,0],(p.tw||0)*.4)),tm=M.ch(m,M.T(H[0],H[1]+.03,H[2]),M.R([0,1,0],p.tw||0),M.R([1,0,0],p.lean||0),M.R([0,0,1],-(p.side||0)));
  v.draw(k.hip,hm,o);v.draw(k.torso,tm,o);const h=p.ht||[0,0,0];v.draw(k.head,M.ch(tm,M.T(0,.36,0),M.R([0,1,0],h[1]),M.R([1,0,0],h[0]-(p.lean||0)*.7),M.R([0,0,1],h[2])),o);
  const X=(q)=>M.xp(m,q),sc=V.len([m[0],m[1],m[2]]);let rm=null;
  /* 骨頭粗細跟著根矩陣放大 */const B=(ms,a,b)=>{const q=bone(a,b);v.draw(ms,M.mul(m,q),o)};const inv=q=>{/* 軀幹座標→角色座標 */return M.xp(M.ch(M.T(H[0],H[1]+.03,H[2]),M.R([0,1,0],p.tw||0),M.R([1,0,0],p.lean||0),M.R([0,0,1],-(p.side||0))),q)};
  [['hl',-1],['hr',1]].forEach(([n,s])=>{const a=inv([s*.165,.29,0]),[e,t]=ik(a,p[n],A1,A1,[s*.7,-.55,-.6]);B(k.a1,a,e);B(k.a2,e,t);const mm=M.ch(m,M.T(...t));v.draw(k.hand,mm,o);if(s>0)rm=[mm,t,V.nrm(V.sub(t,e))]});
  [['fl',-1,p.pl],['fr',1,p.pr]].forEach(([n,s,pt])=>{const c=Math.cos((p.tw||0)*.4),q=Math.sin((p.tw||0)*.4),a=[H[0]+s*.08*c,H[1]-.02,H[2]-s*.08*q],f=p[n],[e,t]=ik(a,[f[0],f[1]+.045,f[2]],L1,L1,[s*.15,.1,1]);B(k.l1,a,e);B(k.l2,e,t);v.draw(k.foot,M.ch(m,M.T(t[0],t[1]-.01,t[2]),M.R([0,1,0],(p.fy||0)),M.R([1,0,0],pt||0)),o)});return rm}
/* 跑步姿勢：ph 步伐相位（弧度）、s 速度 0~1 */
const run=(ph,s,o={})=>{const p=P0(),a=Math.sin(ph),b=Math.cos(ph),st=.2*s;p.hip=[0,.4+Math.abs(b)*.05*s-.02*s,0];p.lean=.1+.28*s;p.tw=a*.18*s;p.fl=[-.075,.03+Math.max(0,-b)*.19*s,a*st+.0];p.fr=[.075,.03+Math.max(0,b)*.19*s,-a*st];p.pl=clamp(-b,0,1)*.9*s;p.pr=clamp(b,0,1)*.9*s;const u=1-s*.25;p.hl=[-.25*u,.52+.1*s-a*.1*s,.08-a*.26*s];p.hr=[.25*u,.52+.1*s+a*.1*s,.08+a*.26*s];return Object.assign(p,o)};
const mix=(a,b,u)=>{const o={};for(const k in Object.assign({},a,b)){const x=a[k],y=b[k];o[k]=x===undefined?y:y===undefined?x:Array.isArray(x)?x.map((q,i)=>q+(y[i]-q)*u):x+(y-x)*u}return o};
/* 一大群人用：每個動作烤成一個模型，一個人只畫一次。回傳 {run:[8 格],jump,fall,down,cheer,idle}，烤好的模型用 v.draw 直接畫 */
function bake(v,o,q=.6){const k0=mb.q;mb.q=q;const k=make({up:B=>B.D},o);mb.q=k0;const one=p=>{const D=[];draw({draw(d,m){const n=M.nm(m);for(let i=0;i<d.length;i+=10){const x=d[i],y=d[i+1],z=d[i+2],a=d[i+3],b=d[i+4],c=d[i+5];const X=n[0]*a+n[1]*b+n[2]*c,Y=n[3]*a+n[4]*b+n[5]*c,Z=n[6]*a+n[7]*b+n[8]*c,l=Math.hypot(X,Y,Z)||1;D.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],X/l,Y/l,Z/l,d[i+6],d[i+7],d[i+8],d[i+9])}}},k,M.id(),p);if(p.ex){const B=mb();p.ex(B);for(let i=0;i<B.D.length;i++)D.push(B.D[i])}return v.up(D)};
  const R={};R.get=(n,i)=>{const K=n+(i|0);return R[K]||(R[K]=one(PS[n](i|0)))};return R}
const PS={run:i=>run(i/8*TAU,1),idle:()=>P0(),
  jump:()=>Object.assign(P0(),{hip:[0,.44,0],lean:.12,hl:[-.33,.82,.08],hr:[.33,.82,.08],fl:[-.09,.2,.14],fr:[.09,.12,-.16],pr:.9}),
  dive:()=>Object.assign(P0(),{hip:[0,.4,-.1],lean:1.35,ht:[-.7,0,0],hl:[-.14,.52,.62],hr:[.14,.52,.62],fl:[-.09,.34,-.48],fr:[.09,.3,-.5],pl:1.4,pr:1.4}),
  fall:i=>Object.assign(P0(),{hip:[0,.42,0],lean:-.2,hl:[-.36,i%2?.95:.6,.05],hr:[.36,i%2?.6:.95,.05],fl:[-.16,i%2?.2:.06,.12],fr:[.16,i%2?.06:.2,-.1]}),
  /* 划船：i 0~7 左邊槳、8~15 右邊槳；0 入水、3 出水、之後往前送 */
  row:i=>{const s=i>7?1:-1,u=(i%8)/8,pull=u<.45,q=pull?u/.45:1-(u-.45)/.55,e=q*q*(3-2*q),z=.86-e*.95,y=pull?-.2:-.2+Math.sin((u-.45)/.55*Math.PI)*.5,p=P0(),th=[s*.16,.82-e*.06,.42-e*.3],bl=[s*.52,y,z],lo=th.map((a,k)=>a+(bl[k]-a)*.46);return Object.assign(p,{hip:[0,.3,0],lean:.5-e*.5,tw:-s*.35+s*e*.5,ht:[-.1,0,0],hl:s<0?lo:th,hr:s<0?th:lo,fl:[-.1,.02,.34],fr:[.1,.02,.34],ex(B){const m=bone(th,bl);B.mat(8);B.at(m);B.cyl(0,.5,0,.022,1,'#d8a468','y',undefined,6);B.id();B.mat(0);const d=V.nrm(V.sub(bl,th)),c=V.add(bl,V.mul(d,.02));B.at(M.ch(bone(V.sub(c,V.mul(d,.2)),V.add(c,V.mul(d,.16)))));B.box(0,.5,0,.17,1,.03,'#ffffff');B.box(0,.8,0,.172,.18,.035,'#ff5a4a');B.id()}})},
  /* 坐著打鼓 */drum:i=>Object.assign(P0(),{hip:[0,.34,0],lean:.12,hl:[-.17,i%2?.5:.86,.33],hr:[.17,i%2?.86:.5,.33],fl:[-.2,.02,.3],fr:[.2,.02,.3]}),
  sit:()=>Object.assign(P0(),{hip:[0,.3,0],lean:.1,hl:[-.17,.42,.28],hr:[.17,.42,.28],fl:[-.1,.02,.34],fr:[.1,.02,.34]}),
  cheer:i=>Object.assign(P0(),{hip:[0,i%2?.46:.4,0],hl:[-.26,.98,.05],hr:[.26,.98,.05],fl:[-.09,i%2?.09:.03,0],fr:[.09,i%2?.09:.03,0],ht:[-.15,0,0]})};
return{bake,PS,make,draw,run,mix,P0,bone,ik,HEAD}})();
