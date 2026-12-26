/* ===== 晨霧旅團（三之十四）：巨獸島的巨獸，先求看得懂 =====
   對照過 iNaturalist：獨角犀 205848186、417351080（厚皮、低頭）；傘蜥 168640589（領子整圈張開）；巨蜥 128394211、129242661（長脖子、分岔的舌頭、斑紋）；
   棘蜥 91186315（一排一排的尖刺）、海鬣蜥 19110155（背上一排棘）；短吻鱷 69798500（寬嘴、趴著的樣子）。
   一個四腳模型 dinx 用不同參數做四種：cycr 蘇鐵犀、frlz 傘領龍（領子跟著 act／wind 張開）、varz 長舌巨蜥、spiK 古脊龍王（sg＝1 趴下、um＝1 露出癢癢的地方）、spib 小棘龍。畫質樣板定案後換這一檔。 */
{const {M,TAU,mb,mulc,mixc,lerp}=MG,{DEF,SK,KD,eye}=MM,tube=MW.tube,sdf=MG.sdf,rx=a=>M.R([1,0,0],a),ry=a=>M.R([0,1,0],a),rz=a=>M.R([0,0,1],a);
Object.assign(DEF,{dinx:{mk:c=>{const k=c.c,k2=c.c2,k3=c.c3||mulc(k,.7),r=c.r,L=c.L,y=c.y,B=mb(),H=mb(),G=mb(),T=mb(),F=mb(),o={};
  B.add(sdf([{c:[0,y,-L,0,y+(c.hump||0)*.5,L*.8,r,r*.92],co:k,k:.14},{e:[0,y+(c.hump||.02),0,r*.85,r*.9,L*.9],co:k,k:.16},{c:[0,y-r*.42,-L*.8,0,y-r*.38,L*.8,r*.72,r*.66],co:k2,k:.10},{c:[0,y+.02,L*.7,0,c.ny,c.nz,r*.60,c.nr],co:k,k:.14}],{n:c.K?46:32}));
  /* 背上的花紋 */if(c.dot)for(let i=0;i<14;i++){const a=(i%2?1:-1)*(.35+(i%3)*.32),z=lerp(-L*.9,L*.8,i/13);B.mat(0).ball(Math.sin(a)*r*.93,y+Math.cos(a)*r*.93,z,r*.20,r*.07,r*.17,k3,7)}
  /* 一排棘：越中間越高 */if(c.sp){const n=c.K?9:7;for(let i=0;i<n;i++){const u=i/(n-1),z=lerp(-L*1.05,L*.95,u),h=c.sp*(.35+.65*Math.sin(Math.PI*(.12+u*.76))),b=y+(c.hump||0)*Math.sin(u*Math.PI)+r*.84,w=L*.17,q=(s)=>{const e=mixc(k3,'#fff0c0',.35),v=[s*.035,b-.06,z-w],x=[s*.035,b-.06,z+w],t=[0,b+h,z-w*.5],m=[s*.028,b+h*.55,z+w*.55];s>0?B.mat(0).quad(v,x,m,t,i%2?k3:e):B.mat(0).quad(t,m,x,v,i%2?k3:e)};q(1);q(-1)}}
  if(c.arm)for(let i=0;i<9;i++)B.mat(0).ball((i%3-1)*r*.62,y+r*.72+(c.hump||0)*.6-(i%3!==1?.10:0),lerp(-L*.8,L*.6,(i/3|0)/2),r*.34,r*.18,L*.30,mulc(k3,.92+(i%2)*.14),8);
  const h=c.hd;H.add(sdf([{e:[0,0,0,h,h*.86,h*1.05],co:k,k:.07},{e:[0,-h*.22,h*(.75+c.sn*.4),h*.72,h*.52,h*c.sn],co:k,k:.09},{e:[0,-h*.5,h*(.7+c.sn*.3),h*.60,h*.28,h*c.sn*.9],co:k2,k:.05}],{n:c.K?34:24}));for(const s of[-1,1]){eye(H,[s*h*.80,h*.34,h*.42],h*.30,[s*.9,.12,.6],c.eye,c.mad?mulc(k,.55):0);H.mat(0).ball(s*h*.28,-h*.02,h*(.75+c.sn*1.36),h*.09,h*.07,h*.06,mulc(k,.45),6)}
  /* 兩顆往外凸的下排牙，看起來有點呆 */for(const s of[-1,1])H.mat(0).cone(s*h*.36,-h*.40,h*(.7+c.sn*1.1),h*.10,h*.30,'#fff6e0',5);
  if(c.horn){H.mat(0);H.at(M.ch(M.T(0,h*.12,h*(.7+c.sn*.95)),rx(.35)));H.cone(0,0,0,h*.26,h*1.15,'#f0e4c8',7);H.at(M.ch(M.T(0,h*.55,h*.55),rx(.2)));H.cone(0,0,0,h*.20,h*.55,'#e0d0ac',7);H.at(null);for(const s of[-1,1])H.mat(0).ball(s*h*.75,h*.72,-h*.25,h*.18,h*.30,h*.12,k3,7)}
  if(c.crest)for(let i=0;i<5;i++)H.mat(0).cone(0,h*(.72-.08*i),h*(.35-i*.30),h*.16,h*(.55+.1*i),i%2?k3:mulc(k3,1.3),4);
  /* 領子：一圈扇形，畫的時候整片縮放 */if(c.frill){const n=22,R=c.frill;for(let i=0;i<n;i++){const a=-2.5+i/n*5,b=-2.5+(i+1)/n*5,p=(a,q,z)=>[Math.sin(a)*q,Math.cos(a)*q,z],e=i%2?'#ff9a4a':'#f0603a',w=i%2?1.0:.90;G.mat(0).quad(p(a,.10,0),p(b,.10,0),p(b,R*w,-.16),p(a,R*w,-.16),e).quad(p(a,R*w,-.16),p(b,R*w,-.16),p(b,.10,0),p(a,.10,0),mulc(e,.7)).quad(p(a,R*.62,-.075),p(b,R*.62,-.075),p(b,R*.76,-.10),p(a,R*.76,-.10),'#ffe08a')}o.fr=G}
  if(c.tong){const t=mb();tube(t.mat(0),[[0,0,0],[0,-.02,.35],[0,.02,.62]],[.055,.045,.035],'#e0608a',6);for(const s of[-1,1])t.rod([0,.02,.60],[s*.10,.06,.80],.03,.012,'#e0608a',4);o.tg=t}
  tube(T,[[0,0,0],[0,-y*.18,-c.tl*.35],[0,-y*.30,-c.tl*.70],[0,-y*.22,-c.tl]],[r*.72,r*.48,r*.26,.02],(i,j)=>c.dot&&i%3===0?k3:k,9);if(c.sp)for(let i=0;i<4;i++)T.mat(0).cone(0,r*(.5-i*.12)-y*.05*i,-c.tl*(.08+i*.16),r*.16,c.sp*(.42-i*.08),k3,4);
  tube(F,[[0,0,0],[.02,-c.ll*.5,c.ll*.12],[0,-c.ll*.94,0]],[c.lr*1.15,c.lr*.92,c.lr*.80],k,7);F.mat(0).ball(0,-c.ll*.93,c.lr*.35,c.lr*1.0,c.lr*.45,c.lr*1.35,k,8);for(const s of[-1,0,1])F.ball(s*c.lr*.55,-c.ll*.96,c.lr*1.5,c.lr*.24,c.lr*.22,c.lr*.26,'#f0e4c8',5);
  /* 龍王背上的旗子 */if(c.K){const q=mb();q.mat(0).rod([0,0,0],[0,.62,0],.014,.012,'#c8a070',5).quad([0,.60,0],[0,.40,0],[0,.38,-.32],[0,.62,-.30],'#ff5a4a').quad([0,.62,-.30],[0,.38,-.32],[0,.40,0],[0,.60,0],'#e04a3c');o.flag=q}
  o.body=B;o.head=H;o.tail=T;o.leg=F;return o},sz:1,h:1.6,
 dr(v,o,m,s,q){const t=s.t||0,ph=s.ph||0,mv=s.mv||0,w=s.wind||0,a=s.act||0,k=CF[o.k]||CF.cycr,lay=s.sg===1&&k.K?1:0,dy=-(lay?k.ll*.62:0)-w*.05,b=M.ch(m,M.T(0,dy+Math.abs(Math.sin(ph))*.05*mv+(lay?Math.sin(t*3)*.03:Math.sin(t*1.8)*.012),0),rx(w*-.10+a*.10),rz(Math.sin(ph)*.05*mv+(s.dz?Math.sin(t*2.4)*.05:0)));v.draw(o.body,b,q);
  const n=M.ch(b,M.T(0,k.ny+(lay?-.10:0),k.nz),ry(Math.sin(t*.8+(s.sd||0))*.18*(1-w)),rx(-w*.35+a*.45+(lay?.30:0)),rz(s.dz?Math.sin(t*2.4)*.25:0));v.draw(o.head,n,q);if(o.fr){const f=Math.max(.24,Math.min(1,w*1.5+a*1.6));v.draw(o.fr,M.ch(n,M.T(0,0,-k.hd*.35-(1-f)*.12),M.S(f,f,1+(1-f)*1.4)),q)}if(o.tg){const f=Math.max(a,(t*.7%1)<.14?.45:0);if(f>.05)v.draw(o.tg,M.ch(n,M.T(0,-k.hd*.3,k.hd*1.6),M.S(1,1,f*1.7)),q)}
  v.draw(o.tail,M.ch(b,M.T(0,k.y,-k.L*.95),ry(Math.sin(t*1.3+ph*.5)*.22),rx(lay?-.10:0)),q);if(o.flag&&s.um!==2)v.draw(o.flag,M.ch(b,M.T(0,k.y+k.r*.9+(k.hump||0)*.7,k.L*.62),rz(Math.sin(t*2)*.08+(s.dz?.3:0))),q);
  for(const e of[-1,1])for(const f of[-1,1]){const g=Math.sin(ph+(e*f>0?0:Math.PI));v.draw(o.leg,M.ch(m,M.T(e*(k.r*.72+(lay?.16:0)),k.ll+dy*.75,f*k.L*.72),e<0?M.S(-1,1,1):M.S(1,1,1),rz(lay?.75:0),rx(-g*.55*mv)),q)}}}});
const CF={cycr:{c:'#9a8a78',c2:'#cbb89c',c3:'#7a6c5e',eye:'#ffc850',r:.46,L:.52,y:.80,ny:.86,nz:.86,nr:.30,hd:.28,sn:1.05,horn:1,arm:1,tl:.55,ll:.62,lr:.17,mad:1},
 frlz:{c:'#c89a58',c2:'#f4e0b0',c3:'#a8683a',eye:'#ffe060',r:.30,L:.46,y:.66,ny:1.14,nz:.72,nr:.17,hd:.23,sn:.95,frill:.86,dot:1,tl:1.25,ll:.56,lr:.10},
 varz:{c:'#4a6a62',c2:'#c8d0a0',c3:'#d8c878',eye:'#ffb040',r:.32,L:.62,y:.50,ny:.86,nz:1.05,nr:.18,hd:.22,sn:1.35,dot:1,tong:1,tl:1.55,ll:.42,lr:.12},
 spiK:{K:1,c:'#7a8a70',c2:'#c8c098',c3:'#c86a4a',eye:'#ffd860',r:.44,L:.62,y:.78,hump:.10,ny:.96,nz:1.02,nr:.24,hd:.25,sn:1.25,sp:.62,crest:1,tl:1.35,ll:.60,lr:.17},
 spib:{c:'#7ab87a',c2:'#f0ecc0',c3:'#ff9a6a',eye:'#ffb040',r:.33,L:.36,y:.58,ny:.86,nz:.52,nr:.20,hd:.30,sn:.62,sp:.34,crest:1,tl:.72,ll:.42,lr:.13},
 spib1:{c:'#f0a0a0',c2:'#fff0e4',c3:'#c85a8a',eye:'#5a8ae0',r:.33,L:.36,y:.58,ny:.86,nz:.52,nr:.20,hd:.30,sn:.62,sp:.34,crest:1,tl:.72,ll:.42,lr:.13}};
for(const k in CF){SK[k]=CF[k];KD[k]='dinx'}}
