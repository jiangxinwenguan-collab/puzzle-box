/* ===== 5 星穹天衣｜原創・極致華麗 ===== */
({n:'星穹天衣',leg:1,ds:.4,st:.6,out:12,sh:'leat',shc:'#c8cff0',base:{er:0},tie:'#eab64a',build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],m=g==='m',H=hull(g),N1='#141a48',N2='#3a2a86',N3='#8a5ad0',N4='#f0a8d8',PL='#eef0ff';
  const dust=(T,w,h,n,sd_)=>{const r=rnd(sd_);for(let i=0;i<n;i++){const q=r()**3*4+1,c=['#ffffff','#ffe9b0','#bcd4ff'][i%3];T.at(r()*w,r()*h,0,1,t=>q>3?t.fill(starP(q*2.6,.24,4),c,{h:.6,s:1}):t.fill(circ(q),c,{h:.5,s:1}))}};
  /* 星座：金線連星 */
  const constel=(T,x,y,s,q,r=0)=>T.at(x,y,r,s,t=>{t.gold(P('M'+q.map(v=>v.join(' ')).join('L')),2.6,GL);q.forEach((v,i)=>t.at(v[0],v[1],0,1,z=>{z.goldF(starP(i%3?11:19,.34,4),GL,1.5)}))});
  const CN=[[[0,0],[60,-40],[120,-20],[170,-70],[240,-50],[210,20],[150,40]],[[0,0],[40,60],[110,70],[150,20],[220,40],[280,-10]],[[0,0],[70,30],[90,100],[30,140],[-40,110],[-30,40],[0,0]],[[0,0],[80,-10],[150,30],[230,10],[260,-60]]];
  const moon=(t,r)=>t.goldF(P(`M0 ${-r}A${r} ${r} 0 1 0 ${r*.94} ${r*.34}A${r*.80} ${r*.80} 0 1 1 0 ${-r}Z`),GL,r*.05);
  const rays=(t,R,n,l)=>{for(let i=0;i<n;i++)t.at(0,0,i*360/n,1,q=>q.goldF(leafP(R+(i%2?l*.55:l),i%2?4:7),GL,1.2))};
  /* 貼身衣：深藍抹胸 */
  const bt=new Tex(2048,768,N1,.9);bt.grad([[0,'#26307a'],[1,N1]]);bt.weave();dust(bt,2048,768,260,6);for(const s of[-1,1])bt.at(1024,0,0,[s,1],t=>{t.at(140,250,-18,1.25,q=>acanth(q,1.15,GL));t.at(300,430,30,1,q=>acanth(q,.85,GL));t.at(470,200,0,1,q=>acanth(q,.9,GL));t.gold(P('M52 40C40 260 60 420 10 700'),8,GL);t.gold(P('M80 40C76 260 92 430 40 720'),4,GL);t.at(720,300,0,1,q=>constel(q,0,0,1,CN[0]))});bt.at(1024,240,0,1,t=>{rays(t,38,16,42);moon(t,30)});bt.gold(P('M0 10H2048'),14,GL);for(let x=20;x<2048;x+=44)bt.at(x,34,0,1,t=>t.goldF(circ(7),'#f4f6ff',2));
  const topY=th=>ny-.155+.022*Math.cos(th*2*D)*(Math.abs(th)<90?1:.4)+(Math.abs(th)<28?-.016*Math.cos(th/28*Math.PI/2):0)-(Math.abs(th)>90?.02:0);O.push(part(bodice(g,topY,()=>hy+.05,.0075,{nu:121}),tx(bt,.9,.005)));
  O.wear=[];
  /* 星芒高領 */
  {const f=new Tex(2048,512,N2,.9);f.grad([[0,N4],[.5,N3],[1,N1]]);dust(f,2048,512,240,8);for(let i=0;i<=16;i++)f.at(i*128,520,0,1,t=>{t.goldF(leafP(i%2?380:500,i%2?9:15),GL,2);t.at(0,i%2?-400:-500,0,1,q=>q.goldF(starP(i%2?16:26,.32,4),GL,2))});f.gold(P('M0 8'+Array.from({length:16},(_,i)=>`Q${i*128+64} ${90} ${(i+1)*128} 8`).join('')),7,GL);
   const col=(o)=>sheet(97,14,(u,v)=>{const th=mix(68,292,u),a=th*D,c=Math.cos(a),sc=1-.16*Math.abs(Math.sin(u*16*Math.PI))*v,h=.215*(.55+.45*Math.max(0,-c))*v*sc,r=(m?.074:.063)+.150*v**1.25*sc;return{p:[Math.sin(a)*r*1.05,ny-.028+h,J.neck[2]-.012+c*r*.92+o],w:[A.body.BI.chest,A.body.BI.neck,A.body.BI.chest,255,0,0],o:[0,ny+.20,.08],uv:[u,1-v]}},{inv:1});const t=tx(f,.9,.005,{lin:rgb1('#6a50c0')});O.push(part(col(0),t))}
  /* 頸環＋胸前項鍊 */
  const GB=goldBand();O.push(part(stand(g,{h:.036,r:1.17,y:-.012,dip:.016,fl:-.04,uv:0}),GB));
  {const K=new Kit();for(const[w,d,n]of[[.060,.070,22],[.095,.110,30]])strand(t=>H.at(t*w,ny-.026-d*(1-t*t)**.7,.006),.0082,(p,i)=>i%5===3?K.gem(p,.0062,['#7ab8ff','#ffffff','#c79aff'][i%3],GL):K.bead(p,.0036,'#fff8ea'));const p=H.at(0,ny-.118,.010);K.gem(p,.013,'#6aa8ff',GL);K.g.add(Z.mv(flat(Z.star(.030,.30,8),.004),M.I,[p[0],p[1],p[2]-.004]),GL);O.push(...K.out(A.body.BI.chest))}
  /* 內裙：珍珠白細褶 */
  const w=new Tex(2048,1024,PL,.9);w.grad([[0,'#e4e8ff'],[.7,'#f3f0ff'],[1,'#f6d4ee']]);dust(w,2048,1024,120,2);for(let i=0;i<40;i++)w.at(i*51.2+25,1024,0,1,t=>{t.goldF(leafP(i%2?250:150,7),GL,1.5);t.at(0,i%2?-276:-174,0,1,q=>q.goldF(starP(15,.32,4),GL,1.5))});w.gold(P('M0 1006H2048'),12,GL);O.push(part(skirt(g,{y0:hy+.10,y1:-.845,off:.007,hem:[.40,.40],pw:.95,nu:361,nv:30,fold:th=>knife(th,54),am:.013,fp:.6,uv:(u,v)=>[u*2%1.0001,v]}),tx(w,.9,.0035,{lin:rgb1('#c8c4ec'),hipx:1})));
  /* 外裙：夜空漸層，正面打開，後襬拖地 */
  const k=new Tex(3072,2048,N1,1);k.grad([[0,N1],[.42,N2],[.70,N3],[.80,N4],[.86,'#5a3aa0'],[1,N1]]);k.weave();
  {const c=k.c;c.save();c.globalCompositeOperation='screen';const r=rnd(12);for(let i=0;i<34;i++){const x=r()*3072,y=300+r()*1300,q=120+r()*260,gr=c.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,['rgba(120,90,230,.34)','rgba(70,130,240,.30)','rgba(240,120,200,.26)'][i%3]);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(x-q,y-q,q*2,q*2)}c.restore()}
  dust(k,3072,1700,900,3);[[250,420],[760,330],[1250,520],[1780,360],[2300,480],[2700,330],[400,860],[1000,820],[1560,900],[2150,840],[2620,900]].forEach(([x,y],i)=>constel(k,x,y,1.05,CN[i%4],i*13-40));
  for(let i=0;i<12;i++)k.at(i*256+128,1700,0,1,t=>{t.at(0,-20,0,1.35,q=>{rays(q,50,20,56);i%2?moon(q,38):q.goldF(starP(44,.42,5),GL,2)});for(const s of[-1,1])t.at(s*92,120,0,[s,1],q=>acanth(q,1.25,GL))});
  for(const[y,q]of[[1885,6],[1912,12],[2030,14]])k.gold(P(`M0 ${y}H3072`),q,GL);for(let x=32;x<3072;x+=64)k.at(x,1970,0,1,t=>t.goldF(starP(x/64%2<1?24:13,.34,4),GL,2));for(const x of[14,3058])k.gold(P(`M${x} 0V2048`),20,GL);for(let y=60;y<2048;y+=90)for(const x of[56,3016])k.at(x,y,0,1,t=>t.goldF(starP(17,.34,4),GL,2));
  O.push(part(skirt(g,{y0:hy+.115,y1:-.85,a0:27,a1:333,off:.016,hem:[.54,.50],bell:.045,pw:.80,nu:241,nv:60,train:.50,trp:1.3,leg:.5,fold:th=>folds(th,11,2),am:.036,fp:.8}),tx(k,1,.0045,{lin:rgb1('#e6b8e4'),hipx:1})));
  /* 腰上的星葉甲片 */
  {const q=new Tex(512,1024,N2,1);q.grad([[0,'#2a3aa0'],[1,N3]]);dust(q,512,1024,60,5);q.at(256,520,0,1,t=>{rays(t,40,12,46);t.goldF(circ(26),'#dfe8ff',3)});for(const s of[-1,1])q.at(256,240,0,[s,1],t=>t.at(70,0,0,1,z=>acanth(z,1.3,GL)));for(const s of[-1,1])q.at(256,800,180,[s,1],t=>t.at(50,0,0,1,z=>acanth(z,1.0,GL)));const Q=tx(q,1,.005,{lin:rgb1('#3a2a86')});
   const leafs=(n,a0,a1,l,wd,y,of,out)=>{for(let i=0;i<n;i++){const th=mix(a0,a1,i/(n-1)),a=th*D;O.push(part(sheet(15,20,(u,v)=>{const s=(u-.5)*2,wv=wd*(1-v**2.6)**.75*(.72+.5*Math.sin(Math.PI*Math.min(1,v*1.1))),yy=y-l*v,b=H.f(th,Math.max(yy,hy-.05))+of+out*1.22*v**.95-.012*s*s,x=s*wv,p=[Math.sin(a)*b+Math.cos(a)*x,yy,H.cz+Math.cos(a)*b-Math.sin(a)*x],e=Math.abs(s);return{p,w:v<.15?H.near(...p):one(SK),uv:[u,v],o:[0,yy,0]}},{}),Object.assign({hipx:1},Q)))}};leafs(6,50,310,.30,.058,hy+.11,.026,.155);leafs(5,78,282,.19,.050,hy+.115,.036,.115)}
  /* 每片葉緣收金邊 */
  O.push(part(band(g,Array.from({length:25},(_,i)=>[-180+i*15,hy+.105-.028*Math.max(0,Math.cos((-180+i*15)*D))**6]),.038,.034,{n:121,h:.004,uv:(u,v)=>[u*2%1.0001,v]}),Object.assign({},GB)));
  {const K=new Kit(),p=H.pos(0,hy+.080,.045);K.at(M.I,p,q=>{q.g.add(flat(Z.star(.056,.38,8),.007),GL);q.g.add(Z.mv(Z.ring([0,0,0],[0,0,1],.030,.0042),M.I,[0,0,.006]),G);q.gem([0,0,.008],.019,'#5a9cff',GL);for(let i=0;i<8;i++){const a=(i+.5)*45*D;q.gem([Math.sin(a)*.030,Math.cos(a)*.030,.008],.0048,'#ffffff',GL)}
     for(const[x,l]of[[-.030,.10],[0,.17],[.030,.10]]){for(let i=0;i<l/.011;i++)q.bead([x,-.045-i*.011,.004-.02*i*.011/l*0],.0036,'#fff8ea');q.g.add(Z.mv(flat(Z.star(.014,.34,4),.003),M.I,[x,-.052-l,.004]),GL)}});O.push(...K.out(A.body.BI.hip))}
  /* 臂環＋星雲大袖 */
  const st=new Tex(1024,1536,N1,1);st.grad([[0,N1],[.30,N2],[.62,N3],[.90,N4],[1,'#ffd9e6']]);dust(st,1024,1300,300,7);constel(st,360,420,1.2,CN[1],20);constel(st,560,760,1.2,CN[0],10);constel(st,300,1000,1.1,CN[2]);for(const y of[1420,1510])st.gold(P(`M0 ${y}H1024`),9,GL);for(let x=40;x<1024;x+=80)st.at(x,1465,0,1,t=>t.goldF(starP(24,.34,4),GL,2));st.gold(P('M1004 0V1536'),16,GL);for(let y=40;y<1536;y+=72)st.at(964,y,0,1,t=>t.goldF(starP(15,.34,4),GL,2));st.gold(P('M14 0V1536'),14,GL);
  const ST=tx(st,1,.0045,{lin:rgb1('#d9a8e6')}),Dp=.52;for(const s of[1,-1])O.push(part(sleeve(g,s,{raw:1,t0:.34,t1:1.0,r:t=>mix(m?.066:.050,.074,ss(.4,1,t)),dp:t=>Dp*ss(.38,1.02,t)**1.25,D:Dp,nv:60,nu:57,wob:.014,wn:12}),ST));
  for(const s of[1,-1])O.push(part(sleeve(g,s,{raw:1,t0:.315,t1:.365,r:t=>(m?.069:.053)+.004*Math.sin((t-.315)/.05*Math.PI),nu:7,nv:33}),{fab:[1,0,1,0],col1:GL}));
  O.head=g=>{const K=new Kit(),c=[0,1.500,-.010];
    /* 額冠 */
    const az=i=>i*13;for(let i=-5;i<=5;i++){const h=.030+.052*Math.cos(i/5.6*Math.PI/2)**1.6,[mt,p]=onH(az(i),34,.030);K.at(Z.mm(mt,Z.rx(26)),p,q=>{q.g.add(flat([[-.0085,0],[-.005,h*.45],[0,h],[.005,h*.45],[.0085,0],[0,-.010]],.0045),i%2?G:GL);i%2?q.bead([0,.006,.006],.0048,'#ffffff'):q.gem([0,.010,.004],i?.0062:.0095,i?'#7ab8ff':'#5a9cff',GL)})}
    K.g.add(Z.tube(Array.from({length:23},(_,i)=>onH(-77+i*7,33,.030)[1]),.0055,{n:60}),G);
    /* 背後的星環 */
    const R=.205,z=-.125,y=1.555;K.g.add(torus([0,y,z],R,.0048),GL).add(torus([0,y,z],R*.86,.0028),G);for(let i=0;i<24;i++){const a=(i*15)*D,big=i%3===0,l=big?.085:.036;if(Math.cos(a)<-.72)continue;K.at(Z.rz(-i*15),[Math.sin(a)*R,y+Math.cos(a)*R,z],q=>{q.g.add(flat([[-.0075,0],[0,l],[.0075,0],[0,-.012]],.004),big?GL:G);if(big){q.g.add(Z.mv(flat(Z.star(.021,.32,4),.004),M.I,[0,l+.014,0]),GL);q.gem([0,.006,.004],.0065,'#8ac4ff',GL)}})}
    for(const s of[-1,1]){const[mt,p]=onH(s*80,-14,.020);K.at(M.I,[p[0]+s*.006,p[1]-.016,p[2]+.02],q=>{q.gem([0,0,0],.006,'#ffffff',GL);for(let i=0;i<5;i++)q.bead([0,-.012-i*.010,0],.0032,'#fff8ea');q.g.add(Z.mv(flat(Z.star(.014,.34,4),.003),M.I,[0,-.070,0]),GL)})}
    return K};
  return O}})
