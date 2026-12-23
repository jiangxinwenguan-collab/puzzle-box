/* ===== 遊戲中精緻畫面（三之三）：火焰小鬼、冰霜幽靈、雷電蝙蝠、招財哥布林、熔岩毒龍 精修版 =====
   跟史萊姆（28va）同等級：每一階造型不同，火焰是真的體積火，幽靈是透明冰霧，蝙蝠有絨毛，毒龍有鱗片和熔岩裂縫。
   BEASTB.get(種類 0 火 2 冰 3 雷 4 金 5 龍, 主色, 階級 1～5, 圖寬, 攻擊) → 影格圖集（範圍同 MONB.ext(種類)）。 */
const BEASTB=(()=>{
  const LIB=`uniform vec3 C;uniform float t,A,L;
#define S(a,b,x) smoothstep(a,b,x)
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0<.001?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float h1(float n){return fract(sin(n*127.1)*43758.5);}
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* 六角冰晶柱：沿 y 軸，高 h、粗 r，頂端削尖 */
float ice(vec3 p,float h,float r){vec2 q=abs(p.xz);float x=max(q.x*.866+q.y*.5,q.y);return max(x-r*S(h,h*.45,p.y)*.999,max(-p.y,p.y-h))*.72;}
/* 王冠：環＋五個尖角＋圓珠，寶石另外算 */
float crown(vec3 k,float R){float a=atan(k.z,k.x),pk=.15+.19*pow(abs(cos(a*2.5)),1.6),r=R+k.y*.28;vec2 z=vec2(abs(length(k.xz)-r)-.022,abs(k.y-pk*.5)-pk*.5);float c=(min(max(z.x,z.y),0.)+length(max(z,0.))-.015)*.62;
  c=min(c,min(tor(k-vec3(0,.02,0),R+.015,.042),tor(k-vec3(0,.13,0),R+.04,.016)));for(int i=0;i<5;i++){float b=float(i)*1.2566;c=min(c,length(k-vec3(cos(b)*(R+.11),.37,sin(b)*(R+.11)))-.046);}return c;}
float jewels(vec3 k,float R){float j=9.;for(int i=0;i<5;i++){float b=1.5708+float(i)*1.2566;j=min(j,el(k-vec3(cos(b)*(R+.045),.08,sin(b)*(R+.045)),vec3(.05,.058,.05)));}return j;}
`;
  /* 材質：1 皮膚 2 眼睛 3 深色 4 冰晶 5 金 6 鋼 7 寶石 8 翼膜 9 牙角 10 舌頭 11 布 12 毛 13 皮革 14 發光 15 蛋殼 16 岩甲 */
  const M={};
  /* ---------- 火焰小鬼 ---------- */
  M[0]={ex:1.7,eye:['.30','.0+.02*sin(t)','(L<2.5?.60:.575)','(L<1.5?.215:L<2.5?.205:.185)'],iris:'vec3(1.,.62,.08)',slit:1,mouth:'.24',map:`
    float b=.02*sin(t);p.y-=b;vec3 q=vec3(abs(p.x),p.yz);float w=L<1.5?.72:.78;
    float s=el(p-vec3(0,-.12,0),vec3(w,w*.93,w*.86));
    float eU=L<1.5?.0:L<2.5?.06:.12;vec3 e1=vec3(.60,.05,-.05),e2=vec3(1.04+eU,.32+eU+.05*sin(t+.5),-.14);float er=cap(q,e1,e2,.21,.022);er=max(er,-(cap(q-vec3(0,-.01,.13),e1+vec3(.08,.02,0),e2*vec3(.90,.94,1.),.12,.01)));s=sm(s,er,.13);
    vec3 hd=vec3(.80,-.46+A*.52+.03*sin(t+1.),.46);s=sm(s,cap(q,vec3(.60,-.36,.12),hd,.145,.15),.12);
    for(int i=0;i<3;i++){float f=float(i)-1.;s=sm(s,length(q-hd-vec3(f*.085,-.05+abs(f)*.02,.12))-.062,.04);}
    s=sm(s,el(q-vec3(.32,-.84,.14),vec3(.22,.13,.29)),.10);for(int i=0;i<3;i++){float f=float(i)-1.;s=sm(s,length(q-vec3(.32+f*.12,-.88,.40-abs(f)*.03))-.068,.05);}
    /* 尾巴 */s=sm(s,cap(p,vec3(.30,-.66,-.45),vec3(.98,-.66+.05*sin(t),-.40),.10,.06),.10);s=sm(s,cap(p,vec3(.98,-.66+.05*sin(t),-.40),vec3(1.20,-.28+.09*sin(t),-.34),.06,.04),.07);
    d=vec2(s,1.);vec3 tl=p-vec3(1.23,-.17+.10*sin(t),-.34);tl.xy=rot(.3)*tl.xy;d=U(d,vec2(max(abs(tl.x)*.86+tl.y*.5-.085,max(-tl.y-.06,abs(tl.z)-.035))*.8,3.));
    /* 腳爪手爪 */if(L>2.5){for(int i=0;i<3;i++){float f=float(i)-1.;d=U(d,vec2(cap(q,hd+vec3(f*.085,-.05,.16),hd+vec3(f*.10,-.09,.25),.034,.006),9.));}}
    /* 角 */if(L>1.5){float k=L<2.5?.55:L<3.5?.85:1.;vec3 h0=vec3(.36,.46,.22),h1a=vec3(.36+.22*k,.46+.26*k,.18),h2=vec3(.36+.12*k,.46+.60*k,.22);float h=sm(cap(q,h0,h1a,.125*k+.03,.09*k),cap(q,h1a,h2,.09*k,.012),.05);h+=.008*sin(length(q-h0)*48.);d=U(d,vec2(h*.9,9.));
      if(L>4.5)d=U(d,vec2(tor((q-mix(h0,h1a,.62))*mat3(.76,-.65,0,.65,.76,0,0,0,1),.115,.030),5.));}
    /* 4 階起：岩漿肩甲與腰帶 */if(L>3.5){vec3 g=q-vec3(.66,-.10,.04);float pl=max(el(g,vec3(.31,.24,.33)),-el(g+vec3(.05,.11,0),vec3(.27,.22,.32)));pl+=.022*ns(p*9.);d=U(d,vec2(pl*.85,16.));vec3 g2=q-vec3(.80,.06,.05);d=U(d,vec2(cap(g2,vec3(0),vec3(.13,.24,0),.085,.012),16.));
      d=U(d,vec2(tor((p-vec3(0,-.60,0))*vec3(1.,.55,1.13),.635,.055)*.9,13.));d=U(d,vec2(cyl((p-vec3(0,-.60,.60)).xzy,.115,.035,.015),5.));d=U(d,vec2(el(p-vec3(0,-.60,.645),vec3(.06,.06,.035)),14.));}
    if(L>4.5){vec3 k=p-vec3(0,.50,.05);k.xy=rot(-.06)*k.xy;d=U(d,vec2(crown(k,.31),5.));d=U(d,vec2(jewels(k,.31),7.));}`,
    /* 火焰：密度場，越高越散 */
    flame:`p.y-=.02*sin(t);float H=L<1.5?.52:L<2.5?.70:L<3.5?.86:1.0;vec3 f=p-vec3(0,L>4.5?.62:.50,-.06);float y=f.y/H;f.x+=.13*y*sin(y*5.-t*2.);f.z+=.08*y*cos(y*4.-t*2.);
      float r=(L<1.5?.25:L<3.5?.35:.40)*(1.-S(-.1,1.,y))+.02;float dn=1.-length(f.xz)/max(r,.02);dn-=(ns(vec3(f.x*6.,f.y*4.5-t*1.9099,f.z*6.))-.42)*(.7+y*1.1);dn*=step(-.16,y)*S(1.05,.6,y);float o=dn;
      if(L>2.5){vec3 q=vec3(abs(p.x),p.yz);vec3 g=q-vec3(.80,-.24+A*.52+.03*sin(t+1.),.50);float yy=g.y/.42;g.x+=.05*sin(yy*5.-t*2.);float d2=1.-length(g.xz)/max(.15*(1.-yy)+.01,.01);d2-=(ns(vec3(g.x*9.,g.y*7.-t*1.9099,g.z*9.))-.4)*(.8+yy);o=max(o,d2*step(0.,yy)*S(1.,.5,yy));}
      if(L>4.5){float a=atan(p.y+.1,p.x);float R=length(p.xy+vec2(0,.10));float m=1.-abs(R-.98)/(.26+.10*sin(a*7.+t));m-=(ns(vec3(p.x*5.,p.y*4.-t*1.9099,1.))-.35)*1.2;m*=S(.20,.0,abs(p.z+.50))*S(-.55,-.2,p.y);o=max(o,m*.8);}
      return o;`,
    skin:`al=mix(C,C*vec3(.62,.30,.34),S(.2,-.9,w.y)*.55);al=mix(al,vec3(1.,.80,.52),S(.60,.25,length((w.xy-vec2(0.,-.46))/vec2(.66,.56)))*step(0.,w.z)*.75);
      al=mix(al,vec3(1.,.72,.30),S(.05,.75,w.y)*.35);al*=.93+.12*ns(w*13.);float sp=S(.10,.05,length(vec2(abs(w.x)-.53,w.y-.27)))+S(.065,.03,length(vec2(abs(w.x)-.62,w.y-.12)));al=mix(al,C*vec3(.55,.25,.30),sp*.7*step(0.,w.z));
      if(L>3.5){float cr=abs(ns(w*4.5)+.5*ns(w*9.)-.75);float k=S(.045,.0,cr)*S(.25,.7,length(w.xy-vec2(0,-.1)));al=mix(al,vec3(1.,.70,.15),k);emi=k*.9;}sss=.55;gl=.42;`};
  /* ---------- 冰霜幽靈（身體走透明） ---------- */
  M[2]={ex:1.7,clear:1,eye:['.26','.10+.03*sin(t)','(L<1.5?.585:.60)','(L<2.5?.165:.150)'],iris:'vec3(.12,.42,.95)',mouth:'.25',body:`
    float b=.03*sin(t);p.y-=b;vec3 q=vec3(abs(p.x),p.yz);float a=atan(p.z,p.x),k=L<1.5?.92:1.;
    float s=el(p-vec3(0,.10,0),vec3(.66,.70,.62)*k);float fl=S(.1,-.95,p.y);float w=(.62+.20*fl)*k+(.055*sin(a*7.+t)+.03*sin(a*4.-t))*fl;
    vec3 c=p-vec3(0,-.42,0);float cy=length(c.xz)-w;cy=max(cy,c.y-.45);cy=-sm(-cy,c.y+.46+.07*sin(a*7.+t+1.),.16);s=sm(s,cy*.8,.18);
    s=sm(s,cap(q,vec3(.54,-.12,.16),vec3(.88,-.20+A*.55+.05*sin(t+1.),.40),.15,.105),.14);
    if(L<1.5)s=sm(s,cap(p,vec3(0,.66,0),vec3(.10,.94,-.06),.17,.03),.14);
    if(L>4.5)s=sm(s,cap(q,vec3(.42,.34,-.20),vec3(.82,-.30+.05*sin(t),-.34),.20,.06),.16);
    return s*.82;`,map:`
    float b=.03*sin(t);p.y-=b;vec3 q=vec3(abs(p.x),p.yz);d=vec2(9.,0.);
    if(L>1.5&&L<4.5){/* 頭上冰晶 */float h=9.;for(int i=0;i<5;i++){float f=float(i)-2.;if(L<2.5&&abs(f)>1.5)continue;vec3 g=p-vec3(f*.225,.68-f*f*.045,.06);g.xy=rot(f*.26)*g.xy;float hh=(L<2.5?.26:L<3.5?.36:.44)*(1.25-.18*abs(f));h=min(h,ice(g,hh,.085));}d=U(d,vec2(h,4.));}
    if(L>1.5&&L<2.5){/* 圍巾 */float r=length(vec2(length(p.xz*vec2(1.,1.06))-.665,(p.y+.27)*.72))-.085;r+=.006*sin(atan(p.z,p.x)*60.);d=U(d,vec2(r*.85,11.));vec3 g=p-vec3(.34,-.52,.62);g.xy=rot(.18+.05*sin(t))*g.xy;d=U(d,vec2(bx(g,vec3(.10,.22,.035),.03)*.9,11.));}
    if(L>2.5){/* 裙襬冰柱 */float h=9.;for(int i=0;i<7;i++){float f=float(i)-3.;vec3 g=p-vec3(sin(f*.42)*.80,-.70,cos(f*.42)*.74);g.y=-g.y;h=min(h,ice(g,.17+.09*h1(f+9.),.05));}d=U(d,vec2(h,4.));
      vec3 hd=vec3(.88,-.20+A*.55+.05*sin(t+1.),.40);float c=9.;for(int i=0;i<3;i++){float f=float(i)-1.;vec3 g=q-hd-vec3(f*.06,.0,.06);g.xy=rot(1.5+f*.40)*g.xy;c=min(c,ice(g,.22,.036));}d=U(d,vec2(c,4.));}
    if(L>3.5){/* 肩上冰刺 */float h=9.;for(int i=0;i<4;i++){float f=float(i);vec3 g=q-vec3(.52+f*.035,.26-f*.13,-.10+f*.05);g.xy=rot(.55+f*.26)*g.xy;h=min(h,ice(g,.56-.08*abs(f-1.),.095));}d=U(d,vec2(h,4.));}
    if(L>4.5){vec3 k=p-vec3(0,.66,.02);k.xy=rot(-.05)*k.xy;d=U(d,vec2(crown(k,.33),5.));d=U(d,vec2(jewels(k,.33),7.));float h=9.;for(int i=0;i<5;i++){float a=1.5708+float(i)*1.2566+.6283;vec3 g=k-vec3(cos(a)*.34,.10,sin(a)*.34);g.y-=0.;h=min(h,ice(g,.52,.07));}d=U(d,vec2(h,4.));
      vec3 n=p-vec3(0,-.34,.655);d=U(d,vec2(el(n,vec3(.10,.125,.06)),7.));d=U(d,vec2(length(vec2(length(n.xy*vec2(1.2,1.))-.128,n.z))-.026,5.));d=U(d,vec2(length(vec2(length((p.xy-vec2(0,.02))*vec2(.92,1.))-.35,p.z-.62+.5*abs(p.x)*abs(p.x)))-.02+step(-.14,p.y),5.));}`,skin:''};
  /* ---------- 雷電蝙蝠 ---------- */
  M[3]={ex:2,fur:1,eye:['.245','.02+.035*sin(t)','(L<2.5?.535:.54)','(L<2.5?.205:.185)'],iris:'vec3(.62,.20,.95)',mouth:'.27',map:`
    float b=.035*sin(t);p.y-=b;vec3 q=vec3(abs(p.x),p.yz);float w=L<1.5?.60:L<3.5?.64:.67;
    float s=el(p-vec3(0,-.05,0),vec3(w,w*.98,w*.92));
    float eh=L<1.5?.30:L<2.5?.46:.58;vec3 e1=vec3(.30,.40,0),e2=vec3(.46+eh*.14,.42+eh,-.04);s=sm(s,cap(q,e1,e2,.19,.03),.12);
    if(L>2.5)s=sm(s,el(p-vec3(0,-.40,.12),vec3(.50,.26,.50)),.10);
    /* 絨毛：兩層細紋 */float fz=ns(vec3(p.x*25.,p.y*8.+4.,p.z*25.))*.050+ns(p*43.)*.014;s-=fz-.03;
    d=vec2(s*.72,1.);d=U(d,vec2(max(cap(q-vec3(0,0,.105),e1+vec3(.02,.05,0),mix(e1,e2,.86),.115,.012),-q.z+.02),10.));
    /* 腳爪 */for(int i=0;i<3;i++){float f=float(i)-1.;d=U(d,vec2(cap(q,vec3(.20+f*.06,-.66,.12),vec3(.20+f*.085,-.80,.25),.045,.012),3.));}
    /* 翅膀：骨架＋膜，膜邊緣內凹 */
    float k=L<1.5?.70:L<2.5?.86:L<3.5?1.:1.08;vec3 g=q-vec3(.46,.08,-.16);float fa=.30+.50*sin(t);g.xy=rot(-fa*.42)*g.xy;g/=k;g.z+=g.x*.22;
    vec2 T0=vec2(.42,.50),T1=vec2(1.16,.24),T2=vec2(1.02,-.34),T3=vec2(.54,-.52);
    float up=g.x<.42?mix(.02,.50,g.x/.42):mix(.50,.24,(g.x-.42)/.74);float lo=-.44+.30*abs(sin((g.x-.02)*5.6))+max(0.,g.x-.80)*1.1;lo=mix(-.12,lo,S(.0,.25,g.x));
    float wg=max(max((g.y-up)*.8,(lo-g.y)*.62),max(-g.x,g.x-1.16));wg=max(wg,abs(g.z+.03*sin(g.x*9.))-.018);d=U(d,vec2(wg*.75*k,8.));
    float bn=cap(g,vec3(0,.02,0),vec3(T0,0),.062,.050);bn=min(bn,cap(g,vec3(T0,0),vec3(T1,0),.048,.016));bn=min(bn,cap(g,vec3(T0,0),vec3(T2,0),.036,.014));bn=min(bn,cap(g,vec3(T0,0),vec3(T3,0),.036,.014));d=U(d,vec2(bn*.9*k,13.));
    d=U(d,vec2(cap(g,vec3(T0,0),vec3(T0+vec2(.03,L>3.5?.24:.13),.05),.045,.006)*k,9.));
    /* 頭上的閃電 */{float z=L<1.5?.62:L<4.5?1.:.0;if(z>0.){vec3 y=p-vec3(0,.62,.10);y/=z;y.xy=rot(.22)*y.xy;float bo=min(bx(y-vec3(.055,.24,0),vec3(.052,.17,.045),.012),min(bx(y-vec3(0,.07,0),vec3(.125,.038,.045),.012),bx(y-vec3(-.055,-.07,0),vec3(.045,.14,.045),.012)));d=U(d,vec2(bo*z*.9,14.));}}
    if(L>2.5&&L<4.5||L>4.5){/* 胸前雷紋徽章 */}
    if(L>3.5){/* 鋼頭盔護額與肩甲 */vec3 h=p-vec3(0,.02,0);float hm=max(abs(el(h,vec3(w+.055,w+.03,w*.92+.06)))-.022,-(h.y-.30-.10*S(.0,.35,q.x)));hm=max(hm,-(cap(q,e1,e2,.235,.10)));if(L<4.5){hm-=.035*S(.085,.05,q.x);d=U(d,vec2(hm*.8,6.));float hr=max(abs(el(h,vec3(w+.055,w+.03,w*.92+.06)))-.046,abs(h.y-.315-.10*S(.0,.35,q.x))-.036);d=U(d,vec2(hr*.7,5.));d=U(d,vec2(el(h-vec3(0,.40,.575),vec3(.075,.10,.06)),7.));}}
    if(L>4.5){vec3 y=p-vec3(0,.54,.03);y.xy=rot(.07)*y.xy;d=U(d,vec2(crown(y,.30),5.));d=U(d,vec2(jewels(y,.30),7.));}
    if(L>3.5){vec3 y=p-vec3(0,-.42,.60);y.yz=rot(-.25)*y.yz;d=U(d,vec2(cyl(y.xzy,.155,.035,.018),5.));float bo=min(bx(y-vec3(.026,.055,.04),vec3(.028,.065,.03),.008),min(bx(y-vec3(0,.0,.04),vec3(.06,.018,.03),.008),bx(y-vec3(-.026,-.05,.04),vec3(.024,.06,.03),.008)));d=U(d,vec2(bo,14.));float ch=abs(length(vec2(q.x,(p.y+.02)*1.0))-.43);float tt=length(vec2(ch,p.z-.60+q.x*q.x*.9))-.024+step(-.22,p.y)*9.;}
    `,skin:`vec3 dk=mix(C*vec3(.72,.46,.30),vec3(.36,.22,.42),L<2.5?.15:.45);al=mix(C*vec3(1.02,.90,.62),dk,S(.12,.62,w.y+.5*max(0.,-w.z)));al=mix(al,vec3(1.,.96,.82),S(.62,.28,length((w.xy-vec2(0.,-.30))/vec2(.60,.46)))*step(0.,w.z)*.85);
      if(L>2.5){float mk=S(.05,-.02,length((vec2(abs(w.x)-.25,w.y-.04))/vec2(1.,1.1))-.27)*step(0.,w.z);al=mix(al,dk*.8,mk*.75);}al*=.70+.52*ns(vec3(w.x*25.,w.y*8.+4.,w.z*25.));sss=.35;gl=.05;fuzz=1.;`};
  /* ---------- 招財哥布林 ---------- */
  M[4]={ex:2,eye:['.285','.18+.02*sin(t)','(L<2.5?.565:.55)','(L<2.5?.195:.180)'],iris:'vec3(.20,.62,.24)',mouth:'.36',map:`
    float b=.02*sin(t);p.y-=b;vec3 q=vec3(abs(p.x),p.yz);
    float s=el(p-vec3(0,.10,0),vec3(.74,.64,.62));float bl=L<2.5?.0:L<4.5?.05:.10;s=sm(s,el(p-vec3(0,-.52,.02),vec3(.56+bl,.42,.50+bl)),.15);
    vec3 e1=vec3(.60,.12,-.05),e2=vec3((L<1.5?1.12:1.34),(L<1.5?.26:.38)+.06*sin(t+.4),-.17);float er=cap(q,e1,e2,.235,.03);er=max(er,-cap(q-vec3(0,-.015,.14),e1+vec3(.10,.03,0),e2*vec3(.90,.92,1.),.135,.012));s=sm(s,er,.13);
    s=sm(s,el(p-vec3(0,-.02-.02*A,.66),vec3(.14,.115,(L<2.5?.15:.21))),.08);s=sm(s,length(q-vec3(.10,-.05,.62))-.07,.06);
    s=sm(s,el(q-vec3(.30,-.90,.14),vec3(.22,.12,.30)),.08);for(int i=0;i<3;i++){float f=float(i)-1.;s=sm(s,length(q-vec3(.30+f*.12,-.93,.41-abs(f)*.03))-.065,.05);}
    vec3 hd=vec3(.33,-.52+A*.35,.66);s=sm(s,cap(q,vec3(.56,-.34,.08),vec3(.60,-.52+A*.2,.42),.13,.115),.09);s=sm(s,cap(q,vec3(.60,-.52+A*.2,.42),hd,.115,.105),.06);
    for(int i=0;i<3;i++){float f=float(i)-1.;s=sm(s,cap(q,hd,hd+vec3(-.09,.07*f,.10),.055,.045),.03);}
    d=vec2(s,1.);
    /* 抱著的金幣，階級越高越大 */vec3 g=p-vec3(0,-.50+A*.35+.02*sin(t*2.),.70);g.yz=rot(1.42)*g.yz;float cr=L<1.5?.22:L<2.5?.25:L<3.5?.28:.31;float co=cyl(g,cr,.05,.018);co=max(co,-(cyl(vec3(g.x,abs(g.y)-.055,g.z),cr*.80,.022,.004)));vec2 st=g.xz;float sa=atan(st.y,st.x)-1.5708,sr=length(st);float star=sr*cos(mod(sa+.6283,1.2566)-.6283)-cr*.36*(1.-.5*abs(mod(sa+.6283,1.2566)-.6283)*1.2);co=min(co,max(star*.7,abs(abs(g.y)-.045)-.018));d=U(d,vec2(co,5.));
    if(L<1.5){/* 一撮呆毛 */d=U(d,vec2(min(cap(p,vec3(0,.70,.0),vec3(.10,.98,.02),.050,.012),min(cap(p,vec3(-.03,.70,.0),vec3(-.13,.92,.0),.045,.012),cap(p,vec3(.05,.68,0.),vec3(.22,.86,.0),.040,.010))),3.));}
    /* 腰帶與褲子 */float pt=max(abs(el(p-vec3(0,-.52,.02),vec3(.585+bl,.445,.525+bl)))-.014,p.y+.60);pt=max(pt,-p.y-.86);if(L<4.5)d=U(d,vec2(pt*.9,11.));d=U(d,vec2(tor((p-vec3(0,-.60,.02))*vec3(1.,.72,1.10),.585+bl,.050)*.9,13.));
    if(L>1.5&&L<2.5){/* 頭巾 */float hb=max(abs(el(p-vec3(0,.10,0),vec3(.765,.675,.645)))-.020,-(p.y-.40));d=U(d,vec2(hb*.85,17.));d=U(d,vec2(min(el(p-vec3(.52,.56,.26),vec3(.085,.075,.07)),min(cap(p,vec3(.54,.54,.26),vec3(.80,.62+.04*sin(t),.24),.045,.075),cap(p,vec3(.54,.52,.26),vec3(.76,.40+.04*sin(t),.28),.045,.07))),17.));}
    if(L>2.5){/* 耳環、金鍊 */vec3 o=q-vec3(1.02,.10+.04*sin(t+.4),-.05);d=U(d,vec2(length(vec2(length(o.xy)-.095,o.z))-.026,5.));float ch=length(vec2(length((p.xy-vec2(0,-.02))*vec2(1.,1.15))-.44,p.z-.60+p.x*p.x*.75));ch-=.032+.012*sin(atan(p.y+.02,p.x)*34.);ch=max(ch,p.y+.20);d=U(d,vec2(ch*.7,5.));}
    if(L>2.5&&L<4.5){/* 背後的錢袋 */vec3 o=p-vec3(-.50,.02,-.62);float sk=el(o,vec3(.52,.52,.36));sk=sm(sk,cap(o,vec3(.05,.46,0),vec3(.08,.66,0),.14,.20),.12);sk+=.018*sin(atan(o.y,o.x)*12.);d=U(d,vec2(sk*.85,13.));d=U(d,vec2(tor(o-vec3(.06,.52,0),.155,.032),5.));}
    if(L>3.5&&L<4.5){/* 高禮帽與單片眼鏡 */vec3 h=p-vec3(.03,.66,-.02);h.xy=rot(-.12)*h.xy;float ht=min(cyl(h,.50,.035,.03),cyl(h-vec3(0,.29,0),.33+h.y*.05,.28,.04));d=U(d,vec2(ht,3.));d=U(d,vec2(cyl(h-vec3(0,.10,0),.352,.055,.01),17.));vec3 o=p-vec3(.285,.18,.655);d=U(d,vec2(length(vec2(length(o.xy)-.225,o.z))-.024,5.));}
    if(L>4.5){vec3 k=p-vec3(0,.62,-.02);k.xy=rot(.08)*k.xy;d=U(d,vec2(crown(k,.36),5.));d=U(d,vec2(jewels(k,.36),7.));
      /* 王袍與白毛領 */vec3 cp=p-vec3(0,-.36,-.42);cp.x/=1.-.22*cp.y;float cw=el(cp,vec3(.92,.74,.16)+.025*sin(cp.x*13.));cw=max(cw,-p.y-.93);d=U(d,vec2(cw*.8,17.));float fu=length(vec2(length(p.xz*vec2(1.,1.12))-.62,(p.y+.30-.10*p.z)))-.115;fu-=.05*ns(p*15.);d=U(d,vec2(max(fu,-(length(p.xy-vec2(0,-.36))-.30)*step(0.,p.z)-9.*step(p.z,0.))*.72,12.));}`,
    skin:`al=mix(C*vec3(1.,.92,.62),C*vec3(.70,.42,.25),S(.1,-1.,w.y)*.6);al=mix(al,vec3(1.,.84,.52),S(.62,.25,length((w.xy-vec2(0.,-.48))/vec2(.56,.46)))*step(0.,w.z)*.6);al=mix(al,C*vec3(1.05,.50,.30),S(.20,.05,length(w-vec3(0,-.03,.80)))*.7);al=mix(al,C*vec3(1.,.55,.40),S(.85,1.2,abs(w.x))*.55);
      al*=.93+.13*ns(w*12.);float sp=0.;for(int i=0;i<5;i++){float f=float(i);sp=max(sp,S(.045,.02,length(vec2(abs(w.x)-.30-h1(f)*.30,w.y-.44-h1(f+4.)*.16))));}al=mix(al,C*vec3(.66,.42,.22),sp*.6*step(0.,w.z));sss=.45;gl=.38;`};
  /* ---------- 熔岩毒龍 ---------- */
  M[5]={ex:2,eye:['.30','.18+.03*sin(t)','(L<1.5?.555:.545)','(L<1.5?.215:L<2.5?.195:.172)'],iris:'vec3(1.,.72,.10)',slit:1,mouth:'9.',map:`
    float b=.03*sin(t);p.y-=b;vec3 q=vec3(abs(p.x),p.yz);
    float s=el(p-vec3(0,.08,0),vec3(.70,.62,.60));s=sm(s,el(p-vec3(0,-.50,-.02),vec3(L<2.5?.56:.64,.46,.54)),.16);
    /* 吻部＋鼻孔 */float sn=L<1.5?.52:.62;s=sm(s,el(p-vec3(0,-.10,sn),vec3(.35,.215,.30)),.13);s=sm(s,length(q-vec3(.15,.045,sn+.20))-.075,.06);s=max(s,-(length(q-vec3(.145,.055,sn+.285))-.034));
    /* 嘴縫 */float mo=el(p-vec3(0,-.215-A*.05,sn+.10),vec3(.31,.030+A*.09,.26));s=max(s,-mo);
    s=sm(s,el(q-vec3(.36,-.88,.18),vec3(.24,.13,.30)),.08);vec3 hd=vec3(.66,-.46+A*.4,.48);s=sm(s,cap(q,vec3(.54,-.34,.12),hd,.14,.12),.10);
    /* 尾巴 */s=sm(s,cap(p,vec3(-.30,-.68,-.45),vec3(-1.02,-.72+.04*sin(t),-.36),.20,.11),.12);s=sm(s,cap(p,vec3(-1.02,-.72+.04*sin(t),-.36),vec3(-1.36,-.42+.08*sin(t),-.28),.11,.04),.08);
    /* 鱗片：交錯的小凸起 */{vec2 u=vec2(atan(p.x,p.z)*4.2,p.y*7.);u.x+=mod(floor(u.y),2.)*.5;vec2 f=fract(u)-.5;s-=.016*S(.5,.1,length(f*vec2(1.,.9)+vec2(0,-.12)))*S(.55,.75,length(p.xy-vec2(0,-.25)));}
    d=vec2(s*.86,1.);d=U(d,vec2(max(mo,-9.)+.02,3.));
    if(L>1.5){vec3 m=q-vec3(.17,-.19-A*.02,sn+.24);d=U(d,vec2(cap(m,vec3(0),vec3(.0,-.12,.02),.036,.004),9.));}
    for(int i=0;i<3;i++){float f=float(i)-1.;d=U(d,vec2(min(cap(q,vec3(.36+f*.12,-.91,.42),vec3(.36+f*.135,-.94,.53),.045,.008),cap(q,hd+vec3(f*.06,-.02,.08),hd+vec3(f*.075,-.07,.19),.034,.006)),9.));}
    /* 角 */if(L>1.5){float k=L<2.5?.55:L<3.5?.85:1.;vec3 a0=vec3(.34,.50,-.06),a1=a0+vec3(.27,.24,-.10)*k,a2=a0+vec3(.24,.70,.02)*k;float h=sm(cap(q,a0,a1,.10+.04*k,.095*k),cap(q,a1,a2,.095*k,.012),.05);h+=.010*sin(length(q-a0)*44.);d=U(d,vec2(h*.88,9.));
      if(L>2.5)d=U(d,vec2(cap(q,vec3(.62,.12,.02),vec3(.92,.24,-.06),.09,.010),9.));}
    /* 背脊與頭頂小刺 */if(L>2.5){float r=9.;for(int i=0;i<3;i++){float f=float(i);r=min(r,cap(p,vec3(0,.66-f*.10,.10-f*.26),vec3(0,.90-f*.05,-.02-f*.30),.085,.010));}d=U(d,vec2(r,14.));}
    /* 1 階：頭上頂著蛋殼 */if(L<1.5){vec3 e=p-vec3(.03,.50,-.04);e.xy=rot(-.16)*e.xy;float a=atan(e.z,e.x);float sh=max(abs(el(e,vec3(.50,.40,.48)))-.018,-(e.y-.03-.055*abs(mod(a*2.2282,2.)-1.)));d=U(d,vec2(sh*.8,15.));}
    /* 翅膀 */float k=L<1.5?.52:L<2.5?.74:L<3.5?.95:1.10;vec3 g=q-vec3(.44,-.02,-.36);g.xy=rot(-.10-.22*sin(t))*g.xy;g/=k;g.z+=g.x*.16;vec2 T0=vec2(.42,.62),T1=vec2(1.22,.52),T2=vec2(1.12,-.10),T3=vec2(.62,-.34);
    float up=g.x<.42?mix(.02,.62,g.x/.42):mix(.62,.52,(g.x-.42)/.80);float lo=-.28+.26*abs(sin((g.x-.10)*5.4))+max(0.,g.x-.80)*1.25;lo=mix(-.10,lo,S(0.,.3,g.x));float wg=max(max((g.y-up)*.8,(lo-g.y)*.6),max(-g.x,g.x-1.22));wg=max(wg,abs(g.z+.03*sin(g.x*8.))-.018);d=U(d,vec2(wg*.75*k,8.));
    float bn=min(min(cap(g,vec3(0),vec3(T0,0),.07,.055),cap(g,vec3(T0,0),vec3(T1,0),.05,.016)),min(cap(g,vec3(T0,0),vec3(T2,0),.038,.014),cap(g,vec3(T0,0),vec3(T3,0),.038,.014)));d=U(d,vec2(bn*.9*k,1.));d=U(d,vec2(cap(g,vec3(T0,0),vec3(T0+vec2(.02,.20),.04),.05,.006)*k,9.));
    if(L>3.5){/* 岩甲 */vec3 a=q-vec3(.60,-.16,.06);float pl=max(el(a,vec3(.30,.22,.32)),-el(a+vec3(.05,.10,0),vec3(.26,.20,.31)));pl+=.02*ns(p*9.);d=U(d,vec2(pl*.85,L>4.5?5.:16.));d=U(d,vec2(cap(q,vec3(.72,.0,.06),vec3(.86,.22,.04),.075,.010),L>4.5?5.:16.));}
    if(L>4.5){vec3 c=p-vec3(0,.60,.03);d=U(d,vec2(crown(c,.29),5.));d=U(d,vec2(jewels(c,.29),7.));vec3 n=p-vec3(0,-.50,.55);d=U(d,vec2(bx(n,vec3(.15,.15,.03),.03)*.9,5.));d=U(d,vec2(el(n-vec3(0,0,.04),vec3(.085,.10,.05)),14.));}`,
    flame:`p.y-=.03*sin(t);if(L<2.5)return 0.;float o=0.;vec3 f=p-vec3(-1.38,-.36+.08*sin(t),-.28);float y=f.y/(L<3.5?.36:.50);f.x+=.06*sin(y*5.-t*2.);float dn=1.-length(f.xz)/max(.16*(1.-y)+.01,.01);dn-=(ns(vec3(f.x*8.,f.y*6.-t*1.9099,f.z*8.))-.4)*(.8+y);o=dn*step(-.1,y)*S(1.,.5,y);
      if(A>.5){vec3 g=p-vec3(0,-.24,1.0);float r=length(g*vec3(1.,1.2,.6));o=max(o,1.-r/.34-(ns(g*7.)-.4)*.9);}return o;`,
    skin:`al=mix(vec3(.40,.085,.07),vec3(.62,.17,.08),ns(w*5.));al=mix(al,vec3(.24,.05,.07),S(.0,.7,-w.z)*.6);if(L<2.5)al=mix(al,C*vec3(.92,.42,.28),.55);
      float be=S(.56,.44,length((w.xy-vec2(0.,-.56))/vec2(.72,.80)))*step(.1,w.z);vec3 bc=mix(vec3(1.,.70,.30),vec3(1.,.86,.52),S(-.9,-.3,w.y));bc*=.80+.25*S(.0,.25,abs(fract(w.y*6.5)-.5));al=mix(al,bc,be*.92);
      {vec2 u=vec2(atan(w.x,w.z)*4.2,w.y*7.);u.x+=mod(floor(u.y),2.)*.5;vec2 f=fract(u)-.5;al*=1.-.30*S(.34,.56,length(f*vec2(1.,.9)+vec2(0,-.12)))*(1.-be);}
      if(L>1.5){float cr=abs(ns(w*3.8)+.5*ns(w*7.6)-.75);float k=S(L>3.5?.060:.040,.0,cr)*(1.-be)*S(.30,.55,length(w.xy-vec2(0,.12)));al=mix(al,vec3(1.,.55,.08),k);emi=k*(1.1+.35*sin(t+w.y*6.));}
      if(L>3.5){float k=be*S(.45,.0,length(w.xy-vec2(0,-.56)));al=mix(al,vec3(1.,.90,.45),k);emi=max(emi,k*.75);}sss=.25;gl=.75;`};
  const SRC=k=>()=>{const m=M[k],[ex,ey,ez,er]=m.eye;return LIB+`
#define EC vec3(${ex},${ey},${ez})
#define ER ${er}
#define EVX ${m.ex.toFixed(1)}
${m.clear?`float jelly(vec3 p){${m.body}}`:''}
vec2 solid(vec3 p){vec3 p0=p;vec2 d=vec2(9.,0.);${m.map}
  vec3 e=vec3(abs(p0.x),p0.yz)-EC;d=U(d,vec2(el(e,vec3(ER,ER*1.18,ER*.62)),2.));
  if(L>2.5)d=U(d,vec2(cap(e,vec3(-ER*.95,ER*(L>4.5?1.22:.98),ER*.42),vec3(ER*1.05,ER*(L>4.5?1.48:1.56),ER*.16),.040,.050),3.));
  ${m.mouth!=='9.'?`{vec3 c=EC;vec3 m=p0-vec3(0,c.y-${m.mouth},c.z+${k===3?'.075':k===4?'.045':'.075'});float mw=L<1.5?.085:L<2.5?.115:.165,mh=L<2.5?.05:.075+A*.05;float mo=max(el(m,vec3(mw,mh*1.7,.075)),m.y-mh*.25);d=U(d,vec2(mo,3.));d=U(d,vec2(max(el(m-vec3(.0,-mh*1.05,.022),vec3(mw*.62,mh*.7,.066)),mo-.012),10.));
   ${k===2?'':`if(L>1.5&&L<2.5)d=U(d,vec2(cap(m,vec3(.055,mh*.25,.055),vec3(.05,-mh*.9,.065),.028,.006),${k===4?'5.':'9.'}));if(L>2.5){vec3 z=vec3(abs(m.x),m.yz);d=U(d,vec2(cap(z,vec3(.10,mh*.3,.05),vec3(.09,${k===4?'-mh*.1,.07),.036,.03),m.x>0.?5.:9.':'-mh*1.3,.07),.034,.005),9.'}));}`}}`:''}
  return d;}
${m.flame?`float flm(vec3 p){${m.flame}}`:''}
vec3 env(vec3 d){vec3 c=mix(vec3(.10,.09,.20),vec3(.42,.46,.72),S(-.4,.9,d.y));vec3 k=normalize(vec3(-.55,.70,.55));vec3 u=normalize(cross(k,vec3(0,1,0))),w=cross(u,k);vec2 q=vec2(dot(d,u),dot(d,w));float f=step(0.,dot(d,k));float b=S(.31,.27,abs(q.x))*S(.27,.23,abs(q.y))*f;b*=1.-.55*S(.030,.012,abs(q.x))-.55*S(.028,.012,abs(q.y));c+=b*vec3(2.1,2.05,1.95);c+=vec3(.75,.85,1.25)*S(.90,.97,dot(d,normalize(vec3(.85,.10,.35))));return c;}
vec3 nsd(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*solid(p+e.xyy).x+e.yyx*solid(p+e.yyx).x+e.yxy*solid(p+e.yxy).x+e.xxx*solid(p+e.xxx).x);}
${m.clear?'vec3 nj(vec3 p){vec2 e=vec2(.005,-.005);return normalize(e.xyy*jelly(p+e.xyy)+e.yyx*jelly(p+e.yyx)+e.yxy*jelly(p+e.yxy)+e.xxx*jelly(p+e.xxx));}':''}
vec3 KL=vec3(-.50,.76,.55);
vec3 shadeS(vec3 p,vec3 rd,float id){
  vec3 n=nsd(p),l=normalize(KL),bl=normalize(vec3(.8,.25,-.45)),al=vec3(1),w=p;float gl=.4,po=50.,met=0.,emi=0.,sss=0.,fuzz=0.,tr=0.;
  if(id<1.5){${m.skin}}
  else if(id<2.5){vec3 e=vec3(abs(w.x),w.yz)-EC;float sd=sign(w.x);vec2 g=e.xy/ER;g.x+=.10;g.y+=.06-A*.2;float r=length(g*vec2(1.,.88));al=vec3(1.,1.,.97)*mix(.80,1.,S(1.05,.4,g.y));vec3 ic=${m.iris};
    vec3 ir=mix(ic*.42,ic*1.4+.05,S(.55,-.5,g.y));ir*=.88+.18*sin(atan(g.y,g.x)*18.)*S(.2,.6,r);al=mix(al,ir,S(.76,.71,r));al=mix(al,ic*.16,S(.05,.0,abs(r-.73)));float pu=${m.slit?'L>2.5?length(g*vec2(2.2,.80)):':''}length(g*vec2(1.,.88));al=mix(al,vec3(.02,.02,.04),S(.47,.42,pu));
    vec2 q=vec2(g.x*sd,g.y);float hl=S(.25,.19,length(q-vec2(-.24,.34)))+.8*S(.12,.08,length(q-vec2(.25,-.28)));al=mix(al,vec3(1),min(hl,1.));emi=min(hl,1.);gl=.9;po=140.;}
  else if(id<3.5){al=vec3(.075,.055,.085);gl=.55;}
  else if(id<4.5){al=mix(vec3(.62,.90,1.),vec3(.95,1.,1.),S(.2,.9,ns(p*7.)));tr=1.;gl=1.7;po=90.;}
  else if(id<5.5){al=vec3(1.,.77,.20);met=1.;}
  else if(id<6.5){al=vec3(.70,.76,.90);met=.9;}
  else if(id<7.5){al=${k===2?'vec3(.12,.35,1.)':k===3?'vec3(.60,.22,1.)':'vec3(.95,.10,.22)'};gl=1.6;po=90.;sss=.6;}
  else if(id<8.5){al=${k===3?'mix(vec3(.46,.24,.56),C*vec3(1.,.72,.42),L<2.5?.55:.18)':'mix(vec3(.95,.38,.10),vec3(.74,.14,.08),.35)'};al*=.80+.35*ns(p*vec3(5.,9.,5.));tr=.75;gl=.35;${k===3?'if(L>3.5){float v=S(.05,.0,abs(ns(p*4.5)+.5*ns(p*9.)-.75));al=mix(al,vec3(1.,.92,.42),v);emi=v*.8;}':'float v=S(.045,.0,abs(ns(p*5.)-.5));al=mix(al,vec3(1.,.72,.22),v*.8);emi=v*.55;'}}
  else if(id<9.5){al=mix(vec3(1.,.96,.84),vec3(.66,.52,.42),.35*ns(p*vec3(9.,30.,9.)));gl=.7;sss=.2;}
  else if(id<10.5){al=vec3(.98,.46,.52);gl=.6;sss=.3;}
  else if(id<11.5){al=${k===2?'mix(vec3(.90,.16,.26),vec3(1.,.95,.92),step(.5,fract(atan(p.z,p.x)*3.2)))':k===4?'vec3(.30,.42,.24)':'vec3(.7,.1,.2)'};al*=.84+.24*ns(p*24.);gl=.05;}
  else if(id<12.5){al=vec3(.98,.96,.93)*(.70+.42*ns(p*15.));gl=.03;sss=.4;fuzz=.7;}
  else if(id<13.5){al=${k===3?'mix(vec3(.36,.20,.44),C*vec3(.7,.45,.3),L<2.5?.6:.1)':'vec3(.50,.29,.15)'}*(.84+.30*ns(p*11.));gl=.28;}
  else if(id<14.5){al=${k===3?'vec3(1.,.93,.42)':'vec3(1.,.62,.16)'};emi=1.;}
  else if(id<15.5){al=vec3(.97,.92,.82);al=mix(al,vec3(.96,.55,.32),S(.48,.56,ns(p*4.5+3.)));gl=.45;sss=.3;}
  else if(id<16.5){al=mix(vec3(.16,.13,.18),vec3(.30,.24,.28),ns(p*8.));float k=S(.05,.0,abs(ns(p*5.5+2.)-.5));al=mix(al,vec3(1.,.52,.10),k);emi=k*.95;gl=.5;}
  else{al=${k===4?'(L<2.5?vec3(.86,.18,.20):L<4.5?vec3(.84,.16,.22):vec3(.52,.12,.46))':'vec3(.8,.1,.2)'};al*=.84+.24*ns(p*20.);if(L<2.5)al=mix(al,vec3(1.,.95,.85),S(.07,.045,length(fract(p.xy*4.6)-.5)-.10));gl=.10;}
  float ao=1.;for(int i=1;i<5;i++){float q=.075*float(i);ao-=max(0.,q-solid(p+n*q).x)*1.0/float(i);}ao=clamp(ao,.28,1.);
  float sh=1.;{float s=.05;for(int i=0;i<16;i++){float q=solid(p+l*s).x;sh=min(sh,8.*q/s);s+=clamp(q,.035,.18);if(sh<.02||s>1.8)break;}sh=clamp(sh,0.,1.);}
  float nl=dot(n,l),df=mix(max(0.,nl)*sh,(nl*.5+.5)*mix(.55,1.,sh),.38+sss*.35);
  vec3 c=al*(df*vec3(1.18,1.10,.98)*1.10+ao*mix(vec3(.17,.15,.28),vec3(.38,.42,.60),n.y*.5+.5));
  /* 皮下透紅：明暗交界偏飽和 */c+=al*al*sss*S(.45,.0,abs(nl))*.32*ao;
  if(tr>0.){float bk=max(0.,dot(-n,l))*.6+.35;c+=al*tr*bk*.55;}
  vec3 r=reflect(rd,n);if(met>0.){float e=S(-.75,.0,r.y)*.42+S(.25,.55,r.y+.25*r.x)*.80+S(.14,.0,abs(r.y+.45))*.25;vec3 ml=mix(al*vec3(.80,.66,.50),al*1.10+vec3(.05,.07,.06),clamp(e,0.,1.));c=ml*(.50+e*(id>5.5?.42:.95))*mix(.55,1.,ao*(sh*.4+.6))+vec3(1.,.95,.8)*pow(max(0.,dot(r,l)),40.)*1.3*sh;}
  else c+=gl*(pow(max(0.,dot(n,normalize(l-rd))),po)*1.05*sh+S(.80,.88,dot(r,l))*.42*sh);
  if(id>3.5&&id<4.5)c=mix(c,env(r)*vec3(.8,.95,1.1),.32)+vec3(.10,.22,.34);
  float fr=pow(1.-max(0.,-dot(rd,n)),3.);c+=fr*(mix(vec3(.42,.50,.95),al,.30)*(.42+.45*max(0.,dot(n,bl)))+fuzz*al*.55)*ao;
  ${k===0||k===5?'/* 火光映在身上 */c+=al*vec3(1.,.42,.10)*S(-.1,.9,n.y)*S(.1,.8,p.y)*'+(k===0?'.55':'.18')+';':''}
  c*=mix(.62,1.,S(.0,.28,-dot(rd,n)));
  return mix(c,al*(1.05+max(0.,emi-1.)),clamp(emi,0.,1.));}
void main(){
  vec2 u=v*EVX;vec3 rd=normalize(vec3(0,-.20,-1.)),up=normalize(cross(vec3(1,0,0),rd)),ro=vec3(u.x,0,0)+up*u.y-rd*3.,l=normalize(KL);
  float ds=0.,id=0.;bool hs=false;for(int i=0;i<110;i++){vec2 h=solid(ro+rd*ds);if(h.x<.003){hs=true;id=h.y;break;}ds+=h.x*.82;if(ds>5.6)break;}
  vec3 c=vec3(0);float al=0.;
  ${m.clear?`
  float dj=0.;bool hj=false;for(int i=0;i<80;i++){float h=jelly(ro+rd*dj);if(h<.003){hj=true;break;}dj+=h*.9;if(dj>5.6)break;}
  if(hj&&(!hs||dj<ds)){
    vec3 p=ro+rd*dj,n=nj(p),r=refract(rd,n,1./1.10);float th=.03,iid=0.;bool ih=false;vec3 q=p;for(int i=0;i<44;i++){q=p+r*th;float j=jelly(q);if(j>0.)break;vec2 h=solid(q);if(h.x<.006){ih=true;iid=h.y;break;}th+=clamp(min(-j,h.x)*.8,.022,.16);}
    /* 冰霧：裡面有緩緩捲動的寒氣和冰晶碎光 */
    float fg=0.,sp=0.;for(int i=0;i<10;i++){float s=th*(float(i)+.5)/10.;vec3 x=p+r*s;float a=ns(x*3.2+vec3(sin(t)*.5,cos(t)*.5-1.,0.))*.65+ns(x*7.+vec3(cos(t)*.4,sin(t)*.4,2.))*.35;fg+=S(.38,.72,a);vec3 g=floor(x*13.),f=fract(x*13.)-.5;float z=h3(g);sp+=step(.955,z)*S(.30,.05,length(f))*(.5+.5*sin(t+z*90.));}fg/=10.;
    vec3 T=exp(-(1.06-C)*th*1.05);vec3 deep=mix(C*.50+vec3(.03,.06,.20),mix(C,vec3(1.),.55),S(-.95,.65,p.y));
    c=ih?shadeS(q,r,iid)*T:deep*mix(.62,1.05,fg)*mix(vec3(1.),T,.5);
    float nl=dot(n,l);c+=mix(C,vec3(1.),.65)*(.26*max(0.,nl)+.16*fg);c+=vec3(.9,1.,1.)*min(sp,1.)*.8;
    c+=mix(C,vec3(1.),.45)*pow(max(0.,dot(n,normalize(vec3(.52,-.50,.55)))),4.)*.42;
    /* 胸口寒光核心 */{vec3 k=vec3(0,-.30,-.1)-p;float b=dot(k,r),d2=length(k-r*b);c+=vec3(.75,.95,1.)*exp(-d2*d2*(L>2.5?16.:26.))*(L>2.5?.55:.30)*(ih&&th<b?0.:1.);}
    /* 表面結霜（高階從頭頂和裙襬往內長）*/{float f=ns(p*9.)*.6+ns(p*21.)*.4;float e=S(.62,.80,f+.30*S(.1,.75,abs(p.y+.1))*(L-1.)*.25);c=mix(c,vec3(.94,.99,1.),e*.55);}
    {float k=S(.13,.02,length((vec2(abs(p.x)-.48,p.y+.06))*vec2(.8,1.25)))*step(0.,p.z);c=mix(c,vec3(1.,.62,.80),k*.40);}
    c*=mix(.55,1.,S(.0,.09,solid(p).x));
    float fr=pow(1.-max(0.,-dot(rd,n)),2.2);c+=mix(C,vec3(.85,.97,1.),.6)*fr*.85;vec3 R=reflect(rd,n);c+=env(R)*(.03+.12*step(1.3,env(R).r)+.25*pow(fr,2.));c+=pow(max(0.,dot(n,normalize(l-rd))),110.)*.9;
    al=mix(1.,.55,S(-.62,-.98,p.y))*mix(.80,1.,S(.03,.5,th));
    c*=al;}
  else `:''}if(hs){c=shadeS(ro+rd*ds,rd,id);al=1.;}
  ${m.flame?`{/* 體積火焰：由後往前疊，內焰白黃、外焰橘紅 */vec3 fc=vec3(0);float fa=0.;float d0=1.7,d1=min(hs?ds:4.6,4.6);for(int i=0;i<46;i++){float s=d0+(d1-d0)*(float(i)+.5)/46.;if(d1<=d0)break;vec3 p=ro+rd*s;float f=flm(p);if(f<=0.)continue;f=clamp(f,0.,1.);vec3 e=mix(vec3(1.,.16,.03),vec3(1.,.55,.08),S(.05,.35,f));e=mix(e,vec3(1.,.95,.55),S(.35,.80,f));float a=(1.-fa)*S(0.,.22,f)*.20;fc+=e*a*1.35;fa+=a;}
    c=c*(1.-fa)+fc;al=al*(1.-fa)+fa;c+=fc*.25*al;}`:''}
  c=c/(1.+c*.22)*1.16;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.12);gl_FragColor=vec4(clamp(c,0.,1.)*1.,clamp(al,0.,1.));}`};
  const AT={},FR=12;
  return{FR,M,LIB,get(k,col,lv,px,atk){lv=Math.max(1,Math.min(5,lv|0));const id=[k,col,lv,atk?1:0].join();return AT[id]||(AT[id]=BAKE.strip(atk?1:FR,px||168,(i,s)=>BAKE.run('beast'+k,SRC(k),s,s,{C:BAKE.rgb(col),t:atk?1.2:i/FR*Math.PI*2,A:atk?1:0,L:lv})))}}})();
