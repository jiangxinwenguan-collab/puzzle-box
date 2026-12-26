/* ===== 晨霧旅團（二之二之前，八續）：雲上嶼的地形 =====
   四根很高的石柱站在雲海上，上面平平的，用細細的石橋連起來（石柱上的聚落參考希臘的梅特奧拉）。
   PL 石柱 [u, v, 半徑, 高, 名字]：0 雲階村、1 雲梯台、2 老胡的窩、3 金蓮草坡；GONG 窩裡的三面鑼。規則在 26w4ze。 */
{const {TAU,lerp,sm,mixc,mulc}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
MI.L.push({k:'sky',n:'雲上嶼',x:1800,z:OZ+1500,r:150,pier:[0,58],t:60});
const PL=[[0,44,36,22,'雲階村'],[0,-46,27,26,'雲梯台'],[80,-4,29,24,'老胡的窩'],[-76,2,37,21,'金蓮草坡']],BR=[[0,1],[0,2],[0,3],[3,1]],
 seg=(u,v,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*x+(v-a[1])*z)/(x*x+z*z)));return[hyp(u-a[0]-x*t,v-a[1]-z*t),t]},
 GONG=[0,1,2].map(i=>{const a=.6+i/3*TAU;return[PL[2][0]+Math.sin(a)*14,PL[2][1]+Math.cos(a)*14]}),STAIR=[PL[1][0],PL[1][1]-19],
 pl=(u,v)=>{let b=-1,e=3;PL.forEach((c,i)=>{const d=hyp(u-c[0],v-c[1])-c[2];if(d<e){e=d;b=i}});return b},
 /* e：離邊緣多遠（正的在上面）、y：上面的高度 */top=(u,v)=>{let e=-99,y=22,w=0,h=0;const n=(fb(u+4100,v+4100,.08,901,2)-.5)*3;for(const c of PL){const d=c[2]-hyp(u-c[0],v-c[1])+n;if(d>e)e=d;const k=Math.pow(Math.max(.001,sm(-14,8,d)),2);w+=k;h+=k*c[3]}for(const [i,j] of BR){const a=PL[i],b=PL[j],[d,t]=seg(u,v,a,b);if(4.4-d>e)e=4.4-d;const k=Math.max(.002,sm(9,2,d))*.6;w+=k;h+=k*lerp(a[3],b[3],sm(.3,.7,t))}return[e,w?h/w:y]},
 Y=(u,v)=>{const [e,h]=top(u,v),n=fb(u+4100,v+4100,.05,903,2);return lerp(-7,h+(n-.5)*1.4*sm(4,12,e),sm(-1.5,.5,e))};
const inP=(u,v,m)=>PL.some(c=>hyp(u-c[0],v-c[1])<c[2]-m),cells=(c,r,CS,q,f)=>{const G=4.3;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=c.a*CS+(i+r())*G,Z=c.b*CS+(j+r())*G;f(X,Z,X-q.x,Z-q.z,r(),r(),r())}};
MI.X.sky={Y,PL,BR,GONG,STAIR,pl,ARN:[PL[2][0],PL[2][1]],on:(u,v)=>top(u,v)[0]>.7,
 col(u,v,x,z,y,ny){const n=fb(x,z,.06,905,2),[e,h]=top(u,v),i=pl(u,v),g0=sm(h-2.2,h-1,y)*sm(.78,.92,ny);let g=g0*sm(.5,2,e)*(i===1?.15:i===2?.35:1),w=fb(x,z,.30,907,2),c=mixc('#cbb08a','#8f8a86',sm(.3,.7,fb(x,z,.05,911,2)));/* 崖壁是一條一條往下的水痕，沒有橫的紋路（對照瓦爾拉姆修道院的照片） */c=mixc(c,'#57545a',(1-g0)*.62*sm(.50,.72,w));c=mulc(c,.92+.16*n);if(i===1||i<0)c=mixc(c,mixc('#d8cdbc','#b8aa9a',n),g0);if(i===2)c=mixc(c,'#c89078',g0*.5);return[mixc(c,mixc('#88b45c','#c8d070',n),g),g,(1-g)*.6]},
 ok:(u,v)=>inP(u,v,6)&&hyp(u-PL[1][0],v-PL[1][1])>PL[1][2]&&hyp(u-PL[2][0],v-PL[2][1])>PL[2][2]&&hyp(u,v-44)>15,
 plant(q,c,put,r,Hg,CS){cells(c,r,CS,q,(X,Z,u,v,a,b,w)=>{if(!inP(u,v,3)||hyp(u,v-54)<11)return;const i=pl(u,v);if(i===3){if(a<.42)put('glbS',X,Z,.8+w*.5,b*TAU);else if(a<.47)put('rock',X,Z,.5+w*.5,b*TAU)}else if(i===0){if(a<.10)put('glbS',X,Z,.8+w*.4,b*TAU);else if(a<.14)put('rock',X,Z,.5+w*.5,b*TAU);else if(a<.17)put('pinS',X,Z,.9+w*.4,b*TAU)}else if(i===2&&a<.10&&hyp(u-PL[2][0],v-PL[2][1])>19)put('bonS',X,Z,.9+w*.5,b*TAU)});
  const g=[];for(let i=0;i<460;i++){const x=(c.a+r())*CS,z=(c.b+r())*CS,u=x-q.x,v=z-q.z,k=pl(u,v),y=Hg(x,z);if(!inP(u,v,2)||k===1||k===2||y<18)continue;const m=.84+r()*.24,co=mixc('#7aa850','#d0d478',fb(x,z,.05,909,2));g.push(x,y-.03,z,.5*(.6+r()*.7),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}return g},
 sites(q,site,P){const H=(k,u,v,r,o)=>{const p=P(u,v);site(k,p[0],p[1],r,Object.assign({y:Y(u,v)},o))};for(const [u,v,r] of[[-20,36,.9],[20,38,-.8],[-15,60,2.2],[16,62,-2.3]])H('hutS',u,v,r,{sink:.3});H('winS9',0,70,Math.PI);H('stpS',STAIR[0],STAIR[1],0);GONG.forEach((g,i)=>H('gonS',g[0],g[1],i));for(const s of[-1,1])H('lampS',PL[1][0]+s*6,PL[1][1]+22,0);H('nstS',PL[2][0]+20,PL[2][1]-12,0)},
 zone:(q,u,v)=>{const i=pl(u,v);return'雲上嶼　'+(i<0?'石橋':PL[i][4])},
 env(E,nt){const k=.6*(1-nt);E.a=mixc(E.a,'#5a9ae0',k);E.b=mixc(E.b,'#ffe0c8',k);E.fog=mixc(E.fog,mulc('#ffeee4',1-nt*.62),.75);E.fd=[.0018,.06,260,640]}}}
