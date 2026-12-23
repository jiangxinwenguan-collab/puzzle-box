/* ===== 40 山谷牧歌｜圍裙裝（阿爾卑斯・德奧），普通 =====
   依據：合身背心式上衣（前開）、裡面白色短上衣、腰部抽褶的寬裙、只蓋前面的窄圍裙。蝴蝶結打在前面正中，不用左右代表婚姻狀態的現代說法。 */
({n:'山谷牧歌',st:.9,out:3,sh:'leat',shc:'#3a2a26',base:{},build(g){const c=tl(g),{ny,hy,m,H,J}=c,GN='#3f6b4a',W='#fbf8f0',B='#2f4c6e',AP='#e9d9c8';
  top(c,{shape:'t_tee',id:'dirn',col:W,sheen:.15,v:.135,vw:.088,sq:0,round:1,paint:(T,side)=>side(0,t=>t.line(P(`M-.10 ${ny-.10}C-.08 ${ny-.17} .08 ${ny-.17} .10 ${ny-.10}`),.010,'#e6e0d0'))});
  /* 泡泡袖 */
  for(const s of[1,-1]){const U=J[s>0?'uaL':'uaR'],E=J[s>0?'laL':'laR'],d=V.nz(V.sub(E,U)),n1=V.nz(V.cr(d,[0,0,1])),n2=V.cr(d,n1),CL=s>0?c.BI.clL:c.BI.clR,b=s>0?c.BI.ubL:c.BI.ubR;c.O.push(part(sheet(97,14,(u,v)=>{const a=u*TAU,q=V.add(U,d,-.022+v*.165),r=(m?.066:.054)+.036*Math.sin(Math.PI*cl(v*1.08))**.7+.004*Math.sin(a*18)*Math.sin(Math.PI*v)+(v>.92?.006:0),k=ss(.05,.5,v);return{p:V.add(V.add(q,n1,Math.cos(a)*r),n2,Math.sin(a)*r),w:[CL,b,0,255*(1-k),255*k,0],o:q,ao:.9+.1*Math.sin(a*18),uv:[u,v]}}),plain(.2,{col1:W})))}
  const T=new Tex(2048,768,GN,.4);T.grad([[0,'#4a7a56'],[1,GN]]);T.weave();rep(T,2048,768,120,110,t=>t.fill(circ(5),'#86a98a'));T.line(P('M0 10H2048'),18,'#28442f');T.line(P('M1024 0V768'),8,'#28442f');for(let i=0;i<6;i++){const y=90+i*95;for(const s of[-1,1])T.fill(circ(9,1024+s*46,y),'#d8d8dc',{m:1,h:.8});if(i<5)T.line(P(`M978 ${y}L1070 ${y+95}M1070 ${y}L978 ${y+95}`),7,'#e8d6c0',{h:.7})}
  const ty=th=>{const a=Math.abs(((th+180)%360+360)%360-180);return a<40?ny-.215:a<75?mix(ny-.215,ny-.10,ss(40,75,a)):a<112?ny-.165:mix(ny-.165,ny-.12,ss(112,150,a))};
  c.O.push(part(bodice(g,ty,()=>hy+.105,.0095,{nu:145}),tx(T,.4,.004,{lin:rgb1('#28442f')})));
  for(const s of[1,-1])c.O.push(part(ribbon([H.at(s*.112,ny-.13,.010),H.at(s*.118,ny-.065,.012),[s*.115,ny-.008,.005],[s*.112,ny-.05,-.075],H.pos(180-s*36,ny-.14,.010)],.034,t=>t<.35?[0,.25,1]:t<.65?[0,1,0]:[0,.2,-1],c.BI.chest,{n:40}),plain(.4,{col1:GN})));
  skirtT(c,{H:1024,col:B,sheen:.25,grad:[[0,B],[1,'#253e5c']],y0:hy+.115,y1:-.52,off:.010,hem:m?[.37,.35]:[.36,.34],bell:.02,pw:.75,nu:241,leg:.8,fold:th=>folds(th,22,2),am:.016,fp:.45,lin:W,paint:(T,w,h)=>{rep(T,w,h-90,128,116,t=>bud(t,13,'#e6ecf4','#e8b84a'));T.line(P(`M0 ${h-70}H${w}`),14,'#a8443c');T.line(P(`M0 ${h-44}H${w}`),6,W)}});
  skirtT(c,{W:1024,H:1024,col:AP,sheen:.4,grad:[[0,'#f0e3d4'],[1,AP]],a0:-37,a1:37,y0:hy+.118,y1:-.475,off:.026,off0:.018,hem:m?[.385,.365]:[.375,.355],bell:.02,pw:.75,nu:101,leg:.8,fold:th=>folds(th,22,2),am:.013,fp:.45,lin:'#e0cfba',paint:(T,w,h)=>{for(let x=32;x<w;x+=64)T.line(P(`M${x} 0V${h}`),5,'#d6bfa6');T.line(P(`M0 ${h-60}H${w}`),20,'#fbf4ea')}});
  sash(c,hy+.115,.034,'#a8443c',{off:.026});bow(c,H.pos(0,hy+.115,.050),.075,'#a8443c',{bone:c.BI.spine,tails:[[-.03,.24,.030],[.03,.21,.030]],tz:.085});
  hose(c,W,{fat:.004,a1:.86});
  c.O.head=g=>{const k=new Kit();for(let i=0;i<11;i++){const[mt,p]=onH(-60+i*12,46+4*Math.cos((i-5)*.3),.030);k.at(mt,p,q=>{const cc=['#fdf8ee','#e8a0a8','#f0c860'][i%3];for(let j=0;j<5;j++)q.c.add(Z.mv(Z.puff([[0,0],[.006,.008],[0,.015],[-.006,.008]],.003,[0,.008]),Z.rz(j*72),[0,0,0]),cc);q.c.add(Z.ball([0,0,.003],.0036,8),'#e8b84a')})}return k};
  return c.O}})
