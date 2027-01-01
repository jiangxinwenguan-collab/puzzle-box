/* ===== 競技競速遊戲共用 3D 工具 RK =====
   RK.open(el,ui,h)：開一個 3D 畫面（WebGL）＋上層 2D 介面（400 寬的邏輯座標），支援多指。
   RK.mb()：拼模型（box/ball/cyl/cone/lathe/quad/tri），顏色＋材質 m：0 一般 1 草地 2 柏油 3 水 4 發光 5 岩石 6 雪 7 金屬車漆 8 木頭 9 沙 10 玻璃 11 樹葉
   v.draw(mesh,矩陣,{tint,glow,a})、v.fx 粒子／影子／光點（billboard 與貼地四邊形）。 */
const RK=(()=>{
const V=S3.V,M=S3.M,TAU=Math.PI*2;
const rgb=h=>{const v=parseInt(h.slice(1),16);return[(v>>16)/255,(v>>8&255)/255,(v&255)/255]};
const lerp=(a,b,u)=>a+(b-a)*u,sm=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)},wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
/* 一棟建築（或機關）單獨當模型用：v.draw(RK.mdl('gmill'),矩陣) */
const mdl=(k,m)=>({n:0,ins:[[k,m||M.id()]]});
/* ---- 模型 ---- */
function mb(){
  const D=[],B={D,m0:M.id(),k:0,
    at(m){B.m0=m;B.q=M.nm(m);return B},id(){return B.at(M.id())},mat(k){B.k=k;return B},
    v(p,n,c){const a=M.xp(B.m0,p),q=B.q,x=q[0]*n[0]+q[1]*n[1]+q[2]*n[2],y=q[3]*n[0]+q[4]*n[1]+q[5]*n[2],z=q[6]*n[0]+q[7]*n[1]+q[8]*n[2],l=Math.hypot(x,y,z)||1;D.push(a[0],a[1],a[2],x/l,y/l,z/l,c[0],c[1],c[2],B.k)},
    /* 看板（Blender 算好的樹、石頭、佈景，名稱見 PRP.s）：站在原點，s 倍大；sw>0 隨風搖、sw<0 自己發亮 */
    spr(k,s=1,sw=0,fl,dy=0){const q=PRP.s[k];if(!q)return B;const a=M.xp(B.m0,[0,dy,0]),z=Math.hypot(B.m0[0],B.m0[1],B.m0[2])*s,S=2048,u0=q[0]/S,u1=(q[0]+q[2])/S,v0=q[1]/S,v1=(q[1]+q[3])/S,w=q[4]*z/2,x=(fl?-q[7]:q[7])*z,y0=q[6]*z,y1=(q[6]+q[5])*z,p=(i,j)=>D.push(a[0],a[1],a[2],x+i*w,j?y1:y0,sw,(i<0)!==!!fl?u0:u1,j?v0:v1,1,20);p(-1,0);p(1,0);p(1,1);p(-1,0);p(1,1);p(-1,1);B.sp=1;return B},
    /* 觀眾：第 i 個人（0~47），身高 h；會自己歡呼、換動作 */
    fan(i,h=1.7){const a=M.xp(B.m0,[0,0,0]),z=Math.hypot(B.m0[0],B.m0[1],B.m0[2])*h*1.06,c=i%16/16,r=(i/16|0)*2/6,p=(x,j)=>D.push(a[0],a[1],a[2],x*z*.445,j*z,0,c+(x+1)/32,r+(1-j)/6,1,22);p(-1,0);p(1,0);p(1,1);p(-1,0);p(1,1);p(-1,1);B.sp=B.cr=1;return B},
    /* 建築（名稱見 PRP.b）：下載好才會出現；g 自己發亮 */
    mdl(k,m,g){(B.ins=B.ins||[]).push([k,m?M.ch(B.m0,m):B.m0,g]);return B},
    tri(a,b,c,col,n){const C=typeof col==='string'?rgb(col):col;n=n||V.nrm(V.cross(V.sub(b,a),V.sub(c,a)));B.v(a,n,C);B.v(b,n,C);B.v(c,n,C);return B},
    quad(a,b,c,d,col,n){n=n||V.nrm(V.cross(V.sub(b,a),V.sub(c,a)));B.tri(a,b,c,col,n);return B.tri(a,c,d,col,n)},
    /* 方塊：可上窄下寬（tx,tz 是頂面縮放） */
    box(x,y,z,w,h,d,col,tx=1,tz=1,ox=0,oz=0){const a=w/2,b=h/2,e=d/2,P=(i,j,k)=>j<0?[x+i*a,y-b,z+k*e]:[x+i*a*tx+ox,y+b,z+k*e*tz+oz];
      const q=(p,r,s,t)=>B.quad(p,r,s,t,col);q(P(-1,1,-1),P(-1,1,1),P(1,1,1),P(1,1,-1));q(P(-1,-1,1),P(-1,-1,-1),P(1,-1,-1),P(1,-1,1));
      q(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1));q(P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1));q(P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1));q(P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1));return B},
    /* 旋轉體：pr=[[半徑,高],...] 繞 y 軸，平滑法線 */
    lathe(x,y,z,pr,col,s=14,flat){if(mb.q<1)s=Math.max(5,Math.round(s*mb.q));const C=typeof col==='function'?col:(c=>()=>c)(rgb(col)),n=pr.map((p,i)=>{const a=pr[Math.max(0,i-1)],b=pr[Math.min(pr.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]});
      for(let i=0;i<pr.length-1;i++)for(let j=0;j<s;j++){const a0=j/s*TAU,a1=(j+1)/s*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),p=pr[i],q=pr[i+1];let np=n[i],nq=n[i+1];if(flat){const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;np=nq=[dy/l,-dx/l]}
        const A=[x+p[0]*c0,y+p[1],z+p[0]*s0],Q=[x+p[0]*c1,y+p[1],z+p[0]*s1],E=[x+q[0]*c1,y+q[1],z+q[0]*s1],F=[x+q[0]*c0,y+q[1],z+q[0]*s0],Na=[np[0]*c0,np[1],np[0]*s0],Nb=[np[0]*c1,np[1],np[0]*s1],Nc=[nq[0]*c1,nq[1],nq[0]*s1],Nd=[nq[0]*c0,nq[1],nq[0]*s0],k=C(i,j);
        B.v(A,Na,k);B.v(E,Nc,k);B.v(Q,Nb,k);B.v(A,Na,k);B.v(F,Nd,k);B.v(E,Nc,k)}return B},
    ball(x,y,z,rx,ry,rz,col,s=14){if(mb.q<1)s=Math.max(6,Math.round(s*mb.q));const m=B.m0,pr=[];const h=Math.max(mb.q<1?4:6,s*.6|0),q0=mb.q;mb.q=1;for(let i=0;i<=h;i++){const a=-Math.PI/2+Math.PI*i/h;pr.push([Math.max(1e-4,Math.cos(a)),Math.sin(a)])}B.at(M.ch(m,M.T(x,y,z),M.S(rx,ry,rz)));B.lathe(0,0,0,pr,col,s);mb.q=q0;return B.at(m)},
    /* 圓柱：軸向 ax 'x'|'y'|'z'，r2 頂半徑，帶蓋 */
    cyl(x,y,z,r,h,col,ax='y',r2,s=14){r2=r2===undefined?r:r2;const m=B.m0;B.at(M.ch(m,M.T(x,y,z),ax==='x'?M.R([0,0,1],-Math.PI/2):ax==='z'?M.R([1,0,0],Math.PI/2):M.id()));B.lathe(0,0,0,[[1e-4,-h/2],[r,-h/2],[r,-h/2],[r2,h/2],[r2,h/2],[1e-4,h/2]],col,s,1);return B.at(m)},
    cone(x,y,z,r,h,col,s=9){return B.lathe(x,y,z,[[1e-4,0],[r,0],[1e-4,h]],col,s,1)},
    torus(x,y,z,R,r,col,ax='y',s=20,t=8){const m=B.m0,C=typeof col==='function'?col:(c=>()=>c)(rgb(col));B.at(M.ch(m,M.T(x,y,z),ax==='x'?M.R([0,0,1],-Math.PI/2):ax==='z'?M.R([1,0,0],Math.PI/2):M.id()));
      for(let i=0;i<s;i++)for(let j=0;j<t;j++){const P=(a,b)=>{a=a/s*TAU;b=b/t*TAU;const c=Math.cos(b),n=[Math.cos(a)*c,Math.sin(b),Math.sin(a)*c];return[[Math.cos(a)*R+n[0]*r,n[1]*r,Math.sin(a)*R+n[2]*r],n]};const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1),k=C(i,j);[a,c,b,a,d,c].forEach(q=>B.v(q[0],q[1],k))}return B.at(m)}
  };B.q=M.nm(B.m0);return B}
mb.q=1;/* 小於 1 時圓形零件用較少的面（一大群角色用） */
/* ---- 著色器 ---- */
const NZ='float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}';
/* 看板：從腳底的點往相機的右邊、上面張開；影子那一遍改成朝太陽張開 */
const BVS='vec3 bb(vec3 w){float s=length(uM[0].xyz);vec2 o=aN.xy*s;if(aC.a>21.5){float h=fract(sin(dot(floor(w.xz*8.),vec2(12.98,78.23)))*43758.5),t=uTm*(.5+h*.35)+h*9.;if(fract(t)>.42){vC.y+=1./6.;o.y+=abs(sin(t*12.6))*.09;}}else if(aN.z>0.)o.x+=(sin(uTm*1.5+w.x*.5+w.z*.7)+.4*sin(uTm*3.7+w.x))*o.y*aN.z;return uBR*o.x+uBU*o.y;}';
const VS='attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uM;uniform mat4 uVP;uniform mat4 uSV;uniform vec3 uBR,uBU;uniform float uTm;varying vec4 vS;varying vec3 vN;varying vec3 vW;varying vec4 vC;'+BVS+'void main(){vec4 w=uM*vec4(aP,1.);vN=mat3(uM)*aN;vC=aC;if(aC.a>19.5&&(aC.a<20.5||aC.a>21.5)){w.xyz+=bb(w.xyz);vN=vec3(aN.z,0.,0.);}vW=w.xyz;vS=uSV*w;gl_Position=uVP*w;}';
const VD='attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uM;uniform mat4 uSV;uniform vec3 uBR,uBU;uniform float uTm;varying vec4 vC;'+BVS+'void main(){vec4 w=uM*vec4(aP,1.);vC=aC;if(aC.a>19.5&&aC.a<20.5)w.xyz+=bb(w.xyz);gl_Position=uSV*w;}',FD='precision mediump float;varying vec4 vC;uniform sampler2D uQ1;void main(){if(vC.a>19.5&&vC.a<20.5&&texture2D(uQ1,vC.xy).a<.5)discard;gl_FragColor=vec4(1.);}';
const FS='precision highp float;uniform vec3 uCam,uSun,uSC,uUp,uDn,uFog;uniform vec4 uT;uniform vec2 uFd;uniform float uTm,uGl,uSO;uniform sampler2D uSM,uP1,uP2,uQ1,uQ2,uQ3;varying vec4 vS;varying vec3 vN;varying vec3 vW;varying vec4 vC;'+NZ+
 /* 實拍材質的細紋：uP1＝草、土、岩、木，uP2＝沙、雪、灰泥、布；中間值 .5。兩種大小疊起來才看不出重複，近看再帶一點凹凸 */
 'vec2 ax(vec3 n){vec3 a=abs(n);return a.y>.62?vW.xz:a.x>a.z?vW.zy:vW.xy;}'+
 'float pg(sampler2D t,vec2 p,vec4 k){return dot(texture2D(t,p),k)*.62+dot(texture2D(t,mat2(.8,.6,-.6,.8)*p*.27),k)*.38;}'+
 /* 回傳：xy＝凹凸的斜度、z＝深淺（同 pg）；遠處不算凹凸 */
 'vec3 pn(sampler2D t,vec2 p,vec4 k,float a){float h=dot(texture2D(t,p),k),o=dot(texture2D(t,mat2(.8,.6,-.6,.8)*p*.27),k);vec2 s=vec2(0.);if(a>.01)s=vec2(h-dot(texture2D(t,p+vec2(.006,0.)),k),h-dot(texture2D(t,p+vec2(0.,.006)),k))*a;return vec3(s,h*.62+o*.38);}'+
 'float sh(float df){if(uSO<.5)return 1.;vec3 p=vS.xyz*.5+.5;vec2 e=abs(p.xy-.5);float ed=smoothstep(.42,.5,max(e.x,e.y));if(ed>=1.||p.z>1.)return 1.;float b=.0012+.003*(1.-clamp(df,0.,1.)),s=0.;vec2 q=p.xy*1024.-.5,f=fract(q);q=(floor(q)+.5)/1024.;for(int i=-1;i<3;i++)for(int j=-1;j<3;j++){float wx=i<0?1.-f.x:i>1?f.x:1.,wy=j<0?1.-f.y:j>1?f.y:1.;s+=wx*wy*step(p.z-b,texture2D(uSM,q+vec2(float(i),float(j))/1024.).r);}return mix(s/9.,1.,ed);}'+
 /* 霧與調色 */'vec3 fin(vec3 o,float d){float f=smoothstep(uFd.x,uFd.y,d);o=mix(o,uFog,f);o=o*(1.+o*.18)/(1.+o*.24);float lm=dot(o,vec3(.3,.59,.11));o=mix(vec3(lm),o,1.16);return mix(o,o*o*(3.-2.*o),.28*(1.-f));}'+
 'void main(){vec3 v=uCam-vW;float d=length(v);v/=d;'+
 /* 算好的圖：20 看板、21 建築、22 觀眾 */
 'if(vC.a>19.5){vec3 c,o;if(vC.a>20.5&&vC.a<21.5){vec3 n=normalize(vN);c=texture2D(uQ2,vC.xy).rgb*uT.rgb;float l=max(0.,dot(n,uSun)*.85+.15)*mix(.12,1.,sh(dot(n,uSun)));o=c*(mix(uDn,uUp,n.y*.5+.5)*1.12+uSC*l)+c*c*uGl*1.3;gl_FragColor=vec4(fin(o,d)*uT.a,uT.a);return;}vec4 t=vC.a<20.5?texture2D(uQ1,vC.xy):texture2D(uQ3,vC.xy);float a=clamp((t.a-.3)*2.6,0.,1.);if(a<.2)discard;c=t.rgb/t.a*uT.rgb;o=c*(mix(uDn,uUp,.72)*.72+uSC*.6);o=mix(o,c*1.12,clamp(-vN.x,0.,1.))+c*uGl;gl_FragColor=vec4(fin(o,d),a*uT.a);return;}'+
 'vec3 n=normalize(vN);vec3 c=vC.rgb*uT.rgb;float m=vC.a+.5;float sp=.12,gl=18.,em=0.,rf=0.;float nf=1.-smoothstep(40.,120.,d),nb=1.-smoothstep(14.,34.,d);'+
 'if(m<1.){float h=pg(uP2,ax(n)*.55,vec4(0.,0.,1.,0.));c*=1.+(h-.5)*(n.y>.62?1.15:.5);}else if(m<2.){float a=ns(vW.xz*.09),b=ns(vW.xz*.7),e=ns(vW.xz*4.);c*=.68+.34*a+.2*b+nf*.18*(e-.5);c.r+=.05*(a-.5);c*=1.+.07*sin(vW.x*.55+vW.z*.32+a*5.);vec2 fc=vW.xz*2.6,fi=floor(fc);float fh=hs(fi);vec2 fo=fract(fc)-.5-vec2(hs(fi+7.)-.5,hs(fi+3.)-.5)*.6;c=mix(c,fh>.988?vec3(1.,.95,.7):vec3(1.,.75,.85),nf*step(.975,fh)*(1.-smoothstep(.09,.13,length(fo)))*step(.6,n.y)*.85);vec3 u=pn(uP1,vW.xz*.34,vec4(1.,0.,0.,0.),1.6*nb);float h=u.z;c*=mix(1.,.16+1.68*h,.9);c.r*=.86+.28*h;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.3)*vec3(.94,.84,.66);n=normalize(n+vec3(u.x,0.,u.y));sp=.02;}'+
 'else if(m<3.){float b=ns(vW.xz*.35);c*=.8+.16*b;float ck=abs(ns(vW.xz*.55+3.)-.5)+abs(ns(vW.xz*2.3)-.5)*.25;c*=1.-nf*.32*(1.-smoothstep(.004,.022,ck));float pt=smoothstep(.7,.72,ns(vW.xz*.13+9.));c*=1.-.1*pt;vec3 u=pn(uP1,vW.xz*.3,vec4(0.,1.,0.,0.),1.5*nb);float h=u.z;c*=.42+1.16*h;n=normalize(n+vec3(u.x,0.,u.y));sp=.12;gl=14.;}'+
 'else if(m<4.){float a=ns(vW.xz*.28+uTm*.5),b=ns(vW.xz*.55-uTm*.4);n=normalize(n+vec3(a-.5,0.,b-.5)*.55);c*=.8+.5*a*b;c+=smoothstep(.62,.7,a*.5+b*.5)*.28;float gk=ns(vW.xz*3.+uTm*1.3)*ns(vW.xz*4.3-uTm*1.1);c+=nf*smoothstep(.62,.8,gk)*.9;sp=.9;gl=60.;rf=.35;}'+
 'else if(m<5.){em=1.;}'+
 'else if(m<6.){float a=ns(vW.xz*.5+vW.y*.6),b=ns(vW.xy*1.7+vW.z);c*=.7+.4*a+.22*b;vec2 q=ax(n)*.24;vec3 u=pn(uP1,q,vec4(0.,0.,1.,0.),2.*nb);c*=.3+1.4*u.z;n=normalize(n+vec3(u.x,0.,u.y));sp=.04;}'+
 'else if(m<7.){float a=ns(vW.xz*.12),b=ns(vW.xz*14.);c*=.9+.14*a;c+=nf*step(.93,b)*.25;vec3 u=pn(uP2,vW.xz*.22,vec4(0.,1.,0.,0.),1.4*nb);float h=u.z;c*=.62+.76*h;n=normalize(n+vec3(u.x,0.,u.y));sp=.3;gl=24.;}'+
 'else if(m<8.){c=mix(c,c*c*1.25,.45);sp=1.1;gl=110.;rf=.2;}'+
 'else if(m<9.){float a=ns(vec2(vW.x*.6+vW.z*.6,vW.y*7.));c*=.78+.4*a;vec2 q=ax(n)*.5;c*=.35+1.3*pg(uP1,q.yx,vec4(0.,0.,0.,1.));}'+
 'else if(m>=11.){vec3 q=vW*2.2;float a=ns(q.xy*1.7+q.z*1.3),b=ns(q.zy*4.1+q.x*2.7),e=ns(q.xz*8.3+q.y*6.1);n=normalize(n+vec3(a-.5,(b-.5)*.7,e-.5)*(.5+.75*nf));c*=.62+.42*a+.3*b+nf*.36*(e-.4);c+=vec3(.1,.09,.0)*pow(1.-abs(dot(n,v)),2.);sp=.05;}'+
 'else if(m>=10.){sp=1.4;gl=160.;rf=.5;}'+
 'else{float a=ns(vW.xz*.1),b=ns(vec2(vW.x*.9+vW.z*.35,vW.z*.2)*2.);c*=.82+.2*a+nf*.16*b;vec3 u=pn(uP2,vW.xz*.26,vec4(1.,0.,0.,0.),1.5*nb);float h=u.z;c*=.5+h;n=normalize(n+vec3(u.x,0.,u.y));}'+
 'float df=dot(n,uSun);float l=max(0.,df*.85+.15),sd=em>.5?1.:sh(df);l*=mix(.12,1.,sd);vec3 amb=mix(uDn,uUp,n.y*.5+.5);vec3 o=c*(amb+uSC*l);vec3 h=normalize(uSun+v);o+=uSC*pow(max(0.,dot(n,h)),gl)*sp*step(0.,df+.2)*sd;float fr=pow(1.-max(0.,dot(n,v)),3.);o+=uUp*fr*(.1+rf*.5);if(m>=7.&&m<8.||m>=10.&&m<11.){vec3 r=reflect(-v,n);float hz=smoothstep(-.05,.05,r.y);vec3 sk=mix(uFog*1.05,uUp*1.05,smoothstep(0.,.7,r.y));sk+=vec3(.3)*smoothstep(.5,.75,ns(r.xz/(abs(r.y)+.25)*2.))*hz;o=mix(o,mix(uDn*.45,sk,hz),m<8.?.09+.5*fr:.22+.6*fr);}else if(rf>.0){vec3 r=reflect(-v,n);o=mix(o,mix(uFog,uUp*1.3,clamp(r.y*1.4,0.,1.)),rf*(.25+.75*fr));}'+
 'o=mix(o,c*1.25,em);o+=c*uGl;gl_FragColor=vec4(fin(o,d)*uT.a,uT.a);}';
/* 天空：漸層、太陽、流動的雲、星星 */
const VK='attribute vec2 aP;varying vec2 vU;void main(){vU=aP;gl_Position=vec4(aP,.9999,1.);}';
const FK='precision highp float;varying vec2 vU;uniform vec3 uR,uU,uF,uSun,uSC,uA,uB,uFog;uniform vec4 uO;uniform float uTm;'+NZ+
 'void main(){vec3 r=normalize(uF+uR*vU.x*uO.x+uU*vU.y*uO.y);float y=r.y;float mt=0.;vec3 c=mix(uB,uA,smoothstep(0.,.55,y));c=mix(uFog,c,smoothstep(-.02,.16,y));float s=max(0.,dot(r,uSun));c+=uSC*(pow(s,900.)*3.+pow(s,60.)*.3+pow(s,8.)*.12);'+
 'if(uO.z>0.&&y<.3&&y>-.05){float az=atan(r.x,r.z);vec2 e=vec2(cos(az),sin(az));float h1=.045+.13*ns(e*3.1+4.)+.05*ns(e*9.)+.018*ns(e*31.),h2=.02+.075*ns(e*4.7+11.)+.03*ns(e*15.)+.01*ns(e*47.);vec3 m1=mix(uFog,mix(uA,uB,.45)*.86,.5),m2=mix(uFog,mix(uA,uFog,.25)*.62,.42);float sn=smoothstep(.12,.17,y+.03*ns(e*40.));mt=smoothstep(h1,h1-.004,y);c=mix(c,mix(m1,vec3(1.)*(uO.w>.5?.5:1.),sn*.5),mt);float t2=smoothstep(h2,h2-.004,y);c=mix(c,mix(uFog,m2,smoothstep(0.,.05,y)*.6+.4),t2);mt=max(mt,t2);}'+
 'if(y>.02&&mt<1.){vec3 c0=c;vec2 q=r.xz/(y+.18)*1.6+uTm*.012,sq=uSun.xz*.16;float k=ns(q)*.46+ns(q*2.1+3.)*.28+ns(q*4.3)*.16+ns(q*9.1)*.1,k2=ns(q+sq)*.5+ns(q*2.1+3.+sq*2.1)*.32+ns(q*4.3+sq*4.3)*.18;float a=smoothstep(.62-uO.z*.3,.84,k)*smoothstep(.02,.2,y);float li=clamp(.72+(k-k2)*2.6,.35,1.15);vec3 cc=mix(mix(uA,uB,.55),mix(uB,vec3(1.),.8),li)*(uO.w>.5?.45:1.);c=mix(c,cc+uSC*pow(s,6.)*.35*(1.-a),a*.88);if(uO.w>.5){vec2 g=r.xz/(y+.3)*90.;float t=hs(floor(g));c+=step(.985,t)*(1.-a)*(.5+.5*sin(uTm*2.+t*90.))*smoothstep(.45,.0,length(fract(g)-.5));}c=mix(c,c0,mt);}gl_FragColor=vec4(c,1.);}';
/* 粒子／貼地四邊形：預乘透明度，a=0 就是加亮 */
const VB='attribute vec3 aP;attribute vec3 aU;attribute vec4 aC;uniform mat4 uVP;varying vec3 vU;varying vec4 vC;void main(){vU=aU;vC=aC;gl_Position=uVP*vec4(aP,1.);}';
const FB='precision mediump float;varying vec3 vU;varying vec4 vC;void main(){float k=vU.z,a;float r=length(vU.xy);if(k<.5)a=smoothstep(1.,.0,r);else if(k<1.5)a=1.-smoothstep(.8,1.,r);else if(k<2.5)a=1.;else if(k<3.5)a=smoothstep(1.,.9,r)*smoothstep(.62,.78,r);else if(k<4.5){float q=abs(vU.x);a=(1.-q)*(1.-q)*(1.-abs(vU.y));a=min(1.,a*1.8);}else a=1.-smoothstep(.55,1.,abs(vU.x));gl_FragColor=vC*a;}';
/* 圖片看板（人物） */
const VT='attribute vec3 aP;attribute vec2 aU;uniform mat4 uVP;varying vec2 vU;void main(){vU=aU;gl_Position=uVP*vec4(aP,1.);}';
const FT='precision mediump float;varying vec2 vU;uniform sampler2D uS;uniform vec4 uT;void main(){vec4 c=texture2D(uS,vU);if(c.a<.05)discard;gl_FragColor=vec4(c.rgb*uT.rgb,c.a)*uT.a;}';
/* 遊戲開 plain:1＝地板桌面不貼實拍細紋（每點少查六次圖），給要求跟手的遊戲用 */
const PLAIN=FS.replace(/(float pg\([^)]*\)\{).*?\}/,'$1return .5;}').replace(/(vec3 pn\([^)]*\)\{).*?o\*\.38\);\}/,'$1return vec3(0.,0.,.5);}');
function prog(gl,vs,fs,at){const p=gl.createProgram();[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error('fx shader',gl.getShaderInfoLog(h));gl.attachShader(p,h)});at.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
/* 環境：天空頂、天空底、霧、太陽色、環境光上下 */
const ENV={
  day:{a:'#2f7fe0',b:'#a8dcff',fog:'#cfeaf6',sc:'#fff0cc',up:'#8fb4d8',dn:'#5a6a50',sun:[.45,.7,.35],near:90,far:420,cl:.6},
  dusk:{a:'#4a3a8a',b:'#ff9a6a',fog:'#ffc49a',sc:'#ffb070',up:'#9a7ab0',dn:'#6a4a4a',sun:[-.6,.32,.55],near:80,far:400,cl:.8},
  desert:{a:'#3a8ad0',b:'#ffe2b0',fog:'#f8dcb0',sc:'#fff0c4',up:'#a8a8b0',dn:'#8a6a48',sun:[.3,.8,-.3],near:100,far:440,cl:.2},
  snow:{a:'#5a9ad8',b:'#e4f2ff',fog:'#e6f1fa',sc:'#f4e6d0',up:'#8aa8d4',dn:'#7a8aa8',sun:[-.4,.55,-.5],near:70,far:360,cl:.9},
  night:{a:'#0a0e30',b:'#3a2a78',fog:'#241e54',sc:'#d4d8ff',up:'#7c80c4',dn:'#4a3c70',sun:[.3,.6,.5],near:80,far:380,cl:.4,st:1},
  lava:{a:'#2a1020',b:'#a83a20',fog:'#6a2418',sc:'#ffcaa4',up:'#9c7886',dn:'#a85030',sun:[.5,.6,-.2],near:70,far:340,cl:1},
  candy:{a:'#5aa4f8',b:'#ffcbe6',fog:'#fbd4ea',sc:'#f0dcc0',up:'#8a86c0',dn:'#a0708c',sun:[.4,.75,.3],near:90,far:400,cl:.7},
  sea:{a:'#1a78d0',b:'#a0f0f0',fog:'#c4f2f0',sc:'#fff6d8',up:'#80c0d8',dn:'#4a8088',sun:[.5,.65,.4],near:100,far:460,cl:.5},
  hall:{a:'#1a2444',b:'#3a4a7a',fog:'#2a3660',sc:'#fff0d8',up:'#7a88b0',dn:'#4a4460',sun:[.25,.9,.35],near:60,far:200,cl:0}};
/* 建築模型檔 scene/props-b.bin：全部遊戲共用一份 */
const BLD={p:0,d:null,get(){if(!BLD.p){BLD.p=1;fetch(PLT.url('props-b.bin')).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{BLD.d=b}).catch(()=>{setTimeout(()=>{BLD.p=0},8000)})}return BLD.d}};
/* ---- 開畫面 ---- */
function open(el,ui,h){
  const mo=new Map();/* 多指：id→{x,y,sx,sy,t} */
  const H={tall:1,hd:1,wide:h.wide,update(dt){h.update(dt)},draw(c){c.clearRect(0,0,400,A.H);if(!gl){T2(c,'這台裝置不支援 3D 畫面',200,A.H/2,18);return}sync();if(!eco()||A.done||!(A.fc=(A.fc||0)+1&1)||!A.d3){A.d3=1;h.draw3(v,A)}c.save();h.hud&&h.hud(c,A);c.restore();if(A.modal)A.modal.draw(c)}};
  const A=arena(el,H),cv=el.firstChild,gc=document.createElement('canvas');gc.className='rk3';gc.style.cssText='position:absolute;pointer-events:none;';cv.style.position='relative';el.insertBefore(gc,cv);if(getComputedStyle(el).position==='static')el.style.position='relative';
  const go={antialias:true,alpha:false,powerPreference:'high-performance'},gl=h.gl2&&gc.getContext('webgl2',go)||gc.getContext('webgl',go);
  const P=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*A.H/r.height]};
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{const [x,y]=P(e);if(A.done)return;if(A.modal){A.modal.down(x,y);return}const q={x,y,sx:x,sy:y,t:A.t,id:e.pointerId};mo.set(e.pointerId,q);h.down&&h.down(q)});
  cv.addEventListener('pointermove',e=>{const q=mo.get(e.pointerId);if(!q)return;const [x,y]=P(e);q.dx=x-q.x;q.dy=y-q.y;q.x=x;q.y=y;/* raw：一格之內的每個細點和真實時間（要很細的手感才用） */if(h.raw){const l=e.getCoalescedEvents?e.getCoalescedEvents():[];(l.length?l:[e]).forEach(z=>{const [a,b]=P(z);h.raw(q,a,b,z.timeStamp/1000)})}h.move&&h.move(q)});
  const up=e=>{const q=mo.get(e.pointerId);if(!q)return;mo.delete(e.pointerId);h.up&&h.up(q)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  A.fingers=mo;const stop0=A.stop;A.stop=()=>{stop0();hum.stop();if(gl){const x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext()}};
  if(!gl)return A;
  const p3=prog(gl,VS,h.plain?PLAIN:FS,['aP','aN','aC']),pk=prog(gl,VK,FK,['aP']),pb=prog(gl,VB,FB,['aP','aU','aC']),pt=prog(gl,VT,FT,['aP','aU']),pd=prog(gl,VD,FD,['aP','aN','aC']);
  /* 真的影子：從太陽方向拍一張深度圖 */
  const SZ=1024,sx=gl.getExtension('WEBGL_depth_texture');let sT=null,sF=null,sOn=0,SV=M.id(),pass=0;if(sx){sT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sT);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT,SZ,SZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));const ct=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ct);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SZ,SZ,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);sF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ct,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sT,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)sF=null;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  /* 實拍細紋：四張灰階併成一張的四個色版；還沒下載好（或離線抓不到）或開了省電，就是一格中間灰 */
  const PH=[['grass','soil','rock','wood'],['sand','snow','plaster','linen'],null].map(l=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,128]));
    if(l)PLT.pack(l).then(o=>{if(!o||gl.isContextLost())return;const u=gl.getParameter(gl.ACTIVE_TEXTURE),f=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),pm=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,o.w,o.w,0,gl.RGBA,gl.UNSIGNED_BYTE,o.d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');e&&gl.texParameteri(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,2);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,f);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm);gl.activeTexture(u)});return t});
  /* 看板、建築、觀眾的圖：第一次用到才下載；沒好之前是透明的（看不到東西，不會出錯） */
  const QT={},qt=f=>{let t=QT[f];if(t)return t;t=QT[f]=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    const i=new Image();i.onload=()=>{if(gl.isContextLost())return;let m=i;if(QG.q<.6||eco()){m=document.createElement('canvas');m.width=i.naturalWidth/2;m.height=i.naturalHeight/2;m.getContext('2d').drawImage(i,0,0,m.width,m.height)}const u=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);const pm=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm);const p2=x=>!(x&x-1),k=h.gl2||p2(m.width)&&p2(m.height);if(k)gl.generateMipmap(gl.TEXTURE_2D);[[gl.TEXTURE_MIN_FILTER,k?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));gl.activeTexture(u)};i.onerror=()=>{setTimeout(()=>{if(QT[f]===t)delete QT[f]},8000)};i.src=PLT.url(f);return t};
  const qb=(q,o)=>{[['props',4,'uQ1'],['props-b',5,'uQ2'],['show-crowd',6,'uQ3']].forEach(([f,i,n])=>{if(!q[n])return;const t=QT[f]||QT.no||(QT.no=(()=>{const z=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,z);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));return z})());gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(q[n],i)});gl.activeTexture(gl.TEXTURE0)};
  const MS={};/* 建築模型 → 這個畫面的緩衝 */
  const ms=k=>{let o=MS[k];if(o)return o;const D=BLD.get();if(!D)return null;const q=PRP.b[k],V8=new Int16Array(D,q[1],q[2]*8),I=new Uint16Array(D,q[1]+q[2]*16,q[3]),f=new Float32Array(q[3]*10),z=1/32767;for(let i=0;i<I.length;i++){const a=I[i]*8,b=i*10;for(let j=0;j<3;j++){f[b+j]=V8[a+j]*z*q[0];f[b+3+j]=V8[a+3+j]*z}f[b+6]=V8[a+6]*z;f[b+7]=V8[a+7]*z;f[b+8]=1;f[b+9]=21}return MS[k]=v.up(f)};
  const skyB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  let fa=new Float32Array(10*6*256),fn=0;const fbuf=gl.createBuffer(),tbuf=gl.createBuffer(),ID=M.id();gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);
  const sync=()=>{let z=eco()?.62:1;if(h.maxd){const d=cv.width/(parseFloat(cv.style.width)||cv.width);z=Math.min(z,h.maxd/d)}const w=Math.round(cv.width*z),hh=Math.round(cv.height*z);if(gc.width!==w||gc.height!==hh){gc.width=w;gc.height=hh}if(gc.style.width!==cv.style.width||gc.style.height!==cv.style.height){gc.style.width=cv.style.width;gc.style.height=cv.style.height}if(gc._l!==cv.offsetLeft||gc._t!==cv.offsetTop){gc._l=cv.offsetLeft;gc._t=cv.offsetTop;gc.style.left=gc._l+'px';gc.style.top=gc._t+'px'}};
  const v={gl,env:ENV.day,/* 給外掛的畫法用（26r2 的立體選手）：目前在畫影子還是畫面、怎麼接回來 */x:{prog,st:()=>({pass,SV,sOn,sT}),back(){gl.useProgram(pass?pd.p:p3.p)}},cam:[0,5,10],tm:0,
    up(b){if(b.sp)qt('props');if(b.cr)qt('show-crowd');if(b.ins)qt('props-b');const d=b.D||b,f=new Float32Array(d),o={b:gl.createBuffer(),n:f.length/10};gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);o.sp=b.sp;o.ins=b.ins;return o},free(o){if(o&&o.b){gl.deleteBuffer(o.b);o.b=null;o.n=0}},
    /* 影子：f 是要照到的中心，R 半徑；fn() 裡照常 v.draw */
    shadow(f,R,env,fn){if(!sF||QG.q<.6||eco()){sOn=0;return}const s=V.nrm(env.sun),r=V.nrm(V.cross([0,1,.001],s)),u=V.cross(s,r),q=R*2/SZ,g=V.dot(r,f),h=V.dot(u,f),a=Math.round(g/q)*q,b=Math.round(h/q)*q,d=V.dot(s,f),k=1/R,z=1/(R*2.2);SV=new Float32Array([r[0]*k,u[0]*k,-s[0]*z,0,r[1]*k,u[1]*k,-s[1]*z,0,r[2]*k,u[2]*k,-s[2]*z,0,-a*k,-b*k,d*z,1]);gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.viewport(0,0,SZ,SZ);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.colorMask(false,false,false,false);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pd.p);[0,1,2].forEach(i=>gl.enableVertexAttribArray(i));gl.uniformMatrix4fv(pd.u.uSV,false,SV);gl.uniform3fv(pd.u.uBR,r);gl.uniform3fv(pd.u.uBU,V.nrm([u[0]*.35,u[1]*.35+.65,u[2]*.35]));gl.uniform1f(pd.u.uTm,A.t);qb(pd.u);pass=1;fn();pass=0;gl.colorMask(true,true,true,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);sOn=1},
    /* 開始一格：相機 eye 看向 at，fov 度；roll 側傾 */
    begin(eye,at,fov=62,env,roll=0){const E=env||v.env;v.env=E;v.cam=eye;const asp=gc.width/gc.height,f=V.nrm(V.sub(at,eye)),r0=V.nrm(V.cross(f,[0,1,0])),u0=V.cross(r0,f),cr=Math.cos(roll),sr=Math.sin(roll),r=V.add(V.mul(r0,cr),V.mul(u0,sr)),u=V.sub(V.mul(u0,cr),V.mul(r0,sr));v.R=r;v.U=u;v.F=f;
      const W=M.id();W[0]=r[0];W[4]=r[1];W[8]=r[2];W[1]=u[0];W[5]=u[1];W[9]=u[2];W[2]=-f[0];W[6]=-f[1];W[10]=-f[2];W[12]=-V.dot(r,eye);W[13]=-V.dot(u,eye);W[14]=V.dot(f,eye);
      const fy=fov*Math.PI/180;v.VP=M.mul(M.P(fy,asp,.3,900),W);v.ty=Math.tan(fy/2);v.tx=v.ty*asp;gl.viewport(0,0,gc.width,gc.height);
      const sun=V.nrm(E.sun),C=k=>E['_'+k]||(E['_'+k]=rgb(E[k]));v.tm=A.t;gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pk.p);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.bindBuffer(gl.ARRAY_BUFFER,skyB);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      const k=pk.u;gl.uniform3fv(k.uR,r);gl.uniform3fv(k.uU,u);gl.uniform3fv(k.uF,f);gl.uniform3fv(k.uSun,sun);gl.uniform3fv(k.uSC,C('sc'));gl.uniform3fv(k.uA,C('a'));gl.uniform3fv(k.uB,C('b'));gl.uniform3fv(k.uFog,C('fog'));gl.uniform4f(k.uO,v.tx,v.ty,E.cl,E.st||0);gl.uniform1f(k.uTm,v.tm);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.useProgram(p3.p);[0,1,2].forEach(i=>gl.enableVertexAttribArray(i));const q=p3.u;gl.uniformMatrix4fv(q.uVP,false,v.VP);gl.uniform3fv(q.uCam,eye);gl.uniform3fv(q.uSun,sun);gl.uniform3fv(q.uSC,C('sc').map(x=>x*.95));gl.uniform3fv(q.uUp,C('up'));gl.uniform3fv(q.uDn,C('dn'));gl.uniform3fv(q.uFog,C('fog'));gl.uniform2f(q.uFd,E.near,E.far);gl.uniform1f(q.uTm,v.tm);gl.uniform1f(q.uSO,sOn);gl.uniformMatrix4fv(q.uSV,false,SV);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sT);gl.uniform1i(q.uSM,1);[2,3].forEach((i,j)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,PH[eco()?2:j]);gl.uniform1i(j?q.uP2:q.uP1,i)});qb(q);gl.uniform3fv(q.uBR,r);gl.uniform3fv(q.uBU,V.nrm([u[0]*.55,u[1]*.55+.45,u[2]*.55]));fn=0},
    draw(o,m,s){if(!o)return;if(o.ins){qt('props-b');for(const [k,i,g] of o.ins){const q=ms(k);if(q)v.draw(q,m?M.mul(m,i):i,g?{glow:g}:s)}}if(!o.n)return;if(pass){gl.uniformMatrix4fv(pd.u.uM,false,m||ID);gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);gl.drawArrays(gl.TRIANGLES,0,o.n);return}const q=p3.u,t=s&&s.tint,a=s&&s.a!==undefined?s.a:1;gl.uniformMatrix4fv(q.uM,false,m||ID);gl.uniform4f(q.uT,t?t[0]:1,t?t[1]:1,t?t[2]:1,a);gl.uniform1f(q.uGl,s&&s.glow||0);if(a<1){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
      gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);if(o.sp&&a>=1)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.drawArrays(gl.TRIANGLES,0,o.n);if(o.sp)gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(a<1)gl.disable(gl.BLEND)},
    /* 收集四邊形：四角、樣式 k（0 柔光 1 圓點 2 實色 3 圈 4 十字星 5 帶狀）、顏色、透明、亮（1=加亮） */
    q4(a,b,c,d,k,col,al,add){if(fn+60>fa.length){const z=new Float32Array(fa.length*2);z.set(fa);fa=z}const C=typeof col==='string'?(RGBC[col]||(RGBC[col]=rgb(col))):col,r=C[0]*al,g=C[1]*al,bl=C[2]*al,w=al*(1-(add||0));const p=(q,x,y)=>{fa[fn++]=q[0];fa[fn++]=q[1];fa[fn++]=q[2];fa[fn++]=x;fa[fn++]=y;fa[fn++]=k;fa[fn++]=r;fa[fn++]=g;fa[fn++]=bl;fa[fn++]=w};p(a,-1,-1);p(b,1,-1);p(c,1,1);p(a,-1,-1);p(c,1,1);p(d,-1,1)},
    /* 面向鏡頭的光點 */
    dot(p,s,k,col,al,add,sy){const r=V.mul(v.R,s),u=V.mul(v.U,sy||s);v.q4(V.sub(V.sub(p,r),u),V.sub(V.add(p,r),u),V.add(V.add(p,r),u),V.add(V.sub(p,r),u),k,col,al,add)},
    /* 貼地橢圓（影子、光圈） */
    flat(x,y,z,w,d,h,k,col,al,add){const c=Math.cos(h),s=Math.sin(h),P=(a,b)=>[x+a*w*c+b*d*s,y,z-a*w*s+b*d*c];v.q4(P(-1,-1),P(1,-1),P(1,1),P(-1,1),k,col,al,add)},
    line(a,b,w,col,al,add,k=5){const d=V.nrm(V.sub(b,a)),s=V.mul(V.nrm(V.cross(d,V.sub(v.cam,a))),w);v.q4(V.sub(a,s),V.add(a,s),V.add(b,s),V.sub(b,s),k,col,al,add)},
    flush(){if(!fn)return;gl.useProgram(pb.p);gl.uniformMatrix4fv(pb.u.uVP,false,v.VP);gl.bindBuffer(gl.ARRAY_BUFFER,fbuf);gl.bufferData(gl.ARRAY_BUFFER,fa.subarray(0,fn),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,fn/10);gl.enable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(p3.p);fn=0},
    /* 圖片看板：tex 由 v.tex(canvas) 建立；站在 p 上、寬 w 高 h，uv=[u0,v0,u1,v1] */
    tex(c,o){const t=o||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));return t},
    board(t,p,w,h,uv,o){const r=V.mul(V.nrm([v.R[0],0,v.R[2]]),w/2),up=o&&o.up||[0,1,0],u=V.mul(up,h),[a,b,c,d]=uv||[0,0,1,1],R0=o&&o.rot||0;let q0=V.sub(p,r),q1=V.add(p,r),q2=V.add(q1,u),q3=V.add(q0,u);if(R0){const m=o.pc||V.add(p,V.mul(u,.42)),n=V.nrm(V.cross(r,u)),c=Math.cos(R0),s=Math.sin(R0),f=q=>{const d=V.sub(q,m),x=V.cross(n,d);return V.add(m,V.add(V.mul(d,c),V.mul(x,s)))};q0=f(q0);q1=f(q1);q2=f(q2);q3=f(q3)}gl.useProgram(pt.p);gl.uniformMatrix4fv(pt.u.uVP,false,v.VP);const T=o&&o.tint||[1,1,1];gl.uniform4f(pt.u.uT,T[0],T[1],T[2],o&&o.a!==undefined?o.a:1);gl.bindTexture(gl.TEXTURE_2D,t);gl.bindBuffer(gl.ARRAY_BUFFER,tbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...q0,a,d,...q1,c,d,...q2,c,b,...q0,a,d,...q2,c,b,...q3,a,b]),gl.DYNAMIC_DRAW);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,6);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enableVertexAttribArray(2);gl.useProgram(p3.p)},
    /* 世界座標→介面座標（400 寬） */
    scr(p){const m=v.VP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(w<.1)return null;return[(( m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*400,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*A.H,w]}};
  const RGBC={};
  /* 粒子：世界座標 */
  let ps=[];v.spawn=o=>{if(ps.length<420)ps.push(Object.assign({v:[0,0,0],l:.6,s:.3,g:0,k:0,c:'#ffffff',a:1,add:0,gr:0,dr:0},o,{ml:o.l||.6}))};
  v.boom=(p,col,n,sp,s,o)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,b=Math.random()*1.2,q=sp*(.4+Math.random()*.7);v.spawn(Object.assign({p:p.slice(),v:[Math.cos(a)*Math.cos(b)*q,Math.sin(b)*q,Math.sin(a)*Math.cos(b)*q],c:Array.isArray(col)?col[i%col.length]:col,s:s*(.6+Math.random()*.8),l:.4+Math.random()*.4,g:9,add:1},o))}};
  v.stepP=dt=>{for(const p of ps){p.l-=dt;p.v[1]-=p.g*dt;const q=p.dr?Math.exp(-p.dr*dt):1;for(let i=0;i<3;i++){p.v[i]*=q;p.p[i]+=p.v[i]*dt}p.s+=p.gr*dt}ps=ps.filter(p=>p.l>0)};
  v.drawP=()=>{for(const p of ps)v.dot(p.p,Math.max(.01,p.s),p.k,p.c,p.a*Math.min(1,p.l/p.ml*1.6),p.add)};
  /* 玩家的紙娃娃當看板：ang 0 正面、180 背面；每 15 度一張，第一次用到才畫 */
  const DT=new Map();v.doll=(p,H,yaw,o={})=>{const AVX=window.AV;if(!AVX||!AVX.sprite)return false;const pose=o.pose||'idle',ph=o.ph|0;let g=Math.round(wrap(yaw-Math.atan2(v.cam[0]-p[0],v.cam[2]-p[2]))*180/Math.PI/15)*15;g=(-g+360)%360;const k=(o.id||'')+pose+ph+'@'+g;let t=DT.get(k);if(!t){if(o.lazy&&v._dn===A.t&&DT.size)t=DT.get(v._dk);if(!t){try{const a=Object.assign({},o.av||AVX.mine(),o.hold===0?{hd:0}:{});t=v.tex(AVX.sprite(a,pose,ph,0,g))}catch(e){console.error(e);return false}DT.set(k,t);v._dn=A.t;v._dk=k}}
    /* 圖 384x512、腳底在 480、人高 320 */const c0=o.cut||0,bot=(480-320*c0)/512;/* 圖要從最上緣畫起：高個子、蓬頭髮、戴帽子、舉手都會超過 320 */const w=H*384/320;v.board(t,[p[0],p[1]+H*c0,p[2]],w,H*(1.5-c0),[0,0,1,bot],Object.assign({pc:[p[0],p[1]+H*(c0+.42*(1.1-c0)),p[2]]},o));return true};
  /* 玩家紙娃娃的運動動作：mo 動作名（run/idle/jump/dive/fall/cheer/sit/row/swim），u 0~1 的一輪；每種動作切成幾格、每 30 度一張，用到才畫，來不及就先用最接近的 */
  const MT=new Map(),MCAP=170,MF={run:8,idle:4,cheer:6,jump:1,dive:1,fall:2,ride:1,row:6,push:2,drum:6};let mTok=-1;
  const mpose=(mo,u)=>{const K=AV3_.motion,P=mo==='putt'?K.cyc('idle',0):mo==='cheer'||mo==='idle'?K.cyc(mo,u):K.cyc('walk',mo==='run'?u:.02);if(mo==='run'){P.l=P.l.slice();P.r=P.r.slice();P.l[3]*=1.9;P.r[3]*=1.9;P.l[4]=P.r[4]=1.65;P.gL=[P.gL[0]*1.55,P.gL[1]*2.5,P.gL[2]*1.3];P.gR=[P.gR[0]*1.55,P.gR[1]*2.5,P.gR[2]*1.3]}
    else if(mo==='jump')return Object.assign(P,{l:[70,110],r:[70,110],gL:[.2,.24,-10],gR:[-.2,.12,40]});else if(mo==='dive')return Object.assign(P,{l:[160,172],r:[160,172],gL:[-.1,.06,50],gR:[-.05,.02,50]});
    else if(mo==='fall'){const a=u<.5?0:1;return Object.assign(P,{l:[a?100:140,a?80:150],r:[a?140:100,a?150:80],gL:[a?.24:-.1,.16,0],gR:[a?-.1:.24,.1,0]})}
    else if(mo==='ride')return Object.assign(P,{l:[74,70],r:[74,70],gL:[.12,.03,0],gR:[-.12,.03,0],dy:12});
    else if(mo==='drum'){const i=(window.AVACT||[]).findIndex(a=>a[0]==='打鼓');if(i>0)return K.cyc('act:'+i,u)}
    else if(mo==='putt')return Object.assign(P,{l:[38,30],r:[38,30]});else if(mo==='push')return Object.assign(P,{l:[30,-60],r:[30,-60],dy:u<.5?6:12});
    else if(mo==='row'){const q=Math.sin(u*TAU);return Object.assign(P,{l:[60+q*40,60+q*70],r:[60+q*40,60+q*70],gL:[0,0,0],gR:[0,0,0]})}return P};
  const meOK=()=>window.AV&&AV.poseShot&&window.AV3_&&AV3_.motion;
  /* 只留有畫到人的範圍再上傳，記憶體省一半以上；r 是留下的範圍（原圖 384x512 的像素） */
  let tA=null,tB=null;const trim=im=>{if(!tA){tA=document.createElement('canvas');tA.width=48;tA.height=64;tB=document.createElement('canvas')}const c=tA.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,48,64);c.drawImage(im,0,0,48,64);const d=c.getImageData(0,0,48,64).data;let a=48,b=64,e=-1,f=-1;for(let i=3,k=0;i<d.length;i+=4,k++)if(d[i]){const x=k%48,y=k/48|0;if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}if(e<0){a=b=0;e=47;f=63}const x0=Math.max(0,a-1)*8,y0=Math.max(0,b-1)*8,x1=Math.min(48,e+2)*8,y1=Math.min(64,f+2)*8;tB.width=x1-x0;tB.height=y1-y0;tB.getContext('2d').drawImage(im,-x0,-y0);return{t:v.tex(tB),r:[x0,y0,x1,y1]}};
  /* 整套華服是後來才下載好的：好了之後把先前畫的舊圖丟掉重畫 */
  let csw=0;const csOK=()=>{const c=AV.mine().cs,ok=!c||!AV3_.costume||AV3_.costume.has(c);if(!ok)csw=1;else if(csw){csw=0;mTop=0;MT.forEach(z=>gl.deleteTexture(z.t));MT.clear()}return ok};
  const meTex=(mo,i,g)=>{const k=mo+i+'@'+g;let t=null;try{const im=AV.poseShot(Object.assign({},AV.mine(),{hd:0}),mpose(mo,i/(MF[mo]||1)),g);if(!im)return null;t=trim(im)}catch(e){console.error(e);return null}if(MT.size>=MCAP){const a=MT.keys().next().value;gl.deleteTexture(MT.get(a).t);MT.delete(a)}MT.set(k,t);return t};
  /* 開打前先把會用到的動作畫好：L=[[動作,第幾格],…]，每種 12 個角度；一次只畫一張，回傳還有沒有沒畫完的 */
  v.meWarm=L=>{if(!meOK()||!csOK())return false;for(const [mo,i] of L)for(let g=0;g<360;g+=30)if(!MT.has(mo+i+'@'+g))return!!meTex(mo,i,g);return false};
  /* 頭頂（含頭髮、帽子）是人高的幾倍，要在頭上放東西時用 */
  let mTop=0;v.meTop=()=>{if(mTop||!meOK())return mTop||1;mTop=1;try{const im=AV.poseShot(Object.assign({},AV.mine(),{hd:0}),mpose('idle',0),0),d=im.getContext('2d').getImageData(0,0,384,512).data;for(let i=3;i<d.length;i+=4)if(d[i]>40){mTop=(480-Math.floor(i/1536))/320;break}}catch(e){}return mTop};
  let mG=null;v.me=(p,H,yaw,mo,u=0,o={})=>{if(!meOK())return v.doll(p,H,yaw,{pose:mo==='run'?'walk':'idle',ph:u*2|0,lazy:1,hold:0,tint:o.tint});csOK();/* 每 30 度一張；剛好在兩張中間時留在原本那張，才不會來回閃 */const gd=wrap(yaw-Math.atan2(v.cam[0]-p[0],v.cam[2]-p[2]))*180/Math.PI;let g=mG!==null&&Math.abs(((gd-mG+540)%360+360)%360-180)<19?mG:Math.round(gd/30)*30;mG=g;g=((-g%360)+360)%360;const n=MF[mo]||1,i=Math.floor((u-Math.floor(u))*n)%n,k=mo+i+'@'+g;let t=MT.get(k);if(t){MT.delete(k);MT.set(k,t)}
    if(!t){if(mTok===A.t&&MT.size>0){let bd=1e9;for(const [q,z] of MT){const [a,b]=q.split('@'),d=Math.abs(((+b-g+540)%360)-180)+(a===mo+i?0:a.startsWith(mo)?20:200);if(d<bd){bd=d;t=z}}}
      if(!t){t=meTex(mo,i,g);if(!t)return false;mTok=A.t}}
    const s=H/320,[x0,y0,x1,y1]=t.r,q=V.add(p,V.mul(V.nrm([v.R[0],0,v.R[2]]),((x0+x1)/2-192)*s));q[1]+=(480-y1)*s;v.board(t.t,q,(x1-x0)*s,(y1-y0)*s,null,Object.assign({pc:[p[0],p[1]+H*.462,p[2]]},o));return true};
  A.v=v;A.gl=gl;A.gc=gc;return A}
/* ---- 引擎聲（單一低音振盪器，跟著速度變） ---- */
const hum=(()=>{let ac=null,o=null,g=null,f=null;return{set(freq,vol){if(muted||navigator.webdriver){if(g)g.gain.value=0;return}try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)()}if(ac.state==='suspended')ac.resume();if(!o){o=ac.createOscillator();o.type='sawtooth';f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;g=ac.createGain();g.gain.value=0;o.connect(f);f.connect(g);g.connect(ac.destination);o.start()}o.frequency.setTargetAtTime(freq,ac.currentTime,.06);f.frequency.setTargetAtTime(250+freq*3,ac.currentTime,.1);g.gain.setTargetAtTime(vol,ac.currentTime,.08)}catch(e){}},stop(){try{if(o){o.stop();o.disconnect();g.disconnect()}}catch(e){}o=g=f=null}}})();
/* ---- 介面零件 ---- */
const T2=(c,s,x,y,z,f,st,al)=>XK.T(c,s,x,y,z,f||'#ffffff',st===undefined?'#0a1222cc':st,al);
const pill=(c,x,y,w,h,col)=>{c.fillStyle=col||'#0e1830cc';c.beginPath();c.roundRect(x,y,w,h,Math.min(h/2,16));c.fill()};
/* 圓按鈕：r 半徑、p 充能 0~1 */
const rbtn=(c,x,y,r,col,on,p,art)=>{c.save();c.globalAlpha=on?1:.55;c.fillStyle='#0a1222aa';c.beginPath();c.arc(x,y,r+4,0,7);c.fill();const g=c.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,shade(col,.25));g.addColorStop(1,shade(col,-.25));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();if(p!==undefined){c.lineWidth=5;c.strokeStyle='#ffffff30';c.beginPath();c.arc(x,y,r+2,0,7);c.stroke();c.strokeStyle='#ffd35a';c.lineCap='round';c.beginPath();c.arc(x,y,r+2,-Math.PI/2,-Math.PI/2+TAU*clamp(p,0,1));c.stroke()}art&&art(c,x,y,r);c.restore()};
/* 個人最佳與獎牌：每款每關存最好成績（秒，越小越好；或分數） */
const KEY='puzzlebox.race';let R={};try{R=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(R))}catch(e){}};
const best=(id,n,t,big)=>{const a=R[id]||(R[id]={}),b=a[n];if(t===undefined)return b;if(b===undefined||(big?t>b:t<b)){a[n]=Math.round(t*100)/100;save();return true}return false};
const MED=[['流星','#9be7ff'],['金牌','#ffd35a'],['銀牌','#d8e2f0'],['銅牌','#e0a070']];
/* 依標準秒數 par 給獎牌：0 流星 1 金 2 銀 3 銅 4 無 */
const medal=(t,par)=>t<=par*.94?0:t<=par?1:t<=par*1.08?2:t<=par*1.2?3:4;
const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return(m?m+':'+(s<10?'0':''):'')+s.toFixed(2)};
const opt=(id,k,d)=>{const a=R['o_'+id]||{};return a[k]===undefined?d:a[k]},setOpt=(id,k,x)=>{(R['o_'+id]||(R['o_'+id]={}))[k]=x;save()};
/* 省電畫質：3D 畫面隔一格才畫、解析度降低、不算影子；介面照常清楚 */
function eco(){return opt('rk','eco',0)}
const tog=(c,x,y,w,s,on)=>{pill(c,x,y,w,34);T2(c,s,x+13,y+17,14,'#ffffff',null,'left');const X=x+w-46;c.fillStyle=on?'#3aa86a':'#4a5470';c.beginPath();c.roundRect(X,y+7,36,20,10);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(X+(on?26:10),y+17,8,0,7);c.fill()};
/* 浮動提示字：m.say(字,色,大小)、m.step(dt)、m.draw(c,y) */
const Msg=()=>{let L=[];return{say(s,c='#ffffff',z=22){const o=L.find(m=>m.s===s);if(o){o.t=1.4;return}L.push({s,c,z,t:1.4});if(L.length>3)L.shift()},step(dt){L.forEach(m=>m.t-=dt);L=L.filter(m=>m.t>0)},
  draw(c,y){L.forEach((m,i)=>{const u=clamp((1.4-m.t)*7,0,1),k=.6+.4*u+Math.sin(u*Math.PI)*.2;c.save();c.globalAlpha=clamp(m.t*3,0,1);c.translate(200,y+i*32);c.scale(k,k);T2(c,m.s,0,0,m.z,m.c);c.restore()})}}};
/* 結束與延遲事件：A.after(秒,做什麼)、A.runQ()、A.win(星,字)、A.lose(標題,字) */
const wire=(A,ui)=>{A.q=[];A.after=(d,f)=>A.q.push([A.t+d,f]);A.runQ=()=>{const g=A.q.filter(z=>A.t>=z[0]);if(g.length){A.q=A.q.filter(z=>A.t<z[0]);g.forEach(z=>z[1]())}};A.win=(s,x)=>A.end(ui,true,s,x);A.lose=(a,b)=>A.end(ui,false,0,b,a);return A};
/* 賽前畫面共用：漸層底、左右箭頭、數值格、大按鈕 */
const fade=(c,y,H)=>{const g=c.createLinearGradient(0,y,0,H);g.addColorStop(0,'#0a122200');g.addColorStop(.2,'#0a1222d8');g.addColorStop(1,'#0a1222f4');c.fillStyle=g;c.fillRect(0,y,400,H-y)};
const arr=(c,x,y,s)=>{c.fillStyle='#0a1222b0';c.beginPath();c.arc(x,y,24,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=4;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-s*4,y-9);c.lineTo(x+s*5,y);c.lineTo(x-s*4,y+9);c.stroke()};
const bars=(c,x,y,k,v,col,mx=5)=>{T2(c,k,x,y,13,'#b8c8e0',null,'left');for(let j=0;j<mx;j++){c.fillStyle=j<v?col:'#ffffff22';c.beginPath();c.roundRect(x+32+j*15,y-5,12,10,3);c.fill()}};
const big=(c,s,y,on=true)=>{c.fillStyle=on?'#ffc93c':'#4a5470';c.beginPath();c.roundRect(60,y,280,56,18);c.fill();T2(c,s,200,y+29,21,on?'#2a1a08':'#a8b4cc',null)};
const chip=(c,x,y,w,h,on,col,t,d)=>{c.fillStyle=on?'#2a3c64':'#172640';c.beginPath();c.roundRect(x,y,w,h,14);c.fill();c.lineWidth=on?3:1;c.strokeStyle=on?col:'#ffffff20';c.stroke();T2(c,t,x+w/2,y+20,15,'#ffffff',null);if(d)XK.para(c,d,x+9,y+42,w-18,11.5,'#b8c8e0',16)};
return{mdl,eco,tog,Msg,wire,fade,arr,bars,big,chip,V,M,mb,rgb,lerp,sm,wrap,ENV,open,hum,T2,pill,rbtn,best,medal,MED,fmt,opt,setOpt,TAU}})();
