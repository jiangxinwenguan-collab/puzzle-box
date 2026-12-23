/* ===== 18 夏夜螢火｜浴衣（日本），普通 =====
   依據：棉布單衣、左襟在上，配半幅帶（約 12～15 公分），打簡單的結；赤腳穿木屐。圖樣是藍底白牽牛花。 */
({n:'夏夜螢火',leg:1,st:.4,ds:.2,out:4,sh:'snea',shc:'#f2ddc8',zori:['#c8434e','#a8763e'],base:{},build(g){const c=tl(g),{ny,hy,m,H}=c,B='#27407c',W='#f4f6fb',L_='#a9c1ea',O1='#e9b949';
  const asa=(t,r,i)=>t.at(0,0,i*31,1,q=>{q.fill(circ(r),i%3?W:L_,{h:.5});for(let k=0;k<5;k++)q.at(0,0,k*72,1,z=>z.fill(P(`M0 0L${-r*.10} ${-r*.92}H${r*.10}Z`),i%3?'#b9cdf0':W));q.fill(circ(r*.20),'#f6e9a8')});
  const pat=(T,w,h,s,k)=>{const r=rnd(k);rep(T,w,h,300*s,250*s,(t,i,j)=>{t.at((r()-.5)*60*s,(r()-.5)*50*s,0,s,q=>{q.line(P('M-90 40C-40 -50 40 70 100 -20'),5,L_);for(const[x,y,a]of[[-60,30,-60],[58,30,120]])q.at(x,y,a,1,z=>z.fill(P('M0 0C24 -6 30 -34 0 -50C-30 -34 -24 -6 0 0Z'),'#5f83c4'));asa(q,46,i+j);q.at(80,-34,0,.6,z=>asa(z,46,i+j+1))})});for(let i=0;i<w*h/26000;i++)T.fill(circ(3.4,r()*w,r()*h),'#f4e58a')};
  top(c,{id:'yuk',col:B,v:.115,arm:1,sheen:.2,paint:T=>pat(T,3072,1200,.62,5)});cross(c,[['#f7f2e8',.036,.016],[B,.050,-.010]],{deep:.215});
  skirtT(c,{H:1536,col:B,sheen:.2,y0:hy+.16,y1:-.79,a0:-34,a1:352,off:.014,hem:m?[.245,.185]:[.225,.175],pw:.8,fold:(th)=>.3*folds(th,5,2)+(th>326?-1.4:0),am:.012,lin:'#dfe6f4',paint:(T,w,h)=>pat(T,w,h,1,9)});
  sleeveT(c,{H:1024,col:B,sheen:.2,r:[m?.080:.066,m?.080:.066],dp:.34,at:.28,full:.40,t1:.92,wob:.008,lin:'#dfe6f4',paint:(T,w,h)=>pat(T,w,h,1.0,3)});
  sash(c,hy+.165,.125,O1,{off:.026,h:.009});sash(c,hy+.165,.020,'#c8434e',{off:.036,h:.005});
  {const p=H.pos(180,hy+.165,.034);for(const s of[1,-1]){c.O.push(part(ribbon([[0,p[1],p[2]],[s*.07,p[1]+.045,p[2]-.045],[s*.15,p[1]+.030,p[2]-.030],[s*.08,p[1]-.02,p[2]-.012],[0,p[1],p[2]]],t=>.085+.02*Math.sin(t*3),[0,.2,-1],c.BI.spine,{n:36}),plain(.6,{col1:O1})));c.O.push(part(ribbon([[s*.01,p[1],p[2]-.02],[s*.045,p[1]-.10,p[2]-.04],[s*.06,p[1]-.20,p[2]-.045]],.070,[0,0,-1],c.BI.spine,{n:18}),plain(.6,{col1:'#d8a43a'})))}const k=new Kit();k.c.add(Z.ball([0,p[1],p[2]-.03],[.026,.036,.024],14),'#f2cc6a');c.O.push(...k.out(c.BI.spine))}
  c.O.head=g=>{const k=new Kit(),[mt,p]=onH(56,36,.032);k.at(mt,p,q=>{for(const[x,y,r,cc]of[[0,0,.026,W],[.030,-.016,.018,L_]]){for(let i=0;i<5;i++)q.c.add(Z.mv(Z.puff([[0,0],[r*.55,r*.7],[0,r],[-r*.55,r*.7]],.003,[0,r*.5]),Z.mm(Z.rz(i*72),Z.rx(16)),[x,y,0]),cc);q.c.add(Z.ball([x,y,.005],r*.2,8),'#f4e58a')}});return k};
  return c.O}})
