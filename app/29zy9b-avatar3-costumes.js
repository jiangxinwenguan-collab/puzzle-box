/* ===== 動漫立體人偶（九之二）：整套華服（存檔欄位 cs，0＝不穿）。每套＝底衣＋貼身零件＋頭飾，會跟著身材和動作變 =====
   文化服飾的形制依據寫在各套註解；不做神聖、儀式專用、王室或官階專用的紋樣（例如五爪龍、官補、王冠珠簾） */
(()=>{
const A=window.AV3_,{V,M,ss}=A,L=A.lux,{Tex,P,circ,poly,curl,flower,leaf,leafP,cloud,acanth,starP,hull,sheet,folds,knife,skirt,band,bodice,sleeve,mantle,ribbon,one,SK,rnd,mixc,mix,cl}=L,Z=A.acc.shapes,{Bag}=A.acc,{sd,onH}=Z,D=Math.PI/180,TAU=Math.PI*2;
const G='#eab64a',GL='#ffd97a',SV='#d8dee9',W_=1600;
/* 上身印花：前後各 1 公尺寬、.75 高；座標用公尺，y 往上 */
const HW=.50,TH=.75;
function torso(g,base,sheen,fn){const J=window.AVD3.H.j[g],top=J.neck[1]+.06,T=new Tex(3072,1200,base,sheen),px=1536/(2*HW),py=1200/TH;const side=(b,f)=>T.at(b?2304:768,top*py,0,[b?-px:px,-py],f);fn(T,side,J);return{T,kd:[.25/HW,top,1/TH,1]}}
/* 外面有大袖時，底衣的袖子從手肘截掉，袖口才乾淨 */
const armX=m=>m?.36:.31,armCut=(tb,m)=>{for(const c of[768,2304])for(const s of[-1,1])tb.T.at(c,0,0,1,t=>t.cut((d=>(d.rect(s>0?armX(m)*1536:-768,0,768-armX(m)*1536,1200),d))(new Path2D())))};
/* 沿中心線左右各畫一次 */
const two=(T,fn)=>{fn(T,1);T.at(0,0,0,[-1,1],t=>fn(t,-1))};
/* 公尺座標裡的金線花樣：先縮小再畫像素尺寸的紋樣 */
const S_=.001;
/* 立領 */
function stand(g,o){const J=window.AVD3.H.j[g],B=A.body.BI,R=(g==='m'?.068:.057)*(o.r||1.2),gp=o.gap||0;return sheet(65,7,(u,v)=>{const th=mix(gp,360-gp,u),a=th*D,c=Math.cos(a),q=v,r=R*(1+(o.fl||0)*q)+(o.wave?o.wave(th)*q:0),h=o.h*(o.tip?1+o.tip*Math.max(0,-c):1);return{p:[Math.sin(a)*r,J.neck[1]+(o.y||-.045)+h*q-(o.dip===undefined?.026:o.dip)*Math.max(0,c)*(1-q*.4),J.neck[2]-.004+c*r*.95-(o.lean||0)*q],w:[B.chest,B.neck,B.chest,255*(1-q*.5),127*q,0],o:[0,J.neck[1]+q*.05,J.neck[2]],uv:[u,1-v]}},o)}
/* ---------- 小零件：金屬、寶石、布 ---------- */
class Kit{constructor(){this.g=new Bag();this.j=new Bag();this.c=new Bag()}
  out(bone,o={}){const r=[];for(const[b,f]of[[this.g,[1,0,1,0]],[this.j,[1,2.2,0,0]],[this.c,[1,.5,0,0]]])r.push(...b.out(bone,Object.assign({fab:f},o)));return r.map(q=>({m:q.m,o:q.o}))}
  at(m,p,fn){const k=new Kit();fn(k);for(const n of['g','j','c'])for(const[g,c,al]of k[n].o)this[n].add(Z.mv(g,m,p),c,al<1?al:0);return this}
  gem(p,r,c,rim=G){this.g.add(Z.ball([p[0],p[1],p[2]-r*.2],[r*1.28,r*1.28,r*.55],14),rim);this.j.add(Z.ball([p[0],p[1],p[2]+r*.2],[r,r,r*.7],14),c);return this}
  bead(p,r,c){this.j.add(Z.ball(p,r,10),c);return this}}
const flat=(q,th,c)=>Z.puff(q,th,c);
/* 垂墜流蘇 */
const tassel=(K,p,l,c,r=.007)=>{K.g.add(Z.ball(p,r*1.1,10),G);K.c.add(Z.lathe([[r*.5,0],[r*1.05,-l*.15],[r*1.3,-l],[.0005,-l*1.02]].reverse(),{n:14,wob:[.12,7]}).p?Z.mv(Z.lathe([[.0005,-l*1.02],[r*1.35,-l],[r*1.05,-l*.15],[r*.4,0]],{n:14}),M.I,p):0,c)};
/* 花簪 */
const hairFlower=(K,az,el,r,cols,off=.030)=>{const[m,p]=onH(az,el,off);K.at(m,p,k=>{for(let l=0;l<3;l++)for(let i=0;i<6-l;i++){const R=r*(1-l*.28),an=(i+l*.5)*360/(6-l);k.c.add(Z.mv(Z.puff([[0,0],[R*.42,R*.45],[R*.34,R*.95],[0,R*.84],[-R*.34,R*.95],[-R*.42,R*.45]],R*.10,[0,R*.5]),Z.mm(Z.rz(an),Z.rx(18+l*22)),[0,0,l*R*.12]),cols[l%cols.length])}k.g.add(Z.ball([0,0,r*.30],r*.16,10),GL)})};
/* 等距串珠：f(-1～1)→位置，gap 珠距 */
const strand=(f,gap,fn)=>{let a=f(-1),d=0,k=0;fn(a,k++);for(let i=1;i<=600;i++){const b=f(i/300-1);d+=V.len(V.sub(b,a));a=b;if(d>=gap){d=0;fn(b,k++)}}};
const torus=(c,R,r)=>Z.grid(96,10,(u,v)=>{const a=u*TAU,b=v*TAU,q=R+r*Math.cos(b);return[c[0]+Math.sin(a)*q,c[1]+Math.cos(a)*q,c[2]+r*Math.sin(b)]},1);
const part=(m,o)=>({m,o});
const tx=(T,sat=.5,bump=.004,o={})=>{const[a,b]=T.up();return Object.assign({tex:a,mt:b,fab:[2,sat,0,bump]},o)};
const plain=(sat=.5,o={})=>Object.assign({fab:[1,sat,0,0]},o);
const rgb1=h=>[...A.hex(h),1];
const tint=(m,h)=>{const c=A.hex(h);for(let i=0;i<m.c.length;i+=4)for(let k=0;k<3;k++)m.c[i+k]*=c[k];return m};
const both=fn=>[fn(1),fn(-1)];
/* ---------- 各套 ---------- */
const CS=[null];
/* ===== 1 織金花月｜明制立領襖＋馬面裙（中國・明代） =====
   依據：馬面裙前後裙門平整、兩側打褶、兩片交疊；膝與裙腳各一道織金橫襴。上衣立領、對襟金屬扣、琵琶袖。 */
CS.push({n:'織金花月',leg:1,ds:.4,st:.6,sh:'leat',shc:'#7a2036',base:{hd:0},build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],bot=hy-.86+.0,m=g==='m';
  const R1='#a8283e',R2='#7c1830';
  const roseT=(T,x,y,s,r)=>T.at(x,y,r,s,t=>{for(const[a,l]of[[60,120],[110,100],[200,110],[250,120],[320,90]])t.at(0,0,a,1,q=>q.at(0,-46,0,1,z=>leaf(z,l*.62,20,'#2f6b57')));flower(t,58,['#f6b8bc','#f7d3cf','#fff0e4'],{n:9})});
  const cl_=(T,w,h,sc)=>{/* 暗紋：同色如意雲 */const r=rnd(5);for(let y=0;y<h;y+=150*sc)for(let x=(y/(150*sc)%2)*110*sc;x<w+100;x+=220*sc)T.at(x,y,0,sc,t=>{t.fill(L.cloudP(1),'rgba(255,190,170,.10)',{h:.44,s:1});t.line(L.cloudP(1),4,'rgba(255,200,180,.22)',{h:.5,s:1})})};
  const tb=torso(g,R1,.55,(T,side)=>{T.grad([[0,'#b83248'],[1,R1]]);cl_(T,3072,1200,.62);T.weave();for(const b of[0,1])side(b,t=>{for(const[x,y,s,r]of b?[[0,ny-.20,1.35,0],[-.15,ny-.36,.8,40],[.15,ny-.36,.8,-40],[0,ny-.46,.7,180]]:[[-.092,ny-.125,.78,35],[.092,ny-.125,.78,-35]])roseT(t,x,y,S_*s,r);if(!b){t.gold(P(`M0 ${ny}L0 ${hy-.3}`),.006,G)}})});
  armCut(tb,m);O.wear=[['t_long',{fat:()=>.006,fk:'Tcs1',arm:1,keep:(x,y,z)=>Math.abs(x)>armX(m)-.02},{T:tb,sat:.5}]];
  /* 下襬（兩側開衩） */
  const pt=new Tex(2048,512,R1,.55);pt.grad([[0,R1],[1,R2]]);cl_(pt,2048,512,1);pt.weave();for(const x of[380,1024,1668])roseT(pt,x,215,[1.75,1.05],x<1024?20:x>1024?-20:0);pt.rect(0,430,2048,82,'#23202c');pt.gold(P('M0 430H2048'),8,G);for(let x=40;x<2048;x+=128)pt.at(x,474,90,1,t=>{t.gold(curl(22,1.2,40),5,G);t.at(0,60,180,1,q=>q.gold(curl(22,1.2,40,-1),5,G))});const PT=tx(pt,.5,.004,{lin:rgb1('#f3d9c8'),hipx:1});
  for(const c of[0,180])O.push(part(skirt(g,{y0:hy+.13,y1:hy-.20,a0:c-88,a1:c+88,off:.030,off0:.010,hem:m?[.262,.232]:[.245,.222],pw:.8,nu:91,nv:18,fold:(th)=>folds(th,7,c),am:.010,leg:.3}),PT));
  /* 袖子：琵琶袖，袖口收小接白色護領布 */
  const st=new Tex(1024,1024,R1,.55);st.grad([[0,'#b83248'],[1,R1]]);cl_(st,1024,1024,.7);st.weave();roseT(st,560,560,[1.15,1.9],10);roseT(st,790,330,[.7,1.15],-30);roseT(st,250,420,[.7,1.15],30);st.rect(955,0,69,1024,'#fbf3ea',{s:.3});st.gold(P('M950 0V1024'),9,G);
  const ST=tx(st,.5,.004,{lin:rgb1('#f3d9c8')});for(const k of[1,-1])O.push(part(sleeve(g,k,{t0:.10,t1:1.0,r:t=>mix(m?.076:.062,.044,t),dp:t=>.235*ss(.30,.60,t)*(1-ss(.70,1,t)*.93),D:.235,wob:.008}),ST));
  /* 立領＋兩顆金扣 */
  O.push(part(stand(g,{h:.066,r:1.42,gap:4,y:-.040,fl:-.10}),plain(.4,{col1:'#fbf3ea',lin:rgb1('#e8d8c8')})));
  {const K=new Kit(),H=hull(g);for(const y of[ny-.012,ny-.075,ny-.15,ny-.235]){const p=y>ny-.02?[0,y-.012,J.neck[2]+(m?.078:.066)]:H.pos(0,y,.020);for(const s of[-1,1])K.g.add(Z.mv(Z.puff([[0,-.006],[.016,-.010],[.022,0],[.016,.010],[0,.006]].map(q=>[q[0]*s,q[1]]),.004),M.I,p),G);K.j.add(Z.ball([p[0],p[1],p[2]+.005],.0055,10),'#e23b52')}O.push(...K.out(A.body.BI.chest))}
  /* 馬面裙：正面 0～26 度平，兩側壓褶 */
  const W=2048,H=1536,T1='#1f5b5c',k=new Tex(W,H,T1,.65);k.grad([[0,'#2c7472'],[.6,T1],[1,'#123f45']]);for(let y=60;y<H;y+=130)for(let x=(y/130|0)%2*85;x<W;x+=170)k.at(x,y,0,[.9,.55],t=>{t.line(circ(30),3,'rgba(190,240,220,.16)',{s:1});flower_dim(t)});function flower_dim(t){for(let i=0;i<5;i++)t.at(0,0,i*72,1,q=>q.fill(leafP(26,9),'rgba(190,240,220,.12)',{s:1,h:.42}))}
  k.weave();const lan=(y,h,s)=>{k.rect(0,y,W,h,'#16343c',{s:.5});for(const e of[y,y+h])k.gold(P(`M0 ${e}H${W}`),9,G);for(const e of[y+16,y+h-16])k.gold(P(`M0 ${e}H${W}`),3,G);const c=y+h/2,A_=h*.24;const p=new Path2D();for(let x=0;x<=W;x+=8)x?p.lineTo(x,c+Math.sin(x/410*TAU)*A_):p.moveTo(x,c);k.gold(p,6,G);for(let x=102;x<W;x+=205){const up=Math.round((x-102)/205)%2?1:-1;k.at(x,c-up*A_*.15,up>0?0:180,[s*1.42,s],t=>{flower(t,44,up>0?['#d8475c','#f08c8c','#ffd9b8']:['#4f86c0','#9cc4e4','#e8f4ff'],{n:8,layers:3});t.at(56,34,130,1,q=>leaf(q,40,13,'#3f8a68'));t.at(-56,34,-130,1,q=>leaf(q,40,13,'#3f8a68'))});k.at(x+102,c+up*A_*.7,up>0?200:20,[s*1.42,s],t=>t.gold(curl(20,1.3,34),4,G))}};
  lan(800,190,1.35);lan(1250,235,1.65);
  const sx=(th)=>{const a=((th+180)%360+360)%360-180,q=Math.abs(a)>90?180-Math.abs(a):Math.abs(a);return q};
  O.push(part(skirt(g,{y0:hy+.10,y1:-.815,off:.010,hem:m?[.375,.325]:[.360,.315],pw:1.05,nu:361,nv:30,fold:(th,v)=>{const q=sx(th);return q<27?-.2:knife(th,64)*ss(27,29,q)},am:.017,fp:.55,uv:(u,v,th)=>[Math.abs(((th+180)%360+360)%360-180)/180,v]}),tx(k,.55,.0045,{lin:rgb1('#e9d6c0'),hipx:1})));
  /* 裙門的邊 */
  O.head=g=>{const K=new Kit();hairFlower(K,44,40,.040,['#e0485e','#f08a92','#ffd9cf']);hairFlower(K,66,22,.026,['#fff2e6','#ffd9cf','#f6b8bc']);hairFlower(K,30,58,.022,['#fff2e6','#ffd9cf','#f6b8bc']);const[mm_,p]=onH(-46,40,.034);K.at(mm_,p,k=>{for(let i=-2;i<3;i++)k.g.add(Z.mv(Z.puff([[0,0],[.010,.018],[.007,.040-.006*Math.abs(i)],[0,.052-.006*Math.abs(i)],[-.007,.040-.006*Math.abs(i)],[-.010,.018]],.004,[0,.02]),Z.rz(i*32),[0,0,0]),G);k.gem([0,0,.008],.010,'#e23b52');for(const x of[-.018,0,.018]){for(let j=0;j<4;j++)k.bead([x,-.018-j*.012-(x?0:.006),.006],.0038,j%2?'#fff6ea':'#e23b52');k.g.add(Z.ball([x,-.070,.006],[.004,.007,.003],8),G)}});return K};
  return O}});

/* ===== 2 千鶴流金｜振袖（日本） =====
   依據：左襟在上（右襟在上是往生者穿法）；大振袖袖長約 114 公分；胸腹寬帶＋帶締＋帶揚，背後結帶；花樣從下襬往上斜著長。家紋不放，避免冒用。 */
CS.push({n:'流水秋菊',leg:1,st:.35,ds:.15,out:6,sh:'snea',shc:'#fbf6ec',zori:['#d8485c',G],base:{},build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],m=g==='m',H=hull(g);
  const K1='#1d2a5c',K2='#5a3aa0',K3='#e58fb0';const W='#fbf4e6',cols=[['#e8455c','#f7a0a0','#ffe6da'],['#fff6e8','#ffe2b8','#f9b45c'],['#f2a030','#ffd070','#fff2c8'],['#c88ae0','#ecc8f6','#ffffff']];
  const kiku=(T,x,y,s,i)=>T.at(x,y,i*17,s,t=>flower(t,60,cols[i%4],{n:16,layers:4,notch:.02,lw:.022}));
  const maple=(T,x,y,s,r,c)=>T.at(x,y,r,s,t=>{for(const[a,l]of[[0,60],[42,52],[-42,52],[88,40],[-88,40]])t.at(0,0,a,1,q=>q.fill(leafP(l,11),c,{h:.6,s:.5}).line(leafP(l,11),2,GL,{m:1,h:.8}));t.gold(P('M0 0L0 34'),2.5,G)});
  /* 流水：一束平行的曲線 */
  const flow=(T,x0,y0,x1,y1,b,n,c,w=5)=>{for(let i=0;i<n;i++){const o=i*w*3.2,q=P(`M${x0} ${y0+o}C${mix(x0,x1,.3)} ${y0+b+o} ${mix(x0,x1,.6)} ${y1-b+o*1.3} ${x1} ${y1+o}`);i%3===1?T.gold(q,w*.8,G):T.line(q,w,c,{h:.62,s:.9})}};
  const haze=(T,x,y,s,c)=>T.at(x,y,0,s,t=>{t.fill(P('M-200 0C-200 -34 -120 -34 -110 -20C-90 -60 10 -60 20 -24C60 -44 150 -40 160 -10C210 -10 210 26 160 26H-150C-190 26 -200 14 -200 0Z'),c,{h:.5,s:.8});t.gold(P('M-200 0C-200 -34 -120 -34 -110 -20C-90 -60 10 -60 20 -24C60 -44 150 -40 160 -10C210 -10 210 26 160 26H-150C-190 26 -200 14 -200 0Z'),4,G)});
  const dust=(T,w,h,n,sd_)=>{const r=rnd(sd_);for(let i=0;i<n;i++){const q=r()*3+1.5;T.at(r()*w,r()*h,r()*90,1,t=>t.fill(P(`M${-q} ${-q}H${q}V${q}H${-q}Z`),GL,{m:1,h:.7}))}};
  const tb=torso(g,K1,.6,(T,side)=>{T.grad([[0,'#17214e'],[1,'#24357a']]);T.weave();dust(T,3072,1200,320,9);for(const b of[0,1])side(b,t=>{const f=b?-1:1;kiku(t,.115*f,ny-.115,S_*.62,0);kiku(t,.060*f,ny-.065,S_*.36,1);maple(t,.135*f,ny-.20,S_*.6,160,'#e8553c');kiku(t,-.13*f,ny-.17,S_*.4,2)})});
  armCut(tb,m);tb.T.at(768,tb.kd[1]*1600,0,[1536,-1600],t=>t.cut(P(`M-.075 ${ny+.08}L-.066 ${ny-.02}L0 ${ny-.105}L.066 ${ny-.02}L.075 ${ny+.08}Z`)));O.wear=[['t_long',{fat:()=>.004,fk:'Tcs2',arm:1,keep:(x,y,z)=>Math.abs(x)>armX(m)-.02||z>-.02&&y>ny-.19&&Math.abs(x)<.10},{T:tb,sat:.6}]];
  /* 襟：先畫下面（右襟），再畫上面（左襟）；裡面露一道白半襟 */
  const eri=new Tex(1024,128,K1,.6);eri.grad([[0,'#1a2656'],[1,'#22336f']]);dust(eri,1024,128,60,4);const ER=tx(eri,.6,.003);const pth=s=>[[180,ny+.004],[140,ny+.004],[100,ny-.004],[66,ny-.030],[36,ny-.082],[12,ny-.150],[-10,ny-.215]].map(q=>[q[0]*s,q[1]]);
  const up=(q,d)=>q.map(([a,y],i)=>[a,y+d]),jb=s=>[[180,ny+.018],[140,ny+.018],[100,ny+.012],[66,ny-.006],[38,ny-.040],[16,ny-.085],[-6,ny-.140]].map(q=>[q[0]*s,q[1]]);
  O.push(part(band(g,jb(-1),.050,.017,{n:90,sink:.001}),plain(.4,{col1:W})),part(band(g,jb(1),.050,.0205,{n:90,sink:.001}),plain(.4,{col1:W})),part(band(g,up(pth(-1),.006),.034,.0235,{sink:.002}),plain(.8,{col1:'#d8485c'})),part(band(g,up(pth(1),.006),.034,.027,{sink:.002}),plain(.8,{col1:'#d8485c'})),part(band(g,up(pth(-1),-.014),.050,.0275),ER),part(band(g,up(pth(1),-.014),.050,.032),ER));
  /* 裙身：左襟蓋右襟，邊在右腳前 */
  const k=new Tex(2048,1536,K1,.6);k.grad([[0,'#22336f'],[.35,K1],[.62,'#4a3592'],[.85,'#b05a9c'],[1,K3]]);k.weave();dust(k,2048,1536,420,3);
  flow(k,0,1250,1100,700,-160,9,'#bfe0f4',7);flow(k,900,1430,2048,1010,-120,9,'#bfe0f4',7);haze(k,420,640,1.0,'#f6c86a');haze(k,1500,860,1.2,'#f4e4c0');haze(k,900,1330,1.2,'#f6c86a');haze(k,1750,1330,.9,'#e8f0fa');
  for(const[x,y,s,i]of[[300,930,2.0,0],[520,1110,1.7,1],[170,1180,1.6,2],[420,1340,2.0,3],[720,1290,1.5,0],[640,900,1.1,2],[230,730,1.0,1],[980,1180,1.5,1],[1180,1340,1.9,0],[1330,1150,1.4,2],[1560,1230,2.0,1],[1780,1100,1.7,0],[1930,1290,1.6,3],[1700,900,1.1,2],[1050,980,1.0,0]])kiku(k,x,y,[s*1.05,s*.95],i);
  for(const[x,y,s,r]of[[380,780,1.2,20],[90,1000,1.1,-40],[820,1120,1.3,60],[600,1230,1.1,190],[1090,1090,1.1,30],[1440,1010,1.3,-20],[1880,960,1.1,80],[1660,1380,1.2,140],[840,820,.8,10],[1250,900,.8,70]])maple(k,x,y,s,r,['#e8553c','#f08a30','#d83a5a'][(x|0)%3]);k.gold(P('M0 1520H2048'),8,G);
  O.push(part(skirt(g,{y0:hy+.17,y1:-.835,a0:-34,a1:352,off:.014,hem:m?[.235,.175]:[.215,.165],pw:.8,nu:171,nv:34,leg:.8,fold:(th,v)=>(th<-20?-.0:0)+(.35*folds(th,5,2))+(th>326?-1.4:0),am:.012,fm:th=>1,uv:(u,v)=>[u,v]}),tx(k,.65,.0045,{lin:rgb1('#d8485c'),hipx:1})));
  /* 帶：織錦寬帶 */
  const ob=new Tex(2048,512,'#c9962e',.8);const obi=T=>{T.grad([[0,'#d8a840'],[.5,'#b98324'],[1,'#d8a840']]);for(let y=0;y<5;y++)for(let x=0;x<20;x++)T.at(x*110+(y%2)*55,y*128,0,1,t=>{t.gold(circ(62),4,GL);t.at(0,0,0,.72,q=>flower(q,56,(x+y)%3?['#a8243c','#e2606c','#ffd8c0']:['#1f5b5c','#58a89a','#eafff2'],{n:8,layers:3}))});for(const y of[14,498])T.gold(P(`M0 ${y}H2048`),9,GL)};obi(ob);const OB=tx(ob,.8,.005);
  const oy=hy+.145,oh=.150;O.push(part(band(g,Array.from({length:25},(_,i)=>[-180+i*15,oy]),oh,t=>.030,{raw:0,n:97,nv:11,h:.008,sink:.012}),OB));
  O.push(part(band(g,Array.from({length:25},(_,i)=>[-180+i*15,oy+oh*.5+.004]),.026,.028,{n:97,h:.010,sink:.014}),plain(1.0,{col1:'#e8596c'})),part(band(g,Array.from({length:25},(_,i)=>[-180+i*15,oy-.004]),.017,.040,{n:97,h:.007,sink:.006}),plain(.7,{col1:'#f3ead2'})));
  {const q=new Kit(),p=H.pos(0,oy-.004,.050);q.at(M.I,p,z=>{for(let i=0;i<8;i++){const a=i*45*D;z.g.add(Z.ball([Math.sin(a)*.011,Math.cos(a)*.011,0],[.006,.006,.004],8),G)}z.gem([0,0,.004],.007,'#e2384e')});O.push(...q.out(A.body.BI.spine))}
  /* 背後的結：兩片大蝴蝶、中間包結、下面兩條垂帶 */
  {const b=H.pos(180,oy,.030),z0=b[2],B=A.body.BI.spine,lp=(s,up,len,w,tw)=>ribbon([[s*.010,oy+.02,z0-.030],[s*len*.45,oy+.02+up*.55,z0-.085],[s*len,oy+.02+up,z0-.070],[s*len*.92,oy+.012+up*.86,z0-.030],[s*len*.4,oy+.0+up*.4,z0-.022],[s*.008,oy,z0-.022]],t=>w*(.55+.75*Math.sin(Math.PI*cl(t*1.0))**.7),[0,up>0?.25:-.1,-1],B,{n:48,nv:9,cup:.012,uv:(u,v)=>[.1+u*.35,v]});
   const OB2=OB;for(const s of[1,-1]){O.push(part(lp(s,.085,.175,.125),OB2),part(lp(s,-.030,.150,.110),OB2));O.push(part(ribbon([[s*.020,oy-.02,z0-.040],[s*.050,oy-.12,z0-.065],[s*.062,oy-.26,z0-.070],[s*.070,oy-.36,z0-.074]],t=>.085+.02*t,[s*.12,0,-1],SK,{n:24,uv:(u,v)=>[.55+u*.3,v]}),OB2))}
   const q=new Kit();q.c.add(Z.ball([0,oy+.012,z0-.052],[.036,.050,.036],16),'#e8596c');q.g.add(Z.tube([[-.040,oy+.012,z0-.052],[-.02,oy+.012,z0-.090],[.02,oy+.012,z0-.090],[.040,oy+.012,z0-.052]],.007,{n:20}),G);O.push(...q.out(B))}
  /* 振袖 */
  const st=new Tex(1024,1536,K1,.6);st.grad([[0,'#1a2656'],[.4,K1],[.68,'#4a3592'],[.88,'#b05a9c'],[1,K3]]);st.weave();dust(st,1024,1536,260,8);flow(st,0,1200,1024,860,-120,8,'#bfe0f4',7);haze(st,560,700,1,'#f6c86a');haze(st,330,1400,1.1,'#f4e4c0');for(const[x,y,s,i]of[[560,1080,2.0,0],[790,1240,1.7,1],[420,1260,1.7,2],[640,1400,1.5,3],[850,960,1.2,2],[620,820,1.0,1],[820,500,1.0,0],[250,300,.9,1],[560,350,.7,3]])kiku(st,x,y,[s*1.25,s*.92],i);for(const[x,y,s,r]of[[700,960,1.1,20],[480,960,1.0,-50],[880,1120,1.1,100],[330,1150,1.0,60],[900,700,.8,10],[420,560,.8,-30]])maple(st,x,y,[s*1.25,s*.92],r,['#e8553c','#f08a30','#d83a5a'][x%3]);st.gold(P('M1012 0V1536'),7,G);st.gold(P('M0 1524H1024'),7,G);
  const ST=tx(st,.6,.0045,{lin:rgb1('#d8485c')});const Dp=m?.66:.62;for(const s of[1,-1])O.push(part(sleeve(g,s,{t0:.08,t1:.97,r:t=>m?.078:.064,dp:t=>Dp*ss(.30,.42,t)*(1-.10*ss(.88,.97,t)),D:Dp,nv:60,nu:57,wob:.010,wn:15}),ST));
  O.head=g=>{const K=new Kit();hairFlower(K,46,40,.046,cols[0]);hairFlower(K,64,20,.030,cols[1]);hairFlower(K,28,58,.028,cols[2]);const[mm_,p]=onH(66,2,.034);K.at(mm_,p,k=>{for(let c=0;c<3;c++)for(let i=0;i<6;i++)k.c.add(Z.mv(Z.puff([[0,-.007],[.006,0],[0,.009],[-.006,0]],.003),M.I,[(c-1)*.013,-.008-i*.015,.004]),[cols[0][1],'#fff4e8',cols[0][0]][(i+c)%3])});return K};return O}});
/* ===== 3 八刃寬袍｜Agbada 三件式（奈及利亞・約魯巴） =====
   依據：寬大外袍＋內袍 buba＋長褲 sokoto，配 fila 便帽；布是窄條織布拼成（直條紋）；胸前口袋與領口滿繡，紋樣取「八刀」aska takwas 與大渦卷。珠繡王袍、珠簾王冠屬王室，不做。 */
CS.push({n:'八刃寬袍',out:16,sh:'leat',shc:'#3a2418',base:{},build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],m=g==='m',B1='#1f3f94',B2='#16306e',SI='#f4e6b8';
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
  return O}});
/* ===== 4 金絲緋影｜Sherwani（印度・蒙兀兒宮廷風） =====
   依據：立領、正面一排扣、及膝以下的合身長外衣，內穿貼腿 churidar；金線 zardozi 繡腰果花 buta；頭巾 safa 綴 kalgi 羽飾，肩披長巾。 */
CS.push({n:'金絲緋影',sh:'leat',shc:'#b88a34',base:{},build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],m=g==='m',H=hull(g),IV='#e4d2ac',MR='#8c1630',S1=G;
  const butaP=P('M0 60C-46 60 -58 14 -30 -22C-14 -44 10 -50 26 -74C44 -52 34 -34 22 -26C54 -10 48 60 0 60Z');
  const buta=(T,x,y,s,r,c)=>T.at(x,y,r,s,t=>{t.fill(butaP,c||'#b22a44',{h:.55,s:.6});t.gold(butaP,6,S1);t.at(0,16,0,1,q=>flower(q,24,['#e8838c','#ffe0c8'],{n:6,layers:2}));t.gold(P('M0 -14C-8 -30 8 -40 22 -52'),3.5,S1);for(const[a,b]of[[-52,30],[-50,-2],[-30,-36],[46,26],[46,-4]])t.goldF(circ(4.5,a,b),S1,1);t.gold(P('M0 66V86M0 78C-18 78 -24 92 -34 94M0 78C18 78 24 92 34 94'),4,S1)});
  const field=(T,w,h,dx,dy,s,sy=1)=>{for(let y=dy*.5,i=0;y<h;y+=dy,i++)for(let x=(i%2)*dx/2;x<w+dx/2;x+=dx){buta(T,x,y,[s,s*sy],0);T.at(x+dx/2,y,0,[s*.5,s*.5*sy],t=>flower(t,30,['#d8a040','#ffe6a8'],{n:6,layers:2}))}};
  const vine=(T,x0,y0,len,s,vert)=>T.at(x0,y0,vert?90:0,s,t=>{const p=new Path2D(),n=Math.ceil(len/s/120);p.moveTo(0,0);for(let i=0;i<n;i++)p.quadraticCurveTo(i*120+60,i%2?46:-46,(i+1)*120,0);t.gold(p,6,S1);for(let i=0;i<n;i++){const d=i%2?1:-1;t.at(i*120+60,d*-6,d>0?0:180,1,q=>{flower(q,25,['#b22a44','#f0a0a0'],{n:6,layers:2});q.at(34,14,120,1,z=>leaf(z,34,10,'#2f7a5a'));q.at(-34,14,-120,1,z=>leaf(z,34,10,'#2f7a5a'))})}});
  const tb=torso(g,IV,.7,(T,side)=>{T.grad([[0,'#ead9b6'],[1,'#dfcca4']]);T.weave();field(T,3072,1200,140,150,.62);for(const b of[0,1])side(b,t=>{if(!b){for(const s of[-1,1]){t.rect(s*.026-.024,hy-.3,.048,1.2,'#f6e2b4',{s:.8});vine(t,s*.030,ny-.70,.75,S_*.62,1);t.gold(P(`M${s*.054} ${ny+.1}V${hy-.3}`),.004,S1)}t.gold(P(`M0 ${ny+.1}V${hy-.3}`),.004,'#b98a30')}else{t.at(0,ny-.13,0,[S_*1.4,-S_*1.4],q=>{for(const s of[-1,1])q.at(s*56,10,0,[s,1],z=>acanth(z,.95,S1));buta(q,0,0,1.1,0)})}})});
  O.wear=[['t_long',{fat:()=>.007,fk:'Tcs4'},{T:tb,sat:.7}],['b_legg',{leg:1,fat:(y)=>.004+(y<-.45?.007*Math.max(0,Math.sin(y*170)):0),fk:'Bcs4'},{c:'#f0e4cc',sat:.5}]];
  /* 長衣下襬：前面開、兩側開衩 */
  const k=new Tex(2048,1024,IV,.7);k.grad([[0,'#dfcca4'],[1,'#e8d7b2']]);k.weave();field(k,2048,780,256,180,1.22,.82);k.rect(0,800,2048,224,'#8c1630',{s:.7});for(const y of[800,826,1000])k.gold(P(`M0 ${y}H2048`),9,S1);for(let x=85;x<2048;x+=171)buta(k,x,915,[1.35,.92],0,'#c23a50');for(const x of[0,2048]){k.rect(x-70,0,140,1024,'#f6e2b4',{s:.8});vine(k,x?1996:52,0,1024,.95,1);k.gold(P(`M${x?1948:100} 0V1024`),8,S1)}
  const SKT=tx(k,.7,.0045,{lin:rgb1('#8c1630'),hipx:1}),y1=m?-.50:-.50;for(const[a0,a1,f]of[[-6,86,0],[-86,-1,1],[94,266,2]])O.push(part(skirt(g,{y0:hy+.14,y1,a0,a1,off:.012+(f===0?.014:0),hem:m?[.265,.215]:[.245,.200],pw:.95,nu:81,nv:26,leg:.75,fold:th=>folds(th,6,3),am:.014,fm:th=>ss(8,40,Math.abs(((th+180)%360)-180)),uv:(u,v)=>[f===1?1-u*.5:f===0?u*.5:u,v]}),SKT));
  /* 袖口、立領、釦子 */
  const cf=new Tex(1024,256,MR,.7);cf.grad([[0,'#a01c3a'],[1,MR]]);for(let x=64;x<1024;x+=128)buta(cf,x,135,.95,0,'#c23a50');for(const y of[12,244])cf.gold(P(`M0 ${y}H1024`),12,S1);const CF=tx(cf,.7,.004);
  for(const s of[1,-1])O.push(part(sleeve(g,s,{raw:1,t0:.80,t1:.955,r:t=>mix(m?.065:.055,m?.056:.047,(t-.8)/.155),nu:9,nv:33}),CF));for(const s of[1,-1])for(let i=0;i<1;i++){const e=O[O.length-1-(s>0?1:0)];const uv=e.m.uv,nu=9,nv=33;for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){uv[(a*nv+b)*2]=b/(nv-1);uv[(a*nv+b)*2+1]=a/(nu-1)}}
  O.push(part(stand(g,{h:.062,r:m?1.36:1.42,gap:2,y:-.040,fl:-.06,uv:0}),CF));
  {const K=new Kit();for(let i=0;i<8;i++){const y=ny-.055-i*.070;if(y<hy-.06)break;const p=H.pos(0,y,.020);K.gem([p[0],p[1],p[2]],.0085,'#fff4e0')}O.push(...K.out(A.body.BI.chest));
   /* 珍珠長鍊 */
   const N=new Kit();for(const[w,d,c]of[[.072,.140,'#fff6ea'],[.090,.195,'#fff6ea'],[.108,.252,'#fff6ea']])strand(t=>H.at(t*w,ny-.050-d*(1-t*t)**.62,.020),.0102,(p,i)=>N.bead(p,.0052,i%6===5?'#d8334c':c));{const p=H.pos(0,ny-.300,.022);N.gem(p,.016,'#d8334c');for(const x of[-.012,0,.012])N.bead([p[0]+x,p[1]-.026-(x?0:.006),p[2]],.0045,'#fff6ea')}O.push(...N.out(A.body.BI.chest))}
  /* 披肩長巾：左肩前後垂下 */
  const du=new Tex(2048,512,MR,.9);du.grad([[0,'#a5203e'],[.5,MR],[1,'#a5203e']]);du.weave();for(let x=60;x<2048;x+=150)for(const y of[170,342])du.at(x+(y>200?75:0),y,90,.6,t=>flower(t,34,['#e0a84a','#ffe6a8'],{n:8,layers:2}));for(const y of[14,70,442,498])du.gold(P(`M0 ${y}H2048`),8,S1);for(let x=30;x<2048;x+=70)for(const y of[42,470])du.at(x,y,0,.5,t=>t.goldF(starP(26,.5,4),S1,3));for(const x of[0,1828]){du.rect(x,0,220,512,'#c99a3c',{m:.5,h:.6});for(let y=60;y<512;y+=130)buta(du,x+110,y,.85,90,'#a01c3a')}
  const sx=J.uaL[0]*.60,zf=y=>H.pos(38,y,.034),zb=y=>H.pos(142,y,.030);const DP=[[zf(-.02)[0]+.02,-.42,.268],[zf(-.0)[0]+.012,-.18,.236],[zf(hy+.02)[0],hy+.02,zf(hy+.02)[2]+.046],[sx*1.06,ny-.27,zf(ny-.27)[2]+.012],[sx,ny-.12,zf(ny-.12)[2]+.014],[sx*.98,ny+.006,.052],[sx*.98,ny+.024,-.010],[sx,ny-.09,zb(ny-.10)[2]-.020],[sx*1.06,ny-.27,zb(ny-.27)[2]-.020],[sx*1.1,hy+.02,zb(hy)[2]-.048],[sx*1.12,-.18,-.205],[sx*1.15,-.42,-.245]];
  O.push(part(sheet(90,17,(()=>{const Q=L.smooth2(DP,90);return(u,v,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(89,i+1)],T=V.nz(V.sub(b,a)),q=Q[i],o=V.nz([.25,.15+Math.max(0,1-Math.abs(u-.52)*9)*2,(u<.52?1:-1)*(.2+Math.min(1,Math.abs(u-.52)*8))]),N=V.nz(V.add(o,T,-V.dot(o,T))),W=V.nz(V.cr(T,N)),s=(v-.5)*(.150+.05*Math.abs(u-.5)*2)*(u<.5?1:1),pl=.0085*Math.sin(v*TAU*3.0+u*3)+0,p=V.add(V.add(q,W,s),N,pl-(2*v-1)**2*.018);const y=q[1],t=ss(hy-.0,hy-.3,y);return{p,w:[A.body.BI.chest,SK,A.body.BI.clL,255*(1-t)*.75,255*t,255*(1-t)*.25],o:V.add(p,N,-.1),uv:[u,v],ao:.86+.14*Math.sin(v*TAU*3+u*3)}}})()),tx(du,.9,.004,{lin:rgb1('#7a1228'),bias:-.001})));
  O.cov=[0,22,.006];
  /* 頭巾：一圈一圈斜繞，前面交叉 */
  O.head=g=>{const t=new Tex(1024,256,MR,.9);t.grad([[0,'#6e0f24'],[.3,'#b02646'],[.7,MR],[1,'#5a0c1e']]);t.weave();for(const y of[30,226])t.gold(P(`M0 ${y}H1024`),7,S1);for(let x=32;x<1024;x+=64)t.at(x,128,0,.55,q=>flower(q,24,['#e0a84a','#ffe6a8'],{n:6,layers:2}));const TB=tx(t,.9,.004,{}),R=[],C=[0,1.500,-.020];
    const wrap=(yf,yb,rr,h,tl,z)=>sheet(73,11,(u,v)=>{const a=u*TAU,f=(1+Math.cos(a))/2,y=mix(yb,yf,f)+tl*Math.sin(a)*(.4+.6*f),b=(v-.5)*Math.PI*1.2,r=rr*(1-Math.max(0,y)*z),e=.024*Math.cos(b);return{p:V.add(C,[Math.sin(a)*(.116*r+e),y+h*Math.sin(b),Math.cos(a)*(.136*r+e)]),w:one(A.body.HM),o:C,uv:[u*4%1.0001,v]}});
    for(const[yf,yb,r,h,tl]of[[.030,-.055,1.02,.022,.012],[.052,-.030,1.03,.022,-.016],[.074,-.004,1.02,.022,.018],[.095,.024,.98,.022,-.018],[.112,.052,.92,.022,.014],[.124,.078,.82,.020,-.012]])R.push(part(wrap(yf,yb,r,h,tl,.3),TB));
    const K=new Kit();K.c.add(Z.ball([0,1.590,-.030],[.098,.066,.112],18),'#7c1430');
    K.at(Z.rx(-14),[0,1.585,.140],k=>{k.g.add(flat(poly2([[0,-.034],[.016,-.018],[.024,.004],[.014,.026],[0,.046],[-.014,.026],[-.024,.004],[-.016,-.018]]),.006),G);k.gem([0,.002,.007],.0125,'#1f8a5c');k.gem([0,.030,.005],.005,'#d8334c');for(const s of[-1,1])k.bead([s*.030,-.004,.002],.006,'#fff6ea').bead([s*.022,-.024,.002],.0045,'#fff6ea');k.bead([0,-.042,.004],.007,'#fff6ea');
      /* 羽飾 */
      for(const[a,l,c]of[[0,.120,'#fdf6e8'],[-16,.100,'#f2e2c4'],[16,.100,'#f2e2c4']])k.at(Z.rz(a),[0,.040,-.004],q=>{const n=11,p=[];for(let i=0;i<=n;i++){const t=i/n;p.push([.016*Math.sin(Math.PI*Math.min(1,t*1.05))**.7*(i%2?1:.86),l*t])}for(let i=n;i>=0;i--){const t=i/n;p.push([-.016*Math.sin(Math.PI*Math.min(1,t*1.05))**.7*(i%2?1:.86),l*t])}q.c.add(Z.puff(p,.004,[0,l*.5]),c);q.g.add(Z.line([0,0,.004],[0,l*.9,.004],.0012),G);q.j.add(Z.ball([0,l*.98,.003],.0055,8),'#d8334c')})});
    R.push(...K.out(A.body.HM));R.push(part(ribbon([[.02,1.52,-.158],[.03,1.44,-.185],[.035,1.33,-.190],[.05,1.22,-.200],[.045,1.12,-.215]],t=>.060+.045*t,[0,.1,-1],A.body.HM,{n:30,uv:(u,v)=>[u*2%1,v]}),TB));return R};
  return O}});
const poly2=p=>p;
/* 鏤刻金帶（腰帶、頸環） */
const goldBand=()=>{const t=new Tex(1024,128,'#e0a93e',.6);t.m.fillStyle='rgb(255,90,150)';t.m.fillRect(0,0,1024,128);for(const y of[8,120])t.gold(P(`M0 ${y}H1024`),9,GL);for(let i=0;i<8;i++){const x=i*128+64;t.goldF(circ(22,x,64),GL,4);t.fill(circ(13,x,64),i%2?'#6aa8ff':'#eef4ff',{h:.9,s:1});for(const s of[-1,1])t.at(x,64,0,[s,1],q=>{q.gold(curl(17,1.3,0),4,GL);q.at(44,0,0,1,z=>z.gold(curl(15,1.25,0),4.5,GL))})}return tx(t,1,.006)};
/* ===== 5 星穹天衣｜原創・極致華麗 ===== */
CS.push({n:'星穹天衣',leg:1,ds:.4,st:.6,out:12,sh:'leat',shc:'#c8cff0',base:{er:0},tie:'#eab64a',build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],m=g==='m',H=hull(g),N1='#141a48',N2='#3a2a86',N3='#8a5ad0',N4='#f0a8d8',PL='#eef0ff';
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
  return O}});
/* ===== 6 曜日聖裝｜原創・極致華麗 ===== */
CS.push({n:'曜日聖裝',out:5,sh:'boot',shc:'#f1ead8',base:{},build(g){const O=[],J=window.AVD3.H.j[g],ny=J.neck[1],hy=J.hip[1],m=g==='m',H=hull(g),WH='#e4dccd',CR='#a3152e',BI=A.body.BI;
  const sunM=(t,R,n=16)=>{for(let i=0;i<n;i++)t.at(0,0,i*360/n,1,q=>q.at(0,-R*.95,0,1,z=>z.goldF(i%2?P(`M${-R*.10} 0C${R*.16} ${-R*.18} ${-R*.18} ${-R*.36} 0 ${-R*.62}C${R*.02} ${-R*.36} ${R*.24} ${-R*.2} ${R*.12} 0Z`):P(`M${-R*.15} 0L0 ${-R*.9}L${R*.15} 0Z`),GL,R*.02)));t.goldF(circ(R*.92),G,R*.04);t.gold(circ(R*.70),R*.05,GL);t.fill(circ(R*.52),CR,{h:.6,s:1});for(let i=0;i<8;i++)t.at(0,0,i*45,1,q=>q.goldF(leafP(R*.48,R*.09),GL,R*.015));t.goldF(circ(R*.15),GL,R*.02)};
  const tb=torso(g,WH,.8,(T,side)=>{T.grad([[0,'#ece5d8'],[1,'#dcd3c2']]);T.weave();for(const b of[0,1])side(b,t=>{for(const s of[-1,1])t.at(0,0,0,[s,1],q=>{if(!b){q.fill(P(`M0 ${ny+.05}L.042 ${ny+.05}L.052 ${ny-.2}L.034 ${hy-.2}L0 ${hy-.2}Z`),CR,{s:1});q.gold(P(`M.044 ${ny+.05}L.054 ${ny-.2}L.036 ${hy-.2}`),.006,GL);q.gold(P(`M.056 ${ny+.05}L.067 ${ny-.2}L.049 ${hy-.2}`),.0025,GL);q.at(.108,ny-.16,-25,[S_,-S_],z=>acanth(z,1.15,G));q.at(.098,ny-.33,200,[S_,-S_],z=>acanth(z,.85,G))}else{q.at(.085,ny-.13,0,[S_,-S_],z=>acanth(z,1.25,G));q.at(.070,ny-.36,180,[S_,-S_],z=>acanth(z,1.0,G));q.gold(P(`M.150 ${ny}C.12 ${ny-.2} .11 ${ny-.3} .13 ${hy-.2}`),.005,GL)}});if(b)t.at(0,ny-.22,0,[S_,-S_],q=>sunM(q,56));else for(let i=0;i<6;i++)t.at(0,ny-.08-i*.075,0,[S_,-S_],q=>q.goldF(starP(15,.42,4),GL,1.5))})});
  O.wear=[['t_long',{fat:()=>.008,fk:'Tcs6'},{T:tb,sat:.8}],['b_legg',{leg:1,fat:()=>.003,fk:'Bcs6'},{c:'#2b2438',sat:.9}]];
  /* 長外套下襬：前短後長，紅裡 */
  const k=new Tex(2048,1280,WH,.8);k.grad([[0,'#dcd3c2'],[1,'#ebe4d6']]);k.weave();for(let i=0;i<8;i++)k.at(i*256+128,900,0,1,t=>{t.at(0,-60,0,1,q=>sunM(q,64,i%2?16:12));for(const s of[-1,1])t.at(s*70,130,0,[s,1],q=>acanth(q,1.35,G));t.gold(P('M0 -170L0 -640'),5,G);for(let j=0;j<5;j++)for(const s of[-1,1])t.at(0,-200-j*90,s*48,1,q=>leaf(q,54-j*5,11,'#d8b45a'))});
  k.rect(0,1130,2048,150,CR,{s:1});for(const[y,w]of[[1124,12],[1146,4],[1262,16]])k.gold(P(`M0 ${y}H2048`),w,GL);for(let x=48;x<2048;x+=96)k.at(x,1204,0,1,t=>t.goldF(starP(30,.42,x/96%2<1?4:8),GL,2));for(const x of[0,1974]){k.rect(x,0,74,1280,CR,{s:1});k.gold(P(`M${x?1970:78} 0V1280`),11,GL);k.gold(P(`M${x?2038:10} 0V1280`),13,GL);for(let y=50;y<1130;y+=80)k.at(x+38,y,0,1,t=>t.goldF(starP(19,.42,4),GL,1.5))}
  O.push(part(skirt(g,{y0:hy+.13,y1:m?-.62:-.62,a0:24,a1:336,off:.014,hem:[.36,.34],pw:.85,nu:181,nv:34,leg:.6,dip:th=>-.14*Math.max(0,Math.cos(th*D))+.10*Math.max(0,-Math.cos(th*D)),fold:th=>folds(th,9,4),am:.026}),tx(k,.8,.005,{lin:rgb1(CR),hipx:1})));
  /* 披風 */
  const c=new Tex(3072,2048,CR,1);c.grad([[0,'#7c0f24'],[.5,CR],[1,'#c4263c']]);c.weave();for(let y=0;y<9;y++)for(let x=0;x<16;x++)c.at(x*200+(y%2)*100,y*170+240,0,.9,t=>t.line(starP(40,.42,8),4,'rgba(255,190,120,.20)',{h:.55,s:1}));
  c.at(1536,960,0,[3.5,2.3],t=>sunM(t,100,24));for(const s of[-1,1])for(const[x,y,q,r]of[[430,860,2.6,10],[560,1230,2.4,170],[820,1000,2.2,30],[1080,1320,2.2,190]])c.at(1536,0,0,[s,1],t=>t.at(x,y,r,1,z=>acanth(z,q,G)));
  c.rect(0,1700,3072,348,'#fbf4e4',{s:.8});for(const[y,w]of[[1694,14],[1722,5],[2022,20]])c.gold(P(`M0 ${y}H3072`),w,GL);for(let i=0;i<16;i++)c.at(i*192+96,1875,0,1,t=>{i%2?sunM(t,54,12):[-1,1].forEach(s=>t.at(s*14,20,0,[s,1],q=>acanth(q,1.35,G)))});for(const x of[18,3054])c.gold(P(`M${x} 0V2048`),24,GL);
  O.push(part(mantle(g,{a0:82,a1:278,y1:-.80,up:.030,sw:1.12,fl:.26,back:.05,train:.10,nu:181,nv:54,fold:th=>folds(th,13,1),am:.040}),tx(c,1,.0045,{lin:rgb1('#f0d9a8')})));
  /* 高領 */
  const cf=new Tex(1024,256,CR,1);for(let x=64;x<1024;x+=128)cf.at(x,130,0,1.3,t=>acanth(t,.72,GL));for(const y of[14,242])cf.gold(P(`M0 ${y}H1024`),14,GL);const CF=tx(cf,1,.005,{lin:rgb1('#f4efe6')});O.push(part(stand(g,{h:.105,r:1.40,gap:26,y:-.042,fl:.30,tip:.20}),CF));
  for(const s of[1,-1]){const e=sleeve(g,s,{raw:1,t0:.66,t1:.97,r:t=>mix(m?.066:.056,m?.074:.062,(t-.66)/.31)+.006,nu:13,nv:33});for(let a=0;a<13;a++)for(let b=0;b<33;b++){e.uv[(a*33+b)*2]=b/32;e.uv[(a*33+b)*2+1]=a/12}O.push(part(e,CF))}
  /* 肩甲：三層金羽片＋太陽 */
  for(const s of[1,-1]){const K=new Kit(),U=J[s>0?'uaL':'uaR'];K.at(Z.mm(Z.rz(s*-24)),[U[0]*1.03,U[1]+.022,U[2]],q=>{for(let l=2;l>=0;l--){const n=7,R=.070+.030*l,dy=.020-l*.026;for(let i=0;i<n;i++){const a=(-78+i*26)*D,L_=.078+.012*l;q.at(Z.mm(Z.ry(Math.atan2(s*Math.cos(a),Math.sin(a))/D),Z.rx(-24-l*9-50*Math.max(0,Math.cos(a)))),[s*Math.cos(a)*R*.72,dy,Math.sin(a)*R*1.02],z=>{z.g.add(Z.puff([[-.021,.012],[-.024,-.020],[-.013,-L_*.8],[0,-L_],[.013,-L_*.8],[.024,-.020],[.021,.012],[0,.020]],.0065),l%2?'#f4efe2':G);z.g.add(Z.line([0,.004,.006],[0,-L_*.82,.0055],.0022),l%2?G:GL)})}}
     q.g.add(Z.ball([0,.012,0],[.070,.046,.074],18),'#f4efe2');q.at(Z.mm(Z.ry(s*62),Z.rx(-38)),[s*.036,.040,.034],z=>{z.g.add(flat(Z.star(.040,.52,12),.006),GL);z.gem([0,0,.006],.015,'#e2384e',G)})});O.push(...K.out(s>0?BI.uaL:BI.uaR).map(q=>{const n=q.m.p.length/3,a=new Uint8Array(n*3),w=new Uint8Array(n*3),c=s>0?BI.clL:BI.clR,u=s>0?BI.uaL:BI.uaR;for(let i=0;i<n;i++){a.set([c,u,c],i*3);w.set([150,105,0],i*3)}q.m.bi=a;q.m.bw=w;return q}))}
  /* 胸前日輪與金鍊 */
  {const K=new Kit(),y=ny-.120,p=H.at(0,y,.026);K.at(M.I,p,q=>{q.g.add(flat(Z.star(.054,.50,16),.006),GL);q.g.add(Z.mv(Z.ring([0,0,0],[0,0,1],.027,.0042),M.I,[0,0,.006]),G);q.gem([0,0,.006],.018,'#e2384e',GL)});for(const s of[-1,1])for(const[y0,d]of[[ny-.075,.030],[ny-.085,.075]])for(let i=0;i<=16;i++){const t=i/16,x=s*mix(.046,sx_(J),t),yy=mix(y,y0,t)-d*4*t*(1-t)*.6,q=H.at(x,yy,.020);K.g.add(Z.ball(q,[.0052,.0042,.004],8),i%2?G:GL)}O.push(...K.out(BI.chest))}
  O.push(part(band(g,Array.from({length:25},(_,i)=>[-180+i*15,hy+.095]),.052,.024,{n:97,h:.007,uv:(u,v)=>[u*2%1.0001,v]}),CF));
  {const K=new Kit(),p=H.pos(0,hy+.095,.040);K.at(M.I,p,q=>{q.g.add(flat(Z.star(.048,.58,12),.007),GL);q.gem([0,0,.007],.020,'#ffb52e',G)});O.push(...K.out(BI.hip))}
  /* 腰前垂帶 */
  {const t=new Tex(256,1024,CR,1);t.grad([[0,'#7c0f24'],[1,'#c4263c']]);t.at(128,760,0,1.5,q=>sunM(q,42,12));for(const s of[-1,1])t.at(128,420,0,[s,1],q=>q.at(24,0,0,1,z=>acanth(z,1.3,G)));for(const x of[12,244])t.gold(P(`M${x} 0V1024`),12,GL);t.gold(P('M0 1008H256'),16,GL);O.push(part(ribbon([[0,hy+.09,H.pos(0,hy+.09,.030)[2]],[0,hy-.10,H.pos(0,hy-.02,.045)[2]],[0,hy-.28,.175],[0,-.46,.185]],.105,[0,0,1],p=>[SK,BI.hip,SK,200,55,0],{n:28,uv:(u,v)=>[1-v,u]}),tx(t,1,.005,{lin:rgb1(CR)})))}
  /* 靴甲 */
  {const L_=new Kit();const y0=J.ftL[1]+.02,y1=J.llL[1]-.02,X=t=>[mix(J.ftL[0],J.llL[0],t),mix(y0,y1,t),mix(J.ftL[2],J.llL[2],t)];const sh=(k)=>sheet(33,14,(u,v)=>{const a=(-78+u*156)*D,c=X(v),r=mix(m?.054:.048,m?.074:.066,ss(0,.75,v))+(v>.86?.010*(v-.86)/.14:0),pk=v>.9?.040*Math.cos(a)**3*(v-.9)/.1:0;return{p:[(c[0]+Math.sin(a)*r)*k,c[1]+pk,c[2]-.008+Math.cos(a)*r*1.12],w:one(k>0?BI.llL:BI.llR),o:[c[0]*k,c[1],c[2]],uv:[u,1-v]}});const t=new Tex(512,1024,'#f1ead8',.6);t.grad([[0,'#f8f3e6'],[1,'#d9cfb8']]);for(const s of[-1,1])for(const y of[260,560,820])t.at(256,y,0,[s,1],q=>q.at(76,0,0,1,z=>acanth(z,1.35,G)));t.at(256,110,0,1.4,q=>sunM(q,40,12));for(const x of[10,502])t.gold(P(`M${x} 0V1024`),14,GL);for(const y of[12,1010])t.gold(P(`M0 ${y}H512`),16,GL);const Q=tx(t,1.4,.005);O.push(part(sh(1),Q),part(sh(-1),Object.assign({},Q)))}
  O.head=g=>{const K=new Kit(),z=-.120,y=1.530,R=.165;K.g.add(torus([0,y,z],R,.0065),GL).add(torus([0,y,z],R+.022,.003),G);for(let i=0;i<32;i++){const a=i*11.25*D,b=i%4===0,l=b?.120:i%2?.050:.078;if(Math.cos(a)<-.62)continue;K.at(Z.rz(-i*11.25),[Math.sin(a)*(R+.026),y+Math.cos(a)*(R+.026),z],q=>{q.g.add(flat(i%2?[[-.007,0],[-.004,l*.5],[.004,l*.75],[0,l],[-.001,l*.75],[-.008,l*.5]].map(v=>v):[[-.0105,0],[0,l],[.0105,0]],.0045,),b?GL:G);if(b)q.gem([0,.004,.004],.008,'#e2384e',GL)})}
    /* 月桂額冠 */
    for(const s of[-1,1])for(let i=0;i<8;i++){const[mt,p]=onH(s*(12+i*11),35-i*.8,.030);for(const d of[-1,1])K.at(Z.mm(mt,Z.rz(s*(-62)+d*24)),p,q=>q.g.add(flat([[0,-.004],[.0085,.014],[0,.036],[-.0085,.014]],.0035),d>0?GL:G))}const[mt,p]=onH(0,36,.036);K.at(mt,p,q=>{q.g.add(flat(Z.star(.026,.5,12),.005),GL);q.gem([0,0,.005],.011,'#e2384e',G)});return K};
  return O}});
const sx_=J=>J.uaL[0]*.80;

A.costume={CS,Kit,get list(){return CS}};
const m2=(g,a,b)=>g==='m'?a:b;
/* ---------- 組一個穿整套華服的人 ---------- */
const CC=new Map();A.reset.push(()=>CC.clear());
function get(id,g){const k=id+g;let v=CC.get(k);if(v){CC.delete(k);CC.set(k,v);return v}const C=CS[id],O=C.build(g),BI=A.body.BI;v={C,parts:[],wear:O.wear||[],cov:O.cov,hair:O.hair,ho:O.ho};const mk=q=>{const o=Object.assign({bias:0},q.o),t=o.tex;delete o.tex;if(o.col1)tint(q.m,o.col1);const e=A.mesh(q.m,o);if(t){e.tex=t;e.keep=1}return e};O.forEach(q=>v.parts.push(mk(q)));if(O.head){const K=O.head(g);(Array.isArray(K)?K:K.out(A.body.HM)).forEach(q=>v.parts.push(mk(q)))}
  for(const w of v.wear)if(w[2]&&w[2].T){const[a,b]=w[2].T.T.up();w[2].kt=a;w[2].mt=b;w[2].kd=w[2].T.kd;delete w[2].T}
  CC.set(k,v);while(CC.size>3){const o=CC.keys().next().value,q=CC.get(o);q.parts.forEach(p=>{if(p.tex)p.keep=0;if(p.o.mt)A.gl.deleteTexture(p.o.mt);A.free(p)});q.wear.forEach(w=>{if(w[2]&&w[2].kt){A.gl.deleteTexture(w[2].kt);A.gl.deleteTexture(w[2].mt)}});CC.delete(o)}return v}
function person(a,pose,ph,T){if(!CS[a.cs])return null;const B=A.body,g=a.gd?'f':'m',K=get(a.cs,g),C=K.C,J=window.AVD3.H.j[g],CL=A.cloth;a=Object.assign({},a,{ht:0,bk:0,nk:0},C.base,K.hair);T=Object.assign({},T);if(K.cov)T.cov=K.cov;else T.cov=undefined;const P_=Object.assign({},B.poseOf(pose,ph,a.hd)),parts=[],w4=B.v4('#ffffff'),ones=h=>B.cols(Array(8).fill(B.v4(h)));
  /* 長裙：步伐收小；窄裙連站姿也收 */
  if(C.st)P_.st=C.st;if(C.ds)for(const k of['L','R'])if(P_[k])P_[k]=[P_[k][0]*C.ds,P_[k][1]*C.ds,0];
  const wear=K.wear.map(([n,o])=>[n,o]);let y0;const sh=C.sh,wl=wear.slice();if(sh)wl.push(['s_'+sh,{nk:1}]);
  K.wear.forEach(([n,o,s],i)=>{const q=B.garment(n,g,o);parts.push(s.kt?{g:q,col:ones('#ffffff'),kd:s.kd,kt:s.kt,mt:s.mt,fab:[3,s.sat||.5,0,s.bump||.004],bias:s.bias||0}:{g:q,col:ones(s.c),fab:[1,s.sat||.4,0,0],bias:s.bias||0})});
  if(sh){const q=B.garment('s_'+sh,g,{nk:1});parts.push({g:q,col:ones(C.shc),fab:[1,1.1,0,0]});y0=q.y0}
  if(C.zori)y0-=.030;
  if(C.leg)wl.push(['b_slac',{}]);/* 裙子蓋住的腿不畫 */
  const sk=B.skinMesh(g,wl),F=B.faceOf(a,{e:P_.e,b:P_.b,m:P_.m},T);if(y0===undefined)y0=sk.y0;const SKc=B.cols([B.v4(T.sk),w4,w4,w4,w4,w4,w4,w4]),so={shade:F.sh,olc:[.38,.22,.2],thr:.40};parts.push(Object.assign({g:sk,col:SKc},so));F.forEach((q,i)=>parts.push(i===F.length-1?Object.assign({g:q,col:SKc},so):{g:q}));
  B.hairOf(a,T).forEach(q=>parts.push(q.o.tie?{g:q,col:ones(C.tie||'#ffc84a')}:{g:q}));B.accOf(a,T,g,F,sk,K.wear[0]?B.garment(K.wear[0][0],g,K.wear[0][1]):B.garment('t_halt',g,{})).forEach(q=>parts.push({g:q}));
  let SH=A.shape(a);if(C.out)SH=Object.assign({},SH,{out:SH.out+C.out});const w=Math.max(0,SH.leg-1)*.62+Math.max(0,SH.X[0])*.10;for(const q of K.parts)parts.push(q.o.hipx?{g:q,wide:w}:{g:q});
  if(C.zori){if(!K.zo){const k=new Kit(),Fx=J.ftL,cx=(Fx[0]+J.toL[0])/2+.004,b=y0+.037,zf=m2(g,.205,.188),zb=m2(g,-.064,-.026),w=m2(g,.050,.043);k.c.add(Z.mv(Z.ext(Array.from({length:32},(_,i)=>{const t=i/32*TAU,c=Math.cos(t),s=Math.sin(t);return[s*w*(1+.10*c),((zf-zb)/2+.004)*Math.sign(c)*Math.abs(c)**.8]}),.028),Z.rx(-90),[cx,b-.014,(zf+zb)/2]),C.zori[1]);k.c.add(Z.tube([[cx-w*.96,b+.006,(zf+zb)/2],[cx-w*.55,b+.046,zf-.105],[cx,b+.050,zf-.070],[cx+w*.55,b+.046,zf-.105],[cx+w*.96,b+.006,(zf+zb)/2]],.0075,{n:26}),C.zori[0]);const l=k.out(B.BI.ftL),r_=k.out(B.BI.ftR).map(q=>{for(let i=0;i<q.m.p.length;i+=3){q.m.p[i]*=-1;q.m.n[i]*=-1}for(let i=0;i<q.m.f.length;i+=3){const t=q.m.f[i];q.m.f[i]=q.m.f[i+1];q.m.f[i+1]=t}return q});K.zo=[...l,...r_].map(q=>A.mesh(q.m,q.o))}K.zo.forEach(q=>parts.push({g:q}))}
  const S=B.skel(g,SH,P_,-y0+(C.up||0));S.U=A.shapeU(SH);return{parts,sk:S,P:P_,U1:SH.Q?SH.Q[1]+SH.H[1]*.6:0}}
A.costume.person=person;
})();
