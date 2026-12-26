/* ===== 晨霧旅團：雲上嶼的畫面 MI9V（只讀 26w4ze 的狀態，不改規則；換畫質時改這一檔就好）===== */
const MI9V=(()=>{const {V,M,TAU,mb}=MG,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),hyp=Math.hypot;
function bind(G,Q){const o={};for(const k of['dyn','fx','hud','map'])o[k]=Q[k];const I=Q.I,U=Q.Z9,{T,C,ID}=U,W=U.W,P=()=>G.P,yy=(x,z)=>MW.H(x,z),near=(x,z,r)=>hyp(x-P().x,z-P().z)<r;let md=null;
 const bone=()=>{const q=mb(),c='#f8eed8';q.mat(0).rod([0,-.55,0],[0,.55,0],.13,.13,c,9);for(const y of[-.62,.62])for(const s of[-1,1])q.ball(s*.13,y,0,.17,.15,.15,c,9);return q},
  bask=()=>{const q=mb();q.mat(0).lathe(0,0,0,[[1e-3,0],[.9,.04],[1.15,.7],[1.2,1.0],[1.08,1.0],[.95,.5],[1e-3,.2]],(p,j)=>(p+j)%2?'#c89a58':'#e8c488',22);for(let i=0;i<4;i++){const a=i/4*TAU+.4;q.rod([Math.sin(a)*1.1,.95,Math.cos(a)*1.1],[0,3.0,0],.035,.035,'#e8d8b0',5)}q.rod([0,3.0,0],[0,40,0],.05,.05,'#e8d8b0',5);return q};
 const mo=()=>md||(md=(v=>({bn:v.up(bone()),bk:v.up(bask())}))(G.Z.v)),spot=()=>I.t2.spot(ID);
 Q.dyn=(v,sh,D,mr)=>{o.dyn(v,sh,D,mr);const t=G.t,m=mo();
  if(!U.here()){if(MW.on===7&&MI.here<0){const s=spot();if(near(s[0],s[1],sh?26:110))v.draw(m.bk,mr(s[0]+1.6,yy(s[0],s[1])+.25+Math.sin(t*1.3)*.12,s[1]-1.6,Math.sin(t*.5)*.3,1),{})}return}
  for(const b of U.bn){const y=yy(b.x,b.z);v.draw(m.bn,M.ch(M.T(b.x,y+.5+(b.t<1?(1-b.t)*16:0),b.z),M.R([.6,0,.8],b.t<1?t*12:1.3),M.S(b.k?1:2.1,b.k?1:2.1,b.k?1:2.1)),{ol:.02})}
  const k=U.mk;if(k&&k.lk&&k.t>1.7){const u=(k.t-1.7)/.95;v.draw(m.bn,M.ch(M.T(k.x,yy(k.x,k.z)+.5+(1-u)*15,k.z),M.R([.6,0,.8],t*10),M.S(2.1,2.1,2.1)),{ol:.03})}};
 Q.fx=(v,Z,nt)=>{o.fx(v,Z,nt);const t=G.t,p=P();if(!U.here()){if(MW.on===7&&MI.here<0){const s=spot();if(near(s[0],s[1],60))v.flat(s[0],yy(s[0],s[1])+.1,s[1],2,t*.5,3,'#ffe8b0',.7,.9)}return}
  /* 雲海：石柱中間慢慢流過去的雲 */const c=[MI.L[ID].x,MI.L[ID].z];for(let i=0;i<54;i++){const a=i*2.399,r=22+i*3.0,x=c[0]+Math.cos(a+t*.006)*r,z=c[1]+Math.sin(a+t*.006)*r;v.flat(x,12.5+(i%5)*1.1+Math.sin(t*.3+i)*.5,z,19+(i%4)*5,0,0,i%3?'#fff4ee':'#ffe0d4',.6*(1-nt*.55),0)}
  T.GONG.forEach((g,i)=>{const w=W(g);if(U.king()&&U.fly>0)v.flat(w[0],yy(w[0],w[1])+.24,w[1],3.3,t,3,'#ffe08a',.7+.2*Math.sin(t*6),1);if(U.gg[i]>0)v.flat(w[0],yy(w[0],w[1])+.3,w[1],3+6*(1-U.gg[i]),0,3,'#ffe8a0',U.gg[i],1)});
  const k=U.mk;if(k)v.flat(k.x,yy(k.x,k.z)+.12,k.z,2.2,0,0,'#1a1420',k.lk?.6:.4,0);
  if(!U.r){const w=W(T.STAIR);if(near(w[0],w[1],60))v.flat(w[0],yy(w[0],w[1])+.14,w[1]+3,2.6,t*.5,3,'#ffe8b0',.75,1)}
  const r=U.r;if(r&&r.ph==='up'){/* 整座台子往上升 */for(let i=0;i<16;i++){const a=i*2.4,d=13+i%4*5,h=16-(r.t*22+i*3.1)%26;v.flat(p.x+Math.cos(a)*d,p.y+h,p.z+Math.sin(a)*d,5+i%3*2,0,0,'#ffffff',.34*Math.sin(Math.min(1,r.t/1.25)*Math.PI),0)}}
  if(r&&r.ph==='go'&&U.n('ring'))v.flat(p.x,p.y+.1,p.z,6*(r.rt/3.5),0,3,'#8ad8ff',.35,1)};
 Q.hud=(c,Wd,btn,box,TT)=>{o.hud(c,Wd,btn,box,TT);if(!U.here())return;const p=P(),y0=Wd*.185+54,tag=(s,cl,y=y0)=>{const w=Math.min(388,s.length*12.5+20);box(c,200-w/2,y,w,26,13,'#101a2ed8',cl+'90');TT(c,s,200,y+14,13,cl,'center')},b=U.king(),r=U.r;
  if(U.say&&b){const a=G.Z.v.scr([b.x,b.y+(b.hv||0)+5,b.z],G.A.H);if(a){const s=U.say.s,w=Math.min(330,24+s.length*13.4),x=clamp(a[0]-w/2,6,394-w),y=clamp(a[1]-34,G.A.H*.33,G.A.H*.62);box(c,x,y,w,27,12,'#fff6e4',null);TT(c,s,x+w/2,y+14.5,13,'#4a2a1c','center')}}
  if(r){const Lb=Object.keys(r.b);if(r.ph==='go'){tag(r.f+' 層　剩 '+r.ms.filter(m=>!m.dead).length+(r.sh?'　雨傘 '+r.sh:'')+'　籃子 '+r.bag.g,'#ffe8d0',G.boss?y0-6:y0);let x=12;for(const k of Lb){const q=U.BL.find(q=>q.k===k);box(c,x,y0+30,24,20,8,'#101a2ed0',q.c);TT(c,q.n[0]+(r.b[k]>1?r.b[k]:''),x+12,y0+41,11,q.c,'center');x+=27;if(x>370)break}return}
   if(G.big)return;
   if(r.ph==='up'){TT(c,r.f+' 層',200,Wd*.36,46,'#fff4e4','center','#3a2a4a');return}
   if(r.ph==='pick'){box(c,14,Wd*.335,372,34,12,'#101a2ee8','#ffe8d060');TT(c,MI9.WL[Math.min(19,r.f-1)].slice(0,30),200,Wd*.335+18,MI9.WL[Math.min(19,r.f-1)].length>25?11.5:13,'#f0dcc8','center');TT(c,r.x2?'挑一張，這張算兩張':'挑一張',200,Wd*.335+54,17,r.x2?'#ffe06a':'#ffffff','center','#1a2438');
    r.cs.forEach((q,i)=>{const y=Wd*.335+72+i*66;box(c,40,y,320,58,14,'#18243af4',q.c);c.fillStyle=q.c;c.beginPath();c.arc(70,y+29,15,0,TAU);c.fill();TT(c,q.n[0],70,y+30,16,'#1a2438','center');TT(c,q.n+(U.n(q.k)?'　已有 '+U.n(q.k):''),96,y+20,17,q.c);TT(c,q.d,96,y+42,13,'#e4e8f0');btn(40,y,0,()=>U.take(i),{w:320,h:58})});return}
   if(r.ph==='rest'){const y=Wd*.35;box(c,30,y,340,176,18,'#141e34f4','#ffe8d080');TT(c,'第 '+r.f+' 層，歇一下',200,y+26,20,'#ffe8d0','center');TT(c,'籃子裡：曦幣 '+r.bag.g+'　晶石 '+r.bag.o+'　霧珀 '+r.bag.a,200,y+54,13,'#e4e8f0','center');TT(c,'再上去倒下的話，只撿得回六成',200,y+76,12.5,'#ffb8a0','center');box(c,48,y+100,146,56,14,'#2a3a5a','#8ad8ff');TT(c,'放籃子下去',121,y+122,16,'#ffffff','center');TT(c,'全部拿走',121,y+142,12,'#a8d8ff','center');btn(48,y+100,0,U.down,{w:146,h:56});box(c,206,y+100,146,56,14,'#ffc84a',null);TT(c,'再往上',279,y+122,17,'#3a2410','center');TT(c,'第 '+(r.f+1)+' 層',279,y+142,12,'#6a4a20','center');btn(206,y+100,0,U.more,{w:146,h:56})}return}
  if(G.big||G.area)return;if(U.bossUp()){tag(b.um?'牠頭昏了，快打':U.fly>0?(U.mk&&U.mk.lk?'閃開！':'站到鑼旁邊，等牠丟'):'敲了 '+(U.rg|0)+' 次鑼',b.um||U.fly>0?'#ffe06a':'#ffe8d8');return}if(b)return;
  tag('雲梯最高 '+C.b+' 層　爬過 '+C.n+' 次','#ffe8d8')};
 Q.map=(cv,q)=>{const r=o.map(cv,q);if(!U.here())return r;const c=cv.getContext('2d'),k=720/300,d=(p,R_,cl,s)=>{const x=(p[0]+150)*k,y=(p[1]+150)*k;c.beginPath();c.arc(x,y,R_,0,TAU);c.fillStyle=cl;c.fill();c.lineWidth=3;c.strokeStyle='#1a2438';c.stroke();if(s)q.TT(c,s,x,y-24,20,'#ffffff','center','#1a2438')};d(T.STAIR,13,'#ffe8a0','雲梯');d(T.ARN,13,'#e07a3a','老胡的窩');T.GONG.forEach(g=>d(g,7,'#f0c868'));d(T.PL[3],9,'#ffd028','金蓮草坡');return r}}
return{bind}})();
