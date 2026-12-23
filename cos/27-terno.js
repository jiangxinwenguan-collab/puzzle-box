/* ===== 27 蝶袖鳳梨紗｜Terno（菲律賓），普通 =====
   依據：高聳有褶、貼著肩膀立起的蝶袖；由上衣 camisa、肩巾 pañuelo、長裙 saya 演變成連身。淡色素紗，小白花。 */
({n:'蝶袖鳳梨紗',leg:1,st:.6,ds:.4,sh:'leat',shc:'#d8c3a0',base:{},build(g){const c=tl(g),{ny,hy,m,J}=c,A1='#f7edd6',S='#e9b8a4';
  top(c,{shape:'t_tee',id:'terno',col:A1,v:.10,vw:.085,round:1,paint:T=>rep(T,3072,1200,190,160,t=>bud(t,16,'#ffffff','#f0d890'))});
  skirtT(c,{H:1024,col:S,grad:[[0,'#efc6b4'],[1,S]],y0:hy+.12,y1:-.83,off:.010,hem:[.40,.38],pw:1.1,fold:th=>folds(th,10,3),am:.026,lin:'#f6ded2',paint:(T,w,h)=>{rep(T,w,h-150,256,210,t=>bud(t,24,'#fff4ea','#f0c870'));T.line(P(`M0 ${h-60}H${w}`),14,'#fff4ea');T.line(P(`M0 ${h-24}H${w}`),8,'#fff4ea')}});
  /* 蝶袖 */
  const T=new Tex(1024,512,A1,.5);T.grad([[0,'#fffaf0'],[1,'#ecdcb8']]);for(let x=0;x<1024;x+=64)T.line(P(`M${x} 0L${x} 512`),5,'#e2d0a6',{h:.6});T.line(P('M0 12H1024'),16,'#d9b98a');const Q=tx(T,.5,.003,{lin:rgb1('#f3e6c8')});
  for(const s of[1,-1]){const U=J.uaL;c.O.push(part(sheet(65,12,(u,v)=>{const a=(u*2-1)*112*D,h=.125*Math.cos(a*.72)**.8,pl=.0045*Math.cos(u*32*Math.PI)*ss(0,.4,v);return{p:[s*(U[0]*.86+.012+.098*v**.8+pl),U[1]-.012+Math.cos(a)*(.066+h*v),U[2]-.004+Math.sin(a)*(.072+.060*v)],w:[s>0?c.BI.clL:c.BI.clR,s>0?c.BI.uaL:c.BI.uaR,0,200,55,0],o:[s*.10,U[1],U[2]],uv:[u,1-v]}}),Object.assign({},Q)))}
  /* 肩巾：披在領口、前面用別針收住 */
  cross(c,[['#fffaf0',.080,-.020]],{deep:.175,off:.022});buttons(c,[[0,ny-.205]],.014,'#e8a090',{off:.034});sash(c,hy+.125,.040,'#c98a78',{off:.018});
  c.O.head=g=>{const k=new Kit(),[mt,p]=onH(60,36,.032);k.at(mt,p,q=>{for(const[x,y]of[[0,0],[.024,-.018],[-.018,-.020]]){for(let i=0;i<5;i++)q.c.add(Z.mv(Z.puff([[0,0],[.008,.010],[0,.019],[-.008,.010]],.003,[0,.01]),Z.mm(Z.rz(i*72),Z.rx(18)),[x,y,0]),'#fffdf6');q.c.add(Z.ball([x,y,.005],.0038,8),'#f0c860')}});return k};
  return c.O}})
