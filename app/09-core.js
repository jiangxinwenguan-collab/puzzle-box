/* ===== 背包戰鬥美術：道具圖示、英雄、魔物、區域背景 ===== */
const BO='#1a1020';
function bIconDraw(x,it){const s=it.s,c1=it.c,c2=it.c2;x.lineJoin='round';x.lineCap='round';
  const st=(lw)=>{x.lineWidth=lw||2.4;x.strokeStyle=BO;x.stroke()};
  const P=(pts,f,lw)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=f;x.fill();st(lw)};
  const C=(cx,cy,r,f,lw)=>{x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=f;x.fill();if(lw!==0)st(lw)};
  const E=(cx,cy,rx,ry,f,rot,lw)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,rot||0,0,7);x.fillStyle=f;x.fill();if(lw!==0)st(lw)};
  const R=(a,b,w,h,f,r,lw)=>{x.beginPath();x.roundRect(a,b,w,h,r||2);x.fillStyle=f;x.fill();if(lw!==0)st(lw)};
  const LG=(f,x0,y0,x1,y1)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,shade(f,.5));g.addColorStop(.45,f);g.addColorStop(1,shade(f,-.4));return g};
  const RG=(f,cx,cy,r)=>{const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,shade(f,.55));g.addColorStop(.6,f);g.addColorStop(1,shade(f,-.4));return g};
  const L=(pts,col,w)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.strokeStyle=col;x.lineWidth=w;x.stroke()};
  const HL=(pts)=>L(pts,'#ffffffaa',2);
  const star=(cx,cy,R1,f)=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?R1*.45:R1;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();x.fillStyle=f;x.fill();st(1.6)};
  const glow=(cx,cy,r,col)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col+'cc');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
  const wood='#8a5a3a',metal='#d8e2f0';
  switch(s){
  case'sword':P([[32,3],[37.5,10],[36.5,42],[27.5,42],[26.5,10]],LG(c1,26,0,38,0));L([[32,10],[32,38]],'#ffffff88',2);R(16,41,32,6,LG(c2,0,41,0,47),3);R(28.5,47,7,10,'#5a3420',2);L([[29,50],[35,52]],'#c0874a',1.5);L([[29,54],[35,56]],'#c0874a',1.5);C(32,60,4,RG(c2,32,60,4));
    if(it.burn&&it.fz)glow(32,20,16,'#ff7a3c');if(it.chill&&it.fz)glow(32,26,14,'#7fd8ff');break;
  case'dagger':P([[32,8],[38,16],[36.5,38],[27.5,38],[26,16]],LG(c1,26,0,38,0));HL([[30,16],[30,34]]);R(19,37,26,5,c2,2);R(28.5,42,7,12,'#3a2418',2);C(32,57,3.8,c2);if(it.poison)C(33,10,3,'#8be04e',0);if(it.ls)C(33,12,3,'#ff4d6d',0);break;
  case'axe':R(29,6,6,54,LG(wood,29,0,35,0),3);x.beginPath();x.moveTo(33,9);x.quadraticCurveTo(62,0,58,22);x.quadraticCurveTo(56,38,33,33);x.closePath();x.fillStyle=LG(c1,33,0,60,0);x.fill();st();L([[55,10],[54,30]],'#ffffffaa',2);P([[29,14],[15,16],[13,22],[29,26]],shade(c1,-.2));R(27,22,10,5,c2,2);break;
  case'hammer':R(29,22,6,40,LG(wood,29,0,35,0),3);R(8,5,48,22,LG(c1,0,5,0,27),5);R(17,5,5,22,c2,1);R(42,5,5,22,c2,1);HL([[12,9],[52,9]]);if(it.shock){L([[30,0],[26,8],[33,10],[28,18]],'#ffe14a',2.5)}break;
  case'spear':R(30,18,4,44,LG('#a0703f',30,0,34,0),2);P([[32,1],[40,15],[32,22],[24,15]],LG(c1,24,0,40,0));HL([[31,5],[29,14]]);P([[27,22],[37,22],[35,31],[29,31]],c2);if(it.dodge)L([[18,30],[12,40]],'#a6f0d8',2);break;
  case'scythe':L([[22,61],[38,5]],BO,8);L([[22,61],[38,5]],LG(wood,0,0,0,64),5);x.beginPath();x.moveTo(37,7);x.quadraticCurveTo(8,0,3,30);x.quadraticCurveTo(14,14,38,15);x.closePath();x.fillStyle=LG(c1,0,0,38,30);x.fill();st();L([[10,18],[30,8]],'#ffffffaa',1.8);if(it.ls)C(12,22,3,c2,0);break;
  case'bow':x.beginPath();x.moveTo(22,3);x.quadraticCurveTo(56,32,22,61);x.lineWidth=8;x.strokeStyle=BO;x.stroke();x.lineWidth=5;x.strokeStyle=LG(c1,0,0,0,64);x.stroke();L([[22,3],[22,61]],'#f0f0f0',1.4);L([[10,32],[50,32]],BO,3.5);L([[10,32],[50,32]],'#c0874a',1.8);P([[56,32],[47,27],[47,37]],c2,1.8);P([[8,28],[14,32],[8,36],[11,32]],'#ff5a6e',1.4);if(it.shock)L([[44,8],[38,16],[46,18],[40,26]],'#ffe14a',2.5);break;
  case'crossbow':R(27,14,10,47,LG(c1,27,0,37,0),3);x.beginPath();x.moveTo(5,26);x.quadraticCurveTo(32,4,59,26);x.lineWidth=7;x.strokeStyle=BO;x.stroke();x.lineWidth=4;x.strokeStyle=c2;x.stroke();L([[5,26],[32,30],[59,26]],'#eee',1.3);R(30.5,4,3,28,'#d8e2f0',1);P([[32,0],[36,7],[28,7]],'#d8e2f0',1.5);if(it.burn)glow(32,4,10,'#ff7a3c');break;
  case'staff':R(29.5,22,5,40,LG(c1,29,0,35,0),2);L([[27,24],[24,14]],BO,3);L([[37,24],[40,14]],BO,3);glow(32,14,18,c2);C(32,14,9,RG(c2,32,14,9));C(29,11,2.5,'#ffffffcc',0);if(it.star>=5)star(32,14,5,'#fff');break;
  case'wand':R(29.5,22,5,38,LG(c1,29,0,35,0),2);R(28.5,50,7,10,c2,2);glow(32,14,16,c2);star(32,14,11,c2);break;
  case'book':R(9,7,46,52,LG(c1,9,0,55,0),4);R(13,52,40,5,'#fff1d0',1,1.5);R(9,7,8,52,shade(c1,-.3),3);C(35,30,10,RG(c2,35,30,10));star(35,30,5,'#fff');R(48,9,6,6,c2,1,1.2);R(48,46,6,6,c2,1,1.2);break;
  case'gun':R(27,3,10,34,LG('#5a6a7a',27,0,37,0),2);R(25,3,14,5,c2,1);R(23,30,18,15,LG(c1,23,0,41,0),3);P([[26,44],[38,44],[42,60],[30,60]],shade(c1,-.15));C(32,37,3,c2);break;
  case'whip':x.beginPath();x.arc(32,26,16,0,Math.PI*1.7);x.lineWidth=7;x.strokeStyle=BO;x.stroke();x.lineWidth=4;x.strokeStyle=c1;x.stroke();x.beginPath();x.arc(32,26,9,Math.PI,Math.PI*2.6);x.lineWidth=6;x.strokeStyle=BO;x.stroke();x.lineWidth=3;x.strokeStyle=c1;x.stroke();R(27,42,10,18,LG(c2,27,0,37,0),3);if(it.regen)P([[40,14],[46,10],[44,17]],'#5ccf6a',1.2);break;
  case'claw':R(14,28,36,30,LG(c1,14,0,50,0),9);R(14,48,36,8,c2,3);[[20,28,16,4],[32,26,30,2],[44,28,46,4]].forEach(([a,b,cx,cy])=>P([[a-4,b+2],[cx,cy],[a+4,b+2]],LG(c2,0,0,0,30),1.8));break;
  case'boomerang':P([[8,14],[34,6],[58,16],[52,24],[34,16],[14,24]],LG(c1,0,6,0,24));P([[14,24],[24,22],[30,56],[22,58]],LG(c1,0,20,0,58));L([[22,12],[34,9]],c2,3);L([[22,32],[24,46]],c2,3);if(it.shock)L([[40,30],[46,38],[40,40],[48,50]],'#ffe14a',2.5);break;
  case'knives':for(let k=-1;k<=1;k++){x.save();x.translate(32,38);x.rotate(k*.45);P([[0,-32],[4,-24],[3,-6],[-3,-6],[-4,-24]],LG(c1,-4,0,4,0),1.8);R(-6,-6,12,4,c2,1,1.6);R(-2,-2,4,10,'#3a2418',1,1.6);x.restore()}if((it.hits||0)>=5)star(52,12,6,'#fff');break;
  case'bomb':C(30,38,19,RG(c1,30,38,19));C(23,30,4,'#ffffff55',0);R(34,13,12,9,'#7d93b0',2);x.beginPath();x.moveTo(40,13);x.quadraticCurveTo(46,3,54,6);x.lineWidth=3;x.strokeStyle='#c0874a';x.stroke();glow(55,6,10,c2);star(55,6,6,c2);if(it.chill)P([[24,40],[30,32],[36,40],[30,48]],'#bfefff',1.5);break;
  case'mace':R(29.5,26,5,34,LG(wood,29,0,35,0),2);for(let k=0;k<8;k++){const a=k*Math.PI/4;P([[32+Math.cos(a-.25)*10,16+Math.sin(a-.25)*10],[32+Math.cos(a)*17,16+Math.sin(a)*17],[32+Math.cos(a+.25)*10,16+Math.sin(a+.25)*10]],c2,1.6)}C(32,16,11,RG(c1,32,16,11));if(it.heal)glow(32,16,20,'#fff1b0');break;
  case'sling':x.beginPath();x.moveTo(14,6);x.quadraticCurveTo(20,40,30,48);x.moveTo(50,6);x.quadraticCurveTo(44,40,34,48);x.lineWidth=4;x.strokeStyle=BO;x.stroke();x.lineWidth=2;x.strokeStyle=c1;x.stroke();E(32,50,10,7,c1);C(32,46,6,RG(c2,32,46,6));break;
  case'torch':R(28,30,8,31,LG(c2,28,0,36,0),2);R(26,28,12,7,'#5a3420',2);glow(32,16,22,'#ff9a3c');x.beginPath();x.moveTo(32,1);x.quadraticCurveTo(46,16,40,26);x.quadraticCurveTo(32,32,24,26);x.quadraticCurveTo(18,16,32,1);x.fillStyle=LG(c1,0,2,0,30);x.fill();st(2);x.beginPath();x.moveTo(32,12);x.quadraticCurveTo(38,20,35,25);x.quadraticCurveTo(32,28,29,25);x.quadraticCurveTo(26,20,32,12);x.fillStyle='#fff3b0';x.fill();break;
  case'icicle':P([[20,6],[44,6],[34,60],[30,60]],LG(c1,20,0,44,0));P([[10,8],[22,8],[15,36]],LG(c2,10,0,22,0),1.8);P([[42,8],[54,8],[48,32]],LG(c2,42,0,54,0),1.8);HL([[28,10],[31,48]]);break;
  case'blowgun':R(28.5,3,7,58,LG(c1,28,0,36,0),3);[12,30,48].forEach(v=>R(27,v,10,4,c2,1,1.5));P([[32,0],[35,-1],[34,6]],c2,1);break;
  case'bell':R(29,2,6,10,'#a0703f',2);x.beginPath();x.moveTo(14,48);x.quadraticCurveTo(14,12,32,10);x.quadraticCurveTo(50,12,50,48);x.lineTo(54,52);x.lineTo(10,52);x.closePath();x.fillStyle=LG(c1,10,0,54,0);x.fill();st();C(32,55,5,c2);HL([[22,20],[20,42]]);L([[50,6],[44,14],[52,16],[46,24]],'#ffe14a',2.4);break;
  case'wolf':P([[14,10],[24,22],[12,28]],c1);P([[50,10],[40,22],[52,28]],c1);P([[17,15],[22,22],[15,25]],'#f0a0a0',0);P([[47,15],[42,22],[49,25]],'#f0a0a0',0);C(32,32,19,RG(c1,32,32,19));E(32,42,11,8,c2);C(32,37,3.5,BO,0);C(24,29,4,'#fff',0);C(40,29,4,'#fff',0);C(24.5,29.5,2.4,'#3ad0ff',0);C(40.5,29.5,2.4,'#3ad0ff',0);L([[29,46],[32,48],[35,46]],BO,1.6);if(it.ls)P([[27,47],[29,52],[30,47]],'#fff',1);break;
  case'frog':E(32,40,22,16,RG(c1,32,40,22));C(20,24,8,RG(c1,20,24,8));C(44,24,8,RG(c1,44,24,8));C(20,23,4.5,'#fff',0);C(44,23,4.5,'#fff',0);C(20,23,2.6,BO,0);C(44,23,2.6,BO,0);[[24,40],[38,46],[42,36]].forEach(([a,b])=>C(a,b,3.4,c2,0));x.beginPath();x.moveTo(18,36);x.quadraticCurveTo(32,46,46,36);x.lineWidth=2;x.strokeStyle=BO;x.stroke();break;
  case'spore':R(26,34,12,22,LG(c2,26,0,38,0),4);x.beginPath();x.moveTo(8,36);x.quadraticCurveTo(8,8,32,8);x.quadraticCurveTo(56,8,56,36);x.closePath();x.fillStyle=LG(c1,0,8,0,36);x.fill();st();[[20,22,4],[34,16,3],[44,26,4],[28,30,2.5]].forEach(([a,b,r])=>C(a,b,r,'#ffffffcc',0));[[10,48],[54,46],[48,58],[14,58]].forEach(([a,b])=>C(a,b,2.2,'#c98ad8',0));break;
  case'bird':E(34,36,16,12,RG(c1,34,36,16));x.beginPath();x.moveTo(30,30);x.quadraticCurveTo(52,8,60,20);x.quadraticCurveTo(50,30,40,38);x.closePath();x.fillStyle=shade(c1,-.2);x.fill();st();E(32,42,8,6,c2,0,0);C(20,28,10,RG(c1,20,28,10));P([[11,28],[4,32],[11,33]],'#ffd166',1.6);C(18,26,2.6,'#fff',0);C(17.5,26,1.6,BO,0);L([[30,48],[28,56]],BO,2.2);L([[38,48],[40,56]],BO,2.2);if(it.id==='mhk')C(36,34,5,'#ffd166');break;
  case'bug':for(let k=0;k<3;k++){L([[22,30+k*8],[10,26+k*10]],BO,2.4);L([[42,30+k*8],[54,26+k*10]],BO,2.4)}E(32,38,16,20,LG(c1,16,0,48,0));L([[32,20],[32,58]],BO,2);C(32,16,8,RG(shade(c1,-.3),32,16,8));C(28,14,2,c2,0);C(36,14,2,c2,0);C(32,40,6,c2,1.6);HL([[24,28],[24,44]]);break;
  case'fairy':glow(32,32,28,c2);E(20,26,10,14,c2+'aa',-.5,1.4);E(44,26,10,14,c2+'aa',.5,1.4);E(22,42,7,9,c2+'88',.4,1.2);E(42,42,7,9,c2+'88',-.4,1.2);E(32,40,6,10,RG(c1,32,40,8));C(32,24,8,RG('#fde6d0',32,24,8));R(26,16,12,4,'#ffe8a0',2,0);C(29,24,1.4,BO,0);C(35,24,1.4,BO,0);star(48,10,5,'#fff');break;
  case'dragon':x.beginPath();x.moveTo(40,30);x.quadraticCurveTo(62,8,60,30);x.quadraticCurveTo(54,26,48,36);x.closePath();x.fillStyle=shade(c1,-.25);x.fill();st();C(30,40,17,RG(c1,30,40,17));E(30,46,10,8,c2,0,0);C(24,22,13,RG(c1,24,22,13));P([[16,12],[12,2],[20,9]],c2,1.6);P([[30,10],[32,0],[34,11]],c2,1.6);E(14,26,7,5,shade(c1,.2));C(22,19,3.5,'#fff',0);C(21,19,2,BO,0);C(11,25,1.2,BO,0);if(it.poison){glow(6,32,10,'#8be04e')}else glow(6,32,10,'#ff7a3c');P([[42,54],[54,58],[46,48]],c1);if(it.R>=5)P([[18,8],[22,2],[26,8],[30,2],[34,8]],'#ffd166',1.4);break;
  case'shield':x.beginPath();x.moveTo(32,3);x.lineTo(56,11);x.quadraticCurveTo(56,44,32,61);x.quadraticCurveTo(8,44,8,11);x.closePath();x.fillStyle=LG(c1,8,0,56,0);x.fill();st();x.beginPath();x.moveTo(32,10);x.lineTo(49,16);x.quadraticCurveTo(49,42,32,54);x.quadraticCurveTo(15,42,15,16);x.closePath();x.lineWidth=3;x.strokeStyle=c2;x.stroke();star(32,30,9,c2);if(it.fsh)P([[26,22],[32,14],[38,22],[32,30]],'#bfefff',1.4);break;
  case'tshield':R(10,3,44,58,LG(c1,10,0,54,0),8);R(29,8,6,48,c2,1,1.5);R(15,25,34,6,c2,1,1.5);[[15,8],[49,8],[15,56],[49,56]].forEach(([a,b])=>C(a,b,2.5,'#e8f1ff',1.2));HL([[14,12],[14,50]]);break;
  case'helmet':x.beginPath();x.moveTo(10,50);x.quadraticCurveTo(8,12,32,10);x.quadraticCurveTo(56,12,54,50);x.closePath();x.fillStyle=LG(c1,8,0,56,0);x.fill();st();R(16,30,32,6,BO,2,0);R(29,14,6,40,shade(c1,-.2),2,1.6);x.beginPath();x.moveTo(32,10);x.quadraticCurveTo(46,-2,58,8);x.quadraticCurveTo(46,6,34,14);x.closePath();x.fillStyle=c2;x.fill();st(1.6);break;
  case'armor':x.beginPath();x.moveTo(14,8);x.lineTo(24,4);x.quadraticCurveTo(32,12,40,4);x.lineTo(50,8);x.lineTo(58,22);x.lineTo(48,26);x.lineTo(48,58);x.lineTo(16,58);x.lineTo(16,26);x.lineTo(6,22);x.closePath();x.fillStyle=LG(c1,6,0,58,0);x.fill();st();L([[20,36],[44,36]],c2,2.5);L([[20,46],[44,46]],c2,2.5);C(32,24,4,c2);if(it.regen)P([[38,12],[46,8],[44,16]],'#5ccf6a',1.2);break;
  case'boots':x.beginPath();x.moveTo(20,6);x.lineTo(40,6);x.lineTo(40,40);x.lineTo(56,46);x.quadraticCurveTo(58,58,50,58);x.lineTo(16,58);x.closePath();x.fillStyle=LG(c2,16,0,58,0);x.fill();st();R(18,6,24,8,c1,2);P([[42,14],[58,8],[52,18],[60,18],[48,26]],c1,1.6);break;
  case'potion':R(26,2,12,8,'#a0703f',2);x.beginPath();x.moveTo(27,10);x.lineTo(37,10);x.lineTo(37,20);x.quadraticCurveTo(54,26,52,42);x.quadraticCurveTo(48,60,32,60);x.quadraticCurveTo(16,60,12,42);x.quadraticCurveTo(10,26,27,20);x.closePath();x.fillStyle='#e8f6ff';x.fill();st();x.save();x.clip();x.fillStyle=LG(c1,0,30,0,60);x.fillRect(8,32,48,30);x.fillStyle='#ffffff99';x.beginPath();x.arc(24,42,3,0,7);x.arc(38,48,2,0,7);x.fill();x.restore();HL([[18,32],[18,44]]);if(it.R>=4)star(46,14,6,'#fff');break;
  case'flask':R(27,2,10,7,c2,2);x.beginPath();x.moveTo(27,9);x.lineTo(37,9);x.lineTo(37,22);x.lineTo(48,32);x.lineTo(48,58);x.lineTo(16,58);x.lineTo(16,32);x.lineTo(27,22);x.closePath();x.fillStyle='#e8f6ff';x.fill();st();x.save();x.clip();x.fillStyle=LG(c1,0,30,0,60);x.fillRect(14,30,36,30);x.restore();HL([[20,36],[20,52]]);if(it.id==='hwt')star(32,44,6,'#fff');break;
  case'grail':x.beginPath();x.moveTo(12,8);x.lineTo(52,8);x.quadraticCurveTo(52,32,34,34);x.lineTo(34,48);x.lineTo(46,56);x.lineTo(18,56);x.lineTo(30,48);x.lineTo(30,34);x.quadraticCurveTo(12,32,12,8);x.closePath();x.fillStyle=LG(c1,12,0,52,0);x.fill();st();E(32,10,19,4,c2,0,1.5);C(32,22,4,'#3ad0ff',1.4);break;
  case'bread':E(32,36,26,18,RG(c1,32,32,26));[[18,30,26,40],[28,26,36,40],[38,26,46,38]].forEach(([a,b,cc,d])=>L([[a,b],[cc,d]],shade(c1,-.35),2.5));HL([[16,26],[30,20]]);break;
  case'whet':x.save();x.translate(32,34);x.rotate(-.35);R(-24,-10,48,20,LG(c1,0,-10,0,10),4);L([[-20,-5],[20,-5]],'#ffffffaa',2);x.restore();star(50,12,7,'#fff');break;
  case'gear':x.beginPath();for(let k=0;k<20;k++){const a=k*Math.PI/10,r=k%2?18:24;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.closePath();x.fillStyle=LG(c1,8,0,56,0);x.fill();st();C(32,32,8,c2);C(32,32,3.5,BO,0);break;
  case'ember':glow(32,36,26,'#ff9a3c');x.beginPath();x.moveTo(32,2);x.quadraticCurveTo(54,26,48,44);x.quadraticCurveTo(42,60,32,60);x.quadraticCurveTo(18,60,16,44);x.quadraticCurveTo(14,28,26,20);x.quadraticCurveTo(26,30,32,30);x.quadraticCurveTo(28,14,32,2);x.fillStyle=LG(c1,0,0,0,60);x.fill();st();x.beginPath();x.moveTo(32,28);x.quadraticCurveTo(44,42,38,52);x.quadraticCurveTo(32,58,26,52);x.quadraticCurveTo(22,42,32,28);x.fillStyle=c2;x.fill();C(32,50,3,'#fff',0);break;
  case'crystal':P([[26,60],[20,22],[28,6],[36,22],[34,60]],LG(c1,20,0,36,0));P([[12,60],[8,36],[14,26],[22,38],[22,60]],LG(c2,8,0,22,0),1.8);P([[38,60],[40,32],[48,22],[56,34],[52,60]],LG(c2,40,0,56,0),1.8);HL([[25,20],[27,50]]);break;
  case'tstone':P([[10,44],[14,20],[30,8],[50,14],[56,36],[44,56],[20,56]],LG(c1,10,0,56,0));L([[36,10],[26,30],[38,30],[28,52]],BO,6);L([[36,10],[26,30],[38,30],[28,52]],c2,3);glow(32,30,16,c2);break;
  case'sac':x.beginPath();x.moveTo(32,6);x.quadraticCurveTo(58,30,50,48);x.quadraticCurveTo(42,62,32,60);x.quadraticCurveTo(22,62,14,48);x.quadraticCurveTo(6,30,32,6);x.fillStyle=RG(c1,30,38,26);x.fill();st();L([[22,34],[28,44],[24,52]],c2,2);L([[40,30],[36,42],[42,50]],c2,2);C(26,30,3,'#ffffffaa',0);R(28,2,8,6,c2,2,1.4);break;
  case'cape':x.beginPath();x.moveTo(20,6);x.lineTo(44,6);x.quadraticCurveTo(60,40,56,60);x.quadraticCurveTo(44,54,32,60);x.quadraticCurveTo(20,54,8,60);x.quadraticCurveTo(4,40,20,6);x.closePath();x.fillStyle=LG(c1,4,0,60,0);x.fill();st();x.beginPath();x.moveTo(24,10);x.quadraticCurveTo(32,30,40,10);x.lineWidth=3;x.strokeStyle=c2;x.stroke();C(32,9,4,c2);break;
  case'seed':x.beginPath();x.moveTo(18,26);x.quadraticCurveTo(8,58,32,60);x.quadraticCurveTo(56,58,46,26);x.closePath();x.fillStyle=LG(c1,10,0,56,0);x.fill();st();R(20,22,24,6,shade(c1,-.3),3);L([[32,22],[32,10]],'#3a7a3a',3);E(25,10,7,4,c2,-.4);E(39,8,7,4,c2,.4);break;
  case'jar':R(18,8,28,8,c2,2);x.beginPath();x.roundRect(12,14,40,46,10);x.fillStyle='#e8f6ff99';x.fill();st();x.save();x.clip();x.fillStyle=LG(c1,0,30,0,60);x.fillRect(12,30,40,30);x.restore();star(24,42,5,'#fff');star(40,48,4,c2);star(34,36,3,'#fff');break;
  case'pouch':x.beginPath();x.moveTo(22,18);x.quadraticCurveTo(4,60,32,60);x.quadraticCurveTo(60,60,42,18);x.closePath();x.fillStyle=LG(c1,10,0,56,0);x.fill();st();P([[22,18],[16,8],[32,14],[48,8],[42,18]],shade(c1,-.2),1.8);L([[22,20],[42,20]],c2,3);C(32,42,8,c2);x.font='900 11px sans-serif';x.fillStyle=BO;x.textAlign='center';x.textBaseline='middle';x.fillText('$',32,42);if(it.R>=5){C(14,54,5,c2);C(52,52,5,c2)}break;
  case'coin':C(32,32,22,RG(c1,32,32,22));C(32,32,15,'#0000',0);x.beginPath();x.arc(32,32,15,0,7);x.lineWidth=2.5;x.strokeStyle=c2;x.stroke();P([[24,36],[24,26],[28,30],[32,24],[36,30],[40,26],[40,36]],c2,1.6);break;
  case'hourglass':R(12,3,40,7,LG(c1,0,3,0,10),2);R(12,54,40,7,LG(c1,0,54,0,61),2);x.beginPath();x.moveTo(18,10);x.lineTo(46,10);x.quadraticCurveTo(44,26,34,32);x.quadraticCurveTo(44,38,46,54);x.lineTo(18,54);x.quadraticCurveTo(20,38,30,32);x.quadraticCurveTo(20,26,18,10);x.closePath();x.fillStyle='#e8f6ff88';x.fill();st();P([[22,54],[42,54],[32,42]],c2,0);P([[24,16],[40,16],[32,28]],c2,0);L([[32,30],[32,44]],c2,1.5);break;
  case'lantern':R(28,2,8,6,c2,2);R(16,8,32,6,c2,2);glow(32,32,26,'#ffd166');R(18,14,28,36,'#fff3b066',4);L([[22,14],[22,50]],c2,2.5);L([[42,14],[42,50]],c2,2.5);x.beginPath();x.moveTo(32,22);x.quadraticCurveTo(40,32,32,42);x.quadraticCurveTo(24,32,32,22);x.fillStyle='#ff9a3c';x.fill();R(14,50,36,8,c2,2);break;
  case'amulet':x.beginPath();x.arc(32,22,18,Math.PI,0);x.lineWidth=2.5;x.strokeStyle='#c98a0a';x.stroke();x.beginPath();x.moveTo(32,58);x.bezierCurveTo(8,42,14,22,32,32);x.bezierCurveTo(50,22,56,42,32,58);x.fillStyle=RG(c2,30,40,18);x.fill();st();C(32,40,5,c1);break;
  case'drum':E(32,46,24,10,shade(c1,-.25));R(8,22,48,24,LG(c1,8,0,56,0),2,0);L([[8,22],[8,46]],BO,2.4);L([[56,22],[56,46]],BO,2.4);E(32,22,24,9,'#f0e0c0');for(let k=0;k<6;k++)L([[12+k*8,28],[16+k*8,42]],c2,2);L([[16,4],[28,18]],BO,4);L([[48,4],[36,18]],BO,4);C(16,4,3,c2,1.4);C(48,4,3,c2,1.4);break;
  case'ingot':P([[14,26],[50,26],[58,46],[6,46]],LG(c1,6,0,58,0));P([[14,26],[50,26],[44,18],[20,18]],shade(c1,.35),1.8);HL([[16,30],[40,30]]);break;
  case'meat':L([[48,12],[16,52]],'#f0e0c0',9);L([[48,12],[16,52]],BO,1);C(50,9,5,'#f0e0c0');C(54,13,5,'#f0e0c0');E(28,36,18,14,RG(c1,28,36,18),-.8);E(24,32,6,4,'#ffffff44',-.8,0);break;
  case'feather':x.beginPath();x.moveTo(50,4);x.quadraticCurveTo(62,24,30,50);x.lineTo(16,58);x.quadraticCurveTo(14,30,50,4);x.closePath();x.fillStyle=LG(c1,14,0,60,0);x.fill();st();L([[50,6],[12,60]],c2,2.5);for(let k=0;k<5;k++)L([[44-k*6,14+k*8],[50-k*6,20+k*8]],shade(c1,-.25),1.4);if(it.revive)glow(32,32,26,'#ff9a3c');break;
  case'gem':{const r1=22,cx=32,cy=32;P([[cx,cy-r1],[cx+r1*.85,cy-r1*.25],[cx+r1*.5,cy+r1*.9],[cx-r1*.5,cy+r1*.9],[cx-r1*.85,cy-r1*.25]],c1);P([[cx,cy-r1],[cx+r1*.85,cy-r1*.25],[cx,cy]],shade(c1,.35),1.2);P([[cx,cy-r1],[cx-r1*.85,cy-r1*.25],[cx,cy]],shade(c1,.6),1.2);P([[cx,cy],[cx+r1*.5,cy+r1*.9],[cx-r1*.5,cy+r1*.9]],shade(c1,-.25),1.2);star(48,12,5,'#fff');break}
  case'skull':x.beginPath();x.moveTo(12,32);x.quadraticCurveTo(10,6,32,6);x.quadraticCurveTo(54,6,52,32);x.quadraticCurveTo(52,42,44,44);x.lineTo(44,56);x.lineTo(20,56);x.lineTo(20,44);x.quadraticCurveTo(12,42,12,32);x.closePath();x.fillStyle=LG(c1,10,0,54,0);x.fill();st();E(23,30,6,7,BO,0,0);E(41,30,6,7,BO,0,0);C(23,31,2.5,c2==='#3a2a4a'?'#a77bff':c2,0);C(41,31,2.5,c2==='#3a2a4a'?'#a77bff':c2,0);P([[32,36],[35,42],[29,42]],BO,0);[25,30,35,40].forEach(v=>L([[v,48],[v,56]],BO,1.6));break;
  case'totem':R(18,14,28,46,LG(c1,18,0,46,0),3);P([[6,10],[18,18],[18,24],[4,18]],c2,1.6);P([[58,10],[46,18],[46,24],[60,18]],c2,1.6);R(16,4,32,12,shade(c1,-.2),3);C(25,26,4,'#ffd166');C(39,26,4,'#ffd166');R(24,36,16,6,BO,2,0);L([[20,50],[44,50]],c2,2.5);break;
  case'key':C(32,14,10,'#0000');x.beginPath();x.arc(22,14,9,0,7);x.arc(42,14,9,0,7);x.lineWidth=6;x.strokeStyle=BO;x.stroke();x.lineWidth=3.5;x.strokeStyle=c1;x.stroke();R(29,20,6,40,LG(c1,29,0,35,0),2);R(35,44,10,5,c1,1,1.6);R(35,52,8,5,c1,1,1.6);C(32,20,4,c2);break;
  case'abacus':R(10,3,44,58,LG(c1,10,0,54,0),4);R(15,8,34,48,'#2a1a10',2,1.5);for(let k=0;k<5;k++){const yy=13+k*9.5;L([[15,yy],[49,yy]],'#c0874a',1.5);for(let q=0;q<3;q++)E(20+q*6+(k%2)*12,yy,3,3.4,c2,0,1.2)}break;
  case'trident':R(30,20,4,42,LG('#a0703f',30,0,34,0),2);R(16,18,32,6,LG(c1,0,18,0,24),2);[16,30,44].forEach(v=>P([[v,20],[v+2,2],[v+4,20]],LG(c1,v,0,v+4,0),1.8));if(it.shock)L([[52,24],[46,32],[54,34],[48,44]],c2,2.4);if(it.chill)glow(32,10,14,'#bfefff');break;
  case'flail':R(29,36,6,26,LG('#8a5a3a',29,0,35,0),2);for(let k=0;k<4;k++)E(32-k*3,32-k*5,3,2.2,'#9aa4b4',0,1.4);for(let k=0;k<8;k++){const a=k*Math.PI/4;P([[22+Math.cos(a-.3)*9,14+Math.sin(a-.3)*9],[22+Math.cos(a)*15,14+Math.sin(a)*15],[22+Math.cos(a+.3)*9,14+Math.sin(a+.3)*9]],'#d8e2f0',1.4)}C(22,14,10,RG(c1,22,14,10));if(it.shock)L([[40,4],[36,12],[44,14],[38,22]],c2,2.4);break;
  default:C(32,32,18,c1)}
}
const bIconSpr=it=>SOLID.on()?RLF.one('bgi|'+it.id,176,c=>{c.scale(2.75,2.75);bIconDraw(c,it)},{r:.06,rf:.042}).im:spr('bgi|'+it.id,64,64,x=>bIconDraw(x,it));
/* 畫在格子裡：直的道具直放，橫的轉 90 度 */
function bDrawItem(c,it,x,y,w,h,o){if(SOLID.on())return GX13.bitem(c,it,x,y,w,h,o||{});o=o||{};const R=it.R,rc=['#000','#8a96a8','#4cc9f0','#b388ff','#ffb347','#ff5aa8'][R];
  c.save();c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,9);const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,shade(it.c,-.25)+'ee');g.addColorStop(1,shade(it.c,-.6)+'ee');c.fillStyle=g;c.fill();c.lineWidth=R>=4?3:2;c.strokeStyle=rc;c.stroke();
  c.clip();c.fillStyle='#ffffff18';c.fillRect(x,y,w,h*.35);c.restore();
  if(o.glow)SP.glow(c,x+w/2,y+h/2,Math.max(w,h)*.7,o.glow,.45);
  const b=bIconSpr(it),hor=it.w>it.h;const L=Math.max(w,h)*.92,S=Math.min(w,h)*.92,sz=Math.min(L,S*(it.w===it.h?1:2.2));
  c.save();c.translate(x+w/2,y+h/2);if(hor)c.rotate(Math.PI/2);if(o.stone)c.globalAlpha=.45;const k=it.w===it.h?Math.min(w,h)*.86:Math.min(L*.95,S*1.6);c.beginPath();c.rect(-(hor?h:w)/2+3,-(hor?w:h)/2+3,(hor?h:w)-6,(hor?w:h)-6);c.clip();c.drawImage(b,-k/2,-k/2,k,k);c.restore();
  if(o.lv>1){c.save();c.font='900 12px -apple-system,sans-serif';c.textAlign='left';c.textBaseline='top';c.lineWidth=3;c.strokeStyle=BO;const s='★'.repeat(o.lv-1);c.strokeText(s,x+6,y+5);c.fillStyle='#ffd166';c.fillText(s,x+6,y+5);c.restore()}
  if(o.stone){c.save();c.globalAlpha=.55;c.fillStyle='#9aa4b4';c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,9);c.fill();c.restore();D.tx(c,'石化',x+w/2,y+h/2,12,'#fff')}
  if(o.sil){c.save();c.globalAlpha=.75;c.fillStyle='#000';c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,9);c.fill();c.restore();D.tx(c,'封印',x+w/2,y+h/2,12,'#a77bff')}
}
/* 英雄（面向右）：x,y 腳底，s 比例 */
function bHero(c,h,x,y,s,t,o){if(SOLID.on())return GX13.bhero(c,h,x,y,s,t,o||{});o=o||{};const [cA,cB,cC]=h.col,sk=h.skin;c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineCap='round';
  const bob=Math.sin(t*3)*1.2,lunge=o.lunge||0;SP.shadow(c,0,0,22,5,.4);c.translate(lunge,0);
  const ol=(lw)=>{c.lineWidth=lw||2.2;c.strokeStyle=BO;c.stroke()};
  const G=(f,a,b,cc,d)=>{const g=c.createLinearGradient(a,b,cc,d);g.addColorStop(0,shade(f,.3));g.addColorStop(1,shade(f,-.35));return g};
  /* 披風 */const sw=Math.sin(t*2.2)*3;c.beginPath();c.moveTo(-8,-46+bob);c.quadraticCurveTo(-26-sw,-26,-22-sw,-4);c.lineTo(-4,-8);c.closePath();c.fillStyle=G(shade(cA,-.25),-24,-40,0,0);c.fill();ol();
  /* 腿與靴 */[[-7,0],[5,0]].forEach(([a],i)=>{const st=o.walk?Math.sin(t*10+i*3)*3:0;c.beginPath();c.roundRect(a-1+st,-20,8,14,3);c.fillStyle=shade(cA,-.45);c.fill();ol();c.beginPath();c.roundRect(a-3+st,-9,12,9,[4,6,2,2]);c.fillStyle='#5a3420';c.fill();ol();c.fillStyle='#ffffff33';c.fillRect(a-1+st,-8,8,2)});
  /* 身體 */c.translate(0,bob);c.beginPath();c.moveTo(-12,-44);c.lineTo(12,-44);c.lineTo(14,-18);c.lineTo(-14,-18);c.closePath();c.fillStyle=G(cA,-14,-44,14,-18);c.fill();ol();
  c.beginPath();c.moveTo(-9,-42);c.lineTo(9,-42);c.lineTo(8,-28);c.quadraticCurveTo(0,-24,-8,-28);c.closePath();c.fillStyle=G(cB,-9,-42,9,-26);c.fill();ol(1.6);
  c.beginPath();c.roundRect(-14,-24,28,6,2);c.fillStyle='#3a2418';c.fill();ol(1.6);c.beginPath();c.roundRect(-4,-25,8,8,2);c.fillStyle=cC;c.fill();ol(1.4);
  /* 後手 */c.beginPath();c.roundRect(-17,-42,7,18,4);c.fillStyle=shade(cA,-.2);c.fill();ol();c.beginPath();c.arc(-13.5,-23,4,0,7);c.fillStyle=sk;c.fill();ol(1.6);
  /* 頭 */const hy=-58;
  if(h.hs==='long'||h.hat==='veil'){c.beginPath();c.moveTo(-15,hy-4);c.quadraticCurveTo(-20,hy+16,-12,hy+22);c.lineTo(12,hy+22);c.quadraticCurveTo(20,hy+16,15,hy-4);c.closePath();c.fillStyle=h.hat==='veil'?'#f0f0f8':shade(h.hair,-.15);c.fill();ol()}
  if(h.hs==='pony'){c.beginPath();c.moveTo(-12,hy-6);c.quadraticCurveTo(-30,hy+2-sw,-24,hy+18);c.quadraticCurveTo(-18,hy+6,-10,hy+2);c.closePath();c.fillStyle=h.hair;c.fill();ol()}
  c.beginPath();c.arc(0,hy,15,0,7);const fg=c.createRadialGradient(-4,hy-5,2,0,hy,16);fg.addColorStop(0,shade(sk,.25));fg.addColorStop(1,shade(sk,-.12));c.fillStyle=fg;c.fill();ol();
  /* 臉 */c.fillStyle='#ff9aa855';c.beginPath();c.ellipse(-2,hy+6,3,2,0,0,7);c.ellipse(11,hy+6,3,2,0,0,7);c.fill();
  [[1,hy+1],[9,hy+1]].forEach(([a,b])=>{c.beginPath();c.ellipse(a,b,2.6,3.4,0,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(a+.8,b+.4,2,0,7);c.fillStyle=h.hat==='hood'?'#a77bff':h.hat==='witch'?'#3a8ad8':'#3a2418';c.fill();c.beginPath();c.arc(a+1.4,b-.6,.8,0,7);c.fillStyle='#fff';c.fill()});
  c.beginPath();c.moveTo(4,hy+8);c.quadraticCurveTo(6,hy+10,8,hy+8);c.lineWidth=1.4;c.strokeStyle=BO;c.stroke();
  /* 頭髮 */c.fillStyle=h.hair;c.beginPath();
  if(h.hs==='spike'){c.moveTo(-15,hy);for(let k=0;k<7;k++){const a=Math.PI+k*Math.PI/6;c.lineTo(Math.cos(a)*15,hy+Math.sin(a)*15);c.lineTo(Math.cos(a+Math.PI/12)*22,hy+Math.sin(a+Math.PI/12)*22-2)}c.lineTo(15,hy);c.quadraticCurveTo(4,hy-8,-15,hy)}
  else{c.moveTo(-16,hy+2);c.quadraticCurveTo(-18,hy-18,0,hy-17);c.quadraticCurveTo(18,hy-18,16,hy-2);c.quadraticCurveTo(8,hy-10,2,hy-6);c.quadraticCurveTo(-4,hy-12,-8,hy-6);c.quadraticCurveTo(-12,hy-4,-16,hy+2)}
  c.closePath();c.fill();ol(1.8);c.fillStyle='#ffffff40';c.beginPath();c.ellipse(-4,hy-12,6,2,-.3,0,7);c.fill();
  /* 帽子 */
  if(h.hat==='helm'){c.beginPath();c.moveTo(-17,hy-2);c.quadraticCurveTo(-17,hy-20,0,hy-20);c.quadraticCurveTo(17,hy-20,17,hy-2);c.lineTo(10,hy-4);c.lineTo(-10,hy-4);c.closePath();c.fillStyle=G(cB,-17,hy-20,17,hy);c.fill();ol();c.beginPath();c.moveTo(-2,hy-20);c.quadraticCurveTo(-16-sw,hy-34,-24-sw,hy-22);c.quadraticCurveTo(-12,hy-26,-2,hy-16);c.closePath();c.fillStyle=cA;c.fill();ol(1.6)}
  if(h.hat==='witch'){c.beginPath();c.moveTo(-22,hy-6);c.quadraticCurveTo(0,hy-14,22,hy-6);c.lineTo(16,hy-12);c.quadraticCurveTo(6,hy-30,-6-sw,hy-42);c.quadraticCurveTo(-8,hy-24,-14,hy-12);c.closePath();c.fillStyle=G(cA,-20,hy-40,20,hy);c.fill();ol();c.beginPath();c.moveTo(-15,hy-11);c.quadraticCurveTo(0,hy-16,16,hy-11);c.lineWidth=4;c.strokeStyle=cC;c.stroke();SP.star(c,6,hy-22,4,cC)}
  if(h.hat==='hood'){c.beginPath();c.moveTo(-18,hy+6);c.quadraticCurveTo(-22,hy-22,2,hy-22);c.quadraticCurveTo(22,hy-20,18,hy-4);c.quadraticCurveTo(10,hy-12,-2,hy-10);c.quadraticCurveTo(-12,hy-6,-12,hy+10);c.closePath();c.fillStyle=G(cA,-20,hy-20,20,hy);c.fill();ol();c.beginPath();c.moveTo(-2,hy+10);c.lineTo(14,hy+10);c.lineTo(12,hy+14);c.lineTo(0,hy+14);c.closePath();c.fillStyle=shade(cA,-.2);c.fill()}
  if(h.hat==='leaf'){c.beginPath();c.moveTo(-15,hy-6);c.quadraticCurveTo(0,hy-12,15,hy-6);c.lineWidth=4;c.strokeStyle=cA;c.stroke();c.beginPath();c.ellipse(-14,hy-12,7,3,-.8,0,7);c.fillStyle='#5ccf6a';c.fill();ol(1.4);c.beginPath();c.ellipse(-10,hy-16,6,2.6,-1.3,0,7);c.fillStyle='#8be04e';c.fill();ol(1.4)}
  if(h.hat==='goggle'){c.beginPath();c.moveTo(-15,hy-8);c.quadraticCurveTo(0,hy-14,15,hy-8);c.lineWidth=4;c.strokeStyle='#5a3420';c.stroke();[[-4,hy-11],[8,hy-11]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,5,0,7);c.fillStyle='#3ad0ff';c.fill();ol(2);c.beginPath();c.arc(a-1.5,b-1.5,1.5,0,7);c.fillStyle='#fff';c.fill()})}
  if(h.hat==='veil'){c.beginPath();c.moveTo(-17,hy+4);c.quadraticCurveTo(-18,hy-20,0,hy-19);c.quadraticCurveTo(18,hy-20,17,hy+4);c.quadraticCurveTo(14,hy-10,0,hy-12);c.quadraticCurveTo(-14,hy-10,-17,hy+4);c.closePath();c.fillStyle='#f8f8ff';c.fill();ol();c.beginPath();c.moveTo(-14,hy-9);c.quadraticCurveTo(0,hy-15,14,hy-9);c.lineWidth=2.6;c.strokeStyle=cB;c.stroke();c.fillStyle=cC;c.fillRect(-1.5,hy-19,3,8);c.fillRect(-4,hy-16,8,3)}
  /* 前手＋武器 */const sw2=o.swing||0;c.save();c.translate(10,-38);c.rotate(-.6+sw2*1.6);
  if(o.wpn){const b=bIconSpr(o.wpn),L=o.wpn.h>=3?46:o.wpn.w>=2&&o.wpn.h>=2?40:34;c.save();c.translate(4,8);c.rotate(.35);c.drawImage(b,-L/2,-L*.85,L,L);c.restore()}
  c.beginPath();c.roundRect(-3.5,0,7,15,4);c.fillStyle=shade(cA,-.05);c.fill();ol();c.beginPath();c.arc(0,16,4.2,0,7);c.fillStyle=sk;c.fill();ol(1.6);c.restore();
  /* v59 細節：頭部輪廓光、眉毛、衣服皺褶與縫線、腰帶鉚釘、領口陰影 */
  c.strokeStyle='#ffffff';c.globalAlpha=.4;c.lineWidth=1.6;c.beginPath();c.arc(0,hy,13.2,Math.PI*1.1,Math.PI*1.45);c.stroke();c.globalAlpha=1;
  c.strokeStyle=BO;c.lineWidth=1.4;c.beginPath();c.moveTo(-1.5,hy-4.5);c.lineTo(3,hy-5.2);c.moveTo(7,hy-5.2);c.lineTo(11.5,hy-4.5);c.stroke();
  c.strokeStyle=shade(cA,-.45);c.lineWidth=1;c.beginPath();c.moveTo(-11,-34);c.quadraticCurveTo(-8,-31,-11,-28);c.moveTo(11,-36);c.quadraticCurveTo(8,-32,11.5,-29);c.stroke();
  c.setLineDash([1.5,1.5]);c.strokeStyle=shade(cB,-.4);c.beginPath();c.moveTo(-7,-40);c.lineTo(-6.5,-29);c.moveTo(7,-40);c.lineTo(6.5,-29);c.stroke();c.setLineDash([]);
  c.fillStyle='#e8d8a8';[-10,-7,7,10].forEach(px=>{c.beginPath();c.arc(px,-21,.9,0,7);c.fill()});
  c.fillStyle='#00000030';c.beginPath();c.ellipse(0,-43,9,2,0,0,7);c.fill();
  if(o.hurt){c.globalAlpha=Math.min(.6,o.hurt*3);c.fillStyle='#ff3c3c';c.beginPath();c.arc(0,hy,16,0,7);c.fill();c.globalAlpha=1}
  c.restore()}
/* 魔物（面向左）：m 資料、x,y 腳底、s 比例 */
function bMon(c,m,x,y,s,t,o){if(SOLID.on()&&!bMon.raw)return GX13.bmon(c,m,x,y,s,t,o||{});o=o||{};const [c0,c1,c2]=m.c,op=m.o||{},big=op.big?1.35:op.small?.8:1;c.save();c.translate(x,y);const k=s*big;c.scale(k,k);c.lineJoin='round';c.lineCap='round';
  const ol=(lw)=>{c.lineWidth=lw||2.4;c.strokeStyle=BO;c.stroke()};
  const RG=(f,cx,cy,r)=>{const g=c.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,shade(f,.4));g.addColorStop(.6,f);g.addColorStop(1,shade(f,-.45));return g};
  const LG=(f,a,b,cc,d)=>{const g=c.createLinearGradient(a,b,cc,d);g.addColorStop(0,shade(f,.3));g.addColorStop(1,shade(f,-.4));return g};
  const eye=(ex,ey,r,col,angry)=>{c.beginPath();c.ellipse(ex,ey,r,r*1.1,0,0,7);c.fillStyle=col||'#fff';c.fill();ol(1.6);c.beginPath();c.arc(ex-r*.3,ey+r*.1,r*.55,0,7);c.fillStyle=col?'#fff':BO;c.fill();if(angry){c.beginPath();c.moveTo(ex-r*1.3,ey-r*1.5);c.lineTo(ex+r*1.2,ey-r*.8);c.lineWidth=2.4;c.strokeStyle=BO;c.stroke()}};
  const glowEye=(ex,ey,r)=>{SP.glow(c,ex,ey,r*3.2,c2,.7);c.beginPath();c.ellipse(ex,ey,r*1.2,r*.8,0,0,7);c.fillStyle=c2;c.fill();c.beginPath();c.arc(ex,ey,r*.4,0,7);c.fillStyle='#fff';c.fill()};
  const bob=Math.sin(t*3.2)*1.5,atk=o.atk||0;SP.shadow(c,0,0,26,5,.45);c.translate(-atk*10,0);
  if(op.aura||m.boss){SP.glow(c,0,-34,60,m.boss?c2:'#ff3c3c',.25+.08*Math.sin(t*4))}
  if(op.shadow)c.globalAlpha=.85;
  switch(m.b){
  case'slime':{const w=Math.sin(t*4)*2.5;c.beginPath();c.moveTo(-30,0);c.bezierCurveTo(-34,-30,-18,-50-w,0,-50-w);c.bezierCurveTo(18,-50-w,34,-30,30,0);c.quadraticCurveTo(22,4,14,0);c.quadraticCurveTo(8,6,0,0);c.quadraticCurveTo(-10,5,-18,0);c.quadraticCurveTo(-24,4,-30,0);c.closePath();c.fillStyle=RG(c0,-4,-30,36);c.fill();ol(2.6);
    c.globalAlpha=.35;[[10,-18,6],[16,-30,3.5],[-4,-10,4]].forEach(([a,b,r])=>{c.beginPath();c.arc(a,b+bob,r,0,7);c.fillStyle=c2;c.fill()});c.globalAlpha=1;
    c.beginPath();c.ellipse(-12,-36-w*.5,8,4,-.5,0,7);c.fillStyle='#ffffff77';c.fill();
    if(op.moss){for(let i=0;i<6;i++){const a=-2.6+i*.44,r=46;c.beginPath();c.moveTo(Math.cos(a)*24,-24+Math.sin(a)*r*.55);c.lineTo(Math.cos(a+.15)*28,-30+Math.sin(a)*r*.6-6);c.lineTo(Math.cos(a+.3)*24,-24+Math.sin(a+.3)*r*.55);c.fillStyle=i%2?c1:'#8be04e';c.fill();ol(1.2)}}
    if(op.void){for(let i=0;i<5;i++){const a=t*1.5+i*1.25;c.beginPath();c.arc(Math.cos(a)*16,-26+Math.sin(a)*10,2.2,0,7);c.fillStyle=c2;c.fill()}glowEye(-12,-26,4);glowEye(6,-26,4)}
    else{eye(-12,-26,6,0,1);eye(6,-26,6,0,1)}
    c.beginPath();c.moveTo(-12,-12);c.quadraticCurveTo(-3,-6,6,-12);c.quadraticCurveTo(-3,-2,-12,-12);c.fillStyle='#3a0a14';c.fill();ol(1.4);c.fillStyle='#fff';c.beginPath();c.moveTo(-9,-11);c.lineTo(-7,-7);c.lineTo(-5,-10);c.fill();c.beginPath();c.moveTo(1,-10);c.lineTo(3,-7);c.lineTo(4,-11);c.fill();break}
  case'humanoid':{const sm=op.small?1:0;c.translate(0,bob*.6);
    if(op.cape){const sw=Math.sin(t*2)*3;c.beginPath();c.moveTo(-8,-50);c.quadraticCurveTo(20+sw,-30,22+sw,-2);c.lineTo(-2,-6);c.closePath();c.fillStyle=LG(c1,0,-50,0,0);c.fill();ol()}
    [-8,4].forEach((a,i)=>{c.beginPath();c.roundRect(a,-22,9,18,3);c.fillStyle=shade(c1,-.2);c.fill();ol();c.beginPath();c.roundRect(a-2,-6,13,7,[3,3,2,2]);c.fillStyle=shade(c1,-.5);c.fill();ol(1.8)});
    if(op.head==='skull'){c.beginPath();c.roundRect(-11,-48,22,28,6);c.fillStyle='#00000000';c.fill();for(let i=0;i<4;i++){c.beginPath();c.roundRect(-10,-46+i*6,20,4,2);c.fillStyle=c0;c.fill();ol(1.4)}c.beginPath();c.roundRect(-2,-48,4,28,2);c.fillStyle=c0;c.fill();ol(1.4)}
    else{c.beginPath();c.moveTo(-13,-50);c.lineTo(13,-50);c.lineTo(11,-20);c.lineTo(-11,-20);c.closePath();c.fillStyle=LG(op.head==='helm'||op.shadow?c1:c1,-13,-50,13,-20);c.fill();ol();c.beginPath();c.moveTo(-10,-46);c.lineTo(10,-46);c.lineTo(8,-34);c.lineTo(-8,-34);c.closePath();c.fillStyle=shade(c1,.25);c.fill();ol(1.4);c.fillStyle=c2;c.fillRect(-11,-25,22,4)}
    if(op.key){c.save();c.translate(10,-40);c.rotate(Math.sin(t*6));c.beginPath();c.arc(8,-4,4,0,7);c.arc(8,4,4,0,7);c.fillStyle=c2;c.fill();ol(1.4);c.restore()}
    /* 頭 */const hy=-62;
    if(op.head==='skull'){c.beginPath();c.moveTo(-13,hy+4);c.quadraticCurveTo(-14,hy-14,0,hy-14);c.quadraticCurveTo(14,hy-14,13,hy+4);c.quadraticCurveTo(12,hy+8,8,hy+9);c.lineTo(8,hy+14);c.lineTo(-8,hy+14);c.lineTo(-8,hy+9);c.quadraticCurveTo(-12,hy+8,-13,hy+4);c.closePath();c.fillStyle=RG(c0,0,hy-2,16);c.fill();ol();c.beginPath();c.ellipse(-6,hy,4,5,0,0,7);c.ellipse(5,hy,4,5,0,0,7);c.fillStyle=BO;c.fill();glowEye(-6,hy,2);glowEye(5,hy,2);[-4,0,4].forEach(v=>{c.beginPath();c.moveTo(v,hy+9);c.lineTo(v,hy+14);c.lineWidth=1.4;c.strokeStyle=BO;c.stroke()})}
    else if(op.head==='mush'){c.beginPath();c.arc(0,hy+2,11,0,7);c.fillStyle=RG(c0,0,hy+2,12);c.fill();ol();eye(-5,hy+2,3,0,1);eye(4,hy+2,3,0,1);c.beginPath();c.moveTo(-26,hy-2);c.quadraticCurveTo(-24,hy-30,0,hy-30);c.quadraticCurveTo(24,hy-30,26,hy-2);c.quadraticCurveTo(0,hy-8,-26,hy-2);c.fillStyle=RG(c1,-4,hy-20,30);c.fill();ol();[[-12,hy-16,4],[4,hy-22,5],[14,hy-12,3.5]].forEach(([a,b,r])=>{c.beginPath();c.arc(a,b,r,0,7);c.fillStyle='#fff';c.fill();ol(1.2)});for(let i=0;i<6;i++){const a=Math.PI+.3+i*.5;c.beginPath();c.moveTo(Math.cos(a)*22,hy-6+Math.sin(a)*22);c.lineTo(Math.cos(a)*30,hy-6+Math.sin(a)*30);c.lineWidth=2;c.strokeStyle=BO;c.stroke()}}
    else if(op.head==='hood'){c.beginPath();c.moveTo(-15,hy+12);c.quadraticCurveTo(-18,hy-20,2,hy-22);c.quadraticCurveTo(20,hy-16,15,hy+12);c.closePath();c.fillStyle=LG(op.shadow?'#100820':c1,-15,hy-20,15,hy+12);c.fill();ol();c.beginPath();c.ellipse(-1,hy+2,9,10,0,0,7);c.fillStyle='#05020a';c.fill();glowEye(-5,hy+1,2.4);glowEye(3,hy+1,2.4)}
    else{c.beginPath();c.arc(0,hy,13,0,7);c.fillStyle=RG(c0,0,hy,14);c.fill();ol();
      if(op.head==='helm'){c.beginPath();c.moveTo(-15,hy+8);c.quadraticCurveTo(-16,hy-18,0,hy-17);c.quadraticCurveTo(16,hy-18,15,hy+8);c.closePath();c.fillStyle=LG(c1,-15,hy-17,15,hy+8);c.fill();ol();c.fillStyle=BO;c.fillRect(-12,hy-2,24,4);c.fillRect(-2,hy-2,4,12);glowEye(-6,hy,2);glowEye(6,hy,2);c.beginPath();c.moveTo(0,hy-17);c.quadraticCurveTo(10,hy-30,20,hy-24);c.lineWidth=4;c.strokeStyle=c2;c.stroke()}
      else{eye(-6,hy-1,3.6,0,1);eye(4,hy-1,3.6,0,1);c.beginPath();c.moveTo(-6,hy+6);c.lineTo(4,hy+6);c.lineWidth=2;c.strokeStyle=BO;c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(-5,hy+6);c.lineTo(-4,hy+9);c.lineTo(-3,hy+6);c.fill();c.beginPath();c.moveTo(1,hy+6);c.lineTo(2,hy+9);c.lineTo(3,hy+6);c.fill();
        if(op.head==='horn'){[[-9,-1],[9,1]].forEach(([a,d])=>{c.beginPath();c.moveTo(a-3,hy-9);c.quadraticCurveTo(a+d*4,hy-26,a+d*10,hy-22);c.quadraticCurveTo(a+d*3,hy-16,a+3,hy-10);c.closePath();c.fillStyle=LG(c2,0,hy-26,0,hy-8);c.fill();ol(1.6)})}
        if(op.head==='goggle'){c.beginPath();c.moveTo(-13,hy-6);c.lineTo(13,hy-6);c.lineWidth=4;c.strokeStyle='#5a3420';c.stroke();[[-5,hy-7],[5,hy-7]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,4,0,7);c.fillStyle=c2;c.fill();ol(1.6)});c.beginPath();c.ellipse(-12,hy+1,3,6,.3,0,7);c.ellipse(12,hy+1,3,6,-.3,0,7);c.fillStyle=c0;c.fill();ol(1.4)}
        if(op.head==='pirate'){c.beginPath();c.moveTo(-20,hy-8);c.quadraticCurveTo(0,hy-14,20,hy-8);c.lineTo(12,hy-22);c.quadraticCurveTo(0,hy-16,-12,hy-22);c.closePath();c.fillStyle='#1a1020';c.fill();ol(1.6);c.beginPath();c.arc(0,hy-14,3,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.ellipse(4,hy-1,4.4,4,0,0,7);c.fillStyle=BO;c.fill();c.beginPath();c.moveTo(-13,hy-5);c.lineTo(13,hy+1);c.lineWidth=1.4;c.stroke()}}}
    /* 武器與手（左側朝向英雄） */c.save();c.translate(-12,-44);c.rotate(.5-atk*1.5);c.beginPath();c.roundRect(-4,0,8,16,4);c.fillStyle=shade(c1,-.1);c.fill();ol();c.beginPath();c.arc(0,17,4.5,0,7);c.fillStyle=op.head==='skull'?c0:c0;c.fill();ol(1.6);
      c.translate(0,17);const wp=op.arm;
      if(wp==='sword'){c.beginPath();c.moveTo(-2.5,-2);c.lineTo(-3,-36);c.lineTo(0,-42);c.lineTo(3,-36);c.lineTo(2.5,-2);c.closePath();c.fillStyle=LG(op.shadow?'#5a4a8a':'#d8e2f0',-3,0,3,0);c.fill();ol(1.8);c.fillStyle=c2;c.fillRect(-7,-4,14,4)}
      if(wp==='staff'){c.fillStyle='#5a3420';c.fillRect(-2,-40,4,52);c.beginPath();c.rect(-2,-40,4,52);ol(1.6);SP.glow(c,0,-44,14,c2,.8);c.beginPath();c.arc(0,-44,5,0,7);c.fillStyle=c2;c.fill();ol(1.6)}
      if(wp==='club'){c.beginPath();c.moveTo(-3,4);c.lineTo(-7,-30);c.quadraticCurveTo(0,-40,7,-30);c.lineTo(3,4);c.closePath();c.fillStyle=LG(op.head==='horn'&&c0[1]==='9'?'#bfefff':'#8a5a3a',-7,0,7,0);c.fill();ol(1.8);[[-6,-24],[6,-28],[-4,-34]].forEach(([a,b])=>{c.beginPath();c.moveTo(a,b);c.lineTo(a+(a<0?-4:4),b-2);c.lineTo(a,b-4);c.fillStyle='#ddd';c.fill()})}
      if(wp==='drill'){c.beginPath();c.moveTo(-7,0);c.lineTo(0,-30);c.lineTo(7,0);c.closePath();c.fillStyle=LG('#c0c8d4',-7,0,7,0);c.fill();ol(1.8);for(let i=0;i<4;i++){c.beginPath();c.moveTo(-6+i*1.5,-4-i*7);c.lineTo(6-i*1.5,-8-i*7);c.lineWidth=1.4;c.strokeStyle=BO;c.stroke()}}
      if(wp==='scythe'){c.fillStyle='#3a2418';c.fillRect(-2,-50,4,62);c.beginPath();c.rect(-2,-50,4,62);ol(1.6);c.beginPath();c.moveTo(0,-50);c.quadraticCurveTo(-34,-52,-38,-28);c.quadraticCurveTo(-24,-42,0,-42);c.closePath();c.fillStyle=LG('#cfd6e6',-38,-50,0,-30);c.fill();ol(1.8)}
    c.restore();
    if(op.shield){c.beginPath();c.moveTo(-18,-44);c.lineTo(-4,-46);c.quadraticCurveTo(-2,-24,-12,-16);c.quadraticCurveTo(-22,-24,-18,-44);c.closePath();c.fillStyle=LG(c1,-20,-46,-2,-16);c.fill();ol();c.beginPath();c.arc(-11,-32,3,0,7);c.fillStyle=c2;c.fill()}
    if(op.shadow){c.globalAlpha=.3+.15*Math.sin(t*5);SP.glow(c,0,-40,40,c2,.5);c.globalAlpha=.85}
    break}
  case'beast':{const run=Math.sin(t*8)*3;c.translate(0,bob*.5);
    /* 尾巴 */c.beginPath();c.moveTo(24,-30);c.quadraticCurveTo(op.lizard?50:44,-36+run,op.lizard?54:40,op.lizard?-10:-48);c.lineWidth=op.lizard?9:8;c.strokeStyle=BO;c.stroke();c.lineWidth=op.lizard?6:5;c.strokeStyle=c0;c.stroke();
    [[16,1],[22,-1],[-14,1],[-8,-1]].forEach(([a,d],i)=>{c.beginPath();c.roundRect(a-3,-22+(i%2?run:-run)*.5,7,20,3);c.fillStyle=i%2?shade(c0,-.35):shade(c0,-.15);c.fill();ol(1.8);c.beginPath();c.ellipse(a,-2,5,3,0,0,7);c.fillStyle=shade(c1,-.2);c.fill();ol(1.4)});
    c.beginPath();c.ellipse(4,-30,28,15,0,0,7);c.fillStyle=RG(c0,0,-36,30);c.fill();ol();c.beginPath();c.ellipse(2,-22,18,6,0,0,7);c.fillStyle=shade(c0,.25)+'88';c.fill();
    if(op.spikes||op.lizard)for(let i=0;i<5;i++){c.beginPath();c.moveTo(-10+i*8,-43);c.lineTo(-6+i*8,-52);c.lineTo(-2+i*8,-43);c.fillStyle=c2;c.fill();ol(1.4)}
    if(op.lizard)for(let i=0;i<6;i++){c.beginPath();c.arc(-8+i*6,-32+(i%2)*4,2,0,7);c.fillStyle=shade(c0,-.3);c.fill()}
    if(op.mane){c.beginPath();for(let i=0;i<9;i++){const a=-2.2+i*.42;c.lineTo(-22+Math.cos(a)*16,-36+Math.sin(a)*16);c.lineTo(-22+Math.cos(a+.2)*24,-36+Math.sin(a+.2)*24)}c.closePath();c.fillStyle=c1;c.fill();ol(1.6)}
    if(op.moss){[[0,-42],[12,-40],[-6,-38]].forEach(([a,b])=>{c.beginPath();c.ellipse(a,b,6,3,0,0,7);c.fillStyle='#5ccf6a';c.fill();ol(1)})}
    /* 頭 */c.save();c.translate(-26,-38+atk*4);c.rotate(-atk*.3);
    if(!op.lizard){[[-4,-12],[6,-13]].forEach(([a,b])=>{c.beginPath();c.moveTo(a-5,b+6);c.lineTo(a,b-6);c.lineTo(a+5,b+5);c.closePath();c.fillStyle=c0;c.fill();ol(1.6)})}
    c.beginPath();c.arc(0,0,13,0,7);c.fillStyle=RG(c0,0,0,14);c.fill();ol();c.beginPath();c.ellipse(-12,5,12,op.lizard?6:7,0,0,7);c.fillStyle=RG(shade(c0,.15),-12,4,12);c.fill();ol();c.beginPath();c.arc(-22,2,2.6,0,7);c.fillStyle=BO;c.fill();
    c.beginPath();c.moveTo(-22,9);c.lineTo(-4,10);c.lineWidth=1.6;c.strokeStyle=BO;c.stroke();c.fillStyle='#fff';[-18,-13,-8].forEach(v=>{c.beginPath();c.moveTo(v,9);c.lineTo(v+1.5,13);c.lineTo(v+3,9);c.fill()});
    if(op.lizard){c.beginPath();c.moveTo(-23,8);c.lineTo(-32,8+Math.sin(t*12)*2);c.lineWidth=1.6;c.strokeStyle='#ff5a6e';c.stroke()}
    glowEye(-4,-3,3);c.restore();break}
  case'tree':{const sw=Math.sin(t*1.6)*2;c.translate(0,bob*.3);
    for(let i=0;i<4;i++){c.beginPath();c.moveTo(-8+i*5,-6);c.quadraticCurveTo(-20+i*12,-2,-24+i*16,2);c.lineWidth=5;c.strokeStyle=BO;c.stroke();c.lineWidth=3;c.strokeStyle=c0;c.stroke()}
    c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(-10,-30,-12,-62);c.lineTo(12,-62);c.quadraticCurveTo(10,-30,14,0);c.closePath();c.fillStyle=LG(c0,-14,0,14,0);c.fill();ol();for(let i=0;i<5;i++){c.beginPath();c.moveTo(-8+i*4,-8-i*6);c.quadraticCurveTo(-6+i*4,-20-i*6,-8+i*4,-28-i*6);c.lineWidth=1.4;c.strokeStyle=shade(c0,-.4);c.stroke()}
    /* 枝幹手 */c.beginPath();c.moveTo(-10,-40);c.quadraticCurveTo(-26,-46-atk*10,-32,-58+sw);c.moveTo(-24,-48);c.lineTo(-34,-46);c.moveTo(10,-44);c.quadraticCurveTo(26,-50,30,-64-sw);c.lineWidth=6;c.strokeStyle=BO;c.stroke();c.lineWidth=3.5;c.strokeStyle=c0;c.stroke();
    if(op.bow){c.beginPath();c.moveTo(-36,-72+sw);c.quadraticCurveTo(-48,-56,-36,-40+sw);c.lineWidth=3.5;c.strokeStyle=BO;c.stroke();c.lineWidth=2;c.strokeStyle=c2;c.stroke()}
    /* 樹冠 */const leaves=m.boss?[[-20,-74,12],[0,-82,16],[20,-72,12],[-8,-66,10]]:[[-18,-72,13],[0,-80,16],[18,-72,13],[-6,-64,11],[10,-64,11]];leaves.forEach(([a,b,r],i)=>{c.beginPath();c.arc(a+sw*.5,b,r,0,7);c.fillStyle=RG(i%2?c1:shade(c1,.15),a,b,r);c.fill();ol(2)});
    if(m.boss){c.beginPath();c.moveTo(-26,-70);c.lineTo(-40,-90);c.moveTo(24,-70);c.lineTo(40,-96);c.lineTo(46,-90);c.lineWidth=5;c.strokeStyle=BO;c.stroke();c.lineWidth=2.6;c.strokeStyle='#3a2418';c.stroke()}
    c.beginPath();c.ellipse(-5,-42,4,5,0,0,7);c.ellipse(6,-42,4,5,0,0,7);c.fillStyle='#120806';c.fill();glowEye(-5,-42,2.2);glowEye(6,-42,2.2);
    c.beginPath();c.moveTo(-7,-28);c.lineTo(-3,-31);c.lineTo(0,-27);c.lineTo(3,-31);c.lineTo(7,-28);c.lineTo(3,-22);c.lineTo(-3,-22);c.closePath();c.fillStyle='#120806';c.fill();break}
  case'bird':{const fl=Math.sin(t*(op.moth?6:11))*.8,hy=-46+bob*2;c.translate(0,-10+bob*2);
    const wing=(dir)=>{c.save();c.translate(4,-38);c.rotate(dir*(.2+fl*.6));c.beginPath();
      if(op.bat){c.moveTo(0,0);c.lineTo(-dir*4,-30);c.quadraticCurveTo(dir*10,-28,dir*16,-34);c.quadraticCurveTo(dir*18,-20,dir*28,-22);c.quadraticCurveTo(dir*22,-8,dir*30,-2);c.closePath();c.fillStyle=LG(c1,0,-34,0,0);c.fill();ol(2);c.beginPath();c.moveTo(0,0);c.lineTo(dir*16,-34);c.moveTo(0,0);c.lineTo(dir*28,-22);c.lineWidth=1.4;c.strokeStyle=c1==='#f0e8d0'?'#fff':shade(c1,-.4);c.stroke()}
      else if(op.moth){c.ellipse(dir*14,-18,18,22,dir*.4,0,7);c.fillStyle=RG(c0,dir*14,-18,22);c.fill();ol(2);c.beginPath();c.arc(dir*14,-20,7,0,7);c.fillStyle=c2;c.fill();ol(1.4);c.beginPath();c.arc(dir*14,-20,3,0,7);c.fillStyle=BO;c.fill()}
      else{c.moveTo(0,0);c.quadraticCurveTo(dir*6,-30,dir*30,-30);c.lineTo(dir*24,-22);c.lineTo(dir*30,-18);c.lineTo(dir*22,-12);c.lineTo(dir*26,-6);c.quadraticCurveTo(dir*10,0,0,4);c.closePath();c.fillStyle=LG(c1,0,-30,0,4);c.fill();ol(2)}
      c.restore()};
    wing(1);
    c.beginPath();c.ellipse(4,-34,15,12,-.2,0,7);c.fillStyle=RG(c0,2,-38,16);c.fill();ol();if(!op.bat){c.beginPath();c.ellipse(0,-30,8,7,0,0,7);c.fillStyle=shade(c0,.35);c.fill()}
    if(!op.bat&&!op.moth){c.beginPath();c.moveTo(16,-34);c.lineTo(30,-30);c.lineTo(28,-40);c.closePath();c.fillStyle=c1;c.fill();ol(1.6)}
    c.beginPath();c.arc(-10,hy+10,10,0,7);c.fillStyle=RG(c0,-10,hy+10,10);c.fill();ol();
    if(op.bat){[[-16,-1],[-6,1]].forEach(([a,d])=>{c.beginPath();c.moveTo(a-3,hy+4);c.lineTo(a+d*2,hy-8);c.lineTo(a+3,hy+4);c.fillStyle=c1;c.fill();ol(1.4)});c.fillStyle='#fff';c.beginPath();c.moveTo(-15,hy+15);c.lineTo(-14,hy+19);c.lineTo(-13,hy+15);c.fill()}
    else if(op.moth){c.beginPath();c.moveTo(-12,hy+2);c.quadraticCurveTo(-18,hy-10,-24,hy-8);c.moveTo(-8,hy+2);c.quadraticCurveTo(-8,hy-12,-14,hy-14);c.lineWidth=1.6;c.strokeStyle=BO;c.stroke()}
    else{c.beginPath();c.moveTo(-18,hy+8);c.lineTo(-30,hy+12);c.lineTo(-18,hy+15);c.closePath();c.fillStyle='#ffc93c';c.fill();ol(1.6)}
    glowEye(-13,hy+8,2.6);
    wing(-1);
    [[0,-22],[8,-22]].forEach(([a,b])=>{c.beginPath();c.moveTo(a,b);c.lineTo(a-2,b+8);c.moveTo(a-2,b+8);c.lineTo(a-6,b+10);c.moveTo(a-2,b+8);c.lineTo(a+2,b+11);c.lineWidth=2;c.strokeStyle='#c98a0a';c.stroke()});
    if(op.fire){for(let i=0;i<4;i++){const p=(t*2+i/4)%1;c.globalAlpha=1-p;c.beginPath();c.arc(20+p*24,-30+Math.sin(i+t*5)*6,4*(1-p)+1,0,7);c.fillStyle=i%2?'#ffd166':'#ff7a3c';c.fill()}c.globalAlpha=1}
    if(op.bolt&&Math.sin(t*7)>.6){c.beginPath();c.moveTo(20,-60);c.lineTo(12,-48);c.lineTo(20,-46);c.lineTo(10,-30);c.lineWidth=2.4;c.strokeStyle='#ffe14a';c.stroke()}
    break}
  case'spider':{const lw=Math.sin(t*9);c.translate(0,bob*.4);
    for(let i=0;i<4;i++)[-1,1].forEach(d=>{const a=-14+i*9,ph=lw*(i%2?1:-1)*3;c.beginPath();c.moveTo(a,-22);c.lineTo(a+d*0+(i-1.5)*10,-40+ph);c.lineTo(a+(i-1.5)*18,0);c.lineWidth=d>0?5:4;c.strokeStyle=BO;c.stroke();c.lineWidth=d>0?3:2.2;c.strokeStyle=d>0?c0:shade(c0,-.3);c.stroke()});
    c.beginPath();c.ellipse(18,-26,22,18,0,0,7);c.fillStyle=RG(c0,14,-32,24);c.fill();ol();
    if(op.metal){c.beginPath();c.moveTo(4,-26);c.lineTo(32,-26);c.moveTo(18,-42);c.lineTo(18,-10);c.lineWidth=1.4;c.strokeStyle=BO;c.stroke();[[10,-34],[26,-34],[10,-18],[26,-18]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,1.6,0,7);c.fillStyle='#fff';c.fill()});SP.glow(c,18,-26,10,c2,.8)}
    else{c.beginPath();c.moveTo(12,-36);c.lineTo(24,-36);c.lineTo(18,-26);c.lineTo(24,-16);c.lineTo(12,-16);c.lineTo(18,-26);c.closePath();c.fillStyle=c1;c.fill()}
    c.beginPath();c.ellipse(-12,-22,13,11,0,0,7);c.fillStyle=RG(shade(c0,.1),-14,-26,13);c.fill();ol();
    [[-18,-26],[-12,-28],[-20,-20],[-14,-21]].forEach(([a,b],i)=>glowEye(a,b,i<2?2.2:1.6));
    c.beginPath();c.moveTo(-22,-14);c.quadraticCurveTo(-28,-8-atk*4,-24,-4);c.moveTo(-16,-13);c.quadraticCurveTo(-18,-6,-14,-3);c.lineWidth=2.6;c.strokeStyle=BO;c.stroke();break}
  case'float':{const fy=-14+Math.sin(t*2.2)*5;c.translate(0,fy);
    if(op.storm){[[-14,-46,14],[6,-52,16],[20,-40,12],[-4,-34,14]].forEach(([a,b,r])=>{c.beginPath();c.arc(a,b,r,0,7);c.fillStyle=RG(c0,a,b,r);c.fill();ol(2)});if(Math.sin(t*9)>.3){c.beginPath();c.moveTo(-6,-24);c.lineTo(-12,-8);c.lineTo(-4,-8);c.lineTo(-12,10);c.lineWidth=3;c.strokeStyle=c2;c.stroke()}glowEye(-8,-44,3);glowEye(6,-44,3);break}
    const tail=Math.sin(t*4)*4;c.beginPath();c.moveTo(-20,-40);c.quadraticCurveTo(-22,-74,0,-74);c.quadraticCurveTo(22,-74,20,-40);c.quadraticCurveTo(18,-14,8+tail,-2);c.quadraticCurveTo(6,-10,0,-6);c.quadraticCurveTo(-6,-12,-10-tail,0);c.quadraticCurveTo(-18,-16,-20,-40);c.closePath();
    const g=c.createLinearGradient(0,-74,0,0);g.addColorStop(0,c0);g.addColorStop(.7,c1+'cc');g.addColorStop(1,c1+'00');c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle=BO+'aa';c.stroke();
    if(op.crystal){[[-14,-60],[12,-66],[0,-78],[18,-48]].forEach(([a,b])=>{c.beginPath();c.moveTo(a,b-10);c.lineTo(a+5,b);c.lineTo(a,b+8);c.lineTo(a-5,b);c.closePath();c.fillStyle='#ffffffcc';c.fill();ol(1.4)})}
    if(op.lady){c.beginPath();c.moveTo(-14,-70);c.quadraticCurveTo(-30-tail,-40,-24,-14);c.quadraticCurveTo(-18,-36,-12,-52);c.closePath();c.fillStyle='#f0f8ffdd';c.fill();ol(1.6);c.beginPath();c.moveTo(14,-70);c.quadraticCurveTo(30+tail,-40,22,-16);c.quadraticCurveTo(18,-36,12,-52);c.closePath();c.fill();ol(1.6);c.beginPath();c.arc(0,-58,10,0,7);c.fillStyle='#eaf4ff';c.fill();ol(1.8);c.beginPath();c.ellipse(-4,-58,2,1.2,0,0,7);c.ellipse(3,-58,2,1.2,0,0,7);c.fillStyle=c2;c.fill();c.beginPath();c.moveTo(-3,-52);c.lineTo(2,-52);c.lineWidth=1.4;c.strokeStyle='#7fb8e8';c.stroke()}
    else{c.beginPath();c.ellipse(-7,-52,4.5,6,0,0,7);c.ellipse(6,-52,4.5,6,0,0,7);c.fillStyle='#05020a';c.fill();glowEye(-7,-51,2);glowEye(6,-51,2);c.beginPath();c.ellipse(-1,-40,4,5+Math.sin(t*3)*1.5,0,0,7);c.fillStyle='#05020a';c.fill()}
    /* 手 */c.beginPath();c.moveTo(-18,-44);c.quadraticCurveTo(-30,-36-atk*8,-28,-24);c.lineWidth=6;c.strokeStyle=c1+'dd';c.stroke();
    if(op.lantern){c.beginPath();c.moveTo(-28,-24);c.lineTo(-28,-16);c.lineWidth=1.6;c.strokeStyle=BO;c.stroke();SP.glow(c,-28,-8,22,c2,.8);c.beginPath();c.roundRect(-34,-16,12,14,3);c.fillStyle='#fff3b0aa';c.fill();ol(1.6);c.beginPath();c.arc(-28,-9,3,0,7);c.fillStyle='#ff9a3c';c.fill()}
    break}
  case'golem':{c.translate(0,bob*.4);const gl=.6+.4*Math.sin(t*3);
    [[-14,0],[6,0]].forEach(([a])=>{c.beginPath();c.roundRect(a-2,-24,14,24,4);c.fillStyle=LG(c1,a,-24,a+14,0);c.fill();ol()});
    c.beginPath();c.moveTo(-26,-30);c.lineTo(-20,-66);c.lineTo(20,-68);c.lineTo(28,-30);c.lineTo(14,-20);c.lineTo(-14,-20);c.closePath();c.fillStyle=LG(c0,-26,-68,28,-20);c.fill();ol(2.8);
    if(op.fur){for(let i=0;i<10;i++){const a=-24+i*5.4;c.beginPath();c.moveTo(a,-24);c.lineTo(a+2.5,-16);c.lineTo(a+5,-24);c.fillStyle=c0;c.fill();ol(1.2)}}
    else{c.globalAlpha=gl;c.beginPath();c.moveTo(-14,-58);c.lineTo(-6,-46);c.lineTo(-10,-34);c.moveTo(8,-60);c.lineTo(4,-48);c.lineTo(12,-40);c.lineTo(8,-28);c.lineWidth=3;c.strokeStyle=c2;c.stroke();c.globalAlpha=1}
    if(op.lava||op.gold||!op.fur){SP.glow(c,0,-44,16,c2,gl*.8);c.beginPath();c.arc(0,-44,6,0,7);c.fillStyle=op.gold?'#3ad0ff':c2;c.fill();ol(1.6)}
    [[-30,-56,-1],[28,-58,1]].forEach(([a,b,d])=>{c.beginPath();c.arc(a,b,11,0,7);c.fillStyle=RG(c1,a,b,12);c.fill();ol();c.beginPath();c.roundRect(a-6,b+4,12,18,4);c.fillStyle=c1;c.fill();ol();c.beginPath();c.arc(a+(d<0?-atk*14:0),b+28,11,0,7);c.fillStyle=RG(c0,a,b+28,12);c.fill();ol()});
    c.beginPath();c.roundRect(-10,-82,20,16,5);c.fillStyle=RG(c1,0,-76,14);c.fill();ol();if(op.fur){c.beginPath();c.moveTo(-10,-80);c.lineTo(-16,-92);c.lineTo(-4,-82);c.moveTo(10,-80);c.lineTo(16,-92);c.lineTo(4,-82);c.fillStyle='#fff';c.fill();ol(1.4)}
    glowEye(-5,-75,2.4);glowEye(5,-75,2.4);
    if(op.gold){[[-20,-50],[20,-52],[0,-62]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,3,0,7);c.fillStyle='#3ad0ff';c.fill();ol(1)})}
    break}
  case'eye':{const fy=-20+Math.sin(t*1.8)*4;c.translate(0,fy);
    for(let i=0;i<5;i++){const a0=-16+i*8,ph=t*3+i;c.beginPath();c.moveTo(a0,-30);c.bezierCurveTo(a0+Math.sin(ph)*10,-10,a0-Math.sin(ph+1)*12,4,a0+Math.sin(ph+2)*8,18);c.lineWidth=7;c.strokeStyle=BO;c.stroke();c.lineWidth=4.5;c.strokeStyle=c1;c.stroke()}
    c.beginPath();c.arc(0,-48,24,0,7);c.fillStyle=RG('#f0e8e0',-4,-54,26);c.fill();ol(2.8);
    c.globalAlpha=.6;for(let i=0;i<5;i++){const a=i*1.3;c.beginPath();c.moveTo(Math.cos(a)*22,-48+Math.sin(a)*22);c.quadraticCurveTo(Math.cos(a+.3)*16,-48+Math.sin(a+.3)*16,Math.cos(a)*11,-48+Math.sin(a)*11);c.lineWidth=1.2;c.strokeStyle='#c81e3c';c.stroke()}c.globalAlpha=1;
    const lx=-6-atk*3;c.beginPath();c.arc(lx,-48,12,0,7);const ig=c.createRadialGradient(lx,-48,2,lx,-48,12);ig.addColorStop(0,shade(c2,.4));ig.addColorStop(1,shade(c2,-.4));c.fillStyle=ig;c.fill();ol(1.6);c.beginPath();c.ellipse(lx,-48,2.6,9,0,0,7);c.fillStyle=BO;c.fill();c.beginPath();c.arc(lx-4,-52,2.4,0,7);c.fillStyle='#fff';c.fill();
    const bl=Math.max(0,Math.sin(t*.9)*12-11);c.beginPath();c.arc(0,-48,24,Math.PI*1.05,Math.PI*1.95);c.quadraticCurveTo(0,-62+bl*10,-23,-56);c.fillStyle=c0;c.fill();ol(2);
    if(op.multi)[[-28,-70,6],[26,-74,7],[30,-30,5]].forEach(([a,b,r])=>{c.beginPath();c.arc(a,b,r,0,7);c.fillStyle='#f0e8e0';c.fill();ol(1.6);c.beginPath();c.arc(a-1,b,r*.5,0,7);c.fillStyle=c2;c.fill();c.beginPath();c.arc(a-1,b,r*.2,0,7);c.fillStyle=BO;c.fill()});
    break}}
  c.globalAlpha=1;
  if(op.crown||o.elite){const cy=m.b==='golem'?-84:m.b==='eye'?-76:m.b==='tree'?-100:m.b==='float'?-80:m.b==='bird'?-64:m.b==='slime'?-52:m.b==='beast'?-52:-80,cx=m.b==='beast'?-26:m.b==='bird'?-10:0;c.save();c.translate(cx,cy+bob);c.beginPath();c.moveTo(-10,4);c.lineTo(-12,-8);c.lineTo(-5,-2);c.lineTo(0,-12);c.lineTo(5,-2);c.lineTo(12,-8);c.lineTo(10,4);c.closePath();const cg=c.createLinearGradient(0,-12,0,4);cg.addColorStop(0,'#fff3b0');cg.addColorStop(1,'#e0a020');c.fillStyle=cg;c.fill();ol(1.8);c.beginPath();c.arc(0,-1,2,0,7);c.fillStyle='#ff3c5a';c.fill();c.restore()}
  if(o.flash>0){c.globalAlpha=Math.min(.7,o.flash*4);SP.glow(c,0,-40,52,'#ffffff',1);c.globalAlpha=1}
  if(o.frozen){c.globalAlpha=.45;c.fillStyle='#bfefff';c.beginPath();c.roundRect(-32,-90,64,92,12);c.fill();c.globalAlpha=1}
  c.restore()}
/* 區域背景（快取）＋飄落物 */
function bRegionBG(c,ri,W,H){if(SOLID.on()&&GX13.bregion(c,ri,W,H))return;const R=BREG[ri];const b=spr('bgreg|'+ri+'|'+H,W,H,x=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,R.sky[0]);g.addColorStop(1,R.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);const r=srnd(ri*97+3),gy=H-46;
  const sil=(col,base,amp,step,fn)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i+=step)fn?fn(i):x.lineTo(i,base-amp*r());x.lineTo(W,H);x.closePath();x.fill()};
  if(ri===0){for(let i=0;i<40;i++){x.fillStyle='#d8ffb0'+(['22','33','18'][i%3]);x.beginPath();x.arc(r()*W,r()*gy,1+r()*2,0,7);x.fill()}
    for(let L=0;L<2;L++){x.fillStyle=L?'#12261a':'#1a3424';for(let i=0;i<9;i++){const tx=i*50+r()*30-10,th=60+r()*60;x.fillRect(tx,gy-th+10,8+L*4,th);x.beginPath();x.arc(tx+5,gy-th+6,22+r()*14,0,7);x.fill()}}
    for(let i=0;i<6;i++){const mx=r()*W,my=gy+4;x.fillStyle='#f0d8b0';x.fillRect(mx-2,my-10,4,10);x.fillStyle=['#d8302a','#c98ad8','#ffd166'][i%3];x.beginPath();x.ellipse(mx,my-10,9,6,0,Math.PI,0);x.fill()}}
  if(ri===1){x.fillStyle='#2a2a40';for(let i=0;i<7;i++){const ax=i*64;x.fillRect(ax,30,14,gy-30);x.beginPath();x.arc(ax+38,40,32,Math.PI,0);x.lineWidth=12;x.strokeStyle='#2a2a40';x.stroke()}
    for(let i=0;i<8;i++){const tx=r()*W,tw=14+r()*10,th=18+r()*14;x.fillStyle='#3a3a50';x.beginPath();x.roundRect(tx,gy-th+6,tw,th,[8,8,0,0]);x.fill();x.fillStyle='#22223a';x.fillRect(tx+tw/2-1,gy-th+10,2,8);x.fillRect(tx+tw/2-4,gy-th+12,8,2)}
    for(let i=0;i<5;i++){const cx=r()*W,cy=60+r()*80;const gg=x.createRadialGradient(cx,cy,0,cx,cy,30);gg.addColorStop(0,'#ffd16655');gg.addColorStop(1,'#ffd16600');x.fillStyle=gg;x.fillRect(cx-30,cy-30,60,60);x.fillStyle='#ffd166';x.fillRect(cx-1.5,cy-4,3,6)}}
  if(ri===2){sil('#2a120a',gy-60,70,30);x.fillStyle='#ff5a1e';for(let i=0;i<4;i++){const lx=r()*W;const gg=x.createLinearGradient(lx,0,lx,gy);gg.addColorStop(0,'#ff9a3c00');gg.addColorStop(1,'#ff5a1e88');x.fillStyle=gg;x.fillRect(lx,40+r()*40,6+r()*6,gy)}
    x.strokeStyle='#5a3a2a';x.lineWidth=4;x.beginPath();x.moveTo(0,gy-10);x.lineTo(W,gy-14);x.stroke();for(let i=0;i<W;i+=18){x.fillStyle='#3a2018';x.fillRect(i,gy-16,4,8)}
    const lg=x.createLinearGradient(0,gy,0,H);lg.addColorStop(0,'#ff7a1e');lg.addColorStop(1,'#8a1a0a');x.fillStyle=lg;x.fillRect(0,gy+18,W,H)}
  if(ri===3){for(let i=0;i<60;i++){x.fillStyle='#ffffff'+(r()<.5?'55':'99');x.fillRect(r()*W,r()*gy*.6,1.5,1.5)}x.fillStyle='#8aa8d0';x.beginPath();x.moveTo(0,gy);for(let i=0;i<=W;i+=40)x.lineTo(i+20,gy-50-r()*80),x.lineTo(i+40,gy-10);x.lineTo(W,H);x.lineTo(0,H);x.fill();x.fillStyle='#e8f4ff';x.beginPath();x.moveTo(0,gy);for(let i=0;i<=W;i+=40){const hh=gy-50-r()*60;x.lineTo(i+14,hh+16);x.lineTo(i+20,hh);x.lineTo(i+26,hh+16)}x.lineTo(W,gy);x.fill()}
  if(ri===4){for(let i=0;i<5;i++){const cx=r()*W,cy=20+r()*60;x.fillStyle='#3a3a6a';x.beginPath();x.arc(cx,cy,30,0,7);x.arc(cx+30,cy+6,24,0,7);x.arc(cx-28,cy+8,20,0,7);x.fill()}
    for(let i=0;i<5;i++){const tx=20+i*85+r()*20,th=60+r()*70;x.fillStyle='#4a5a7a';x.fillRect(tx,gy-th,22,th);x.fillStyle='#ffd16688';for(let k=0;k<4;k++)x.fillRect(tx+5,gy-th+8+k*12,4,5),x.fillRect(tx+13,gy-th+8+k*12,4,5);x.beginPath();x.arc(tx+11,gy-th,8,Math.PI,0);x.fillStyle='#6a7a9a';x.fill()}
    for(let i=0;i<3;i++){const cx=r()*W,cy=gy-30-r()*40;x.strokeStyle='#c0c8d455';x.lineWidth=4;x.beginPath();x.arc(cx,cy,14,0,7);x.stroke()}}
  if(ri===5){const gg=x.createRadialGradient(W/2,gy+40,10,W/2,gy+40,W*.7);gg.addColorStop(0,'#ff3cff55');gg.addColorStop(.4,'#5a1a7a44');gg.addColorStop(1,'#00000000');x.fillStyle=gg;x.fillRect(0,0,W,H);
    for(let i=0;i<30;i++){x.fillStyle='#ff9aff'+(r()<.5?'44':'88');x.beginPath();x.arc(r()*W,r()*gy,r()*2+.5,0,7);x.fill()}
    for(let i=0;i<6;i++){const fx=r()*W,fy=gy-20-r()*90;x.fillStyle='#2a1a3a';x.beginPath();x.moveTo(fx,fy);x.lineTo(fx+20+r()*20,fy+8);x.lineTo(fx+10,fy+24);x.lineTo(fx-10,fy+14);x.closePath();x.fill()}}
  /* 地面 */const gg2=x.createLinearGradient(0,gy,0,H);gg2.addColorStop(0,shade(R.gr,.1));gg2.addColorStop(1,shade(R.gr,-.5));x.fillStyle=gg2;x.beginPath();x.moveTo(0,gy+10);for(let i=0;i<=W;i+=20)x.lineTo(i,gy+6+Math.sin(i*.07)*4);x.lineTo(W,H);x.lineTo(0,H);x.fill();x.strokeStyle='#ffffff22';x.lineWidth=2;x.beginPath();x.moveTo(0,gy+8);for(let i=0;i<=W;i+=20)x.lineTo(i,gy+4+Math.sin(i*.07)*4);x.stroke();
  const vg=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.75);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#0007');x.fillStyle=vg;x.fillRect(0,0,W,H)});
  c.drawImage(b,0,0,W,H);
  const t=performance.now()/1000,fx=R.fx;c.save();
  for(let i=0;i<18;i++){const sd=i*37.7;let px,py,col,sz;
    if(fx==='snow'){px=(sd*3+Math.sin(t+i)*20+t*12)%W;py=(t*(20+i%4*8)+sd*5)%H;col='#ffffff';sz=1.5+i%3}
    else if(fx==='rain'){px=(sd*4+t*60)%W;py=(t*260+sd*9)%H;c.strokeStyle='#a6c0ff55';c.lineWidth=1.2;c.beginPath();c.moveTo(px,py);c.lineTo(px-3,py+10);c.stroke();continue}
    else if(fx==='ember'){px=(sd*3+Math.sin(t*.7+i)*14)%W;py=H-((t*(18+i%5*6)+sd*4)%H);col=i%2?'#ffd166':'#ff7a3c';sz=1.2+i%3*.8}
    else if(fx==='void'){px=(sd*3+Math.sin(t*.4+i)*30)%W;py=H-((t*(8+i%5*3)+sd*4)%H);col='#ff9aff';sz=1+i%3}
    else if(fx==='spore'){px=(sd*3+Math.sin(t*.5+i)*24)%W;py=(t*(6+i%4*3)+sd*4)%H;col='#d8ffb0';sz=1.2+i%2}
    else{px=(sd*3+Math.sin(t*.3+i)*20)%W;py=(sd*7+Math.sin(t*.6+i)*10)%(H*.8);col='#bfe3ff';sz=1+i%2}
    c.globalAlpha=.35+.3*Math.sin(t*2+i);c.fillStyle=col;c.beginPath();c.arc(px,py,sz,0,7);c.fill()}
  if(fx==='rain'&&Math.sin(t*.7)>.985){c.globalAlpha=.25;c.fillStyle='#fff';c.fillRect(0,0,W,H)}
  c.restore()}
