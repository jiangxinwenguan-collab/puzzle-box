/* ===== 69 麥浪紅繡｜紅繡襯衫＋織裙（烏克蘭），普通 =====
   依據：白襯衫 vyshyvanka 的肩、袖口、領口十字繡，方格毛織裙 plakhta 配前圍裙 zapaska，紅珊瑚珠鍊，花環 vinok 後面垂彩帶。 */
({n:'麥浪紅繡',leg:1,ds:.5,st:.65,out:3,sh:'boot',shc:'#a8322e',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,O,BI}=c,W='#fbf8f0',R='#c8303a',K='#2a2630',Y='#f0c04a',GN='#4f9060',BL='#4a7ac8';
  /* 十字繡：小方格拼的菱花 */
  const x9=['....R....','...RKR...','.R.RRR.R.','.RRR.RRR.','RKR.K.RKR','.RRR.RRR.','.R.RRR.R.','...RKR...','....R....'],xs=(t,s)=>x9.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='.')t.rect((i-4.5)*s,(j-4.5)*s,s*.9,s*.9,q==='R'?R:K,{h:.62})}));
  const row=(T,L,y,h)=>{for(let x=h*.5;x<L;x+=h)T.at(x,y+h/2,0,1,t=>xs(t,h/10));for(const e of[y-h*.10,y+h*1.08])T.rect(0,e-3,L,h*.06,R,{h:.6})};
  top(c,{id:'vysh',col:W,sheen:.12,v:.070,vw:.042,round:1,hem:hy+.10,paint:(T,side)=>side(0,t=>{t.at(0,ny-.17,90,[S_,S_],q=>q.at(-150,-34,0,1,z=>row(z,300,0,68)));t.at(0,ny,0,1,q=>{})})});
  O.push(part(stand(g,{h:.026,r:1.24,gap:4,y:-.036}),plain(.2,{col1:R})));
  sleeveT(c,{W:1536,H:1024,col:W,sheen:.12,raw:1,t0:.02,t1:.95,r:t=>(m?.074:.062)+.038*Math.sin(Math.PI*cl(t))-(t>.88?.018:0),dp:.04,at:.2,wob:.008,wn:38,lin:'#e4dccc',paint:(T,w,h)=>{T.at(330,0,90,1,t=>row(t,h,0,170));T.at(w-10,0,90,1,t=>row(t,h,8,104));for(let i=0;i<5;i++)for(let j=0;j<5;j++)T.at(560+i*170+(j%2)*85,100+j*200,0,1,t=>xs(t,7))}});
  skirtT(c,{W:3072,H:1280,col:R,sheen:.2,y0:hy+.16,y1:-.66,off:.014,hem:m?[.31,.28]:[.31,.285],pw:.9,nu:221,leg:.75,fold:th=>.7*folds(th,11,2),am:.018,lin:W,paint:(T,w,h)=>{const s=h/8,n=Math.round(w/s/2)*2,dx=w/n;for(let i=0;i<n;i++)for(let j=0;j<8;j++){T.rect(i*dx,j*s,dx,s,(i+j)%2?'#8a2430':'#a83038');T.at((i+.5)*dx,(j+.5)*s,0,1,t=>(i+j)%2?dia(t,s*.36,Y,'#8a2430',GN):dia(t,s*.30,W,R,K));T.rect(i*dx,j*s,dx,5,K);T.rect(i*dx,j*s,5,s,K)}}});
  /* 襯衣下襬花邊與前圍裙 */
  skirtT(c,{W:2048,H:128,col:W,sheen:.12,y0:-.60,y1:-.70,off:.0,hem:m?[.312,.282]:[.312,.287],pw:.2,nu:121,nv:6,leg:.75,fold:()=>0,am:0,lin:W,paint:(T,w,h)=>{T.at(0,0,0,1,t=>row(t,w,52,60))}});
  {const T=new Tex(1024,1280,K,.2);T.weave();for(const y of[260,560,860])T.at(0,0,0,1,t=>{for(let x=64;x<1024;x+=128)t.at(x,y,0,1,q=>dia(q,50,[Y,R,BL][(y/300|0)%3],K,W));for(const e of[y-80,y+80])t.rect(0,e-6,1024,12,[R,Y,GN][(y/300|0)%3])});for(let x=64;x<1024;x+=128)T.at(x,1120,0,1,t=>bud(t,46,x%256<128?R:Y,GN,6));O.push(part(skirt(g,{y0:hy+.16,y1:-.52,a0:-36,a1:36,off:.032,hem:m?[.30,.29]:[.30,.295],pw:.9,nu:61,nv:28,leg:.75,fold:th=>.5*folds(th,11,2),am:.018}),tx(T,.25,.003,{hipx:1,lin:rgb1(K)})))}
  {const T=new Tex(2048,128,R,.4);for(let x=32;x<2048;x+=64)T.at(x,64,0,1,t=>dia(t,40,Y,R,W));sash(c,hy+.165,.042,tx(T,.4,.003),{hipx:1,off:.038});for(const[x,l]of[[.100,-.36],[.130,-.30]])drop(c,x,hy+.15,l,.034,R,{hipx:1,off:.046,out:.09})}
  hose(c,'#a8322e',{a1:.62,fat:.004,sheen:.9,cuff:.06});
  beads(c,[[.052,.036,.0072,R],[.066,.060,.0076,R],[.080,.088,.0080,[R,R,R,Y]],[.094,.120,.0084,R]],{off:.014});
  O.head=g=>{const k=new Kit();for(let i=-8;i<=8;i++){const a=i*15,[mt,p]=onH(a,42-Math.abs(i)*.5,.034);k.at(mt,p,q=>{for(const s of[-1,1])q.c.add(Z.mv(Z.puff([[0,0],[.009,.014],[0,.034],[-.009,.014]],.003),Z.rz(s*64),[0,-.004,-.004]),GN)});hairFlower(k,a,42-Math.abs(i)*.5,.022+.006*((i+8)%3===0),[[R,'#e8606a','#ffb0a8'],[W,'#fff4d8',Y],[Y,'#ffd97a','#fff0c0'],[BL,'#8ab0f0',W]][(i+8)%4],.038)}
    /* 後面彩帶 */for(const[a,cc,l]of[[150,R,.40],[165,Y,.44],[180,BL,.46],[195,GN,.44],[210,R,.40]]){const p=onH(a,34,.046)[1];k.c.add(Z.mv(Z.puff([[-.009,0],[.009,0],[.011,-l*.98],[0,-l*.94],[-.011,-l]],.0022),Z.mm(Z.ry(a),Z.rx(-7)),[p[0],p[1],p[2]-.006]),cc)}return k};
  return O}})
