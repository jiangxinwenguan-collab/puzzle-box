/* ===== v96 紙娃娃新畫風：頭髮（前髮＝頭部圖層，後髮／馬尾＝各自的圖層） ===== */
(()=>{
const A=window.AVART_;const{CX,sd,mx,P,fill,line,curve,el,clip}=A;let X=null;
const RB=['#ff4d6d','#ff9a2a','#ffe066','#5ee07a','#4cc9f0','#7b6cf0','#c77dff'];
/* 髮色上漆：特殊髮色、雙色樣式（漸層／髮尾／挑染／條紋／陰陽／內層） */
function paint(p,H,y0,y1,part){X=A.getX();if(H.sh){X.fillStyle=H.sh;X.fill(p);return}const hc=H.c,h2=H.h2,hs=H.hs;let f=hc;
  if(H.sp==='RAINBOW'){const g=X.createLinearGradient(0,y0,0,y1);RB.forEach((c,i)=>g.addColorStop(i/6,c));f=g}
  else if(H.sp==='GALAXY'){const g=X.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#2a1a6a');g.addColorStop(1,'#8a3ad0');f=g}
  else if(hs===1){const g=X.createLinearGradient(0,Math.max(y0,80),0,Math.max(y1,120));g.addColorStop(0,hc);g.addColorStop(1,h2);f=g}
  else if(hs===2){const g=X.createLinearGradient(0,y0,0,y1);g.addColorStop(0,hc);g.addColorStop(.72,hc);g.addColorStop(.86,h2);g.addColorStop(1,h2);f=g}
  else if(hs===6&&part==='b')f=h2;
  if(part==='b'&&!H.sp&&hs!==6)f=typeof f==='string'?sd(f,-.1):f;
  X.fillStyle=f;X.fill(p);
  clip(p,()=>{if(hs===3){X.fillStyle=h2;X.fillRect(CX-9,y0-20,2.6,y1-y0+40);X.fillRect(CX+6,y0-20,2.2,y1-y0+40)}
    if(hs===4){X.fillStyle=h2;for(let y=y0-30;y<y1;y+=7)X.fillRect(CX-60,y,120,2.4)}
    if(hs===5){X.fillStyle=h2;X.fillRect(CX-70,y0-40,70,y1-y0+80)}
    if(H.sp==='GALAXY'){X.fillStyle='#fff';for(let i=0;i<24;i++){const x=CX-30+((i*37)%60),y=y0+((i*53)%Math.max(8,y1-y0));X.beginPath();X.arc(x,y,i%4?.35:.7,0,7);X.fill()}}
    /* 髮絲線 */
    X.strokeStyle=sd(typeof hc==='string'?hc:'#444',-.32);X.lineWidth=.45;X.globalAlpha=.55;for(let i=-4;i<=4;i++){X.beginPath();X.moveTo(CX+i*4.2,y0+2);X.quadraticCurveTo(CX+i*5,y0+(y1-y0)*.5,CX+i*5.6,y1);X.stroke()}X.globalAlpha=1});
  X.lineWidth=1.1;X.strokeStyle=A.olOf(H.sp?'#5a3a6a':hc);X.lineJoin='round';X.stroke(p)}
/* 頭髮光帶（日系天使環） */
function shine(H,y,w){X=A.getX();if(H.sh)return;X.save();X.fillStyle=H.sp?'#ffffff':sd(H.c,.6);X.globalAlpha=.6;const n=5;
  for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,x=CX+t*w*.8,yy=y+t*t*3.2,a=t*.5;X.save();X.translate(x,yy);X.rotate(a);X.beginPath();X.moveTo(-2.2,0);X.lineTo(-.6,-1);X.lineTo(2.2,0);X.lineTo(.6,1.2);X.closePath();X.fill();X.restore()}X.restore()}

/* 外輪廓：頭頂往外 pad，兩側到 yS；bump 讓輪廓變捲、spk 讓輪廓變刺 */
function outer(p,tw,pad,yS,o){o=o||{};const n=28,cy=86,ry=86-70.5+pad*1.15,rx=tw+pad;const pts=[];
  for(let i=0;i<=n;i++){const a=Math.PI+i/n*Math.PI;let x=CX+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;
    if(o.bump){const k=Math.sin(i*1.9)*o.bump;x+=Math.cos(a)*k;y+=Math.sin(a)*k}
    if(o.spk&&i%2){x+=Math.cos(a)*o.spk;y+=Math.sin(a)*o.spk}
    if(o.pomp&&Math.sin(a)<-.5)y-=o.pomp*Math.pow(-Math.sin(a),3)*(Math.cos(a)>-.2?1:.7);
    pts.push([x,y])}
  p.lineTo(CX-rx+2,yS);p.lineTo(CX-rx+.4,yS-2.4);p.lineTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const q=pts[i-1],r=pts[i];if(o.bump)p.quadraticCurveTo(q[0]+(r[0]-q[0])*.5+(r[0]-CX)*.06,q[1]+(r[1]-q[1])*.5-(o.bump*.6),r[0],r[1]);else p.lineTo(r[0],r[1])}p.lineTo(CX+rx-.4,yS-2.4);p.lineTo(CX+rx-2,yS)}
/* 瀏海下緣：從右邊鬢角走到左邊（fb(t) t=0 右、1 左 回傳 y），tips=齒數 */
function fringe(p,tw,yS,fb,tips,o){o=o||{};const xr=CX+tw-.6,xl=CX-tw+.6;p.lineTo(xr,yS-4);p.lineTo(xr,90);
  const n=tips*2;for(let i=0;i<=n;i++){const t=i/n,x=xr-(xr-xl)*t;let y=fb(t);if(i%2===0&&i>0&&i<n)y-=o.notch!=null?o.notch:3.2;
    if(o.round&&i>0){const xp=xr-(xr-xl)*((i-.5)/n);p.quadraticCurveTo(xp,y+2.2,x,y)}else p.lineTo(x,y)}
  p.lineTo(xl,90);p.lineTo(xl,yS-4);p.closePath()}
const TW=fs=>A.FSP[fs][0];
/* ---------- 前髮（頭部圖層，正面） ---------- */
function front(H,hf,fs,sk){X=A.getX();const tw=TW(fs);let p=P(),y0=60,y1=100;
  const std=(pad,yS,fb,tips,o,oo)=>{outer(p,tw,pad,yS,oo);fringe(p,tw,yS,fb,tips,o);y0=70-pad*1.2;y1=yS};
  switch(hf){
    case 0:return;
    case 1:{p=P();outer(p,tw,.5,93);p.lineTo(CX+tw-.4,93);p.lineTo(CX+tw-1,82);p.quadraticCurveTo(CX,77,CX-tw+1,82);p.lineTo(CX-tw+.4,93);p.closePath();X.fillStyle=mx(H.c,sk,.35);X.fill(p);
      clip(p,()=>{X.fillStyle=sd(H.c,-.1);for(let i=0;i<90;i++){X.globalAlpha=.4;X.fillRect(CX-20+((i*29)%40),70+((i*17)%24),.5,.5)}X.globalAlpha=1});return}
    case 2:std(3.2,98,t=>89+Math.sin(t*Math.PI)*1.5,5);break;
    case 3:std(3.2,98,t=>t<.35?84+t*4:84+(t-.35)*12,4);break;
    case 4:std(3.4,106,t=>90.5,7,{notch:1.2});break;
    case 5:std(3,106,t=>{const d=Math.abs(t-.5)*2;return 80+d*d*12},4,{notch:1.6});break;
    case 6:std(4,97,t=>89+Math.sin(t*9)*1,5,{notch:4.5},{spk:4.5});break;
    case 7:std(4.2,100,t=>87.5,6,{round:1,notch:1.8},{bump:1.6});break;
    case 8:std(10,99,t=>84,7,{round:1,notch:1.5},{bump:2.6});break;
    case 9:{p=P();outer(p,tw,.4,92);p.lineTo(CX+tw-.4,92);p.quadraticCurveTo(CX,74,CX-tw+.4,92);p.closePath();X.fillStyle=mx(H.c,sk,.55);X.fill(p);
      p=P();p.moveTo(CX-6,86);for(let i=0;i<=8;i++){const x=CX-6+i*12/8;p.lineTo(x,i%2?57+Math.abs(i-4)*1.6:68+Math.abs(i-4)*.6)}p.lineTo(CX+6,86);p.quadraticCurveTo(CX,82,CX-6,86);y0=56;y1=86;paint(p,H,y0,y1);return}
    case 10:{std(3,96,t=>{const d=Math.abs(t-.5)*2;return 80.5+d*d*5},1,{notch:0});paint(p,H,y0,y1);X.globalAlpha=.6;for(let i=-2;i<=2;i++)curve(CX+i*5,81,CX+i*4.5,74,CX+i*3.6,69,A.olOf(H.c),.5);X.globalAlpha=1;shine(H,75,9);return}
    case 11:std(3.8,99,t=>88+Math.sin(t*13)*2.2,6,{notch:3},{spk:2.2});break;
    case 12:std(3.2,102,t=>82+t*15+Math.sin(t*8)*1,5,{notch:2.4});break;
    case 13:{p=P();outer(p,tw,3.4,110);const xr=CX+tw-.6,xl=CX-tw+.6;p.lineTo(xr+1.5,110);p.lineTo(xr-2.8,110);p.lineTo(xr-2.8,90.5);for(let i=0;i<=8;i++)p.lineTo(xr-2.8-(xr-xl-5.6)*i/8,i%2?90.5:89.2);p.lineTo(xl+2.8,110);p.lineTo(xl-1.5,110);p.closePath();y0=67;y1=110;break}
    case 14:std(3.2,102,t=>89+Math.sin(t*Math.PI*3)*1.8,6,{round:1,notch:1.2});break;
    case 15:std(3.2,98,t=>89+Math.sin(t*Math.PI)*1.5,5);paint(p,H,y0,y1);{const q=P();q.moveTo(CX-.5,69);q.bezierCurveTo(CX-2,60,CX+6,58,CX+5,63);q.bezierCurveTo(CX+4,61,CX+1,61,CX+1.4,69);q.closePath();paint(q,H,58,69)}shine(H,78,10);return;
    case 16:std(3,96,t=>{const d=Math.abs(t-.5)*2;return 80+d*d*7},2,{notch:.5},{pomp:6});break;
    case 17:{outer(p,tw,3.2,98);fringe(p,tw,98,t=>81,1,{notch:0});y0=67;y1=97;paint(p,H,y0,y1);for(let i=0;i<7;i++){const x=CX-10+i*3.3,q=P();q.moveTo(x-1.4,81);q.quadraticCurveTo(x-.6,86,x+.4,89.5+(i%2)*1.2);q.quadraticCurveTo(x+.6,85,x+1.6,81);q.closePath();paint(q,H,80,90)}shine(H,76,10);return}
    case 18:{const q=P();q.moveTo(CX-tw-.3,93);q.lineTo(CX-tw-.3,82);q.quadraticCurveTo(CX-tw*.6,72,CX-4,71.5);q.lineTo(CX-4,93);q.closePath();X.fillStyle=mx(H.c,sk,.55);X.fill(q);
      p=P();p.moveTo(CX-4,69);p.quadraticCurveTo(CX+tw*.5,66.5,CX+tw+2.6,77);p.lineTo(CX+tw+2.6,100);p.lineTo(CX+tw-.6,100);p.lineTo(CX+tw-.6,90);p.lineTo(CX+5,93);p.lineTo(CX+3,89);p.lineTo(CX-2,90);p.lineTo(CX-4,84);p.closePath();y0=66;y1=100;break}
  }
  paint(p,H,y0,y1);if(hf!==8&&hf!==7)shine(H,77,tw*.65);else shine(H,74,tw*.8)}
/* ---------- 後腦（頭部圖層，背面） ---------- */
function back(H,hf,fs,sk){X=A.getX();const tw=TW(fs);let p=P();
  const cap=(pad,yb,o,jag)=>{outer(p,tw,pad,yb,o);const n=10;for(let i=0;i<=n;i++){const x=CX+tw+pad-(tw+pad)*2*i/n;p.lineTo(x,yb+(i%2?jag||0:0)+(Math.abs(i-n/2)<2?1.5:0))}p.closePath()};
  switch(hf){case 0:return;
    case 1:outer(p,tw,.5,104);p.closePath();X.fillStyle=mx(H.c,sk,.35);X.fill(p);return;
    case 9:{outer(p,tw,.4,104);p.closePath();X.fillStyle=mx(H.c,sk,.55);X.fill(p);const q=P();q.moveTo(CX-6,104);q.lineTo(CX-6,70);for(let i=0;i<=8;i++)q.lineTo(CX-6+i*12/8,i%2?57+Math.abs(i-4)*1.6:68+Math.abs(i-4)*.6);q.lineTo(CX+6,104);q.closePath();paint(q,H,56,104);return}
    case 6:cap(4,106,{spk:4.5},2.5);break;case 7:cap(4.2,107,{bump:1.6},1.4);break;case 8:cap(10,110,{bump:2.6},2);break;case 11:cap(3.8,108,{spk:2.2},2.6);break;
    case 13:cap(3.4,112,0,0);break;case 16:cap(3,106,{pomp:6},1.2);break;
    case 18:{const q=P();q.moveTo(CX-tw-.3,104);q.lineTo(CX-tw-.3,82);q.quadraticCurveTo(CX-tw*.6,72,CX-4,71.5);q.lineTo(CX-4,104);q.closePath();X.fillStyle=mx(H.c,sk,.55);X.fill(q);p.moveTo(CX-4,69);p.quadraticCurveTo(CX+tw*.5,66.5,CX+tw+2.6,77);p.lineTo(CX+tw+2.6,106);p.lineTo(CX-4,106);p.closePath();break}
    default:cap(hf===4||hf===5||hf===12||hf===14?3.4:3.2,hf===4||hf===5?110:107,0,1.6)}
  paint(p,H,62,112);shine(H,78,tw*.7)}
/* ---------- 後髮（長髮簾、馬尾、辮子、包頭）：回傳 [{layer, z, k, draw}] ---------- */
function backParts(H,hb,fs){const tw=TW(fs),o=[];
  const curtain=(yb,w,wave,flare)=>o.push({L:'hairB',z:-14,k:.22,f:(b)=>{X=A.getX();const p=P(),x0=CX-tw-2.2,x1=CX+tw+2.2;p.moveTo(x0,86);p.quadraticCurveTo(CX,80,x1,86);
    const n=14;for(let i=0;i<=n;i++){const t=i/n,y=86+(yb-86)*t,ww=tw+2.2+(w-tw-2.2)*Math.min(1,t*1.6)+(flare||0)*t*t;p.lineTo(CX+ww+(wave?Math.sin(t*10)*wave:0),y)}
    for(let i=0;i<=8;i++){const t=i/8;p.lineTo(CX+w+(flare||0)-(w+(flare||0))*2*t,yb+(i%2?2.2:0)-Math.sin(t*Math.PI)*1.5)}
    for(let i=n;i>=0;i--){const t=i/n,y=86+(yb-86)*t,ww=tw+2.2+(w-tw-2.2)*Math.min(1,t*1.6)+(flare||0)*t*t;p.lineTo(CX-ww-(wave?Math.sin(t*10+1)*wave:0),y)}p.closePath();paint(p,H,66,yb,b?'':'b')}});
  const tail=(L,z,x0,y0,pts,w0,w1,braid,tie,k)=>o.push({L,z,k:k||1,f:()=>{X=A.getX();const all=[[x0,y0]].concat(pts),n=all.length,J=[];for(let i=0;i<n;i++)J.push([all[i][0],all[i][1],w0+(w1-w0)*i/(n-1)]);
    const pp=A.tube(A.limb(J.map(j=>[j[0],j[1]]),J.map(j=>j[2])));paint(pp,H,y0,all[n-1][1]);
    if(braid){X.save();X.clip(pp);X.strokeStyle=A.olOf(H.c);X.lineWidth=.7;for(let y=y0+3;y<all[n-1][1];y+=3.4){const t=(y-y0)/(all[n-1][1]-y0),xi=x0+(all[n-1][0]-x0)*t;X.beginPath();X.moveTo(xi-5,y-1.5);X.quadraticCurveTo(xi,y+1.5,xi+5,y-1.5);X.stroke()}X.restore()}
    if(tie)el(x0,y0+1.2,w0*.75,1.6,'#ff5d7a',.6)}});
  const bun=(L,z,x,y,r)=>o.push({L,z,k:1,f:()=>{X=A.getX();const p=P();p.ellipse(x,y,r,r*.92,0,0,7);paint(p,H,y-r,y+r);X.globalAlpha=.6;curve(x-r*.6,y-r*.2,x,y-r*.9,x+r*.6,y-r*.1,A.olOf(H.c),.5);curve(x-r*.5,y+r*.3,x,y-r*.3,x+r*.6,y+r*.3,A.olOf(H.c),.5);X.globalAlpha=1;el(x,y+r*.9,r*.6,1.2,'#ff5d7a',.5)}});
  switch(hb){case 1:curtain(110,tw+2.6);break;case 2:curtain(117,21,0,2);break;case 3:curtain(130,21.5,.6);break;case 4:curtain(166,22);break;case 5:curtain(206,23);break;case 6:curtain(168,23,2.2,3);break;
    case 7:tail('tailC',-19,CX,85,[[CX+1,100],[CX-1,118],[CX+1,138]],5,2.6,0,1);break;
    case 8:tail('tailC',-15,CX,73,[[CX+2,66],[CX+4,84],[CX+1,104],[CX+2,124]],5,2.4,0,1);break;
    case 9:tail('tailL',-3,CX-19,82,[[CX-24,96],[CX-24,118],[CX-21,140]],4.6,2.4,0,1);tail('tailR',-3,CX+19,82,[[CX+24,96],[CX+24,118],[CX+21,140]],4.6,2.4,0,1);break;
    case 10:bun('tailC',-15,CX,72,7);break;
    case 11:bun('tailL',-3,CX-13,71.5,5.6);bun('tailR',-3,CX+13,71.5,5.6);break;
    case 12:curtain(108,tw+2.2);tail('tailR',8,CX+15,104,[[CX+17,120],[CX+16,136],[CX+15,152]],3.8,2.6,1,0);o[o.length-1].tieEnd=1;break;
    case 13:tail('tailL',-3,CX-18,84,[[CX-25,98],[CX-26,118],[CX-23,136]],5,2.6,0,1);break;
    case 14:curtain(108,tw+2.2);tail('tailL',8,CX-15,104,[[CX-17,120],[CX-16,136],[CX-15,150]],3.6,2.6,1,0);tail('tailR',8,CX+15,104,[[CX+17,120],[CX+16,136],[CX+15,150]],3.6,2.6,1,0);break;
    case 15:curtain(113,tw+5.5,1.2);break}
  return o}
window.AVART_.hair={front,back,backParts,paint,shine};
})();
