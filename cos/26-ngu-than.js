/* ===== 26 荷風五身｜五身襖（越南・阮朝），稀有 =====
   依據：前後各兩幅相縫、裡面再藏一幅小襟，共五幅；立領、五顆釦在右側，兩側開衩、比現代長衫寬鬆而短；配長褲與纏頭巾 khăn vấn。繡荷花。 */
({n:'荷風五身',st:.8,ds:.7,out:4,sh:'snea',shc:'#b8894e',base:{},build(g){const c=tl(g),{ny,hy,m}=c,B='#2f7d78',B2='#1f5a5a',PK='#f4a9b8',W='#fbf4ec';
  const lotus=(t,r)=>{for(const[a,k]of[[-62,.86],[62,.86],[-34,1],[34,1],[0,1.05]])t.at(0,0,a,1,q=>{q.fill(leafP(r*k,r*.30),PK,{h:.62});q.line(leafP(r*k,r*.30),r*.03,'#d8708c',{h:.7})});t.fill(circ(r*.15,0,-r*.12),'#f2d06a',{h:.7})};
  const spray=(t,s)=>t.at(0,0,0,s,q=>{q.line(P('M0 200C-10 120 14 60 0 10'),7,'#8fc4a0',{h:.6});q.line(P('M10 210C50 150 70 120 84 90'),6,'#8fc4a0',{h:.6});lotus(q,72);q.fill(P('M-150 130C-130 70 -30 80 -8 134C-50 170 -120 168 -150 130Z'),'#4fa38a',{h:.56});for(let i=0;i<6;i++)q.line(P(`M-78 128L${-140+i*24} ${94+Math.abs(i-2.5)*6}`),3,'#9ad4b4');q.at(86,78,16,.55,z=>lotus(z,64))});
  pants(c,{col:W});top(c,{id:'ngu',col:B,sheen:.8,grad:[[0,'#378c86'],[1,B]],paint:(T,side)=>{side(0,t=>{t.line(P(`M0 ${ny+.02}C-.02 ${ny-.09} -.07 ${ny-.11} -.128 ${ny-.16}L-.165 ${hy-.2}`),.010,B2,{h:.7});t.at(.080,ny-.26,0,S_*.62,q=>q.at(0,0,180,[-1,1],z=>spray(z,1)))});for(const b of[0,1])side(b,t=>t.line(P(`M0 ${b?ny:ny-.12}V${hy-.2}`),.003,B2))}});
  c.O.push(part(stand(g,{h:.058,r:1.26,gap:4,y:-.040}),plain(.8,{col1:B2})));
  for(const q of[0,180])skirtT(c,{W:1024,H:1024,col:B,sheen:.8,grad:[[0,B],[1,B2]],a0:q-86,a1:q+86,y0:hy+.14,y1:-.44,off:.022,off0:.008,hem:m?[.27,.235]:[.26,.23],pw:.8,nu:91,fold:th=>folds(th,5,q),am:.010,leg:.75,lin:PK,paint:(T,w,h)=>{T.at(w*.60,h-330,0,[1.35,1.25],t=>spray(t,1));T.at(w*.22,h-250,0,[1,.95],t=>spray(t,.9));T.line(P(`M8 0V${h-10}H${w-8}V0`),20,'#d6a85c',{h:.66});T.line(P(`M${w/2} 0V${h}`),3,B2)}});
  sleeveT(c,{col:B,sheen:.8,grad:[[0,'#378c86'],[1,B2]],r:[m?.078:.066,.060],dp:.07,at:.4,full:.98,lin:W,paint:(T,w,h)=>{T.at(700,560,0,[1.1,.9],t=>spray(t,1));T.line(P(`M${w-14} 0V${h}`),22,'#d6a85c',{h:.66})}});
  buttons(c,[[-.014,ny-.055],[-.075,ny-.118],[-.128,ny-.172],[-.147,ny-.27],[-.155,ny-.37]],.0088,'#e3bb68',{off:.017});
  c.O.cov=[4,12,.010];c.O.head=g=>{const k=new Kit(),L=[];for(let i=0;i<4;i++)L.push(hat(g,[[.98+i*.02,.062+i*.012],[1.10+i*.035,.056+i*.014],[1.13+i*.035,.040+i*.013],[1.04+i*.02,.026+i*.011]],i%2?B2:'#2a6f6c',{sheen:.8,tilt:-14}));return hats(L,k)};
  return c.O}})
