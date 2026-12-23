/* ===== 54 金塔暮色｜短上衣＋筒裙（緬甸），普通 =====
   依據：側邊扣的短上衣 yinbon eingyi，配及踝筒裙 htamein，裙身是 acheik 波浪橫紋；正式場合披薄披巾，髮髻插花，絨面夾腳鞋。 */
({n:'金塔暮色',leg:1,ds:.22,st:.35,out:2,sh:'leat',shc:'#8c2f4a',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,O,BI}=c,A1='#fbf2e4',P1='#c4507a',P2='#8c3462',Y='#f2c26a',W='#fff6ea',L_='#e58aa8',K='#2b2530';
  top(c,{id:'yin',hem:hy+.05,col:A1,sheen:.4,v:.060,vw:.050,round:1,paint:(T,side)=>side(0,t=>{t.line(P(`M.02 ${ny-.06}C.07 ${ny-.09} .11 ${ny-.12} .135 ${ny-.17}V${hy-.2}`),.008,'#e2d2b8',{h:.65})})});
  skirtT(c,{W:1024,H:256,col:A1,sheen:.4,y0:hy+.16,y1:hy+.035,off:.030,off0:.006,hem:m?[.20,.165]:[.195,.165],fold:()=>0,am:0,nv:10,lin:'#e2d2b8',paint:(T,w,h)=>T.line(P(`M0 ${h-14}H${w}`),12,'#e8d8bc')});
  const wave=(T,w,y,k,wd)=>{const p=new Path2D();for(let x=-10;x<=w+10;x+=6){const q=y+Math.sin(x/128*TAU)*26+Math.sin(x/64*TAU)*9;x<0?p.moveTo(x,q):p.lineTo(x,q)}T.line(p,wd,k,{h:.55})};
  skirtT(c,{W:2048,H:1536,col:P1,sheen:.6,y0:hy+.10,y1:-.80,off:.010,hem:m?[.222,.18]:[.21,.172],pw:.7,fold:th=>-1.4*Math.exp(-(((th-22)/4)**2))+.2*folds(th,4,1),am:.012,leg:.95,lin:P2,paint:(T,w,h)=>{T.rect(0,0,w,120,K);for(let y=180,i=0;y<h-150;y+=74,i++)wave(T,w,y,[P2,Y,L_,W,P2,L_][i%6],[40,9,26,7,30,12][i%6]);T.rect(0,h-130,w,130,P2);for(let x=64;x<w;x+=128)T.at(x,h-66,0,1,t=>bud(t,34,L_,Y))}});
  sleeveT(c,{col:A1,sheen:.4,r:[m?.076:.063,m?.052:.047],t1:.90,wob:.003,lin:'#e2d2b8',paint:(T,w,h)=>T.rect(w-30,0,30,h,'#efe0c6')});
  {const T=new Tex(256,1536,'#f4c9a4',.6);T.weave();for(const y of[90,1446])for(const q of[0,26,44])T.line(P(`M0 ${y+q-20}H256`),q?6:12,P2);for(const s of[1,-1])O.push(part(ribbon([H.at(s*.128,hy-.02,.060),H.at(s*.122,hy+.22,.034),H.at(s*.115,ny-.16,.026),[s*.108,ny-.020,.030],[s*.075,ny-.012,-.075],[s*.03,ny-.05,-.100],[0,ny-.055,-.104]],t=>.085+.03*ss(.6,1,t),t=>t<.45?[s*.15,.1,1]:t<.62?[0,1,-.1]:[0,.3,-1],p=>H.near(...p),{n:70,nv:7,uv:(u,v)=>[v,u*.98]}),tx((()=>{const q=new Tex(256,1536,'#f4c9a4',.6);q.weave();for(const y of[60,90,116])q.line(P(`M0 ${y}H256`),y===60?14:6,P2);return q})(),.6,.002)))}
  buttons(c,[[.055,ny-.085],[.100,ny-.118],[.134,ny-.175]],.0070,Y,{off:.014});
  O.head=g=>{const k=new Kit();for(let i=0;i<7;i++){const p=onH(50+i*13,38-i*5,.030)[1];k.c.add(Z.ball(p,[.011,.013,.010],10),i%2?'#ffd98a':'#fffdf2')}hairFlower(k,58,44,.028,['#f08aa8','#ffc0d0','#fff0e0'],.028);return k};
  return O}})
