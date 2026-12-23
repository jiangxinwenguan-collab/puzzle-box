/* ===== 25 茉莉晨光｜泰國長袖絲上衣＋筒裙，稀有 =====
   依據：現代泰國正式服飾裡的長袖款：絲質上衣、前面開襟一排釦、配長及腳踝的織邊筒裙（sin）。色線織紋，不用金線。 */
({n:'茉莉晨光',leg:1,st:.45,ds:.3,sh:'leat',shc:'#caa45c',base:{},build(g){const c=tl(g),{ny,hy,m,H}=c,A1='#f3ead2',P1='#7a4a8c',P2='#52306a',Y='#eec96a';
  const dia=(t,s,a,b)=>{for(const[k,q]of[[1,a],[.66,b],[.32,a]])t.fill(P(`M0 ${-s*k}L${s*.72*k} 0L0 ${s*k}L${-s*.72*k} 0Z`),q,{h:.4+.12*(1-k)})};
  top(c,{id:'thai',col:A1,sheen:.9,grad:[[0,'#f8f1de'],[1,'#e9dcbc']],paint:(T,side)=>{rep(T,3072,1200,96,84,t=>dia(t,13,'#e2cf9f','#f8f1de'));side(0,t=>{t.line(P(`M0 ${ny}V${hy-.2}`),.036,'#e6d5aa',{h:.55});for(const s of[-1,1])for(let i=0;i<4;i++)t.at(s*.085,ny-.13-i*.028,s*(20-i*8),S_,q=>q.at(0,0,180,1,z=>sprig(z,60-i*8,'#7d9a68','#ffffff','#f0c860',{single:1})))})}});
  c.O.push(part(stand(g,{h:.036,r:1.28,gap:8,y:-.030}),plain(.8,{col1:'#e6d5aa'})));
  skirtT(c,{W:1024,H:512,col:A1,sheen:.9,grad:[[0,'#e9dcbc'],[1,'#e4d5b0']],y0:hy+.14,y1:hy-.085,off:.026,off0:.008,hem:m?[.215,.185]:[.215,.19],fold:()=>0,am:0,nv:14,a0:4,a1:356,lin:'#c9b684',paint:(T,w,h)=>{rep(T,w,h,64,72,t=>dia(t,11,'#d8c592','#f3ead2'));T.line(P(`M0 ${h-14}H${w}`),16,'#cdb67c')}});
  skirtT(c,{H:1536,col:P1,sheen:.9,grad:[[0,P1],[.6,P1],[1,P2]],y0:hy+.10,y1:-.81,off:.010,hem:m?[.225,.185]:[.215,.18],pw:.7,fold:th=>-1.5*Math.exp(-(((th-14)/4)**2))+.2*folds(th,4,1),am:.013,leg:.9,lin:'#c9a0d8',paint:(T,w,h)=>{for(let y=60;y<900;y+=60)T.line(P(`M0 ${y}H${w}`),4,'#8f5ca2');rep(T,w,960,128,120,t=>dia(t,22,'#b98acb','#6a3e7c'));T.rect(0,1010,w,430,P2);for(const y of[1010,1040,1400,1440])T.line(P(`M0 ${y}H${w}`),y===1010||y===1440?12:6,Y,{h:.7});for(let x=64,i=0;x<w;x+=128,i++){T.at(x,1220,0,1,t=>{dia(t,150,'#d8597c',P2);dia(t,96,Y,'#3f8f8a');dia(t,40,'#fff2cf','#d8597c')});T.at(x+64,1110,0,1,t=>dia(t,50,'#3f8f8a',Y));T.at(x+64,1330,0,1,t=>dia(t,50,'#3f8f8a',Y))}}});
  sleeveT(c,{col:A1,sheen:.9,grad:[[0,'#f8f1de'],[1,'#e9dcbc']],r:[m?.079:.067,.046],wob:.004,lin:'#c9b684',paint:(T,w,h)=>{rep(T,w,h,96,84,t=>dia(t,15,'#e2cf9f','#f8f1de'));T.rect(w-74,0,74,h,'#dcc894')}});
  buttons(c,[0,1,2,3,4].map(i=>[0,ny-.075-i*.072]),.0085,'#b8863c',{off:.018});
  c.O.head=g=>{const k=new Kit();for(let i=0;i<9;i++){const[mt,p]=onH(40+i*9,44-i*5,.030);k.c.add(Z.ball(p,[.0105,.0125,.0105],10),i%3===2?'#f6c8d4':'#fffdf4')}return k};
  return c.O}})
