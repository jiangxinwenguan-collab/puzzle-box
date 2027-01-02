/* ===== 立體選手的骨架與姿勢 RIG（桌球、龍舟、擂台、淘汰賽共用） =====
   手腳給目標點，中間的關節自己算。角色面向 +z，站直約 1.35 高；姿勢裡的座標都是還沒放大的角色座標。
   模型是 scene/mascot.bin（tools/show3d），畫法在 SHOW（寫實畫面）和 MSC（一般立體畫面）。 */
const RIG=(()=>{const {V,M,mb,TAU}=RK;
/* 從 p 指到 q 的骨頭矩陣（沿 y 軸拉長） */
const bone=(p,q)=>{const d=V.sub(q,p),L=V.len(d)||1e-4,y=V.mul(d,1/L),x=V.nrm(V.cross(y,Math.abs(y[2])>.95?[1,0,0]:[0,0,1])),z=V.cross(x,y),m=new Float32Array(16);m.set([x[0],x[1],x[2],0,y[0]*L,y[1]*L,y[2]*L,0,z[0],z[1],z[2],0,p[0],p[1],p[2],1]);return m};
/* 兩節骨頭的中間關節 */
const ik=(a,t,l1,l2,pole)=>{let d=V.sub(t,a),L=V.len(d);const mx=(l1+l2)*.995;if(L>mx){d=V.mul(d,mx/L);L=mx;t=V.add(a,d)}if(L<.02){d=[0,-.02,0];L=.02}const u=V.mul(d,1/L),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));let p=V.sub(pole,V.mul(u,V.dot(pole,u)));p=V.nrm(p);return[V.add(V.add(a,V.mul(u,x)),V.mul(p,h)),t]};
/* 站姿預設值 */
const P0=()=>({hip:[0,.4,0],lean:0,side:0,tw:0,ht:[0,0,0],hl:[-.24,.5,.1],hr:[.24,.5,.1],fl:[-.09,.03,0],fr:[.09,.03,0],pl:0,pr:0});
/* 走跑、騰空：GAIT 的動作縮到吉祥物的短腿短手（腿 .4、手 .33），手往外讓開圓肚子 */
const KL=.4/.865,KA=.6,fit=(g,o)=>{const p=P0();p.hip=[0,(g.hy-.12)*KL+.072,g.hz*KL];p.lean=g.lean;p.tw=g.tw*.8;p.py=g.py*.8;p.side=g.side;p.ht=[0,-p.tw*.7,0];const tm=M.ch(M.T(0,p.hip[1]+.03,p.hip[2]),M.R([0,1,0],p.tw),M.R([1,0,0],p.lean),M.R([0,0,1],-p.side));
  for(const[x,k]of[[1,'r'],[-1,'l']]){const q=g[k],S=M.xp(tm,[x*.165,.29,0]);p['h'+k]=[S[0]+q.a[0]*KA+x*.055,S[1]+q.a[1]*KA,S[2]+q.a[2]*KA];p['f'+k]=[x*.075+(q.f[0]-x*.092)*KL,(q.f[1]-.08)*KL+.007,q.f[2]*KL];p['p'+k]=q.p}return Object.assign(p,o)};
/* 跑步姿勢：ph 步伐相位（弧度）、s 速度 0~1（慢的時候會變成走路） */
const run=(ph,s,o)=>fit(GAIT.at(ph/TAU,GAIT.sp(s)),o);
/* 騰空：u 0 剛離地～1 快落地；髖固定，腳相對髖部 */
const air=(u,o)=>{const g=GAIT.air(u);for(const k of['r','l'])g[k].f[1]+=.9;g.hy=.9;g.hz=0;return fit(g,o)};
const mix=(a,b,u)=>{const o={};for(const k in Object.assign({},a,b)){const x=a[k],y=b[k];o[k]=x===undefined?y:y===undefined?x:Array.isArray(x)?x.map((q,i)=>q+(y[i]-q)*u):x+(y-x)*u}return o};
const PS={idle:()=>P0(),
  dive:()=>Object.assign(P0(),{hip:[0,.4,-.1],lean:1.35,ht:[-.7,0,0],hl:[-.14,.52,.62],hr:[.14,.52,.62],fl:[-.09,.34,-.48],fr:[.09,.3,-.5],pl:1.4,pr:1.4}),
  fall:i=>Object.assign(P0(),{hip:[0,.42,0],lean:-.2,hl:[-.36,i%2?.95:.6,.05],hr:[.36,i%2?.6:.95,.05],fl:[-.16,i%2?.2:.06,.12],fr:[.16,i%2?.06:.2,-.1]}),
  /* 划船：i 0~7 左邊槳、8~15 右邊槳；0 入水、3 出水、之後往前送 */
  row:i=>{const s=i>7?1:-1,u=(i%8)/8,pull=u<.45,q=pull?u/.45:1-(u-.45)/.55,e=q*q*(3-2*q),z=.86-e*.95,y=pull?-.2:-.2+Math.sin((u-.45)/.55*Math.PI)*.5,p=P0(),th=[s*.16,.82-e*.06,.42-e*.3],bl=[s*.52,y,z],lo=th.map((a,k)=>a+(bl[k]-a)*.46);return Object.assign(p,{hip:[0,.3,0],lean:.5-e*.5,tw:-s*.35+s*e*.5,ht:[-.1,0,0],hl:s<0?lo:th,hr:s<0?th:lo,fl:[-.1,.02,.34],fr:[.1,.02,.34],ex(B){const m=bone(th,bl);B.mat(8);B.at(m);B.cyl(0,.5,0,.022,1,'#d8a468','y',undefined,6);B.id();B.mat(0);const d=V.nrm(V.sub(bl,th)),c=V.add(bl,V.mul(d,.02));B.at(M.ch(bone(V.sub(c,V.mul(d,.2)),V.add(c,V.mul(d,.16)))));B.box(0,.5,0,.17,1,.03,'#ffffff');B.box(0,.8,0,.172,.18,.035,'#ff5a4a');B.id()}})},
  /* 坐著打鼓 */drum:i=>Object.assign(P0(),{hip:[0,.34,0],lean:.12,hl:[-.17,i%2?.5:.86,.33],hr:[.17,i%2?.86:.5,.33],fl:[-.2,.02,.3],fr:[.2,.02,.3]}),
  sit:()=>Object.assign(P0(),{hip:[0,.3,0],lean:.1,hl:[-.17,.42,.28],hr:[.17,.42,.28],fl:[-.1,.02,.34],fr:[.1,.02,.34]}),
  cheer:i=>Object.assign(P0(),{hip:[0,i%2?.46:.4,0],hl:[-.26,.98,.05],hr:[.26,.98,.05],fl:[-.09,i%2?.09:.03,0],fr:[.09,i%2?.09:.03,0],ht:[-.15,0,0]})};
return{PS,run,air,mix,P0,bone,ik}})();
