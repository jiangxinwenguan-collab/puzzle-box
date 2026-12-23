/* ===== 紙娃娃立體版（樣板） =====
   整個人用距離場（SDF）捏成真的立體，正面、側面、背面是同一顆頭轉過去，不是平面圖硬轉。
   長度單位：頭高＝2（頭頂 y=1、下巴 y=-1），全身 14（7 頭身），腳底 y=-13。
   AV3.shot(角色, 角度, 寬, 高, 範圍, 切塊) → 畫布；目前只當樣板，還沒接到捏角色和遊戲裡。 */
const AV3=(()=>{
  const R=Math.PI/180;
  /* ---------- 頭髮：一束一束的彎曲髮束，用頭皮上的方位角、仰角來種 ---------- */
  const SC=[0,.20,-.10],SR=[.77,.80,.88];
  const sc=(az,el,k)=>{const a=az*R,e=el*R;return[SC[0]+SR[0]*Math.sin(a)*Math.cos(e)*k,SC[1]+SR[1]*Math.sin(e)*k,SC[2]+SR[2]*Math.cos(a)*Math.cos(e)*k]};
  /* 從 (az0,el0) 長到 (az1,el1)；r 粗細、k0/k1 離頭皮的倍率、bow 中段鼓起 */
  const lock=(az0,el0,az1,el1,r,k0,k1,bow)=>{const A=sc(az0,el0,k0),C=sc(az1,el1,k1),h=Math.cos(Math.min(75,Math.abs(el0-el1)/2+Math.abs(az0-az1)/6)*R);return[A,sc((az0+az1)/2,(el0+el1)/2,(k0+k1)/2/h*(bow||1)),C,r]};
  const HAIR={
    /* 清爽短髮：瀏海往一邊撥、後腦有層次 */
    short(){const L=[];
      [[-16,60,-58,3,.17],[-9,64,-38,3,.18],[-1,64,-20,6,.19],[6,64,-3,1,.18],[14,62,15,8,.19],[24,60,35,3,.18],[34,56,56,-9,.16]].forEach(q=>L.push(lock(q[0],q[1],q[2],q[3],q[4],.99,1.14,1.03)));
      for(const s of[-1,1]){L.push(lock(s*46,58,s*66,-20,.17,.99,1.10,1.03),lock(s*60,60,s*77,-36,.13,.99,1.06,1.03),lock(s*78,62,s*98,-6,.22,.99,1.10,1.04),lock(s*102,56,s*116,-26,.21,.99,1.07,1.04),lock(s*125,50,s*134,-44,.20,.99,1.03,1.04),lock(s*150,40,s*156,-57,.18,.99,1.00,1.04))}
      L.push(lock(180,40,177,-61,.18,.99,1.0,1.04));
      [[-172,20,.20,1.13],[-148,2,.19,1.15],[-128,22,.21,1.10],[-108,0,.21,1.08],[-88,18,.21,1.08],[88,14,.21,1.08],[108,-2,.21,1.08],[128,18,.22,1.10],[150,-4,.19,1.14],[170,12,.20,1.14]].forEach(([a,e,w,k],i)=>L.push(lock(a*.75,80,a+(i%2?9:-5),e-22,w,.98,k-.02,1.04)));
      [[-140,.17,1.0],[-162,.16,.99],[168,.16,1.0],[146,.17,1.0]].forEach(([a,w,k])=>L.push(lock(a,10,a+6,-60,w,1.0,k,1.08)));
      L.push(lock(-30,82,-60,20,.21,.98,1.14,1.05),lock(28,82,62,20,.21,.98,1.14,1.05),lock(0,84,-14,26,.19,.98,1.12,1.04),lock(60,84,100,34,.18,.98,1.17,1.06),lock(-60,84,-104,30,.18,.98,1.16,1.06),lock(120,74,132,16,.21,.99,1.09,1.04),lock(-138,74,-146,14,.21,.99,1.09,1.04),[[.02,.92,-.2],[.02,1.34,-.12],[.36,1.27,.10],.075]);
      return L},
    /* 長直髮：齊眉瀏海、鬢角垂到胸前、後面披到腰 */
    long(){const L=[];
      [[-34,56,-54,-6,.16],[-22,60,-37,-3,.17],[-11,62,-20,-5,.17],[-1,63,-5,-2,.17],[9,62,10,-5,.17],[19,60,25,-3,.17],[30,58,40,-5,.17],[40,54,55,-7,.16]].forEach(q=>L.push(lock(q[0],q[1],q[2],q[3],q[4],1.02,1.12,1.03)));
      const p=(a,b,c,r)=>L.push([a,b,c,r]);
      for(const s of[-1,1]){
        p([s*.30,.90,.18],[s*1.12,.55,.42],[s*.62,-2.55,.98],.19);p([s*.30,.92,.02],[s*1.24,.70,.10],[s*.86,-2.9,.92],.21);
        p([s*.22,.95,-.04],[s*1.42,.80,-.14],[s*.84,-1.12,-.12],.24);p([s*.18,.95,-.12],[s*1.34,1.05,-.34],[s*.98,-3.7,-.98],.27);p([s*.14,.95,-.20],[s*1.20,1.10,-.78],[s*.80,-4.2,-1.08],.28);
        p([s*.08,.95,-.22],[s*.72,1.20,-1.34],[s*.52,-4.5,-1.02],.28)}
      p([0,.95,-.2],[.05,1.25,-1.56],[.04,-4.65,-1.10],.28);p([.05,.96,-.15],[.42,1.15,-1.52],[.30,-4.3,-1.14],.22);p([-.05,.96,-.15],[-.38,1.15,-1.54],[-.24,-4.45,-1.16],.22);
      return L}};
  /* ---------- 著色器 ---------- */
  const SRC=o=>()=>{const H=HAIR[o.hair](),N=H.length,tee=o.top==='tee',hood=o.top==='hoodie',skirt=o.bottom==='skirt';
    return `uniform vec4 W;uniform vec3 SK,HC,EC,TC,BC,FC,AC;uniform float YA;uniform vec4 LK[${N*3}];uniform vec4 JT[12];uniform float MO;
#define N ${N}
#define S(a,b,x) smoothstep(a,b,x)
vec3 HB;/* 最近髮束：編號、位置、橫向 */vec3 HT;
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ss(float a,float b,float k){return -sm(-a,b,k);}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0<.001?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* ---- 五官（畫在臉的表面，睫毛眉毛微微浮起） ---- */
#define EP vec2(.318,-.175)
/* 回傳 x 上睫毛 y 眉毛 z 眼白範圍 */
vec3 feat(vec2 f){vec2 e=vec2(abs(f.x),f.y)-EP;float x=e.x/.195,ax=abs(x);
  float up=.172*(1.-pow(ax,2.4))+.030*x,lo=-.120*(1.-pow(ax,2.6))+.030*x;
  float in_=S(-.008,.008,min(up-e.y,e.y-lo))*step(ax,1.);
  float th=mix(.020,.046,S(-.9,.8,x));float lx=clamp(x,-1.,1.12);float ly=.172*(1.-pow(min(abs(lx),1.),2.4))+.030*lx+max(0.,lx-1.)*.25;
  float la=S(th*.55+.006,th*.55-.006,abs(e.y-ly-th*.3))*S(1.22,1.10,x)*S(-1.06,-.92,x);
  vec2 b=e-vec2(.015,.330);float bc=.050*(1.-pow(abs(b.x/.20),2.))-.018*b.x/.2;float bw=mix(.034,.012,S(-.16,.22,b.x));
  float br=S(bw+.006,bw-.006,abs(b.y-bc))*S(.215,.195,b.x)*S(-.185,-.165,b.x);
  return vec3(la,br,in_);}
float headS(vec3 p){vec3 q=vec3(abs(p.x),p.yz);
  float s=el(p-vec3(0,.20,-.10),vec3(.76,.79,.87));
  s=sm(s,el(p-vec3(0,-.16,.16),vec3(.645,.66,.60)),.22);
  s=sm(s,cap(q,vec3(.385,-.36,.02),vec3(.09,-.83,.45),.165,.12),.26);
  s=sm(s,el(p-vec3(0,-.58,.40),vec3(.36,.38,.30)),.20);
  s=sm(s,el(p-vec3(0,-.86,.52),vec3(.15,.125,.13)),.14);
  s=sm(s,el(q-vec3(.34,-.40,.44),vec3(.22,.20,.20)),.18);
  s=ss(s,el(q-vec3(.31,-.14,.93),vec3(.24,.15,.20)),.16);
  float no=cap(p,vec3(0,-.10,.66),vec3(0,-.375,.835),.035,.048);no=sm(no,el(q-vec3(.05,-.40,.77),vec3(.045,.035,.06)),.06);s=sm(s,no,.10);
  s=sm(s,el(p-vec3(0,-.585,.705),vec3(.115,.032,.055)),.06);s=sm(s,el(p-vec3(0,-.665,.69),vec3(.09,.036,.05)),.06);
  return s;}
float ear(vec3 p){vec3 e=vec3(abs(p.x),p.yz)-vec3(.745,-.17,-.12);e.xz=rot(.42)*e.xz;e.yz=rot(-.16)*e.yz;
  float s=el(e,vec3(.055,.215,.135));s=sm(s,el(e-vec3(-.02,-.15,.03),vec3(.05,.09,.07)),.06);s=ss(s,el(e-vec3(.065,.03,.015),vec3(.05,.135,.075)),.04);
  return s;}
/* 髮束：彎曲、扁平、尾端收尖 */
float hair(vec3 p){float d=9.,dm=9.;
  /* 貼頭皮的底 */
  float c=el(p-vec3(0,.205,-.11),vec3(.84,.885,.95));
  ${o.hair==='short'?'c=min(c,el(p-vec3(0,.14,-.36),vec3(.86,.80,.80)));':''}
  float hl=.34-.46*S(.42,.05,p.z)-.${o.hair==='short'?46:62}*S(-.12,-.62,p.z);c=ss(c,(p.y-hl)*.8,.05);
  c=max(c,-(el(p-vec3(0,-.10,.62),vec3(.60,.62,.60))));${o.hair==='long'?'c=sm(c,el(p-vec3(0,-1.35,-.66),vec3(.84,2.25,.40)),.25);':''}d=c;dm=c;HB=vec3(-1.,0.,atan(p.x,p.z)*.8);HT=normalize(cross(vec3(p.z+.1,0.,-p.x),p-vec3(0,.2,-.1))+vec3(0,.001,0));
  for(int i=0;i<N;i++){vec4 a4=LK[i*3],b4=LK[i*3+1],c4=LK[i*3+2];vec3 A=a4.xyz,B=b4.xyz,C=c4.xyz;
    if(length(p-(A+B*2.+C)*.25)-c4.w>max(d,.02)+.05)continue;
    vec3 u=B-A,v2=A-2.*B+C,w=p-A;float t=0.,bd=1e9;for(int k=0;k<5;k++){float tt=.1+float(k)*.2;vec3 q=A+tt*(2.*u+tt*v2)-p;float e=dot(q,q);if(e<bd){bd=e;t=tt;}}
    for(int k=0;k<3;k++){vec3 q=A+t*(2.*u+t*v2)-p,g=2.*(u+t*v2);t=clamp(t-dot(q,g)/max(.3*dot(g,g),dot(g,g)+dot(q,2.*v2)),0.,1.);}
    vec3 P=A+t*(2.*u+t*v2),T=normalize(u+t*v2),q=p-P;vec3 O=P-vec3(0,min(.2,P.y),-.1);O=normalize(O-T*dot(O,T));vec3 X=cross(T,O);
    float r=a4.w*(.30+.70*S(0.,.30,t))*pow(max(0.,1.-pow(t,3.2)),.72)+.004;float x=dot(q,X),o=dot(q,O),l=dot(q,T);
    /* 截面扁、外側有一條脊，像動畫髮束 */
    float xc=min(abs(x),r*1.2);float e=length(vec3(x,o*1.55+xc*xc*.54/max(r,.03),l))-r;e*=.68;
    e+=.005*sin(x/r*6.+float(i)*2.)*S(1.,.2,abs(x)/r)*S(1.,.7,t);
    if(e<dm){dm=e;HB=vec3(float(i),t,x);HT=T;}
    d=sm(d,e,.035);}
  return d;}
/* ---- 手：掌心＋四指＋拇指 ---- */
float hand(vec3 p,vec3 w,vec3 f,float s){vec3 a=normalize(vec3(0,0,1)-f*f.z+vec3(.0,.0,.001)),n=cross(f,a)*s;vec3 q=vec3(dot(p-w,a),dot(p-w,f),dot(p-w,n));
  float d=el(q-vec3(.0,.30,0),vec3(.235,.36,.115));d=sm(d,cap(q,vec3(0,-.1,0),vec3(0,.1,0),.155,.17),.12);
  for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 b=vec3(-k*.108,.53-abs(k+.3)*.03,0.),m=b+vec3(-k*.012,.25,-.05),e=m+vec3(0,.21-abs(k+.4)*.04,-.13);d=sm(d,min(cap(q,b,m,.066,.058),cap(q,m,e,.058,.042)),.035);}
  vec3 t0=vec3(.15,.14,-.03),t1=vec3(.27,.36,-.10),t2=vec3(.25,.56,-.15);d=sm(d,min(cap(q,t0,t1,.085,.068),cap(q,t1,t2,.066,.048)),.06);
  return d;}
float torso(vec3 p,float g){vec3 q=vec3(abs(p.x),p.yz);
  float s=el(p-vec3(0,-2.85,-.10),vec3(${o.fem?'.98,1.15,.62':'1.12,1.20,.68'})+g);
  s=sm(s,el(p-vec3(0,-4.2,-.06),vec3(${o.fem?'.74,1.1,.52':'.86,1.1,.58'})+g),.5);
  s=sm(s,el(p-vec3(0,-5.55,-.10),vec3(${o.fem?'.98,.86,.70':'.94,.84,.66'})+g),.5);
  s=sm(s,cap(q,vec3(.35,-1.72,-.18),vec3(${o.fem?'1.06':'1.24'},-2.08,-.14),.26+g,.29+g),.35);
  s=sm(s,cap(q,vec3(.12,-1.45,-.30),vec3(.95,-1.95,-.20),.20+g,.22+g),.35);
  ${o.fem?'s=sm(s,el(q-vec3(.36,-2.95,.34),vec3(.36,.38,.30)+g),.30);':''}
  return s;}
/* 布料皺褶：拉扯方向的長褶，衣服下擺和關節多一點 */
float fold(vec3 p,float f){vec3 q=p*f;q.xy+=.7*vec2(ns(p*1.3),ns(p*1.3+7.));float a=ns(q*vec3(1.4,.55,1.4)+3.),b=ns(q*vec3(2.2,1.1,2.2)+11.);a=a*2.-1.;b=b*2.-1.;float u=1.-sqrt(a*a+.02),w=1.-sqrt(b*b+.03);return u*u*.8+w*w*.30;}
/* 頭比身體大一點、往下坐一點：全身約 6.7 頭身 */
#define HP(p) ((p-vec3(0,-.16,.05))/1.10)
vec2 map(vec3 p0){vec3 p=HP(p0);vec2 d=vec2(9.,0.);
  /* 頭 */
  float hb=length(p-vec3(0,.05,0))-1.35;
  if(hb<.4){float s=headS(p);if(p.z>.2){vec3 f=feat(p.xy);s-=.014*f.x+.010*f.y;}
    d=vec2(s,1.);d=U(d,vec2(ear(p),2.));}else d=vec2(hb,1.);
  float hh=${o.hair==='long'?'min(hb,bx(p-vec3(0,-2.0,-.25),vec3(1.5,3.1,1.5),.2))':'hb'};if(hh<.35){d=U(d,vec2(hair(p),3.));}else d=U(d,vec2(hh,3.));
  d.x*=1.10;p=p0;vec3 q=vec3(abs(p.x),p.yz);if(p.y>-.45)return d;
  float nk=cap(p,vec3(0,-.55,-.18),vec3(0,-1.80,-.13),${o.fem?'.335,.36':'.375,.42'});nk=sm(nk,cap(q,vec3(.12,-1.45,-.30),vec3(.95,-1.95,-.20),.20,.22),.35);nk=sm(nk,cap(q,vec3(.30,-.75,-.12),vec3(.05,-1.95,.20),.05,.04),.16);
  if(p.y<-1.2){nk=sm(nk,torso(p,-.04),.22);nk=max(nk,-2.6-p.y);}
  if(d.y<1.5)d.x=sm(d.x,nk,.10);else d=U(d,vec2(nk,2.));
  /* 上衣 */
  float fo=0.;
  if(p.y<-1.1&&p.y>-7.2){float ga=${hood?'.15':'.075'};float t=torso(p,ga);
    t=sm(t,max(length((p.xz+vec2(0,.08))*vec2(1.,1.42))-${o.fem?'.70':'.78'}-.26*S(-3.6,-5.4,p.y)-ga,abs(p.y+4.9)-1.6)*.75,.40);
    float lo=S(-3.6,-5.6,p.y);t-=lo*${hood?'.10':'.09'};
    /* 袖子 */
    float sv=9.;for(int i=0;i<2;i++){vec3 s0=JT[i*3].xyz,e0=JT[i*3+1].xyz,w0=JT[i*3+2].xyz;
      ${tee?`vec3 m=mix(s0,e0,.66);float v=cap(p,s0,m,.335,.385);vec3 dr=normalize(e0-s0);v=max(v,dot(p-m,dr)-.02);v=max(v,-(cap(p,s0,m+dr*.4,.29,.345)));sv=min(sv,v);`
      :`vec3 m=mix(e0,w0,.93);float v=sm(cap(p,s0,e0,.40,.36),cap(p,e0,m,.36,.33),.12);vec3 dr=normalize(w0-e0);float al=dot(p-m,dr);v-=.07*S(-.75,-.25,al)*S(.0,-.2,al);v=max(v,al-.02);v=sm(v,max(length(p-m-dr*clamp(al,-.06,.20))-.24,abs(al-.07)-.13),.04);sv=min(sv,v);`}}
    t=sm(t,sv,.20);
    fo=fold(p,1.15);t-=(.075*fo-.025)*(${hood?'1.15':'1.'})*(.5+.5*S(-2.2,-4.4,p.y)-.35*S(1.05,1.35,q.x));
    float hem=${hood?'-6.15':'-6.10'}+.05*sin(p.x*3.+1.);
    ${hood?'float hy=p.y-hem;t+=.13*S(.42,.22,hy)-.012*sin(atan(p.x,p.z)*46.)*S(.36,.30,hy);t=max(t,-hy);':'t=max(t,hem-p.y);'}
    /* 領口 */
    ${tee?`float nc=(length(vec2(p.x/.60,min(0.,p.y+1.52)/mix(.16,.60,S(-.35,.20,p.z))))-1.)*.45;float ts=t;t=max(t,-nc);`:`t=ss(t,el(p-vec3(0,-1.45,.12),vec3(.50,.50,.62)),.05);`}
    d=U(d,vec2(t*.8,4.));
    ${tee?`d=U(d,vec2((length(max(abs(vec2(ts+.01,nc-.02))-vec2(.010,.036),0.))-.022)*.8,9.));`:''}
    ${hood?`{/* 帽子堆在頸後、拉繩、口袋 */vec3 g=p-vec3(0,-1.62,-.32);float a=S(.55,-.4,g.z);vec3 gg=g;gg.yz=rot(-.50)*gg.yz;float h1=length(vec2(length(gg.xz*vec2(1.,.95))-.60,gg.y*(1.-.35*a)))-(.13+.12*a);h1-=.02*fo;
      h1=sm(h1,el(p-vec3(0,-2.05,-.92),vec3(.62,.52,.22)),.25);d=U(d,vec2(h1*.85,4.));
      float pk=max(abs(torso(p,ga)-.10-lo*.10)-.05,bx(vec3(q.x+max(0.,p.y+5.0)*.55,p.y+5.10,p.z-.6),vec3(.72,.46,.8),.06));d.x=d.y==4.?sm(d.x,pk*.8,.03):d.x;
      float st=cap(q,vec3(.20,-2.02,.50),vec3(.235,-3.05+.12*sign(p.x),.80),.026,.026);st=min(st,cap(q,vec3(.235,-3.05+.12*sign(p.x),.80),vec3(.235,-3.18+.12*sign(p.x),.80),.04,.04));d=U(d,vec2(st,9.));}`:''}
  }
  /* 手臂與手 */
  if(q.x>.6&&p.y>-9.||p.z>1.)for(int i=0;i<2;i++){vec3 s0=JT[i*3].xyz,e0=JT[i*3+1].xyz,w0=JT[i*3+2].xyz,f=normalize(w0-e0);float s=i==0?-1.:1.;
    float a=cap(p,s0,e0,.275,.205);a=sm(a,cap(p,e0,w0,.205,.140),.10);a=sm(a,cap(p,mix(e0,w0,.12),mix(e0,w0,.42),.19,.195),.22);
    a=sm(a,hand(p,w0,f,s),.08);d=U(d,vec2(a,2.));}
  /* 腿 */
  if(p.y<-4.9)for(int i=0;i<2;i++){vec3 h0=JT[6+i*3].xyz,k0=JT[7+i*3].xyz,a0=JT[8+i*3].xyz;float s=i==0?-1.:1.;
    ${skirt?`float l=cap(p,h0,k0,.52,.27);l=sm(l,cap(p,k0,a0,.265,.155),.10);l=sm(l,cap(p,mix(k0,a0,.18)+vec3(0,0,-.10),mix(k0,a0,.42)+vec3(0,0,-.08),.20,.20),.35);l=sm(l,el(p-k0-vec3(0,.02,.13),vec3(.17,.24,.15)),.20);
      d=U(d,vec2(l,2.));float ck=max(cap(p,mix(k0,a0,.40)+vec3(0,0,-.09),a0,.30,.185)-.006*sin(atan(p.x-a0.x,p.z-a0.z)*18.),p.y-mix(k0,a0,.42).y);d=U(d,vec2(ck*.9,10.));`
    :`float l=cap(p,h0,k0,.60,.385);l=sm(l,cap(p,k0,a0+vec3(0,.12,0),.385,.315),.14);l=sm(l,torso(p,.05)+max(0.,p.y+5.6)*.6,.16);
      float fk=fold(p*vec3(1.,1.6,1.)+s*4.,1.);float jn=S(1.0,.1,abs(p.y-k0.y))+S(1.5,.0,p.y-a0.y)*1.3+S(1.4,.2,abs(p.y+6.3))*.7;l-=.13*fk*(jn*.75+.15)-.02;
      l=max(l,a0.y+.10-p.y);l=min(l,max(l-.03,abs(p.y-a0.y-.24)-.13));d=U(d,vec2(l*.8,5.));d=U(d,vec2(cap(p,a0+vec3(0,.4,0),a0-vec3(0,.1,0),.19,.19),10.));`}
    /* 球鞋：鞋身、鞋頭、鞋舌、鞋帶、厚底 */
    vec3 g=p-a0;{float w=JT[8+i*3].w;g.yz=rot(w)*g.yz;}g.xz=rot(s*-.26)*g.xz;if(length(g-vec3(0,-.1,.3))<1.6){
      float u=el(g-vec3(0,-.08,.02),vec3(.30,.36,.40));u=sm(u,el(g-vec3(0,-.24,.52),vec3(.335,.25,.56)),.22);u=sm(u,cap(g,vec3(0,.20,-.05),vec3(0,.0,.02),.25,.28),.12);u=max(u,g.y-.30);u=max(u,-g.y-.42);
      d=U(d,vec2(u,6.));float to=cap(g,vec3(0,.34,.20),vec3(0,.02,.52),.09,.13);d=U(d,vec2(to,9.));
      float lc=9.;for(int j=0;j<4;j++){float y=float(j);vec3 c=vec3(0,.20-y*.085,.34+y*.105);lc=min(lc,cap(vec3(abs(g.x),g.yz),c+vec3(0,.055,.045),c+vec3(.17,-.01,-.03),.026,.026));}d=U(d,vec2(lc,7.));
      vec2 w=vec2(length((g.xz-vec2(0,clamp(g.z,-.12,.66)))*vec2(1.,1.))-.33-.02*S(.2,.7,g.z),abs(g.y+.415)-.085)+.04;float so=min(max(w.x,w.y),0.)+length(max(w,0.))-.04;d=U(d,vec2(so,7.));
      d=U(d,vec2(max(el(g-vec3(0,-.30,.80),vec3(.30,.20,.27)),-g.y-.40),7.));}}
  ${skirt?`if(p.y<-4.7&&p.y>-9.){float a=atan(p.x,p.z*1.15),y=p.y+5.2;float n=20.;float w=abs(fract(a*n/6.2832)-.5)*2.;w=S(.0,1.,w);float r=.86+max(0.,-y)*.30+.10*S(0.,-1.,y);float sk=length(p.xz*vec2(1.,1.18)+vec2(0,.1))-r-w*.085*S(.1,-1.2,y);sk=max(abs(sk+.02)-.02,abs(p.y+6.45)-1.25);d=U(d,vec2(sk*.62,5.));}`:''}
  return d;}
vec3 nor(vec3 p,float h){vec2 e=vec2(h,-h);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){
  vec2 u=W.xy+v*W.zw;float cy=cos(YA),sy=sin(YA);
  /* 攝影機繞著人轉，燈跟著攝影機 */
  mat3 V=mat3(cy,0,-sy, 0,1,0, sy,0,cy);
  vec3 rd=V*normalize(vec3(0,-.045,-1)),ro=V*vec3(u.x,u.y+.045*4.,4.);
  float d=0.;vec2 h;bool hit=false;
  for(int i=0;i<170;i++){h=map(ro+rd*d);if(h.x<.0009){hit=true;break;}d+=h.x*.85;if(d>8.)break;}
  if(!hit&&h.x>.006){gl_FragColor=vec4(0);return;}
  float id=h.y;vec3 p=ro+rd*d,n=nor(p,.005);
  vec3 kl=V*normalize(vec3(-.50,.62,.72)),bl=V*normalize(vec3(.85,.30,-.55)),fl=V*normalize(vec3(.7,.1,.7));
  vec3 al=vec3(.5),scat=vec3(0);float gl=.1,po=30.,rim=.5,emi=0.,wrap=.25;float hst=0.;vec3 HT0=vec3(0,1,0);vec3 wp=p;if(id<1.5||(id>2.5&&id<3.5))p=HP(p);vec3 q=vec3(abs(p.x),p.yz);bool hr=false;
  if(id<2.5){al=SK;scat=vec3(.60,.16,.08);gl=.10;po=22.;wrap=.32;
    /* 皮膚：耳朵、鼻頭、臉頰、關節帶紅 */
    if(id>1.5&&p.y>-.8)al=mix(al,al*vec3(1.05,.78,.72),.55);
    if(id<1.5&&p.z>.15&&p.y>-1.05){vec2 f=p.xy;
      al=mix(al,al*vec3(1.04,.70,.66),.50*S(.23,.02,length((vec2(q.x,p.y)-vec2(.42,-.44))/vec2(1.,.72)))+.14*S(.13,.02,length(p.xy-vec2(0,-.36))));
      vec3 m=feat(f);vec2 e=vec2(q.x,p.y)-EP;float sd=sign(p.x);
      /* 雙眼皮、下睫毛 */
      {float x=e.x/.195;float cr=.172*(1.-pow(min(abs(x),1.),2.4))+.030*x+.062;al=mix(al,al*vec3(.66,.42,.40),S(.010,.002,abs(e.y-cr))*S(-.55,-.1,x)*S(1.05,.7,x)*.8);
       float lo=-.120*(1.-pow(min(abs(x),1.),2.6))+.030*x;al=mix(al,vec3(.30,.14,.14),S(.010,.002,abs(e.y-lo+.004))*S(-.5,.35,x)*S(1.02,.9,x)*.75);}
      if(m.z>.01){vec2 g=e-vec2(-.004,.012);vec3 w=mix(vec3(.97,.965,.98),vec3(.72,.70,.82),S(.03,.15,e.y));
        float r=length(g/vec2(.122,.155));vec3 ir=mix(EC*1.7+.10,EC*.42,S(-.10,.10,g.y));ir+=EC*.9*S(.55,.0,length((g-vec2(0,-.075))/vec2(.085,.055)));
        ir*=.85+.25*ns(vec3(atan(g.x,g.y)*7.,r*2.,1.));ir=mix(ir,EC*.16,S(.80,.97,r));ir=mix(ir,vec3(.025,.018,.035),S(.50,.42,r));
        w=mix(w,ir,S(1.03,.96,r));w*=mix(.55,1.,S(.135,.055,e.y-.0));
        vec2 g1=vec2(g.x*sd,g.y);float hl=S(1.1,.85,length((g1-vec2(-.042,.058))/vec2(.034,.040)))+.85*S(1.1,.8,length((g1-vec2(.045,-.060))/vec2(.018,.020)));
        w=mix(w,vec3(1.),min(1.,hl));al=mix(al,w,m.z);scat*=1.-m.z;emi=max(emi,m.z*.45);emi=max(emi,min(1.,hl)*m.z);gl=.3*m.z+gl;}
      al=mix(al,vec3(.075,.045,.06),m.x);al=mix(al,HC*.45+vec3(.02,.01,.01),m.y*.92);if(m.x+m.y>.5){scat=vec3(0);gl=.05;}
      /* 嘴：微笑線（MO=0）或咧嘴笑（MO=1） */
      vec2 mm=p.xy-vec2(0,-.625);float ax=abs(mm.x);
      if(MO<.5){float c=.32*mm.x*mm.x*4.-.012;al=mix(al,mix(al,vec3(.80,.32,.30),.42),S(.055,.02,abs(mm.y-c+.008))*S(.13,.07,ax));al=mix(al,vec3(.36,.10,.10),S(.013,.004,abs(mm.y-c))*S(.185,.15,ax));}
      else{float up=.55*ax*ax+.012,dn=2.9*ax*ax-.118;float in_=S(-.006,.006,min(up-mm.y,mm.y-dn));vec3 c=mix(vec3(.42,.07,.10),vec3(.92,.42,.42),S(.02,-.02,length((mm-vec2(0,-.12))/vec2(1.3,.8))-.075));c=mix(c,vec3(.98,.97,.95),S(.004,-.004,up-.040-mm.y-.0)*0.+S(-.048,-.040,mm.y-up));
        al=mix(al,c,in_);al=mix(al,vec3(.34,.09,.10),S(.012,.003,min(abs(up-mm.y),abs(mm.y-dn)))*S(.012,.0,max(mm.y-up,dn-mm.y))*step(ax,.24));if(in_>.5)scat=vec3(0);}
    }}
  else if(id<3.5){hr=true;hair(p);vec3 hb=HB,T=HT;
    float hz=atan(p.x,p.z+.15);float st=ns(vec3(hz*26.+hb.z*6.,p.y*.7,3.))*.6+ns(vec3(hz*64.+hb.z*10.,p.y*.9,9.))*.4;
    hst=st-.5;HT0=T;vec3 X=normalize(cross(T,n));n=normalize(n+X*(st-.5)*.20);
    al=HC*(.84+.30*st);al*=mix(1.10,.86,S(-.4,.9,p.y));gl=0.;wrap=.22;scat=HC*.25;}
  else if(id<4.5){al=TC;gl=.05;wrap=.2;scat=TC*.10;float we=ns(p*vec3(70.,70.,70.));al*=.985+.03*we;
    ${tee?`/* 袖口、下擺車線 */al*=1.-.16*S(.012,.004,abs(p.y+5.93-.05*sin(p.x*3.+1.)));
      /* 胸前星軌圖案 */if(dot(n,vec3(0,0,1))>.2){vec2 g=p.xy-vec2(0,-3.05);float r=length(g*vec2(1.,1.)),a=0.;a=S(.022,.010,abs(length(rot(.5)*g*vec2(.62,1.55))-.42));a=max(a,S(.235,.222,r));vec2 k=g-vec2(.52,.30);a=max(a,S(.075,.062,length(k)));al=mix(al,AC,a*.95);}`:''}}
  else if(id<5.5){al=BC;gl=.06;wrap=.16;scat=BC*.06;${skirt?`float y=p.y+7.45;al=mix(al,AC,S(.03,.015,abs(y))*.9);`:`al*=.90+.20*ns(p*vec3(3.,1.2,3.));al*=1.+.55*S(.35,.9,ns(p*vec3(1.4,.6,1.4)+2.))*S(-6.4,-8.,p.y);
      /* 側縫、口袋車線 */vec3 or=vec3(.80,.52,.26);float sq=S(.012,.005,abs(q.x-.62-.20*S(-5.9,-6.7,p.y)))*step(p.y,-6.0)*step(-6.9,p.y)*step(0.,p.z);al=mix(al,or,sq*.55);`}}
  else if(id<6.5){al=FC;gl=.35;po=40.;}
  else if(id<7.5){al=vec3(.93,.92,.90);gl=.25;al*=.93+.07*S(-.2,.2,sin(p.y*90.));}
  else if(id<9.5){al=AC;gl=.08;}
  else{al=vec3(.93,.93,.95);gl=.03;}
  p=wp;float ao=1.;for(int i=1;i<5;i++){float t=.07*float(i)*float(i)*.6+.03;ao-=max(0.,t-map(p+n*t).x)*.62/(float(i)*.75);}ao=clamp(ao,.0,1.);
  float sh=1.;{float s=.05;for(int i=0;i<36;i++){float t=map(p+n*.02+kl*s).x;sh=min(sh,.5+.5*t/(s*.09+.004));s+=clamp(t,.02,.22);if(sh<.0||s>4.)break;}sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);}
  if(emi>.3)sh=mix(sh,1.,.6);
  float nl=dot(n,kl);
  /* 動畫感的明暗交界：柔一點的兩段，不會在臉正中間切一條線 */
  float df=S(-wrap,.75,nl)*.62+S(-.05,.28,nl)*.38;float lit=df*mix(.0,1.,sh);
  vec3 sky=mix(vec3(.34,.27,.36),vec3(.50,.55,.74),n.y*.5+.5);
  vec3 c=al*(lit*vec3(.80,.72,.62)+sky*(.22+.78*ao)*.60+max(0.,dot(n,fl))*vec3(.10,.08,.11)*ao);
  /* 皮膚透紅：交界處和陰影邊帶暖色 */
  float tm=S(-.35,.15,nl)*S(.60,.10,nl)+(1.-abs(sh*2.-1.))*.3*step(0.,nl);c+=al*scat*tm*.30;
  vec3 hv=normalize(kl-rd);
  if(hr){vec3 T=normalize(HT0+n*hst*.22);float th=dot(T,hv),s1=pow(max(0.,1.-th*th),90.),th2=dot(normalize(T+n*.16),hv),s2=pow(max(0.,1.-th2*th2),26.);
    float k=S(-.1,.5,nl)*(.35+.65*sh);c+=s1*k*mix(vec3(1.),HC,.45)*.26+s2*k*HC*.50;}
  c+=pow(max(0.,dot(n,hv)),po)*gl*sh*vec3(1.,.97,.93);
  float fr=pow(1.-max(0.,-dot(rd,n)),3.2);float bk=max(0.,dot(n,bl)*.8+.25);c+=fr*bk*mix(vec3(.62,.74,1.15),al,.30)*(.35+.65*ao)*.95;
  c=mix(c,al*1.0,emi*.75);
  c=c/(1.+c*.20)*1.15;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`};
  const JOINTS=o=>{const w=o.fem?1.04:1.22,out=[];for(const s of[-1,1])out.push(s*w,-2.12,-.14,0,s*(w+.24+(s>0?.05:0)),-4.35,-.30,0,s*(w+.22+(s>0?.10:0)),-6.35,.22,0);for(const s of[-1,1])out.push(s*.46,-6.0,-.08,0,s*.50+(s>0?.08:0),-9.40,s>0?.14:.04,0,s*.50+(s>0?.22:0),-12.50,s>0?.06:-.14,0);return new Float32Array(out)};
  const pack=H=>{const o=[];H.forEach(([A,B,C,r])=>{const m=A.map((a,i)=>(a+B[i]*2+C[i])/4);const mid=t=>A.map((a,i)=>(1-t)*(1-t)*a+2*t*(1-t)*B[i]+t*t*C[i]);const rad=Math.max(...[0,.25,.5,.75,1].map(t=>Math.hypot(...mid(t).map((q,i)=>q-m[i]))))+r;o.push(...A,r,...B,0,...C,rad)});return new Float32Array(o)};
  /* box=[中心x,中心y,半寬,半高]；tile 切塊算，避免一次太久 */
  function shot(o,ang,w,h,box,tile){const T=tile||h,cv=BAKE.can(w,h),x=cv.getContext('2d'),key='av3'+[o.hair,o.top,o.bottom,o.fem?1:0].join();
    const U={SK:BAKE.rgb(o.skin),HC:BAKE.rgb(o.hc),EC:BAKE.rgb(o.eye),TC:BAKE.rgb(o.tc),BC:BAKE.rgb(o.bc),FC:BAKE.rgb(o.fc),AC:BAKE.rgb(o.ac),YA:ang*R,MO:o.mouth||0,'LK[0]':pack(HAIR[o.hair]()),'JT[0]':o.joints||JOINTS(o)};
    for(let y=0;y<h;y+=T){const hh=Math.min(T,h-y);const cyy=box[1]+box[3]*(1-(2*y+hh)/h);
      U.W=[box[0],cyy,box[2],box[3]*hh/h];const s=BAKE.run(key,SRC(o),w,hh,U);if(!s)return null;x.drawImage(s,0,y)}
    return cv}
  return{shot,SRC,HAIR,JOINTS}})();
