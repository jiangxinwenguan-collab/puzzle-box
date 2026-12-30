/* ===== 動漫立體人偶（二）：臉。臉型、眼、眉、鼻、嘴各自一張表，隨意混搭；前面的編號跟舊紙娃娃相同，後面是 6 款畫風的五官 ===== */
(()=>{
const A=window.AV3_,{arr,ss,normals,V}=A;
/* ---------- 臉型 [下顎寬, 臉長, 下巴寬, 整體寬, 下巴往前, 額外下巴長, 脖子] ---------- */
const FACES=[[.06,1.06,.10,1],[.17,.97,.25,1.03],[.30,1.06,.70,1.02],[-.02,1.06,-.10,1.02],[.05,1.24,.05,.97],[.28,1.00,.45,1.06],[-.04,1.12,-.10,1.05],[.34,1.05,.35,1.0],
  [.08,1.03,.08,1],[.17,1.18,.32,1],[.10,1.13,.0,1],[.05,1.22,.0,1],[.18,.95,.15,1.01],[.28,1.14,.5,1.01]];
/* ---------- 眼睛：高 寬 眼尾 虹膜大小 虹膜直橫比 瞳孔 睫毛粗細 下眼線 表情 特殊眼珠 ---------- */
const E0={eh:1.05,ew:1.02,et:.05,ir:.95,ia:1,pu:.44,la:1,low:1};
const EYES=[{ew:.96},{eh:1.25,ew:1.06,ir:1.08},{sp:'dot',hide:1},{eh:.86,ew:1.08,et:.14,ia:1.15},{eh:.58,ew:1.10,et:.10,ir:.78,ia:1.5},{m:{EYE_Joy:.55,EYE_Close:.30}},{m:{EYE_Joy:1}},{m:{EYE_Close:.52},eh:1},
  {eh:1.42,ir:.56,ia:.75,pu:.6},{eh:.98,ew:1.10,et:.28,pu:.22,slit:1,la:1.3},{eh:.70,ew:1.10,et:.20,ir:.84,ia:1.3,la:1.4},{eh:1.12,ew:1.05,la:2,lash:1},{sp:'star'},{sp:'heart'},{m:{EYE_Joy_R:1}},{sp:'spiral'},
  {eh:.98,ew:1.02,et:-.24},{eh:1.32,ew:1.10,ir:1.12,big:1},{m:{EYE_Close:.34},eh:.95,et:.02},{eh:.78,ew:1.04,et:.10,ia:1.2,la:1.6,m:{EYE_Angry:.35}},{sp:'none',eh:1.2},{sp:'x',hide:1},
  {eh:1.12,ew:1.06,ir:1.0,ia:.95},{eh:1.22,ew:1.08,ir:1.06,ia:.95,la:1.25},{eh:.62,ew:1.02,et:.12,ir:.80,ia:1.5,la:.85},{eh:.76,ew:1.02,et:.06,ir:.84,ia:1.26},{eh:1.45,ew:.94,et:.02,ir:.50,ia:.70,pu:.62,la:1.2,low:2.2},{eh:1.44,ew:.98,et:.10,ir:.66,ia:.70,pu:.58,la:1.5,low:1.9},
  {eh:.68,ew:1.14,et:.15,ir:.82,ia:1.36,la:1.1},{eh:.82,ew:1.18,et:.16,ir:.92,ia:1.20,la:1.5},{eh:1.02,ew:.90,et:.08,ir:.86,ia:.98,pu:.6},{eh:1.12,ew:.94,et:.06,ir:.94,ia:.98,pu:.58,la:1.15},{eh:.76,ew:1.06,et:.12,ir:.70,ia:1.10,pu:.4,la:1.2,low:1.7},{eh:.92,ew:1.10,et:.10,ir:.80,ia:1.02,pu:.42,la:1.6,low:1.4}];
/* ---------- 眉毛：粗 高低 傾斜 表情 ---------- */
const BROWS=[[2.6,-.002,0],[2.2,-.004,-.004],[4.6,-.003,.002],[1.3,-.001,0],[3.0,-.006,.008,{BRW_Angry:.8}],[2.4,.002,-.008,{BRW_Sorrow:.8}],[2.6,0,.004,0,1],[3.2,.001,0,0,0,.6],[4.6,.006,-.002,0,0,.36],[3.4,-.007,-.004,0,2],[4.0,-.001,.006,{BRW_Joy:.3}],null,[1.9,.004,.0,{BRW_Joy:.8}],
  [3.2,-.004,.006,{BRW_Angry:.5}],[2.4,0,.001,{BRW_Angry:.2}],[2.6,-.010,.003,{BRW_Angry:.35}],[1.7,-.008,0],[4.4,.005,.010,{BRW_Angry:.4}],[2.4,.007,0],[2.3,-.009,.008,{BRW_Angry:.7}],[1.7,-.007,.006,{BRW_Angry:.3}],[2.8,.002,-.004,{BRW_Joy:.4}],[2.1,.002,-.003,{BRW_Joy:.5}],[5.0,-.006,.008,{BRW_Angry:.6}],[3.4,-.004,.007,{BRW_Angry:.5}]];
/* ---------- 鼻子：陰影／線條畫在貼圖上（相對鼻尖），加上真的凸起 [鼻尖前後, 鼻梁, 鼻翼大小, 鼻翼寬] ---------- */
const N1=[['s',[2,-84,9,-48,13,-20,22,-2,15,8,-3,10,3,-2,4,-34]],['l6',[-11,5,-3,11,8,9,15,3]]],N2=[['s',[2,-104,10,-66,10,-30,20,-4,17,6,6,9,-12,8,-4,3,5,-6,3,-46]],['l4',[-13,3,-9,8]],['l5',[-5,9,3,10]],['l4',[17,0,14,7]]],
  N3=[['l8',[2,-74,14,-28,24,-4,17,10,1,14,-14,9]],['s',[4,-34,19,-3,13,6,-6,9,2,-1]]],N3b=[['s',[4,-34,19,-3,13,6,-6,9,2,-1]],['l7',[5,-44,17,-4,9,9,-7,9]]],N4=[['l5',[-7,-112,-6,-66,-10,-26]],['s',[4,-70,12,-30,17,-3,11,6,-9,7,1,0,6,-16]],['l6',[-9,8,0,11,9,7]]],
  N5=[['s',[2,-66,8,-36,10,-16,17,-2,13,8,-12,8,-14,1,-2,-4,3,-24]],['l6',[-9,8,1,12,11,8]]],N6=[['s',[3,-96,13,-56,14,-28,25,-5,20,8,4,12,-16,9,-5,3,6,-8,4,-50]],['l7',[-20,-1,-18,8,-9,10]],['l7',[-5,12,5,13]],['l7',[21,-2,20,8,12,11]],['l5',[-5,-104,5,-107]]];
const NOSES=[[[['s',[2,-46,8,-18,12,2,2,8,-4,4]]],-.005,.001,0,.010],[[['s',[2,-60,8,-24,13,0,4,8,-4,4]],['l5',[-3,7,5,8]]],-.004,.002,.001,.010],[N5,-.003,.003,.003,.014],[N5.concat([['l6',[-20,0,-17,9]],['l6',[20,0,17,9]]]),-.002,.003,.006,.016],[N4.slice(1),.003,.006,.001,.009],[N6.slice(0,4),-.002,.003,.007,.022],[[['l7',[8,-96,18,-52,14,-18,22,2,8,12,-10,8]],['s',[4,-80,15,-50,11,-18,18,2,4,9,-6,4]]],.003,.012,.003,.012],
  [[['s',[2,-60,9,-22,15,2,-10,8]],['e',[-10,5,5,4]],['e',[10,5,5,4]]],-.003,.003,.003,.014],[[['l6',[-6,-90,-5,-40,-14,2,-4,11,8,9]]],-.002,.005,.001,.010],[[['o',[0,-4,50,35]],['e',[-17,-4,8,13]],['e',[17,-4,8,13]]],-.001,.001,.008,.018],[[['r',[0,-8,46,42]],['w',[-15,-22,11,9]]],.002,.003,.008,.015],[[['s',[2,-60,12,-20,16,-4,-14,-4]],['l6',[-20,-2,-10,-12,0,-8,10,-12,20,-2]],['e',[-9,1,6,5]],['e',[9,1,6,5]]],-.004,.002,.006,.018],
  [N1,-.002,.004,.002,.010],[N2,-.001,.007,.004,.010],[N3,.004,.004,.004,.015],[N3b,0,.004,.002,.012],[N4.slice(1),0,.006,.003,.010],[N5,-.004,.003,.003,.014],[N6,.001,.008,.005,.016]];
/* ---------- 嘴巴：表情組合 t 牙齒 w 線粗 k 歪嘴 d 畫上去的線 ---------- */
const MOUTH=[{m:{MTH_Fun:.62}},{m:{MTH_Joy:.85,MTH_Fun:.6}},{m:{}},{m:{MTH_Fun:.6},k:.10},{m:{MTH_O:.95}},{m:{MTH_U:.9,MTH_Small:.4}},{m:{MTH_Joy:.45,MTH_Fun:.6},tg:1},{m:{MTH_Fun:.9,MTH_Joy:.45},fang:1},{m:{MTH_Sorrow:.5,MTH_Down:.6}},{m:{MTH_E:1,MTH_Fun:.9},t:1},{d:[[-52,-6,-36,14,-14,12,0,-6,14,12,36,14,52,-6]]},{m:{MTH_Fun:.62},lip:1},
  {m:{MTH_A:.75,MTH_Joy:.75}},{d:[[-54,4,-36,-8,-18,6,0,-6,18,6,36,-8,54,4]]},{m:{MTH_Small:1}},{m:{MTH_A:.9,MTH_Small:.6}},{m:{MTH_E:1,MTH_Fun:.9},t:2},{m:{MTH_Down:.25},k:-.12},
  {m:{MTH_E:1,MTH_Fun:1},t:1,w:1.1},{m:{MTH_Fun:1,MTH_Joy:.45}},{m:{},w:.7,u:1},{m:{MTH_Fun:.35},w:.7},{m:{MTH_E:1,MTH_Fun:1,MTH_A:.55},t:1,w:1.6},{m:{MTH_Joy:.75,MTH_Fun:.7},w:1.4},{m:{MTH_Down:.2},w:.8},{m:{MTH_Fun:.55},w:.85},{m:{MTH_Fun:1,MTH_Joy:.4}},{m:{MTH_E:1,MTH_Fun:1},t:1,w:1.4}];
const MA=['MTH_E','MTH_A','MTH_O','MTH_Joy'];
/* ---------- 變形 ---------- */
const EY=.004;  /* 資料的高度已減去 1.44 */
function shaper(F){const fr0=-.03;return p=>{const n=p.length/3,o=new Float32Array(p.length);for(let i=0;i<n;i++){let x=p[i*3],y=p[i*3+1],z=p[i*3+2];const x0=x,y0=y,z0=z,fr=ss(fr0,.03,z),sx=x<0?-1:1,ax=Math.abs(x),Q=F.q;
    {const e=F.e0,dx=ax-.0425,w=(1-ss(.026,.045,Math.abs(dx)))*(1-ss(.018,.040,Math.abs(y-EY)))*fr;y+=(y-EY)*(e[0]-1)*w;x+=sx*dx*(e[1]-1)*w;y+=e[2]*dx*w}
    if(Q.any&&fr>0){/* 拉桿：分成很多小步慢慢推，拉到底皮膚也不會自己折起來 */
      const e=F.e0,N=8,h=fr/N,lh=Math.log(F.eh/e[0])*h,lw=Math.log(F.ew/e[1])*h,lt=(F.et-e[2])*h,ih=.018*Math.max(1,e[0]),ck=(Q.fk<0?.10:.12)*Q.fk*ss(-.05,.0,z0)/fr*h,ni=(Q.ni<0?.42:.62)*Q.ni*h,nw=(Q.nw<0?.48:.80)*Q.nw*h,mx=(Q.mw<0?.60:.50)*Q.mw*h;
      z+=Q.ni*.0060*Math.exp(-((x0/.014)**2)-(((y0+.024)/.018)**2))*fr;
      let u=Math.abs(x);for(let k=0;k<N;k++){const dx=u-.0425-Q.ep*.0098*k/N,dy=y-EY-Q.eu*.0110*k/N;let vx=0,vy=0;
        const w=(1-ss(.026,.042,Math.abs(dx)))*(1-ss(ih,ih+.024,Math.abs(dy)));if(w>0){vx+=(dx*lw+Q.ep*.0098*h)*w;vy+=(dy*lh+dx*lt+Q.eu*.0110*h)*w}
        const wn=Math.exp(-((u/.021)**2)-(((y+.030)/(y<-.030?.0125:.027))**2));vx+=u*(ni+nw)*wn;vy+=((y+.026)*ni*.8-Q.ny*.0110*h)*wn;
        const wm=Math.exp(-((u/.044)**4)-(((y+.048)/.018)**2));vx+=u*mx*wm;vy+=.0105*Math.tanh((Q.my*.0085+Q.mc*.0115*(Math.min(1.3,(u/.026)**2)-.25))/.0105)*wm*h;
        vx+=u*ck*Math.exp(-(((y+.034)/.030)**2))*ss(.02,.06,u);u+=vx;y+=vy}
      x=sx*u}
    const d=Math.max(-.008-y,0);x*=1+F.jaw*ss(0,.045,d)*(1-.55*ss(.055,.085,d));y-=d*(F.long-1)+F.q.fz*(F.q.fz<0?.012:.016)*ss(.040,.080,d)*Math.exp(-((x0/.045)**2));x*=1+F.chinw*ss(.055,.08,d)*Math.exp(-((x0/.04)**2));
    z+=F.nose*Math.exp(-((x0/.012)**2)-(((y0+.027)/.016)**2))*fr;z+=F.bridge*Math.exp(-((x0/.010)**2))*ss(-.03,-.01,y0)*(1-ss(0,.035,y0))*fr;z-=F.muz*Math.exp(-((x0/.040)**2)-(((y0+.048)/.020)**2))*fr;z+=F.chinz*Math.exp(-((x0/.03)**2)-(((y0+.078)/.012)**2))*fr;
    z+=F.nvol*Math.exp(-((x0/F.nw)**2)-(((y0+.020)/.014)**2))*fr;
    if(F.k){const q=Math.exp(-((x0/.045)**2)-(((y0+.048)/.016)**2))*fr;y+=x0*F.k*q}
    const e=ss(.079,.092,ax)*(1-ss(0,.03,z0))*(1-ss(.05,.07,y0));if(e>0){x+=sx*F.q.ro*.017*e;x+=(sx*.082-x)*(1-F.ear)*e;y+=-y*(1-F.ear)*e;if(F.elf){const t=ss(.006,.030,y0)*e;x+=sx*.030*t;y+=.026*t;z-=.018*t}}
    x*=F.wide;o[i*3]=x;o[i*3+1]=y+1.44;o[i*3+2]=z}return o}}
/* 圓臉：量出臉的下緣輪廓，往橢圓靠過去，臉頰不會有尖角、下巴不會太平 */
const RC=1.44-.004;function rounder(F,g){const Q=F.q,q=v=>Math.max(0,v),am=Math.min(.92,(q(Q.fk)*.9+q(-Q.fl)*.9+q(Q.fj)*.75)*1.3)*(1-.45*q(Q.fn));if(!(am>0))return g;
  const N=24,R=new Float32Array(N+1),s0=arr('fa_p'),p=g(s0);for(let i=0;i<p.length;i+=3){const x=Math.abs(p[i]),y=RC-p[i+1];if(y<-.004||p[i+2]<-.03||Math.abs(s0[i])>.078)continue;const t=Math.atan2(y,x)/(Math.PI/2)*N,r=Math.hypot(x,y);for(const k of[Math.floor(t),Math.ceil(t)])if(k>=0&&k<=N)R[k]=Math.max(R[k],r)}
  for(let k=1;k<=N;k++)if(!R[k])R[k]=R[k-1];for(let n=0;n<3;n++){const o=R.slice();for(let k=1;k<N;k++)R[k]=(o[k-1]+2*o[k]+o[k+1])/4}
  const a=R[0],b=R[N],K=R.map((r,k)=>{const t=k/N*Math.PI/2;return 1+(Math.pow(Math.pow(Math.cos(t)/a,2.25)+Math.pow(Math.sin(t)/b,2.25),-1/2.25)/r-1)*am});
  return P=>{const o=g(P);for(let i=0;i<o.length;i+=3){const x=Math.abs(o[i]),y=RC-o[i+1];if(y<=0)continue;const t=Math.min(N-1e-4,Math.atan2(y,x)/(Math.PI/2)*N),k=t|0,f=t-k,r=Math.hypot(x,y)/(R[k]*(1-f)+R[k+1]*f),w=Math.min(1,r*r*r)*ss(-.07,-.02,o[i+2]),m=1+(K[k]*(1-f)+K[k+1]*f-1)*w;o[i]*=m;o[i+1]=RC-y*m}return o}}
/* 切細：每個三角形切四塊並順著弧度鼓起，側臉輪廓才圓滑（切法只跟面有關，算一次就好） */
const SUB={};function subdiv(k,p,n,uv,f){let S=SUB[k];const nv=p.length/3;if(!S){const m=new Map(),E=[],nf=new Uint32Array(f.length*4);const mid=(a,b)=>{const q=a<b?a*65536+b:b*65536+a;let i=m.get(q);if(i===undefined){i=nv+E.length/2;m.set(q,i);E.push(Math.min(a,b),Math.max(a,b))}return i};
      for(let t=0,o=0;t<f.length;t+=3){const a=f[t],b=f[t+1],c=f[t+2],x=mid(a,b),y=mid(b,c),z=mid(c,a);for(const i of[a,x,z,x,b,y,z,y,c,x,y,z])nf[o++]=i}S=SUB[k]={E,f:nf}}
  const E=S.E,q=E.length/2,P=new Float32Array((nv+q)*3),N=new Float32Array((nv+q)*3),U=uv?new Float32Array((nv+q)*2):null;P.set(p);N.set(n);if(U)U.set(uv);
  for(let i=0;i<q;i++){const a=E[i*2]*3,b=E[i*2+1]*3,o=(nv+i)*3;let da=0,db=0;for(let k=0;k<3;k++){const h=(p[b+k]-p[a+k])/2;da+=h*n[a+k];db-=h*n[b+k]}let l=0;for(let k=0;k<3;k++){P[o+k]=(p[a+k]+p[b+k])/2-(n[a+k]*da+n[b+k]*db)*.325;const v=n[a+k]+n[b+k];N[o+k]=v;l+=v*v}l=Math.sqrt(l)||1;for(let k=0;k<3;k++)N[o+k]/=l;if(U)for(let k=0;k<2;k++)U[(nv+i)*2+k]=(uv[E[i*2]*2+k]+uv[E[i*2+1]*2+k])/2}
  return{p:P,n:N,uv:U,f:S.f}}
/* 把一圈點排成平滑的線，再做成帶子（嘴線、下眼線、唇色） */
function dense(P,n){let d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+V.len(V.sub(P[i],P[i-1])));const L=d[d.length-1],Q=[];for(let i=0,j=0;i<n;i++){const s=L*i/(n-1);while(j<P.length-2&&d[j+1]<s)j++;Q.push(V.mix(P[j],P[j+1],Math.min(1,(s-d[j])/((d[j+1]-d[j])||1))))}for(let r=0;r<3;r++){const q=Q.map(v=>v.slice());for(let i=1;i<n-1;i++)for(let k=0;k<3;k++)Q[i][k]=(q[i-1][k]+2*q[i][k]+q[i+1][k])/4}return Q}
function ribbon(P,w,col,z,off){const n=P.length,p=new Float32Array(n*6),f=new Uint16Array((n-1)*6),N=new Float32Array(n*6),c=new Uint8Array(n*8);for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let x=b[0]-a[0],y=b[1]-a[1];const l=Math.hypot(x,y)||1,k=w(i/(n-1))/2,o=off?off(i/(n-1)):0;x/=l;y/=l;
    for(let s=0;s<2;s++){const j=i+s*n,g=(s?-k:k)+o;p[j*3]=P[i][0]-y*g;p[j*3+1]=P[i][1]+x*g;p[j*3+2]=P[i][2]+z;N[j*3+2]=1;c[j*4]=col[0];c[j*4+1]=col[1];c[j*4+2]=col[2];c[j*4+3]=255}if(i<n-1)f.set([i,i+1,i+n,i+1,i+n+1,i+n],i*6)}return{p,n:N,c,f}}
const FLAT={flat:1,noline:1,nocast:1};
/* ---------- 貼圖 ---------- */
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const rgb=(a,k=1)=>`rgb(${a.map(v=>Math.max(0,Math.min(255,v*k))|0).join()})`,h2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function irisTex(c,E){const[cv,x]=cvs(256,256),el=(a,b,r,s,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill()},R=104,ix=128,iy=128;const sp=E.sp;x.translate(ix,iy);
  if(sp==='none'||sp==='x'){return cv}
  if(sp==='star'){x.fillStyle='#1c1220';st(0,0,112,.5);x.fillStyle='#ffd23c';st(0,0,96,.48);el(-26,-26,16,14,'#fff');return cv}
  if(sp==='heart'){x.fillStyle='#5a1024';ht(1.12);x.fillStyle='#ff4066';ht(.98);el(-38,-34,17,14,'#fff');return cv}
  if(sp==='spiral'){x.strokeStyle='#2a1a2e';x.lineWidth=15;x.beginPath();for(let i=0;i<90;i++){const a=i*.2,r=4+i*1.1;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke();return cv}
  function st(a,b,r,k){x.beginPath();for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;x.lineTo(a+Math.cos(t)*q,b+Math.sin(t)*q)}x.fill()}
  function ht(k){x.beginPath();x.moveTo(0,88*k);x.bezierCurveTo(-150*k,-10*k,-70*k,-120*k,0,-42*k);x.bezierCurveTo(70*k,-120*k,150*k,-10*k,0,88*k);x.fill()}
  el(0,0,R,R,'#1c121a');el(0,0,R*.88,R*.89,rgb(c,.72));el(0,R*.34,R*.74,R*.50,rgb(c));if(E.slit)el(0,0,R*.16,R*.66,'#18101a');else el(0,R*.02,R*E.pu,R*E.pu*1.05,'#180e16');el(0,R*.66,R*.34,R*.13,rgb(c.map(v=>v*1.25+50)));
  el(-R*.36,-R*.44,R*(E.big?.36:.30),R*(E.big?.30:.25),'#fff');el(R*.42,R*.36,R*(E.big?.2:.12),R*(E.big?.16:.10),'#fff');return cv}
/* 皮膚貼圖：鼻子、腮紅、臉上記號、鬍子（座標：鼻尖為 0,0；1024 見方，左右 ±170 約到臉頰） */
function faceTex(F){const S=1024,[cv,x]=cvs(S,S);x.fillStyle=rgb(F.sk);x.fillRect(0,0,S,S);x.translate(512,674);x.lineJoin=x.lineCap='round';const sh=F.sk.map((v,i)=>v*F.sh[i]),ln=F.line,poly=(P,k)=>{x.beginPath();for(let i=0;i<P.length;i+=2)x.lineTo(P[i]*k,P[i+1]*k)};
  const mir=f=>{for(const s of[-1,1]){x.save();x.scale(s,1);f(s);x.restore()}},dot=(a,b,r,s,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s||r,0,0,7);x.fill()},blur=(a,b,r,s,c,k)=>{x.save();x.translate(a,b);x.scale(1,s/r);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${c},${k})`);g.addColorStop(.45,`rgba(${c},${k*.7})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore()};
  if(F.bl===1)mir(()=>blur(172,-22,58,32,'240,120,110',.22));if(F.bl===2)mir(()=>blur(172,-22,74,42,'240,96,96',.55));if(F.bl===3){blur(0,-34,210,34,'230,90,70',.5);mir(()=>blur(150,-30,70,40,'230,90,70',.4))}
  /* 鬍子（先畫，鼻子蓋在上面） */
  const fh=F.fh,fc=rgb(F.fc),fd=rgb(F.fc,.7);if(fh){x.fillStyle=fc;x.strokeStyle=fd;x.lineWidth=2.5;const b=(f)=>{x.beginPath();f();x.closePath();x.fill();x.stroke()},must=()=>mir(()=>b(()=>{x.moveTo(0,28);x.quadraticCurveTo(40,24,74,50);x.quadraticCurveTo(38,54,0,44)}));
    const chin=(w,h)=>b(()=>{x.moveTo(-w,112);x.quadraticCurveTo(0,100,w,112);x.quadraticCurveTo(w*.9,112+h,0,122+h);x.quadraticCurveTo(-w*.9,112+h,-w,112)}),full=(t,al)=>{x.globalAlpha=al;b(()=>{x.moveTo(-330,-60);x.quadraticCurveTo(-240,20,-120,44);x.quadraticCurveTo(-90,t,-60,112);x.quadraticCurveTo(0,100,60,112);x.quadraticCurveTo(90,t,120,44);x.quadraticCurveTo(240,20,330,-60);x.lineTo(330,300);x.lineTo(-330,300)});x.globalAlpha=1};
    if(fh===1||fh===9){full(80,fh===1?.16:.45);if(fh===9)must()}if(fh===2||fh===11)must();if(fh===3)mir(()=>b(()=>{x.moveTo(0,30);x.quadraticCurveTo(50,46,92,14);x.quadraticCurveTo(74,64,0,44)}));if(fh===4||fh===11)chin(34,54);if(fh===5||fh===6){full(80,1);must()}if(fh===7)chin(58,70);if(fh===8)chin(14,20);if(fh===10)mir(()=>{x.beginPath();x.moveTo(300,-190);x.lineTo(250,-40);x.quadraticCurveTo(262,20,320,40);x.lineTo(380,-190);x.fill()})}
  for(const[k,P]of F.art){if(k==='s'){poly(P,1);x.fillStyle=rgb(sh);x.fill()}else if(k[0]==='l'){poly(P,1);x.lineWidth=+k.slice(1)/2*F.lk;x.strokeStyle=rgb(ln);x.stroke()}else{const c=k==='e'?rgb(ln):k==='o'?rgb(sh):k==='r'?'#e8404a':'#fff';dot(P[0],P[1],P[2],P[3],c);if(k==='r'||k==='o'){x.lineWidth=3;x.strokeStyle=rgb(ln);x.stroke()}}}
  if(F.d){x.lineWidth=5*F.lk;x.strokeStyle=rgb(ln);for(const P of F.d){x.beginPath();x.moveTo(P[0],P[1]+72);for(let i=2;i<P.length-2;i+=2)x.quadraticCurveTo(P[i],P[i+1]+72,(P[i]+P[i+2])/2,(P[i+1]+P[i+3])/2+72);x.lineTo(P[P.length-2],P[P.length-1]+72);x.stroke()}}
  
  /* 臉上記號 */
  const mk=F.mk,star=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(a+Math.cos(t)*q,b+Math.sin(t)*q)}x.closePath();x.fill();x.lineWidth=2.5;x.strokeStyle=rgb(ln);x.stroke()},heart=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(a,b+r);x.bezierCurveTo(a-r*1.7,b-r*.2,a-r*.7,b-r*1.4,a,b-r*.4);x.bezierCurveTo(a+r*.7,b-r*1.4,a+r*1.7,b-r*.2,a,b+r);x.fill();x.lineWidth=2.5;x.strokeStyle=rgb(ln);x.stroke()};
  if(mk===1)mir(()=>{for(const[a,b]of[[120,-34],[148,-20],[176,-36],[134,-8],[164,-4]])dot(a,b,4.5,4,rgb(sh,.82))});if(mk===2)dot(96,72,5,5,'#3a2020');if(mk===3){x.lineWidth=6;x.strokeStyle=rgb(sh,.78);x.beginPath();x.moveTo(-196,-226);x.lineTo(-150,-40);x.moveTo(-198,-90);x.lineTo(-146,-104);x.moveTo(-190,-60);x.lineTo(-138,-74);x.stroke()}
  if(mk===4){x.save();x.translate(-176,-16);x.rotate(-.35);x.fillStyle='#f0c890';x.strokeStyle=rgb(ln);x.lineWidth=3;x.beginPath();x.roundRect?x.roundRect(-48,-16,96,32,14):x.rect(-48,-16,96,32);x.fill();x.stroke();x.fillStyle='#dcae70';x.fillRect(-16,-15,32,30);x.restore()}
  if(mk===5)star(176,-18,26,'#ffd23c');if(mk===6)dot(182,-92,5,5,'#3a2020');if(mk===7)mir(()=>{x.fillStyle='#d03a3a';for(const b of[-34,-6]){x.beginPath();x.moveTo(110,b);x.lineTo(226,b-14);x.lineTo(226,b+2);x.lineTo(112,b+11);x.fill()}});if(mk===8)mir(()=>{x.lineWidth=4;x.strokeStyle='#4a3038';for(const[a,b]of[[-20,-32],[2,-4],[24,24]]){x.beginPath();x.moveTo(128,a);x.lineTo(250,b);x.stroke()}});if(mk===9)heart(176,-18,18,'#ff4d6d');
  if(mk===10)mir(()=>blur(158,-92,58,22,'90,60,110',.55));if(mk===11)mir(()=>['#ff5a6a','#ffc53c','#4cc96a','#4aa0f0'].forEach((c,i)=>{x.lineWidth=9;x.strokeStyle=c;x.beginPath();x.arc(180,16+i*9,58,3.5,5.9);x.stroke()}));if(mk===12)mir(()=>{for(const[a,b,r]of[[140,-24,9],[176,-40,13],[204,-14,8]])star(a,b,r,'#fff3b0')});if(mk===13)mir(()=>{x.fillStyle='#ff9ab8';for(const[a,b,r]of[[150,-26,.5],[186,-12,-.4]]){x.beginPath();x.ellipse(a,b,15,8,r,0,7);x.fill()}});
  return cv}
let MT=null;function mouthTex(t,lip){if(!MT){MT=[];const[cv,x]=cvs(4,4);x.fillStyle='#fff';x.fillRect(0,0,4,4);MT[1]=cv;const[c2,y]=cvs(256,256);y.fillStyle='#fff';y.fillRect(0,0,256,256);MT[2]=c2}
  if(t)return MT[1];if(!MT[0]){const im=A.mouthImg;if(im&&im.complete&&im.naturalWidth){const[c,z]=cvs(256,256);z.drawImage(im,0,0);MT[0]=c}else{const[c,z]=cvs(4,4);z.fillStyle='#963038';z.fillRect(0,0,4,4);return c}}return MT[0]}
/* ---------- 組一張臉：回傳幾塊模型 ---------- */
function morph(k,w){const p=arr(k+'_p').slice();for(const m in w){const i=arr(`${k}_m${m}_i`);if(!i||!w[m])continue;const d=arr(`${k}_m${m}_d`),q=w[m];for(let j=0;j<i.length;j++){const o=i[j]*3;p[o]+=d[j*3]*q;p[o+1]+=d[j*3+1]*q;p[o+2]+=d[j*3+2]*q}}return p}
function params(a,X,T){X=X||{};const g=a.gd,fs=FACES[a.fs]||FACES[0],E=Object.assign({},E0,EYES[X.e!=null?X.e:a.ey]||EYES[0]),b=X.b!=null?X.b:a.br,B=BROWS[b],N=NOSES[a.ns]||NOSES[0],mo=MOUTH[X.m!=null?X.m:a.mo]||MOUTH[0];
  const sk=h2(T.sk),lum=(sk[0]+sk[1]+sk[2])/765,F=Object.assign({},E,{jaw:fs[0]-(g?.06:0),long:fs[1]-(g?.03:0)-(g&&a.fs===11?.07:0)/* 冷酷女的臉短一點 */,chinw:fs[2]*(g?.4:1),wide:fs[3]*(g?.985:1),muz:.006,chinz:.003,art:N[0],nose:N[1],bridge:N[2]+(g?0:.001),nvol:N[3],nw:N[4],ear:[g?.84:.86,.92,1.12,.62][a.ea]||.86,elf:a.ea===1,sk,sh:g?[.90,.70,.70]:[.86,.67,.65],line:lum<.45?[40,16,18]:g?[112,40,46]:[74,28,32],
    k:mo.k||0,mo,d:mo.d,B,bl:a.bl,mk:a.mk,fh:a.fh,fc:h2(T.fcol),bc:h2(T.bcol),ec:h2(T.eyec),lp:a.lp,lip:h2(T.lip),lk:Math.min(1.5,(mo.w||1)*.3+.75),neck:g?(a.fs===13?1.10:1.06):(a.fs===13?1.26:1.20)});
  /* 拉桿：50 是這款臉原本的樣子，往兩邊調 */
  F.e0=[F.eh,F.ew,F.et];F.n0={jaw:F.jaw,long:F.long,chinw:F.chinw};const Q=F.q={any:0};for(const k of FK){Q[k]=Math.max(-1,Math.min(1,((a[k]===undefined?50:a[k])-50)/50));if(Q[k])Q.any=1}
  if(Q.any){const c=(v,a,b)=>Math.max(a,Math.min(b,v)),z=1+Q.ez*(Q.ez<0?.24:.26);F.eh=c(F.eh*z*(1+Q.eo*(Q.eo<0?.36:.34)),.40,1.85);F.ew=c(F.ew*(1+(z-1)*.62)*(1+Q.eg*(Q.eg<0?.20:.22)),.70,1.42);F.et+=Q.et*.42;F.ir=c(F.ir*(1+(z-1)*.5)*(1+Q.ei*(Q.ei<0?.42:.36)),.32,1.36);
    F.jaw+=Q.fj*(Q.fj<0?.17:.27);F.jaw=c(F.jaw,-.28,.50);F.long+=Q.fl*(Q.fl<0?.20:.26);F.chinw+=Q.fn*(Q.fn<0?.40:.75);F.nose+=Q.nz*(Q.nz<0?.006:.013);F.bridge+=Q.nz*(Q.nz<0?.005:.008);F.ear*=1+Q.rz*(Q.rz<0?.40:.45);
    if(B)F.B=[B[0]*(1+Q.bw*(Q.bw<0?.62:1.3)),B[1]+Q.by*.0105,B[2]+Q.ba*.034,...[3,4,5].map(i=>B[i])]}
  F.mw=Object.assign({},E.m,mo.m||{},B&&B[3]||{});if(!mo.t&&!mo.fang)F.mw.HA_Hide=mo.m&&(mo.m.MTH_Joy>.6)?0:1;if(mo.fang){F.mw.HA_Fung1=1}if(E.hide)F.mw.EYE_Close=1;return F}
const FK=['fl','fj','fn','fz','fk','ez','eo','eg','ep','eu','et','ei','by','ba','bw','bn','bg','ni','nw','nz','ny','mw','my','mt','mc','rz','ro'];
const loopP=(p,L)=>L.map(i=>[p[i*3],p[i*3+1],p[i*3+2]]);
/* 光頭的後腦：原模型的臉只有前半邊（後面本來靠頭髮蓋住），這裡從臉皮上緣鋪到脖子後緣補一片頭皮 */
const RIM={};
function rimLoop(k,p,f){if(RIM[k])return RIM[k];const W=[],id=new Map(),E=new Map(),adj=new Map();for(let i=0;i<p.length/3;i++){const q=[0,1,2].map(j=>Math.round(p[i*3+j]*1e5)).join();if(!id.has(q))id.set(q,i);W[i]=id.get(q)}
  for(let i=0;i<f.length;i+=3)for(let j=0;j<3;j++){const a=W[f[i+j]],b=W[f[i+(j+1)%3]],e=Math.min(a,b)*65536+Math.max(a,b);E.set(e,(E.get(e)||0)+1)}
  for(const[e,n]of E)if(n===1){const a=Math.floor(e/65536),b=e%65536;for(const[x,y]of[[a,b],[b,a]]){if(!adj.has(x))adj.set(x,[]);adj.get(x).push(y)}}
  const seen=new Set();let best=[];for(const v of adj.keys()){const L=[];for(let c=v;c!==undefined&&!seen.has(c);c=adj.get(c).find(x=>!seen.has(x))){seen.add(c);L.push(c)}if(L.length>best.length)best=L}return RIM[k]=best}
/* 迴圈上從靠近 a 走到靠近 b 的兩條路，挑 score 高的那條 */
function arc(L,p,a,b,score){const at=i=>[p[i*3],p[i*3+1],p[i*3+2]],near=q=>{let k=0,d=9;L.forEach((v,i)=>{const e=V.len(V.sub(at(v),q));if(e<d){d=e;k=i}});return k},i=near(a),j=near(b),n=L.length,walk=s=>{const o=[L[i]];for(let k=i;k!==j;){k=(k+s+n)%n;o.push(L[k])}return o},av=o=>o.reduce((t,v)=>t+score(at(v)),0)/o.length,x=walk(1),y=walk(-1);return av(x)>av(y)?x:y}
function scalp(F,g,face,nk,nn){const ne=arr('ne_p'),end=s=>{let k=0,d=9;for(let i=0;i<ne.length;i+=3){const e=Math.hypot(ne[i]-s*.088,ne[i+1]-.019,ne[i+2]+.026);if(e<d){d=e;k=i}}return[nk[k],nk[k+1],nk[k+2]]},a=end(1),b=end(-1);
  const line=(ids,p,n)=>{const P=ids.map(i=>[p[i*3],p[i*3+1],p[i*3+2]]),N=ids.map(i=>[n[i*3],n[i*3+1],n[i*3+2]]),d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+V.len(V.sub(P[i],P[i-1])));const t=d.map(v=>v/d[d.length-1]);return{t,at(u){let i=0;while(i<t.length-2&&t[i+1]<u)i++;const k=Math.max(0,Math.min(1,(u-t[i])/((t[i+1]-t[i])||1)));return[V.mix(P[i],P[i+1],k),V.mix(N[i],N[i+1],k)]}}};
  const A0=line(arc(rimLoop('fa',face.p,face.f),face.p,a,b,q=>q[1]),face.p,face.n),B0=line(arc(rimLoop('ne',ne,arr('ne_f')),nk,a,b,q=>-q[2]),nk,nn);
  const U=[...A0.t,...B0.t].sort((x,y)=>x-y).filter((v,i,o)=>!i||v-o[i-1]>1e-4),M=14,R=M+1,C=g(new Float32Array([0,.038,-.018])),E=[.097*F.wide,.112,.112],p=new Float32Array(U.length*R*3),n=new Float32Array(p.length),f=[];
  U.forEach((u,i)=>{const[qa,na]=A0.at(u),[qb,nb]=B0.at(u),da=V.sub(qa,C),db=V.sub(qb,C),ra=V.len(da),rb=V.len(db),x=V.nz(da),y=V.nz(db),th=Math.acos(Math.max(-1,Math.min(1,V.dot(x,y))));
    for(let j=0;j<R;j++){const v=j/M,d=th<1e-3?x:V.nz([0,1,2].map(k=>x[k]*Math.sin((1-v)*th)+y[k]*Math.sin(v*th))),re=1/Math.hypot(d[0]/E[0],d[1]/E[1],d[2]/E[2]),w=Math.sin(Math.PI*v)*Math.min(1,Math.sin(Math.PI*u)*2),r=(ra+(rb-ra)*v)*(1-w)+re*w,o=(i*R+j)*3;
      let m=V.nz([d[0]/E[0]**2,d[1]/E[1]**2,d[2]/E[2]**2]);m=V.mix(na,m,ss(0,.3,v));m=V.nz(V.mix(nb,m,ss(0,.3,1-v)));for(let k=0;k<3;k++){p[o+k]=j===0?qa[k]:j===M?qb[k]:C[k]+d[k]*r;n[o+k]=m[k]}}});
  for(let i=0;i<U.length-1;i++)for(let j=0;j<M;j++){const q=i*R+j,s=q+R;f.push(q,s,s+1,q,s+1,q+1)}
  /* 面要朝外，外框線才會畫在對的那一側 */
  {const at=i=>[p[i*3],p[i*3+1],p[i*3+2]],t=(Math.floor(U.length/2)*R+M/2)*6/6|0,q=at(t),nm=V.cr(V.sub(at(t+R),q),V.sub(at(t+R+1),q));if(V.dot(nm,V.sub(q,C))<0)for(let i=0;i<f.length;i+=3){const x=f[i+1];f[i+1]=f[i+2];f[i+2]=x}}
  const c=new Uint8Array(p.length/3*4);for(let i=0;i<c.length;i+=4)c.set([...F.sk,255],i);return{p,n,c,f:new Uint16Array(f)}}
function build(a,X,T){const F=params(a,X,T),g0=shaper(F),g=rounder(F,g0),out=[],add=(m,o)=>out.push({m,o:Object.assign({bone:4},o)});
  /* 臉皮 */
  let face;
  {let p=g(morph('fa',F.mw));const f=arr('fa_f'),n=normals(p,f,A.weldF);A.weldF=n.W;const m=n.length/3;
    /* 嘴邊的法線修平，嘴角才不會有髒陰影 */
    for(let i=0;i<m;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],q=Math.exp(-((x/.05)**4)-(((y-1.392)/.026)**4))*ss(.03,.05,z);if(q>.01){let a=n[i*3]*(1-q)+x*9*q,b=n[i*3+1]*(1-q)+.02*q,c=n[i*3+2]*(1-q)+.9*q;const l=Math.hypot(a,b,c);n[i*3]=a/l;n[i*3+1]=b/l;n[i*3+2]=c/l}}
    add(face=subdiv('fa',p,n,arr('fa_u'),f),{shade:F.sh,olc:[.38,.22,.2],thr:.40,nose:.024,tx:()=>faceTex(F)});
    const LN=F.line,mw=(.0011+.0007*(F.mo.w||1))*(a.gd?.9:1);
    for(const L of window.AVD3.H.loops){let P=loopP(p,L),cx=0,cy=0;P.forEach(q=>{cx+=q[0]/P.length});let i0=0;P.forEach((q,i)=>{if(q[0]<P[i0][0])i0=i});P=P.slice(i0).concat(P.slice(0,i0));let j=0;P.forEach((q,i)=>{if(q[0]>P[j][0])j=i});let U=P.slice(0,j+1),D=P.slice(j).concat([P[0]]).reverse();const av=Q=>Q.reduce((s,q)=>s+q[1],0)/Q.length;if(av(U)<av(D))[U,D]=[D,U];
      const bell=t=>Math.sin(Math.PI*t);let y0=9,y1=-9;P.forEach(q=>{y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])});
      if(Math.abs(cx)<.01){if(F.d)continue;const op=y1-y0>.004,LU=dense(U,40),LD=dense(D,40);
        const lt=1+F.q.mt*(F.q.mt<0?.7:.8);if(a.lp>0||F.mo.lip||F.q.mt>.05){const c=a.lp>0||F.mo.lip?F.lip:F.sk.map((v,i)=>v*.72+[206,96,98][i]*.28);if(op){add(ribbon(LU,t=>.0052*lt*bell(t)**.6,c,.0006,t=>.0022*lt*bell(t)),FLAT);add(ribbon(LD,t=>.0062*lt*bell(t)**.6,c,.0006,t=>-.0026*lt*bell(t)),FLAT)}else{add(ribbon(LU,t=>(.0044+(Math.abs(t-.5)<.08?-.0008:0))*lt*bell(t)**.7,c,.0006,t=>.0018*lt*bell(t)),FLAT);add(ribbon(LU,t=>.0054*lt*bell(t)**.7,c.map(v=>Math.min(255,v*1.08+6)),.0005,t=>-.0024*lt*bell(t)),FLAT)}}
        add(ribbon(LU,t=>mw*(.55+.55*bell(t)),LN,.0010),FLAT);if(op)add(ribbon(LD,t=>mw*(.75-.35*bell(t)),LN,.0010),FLAT);
        if(F.mo.t===2&&op){const Z=[];for(let i=0;i<=16;i++){const t=i/16,q=Math.round(t*39),u=LU[q],d=LD[q];Z.push(V.add(V.mix(u,d,i%2?.75:.25),[0,0,.0012]))}add(ribbon(Z,()=>.0011,LN,0),FLAT)}
        if(F.mo.t===1&&op){const Z=[];for(let i=3;i<=36;i++)Z.push(V.add(V.mix(LU[i],LD[i],.55),[0,0,.0008]));add(ribbon(Z,()=>.0006,[190,186,200],0),FLAT)}
        if(F.mo.tg){const m=LD[20],P2=[];for(let i=0;i<=14;i++)P2.push([m[0]+.002,m[1]+.004-.019*i/14,m[2]+.003+.004*Math.sin(i/14*2)]);add(ribbon(P2,t=>.0195*Math.sqrt(Math.max(0,1-Math.max(0,(t-.45)/.55)**2)),[150,40,54],.0004),FLAT);add(ribbon(P2,t=>.0165*Math.sqrt(Math.max(0,1-Math.max(0,(t-.45)/.49)**2)),[240,120,124],.0010),FLAT)}
      }else if(!F.hide&&!(F.mw.EYE_Joy>.8)){const s=cx<0;add(ribbon(dense(D,30),t=>{t=s?t:1-t;return .00125*F.low*(1-ss(.1,.75,t))+.0004*F.low},[70,38,42],.0009),FLAT)}}}
  /* 口腔 */
  if(!F.d)add({p:g(morph('mo',F.mw)),n:new Float32Array(arr('mo_p').length).fill(.57),uv:arr('mo_u'),f:arr('mo_f')},Object.assign({tx:mouthTex(F.mo.t)},FLAT));
  if(!F.hide){
    {const p=g(morph('wh',F.mw)),n=p.length/3,c=new Uint8Array(n*4),top=1.444+.011*F.eh;for(let i=0;i<n;i++){const t=ss(top-.004,top+.001,p[i*3+1]);c[i*4]=c[i*4+1]=255-51*t;c[i*4+2]=255-26*t;c[i*4+3]=255}add({p,n:new Float32Array(p.length).fill(.57),c,f:arr('wh_f')},FLAT)}
    {const p=g(morph('ir',F.mw)),n=p.length/3,uv=new Float32Array(n*2),s=[[0,0,0],[0,0,0]],U=arr('ir_u');for(let i=0;i<n;i++){const q=s[p[i*3]>0?1:0];q[0]+=U[i*2];q[1]+=U[i*2+1];q[2]++}const rx=F.ir*.104,ry=F.ir*F.ia*.236,spc=F.sp?1.12:1;for(let i=0;i<n;i++){const q=s[p[i*3]>0?1:0];uv[i*2]=.5+(U[i*2]-q[0]/q[2])/rx*(104/256)/spc;uv[i*2+1]=.5+(U[i*2+1]-q[1]/q[2])/(F.sp?F.ir*.236:ry)*(104/256)/spc;p[i*3+2]+=.0003}add({p,n:new Float32Array(p.length).fill(.57),uv,f:arr('ir_f')},Object.assign({tx:()=>irisTex(F.ec,F),blend:1},FLAT))}
    {const w=morph('la',F.mw),n=w.length/3,p=g(w);/* 睫毛加粗：往上長 */if(F.la!==1){const b=arr('la_p');for(let i=0;i<n;i++){const up=ss(.004,.022,b[i*3+1]);p[i*3+1]+=(F.la-1)*.0028*up;if(F.lash)p[i*3]+=(p[i*3]<0?-1:1)*.004*up*ss(.05,.066,Math.abs(b[i*3]))}}for(let i=0;i<n;i++)p[i*3+2]+=.0006;const c=new Uint8Array(n*4);for(let i=0;i<n;i++)c.set([26,16,24,255],i*4);add({p,n:new Float32Array(p.length).fill(.57),c,f:arr('la_f')},FLAT)}}
  /* 豆豆眼、叉叉眼：眼皮蓋起來，直接畫在上面 */
  if(F.hide)for(const s of[-1,1]){const at=(a,b)=>{const q=g(new Float32Array([s*(.0425+a),EY-.004+b,.0605-Math.abs(a)*.25]));return[q[0],q[1],q[2]+.004]};
    if(F.sp==='x')for(const k of[-1,1])add(ribbon([at(-.010,-.010*k),at(0,0),at(.010,.010*k)],()=>.0034,[42,26,32],.001),FLAT);else{const P=[];for(let i=0;i<=16;i++)P.push(at(0,-.0105+.021*i/16));add(ribbon(P,t=>.0155*Math.sqrt(Math.max(0,1-(2*t-1)**2))+1e-5,[42,26,32],.0005),FLAT);const Q=[];for(let i=0;i<=8;i++)Q.push(at(-.002*s,.003+.005*i/8));add(ribbon(Q,t=>.005*Math.sqrt(Math.max(0,1-(2*t-1)**2))+1e-5,[255,255,255],.0015),FLAT)}}
  /* 眉毛 */
  if(F.B){const B=F.B,w=morph('br',F.mw),n=w.length/3,c=new Uint8Array(n*4);for(const s of[-1,1]){const I=[];for(let i=0;i<n;i++)if((w[i*3]<0?-1:1)===s)I.push(i);let x0=9,x1=-9;I.forEach(i=>{const x=Math.abs(w[i*3]);x0=Math.min(x0,x);x1=Math.max(x1,x)});
        const mid=fit(I.map(i=>Math.abs(w[i*3])),I.map(i=>w[i*3+1]));for(const i of I){const x=Math.abs(w[i*3]),m=mid(x),t=(x-x0)/(x1-x0);let y=m+(w[i*3+1]-m)*B[0]*(1.15-.5*t)+B[1]+B[2]*(t-.4);if(B[4]===1&&s>0)y+=.008*Math.sin(Math.PI*Math.min(1,t*1.1));w[i*3+1]=y;w[i*3+2]+=.0012;if(F.q.bn||F.q.bg)w[i*3]=s*((x0+x1)/2+(x-(x0+x1)/2)*(1+F.q.bn*(F.q.bn<0?.55:.40))+F.q.bg*.0100);if(B[5])w[i*3]=s*((x0+x1)/2+(x-(x0+x1)/2)*B[5]);if(B[4]===2)w[i*3]=s*(x0*.05+(x-x0)*(x1-x0*.05)/(x1-x0))}}
    const p=g(w);for(let i=0;i<n;i++)c.set([F.bc[0],F.bc[1],F.bc[2],255],i*4);add({p,n:new Float32Array(p.length).fill(.57),c,f:arr('br_f')},Object.assign({bias:.001},FLAT))}
  /* 脖子（跟著頭） */
  {const p=g(arr('ne_p')),n=p.length/3;/* 脖子下半段不跟著臉型變細變長，才會好好接到衣領裡 */if(F.q.any){const F0=Object.assign({},F,F.n0,{q:Object.fromEntries([['any',0],...FK.map(k=>[k,0])])}),p0=shaper(F0)(arr('ne_p'));for(let i=0;i<n;i++){const k=ss(-.092,-.045,arr('ne_p')[i*3+1]);for(let c=0;c<3;c++)p[i*3+c]=p0[i*3+c]+(p[i*3+c]-p0[i*3+c])*k}}for(let i=0;i<n;i++){const k=1+(F.neck-1)*(1-ss(1.345,1.40,p[i*3+1]));p[i*3]*=k;p[i*3+2]=-.022+(p[i*3+2]+.022)*k}const N=normals(p,arr('ne_f'));let ym=9;for(let i=0;i<n;i++)ym=Math.min(ym,p[i*3+1]);let w=0,z0=9,z1=-9;for(let i=0;i<n;i++)if(p[i*3+1]<ym+.0098){w=Math.max(w,Math.abs(p[i*3]));z0=Math.min(z0,p[i*3+2]);z1=Math.max(z1,p[i*3+2])}
    out.neck={ym,w,z0,z1};const c=new Uint8Array(n*4);for(let i=0;i<n;i++)c.set([...F.sk,255],i*4);add({p,n:N,c,f:arr('ne_f')},{shade:F.sh,olc:[.38,.22,.2],thr:.40});out.skull={m:scalp(F,g,face,p,N),o:{bone:4,nocast:1,shade:F.sh,olc:[.38,.22,.2],thr:.40}}}
  /* 給眼鏡、耳環用的位置 */
  {const e=g(new Float32Array([.0425,EY-.004,.0605]));out.eye=[e[0],e[1],e[2]];const b=arr('fa_p');let k=0,y=9;for(let i=0;i<b.length;i+=3)if(b[i]>.088&&b[i+2]>-.07&&b[i+2]<-.01&&b[i+1]<y){y=b[i+1];k=i}const q=g(b.slice(k,k+3));out.ear=[q[0],q[1]+.006,q[2]]}
  out.F=F;return out}
/* 三次曲線擬合（眉毛中線） */
function fit(X,Y){const N=4,A_=Array.from({length:N},()=>new Array(N+1).fill(0)),m=X.reduce((a,b)=>a+b,0)/X.length;for(let k=0;k<X.length;k++){const x=(X[k]-m)*50,q=[1,x,x*x,x*x*x];for(let i=0;i<N;i++){for(let j=0;j<N;j++)A_[i][j]+=q[i]*q[j];A_[i][N]+=q[i]*Y[k]}}
  for(let i=0;i<N;i++){let p=i;for(let r=i+1;r<N;r++)if(Math.abs(A_[r][i])>Math.abs(A_[p][i]))p=r;[A_[i],A_[p]]=[A_[p],A_[i]];for(let r=0;r<N;r++)if(r!==i){const k=A_[r][i]/(A_[i][i]||1e-9);for(let c=i;c<=N;c++)A_[r][c]-=k*A_[i][c]}}const c=A_.map((r,i)=>r[N]/(r[i]||1e-9));return x=>{x=(x-m)*50;return c[0]+x*(c[1]+x*(c[2]+x*c[3]))}}
/* 把臉上的點（鼻尖高度附近為 0）推到捏過之後的位置 */
function at(a,T,P){const F=params(a,{},T);return rounder(F,shaper(F))(new Float32Array(P.flat()))}
A.face={FK,at,build,params,EYES,BROWS,NOSES,MOUTH,FACES};
})();
