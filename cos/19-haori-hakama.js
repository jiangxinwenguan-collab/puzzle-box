/* ===== 19 松間月｜羽織袴（日本），稀有 =====
   依據：袴前面五道深褶、後面兩道，腰上前後各兩條帶子、結在前面；外罩羽織，胸前白色繫繩。家紋不放。松與月用色線繡在背後和下襬。 */
({n:'松間月',leg:.6,st:.7,out:5,sh:'snea',shc:'#fbf8f0',zori:['#2c2f36','#c8b48a'],base:{},build(g){const c=tl(g),{ny,hy,m,H}=c,K='#2d3a4c',I='#8f9aa6',W='#f7f3e8',GN='#5f8f6c';
  const pine=(t,s)=>t.at(0,0,0,s,q=>{for(let i=-6;i<7;i++)q.at(0,0,i*13,1,z=>z.line(P('M0 0V-44'),4,i%2?GN:'#86b48c',{h:.62}));q.fill(circ(7),'#8a6a44',{h:.6})});
  const pines=(t,s)=>t.at(0,0,0,s,q=>{q.line(P('M-130 60C-60 30 0 60 60 10C90 -14 120 -10 150 -40'),9,'#8a6a44',{h:.6});for(const[x,y]of[[-110,40],[-50,22],[10,30],[64,-8],[130,-44],[-20,60]])q.at(x,y,0,1,z=>pine(z,1))});
  top(c,{id:'kim',col:I,v:.115,arm:1,paint:(T,side)=>{for(const b of[0,1])side(b,t=>{for(const s of[-1,1])t.fill(P(`M${s*(b?0:.088)} ${ny+.1}H${s*.4}V${hy+.2}H${s*(b?0:.10)}Z`),K,{s:.7})})}});cross(c,[[W,.036,.016],[I,.050,-.008]],{deep:.24});
  skirtT(c,{W:4096,H:1024,col:'#6d7683',y0:hy+.17,y1:-.825,off:.016,hem:m?[.34,.27]:[.32,.26],pw:.8,nu:361,fold:th=>{const a=((th+180)%360+360)%360-180,f=[0,14,28,-14,-28],b=[172,-172];let v=0;for(const q of f)v-=Math.exp(-(((a-q)/2.2)**2))*1.4;for(const q of b)v-=Math.exp(-(((a-q)/2.6)**2))*1.4;return v+.25*folds(th,5,1)},am:.020,fp:.3,leg:.9,lin:'#4a5360',paint:(T,w,h)=>{for(let x=0;x<w;x+=26)T.rect(x,0,9,h,'#525b69')}});
  /* 羽織：前開、長到大腿中間 */
  const hem=(T,w,h,n)=>{for(let i=0;i<n;i++)T.at((i+.5)*w/n,h-170,0,1.15,t=>pines(t,1))};
  skirtT(c,{col:K,sheen:.7,H:1024,y0:hy+.30,y1:-.34,a0:14,a1:346,off:.040,off0:.034,hem:m?[.32,.27]:[.30,.255],pw:.8,fold:th=>folds(th,7,5),am:.014,leg:.6,lin:'#b9c3cc',paint:(T,w,h)=>hem(T,w,h,6)});
  {const T=new Tex(2048,1024,K,.7);T.weave();T.at(1024,420,0,1,t=>{t.fill(circ(150,40,-60),'#e9e2c6',{h:.56,s:1});t.at(0,60,0,1.6,q=>pines(q,1))});c.O.push(part(bodice(g,th=>ny+.004-.02*Math.abs(Math.sin(th*D)),()=>hy+.28,.034,{a0:32,a1:328,nu:121,nv:24}),tx(T,.7,.004,{lin:rgb1('#b9c3cc')})))}
  placket(c,'#26313f',.040,-.02,{x:.075,off:.042});
  sleeveT(c,{H:1024,col:K,sheen:.7,r:[m?.094:.080,m?.090:.076],dp:.38,at:.24,full:.36,t0:.02,t1:.95,lin:'#b9c3cc',paint:(T,w,h)=>{T.at(620,780,-20,1.3,t=>pines(t,1))}});
  /* 袴帶與羽織繫繩 */
  sash(c,hy+.165,.034,'#5b6472',{off:.026});for(const x of[-.022,.022])drop(c,x,hy+.16,hy-.14,.026,'#5b6472',{off:.040,out:.05,dx:x*.4});
  {const k=new Kit(),y=ny-.235,z=H.pos(0,y,.052)[2];for(const s of[-1,1]){k.c.add(Z.tube([[s*.078,y+.006,z-.022],[s*.04,y-.018,z],[0,y-.006,z+.006]],.0052,{n:18}),W);k.c.add(Z.tube([[s*.006,y-.01,z+.006],[s*.018,y-.05,z+.008],[s*.014,y-.095,z+.004]],.0048,{n:14}),W)}k.c.add(Z.ball([0,y-.008,z+.008],[.013,.012,.010],12),W);c.O.push(...k.out(c.BI.chest))}
  return c.O}})
