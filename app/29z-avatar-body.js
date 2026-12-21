/* ===== v96 紙娃娃新畫風：身體、上衣、下身、鞋子 ===== */
(()=>{
const A=window.AVART_;const{CX,sd,mx,P,fill,line,curve,el,clip,tube,limb,star5,heartP}=A;let X=null;
/* ---------- 花紋（世界座標，正反面同一套） ---------- */
function pattern(p,base,c2,pt,y0,y1){X=A.getX();const cA=c2===base?sd(base,A.lum(base)>.6?-.25:.4):c2;
  if(pt===8){const g=X.createLinearGradient(0,y0,0,y1);g.addColorStop(0,base);g.addColorStop(1,cA);X.fillStyle=g}else X.fillStyle=base;X.fill(p);if(!pt||pt===8)return;
  clip(p,()=>{X.fillStyle=cA;X.strokeStyle=cA;
    switch(pt){case 1:for(let y=y0;y<y1;y+=5)X.fillRect(CX-60,y,120,2);break;case 2:for(let x=CX-60;x<CX+60;x+=5)X.fillRect(x,y0-10,2,y1-y0+20);break;
      case 3:for(let y=y0;y<y1;y+=5)for(let x=CX-60+(((y-y0)/5|0)%2)*2.5;x<CX+60;x+=5){X.beginPath();X.arc(x,y,1,0,7);X.fill()}break;
      case 4:X.globalAlpha=.5;for(let y=y0;y<y1;y+=6)X.fillRect(CX-60,y,120,2.2);for(let x=CX-60;x<CX+60;x+=6)X.fillRect(x,y0-10,2.2,y1-y0+20);X.globalAlpha=1;break;
      case 5:for(let y=y0;y<y1;y+=8)for(let x=CX-60+(((y-y0)/8|0)%2)*4;x<CX+60;x+=8)star5(x,y,1.7,cA,0);break;
      case 6:for(let y=y0;y<y1;y+=8)for(let x=CX-60+(((y-y0)/8|0)%2)*4;x<CX+60;x+=8)heartP(x,y,1.4,cA,0);break;
      case 7:for(let i=0;i<60;i++){const x=CX-50+((i*37)%100),y=y0+((i*53)%Math.max(10,y1-y0));X.fillStyle=i%2?cA:sd(base,-.3);X.beginPath();X.ellipse(x,y,3+(i%3),1.8+(i%2),i,0,7);X.fill()}break;
      case 9:X.lineWidth=1.3;for(let y=y0;y<y1;y+=9){X.beginPath();for(let x=CX-60,i=0;x<CX+60;x+=3,i++)i?X.lineTo(x,y+(i%2?2.5:0)):X.moveTo(x,y);X.stroke()}break;
      case 10:for(let y=y0;y<y1;y+=9)for(let x=CX-60+(((y-y0)/9|0)%2)*4.5;x<CX+60;x+=9){for(let k=0;k<5;k++){const a=k*1.256;X.beginPath();X.ellipse(x+Math.cos(a)*1.3,y+Math.sin(a)*1.3,1.1,.8,a,0,7);X.fill()}X.fillStyle='#ffe066';X.beginPath();X.arc(x,y,.7,0,7);X.fill();X.fillStyle=cA}break;
      case 11:X.lineWidth=1.4;for(let k=-140;k<140;k+=5){X.beginPath();X.moveTo(CX+k,y0-10);X.lineTo(CX+k+60,y1+50);X.stroke()}break;
      case 12:X.fillRect(CX,y0-10,70,y1-y0+20);break}})}
/* ---------- 上衣規格：[袖, 領口, 長度, 特色] ---------- */
const TPS=[['S','crew','n',''],['S','v','n',''],['N','tank','n',''],['L','crew','n',''],['L','hood','n','pocket strings'],['L','crew','n','knit cuffs'],['L','collar','n','buttons'],['L','collar','n','tie'],
  ['L','lapel','n','jacket tie'],['L','lapel','n','jacket zip shine'],['L','high','n','zip sstripe'],['S','v','n','number'],['L','sailor','n','scarf'],['S','crew','d','belt'],['P','square','p','bow'],['S','crew','n','overalls'],
  ['L','lapel','o','jacket pocket2'],['L','high','n','dbuttons'],['L','crew','n','armor'],['L','high','f','space'],['W','kimono','r','obi'],['W','v','r','trim'],['L','fur','o','jacket'],['S','collar','n','buttons'],
  ['S','crew','n','vest'],['L','collar','f','zip belt'],['N','crew','n','cloak'],['N','off','n',''],['L','collar','n','jacket pocket2'],['L','lapel','n','jacket tie emblem'],['N','v','c','stripe'],['L','high','n','puffy zip'],
  ['L','v','n','sweatervest'],['L','mandarin','n','knots'],['N','off','g','sparkle'],['L','hood','f','belly ears'],['L','hood','f','belly spikes'],['L','hood','o','buttons'],['S','crew','n','apron'],['L','crew','n','jacket letter raglan'],
  ['P','sailor','p','bow'],['L','crew','r','tabard cross'],['P','v','c','sparkle bow']];
const HEM={n:159,c:145,d:194,p:182,g:238,r:229,o:203,f:166};const FLARE={n:0,c:0,d:9,p:14,g:12,r:8,o:7,f:0};
function sideX(R,y,hem,fl){const B=R.B,sw=R.sw;let x;if(y<126)x=sw-2.5+(y-121)/5*2.6;else if(y<134)x=sw+.2-(y-126)/8*1.4;else if(y<150)x=sw-1.2+(B.wa-(sw-1.2))*(y-134)/16;else if(y<=160)x=B.wa+(B.hp-B.wa)*(y-150)/10;else x=B.hp+fl*Math.pow(Math.min(1,(y-160)/Math.max(1,hem-160)),1.3);return x+.6}
/* 衣身輪廓（領口另外切） */
function bodyPath(R,top,hem,fl,neck,wideTop){const p=P(),pts=[];for(let y=top;y<=hem;y+=2)pts.push([CX+sideX(R,y,hem,fl)+(wideTop&&y<130?1:0),y]);
  p.moveTo(CX+5.8,119.5);if(top<126)p.lineTo(CX+R.sw-2.5,121);pts.forEach(q=>p.lineTo(q[0],q[1]));
  p.quadraticCurveTo(CX,hem+(fl>4?2.4:1.4),CX-pts[pts.length-1][0]+CX,hem);for(let i=pts.length-1;i>=0;i--)p.lineTo(2*CX-pts[i][0],pts[i][1]);if(top<126)p.lineTo(CX-R.sw+2.5,121);p.lineTo(CX-5.8,119.5);neck(p);p.closePath();return p}
const NECK={crew:p=>p.quadraticCurveTo(CX,124.5,CX+5.8,119.5),v:p=>{p.lineTo(CX,131);p.lineTo(CX+5.8,119.5)},collar:p=>p.quadraticCurveTo(CX,123.5,CX+5.8,119.5),high:p=>{p.lineTo(CX-5.4,113.5);p.quadraticCurveTo(CX,115.5,CX+5.4,113.5);p.lineTo(CX+5.8,119.5)},
  lapel:p=>{p.lineTo(CX,141);p.lineTo(CX+5.8,119.5)},square:p=>{p.lineTo(CX-7,121);p.lineTo(CX-7,128);p.lineTo(CX+7,128);p.lineTo(CX+7,121);p.lineTo(CX+5.8,119.5)},kimono:p=>{p.lineTo(CX+6,141);p.lineTo(CX+5.8,119.5)},
  mandarin:p=>{p.lineTo(CX-5.2,114);p.quadraticCurveTo(CX,115.6,CX+5.2,114);p.lineTo(CX+5.8,119.5)},none:p=>p.quadraticCurveTo(CX,123,CX+5.8,119.5),back:p=>p.quadraticCurveTo(CX,121,CX+5.8,119.5)};
NECK.hood=NECK.crew;NECK.sailor=NECK.v;NECK.fur=NECK.crew;NECK.tank=NECK.crew;NECK.off=NECK.crew;
/* ---------- 軀幹圖層：脖子＋身體皮膚＋下身臀部＋上衣 ---------- */
function torso(R,a,T,V){X=A.getX();const sk=T.sk,skd=sd(sk,-.14),c1=T.CLO[a.tc1],c2=T.CLO[a.tc2],b1=T.CLO[a.bc1],b2=T.CLO[a.bc2];const sp=TPS[a.tp]||TPS[0],[sl,nk,len,ex]=sp,has=k=>ex.indexOf(k)>=0;
  const hem=HEM[len],fl=FLARE[len];
  /* 脖子 */
  const nkp=P();nkp.moveTo(CX-4.4,108);nkp.lineTo(CX-4.6,121);nkp.quadraticCurveTo(CX,124,CX+4.6,121);nkp.lineTo(CX+4.4,108);nkp.closePath();fill(nkp,sk,.9);
  if(!V){X.fillStyle=skd;X.beginPath();X.moveTo(CX-4.5,110);X.quadraticCurveTo(CX,116.5,CX+4.5,110);X.lineTo(CX+4.5,108);X.lineTo(CX-4.5,108);X.fill()}
  /* 身體皮膚 */
  fill(bodyPath(R,121,163,0,NECK.crew),sk,.9);
  /* 下身：臀部或裙子 */
  bottomTorso(R,a,T,V);
  /* 上衣 */
  if(has('armor')){armor(R,c1,c2,V);return}
  const neck=V?(nk==='hood'||nk==='sailor'||nk==='lapel'||nk==='high'||nk==='mandarin'||nk==='fur'?NECK[nk==='lapel'||nk==='hood'||nk==='sailor'||nk==='fur'?'back':nk]:NECK.back):NECK[nk]||NECK.crew;
  let top=121;if(sl==='N'&&(nk==='tank'||nk==='v'||nk==='crew'))top=128;if(nk==='off')top=129;
  const inner=(nk==='lapel'||nk==='kimono')&&!V;
  if(inner){const ip=bodyPath(R,121,Math.min(hem,159),0,NECK.collar);fill(ip,nk==='kimono'?sd(c1,.5):(has('jacket')&&a.tc2===a.tc1?'#f4f4f4':c2),.8);
    if(has('tie')){const t=P();t.moveTo(CX-1.3,122.5);t.lineTo(CX+1.3,122.5);t.lineTo(CX+2,137);t.lineTo(CX,140);t.lineTo(CX-2,137);t.closePath();fill(t,has('emblem')?'#c1121f':sd(c1,-.35),.6)}}
  let p;
  if(top>121){p=bodyPath(R,top,hem,fl,q=>{});if(nk==='tank'&&!V){/* 肩帶 */for(const s of[-1,1]){const q=P();q.moveTo(CX+s*(R.sw-6),120.5);q.lineTo(CX+s*(R.sw-3.4),120.5);q.lineTo(CX+s*(R.sw-1.6),129);q.lineTo(CX+s*(R.sw-4.2),129);q.closePath();fill(q,c1,.7)}}
    if(nk==='tank'&&V)for(const s of[-1,1]){const q=P();q.moveTo(CX+s*(R.sw-6),120.5);q.lineTo(CX+s*(R.sw-3.4),120.5);q.lineTo(CX+s*(R.sw-1.6),129);q.lineTo(CX+s*(R.sw-4.2),129);q.closePath();fill(q,c1,.7)}}
  else p=bodyPath(R,top,hem,fl,neck,sl==='P');
  /* 仿真：上衣花紋與主色 */
  const pt=a.tp===23&&!a.pt?10:a.pt;
  if(nk==='tank'&&top>121&&!V){/* 前面也開深一點 */}
  pattern(p,c1,c2,pt,115,hem);X.lineWidth=1.1;X.strokeStyle=A.olOf(c1);X.stroke(p);
  /* 布料皺褶與下擺陰影 */
  X.save();X.clip(p);X.globalAlpha=.18;X.fillStyle='#2a1050';X.fillRect(CX-60,Math.min(hem,159)-2.2,120,3);
  if(fl>5){X.globalAlpha=.22;for(let i=-3;i<=3;i++){if(!i)continue;X.strokeStyle=sd(c1,-.4);X.lineWidth=.6;X.beginPath();X.moveTo(CX+i*3.4,168);X.quadraticCurveTo(CX+i*4.4,(168+hem)/2,CX+i*(5+fl*.35),hem)}X.stroke()}X.restore();
  if(len!=='c'&&len!=='n'&&len!=='f'&&!has('belt')&&len!=='r'){/* 腰線 */line([CX-R.B.wa-.4,150,CX+R.B.wa+.4,150],sd(c1,-.25),.7)}
  /* 各款細節 */
  const OLc=A.olOf(c1);
  if(!V){
    if(nk==='collar'){for(const s of[-1,1]){const q=P();q.moveTo(CX+s*.3,123.8);q.lineTo(CX+s*6.2,119);q.lineTo(CX+s*7,124.6);q.lineTo(CX+s*2.6,127.4);q.closePath();fill(q,has('jacket')?sd(c1,.06):(a.tp===23?c1:'#f6f6f6'),.7)}}
    if(nk==='lapel'){for(const s of[-1,1]){const q=P();q.moveTo(CX+s*5.8,119.5);q.lineTo(CX+s*.6,140.5);q.lineTo(CX+s*4.6,133);q.lineTo(CX+s*8.4,127.6);q.lineTo(CX+s*7.2,121);q.closePath();fill(q,sd(c1,-.12),.7)}}
    if(nk==='hood'){for(const s of[-1,1]){const q=P();q.moveTo(CX+s*5.4,119.6);q.quadraticCurveTo(CX+s*9,116,CX+s*11,121.4);q.quadraticCurveTo(CX+s*8,124,CX+s*5.4,119.6);fill(q,sd(c1,-.12),.7)}
      if(has('strings')){line([CX-2.4,124,CX-2.8,134],'#f4f4f4',.7);line([CX+2.4,124,CX+2.8,134],'#f4f4f4',.7);el(CX-2.8,134.4,.6,.6,'#f4f4f4',0);el(CX+2.8,134.4,.6,.6,'#f4f4f4',0)}}
    if(nk==='high'||nk==='mandarin'){const q=P();q.moveTo(CX-5.6,113.4);q.quadraticCurveTo(CX,115.8,CX+5.6,113.4);q.lineTo(CX+6,120);q.quadraticCurveTo(CX,122.8,CX-6,120);q.closePath();fill(q,nk==='mandarin'?sd(c1,-.12):c1,.7)}
    if(nk==='sailor'){for(const s of[-1,1]){const q=P();q.moveTo(CX+s*5.8,119.5);q.lineTo(CX+s*.4,131.5);q.lineTo(CX+s*3.6,132.6);q.lineTo(CX+s*(R.sw-2),125);q.lineTo(CX+s*(R.sw-4),120.6);q.closePath();fill(q,c2===c1?'#1d3a8a':c2,.7);line([CX+s*1.8,130.6,CX+s*(R.sw-3.4),124],'#ffffff',.5)}
      if(has('scarf')||has('bow')){const bc=has('bow')?'#ff4d6d':'#c1121f';heartP(CX-2.1,132,2.1,bc,.5);heartP(CX+2.1,132,2.1,bc,.5);el(CX,132.2,1.3,1.3,sd(bc,-.15),.5);line([CX-1,133.4,CX-3,139],bc,1.2);line([CX+1,133.4,CX+3,139],bc,1.2)}}
    if(nk==='kimono'){line([CX-5.8,119.5,CX+6,141],sd(c1,-.4),.9)}
    if(nk==='fur'){for(let i=0;i<9;i++){const t=i/8,x=CX-9+t*18,y=119.5+Math.sin(t*Math.PI)*3.6;el(x,y,2.4,2,'#f4ede0',.5)}}
    if(has('pocket')){const q=P();q.moveTo(CX-8,146);q.lineTo(CX+8,146);q.lineTo(CX+9.4,155);q.lineTo(CX-9.4,155);q.closePath();fill(q,sd(c1,-.08),.7)}
    if(has('pocket2'))for(const s of[-1,1]){const q=P();q.rect(CX+s*7-3,137,6,5);fill(q,sd(c1,-.08),.6)}
    if(has('buttons'))for(let y=126;y<hem-2;y+=6)el(CX,y,.8,.8,sd(c1,-.35),0);
    if(has('dbuttons'))for(let y=127;y<157;y+=6){el(CX-3.2,y,.9,.9,'#d0d2dc',.4);el(CX+3.2,y,.9,.9,'#d0d2dc',.4)}
    if(has('zip')){line([CX,nk==='high'?114:125,CX,hem-1],sd(c1,-.4),.7);if(!has('jacket'))el(CX,nk==='high'?117:126,.8,1.2,'#d0d2dc',.4)}
    if(has('jacket')&&nk!=='collar'){line([CX,141,CX,hem-.5],A.olOf(c1),.7);el(CX+1.6,146,.7,.7,sd(c1,-.4),0);el(CX+1.6,152,.7,.7,sd(c1,-.4),0)}
    if(has('jacket')&&nk==='collar'){line([CX,126,CX,hem-.5],A.olOf(c1),.7)}
    if(has('shine'))curve(CX-12,130,CX-13,141,CX-11,152,'rgba(255,255,255,.35)',1.2);
    if(has('number')){X.fillStyle=c2===c1?'#ffffff':c2;X.font='bold 13px sans-serif';X.textAlign='center';X.fillText('7',CX,147)}
    if(has('belt')){X.fillStyle=sd(c1,-.35);X.fillRect(CX-R.B.wa-1,148.6,R.B.wa*2+2,2.6);el(CX,149.9,1.6,1.3,'#ffd166',.5)}
    if(has('bow'))heartP(CX,124.6,2.2,c2===c1?'#ff4d6d':c2,.5);
    if(has('overalls')){const oc=c2===c1?'#3a86ff':c2,q=P();q.moveTo(CX-8,133);q.lineTo(CX+8,133);q.lineTo(CX+R.B.wa+.6,150);q.lineTo(CX+R.B.hp+.8,160);q.lineTo(CX-R.B.hp-.8,160);q.lineTo(CX-R.B.wa-.6,150);q.closePath();fill(q,oc,.8);
      for(const s of[-1,1]){line([CX+s*7,133,CX+s*(R.sw-5),121.5],oc,2.2);el(CX+s*7,134,.9,.9,'#ffd166',.4)}const pk=P();pk.rect(CX-4,137,8,6);fill(pk,sd(oc,-.08),.6)}
    if(has('dbuttons')){}
    if(has('space')){const q=P();q.roundRect(CX-6,132,12,9,2);fill(q,'#d0d2dc',.7);el(CX-2.5,136.5,1.2,1.2,'#ff4d6d',0);el(CX+.5,136.5,1.2,1.2,'#4cc9f0',0);el(CX+3.3,136.5,1.2,1.2,'#ffe066',0);X.fillStyle=sd(c1,-.2);X.fillRect(CX-R.B.wa-1,149,R.B.wa*2+2,2.2)}
    if(has('obi')){const oc=c2===c1?'#c1121f':c2,q=P();q.rect(CX-R.B.wa-1,141,R.B.wa*2+2,8);fill(q,oc,.8);line([CX-R.B.wa,145,CX+R.B.wa,145],sd(oc,.35),.6)}
    if(has('trim')){line([CX-5.8,119.5,CX,131,CX,hem],c2===c1?'#ffd166':c2,1.2);line([CX-R.B.hp-fl,hem-1,CX+R.B.hp+fl,hem-1],c2===c1?'#ffd166':c2,1.3)}
    if(has('vest')){const vc=c2===c1?sd(c1,-.3):c2;for(const s of[-1,1]){const q=P();q.moveTo(CX+s*5.8,119.5);q.lineTo(CX+s*(R.sw-3.2),121.5);q.lineTo(CX+s*(R.sw-1.2),134);q.lineTo(CX+s*(R.B.hp+.8),160);q.lineTo(CX+s*2,160);q.lineTo(CX+s*1.5,131);q.closePath();fill(q,vc,.7)}}
    if(has('sweatervest')){const vc=c2===c1?sd(c1,-.3):c2,q=P();q.moveTo(CX-6,121.5);q.lineTo(CX,133);q.lineTo(CX+6,121.5);q.lineTo(CX+R.sw-5,124);q.lineTo(CX+R.sw-2.4,134);q.lineTo(CX+R.B.hp+.8,160);q.lineTo(CX-R.B.hp-.8,160);q.lineTo(CX-R.sw+2.4,134);q.lineTo(CX-R.sw+5,124);q.closePath();fill(q,vc,.7);
      clip(q,()=>{X.strokeStyle=sd(vc,.3);X.lineWidth=.5;for(let k=-40;k<40;k+=4){X.beginPath();X.moveTo(CX+k,125);X.lineTo(CX+k+30,160);X.moveTo(CX+k,125);X.lineTo(CX+k-30,160);X.stroke()}})}
    if(has('knots'))for(let y=124;y<150;y+=6){line([CX+1,y,CX+5,y],sd(c1,-.45),.9);el(CX+1,y,.8,.8,sd(c1,-.45),0)}
    if(has('stripe')){X.fillStyle=c2===c1?'#ffffff':c2;X.fillRect(CX-R.B.wa-2,141,R.B.wa*2+4,2.2)}
    if(has('sparkle'))[[-6,132],[5,140],[-3,150],[8,128],[2,123]].forEach(([x,y])=>star5(CX+x,y,1.2,'#fffbe0',0));
    if(has('apron')){const ac=c2===c1?'#f4f4f4':c2,q=P();q.moveTo(CX-6,127);q.lineTo(CX+6,127);q.lineTo(CX+7,140);q.lineTo(CX+R.B.hp+1,165);q.quadraticCurveTo(CX,168,CX-R.B.hp-1,165);q.lineTo(CX-7,140);q.closePath();fill(q,ac,.8);line([CX-6,127,CX-4.6,121],ac,.9);line([CX+6,127,CX+4.6,121],ac,.9);const pk=P();pk.rect(CX-4,148,8,5);fill(pk,sd(ac,-.08),.5)}
    if(has('letter')){X.fillStyle=c2===c1?'#ffffff':c2;X.font='bold 8px sans-serif';X.textAlign='center';X.fillText('A',CX-7.5,138);X.fillStyle=sd(c1,-.3);X.fillRect(CX-R.B.wa-1,156,R.B.wa*2+2,2.6)}
    if(has('emblem')){const q=P();q.moveTo(CX-10,133);q.lineTo(CX-6,133);q.lineTo(CX-6,137);q.lineTo(CX-8,138.6);q.lineTo(CX-10,137);q.closePath();fill(q,'#ffd166',.5)}
    if(has('puffy'))for(let y=130;y<158;y+=7)line([CX-R.sw,y,CX+R.sw,y],sd(c1,-.2),.6);
    if(has('belly')){el(CX,146,8,11,c2===c1?sd(c1,.45):c2,.7)}
    if(has('tabard')){const tc=c2===c1?'#f4f4f4':c2,q=P();q.moveTo(CX-9,121);q.lineTo(CX+9,121);q.lineTo(CX+10,229);q.lineTo(CX-10,229);q.closePath();fill(q,tc,.8);if(has('cross')){X.fillStyle='#c1121f';X.fillRect(CX-1.6,128,3.2,18);X.fillRect(CX-6,133,12,3.2)}}
    if(has('cloak'))cloakFront(R,c1,c2);
    if(has('knit')||has('cuffs')){X.fillStyle=sd(c1,-.12);X.fillRect(CX-R.B.hp-.6,156,R.B.hp*2+1.2,3)}
  }else{
    /* 背面細節 */
    if(nk==='hood'){const q=P();q.moveTo(CX-9,117);q.quadraticCurveTo(CX-10,132,CX,136);q.quadraticCurveTo(CX+10,132,CX+9,117);q.quadraticCurveTo(CX,121,CX-9,117);fill(q,sd(c1,-.12),.8);
      if(has('ears')){el(CX-7,124,2.4,2.4,sd(c1,-.2),.5);el(CX+7,124,2.4,2.4,sd(c1,-.2),.5)}if(has('spikes'))for(let i=0;i<5;i++){const y=123+i*7,q2=P();q2.moveTo(CX-2.4,y);q2.lineTo(CX,y-3.5);q2.lineTo(CX+2.4,y);q2.closePath();fill(q2,c2===c1?'#ffd166':c2,.6)}}
    if(nk==='sailor'){const q=P();q.moveTo(CX-R.sw+3,121);q.lineTo(CX+R.sw-3,121);q.lineTo(CX+R.sw-3.4,135);q.lineTo(CX-R.sw+3.4,135);q.closePath();fill(q,c2===c1?'#1d3a8a':c2,.7);line([CX-R.sw+5,133,CX+R.sw-5,133],'#ffffff',.5)}
    if(nk==='lapel'||nk==='collar'||nk==='fur'){const q=P();q.moveTo(CX-7,118.4);q.quadraticCurveTo(CX,117,CX+7,118.4);q.lineTo(CX+7.4,122);q.quadraticCurveTo(CX,121,CX-7.4,122);q.closePath();fill(q,nk==='fur'?'#f4ede0':sd(c1,-.12),.6)}
    if(nk==='high'||nk==='mandarin'){const q=P();q.moveTo(CX-5.6,113.4);q.quadraticCurveTo(CX,112.6,CX+5.6,113.4);q.lineTo(CX+6,120);q.quadraticCurveTo(CX,119,CX-6,120);q.closePath();fill(q,c1,.7)}
    if(has('obi')){const oc=c2===c1?'#c1121f':c2,q=P();q.rect(CX-R.B.wa-1,141,R.B.wa*2+2,8);fill(q,oc,.8);heartP(CX-3.4,142.4,3.4,oc,.6);heartP(CX+3.4,142.4,3.4,oc,.6)}
    if(has('overalls')||has('apron')){const oc=has('apron')?(c2===c1?'#f4f4f4':c2):(c2===c1?'#3a86ff':c2);line([CX-6,122,CX+5,150],oc,has('apron')?.9:2.2);line([CX+6,122,CX-5,150],oc,has('apron')?.9:2.2)}
    if(has('number')){X.fillStyle=c2===c1?'#ffffff':c2;X.font='bold 15px sans-serif';X.textAlign='center';X.fillText('7',CX,150)}
    if(has('letter')){X.fillStyle=c2===c1?'#ffffff':c2;X.font='bold 7px sans-serif';X.textAlign='center';X.fillText('STAR',CX,137)}
    if(has('belt')||has('space')){X.fillStyle=sd(c1,-.35);X.fillRect(CX-R.B.wa-1,148.6,R.B.wa*2+2,2.6)}
    if(has('trim'))line([CX-R.B.hp-fl,hem-1,CX+R.B.hp+fl,hem-1],c2===c1?'#ffd166':c2,1.3);
    if(has('tabard')){const tc=c2===c1?'#f4f4f4':c2,q=P();q.moveTo(CX-9,121);q.lineTo(CX+9,121);q.lineTo(CX+10,229);q.lineTo(CX-10,229);q.closePath();fill(q,tc,.8)}
    if(has('vest')||has('sweatervest')){const vc=c2===c1?sd(c1,-.3):c2,q=P();q.moveTo(CX-R.sw+3,121);q.lineTo(CX+R.sw-3,121);q.lineTo(CX+R.sw-1.2,134);q.lineTo(CX+R.B.hp+.8,160);q.lineTo(CX-R.B.hp-.8,160);q.lineTo(CX-R.sw+1.2,134);q.closePath();fill(q,vc,.7)}
    if(has('cloak'))cloakBack(R,c1,c2);
    if(has('knit')||has('cuffs')||has('letter')){X.fillStyle=sd(c1,-.12);X.fillRect(CX-R.B.hp-.6,156,R.B.hp*2+1.2,3)}
    if(has('puffy'))for(let y=130;y<158;y+=7)line([CX-R.sw,y,CX+R.sw,y],sd(c1,-.2),.6);
  }
  if(a.bt===11){const sc=b2===b1?'#c1121f':b2;if(!V)for(const s of[-1,1])line([CX+s*6,150,CX+s*(R.sw-5),121],sc,1.6);else{line([CX-6,122,CX+5,150],sc,1.6);line([CX+6,122,CX-5,150],sc,1.6)}}}
function cloakFront(R,c1,c2){for(const s of[-1,1]){const q=P();q.moveTo(CX+s*5.5,119);q.quadraticCurveTo(CX+s*(R.sw+3),120,CX+s*(R.sw+4),132);q.lineTo(CX+s*(R.sw+6),205);q.lineTo(CX+s*(R.sw-1),205);q.quadraticCurveTo(CX+s*(R.sw-3),150,CX+s*6,124);q.closePath();fill(q,c1,.9)}el(CX,121,2,2,'#ffd166',.6)}
function cloakBack(R,c1,c2){const q=P();q.moveTo(CX-6,118);q.quadraticCurveTo(CX-R.sw-3,120,CX-R.sw-4,132);q.lineTo(CX-R.sw-7,206);q.quadraticCurveTo(CX,209,CX+R.sw+7,206);q.lineTo(CX+R.sw+4,132);q.quadraticCurveTo(CX+R.sw+3,120,CX+6,118);q.closePath();fill(q,c1,.9);X.save();X.clip(q);X.globalAlpha=.25;for(let i=-2;i<=2;i++)line([CX+i*6,130,CX+i*8,206],sd(c1,-.4),.8);X.restore()}
function armor(R,c1,c2,V){const mc=c1,lc=sd(mc,.35),p=bodyPath(R,121,161,0,V?NECK.back:NECK.none);const g=X.createLinearGradient(CX-20,0,CX+20,0);g.addColorStop(0,lc);g.addColorStop(.45,mc);g.addColorStop(1,sd(mc,-.3));X.fillStyle=g;X.fill(p);X.lineWidth=1.1;X.strokeStyle=A.olOf(mc);X.stroke(p);
  line([CX-R.B.wa,147,CX+R.B.wa,147],sd(mc,-.35),.8);line([CX-R.B.wa-.6,153,CX+R.B.wa+.6,153],sd(mc,-.35),.8);if(!V){line([CX,124,CX,146],sd(mc,-.3),.6);el(CX,135,3,3.4,c2===c1?'#ffd166':c2,.6)}
  for(const s of[-1,1]){const q=P();q.ellipse(CX+s*(R.sw-2),125,7,5,s*.3,0,7);fill(q,lc,.8)}}
/* ---------- 下身（軀幹圖層的部分：臀部／裙子） ---------- */
const SKIRT={6:[176,5],7:[178,6,'pleat'],8:[222,9],15:[178,11,'tutu'],19:[177,6,'plaid'],20:[230,10,'mermaid'],23:[172,9,'tutu']};
function bottomTorso(R,a,T,V){const b1=T.CLO[a.bc1],b2=T.CLO[a.bc2],bt=a.bt,B=R.B;const sk=SKIRT[bt];
  if(sk){const[hem,fl,kind]=sk,p=P();const pts=[];for(let y=149;y<=hem;y+=2){let w=y<=160?B.wa+(B.hp-B.wa)*(y-149)/11:B.hp+fl*Math.pow((y-160)/(hem-160),kind==='mermaid'?3:1);if(kind==='mermaid'&&y<205)w=Math.min(w,B.hp+.5);pts.push([CX+w+.8,y])}
    p.moveTo(CX-B.wa-.8,149);p.lineTo(CX+B.wa+.8,149);pts.forEach(q=>p.lineTo(q[0],q[1]));if(kind==='tutu'){for(let i=0;i<=10;i++){const x=pts[pts.length-1][0]-(pts[pts.length-1][0]-CX)*2*i/10;p.quadraticCurveTo(x+1.5,hem+2.5,x,hem)}}else p.quadraticCurveTo(CX,hem+2.4,2*CX-pts[pts.length-1][0],hem);
    for(let i=pts.length-1;i>=0;i--)p.lineTo(2*CX-pts[i][0],pts[i][1]);p.closePath();
    if(kind==='tutu'){const q=P();q.moveTo(CX-B.hp-fl-1,hem-4);q.quadraticCurveTo(CX,hem+5,CX+B.hp+fl+1,hem-4);q.lineTo(CX+B.hp,160);q.lineTo(CX-B.hp,160);q.closePath();fill(q,b2===b1?sd(b1,.5):b2,.6)}
    pattern(p,b1,b2,kind==='plaid'&&!a.bp?4:a.bp,149,hem);X.lineWidth=1.1;X.strokeStyle=A.olOf(b1);X.stroke(p);
    if(kind==='pleat'||kind==='plaid'){X.save();X.clip(p);X.strokeStyle=sd(b1,-.3);X.lineWidth=.55;for(let i=-4;i<=4;i++){X.beginPath();X.moveTo(CX+i*2.6,152);X.lineTo(CX+i*(2.6+fl*.18),hem+2);X.stroke()}X.restore()}
    line([CX-B.wa-.6,150.4,CX+B.wa+.6,150.4],sd(b1,-.3),1.2);return}
  /* 褲子／短褲的臀部 */
  const p=P();p.moveTo(CX-B.wa-.8,149);p.lineTo(CX+B.wa+.8,149);p.lineTo(CX+B.hp+.9,160);p.lineTo(CX+B.hp+.7,168);p.lineTo(CX+1,168);p.lineTo(CX,165.5);p.lineTo(CX-1,168);p.lineTo(CX-B.hp-.7,168);p.lineTo(CX-B.hp-.9,160);p.closePath();
  const bc=bt===10||bt===13?b1:b1;pattern(p,bc,b2,a.bp,149,168);X.lineWidth=1.1;X.strokeStyle=A.olOf(b1);X.stroke(p);
  X.fillStyle=sd(b1,-.2);X.fillRect(CX-B.wa-.6,149,B.wa*2+1.2,2.2);
  if(bt===1||bt===2||bt===18){if(!V){X.strokeStyle='#ffd166';X.lineWidth=.4;X.setLineDash([.8,.8]);curve(CX-B.wa+1,152,CX-B.wa+2.6,157,CX-3,156,'#ffd166',.4);curve(CX+B.wa-1,152,CX+B.wa-2.6,157,CX+3,156,'#ffd166',.4);X.setLineDash([])}else for(const s of[-1,1]){const q=P();q.rect(CX+s*5.5-3,153,6,6.5);fill(q,sd(b1,-.06),.5)}el(CX,150.3,.7,.7,'#d0d2dc',0)}
  if(bt===10||bt===13){/* 燈籠／南瓜：臀部鼓一點 */}
  if(!V&&(bt===0||bt===17))line([CX,151,CX,165],sd(b1,-.3),.5)}
/* ---------- 褲管（腿圖層） ---------- */
const PANT={0:[1,.8],1:[1,.9],2:[1,.9],3:[.33,2],4:[1,.7,'cuff'],5:[1,1.1],9:[1,.25],10:[.36,4,'puff'],11:[1,.9],12:[.72,.9],13:[.28,5,'puff'],14:[1,1.4,'wide'],16:[1,.5],17:[1,.9],18:[.3,1.8,'fray'],21:[.3,1.8,'trim'],22:[1,1,'flare'],24:[.4,2]};
function leg(R,s,a,T,V){X=A.getX();const L=R.L[s],sk=T.sk,lg=R.B.lg;
  const J=[L.H,L.Kn,L.A],rs=[7*lg,5.2*lg,3.4*lg];const lp=tube(limb(J,rs));fill(lp,sk,.9);
  if(!V&&a.bt!==9&&a.sh===10){}
  const pk=PANT[a.bt];if(!pk)return;const b1=T.CLO[a.bc1],b2=T.CLO[a.bc2];const[len,ex,kind]=pk;
  /* 沿著腿取到 len 為止 */
  const all=limb(J,rs),n=all.length,m=Math.max(2,Math.round((n-1)*len)),pts=all.slice(0,m+1).map((q,i)=>{let r=q[2]+ex;const t=i/(n-1);if(kind==='wide')r=q[2]+ex+t*4.5;if(kind==='flare'&&t>.5)r=q[2]+ex+(t-.5)*10;if(kind==='puff')r=q[2]+ex*Math.sin(Math.min(1,t/len)*Math.PI)+1;if(kind==='cuff'&&t>.92)r=q[2]+.2;return[q[0],q[1],r]});
  pts[0]=[pts[0][0],pts[0][1]-1.5,pts[0][2]+.8];const pp=tube(pts);pattern(pp,b1,b2,a.bp,150,240);X.lineWidth=1.1;X.strokeStyle=A.olOf(b1);X.stroke(pp);
  const end=pts[pts.length-1];
  if(kind==='cuff'||kind==='puff'||kind==='trim'){const c=b2===b1?sd(b1,-.25):b2;X.save();X.clip(pp);X.fillStyle=c;X.fillRect(end[0]-12,end[1]-2.2,24,6);X.restore()}
  if(kind==='fray')for(let i=-3;i<=3;i++)line([end[0]+i*1.3,end[1]+end[2]*.6,end[0]+i*1.4,end[1]+end[2]*.6+1.6],'#eef2fa',.5);
  if(a.bt===4){const c=b2===b1?'#ffffff':b2;X.save();X.clip(pp);X.fillStyle=c;X.fillRect(L.H[0]+s*5.4,150,1.6,90);X.restore()}
  if(a.bt===1||a.bt===2||a.bt===18){X.save();X.clip(pp);X.strokeStyle='#ffd166';X.lineWidth=.35;X.setLineDash([.8,.8]);X.beginPath();X.moveTo(L.H[0]+s*5.5,152);X.lineTo(L.A[0]+s*3.6,end[1]);X.stroke();X.setLineDash([]);X.restore()}
  if(a.bt===2&&!V){X.save();X.clip(pp);el(L.Kn[0],L.Kn[1]-1,2.6,1.4,sk,0);for(let i=-2;i<=2;i++)line([L.Kn[0]-2.6,L.Kn[1]-1+i*.6,L.Kn[0]+2.6,L.Kn[1]-1+i*.6],'#eef2fa',.25);el(L.H[0]+s*1.4,178,1.6,.9,sk,0);X.restore()}
  if(a.bt===5||a.bt===24){const q=P();q.rect(L.H[0]+s*3.5-2.8,174,5.6,7);fill(q,sd(b1,-.08),.5)}
  if(a.bt===16){X.save();X.clip(pp);X.globalAlpha=.35;line([L.H[0]-s*3.2,166,L.Kn[0]-s*2.4,200],'#ffffff',1);X.restore()}
  if(a.bt===17&&!V){X.save();X.clip(pp);line([L.H[0],166,L.A[0],end[1]],sd(b1,-.3),.45);X.restore()}}
/* ---------- 手臂＋袖子（手臂圖層） ---------- */
function arm(R,s,a,T,V){X=A.getX();const j=R.J[s],sk=T.sk,ar=R.B.ar,c1=T.CLO[a.tc1],c2=T.CLO[a.tc2];const sp=TPS[a.tp]||TPS[0],sl=sp[0],ex=sp[3];
  const J=[j.S,j.E,j.W],rs=[4.6*ar,3.8*ar,3.1*ar];fill(tube(limb(J,rs)),sk,.9);
  /* 手 */
  const dx=j.W[0]-j.E[0],dy=j.W[1]-j.E[1],d=Math.hypot(dx,dy)||1,hx=j.W[0]+dx/d*2.8,hy=j.W[1]+dy/d*2.8,ang=Math.atan2(dy,dx)-Math.PI/2;
  el(hx,hy,3*ar,3.6*ar,sk,.9,ang);el(hx-s*2.2*Math.cos(ang)*-1,hy-1,1.1*ar,1.8*ar,sk,.7,ang+s*.5);
  if(ex.indexOf('armor')>=0){const g=fill(tube(limb(J,rs.map(r=>r+.8))),c1,1);el(j.S[0],j.S[1]+1,6.5,5,sd(c1,.35),.8);return}
  if(sl==='N')return;
  const sc=ex.indexOf('raglan')>=0?(c2===c1?'#f4f4f4':c2):c1,pt=a.tp===23&&!a.pt?10:a.pt;
  if(sl==='P'){const q=P();q.ellipse(j.S[0]+s*.6,j.S[1]+2,6.2*ar,5.4*ar,0,0,7);pattern(q,c1,c2,pt,110,140);X.lineWidth=1.1;X.strokeStyle=A.olOf(c1);X.stroke(q);line([j.S[0]-4,j.S[1]+6.4,j.S[0]+4,j.S[1]+6.4],sd(c1,-.25),.6);return}
  let pts=limb(J,rs).map((q,i,arr)=>{const t=i/(arr.length-1);return[q[0],q[1],q[2]+(sl==='W'?.8+t*4:.75)]});
  if(sl==='S')pts=pts.slice(0,Math.round(pts.length*.32)+1);
  const sp2=tube(pts);pattern(sp2,sc,c2,pt,110,180);X.lineWidth=1.1;X.strokeStyle=A.olOf(sc);X.stroke(sp2);
  const e=pts[pts.length-1];
  if(sl==='L'&&(ex.indexOf('knit')>=0||ex.indexOf('cuffs')>=0||ex.indexOf('raglan')>=0||ex.indexOf('jacket')>=0||ex.indexOf('puffy')>=0)){X.save();X.clip(sp2);X.fillStyle=sd(sc,-.15);X.beginPath();X.arc(e[0],e[1],e[2]+1,0,7);X.fill();X.restore()}
  if(ex.indexOf('sstripe')>=0){X.save();X.clip(sp2);X.strokeStyle=c2===c1?'#ffffff':c2;X.lineWidth=1.2;X.beginPath();X.moveTo(j.S[0]+s*3.2,j.S[1]);X.lineTo(j.E[0]+s*3,j.E[1]);X.lineTo(j.W[0]+s*2.6,j.W[1]);X.stroke();X.restore()}
  if(ex.indexOf('puffy')>=0){X.save();X.clip(sp2);X.strokeStyle=sd(sc,-.2);X.lineWidth=.5;for(let k=1;k<5;k++){const q=pts[Math.round((pts.length-1)*k/5)];X.beginPath();X.moveTo(q[0]-6,q[1]);X.lineTo(q[0]+6,q[1]);X.stroke()}X.restore()}}
/* ---------- 鞋（鞋子圖層） ---------- */
function shoe(R,s,a,T,V){X=A.getX();const L=R.L[s],x=L.A[0],y=L.A[1],sk=T.sk,s1=T.CLO[a.sc1],s2=T.CLO[a.sc2],sh=a.sh,lift=231-y;const by=240-lift;
  const alt=s2===s1?sd(s1,A.lum(s1)>.6?-.3:.45):s2;
  const shaft=(top,c,w)=>{const q=P();q.moveTo(x-(w||4.6),top);q.lineTo(x+(w||4.6),top);q.lineTo(x+5.4,by-5);q.lineTo(x-5.4,by-5);q.closePath();fill(q,c,1)};
  const foot=(c,sole,lo,toe)=>{const q=P();q.moveTo(x-4.4,y-(lo||0));q.lineTo(x+4.4,y-(lo||0));q.bezierCurveTo(x+6.4,by-5,x+6.8,by-2,x+6.2,by-1.2);q.lineTo(x-6.2,by-1.2);q.bezierCurveTo(x-6.8,by-2,x-6.4,by-5,x-4.4,y-(lo||0));q.closePath();fill(q,c,1);
    if(sole){const r=P();r.roundRect(x-6.6,by-2.4,13.2,2.6,1.2);fill(r,sole,.8)}return q};
  const bare=()=>{const q=P();q.moveTo(x-3.4,y-1);q.lineTo(x+3.4,y-1);q.bezierCurveTo(x+5.6,by-4,x+5.8,by-1,x+4.6,by);q.lineTo(x-4.6,by);q.bezierCurveTo(x-5.8,by-1,x-5.6,by-4,x-3.4,y-1);q.closePath();fill(q,sk,.9);if(!V)for(let i=-2;i<=2;i++)el(x+i*1.8,by-.8,.7,.6,sd(sk,-.05),.4)};
  switch(sh){
    case 0:foot(s1,'#f4f4f4');if(!V){line([x-2.4,y+2.4,x+2.4,y+2.4],alt,.6);line([x-2.6,y+4,x+2.6,y+4],alt,.6)}else line([x-1,y,x-1,by-3],alt,1.2);break;
    case 1:{foot(s1,'#f4f4f4');if(!V){const q=P();q.ellipse(x,by-3.2,4.6,2.4,0,Math.PI,0);fill(q,'#f4f4f4',.6)}}break;
    case 2:shaft(220,s1);foot(s1,sd(s1,-.45));line([x-4.8,222,x+4.8,222],sd(s1,-.2),.5);break;
    case 3:shaft(201,s1,5.2);foot(s1,sd(s1,-.45));line([x-5.2,203,x+5.2,203],sd(s1,.25),1.2);break;
    case 4:bare();{const r=P();r.roundRect(x-5.4,by-1.4,10.8,2,1);fill(r,'#8a5a2e',.6)}line([x-4.2,y+4,x+4.2,y+4],s1,1.4);line([x-3.6,y+.6,x+3.6,y+.6],s1,1);break;
    case 5:bare();{const r=P();r.roundRect(x-5.4,by-1.4,10.8,2,1);fill(r,alt,.6);if(!V){const q=P();q.ellipse(x,y+5.2,5,2.6,0,Math.PI,0);q.closePath();fill(q,s1,.7)}}break;
    case 6:foot(sd(s1,-.15),sd(s1,-.55),-.5);if(!V)el(x-1.6,y+4,1.6,.6,'rgba(255,255,255,.5)',0);break;
    case 7:{const q=P();q.moveTo(x-3.6,y-1);q.lineTo(x+3.6,y-1);q.quadraticCurveTo(x+4.6,by-3,x+3.8,by-.5);q.lineTo(x-3.8,by-.5);q.quadraticCurveTo(x-4.6,by-3,x-3.6,y-1);fill(q,sk,.9);const r=P();r.moveTo(x-4.4,y+3.4);r.quadraticCurveTo(x,y+5.4,x+4.4,y+3.4);r.quadraticCurveTo(x+5,by-1,x+3.6,by);r.lineTo(x-3.6,by);r.quadraticCurveTo(x-5,by-1,x-4.4,y+3.4);fill(r,s1,1);if(V){const h=P();h.rect(x-1,by-1,2,3.4);fill(h,sd(s1,-.3),.6)}}break;
    case 8:shaft(206,s1,5.4);foot(s1,'#4a4a58');X.globalAlpha=.4;line([x-3,208,x-3,230],'#ffffff',1.2);X.globalAlpha=1;break;
    case 9:shaft(219,s1);foot(s1,'#4a4a58');for(const k of[-1,1])el(x+k*3.4,by+1.4,1.9,1.9,alt,.6);break;
    case 10:bare();break;
    case 11:shaft(216,s1,5.4);foot(s1,sd(s1,-.35));for(let i=0;i<5;i++)el(x-5.2+i*2.6,216,1.8,1.8,'#f4ede0',.5);break;
    case 12:shaft(214,'#e8eef8',5.6);foot('#e8eef8',s1);X.fillStyle=s1;X.fillRect(x-5.4,219,10.8,2.2);X.fillRect(x-5.2,225,10.4,2.2);break;
    case 13:shaft(219,'#f4f4f4',4.2);foot(sd(s1,-.1),sd(s1,-.5),-2);if(!V){const r=P();r.rect(x-2.4,y+3,4.8,1.4);fill(r,sd(s1,-.35),.4)}break;
    case 14:{const q=P();q.moveTo(x-4.8,199);q.lineTo(x+4.8,199);q.lineTo(x+4.6,y);q.lineTo(x-4.6,y);q.closePath();fill(q,'#f4f4f4',.8);X.fillStyle=alt;X.fillRect(x-4.8,200.4,9.6,1.6);X.fillRect(x-4.8,203.6,9.6,1.6);foot(s1,'#f4f4f4')}break;
    case 15:shaft(215,s1,5);foot(s1,'#3a2a1e');if(!V)for(let yy=218;yy<230;yy+=3)line([x-1.8,yy,x+1.8,yy+1.4],alt,.5);X.strokeStyle='#ffd166';X.lineWidth=.4;X.setLineDash([.7,.7]);line([x-6.2,by-2,x+6.2,by-2],'#ffd166',.4);X.setLineDash([]);break;
    case 16:{bare();const q=P();q.moveTo(x-4.6,y+3.4);q.quadraticCurveTo(x,y+4.6,x+4.6,y+3.4);q.quadraticCurveTo(x+5.4,by,x,by);q.quadraticCurveTo(x-5.4,by,x-4.6,y+3.4);fill(q,s1,.8);for(let k=0;k<3;k++){line([x-3.6,y-k*5,x+3.6,y-k*5-4],s1,.7);line([x+3.6,y-k*5,x-3.6,y-k*5-4],s1,.7)}}break;
    case 17:{bare();const r=P();r.roundRect(x-5.4,by-1.6,10.8,2.4,.6);fill(r,'#c8a070',.6);X.fillStyle='#8a5a2e';X.fillRect(x-4,by+.6,2,2);X.fillRect(x+2,by+.6,2,2);if(!V){line([x,by-2,x-2.4,y+3],s1,.9);line([x,by-2,x+2.4,y+3],s1,.9)}}break;
    case 18:shaft(221,s1,4.8);foot(s1,'#f4f4f4');if(!V){el(x,224,2.2,2.2,'#f4f4f4',.5);el(x,224,.9,.9,alt,0)}line([x-4.8,222,x+4.8,222],alt,.8);break;
    case 19:{const q=P();q.ellipse(x,by-3.4,6.6,4.8,0,0,7);fill(q,s1===T.CLO[5]?'#ffffff':s1,.9);if(!V){el(x-2,by-3.4,.6,.6,'#1e1620',0);el(x+2,by-3.4,.6,.6,'#1e1620',0);el(x,by-2.4,.6,.4,'#ff8fab',0)}for(const k of[-1,1]){const e=P();e.ellipse(x+k*2.6,by-9.6,1.4,3.6,k*.25,0,7);fill(e,s1===T.CLO[5]?'#ffffff':s1,.7)}}break;
    case 20:{const q=P();q.moveTo(x-4.4,y);q.lineTo(x+4.4,y);q.bezierCurveTo(x+6,by-4,x+6.4,by-1,x+5,by-.5);q.lineTo(x-5,by-.5);q.bezierCurveTo(x-6.4,by-1,x-6,by-4,x-4.4,y);fill(q,s1,1);if(!V){const t=P();t.moveTo(x-1.6,by-4.6);t.quadraticCurveTo(x,by-12,x+3.4,by-10.4);t.quadraticCurveTo(x+1,by-9.6,x+1.6,by-4.6);t.closePath();fill(t,s1,.8);el(x+3.6,by-10.2,1.2,1.2,'#ffd166',.5)}}break;
    default:foot(s1,'#f4f4f4')}}
window.AVART_.body={torso,leg,arm,shoe,TPS,pattern};
})();
