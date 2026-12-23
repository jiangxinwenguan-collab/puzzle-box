/* ===== 52 水月紅羅｜紅羅大袖衣＋長裙（韓國・高麗），史詩 =====
   依據：高麗佛畫裡供養婦人的樣子：紅色紗羅上衣壓雲紋、袖口寬、長裙拖地、腰上長綬帶，頭上花飾；用金泥畫圓窠花草。不放佛教圖像。 */
({n:'水月紅羅',leg:1,ds:.4,st:.6,out:6,sh:'leat',shc:'#e8d2a0',base:{er:0},tie:'#c8343c',build(g){const c=tl(g),{ny,hy,m,H,J,O,BI}=c,R='#b8283a',R2='#8c1a2c',IV='#f6ecd2',GN='#3c7a6a',GO='#e6b24c',BL='#27508a';
  const med=(t,r)=>{t.gold(circ(r),r*.045,GL);for(let i=0;i<8;i++)t.at(0,0,i*45,1,q=>{q.goldF(leafP(r*.80,r*.15),GO,r*.02);q.at(0,-r*.70,22,1,z=>z.gold(curl(r*.13,1.2,0),r*.03,GL))});t.goldF(circ(r*.18),GO,r*.03)};
  const cld=(t,s)=>t.at(0,0,0,s,q=>q.gold(P('M-60 16C-84 12 -78 -16 -54 -12C-52 -40 -14 -42 -10 -22C2 -44 40 -36 34 -10C58 -16 70 12 48 16Z'),4,'#f0b45a'));
  const pat=(T,w,h,s=1)=>rep(T,w,h,250*s,190*s,(t,i,j)=>(i+j)%3?cld(t,.95*s):med(t,58*s));
  const band_=(T,w,y,h)=>{T.rect(0,y,w,h,GN,{s:1});for(const[q,l]of[[0,13],[h,13]])T.gold(P(`M0 ${y+q}H${w}`),l,GL);for(let x=h*.6;x<w;x+=h*1.2)T.at(x,y+h/2,0,1,t=>{med(t,h*.34);t.at(h*.6,0,0,1,q=>q.goldF(starP(h*.13,.5,4),GL,2))})};
  top(c,{id:'gory',col:R,sheen:1,v:.12,arm:1,paint:(T,side)=>pat(T,3072,1200,.8)});
  {const T=new Tex(2048,140,GN,1);band_(T,2048,8,124);cross(c,[[IV,.036,.022],[BL,.024,.006],[tx(T,1,.005),.052,-.018]],{deep:.23})}
  /* 內長裙：象牙白細褶，金泥花邊 */
  const nu=241,nv=44;skirtT(c,{W:4096,H:1536,col:IV,sheen:.8,grad:[[0,IV],[1,'#ead8b0']],y0:hy+.18,y1:-.835,off:.012,hem:m?[.37,.35]:[.39,.37],pw:.9,nu,nv,train:.16,leg:.55,fold:th=>folds(th,17,2),am:.022,fp:.6,lin:R,paint:(T,w,h)=>{rep(T,w,h-250,360,240,(t,i,j)=>med(t,48));band_(T,w,h-210,190)}});
  O.push(edge(O[O.length-1],rowIx(nu,nv,nv-1),.006,GL,{nv:7}));
  /* 外衣：前開、到膝上 */
  const n2=161,v2=32;skirtT(c,{W:3072,H:1024,col:R,sheen:1.1,grad:[[0,R],[1,R2]],a0:24,a1:336,y0:hy+.20,y1:-.40,off:.030,hem:m?[.37,.34]:[.375,.345],pw:.85,nu:n2,nv:v2,leg:.6,fold:th=>folds(th,8,4),am:.022,lin:GO,paint:(T,w,h)=>{pat(T,w,h-150);band_(T,w,h-134,124);for(const x of[0,w-70]){T.rect(x,0,70,h,GN,{s:1});for(const q of[6,64])T.gold(P(`M${x+q} 0V${h}`),11,GL);for(let y=60;y<h;y+=110)T.at(x+35,y,0,1,t=>t.goldF(starP(24,.5,8),GL,2))}}});
  {const e=O[O.length-1];O.push(edge(e,rowIx(n2,v2,v2-1),.006,GL,{nv:7}))}
  sleeveT(c,{W:1536,H:1536,col:R,sheen:1.1,r:[m?.084:.070,m?.086:.074],dp:.42,at:.24,full:.62,t1:.95,wob:.012,lin:IV,paint:(T,w,h)=>{pat(T,w-200,h,1.1);T.at(w-6,0,90,1,t=>band_(t,h,6,170))}});
  for(const q of O.slice(-2))O.push(edge(q,colIx(50,48),.0055,GL,{nv:7}));
  /* 高腰帶與長綬帶 */
  sash(c,hy+.195,.056,BL,{off:.034});sash(c,hy+.195,.014,GL,{off:.044,h:.004});
  {const T=new Tex(192,1536,BL,1);for(const x of[10,182])T.gold(P(`M${x} 0V1536`),10,GL);for(let y=100;y<1500;y+=190)T.at(96,y,0,1,t=>med(t,60));const Q=tx(T,1,.005);bow(c,H.at(0,hy+.190,.050),.075,BL,{bone:BI.spine,tails:[],hipx:1});for(const[x,l]of[[-.045,-.66],[.050,-.58]])drop(c,x,hy+.18,l,.056,Q,{off:.054,out:.16,dx:x*.6})}
  {const k=new Kit(),p=H.at(0,hy+.190,.066);k.gem(p,.013,'#4fc0a0',GL);O.push(...k.out(BI.spine,{hipx:1}))}
  beads(c,[[.060,.055,.0056,['#ffffff','#ffffff',GL]],[.080,.100,.0060,['#4fc0a0','#ffffff']]],{off:.016});
  O.head=g=>{const k=new Kit();/* 花冠 */for(let i=-3;i<=3;i++){const s=1-Math.abs(i)*.14;hairFlower(k,i*20,45-Math.abs(i)*2.5,.034*s,i%2?['#ffffff','#ffe4dc','#ffd0c8']:['#d8384a','#f07a7a','#ffd8c8'],.034)}for(let i=-9;i<=9;i++){const p=onH(i*8,36,.031)[1];k.bead(p,.0044,i%3?'#ffffff':'#4fc0a0')}for(const s of[-1,1]){const p=onH(s*78,24,.032)[1];k.g.add(Z.ball(p,.007,10),GL);for(let i=0;i<8;i++)k.bead([p[0],p[1]-.013-i*.0105,p[2]],.0042,i%3===2?'#d8384a':'#ffffff');k.g.add(Z.ball([p[0],p[1]-.105,p[2]],[.006,.010,.005],8),GL)}return k};
  return O}})
