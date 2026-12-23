/* ===== 44 爵士流蘇｜1920 年代流蘇舞裙（美國），普通 =====
   依據：直筒低腰、及膝、無袖，隨動作甩動的流蘇，頭帶插一根羽毛，長珠鍊。素面布，只有流蘇和珠子。 */
({n:'爵士流蘇',st:1,sh:'leat',shc:'#22222c',base:{},build(g){const c=tl(g),{ny,hy,m,H}=c,B='#1f5f66',B2='#174a50',S='#cfe6e2';c.O.wear=[];
  const T=new Tex(2048,1024,B,.8);T.grad([[0,'#2a727a'],[1,B]]);T.weave();rep(T,2048,1024,146,128,t=>{for(const s of[-1,1])t.line(P(`M0 -50C${s*30} -20 ${s*30} 20 0 50`),4,'#4f98a0',{h:.6})});T.line(P('M0 10H2048'),16,S);const Q=tx(T,.8,.003,{lin:rgb1(B2)});
  const ty=th=>{const a=Math.abs(((th+180)%360+360)%360-180),f=a<90?a:180-a,dp=a<90?.175:.155;return ny-dp+(dp-.055)*ss(26,46,f)*(1-ss(58,86,f)*1.35)};
  c.O.push(part(bodice(g,ty,()=>hy+.05,.012,{nu:161,nv:30}),Q));
  for(const s of[1,-1])c.O.push(part(ribbon([H.at(s*.098,ny-.085,.012),H.at(s*.104,ny-.045,.014),[s*.106,ny-.006,.002],[s*.104,ny-.035,-.066],H.pos(180-s*32,ny-.10,.012)],.040,t=>t<.35?[0,.25,1]:t<.65?[0,1,0]:[0,.2,-1],c.BI.chest,{n:36}),plain(.8,{col1:B})));
  skirtT(c,{H:512,col:B2,sheen:.8,y0:hy+.09,y1:-.30,off:.012,hem:m?[.235,.21]:[.235,.215],pw:.8,fold:th=>.3*folds(th,6,1),am:.008,leg:1,lin:B2});
  sash(c,hy+.055,.040,S,{off:.020});
  /* 三層流蘇 */
  const F=new Tex(2048,512,S,.8);F.grad([[0,'#e4f4f0'],[1,'#a9cdc8']]);for(let x=0;x<2048;x+=11)F.line(P(`M${x} 0V512`),3,x%22?'#8fb8b4':'#f4fffc');for(let x=3;x<2048;x+=11)F.cut(P(`M${x} 60h3.5V512h-3.5Z`));const FQ=tx(F,.8,.003,{hipx:1,lin:rgb1('#a9cdc8')});
  for(const[a,b,o]of[[.045,-.125,.020],[-.075,-.245,.026],[-.195,-.385,.030]])c.O.push(part(skirt(g,{y0:hy+a,y1:hy+b-.0,off:o,off0:o,hem:m?[.232+o,.205+o]:[.235+o,.212+o],pw:1,nu:181,nv:12,fold:th=>folds(th,12,a*30),am:.010,leg:1}),Object.assign({},FQ)));
  beads(c,[[.060,.30,.0052,'#f4efe4'],[.052,.22,.0046,'#f4efe4'],[.044,.030,.0050,'#f4efe4']],{off:.022});
  hose(c,'#e8cdb8',{fat:-.003,a1:.96});
  c.O.head=g=>{const k=new Kit();k.c.add(Z.tube(Array.from({length:37},(_,i)=>onH(-180+i*10,33,.030)[1]),.0095,{n:90}),B);const[mt,p]=onH(60,36,.040);k.at(mt,p,q=>{q.g.add(Z.ball([0,0,.002],[.013,.013,.006],14),SV);q.c.add(Z.mv(Z.puff([[0,0],[.026,.05],[.034,.12],[.018,.18],[-.006,.205],[-.022,.14],[-.018,.06]],.004,[0,.1]),Z.mm(Z.rz(-8),Z.ry(-40)),[0,.004,-.003]),S)});return k};
  return c.O}})
