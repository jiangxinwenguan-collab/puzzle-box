// 真人動作捕捉 → 遊戲用的小資料。用法：node mist/tools/test/clips/mocap.js <cmu-mocap 的 data 資料夾>
// 來源：CMU 動作捕捉資料庫（mocap.cs.cmu.edu，可商用），BVH 版 github.com/una-dinosauria/cmu-mocap
const B=require('./bvh.js'),C=require('./conv.js'),fs=require('fs'),path=require('path'),D=process.argv[2],W=45,PI2=Math.PI*2,ANG=[3,4,5,6,7,8,9,10,11,15,16,23,24],R2D=180/Math.PI;
const open=f=>{const b=B(path.join(D,f)),T0=b.pose(0),T=C.place(T0,0,[T0.Hips.p[0],0,T0.Hips.p[2]]);return{b,T,LEG:C.legOf(T,'bvh')}};
const wrap=R=>{for(let i=1;i<R.length;i++)for(const k of ANG)R[i][k]-=PI2*Math.round((R[i][k]-R[i-1][k])/PI2);return R};
const sole=p=>{const c=Math.cos(p),s=Math.sin(p);return(.060*c+.0275*s+Math.hypot(.0946*s,.0095*c)-.0695)/.45};
/* 真人的腳踝高度有誤差：整段往下移到鞋底剛好貼地 */
const ground=R=>{for(const o of[12,20]){const g=R.map(r=>r[o+1]-sole(r[o+3])).sort((a,b)=>a-b)[Math.floor(R.length*.06)];for(const r of R){r[o+1]-=g;r[1]-=g/2}}return R};
/* 走跑：抓出一輪、好幾輪平均、頭尾相接。t＝0 是右腳（20 欄）踩到最前面 */
function cyc(f,N=48){const{b,T,LEG}=open(f),H=[];for(let i=1;i<b.N;i++)H.push(b.pose(i));const n=H.length,m=(n-1)/2,fit=g=>{let y=0,u=0,v=0;for(let i=0;i<n;i++)y+=g(i)/n;for(let i=0;i<n;i++){u+=(i-m)*(g(i)-y);v+=(i-m)**2}return[y-m*u/v,u/v]};
 const X=fit(i=>H[i].Hips.p[0]),Z=fit(i=>H[i].Hips.p[2]),yaw=-Math.atan2(X[1],Z[1]),v=Math.hypot(X[1],Z[1])/b.dt/LEG,R=ground(wrap(H.map((P,i)=>C.frame(C.place(P,yaw,[X[0]+X[1]*i,0,Z[0]+Z[1]*i]),T,'bvh',LEG))));
 let best=[1e9,0];for(let p=Math.round(.5/b.dt);p<Math.min(n-10,Math.round(1.4/b.dt));p++){let e=0,c=0;for(let i=0;i+p<n;i+=2,c++)for(let k=12;k<40;k++)e+=(R[i][k]-R[i+p][k])**2;if(e/c<best[0])best=[e/c,p]}const p=best[1];
 let s=0,c=0;for(let i=0;i<p*Math.floor(n/p);i++){const d=R[i][22]-R[i][14],a=PI2*i/p;c+=d*Math.cos(a);s+=d*Math.sin(a)}const t0=Math.atan2(s,c)/PI2*p,O=[];
 for(let q=0;q<N;q++){const o=new Array(W).fill(0);let w=0;for(let j=-3;j<8;j++){const x=t0+q/N*p+j*p;if(x<0||x>n-1.001)continue;const g=Math.min(x,n-1-x)/n+1e-4,i=Math.floor(x),u=x-i;w+=g;for(let k=0;k<W;k++)o[k]+=g*(R[i][k]+(R[i+1][k]-R[i][k])*u)}O.push(o.map(x=>x/w))}
 /* 踩地的那段把腳釘住：高度貼地、往後的速度剛好等於前進速度（捕捉資料本身有幾公分誤差，放到遊戲裡會看成腳在滑） */
 const len=v*p*b.dt,pl=[];for(const o of[12,20]){const y=O.map(r=>r[o+1]-sole(r[o+3])),lo=Math.min(...y),on=O.map((r,i)=>{const d=(O[(i+1)%N][o+2]-O[(i+N-1)%N][o+2])*N/2/len;return y[i]-lo<.09&&Math.abs(d+1)<.40});
  let bs=0,bl=0;for(let i=0;i<N;i++){let l=0;while(l<N&&on[(i+l)%N])l++;if(l>bl){bl=l;bs=i}}let c=0;for(let j=0;j<bl;j++)c+=(O[(bs+j)%N][o+2]+j/N*len)/bl;const E=4,z0=O.map(r=>r[o+2]);
  for(let j=-E;j<bl+E;j++){const i=(bs+j+N)%N,u=Math.min(1,j<0?(j+E+1)/(E+1):j>=bl?(bl+E-j)/(E+1):1),w=u*u*(3-2*u),r=O[i];r[o+2]=z0[i]+(c-j/N*len-z0[i])*w;r[o+1]+=(sole(r[o+3])-r[o+1])*w}pl.push((bl/N).toFixed(2))}console.log(f,'踩地',pl.join());
 /* 左右偏、身體歪一邊的平均值拿掉，人才會直直往前 */for(const k of[0,4,5,7,8,10,11]){const a=O.reduce((x,r)=>x+r[k],0)/N;for(const r of O)r[k]-=a}
 const mz=O.reduce((x,r)=>x+(r[14]+r[22])/2,0)/N;return{t:p*b.dt,v,loop:1,R:O}}
/* 揮劍：a 起手、h 打中、z 收尾（原始影格）。打中固定放在 t＝.38 */
function cut(f,a,h,z,N=41){const{b,T,LEG}=open(f),raw=i=>b.pose(Math.round(i)),yh=C.eu(raw(h).Hips.q)[2]*.5+C.eu(raw(h).Spine1.q)[2]*.5,R=[];for(let q=0;q<N;q++){const t=q/(N-1),x=t<.38?a+(h-a)*(t/.38)**1.25:h+(z-h)*(1-(1-(t-.38)/.62)**1.8),P=raw(x),p=P.Hips.p;R.push(C.frame(C.place(P,-yh,[p[0],0,p[2]]),T,'bvh',LEG))}return{t:1,loop:0,R:ground(wrap(R))}}
/* 站著：真人站著時身體的細小晃動和左右看，只存「和平均差多少」，姿勢本身由遊戲擺正。尾巴和開頭淡接成一輪 */
function still(f,a,z,x,N=60){const{b,T,LEG}=open(f),S=[];for(let i=a;i<=z+x;i++){const P=b.pose(i),p=P.Hips.p;S.push(Object.assign(C.frame(C.place(P,0,[0,0,0]),T,'bvh',LEG)))}wrap(S);const n=z-a,O=[];for(let q=0;q<N;q++){const i=Math.round(q/N*n),w=i<x?i/x:1,u=w*w*(3-2*w),r=S[i].slice();if(u<1)for(let k=0;k<W;k++)r[k]=S[i+n][k]+(r[k]-S[i+n][k])*u;O.push(r)}for(let k=0;k<W;k++){const m=O.reduce((x,r)=>x+r[k],0)/N;for(const r of O)r[k]-=m}return{t:n*b.dt,loop:1,R:O}}
const out={mstill:still('082/82_08.bvh',20,680,110),mwalk:cyc('035/35_01.bvh'),mjog:cyc('016/16_36.bvh'),mrun:cyc('016/16_46.bvh'),mcut0:cut('002/02_07.bvh',1804,1861,1882),mcut1:cut('002/02_09.bvh',468,511,548),mcut2:cut('002/02_07.bvh',112,186,214)};
const enc=o=>{const s=[];for(let c=0;c<W;c++){let p=0;for(const r of o.R){const v=Math.round(r[c]*1000);s.push(v-p);p=v}}return s.join(',').replace(/,0(?=,|$)/g,',')};
const js=`/* ===== 動漫立體人偶（五之四之二）：真人動作捕捉的資料 =====\n   來源：CMU Graphics Lab Motion Capture Database（mocap.cs.cmu.edu，可商用）。The data used in this project was obtained from mocap.cs.cmu.edu.\n   The database was created with funding from NSF EIA-0196217. 由 tools/test/clips/mocap.js 產生，格式和 29zy1b 相同；v 是每秒前進幾個腿長。 */\nObject.assign(window.AVCLIP,{${Object.entries(out).map(([k,o])=>`${k}:{t:${o.t.toFixed(3)},n:${o.R.length},loop:${o.loop}${o.v?',v:'+o.v.toFixed(3):''},d:'${enc(o)}'}`).join(',\n')}});\n`;
fs.writeFileSync(path.join(__dirname,'../../../src/actor/29zy1c-avatar3-mocap.js'),js);for(const k in out){const o=out[k],h=o.R.map(r=>r[1]);console.log(k,o.R.length,'格',o.t.toFixed(2)+'秒',o.v?o.v.toFixed(2):'','骨盆',Math.min(...h).toFixed(3),Math.max(...h).toFixed(3))}console.log(js.length,'字');
