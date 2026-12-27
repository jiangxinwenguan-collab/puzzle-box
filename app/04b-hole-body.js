/* ===== 黑洞吞吞：房子的剛體物理 =====
   每棟房子是一個不會變形的箱子，只會移動和轉動。腳下的地分成「洞口左邊、洞口右邊」兩塊實地，
   底角會頂到地面和洞壁，洞緣會頂到牆面。直直掉下去、翻進洞裡、卡在洞口、整棟躺平，都是算出來的，沒有寫死動作。
   座標：u＝倒下的方向（沿著房子其中一面牆），y＝高度，v＝另一個水平方向；都是真實長度（畫面上的縱深要除以 SN，高度除以 CS）。 */
const HBODY=(()=>{
  const TI=.78,YAW=.17,SN=Math.sin(TI),CS=Math.cos(TI),c0=Math.cos(YAW),s0=Math.sin(YAW),EX=[c0,-s0],EZ=[s0,c0],G=640,SUB=4;
  /* 兩個可以倒的方向：沿著寬邊或沿著深邊 */
  const dim=(o,ax)=>{const W=o.bw,D=o.bd/SN,H=Math.max(6,o.h/CS),tw=o.kind==='tower';return ax?{eu:EZ,ev:EX,a:D,wl:W,H,at:D*(tw?.3:1)}:{eu:EX,ev:EZ,a:W,wl:D,H,at:W*(tw?.3:1)}};
  /* 洞口在這個方向上挖掉了哪一段地；看靠中間的半面寬度，最外側的角撐不住整棟樓，會先崩掉 */
  function gap(ox,oy,eu,ev,V,wl,h){let n=-1e9,f=1e9;for(const s of[-.5,.5]){const v=V+wl*s,qx=ev[0]*v-(h.x-ox),qz=ev[1]*v*SN-(h.y-oy),ez=eu[1]*SN,A=eu[0]*eu[0]+ez*ez,B=eu[0]*qx+ez*qz,C=qx*qx+qz*qz-h.R*h.R,d=B*B-A*C;if(d<=0)return null;const r=Math.sqrt(d);n=Math.max(n,(-B-r)/A);f=Math.min(f,(-B+r)/A)}return f-n>1?[n,f]:null}
  function make(o,ax){const q=dim(o,ax);return Object.assign(q,{ax,ox:o.x,oy:o.y,X:0,Y:0,V:0,th:0,w:0,vx:0,vy:0,hc:q.H*(o.kind==='tower'?.34:.46),I:(4*q.a*q.a+q.H*q.H)/12,still:0,zz:0,hit:0,cr:0,age:0,k:0})}
  /* 站著的房子：重心底下的地還在不在？不在就回傳它該怎麼動 */
  function wake(o,h){let best=null,bs=1e9,tip=0;for(const ax of[0,1]){const q=dim(o,ax),g=gap(o.x,o.y,q.eu,q.ev,0,q.wl,h);if(!g||g[0]>=0||g[1]<=0)continue;const l=Math.max(0,g[0]+q.a),r=Math.max(0,q.a-g[1]);if(l>0&&r>0)continue;const s=l+r;if(s<bs){bs=s;best=ax;tip=l>0?1:r>0?-1:0}}if(best===null)return null;const P=make(o,best);if(o.fr<=h.R*1.02){P.w=tip*2.5;P.vx=P.w*P.hc*.6}return P}
  /* 震波：給它剛好翻得過去的一推，往 (x,y) 倒 */
  function shove(o,x,y){const dx=x-o.x,dz=(y-o.y)/SN,ux=dx*EX[0]+dz*EX[1],uz=dx*EZ[0]+dz*EZ[1],P=o.P||make(o,Math.abs(ux)>=Math.abs(uz)?0:1);if(o.P&&Math.abs(P.th)>.6)return P;const s=(P.ax?uz:ux)<0?-1:1,r=Math.hypot(P.hc,P.a);P.w=s*Math.sqrt(2*G*(r-P.hc)*1.5/(P.I+r*r))+s*.5;P.vx=P.w*P.hc;P.vy=s*P.w*P.a*.6;P.zz=0;P.still=0;return P}
  /* 四個角（u,y）：底左、底右、頂右、頂左 */
  const LP=P=>[[-P.a,0],[P.a,0],[P.at,P.H],[-P.at,P.H]];
  const at=(P,l,y)=>{const c=Math.cos(P.th),s=Math.sin(P.th);return[P.X+l*c+y*s,P.Y-l*s+y*c]};
  function step(P,h,dt,o){P.age+=dt;const near=h&&!h.dead?h:null,g=near?gap(P.ox,P.oy,P.eu,P.ev,P.V,P.wl,near):null,pg=P.pg;let rvN=0,rvF=0;
    if(g&&pg){rvN=clamp((g[0]-pg[0])/dt,-420,420);rvF=clamp((g[1]-pg[1])/dt,-420,420)}
    if(P.zz){const same=!g&&!pg||g&&pg&&Math.abs(g[0]-pg[0])+Math.abs(g[1]-pg[1])<.5;if(same)return 0;P.zz=0;P.still=0}
    P.pg=g;let slam=0;const q=dt/SUB,gr=G*(o.pull||1);
    for(let n=0;n<SUB;n++){
      const c=Math.cos(P.th),s=Math.sin(P.th),cx=P.X+P.hc*s,cy=P.Y+P.hc*c;if(P.free===undefined&&!g&&cy<0)P.free=1;
      /* 洞夠大、樓卻橫著架在洞口上：慢慢滑到底座懸空，底座那頭先掉進去 */if(near&&o.fr<=near.R*1.02&&g&&cx>g[0]&&cx<g[1]&&Math.abs(P.th)>1.3&&Math.abs(P.th)<1.9&&Math.abs(P.vx)<90){P.vx+=Math.sign(P.th)*q*420;P.sl=1}else P.sl=0;
      /* 洞夠大：底座被挖空，歪到一個程度底座就從洞緣滑脫，整棟斜斜地掉下去（底座那頭先進洞） */if(Math.abs(P.th)>Math.PI)P.th-=Math.sign(P.th)*Math.PI*2;const T=Math.abs(P.th),fit=near&&o.fr<=near.R*1.02&&g&&cx>g[0]&&cx<g[1];
      if(!P.sp&&fit&&(T>.2&&T<1.3&&P.Y<2||T>1.9))P.sp=1;if(P.sp&&(!g||!near||o.fr>near.R*1.1)&&cy>0)P.sp=0;
      if(P.sp&&T>.45&&T<1.4){const sg=Math.sign(P.th),v=P.w*sg;if(v>-1.2)P.w-=sg*Math.min(v+1.2,q*16)}
      P.vy-=gr*q;P.w*=1-.25*q;P.vx*=1-.15*q;
      const L=LP(P),W=L.map(p=>at(P,p[0],p[1])),K=[];
      if(!P.free){const nr=g?g[0]:0,fr=g?g[1]:0,deep=cy<0;
        for(const [x,y] of W){if(y>=.4)continue;const inn=g&&x>nr&&x<fr;if(inn)continue;const hz=g?(x<=(nr+fr)/2?nr-x:x-fr):1e9;
          if(g&&(hz<-y||deep||P.sp))K.push([x,y,x<=(nr+fr)/2?1:-1,0,hz,x<=(nr+fr)/2?rvN:rvF,.12]);else K.push([x,y,0,1,-y,0,.55])}
        /* 洞緣頂到牆面或底面 */
        if(g)for(const [ex,rv] of[[nr,rvN],[fr,rvF]]){let m=1e9,nx=0,ny=0,ins=1;for(let i=0;i<4;i++){const A=W[i],B=W[(i+1)%4],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy),ox=dy/l,oy=-dx/l,d=(A[0]-ex)*ox+A[1]*oy;if(d<=-.3){ins=0;break}if(P.sp&&(ex===nr?ox>-.35:ox<.35))continue;if(d<m){m=d;nx=-ox;ny=-oy}}
          if(ins)K.push([ex,0,nx,ny,m,Math.abs(nx)>.7?rv:0,.2])}
        for(const k of K){k.rx=k[0]-cx;k.ry=k[1]-cy;const nx=k[2],ny=k[3],a1=(nx*k.ry-ny*k.rx)*(P.sp&&T<.6?.12:1),a2=-ny*k.ry-nx*k.rx;k.a1=a1;k.a2=a2;k.mn=1/(1+a1*a1/P.I);k.mt=1/(1+a2*a2/P.I);k.jn=0;k.jt=0;k.b=Math.min(150,Math.max(0,k[4]-.35)*18);const vn=(P.vx+P.w*k.ry-k[5])*nx+(P.vy-P.w*k.rx)*ny;if(vn<0&&ny>.8&&k[1]<=.5)slam=Math.max(slam,-vn)}
        for(let it=0;it<8;it++)for(const k of K){const nx=k[2],ny=k[3];let vx=P.vx+P.w*k.ry-k[5]*Math.abs(nx),vy=P.vy-P.w*k.rx,j=(k.b-(vx*nx+vy*ny))*k.mn,o1=k.jn;k.jn=Math.max(0,o1+j);j=k.jn-o1;P.vx+=nx*j;P.vy+=ny*j;P.w+=j*k.a1/P.I;
          vx=P.vx+P.w*k.ry;vy=P.vy-P.w*k.rx;const tx=-ny,ty=nx;j=-(vx*tx+vy*ty)*k.mt;const mx=P.sp||P.sl?0:k[6]*k.jn,o2=k.jt;k.jt=clamp(o2+j,-mx,mx);j=k.jt-o2;P.vx+=tx*j;P.vy+=ty*j;P.w+=j*k.a2/P.I}}
      P.w=clamp(P.w,-6,6);P.th+=P.w*q;const x2=cx+P.vx*q,y2=cy+P.vy*q;P.X=x2-P.hc*Math.sin(P.th);P.Y=y2-P.hc*Math.cos(P.th);P.nc=K.length;
      /* 側面也不能穿牆：掉進去的部分被洞壁推著走 */
      if(near){const hv=(near.x-P.ox)*P.ev[0]+(near.y-P.oy)/SN*P.ev[1],lim=Math.max(0,near.R-P.wl-1),d=P.V-hv,low=Math.min(W[0][1],W[1][1],W[2][1],W[3][1]);if(Math.abs(d)>lim&&low<-3&&Math.abs(d)<near.R*2){const e=Math.sign(d)*(Math.abs(d)-lim),m=(cy<0||P.sp?480:70)*q;P.V-=clamp(e,-m,m)}}}
    if(P.nc>1&&!P.sl&&Math.hypot(P.vx,P.vy)<7&&Math.abs(P.w)<.05){P.still+=dt;if(P.still>.3){P.zz=1;P.vx=P.vy=P.w=0}}else P.still=0;
    P.k++;return slam}
  const top=P=>Math.max(...LP(P).map(p=>at(P,p[0],p[1])[1])),low=P=>Math.min(...LP(P).map(p=>at(P,p[0],p[1])[1]));
  /* 房子上的一點（u,y,v）→ 地面座標和高度：[x, 地面 y, 離地高度] */
  const pt=(P,l,y,v)=>{const [u,h]=at(P,l,y),V=P.V+v;return[P.ox+P.eu[0]*u+P.ev[0]*V,P.oy+(P.eu[1]*u+P.ev[1]*V)*SN,h]};
  const com=P=>pt(P,0,P.hc,0);
  /* 地上的影子：八個角沿著光的方向投到地上，取外框 */
  function shadow(P){const L=[];for(const [l,y] of LP(P))for(const v of[-P.wl,P.wl]){const q=pt(P,l,y,v),h=Math.max(0,q[2])*CS;L.push([q[0]+h*.46,q[1]-h*.30])}L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),half=A=>{const S=[];for(const p of A){while(S.length>1&&X(S[S.length-2],S[S.length-1],p)<=0)S.pop();S.push(p)}S.pop();return S};return half(L).concat(half(L.reverse()))}
  /* 從世界方向換回房子自己的座標（給立體畫面用）：三列分別是房子的 x、y、z */
  function rows(P){if(!P)return[[EX[0],0,EX[1]],[0,1,0],[EZ[0],0,EZ[1]]];const c=Math.cos(P.th),s=Math.sin(P.th),u=[P.eu[0]*c,-s,P.eu[1]*c],v=[P.ev[0],0,P.ev[1]],y=[P.eu[0]*s,c,P.eu[1]*s];return P.ax?[v,y,u]:[u,y,v]}
  /* 沒有立體加速的手機：把箱子的每一面照實際角度貼上去，一樣不會變形 */
  function flat(c,o,im,h){const P=o.P,W=o.bw*2,Dp=o.bd*2,H=o.h,tp=o.tp||0,sx=(l,y,v)=>{const a=P.ax?pt(P,v,y,l):pt(P,l,y,v);return[a[0],a[1]-a[2]*CS,a[2]]},w=o.bw,d=o.bd/SN,T=P.H,R=rows(P),vw=[0,CS*0+Math.sin(TI),Math.cos(TI)];
    const F=[[[0,1,0],[-w,T,-d],[w,T,-d],[-w,T,d],[2,2+tp,W,Dp]],[[0,0,1],[-w,T,d],[w,T,d],[-w,0,d],[2,2+tp+Dp,W,H]],[[0,0,-1],[w,T,-d],[-w,T,-d],[w,0,-d],[2,2+tp+Dp,W,H]],[[1,0,0],[w,T,d],[w,T,-d],[w,0,d],[2,2+tp+Dp,W,H]],[[-1,0,0],[-w,T,-d],[-w,T,d],[-w,0,-d],[2,2+tp+Dp,W,H]],[[0,-1,0],[-w,0,d],[w,0,d],[-w,0,-d],0]];
    const pass=()=>{for(const [n,a,b,e,t] of F){const N=[0,1,2].map(i=>R[0][i]*n[0]+R[1][i]*n[1]+R[2][i]*n[2]);if(N[1]*vw[1]+N[2]*vw[2]<=.01)continue;const A=sx(...a),B=sx(...b),E=sx(...e);c.save();const [x,y,tw,th]=t||[0,0,10,10];c.transform((B[0]-A[0])/tw,(B[1]-A[1])/tw,(E[0]-A[0])/th,(E[1]-A[1])/th,A[0],A[1]);if(t)c.drawImage(im,x*2,y*2,tw*2,th*2,0,0,tw,th);const sh=cl2(.5-.42*N[1]-.3*N[2]+.25*N[0]);c.fillStyle=t?`rgba(10,8,34,${sh})`:'#4a4038';c.fillRect(0,0,tw,th);c.restore()}};
    const cl2=v=>clamp(v,0,.62);if(low(P)>=-.5||!h){pass();return}
    /* 地面以上照畫；地面以下只有洞口裡看得到 */const E=[],p0=com(P);const ed=[];for(const s of[-400,400])ed.push([p0[0]+P.ev[0]*s,p0[1]+P.ev[1]*s*SN]);c.save();c.beginPath();c.arc(h.x,h.y,h.R,0,Math.PI*2);const cut=h.y;c.rect(h.x-600,cut-900,1200,900);c.clip();pass();c.restore()}
  return{SN,CS,YAW,make,wake,shove,step,top,low,pt,com,shadow,rows,flat,LP,at,gap}})();
