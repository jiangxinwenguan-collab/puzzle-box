/* ===== 動漫立體人偶（五之五之三）：弓手、刺客、鈴歌師、機關匠的動作 =====
   寫法同 29zy5e。拉弓照射箭教學的步驟：側身站、弓臂伸直、拉弓手肘與地面平行、手拉到嘴角、放開後手沿著臉往後。
   搖鈴照手鈴教學：前臂先平放，往前上畫一個 D，落下時鈴口朝上響一聲，再收回肩膀前面。
   L 是拿主要武器的手，R 是另一隻手；方向：[往外, 往上, 往前]。 */
(()=>{
const A=window.AV3_,{ss,V}=A,mv=A.moves,PR=mv.pro,key=mv.key,J=mv.job,{tall,hold,act,keys,knee,stance,rise}=J,S1=t=>Math.sin(t*Math.PI*2),N0={dy:0,hz:0,pit:0,tw:0,yaw:0,look:0,rl:0,two:0,air:0,wb:0},o_=(...a)=>Object.assign({},N0,...a),st=(id,t,...a)=>tall(key(id,t),...a);
const feet=(K,w=0,f=0)=>{K=K.slice();K[12]+=w;K[20]-=w;K[14]-=f*.45;K[22]+=f*.55;K[15]+=.6*Math.max(0,f);K[16]+=w*4;K[24]-=w*4.6;return knee(K)};
const one=(q,base,step,ex='angry')=>(t,hd)=>{const o=q(t),f=step?step(t):[.05,.05],P=act(feet(base(t),f[0],f[1]),hd,o);P.two=o.two;P.ex=t>.06&&t<.86?ex:'normal';if(o.dr>.5)P.dr=1;return P};
const sw=()=>st('idle',0,5,.4),go=(a,b,h=.12)=>t=>[.04+h*.3*ss(a*.6,a,t)*(1-ss(b,1,t)),.05+h*ss(a*.6,a,t)*(1-ss(b,1,t))],mk=(base,T,at,o)=>{const r=Object.assign({},J[base],o);r.T=Object.assign({},J[base].T,T);r.at=Object.assign({},J[base].at,at);return r};
/* ==================== 弓手 ==================== */
const BL={u:[.38,-.90,.12],f:[.20,-.62,.72],c:1},BR={u:[.32,-.94,-.04],f:[.10,-.92,.30],c:.35},BD=[.10,.86,.46],B0=o_({L:BL,R:BR,d:BD,tw:-6,dy:1});
/* 側身站：弓臂朝前伸直，拉弓手的手肘往後、跟地面平行 */const FULL={tw:-52,dy:3,pit:-2,look:50,L:{u:[.86,.10,.60],f:[.74,.10,.72],c:1},R:{u:[.95,.10,.05],f:[-.86,.18,.52],c:1},d:[.02,1,.04]},NOCK={tw:-30,dy:4,look:28,L:{u:[.50,-.50,.72],f:[.20,-.10,.98],c:1},R:{u:[.30,-.66,.70],f:[-.30,-.04,.96],c:1},d:[.10,.96,.20]};
const aimK=keys([[0,NOCK],[.35,Object.assign({},FULL,{R:{u:[.70,-.10,.72],f:[-.80,.16,.62],c:1}}),'s'],[1,FULL,'o']]);
const bowS=(rel)=>keys([[0,NOCK],[.26,FULL,'o'],[.36,{},'l'],[.42,Object.assign({pit:-4},{R:{u:[.98,.02,-.35],f:[-.35,.42,-.60],c:0}}),'o'],[.66,{L:{u:[.84,.02,.62],f:[.72,-.02,.74],c:1},d:[.02,.94,.34]},'s'],[1,B0,'s']]);
const bow=mk('sword',{idle:4.6,guard:1.9,shoot:.72,back:.8,rain:1.0,quick:.42,calm:2.2},{shoot:[.38],rain:[.45],quick:[.38]},{
 idle(t,hd){const b=S1(t);return act(stance(st('idle',t,5,.4),[.070,-.080,22],[.135,.080,22],.9),hd,o_(B0,{dy:1+.7*b,L:{u:BL.u,f:[.20,-.62+.02*b,.72],c:1}}))},
 guard(t,hd){const b=S1(t);return act(rise(feet(st('guard',t,6,.6),.05,.05)),hd,o_({up:.97},NOCK,{dy:4+.9*b}))},
 walk(t,hd){return hold(J.sword.walk(t,hd),{L:{u:BL.u,f:[.18,-.66,.72],c:1},d:[.08,.72,.69]})},
 jog(t,hd){const s=S1(t);return hold(J.sword.jog(t,hd),{L:{u:[.44,-.86,.06+.14*s],f:[.24,-.40,.88],c:1},d:[.16,.62,.77]})},
 /* 拉弓：u 0～1 從搭箭拉到滿 */aim(u,hd){const o=aimK(Math.min(.999,u)),P=act(feet(sw(),.10,.03),hd,o);P.ex='angry';if(u>.12)P.dr=1;return P},
 shoot:one(bowS(),sw,()=>[.10,.03]),
 quick:one(keys([[0,NOCK],[.32,Object.assign({},FULL,{tw:-40,look:38}),'o'],[.40,{R:{u:[.95,-.05,-.20],f:[-.45,.35,-.30],c:0}},'o'],[1,NOCK,'s']]),sw,()=>[.08,.03]),
 rain:one(keys([[0,NOCK],[.34,{tw:-46,look:30,pit:-20,L:{u:[.60,.66,.48],f:[.46,.76,.48],c:1},R:{u:[.92,.24,-.05],f:[-.76,.48,.40],c:1},d:[.02,.72,-.69]},'o'],[.44,{},'l'],[.50,{R:{u:[.92,.0,-.40],f:[-.20,.60,-.60],c:0}},'o'],[.72,{},'l'],[1,B0,'s']]),sw,()=>[.11,.02]),
 /* 後躍：身體縮著往後飛，人在空中放箭 */back(t,hd){const o=bowS()(Math.min(.999,.1+t*.8)),j=Math.sin(Math.PI*Math.min(1,t*1.35)),K=feet(sw(),.03,-.04);K[13]+=.22*j;K[21]+=.30*j;K[23]+=.7*j;K[15]+=.4*j;o.air=.34*j;o.pit-=10*j;const P=act(K,hd,o);P.ex='angry';return P},
 calm(t,hd){const b=S1(t);return act(feet(sw(),.12,.02),hd,o_(FULL,{dy:9+.5*b}))}});
bow.at.back=[.38];
/* 短弩：單手往前伸，另一隻手扶腰包 */
const XB={L:{u:[.44,-.42,.80],f:[.04,.02,1],c:1},R:{u:[.42,-.86,-.10],f:[-.42,-.46,.60],c:.6},d:[-.04,.04,1]},X0=o_({L:{u:[.36,-.92,.10],f:[.16,-.50,.84],c:1},R:BR,d:[.04,-.34,.94],dy:1});
const trapb=mk('sword',{idle:4.4,guard:1.7,shoot:.34,put:.7},{shoot:[.34],put:[.45]},{
 idle(t,hd){const b=S1(t);return act(stance(st('idle',t,6,.4),[.080,-.080,20],[.150,.085,26],1),hd,o_(X0,{dy:1.4+.8*b}))},
 guard(t,hd){const b=S1(t);return act(rise(feet(st('guard',t,6,.6),.05,.06)),hd,o_({up:.97},XB,{dy:7+1.2*b,tw:12,pit:4}))},
 walk(t,hd){return hold(J.sword.walk(t,hd),{L:X0.L,d:X0.d})},jog(t,hd){return hold(J.sword.jog(t,hd),{L:{u:[.44,-.70,.40],f:[.10,-.10,.98],c:1},d:[.02,.02,1]})},
 shoot:one(keys([[0,o_(XB,{dy:7,tw:12})],[.34,{},'l'],[.44,{hz:-.05,pit:-4,L:{u:[.46,-.34,.76],f:[.06,.24,.96],c:1},d:[-.02,.30,.95]},'o'],[1,{hz:0,pit:3,L:XB.L,d:XB.d},'s']]),sw,()=>[.07,.06]),
 put:one(keys([[0,X0],[.45,{dy:34,pit:34,tw:-20,R:{u:[.20,-.70,.70],f:[.0,-.80,.60],c:.4},L:{u:[.50,-.70,-.30],f:[.30,-.2,.8],c:1}},'s'],[.60,{},'l'],[1,X0,'s']]),sw,t=>[.08,.16*ss(.2,.45,t)*(1-ss(.7,1,t))],'normal')});
trapb.quick=trapb.shoot;trapb.rain=bow.rain;trapb.back=bow.back;
/* ==================== 刺客：身體壓低，兩把刀一前一後 ==================== */
const DG=o_({dy:9,pit:9,tw:18,look:-4,L:{u:[.62,-.72,-.20],f:[.40,-.20,.88],c:1},R:{u:[.36,-.60,.70],f:[-.36,.24,.90],c:1},d:[.24,.62,.74]}),DI=o_({dy:2,L:{u:[.36,-.92,.06],f:[.20,-.86,.42],c:1},R:{u:[.34,-.93,.02],f:[.18,-.86,.42],c:1},d:[.20,-.30,-.93]});
const cut=(a,b,w0)=>one(keys([[0,DG],[.22,a,'o'],[.38,b,'i'],[.55,{},'l'],[1,DG,'s']]),sw,go(.38,.7,.30));
const dusk=mk('sword',{idle:4.2,guard:1.4,jog:PR.gaitT(.6),flurry:.7,vanish:.6,burst:.7,throw_:.5},{burst:[.45],throw_:[.38]},{
 idle(t,hd){const b=S1(t);return act(stance(st('idle',t,6,.4),[.065,-.085,18],[.135,.090,24],1),hd,o_(DI,{dy:2.4+.8*b}))},
 guard(t,hd){const b=S1(t);return act(rise(feet(st('guard',t,6,.6),.07,.10)),hd,o_({up:.97},DG,{dy:11+1.6*b}))},
 walk(t,hd){return hold(J.sword.walk(t,hd),{L:DI.L,R:DI.R,d:DI.d},.7)},
 /* 跑：上身前傾，兩手拖在身後 */jog(t,hd){const s=S1(t),K=PR.gait(t,PR.JG);return act(K,hd,o_({up:0,pit:13,look:-10,L:{u:[.46,-.52,-.72],f:[.40,-.36,-.84+.10*s],c:1},R:{u:[.46,-.52,-.72],f:[.40,-.36,-.84-.10*s],c:1},d:[.10,-.10,-1]}))},
 sw0:cut({tw:48,L:{u:[.90,.10,-.40],f:[.70,.50,-.40],c:1},d:[.50,.60,-.60]},{tw:-38,dy:13,pit:15,hz:.12,L:{u:[-.10,-.20,.98],f:[-.70,-.20,.68],c:1},R:{u:[.80,-.40,-.40],f:[.60,-.10,-.70],c:1},d:[-.90,.0,.40]}),
 sw1:cut({tw:-44,R:{u:[.90,.10,-.40],f:[.70,.50,-.40],c:1}},{tw:40,dy:13,pit:15,hz:.12,R:{u:[-.10,-.20,.98],f:[-.70,-.20,.68],c:1},L:{u:[.80,-.40,-.40],f:[.60,-.10,-.70],c:1},d:[.60,.30,-.60]}),
 sw2:cut({tw:0,pit:-8,dy:4,L:{u:[.86,.40,-.20],f:[.40,.90,-.10],c:1},R:{u:[.86,.40,-.20],f:[.40,.90,-.10],c:1},d:[.30,.80,-.50]},{tw:0,pit:26,dy:20,hz:.16,L:{u:[-.10,-.50,.84],f:[-.70,-.50,.50],c:1},R:{u:[-.10,-.50,.84],f:[-.70,-.50,.50],c:1},d:[-.70,-.40,.60]}),
 flurry(t,hd){const a=S1(t*2.5),P=act(feet(sw(),.06,.24),hd,o_(DG,{dy:12,pit:16,hz:.12,tw:26*a,L:{u:[.20,-.30,.60+.40*a],f:[-.10,.0,1],c:1},R:{u:[.20,-.30,.60-.40*a],f:[-.10,.0,1],c:1},d:[.0,.08,1]}));P.ex='angry';return P},
 /* 引暮：雙刀交叉，往兩邊拉開 */burst:one(keys([[0,DG],[.30,{dy:12,pit:10,tw:0,L:{u:[-.05,-.30,.95],f:[-.80,.40,.50],c:1},R:{u:[-.05,-.30,.95],f:[-.80,.40,.50],c:1},d:[-.60,.75,.20]},'s'],[.45,{dy:3,pit:-6,L:{u:[.96,.05,.10],f:[.95,.10,-.10],c:1},R:{u:[.96,.05,.10],f:[.95,.10,-.10],c:1},d:[.90,.30,-.20]},'i'],[.72,{},'l'],[1,DG,'s']]),sw,go(.45,.7,.1)),
 vanish:one(keys([[0,DG],[.40,{dy:26,pit:22,L:{u:[.0,-.50,.80],f:[-.80,.40,.40],c:1},R:{u:[.0,-.50,.80],f:[-.80,.40,.40],c:1},d:[-.60,.70,.30]},'o'],[1,DG,'s']]),sw,()=>[.06,.08]),
 throw_:one(keys([[0,DG],[.24,{tw:46,pit:-6,L:{u:[.90,.30,-.30],f:[.40,.80,-.50],c:1},d:[.30,.70,-.60]},'o'],[.38,{tw:-34,pit:14,hz:.10,L:{u:[.0,-.10,1],f:[-.14,.0,1],c:.4},d:[-.05,.10,1]},'i'],[.60,{},'l'],[1,DG,'s']]),sw,go(.38,.7,.26))});
/* ==================== 鈴歌師 ==================== */
const BA={u:[.40,-.86,.30],f:[.10,.0,1],c:1},BE={u:[.42,-.84,.28],f:[-.10,.10,.99],c:.1},L0=o_({L:BA,R:BE,d:[.04,.92,.38],sn:[.30,-.90,.30],dy:.6}),note=(up,f)=>one(keys([[0,L0],[.24,{tw:14,pit:-4,L:{u:[.50,-.30+up*.3,.40],f:[.10,.80,.50],c:1},d:[.05,.70,-.70]},'o'],[.42,Object.assign({tw:-14,hz:.05,dy:3-up*3,pit:4-up*8,look:up*-8},f),'i'],[.66,{d:[.0,.30,.95]},'o'],[1,L0,'s']]),sw,t=>[.03,.05+.12*ss(.2,.42,t)*(1-ss(.7,1,t))],'cast');
const BU={idle(t,hd){const b=S1(t);return act(stance(st('lidle',t,4,.4,-1),[.050,-.060,14],[.115,.070,20],.9),hd,o_(L0,{dy:.6+.6*b,rl:1.4*S1(t+.2),L:{u:BA.u,f:[.10,.02*b,1],c:1}}))},
 guard(t,hd){const b=S1(t),c=S1(t*2);return act(feet(st('lidle',t,4,.4,-1),.0,.05),hd,o_({up:.97},L0,{dy:3+1.6*Math.abs(b),rl:4*b,tw:8*b,d:[.10*c,.92,.38]}))},
 walk(t,hd){const s=S1(t),K=PR.gait(t,0);return act(K,hd,o_({up:0},L0,{L:{u:BA.u,f:[.10,.06*s,1],c:1},R:{u:[.34,-.92,-.20*s],f:[.10,-.70,.60],c:.2},rl:2*s}))},
 jog(t,hd){const s=S1(t),K=PR.gait(t,PR.JG*.9);return act(K,hd,o_({up:0},L0,{L:{u:[.46,-.80,.20+.10*s],f:[.10,.16,.98],c:1},R:{u:[.50,-.80,-.20-.20*s],f:[.30,-.40,.70],c:.2}}))},
 n0:note(1,{L:{u:[.34,.60,.70],f:[.06,.80,.60],c:1},d:[.0,.80,.60]}),n1:note(0,{L:{u:[.20,-.20,.98],f:[-.10,.04,1],c:1},d:[-.02,.40,.92]}),n2:note(-1,{L:{u:[.30,-.76,.58],f:[-.10,-.50,.86],c:1},d:[.0,-.20,.98]}),
 /* 唱歌：兩手往上打開，輕輕左右晃 */sing(t,hd){const k=ss(0,.18,t)*(1-ss(.84,1,t)),s=Math.sin(t*Math.PI*6),P=act(feet(sw(),.03,.04),hd,o_(L0,{pit:-6*k,look:-12*k,rl:5*s*k,L:{u:V.mix(BA.u,[.70,.40,.50],k),f:V.mix(BA.f,[.20,.95,.20],k),c:1},R:{u:V.mix(BE.u,[.78,.30,.45],k),f:V.mix(BE.f,[.40,.90,.20],k),c:0},d:[.16*s,1,.10]}));P.ex='cast';return P},
 /* 震鈴：舉高，往下一頓 */boom:one(keys([[0,L0],[.30,{dy:-2,pit:-10,look:-8,L:{u:[.50,.80,.20],f:[.0,1,.05],c:1},R:{u:[.50,.70,.20],f:[-.30,.90,.10],c:.6},d:[.0,1,-.10]},'o'],[.44,{dy:20,pit:18,L:{u:[.20,-.50,.80],f:[-.10,-.50,.86],c:1},R:{u:[.80,-.40,.0],f:[.90,-.10,.0],c:0},d:[.0,-.10,1]},'i'],[.70,{},'l'],[1,L0,'s']]),sw,t=>[.10*ss(.3,.44,t)*(1-ss(.7,1,t)),.06],'cast')};
const bell=mk('mage',{idle:4.6,guard:1.6,sing:1.4,boom:.9},{n0:[.42],n1:[.42],n2:[.42],boom:[.44]},BU);
/* 拳套：拳頭護在臉前，直拳、勾拳、雙拳 */const FG=o_({dy:7,pit:5,tw:14,look:-3,L:{u:[.40,-.76,.40],f:[-.20,.66,.72],c:1},R:{u:[.30,-.60,.72],f:[-.24,.62,.74],c:1},d:[-.16,.66,.74]}),FI=o_({dy:1.5,L:{u:[.40,-.90,.05],f:[.10,-.60,.78],c:1},R:{u:[.40,-.90,.05],f:[.10,-.60,.78],c:1},d:[.08,-.60,.80]});
const pun=(a,b,h=.26)=>one(keys([[0,FG],[.20,a,'o'],[.36,b,'i'],[.50,{},'l'],[1,FG,'s']]),sw,go(.36,.62,h));
const fist=mk('sword',{idle:4.0,guard:1.1,roll5:.7,ring:.9},{ring:[.45]},{
 idle(t,hd){const b=S1(t);return act(stance(st('idle',t,6,.4),[.085,-.080,20],[.155,.085,24],1),hd,o_(FI,{dy:1.5+.8*b}))},
 guard(t,hd){const b=Math.abs(S1(t));return act(rise(feet(st('guard',t,6,.6),.05,.09)),hd,o_({up:.97},FG,{dy:5+3*b}))},
 walk(t,hd){return hold(J.sword.walk(t,hd),{L:FI.L,d:FI.d},.8)},jog(t,hd){const s=S1(t);return hold(J.sword.jog(t,hd),{L:{u:[.44,-.80,-.10+.30*s],f:[.04,.24,.96],c:1},R:{u:[.44,-.80,-.10-.30*s],f:[.04,.24,.96],c:1},d:[.04,.24,.96]})},
 sw0:pun({tw:34,L:{u:[.60,-.60,-.50],f:[.0,.30,.95],c:1},d:[.0,.30,.95]},{tw:-36,pit:12,hz:.12,L:{u:[.02,.0,1],f:[-.04,.02,1],c:1},d:[-.04,.02,1]}),
 sw1:pun({tw:-34,R:{u:[.60,-.60,-.50],f:[.0,.30,.95],c:1}},{tw:38,pit:12,hz:.12,R:{u:[.02,.0,1],f:[-.04,.02,1],c:1}}),
 sw2:pun({dy:18,pit:16,tw:30,L:{u:[.40,-.80,-.20],f:[.0,-.30,.90],c:1},d:[.0,-.30,.90]},{dy:-3,pit:-10,tw:-26,look:-10,air:.10,L:{u:[.10,.50,.86],f:[-.10,.96,.20],c:1},d:[-.10,.96,.20]},.22),
 roll5(t,hd){const a=S1(t*3),P=act(feet(sw(),.06,.24),hd,o_(FG,{dy:9,pit:12,hz:.12,tw:30*a,L:{u:[.10,-.10,.50+.50*a],f:[-.04,.10,1],c:1},R:{u:[.10,-.10,.50-.50*a],f:[-.04,.10,1],c:1},d:[-.02,.08,1]}));P.ex='angry';return P},
 /* 晨鐘一擊：整個人扭到底，一拳打出去 */ring:one(keys([[0,FG],[.32,{dy:18,pit:6,tw:62,hz:-.08,L:{u:[.70,-.40,-.70],f:[.10,.20,.90],c:1},R:{u:[.10,-.20,.96],f:[-.40,.30,.80],c:1},d:[.10,.20,.90]},'s'],[.45,{dy:15,pit:20,tw:-50,hz:.20,L:{u:[-.06,-.02,1],f:[-.06,.0,1],c:1},R:{u:[.80,-.40,-.50],f:[.50,-.10,-.60],c:1},d:[-.06,.0,1]},'i'],[.74,{},'l'],[1,FG,'s']]),sw,go(.45,.8,.40))});
/* ==================== 機關匠 ==================== */
const gear=mk('sword',{put:.7,cast_:.6},{put:[.45],cast_:[.4]},{
 idle(t,hd){const b=S1(t);return hold(J.sword.idle(t,hd),{L:{u:[.44,-.80,.20],f:[-.06,.70+.02*b,.70],c:1},d:[.62,.60,-.50]})},
 walk(t,hd){return hold(J.sword.walk(t,hd),{L:{u:[.44,-.80,.20],f:[-.06,.70,.70],c:1},d:[.62,.60,-.50]})},jog(t,hd){return hold(J.sword.jog(t,hd),{L:{u:[.46,-.80,.10],f:[-.02,.60,.80],c:1},d:[.60,.60,-.52]})},
 put:trapb.put,throw_:dusk.throw_});
/* 燈砲扛在肩上 */const TL={u:[.62,-.42,.46],f:[-.24,.94,.12],c:1},TC=o_({L:TL,R:{u:[.24,-.40,.88],f:[-.40,.86,.30],c:.6},d:[-.02,.06,1],dy:3,tw:-4});
const turret=mk('sword',{idle:4.8,guard:2.0,shoot:.62,put:.7},{shoot:[.36],put:[.45]},{
 idle(t,hd){const b=S1(t);return act(stance(st('idle',t,6,.4),[.090,-.080,20],[.155,.085,24],1),hd,o_(TC,{dy:2+.8*b,d:[-.02,.16,.98]}))},guard(t,hd){const b=S1(t);return act(rise(feet(st('guard',t,6,.6),.07,.06)),hd,o_({up:.97},TC,{dy:6+.8*b}))},
 walk(t,hd){return hold(J.sword.walk(t,hd),{L:TL,d:[-.02,.16,.98]})},jog(t,hd){return hold(J.sword.jog(t,hd),{L:TL,d:[-.02,.20,.98]})},
 shoot:one(keys([[0,TC],[.34,{dy:8,pit:3},'s'],[.42,{hz:-.10,pit:-13,dy:9,d:[-.02,.34,.94]},'o'],[1,TC,'s']]),sw,()=>[.10,.06]),put:one(keys([[0,TC],[.45,{dy:30,pit:28,R:{u:[.20,-.70,.70],f:[.0,-.80,.60],c:.4}},'s'],[.60,{},'l'],[1,TC,'s']]),sw,t=>[.08,.14*ss(.2,.45,t)*(1-ss(.7,1,t))],'normal')});
turret.throw_=turret.put;
const forge=mk('blade',{slam:1.7},{},{/* 開爐：連砸五下 */slam(t,hd){const u=(t*5)%1,q=u<.5?.20+.36*u:.38+.5*(u-.5),P=J.sword.sw2(Math.min(.95,q*1.18),hd);P.ex='angry';return P}});
Object.assign(J,{bow,farb:bow,trapb,dusk,moon:dusk,leaf:dusk,bell,song:bell,fist,gear,turret,forge});
})();
