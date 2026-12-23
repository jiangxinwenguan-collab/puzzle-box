/* ===== 76 白帽掌勺｜廚師，普通 ===== 雙排釦白上衣、細格長褲、半身圍裙、領巾、高帽；胸口繡一株小麥。 */
({n:'白帽掌勺',st:.95,ds:.9,out:3,sh:'leat',shc:'#22222a',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,O,BI}=c,W='#fbfaf5',K='#2a2c36',R='#c8403a',Y='#d8a83c';
  pants(c,{shape:'b_legg',col:'#8a8c98'});legT(c,{col:W,sheen:.15,r:.010,paint:(T,w,h)=>{for(let x=0;x<w;x+=64)T.rect(x,0,32,h,'rgba(42,44,54,.55)');for(let y=0;y<h;y+=64)T.rect(0,y,w,32,'rgba(42,44,54,.55)')}});
  top(c,{id:'chef',col:W,sheen:.15,hem:hy+.05,paint:(T,side)=>side(0,t=>{t.line(P(`M.070 ${ny-.02}C.082 ${ny-.2} .075 ${hy+.2} .070 ${hy-.1}`),.0035,'#cfcbbd',{h:.3});t.at(-.092,ny-.165,0,[S_,-S_],q=>{q.line(P('M0 34C-4 10 4 -14 0 -30'),4,Y,{h:.7});for(let i=0;i<4;i++)for(const s of[-1,1])q.at(0,-22+i*13,s*38,1,z=>z.fill(leafP(20,5),Y,{h:.7}));q.at(0,-30,0,1,z=>z.fill(leafP(20,5),Y,{h:.7}))})})});
  O.push(part(stand(g,{h:.040,r:1.24,gap:5,y:-.038}),plain(.15,{col1:W})));
  sleeveT(c,{W:512,H:512,col:W,sheen:.15,r:[m?.080:.066,m?.062:.055],wob:.004,lin:'#e4e0d2',paint:(T,w,h)=>{T.rect(w-96,0,96,h,W,{h:.75});T.rect(w-100,0,8,h,K);T.rect(w-14,0,14,h,K)}});
  skirtT(c,{W:1024,H:256,col:W,sheen:.15,y0:hy+.16,y1:hy-.09,off:.012,hem:m?[.215,.17]:[.225,.185],pw:.8,nv:14,leg:.9,fold:th=>.4*folds(th,5,2),am:.008,lin:'#e4e0d2',paint:(T,w,h)=>T.line(P(`M0 ${h-14}H${w}`),4,'#d4d0c2')});
  {const L=[];for(let i=0;i<5;i++)for(const s of[-1,1])L.push([s*(.044-i*.002),ny-.105-i*.052]);buttons(c,L,.0082,K,{off:.018,bone:BI.chest})}
  /* 圍裙 */
  {const T=new Tex(1024,1024,K,.15);T.weave();T.rect(330,250,364,260,'#343744',{h:.7});T.line(P('M330 250H694M330 250V510H694V250M512 250V510'),6,'#5a5e70');T.line(P('M12 0V1010H1012V0'),7,'#5a5e70');O.push(part(skirt(g,{y0:hy+.17,y1:-.42,a0:-72,a1:72,off:.042,hem:m?[.275,.24]:[.285,.25],pw:.8,nu:81,nv:28,leg:.8,fold:th=>.5*folds(th,6,2),am:.012}),tx(T,.15,.003,{hipx:1,lin:rgb1(K)})))}
  sash(c,hy+.170,.030,K,{off:.044,sheen:.2,hipx:1});bow(c,H.pos(180,hy+.170,.046),.050,K,{bone:BI.hip,tails:[[-.03,.17,.026],[.03,.19,.026]],tz:-.02});
  {const k=new Kit(),a=H.pos(48,hy+.17,.060);k.c.add(Z.mv(flat([[-.032,0],[.032,0],[.036,-.17],[-.030,-.18]],.006),Z.ry(48),a),W);k.c.add(Z.mv(flat([[-.031,-.13],[.034,-.125],[.035,-.142],[-.031,-.148]],.008),Z.ry(48),a),R);O.push(...k.out(BI.hip,{hipx:1}))}
  /* 領巾 */
  O.push(part(band(g,Array.from({length:25},(_,i)=>[-180+i*15,ny+.004-.036*Math.max(0,Math.cos((-180+i*15)*D))]),.030,.026,{n:97,h:.009}),plain(.4,{col1:R})));bow(c,H.at(0,ny-.060,.032),.030,R,{tails:[[-.018,.070,.030],[.020,.080,.030]]});
  O.cov=[7,15,.012];O.head=g=>{const k=new Kit();return hats([hat(g,[[1.06,.052],[1.10,.052],[1.10,.128],[1.05,.132]],W,{hard:1,tilt:-10,sheen:.15}),hat(g,[[.02,.262],[.60,.268],[1.05,.252],[1.34,.216],[1.32,.172],[1.09,.128]],W,{tilt:-10,sheen:.15,wave:(a,v)=>.010*Math.sin(a*9)*Math.sin(Math.PI*v)})],k)};
  return O}})
