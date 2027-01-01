/* ===== 遊戲中精緻畫面（三十四）：立體人物 =====
   把怪咖擂台那套 look（膚、髮、髮型、上衣、褲、手持、配件）直接拼成立體角色，
   FIG() 和 brSpriteDraw() 都會改用這裡，所以用到這套小人的遊戲會一起變立體。 */
const TOY12=(()=>{
  const S=SOLID,deep=TOY.deep,mem=new Map();
  /* 角色座標：腳底 -.95、頭頂約 .85，臉朝 +z；h＝頭的座標、b＝身體座標、w＝手持物座標（w.y 往上） */
  const PRE=`uniform vec3 CS,CH,CT,CB,CC;uniform vec4 P1,P2,P3;
vec3 bo(vec3 p){p.xz=rot(.48)*p.xz;p.y-=P2.y;p.y+=.52;p.yz=rot(-P2.x)*p.yz;p.y-=.52;return p;}
vec3 hd(vec3 b){b.y-=.10;b.yz=rot(-P2.z)*b.yz;b.y-=.30;return b/1.13;}
float bk(float z){return S(-.12,.20,z);}
float lk(vec3 h){float a=atan(h.x,h.z+.10);return .020*abs(sin(a*7.+h.y*3.))+.007*sin(a*31.+h.y*9.);}
float fr(vec3 h){float a=atan(h.x,h.z);return .045*abs(sin(a*4.5+.6))*S(.0,.25,h.z);}
`;
  /* 頭髮／帽子：回傳 GLSL，o 是目前的 (距離,材質) */
  const cap_='o=U(o,vec2(max(el(h-vec3(0.,.03,-.03),vec3(.418,.398,.408))+lk(h),mix(-.22,.135-fr(h),bk(h.z))-h.y)*.85,1.));';
  const HAIR={
    short:cap_+'o=U(o,vec2(el(h-vec3(.10,.27,.28),vec3(.20,.09,.11)),1.));',
    side:cap_+'{vec3 k=h-vec3(-.06,.27,.25);k.xy=rot(.32)*k.xy;o=U(o,vec2(el(k,vec3(.31,.10,.14)),1.));}',
    messy:'{float e=el(h-vec3(0.,.05,-.03),vec3(.41,.39,.40));float a=atan(h.x,h.y);e-=.055*abs(sin(a*5.+h.z*7.));o=U(o,vec2(max(e,mix(-.22,.13,bk(h.z))-h.y)*.7,1.));}',
    spike:'{float e=el(h-vec3(0.,.05,-.03),vec3(.40,.38,.40));float a=atan(h.x,h.y);e-=.13*pow(abs(sin(a*3.5)),3.)*S(0.,.25,h.y);o=U(o,vec2(max(e,mix(-.20,.14,bk(h.z))-h.y)*.6,1.));}',
    long:cap_+'o=U(o,vec2(max(sm(cap(h,vec3(-.25,.0,-.14),vec3(-.27,-.62,-.12),.19,.13),cap(h,vec3(.25,.0,-.14),vec3(.27,-.62,-.12),.19,.13),.2)-.012*sin(h.x*60.),h.z-.12-.1*S(-.2,-.5,h.y)),1.));o=U(o,vec2(el(h-vec3(0.,-.22,-.24),vec3(.36,.46,.16)),1.));',
    perm:'{vec3 k=h-vec3(0.,.12,-.05);float e=el(k,vec3(.47,.40,.44))-.045*sin(k.x*19.)*sin(k.y*19.+1.)*sin(k.z*19.);o=U(o,vec2(max(e,max(mix(-.30,.12,bk(h.z))-h.y,-9.))*.7,1.));}',
    bun:cap_+'o=U(o,vec2(length(h-vec3(0.,.44,-.14))-.17,1.));o=U(o,vec2(length(vec2(length(h.xz-vec2(0.,-.14))-.13,h.y-.33))-.03,10.));',
    topknot:cap_+'o=U(o,vec2(cap(h,vec3(0.,.36,-.06),vec3(0.,.56,-.10),.075,.11),1.));o=U(o,vec2(length(vec2(length(h.xz-vec2(0.,-.07))-.075,h.y-.42))-.028,10.));',
    pony:cap_+'o=U(o,vec2(el(h-vec3(.05,.27,.27),vec3(.24,.09,.12)),1.));{vec3 k=h-vec3(0.,.20,-.40);k.yz=rot(-.55)*k.yz;o=U(o,vec2(el(k-vec3(0.,-.18,-.08),vec3(.13,.36,.13)),1.));o=U(o,vec2(length(k-vec3(0.,.12,-.02))-.09,10.));}',
    twin:cap_+'{vec3 k=vec3(abs(h.x)-.42,h.y-.16,h.z+.06);o=U(o,vec2(length(k)-.085,10.));k.xy=rot(.35)*k.xy;o=U(o,vec2(el(k-vec3(.06,-.24,0.),vec3(.12,.30,.12)),1.));}',
    mohawk:'{float f=atan(h.z+.02,h.y);float r=length(h.yz);float sp=.10*abs(sin(f*6.));o=U(o,vec2(max(max(abs(h.x)-.055*(1.-S(.4,.8,r)*.7),max(r-.56-sp,.16-h.y-.5*max(0.,-h.z))),.25-r)*.6,1.));}',
    slick:'o=U(o,vec2(max(el(h-vec3(0.,.03,-.04),vec3(.40,.375,.40)),mix(-.22,.17-.35*max(0.,.10-abs(h.x)),bk(h.z))-h.y),1.));',
    swirl:cap_+'{float a=atan(h.x,h.z);float y=(h.y-.30)/.42;o=U(o,vec2(max(length(h.xz+.10*vec2(sin(y*6.),cos(y*6.)))-.30*(1.-y)-.02*sin(a*3.+y*16.),max(-y,y-1.)*.42)*.6,1.));}',
    bald:'{float e=el(h-vec3(0.,-.03,-.05),vec3(.41,.30,.37));o=U(o,vec2(max(max(e,h.y-.10),h.z-.10)-.012*sin(h.y*50.),1.));}',
    band:cap_+'o=U(o,vec2(el(h-vec3(.02,.27,.27),vec3(.26,.10,.12)),1.));o=U(o,vec2(max(el(h,vec3(.425,.42,.425)),abs(h.y-.13)-.05),10.));o=U(o,vec2(cap(h,vec3(-.05,.13,-.42),vec3(-.2,-.12,-.56),.045,.03),10.));',
    qing:'o=U(o,vec2(max(length(h.xz)-.40+.30*(h.y-.16),abs(h.y-.27)-.13)*.8,8.));o=U(o,vec2(max(length(h.xz)-.46,abs(h.y-.15)-.05),10.));o=U(o,vec2(length(h-vec3(0.,.46,0.))-.075,9.));o=U(o,vec2(cap(h,vec3(0.,.1,-.38),vec3(0.,-.7,-.42),.06,.035),1.));',
    wrap:'o=U(o,vec2(max(el(h,vec3(.375,.37,.365)),-(max(abs(h.y-.0)-.075,-h.z)))-.012*abs(sin(h.y*26.+h.x*3.)),6.));',
    mask:'o=U(o,vec2(max(el(h,vec3(.375,.37,.37)),-max(-h.z,min(length(vec2(abs(h.x)-.145,(h.y-.0)*.85))-.105,length(vec2(h.x*.7,h.y+.19))-.07))),1.));o=U(o,vec2(max(el(h,vec3(.385,.38,.38)),max(abs(abs(h.x)-.02-.4*max(0.,h.y-.05))-.022,.06-h.y)),9.));',
    mask2:'o=U(o,vec2(max(el(h,vec3(.385,.38,.38)),-max(-h.z,max(abs(h.y-.0)-.085,abs(h.x)-.30))),1.));o=U(o,vec2(max(el(h,vec3(.40,.39,.40)),abs(h.y-.15)-.045),7.));o=U(o,vec2(cap(h,vec3(-.05,.13,-.38),vec3(-.24,-.10,-.56),.05,.02),1.));o=U(o,vec2(cap(h,vec3(.02,.13,-.38),vec3(.0,-.16,-.60),.05,.02),1.));',
    cat:'o=U(o,vec2(max(el(h-vec3(0.,.02,-.03),vec3(.40,.385,.39)),mix(-.24,.16,bk(h.z))-h.y),1.));{vec3 k=vec3(abs(h.x)-.24,h.y-.36,h.z);k.xy=rot(.30)*k.xy;o=U(o,vec2(max(max(abs(k.x)*.86+k.y*.5-.13,-k.y-.12),abs(k.z)-.06)-.02,1.));o=U(o,vec2(max(max(abs(k.x)*.86+k.y*.5-.075,-k.y-.10),abs(k.z-.05)-.025)-.01,10.));}',
    wolf:'{float e=el(h-vec3(0.,.02,-.03),vec3(.41,.39,.40))-.02*abs(sin(atan(h.x,h.y)*9.));o=U(o,vec2(max(e,mix(-.30,.15,bk(h.z))-h.y)*.8,1.));vec3 k=vec3(abs(h.x)-.23,h.y-.40,h.z);k.xy=rot(.18)*k.xy;o=U(o,vec2(max(max(abs(k.x)*.9+k.y*.42-.13,-k.y-.16),abs(k.z)-.05)-.02,1.));o=U(o,vec2(el(vec3(abs(h.x)-.34,h.y+.10,h.z-.05),vec3(.12,.20,.12)),1.));}',
    fur:'o=U(o,vec2(max(el(h-vec3(0.,.02,-.04),vec3(.415,.40,.40)),-(el(h-vec3(0.,-.06,.36),vec3(.29,.26,.26)))),1.));o=U(o,vec2(el(h-vec3(0.,.42,-.02),vec3(.07,.10,.06)),1.));',
    helm:'o=U(o,vec2(max(el(h-vec3(0.,.04,-.02),vec3(.43,.41,.43)),mix(-.22,.10,bk(h.z))-h.y),5.));o=U(o,vec2(max(el(h-vec3(0.,.04,-.02),vec3(.455,.435,.455)),abs(h.y-mix(-.20,.12,bk(h.z)))-.028),9.));o=U(o,vec2(max(el(h-vec3(0.,.04,-.02),vec3(.45,.44,.46)),max(abs(h.x)-.045,.10-h.y)),9.));',
    cap:cap_+'o=U(o,vec2(max(el(h-vec3(0.,.06,-.02),vec3(.425,.385,.425)),.12-h.y),5.));o=U(o,vec2(max(el(h-vec3(0.,.135,.36),vec3(.30,.05,.30)),-h.z+.10),5.));o=U(o,vec2(length(h-vec3(0.,.455,-.02))-.035,9.));o=U(o,vec2(length((h-vec3(0.,.25,.36))*vec3(1.,1.,1.6))-.07,9.));',
    beanie:cap_+'o=U(o,vec2(max(el(h-vec3(0.,.08,-.02),vec3(.425,.40,.425)),.12-h.y)-.008*sin(atan(h.x,h.z)*30.),5.));o=U(o,vec2(max(el(h-vec3(0.,.06,-.02),vec3(.455,.44,.455)),abs(h.y-.15)-.065),6.));o=U(o,vec2(length(h-vec3(0.,.52,-.02))-.095-.012*sin(h.x*60.)*sin(h.y*60.),6.));',
    beret:cap_+'{vec3 k=h-vec3(-.08,.30,-.02);k.xy=rot(-.28)*k.xy;o=U(o,vec2(el(k,vec3(.46,.13,.42)),1.));o=U(o,vec2(cap(k,vec3(0.,.10,0.),vec3(.02,.20,0.),.03,.02),1.));}',
    tophat:'o=U(o,vec2(max(length(h.xz)-.56,abs(h.y-.24-.08*h.x*h.x)-.022)-.012,8.));o=U(o,vec2(max(length(h.xz)-.31-.06*(h.y-.2),abs(h.y-.50)-.27)-.01,8.));o=U(o,vec2(max(length(h.xz)-.335,abs(h.y-.31)-.055),10.));',
    witch:cap_+'o=U(o,vec2(max(sm(cap(h,vec3(-.25,.0,-.14),vec3(-.27,-.62,-.12),.19,.13),cap(h,vec3(.25,.0,-.14),vec3(.27,-.62,-.12),.19,.13),.2)-.012*sin(h.x*60.),h.z-.12-.1*S(-.2,-.5,h.y)),1.));{float r=length(h.xz);o=U(o,vec2((abs(h.y-.22+.10*r*r-.05*sin(atan(h.x,h.z)*3.))-.022+.0*r)*.6+max(0.,r-.66)*.8,8.));vec3 k=h-vec3(0.,.24,0.);k.x+=.34*k.y*k.y;float q=length(k.xz);o=U(o,vec2(max(q-.37+.36*k.y,abs(k.y-.45)-.47)*.75,8.));o=U(o,vec2(max(abs(q-.36+.36*k.y)-.02,abs(k.y-.09)-.055),9.));}',
    tricorn:'{float a=atan(h.x,h.z);float r=length(h.xz);float br=.34+.10*cos(a*3.);o=U(o,vec2(max(r-.56+.12*cos(a*3.),abs(h.y-.22-S(.30,.56,r)*.30)-.03)*.6,8.));o=U(o,vec2(el(h-vec3(0.,.22,0.),vec3(.38,.30,.38)),8.));o=U(o,vec2(length(h-vec3(0.,.36,.35))-.075,6.));o=U(o,vec2(max(r-.40,abs(h.y-.23)-.03),9.));}',
    chef:'o=U(o,vec2(max(length(h.xz)-.37,abs(h.y-.27)-.12),6.));{float a=atan(h.x,h.z);o=U(o,vec2(el(h-vec3(0.,.54,-.02),vec3(.47,.24,.47))-.03*sin(a*7.),6.));}',
    crown:cap_+'{float a=atan(h.x,h.z),r=length(h.xz);o=U(o,vec2(max(abs(r-.37)-.03,max(.14-h.y,h.y-.30-.13*abs(sin(a*3.))))*.7,9.));o=U(o,vec2(length(vec3(h.x,h.y-.24,h.z-.40))-.06,10.));}',
    robot:'o=U(o,vec2(bx(h-vec3(0.,.0,-.02),vec3(.39,.34,.33),.10),7.));o=U(o,vec2(bx(h-vec3(0.,-.0,.30),vec3(.30,.17,.05),.06),8.));o=U(o,vec2(el(vec3(abs(h.x)-.13,h.y-.02,h.z-.355),vec3(.055,.075,.03)),14.));o=U(o,vec2(bx(h-vec3(0.,-.115,.355),vec3(.09,.014,.012),.01),14.));o=U(o,vec2(max(length(vec2(h.y-.0,h.z))-.13,abs(abs(h.x)-.41)-.04),9.));',
    alien:'o.x=min(o.x,el(h-vec3(0.,.16,-.06),vec3(.46,.38,.42)));'
  };
  const EX={
    tail:'{vec3 k=b-vec3(0.,-.45,-.24);float s=clamp(-k.z/.55,0.,1.);k.y-=.40*s*s;o=U(o,vec2(max(length(k.xy)-.06-.05*s,max(k.z,-k.z-.55))*.7,1.));o=U(o,vec2(length(b-vec3(0.,-.04,-.80))-.12,1.));}',
    cape:'{vec3 k=b-vec3(0.,-.38,-.26);k.z+=.22*(-.3-k.y)*.6;o=U(o,vec2(max(bx(k,vec3(.34+.12*(.3-k.y),.44,.03),.02)-.02*sin(k.x*16.),-9.)*.7,12.));}',
    pack:'o=U(o,vec2(bx(b-vec3(0.,-.24,-.32),vec3(.23,.25,.14),.07),10.));o=U(o,vec2(bx(b-vec3(0.,-.32,-.46),vec3(.15,.10,.05),.03),10.));',
    robe:'{float y=b.y+.40;o=U(o,vec2(max(length(b.xz*vec2(1.,1.12))-.27+.32*y*.55+.018*sin(atan(b.x,b.z)*9.)*S(0.,-.3,y),abs(b.y+.60)-.28)*.7,3.));}',
    apron:'o=U(o,vec2(max(max(el(b-vec3(0.,-.32,.02),vec3(.31,.36,.27)),abs(b.x)-.20),-b.z+.03),6.));',apron2:'o=U(o,vec2(max(max(el(b-vec3(0.,-.32,.02),vec3(.31,.36,.27)),abs(b.x)-.20),-b.z+.03),6.));',
    tie:'o=U(o,vec2(bx(b-vec3(0.,-.24,.245),vec3(.045+.02*(-.1-b.y),.14,.025),.015),10.));o=U(o,vec2(length(b-vec3(0.,-.08,.225))-.045,10.));',
    belt:'o=U(o,vec2(max(length(b.xz*vec2(1.,1.18))-.305,abs(b.y+.46)-.06),9.));o=U(o,vec2(el(b-vec3(0.,-.46,.27),vec3(.13,.09,.04)),9.));',
    belt2:'o=U(o,vec2(max(length(b.xz*vec2(1.,1.18))-.30,abs(b.y+.47)-.04),4.));o=U(o,vec2(bx(b-vec3(0.,-.47,.255),vec3(.06,.05,.025),.015),9.));',
    belt3:'o=U(o,vec2(max(length(b.xz*vec2(1.,1.15))-.32,abs(b.y+.47)-.09),6.));o=U(o,vec2(bx(b-vec3(0.,-.60,.24),vec3(.09,.13,.04),.03),6.));',
    badge:'o=U(o,vec2(length((b-vec3(.13,-.18,.24))*vec3(1.,1.,2.))-.055,9.));',
    vest:'o=U(o,vec2(max(max(el(b-vec3(0.,-.28,0.),vec3(.315,.31,.265)),.09-abs(b.x)),abs(b.y+.28)-.24),13.));',vest2:'o=U(o,vec2(max(max(el(b-vec3(0.,-.28,0.),vec3(.315,.31,.265)),.05-abs(b.x)),abs(b.y+.28)-.24),9.));',
    studs:'{vec3 k=vec3(abs(b.x)-.12,mod(b.y+.05,.12)-.06,b.z-.225);o=U(o,vec2(max(length(k)-.032,abs(b.y+.25)-.18),7.));}',
    bandage:'o=U(o,vec2(max(el(b-vec3(0.,-.28,0.),vec3(.305,.31,.25))-.012*abs(sin(b.y*28.+b.x*4.)),abs(b.y+.28)-.26),6.));',
    mech:'o=U(o,vec2(bx(b-vec3(0.,-.26,-.02),vec3(.36,.25,.27),.09),7.));o=U(o,vec2(length(vec3(abs(b.x)-.42,b.y+.10,b.z))-.17,9.));o=U(o,vec2(length((b-vec3(0.,-.24,.26))*vec3(1.,1.,1.6))-.10,14.));',
    scarf:'o=U(o,vec2(length(vec2(length(b.xz)-.22,b.y+.03))-.075,10.));o=U(o,vec2(cap(b,vec3(-.10,-.05,-.22),vec3(-.24,-.22,-.56),.075,.05),10.));',
    snout:'o.x=min(o.x,sm(o.x,el(h-vec3(0.,-.10,.34),vec3(.15,.11,.20)),.05));o=U(o,vec2(el(h-vec3(0.,-.045,.52),vec3(.065,.05,.05)),8.));',
    glass:'{vec3 k=vec3(abs(h.x)-.145,h.y,h.z-.345-.05*abs(h.x));o=U(o,vec2(length(vec2(length(k.xy)-.115,k.z))-.020,8.));o=U(o,vec2(cap(h,vec3(-.04,.0,.37),vec3(.04,.0,.37),.018,.018),8.));}',
    mus:'o=U(o,vec2(el(vec3(abs(h.x)-.07,h.y+.125+.25*abs(h.x)*abs(h.x),h.z-.345),vec3(.105,.042,.05)),1.));',mus2:'o=U(o,vec2(el(vec3(abs(h.x)-.10,h.y+.125-.35*abs(h.x)*abs(h.x)*2.,h.z-.34),vec3(.14,.034,.05)),8.));',
    beard:'{float e=el(h-vec3(0.,-.30,.17),vec3(.27,.27,.20))-.014*sin(h.x*44.);o=U(o,vec2(max(e,-(el(h-vec3(0.,.02,.30),vec3(.24,.19,.22))))*.8,BRD));}',
    antenna:'{vec3 k=vec3(abs(h.x),h.yz);o=U(o,vec2(cap(k,vec3(.14,.40,0.),vec3(.26,.72,.02),.025,.018),0.));o=U(o,vec2(length(k-vec3(.27,.74,.02))-.065,14.));}',
    antenna2:'o=U(o,vec2(cap(h,vec3(0.,.30,0.),vec3(0.,.58,0.),.025,.018),7.));o=U(o,vec2(length(h-vec3(0.,.61,0.))-.065,10.));',
    ears2:'o=U(o,vec2(length((vec3(abs(h.x)-.40,h.y-.02,h.z+.02))*vec3(1.,1.,1.8))-.13,0.));',
    phones:'{o=U(o,vec2(max(length((vec3(abs(h.x)-.40,h.y,h.z))*vec3(1.5,1.,1.))-.14,-9.),10.));o=U(o,vec2(max(abs(length(h.xy-vec2(0.,.02))-.44)-.025,max(abs(h.z)-.045,-h.y)),8.));}',
    patch:'o=U(o,vec2(el(h-vec3(.145,.01,.335),vec3(.10,.10,.04)),8.));o=U(o,vec2(max(el(h,vec3(.385,.375,.375)),max(abs(h.y-.03-.55*h.x*-1.+.08)-.018,-h.z)),8.));',
    talis:'o=U(o,vec2(bx(h-vec3(0.,-.02,.41),vec3(.075,.24,.012),.01),15.));',
    fang:'o=U(o,vec2(cap(vec3(abs(h.x)-.055,h.y,h.z),vec3(0.,-.17,.33),vec3(0.,-.235,.34),.022,.004),6.));'
  };
  /* 手持物；顏色都寫在材質裡 */
  const ACC={
    '':'',
    cane:'o=U(o,vec2(cap(w,vec3(0.,-.52,0.),vec3(0.,.28,0.),.032,.036),4.));o=U(o,vec2(max(length(vec2(length(w.yz-vec2(.28,.09))-.09,w.x))-.036,.26-w.y),4.));',
    mop:'o=U(o,vec2(cap(w,vec3(0.,-.40,0.),vec3(0.,.70,0.),.032,.032),4.));o=U(o,vec2(el(w-vec3(0.,.80,0.),vec3(.22,.17,.17))-.02*sin(w.x*50.),6.));',
    bag:'o=U(o,vec2(bx(b-vec3(0.,-.18,-.42),vec3(.30,.30,.20),.05),10.));o=U(o,vec2(bx(b-vec3(0.,-.18,-.42),vec3(.31,.05,.21),.03),6.));',
    case:'o=U(o,vec2(bx(w-vec3(0.,-.24,.0),vec3(.075,.19,.27),.04),4.));o=U(o,vec2(length(vec2(length(w.yz-vec2(-.03,0.))-.08,w.x))-.022,9.));o=U(o,vec2(bx(w-vec3(0.,-.18,.0),vec3(.085,.03,.04),.01),9.));',
    pencil:'o=U(o,vec2(max(length(w.xz)-.085*(1.-S(.44,.66,w.y)),max(w.y-.68,-w.y-.36))*.8,w.y>.60?8.:w.y>.46?6.:w.y<-.24?10.:9.));',
    bell:'o=U(o,vec2(cap(w,vec3(0.,0.,-.20),vec3(0.,0.,.20),.035,.035),7.));o=U(o,vec2(max(length(w.xy)-.17,abs(abs(w.z)-.25)-.08)-.02,8.));',
    glove:'o=U(o,vec2(el(w-vec3(0.,.02,.02),vec3(.17,.17,.19)),10.));o=U(o,vec2(el(l,vec3(.17,.17,.19)),10.));',
    kunai:'o=U(o,vec2(max(max(abs(w.z)+abs(w.y-.22)*.36-.10,abs(w.x)-.03),-w.y+.04)*.8,7.));o=U(o,vec2(cap(w,vec3(0.,-.10,0.),vec3(0.,.08,0.),.03,.03),8.));o=U(o,vec2(length(vec2(length(w.yz-vec2(-.17,0.))-.05,w.x))-.018,7.));',
    shield:'{vec3 k=l-vec3(.04,.02,.10);k.xz=rot(.0)*k.xz;o=U(o,vec2(max(max(abs(k.x)-.27,abs(k.z)-.035),max(k.y-.32,-k.y-.36+abs(k.x)*.7))-.02,5.));o=U(o,vec2(max(length(k.xy)-.10,abs(k.z-.05)-.03),9.));}',
    banana:'{vec2 q=w.yz-vec2(.12,-.22);float a=atan(q.x,q.y);o=U(o,vec2(max(length(vec2(length(q)-.26,w.x))-.065*cos((a-.45)*1.05),-q.y-.02),9.));}',
    claw:'for(int i=0;i<3;i++){float f=float(i)-1.;o=U(o,vec2(cap(w,vec3(f*.05,.02,.04),vec3(f*.075,.12,.24),.026,.004),6.));o=U(o,vec2(cap(l,vec3(f*.05,-.02,.06),vec3(f*.075,-.02,.27),.026,.004),6.));}',
    pan:'o=U(o,vec2(cap(w,vec3(0.,-.10,0.),vec3(0.,.24,0.),.035,.04),8.));{vec3 k=w-vec3(0.,.50,0.);o=U(o,vec2(max(length(k.yz)-.24,abs(k.x)-.05)-.015,7.));o.x=max(o.x,-max(length(k.yz)-.20,-k.x+.01));}',
    yarn:'o=U(o,vec2(length(w-vec3(0.,.12,.02))-.19-.012*sin((w.x+w.y)*60.)*S(.2,-.2,w.z)-.010*sin((w.y-w.z)*60.),10.));',
    wrench:'o=U(o,vec2(cap(w,vec3(0.,-.18,0.),vec3(0.,.38,0.),.045,.05),7.));o=U(o,vec2(max(max(length(w.yz-vec2(.48,0.))-.14,abs(w.x)-.05),-(max(abs(w.z)-.055,.46-w.y))),7.));',
    flag:'o=U(o,vec2(cap(w,vec3(0.,-.44,0.),vec3(0.,.86,0.),.026,.026),4.));{vec3 k=w-vec3(0.,.62,-.24);k.x+=.04*sin(k.z*12.);o=U(o,vec2(max(max(abs(k.x)-.018,abs(k.y)-.22+.3*max(0.,-k.z-.05)),abs(k.z)-.23)*.7,10.));}',
    ray:'o=U(o,vec2(cap(w,vec3(0.,-.08,-.02),vec3(0.,.08,.02),.05,.05),8.));o=U(o,vec2(max(length(w.xy-vec2(0.,.12))-.075,abs(w.z-.14)-.17)-.015,7.));for(int i=0;i<3;i++)o=U(o,vec2(length(vec2(length(w.xy-vec2(0.,.12))-.10,w.z-.08-.09*float(i)))-.022,14.));o=U(o,vec2(length(w-vec3(0.,.12,.36))-.06,14.));',
    cup:'{vec3 k=w-vec3(0.,.14,.03);o=U(o,vec2(max(length(k.xz)-.115-.05*k.y,abs(k.y)-.17)-.01,k.y>.0?15.:16.));o=U(o,vec2(el(k-vec3(0.,.17,0.),vec3(.14,.05,.14)),6.));o=U(o,vec2(cap(k,vec3(0.,.1,0.),vec3(.02,.42,.06),.022,.022),10.));}',
    wheel:'o=U(o,vec2(length(vec2(length(w.yz-vec2(.12,.12))-.24,w.x))-.040,8.));o=U(o,vec2(max(max(abs(w.x)-.03,length(w.yz-vec2(.12,.12))-.23),min(abs(w.y-.12)-.03,abs(w.z-.12)-.03)),7.));',
    letter:'{vec3 k=w-vec3(0.,.14,.06);o=U(o,vec2(bx(k,vec3(.02,.15,.23),.01),6.));o=U(o,vec2(length(k*vec3(1.4,1.,1.))-.06,10.));}',
    skewer:'o=U(o,vec2(cap(w,vec3(0.,-.16,0.),vec3(0.,.78,0.),.02,.012),4.));for(int i=0;i<3;i++)o=U(o,vec2(el(w-vec3(0.,.20+.19*float(i),0.),vec3(.10,.095,.10)),17.));',
    fan:'{vec2 q=w.yz-vec2(.0,.0);float a=atan(q.y,q.x),r=length(q);o=U(o,vec2(max(max(abs(w.x+.02*sin(a*22.))-.016,r-.50),max(.12-r,abs(a)-.95))*.7,10.));o=U(o,vec2(max(max(abs(w.x)-.03,abs(r-.49)-.03),abs(a)-.97)*.7,9.));}',
    incense:'for(int i=0;i<3;i++){float f=float(i)-1.;o=U(o,vec2(cap(w,vec3(0.,-.05,0.),vec3(0.,.48,f*.10),.016,.014),4.));o=U(o,vec2(length(w-vec3(0.,.50,f*.105))-.032,14.));}',
    spatula:'o=U(o,vec2(cap(w,vec3(0.,-.14,0.),vec3(0.,.38,0.),.03,.024),4.));o=U(o,vec2(bx(w-vec3(0.,.52,0.),vec3(.022,.15,.12),.02),7.));',
    keyboard:'{vec3 k=w-vec3(0.,.16,.0);o=U(o,vec2(bx(k,vec3(.045,.17,.36),.03),8.));vec3 q=k;q.y=mod(q.y,.09)-.045;q.z=mod(q.z,.09)-.045;o=U(o,vec2(max(bx(q-vec3(-.05,0.,0.),vec3(.02,.034,.034),.01),max(abs(k.y)-.13,abs(k.z)-.32)),14.));}',
    bat:'o=U(o,vec2(cap(w,vec3(0.,-.16,0.),vec3(0.,.78,0.),.032,.088),4.));o=U(o,vec2(length((w-vec3(0.,-.18,0.))*vec3(1.,1.6,1.))-.055,8.));',
    whistle:'o=U(o,vec2(el(w-vec3(0.,.08,.03),vec3(.06,.10,.10)),7.));o=U(o,vec2(cap(w,vec3(0.,.06,.05),vec3(0.,.62,.05),.045,.055),18.));',
    hose:'o=U(o,vec2(cap(w,vec3(0.,.02,-.06),vec3(0.,.12,.38),.06,.085),9.));o=U(o,vec2(length(vec2(length(b.xy-vec2(-.10,-.44))-.22,b.z+.26))-.055,10.));',
    syringe:'o=U(o,vec2(max(length(w.xz)-.085,abs(w.y-.24)-.22)-.01,w.y>.16?6.:16.));o=U(o,vec2(cap(w,vec3(0.,.44,0.),vec3(0.,.80,0.),.022,.004),7.));o=U(o,vec2(max(length(w.xz)-.12,abs(w.y+.02)-.02),7.));o=U(o,vec2(cap(w,vec3(0.,-.18,0.),vec3(0.,0.,0.),.03,.03),7.));',
    wand:'o=U(o,vec2(cap(w,vec3(0.,-.16,0.),vec3(0.,.52,0.),.030,.024),8.));o=U(o,vec2(length(w-vec3(0.,.60,0.))-.085,14.));o=U(o,vec2(length(vec2(length(w.xz)-.05,w.y-.50))-.025,9.));',
    board:'{vec3 k=w-vec3(.02,.18,-.02);float e=.05*S(.38,.56,abs(k.y));o=U(o,vec2(max(max(abs(k.x-e)-.022,length(vec2(k.z,max(0.,abs(k.y)-.40)))-.15),-9.)-.01,10.));vec3 q=vec3(k.x+.07,abs(k.y)-.30,abs(k.z)-.09);o=U(o,vec2(length(q)-.055,9.));}',
    vac:'o=U(o,vec2(cap(w,vec3(0.,.05,0.),vec3(0.,-.36,.36),.035,.035),7.));o=U(o,vec2(bx(w-vec3(0.,-.42,.46),vec3(.20,.05,.10),.03),10.));o=U(o,vec2(el(w-vec3(0.,-.08,.10),vec3(.11,.16,.12)),10.));',
    saber:'{vec2 q=w.yz-vec2(.30,-.62);float r=length(q),a=atan(q.y,q.x);o=U(o,vec2(max(max(abs(w.x)-.020,abs(r-.70)-.065*(1.-S(.4,1.15,1.9-a)*.9)),max(a-1.95,.92-a)*.6)*.8,7.));o=U(o,vec2(length(vec2(length(w.yz-vec2(-.01,.05))-.10,w.x))-.026,9.));o=U(o,vec2(cap(w,vec3(0.,-.10,0.),vec3(0.,.06,0.),.04,.04),4.));}',
    guitar:'{vec3 k=b-vec3(.02,-.36,.34);k.xy=rot(-.55)*k.xy;o=U(o,vec2(max(sm(length(k.xy-vec2(-.12,0.))-.19,length(k.xy-vec2(.10,0.))-.145,.10),abs(k.z)-.05)-.02,10.));o=U(o,vec2(bx(k-vec3(.52,0.,.03),vec3(.32,.035,.025),.015),4.));o=U(o,vec2(bx(k-vec3(.88,0.,.03),vec3(.09,.065,.03),.02),8.));o=U(o,vec2(max(length(k.xy)-.065,abs(k.z-.06)-.015),8.));}',
    umbrella:'o=U(o,vec2(cap(w,vec3(0.,-.30,0.),vec3(0.,.80,0.),.022,.018),7.));{vec3 k=w-vec3(0.,.30,0.);float a=atan(k.x,k.z);o=U(o,vec2(max(abs(el(k,vec3(.58,.50,.58)))-.018,-k.y+.14-.05*abs(cos(a*4.)))*.7,10.));}',
    dragon:'{vec3 k=w-vec3(0.,.34,.10);o=U(o,vec2(sm(el(k,vec3(.17,.17,.22)),el(k-vec3(0.,-.04,.22),vec3(.12,.09,.16)),.08),19.));o=U(o,vec2(length(vec3(abs(k.x)-.10,k.y-.12,k.z-.12))-.055,6.));o=U(o,vec2(length(vec3(abs(k.x)-.11,k.y-.13,k.z-.165))-.025,8.));o=U(o,vec2(cap(vec3(abs(k.x),k.yz),vec3(.09,.14,-.04),vec3(.16,.34,-.18),.035,.01),9.));o=U(o,vec2(el(k-vec3(0.,.02,-.20),vec3(.21,.20,.10))-.02*sin(atan(k.x,k.y)*9.),9.));o=U(o,vec2(length(k-vec3(0.,-.02,.38))-.05,10.));o=U(o,vec2(cap(w,vec3(0.,-.4,0.),vec3(0.,.24,.05),.026,.026),4.));}',
    cannon:'{vec3 k=b-vec3(-.40,.10,.02);o=U(o,vec2(max(max(length(k.xy)-.15,abs(k.z-.16)-.36),-(max(length(k.xy)-.095,.2-k.z)))-.012,7.));o=U(o,vec2(length(vec2(length(k.xy)-.155,k.z-.50))-.03,9.));o=U(o,vec2(max(length(k.xy)-.10,abs(k.z-.30)-.02),14.));}',
    clock:'{vec3 k=w-vec3(.0,.20,.06);k.xz=rot(-.9)*k.xz;o=U(o,vec2(disc(k,.20,.045,.02),k.z>.03?15.:9.));o=U(o,vec2(length(vec2(length(k.xy)-.20,k.z))-.035,9.));o=U(o,vec2(cap(k,vec3(0.,0.,.065),vec3(0.,.13,.065),.014,.010),8.));o=U(o,vec2(cap(k,vec3(0.,0.,.065),vec3(.08,.03,.065),.014,.012),8.));}',
    /* 錦囊護駕武將的專武 */
    spear:'o=U(o,vec2(cap(w,vec3(0.,-.62,0.),vec3(0.,.86,0.),.028,.026),4.));o=U(o,vec2(max(max(abs(w.z)+abs(w.y-1.02)*.42-.095,abs(w.x)-.034),.84-w.y)*.8,7.));o=U(o,vec2(el(w-vec3(0.,.80,0.),vec3(.085,.10,.085))-.012*sin(atan(w.x,w.z)*9.),10.));',
    glaive:'o=U(o,vec2(cap(w,vec3(0.,-.62,0.),vec3(0.,.62,0.),.030,.028),8.));{vec2 q=w.yz-vec2(.86,-.20);float r=length(q);o=U(o,vec2(max(max(abs(w.x)-.028,r-.40),.30-length(q-vec2(.02,-.16)))*.8,20.));o=U(o,vec2(length(w-vec3(0.,.60,0.))-.065,9.));}',
    snake:'o=U(o,vec2(cap(w,vec3(0.,-.62,0.),vec3(0.,.60,0.),.032,.030),8.));{vec3 k=w-vec3(0.,.84,0.);k.z+=.075*sin(k.y*16.);o=U(o,vec2(max(max(abs(k.z)-.065*(1.-S(.05,.28,k.y)),abs(k.x)-.026),abs(k.y)-.28)*.6,7.));o=U(o,vec2(el(w-vec3(0.,.58,0.),vec3(.08,.08,.08)),10.));}',
    bow:'{vec2 q=w.yz-vec2(.10,-.30);float a=atan(q.x,q.y);o=U(o,vec2(max(length(vec2(length(q)-.52,w.x))-.036*(1.1-abs(a)*.5),abs(a)-1.15),4.));o=U(o,vec2(cap(w,vec3(0.,.575,-.09),vec3(0.,-.375,-.09),.008,.008),6.));o=U(o,vec2(length(w-vec3(0.,.10,.22))-.055,9.));o=U(o,vec2(cap(w,vec3(0.,.10,-.20),vec3(0.,.10,.44),.014,.014),4.));o=U(o,vec2(cap(w,vec3(0.,.10,.42),vec3(0.,.10,.54),.045,.004),7.));}',
    xbow:'o=U(o,vec2(bx(w-vec3(0.,.08,.12),vec3(.055,.06,.34),.02),4.));{vec2 q=w.xz-vec2(0.,.02);o=U(o,vec2(max(length(vec2(length(q)-.36,w.y-.10))-.030,.12-q.y),8.));}o=U(o,vec2(bx(w-vec3(0.,.20,.06),vec3(.06,.09,.16),.02),10.));o=U(o,vec2(cap(w,vec3(0.,.13,.30),vec3(0.,.13,.60),.022,.006),7.));',
    fire:'{vec2 q=w.yz;float a=atan(q.y,q.x),r=length(q);o=U(o,vec2(max(max(abs(w.x)-.018-.02*S(.2,.5,r)*abs(sin(a*9.)),r-.56-.06*abs(sin(a*7.))),max(.10-r,abs(a)-.85))*.7,21.));o=U(o,vec2(cap(w,vec3(0.,-.18,0.),vec3(0.,.14,0.),.035,.04),4.));}',
    staff:'o=U(o,vec2(cap(w,vec3(0.,-.60,0.),vec3(0.,.66,0.),.032,.034),4.));o=U(o,vec2(length(w-vec3(0.,.78,0.))-.10,14.));o=U(o,vec2(max(length(vec2(length(w.yz-vec2(.76,0.))-.14,w.x))-.03,w.y-.82),9.));'
  };
  const map=(L,ex)=>{const H=HAIR[L.hs]||HAIR.short,has=k=>ex.includes(k),bare=has('bare'),brd=L.hr==='#1a1a1a'||!has('beard')?'8.':'1.';
    return `vec3 b=bo(p),h=hd(b);vec2 o=vec2(9.,0.);
      {vec3 a=vec3(abs(h.x),h.yz);float f=sm(el(h-vec3(0.,.02,-.01),vec3(.352,.335,.338)),el(h-vec3(0.,-.17,.07),vec3(.225,.185,.225)),.13);f=sm(f,el(a-vec3(.165,-.10,.20),vec3(.12,.10,.11)),.07);o=U(o,vec2(f,0.));float e=length((a-vec3(.362,-.02,-.02))*vec3(1.7,1.,1.25))-.092;e=max(e,-(length(a-vec3(.415,-.015,.03))-.052));o.x=sm(o.x,e,.025);}${L.hs==='alien'||has('snout')?'':'o.x=sm(o.x,cap(h,vec3(0.,.02,.315),vec3(0.,-.055,.362),.016,.034),.035);o.x=sm(o.x,el(vec3(abs(h.x)-.030,h.y+.068,h.z-.342),vec3(.024,.020,.026)),.015);'}
      {float f=sm(el(b-vec3(0.,-.23,0.),vec3(.285,.235,.218)),el(b-vec3(0.,-.44,0.),vec3(.248,.15,.205)),.11);${bare?'f=sm(f,el(vec3(abs(b.x)-.10,b.y+.20,b.z-.155),vec3(.105,.075,.07)),.04);f+=.010*S(.02,.0,abs(b.x))*S(0.,.2,b.z);f+=.008*S(.018,0.,abs(mod(b.y+.06,.085)-.0425))*S(.14,.1,abs(b.x))*step(b.y,-.27)*S(0.,.2,b.z);':'f+=.011*sin(b.y*21.+b.x*9.+2.*sin(b.x*7.+b.z*5.))*S(-.12,-.34,b.y)+.006*sin(b.x*27.+b.y*12.);f=min(f,max(el(b-vec3(0.,-.47,0.),vec3(.272,.14,.232)),abs(b.y+.50)-.022)-.008);'}o=U(o,vec2(f*.9,${bare?'0.':'2.'}));}o.x=min(o.x,cap(b,vec3(0.,-.10,0.),vec3(0.,.06,.01),.12,.12)+(o.x<9.?.0:0.));
      ${bare?'o=U(o,vec2(max(el(b-vec3(0.,-.47,0.),vec3(.285,.17,.24)),b.y+.42),3.));':'o=U(o,vec2(length(vec2(length(b.xz)-.150,b.y+.055))-.045,2.));'}
      ${has('robe')?'':`for(int i=0;i<2;i++){float s=i==0?-1.:1.,a=i==0?P1.z:P1.w;vec3 q=b-vec3(s*.135,-.50,0.);q.yz=rot(-a)*q.yz;float lf=cap(q,vec3(0.,.02,0.),vec3(s*.01,-.27,0.),.128,.108)+.009*sin(q.y*34.+q.x*14.+s)*S(.0,-.2,q.y);o=U(o,vec2(lf*.9,3.));o=U(o,vec2(length(vec2(length(q.xz-vec2(s*.01,0.))-.098,q.y+.315))-.024,3.));vec3 f=q-vec3(s*.012,-.395,.06);o=U(o,vec2(max(sm(el(f,vec3(.118,.095,.178)),el(f-vec3(0.,.055,-.07),vec3(.092,.085,.095)),.05),-f.y-.035),4.));o=U(o,vec2(bx(f-vec3(0.,-.050,.0),vec3(.088,.012,.140),.030),6.));for(int k=0;k<3;k++)o=U(o,vec2(cap(f,vec3(-.045,.088-.020*float(k),.03+.036*float(k)),vec3(.045,.088-.020*float(k),.03+.036*float(k)),.011,.011),6.));}`}
      vec3 l=vec3(0.),w=vec3(0.);for(int i=0;i<2;i++){float s=i==0?-1.:1.,a=i==0?P1.x:P1.y;vec3 sh=vec3(s*.265,-.13,0.);vec3 q=b-sh;vec3 e=vec3(s*.075,-.17*cos(a*.8),.17*sin(a*.8)),hn=e+vec3(-s*.02,-.17*cos(a+.35),.17*sin(a+.35));
        o=U(o,vec2(sm(cap(q,vec3(0.),e,.098,.085),cap(q,e,hn*.96,.085,.080),.05),${bare||has('tank')?'0.':'2.'}));{vec3 hh=q-hn*1.06;float G=${L.acc==='glove'?'10.':'0.'};float pm=sm(el(hh,vec3(.072,.082,.080)),cap(hh,vec3(-s*.05,.02,.045),vec3(-s*.012,.052,.088),.030,.026),.018);for(int k=0;k<4;k++){float v=-.050+.034*float(k);pm=sm(pm,cap(hh,vec3(s*.02,v,.065),vec3(-s*.045,v,.080),.023,.021),.012);}o=U(o,vec2(pm*.9,G));${bare||has('tank')?'':'vec3 cn=q-hn*.72;vec3 cd=normalize(hn-e);float cy_=dot(cn,cd);o=U(o,vec2(length(vec2(length(cn-cd*cy_)-.072,cy_))-.022,2.));'}}if(i==0){w=q-hn*1.06;w.yz=rot(-P3.x)*w.yz;}else l=q-hn*1.06;}
      ${H}${ex.map(k=>EX[k]||'').join('').replace(/BRD/g,brd)}${ACC[L.acc]||''}
      return vec2(o.x*.82,o.y);`};
  const mat=(L,ex)=>{const has=k=>ex.includes(k),W=L.hs==='robot',al=L.hs==='alien',dragon=L.acc==='dragon';
    const face=W?'':`{vec3 b=bo(p),h=hd(b);if(h.z>.05&&h.y>-.34&&length(h.xy)<.36){vec2 e=vec2(abs(h.x)-.145,h.y-.005);float sq=P2.w>.5?6.:1.;
      ${al?'float d=length(vec2(e.x*.9+e.y*.35,e.y*1.1-e.x*.4))-.115;m.al=mix(m.al,vec3(.03,.02,.06),S(.01,-.01,d));m.ro=mix(m.ro,.08,S(.01,-.01,d));m.al=mix(m.al,vec3(1.),S(.01,-.01,length(e-vec2(.03,.05))-.022));'
      :`float ev=length(vec2(e.x,e.y*.72*sq))-.082;m.al=mix(m.al,vec3(1.,.99,.97),S(.008,-.008,ev)*step(P2.w,.5));vec2 u=e-vec2(-.012,-.004);if(h.x>0.)u.x=e.x-.02;else u.x=e.x+.02;float ir=length(vec2(u.x,u.y*.80*sq))-.064;m.al=mix(m.al,mix(vec3(.10,.05,.04),vec3(.42,.22,.12),S(.02,-.05,h.y)),S(.008,-.008,ir));m.ro=mix(m.ro,.12,S(.01,-.01,ev));m.al=mix(m.al,vec3(.02,.01,.03),S(.006,-.006,length(vec2(u.x,u.y*.85*sq))-.038));m.al=mix(m.al,vec3(1.),S(.006,-.006,length(u-vec2(-.016,.030))-.018)*step(P2.w,.5));
        float br=abs(h.y-.125-.02*P2.w+.5*(abs(h.x)-.14)*(abs(h.x)-.14)*${has('low')?'-6.':'3.'})-.016;m.al=mix(m.al,CH*.55,S(.008,-.008,max(br,abs(abs(h.x)-.15)-.075))*${L.hs==='mask'||L.hs==='mask2'||L.hs==='wrap'?'0.':'1.'});`}
      ${has('snout')?'':`vec2 q=vec2(h.x,h.y+.175-.55*h.x*h.x*(P2.w>.5?-2.:1.));float mo=P3.y>.5?max(length(q*vec2(1.,1.15))-.062,-9.):max(abs(q.y)-.012,abs(q.x)-.065);m.al=mix(m.al,P3.y>.5?vec3(.45,.05,.08):CS*vec3(.52,.28,.26),S(.008,-.008,mo));`}
      m.al=mix(m.al,vec3(1.,.42,.40),.34*S(.085,.02,length(vec2(abs(h.x)-.215,(h.y+.095)*1.2))));}}`;
    return `if(id<.5){m=M(CS*(.97+.05*ns(p*60.)),.46,0.,.45,.05);${face}}
    else if(id<1.5){vec3 h=hd(bo(p));float a=atan(h.x,h.z+.10),g=abs(sin(a*7.+h.y*3.)),s=sin(a*90.+h.y*14.+ns(p*16.)*5.);m=M(CH*(.66+.34*S(0.,.6,g))*(.90+.16*s*s),.30+.14*s*s,0.,.22,.05);}
    else if(id<2.5){vec3 b=bo(p);float wv=sin(b.x*210.)*sin(b.y*210.);m=M(CT*(.93+.08*ns(p*30.)+.05*wv),.74,0.,.16,.03);m.al*=mix(1.,.72,S(.010,.002,abs(b.y+.478))*step(.18,length(b.xz)));${has('stripe')?'m.al=mix(m.al,vec3(.95),step(.0,sin(b.y*44.)));':''}${has('bare')||has('robe')?'':'if(b.z>.08&&abs(b.x)<.30){float z=abs(b.x)-.006;m.al*=mix(1.,.62,S(.012,-.002,z)*step(b.y,-.10));float bt=length(vec2(b.x-.04,mod(b.y,.13)-.065))-.018;m.al=mix(m.al,vec3(1.,.95,.86),S(.006,-.006,bt)*step(b.y,-.12)*step(-.46,b.y));}'}${has('rip')?'m.al*=mix(1.,.25,S(.62,.70,ns(b*vec3(9.,5.,9.))));':''}}
    else if(id<3.5){{vec3 c=bo(p);m=M(CB*(.90+.10*ns(p*26.)+.07*sin((c.x+c.y)*190.)),.76,0.,.12,.03);}${has('robe')?'vec3 b=bo(p);m.al=mix(m.al,vec3(1.,.78,.30),S(-.80,-.83,b.y));':''}}
    else if(id<4.5)m=M(vec3(.40,.22,.12)*(.75+.5*wood(p.yx*vec2(5.,2.))),.42,0.,.06,.03);
    else if(id<5.5)m=M(CC,.22,.25,.08,.06);
    else if(id<6.5)m=M(vec3(.97,.95,.92)*(.95+.06*ns(p*40.)),.6,0.,.20,.06);
    else if(id<7.5)m=M(vec3(.78,.83,.93),.17,.88,0.,.07);
    else if(id<8.5)m=M(vec3(.10,.09,.14),.30,.10,.02,.03);
    else if(id<9.5)m=M(vec3(1.,.78,.26),.18,.85,0.,.09);
    else if(id<10.5)m=M(${['vac','umbrella'].includes(L.acc)?'vec3(.25,.46,.86)':L.acc==='board'?'vec3(.20,.72,.66)':'vec3(.92,.15,.20)'}*(.94+.08*ns(p*26.)),.36,0.,.16,.07);
    else if(id<12.5)m=M(vec3(.56,.08,.16)*(.85+.25*ns(p*vec3(12.,3.,12.))),.6,0.,.2,.05);
    else if(id<13.5)m=M(vec3(.80,1.,.20),.5,0.,.2,.22);
    else if(id<14.5)m=M(vec3(.35,.95,1.),.12,0.,.5,1.05);
    else if(id<15.5)m=M(vec3(1.,.90,.52),.5,0.,.25,.12);
    else if(id<16.5)m=M(vec3(.60,.36,.22),.16,0.,.5,.08);
    else if(id<17.5)m=M(vec3(.78,.24,.12)*(.8+.35*ns(p*14.)),.24,0.,.35,.05);
    else if(id<18.5)m=M(vec3(1.,.36,.14),.2,0.,.6,.7);
    else if(id<19.5)m=M(vec3(.92,.20,.12),.24,.1,.2,.08);
    else if(id<20.5)m=M(vec3(.62,.95,.74),.14,.75,0.,.12);
    else m=M(mix(vec3(1.,.30,.06),vec3(1.,.86,.36),S(-.2,.9,p.y)),.5,0.,.4,.45);`};
  /* 影格：0 1 站、2–5 走、6 7 出手、8 受傷、9 倒地、10 施法 */
  const F=[[.62,.35,0,0, 0,0,0,0, .22,0],[.68,.40,0,0, .01,-.018,.02,0, .24,0],
    [.95,-.25,-.60,.60, .10,.03,0,0, .35,0],[.70,.30,.05,-.10, .10,-.01,0,0, .30,0],[.35,.95,.60,-.60, .10,.03,0,0, .15,0],[.70,.30,-.05,.10, .10,-.01,0,0, .30,0],
    [2.75,.75,.25,-.30, -.14,.01,-.05,0, -.55,0],[1.40,-.35,-.45,.50, .24,-.02,.06,0, 1.35,1],
    [.15,1.2,.30,-.15, -.24,0,-.22,1, .55,1],[.35,.35,.1,-.1, 0,0,-.05,1, .5,0],[2.35,2.2,0,0, -.06,.03,-.12,0, .10,1]];
  let lw=0;const EXT=1.24,CY=.20;
  function fig(L,px,one){const ex=(L.ex||[]).slice(),k=[L.hs,L.acc,ex.join('.'),L.sk,L.hr,L.tp,L.bt,L.hc,px,one?1:0].join('|');let v=mem.get(k);if(v)return v;const col=c=>BAKE.rgb(deep(c||'#888888')),U={CS:BAKE.rgb(L.sk||'#f0c8a0'),CH:col(L.hr),CT:col(L.tp),CB:col(L.bt),CC:col(L.hc||L.hr)};
    const arms=ex.includes('arms');
    v=S.strip('t12f'+[L.hs,L.acc,ex.join('.'),L.hr==='#1a1a1a'?1:0].join('.'),map(L,ex),mat(L,ex),one?1:11,px,{light:'day',ext:EXT,cy:CY,tilt:.12,k:.76,steps:110,pre:PRE,id:k,u:i=>{const q=F[i],a=q.slice();if(arms&&i<6){a[0]=a[1]=1.45}if(L.acc==='case'||L.acc==='vac')a[8]=i===7?1.2:0;return Object.assign({P1:a.slice(0,4),P2:a.slice(4,8),P3:[a[8],a[9],0,0]},U)}});
    if(mem.size>60)mem.delete(mem.keys().next().value);mem.set(k,v);return v}
  /* 畫一個人：x y 腳底，h 身高（腳底到頭頂），f 左右 */
  const frame=(pose,ph,t)=>pose==='walk'?2+((ph!==null&&ph!==undefined?ph*2+((t*8|0)%2):(t*9|0))%4):pose==='atk'?(ph?7:7):pose==='wind'||pose==='bow'?6:pose==='bow2'?7:pose==='hurt'?8:pose==='ko'?9:pose==='cast'||pose==='cheer'||pose==='wave'?10:pose==='guard'?6:((t*1.7|0)%2);
  function draw(c,L,x,y,h,f,pose,ph,o){o=o||{};const px=o.px||(h>64?256:h>34?150:92),now=performance.now();if(now-lw>9){lw=now;S.warm(4)}const s=S.need(fig(L,px)),u=h/1.80,z=u*EXT*2;if(!s.at(0))return false;const t=performance.now()/1000+x*.013,i=s.done>=s.n?frame(pose,ph,t):0;
    c.save();c.translate(x,y);if(f<0)c.scale(-1,1);s.draw(c,i,-z/2,-(CY+.95)*u-z/2+0*u+.0,z,z);if(o.flash){c.globalCompositeOperation='lighter';c.globalAlpha=.75;s.draw(c,i,-z/2,-(CY+.95)*u-z/2,z,z)}c.restore();return true}
  /* 街上的小路人（黑洞吞吞）：畫面上只有三十幾個點高，只算走路四格和逃跑一格，小小一張一次算完。
     還沒算好回傳 false（先用簡單畫法）；每格算幾個由 tinyWork 控制，不會卡在同一格 */
  const TN=[2,3,4,5,8],TPX=48,TM=new Map(),TQ=[];
  function tinyOf(L){let s=L._tn;if(s)return s;const ex=(L.ex||[]).slice(),k=[L.hs,L.acc,ex.join('.'),L.sk,L.hr,L.tp,L.bt,L.hc].join('|');s=TM.get(k);if(!s){if(TM.size>240)TM.delete(TM.keys().next().value);const col=c=>BAKE.rgb(deep(c||'#888888'));
      TM.set(k,s={im:null,rd:-1,q:0,bake(){s.q=0;s.rd=S.rdy();const im=S.sheet('t12f'+[L.hs,L.acc,ex.join('.'),L.hr==='#1a1a1a'?1:0].join('.'),map(L,ex),mat(L,ex),TPX,TN.length,{light:'day',ext:EXT,cy:CY,tilt:.12,k:.76,steps:110,pre:PRE,u:{CS:BAKE.rgb(L.sk||'#f0c8a0'),CH:col(L.hr),CT:col(L.tp),CB:col(L.bt),CC:col(L.hc||L.hr)}},i=>{const a=F[TN[i]];return{P1:a.slice(0,4),P2:a.slice(4,8),P3:[a[8],a[9],0,0]}});if(im)s.im=im}})}
    return L._tn=s}
  const tinyPrep=(L,now)=>{const s=tinyOf(L);if(s.rd!==S.rdy()){if(!s.q){s.q=1;now?TQ.unshift(s):TQ.push(s)}else if(now&&s.q<2){s.q=2;TQ.splice(TQ.indexOf(s),1);TQ.unshift(s)}}return s},tinyWork=n=>{while(n-->0&&TQ.length)TQ.shift().bake();return TQ.length};
  function tiny(c,L,x,y,h,f,pose,ph){const s=tinyPrep(L,1);if(!s.im)return false;const u=h/1.80,z=u*EXT*2,i=Math.max(0,TN.indexOf(frame(pose,ph,performance.now()/1000+x*.013)));c.save();c.translate(x,y);if(f<0)c.scale(-1,1);c.drawImage(s.im,i*TPX,0,TPX,TPX,-z/2,-(CY+.95)*u-z/2,z,z);c.restore();return true}
  const st=(k,f)=>{let v=mem.get(k);if(!v){v=f();mem.set(k,v)}return v};
  /* 戰馬：4 格奔跑，朝右前方；C 毛色、C2 馬鎧 */
  const HO=[`p.xz=rot(.62)*p.xz;p.y+=.05*sin(t);vec3 q=vec3(abs(p.x),p.yz);vec2 o=vec2(sm(sm(el(p-vec3(0.,.02,-.10),vec3(.30,.31,.52)),el(p-vec3(0.,.10,.28),vec3(.25,.27,.26)),.12),cap(p,vec3(0.,.18,.40),vec3(0.,.58,.66),.19,.13),.12),0.);
      vec3 h=p-vec3(0.,.64,.78);h.yz=rot(.60)*h.yz;o.x=sm(o.x,sm(el(h,vec3(.135,.15,.19)),el(h-vec3(0.,-.03,.22),vec3(.10,.105,.13)),.08),.06);o=U(o,vec2(cap(q,vec3(.075,.74,.62),vec3(.10,.92,.58),.055,.012),0.));o=U(o,vec2(length(vec3(abs(h.x)-.125,h.y-.04,h.z-.04))-.035,2.));
      o=U(o,vec2(max(abs(p.x)-.05,length(p.yz-vec2(.46,.40))-.24-.03*sin(atan(p.y-.46,p.z-.40)*14.))*.8,1.));{vec3 k=p-vec3(0.,.12,-.60);k.yz=rot(-.5-.2*sin(t))*k.yz;o=U(o,vec2(el(k-vec3(0.,-.22,-.04),vec3(.10,.34,.11)),1.));}
      for(int i=0;i<4;i++){float f=float(i);float s=mod(f,2.)<.5?-1.:1.,z=i<2?.30:-.42;float a=.75*sin(t+f*2.2+(i<2?0.:1.2));vec3 l=p-vec3(s*.17,-.14,z);l.yz=rot(-a)*l.yz;o=U(o,vec2(cap(l,vec3(0.),vec3(0.,-.30,0.),.105,.07),0.));vec3 m2=l-vec3(0.,-.30,0.);m2.yz=rot(.5+.4*sin(t+f*2.2))*m2.yz;o=U(o,vec2(cap(m2,vec3(0.),vec3(0.,-.27,0.),.065,.055),0.));o=U(o,vec2(cap(m2,vec3(0.,-.27,0.),vec3(0.,-.34,.02),.07,.08),2.));}
      o=U(o,vec2(max(el(p-vec3(0.,.02,-.10),vec3(.33,.345,.40)),-.06-p.y),3.));o=U(o,vec2(length(vec2(length(p.xy-vec2(0.,.16))-.255,(p.z-.44)*.8))-.035,4.));o=U(o,vec2(cap(q,vec3(.13,.62,.86),vec3(.13,.70,.70),.02,.02),4.));return vec2(o.x*.75,o.y);`,
    `if(id<.5)m=M(C*(.85+.25*fb(p*5.)),.42,0.,.18,.04);else if(id<1.5)m=M(C*.35+vec3(.02),.5,0.,.1,.03);else if(id<2.5)m=M(vec3(.06,.05,.07),.18,0.,0.,0.);else if(id<3.5){m=M(C2*(.9+.12*ns(p*26.)),.55,0.,.12,.06);m.al=mix(m.al,vec3(1.,.8,.34),S(.02,-.01,p.y+.02));}else m=M(vec3(1.,.78,.28),.2,.85,0.,.08);`];
  const horse=(c,c2)=>st('ho'+c+c2,()=>S.strip('t12ho',HO[0],HO[1],6,170,{light:'day',ext:1.14,cy:.06,tilt:.18,k:.76,steps:110,C:deep(c),C2:deep(c2)}));
  /* 衝車：正面朝下方，鐵頭巨木 */
  const RM=[`vec2 o=vec2(9.,0.);vec3 q=vec3(abs(p.x),p.yz);float rf=max(abs(q.x*.62+p.y-.44)*.85-.035,max(q.x-.68,abs(p.z)-.62));o=U(o,vec2(rf,0.));o=U(o,vec2(bx(q-vec3(.52,-.12,0.),vec3(.05,.34,.56),.02),1.));o=U(o,vec2(bx(p-vec3(0.,-.42,0.),vec3(.58,.06,.60),.02),1.));
      float a=.10*sin(t);o=U(o,vec2(max(length(p.xy-vec2(0.,-.10))-.17,abs(p.z-.20-a)-.62),1.));o=U(o,vec2(sm(length((p-vec3(0.,-.10,.86+a))*vec3(1.,1.,.8))-.19,cap(p,vec3(0.,-.10,.9+a),vec3(0.,-.12,1.12+a),.10,.02),.08),2.));o=U(o,vec2(max(length(p.xy-vec2(0.,-.10))-.20,abs(p.z-.66-a)-.05),2.));
      for(int i=0;i<2;i++){float z=i==0?.40:-.40;vec3 w=q-vec3(.66,-.50,z);o=U(o,vec2(max(length(w.yz)-.24,abs(w.x)-.055)-.01,1.));o=U(o,vec2(length(vec2(length(w.yz)-.23,w.x))-.035,2.));o=U(o,vec2(length(w-vec3(.05,0.,0.))-.075,3.));}return vec2(o.x*.8,o.y);`,
    `if(id<.5){float f=fract(p.z*6.);m=M(mix(C*.6,C*1.1,f)*(.8+.3*ns(p*18.)),.7,0.,.1,.04);}else if(id<1.5)m=M(vec3(.46,.27,.13)*(.6+.7*wood(p.yz*vec2(3.,2.))),.6,0.,.06,.03);else if(id<2.5)m=M(vec3(.40,.43,.52),.26,.85,0.,.05);else m=M(vec3(1.,.76,.28),.2,.85,0.,.06);`];
  const ram=c=>st('rm'+c,()=>S.strip('t12rm',RM[0],RM[1],6,170,{light:'day',ext:1.16,cy:-.06,tilt:.50,k:.76,C:deep(c)}));
  /* 車駕：紅柱金頂的華蓋車，小主公坐在裡面 */
  const WG=[`vec2 o=vec2(9.,0.);vec3 q=vec3(abs(p.x),p.yz);o=U(o,vec2(bx(p-vec3(0.,-.40,0.),vec3(.98,.13,.40),.04),0.));o=U(o,vec2(bx(p-vec3(0.,-.40,.41),vec3(.94,.025,.02),.01),1.));o=U(o,vec2(bx(p-vec3(0.,-.29,.41),vec3(1.,.025,.025),.01),1.));o=U(o,vec2(cap(q,vec3(.70,-.30,.30),vec3(.70,.30,.30),.045,.045),2.));o=U(o,vec2(cap(q,vec3(.70,-.30,-.30),vec3(.70,.30,-.30),.045,.045),2.));
      {float y=p.y-.30;float r=max(abs(p.x)*.62,abs(p.z)*1.10);float cv=.62-y*.95+.32*y*y;o=U(o,vec2(max(max(r-cv,-y-.02),y-.46)*.62,3.));o=U(o,vec2(max(max(abs(p.x)-1.02,abs(p.z)-.58),abs(y+.03)-.045)-.01,1.));o=U(o,vec2(length(p-vec3(0.,.80,0.))-.085,1.));vec3 f=vec3(mod(p.x+.09,.18)-.09,y+.13,p.z-.57);o=U(o,vec2(max(el(f,vec3(.07,.10,.02)),abs(p.x)-.98),4.));}
      for(int i=0;i<2;i++){vec3 w=p-vec3(i==0?-.62:.62,-.62,.46);float r=length(w.xy);o=U(o,vec2(length(vec2(r-.28,w.z))-.050,2.));float a=atan(w.y,w.x)+t/6.;float s=abs(mod(a,1.0472)-.5236)*r;o=U(o,vec2(max(max(s-.022,abs(w.z)-.025),r-.27),1.));o=U(o,vec2(length(w)-.085,1.));}
      vec3 h=p-vec3(0.,-.06+.01*sin(t),.22);o=U(o,vec2(length(h)-.19,5.));o=U(o,vec2(el(h-vec3(0.,-.24,-.02),vec3(.20,.16,.15)),3.));o=U(o,vec2(max(el(h-vec3(0.,.03,-.03),vec3(.205,.20,.20)),.05-h.y),6.));o=U(o,vec2(bx(h-vec3(0.,.20,-.02),vec3(.13,.035,.09),.02),1.));return vec2(o.x*.78,o.y);`,
    `if(id<.5){float g=wood(p.xy*vec2(3.,2.));m=M(mix(vec3(.36,.13,.06),vec3(.66,.28,.12),g),.35,0.,.08,.04);}else if(id<1.5)m=M(vec3(1.,.76,.26),.18,.88,0.,.09);else if(id<2.5)m=M(vec3(.72,.08,.06),.28,.1,.05,.06);else if(id<3.5){m=M(vec3(1.,.70,.16)*(.86+.16*sin(p.x*26.)),.5,.1,.15,.10);}else if(id<4.5)m=M(vec3(.90,.10,.14),.6,0.,.2,.08);else if(id<5.5){m=M(vec3(1.,.82,.66),.45,0.,.5,.08);vec2 e=vec2(abs(p.x)-.075,p.y+.055);m.al=mix(m.al,vec3(.08,.04,.05),S(.004,-.004,length(e*vec2(1.,.75))-.032)*step(.2,p.z));m.al=mix(m.al,vec3(1.,.4,.4),.5*S(.05,.01,length(e-vec2(.045,-.06))));m.al=mix(m.al,vec3(.6,.1,.1),S(.004,-.004,length(vec2(p.x,p.y+.135)*vec2(1.,1.6))-.028)*step(.2,p.z));}else m=M(vec3(.09,.06,.07),.35,0.,.1,.03);`];
  const wagon=()=>st('wg',()=>S.strip('t12wg',WG[0],WG[1],6,300,{light:'day',ext:1.10,cy:-.02,tilt:.24,k:.8,steps:110}));
  return{horse,ram,wagon,fig,draw,tiny,tinyPrep,tinyWork,F,EXT,CY,HAIR,EX,ACC}})();
