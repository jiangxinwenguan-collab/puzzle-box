/* ===== 49 藍衫歲月｜客家藍衫（台灣），普通 =====
   依據：大青染的藍布、右開大襟、長到膝、平面剪裁沒有接袖；袖口反折當口袋；年輕女子在大襟鑲一道闌干花邊；布釦 5 顆；下穿寬黑褲。 */
({n:'藍衫歲月',st:.8,ds:.7,out:3,sh:'snea',shc:'#2a2c34',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,O,BI}=c,B='#2f62a4',B2='#234c86',K='#23252d',W='#f4f1e8',R='#d2525a',Y='#ecc25a',GN='#6fae8c';
  const lan=(T,L,q,v)=>{/* 闌干：織帶小花 */T.at(0,0,0,1,t=>{t.rect(0,0,v?q:L,v?L:q,K);for(const e of[q*.10,q*.90])t.line(P(v?`M${e} 0V${L}`:`M0 ${e}H${L}`),q*.07,Y,{h:.6});for(let i=0,s=q*.92;i*s<L;i++)t.at(v?q/2:(i+.5)*s,v?(i+.5)*s:q/2,0,1,z=>i%2?bud(z,q*.27,R,Y):bud(z,q*.22,W,GN,4))})};
  pants(c,{shape:'b_slac',col:K,fat:.012});O.wear[0][2].sat=.2;
  top(c,{id:'lans',col:B,sheen:.15,paint:(T,side)=>side(0,t=>{const q=P(`M0 ${ny}C-.005 ${ny-.075} -.06 ${ny-.10} -.11 ${ny-.125}C-.15 ${ny-.145} -.165 ${ny-.18} -.168 ${ny-.22}V${hy-.3}`);t.line(q,.046,K);t.line(q,.034,'#f3e7c8',{h:.55});t.line(q,.022,R,{h:.6});t.line(q,.006,Y,{h:.7})})});
  O.push(part(stand(g,{h:.034,r:1.24,gap:2,y:-.040}),plain(.2,{col1:K})));
  skirtT(c,{W:2048,H:1024,col:B,sheen:.15,grad:[[0,B],[1,B2]],y0:hy+.24,y1:-.40,off:.018,off0:.007,hem:m?[.285,.225]:[.265,.215],pw:.9,fold:th=>.8*folds(th,6,3),am:.014,leg:.85,lin:'#86aede',paint:(T,w,h)=>{const x=w*.295;T.rect(x-30,0,60,h,K);T.rect(x-20,0,40,h,'#f3e7c8');T.rect(x-12,0,24,h,R);T.line(P(`M${x} 0V${h}`),5,Y);T.rect(0,h-16,w,16,B2)}});
  /* 寬袖反折：袖口露出闌干與淺色裡布 */
  sleeveT(c,{W:1024,H:512,col:B,sheen:.15,r:[m?.082:.068,m?.078:.068],dp:.035,t0:.02,t1:.86,wob:.005,lin:W});
  sleeveT(c,{W:512,H:1024,col:W,sheen:.2,raw:1,t0:.66,t1:.88,r:()=>m?.087:.076,dp:.040,at:0,full:.1,wob:.004,lin:W,paint:(T,w,h)=>{T.rect(0,0,w,h,'#9cc0e6');T.at(40,0,0,1,t=>lan(t,h,170,1));T.at(330,0,0,1,t=>lan(t,h,90,1))}});
  {const k=new Kit();for(const[x,y]of[[-.012,ny-.030],[-.060,ny-.098],[-.120,ny-.130],[-.158,ny-.20],[-.160,ny-.29]]){const p=H.at(x,y,.018);k.c.add(Z.ball(p,[.008,.008,.006],10),Y);k.c.add(Z.tube([[p[0]-.016,p[1]-.004,p[2]-.002],[p[0],p[1],p[2]+.001],[p[0]+.016,p[1]+.004,p[2]-.002]],.0028,{n:10}),K)}O.push(...k.out(BI.chest))}
  O.head=g=>{const k=new Kit();hairFlower(k,60,30,.026,[R,'#f0a0a0','#ffe0d0'],.028);hairFlower(k,72,18,.019,[W,'#fff3d0',Y],.028);const[mt,p]=onH(150,36,.040);k.at(mt,p,q=>{q.g.add(Z.line([-.05,-.012,.004],[.05,.012,.004],.0032),SV);q.g.add(Z.ball([.05,.012,.004],.007,10),SV)});return k};
  return O}})
