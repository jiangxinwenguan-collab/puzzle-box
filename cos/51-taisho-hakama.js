/* ===== 51 櫻道晨讀｜女學生袴（日本・大正時代），普通 =====
   依據：矢絣（箭羽紋）小袖配高腰女袴，腰帶在前面打結，腳穿編上靴，頭上繫大緞帶。 */
({n:'櫻道晨讀',leg:1,ds:.55,st:.75,out:3,sh:'boot',shc:'#5a3a2c',base:{er:0},build(g){const c=tl(g),{ny,hy,m,H,O,BI}=c,V1='#7d4d8e',W='#fbf6ef',R='#8c2f45',R2='#6e2236',P1='#f6c3cc';
  const ya=(T,w,h,s)=>{/* 箭羽 */for(let i=0,x=0;x<w;x+=s,i++)for(let y=(i%2)*-s*1.5;y<h+s*3;y+=s*3)T.at(x+s/2,y,0,1,t=>{const L=s*.46,q=s*1.42,sg=i%2?-1:1;for(const e of[-1,1])t.fill(P(`M0 ${-q*.5}L${e*L} ${-q*.5-L*sg}V${q*.5-L*sg}L0 ${q*.5}Z`),e*sg>0?V1:'#9668a8',{h:.5})})};
  top(c,{id:'yag',col:W,sheen:.3,v:.115,arm:1,paint:T=>ya(T,3072,1200,72)});cross(c,[['#fbd9de',.036,.018],[W,.018,.004],[V1,.044,-.010]],{deep:.205});
  sleeveT(c,{W:1024,H:1536,col:W,sheen:.3,r:[m?.078:.066,m?.078:.066],dp:.40,at:.26,full:.36,t1:.92,wob:.009,lin:P1,paint:(T,w,h)=>ya(T,w,h,128)});
  skirtT(c,{W:4096,H:1024,col:R,sheen:.4,grad:[[0,R],[1,R2]],y0:hy+.25,y1:-.68,off:.018,off0:.014,hem:m?[.36,.31]:[.35,.31],pw:.85,nu:361,fold:th=>{const a=((th+180)%360+360)%360-180;return knife(th,26)*.6-(Math.abs(a)<3?1:0)},am:.018,fp:.45,leg:.8,lin:R2,paint:(T,w,h)=>{for(let i=0;i<13;i++)T.at(w*.60+i*70-400,h-90-((i*137)%260),i*40,1,t=>{for(let k=0;k<5;k++)t.at(0,0,k*72,1,q=>q.fill(P('M0 0C15 -12 13 -34 4 -38L0 -32L-4 -38C-13 -34 -15 -12 0 0Z'),i%3?P1:W,{h:.6}));t.fill(circ(5),'#e8b860')})}});
  hose(c,'#5a3a2c',{a1:.70,fat:.006,sheen:.8,cuff:.06});
  sash(c,hy+.245,.034,R2,{off:.026});{const p=H.at(.045,hy+.235,.040);bow(c,p,.052,R,{bone:BI.spine,tails:[[-.012,.30,.028],[.026,.24,.028]],tz:.09,hipx:1})}
  O.head=g=>{const k=new Kit(),[mt,p]=onH(150,40,.040);k.at(mt,p,q=>{for(const s of[-1,1]){q.c.add(Z.mv(Z.puff([[0,-.012],[.050,-.040],[.090,-.030],[.098,.020],[.075,.048],[.040,.034],[0,.012]].map(([x,y])=>[x*s,y]),.014),Z.ry(s*-16),[0,0,.004]),'#d8465e');q.c.add(Z.mv(Z.puff([[-.012,0],[.014,0],[.026,-.110],[.004,-.098],[-.014,-.112]],.005),Z.rz(s*20),[s*.012,-.006,-.002]),'#c03850')}q.c.add(Z.ball([0,0,.012],[.014,.017,.012],12),'#e8607a')});return k};
  return O}})
