/* ===== 動漫立體人偶（一）：資料解壓、數學、畫圖引擎 =====
   模型資料在 29zy1（頭部改自 pixiv Inc. 的 VRM 範例，VRM Public License 1.0；身體衣鞋為 MakeHuman，CC0，說明見 LICENSES-avatar.md）。
   做法：WebGL2 即時算出一張圖（一層硬陰影＋深色描邊），再貼到各遊戲的 2D 畫布。 */
(()=>{
/* ---------- 解壓（zlib／deflate） ---------- */
function inflate(s,size){let p=2,bit=0,nb=0,o=0;const out=new Uint8Array(size);
  const bits=n=>{while(nb<n){bit|=s[p++]<<nb;nb+=8}const v=bit&((1<<n)-1);bit>>>=n;nb-=n;return v};
  const tree=L=>{const cnt=new Uint16Array(16),off=new Uint16Array(16),sym=new Uint16Array(L.length);for(const l of L)cnt[l]++;cnt[0]=0;for(let i=1;i<16;i++)off[i]=off[i-1]+cnt[i-1];L.forEach((l,i)=>{if(l)sym[off[l]++]=i});
    /* 9 位元查表，比較長的碼再逐位元找 */
    const fast=new Uint16Array(512);let code=0,k=0;for(let l=1;l<=9;l++){for(let i=0;i<cnt[l];i++,k++,code++){let r=0;for(let b=0;b<l;b++)if(code>>b&1)r|=1<<(l-1-b);for(;r<512;r+=1<<l)fast[r]=l<<12|sym[k]}code<<=1}return{cnt,sym,fast}};
  const read=t=>{while(nb<9&&p<s.length){bit|=s[p++]<<nb;nb+=8}const f=t.fast[bit&511];if(f){const l=f>>12;bit>>>=l;nb-=l;return f&4095}
    let code=0,first=0,ix=0;for(let l=1;l<16;l++){code|=bits(1);const c=t.cnt[l];if(code-c<first)return t.sym[ix+code-first];ix+=c;first+=c;first<<=1;code<<=1}throw Error('inflate')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],CO=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  let fin;do{fin=bits(1);const ty=bits(2);let lt,dt;
    if(ty===0){p-=nb>>3;bit=nb=0;const n=s[p]|s[p+1]<<8;p+=4;out.set(s.subarray(p,p+n),o);p+=n;o+=n;continue}
    if(ty===1){const l=new Array(288);for(let i=0;i<288;i++)l[i]=i<144?8:i<256?9:i<280?7:8;lt=tree(l);dt=tree(new Array(30).fill(5))}
    else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=new Array(19).fill(0);for(let i=0;i<hc;i++)cl[CO[i]]=bits(3);const ct=tree(cl),L=[];while(L.length<hl+hd){const c=read(ct);if(c<16)L.push(c);else{const v=c===16?L[L.length-1]:0;let n=c===16?3+bits(2):c===17?3+bits(3):11+bits(7);while(n--)L.push(v)}}lt=tree(L.slice(0,hl));dt=tree(L.slice(hl))}
    for(;;){const c=read(lt);if(c<256)out[o++]=c;else if(c===256)break;else{const n=LB[c-257]+bits(LX[c-257]),q=read(dt),d=DB[q]+bits(DX[q]);for(let i=0;i<n;i++,o++)out[o]=out[o-d]}}}while(!fin);return out}
let RAW=null;const ARR={};
/* 取出一組數字：[位置, 筆數, 欄數, 位元組, 單位, 起點, 是否差分] */
function arr(n){if(ARR[n])return ARR[n];const H=window.AVD3.H;if(!RAW){const s=atob(window.AVD3.B),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);RAW=inflate(u,H.size);window.AVD3.B=''}
  const d=H.arr[n];if(!d)return null;const[p,N,C,by,q,off]=d,f=q!==1||off,o=f?new Float32Array(N*C):by===1?new Uint8Array(N*C):new Uint16Array(N*C);
  for(let c=0;c<C;c++){let v=0;for(let i=0;i<N;i++){if(by===1)v=(v+RAW[p+c*N+i])&255;else{const z=RAW[p+c*N+i]|RAW[p+C*N+c*N+i]<<8;v=v+(z&1?-((z+1)>>1):z>>1);v&=65535}
      o[i*C+c]=f?((v>32767?v-65536:v)*q+off):v}}
  return ARR[n]=o}
/* ---------- 向量 ---------- */
const V={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2]),mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
  nz:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
/* 3x3 矩陣（一列一列放） */
const M={I:[1,0,0,0,1,0,0,0,1],mm:(a,b)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return o},mv:(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]],T:m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],
  rot:(ax,a)=>{const[x,y,z]=V.nz(ax),c=Math.cos(a),s=Math.sin(a),t=1-c;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]},
  /* 兩個軸決定的座標框：第一軸照給的，第二軸修成垂直 */
  fr:(u,h)=>{u=V.nz(u);h=V.nz(V.add(h,u,-V.dot(h,u)));const w=V.cr(u,h);return[u[0],h[0],w[0],u[1],h[1],w[1],u[2],h[2],w[2]]},
  aim:(a,b)=>{a=V.nz(a);b=V.nz(b);const c=V.cr(a,b),l=V.len(c);return l<1e-6?M.I:M.rot(c,Math.atan2(l,V.dot(a,b)))}};
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* 平滑法線：同位置的點合併計算 */
function normals(p,f,weld){const n=p.length/3,N=new Float32Array(p.length);let W=weld;if(!W){W=new Uint32Array(n);const m=new Map();for(let i=0;i<n;i++){const k=Math.round(p[i*3]*2e4)+'|'+Math.round(p[i*3+1]*2e4)+'|'+Math.round(p[i*3+2]*2e4);let j=m.get(k);if(j===undefined){j=i;m.set(k,i)}W[i]=j}}
  for(let t=0;t<f.length;t+=3){const a=f[t]*3,b=f[t+1]*3,c=f[t+2]*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2],q=y*w-z*v,r=z*u-x*w,s=x*v-y*u;for(let k=0;k<3;k++){const i=W[f[t+k]]*3;N[i]+=q;N[i+1]+=r;N[i+2]+=s}}
  for(let i=0;i<n;i++){const j=W[i];if(j!==i)continue;const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l}
  for(let i=0;i<n;i++){const j=W[i];if(j!==i){N[i*3]=N[j*3];N[i*3+1]=N[j*3+1];N[i*3+2]=N[j*3+2]}}N.W=W;return N}
/* 把法線抹平：陰影才會是乾淨的大塊，不會一塊一塊碎掉 */
function soften(N,f,k){const n=N.length/3,W=N.W;for(let t=0;t<k;t++){const S=new Float32Array(N.length);for(let i=0;i<f.length;i+=3){const a=W[f[i]]*3,b=W[f[i+1]]*3,c=W[f[i+2]]*3;for(let j=0;j<3;j++){const v=N[a+j]+N[b+j]+N[c+j];S[a+j]+=v;S[b+j]+=v;S[c+j]+=v}}for(let i=0;i<n;i++){const j=W[i]*3,l=Math.hypot(S[j],S[j+1],S[j+2])||1;for(let q=0;q<3;q++)N[i*3+q]=l>1e-6?S[j+q]/l:N[i*3+q]}}return N}
const quads=q=>{const o=new Uint32Array(q.length/4*6);let k=0;for(let i=0;i<q.length;i+=4){const[a,b,c,d]=[q[i],q[i+1],q[i+2],q[i+3]];o[k++]=a;o[k++]=b;o[k++]=c;if(d!==c){o[k++]=a;o[k++]=c;o[k++]=d}}return o.subarray(0,k)};
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
/* ---------- WebGL ---------- */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;layout(location=3)in vec4 col;layout(location=4)in float rg;layout(location=5)in vec3 bi;layout(location=6)in vec3 bw;
uniform mat4 V,L;uniform vec4 B[120];uniform vec4 uC[8];uniform vec2 px;uniform float out_,bias,sink,lift,nz,wide;out vec3 N,P,R0,N0;out vec2 U;out vec4 C,S;flat out float G;
uniform vec4 W[6];uniform vec4 sw,sq;
vec3 wp(vec3 q){float a=smoothstep(W[0].x,W[0].y,q.y),b=smoothstep(W[0].y,W[0].z,q.y),c=(1.-smoothstep(W[0].z,W[4].x,q.y))*smoothstep(W[0].x-.36,W[0].x-.02,q.y),u=abs(q.x);
 float ax=mix(W[1].x,W[1].y,a)+(W[1].z-W[1].y)*b,az=mix(W[2].x,W[2].y,a)+(W[2].z-W[2].y)*b;vec2 e=vec2(u-W[3].x,q.y-W[3].y)/vec2(.058,q.y<W[3].y?.050:.075),f=vec2(q.x/.115,(q.y-(W[0].x+W[0].y)*.5-.01)/.10),g=vec2(u-.065,q.y-W[0].x+.01)/vec2(.065,.075);
 return q+vec3(clamp(q.x,-.2,.2)*ax*c+sign(q.x)*W[1].w*smoothstep(.05,.17,u)*smoothstep(W[0].y,W[0].w,q.y),0.,clamp(q.z-.02,-.13,.13)*az*c+W[2].w*exp(-dot(e,e))*smoothstep(.02,.09,q.z)+W[3].z*exp(-dot(f,f))*smoothstep(0.,.09,q.z)-W[3].w*exp(-dot(g,g))*smoothstep(0.,.06,-q.z));}
vec3 pt(int b,vec4 q){return vec3(dot(B[b],q),dot(B[b+1],q),dot(B[b+2],q));}
void main(){vec3 q=vec3(0),m=vec3(0),p0=p;p0.z-=nz*exp(-p.x*p.x/3.e-4-(p.y-1.417)*(p.y-1.417)/9.e-4);if(bi.x>28.5&&bi.x<29.5){p0.x*=mix(1.,W[4].z,smoothstep(1.345,1.395,p.y));p0.y+=max(0.,p.y-1.455)*W[4].w;/* 頭型：頭寬、頭頂高、頭頂寬窄、後腦 */p0.x*=1.+W[5].x*smoothstep(1.425,1.53,p.y);p0.y+=max(0.,p.y-1.49)*W[5].y;p0.xz*=1.+W[5].z*smoothstep(1.49,1.64,p.y);p0.z-=W[5].w*clamp(-p.z-.02,0.,.12)*smoothstep(1.35,1.45,p.y);}p0.y+=lift*(1.-smoothstep(.04,.42,p.y));vec3 pw=p0,nw=n;if(W[4].y>.5){pw=wp(p0);vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),s=cross(n,t);nw=normalize(cross(wp(p0+t*.004)-pw,wp(p0+s*.004)-pw));}pw.xz*=1.+wide;
 for(int i=0;i<3;i++){float w=bw[i];if(w>0.){int j=int(bi[i]+.5),b=j*3;bool k=j<3||j==5||j==17||(j>13&&j<17)||(j>25&&j<29)||j==33;vec4 a=vec4(k?pw:p0,1.),d=vec4(k?nw:n,0.);vec3 x=pt(b,a),y=pt(b,d);/* 肩膀以下的胸側改跟 36、37：舉手時只往上提，不往外甩，胸口才不會變寬 */if(j==5||j==17){float h=smoothstep(W[0].w+.01,W[0].w-.09,p.y);int c=j==5?108:111;x=mix(x,pt(c,a),h);y=mix(y,pt(c,d),h);}q+=w*x;m+=w*y;}}
 /* 會飄的布和頭髮：越往下、越靠後面飄得越多。sw＝[左右,往上,前後,波浪]、sq＝[從哪個高度開始,多長,相位,曲度] */if(sq.y>0.){float k=clamp((sq.x-p.y)/sq.y,0.,1.),h=pow(k,sq.w)*smoothstep(.05,-.08,p.z);q+=sw.xyz*sq.y*h;q+=vec3(.45*sin(sq.z*.8-k*4.+p.x*5.),.35*sin(sq.z-k*7.),sin(sq.z-k*6.5+p.x*9.))*sw.w*h;}
 m=normalize(m);N=m;N0=n;U=uv;C=uC[int(rg+.5)]*col;G=rg;P=q;R0=p;S=L*vec4(q+m*.0012,1.);gl_Position=V*vec4(q,1.);
 if(out_>0.){vec2 d=(V*vec4(m,0.)).xy/px;gl_Position.xy+=normalize(d+1e-6)*px*out_*2.;gl_Position.z+=.0012;}gl_Position.z-=bias;/* 華服底衣：肩膀、腋下往後讓，舉手時才不會穿出外衣 */if(sink>0.){float x=abs(p.x);gl_Position.z+=sink*smoothstep(.055,.095,x)*(1.-smoothstep(.27,.33,x))*smoothstep(.16,.28,p.y);}}`;
const FS=`#version 300 es
precision highp float;in vec3 N,P,R0;in vec2 U;in vec4 C,S;flat in float G;out vec4 o;uniform sampler2D T,D,K;uniform vec4 kd;uniform vec3 sc3;in vec3 N0;uniform vec3 ld,vd,shade,olc;uniform float out_,tex,flat_,thr,spec,recv,white,clip,rim;uniform vec4 pt;uniform vec3 pc;
/* 點陣小人的筆觸：ink.x 1 頭髮 2 布 3 馬尾，yzw 是中心。頭髮一束一束、布有皺褶線，用身體自己的座標算，動的時候不會游走 */uniform vec4 ink;
float vh(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}
float vn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(vh(i),vh(i+e.yxx),f.x),mix(vh(i+e.xyx),vh(i+e.yyx),f.x),f.y),mix(mix(vh(i+e.xxy),vh(i+e.yxy),f.x),mix(vh(i+e.xyy),vh(i+e.yyy),f.x),f.y),f.z);}
vec3 brush(vec3 c){vec3 d=R0-ink.yzw;if(ink.x>1.5&&ink.x<2.5){vec3 q=R0;q.y+=.10*vn(q*9.);float a=vn(q*vec3(19.,3.4,19.)+3.)*.72+vn(q*vec3(44.,7.,44.)+7.)*.28,b=vn(q*vec3(11.,13.,11.)+9.),w=mix(1.,.38,smoothstep(.40,.80,dot(c,vec3(.3,.59,.11)))),k=1.+w*w*(.46*(a-.5)+.16*(b-.5));k*=1.-.40*w*w*smoothstep(.05,.02,abs(a-.40));k+=.20*w*smoothstep(.70,.86,a);return mix(c*vec3(.94,.92,1.06),c*vec3(1.03,1.01,.95),smoothstep(.8,1.1,k))*k;}
 float a=ink.x>2.5?d.x*30.+d.z*18.+.35*sin(d.y*16.):atan(d.x,d.y+.09)*6.5,l=length(d);float n=vn(vec3(a*1.05,l*3.2,1.)),m=vn(vec3(a*5.2,l*6.,5.));float k=.78+.42*n+.13*m;k*=1.-.34*smoothstep(.050,.012,abs(n-.42));k+=.20*smoothstep(.66,.86,n)*(.5+m);return mix(c,c*c*1.35,smoothstep(1.,.70,k)*.6)*k;}
/* 華服布料：fab＝[開, 緞面光, 全金屬, 凹凸]、E＝材質圖（R 金屬 G 高低 B 緞面）、lin＝裡布顏色 */uniform vec4 fab,lin,yk;uniform sampler2D E;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 pat(vec3 c){float k=pt.x;vec2 q=vec2(R0.x*(R0.z<0.?-1.:1.),R0.y);float m=0.;
 if(k<1.5)m=step(.5,fract(q.y*16.));else if(k<2.5)m=step(.55,fract(q.x*20.+.25));else if(k<3.5){vec2 g=q*17.;g.x+=.5*mod(floor(g.y),2.);m=step(length(fract(g)-.5),.24);}
 else if(k<4.5){vec2 g=step(.62,fract(q*11.));m=(g.x+g.y)*.5;}
 else if(k<5.5){vec2 g=q*11.;g.x+=.5*mod(floor(g.y),2.);g=fract(g)-.5;float a=atan(g.x,g.y);m=step(length(g),.17+.12*cos(a*5.));}
 else if(k<6.5){vec2 g=q*11.;g.x+=.5*mod(floor(g.y),2.);g=(fract(g)-vec2(.5,.45))*3.2;float a=g.x*g.x+g.y*g.y-.55;m=step(a*a*a-g.x*g.x*g.y*g.y*g.y,0.);}
 else if(k<7.5){float a=sin(q.x*37.+sin(q.y*29.)*1.6)+sin(q.y*41.+sin(q.x*23.)*1.9);if(a<-.75)return c*.66;m=step(.6,a);}
 else if(k<8.5)m=smoothstep(pt.z,pt.w,q.y);else if(k<9.5){vec2 g=fract(q*vec2(9.,7.))-.5;m=step(abs(g.x+(g.y>0.?.12:-.12)-g.y*.5),.09)*step(abs(g.y),.38);}
 else if(k<10.5){vec2 g=q*10.;g.x+=.5*mod(floor(g.y),2.);g=fract(g)-.5;float r=length(g),a=atan(g.x,g.y);if(r<.08)return vec3(1.,.88,.4);m=step(r,.20+.09*cos(a*5.));}
 else if(k<11.5)m=step(.6,fract((q.x+q.y)*12.));else m=step(0.,R0.x);
 return mix(c,pc,m);}
vec4 luxe(vec3 c,vec3 e,vec2 uv,bool tx){vec3 n=normalize(N);bool bk=!gl_FrontFacing;if(bk){n=-n;if(lin.w>.5){c=lin.rgb*C.rgb;e=vec3(0.,.5,.4);}}
 if(tx&&fab.w>0.&&!bk){vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1),hx=texture(E,uv+dFdx(uv)).g-e.g,hy=texture(E,uv+dFdy(uv)).g-e.g;n=normalize(abs(d)*n-fab.w*sign(d)*(hx*r1+hy*r2));}
 float l=dot(n,ld)*.5+.5,s=0.;vec3 q=S.xyz/S.w*.5+.5;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=step(q.z-.0026,texture(D,q.xy+vec2(i,j)/SM.).r);s=smoothstep(.35,.65,s/9.);
 float a=smoothstep(.43,.47,l)*s,m=max(e.r,fab.z),f=1.-max(0.,dot(n,vd)),h=max(0.,dot(n,normalize(ld+vd)));
 /* 布：一層硬陰影＋深處再一層＋柔和過渡，緞面光、邊緣光 */
 vec3 k=c*mix(vec3(.60,.55,.72),vec3(1.),a);k*=mix(.84,1.,smoothstep(.16,.36,l));k*=.95+.10*smoothstep(.5,.95,l)*a;
 float sl=1.-.72*smoothstep(.55,.95,dot(c,vec3(.3,.59,.11)));k+=(c*.55+.10)*fab.y*sl*(.45+e.b)*(smoothstep(.80,.97,h)*.55+pow(h,38.)*.55)*(.25+.75*a);k+=(c*.6+.12)*pow(f,3.5)*(.55+rim*.6)*sl*(.4+.6*a);
 /* 金屬：深、中、亮三段反光 */
 float t=dot(n,normalize(ld*.75+vd*.55+vec3(0.,.25,0.)))*.5+.5,u=dot(reflect(-vd,n),normalize(vec3(ld.x,.45,ld.z)));vec3 g=mix(c*vec3(.34,.27,.28),c*.86,smoothstep(.42,.70,t));g=mix(g,c*1.12+.05,smoothstep(.72,.84,t));g=mix(g,vec3(1.,.98,.90),smoothstep(.80,.93,u)*.85);g+=c*.35*smoothstep(-.55,-.8,u);g*=mix(.62,1.,s);
 return vec4(mix(k,g,m),1.);}
void main(){if(R0.y<clip)discard;vec4 c=C;if(tex>.5)c=texture(T,U)*C;if(c.a<.02)discard;if(white>.5){o=vec4(1.);return;}
 if(pt.x>.5&&(abs(G-pt.y)<.1||(pt.y<.5&&abs(G-5.)<.1)))c.rgb=pat(c.rgb);
 if(kd.w>.5){float f=step(0.,N0.z);vec4 d=texture(K,vec2(.5-.25*(2.*f-1.)+(2.*f-1.)*R0.x*kd.x,(kd.y-R0.y)*kd.z));if(fab.x>2.5&&d.a<.5)discard;c.rgb=mix(c.rgb,d.rgb,d.a);if(kd.w>1.5&&N0.x*R0.x>0.&&abs(N0.z)<.17&&R0.y<.12)c.rgb=abs(N0.z)<.055?c.rgb:sc3;}
 if(yk.w>0.){float x=abs(R0.x);c.rgb=mix(c.rgb,yk.rgb,yk.w*smoothstep(.070,.095,x)*(1.-smoothstep(.27,.33,x))*smoothstep(.16,.28,R0.y));}/* 舉手時，肩膀縫隙露出的底衣改成外袖的顏色 */
 if(fab.x>.5&&out_<=0.){vec2 w=U;bool tx=fab.x>1.5;vec3 e=vec3(0.,.5,.5);if(fab.x>2.5){float f=step(0.,N0.z);w=vec2(.5-.25*(2.*f-1.)+(2.*f-1.)*R0.x*kd.x,(kd.y-R0.y)*kd.z);}if(tx)e=texture(E,w).rgb;o=luxe(c.rgb,e,w,tx);return;}
 if(R0.y<clip+.0055)c.rgb*=.45;if(ink.x>.5&&ink.x<3.5&&out_<=0.)c.rgb=brush(c.rgb);
 if(out_>0.){o=vec4(c.rgb*olc,1.);return;}if(flat_>.5){o=c;return;}
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float l=dot(n,ld)*.5+.5,s=0.;vec3 q=S.xyz/S.w*.5+.5;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=step(q.z-.0022,texture(D,q.xy+vec2(i,j)/SM.).r);s=mix(1.,s/9.,recv);
 float a=smoothstep(thr-.012,thr+.012,l)*smoothstep(.4,.6,s);vec3 r=mix(c.rgb*shade,c.rgb,a);if(ink.x!=0.){r*=mix(vec3(.80,.78,.90),vec3(1.),smoothstep(.22,.36,l));r*=1.+.16*smoothstep(.74,.92,l)*a;if(ink.x<3.5||ink.x>5.5){r*=mix(vec3(.80,.74,.80),vec3(1.03,1.03,1.05),smoothstep(-.75,.35,n.y));r*=mix(.80,1.,smoothstep(.02,.40,max(0.,dot(n,vd))));}else r*=1.06;if(ink.x>3.5&&ink.x<5.5)r*=mix(vec3(.86,.70,.64),vec3(1.),smoothstep(.08,.42,max(0.,dot(n,vd))));}
 if(spec>0.){float h=dot(n,normalize(ld+vd));r=mix(r,min(c.rgb*1.35+.10,1.),smoothstep(spec,spec+.012,h)*a*.75);}if(rim>0.){float f=1.-max(0.,dot(n,vd));r=mix(r,r*vec3(1.05,.97,.95),smoothstep(.5,.62,l)*(1.-smoothstep(.62,.74,l))*.6);r+=(c.rgb*.55+.10)*smoothstep(.62,.80,f)*rim*(.25+.75*a);r*=1.+.06*rim*smoothstep(.6,1.,l);}o=vec4(r,1.);}`;
const SM=2048;let gl=null,PR,smT,smF,bad=0,lost=0;
function boot(){if(gl)return!lost;if(bad)return false;const c=document.createElement('canvas');
  try{gl=c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)throw 0;
    const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS.replaceAll('SM.',SM+'.')]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}PR={p,u};
    smT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,smT);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SM,SM,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    smF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    /* 手機把畫圖資源收回去時：全部丟掉，下次要畫再重建 */
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;reset.forEach(f=>f())});return true}
  catch(e){bad=1;gl=null;try{console.warn('AV3',e)}catch(_){}return false}}
const reset=[],W0=new Float32Array(24);W0[18]=1;
/* 建一塊模型：p 位置 n 法線 uv 貼圖 c 顏色 r 區塊 bi/bw 骨頭（沒有就整塊跟著 bone） f 三角形 */
function mesh(m,o){const vao=gl.createVertexArray(),bufs=[];gl.bindVertexArray(vao);const at=(i,d,k,ty,nm)=>{if(!d)return;const b=gl.createBuffer();bufs.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,ty||gl.FLOAT,!!nm,0,0)};
  at(0,m.p,3);at(1,m.n,3);at(2,m.uv,2);at(3,m.c,4,gl.UNSIGNED_BYTE,1);at(4,m.r,1,gl.UNSIGNED_BYTE);at(5,m.bi,3,gl.UNSIGNED_BYTE);at(6,m.bw,3,gl.UNSIGNED_BYTE,1);
  const e=gl.createBuffer();bufs.push(e);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.f,gl.STATIC_DRAW);gl.bindVertexArray(null);
  return{vao,bufs,n:m.f.length,sh:m.f.BYTES_PER_ELEMENT===2,at:m,o:Object.assign({},o)}}
function texOf(cv){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t}
const free=g=>{if(!gl||!g)return;if(g.keep)g.tex=null;g.bufs.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(g.vao);if(g.tex)gl.deleteTexture(g.tex)};
function ortho(dir,c,hw,hh,d){const z=V.nz(dir),x=V.nz(V.cr([0,1,0],z)),y=V.cr(z,x);return new Float32Array([x[0]/hw,y[0]/hh,-z[0]/d,0,x[1]/hw,y[1]/hh,-z[1]/d,0,x[2]/hw,y[2]/hh,-z[2]/d,0,-V.dot(x,c)/hw,-V.dot(y,c)/hh,V.dot(z,c)/d,1])}
/* 畫一張：parts=[{g:模型,...覆寫設定}]，B=骨頭矩陣，cam={ang,pitch,c 中心,hh 半高,w,h,ss,lw 線寬,sr 陰影範圍,sc 陰影中心} */
function draw(parts,B,cam){const s=cam.ss||2,W=Math.round(cam.w*s),H=Math.round(cam.h*s),c=gl.canvas,u=PR.u;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  const a=cam.ang*Math.PI/180,p=(cam.pitch||0)*Math.PI/180,vd=[Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p)],la=a-.55,ld=V.nz([Math.sin(la)*.8,.62,Math.cos(la)*.8]),VM=ortho(vd,cam.c,cam.hh*cam.w/cam.h,cam.hh,3),L=ortho(ld,cam.sc||cam.c,cam.sr,cam.sr,3);
  gl.useProgram(PR.p);gl.uniformMatrix4fv(u.L,false,L);gl.uniform4fv(u.B,B);gl.uniform4fv(u.W,cam.shape||W0);gl.uniform3fv(u.ld,ld);gl.uniform3fv(u.vd,vd);gl.uniform2f(u.px,1/W,1/H);gl.uniform1i(u.T,0);gl.uniform1i(u.D,1);gl.uniform1i(u.K,2);gl.uniform1i(u.E,3);gl.uniform1f(u.white,cam.white?1:0);gl.uniform1f(u.rim,cam.rim||0);
  /* 'c' 披風：跟圍巾同一股風，但布比較長、比較重，彎得慢 */const SY=cam.sway,SC_=SY&&SY.s&&[[SY.s[0][0]*.45,Math.max(-.02,SY.s[0][1])*.42,SY.s[0][2]*.55-.02,SY.s[0][3]*.55],[.56,.95,SY.s[1][2],1.5]],/* 'a' 外套後襬：從腰開始飄，上緣一直貼著腰 */SA_=SY&&SY.s&&[[SY.s[0][0]*.7,Math.max(-.02,SY.s[0][1])*.75,SY.s[0][2]*.72-.01,SY.s[0][3]*.8],[.07,.50,SY.s[1][2]+1,1.35]],swy=q=>{const k=SY&&O(q,'sway'),s=k&&(SY[k]||k==='c'&&SC_||k==='a'&&SA_);if(s){gl.uniform4fv(u.sw,s[0]);gl.uniform4fv(u.sq,s[1])}else gl.uniform4f(u.sq,0,0,0,0)};
  const wh=new Float32Array(32).fill(1),go=q=>{const g=q.g;gl.bindVertexArray(g.vao);if(!g.at.uv)gl.vertexAttrib2f(2,0,0);if(!g.at.c)gl.vertexAttrib4f(3,1,1,1,1);if(!g.at.r)gl.vertexAttrib1f(4,0);if(!g.at.bi){gl.vertexAttrib3f(5,g.o.bone||0,0,0);gl.vertexAttrib3f(6,1,0,0)}gl.drawElements(gl.TRIANGLES,g.n,g.sh?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,0)};
  const O=(q,k,d)=>q[k]!==undefined?q[k]:q.g.o[k]!==undefined?q.g.o[k]:d;
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(u.V,false,L);gl.uniform1f(u.out_,0);gl.uniform1f(u.bias,0);gl.uniform1f(u.tex,0);gl.uniform1f(u.flat_,1);gl.uniform4f(u.pt,0,0,0,0);gl.uniform4fv(u.uC,wh);
  if(!cam.white)for(const q of parts)if(!O(q,'nocast')){swy(q);gl.uniform1f(u.clip,O(q,'clip',-9));gl.uniform1f(u.lift,q.lift||0);gl.uniform1f(u.wide,q.wide||0);gl.uniform1f(u.nz,O(q,'nose',0));gl.uniform1f(u.sink,O(q,'sink',0));const cut=q.kt&&q.fab;gl.uniform4fv(u.kd,cut?q.kd:[0,0,0,0]);gl.uniform4f(u.fab,cut?3:0,0,0,0);if(cut){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,q.kt);gl.activeTexture(gl.TEXTURE0)}go(q)}gl.uniform1f(u.nz,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,smT);gl.activeTexture(gl.TEXTURE0);gl.uniformMatrix4fv(u.V,false,VM);
  const set=q=>{swy(q);gl.uniform1f(u.lift,q.lift||0);gl.uniform1f(u.wide,q.wide||0);gl.uniform1f(u.clip,O(q,'clip',-9));const t=q.g.tex;if(t)gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1f(u.tex,t?1:0);gl.uniform4fv(u.uC,q.col||wh);gl.uniform3fv(u.shade,O(q,'shade',[.68,.64,.78]));gl.uniform1f(u.flat_,O(q,'flat')?1:0);gl.uniform1f(u.thr,O(q,'thr',.46));gl.uniform1f(u.rim,O(q,'thr',.46)===.40?0:cam.rim||0);/* 皮膚不加邊緣光，下巴和脖子才不會有白線 */gl.uniform1f(u.spec,O(q,'spec',0));gl.uniform1f(u.recv,O(q,'recv',1));gl.uniform3fv(u.olc,O(q,'olc',[.28,.26,.32]));gl.uniform1f(u.bias,O(q,'bias',0));gl.uniform1f(u.sink,O(q,'sink',0));gl.uniform4fv(u.yk,O(q,'yk',[0,0,0,0]));const kd=O(q,'kd');gl.uniform4fv(u.kd,kd||[0,0,0,0]);if(kd){if(q.sc3)gl.uniform3fv(u.sc3,q.sc3);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,q.kt);gl.activeTexture(gl.TEXTURE0)}const fa=O(q,'fab');gl.uniform4fv(u.fab,fa||[0,0,0,0]);if(fa){gl.uniform4fv(u.lin,O(q,'lin',[0,0,0,0]));if(fa[0]>1.5){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,O(q,'mt'));gl.activeTexture(gl.TEXTURE0)}}gl.uniform4fv(u.ink,cam.ink?O(q,'ink',[-1,0,0,0]):[0,0,0,0]);const pt=O(q,'pt');gl.uniform4fv(u.pt,pt||[0,0,0,0]);if(pt)gl.uniform3fv(u.pc,q.pc)};
  for(const q of parts)if(!O(q,'blend')){set(q);gl.uniform1f(u.out_,0);go(q)}
  if(cam.lw){gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);for(const q of parts)if(!O(q,'noline')){set(q);gl.uniform1f(u.out_,cam.lw*s*O(q,'lw',1));go(q)}gl.disable(gl.CULL_FACE);gl.uniform1f(u.out_,0)}
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const q of parts)if(O(q,'blend')){set(q);go(q)}gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
  /* into：直接畫進現成的畫布（即時預覽每一格都畫，不要一直開新畫布） */
  const k=cam.into||document.createElement('canvas');if(k.width!==cam.w||k.height!==cam.h){k.width=cam.w;k.height=cam.h}const x=k.getContext('2d');if(cam.into)x.clearRect(0,0,cam.w,cam.h);x.imageSmoothingQuality='high';x.drawImage(c,0,0,cam.w,cam.h);return k}
window.AV3_={arr,inflate,V,M,ss,normals,soften,quads,hex,boot,mesh,texOf,free,draw,reset,get gl(){return gl}};
})();
