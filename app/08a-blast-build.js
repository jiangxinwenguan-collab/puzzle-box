/* 彈球爆破的培養路線與場上掉落物（規則數值與小圖示；玩法在 08-blast.js，畫面在 28yk）
   - 強化卡：開場先挑一張，打爆球集能量再挑，8 條路線各 3 級，第 3 級是進化；縮骨和巨砲只能二選一
   - 掉落物：bad 的會強迫生效，要躲開 */
const BLB=(()=>{
  const R={
    tiny:{n:'縮骨砲',e:'針尖砲',c:'#3ad0ff',d:['體積 -18%，傷害 +35%','體積再 -18%，傷害再 +35%','進化：再縮再強，子彈貫穿一顆球'],no:'giant'},
    giant:{n:'巨砲',e:'巨神砲',c:'#ff8a3c',d:['體積 +15%，傷害 +60%','體積再 +15%，傷害再 +60%','進化：子彈炸到旁邊，變大時送一層護盾'],no:'tiny'},
    rapid:{n:'連射',e:'雙管連射',c:'#ffd447',d:['射速 +22%','射速再 +22%','進化：射速再升，多一根砲管']},
    fan:{n:'散彈',e:'五路齊發',c:'#5ee07a',d:['左右各多一發小子彈','兩側子彈變強','進化：一次打出五路']},
    wing:{n:'僚機',e:'追獵僚機',c:'#b388ff',d:['一台小砲跟著你一起打','再多一台小砲','進化：僚機子彈會追球，傷害更高']},
    frost:{n:'寒霜彈',e:'極寒領域',c:'#8fdcff',d:['打中的球變慢 14%','變慢 28%','進化：變慢 40%，每 10 秒全場結冰']},
    boom:{n:'連鎖爆破',e:'連環引爆',c:'#ff5a6e',d:['球打爆時炸傷附近的球','爆炸更大更痛','進化：爆炸範圍加倍，一顆引爆一串']},
    guard:{n:'護罩',e:'反擊護罩',c:'#ff9fd2',d:['每 16 秒長出一層護盾','縮短成每 12 秒','進化：每 8 秒，破掉時震傷全場']}};
  const KS=Object.keys(R);
  const ITEM={
    s:{n:'散射',c:'#12b878'},f:{n:'凍結',c:'#2a9cf0'},
    small:{n:'縮小',c:'#1ac0d8'},pow:{n:'火力',c:'#f0a010'},
    big:{n:'變大',c:'#e02a4a',bad:1},fat:{n:'增肥',c:'#a02ac0',bad:1},rust:{n:'生鏽',c:'#9a5a2a',bad:1}};
  /* 三張候選：已經在練的路線比較容易再出現 */
  const offer=(lv,rnd=Math.random)=>{const pool=KS.filter(k=>(lv[k]|0)<3&&!(R[k].no&&lv[R[k].no])),out=[];
    while(out.length<3&&pool.length){const w=pool.map(k=>lv[k]?2.2:1);let z=rnd()*w.reduce((a,b)=>a+b,0),i=0;while(i<pool.length-1&&(z-=w[i])>0)i++;const k=pool.splice(i,1)[0];if(R[k].no){const j=pool.indexOf(R[k].no);/* 開場可以同時看到兩條路，之後才互斥 */if(j>=0&&out.length===2)pool.splice(j,1)}out.push({k,l:(lv[k]|0)+1})}
    return out};
  const line=(c,L)=>{c.beginPath();L.forEach(([x,y,m])=>m?c.moveTo(x,y):c.lineTo(x,y));c.stroke()};
  /* 白色線條圖示，畫在 24×24 的範圍 */
  const G={
    tiny(c){line(c,[[-10,-10,1],[-3,-3],[-3,-8,1],[-3,-3],[-8,-3],[10,10,1],[3,3],[3,8,1],[3,3],[8,3]]);line(c,[[10,-10,1],[3,-3],[3,-8,1],[3,-3],[8,-3],[-10,10,1],[-3,3],[-3,8,1],[-3,3],[-8,3]])},
    giant(c){line(c,[[-3,-3,1],[-10,-10],[-10,-4,1],[-10,-10],[-4,-10],[3,3,1],[10,10],[10,4,1],[10,10],[4,10]]);line(c,[[3,-3,1],[10,-10],[10,-4,1],[10,-10],[4,-10],[-3,3,1],[-10,10],[-10,4,1],[-10,10],[-4,10]])},
    rapid(c){for(const y of[-8,0,8])line(c,[[-7,y+4,1],[0,y-3],[7,y+4]])},
    fan(c){line(c,[[0,9,1],[0,-10]]);line(c,[[0,9,1],[-9,-6]]);line(c,[[0,9,1],[9,-6]])},
    wing(c){c.beginPath();c.arc(0,-1,4,0,7);c.stroke();c.beginPath();c.arc(-9,6,2.4,0,7);c.moveTo(11.4,6);c.arc(9,6,2.4,0,7);c.stroke();line(c,[[-9,1,1],[-9,-5]]);line(c,[[9,1,1],[9,-5]])},
    frost(c){for(let i=0;i<3;i++){const a=i*Math.PI/3+Math.PI/6,x=Math.cos(a)*10,y=Math.sin(a)*10;line(c,[[-x,-y,1],[x,y]])}c.beginPath();c.arc(0,0,4,0,7);c.stroke()},
    boom(c){c.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?5:10.5;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.stroke()},
    guard(c){c.beginPath();c.moveTo(0,-10);c.lineTo(9,-6);c.quadraticCurveTo(9,6,0,11);c.quadraticCurveTo(-9,6,-9,-6);c.closePath();c.stroke()},
    fat(c){c.beginPath();c.moveTo(-5,-4);c.lineTo(5,-4);c.lineTo(9,9);c.lineTo(-9,9);c.closePath();c.stroke();c.beginPath();c.arc(0,-7,3,0,7);c.stroke()},
    rust(c){line(c,[[0,-9,1],[0,8],[-6,2,1],[0,8],[6,2]])}};
  G.s=G.fan;G.f=G.frost;G.small=G.tiny;G.big=G.giant;G.pow=G.boom;
  const icon=(c,k,x,y,z,col)=>{c.save();c.translate(x,y);c.scale(z/24,z/24);c.lineCap=c.lineJoin='round';c.lineWidth=3;c.strokeStyle=col||'#fff';G[k](c);c.restore()};
  /* 掉落物：好的是圓球，壞的外圈有尖刺 */
  const item=(c,w,t)=>{const I=ITEM[w.k],r=15;c.save();c.translate(w.x,w.y);if(w.life<1)c.globalAlpha=.45+.55*Math.abs(Math.sin(t*12));
    if(I.bad){c.fillStyle='#ffb0b8';c.beginPath();for(let i=0;i<20;i++){const a=i*Math.PI/10+t*1.5,q=i%2?r+1:r+7;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.fill()}
    const g=c.createRadialGradient(-5,-6,1,0,0,r);g.addColorStop(0,shade(I.c,.5));g.addColorStop(.5,I.c);g.addColorStop(1,shade(I.c,-.4));c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();icon(c,w.k,0,0,18);
    c.font='800 13px -apple-system,"PingFang TC",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3.5;c.lineJoin='round';c.strokeStyle='#140a20';c.strokeText(I.n,0,-r-14);c.fillStyle=I.bad?'#ff9aa6':'#d8fff0';c.fillText(I.n,0,-r-14);c.restore()};
  const T=(c,s,x,y,z,f,al)=>{c.font=`800 ${z}px -apple-system,"PingFang TC",system-ui,sans-serif`;c.textAlign=al||'left';c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)};
  const badge=(c,k,x,y,z)=>{c.fillStyle=shade(R[k].c,-.35);c.beginPath();c.roundRect(x-z/2,y-z/2,z,z,z*.26);c.fill();icon(c,k,x,y,z*.62)};
  const rowY=i=>206+i*96,RR=[125,502,150,46];
  /* 挑卡畫面；hit 回傳 0～2、'r'（重抽）或 -1 */
  const panel=(c,o)=>{c.fillStyle='rgba(8,10,24,.82)';c.fillRect(0,BGY,400,BGH);T(c,o.first?'開場先挑一條路線':'能量滿了，挑一張強化',200,150,22,'#fff','center');T(c,'同一條路線練到第 3 級會進化',200,178,14,'#aab4d4','center');
    o.pick.forEach((q,i)=>{const y=rowY(i),r=R[q.k],ev=q.l===3;c.fillStyle='#262f54';c.beginPath();c.roundRect(24,y,352,84,16);c.fill();if(ev){c.lineWidth=2;c.strokeStyle='#ffd166';c.stroke()}
      badge(c,q.k,66,y+42,56);T(c,ev?r.e:r.n,108,y+27,19,ev?'#ffd166':'#fff');for(let j=0;j<3;j++){c.fillStyle=j<q.l?r.c:'#465078';c.beginPath();c.arc(326+j*15,y+27,5,0,7);c.fill()}
      T(c,r.d[q.l-1],108,y+56,r.d[q.l-1].length>17?13:14.5,'#ccd4ee')});
    if(o.re>0){c.fillStyle='#3a4470';c.beginPath();c.roundRect(...RR,14);c.fill();T(c,`重抽（剩 ${o.re} 次）`,200,526,15,'#fff','center')}};
  const hit=(x,y,n,re)=>{for(let i=0;i<n;i++)if(x>=24&&x<=376&&y>=rowY(i)&&y<=rowY(i)+84)return i;return re>0&&x>=RR[0]&&x<=RR[0]+RR[2]&&y>=RR[1]&&y<=RR[1]+RR[3]?'r':-1};
  /* 練到的路線（愛心下面一排）與能量條（畫面最下面） */
  const hud=(c,o)=>{let x=26;for(const k of KS){const l=o.lv[k]|0;if(!l)continue;badge(c,k,x,BGY+58,26);for(let j=0;j<3;j++){c.fillStyle=j<l?(l===3?'#ffd166':'#fff'):'#ffffff40';c.beginPath();c.arc(x-7+j*7,BGY+77,2.4,0,7);c.fill()}x+=33}
    c.fillStyle='rgba(8,10,24,.72)';c.beginPath();c.roundRect(8,611,384,26,10);c.fill();T(c,`體積 ${Math.round(o.sz*100)}%`,18,624.5,13,o.sz>1.02?'#ff9aa6':o.sz<.98?'#8ff0ff':'#fff');T(c,`傷害 ×${o.dmg.toFixed(1)}`,96,624.5,13,'#ffe08a');
    c.fillStyle='#ffffff26';c.beginPath();c.roundRect(178,620,150,9,4.5);c.fill();if(o.en>0){c.fillStyle='#8affd0';c.beginPath();c.roundRect(178,620,Math.max(9,150*Math.min(1,o.en)),9,4.5);c.fill()}T(c,o.full?'卡已挑完':'下一張卡',382,624.5,12.5,'#cfe8e0','right')};
  /* 砲台外圍的護盾 */
  const shield=(c,cx,sz,t)=>{c.save();c.lineWidth=3;c.strokeStyle=`rgba(255,190,225,${.75+.2*Math.sin(t*5)})`;c.fillStyle='rgba(255,159,210,.14)';c.beginPath();c.arc(cx,600-22*sz,34*sz+6,0,7);c.fill();c.stroke();c.restore()};
  return{R,KS,ITEM,offer,item,icon,panel,hit,hud,shield,rowY}})();
