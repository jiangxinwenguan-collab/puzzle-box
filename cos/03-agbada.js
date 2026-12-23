/* ===== 3 八刃寬袍｜Agbada 三件式（奈及利亞・約魯巴） =====
   依據：寬大外袍＋內袍 buba＋長褲 sokoto，配 fila 便帽；布是窄條織布拼成（直條紋）；胸前口袋與領口滿繡，紋樣取「八刀」aska takwas 與大渦卷。珠繡王袍、珠簾王冠屬王室，不做。 */
({n:'八刃寬袍',out:16,sh:'leat',shc:'#3a2418',base:{},build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],m=g==='m',B1='#1f3f94',B2='#16306e',SI='#f4e6b8';
  O.wear=[['t_long',{fat:()=>.0005,fk:'Tcs3'},{c:'#2750ae',sat:.6}],['b_slac',{leg:1,fat:()=>.006,fk:'Bcs3'},{c:'#1d3a86',sat:.6}]];
  const strips=(T,w,h,sw)=>{for(let x=0,i=0;x<w;x+=sw,i++){T.rect(x,0,sw,h,i%2?B1:'#234aa8',{h:.40,s:.7});T.rect(x+sw*.44,0,sw*.12,h,'#0e1f50',{h:.46});if(i%2)T.rect(x+sw*.47,0,sw*.06,h,'#e8c660',{m:1,h:.6});else{T.rect(x+sw*.20,0,sw*.05,h,'#5f86e0');T.rect(x+sw*.75,0,sw*.05,h,'#5f86e0')}T.line(P(`M${x} 0V${h}`),2,'#0c1a44',{h:.2})}};
  /* 平面投影的大片繡花：0..1024 正面、1024..2048 背面；寬 1.1 公尺、高 1.25 */
  const PW=1.40,PH=1.215,top=ny+.02,T=new Tex(4096,2400,B1,.7);strips(T,4096,2400,128);T.weave();const px=2048/PW,py=2400/PH;
  const at=(b,x,y,r,s,f)=>T.at((b?3072:1024)+(b?-1:1)*x*px,(top-y)*py,r,[s*.90,s],f),S1=SI;
  const spiral=(t,R,n)=>{const p=new Path2D(),N=n*48;for(let i=0;i<=N;i++){const a=i/N*n*TAU,q=R*(1-i/N*.88);i?p.lineTo(Math.cos(a)*q,Math.sin(a)*q):p.moveTo(q,0)}t.gold(p,R*.045,S1)};
  const knife_=(t,l,w)=>{const d=P(`M${-w/2} 0L${-w*.36} ${-l*.9}L0 ${-l}L${w*.36} ${-l*.9}L${w/2} 0Z`);t.goldF(d,S1,w*.08);t.gold(P(`M0 ${-l*.12}L0 ${-l*.82}`),w*.10,'#c89a3c');for(const k of[.3,.5,.7])t.gold(P(`M${-w*.25} ${-l*k}L0 ${-l*(k+.10)}L${w*.25} ${-l*k}`),w*.07,'#c89a3c')};
  const net=(t,x,y,w,h,q)=>{const d=new Path2D();d.rect(x,y,w,h);t.fill(d,'#16296a',{h:.5});t.gold(d,8,S1);t.clip(d,z=>{for(let i=-h;i<w;i+=q){z.line(P(`M${x+i} ${y}L${x+i+h} ${y+h}M${x+i+h} ${y}L${x+i} ${y+h}`),5,S1,{m:.7,h:.8})}for(let a=0;a<w;a+=q)for(let b=0;b<h;b+=q)z.goldF(circ(6,x+a,y+b),S1,1)})};
  /* 正面：領口滿繡、穿的人左胸口袋、八刀、右胸大渦卷 */
  at(0,0,ny,0,1,t=>{for(const w of[270,235,200])t.gold(P(`M${-w} -40C${-w} ${w*.55} ${-w*.4} ${w*1.0} 0 ${w*1.75}C${w*.4} ${w*1.0} ${w} ${w*.55} ${w} -40`),10,S1);for(let i=-7;i<8;i++){const a=i/7;t.at(a*225,215-Math.abs(a)*170+40*(1-Math.abs(a)),0,1,q=>q.goldF(circ(9),S1,2))}});
  at(0,.135,ny-.31,0,1,t=>{net(t,-150,-60,300,330,46);t.gold(P('M-172 -82H172V292H-172Z'),7,S1);for(const x of[-116,-39,39,116]){t.at(x,-86,0,1,q=>knife_(q,235,56));}for(const x of[-116,-39,39,116])t.at(x,296,180,1,q=>knife_(q,235,56));for(let i=0;i<7;i++)t.at(205,-60+i*56,90,1,q=>q.gold(curl(22,1.3,30),5,S1))});
  at(0,-.150,ny-.33,0,1,t=>{spiral(t,150,4);t.gold(circ(178),9,S1);for(let i=0;i<24;i++)t.at(0,0,i*15,1,q=>q.goldF(P('M-14 -186L0 -222L14 -186Z'),S1,2.5))});
  at(1,0,ny-.34,0,1,t=>{spiral(t,230,5);t.gold(circ(262),11,S1);for(let i=0;i<32;i++)t.at(0,0,i*11.25,1,q=>q.goldF(P('M-16 -272L0 -318L16 -272Z'),S1,2.5));for(const x of[-150,-50,50,150])t.at(x,350,180,1,q=>knife_(q,250,62))});
  at(1,0,ny-.05,0,1,t=>{for(const w of[330,290])t.gold(P(`M${-w} -60Q0 ${w*.75} ${w} -60`),10,S1)});
  for(const b of[0,1])for(const y of[2195,2275])T.gold(P(`M${b*2048} ${y}H${b*2048+2048}`),12,S1);for(let x=32;x<4096;x+=64)T.at(x,2235,0,1,t=>t.goldF(P('M-18 24L0 -22L18 24Z'),S1,2));
  const TX=tx(T,.7,.005,{lin:rgb1('#2a4ea8'),hipx:1});
  for(const b of[0,1])O.push(part(mantle(g,{a0:b*180-90,a1:b*180+90,y1:-.60,up:.034,sw:m?1.42:1.55,fl:.17,nu:91,nv:46,fold:th=>folds(th,8,1)*(.35+.65*Math.abs(Math.sin(th*D))),am:.036,uv:(u,v,th)=>[th,0]}),Object.assign({pp:b},TX)));
  for(const q of O)if(q.o.pp!==undefined){const p=q.m.p,uv=q.m.uv,b=q.o.pp;for(let i=0;i<p.length/3;i++){const th=(b?180-uv[i*2]:uv[i*2])*D,xx=p[i*3]*(Math.abs(th)<.02?1:th/Math.sin(th));uv[i*2]=b?.75-xx/PW*.5:.25+xx/PW*.5;uv[i*2+1]=(top-p[i*3+1])/PH}}
  /* 寬到膝蓋的大袖 */
  const st=new Tex(1024,2048,B1,.7);strips(st,1024,2048,96);st.weave();for(const x of[930,985])st.gold(P(`M${x} 0V2048`),10,S1);for(let y=30;y<2048;y+=64)st.at(957,y,90,1,t=>t.goldF(P('M-16 20L0 -18L16 20Z'),S1,2));st.at(560,900,0,[1.3,1],t=>{spiral(t,120,3);t.gold(circ(142),8,S1);for(let i=0;i<20;i++)t.at(0,0,i*18,1,q=>q.goldF(P('M-13 -150L0 -182L13 -150Z'),S1,2.5))});
  const ST=tx(st,.7,.0045,{lin:rgb1('#2a4ea8')}),Dp=m?.60:.55;for(const s of[1,-1])O.push(part(sleeve(g,s,{raw:1,t0:.0,t1:.98,r:t=>mix(m?.092:.080,.080,t)*mix(.52,1,ss(0,.32,t)),dp:t=>Dp*ss(.18,.46,t),D:Dp,nv:60,nu:61,wob:.018,wn:13,lat:1.1}),ST));
  O.cov=[7,15,.012];
  O.head=g=>{const t=new Tex(1024,512,B1,.7);strips(t,1024,512,64);for(const y of[330,470])t.gold(P(`M0 ${y}H1024`),10,S1);for(let x=32;x<1024;x+=64)t.at(x,400,0,1,q=>q.goldF(starP(26,.45,4),S1,2));
    /* fila：軟帽，往一邊倒 */
    const m_=Z.mm(Z.rx(-13),Z.rz(-3)),s=sheet(65,16,(u,v)=>{const a=u*TAU,q=v,h=.150*(q<.72?q/.72:1),r=q<.72?1.03-.03*q:1-((q-.72)/.28),e=ss(.35,1,q),x=Math.sin(a)*.118*r*(q>=.72?.97:1)+.042*e*(q<.72?1:1)-.0,y=h-.030*e*Math.max(0,Math.sin(a)+.2)-.012*e*Math.cos(a*2),z=Math.cos(a)*.134*r*(q>=.72?.97:1);const p=V.add(M.mv(m_,[x,y,z]),[0,1.494,-.020]);return{p,w:one(A.body.HM),o:[0,1.50,-.02],uv:[u*2%1.0001,1-q*.98]}});return[part(s,tx(t,.7,.004,{lin:rgb1(B2)}))]};
  /* 珊瑚色長珠鍊 */
  {const K=new Kit(),H=hull(g);O.push(...K.out(A.body.BI.chest))}
  return O}})
