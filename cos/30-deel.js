/* ===== 30 蒼原烈風｜Deel（蒙古），稀有 =====
   依據：左片蓋到右邊、右肩到右腋扣起，立領，寬布腰帶纏緊，馬靴。紋樣是捲雲形的織邊，色線刺繡，不用金線。 */
({n:'蒼原烈風',st:.8,ds:.6,out:4,sh:'leat',shc:'#5a3422',base:{},build(g){const c=tl(g),{ny,hy,m,H}=c,B='#2f5fa8',B2='#234a86',E='#f0e4c4',R='#d8622c';
  pants(c,{shape:'b_legg',col:'#26324e'});hose(c,'#5a3422',{a1:.80,fat:.012,sheen:.8,cuff:.08,peak:.02});c.O.cov=[7,15,.012];
  const ulzii=t=>{for(const s of[-1,1])t.line(curl(17,1.2,30,s),5,E,{h:.7})};
  const cloudy=(t,i)=>{t.line(circ(34),4,'rgba(190,215,250,.30)',{s:1});for(let k=0;k<4;k++)t.at(0,0,k*90,1,q=>q.line(curl(13,1.1,24),4,'rgba(190,215,250,.34)',{s:1}))};
  top(c,{id:'deel',col:B,sheen:.8,grad:[[0,'#376bb8'],[1,B]],paint:(T,side)=>{rep(T,3072,1200,170,150,cloudy);side(0,t=>{const q=`M0 ${ny+.02}C-.03 ${ny-.10} -.09 ${ny-.13} -.155 ${ny-.15}L-.165 ${hy-.2}`;t.line(P(q),.052,R,{h:.6});t.line(P(q),.034,'#26406e',{h:.62});t.line(P(q),.005,E,{h:.8})})}});
  c.O.push(part(stand(g,{h:.056,r:1.32,gap:5,y:-.040,fl:-.02}),plain(.6,{col1:R})));
  skirtT(c,{col:B,sheen:.8,grad:[[0,B],[1,B2]],H:1280,y0:hy+.14,y1:-.60,off:.018,hem:m?[.335,.30]:[.32,.285],pw:.8,fold:th=>folds(th,8,3),am:.020,lin:'#d8622c',leg:.9,paint:(T,w,h)=>{rep(T,w,h-190,170,150,cloudy);trim(T,w,h-170,150,'#26406e',96,ulzii,{line:R,lw:16});for(const y of[h-150,h-40])T.line(P(`M0 ${y}H${w}`),5,E,{h:.75});const x=w*.40;T.rect(x-40,0,80,h-170,'#26406e');for(const e of[x-40,x+40])T.line(P(`M${e} 0V${h-170}`),13,R);T.line(P(`M${x} 0V${h-170}`),7,E)}});
  sleeveT(c,{col:B,sheen:.8,grad:[[0,'#376bb8'],[1,B2]],r:[m?.078:.066,.050],wob:.006,paint:(T,w,h)=>{rep(T,w,h,190,170,cloudy);vtrim(T,w-190,170,h,'#26406e',110,ulzii,{line:R,lw:14})}});
  sash(c,hy+.135,.110,R,{off:.024,h:.012});for(const[y,k]of[[.165,'#e87a40'],[.108,'#b84a1e']])sash(c,hy+y,.026,k,{off:.033,h:.007});
  drop(c,.10,hy+.10,-.32,.060,'#e07038',{off:.050,out:.05});drop(c,.135,hy+.10,-.24,.055,R,{off:.048,out:.05});
  {const k=new Kit(),p=H.pos(0,hy+.135,.044);k.at(M.I,p,q=>{q.g.add(Z.ball([0,0,0],[.034,.028,.010],20),SV);q.j.add(Z.ball([0,0,.008],[.012,.012,.007],12),'#d84a3a');for(let i=0;i<8;i++)q.g.add(Z.ball([Math.sin(i*45*D)*.022,Math.cos(i*45*D)*.018,.009],.003,8),'#ffffff')});c.O.push(...k.out(c.BI.spine));buttons(c,[[-.045,ny-.112],[-.105,ny-.142],[-.150,ny-.20]],.0085,SV,{metal:1,off:.020})}
  c.O.head=g=>{const k=new Kit(),T=new Tex(1024,256,'#26406e',.7);trim(T,1024,120,110,null,102,ulzii,{line:R,lw:10});const fur=hat(g,[[1.02,.075],[1.16,.070],[1.24,.040],[1.20,.004],[1.04,-.012]],'#6a4630',{sheen:.3,wave:(a,v)=>.003*Math.sin(a*34)+.002*Math.sin(a*57+v*20)});k.c.add(Z.ball([0,1.688,-.045],.014,12),R);return hats([hat(g,[[.02,.190],[.30,.172],[.72,.110],[1.03,.055],[1.04,.02]],tx(T,.7,.003)),fur],k)};
  return c.O}})
