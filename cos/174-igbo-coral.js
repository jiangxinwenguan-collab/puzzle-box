/* ===== 174 伊博珊瑚宴｜非洲・奈及利亞東南，史詩 =====
   依據：亮片蕾絲上衣、兩件式裹裙（上短下長）、多串珊瑚色珠鍊與手鍊、硬挺大頭巾、羽扇。花樣自創；不用王室與頭銜專用飾物。 */
({n:'伊博珊瑚宴',leg:1,st:1.0,ds:.7,out:6,sh:'leat',shc:'#e0a848',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,A1='#d85c38',A2='#8c2420',W='#fff4e4',GO='#ecb84c',CO='#f06444',GN='#1c7c64';
  const lc=(t,r,k)=>{for(let i=0;i<6;i++)t.at(0,0,i*60,1,q=>{q.fill(leafP(r,r*.34),k,{h:.65,s:1.2});q.gold(P(`M0 ${-r*.12}V${-r*.86}`),r*.07,GO)});t.goldF(circ(r*.18),GL,2);for(let i=0;i<6;i++)t.at(0,0,i*60+30,1,q=>q.fill(circ(r*.09,0,-r*.84),W,{h:.9,s:1.9}))};
  const lace=(T,w,h,s,k)=>{const n=Math.round(w/s);for(let j=0,y=s*.4;y<h+s;y+=s*.82,j++)for(let i=0;i<=n;i++)T.at(w*(i+(j%2)*.5)/n,y,j*11,1,t=>lc(t,s*.48,k))};
  const geo=(T,w,h,s)=>{const n=Math.round(w/s);for(let j=0,y=s*.5;y<h;y+=s*.92,j++)for(let i=0;i<=n;i++)T.at(w*(i+(j%2)*.5)/n,y,0,1,t=>{t.gold(P(`M0 ${s*.36}C${s*.42} ${s*.20} ${s*.30} ${-s*.26} 0 ${-s*.36}C${-s*.30} ${-s*.26} ${-s*.42} ${s*.20} 0 ${s*.36}Z`),s*.035,GO);t.goldF(leafP(s*.26,s*.08),GL,1);t.at(0,0,180,1,q=>q.goldF(leafP(s*.26,s*.08),GO,1));for(const e of[-1,1])t.fill(circ(s*.05,e*s*.16,0),CO,{h:.8})})};
  top(c,{id:'igb',col:W,sheen:.9,v:.105,vw:.070,round:1,hem:hy+.10,paint:T=>lace(T,3072,1300,170,mixc(A1,W,.55))});
  /* 下層長裹裙、上層短裹裙 */
  for(const[y1,o,hm,h]of[[-.83,.014,.24,2048],[-.24,.036,.265,1024]]){const nu=161,nv=36,T=new Tex(4096,h,A1,1.2);T.grad([[0,A1],[1,A2]]);geo(T,4096,h-150,230);T.rect(0,h-150,4096,120,GN,{s:1.2});for(let i=0;i<34;i++)T.at(60+i*120.5,h-90,45,1,t=>t.goldF(P('M-30 -30H30V30H-30Z'),i%2?GO:GL,3));T.gold(P(`M0 ${h-14}H4096`),24,GL);T.rect(2700,0,60,h,GN);T.gold(P(`M2690 0V${h}M2770 0V${h}`),10,GL);O.push(part(skirt(g,{y0:hy+.17,y1,a0:0,a1:360,off:o,hem:[hm,hm*.92],pw:.78,nu,nv,leg:.72,fold:th=>.5*folds(th,5,2)+(th>38&&th<58?.8:0),am:.012}),tx(T,1.2,.006,{hipx:1,lin:rgb1(GN)})));O.push(edge(O[O.length-1],rowIx(nu,nv,nv-1),.0048,GL,{nv:7}))}
  sash(c,hy+.185,.040,GN,{off:.044,h:.012,hipx:1,sheen:1});
  sleeveT(c,{W:1024,H:1024,col:W,sheen:.9,t1:.60,r:t=>(m?.080:.068)+.055*Math.sin(Math.PI*cl(t/.62)),wob:.008,lin:W,paint:(T,w,h)=>{lace(T,w,h,170,mixc(A1,W,.55));T.rect(w-90,0,80,h,GO,{m:.9,s:1.4})}});
  /* 珠鍊 */
  {const k=new Kit();for(let l=0;l<6;l++){const n=18+l*6;for(let i=0;i<=n;i++){const t=i/n*2-1,p=H.pos(t*(46-l*2),ny-.022-.012*l-(.022+l*.040)*(1-t*t)**.85,.026+.003*l);k.c.add(Z.ball(p,[.0088,.0094,.0088],8),i%6?CO:GO)}}k.at(M.I,H.at(0,ny-.330,.046),q=>{q.g.add(Z.ball([0,0,0],[.022,.022,.010],18),GO);for(let i=-2;i<3;i++)for(let j=0;j<4;j++)q.c.add(Z.ball([i*.0105,-.026-j*.015,0],.0066,8),j%3===2?GO:CO)});O.push(...k.out(BI.chest))}
  for(const[t,k]of[[.955,CO],[.93,GO],[.905,CO],[.88,CO],[.855,GO]])bangle(c,t,(m?.050:.042)+(.955-t)*.05,.0088,k);
  /* 羽扇：右手 */
  {const k=new Kit(),h=J.haL;k.at(Z.ry(20),[h[0]+.025,h[1]-.070,h[2]+.040],q=>{q.g.add(rod([0,.045,0],[0,-.050,0],.0085),GO);for(let l=0;l<2;l++)for(let i=0;i<11-l*2;i++)q.at(Z.rz(180+(i-(10-l*2)/2)*15),[0,-.050,.006*l],z=>{const L=.165-.045*l;z.c.add(Z.puff([[0,L],[.021,L*.72],[.012,.01],[-.012,.01],[-.021,L*.72]],.006),l?CO:W);z.g.add(Z.line([0,.01,.005],[0,L*.86,.005],.0015),GO)});q.g.add(Z.ball([0,-.054,.010],[.022,.022,.010],14),GN)});O.push(...k.out(BI.haL))}
  O.cov=[7,15,.012];O.head=g=>{const k=new Kit(),T=new Tex(2048,1024,A1,1.4);T.grad([[0,'#f0804c'],[1,A2]]);geo(T,2048,1024,200);const M1=tx(T,1.4,.008,{lin:rgb1(GN)}),L=[hat(g,[[.02,.172],[.52,.166],[.90,.138],[1.10,.080],[1.14,.030],[1.10,.012]],M1,{tilt:-10})];
    /* 硬挺層疊的頭巾摺 */
    for(let l=0;l<4;l++)L.push(part(sheet(61,11,(u,v)=>{const x=u*2-1,a=x*(96-l*6)*D,h=(.235-.034*l)*(1-.30*x*x)+.016*Math.sin(u*TAU*2.5+l*1.7),r=.124+.014*l+(.012+.016*l)*v;return{p:[Math.sin(a)*r*(1+.16*v),1.565+.012*l+h*v*(1-.10*l)+.012*Math.sin(x*5+l),-.045+.012*l+Math.cos(a)*r*(.86-.25*v)],w:one(A.body.HM),o:[0,1.56,-.05],uv:[u,1-v]}}),l?Object.assign({},M1):Object.assign({},M1)));for(let l=1;l<5;l++)L.push(edge(L[l],rowIx(61,11,10),.0048,GO,{nv:7}));
    for(const s of[-1,1]){k.g.add(Z.ball([s*.129,1.456,.010],[.009,.009,.006],10),GO);for(let i=0;i<4;i++)k.c.add(Z.ball([s*.130,1.438-i*.016,.012],[.0078,.0084,.0078],8),i===3?GO:CO)}return hats(L,k)};
  return O}})
