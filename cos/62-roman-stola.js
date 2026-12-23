/* ===== 62 長街白袍｜斯托拉長衣＋披裹（古羅馬），普通 =====
   依據：stola 無袖長衣用肩帶固定、胸下繫帶、多褶垂到腳面、下襬加一道色邊；裡面 tunica 有袖；外面披 palla 大披巾。 */
({n:'長街白袍',leg:1,ds:.4,st:.6,out:4,sh:'leat',shc:'#a87444',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,O,BI}=c,W='#fbf6ea',W2='#e4d8c0',T1='#c8674a',T2='#a84e38',Y='#e2b866';
  top(c,{id:'tun',col:W,sheen:.2,v:.085,vw:.070,round:1,hem:hy+.12});
  sleeveT(c,{W:512,H:512,col:W,sheen:.2,t0:.02,t1:.52,r:[m?.086:.072,m?.086:.076],dp:.07,at:.1,wob:.010,wn:30,lin:W2,paint:(T,w,h)=>T.rect(w-24,0,24,h,W2)});
  {const T=new Tex(2048,512,W,.2);for(let x=0;x<2048;x+=40)T.line(P(`M${x} 0C${x+14} 170 ${x-14} 340 ${x} 512`),6,W2,{h:.3});O.push(part(bodice(g,th=>{const a=Math.abs(((th+180)%360+360)%360-180);return a<24?ny-.110:a<46?mix(ny-.110,ny-.035,ss(24,46,a)):a<58?ny-.030:a<122?mix(ny-.030,ny-.17,Math.sin((a-58)/64*Math.PI)):ny-.030},()=>hy+.22,v=>.014+.014*Math.sin(v*3.1),{nu:145,nv:20}),tx(T,.25,.004,{lin:rgb1(W2)})))}
  skirtT(c,{W:2048,H:1024,col:W,sheen:.2,grad:[[0,W],[1,'#f2e8d4']],y0:hy+.24,y1:-.825,off:.016,hem:m?[.32,.28]:[.315,.285],pw:.9,nu:301,nv:40,train:.05,leg:.7,fold:th=>folds(th,21,2)*.9,am:.020,fp:.45,lin:W2,paint:(T,w,h)=>{T.rect(0,h-120,w,120,T1);T.rect(0,h-132,w,10,Y);for(let x=30;x<w;x+=60)T.at(x,h-60,0,1,t=>t.line(P('M-30 20C-30 -20 0 -20 0 6C0 -20 30 -20 30 20'),6,W,{h:.6}))}});
  sash(c,hy+.232,.022,Y,{off:.028,sheen:.5});
  {const T=new Tex(512,2048,T1,.35);T.grad([[0,'#d4785a'],[1,T2]]);T.weave();for(let x=60;x<460;x+=52)T.line(P(`M${x} 0C${x+16} 700 ${x-16} 1400 ${x} 2048`),7,T2,{h:.25});for(const x of[14,498])T.line(P(`M${x} 0V2048`),20,Y,{h:.6});T.rect(0,1950,512,30,Y);drape(c,tx(T,.35,.004,{lin:rgb1(T2)}),{w:.23,wb:.23,len:.98,off:.078,back:.05,y0:.10})}
  {const k=new Kit();for(const s of[-1,1]){const p=H.at(s*.098,ny-.050,.024);k.g.add(Z.ball(p,[.012,.012,.007],14),Y)}O.push(...k.out(BI.chest))}
  O.head=g=>{const k=new Kit();for(let i=-13;i<=13;i++){const p=onH(i*7,42,.030)[1];k.c.add(Z.ball(p,[.0065,.0050,.005],8),i%2?T1:'#d98a68')}for(const s of[-1,1]){const e=onH(s*84,-8,.020)[1];k.g.add(Z.ball(e,[.006,.010,.005],10),Y)}return k};
  return O}})
