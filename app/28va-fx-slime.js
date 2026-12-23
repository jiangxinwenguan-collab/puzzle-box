/* ===== 遊戲中精緻畫面（三之二）：酸液史萊姆精修版 =====
   身體是真的透明果凍：光線折射進去，看得到體內的氣泡、內核、吞下去的東西，厚的地方顏色深、薄的地方透亮。
   五階各有造型：1 水滴寶寶、2 頭頂嫩葉、3 果凍角與尖牙、4 體內骷髏與毒刺、5 黃金王冠史萊姆王。
   SLIMB.get(主色, 階級 1～5, 圖寬, 攻擊) → 影格圖集（範圍同 MONB.ext(1)）。 */
const SLIMB=(()=>{
  const SRC=`uniform vec3 C;uniform float t,A,L;
#define S(a,b,x) smoothstep(a,b,x)
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0<.001?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float h1(float n){return fract(sin(n*127.1)*43758.5);}
/* 呼吸與晃動：上半身比下半身晃得多 */
vec3 wob(vec3 p){float y=max(0.,p.y+.9);p.x-=.045*y*sin(t);p.z-=.02*y*cos(t);p.y+=.9;p.y/=1.+.045*sin(t+1.2)-A*.10;p.y-=.9;p.xz*=1.+.022*sin(t+1.2)-A*.05;return p;}
/* 果凍身體 */
float jelly(vec3 p){
  p=wob(p);vec3 q=vec3(abs(p.x),p.yz);float a=atan(p.z,p.x);
  float w=L<1.5?.74:L<2.5?.82:.88,h=L<1.5?.66:L<2.5?.70:.74;
  float s=el(p-vec3(0,-.24,0),vec3(w,h,w*.90));
  /* 攤在地上的裙邊，幾道流下來的黏液 */
  float sk=1.+.075*sin(a*3.+1.)+.05*sin(a*5.+t);s=sm(s,el(p-vec3(0,-.84,.04),vec3((w+.13)*sk,.145,(w+.05)*sk)),.24);
  if(L<2.5)s=sm(s,cap(p,vec3(0,.12,0),vec3(.05*sin(t),.60,0),.30,.10),.36);
  /* 1 階頭頂的小捲尖 */
  if(L<1.5){s=sm(s,cap(p,vec3(.0,.56,0),vec3(.12,.76,0),.10,.055),.10);s=sm(s,length(p-vec3(.20,.74,0))-.062,.09);}
  if(L>1.5&&L<2.5)s=sm(s,length(q-vec3(.80,-.50+.03*sin(t+p.x*3.),.22))-.15,.14);
  if(L>2.5&&L<3.5){s=sm(s,cap(q,vec3(.34,.30,0),vec3(.58,.70,-.04),.17,.10),.14);s=sm(s,cap(q,vec3(.58,.70,-.04),vec3(.50,.95,.02),.10,.022),.07);
    s=sm(s,cap(q,vec3(.72,-.34,.2),vec3(.98,-.12+A*.35+.04*sin(t),.36),.15,.13),.13);}
  if(L>3.5&&L<4.5){float r=9.;r=min(r,cap(p,vec3(0,.40,-.05),vec3(.03*sin(t),.98,-.12),.17,.018));r=min(r,cap(q,vec3(.28,.32,-.05),vec3(.46,.82,-.10),.15,.018));r=min(r,cap(q,vec3(.54,.08,-.08),vec3(.90,.50,-.14),.14,.018));r=min(r,cap(q,vec3(.70,-.26,-.06),vec3(1.10,.04,-.10),.13,.018));s=sm(s,r,.12);
    s=sm(s,cap(q,vec3(.60,-.46,.3),vec3(.78,-.46+A*.4+.03*sin(t),.64),.16,.15),.13);}
  if(L>4.5){s=sm(s,el(p-vec3(0,.10,0),vec3(.62,.46,.56)),.20);s=sm(s,cap(q,vec3(.70,-.36,.2),vec3(.96,-.28+A*.45+.05*sin(t),.48),.18,.16),.14);}
  /* 滴下來的黏液條 */
  for(int i=0;i<5;i++){float f=float(i),b=f*1.2566+.94;vec3 o=vec3(cos(b)*w*.93,-.42-.14*h1(f),sin(b)*w*.86);s=sm(s,cap(p,o,o+vec3(cos(b)*.05,-.34,sin(b)*.05),.055,.085),.10);}
  s=max(s,-p.y-.965);
  return s*.86;}
#define EX (L<1.5?.25:.29)
#define EY (L<1.5?-.16:-.10)
#define EZ (L<1.5?.55:L<2.5?.62:.68)
#define ER (L<1.5?.175:L<4.5?.18:.17)
/* 不透明的東西：2 眼睛 3 深色 5 金 6 葉子 7 紅寶石 8 骨頭 9 牙齒 10 舌頭 11 紅披風 12 白毛 */
float NC=0.;
vec2 solid(vec3 p){
  p=wob(p);vec3 q=vec3(abs(p.x),p.yz);vec2 d=vec2(9.,0.);
  vec3 e=q-vec3(EX,EY,EZ);d=U(d,vec2(el(e,vec3(ER,ER*1.22,ER*.62)),2.));
  if(L>2.5)d=U(d,vec2(cap(e,vec3(-ER*.95,ER*(L>4.5?1.35:1.02),ER*.40),vec3(ER*1.05,ER*(L>4.5?1.55:1.62),ER*.15),.042,.052),3.));
  /* 嘴巴 */
  vec3 m=p-vec3(0,EY-.27,EZ+.075-(L<1.5?.02:0.));float mw=L<1.5?.09:L<2.5?.12:.17,mh=L<1.5?.055:L<2.5?.05:.075+A*.05;
  m.y-=(L>2.5?-.9:.0)*0.;float mo=max(el(m,vec3(mw,mh*1.7,.07)),m.y-mh*.25);d=U(d,vec2(mo,3.));
  d=U(d,vec2(max(el(m-vec3(.0,-mh*1.05,.022),vec3(mw*.62,mh*.7,.06)),mo-.012),10.));
  if(L>1.5&&L<2.5)d=U(d,vec2(cap(m,vec3(.06,mh*.25,.05),vec3(.055,-mh*.8,.06),.026,.006),9.));
  if(L>2.5&&L<4.5){vec3 k=vec3(abs(m.x),m.yz);d=U(d,vec2(cap(k,vec3(.105,mh*.3,.045),vec3(.095,-mh*1.25,.065),.034,.005),9.));}
  /* 2 階嫩葉 */
  if(L>1.5&&L<2.5){vec3 g=p-vec3(0,.64,0);d=U(d,vec2(cap(g,vec3(0,-.06,0),vec3(.02,.12,0),.022,.018),6.));for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 l=g-vec3(.02,.12,0);l.x*=s;l.xy=rot(-.42-.08*sin(t))*l.xy;l.y-=l.x*l.x*.5;float r=max(length(vec2(l.x-.17,l.z)-vec2(0,-.10))-.205,length(vec2(l.x-.17,l.z)-vec2(0,.10))-.205);d=U(d,vec2(max(r,abs(l.y)-.012)*.7,6.));}}
  /* 4 階：體內骷髏與骨頭 */
  if(L>3.5&&L<4.5){vec3 k=p-vec3(-.42,.20,.12);k.xy=rot(.35+.12*sin(t))*k.xy;float s=el(k,vec3(.17,.155,.17));s=sm(s,el(k-vec3(0,-.14,.05),vec3(.10,.07,.10)),.05);s=max(s,-(length(vec3(abs(k.x)-.07,k.y+.01,k.z-.15))-.052));s=max(s,-(length(k-vec3(0,-.08,.17))-.025));d=U(d,vec2(s,8.));
    vec3 b=p-vec3(.46,-.50,.20);b.xy=rot(.6+.1*sin(t+2.))*b.xy;float o=cap(b,vec3(-.14,0,0),vec3(.14,0,0),.028,.028);b.x=abs(b.x)-.15;b.y=abs(b.y)-.032;o=min(o,length(b)-.043);d=U(d,vec2(o,8.));}
  /* 5 階：王冠、毛領披風、胸前寶石、小鬍子 */
  if(L>4.5){vec3 k=p-vec3(0,.545,-.02);k.xy=rot(.10)*k.xy;float a=atan(k.z,k.x),pk=.17+.20*pow(abs(cos(a*2.5)),1.6);float r=.36+k.y*.30;vec2 z=vec2(abs(length(k.xz)-r)-.024,abs(k.y-pk*.5)-pk*.5);float cr=(min(max(z.x,z.y),0.)+length(max(z,0.))-.016)*.62;
    cr=min(cr,tor(k-vec3(0,.02,0),.375,.045));cr=min(cr,tor(k-vec3(0,.14,0),.405,.018));
    for(int i=0;i<5;i++){float b=float(i)*1.2566;vec3 c=k-vec3(cos(b)*.475,.40,sin(b)*.475);cr=min(cr,length(c)-.05);}
    d=U(d,vec2(cr,5.));
    float jw=9.;for(int i=0;i<5;i++){float b=1.5708+float(i)*1.2566;jw=min(jw,el(k-vec3(cos(b)*.405,.085,sin(b)*.405),vec3(.052,.06,.052)));}d=U(d,vec2(jw,7.));
    vec3 cp=p-vec3(0,-.42,-.36);cp.z+=.10+.05*sin(cp.x*9.);cp.x/=1.-.16*cp.y;float cw=el(cp,vec3(1.06,.86,.13));cw=max(cw,-p.y-.93+.05*sin(cp.x*9.));if(NC<.5){d=U(d,vec2(cw*.7,11.));vec3 k2=q-vec3(.80,.10,-.16);d=U(d,vec2(length(k2)-.105,5.));d=U(d,vec2(length(k2-vec3(.0,.0,.085))-.055,7.));}
  }
  return d;}
float bub(vec3 o,vec3 r,float mx,out float g){float s=0.;g=0.;for(int i=0;i<9;i++){float f=float(i),k=h1(f+2.),u=fract(h1(f+5.)+t/6.28318*(1.+floor(k*1.99)));vec3 c=vec3((h1(f)-.5)*1.05+.03*sin(t*2.+f),-.82+u*1.15,(h1(f+9.)-.5)*.8+.1);c.xz*=1.-.45*u;float R=(.030+.055*k)*S(0.,.12,u)*S(1.,.86,u);
    float b=dot(c-o,r);if(b<0.||b>mx)continue;float d=length(o+r*b-c)/max(R,.001);if(d>1.)continue;float e=pow(d,5.);s+=e*.55+.05;g+=S(.34,.12,length((o+r*b-c).xy/max(R,.001)-vec2(-.38,.42)));}return s;}
vec3 env(vec3 d){float y=d.y;vec3 c=mix(vec3(.10,.09,.20),vec3(.42,.46,.72),S(-.4,.9,y));vec3 k=normalize(vec3(-.55,.70,.55));vec3 u=normalize(cross(k,vec3(0,1,0))),w=cross(u,k);vec2 q=vec2(dot(d,u),dot(d,w));float f=step(0.,dot(d,k));
  /* 窗戶形的柔光箱，中間有窗格 */
  float b=S(.31,.27,abs(q.x))*S(.27,.23,abs(q.y))*f;b*=1.-.55*S(.030,.012,abs(q.x))-.55*S(.028,.012,abs(q.y));c+=b*vec3(2.1,2.05,1.95);
  c+=vec3(.75,.85,1.25)*S(.90,.97,dot(d,normalize(vec3(.85,.10,.35))));return c;}
vec3 nj(vec3 p){vec2 e=vec2(.005,-.005);return normalize(e.xyy*jelly(p+e.xyy)+e.yyx*jelly(p+e.yyx)+e.yxy*jelly(p+e.yxy)+e.xxx*jelly(p+e.xxx));}
vec3 nsd(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*solid(p+e.xyy).x+e.yyx*solid(p+e.yyx).x+e.yxy*solid(p+e.yxy).x+e.xxx*solid(p+e.xxx).x);}
vec3 KL=vec3(-.50,.76,.55);
vec3 shadeS(vec3 p,vec3 rd,float id){
  vec3 n=nsd(p),l=normalize(KL),al=vec3(1);vec3 w=wob(p);float gl=.4,po=50.,met=0.,emi=0.,sf=0.;
  if(id<2.5){vec3 e=vec3(abs(w.x),w.yz)-vec3(EX,EY,EZ);float sd=sign(w.x);vec2 g=e.xy/ER;g.x+=.10;g.y+=.06-A*.2;float r=length(g*vec2(1.,.88));
    al=vec3(1.,1.,.97)*mix(.80,1.,S(1.05,.4,g.y));vec3 ic=L>2.5?(L>4.5?vec3(1.,.70,.12):vec3(1.,.82,.10)):vec3(.24,.52,.10);
    vec3 ir=mix(ic*.42,ic*1.35,S(.55,-.5,g.y));float an=atan(g.y,g.x);ir*=.88+.18*sin(an*18.)*S(.2,.6,r);al=mix(al,ir,S(.74,.69,r));al=mix(al,ic*.18,S(.05,.0,abs(r-.71)));
    float pu=L>2.5&&L<4.5?length(g*vec2(2.1,.80)):length(g*vec2(1.,.88));al=mix(al,vec3(.02,.03,.03),S(.45,.40,pu));
    vec2 q=vec2(g.x*sd,g.y);float hl=S(.25,.19,length(q-vec2(-.24,.34)))+.8*S(.12,.08,length(q-vec2(.25,-.28)));al=mix(al,vec3(1),min(hl,1.));emi=min(hl,1.);gl=.9;po=140.;}
  else if(id<3.5){al=mix(vec3(.05,.10,.04),C*.22,.6);gl=.5;}
  else if(id<5.5){al=vec3(1.,.70,.18);met=1.;}
  else if(id<6.5){al=mix(vec3(.24,.62,.16),vec3(.62,.90,.30),S(.6,.95,w.y));al*=.82+.25*S(.0,.02,abs(w.z));sf=.5;}
  else if(id<7.5){al=vec3(.95,.10,.22);gl=1.6;po=90.;sf=.6;}
  else if(id<8.5){al=vec3(.96,.93,.80);gl=.2;}
  else if(id<9.5){al=vec3(1.,.98,.90);gl=.8;}
  else if(id<10.5){al=vec3(.98,.42,.50);gl=.7;sf=.3;}
  else if(id<11.5){al=vec3(.78,.08,.16)*(.8+.25*sin(atan(w.x,-w.z)*9.));gl=.12;}
  else{al=vec3(.98,.96,.92);al*=1.-.75*S(.86,.95,sin(atan(w.z,w.x)*13.)*sin(w.y*20.+1.6));gl=.05;sf=.35;}
  float ao=1.;for(int i=1;i<4;i++){float q=.08*float(i);ao-=max(0.,q-min(solid(p+n*q).x,jelly(p+n*q)+.05))*1.1/float(i);}ao=clamp(ao,.35,1.);
  float nl=dot(n,l),df=mix(max(0.,nl),nl*.5+.5,.45+sf*.4);vec3 c=al*(df*vec3(1.16,1.10,1.)+ao*mix(vec3(.18,.22,.20),vec3(.38,.42,.58),n.y*.5+.5));
  vec3 r=reflect(rd,n);if(met>0.){float e=S(-.4,.1,r.y)*.30+S(.25,.55,r.y+.25*r.x)*1.05+S(.14,.0,abs(r.y+.35))*.4;c=al*(.26+e*1.3)*mix(.6,1.,ao)+vec3(1.,.95,.8)*pow(max(0.,dot(r,l)),40.)*1.3;}
  else c+=gl*(pow(max(0.,dot(n,normalize(l-rd))),po)*1.1+S(.80,.88,dot(r,l))*.5);
  c+=pow(1.-max(0.,-dot(rd,n)),3.)*vec3(.35,.45,.65)*.6*ao;
  return mix(c,al*1.1,emi);}
void main(){
  vec2 u=v*1.7;vec3 rd=normalize(vec3(0,-.20,-1.)),up=normalize(cross(vec3(1,0,0),rd)),ro=vec3(u.x,0,0)+up*u.y-rd*3.,l=normalize(KL);
  float dj=0.,ds=0.,id=0.;bool hj=false,hs=false;
  for(int i=0;i<80;i++){float h=jelly(ro+rd*dj);if(h<.003){hj=true;break;}dj+=h*.9;if(dj>6.)break;}
  for(int i=0;i<90;i++){vec2 h=solid(ro+rd*ds);if(h.x<.003){hs=true;id=h.y;break;}ds+=h.x*.85;if(ds>6.||(hj&&ds>dj+.02))break;}
  if(hs&&(!hj||ds<=dj)){vec3 c=shadeS(ro+rd*ds,rd,id);c=c/(1.+c*.20)*1.15;gl_FragColor=vec4(clamp(c,0.,1.),1.);return;}
  if(!hj){gl_FragColor=vec4(0);return;}
  vec3 p=ro+rd*dj,n=nj(p),r=refract(rd,n,1./1.22);
  /* 進到果凍裡：一路走到出口或撞到體內的東西 */
  NC=1.;float th=.03;float iid=0.;bool ih=false;vec3 q=p;for(int i=0;i<44;i++){q=p+r*th;float j=jelly(q);if(j>.0)break;vec2 h=solid(q);if(h.x<.006){ih=true;iid=h.y;break;}th+=clamp(min(-j,h.x)*.8,.022,.16);}
  vec3 ab=(1.05-C)*(1.05-C)*1.35+vec3(.16,.10,.16);vec3 T=exp(-ab*th*1.75);
  vec3 bg;float dk=S(.25,-.85,p.y);if(ih)bg=shadeS(q,r,iid)*1.05;
  else{vec3 m=-nj(q);vec3 o=refract(r,m,1.22);if(dot(o,o)<.01)o=reflect(r,m);bg=mix(C*.55,vec3(.80,.92,.72),.45)*(.55+.55*S(-.9,.4,q.y));bg+=env(o)*.34;
    /* 光從左上穿過身體，聚在右下，形成亮斑 */
    bg+=mix(C,vec3(1.),.35)*1.55*pow(max(0.,dot(normalize(q-vec3(0,-.3,0)),-l)),2.6);}
  NC=0.;vec3 c=bg*T;
  /* 體內散射：靠光的一側霧霧亮亮 */
  float inl=clamp(-jelly(p+l*.35)*1.7,0.,1.);c+=C*(1.-exp(-th*1.1))*(.05+.40*(1.-inl)*S(-.95,.35,p.y))*(.6+.5*max(0.,dot(n,l)*.5+.5));
  /* 光穿過果凍，聚在受光面的對側，形成亮亮的一彎 */
  {float k=max(0.,dot(n,normalize(vec3(.52,-.50,.55))));c+=mix(C,vec3(1.,1.,.72),.38)*(pow(k,3.5)*.62+pow(k,14.)*.35)*S(-.96,-.70,p.y);}
  /* 內核：發光的核心，階級越高越亮 */
  {vec3 k=vec3(.10+.05*sin(t),-.30+.04*cos(t),-.12)-p;float b=dot(k,r);float d=length(k-r*b);float cr=L<1.5?.13:.17;vec3 cc=L>4.5?vec3(1.,.85,.30):mix(C,vec3(1.,1.,.55),.6);float vis=ih&&th<b?0.:1.;
   c+=cc*vis*(exp(-d*d/(cr*cr*2.2))*(L>2.5?1.0:.62)+S(cr,cr*.6,d)*.30)*(.35+.65*T.g);}
  float g;float s=bub(p,r,th,g);c+=(mix(C,vec3(1.),.65)*s*.75+g*.9)*(.45+.55*T);
  /* 4 階毒斑 */
  if(L>3.5&&L<4.5){vec3 w=wob(p);float k=0.;for(int i=0;i<7;i++){float f=float(i);vec3 o=vec3((h1(f+20.)-.5)*1.5,h1(f+31.)*.9-.75,.0);k=max(k,S(.085+.05*h1(f),.03,length(w.xy-o.xy)));}k*=step(0.,w.z);c=mix(c,vec3(.20,.42,.06)+c*.35,k*.55);}
  /* 臉頰 */
  {vec3 w=wob(p);float k=S(.15,.02,length((vec2(abs(w.x)-EX-.20,w.y-EY+.18))*vec2(.8,1.25)))*step(0.,w.z);c=mix(c,vec3(1.,.46,.40)*(.6+.4*T.g),k*(L<2.5?.50:.28));}
  float ao=clamp(1.-.55*S(-.45,-.97,p.y)*(1.-max(0.,n.y)),.4,1.);c*=ao;
  /* 眼睛、嘴在果凍上的接觸陰影 */
  c*=mix(.55,1.,S(.0,.10,solid(p).x));
  float fr=.035+.965*pow(1.-max(0.,-dot(rd,n)),4.);vec3 R=reflect(rd,n);c+=env(R)*min(fr*1.1+.14*step(1.3,env(R).r),.85);
  c+=pow(max(0.,dot(n,normalize(l-rd))),160.)*1.3;
  float rim=pow(1.-max(0.,-dot(rd,n)),2.4);c+=mix(C,vec3(.85,1.,.75),.45)*rim*.42*(.5+.5*S(-.8,.6,p.y+n.x*.4));
  c*=mix(vec3(1.),C*.62+.12,dk*.55*S(.2,1.1,th));c*=mix(.62,1.,S(.0,.26,-dot(rd,n)));
  c=c/(1.+c*.24)*1.17;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);
  /* 薄的邊緣微微透出後面的地板 */
  float al=mix(.86,1.,S(.05,.7,th));gl_FragColor=vec4(clamp(c,0.,1.)*al,al);}`;
  const AT={},FR=16;
  return{FR,get(col,lv,px,atk){lv=Math.max(1,Math.min(5,lv|0));const id=[col,lv,atk?1:0].join();return AT[id]||(AT[id]=BAKE.strip(atk?1:FR,px||168,(i,s)=>BAKE.run('slime',SRC,s,s,{C:BAKE.rgb(col),t:atk?1.2:i/FR*Math.PI*2,A:atk?1:0,L:lv})))}}})();
