/* ===== 射箭對決：回合制對射，地形打得壞、七種武器各有用途 =====
   參考資料：Worms 系列的實際截圖與武器說明（英文維基、Worms Wiki），只取「地形可破壞、每回合自選武器、風、落水」這些玩法規則；
   地圖、武器、人物、畫面都是自己的。流程：選防具 → 輪流（走位、選武器、往後拉、放開）→ 塵埃落定換人。 */
/* 通緝榜十二人的長相：跟玩家同一套立體人偶（順序同 26zf 的 BT） */
const AFOE=[{fs:2,ey:3,sk:2,hf:6,hb:0,hc:2,tp:0,tc1:13,tc2:11,bt:1,bc1:18,sh:0,sc1:14},
{fs:3,ey:5,sk:3,hf:3,hb:0,hc:0,gl:12,tp:3,tc1:5,tc2:4,bt:0,bc1:4,sh:2,sc1:4},
{gd:1,fs:1,ey:7,sk:1,hf:4,hb:7,hc:4,tp:2,tc1:15,tc2:0,bt:13,bc1:17,sh:0,sc1:0},
{fs:5,ey:9,sk:1,hf:9,hb:0,hc:1,ht:3,htc:4,tp:8,tc1:4,tc2:3,bt:0,bc1:4,sh:2,sc1:4},
{fs:6,ey:4,sk:4,hf:1,hb:0,hc:0,fh:5,tp:9,tc1:14,tc2:10,bt:4,bc1:3,sh:2,sc1:3},
{gd:1,fs:4,ey:6,sk:2,hf:8,hb:8,hc:5,ht:1,htc:5,tp:11,tc1:9,tc2:11,bt:13,bc1:4,sh:2,sc1:5},
{fs:7,ey:10,sk:0,hf:10,hb:0,hc:1,gl:5,tp:8,tc1:2,tc2:4,bt:0,bc1:3,sh:2,sc1:2},
{gd:1,fs:2,ey:8,sk:1,hf:13,hb:4,hc:3,tp:3,tc1:12,tc2:14,bt:1,bc1:14,sh:2,sc1:14},
{fs:8,ey:12,sk:5,hf:12,hb:1,hc:6,fh:2,tp:9,tc1:10,tc2:5,bt:1,bc1:4,sh:2,sc1:4},
{gd:1,fs:3,ey:11,sk:0,hf:25,hb:4,hc:0,tp:8,tc1:18,tc2:19,bt:0,bc1:18,sh:2,sc1:4},
{fs:9,ey:14,sk:3,hf:11,hb:0,hc:2,fh:4,ht:12,tp:9,tc1:17,tc2:1,bt:0,bc1:18,sh:2,sc1:2},
{gd:1,fs:5,ey:13,sk:1,hf:5,hb:5,hc:2,tp:11,tc1:19,tc2:8,bt:1,bc1:19,sh:2,sc1:19}].map(a=>({av:Object.assign({gd:0,nk:0,er:0,bk:0,hd:0},a)}));

/* ---------- 武器：sp 滿力速度、g 重力、wd 受風倍率、b 傷害、hd 爆頭傷害、kb 擊退、R 爆炸半徑 ---------- */
const AWP={
  bow:{n:'弓箭',d:'又平又快，爆頭加倍，會被風吹偏',sp:780,g:400,wd:1,b:20,hd:40,kb:90,am:99,pose:'bow'},
  spear:{n:'重矛',d:'飛不遠但很重，能刺穿土牆',sp:620,g:640,wd:0,b:32,hd:48,kb:240,dig:80,am:3},
  axe:{n:'迴旋斧',d:'會飛回來，可以打掩體後面的人',sp:560,g:60,wd:0,b:26,hd:38,kb:120,back:.75,am:3},
  bomb:{n:'震天雷',d:'碰到就炸出大坑，最怕風',sp:660,g:520,wd:1.7,R:42,b:44,kb:430,am:2},
  tube:{n:'竹筒雷',d:'會彈跳，三秒後爆炸，不怕風',sp:580,g:560,wd:0,R:50,b:55,kb:450,fuse:3,am:2},
  multi:{n:'連珠雷',d:'落地炸開，再散成五顆小雷',sp:620,g:560,wd:.8,R:26,b:16,kb:150,am:1},
  wall:{n:'土牆符',d:'落地長出一面土牆，用來擋箭',sp:560,g:560,wd:0,am:2}},AWK=Object.keys(AWP);

/* ---------- 地形：mask 是實際碰撞（0 空、1 土、2 岩石、3 插著的箭），畫面用同一組形狀畫，兩邊永遠一致 ---------- */
const ADT=(()=>{const W=400,H=560,K=2;
  const TH=[{g:['#8a5a34','#5c3820','#2e1a14'],s:'#b98a58',gr:['#4f8f28','#9ad048'],rk:'#8b8a96',edge:'#3a1e10',sky:0},{g:['#4a5a7a','#2f3c5c','#161c34'],s:'#7088b0',gr:['#2f7a78','#6ad8c0'],rk:'#7a86b0',edge:'#0c1226',sky:1},{g:['#a8583a','#74342a','#3a1820'],s:'#d8885a',gr:['#7a9a34','#cce070'],rk:'#a09088',edge:'#40180f',sky:2}];
  const MAP=[
    o=>{o.hill([[0,430],[60,420],[120,452],[170,400],[215,322],[255,390],[300,432],[350,405],[400,410]]);o.cave(208,430,46,24);o.cave(110,502,36,15);o.rock(216,360,20);o.isl(120,300,30,12)},
    o=>{o.hill([[0,362],[92,358],[112,392],[126,560],[175,590],[225,590],[262,560],[280,392],[300,372],[400,368]]);o.isl(196,420,66,17);o.cave(24,452,44,26);o.cave(378,470,44,24);o.rock(300,410,18);o.rock(98,420,16)},
    o=>{o.hill([[0,470],[70,452],[108,492],[128,570],[158,570],[180,440],[200,268],[220,440],[245,570],[280,570],[302,486],[348,446],[400,462]]);o.cave(200,408,11,24);o.isl(118,340,32,13);o.isl(286,316,30,12);o.rock(200,318,13)},
    o=>{o.hill([[0,455],[80,450],[130,402],[178,262],[222,252],[270,392],[322,445],[400,450]]);o.cave(205,430,88,17);o.cave(200,342,22,17);o.rock(200,286,22);o.rock(150,470,15)},
    o=>{o.hill([[0,482],[84,480],[96,432],[160,428],[176,378],[234,372],[250,318],[300,312],[400,314]]);o.cave(258,388,52,25);o.cave(146,478,48,17);o.rock(262,342,18);o.isl(110,300,34,13)},
    o=>{o.hill([[0,512],[80,500],[130,560],[260,575],[320,528],[400,516]]);o.isl(54,404,56,24);o.isl(200,330,60,22);o.isl(348,372,56,24);o.isl(128,248,36,14);o.isl(276,466,40,15);o.rock(200,344,13)},
    o=>{o.hill([[0,440],[90,432],[148,458],[206,408],[256,322],[306,282],[400,280]]);o.cave(346,398,58,42);o.cave(280,412,46,26);o.rock(330,322,26);o.rock(282,342,20);o.rock(382,318,24);o.isl(150,330,34,13)},
    o=>{o.hill([[0,470],[96,450],[200,494],[300,455],[400,466]]);o.roof([[0,250],[46,276],[84,250],[124,330],[150,262],[196,372],[226,270],[270,322],[306,256],[352,284],[400,250]],190);o.rock(198,300,16);o.rock(200,498,18)},
    o=>{o.hill([[0,424],[78,414],[128,332],[200,284],[272,332],[322,414],[400,424]]);o.cave(200,452,74,92);o.isl(200,462,30,12);o.rock(200,318,22)},
    o=>{o.hill([[0,470],[108,464],[150,506],[200,470],[250,510],[298,440],[320,310],[332,272],[368,272],[382,340],[400,440]]);o.isl(258,372,34,13);o.isl(160,338,40,15);o.cave(348,420,30,24);o.rock(346,330,17)},
    o=>{o.hill([[0,436],[80,428],[136,398],[200,384],[264,398],[320,428],[400,432]]);o.cave(118,512,32,54);o.cave(200,512,34,74);o.cave(282,512,32,54);o.rock(160,450,14);o.rock(241,450,14);o.isl(200,276,40,14)},
    o=>{o.hill([[0,332],[100,322],[200,272],[300,322],[400,332]]);for(const q of[[62,424,48,32],[170,366,40,25],[250,448,50,28],[342,414,50,36],[146,484,42,20],[292,352,26,16],[118,384,24,14]])o.cave(...q);o.rock(210,410,20);o.rock(300,388,15)}];
  /* 出生點：x 與從哪個高度往下找地面（在洞裡的要從洞裡開始找） */
  const SP0=[[46,0,352,0],[46,0,348,0],[46,0,350,0],[44,0,356,0],[44,0,352,0],[46,0,350,0],[44,0,350,392],[44,400,356,400],[40,0,360,0],[44,0,350,0],[44,0,356,0],[50,0,344,410]];
  const cvs=()=>{const v=document.createElement('canvas');v.width=W*K;v.height=H*K;const q=v.getContext('2d');q.scale(K,K);return[v,q]};
  function make(i,seed){const r=srnd(seed*7919+i*131+17);for(let k=0;k<4;k++)r();const th=TH[[0,2,0,1,2,2,0,1,2,1,0,1][i]],j=n=>(r()-.5)*2*n,[sh,s]=cvs(),[rm,m]=cvs(),RK=[],mask=new Uint8Array(W*H);
    const curve=(q,L)=>{q.moveTo(L[0][0],L[0][1]);for(let k=1;k<L.length-1;k++){const a=L[k],b=L[k+1];q.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}const e=L[L.length-1];q.lineTo(e[0],e[1])};
    const blob=(q,x,y,rx,ry)=>{q.beginPath();const p=[];for(let k=0;k<12;k++){const a=k/12*6.2832,f=1+j(.10);p.push([x+Math.cos(a)*rx*f,y+Math.sin(a)*ry*f])}for(let k=0;k<12;k++){const a=p[k],b=p[(k+1)%12],X=(a[0]+b[0])/2,Y=(a[1]+b[1])/2;k?0:q.moveTo((p[11][0]+a[0])/2,(p[11][1]+a[1])/2);q.quadraticCurveTo(a[0],a[1],X,Y)}q.closePath();q.fill()};
    const o={hill(L){s.beginPath();s.moveTo(-5,H+5);const Q=L.map(([x,y],k)=>[x+(k&&k<L.length-1?j(5):0),y+j(7)]);Q[0][0]=-5;Q[Q.length-1][0]=W+5;s.lineTo(Q[0][0],Q[0][1]);const P=Q.slice();for(let k=1;k<P.length-1;k++){const a=P[k],b=P[k+1];s.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}s.lineTo(P[P.length-1][0],P[P.length-1][1]);s.lineTo(W+5,H+5);s.closePath();s.fill()},
      roof(L,t){s.beginPath();s.moveTo(-5,t+j(4));for(let x=0;x<=W+5;x+=27)s.lineTo(x,t+j(8));s.lineTo(W+5,L[L.length-1][1]);const Q=L.slice().reverse();for(let k=1;k<Q.length;k++){const a=Q[k-1],b=Q[k];s.quadraticCurveTo((a[0]+b[0])/2,Math.min(a[1],b[1])+4,b[0]+j(3),b[1]+j(6))}s.closePath();s.fill()},
      cave(x,y,rx,ry){s.globalCompositeOperation='destination-out';blob(s,x+j(4),y+j(4),rx,ry);s.globalCompositeOperation='source-over'},
      isl(x,y,rx,ry){x+=j(6);y+=j(6);s.beginPath();const L=[[x-rx,y-ry*.35],[x-rx*.5,y-ry*.75],[x,y-ry*.6],[x+rx*.55,y-ry*.8],[x+rx,y-ry*.3],[x+rx*.72,y+ry*.5],[x+rx*.32,y+ry*.8],[x+rx*.08,y+ry*1.7],[x-rx*.28,y+ry*.9],[x-rx*.7,y+ry*.55]];const n=L.length;s.moveTo((L[n-1][0]+L[0][0])/2,(L[n-1][1]+L[0][1])/2);for(let k=0;k<n;k++){const a=L[k],b=L[(k+1)%n];s.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}s.closePath();s.fill()},
      rock(x,y,R){const p=[];for(let k=0;k<9;k++){const a=k/9*6.2832+j(.12),f=R*(1+j(.16));p.push([x+Math.cos(a)*f*1.15,y+Math.sin(a)*f*.9])}RK.push({p,x,y,R})}};
    MAP[i](o);
    const path=(q,p)=>{q.beginPath();p.forEach((a,k)=>k?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));q.closePath()};
    for(const k of RK){path(s,k.p);s.fill();path(m,k.p);m.fill()}
    const read=()=>{const t=document.createElement('canvas');t.width=W;t.height=H;const q=t.getContext('2d',{willReadFrequently:true});q.drawImage(sh,0,0,W,H);const a=q.getImageData(0,0,W,H).data;q.clearRect(0,0,W,H);q.drawImage(rm,0,0,W,H);const b=q.getImageData(0,0,W,H).data;for(let k=0;k<W*H;k++)mask[k]=b[k*4+3]>127?2:a[k*4+3]>127?1:0};
    read();
    /* 站的位置：腳下墊平，頭上留出站得下的空間 */
    const D0=SP0[i],spawn=[[D0[0],D0[1]],[D0[2],D0[3]]].map(([x,y0])=>{let y=y0;while(y<H-40&&!mask[y*W+x])y++;y=Math.min(y,500);s.fillRect(x-17,y,34,12);for(const q of[s,m]){q.globalCompositeOperation='destination-out';q.beginPath();q.roundRect(x-15,y-74,30,74,10);q.fill();q.globalCompositeOperation='source-over'}s.fillRect(x-17,y,34,12);return{x,y}});read();
    /* ---- 上色 ---- */
    const [vis,v]=cvs(),[rk,z]=cvs(),g=v.createLinearGradient(0,190,0,H);g.addColorStop(0,th.g[0]);g.addColorStop(.5,th.g[1]);g.addColorStop(1,th.g[2]);v.fillStyle=g;v.fillRect(0,0,W,H);
    /* 一層一層的土 */
    for(let k=0;k<16;k++){const y=180+k*25+j(6),a=r()*6;v.beginPath();v.moveTo(0,y);for(let x=0;x<=W;x+=10)v.lineTo(x,y+Math.sin(x*.021+a)*9+Math.sin(x*.063+a*2)*3);v.lineTo(W,y+9);for(let x=W;x>=0;x-=10)v.lineTo(x,y+7+Math.sin(x*.021+a+.3)*9+Math.sin(x*.07+a)*3);v.closePath();v.fillStyle=k&1?'rgba(0,0,0,.15)':'rgba(255,220,170,.09)';v.fill()}
    /* 埋在土裡的石頭：下面有影子、上面有亮邊 */
    for(let k=0;k<150;k++){const x=r()*W,y=180+r()*380,R=2.5+r()*r()*11,f=.55+r()*.25,a=j(.5);v.save();v.translate(x,y);v.rotate(a);v.fillStyle='rgba(10,4,8,.34)';v.beginPath();v.ellipse(1,R*.22+1.2,R*1.06,R*f*1.08,0,0,7);v.fill();const q=v.createLinearGradient(0,-R*f,0,R*f);q.addColorStop(0,shade(th.s,.14));q.addColorStop(.55,shade(th.s,-.22));q.addColorStop(1,shade(th.s,-.5));v.fillStyle=q;v.beginPath();v.ellipse(0,0,R,R*f,0,0,7);v.fill();v.fillStyle='rgba(255,255,255,.16)';v.beginPath();v.ellipse(-R*.25,-R*f*.42,R*.42,R*f*.2,0,0,7);v.fill();v.restore()}
    /* 化石貝殼和樹根 */
    for(let k=0;k<5;k++){const x=20+r()*360,y=330+r()*180,R=5+r()*4;v.strokeStyle='rgba(255,236,200,.42)';v.lineWidth=1.5;v.beginPath();for(let a=0;a<14;a+=.3){const q=R*(1-a/15);v.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}v.stroke()}
    for(let k=0;k<700;k++){v.fillStyle=k&1?'rgba(0,0,0,.16)':'rgba(255,235,200,.13)';v.fillRect(r()*W,170+r()*390,1+r()*1.4,1+r()*1.2)}
    v.globalCompositeOperation='destination-in';v.setTransform(1,0,0,1,0,0);v.drawImage(sh,0,0);v.setTransform(K,0,0,K,0,0);
    /* 岩石：一片片切面 */
    for(const q of RK){z.save();path(z,q.p);z.clip();q.p.forEach((a,k)=>{const b=q.p[(k+1)%q.p.length],nx=(a[0]+b[0])/2-q.x,ny=(a[1]+b[1])/2-q.y,l=(-ny*.8-nx*.45)/Math.hypot(nx,ny);z.fillStyle=shade(th.rk,l*.34-.10+j(.05));z.beginPath();z.moveTo(q.x-2,q.y-2);z.lineTo(a[0],a[1]);z.lineTo(b[0],b[1]);z.fill()});z.strokeStyle='rgba(8,6,16,.42)';z.lineWidth=1;for(let k=0;k<3;k++){let x=q.x+j(q.R*.7),y=q.y-q.R*.8;z.beginPath();z.moveTo(x,y);for(let n=0;n<4;n++){x+=j(5);y+=q.R*.4;z.lineTo(x,y)}z.stroke()}z.restore();path(z,q.p);z.strokeStyle='rgba(14,8,18,.75)';z.lineWidth=1.6;z.stroke();z.strokeStyle='rgba(255,255,255,.30)';z.lineWidth=1;z.beginPath();q.p.slice(4,8).forEach((a,k)=>k?z.lineTo(a[0]+.6,a[1]+1.4):z.moveTo(a[0]+.6,a[1]+1.4));z.stroke()}
    z.globalCompositeOperation='destination-in';z.setTransform(1,0,0,1,0,0);z.drawImage(rm,0,0);z.setTransform(K,0,0,K,0,0);z.globalCompositeOperation='source-over';
    /* 邊緣：靠外面一圈變暗、左上受光，看起來有厚度 */
    const [iv,q]=cvs();q.fillRect(0,0,W,H);q.globalCompositeOperation='destination-out';q.setTransform(1,0,0,1,0,0);q.drawImage(sh,0,0);
    v.globalCompositeOperation='source-atop';v.setTransform(1,0,0,1,0,0);const edge=(col,bl,dx,dy)=>{v.shadowColor=col;v.shadowBlur=bl;v.shadowOffsetX=dx+W*K*2;v.shadowOffsetY=dy;v.drawImage(iv,-W*K*2,0)};edge('rgba(10,4,12,.55)',26,0,-10);edge(th.edge,7,0,-2);edge('rgba(255,225,170,.35)',5,3,5);v.shadowColor='transparent';v.shadowOffsetX=v.shadowOffsetY=v.shadowBlur=0;v.setTransform(K,0,0,K,0,0);
    /* 草皮：只長在朝上的面 */
    const top=[];for(let x=0;x<W;x++)for(let y=1;y<H-30;y++)if(mask[y*W+x]&&!mask[(y-1)*W+x]){let e=1;while(e<9&&!mask[Math.max(0,y-1-e)*W+x])e++;if(e>8&&mask[y*W+x]===1)top.push([x,y])}
    const flat=([x,y])=>{let n=0;for(const d of[-4,4]){const X=x+d;if(X<0||X>=W){n++;continue}for(let k=-6;k<=6;k++)if(mask[(y+k)*W+X]&&!mask[(y+k-1)*W+X]){n++;break}}return n>1};
    const G=top.filter(flat);for(const[x,y]of G){const h=5+Math.sin(x*.5)*1.5+r()*3;v.fillStyle=shade(th.gr[0],-.35);v.fillRect(x-.5,y,2,h+1.5);v.fillStyle=th.gr[0];v.fillRect(x-.5,y,2,h);v.fillStyle=th.gr[1];v.fillRect(x-.5,y,2,1.8)}
    v.globalCompositeOperation='source-over';v.lineCap='round';for(const[x,y]of G){if(r()<.42){const l=3+r()*4.5,d=j(2.6);v.strokeStyle=r()<.5?th.gr[0]:th.gr[1];v.lineWidth=1.1;v.beginPath();v.moveTo(x,y+1.5);v.quadraticCurveTo(x+d*.2,y-l*.5,x+d,y-l);v.stroke()}
      if(r()<.022){const C=['#fff4d0','#ff9fc8','#ffd23a','#ffffff'][r()*4|0];for(let k=0;k<5;k++){v.fillStyle=C;v.beginPath();v.arc(x+Math.cos(k*1.256)*2,y-4+Math.sin(k*1.256)*2,1.5,0,7);v.fill()}v.fillStyle='#e88a10';v.beginPath();v.arc(x,y-4,1.2,0,7);v.fill()}}
    /* 小樹叢當裝飾（只是畫，不擋箭） */
    for(let k=0;k<G.length;k+=1){const[x,y]=G[k];if(r()<.012&&spawn.every(u=>Math.abs(u.x-x)>30)){for(let n=0;n<7;n++){const X=x+j(9),Y=y-3-r()*9,R=4+r()*4,q=v.createRadialGradient(X-1,Y-2,.5,X,Y,R);q.addColorStop(0,th.gr[1]);q.addColorStop(1,shade(th.gr[0],-.3));v.fillStyle=q;v.beginPath();v.arc(X,Y,R,0,7);v.fill()}}}
    const at=(x,y)=>{x|=0;y|=0;return x<0||x>=W||y<0?0:y>=H?0:mask[y*W+x]};
    const erase=(q,x,y,R)=>{q.globalCompositeOperation='destination-out';q.beginPath();q.arc(x,y,R,0,7);q.fill();q.globalCompositeOperation='source-over'};
    function carve(x,y,R,rim){const R2=R*.5;for(let b=Math.max(0,Math.floor(y-R));b<=Math.min(H-1,y+R);b++)for(let a=Math.max(0,Math.floor(x-R));a<=Math.min(W-1,x+R);a++){const d=Math.hypot(a-x,b-y),n=b*W+a;if(d<=R&&mask[n]&&(mask[n]!==2||d<=R2))mask[n]=0}
      /* 坑邊一圈燒焦的顏色 */
      if(rim){v.globalCompositeOperation='source-atop';for(const[w,k]of[[12,'rgba(20,8,8,.30)'],[7,'rgba(26,10,8,.55)'],[2.4,shade(th.s,.05)]]){v.strokeStyle=k;v.lineWidth=w;v.beginPath();v.arc(x,y,R+(w<3?1:0),0,7);v.stroke()}v.globalCompositeOperation='source-over'}
      erase(v,x,y,R);erase(z,x,y,R2)}
    /* 插進土裡的箭：可以當踏腳 */
    function stick(x,y,a){const c=Math.cos(a),s_=Math.sin(a);ADART(v,x+c*4,y+s_*4,a,'bow');for(let k=0;k<22;k++)for(let e=0;e<2;e++){const X=Math.round(x-c*k),Y=Math.round(y-s_*k)+e,n=Y*W+X;if(X>=0&&X<W&&Y>=0&&Y<H&&!mask[n])mask[n]=3}}
    /* 長出一面土牆；人站的地方不長 */
    function grow(x,y,units){x=Math.max(14,Math.min(W-14,x));for(const u of units)if(Math.abs(u.x-x)<24&&y>u.y-70&&y-62<u.y)x=u.x+(x<u.x?-25:25);while(y<H-40&&!at(x,y))y++;const w=11,h=62,p=[];v.save();v.beginPath();v.moveTo(x-w-3,y+8);v.lineTo(x-w,y-h+7);v.quadraticCurveTo(x-w+2,y-h,x,y-h-1);v.quadraticCurveTo(x+w-2,y-h,x+w,y-h+7);v.lineTo(x+w+3,y+8);v.closePath();const q=v.createLinearGradient(x-w,0,x+w,0);q.addColorStop(0,shade(th.s,.12));q.addColorStop(.5,th.g[0]);q.addColorStop(1,th.g[1]);v.fillStyle=q;v.fill();v.strokeStyle=th.edge;v.lineWidth=1.6;v.stroke();v.clip();for(let k=0;k<6;k++){v.strokeStyle='rgba(20,8,6,.35)';v.lineWidth=1.4;v.beginPath();v.moveTo(x-w-3,y-h+10+k*10);v.lineTo(x+w+3,y-h+7+k*10);v.stroke()}v.fillStyle=th.gr[0];v.fillRect(x-w,y-h-2,w*2,5);v.fillStyle=th.gr[1];v.fillRect(x-w,y-h-2,w*2,2);v.restore();
      for(let b=y-h;b<y+8;b++)for(let a=Math.ceil(x-w);a<=x+w;a++)if(a>=0&&a<W&&b>=0&&b<H&&!mask[b*W+a]&&!units.some(u=>Math.abs(u.x-a)<9&&b>u.y-62&&b<u.y))mask[b*W+a]=1;return[x,y-h/2]}
    return{W,H,mask,at,carve,stick,grow,spawn,th,draw(c){c.drawImage(vis,0,0,W,H);c.drawImage(rk,0,0,W,H)}}}
  return{make}})();

/* ---------- 武器的樣子：箭和矛直接畫，其他做成小圖；選單、手上、飛在空中都用同一張 ---------- */
function ADART(c,x,y,a,k){c.save();c.translate(x,y);c.rotate(a);const sp=k==='spear',L=sp?44:27,w=sp?3.6:2.2;c.lineCap='round';for(const[z,q]of[[w+1.6,'#2a1404'],[w,'#a8682e'],[w*.4,'#ffdca0']]){c.strokeStyle=q;c.lineWidth=z;c.beginPath();c.moveTo(-L,0);c.lineTo(-3,0);c.stroke()}
  const s=sp?1.7:1,g=c.createLinearGradient(0,-5*s,0,5*s);g.addColorStop(0,'#fff');g.addColorStop(.5,'#b8c4dc');g.addColorStop(1,'#4a5474');c.fillStyle=g;c.strokeStyle='#1c2036';c.lineWidth=1;c.beginPath();c.moveTo(6*s,0);c.lineTo(-5*s,-4.2*s);c.lineTo(-2.6*s,0);c.lineTo(-5*s,4.2*s);c.closePath();c.fill();c.stroke();
  if(sp){c.fillStyle='#e0322a';c.beginPath();c.moveTo(-9,-2);c.quadraticCurveTo(-14,3,-11,9);c.lineTo(-16,7);c.quadraticCurveTo(-16,2,-13,-2);c.fill()}else for(const d of[-1,1]){c.fillStyle=d<0?'#ff5a4a':'#c01a2a';c.beginPath();c.moveTo(-L+8,0);c.lineTo(-L+3,d*5);c.lineTo(-L-5,d*5);c.lineTo(-L-1,0);c.fill()}c.restore()}
const AWD={
  axe(q){q.lineCap='round';q.strokeStyle='#5a3216';q.lineWidth=12;q.beginPath();q.moveTo(46,134);q.quadraticCurveTo(70,86,112,34);q.stroke();q.strokeStyle='#b87a3c';q.lineWidth=6;q.stroke();q.fillStyle='#c8d2e6';q.beginPath();q.moveTo(88,46);q.quadraticCurveTo(108,10,146,18);q.quadraticCurveTo(150,62,118,82);q.quadraticCurveTo(116,62,88,46);q.fill();q.fillStyle='#8c98b8';q.beginPath();q.moveTo(88,46);q.lineTo(104,40);q.lineTo(118,62);q.lineTo(118,82);q.fill();q.fillStyle='#e0322a';q.fillRect(56,104,14,14)},
  bomb(q){q.fillStyle='#2c3148';q.beginPath();q.arc(76,92,48,0,7);q.fill();q.fillStyle='#e8b040';q.fillRect(30,84,92,14);q.fillStyle='#454c6c';q.fillRect(64,32,26,18);q.strokeStyle='#d8b070';q.lineWidth=7;q.lineCap='round';q.beginPath();q.moveTo(78,34);q.quadraticCurveTo(88,10,112,20);q.stroke();q.fillStyle='#ffb020';q.beginPath();q.arc(116,20,11,0,7);q.fill();q.fillStyle='#fff6c0';q.beginPath();q.arc(116,20,5,0,7);q.fill()},
  tube(q){q.save();q.translate(80,84);q.rotate(-.6);q.fillStyle='#5a9a34';q.beginPath();q.roundRect(-54,-24,108,48,12);q.fill();q.fillStyle='#8ed050';q.fillRect(-54,-16,108,12);q.fillStyle='#356a1e';q.fillRect(-22,-25,7,50);q.fillRect(16,-25,7,50);q.fillStyle='#e8e0b0';q.beginPath();q.ellipse(54,0,9,23,0,0,7);q.fill();q.strokeStyle='#d8b070';q.lineWidth=7;q.beginPath();q.moveTo(56,0);q.quadraticCurveTo(76,-10,72,-30);q.stroke();q.fillStyle='#ff8a20';q.beginPath();q.arc(72,-32,10,0,7);q.fill();q.restore()},
  multi(q){for(const[x,y,k]of[[50,102,'#7a3cc0'],[108,102,'#7a3cc0'],[80,106,'#9a54e0'],[62,66,'#9a54e0'],[100,66,'#7a3cc0']]){q.fillStyle=k;q.beginPath();q.arc(x,y,27,0,7);q.fill();q.fillStyle='rgba(255,255,255,.35)';q.beginPath();q.arc(x-8,y-9,8,0,7);q.fill()}q.strokeStyle='#ffd070';q.lineWidth=6;q.beginPath();q.moveTo(80,44);q.quadraticCurveTo(78,20,98,16);q.stroke();q.fillStyle='#ffb020';q.beginPath();q.arc(100,16,10,0,7);q.fill()},
  wall(q){q.save();q.translate(80,80);q.rotate(.16);q.fillStyle='#ffe08a';q.beginPath();q.roundRect(-34,-62,68,124,6);q.fill();q.strokeStyle='#c83a20';q.lineWidth=6;q.strokeRect(-26,-54,52,108);q.fillStyle='#c83a20';q.font='900 58px system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText('土',0,4);q.restore()}};
const AWI=(c,k,x,y,z,a)=>{c.save();c.translate(x,y);if(k==='bow'||k==='spear'){c.rotate(a==null?-.7:a);const s=z/(k==='bow'?44:58);c.scale(s,s);if(k==='bow'){ABOW(c,-6,0,0,7)}else ADART(c,24,0,0,'spear')}else{if(a)c.rotate(a);const im=GX10.on()?PUFF('adw'+k,160,AWD[k],{h:.7}):spr('adw'+k,160,160,AWD[k]);c.drawImage(im,-z/2,-z/2,z,z)}c.restore()};
function ABOW(c,x,y,a,pull){c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';for(const[z,k]of[[5,'#2a1002'],[3.4,'#a8602a'],[1.3,'#ffcf90']]){c.strokeStyle=k;c.lineWidth=z;c.beginPath();c.moveTo(3,-18);c.quadraticCurveTo(19,-8,16,0);c.quadraticCurveTo(19,8,3,18);c.stroke()}c.strokeStyle='#fff';c.lineWidth=1.1;c.beginPath();c.moveTo(3,-18);c.lineTo(3-pull*1.1,0);c.lineTo(3,18);c.stroke();c.restore();if(pull>0)ADART(c,x+Math.cos(a)*(25-pull),y+Math.sin(a)*(25-pull),a,'bow')}

/* 7 射箭對決 */
const archery={id:'archery',cat:'act',name:'射箭對決',color:'#8ac926',desc:'輪流出手，把對手打光血或打進水裡就贏。每回合可以先走幾步，再從七種武器挑一種：弓箭爆頭加倍、重矛刺穿土牆、迴旋斧繞到掩體後面、震天雷炸大坑、竹筒雷會彈跳、連珠雷散成五顆、土牆符拿來擋箭。地形都打得壞，注意風向。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M18 20Q34 38 18 56" fill="none" stroke="#8ac926" stroke-width="4"/><path d="M18 38H58" stroke="#dfeaf7" stroke-width="3"/><path d="M58 38L50 33V43Z" fill="#dfeaf7"/>',
  start(n,el,ui){const XA={},fc=FREE.run('archery');if(fc)n=fc.v;const nE=fc?fc.nE:AE(n),ix=(fc?fc.i|0:n)%12,FL=AFOE[ix],
      r=rng(n*503+2+(fc?fc.sd:0)),WLB=530,PY=546,HT=62,LY=36,T=ADT.make(ix,(fc?fc.sd:n)%9973+1);
    let WL=WLB,wind=fc?fc.wd*(r()<.5?-1:1):n<6?0:(r()-.5)*(40+nE*3);
    const am=()=>{const o={};for(const k of AWK)o[k]=AWP[k].am;return o},hp0=q=>q*25,
      P={me:1,x:T.spawn[0].x,y:T.spawn[0].y,face:1,hp:100+(fc?fc.up:0)*25,helm:0,k:'bow',am:am(),vx:0,vy:0,air:0},
      Q={me:0,x:T.spawn[1].x,y:T.spawn[1].y,face:-1,hp:hp0(fc?fc.hp:3+Math.floor(nE/15)),helm:fc?fc.helm:n>=5&&r()<.5?1:0,k:'bow',am:am(),vx:0,vy:0,air:0};
    let pmax=P.hp;const qmax=Q.hp,UN=[P,Q],mainK=fc?{弓:'bow',矛:'spear',斧:'axe'}[fc.w]:['bow','spear','axe'][Math.floor(r()*3)];Q.k=mainK;
    let turn='pick',pg='頭盔',shots=[],settle=0,wait=0,msg='',heads=0,round=0,last=null,walk=0,plan=null,err=1,el_='',ended=0;
    let hs=0,shk=0,vig=0,cam={z:1,x:200,y:400,t:0},stk=[],fx=[];const flash=new Map(),thr=new Map(),rec=new Map([[P,0],[Q,0]]);
    let item={k:'apple',x:150+r()*100,y:170,vy:0,fly:1};
    const WMAX=70,NAME={fire:'火焰箭',mag:'磁力箭',spl:'分裂箭'};
    /* ---------- 人在哪裡：頭、身體、拿武器的手都照人偶實際畫出來的位置 ---------- */
    const poseFor=(u,pull)=>{if((thr.get(u)||0)>0)return AWP[u.k].pose?'bow':'atk';if(u.air)return'hurt';if(AWP[u.k].pose)return pull>0?'bow2':u.me||turn==='foe'?'bow':'idle';return pull>0?'throw':'idle'};
    const body=(u,pose)=>{const f=u.face,v=AVAT(pose||'idle',HT,u.me?null:FL.av);if(v){const q=pose==='throw'?v.back:v.front;return{x:u.x+f*v.head[0],y:u.y+v.head[1],r:v.r*1.15+1.5,w:8,hand:[u.x+f*q[0],u.y+q[1]]}}return{x:u.x,y:u.y-57,r:8,w:8,hand:[u.x+f*14,u.y-34]}};
    const hitU=(u,x,y,B)=>{const H=B||body(u,'idle');return hyp(x-H.x,y-H.y)<H.r?2:Math.abs(x-u.x)<H.w&&y>H.y+H.r-3&&y<u.y+1?1:0};
    /* ---------- 飛行：玩家、對手、預覽線、對手的試算都走同一段 ---------- */
    const shot=(u,k,vx,vy,o)=>Object.assign({o:u,k,W:AWP[k],x:u.x,y:u.y-LY,vx,vy,t:0,ax:AWP[k].back?-vx*AWP[k].back:0,dig:AWP[k].dig||0,hit:[],rot:0},o);
    function stepP(p,h,BX){const w=p.W;p.t+=h;if(!p.rest){p.vx+=(wind*w.wd+p.ax)*h;p.vy+=w.g*h;p.x+=p.vx*h;p.y+=p.vy*h}
      if(w.fuse&&p.t>w.fuse)return{k:'boom'};if(p.y>WL+4)return{k:'water'};if(p.x<-90||p.x>490||p.t>9)return{k:'out'};
      for(const u of UN){if(p.hit.includes(u)||u===p.o&&p.t<.35)continue;const a=Math.atan2(p.vy,p.vx),tip=w.R||w.back?0:4,z=hitU(u,p.x+Math.cos(a)*tip,p.y+Math.sin(a)*tip,BX&&BX.get(u));if(!z)continue;if(w.fuse){if(!p.bump){p.bump=1;p.vx*=-.15;p.vy*=.4}continue}if(w.back&&u===p.o)return{k:'catch'};return{k:'unit',u,z}}
      const v=T.at(p.x,p.y);if(v){if(p.dig>0&&v!==2){p.dig-=hyp(p.vx,p.vy)*h;p.cut=1;return null}
        if(w.fuse){if(p.rest)return null;let nx=0,ny=0;for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)if(T.at(p.x+a,p.y+b)){nx-=a;ny-=b}const l=hyp(nx,ny)||1;nx/=l;ny=l>1||ny?ny/l:-1;const d=p.vx*nx+p.vy*ny;if(d<0){p.vx=(p.vx-2*d*nx)*.56;p.vy=(p.vy-2*d*ny)*.50}let k=0;while(T.at(p.x,p.y)&&k++<14){p.x+=nx;p.y+=ny}if(k>13||hyp(p.vx,p.vy)<34&&ny<-.5)p.rest=1;return{k:'bounce'}}
        return{k:'soil'}}
      return null}
    /* ---------- 效果 ---------- */
    const puff=(x,y,c,k=1,v=60,l=.7,g=0,rr=9)=>{for(let i=0;i<k&&fx.length<170;i++){const a=Math.random()*6.283,s=v*(.3+Math.random());fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.25,l:l*(.7+Math.random()*.6),m:l,c,g,r:rr*(.6+Math.random()*.8)})}};
    const buzz=q=>{try{if(navigator.vibrate)navigator.vibrate(q)}catch(e){}};
    function hurt(u,d,head,dir,up){d=Math.max(1,Math.round(d));if(head&&u.helm>0){u.helm--;head=0;d=Math.round(d*.5);PX.txt(u.x,u.y-92,'頭盔擋下爆頭！','#c9d2de',16)}u.hp=Math.max(0,u.hp-d);flash.set(u,.2);rec.set(u,Math.sign(dir)*(head?12:7));PX.txt(u.x,u.y-HT-14,head?`爆頭！-${d}`:`-${d}`,head?'#ffd166':'#ffffff',head?25:20);if(head&&!u.me)heads++;if(up){u.vx=dir;u.vy=-up;u.air=1}hs=Math.max(hs,head?.14:.06);shk=Math.max(shk,head?1:.5);if(u.me)vig=1;cam.t=.75;cam.x=u.x;cam.y=u.y-30;buzz(head?[25,30,40]:18);beep(head?900:640,.12,'square',.06)}
    function explode(x,y,R,b,kb){T.carve(x,y,R,1);PX.ring(x,y,'#fff2b0',R*1.25);PX.ring(x,y,'#ff8a3a',R*.8);puff(x,y,'#fff0a0',7,R*2,.28,0,R*.34);puff(x,y,'#ff8a20',12,R*3,.42,0,R*.28);puff(x,y,'#5a4a52',9,R*1.6,1.1,-30,R*.30);PX.burst(x,y,T.th.s,18,R*6,3);PX.burst(x,y,T.th.g[1],14,R*7,3.4);shk=Math.max(shk,Math.min(1.1,R/38));cam.t=Math.max(cam.t,.4);cam.x=x;cam.y=y;beep(70,.35,'sawtooth',.09);beep(120,.2,'square',.05);buzz(30);
      for(const u of UN){const cy=clamp(y,u.y-HT,u.y),d=hyp(u.x-x,cy-y);if(d<R*1.2){const f=1-d/(R*1.35),dir=(u.x-x)||1;hurt(u,b*f,0,Math.sign(dir)*kb*f*.7,kb*f*.75+60)}}
      if(item&&hyp(item.x-x,item.y-8-y)<R+8)take(cur)}
    let cur=P;
    function take(u){if(!item)return;const k=item.k;item=null;if(k==='apple'){u.hp=Math.min(u.me?pmax:qmax,u.hp+25);PX.txt(u.x,u.y-88,'回 25 血','#8ae07a',19)}else{const w=['spear','axe','bomb','tube','multi','wall'][Math.floor(Math.random()*6)];u.am[w]++;PX.txt(u.x,u.y-88,`${AWP[w].n} +1`,'#ffd166',19)}if(u.me)JOY.bonus(k==='apple'?'吃到蘋果':'撿到補給');beep(1046,.15,'sine',.06)}
    /* ---------- 換人 ---------- */
    const deal=()=>{el_='';if(n<8)return;const k=Math.random()/(1+(fc?fc.el*.2:0));el_=k<.13?'spl':k<.26?'fire':k<.38?'mag':'';if(el_)PX.txt(200,PY-60,`弓箭變成${NAME[el_]}！`,'#ffe27a',18)};
    function begin(who){cur=who==='me'?P:Q;turn=who;walk=WMAX;if(who==='me'){round++;if(round>1)deal();if(!P.am[P.k])P.k='bow';if(round>1&&round%3===1&&!item)item={k:Math.random()<.4?'apple':'box',x:60+Math.random()*280,y:BGY+20,vy:0,fly:1};if(round>9){WL=Math.max(400,WL-9);PX.txt(200,WL-14,'水位上升','#9be7ff',18)}}else{wait=.7;plan=null}}
    function finish(){if(ended)return true;if(Q.hp>0&&P.hp>0)return false;ended=1;if(fc)fc.sc=[Q.hp,heads,P.hp];if(P.hp<=0)A.end(ui,false,0,P.wet?'小心別掉進水裡':'試試走位躲到土牆後面',P.wet?'你落水了':'你被擊倒了');else A.end(ui,true,lvStars(P.hp,pmax*.8,pmax*.3),`你還剩 ${P.hp} 血`);return true}
    /* 對手：用同一套飛行試算幾十種角度和力道，挑最準的，再加上手抖 */
    function think(Q_=Q,P_=P,pool=null){const BX=new Map(UN.map(u=>[u,body(u,'idle')])),L=pool||[mainK,'bow'].concat(ix>=2?'bomb':[],ix>=4?'tube':[],ix>=7?'multi':[]);let best=null;const dir=P_.x<Q_.x?-1:1;
      for(const k of new Set(L)){if(!Q_.am[k])continue;const w=AWP[k];for(let i=0;i<70;i++){const a=(-.25+Math.random()*1.6),u=.4+Math.random()*.6,p=shot(Q_,k,Math.cos(a)*dir*u*w.sp,-Math.sin(a)*u*w.sp);let md=999,e=null;for(let s=0;s<520&&!e;s++){e=stepP(p,1/130,BX);if(e&&e.k==='bounce')e=null;const d=hyp(p.x-P_.x,clamp(p.y,P_.y-HT,P_.y)-p.y);if(d<md)md=d}
          let sc;if(w.R){const b=e&&(e.k==='boom'||e.k==='soil'||e.k==='unit'),d=hyp(p.x-P_.x,clamp(p.y,P_.y-HT,P_.y)-p.y),q=hyp(p.x-Q_.x,clamp(p.y,Q_.y-HT,Q_.y)-p.y);sc=b?d*.8:300;if(q<w.R*1.25)sc+=300;else sc-=9}else sc=e&&e.k==='unit'&&e.u===P_?(e.z===2?-14:-4):md+24+(e&&e.k==='unit'?200:0);
          sc+=Math.random()*8;if(!best||sc<best.sc)best={sc,k,a,u,dir}}}
      return best}
    const throwIt=(u,k,vx,vy)=>{const w=AWP[k];if(w.am<99)u.am[k]--;u.k=k;thr.set(u,.35);const L=[];if(k==='bow'&&u.me&&el_==='spl'){for(const d of[-.09,0,.09]){const c=Math.cos(d),s=Math.sin(d);L.push(shot(u,k,vx*c-vy*s,vx*s+vy*c))}}else L.push(shot(u,k,vx,vy,k==='bow'&&u.me?{fire:el_==='fire',mag:el_==='mag'}:{}));shots=L;if(u.me)el_='';msg='';turn='fly';settle=0;beep(w.R?220:400,.08)};
    /* 站立與掉落：腳下的土被炸掉就會掉下去 */
    const ground=(x,y)=>T.at(x,y)||T.at(x-4,y)||T.at(x+4,y);
    /* 陡坡站不住：一邊是高牆、另一邊是深谷，就往低的那邊滑（回傳方向，0＝站得住） */
    const slip=(x,y)=>{for(const d of[1,-1])if(T.at(x-d*8,y-18)&&T.at(x-d*8,y-8)){let k=0;while(k<14&&!T.at(x+d*8,y+k))k++;if(k>=14)return d}return 0};
    const sink=u=>{u.air=0;u.wet=1;u.hp=0;PX.burst(u.x,WL,'#bfeaff',34,300,4);PX.ring(u.x,WL,'#ffffff',46);PX.txt(u.x,WL-40,'落水！','#9be7ff',28);shk=.8;hs=.1;beep(160,.3,'sine',.08);cam.t=.8;cam.x=u.x;cam.y=WL-20};
    function phys(u,dt){if(u.wet)return;if(!u.air){if(u.y>WL+5)return sink(u);if(!ground(u.x,u.y+1)){u.air=1;u.vx=0;u.vy=0}else{const d=slip(u.x,u.y);if(!d)return;u.x=clamp(u.x+d*3,8,392);u.air=1;u.vx=d*70;u.vy=30}}
      const h=dt/6;for(let i=0;i<6&&u.air;i++){u.vy+=700*h;const nx=clamp(u.x+u.vx*h,8,392);if(T.at(nx+Math.sign(u.vx)*7,u.y-14)||T.at(nx+Math.sign(u.vx)*7,u.y-40))u.vx*=-.25;else u.x=nx;const ny=u.y+u.vy*h;if(u.vy<0&&T.at(u.x,ny-HT))u.vy=0;else if(u.vy>=0&&ground(u.x,ny)){let y=Math.floor(u.y);while(y<ny+2&&!ground(u.x,y))y++;while(ground(u.x,y-1)&&y>ny-9)y--;u.y=y;u.air=0;const v=u.vy;u.vx=u.vy=0;if(v>470){puff(u.x,u.y,'#c8b090',6,50,.5,0,6);hurt(u,(v-440)*.07,0,1,0);PX.txt(u.x,u.y-20,'摔傷','#ffcf9a',14)}break}else u.y=ny;
        if(u.y>WL+5)sink(u)}}
    /* 走路：跨得過小坎，太陡就過不去 */
    function step(u,d,dt){u.face=d;let m=52*dt;while(m>0&&walk>0){const s=Math.min(1,m);m-=s;const nx=u.x+d*s;if(nx<10||nx>390)return 0;let y=Math.floor(u.y);let k=0;while(k<9&&ground(nx,y-1)){y--;k++}if(k>=9)return 0;if(T.at(nx+d*6,y-24)||T.at(nx+d*6,y-48))return 0;k=0;while(k<9&&!ground(nx,y+1)&&!ground(nx,y)){y++;k++}u.x=nx;if(k>=9){u.y=y-8;u.air=1;u.vx=d*30;u.vy=0;walk-=s;return 1}while(!ground(nx,y))y++;u.y=y;walk-=s}if(item&&!item.fly&&Math.abs(item.x-u.x)<16&&Math.abs(item.y-u.y)<44)take(u);return 1}
    const BT=[[8,PY+4,44,32],[56,PY+4,44,32]],slot=i=>[7+i*55.4,PY+42,53,48];let mv=0;
    const aimOn=()=>turn==='me'&&!P.air&&A.ptr.down&&A.ptr.sy<PY,pull=()=>{const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy,d=hyp(dx,dy);return{dx,dy,d,u:Math.min(d,160)/160,a:Math.atan2(-dy,-dx)}};
    const A=arena(el,{
      up(x,y,dx,dy){mv=0;
        if(turn==='pick'){['頭盔','盔甲'].forEach((k,i)=>{if(inR(x,y,[70+i*140,136,120,98])){pg=k;beep(500,.04)}});if(inR(x,y,[110,556,180,52])){if(pg==='盔甲')P.hp=pmax+=25;else P.helm=1;begin('me');beep(880,.1)}return}
        if(turn!=='me'||P.air)return;
        if(y-dy>=PY){AWK.forEach((k,i)=>{if(inR(x,y,slot(i))){if(P.am[k]){P.k=k;beep(500,.04)}else beep(170,.06)}});return}
        const q=pull();if(q.d<15)return;const w=AWP[P.k];last={dx,dy,sx:A.ptr.sx,sy:A.ptr.sy,k:P.k,u:q.u,g:Math.round(Math.atan2(dy,Math.abs(dx))*180/Math.PI),path:[[P.x,P.y-LY]]};P.face=dx>0?-1:1;throwIt(P,P.k,Math.cos(q.a)*q.u*w.sp,Math.sin(q.a)*q.u*w.sp);shots[Math.floor(shots.length/2)].tr=last.path},
      update(dt){shk=Math.max(0,shk-dt*2.2);vig=Math.max(0,vig-dt*2);cam.t=Math.max(0,cam.t-dt);for(const m of[flash,thr])for(const[k,v]of m)m.set(k,Math.max(0,v-dt));for(const[k,v]of rec)rec.set(k,v*Math.pow(.002,dt));for(const f of fx){f.l-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-dt*2.2;f.vy=f.vy*(1-dt*2.2)+f.g*dt}fx=fx.filter(f=>f.l>0);
        if(hs>0){hs-=dt;return}if(turn==='pick')return;
        for(const u of UN)phys(u,dt);
        if(item){if(item.fly){item.vy=Math.min(70,item.vy+160*dt);item.y+=item.vy*dt;if(T.at(item.x,item.y))item.fly=0;if(item.y>WL)item=null}else if(!T.at(item.x,item.y+2))item.fly=1}
        if(turn==='me'){mv=0;if(A.ptr.down&&!P.air){BT.forEach((b,i)=>{if(inR(A.ptr.sx,A.ptr.sy,b)&&walk>0)mv=i?1:-1});if(mv)step(P,mv,dt)}if(aimOn()){const q=pull();if(q.d>12)P.face=q.dx>0?-1:1}if(P.hp<=0||Q.hp<=0)turn='fly'}
        else if(turn==='foe'){if(!plan){Q.face=P.x<Q.x?-1:1;plan=think()||{sc:0,k:'bow',a:.6,u:.8,dir:Q.face};if(plan.sc>26&&walk>=WMAX&&Math.random()<.75){const d=Math.random()<.65?Q.face:-Q.face;plan={go:d,l:.4+Math.random()*.5}}else Q.k=plan.k}
          if(plan.go){plan.l-=dt;const x=Q.x+plan.go*14;let deep=1;for(let y=Q.y-8;y<Q.y+60;y++)if(T.at(x,y)){deep=0;break}if(plan.l<=0||deep||Q.air||!step(Q,plan.go,dt)){walk=Math.min(walk,WMAX-1);plan=null}}
          else if((wait-=dt)<=0&&!Q.air){const e=clamp(.15-nE*.0013,.05,.15)*err,j=()=>(Math.random()+Math.random()-1);err=Math.max(.45,err*.86);const w=AWP[plan.k],a=plan.a+j()*e*1.3,u=Math.min(1,plan.u*(1+j()*e*1.3));throwIt(Q,plan.k,Math.cos(a)*plan.dir*u*w.sp,-Math.sin(a)*u*w.sp)}if(P.hp<=0||Q.hp<=0)turn='fly'}
        if(turn==='fly'){const N=Math.max(1,Math.round(dt*240)),h=dt/N,add_=[];
          for(let i=0;i<N;i++){for(const p of shots){if(p.dead)continue;if(p.mag){const u=p.o.me?Q:P,H=body(u,'idle'),dx=H.x-p.x,dy=H.y-p.y,d=hyp(dx,dy);if(d<100&&d>1){p.x+=dx/d*150*h;p.y+=dy/d*150*h}}
              const e=stepP(p,h);p.rot+=h*(p.W.back?18:p.rest?0:p.vx*.02);if(p.tr&&(p.tn=(p.tn|0)+1)%7===0&&p.tr.length<260)p.tr.push([p.x,p.y]);if(p.cut){p.cut=0;if((p.cn=(p.cn|0)+1)%2)T.carve(p.x,p.y,6,0);if(p.cn%5===0)PX.burst(p.x,p.y,T.th.s,2,110,2.4)}
              if(item&&!p.dead&&p.t>.05&&hyp(p.x-item.x,p.y-item.y+9)<15&&!p.W.R)take(p.o);if(!e)continue;const w=p.W;
              if(e.k==='bounce'){if(!p.rest)beep(320,.04,'square',.03);continue}if(p.tr)p.tr.push([p.x,p.y]);
              if(e.k==='water'){p.dead=1;PX.burst(p.x,WL,'#bfeaff',14,190,3);beep(200,.12,'sine',.05);if(!msg)msg='掉進水裡了'}
              else if(e.k==='out'){p.dead=1;if(!msg)msg='飛出去了'}
              else if(e.k==='catch'){p.dead=1;p.o.am.axe+=p.hit.length?0:1;beep(760,.06);if(!msg)msg=p.hit.length?'打中又飛回來':'斧頭飛回手上，沒用掉'}
              else if(p.k==='wall'){p.dead=1;if(e.k==='unit')p.x-=Math.sign(p.vx)*26;const[a,b]=T.grow(Math.round(p.x),Math.round(p.y)-2,UN);puff(a,b+20,'#c8a070',12,80,.7,0,9);shk=.4;msg='長出一面土牆';beep(150,.25,'square',.05)}
              else if(w.R){p.dead=1;msg=msg||'轟！';explode(p.x,p.y,w.R,w.b,w.kb);if(p.k==='multi'&&!p.sub)for(let s=0;s<5;s++)add_.push(Object.assign(shot(p.o,'multi',(s-2)*72+p.vx*.06,-250-Math.random()*70,{sub:1}),{x:p.x,y:p.y-6,t:.36,W:Object.assign({},w,{R:19,b:14,kb:130,wd:0})}))}
              else if(e.k==='unit'){const hd=e.z===2,u=e.u;p.hit.push(u);hurt(u,hd?w.hd:w.b,hd,Math.sign(p.vx)*w.kb,w.kb>150?w.kb*.8:0);msg=hd?'爆頭！':'命中';if(!w.back){p.dead=1;if(stk.length>7)stk.shift();stk.push({u,dx:p.x-u.x,dy:p.y-u.y,a:Math.atan2(p.vy,p.vx),k:p.k})}PX.burst(p.x,p.y,'#fff',10,240,3);PX.burst(p.x,p.y,hd?'#ffd166':'#ff9a8a',16,220,4);if(p.fire)explode(p.x,p.y,24,15,120)}
              else{p.dead=1;if(p.fire)explode(p.x,p.y,24,15,120);else if(p.k==='bow'){T.stick(p.x,p.y,Math.atan2(p.vy,p.vx));PX.burst(p.x,p.y,T.th.s,6,110,2.4)}else{T.carve(p.x,p.y,p.k==='axe'?11:8,0);PX.burst(p.x,p.y,T.th.s,12,150,3)}if(!msg)msg=T.at(p.x,p.y)===2?'被岩石擋住了':'射進土裡了';beep(200,.08,'square',.04)}}
            if(add_.length){shots=shots.concat(add_.splice(0))}}
          shots=shots.filter(p=>!p.dead);
          if(!shots.length&&!P.air&&!Q.air||Q.wet||P.wet){settle+=dt;if(settle>(Q.hp<=0||P.hp<=0?.9:.75)&&!finish())begin(cur===P?'foe':'me')}else settle=0}},
      draw(c){const t=A.t,gx=GX10.on(),U=gx?GX10.U:AUI,aim=aimOn()?pull():null,on=aim&&aim.d>12;
        c.save();if(shk>0)c.translate((Math.random()-.5)*12*shk,(Math.random()-.5)*12*shk);
        {const z=cam.t>0&&hs<=0?1.16:1;cam.z+=(z-cam.z)*.12;if(cam.z>1.003){const x=clamp(cam.x,200-200/cam.z*.0,200),X=clamp(cam.x,200/cam.z,400-200/cam.z),Y=clamp(cam.y,BGY+BGH/2/cam.z,640-BGH/2/cam.z);c.translate(200,BGY+BGH/2);c.scale(cam.z,cam.z);c.translate(-X,-Y)}}
        if(gx)GX10.arcSky(c,A,XA,T.th.sky);else scene(c,'archery');
        if(wind)for(let i=0;i<9;i++){const x=((t*wind*2.4+i*61)%440+440)%440-20,y=110+i*47+Math.sin(t*2+i)*8;c.save();c.translate(x,y);c.rotate(t*2+i);c.fillStyle=i&1?'rgba(255,210,120,.85)':'rgba(190,230,140,.85)';c.beginPath();c.ellipse(0,0,4,1.8,0,0,7);c.fill();c.restore()}
        T.draw(c);
        if(item){const y=item.y;if(item.k==='apple'){U.glow(c,item.x,y-11,24,'#ffd050',.5);gx?U.ob(c,'蘋果',item.x,y-11,25,'#ff2a3a'):D.ci(c,item.x,y-10,9,'#ff4d5e')}else{U.glow(c,item.x,y-11,24,'#ffd050',.5);gx?U.ob(c,'禮物',item.x,y-11,26,'#3a9ad8'):D.rr(c,item.x-9,y-19,18,18,3,'#c08a4a')}if(item.fly){c.fillStyle='rgba(255,250,235,.9)';c.beginPath();c.arc(item.x,y-36,17,Math.PI,0);c.quadraticCurveTo(item.x+8,y-41,item.x,y-36);c.quadraticCurveTo(item.x-8,y-41,item.x-17,y-36);c.fill();c.strokeStyle='rgba(255,250,235,.8)';c.lineWidth=1;for(const d of[-16,0,16]){c.beginPath();c.moveTo(item.x+d,y-36);c.lineTo(item.x,y-20);c.stroke()}}}
        for(const u of UN){if(u.wet)continue;const pl=u.me?(on?Math.min(10,aim.u*10+1):0):turn==='foe'&&plan&&!plan.go?7:0,pose=u.me&&mv?'walk':u.hp<=0?'hurt':poseFor(u,pl),a=u.me?(on?aim.a:u.face>0?-.3:Math.PI+.3):(plan&&plan.k&&turn==='foe'?(plan.dir>0?-plan.a:Math.PI+plan.a):u.face>0?-.3:Math.PI+.3),dx=rec.get(u),H=body(u,pose==='walk'?'idle':pose),op=q=>({pose,face:u.face,flash:q,hold:0,raw:!u.me});
          SP.shadow(c,u.x,u.y,16,4,u.air?.12:.4);FIG(c,u.x+dx,u.y,HT,u.me?'ME':FL,Object.assign(op(false),{noShadow:1}));if(flash.get(u)>0){c.save();c.globalAlpha=Math.min(1,flash.get(u)*6);c.globalCompositeOperation='lighter';FIG(c,u.x+dx,u.y,HT,u.me?'ME':FL,Object.assign(op(true),{noShadow:1}));c.restore()}
          const[hx,hy]=[H.hand[0]+dx,H.hand[1]];if(pose!=='atk'&&pose!=='hurt'){if(u.k==='bow')ABOW(c,hx-Math.cos(a)*16,hy-Math.sin(a)*16,a,pl);else if(u.k==='spear')ADART(c,hx+Math.cos(a)*20,hy+Math.sin(a)*20,a,'spear');else{c.save();c.translate(hx,hy-6);c.scale(u.face*(pose==='throw'?-1:1),1);AWI(c,u.k,0,0,u.k==='axe'?27:21);c.restore()}}
          if(u.helm>0){const z=H.r*3.4;c.drawImage(AHELM(gx),H.x+dx-z/2,H.y-H.r*.3-z*77/128,z,z)}
          for(const k of stk)if(k.u===u)ADART(c,u.x+k.dx+dx,u.y+k.dy,k.a,k.k);
          {const w=38,y=H.y-H.r-(u.helm>0?23:15),f=u.hp/(u.me?pmax:qmax);c.fillStyle='rgba(12,8,20,.72)';c.beginPath();c.roundRect(u.x-w/2-1.5,y-1.5,w+3,7,3.5);c.fill();c.fillStyle=f>.5?'#7ad84a':f>.25?'#ffc030':'#ff4a3a';c.beginPath();c.roundRect(u.x-w/2,y,Math.max(3,w*f),4,2);c.fill()}}
        for(const p of shots){const a=Math.atan2(p.vy,p.vx),C=p.fire?'#ff7a1a':p.mag?'#4ac8ff':'#ffe8b0';if(!p.rest)for(let i=1;i<7;i++)U.glow(c,p.x-Math.cos(a)*i*8,p.y-Math.sin(a)*i*8,(p.fire?17:8)*(1-i*.1),C,.4*(1-i*.13));if(p.k==='bow'||p.k==='spear')ADART(c,p.x,p.y,a,p.k);else AWI(c,p.k,p.x,p.y-(p.rest?6:0),p.sub?14:p.k==='axe'?32:23,p.rot);if(p.fire&&Math.random()<.6)puff(p.x,p.y,'#ff8a20',1,20,.35,-60,6);if(p.W.fuse)U.txt(c,String(Math.max(1,Math.ceil(p.W.fuse-p.t))),p.x,p.y-24,16,'#ffd166')}
        for(const f of fx){const k=f.l/f.m;c.globalAlpha=clamp(k*1.3,0,.9);const R=f.r*(1.5-k*.6),g=c.createRadialGradient(f.x,f.y,0,f.x,f.y,R);g.addColorStop(0,f.c);g.addColorStop(1,f.c+'00');c.fillStyle=g;c.fillRect(f.x-R,f.y-R,R*2,R*2)}c.globalAlpha=1;
        /* 水 */
        for(let k=0;k<3;k++){const y=WL+k*7,g=c.createLinearGradient(0,y,0,y+60);g.addColorStop(0,['rgba(120,214,238,.62)','rgba(56,142,204,.62)','rgba(28,84,156,.78)'][k]);g.addColorStop(1,'rgba(14,34,88,.95)');c.fillStyle=g;c.beginPath();c.moveTo(-10,650);for(let x=-10;x<=410;x+=8)c.lineTo(x,y+Math.sin(x*.05+t*(1.6-k*.4)+k*2)*2.6+Math.sin(x*.021-t+k)*1.8);c.lineTo(410,650);c.fill();c.strokeStyle='rgba(255,255,255,'+(.6-k*.17)+')';c.lineWidth=1.3;c.beginPath();for(let x=-10;x<=410;x+=8)c.lineTo(x,y+Math.sin(x*.05+t*(1.6-k*.4)+k*2)*2.6+Math.sin(x*.021-t+k)*1.8);c.stroke()}
        /* 上一次的影子：真正飛過的路線，加上手指拉到哪裡 */
        const C='#9fe4ff';if(turn==='me'&&last){c.save();c.fillStyle=C;const L=last.path,m=Math.max(1,Math.floor(L.length/42));L.forEach((q,i)=>{if(i%m&&i<L.length-1)return;c.globalAlpha=.62;c.beginPath();c.arc(q[0],q[1],2,0,7);c.fill()});const e=L[L.length-1];c.globalAlpha=.85;c.strokeStyle=C;c.lineWidth=2;c.beginPath();for(const d of[-1,1]){c.moveTo(e[0]-5,e[1]-5*d);c.lineTo(e[0]+5,e[1]+5*d)}c.stroke();
          const sx=aim?A.ptr.sx:last.sx,sy=aim?A.ptr.sy:last.sy;c.globalAlpha=.7;c.setLineDash([4,5]);c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+last.dx,sy+last.dy);c.stroke();c.setLineDash([]);c.beginPath();c.arc(sx,sy,4,0,7);c.stroke();c.beginPath();c.arc(sx+last.dx,sy+last.dy,14,0,7);c.stroke();c.restore()}
        if(on){const w=AWP[P.k],s=shot(P,P.k,Math.cos(aim.a)*aim.u*w.sp,Math.sin(aim.a)*aim.u*w.sp),X=P.x,Y=P.y-LY,N=w.back?34:15;for(let i=0;i<N;i++){for(let k=0;k<8;k++){s.vx+=(wind*w.wd+s.ax)*.00375;s.vy+=w.g*.00375;s.x+=s.vx*.00375;s.y+=s.vy*.00375}c.globalAlpha=1-i/(N+2);c.fillStyle='#fff';c.beginPath();c.arc(s.x,s.y,2.7-i/N*1.2,0,7);c.fill()}c.globalAlpha=1;
          const f=P.face;c.save();c.translate(X,Y);c.scale(f,1);c.strokeStyle='rgba(40,16,24,.5)';c.lineWidth=8;c.beginPath();c.arc(0,0,48,-Math.PI/2,Math.PI/2);c.stroke();c.strokeStyle='#ffd98a';c.lineWidth=1.3;for(const q of[44,52]){c.beginPath();c.arc(0,0,q,-Math.PI/2,Math.PI/2);c.stroke()}for(let k=-90;k<=90;k+=15){const z=k*Math.PI/180,m=k%45===0;c.strokeStyle=m?'#fff':'rgba(255,255,255,.55)';c.lineWidth=m?2:1;c.beginPath();c.moveTo(Math.cos(z)*45.5,Math.sin(z)*45.5);c.lineTo(Math.cos(z)*(m?52:50),Math.sin(z)*(m?52:50));c.stroke()}c.restore();const g=Math.round(Math.atan2(aim.dy,Math.abs(aim.dx))*180/Math.PI);U.glow(c,X+Math.cos(aim.a)*48,Y+Math.sin(aim.a)*48,14,'#8aff5a',.9);D.ci(c,X+Math.cos(aim.a)*48,Y+Math.sin(aim.a)*48,6,'#5ad02a');U.txt(c,g+'°',X+f*30,Y-66,17,'#ffe27a')}
        c.restore();
        if(vig>0){c.save();c.globalAlpha=vig*.4;const g=c.createRadialGradient(200,320,150,200,320,420);g.addColorStop(0,'rgba(255,40,40,0)');g.addColorStop(1,'#ff2a2a');c.fillStyle=g;c.fillRect(0,BGY,400,BGH);c.restore()}
        /* 上方：雙方血量、風 */
        const a1='rgba(38,30,58,.92)',a2='rgba(18,14,34,.94)',ed='rgba(255,220,160,.55)';
        if(turn!=='pick'){c.save();c.translate(0,BGY);const hb=(x,u,mx,nm)=>{U.plaque(c,x,9,138,36,a1,a2,ed);U.txt(c,nm,x+10,20,12.5,'#ffe6b8','left');U.txt(c,String(u.hp),x+128,20,14,'#fff','right');U.bar(c,x+10,30,118,8,u.hp/mx,'#c8f08a',u.hp/mx>.35?'#3a9a2a':'#d0302a')};hb(8,P,pmax,'你');hb(254,Q,qmax,fc?fc.nm.replace('緝拿',''):'對手');
          U.plaque(c,154,9,92,36,a1,a2,ed);U.txt(c,wind?`風 ${wind>0?'→':'←'} ${Math.round(Math.abs(wind)/10)}`:'無風',200,27.5,14,'#ffe27a');
          U.txt(c,turn==='me'?(P.air?'':'輪到你'):turn==='foe'?'對手瞄準中…':'',200,62,15.5,'#fff');if(msg)U.txt(c,msg,200,84,17,'#ffe27a');if(turn==='me'&&last)U.txt(c,`上次 ${AWP[last.k].n} ${last.g}°・力量 ${Math.round(last.u*100)}%`,200,msg?106:84,13.5,C);c.restore();
          /* 下方：走位、力量、武器列 */
          const g=c.createLinearGradient(0,PY,0,640);g.addColorStop(0,'#241c38');g.addColorStop(1,'#120e22');c.fillStyle=g;c.fillRect(0,PY,400,640-PY);c.fillStyle='rgba(255,220,160,.35)';c.fillRect(0,PY,400,1.5);const me=turn==='me';c.save();if(!me)c.globalAlpha=.5;
          BT.forEach((b,i)=>{const h=mv===(i?1:-1);U.btn(c,b[0],b[1],b[2],b[3],i?'▶':'◀',h,15)});c.fillStyle='rgba(255,255,255,.16)';c.fillRect(8,PY+37.5,92,2.5);c.fillStyle='#8ae07a';c.fillRect(8,PY+37.5,92*(me?walk/WMAX:0),2.5);
          const w=AWP[P.k];if(on){U.bar(c,112,PY+22,278,13,aim.u,aim.u>.9?'#ff9a82':'#c8f08a',aim.u>.9?'#d0202a':'#3a9a2a');if(last){c.fillStyle=C;c.fillRect(112+278*last.u-1.5,PY+19,3,19)}U.txt(c,`力量 ${Math.round(aim.u*100)}%`,251,PY+12,13,'#fff')}else{const nm=P.k==='bow'&&el_?NAME[el_]:w.n;U.txt(c,nm,112,PY+13,15,el_&&P.k==='bow'?'#9be7ff':'#ffe27a','left');U.txt(c,P.k==='bow'&&el_?{fire:'命中後會爆炸',mag:'靠近頭部會自己吸過去',spl:'一次射出三支'}[el_]:w.d,112,PY+30,12,'#e8e2f4','left')}
          AWK.forEach((k,i)=>{const[x,y,W_,H_]=slot(i),s=P.k===k,z=P.am[k];c.save();if(!z)c.globalAlpha*=.38;c.fillStyle=s?'#ffc84a':'rgba(255,255,255,.14)';c.beginPath();c.roundRect(x,y,W_,H_,10);c.fill();c.fillStyle=s?'#4a3a6a':'#2c2444';c.beginPath();c.roundRect(x+2,y+2,W_-4,H_-4,8);c.fill();AWI(c,k,x+W_/2,y+17,29);U.txt(c,AWP[k].n,x+W_/2,y+39.5,11,s?'#ffe27a':'#e0daf0');if(AWP[k].am<99){D.ci(c,x+W_-9,y+9,7.5,z?'#c8322a':'#5a5470');U.txt(c,String(z),x+W_-9,y+9.5,11,'#fff')}c.restore()});c.restore()}
        else{c.fillStyle='rgba(16,10,30,.80)';c.fillRect(0,BGY,400,BGH);U.txt(c,'選一件防具',200,108,21,'#ffe6a8');[['頭盔','擋一次爆頭','#8a7ae0'],['盔甲','多 25 血','#3aa86a']].forEach(([k,d,C],j)=>{const x=70+j*140;if(gx){U.pick_(c,x,136,120,98,C,j?'盾':'',k,d,pg===k);if(!j)c.drawImage(AHELM(gx),x+34,140,52,52)}else{D.rr(c,x,136,120,98,12,pg===k?'#ffd166':'#8fa6c4');D.tx(c,k,x+60,176,17,'#2a0f14');D.tx(c,d,x+60,204,13,'#2a0f14')}});
          U.txt(c,'每回合都能換武器',200,266,17,'#ffe6a8');AWK.forEach((k,i)=>{const y=296+i*35;c.fillStyle=i&1?'rgba(255,255,255,.04)':'rgba(255,255,255,.09)';c.beginPath();c.roundRect(24,y-16,352,33,8);c.fill();AWI(c,k,48,y,28);U.txt(c,AWP[k].n,74,y+.5,14.5,'#fff','left');U.txt(c,AWP[k].d,136,y+.5,12.5,'#d8d0ec','left')});
          U.glow(c,200,582,120,'#ffb020',.35+.1*Math.sin(t*4));U.btn(c,110,556,180,52,'開打！',1,21)}
      }});
    return{destroy:A.stop,_s:()=>({P,Q,turn,shots,T,item,wind,think,body,WL}),giftAt:[4,10],gift(){if(A.done)return'';P.am.bomb++;P.am.multi++;return'補給：震天雷和連珠雷各多一顆'}};
  }};
const AHELM=gx=>{const f=z=>{z.fillStyle='#aebcd8';z.beginPath();z.arc(64,70,42,Math.PI,0);z.lineTo(108,82);z.lineTo(20,82);z.fill();z.fillStyle='#e8b040';z.fillRect(18,72,92,11);z.fillStyle='#e03040';z.beginPath();z.ellipse(64,26,9,20,0,0,7);z.fill()};return gx?PUFF('helm10',128,f,{h:.8}):spr('ahelm',128,128,f)};
/* 手機沒有立體繪圖時用的簡單介面元件，參數跟 GX10.U 一樣 */
const AUI={txt:(c,t,x,y,z,k,al)=>{c.font=`900 ${z}px system-ui`;c.textAlign=al||'center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=Math.max(2.4,z*.22);c.strokeStyle='rgba(14,8,24,.82)';c.strokeText(t,x,y);c.fillStyle=k;c.fillText(t,x,y)},plaque:(c,x,y,w,h,a)=>{c.fillStyle=a;c.beginPath();c.roundRect(x,y,w,h,11);c.fill()},bar:(c,x,y,w,h,p,a,b)=>{c.fillStyle='#0008';c.beginPath();c.roundRect(x,y,w,h,h/2);c.fill();c.fillStyle=b;c.beginPath();c.roundRect(x,y,Math.max(h,w*clamp(p,0,1)),h,h/2);c.fill()},glow:(c,x,y,r,k,a)=>SP.glow(c,x,y,r,k,a),btn:(c,x,y,w,h,t,on,z)=>{c.fillStyle=on?'#e8962a':'#424868';c.beginPath();c.roundRect(x,y,w,h,11);c.fill();AUI.txt(c,t,x+w/2,y+h/2+1,z||17,'#fff')}};
