/* ===== 晨霧旅團（二之二之前，九續）：鯨骨島的地形 =====
   一副很大的鯨魚骨頭躺在島上：南邊是肋骨（鯨骨寨蓋在裡面），中間是頭骨，兩根下顎骨往北伸進海灣，中間一條沙舌頭，舌尖就是釣魚的地方。
   RB 肋骨 [v, 大小]、SK 頭骨、FS 釣魚的位子、ARN 東灘浮台、CV 五處刻字。規則在 26w4zg。
   骨架對照過 iNaturalist 的藍鯨、灰鯨骨架（402849501、402005296、395632732）：肋骨往後斜、下顎骨是兩根很長的彎骨。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'wbn',n:'鯨骨島',x:-1800,z:OZ+1500,r:150,pier:[0,112],t:61});
const RB=[[88,.62],[80,.76],[72,.88],[64,.96],[56,1],[48,1],[40,.94],[32,.84]],SK=[0,14],FS=[0,-71],ARN=[76,-40],BAY=[0,-100],HL=[-70,8],
 CV=[[8.2,88,'第一根肋骨'],[-10.5,64,'第四根肋骨'],[10.5,40,'第七根肋骨'],[-15,-12,'左邊的下巴'],[0,9,'頭骨裡面']],
 Y=(u,v)=>{const d=hyp(u,v),n=fb(u+5100,v+5100,.022,921,3),p=hyp(u,v-110);let y=1.7+sm(118,60,d)*1.5+(n-.5)*3.2*sm(12,34,Math.abs(u))+7.5*Math.exp(-(Math.pow(u-HL[0],2)+Math.pow(v-HL[1],2))/760);y=Math.max(1.3,y);
  y=lerp(y,2.6,sm(20,11,Math.abs(u))*sm(-30,-10,v)*sm(108,96,v));y=lerp(y,1.9,sm(28,20,hyp(u-ARN[0],v-ARN[1])));if(p<18)y=lerp(y,1.5,sm(18,9,p));
  y=lerp(y,-7,sm(110,136,d+(n-.5)*20*sm(16,40,p)*sm(20,40,hyp(u-ARN[0],v-ARN[1]))));y=lerp(y,-6,sm(58,44,hyp(u-BAY[0],v-BAY[1])));
  /* 沙舌頭 */const t=Math.max(0,Math.abs(u)-(5.4-Math.max(0,-v-46)*.05)),e=v<-74?hyp(t,v+74):v>-40?99:t;return Math.max(y,lerp(1.6,-6,sm(0,6,e)))};
const cells=(c,r,CS,q,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
MI.X.wbn={Y,RB,SK,FS,ARN,HL,CV,
 col(u,v,x,z,y,ny){const n=fb(x,z,.06,923,2),st=sm(9,5,Math.abs(u))*sm(20,30,v)*sm(104,96,v),g=sm(2.1,3.1,y)*sm(.76,.9,ny)*sm(.24,.46,n)*(1-st)*(1-sm(26,18,hyp(u-ARN[0],v-ARN[1])));let c=mixc('#e0d2b4','#f4ead2',n);if(y<1.5)c=mixc(c,'#b8a888',.5);c=mixc(c,'#c8b08a',st*.6);c=mulc(c,ny<.84?.78:1);return[mixc(c,mixc('#8fb070','#c4cc84',n),g*.9),g,(1-g)*.22]},
 ok:(u,v)=>Math.abs(u)>19&&hyp(u-ARN[0],v-ARN[1])>25&&!(Math.abs(u)<34&&v>-20&&v<104),
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{const d=hyp(u,v),y=Hg(X,Z);if(d>112||y<1.2||hyp(u,v-110)<14||!this.ok(u,v))return;const e=.8+w*.5;if(a<.05)put('vtbB',X,Z,e,b*TAU);else if(a<.08)put('rckB',X,Z,e,b*TAU);else if(a<.18&&y>2.4)put('thfB',X,Z,e,b*TAU);else if(a<.20)put('drfB',X,Z,e,b*TAU)});
  const g=[];for(let i=0;i<420;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z),n=fb(x,z,.06,923,2);if(y<2.3||Math.abs(u)<9&&v>-20||n<.34||hyp(u-ARN[0],v-ARN[1])<22)continue;const m=.84+r()*.24,co=mixc('#8fb070','#d0d090',n);g.push(x,y-.03,z,.55*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 sites(q,site,P){const H=(k,u,v,r,o)=>{const p=P(u,v);site(k,p[0],p[1],r,Object.assign({y:Y(u,v)},o))};RB.forEach(([v,s])=>H('ribB',0,v,0,{s,y:Y(0,v)-.2}));H('skuB',SK[0],SK[1],Math.PI);
  for(const [u,v,r] of[[-24,74,1.35],[25,68,-1.5],[-25,52,1.6],[24,46,-1.4],[-22,32,1.2]])H('butB',u,v,r);for(const [u,v,r] of[[-15,82,.2],[17,57,.1],[-16,42,.3]])H('rakB',u,v,r);H('rulB',7.5,-34,0);H('brgB',-8,-36,.5);for(const s of[-1,1]){H('lampS',s*7,102,0);H('lampS',s*4.4,-52,0)}H('stoB',0,-68.6,Math.PI)},
 zone:(q,u,v)=>'鯨骨島　'+(v<-40&&Math.abs(u)<9?'舌尖釣台':hyp(u-ARN[0],v-ARN[1])<26?'東灘浮台':Math.abs(u)<34&&v>24&&v<100?'鯨骨寨':Math.abs(u)<20&&v>-30&&v<=24?'鯨魚的嘴巴裡':hyp(u-HL[0],v-HL[1])<34?'薄荷草丘':'白沙灘'),
 env(E,nt){const k=.5*(1-nt);E.a=mixc(E.a,'#4a9ad8',k);E.b=mixc(E.b,'#e4f0e8',k);E.fog=mixc(E.fog,mulc('#dcecee',1-nt*.6),.6);E.fd=[.0018,.06,300,720]}}}
