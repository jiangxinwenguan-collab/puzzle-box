/* ===== 59 沙海金紗｜滿繡大袍 thobe al-nashal（阿拉伯海灣），傳說 =====
   依據：近乎方形的寬大外袍，兩側布片直接張成極寬的袖，後襬拖地；正面從領口到地一整片金繡，小花散布全身；裡面穿窄袖長衣。金飾為原創。 */
({n:'沙海金紗',leg:1,ds:.4,st:.55,out:9,sh:'leat',shc:'#d8a83a',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,T1='#0d6f74',T2='#083f52',GO='#e9b44a',MG='#b82a6a',W='#fff6e0',EM='#1fb08a';
  const paisl=(t,s,k=MG)=>t.at(0,0,0,s,q=>{const d=P('M0 60C-56 56 -62 -10 -22 -40C6 -62 44 -70 52 -100C76 -60 66 40 0 60Z');q.goldF(d,GO,4);q.at(2,6,0,.70,z=>z.fill(d,k,{h:.5,s:1}).gold(d,5,GL));q.at(0,16,0,1,z=>{z.goldF(starP(20,.5,8),GL,2);z.gold(curl(15,1.2,24),4,GL).at(0,-28,20,1,v=>v.gold(curl(11,1.1,16),3.5,GL))})});
  const rose=(t,r,k=MG)=>{for(let i=0;i<8;i++)t.at(0,0,i*45,1,q=>{q.goldF(P(`M0 ${-r*.2}C${r*.30} ${-r*.4} ${r*.26} ${-r*.9} 0 ${-r}C${-r*.26} ${-r*.9} ${-r*.30} ${-r*.4} 0 ${-r*.2}Z`),i%2?GO:GL,r*.025);q.fill(circ(r*.09,0,-r*.62),i%2?k:EM,{h:1,s:1})});t.fill(circ(r*.20),k,{h:.9,s:1}).gold(circ(r*.20),r*.05,GL)};
  const spray=(T,w,h,sx,sy,o)=>rep(T,w,h,sx,sy,(t,i,j)=>{(i+j)%2?rose(t,34):t.at(0,0,(i*47)%60-30,.36,q=>paisl(q,1,EM));for(let k=0;k<4;k++)t.at(0,0,k*90+45,1,q=>q.goldF(starP(9,.4,4),GL,1.5));t.at(sx*.25,sy*.25,0,1,q=>q.goldF(starP(11,.35,4),GL,1.5))},o);
  const bord=(T,L,y,h)=>{T.rect(0,y,L,h,MG,{s:1});for(const[q,l]of[[0,16],[26,6],[h-26,6],[h,16]])T.gold(P(`M0 ${y+q}H${L}`),l,GL);for(let x=h*.5,i=0;x<L;x+=h,i++)T.at(x,y+h/2,0,1,t=>{rose(t,h*.36,i%2?EM:'#ffffff');for(const s of[-1,1])t.at(h*.5,s*h*.16,0,1,q=>q.gold(curl(h*.10,1.2,0,s),5,GL))})};
  /* 裡面窄袖長衣 */
  top(c,{id:'nash',yoke:'#13868a',col:MG,sheen:1,v:.045,vw:.045,round:1});
  sleeveT(c,{W:512,H:256,col:MG,sheen:1,raw:1,t0:.4,t1:.98,r:t=>mix(m?.056:.048,m?.043:.037,t),wob:.002,lin:MG,paint:(T,w,h)=>{T.rect(w-150,0,150,h,GO,{m:1,h:.6});for(let y=32;y<h;y+=64)T.at(w-75,y,0,1,t=>rose(t,28));for(const x of[w-146,w-8])T.gold(P(`M${x} 0V${h}`),9,GL)}});
  /* 外袍上身 */
  const front=(T,x,w,y0,y1)=>{T.rect(x-w/2,y0,w,y1-y0,T2,{s:1});for(const s of[-1,1])for(const[q,l]of[[0,16],[24,6],[w*.17,9]])T.gold(P(`M${x+s*(w/2-q)} ${y0}V${y1}`),l,GL);for(let y=y0+70,i=0;y<y1;y+=140,i++){for(const s of[-1,1])T.at(x+s*w*.415,y,s*90,1,t=>rose(t,w*.060,EM));T.at(x,y,0,1,t=>{if(i%2)rose(t,w*.135);else for(const s of[-1,1])t.at(s*w*.13,0,0,[s*1,1],q=>paisl(q,w/760))})}};
  {const T=new Tex(4096,1024,T1,1.2);T.grad([[0,'#13868a'],[1,T1]]);spray(T,4096,1024,300,240);front(T,2048,760,0,1024);T.rect(0,0,4096,90,MG,{s:1});for(const y of[8,86])T.gold(P(`M0 ${y}H4096`),14,GL);for(let x=50;x<4096;x+=100)T.at(x,47,0,1,t=>rose(t,32,EM));O.push(part(bodice(g,th=>ny-.016-.030*Math.max(0,Math.cos(th*D))**3,()=>ny-.26,v=>.020+.026*v,{nu:161,nv:20}),tx(T,1.3,.006)));O.push(edge(O[O.length-1],rowIx(161,20,0),.006,GL,{nv:7}))}
  const nu=261,nv=60;skirtT(c,{W:4096,H:2048,col:T1,sheen:1.2,bump:.006,grad:[[0,T1],[1,T2]],y0:ny-.25,y1:-.838,off:.046,off0:.044,hem:m?[.44,.42]:[.46,.44],pw:.95,nu,nv,train:.32,leg:.45,fold:th=>{const a=Math.abs(((th+180)%360+360)%360-180);return folds(th,11,2)*(.35+.65*ss(18,40,a))},am:.032,fp:.8,lin:MG,paint:(T,w,h)=>{spray(T,w,h-230,320,230);front(T,w/2,620,0,h-210);bord(T,w,h-214,200)}});
  O.push(edge(O[O.length-1],rowIx(nu,nv,nv-1),.009,GL,{nv:7}));
  /* 極寬的袖：從肩膀就開始垂 */
  sleeveT(c,{W:2048,H:2048,col:T1,sheen:1.2,grad:[[0,'#13868a'],[1,T2]],raw:1,t0:.02,t1:.90,r:t=>mix(m?.092:.078,m?.075:.066,t),dp:.72,at:.02,full:.45,wob:.022,wn:20,lin:MG,paint:(T,w,h)=>{spray(T,w-260,h-230,300,240);T.at(w-6,0,90,1,t=>bord(t,h,6,230));T.at(0,0,0,1,t=>bord(t,w-240,h-216,200))}});
  for(const q of O.slice(-2)){O.push(edge(q,colIx(50,48),.007,GL,{nv:7}))}
  /* 金飾：多排胸鍊 */
  beads(c,[[.060,.045,.0060,[GL,EM]],[.090,.095,.0062,GL],[.108,.150,.0066,[GL,GL,'#e83a6a']]],{off:.034});
  {const k=new Kit();for(const[n,w_,d,s]of[[7,.090,.112,.015],[9,.108,.172,.017]])for(let i=0;i<n;i++){const t=(i/(n-1)*2-1)*.86,p=H.at(t*w_,ny-.026-d*(1-t*t)**.7,.040);k.at(M.I,p,q=>{q.g.add(flat(Z.star(s,.62,8),.004),GL);q.gem([0,0,.004],s*.30,i%2?EM:'#e83a6a',GL)})}O.push(...k.out(BI.chest))}
  O.head=g=>{const k=new Kit();/* 金鍊頭飾：前額一排、往後披三道，兩側長墜 */for(let i=-9;i<=9;i++){const[mt,p]=onH(i*9,38,.031);k.at(mt,p,q=>{q.g.add(flat(Z.star(i%3?.0095:.015,.62,8),.004),GL);q.gem([0,0,.004],i%3?.0030:.0055,i%3?EM:'#e83a6a',GL);if(Math.abs(i)<8)for(let j=1;j<3;j++)q.g.add(Z.ball([0,-.010-j*.007,.003],[.0032,.0048,.0024],8),j%2?GL:GO)})}
    for(const az of[-26,0,26])for(let j=0;j<9;j++){const[mt,p]=onH(az*(1+j*.05),46+j*8,.036);k.at(mt,p,q=>{q.g.add(flat(Z.star(.012,.60,6),.004),j%2?GO:GL);if(j%2===0)q.gem([0,0,.004],.0038,j%4?EM:'#e83a6a',GL)})}
    for(const s of[-1,1])for(const[dz,n]of[[-.014,12],[.004,15],[.022,12]]){const p=onH(s*82,20,.036)[1];for(let i=0;i<n;i++)k.g.add(Z.ball([p[0]+s*.004,p[1]-i*.0118,p[2]+dz],[.0050,.0064,.0034],8),i%4===3?EM:i%2?GO:GL);k.g.add(Z.ball([p[0]+s*.004,p[1]-n*.0118-.008,p[2]+dz],[.0085,.013,.004],10),GL)}return k};
  return O}})
