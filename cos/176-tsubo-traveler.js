/* ===== 176 壺裝旅人｜日本・平安時代，稀有 =====
   依據：把長袿往上收、用腰帶束短方便走路，胸前背後繫紅色懸帶，戴中央高起的市女笠，笠沿垂下薄麻紗。花樣自創。 */
({n:'壺裝旅人',leg:0,st:.8,ds:.4,out:5,sh:'snea',shc:'#f6efe2',zori:['#c03040','#a8824c'],base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,A1='#e89048',A2='#b8502c',W='#fff8ec',R='#c02c3c',GN='#6c9c58',ST='#c8a060',B1='#f8dcb4';
  const mp=(t,r,k)=>{for(let i=0;i<7;i++)t.at(0,0,(i-3)*42,1,q=>q.fill(leafP(r*(1-.10*Math.abs(i-3)),r*.17),k,{h:.6}));t.line(P(`M0 0V${r*.5}`),r*.06,k,{h:.6})};
  const pat=(T,w,h,s,k)=>{const r=rnd(k),n=Math.round(w/s);for(let j=0,y=s*.4;y<h+s*.3;y+=s*.8,j++)for(let i=0;i<=n;i++)T.at(w*(i+(j%2)*.5)/n+(r()-.5)*s*.3,y+(r()-.5)*s*.3,r()*360,1,t=>mp(t,s*(.24+.12*r()),[W,'#ffd078',R,GN][(i*3+j)%4]))};
  top(c,{id:'yuk',col:W,v:.120,arm:1,sheen:.4,hem:hy+.10});cross(c,[[W,.026,0],[GN,.020,-.022],['#ffd078',.020,-.038],[A2,.032,-.054]],{deep:.21});
  pants(c,{shape:'b_legg',col:W});
  skirtT(c,{W:2048,H:1024,col:W,sheen:.4,y0:hy+.14,y1:-.74,a0:0,a1:360,off:.010,hem:[.22,.18],pw:.8,fold:th=>.5*folds(th,6,2),am:.010,lin:W});
  /* 三層收短的袿 */
  for(const[k,y1,o,hm]of[[GN,-.63,.020,.255],['#ffd078',-.59,.028,.268],[A1,-.55,.036,.285]]){const l=k===A1,nu=161,nv=30;skirtT(c,{W:l?4096:512,H:l?1536:256,col:k,sheen:.5,grad:l?[[0,A1],[1,A2]]:[[0,k],[1,k]],y0:hy+.16,y1,a0:-26,a1:350,off:o,hem:[hm,hm*.9],pw:.62,nu,nv,leg:.65,fold:th=>.7*folds(th,6,2),am:.016,lin:B1,paint:l?(T,w,h)=>pat(T,w,h,230,5):0});if(l)O.push(edge(O[O.length-1],rowIx(nu,nv,nv-1),.0042,B1,{nv:7,sheen:.3}))}
  {const T=new Tex(4096,1024,A1,.5);pat(T,4096,1024,210,8);O.push(part(bodice(g,th=>{const a=Math.min(th,360-th);return ny-.014-.21*ss(34,8,a)},()=>hy+.11,v=>.024+.010*v,{a0:6,a1:354,nu:161,nv:26}),tx(T,.5,.005,{lin:rgb1(B1)})))}
  /* 腰間把長衣折出的一圈鬆摺 */
  {const T=new Tex(4096,384,A1,.5);pat(T,4096,384,190,3);O.push(part(sheet(161,13,(u,v)=>{const th=u*360,a=v*Math.PI,p=H.pos(th,hy+.20-.070*v*1.5,.040+.040*Math.sin(a)+.004*folds(th,9,2)*Math.sin(a));return{p,w:one(BI.hip),o:[0,p[1],0],uv:[u,v]}}),tx(T,.5,.005,{hipx:1,lin:rgb1(B1)})))}
  sash(c,hy+.215,.026,W,{off:.048,h:.009,sheen:.5});bow(c,H.pos(0,hy+.215,.062),.055,W,{bone:BI.chest,tails:[[-.02,.12,.016],[.02,.12,.016]]});
  for(const[k,r,t1]of[[GN,.078,.94],['#ffd078',.083,.91],[A1,.089,.88]]){const l=k===A1;sleeveT(c,{W:l?1536:256,H:l?1536:256,col:k,sheen:.5,grad:l?[[0,A1],[1,A2]]:0,raw:!l,t1,r:t=>(m?r+.004:r-.010)+.004*t,dp:.30,at:.22,full:.55,wob:.008,lin:B1,paint:l?(T,w,h)=>pat(T,w,h,220,7):0})}
  /* 懸帶：胸前橫過、背後打結長垂 */
  sash(c,ny-.150,.042,R,{off:.052,h:.008,sheen:.8});bow(c,H.pos(180,ny-.150,.066),.075,R,{bone:BI.chest,tails:[[-.035,.42,.030],[.035,.42,.030]],tz:-.05});
  {const k=new Kit();k.at(M.I,H.pos(22,ny-.150,.064),q=>{q.c.add(Z.ball([0,-.045,0],[.030,.036,.013],16),'#8c4cb0');q.g.add(Z.tube([[-.010,-.010,.004],[0,-.018,.012],[.010,-.010,.004]],.004,{n:8}),GL);q.g.add(Z.ball([0,-.044,.012],[.010,.012,.004],10),GL)});O.push(...k.out(BI.chest))}
  /* 竹杖 */
  {const k=new Kit(),h=J.haL,x=h[0]+.022,z=h[2]+.034;k.g.add(rod([x,h[1]+.30,z],[x,h[1]-.62,z],.0095),ST);for(let i=0;i<5;i++)k.g.add(rod([x,h[1]+.28-i*.20,z],[x,h[1]+.272-i*.20,z],.0120),'#a87c3c');k.c.add(Z.tube([[x,h[1]+.24,z+.010],[x+.022,h[1]+.18,z+.014],[x+.018,h[1]+.10,z+.010]],.0042,{n:10}),R);O.push(...k.out(BI.haL))}
  O.cov=[7,15,.012];O.head=g=>{const k=new Kit(),T=new Tex(3072,1024,ST,.5);for(let i=0;i<150;i++)T.line(P(`M${i*20.5} 0V1024`),6,i%2?'#b48c4c':'#e0bc7c',{h:.6});for(let j=0;j<22;j++)T.line(P(`M0 ${j*48}H3072`),5,'#a87c3c',{h:.35});const L=[hat(g,[[.02,.258],[.40,.254],[.54,.232],[.58,.186],[.80,.165],[1.60,.125],[2.35,.078],[2.50,.060],[2.46,.054]],tx(T,.5,.008,{lin:rgb1('#e8cc94')}),{tilt:-6,hard:1})];L.push(edge(L[0],rowIx(65,33,29),.0052,'#8c5c2c',{nv:7,sheen:.3}));
    /* 垂紗：四片，前面掀開 */
    const mk=()=>{const Q=new Tex(1024,1024,W,.4);Q.grad([[0,W],[1,'#fff0dc']]);for(let i=0;i<64;i++)Q.line(P(`M${i*16} 0V1024`),2,'#f0dcc0',{h:.45});for(let i=0;i<7;i++)Q.at(90+i*146,820+(i%2)*90,i*40,1,t=>mp(t,56,i%2?'#f4b080':'#f8d8a0'));for(const x of[8,1016])Q.line(P(`M${x} 0V1024`),12,R,{h:.6});return tx(Q,.4,.003,{lin:rgb1(W)})};
    for(const[a0,a1,l]of[[40,116,.46],[118,181,.52],[179,242,.52],[244,320,.46]]){L.push(part(sheet(33,26,(u,v)=>{const a=mix(a0,a1,u)*D,r=.272+.010*folds(a/D,16,2)*(.2+v)-.018*v;return{p:[Math.sin(a)*r,1.552-l*v+.004,-.024+Math.cos(a)*r*1.08],w:one(A.body.HM),o:[0,1.5-l*v,-.02],uv:[u,v]}}),mk()));const e=L[L.length-1];for(const q of[0,32]){k.c.add(Z.tube([[Math.sin(mix(a0,a1,q/32)*D)*.275,1.552,-.024+Math.cos(mix(a0,a1,q/32)*D)*.297],[Math.sin(mix(a0,a1,q/32)*D)*.277,1.40,-.024+Math.cos(mix(a0,a1,q/32)*D)*.299]],.0034,{n:8}),R)}}
    for(const s of[-1,1])k.c.add(Z.tube([[s*.120,1.560,.030],[s*.108,1.450,.050],[s*.055,1.385,.090],[0,1.370,.100]],.0046,{n:22}),R);return hats(L,k)};
  return O}})
