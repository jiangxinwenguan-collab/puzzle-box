/* ===== 可愛版人物（四）：另一隻手拿的東西。手持物 92＝鋼劍加圓燈盾 =====
   盾綁在另一隻手的手背上，盾面中間是一盞燈。 */
(()=>{
const A=window.AV3_,{V}=A,C=A.chibi,old=C.person;let sh=null;A.reset.push(()=>{sh=null});
function shield(){if(sh)return sh;const {lathe,ball,mv,ring}=A.acc.shapes,B=new A.acc.Bag(),J=window.AVD3.H.j.m,ha=J.haR,w=V.nz(V.sub(J.eR,ha)),td=V.nz(V.sub(J.thR,ha)),nn=V.nz(V.cr(w,td)),g=nn[0]*-1<0?1:-1,n=nn.map(v=>-v*g),x=V.nz(V.cr(w,n)),m=[x[0],n[0],w[0],x[1],n[1],w[1],x[2],n[2],w[2]],at=V.add(V.add(ha,w,-.050),n,.058),P=(s,c)=>B.add(mv(s,m,at),c);
 const NV='#35528f',NV2='#263c70',ST='#dfe6f0',GO='#e8bd58',LAMP='#ffe596',R=.205;
 P(lathe([[.0001,-.004],[R*.96,-.022],[R,-.020]],{n:36}),'#5a3d2a');P(lathe([[R*.97,-.024],[R*1.04,-.012],[R*1.03,.004],[R*.93,.012],[R*.90,.004]],{n:40}),ST);P(lathe([[R*.92,.004],[R*.70,.026],[R*.36,.042],[.0001,.046]],{n:36}),NV);
 /* 八道放射的邊，像燈光散開 */for(let i=0;i<8;i++){const a=i*Math.PI/4,q=(r,y,s)=>[Math.sin(a)*r+Math.cos(a)*s,y,Math.cos(a)*r-Math.sin(a)*s];P({p:[...q(R*.34,.048,-.017),...q(R*.34,.048,.017),...q(R*.90,.011,.003),...q(R*.90,.011,-.003)],f:[0,2,1,0,3,2,0,1,2,0,2,3],hard:1},i%2?GO:ST);P(ball(q(R*.965,.008,0),[.0085,.0065,.0085],8),GO)}
 P(lathe([[R*.40,.036],[R*.42,.050],[R*.35,.060],[R*.30,.052]],{n:30}),GO);P(ball([0,.054,0],[R*.31,.034,R*.31],18),LAMP);P(ball([-.014,.082,-.018],[.013,.006,.013],8),'#ffffff');
 sh=B.out(A.body.BI.haR).map(q=>A.mesh(q.m,q.o));return sh}
C.person=(a,pose,ph,T)=>{const r=old(a,pose,ph,T);if(a.hd===92)shield().forEach(g=>r.parts.push({g,shade:[.62,.52,.58],olc:[.28,.18,.16],thr:.46,recv:0}));return r};
C.shield=shield;
})();
