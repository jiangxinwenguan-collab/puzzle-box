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
  const MAIN=o=>`
vec3 nor(vec3 p){vec2 e=vec2(.0035,-.0035);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
const vec3 KL=${o.flat?'vec3(-.05,.10,.9937)':'vec3(-.4767,.6992,.5328)'};
vec3 env(vec3 d){${o.flat?`float u=d.z;vec3 c=mix(GC,SK,S(-.2,1.,u));c+=LC*.9*S(.90,.97,u);return c;`:`
  float u=d.y*.5+.5;vec3 c=mix(GC,SK,S(.1,1.,u));
  c+=LC*2.1*S(.80,.90,dot(d,vec3(-.4767,.6992,.5328)));c+=RC*1.1*S(.90,.955,dot(d,vec3(.8885,.2345,.3943)));
  c+=SK*.6*S(.10,.02,abs(d.y+.30))*step(0.,d.z);return c;`}}
void main(){
  vec2 u=v*${(o.ext||1.1).toFixed(3)}${o.ax?`*vec2(${o.ax.toFixed(4)},1.)`:''}${o.cy?`+vec2(0.,${o.cy.toFixed(3)})`:''};float ti=${(o.tilt||0).toFixed(3)};vec3 rd=vec3(0.,-sin(ti),-cos(ti)),up=vec3(0.,cos(ti),-sin(ti));vec3 ro=vec3(u.x,0.,0.)+up*u.y-rd*3.2;
  float d=0.,id=0.,cov=9.;bool hit=false;
  for(int i=0;i<${o.steps||96};i++){vec2 h=map(ro+rd*d);if(h.x<.0022){hit=true;id=h.y;break;}cov=min(cov,h.x);d+=h.x*${(o.k||.85).toFixed(2)};if(d>6.4)break;}
  if(!hit){gl_FragColor=vec4(0.);return;}
  vec3 p=ro+rd*d,n=nor(p);M m=M(C,.5,0.,0.,0.);mat(id,p,n,m);n=normalize(n);
  float ao=1.;for(int i=1;i<5;i++){float q=.075*float(i);ao-=(q-map(p+n*q).x)*1.25/float(i);}ao=clamp(ao,.18,1.);
  float sh=1.;${o.noshadow||o.flat?'':`{float s=.05;for(int i=0;i<16;i++){float q=map(p+KL*s).x;sh=min(sh,8.*q/s);s+=clamp(q,.035,.22);if(sh<.02||s>2.2)break;}sh=clamp(sh,0.,1.);}`}
  float nl=dot(n,KL),df=mix(max(0.,nl)*sh,(nl*.5+.5)*mix(.55,1.,sh),.28+m.ss*.5);
  float th=0.;if(m.ss>.01){for(int i=1;i<5;i++){float q=.15*float(i);th+=max(0.,-map(p+(rd*.65-n*.45)*q).x);}th=exp(-th*1.7);}
  vec3 r=reflect(rd,n),e=env(r),h=normalize(KL-rd);float nv=max(0.,-dot(n,rd)),fr=pow(1.-nv,5.);
  vec3 amb=mix(GC,SK,n.y*.5+.5);
  vec3 c=m.al*(LC*df*1.02+amb*ao*.92);
  c+=m.al*m.ss*th*(.62+.5*max(0.,dot(n,normalize(vec3(.7,-.35,-.4)))+.4))*LC;
  float gl=1.-m.ro;float f0=mix(.045,1.,m.me);
  vec3 sc=mix(vec3(1.),m.al,m.me);vec3 er=mix(amb*.9+LC*.12*S(-.2,.8,r.y),e,gl*gl);
  c=mix(c,vec3(0.),m.me*.86);
  c+=er*sc*(f0+(1.-f0)*fr*gl)*mix(.5,1.,ao)*mix(1.,.45+.55*sh,m.me)*mix(gl,1.,m.me);
  c+=LC*sc*pow(max(0.,dot(n,h)),mix(9.,260.,gl*gl))*sh*mix(.05,1.25,gl);
  c+=RC*pow(1.-nv,2.6)*max(0.,dot(n,normalize(vec3(.75,.30,-.55)))+.25)*(.30+.35*gl)*ao;
  c=mix(c,m.al*1.1,clamp(m.em,0.,1.));if(m.em>1.)c+=m.al*(m.em-1.)*.7;
  ${o.edge===0?'':`c*=mix(${(o.edge||.66).toFixed(2)},1.,S(0.,.30,nv));`}
  c=c/(1.+c*.20)*1.13;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,${(o.sat||1.12).toFixed(2)});
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
  /* 燈光：每款遊戲挑一組，才不會全部同一個味道 */
  const LT={studio:['#fff6e8','#8c98c4','#2a2540','#9fb4ff'],candy:['#fff4ea','#d8b0d8','#7a4468','#ffc8e8'],tavern:['#ffe2b0','#a08070','#3a2018','#ffb070'],jungle:['#fff2c8','#7fae98','#1c3428','#8affc0'],night:['#dfe6ff','#6470b8','#1c1838','#b08cff'],lab:['#e6f4ff','#6a90b8','#1c2038','#7ad8ff'],hall:['#fff0c8','#9a90a8','#2c2236','#ffb060'],day:['#fff8e6','#a8c8f0','#5a5c50','#dcecff']};
  const lt=k=>{const q=LT[k||'studio'].map(BAKE.rgb);return{LC:q[0],SK:q[1],GC:q[2],RC:q[3]}};
  const src=(map,mat,o)=>()=>LIB+(o.pre||'')+`vec2 map(vec3 p){${map}}\nvoid mat(float id,vec3 p,inout vec3 n,inout M m){${mat}}`+MAIN(o);
  /* 單張或影格圖集。o：light 燈光組、ext 取景半徑、tilt 俯角、C/C2 顏色、u(i,n) 每格參數 */
  const AT=new Map();
  function strip(key,map,mat,n,px,o){o=o||{};const id=key+'|'+(o.C||'')+(o.C2||'')+'|'+n+'|'+px+'|'+(o.id||'');let s=AT.get(id);
    if(!s){const L0=lt(o.light),C=BAKE.rgb(o.C||'#ffffff'),C2=BAKE.rgb(o.C2||o.C||'#ffffff'),f=src(map,mat,o);
      s=BAKE.strip(n,px,(i,w)=>BAKE.run('sd|'+key,f,w,w,Object.assign({C,C2,t:i/n*Math.PI*2,A:0,L:1},L0,o.u?o.u(i,n):null)));AT.set(id,s)}
    return s}
  /* 一整張正面取景的立體場景（w×h，畫質倍率 q）；沒碰到東西的地方是透明 */
  function pic(key,map,mat,w,h,o,q){const W=Math.round(w*q),H=Math.round(h*q),ax=w/h,s=BAKE.run('pc|'+key+ax.toFixed(3),src(map,mat,Object.assign({ax,ext:1},o)),W,H,Object.assign({C:[1,1,1],C2:[1,1,1],t:0,A:0,L:1},lt(o.light),o.u||{}));if(!s)return null;const c=BAKE.can(W,H);c.getContext('2d').drawImage(s,0,0);return c}
  const need=s=>{if(s.done<s.n&&!s.q){s.q=1;BAKE.QJ.push(s)}return s};
  /* 整張場景：直接寫一段 vec3 scn(vec2 p)，p 是遊戲座標（400×H），一次算好存起來 */
  const SCC2=new Map();
  function scene(key,H,body,u){const P=PLT.of(key);if(P&&P.wait)return null;const id=key+(P?'|P':'|')+Math.round(H);let c=SCC2.get(id);if(c!==undefined)return c;
    if(SCC2.size>5)SCC2.delete(SCC2.keys().next().value);
    const h=Math.round(H),s=BAKE.run('sc|'+key+(P?'|P':''),()=>LIB+`uniform float H;uniform vec4 B0,B1;${P?PLT.src(body,P):body}
void main(){vec2 p=vec2((v.x*.5+.5)*400.,(.5-v.y*.5)*H);vec3 c=${P?'plt':'scn'}(p);${P&&P.f&&!P.m?'':'c=c/(1.+c*.12)*1.08;'}c+=(h1(dot(p,vec2(1.3,7.1)))-.5)*.012;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,800,h*2,Object.assign({H:h,t:0,L:1,A:0},lt('studio'),u||{},P?PLT.uni(P):null));
    if(!s){if(P){P.off=1;return scene(key,H,body,u)}/* 底圖版畫不出來就用原本的 */SCC2.set(id,null);return null}c=BAKE.can(800,h*2);c.getContext('2d').drawImage(s,0,0);SCC2.set(id,c);return c}
  /* 柔邊影子 */
  let SH=null;function shadow(c,x,y,rx,ry,a){if(!SH){SH=BAKE.can(64);const q=SH.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#000');g.addColorStop(.45,'#000b');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(0,0,64,64)}const g=c.globalAlpha;c.globalAlpha=g*a;c.drawImage(SH,x-rx,y-ry,rx*2,ry*2);c.globalAlpha=g}
  const add=(c,f)=>{const o=c.globalCompositeOperation;c.globalCompositeOperation='lighter';f();c.globalCompositeOperation=o};
  /* 特效粒子：每場一份，dt 由 step 帶入 */
  function fx(){const P=[];return{P,
    add(o){if(P.length<260*(typeof QG!=='undefined'&&QG.q<.75?.5:1))P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:0,r:4,c:'#ffffff',l:.5,k:'dot',a:1,w:0,rt:0},o,{m:o.l||.5}))},
    spray(x,y,n,v,cs,o){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(.3+Math.random()*.7)*v;this.add(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.25+Math.random()*.4,r:1.5+Math.random()*2.6,c:cs[i%cs.length],dr:3},o||{}))}},
    draw(c,dt){let j=0;for(const p of P){p.l-=dt;if(p.l<=0)continue;P[j++]=p}P.length=j;if(!j)return;const g0=c.globalAlpha,o0=c.globalCompositeOperation;
      for(const p of P){p.vy+=p.g*dt;if(p.dr){const q=Math.exp(-p.dr*dt);p.vx*=q;p.vy*=q}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rt+=p.w*dt;const u=p.l/p.m;
        if(p.k==='im'){c.globalCompositeOperation='source-over';c.globalAlpha=g0*Math.min(1,u*2.2)*p.a;c.save();c.translate(p.x,p.y);c.rotate(p.rt);c.scale(1,Math.cos(p.rt*1.7)*.5+.5||.1);c.drawImage(p.im,-p.r,-p.r,p.r*2,p.r*2);c.restore();continue}
        if(p.k==='drop'){c.globalCompositeOperation='source-over';c.globalAlpha=g0*Math.min(1,u*2)*p.a;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r*(.5+u*.5),0,7);c.fill();c.fillStyle='#ffffffb0';c.beginPath();c.arc(p.x-p.r*.25,p.y-p.r*.3,p.r*.28*u,0,7);c.fill();continue}
        c.globalCompositeOperation='lighter';
        if(p.k==='ring'){const R=p.r*(1-u*u);c.globalAlpha=g0*u*p.a;c.strokeStyle=p.c;c.lineWidth=1+5*u;c.beginPath();c.arc(p.x,p.y,R,0,7);c.stroke();continue}
        if(p.k==='star'){c.globalAlpha=g0;BAKE.flare(c,p.x,p.y,p.r*(.4+u),p.c,u*p.a,p.rt);continue}
        c.globalAlpha=g0*p.a;if(p.k==='flash')BAKE.glow(c,p.x,p.y,p.r*(1.3-u*.3),p.c,u);else{BAKE.glow(c,p.x,p.y,p.r*2.4*(.5+u*.5),p.c,Math.min(1,u*2))}}
      c.globalAlpha=g0;c.globalCompositeOperation=o0}}}
  let OK=null;const on=()=>OK===null?(OK=BAKE.ok()):OK;
  return{LIB,strip,need,scene,pic,shadow,add,fx,on,lt,warm:ms=>MKX.work(ms||6)}})();
