/* ===== 29 靛染流雲｜紗麗（印度），普通 =====
   依據：最常見的 Nivi 穿法：一端塞進襯裙、繞腰一圈，肚臍下方打一疊整齊的褶，布尾 pallu 斜過胸前披到左肩後面；裡面是合身短上衣 choli。靛藍素布、白色染點、窄織邊。 */
({n:'靛染流雲',leg:1,st:.5,ds:.3,sh:'snea',shc:'#c99a6a',base:{},build(g){const c=tl(g),{ny,hy,m,H,J}=c,B='#2c4a94',B2='#1e3472',W='#eef2fb',E='#d8893a';
  const dots=(T,w,h,s)=>rep(T,w,h,150*s,130*s,t=>{for(let i=0;i<6;i++)t.at(0,0,i*60,1,q=>q.fill(circ(5*s,0,-17*s),W,{h:.45}));t.fill(circ(5*s),W,{h:.45})});
  top(c,{shape:'t_tee',id:'choli',col:E,v:.115,vw:.078,round:1,grad:[[0,'#e29a4c'],[1,E]],paint:(T,side)=>{for(const b of[0,1])side(b,t=>t.fill(P(`M-.5 ${hy+.235}H.5V${hy-.3}H-.5Z`),B))}});
  skirtT(c,{H:1280,col:B,grad:[[0,B],[1,B2]],y0:hy+.16,y1:-.835,off:.012,hem:m?[.27,.25]:[.26,.24],pw:.95,nu:301,fold:th=>{const a=((th+180)%360+360)%360-180;return a>-26&&a<26?knife(a+26,52)*1.0+.6:.35*folds(th,6,3)},am:.016,fp:.4,lin:'#5a78c0',paint:(T,w,h)=>{dots(T,w,h-150,1);T.rect(0,h-120,w,120,E);for(const y of[h-120,h-96])T.line(P(`M0 ${y}H${w}`),8,W);for(let x=30;x<w;x+=60)T.at(x,h-46,0,1,t=>t.fill(P('M-20 24L0 -24L20 24Z'),W))}});
  /* pallu：右腰→左肩→背後垂下 */
  const T=new Tex(512,2048,B,.4);T.grad([[0,B],[1,B2]]);T.weave();dots(T,512,1750,1);T.rect(0,1790,512,258,E);for(const y of[1790,1820,1990])T.line(P(`M0 ${y}H512`),8,W);for(let x=32;x<512;x+=64)T.at(x,1900,0,1,t=>t.fill(P('M0 -50L24 0L0 50L-24 0Z'),W));for(const x of[0,466]){T.rect(x,0,46,1790,E);T.line(P(`M${x?466:46} 0V1790`),6,W)}const Q=tx(T,.4,.003,{lin:rgb1('#5a78c0')});
  {const at=(th,y,o)=>H.pos(th,y,o),pts=[at(-78,hy+.145,.026),at(-40,hy+.195,.030),at(-8,hy+.275,.034),at(22,ny-.16,.030),[.112,ny-.045,.055],[.135,ny+.002,-.015],[.130,ny-.09,-.120],[.125,ny-.30,-.165],[.120,ny-.56,-.19],[.115,ny-.82,-.21]];
   c.O.push(part(ribbon(pts,t=>mix(.215,.165,ss(.1,.4,t))+.04*ss(.5,1,t),(t)=>{const p=smooth2(pts,41)[Math.round(t*40)];return t<.36?[p[0]*1.2,.12,p[2]+.02]:t<.50?[.15,1,.1-(t-.36)*4]:[.12,.05,-1]},p=>p[1]>ny-.36||p[2]>0?H.near(...p):[c.BI.chest,SK,0,150,105,0],{n:110,nv:15,cup:-.0,uv:(u,v)=>[v,u]}),Q))}
  beads(c,[[.056,.050,.0045,'#e8b860']]);
  c.O.head=g=>{const k=new Kit();for(const s of[-1,1]){const[,p]=onH(s*80,-14,.020);k.g.add(Z.ball([p[0]+s*.006,p[1]-.018,p[2]+.02],[.008,.010,.006],10),'#d8a860')}for(let i=0;i<8;i++){const[,p]=onH(110+i*10,30-i*2,.034);k.c.add(Z.ball(p,[.010,.012,.010],8),'#fffdf4')}return k};
  return c.O}})
