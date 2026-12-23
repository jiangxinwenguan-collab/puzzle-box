/* ===== 14 雨過青瓷｜褙子（中國・宋代），普通 =====
   依據：直領對襟、衣長過膝、兩側開衩、窄袖；裡面抹胸配褶裙。全身只有素色和一道深色領緣。 */
({n:'雨過青瓷',leg:1,ds:.5,st:.7,sh:'leat',shc:'#8aa6a4',base:{},build(g){const c=tl(g),{ny,hy,m}=c,A1='#a9cfc6',W='#f3f1e6',E1='#5f8f8c';
  top(c,{id:'beizi',col:A1,grad:[[0,'#b4d8cf'],[1,A1]],v:.075,vw:.05,paint:(T,side)=>side(0,t=>{t.fill(P(`M-.026 ${ny+.05}L.026 ${ny+.05}L.030 ${hy-.2}L-.030 ${hy-.2}Z`),W,{s:.3});t.line(P(`M-.03 ${ny-.105}H.03`),.006,E1)})});
  placket(c,E1,.017,hy+.02,{x:.036});
  skirtT(c,{col:W,y0:hy+.10,y1:-.83,off:.008,hem:m?[.27,.24]:[.255,.23],fold:th=>knife(th,60)*.8,am:.010,fp:.6,nu:361,paint:(T,w,h)=>T.line(P(`M0 ${h-40}H${w}`),10,'#c9d8cf')});
  for(const q of[0,1])skirtT(c,{W:1024,col:A1,grad:[[0,A1],[1,'#93c0b8']],a0:q?98:7,a1:q?262:86,off:.026,off0:.012,y0:hy+.13,y1:-.50,hem:m?[.275,.25]:[.26,.24],fold:th=>folds(th,6,q),am:.011,nu:91,leg:.5,paint:(T,w,h)=>{T.line(P(`M0 ${h-16}H${w}`),14,E1);if(!q)T.line(P(`M8 0V${h}`),46,E1)}});
  skirtT(c,{W:1024,col:A1,grad:[[0,A1],[1,'#93c0b8']],a0:-86,a1:-7,off:.026,off0:.012,y0:hy+.13,y1:-.50,hem:m?[.275,.25]:[.26,.24],fold:th=>folds(th,6,3),am:.011,nu:91,leg:.5,paint:(T,w,h)=>{T.line(P(`M0 ${h-16}H${w}`),14,E1);T.line(P(`M${w-8} 0V${h}`),46,E1)}});
  sleeveT(c,{col:A1,grad:[[0,'#b4d8cf'],[1,'#93c0b8']],r:[m?.074:.061,.062],dp:.05,at:.4,full:.95,paint:(T,w,h)=>T.line(P(`M${w-22} 0V${h}`),40,E1)});
  c.O.head=g=>{const k=new Kit(),[mt,p]=onH(100,48,.030);k.at(mt,p,q=>{q.c.add(Z.tube([[0,-.05,0],[.004,.02,.004],[0,.075,.012]],.0042,{n:18}),'#7a5236');q.c.add(Z.ball([0,.082,.013],.010,12),'#8fd0c0')});return k};
  return c.O}})
