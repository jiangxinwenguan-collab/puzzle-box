/* ===== 動漫立體人偶（九之三）：裁縫工具。常見的衣型寫成一行就能用，cos/ 的每套衣服只剩配色、紋樣和特色零件 =====
   c＝tl(g)：{g,m 男,J 關節,ny 脖子高,hy 髖高,H 身形外殼,O 零件清單,BI 骨頭}。所有長度是公尺，y 往上，腳底約 -.86 */
(()=>{
const C=window.AV3_.costume,K0=C.KIT,{A,V,M,Tex,P,circ,poly,curl,flower,leafP,starP,hull,sheet,folds,knife,skirt,band,bodice,sleeve,mantle,ribbon,mix,cl,ss,Z,D,TAU,torso,armX,armCut,S_,stand,Kit,flat,part,tx,plain,rgb1,G,GL,SK,one,smooth2}=K0;
const tl=(g)=>{const J=window.AVD3.H.j[g];return{g,m:g==='m',J,ny:J.neck[1],hy:J.hip[1],H:hull(g),O:[],BI:A.body.BI}};
/* ---------- 紋樣 ---------- */
/* 錯位排列 */
const rep=(T,w,h,dx,dy,fn,o={})=>{let j=0;for(let y=o.y||dy/2;y<h;y+=dy,j++)for(let x=(j%2)*dx/2,i=0;x<w+1;x+=dx,i++)T.at(x,y,0,1,t=>fn(t,i,j))};
/* 橫向一圈的花邊：y～y+h，底色 bg，上下兩條線（gold 金線或色線），中間每 dx 放一個 */
const trim=(T,w,y,h,bg,dx,fn,o={})=>{if(bg)T.rect(0,y,w,h,bg,{s:o.s});for(const e of[y,y+h]){const d=P(`M0 ${e}H${w}`);o.line?T.line(d,o.lw||7,o.line,{h:.7}):T.gold(d,o.lw||7,o.gold||G)}if(fn)for(let x=dx/2,i=0;x<w;x+=dx,i++)T.at(x,y+h/2,0,1,t=>fn(t,i))};
const vtrim=(T,x,w,h,bg,dy,fn,o={})=>{if(bg)T.rect(x,0,w,h,bg,{s:o.s});for(const e of[x,x+w]){const d=P(`M${e} 0V${h}`);o.line?T.line(d,o.lw||7,o.line,{h:.7}):T.gold(d,o.lw||7,o.gold||G)}if(fn)for(let y=dy/2,i=0;y<h;y+=dy,i++)T.at(x+w/2,y,90,1,t=>fn(t,i))};
/* 沒有金線的繡花（稀有度普通、稀有用）：五瓣小花、枝條 */
const bud=(t,r,a,b,n=5)=>{for(let i=0;i<n;i++)t.at(0,0,i*360/n,1,q=>q.fill(P(`M0 0C${r*.62} ${-r*.35} ${r*.5} ${-r*1.05} 0 ${-r}C${-r*.5} ${-r*1.05} ${-r*.62} ${-r*.35} 0 0Z`),a,{h:.62}));t.fill(circ(r*.22),b,{h:.75})};
const sprig=(t,l,col,a,b,o={})=>{t.line(P(`M0 0C${l*.22} ${-l*.3} ${-l*.16} ${-l*.6} ${l*.06} ${-l}`),l*.022,col,{h:.6});[[.22,.05,70],[.42,.05,-60],[.60,-.02,60],[.78,0,-50]].forEach(([y,x,r])=>t.at(l*x,-l*y,r,1,q=>q.fill(leafP(l*.24,l*.055),col,{h:.58})));t.at(l*.06,-l,0,1,q=>bud(q,l*(o.r||.17),a,b,o.n||5));if(!o.single)for(const[x,y,s]of[[.20,-.62,.7],[-.18,-.40,.6]])t.at(l*x,l*y,20,s,q=>bud(q,l*(o.r||.17),a,b,o.n||5))};
/* 回紋 */
const fret=(t,s,w,col,met)=>{const d=P(`M${-s} ${s*.7}V${-s*.7}H${s*.7}V${s*.35}H${-s*.35}V${-s*.12}H${s*.2}`);met?t.gold(d,w,col):t.line(d,w,col,{h:.65})};
/* ---------- 衣型 ---------- */
/* 上身底衣。paint(T,side,J)：side(0 前/1 後, t=>…) 用公尺座標；v 是領口挖多深、vw 多寬、back 背後挖多深；cutArm 外面有大袖時截掉袖子 */
const top=(c,o)=>{const tb=torso(c.g,o.col,o.sheen||.4,(T,side,J)=>{T.grad(o.grad||[[0,o.col],[1,o.col]]);T.weave();if(o.paint)o.paint(T,side,J)});if(o.arm)armCut(tb,c.m);const w=o.vw||.066;
  if(o.v)tb.T.at(768,tb.kd[1]*1600,0,[1536,-1600],t=>t.cut(o.sq?P(`M${-w} ${c.ny+.1}V${c.ny-o.v}H${w}V${c.ny+.1}Z`):o.round?P(`M${-w} ${c.ny+.1}V${c.ny-o.v*.45}C${-w} ${c.ny-o.v*1.15} ${w} ${c.ny-o.v*1.15} ${w} ${c.ny-o.v*.45}V${c.ny+.1}Z`):P(`M${-w*1.12} ${c.ny+.08}L${-w} ${c.ny-.02}L0 ${c.ny-o.v}L${w} ${c.ny-.02}L${w*1.12} ${c.ny+.08}Z`)));
  (c.O.wear=c.O.wear||[]).push([o.shape||'t_long',{fat:()=>o.fat||.004,fk:'T'+(o.id||o.col)+(o.v||0)+(o.arm?1:0),arm:1,...(o.arm||o.v?{keep:(x,y,z)=>(o.arm&&Math.abs(x)>armX(c.m)-.02)||(o.v&&z>-.02&&y>c.ny-o.v-.09&&Math.abs(x)<w+.036)}:{})},{T:tb,sat:o.sheen||.4,bump:o.bump||.004}])};
const pants=(c,o)=>(c.O.wear=c.O.wear||[]).push([o.shape||'b_slac',{leg:1,fat:()=>o.fat||.005,fk:'B'+o.col},{c:o.col,sat:o.sheen||.4}]);
/* 交領：左襟在上。cols 由裡到外 [色或 tex,寬,外露]；deep 交到多低 */
const cross=(c,cols,o={})=>{const ny=c.ny,dp=o.deep||.215,q=s=>[[180,.004],[140,.004],[100,-.004],[66,-.030],[36,-.38*dp],[12,-.70*dp],[-10,-dp],...(o.end?[[-o.end,-dp*1.42]]:[])].map(([a,y])=>[a*s,ny+y]);cols.forEach(([col,w,up],i)=>{for(const s of[-1,1]){const n=q(s).map(([a,y])=>[a,y+up]);c.O.push(part(band(c.g,n,w,(o.off||.017)+i*.0055+(s>0?.0035:0),{n:90,sink:.0015}),typeof col==='string'?plain(o.sheen||.5,{col1:col}):Object.assign({},col)))}})};
/* 對襟：兩條直的領邊從脖子垂到 y1 */
const placket=(c,col,w,y1,o={})=>{const ny=c.ny,x=o.x||.030;for(const s of[-1,1]){const pts=[[180,.004],[130,.004],[95,-.006],[64,-.035]].map(([a,y])=>[a*s,ny+y]);for(let i=0;i<8;i++){const y=mix(ny-.075,y1,i/7),r=c.H.f(0,y);pts.push([s*Math.asin(cl((x+(i?0:.012))/r,-1,1))/D,y])}c.O.push(part(band(c.g,pts,w,o.off||.018,{n:110,sink:.002}),typeof col==='string'?plain(.5,{col1:col}):Object.assign({},col)))}};
/* 裙、下襬：先畫圖再立體 */
const skirtT=(c,o)=>{const W=o.W||2048,H=o.H||1024,T=new Tex(W,H,o.col,o.sheen||.5);T.grad(o.grad||[[0,o.col],[1,o.col]]);T.weave();if(o.paint)o.paint(T,W,H);const q=tx(T,o.sheen||.5,o.bump||.004,{lin:rgb1(o.lin||o.col),hipx:1}),s=Object.assign({leg:.8,fold:th=>folds(th,9,o.seed||1),am:.022,pw:.9,nu:181,nv:32},o);c.O.push(part(skirt(c.g,s),q));return q};
/* 袖子：r 粗細（函式或 [肩,手腕]）、dp 垂多深、at 從哪裡開始寬 */
const sleeveT=(c,o)=>{const W=o.W||1024,H=o.H||1024,T=new Tex(W,H,o.col,o.sheen||.5);T.grad(o.grad||[[0,o.col],[1,o.col]]);T.weave();if(o.paint)o.paint(T,W,H);const q=tx(T,o.sheen||.5,.004,{lin:rgb1(o.lin||o.col)}),R=o.r||[c.m?.078:.064,c.m?.078:.064],Dp=o.dp||0,a=o.at===undefined?.30:o.at,b=o.full||a+.22;for(const s of[1,-1])c.O.push(part(sleeve(c.g,s,{t0:o.t0===undefined?.08:o.t0,t1:o.t1||.98,r:typeof R==='function'?R:t=>mix(R[0],R[1],t),dp:Dp?t=>Dp*(o.shape?o.shape(t):ss(a,b,t)):undefined,D:Dp||undefined,nu:49,nv:Dp>.3?50:34,wob:o.wob===undefined?.010:o.wob,wn:o.wn||16,raw:o.raw,lat:o.lat}),Object.assign({},q)));return q};
/* 腰帶一圈 */
const sash=(c,y,h,col,o={})=>{c.O.push(part(band(c.g,Array.from({length:25},(_,i)=>[-180+i*15,y+(o.dip?o.dip*Math.cos((-180+i*15)*D):0)]),h,o.off||.024,{n:97,nv:9,h:o.h||.007,sink:.008,uv:o.uv||((u,v)=>[u,v])}),typeof col==='string'?plain(o.sheen||.8,{col1:col}):Object.assign({},col)))};
/* 前面垂下來的布條：x 左右、y0→y1、寬 */
const drop=(c,x,y0,y1,w,col,o={})=>{const z=c.H.at(x,Math.max(y0,c.hy-.05),o.off||.035)[2],zz=t=>z+(o.out||.07)*t**.8;c.O.push(part(ribbon([0,.33,.66,1].map(t=>[x+(o.dx||0)*t,mix(y0,y1,t),zz(t)]),w,[0,0,1],o.bone===undefined?p=>{const k=ss(c.hy+.02,c.hy-.2,p[1]);return[SK,c.BI.hip,SK,255*k,255*(1-k),0]}:o.bone,{n:26,uv:(u,v)=>[1-v,u],cup:o.cup||0}),typeof col==='string'?plain(o.sheen||.8,{col1:col}):Object.assign({},col)))};
/* 蝴蝶結（胸前或腰間） */
const bow=(c,p,s,col,o={})=>{const B=o.bone===undefined?c.BI.chest:o.bone,q=()=>typeof col==='string'?plain(.8,{col1:col}):Object.assign({},col);for(const k of o.one?[1]:[1,-1])c.O.push(part(ribbon([[p[0],p[1],p[2]],[p[0]+k*s*.5,p[1]+s*.30,p[2]+s*.18],[p[0]+k*s,p[1]+s*.06,p[2]+s*.10],[p[0]+k*s*.5,p[1]-s*.10,p[2]+s*.04],[p[0],p[1],p[2]]],t=>s*(.22+.22*Math.sin(Math.PI*t)),[0,.2,1],B,{n:36}),q()));(o.tails||[]).forEach(([dx,l,w])=>c.O.push(part(ribbon([[p[0],p[1],p[2]+.004],[p[0]+dx*.5,p[1]-l*.4,p[2]+.012+(o.tz||0)*.62],[p[0]+dx,p[1]-l,p[2]+(o.tz||.02)]],w,[0,0,1],B,{n:22,uv:(u,v)=>[v,u]}),o.hipx?Object.assign(q(),{hipx:1}):q())));const k=new Kit();k.c.add(Z.ball([p[0],p[1],p[2]+.006],[s*.13,s*.16,s*.10],12),typeof col==='string'?col:o.knot||'#ffffff');c.O.push(...k.out(B))};
/* 項鍊：[半寬,垂深,珠子半徑,顏色,間距] */
const beads=(c,L,o={})=>{const k=new Kit();for(const[w,d,r,col,gap]of L)K0.strand(t=>c.H.at(t*w,c.ny-(o.y||.026)-d*(1-t*t)**.7,o.off||.012),gap||r*2.2,(p,i)=>{const q=Array.isArray(col)?col[i%col.length]:col;q===G||q===GL?k.g.add(Z.ball(p,r,8),q):k.bead(p,r,q)});if(o.pend){const p=c.H.at(0,c.ny-o.pend[0],(o.off||.012)+.004);k.gem(p,o.pend[1],o.pend[2],GL)}c.O.push(...k.out(c.BI.chest))};
/* 帽子：從頭頂往下的旋轉體 [[半徑倍數,高度]...]，y0 帽簷高度；頭的橢圓是 .118×.134 */
const hat=(g,prof,mat,o={})=>{const r=Z.mm(Z.rx(o.tilt===undefined?-10:o.tilt),Z.rz(o.roll||0)),n=prof.length;return part(sheet(65,n*4-3,(u,v)=>{const a=u*TAU,t=v*(n-1),i=Math.min(n-2,t|0),f=t-i,q=o.hard?f:f*f*(3-2*f)*.35+f*.65,R=mix(prof[i][0],prof[i+1][0],q),y=mix(prof[i][1],prof[i+1][1],q),w=o.wave?o.wave(a,v):0;const p=V.add(M.mv(r,[Math.sin(a)*.118*R,y+w,Math.cos(a)*.134*R]),[0,(o.y===undefined?1.494:o.y),o.z===undefined?-.020:o.z]);return{p,w:one(A.body.HM),o:[0,1.47,-.02],uv:[u*(o.rx||1)%1.0001,v]}},o),typeof mat==='string'?plain(o.sheen||.5,{col1:mat}):mat)};
const hats=(a,...k)=>[...a,...k.flatMap(q=>q.out(A.body.HM))];
/* 盤釦、鈕釦 */
const buttons=(c,L,r,col,o={})=>{const k=new Kit();for(const[x,y]of L){const p=c.H.at(x,y,o.off||.016);(o.metal?k.g:k.c).add(Z.ball(p,[r,r,r*.6],12),col)}c.O.push(...k.out(o.bone===undefined?c.BI.chest:o.bone))};
/* 小腿套：長襪、靴筒、綁腿。a0～a1 是腳踝到膝蓋的比例 */
const hose=(c,col,o={})=>{const J=c.J,a0=o.a0===undefined?-.05:o.a0,a1=o.a1===undefined?.84:o.a1,f=o.fat||0;for(const s of[1,-1]){const X=t=>[mix(J.ftL[0],J.llL[0],t)*s,mix(J.ftL[1],J.llL[1],t),mix(J.ftL[2],J.llL[2],t)-.010-.012*(1-ss(-.1,.2,t))],R=t=>mix(c.m?.049:.043,c.m?.070:.061,ss(.08,.72,t))-.006*ss(.85,1,t)+f+(o.flare||0)*ss(.7,1,(t-a0)/(a1-a0));c.O.push(part(sheet(33,18,(u,v)=>{const a=u*TAU,t=mix(a0,a1,v),p=X(t),cu=o.cuff&&v>1-o.cuff?.006:0,r=R(t)+cu,pk=o.peak?o.peak*Math.max(0,Math.cos(a))**3*ss(.8,1,v):0;return{p:[p[0]+Math.sin(a)*r,p[1]+pk,p[2]+Math.cos(a)*r*1.12],w:one(s>0?c.BI.llL:c.BI.llR),o:p,uv:[u,1-v]}}),typeof col==='string'?plain(o.sheen||.3,{col1:col}):Object.assign({},col)))}};
/* 掛在手臂上往下垂的布（披帛尾端）：q 離手肘多遠（0 肘 1 腕），長 l；方向跟大袖一樣是「手臂的下方」，姿勢變了才會垂直 */
const hang=(c,q,l,w,col,o={})=>{const J=c.J;for(const s of[1,-1]){const E=J[s>0?'laL':'laR'],W=J[s>0?'haL':'haR'],d=V.nz(V.sub(W,E)),h=V.nz(V.add([0,-1,0],d,d[1])),lat=V.cr(d,h),b=V.add(E,d,V.len(V.sub(W,E))*q),n=V.nz(lat[2]>0?lat:V.sc?V.sc(lat,-1):lat.map(v=>-v)),r=o.r||.058,P0=[V.add(V.add(b,n,-r*1.05),h,-r*.1),V.add(b,h,-r*1.05),V.add(V.add(b,n,r*1.05),h,-r*.1),V.add(V.add(b,n,r*1.25),h,l*.3),V.add(V.add(b,n,r*1.2),h,l*.65),V.add(V.add(b,n,r*1.4),h,l)];c.O.push(part(ribbon(P0,w,t=>t<.2?V.add(h.map(v=>-v),n,-.5):t<.35?V.add(h.map(v=>-v),n,.6):n,one(s>0?31:32),{n:60,nv:9,cup:o.cup||.012,uv:(u,v)=>[v,u]}),typeof col==='string'?plain(.9,{col1:col}):Object.assign({},col)))}};
/* ---------- 華麗款共用 ---------- */
/* 沿著一片布的邊緣包一條滾邊：q＝零件、ix＝頂點編號（用 rowIx／colIx 取）、fur 毛茸茸 */
const rowIx=(nu,nv,j)=>Array.from({length:nu},(_,i)=>i*nv+j),colIx=(nv,i)=>Array.from({length:nv},(_,j)=>i*nv+j);
const edge=(q,ix,r,mat,o={})=>{const m=q.m,at=(a,k)=>[a[k*3],a[k*3+1],a[k*3+2]],n=ix.length;return part(sheet(n,o.nv||13,(u,v,i)=>{const k=ix[i],T=V.nz(V.sub(at(m.p,ix[Math.min(n-1,i+1)]),at(m.p,ix[Math.max(0,i-1)]))),N=V.nz(at(m.n,k)),W=V.nz(V.cr(T,N)),a=v*TAU,f=o.fur?1+.20*Math.sin(i*2.3+a*2)+.16*Math.sin(i*4.1-a*4)+.10*Math.sin(i*1.1+a*7):1,R=(typeof r==='function'?r(u):r)*f,c=at(m.p,k);return{p:V.add(V.add(c,N,Math.cos(a)*R*(o.flat||1)),W,Math.sin(a)*R),w:[...at(m.bi,k),...at(m.bw,k)],o:c,ao:o.fur?.78+.22*cl((f-.75)*2):1,uv:[u*(o.rx||1)%1.0001,v]}}),Object.assign({},q.o.hipx?{hipx:1}:{},typeof mat==='string'?plain(o.sheen||(o.fur?.15:.9),{col1:mat}):mat))};
/* 魚鱗／龍鱗：s 寬、col(i,j) 底色、一片蓋一片 */
const scales=(T,w,h,s,col,line,o={})=>{const d=P(`M${-s*.52} ${-s*.55}C${-s*.56} ${s*.10} ${-s*.22} ${s*.42} 0 ${s*(o.tip||.50)}C${s*.22} ${s*.42} ${s*.56} ${s*.10} ${s*.52} ${-s*.55}Z`),dy=s*.56,n=Math.ceil(h/dy);for(let j=n;j>=0;j--)for(let x=(j%2)*s/2,i=0;x<w+s;x+=s,i++)T.at(x,j*dy+(o.y||0),0,1,t=>{const c=col(i,j),g=t.c.createLinearGradient(0,-s*.5,0,s*.5);g.addColorStop(0,K0.sd(c,-.45));g.addColorStop(1,K0.sd(c,.12));t.fill(d,g,{m:o.m||0,h:.6,s:1});o.flat?t.line(d,s*.035,line,{h:.8}):t.gold(d,s*.035,line)})};
/* 一圈葉形／片狀垂片：n 片、從 a0 到 a1、頂端高 y、長 l、半寬 w；shape(v) 寬度曲線 */
const plates=(c,o)=>{for(let i=0;i<o.n;i++){const th=mix(o.a0,o.a1,o.n>1?i/(o.n-1):.5),a=th*D,l=typeof o.l==='function'?o.l(th):o.l;c.O.push(part(sheet(13,18,(u,v)=>{const s=(u-.5)*2,W=o.w*(o.shape?o.shape(v):(1-v**2.6)**.75*(.72+.5*Math.sin(Math.PI*Math.min(1,v*1.1)))),yy=o.y-l*v,b=c.H.f(th,Math.max(yy,c.hy-.05))+(o.off||.026)+(o.out||.1)*v**.95-.012*s*s,x=s*W,p=[Math.sin(a)*b+Math.cos(a)*x,yy,c.H.cz+Math.cos(a)*b-Math.sin(a)*x];return{p,w:v<.15?c.H.near(...p):one(SK),uv:[u,v],o:[0,yy,0]}}),Object.assign({hipx:1},o.mat)))}};
/* 珊瑚枝 */
const coral=(k,p,d,l,r,n,col,s=1)=>{const e=V.add(p,d,l),q=V.nz([d[1],-d[0],.2]);k.j.add(Z.tube([p,V.add(V.add(p,d,l*.5),q,l*.10*s),e],r,{n:8}),col);k.j.add(Z.ball(e,r*1.25,8),col);if(n>0)for(const a of[-1,1])coral(k,e,V.nz(V.add(d,q,a*(.62+.12*s))),l*.70,r*.78,n-1,col,-s)};
/* 冰晶、水晶柱 */
const crystal=(k,l,w,col)=>{k.j.add(Z.puff([[-w*.55,0],[-w,l*.55],[0,l],[w,l*.55],[w*.55,0]],w*.75),col)};
/* 扇貝 */
const shell=(k,r,a,b)=>{const n=9,q=[[-r*.16,-r*.12]];for(let i=0;i<=n*4;i++){const t=(-72+i*144/(n*4))*D,R=r*(1-.07*Math.abs(Math.sin(i/4*Math.PI+Math.PI/2)));q.push([Math.sin(t)*R,Math.cos(t)*R])}q.push([r*.16,-r*.12]);k.j.add(Z.puff(q,r*.16),a);for(let i=1;i<n;i++){const t=(-72+i*144/n)*D;k.g.add(Z.line([Math.sin(t)*r*.10,Math.cos(t)*r*.10,r*.15],[Math.sin(t)*r*.86,Math.cos(t)*r*.86,r*.10],r*.022),b)}};
/* 雪花 */
const snow=(t,r,w,col)=>{for(let i=0;i<6;i++)t.at(0,0,i*60,1,q=>q.gold(P(`M0 0V${-r}M0 ${-r*.45}l${r*.22} ${-r*.20}M0 ${-r*.45}l${-r*.22} ${-r*.20}M0 ${-r*.70}l${r*.17} ${-r*.15}M0 ${-r*.70}l${-r*.17} ${-r*.15}`),w,col));t.goldF(circ(r*.10),col,1.5)};
/* 齒輪 */
const gearP=(r,n=10)=>poly(Array.from({length:n*4},(_,i)=>{const a=(i-.5)/(n*4)*TAU,R=r*(i%4<2?1:.80);return[Math.sin(a)*R,Math.cos(a)*R]}));
/* 立體薔薇：半徑 r，cols 外到內 */
const rose3=(k,r,cols)=>{for(let l=0;l<4;l++)for(let i=0;i<5-(l>2);i++){const R=r*(1-l*.22);k.c.add(Z.mv(Z.puff([[0,0],[R*.52,R*.30],[R*.50,R*.80],[0,R*.98],[-R*.50,R*.80],[-R*.52,R*.30]],R*.10,[0,R*.5]),Z.mm(Z.rz((i+l*.5)*72+l*13),Z.rx(14+l*20)),[0,0,l*R*.13]),cols[Math.min(l,cols.length-1)])}};
/* 掛在肩膀上的硬零件：跟鎖骨、上臂一起動 */
const onSh=(c,s,k,o)=>c.O.push(...k.out(s>0?c.BI.uaL:c.BI.uaR,o).map(q=>{const n=q.m.p.length/3,a=new Uint8Array(n*3),w=new Uint8Array(n*3),C_=s>0?c.BI.clL:c.BI.clR,u=s>0?c.BI.uaL:c.BI.uaR;for(let i=0;i<n;i++){a.set([C_,u,C_],i*3);w.set([150,105,0],i*3)}q.m.bi=a;q.m.bw=w;return q}));
Object.assign(K0,{rowIx,colIx,edge,scales,plates,coral,crystal,shell,snow,gearP,rose3,onSh,hose,hang,tl,rep,trim,vtrim,bud,sprig,fret,top,pants,cross,placket,skirtT,sleeveT,sash,drop,bow,beads,hat,hats,buttons});
})();
