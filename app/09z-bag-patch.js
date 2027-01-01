/* ===== 背包戰鬥：背包的格子（8×7 的版面，一開始只有中間 6×3，之後一塊一塊縫補丁上去） =====
   BGP.K 是格子的材質編號：0 還沒有、1 原本的皮、2 帆布（只多空間）、3～9 有襯裡（放在上面的道具有加成，7～9 要靠縫紉手藝開）。
   存檔是 56 個數字的字串；舊存檔（只有擴充次數）用 legacy 轉過來，多大就還是多大。 */
const BGP=(()=>{
  const W=8,H=7,N=W*H,X0=1,Y0=2;
  const K=[null,{n:'原皮',c:'#8a5226'},{n:'帆布',c:'#b59a62',t:()=>'只多空間'},{n:'輕巧襯',c:'#2f9a8c',v:.15,t:v=>`冷卻 -${P(v)}`},{n:'磨刃襯',c:'#c0402f',v:.2,t:v=>`傷害 +${P(v)}`},{n:'鐵襯',c:'#6f86a6',v:2,t:v=>`每格開場護盾 +${F(v)}`},{n:'軟絨襯',c:'#b04a86',v:2,t:v=>`每格生命上限 +${F(v)}`},
    {n:'招財襯',c:'#d0a020',v:.5,t:v=>`每格每站 +${F(v)} 金`},{n:'會心襯',c:'#7a4ad0',v:.12,t:v=>`暴擊率 +${P(v)}`},{n:'汲血襯',c:'#8a1838',v:.06,t:v=>`吸血 +${P(v)}`}];
  const P=v=>Math.round(v*100)+'%',F=v=>+v.toFixed(1);
  /* 縫紉手藝：一輩子總共縫過幾塊補丁，倒下也留著。[要縫到幾塊, 名稱, 開哪種襯裡或 0] */
  const SK=[[12,'招財襯',7],[30,'開局多送一塊補丁',0],[60,'會心襯',8],[100,'襯裡效果 +10%',0],[150,'汲血襯',9],[220,'開局再多送一塊補丁',0],[300,'襯裡效果 +20%',0]];
  const pow=n=>n<100?1:n<300?1.1:Math.min(1.5,1.2+Math.floor((n-300)/100)*.02),gifts=n=>1+(n>=30)+(n>=220),kinds=n=>[3,4,5,6].concat(SK.filter(q=>q[2]&&n>=q[0]).map(q=>q[2]));
  /* 下一個手藝目標：縫完 300 塊之後每 100 塊襯裡再強 2%，到 +50% 為止 */
  const next=n=>{const q=SK.find(q=>n<q[0]);if(q)return q;if(n>=1800)return null;const z=Math.floor((n-300)/100)*100+400;return[z,`襯裡效果 +${Math.round((pow(z)-1)*100)}%`,0]};
  const tell=(k,n)=>K[k].t((K[k].v||0)*pow(n||0));
  /* 帆布大、襯裡小：要空間還是要加成 */
  const BIG=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[1,0],[1,1],[1,2],[0,2]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[1,1],[1,2]],[[1,0],[1,1],[0,1],[0,2]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]]],
    SML=[[[0,0],[0,1]],[[0,0],[0,1]],[[0,0],[0,1],[1,1]],[[0,0],[0,1],[0,2]]];
  const turn=s=>{const h=Math.max(...s.map(q=>q[1]));return s.map(([x,y])=>[h-y,x])};
  const shape=p=>{let s=(p[0]===2?BIG:SML)[p[1]];for(let i=0;i<p[2];i++)s=turn(s);return s};
  const size=s=>[Math.max(...s.map(q=>q[0]))+1,Math.max(...s.map(q=>q[1]))+1];
  const fresh=(w,h)=>{const m=Array(N).fill(0);for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[(y+Y0)*W+x+X0]=1;return m};
  const legacy=n=>fresh(n>1?7:6,n>2?5:n>0?4:3);
  const load=s=>/^[0-9]{56}$/.test(s||'')?[...s].map(Number):null;
  const count=m=>m.reduce((a,k)=>a+(k>0),0);
  /* 縫得上去嗎：不能超出版面、要碰到背包；帆布一定要多出新格子，襯裡可以蓋在舊格子上換襯裡 */
  const can=(m,p,x,y)=>{let add=0,chg=0,touch=0;for(const [a,b] of shape(p)){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)return 0;const k=m[Y*W+X];if(!k)add++;else touch=1;if(p[0]>2&&k!==p[0])chg++;if((X&&m[Y*W+X-1])||(X<W-1&&m[Y*W+X+1])||(Y&&m[Y*W-W+X])||(Y<H-1&&m[Y*W+W+X]))touch=1}return touch&&(add||chg)?add+chg*.01:0};
  const sew=(m,p,x,y)=>{const r=m.slice();for(const [a,b] of shape(p)){const k=(y+b)*W+x+a;if(!r[k]||p[0]>2)r[k]=p[0]}return r};
  const any=(m,p)=>{for(let r=0;r<4;r++)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(can(m,[p[0],p[1],r],x,y))return[x,y,r];return null};
  /* 三塊選一塊：第一塊是帆布，還放得下的話；其他至少一塊有襯裡 */
  const offer=(m,n)=>{const R=Math.random,rot=()=>Math.floor(R()*4),big=()=>[2,Math.floor(R()*BIG.length),rot()],sml=k=>[k,Math.floor(R()*SML.length),rot()],out=[];
    for(let i=0;i<20&&!out.length;i++){const p=big();if(any(m,p))out.push(p)}
    const ks=kinds(n).sort(()=>R()-.5);while(out.length<3){const p=out.length===1&&R()<.4?big():sml(ks.pop());if(any(m,p))out.push(p)}return out};
  const okOf=(o,m,n)=>Array.isArray(o)&&o.length===3&&o.every(p=>Array.isArray(p)&&p[0]>=2&&p[0]<=9&&(p[0]===2?BIG:SML)[p[1]]&&p[2]>=0&&p[2]<4)?o:offer(m,n);
  const price=(p,n)=>Math.min(30,(p[0]===2?shape(p).length+1:shape(p).length+3)+n*2);
  /* 背包實際佔到的範圍 */
  const box=m=>{let a=W,b=H,c=0,d=0;m.forEach((k,i)=>{if(!k)return;const x=i%W,y=Math.floor(i/W);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+1);d=Math.max(d,y+1)});return[a,b,c-a,d-b]};
  /* 一件道具壓在哪些襯裡上：回傳各種襯裡的格數 */
  const under=(m,it)=>{const n=Array(10).fill(0);for(let y=0;y<it.d.h;y++)for(let x=0;x<it.d.w;x++)n[m[(it.y+y)*W+it.x+x]||0]++;return n};
  const lines=(m,it,tot)=>{const n=under(m,it),a=it.d.w*it.d.h,L=[],w=pow(tot),add=(k,v)=>L.push(`${K[k].n}：${K[k].t(v*w).replace('每格','')}`);
    for(let k=3;k<10;k++){if(!n[k])continue;if(k===3?!it.d.cd:k===4||k>7?!it.d.dmg:0)continue;add(k,k===3||k===4||k>7?K[k].v*n[k]/a:K[k].v*n[k])}return L};
  /* 襯裡的小圖案 */
  const icon=(c,k,x,y,r)=>{c.save();c.translate(x,y);c.scale(r,r);c.beginPath();if(k===3){c.moveTo(-.7,-.6);c.lineTo(-.1,0);c.lineTo(-.7,.6);c.moveTo(.05,-.6);c.lineTo(.65,0);c.lineTo(.05,.6)}else if(k===4){c.moveTo(-.6,.6);c.lineTo(.65,-.65);c.moveTo(-.65,.05);c.lineTo(-.05,.65)}else if(k===5){c.moveTo(0,-.75);c.lineTo(.62,-.45);c.quadraticCurveTo(.6,.45,0,.78);c.quadraticCurveTo(-.6,.45,-.62,-.45);c.closePath()}else if(k===7){c.arc(0,0,.66,0,7);c.moveTo(-.2,-.2);c.rect(-.2,-.2,.4,.4)}else if(k===8){for(let i=0;i<4;i++){const a=i*Math.PI/2;c.moveTo(Math.cos(a)*.22,Math.sin(a)*.22);c.lineTo(Math.cos(a)*.78,Math.sin(a)*.78)}}else if(k===9){c.moveTo(0,-.75);c.bezierCurveTo(.25,-.25,.6,.05,.6,.3);c.arc(0,.28,.6,0,Math.PI);c.bezierCurveTo(-.6,.05,-.25,-.25,0,-.75)}else{c.moveTo(0,.68);c.bezierCurveTo(-1.15,-.1,-.55,-.95,0,-.35);c.bezierCurveTo(.55,-.95,1.15,-.1,0,.68)}c.lineWidth=.26;c.lineCap=c.lineJoin='round';c.stroke();c.restore()};
  /* 一格皮（沒有 WebGL 時的背包、補丁卡、拖著的補丁都用這個） */
  const cell=(c,k,x,y,s,a)=>{c.save();if(a)c.globalAlpha=a;const r=s*.18;c.fillStyle=K[k].c;c.beginPath();c.roundRect(x+.5,y+.5,s-1,s-1,r);c.fill();c.fillStyle='rgba(20,8,4,.62)';c.beginPath();c.roundRect(x+s*.11,y+s*.11,s*.78,s*.78,r*.8);c.fill();c.fillStyle=K[k].c;c.globalAlpha*=.5;c.fill();if(k>2){c.globalAlpha=a||1;c.strokeStyle='#fff3d8';icon(c,k,x+s/2,y+s/2,s*.24)}c.restore()};
  /* 襯裡的記號：空格畫在中間，被道具蓋住就縮到角落 */
  const marks=(c,m,l,placed)=>{const o={};placed.forEach(i=>{for(let y=0;y<i.d.h;y++)for(let x=0;x<i.d.w;x++)o[(i.y+y)*W+i.x+x]=1});m.forEach((k,i)=>{if(k<3)return;const x=l.ox+i%W*l.cs,y=l.oy+Math.floor(i/W)*l.cs,s=l.cs;c.save();c.strokeStyle='#fff3d8';if(o[i]){c.fillStyle=K[k].c;c.beginPath();c.arc(x+s-10,y+s-10,7.5,0,7);c.fill();c.lineWidth=1.2;c.stroke();icon(c,k,x+s-10,y+s-10,4.4)}else{c.globalAlpha=.7;icon(c,k,x+s/2,y+s/2,s*.2)}c.restore()})};
  /* 縫補丁的畫面：三張補丁卡、整個版面的空位、拖著的那塊 */
  const draw=(c,o,U)=>{const {A,l,bg,pf,fr,sew,gold,drag,ppr,PX_,sewPos,sewSpot,sv}=o,cs=l.cs,t=A.t,dr=drag&&drag.mv?drag:null,at=(x,y)=>[l.ox+x*cs,l.oy+y*cs],cnt=count(bg);
    c.save();c.setLineDash([5,5]);c.lineWidth=1.6;bg.forEach((k,i)=>{if(k)return;const [x,y]=at(i%W,Math.floor(i/W));c.fillStyle='rgba(0,0,0,.28)';c.strokeStyle='rgba(255,226,170,.38)';c.beginPath();c.roundRect(x+3,y+3,cs-6,cs-6,8);c.fill();c.stroke()});c.restore();
    pf.forEach((p,i)=>{if(dr&&dr.i===i)return;const x=PX_(i),y=l.cy,k=K[p[0]],sh=shape(p),[w,h]=size(sh),s=Math.min(20,64/Math.max(w,h)),pc=ppr(p),ok=gold>=pc;c.save();if(!ok)c.globalAlpha=.55;U.box(c,x,y,124,98,shade(k.c,-.35),shade(k.c,-.75),k.c);sh.forEach(([a,b])=>cell(c,p[0],x+36-w*s/2+a*s,y+38-h*s/2+b*s,s));
      U.txt(c,k.n,x+92,y+20,14,'#fff');U.txt(c,`${sh.length} 格`,x+92,y+39,12,'#ffe9c8');U.txt(c,pc?`${pc} 金`:'免費',x+92,y+59,14,pc&&!ok?'#ff9a8a':'#ffe27a');U.txt(c,tell(p[0],sv.sewn),x+62,y+84,11.5,'#fff0d8');c.restore()});
    U.btn(c,6,l.by,124,40,sew.bk?'復原':'換一批 2金','#6a82a8',15);U.btn(c,270,l.by,124,40,fr>0?'先不縫':'回商店','#ff9a28',16);U.txt(c,`${cnt} / ${N} 格`,200,l.by+12,14,'#ffe27a');U.txt(c,fr>0?`免費還有 ${fr} 塊`:'再縫要花金幣',200,l.by+30,11,'#fff0d8');
    if(sew.fl){const f=sew.fl;c.save();c.globalAlpha=Math.min(1,f.l*2);c.strokeStyle='#fff3c0';c.lineWidth=3;shape(f.p).forEach(([a,b])=>{const [x,y]=at(f.x+a,f.y+b);c.beginPath();c.roundRect(x+2,y+2,cs-4,cs-4,8);c.stroke()});c.restore()}
    if(dr){const q=sewSpot(dr.p,A.ptr.x,A.ptr.y,l),[px,py]=sewPos(dr.p,A.ptr.x,A.ptr.y,l);if(q)shape(dr.p).forEach(([a,b])=>{const [x,y]=at(q[0]+a,q[1]+b);c.save();c.fillStyle='rgba(150,240,100,.35)';c.strokeStyle='#c8ff9a';c.lineWidth=2.5;c.beginPath();c.roundRect(x+2,y+2,cs-4,cs-4,8);c.fill();c.stroke();c.restore()});
      shape(dr.p).forEach(([a,b])=>cell(c,dr.p[0],px+a*cs,py+b*cs,cs,q?.9:.6))}};
  return{SK,pow,gifts,next,tell,cell,marks,draw,W,H,N,X0,Y0,K,shape,size,fresh,legacy,load,count,can,sew,any,offer,okOf,price,box,under,lines,icon}})();
