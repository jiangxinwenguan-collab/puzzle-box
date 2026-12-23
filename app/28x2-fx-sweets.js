/* ===== 遊戲中精緻畫面（六）：甜點疊疊樂 =====
   11 種甜點都是捏出來的立體點心。甜點會滾動，所以本體用正面光烘一張、跟著轉；受光和反光另外疊，方向永遠固定。 */
const SWT=(()=>{
  const F2=v=>(+v).toFixed(3),FACE=(y,z,k)=>`{vec3 q=vec3(abs(p.x),p.y,p.z);d=U(d,vec2(el(q-vec3(.25,${F2(y)},${F2(z)}),vec3(.085,.115,.06)),3.));vec3 w=p-vec3(0.,${F2(y-.10)},${F2(+z+.005)});float sa=atan(w.x,-w.y);vec2 sr=vec2(length(w.xy)-.105,w.z+.18*w.y*w.y);d=U(d,vec2(max(length(sr)-.026,abs(sa)-1.15),${k||3}.));}`;
  const CH=(y,c)=>`m.al=mix(m.al,${c||'vec3(1.,.36,.46)'},.62*S(.115,.03,length(vec2((abs(p.x)-.45)*.8,p.y-(${F2(y)}))))*step(0.,p.z));`;
  const EYE=(y,c)=>`if(id>2.5&&id<3.5){m.al=${c||'vec3(.10,.05,.07)'};m.ro=.12;vec2 g=vec2(abs(p.x)-.25,p.y-(${F2(y)}));g.x*=sign(p.x);float hl=S(.042,.030,length(g-vec2(-.025,.045)))+.8*S(.022,.014,length(g-vec2(.03,-.035)));m.al=mix(m.al,vec3(1.),min(hl,1.));m.em=min(hl,1.);}`;
  const D=[
    /* 0 糖豆：糖殼＋旋紋 */
    [`vec2 d=vec2(length(p)-.97,1.);${FACE(-.02,'.93')}return d;`,`float a=atan(p.y,p.x)+length(p.xy)*2.6;float s=S(-.12,.12,sin(a*3.));m.al=mix(C,vec3(1.,.93,.94),s*.85);m.ro=.10;m.ss=.35;${CH(-.12)}${EYE(-.02)}`,'#ff4668'],
    /* 1 藍莓：頂上的花萼、果霜 */
    [`float s=length(p)-.97;vec3 q=p-vec3(0.,.52,.72);q.yz=rot(-.62)*q.yz;float a=atan(q.y,q.x),r=length(q.xy);float cr=.24+.075*cos(a*5.);s=sx(s,-(length(q*vec3(1.,1.,1.4))-.20),.08);
      vec2 d=vec2(s,1.);d=U(d,vec2(max(abs(r-cr)-.035,abs(q.z-.02)-.085)*.6-.018,2.));${FACE(-.16,'.90')}return d;`,
     `float b=fb(p*3.4);m.al=mix(C*.62,mix(C,vec3(.62,.70,1.),.45),S(.30,.72,b+p.y*.18));m.ro=.42;m.ss=.2;if(id>1.5&&id<2.5){m.al=C*.42;m.ro=.6;}${CH(-.26,'vec3(1.,.45,.62)')}${EYE(-.16)}`,'#4a62e8'],
    /* 2 馬卡龍：上下殼、蕾絲邊、奶油 */
    [`float w=.035*sin(p.x*17.)*sin(p.z*17.+1.);vec3 q=vec3(p.x,abs(p.y),p.z);
      float sh=max(el(q-vec3(0.,.20,0.),vec3(.97,.72,.97)),-(q.y-.20));sh-=.02;float ft=max(length(q.xz)-.94-.022*sin(atan(p.x,p.z)*30.),abs(q.y-.215)-.05)*.6-.022+w*.12;
      vec2 d=vec2(sm(sh,ft,.05),1.);d=U(d,vec2(el(p,vec3(.955,.25,.955))+.012*sin(atan(p.x,p.z)*9.),2.));
      vec3 e=vec3(abs(p.x),p.y-.44,p.z);d=U(d,vec2(el(e-vec3(.25,0.,.90),vec3(.08,.105,.06)),3.));vec3 g=p-vec3(0.,.35,.945);float sa=atan(g.x,-g.y);d=U(d,vec2(max(length(vec2(length(g.xy)-.095,g.z))-.024,abs(sa)-1.15),3.));return d;`,
     `float pit=ns(p*26.);m.al=C*(.90+.18*fb(p*9.));m.ro=.55;m.ss=.25;if(abs(p.y)<.29&&id<1.5){m.al*=.92;n+=(vec3(ns(p*24.),ns(p*24.+9.),ns(p*24.+5.))-.5)*.7;}if(id>1.5&&id<2.5){m.al=vec3(1.,.94,.90);m.ro=.35;m.ss=.4;}${CH(.33)}${EYE(.44)}`,'#ff8fc4'],
    /* 3 巧克力豆餅乾 */
    [`float b=fb(p*2.6)*.16;float s=el(p,vec3(1.,1.,.42))-b*.35+.03;vec2 d=vec2(s,1.);
      for(int i=0;i<9;i++){float f=float(i),a=f*2.4+.5,r=.26+.66*sqrt(f/9.)*.92;vec2 o=vec2(cos(a),sin(a))*r;if(abs(o.x)<.42&&abs(o.y+.05)<.30)o.y+=o.y>-.05?.36:-.34;float z=.40*sqrt(max(0.,1.-dot(o,o)));vec3 q=p-vec3(o,z+.02);q.xy=rot(f)*q.xy;d=U(d,vec2(el(q,vec3(.125,.105,.085)),2.));}
      ${FACE(.02,'.41')}return d;`,
     `float g=fb(p*7.);float e=S(.62,1.,length(p.xy));m.al=mix(mix(C,vec3(.98,.80,.50),.35),C*.62,e)*(.78+.42*g);m.ro=.78;n+=(vec3(ns(p*15.),ns(p*15.+9.),ns(p*15.+4.))-.5)*.62;if(id>1.5&&id<2.5){m.al=vec3(.24,.11,.06);m.ro=.25;}${CH(-.08,'vec3(1.,.42,.36)')}${EYE(.02)}`,'#d8964a'],
    /* 4 甜甜圈 */
    [`float a=atan(p.y,p.x);float dn=ring(p*vec3(1.,1.,1.08),.62,.37);vec2 d=vec2(dn,2.);float ed=.055*sin(a*7.)+.035*sin(a*11.+1.);
      float gz=max(ring(p*vec3(1.,1.,1.08),.62,.405),-(p.z-.02-ed*1.6));gz=max(gz,abs(length(p.xy)-.62)-.335-ed*.7);d=U(d,vec2(gz*.8-.012,1.));
      for(int i=0;i<18;i++){float f=float(i),b=f*2.399+.3,r=.46+.32*h1(f+2.);vec3 q=p-vec3(cos(b)*r,sin(b)*r,.375+sqrt(max(0.,.145-(r-.62)*(r-.62)))*.0);float hh=sqrt(max(0.,.405*.405-(r-.62)*(r-.62)));q.z=p.z-hh/1.08-.012;q.xy=rot(f*1.7)*q.xy;d=U(d,vec2(cap(q,vec3(-.055,0.,0.),vec3(.055,0.,0.),.024,.024),10.+f));}return d;`,
     `if(id<1.5){m.al=C;m.ro=.30;m.ss=.35;}else if(id<2.5){float g=fb(p*6.);m.al=vec3(.86,.55,.25)*(.8+.4*g);m.al=mix(m.al,vec3(.98,.82,.55),S(.09,.0,abs(p.z))*.8);m.ro=.7;}else{float k=mod(id,5.);m.al=k<.9?vec3(1.):k<1.9?vec3(1.,.85,.25):k<2.9?vec3(.30,.80,1.):k<3.9?vec3(.50,.92,.42):vec3(1.,.42,.30);m.ro=.25;}`,'#ff69b4'],
    /* 5 橘子凍：透明果凍包著橘瓣 */
    [`float a=atan(p.y,p.x);float s=el(p,vec3(1.,1.,.62))+.012*cos(a*16.)*S(.75,1.,length(p.xy));vec2 d=vec2(s,1.);${FACE(.0,'.585')}return d;`,
     `vec2 q=p.xy*.97;float r=length(q),a=atan(q.y,q.x)/TAU*9.;float f=abs(fract(a)-.5),w=S(.5,.5-.055/max(r,.12),f);float seg=S(.80,.74,r)*S(.07,.13,r)*w;float fib=ns(vec3(a*7.,r*4.,1.));
      vec3 pulp=mix(vec3(1.,.46,.05),vec3(1.,.70,.20),fib)*(.9+.3*fib);m.al=mix(vec3(1.,.92,.68),pulp,seg);m.al=mix(m.al,vec3(1.,.50,.06),S(.85,.92,r));m.ro=.06;m.ss=.85;${CH(-.11,'vec3(1.,.25,.22)')}${EYE(.0)}`,'#ff9522'],
    /* 6 抹茶大福：抹茶粉＋淋鮮奶油 */
    [`float s=el(p,vec3(1.,.97,.95));vec2 d=vec2(s,1.);float a=atan(p.x,p.z);float dr=.36+.17*sin(a*5.+.6)+.09*sin(a*9.);float cr=max(el(p,vec3(1.005,1.0,1.)),-(p.y-dr));d=U(d,vec2(cr*.7-.012,2.));
      vec3 q=p-vec3(.12,.90,.36);d=U(d,vec2(el(q,vec3(.17,.16,.17)),4.));${FACE(-.08,'.915')}return d;`,
     `if(id<1.5){float g=ns(p*34.);m.al=mix(C,C*.70,fb(p*4.))*(.86+.3*g);m.ro=.95;m.ss=.15;n+=(vec3(g,ns(p*34.+7.),ns(p*34.+3.))-.5)*.45;}else if(id<2.5){m.al=vec3(1.,.96,.88);m.ro=.22;m.ss=.45;}else if(id>3.5){m.al=vec3(.70,.10,.14);m.ro=.1;}${CH(-.19)}${EYE(-.08)}`,'#7cbc4e'],
    /* 7 披薩 */
    [`float r=length(p.xy),a=atan(p.y,p.x);float cr=ring(p*vec3(1.,1.,1.1),.86,.14+.012*sin(a*9.)+.02*ns(p*4.));vec2 d=vec2(cr,2.);d=U(d,vec2(disc(p,.86,.075,.03)-.025*fb(p*4.),1.));
      for(int i=0;i<6;i++){float f=float(i),b=f/6.*TAU+.5;vec3 q=p-vec3(cos(b)*.56,sin(b)*.56,.095);if(i==1)q.y-=.06;d=U(d,vec2(disc(q,.165,.03,.02)+.02*S(.0,.16,.16-length(q.xy)),4.));}
      for(int i=0;i<7;i++){float f=float(i),b=f/7.*TAU+.05,rr=i<4?.33:.70;vec3 q=p-vec3(cos(b*1.3+1.)*rr,sin(b*1.3+1.)*rr+.03,.12);q.xy=rot(f*1.9)*q.xy;q.z-=q.x*q.x*1.6;d=U(d,vec2(el(q,vec3(.10,.05,.022)),5.));}
      ${FACE(.02,'.135')}return d;`,
     `if(id<1.5){float g=fb(p*5.);m.al=mix(vec3(1.,.80,.30),vec3(1.,.62,.16),S(.4,.65,g));m.al=mix(m.al,vec3(.80,.36,.10),S(.68,.80,fb(p*9.+3.)));m.ro=.5;m.ss=.25;}else if(id<2.5){float g=fb(p*6.);m.al=mix(vec3(.95,.70,.38),vec3(.60,.30,.10),S(.42,.72,g));m.ro=.75;}else if(id>3.5&&id<4.5){m.al=mix(vec3(.86,.18,.12),vec3(.98,.42,.28),S(.55,.8,ns(p*22.)));m.ro=.28;}else if(id>4.5){m.al=vec3(.20,.55,.18);m.ro=.4;}${CH(-.09,'vec3(1.,.36,.30)')}${EYE(.02)}`,'#ffc84a'],
    /* 8 莓果塔 */
    [`float r=length(p.xy),a=atan(p.y,p.x);float fl=.03*cos(a*22.);float cs=max(length(vec2(r-.88-fl*.5,(p.z+.02)*.75))-.13-fl*.3,-9.);vec2 d=vec2(cs*.8,2.);d=U(d,vec2(disc(p-vec3(0.,0.,-.02),.84,.09,.04),4.));
      for(int i=0;i<13;i++){float f=float(i),b=f/13.*TAU,q0=.66+.05*mod(f,2.);float rr=.155;d=U(d,vec2(length(p-vec3(cos(b)*q0,sin(b)*q0,.13))-rr,mod(f,3.)<.5?7.:6.));}
      for(int i=0;i<5;i++){float f=float(i),b=f/5.*TAU+.314;if(i==3||i==4)b+=.0;vec2 o=vec2(cos(b),sin(b))*.40;o.y=o.y*.9+.06;if(abs(o.x)<.1||o.y>.2||o.y<-.2)d=U(d,vec2(length(p-vec3(o,.10))-.15,mod(f,2.)<.5?6.:7.));}
      d=U(d,vec2(el(p-vec3(0.,.02,.08),vec3(.46,.36,.17)),1.));${FACE(.05,'.235')}return d;`,
     `if(id<1.5){m.al=vec3(1.,.93,.80);m.ro=.2;m.ss=.4;}else if(id<2.5){float g=fb(p*7.);m.al=mix(vec3(.93,.66,.34),vec3(.70,.40,.16),g);m.ro=.7;}else if(id>3.5&&id<4.5){m.al=vec3(1.,.90,.66);m.ro=.3;}else if(id>5.5&&id<6.5){m.al=mix(C,vec3(1.,.55,.5),.25*S(.75,.85,ns(p*30.)));m.ro=.10;m.ss=.45;}else if(id>6.5){m.al=vec3(.28,.24,.72);m.ro=.25;m.ss=.2;}${CH(-.05)}${EYE(.05)}`,'#e8284e'],
    /* 9 松露巧克力：淋醬紋＋金箔 */
    [`float s=length(p)-.94;float a=(p.x*.86+p.y*.5+.05*sin(p.y*7.))*8.;float rg=S(.80,.97,cos(a));float tp=S(-.2,.0,p.z);s-=rg*.045*tp;vec2 d=vec2(s*.8,rg>.35&&p.z>0.?2.:1.);${FACE(-.02,'.93','4')}return d;`,
     `if(id<1.5){m.al=C*(.85+.3*fb(p*5.));m.ro=.22;}else if(id<2.5){m.al=vec3(.66,.38,.20);m.ro=.2;}float gf=S(.70,.74,ns(p*8.+3.))*step(p.y,.75)*S(.30,.42,length(vec2(p.x,p.y+.05)));if(id<2.5&&gf>0.){m.al=mix(m.al,vec3(1.,.78,.30),gf);m.me=gf;m.ro=.25;}if(id>3.5)m.al=vec3(1.,.93,.85);${EYE(-.02,'vec3(1.,.95,.88)').replace(/hl=/,'hl=0.*')}${CH(-.12,'vec3(1.,.45,.40)')}`,'#5a2e1c'],
    /* 10 月亮蛋糕：月坑、奶油花邊 */
    [`float r=length(p.xy),a=atan(p.y,p.x);float s=el(p,vec3(.97,.97,.62));s=sx(s,-(length(p-vec3(-.52,.36,.62))-.20),.05);s=sx(s,-(length(p-vec3(.50,.48,.52))-.15),.05);s=sx(s,-(length(p-vec3(.56,-.46,.56))-.21),.05);s=sx(s,-(length(p-vec3(-.46,-.56,.55))-.14),.05);s=sx(s,-(length(p-vec3(.02,.64,.60))-.12),.04);
      vec2 d=vec2(s,1.);float b=(fract(a/TAU*18.)-.5)*TAU/18.;vec2 q=vec2(cos(b),sin(b))*r-vec2(.87,0.);d=U(d,vec2((length(vec3(q,p.z*.8-.24))-.15-.02*cos(atan(q.y,q.x)*6.+p.z*12.))*.8,2.));
      ${FACE(.0,'.60')}return d;`,
     `if(id<1.5){float g=fb(p*4.);m.al=mix(C,vec3(1.,.74,.28),S(.35,.70,g))*(.92+.2*ns(p*18.));m.ro=.55;m.ss=.4;${[[-.52,.36,.17],[.50,.46,.14],[.54,-.44,.18],[-.46,-.50,.13],[.02,.62,.11],[-.12,-.62,.07],[.68,.05,.07]].map(([x,y,r])=>`{vec2 o=p.xy-vec2(${F2(x)},${F2(y)});float l=length(o);m.al=mix(m.al,vec3(.90,.58,.16),.75*S(${F2(r)},${F2(r-.03)},l));m.al=mix(m.al,vec3(1.,.96,.70),.8*S(.03,.0,abs(l-${F2(r)}))*S(.05,-.05,dot(o,vec2(-.7,.7))));}`).join('')}}else if(id<2.5){m.al=vec3(1.,.97,.90);m.ro=.32;m.ss=.5;}${CH(-.12)}${EYE(.0)}`,'#ffdf80']];
  const PX=[96,112,128,144,168,190,210,240,272,300,340];
  const S=k=>SOLID.strip('swt'+k,D[k][0],D[k][1],1,PX[k],{C:D[k][2],light:'candy',flat:1,ext:1.1,k:k===4||k===8?.75:.85,edge:.60,sat:1.18});
  /* 固定方向的受光：左上亮、右下暗，加一塊窗光。圓形就好，甜點外形都接近圓 */
  let OV=null;const over=()=>{if(OV)return OV;OV=BAKE.can(256);const x=OV.getContext('2d');x.beginPath();x.arc(128,128,113,0,7);x.clip();
    let g=x.createRadialGradient(88,76,20,128,128,122);g.addColorStop(0,'#fff6e800');g.addColorStop(.45,'#30081c00');g.addColorStop(.78,'#30081c38');g.addColorStop(1,'#30081c98');x.fillStyle=g;x.fillRect(0,0,256,256);
    g=x.createRadialGradient(84,70,0,84,70,84);g.addColorStop(0,'#ffffff5c');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,256,256);
    x.save();x.translate(78,60);x.rotate(-.62);x.fillStyle='#ffffffc8';x.filter='none';x.beginPath();x.ellipse(0,0,23,9.5,0,0,7);x.fill();x.restore();x.fillStyle='#ffffffb0';x.beginPath();x.arc(50,92,5,0,7);x.fill();
    x.lineWidth=5;x.strokeStyle='#ffc8e455';x.beginPath();x.arc(128,128,111,.25,1.35);x.stroke();return OV};
  let MT=null;const matte=()=>{if(MT)return MT;MT=BAKE.can(256);const x=MT.getContext('2d');x.beginPath();x.arc(128,128,113,0,7);x.clip();let g=x.createRadialGradient(86,74,20,128,128,122);g.addColorStop(0,'#fff4dc50');g.addColorStop(.42,'#30081c00');g.addColorStop(.78,'#30081c40');g.addColorStop(1,'#30081ca0');x.fillStyle=g;x.fillRect(0,0,256,256);return MT};
  const DULL={3:1,6:1,7:1,8:1,4:1,2:1,10:1};
  function art(c,k,x,y,R,a,sq){if(!SOLID.on())return false;const im=S(k).at(0);if(!im)return false;const E=R*1.1;c.save();c.translate(x,y);if(sq)c.scale(1+sq*.15,1-sq*.15);c.save();if(a)c.rotate(a);c.drawImage(im,-E,-E,E*2,E*2);c.restore();c.drawImage(k===4?holed():DULL[k]?matte():over(),-E,-E,E*2,E*2);c.restore();return true}
  let HO=null;const holed=()=>{if(HO)return HO;HO=BAKE.can(256);const x=HO.getContext('2d');x.drawImage(matte(),0,0);x.globalCompositeOperation='destination-out';x.beginPath();x.arc(128,128,30,0,7);x.fill();return HO};
  /* 提早把後面幾級算好，第一次合成出來才不會頓 */
  const warm=mx=>{for(let k=0;k<=mx;k++)SOLID.need(S(k));SOLID.warm(5)};
  /* 場景：糖果店櫥窗。粉色條紋牆、層架上糊掉的甜點、木櫃檯 */
  const SCN2=`float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 scn(vec2 p){float y=p.y/H;vec3 w=mix(vec3(1.,.80,.86),vec3(.97,.66,.77),y);float st=S(.46,.54,abs(fract(p.x/44.)-.5)*2.);w=mix(w,w*vec3(.955,.90,.94),st);
  w*=.93+.10*fb(vec3(p*.03,2.));w+=vec3(1.,.93,.80)*.34*exp(-dot((p-vec2(110.,40.))/vec2(190.,240.),(p-vec2(110.,40.))/vec2(190.,240.)));
  for(int i=0;i<30;i++){float f=float(i);vec2 o=vec2(h1(f)*400.,h1(f+40.)*H);float R=10.+22.*h1(f+9.);float d=length(p-o);vec3 k=h1(f+3.)<.5?vec3(1.,.95,.80):vec3(1.,.72,.86);w+=k*(.085*S(R,R-2.5,d)+.07*S(3.,0.,abs(d-R+2.)));}
  float cy=H-52.;if(p.y>cy){vec2 q=vec2(p.x*.02,(p.y-cy)*.045);float g=wood(q*vec2(1.,1.6));vec3 b=mix(vec3(.55,.27,.24),vec3(.86,.52,.42),g);b*=1.25-.75*S(0.,60.,p.y-cy);b=mix(b,vec3(1.,.84,.74),S(4.,0.,abs(p.y-cy-2.))*.8);w=b;}else w*=1.-.30*S(40.,0.,cy-p.y)*.8;
  return w;}`;
  const bg=(c,H)=>{const s=SOLID.on()&&SOLID.scene('candy',H,SCN2);if(!s)return false;c.drawImage(s,0,0,400,H);return true};
  /* 玻璃罐：厚玻璃邊、罐口、底部奶油托盤 */
  function jarBack(c,L,R,top,bot,fl){const g=c.createLinearGradient(L,0,R,0);g.addColorStop(0,'#ffffff66');g.addColorStop(.06,'#ffffff18');g.addColorStop(.5,'#ffffff08');g.addColorStop(.94,'#ffffff18');g.addColorStop(1,'#ffffff58');
    c.save();c.beginPath();c.moveTo(L-5,top-26);for(let X=L;X<=R;X+=6)c.lineTo(X,fl(X)+2);c.lineTo(R+5,top-26);c.closePath();c.fillStyle='#8a2f5c22';c.fill();c.fillStyle=g;c.fill();c.restore()}
  function base(c,L,R,bot,fl){SOLID.shadow(c,(L+R)/2,bot+30,(R-L)*.56,16,.45);c.save();c.beginPath();c.moveTo(L-11,bot+24);c.lineTo(L-11,fl(L));for(let X=L;X<=R;X+=4)c.lineTo(X,fl(X));c.lineTo(R+11,fl(R));c.lineTo(R+11,bot+24);c.closePath();const g=c.createLinearGradient(0,bot-50,0,bot+26);g.addColorStop(0,'#ffe6ee');g.addColorStop(.55,'#ff9cc0');g.addColorStop(1,'#c85a8a');c.fillStyle=g;c.fill();c.clip();c.lineWidth=5;c.strokeStyle='#fffafc';c.beginPath();for(let X=L-10;X<=R+10;X+=4){const y=fl(clamp(X,L,R))+2;X===L-10?c.moveTo(X,y):c.lineTo(X,y)}c.stroke();c.restore();
    for(let X=L-10,i=0;X<R+8;X+=19,i++){const x=X+9.5,y=bot+23,q=c.createRadialGradient(x-3,y-5,1,x,y,12);q.addColorStop(0,'#fff');q.addColorStop(.6,'#fff0f5');q.addColorStop(1,'#e8a8c4');c.fillStyle=q;c.beginPath();c.arc(x,y,11,0,7);c.fill()}}
  function jarFront(c,L,R,top,fl){const bl=fl(L),br=fl(R);[[L-9,1,bl],[R+1,-1,br]].forEach(([x,s,b])=>{const g=c.createLinearGradient(x,0,x+8,0);const k=['#ffffffe8','#ffffff50','#ffd8ea40','#ffffffa8'];(s>0?k:k.slice().reverse()).forEach((q,i)=>g.addColorStop(i/3,q));c.fillStyle=g;c.beginPath();c.roundRect(x,top-26,8,b-top+30,4);c.fill()});
    const g=c.createLinearGradient(L+4,0,L+22,0);g.addColorStop(0,'#ffffff80');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.beginPath();c.roundRect(L+5,top+4,11,Math.max(10,bl-top-60),6);c.fill();c.fillStyle='#ffffff48';c.beginPath();c.roundRect(R-13,top+30,4,Math.max(10,(br-top)*.45),2);c.fill();
    const rg=c.createLinearGradient(0,top-34,0,top-20);rg.addColorStop(0,'#ffffffd8');rg.addColorStop(.4,'#ffd8e8a0');rg.addColorStop(1,'#c8709890');c.lineWidth=3;c.strokeStyle='#ffffffd0';[[L-5],[R+5]].forEach(([x])=>{c.fillStyle=rg;c.beginPath();c.roundRect(x-7,top-32,14,9,4.5);c.fill()})}
  return{art,warm,bg,jarBack,jarFront,base,S,D}})();
