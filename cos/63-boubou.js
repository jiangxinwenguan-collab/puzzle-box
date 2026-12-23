/* ===== 63 碧海寬袍｜大寬袍 grand boubou（塞內加爾），史詩 =====
   依據：一大片光澤緹花布對折成的寬袍，兩側幾乎全開、從肩垂到腳；領口下大片盾形滿繡；裡面窄長裙；頭上高高纏起的頭巾 moussor。繡紋自創。 */
({n:'碧海寬袍',leg:1,ds:.4,st:.6,out:8,sh:'leat',shc:'#e0b24a',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,B='#1667b4',B2='#0c3f86',L_='#3f96dc',GO='#eab84e',W='#fffaf0',TQ='#4fd8d0';
  const dam=(t,s)=>t.at(0,0,0,s,q=>{for(let k=0;k<8;k++)q.at(0,0,k*45,1,z=>{z.fill(leafP(70,15),L_,{h:.42,s:1.3})});q.fill(circ(16),B2,{h:.4,s:1});q.line(circ(84),5,L_,{h:.42,s:1.3})});
  /* 盤繞繡：一層白一層金的迴旋帶 */
  const coil=(t,r,k=W)=>{t.goldF(circ(r),GO,r*.05);t.fill(circ(r*.86),B2,{h:.4,s:1});for(let i=0;i<8;i++)t.at(0,0,i*45,1,q=>{const d=P(`M0 ${-r*.18}C${r*.30} ${-r*.36} ${r*.26} ${-r*.74} 0 ${-r*.80}C${-r*.26} ${-r*.74} ${-r*.30} ${-r*.36} 0 ${-r*.18}Z`);q.fill(d,i%2?k:GO,{h:.75,s:1,m:i%2?0:1}).gold(d,r*.045,GL)});t.goldF(circ(r*.20),GL,r*.04)};
  const plait=(T,L,x,w)=>{/* 直的一條滿繡 */T.rect(x,0,w,L,B2,{s:1});for(const e of[.04,.96])T.gold(P(`M${x+w*e} 0V${L}`),w*.07,GL);for(let y=w*.45,i=0;y<L;y+=w*.72,i++)T.at(x+w/2,y,0,1,t=>{i%2?t.at(0,0,0,1,q=>{for(const s of[-1,1])q.gold(curl(w*.17,1.3,w*.20,s),w*.075,GL)}):coil(t,w*.32)})};
  top(c,{id:'bou',col:W,sheen:.8,v:.05,vw:.05,round:1,yoke:B});
  /* 裡裙 */
  skirtT(c,{W:2048,H:1024,col:B,sheen:1.2,grad:[[0,B],[1,B2]],y0:hy+.10,y1:-.825,off:.010,hem:m?[.235,.20]:[.228,.20],pw:.8,fold:th=>.3*folds(th,5,1),am:.010,leg:.95,lin:B2,paint:(T,w,h)=>{T.at(0,h,-90,1,t=>plait(t,w,20,170))}});
  /* 前後兩大片：上身＋下襬 */
  {const T=new Tex(4096,1536,B,1.3);T.grad([[0,'#2a7ccc'],[1,B]]);T.weave();rep(T,4096,1536,300,260,(t,i,j)=>dam(t,1.15));
   /* 胸前盾形滿繡 */T.at(2048,0,0,1,t=>{const d=k=>P(`M${-470*k} -40V${620*k}C${-430*k} ${900*k} ${-160*k} ${1020*k} 0 ${1230*k}C${160*k} ${1020*k} ${430*k} ${900*k} ${470*k} ${620*k}V-40Z`);t.fill(d(1),B2,{h:.45,s:1}).gold(d(1),24,GL);t.line(d(.92),16,W,{h:.8,s:1});t.gold(d(.85),9,GL);t.clip(d(.84),q=>{for(const[x,y,r]of[[0,330,130],[-250,420,96],[250,420,96],[-170,650,96],[170,650,96],[0,820,104],[-280,190,74],[280,190,74],[0,1000,50],[-320,640,46],[320,640,46],[0,560,60]])q.at(x,y,0,1,z=>coil(z,r,r>90?W:TQ));for(const s of[-1,1])for(const[x,y]of[[130,200],[150,520],[330,320],[90,960]])q.at(s*x,y,s*30,1,z=>z.gold(curl(40,1.4,60,s),17,GL))})});
   T.at(4096,0,0,1,t=>{});for(const x of[0,4096])T.at(x,260,0,1,t=>coil(t,150));
   O.push(part(bodice(g,th=>ny-.014-.040*Math.max(0,Math.cos(th*D))**4,()=>ny-.34,v=>.020+.040*v,{nu:161,nv:26}),tx(T,1.3,.006)));O.push(edge(O[O.length-1],rowIx(161,26,0),.008,GL,{nv:7}))}
  const nu=241,nv=52;skirtT(c,{W:4096,H:2048,col:B,sheen:1.3,bump:.006,grad:[[0,B],[1,B2]],y0:ny-.33,y1:-.80,off:.060,off0:.058,hem:m?[.42,.30]:[.41,.30],pw:.95,nu,nv,leg:.4,fold:th=>folds(th,9,2),am:.030,fp:.8,lin:B2,paint:(T,w,h)=>{rep(T,w,h-230,300,260,(t,i,j)=>dam(t,1.15));T.at(0,h,-90,1,t=>plait(t,w,14,210))}});
  O.push(edge(O[O.length-1],rowIx(nu,nv,nv-1),.007,GL,{nv:7}));
  sleeveT(c,{W:2048,H:2048,col:B,sheen:1.3,grad:[[0,'#2a7ccc'],[1,B2]],raw:1,t0:.02,t1:.80,r:t=>mix(m?.094:.080,m?.080:.070,t),dp:.60,at:.02,full:.4,wob:.024,wn:20,lin:B2,paint:(T,w,h)=>{rep(T,w-240,h,300,260,(t,i,j)=>dam(t,1.15));T.at(w-230,0,0,1,t=>plait(t,h,0,216))}});
  for(const q of O.slice(-2))O.push(edge(q,colIx(50,48),.0065,GL,{nv:7}));
  beads(c,[[.056,.034,.0080,[GL,'#ff8a4a']],[.078,.070,.0086,[GL,GL,TQ]]],{off:.036});bangle(c,.95,.036,.0055,GL,{n:3});
  O.head=g=>{const k=new Kit(),L=[];/* 高頭巾：一層層斜纏，前面打大結 */for(let i=0;i<8;i++){const r=[1.02,1.12,1.18,1.22,1.24,1.22,1.12,.90][i],y=.004+i*.024;L.push(hat(g,[[r*.82,y+.036],[r,y+.027],[r*1.03,y+.012],[r*.84,y-.006]],[B,L_,B,GO][i%4],{sheen:1.2,tilt:-14,roll:i%2?7:-7}))}L.push(hat(g,[[.02,.232],[.50,.228],[.86,.200]],B,{sheen:1.2,tilt:-14}));
    const[mt,p]=onH(26,58,.060);k.at(mt,p,q=>{for(const[a,l,cc]of[[-46,.100,L_],[0,.118,B],[44,.100,L_]])q.c.add(Z.mv(Z.puff([[-.012,0],[-.040,l*.6],[-.022,l*.96],[0,l*.84],[.022,l],[.040,l*.6],[.012,0]],.013),Z.mm(Z.rz(-a),Z.rx(-10)),[0,0,.004]),cc);q.g.add(flat(Z.star(.026,.62,10),.008),GL);q.gem([0,0,.010],.012,TQ,GL)});for(const s of[-1,1]){const e=onH(s*84,-8,.022)[1];k.g.add(torus([e[0],e[1]-.016,e[2]],.021,.005),GL)}return hats(L,k)};
  return O}})
