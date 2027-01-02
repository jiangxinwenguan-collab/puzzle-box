/* 34 領主遠征：數字門行軍。左右拖動帶隊穿門（+ × 加兵、− ÷ 減兵），擊破攔路敵軍，閃過陷阱，攻下城堡；拿金幣升級領地建築 */
const LKEY='puzzlebox.lord';
const LBLD=[{k:'兵營',d:'起始兵力',f:lv=>`${5+lv*3} 人`},{k:'鍛造所',d:'每名士兵戰力',f:lv=>`×${(1+lv*.15).toFixed(2)}`},{k:'農莊',d:'金幣收入',f:lv=>`+${lv*20}%`},{k:'號角塔',d:'援軍號角',f:lv=>lv?`+${lv*8} 人`:'未解鎖'}];
const LTITLE=['見習騎士','男爵','子爵','伯爵','侯爵','公爵','國王'];
const LCH=[
  {nm:'邊境村落',g:'#4f8f3f',road:'#c9a46a',side:'#8a6a42',deco:['tree','house','fence','bush'],fog:'#bfe3a8'},
  {nm:'幽暗森林',g:'#2d6338',road:'#8f7050',side:'#5a4028',deco:['pine','pine','mush','bush'],fog:'#9ed8a8'},
  {nm:'河谷要塞',g:'#5a8f52',road:'#aaa090',side:'#6e665a',deco:['water','rock','tree','tower'],fog:'#bfe3ff'},
  {nm:'雪山堡壘',g:'#dfe9f3',road:'#b4c0d0',side:'#7d8aa0',deco:['spine','spine','rock','snowman'],fog:'#ffffff'},
  {nm:'沙漠王城',g:'#e2bb74',road:'#c8955a',side:'#9a6a3a',deco:['cactus','palm','rock','cactus'],fog:'#ffe9b8'},
  {nm:'熔岩魔境',g:'#3a2a32',road:'#5e4c54',side:'#2a1a22',deco:['lava','dead','rock','lava'],fog:'#ff9a6a'}];
const LPRE=['石橋','橡木','霧谷','鷹岩','狼牙','銀泉','黑松','白楊','赤沙','碧湖','孤峰','金穗','鐵爪','雷鳴','月影'],LSUF=['堡','城','寨','要塞','關'];
const lLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(LKEY))}catch(e){}if(!s||typeof s!=='object')s={};if(!(s.gold>=0))s.gold=0;if(!Array.isArray(s.b)||s.b.length!==4)s.b=[0,0,0,0];return s};
const lSave=s=>{try{localStorage.setItem(LKEY,JSON.stringify(s))}catch(e){}};
const lCost=lv=>Math.round(30*Math.pow(1.55,lv));
const lApply=(c,o)=>o[0]==='聖殿'||o[0]==='弓箭'||o[0]==='盟'?c:o[0]==='+'?c+o[1]:o[0]==='−'?c-o[1]:o[0]==='×'?c*o[1]:Math.ceil(c/o[1]);
const lGood=o=>o[0]==='+'||o[0]==='×'||o[0]==='聖殿'||o[0]==='弓箭'||o[0]==='盟';
/* 關卡產生：門、敵軍、陷阱、金幣，並用最佳路線推算守軍人數 */
function lordGen(n){
  const nE=AE(n),r=rng(n*131+17),need=n<3?1:n<10?2:3,L=1500+Math.min(nE,110)*45+need*230,S=[];let y=430,c=5,k=0,foes=0;
  /* 敵軍保底：前 3 戰至少 1 隊、第 4～10 戰 2 隊、之後 3 隊，平均分散在路上 */
  while(y<L-320){
    const p=r();let t;
    if(k<2||p<.52||(c<10&&p<.75))t='gate';else if(p<.72&&n>=1&&c>=8)t='foe';else if(p<.88&&n>=3)t=r()<.5?'saw':'log';else t='coin';
    if(foes<need&&k>=2&&c>=8&&y>=430+(L-750)*(foes+1)/(need+1)&&S[S.length-1].t!=='foe')t='foe';
    if(t==='gate'){let a,b;const q=r();
      if(q<.45||c<12){const m=n>=8&&r()<.3?3:2;a=['+',Math.max(3,Math.round(c*(m-1)*(.6+.8*r())))];b=['×',m]}
      else if(q<.7){a=['+',Math.max(3,Math.round(c*(.3+.5*r())))];b=['+',Math.max(2,Math.round(c*(.1+.25*r())))]}
      else if(q<.92||n<10||c<30){a=r()<.5?['×',2]:['+',Math.max(4,Math.round(c*(.4+.6*r())))];b=r()<.5?['−',Math.max(2,Math.round(c*(.2+.4*r())))]:['÷',2]}
      else{a=['−',Math.max(2,Math.round(c*(.3+.35*r())))];b=['÷',r()<.7?2:3]}
      if(r()<.5)[a,b]=[b,a];
      S.push({t,y,o:[a,b]});c=Math.max(lApply(c,a),lApply(c,b));y+=250}
    else if(t==='foe'){const e=Math.max(3,Math.round(c*(.22+.16*r()+nE*.002)));S.push({t,y,e,n:e});c-=e;y+=230;foes++}
    else if(t==='saw'||t==='log'){S.push({t,y,ph:r()*6,sp:1.1+r()*.9+nE*.012});y+=220}
    else{const x=90+r()*220;S.push({t,y,x,got:0});y+=170}
    k++}
  const G=Math.max(5,Math.floor(c*(.45+.45*Math.min(n,59)/59+lvU(n,0,.35))));
  const dr=rng(n*977+3),D=[];for(let yy=0;yy<L+700;yy+=46+dr()*34){D.push({x:dr()<.5?8+dr()*42:350+dr()*42,y:yy,k:Math.floor(dr()*4),s:.8+dr()*.5})}
  const rn=rng(n*53+9);
  return{L:y+260,S,G,D,best:c,name:pick(rn,LPRE)+pick(rn,LSUF)};
}
/* 角色素材 */
const LSK=[{sk:'#f2cba6',hr:'#3a2410',hs:'helm',hc:'#c8d4e8',tp:'#2f6fd8',bt:'#2a3048',acc:'',ex:['belt']},{sk:'#9ac08a',hr:'#3a3040',hs:'helm',hc:'#4a4050',tp:'#c1121f',bt:'#3a2a2a',acc:'',ex:['belt','fang']}];
function lSoldier(c,x,y,col,f,foe){if(window.FIG){FIG(c,x,y+6,25,LSK[foe?1:0],{pose:'walk',ph:f,face:foe?-1:1,noShadow:0});c.strokeStyle='#5a3a1a';c.lineWidth=1.4;c.beginPath();c.moveTo(x+(foe?-6:6),y+5);c.lineTo(x+(foe?-6:6),y-17);c.stroke();c.fillStyle=foe?'#c9d2de':'#e8f1ff';c.beginPath();c.moveTo(x+(foe?-6:6),y-21);c.lineTo(x+(foe?-4.2:7.8),y-16);c.lineTo(x+(foe?-7.8:4.2),y-16);c.fill();return}lSoldier0(c,x,y,col,f,foe)}
function lSoldier0(c,x,y,col,f,foe){const im=spr(`ls|${col}|${f}|${foe?1:0}`,18,24,(x2,w,h)=>{const cx=9,O='#14101c';
    x2.fillStyle='#0004';x2.beginPath();x2.ellipse(cx,21,6,2.2,0,0,7);x2.fill();
    x2.fillStyle=shade(col,-.55);x2.fillRect(cx-4+(f?1:0),15,3,5+(f?-1:0));x2.fillRect(cx+1-(f?1:0),15,3,5+(f?0:-1));
    x2.beginPath();x2.roundRect(cx-5,8,10,9,3);const g=x2.createLinearGradient(0,8,0,17);g.addColorStop(0,shade(col,.3));g.addColorStop(1,shade(col,-.25));x2.fillStyle=g;x2.fill();x2.lineWidth=1;x2.strokeStyle=O;x2.stroke();
    x2.fillStyle='#4a3020';x2.fillRect(cx-5,13,10,1.6);
    x2.fillStyle='#ffd9b0';x2.beginPath();x2.arc(cx,6.5,3.6,0,7);x2.fill();x2.stroke();
    if(foe){x2.fillStyle='#3a3040';x2.beginPath();x2.arc(cx,5.6,3.9,Math.PI,0);x2.fill();x2.fillStyle='#e8dcc8';[[-1,1],[1,1]].forEach(([s])=>{x2.beginPath();x2.moveTo(cx+s*3,4);x2.lineTo(cx+s*5.8,.6);x2.lineTo(cx+s*2,3);x2.fill()});
      x2.fillStyle=O;x2.fillRect(cx-2,6.6,1.2,1.4);x2.fillRect(cx+.8,6.6,1.2,1.4);
      x2.strokeStyle='#8a8f9a';x2.lineWidth=1.4;x2.beginPath();x2.moveTo(cx+6,6);x2.lineTo(cx+6,17);x2.stroke();x2.fillStyle='#c9d2de';x2.beginPath();x2.moveTo(cx+6,7);x2.quadraticCurveTo(cx+10,9,cx+6,12);x2.fill()}
    else{const hg=x2.createLinearGradient(0,2,0,7);hg.addColorStop(0,'#eef4ff');hg.addColorStop(1,'#8fa0b8');x2.fillStyle=hg;x2.beginPath();x2.arc(cx,6,3.9,Math.PI*1.05,Math.PI*1.95);x2.lineTo(cx+3.9,7);x2.lineTo(cx-3.9,7);x2.fill();x2.stroke();x2.fillStyle='#ffd166';x2.fillRect(cx-.7,1,1.4,3);
      x2.strokeStyle='#a0703f';x2.lineWidth=1.3;x2.beginPath();x2.moveTo(cx+6,18);x2.lineTo(cx+6,3);x2.stroke();x2.fillStyle='#e8f1ff';x2.beginPath();x2.moveTo(cx+6,0);x2.lineTo(cx+7.8,4);x2.lineTo(cx+4.2,4);x2.fill()}
    x2.beginPath();x2.ellipse(cx-5.5,12,3.2,4,0,0,7);x2.fillStyle=foe?'#5a2a2a':shade(col,-.2);x2.fill();x2.lineWidth=1;x2.strokeStyle=O;x2.stroke();x2.fillStyle=foe?'#c9a26a':'#ffd166';x2.beginPath();x2.arc(cx-5.5,12,1.2,0,7);x2.fill()});
  c.drawImage(im,x-9,y-18,18,24)}
function lLord(c,x,y,t){const f=Math.floor(t*8)%2,b=Math.sin(t*16)*1.2;c.save();c.translate(x,y);
  SP.shadow(c,0,16,17,5,.35);
  const lg=[[-8,6],[8,6],[-6,-12],[6,-12]];lg.forEach(([a,bb],i)=>{const s=(i+f)%2?3:-3;D.rr(c,a-2,bb+2,4,10+s*.4,2,'#5a3a24')});
  c.beginPath();c.ellipse(0,-2+b*.3,11,19,0,0,7);const g=c.createLinearGradient(-11,0,11,0);g.addColorStop(0,'#7a5030');g.addColorStop(.5,'#b07a48');g.addColorStop(1,'#6a4428');c.fillStyle=g;c.fill();c.lineWidth=1.5;c.strokeStyle='#2a1a10';c.stroke();
  c.beginPath();c.ellipse(0,-22+b*.3,6,8,0,0,7);c.fillStyle='#a06c40';c.fill();c.stroke();c.fillStyle='#2a1a10';c.fillRect(-2,-30+b*.3,4,10);
  c.beginPath();c.roundRect(-9,-8+b*.3,18,15,4);c.fillStyle='#2f6fd8';c.fill();c.strokeStyle='#ffd166';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.moveTo(-8,-2+b);c.quadraticCurveTo(0,16+b,8,-2+b);c.lineTo(9,-9+b);c.lineTo(-9,-9+b);c.closePath();c.fillStyle='#c1121f';c.fill();c.strokeStyle='#5a0a10';c.lineWidth=1;c.stroke();
  D.ci(c,0,-11+b,6.5,'#ffd9b0');c.fillStyle='#d9e4f2';c.beginPath();c.arc(0,-12+b,6.8,Math.PI,0);c.fill();c.strokeStyle='#2a1a10';c.stroke();
  SP.poly(c,[[-5,-17+b],[-3,-22+b],[0,-18+b],[3,-22+b],[5,-17+b]],'#ffd166','#8a5a0a',1);
  D.ln(c,11,6+b,11,-34+b,2,'#c9a26a');SP.poly(c,[[11,-34+b],[27,-30+b+Math.sin(t*6)*2],[11,-24+b]],'#2f6fd8','#0a2a6a',1);SP.star(c,17,-29+b,2.6,'#ffd166');
  c.restore()}
function lGate(c,y,g,t,used){
  [0,1].forEach(s=>{const o=g.o[s],gd=lGood(o),x0=s?204:64,w=132,col=gd?'#3fa0ff':'#ff4d5e',sel=used&&g.side===s,dim=used&&g.side!==s;
    c.save();c.globalAlpha=dim?.25:.38+.12*Math.sin(t*5+s*2)+(sel?.3:0);const gg=c.createLinearGradient(0,y-30,0,y+8);gg.addColorStop(0,col+'00');gg.addColorStop(.6,col);gg.addColorStop(1,col+'40');c.fillStyle=gg;c.fillRect(x0,y-30,w,38);c.restore();
    c.save();c.globalAlpha=dim?.4:1;D.rr(c,x0+20,y-52,w-40,30,10,gd?'#1f5fc0':'#b3122a');c.lineWidth=2;c.strokeStyle=gd?'#9bd0ff':'#ffb0b8';c.beginPath();c.roundRect(x0+20,y-52,w-40,30,10);c.stroke();
    c.font='900 22px -apple-system,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='#0a1222';const tx=g.hide?'？':o[0]==='盟'?o[1]:o[0]+o[1];c.strokeText(tx,x0+w/2,y-36);c.fillStyle='#fff';c.fillText(tx,x0+w/2,y-36);c.restore()});
  [62,200,338].forEach(px=>{SP.shadow(c,px,y+6,10,4,.4);D.rr(c,px-7,y-58,14,64,3,'#8a93a6');D.rr(c,px-9,y-64,18,10,3,'#b8c0d0');c.fillStyle='#00000030';for(let k=0;k<4;k++)c.fillRect(px-7,y-46+k*13,14,1.5)})}
function lSaw(c,x,y,t){SP.shadow(c,x+3,y+6,22,6,.35);c.save();c.translate(x,y);c.rotate(t*12);c.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?16:22;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();const g=c.createRadialGradient(-5,-5,2,0,0,22);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#c9d2de');g.addColorStop(1,'#6a7488');c.fillStyle=g;c.fill();c.lineWidth=1.5;c.strokeStyle='#2a3040';c.stroke();D.ci(c,0,0,5,'#c1121f');c.restore()}
function lLog(c,x,y,t){SP.shadow(c,x,y+12,66,6,.35);D.rr(c,x-64,y-11,128,22,11,'#8a5a32');c.fillStyle='#6a4024';for(let i=-52;i<56;i+=18){c.fillRect(x+i,y-11,2,22)}
  for(let i=-56;i<60;i+=14){const s=((i/14|0)+Math.floor(t*10))%2?-1:1;SP.poly(c,[[x+i-3,y+s*9],[x+i,y+s*19],[x+i+3,y+s*9]],'#d8e2f0','#2a3040',1)}
  [x-64,x+64].forEach(px=>{c.beginPath();c.ellipse(px,y,5,11,0,0,7);c.fillStyle='#d6a66a';c.fill();c.strokeStyle='#6a4024';c.lineWidth=1.5;c.stroke()})}
function lCastle(c,y,G,cur,owned,ch,t){
  const wc=ch===3?'#c8d4e4':ch===4?'#d8b47a':ch===5?'#4a3a44':'#8c8f9e',dk=shade(wc,-.35),fc=owned?'#2f6fd8':'#c1121f';
  c.fillStyle=shade(wc,-.15);c.fillRect(0,y-170,400,120);bricks(c,0,y-150,400,100,34,17,wc,5);
  for(let i=0;i<400;i+=28)D.rr(c,i+2,y-162,20,16,2,wc);
  c.fillStyle='#0005';c.fillRect(0,y-52,400,6);
  [36,364].forEach(px=>{D.rr(c,px-30,y-230,60,186,6,shade(wc,.05));c.fillStyle='#0002';c.fillRect(px+10,y-230,20,186);for(let k=0;k<4;k++)D.rr(c,px-30+k*16,y-240,12,14,2,shade(wc,.05));
    SP.poly(c,[[px-34,y-238],[px,y-292],[px+34,y-238]],ch===5?'#5a1a2a':'#3a5aa8',shade(ch===5?'#5a1a2a':'#3a5aa8',-.5),2);D.ln(c,px,y-292,px,y-318,2,'#ddd');SP.poly(c,[[px,y-318],[px+20,y-312+Math.sin(t*5+px)*2],[px,y-305]],fc);
    D.rr(c,px-5,y-200,10,18,5,'#1a1420')});
  D.rr(c,140,y-210,120,166,8,shade(wc,.08));for(let k=0;k<5;k++)D.rr(c,140+k*25,y-220,16,14,2,shade(wc,.08));
  c.fillStyle='#1a1018';c.beginPath();c.moveTo(168,y-44);c.lineTo(168,y-110);c.arc(200,y-110,32,Math.PI,0);c.lineTo(232,y-44);c.fill();
  for(let k=0;k<5;k++)D.ln(c,174+k*13,y-136+(k===0||k===4?16:0),174+k*13,y-46,3,owned?'#5a4a3a00':'#6b5a44');
  D.ln(c,200,y-210,200,y-250,2.5,'#ddd');SP.poly(c,[[200,y-250],[234,y-242+Math.sin(t*4)*3],[200,y-230]],fc,shade(fc,-.5),1.5);if(owned)SP.star(c,213,y-241,4,'#ffd166');
  if(!owned&&cur>0){D.rr(c,146,y-200,108,34,10,'#2a0f14');c.lineWidth=2;c.strokeStyle='#ff6f61';c.beginPath();c.roundRect(146,y-200,108,34,10);c.stroke();D.tx(c,'守軍 '+Math.ceil(cur),200,y-182,17,'#ffe1d6')}}
function lDeco(c,k,x,y,s,ch,t){const d=LCH[ch].deco[k];c.save();c.translate(x,y);c.scale(s,s);
  if(d==='tree')tree(c,0,0,16,'#3f8f4a');
  else if(d==='bush')tree(c,0,0,9,'#4a9a4a');
  else if(d==='pine'||d==='spine'){SP.shadow(c,3,14,12,4,.3);[0,1,2].forEach(i=>SP.poly(c,[[0,-26+i*10],[14-i*1,-4+i*10],[-14+i*1,-4+i*10]],d==='spine'?(i?'#4a7a6a':'#e8f0f8'):shade('#2f7a44',-i*.12),'#0a2a1a',1));D.rr(c,-2,16,4,6,1,'#5a3a24')}
  else if(d==='house'){SP.shadow(c,0,14,20,5,.35);D.rr(c,-16,-6,32,22,2,'#e8d8b8');SP.poly(c,[[-20,-4],[0,-22],[20,-4]],'#b5523a','#5a2010',1.5);D.rr(c,-4,4,8,12,2,'#6a4024');D.rr(c,-13,0,6,6,1,'#9bd0ff')}
  else if(d==='fence'){for(let i=-14;i<=14;i+=7){D.rr(c,i-1.5,-10,3,16,1,'#a0703f')}D.rr(c,-16,-6,32,3,1,'#8a5a32');D.rr(c,-16,1,32,3,1,'#8a5a32')}
  else if(d==='mush'){D.rr(c,-3,-4,6,10,2,'#f4ead8');c.fillStyle='#d62839';c.beginPath();c.arc(0,-4,9,Math.PI,0);c.fill();c.fillStyle='#fff';[[-4,-8],[3,-9],[0,-5]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,1.4,0,7);c.fill()})}
  else if(d==='rock'){SP.poly(c,[[-14,8],[-10,-6],[0,-12],[12,-4],[14,8]],ch===3?'#9aa8bc':ch===5?'#2a2228':'#8a8478',ch===5?'#ff6a3a':'#3a3630',1.5);c.fillStyle='#ffffff30';c.beginPath();c.moveTo(-10,-6);c.lineTo(0,-12);c.lineTo(-2,-2);c.fill()}
  else if(d==='water'){c.fillStyle='#3a8ad0';c.beginPath();c.ellipse(0,0,22,12,0,0,7);c.fill();c.strokeStyle='#bfe3ff';c.lineWidth=1.5;c.beginPath();c.arc(-4,-2,5+Math.sin(t*3)*1,0,3);c.stroke()}
  else if(d==='tower'){SP.shadow(c,0,14,12,4,.35);D.rr(c,-8,-20,16,34,2,'#9a9488');SP.poly(c,[[-11,-18],[0,-32],[11,-18]],'#3a5aa8','#1a2a58',1)}
  else if(d==='snowman'){D.ci(c,0,6,8,'#f8fbff');D.ci(c,0,-6,5.5,'#f8fbff');c.fillStyle='#f8961e';c.beginPath();c.moveTo(0,-6);c.lineTo(6,-5);c.lineTo(0,-4);c.fill()}
  else if(d==='cactus'){SP.shadow(c,0,14,8,3,.3);D.rr(c,-4,-18,8,32,4,'#4a9a4a');D.rr(c,-12,-8,5,12,2.5,'#4a9a4a');D.rr(c,7,-12,5,10,2.5,'#4a9a4a')}
  else if(d==='palm'){D.ln(c,0,14,3,-14,4,'#9a6a3a');for(let i=0;i<5;i++){const a=-2.6+i*.55;c.beginPath();c.moveTo(3,-14);c.quadraticCurveTo(3+Math.cos(a)*12,-14+Math.sin(a)*12-6,3+Math.cos(a)*20,-14+Math.sin(a)*14);c.lineWidth=4;c.strokeStyle='#3f8f4a';c.stroke()}}
  else if(d==='lava'){SP.glow(c,0,0,28,'#ff6a3a',.6+.2*Math.sin(t*3+x));c.fillStyle='#ff8a3a';c.beginPath();c.ellipse(0,0,16,9,0,0,7);c.fill();c.fillStyle='#ffd166';c.beginPath();c.ellipse(-3,-1,7,3,0,0,7);c.fill()}
  else if(d==='dead'){D.ln(c,0,14,0,-14,3,'#1a1014');D.ln(c,0,-4,-9,-14,2,'#1a1014');D.ln(c,0,-8,8,-18,2,'#1a1014')}
  c.restore()}
function lBld(c,i,x,y,t){c.save();c.translate(x,y);
  if(i===0){SP.shadow(c,0,16,26,5,.35);SP.poly(c,[[-24,14],[0,-18],[24,14]],'#c9a26a','#5a3a24',2);SP.poly(c,[[-6,14],[0,2],[6,14]],'#3a2414');D.ln(c,-20,-22,20,10,2.5,'#a0703f');D.ln(c,20,-22,-20,10,2.5,'#a0703f');SP.poly(c,[[-20,-22],[-17,-28],[-14,-20]],'#e8f1ff');SP.poly(c,[[20,-22],[17,-28],[14,-20]],'#e8f1ff');SP.poly(c,[[0,-18],[0,-30],[10,-26],[0,-22]],'#2f6fd8')}
  else if(i===1){SP.shadow(c,0,16,24,5,.35);SP.glow(c,-12,0,22,'#ff8a3a',.5+.2*Math.sin(t*6));D.rr(c,-20,-4,16,18,3,'#6a5a5a');c.fillStyle='#ffb04a';c.fillRect(-16,2,8,6);c.fillStyle='#3a3a44';SP.poly(c,[[0,2],[22,2],[18,8],[14,8],[16,14],[4,14],[6,8],[2,8]],'#4a4a58','#14101c',1.5);c.save();c.translate(14,-4);c.rotate(-.6+Math.sin(t*5)*.4);D.rr(c,-1.5,-2,3,16,1,'#a0703f');D.rr(c,-6,-6,12,7,2,'#9aa4b8');c.restore()}
  else if(i===2){SP.shadow(c,0,16,26,5,.35);for(let k=0;k<4;k++)D.rr(c,-24,-2+k*5,30,3,1,k%2?'#e0c060':'#c9a040');D.rr(c,10,-14,10,28,2,'#e8d8b8');SP.poly(c,[[8,-14],[15,-22],[22,-14]],'#b5523a');c.save();c.translate(15,-12);c.rotate(t*2);for(let k=0;k<4;k++){c.rotate(Math.PI/2);D.rr(c,-2,0,4,16,1,'#f4ead8')}c.restore();D.ci(c,15,-12,2.5,'#5a3a24')}
  else{SP.shadow(c,0,16,16,5,.35);D.rr(c,-10,-20,20,36,2,'#a8a0b0');for(let k=0;k<3;k++)D.rr(c,-10+k*7,-25,5,6,1,'#a8a0b0');D.rr(c,-3,2,6,14,3,'#3a2414');c.save();c.translate(10,-26);c.rotate(-.4);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(10,-2,16,-10);c.lineTo(18,-4);c.quadraticCurveTo(10,4,0,3);c.closePath();c.fillStyle='#ffd166';c.fill();c.strokeStyle='#8a5a0a';c.lineWidth=1.2;c.stroke();c.restore()}
  c.restore()}
SCN.lord=x=>{skyGrad(x,'#6ab0e8','#cfe9ff');const r=srnd(77);x.fillStyle='#ffffffcc';for(let i=0;i<5;i++){const cx=r()*400,cy=20+r()*70;for(let k=0;k<4;k++){x.beginPath();x.arc(cx+k*14,cy+(k%2)*4,12+r()*6,0,7);x.fill()}}
  x.fillStyle='#7fb07a';x.beginPath();x.moveTo(0,220);for(let i=0;i<=400;i+=20)x.lineTo(i,190-40*Math.sin(i*.018)-r()*8);x.lineTo(400,640);x.lineTo(0,640);x.fill();
  x.fillStyle='#9aa0b4';x.fillRect(130,150,140,70);for(let i=0;i<7;i++)x.fillRect(130+i*21,141,13,12);[122,278].forEach(px=>{x.fillRect(px-14,120,28,100);SP.poly(x,[[px-18,122],[px,88],[px+18,122]],'#3a5aa8')});x.fillStyle='#2a2030';x.beginPath();x.arc(200,220,16,Math.PI,0);x.fill();
  x.save();x.translate(0,218);grassTex(x,400,422,'#4f8f3f',41,.6);x.restore()};
/* v22/v23 新遊戲：星蛇大亂鬥（貪食蛇對戰玩法原創版）
   永久升級三條分支＋出戰天賦；電腦蛇有不同個性（亂逛、膽小、獵人、圍堵、毒蛇、蛇王），競技場越後面花樣越多 */
const SKEY='puzzlebox.serp';
const sLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(SKEY))}catch(e){}if(!s||typeof s!=='object')s={};s.best=s.best|0;s.coin=s.coin|0;s.runs=s.runs|0;s.wins=s.wins|0;s.kills=s.kills|0;s.ar=s.ar|0;s.tal=s.tal|0;s.up=s.up||{};return s};
const sSave=s=>{try{localStorage.setItem(SKEY,JSON.stringify(s))}catch(e){}};
const SAR=[['新手草原','亂逛、膽小的蛇為主，混一條獵人',0,'#5ee07a'],['霓虹都市','加入圍堵蛇和會留毒霧的毒蛇',60,'#3ad0ff'],['蛇王競技場','獵人、圍堵蛇成群，還有巨大的蛇王',140,'#ff5a6e'],['經典規則場','原作規則：不比長短，頭撞到任何蛇身都出局，撞牆也出局',0,'#f4f4f4']];
const SBR=[['獵殺系','#ff5a6e',[['fang','毒牙','碰到跟你差不多長的蛇也吞得下'],['dash','獵豹衝刺','衝刺更快、體力消耗更慢'],['digest','飽餐消化','吞掉蛇時長得更多']]],
  ['生存系','#3ad0ff',[['shield','星盾','每場擋下致命一擊（3 級擋兩次）'],['len','壯碩開局','開局多 4 節'],['slim','滑溜鱗片','身體判定變小，不怕毒霧']]],
  ['收集系','#ffd447',[['mag','吸星','吃星屑的範圍變大'],['dbl','雙份星屑','星屑有機率算兩份'],['gold','招財','每場賺的星幣變多']]]];
const STAL=[['狂暴','每吞一條蛇，免費衝刺 4 秒',s=>1,'#ff5a6e'],['幻影','開場 25 秒電腦蛇看不到你',s=>s.best>=40,'#b06bff','最長到 40 節解鎖'],['分裂','被吃掉一次會留一半長度復活',s=>s.wins>=1,'#5ee07a','拿下一次第一解鎖'],['磁暴','每 10 秒把附近星屑全吸過來',s=>s.kills>=15,'#ffd447','累計吞 15 條蛇解鎖']];
const sCost=lv=>40+lv*45;
const serpCtl=()=>{try{return localStorage.getItem('puzzlebox.serpctl')==='finger'?'finger':'joy'}catch(e){return'joy'}};
const serpent={id:'serpent',cat:'act',endless:true,name:'星蛇大亂鬥',color:'#5ee07a',
  desc:'控制星蛇吃星屑變長。碰到比你短的蛇（頭或身體都行）就整條吞掉；撞上比你長的蛇身就出局；別的蛇用頭撞上你的身體，不管多長都是牠出局。繞成一圈時身體會慢慢往內收，這時放開手指會自己越繞越小圈。衝刺會消耗體力，放開就快速恢復。電腦蛇個性各不相同：有的會獵殺你、有的會繞圈圍堵、有的留毒霧。星幣可以升級三條分支、搭配出戰天賦。另有原作規則的「經典規則場」：不比長短，頭碰到任何蛇身都出局；發光的星光會逃跑，衝刺才追得到。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M16 54c8-14 20 4 28-10s-6-22 8-26" stroke="#5ee07a" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="52" cy="18" r="6" fill="#5ee07a"/><circle cx="54" cy="16" r="2" fill="#fff"/><circle cx="22" cy="24" r="4" fill="#ffd447"/><circle cx="56" cy="50" r="3" fill="#ff5a6e"/><path d="M30 60c4-2 8-2 12 0" stroke="#ff9fd2" stroke-width="6" fill="none" stroke-linecap="round"/>',
  prog(){const s=sLoad();return`<span class="new">${s.best?`最長 ${s.best} 節`:'對戰模式'}</span>`},
  lobby(pg,go,box,run){
    const s=sLoad();
    pg.innerHTML=`<div><b>${s.best}</b><small>最長紀錄</small></div><div class="sv"><b>✦ ${s.coin}</b><small>星幣</small></div><div><b>${s.wins}</b><small>拿下第一</small></div>`;
    go.textContent=s.runs?'再開一場':'開始對戰';go.onclick=run;
    const card=(on,ok,col,attr,ic,t,d)=>`<button class="dxb${on?' on':''}" ${attr} ${ok?'':'disabled'} style="--hc:${col}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="${ok?col:'#4a5d7c'}"/>${ic}</svg><b>${t}</b><small>${d}</small></button>`;
    box.innerHTML=`<section class="chap"><h3><div><span>競技場</span>每一場的對手不一樣</div></h3><div class="dxh">${SAR.map((a,i)=>{const ok=s.best>=a[2];return card(s.ar===i&&ok,ok,a[3],`data-a="${i}"`,'<path d="M10 26c6-8 12 2 20-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>',a[0],ok?a[1]:`最長到 ${a[2]} 節解鎖`)}).join('')}</div></section>`+
      `<section class="chap"><h3><div><span>操控方式</span>也可在遊戲中按暫停切換</div></h3><div class="dxu"><div><b>${serpCtlTxt()}</b></div><button data-ctl="1">切換</button></div></section>`+
      `<section class="chap"><h3><div><span>出戰天賦</span>選一個流派</div></h3><div class="dxh">${STAL.map((t,i)=>{const ok=t[2](s);return card(s.tal===i&&ok,ok,t[3],`data-t="${i}"`,'<path d="M20 9l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#fff"/>',t[0],ok?t[1]:t[4])}).join('')}</div></section>`+
      SBR.map(([bn,bc,list])=>`<section class="chap"><h3><div><span style="color:${bc}">${bn}</span>永久升級</div><small>✦ ${s.coin}</small></h3>${list.map(u=>{const lv=s.up[u[0]]|0,mx=lv>=3,c=sCost(lv);
        return`<div class="dxu"><div><b>${u[1]} <small>Lv ${lv} / 3</small></b><small>${u[2]}</small></div><button data-u="${u[0]}" ${mx||s.coin<c?'disabled':''}>${mx?'已滿':'✦ '+c}</button></div>`}).join('')}</section>`).join('')+
      `<section class="chap"><h3><div><span>認識對手</span>名字前面就是牠的個性</div></h3><p class="dxp">亂逛：只會找星屑。膽小：看到比牠長的就衝刺逃跑。獵人：專找比牠短的蛇，會繞到你前面截你。圍堵：繞著獵物轉圈，把你困在牠身體裡。毒蛇：身後留紫色毒霧，碰到會一直掉長度。蛇王：又大又慢，吞掉牠星幣大豐收。名字綠色＝比你短可以吃，紅色＝比你長要躲。</p></section>`;
    box.onclick=e=>{if(e.target.closest('[data-ctl]')){serpCtlFlip();return this.lobby(pg,go,box,run)}const a=e.target.closest('[data-a]'),t=e.target.closest('[data-t]'),u=e.target.closest('[data-u]'),s2=sLoad();
      if(a&&!a.disabled){s2.ar=+a.dataset.a;sSave(s2);beep(660,0.08);this.lobby(pg,go,box,run)}
      else if(t&&!t.disabled){s2.tal=+t.dataset.t;sSave(s2);beep(760,0.08);this.lobby(pg,go,box,run)}
      else if(u&&!u.disabled){const k=u.dataset.u,lv=s2.up[k]|0,c=sCost(lv);
        if(s2.coin>=c&&lv<3){s2.coin-=c;s2.up[k]=lv+1;sSave(s2);[660,880].forEach((f,k)=>beep(f,0.1,'sine',0.06,k*0.07));this.lobby(pg,go,box,run)}}};
  },
  start(n,el,ui){
    const sv=sLoad();sv.runs++;sSave(sv);const ar=Math.min(sv.ar,SAR.length-1),U=k=>sv.up[k]|0,tal=STAL[sv.tal]&&STAL[sv.tal][2](sv)?sv.tal:0;
    const WW=1500,WH=1500,SPC=7,T=120;
    const TIER=[['小',.8,2.8,180],['中',.92,3.8,320],['大',1,4.6,480]];
    const BEH={wander:'亂逛',coward:'膽小',hunter:'獵人',coil:'圍堵',poison:'毒蛇',king:'蛇王'};
    const roster=[[['wander',0],['wander',0],['coward',0],['coward',1],['wander',1],['hunter',1],['wander',0],['coward',0]],
      [['wander',0],['coward',1],['hunter',1],['coil',1],['poison',1],['poison',2],['hunter',2],['coward',0]],
      [['hunter',1],['coil',1],['poison',1],['coil',2],['hunter',2],['coward',1],['poison',2],['king',2]],
      [['wander',0],['wander',1],['coward',0],['hunter',1],['hunter',2],['coward',1],['wander',1],['hunter',1]]][ar];const C3=ar===3;
    const NMS=['咕嚕','啾啾','阿肥','小捲','嘶嘶','毛毛','翠翠','焰焰','金金','藍藍','布丁','麻糬'];
    const COLS=[['#ff5a6e','#ffb0b8'],['#ffd447','#fff0a0'],['#3ad0ff','#b0ecff'],['#b06bff','#e0c0ff'],['#ff9f40','#ffd8a8'],['#ff7ad9','#ffc8ee'],['#4f7bff','#b8c8ff'],['#f4f4f4','#9aa7c0']];
    const F=[],PZ=[];const food=(x,y,v,c)=>F.push({x,y,v:v||1,c:c||pick(Math.random,['#ffd447','#5ee07a','#3ad0ff','#ff9fd2','#ff9f40','#b06bff']),r:v>1?5:3.2,t:Math.random()*6});
    for(let i=0;i<420;i++)food(30+Math.random()*(WW-60),30+Math.random()*(WH-60));
    /* 原作的「逃跑星光」：值很多，但會躲開靠近的蛇，要衝刺才追得到 */
    const chase=()=>{food(60+Math.random()*(WW-120),60+Math.random()*(WH-120),6,'#fff3b0');const f=F[F.length-1];f.ch=1;f.r=6};for(let i=0;i<5;i++)chase();
    const mk=(x,y,a,len,o)=>{const s={x,y,a,len,spin:0,spinD:0,idle:0,om:0,pts:[],turn:3,alive:1,kills:0,boost:0,acc:0,...o};for(let i=0;i<len*1.2;i++)s.pts.push([x-Math.cos(a)*i*SPC,y-Math.sin(a)*i*SPC]);return s};
    const me=mk(WW/2,WH/2,-Math.PI/2,10+U('len')*4,{nm:'你',me:1,prot:5,shield:U('shield')>=3?2:U('shield')?1:0,split:tal===2?1:0,c:['#5ee07a','#c8ffd0'],turn:9,sk:1});
    const S=[me];shuffle(Math.random,NMS);
    roster.forEach(([b,t],i)=>{const [,sk,tr,rg]=TIER[t];const a=Math.random()*6.28,d=380+Math.random()*300;const king=b==='king';
      S.push(mk(clamp(WW/2+Math.cos(a)*d,80,WW-80),clamp(WH/2+Math.sin(a)*d,80,WH-80),Math.random()*6.28,king?70:[6,11,15][t]+Math.floor(Math.random()*5),
        {nm:king?'蛇王・'+NMS[i]:`${BEH[b]}・${NMS[i]}`,beh:b,tier:t,sk:king?.72:sk,turn:king?2:tr,rg,c:king?['#ffd447','#ff9f40']:b==='poison'?['#8a4bd0','#c8a0ff']:COLS[i%COLS.length],think:0,tx:0,ty:0,orb:Math.random()*6,pz:0}))});
    const rad=s=>(s.beh==='king'?10:7)+Math.min(9,s.len/14);
    let left=T,done=0,boostBtn=false,sta=1,tired=0,gold=0,rage=tal===0?2:0,magT=10;const cam={x:me.x,y:me.y,z:1};
    /* 繞圈內收：每秒往圓心收 10，收到貼著圓心就停 */
    const COIL=5.8,squeeze=(s,dt)=>{const n=Math.min(s.pts.length,Math.ceil(s.spinD/SPC));if(n<4)return;let cx=0,cy=0;for(let i=0;i<n;i++){cx+=s.pts[i][0];cy+=s.pts[i][1]}cx/=n;cy/=n;
      const min=rad(s)+8,pull=(x,y)=>{const d=hyp(x-cx,y-cy);if(d<=min)return[x,y];const k=Math.max(min,d-10*dt)/d;return[cx+(x-cx)*k,cy+(y-cy)*k]};
      for(let i=0;i<n;i++){const p=s.pts[i];s.pts[i]=pull(p[0],p[1])}[s.x,s.y]=pull(s.x,s.y)};
    const scr=(x,y)=>[(x-cam.x)*cam.z+200,(y-cam.y)*cam.z+330];
    const eatT=s=>s.me?.95+.04*U('fang'):.95;
    function kill(v,by){
      if(v.me&&v.shield>0){v.shield--;v.prot=U('shield')>=2?3:1.5;const [sx,sy]=scr(v.x,v.y);PX.ring(sx,sy,'#9be7ff',60);JOY.pop('星盾擋下了！','#9be7ff',`還剩 ${v.shield} 層`);beep(1200,0.15,'sine',0.06);v.a+=Math.PI;return}
      v.alive=0;for(let i=0;i<v.pts.length;i+=2){const p=v.pts[i];food(p[0]+(Math.random()-.5)*10,p[1]+(Math.random()-.5)*10,v.beh==='king'?3:2,v.c[0])}
      if(by){by.kills++;if(!C3)by.len+=Math.ceil(v.len*(by.me?.35+.1*U('digest'):.35))}
      if(by===me){const g=(v.beh==='king'?30:3+v.tier*4);gold+=g;sv.kills++;const [sx,sy]=scr(v.x,v.y);PX.burst(sx,sy,v.c[0],34,280,4);JOY.pop(C3?`${v.nm} 撞上你！`:`吞掉 ${v.nm}！`,v.c[0],C3?`吃掉牠掉下的星屑・✦ ${g}`:`+${Math.ceil(v.len*(.35+.1*U('digest')))} 節・✦ ${g}`);beep(1320,0.2,'sine',0.07);if(tal===0)rage=4}
      if(v.me&&v.split){v.split=0;Object.assign(v,mk(80+Math.random()*(WW-160),80+Math.random()*(WH-160),Math.random()*6,Math.max(8,Math.ceil(v.len/2)),{}),{alive:1,prot:3});JOY.pop('分裂復活！','#5ee07a','留下一半長度');return}
      if(v.me&&!done){done=1;const [sx,sy]=scr(v.x,v.y);PX.burst(sx,sy,'#5ee07a',40,300,5);beep(160,0.4,'sawtooth',0.06);setTimeout(()=>finish(false,by?(C3?`撞上 ${by.nm} 的身體`:`被 ${by.nm} 吞掉了`):C3?'撞到牆了':'被毒霧吞掉了'),900)}
      if(!v.me)v.respawn=4}
    const steer=(s,ta,dt)=>{let d=ta-s.a;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.a+=clamp(d,-s.turn*dt,s.turn*dt)};
    const seen=q=>!(q.me&&(me.prot>0||(tal===1&&A.t<25)));
    /* 多指操控：第一指搖桿/轉向；轉向時再用另一指點畫面任何地方就衝刺（放開就停），不會把搖桿中心重設 */
    const TS={st:null,bo:null};
    const tp=e=>{const cv=el.querySelector('canvas');if(!cv)return[-99,-99];const r=cv.getBoundingClientRect(),sc=r.width/400,ext=arenaH(el)-640;return[(e.clientX-r.left)/sc,(e.clientY-r.top)/sc-ext]};
    const pd=e=>{const [x,y]=tp(e);if(!TS.st)TS.st={id:e.pointerId,sx:x,sy:y,x,y};else if(!TS.bo)TS.bo=e.pointerId};
    const pm=e=>{if(TS.st&&TS.st.id===e.pointerId){const [x,y]=tp(e);TS.st.x=x;TS.st.y=y}};
    const pu=e=>{if(TS.st&&TS.st.id===e.pointerId){TS.st=null;if(TS.bo!=null){TS.bo=null}}if(TS.bo===e.pointerId)TS.bo=null};
    const cvE=el;cvE.addEventListener('pointerdown',pd);cvE.addEventListener('pointermove',pm);cvE.addEventListener('pointerup',pu);cvE.addEventListener('pointercancel',pu);
    const A=arena(el,{
      update(dt){
        if(!done)left-=dt;if(me.prot>0)me.prot-=dt;if(rage>0)rage-=dt;
        if(tal===3&&me.alive&&(magT-=dt)<=0){magT=10;for(const f of F){const d=hyp(f.x-me.x,f.y-me.y);if(d<220){f.x=me.x+(f.x-me.x)*.2;f.y=me.y+(f.y-me.y)*.2}}const [sx,sy]=scr(me.x,me.y);PX.ring(sx,sy,'#ffd447',120);beep(980,0.1,'sine',0.05)}
        const myA=me.a;
        if(me.alive&&TS.st){const t=TS.st;if(serpCtl()==='finger'){const [hx,hy]=scr(me.x,me.y),fx=t.x-hx,fy=t.y-hy;if(hyp(fx,fy)>20)steer(me,Math.atan2(fy,fx),dt)}else{const dx=t.x-t.sx,dy=t.y-t.sy;if(hyp(dx,dy)>8)steer(me,Math.atan2(dy,dx),dt)}}
        /* 衝刺體力：按住約 3 秒用完（獵豹衝刺可延長），放開約 1.2 秒回滿；用完要放開才能再衝。狂暴中免費 */
        if(!boostBtn)tired=0;
        me.boost=me.alive&&boostBtn&&(rage>0||!tired&&sta>0);
        if(!boostBtn)sta=Math.min(1,sta+dt/1.2);else if(me.boost&&!(rage>0)){sta-=dt/3*(1-.2*U('dash'));if(sta<=0){sta=0;tired=1}}
        for(const s of S){
          if(!s.alive){if(s.respawn!==undefined&&(s.respawn-=dt)<=0){const x=80+Math.random()*(WW-160),y=80+Math.random()*(WH-160);Object.assign(s,mk(x,y,Math.random()*6.28,s.beh==='king'?50:[6,11,15][s.tier]+Math.floor(Math.random()*5),{}),{alive:1,respawn:undefined,think:0})}continue}
          const a0=s.a;
          if(!s.me){
            if((s.think-=dt)<=0){s.think=s.beh==='wander'?.6:.25;let best=-1;s.tx=s.x+Math.cos(s.a)*100;s.ty=s.y+Math.sin(s.a)*100;s.boost=0;
              for(const f of F){const d=Math.abs(f.x-s.x)+Math.abs(f.y-s.y);if(d<s.rg){const v=f.v/(d+30);if(v>best){best=v;s.tx=f.x;s.ty=f.y}}}
              for(const q of S)if(q!==s&&q.alive){const d=hyp(q.x-s.x,q.y-s.y);
                if(q.len>s.len||C3||q.me){if(s.beh==='coward'&&d<220&&q.len>s.len){s.tx=s.x-(q.x-s.x)*2;s.ty=s.y-(q.y-s.y)*2;s.boost=s.len>9;break}
                  for(let i=0;i<q.pts.length;i+=4){const p=q.pts[i];if(Math.abs(p[0]-s.x)<55&&Math.abs(p[1]-s.y)<55){s.tx=s.x-(p[0]-s.x)*3;s.ty=s.y-(p[1]-s.y)*3;break}}}
                if((C3||q.len<s.len*.9)&&!(q.len>s.len&&!C3)&&d<s.rg&&A.t>8&&seen(q)){
                  if(s.beh==='hunter'){s.tx=q.x+Math.cos(q.a)*60;s.ty=q.y+Math.sin(q.a)*60;s.boost=d<170&&s.len>14;break}
                  if(s.beh==='coil'&&s.len>q.len*1.4){s.orb+=.5;const R=40+s.len*1.6;s.tx=q.x+Math.cos(s.orb)*R*.5;s.ty=q.y+Math.sin(s.orb)*R*.5;break}}}
              if(s.x<70)s.tx=s.x+200;if(s.x>WW-70)s.tx=s.x-200;if(s.y<70)s.ty=s.y+200;if(s.y>WH-70)s.ty=s.y-200}
            steer(s,Math.atan2(s.ty-s.y,s.tx-s.x),dt);
            if(s.beh==='poison'&&(s.pz-=dt)<=0){s.pz=.35;const p=s.pts[Math.min(s.pts.length-1,6)];if(p)PZ.push({x:p[0],y:p[1],t:6,by:s})}}
          const fast=s.me?1+.1*U('dash'):1;
          const sp=(s.boost?190*fast:105)*(s.sk||1)*(1+Math.min(.25,s.len/400));
          if(s.boost&&!s.me){s.acc+=dt*2.2;if(s.acc>=1){s.acc--;s.len--;const p=s.pts[s.pts.length-1];if(p)food(p[0],p[1],1,s.c[0])}}
          /* 繞圈：同一方向轉滿一圈就算。放開手指會自己接著繞、越繞越緊；圈裡的身體慢慢往圓心收 */
          if(s.me&&!TS.st&&Math.abs(s.spin)>=COIL){s.om=Math.min(s.turn,s.om*(1+.18*dt));s.a+=Math.sign(s.spin)*s.om*dt}
          const da=Math.atan2(Math.sin(s.a-(s.me?myA:a0)),Math.cos(s.a-(s.me?myA:a0)));
          if(Math.abs(da)<.4*dt){if((s.idle+=dt)>.35){s.spin=0;s.spinD=0}}
          else{s.idle=0;const sg=s.spin*da<0;s.spin+=da;if(sg&&s.spin*da>0)s.spinD=0;s.om+=(Math.abs(da)/dt-s.om)*Math.min(1,dt*4)}
          if(s.spin)s.spinD+=sp*dt;
          s.x+=Math.cos(s.a)*sp*dt;s.y+=Math.sin(s.a)*sp*dt;
          if(Math.abs(s.spin)>=COIL)squeeze(s,dt);
          if(s.x<8||s.y<8||s.x>WW-8||s.y>WH-8){s.x=clamp(s.x,8,WW-8);s.y=clamp(s.y,8,WH-8);s.a+=Math.PI*.6;s.spin=0;s.spinD=0;if(C3&&!(s.me&&me.prot>0)){kill(s,null);continue}}
          const h=s.pts[0];if(hyp(s.x-h[0],s.y-h[1])>=SPC)s.pts.unshift([s.x,s.y]);while(s.pts.length>s.len*1.2)s.pts.pop();
          const R=rad(s)+(s.me?6+U('mag')*6:4);
          for(let i=F.length-1;i>=0;i--){const f=F[i];const dx=f.x-s.x,dy=f.y-s.y;if(Math.abs(dx)<R+20&&Math.abs(dy)<R+20){const d=hyp(dx,dy);
            if(d<R){F.splice(i,1);const v=f.v*(s.me&&Math.random()<.15*U('dbl')?2:1);s.acc-=v*.35;while(s.acc<0){s.acc+=1;s.len++}if(s.me&&Math.random()<.25)beep(900+Math.random()*300,0.03,'sine',0.02)}
            else if(s.me&&d<R+20){f.x-=dx/d*120*dt;f.y-=dy/d*120*dt}}}
          /* 毒霧 */
          if(s.beh!=='poison'&&!(s.me&&U('slim')>=1))for(const z of PZ)if(Math.abs(z.x-s.x)<14&&Math.abs(z.y-s.y)<14){s.pzT=(s.pzT||0)+dt;if(s.pzT>.3){s.pzT=0;s.len--;if(s.me){const [sx,sy]=scr(s.x,s.y);PX.txt(sx,sy-20,'中毒 -1','#c8a0ff',13)}if(s.len<4)kill(s,z.by)}break}}
        for(let i=PZ.length-1;i>=0;i--)if((PZ[i].t-=dt)<=0)PZ.splice(i,1);
        /* 相撞判定：兩條兩條看，誰的頭撞上對方身體就算誰撞的（不能照名單順序，不然你永遠先被判） */
        const body=s=>rad(s)*(s.me?1-.08*U('slim'):1);
        const touch=(a,b)=>{const rr=body(a)+body(b);if(Math.abs(b.x-a.x)>b.pts.length*SPC+40||Math.abs(b.y-a.y)>b.pts.length*SPC+40)return false;
          for(let i=0;i<b.pts.length;i+=2){const p=b.pts[i];if(Math.abs(p[0]-a.x)<rr&&Math.abs(p[1]-a.y)<rr&&hyp(p[0]-a.x,p[1]-a.y)<rr*.8)return true}return false};
        const faces=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;return Math.cos(a.a)*dx+Math.sin(a.a)*dy>.5*hyp(dx,dy)};
        const safe=s=>s.me&&me.prot>0;
        /* h 的頭撞上 o 的身體 */
        const bump=(h,o)=>{if(o.me){kill(h,o);return}/* 別人撞到你：不管多長都是牠出局 */
          if(C3){if(!safe(h))kill(h,o)}
          else if(o.len<h.len*eatT(h))kill(o,h);else if(h.len<o.len*eatT(o)&&!safe(h))kill(h,o)};
        /* 兩顆頭正面對上（me 一定是 a） */
        const headOn=(a,b)=>{if(C3){if(a.me)kill(b,a);else kill(a,b)}
          else if(b.len<a.len*eatT(a))kill(b,a);else if(a.len<b.len*eatT(b)&&!safe(a))kill(a,b)};
        for(let i=0;i<S.length;i++){const a=S[i];for(let j=i+1;j<S.length&&a.alive;j++){const b=S[j];if(!b.alive)continue;
          let ab=touch(a,b),ba=touch(b,a);if(!ab&&!ba)continue;
          if(ab&&ba){const fa=faces(a,b),fb=faces(b,a);if(fa!==fb){ab=fa;ba=fb}}
          if(ab&&ba)headOn(a,b);else if(ab)bump(a,b);else bump(b,a)}}
        for(const f of F){f.t+=dt;if(f.ch){let nh=null,nd=150;for(const q of S)if(q.alive){const d=Math.abs(q.x-f.x)+Math.abs(q.y-f.y);if(d<nd){nd=d;nh=q}}if(nh){const dx=f.x-nh.x,dy=f.y-nh.y,d=hyp(dx,dy)||1;f.x=clamp(f.x+dx/d*120*dt,30,WW-30);f.y=clamp(f.y+dy/d*120*dt,30,WH-30)}}}
        if(F.filter(f=>f.ch).length<5&&Math.random()<dt*.3)chase();
        if(F.length<380&&Math.random()<.5)food(30+Math.random()*(WW-60),30+Math.random()*(WH-60));
        cam.x+=(me.x-cam.x)*Math.min(1,dt*6);cam.y+=(me.y-cam.y)*Math.min(1,dt*6);cam.z+=(clamp(1.15-me.len/260,.55,1.1)-cam.z)*Math.min(1,dt*1.5);
        if(!done&&left<=0){done=1;const rk=[...S].filter(s=>s.alive).sort((a,b)=>b.len-a.len);finish(rk[0]===me,'時間到')}
      },
      draw(c){
        if(GX13.on()){boostBtn=!!TS.bo;GX13.serp(c,{S,F,PZ,cam,me,tal,rage,boostBtn,sta,left,gold,C3,ar,rad,eatT,TS,t:A.t,WW,WH});return}const z=cam.z;D.rr(c,0,0,400,640,0,'#0b1020');c.save();c.translate(200-cam.x*z,330-cam.y*z);c.scale(z,z);
        c.fillStyle=pattern(c,'serpbg',90,78,(x,w,h)=>{x.fillStyle='#101830';x.fillRect(0,0,w,h);x.strokeStyle='#1f2c4f';x.lineWidth=2;const hx=(cx,cy)=>{x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;x.lineTo(cx+Math.cos(a)*24,cy+Math.sin(a)*24)}x.closePath();x.stroke()};hx(22,26);hx(67,65);hx(67,-13);x.fillStyle='#ffffff10';x.beginPath();x.arc(22,26,8,0,7);x.fill()});
        c.fillRect(0,0,WW,WH);c.lineWidth=10;c.strokeStyle='#ff5a6e88';c.strokeRect(0,0,WW,WH);
        const vx0=cam.x-220/z,vx1=cam.x+220/z,vy0=cam.y-350/z,vy1=cam.y+330/z;
        for(const p of PZ){if(p.x<vx0||p.x>vx1||p.y<vy0||p.y>vy1)continue;c.globalAlpha=Math.min(.5,p.t/6);D.ci(c,p.x,p.y,13,'#8a4bd0');c.globalAlpha=1}
        for(const f of F){if(f.x<vx0||f.x>vx1||f.y<vy0||f.y>vy1)continue;const p=1+Math.sin(f.t*4)*.2;if(f.ch){SP.glow(c,f.x,f.y,22,'#fff3b0',.6);SP.star(c,f.x,f.y,7*p,'#fff3b0',f.t);continue}c.globalAlpha=.25;D.ci(c,f.x,f.y,f.r*2.2*p,f.c);c.globalAlpha=1;D.ci(c,f.x,f.y,f.r*p,f.c)}
        for(const s of S){if(!s.alive)continue;const r=rad(s);if(s.me&&tal===1&&A.t<25)c.globalAlpha=.55;
          for(let i=s.pts.length-1;i>=0;i--){const p=s.pts[i];if(p[0]<vx0-20||p[0]>vx1+20||p[1]<vy0-20||p[1]>vy1+20)continue;const rr2=r*(i>s.pts.length-6?.7+.3*(s.pts.length-i)/6:1);D.ci(c,p[0],p[1],rr2,(i>>1)%3?s.c[0]:s.c[1]);if(!(i%2)&&z*rr2>4){c.fillStyle='#ffffff40';c.beginPath();c.ellipse(p[0]-rr2*.3,p[1]-rr2*.35,rr2*.35,rr2*.18,-.6,0,7);c.fill();c.fillStyle='#00000030';c.beginPath();c.arc(p[0],p[1]+rr2*.2,rr2*.22,0,7);c.fill()}}
          if(s.boost||(s.me&&rage>0&&boostBtn)){c.globalAlpha=.35;D.ci(c,s.x,s.y,r*1.8,s.c[1]);c.globalAlpha=1}
          if(s.me&&(s.prot>0||s.shield)){c.globalAlpha=s.prot>0?.3+.2*Math.sin(A.t*10):.18;D.ci(c,s.x,s.y,r*2.2,'#9be7ff');c.globalAlpha=1}
          const ex=Math.cos(s.a),ey=Math.sin(s.a);D.ci(c,s.x,s.y,r*1.1,s.c[0]);if(s.beh==='king')for(let k=-1;k<=1;k++)D.ci(c,s.x-ey*k*r*.6-ex*r*.6,s.y+ex*k*r*.6-ey*r*.6,r*.3,'#ffd447');
          {const tf=Math.sin(A.t*9+s.x)>.3;if(tf){c.strokeStyle='#ff3a5a';c.lineWidth=r*.16;c.lineCap='round';const tx=s.x+ex*r*1.15,ty=s.y+ey*r*1.15;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+ex*r*.6,ty+ey*r*.6);c.lineTo(tx+ex*r*.85-ey*r*.2,ty+ey*r*.85+ex*r*.2);c.moveTo(tx+ex*r*.6,ty+ey*r*.6);c.lineTo(tx+ex*r*.85+ey*r*.2,ty+ey*r*.85-ex*r*.2);c.stroke()}
            c.fillStyle='#00000066';for(const k of[-1,1]){c.beginPath();c.arc(s.x+ex*r*.9-ey*r*.18*k,s.y+ey*r*.9+ex*r*.18*k,r*.07,0,7);c.fill()}}
          for(const k of[-1,1]){const px=s.x+ex*r*.35-ey*r*.5*k,py=s.y+ey*r*.35+ex*r*.5*k,ang2=s.beh==='hunter'||s.beh==='coil';D.ci(c,px,py,r*.38,'#fff');c.strokeStyle='#181022';c.lineWidth=r*.07;c.beginPath();c.arc(px,py,r*.38,0,7);c.stroke();D.ci(c,px+ex*r*.12,py+ey*r*.12,r*.2,ang2?'#c00':'#111');c.fillStyle='#fff';c.beginPath();c.arc(px+ex*r*.05-r*.06,py+ey*r*.05-r*.08,r*.08,0,7);c.fill();
            c.strokeStyle='#181022';c.lineWidth=r*.12;c.lineCap='round';c.beginPath();c.moveTo(px-ex*r*.25-ey*r*.25*k,py-ey*r*.25+ex*r*.25*k);c.lineTo(px+ex*r*.2-ey*r*(ang2?.15:.3)*k,py+ey*r*.2+ex*r*(ang2?.15:.3)*k);c.stroke()}
          c.globalAlpha=1;if(s.me&&window.AV){const hr=Math.max(9,8/z);AV.headDraw(c,s.x-Math.max(28,26/z)-hr,s.y-r-12,hr)}D.tx(c,`${s.nm} ${s.len}`,s.x,s.y-r-12,Math.max(11,10/z),s.me?'#fff':(C3?'#dfeaf7':s.len<me.len*eatT(me)?'#9be7a0':s.len>me.len*1.05?'#ff8fa3':'#ffd447'))}
        c.restore();
        const rk=[...S].filter(s=>s.alive).sort((a,b)=>b.len-a.len).slice(0,5);D.rr(c,10,8,190,20+rk.length*16,12,'#0a1222cc');
        rk.forEach((s,i)=>D.tx(c,`${i+1}. ${s.nm} ${s.len}`,20,22+i*16,12,s.me?'#5ee07a':'#dfeaf7','left'));
        D.rr(c,300,8,90,40,12,'#0a1222cc');D.tx(c,`${Math.ceil(Math.max(0,left))} 秒`,345,22,16,left<15?'#ff8fa3':'#ffcf8a');D.tx(c,`✦ ${gold+Math.floor(me.len/6)}`,345,40,12,'#ffd447');
        D.tx(c,`${STAL[tal][0]}${me.shield?`・星盾 ${me.shield}`:''}${rage>0?'・狂暴中':''}${tal===1&&A.t<25?`・隱身 ${Math.ceil(25-A.t)}`:''}`,20,36+rk.length*16,11,'#c8b8ff','left');
        boostBtn=!!TS.bo;
        if(boostBtn){D.rr(c,140,600,120,26,13,'#0a1222cc');D.tx(c,rage>0?'免費衝刺中':sta>0?'衝刺中':'沒體力了',200,613,13,rage>0||!(sta>0)?'#ff5a6e':'#5ee07a')}
        if(sta<1){D.rr(c,140,630,120,8,4,'#0a1222cc');D.rr(c,140,630,Math.max(8,120*sta),8,4,sta>.3?'#5ee07a':'#ff5a6e')}
        if(TS.st&&serpCtl()!=='finger'){c.save();c.globalAlpha=.5;c.beginPath();c.arc(TS.st.sx,TS.st.sy,32,0,7);c.lineWidth=3;c.strokeStyle='#ffffff55';c.stroke();const dx=TS.st.x-TS.st.sx,dy=TS.st.y-TS.st.sy,d=Math.min(32,hyp(dx,dy))/(hyp(dx,dy)||1);D.ci(c,TS.st.sx+dx*d,TS.st.sy+dy*d,13,'#ffffff');c.restore()}
        if(A.t<4)D.tx(c,C3?'經典規則：頭別碰到任何蛇身！繞到別人前面讓牠撞你':'按住往想去的方向拖；綠色名字的蛇比你短，撞上去吞掉！',200,500,13,'#fff');
        else if(A.t<7)D.tx(c,'轉向時另一隻手指點畫面任何地方就衝刺！',200,500,13,'#fff3b0');
      }});
    function finish(win,why){if(A.done)return;const s=sLoad();const g2=Math.round((gold+Math.floor(me.len/6))*(1+.25*U('gold')));s.coin+=g2;s.kills=Math.max(s.kills,sv.kills);const nb=me.len>s.best;if(nb)s.best=me.len;if(win)s.wins++;sSave(s);
      const rk=[...S].sort((a,b)=>b.len-a.len),pos=rk.indexOf(me)+1;const txt=`${why}・長度 ${me.len}${nb?'（新紀錄）':''}・吞掉 ${me.kills} 條蛇・第 ${pos} 名・賺到 ✦ ${g2}`;
      A.end(ui,win,me.kills>=3?3:2,txt,win?'':`第 ${pos} 名`)}
    return{_S:S,destroy:A.stop,gift(){if(A.done)return'';me.len+=8;return'星蛇多長 8 節'}};
  }};
const lord={id:'lord',cat:'act',name:'領主遠征',color:'#ffb703',
  chap:LCH.map(c=>c.nm),
  desc:'出征前用金幣升級領地建築。行軍時左右拖動帶著部隊穿過數字門：藍色的「+」「×」會加兵，紅色的「−」「÷」會減兵，要算算哪邊比較划算。撞上敵軍會互相消耗，閃開鋸片和滾木，最後兵力比守軍多就攻下城堡，每 5 關還有巨人守將。攻下後剩下的士兵爬終點階梯，爬越高金幣越多。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#3d6b34"/><rect x="24" y="8" width="28" height="60" fill="#c9a46a"/><rect x="12" y="16" width="24" height="12" rx="3" fill="#1f5fc0"/><text x="24" y="25.5" font-size="9" font-weight="900" text-anchor="middle" fill="#fff">×2</text><rect x="40" y="16" width="24" height="12" rx="3" fill="#b3122a"/><text x="52" y="25.5" font-size="9" font-weight="900" text-anchor="middle" fill="#fff">−5</text><g fill="#4c8cf0" stroke="#14101c" stroke-width="1"><circle cx="30" cy="48" r="3.5"/><circle cx="38" cy="46" r="3.5"/><circle cx="46" cy="48" r="3.5"/><circle cx="34" cy="55" r="3.5"/><circle cx="42" cy="55" r="3.5"/></g><path d="M38 34l-3 6h6z" fill="#ffd166"/>',
  start(n,el,ui){const XA={};
    const fc=FREE.run('lord');if(fc)n=fc.lv;const S=lLoad(),lv=lordGen(n),ch=Math.min(5,Math.floor(n/10)),T=LCH[ch];
    /* v21 企劃①：兵種轉化門（第 2 章起）：聖殿門＝騎兵戰力 ×1.5，弓箭門＝下一隊敵軍先被射掉一半 */
    let archers=0;if(n>=10){const gs=lv.S.filter(s=>s.t==='gate');[[1,'聖殿'],[3,'弓箭']].forEach(([k,nm])=>{const g=gs[k];if(!g)return;const bad=lGood(g.o[0])?1:0;g.o[bad]=[nm,'']})}
    if(fc&&fc.gk&&!(fc.w&&fc.w.r.length))lv.G=Math.max(5,Math.round(lv.G*fc.gk));if(fc&&fc.w&&fc.w.r.length){/* 敵軍跟著你的實力走一部分：新手和你各用最划算的走法同步走一遍，敵軍佔的比例照原本、再依領先幅度打折 */
      const z=S.b,po=fc.w.po,st=(v,o,gm)=>o.map(q=>q[0]==='聖殿'?[v[0],v[1]*1.5]:q[0]==='弓箭'?v:[lApply(v[0],q)+(gm&&q[0]==='+'?q[1]*.15:0),v[1]]).sort((a,b)=>b[0]*b[1]-a[0]*a[1])[0];
      let u=[5,1],v=[5+z[0]*3+(po.includes('start')?8:0)+(po.includes('vet')?Math.min(40,Math.floor((fc.w.vet|0)*.1)):0),1+z[1]*.15];
      for(const s of lv.S){if(s.t==='gate'){u=st(u,s.o);v=st(v,s.o,po.includes('gate'))}else if(s.t==='foe'){const U=u[0]*u[1],V=v[0]*v[1],k=Math.min(.4,s.n/U),e=Math.max(3,Math.round(k*V*Math.pow(U/V,1-LWAR.PWR)));u[0]=Math.max(1,u[0]*(1-k));v[0]=Math.max(1,v[0]-e/v[1]);s.e=s.n=e}}
      const U=u[0]*u[1],V=v[0]*v[1];lv.G=Math.max(8,Math.round(V*Math.pow(U/V,1-LWAR.PWR)*LWAR.fit(fc.w)))}
    let ph='prep',cnt=0,pow=1,hornN=1,d=0,ax=200,horn=0,gold0=0,coins=0,fight=null,G=lv.G,owned=false,endT=0,res=null,flash=0,msg='',msgT=0;
    /* 原作關底：每 5 關城門有巨人守將；攻下後剩下的士兵爬「終點階梯」，爬越高金幣倍數越高 */
    let GI=n>=4&&n%5===4||fc&&fc.w&&fc.w.k?Math.max(6,Math.round(lv.G*.35)):0;const KN=fc&&fc.w&&fc.w.k;
    const U=[];const AY=500;
    const title=()=>LTITLE[Math.min(6,Math.floor(S.b.reduce((a,b)=>a+b,0)/6))];
    const stats=()=>({st:5+S.b[0]*3,pw:1+S.b[1]*.15,gb:1+S.b[2]*.2,hr:S.b[3]*8});
    const sy=wy=>AY-(wy-d);
    const R=()=>8+Math.sqrt(Math.min(50,Math.ceil(cnt)))*4.2;
    const sync=(fx,fy)=>{const m=Math.max(0,Math.min(50,Math.ceil(cnt)));while(U.length<m){const i=U.length;U.push({x:fx!=null?fx+(Math.random()-.5)*30:ax,y:fy!=null?fy:AY+20,i})}
      while(U.length>m){const u=U.pop();PX.burst(u.x,u.y-6,'#9bd0ff',3,80,2)}};
    const off=i=>{if(i===0)return[0,6];const a=i*2.39996,rr=6.2*Math.sqrt(i+.5);return[Math.cos(a)*rr,10+Math.abs(Math.sin(a))*rr*.95]};
    const WR=fc&&fc.w?LWAR.make(fc.w,{lv,n,get A(){return A},get ax(){return ax},set ax(v){ax=v},get cnt(){return cnt},set cnt(v){cnt=v;sync(ax,AY+20)},get d(){return d},hurt(k,x,why){const l=Math.max(1,Math.ceil(cnt*k));cnt-=l;PX.txt(ax,AY-60,`−${l}`,'#ff8a8a',22);flash=1;beep(150,.15,'sawtooth',.05);if(cnt<=0){cnt=0;sync();msg=why;ph='end';finish(false)}else sync();return l}}):null;if(WR&&GI)GI=Math.round(WR.giant(GI));
    const toast=(s)=>{msg=s;msgT=1.2};
    const go=()=>{const st=stats();cnt=WR?WR.begin(st.st):st.st;pow=st.pw;horn=st.hr;hornN=WR&&WR.po('horn')?2:1;ph='run';U.length=0;sync();beep(520,0.1);beep(780,0.12,'triangle',0.07,0.1)};
    const finish=ok=>{const st=stats();if(res)return;
      const base=ok?25+n*6+Math.min(240,Math.ceil(cnt)*.6):10;let earn=Math.round((base+coins*3)*st.gb);
      const stars=ok?lvStars(cnt*pow/lv.G,1,.3):0;if(ok&&stars===3)earn+=Math.round(10*st.gb);
      const steps=ok?clamp(Math.ceil(cnt/(6+n*.8)),1,10):0,mult=1+steps*.1;if(ok){earn=Math.round(earn*mult*(fc?fc.gm:1));if(fc)earn+=fc.tax;JOY.pop(`終點階梯：爬到第 ${steps} 階`,'#ffd166',`金幣 ×${mult.toFixed(1)}`)}
      if(fc)fc.sc=[ok?1:0,Math.ceil(cnt),earn,Math.ceil(G),lv.name];S.gold+=earn;lSave(S);res={ok,earn,stars,steps,mult}};
    const bRects=[0,1,2,3].map(i=>[16+(i%2)*188,196+Math.floor(i/2)*150,180,140]),goR=[60,520,280,62];
    const A=arena(el,{
      down(x,y){
        if(ph==='prep'){
          for(let i=0;i<4;i++){const b=bRects[i],br=[b[0]+12,b[1]+100,b[2]-24,32];if(inR(x,y,br)){const c=lCost(S.b[i]);if(S.b[i]>=10){toast('已經滿級');return}if(S.gold<c){toast('金幣不夠，先去打仗賺');beep(200,0.12);return}
            S.gold-=c;S.b[i]++;lSave(S);PX.burst(b[0]+b[2]/2,b[1]+50,'#ffd166',16,160,3);PX.txt(b[0]+b[2]/2,b[1]+40,`${LBLD[i].k} Lv${S.b[i]}`,'#ffd166',18);beep(660,0.1);beep(990,0.12,'triangle',0.07,0.08);return}}
          if(inR(x,y,goR))go();return}
        if(ph==='run'&&horn>0&&hyp(x-352,y-588)<30){cnt+=horn;PX.ring(ax,AY,'#ffd166',60);PX.txt(ax,AY-60,`援軍 +${horn}`,'#ffd166',22);sync(ax,AY+80);horn=--hornN>0?horn:-1;beep(392,0.2,'sawtooth',0.05);beep(523,0.3,'sawtooth',0.05,0.15)}},
      move(x,y,dx){if(ph==='run'||ph==='fight')ax=clamp(ax+dx*1.15,78,322)},
      update(dt){
        if(msgT>0)msgT-=dt;flash=Math.max(0,flash-dt*3);
        if(ph==='prep'||ph==='end'){if(ph==='end'&&(endT+=dt)>1.1&&!A.done){if(res.ok)A.end(ui,true,res.stars,`攻下${lv.name}！剩 ${Math.ceil(cnt)} 名士兵爬上終點階梯第 ${res.steps} 階（×${res.mult.toFixed(1)}），得到 ${res.earn} 金幣${fc&&fc.tax?`（含稅收 ${fc.tax}）`:''}`);else A.end(ui,false,0,`得到 ${res.earn} 金幣。回領地升級兵營和鍛造所再來。`,msg||'部隊全滅')}return}
        if(ph==='run'){d+=165*dt;if(WR){WR.run(dt);if(ph!=='run')return}
          for(const s of lv.S){if(s.done)continue;
            if(s.t==='gate'&&d>=s.y-16){s.done=1;s.side=WR?WR.side(s):ax<200?0:1;const o=s.o[s.side],before=Math.ceil(cnt);cnt=lApply(Math.ceil(cnt),o);if(WR)cnt=WR.gate(s,cnt,o);const gd=lGood(o);
              if(o[0]==='聖殿'){pow*=1.5;JOY.pop('聖殿門：化身騎兵','#ffd166','衝鋒戰力 ×1.5')}else if(o[0]==='弓箭'){archers=1;JOY.pop('弓箭門','#8ac926','下一隊敵軍先被射掉一半')}
              PX.txt(ax,AY-70,`${o[0]}${o[1]}`,gd?'#9bd0ff':'#ff8a8a',26);PX.ring(ax,AY-10,gd?'#3fa0ff':'#ff4d5e',50);beep(gd?880:220,0.12,'triangle',0.08);if(!gd)flash=1;
              if(cnt<=0){cnt=0;sync();msg='部隊被門吃光了';ph='end';finish(false);return}sync(ax,AY-30);if(Math.ceil(cnt)>before)PX.burst(ax,AY-20,'#9bd0ff',8,120,2)}
            else if(s.t==='foe'&&d>=s.y-34){if(archers){archers=0;s.n*=.5;s.e=s.n;PX.txt(ax,AY-90,'箭雨！','#8ac926',22)}if(WR&&!WR.foe(s)){s.done=1;continue}ph='fight';fight=s;s.done=1;break}
            else if((s.t==='saw'||s.t==='log')&&Math.abs(d-s.y)<R()&&!s.hit){const hx=200+Math.sin(A.t*s.sp+s.ph)*(s.t==='saw'?110:78);const hitp=s.t==='saw'?Math.abs(hx-ax)<R()+18:Math.abs(hx-ax)<R()+60;
              if(hitp){s.hit=1;const loss=Math.max(1,Math.ceil(cnt*(WR&&WR.tr('shield')?.09:.18)));cnt-=loss;PX.txt(ax,AY-60,`−${loss}`,'#ff8a8a',22);PX.burst(hx,AY,'#ff6f61',14,180,3);flash=1;beep(150,0.15,'sawtooth',0.05);if(cnt<=0){cnt=0;sync();msg='被陷阱打散了';ph='end';finish(false);return}sync()}}
            else if(s.t==='coin'&&!s.got&&Math.abs(d-s.y)<20&&Math.abs(s.x-ax)<R()+26){s.got=1;const cg=WR&&WR.po('coin')?15:5;coins+=cg;PX.txt(s.x,AY-20,`+${cg} 金幣`,'#ffd166',16);PX.burst(s.x,AY,'#ffd166',10,120,2);beep(1200,0.06);beep(1500,0.06,'triangle',0.06,0.05)}}
          if(ph==='run'&&d>=lv.L-60){d=lv.L-60;ph='siege';
            /* v21 企劃③：攻城器械（第 3 章起）：抵達城門先用投石車轟掉一部分守軍 */
            if(n>=20&&cnt>0){const k=Math.min(G*.35,Math.ceil(cnt)*.5);G=Math.max(1,G-k);PX.burst(200,AY-200,'#ff9f40',36,260,5);JOY.pop('投石車攻城！','#ff9f40','守軍 −'+Math.round(k))}
            if(WR)G=WR.siege(G);fight={n:G,e:G,siege:1}}}
        if(ph==='fight'||ph==='siege'){const f=fight,sl=WR?WR.slow(f):1,k=Math.max(sl>1?.05:1,f.e*dt/0.9/sl),kk=Math.min(k,f.n);if(WR){WR.fight(dt,f);if(ph==='end')return}f.n-=kk;cnt-=kk/(WR?WR.pow(pow):pow);
          if(Math.random()<.5){const fx=ax+(Math.random()-.5)*R()*2;PX.burst(fx,AY-R()-(ph==='siege'?28:8),Math.random()<.5?'#fff3b0':'#ff9f80',3,120,2);if(Math.random()<.15)beep(300+Math.random()*400,0.03,'square',0.025)}
          if(ph==='siege')G=f.n;
          if(cnt<=0.0001){cnt=0;sync();msg=ph==='siege'?'攻城失敗':'被敵軍擊潰';ph='end';finish(false);return}
          sync();
          if(f.n<=0){if(ph==='siege'&&GI&&!f.giant){fight={n:GI,e:GI*1.4,siege:1,giant:1};G=GI;JOY.pop(KN?`${KN}親自上陣！`:'巨人守將出現！','#ff6f61',`要再拚掉 ${GI} 兵力`);beep(110,.4,'sawtooth',.07);return}
            if(ph==='siege'){owned=true;G=0;ph='end';finish(true);PX.burst(200,AY-200,'#ffd166',30,240,4);beep(523,.2,'triangle',.08);beep(659,.2,'triangle',.08,.12);beep(784,.3,'triangle',.08,.24)}else{ph='run';fight=null;if(WR)WR.won();PX.txt(ax,AY-70,'擊破！','#fff3b0',22)}}}
        for(const u of U){const [ox,oy]=off(u.i);const tx=ax+ox,ty=AY+oy;u.x+=(tx-u.x)*Math.min(1,dt*(9-u.i*.08));u.y+=(ty-u.y)*Math.min(1,dt*(9-u.i*.08))}
      },
      draw(c){
        if(GX12.on()){GX12.lord(c,A,{x:XA,ph,ch,d,AY,ax,U,lv,cnt,fight,sy,TH:T,owned,G,flash,coins,horn,msg,msgT,Rf:R,S,st:stats(),n,GI,KN,WR,title:title(),bR:bRects,goR,cost:lCost,LB:LBLD});return}
        if(ph==='prep'){drawPrep(c);return}
        const t=A.t;
        c.fillStyle=pattern(c,'lg'+ch,120,120,(x,w,h)=>{const r=srnd(ch*7+3);x.fillStyle=T.g;x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=shade(T.g,(r()-.5)*.25);x.beginPath();x.ellipse(r()*w,r()*h,4+r()*10,2+r()*5,r()*3,0,7);x.fill()}x.lineWidth=1.2;for(let i=0;i<70;i++){const px=r()*w,py=r()*h;x.strokeStyle=shade(T.g,r()<.5?.2:-.25);x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-.5)*3,py-4);x.stroke()}});
        const X=Math.max(0,arenaH(el)-640),X2=Math.ceil(X/120)*120;c.save();c.translate(0,d%120);c.fillRect(0,-120-X2,400,780+X2);c.restore();
        c.fillStyle=T.side;c.fillRect(52,-X,10,640+X);c.fillRect(338,-X,10,640+X);
        c.fillStyle=pattern(c,'lr'+ch,140,60,(x,w,h)=>{const r=srnd(ch*11+5);x.fillStyle=T.road;x.fillRect(0,0,w,h);for(let j=0;j<3;j++)for(let i=-1;i<5;i++){const px=i*34+(j%2?17:0),py=j*20;x.fillStyle=shade(T.road,(r()-.5)*.2);x.beginPath();x.roundRect(px+1,py+1,32,18,5);x.fill();x.fillStyle='#ffffff18';x.fillRect(px+4,py+2,26,3)}});
        c.save();c.translate(62,d%60);c.fillRect(0,-60-Math.ceil(X/60)*60,276,760+Math.ceil(X/60)*60);c.restore();
        const gr=c.createLinearGradient(62,0,338,0);gr.addColorStop(0,'#0003');gr.addColorStop(.12,'#0000');gr.addColorStop(.88,'#0000');gr.addColorStop(1,'#0003');c.fillStyle=gr;c.fillRect(62,-X,276,640+X);
        for(const o of lv.D){const y=sy(o.y);if(y<-40-X||y>680)continue;lDeco(c,o.k,o.x,y,o.s,ch,t)}
        const cy=sy(lv.L);if(cy>-60-X)lCastle(c,cy+40,G,fight&&fight.siege?fight.n:G,owned,ch,t);
        const ahead=[];for(const s of lv.S){const y=sy(s.y);if(y<-80-X||y>700)continue;ahead.push([s,y])}
        if(WR)WR.under(c,sy);for(const [s,y] of ahead){
          if(s.t==='gate'){c.save();c.translate(s.dx||0,0);lGate(c,y,s,t,s.done);c.restore()}
          else if(s.t==='coin'&&!s.got){for(let k=0;k<5;k++)SP.coin(c,s.x-12+(k%3)*12,y-(k>2?10:0)+Math.sin(t*4+k)*1.5,6)}
          else if(s.t==='saw'){D.ln(c,70,y,330,y,4,'#4a4a58');lSaw(c,200+Math.sin(t*s.sp+s.ph)*110,y,t)}
          else if(s.t==='log')lLog(c,200+Math.sin(t*s.sp+s.ph)*78,y,t)}
        for(const [s,y] of ahead){if(s.t!=='foe'||s.n<=0)continue;const m=Math.min(24,Math.ceil(s.n)),cols=8,rows=Math.ceil(m/cols),by=y-rows*20-52;
          for(let i=m-1;i>=0;i--){const row=Math.floor(i/cols),w=Math.min(cols,m-row*cols),x=200+(s.px||0)+(i%cols-(w-1)/2)*32;c.save();c.translate(x,y-6-row*20);c.scale(1.5,1.5);lSoldier(c,0,0,'#c1121f',Math.floor(t*6+i)%2,1);c.restore()}
          c.save();c.translate(s.px||0,0);D.rr(c,164,by,72,30,10,'#2a0f14');c.lineWidth=2;c.strokeStyle='#ff6f61';c.beginPath();c.roundRect(164,by,72,30,10);c.stroke();D.tx(c,String(Math.ceil(s.n)),200,by+15,20,'#ffe1d6');c.restore()}
        if(fight&&fight.giant&&fight.n>0){const gy=AY-150+Math.sin(t*3)*3;SP.glow(c,200,gy,70,'#ff4d5e',.3);c.save();c.translate(200,gy);c.scale(3.2,3.2);lSoldier(c,0,0,'#7a0f1a',Math.floor(t*4)%2,1);c.restore();D.rr(c,150,gy-92,100,26,9,'#2a0f14');D.tx(c,`${KN||'巨人'} ${Math.ceil(fight.n)}`,200,gy-79,15,'#ffb0a6')}
        lLord(c,ax,AY-R()+2,t);
        const us=U.slice().sort((a,b)=>a.y-b.y),fr=Math.floor(t*9);for(const u of us)lSoldier(c,u.x,u.y,'#2f6fd8',(fr+u.i)%2,0);
        const bw=Math.max(54,String(Math.ceil(cnt)).length*12+28);D.rr(c,ax-bw/2,AY-R()-62,bw,26,10,'#0a2a6a');c.lineWidth=2;c.strokeStyle='#9bd0ff';c.beginPath();c.roundRect(ax-bw/2,AY-R()-62,bw,26,10);c.stroke();D.tx(c,String(Math.ceil(cnt)),ax,AY-R()-49,17,'#fff');
        if(flash>0){c.fillStyle=`rgba(255,40,60,${flash*.18})`;c.fillRect(0,0,400,640)}
        D.rr(c,12,10,376,34,14,'#0a1222cc');D.tx(c,lv.name,24,27,13,'#dfeaf7','left');D.bar(c,96,22,200,10,Math.min(1,d/(lv.L-60)),'#ffb703');c.save();c.translate(316,27);SP.coin(c,0,0,8);c.restore();D.tx(c,`+${coins}`,328,27,14,'#ffd166','left');
        if(horn>0&&ph!=='end'){SP.glow(c,352,588,40,'#ffd166',.4+.2*Math.sin(t*4));D.ci(c,352,588,26,'#3a2a10');c.lineWidth=3;c.strokeStyle='#ffd166';c.beginPath();c.arc(352,588,26,0,7);c.stroke();lBld(c,3,352,600,t);D.tx(c,`+${horn}`,352,624,13,'#ffd166')}
        if(WR)WR.over(c,0);if(t<3&&ph==='run')D.tx(c,'左右拖動，帶部隊走進划算的門',200,600,16,'#fff');
        if(msgT>0)D.tx(c,msg,200,300,18,'#fff');
      }});
    function drawPrep(c){const t=A.t;scene(c,'lord');
      D.rr(c,12,12,376,64,16,'#0a1222d8');D.tx(c,fc?`攻打${lv.name}`:`第 ${n+1} 戰：攻打${lv.name}`,24,34,18,'#fff','left');D.tx(c,`${T.nm}・敵方守軍 ${lv.G} 人${GI?`＋巨人守將 ${GI}`:''}`,24,58,13,'#ffb0a6','left');
      c.save();c.translate(354,30);SP.coin(c,0,0,10);c.restore();D.tx(c,String(S.gold),340,30,16,'#ffd166','right');D.tx(c,title(),376,56,13,'#9bd0ff','right');
      const st=stats();D.rr(c,12,86,376,96,16,'#0a1222b0');D.tx(c,'我的領地',24,104,13,'#8fa6c4','left');
      lLord(c,46,152,t);for(let i=0;i<Math.min(8,st.st);i++)lSoldier(c,80+i*17,166,'#2f6fd8',Math.floor(t*3+i)%2,0);
      D.tx(c,`起始 ${st.st} 人　戰力 ×${st.pw.toFixed(2)}`,230,140,14,'#fff','left');D.tx(c,st.hr?`援軍號角 +${st.hr}`:'號角塔未蓋',230,162,12,'#ffd166','left');
      for(let i=0;i<4;i++){const [x,y,w,h]=bRects[i],L=S.b[i],cst=lCost(L),ok=S.gold>=cst&&L<10;
        D.rr(c,x,y,w,h,16,'#172640e8');c.lineWidth=1.5;c.strokeStyle='#2c4570';c.beginPath();c.roundRect(x,y,w,h,16);c.stroke();
        lBld(c,i,x+40,y+48,t);D.tx(c,LBLD[i].k,x+78,y+28,16,'#fff','left');D.tx(c,`Lv ${L}`,x+78,y+50,13,'#9bd0ff','left');
        D.tx(c,`${LBLD[i].d}`,x+78,y+70,11,'#8fa6c4','left');D.tx(c,LBLD[i].f(L),x+78,y+86,12,'#dfeaf7','left');
        const bx=x+12,by=y+100,bw=w-24;SP.btn(c,bx,by,bw,30,'',L>=10?'#1f3150':ok?'#ffd166':'#1f3150');
        if(L>=10)D.tx(c,'滿級',bx+bw/2,by+16,14,'#8fa6c4');else{c.save();c.translate(bx+bw/2-26,by+16);SP.coin(c,0,0,7);c.restore();D.tx(c,`升級 ${cst}`,bx+bw/2-14,by+16,14,ok?'#2a0f14':'#8fa6c4','left')}}
      SP.btn(c,goR[0],goR[1]+Math.sin(t*3)*2,goR[2],goR[3],'出征！','#ffb703','#2a0f14');
      D.tx(c,'打仗會拿到金幣，輸了也有一點',200,602,12,'#dfeaf7');
      if(msgT>0)D.tx(c,msg,200,500,15,'#fff')}
    return{destroy:A.stop,_L:()=>({lv,n,WR,go,GI,get ph(){return ph},get cnt(){return cnt},get ax(){return ax},set ax(v){ax=v},get d(){return d},get G(){return G},get fight(){return fight},horn(){return horn}})};
  }};

