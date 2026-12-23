/* ===== 遊戲中精緻畫面（三）：立體魔物與冒險者 =====
   每隻都是用距離場（SDF）捏出來的立體造型，打光、透光、反光後烘成影格，遊戲中只貼圖。
   MONB.get(種類, 主色, 裝飾階級 1～3, 圖寬) → 影格圖集；種類 0～5 魔物、10～14 冒險者。圖的範圍是身體半徑的 ±ext(種類) 倍。 */
const MONB=(()=>{
  const LIB=`uniform vec3 C;uniform float t,A,L;
#define S(a,b,x) smoothstep(a,b,x)
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ss(float a,float b,float k){return -sm(-a,b,k);}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0<.001?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* 皇冠：5 階魔物、勇者用 */
float crown(vec3 p,float r){float a=atan(p.z,p.x),h=.10+.10*abs(cos(a*2.5));vec2 d=vec2(abs(length(p.xz)-r-p.y*.15)-.025,abs(p.y-h*.5)-h*.5);return (min(max(d.x,d.y),0.)+length(max(d,0.))-.02)*.7;}
`;
  /* 材質編號：1 主體 2 眼白 3 深色 4 主色副體 5 金 6 鋼 7 發光 8 布料 9 皮膚 10 木頭 11 象牙 12 紅布 */
  const EYES=(y,x,r,z)=>`d=U(d,vec2(el(q-vec3(${x},${y},${z}),vec3(${r},${r}*1.12,${r}*.6)),2.));`;
  const EY={};
  const MAPS={
    /* 火焰小鬼：圓身、尖耳、火焰頭髮、小手 */
    0:[`float b=sin(t)*.03;p.y-=b;vec3 q=vec3(abs(p.x),p.yz);
      float s=el(p-vec3(0,-.12,0),vec3(.80-b*.6,.74+b,.68));
      s=sm(s,cap(q,vec3(.62,.05,-.05),vec3(1.22,.46+.05*sin(t),-.12),.20,.03),.16);
      s=sm(s,cap(q,vec3(.62,-.42,.2),vec3(.80,-.52+A*.5,.52),.15,.17),.12);
      s=sm(s,el(q-vec3(.34,-.86,.12),vec3(.23,.14,.28)),.10);
      vec2 d=vec2(s,1.);
      d=U(d,vec2(cap(q,vec3(.36,.50,.22),vec3(.52,.86,.16),.10,.02),11.));
      vec3 f=p-vec3(0,.52,-.02);f.x+=.10*sin(f.y*4.-t)*max(0.,f.y+.1);f.z+=.05*cos(f.y*5.-t);
      float fl=cap(f,vec3(0,-.05,0),vec3(0,.72+.08*sin(t*2.),0),.36,.015);
      vec3 f2=vec3(abs(f.x)-.24,f.yz);fl=sm(fl,cap(f2,vec3(0,-.05,0),vec3(.10,.36+.06*sin(t*2.+1.),0),.20,.01),.12);
      d=U(d,vec2(fl*.75,7.));`,.02,.31,.20,.56],
    /* 酸液史萊姆：水滴身、流下來的黏液、透明 */
    1:[`float b=sin(t)*.05;vec3 q=vec3(abs(p.x),p.yz);
      float s=el(p-vec3(0,-.22,0),vec3(.86+b*.7,.78-b,.76));s=sm(s,cap(p,vec3(0,.2,0),vec3(.10*sin(t),.84-b,0),.34,.05),.38);
      s=sm(s,el(p-vec3(0,-.80,.05),vec3(1.02+b,.20,.88)),.26);
      s=sm(s,length(p-vec3(-.86,-.82,.36))-.15,.14);s=sm(s,length(p-vec3(.80,-.86,.52))-.12,.14);
      s=max(s,-p.y-.98);
      vec2 d=vec2(s,1.);
      if(L>1.5)d=U(d,vec2(length(vec3(abs(p.x)-.94,p.y-.12-.08*sin(t+p.x*2.),p.z))-.10,1.));`,-.10,.30,.21,.62],
    /* 冰霜幽靈：飄動的裙襬、頭上冰晶 */
    2:[`float b=sin(t)*.05;p.y-=b;vec3 q=vec3(abs(p.x),p.yz);
      float w=.07*sin(atan(p.z,p.x)*6.+t)*S(.0,-.9,p.y);
      float r=.66+.16*S(.3,-.9,p.y)+w;float s=el(p-vec3(0,.12,0),vec3(.68,.74,.62));
      vec3 k=p-vec3(0,-.42,0);float cy=(length(k.xz*vec2(1.,1.08))-r)*.8;cy=max(cy,abs(k.y)-.50+w*1.2);s=sm(s,cy,.16);
      s=sm(s,cap(q,vec3(.60,-.10,.2),vec3(.92,-.18+A*.5+.05*sin(t+1.),.42),.15,.10),.14);
      vec2 d=vec2(s*.85,1.);
      float ic=9.;for(int i=0;i<5;i++){float a=float(i)-2.;vec3 g=p-vec3(a*.24,.74-abs(a)*.10,.05);g.xy=rot(-a*.30)*g.xy;float h=(i==2?.46:.32)+(L>2.5?.12:0.);g.y-=h*.5;ic=min(ic,max(max(dot(abs(g.xz),vec2(.8,.6)),dot(abs(g.xz),vec2(.45,.9)))-.10*S(h*.62,-h*.3,g.y),abs(g.y)-h*.6));}
      d=U(d,vec2(ic*.8,4.));`,.12,.27,.17,.55],
    /* 雷電蝙蝠：毛球身、大翅膀 */
    3:[`float b=sin(t*2.)*.05;p.y-=b;vec3 q=vec3(abs(p.x),p.yz);
      float s=el(p-vec3(0,-.05,0),vec3(.66,.64,.60));s+=.018*sin(p.x*22.)*sin(p.y*20.+p.x*6.)*sin(p.z*22.);
      s=sm(s,cap(q,vec3(.34,.42,0),vec3(.52,.98,-.05),.20,.03),.12);
      s=sm(s,el(q-vec3(.20,-.72,.12),vec3(.12,.12,.18)),.08);
      vec2 d=vec2(s,1.);
      vec3 g=q-vec3(.50,.05,-.12);float a=.35+.55*sin(t*2.);g.xy=rot(-a*.45)*g.xy;g.z+=g.x*.25;
      float u=g.x;float up=.46*S(-.1,.45,u)-.50*max(0.,u-.45)*max(0.,u-.45)*2.;float lo=-.10-.34*S(0.,.5,u)+.16*abs(sin(u*7.2+.4))+max(0.,u-.7)*.9;
      float wg=max(max(g.y-up,lo-g.y)*.62,max(-u,u-1.08));wg=max(wg,abs(g.z)-.035);
      d=U(d,vec2(wg*.8,8.));d=U(d,vec2(cap(g,vec3(0,.0,.02),vec3(.45,.44,.02),.06,.045),1.));d=U(d,vec2(cap(g,vec3(.45,.44,.02),vec3(1.04,.02,.02),.045,.02),1.));
      vec3 z=p-vec3(0,.70,.12);z.xy=rot(.25)*z.xy;float bo=min(bx(z-vec3(.06,.16,0),vec3(.05,.17,.05),.01),min(bx(z-vec3(0,.0,0),vec3(.13,.04,.05),.01),bx(z-vec3(-.06,-.14,0),vec3(.045,.16,.05),.01)));
      d=U(d,vec2(bo,7.));`,.02,.25,.19,.50],
    /* 招財哥布林：大耳、腰帶、抱金幣 */
    4:[`float b=sin(t)*.03;p.y-=b;vec3 q=vec3(abs(p.x),p.yz);
      float s=el(p-vec3(0,.10,0),vec3(.76,.66,.62));s=sm(s,el(p-vec3(0,-.52,0),vec3(.58,.42,.50)),.16);
      s=sm(s,cap(q,vec3(.60,.12,-.05),vec3(1.34,.36+.06*sin(t),-.15),.22,.03),.14);
      s=sm(s,el(p-vec3(0,-.02,.66),vec3(.13,.11,.16)),.08);
      s=sm(s,el(q-vec3(.30,-.90,.12),vec3(.22,.12,.28)),.08);
      s=sm(s,cap(q,vec3(.50,-.36,.1),vec3(.42,-.50,.56),.13,.13),.10);
      vec2 d=vec2(s,1.);d=U(d,vec2(tor((p-vec3(0,-.62,0))*vec3(1.,.7,1.1),.56,.075),10.));
      vec3 g=p-vec3(.0,-.50+.04*sin(t*2.),.72);g.yz=rot(1.45)*g.yz;d=U(d,vec2(cyl(g,.27,.055,.02),5.));
      d=U(d,vec2(tor(q-vec3(.96,.10,-.05),.09,.025),5.));
      d=U(d,vec2(cap(q,vec3(.13,-.20,.60),vec3(.13,-.10,.64),.05,.02),11.));`,.20,.29,.19,.52],
    /* 熔岩毒龍：角、吻、裂紋發光、背後小翅 */
    5:[`float b=sin(t)*.04;p.y-=b;vec3 q=vec3(abs(p.x),p.yz);
      float s=el(p-vec3(0,.06,0),vec3(.72,.64,.62));s=sm(s,el(p-vec3(0,-.50,-.05),vec3(.66,.48,.56)),.18);
      s=sm(s,el(p-vec3(0,-.10-A*.1,.62),vec3(.36,.24,.34)),.14);
      s=sm(s,el(q-vec3(.36,-.90,.18),vec3(.25,.13,.30)),.08);
      s=sm(s,length(vec3(q.x-.16,p.y-.06,p.z-.86))-.07,.06);
      vec2 d=vec2(s,1.);
      d=U(d,vec2(min(cap(q,vec3(.36,.52,-.05),vec3(.62,.86,-.12),.13,.09),cap(q,vec3(.62,.86,-.12),vec3(.56,1.22,-.02),.09,.015)),11.));
      d=U(d,vec2(cap(q,vec3(.70,.0,0.),vec3(1.0,.12,-.05),.10,.02),11.));
      vec3 g=q-vec3(.52,-.10,-.35);g.xy=rot(-.2-.25*sin(t*1.))*g.xy;float u=g.x;float wg=max(max(g.y-.62*S(-.1,.6,u)-.05,-.10-.10*S(0.,.6,u)+.12*abs(sin(u*7.))-g.y)*.6,max(-u,u-1.0));wg=max(wg,abs(g.z)-.035);d=U(d,vec2(wg*.8,8.));
      d=U(d,vec2(cap(p,vec3(0,.66,.1),vec3(0,.92,-.05),.12,.02),7.));
      d=U(d,vec2(cap(q,vec3(.18,-.28,.80),vec3(.18,-.17,.84),.05,.015),11.));`,.20,.31,.18,.52]};
  /* 冒險者共用骨架：大頭、小身體、走路擺手擺腳；A=攻擊 */
  const HU=(o)=>`float st=sin(t),bb=abs(cos(t))*.05;p.y-=bb;vec3 q=vec3(abs(p.x),p.yz);
      vec2 d=vec2(el(p-vec3(0,.34,0),vec3(.50,.47,.46)),9.);
      float bd=cap(p,vec3(0,-.12,0),vec3(0,-.46,0),.27,.${o.fat||34});d=U(d,vec2(bd,${o.body||8}.));
      vec3 lf=p-vec3(-.19,-.60,.0),lr=p-vec3(.19,-.60,.0);float a=st*.32;
      d=U(d,vec2(min(cap(lf,vec3(0),vec3(0,-.26+max(0.,a)*.3,a),.14,.13),cap(lr,vec3(0),vec3(0,-.26+max(0.,-a)*.3,-a),.14,.13)),${o.leg||3}.));
      vec3 hR=vec3(.52,-.34+st*.05+A*.55,.24+A*.25),hL=vec3(-.52,-.34-st*.05,.26);
      d=U(d,vec2(min(cap(p,vec3(.30,-.10,0),hR,.12,.11),cap(p,vec3(-.30,-.10,0),hL,.12,.11)),${o.arm||8}.));
      d=U(d,vec2(min(length(p-hR)-.125,length(p-hL)-.125),${o.hand||9}.));${o.x}`;
  const SWORD=(len,w)=>`{vec3 g=p-hR;g.xy=rot(.30+A*.45)*g.xy;g.yz=rot(.2)*g.yz;float bl=max(bx(g-vec3(0,.12+${len}*.5,0),vec3(${w}*max(.0,min(1.,(${len}+.14-g.y)*4.)),${len}*.5,.03),.01),-9.);d=U(d,vec2(bl*.8,6.));d=U(d,vec2(bx(g-vec3(0,.10,0),vec3(.17,.035,.05),.02),5.));d=U(d,vec2(cap(g,vec3(0,-.13,0),vec3(0,.10,0),.035,.035),10.));}`;
  Object.assign(MAPS,{
    10:[HU({body:8,arm:6,leg:3,hand:3,x:`float hm=max(el(p-vec3(0,.40,-.02),vec3(.57,.54,.53)),-bx(p-vec3(0,.22,.45),vec3(.36,.20,.30),.08));d=U(d,vec2(hm,6.));d=U(d,vec2(bx(p-vec3(0,.52,.49),vec3(.045,.22,.06),.02),5.));
      vec3 f=p-vec3(0,.90,-.05);f.z+=.1*sin(f.y*6.-t);d=U(d,vec2(el(f-vec3(0,.12,-.12),vec3(.09,.25,.28)),12.));d=U(d,vec2(tor(p-vec3(0,-.42,0),.32,.05),10.));`+SWORD('.62','.075')}),.26,.18,.10,.40],
    11:[HU({body:8,arm:8,leg:10,hand:9,fat:30,x:`float hd=max(sm(el(p-vec3(0,.38,-.05),vec3(.60,.56,.54)),cap(p,vec3(0,.7,-.2),vec3(0,.98,-.5),.26,.03),.2),-el(p-vec3(0,.26,.52),vec3(.40,.34,.42)));d=U(d,vec2(hd,1.));
      d=U(d,vec2(el(p-vec3(0,-.10,.0),vec3(.42,.16,.36)),1.));`+SWORD('.34','.06')}),.26,.18,.10,.40],
    12:[HU({body:6,arm:6,leg:6,hand:6,fat:42,x:`float hm=max(cyl(p-vec3(0,.36,0),.54,.46,.18),-bx(p-vec3(0,.34,.5),vec3(.40,.055,.2),.02));d=U(d,vec2(hm,6.));d=U(d,vec2(bx(p-vec3(0,.30,.50),vec3(.04,.36,.07),.02),5.));d=U(d,vec2(el(q-vec3(.50,-.06,0),vec3(.24,.20,.26)),6.));
      vec3 g=p-vec3(-.34+A*.2,-.38,.52+A*.15);g.xz=rot(.25)*g.xz;float sh=max(el(g-vec3(0,0,-.32),vec3(.60,.72,.42)),-g.z-.05);d=U(d,vec2(sh,8.));d=U(d,vec2(max(abs(sh)-.035,abs(g.z+.02)-.05),5.));d=U(d,vec2(el(g-vec3(0,0,.10),vec3(.15,.15,.09)),5.));`}),.34,.17,.085,.44],
    13:[HU({body:8,arm:8,leg:3,hand:9,fat:30,x:`d=U(d,vec2(max(el(p-vec3(0,.38,-.03),vec3(.55,.52,.50)),-bx(p-vec3(0,.28,.5),vec3(.5,.13,.3),.05)),1.));
      vec3 g=p-vec3(0,1.06+bb,0);d=U(d,vec2(bx(g,vec3(.52,.22,.34),.05),10.));d=U(d,vec2(max(el(g-vec3(0,.18,0),vec3(.54,.26,.36)),-g.y+.16),10.));d=U(d,vec2(min(bx(vec3(abs(g.x)-.34,g.y-.05,g.z),vec3(.045,.36,.37),.03),bx(g-vec3(0,.16,0),vec3(.54,.03,.36),.02)),5.));d=U(d,vec2(bx(g-vec3(0,.10,.36),vec3(.08,.10,.04),.02),5.));`}).replace('hL=vec3(-.52,-.34-st*.05,.26)','hL=vec3(-.50,.86,.12)').replace('hR=vec3(.52,-.34+st*.05+A*.55,.24+A*.25)','hR=vec3(.50,.86,.12)'),.28,.18,.10,.40],
    14:[HU({body:5,arm:5,leg:5,hand:6,fat:37,x:`vec3 k=p-vec3(0,-.36,-.34);k.z+=.06*sin(p.y*5.+t);d=U(d,vec2(bx(k,vec3(.46-p.y*.28,.56,.035),.03)*.7,12.));
      d=U(d,vec2(max(el(p-vec3(0,.44,-.08),vec3(.55,.50,.52)),-el(p-vec3(0,.20,.50),vec3(.44,.38,.46))),1.));d=U(d,vec2(crown((p-vec3(0,.78,-.02))*.9,.36),5.));
      d=U(d,vec2(el(q-vec3(.44,-.06,0),vec3(.24,.17,.26)),5.));d=U(d,vec2(length(p-vec3(0,-.22,.31))-.075,7.));`+SWORD('.95','.11')}),.30,.18,.10,.40]});
  const SRC=k=>()=>{const m=MAPS[k],[body,ey,ex,er,ez]=m,mon=k<6;
    return LIB+`
#define EC vec3(${ex.toFixed(3)},${ey.toFixed(3)},${ez.toFixed(3)})
#define ER ${er.toFixed(3)}
vec2 map(vec3 p){vec3 p0=p;${body}
  ${mon?`{float eb=${k===4?'sin(t)*.03':k===1?'0.':k===3?'sin(t*2.)*.05':k===2?'sin(t)*.05':k===5?'sin(t)*.04':'sin(t)*.03'};vec3 e=vec3(abs(p0.x),p0.y-eb,p0.z)-EC;d=U(d,vec2(el(e,vec3(ER,ER*1.15,ER*.62)),${k===2?'3.':'2.'}));
   ${k!==2?`d=U(d,vec2(cap(e,vec3(-ER*.95,ER*${k===1?'1.05':'.92'},ER*.35),vec3(ER*.9,ER*1.42,ER*.2),.045,.055),3.));`:''}
   if(L>2.5){d=U(d,vec2(crown((vec3(p0.x,p0.y-eb,p0.z)-vec3(${k===0?'0,.55,.34':k===1?'0,.62,0':k===2?'0,.64,.05':k===3?'0,.50,.05':'0,.62,.0'}))*.95,${k===1?'.27':k===0?'.30':'.36'}),5.));}
   ${k===4||k===0||k===3||k===5?`if(L>1.5)d=U(d,vec2(tor((p0-vec3(0,${k===3?'-.42':k===4?'-.30':'-.52'},0))*vec3(1.,.9,1.05),${k===3?'.50':k===4?'.56':'.66'},.06),5.));`:''}}`
   :`{vec3 e=vec3(abs(p0.x),p0.y-abs(cos(t))*.05,p0.z)-EC;d=U(d,vec2(el(e,vec3(ER*.72,ER*1.15,ER*.5)),3.));}`}
  return d;}
vec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){
  vec2 u=v*${k>=3&&k<=5?'2.0':'1.7'};vec3 rd=normalize(vec3(0,${mon?'-.20':'-.30'},-1.)),up=normalize(cross(vec3(1,0,0),rd));vec3 ro=vec3(u.x,0,0)+up*u.y-rd*3.;
  float d=0.,id=0.;bool hit=false;float mn=9.;
  for(int i=0;i<90;i++){vec2 h=map(ro+rd*d);mn=min(mn,h.x);if(h.x<.003){hit=true;id=h.y;break;}d+=h.x*.85;if(d>6.)break;}
  if(!hit){gl_FragColor=vec4(0);return;}
  vec3 p=ro+rd*d,n=nor(p);
  vec3 kl=normalize(vec3(-.55,.85,.62)),bl=normalize(vec3(.8,.25,-.45)),h=normalize(kl-rd);
  vec3 al=C;float jel=0.,met=0.,emi=0.,gl=.35,po=48.;
  if(id<1.5){jel=${k===1?'1.':k===2?'.9':k===0?'.35':'.18'};gl=${k===1||k===2?'1.2':'.45'};
    ${k===0||k===4?`al=mix(al,C*.55+vec3(.42,.34,.22),S(.62,.2,length((p.xy-vec2(0.,-.50))/vec2(.62,.50)))*step(0.,p.z)*.75);`:''}
    ${k===5?`float cr=ns(p*4.2)+.5*ns(p*8.5);float ck=S(.05,.0,abs(cr-.75));al=mix(vec3(.30,.07,.07),vec3(.44,.12,.08),ns(p*6.));al=mix(al,vec3(1.,.62,.25),S(.5,.1,length((p.xy-vec2(0.,-.52))/vec2(.55,.50)))*step(0.,p.z)*.8);emi=ck*(1.4+.5*sin(t+p.y*5.));al=mix(al,vec3(1.,.42,.06),ck);`:''}
    ${k===3?`al=al*vec3(1.05,.86,.55);al=mix(al,vec3(1.,.93,.74),S(.6,.25,length((p.xy-vec2(0.,-.28))/vec2(.60,.48)))*step(0.,p.z)*.8);`:''}
    ${k===2?`al=mix(mix(C,vec3(1),.45),C*.8,S(.5,-.9,p.y));`:''}
    ${k===14?`al=vec3(.92,.66,.22);gl=.6;`:''}
  }else if(id<2.5){vec3 e=vec3(abs(p.x),p.y,p.z)-EC;float sd=sign(p.x);vec2 g=e.xy/ER;g.x+=.12;g.y+=.10-A*.25;float r=length(g);
    al=vec3(1.,.99,.95);vec3 ir=mix(C*.55,C*1.25,S(.55,-.4,g.y));al=mix(al,ir,S(.62,.57,r));al=mix(al,vec3(.03,.02,.07),S(.36,.31,r));
    vec2 g1=vec2(g.x*sd,g.y);float hl=S(.20,.14,length(g1-vec2(-.20,.24)))+.7*S(.10,.06,length(g1-vec2(.20,-.22)));al=mix(al,vec3(1),min(hl,1.));emi=hl*.8;gl=1.;po=120.;}
  else if(id<3.5){al=vec3(.055,.045,.09);gl=.5;${mon?(k===2?`vec3 e=vec3(abs(p.x),p.y-sin(t)*.05,p.z)-EC;vec2 g=e.xy/ER;g.x*=sign(p.x);float hl=max(S(.34,.26,length(g-vec2(-.25,.42))),.7*S(.2,.13,length(g-vec2(.28,-.4))));al=mix(al,vec3(1),hl);emi=hl;`:''):`vec3 e=vec3(abs(p.x),p.y-abs(cos(t))*.05,p.z)-EC;float hl=S(.45,.3,length(e.xy/ER-vec2(-.2*sign(p.x),.45)))*step(EC.z-.06,p.z)*step(length(e.xy),ER*1.4);al=mix(al,vec3(1),hl);emi=hl;`}}
  else if(id<4.5){al=mix(vec3(.72,.95,1.),C,.35);jel=1.;gl=1.6;po=90.;}
  else if(id<5.5){al=vec3(1.,.72,.20);met=1.;}
  else if(id<6.5){al=${k===12?'mix(vec3(.55,.62,.74),C,.25)':'vec3(.74,.80,.90)'};met=.9;}
  else if(id<7.5){${k===0||k===5?`float fy=(p.y-.45)/.95;float fn=ns(vec3(p.x*5.,p.y*4.-t*.955,p.z*4.));al=mix(vec3(1.,.93,.45),vec3(1.,.30,.05),S(.0,.95,fy+fn*.35-.15));emi=1.;`:k===14?'al=vec3(.3,.8,1.);emi=.9;':'al=vec3(1.,.95,.55);emi=.9;'}}
  else if(id<8.5){al=${k===3?'mix(C*.42,vec3(.40,.20,.50),.55)':k===5?'vec3(.95,.36,.12)':k===12?'C*.75+vec3(.02,.04,.12)':k===13?'C*.65':'C'};gl=.15;${k===3||k===5?'jel=.6;':''}}
  else if(id<9.5){al=vec3(.98,.76,.58);al=mix(al,vec3(1.,.48,.42),.5*S(.13,.03,length(vec2(abs(p.x)-.29,p.y-.15)))*step(0.,p.z));gl=.12;}
  else if(id<10.5){al=vec3(.52,.31,.16)*(.85+.3*ns(p*vec3(3.,14.,3.)));gl=.2;}
  else if(id<11.5){al=mix(vec3(.98,.93,.80),vec3(.62,.50,.42),S(.2,-.1,p.y-.45)*${k===5?'.6':'.0'});gl=.6;}
  else{al=vec3(.82,.12,.18);gl=.15;}
  float ao=1.;for(int i=1;i<4;i++){float q=.09*float(i);ao-=(q-map(p+n*q).x)*1.6/float(i)/float(i)*1.2;}ao=clamp(ao,.25,1.);
  float sh=1.;{float s=.06;for(int i=0;i<14;i++){float q=map(p+kl*s).x;sh=min(sh,9.*q/s);s+=clamp(q,.04,.2);if(sh<.02||s>2.)break;}sh=clamp(sh,0.,1.);}
  float nl=dot(n,kl),df=mix(max(0.,nl)*sh,(nl*.5+.5)*mix(.55,1.,sh),.35+jel*.5);
  /* 透光：往裡面量厚度，薄的地方亮、偏飽和 */
  float th=0.;if(jel>.01){for(int i=1;i<5;i++){float q=.16*float(i);th+=max(0.,-map(p+(rd*.6-n*.5)*q).x);}th=exp(-th*1.55);}
  vec3 c=al*(df*vec3(1.12,1.06,.98)*1.12+ao*mix(vec3(.16,.15,.30),vec3(.36,.40,.58),n.y*.5+.5));
  c+=al*jel*th*(.55+.45*max(0.,dot(n,bl)+.4))*1.05;
  ${k===1?`{vec3 b=p+rd*.3;float bub=0.;for(int i=0;i<6;i++){float f=float(i);vec2 o=vec2(sin(f*2.4)*.55,mod(f*.37+t/6.2832,1.)*1.3-.85);bub=max(bub,S(.09,.075,abs(length(p.xy-o))*(1.+.5*sin(f*3.)))*.0+S(.018,.0,abs(length(p.xy-o)-.055-.02*sin(f*5.))));}if(id<1.5)c+=bub*.30*vec3(1.)*S(.95,.5,length(p.xy+vec2(0,.2)));}`:''}
  if(met>0.){vec3 r=reflect(rd,n);float e=S(-.35,.0,r.y)*.35+S(.35,.55,r.y+.2*r.x)*.95+S(.12,.0,abs(r.y+.35))*.35;c=mix(c,al*(.22+e*1.25)*mix(.55,1.,ao*sh*.5+.5),met*.82);gl=1.3;po=70.;}
  float sp=pow(max(0.,dot(n,h)),po)*sh;vec3 rr=reflect(rd,n);float win=S(.62,.72,dot(rr,normalize(vec3(-.5,.8,.35))));c+=(sp*gl*1.1+win*gl*.42)*vec3(1.,.98,.94)*(emi>.5?.2:1.);
  float fr=pow(1.-max(0.,-dot(rd,n)),3.);c+=fr*(mix(vec3(.45,.55,1.),al,.35)*(.50+.4*max(0.,dot(n,bl)))+jel*al*.35)*ao;
  c=mix(c,al*1.12,clamp(emi,0.,1.));if(emi>1.)c+=al*(emi-1.)*.6;
  /* 輪廓壓一點暗色，貼在地面上才跳得出來 */
  c*=mix(.62,1.,S(.0,.30,-dot(rd,n)));
  c=c/(1.+c*.22)*1.16;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.14);
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`};
  const AT={},FR=10;
  return{FR,ext:k=>k>=3&&k<=5?2:1.7,MAPS,get(k,col,lv,px,atk){const id=[k,col,lv||1,atk?1:0].join();return AT[id]||(AT[id]=BAKE.strip(atk?1:FR,px||144,(i,s)=>BAKE.run('mon'+k,SRC(k),s,s,{C:BAKE.rgb(col),t:atk?1.2:i/FR*Math.PI*2,A:atk?1:0,L:lv||1})))}}})();
