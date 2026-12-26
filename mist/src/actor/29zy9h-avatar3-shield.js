/* ===== 可愛版人物（四）：另一隻手拿的東西。手持物 92＝鋼劍加圓燈盾、95＝短筆加紋書 =====
   盾綁在另一隻手的手背上，盾面中間是一盞燈。 */
(()=>{
const A=window.AV3_,{V}=A,C=A.chibi,old=C.person;const SH=new Map(),OFF={};A.reset.push(()=>SH.clear());
/* 裝備有自己的顏色時，盾和書跟著換（每種配色存一份，最多六份） */const keep=(k,fn)=>{let v=SH.get(k);if(!v){v=fn();SH.set(k,v);if(SH.size>6){const o=SH.keys().next().value;SH.get(o).forEach(A.free);SH.delete(o)}}return v};
function shield(q){const {lathe,ball,mv,ring}=A.acc.shapes,B=new A.acc.Bag(),J=window.AVD3.H.j.m,ha=J.haR,w=V.nz(V.sub(J.eR,ha)),td=V.nz(V.sub(J.thR,ha)),nn=V.nz(V.cr(w,td)),g=nn[0]*-1<0?1:-1,n=nn.map(v=>-v*g),x=V.nz(V.cr(w,n)),m=[x[0],n[0],w[0],x[1],n[1],w[1],x[2],n[2],w[2]],at=V.add(V.add(ha,w,-.050),n,.058),_=OFF[92]={at,m},P=(s,c)=>B.add(mv(s,m,at),c);
 const NV=q?q.A:'#35528f',ST=q?A.acc.shapes.sd(q.M,.45):'#dfe6f0',GO=q?q.r>1?q.M:q.B:'#e8bd58',LAMP=q?q.r>1?q.G:A.acc.shapes.sd(q.S,.3):'#ffe596',R=.205;
 P(lathe([[.0001,-.004],[R*.96,-.022],[R,-.020]],{n:36}),'#5a3d2a');P(lathe([[R*.97,-.024],[R*1.04,-.012],[R*1.03,.004],[R*.93,.012],[R*.90,.004]],{n:40}),ST);P(lathe([[R*.92,.004],[R*.70,.026],[R*.36,.042],[.0001,.046]],{n:36}),NV);
 /* 八道放射的邊，像燈光散開 */for(let i=0;i<8;i++){const a=i*Math.PI/4,q=(r,y,s)=>[Math.sin(a)*r+Math.cos(a)*s,y,Math.cos(a)*r-Math.sin(a)*s];P({p:[...q(R*.34,.048,-.017),...q(R*.34,.048,.017),...q(R*.90,.011,.003),...q(R*.90,.011,-.003)],f:[0,2,1,0,3,2,0,1,2,0,2,3],hard:1},i%2?GO:ST);P(ball(q(R*.965,.008,0),[.0085,.0065,.0085],8),GO)}
 P(lathe([[R*.40,.036],[R*.42,.050],[R*.35,.060],[R*.30,.052]],{n:30}),GO);P(ball([0,.054,0],[R*.31,.034,R*.31],18),LAMP);P(ball([-.014,.082,-.018],[.013,.006,.013],8),'#ffffff');
 return B.out(31).map(q=>A.mesh(q.m,q.o))}
C.person=(a,pose,ph,T)=>{const r=old(a,pose,ph,T);if(a.hd===92||a.hd===95){const q=a.gx&&a.gx.w&&C.gearLook?C.gearLook(a.gx.w):null;keep(a.hd+'|'+(q?a.gx.wk:''),()=>a.hd===92?shield(q):book(q)).forEach(g=>r.parts.push({g,shade:[.62,.52,.58],olc:[.28,.18,.16],thr:.46,recv:0}))}return r};
/* 紋書：攤開放在右手掌上，書背順著前臂，兩頁往上翹成淺淺的 V 字 */
function book(q_){const CV=q_?q_.A:'#4f417e',INK=q_&&q_.r>1?q_.G:'#7ff0e0',GD_=q_?q_.M:'#e8bd58';const {ball,mv,box}=A.acc.shapes,B=new A.acc.Bag(),J=window.AVD3.H.j.m,ha=J.haR,w=V.nz(V.sub(J.eR,ha)),td=V.nz(V.sub(J.thR,ha)),nn=V.nz(V.cr(w,td)),g=nn[0]*-1<0?1:-1,n=nn.map(v=>v*g),x=V.nz(V.cr(n,w)),m=[x[0],n[0],w[0],x[1],n[1],w[1],x[2],n[2],w[2]],at=V.add(V.add(ha,w,.050),n,.036),_=OFF[95]={at,m},P=(q,c)=>B.add(mv(q,m,at),c);
 const page=(s,x0,x1,z,y,h,bow)=>{const n_=7,p=[],f=[];for(let i=0;i<=n_;i++){const t=i/n_,X=s*(x0+(x1-x0)*t),Y=y+.030*t+bow*Math.sin(Math.PI*Math.min(1,t*1.25));for(const zz of[-z,z])p.push(X,Y,zz,X,Y-h,zz)}for(let i=0;i<n_;i++){const a=i*4,b=a+4,q=(A_,B_,C_,D_)=>f.push(A_,B_,C_,A_,C_,D_),k=s>0;const Q=(...v)=>k?q(...v):q(v[0],v[3],v[2],v[1]);Q(a,a+2,b+2,b);Q(a+1,b+1,b+3,a+3);Q(a,b,b+1,a+1);Q(a+2,a+3,b+3,b+2)}const e=n_*4;if(s>0){f.push(e,e+2,e+3,e,e+3,e+1);f.push(0,1,3,0,3,2)}else{f.push(e,e+3,e+2,e,e+1,e+3);f.push(0,3,1,0,2,3)}return{p,f}};
 for(const s of[-1,1]){P(page(s,0,.108,.080,0,.010,0),CV);P(page(s,.002,.100,.073,.013,.013,.010),'#fff8e0');/* 頁上發光的紋：一個圓加三道短線 */const Y=t=>.0155+.030*t+.010*Math.sin(Math.PI*Math.min(1,t*1.25));P(ball([s*.052,Y(.51),.018],[.020,.004,.020],14),INK);P(ball([s*.052,Y(.51)+.003,.018],[.010,.004,.010],12),'#fff8e0');for(let i=0;i<3;i++)P(box([s*.052,Y(.51)+.001,-.020-i*.016],[.046-i*.010,.005,.0045],.001),INK)}
 P(box([0,.002,0],[.012,.014,.164],.003),GD_);P(box([0,.026,-.092],[.010,.003,.040],.001),q_?q_.S:'#58b0a6');
 return B.out(31).map(q=>A.mesh(q.m,q.o))}
C.shield=shield;C.book=book;/* 盾、書自己的中心和方向（29zy9i 收到背後時用；骨頭 31 的位置也由那裡放） */C.offhand=hd=>{const o=OFF[hd],m=o.m;/* 換成右手系，轉動時才不會裡外翻面 */return{at:o.at,m:V.dot(V.cr([m[0],m[3],m[6]],[m[1],m[4],m[7]]),[m[2],m[5],m[8]])<0?[-m[0],m[1],m[2],-m[3],m[4],m[5],-m[6],m[7],m[8]]:m}};
})();
