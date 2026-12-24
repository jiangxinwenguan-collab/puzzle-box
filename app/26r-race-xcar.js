/* ===== 擬真跑車（原創外型）XC =====
   XC.make(款式,車色,副色,改裝等級) → {b 車身, g 玻璃}；XC.wheel(色)；車頭朝 +z，長約 4.2、寬 1.9、高約 1.2，輪心見 XC.WP */
const XC=(()=>{const {V,M,mb,rgb,lerp,sm,TAU}=RK;
const WR=.34,WP=[[.82,1.3,1],[-.82,1.3,1],[.84,-1.26,0],[-.84,-1.26,0]];
/* 沿車長取值：K=[[z,值],...] 平滑內插 */
const kf=(K,z)=>{if(z>=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(z>=K[i][0]){const a=K[i-1],b=K[i];return lerp(b[1],a[1],sm(b[0],a[0],z))}return K[K.length-1][1]};
/* 網格曲面：頂點法線只跟夾角小的鄰面平均，所以圓的地方圓、折線還是利的 */
function grid(P,emit){const n=P.length,m=P[0].length,F=[];for(let i=0;i<n-1;i++){F.push([]);for(let j=0;j<m-1;j++){const a=P[i][j],b=P[i+1][j],c=P[i+1][j+1],d=P[i][j+1],q=V.cross(V.sub(c,a),V.sub(d,b)),l=Math.hypot(...q);F[i].push(l>1e-7?V.mul(q,1/l):null)}}
  const nv=(i,j,f)=>{let s=[0,0,0];for(const [a,b] of[[i-1,j-1],[i,j-1],[i-1,j],[i,j]]){const q=F[a]&&F[a][b];if(q&&V.dot(q,f)>.8)s=V.add(s,q)}return Math.hypot(...s)>1e-6?V.nrm(s):f};
  for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const f=F[i][j];if(!f)continue;const e=emit(i,j);if(!e)continue;const [B,mt,col]=e;B.mat(mt);const C=rgb(col),I=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];for(const k of[0,1,2,0,2,3]){const [a,b]=I[k];B.v(P[a][b],nv(a,b,f),C)}}}
/* 六種車型：zf 擋風玻璃前緣、r0 r1 車頂前後、zr 後窗下緣、H 車高、hood 引擎蓋、deck 車尾、wing 尾翼 */
const ST=[
 {zf:.72,r0:0,r1:-.5,zr:-1.5,H:1.2,hood:.74,deck:.86,wing:1,str:1},
 {zf:1,r0:.18,r1:-.35,zr:-1.7,H:1.1,hood:.66,deck:.88,wing:3,str:0},
 {zf:.85,r0:.2,r1:-.95,zr:-1.75,H:1.34,hood:.82,deck:.84,wing:0,str:2},
 {zf:.8,r0:.12,r1:-1.2,zr:-1.86,H:1.32,hood:.8,deck:.82,wing:2,str:1,scoop:1},
 {zf:.5,r0:-.2,r1:-.75,zr:-1.6,H:1.2,hood:.77,deck:.85,wing:1,str:2,vent:1},
 {zf:.95,r0:.12,r1:-.4,zr:-1.65,H:1.12,hood:.68,deck:.9,wing:3,str:1,scoop:1}];
function make(k,c,c2,up=0){const S=ST[k]||ST[0],B=mb(),G=mb(),BL='#14161c',GR='#2a2e38',dk=shade(c,-.32);
  const W=z=>kf([[2.1,.66],[1.92,.82],[1.6,.92],[1.3,.955],[.7,.915],[0,.9],[-.6,.925],[-1.26,.97],[-1.8,.93],[-2.05,.84],[-2.12,.74]],z),y0=z=>kf([[2.1,.3],[1.95,.2],[1.6,.17],[-1.7,.18],[-2,.26],[-2.12,.34]],z),
    ys=z=>kf([[2.1,.5],[1.95,.58],[1.62,.69],[1.3,.775],[.75,.74],[0,.75],[-.7,.79],[-1.26,.83],[-1.85,.82],[-2.12,.74]],z),yt=z=>kf([[2.1,.52],[1.95,.6],[1.5,S.hood-.06],[.9,S.hood],[S.zf-.1,S.hood+.02],[S.zr+.1,S.deck-.02],[-1.95,S.deck],[-2.12,S.deck-.1]],z);
  const arch=(y,z,j)=>{for(const q of[1.3,-1.26]){const d=Math.abs(z-q),R=.41;if(d<R)y=Math.max(y,WR+Math.sqrt(R*R-d*d)*.98+j*.012)}return y};
  const half=z=>{const w=W(z),a=y0(z),b=ys(z),t=yt(z),h=b-a;return[[w*.95,a],[w*.985,a+h*.16],[w*.965,a+h*.42],[w,a+h*.7],[w*.985,a+h*.88],[w*.93,b],[w*.8,lerp(b,t,.3)],[w*.62,lerp(b,t,.72)],[w*.34,lerp(b,t,.95)],[w*.12,t+.004],[0,t+.006]].map(([x,y],j)=>[x,j<6?arch(y,z,j):y,z])};
  const Z=[];for(let z=2.1;z>-2.121;z-=.07)Z.push(z);Z.push(-2.12);const full=z=>{const h=half(z);return h.concat(h.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]]))};
  const P=Z.map(full),J=P[0].length;
  grid(P,(i,j)=>{const jj=j<10?j:J-2-j,z=(Z[i]+Z[i+1])/2;if(jj===0)return[B,0,BL];if(z<S.zf-.1&&z>S.zr+.1&&jj>=6)return[B,0,'#17191f'];if(S.str===1&&jj===8)return[B,7,c2];if(S.str===2&&jj===9)return[B,7,c2];if(jj===2&&z<.9&&z>-.85)return[B,7,dk];return[B,7,c]});
  /* 前後封口 */for(const [z,s] of[[2.1,1],[-2.12,-1]]){const p=full(z),cn=[0,.42,z+s*.02];B.mat(7);for(let j=0;j<p.length-1;j++)s>0?B.tri(cn,p[j],p[j+1],c,[0,0,1]):B.tri(cn,p[j+1],p[j],c,[0,0,-1]);s>0?B.tri(cn,p[p.length-1],p[0],BL,[0,0,1]):B.tri(cn,p[0],p[p.length-1],BL,[0,0,-1])}
  B.mat(0).box(0,.4,0,1.14,.44,3.9,'#0c0d12');/* 車底 */
  /* 車艙：玻璃、車頂、柱子 */const by=z=>Math.min(ys(z),yt(z))+.0,gw=z=>W(z)*kf([[S.zf,.84],[S.r0,.86],[S.r1,.86],[S.zr,.74]],z),ry=z=>kf([[S.zf,yt(S.zf)+.005],[lerp(S.zf,S.r0,.5),lerp(yt(S.zf),S.H,.6)],[S.r0,S.H],[S.r1,S.H-.01],[lerp(S.r1,S.zr,.5),lerp(S.deck,S.H,.62)],[S.zr,yt(S.zr)+.005]],z),rw=z=>kf([[S.zf,.75],[S.r0,.6],[S.r1,.58],[S.zr,.6]],z);
  const ch=z=>{const a=gw(z),b=by(z)-.01,t=Math.max(ry(z),b+.012),r=Math.min(rw(z),a-.02),h=t-b;return[[a,b],[lerp(a,r,.42),b+h*.5],[lerp(a,r,.86),b+h*.86],[r*.9,b+h*.96],[r*.55,t],[0,t+.012]].map(([x,y])=>[x,y,z])};
  const Y=[];for(let q=0;q<=34;q++)Y.push(lerp(S.zf,S.zr,q/34));const Q=Y.map(z=>{const h=ch(z);return h.concat(h.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]]))}),mB=lerp(S.r0,S.r1,.62);
  grid(Q,(i,j)=>{const jj=j<5?j:9-j,z=(Y[i]+Y[i+1])/2,roof=z<S.r0+.02&&z>S.r1-.02;if(jj===2)return[B,7,c];if(jj>2)return roof?[B,7,S.str===1&&jj===4?c2:k===5||k===1?BL:c]:[G,10,'#1a2630'];if(Math.abs(z-mB)<.05)return[B,0,BL];if(z<lerp(S.r1,S.zr,.42)&&!(k===2||k===3))return[B,7,c];return[G,10,'#1a2630']});
  /* 內裝：座椅、儀表、方向盤（車手坐左邊） */const sy=S.H-.52;for(const s of[-1,1])B.mat(0).box(s*.33,sy+.06,-.42,.42,.62,.14,'#2a2c36',.82,.8,0,-.08).box(s*.33,sy+.41,-.5,.22,.14,.1,'#343844').box(s*.33,sy+.1,-.33,.05,.5,.04,c2);B.box(0,.76,S.zf-.38,1.2,.1,.3,'#20232c');B.torus(.33,.84,.16,.15,.022,'#101116','z',16,5);
  /* 車頭：進氣口、頭燈、下擾流 */B.mat(0).box(0,.36,2.07,.95,.17,.1,BL,.92).box(0,.36,2.11,.9,.02,.05,'#4a5060');[-1,1].forEach(s=>B.box(s*.62,.36,1.99,.2,.16,.12,BL));B.box(0,.185,1.82,1.36,.03,.56,BL,.96,.96);
  [-1,1].forEach(s=>{B.at(M.ch(M.T(s*.62,.575,1.9),M.R([0,1,0],s*.5),M.R([1,0,0],-.42)));B.mat(0).box(0,0,0,.36,.1,.2,'#0e1016');B.mat(4).box(-.09,.012,.095,.09,.05,.03,'#f4fbff').box(.05,.012,.095,.09,.05,.03,'#f4fbff').box(0,.052,.08,.34,.014,.06,'#d8f2ff');B.id()});
  /* 側面：車門線、把手、後視鏡、側裙、進氣孔 */[-1,1].forEach(s=>{for(const z of[.62,-.52])B.mat(0).box(s*(W(z)-.012),.53,z,.03,.4,.014,'#0c0d12');B.box(s*.925,.66,-.36,.03,.03,.16,shade(c,.2));B.mat(7).box(s*(W(S.zf-.25)*.9+.06),.83,S.zf-.3,.16,.03,.05,BL).ball(s*(W(S.zf-.25)*.9+.17),.87,S.zf-.31,.1,.065,.06,c,10);B.mat(4).box(s*(W(S.zf-.25)*.9+.17),.87,S.zf-.365,.13,.075,.01,'#a8c4d8');B.mat(0).box(s*.93,.17,-.02,.07,.07,1.6,BL).box(s*.92,.62,-.76,.06,.13,.16,BL);B.mat(4).box(s*.955,.6,1.72,.02,.03,.1,'#ff9a2a')});
  /* 車尾：貫穿尾燈、牌照、分流器、排氣管 */B.mat(0).box(0,.655,-2.12,1.34,.13,.05,'#0e1016');B.mat(4).box(0,.67,-2.148,1.26,.022,.02,'#ff2a30');[-1,1].forEach(s=>B.box(s*.5,.64,-2.146,.26,.06,.02,'#ff3a3a'));B.mat(0).box(0,.5,-2.14,.42,.12,.02,'#f4f4f0').box(0,.5,-2.152,.3,.05,.01,'#2a3458').box(0,.31,-2.02,1.36,.19,.24,BL);for(let i=-3;i<=3;i++)B.box(i*.17,.25,-2.14,.018,.15,.16,'#3a3e4a');
  B.mat(7);const ex=up>=2?[-.56,-.4,.4,.56]:[-.5,.5];ex.forEach(x=>{B.cyl(x,.33,-2.14,.065,.14,'#d8dee8','z',undefined,14).mat(0).cyl(x,.33,-2.216,.05,.006,'#0a0a0e','z',undefined,12).mat(7)});
  if(S.scoop)B.mat(0).box(0,S.hood+.035,1.05,.44,.07,.34,BL,.8,.8).mat(7).box(0,S.hood+.07,1,.46,.02,.36,c);if(S.vent||up>=1)[-1,1].forEach(s=>{for(let i=0;i<4;i++)B.mat(0).box(s*.36,S.hood+.004-i*.012,.98+i*.09,.22,.02,.035,BL)});
  B.mat(0);[-1,1].forEach(s=>B.at(M.ch(M.T(s*.2,yt(S.zf)+.025,S.zf+.0),M.R([0,1,0],s>0?.2:.2))).box(0,0,0,.42,.012,.016,BL).id());/* 雨刷 */
  if(S.wing===1||up===1&&!S.wing)B.mat(7).box(0,S.deck+.05,-1.98,1.5,.045,.22,c,.96,.7,0,-.03).mat(0).box(0,S.deck+.02,-1.98,1.4,.03,.18,BL);
  else if(S.wing===2)B.mat(7).box(0,S.H+.03,S.r1-.24,1.2,.045,.38,c,.95,.8).mat(0).box(0,S.H-.005,S.r1-.2,1.1,.03,.3,BL);
  if(S.wing===3||up>=2){const y=S.deck+.3+up*.02;B.mat(0);[-1,1].forEach(s=>B.box(s*.46,S.deck+.13,-1.82,.035,.36,.16,BL,1,.8,0,-.04).box(s*.84,y+.02,-1.92,.025,.2,.36,BL));B.mat(7).box(0,y,-1.92,1.66,.04,.32,k===5?c2:BL).box(0,y+.045,-2.05,1.66,.03,.1,c2)}
  if(up>=3){B.mat(4);[-1,1].forEach(s=>B.box(s*.9,.12,-.02,.04,.03,1.6,'#6ae8ff'))}
  if(k===5){B.mat(7);[-1,1].forEach(s=>B.box(s*.945,.36,-.05,.03,.035,1.5,c2))}
  /* 車門號碼圈 */[-1,1].forEach(s=>B.mat(0).cyl(s*.905,.55,.12,.16,.02,'#ffffff','x',undefined,20).cyl(s*.917,.55,.12,.1,.012,c,'x',undefined,16).cyl(s*.924,.55,.12,.07,.012,'#ffffff','x',undefined,14));
  return{b:B,g:G,H:S.H}}
function wheel(c){const B=mb();B.mat(0).lathe(0,0,0,[],'#000000');B.at(M.R([0,0,1],-Math.PI/2));B.lathe(0,0,0,[[.235,-.13],[.3,-.135],[.33,-.11],[WR,-.07],[WR,.07],[.33,.11],[.3,.135],[.235,.13]],'#1b1c21',26);for(const y of[-.045,0,.045])B.lathe(0,y,0,[[WR+.001,-.006],[WR+.001,.006]],'#0c0c10',26);B.id();
  for(const s of[-1,1]){B.mat(7).torus(s*.115,0,0,.235,.02,'#e4e8f0','x',26,6);B.mat(0).cyl(s*.03,0,0,.225,.02,'#15161b','x',undefined,22);B.mat(7).cyl(s*.06,0,0,.17,.015,'#9aa0ac','x',undefined,20).cyl(s*.12,0,0,.05,.03,c,'x',undefined,12);for(let i=0;i<10;i++){const a=i/10*TAU+(i%2?.13:-.13);B.at(M.ch(M.T(s*.105,0,0),M.R([1,0,0],a)));B.box(0,.135,0,.028,.21,.032,'#c4cad6',1,.8);B.id()}}return B}
/* 坐在駕駛座上的車手：頭和肩膀高過車窗下緣 */
const seat=(v,m,dm,H,o,lean=0,look=0)=>v.draw(dm,M.ch(m,M.T(.33,H-.88,-.28),M.S(.43),M.R([0,0,1],lean),M.R([0,1,0],look)),o);
return{make,wheel,seat,WR,WP,ST}})();
