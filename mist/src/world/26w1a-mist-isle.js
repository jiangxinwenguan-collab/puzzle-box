/* ===== 晨霧旅團（二之二之前）：特色島嶼的地形 MI =====
   鏡潮島（mir）和倒影裡的鏡潮島（rev）、湯煙島（tang）、河燈嶼（lan）。
   跟大陸放在同一張座標、在青禾國海岸外面；26w1b 的 ML 碰到這幾塊就改問這裡。
   u、v 是離島中心多少公尺（u 往東、v 往南）。玩法在 26w4g。 */
const MI=(()=>{const {TAU,lerp,sm,rgb,mixc,mulc,ih}=MG,{fb}=MW,hyp=Math.hypot,OZ=2400;
const L=[
 {k:'mir',n:'鏡潮島',x:-800,z:OZ+1460,r:138,pier:[0,100],t:11},
 {k:'rev',n:'倒影裡的鏡潮島',x:-800,z:OZ+3000,r:138,pier:[0,100],t:11},
 {k:'tang',n:'湯煙島',x:200,z:OZ+1400,r:150,pier:[0,112],t:12},
 {k:'lan',n:'河燈嶼',x:960,z:1150,r:92,pier:[0,54],t:13}];
const at=(x,z)=>{for(const q of L){const a=x-q.x,b=z-q.z;if(a*a+b*b<q.r*q.r)return q}return null};
/* 這一塊方形地（中心 x,z、半邊 h）有沒有碰到島 */const box=(x,z,h)=>L.find(q=>hyp(Math.max(0,Math.abs(x-q.x)-h),Math.max(0,Math.abs(z-q.z)-h))<q.r)||null;
/* ---------- 鏡潮島：四個區圍著中間的圓場，中間隔著白石牆。0 南 1 西 2 北 3 東 4 中間 ---------- */
const SQ=Math.SQRT1_2,RW=30,RG_=66,POOL=[[0,64],[-64,0],[0,-64],[64,0]],TURN=[13,-45],
 /* 門：連哪兩區、位置、牆的方向；s＝1 這邊開、鏡子那邊關 */
 GATE=[{a:0,b:1,u:-RG_*SQ,v:RG_*SQ,f:Math.atan2(-SQ,-SQ),s:0},{a:1,b:2,u:-RG_*SQ,v:-RG_*SQ,f:Math.atan2(SQ,-SQ),s:1},{a:2,b:4,u:0,v:-RW,f:0,s:0},{a:2,b:3,u:RG_*SQ,v:-RG_*SQ,f:Math.atan2(SQ,SQ),s:0},{a:4,b:0,u:0,v:RW,f:0,s:0}];
const sec=(u,v)=>hyp(u,v)<RW?4:Math.abs(u)>Math.abs(v)?(u>0?3:1):v>0?0:2;
const mirY=(u,v,rev)=>{const n=fb(u+300,v+300,.030,401,3),d=hyp(u,v);let s=sm(.44,.55,n);if(rev)s=1-s;let y=lerp(-.42,.72+fb(u+300,v+300,.09,403,2)*.75,s);
 const fl=(a,b,R,h,w=7)=>{const e=hyp(u-a,v-b);if(e<R+w)y=lerp(y,h,sm(R+w,R,e))};fl(0,0,21,.95,6);for(const p of POOL)fl(p[0],p[1],5.5,1.05);for(const g of GATE)fl(g.u,g.v,5,.85,5);fl(TURN[0],TURN[1],3,.95,4);fl(0,97,13,1.15,8);
 return lerp(y,-7,sm(108,134,d+(n-.5)*12*sm(60,90,Math.abs(u)+(v<0?60:0))))};
/* ---------- 湯煙島：中間一座火山，半山腰一圈平台有五口溫泉 ---------- */
const SPR=[{u:-17,v:60,c:'#e8705a',n:'赤湯',k:'atk',b:8,d:'攻擊 +8%'},{u:17,v:60,c:'#4fb8e0',n:'青湯',k:'hp',b:10,d:'體力 +10%'},{u:-60,v:-6,c:'#e8c04a',n:'金湯',k:'gold',b:20,d:'曦幣 +20%'},{u:60,v:-6,c:'#f0f4f4',n:'白湯',k:'luck',b:12,d:'更容易掉好東西'},{u:0,v:-61,c:'#5a5f78',n:'墨湯',k:'crit',b:5,d:'爆擊率 +5%'}],SR=5.6,SY=8.0,ARN=[0,72];
const spr=(u,v)=>{let b=null,e=99;for(const q of SPR){const d=hyp(u-q.u,v-q.v);if(d<e){e=d;b=q}}return[b,e]};
const tangY=(u,v)=>{const n=fb(u+400,v+400,.026,411,3),d=hyp(u,v),e=d+(n-.5)*22*sm(74,96,d)*sm(20,40,hyp(u,v-108));let y;
 if(d<46){const t=sm(46,14,d)*.35+clamp((46-d)/32,0,1)*.65,a=Math.atan2(u,v);y=SY+42*t+(fb(u+400,v+400,.12,413,2)-.5)*5*sm(46,38,d)+Math.sin(a*9)*1.1*sm(46,34,d)*sm(12,18,d);if(d<13)y-=9*sm(13,5,d)}
 else{y=lerp(1.5,SY,clamp((106-e)/26,0,1));/* 一階一階的梯田池 */if(y<SY-.05&&y>1.5){const q=(y-1.5)/1.3,f=q-Math.floor(q);y=1.5+(Math.floor(q)+sm(.72,1,f))*1.3}y=Math.min(y,SY)}
 const [s,q]=spr(u,v);if(q<SR+1.6)y=lerp(SY,SY-.75,sm(SR+.4,SR-1.4,q));const p=hyp(u,v-108);if(p<18)y=lerp(y,1.45,sm(18,9,p));
 return lerp(y,-7,sm(114,144,e))};
const lanY=(u,v)=>{const n=fb(u+200,v+200,.035,421,3),d=hyp(u,v),e=d+(n-.5)*16;let y=1.15+n*1.1+sm(30,46,d)*sm(66,50,d)*fb(u+200,v+200,.05,423,2)*2.2;y=lerp(-.46,y,sm(16,21,d+(n-.5)*6));const p=hyp(u,v-52);if(p<14)y=lerp(y,1.3,sm(14,7,p));return lerp(y,-7,sm(62,88,e))};
const Y=(x,z,q=at(x,z))=>{const u=x-q.x,v=z-q.z,E=M.X[q.k];if(E)return E.Y(u,v);return q.k==='tang'?tangY(u,v):q.k==='lan'?lanY(u,v):mirY(u,v,q.k==='rev')};
/* ---------- 地面顏色：[顏色, 草多少, 光腳踩的地] ---------- */
const col=(q,x,z,y,ny)=>{const u=x-q.x,v=z-q.z,n=fb(x,z,.08,431,2),k=.93+.14*n;if(M.X[q.k])return M.X[q.k].col(u,v,x,z,y,ny);
 if(q.k==='mir'||q.k==='rev'){const rev=q.k==='rev',a=rev?'#c8b8d8':'#ffe6b4',w=rev?'#5c7ab0':'#6edcd2',r=Math.sin(v*1.1+fb(x,z,.05,433,2)*14);return[mulc(mixc(w,mixc(a,rev?'#ecd4dc':'#fff2d4',sm(.2,.9,r)*.6),sm(-.1,.55,y)),k),0,.55]}
 if(q.k==='lan'){const g=sm(.7,1.3,y);return[mulc(mixc('#cdbf98',mixc('#4f8a5c','#86b068',n),g),k),g,1-g]}
 const d=hyp(u,v);if(d<48){let c=mixc('#6a5a58','#3c3438',sm(44,22,d));const f=Math.abs(Math.sin(Math.atan2(u,v)*4.5+fb(x,z,.06,437,2)*5));if(d<34&&f<.13)c=mixc(c,'#ff6a24',sm(.13,.05,f)*sm(34,20,d));if(d<12)c='#ff7a2a';return[mulc(c,k),0,.4]}
 /* 石灰華：奶油色的階梯，外面是草地 */const g=sm(.50,.60,fb(x,z,.022,439,2))*sm(1.6,2.4,y)*(d>76?1:.25)*sm(.86,.94,ny);return[mulc(mixc(mixc('#f0d4a0','#c89460',sm(.95,.7,ny)*.8),mixc('#79a854','#a8bc62',n),g),k),g,(1-g)*.7]};
/* 淺淺的池子：梯田上一格一格的藍綠色水 */const wet=(q,x,z)=>{if(q.k!=='tang')return 0;const u=x-q.x,v=z-q.z,d=hyp(u,v);return d>78&&d<104&&fb(x,z,.05,441,2)>.52&&hyp(u,v-100)>22};
/* ---------- 種東西 ---------- */
const plant=(q,c,put,r,Hg,CS,C)=>{if(M.X[q.k])return M.X[q.k].plant(q,c,put,r,Hg,CS,C);const g=[],x0=c.a*CS,z0=c.b*CS,G=4.3,tn=q.k==='rev'?[.85,.80,1.12]:null,mir=q.k==='mir'||q.k==='rev';
 const clear=(u,v,m)=>{if(hyp(u-q.pier[0],v-q.pier[1])<11+m)return 0;if(mir)return hyp(u,v)>RW+3&&Math.abs(Math.abs(u)-Math.abs(v))>5+m&&POOL.every(p=>hyp(u-p[0],v-p[1])>6+m)&&hyp(u-TURN[0],v-TURN[1])>4+m;if(q.k==='tang')return spr(u,v)[1]>SR+1.5+m&&hyp(u-ARN[0],v-ARN[1])>15;return hyp(u,v)>20};
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){const X=x0+(i+r())*G,Z=z0+(j+r())*G,u=X-q.x,v=Z-q.z,y=Hg(X,Z),a=r(),b=r(),w=r(),yaw=r()*TAU,d=hyp(u,v);if(d>q.r-6)continue;
  if(mir){if(y<-.9)continue;if(!clear(u,v,1))continue;if(y<.15){if(a<.10)put('mshard',X,Z,.6+w*.8,yaw,tn,.2);else if(a<.16)put('mcoral',X,Z,.7+w*.5,yaw,tn,.1)}else if(a<.11)put('mcoral',X,Z,.8+w*.7,yaw,tn);else if(a<.20)put('mshell',X,Z,.7+w*.8,yaw,tn);else if(a<.27)put('mshard',X,Z,.8+w*1.1,yaw,tn);continue}
  if(q.k==='tang'){if(y<.6)continue;if(d<44){if(d>15&&a<.16)put('basalt',X,Z,.7+w*.7,yaw,null,.4);continue}if(!clear(u,v,1)||wet(q,X,Z))continue;const f=fb(X,Z,.022,439,2);if(a<(f>.5?.17:.05))put(b<.45?'pine':b<.75?'maplG':'round',X,Z,.75+w*.35,yaw);else if(a<.24)put('rock',X,Z,.4+w*.6,yaw,[1.1,1.05,1]);else if(f>.5&&a<.42)put(b<.5?'fern':'bush',X,Z,1,yaw);continue}
  if(y<-.05){if(d<20&&a<.30)put('lotus',X,Z,.8+w*.4,yaw,null,0,0);continue}if(y<.7||!clear(u,v,1))continue;if(a<.13)put('willow',X,Z,.8+w*.3,yaw);else if(a<.20)put('lampS',X,Z,1,yaw);else if(a<.52)put(['fl1','fl2','reed','fern','bush'][b*5|0],X,Z,1,yaw)}
 if(!mir)for(let i=0;i<(q.k==='lan'?900:520);i++){const x=x0+r()*CS,z=z0+r()*CS,u=x-q.x,v=z-q.z;if(hyp(u,v)>q.r-8||q.k==='tang'&&(hyp(u,v)<48||spr(u,v)[1]<SR+2||wet(q,x,z)))continue;const y=Hg(x,z);if(y<1.0)continue;const f=q.k==='lan'?1:fb(x,z,.022,439,2);if(f<.53)continue;const m=.86+r()*.22,co=mixc('#5f9a50','#a9c458',fb(x,z,.05,443,2));g.push(x,y-.03,z,(.42+r()*.34),r()*6.28,co[0]*m,co[1]*m,co[2]*m)}
 return g};
/* 事先擺好的東西：牆、門柱、碼頭、溫泉的石頭 */
const sites=site=>{for(const q of L){const P=(u,v)=>[q.x+u,q.z+v];if(M.X[q.k])M.X[q.k].sites(q,site,P);
 if(q.k==='mir'||q.k==='rev'){const c=q.k==='rev'?[.84,.78,1.05]:undefined,W=(u,v,f)=>{const p=P(u,v);site('mwall',p[0],p[1],f,{y:Math.max(-.6,mirY(u,v,q.k==='rev')),c,sink:.5})};
  for(const [a,b] of[[-SQ,SQ],[-SQ,-SQ],[SQ,-SQ],[SQ,SQ]]){const f=Math.atan2(-b,a),gt=!(a>0&&b>0);if(gt){for(let k=0;;k++){const e=RG_-5.6-2.4-k*4.8;if(e<RW+.5)break;W(a*e,b*e,f)}for(let k=0;k<11;k++){const e=RG_+5.6+2.4+k*4.8;if(e>122)break;W(a*e,b*e,f)}}else for(let e=RW+2;e<122;e+=4.8)W(a*e,b*e,f)}
  const h=.19,n=17;for(const s of[1,-1])for(let i=0;i<n;i++){const t=h+.08+(Math.PI-2*h-.16)*i/(n-1);W(Math.sin(t)*RW*s,Math.cos(t)*RW,t*s)}
  for(const g of GATE){const p=P(g.u,g.v);site('mgate',p[0],p[1],g.f,{y:mirY(g.u,g.v,q.k==='rev'),c})}}
 if(q.k==='tang'){for(const s of SPR){const p=P(s.u,s.v);site('oring',p[0],p[1],s.u,{y:SY})}for(const [u,v,k,f] of[[-34,52,'hut',1.0],[34,52,'hut',-1.0],[-9,92,'lampS',0],[9,92,'lampS',0],[-26,72,'lampS',0],[26,72,'lampS',0],[-46,-34,'pavil',.8],[46,-34,'pavil',-.8]]){const p=P(u,v);site(k,p[0],p[1],f,{y:tangY(u,v)})}}
 if(q.k==='lan'){for(let i=0;i<10;i++){const a=i/10*TAU+.3,p=P(Math.sin(a)*24,Math.cos(a)*24);site('lampS',p[0],p[1],0)}const p=P(0,-34);site('pavil',p[0],p[1],0,{y:lanY(0,-34)})}
 const [a,b]=q.pier,p=P(a,b+7);site('pier',p[0],p[1],0,{y:1.05});const s=P(a+3.2,b+14);if(q.k!=='rev')site('sampan',s[0],s[1],.3,{y:-.05})}};
/* 會開關的石門放在這裡，走路和找路都會避開 */const blk=[];
/* 名稱：島上不同地方 */const zone=(q,x,z)=>{const u=x-q.x,v=z-q.z;if(M.X[q.k])return M.X[q.k].zone(q,u,v);if(q.k==='tang')return hyp(u,v)<78?'湯煙島　半山溫泉':'湯煙島';if(q.k==='lan')return q.n;return q.n+(hyp(u,v)>104?'':'　'+['南灘','西灘','北灘','東灘','鏡中央'][sec(u,v)])};
/* 站在哪座島：-1 不在島上 */const M={X:{},L,at,box,Y,col,wet,plant,sites,blk,zone,sec,POOL,GATE,TURN,SPR,SR,SY,ARN,spr,RW,here:-1,
 mir:()=>M.here===0||M.here===1,cur:()=>M.here>3?L[M.here].k:['mir','mir','tang','lan'][M.here]||'',
 /* 倒影裡永遠是黃昏後，河燈嶼永遠是晚上 */day:d=>M.here===3||M.here===10||M.here===14||M.here===16?.86:M.here===1?.68:d,
 env(E){if(M.here>3)M.X[L[M.here].k].env(E,E.nt||0);else if(M.here===0){const d=1-E.nt,k=.72*d;E.a=mixc(E.a,'#3c98e0',k);E.b=mixc(E.b,'#bdeaf6',k);E.fog=mixc(E.fog,'#cfeef8',k*.9);E.sc=mixc(E.sc,mulc('#fff2d8',Math.max(...E.sc)*1.06),k);E.up=mixc(E.up,mulc('#d8f0ff',Math.max(...E.up)*1.04),k);E.fd=[.0016,.05,320,760]}else if(M.here===1){const t=(k,c,q)=>E[k]=mixc(E[k],c,q);t('a','#1c1a52',.8);t('b','#d88ac0',.75);t('fog','#8878c8',.75);t('up','#9ca4d8',.7);t('dn','#5a5090',.5);E.sc=mulc(mixc(E.sc,'#ffd8e8',.6),.92);E.st=1;E.fd=[.0032,.10,260,620]}else if(M.here===2){E.fog=mixc(E.fog,mulc('#f6e6d8',1-E.nt*.62),.45);E.fd=[.0026,.10,300,700]}else if(M.here===3){E.fd=[.0050,.14,140,420];E.up=mulc(E.up,1.15);E.st=1}}};
return M})();
