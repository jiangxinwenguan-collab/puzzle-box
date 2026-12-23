/* ===== 57 月下茉香｜長衫寬褲＋長披巾（巴基斯坦），普通 =====
   依據：kameez 長衫兩側開衩、長到膝下，shalwar 寬褲褲口收束，dupatta 薄長巾搭肩。只在領口與袖口有小碎花印花。 */
({n:'月下茉香',st:.7,ds:.6,out:2,sh:'leat',shc:'#c99a6a',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,O,BI}=c,M1='#a6d3c4',M2='#7fb8a8',W='#fbf8ee',P1='#f0a8b8',GN='#5f9a80',Y='#efc36a';
  const jas=(t,s)=>t.at(0,0,0,s,q=>{q.line(P('M0 34C-6 18 6 8 0 -4'),3,GN);for(const e of[-1,1])q.at(0,18,e*60,1,z=>z.fill(leafP(20,5),GN));q.at(0,-8,0,1,z=>bud(z,16,W,Y))});
  pants(c,{shape:'b_slac',col:W,fat:.010});
  top(c,{id:'kam',col:M1,sheen:.35,v:.085,vw:.045,round:1,paint:(T,side)=>{rep(T,3072,1200,170,150,(t,i,j)=>jas(t,.8));side(0,t=>{t.line(P(`M-.055 ${ny+.02}C-.05 ${ny-.10} .05 ${ny-.10} .055 ${ny+.02}M0 ${ny-.08}V${ny-.24}`),.030,W,{h:.55});for(let i=0;i<6;i++)t.at(0,ny-.10-i*.026,0,[S_,-S_],q=>bud(q,9,P1,Y))})}});
  for(const[a,b]of[[-84,84],[96,264]])skirtT(c,{W:1536,H:1024,col:M1,sheen:.35,grad:[[0,M1],[1,M2]],a0:a,a1:b,y0:hy+.18,y1:-.42,off:.024,off0:.006,hem:m?[.285,.25]:[.275,.245],pw:.75,nu:91,fold:th=>.7*folds(th,6,2),am:.013,leg:.85,lin:W,paint:(T,w,h)=>{rep(T,w,h-120,190,160,(t,i,j)=>jas(t,1));T.rect(0,h-96,w,96,W);for(let x=36;x<w;x+=72)T.at(x,h-48,0,1,t=>bud(t,22,x%144<72?P1:M2,Y));for(const x of[0,w-16])T.rect(x,0,16,h,W)}});
  sleeveT(c,{col:M1,sheen:.35,r:[m?.078:.065,m?.060:.054],wob:.004,lin:W,paint:(T,w,h)=>{rep(T,w,h,190,160,t=>jas(t,1));T.rect(w-90,0,90,h,W);for(let y=36;y<h;y+=72)T.at(w-45,y,0,1,t=>bud(t,20,P1,Y))}});
  {const mk=()=>{const T=new Tex(512,2048,'#fbe3e4',.5);T.weave();rep(T,512,1900,130,130,t=>bud(t,12,'#f0b4c0',Y));for(const y of[0,1960])T.rect(0,y,512,88,P1);return T};
   /* 披巾：中段垂在胸前，兩端搭到背後 */
   O.push(part(ribbon([H.pos(150,hy+.02,.060),H.pos(148,ny-.18,.040),[.118,ny-.010,-.045],[.112,ny-.020,.040],H.at(.075,ny-.135,.036),H.at(0,ny-.190,.036),H.at(-.075,ny-.135,.036),[-.112,ny-.020,.040],[-.118,ny-.010,-.045],H.pos(212,ny-.18,.040),H.pos(210,hy+.02,.060)],t=>.10+.045*Math.abs(2*t-1)**2,t=>{const a=Math.abs(t-.5)*2;return a<.44?[(.5-t)*-.4,.35,1]:a<.66?[0,1,.1]:[0,.1,-1]},p=>H.near(...p),{n:130,nv:9,uv:(u,v)=>[v,u]}),tx(mk(),.5,.002)))}
  O.head=g=>{const k=new Kit();for(let i=0;i<6;i++){const p=onH(56+i*9,36-i*6,.030)[1];k.c.add(Z.ball(p,[.009,.011,.009],10),'#fffdf4')}for(const s of[-1,1]){const e=onH(s*84,-8,.020)[1];k.g.add(Z.ball(e,[.007,.010,.005],10),Y);k.bead([e[0],e[1]-.017,e[2]],.005,P1)}return k};
  return O}})
