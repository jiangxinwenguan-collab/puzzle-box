/* ===== 157 足球前鋒｜職業，普通 ===== 直條球衣、短褲、長襪護脛與釘鞋，腳邊一顆球。隊徽（閃電）自創，無任何贊助與真實球隊。 */
({n:'足球前鋒',st:.75,ds:.8,out:4,sh:'snea',shc:'#f8d040',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,R='#d83040',W='#fdfcf8',N='#1c2850',Y='#f8d040';
  const bolt=(t,r)=>{t.fill(P(`M0 ${-r}L${r*.8} ${-r*.6}V${r*.2}Q${r*.7} ${r*.8} 0 ${r}Q${-r*.7} ${r*.8} ${-r*.8} ${r*.2}V${-r*.6}Z`),N,{h:.6});t.fill(P(`M${r*.1} ${-r*.6}L${-r*.36} ${r*.12}H${-r*.02}L${-r*.14} ${r*.66}L${r*.40} ${-r*.12}H${r*.06}Z`),Y,{h:.75})};
  const ten=(t,h,k)=>{t.line(P(`M${-h*.42} ${-h*.30}L${-h*.24} ${-h*.44}V${h*.46}`),h*.17,k,{h:.55});t.line(P(`M${h*.24} ${-h*.42}C${h*.52} ${-h*.42} ${h*.52} ${h*.42} ${h*.24} ${h*.42}C${-h*.04} ${h*.42} ${-h*.04} ${-h*.42} ${h*.24} ${-h*.42}Z`),h*.16,k,{h:.55})};
  pants(c,{shape:'b_legg',col:N});
  hose(c,(()=>{const T=new Tex(1024,1024,R,.2);for(let y=0;y<1024;y+=22)T.line(P(`M0 ${y}H1024`),5,'#a81c30',{h:.3});for(const y of[50,120])T.rect(0,y,1024,40,W,{h:.5});return tx(T,.2,.005)})(),{a1:.90,fat:.008});
  /* 短褲 */
  legT(c,{W:1024,H:768,col:W,sheen:.35,t1:.40,r:t=>.056+.012*t,wob:0,lin:W,paint:(T,w,h)=>{for(const x of[w*.25-30,w*.75-30])T.rect(x,0,60,h,R,{h:.45});T.rect(0,h-36,w,36,N,{h:.5})}});
  top(c,{id:'soc',col:W,sheen:.35,v:.055,hem:hy-.02,yoke:W,paint:(T,side)=>{for(const b of[0,1])side(b,t=>{for(let i=-3;i<=3;i++)t.fill(P(`M${i*.066-.0165} ${ny+.1}H${i*.066+.0165}V${hy-.1}H${i*.066-.0165}Z`),R,{h:.35});if(b)t.at(0,ny-.215,0,[S_,-S_],q=>{q.fill(P('M-120 -105H120V105H-120Z'),W,{h:.4});ten(q,170,N)});else{t.at(.058,ny-.125,0,[S_,-S_],q=>bolt(q,36));t.at(0,ny-.25,0,[S_,-S_],q=>{q.fill(P('M-62 -52H62V52H-62Z'),W,{h:.4});ten(q,82,N)})}})}});
  {const T=new Tex(3072,512,W,.35);for(let i=0;i<14;i++)T.rect(i*219+55,0,110,512,R,{h:.35});T.rect(0,470,3072,42,N,{h:.5});O.push(part(skirt(g,{y0:hy+.13,y1:hy-.09,a0:0,a1:360,off:.020,hem:m?[.205,.178]:[.215,.195],pw:.6,nu:121,nv:14,leg:.9,fold:th=>.5*folds(th,9,3),am:.008}),tx(T,.35,.004,{hipx:1,lin:rgb1(W)})))}
  sleeveT(c,{W:768,H:512,col:R,sheen:.35,t1:.40,r:t=>(m?.084:.070)+.020*t,wob:.008,wn:14,lin:R,paint:(T,w,h)=>{T.rect(w-70,0,70,h,W,{h:.5});T.rect(w-30,0,30,h,N,{h:.55})}});
  collar(c,(()=>{const T=new Tex(1024,128,N,.3);T.line(P('M0 100H1024'),14,W);return tx(T,.3,.004)})(),{l:.050,s:.018,b:.016,off:.017});
  armB(c,.40,.47,m?.058:.049,Y,{side:1});for(const q of[.93])bangle(c,q,m?.050:.043,.012,W);
  /* 釘鞋鞋帶與球 */
  {const k=new Kit();const y=-.75,b=[.27,y,.20],R_=.105;k.c.add(Z.ball(b,R_,30),W);const ph=(1+Math.sqrt(5))/2,V12=[];for(const s of[-1,1])for(const t of[-1,1]){V12.push([0,s,t*ph],[s,t*ph,0],[t*ph,0,s])}for(const v of V12){const n=V.nz(v),u=V.nz(V.cr(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),w=V.cr(n,u);k.c.add(Z.grid(6,4,(a,e)=>{const t=a*TAU,q=.036*e,p=V.nz([n[0]*R_+u[0]*Math.sin(t)*q+w[0]*Math.cos(t)*q,n[1]*R_+u[1]*Math.sin(t)*q+w[1]*Math.cos(t)*q,n[2]*R_+u[2]*Math.sin(t)*q+w[2]*Math.cos(t)*q]);return V.add(b,p,R_*1.006)},1),N)}O.push(...k.out(SK))}
  O.head=g=>{const k=new Kit(),r=[];for(let i=0;i<=60;i++)r.push(onH(i*6-180,38+5*Math.cos((i*6-180)*D),.010)[1]);k.c.add(Z.tube(r,.0075,{n:120}),R);k.c.add(Z.tube(r.map(p=>[p[0]*1.008,p[1]+.011,p[2]]),.0050,{n:120}),W);return hats([],k)};
  return O}})
