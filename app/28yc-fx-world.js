/* ===== 遊戲中精緻畫面（二十一）：小物件的立體貼圖、六張立體場景（客廳、小鎮、海港、營地、雪村、夜市） =====
   圖畫類遊戲、卡牌圖示共用。物件形狀沿用 26f 的 OBJ，這裡只換上柔和描邊、鼓起和光影。 */
const WORLD=(()=>{
  const S=SOLID,on=()=>S.on(),mem=new Map();
  /* 小物件：依大小分三種畫質 */
  const ART=XK.OB.raw,sz=s=>s>70?230:s>34?150:88;
  const im=(nm,col,s)=>{const n=sz(s),k='ob|'+nm+col+n;return PUFF(k,n,c=>{c.translate(n/2,n/2);const z=n/125;c.scale(z,z);ART(c,nm,col,1)},{h:1.05,sp:.7})};
  const ob=(c,nm,x,y,s,col,rot,fl)=>{const q=im(nm,col,s*(c._z||1));c.save();c.translate(x,y);if(rot)c.rotate(rot);if(fl)c.scale(-1,1);c.imageSmoothingQuality='high';c.drawImage(q,-s*.625,-s*.625,s*1.25,s*1.25);c.restore()};
  /* 共用：畫面比例 → 立體座標。X(橫比例)、Y(直比例,深度)、Z(直比例,高度) */
  const PRE=(ax,ti)=>`uniform float SD;const float AX=${ax.toFixed(4)},SN=${Math.sin(ti).toFixed(4)},CS=${Math.cos(ti).toFixed(4)};
float X(float f){return (2.*f-1.)*AX;}float Y(float f,float z){return (1.-2.*f+z*SN)/CS;}float Z(float f,float y){return (y*CS-1.+2.*f)/SN;}
vec3 pal(float k,vec3 a,vec3 b,vec3 c,vec3 d){k=fract(k)*4.;return k<1.?a:k<2.?b:k<3.?c:d;}
/* 天空：q 是 0～1 的畫面位置 */
vec3 cloud(vec3 c,vec2 q,vec3 w){float n=fb(vec3(q*vec2(3.2,7.)+SD,2.)),m=fb(vec3((q+vec2(-.02,.03))*vec2(3.2,7.)+SD,2.));float k=S(.50,.64,n);return mix(c,w*(.90+clamp((n-m)*2.2,-.18,.22)),k*.92);}
float tri(vec2 p,float w,float h){return max(-p.y,dot(vec2(abs(p.x),p.y)-vec2(w,0.),normalize(vec2(h,w))));}
float crown(vec3 p,float r){float d=length(p)-r*.72;for(int i=0;i<6;i++){float f=float(i);d=sm(d,length(p-r*.52*vec3(sin(f*1.05+1.),.75*cos(f*2.1),cos(f*1.05+1.)))-r*.46,r*.12);}return d+r*.10*(ns(p/r*7.)-.5)+r*.05*(ns(p/r*17.)-.5);}
float fir(vec3 p,float h){float d=9.;for(int i=0;i<4;i++){float f=float(i);vec3 q=p-vec3(0.,h*(.20+f*.20),0.);float a=atan(q.x,q.z);float r=h*(.36-.075*f)*(1.+.13*cos(a*7.+f*2.));d=min(d,max(dot(vec2(length(q.xz)-r,q.y),vec2(.78,.62)),-q.y-.02*h));}return d*.8;}
`;
  const V=[
  /* 0 客廳 */{ti:.46,light:'studio',map:`float G=Y(.66,-1.1);vec2 o=vec2(p.z+1.1,0.);o=U(o,vec2(p.y-G,1.));o=U(o,vec2(bx(p-vec3(0.,G+.06,-1.08),vec3(AX+1.,.07,.05),.015),2.));
    float y0=Y(.44,-1.05),y1=Y(.07,-1.05),yc=(y0+y1)*.5,yh=(y1-y0)*.5;vec3 q=p-vec3(0.,yc,-1.06);float w=.28*AX;float fr=max(bx(q,vec3(w+.055,yh+.055,.07),.015),-bx(q,vec3(w,yh,.3),.0));fr=min(fr,min(bx(q,vec3(.018,yh,.045),.008),bx(q,vec3(w,.018,.045),.008)));fr=min(fr,bx(q-vec3(0.,-yh-.07,.06),vec3(w+.10,.025,.10),.012));o=U(o,vec2(fr,2.));o=U(o,vec2(bx(q,vec3(w,yh,.012),.0),3.));
    vec3 k=vec3(abs(p.x)-w-.03,p.y-yc+.03,p.z+.90);float cw=(.115+.055*S(-.2,.5,abs(k.y+.15))+.02*step(.0,k.y))*min(1.,AX*.72);k.z+=.026*sin(k.x*62.);o=U(o,vec2(bx(k,vec3(cw,yh+.13,.035),.03)*.7,4.));o=U(o,vec2(cap(p,vec3(-w-.24,y1+.12,-.88),vec3(w+.24,y1+.12,-.88),.020,.020),8.));
    for(int i=0;i<2;i++){float s=i==0?.18:.40;vec3 e=vec3(abs(p.x)-.69*AX,p.y-Y(s,-.86)+.025,p.z+.93);o=U(o,vec2(bx(e,vec3(.25*AX,.025,.17),.012),2.));o=U(o,vec2(min(bx(e-vec3(.17*AX,-.09,-.10),vec3(.016,.07,.06),.01),bx(e-vec3(-.17*AX,-.09,-.10),vec3(.016,.07,.06),.01)),8.));}
    float zs=-.62;vec3 s=p-vec3(0.,G,zs);float so=bx(s-vec3(0.,.30,-.14),vec3(.40*AX,.29,.11),.09);so=sm(so,bx(s-vec3(0.,.12,.05),vec3(.41*AX,.11,.26),.05),.03);so=min(so,bx(vec3(abs(s.x)-.42*AX,s.y-.18,s.z-.04),vec3(.065*AX+.02,.18,.27),.075));o=U(o,vec2(so,5.));vec3 cu=vec3(abs(s.x)-.185*AX,s.y-.27,s.z-.09);o=U(o,vec2(bx(cu,vec3(.178*AX,.065,.23),.055),6.));o=U(o,vec2(bx(cu-vec3(0.,.21,-.14),vec3(.17*AX,.17,.06),.06),6.));
    vec3 r=p-vec3(0.,G,Z(.88,G));o=U(o,vec2(max(length(r.xz*vec2(1.,.80*AX))-.76*AX,abs(r.y)-.022+.004*ns(p*60.))*.7,7.));return o;`,
   mat:`float G=Y(.66,-1.1);vec3 wl=pal(SD*.37,vec3(.36,.60,.62),vec3(.74,.50,.36),vec3(.50,.42,.66),vec3(.46,.60,.40));
    if(id<.5){vec2 q=p.xy*vec2(5.2,5.2);vec2 i=floor(q),f=fract(q)-.5;f.x+=mod(i.y,2.)*.5-.25;float st=S(.16,.12,length(f)*(1.+.35*cos(atan(f.y,f.x)*4.)));m=M(wl*(.86+.14*step(.5,fract(p.x*5.2)))+st*.10,.85,0.,.1,0.);if(p.y<G+.42){m.al=vec3(.93,.88,.78);float k=abs(fract(p.x*2.6)-.5);n=normalize(n+vec3(sign(fract(p.x*2.6)-.5)*S(.42,.45,k)*S(.49,.46,k)*.6,0.,0.));}if(abs(p.y-G-.43)<.018){m.al=vec3(.98,.94,.86);n.y+=(p.y-G-.43)*30.;}}
    else if(id<1.5){float x=p.x*4.2;float i=floor(x);float z=p.z*1.1+h1(i)*3.;float g=wood(vec2(z*1.4+i*3.,x*.9));m=M(mix(vec3(.34,.17,.085),vec3(.68,.40,.20),g)*(.84+.3*h1(i*3.+floor(z))),.28,0.,.0,.0);float k=min(abs(fract(x)-.5),9.);m.al*=mix(1.,.35,S(.475,.497,k))*mix(1.,.45,S(.49,.499,abs(fract(z)-.5)));}
    else if(id<2.5){m=M(mix(vec3(.38,.20,.10),vec3(.74,.46,.25),wood(vec2(p.x*1.5,p.y*3.+p.z*2.))),.42,0.,.1,0.);if(p.y<G+.2)m.al=vec3(.95,.90,.82);}
    else if(id<3.5){float y0=Y(.44,-1.05),y1=Y(.07,-1.05);vec2 q=vec2(p.x/(.56*AX)+.5,(p.y-y0)/(y1-y0));vec3 c=mix(vec3(.80,.93,1.),vec3(.24,.55,.95),q.y);c=cloud(c,q*vec2(.5,.5),vec3(1.));float h=.26+.10*sin(q.x*5.+SD)+.03*sin(q.x*17.);c=mix(c,mix(vec3(.18,.44,.20),vec3(.56,.76,.32),clamp((q.y)/h,0.,1.)*.8+.3*ns(vec3(q*30.,1.))),S(.01,-.01,q.y-h));h=.12+.06*sin(q.x*7.+2.+SD);c=mix(c,vec3(.14,.36,.18)*(.8+.5*ns(vec3(q*50.,3.))),S(.01,-.01,q.y-h));m=M(c*1.05,.04,0.,0.,1.);}
    else if(id<4.5){vec3 k=pal(SD*.61,vec3(.82,.20,.24),vec3(.95,.72,.30),vec3(.26,.44,.74),vec3(.90,.88,.80));m=M(k*(.92+.10*ns(p*70.)),.8,0.,.5,0.);if(p.y<Y(.44,-1.)+.02&&p.y>Y(.44,-1.)-.03)m.al*=.6;}
    else if(id<6.5){vec3 k=pal(SD*.23,vec3(.90,.42,.26),vec3(.26,.56,.62),vec3(.86,.62,.24),vec3(.54,.38,.66));m=M(k*(id<5.5?.86:1.08)*(.88+.22*ns(p*95.)),.85,0.,.35,.02);}
    else if(id<7.5){vec3 r=p-vec3(0.,G,Z(.88,G));float k=length(r.xz*vec2(1.,.80*AX))/(.76*AX);vec3 a=vec3(.16,.40,.48),b=vec3(.96,.84,.60);float w=step(.88,k)+step(.62,k)*step(k,.70);float an=atan(r.z*.8*AX,r.x);w+=step(.70,k)*step(k,.88)*step(.15,sin(an*16.));w+=step(k,.40)*step(0.,cos(an*8.)*.12+.26-k);m=M(mix(a,b,clamp(w,0.,1.))*(.82+.34*ns(p*vec3(90.,90.,90.))),.95,0.,.2,0.);}
    else m=M(vec3(.95,.70,.28),.25,.85,0.,0.);`},
  /* 1 小鎮 */{ti:.42,light:'day',steps:120,k:.62,map:`float G=Y(.60,-1.3);vec2 o=vec2(p.z+1.75,0.);float hl=min(el(p-vec3(-.55*AX,G-.1,-1.62),vec3(.95*AX,.62,.10)),el(p-vec3(.70*AX,G-.1,-1.60),vec3(.85*AX,.46,.10)));o=U(o,vec2(hl+.03*ns(p*9.),1.));vec2 st=p.xz*5.4;o=U(o,vec2(p.y-G+.010*S(.30,.48,length(fract(st+vec2(mod(floor(st.y),2.)*.5,0.))-.5)),2.));
    float cw=AX/3.;float i=clamp(floor(p.x/cw),-3.,2.);float r=h1(i+SD*7.);vec3 q=p-vec3((i+.5)*cw,G,-1.02);float h=.24+.17*r,w=cw*.455;float bd=bx(q-vec3(0.,h,0.),vec3(w,h,.15),.012);
    vec3 e=q-vec3(0.,h*2.,0.);float sl=.62+.5*h1(i*3.+SD);float rf=max(abs(e.z)-.20,max(dot(vec2(abs(e.x),e.y)-vec2(w+.045,0.),normalize(vec2(sl,1.))),-e.y-.02));rf+=.010*abs(fract(e.y*13.)-.5);o=U(o,vec2(bd,3.));o=U(o,vec2(rf,4.));o=U(o,vec2(bx(e-vec3(w*.5,.17,-.04),vec3(.035,.13,.04),.008),5.));
    vec2 k=vec2(abs(q.x)-w*.48,q.y);for(int j=0;j<2;j++){float wy=j==0?.20:.44;if(wy<h*2.-.06){vec3 v=vec3(k.x,k.y-wy,q.z-.155);o=U(o,vec2(max(bx(v,vec3(.052,.066,.018),.008),-bx(v,vec3(.039,.052,.1),.004)),6.));o=U(o,vec2(bx(v-vec3(0.,-.080,.03),vec3(.062,.017,.03),.008),7.));o=U(o,vec2(length(v-vec3(clamp(floor(v.x/.026+.5),-2.,2.)*.026,-.055,.035))-.019,8.));}}
    o=U(o,vec2(bx(q-vec3(0.,.085,.15),vec3(.042,.085,.022),.012),9.));
    for(int j=0;j<2;j++){float s=j==0?-1.:1.;vec3 c=p-vec3(s*.90*AX,G,Z(j==0?.72:.74,G));o=U(o,vec2(cap(c,vec3(0.),vec3(0.,.30,0.),.035,.022),10.));if(c.y>.15)o=U(o,vec2(crown(c-vec3(0.,.44,0.),.24),11.));}
    vec3 f=p-vec3(0.,G,Z(.80,G));float R=.235*AX;float b=max(abs(length(f.xz*vec2(1.,.9))-R)-.028,abs(f.y-.045)-.05);b=min(b,max(length(f.xz)-.035,abs(f.y-.14)-.14));b=min(b,max(abs(length(vec3(f.x,f.y-.36,f.z))-.135)-.012,f.y-.31));o=U(o,vec2(b-.008,12.));o=U(o,vec2(max(length(f.xz*vec2(1.,.9))-R,abs(f.y-.055)-.004-.003*sin(length(f.xz)*70.)),13.));
    float a=atan(f.z,f.x);float an=(floor(a/1.0472)+.5)*1.0472;vec2 u=vec2(dot(f.xz,vec2(cos(an),sin(an))),f.y-.30);float ju=u.x/.17;o=U(o,vec2((abs(u.y-(.13-ju*ju*.36+ju*.06))-.008+max(0.,abs(dot(f.xz,vec2(-sin(an),cos(an))))-.010)*1.+max(0.,-u.x)+max(0.,u.x-.17)*3.)*.35,14.));return o;`,
   mat:`float G=Y(.60,-1.3);float cw=AX/3.;float i=clamp(floor(p.x/cw),-3.,2.);
    if(id<.5){vec2 q=vec2(p.x/AX*.5+.5,1.-(1.-(p.y*CS-p.z*SN))*.5);vec3 c=mix(vec3(.86,.95,1.),vec3(.20,.52,.95),S(.35,1.,q.y));c=cloud(c,q*vec2(.8,.6),vec3(1.03));m=M(c,.9,0.,0.,1.);}
    else if(id<1.5){float b=ns(p*28.);m=M(mix(vec3(.22,.50,.26),vec3(.52,.74,.34),S(-.1,.4,p.y-G)*.7+b*.5),.9,0.,.3,0.);}
    else if(id<2.5){vec2 st=p.xz*5.4;st.x+=mod(floor(st.y),2.)*.5;float r=h1(dot(floor(st),vec2(3.1,7.7)));float d=length(fract(st)-.5);m=M(mix(vec3(.60,.50,.40),vec3(.92,.82,.66),r*.7+.4*fb(p*9.))*mix(1.,.55,S(.38,.52,d)),.75,0.,.05,0.);}
    else if(id<3.5){vec3 k=pal(h1(i*2.+SD*3.),vec3(.98,.84,.60),vec3(.92,.58,.48),vec3(.62,.80,.92),vec3(.98,.95,.86));m=M(k*(.90+.16*fb(p*8.)),.85,0.,.1,0.);float q=p.y-G;vec2 b=vec2(p.x*12.+mod(floor(q*20.),2.)*.5,q*20.);if(h1(floor(b.x)*3.+floor(b.y)*7.+i)>.86&&max(abs(fract(b.x)-.5),abs(fract(b.y)-.5))<.40)m.al*=.78;if(q<.05)m.al=vec3(.55,.52,.52);float lx=abs(p.x-(i+.5)*cw)-cw*.455*.48;for(int j=0;j<2;j++){float wy=j==0?.20:.44;vec2 g=vec2(lx,q-wy);if(max(abs(g.x)-.041,abs(g.y)-.054)<0.&&n.z>.5){m=M(mix(vec3(.14,.30,.46),vec3(.55,.80,.94),S(-.05,.06,g.y+g.x*.7)),.05,0.,0.,.15);if(min(abs(g.x),abs(g.y))<.005)m=M(vec3(1.,.98,.92),.5,0.,0.,0.);}}}
    else if(id<4.5){vec3 k=pal(h1(i*5.+SD*2.),vec3(.80,.26,.18),vec3(.22,.42,.66),vec3(.52,.30,.60),vec3(.86,.50,.18));float y=p.y*13.;float r=h1(floor(y)*3.+floor(p.x*16.+mod(floor(y),2.)*.5)*7.);m=M(k*(.74+.42*r),.6,0.,.1,0.);if(n.z>.8)m.al=mix(vec3(.98,.93,.84),k*.7,step(.5,0.));}
    else if(id<5.5)m=M(vec3(.70,.36,.28)*(.8+.4*step(.5,fract(p.y*22.))),.8,0.,0.,0.);
    else if(id<6.5)m=M(vec3(1.,.98,.92),.5,0.,.1,0.);else if(id<7.5)m=M(vec3(.62,.34,.18),.7,0.,.1,0.);
    else if(id<8.5)m=M(pal(h1(floor(p.x*38.)),vec3(1.,.30,.42),vec3(1.,.82,.20),vec3(1.,.55,.80),vec3(.98,.96,1.)),.6,0.,.5,.12);
    else if(id<9.5){m=M(pal(h1(i*9.+SD),vec3(.20,.42,.40),vec3(.46,.22,.16),vec3(.24,.32,.56),vec3(.60,.38,.16)),.4,0.,.1,0.);}
    else if(id<10.5)m=M(vec3(.46,.28,.16)*(.7+.6*ns(p*vec3(40.,8.,40.))),.9,0.,0.,0.);
    else if(id<11.5)m=M(mix(vec3(.13,.40,.16),vec3(.56,.80,.26),ns(p*22.)*.6+S(-.1,.8,n.y)*.45),.75,0.,.55,.02);
    else if(id<12.5)m=M(mix(vec3(.66,.66,.72),vec3(.92,.90,.88),fb(p*12.)),.55,0.,.05,0.);
    else if(id<13.5)m=M(vec3(.16,.62,.86),.05,0.,.3,.12);else m=M(vec3(.80,.95,1.),.05,0.,.5,.55);
    if(id>2.5&&id<4.5){float q=p.y-G;}`},
  /* 2 海港 */{ti:.40,light:'tavern',steps:120,k:.7,map:`float G=Y(.42,-1.5);float wv=.012*sin(p.x*17.+sin(p.z*9.)*1.6)+.016*sin(p.z*21.+p.x*5.);vec2 o=vec2(p.z+1.52,0.);o=U(o,vec2((p.y-G-wv)*.8,1.));
    /* 燈塔 */vec3 q=p-vec3(X(.09),G,-1.30);o=U(o,vec2(el(q-vec3(.02,-.02,0.),vec3(.26,.10,.16))+.05*(ns(p*9.)-.5),2.));float hh=1.-.42*q.y;o=U(o,vec2(max(length(q.xz)-.105*clamp(1.-.42*q.y,.4,1.2),abs(q.y-.36)-.36),3.));o=U(o,vec2(max(length(q.xz)-.100,abs(q.y-.735)-.016),4.));o=U(o,vec2(max(length(q.xz)-.052,abs(q.y-.80)-.055),5.));o=U(o,vec2(max(dot(vec2(length(q.xz)-.085,q.y-.855),normalize(vec2(.10,.085))),.85-q.y),4.));
    /* 兩艘帆船 */for(int j=0;j<2;j++){float s=j==0?.84*AX/1.5:1.12*AX/1.5;s=max(s,.62);vec3 b=(p-vec3(X(j==0?.36:.74),G+.015,Z(j==0?.525:.60,G)))/s;b.xy=rot(j==0?.03:-.03)*b.xy;float hw=.115*sqrt(max(.02,1.-pow(abs(b.x+.02)/.33,2.6)));float hu=max(max(abs(b.z)-hw,abs(b.x)-.33+.10*(.10-b.y)),max(b.y-.105-.09*b.x*b.x*3.,-b.y-.06));o=U(o,vec2(hu*s*.6,6.+float(j)));o=U(o,vec2((abs(max(abs(b.z)-hw,abs(b.x)-.33)+.004)-.012+max(0.,abs(b.y-.115-.27*b.x*b.x)-.012))*s*.6,8.));o=U(o,vec2(cap(b,vec3(.0,.06,0.),vec3(.0,.80,0.),.013,.008)*s,9.));
      vec3 v=b-vec3(0.,0.,.05*sin((b.y-.1)*4.));float t1=max(max(b.x-.0+.025,-b.x-.30*(1.-(b.y-.17)/.58)),max(.17-b.y,b.y-.75));float t2=max(max(.025-b.x,b.x-.27*(1.-(b.y-.17)/.50)),max(.17-b.y,b.y-.67));o=U(o,vec2(max(t1,abs(v.z)-.007)*s*.6,10.));o=U(o,vec2(max(t2,abs(v.z)-.007)*s*.6,11.+float(j)));}
    /* 碼頭 */float D=G+.13,z0=Z(.715,D);float pl=fract(p.z*6.);o=U(o,vec2(max(max(p.y-D+.012*S(.42,.5,abs(pl-.5)),z0-p.z),D-.06-p.y),13.));float px=clamp(floor(p.x/(AX*.44)+.5),-2.,2.)*AX*.44;vec3 k=p-vec3(px,D,z0+.05);o=U(o,vec2(max(length(k.xz)-.040,abs(k.y+.02)-.17)-.008,14.));float hx=(fract(p.x/(AX*.44)+.0)-.5)*2.;o=U(o,vec2(length(vec2(p.y-D-.115+.10*(1.-hx*hx),p.z-z0-.05))-.013,15.));o=U(o,vec2(ring((k-vec3(0.,.09,0.)).xzy,.044,.014),15.));return o;`,
   mat:`float G=Y(.42,-1.5);vec2 s=vec2(p.x/AX*.5+.5,1.-(1.-(p.y*CS-p.z*SN))*.5);
    if(id<.5){float d=length((s-vec2(.70,.66))*vec2(AX,1.));vec3 c=mix(vec3(1.,.80,.50),vec3(.40,.38,.68),S(.58,1.02,s.y));c=mix(c,vec3(1.,.52,.36),S(.80,.58,s.y)*.45);c=cloud(c,s*vec2(.9,1.1),mix(vec3(1.,.66,.52),vec3(1.,.90,.76),s.y));c+=vec3(1.,.72,.34)*exp(-d*7.)*.75;c=mix(c,vec3(1.,.97,.80),S(.078,.070,d));m=M(c,.9,0.,0.,1.);}
    else if(id<1.5){float e=fb(vec3(p.x*7.,p.z*20.,1.))-fb(vec3(p.x*7.+.1,p.z*20.+.4,1.));n=normalize(n+vec3(e*.8,0.,e*1.6));float g=exp(-abs(s.x-.70)*AX*5.)*S(.35,.75,ns(vec3(p.x*20.,p.z*48.,2.)));vec3 c=mix(vec3(.05,.30,.44),vec3(.96,.56,.42),S(.36,.60,s.y));m=M(c+vec3(1.,.72,.38)*g*.9,.10,0.,.2,.35+.5*g);}
    else if(id<2.5)m=M(vec3(.44,.36,.36)*(.7+.6*fb(p*14.)),.85,0.,0.,0.);
    else if(id<3.5){float k=step(.5,fract((p.y-G)*3.4+.1));m=M(mix(vec3(1.,.96,.88),vec3(.86,.16,.13),k),.45,0.,.1,0.);}
    else if(id<4.5)m=M(vec3(.80,.18,.16),.35,.1,.0,0.);else if(id<5.5)m=M(vec3(1.,.88,.46),.1,0.,0.,1.4);
    else if(id<7.5){vec3 k=id<6.5?vec3(.78,.20,.15):vec3(.14,.36,.64);m=M(k*(.80+.3*wood(vec2(p.x*2.,p.y*3.))),.35,0.,.1,0.);if(abs(p.y-G-.055)<.012)m.al=vec3(1.,.95,.84);}
    else if(id<8.5)m=M(vec3(.66,.42,.22),.4,0.,.1,0.);else if(id<9.5)m=M(vec3(.50,.32,.18),.5,0.,0.,0.);
    else if(id<12.5){vec3 k=id<10.5?vec3(1.,.96,.88):id<11.5?vec3(.96,.46,.34):vec3(.42,.66,.88);m=M(k*(.92+.10*step(.5,fract(p.y*9.))),.8,0.,.8,.08);}
    else if(id<13.5){float i=floor(p.z*6.);m=M(mix(vec3(.34,.20,.12),vec3(.74,.49,.29),wood(vec2(p.x*1.4+i*3.7,p.z*5.)))*(.80+.36*h1(i)),.62,0.,.0,0.);float nx=fract(p.x/(AX*.44)+.5)-.5;if(length(vec2(nx*AX*.44-.05,(fract(p.z*6.)-.5)/6.))<.011)m=M(vec3(.20,.17,.18),.4,.8,0.,0.);}
    else if(id<14.5)m=M(vec3(.44,.27,.16)*(.7+.6*ns(p*vec3(30.,6.,30.))),.8,0.,0.,0.);else m=M(vec3(.93,.82,.58)*(.76+.4*step(.0,sin((p.x+p.y*1.5)*110.))),.9,0.,.2,0.);`},
  /* 3 森林營地 */{ti:.44,light:'night',steps:120,k:.7,map:`float G=Y(.58,-1.35);vec2 o=vec2(p.z+1.75,0.);o=U(o,vec2(p.y-G-.025*fb(vec3(p.xz*3.,1.))-.012*ns(p*30.),1.));
    for(int j=0;j<2;j++){float w=j==0?.27:.36;float z=j==0?-1.55:-1.22;float i=floor(p.x/w+float(j)*.5);vec3 q=p-vec3((i+.5-float(j)*.5)*w,G-.02,z+.08*h1(i+3.));float h=(j==0?.62:.74)*(.72+.5*h1(i*3.+float(j)*7.+SD));o=U(o,vec2(fir(q,h),2.));o=U(o,vec2(cap(q,vec3(0.),vec3(0.,h*.3,0.),.022,.02),3.));}
    vec3 q=p-vec3(X(.25),G,Z(.70,G));q.xz=rot(-.42)*q.xz;float s=.36*max(.75,AX/1.5);float tn=max(tri(q.xy+vec2(0.,.0),s,s*1.12),abs(q.z)-s*.95);tn=max(tn,-max(tri(q.xy-vec2(0.,-.02),s*.42,s*.98),abs(q.z-s)-s*.55));o=U(o,vec2(tn-.012,4.));o=U(o,vec2(cap(q,vec3(0.,s*1.12+.01,-s*.98),vec3(0.,s*1.12+.01,s*1.02),.014,.014),3.));
    vec3 f=p-vec3(X(.68),G+.02,Z(.79,G));float a=atan(f.z,f.x);float an=(floor(a/.6981+.5))*.6981;vec2 r=vec2(cos(an),sin(an))*.185;o=U(o,vec2(el(f-vec3(r.x,.0,r.y),vec3(.055,.048,.055))+.012*ns(p*20.),5.));for(int j=0;j<3;j++){float e=float(j)*1.047+.4;vec3 d=vec3(cos(e),0.,sin(e))*.14;o=U(o,vec2(cap(f,-d+vec3(0.,.02,0.),d*.35+vec3(0.,.14,0.),.026,.022),3.));}
    vec3 h=f-vec3(0.,.17,0.);float fl=9.;for(int j=0;j<3;j++){float e=float(j)*2.1;vec3 k=h-vec3(.045*sin(e),float(j==0?0:-1)*.05,.045*cos(e));k.x+=.03*sin(k.y*16.+e);fl=min(fl,el(k,vec3(.062,j==0?.20:.13,.062)*(1.-.5*S(-.05,.2,k.y))));}o=U(o,vec2(fl*.6,6.));
    vec3 b=p-vec3(X(.50),G+.045,Z(.76,G));o=U(o,vec2(cap(b,vec3(-.10,0.,.05),vec3(.10,0.,-.05),.055,.055),7.));return o;`,
   mat:`float G=Y(.58,-1.35);vec2 s=vec2(p.x/AX*.5+.5,1.-(1.-(p.y*CS-p.z*SN))*.5);vec3 fp=vec3(X(.68),G+.16,Z(.79,G));vec3 fv=fp-p;float fd=length(fv);float fg=(.25+.75*max(0.,dot(n,fv/fd)))/(1.+fd*fd*9.);
    if(id<.5){vec3 c=mix(vec3(.26,.34,.62),vec3(.045,.06,.20),S(.45,1.,s.y));vec2 q=s*vec2(AX,1.)*42.;vec2 i=floor(q);vec2 e=h2(i+SD);float k=length(fract(q)-.15-.7*e);c+=vec3(.9,.94,1.)*S(.10,.0,k)*step(.62,h1(dot(i,vec2(3.,7.))))*(.4+.6*e.x);c+=vec3(.20,.18,.34)*S(.45,.7,fb(vec3(s*vec2(2.4,5.)+vec2(s.y*2.,0.),3.)))*.8;vec2 mq=(s-vec2(.15,.86))*vec2(AX,1.);float d=length(mq);c+=vec3(.55,.62,.85)*exp(-d*9.)*.7;float mo=S(.080,.074,d);c=mix(c,vec3(1.,.97,.84)*(.86+.2*fb(vec3(s*24.,1.))),mo*S(.050,.066,length(mq-vec2(.035,.018))+.0));m=M(c,.9,0.,0.,1.);}
    else if(id<1.5){float b=ns(vec3(p.x*30.,1.,p.z*9.))*.6+ns(vec3(p.x*70.,1.,p.z*24.))*.4;m=M(mix(vec3(.05,.17,.13),vec3(.17,.40,.22),b*.7+.4*fb(p*4.)),.9,0.,.2,0.);}
    else if(id<2.5)m=M(mix(vec3(.04,.18,.18),vec3(.12,.40,.30),ns(p*34.)*.6+S(-.2,.8,n.y)*.4),.85,0.,.3,0.);
    else if(id<3.5)m=M(vec3(.36,.21,.13)*(.7+.6*ns(p*vec3(22.,40.,22.))),.85,0.,0.,0.);
    else if(id<4.5){vec3 q=p-vec3(X(.25),G,Z(.70,G));q.xz=rot(-.42)*q.xz;vec3 k=pal(SD*.4,vec3(.96,.54,.16),vec3(.86,.28,.24),vec3(.22,.62,.60),vec3(.86,.72,.26));m=M(k*(.90+.12*ns(p*60.)),.7,0.,.6,.08);if(abs(q.x)<.05)m.al*=1.25;float s2=.36*max(.75,AX/1.5);if(q.z<s2*.8&&q.z>0.&&tri(q.xy,s2*.46,s2*1.0)<.0){m.al=vec3(1.,.72,.32);m.em=.5;}if(q.y<.03)m.al*=.6;}
    else if(id<5.5)m=M(vec3(.42,.40,.46)*(.7+.6*fb(p*16.)),.8,0.,0.,0.);
    else if(id<6.5){float y=(p.y-G)/.42;m=M(mix(vec3(1.,.93,.52),vec3(1.,.34,.05),S(.15,.85,y)),.5,0.,0.,1.5);}
    else m=M(mix(vec3(.40,.24,.14),vec3(.78,.56,.34),S(.9,.96,abs(n.x))*(.6+.4*sin(length(p.yz-vec2(G+.045,Z(.76,G)))*190.))),.8,0.,0.,0.);
    if(id>.5&&(id<5.8||id>6.5)){m.al+=m.al*vec3(5.4,2.5,.75)*fg;m.em=max(m.em,fg*.55);}`},
  /* 4 雪村 */{ti:.42,light:'day',steps:120,k:.68,map:`float G=Y(.555,-1.35);vec2 o=vec2(p.z+1.80,0.);float mt=9.;for(int j=0;j<3;j++){float f=float(j);vec3 q=p-vec3(X(.18+f*.34),G-.05,-1.62);float h=.70+.16*sin(f*2.+SD);mt=min(mt,max(dot(vec2(length(q.xz*vec2(1.,2.2)),q.y-h),normalize(vec2(h,.52*AX))),-q.y));}mt-=.10*(fb(p*4.5+3.)-.5);o=U(o,vec2(mt*.7,1.));
    float gh=.05*fb(vec3(p.xz*2.2,SD))+.07*exp(-pow(p.z+.55,2.)*6.)*sin(p.x*2.6+1.);o=U(o,vec2((p.y-G-gh)*.85,2.));
    float i=clamp(floor(p.x/(AX*.64)+.5),-1.,1.);vec3 q=p-vec3(i*AX*.64,G+.02,-1.0+.10*abs(i));float w=.20*AX,h=.155;o=U(o,vec2(bx(q-vec3(0.,h,0.),vec3(w,h,.17),.01)+.008*abs(sin(q.y*62.)),3.));vec3 e=q-vec3(0.,h*2.,0.);float sl=1.05;float rf=max(abs(e.z)-.235,max(dot(vec2(abs(e.x),e.y)-vec2(w+.07,-.02),normalize(vec2(sl,1.))),-dot(vec2(abs(e.x),e.y)-vec2(w-.02,-.02),normalize(vec2(sl,1.)))));o=U(o,vec2(rf,4.));vec3 sn=e-vec3(0.,.045,0.);float r2=max(abs(sn.z)-.24,max(dot(vec2(abs(sn.x),sn.y)-vec2(w+.055,-.02),normalize(vec2(sl,1.))),-dot(vec2(abs(sn.x),sn.y)-vec2(w-.01,-.02),normalize(vec2(sl,1.)))))-.022-.02*ns(p*8.);o=U(o,vec2(r2*.8,2.));o=U(o,vec2(max(tri(e.xy,w,w*1.05-.02),abs(e.z)-.155),3.));
    o=U(o,vec2(bx(e-vec3(w*.55,.24,-.02),vec3(.042,.18,.042),.008),5.));o=U(o,vec2(bx(e-vec3(w*.55,.43,-.02),vec3(.055,.022,.055),.018),2.));vec3 v=vec3(abs(q.x)-w*.56,q.y-.17,q.z-.172);o=U(o,vec2(max(bx(v,vec3(.066,.066,.02),.008),-bx(v,vec3(.050,.050,.1),.004)),6.));o=U(o,vec2(bx(v,vec3(.052,.052,.006),.0),7.));o=U(o,vec2(bx(q-vec3(0.,.11,.17),vec3(.052,.11,.02),.01),8.));
    for(int j=0;j<3;j++){float f=float(j);float s=mod(f+floor(SD),2.)*.012;vec3 t0=p-vec3(X(.03+f*.31+step(1.5,f)*.32),G-.0,Z(.725+s,G));float hh=.46+.06*sin(f*3.);float fd=fir(t0,hh);o=U(o,vec2(fd,9.));o=U(o,vec2(cap(t0,vec3(0.),vec3(0.,.12,0.),.024,.02),8.));}return o;`,
   mat:`float G=Y(.555,-1.35);vec2 s=vec2(p.x/AX*.5+.5,1.-(1.-(p.y*CS-p.z*SN))*.5);
    if(id<.5){vec3 c=mix(vec3(.90,.95,1.),vec3(.36,.62,.92),S(.42,1.,s.y));c=mix(c,vec3(1.,.86,.80),S(.75,.45,s.y)*.5);c=cloud(c,s*vec2(.8,.7),vec3(1.02));m=M(c,.9,0.,0.,1.);}
    else if(id<1.5){float k=S(.30,.50,n.y+.30*fb(p*7.)+S(-.1,.6,p.y-G)*.34-.22);m=M(mix(vec3(.38,.46,.62),vec3(.80,.86,.96),k),.7,0.,.1,0.);m.al=mix(m.al,vec3(.60,.76,.96),.25);}
    else if(id<2.5){float b=fb(p*vec3(5.,9.,5.));m=M(mix(vec3(.50,.62,.84),vec3(.80,.86,.95),S(.25,.75,b)*.6+S(.3,1.,n.y)*.4),.75,0.,.22,0.);n=normalize(n+.35*(vec3(ns(p*9.),ns(p*9.+4.),ns(p*9.+8.))-.5));m.al+=.30*step(.988,hs(floor(p*70.)));}
    else if(id<3.5)m=M(mix(vec3(.42,.23,.12),vec3(.76,.48,.27),wood(vec2(p.x*2.,p.y*4.))),.7,0.,0.,0.);
    else if(id<4.5)m=M(vec3(.48,.20,.15),.7,0.,0.,0.);else if(id<5.5)m=M(mix(vec3(.50,.44,.46),vec3(.74,.66,.64),hs(floor(p*vec3(24.,30.,24.)))),.8,0.,0.,0.);
    else if(id<6.5)m=M(vec3(.97,.93,.86),.5,0.,.1,0.);else if(id<7.5)m=M(vec3(1.,.78,.36)*(.85+.3*ns(p*20.)),.2,0.,0.,1.15);
    else if(id<8.5)m=M(vec3(.40,.24,.15)*(.8+.4*step(.5,fract(p.x*30.))),.7,0.,0.,0.);
    else{float k=S(.10,.42,n.y+.35*(ns(p*20.)-.5));m=M(mix(vec3(.08,.32,.26)*(.8+.5*ns(p*40.)),vec3(.80,.87,.97),k),.7,0.,.2,0.);}`},
  /* 5 夜市 */{ti:.40,light:'tavern',steps:120,k:.7,map:`float G=Y(.62,-1.25);vec2 o=vec2(p.z+1.75,0.);float w=AX/4.;float i=floor(p.x/w);vec3 q=p-vec3((i+.5)*w,G,-1.55);float h=.30+.30*h1(i*3.+SD);o=U(o,vec2(bx(q-vec3(0.,h,0.),vec3(w*.47,h,.10),.01),1.));o=U(o,vec2(max(max(abs(q.z)-.16,-(q.y-h*2.)),dot(vec2(abs(q.x)-w*.56-.5*max(0.,.06-q.y+h*2.),q.y-h*2.),normalize(vec2(.55,1.)))),2.));
    o=U(o,vec2(p.y-G,3.));
    float cw=AX*.66;float k=clamp(floor(p.x/cw+.5),-1.,1.);vec3 s=p-vec3(k*cw,G,-.86);float sw=.29*AX;float ct=Y(.60,-.70)-G;o=U(o,vec2(bx(s-vec3(0.,ct*.5,0.),vec3(sw,ct*.5,.20),.012),4.));o=U(o,vec2(bx(s-vec3(0.,ct-.012,.01),vec3(sw+.02,.018,.225),.008),5.));o=U(o,vec2(cap(vec3(abs(s.x),s.yz),vec3(sw-.02,0.,.17),vec3(sw-.02,ct+.40,.17),.016,.016),5.));
    vec3 a=s-vec3(0.,ct+.50,.08);a.yz=rot(-.42)*a.yz;float sc=.030*abs(sin(s.x/sw*3.1416*3.));float aw=bx(a,vec3(sw+.03,.014,.25),.01);aw=min(aw,bx(a-vec3(0.,-.045+sc*.0,.25),vec3(sw+.03,.050-sc,.010),.006));o=U(o,vec2(aw*.7,6.));o=U(o,vec2(length((s-vec3(0.,ct+.31,.02))*vec3(1.,1.1,1.))-.040,7.));return o;`,
   mat:`float G=Y(.62,-1.25);vec2 s=vec2(p.x/AX*.5+.5,1.-(1.-(p.y*CS-p.z*SN))*.5);float cw=AX*.66;float k=clamp(floor(p.x/cw+.5),-1.,1.);vec3 lp=vec3(k*cw,G+Y(.60,-.70)-G+.31,-.80);vec3 fv=lp-p;float fd=length(fv);float fg=(.35+.65*max(0.,dot(n,fv/fd)))/(1.+fd*fd*10.);
    if(id<.5){vec3 c=mix(vec3(.90,.42,.46),vec3(.12,.09,.32),S(.42,1.,s.y));vec2 q=s*vec2(AX,1.)*38.;vec2 i=floor(q);c+=S(.12,.0,length(fract(q)-.2-.6*h2(i)))*step(.75,h1(dot(i,vec2(3.,7.))))*S(.6,.9,s.y);c=cloud(c,s*vec2(.7,1.2),vec3(.72,.36,.54));m=M(c,.9,0.,0.,1.);}
    else if(id<1.5){float w=AX/4.;vec2 q=vec2(fract(p.x/w)*4.,(p.y-G)*9.);vec2 i=floor(q);float wn=S(.34,.30,max(abs(fract(q.x)-.5),abs(fract(q.y)-.5)*.9));float l=step(.42,h1(dot(i,vec2(3.,7.))+floor(p.x/w)*5.+SD));m=M(vec3(.30,.22,.44)*(.8+.4*fb(p*6.)),.8,0.,0.,0.);if(n.z>.5&&wn>.5){m.al=mix(vec3(.16,.14,.30),vec3(1.,.76,.36)*(.7+.4*h1(i.x+i.y*3.)),l);m.em=l*1.1;}}
    else if(id<2.5)m=M(vec3(.36,.20,.36)*(.7+.5*step(.5,fract(p.x*24.))),.6,0.,0.,0.);
    else if(id<3.5){vec2 q=p.xz*4.6;vec2 i=floor(q);float r=h1(dot(i,vec2(3.1,7.7)));float e=max(abs(fract(q.x)-.5),abs(fract(q.y)-.5));m=M(mix(vec3(.38,.26,.28),vec3(.62,.44,.42),r*.6+.4*fb(p*8.))*(.86+.2*mod(i.x+i.y,2.))*mix(1.,.4,S(.45,.49,e)),.35,0.,.05,0.);}
    else if(id<4.5){m=M(mix(vec3(.40,.21,.11),vec3(.72,.44,.24),wood(vec2(p.x*2.,p.y*3.))),.6,0.,0.,0.);float x=(p.x-k*cw)/(.29*AX);if(abs(abs(x)-.5)<.42&&n.z>.5&&p.y<G+.0)m.al*=.8;}
    else if(id<5.5)m=M(vec3(.56,.33,.18)*(.8+.4*wood(vec2(p.x*3.,p.z*6.))),.4,0.,0.,0.);
    else if(id<6.5){float x=(p.x-k*cw)/(.29*AX+.03)*3.;vec3 c=k<-.5?vec3(.90,.22,.26):k<.5?vec3(.18,.50,.82):vec3(.20,.64,.38);m=M(mix(c,vec3(1.,.95,.86),step(.5,fract(x+.25))),.75,0.,.5,.12);}
    else m=M(vec3(1.,.90,.56),.1,0.,0.,1.5);
    if(id>2.5&&id<6.8){m.al+=m.al*vec3(3.6,1.8,.6)*fg;m.em=max(m.em,fg*.45);}`}];
  /* 物件可以擺的地方：[左, 直比例, 寬]（0～1） */
  const ROW=[[[.05,.18,.23],[.05,.40,.23],[.72,.18,.23],[.72,.40,.23],[.32,.68,.36],[.04,.80,.20],[.76,.80,.20],[.06,.96,.28],[.38,.96,.28],[.68,.98,.28]],
    [[.12,.74,.26],[.64,.74,.24],[.03,.86,.28],[.70,.87,.27],[.05,.98,.4],[.5,.98,.44],[.1,.2,.8]],
    [[.03,.83,.45],[.5,.83,.46],[.02,.98,.46],[.52,.98,.46],[.2,.24,.6]],
    [[.45,.68,.14],[.82,.72,.16],[.03,.88,.4],[.45,.93,.5],[.04,.985,.4],[.25,.16,.7]],
    [[.10,.80,.36],[.52,.80,.36],[.03,.9,.46],[.5,.9,.46],[.04,.985,.92],[.1,.2,.8]],
    [[.05,.6,.24],[.38,.6,.24],[.71,.6,.24],[.03,.8,.45],[.5,.8,.46],[.03,.9,.46],[.5,.9,.46],[.04,.985,.92]]];
  /* 場景圖；seed 只影響配色和雲 */
  function pic(k,w,h,seed,q){const key=[k,w,h,seed%16,q].join();if(mem.has(key))return mem.get(key);const v=V[k],r=S.pic('wd'+k,v.map,v.mat,w,h,{light:v.light,tilt:v.ti,steps:v.steps,k:v.k,pre:PRE(w/h,v.ti),edge:.8,u:{SD:seed%16*.37+.2}},q);if(mem.size>6)mem.delete(mem.keys().next().value);mem.set(key,r);if(r&&k===5){const c=r.getContext('2d');c.setTransform(q,0,0,q,0,0);for(let i=0;i<2;i++){c.strokeStyle='#1c1230';c.lineWidth=1.6;c.beginPath();c.moveTo(0,h*(.05+i*.07));c.quadraticCurveTo(w/2,h*(.15+i*.07),w,h*(.05+i*.07));c.stroke();for(let j=1;j<9;j++){const u=j/9,x=u*w,y=h*(.05+i*.07)+h*.05*4*u*(1-u);S.add(c,()=>BAKE.glow(c,x,y+9,26,'#ff9a30',.55));ob(c,'燈籠',x,y+11,25,XK.OB.cols[(j+i*3)%8])}}}
    if(r&&k===4){const c=r.getContext('2d');c.setTransform(q,0,0,q,0,0);let z=seed*7+3;const R=()=>(z=(z*16807)%2147483647)/2147483647;c.fillStyle='#fff';for(let i=0;i<70;i++){c.globalAlpha=.5+R()*.5;c.beginPath();c.arc(R()*w,R()*h,.6+R()*1.5,0,7);c.fill()}c.globalAlpha=1}return r}
  XK.OBX=ob;
  return{on,ob,im,pic,ROW}})();
