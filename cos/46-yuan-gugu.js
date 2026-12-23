/* ===== 46 金帳明珠｜納石失大袍＋姑姑冠（元代貴族婦女），傳說 =====
   依據：特別寬大、下襬拖地的長袍，用織金錦納石失；袖身很寬、袖口收得很窄；頭上高高的姑姑冠，架子外包織錦，綴珍珠寶石，頂上插羽。不放皇室專屬圖樣。 */
({n:'金帳明珠',leg:1,ds:.35,st:.5,out:9,sh:'boot',shc:'#8a1c28',base:{er:0},tie:'#c8283c',build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,R='#b01c2c',R2='#74101e',GO='#e2ac42',NV='#1d3472',TQ='#1f9a9a',W='#fff6e4';
  /* 納石失：滴珠窠，裡面一朵寶相花 */
  const drop_=k=>P(`M0 ${-150*k}C${26*k} ${-104*k} ${112*k} ${-78*k} ${112*k} ${16*k}C${112*k} ${88*k} ${60*k} ${132*k} 0 ${132*k}C${-60*k} ${132*k} ${-112*k} ${88*k} ${-112*k} ${16*k}C${-112*k} ${-78*k} ${-26*k} ${-104*k} 0 ${-150*k}Z`);
  const nas=(t,s,i)=>t.at(0,0,0,s,q=>{q.goldF(drop_(1),GO,5);q.fill(drop_(.86),i%2?NV:R2,{h:.5,s:1}).gold(drop_(.86),4,GL);q.at(0,14,0,1,z=>{for(let k=0;k<8;k++)z.at(0,0,k*45,1,v=>v.goldF(leafP(88,15),GO,2));flower(z,58,i%2?['#ffe9c0','#ff9a7a']:['#fff2d8','#5ac4c0'],{n:8,layers:3})});q.at(0,-104,0,1,z=>z.goldF(starP(20,.5,6),GL,2))});
  const fill_=(T,w,h,o={})=>rep(T,w,h,300*(o.s||1),300*(o.s||1),(t,i,j)=>{nas(t,.92*(o.s||1),i+j);for(const s of[-1,1])t.at(s*75*(o.s||1),150*(o.s||1),0,1,q=>q.gold(curl(20*(o.s||1),1.2,26,s),4,GL))},{y:o.y||150});
  const bord=(T,w,y,h)=>{T.rect(0,y,w,h,NV,{s:1});for(const[q,l]of[[0,18],[26,6],[h-26,6],[h,18]])T.gold(P(`M0 ${y+q}H${w}`),l,GL);for(let x=80,i=0;x<w;x+=160,i++)T.at(x,y+h/2,0,1,t=>{t.goldF(starP(h*.33,.62,8),GO,3);t.fill(circ(h*.15),['#e83a4a','#ffffff',TQ][i%3],{h:1,s:1}).gold(circ(h*.15),5,GL);for(const s of[-1,1])t.at(80,s*h*.10,s>0?180:0,1,q=>q.gold(curl(h*.12,1.2,20),5,GL))})};
  top(c,{id:'yuan',col:R,sheen:1.1,v:.115,arm:1,paint:(T,side)=>{for(const b of[0,1])side(b,t=>t.at(0,ny-.20,0,[S_*.9,-S_*.9],q=>nas(q,.9,1)))}});
  {const T=new Tex(2048,200,NV,1);bord(T,2048,6,188);cross(c,[[W,.034,.018],[tx(T,1.1,.006),.072,-.018]],{deep:.23})}
  /* 大袍：從胸下直接散開到拖地 */
  const nu=241,nv=56;skirtT(c,{W:4096,H:2048,col:R,sheen:1.3,bump:.006,grad:[[0,'#c42636'],[1,R2]],y0:ny-.19,y1:-.835,off:.024,hem:m?[.47,.44]:[.48,.45],bell:.010,pw:1.0,nu,nv,train:.24,leg:.45,fold:th=>folds(th,10,3),am:.032,fp:.9,lin:NV,paint:(T,w,h)=>{fill_(T,w,h-260,{s:1.15,y:170});bord(T,w,h-240,226);const x=w*.60;T.rect(x-60,0,120,h-240,NV,{s:1});for(const q of[-58,58])T.gold(P(`M${x+q} 0V${h-240}`),14,GL);for(let y=60;y<h-260;y+=120)T.at(x,y,0,1,t=>t.goldF(starP(36,.55,8),GL,3))}});
  {const e=O[O.length-1];O.push(edge(e,rowIx(nu,nv,nv-1),.020,'#f6efe2',{fur:1}))}
  /* 袖：肩寬肘闊，收到窄袖口 */
  sleeveT(c,{W:2048,H:1024,col:R,sheen:1.3,raw:1,t0:.02,t1:.97,r:t=>mix(m?.105:.090,m?.050:.042,ss(.30,.96,t)),dp:.22,shape:t=>Math.sin(Math.PI*cl((t-.02)/.90)**.85),wob:.012,wn:22,lin:NV,paint:(T,w,h)=>{rep(T,w-260,h,360,330,(t,i,j)=>t.at(0,0,-90,1,q=>nas(q,1.05,i+j)),{y:170});T.at(w-10,0,90,1,t=>bord(t,h,10,220))}});
  for(const q of O.slice(-2))O.push(edge(q,colIx(34,48),.014,'#f6efe2',{fur:1}));
  /* 垂到腰的珠鏈與寶石胸牌 */
  beads(c,[[.075,.075,.0065,[W,W,GL]],[.100,.130,.0072,['#e83a4a',W,W]],[.118,.200,.0062,[W,TQ,W,GL]]],{off:.036,pend:[.232,.018,'#e83a4a']});
  O.head=g=>{const k=new Kit(),L=[],HM=A.body.HM;const T=new Tex(2048,1024,R,1.2);T.grad([[0,'#d02c3c'],[1,R]]);for(let i=0;i<8;i++)for(let j=0;j<2;j++)T.at((i+.5+(j%2)*.5)*256,300+j*420,0,1,t=>nas(t,1.05,i+j));bord(T,2048,840,170);bord(T,2048,10,120);
    /* 冠身：下接頭箍，往上略收再向外張開成平頂 */
    L.push(hat(g,[[.04,.400],[.70,.398],[.80,.385],[.66,.33],[.52,.24],[.50,.17],[.74,.150],[1.12,.112],[1.17,.050],[1.10,.004]],tx(T,1.2,.006),{tilt:-9}));
    const at=(az,y,r)=>{const t=-9*D,a=az*D,q=[Math.sin(a)*.118*r,y,Math.cos(a)*.134*r];return[q[0],1.494+q[1]*Math.cos(t)-q[2]*Math.sin(t),-.020+q[1]*Math.sin(t)+q[2]*Math.cos(t)]};
    for(let i=0;i<40;i++){k.bead(at(i*9,.386,.83),.0058,W);k.bead(at(i*9,.010,1.12),i%4?.0054:.0074,i%4?W:'#e83a4a');if(i%2)k.bead(at(i*9,.070,1.02),.0044,GL)}
    for(const[y,r,s]of[[.300,.61,.019],[.220,.53,.024],[.145,.60,.017]]){const p=at(0,y,r);k.at(Z.rx(-4),p,q=>{q.g.add(flat(Z.star(s*1.5,.66,8),.007),GL);q.gem([0,0,.007],s*.55,y===.22?'#e83a4a':TQ,GL);for(let i=0;i<8;i++)q.bead([Math.sin(i*45*D)*s*1.05,Math.cos(i*45*D)*s*1.05,.006],.0036,W)})}
    for(const[a,l,cc]of[[-16,.105,TQ],[0,.130,'#2f6fd0'],[16,.105,TQ]]){const p=at(180,.395,.12);k.at(Z.mm(Z.rz(a),Z.rx(-12)),p,q=>{q.g.add(Z.line([0,0,0],[0,l*.95,0],.0022),GL);q.c.add(Z.puff([[0,l*.15],[.014,l*.4],[.020,l*.75],[0,l*1.08],[-.020,l*.75],[-.014,l*.4]],.004),cc);q.j.add(Z.ball([0,l*.80,.006],[.009,.011,.004],10),'#1c2a6a');q.g.add(Z.ball([0,l*.80,.004],[.013,.015,.004],10),GL)})}
    /* 兩側垂珠到胸前 */for(const s of[-1,1])for(const[z,n]of[[-.012,17],[.006,20],[.022,15]]){const p=onH(s*84,16,.036)[1];for(let i=0;i<n;i++)k.bead([p[0]+s*.004*Math.sin(i*.2),p[1]-i*.0112,p[2]+z],.0046,i%5===4?'#e83a4a':W);k.g.add(Z.ball([p[0],p[1]-n*.0112-.004,p[2]+z],[.0065,.010,.006],8),GL)}
    return hats(L,k)};
  return O}})
