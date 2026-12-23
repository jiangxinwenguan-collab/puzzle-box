/* ===== 39 紅裙響板｜佛朗明哥舞裙（西班牙・安達魯西亞），稀有 =====
   依據：上身到大腿貼身，往下一層一層荷葉邊到腳踝，袖口也有荷葉邊；水玉點最有名；肩披有長流蘇的馬尼拉披巾，髮髻插花。披巾用色線繡花。 */
({n:'紅裙響板',leg:1,st:.6,ds:.4,out:6,sh:'leat',shc:'#1e1a20',base:{},build(g){const c=tl(g),{ny,hy,m,H,J}=c,R='#c8202e',R2='#9a1424',W='#fdf6ee',K='#201a22';
  const dot=(T,w,h,s)=>rep(T,w,h,110*s,96*s,t=>t.fill(circ(21*s),W,{h:.4}));
  top(c,{shape:'t_tee',id:'flam',col:R,sheen:.7,v:.15,vw:.10,round:1,paint:T=>dot(T,3072,1200,.55)});
  skirtT(c,{H:768,col:R,sheen:.7,grad:[[0,R],[1,R2]],y0:hy+.16,y1:-.36,off:.008,hem:m?[.235,.205]:[.235,.21],pw:.75,fold:th=>.3*folds(th,5,1),am:.006,lin:R2,paint:(T,w,h)=>dot(T,w,h,1)});
  /* 荷葉邊：五層，前高後低 */
  const T=new Tex(4096,384,R,.7);T.grad([[0,R2],[.3,R],[1,'#d83040']]);dot(T,4096,330,.85);T.rect(0,338,4096,46,W);const Q=tx(T,.7,.003,{lin:rgb1('#8a1020'),hipx:1});
  for(let l=0;l<5;l++){const y=-.20-l*.128,r0=.205+l*.022,r1=r0+.085+l*.012,sd_=l*1.7;c.O.push(part(sheet(301,12,(u,v)=>{const th=u*360-180,a=th*D,up=.050*Math.cos(a)*(1-l*.22),ru=Math.sin(a*26+sd_)*.55+Math.sin(a*41+sd_*2)*.35,rr=mix(r0,r1,v**.75)*(1/Math.hypot(Math.sin(a),Math.cos(a)*1.10))+ru*.022*v,yy=Math.max(-.852,y+up-v*.158+ru*.010*v);const k=.35;return{p:[Math.sin(a)*rr,yy,H.cz+Math.cos(a)*rr],w:[SK,c.BI.ulL,c.BI.ulR,255*(1-k),255*k*ss(-.1,.1,Math.sin(a)*rr),255*k*(1-ss(-.1,.1,Math.sin(a)*rr))],ao:.80+.2*cl(ru*.5+.6),uv:[u,v]}}),Object.assign({},Q)))}
  for(const s of[1,-1]){const B=J[s>0?'uaL':'uaR'],E=J[s>0?'laL':'laR'],d=V.nz(V.sub(E,B)),n1=V.nz(V.cr(d,[0,0,1])),n2=V.cr(d,n1),b=s>0?c.BI.ubL:c.BI.ubR;for(let l=0;l<2;l++)c.O.push(part(sheet(97,9,(u,v)=>{const a=u*TAU,q=V.add(B,d,.125+l*.055+v*.080),ru=Math.sin(a*11+l*2),r=(m?.074:.062)+.050*v**.8+ru*.010*v;return{p:V.add(V.add(q,n1,Math.cos(a)*r),n2,Math.sin(a)*r),w:one(b),o:q,ao:.85+.15*ru,uv:[u*.4,v]}}),Object.assign({},Q)))}
  /* 馬尼拉披巾：黑底大花、長流蘇 */
  {const M_=new Tex(3072,768,K,.9);const cols=[['#f2c14a','#fff0c0'],['#f08a9c','#ffe4e4'],['#8ad0c0','#e8fff6'],['#f4efe2','#f2c14a']];for(let i=0;i<14;i++){const x=110+i*220,y=300+(i%2?90:-40);M_.at(x,y,i*40,1,t=>{for(const r of[40,160,280])t.at(0,0,r,1,q=>q.fill(leafP(120,24),'#4f9a6c',{h:.6}));bud(t,86,cols[i%4][0],cols[i%4][1],8);bud(t,48,cols[i%4][1],cols[i%4][0],7)})}M_.line(P('M0 640H3072'),12,'#f2c14a',{h:.7});for(let x=4;x<3072;x+=12)M_.cut(P(`M${x} 660h5V768h-5Z`));
   c.O.push(part(mantle(g,{a0:38,a1:322,y1:ny-.34,up:-.022,sw:1.10,fl:.03,nu:161,nv:30,fold:th=>folds(th,9,1),am:.012,cl:.85}),tx(M_,.9,.004,{lin:rgb1('#4a3a44')})));
   const f=new Tex(2048,256,K,.8);for(let x=0;x<2048;x+=16)f.line(P(`M${x} 0V256`),6,x%32?'#352b38':'#120e14');const F=tx(f,.8,.004);c.O.push(part(mantle(g,{a0:38,a1:322,y1:ny-.52,up:-.018,sw:1.115,fl:.07,nu:161,nv:36,fold:th=>folds(th,9,1),am:.016,cl:.85,hole:(i,j)=>j<22||i%4===3,uv:(u,v)=>[u,cl((v-.6)*2.5)]}),F))}
  {const k=new Kit(),p=H.at(0,ny-.205,.045);bow(c,p,.0001,R);}
  beads(c,[[.052,.042,.0062,'#c8202e']],{off:.008});
  c.O.head=g=>{const k=new Kit();hairFlower(k,34,52,.052,['#d8202e','#ec4450','#ff8a80'],.036);k.g.o.length=0;for(const s of[-1,1]){const[,p]=onH(s*80,-14,.020);k.j.add(Z.mv(Z.ring([0,0,0],[1,0,0],.017,.0032),M.I,[p[0]+s*.008,p[1]-.034,p[2]+.02]),'#c8202e')}return k};
  return c.O}})
