/* ===== 1 織金花月｜明制立領襖＋馬面裙（中國・明代） =====
   依據：馬面裙前後裙門平整、兩側打褶、兩片交疊；膝與裙腳各一道織金橫襴。上衣立領、對襟金屬扣、琵琶袖。 */
({n:'織金花月',leg:1,ds:.4,st:.6,sh:'leat',shc:'#7a2036',base:{hd:0},build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],bot=hy-.86+.0,m=g==='m';
  const R1='#a8283e',R2='#7c1830';
  const roseT=(T,x,y,s,r)=>T.at(x,y,r,s,t=>{for(const[a,l]of[[60,120],[110,100],[200,110],[250,120],[320,90]])t.at(0,0,a,1,q=>q.at(0,-46,0,1,z=>leaf(z,l*.62,20,'#2f6b57')));flower(t,58,['#f6b8bc','#f7d3cf','#fff0e4'],{n:9})});
  const cl_=(T,w,h,sc)=>{/* 暗紋：同色如意雲 */const r=rnd(5);for(let y=0;y<h;y+=150*sc)for(let x=(y/(150*sc)%2)*110*sc;x<w+100;x+=220*sc)T.at(x,y,0,sc,t=>{t.fill(L.cloudP(1),'rgba(255,190,170,.10)',{h:.44,s:1});t.line(L.cloudP(1),4,'rgba(255,200,180,.22)',{h:.5,s:1})})};
  const tb=torso(g,R1,.55,(T,side)=>{T.grad([[0,'#b83248'],[1,R1]]);cl_(T,3072,1200,.62);T.weave();for(const b of[0,1])side(b,t=>{for(const[x,y,s,r]of b?[[0,ny-.20,1.35,0],[-.15,ny-.36,.8,40],[.15,ny-.36,.8,-40],[0,ny-.46,.7,180]]:[[-.092,ny-.125,.78,35],[.092,ny-.125,.78,-35]])roseT(t,x,y,S_*s,r);if(!b){t.gold(P(`M0 ${ny}L0 ${hy-.3}`),.006,G)}})});
  armCut(tb,m);O.wear=[['t_long',{fat:()=>.006,fk:'Tcs1',arm:1,keep:(x,y,z)=>Math.abs(x)>armX(m)-.02},{T:tb,sat:.5}]];
  /* 下襬（兩側開衩） */
  const pt=new Tex(2048,512,R1,.55);pt.grad([[0,R1],[1,R2]]);cl_(pt,2048,512,1);pt.weave();for(const x of[380,1024,1668])roseT(pt,x,215,[1.75,1.05],x<1024?20:x>1024?-20:0);pt.rect(0,430,2048,82,'#23202c');pt.gold(P('M0 430H2048'),8,G);for(let x=40;x<2048;x+=128)pt.at(x,474,90,1,t=>{t.gold(curl(22,1.2,40),5,G);t.at(0,60,180,1,q=>q.gold(curl(22,1.2,40,-1),5,G))});const PT=tx(pt,.5,.004,{lin:rgb1('#f3d9c8'),hipx:1});
  for(const c of[0,180])O.push(part(skirt(g,{y0:hy+.13,y1:hy-.20,a0:c-88,a1:c+88,off:.030,off0:.010,hem:m?[.262,.232]:[.245,.222],pw:.8,nu:91,nv:18,fold:(th)=>folds(th,7,c),am:.010,leg:.3}),PT));
  /* 袖子：琵琶袖，袖口收小接白色護領布 */
  const st=new Tex(1024,1024,R1,.55);st.grad([[0,'#b83248'],[1,R1]]);cl_(st,1024,1024,.7);st.weave();roseT(st,560,560,[1.15,1.9],10);roseT(st,790,330,[.7,1.15],-30);roseT(st,250,420,[.7,1.15],30);st.rect(955,0,69,1024,'#fbf3ea',{s:.3});st.gold(P('M950 0V1024'),9,G);
  const ST=tx(st,.5,.004,{lin:rgb1('#f3d9c8')});for(const k of[1,-1])O.push(part(sleeve(g,k,{t0:.10,t1:1.0,r:t=>mix(m?.076:.062,.044,t),dp:t=>.235*ss(.30,.60,t)*(1-ss(.70,1,t)*.93),D:.235,wob:.008}),ST));
  /* 立領＋兩顆金扣 */
  O.push(part(stand(g,{h:.066,r:1.42,gap:4,y:-.040,fl:-.10}),plain(.4,{col1:'#fbf3ea',lin:rgb1('#e8d8c8')})));
  {const K=new Kit(),H=hull(g);for(const y of[ny-.012,ny-.075,ny-.15,ny-.235]){const p=y>ny-.02?[0,y-.012,J.neck[2]+(m?.078:.066)]:H.pos(0,y,.020);for(const s of[-1,1])K.g.add(Z.mv(Z.puff([[0,-.006],[.016,-.010],[.022,0],[.016,.010],[0,.006]].map(q=>[q[0]*s,q[1]]),.004),M.I,p),G);K.j.add(Z.ball([p[0],p[1],p[2]+.005],.0055,10),'#e23b52')}O.push(...K.out(A.body.BI.chest))}
  /* 馬面裙：正面 0～26 度平，兩側壓褶 */
  const W=2048,H=1536,T1='#1f5b5c',k=new Tex(W,H,T1,.65);k.grad([[0,'#2c7472'],[.6,T1],[1,'#123f45']]);for(let y=60;y<H;y+=130)for(let x=(y/130|0)%2*85;x<W;x+=170)k.at(x,y,0,[.9,.55],t=>{t.line(circ(30),3,'rgba(190,240,220,.16)',{s:1});flower_dim(t)});function flower_dim(t){for(let i=0;i<5;i++)t.at(0,0,i*72,1,q=>q.fill(leafP(26,9),'rgba(190,240,220,.12)',{s:1,h:.42}))}
  k.weave();const lan=(y,h,s)=>{k.rect(0,y,W,h,'#16343c',{s:.5});for(const e of[y,y+h])k.gold(P(`M0 ${e}H${W}`),9,G);for(const e of[y+16,y+h-16])k.gold(P(`M0 ${e}H${W}`),3,G);const c=y+h/2,A_=h*.24;const p=new Path2D();for(let x=0;x<=W;x+=8)x?p.lineTo(x,c+Math.sin(x/410*TAU)*A_):p.moveTo(x,c);k.gold(p,6,G);for(let x=102;x<W;x+=205){const up=Math.round((x-102)/205)%2?1:-1;k.at(x,c-up*A_*.15,up>0?0:180,[s*1.42,s],t=>{flower(t,44,up>0?['#d8475c','#f08c8c','#ffd9b8']:['#4f86c0','#9cc4e4','#e8f4ff'],{n:8,layers:3});t.at(56,34,130,1,q=>leaf(q,40,13,'#3f8a68'));t.at(-56,34,-130,1,q=>leaf(q,40,13,'#3f8a68'))});k.at(x+102,c+up*A_*.7,up>0?200:20,[s*1.42,s],t=>t.gold(curl(20,1.3,34),4,G))}};
  lan(800,190,1.35);lan(1250,235,1.65);
  const sx=(th)=>{const a=((th+180)%360+360)%360-180,q=Math.abs(a)>90?180-Math.abs(a):Math.abs(a);return q};
  O.push(part(skirt(g,{y0:hy+.10,y1:-.815,off:.010,hem:m?[.375,.325]:[.360,.315],pw:1.05,nu:361,nv:30,fold:(th,v)=>{const q=sx(th);return q<27?-.2:knife(th,64)*ss(27,29,q)},am:.017,fp:.55,uv:(u,v,th)=>[Math.abs(((th+180)%360+360)%360-180)/180,v]}),tx(k,.55,.0045,{lin:rgb1('#e9d6c0'),hipx:1})));
  /* 裙門的邊 */
  O.head=g=>{const K=new Kit();hairFlower(K,44,40,.040,['#e0485e','#f08a92','#ffd9cf']);hairFlower(K,66,22,.026,['#fff2e6','#ffd9cf','#f6b8bc']);hairFlower(K,30,58,.022,['#fff2e6','#ffd9cf','#f6b8bc']);const[mm_,p]=onH(-46,40,.034);K.at(mm_,p,k=>{for(let i=-2;i<3;i++)k.g.add(Z.mv(Z.puff([[0,0],[.010,.018],[.007,.040-.006*Math.abs(i)],[0,.052-.006*Math.abs(i)],[-.007,.040-.006*Math.abs(i)],[-.010,.018]],.004,[0,.02]),Z.rz(i*32),[0,0,0]),G);k.gem([0,0,.008],.010,'#e23b52');for(const x of[-.018,0,.018]){for(let j=0;j<4;j++)k.bead([x,-.018-j*.012-(x?0:.006),.006],.0038,j%2?'#fff6ea':'#e23b52');k.g.add(Z.ball([x,-.070,.006],[.004,.007,.003],8),G)}});return K};
  return O}})
