/* 荷官制服（只拿來算圖，不在衣櫃裡）：白襯衫或黑襯衫、滾邊背心、領結、袖箍、名牌。CO＝配色，由 bake.js 代入 */
({n:'荷官',st:1.0,ds:.7,out:4,sh:'leat',shc:'#1c1820',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,C=CO,W=C.shirt,V1=C.vest,V2=C.vest2,GO='#d8a850';
  pants(c,{shape:'b_legg',col:'#22202a'});
  top(c,{id:'dlr'+C.id,col:W,sheen:.35,hem:hy+.02,yoke:V1,paint:(T,side)=>{side(0,t=>{t.fill(P(`M-.017 ${ny+.05}H.017V${hy}H-.017Z`),C.placket,{h:.56})})}});
  {const nu=121,nv=26,T=new Tex(4096,1024,V1,.5);if(C.stripe)for(let i=0;i<64;i++)T.rect(i*64,0,5,1024,C.stripe,{h:.5});else rep(T,4096,1024,72,72,t=>t.line(P('M36 20L50 36L36 52L22 36Z'),3,V2,{h:.5}));for(const x of[620,3476]){T.rect(x-150,640,300,44,V2,{h:.6});T.line(P(`M${x-150} 640H${x+150}`),6,GO,{h:.7})}
   const q=part(bodice(g,th=>{const f=Math.max(0,Math.cos(th*D));return ny-.030-.190*f**4},th=>hy+.015-.030*Math.max(0,Math.cos(th*D))**6,v=>.020+.004*v,{a0:1.5,a1:358.5,nu,nv}),tx(T,.6,.005,{lin:rgb1(V2)}));O.push(q);O.push(edge(q,rowIx(nu,nv,0),.0050,GO,{nv:7,sheen:.8}));buttons(c,[0,1,2,3].map(i=>[.004,ny-.245-i*.040]),.0078,GO,{metal:1,off:.030})}
  for(const s of[-1,1])O.push(part(ribbon([H.pos(s*150,ny+.022,.004),H.pos(s*90,ny+.022,.006),H.pos(s*40,ny+.002,.012),H.at(s*.034,ny-.060,.024)],t=>.026+.012*t,t=>[s*(1-t),.5,.3+t],q=>H.near(...q),{n:30,nv:5}),plain(.3,{col1:W})));
  bow(c,H.at(0,ny-.046,.038),.064,C.bow,{});
  sleeveT(c,{W:512,H:512,col:W,sheen:.35,t1:.93,r:t=>(m?.072:.060)-.014*t+.022*(1-ss(.04,.26,t)),wob:.008,wn:12,lin:W,paint:(T,w,h)=>{T.rect(w*.88,0,w*.12,h,C.cuff,{h:.58});T.line(P(`M${w*.88} 0V${h}`),5,C.placket,{h:.4})}});armB(c,.30,.335,m?.085:.073,GO,{sheen:.9});
  {const k=new Kit();k.at(M.I,H.at(.090,ny-.165,.040),q=>{q.g.add(Z.ext([[-.030,-.010],[.030,-.010],[.030,.010],[-.030,.010]],.004),GO);q.c.add(Z.mv(Z.ext([[-.026,-.007],[.026,-.007],[.026,.007],[-.026,.007]],.004),M.I,[0,0,.0016]),'#fbf6e8');for(const i of[-1,0,1])q.c.add(Z.mv(Z.ball([0,0,0],[.0035,.0035,.002],8),M.I,[i*.012,0,.005]),V1)});O.push(...k.out(BI.chest))}
  return O}})
