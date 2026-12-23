/* ===== 65 林間春宴｜合身長衣 cotehardie（歐洲・中世紀 14 世紀），普通 =====
   依據：上身合身、腰臀以下加襉片散開，低圓領，前面一排小釦；肘部垂下長布條 tippet；頭上花環配辮。素面毛料，只在領口下襬加一道織邊。 */
({n:'林間春宴',leg:1,ds:.45,st:.6,out:4,sh:'leat',shc:'#6a4a2e',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,GN='#4f8a56',G2='#356a42',W='#f8f2e0',Y='#e6bd5a',R='#b8483e';
  const tr=(T,L,y,h)=>{T.rect(0,y,L,h,W);T.rect(0,y,L,h*.14,Y);T.rect(0,y+h*.86,L,h*.14,Y);for(let x=h*.5,i=0;x<L;x+=h,i++)T.at(x,y+h/2,0,1,t=>{t.line(P(`M${-h*.5} ${h*.12}Q0 ${-h*.34} ${h*.5} ${h*.12}`),h*.07,GN);bud(t,h*.18,i%2?R:'#6a8ad0',Y)})};
  top(c,{id:'cote',col:GN,sheen:.15,v:.075,vw:.088,round:1,hem:hy+.13,paint:(T,side)=>side(0,t=>{t.line(P(`M0 ${ny-.09}V${hy}`),.004,G2,{h:.3});for(let i=0;i<14;i++)t.fill(circ(.0052,0,ny-.105-i*.022),Y,{h:.9,s:1})})});
  {const T=new Tex(2048,96,W,.2);tr(T,2048,0,96);const n=(a)=>{const k=Math.abs(((a+180)%360+360)%360-180);return ny-(k<90?mix(.092,.012,ss(20,74,k)):.012)};O.push(part(band(g,Array.from({length:37},(_,i)=>[-180+i*10,n(i*10-180)]),.024,.012,{n:145}),tx(T,.2,.004)))}
  skirtT(c,{W:2048,H:1280,col:GN,sheen:.15,grad:[[0,GN],[1,G2]],y0:hy+.16,y1:-.835,off:.010,off0:.003,hem:m?[.37,.34]:[.38,.35],pw:1.15,nu:241,nv:42,train:.12,leg:.6,fold:th=>folds(th,11,2),am:.032,fp:1.2,lin:Y,paint:(T,w,h)=>tr(T,w,h-110,100)});
  sleeveT(c,{col:GN,sheen:.15,r:[m?.076:.062,.044],wob:.002,lin:Y,paint:(T,w,h)=>{T.rect(w-30,0,30,h,Y);for(let i=0;i<7;i++)T.fill(circ(9,w*.62+i*50,h*.78),Y,{h:.9})}});
  /* tippet：肘上白箍＋長垂帶 */
  for(const s of[1,-1]){const q=sleeve(g,s,{t0:.40,t1:.50,r:()=>m?.066:.056,nu:7,nv:28,raw:1});O.push(part(q,plain(.2,{col1:W})))}
  hang(c,-.16,.62,.050,(()=>{const T=new Tex(128,1024,W,.2);T.line(P('M8 0V1024M120 0V1024'),8,Y);for(let y=80;y<1000;y+=120)T.at(64,y,0,1,t=>bud(t,20,y%240<120?R:'#6a8ad0',Y));return tx(T,.2,.002,{lin:rgb1(W)})})(),{r:.050});
  {const T=new Tex(2048,96,'#7a5230',.5);for(let x=32;x<2048;x+=64)T.at(x,48,0,1,t=>dia(t,24,Y,'#7a5230'));sash(c,hy+.055,.028,tx(T,.5,.004),{hipx:1,off:.036,h:.007,dip:-.020});drop(c,0,hy+.035,-.34,.024,'#7a5230',{hipx:1,off:.046,out:.10});const k=new Kit(),p=H.pos(0,hy+.036,.048);k.g.add(torus(p,.015,.004),Y);O.push(...k.out(BI.hip,{hipx:1}))}
  O.head=g=>{const k=new Kit();for(let i=-17;i<=17;i++){const[mt,p]=onH(i*10.4,42,.032);k.at(mt,p,q=>{q.c.add(Z.mv(Z.puff([[0,-.004],[.008,.006],[0,.024],[-.008,.006]],.003),Z.rz(i%2?62:-58),[0,0,0]),i%2?GN:'#6aa45e')});if(i%3===0)k.at(mt,p,q=>{for(let j=0;j<5;j++)q.c.add(Z.mv(Z.puff([[0,0],[.0075,.007],[0,.015],[-.0075,.007]],.003),Z.rz(j*72),[0,0,.006]),i%2?'#fff6e8':'#f0a0a8');q.c.add(Z.ball([0,0,.010],.0042,8),Y)})}return k};
  return O}})
