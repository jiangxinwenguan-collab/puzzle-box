/* ===== 後院挖到地心：畫圖 DGL（WebGL2） =====
   G=DGL.make(gl)；每一格：G.begin() → G.spr／G.pt／G.light 排進去 → G.draw(W,鏡頭,…)。
   地層是一個全螢幕著色器：格子密度做出圓角邊，往深處走幾步畫出坑道的側壁，岩石用真的照片加高度，車燈和附近的光源一起打光。
   世界座標：一格＝1，x 往右、y 往下，格子中心在整數。 */
const DGL=(()=>{const {LY,W:WD,LH}=DGD,H=DGM.H,NL=14;
const COM=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
uniform vec4 uC;/* 鏡頭 x y 半寬 半高 */uniform vec4 uP;/* 車 x y 燈距 角度 */uniform vec3 uA0;uniform float uT;
uniform vec4 uL[${NL}];uniform vec3 uK[${NL}];uniform int uN;uniform float uUp,uLamp;
const float PK=.105;
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec2 eyeC(){return uC.xy+vec2(0.,-2.6);}
/* n：y 往下；回傳打在上面的光 */
vec3 lit(vec2 p,vec3 n,vec3 amb,float gl,float sh){vec2 d=uP.xy-p;float r=length(d);vec2 f=vec2(cos(uP.w),sin(uP.w));float c=r>.01?dot(-d/r,f):1.;float rr=uP.z*(.9+.38*smoothstep(.1,1.,c));float a=1.-smoothstep(rr*.22,rr,r);
 vec3 L=normalize(vec3(d,1.25));vec3 o=amb*(.72+.28*n.z-.22*n.y);o+=vec3(1.34,1.16,.90)*a*(.28+.9*max(0.,dot(n,L)))*sh*uLamp;
 if(gl>0.){vec3 hv=normalize(L+vec3(0,0,1));o+=vec3(1.3,1.2,1.)*gl*a*sh*pow(max(0.,dot(n,hv)),26.);}
 for(int i=0;i<uN;i++){vec2 q=uL[i].xy-p;float s=length(q)/uL[i].z;if(s>1.)continue;float w=(1.-s)*(1.-s)*uL[i].w;o+=uK[i]*w*(.35+.95*max(0.,dot(n,normalize(vec3(q,.9)))));}return o;}
`;
const VQ=`#version 300 es
in vec2 aP;out vec2 vU;void main(){vU=aP;gl_Position=vec4(aP,0,1);}`;
const FQ=COM+`in vec2 vU;out vec4 oC;
uniform sampler2D uG,uS,uW;uniform sampler2DArray uR,uH;uniform vec3 uLc[13],uLb[13],uLa[13];uniform int uTx[13];uniform vec3 uS0,uS1;uniform vec4 uGr;uniform float uDk,uTd;
vec3 jel(int t){return t==14?vec3(1.3,.34,.56):t==15?vec3(.34,1.05,.62):vec3(1.35,.92,.26);}
vec3 lavc(vec2 w){float b=vn(w*2.2+vec2(uT*.22,uT*.1))*.65+vn(w*5.+vec2(-uT*.3,uT*.2))*.35;vec3 c=mix(vec3(.85,.14,.02),vec3(1.9,.95,.18),smoothstep(.34,.68,b));return mix(c,vec3(.22,.05,.03),smoothstep(.36,.24,b)*.8);}
const vec2 SZ=vec2(${WD}.,${H}.);
float dn(vec2 p){if(p.y<-.5)return 0.;vec2 q=p,i=floor(q),f=q-i;f=clamp((f-.5)*1.75+.5,0.,1.);return texture(uS,(i+f+.5)/SZ).r;}
vec4 cell(vec2 p){ivec2 c=ivec2(floor(p+.5));if(c.y<0)return vec4(0);c=clamp(c,ivec2(0),ivec2(${WD-1},${H-1}));return texelFetch(uG,c,0);}
/* 裂縫：格子狀的多邊形邊線 */
vec3 vor(vec2 p){vec2 n=floor(p),f=fract(p),mg=vec2(0),mr=vec2(0);float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=vec2(h2(n+g),h2(n+g+19.7)),r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}float id=h2(n+mg+3.1);md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),o=vec2(h2(n+g),h2(n+g+19.7)),r=g+o-f;if(dot(mr-r,mr-r)>.00001)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec3(md,id,0);}
int lay(vec2 p){return clamp(int(floor((p.y+(vn(p*.55)-.5)*3.4)/${LH}.)),0,11);}
vec3 rock(vec2 p,float s,inout vec3 n,float k){vec2 u=p*.17;u.y+=s*.37;vec3 q=vec3(u,s);float e=.0042;float a=texture(uH,q).r,b=texture(uH,q+vec3(e,0,0)).r,c=texture(uH,q+vec3(0,e,0)).r;n.xy+=vec2(a-b,a-c)*k;vec3 t=texture(uR,q).rgb;return t*(.62+.55*a);}
void main(){vec2 p=uC.xy+vU*vec2(uC.z,-uC.w),C=eyeC();vec3 col=vec3(0);
 float wob=(vn(p*2.3)-.5)*.34+(vn(p*6.1)-.5)*.16;
 float d0=dn(p)+wob;int li=lay(p);float dep=smoothstep(-1.,7.,p.y);vec3 amb=mix(uS1*.95+.25,uLa[li],dep)*mix(1.,uDk,dep);
 if(d0>.5){/* 正面的岩石 */
  vec2 w=vec2(vn(p*1.9+7.),vn(p*1.9+31.))-.5;vec4 c=cell(p+w*.34);int t=int(c.r*255.+.5);if(t==0||t==3||t==5||t==13){c=cell(p);t=int(c.r*255.+.5);}if(t==0||t==3||t==5||t==13){t=1;}
  float tx=float(uTx[li]);vec3 tc=uLc[li];float gl=.12,k=3.4;
  if(t==2){tx=14.;tc*=vec3(.56,.58,.66);gl=.35;k=4.6;}else if(t==4){tc=vec3(1.55,1.22,.72);k=1.2;tx=0.;}else if(t==6){tx=5.;tc=vec3(.74,1.04,1.38);gl=1.5;k=2.;}else if(t==7){tx=12.;tc*=vec3(1.02,.98,.94);k=5.;}else if(t==8||t==12){tx=13.;tc*=vec3(.86,.95,1.02);gl=1.1;k=5.;}else if(t==10){tx=15.;tc=vec3(.34,.33,.40);gl=.4;k=5.;}else if(t>13){tx=0.;tc=vec3(.01);gl=2.4;k=.2;}else if(t==11){tx=15.;tc=mix(uLc[li],vec3(1.),.3)*vec3(.72,.62,.6);gl=.6;k=5.;}
  vec3 n=vec3(0,0,1);vec3 al=rock(p,tx,n,k)*tc;float em=0.;
  if(t==4){float r=sin((p.y+vn(p*1.3)*.7)*17.);n.y+=r*.18;al*=.92+.08*r;}
  if(t==9){vec3 v=vor(p*2.1);float a=v.y*6.28;n=normalize(vec3(cos(a)*.75,sin(a)*.75,.7));al=mix(vec3(.42,.16,.78),vec3(.95,.52,1.),v.y)*(.75+.5*v.y);al+=smoothstep(.06,.0,v.x)*.25;gl=2.6;em=.20+.10*sin(uT*1.6+v.y*6.);}
  if(t==6){vec3 v=vor(p*1.5+3.);al=mix(al,vec3(.72,.92,1.15),.35)+smoothstep(.03,.0,v.x)*.22;}
  if(t>13){/* 軟糖：每格一顆圓圓亮亮的 */vec2 f=fract(p+.5)-.5;float r=pow(pow(abs(f.x),4.)+pow(abs(f.y),4.),.25);vec3 j=jel(t);al=j*(.42+.5*smoothstep(.5,.1,r)+.16*vn(p*5.));al*=mix(1.,.42,smoothstep(.40,.5,r));n=normalize(vec3(f*2.4*smoothstep(.1,.5,r),.8));al+=smoothstep(.17,.05,length((f-vec2(-.17,-.2))*vec2(1.,1.7)))*.55;em=.16;}
  if(t==12){float s=step(.5,fract((p.x+p.y)*.8));al*=mix(vec3(1.5,.45,.3),vec3(.5),s);}
  if(t==11){vec3 v=vor(p*1.3+9.);al*=.55+.6*smoothstep(0.,.12,v.x);em=smoothstep(.05,.0,v.x)*.10;}
  /* 受損：越挖裂縫越多 */
  float dm=c.b;if(dm>.01){vec2 f=abs(fract(p+.5)-.5);vec3 v=vor(p*3.3+float(t));float cr=smoothstep(.075*dm+.02,.0,v.x)*step(length(f),.15+dm*.75);al*=1.-.82*cr;al+=dm*.05;n.xy+=(vec2(v.y,fract(v.y*7.))-.5)*dm*.5;}
  /* 邊緣：圓角亮邊 */
  float e=.13;vec2 g=vec2(dn(p+vec2(e,0))-dn(p-vec2(e,0)),dn(p+vec2(0,e))-dn(p-vec2(0,e)));float ed=1.-smoothstep(.5,.86,d0);n.xy-=g*ed*1.15;al*=1.+.35*ed;
  /* 草皮 */
  float top=p.y+.5;if(top<1.4&&p.y>-.6){float gh=.24+.20*vn(vec2(p.x*7.,1.))+.13*vn(vec2(p.x*23.,4.));float m=smoothstep(gh+.03,gh-.03,top);float bl=vn(vec2(p.x*26.,p.y*5.));al=mix(al,uGr.rgb*(.55+.75*bl)*(1.12-top*1.6),m);n=mix(n,vec3((bl-.5)*.5,-.35,.9),m);al*=1.-.35*smoothstep(gh+.22,gh,top)*(1.-m);}
  n=normalize(n);col=al*(lit(p,n,amb,gl,1.)+em*al*2.5);col*=.74+.26*smoothstep(.5,.72,d0);
 }else{/* 往深處走：打到側壁就畫側壁，沒打到就是後牆 */
  float z=1.,hit=0.;vec2 q=p;for(int i=1;i<=MS;i++){float a=float(i)/float(MS);vec2 w=C+(p-C)*(1.+a*PK);if(w.y<-.5&&p.y<-.5)break;if(dn(w)+wob>.5){hit=1.;float lo=a-1./float(MS),hi=a;for(int j=0;j<3;j++){float m=(lo+hi)*.5;if(dn(C+(p-C)*(1.+m*PK))+wob>.5)hi=m;else lo=m;}z=hi;break;}}
  q=C+(p-C)*(1.+z*PK);li=lay(q);amb=mix(uS1*.95+.25,uLa[li],smoothstep(-1.,7.,q.y))*mix(1.,uDk,smoothstep(-1.,7.,q.y));
  if(hit>.5){float e=.16;vec2 g=vec2(dn(q+vec2(e,0))-dn(q-vec2(e,0)),dn(q+vec2(0,e))-dn(q-vec2(0,e)));vec3 n=normalize(vec3(-g*2.,.35));vec2 cp=q+g*.4;int t=int(cell(cp).r*255.+.5);vec3 tc=uLc[li];float tx=float(uTx[li]),gl=.1;if(t==4)tc=vec3(1.5,1.2,.72);else if(t==6){tc=vec3(.7,1.,1.35);gl=1.2;}else if(t==9){tc=vec3(1.1,.5,1.5);gl=1.2;}else if(t>13){tc=jel(t)*1.3;gl=1.2;}else if(t==7)tx=12.;else if(t==8||t==12)tx=13.;else if(t==10){tc=vec3(.36,.35,.42);tx=15.;}else if(t==2)tc*=.62;
   vec3 m=n;vec3 al=rock(abs(g.x)>abs(g.y)?vec2(z*1.3+q.x,q.y):vec2(q.x,z*1.3+q.y),tx,m,1.6)*tc;if(q.y<.6&&g.y>.2&&t!=10&&p.y<.3)al=uGr.rgb*(.5+.6*vn(q*vec2(24.,9.)));
   col=al*lit(q,normalize(m),amb,gl,1.)*(1.-.52*z);}
  else if(p.y<-.5&&q.y<-.5){/* 天空 */float u=clamp((-p.y-.5)/11.,0.,1.);col=mix(uS1,uS0,u);vec2 s=p*vec2(.16,.3)+vec2(uT*.012,0.);float cl=vn(s*2.)*.55+vn(s*4.3)*.3+vn(s*9.)*.15;col=mix(col,vec3(1.)*(.35+.65*max(uS1.g,.3)),smoothstep(.52,.78,cl)*.75*smoothstep(0.,.35,u));
   float h=.9+1.7*vn(vec2(p.x*.16+3.,2.))+.5*vn(vec2(p.x*.5,5.));float yy=-p.y-.5;vec3 hc=mix(uGr.rgb,uS1,.55);col=mix(col,hc*(.72+.1*vn(p*3.)),smoothstep(h+.05,h-.05,yy));h=.25+.9*vn(vec2(p.x*.33+9.,7.));col=mix(col,mix(uGr.rgb,uS1,.25)*(.66+.16*vn(p*5.)),smoothstep(h+.04,h-.04,yy));
   if(uS0.b<.3&&yy>3.){vec2 g=floor(p*5.);float st=step(.985,h2(g));col+=st*(.4+.4*sin(uT*2.+g.x));}}
  else{vec3 n=vec3(0,0,1);vec3 al=rock(q*.8+13.,float(uTx[li]),n,2.4)*uLb[li]*1.08;float ao=0.;ao+=dn(q+vec2(.55,0));ao+=dn(q-vec2(.55,0));ao+=dn(q+vec2(0,.55));ao+=dn(q-vec2(0,.75))*1.3;float sh=1.;vec2 st=(uP.xy-q)/7.;float oc=0.;for(int i=1;i<6;i++)oc+=smoothstep(.45,.7,dn(q+st*float(i)));sh=1./(1.+oc*.75);
   col=al*lit(q,normalize(n),amb,.05,sh)*(1.-.15*ao);}
  /* 水和岩漿 */
  if(p.y>-.5){vec2 w=C+(p-C)*(1.+.25*PK);vec2 wg=vec2(dn(w+vec2(.2,0))-dn(w-vec2(.2,0)),dn(w+vec2(0,.2))-dn(w-vec2(0,.2)));ivec2 c=ivec2(floor(w+.5));if(texelFetch(uS,clamp(c,ivec2(0),ivec2(32,767)),0).r>.5)c=ivec2(floor(w-wg*.55+.5));if(c.x>0&&c.x<${WD}&&c.y>=0&&c.y<${H}){vec4 l=texelFetch(uW,c,0);float u=uUp;float fy=u>0.?fract(w.y+.5):1.-fract(w.y+.5);float ab=texelFetch(uW,ivec2(c.x,clamp(c.y-int(u),0,${H-1})),0).r;float v=l.r;if(v>.02){float a0=texelFetch(uW,c-ivec2(1,0),0).r,a1=texelFetch(uW,c+ivec2(1,0),0).r,fx=fract(w.x+.5);if(a0>.02&&fx<.5)v=mix(v,(v+a0)*.5,1.-fx*2.);if(a1>.02&&fx>.5)v=mix(v,(v+a1)*.5,fx*2.-1.);}
    float sf=1.-v+.035*sin(w.x*5.+uT*2.6)+.02*sin(w.x*11.-uT*3.7);if(ab>.05)sf=-1.;
    if(v>.07&&fy>sf){float dd=sf<0.?.5:fy-sf;if(l.g<.3){float ca=vn(w*3.+vec2(uT*.5,-uT*.3))*vn(w*3.7-vec2(uT*.4,uT*.2));vec3 wl=lit(w,vec3(0,0,1),amb,0.,1.);col=mix(col*vec3(.45,.75,.95),vec3(.10,.42,.66)*(wl+.25),.55)+ca*.35*vec3(.4,.8,1.)*wl;if(sf>=0.)col+=smoothstep(.09,.0,dd)*vec3(.5,.75,.9)*(.3+wl);}
     else{vec3 lc=lavc(w);if(sf>=0.)lc+=smoothstep(.12,.0,dd)*vec3(.9,.6,.2);col=lc;}}}
   float td=w.y-uTd+.06*sin(w.x*3.+uT*3.)+.03*sin(w.x*7.-uT*4.);if(td>0.)col=lavc(w)+smoothstep(.22,.0,td)*vec3(1.,.7,.25);else col+=vec3(.5,.14,.02)*smoothstep(-4.,0.,td)*.5;}
 }
 /* 亮部壓一點，暗角 */col=col/(1.+max(0.,max(col.r,max(col.g,col.b))-.82)*.42);float vg=dot(vU*vec2(.5,.62),vU*vec2(.5,.62));col*=1.-.38*vg*dep;oC=vec4(pow(max(col,0.),vec3(.94)),1.);}`;
/* 小圖：每個一筆，a 圖集編號（0 小東西 1 頭目和建築 2 道具圖；3 以上是畫出來的光點、碎石…） */
const VS=COM+`in vec2 aP;in vec4 iA,iB,iC,iD,iE;/* iA 中心x y 寬 高｜iB 圖座標｜iC 顏色｜iD 轉角 種類 發亮 閃白｜iE 深度 加亮 吃光 備用 */out vec2 vU,vW,vQ;flat out vec4 vC,vD,vE;flat out vec2 vR;
void main(){vec2 C=eyeC(),c=C+(iA.xy-C)/(1.+iE.x*PK);float s=sin(iD.x),k=cos(iD.x);vec2 q=aP*iA.zw*.5;q=vec2(q.x*k-q.y*s,q.x*s+q.y*k);vW=c+q;vQ=aP;vU=mix(iB.xy,iB.zw,aP*.5+.5);vC=iC;vD=iD;vE=iE;vR=vec2(s,k)*1.;vec2 o=(vW-uC.xy)/uC.zw;gl_Position=vec4(o.x,-o.y,0,1);}`;
const FS=COM+`in vec2 vU,vW,vQ;flat in vec4 vC,vD,vE;flat in vec2 vR;out vec4 oC;uniform sampler2D uA,uAn,uB,uBn,uU;uniform vec3 uLw[2];
void main(){int k=int(vD.y+.5);vec4 c;vec3 n=vec3(0,0,1);
 if(k==0){c=texture(uA,vU);n=texture(uAn,vU).xyz*2.-1.;}else if(k==1){c=texture(uB,vU);n=texture(uBn,vU).xyz*2.-1.;}else if(k==2)c=texture(uU,vU);
 else{float r=length(vQ);float a=0.;if(k==3)a=pow(max(0.,1.-r),1.7);else if(k==4)a=smoothstep(1.,.8,r);else if(k==5)a=smoothstep(.10,.0,abs(r-.88));else if(k==6){vec2 q=abs(vQ);a=max(smoothstep(.16,.0,q.x*q.y*9.+max(q.x,q.y)*.13),pow(max(0.,1.-r*2.2),2.));a*=step(r,1.);}
  else if(k==7){float g=atan(vQ.y,vQ.x);float e=.62+.3*h2(floor(vec2(g*1.1+vC.r*9.,2.)));a=smoothstep(e,e-.12,r);n=normalize(vec3(vQ.x,vQ.y,.8));}else if(k==8)a=smoothstep(1.,.2,abs(vQ.y))*smoothstep(1.,.85,abs(vQ.x));else if(k==9){float z=vn(vQ*2.3+vC.a*5.+vW*.6);a=smoothstep(1.,.25,r)*smoothstep(.25,.7,z);n=normalize(vec3(vQ,1.));}c=vec4(1,1,1,a)*a;c.rgb=vec3(a);}
 if(c.a<.004)discard;
 if(k<2){n.y=-n.y;if(vU.x!=vU.x)n.x=0.;n=normalize(vec3(n.x*vR.y-n.y*vR.x,n.x*vR.x+n.y*vR.y,max(n.z,.05)));}
 vec3 L=vec3(1);if(vE.z>.5){vec3 am=uA0*(k<2?1.25:1.);L=lit(vW,n,am,k<2?.12:0.,1.);if(k<2)L=L/(1.+max(0.,max(L.r,max(L.g,L.b))-.7)*.75);if(k<2)L+=vec3(.05);}
 vec3 q=c.rgb*vC.rgb*mix(L,vec3(1.12),vD.z);q=mix(q,vec3(c.a),vD.w);float al=c.a*vC.a;q*=vC.a;oC=vec4(q,al*(1.-vE.y));}`;
const mk=(gl,v,f)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});['aP','iA','iB','iC','iD','iE'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p,u}};
const rgb=h=>{const v=parseInt(h.slice(1),16);return[(v>>16)/255,(v>>8&255)/255,(v&255)/255]},RC={},cl=c=>typeof c==='string'?RC[c]||(RC[c]=rgb(c)):c;
function make(gl,W,low){const q=mk(gl,VQ,FQ.replace(/MS\b/g,low?'5':'9')),s=mk(gl,VS,FS),T={},F=gl.FLOAT,tx=(i,w,h,f,o)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);[[gl.TEXTURE_MIN_FILTER,o],[gl.TEXTURE_MAG_FILTER,o],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,...a));return t};
  const G={ok:0,bad:0};
  /* 單位：0 格子 1 密度 2 水 3 岩石 4 高度 5 A 6 A法線 7 B 8 B法線 9 道具圖 */
  const t0=tx(0,0,0,0,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,WD,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const t1=tx(1,0,0,0,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,WD,H,0,gl.RED,gl.UNSIGNED_BYTE,null);const t2=tx(2,0,0,0,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,WD,H,0,gl.RG,gl.UNSIGNED_BYTE,null);
  /* RK 自己的細紋比較晚下載好，會佔走單位 2（空的洞就全變成岩漿），所以每次用之前都綁回來 */
  const own=()=>[t0,t1,t2].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});
  const rs=low?256:512,arr=i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA,1,1,16,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(64).fill(128));gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t},tR=arr(3),tH=arr(4),st=[5,6,7,8,9].map((u,i)=>{const t=tx(u,0,0,0,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(i===1||i===3?[128,128,255,255]:4));return t});
  let n=0;const NM=['r','rh','a','an','b','bn','u'],img=(k,f)=>{const go=r=>{const i=new Image();i.onload=()=>{if(gl.isContextLost())return;try{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);f(i)}catch(e){console.error(e)}n++;G.ld=n/NM.length;if(n===NM.length)G.ok=1};i.onerror=()=>{if(r<4)setTimeout(()=>go(r+1),900*r+500);else G.bad=1};i.src=PLT.url('dig-'+k)};go(0)};
  const AF=gl.getExtension('EXT_texture_filter_anisotropic');
  const strip=(u,t,i)=>{const c=document.createElement('canvas');c.width=c.height=rs;const x=c.getContext('2d');const L=Math.log2(rs)+1;gl.activeTexture(gl.TEXTURE0+u);gl.deleteTexture(t);const z=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,z);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,L,gl.RGBA8,rs,rs,16);for(let k=0;k<16;k++){x.drawImage(i,k%2*512,(k>>1)*512,512,512,0,0,rs,rs);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,rs,rs,1,gl.RGBA,gl.UNSIGNED_BYTE,c)}gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(a=>gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,gl.REPEAT));c.width=c.height=1};
  const flat=(j,pm)=>i=>{gl.activeTexture(gl.TEXTURE5+j);gl.bindTexture(gl.TEXTURE_2D,st[j]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pm);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)};
  img('r',i=>strip(3,tR,i));img('rh',i=>strip(4,tH,i));img('a',flat(0,1));img('an',flat(1));img('b',flat(2,1));img('bn',flat(3));img('u',flat(4,1));
  const qb=gl.createBuffer(),ib=gl.createBuffer(),v0=gl.createVertexArray(),v1=gl.createVertexArray();gl.bindVertexArray(v0);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,F,false,0,0);
  const MX=1600,D=new Float32Array(MX*20);gl.bindVertexArray(v1);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,F,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<5;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,F,false,80,i*16);gl.vertexAttribDivisor(1+i,1)}gl.bindVertexArray(null);
  let m=0,LS=[];const pal=W.pl,up=new Uint8Array(WD*64*4),us=new Uint8Array(WD*64),uw=new Uint8Array(WD*64*2);
  const tint=pal.t||[1,1,1],lc=new Float32Array(39),lb=new Float32Array(39),la=new Float32Array(39),lt=new Int32Array(13);for(let i=0;i<13;i++){const L=LY[W.th(Math.min(11,i))];for(let j=0;j<3;j++){lc[i*3+j]=L.c[j]*tint[j];lb[i*3+j]=L.b[j]*tint[j];la[i*3+j]=L.a[j]*1.75*(pal.dark?.5:1)}lt[i]=L.tx}
  const sky=pal.sky||['#3f8fe0','#d8f0ff'],gr=pal.t?[.34+tint[0]*.28-.1,.42*tint[1]+.06,.30*tint[2]]:[.36,.62,.20];
  G.begin=()=>{m=0;LS.length=0};
  /* 圖集裡的第 i 張：名稱 pod/drill/ore/prop/mob/pal/boss/top/relics/part */
  const AT={};for(const k of['a','b','u'])for(const n in DGA[k].p){const p=DGA[k].p[n];AT[n]=p[1].map(q=>[k==='a'?0:k==='b'?1:2,(q[0]+.5)/DGA[k].w,(q[1]+.5)/DGA[k].h,(q[0]+p[0]-.5)/DGA[k].w,(q[1]+p[0]-.5)/DGA[k].h])}
  const push=(x,y,w,h,u0,v0,u1,v1,c,a,r,k,g,f,z,ad,l)=>{if(m>=MX)return;const o=m++*20;D[o]=x;D[o+1]=y;D[o+2]=w;D[o+3]=h;D[o+4]=u0;D[o+5]=v0;D[o+6]=u1;D[o+7]=v1;D[o+8]=c[0];D[o+9]=c[1];D[o+10]=c[2];D[o+11]=a;D[o+12]=r;D[o+13]=k;D[o+14]=g;D[o+15]=f;D[o+16]=z;D[o+17]=ad;D[o+18]=l;D[o+19]=0};
  const W1=[1,1,1];
  G.spr=(n,i,x,y,w,o)=>{const a=AT[n][i];o=o||{};const f=o.f?1:0;push(x,y,w*(o.sx||1),w*(o.sy||1),f?a[3]:a[1],a[2],f?a[1]:a[3],a[4],o.c?cl(o.c):W1,o.a===undefined?1:o.a,o.r||0,a[0],o.g||0,o.h||0,o.z===undefined?.25:o.z,o.ad||0,o.nl?0:1)};
  /* 光點 k：3 柔光 4 圓 5 圈 6 星芒 7 碎石 8 光束 9 煙 */
  G.pt=(k,x,y,w,h,c,a,o)=>{o=o||{};push(x,y,w,h,0,0,1,1,cl(c),a,o.r||0,k,0,0,o.z===undefined?.2:o.z,o.ad===undefined?1:o.ad,o.l?1:0)};
  G.light=(x,y,r,c,w=1)=>LS.push([x,y,r,w,cl(c)]);
  const HF=new Float32Array(WD*H).fill(1);
  G.cells=(a,b)=>{const {T,O,lq,lt:lY,dm}=W;a=Math.max(0,a);b=Math.min(H,b);const h=Math.min(64,b-a);if(h<1)return;let k=0;for(let y=a;y<a+h;y++){const hp0=W.hard(y);for(let x=0;x<WD;x++,k++){const i=y*WD+x,t=T[i],d=dm[i];up[k*4]=t;up[k*4+1]=O[i];up[k*4+2]=d>0&&t?Math.min(255,255*d/(hp0*DGM.HM[t]*(O[i]&&t<9?1.45:1))):0;up[k*4+3]=255;us[k]=t&&t!==3&&t!==5&&t!==13?255:0;uw[k*2]=Math.min(255,lq[i]*255);uw[k*2+1]=lY[i]===2?255:0}}
    own();gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.activeTexture(gl.TEXTURE0);gl.texSubImage2D(gl.TEXTURE_2D,0,0,a,WD,h,gl.RGBA,gl.UNSIGNED_BYTE,up);gl.activeTexture(gl.TEXTURE1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,a,WD,h,gl.RED,gl.UNSIGNED_BYTE,us);gl.activeTexture(gl.TEXTURE2);gl.texSubImage2D(gl.TEXTURE_2D,0,0,a,WD,h,gl.RG,gl.UNSIGNED_BYTE,uw);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)};
  /* o：cx,cy 鏡頭、hw,hh 半寬高、px,py,eye,ang 車燈、t 時間、day 地面的亮度 */
  G.draw=o=>{own();gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(false);
    LS.sort((a,b)=>Math.hypot(a[0]-o.cx,a[1]-o.cy)/(a[2]*a[3])-Math.hypot(b[0]-o.cx,b[1]-o.cy)/(b[2]*b[3]));const N=Math.min(NL,LS.length),a=new Float32Array(NL*4),b=new Float32Array(NL*3);for(let i=0;i<N;i++){a.set(LS[i].slice(0,4),i*4);b.set(LS[i][4],i*3)}
    const i=Math.max(0,Math.min(11,Math.floor(o.py/LH))),dp=Math.max(0,Math.min(1,(o.py+1)/8)),s1=rgb(sky[1]),am=[0,1,2].map(j=>(s1[j]*.95+.25)*(1-dp)+la[i*3+j]*dp*(o.dk||1));
    const com=u=>{gl.uniform4f(u.uC,o.cx,o.cy,o.hw,o.hh);gl.uniform4f(u.uP,o.px,o.py,o.eye,o.ang);gl.uniform1f(u.uT,o.t%600);gl.uniform4fv(u.uL,a);gl.uniform3fv(u.uK,b);gl.uniform1i(u.uN,N);gl.uniform1f(u.uUp,o.up?-1:1);gl.uniform1f(u.uLamp,o.lamp===undefined?1:o.lamp);gl.uniform3fv(u.uA0,am)};
    gl.useProgram(q.p);com(q.u);const u=q.u;gl.uniform1i(u.uG,0);gl.uniform1i(u.uS,1);gl.uniform1i(u.uW,2);gl.uniform1i(u.uR,3);gl.uniform1i(u.uH,4);gl.uniform3fv(u.uLc,lc);gl.uniform3fv(u.uLb,lb);gl.uniform3fv(u.uLa,la);gl.uniform1iv(u.uTx,lt);gl.uniform3fv(u.uS0,rgb(sky[0]));gl.uniform3fv(u.uS1,s1);gl.uniform4f(u.uGr,gr[0],gr[1],gr[2],1);gl.uniform1f(u.uDk,o.dk||1);gl.uniform1f(u.uTd,o.td||1e5);gl.bindVertexArray(v0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    if(m){gl.useProgram(s.p);com(s.u);['uA','uAn','uB','uBn','uU'].forEach((k,i)=>gl.uniform1i(s.u[k],5+i));gl.bindVertexArray(v1);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,D.subarray(0,m*20));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m);gl.disable(gl.BLEND)}gl.bindVertexArray(null)};
  G.cells(0,64);for(let y=64;y<H;y+=64)G.cells(y,y+64);return G}
return{make}})();
