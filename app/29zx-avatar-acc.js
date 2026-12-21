/* ===== v96 紙娃娃新畫風：帽子、眼鏡、耳環、項鍊、背飾、手持物 ===== */
(()=>{
const A=window.AVART_;const{CX,sd,mx,P,fill,line,curve,el,clip,star5,heartP}=A;let X=null;
const G='#ffd166',GD='#e0a020',SV='#d0d6e4',WH='#f6f6f8',BL='#2a2230';
const dome=(y0,yb,hw,c,ol)=>{const p=P();p.moveTo(CX-hw,yb);p.bezierCurveTo(CX-hw,y0+(yb-y0)*.15,CX-hw*.55,y0,CX,y0);p.bezierCurveTo(CX+hw*.55,y0,CX+hw,y0+(yb-y0)*.15,CX+hw,yb);p.quadraticCurveTo(CX,yb+2.2,CX-hw,yb);p.closePath();fill(p,c,ol);return p};
const band=(y,h,hw,c)=>{const p=P();p.moveTo(CX-hw,y);p.quadraticCurveTo(CX,y+2.2,CX+hw,y);p.lineTo(CX+hw,y+h);p.quadraticCurveTo(CX,y+h+2.2,CX-hw,y+h);p.closePath();fill(p,c,.9);return p};
const cone=(tx,ty,y,hw,c,bend)=>{const p=P();p.moveTo(CX-hw,y);p.quadraticCurveTo(CX-hw*.4+(bend||0)*.3,(ty+y)/2,tx,ty);p.quadraticCurveTo(CX+hw*.4+(bend||0)*.3,(ty+y)/2,CX+hw,y);p.quadraticCurveTo(CX,y+2.4,CX-hw,y);p.closePath();fill(p,c,1);return p};
const ears2=(f)=>{for(const s of[-1,1])f(s)};
/* ---------- 帽子（頭部圖層，正反面） ---------- */
function hat(h,c,V,a){X=A.getX();const cd=sd(c,-.25),cl=sd(c,.35);const tw=(A.FSP[a.fs]||A.FSP[0])[0],hw=tw+4;
  switch(h){
  case 1:case 2:{const back=(h===2)!==!!V;dome(63,83,hw,c);line([CX,64,CX,82],cd,.5);el(CX,64,1.6,1,cd,.4);if(!back){const p=P();p.moveTo(CX-hw+2,82);p.quadraticCurveTo(CX,93,CX+hw-2,82);p.quadraticCurveTo(CX,86,CX-hw+2,82);fill(p,cd,.9)}else{const p=P();p.ellipse(CX,80,4,2.6,0,Math.PI,0);fill(p,'#00000044',0)}}break;
  case 3:{dome(64,84,hw,c);band(79,6,hw+.6,cd);clip(dome(64,80,hw,c,0),()=>{X.strokeStyle=cd;X.lineWidth=.5;for(let x=-hw;x<hw;x+=2.4){X.beginPath();X.moveTo(CX+x,64);X.lineTo(CX+x,80);X.stroke()}});el(CX,62,3.6,3.2,WH,.8)}break;
  case 4:{dome(65,81,hw-1,c);const p=P();p.moveTo(CX-hw+.5,79);p.lineTo(CX+hw-.5,79);p.lineTo(CX+hw+4,86);p.quadraticCurveTo(CX,90,CX-hw-4,86);p.closePath();fill(p,cd,.9)}break;
  case 5:{const p=P();p.moveTo(CX-hw+3,80);p.lineTo(CX-hw+4,63);p.quadraticCurveTo(CX-4,58,CX,63);p.quadraticCurveTo(CX+4,58,CX+hw-4,63);p.lineTo(CX+hw-3,80);p.closePath();fill(p,c,1);band(76,3,hw-3,cd);
    const b=P();b.moveTo(CX-hw-9,77);b.quadraticCurveTo(CX-hw-6,84,CX,85);b.quadraticCurveTo(CX+hw+6,84,CX+hw+9,77);b.quadraticCurveTo(CX+hw,80,CX,81);b.quadraticCurveTo(CX-hw,80,CX-hw-9,77);fill(b,c,1)}break;
  case 6:{const p=P();p.rect(CX-12,48,24,30);fill(p,BL,1);band(71,4,12,c===BL?'#c1121f':c);el(CX,79.5,21,3.4,BL,1)}break;
  case 7:{const p=P();p.moveTo(CX-14,76);p.lineTo(CX-15,62);p.lineTo(CX-8,69);p.lineTo(CX-4,58);p.lineTo(CX,67);p.lineTo(CX+4,58);p.lineTo(CX+8,69);p.lineTo(CX+15,62);p.lineTo(CX+14,76);p.quadraticCurveTo(CX,78.5,CX-14,76);fill(p,G,1);
    band(72,4,14,GD);[[-8,74,'#ff4d6d'],[0,74,'#4cc9f0'],[8,74,'#5ee07a']].forEach(([x,y,cc])=>el(CX+x,y,1.4,1.4,cc,.4));[-15,-4,4,15].forEach(x=>el(CX+x,x%2?59:61,1.2,1.2,WH,.4))}break;
  case 8:{const p=P();p.moveTo(CX-8,71);p.lineTo(CX-7,66);p.lineTo(CX-3.5,69);p.lineTo(CX,63);p.lineTo(CX+3.5,69);p.lineTo(CX+7,66);p.lineTo(CX+8,71);p.quadraticCurveTo(CX,73,CX-8,71);fill(p,G,.8);el(CX,68.6,1.2,1.2,'#ff8fab',.3)}break;
  case 9:{const k=c;cone(CX+10,34,76,hw-1,k,10);el(CX,78,hw+8,4,k,1);[[-4,62],[3,52],[-1,70]].forEach(([x,y])=>star5(CX+x,y,1.8,G,.3));el(CX+11,35,1.6,1.6,G,.4)}break;
  case 10:{cone(CX-12,38,76,hw-2,BL,-12);band(71,4,hw-2,c===BL?'#7b2cbf':c);el(CX,78,hw+9,3.8,BL,1)}break;
  case 11:{band(73,7,hw-2,WH);const p=P();p.moveTo(CX-hw+2,74);[[-hw-1,64],[-6,54],[6,54],[hw+1,64]].forEach(()=>{});p.bezierCurveTo(CX-hw-4,62,CX-10,50,CX-2,56);p.bezierCurveTo(CX,48,CX+12,50,CX+6,57);p.bezierCurveTo(CX+hw+4,56,CX+hw+2,66,CX+hw-2,74);p.closePath();fill(p,WH,1);line([CX-6,60,CX-4,72],SV,.5);line([CX+5,60,CX+4,72],SV,.5)}break;
  case 12:{const p=P();p.moveTo(CX-hw+.5,104);p.lineTo(CX-hw,78);p.bezierCurveTo(CX-hw,62,CX+hw,62,CX+hw,78);p.lineTo(CX+hw-.5,104);p.quadraticCurveTo(CX,110,CX-hw+.5,104);p.closePath();
    const g=X.createLinearGradient(CX-hw,0,CX+hw,0);g.addColorStop(0,'#e8ecf4');g.addColorStop(.5,SV);g.addColorStop(1,'#8a92a4');X.fillStyle=g;X.fill(p);X.lineWidth=1.1;X.strokeStyle='#4a5060';X.stroke(p);
    if(!V){X.fillStyle=BL;X.fillRect(CX-12,95,24,2.6);X.fillRect(CX-1.3,89,2.6,14);for(let i=0;i<3;i++)el(CX-6+i*6,104,.6,.6,'#4a5060',0)}line([CX,64,CX,90],'#8a92a4',.8);el(CX,63,2.4,3,'#c1121f',.5)}break;
  case 13:{X.lineWidth=2.6;X.strokeStyle=c;X.beginPath();X.ellipse(CX,90,hw+.6,22,0,Math.PI*1.04,Math.PI*1.96);X.stroke();for(const s of[-1,1]){el(CX+s*(hw+1),96,4.2,5.6,sd(c,-.2),.9);el(CX+s*(hw+1.6),96,2.6,4,c,.5)}}break;
  case 14:{ears2(s=>{const p=P();p.ellipse(CX+s*6,52,3.6,13,s*.15,0,7);fill(p,c===WH?WH:c,1);const q=P();q.ellipse(CX+s*6,53,1.8,9,s*.15,0,7);fill(q,'#ffc2d4',0)});if(!V)band(72,2.4,hw-2,cd)}break;
  case 15:case 30:case 37:{ears2(s=>{const x=CX+s*11,p=P();if(h===37){p.ellipse(x,67,4.6,4.4,0,0,7);fill(p,c,1);el(x,67.4,2.4,2.2,'#ffc2d4',0)}else{const t=h===30?18:11;p.moveTo(x-s*5,72);p.lineTo(x+s*2,72-t);p.lineTo(x+s*5,73);p.closePath();fill(p,c,1);if(!V){const q=P();q.moveTo(x-s*2.6,71);q.lineTo(x+s*1.6,74-t);q.lineTo(x+s*3,72);q.closePath();fill(q,h===30?WH:'#ffc2d4',0)}}})}break;
  case 16:{const x=CX+9,y=68;heartP(x-4.6,y,4,c,.9);heartP(x+4.6,y,4,c,.9);el(x,y,2,2,cd,.7)}break;
  case 17:{for(let i=0;i<11;i++){const t=i/10,x=CX-hw+t*hw*2,y=76-Math.sin(t*Math.PI)*6;const cc=['#ff8fab','#ffe066','#ffffff','#c77dff'][i%4];for(let k=0;k<5;k++){const a2=k*1.256;el(x+Math.cos(a2)*1.4,y+Math.sin(a2)*1.4,1.3,.9,cc,.3,a2)}el(x,y,.8,.8,G,0)}}break;
  case 18:{band(75,3,hw-.5,c);if(!V){heartP(CX+9,74.6,2.8,c,.6);heartP(CX+13,74.6,2.8,c,.6)}}break;
  case 19:{X.lineWidth=2;X.strokeStyle=G;X.beginPath();X.ellipse(CX,55,12,3,0,0,7);X.stroke();X.lineWidth=.8;X.strokeStyle='#fff6c8';X.stroke()}break;
  case 20:{ears2(s=>{const p=P();p.moveTo(CX+s*7,71);p.quadraticCurveTo(CX+s*13,66,CX+s*12,58);p.quadraticCurveTo(CX+s*9,64,CX+s*3,69);p.closePath();fill(p,'#c1121f',.9)})}break;
  case 21:{const p=cone(CX+3,46,72,9,c,3);clip(p,()=>{X.fillStyle=G;for(let y=50;y<74;y+=6){X.beginPath();X.moveTo(CX-12,y+3);X.lineTo(CX+12,y-1);X.lineTo(CX+12,y+1.6);X.lineTo(CX-12,y+5.6);X.fill()}});el(CX+3,46,2.4,2.4,G,.6)}break;
  case 22:{const p=P();p.ellipse(CX+3,70,hw+1,6,.12,0,7);fill(p,c,1);el(CX+3,64.2,1.2,1.4,cd,.4);band(73,1.6,hw-2,cd)}break;
  case 23:{dome(64,79,hw-3,'#e8c878');band(75,3,hw-3,'#c1121f');const b=P();b.ellipse(CX,80,hw+10,4.6,0,0,7);fill(b,'#f0d890',1);clip(b,()=>{X.strokeStyle='#c8a050';X.lineWidth=.4;for(let r=4;r<34;r+=3){X.beginPath();X.ellipse(CX,80,r,r*.15,0,0,7);X.stroke()}})}break;
  case 24:{const p=P();p.moveTo(CX-hw-6,78);p.quadraticCurveTo(CX-hw,58,CX,62);p.quadraticCurveTo(CX+hw,58,CX+hw+6,78);p.quadraticCurveTo(CX,72,CX-hw-6,78);fill(p,BL,1);line([CX-hw-5,77,CX,71.6,CX+hw+5,77],G,.8);if(!V){el(CX,67,2.6,2.4,WH,.5);line([CX-3,71,CX+3,73],WH,.8);line([CX+3,71,CX-3,73],WH,.8)}}break;
  case 25:{const p=P();p.moveTo(CX-hw+1,80);p.bezierCurveTo(CX-hw,62,CX+4,56,CX+16,64);p.quadraticCurveTo(CX+22,70,CX+21,78);p.quadraticCurveTo(CX+12,66,CX+hw-1,80);p.closePath();fill(p,'#d02a3a',1);band(77,5,hw,WH);el(CX+21,79,3,3,WH,.7)}break;
  case 26:{dome(63,82,hw,SV);band(78,4,hw,'#8a92a4');line([CX,63,CX,78],'#8a92a4',1.2);ears2(s=>{const p=P();p.moveTo(CX+s*(hw-1),76);p.quadraticCurveTo(CX+s*(hw+9),72,CX+s*(hw+6),58);p.quadraticCurveTo(CX+s*(hw+4),68,CX+s*(hw-2),70);p.closePath();fill(p,'#f4ede0',1)})}break;
  case 27:{band(78,4,hw-1.2,c);if(!V){const q=P();q.roundRect(CX-5,78.4,10,3.6,.6);fill(q,SV,.6);line([CX-2.6,80.2,CX+2.6,80.2],'#4a5060',.5)}else{line([CX-1,82,CX-5,96],c,2);line([CX+1,82,CX+6,95],c,2)}}break;
  case 28:{dome(62,81,hw,'#ffd84a');band(79,2.6,hw+3,'#e8b020');line([CX,62,CX,80],'#e8b020',2)}break;
  case 29:{dome(63,86,hw,'#8a5a2e');ears2(s=>{const p=P();p.roundRect(CX+s*hw-(s>0?4:0)-(s<0?0:0),86,4,11,2);fill(p,'#8a5a2e',.8)});if(!V){for(const s of[-1,1])el(CX+s*5.4,74,4.4,3.6,'#a8d8f0',.9);line([CX-1,74,CX+1,74],'#5a3a1e',1)}else band(73,2.4,hw,'#5a3a1e')}break;
  case 31:{dome(60,90,hw+1,'#4aa83a');for(let i=0;i<4;i++){const y=58+i*1.5,x=CX-6+i*4,q=P();q.moveTo(x-2.4,y+4);q.lineTo(x,y-3);q.lineTo(x+2.4,y+4);q.closePath();fill(q,'#ffd84a',.6)}if(!V){const q=P();q.moveTo(CX-hw,84);for(let i=0;i<=8;i++)q.lineTo(CX-hw+i*hw/4,i%2?87.5:84);q.lineTo(CX+hw,82);q.quadraticCurveTo(CX,80,CX-hw,84);fill(q,WH,.6)}}break;
  case 32:{band(74,5,hw-3,BL);const p=P();p.moveTo(CX-hw-4,72);p.lineTo(CX,67);p.lineTo(CX+hw+4,72);p.lineTo(CX,76.5);p.closePath();fill(p,BL,1);el(CX,71.6,1,1,G,0);line([CX,71.6,CX+12,73,CX+13,82],G,.7);el(CX+13,83,1,2,G,.4)}break;
  case 33:case 46:{const p=P();p.moveTo(CX-hw-1,110);p.bezierCurveTo(CX-hw-4,60,CX+hw+4,60,CX+hw+1,110);if(!V){p.lineTo(CX+hw-3.6,110);p.bezierCurveTo(CX+hw-2,78,CX-hw+2,78,CX-hw+3.6,110)}p.closePath();fill(p,h===46?'#a0703a':c,1);
    if(h===46){ears2(s=>{el(CX+s*13,63,4.6,4.4,'#a0703a',1);el(CX+s*13,63.4,2.4,2.2,'#ffc2d4',0)});if(!V){el(CX,82,4.6,3,'#e8c8a0',.5);el(CX,80.8,1.4,1,BL,0)}}}break;
  case 34:{dome(65,84,hw,c);clip(dome(65,84,hw,c,0),()=>{X.fillStyle=WH;for(let i=0;i<14;i++){X.beginPath();X.arc(CX-14+((i*7)%28),68+((i*5)%14),.8,0,7);X.fill()}});if(V){heartP(CX-3,86,2.6,c,.6);heartP(CX+3,86,2.6,c,.6);line([CX-1,88,CX-3,96],c,1.6);line([CX+1,88,CX+4,95],c,1.6)}}break;
  case 35:{dome(63,83,hw,'#a07850');clip(dome(63,83,hw,'#a07850',0),()=>{X.fillStyle='#7a5a3a';for(let x=-hw;x<hw;x+=4)X.fillRect(CX+x,60,1,26);for(let y=62;y<84;y+=4)X.fillRect(CX-hw,y,hw*2,1)});const b=P();b.moveTo(CX-hw+2,82);b.quadraticCurveTo(CX,90,CX+hw-2,82);b.quadraticCurveTo(CX,85,CX-hw+2,82);fill(b,'#8a6a40',.8)}break;
  case 36:{const p=P();p.moveTo(CX-hw+1,81);p.lineTo(CX-hw-2,69);p.quadraticCurveTo(CX,60,CX+hw+2,69);p.lineTo(CX+hw-1,81);p.closePath();fill(p,'#1d3a8a',1);band(77,4,hw-1,BL);if(!V){star5(CX,71,2.6,G,.4);const b=P();b.moveTo(CX-hw+2,81);b.quadraticCurveTo(CX,88,CX+hw-2,81);b.quadraticCurveTo(CX,84,CX-hw+2,81);fill(b,BL,.8)}}break;
  case 38:{ears2(s=>{X.strokeStyle='#8a5a2e';X.lineWidth=2;X.lineCap='round';X.beginPath();X.moveTo(CX+s*8,72);X.quadraticCurveTo(CX+s*12,62,CX+s*11,50);X.moveTo(CX+s*11,62);X.lineTo(CX+s*17,57);X.moveTo(CX+s*11.6,56);X.lineTo(CX+s*7,52);X.stroke()})}break;
  case 39:{const cs=['#c1121f','#ffd166','#3a86ff'];[-1,0,1].forEach((k,i)=>{const p=P();p.moveTo(CX-hw+i*hw*.66,76);p.quadraticCurveTo(CX+k*14,60,CX+k*20,k?62:52);p.quadraticCurveTo(CX+k*6,64,CX-hw+(i+1)*hw*.66,76);p.closePath();fill(p,cs[i],1);el(CX+k*20,k?62:52,1.8,1.8,G,.5)});band(75,3,hw,WH)}break;
  case 40:{const p=P();p.moveTo(CX-hw+.5,80);p.bezierCurveTo(CX-hw,60,CX+6,52,CX+22,62);p.quadraticCurveTo(CX+26,68,CX+24,74);p.quadraticCurveTo(CX+14,64,CX+hw-.5,80);p.closePath();fill(p,c===CLOD?'#2a9d4a':c,1);band(77,3,hw,G);el(CX+24,75,1.6,1.6,G,.5)}break;
  case 41:{const p=P();p.moveTo(CX-hw-5,78);p.bezierCurveTo(CX-hw-4,54,CX+hw+4,54,CX+hw+5,78);p.quadraticCurveTo(CX,82,CX-hw-5,78);fill(p,'#d02a3a',1);[[-9,68,2.4],[3,62,1.8],[10,72,2],[-2,74,1.4],[-12,76,1.2]].forEach(([x,y,r])=>el(CX+x,y,r,r*.85,WH,.4))}break;
  case 42:{ears2(s=>{line([CX+s*5,66,CX+s*9,50],'#4a4a58',2);el(CX+s*9,49,2,2,s>0?'#ff4d6d':'#4cc9f0',.6)})}break;
  case 43:{const p=P();p.moveTo(CX-hw,80);p.bezierCurveTo(CX-hw,56,CX+hw,56,CX+hw,80);for(let i=0;i<=8;i++)p.lineTo(CX+hw-i*hw/4,i%2?76:80.5);p.closePath();fill(p,'#fbf6ea',1)}break;
  case 44:{const p=P();p.moveTo(CX-hw,80);p.bezierCurveTo(CX-hw-1,62,CX-6,58,CX,59);p.bezierCurveTo(CX+6,58,CX+hw+1,62,CX+hw,80);p.quadraticCurveTo(CX,83,CX-hw,80);fill(p,'#ff4d6d',1);for(let i=0;i<14;i++)el(CX-14+((i*9)%28),64+((i*5)%14),.5,.8,'#ffe066',0);
    for(let k=0;k<5;k++){const a2=-Math.PI/2+(k-2)*.5,q=P();q.ellipse(CX+Math.cos(a2)*5,58+Math.sin(a2)*2,3,1.4,a2,0,7);fill(q,'#2a9d4a',.5)}}break;
  case 45:{star5(CX+11,72,3.6,G,.7);el(CX+11,72,1.2,1.2,'#ff8fab',0);line([CX+11,75,CX+13,86],'#ff8fab',1.2);line([CX+11,75,CX+9,85],'#c77dff',1.2)}break;
  }}
const CLOD='#4cc9f0';
/* ---------- 眼鏡（頭部圖層） ---------- */
function glasses(g,c,V){X=A.getX();const y=98.5,ex=8.6;const fr=c===A.OL?BL:c;
  if(V){if([10,11,12,15].includes(g))line([CX-19,y,CX+19,y],g===12?BL:sd(fr,-.2),2);return}
  const pair=(f)=>{for(const s of[-1,1])f(CX+s*ex,s)};const bridge=(w)=>line([CX-ex+5,y-1,CX+ex-5,y-1],fr,w||.9);
  const lens=(p,col,a)=>{X.save();X.globalAlpha=a;X.fillStyle=col;X.fill(p);X.restore()};
  switch(g){
  case 1:pair(x=>{const p=P();p.arc(x,y,5,0,7);lens(p,'#cfe8ff',.25);X.lineWidth=.9;X.strokeStyle=fr;X.stroke(p)});bridge();break;
  case 2:case 3:pair(x=>{const p=P();p.roundRect(x-5.4,y-4,10.8,8,1.4);lens(p,'#cfe8ff',.25);X.lineWidth=g===3?2:.9;X.strokeStyle=fr;X.stroke(p)});bridge(g===3?1.6:.9);break;
  case 4:pair(x=>{line([x-5.2,y-3.6,x+5.2,y-3.6],fr,1.5);curve(x-5.2,y-3.6,x,y+5,x+5.2,y-3.6,sd(fr,.3),.4)});bridge();break;
  case 5:case 6:pair((x,s)=>{const p=P();if(g===6){p.moveTo(x-5.6,y-3.6);p.lineTo(x+5.6,y-3.6);p.quadraticCurveTo(x+5.8,y+5,x,y+4.6);p.quadraticCurveTo(x-5.8,y+5,x-5.6,y-3.6)}else p.roundRect(x-5.4,y-3.6,10.8,7.2,2.4);X.fillStyle='#1e1a28';X.fill(p);X.lineWidth=.9;X.strokeStyle=g===6?G:fr;X.stroke(p);line([x-3,y-1.6,x-.6,y-2.6],'rgba(255,255,255,.6)',.7)});bridge();break;
  case 7:pair(x=>{const p=star5(x,y,6.4,null,0);lens(p,'#ffe9a8',.35);X.lineWidth=1;X.strokeStyle=G;X.stroke(p)});bridge();break;
  case 8:pair(x=>{const p=heartP(x,y+.4,4.4,null,0);X.fillStyle='rgba(255,77,109,.75)';X.fill(p);X.lineWidth=.9;X.strokeStyle='#c1121f';X.stroke(p)});bridge();break;
  case 9:{const p=P();p.arc(CX+ex,y,5.2,0,7);lens(p,'#cfe8ff',.25);X.lineWidth=1;X.strokeStyle=G;X.stroke(p);curve(CX+ex+5,y+2,CX+ex+6,y+14,CX+ex+2,y+20,G,.5)}break;
  case 10:pair(x=>{const p=P();p.arc(x,y,5.6,0,7);X.fillStyle='rgba(170,220,255,.55)';X.fill(p);X.lineWidth=1.8;X.strokeStyle='#8a92a4';X.stroke(p)});line([CX-19,y,CX-14,y],'#5a3a1e',2);line([CX+14,y,CX+19,y],'#5a3a1e',2);bridge(1.6);break;
  case 11:{const p=P();p.roundRect(CX-17,y-6,34,12,3);fill(p,'#4a4a58',1);const q=P();q.roundRect(CX-15,y-4,30,8,2);X.fillStyle='#3a86ff';X.globalAlpha=.6;X.fill(q);X.globalAlpha=1;line([CX-12,y-2,CX-6,y-2],'#bfe8ff',.7)}break;
  case 12:{line([CX-18,y-6,CX+18,y-3],BL,.9);el(CX+ex,y,5,4.6,BL,.8)}break;
  case 13:pair((x,s)=>{const p=P();p.roundRect(x-5.4,y-3.8,10.8,7.6,1);X.fillStyle=s<0?'rgba(255,60,80,.6)':'rgba(60,150,255,.6)';X.fill(p);X.lineWidth=1.1;X.strokeStyle=WH;X.stroke(p)});bridge();break;
  case 14:pair((x,s)=>{const p=P();p.moveTo(x-s*5,y-2.4);p.quadraticCurveTo(x,y-4.2,x+s*6.4,y-5.4);p.quadraticCurveTo(x+s*5,y+4.4,x,y+3.8);p.quadraticCurveTo(x-s*5.4,y+3,x-s*5,y-2.4);lens(p,'#ffd6e4',.25);X.lineWidth=1.3;X.strokeStyle=fr;X.stroke(p)});bridge();break;
  case 15:{const p=P();p.moveTo(CX-18,y-4);p.quadraticCurveTo(CX,y-7,CX+18,y-4);p.lineTo(CX+16,y+4);p.quadraticCurveTo(CX,y+6,CX-16,y+4);p.closePath();X.fillStyle='rgba(255,40,80,.55)';X.fill(p);X.lineWidth=1;X.strokeStyle='#c1121f';X.stroke(p);line([CX-12,y-2,CX+2,y-3.4],'rgba(255,255,255,.7)',.7)}break;
  }}
/* ---------- 耳環（耳朵圖層） ---------- */
function earring(e,s,a){X=A.getX();const cw=(A.FSP[a.fs]||A.FSP[0])[1],x=CX+s*(cw+.6),y=101.6;
  switch(e){case 1:star5(x,y,1.4,'#bfe8ff',.4);break;case 2:X.lineWidth=.8;X.strokeStyle=G;X.beginPath();X.arc(x,y+2.4,2.4,0,7);X.stroke();break;case 3:el(x,y+1,1.3,1.3,'#fffaf0',.4);break;
    case 4:line([x,y,x,y+3],G,.6);for(let i=-1;i<=1;i++)line([x,y+3,x+i*.8,y+7],'#ff4d6d',.6);break;case 5:line([x,y,x,y+1.6],G,.4);star5(x,y+3.4,1.8,G,.4);break;case 6:line([x,y,x,y+1.6],G,.4);heartP(x,y+3.2,1.5,'#ff4d6d',.4);break;
    case 7:line([x,y,x,y+5],SV,.8);line([x-1.6,y+1.8,x+1.6,y+1.8],SV,.8);break;case 8:{const p=P();p.ellipse(x+s*.6,y+5,1.3,4.2,s*.2,0,7);fill(p,'#4cc9f0',.4);line([x,y,x+s*1,y+8],WH,.3)}break;
    case 9:{const p=P();p.arc(x,y+3,2.2,-1.2,1.9);p.arc(x+.9,y+2.6,1.7,1.9,-1.2,true);p.closePath();fill(p,G,.4)}break;case 10:X.lineWidth=1.3;X.strokeStyle=G;X.beginPath();X.arc(x-s*.2,95.5,2,0,7);X.stroke();break}}
/* ---------- 項鍊（軀幹圖層） ---------- */
function necklace(n,c,V,R){X=A.getX();const ring=(y,dy,col,w)=>curve(CX-6,y,CX,y+dy,CX+6,y,col,w);
  if(V){if([1,2,6,7,8,9,11].includes(n))line([CX-5.6,119,CX+5.6,119],n===2?WH:n===8?'#ff8fab':n===7||n===9?c:G,n===6?1.4:.8);if(n===4){const p=P();p.roundRect(CX-8,115,16,6,3);fill(p,c,.9)}return}
  switch(n){case 1:ring(120,5.6,G,.5);el(CX,125.4,1,1.2,'#bfe8ff',.4);break;case 2:for(let i=0;i<9;i++){const t=i/8;el(CX-6+t*12,120+Math.sin(t*Math.PI)*5,.9,.9,'#fffaf0',.3)}break;
    case 3:heartP(CX-2.6,121.6,2.4,c,.6);heartP(CX+2.6,121.6,2.4,c,.6);el(CX,121.6,1.2,1.2,sd(c,-.2),.5);break;
    case 4:{const p=P();p.moveTo(CX-8,116);p.quadraticCurveTo(CX,113,CX+8,116);p.lineTo(CX+8.4,122.4);p.quadraticCurveTo(CX,125,CX-8.4,122.4);p.closePath();fill(p,c,.9);const q=P();q.moveTo(CX+2,122);q.lineTo(CX+6,123);q.lineTo(CX+7,140);q.lineTo(CX+3,139);q.closePath();fill(q,sd(c,-.1),.8);X.fillStyle=WH;X.fillRect(CX+3.4,135,3.4,1);X.fillRect(CX+3.2,137,3.4,1)}break;
    case 5:line([CX-5,119,CX-1,131],'#3a86ff',1.6);line([CX+5,119,CX+1,131],'#c1121f',1.6);el(CX,133,3,3,G,.7);star5(CX,133,1.6,GD,0);break;
    case 6:for(let i=0;i<8;i++){const t=i/7;el(CX-6+t*12,120.5+Math.sin(t*Math.PI)*5.4,1.2,.8,G,.4,t*3)}break;
    case 7:{const p=P();p.roundRect(CX-5.2,114.5,10.4,2.4,1);fill(p,c,.6);el(CX,118,.9,.9,G,.3)}break;
    case 8:for(let i=0;i<10;i++){const t=i/9;el(CX-8+t*16,120+Math.sin(t*Math.PI)*7,1.8,1.6,['#ff8fab','#ffe066','#ffffff','#c77dff'][i%4],.4)}break;
    case 9:{const p=P();p.roundRect(CX-5.2,114.5,10.4,2.4,1);fill(p,c,.6);el(CX,119,1.8,1.8,G,.6);line([CX-1,119.4,CX+1,119.4],GD,.4)}break;
    case 10:{const p=P();p.moveTo(CX-6.6,119);p.lineTo(CX+6.6,119);p.lineTo(CX,129);p.closePath();fill(p,c,.8);el(CX,120.6,1.6,1.3,sd(c,-.2),.5)}break;
    case 11:ring(120,5.6,G,.5);star5(CX,126.2,2.2,G,.4);break}}
/* ---------- 背飾（背飾圖層：正面看是在身體後面，背面看在最前面） ---------- */
function backItem(b,c,V,R,d){X=A.getX();const sw=R.sw;
  const wing=(f)=>{for(const s of[-1,1])f(s,x=>CX+s*x)};
  switch(b){
  case 1:wing((s,m)=>{const p=P();p.moveTo(m(4),128);p.bezierCurveTo(m(16),108,m(36),104,m(42),110);p.bezierCurveTo(m(40),120,m(36),124,m(38),130);p.bezierCurveTo(m(32),134,m(30),138,m(30),144);p.bezierCurveTo(m(22),146,m(14),142,m(4),136);p.closePath();fill(p,'#fbfcff',1);for(let i=0;i<4;i++)curve(m(10+i*6),132-i*3,m(18+i*6),126-i*4,m(24+i*5),138-i*2,'#c8d0ea',.5)});break;
  case 2:wing((s,m)=>{const k=d?'#4a1a2a':c;const p=P();p.moveTo(m(4),126);p.lineTo(m(30),104);p.lineTo(m(40),110);p.quadraticCurveTo(m(34),116,m(38),124);p.quadraticCurveTo(m(30),124,m(32),134);p.quadraticCurveTo(m(24),130,m(22),140);p.quadraticCurveTo(m(14),134,m(4),136);p.closePath();fill(p,k,1);line([m(4),128,m(38),112],sd(k,-.3),.6);line([m(8),130,m(33),126],sd(k,-.3),.6)});break;
  case 3:wing((s,m)=>{const p=P();p.ellipse(m(16),118,12,10,s*-.4,0,7);fill(p,c,1);const q=P();q.ellipse(m(14),140,8,7,s*.4,0,7);fill(q,sd(c,-.12),1);el(m(18),116,3.6,3,WH,.4);el(m(13),140,2,1.8,'#ffe066',.3)});break;
  case 4:case 17:{const k=d?(b===17?'#1d3a8a':'#b0142a'):c;const p=P();p.moveTo(CX-sw+2,120);p.lineTo(CX+sw-2,120);p.quadraticCurveTo(CX+sw+8,170,CX+sw+10,214);p.quadraticCurveTo(CX,218,CX-sw-10,214);p.quadraticCurveTo(CX-sw-8,170,CX-sw+2,120);fill(p,k,1);
    clip(p,()=>{X.globalAlpha=.25;for(let i=-2;i<=2;i++)line([CX+i*6,128,CX+i*9,214],sd(k,-.5),.8);X.globalAlpha=1;if(b===17)for(let i=0;i<10;i++)star5(CX-18+((i*13)%36),132+((i*29)%80),1.8,'#ffe066',0)})}break;
  case 5:case 15:{const k=b===15?'#c8a070':c;const p=P();p.roundRect(CX-11,124,22,26,5);fill(p,k,1);const q=P();q.roundRect(CX-8,138,16,10,3);fill(q,sd(k,-.1),.8);
    if(b===15){el(CX-9,124,3.4,3.4,k,.8);el(CX+9,124,3.4,3.4,k,.8);el(CX-3.4,131,.9,.9,BL,0);el(CX+3.4,131,.9,.9,BL,0);el(CX,134,1.6,1.1,'#e8c8a0',.4)}else line([CX-6,131,CX+6,131],sd(k,-.3),.6)}break;
  case 6:{X.save();X.translate(CX,140);X.rotate(-.7);const p=P();p.ellipse(0,14,9,10,0,0,7);p.ellipse(0,2,7,7,0,0,7);fill(p,d?'#c87a2a':c,1);el(0,8,2.4,2.4,'#2a1a10',.4);const n=P();n.rect(-1.6,-30,3.2,30);fill(n,'#5a3a1e',.8);const h=P();h.rect(-2.4,-34,4.8,5);fill(h,'#2a1a10',.6);X.restore()}break;
  case 7:case 8:case 12:{const k=b===8?(d?'#e8782a':c):b===12?(d?'#2a9d4a':c):c;const pts=b===12?[[CX,158],[CX+8,168],[CX+18,176],[CX+30,180]]:[[CX,158],[CX+10,164],[CX+16,154],[CX+18,140]];
    const r=b===8?[3,6,6.4,3.4]:b===12?[6,5,3.4,1.6]:[2.2,2,1.8,1.6];const p=A.tube(A.limb(pts.map(q=>[q[0],q[1]]),r));fill(p,k,1);if(b===8)el(pts[3][0],pts[3][1]-1,3.6,3.6,WH,.7);if(b===12)for(let i=0;i<3;i++){const q=pts[i+1],t=P();t.moveTo(q[0]-2,q[1]-2);t.lineTo(q[0],q[1]-6);t.lineTo(q[0]+2,q[1]-2);t.closePath();fill(t,'#ffe066',.5)}}break;
  case 9:{for(const s of[-1,1]){const p=P();p.roundRect(CX+s*7-4.6,122,9.2,24,4);fill(p,'#a8b0c0',1);el(CX+s*7,122.6,3.6,1.6,'#e8ecf4',.5);const f=P();f.moveTo(CX+s*7-3,146);f.lineTo(CX+s*7,156);f.lineTo(CX+s*7+3,146);f.closePath();fill(f,'#ff9a2a',.6);el(CX+s*7,148,1.2,2.6,'#ffe066',0)}}break;
  case 10:{const k=d?'#3a8a3a':c;const p=P();p.ellipse(CX,140,sw+3,22,0,0,7);fill(p,k,1);clip(p,()=>{X.strokeStyle=sd(k,-.35);X.lineWidth=.8;for(let i=-1;i<=1;i++){X.beginPath();X.ellipse(CX+i*10,140+(i?4:-4),5,5,0,0,7);X.stroke()}})}break;
  case 11:{X.save();X.translate(CX,136);X.rotate(.6);const p=P();p.rect(-2,-34,4,44);fill(p,'#d8dce8',1);const g=P();g.rect(-5,8,10,2.6);fill(g,G,.6);const h=P();h.rect(-1.5,10,3,9);fill(h,'#5a3a1e',.6);X.restore()}break;
  case 13:wing((s,m)=>{for(let i=0;i<4;i++){const p=P();p.ellipse(m(14+i*6),122+i*3,4,11-i,s*(-.9+i*.3),0,7);X.globalAlpha=.85;fill(p,['#fff6c8','#ffe89a','#ffd84a','#fffbe0'][i],.5);X.globalAlpha=1}});break;
  case 14:{X.save();X.translate(CX+6,136);X.rotate(.35);const p=P();p.roundRect(-4,-14,8,30,2);fill(p,'#8a5a2e',1);for(let i=0;i<3;i++){line([-2+i*2,-14,-2+i*2,-20],'#d8dce8',.7);el(-2+i*2,-21,1,1.6,i%2?WH:'#ff4d6d',.3)}X.restore()}break;
  case 16:wing((s,m)=>{for(let i=0;i<3;i++){line([m(6),130,m(34-i*3),108+i*14],'#8a92a4',2.4);el(m(34-i*3),108+i*14,1.6,1.6,'#4cc9f0',.5)}el(m(6),130,3,3,'#a8b0c0',.8)});break;
  }}
/* 背包的肩帶（軀幹圖層正面） */
function straps(b,c,V,R){X=A.getX();if(V)return;if(b===5||b===15||b===9){const k=b===15?'#a0703a':b===9?'#6a7080':c;for(const s of[-1,1])line([CX+s*(R.sw-5.6),121,CX+s*(R.sw-3.4),146],k,2.2)}
  if(b===6||b===11||b===14){line([CX-R.sw+4,121,CX+R.B.wa,150],'#5a3a1e',1.8)}if(b===4||b===17)el(CX,121,1.8,1.8,G,.6)}
/* ---------- 手持物（手持物圖層，拿在畫面右手） ---------- */
function handItem(h,x,y,V){X=A.getX();
  switch(h){
  case 1:line([x,y,x-2,y-40],'#d8dce8',1);el(x-2,y-48,7,8.4,'#ff4d6d',1);el(x-4.4,y-51,1.6,2.4,'rgba(255,255,255,.7)',0);break;
  case 2:{const p=P();p.moveTo(x-3,y-3);p.lineTo(x+3,y-3);p.lineTo(x,y+6);p.closePath();fill(p,'#d8a050',.8);el(x,y-6,3.8,3.6,'#ffc2d4',.8);el(x,y-10,3,2.8,'#fff6c8',.8)}break;
  case 3:line([x,y+4,x,y-16],'#2a1a20',1.4);star5(x,y-19,3.6,G,.6);break;
  case 4:{const p=P();p.rect(x-1.6,y-30,3.2,30);fill(p,'#c8a070',.8);const g=P();g.rect(x-4.4,y-2,8.8,2.4);fill(g,'#8a5a2e',.6);line([x,y+1,x,y+6],'#8a5a2e',2)}break;
  case 5:for(let i=0;i<5;i++)el(x-4+i*2,y-10-(i%2)*3,2.6,2.4,['#ff4d6d','#ffe066','#ff8fab','#c77dff','#fff'][i],.5);{const p=P();p.moveTo(x-5,y-8);p.lineTo(x+5,y-8);p.lineTo(x+1.4,y+4);p.lineTo(x-1.4,y+4);p.closePath();fill(p,'#8ac926',.7)}break;
  case 6:{const p=P();p.roundRect(x-2.6,y-9,5.2,10,1);fill(p,'#1e1e28',.8);const q=P();q.rect(x-2,y-8,4,7.6);X.fillStyle='#4cc9f0';X.fill(q)}break;
  case 7:{const p=P();p.moveTo(x-3.4,y-10);p.lineTo(x+3.4,y-10);p.lineTo(x+2.6,y+3);p.lineTo(x-2.6,y+3);p.closePath();fill(p,'#e8c8a0',.8);for(let i=0;i<4;i++)el(x-1.6+i*1.1,y+1-(i%2),.7,.7,'#3a2418',0);line([x+1,y-10,x+2,y-16],'#ff4d6d',1)}break;
  case 8:{line([x,y+3,x,y-24],'#5a3a1e',1.6);const p=P();p.moveTo(x-16,y-22);p.quadraticCurveTo(x,y-38,x+16,y-22);for(let i=0;i<=4;i++)p.quadraticCurveTo(x+16-i*8+4,y-25,x+16-(i+1)*8,y-22);p.closePath();fill(p,'#3a86ff',1);curve(x+1,y+3,x+1,y+6,x-2,y+5,'#5a3a1e',1)}break;
  case 9:line([x,y+3,x,y-10],'#f4f4f4',1.4);{X.save();X.translate(x,y-14);const p=P();p.arc(0,0,5,0,7);fill(p,'#ff8fab',.8);X.strokeStyle='#ffffff';X.lineWidth=1;X.beginPath();for(let i=0;i<24;i++){const a=i*.5,r=i*.2;i?X.lineTo(Math.cos(a)*r,Math.sin(a)*r):X.moveTo(0,0)}X.stroke();X.restore()}break;
  case 10:{const p=P();p.roundRect(x-5,y-7,10,12,1);fill(p,'#c1121f',.9);X.fillStyle='#fff6e0';X.fillRect(x+3.6,y-6,1,10);line([x-3,y-3,x+2,y-3],G,.6)}break;
  case 11:line([x,y+3,x,y-8],'#2a2230',1.6);el(x,y-10,2.6,3,'#8a92a4',.7);break;
  case 12:line([x,y+5,x,y-30],'#8a5a2e',1.6);{const p=P();p.moveTo(x,y-30);p.quadraticCurveTo(x+8,y-33,x+15,y-29);p.lineTo(x+15,y-19);p.quadraticCurveTo(x+8,y-23,x,y-20);p.closePath();fill(p,'#ff4d6d',.9);star5(x+7,y-25,2,'#fff',0)}break;
  case 13:line([x,y+2,x,y-10],'#5a3a1e',1.3);el(x,y-17,5.6,6.6,'#ff4d3a',1);line([x-4,y-17,x+4,y-17],'#ffd166',.5);el(x,y-17,1.6,2.4,'#ffe9a8',0);break;
  case 14:{const p=P();p.moveTo(x-8,y-12);p.lineTo(x+8,y-12);p.lineTo(x+8,y);p.quadraticCurveTo(x,y+12,x-8,y);p.closePath();fill(p,'#3a86ff',1);X.fillStyle=G;X.fillRect(x-1.4,y-10,2.8,16);X.fillRect(x-6,y-5,12,2.8)}break;
  case 15:line([x,y+4,x,y-14],'#8a5a2e',1.4);{const p=P();p.roundRect(x-4,y-22,8,9,1);fill(p,SV,.8)}break;
  case 16:{const p=P();p.arc(x,y-5,5.4,0,7);p.arc(x,y-5,2,0,7,true);fill(p,'#e0a050',.8);clip(p,()=>{X.fillStyle='#ff8fab';X.beginPath();X.arc(x,y-6.4,5.6,Math.PI,0);X.fill()});for(let i=0;i<5;i++)el(x-3+i*1.5,y-8-(i%2),.4,.8,['#4cc9f0','#ffe066','#fff'][i%3],0,i)}break;
  case 17:line([x,y+5,x+10,y-36],'#8a5a2e',1.6);line([x+10,y-36,x+12,y-18],'#d8dce8',.7);el(x+12,y-16,1.2,1.8,'#ff4d6d',.4);break;
  case 18:{const p=P();p.roundRect(x-8,y-6,14,6,2);fill(p,'#4cc9f0',.9);const t=P();t.roundRect(x-6,y-9,5,4,1);fill(t,'#ffd166',.6);const g=P();g.rect(x-1,y-1,3,6);fill(g,'#ff9a2a',.6)}break;
  case 19:line([x,y+8,x,y-30],'#6a4a8a',1.6);el(x,y-33,4,4,'#c77dff',.8);el(x-1,y-34,1.2,1.2,'#fff',0);break;
  case 20:{const k='#c8a070';el(x+2,y-4,5,5.6,k,.8);el(x+2,y-12,4,3.8,k,.8);el(x-1,y-15,1.4,1.4,k,.6);el(x+5,y-15,1.4,1.4,k,.6);el(x+.8,y-12.4,.5,.5,BL,0);el(x+3.2,y-12.4,.5,.5,BL,0);el(x+2,y-3,2.6,2.6,'#e8d0b0',0)}break;
  }}
/* ---------- 掛進引擎 ---------- */
A.extra=(R,a,T,V,L,pose)=>{const C=T.CLO;
  if(a.ht){L('head');hat(a.ht,a.htc===15?'#3a86ff':C[a.htc],V,a)}
  if(a.gl){L('head');glasses(a.gl,a.glc===4?'#3a3040':C[a.glc],V)}
  if(a.er)for(const s of[-1,1]){L('ear'+s);earring(a.er,s,a)}
  if(a.nk){L('torso');necklace(a.nk,a.nkc===5?'#c1121f':C[a.nkc],V,R)}
  if(a.bk){L('torso');straps(a.bk,C[a.bkc],V,R);L('bk',-13,.3);backItem(a.bk,C[a.bkc],V,R,a.bkc===5)}
  if(a.hd){const j=R.J[1],dx=j.W[0]-j.E[0],dy=j.W[1]-j.E[1],d=Math.hypot(dx,dy)||1;L('hd',j.z+4,.4);handItem(a.hd,j.W[0]+dx/d*2.8,j.W[1]+dy/d*2.8,V)}};
})();
