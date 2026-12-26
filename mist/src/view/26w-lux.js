/* ===== 晨霧旅團：精緻光影 MLUX =====
   在 26w-mist-gl 之前載入。這裡放精緻畫質用的著色器片段、岩石和地面的細節圖、後製（發光溢出、角落陰影、立體霧、光束、調色）。
   特效等級 0 時整個不啟動，走原本的畫法。
   MLUX.G：著色器片段（26w-mist-gl 用 #ifdef HQ 接進去）；MLUX.post(gl,...)：開後製。 */
const MLUX=(()=>{
const HP='precision highp float;',lerp=(a,b,t)=>a+(b-a)*t;
/* ---------- 接進場景著色器的片段（都要用到 vW、uCam、uSun…） ---------- */
const G={
/* 細節圖、點光源、影子 */
U:'uniform sampler2D uN1,uN2,uSM2;uniform mat4 uSV2;uniform vec4 uQ;/* 影子圖大小、軟硬、遠影子開關、夜晚 */uniform vec4 uPp[4];uniform vec3 uPc[4];'+
'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}',
SH:'float sh(){if(uSO<.5)return 1.;vec3 p=vS.xyz*.5+.5;vec2 e=abs(p.xy-.5);float ed=smoothstep(.42,.5,max(e.x,e.y)),s=0.;'+
'float a0=ign(gl_FragCoord.xy)*6.2832;'+
'if(ed<1.&&p.z<=1.){float b=.0011,r=uQ.y/uQ.x;for(int i=0;i<9;i++){float f=float(i),a=a0+f*2.39996,q=sqrt((f+.5)/9.)*r;s+=step(p.z-b,texture2D(uSM,p.xy+vec2(cos(a),sin(a))*q).r);}s/=9.;}else{s=1.;ed=1.;}'+
'if(ed>0.){float s2=1.;if(uQ.z>.5){vec3 q=(uSV2*vec4(vW,1.)).xyz*.5+.5;vec2 g=abs(q.xy-.5);float d2=smoothstep(.42,.5,max(g.x,g.y));if(d2<1.&&q.z<1.){s2=0.;for(int i=0;i<4;i++){float a=a0+float(i)*1.5708;s2+=step(q.z-.0022,texture2D(uSM2,q.xy+vec2(cos(a),sin(a))*1.1/1024.).r);}s2=mix(s2*.25,1.,d2);}}s=mix(s,s2,ed);}return s;}',
/* 光：受光面、背光的邊緣光、點光源 */
SD:'vec3 pls(vec3 c,vec3 n,vec3 v,float sp){vec3 o=vec3(0.);for(int i=0;i<4;i++){if(uPp[i].w<.1)continue;vec3 L=uPp[i].xyz-vW;float d=length(L);L/=max(d,.01);float a=clamp(1.-d/uPp[i].w,0.,1.);a*=a;float l=max(0.,dot(n,L)*.75+.25);o+=uPc[i]*a*(c*l+sp*pow(max(0.,dot(n,normalize(L+v))),24.));}return o;}'+
'vec3 shade(vec3 c,vec3 n,vec3 v,float gl,float sp,float s){float d=dot(n,uSun),nv=max(0.,dot(n,v));float l=smoothstep(-.12,.92,d)*mix(.05,1.,s);vec3 a=mix(uDn*.80,uUp*1.02,n.y*.5+.5);vec3 o=c*(a+uSC*l*1.16);vec3 h=normalize(uSun+v);o+=uSC*pow(max(0.,dot(n,h)),gl)*sp*s*step(0.,d);'+
'float f=pow(1.-nv,3.);o+=uUp*f*.20*(c+.18);float bk=clamp(dot(-v,uSun)*.6+.4,0.,1.);o+=uSC*pow(1.-nv,2.6)*bk*bk*smoothstep(-.35,.45,d)*mix(.35,1.,s)*(.16+c*.9)*.95;return o+pls(c,n,v,sp);}',
/* 霧：低處濃、會流動，迎著光的方向亮一點 */
MI:'vec3 mist(vec3 o,float d,float y){float l=dot(o,vec3(.3,.59,.11));vec3 g=mix(vec3(l),vec3(l)*vec3(.80,.90,1.12)+.03,.8);g=mix(g,uFog,.16);o=mix(mix(o,g,.80),o,vK);float f=1.-exp(-d*uFd.x*mix(1.8,1.,vK));f=clamp(f+exp(-max(0.,y)*.22)*uFd.y*.55*(1.-exp(-d*.03))*mix(1.5,1.,vK),0.,1.);f=max(f,smoothstep(uFd.z,uFd.w,d));vec3 r=(vW-uCam)/max(d,.01);float s=max(0.,dot(r,uSun));vec3 fc=uFog*mix(1.,.86,uQ.w)+uSC*(pow(s,10.)*.34+pow(s,3.)*.10);return mix(o,fc,f);}',
/* 三向貼岩石：回傳法線，順便給高低和裂縫 */
RK:'vec3 rock3(vec3 p,vec3 n,float k,float am,out vec4 q){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec4 x=texture2D(uN1,p.zy*k),y=texture2D(uN1,p.xz*k),z=texture2D(uN1,p.xy*k);q=x*w.x+y*w.y+z*w.z;vec2 a=(x.xy-.5)*2.,b=(y.xy-.5)*2.,c=(z.xy-.5)*2.;vec3 g=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;return normalize(n+g*am);}'
};
/* ---------- 細節圖：用顯示卡一次算好，邊緣接得起來 ---------- */
const TN='float h1(vec2 p,float s){p=fract(p*vec2(.1031,.1030)+s*.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31+p.y);}vec2 h2(vec2 p,float s){return vec2(h1(p,s),h1(p+17.3,s+3.1));}'+
'float vn(vec2 u,float k,float s){vec2 p=u*k,i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,k),b=mod(i+1.,k);return mix(mix(h1(a,s),h1(vec2(b.x,a.y),s),f.x),mix(h1(vec2(a.x,b.y),s),h1(b,s),f.x),f.y);}'+
'float fb(vec2 u,float k,float s){float a=0.,w=.5;for(int i=0;i<5;i++){a+=vn(u,k,s+float(i))*w;w*=.5;k*=2.;}return a/.97;}'+
/* 不規則碎塊：x 離裂縫多遠、y 這一塊的編號、zw 離中心的位移 */
'vec4 vo(vec2 u,float k,float s){vec2 p=u*k,i=floor(p),f=p-i;vec2 mg,mr;float md=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=mod(i+g,k),r=g+h2(c,s)*.86+.07-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;id=h1(c,s+9.);}}md=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(float(x),float(y)),r=g+h2(mod(i+g,k),s)*.86+.07-f;if(dot(mr-r,mr-r)>1e-4)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec4(md,id,mr);}';
const BK=HP+'varying vec2 vU;uniform float uK;'+TN+
/* 岩石：大塊斷面、小塊斷面、細砂、裂縫 */
'vec4 R(vec2 u){vec2 w=u+vec2(fb(u,6.,1.)-.5,fb(u,6.,8.)-.5)*.085;vec4 a=vo(w,4.,3.),b=vo(w+.13,13.,5.);float t1=a.y*6.283,t2=b.y*6.283;float f1=dot(a.zw,vec2(cos(t1),sin(t1)))*.34+a.y*.30,f2=dot(b.zw,vec2(cos(t2),sin(t2)))*.16+b.y*.10;float n=fb(u,10.,20.),g=fb(u,60.,30.),rd=1.-abs(fb(u,8.,40.)*2.-1.);float c1=1.-smoothstep(.0,.055,a.x+(g-.5)*.05),c2=(1.-smoothstep(0.,.07,b.x+(g-.5)*.08))*smoothstep(.42,.62,fb(u,5.,50.));float h=.30+f1+f2+(n-.5)*.42+(g-.5)*.17+rd*.10-c1*.42-c2*.20;float vein=exp(-max(0.,a.x+(n-.5)*.06)*20.)*.9+exp(-max(0.,b.x)*26.)*.45*smoothstep(.5,.62,fb(u,5.,50.));return vec4(h,vein,0.,0.);}'+
/* 地面：土、小石子、碎葉 */
'vec4 E(vec2 u){float n=fb(u,8.,60.),g=fb(u,48.,70.);vec4 a=vo(u,30.,11.),b=vo(u+.31,64.,12.);float p=step(.62,a.y)*smoothstep(.02,.34,a.x),q=step(.55,b.y)*smoothstep(.02,.34,b.x);float h=.34+(n-.5)*.42+(g-.5)*.22+sqrt(p)*.34*(.6+.4*a.y)+sqrt(q)*.12;return vec4(h,max(p*(.5+.5*fract(a.y*7.)),.0),0.,0.);}'+
'vec4 F(vec2 u){return uK<.5?R(u):E(u);}'+
'void main(){float e=1./1024.;vec4 c=F(vU),x=F(vU+vec2(e,0.)),y=F(vU+vec2(0.,e));vec2 n=vec2(c.x-x.x,c.x-y.x)*(uK<.5?15.:9.);n=n/sqrt(1.+dot(n,n));gl_FragColor=vec4(n*.5+.5,clamp(c.x,0.,1.),clamp(c.y,0.,1.));}';
const QV='attribute vec2 aP;varying vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
/* ---------- 後製 ---------- */
const ZL='uniform sampler2D uZ;uniform vec3 uCam,uR,uU,uF;uniform vec4 uO;/* tx,ty,near,far */float lz(float z){return uO.z*uO.w/(uO.w-z*(uO.w-uO.z));}vec3 ray(vec2 u){u=u*2.-1.;return uF+uR*u.x*uO.x+uU*u.y*uO.y;}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
const FIN='vec3 fin(vec3 o){o=mix(o,1.-exp(-o*1.45),smoothstep(.25,.95,o));float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,1.10);return mix(o,o*o*(3.-2.*o),.42);}';
const P={
/* 角落陰影：縫隙、腳邊、草根會自然變暗 */
ao:HP+'varying vec2 vU;uniform vec2 uPx;'+ZL+'vec3 pos(vec2 u){return ray(u)*lz(texture2D(uZ,u).r);}void main(){float z=texture2D(uZ,vU).r;if(z>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=pos(vU);float d=lz(z);vec3 a=pos(vU+vec2(uPx.x,0.))-p,a2=p-pos(vU-vec2(uPx.x,0.)),b=pos(vU+vec2(0.,uPx.y))-p,b2=p-pos(vU-vec2(0.,uPx.y));if(dot(a2,a2)<dot(a,a))a=a2;if(dot(b2,b2)<dot(b,b))b=b2;vec3 n=normalize(cross(a,b));float t=ign(gl_FragCoord.xy)*6.2832,o=0.;float R=1.5,r=R/(d*uO.y*2.);r=min(r,.12);for(int i=0;i<10;i++){float f=float(i)+.5,q=t+f*2.39996;vec2 w=vec2(cos(q)*uO.y/uO.x,sin(q))*r*sqrt(f/10.);vec3 e=pos(vU+w)-p;float l=length(e);o+=max(0.,dot(n,e)/max(l,.001)-.12)*smoothstep(R*1.6,R*.2,l);}o=1.-o/10.*2.1;gl_FragColor=vec4(clamp(o,0.,1.),0.,0.,1.);}',
ab:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec2 uPx;'+ZL+'void main(){float d=lz(texture2D(uZ,vU).r),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=vU+(vec2(float(i),float(j))+.5)*uPx;float k=exp(-abs(lz(texture2D(uZ,u).r)-d)*2.);s+=texture2D(uS,u).r*k;w+=k;}gl_FragColor=vec4(w>.001?s/w:1.);}',
/* 立體霧：貼著地面流動，會被月光和發光的東西照亮 */
fg:HP+'varying vec2 vU;uniform sampler2D uD;uniform vec3 uSun,uSC,uFog;uniform vec4 uV;/* 濃度、高度、多快變薄、時間 */uniform vec4 uPp[4];uniform vec3 uPc[4];'+ZL+
'float nz(vec3 p){vec2 q=p.xz*.021+vec2(uV.w*.006,uV.w*.0035);float a=texture2D(uD,q+p.y*.012).r,b=texture2D(uD,q*2.7-vec2(uV.w*.011,p.y*.03)).r;return smoothstep(.30,.72,a*.62+b*.38);}'+
'void main(){float zz=texture2D(uZ,vU).r;vec3 r=ray(vU);float L=length(r);r/=L;float e=min(lz(zz)*L,130.);float T=1.;vec3 S=vec3(0.);float j=ign(gl_FragCoord.xy),pv=0.;float sp=max(0.,dot(r,uSun));vec3 li=uFog*.78+uSC*(.12+pow(sp,5.)*.85);for(int i=0;i<STEPS;i++){float u=(float(i)+j)/float(STEPS),t=e*u*u+.4*u,dt=t-pv;pv=t;vec3 p=uCam+r*t;float dn=uV.x*exp(-max(0.,p.y-uV.y)*uV.z)*(.18+1.5*nz(p));if(p.y<-1.)dn*=.2;vec3 c=li;for(int k=0;k<4;k++){if(uPp[k].w<.1)continue;float a=clamp(1.-distance(p,uPp[k].xyz)/(uPp[k].w*1.25),0.,1.);c+=uPc[k]*a*a*.8;}float k=exp(-dn*dt);S+=T*(1.-k)*c;T*=k;}gl_FragColor=vec4(S,T);}',
/* 發光溢出 */
br:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec2 uPx;uniform float uT;void main(){vec3 o=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 u=vU+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*uPx*.5;vec4 c=min(texture2D(uS,u),vec4(12.));float l=max(c.r,max(c.g,c.b));vec3 q=c.rgb*max(0.,l-uT)/max(l,.001)*c.a;float k=1./(1.+l);o+=q*k;w+=k;}gl_FragColor=vec4(o/w,1.);}',
dn:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec2 uPx;void main(){vec4 o=texture2D(uS,vU)*4.;o+=texture2D(uS,vU+uPx*vec2(-1.,-1.))+texture2D(uS,vU+uPx*vec2(1.,-1.))+texture2D(uS,vU+uPx*vec2(-1.,1.))+texture2D(uS,vU+uPx);gl_FragColor=o/8.;}',
up:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec2 uPx;uniform float uT;void main(){vec4 o=vec4(0.);o+=texture2D(uS,vU+uPx*vec2(-2.,0.))+texture2D(uS,vU+uPx*vec2(2.,0.))+texture2D(uS,vU+uPx*vec2(0.,2.))+texture2D(uS,vU+uPx*vec2(0.,-2.));o+=2.*(texture2D(uS,vU+uPx*vec2(-1.,1.))+texture2D(uS,vU+uPx*vec2(1.,1.))+texture2D(uS,vU+uPx*vec2(-1.,-1.))+texture2D(uS,vU+uPx*vec2(1.,-1.)));gl_FragColor=vec4(o.rgb/12.*uT,1.);}',
/* 光束：從月亮或太陽往外拉 */
sm:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec4 uL2;'+ZL+'void main(){float z=texture2D(uZ,vU).r;vec3 c=min(texture2D(uS,vU).rgb,vec3(3.));vec2 e=(vU-uL2.xy)*vec2(uO.x/uO.y,1.);gl_FragColor=vec4(c*step(.99999,z)*smoothstep(.62,.0,length(e)),1.);}',
sf:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec4 uL2;uniform float uT;void main(){vec2 d=(uL2.xy-vU)*uT/12.;vec2 u=vU+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 o=vec3(0.);float w=1.,t=0.;for(int i=0;i<12;i++){o+=texture2D(uS,u).rgb*w;t+=w;w*=.93;u+=d;}gl_FragColor=vec4(o/t,1.);}',
/* 前後模糊（模型感）：a 存這一點有多模糊，主角附近是 0 */
fd:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec4 uC;/* 對焦距離、遠處從哪開始、多遠最糊、近處從哪開始 */uniform vec2 uPx;'+ZL+'float cz(vec2 u){float d=lz(texture2D(uZ,u).r)-uC.x;return d>0.?clamp((d-uC.y)/uC.z,0.,1.):clamp((-d-uC.w)/(uC.w*1.1),0.,1.);}void main(){vec2 e=uPx*.25;vec3 c=min((texture2D(uS,vU+e).rgb+texture2D(uS,vU-e).rgb+texture2D(uS,vU+vec2(e.x,-e.y)).rgb+texture2D(uS,vU+vec2(-e.x,e.y)).rgb)*.25,vec3(6.));gl_FragColor=vec4(c,cz(vU));}',
fb:HP+'varying vec2 vU;uniform sampler2D uS;uniform vec2 uPx;uniform float uT;void main(){vec4 c=texture2D(uS,vU);float k=c.a;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*uPx*uT*.45;k=max(k,texture2D(uS,vU+o).a*.75);}vec3 s=c.rgb*.6;float w=.6,t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.9;for(int i=0;i<TAPS;i++){float f=float(i)+.5,a=t+f*2.39996,r=sqrt(f/float(TAPS));vec4 q=texture2D(uS,vU+vec2(cos(a),sin(a))*r*uT*k*uPx);/* 清楚的東西不可以暈出來；亮的燈多算一點，會變成一顆顆光點 */float g=smoothstep(r*k*.75-.10,r*k*.75+.06,q.a)+.015;g*=1.+max(q.r,max(q.g,q.b))*.6;s+=q.rgb*g;w+=g;}gl_FragColor=vec4(s/w,k);}',
/* 最後合成 */
fi:HP+'varying vec2 vU;uniform sampler2D uS,uA,uB,uG,uH,uF;uniform float uDf;uniform vec4 uK;/* 角落陰影、發光、立體霧、光束 */uniform vec4 uW;/* 夜晚、銳利、時間、暗角 */uniform vec2 uPx;'+FIN+
'void main(){vec4 s=texture2D(uS,vU);vec3 c=s.rgb;if(uW.y>0.){vec3 n=(texture2D(uS,vU+vec2(uPx.x,0.)).rgb+texture2D(uS,vU-vec2(uPx.x,0.)).rgb+texture2D(uS,vU+vec2(0.,uPx.y)).rgb+texture2D(uS,vU-vec2(0.,uPx.y)).rgb)*.25;c=max(vec3(0.),c+clamp((c-n)*uW.y,-.06,.06));}'+
'if(uDf>0.){vec4 q=texture2D(uF,vU);c=mix(c,q.rgb,smoothstep(.02,.22,q.a));}'+
'if(uK.x>0.){float a=texture2D(uA,vU).r;c*=mix(vec3(1.),mix(vec3(.10,.10,.18),vec3(1.),a),uK.x*mix(.35,1.,s.a));}'+
'if(uK.z>0.){vec4 f=texture2D(uG,vU);c=c*mix(1.,f.a,uK.z)+f.rgb*uK.z;}if(uK.w>0.)c+=texture2D(uH,vU).rgb*uK.w;vec3 b=uK.y>0.?texture2D(uB,vU).rgb*uK.y:vec3(0.);vec3 o=mix(c+b*.6,fin(c+b),s.a);'+
/* 調色：暗處偏冷、亮處偏暖，四角稍暗 */
'float l=dot(o,vec3(.3,.59,.11));o+=mix(vec3(-.010,.0,.020),vec3(.014,.006,-.012),smoothstep(.1,.8,l))*(1.-s.a*.0);o=mix(vec3(l),o,1.06);vec2 q=vU-.5;o*=1.-dot(q,q)*uW.w;o+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+uW.z,vec2(.06711056,.00583715))))-.5)/160.;gl_FragColor=vec4(o,1.);}',
cp:HP+'varying vec2 vU;uniform sampler2D uS;void main(){gl_FragColor=vec4(texture2D(uS,vU).rgb,1.);}'};
/* gl 必須是 WebGL2；prog、quad 由引擎給。fx：1 基本（發光溢出）2 加角落陰影、立體霧、光束 3 更細 */
function make(gl,prog,quad){const PR={};const hf=gl.getExtension('EXT_color_buffer_half_float'),ff=gl.getExtension('EXT_color_buffer_float'),HDR=!!(hf||ff);const pg=(k,df='')=>PR[k+df]||(PR[k+df]=prog(gl,QV,P[k],['aP'],df));
 const mkT=(w,h,f,lin)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);if(f==='z')gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);else if(f==='h')gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);[[gl.TEXTURE_MIN_FILTER,lin?gl.LINEAR:gl.NEAREST],[gl.TEXTURE_MAG_FILTER,lin?gl.LINEAR:gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));return t};
 const rt=(w,h,f)=>{w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));const t=mkT(w,h,f,1),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,b,w,h}};
 const kill=o=>{if(!o)return;if(o.t)gl.deleteTexture(o.t);if(o.z)gl.deleteTexture(o.z);if(o.b)gl.deleteFramebuffer(o.b);if(o.rc)gl.deleteRenderbuffer(o.rc);if(o.rz)gl.deleteRenderbuffer(o.rz)};
 let S=null,MS=null,L={},key='';
 /* 依尺寸和等級準備畫布；沒變就不動 */
 function size(w,h,fx,sam,df){sam=Math.min(sam,gl.getParameter(gl.MAX_SAMPLES)|0);const k=[w,h,fx,sam,df?1:0].join();if(k===key)return;key=k;kill(S);kill(MS);for(const i in L)kill(L[i]);L={};const F=fx&&HDR?'h':'b',IF=F==='h'?gl.RGBA16F:gl.RGBA8;S=rt(w,h,F);S.z=mkT(w,h,'z');gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,S.z,0);MS=null;
  if(sam>1){MS={b:gl.createFramebuffer(),rc:gl.createRenderbuffer(),rz:gl.createRenderbuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,MS.b);gl.bindRenderbuffer(gl.RENDERBUFFER,MS.rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sam,IF,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,MS.rc);gl.bindRenderbuffer(gl.RENDERBUFFER,MS.rz);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sam,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,MS.rz);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){kill(MS);MS=null}}
  if(fx){let a=w/2,b=h/2;for(let i=0;i<5;i++){L['d'+i]=rt(a,b,F);a/=2;b/=2}if(df){L.f=rt(w/2,h/2,F);L.f2=rt(w/2,h/2,F)}if(fx>1){L.a=rt(w/2,h/2,'b');L.a2=rt(w/2,h/2,'b');const q=fx>2?2.5:3.5;L.g=rt(w/q,h/q,F);L.s=rt(w/4,h/4,F);L.s2=rt(w/4,h/4,F)}}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 const bind=(u,n,t,i)=>{if(!u[n])return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[n],i)};
 const pass=(k,o,set,df)=>{const p=pg(k,df),u=p.u;gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.b:null);gl.viewport(0,0,o?o.w:gl.drawingBufferWidth,o?o.h:gl.drawingBufferHeight);set(u);quad()};
 return{hdr:HDR,size,target(){gl.bindFramebuffer(gl.FRAMEBUFFER,MS?MS.b:S.b)},get w(){return S.w},get h(){return S.h},mem(){let n=0;const f=S.w*S.h;n+=f*12;if(MS)n+=f*12*4;for(const k in L)n+=L[k].w*L[k].h*8;return n},
  /* c：{cam,R,U,F,tx,ty,near,far,sun,sc,fog,nt,tm,vf:[濃度,高,薄],pp,pc,tD,k:[...]} */
  finish(fx,c){if(MS){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,MS.b);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.b);gl.blitFramebuffer(0,0,S.w,S.h,0,0,S.w,S.h,gl.COLOR_BUFFER_BIT|(fx>1||L.f?gl.DEPTH_BUFFER_BIT:0),gl.NEAREST);if(gl.invalidateFramebuffer)gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])}
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);
   if(!fx){pass('cp',null,u=>bind(u,'uS',S.t,0));done();return}
   const zu=u=>{bind(u,'uZ',S.z,1);u.uCam&&gl.uniform3fv(u.uCam,c.cam);u.uR&&gl.uniform3fv(u.uR,c.R);u.uU&&gl.uniform3fv(u.uU,c.U);u.uF&&gl.uniform3fv(u.uF,c.F);u.uO&&gl.uniform4f(u.uO,c.tx,c.ty,c.near,c.far)},px=(u,o)=>u.uPx&&gl.uniform2f(u.uPx,1/o.w,1/o.h);
   /* 發光溢出：一層層縮小再疊回來 */pass('br',L.d0,u=>{bind(u,'uS',S.t,0);px(u,L.d0);gl.uniform1f(u.uT,c.th)});for(let i=1;i<5;i++)pass('dn',L['d'+i],u=>{bind(u,'uS',L['d'+(i-1)].t,0);px(u,L['d'+(i-1)])});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=3;i>=0;i--)pass('up',L['d'+i],u=>{bind(u,'uS',L['d'+(i+1)].t,0);px(u,L['d'+(i+1)]);gl.uniform1f(u.uT,.92)});gl.disable(gl.BLEND);
   let kA=0,kG=0,kS=0;if(fx>1){kA=c.ao===undefined?.85:c.ao;pass('ao',L.a,u=>{zu(u);px(u,L.a)});pass('ab',L.a2,u=>{zu(u);bind(u,'uS',L.a.t,0);px(u,L.a)});
    if(c.vf[0]>0){kG=1;pass('fg',L.g,u=>{zu(u);bind(u,'uD',c.tD,2);gl.uniform3fv(u.uSun,c.sun);gl.uniform3fv(u.uSC,c.sc);gl.uniform3fv(u.uFog,c.fog);gl.uniform4f(u.uV,c.vf[0],c.vf[1],c.vf[2],c.tm);gl.uniform4fv(u.uPp,c.pp);gl.uniform3fv(u.uPc,c.pc)},'#define STEPS '+(fx>2?18:11)+'\n')}
    /* 月亮或太陽在畫面前方才算光束 */const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],fz=d(c.sun,c.F);if(fz>.12){const x=d(c.sun,c.R)/fz/c.tx*.5+.5,y=d(c.sun,c.U)/fz/c.ty*.5+.5,m=Math.max(Math.abs(x-.5),Math.abs(y-.5));kS=.5*Math.max(0,Math.min(1,(1.25-m)*2));if(kS>.01){pass('sm',L.s,u=>{zu(u);bind(u,'uS',S.t,0);gl.uniform4f(u.uL2,x,y,0,0)});pass('sf',L.s2,u=>{bind(u,'uS',L.s.t,0);gl.uniform4f(u.uL2,x,y,0,0);gl.uniform1f(u.uT,.55)});pass('sf',L.s,u=>{bind(u,'uS',L.s2.t,0);gl.uniform4f(u.uL2,x,y,0,0);gl.uniform1f(u.uT,.35)})}}}
   const DF=L.f&&c.df?1:0;if(DF){const q=c.dw||0;pass('fd',L.f,u=>{zu(u);bind(u,'uS',S.t,0);px(u,L.f);gl.uniform4f(u.uC,c.fo,lerp(6,22,q),lerp(34,70,q),lerp(8.5,16,q))});pass('fb',L.f2,u=>{bind(u,'uS',L.f.t,0);px(u,L.f);gl.uniform1f(u.uT,L.f.h*(c.df>1?.0145:.0085))},'#define TAPS '+(fx>1?26:14)+'\n')}
   pass('fi',null,u=>{bind(u,'uF',DF?L.f2.t:S.t,5);u.uDf&&gl.uniform1f(u.uDf,DF);bind(u,'uS',S.t,0);bind(u,'uA',fx>1?L.a2.t:S.t,1);bind(u,'uB',L.d0.t,2);bind(u,'uG',fx>1?L.g.t:S.t,3);bind(u,'uH',fx>1?L.s.t:S.t,4);gl.uniform4f(u.uK,kA,c.bl,kG,kS);gl.uniform4f(u.uW,c.nt,c.shp||0,c.tm%7,.42+.25*c.nt);px(u,S)});done()},
  end(){key='';kill(S);kill(MS);for(const i in L)kill(L[i]);S=MS=null;L={}}};
 function done(){gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.depthMask(true);gl.activeTexture(gl.TEXTURE0)}}
/* 算細節圖：k 0 岩石 1 地面 */
function bake(gl,prog,quad,k,n=1024){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);const p=bake.p||(bake.p=new WeakMap());let q=p.get(gl);if(!q)p.set(gl,q=prog(gl,QV,BK,['aP']));gl.useProgram(q.p);gl.uniform1f(q.u.uK,k);gl.viewport(0,0,n,n);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);quad();gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(b);gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]].forEach(([a,c])=>gl.texParameteri(gl.TEXTURE_2D,a,c));const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
return{G,make,bake,FIN}})();
