/* ===== 遊戲中精緻畫面（五）：共用立體材質機 SOLID =====
   給一段形狀（map）和一段材質（mat），打光、陰影、反光、透光後烘成圖片。
   各遊戲自己寫形狀、材質和燈光色，這裡只負責「怎麼算光」。BAKE.ok() 是 false 時全部回傳 null，遊戲走原本畫法。 */
const SOLID=(()=>{
  const LIB=`uniform vec3 C,C2;uniform float t,A,L;uniform vec3 LC,SK,GC,RC;
#define S(a,b,x) smoothstep(a,b,x)
#define TAU 6.2831853
struct M{vec3 al;float ro;float me;float ss;float em;};
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sx(float a,float b,float k){return -sm(-a,-b,k);}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0<.001?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
/* 圓餅：軸朝觀眾（z） */
float disc(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float ring(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float h1(float n){return fract(sin(n*91.17)*43758.5);}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}
/* 木紋：回傳 0～1 深淺，g 是沿著紋路的方向座標 */
float wood(vec2 p){float w=fb(vec3(p.x*.35,p.y*2.2,1.));float r=sin((p.y*5.+w*7.+sin(p.x*.6)*.6)*3.);float f=ns(vec3(p.x*2.,p.y*46.,4.));return clamp(.5+.28*r+.35*(w-.5)+.30*(f-.5),0.,1.);}
`;
  /* 打光：EV＝實拍攝影棚全景（scene/sd-env，四種粗糙度直向疊），DT＝實拍細紋（scene/sd-det：布、灰泥、金屬刮痕）；RD＝兩張圖好了沒。做法 tools/scene3d/sdenv.py */
  const MAIN=o=>`
uniform sampler2D EV,DT;uniform float RD;
vec3 nor(vec3 p){vec2 e=vec2(.0035,-.0035);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
const vec3 KL=${o.flat?'vec3(-.05,.10,.9937)':'vec3(-.4767,.6992,.5328)'};
vec3 evr(vec2 q,float r){vec3 c=texture2D(EV,vec2(q.x,(clamp(q.y,.012,.988)+r)*.25)).rgb;return c*c*6.;}
vec3 env(vec3 d,float ro,vec3 am){${o.flat?'d=vec3(d.x,d.z*.9-.1,-d.y);':''}
  if(RD<.5){vec3 c=mix(GC,SK,S(.1,1.,d.y*.5+.5));return c+LC*1.9*S(.80-.3*ro,.90+.1*ro,dot(d,vec3(-.4767,.6992,.5328)))*(1.-ro);}
  vec2 q=vec2(fract(atan(d.z,d.x)/TAU+.264),acos(clamp(d.y*.82-.26,-1.,1.))/3.14159);float r=clamp(ro*3.4,0.,3.),f=min(floor(r),2.);vec3 e=mix(evr(q,f),evr(q,f+1.),r-f);
  float l=dot(e,vec3(.33));return e*mix(am*1.25+.06,LC,S(.9,3.,l))*.92;}
vec3 dt3(vec3 p,vec3 w){return texture2D(DT,p.zy).rgb*w.x+texture2D(DT,p.xz).rgb*w.y+texture2D(DT,p.xy).rgb*w.z;}
void main(){
  vec2 u=v*${(o.ext||1.1).toFixed(3)}${o.ax?`*vec2(${o.ax.toFixed(4)},1.)`:''}${o.cy?`+vec2(0.,${o.cy.toFixed(3)})`:''};float ti=${(o.tilt||0).toFixed(3)};vec3 rd=vec3(0.,-sin(ti),-cos(ti)),up=vec3(0.,cos(ti),-sin(ti));vec3 ro=vec3(u.x,0.,0.)+up*u.y-rd*3.2;
  float d=0.,id=0.;bool hit=false;${o.box?'float far=6.4;'+o.box:''}
  for(int i=0;i<${o.steps||96};i++){vec2 h=map(ro+rd*d);if(h.x<.0022){hit=true;id=h.y;break;}d+=h.x*${(o.k||.85).toFixed(2)};if(d>${o.box?'far':'6.4'})break;}
  if(!hit){gl_FragColor=vec4(0.);return;}
  vec3 p=ro+rd*d,n=nor(p);M m=M(C,.5,0.,0.,0.);mat(id,p,n,m);n=normalize(n);
  /* 實拍細紋：粗糙的像布、中等的像灰泥、金屬有刮痕；亮面和發光的不加 */
  float wa=0.;if(RD>.5&&m.em<.5){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 k=vec3(S(.5,.66,m.ro)*(1.-m.me),0.,S(.3,.8,m.me)*.38);k.y=(1.-k.x)*(1.-k.z)*S(.14,.42,m.ro)*.55;k*=${(o.grain===undefined?1:o.grain).toFixed(2)};
    float q=1.05;vec3 z=p*q+id*.37,g0=dt3(z,w)*k;float h=g0.x+g0.y+g0.z,e=.006;vec3 gx=dt3(z+vec3(e,0.,0.),w)*k,gy=dt3(z+vec3(0.,e,0.),w)*k,gz=dt3(z+vec3(0.,0.,e),w)*k;
    vec3 g=vec3(gx.x+gx.y+gx.z,gy.x+gy.y+gy.z,gz.x+gz.y+gz.z)-h;g-=n*dot(g,n);n=normalize(n-g*1.15);wa=h-.5*(k.x+k.y+k.z);m.al*=1.+wa*.42;m.ro=clamp(m.ro-wa*.35,.04,1.);}
  float ao=1.;for(int i=1;i<6;i++){float q=.022*float(i*i);ao-=(q-map(p+n*q).x)*.62/(.35+q*3.2)*.42;}ao=clamp(ao,.10,1.);
  float sh=1.;${o.noshadow||o.flat?'':`{float s=.045;for(int i=0;i<18;i++){float q=map(p+n*.012+KL*s).x;sh=min(sh,6.*q/s);s+=clamp(q,.03,.20);if(sh<.02||s>2.2)break;}sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);}`}
  float nl=dot(n,KL),wr=m.ss*.45+.06;vec3 sc3=mix(vec3(sh),pow(vec3(sh),vec3(.62,1.05,1.2)),.35+.6*m.ss);
  vec3 df=vec3(max(0.,(nl+wr)/(1.+wr)))*sc3;df+=max(0.,nl*.5+.5)*vec3(.22,.20,.22)*mix(.5,1.,sh);
  float th=0.;if(m.ss>.01){for(int i=1;i<5;i++){float q=.15*float(i);th+=max(0.,-map(p+(rd*.65-n*.45)*q).x);}th=exp(-th*1.7);}
  float nv=clamp(-dot(n,rd),.001,1.),fr=pow(1.-nv,5.),gl=1.-m.ro;vec3 r=reflect(rd,n);
  vec3 amb=mix(GC,SK,S(-1.,1.,n.y)),ma=m.al*(1.-m.me*.94);
  vec3 aoc=max(vec3(ao),((ao*(2.04*m.al-.332)-(4.796*m.al-.642))*ao+(2.755*m.al+.69))*ao);/* 凹處的反光帶一點物體自己的顏色 */
  vec3 c=ma*(LC*df*1.16+amb*aoc*.90);
  /* 地面、旁邊反上來的光 */
  c+=ma*ma*LC*max(0.,-n.y*.6+.25)*.16*ao;
  c+=m.al*m.ss*th*(.55+.5*max(0.,dot(n,normalize(vec3(.7,-.35,-.4)))+.4))*LC;
  float f0=mix(.04,1.,m.me);vec3 F0=mix(vec3(.04),m.al,m.me),F=F0+(max(vec3(gl),F0)-F0)*fr;
  float so=clamp(pow(nv+ao,2.)-1.+ao,0.,1.);
  c+=env(r,m.ro,amb)*F*mix(mix(.35,1.,so),1.,0.)*mix(.55+.45*sh,1.,gl*.4)*mix(1.,1.12,m.me);
  vec3 h=normalize(KL-rd);float nh=max(0.,dot(n,h)),a2=max(m.ro*m.ro,.035);a2*=a2;float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.)),nlp=max(0.,nl),vs=.25/mix(nlp*nv,nlp+nv+.02,.6);
  c+=LC*F*min(D*vs*nlp,7.)*sh*2.4;
  /* 後側輪廓光 */
  c+=RC*pow(1.-nv,2.4)*max(0.,dot(n,normalize(vec3(.75,.30,-.55)))+.25)*(.26+.5*gl)*ao;
  c=mix(c,m.al*1.1,clamp(m.em,0.,1.));if(m.em>1.)c+=m.al*(m.em-1.)*.7;
  ${o.edge===0?'':`c*=mix(${(o.edge||.62).toFixed(2)},1.,S(0.,.26,nv));`}
  c=max(c,0.);c=mix(c/(1.+c*.20)*1.13,(c*(2.51*c*.62+.03))/(c*(2.43*c*.62+.59)+.14)*1.02,.45);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,${((o.sat||1.12)+.02).toFixed(2)});
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
  /* 打光要用的兩張圖：開遊戲前就先抓；烘好之後才到的話，已經烘的物件重烘一次 */
  const LV=[];let RDY=0,SI=null;const lit=()=>{if(!SI){SI={};['sd-env','sd-det'].forEach((f,i)=>{const im=new Image();im.onload=()=>{im.keep=i?2:1;SI[i?'DT':'EV']=im;if(SI.EV&&SI.DT){RDY=1;for(const s of LV)if(s.done){s.done=0;if(!s.q){s.q=1;BAKE.QJ.push(s)}}LV.length=0}};im.onerror=()=>{};im.src=PLT.url(f)})}return RDY?{EV:SI.EV,DT:SI.DT,RD:1}:{RD:0}};
  /* 燈光：每款遊戲挑一組，才不會全部同一個味道 */
  const LT={studio:['#fff6e8','#8c98c4','#2a2540','#9fb4ff'],candy:['#fff4ea','#d8b0d8','#7a4468','#ffc8e8'],tavern:['#ffe2b0','#a08070','#3a2018','#ffb070'],jungle:['#fff2c8','#7fae98','#1c3428','#8affc0'],night:['#dfe6ff','#6470b8','#1c1838','#b08cff'],lab:['#e6f4ff','#6a90b8','#1c2038','#7ad8ff'],hall:['#fff0c8','#9a90a8','#2c2236','#ffb060'],day:['#fff8e6','#a8c8f0','#5a5c50','#dcecff']};
  const lt=k=>{const q=LT[k||'studio'].map(BAKE.rgb);return{LC:q[0],SK:q[1],GC:q[2],RC:q[3]}};
  const src=(map,mat,o)=>()=>LIB+(o.pre||'')+`vec2 map(vec3 p){${map}}\nvoid mat(float id,vec3 p,inout vec3 n,inout M m){${mat}}`+MAIN(o);
  /* 單張或影格圖集。o：light 燈光組、ext 取景半徑、tilt 俯角、C/C2 顏色、u(i,n) 每格參數 */
  const AT=new Map();
  function strip(key,map,mat,n,px,o){o=o||{};const id=key+'|'+(o.C||'')+(o.C2||'')+'|'+n+'|'+px+'|'+(o.id||'');let s=AT.get(id);
    if(!s){const L0=lt(o.light),C=BAKE.rgb(o.C||'#ffffff'),C2=BAKE.rgb(o.C2||o.C||'#ffffff'),f=src(map,mat,o);
      s=BAKE.strip(n,px,(i,w)=>BAKE.run('sd|'+key,f,w,w,Object.assign({C,C2,t:i/n*Math.PI*2,A:0,L:1},L0,lit(),o.u?o.u(i,n):null)));if(!RDY)LV.push(s);AT.set(id,s)}
    return s}
  /* 一整張正面取景的立體場景（w×h，畫質倍率 q）；沒碰到東西的地方是透明 */
  function pic(key,map,mat,w,h,o,q){const W=Math.round(w*q),H=Math.round(h*q),ax=w/h,s=BAKE.run('pc|'+key+ax.toFixed(3),src(map,mat,Object.assign({ax,ext:1},o)),W,H,Object.assign({C:[1,1,1],C2:[1,1,1],t:0,A:0,L:1},lt(o.light),lit(),o.u||{}));if(!s)return null;/* o.to：每格都要重畫的東西沿用同一張畫布 */let c=o&&o.to,x;if(c&&c.width===W&&c.height===H){x=c.getContext('2d');x.clearRect(0,0,W,H)}else{c=BAKE.can(W,H);x=c.getContext('2d')}x.drawImage(s,0,0);return c}
  /* 小小的路人：n 個姿勢一次算完，橫排在一張圖上 */
  function sheet(key,map,mat,px,n,o,at){const s=BAKE.run('sd|'+key,src(map,mat,o),px*1.5,px*1.5,Object.assign({C:[1,1,1],C2:[1,1,1],t:0,A:0,L:1},lt(o.light),lit(),o.u||{}),{n,at});if(!s)return null;const c=BAKE.can(px*n,px),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,px*n,px);return c}
  const need=s=>{if(s.done<s.n&&!s.q){s.q=1;BAKE.QJ.push(s)}return s};
  /* 整張場景：直接寫一段 vec3 scn(vec2 p)，p 是遊戲座標（400×H），一次算好存起來 */
  const SCC2=new Map();
  function scene(key,H,body,u,pk){/* pk：只有數值不同、程式碼一樣的場景共用同一支，不用重新編譯 */const P=PLT.of(key);if(P&&P.wait)return null;const id=key+(P?'|P':'|')+Math.round(H);let c=SCC2.get(id);if(c!==undefined)return c;
    if(SCC2.size>5)SCC2.delete(SCC2.keys().next().value);
    const h=Math.round(H),s=BAKE.run('sc|'+(pk||key)+(P?'|P':''),()=>LIB+`uniform float H;uniform vec4 B0,B1;${P?PLT.src(body,P):body}
void main(){vec2 p=vec2((v.x*.5+.5)*400.,(.5-v.y*.5)*H);vec3 c=${P?'plt':'scn'}(p);${P&&P.f&&!P.m?'':'c=c/(1.+c*.12)*1.08;'}c+=(h1(dot(p,vec2(1.3,7.1)))-.5)*.012;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,800,h*2,Object.assign({H:h,t:0,L:1,A:0},lt('studio'),u||{},P?PLT.uni(P):null));
    if(!s){if(P){P.off=1;return scene(key,H,body,u,pk)}/* 底圖版畫不出來就用原本的 */SCC2.set(id,null);return null}c=BAKE.can(800,h*2);c.getContext('2d').drawImage(s,0,0);SCC2.set(id,c);return c}
  /* 柔邊影子 */
  let SH=null;function shadow(c,x,y,rx,ry,a){if(!SH){SH=BAKE.can(64);const q=SH.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#000');g.addColorStop(.45,'#000b');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(0,0,64,64)}const g=c.globalAlpha;c.globalAlpha=g*a;c.drawImage(SH,x-rx,y-ry,rx*2,ry*2);c.globalAlpha=g}
  const add=(c,f)=>{const o=c.globalCompositeOperation;c.globalCompositeOperation='lighter';f();c.globalCompositeOperation=o};
  const over=(c,f)=>{const o=c.globalCompositeOperation;c.globalCompositeOperation='source-over';f();c.globalCompositeOperation=o};
  /* 特效粒子：每場一份，dt 由 step 帶入 */
  function fx(){const P=[];return{P,
    add(o){if(P.length<260*(typeof QG!=='undefined'&&QG.q<.75?.5:1))P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:0,r:4,c:'#ffffff',l:.5,k:'dot',a:1,w:0,rt:0},o,{m:o.l||.5}))},
    spray(x,y,n,v,cs,o){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(.3+Math.random()*.7)*v;this.add(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.25+Math.random()*.4,r:1.5+Math.random()*2.6,c:cs[i%cs.length],dr:3},o||{}))}},
    draw(c,dt){let j=0;for(const p of P){p.l-=dt;if(p.l<=0)continue;P[j++]=p}P.length=j;if(!j)return;const g0=c.globalAlpha,o0=c.globalCompositeOperation;
      for(const p of P){p.vy+=p.g*dt;if(p.dr){const q=Math.exp(-p.dr*dt);p.vx*=q;p.vy*=q}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rt+=p.w*dt;const u=p.l/p.m;
        if(p.k==='im'){c.globalCompositeOperation='source-over';c.globalAlpha=g0*Math.min(1,u*2.2)*p.a;c.save();c.translate(p.x,p.y);c.rotate(p.rt);c.scale(1,Math.cos(p.rt*1.7)*.5+.5||.1);c.drawImage(p.im,-p.r,-p.r,p.r*2,p.r*2);c.restore();continue}
        if(p.k==='drop'){c.globalCompositeOperation='source-over';c.globalAlpha=g0*Math.min(1,u*2)*p.a;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r*(.5+u*.5),0,7);c.fill();c.fillStyle='#ffffffb0';c.beginPath();c.arc(p.x-p.r*.25,p.y-p.r*.3,p.r*.28*u,0,7);c.fill();continue}
        c.globalCompositeOperation='lighter';
        if(p.k==='ring'){c.globalAlpha=g0;BAKE.wave(c,p.x,p.y,p.r*(1-u*u),p.c,u*p.a);continue}
        if(p.k==='star'){c.globalAlpha=g0;BAKE.flare(c,p.x,p.y,p.r*(.4+u),p.c,u*p.a,p.rt);continue}
        c.globalAlpha=g0*p.a;if(p.k==='flash')BAKE.glow(c,p.x,p.y,p.r*(1.3-u*.3),p.c,u);else{c.globalAlpha=g0*p.a*Math.min(1,u*2);BAKE.spark(c,p,p.r*(.5+u*.5),p.c)}}
      c.globalAlpha=g0;c.globalCompositeOperation=o0}}}
  let OK=null;const on=()=>{lit();return OK===null?(OK=BAKE.ok()):OK};
  return{LIB,strip,need,scene,pic,sheet,rdy:()=>RDY,shadow,add,over,fx,on,lt,warm:ms=>MKX.work(ms||6)}})();
