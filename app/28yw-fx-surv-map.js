/* ===== 怪物倖存者：地圖組裝（地面快取、機關地板、氣氛） =====
   地面一格 240，算好就留著，走動時一幀最多補一格；沒算好的地方先墊原本的地板。 */
const SVM=(()=>{
  const N=SVG0.N,TAU=Math.PI*2;
  const hq=()=>typeof QG!=='undefined'&&QG.q<.75;
  /* ---------- 地面 ---------- */
  const GC=new Map();let mk='',fast=0;
  const road=(st,x,y)=>{const m=(a,b)=>((a%b)+b)%b;if(st)return Math.min(Math.abs(m(x+400,800)-400),Math.abs(m(y+530,940)-470))-34;
    const X=x+80*Math.sin(y/230)+26*Math.sin(y/83+1),Y=y+90*Math.sin(x/260+2)+24*Math.sin(x/90);return Math.min(Math.abs(m(X+430,860)-430),Math.abs(m(Y+560,980)-490))-29};
  function items(k,cx,cy){const L=[],D=SVP.DEC[k]||[],st=(SVG0.TH[k]||{}).st;let s=((cx*92821)^(cy*68917)^(k.length*7919+k.charCodeAt(0)*131))>>>0;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return((s^s>>>15)>>>0)/4294967296};r();r();
    /* 小東西會成群，不是平均撒 */
    const gx=r()*N,gy=r()*N;for(const d of D){let n=d[6];n=Math.floor(n)+(r()<n%1?1:0);for(let i=0;i<n;i++){const g=r()<.55,x=cx*N+(g?gx+(r()-.5)*110:r()*N),y=cy*N+(g?gy+(r()-.5)*90:r()*N),v=Math.floor(r()*d[4]),f=r()<.5?-1:1,z=.8+r()*.45;if(road(st,x,y)<(st?16:8))continue;L.push({d,x,y,v,f,z})}}return L}
  const ready=k=>(SVP.DEC[k]||[]).every(d=>{const s=SVP.get(d);return s.done>=s.n});
  function stamp(g,k,cx,cy,px){const L=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)L.push(...items(k,cx+i,cy+j));L.sort((a,b)=>a.y-b.y);const q=px/N;g.save();g.scale(q,q);g.translate(-cx*N,-cy*N);
    for(const o of L){const w=o.d[3]*o.z;if(o.x<cx*N-w*1.4||o.x>cx*N+N+w||o.y<cy*N-w*.5||o.y>cy*N+N+w)continue;const s=SVP.get(o.d),im=s.im[o.v]||s.im[0];if(!im)continue;SOLID.shadow(g,o.x+1,o.y,w*.32,w*.16,.5);g.globalAlpha=.3;g.drawImage(SVP.shade(im),o.x-w*.62,o.y-w*.86,w*2,w);g.globalAlpha=1;g.save();g.translate(o.x,o.y);g.scale(o.f,1);g.drawImage(im,-w/2,-w*SVP.AY,w,w);g.restore()}g.restore()}
  function make(k,cx,cy){const px=hq()?320:480,s=SVG0.tile(k,cx,cy,px);if(!s)return null;const c=BAKE.can(px),g=c.getContext('2d');g.drawImage(s,0,0);const o={im:c,st:0,u:0};if(ready(k)){stamp(g,k,cx,cy,px);o.st=1}return o}
  let tick=0;
  function ground(c,k,ox,oy,H){if(!SOLID.on())return false;if(mk!==k){GC.clear();mk=k;fast=1}tick++;
    const x0=Math.floor(-ox/N),x1=Math.floor((400-ox)/N),y0=Math.floor(-oy/N),y1=Math.floor((H-oy)/N);let made=0,miss=0;const mx=(x0+x1)/2,my=(y0+y1)/2,V=[],P=[];
    for(let i=x0-1;i<=x1+1;i++)for(let j=y0-1;j<=y1+1;j++)(i>=x0&&i<=x1&&j>=y0&&j<=y1?V:P).push([i,j]);
    const t0=performance.now();
    for(const [i,j] of V){const q=i+','+j;let o=GC.get(q);if(!o&&(made<1||fast&&performance.now()-t0<60)){o=make(k,i,j);made++;if(o)GC.set(q,o);else return false}if(o){o.u=tick;c.drawImage(o.im,i*N+ox,j*N+oy,N+.6,N+.6)}else{miss++;/* 還沒輪到的格子先鋪底色 */const P=(SVG0.TH[k]||SVG0.TH.grass).P;c.fillStyle=P[0];c.fillRect(i*N+ox,j*N+oy,N+1,N+1);const g=c.globalAlpha;c.globalAlpha=g*.45;c.fillStyle=P[1];c.fillRect(i*N+ox,j*N+oy,N+1,N+1);c.globalAlpha=g}}
    if(!miss)fast=0;
    /* 沒事做的時候：先補螢幕外一圈，再把小東西蓋上去 */
    if(!made&&tick%3===0){P.sort((a,b)=>Math.abs(a[0]-mx)+Math.abs(a[1]-my)-Math.abs(b[0]-mx)-Math.abs(b[1]-my));for(const [i,j] of P){const q=i+','+j,o=GC.get(q);if(o){o.u=tick;continue}const n=make(k,i,j);if(n){n.u=tick;GC.set(q,n)}made++;break}}
    if(!made&&ready(k))for(const [q,o] of GC)if(!o.st){const [i,j]=q.split(',').map(Number);stamp(o.im.getContext('2d'),k,i,j,o.im.width);o.st=1;break}
    if(GC.size>40){let a=null,b=1e9;for(const [q,o] of GC)if(o.u<b){b=o.u;a=q}GC.delete(a)}
    return true}
  /* 大廳縮圖：道路交會的一角 */
  const TH=new Map();
  function thumb(k){let c=TH.get(k);if(c)return c;if(!SOLID.on())return null;c=BAKE.can(300);const g=c.getContext('2d');for(let i=-1;i<1;i++)for(let j=0;j<2;j++){const s=SVG0.tile(k,i,j,240);if(!s)return null;g.drawImage(s,(i+1)*150,j*150,150,150)}TH.set(k,c);return c}
  /* ---------- 機關地板 ---------- */
  const ZS=`uniform vec3 C,C2;uniform float T,SD,KD,ON;
#define S smoothstep
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hh(vec2 p){return vec2(h(p),h(p+vec2(37.,17.)));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float f3(vec2 p){float a=n(p)*.55;p=mat2(.8,.6,-.6,.8)*p*2.03+5.;a+=n(p)*.29;p=mat2(.8,.6,-.6,.8)*p*2.1+3.;return a+n(p)*.16;}
vec2 vo(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float d=length(g+.15+.7*hh(i+g)-f);if(d<a){b=a;a=d;id=h(i+g+9.);}else if(d<b)b=d;}return vec2(b-a,id);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){vec2 p=vec2(v.x,-v.y)*1.28,q=p+SD*7.;vec2 tc=vec2(cos(T),sin(T));float a=atan(p.y,p.x),l=length(p);
 float R=.93+.20*(f3(vec2(cos(a),sin(a))*1.5+SD*5.)-.5)*2.+.05*(n(p*6.+SD)-.5);float d=l-R,al=0.;vec3 c=vec3(0.);vec3 Lg=normalize(vec3(-.52,-.62,.72));
 if(KD<.5){/* 沼澤 */float ri=S(.13,.02,d)*S(-.03,.03,d);float w=f3(q*2.2+tc*.10+f3(q*1.6)*1.2);c=mix(C*.45,C,S(.3,.75,w));c+=C2*.55*pow(1.-abs(2.*f3(q*2.6-tc*.14+w)-1.),9.);for(int i=0;i<7;i++){float k=float(i);vec2 b=(hh(vec2(k,SD))-.5)*1.25;float ph=fract(T/6.2831+h(vec2(k,SD+3.)));float r=.03+.085*ph*h(vec2(k,SD+5.));float e=length(p-b);float vis=S(1.,.92,ph);c=mix(c,C*1.5+C2*.2,S(r,r-.02,e)*vis*.75);c+=C2*S(.018,.0,abs(e-r))*vis*.6;c+=vec3(.8)*S(.022,.0,length(p-b+r*.42))*vis;}c*=1.-.45*S(-.22,.0,d);c=mix(c,C*.34,ri);al=S(.13,.05,d)*mix(.92,.8,ri);}
 else if(KD<1.5){/* 冰面 */vec2 k=vo(q*2.3+f3(q*3.)*.4);float cr=S(.045,.0,k.x);c=mix(C,C2,S(.25,.75,f3(q*1.7)));c+=cr*.32;c+=.30*pow(S(.35,.75,f3(vec2(p.x+p.y+tc.x*.05,(p.y-p.x)*.25)*3.+SD)),2.);c+=.9*pow(max(0.,sin((p.x+p.y)*3.4+tc.x*.9+SD)),40.)*.35;float ri=S(-.09,.0,d);c=mix(c,vec3(.94,.98,1.),ri*.9);al=S(.05,-.01,d)*mix(.86,1.,ri);}
 else if(KD<2.5){/* 流沙、隕石坑 */float sp=a*2.+log(max(l,.03))*5.5-T;float g=.5+.5*sin(sp+f3(p*4.)*1.6);float g2=.5+.5*sin(sp*2.+f3(p*6.)*3.);c=mix(C*.62,C2,g*.55+g2*.18+.22*l);c*=mix(.16,1.,S(.02,.55,l));c+=C2*.22*S(.12,.0,abs(d+.06))*(.5+.5*dot(normalize(p),vec2(-.6,-.7)));c*=.92+.14*n(p*46.);al=S(.10,-.10,d);}
 else if(KD<3.5){/* 顏料池 */vec2 e=p+(vec2(f3(q*2.+tc*.12),f3(q*2.+9.-tc*.12))-.5)*.9;float s=e.x*1.3+e.y*.7+f3(e*2.)*.9;vec3 r=.56+.44*cos(6.2831*(s*.55+vec3(0.,.33,.67))+SD);vec2 g=vec2(f3(e*3.+.03)-f3(e*3.),f3(e*3.+vec2(0.,.05))-f3(e*3.));c=r*(.86+g.x*5.);c+=S(.80,.95,f3(e*2.6+3.))*.6;c+=S(-.10,-.03,d)*S(.02,-.03,d)*.32;c*=1.-.3*S(-.02,.02,d);al=S(.03,-.01,d);for(int i=0;i<6;i++){float k=float(i);float an=k*1.05+SD;float rr=1.02+.13*h(vec2(k,SD));float dd=length(p-vec2(cos(an),sin(an))*rr)-(.03+.045*h(vec2(k,SD+2.)));float m=S(.015,-.01,dd);c=mix(c,.56+.44*cos(6.2831*(k*.17+vec3(0.,.33,.67))+SD),m);al=max(al,m);}}
 else if(KD<4.5){/* 岩漿 */vec2 e=q+(vec2(f3(q*1.7+tc*.16),f3(q*1.7+7.+tc.yx*.16))-.5)*.8;vec2 k=vo(e*2.5);float cr=S(.30,.0,k.x);float pl=S(.12,.40,k.x)*S(-.55,-.05,-l+.62)*S(.38,.62,k.y+.2);vec3 hot=mix(C*.75,C,f3(e*3.));hot=mix(hot,C2,cr*.75+.35*S(.6,.8,f3(e*3.+tc*.2)));c=mix(hot,vec3(.16,.08,.08)*(.7+.8*n(q*12.)),pl*.85);float ri=S(-.10,.04,d);c=mix(c,vec3(.15,.10,.10)*(.6+.9*n(q*13.)),S(-.05,.03,d+(n(q*9.)-.5)*.10));c+=C*.7*S(.12,.0,abs(d+.07))*(1.-ri*.5);al=S(.16,.05,d);}
 else if(KD<5.5){/* 泉水 */float st=S(.78,.80,l)*S(1.02,1.00,l);float w=pow(1.-abs(2.*f3(q*2.4+tc*.12+f3(q*2.))-1.),7.);c=mix(C,C2,.35*w+.18);float rg=fract(l*2.4-T/6.2831);c+=C2*.28*S(.12,.0,abs(rg-.5))*S(.8,.2,l);c+=vec3(1.)*w*.45;c*=1.-.45*S(.62,.80,l);float s=(a/6.2831+.5)*13.;vec2 sf=vec2(fract(s)-.5,(l-.90)/.11);float id=h(vec2(floor(s),SD));vec3 k=vec3(.62,.62,.60)*(.72+.42*id)*(.8+.35*n(p*16.));k*=.72+.5*max(0.,dot(normalize(p),vec2(-.6,-.72))*sf.y*.8+.35);k*=S(.5,.42,abs(sf.x));k=mix(k,vec3(.36,.52,.24),S(.55,.7,f3(p*4.+SD))*.7);c=mix(c,k,st);al=S(1.03,1.0,l);c=mix(c,vec3(0.),S(1.0,1.03,l));}
 else if(KD<8.5){/* 金屬板：6 尖刺、7 電網、8 加速 */vec2 b=abs(p);float e=max(max(b.x,b.y)-.92,(b.x+b.y)-1.62);al=S(.02,.0,e);float in0=max(max(b.x,b.y)-.76,(b.x+b.y)-1.36);vec3 mt=C*(.8+.3*f3(p*vec2(3.,14.)));float bv=S(-.02,-.07,e);vec2 nd=b.x>b.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y));mt*=mix(1.+.55*dot(nd,vec2(-.5,-.62)),1.,bv);float rv=length(b-vec2(.70,.70)*vec2(1.18,.62));rv=min(rv,length(b-vec2(.44,.82)));mt+=.25*S(.05,.02,rv)-.25*S(.075,.05,length(b-vec2(.45,.835)));c=mt;
  vec3 in1=mix(vec3(.05,.05,.07),C*.35,.4);
  if(KD<6.5){float ig=S(.01,-.01,in0);vec2 g=p*2.0;vec2 id=floor(g+.5),f=g-id;float ok=step(max(abs(id.x),abs(id.y)),1.)*step(abs(id.x)+abs(id.y),1.5);c=mix(c,C*.55*(.85+.25*n(p*9.)),ig);float ho=length(f*vec2(1.,1.15))-.26;c=mix(c,vec3(.02),S(.03,.0,ho)*ok*ig);c+=C*.5*S(.05,.0,abs(ho-.03))*ok*ig*(f.y>0.?1.:.2);
   float H=ON<.5?.0:ON<1.5?.30:1.;if(H>0.){vec2 s=f;s.y+=0.;float y=(.16-s.y)/(.72*H);float w=.20*(1.-y);float m=step(0.,y)*S(.0,-.03,abs(s.x)-w)*ok;vec3 k=mix(vec3(.38,.42,.52),vec3(.95,.98,1.),S(.02,-.02,s.x+.02))*(.55+.6*y);c=mix(c,k,m);}c=mix(c,c+C2*.35,(ON>.5&&ON<1.5?1.:0.)*ig*.6);}
  else if(KD<7.5){float ig=S(.01,-.01,in0);vec2 g=abs(fract(p*3.2+.5)-.5);c=mix(c,in1,ig);c=mix(c,C*.75,ig*S(.10,.06,min(g.x,g.y)));float o=ON<.5?.10:ON<1.5?.45+.35*sin(T*4.):1.;c+=C2*o*ig*S(.06,.01,min(g.x,g.y));if(ON>1.5){for(int i=0;i<3;i++){float k=float(i)+floor(T*2.)*3.;vec2 w=rot(h(vec2(k,2.))*3.1)*p;float y=w.y+(f3(vec2(w.x*3.5,k*7.))-.5)*1.1;c+=(C2*S(.14,.0,abs(y))+vec3(1.)*S(.035,.0,abs(y)))*ig;}c+=C2*.28*ig;}}
  else{float ig=S(.01,-.01,in0);c=mix(c,in1,ig);float y=p.x*1.7-T/6.2831*1.;float ch=abs(fract(y+abs(p.y)*1.0)-.5);float m=S(.22,.17,ch)*S(.62,.55,abs(p.y));c+=C2*m*ig*1.15+C2*.12*ig;}
  c+=C2*(KD>6.5?.35:.0)*S(.05,.0,abs(in0))*(ON<.5&&KD<7.5?.3:1.);}
 else{/* 風：一條一條的氣流 */vec2 e=p;e.y+=.10*sin(e.x*4.+SD*6.);float m=0.;for(int i=0;i<6;i++){float k=float(i);float y=(k-2.5)*.27+.06*sin(k*7.);float u=fract(e.x*.42+.5-T/6.2831-h(vec2(k,SD)));float w=S(.0,.35,u)*S(1.,.86,u);m+=S(.030,.0,abs(e.y-y))*w;m+=S(.10,.0,abs(e.y-y))*w*.22;}al=clamp(m,0.,1.)*S(1.10,.70,l)*.85+.10*S(1.1,.5,l);c=mix(C,vec3(1.),.5+.5*m);}
 c=clamp(c,0.,1.);gl_FragColor=vec4(c*al,al);}`;
  const K={swamp:[0,10],ice:[1,8],sand:[2,12],paintpool:[3,12],lava:[4,12],heal:[5,12],spike:[6,3],shock:[7,6],boost:[8,8],wind:[9,14]};
  const ZC={swamp:{'':['#4a6a24','#b8f060'],forest:['#5a3a8a','#c0ff70'],bamboo:['#6a4a2c','#d0b080'],hallow:['#6a1c6a','#ff80e0'],jurassic:['#2e5a2c','#a8e070']},ice:{'':['#7ccaf0','#c8f0ff'],fjord:['#4a9ad8','#a8e4ff']},sand:{'':['#a87c3e','#f0cc80'],moon:['#5a5c68','#b8bac4'],sun:['#a07030','#f0c060']},paintpool:{'':['#ffffff','#ffffff']},lava:{'':['#ff4a08','#ffd84a'],abyss:['#c01cff','#ffb0ff']},heal:{'':['#1c9a8a','#a0ffe0'],dream:['#5a70e0','#ffd0ff'],library:['#3a60d0','#b0e0ff']},
    spike:{'':['#7a7684','#ff5a4a'],arena:['#a08058','#ff5a4a'],mine:['#6a5a8a','#ff5a9a']},shock:{'':['#5a6684','#40d8ff'],ufo:['#4c6c70','#5affa0'],steam:['#8a6440','#ffa040'],abyss:['#5a4080','#ff60f0']},boost:{'':['#5a5cc0','#5af0ff'],casino:['#a07030','#ffe060']},wind:{'':['#e8f4ff','#ffffff'],reef:['#80f0f0','#ffffff'],steam:['#ffe0c0','#ffffff'],harbor:['#e8f8ff','#ffffff']}};
  const ZA=new Map();
  function zs(k,m,sd){const q=K[k];if(!q)return null;const cl=ZC[k][m]||ZC[k][''],id=k+cl[0]+sd;let s=ZA.get(id);if(!s){const C=BAKE.rgb(cl[0]),C2=BAKE.rgb(cl[1]),pl=k==='spike'||k==='shock';s=BAKE.strip(q[1],hq()?160:232,i=>BAKE.run('svz',ZS,hq()?240:340,hq()?240:340,{C,C2,KD:q[0],SD:sd*1.7+.3,ON:pl?Math.min(2,i):0,T:pl?i*1.7:i/q[1]*TAU}));ZA.set(id,s)}return s}
  function zone(c,k,o,x,y,t,on){const q=K[o.k];if(!q||!SOLID.on())return false;const sd=/^(spike|shock|boost)$/.test(o.k)?0:(o.x*7+o.y*13&1),s=SOLID.need(zs(o.k,k,sd));if(!s.im[0])return false;const R=o.r*1.28,g=c.globalAlpha;
    let f;if(o.k==='spike')f=on?2:o.warn?1:0;else if(o.k==='shock')f=on?2+Math.floor(t*14)%4:o.warn?1:0;else f=t*(o.k==='wind'?14:o.k==='boost'?12:o.k==='sand'?9:o.k==='lava'?4:5);
    if(on||o.k==='lava'||o.k==='heal'){SOLID.add(c,()=>BAKE.glow(c,x,y,o.r*(o.k==='lava'?1.9:1.7),(ZC[o.k][k]||ZC[o.k][''])[o.k==='lava'?0:1],o.k==='spike'?.0:o.k==='shock'?.55:.34+.06*Math.sin(t*2+o.ph)))}
    c.save();c.translate(x,y);if(o.k==='wind'||o.k==='boost')c.rotate(o.a||0);else if(!/^(spike|shock|heal)$/.test(o.k))c.scale(o.y*3&1?-1:1,1);
    if(/^(spike|shock)$/.test(o.k)){const im=s.done>f?s.im[f]:s.im[0];c.drawImage(im,-R,-R,R*2,R*2)}else s.draw(c,f,-R,-R,R*2,R*2);c.restore();
    if(o.k==='heal')for(let i=0;i<4;i++){const u=(t*.5+i/4+o.ph)%1,a=i*2.4+o.ph*3;SOLID.add(c,()=>BAKE.glow(c,x+Math.cos(a)*o.r*.5,y+Math.sin(a)*o.r*.4-u*26,5,(ZC.heal[k]||ZC.heal[''])[1],(1-u)*.9))}
    if(o.k==='lava')for(let i=0;i<3;i++){const u=(t*.6+i/3+o.ph)%1,a=i*2.1+o.ph*5;SOLID.add(c,()=>BAKE.glow(c,x+Math.cos(a)*o.r*.5+Math.sin(t*3+i)*3,y+Math.sin(a)*o.r*.4-u*30,4*(1-u)+1.5,'#ffb040',(1-u)))}
    c.globalAlpha=g;return true}
  /* ---------- 氣氛 ---------- */
  /* d 邊緣暗色、f 霧色與濃度、cs 雲影、p 飄的東西 [種類,顏色們,數量,橫速,縱速] */
  const AT={
    grass:{d:'#0c2410',cs:.20,p:['leaf',['#c8e070','#f0d860'],10,22,14]},grave:{d:'#0a0a24',f:['#8c9ad0',.30],p:['orb',['#8affc8','#a0c0ff'],10,6,-8]},forest:{d:'#04180e',f:['#6ad090',.16],p:['orb',['#d8ff70','#a0ffb0'],16,5,-6]},
    snow:{d:'#28487c',cs:.10,p:['snow',['#ffffff'],30,-14,42]},dungeon:{d:'#0a0410',f:['#8a7a90',.14],p:['dust',['#ffd0a0'],14,4,-4]},temple:{d:'#240810',p:['petal',['#ffb0c0','#ffd8e0'],14,18,24]},
    desert:{d:'#4a2408',f:['#ffe0a0',.18],p:['dust',['#fff0c0'],18,70,4]},cyber:{d:'#04061c',f:['#3060c0',.14],p:['bit',['#40e0ff','#ff60d0'],16,0,-22]},pixel:{d:'#0a0a34',p:['bit',['#ffe060','#ff70c0','#60f0ff'],16,0,-16]},
    museum:{d:'#2c1a1c',p:['dust',['#fff4d0'],16,4,-5]},volcano:{d:'#200604',f:['#ff6020',.10],p:['orb',['#ffa030','#ff5010'],24,8,-34]},reef:{d:'#042838',f:['#50e0e0',.14],p:['bubble',['#e0ffff'],16,3,-26]},
    sky:{d:'#30508c',f:['#ffffff',.34],p:['petal',['#ffffff','#fff0c0'],10,26,10]},bamboo:{d:'#0c200c',f:['#d0f0b0',.12],p:['leaf',['#a0d060','#d0e080'],16,14,26]},hallow:{d:'#140420',f:['#a050c0',.24],p:['leaf',['#ff9030','#d05020'],14,20,20]},
    candy:{d:'#5a1c40',p:['confetti',['#ffe060','#60e0ff','#ffffff','#ff70a0'],16,6,18]},jurassic:{d:'#04180a',f:['#90e0a0',.14],cs:.18,p:['leaf',['#70c040','#a0e060'],12,12,18]},ufo:{d:'#02141a',f:['#40ffa0',.10],p:['bit',['#60ffa0'],14,0,-18]},
    library:{d:'#1c0a06',p:['orb',['#ffd880','#a0c0ff'],14,5,-9]},mine:{d:'#0a0420',f:['#8060d0',.16],p:['orb',['#c0a0ff','#70f0ff'],16,3,-7]},harbor:{d:'#0c1c2c',cs:.14,f:['#d0f0ff',.10],p:['dust',['#ffffff'],14,50,6]},
    snowfest:{d:'#30406c',p:['snow',['#ffffff','#ffe8d0'],28,-10,36]},arena:{d:'#3a1a08',f:['#ffe0b0',.12],p:['dust',['#fff0d0'],16,40,4]},sun:{d:'#3a2004',f:['#ffd070',.14],p:['orb',['#ffe080'],14,4,-10]},
    fjord:{d:'#14305c',f:['#e0f4ff',.22],p:['snow',['#ffffff'],34,-60,50]},steam:{d:'#1c0c04',f:['#e0d0c0',.20],p:['orb',['#ffa040'],12,8,-24]},casino:{d:'#1c0420',p:['confetti',['#ffd040','#ff5080','#50e0a0'],18,4,24]},
    dream:{d:'#24104c',f:['#ffb0ff',.14],p:['petal',['#ffd0f0','#d0d0ff'],18,12,16]},moon:{d:'#04060c',p:['dust',['#ffffff'],10,3,-3]},abyss:{d:'#0a0014',f:['#a030ff',.18],p:['orb',['#ff70ff','#9060ff'],24,0,-20]}};
  let FG=null;const FC=new Map();
  function fog(col){let c=FC.get(col);if(c)return c;if(!FG){const s=BAKE.run('svfog',`float h(vec2 p){p=mod(p,8.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 p=(v*.5+.5)*8.;float a=n(p)*.55+n(p*2.)*.45;a=smoothstep(.40,.85,a);gl_FragColor=vec4(a);}`,128,128,{});if(!s)return null;FG=BAKE.can(128);FG.getContext('2d').drawImage(s,0,0)}
    c=BAKE.can(128);const x=c.getContext('2d');x.drawImage(FG,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,128,128);FC.set(col,c);return c}
  function tileFog(c,col,al,sz,x,y,H){const f=fog(col);if(!f)return;const p=f._p||(f._p=c.createPattern(f,'repeat')),q=sz/128;c.save();c.globalAlpha*=al;c.translate(x%sz,y%sz);c.scale(q,q);c.fillStyle=p;c.fillRect(-(x%sz)/q,-(y%sz)/q,400/q,H/q);c.restore()}
  /* 地面這一層：雲影＋四周壓暗，讓中間亮、怪物跳得出來 */
  let VG=null,vk='';
  function under(c,k,t,ox,oy,H){if(!SOLID.on())return;const a=AT[k]||AT.grass;if(a.cs)tileFog(c,'#04101c',a.cs*1.5,900,ox+t*16,oy+t*7,H);
    const q=k+(H|0);if(vk!==q){vk=q;VG=BAKE.can(100,Math.max(1,Math.round(H/4)));const x=VG.getContext('2d'),g=x.createRadialGradient(50,H/8,18,50,H/8,Math.max(62,H/8*1.12)),[r,gg,b]=BAKE.rgb(a.d).map(v=>Math.round(v*255));for(let i=0;i<=6;i++){const u=i/6;g.addColorStop(u,`rgba(${r},${gg},${b},${(.03+.52*Math.pow(u,1.9)).toFixed(3)})`)}x.fillStyle=g;x.fillRect(0,0,100,VG.height)}
    c.drawImage(VG,0,0,400,H)}
  const PT=Array.from({length:34},(_,i)=>({a:SVP.hs(i,1,1),b:SVP.hs(i,2,2),s:.6+SVP.hs(i,3,3)*.8,h:SVP.hs(i,4,4)}));
  function over(c,k,t,ox,oy,H){if(!SOLID.on())return;const a=AT[k]||AT.grass,lo=hq();if(a.f){tileFog(c,a.f[0],a.f[1],860,ox*1.1+t*13,oy*1.1-t*5,H);if(!lo)tileFog(c,a.f[0],a.f[1]*.7,1240,ox*1.25-t*9,oy*1.25+t*6,H)}
    const [ty,cs,n,vx,vy]=a.p,W=440,HH=H+40,m=(q,b)=>((q%b)+b)%b,g0=c.globalAlpha;const N2=lo?n>>1:n;
    for(let i=0;i<N2;i++){const p=PT[i],x=m(p.a*W+(ox*1.15)+t*vx*p.s+Math.sin(t*(.6+p.h)+i)*14,W)-20,y=m(p.b*HH+(oy*1.15)+t*vy*p.s,HH)-20,cl=cs[i%cs.length],q=t*(1+p.h*2)+i*2;
      if(ty==='orb'){SOLID.add(c,()=>{const f=.45+.45*Math.sin(q*1.3);BAKE.glow(c,x,y,5*p.s+2,cl,f)})}
      else if(ty==='dust'){SOLID.add(c,()=>BAKE.glow(c,x,y,2.6*p.s+1,cl,.30+.2*Math.sin(q)))}
      else if(ty==='snow'){c.globalAlpha=g0*(.55+.4*p.h);c.drawImage(BAKE.dot(cl),x-3.4*p.s,y-3.4*p.s,6.8*p.s,6.8*p.s);c.globalAlpha=g0}
      else if(ty==='bubble'){c.globalAlpha=g0*.55;c.strokeStyle=cl;c.lineWidth=1;const r=2+4*p.h;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.fillStyle=cl;c.fillRect(x-r*.45,y-r*.5,1.4,1.4);c.globalAlpha=g0}
      else if(ty==='bit'){SOLID.add(c,()=>{c.globalAlpha=g0*(.25+.4*Math.abs(Math.sin(q)));c.fillStyle=cl;const r=2+Math.round(p.h*3);c.fillRect(x,y,r,r);c.globalAlpha=g0})}
      else{c.save();c.translate(x,y);c.rotate(q);c.scale(1,Math.cos(q*1.7)*.7+.2);c.globalAlpha=g0*.85;c.fillStyle=cl;c.beginPath();const r=3.2*p.s+1.4;if(ty==='confetti')c.rect(-r*.6,-r*.4,r*1.3,r*.8);else{c.moveTo(-r*1.3,0);c.quadraticCurveTo(0,-r,r*1.3,0);c.quadraticCurveTo(0,r,-r*1.3,0)}c.fill();c.restore()}}
    c.globalAlpha=g0}
  /* 進場先把這張地圖要用的東西排進背景慢慢算 */
  let wk='';
  function want(k,sol){if(!SOLID.on()||wk===k)return;wk=k;SVP.want(k);(SVP.DEC[k]||[]).forEach(d=>SOLID.need(SVP.get(d)));(sol||[]).forEach(z=>{if(K[z])for(let i=0;i<(/^(spike|shock|boost)$/.test(z)?1:2);i++)SOLID.need(zs(z,k,i))})}
  return{ground,zone,under,over,want,thumb,on:()=>SOLID.on()}})();
