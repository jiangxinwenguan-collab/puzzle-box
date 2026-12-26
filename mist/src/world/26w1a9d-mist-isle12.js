/* ===== 晨霧旅團（二之二之前，十一續）：汐鳴諸島的地形 =====
   南邊是溫泉街：中間一條會冒煙的小溪（淺淺的，可以走進去），兩邊三層樓的木造旅店，兩座紅橋；街尾是大澡堂；西邊退潮的沙灘旁邊有住在大螺殼裡的貝屋村；東邊是冒煙的芒草丘；北邊是澡大人泡著不肯起來的大池子。
   BR 紅橋、INN 旅店、SH 螺殼屋、HO 沙灘上的洞、NT 五塊木牌、BA 大澡堂的池子、ARN 北池。規則在 26w4zk。
   街景對照 Google 地圖上銀山溫泉的兩張照片：深色木頭和白牆的多層旅店、溪邊石頭砌的足湯、黃色街燈、紅色小橋。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400,H_=Math.PI/2;
MI.L.push({k:'xim',n:'汐鳴諸島',x:1800,z:OZ+700,r:150,pier:[0,112],t:63});
const BR=[[0,78],[0,50]],BA=[0,16,8.4],ARN=[0,-74,20],FL=[-80,-4,30],HL=[78,-2],
 INN=[[-15,88,H_],[-15,72,H_],[-15,56,H_],[15,88,-H_],[15,72,-H_],[15,56,-H_]],SH=[[-50,30,.9,1.25],[-60,42,1.5,1],[-46,46,2.2,.85],[-64,28,.4,.8]],
 HO=[[-72,-14],[-86,-12],[-94,0],[-84,8],[-70,4],[-78,-2]],NT=[[9,92,'碼頭旅店門口'],[-9,41,'第二座橋邊'],[-54,37,'貝屋村口'],[60,14,'芒草丘下'],[13,-46,'北池路邊']],
 crk=(u,v)=>{const w=Math.abs(u-Math.sin(v*.11)*1.4);return v>34&&v<101?w:99},
 Y=(u,v)=>{const d=hyp(u,v),n=fb(u+7100,v+7100,.024,941,3),p=hyp(u,v-110);let y=1.8+sm(118,60,d)*1.1+(n-.5)*3.0*sm(16,40,Math.abs(u))+8.5*Math.exp(-(Math.pow(u-HL[0],2)+Math.pow(v-HL[1],2))/620)+3*Math.exp(-(Math.pow(u-54,2)+Math.pow(v+52,2))/300);y=Math.max(1.5,y);
  y=lerp(y,2.4,sm(34,24,Math.abs(u))*sm(-34,-22,v)*sm(106,98,v));/* 退潮的沙灘 */y=lerp(y,.34+(n-.5)*.7,sm(FL[2]+9,FL[2]-3,hyp(u-FL[0],v-FL[1])));y=lerp(y,2.4,sm(30,22,hyp(u-ARN[0],v-ARN[1])));if(p<18)y=lerp(y,1.5,sm(18,9,p));
  y=lerp(y,-7,sm(112,138,d+(n-.5)*20*sm(16,40,p)));
  /* 小溪 */const c=crk(u,v);if(c<6){let e=lerp(-.42,2.4,sm(2.9,4.4,c));for(const b of BR)e=lerp(e,2.5,sm(3.0,1.7,Math.abs(v-b[1])));y=Math.min(y,e)}
  y=lerp(y,1.95,sm(BA[2]+.9,BA[2]-.5,hyp(u-BA[0],v-BA[1])));y=lerp(y,1.95,sm(ARN[2]+1.6,ARN[2]-.6,hyp(u-ARN[0],v-ARN[1])));return y},
 st=(u,v)=>sm(16,12,Math.abs(u))*sm(32,38,v)*sm(108,100,v)+sm(4.5,3,Math.abs(u))*sm(-54,-48,v)*sm(6,2,v)+sm(15.5,14.5,hyp(u,v-BA[1]));
const cells=(c,r,CS,q,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
MI.X.xim={Y,BR,BA,ARN,FL,HL,INN,SH,HO,NT,
 col(u,v,x,z,y,ny){const n=fb(x,z,.06,943,2),s=Math.min(1,st(u,v)),f=sm(FL[2]+6,FL[2]-4,hyp(u-FL[0],v-FL[1])),g=sm(2.0,2.7,y)*sm(.74,.9,ny)*sm(.22,.42,n)*(1-s)*(1-f)*(1-sm(26,22,hyp(u-ARN[0],v-ARN[1])));let c=mixc('#f0d0c0','#f8e4d8',n);c=mixc(c,mixc('#a89488','#c0aca0',fb(x,z,.5,945,1)),s*.9);const rp=.5+.5*Math.sin((u*.5+v*1.7)+Math.sin(u*.23)*2.2);c=mixc(c,mixc('#9a8a80','#c8b4a4',rp),f*.85);if(y<.1)c=mixc(c,f>.4?'#7a7c80':'#8aa09a',.7);c=mulc(c,ny<.8?.72:1);const hl=sm(4,8,y);return[mixc(c,mixc(mixc('#8ab46a','#b0c878',n),'#d8bc78',hl*.8),g*.92),g,(1-g)*.24]},
 ok:(u,v)=>hyp(u-FL[0],v-FL[1])<FL[2]-2||hyp(u-HL[0],v-HL[1])<27||hyp(u-54,v+54)<20,
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{const d=hyp(u,v),y=Hg(X,Z);if(d>114||y<1.5||hyp(u,v-110)<14||st(u,v)>.1||Math.abs(u)<30&&v>34||hyp(u-ARN[0],v-ARN[1])<25||SH.some(s=>hyp(u-s[0],v-s[1])<7)||hyp(u-FL[0],v-FL[1])<FL[2]+2)return;const e=.8+w*.5,hl=hyp(u-HL[0],v-HL[1])<34;if(hl){if(a<.42)put('susX',X,Z,e*1.1,b*TAU);else if(a<.46)put('rokX',X,Z,e,b*TAU);return}if(a<.10)put('pinX',X,Z,e,b*TAU);else if(a<.15)put('camX',X,Z,e,b*TAU);else if(a<.19)put('rokX',X,Z,e,b*TAU)});
  const g=[];for(let i=0;i<420;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,y=Hg(x,z),n=fb(x,z,.06,943,2);if(y<2.1||st(u,v)>.2||n<.32||hyp(u-ARN[0],v-ARN[1])<23||hyp(u-FL[0],v-FL[1])<FL[2]+3)continue;const m=.84+r()*.24,co=mixc('#8ab46a','#c8c47c',n);g.push(x,y-.03,z,.55*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 sites(q,site,P){const H=(k,u,v,r,o)=>{const p=P(u,v);site(k,p[0],p[1],r,Object.assign({y:Y(u,v)},o))};
  INN.forEach(([u,v,r],i)=>H('innX',u,v,r,{y:2.3,c:[[1,1,1],[1.05,.95,.9],[.92,.95,1.05]][i%3]}));for(const [u,v] of BR)H('brdX',u,v,0,{y:2.45});SH.forEach(([u,v,r,s],i)=>H('shlX',u,v,r,{s}));
  for(const s of[-1,1])for(const v of[96,64,38])H('lmpX',s*6.6,v,0);for(const [u,v,r] of[[-5.6,86,0],[5.8,64,Math.PI],[-5.8,60,0]])H('ftbX',u,v,r,{y:2.3});H('frnX',10.6,14.5,-H_,{y:2.35});H('nrnX',0,28.2,0,{y:2.35});H('rimX',BA[0],BA[1],0,{y:2.35});H('rimY',ARN[0],ARN[1],0,{y:2.35});
  for(const [u,v] of NT)H('plqX',u,v,0);for(const [u,v,r] of[[-13,24,.4],[13,26,2],[24,-52,1]])H('bukX',u,v,r);for(const [u,v] of[[70,-12],[84,8],[88,-10],[60,-48]])H('venX',u,v,0)},
 zone:(q,u,v)=>'汐鳴諸島　'+(hyp(u-ARN[0],v-ARN[1])<24?'澡大人的池子':hyp(u,v-BA[1])<14?'大澡堂':Math.abs(u)<30&&v>34?'溫泉街':hyp(u-FL[0],v-FL[1])<FL[2]+4?'退潮沙灘':SH.some(s=>hyp(u-s[0],v-s[1])<16)?'貝屋村':hyp(u-HL[0],v-HL[1])<36?'芒草丘':'粉紅貝沙灘'),
 env(E,nt){const k=.5*(1-nt);E.a=mixc(E.a,'#6a9ad0',k);E.b=mixc(E.b,'#ffe4dc',k);E.fog=mixc(E.fog,mulc('#f4e0dc',1-nt*.6),.6);E.fd=[.0022,.07,280,680]}}}
