/* ===== 21 杏花春水｜韓服（韓國），普通 =====
   依據：短上衣 저고리（白色領襯、胸前單邊打結的長帶）配高腰蓬裙 치마。袖口、領子換色，不放金箔。 */
({n:'杏花春水',leg:1,ds:.5,st:.7,sh:'snea',shc:'#f4efe6',base:{},build(g){const c=tl(g),{ny,hy,m,H}=c,Y='#f8dfa6',P1='#f0a2a8',R='#c4485c';
  top(c,{id:'hanb',col:Y,grad:[[0,'#fbe8bb'],[1,Y]],v:.105});
  skirtT(c,{col:P1,grad:[[0,'#e88e98'],[1,'#f7bcbc']],y0:ny-.235,y1:-.835,off:.020,off0:.012,hem:m?[.40,.38]:[.42,.40],bell:.055,pw:.72,fold:th=>folds(th,17,2),am:.020,fp:.45,nu:241,nv:40,leg:.5,paint:(T,w,h)=>{T.line(P(`M0 ${h-14}H${w}`),12,'#fff0ea')}});
  O_short(c);
  function O_short(c){const T=new Tex(1024,256,Y,.4);T.grad([[0,'#fbe8bb'],[1,Y]]);T.weave();c.O.push(part(bodice(g,ny-.13,th=>ny-.262+.022*Math.cos(th*D*2),th=>.036,{nv:12}),tx(T,.4,.003,{lin:rgb1('#fff3d8')})))}
  cross(c,[[R,.040,0],['#fffaf0',.017,.020]],{deep:.180,off:.020});
  sleeveT(c,{col:Y,grad:[[0,'#fbe8bb'],[1,'#f4d594']],r:[m?.074:.062,.052],dp:.085,shape:t=>ss(.25,.6,t)*(1-ss(.72,1,t)),paint:(T,w,h)=>{T.rect(w-120,0,120,h,R);T.rect(w-34,0,34,h,'#fffaf0')}});
  const p=H.at(-.030,ny-.195,.050);bow(c,p,.075,R,{one:1,tails:[[-.012,.40,.034],[.030,.34,.034]],tz:.235,hipx:1});
  c.O.head=g=>{const k=new Kit();K_flower(k);return k};
  function K_flower(k){const[mt,p]=onH(58,34,.032);k.at(mt,p,q=>{for(let i=0;i<5;i++)q.c.add(Z.mv(Z.puff([[0,0],[.011,.010],[.009,.022],[0,.026],[-.009,.022],[-.011,.010]],.003,[0,.012]),Z.mm(Z.rz(i*72),Z.rx(20)),[0,0,0]),'#fbd0cc');q.c.add(Z.ball([0,0,.006],.006,10),'#f2c04a')})}
  return c.O}})
