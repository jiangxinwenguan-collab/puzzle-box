/* ===== 動漫立體人偶（九之四）：晨霧旅團的旅行裝。編號 999，不進衣箱、不用抽，只有這款遊戲會穿 =====
   象牙白襯衫、霧青色長背心（後襬開衩）、珊瑚色長圍巾、皮革腰帶與護腕、左肩護甲、背後空劍鞘；手上拿一把鋼劍（手持物 90） */
(()=>{
const A=window.AV3_,K=A.costume.KIT,{V,M,ss,Tex,P,Z,D,G,GL,mix,cl,part,tx,plain,rgb1,Kit,band,bodice,skirt,ribbon,starP,circ,leafP,folds,sheet,one,torus,flat}=K;
A.costume.CS[999]={n:'晨霧旅人',st:1.12,ds:1,out:3,sh:'boot',shc:'#4b3020',hd:90,tie:'#e8674a',base:{er:0},build(g){
  const{tl,top,pants,hose,sleeveT,armB,sash,edge,rowIx,colIx,rod,onSh}=K,c=tl(g),{ny,hy,m,H,J,O,BI}=c,IV='#f6efe0',T1='#2c7f86',T2='#174a58',T3='#9fe0d8',CO='#e8674a',C2='#b8402e',L='#7c4c2e',L2='#4b2c1c',GO='#e0ac4c',S='#d4deea',S2='#8d9cb4',NV='#2b3550';
  const crest=(t,r,k=GL)=>{for(let i=0;i<3;i++)t.line(P(`M${-r} ${r*(.55-i*.34)}q${r*.5} ${-r*.42} ${r} 0t${r} 0`),r*.12,k,{h:.7});t.at(0,-r*.78,0,1,q=>q.fill(starP(r*.42,.34,4),k,{h:.8}))};
  pants(c,{shape:'b_legg',col:NV,sheen:.35});
  /* 長靴：反折靴口、兩條束帶 */
  {const T=new Tex(1024,1024,L,.8);T.grad([[0,'#8f5a36'],[1,'#613a22']]);T.weave();T.rect(0,0,1024,190,'#a86e42',{h:.62});T.line(P('M0 188H1024'),12,L2,{h:.4});T.line(P('M0 22H1024'),8,'#d9a05c',{h:.6});for(const y of[430,700]){T.rect(0,y,1024,52,L2,{h:.70});for(const x of[256,768])T.goldF(P(`M${x-34} ${y-10}h68v72h-68z`),GO,8)}hose(c,tx(T,.9,.007),{a1:.90,fat:-.002,flare:.010,cuff:.20})}
  /* 襯衫 */
  top(c,{id:'mist',col:IV,sheen:.35,hem:hy-.02});
  sleeveT(c,{W:768,H:512,col:IV,sheen:.35,t1:.70,r:t=>mix(m?.071:.058,m?.060:.049,t/.7)+(m?.010:.009)*Math.sin(Math.PI*cl((t-.35)/.4)),wob:.0065,wn:20,lin:'#d8cdb8',paint:(T,w,h)=>{T.rect(w-60,0,60,h,'#e6dac2',{h:.6})}});
  /* 皮護腕，左手多一塊鋼片 */
  {const T=new Tex(768,1024,L,.9);T.grad([[0,'#94603a'],[1,'#6a4026']],{x:1});T.weave();for(const x of[36,732])T.line(P(`M${x} 0V1024`),18,'#d9a05c',{h:.65});for(let i=0;i<4;i++){T.line(P(`M${150+i*150} 440L${230+i*150} 584M${150+i*150} 584L${230+i*150} 440`),13,IV,{h:.7})}armB(c,.62,.94,t=>mix(m?.061:.051,m?.050:.043,(t-.62)/.32),tx(T,.9,.007,{lin:rgb1(L2)}))}
  /* 背心：前面敞開，金邊 */
  {const nu=121,nv=26,a0=20,w=2048,h=1024,T=new Tex(w,h,T1,.6);T.grad([[0,'#37939a'],[1,T1]]);T.weave();for(const x of[0,w])T.rect(x?w-58:0,0,58,h,T2,{h:.62});for(const x of[62,w-62])T.gold(P(`M${x} 0V${h}`),12,GO);T.at(w/2,390,0,1,t=>crest(t,150,T3));for(const s of[-1,1])T.line(P(`M${w/2+s*330} 0Q${w/2+s*250} 520 ${w/2+s*300} 1024`),7,T2,{h:.35});
   O.push(part(bodice(g,th=>ny-.030+.012*Math.abs(Math.sin(th*D)),()=>hy+.10,v=>.017+.004*v,{a0,a1:360-a0,nu,nv}),tx(T,.65,.005,{lin:rgb1(CO)})));const e=O[O.length-1];for(const k of[0,nu-1])O.push(edge(e,colIx(nv,k),.0052,GO,{nv:7}))}
  /* 後襬：左右兩片，會飄 */
  for(const[a0,a1]of[[62,177],[183,298]]){const nu=61,nv=30,T=new Tex(1536,1536,T1,.6);T.grad([[0,T1],[.6,'#226a76'],[1,T2]]);T.weave();const w=1536,h=1536;for(let i=0;i<3;i++){let d=`M0 ${h-150-i*74}`;for(let x=0;x<w;x+=256)d+=`q64 ${-46+i*6} 128 0t128 0`;T.line(P(d),14-i*3,[T3,'#6cc0bc','#4a9ca2'][i],{h:.62})}T.rect(0,h-70,w,70,T2,{h:.6});T.gold(P(`M0 ${h-74}H${w}`),11,GO);for(const x of[14,w-14])T.gold(P(`M${x} 0V${h}`),16,GO);
   O.push(part(skirt(g,{y0:hy+.135,y1:-.42,a0,a1,off:.020,hem:m?[.235,.225]:[.245,.232],pw:.9,nu,nv,leg:.55,fold:th=>.8*folds(th,8,2),am:.017}),tx(T,.65,.006,{hipx:1,lin:rgb1(CO),sway:'k'})));const e=O[O.length-1];for(const q of[edge(e,rowIx(nu,nv,nv-1),.0046,GO,{nv:7}),edge(e,colIx(nv,0),.0042,GO,{nv:7}),edge(e,colIx(nv,nu-1),.0042,GO,{nv:7})]){q.o.sway='k';O.push(q)}}
  /* 腰帶兩條、扣環、小包 */
  sash(c,hy+.135,.052,L,{off:.034,h:.008,sheen:.9,hipx:1});{const pts=Array.from({length:25},(_,i)=>{const a=-180+i*15;return[a,hy+.085-.030*Math.sin((a+20)*D)]});O.push(part(band(g,pts,.024,.044,{n:97,h:.006}),plain(.8,{col1:L2,hipx:1})))}
  {const k=new Kit();k.at(M.I,H.pos(0,hy+.135,.046),q=>{q.g.add(Z.ext([[-.034,-.030],[.034,-.030],[.034,.030],[-.034,.030]],.010),GO);q.c.add(Z.mv(Z.ext([[-.022,-.018],[.022,-.018],[.022,.018],[-.022,.018]],.012),M.I,[0,0,.002]),L2);q.g.add(rod([-.004,0,.010],[.036,0,.010],.0042),GL)});
   for(const[a,s]of[[-58,1],[62,.86]])k.at(Z.ry(a),H.pos(a,hy+.055,.052),q=>{q.c.add(Z.puff([[-.040*s,.034*s],[.040*s,.034*s],[.044*s,-.046*s],[-.044*s,-.046*s]],.028*s),'#8f5a36');q.c.add(Z.puff([[-.042*s,.038*s],[.042*s,.038*s],[.040*s,-.004],[0,-.020*s],[-.040*s,-.004]],.032*s),L2);q.g.add(Z.ball([0,-.010*s,.032*s],.0075,8),GL)});
   /* 青色藥瓶 */k.at(Z.ry(-28),H.pos(-28,hy+.070,.056),q=>{q.j.add(Z.ball([0,-.020,0],[.015,.022,.014],14),'#63e0d4');q.g.add(rod([0,-.002,0],[0,.014,0],.0075),GO);q.c.add(rod([0,.014,0],[0,.024,0],.0062),'#c89a6a')});O.push(...k.out(BI.hip,{hipx:1}))}
  /* 斜背帶與背後劍鞘 */
  {const pt=[];for(let i=0;i<=30;i++){const t=i/30;pt.push([mix(-128,48,t),mix(hy+.15,ny-.050,t**.9)])}O.push(part(band(g,pt,.026,.030,{n:80,h:.005}),plain(.8,{col1:L2})));const z=H.pos(180,ny-.2,.070)[2],a=[-.17,hy-.02,z-.01],b=[.13,ny+.01,z-.02],d=V.nz(V.sub(b,a)),k=new Kit(),n=V.nz(V.cr(d,[0,0,1]));k.at(Z.rz(Math.atan2(-d[0],d[1])/D),a,q=>{const l=V.len(V.sub(b,a));q.c.add(Z.puff([[-.022,.03],[0,-.02],[.022,.03],[.026,l],[-.026,l]],.015),NV);for(const y of[.0,l*.36,l*.66,l-.03])q.g.add(Z.ext([[-.029,y],[.029,y],[.029,y+.028],[-.029,y+.028]],.034),GO);q.gem([0,l-.016,-.020],.008,'#63e0d4',GL)});O.push(...k.out(BI.chest))}
  /* 左肩護甲：兩片 */
  {const s=1,k=new Kit(),p=J.uaL;for(let i=0;i<2;i++){const r=(m?.094:.080)+i*.005,e0=i?26:76,e1=i?-20:12,f=(a,e)=>[s*(p[0]+.000+Math.cos(a)*Math.cos(e)*r*.95),p[1]-.004+Math.sin(e)*r,p[2]+Math.sin(a)*Math.cos(e)*r*1.05];k.g.add(Z.grid(25,9,(u,v)=>f(mix(-80,80,u)*D,mix(e0,e1,v)*D),0),i?S2:S);k.g.add(Z.tube(Array.from({length:23},(_,j)=>f(mix(-80,80,j/22)*D,e1*D)),.0046,{n:44}),GL)}k.gem([p[0]+(m?.084:.072),p[1]+.036,p[2]],.0105,'#63e0d4',GL);onSh(c,s,k)}
  /* 圍巾：一圈＋背後兩條長尾巴 */
  {const ring=(y,r,h,col)=>O.push(part(band(g,Array.from({length:25},(_,i)=>{const a=-180+i*15;return[a,ny+y-.040*Math.max(0,Math.cos(a*D))+.010*Math.sin(a*D*2+y*90)]}),h,r,{n:97,h:.017}),plain(.45,{col1:col})));ring(.014,.036,.048,C2);ring(.000,.050,.052,CO);
   const z=H.pos(180,ny-.05,.060)[2];for(const[x,l,w,tw]of[[.050,.62,.105,.4],[-.028,.50,.092,-.5]]){const T=new Tex(512,1536,CO,.5);T.grad([[0,CO],[.75,CO],[1,C2]]);T.weave();for(const y of[1330,1380])T.line(P(`M0 ${y}H512`),16,IV,{h:.62});for(const e of[10,502])T.line(P(`M${e} 0V1536`),14,C2,{h:.4});for(let i=0;i<16;i++)T.line(P(`M${16+i*32} 1470V1536`),12,IV,{h:.6});
    const q=part(ribbon([[x*.5,ny-.012,z+.010],[x,ny-.10,z-.040],[x*1.5,ny-.32,z-.058],[x*1.9,ny-l,z-.052]],t=>mix(.050,w,ss(0,.35,t)),t=>[Math.sin(tw*t*2)*.5,.1,-1],BI.chest,{n:40,nv:9,uv:(u,v)=>[v,u],cup:.010}),tx(T,.45,.006,{sway:'s',lin:rgb1(C2)}));O.push(q)}
   const k=new Kit();k.at(M.I,H.at(.030,ny-.058,.060),q=>{q.g.add(flat(Z.star(.021,.5,8),.007),GL);q.gem([0,0,.007],.0095,'#63e0d4',GL)});O.push(...k.out(BI.chest))}
  return O}};
})();
