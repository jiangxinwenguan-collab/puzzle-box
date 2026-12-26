/* ===== 晨霧旅團：潮燈巨像 MTI =====
   曦嶼南岸的大型王（畫質示範區）。二十幾公尺高的石像站在海裡，頭是一座石燈籠，右手前臂是倒塌的燈塔。
   MTI.bind(G)→T：T.step(dt)、T.mon(m,dt)、T.draw(v,影子?)、T.fx(v)、T.env(E)、T.cam()。
   玩家打的是「拍下來的手」：手放在地上時才打得到。 */
const MTI=(()=>{const {V,M,TAU,lerp,sm,wrap,rgb,mixc,mulc,mb,sdf,vn}=MG,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random;
/* 祭壇（叫醒牠的石燈）、巨像站的地方、戰場範圍 */const LAMP=[-32,130],BASE=[-25,-8.5,155],AR=[-42,-8,124,143.5];
/* ---------- 石頭外形：不規則的大石塊拼起來，縫裡看得到光 ---------- */
const h3=(x,y,z,s)=>{const q=Math.sin(x*127.1+y*311.7+z*74.7+s*53.3)*43758.5453;return q-Math.floor(q)};
/* 回傳 [離石縫多遠, 這塊石頭的編號] */const cell=(x,y,z,s)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=9,b=9,id=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const p=X+i,q=Y+j,r=Z+k,dx=p+.15+.7*h3(p,q,r,s)-x,dy=q+.15+.7*h3(p,q,r,s+1)-y,dz=r+.15+.7*h3(p,q,r,s+2)-z,d=dx*dx+dy*dy+dz*dz;if(d<a){b=a;a=d;id=h3(p,q,r,s+5)}else if(d<b)b=d}return[Math.sqrt(b)-Math.sqrt(a),id]};
const ST=['#4c565e','#3f4b56','#575d5c','#384552'];
/* P 零件；o:{n 格數,c 石塊大小,g 縫多深,s 亂數,moss 青苔多少} → 外殼(材質 6 會透光) 和 內芯(材質 7) */
const stone=(P,o={})=>{const c=o.c||1.7,g=o.g===undefined?.55:o.g,s=o.s||1,y=o.sy||1.25,mat=(D,m)=>{for(let i=9;i<D.length;i+=10)D[i]=m;return D};
 const out=sdf(P,{n:o.n||46,bump:(x,yy,z)=>{const w=.22*Math.sin(yy*1.1+x*.7+s),[e,id]=cell((x+w)/c,yy/c/y,(z+w)/c,s);return(id-.5)*-.34*g/.55+g*(1-sm(.03,.20,e))},
  tint:(p,n,q)=>{const [e,id]=cell(p[0]/c,p[1]/c/y,p[2]/c,s);let k=mulc(rgb(ST[(id*4)|0]),.82+.36*vn(p[0]*.5+40,p[1]*.5+p[2]*.4+40,4096,3));const m=sm(.35,.85,n[1]+.5*(vn(p[0]*.7+60,p[2]*.7+60,4096,5)-.5))*(o.moss===undefined?1:o.moss);k=mixc(k,mixc(rgb('#4f7a3a'),rgb('#86a04a'),vn(p[0]*1.3+9,p[2]*1.3+9,4096,7)),m*.85);/* 泡在海裡的地方有潮痕 */return k}});
 const inn=sdf(P.map(q=>{const r=Object.assign({},q),w=g*.62;if(q.b){r.b=q.b.slice();for(let i=3;i<6;i++)r.b[i]-=w}if(q.e){r.e=q.e.slice();for(let i=3;i<6;i++)r.e[i]-=w}if(q.c){r.c=q.c.slice();r.c[6]-=w;r.c[7]-=w}r.co='#2a5a58';return r}),{n:Math.round((o.n||46)*.5)});
 const D=B=>new Float32Array(B.D||B);return{s:mat(D(out),6),i:mat(D(inn),7)}};
/* 每個零件都以關節為原點 */
const PART={
 chest:()=>stone([{b:[0,2.6,0,3.3,2.5,1.9,.9],k:.8},{b:[0,.4,-.2,2.3,1.9,1.5,.7],k:.9},{e:[2.3,3.2,1.0,1.9,1.5,1.3],mx:1,k:.6},{b:[4.4,4.1,-.2,1.9,1.35,1.7,.8],mx:1,k:.8,r:[0,0,-.18]},{b:[0,4.6,-1.2,2.8,1.2,1.2,.6],k:.9}],{n:62,c:1.75,s:3,moss:1}),
 belly:()=>stone([{b:[0,1.6,0,1.9,1.9,1.35,.7],k:.6},{b:[0,-1.0,0,2.9,1.5,1.9,.8],k:.8},{b:[1.7,-3.8,0,1.35,2.6,1.4,.7],mx:1,k:.7},{b:[1.9,-8,.1,1.5,3.2,1.6,.7],mx:1,k:.6}],{n:58,c:1.9,s:7,moss:.5}),
 up:()=>stone([{b:[0,-.4,0,1.55,1.5,1.5,.8],k:.6},{c:[0,-.6,0,0,-6.2,0,1.25,1.0],k:.6},{b:[.25,-3.6,.1,1.15,1.7,1.15,.5],k:.5},{e:[0,-6.9,0,1.25,1.2,1.25],k:.5}],{n:46,c:1.45,s:11,moss:.8}),
 /* 左前臂：岩石；手掌張開，掌心朝下拍 */
 foreL:()=>stone([{c:[0,0,0,0,-4.6,0,1.05,1.5],k:.5},{b:[-.1,-3.5,.2,1.6,1.9,1.45,.6],k:.6},{b:[0,-6.5,.2,1.9,1.35,.95,.5],k:.5},...[-1.45,-.5,.45,1.4].flatMap((x,i)=>[{b:[x,-8.35-(i%3?.25:0),.35,.42,1.05,.5,.22],k:.12},{b:[x*1.06,-9.9-(i%3?.35:0),.75,.36,.75,.42,.2],k:.12}]),{c:[1.9,-6.0,.5,2.9,-7.9,1.1,.52,.36],k:.25}],{n:60,c:1.35,s:17,g:.42,moss:.9}),
 /* 右前臂：石頭手肘接一截倒塌的燈塔 */
 foreR:()=>stone([{c:[0,0,0,0,-2.2,0,1.1,1.6],k:.5},{b:[0,-1.6,0,1.55,1.3,1.5,.6],k:.6}],{n:34,c:1.4,s:23,g:.42,moss:1}),
 neck:()=>stone([{c:[0,0,0,0,1.6,.3,1.3,1.0],k:.4},{b:[0,.2,0,1.7,.7,1.4,.5],k:.5}],{n:26,c:1.2,s:29,g:.35,moss:1})};
const seg=(B,q,f)=>{B.at(q);f();B.at(null)};
/* 頭：六角石燈籠。火室四面透光，正面兩道斜縫像眼睛 */
function head(){const B=mb(),n=6,st=(i,j,k=1)=>mulc(ST[(i*3+j)%4],k*(.9+.2*h3(i,j,1,4)));B.mat(5).lathe(0,0,0,[[1.2,-.2],[1.9,.25],[2.35,.55],[2.35,.95],[1.75,1.05]],(i,j)=>st(i,j),n,1);
 /* 火室：六根角柱、上下框，裡面是光 */B.mat(1).lathe(0,1,0,[[1.38,0],[1.38,2.1]],()=>'#ffd98a',n,1);B.mat(5);for(let i=0;i<n;i++){const a=(i+.0)/n*TAU,c=Math.cos(a)*1.72,s=Math.sin(a)*1.72;B.rod([c,.95,s],[c*.98,3.2,s*.98],.34,.30,st(i,2),6)}
 for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,w=1.72,f=Math.abs(wrap(a-Math.PI/2))<.1;seg(B,M.ch(M.R([0,1,0],-a+Math.PI/2),M.T(0,0,1.50)),()=>{if(f){/* 臉：額頭和臉頰兩塊石板，中間留兩道往內斜的縫 */B.box(0,1.42,.05,w,.95,.34,st(1,1));[-1,1].forEach(k=>{seg(B,M.ch(M.R([0,1,0],-a+Math.PI/2),M.T(k*.44,2.72,1.56),M.R([0,0,1],k*.30)),()=>B.box(0,0,0,.95,.62,.36,st(2,k+2)));seg(B,M.ch(M.R([0,1,0],-a+Math.PI/2),M.T(0,2.1,1.58)),()=>B.box(0,0,0,.20,.9,.34,st(3,1)))})}else{B.box(0,1.25,0,w,.55,.26,st(i,1)).box(0,2.95,0,w,.5,.26,st(i,3)).box(0,2.05,0,.16,1.4,.18,st(i,0)).box(0,2.05,0,w,.14,.18,st(i,0))}})}
 /* 屋頂：六角、角往上翹、長青苔 */const T=[[1.1,3.15],[2.7,3.2],[3.15,3.55],[2.2,4.15],[1.25,4.8],[.62,5.3],[.5,5.4]],P=(i,j)=>{const a=i/n*TAU,[r,y]=T[j],u=j===2?.42:j===1?.34:j===3?.10:0;return[Math.cos(a)*r*(j===2?1.12:1),y+u,Math.sin(a)*r*(j===2?1.12:1)]},Q=(i,j)=>{const a=P(i,j),b=P(i+1,j),[,y]=T[j];return[(a[0]+b[0])/2,y,(a[2]+b[2])/2]};for(let j=0;j<T.length-1;j++)for(let i=0;i<n;i++){const c=j>1?mixc(rgb(ST[(i+j)%4]),rgb('#6f8f3e'),.35+.5*h3(i,j,3,1)):st(i,j,.8);B.quad(P(i+1,j),P(i,j),P(i,j+1),Q(i,j+1),c).quad(Q(i,j),P(i,j),Q(i,j+1),Q(i,j+1),c);B.quad(P(i+1,j),Q(i,j+1),P(i+1,j+1),P(i+1,j+1),c).tri(P(i+1,j),Q(i,j),P(i,j),c)}
 B.lathe(0,5.3,0,[[.45,0],[.78,.2],[.55,.5],[.72,.85],[.5,1.35],[1e-3,1.95]],(i,j)=>st(i,j),10);/* 四角掛的小風鈴 */for(const i of[1,2,4,5]){const p=P(i,2);B.mat(0).rod([p[0]*.97,p[1]-.1,p[2]*.97],[p[0]*.97,p[1]-.95,p[2]*.97],.03,.03,'#3a4248',5);B.mat(2).lathe(p[0]*.97,p[1]-1.5,p[2]*.97,[[.24,0],[.2,.3],[.12,.5],[1e-3,.58]],'#c8a050',9)}return{s:new Float32Array(B.D)}}
/* 倒塌的燈塔：當成右手的前臂和拳頭 */
function light(){const B=mb(),c1='#a8a69a',c2='#8c5a4c';B.mat(5);const N=20,H_=[[1.35,-1.6],[1.5,-2.0],[1.42,-2.3],[1.5,-4.2],[1.58,-5.6],[1.95,-5.75],[2.0,-6.1],[1.62,-6.2]];B.lathe(0,0,0,H_.slice().reverse(),(i,j)=>mulc(rgb(i===4||i===3?c2:c1),.78+.34*h3(i,j,2,6)),N,1);
 /* 破掉的燈室：剩五根柱子和歪掉的銅頂 */B.mat(2);for(let i=0;i<8;i++){if(i===2||i===3)continue;const a=i/8*TAU;B.rod([Math.cos(a)*1.45,-6.1,Math.sin(a)*1.45],[Math.cos(a)*1.4,-7.7,Math.sin(a)*1.4],.13,.13,'#8a6a3a',6)}B.mat(1).ball(0,-6.95,0,.72,.78,.72,'#c8fff0',14);B.mat(5).lathe(0,0,0,[[1e-3,-9.6],[.7,-9.2],[1.35,-8.5],[1.95,-7.85],[1.8,-7.6],[.6,-7.6]],(i,j)=>mulc(rgb('#5a8078'),.8+.4*h3(i,j,5,2)),14,1);B.mat(2).torus(0,-6.12,0,1.98,.09,'#b08a48',26,6);
 /* 窗 */B.mat(1);[[.4,-3],[2.3,-4.4],[4.0,-3.3],[5.4,-4.9]].forEach(([a,y])=>seg(B,M.ch(M.R([0,1,0],a),M.T(0,y,1.47)),()=>B.box(0,0,0,.34,.62,.12,'#a8ffe8')));/* 外牆長的藤壺和海草 */B.mat(0);for(let i=0;i<26;i++){const a=h3(i,1,1,1)*TAU,y=-2.4-3.2*h3(i,2,1,1);B.ball(Math.cos(a)*1.52,y,Math.sin(a)*1.52,.16+.14*h3(i,3,1,1),.14,.16+.1*h3(i,4,1,1),i%3?'#c8c4b0':'#7a8a5a',6)}return{s:new Float32Array(B.D)}}
/* 肩上的東西：左肩一棵被海風吹斜的松樹和草，右肩石板；腰上一圈粗繩掛著紙燈 */
function deco(){const B=mb(),r=rng(41);MW.tube(B.mat(0),[[4.4,5.2,-.4],[4.6,6.2,-.5],[5.2,7.2,-.7],[5.5,8.3,-.4],[6.3,9.2,-.6]],[.42,.32,.26,.2,.08],'#5a4636',8);MW.tube(B,[[5.2,7.2,-.7],[4.2,7.9,-.3],[3.5,8.2,0]],[.2,.14,.06],'#5a4636',6);MW.crown(B,[[6.4,9.5,-.6,1.25],[5.2,9.0,-.2,1.05],[3.4,8.5,0,.85],[7.2,8.6,-.9,.8]],['#1f5a44','#6aa864'],r,{n:26,s:.40});
 B.mat(5);[[-4.6,5.35,0,2.6,.7,2.6,-.20],[-5.3,6.0,-.5,1.5,1.3,1.5,.25],[-3.7,6.0,.4,1.2,1.0,1.3,-.35]].forEach(([x,y,z,w,h,d,a],i)=>seg(B,M.ch(M.T(x,y,z),M.R([0,0,1],a),M.R([0,1,0],i*.7)),()=>B.box(0,0,0,w,h,d,ST[i],.82,.82)));
 /* 粗繩：兩股絞在一起 */for(let k=0;k<2;k++){const P=[],N=44;for(let i=0;i<=N;i++){const a=i/N*TAU,t=a*11+k*Math.PI;P.push([Math.cos(a)*(2.75+.2*Math.cos(t)),-1.1+.2*Math.sin(t)-.35*Math.max(0,Math.sin(a)),Math.sin(a)*(2.15+.2*Math.cos(t))])}MW.tube(B.mat(0),P,P.map(()=>.24),k?'#c8b078':'#b09a62',6)}
 [-1.9,-.65,.65,1.9].forEach((x,i)=>{const z=2.15*Math.sqrt(Math.max(.1,1-(x/2.75)**2))+.2,y=-1.6;B.mat(0).rod([x,y,z],[x,y-.7,z],.04,.04,'#8a7448',5);B.mat(1).ball(x,y-1.15,z,.34,.46,.34,i%2?'#ffd08a':'#ffe2ac',10);B.mat(0).lathe(x,y-1.66,z,[[.2,0],[.2,.1]],'#3a3a40',9).lathe(x,y-.76,z,[[.2,0],[.2,.1]],'#3a3a40',9)});
 return{s:new Float32Array(B.D),l:new Float32Array(B.L)}}
/* 地上的祭燈和落石 */
function lampM(){const B=mb();B.mat(5).lathe(0,-.3,0,[[1.0,0],[1.0,.45],[.7,.55],[.34,.7],[.3,1.6],[.62,1.8],[.62,1.95]],(i,j)=>mulc(ST[j%4],.95),6,1);for(let i=0;i<6;i++){const a=i/6*TAU;B.rod([Math.cos(a)*.44,1.6,Math.sin(a)*.44],[Math.cos(a)*.44,2.15,Math.sin(a)*.44],.07,.07,ST[1],5)}B.lathe(0,2.1,0,[[.4,0],[.86,.06],[.8,.2],[.3,.5],[.1,.6],[.16,.75],[1e-3,.95]],(i,j)=>mixc(ST[j%4],'#6f8f3e',.4),6,1);B.mat(1).ball(0,1.88,0,.26,.24,.26,'#ffe0a0',9);return{s:new Float32Array(B.D)}}
const rockM=()=>{const o=stone([{b:[0,0,0,.8,.62,.72,.25],k:.2},{b:[.35,.2,.1,.5,.5,.5,.2],k:.2}],{n:22,c:.7,g:0,s:31,moss:.3});return{s:o.s.map((q,i)=>i%10===9?5:q)}};
let CPU=null;const PN=['chest','belly','up','foreL','foreR','neck'];
/* 一次做一塊，載入時不會卡住 */const jobs=()=>CPU&&CPU.ok?[]:(CPU=CPU||{},PN.map(k=>['海面下有東西在動',()=>{CPU[k]=CPU[k]||PART[k]()}]).concat([['海面下有東西在動',()=>{CPU.head=head();CPU.light=light();CPU.deco=deco();CPU.lamp=lampM();CPU.rock=rockM();CPU.ok=1}]]));
/* ---------- 手臂：給肩膀和手要到的地方，自己算手肘 ---------- */
const UL=6.9,FL=8.2;
/* 從 a 指向 b 的座標系，零件沿 -y 長；z 朝 pole */const aimD=(a,b,pole)=>{const d=V.nrm(V.sub(a,b));let x=V.cross(d,pole);x=V.nrm(hyp(...x)<.01?[1,0,0]:x);const z=V.cross(x,d);const m=M.id();m[0]=x[0];m[1]=x[1];m[2]=x[2];m[4]=d[0];m[5]=d[1];m[6]=d[2];m[8]=z[0];m[9]=z[1];m[10]=z[2];m[12]=a[0];m[13]=a[1];m[14]=a[2];return m};
const arm=(S,T,pole,fz)=>{let d=V.sub(T,S),L=hyp(...d);const mx=UL+FL-.15;if(L>mx){T=V.add(S,V.mul(d,mx/L));d=V.sub(T,S);L=mx}const n=V.mul(d,1/L),a=cl((UL*UL-FL*FL+L*L)/(2*L),-UL,UL),h=Math.sqrt(Math.max(0,UL*UL-a*a));let p=V.sub(pole,V.mul(n,V.dot(pole,n)));p=V.nrm(p);const E=V.add(V.add(S,V.mul(n,a)),V.mul(p,h));return{u:aimD(S,E,fz),f:aimD(E,T,fz),E,T}};
const mulP=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
/* ---------- 一場戰鬥 ---------- */
function bind(G){const P=G.P,H=MW.H,S=G.S,T={on:0,up:0,k:0,gl:.25,hd:[{},{}],yaw:0,nod:.5,lean:0,t:0,rk:[],cd:0,fl:0,ph:0};
 /* 手的位置：平常垂在身體兩邊（世界座標，牠面向 -z，所以左手在 +x） */const rest=i=>{const s=i?-1:1;return[BASE[0]+s*7.4,lerp(1.2,5.2,T.up)+Math.sin(T.t*.8+i*2)*.35,BASE[2]-4.5]};
 for(let i=0;i<2;i++)T.hd[i]={p:rest(i),to:null,s:'rest',t:0};
 const lv=()=>Math.max(12,S.lv),inA=(x,z)=>[cl(x,AR[0],AR[1]),cl(z,AR[2]+8,AR[3]-1.5)];
 T.wake=()=>{if(T.on||T.cd>0)return;T.on=1;T.t0=0;T.ph=0;const L=lv();const m=T.m=G.mon('slime',LAMP[0],LAMP[1]+9,L,{k:'boss',m:'titan',ti:1,hidden:1,B:{k:'titan',say:'海面在震動'},bi:0,wi:0,r:2.5,s:1,mhp:MD.mhp(L)*14,st:'chase',ag:1,ph2:0,d:{n:'潮燈巨像',sp:0,mv:null,r:2.5}});m.atk=MD.matk(L)*.9;G.boss=m;T.nx=4.2;T.at=null;for(const L of[G.packs,G.wild])L.forEach(q=>{if(hyp(q.x-BASE[0],q.z-BASE[2])<75)q.cd=Math.max(q.cd,6)});G.mons=G.mons.filter(q=>q===m||hyp(q.x-LAMP[0],q.z-LAMP[1])>70);G.sh=.6;G.snd_(55,1.6,'sawtooth',.07);G.snd_(41,2.2,'sawtooth',.06,.3);G.big_('潮燈巨像','躲開大手，手拍在地上時快打','#a8fff0')};
 const end=q=>{T.on=0;T.cd=q;if(T.m){G.tele=G.tele.filter(t=>t.m!==T.m);T.m.dead=1;T.m.dt=2}if(G.boss===T.m)G.boss=null;T.m=null;T.at=null;T.rk=[];T.hd.forEach(h=>{h.s='rest';h.to=null})};T.end=end;
 T.kill=m=>{const L=m.lv;G.xp(MD.mxp(L)*18);G.gold_(MD.mgold(L)*36,P.x,P.z+1);G.mat_('ore',12,P.x,P.z+1);G.mat_('amber',4,P.x,P.z+1);for(let k=0;k<3;k++)G.drop_(MD.roll(L+1,0,k?1.2:2.5),P.x+(k-1)*1.5,P.z+1.5);G.sh=1;G.ts=.25;G.slo=1.1;G.big_('巨像安靜下來了','燈又亮了，牠坐回海裡睡著','#ffe2a0');[262,392,523,659,784,1047].forEach((q,k)=>G.snd_(q,.3,'triangle',.08,k*.12));T.calm=1;end(180);MD.save()};
 const D=(m,k)=>m.atk*k;
 /* 出招 */const slam=(i,x,z,T_)=>{const h=T.hd[i];[x,z]=inA(x,z);h.s='up';h.t=0;h.T=T_;h.to=[x,H(x,z),z];G.tel({m:T.m,k:1,x,z,a:3.7,T:T_,dmg:D(T.m,1),ti:1})};
 const next=()=>{const m=T.m,ph=T.ph,x=P.x+P.vx*.4,z=P.z+P.vz*.4,i=x>BASE[0]?0:1,r=R();T.n=(T.n||0)+1;
  if(T.n%4===0){/* 橫掃：整條地都會掃過去，往前或往後離開那一條 */const h=T.hd[i],zz=cl(P.z,AR[2]+10,AR[3]-2.5);h.s='sweep';h.t=0;h.T=1.7;h.z=zz;h.d=i?1:-1;G.tel({m,k:3,x:i?AR[0]:AR[1],z:zz,f:i?Math.PI/2:-Math.PI/2,a:AR[1]-AR[0],b:2.5,T:1.95,dmg:D(m,1.05),ti:1});T.nx=5.2}
  else if(T.n%4===2){/* 落石 */const n=6+ph*2;for(let k=0;k<n;k++){const a=R()*TAU,q=k?2+R()*8:0,[u,w]=[cl(P.x+Math.cos(a)*q,AR[0]-2,AR[1]+2),cl(P.z+Math.sin(a)*q,AR[2]-3,AR[3])],T_=1.3+k*.16;G.tel({m,k:1,x:u,z:w,a:1.8,T:T_,dmg:D(m,.8),ti:1});T.rk.push({x:u,z:w,t:0,T:T_,s:.65+R()*.4,r:R()*6})}T.nod=-.35;T.nx=3.4-ph*.3}
  else if(ph&&r<.45){/* 燈光：頭上的火室射出一道光 */const f=Math.atan2(P.x-BASE[0],P.z-(AR[3]+1));T.beam={t:0,T:1.35,f,x:BASE[0],z:AR[3]+1};G.tel({m,k:3,x:BASE[0],z:AR[3]+1,f,a:26,b:1.6,T:1.35,dmg:D(m,1),ti:1});T.nx=3.0}
  else{slam(i,x,z,1.45-ph*.12);if(ph>1&&R()<.6)slam(1-i,x+(i?6:-6),z,1.95);T.nx=5.0-ph*.5}};
 /* 巨像自己的一格：m 是「打得到的那隻手」 */T.mon=(m,dt)=>{m.hurt-=dt;m.al=1;m.stun=0;m.kx=m.kz=0;const u=m.hp/m.mhp,ph=u<.35?2:u<.68?1:0;if(ph>T.ph){T.ph=ph;G.big_(ph===2?'裂縫全亮了':'燈火變旺了',ph===2?'兩隻手會一起拍':'小心頭上射出來的光','#ffd8a0');G.sh=.6;G.snd_(65,.9,'sawtooth',.06)}
  let b=null;T.hd.forEach(h=>{if(h.s==='down'&&(!b||h.t<b.t))b=h});if(b){m.hidden=0;m.x=b.to[0];m.z=b.to[2]-.4;m.y=H(m.x,m.z)+.6}else m.hidden=1;
  if(P.die>1||P.z<AR[2]-14||Math.abs(P.x-BASE[0])>42){G.say_('巨像坐回海裡了','#c8d2e0');end(12);return}
  for(const L of[G.packs,G.wild])L.forEach(q=>{if(hyp(q.x-BASE[0],q.z-BASE[2])<75)q.cd=Math.max(q.cd,6)});T.t0+=dt;if(T.t0<3.2)return;T.nx-=dt;if(T.nx<=0&&!T.hd.some(h=>h.s==='up'||h.s==='sweep'))next()};
 T.step=dt=>{T.t+=dt;T.cd=Math.max(0,T.cd-dt);const near=hyp(P.x-BASE[0],P.z-BASE[2])<150;T.near=near&&!MW.on;if(!T.near)return;const v=G.v3;
  /* 碰一下祭燈就會醒 */const dl=hyp(P.x-LAMP[0],P.z-LAMP[1]);if(!T.on&&T.cd<=0&&dl<2.6&&!G.boss&&!P.die){T.ch=(T.ch||0)+dt;if(T.ch>1){T.ch=0;T.wake()}}else T.ch=0;if(!T.on&&T.cd<=0&&dl<20&&!T.tip){T.tip=1;T.turn=1.6;G.say_('石燈在發光，走過去站一下看看','#a8fff0')}
  /* 第一次靠近時，鏡頭慢慢轉過去看海 */if(T.turn>0){T.turn-=dt;G.cam.yaw+=wrap(T.face()-G.cam.yaw)*(1-Math.exp(-dt*3))}
  const K=(k,to,s)=>T[k]+=(to-T[k])*(1-Math.exp(-dt*s));K('up',T.on?1:0,T.on?1.1:.5);K('k',T.on?1:cl(1-dl/26)*.55,1.6);K('gl',T.on?.75+.35*T.ph+(T.at?.2:0):T.calm?.5:.22,1.5);K('nod',T.on?.10:.55,1.4);K('fl',0,2.2);
  const tx=T.on?cl((P.x-BASE[0])*.035,-.5,.5):0;K('yaw',-tx,2);let le=0;
  T.hd.forEach((h,i)=>{h.t+=dt;const go=(q,s)=>{for(let k=0;k<3;k++)h.p[k]+=(q[k]-h.p[k])*(1-Math.exp(-dt*s))};
   if(h.s==='rest')go(rest(i),2.2);
   else if(h.s==='up'){const u=h.t/h.T,q=h.to;le=Math.max(le,sm(0,.8,u));if(u<.86)go([q[0]+(BASE[0]-q[0])*.25,q[1]+12.5,q[2]+3.5],3.4);else{const w=(u-.86)/.14;h.p=[lerp(h.p[0],q[0],w),lerp(h.p[1],q[1]+.9,w*w),lerp(h.p[2],q[2],w)]}
    if(u>=1){h.s='down';h.t=0;h.p=[q[0],q[1]+.9,q[2]];boom(q[0],q[2],1)}}
   else if(h.s==='down'){le=Math.max(le,1);h.p=[h.to[0],h.to[1]+.9,h.to[2]];if(h.t>3.4-T.ph*.35||!T.on){h.s='rest';h.t=0}}
   else if(h.s==='sweep'){const u=h.t/h.T,x0=h.d>0?AR[0]-3:AR[1]+3,x1=h.d>0?AR[1]-6:AR[0]+6;le=1;if(u<.75)go([lerp(BASE[0],x0,.8),H(cl(x0,AR[0],AR[1]),h.z)+lerp(8,1.2,sm(.2,.75,u)),h.z+2],4);else{const w=cl((u-.75)/.45),x=lerp(lerp(BASE[0],x0,.8),lerp(BASE[0],x1,.55),w*w*(3-2*w));h.p=[x,H(cl(x,AR[0],AR[1]),h.z)+1.1,h.z+.5];if(v&&R()<.9)dust(x,h.z,2);G.sh=Math.max(G.sh,.18);if(w>=1){h.s='down';h.t=.6;h.to=[cl(x,AR[0],AR[1]),H(cl(x,AR[0],AR[1]),h.z),h.z]}}}});
  K('lean',le,2.6);
  if(T.beam){T.beam.t+=dt;if(T.beam.t>T.beam.T+.45)T.beam=null}
  for(const r of T.rk){r.t+=dt;if(r.t>=r.T&&!r.d){r.d=1;boom(r.x,r.z,0)}}T.rk=T.rk.filter(r=>r.t<r.T+.02)};
 const dust=(x,z,n)=>{const v=G.v3;if(!v)return;for(let i=0;i<n;i++){const a=R()*TAU;v.spawn({p:[x+Math.cos(a)*2,H(x,z)+.3,z+Math.sin(a)*2],v:[Math.cos(a)*2.4,1+R()*1.6,Math.sin(a)*2.4],c:'#b8c0b8',s:.7+R()*.7,gr:1.3,a:.30,l:1.1,k:8,dr:2})}};
 const boom=(x,z,big)=>{const v=G.v3;if(!v)return;const y=H(x,z);dust(x,z,big?22:7);v.boom([x,y+.5,z],['#8a948c','#6f7a72','#a8b08a'],big?26:9,big?8:5,big?.24:.17,{add:0,k:2,g:15,l:.9});if(big){T.fl=1;v.boom([x,y+.6,z],['#8affea','#ffffff'],20,7,.16,{l:.7,g:4,k:4});G.fx.push({k:'ring',x,z,r:7,t:0,l:.55,c:'#a8fff0'});G.sh=1;G.snd_(48,.6,'sawtooth',.10);G.snd_(90,.3,'square',.05)}else{G.sh=Math.max(G.sh,.35);G.snd_(80,.22,'sawtooth',.05)}};
 /* ---------- 畫 ---------- */const U={};const up=v=>{if(U.v===v)return U;U.v=v;for(const k in CPU){const q=CPU[k];if(q.s)U[k]={s:v.up({D:q.s}),i:q.i?v.up({D:q.i}):null,l:q.l&&q.l.length?v.upLeaf({L:q.l}):null}}return U};
 const TEAL=[.16,.95,.80],GOLD=[1.15,.62,.18];
 T.draw=(v,sh)=>{if(!T.near||!CPU||!CPU.ok)return;const o=up(v),t=T.t,u=T.up,br=Math.sin(t*.9)*.12,L=T.lean,gc=TEAL.map((q,i)=>lerp(q,GOLD[i],T.on?cl(T.ph*.42+.05):T.calm?.9:0)),gv=T.gl*(1+T.fl*.7)*(1+.12*Math.sin(t*1.7)),op=(g=1)=>({gv:gv*g,gc,g:v.fx?undefined:[...gc.map(q=>q*.8),.0]}),ci={gv:gv*1.15,gc,g:v.fx?undefined:[gc[0]*.7,gc[1]*.7,gc[2]*.7,.8]};
  const PT=(k,m)=>{v.draw(o[k].s,m,op());if(!sh&&o[k].i)v.draw(o[k].i,m,ci)};
  /* 根：面向 -z；坐下時沉下去 */const root=M.ch(M.T(BASE[0],BASE[1]+lerp(-6.5,6.2,sm(0,1,u)),BASE[2]-L*1.2),M.R([0,1,0],Math.PI+T.yaw*.4));
  const hip=M.ch(root,M.T(0,7.6,0),M.R([1,0,0],lerp(.22,.05,u)+L*.16));PT('belly',hip);
  const ch=M.ch(hip,M.T(0,3.2,0),M.R([0,1,0],T.yaw*.6),M.R([1,0,0],lerp(.25,.04,u)+L*.24+br*.12),M.S(1+br*.03));PT('chest',ch);const dk={gv:1.0,gc};v.draw(o.deco.s,ch,dk);if(!sh&&o.deco.l){leafM(v,o.deco.l,ch)}
  const nk=M.ch(ch,M.T(0,5.1,.2),M.R([1,0,0],T.nod*.5-L*.2));PT('neck',nk);const hd=M.ch(nk,M.T(0,1.5,.35),M.R([0,1,0],T.yaw+Math.sin(t*.5)*.06),M.R([1,0,0],T.nod+Math.sin(t*.9+1)*.03));T.hm=hd;const li=T.on?1+.25*T.ph+T.fl*.4+(T.beam?1.2*sm(0,1,T.beam.t/T.beam.T):0):T.calm?.95:.5;v.draw(o.head.s,hd,{gc,gv:li*.62});
  T.hd.forEach((h,i)=>{const s=i?-1:1,Sx=mulP(ch,[-s*5.6,4.0,0]);const W=h.p,q=arm(Sx,[W[0],W[1],W[2]],[s*.9,.35,.55],[0,0,-1]);PT('up',q.u);if(i){PT('foreR',q.f);v.draw(o.light.s,q.f,{gc,gv:1})}else PT('foreL',q.f)});
  for(const r of T.rk){const w=r.t/r.T,y=H(r.x,r.z)+.4+(1-w)*(1-w)*26+(1-w)*8;if(w<.25)continue;v.draw(o.rock.s,M.ch(M.T(r.x,y,r.z),M.R([.6,.7,.3],r.r+r.t*4),M.S(r.s)))}
  v.draw(o.lamp.s,M.ch(M.T(LAMP[0],H(...LAMP),LAMP[1]),M.S(1.15)),{gc,gv:1})};
 /* 松樹的葉子：位置跟著肩膀走，方向只轉左右 */let li=null;const TC=[5.2,8.6,-.5],leafM=(v,o,m)=>{li=li&&li.v===v?li:Object.assign(v.inst(),{v});const a=Math.atan2(m[8],m[10]),c=Math.cos(a),s=Math.sin(a),p=mulP(m,TC);li.n=1;li.a.set([p[0]-(TC[0]*c+TC[2]*s),p[1]-TC[1],p[2]-(-TC[0]*s+TC[2]*c),1,a,1,1,1]);li.up=null;v.many(o,li)};
 /* 光：頭燈、胸口、祭燈 */T.lights=()=>{if(!T.near)return[];const L=[],g=T.on?cl(T.ph*.42+.05):0,c=TEAL.map((q,i)=>lerp(q,GOLD[i],g)),a=.5+T.gl*1.3;if(T.hm){const p=mulP(T.hm,[0,2,2.4]);L.push([p[0],p[1]-.5,p[2]-3,17,.62*a,.36*a,.15*a])}L.push([BASE[0],13,BASE[2]-5,24,c[0]*a*.42,c[1]*a*.42,c[2]*a*.42]);const h=T.hd.find(h=>h.s==='down')||T.hd.find(h=>h.s==='up');if(h)L.push([h.p[0],h.p[1]+2,h.p[2]-1.5,12,c[0]*a*1.5,c[1]*a*1.5,c[2]*a*1.5]);L.push([LAMP[0],H(...LAMP)+2.2,LAMP[1],9,1.3,.85,.4]);return L};
 T.fx=v=>{if(!T.near)return;const t=T.t;v.dot([LAMP[0],H(...LAMP)+2.2,LAMP[1]],1.1+.08*Math.sin(t*3),0,'#ffd890',.5,1);if(!T.on&&T.cd<=0){v.flat(LAMP[0],H(...LAMP)+.1,LAMP[1],2.4+.12*Math.sin(t*2),0,3,'#a8fff0',.5+.3*(T.ch||0),.8)}
  if(T.hm){const p=mulP(T.hm,[0,2.05,1.9]);v.dot(p,3.2+T.gl,0,'#ffcf80',.20+.16*T.gl,1)}
  /* 裂縫冒出來的光點、腳邊的水花 */if(T.up>.3&&R()<.5){const a=R()*TAU;v.spawn({p:[BASE[0]+Math.cos(a)*4.5,6+R()*12,BASE[2]-3+Math.sin(a)*2],v:[(R()-.5)*.6,.9+R(),-.4],c:T.ph>1?'#ffd08a':'#9affea',s:.16+R()*.14,k:0,l:2.6,add:1,a:.9})}
  if(T.beam&&T.hm){const b=T.beam,p=mulP(T.hm,[0,2.05,1.9]),u=b.t/b.T;if(u>=1){const k=1-(b.t-b.T)/.45,e=[b.x+Math.sin(b.f)*26,0,b.z+Math.cos(b.f)*26],s=[b.x+Math.sin(b.f)*2,0,b.z+Math.cos(b.f)*2];e[1]=H(e[0],e[2])+.3;s[1]=H(s[0],s[2])+.3;const w=lerp(0,1,cl((1-k)*1.6)),q=[0,1,2].map(i=>lerp(s[i],e[i],w));v.line(p,q,1.5*k,'#ffd890',k,1);v.line(p,q,.5*k,'#ffffff',k,1);v.dot(q,3.4*k,4,'#fff0c0',k,1,t*5)}else v.dot(p,2+3*u,4,'#fff0c0',.3+.6*u,1,t*2)}
  for(const m of[T.m])if(m&&!m.hidden){const y=H(m.x,m.z);v.flat(m.x,y+.12,m.z,3.4+.15*Math.sin(t*6),0,3,'#fff0a0',.85,.8);v.dot([m.x,y+4.6+.25*Math.sin(t*5),m.z],.42,4,'#ffe890',1,1,t)}};
 /* 光線：靠近就慢慢轉成有大月亮的夜晚，離開再轉回來（不改真正的時間） */T.env=(E,mk)=>{const k=T.near?sm(0,.75,T.k):0;if(k<.01)return E;const N=mk(.86);for(const q of['a','b','fog','sc','up','dn'])E[q]=mixc(E[q],N[q],k);E.st=lerp(E.st,1,k);E.nt=lerp(E.nt,1,k);if(k>.35){E.sun=V.nrm([.42,.62,1]);E.md=V.nrm([.125,.150,1]);E.moon=[.098,1.05*sm(.35,.8,k),.66,.55];E.mc=[1.06,.98,.80];E.sc=mulc([.50,.56,.76],sm(.35,.8,k));E.nt=Math.max(E.nt,.6)}else E.sc=mulc(E.sc,1-k*2.6);E.up=mixc(E.up,rgb('#2c4066'),k*.8);E.dn=mixc(E.dn,rgb('#141c28'),k*.8);E.fog=mixc(E.fog,rgb('#34506e'),k*.85);E.a=mixc(E.a,rgb('#0b1430'),k*.85);E.b=mixc(E.b,rgb('#263c62'),k*.85);E.vf=[lerp(.003,.0075,k),4.2,.17];return E};
 /* 鏡頭：拉低往上看，巨像整隻都進得來 */T.cam=c=>{if(!T.near)return 0;return T.on?sm(0,1,T.up):0};T.face=()=>Math.atan2(P.x-BASE[0],P.z-BASE[2]);
 /* 自動冒險時：手拍下來就靠過去打，不然站在中間 */T.plan=()=>{const m=T.m;return m&&!m.hidden?{x:m.x,z:m.z,r:2.6,k:'boss'}:{x:BASE[0],z:134,r:5,k:'farm'}};
 T.LAMP=LAMP;T.BASE=BASE;return T}
return{bind,jobs,LAMP,BASE,get ok(){return!!(CPU&&CPU.ok)}}})();
