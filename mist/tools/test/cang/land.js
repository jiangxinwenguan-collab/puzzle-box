// node land.js 輸出.json 預覽.pgm：從規劃地圖取出蒼原汗國的海岸和國界（跟青禾國同一種格式：89x65 格、一格 32 公尺、每格兩個位元組）
const W=require('../world/world.js'),fs=require('fs');const CX=2.42,CY=2.35;
const hs=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,2147483647)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hs(i,j,s),b=hs(i+1,j,s),d=hs(i,j+1,s),e=hs(i+1,j+1,s);return a+(b-a)*u+(d-a)*v+(a-b-d+e)*u*v},fb=(x,y,s,o=5)=>{let a=0,m=.5,t=0;for(let i=0;i<o;i++){a+=vn(x,y,s+i)*m;t+=m;m*=.5;x*=2.03;y*=2.03}return a/t};
const el=(x,y,q)=>1-Math.hypot((x-q[0])/q[2],(y-q[1])/q[3]);
const at=(x,y)=>{const nx=x+(fb(x*2.2,y*2.2,7)-.5)*.62+(fb(x*9,y*9,17,3)-.5)*.10,ny=y+(fb(x*2.2+40,y*2.2,9)-.5)*.62+(fb(x*9+7,y*9,19,3)-.5)*.10;let L=-9,B=-9,k=-1;W.C.forEach((q,i)=>{let d=-9;for(const e of q.bl)d=Math.max(d,el(nx,ny,e)*Math.min(e[2],e[3]));if(d>L)L=d;const dc=d-Math.hypot(nx-q.c[0],ny-q.c[1])*.35+(i===6?.02:0);if(dc>B){B=dc;k=i}});return[L,k]};
const st=16,nx=Math.round((2816+800)/st),nz=Math.round((2048+800)/st),A=new Uint8Array(nx*nz),B=new Uint8Array(nx*nz);
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const X=-1408-400+i*st,Z=-1024-400+j*st,[l,k]=at(CX+X/1000,CY+Z/1000);A[j*nx+i]=l>0?1:0;B[j*nx+i]=k===1?1:0}
// 到另一種格子的距離（有正負）
const dist=M=>{const E=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const m=M[j*nx+i];if(i&&M[j*nx+i-1]!==m)E.push([i-.5,j]);if(j&&M[(j-1)*nx+i]!==m)E.push([i,j-.5])}return(X,Z)=>{const i=(X+1808)/st,j=(Z+1424)/st;let d=1e9;for(const e of E){const q=(e[0]-i)**2+(e[1]-j)**2;if(q<d)d=q}const m=M[Math.round(j)*nx+Math.round(i)];return(m?1:-1)*Math.sqrt(d)*st}};
const da=dist(A),db=dist(B),o=new Uint8Array(89*65*2),cl=v=>Math.max(0,Math.min(255,Math.round(v)));let km=0;
for(let j=0;j<65;j++)for(let i=0;i<89;i++){const X=-1408+i*32,Z=-1024+j*32,a=da(X,Z),b=db(X,Z);if(a>0&&b>0)km++;o[(j*89+i)*2]=cl((a/1000+.1)/.3*255);o[(j*89+i)*2+1]=cl((b/1000+.1)/.2*255)}
fs.writeFileSync(process.argv[2],Buffer.from(o).toString('base64'));console.log('面積',(km*.001024).toFixed(2),'平方公里');
const T=[['帳',2.05,2.10],['千',2.85,2.10],['黑',3.15,1.55],['湛',1.55,1.85],['鷹',2.40,1.50],['氈',1.60,2.85],['關',1.95,3.68]].map(([n,x,y])=>[n,(x-CX)*1000,(y-CY)*1000]);
for(let j=0;j<65;j+=2){let s='';for(let i=0;i<89;i++){const X=-1408+i*32,Z=-1024+j*32,a=o[(j*89+i)*2]/255*300-100,b=o[(j*89+i)*2+1]/255*200-100,t=T.find(t=>Math.abs(t[1]-X)<17&&Math.abs(t[2]-Z)<33);s+=t?t[0]:a<0?'~':b<0?'#':b<40?'+':a<40?',':'.'}console.log(String(-1024+j*32).padStart(6),s)}
