/* ===== 假裝我不在（1）：畫面引擎 HGL =====
   場景的光是先在電腦上用 Blender 算好的（tools/hide3d），這裡只負責把它畫出來：
     hide/<圖>-geo.bin  幾何、道具、光探針、走路用的方塊格；lm 光照圖；env 反射；ad/an/bd/bn 顏色與法線粗糙（大、小兩組）
   座標：公尺，z 朝上。角色面向 (cos a, sin a)。
   HGL.open(canvas,圖號,進度回報) → v；v.frame({cam,props,chars,…}) 畫一格。
   身上的顏料是一張 512 的圖（v.paint*），直接照「攤平的身體」每一點離筆畫多遠來塗，所以沒有接縫。 */
const HGL=(()=>{
/* 角色縮放：模型高約 95 公分，乘上 K 才是遊戲裡的身高（15 公分）。跟身體有關的距離都要乘 K */
const K=.158;
const M={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  T:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
  RZ:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
  RY:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},
  RX:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},
  S:(x,y=x,z=x)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),
  p:(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]],
  d:(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]],
  persp(fy,as,n,f){const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])},
  inv(m){const a=m,o=new Float32Array(16),b=[];b[0]=a[0]*a[5]-a[1]*a[4];b[1]=a[0]*a[6]-a[2]*a[4];b[2]=a[0]*a[7]-a[3]*a[4];b[3]=a[1]*a[6]-a[2]*a[5];b[4]=a[1]*a[7]-a[3]*a[5];b[5]=a[2]*a[7]-a[3]*a[6];b[6]=a[8]*a[13]-a[9]*a[12];b[7]=a[8]*a[14]-a[10]*a[12];b[8]=a[8]*a[15]-a[11]*a[12];b[9]=a[9]*a[14]-a[10]*a[13];b[10]=a[9]*a[15]-a[11]*a[13];b[11]=a[10]*a[15]-a[11]*a[14];const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
    o[0]=(a[5]*b[11]-a[6]*b[10]+a[7]*b[9])*d;o[1]=(a[2]*b[10]-a[1]*b[11]-a[3]*b[9])*d;o[2]=(a[13]*b[5]-a[14]*b[4]+a[15]*b[3])*d;o[3]=(a[10]*b[4]-a[9]*b[5]-a[11]*b[3])*d;o[4]=(a[6]*b[8]-a[4]*b[11]-a[7]*b[7])*d;o[5]=(a[0]*b[11]-a[2]*b[8]+a[3]*b[7])*d;o[6]=(a[14]*b[2]-a[12]*b[5]-a[15]*b[1])*d;o[7]=(a[8]*b[5]-a[10]*b[2]+a[11]*b[1])*d;o[8]=(a[4]*b[10]-a[5]*b[8]+a[7]*b[6])*d;o[9]=(a[1]*b[8]-a[0]*b[10]-a[3]*b[6])*d;o[10]=(a[12]*b[4]-a[13]*b[2]+a[15]*b[0])*d;o[11]=(a[9]*b[2]-a[8]*b[4]-a[11]*b[0])*d;o[12]=(a[5]*b[7]-a[4]*b[9]-a[6]*b[6])*d;o[13]=(a[0]*b[9]-a[1]*b[7]+a[2]*b[6])*d;o[14]=(a[13]*b[1]-a[12]*b[3]-a[14]*b[0])*d;o[15]=(a[8]*b[3]-a[9]*b[1]+a[10]*b[0])*d;return o}};
/* 鏡頭：位置＋水平角 a＋俯仰 p */
const view=(P,a,p)=>{const ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p),f=[ca*cp,sa*cp,sp],r=[sa,-ca,0],u=[-ca*sp,-sa*sp,cp],D=(q)=>-(q[0]*P[0]+q[1]*P[1]+q[2]*P[2]);return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,D(r),D(u),-D(f),1])};

/* ---------- 下載：網址帶指紋，自己一個快取（換版本不會被清掉、也不會拿到舊的） ---------- */
const CN='pbxhide',base=()=>window.HIDE_BASE||'hide/';
async function grab(f,on){const u=base()+f;let c=null;try{c=await caches.open(CN);const r=await c.match(u);if(r){const b=await r.arrayBuffer();on&&on(b.byteLength);return b}}catch(e){}
  const r=await fetch(u);if(!r.ok)throw Error(f+' '+r.status);const L=[],rd=r.body&&r.body.getReader?r.body.getReader():null;let b;if(rd){let n=0;for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;on&&on(value.length)}b=new Uint8Array(n);let o=0;for(const x of L){b.set(x,o);o+=x.length}b=b.buffer}else{b=await r.arrayBuffer();on&&on(b.byteLength)}
  if(c)try{await c.put(u,new Response(b.slice(0)))}catch(e){}return b}
/* 舊版本的檔案清掉 */
const tidy=async keep=>{try{const c=await caches.open(CN);for(const r of await c.keys())if(!keep.some(k=>r.url.endsWith(k)))await c.delete(r)}catch(e){}};
const inflate=async b=>{const s=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Response(s).arrayBuffer()};
const bmp=async(b,x,y,w,h,z)=>{const o={premultiplyAlpha:'none',colorSpaceConversion:'none'};if(z&&z!==w){o.resizeWidth=o.resizeHeight=z;o.resizeQuality='high'}return x===undefined?createImageBitmap(b,o):createImageBitmap(b,x,y,w,h,o)};

/* ---------- 著色器 ---------- */
const HD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DArray;\n';
const LIT=`
uniform sampler3D shR,shG,shB;uniform vec3 uRoom;uniform vec3 uGN;uniform vec4 uOc[24];uniform int uOn;uniform float uExp;uniform sampler2D uEnv;uniform vec3 uEP;uniform vec3 uCam;uniform float uDim;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 hdr(vec3 c){return pow(c,vec3(2.4))*16.;}
struct SH{vec4 r,g,b;};
SH shAt(vec3 p,vec3 n){vec3 q=clamp((p+n*.10-.12)/(uRoom-.24),0.,1.)*(uGN-1.);q=(q+.5)/uGN;return SH(texture(shR,q),texture(shG,q),texture(shB,q));}
vec3 shE(SH s,vec3 n){vec4 v=vec4(1.,n);return max(vec3(dot(s.r,v),dot(s.g,v),dot(s.b,v)),vec3(.004));}
/* 角色靠近時壓暗旁邊的牆和地：每個角色拆成幾顆球 */
float occ(vec3 p,vec3 n){float o=1.;for(int i=0;i<uOn;i++){vec3 d=uOc[i].xyz-p;float l2=dot(d,d),r=uOc[i].w;if(l2>r*r*26.)continue;float l=sqrt(l2),h=l/r,nl=dot(n,d)/l;float f=max(0.,nl*.85+.15)/max(h*h,1.);f*=1.-smoothstep(3.2,5.,h);o*=1.-min(f*1.15,.86);}return o;}
vec2 oct(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);return n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);}
vec3 envL(vec3 d,float l){float z=256.*exp2(-l),y=512.-exp2(9.-l);vec2 u=clamp((oct(d)*.5+.5)*z,.6,z-.6);return hdr(texture(uEnv,(u+vec2(0.,y))/vec2(256.,512.)).rgb);}
vec3 env(vec3 p,vec3 d,float r){vec3 t=(mix(vec3(0.),uRoom,step(0.,d))-p)/(d+vec3(1e-5));float k=max(min(min(t.x,t.y),t.z),0.);vec3 q=normalize(p+d*k-uEP);float l=clamp(sqrt(r)*5.,0.,4.99),f=floor(l);return mix(envL(q,f),envL(q,min(f+1.,5.)),l-f);}
vec3 brdf(vec3 f0,float r,float nv){vec4 c=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(c.x*c.x,exp2(-9.28*nv))*c.x+c.y;vec2 k=vec2(-1.04,1.04)*a+c.zw;return f0*k.x+k.y;}
vec3 agx(vec3 v){v=mat3(.842479,.0423283,.0423756,.0784336,.878469,.0784336,.0792237,.0791661,.879143)*v;v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);vec3 x=v*v,y=x*x;v=15.5*y*x-40.14*y*v+31.96*y-6.868*x*v+.4298*x+.1191*v-.00232;float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.22));v=l+(v-l)*1.12;v=mat3(1.19688,-.0528969,-.0529716,-.0980209,1.1519,-.0980435,-.0990297,-.0989612,1.15107)*v;return clamp(v,0.,1.);}
vec3 shade(vec3 al,float met,float ro,vec3 n,vec3 E,float oc,vec3 p){vec3 V=normalize(uCam-p);float nv=clamp(dot(n,V),.02,1.);vec3 f0=mix(vec3(.04),al,met);vec3 R=reflect(-V,n);float le=dot(E,vec3(.3,.59,.11));vec3 s=env(p,R,ro)*brdf(f0,ro,nv)*clamp(pow(le/.5,.65),.06,1.5);return al*(1.-met)*E*oc+s*mix(1.,oc,.7);}
vec3 outc(vec3 c){return agx(c*uExp*uDim);}
`;
const VW=HD+`layout(location=0)in vec3 aP;layout(location=1)in vec2 aLE;layout(location=2)in vec2 aN;layout(location=3)in vec2 aA;layout(location=4)in vec2 aU;layout(location=5)in vec2 aV;
uniform mat4 uVP,uM;uniform vec3 uLo,uHi;out vec3 vP,vN;out vec2 vU,vV;out float vA;flat out int vL;flat out float vE;
void main(){vec4 w=uM*vec4(mix(uLo,uHi,aP),1.);vP=w.xyz;vec2 e=aN;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);vN=mat3(uM)*normalize(n);vU=aU;vV=vec2(aV.x,1.-aV.y);vA=aA.x;vL=int(aLE.x+.5);vE=aLE.y/20.;gl_Position=uVP*w;}`;
const FW=HD+LIT+`in vec3 vP,vN;in vec2 vU,vV;in float vA;flat in int vL;flat in float vE;out vec4 O;
uniform sampler2DArray tAd,tAn,tBd,tBn;uniform sampler2D tLm;uniform int uNA,uKind;uniform int uRe[64];uniform vec4 uTint;
/* 人很小、鏡頭貼地，貼圖會放大變糊：很近的地方補上細顆粒 */
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){int L=uRe[vL];vec4 d;vec3 r;if(L<uNA){vec3 q=vec3(vU,float(L));d=texture(tAd,q);r=texture(tAn,q).rgb;}else{vec3 q=vec3(vU,float(L-uNA));d=texture(tBd,q);r=texture(tBn,q).rgb;}
if(d.a<.5)discard;vec3 al=lin(d.rgb);if(vE>0.){O=vec4(outc(al*vE*(vE>3.?1.6:1.)),1.);return;}
float mg=max(length(dFdx(vP)),length(dFdy(vP))),dk=1.-smoothstep(.0003,.0016,mg);if(dk>0.){float a=ns(vP*620.),b=ns(vP*1700.+7.);al*=1.+((a-.5)*.34+(b-.5)*.26*(1.-smoothstep(.0002,.0007,mg)))*dk;}
vec3 g=normalize(vN);if(!gl_FrontFacing)g=-g;
/* 法線貼圖：用畫面上的變化量求切線，不用另外存 */
vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 u1=dFdx(vU),u2=dFdy(vU);vec3 a=cross(dp2,g),b=cross(g,dp1);vec3 T=a*u1.x+b*u2.x,B=a*u1.y+b*u2.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 nx=r.xy*2.-1.;vec3 n=normalize(T*iv*nx.x-B*iv*nx.y+g*sqrt(max(1.-dot(nx,nx),.05)));
float met=step(.535,r.b),ro=clamp((r.b-met*.5)*2.,.06,1.);SH s=shAt(vP,g);vec3 E;/* 粗糙度 1 的地方存成 .5，壓縮後會飄一點，所以金屬從 .535 才算 */
if(uKind==0){vec3 e0=shE(s,g),e1=shE(s,n);E=hdr(texture(tLm,vV).rgb)*clamp(e1/e0,.45,1.7);float f=dot(g-n,g);E*=1.-f*.5;}else E=shE(s,n)*mix(vA*vA,vA,.5);
float oc=occ(vP,g);vec3 c=shade(al,met,ro,n,E,oc,vP);O=vec4(outc(c)*mix(vec3(1.),uTint.rgb,uTint.a),1.);}`;
/* 角色：骨頭蒙皮 */
const SK='layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in uvec4 aB;layout(location=4)in vec4 aW;uniform mat4 uB[11];\nmat4 skin(){return uB[aB.x]*aW.x+uB[aB.y]*aW.y+uB[aB.z]*aW.z+uB[aB.w]*aW.w;}\n';
const VC=HD+SK+'uniform mat4 uVP;out vec3 vP,vN;out vec2 vU;out vec3 vR;void main(){mat4 m=skin();vec3 q=aP*2.;vR=q;vec4 w=m*vec4(q,1.);vP=w.xyz;vN=mat3(m)*aN;vU=aU;gl_Position=uVP*w;}';
const FC=HD+LIT+`in vec3 vP,vN,vR;in vec2 vU;out vec4 O;uniform sampler2D tP;uniform vec4 uRef;uniform vec4 uTint;uniform float uFace,uWet;
void main(){vec3 n=normalize(vN);SH s=shAt(vP,n);float ao=mix(.72,1.,smoothstep(.0,.35,vR.z));vec3 E=shE(s,n)*.8+shE(s,-n)*.12;float oc=mix(1.,occ(vP,n),0.);
vec3 al=vec3(.90,.875,.845);/* 臉：兩顆眼睛、一點腮紅，塗上顏料就蓋掉 */float fx=step(.02,vR.x);vec2 f=vec2(abs(vR.y),vR.z-.665);float ey=smoothstep(.0225,.0195,length((f-vec2(.070,.012))*vec2(1.,.78)))*fx*uFace,hi=smoothstep(.0075,.0055,length(vec2(vR.y-sign(vR.y)*.070+.006,vR.z-.687)))*fx*uFace,bl=smoothstep(.032,.012,length((f-vec2(.112,-.030))*vec2(1.,1.35)))*fx*uFace;float mo=smoothstep(.0052,.0032,abs(length(vec2(vR.y,vR.z-.655))-.020))*step(vR.z,.650)*fx*uFace;al=mix(al,vec3(.93,.50,.46),bl*.55);al=mix(al,vec3(.035,.03,.035),max(ey,mo));al=mix(al,vec3(.95),hi);
vec3 c0=outc(shade(al,0.,mix(.62,.18,max(ey,uWet)),n,E*ao,1.,vP));
vec4 p=texture(tP,vU);if(p.a>0.){vec3 pc=lin(p.rgb/max(p.a,.001));float k=dot(E,vec3(.3,.59,.11))/max(uRef.w,.01);k=mix(1.,clamp(k,.25,1.5),.62)*mix(.86,1.,ao);c0=mix(c0,pow(clamp(pc*k*uDim,0.,1.),vec3(1./2.2)),clamp(p.a,0.,1.));}
O=vec4(c0*mix(vec3(1.),uTint.rgb,uTint.a),1.);}`;
const VQ=HD+'out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;v=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
/* 攤平身體：每一點在「原本站姿」與「現在姿勢」的位置、法線 */
const VUV=HD+SK+'uniform int uPose;out vec3 vP,vN;void main(){vec3 q=aP*2.;if(uPose==1){mat4 m=skin();vP=(m*vec4(q,1.)).xyz;vN=mat3(m)*aN;}else{vP=q;vN=aN;}gl_Position=vec4(aU*2.-1.,0.,1.);}';
const FUV=HD+'in vec3 vP,vN;layout(location=0)out vec4 A;layout(location=1)out vec4 B;void main(){A=vec4(vP,1.);B=vec4(normalize(vN),1.);}';
const FDI=HD+'in vec2 v;uniform sampler2D a,b;layout(location=0)out vec4 A;layout(location=1)out vec4 B;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 q=texelFetch(a,p,0),n=texelFetch(b,p,0);if(q.a<.5){for(int i=0;i<8;i++){ivec2 o=ivec2(i==0||i==4||i==5?1:i==1||i==6||i==7?-1:0,i==2||i==4||i==6?1:i==3||i==5||i==7?-1:0);vec4 k=texelFetch(a,clamp(p+o,ivec2(0),ivec2(511)),0);if(k.a>.5){q=k;n=texelFetch(b,clamp(p+o,ivec2(0),ivec2(511)),0);break;}}}A=q;B=n;}';
/* 一筆：a→b 的膠囊範圍；n 是下筆處的法線，背面塗不到 */
const FST=HD+'in vec2 v;uniform sampler2D tA,tB;uniform vec3 a,b,n;uniform float r,hard;uniform vec4 col;out vec4 O;void main(){vec4 q=texture(tA,v);if(q.a<.5)discard;vec3 N=texture(tB,v).xyz,d=b-a;float t=clamp(dot(q.xyz-a,d)/max(dot(d,d),1e-8),0.,1.);float l=length(q.xyz-a-d*t)/r;float k=smoothstep(1.,hard,l)*smoothstep(-.35,.05,dot(N,n))*col.a;if(k<=.003)discard;O=vec4(col.rgb*k,k);}';
const FCP=HD+'in vec2 v;uniform sampler2D t;out vec4 O;void main(){O=texture(t,v);}';
/* 電腦玩家的偽裝：把背後的景投影到身上，切成一筆一筆的色塊、再偏一點色 */
const FAU=HD+`in vec2 v;uniform sampler2D tA,tB,tS;uniform mat4 uVP;uniform vec3 eye;uniform float q,sd;out vec4 O;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+sd)*43758.5);}
void main(){vec4 p=texture(tA,v);if(p.a<.5)discard;vec3 N=normalize(texture(tB,v).xyz),V=normalize(eye-p.xyz);float f=dot(N,V);vec4 c=uVP*vec4(p.xyz,1.);vec2 u=c.xy/c.w*.5+.5;
float g=mix(9.,64.,q);vec2 z=u*g,i=floor(z),bo=vec2(0.);float bd=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=i+vec2(float(x),float(y));vec2 o=k+.5+(vec2(h(k),h(k+7.3))-.5)*.9;float an=h(k+3.1)*3.14;vec2 d=z-o;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d;float l=length(d*vec2(.62,1.25));if(l<bd){bd=l;bo=o;id=h(k+1.7);}}
vec2 su=mix(bo/g,u,q*q*.55);vec3 col=texture(tS,su).rgb;col+=(vec3(id,h(bo),h(bo+5.))-.5)*mix(.20,.035,q);col=mix(col,vec3(dot(col,vec3(.33)))*vec3(1.06,1.,.92),mix(.28,.0,q));float a=smoothstep(mix(.10,-.25,q),mix(.30,.0,q),f+(h(floor(u*g*.8))-.5)*.25*(1.-q));O=vec4(clamp(col,0.,1.)*a,a);}`;
/* 地上的影子貼片、泡沫粒子 */
const VD=HD+'uniform mat4 uVP;uniform vec4 uQ;uniform float uR;out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);v=p;vec2 q=(p-.5)*uQ.w;float c=cos(uR),s=sin(uR);gl_Position=uVP*vec4(uQ.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c),uQ.z,1.);}';
const FD=HD+'in vec2 v;uniform sampler2D t;out vec4 O;void main(){float a=texture(t,v).r;vec2 e=abs(v-.5)*2.;a=mix(a,1.,smoothstep(.8,1.,max(e.x,e.y)));O=vec4(vec3(mix(.36,1.,pow(a,1.15))),1.);}';
const VB=HD+'layout(location=0)in vec4 aQ;layout(location=1)in vec4 aC;uniform mat4 uVP;uniform float uPx;out vec4 vC;void main(){gl_Position=uVP*vec4(aQ.xyz,1.);gl_PointSize=clamp(aQ.w*uPx/gl_Position.w,1.,220.);vC=aC;}';
const FB=HD+'in vec4 vC;out vec4 O;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float z=sqrt(1.-r);if(vC.a>1.5){/* 光點 */float k=pow(1.-r,2.)*(vC.a-2.);O=vec4(vC.rgb*k,0.);return;}float l=.72+.28*(z*.6-p.y*.5+.3),h=pow(max(0.,dot(normalize(vec3(p.x,-p.y,z)),normalize(vec3(-.4,.6,.7)))),30.);float rim=smoothstep(.55,1.,r);float a=vC.a*(1.-smoothstep(.9,1.,r));O=vec4((vC.rgb*l+h*.6+rim*.06)*a,a);}';
/* 收尾：亮處暈光、暗角、細顆粒 */
const FBR=HD+'in vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;out vec4 O;void main(){vec3 c=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 k=texture(t,v+vec2(float(x),float(y))*px).rgb;c+=max(k-th,0.)*(th>0.?1.6:1.)*(x==0&&y==0?4.:x==0||y==0?2.:1.);}O=vec4(c/16.,1.);}';
const FPO=HD+'in vec2 v;uniform sampler2D t,b1,b2;uniform float tm,vig;uniform vec4 fl;out vec4 O;void main(){vec3 c=texture(t,v).rgb;c+=(texture(b1,v).rgb*.55+texture(b2,v).rgb*.75)*(1.-c*.7);vec2 q=v-.5;c*=1.-dot(q,q)*vig;c+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5)-.5)*.014;c=mix(c,fl.rgb,fl.a);O=vec4(c,1.);}';

async function open(cv,F,on,opt={}){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.keep});if(!gl)throw Error('gl');
  if(typeof DecompressionStream==='undefined')throw Error('old');
  const low=opt.low!==undefined?opt.low:Math.min(screen.width,screen.height)<560,flt=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'),ani=gl.getExtension('EXT_texture_filter_anisotropic');if(!flt)throw Error('old');
  let dead=false;const P={},prog=(k,vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);p['s'+t]=h}gl.linkProgram(p);P[k]={p,vs,fs,U:{}}};
  prog('w',VW,FW);prog('c',VC,FC);prog('uv',VUV,FUV);prog('di',VQ,FDI);prog('st',VQ,FST);prog('cp',VQ,FCP);prog('au',VQ,FAU);prog('d',VD,FD);prog('b',VB,FB);prog('br',VQ,FBR);prog('po',VQ,FPO);
  const fin=k=>{const q=P[k];if(!gl.getProgramParameter(q.p,gl.LINK_STATUS))throw Error(k+' '+gl.getProgramInfoLog(q.p)+gl.getShaderInfoLog(q.p['s'+gl.FRAGMENT_SHADER])+gl.getShaderInfoLog(q.p['s'+gl.VERTEX_SHADER]));const n=gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(q.p,i),m=a.name.replace('[0]','');q.U[m]=gl.getUniformLocation(q.p,a.name)}};
  /* ---- 下載 ---- */
  const tot=Object.values(F.z).reduce((a,b)=>a+b,0);let got=0;const pg=n=>{got+=n;on&&on(Math.min(.92,got/tot*.92))};
  const[gb,bb,lm,en,ad,an,bd,bn]=await Promise.all(['geo','body','lm','env','ad','an','bd','bn'].map(k=>grab(F.f[k],pg)));if(dead)return null;
  const G=await inflate(gb),BD=await inflate(bb),hj=b=>{const n=new Uint32Array(b,0,1)[0];return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]},[J,o0]=hj(G),[BJ,b0]=hj(BD);
  const u8=(r,s=1)=>new Uint8Array(G,o0+r[0],r[1]*s);
  const tex=(T,w,h,i,f,t,d,fi=gl.LINEAR,wr=gl.CLAMP_TO_EDGE)=>{const x=gl.createTexture();gl.bindTexture(T,x);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,fi);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,fi);gl.texParameteri(T,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(T,gl.TEXTURE_WRAP_T,wr);if(T===gl.TEXTURE_2D&&w)gl.texImage2D(T,0,i,w,h,0,f,t,d);return x};
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  const im2=async b=>{const i=await bmp(new Blob([b],{type:'image/webp'}));const x=tex(gl.TEXTURE_2D,0,0,0,0,0,null);if(x){gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,i)}i.close();return x};
  const arr=async(b,n,src,z)=>{const B=new Blob([b],{type:'image/webp'}),x=gl.createTexture(),A=gl.TEXTURE_2D_ARRAY;gl.bindTexture(A,x);gl.texStorage3D(A,Math.log2(z)+1,gl.RGBA8,z,z,Math.max(1,n));const whole=await createImageBitmap(B,{premultiplyAlpha:'none',colorSpaceConversion:'none'});for(let i=0;i<n;i++){const t=await bmp(whole,i%4*src,(i>>2)*src,src,src,z);gl.bindTexture(A,x);gl.texSubImage3D(A,0,0,0,i,z,z,1,gl.RGBA,gl.UNSIGNED_BYTE,t);t.close()}whole.close();gl.generateMipmap(A);gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(ani)gl.texParameterf(A,ani.TEXTURE_MAX_ANISOTROPY_EXT,low?4:8);return x};
  const T={};T.lm=await im2(lm);T.env=await im2(en);on&&on(.94);T.ad=await arr(ad,J.nA,1024,1024);T.an=await arr(an,J.nA,512,512);on&&on(.97);T.bd=await arr(bd,J.nB,512,512);T.bn=await arr(bn,J.nB,512,low?256:512);
  {const[x,y,z]=J.grid,n=x*y*z*4,a=new Uint16Array(G.slice(o0+J.sh[0],o0+J.sh[0]+J.sh[1]*2));['shR','shG','shB'].forEach((k,i)=>{const t=T[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.LINEAR);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.CLAMP_TO_EDGE);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA16F,x,y,z,0,gl.RGBA,gl.HALF_FLOAT,a.subarray(i*n,i*n+n))})}
  /* ---- 幾何 ---- */
  const mesh=g=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,u8(g.v),gl.STATIC_DRAW);const s=20,A=(l,n,t,nr,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,nr,s,o)};A(0,3,gl.UNSIGNED_SHORT,true,0);A(1,2,gl.UNSIGNED_BYTE,false,6);A(2,2,gl.BYTE,true,8);A(3,2,gl.UNSIGNED_BYTE,true,10);A(4,2,gl.HALF_FLOAT,false,12);A(5,2,gl.UNSIGNED_SHORT,true,16);const i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);let ix=new Uint32Array(G.slice(o0+g.i[0],o0+g.i[0]+g.i[1]*4)),ty=gl.UNSIGNED_INT;const I0=ix;if(g.n<65536){ix=new Uint16Array(ix);ty=gl.UNSIGNED_SHORT}gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);return{v,n:I0.length,ty,lo:g.lo,hi:g.hi,g,I0}};
  const ST=mesh(J.st),SKY=J.sky.map(mesh),PR=J.props.map(p=>{const m=mesh(p);m.foot=tex(gl.TEXTURE_2D,64,64,gl.R8,gl.RED,gl.UNSIGNED_BYTE,u8(p.foot));return m});
  const BM=(()=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);const vb=new Uint8Array(BD,b0,BJ.n*24);gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);const A=(l,n,t,nr,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,nr,24,o)};A(0,3,gl.SHORT,true,0);A(1,3,gl.BYTE,true,8);A(2,2,gl.UNSIGNED_SHORT,true,12);gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,24,16);A(4,4,gl.UNSIGNED_BYTE,true,20);const i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);const ix=new Uint16Array(BD.slice(b0+BJ.n*24,b0+BJ.n*24+BJ.ni*2));gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);const dv=new DataView(BD,b0),X=new Float32Array(BJ.n*3),W=[],Bn=[];for(let k=0;k<BJ.n;k++){for(let c=0;c<3;c++)X[k*3+c]=dv.getInt16(k*24+c*2,true)/16384;for(let c=0;c<4;c++){Bn.push(vb[k*24+16+c]);W.push(vb[k*24+20+c]/255)}}return{v,n:BJ.ni,ix,X,W,Bn,nv:BJ.n}})();
  const QV=gl.createVertexArray();
  Object.keys(P).forEach(fin);on&&on(1);
  /* ---- 畫布 ---- */
  const use=k=>{gl.useProgram(P[k].p);return P[k].U},bt=(u,l,T_,x)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(T_,x);if(l)gl.uniform1i(l,u)};
  const fb=(...t)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));if(t.length>1)gl.drawBuffers(t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return f};
  const target=(w,h,ms)=>{const c=tex(gl.TEXTURE_2D,w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null),f=fb(c),R={w,h,c,f};const rb=(fmt,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);if(ms)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,fmt,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);return r};if(ms){R.m=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.m);R.a=rb(gl.RGBA8,gl.COLOR_ATTACHMENT0)}R.d=rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);R.free=()=>{gl.deleteTexture(c);gl.deleteFramebuffer(f);R.m&&gl.deleteFramebuffer(R.m);R.a&&gl.deleteRenderbuffer(R.a);gl.deleteRenderbuffer(R.d)};return R};
  let RT=null,B1=null,B2=null;const size=(w,h)=>{if(RT&&RT.w===w&&RT.h===h)return;[RT,B1,B2].forEach(x=>x&&x.free());cv.width=w;cv.height=h;RT=target(w,h,4);B1=target(w>>2||1,h>>2||1);B2=target(w>>4||1,h>>4||1)};
  const SM=target(96,96),SH_=target(512,512);
  const full=()=>{gl.bindVertexArray(QV);gl.drawArrays(gl.TRIANGLES,0,3)};
  /* ---- 身體攤平圖 ---- */
  const uvT=()=>{const m=()=>tex(gl.TEXTURE_2D,512,512,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,gl.NEAREST);const a=m(),b=m();return{a,b,f:fb(a,b)}};let U0=uvT(),U1=uvT(),UT=uvT();const EYE=new Float32Array(16*11);for(let i=0;i<11;i++)EYE.set(M.S(1),i*16);
  const unwrap=(dst,B)=>{gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.viewport(0,0,512,512);const u=use('uv');gl.uniform1i(u.uPose,B?1:0);gl.uniformMatrix4fv(u.uB,false,B||EYE);gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(BM.v);gl.drawElements(gl.TRIANGLES,BM.n,gl.UNSIGNED_SHORT,0);let s=dst,d=UT;const q=use('di');for(let i=0;i<4;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);bt(0,q.a,gl.TEXTURE_2D,s.a);bt(1,q.b,gl.TEXTURE_2D,s.b);full();[s,d]=[d,s]}};unwrap(U0);
  const paintNew=()=>{const c=tex(gl.TEXTURE_2D,512,512,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null),f=fb(c);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{c,f}},paintFree=p=>{if(p){gl.deleteTexture(p.c);gl.deleteFramebuffer(p.f)}},paintClear=p=>{gl.bindFramebuffer(gl.FRAMEBUFFER,p.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)};
  /* 塗一段；s={a,b,n,r,c:[r,g,b] 0~1,o,hard} */
  const stroke=(p,s)=>{gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(s.erase?gl.ZERO:gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.viewport(0,0,512,512);gl.bindFramebuffer(gl.FRAMEBUFFER,p.f);const u=use('st');bt(0,u.tA,gl.TEXTURE_2D,U0.a);bt(1,u.tB,gl.TEXTURE_2D,U0.b);gl.uniform3fv(u.a,s.a);gl.uniform3fv(u.b,s.b);gl.uniform3fv(u.n,s.n);gl.uniform1f(u.r,s.r);gl.uniform1f(u.hard,s.hard===undefined?.72:s.hard);gl.uniform4f(u.col,s.c[0],s.c[1],s.c[2],s.o||1);full();gl.disable(gl.BLEND)};
  const fill=(p,c)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,p.f);gl.clearColor(c[0],c[1],c[2],1);gl.clear(gl.COLOR_BUFFER_BIT)};
  const copy=(d,s)=>{gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,512,512);gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);const u=use('cp');bt(0,u.t,gl.TEXTURE_2D,s.c);full()};
  /* ---- 共用燈光參數 ---- */
  const E3=(p,n)=>{/* CPU 版光探針：角色基準亮度用 */const[x,y,z]=J.grid,q=[0,1,2].map(i=>clampf((p[i]-.12)/(J.size[i]-.24),0,1)*(J.grid[i]-1)),a=[];for(let c=0;c<3;c++){let s=0;for(let k=0;k<8;k++){const i=q.map((v,j)=>{const f=Math.min(J.grid[j]-2,Math.floor(v)),t=v-f;return k>>j&1?[f+1,t]:[f,1-t]}),w=i[0][1]*i[1][1]*i[2][1];if(w){const o=(c*x*y*z+i[2][0]*x*y+i[1][0]*x+i[0][0])*4;s+=w*(half(o)+(n?half(o+1)*n[0]+half(o+2)*n[1]+half(o+3)*n[2]:0))}}a.push(Math.max(s,.004))}return a},SHU=new Uint16Array(G.slice(o0+J.sh[0],o0+J.sh[0]+J.sh[1]*2)),half=i=>{const h=SHU[i],e=h>>10&31,f=h&1023,s=h&32768?-1:1;return e?s*2**(e-15)*(1+f/1024):s*2**-14*f/1024},clampf=(v,a,b)=>v<a?a:v>b?b:v;
  const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
  let EX=F.exp||1,dim=1,oc=new Float32Array(96),on_=0,VP=null,cam=null;
  const lit=u=>{gl.uniform3fv(u.uRoom,J.size);gl.uniform3fv(u.uGN,J.grid);bt(0,u.shR,gl.TEXTURE_3D,T.shR);bt(1,u.shG,gl.TEXTURE_3D,T.shG);bt(2,u.shB,gl.TEXTURE_3D,T.shB);bt(3,u.uEnv,gl.TEXTURE_2D,T.env);gl.uniform3fv(u.uEP,J.env);gl.uniform3fv(u.uCam,cam);gl.uniform1f(u.uExp,EX);gl.uniform1f(u.uDim,dim);if(u.uOc)gl.uniform4fv(u.uOc,oc);if(u.uOn)gl.uniform1i(u.uOn,on_)};
  const RE=new Int32Array(64);J.remap.forEach((v,i)=>RE[i]=v);
  const drawM=(u,m,mat,tint)=>{gl.uniform3fv(u.uLo,m.lo);gl.uniform3fv(u.uHi,m.hi);gl.uniformMatrix4fv(u.uM,false,mat);gl.uniform4fv(u.uTint,tint||[1,1,1,0]);gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.n,m.ty,0)};const ID=M.S(1);
  /* 把場景畫進目前的畫布。o={props:[{i,m,tint}],chars:[{B,paint,ref,tint,face,wet,sph}],fx:Float32Array,nfx} */
  function scene(o){
    on_=0;const L=[];for(const c of o.chars||[])if(c.sph&&!c.noOc)for(const s of c.sph)L.push([...s,Math.hypot(s[0]-cam[0],s[1]-cam[1],s[2]-cam[2])]);if(L.length>24)L.sort((a,b)=>a[4]-b[4]);for(const s of L.slice(0,24))oc.set(s.slice(0,4),on_++*4);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    const u=use('w');lit(u);bt(4,u.tAd,gl.TEXTURE_2D_ARRAY,T.ad);bt(5,u.tAn,gl.TEXTURE_2D_ARRAY,T.an);bt(6,u.tBd,gl.TEXTURE_2D_ARRAY,T.bd);bt(7,u.tBn,gl.TEXTURE_2D_ARRAY,T.bn);bt(8,u.tLm,gl.TEXTURE_2D,T.lm);gl.uniform1i(u.uNA,J.nA);gl.uniform1iv(u.uRe,RE);gl.uniformMatrix4fv(u.uVP,false,VP);
    gl.uniform1i(u.uKind,1);for(const p of o.props||[])drawM(u,PR[p.i],p.m,p.tint);
    const cu=use('c');lit(cu);gl.uniformMatrix4fv(cu.uVP,false,VP);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);for(const c of o.chars||[]){gl.uniformMatrix4fv(cu.uB,false,c.B);bt(4,cu.tP,gl.TEXTURE_2D,c.paint.c);gl.uniform4f(cu.uRef,0,0,0,c.ref||.5);gl.uniform4fv(cu.uTint,c.tint||[1,1,1,0]);gl.uniform1f(cu.uFace,c.face===undefined?1:c.face);gl.uniform1f(cu.uWet,c.wet||0);gl.bindVertexArray(BM.v);gl.drawElements(gl.TRIANGLES,BM.n,gl.UNSIGNED_SHORT,0)}gl.disable(gl.CULL_FACE);
    use('w');bt(4,null,gl.TEXTURE_2D_ARRAY,T.ad);gl.uniform1i(u.uKind,0);drawM(u,ST,ID);for(const s of SKY)drawM(u,s,ID);
    /* 道具腳下的影子 */const d=use('d');gl.uniformMatrix4fv(d.uVP,false,VP);gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);gl.bindVertexArray(QV);for(const p of o.props||[]){if(p.air)continue;const f=PR[p.i];bt(0,d.t,gl.TEXTURE_2D,f.foot);gl.uniform4f(d.uQ,p.m[12],p.m[13],p.m[14]+.004+(p.m[14]<.03?.014:0),f.g.fz);gl.uniform1f(d.uR,Math.atan2(p.m[1],p.m[0]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.disable(gl.POLYGON_OFFSET_FILL);
    if(o.nfx){const b=use('b');gl.uniformMatrix4fv(b.uVP,false,VP);gl.uniform1f(b.uPx,o.px||600);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(FXV);gl.bindBuffer(gl.ARRAY_BUFFER,FXB);gl.bufferData(gl.ARRAY_BUFFER,o.fx.subarray(0,o.nfx*8),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,o.nfx)}
    gl.depthMask(true);gl.disable(gl.BLEND)}
  const FXV=gl.createVertexArray(),FXB=gl.createBuffer();gl.bindVertexArray(FXV);gl.bindBuffer(gl.ARRAY_BUFFER,FXB);for(const[l,o]of[[0,0],[1,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o)}gl.bindVertexArray(null);
  const fov=(w,h,z=1)=>{const as=w/h;return as<1?2*Math.atan(Math.tan(.475*z)/as*(as<.6?.93:1)):1.12*z};
  const setCam=(c,w,h,off)=>{cam=c.p;const fy=c.fy||fov(w,h,c.z||1),pr=M.persp(fy,w/h,c.near||.008,40);if(off){pr[8]=off[0];pr[9]=off[1]}VP=M.mul(pr,view(c.p,c.a,c.t));return fy};
  const clear=()=>{gl.clearColor(.02,.02,.025,1);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
  function frame(o){const w=RT.w,h=RT.h,fy=setCam(o.cam,w,h,o.off);o.px=h/Math.tan(fy/2)/1;dim=o.dim===undefined?1:o.dim;gl.bindFramebuffer(gl.FRAMEBUFFER,RT.m);gl.viewport(0,0,w,h);clear();scene(o);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.m);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST);let u=use('br');const pass=(d,s,th)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);bt(0,u.t,gl.TEXTURE_2D,s.c);gl.uniform2f(u.px,1.5/d.w*.75,1.5/d.h*.75);gl.uniform1f(u.th,th);full()};pass(B1,RT,.80);pass(B2,B1,0);
    u=use('po');gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);bt(0,u.t,gl.TEXTURE_2D,RT.c);bt(1,u.b1,gl.TEXTURE_2D,B1.c);bt(2,u.b2,gl.TEXTURE_2D,B2.c);gl.uniform1f(u.tm,performance.now()%977);gl.uniform1f(u.vig,o.vig===undefined?.42:o.vig);gl.uniform4fv(u.fl,o.flash||[0,0,0,0]);full();dim=1;return VP}
  /* 吸色：讀場景畫面（還沒加暈光）的一小塊平均。x,y 是 0~1，左上角原點 */
  const px4=new Uint8Array(4*25),pick=(x,y)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,RT.f);const X=clampf(Math.round(x*RT.w)-2,0,RT.w-5),Y=clampf(Math.round((1-y)*RT.h)-2,0,RT.h-5);gl.readPixels(X,Y,5,5,gl.RGBA,gl.UNSIGNED_BYTE,px4);const a=[0,0,0];for(let i=0;i<25;i++)for(let c=0;c<3;c++)a[c]+=px4[i*4+c]/25/255;return a};
  /* 放大鏡用：以那一點為中心讀 n×n 的畫面（左上角開始） */const zoomPx=(x,y,n)=>{const b=new Uint8Array(n*n*4),o=new Uint8ClampedArray(n*n*4),h=n>>1;gl.bindFramebuffer(gl.FRAMEBUFFER,RT.f);gl.readPixels(Math.round(x*RT.w)-h,Math.round((1-y)*RT.h)-h,n,n,gl.RGBA,gl.UNSIGNED_BYTE,b);for(let r=0;r<n;r++)o.set(b.subarray((n-1-r)*n*4,(n-r)*n*4),r*n*4);for(let i=3;i<o.length;i+=4)o[i]=255;return o};
  /* 看得出來的程度：從鬼的眼睛看過去，有這個人、沒有這個人差多少（0 完全融入～1 超明顯） */
  const pA=new Uint8Array(96*96*4),pB=new Uint8Array(96*96*4),pMk=new Uint8Array(96*96*4),WHT=[1,1,1,0];
  function contrast(eye,ch,o){const c=ch.mid,d=[c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]],l=Math.hypot(...d);const cm={p:eye,a:Math.atan2(d[1],d[0]),t:Math.asin(d[2]/l),fy:2*Math.atan(.62*K/Math.max(l,.62*K)),near:.01};setCam(cm,96,96);const rd=(ch2,b,tint)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,SM.f);gl.viewport(0,0,96,96);clear();scene({props:o.props,chars:ch2});gl.readPixels(0,0,96,96,gl.RGBA,gl.UNSIGNED_BYTE,b)};rd(o.chars.filter(x=>x!==ch),pA);rd(o.chars,pB);const t=ch.tint;ch.tint=[0,0,0,1];rd(o.chars.map(x=>x===ch?Object.assign({},ch,{noOc:0}):x),pMk);ch.tint=t;
    let n=0,s=0,big=0,sr=0,sg=0,sb=0;for(let i=0;i<96*96*4;i+=4){if(pMk[i]+pMk[i+1]+pMk[i+2]>6||pB[i]+pB[i+1]+pB[i+2]<9)continue;const r=(pA[i]-pB[i])/255,g=(pA[i+1]-pB[i+1])/255,b=(pA[i+2]-pB[i+2])/255;const q=Math.sqrt(r*r*.9+g*g*1.6+b*b*.5);n++;s+=q;if(q>.16)big++;sr+=r;sg+=g;sb+=b}if(n<14)return{k:0,n};const av=s/n,bias=Math.sqrt(sr*sr*.9+sg*sg*1.6+sb*sb*.5)/n;return{k:clampf(av*1.7+bias*1.6+big/n*.42-.08,0,1),n:n/9216,av,bias}}
  /* 電腦玩家自動偽裝：站在 eye 看過去，把背後的景畫到身上。q 0~1 手藝 */
  function camo(p,ch,eye,o,q,seed){const c=ch.mid,d=[c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]],l=Math.hypot(...d);setCam({p:eye,a:Math.atan2(d[1],d[0]),t:Math.asin(d[2]/l),fy:2*Math.atan(.75*K/l),near:.01},512,512);gl.bindFramebuffer(gl.FRAMEBUFFER,SH_.f);gl.viewport(0,0,512,512);clear();scene({props:o.props,chars:o.chars.filter(x=>x!==ch)});unwrap(U1,ch.B);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.viewport(0,0,512,512);gl.bindFramebuffer(gl.FRAMEBUFFER,p.f);const u=use('au');bt(0,u.tA,gl.TEXTURE_2D,U1.a);bt(1,u.tB,gl.TEXTURE_2D,U1.b);bt(2,u.tS,gl.TEXTURE_2D,SH_.c);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.eye,eye);gl.uniform1f(u.q,q);gl.uniform1f(u.sd,seed%97);
    /* 先打一層周圍的平均色，側面和背面才不會露白 */gl.bindFramebuffer(gl.FRAMEBUFFER,SH_.f);const t=new Uint8Array(4*64*64);gl.readPixels(224,224,64,64,gl.RGBA,gl.UNSIGNED_BYTE,t);let a=[0,0,0];for(let i=0;i<t.length;i+=4)for(let k=0;k<3;k++)a[k]+=t[i+k]/255/4096;fill(p,a);full();gl.disable(gl.BLEND)}
  /* ---- 射線：場景三角形的格子索引，貼牆、鏡頭防穿牆、看不看得到都用它 ---- */
  const mkRay=(g,I,cs,of,dim)=>{const dv=new DataView(G,o0+g.v[0]),n=g.n,X=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)X[i*3+c]=g.lo[c]+dv.getUint16(i*20+c*2,true)/65535*(g.hi[c]-g.lo[c])-of[c];const N=dim.map(s=>Math.ceil(s/cs)+1),cell=new Map(),key=(a,b,c)=>(c*N[1]+b)*N[0]+a;for(let t=0;t<I.length;t+=3){const lo=[9,9,9].map(()=>1e9),hi=[-1e9,-1e9,-1e9];for(let k=0;k<3;k++)for(let c=0;c<3;c++){const v=X[I[t+k]*3+c];lo[c]=Math.min(lo[c],v);hi[c]=Math.max(hi[c],v)}const a=lo.map((v,c)=>clampf(Math.floor((v-.001)/cs),0,N[c]-1)),b=hi.map((v,c)=>clampf(Math.floor((v+.001)/cs),0,N[c]-1));for(let z=a[2];z<=b[2];z++)for(let y=a[1];y<=b[1];y++)for(let x=a[0];x<=b[0];x++){/* 大面積的牆只放進真的碰到的格子：格子中心離平面太遠就略過 */const q=key(x,y,z);let l=cell.get(q);if(!l)cell.set(q,l=[]);l.push(t)}}
    const st=new Int32Array(I.length/3);let sn=0;
    return(o,d,max=20)=>{sn++;let best=max,bt_=-1,bu=0,bv=0;const c=o.map((v,i)=>clampf(Math.floor(v/cs),0,N[i]-1)),sp=d.map(v=>v>0?1:-1),dl=d.map(v=>Math.abs(cs/(v||1e-9))),tm=d.map((v,i)=>((v>0?(c[i]+1)*cs-o[i]:c[i]*cs-o[i])/(v||1e-9)));let t0=0;while(t0<=best){const l=cell.get(key(c[0],c[1],c[2]));if(l)for(const t of l){if(st[t/3]===sn)continue;st[t/3]=sn;const i=I[t]*3,j=I[t+1]*3,k=I[t+2]*3,e1x=X[j]-X[i],e1y=X[j+1]-X[i+1],e1z=X[j+2]-X[i+2],e2x=X[k]-X[i],e2y=X[k+1]-X[i+1],e2z=X[k+2]-X[i+2],px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const iv=1/det,tx=o[0]-X[i],ty=o[1]-X[i+1],tz=o[2]-X[i+2],u=(tx*px+ty*py+tz*pz)*iv;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*iv;if(v<0||u+v>1)continue;const h=(e2x*qx+e2y*qy+e2z*qz)*iv;if(h>1e-4&&h<best){best=h;bt_=t;bu=e1y*e2z-e1z*e2y;bv=[bu,e1z*e2x-e1x*e2z,e1x*e2y-e1y*e2x]}}
        const ax=tm[0]<tm[1]?tm[0]<tm[2]?0:2:tm[1]<tm[2]?1:2;t0=tm[ax];tm[ax]+=dl[ax];c[ax]+=sp[ax];if(c[ax]<0||c[ax]>=N[ax])break}
      if(bt_<0)return null;const l=Math.hypot(...bv)||1;let nn=bv.map(v=>v/l);if(nn[0]*d[0]+nn[1]*d[1]+nn[2]*d[2]>0)nn=nn.map(v=>-v);return{t:best,n:nn,p:[o[0]+d[0]*best,o[1]+d[1]*best,o[2]+d[2]*best]}}};
  const RAY0=mkRay(J.st,ST.I0,.25,[0,0,0],J.size);
  /* 家具也要擋：每種道具第一次用到時建一份自己的索引，再換到道具的座標去打 */
  const PRY=[],pray=i=>PRY[i]||(PRY[i]=(()=>{const g=J.props[i],of=g.lo.map(x=>x-.01),dim=g.hi.map((x,k)=>x-g.lo[k]+.02);return{f:mkRay(g,PR[i].I0,Math.max(.03,Math.max(...dim)/10),of,dim),of,dim}})());
  const INS=J.inst.map(([i,x,y,z,a])=>{const g=J.props[i];return{i,x,y,z,c:Math.cos(a),s:Math.sin(a),lo:g.lo,hi:g.hi}});
  const RAY=(o,d,max=20)=>{let b=RAY0(o,d,max);for(let k=0;k<INS.length;k++){if(OFF.has(k))continue;const q=INS[k],X=o[0]-q.x,Y=o[1]-q.y,O=[X*q.c+Y*q.s,Y*q.c-X*q.s,o[2]-q.z],D=[d[0]*q.c+d[1]*q.s,d[1]*q.c-d[0]*q.s,d[2]];let t0=0,t1=b?b.t:max;for(let i=0;i<3&&t0<=t1;i++){const u=(q.lo[i]-O[i])/(D[i]||1e-9),w=(q.hi[i]-O[i])/(D[i]||1e-9);t0=Math.max(t0,Math.min(u,w));t1=Math.min(t1,Math.max(u,w))}if(t0>t1)continue;
    const P=pray(q.i),e=Math.max(0,t0-.005),h=P.f(O.map((v,i)=>v+D[i]*e-P.of[i]),D,(b?b.t:max)-e);if(h){const t=h.t+e,n=h.n;b={t,n:[n[0]*q.c-n[1]*q.s,n[0]*q.s+n[1]*q.c,n[2]],p:[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t]}}}return b};
  /* 走路用的方塊格：10 公分一格 */
  const VB_=u8(J.vox),VN=J.vn,vox=(x,y,z)=>{if(x<0||y<0||z<0||x>=VN[0]||y>=VN[1])return 1;if(z>=VN[2])return 0;const i=(z*VN[1]+y)*VN[0]+x;return VB_[i>>3]>>(i&7)&1||(VI?VI[i]:0)};
  /* 可以搬走的道具另外記：off 是這一局抽走的 */let VI=null,OFF=new Set();const setOff=off=>{OFF=new Set(off);if(!J.ivx)return;VI=new Uint8Array(VN[0]*VN[1]*VN[2]);J.ivx.forEach((r,k)=>{if(off.includes(k))return;for(const i of new Uint32Array(G.slice(o0+r[0],o0+r[0]+r[1]*4)))VI[i]=1})};setOff([]);
  /* 點到身體的哪裡：射線打蒙皮後的三角形，回傳原本站姿的位置與法線 */
  const SKP=new Float32Array(BM.nv*3);const skinAll=B=>{const X=BM.X,W=BM.W,K=BM.Bn;for(let i=0;i<BM.nv;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2];let a=0,b=0,c=0;for(let k=0;k<4;k++){const w=W[i*4+k];if(!w)continue;const m=K[i*4+k]*16;a+=w*(B[m]*x+B[m+4]*y+B[m+8]*z+B[m+12]);b+=w*(B[m+1]*x+B[m+5]*y+B[m+9]*z+B[m+13]);c+=w*(B[m+2]*x+B[m+6]*y+B[m+10]*z+B[m+14])}SKP[i*3]=a;SKP[i*3+1]=b;SKP[i*3+2]=c}},bounds=B=>{skinAll(B);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<SKP.length;i++){const c=i%3,q=SKP[i];if(q<lo[c])lo[c]=q;if(q>hi[c])hi[c]=q}return{lo,hi}};
  function hitBody(B,o,d){const X=BM.X;skinAll(B);
    let best=1e9,r=null;const I=BM.ix,Q=SKP;for(let t=0;t<I.length;t+=3){const i=I[t]*3,j=I[t+1]*3,k=I[t+2]*3,e1x=Q[j]-Q[i],e1y=Q[j+1]-Q[i+1],e1z=Q[j+2]-Q[i+2],e2x=Q[k]-Q[i],e2y=Q[k+1]-Q[i+1],e2z=Q[k+2]-Q[i+2],px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(det<1e-12)continue;const iv=1/det,tx=o[0]-Q[i],ty=o[1]-Q[i+1],tz=o[2]-Q[i+2],u=(tx*px+ty*py+tz*pz)*iv;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*iv;if(v<0||u+v>1)continue;const h=(e2x*qx+e2y*qy+e2z*qz)*iv;if(h>1e-4&&h<best){best=h;const w=1-u-v,P=c=>X[i+c]*w+X[j+c]*u+X[k+c]*v,a=[X[j]-X[i],X[j+1]-X[i+1],X[j+2]-X[i+2]],b=[X[k]-X[i],X[k+1]-X[i+1],X[k+2]-X[i+2]],n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;r={t:h,p:[P(0),P(1),P(2)],n:n.map(z=>z/l)}}}return r}
  /* 畫面上一點 → 射線（x,y 0~1 左上原點） */
  const rayAt=(x,y)=>{const i=M.inv(VP),q=z=>{const X=x*2-1,Y=1-y*2,w=i[3]*X+i[7]*Y+i[11]*z+i[15];return[0,1,2].map(k=>(i[k]*X+i[4+k]*Y+i[8+k]*z+i[12+k])/w)},a=q(-1),b=q(1),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return{o:cam.slice(),d:d.map(v=>v/l)}};
  const proj=p=>{const w=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];return w<=.01?null:[(VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12])/w*.5+.5,.5-(VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13])/w*.5,w]};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();opt.lost&&opt.lost()});
  return{gl,J,BJ,low,size,frame,pick,zoomPx,contrast,camo,ray:RAY,vox,setOff,bounds,hitBody,rayAt,proj,paintNew,paintFree,paintClear,stroke,fill,copy,lightAt:(p,n)=>E3(p,n),lum:(p,n)=>lum(E3(p,n)),setExp:e=>EX=e,free(){dead=true;const x=gl.getExtension('WEBGL_lose_context');opt.lost=null;x&&x.loseContext()}}}
return{open,M,view,tidy,K}})();
