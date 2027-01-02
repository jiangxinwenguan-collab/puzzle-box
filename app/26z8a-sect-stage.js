/* ===== 師父，地掃好了：舞台（場景、人物、天氣、過招動作都畫在這一張畫布上） ===== */
const SVS=(()=>{const ID={賀:'he',鐵:'tie',數:'shu',豆:'dou',辣:'la',千:'qian',更:'geng',柳:'liu',歸:'gui',驢:'lv',雞:'ji',頂:'ding',主:'zhu',金:'jin',影:'ying',絕:'jue',痞:'pi',賊:'zei',鏢:'biao',琴:'qin',債:'zhai',教:'jiao'};
const src=k=>`scene/sect-${k}.webp?h=${(window.SCN_FILES||{})['sect-'+k]||''}`,IM={};
const img=k=>{let i=IM[k];if(!i){i=IM[k]=new Image();i.src=src(k)}return i.complete&&i.naturalWidth?i:null};
/* 先載好等一下會用到的人 */const warm=L=>L.forEach(k=>ID[k]&&(img(ID[k]+'-f')));
const KID={豆:.76,雞:.62,驢:.94},PO={idle:0,guard:1,atk:2,hurt:3,cheer:4,walk:5},MO={'':0,笑:1,怒:2,驚:3},IN={kitchen:1,lib:1,tea:1,room:1};
/* 場景裡人站的高度（佔畫面比例） */const GY={yard:.93,drill:.9,kitchen:.97,lib:.97,town:.93,tea:.985,hill:.93,room:.95,gate:.95,peak:.93,arena:.75,west:.95};
/* 自己：用合輯的紙娃娃算好幾個姿勢存起來，衣服晚點才載好就重算 */
const ME={k:'',b:{},f:null,n:0,t:0,ro:'半',j:0},WR=[49,49,138,138,332];
const mine=now=>{if(!window.AV||now<ME.t)return;if(ME.ro==='驢')return;/* 沒穿華服就換上門派的衣服，升了身分衣服也會換 */const a=Object.assign({},AV.mine());if(!a.cs){a.cs=WR[ME.j]||49;a.hd=0}const k=JSON.stringify(a);if(ME.k===k&&ME.n>=4)return;if(ME.k!==k){ME.k=k;ME.n=0}ME.n++;ME.t=now+[0,900,1800,4000,1e9][ME.n];
 if(window.AV3&&AV3.view)AV3.view.sect={y:1.42,hh:.45};const S=(v,w,h,o)=>{try{const r=AV.shot(a,v,w,h,o);if(!r)return null;const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(r,0,0,w,h);return c}catch(e){return null}};
 for(const p in PO)ME.b[p]=S('full',340,520,{pose:p,ang:-28});ME.b.cast=S('full',340,520,{pose:'cast',ang:-28});ME.f=S('sect',360,420,{pose:'idle',ang:-12})};
/* 全身：x,y 是腳底，h 是大人的身高 */
const body=(c,w,p,x,y,h,o={})=>{const s=h/400*(KID[w]||1)*(o.s||1);c.save();c.translate(x,y);if(!o.ns){c.fillStyle='#1a182833';c.beginPath();c.ellipse(0,0,62*s,11*s,0,0,7);c.fill()}if(o.r)c.rotate(o.r);c.scale((o.fl?-1:1)*s,s*(o.sq||1));if(o.a!=null)c.globalAlpha=o.a;
 if((w==='我'||w==='夢')&&ME.ro==='驢')w='驢';if(w==='我'||w==='夢'){if(w==='夢')c.globalAlpha*=.82;const m=ME.b[p]||ME.b.idle;if(m)c.drawImage(m,-170,-468);else if(window.AV)AV.fig(c,0,0,395,{pose:p==='walk'?'walk':p,noShadow:1})}
 else{const m=img(ID[w]+'-b');if(m){const hh=m.naturalHeight;c.drawImage(m,(PO[p]||0)*340,0,340,hh,-170,w==='驢'||w==='雞'?-449:-428,340,hh)}}c.restore()};
/* 半身：x 中心、y 底、h 高 */
const face=(c,w,mo,x,y,h,o={})=>{if((w==='我'||w==='夢')&&ME.ro==='驢')w='驢';const k=w==='豆'?.84:w==='雞'?.8:1,hh=h*k,ww=hh*360/420;c.save();c.translate(x,y);if(o.fl)c.scale(-1,1);if(o.a!=null)c.globalAlpha=o.a;if(o.dim)c.filter='none';
 const m=w==='我'||w==='夢'?ME.f:img(ID[w]+'-f');if(m){if(m===ME.f)c.drawImage(m,-ww/2,-hh,ww,hh);else c.drawImage(m,(MO[mo]||0)*360,0,360,420,-ww/2,-hh,ww,hh)}else if(w==='我'&&window.AV)AV.fig(c,0,hh*.75,hh*1.6,{pose:'idle',noShadow:1});c.restore()};

const mk=cv=>{const c=cv.getContext('2d');let W=1,H=1,D=1,dead=0,raf=0,last=0,T=0,bg='gate',old='',bt=1,mode='place',cast=[],sp=null,wx=0,A=null,du=null,se=0,tm=0,wet=0,shake=0,flash=0;
 const fl=[],pt=[];let me={x:.24,to:.24,w:0};
 const fit=()=>{const r=cv.getBoundingClientRect();D=Math.min(2,devicePixelRatio||1);const w=Math.round(r.width),h=Math.round(r.height);if(w<2||h<2)return;if(w!==W||h!==H||cv.width!==w*D){W=w;H=h;cv.width=w*D;cv.height=h*D}};
 const scene=(k,a)=>{const m=img(k);if(!m)return;const s=Math.max(W/m.naturalWidth,H/m.naturalHeight)*1.04,w=m.naturalWidth*s,h=m.naturalHeight*s,dx=Math.sin(T*.11)*W*.008;c.globalAlpha=a;c.drawImage(m,(W-w)/2+dx,(H-h)*(IN[k]?.8:.9),w,h);c.globalAlpha=1};
 /* 天氣：春天花瓣、夏天螢火、秋天落葉、冬天雪；下雨的年頭多下雨；屋裡只有灰塵 */
 const weather=dt=>{const ins=IN[bg],k=wet&&!ins?'r':ins?'d':['p','f','l','s'][se],n={r:46,d:12,p:13,f:16,l:13,s:42}[k];while(pt.length<n)pt.push({x:Math.random(),y:Math.random(),v:.5+Math.random(),q:Math.random()*6.3,c:Math.random()*3|0});pt.length=n;
  for(const p of pt){const sz=p.v;if(k==='r'){p.y+=dt*1.5*p.v;p.x-=dt*.12;c.strokeStyle='#dfeaf455';c.lineWidth=1.2;c.beginPath();c.moveTo(p.x*W,p.y*H);c.lineTo(p.x*W+2.5,p.y*H-13*sz);c.stroke()}
   else if(k==='s'){p.y+=dt*.07*p.v;p.x+=Math.sin(T*.8+p.q)*dt*.025;c.fillStyle='#ffffffd0';c.beginPath();c.arc(p.x*W,p.y*H,1+1.5*sz,0,7);c.fill()}
   else if(k==='p'||k==='l'){p.y+=dt*.055*p.v;p.x+=(Math.sin(T*.9+p.q)*.03+.025)*dt;c.save();c.translate(p.x*W,p.y*H);c.rotate(T*p.v+p.q);c.scale(1,.35+.65*Math.abs(Math.sin(T*1.3+p.q)));c.fillStyle=k==='p'?['#f6c4cc','#fbe0e2','#eea8b8'][p.c]:['#d8893c','#c8642e','#e0a848'][p.c];c.beginPath();c.ellipse(0,0,4.6*sz,2.5*sz,0,0,7);c.fill();c.restore()}
   else{p.x+=Math.sin(T*.5+p.q)*dt*.012;p.y-=dt*.012*p.v;const a=.25+.45*Math.max(0,Math.sin(T*1.1+p.q));c.fillStyle=k==='f'?`rgba(236,240,140,${a})`:`rgba(255,240,206,${a*.55})`;c.beginPath();c.arc(p.x*W,p.y*H,k==='f'?2*sz:1.3*sz,0,7);c.fill()}
   if(p.y>1.05){p.y=-.05;p.x=Math.random()}if(p.y<-.06)p.y=1;if(p.x>1.05)p.x=-.04;if(p.x<-.06)p.x=1.04}};
 const ink=(t,x,y,z,col)=>{c.font=`800 ${z}px -apple-system,"PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=z*.28;c.strokeStyle='#1c1a26';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)};
 const broom=(x,y,h,r)=>{c.save();c.translate(x,y);c.rotate(r);c.lineCap='round';c.strokeStyle='#2a2530';c.lineWidth=h*.035;c.beginPath();c.moveTo(0,-h*.72);c.lineTo(0,-h*.16);c.stroke();c.strokeStyle='#b98a54';c.lineWidth=h*.019;c.stroke();c.fillStyle='#c9a25e';c.strokeStyle='#2a2530';c.lineWidth=1.6;c.beginPath();c.moveTo(-h*.02,-h*.18);c.lineTo(h*.02,-h*.18);c.lineTo(h*.09,0);c.lineTo(-h*.09,0);c.closePath();c.fill();c.stroke();c.strokeStyle='#8a6a34';c.lineWidth=1;for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*h*.006,-h*.15);c.lineTo(i*h*.034,-2);c.stroke()}c.restore()};
 const place=dt=>{const y=H*(GY[bg]||.93),h=Math.min(H*.58,W*.62),a=A&&T-A.t<A.d?A:null,u=a?(T-a.t)/a.d:0;cast.slice(0,2).forEach((w,i)=>{const x=W*(.74+(i?.16:0)-(cast.length>1?.06:0)),b=Math.sin(T*2+i*2);body(c,w,a&&a.w===w?'cheer':'idle',x,y-(i?H*.025:0),h*(i?.94:1),{fl:1,sq:1+b*.006})});
  /* 自己走來走去；做事的時候演那件事 */
  if(!a){if(Math.abs(me.to-me.x)<.01){me.w-=dt;if(me.w<0){me.to=.14+Math.random()*(cast.length?.3:.66);me.w=1.6+Math.random()*3}}else me.x+=Math.sign(me.to-me.x)*dt*.07}
  const go=!a&&Math.abs(me.to-me.x)>=.01;let p=go?(Math.floor(T*3.2)%2?'walk':'idle'):'idle',x=me.x*W,o={fl:go&&me.to<me.x,sq:1+Math.sin(T*2.3)*.006},yy=y+H*.012;
  if(a){const s=Math.sin(u*Math.PI*6);if(a.p==='yard'){p='guard';x+=s*W*.03}else if(a.p==='drill'){p=s>0?'atk':'guard';x+=s>0?6:0}else if(a.p==='town'||a.p==='hill'){p=s>0?'walk':'idle';x+=u*W*.3}else if(a.p==='room'){o.r=-1.45;yy-=h*.1;x+=h*.35}else p=s>0?'cheer':'guard'}
  body(c,'我',p,x,yy,h,o);if(bg==='yard'&&(!a||a.p==='yard')){const s=a?Math.sin(u*Math.PI*6):0;broom(x+(o.fl?-1:1)*h*.17,yy+2,h*.86,(o.fl?-1:1)*(.14+s*.32));if(a)for(let i=0;i<5;i++){c.fillStyle='#d8c8a0'+'88';c.beginPath();c.arc(x+h*(.3+.1*i)+s*8,yy-4-i*3*Math.abs(s),3+i,0,7);c.fill()}}
  if(a&&a.p==='room')for(let i=0;i<3;i++){const q=(u*2+i*.33)%1;c.globalAlpha=1-q;ink('Z',x+W*.06+q*30+i*8,yy-h*.25-q*50,14+q*12,'#dfe8ff');c.globalAlpha=1}};
 const talk=()=>{const h=Math.max(Math.min(H*.96,W*.98),Math.min(W*.62,H*1.35)),dn=Math.max(0,h-H)*.96;c.fillStyle='#14131c';c.globalAlpha=.16;c.fillRect(0,0,W,H);c.globalAlpha=1;const L=cast.slice(-2),two=L.length>1;const P=L.map((q,i)=>({...q,x:q.w==='我'?W*.24:two&&L[1-i].w!=='我'?(i===1?W*.72:W*.28):W*.66,fl:!(q.w==='我'||two&&L[1-i].w!=='我'&&i===0)}));P.sort((a,b)=>(a.w===sp)-(b.w===sp));
  for(const q of P){const on=q.w===sp,k=Math.min(1,(T-q.t)*4),e=1-(1-k)**3,hop=on?Math.max(0,Math.sin(Math.min(1,(T-wx)*5)*Math.PI))*6:0;c.save();if(!on&&sp)c.filter='brightness(.72)';face(c,q.w,q.m,q.x+(1-e)*(q.fl?40:-40),H+dn+h*.03-hop+Math.sin(T*1.7+q.x)*1.2,h*(on||!sp?1:.95),{fl:q.fl,a:k});c.restore()}};
 const duel=()=>{const y=H*.9,h=Math.min(H*.62,W*.6),q=du,t=q.a?(T-q.a.t)/q.a.d:9,m={p:'idle',x:W*.26,r:0},n={p:'guard',x:W*.74,r:0};if(t<1){const a=q.a,rush=t<.25?t/.25:t<.5?1:Math.max(0,1-(t-.5)/.35),hit=t>.24&&t<.62;if(a.me){m.p=t>.16&&t<.6?a.me:'guard';m.x+=rush*W*(a.me==='atk'?.2:.05)}if(a.en){n.p=t>.16&&t<.6?a.en:'guard';n.x-=rush*W*(a.en==='atk'?.2:.05)}if(hit&&a.hm){m.p='hurt';m.x-=W*.05;m.r=-.12}if(hit&&a.he){n.p='hurt';n.x+=W*.05;n.r=.12}if(a.dodge&&hit){m.x-=W*.1;m.r=-.2}
   if(t>.2&&!a.f){a.f=1;if(a.hm||a.he){shake=a.big?9:5;if(a.big)flash=.35}a.fx&&a.fx()}}
  if(q.over){if(q.over>0){m.p='cheer';n.p='hurt';n.r=.5*Math.min(1,(T-q.ot)*3);n.dy=8}else{n.p='cheer';m.p='hurt';m.r=-.5*Math.min(1,(T-q.ot)*3)}}
  body(c,q.w,n.p,n.x,y,h,{fl:1,r:n.r,sq:1+Math.sin(T*2.4)*.008});body(c,'我',m.p,m.x,y+H*.015,h,{r:m.r,sq:1+Math.sin(T*2.6+1)*.008});
  if(t<.6&&t>.2&&q.a.ic){const k=(t-.2)/.4,X=q.a.he?n.x:m.x;c.save();c.globalAlpha=1-k;c.translate(X,y-h*.55);c.strokeStyle='#fff6dc';c.lineWidth=5*(1-k)+1;c.lineCap='round';for(let i=0;i<8;i++){const g=i*.785+.3,r0=14+k*34,r1=r0+20*(1-k)+5;c.beginPath();c.moveTo(Math.cos(g)*r0,Math.sin(g)*r0);c.lineTo(Math.cos(g)*r1,Math.sin(g)*r1);c.stroke()}c.restore()}};
 const end=()=>{const y=H*(GY[bg]||.93),L=cast,n=L.length,h=Math.min(H*.52,W*(n>3?.44:.56)),sl=[.5,.76,.24,.92,.08];L.slice(0,4).forEach((w,i)=>{const s=sl[i+1],b=Math.sin(T*2+i*1.7);body(c,w,i%3===0?'cheer':'idle',W*s,y-(i>1?H*.03:0),h*(i>1?.93:1),{fl:s>.5,sq:1+b*.007})});body(c,'我','cheer',W*.5,y+H*.015-Math.abs(Math.sin(T*3))*5,h*1.06)};
 const frame=t=>{if(dead)return;raf=requestAnimationFrame(frame);if(t-last<30)return;const dt=Math.min(.06,(t-last)/1000);last=t;T+=dt;fit();mine(t);c.setTransform(D,0,0,D,0,0);c.fillStyle='#d8d0bc';c.fillRect(0,0,W,H);if(shake>0){shake=Math.max(0,shake-dt*26);c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)}
  bt=Math.min(1,bt+dt*3);if(bt<1&&old)scene(old,1);scene(bg,old?bt:1);if(tm===1&&!IN[bg]){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c8603a3c');g.addColorStop(1,'#3a30501e');c.fillStyle=g;c.fillRect(0,0,W,H)}if(tm===2){c.globalCompositeOperation='multiply';c.fillStyle='#4a5898';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}if(se===3&&!IN[bg]){c.fillStyle='#a8c4e826';c.fillRect(0,0,W,H)}
  weather(dt);mode==='talk'?talk():mode==='duel'&&du?duel():mode==='end'?end():place(dt);if(flash>0){flash-=dt*1.4;c.fillStyle=`rgba(255,246,220,${Math.max(0,flash)})`;c.fillRect(-20,-20,W+40,H+40)}
  for(let i=fl.length;i--;){const f=fl[i];f.t+=dt;if(f.t<0)continue;if(f.t>1.5){fl.splice(i,1);continue}c.globalAlpha=Math.min(1,(1.5-f.t)*2.5);ink(f.s,f.x*W,f.y*H-Math.min(1,f.t*2)*26,f.z*(1+Math.max(0,.25-f.t)),f.c);c.globalAlpha=1}};
 raf=requestAnimationFrame(frame);
 return{role(a,j){ME.ro=a||'半';ME.j=j|0},go(k){if(k&&k!==bg){old=bg;bg=k;bt=0;pt.length=0}},set(o){if('se'in o)se=o.se;if('tm'in o)tm=o.tm;if('wet'in o)wet=o.wet},
  place(L){mode='place';cast=L;sp=null},talk(){mode='talk';cast=[];sp=null},say(w,m){sp=w||null;wx=T;if(!w)return;const q=cast.find(q=>q.w===w);if(q){q.m=m||'';return}const n={w,m:m||'',t:T};/* 最多兩個人，把比較久沒講話的換掉 */if(cast.length>1){const o=cast.findIndex(q=>q.w!==cast._l);cast.splice(o<0?0:o,1)}cast.push(n);cast._l=w},
  duel(w){mode='duel';du={w,a:null,over:0}},hit(a){if(du)du.a=Object.assign({t:T,d:1},a)},over(v){if(du){du.over=v;du.ot=T}},end(L){mode='end';cast=L;sp=null},
  act(p,w){A={p,w,t:T,d:1.1}},pop(s,x,y,col='#fff',z=17,dl=0){fl.push({s,x,y,c:col,z,t:-dl})},small:()=>H<230,kill(){dead=1;cancelAnimationFrame(raf)},get T(){return T}}};
return{mk,src,ID,warm,img}})();
