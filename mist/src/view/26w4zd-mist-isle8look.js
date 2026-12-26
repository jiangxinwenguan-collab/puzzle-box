/* ===== 晨霧旅團：沉星島的畫面 MI8V（只讀 26w4zc 的狀態，不改規則；換畫質時改這一檔就好）===== */
const MI8V=(()=>{const {V,M,TAU,mb,wrap}=MG,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),hyp=Math.hypot;
function bind(G,Q){const o={};for(const k of['dyn','fx','hud','map'])o[k]=Q[k];const I=Q.I,U=Q.Z8,{T,E,ID}=U,P=()=>G.P,W=p=>[MI.L[ID].x+p[0],MI.L[ID].z+p[1]],yy=(x,z)=>MW.H(x,z),near=(x,z,r)=>hyp(x-P().x,z-P().z)<r;let md=null;
 const star5=(q,R,c)=>{for(let i=0;i<5;i++){const a=i*TAU/5;q.at(M.ch(M.R([0,0,1],-a),M.T(0,R*.45,0)));q.mat(1).ball(0,0,0,R*.28,R*.55,R*.24,c,8);q.at(null)}q.mat(1).ball(0,0,0,R*.5,R*.5,R*.34,c,10);return q},
  boat=()=>{const q=mb();q.mat(0).lathe(0,0,0,[[1e-3,-.2],[.9,0],[1.25,.6],[1.15,.62],[.8,.2],[1e-3,.1]],'#8a6248',14);q.box(0,.42,0,2.1,.08,.4,'#b88a5a').rod([0,.2,-.4],[0,3.0,-.4],.07,.05,'#6a4a3a',6).rod([0,3.0,-.4],[0,3.0,.5],.05,.04,'#6a4a3a',6);q.at(M.T(0,2.5,.5));star5(q,.42,'#ffe8a0');q.at(null);return q};
 const mo=()=>md||(md=(v=>({st:v.up(star5(mb(),.34,'#fff0b0')),ro:v.up((q=>{q.mat(0).box(0,0,0,.95,.8,.9,'#6a5f7a').box(.18,.26,.1,.62,.6,.7,'#9a8cae').box(-.2,-.2,-.12,.6,.6,.7,'#57506a');q.mat(1).ball(.1,.2,.5,.10,.10,.05,'#fff0b0',7);return q})(mb())),bo:v.up(boat())}))(G.Z.v));
 const rock=()=>G.mm('starW');
 Q.dyn=(v,sh,D,mr)=>{o.dyn(v,sh,D,mr);const t=G.t,p=P(),m=mo();
  if(!U.here()){if(MW.on===6&&MI.here<0){const s=I.st[ID].sea;if(near(s[0],s[1],sh?26:110))v.draw(m.bo,mr(s[0],-.1+Math.sin(t*1.1)*.08,s[1],I.st[ID].f+1.57,1.15),{})}return}
  for(const q of U.mt){const k=1-q.t/q.T,h=k*22,a=hyp(q.x-p.x,q.z-p.z)<1.9;v.draw(m.st,M.ch(M.T(q.x+k*9,yy(q.x,q.z)+.9+h,q.z-k*7),M.R([0,0,1],t*5),M.S(1.5,1.5,1.5)),a&&q.T-q.t<.55?{ol:.05}:{})}
  for(const r of U.rk)v.draw(m.ro,M.ch(M.T(r.x,yy(r.x,r.z)+.5+Math.min(1,r.t)*1.0+Math.sin(t*2+r.a)*.12,r.z),M.R([.5,.7,.5],t+r.a),M.S(1,1,1)),{ol:.03});
  for(const s of U.shot){const g=s.m;v.draw(m.ro,M.ch(M.T(s.x+(g.x-s.x)*s.t,s.y+(g.y+1.6-s.y)*s.t+Math.sin(s.t*Math.PI)*1.2,s.z+(g.z-s.z)*s.t),M.R([0,0,1],t*14),M.S(1,1,1)),{})}
  for(const f of U.fly){const k=f.t,d=k*17,s=f.s*Math.max(.12,1-k*.5);MM.draw(v,G.mm(f.k),M.ch(M.T(f.x+Math.sin(f.f)*d,f.y+k*13-k*k*1.5,f.z+Math.cos(f.f)*d),M.R([1,0,0],k*9),M.R([0,0,1],k*6),M.S(s,s,s)),{t,mv:0,ph:0,wind:0,act:0,air:1,dz:1,run:0,sd:0})}
  const a=U.up;if(a){const k=a.t,y=a.y+Math.pow(k,2.1)*.42;MM.draw(v,rock(),M.ch(M.T(a.x,y,a.z),M.R([0,1,0],k*.7),M.S(2.5,2.5,2.5)),{t,mv:0,ph:0,wind:0,act:0,air:1,dz:0,run:0,sd:0,um:1})}};
 Q.fx=(v,Z,nt)=>{o.fx(v,Z,nt);const t=G.t,p=P();if(!U.here()){if(MW.on===6&&MI.here<0){const s=I.st[ID].p;if(near(s[0],s[1],60))v.flat(s[0],yy(s[0],s[1])+.1,s[1],2,t*.5,3,'#ffe8b0',.7,.9)}return}
  /* 湖面上倒映的星星 */for(let i=0;i<26;i++){const a=i*2.4,r=T.LK*.9*Math.sqrt((i+.5)/26),c=W([T.C[0]+Math.cos(a)*r,T.C[1]+Math.sin(a)*r]);v.flat(c[0],Math.max(.06,yy(c[0],c[1])+.05),c[1],.42+.16*Math.sin(t*1.7+i*3),0,0,'#fff4c8',.6+.3*Math.sin(t*1.7+i*3),1)}
  for(const q of U.mt){const k=1-q.t/q.T,l=q.T-q.t,y=yy(q.x,q.z),a=hyp(q.x-p.x,q.z-p.z)<1.9;v.flat(q.x,y+.12,q.z,1.9,t,3,l<.55?'#fff6b0':a?'#a8ffd0':'#ffd890',.85,1);v.flat(q.x,y+.14,q.z,1.9+k*3,0,3,'#ffffff',.45,1);v.line([q.x+k*9,y+.9+k*22,q.z-k*7],[q.x+(k+.22)*9,y+.9+(k+.22)*22,q.z-(k+.22)*7],.42,'#ffe8b0',.7,1)}
  for(const f of U.fly){const d=f.t*17,s=Math.max(0,f.t-.25)*17;v.line([f.x+Math.sin(f.f)*d,f.y+f.t*13-f.t*f.t*1.5,f.z+Math.cos(f.f)*d],[f.x+Math.sin(f.f)*s,f.y+Math.max(0,f.t-.25)*13,f.z+Math.cos(f.f)*s],.25,'#e8dcff',.6*(1-f.t/f.T),1)}
  for(const m of G.mons)if(m.fl&&!m.dead)v.flat(m.x,yy(m.x,m.z)+.1,m.z,m.r*1.5,t*2,3,'#d8c8ff',.6,1);
  for(const r of U.rk)v.flat(r.x,yy(r.x,r.z)+.1,r.z,2,t+r.a,3,'#ffe08a',.7,1);
  const b=U.king();if(b&&U.gv>0&&!U.rl)for(let i=0;i<3;i++){const k=1-(t*.8+i/3)%1;v.flat(b.x,yy(b.x,b.z)+.12,b.z,2+k*9,0,3,'#a890ff',.6*(1-k*.6),1)}
  const a=U.up;if(a)v.line([a.x,a.y,a.z],[a.x,a.y+40,a.z],.5+a.t*.05,'#fff0b0',.4*Math.min(1,a.t),1)};
 const bub=(k,box,TT,q,s)=>{const a=G.Z.v.scr(q,G.A.H);if(!a)return;const w=Math.min(300,24+s.length*13.6),x=clamp(a[0]-w/2,6,394-w),y=clamp(a[1]-34,G.A.H*.24,G.A.H*.62);box(k,x,y,w,27,12,'#fff6e4',null);TT(k,s,x+w/2,y+14.5,13.5,'#4a2a1c','center')};
 Q.hud=(c,Wd,btn,box,TT)=>{o.hud(c,Wd,btn,box,TT);if(!U.here())return;const p=P(),y0=Wd*.185+54,tag=(s,cl)=>{const w=Math.min(388,s.length*12.5+20);box(c,200-w/2,y0,w,26,13,'#101a2ed8',cl+'90');TT(c,s,200,y0+14,13,cl,'center')},b=U.king();
  if(U.bs&&b)bub(c,box,TT,[b.x,b.y+5.4,b.z],U.bs.s);if(G.big||G.area)return;
  if(U.say&&!b){/* 夾在流星裡的紙條 */const w=MI8.WS[U.say.i],L=[];for(const s of w[1].split('\n'))for(let i=0;i<s.length;i+=20)L.push(s.slice(i,i+20));const h=50+L.length*20,Y=Wd*.555,a=clamp(U.say.t*2,0,1);c.save();c.globalAlpha=a;box(c,40,Y,320,h,8,'#fff8e4f2','#d8b878');TT(c,w[0]+'　'+U.say.n+' / 12',200,Y+16,12,'#a07848','center');L.forEach((s,i)=>TT(c,s,200,Y+40+i*20,14,'#4a3428','center'));c.restore()}
  if(U.bossUp()){tag(b.um?'背上掉了一層，現在打最痛':U.gv>0?(U.rl?'石頭浮起來了，走過去拍回去':'牠把東西吸過去了'):'打中的願望石 '+U.hits%3+' / 3　掉了 '+(U.hits/3|0)+' 層',b.um?'#ffe06a':'#e8dcff');return}if(b)return;
  if(U.mt.length||U.n>0){const q=U.mt.find(q=>hyp(q.x-p.x,q.z-p.z)<1.9);tag(q?'等它掉下來……':'站進亮起來的圈圈'+(U.ch?'　連接 '+U.ch:''),q?'#a8ffd0':'#ffe8a0');return}
  tag('流星 '+E.ct+'　願望 '+U.cnt()+' / 12　最遠 '+E.far+' 公尺','#ffe8c0')};
 Q.map=(cv,q)=>{const r=o.map(cv,q);if(!U.here())return r;const c=cv.getContext('2d'),k=720/300,d=(p,R_,cl,s)=>{const x=(p[0]+150)*k,y=(p[1]+150)*k;c.beginPath();c.arc(x,y,R_,0,TAU);c.fillStyle=cl;c.fill();c.lineWidth=3;c.strokeStyle='#1a2438';c.stroke();if(s)q.TT(c,s,x,y-24,20,'#ffffff','center','#1a2438')};d(T.C,13,'#ffe8a0','星星掉下來的地方');d(T.TEL,9,'#e0b860','往下看的望遠鏡');return r}}
return{bind}})();
