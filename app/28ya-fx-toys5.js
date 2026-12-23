/* ===== 遊戲中精緻畫面（十九）：企鵝、冰岩、熔岩石牆、骷髏兵、尖刺、墨水瓶、織毯、果凍、鋼珠軌道、琺瑯珠的立體造型 =====
   PUFF：把原本平面的小圖示變成鼓起來、有光影的立體貼圖。 */
const PUFF=(()=>{const MEM=new Map();
  const blur=(a,n,r)=>{const b=new Float32Array(n*n),w=2*r+1;for(let pass=0;pass<2;pass++){for(let y=0;y<n;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*n+Math.min(n-1,Math.max(0,x))];for(let x=0;x<n;x++){b[y*n+x]=s/w;s+=a[y*n+Math.min(n-1,x+r+1)]-a[y*n+Math.max(0,x-r)]}}
      for(let x=0;x<n;x++){let s=0;for(let y=-r;y<=r;y++)s+=b[Math.min(n-1,Math.max(0,y))*n+x];for(let y=0;y<n;y++){a[y*n+x]=s/w;s+=b[Math.min(n-1,y+r+1)*n+x]-b[Math.max(0,y-r)*n+x]}}}return a};
  /* f(c,n)：在 n×n 畫布中央畫圖；回傳打好光的畫布。o.h 鼓起程度、o.sp 亮點 */
  return(key,n,f,o)=>{let v=MEM.get(key);if(v)return v;if(MEM.size>220)MEM.clear();o=o||{};v=BAKE.can(n);const c=v.getContext('2d',{willReadFrequently:true});f(c,n);const im=c.getImageData(0,0,n,n),d=im.data,N=n*n,al=new Float32Array(N),lu=new Float32Array(N);
    for(let i=0;i<N;i++){al[i]=d[i*4+3]/255;lu[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255*al[i]}
    const a1=blur(al.slice(),n,Math.max(1,n*.018|0)),a2=blur(al.slice(),n,Math.max(2,n*.05|0)),a3=blur(al.slice(),n,Math.max(3,n*.10|0)),l1=blur(lu.slice(),n,Math.max(1,n*.012|0)),H=new Float32Array(N),K=n*.16*(o.h||1);
    for(let i=0;i<N;i++)H[i]=(Math.sqrt(Math.max(0,a1[i]*2-1))*.22+Math.max(0,a2[i]*2-1)*.35+a3[i]*.75+l1[i]*.13)*K;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(!d[i*4+3])continue;const gx=H[y*n+Math.min(n-1,x+1)]-H[y*n+Math.max(0,x-1)],gy=H[Math.min(n-1,y+1)*n+x]-H[Math.max(0,y-1)*n+x],l=1/Math.sqrt(gx*gx+gy*gy+1.1),nx=-gx*l,ny=-gy*l,nz=1.05*l;
      const df=Math.max(0,-.46*nx-.66*ny+.59*nz),sp=Math.pow(Math.max(0,-.27*nx-.38*ny+.885*nz),46)*(o.sp===undefined?.62:o.sp),rm=Math.pow(1-nz,2)*Math.max(0,.7*nx+.5*ny)*.55,k=.42+.86*df;
      d[i*4]=Math.min(255,d[i*4]*k+(sp*255)+rm*150);d[i*4+1]=Math.min(255,d[i*4+1]*k+sp*250+rm*170);d[i*4+2]=Math.min(255,d[i*4+2]*(k*.96+.05)+sp*238+rm*215)}
    c.putImageData(im,0,0);MEM.set(key,v);return v}})();
const TOY5=(()=>{
  const S=SOLID,deep=TOY.deep,mem=new Map(),st=(k,f)=>{let v=mem.get(k);if(!v){v=f();mem.set(k,v)}return v};
  /* 企鵝：k 0 有紅圍巾。A＝翅膀角度 */
  const PE=[`vec3 q=vec3(abs(p.x),p.yz);vec2 o=vec2(sm(el(p-vec3(0.,-.18,0.),vec3(.50,.60,.46)),el(p-vec3(0.,.38,.03),vec3(.37,.36,.36)),.16),0.);
      vec3 w=q-vec3(.44,.10,0.);w.xy=rot(-.30-A)*w.xy;o=U(o,vec2(el(w-vec3(.03,-.24,0.),vec3(.095,.36,.20)),1.));
      o=U(o,vec2(el(q-vec3(.20,-.78,.16),vec3(.19,.075,.26)),2.));vec3 b=p-vec3(0.,.28,.36);o=U(o,vec2(el(b,vec3(.12,.070,.17)),2.));
      o=U(o,vec2(length(q-vec3(.145,.42,.315))-.070,3.));o.x=min(o.x,el(p-vec3(0.,.77,-.02),vec3(.05,.10,.03)));
      if(L>.5){float r=length(vec2(length(p.xz*vec2(1.,1.06))-.385,p.y-.115));o=U(o,vec2(r-.088+.010*sin(atan(p.x,p.z)*34.),4.));o=U(o,vec2(bx(p-vec3(.20,-.12,.43),vec3(.085,.20,.045),.04)+.006*sin(p.y*70.),4.));}return o;`,
    `if(id<.5){float f=S(.02,.14,p.z);float b=S(.02,-.04,length(vec2(p.x*1.02,(p.y+.24)*.80))-.36)*f;vec2 e=vec2(abs(p.x)-.135,p.y-.38);b=max(b,S(.02,-.03,length(e*vec2(1.,.86))-.17)*f);m=M(mix(C*(.8+.3*ns(p*22.)),vec3(1.,.985,.95),b),.55,0.,.22,.02);vec2 k=vec2(abs(p.x)-.26,p.y-.22);m.al=mix(m.al,vec3(1.,.55,.50),S(.075,.02,length(k))*step(0.,p.z)*.7);}
    else if(id<1.5)m=M(C*.82,.55,0.,.1,0.);else if(id<2.5)m=M(vec3(1.,.58,.10),.35,0.,.3,.05);else if(id<3.5)m=M(vec3(.03,.03,.05),.04,0.,0.,0.);else m=M(mix(vec3(.95,.10,.14),vec3(1.,.92,.86),S(.55,.75,sin(p.y*46.+1.)*step(p.y,.02)*step(.38,p.z))),.85,0.,.2,.05);`];
  const peng=k=>st('pe'+k,()=>S.strip('t5pe',PE[0],PE[1],8,190,{light:'day',ext:1.0,cy:-.02,tilt:.16,k:.78,id:'k'+k,C:['#22407c','#c8403c','#2c8a58'][k],u:(i,n)=>({A:.16+.34*(.5-.5*Math.cos(i/n*6.2832)),L:k?0:1})}));
  /* 冰岩：透光的藍冰晶簇 */
  const IC=[`p.y+=.10;float d=9.;for(int i=0;i<5;i++){float f=float(i);vec3 q=p-vec3((h1(f*3.1+t)-.5)*.95,-.42,(h1(f*5.7+t)-.5)*.5);float hh=i==0?1.02:.42+.42*h1(f*7.3+t);q.xy=rot((h1(f*2.3+t)-.5)*.55)*q.xy;q.yz=rot((h1(f*4.1+t)-.5)*.3)*q.yz;q.xz=rot(f*1.3+t)*q.xz;float w=(i==0?.42:.25)*(1.-.30*S(.0,hh,q.y));vec2 a=abs(q.xz);float hx=max(a.x*.866+a.y*.5,a.y)-w;float tp=(q.y-hh)*.72+length(q.xz)*.62;d=min(d,max(max(hx,tp),-q.y-.25));}d=min(d,el(p-vec3(0.,-.62,.05),vec3(.90,.26,.60))+.05*(ns(p*6.)-.5));return vec2(d*.72,p.y<-.40?1.:0.);`,
    `if(id<.5){float g=fb(p*3.+t);m=M(mix(vec3(.30,.66,.92),vec3(.86,.97,1.),g*.7+S(-.3,.9,p.y)*.35),.05,0.,.95,.10);n=normalize(n+.12*(vec3(ns(p*9.),ns(p*9.+5.),ns(p*9.+9.))-.5));m.al=mix(m.al,vec3(1.),S(.62,.9,n.y+.25*ns(p*14.))*.75);}else m=M(vec3(.90,.96,1.)*(.9+.12*ns(p*20.)),.8,0.,.4,.06);`];
  const berg=()=>st('ic',()=>S.strip('t5ic',IC[0],IC[1],3,200,{light:'day',ext:1.0,tilt:.42,k:.7,steps:120,u:i=>({t:i*3.7+1.2})}));
  /* 冰洞：鑿開的冰緣 */
  const HO=[`float a=atan(p.y,p.x),r=length(p.xy);float R=.74+.05*sin(a*5.+1.)+.035*sin(a*11.);float d=max(bx(p-vec3(0.,0.,-.10),vec3(1.1,1.1,.22),.02),-(max(r-R,abs(p.z)-.8)));d=max(d,r-.98-.03*sin(a*7.));d-=.035*ns(vec3(p.xy*9.,1.))*S(.0,.2,p.z+.1);return U(vec2(d*.7,0.),vec2(max(p.z+.30,r-.95),1.));`,
    `if(id<.5)m=M(mix(vec3(.62,.86,.98),vec3(1.),S(.0,.1,p.z)*.8+.2*ns(p*14.)),.35,0.,.6,.08);else{float r=length(p.xy);m=M(mix(vec3(.01,.10,.26),vec3(.05,.42,.66),S(.1,.8,r)),.04,0.,.2,.10);}`];
  const hole=()=>st('ho',()=>S.strip('t5ho',HO[0],HO[1],1,200,{light:'day',ext:1.0,k:.7}));
  /* 熔岩裂縫的玄武岩牆 */
  const BA=[`float n=fb(p*2.4+t*3.)*.22;float v=S(.05,.0,abs(fb(vec3(p.xy*1.7,t*2.)+3.)-.47));return vec2((bx(p-vec3(0.,0.,-.10),vec3(.95,.95,.50),.15)+n-.10+v*.10*S(.98,.5,max(abs(p.x),abs(p.y))))*.68,0.);`,
    `float v=S(.045,.0,abs(fb(vec3(p.xy*1.7,t*2.)+3.)-.47))*S(-.1,.2,p.z);float g=fb(p*5.+t);m=M(mix(vec3(.12,.07,.10),vec3(.38,.24,.29),g),.75,.05,0.,0.);m.al=mix(m.al,vec3(1.,.36,.06),v);m.em=v*1.25;`];
  const basalt=()=>st('ba',()=>S.strip('t5ba',BA[0],BA[1],4,180,{light:'tavern',ext:1.0,k:.7,steps:110,u:i=>({t:i*1.9+.4})}));
  /* 石塊：圓滾滾可推的巨石 */
  const BO=[`float n=fb(p*2.1+t*3.);float d=el(p-vec3(0.,-.04,0.),vec3(.80,.74,.70));float c=9.;for(int i=0;i<7;i++){float f=float(i)+t*7.;vec3 a=normalize(vec3(h1(f)-.5,h1(f+3.3)-.5,h1(f+7.1)-.3));c=max(c==9.?-9.:c,dot(p-vec3(0.,-.04,0.),a)-.62-.06*h1(f*2.));}d=max(d,c)+.10*(n-.5)+.02*ns(p*11.);return vec2(d*.72,0.);`,
    `float g=fb(p*4.+t);m=M(mix(vec3(.26,.20,.32),vec3(.74,.66,.80),g*.8+S(-.3,.8,n.y)*.25),.7,0.,.05,0.);m.al*=mix(.55,1.,S(.0,.06,abs(fb(p*2.6+8.)-.5)));m.al=mix(m.al,vec3(.36,.52,.26),S(.55,.8,n.y*.6+ns(p*5.)*.5)*.0);`];
  const boulder=()=>st('bo',()=>S.strip('t5bo',BO[0],BO[1],3,190,{light:'tavern',ext:1.0,tilt:.34,k:.75,u:i=>({t:i*1.3+.2})}));
  /* 骷髏兵：頭盔、圓盾、短劍。A 晃動 */
  const SK=[`p.y+=.02;p.x-=.02*sin(t);vec3 q=vec3(abs(p.x),p.yz);float br=.02*sin(t*2.);
      vec2 o=vec2(el(p-vec3(0.,.34+br,.02),vec3(.37,.34,.35)),0.);o.x=sm(o.x,bx(p-vec3(0.,.09+br,.12),vec3(.20,.10,.17),.07),.10);o.x=sx(o.x,-(length((q-vec3(.145,.32+br,.35))*vec3(1.,.86,1.))-.105),.03);o.x=max(o.x,-(length((p-vec3(0.,.19+br,.38))*vec3(1.4,1.,1.))-.045));
      o=U(o,vec2(length(q-vec3(.145,.31+br,.27))-.045,4.));
      float sp=cap(p,vec3(0.,-.02,-.02),vec3(0.,-.44,-.02),.065,.075);for(int i=0;i<3;i++){float f=float(i);vec3 k=p-vec3(0.,-.12-f*.105,-.0);sp=min(sp,length(vec2(length(k.xz*vec2(1.,1.35))-(.245-f*.03),k.y))-.036);}o=U(o,vec2(sp,0.));o.x=min(o.x,bx(p-vec3(0.,-.46,0.),vec3(.19,.07,.12),.06));
      o.x=min(o.x,cap(q,vec3(.14,-.48,.0),vec3(.17,-.80,.04),.055,.05));o.x=min(o.x,el(q-vec3(.18,-.84,.10),vec3(.10,.055,.16)));o.x=min(o.x,cap(q,vec3(.24,-.06,0.),vec3(.42,-.30,.14),.05,.045));
      float h=max(el(p-vec3(0.,.40+br,0.),vec3(.43,.39,.41)),.40+br-p.y+.08*p.z);o=U(o,vec2(h,1.));o=U(o,vec2(length(vec2(length(p.xz)-.415,p.y-.41-br))-.045,2.));o=U(o,vec2(max(abs(p.x)-.035,abs(length(p.yz-vec2(.42+br,0.))-.40)-.06),2.));o=U(o,vec2(cap(q,vec3(.38,.48,0.),vec3(.62,.74,.02),.075,.012),0.));
      vec3 s=p-vec3(.46,-.30,.24);o=U(o,vec2(max(length(s*vec3(1.,1.,1.9))-.31,-s.z-.02),3.));o=U(o,vec2(length(s-vec3(0.,0.,.15))-.075,2.));o=U(o,vec2(ring(s-vec3(0.,0.,.02),.285,.032),2.));
      vec3 w=p-vec3(-.44,-.30,.16);w.xy=rot(.28+.08*sin(t))*w.xy;o=U(o,vec2(max(bx(w-vec3(0.,.38,0.),vec3(.060,.36,.018),.01),dot(vec2(abs(w.x),w.y-.76),normalize(vec2(1.,.55)))),5.));o=U(o,vec2(bx(w-vec3(0.,.02,0.),vec3(.15,.032,.045),.02),2.));o=U(o,vec2(cap(w,vec3(0.,-.12,0.),vec3(0.,.0,0.),.035,.035),6.));return vec2(o.x*.85,o.y);`,
    `if(id<.5)m=M(mix(vec3(.80,.73,.58),vec3(1.,.96,.86),fb(p*6.)),.45,0.,.35,.03);else if(id<1.5)m=M(mix(vec3(.30,.33,.42),vec3(.56,.60,.70),fb(p*5.)),.28,.85,0.,0.);else if(id<2.5)m=M(vec3(.98,.70,.28),.24,.8,0.,0.);else if(id<3.5){vec3 s=p-vec3(.46,-.30,.24);float a=atan(s.y,s.x);m=M(mix(vec3(.66,.08,.12),vec3(.30,.03,.06),step(0.,sin(a*3.))),.4,.1,.15,.03);}else if(id<4.5)m=M(vec3(1.,.28,.10),.1,0.,0.,1.5);else if(id<5.5)m=M(vec3(.84,.88,.96),.14,.95,0.,0.);else m=M(vec3(.30,.16,.10),.8,0.,0.,0.);`];
  const skel=()=>st('sk',()=>S.strip('t5sk',SK[0],SK[1],6,200,{light:'tavern',ext:1.0,cy:-.02,tilt:.14,k:.75,steps:120,u:(i,n)=>({t:i/n*6.2832})}));
  /* 尖刺陷阱 */
  const SP5=[`float b=bx(p-vec3(0.,0.,-.30),vec3(.93,.93,.22),.06);b=max(b,-bx(p-vec3(0.,0.,-.05),vec3(.80,.80,.14),.03));vec2 o=vec2(b,0.);vec2 g=clamp(floor(p.xy/.50+.5),-1.,1.);vec3 q=p-vec3(g*.50,0.);float h=.74;float r=mix(.17,.004,clamp((q.z+.22)/h,0.,1.));o=U(o,vec2(max((length(q.xy)-r)*.80,abs(q.z+.22-h*.5)-h*.5),1.));return o;`,
    `if(id<.5)m=M(mix(vec3(.16,.09,.11),vec3(.36,.22,.25),fb(p*5.)),.6,.3,0.,0.);else m=M(mix(vec3(.55,.10,.10),vec3(.90,.93,1.),S(-.15,.05,p.z)),.16,.9,0.,.02);`];
  const spike=()=>st('sp',()=>S.strip('t5sp',SP5[0],SP5[1],1,180,{light:'hall',ext:1.04,k:.6,steps:140,tilt:.62,cy:-.06}));
  /* 鐵鎖石門 */
  const LK5=[`vec2 o=vec2(bx(p-vec3(0.,0.,-.14),vec3(.94,.94,.42),.07),0.);vec3 q=abs(p);o=U(o,vec2(min(bx(vec3(q.x-.64,p.y,p.z-.27),vec3(.10,.94,.07),.03),length(vec3(q.x-.64,q.y-.68,p.z-.34))-.075),1.));vec3 s=p-vec3(0.,.12,.40);float r=length(vec2(length(vec2(s.x,max(0.,s.y-.12)))-.21,s.z))-.055;if(s.y<-.02)r=9.;o=U(o,vec2(min(r,length(vec2(abs(s.x)-.21,s.z))-.055+step(.14,s.y)*9.+step(s.y,-.2)*9.),2.));o=U(o,vec2(bx(p-vec3(0.,-.20,.42),vec3(.36,.29,.14),.08),1.));o=U(o,vec2(min(length(p.xy-vec2(0.,-.15))-.075,bx(p-vec3(0.,-.28,.5),vec3(.032,.11,.2),.01))+max(0.,.54-p.z)*9.,3.));return o;`,
    `if(id<.5)m=M(mix(vec3(.26,.13,.08),vec3(.60,.35,.19),wood(p.yx*vec2(1.2,1.6))),.6,0.,.05,0.);else if(id<1.5)m=M(vec3(1.,.70,.24),.24,.8,0.,.03);else if(id<2.5)m=M(vec3(.84,.88,.96),.15,.95,0.,0.);else m=M(vec3(.05,.02,.02),.8,0.,0.,0.);`];
  const door=()=>st('lk',()=>S.strip('t5lk',LK5[0],LK5[1],1,190,{light:'tavern',ext:1.0,k:.7}));
  /* 墨水瓶 */
  const IB=[`vec2 o=vec2(sm(el(p-vec3(0.,-.26,0.),vec3(.66,.54,.56)),cap(p,vec3(0.,.1,0.),vec3(0.,.40,0.),.26,.22),.16),0.);o.x=max(o.x,-p.y-.72);o=U(o,vec2(length(vec2(length(p.xz)-.24,p.y-.40))-.065,0.));o=U(o,vec2(max(length(p.xz)-.20-.03*p.y,abs(p.y-.60)-.17)-.02,1.));vec3 l=p-vec3(0.,-.24,.50);o=U(o,vec2(length(vec2(length(p.xz)-.27,p.y-.22))-.030,2.));return vec2(o.x*.9,o.y);`,
    `if(id<.5){float lv=S(.02,-.02,p.y-.02-.03*sin(p.x*7.+1.));m=M(mix(vec3(.86,.93,1.)*.85,C,lv),.03,0.,.9,.10+lv*.16);m.al=mix(m.al,mix(C,vec3(1.),.65),S(.03,.0,abs(p.y-.02-.03*sin(p.x*7.+1.)))*.8);}else if(id<1.5)m=M(mix(vec3(.58,.36,.18),vec3(.88,.64,.38),ns(p*16.)),.8,0.,.15,0.);else m=M(vec3(1.,.72,.28),.2,.85,0.,.04);`];
  const ink=c=>st('ib'+c,()=>S.strip('t5ib',IB[0],IB[1],1,190,{light:'studio',ext:.98,cy:-.02,tilt:.14,C:deep(c)}));
  /* 織毯：一格一格的絨面，六種花紋。k 花色 */
  const MOT=['max(abs(a.x)+abs(a.y)-.50,.20-abs(a.x)-abs(a.y))','abs(a.y-.20*sin(a.x*5.2))-.13','abs(length(a)-.36)-.13','abs(a.y+abs(a.x)*.85-.22)-.14','min(max(abs(a.x)-.13,abs(a.y)-.52),max(abs(a.y)-.13,abs(a.x)-.52))','abs(max(abs(a.x),abs(a.y))-.38)-.13'];
  const rug=(k,c)=>st('rg'+k,()=>S.strip('t5rg'+k,`vec2 a=p.xy;float f=${MOT[k]};float m0=S(.05,-.05,f);float e=bx(p-vec3(0.,0.,-.30),vec3(1.01,1.01,.44),.10);float tw=sin(p.x*62.)*sin(p.y*62.);return vec2((e-.075*m0-.018*tw-.05*(ns(p*26.)-.5))*.66,0.);`,
    `vec2 a=p.xy;float f=${MOT[k]};float m0=S(.045,-.045,f);float g=ns(p*34.);m=M(mix(C*(.66+.42*g),mix(C,vec3(1.,.95,.82),.62)*(.8+.3*g),m0),.95,0.,.22,.03);m.al*=mix(1.,.55,S(.05,.0,abs(f)));m.al+=pow(1.-max(0.,n.z),2.)*.16*C;`,1,150,{light:'tavern',ext:1.0,k:.7,edge:0,steps:110,C:deep(c)}));
  /* 印記：表示墨水源頭的金框水滴寶石 */
  const DR=[`float d=cap(vec3(p.xy,0.),vec3(0.,-.20,0.),vec3(0.,.70,0.),.50,.07);vec2 o=vec2(length(vec2(max(d,0.)+max(-d-.02,0.),p.z*.9))-.13,0.);return U(vec2(o.x*.8,0.),vec2(max(d,abs(p.z)-.46*sqrt(clamp(-d*1.8,0.,1.)))*.6,1.));`,
    `if(id<.5)m=M(vec3(1.,.76,.32),.16,.85,.1,.06);else m=M(C,.03,0.,.9,.25);`];
  const drop=c=>st('dp'+c,()=>S.strip('t5dp',DR[0],DR[1],1,140,{light:'studio',ext:1.0,k:.7,C:deep(c)}));
  /* 噗噗果凍：DR＝往右下左上相連；FX 1 是壞果凍 */
  const JE=[`float d=el(p-vec3(0.,-.02,0.),vec3(.93,.90,.70));vec3 b0=vec3(0.,-.03,-.06);if(DR.x>.5)d=sm(d,cap(p,b0,vec3(1.3,-.03,-.06),.74,.74),.20);if(DR.y>.5)d=sm(d,cap(p,b0,vec3(0.,-1.3,-.06),.74,.74),.20);if(DR.z>.5)d=sm(d,cap(p,b0,vec3(-1.3,-.03,-.06),.74,.74),.20);if(DR.w>.5)d=sm(d,cap(p,b0,vec3(0.,1.3,-.06),.74,.74),.20);if(FX>.5)d+=.05*(fb(p*4.)-.5)+.02;
      vec3 q=vec3(abs(p.x)-.27,p.y-.03,p.z);vec2 o=vec2(d,0.);o=U(o,vec2(el(q-vec3(0.,0.,.62),vec3(.225,.255,.16)),1.));o=U(o,vec2(el(vec3(p.x*1.,p.y+.36,p.z-.68),FX>.5?vec3(.15,.045,.06):vec3(.10,.075,.07)),3.));if(FX>.5)o=U(o,vec2(cap(q,vec3(-.16,.22,.72),vec3(.16,.34,.64),.045,.045),3.));return vec2(o.x*.9,o.y);`,
    `if(id<.5){float g=fb(p*3.);m=M(mix(C*.92,mix(C,vec3(1.),.24),S(-.5,.7,p.y)*.7+g*.2),FX>.5?.45:.06,0.,FX>.5?.1:.85,.08);vec3 bq=p*5.;vec3 bi=floor(bq);float bb=S(.22,.12,length(fract(bq)-.5))*step(.86,hs(bi));m.al=mix(m.al,vec3(1.),bb*.35*(1.-FX));vec2 k=vec2(abs(p.x)-.50,p.y+.16);m.al=mix(m.al,vec3(1.,.42,.48),S(.12,.03,length(k))*step(.2,p.z)*.45*(1.-FX));}else if(id<1.5){vec2 e=vec2(abs(p.x)-.245,p.y-(FX>.5?.03:.0));float pu=S(.118,.098,length(e*vec2(1.,.86)));m=M(mix(vec3(1.),vec3(.05,.03,.09),pu),.05,0.,.2,.12);m.al=mix(m.al,vec3(1.),S(.050,.030,length(e-vec2(-.035,.055))));}else m=M(vec3(.20,.04,.10),.3,0.,0.,0.);`];
  const jelly=(c,mk,bad)=>st('je'+c+mk+(bad||0),()=>S.strip('t5je',JE[0],JE[1],1,150,{light:'candy',ext:1.0,pre:'uniform vec4 DR;uniform float FX;',id:mk+'_'+(bad||0),C:bad?'#8c96a8':deep(c),u:()=>({DR:[mk&1?1:0,mk&2?1:0,mk&4?1:0,mk&8?1:0],FX:bad?1:0})}));
  /* 滾珠軌道板：木板上挖槽、槽裡鑲銅軌。DR＝上右下左 */
  const TR=[`vec2 a=p.xy;float g=length(a)-.30;if(DR.x>.5)g=min(g,max(abs(a.x)-.30,-a.y-.30));if(DR.y>.5)g=min(g,max(abs(a.y)-.30,-a.x-.30));if(DR.z>.5)g=min(g,max(abs(a.x)-.30,a.y-.30));if(DR.w>.5)g=min(g,max(abs(a.y)-.30,a.x-.30));if(DR.x+DR.y+DR.z+DR.w<.5)g=9.;
      float b=bx(p-vec3(0.,0.,-.20),vec3(.945,.945,.42),.09);float ch=length(vec2(max(g+.30,0.),p.z-.24))-.29;b=sx(b,-ch,.03);vec2 o=vec2(b,0.);o=U(o,vec2(max(length(vec2(abs(g+.05),p.z-.20))-.045,max(abs(a.x),abs(a.y))-.945),1.));if(FX>.5){vec2 q=abs(a)-.74;o=U(o,vec2(length(vec3(q,p.z-.20))-.10,1.));}if(EN>.5){o.x=max(o.x,-(max(length(a)-.40,-.5-p.z)));o=U(o,vec2(length(vec2(length(a)-.46,p.z-.22))-.075,1.));o=U(o,vec2(max(length(a)-.42,p.z+.25),2.));}return vec2(o.x*.75,o.y);`,
    `if(id<.5){float w=wood(FX>.5?p.yx*vec2(1.3,1.5)+C2.xy*7.:p.xy*vec2(1.3,1.5)+C2.xy*7.);m=M(mix(C*.55,C*1.12,w),.42,0.,.08,0.);m.al*=mix(.20,1.,S(-.02,.18,p.z));}else if(id<1.5)m=M(vec3(1.,.74,.32),.18,.9,0.,.04);else{float r=length(p.xy);m=M(mix(vec3(1.,.72,.20),vec3(.10,.03,.02),S(.02,.42,r)),.4,0.,0.,.9);}`];
  const track=(m,fix,en)=>st('tk'+m+'_'+fix+en,()=>S.strip('t5tk',TR[0],TR[1],1,200,{light:'tavern',ext:1.0,k:.7,steps:120,pre:'uniform vec4 DR;uniform float FX,EN;',id:m+'_'+fix+en,C:fix?'#7a4a28':'#c8894a',C2:['#103050','#604020','#208060','#905030','#3060a0'][m%5],u:()=>({DR:[m&1?1:0,m&2?1:0,m&4?1:0,m&8?1:0],FX:fix?1:0,EN:en?1:0})}));
  /* 鋼珠 */
  const chrome=()=>st('chr',()=>S.strip('t5ch',`return vec2(length(p)-.86,0.);`,`float a=S(-.75,.75,p.y+.25*p.x);vec3 q=mix(vec3(.16,.19,.28),vec3(.92,.95,1.),S(.30,.95,a));q=mix(q,vec3(.62,.44,.26),S(.34,.10,a)*S(-.02,.16,a));m=M(q,.06,.25,0.,.18);`,1,130,{light:'studio',ext:.92,edge:.8}));
  /* 琺瑯珠（轉盤）與銅座 */
  const bead=c=>st('bd'+c,()=>S.strip('t5bd',`float d=length(p)-.80;return U(vec2(d,0.),vec2(ring(p,.80,.055),1.));`,`if(id<.5){float a=atan(p.y,p.x),r=length(p.xy);float f=S(.02,-.02,r-(.34+.10*cos(a*6.)));m=M(mix(C,mix(C,vec3(1.),.55),f),.05,0.,.7,.10);m.al*=.82+.3*S(-.6,.8,p.y);}else m=M(vec3(1.,.80,.42),.16,.9,0.,0.);`,1,120,{light:'studio',ext:.92,C:deep(c)}));
  const cup=c=>st('cp'+c,()=>S.strip('t5cp',`float d=max(length(p.xy)-.90,abs(p.z+.2)-.30)-.05;d=max(d,-(length(p-vec3(0.,0.,.34))-.80));return U(vec2(d,length(p.xy)<.80?1.:0.),vec2(ring(p-vec3(0.,0.,.12),.86,.085),2.));`,`if(id<.5)m=M(vec3(.5,.32,.14),.3,.8,0.,0.);else if(id<1.5)m=M(C*.5,.4,.1,.1,.10);else m=M(C,.12,.15,.5,.30);`,1,120,{light:'hall',ext:1.0,k:.8,C:deep(c)}));
  /* 平面材質（給滾動石柱貼在斜面上用）：0/1 石板 2 脆木 3 機關石板 4 光橋 5 柱面 6 柱頂 7 側面 */
  const FT=[`float a=bx(p-vec3(0.,0.,-.3),vec3(.985,.985,.40),.05);if(FX<1.5){a+=.05*(fb(vec3(p.xy*2.4,t*3.))-.5)+.05*S(.02,.0,abs(fb(vec3(p.xy*1.5,t*5.))-.5))*S(.95,.7,max(abs(p.x),abs(p.y)));a=max(a,-(bx(p-vec3(0.,0.,.12),vec3(.80,.80,.05),.02)-0.))-.0;}
      else if(FX<2.5){float k=p.x/.49;float i=floor(k+.5);a=max(a,.045-abs(fract(k+.5+.5)-.5)*.49)+.03*(ns(vec3(p.x*20.,p.y*3.,i))-.5);a=max(a,-(max(abs(p.x-.24-.1*sin(p.y*7.))-.03,abs(p.y-.5)-.5)));}
      else if(FX<3.5){a=max(a,-(length(vec2(length(p.xy)-.56,p.z-.10))-.10));}
      else if(FX>4.5&&FX<6.5){float b=bx(p-vec3(0.,0.,.12),vec3(.74,.74,.10),.05);a=max(a,-b);float r=length(p.xy),an=atan(p.y,p.x);float q=FX>5.5?max(r-.52-.08*cos(an*8.),.18-r):max(abs(p.x)+abs(p.y)-.60,.20-r);a=min(a,max(q,abs(p.z-.02)-.07)-.02);}
      return vec2(a*.7,0.);`,
    `float g=fb(vec3(p.xy*2.2,t*3.+FX));if(FX<1.5||FX>6.5&&FX<7.5||(FX>2.5&&FX<3.5)){m=M(mix(mix(vec3(.34,.38,.52),vec3(.42,.44,.60),FX),vec3(.74,.78,.90),g),.45,.05,.08,0.);m.al*=mix(.62,1.,S(.0,.03,abs(fb(vec3(p.xy*1.5,t*5.))-.5)));m.al=mix(m.al,vec3(.62,.50,.98),S(.62,.80,fb(vec3(p.xy*3.,t*9.)))*.5);}
      else if(FX<2.5)m=M(mix(vec3(.42,.22,.10),vec3(.90,.60,.32),wood(p.yx*vec2(1.2,1.7)+t)),.7,0.,.1,0.);
      else if(FX<4.5){float e=max(abs(p.x),abs(p.y));float h=S(.06,.0,abs(fract((p.x+p.y)*2.)-.5)-.0);m=M(mix(vec3(.12,.60,1.),vec3(.80,.97,1.),S(.7,1.,e)+.35*h),.05,.1,.6,.45);}
      else m=M(mix(vec3(.88,.46,.10),vec3(1.,.80,.34),fb(p*4.)*.7+S(-.1,.1,p.z)*.4),.24,.45,.15,.16);`];
  const face=(k,v)=>st('fc'+k+(v||0),()=>S.strip('t5fc',FT[0],FT[1],1,200,{light:k>4?'hall':k===2?'tavern':'night',ext:.985,k:.7,pre:'uniform float FX;',edge:0,id:k+'_'+(v||0),u:()=>({FX:k,t:(v||0)*1.7+.6})}));
  return{peng,berg,hole,basalt,boulder,skel,spike,door,ink,rug,drop,jelly,track,chrome,bead,cup,face}})();
