/* ===== 遊戲中精緻畫面（三之四）：敵方冒險者 精修版 =====
   有真的骨架：髖、膝、踝、肩、肘、腕，膝蓋只往前彎、手肘只往前彎；走路時手腳交替，踩地的腳貼著地面。
   手掌由「指尖方向 D、掌心方向 N、拇指方向 T」決定：垂手時掌心朝大腿、拇指朝前；握劍時劍從拇指那側伸出去。
   面向玩家，所以冒險者的右手在畫面左邊。
   HEROB.get(種類 10 劍士 11 斥候 12 盾兵 13 寶箱賊 14 勇者, 主色, 圖寬, 攻擊) → 影格圖集，範圍是 ±EXT。 */
const HEROB=(()=>{
  const FR=16,EXT=1.4;
  /* 材質：1 膚 2 眼 3 深色 4 頭髮 5 金 6 鋼 7 寶石 8 主色布 9 皮革 10 木頭 11 紅布 12 鎖子甲 13 發光 14 深色布 15 靴手套 */
  const RIG=`
vec3 HP[2],KN[2],AN[2],SH[2],EB[2],WR[2],HD[2],HN[2],HT[2];float OY;
void pose(){
  for(int i=0;i<2;i++){float s=i==0?-1.:1.,ph=t+(i==0?3.14159:0.),th=.50*sin(ph),k=.16+.80*max(0.,cos(ph));
    if(A>.5){th=i==0?-.34:.42;k=i==0?.12:.50;}
    HP[i]=vec3(s*.125,-.40,0.);float o=s*(A>.5?.10:.02);KN[i]=HP[i]+vec3(o,-cos(th)*.27,sin(th)*.27);AN[i]=KN[i]+vec3(o*.6,-cos(th-k)*.25,sin(th-k)*.25);
    /* 垂手擺動：跟同側的腳相反 */float a=-.42*sin(ph),e=.42;SH[i]=vec3(s*.275,.035,0.);EB[i]=SH[i]+vec3(s*.085,-cos(a)*.215,sin(a)*.215);WR[i]=EB[i]+vec3(-s*.015,-cos(a+e)*.19,sin(a+e)*.19);
    HD[i]=normalize(WR[i]-EB[i]);HN[i]=vec3(-s,0.,0.);HT[i]=normalize(cross(HD[i],HN[i])*(-s));if(HT[i].z<0.)HT[i]=-HT[i];}
  OY=-.955-min(AN[0].y,AN[1].y);}
/* 把 D 調成跟 T 垂直，掌心 N 重新算（保留原本朝向） */
void grip(int i,vec3 D,vec3 N,vec3 T){T=normalize(T);D=normalize(D-T*dot(D,T));vec3 n=cross(T,D);if(dot(n,N)<0.)n=-n;if(i==0){HD[0]=D;HN[0]=n;HT[0]=T;}else{HD[1]=D;HN[1]=n;HT[1]=T;}}
float hand(vec3 p,vec3 w,vec3 D,vec3 N,vec3 T,float g){const float Z=1.30;vec3 q=(p-w)/Z,l=vec3(dot(q,T),dot(q,D),dot(q,N));float b=length(l-vec3(0,.09,.02));if(b>.32)return (b-.20)*Z;
  float s=bx(l-vec3(0,.068,0),vec3(.066,.068,.034),.032);
  for(int i=0;i<4;i++){float x=(1.5-float(i))*.036,o=i==1||i==2?.012:0.;vec3 a=vec3(x,.125,.004),m=mix(vec3(x,.182+o,.018),vec3(x,.150,.074),g),e=mix(vec3(x*.92,.216+o,.052),vec3(x,.078,.088),g);s=sm(s,min(cap(l,a,m,.0215,.0205),cap(l,m,e,.0205,.0175)),.014);}
  vec3 m=mix(vec3(.098,.085,.030),vec3(.080,.088,.070),g),e=mix(vec3(.098,.135,.046),vec3(.028,.112,.112),g);s=sm(s,min(cap(l,vec3(.045,.030,.012),m,.028,.024),cap(l,m,e,.024,.019)),.018);return s*Z;}
vec3 gp(int i){return i==0?WR[0]+(HD[0]*.098+HN[0]*.046)*1.3:WR[1]+(HD[1]*.098+HN[1]*.046)*1.3;}
/* 武器座標：x 劍面寬、y 沿拇指方向、z 劍的厚度 */
vec3 wp(vec3 p){vec3 q=p-gp(0),T=HT[0],Z=normalize(vec3(.25,.1,1.)-T*dot(vec3(.25,.1,1.),T)),X=cross(T,Z);return vec3(dot(q,X),dot(q,T),dot(q,Z));}
vec2 sword(vec3 p,float ln,float w){vec3 g=wp(p);float tp=clamp((ln+.13-g.y)*4.5,0.,1.);float bl=max(abs(g.x)*.42+abs(g.z)*1.6-w*.42*tp,max(.12-g.y,g.y-ln-.13))*.7;
  vec2 d=vec2(bl,6.);d=U(d,vec2(bx(g-vec3(0,.115,0),vec3(.075+w*.9,.026,.036),.018),5.));d=U(d,vec2(cap(g,vec3(0,-.13,0),vec3(0,.10,0),.026,.026),9.));d=U(d,vec2(length(g-vec3(0,-.155,0))-.042,5.));return d;}
`;
  const OUT={
    /* 劍士：開面鋼盔紅羽毛、鎖子甲外罩藍袍、長劍 */
    10:{hold:1,torso:8,arm:12,glove:15,leg:14,boot:9,hair:'vec3(.36,.20,.10)',iris:'vec3(.25,.48,.92)',skirt:.20,x:`
      float hm=max(el(h-vec3(0,.05,-.02),vec3(.398,.395,.395)),-el(h-vec3(0,-.10,.40),vec3(.285,.265,.30)));hm=max(hm,-h.y-.27);d=U(d,vec2(hm*.9,6.));
      float rm=max(abs(el(h-vec3(0,.05,-.02),vec3(.398,.395,.395)))-.024,abs(el(h-vec3(0,-.10,.40),vec3(.285,.265,.30))-.008)-.024);d=U(d,vec2(max(rm,-h.y-.27)*.8,5.));
      d=U(d,vec2(bx(h-vec3(0,.31,.20),vec3(.028,.16,.20),.02),5.));
      vec3 f=h-vec3(0,.45,-.06);f.x+=.03*sin(f.y*8.+t);float pl=9.;for(int i=0;i<4;i++){float k=float(i);pl=sm(pl,cap(f,vec3(0,.0,.12-k*.09),vec3(0,.20-k*.045,-.02-k*.13),.062,.030),.05);}d=U(d,vec2(pl+.010*sin(f.y*70.+f.z*50.),11.));
      d=U(d,vec2(max(el(q-vec3(.285,.055,0),vec3(.145,.115,.15)),-q.y-.005),6.));`+'d=U(d,sword(p,.56,.062));'},
    /* 斥候：綠兜帽尖角、皮背心、短披風、短刀、瀏海 */
    11:{hold:1,torso:9,arm:8,glove:15,leg:14,boot:9,slim:1,hair:'vec3(.80,.46,.16)',iris:'vec3(.30,.66,.24)',skirt:.13,x:`
      float ho=sm(el(h-vec3(0,.05,-.05),vec3(.425,.415,.405)),cap(h,vec3(0,.30,-.18),vec3(.10,.56,-.46),.18,.02),.16);ho=max(ho,-el(h-vec3(0,-.06,.40),vec3(.300,.325,.36)));d=U(d,vec2(ho*.88,8.));
      float hr=9.;for(int i=0;i<5;i++){float k=float(i)-2.;hr=sm(hr,cap(h,vec3(k*.075+.03,.27,.24),vec3(k*.118-.03,.125+abs(k)*-.03,.345-abs(k)*.038),.070,.014),.03);}d=U(d,vec2(hr*.9,4.));
      float cp=max(abs(el(p-vec3(0,-.02,-.01),vec3(.37,.21,.27)))-.022,-(p.y+.10-.14*S(.0,.3,p.z)));d=U(d,vec2(cp*.8,8.));d=U(d,vec2(length(p-vec3(0,.045,.262))-.040,5.));
      vec3 b=p-vec3(0,-.30,-.24);b.z+=.03*sin(t+b.y*5.);d=U(d,vec2(bx(b,vec3(.24-b.y*.14,.34,.022),.02)*.8,8.));
      {vec3 s=p-vec3(.03,-.12,0);s.xy=rot(.78)*s.xy;d=U(d,vec2(max(abs(el(p-vec3(0,-.09,0),vec3(.262,.25,.198)))-.012,abs(s.x)-.026)*.8,15.));}`+'d=U(d,sword(p,.30,.052));'},
    /* 盾兵：全罩盔、大肩甲、鳶盾、釘頭錘 */
    12:{hold:1,shield:1,torso:6,arm:6,glove:6,leg:6,boot:6,wide:1,face:0,hair:'vec3(.2)',iris:'vec3(.4)',skirt:.0,x:`
      float hm=el(h-vec3(0,.02,0),vec3(.385,.42,.385));hm=sm(hm,cyl(h-vec3(0,-.12,0),.33,.19,.06),.08);vec3 v=h-vec3(0,.0,.36);float sl=min(bx(vec3(q.x-.135,v.y+.02*q.x*3.,v.z),vec3(.095,.026,.14),.012),bx(v-vec3(0,-.17,0),vec3(.020,.10,.14),.01));d=U(d,vec2(max(hm,-sl),6.));d=U(d,vec2(el(h-vec3(0,.0,.0),vec3(.345,.36,.335)),3.));
      d=U(d,vec2(el(vec3(q.x-.135,h.y,h.z-.318),vec3(.040,.020,.022)),13.));d=U(d,vec2(max(abs(el(h-vec3(0,.02,0),vec3(.385,.42,.385)))-.026,min(abs(h.x),abs(h.y-.10))-.026)*.8+step(h.z,-.1)*.03,5.));
      for(int i=0;i<3;i++){vec3 r=vec3(q.x-.12-float(i)*.055,h.y+.17+float(i)*.02,h.z-.325+float(i)*.03);d=U(d,vec2(length(r)-.013,3.));}
      float pd=max(el(q-vec3(.345,.055,0),vec3(.205,.175,.205)),-(q.y+.02));pd=min(pd,max(el(q-vec3(.365,-.03,0),vec3(.180,.13,.185)),-(q.y+.09)));d=U(d,vec2(pd*.9,6.));d=U(d,vec2(max(abs(el(q-vec3(.345,.055,0),vec3(.205,.175,.205)))-.020,abs(q.y+.015)-.018)*.8,5.));
      float fl=max(abs(el(p-vec3(0,-.42,0),vec3(.30,.24,.25)))-.022,abs(p.y+.44)-.10);d=U(d,vec2(fl*.8,6.));for(int i=0;i<2;i++){d=U(d,vec2(el(p-KN[i]-vec3(0,0,.055),vec3(.095,.095,.075)),5.));}
      vec3 g=p-vec3(.33,-.27,.50);g.xz=rot(-.22)*g.xz;float yy=g.y;float wd=.285*(1.-pow(clamp(-(yy-.08)/.50,0.,1.),2.));float sd=max(abs(g.x)-wd,max(yy-.31+.05*abs(g.x)*3.,-yy-.44))*.72;float cv=g.z+g.x*g.x*.9+yy*yy*.18;float pn=max(sd,abs(cv)-.026);d=U(d,vec2(pn*.8,8.));d=U(d,vec2(max(abs(sd)-.026,abs(cv)-.040)*.8,5.));d=U(d,vec2(max(max(min(abs(g.x),abs(yy-.06))-.024,sd),abs(cv-.016)-.026)*.8,5.));d=U(d,vec2(el(g-vec3(0,.06,.03),vec3(.072,.072,.055)),7.));
      vec3 m=wp(p);d=U(d,vec2(cap(m,vec3(0,-.16,0),vec3(0,.42,0),.028,.028),10.));vec3 b=m-vec3(0,.47,0);float ba=length(b)-.095;float an=atan(b.z,b.x);ba=min(ba,max(max(length(b.xz)-.165,abs(b.y)-.095+.25*(length(b.xz)-.09)),abs(sin(an*3.))*length(b.xz)-.030)*.7);d=U(d,vec2(ba,6.));d=U(d,vec2(cap(b,vec3(0,.08,0),vec3(0,.19,0),.034,.004),5.));d=U(d,vec2(tor(m-vec3(0,.36,0),.034,.018),5.));`},
    /* 寶箱賊：蒙面兜帽、雙手環抱寶箱 */
    13:{chest:1,torso:14,arm:8,glove:15,leg:14,boot:9,slim:1,mask:1,hair:'vec3(.16,.13,.22)',iris:'vec3(.86,.56,.14)',skirt:.12,x:`
      float ho=sm(el(h-vec3(0,.05,-.05),vec3(.420,.410,.400)),cap(h,vec3(0,.20,-.24),vec3(-.06,.18,-.52),.20,.05),.14);ho=max(ho,-el(h-vec3(0,-.03,.42),vec3(.305,.250,.36)));d=U(d,vec2(ho*.88,8.));
      float hr=9.;for(int i=0;i<4;i++){float k=float(i)-1.5;hr=sm(hr,cap(h,vec3(k*.08,.25,.26),vec3(k*.105+.05,.11-k*.02,.350-abs(k)*.03),.055,.012),.03);}d=U(d,vec2(hr*.9,4.));
      float sc=length(vec2(length(p.xz*vec2(1.,1.1))-.215,p.y-.075))-.085;sc+=.010*sin(atan(p.z,p.x)*9.+p.y*30.);d=U(d,vec2(sc*.85,11.));vec3 b=p-vec3(-.15,-.10,-.27);b.xy=rot(-.25+.10*sin(t))*b.xy;d=U(d,vec2(bx(b,vec3(.065,.24,.02),.02)*.85,11.));
      vec3 g=p-vec3(0,-.235,.415);g.yz=rot(-.06)*g.yz;float bd=bx(g-vec3(0,-.055,0),vec3(.262,.105,.165),.02);float ld=max(length(vec2(g.z,(g.y-.062)*1.15))-.168,max(abs(g.x)-.262,.066-g.y));d=U(d,vec2(min(bd,ld*.9),10.));
      float bn=min(max(bx(g-vec3(0,-.055,0),vec3(.272,.115,.176),.02),abs(abs(g.x)-.165)-.030),max(max(length(vec2(g.z,(g.y-.062)*1.15))-.180,.060-g.y),abs(abs(g.x)-.165)-.030));bn=min(bn,max(bx(g-vec3(0,.052,0),vec3(.270,.020,.175),.012),-9.));bn=min(bn,bx(vec3(abs(g.x)-.245,g.y+.055,g.z),vec3(.028,.118,.178),.015));d=U(d,vec2(bn*.9,5.));d=U(d,vec2(bx(g-vec3(0,.030,.180),vec3(.050,.058,.022),.016),5.));d=U(d,vec2(el(g-vec3(0,.030,.202),vec3(.014,.024,.012)),3.));`},
    /* 勇者：金髮王冠、金邊白甲、紅披風、大劍、胸口寶石 */
    14:{hold:1,boss:1,torso:6,arm:14,glove:5,leg:14,boot:5,hair:'vec3(1.,.74,.24)',iris:'vec3(.20,.62,.95)',skirt:.19,x:`
      float hr=max(el(h-vec3(0,.055,-.045),vec3(.405,.405,.40)),-el(h-vec3(0,-.13,.40),vec3(.292,.30,.33)));
      for(int i=0;i<5;i++){float k=float(i)-2.;hr=sm(hr,cap(h,vec3(k*.085-.02,.29,.20),vec3(k*.130+.05,.090-abs(k)*.045,.345-abs(k)*.045),.080,.012),.03);}
      hr=sm(hr,cap(q-vec3(0,.50,0),vec3(.33,.02,.06),vec3(.345,-.25,.12),.075,.014),.04);for(int i=0;i<4;i++){float k=float(i)-1.5;hr=sm(hr,cap(h,vec3(k*.17,-.02,-.26),vec3(k*.21,-.36,-.26),.13,.02),.05);}
      hr+=.007*sin(atan(h.x,h.z+.3)*34.+h.y*9.);d=U(d,vec2(hr*.86,4.));
      vec3 cw=(h-vec3(0,.315,-.02))/.80;d=U(d,vec2(crown(cw,.33)*.80,5.));d=U(d,vec2(jewels(cw,.33)*.80,7.));
      float br=max(abs(el(p-vec3(0,-.075,0),vec3(.285,.215,.205)))-.020,-(p.y+.21));float pt=abs(abs(p.x)-.0)-.0;d=U(d,vec2(br*.85,6.));d=U(d,vec2(max(abs(el(p-vec3(0,-.075,0),vec3(.285,.215,.205)))-.030,min(abs(p.y+.205)-.018,abs(length(p.xy-vec2(0,-.04))-.092)-.016+step(p.z,0.)))*.8,5.));d=U(d,vec2(el(p-vec3(0,-.04,.215),vec3(.062,.068,.040)),13.));
      float pd=max(el(q-vec3(.325,.06,0),vec3(.175,.145,.18)),-(q.y+.015));d=U(d,vec2(pd*.9,6.));d=U(d,vec2(max(abs(el(q-vec3(.325,.06,0),vec3(.175,.145,.18)))-.020,abs(q.y+.008)-.020)*.8,5.));d=U(d,vec2(cap(q,vec3(.38,.17,0),vec3(.52,.29,-.02),.050,.008),5.));
      for(int i=0;i<2;i++){d=U(d,vec2(el(p-KN[i]-vec3(0,0,.05),vec3(.088,.095,.070)),5.));d=U(d,vec2(cap(p-vec3(0,0,.018),mix(KN[i],AN[i],.25),AN[i],.098,.088),6.));}
      vec3 k=p-vec3(0,-.38,-.27);k.z+=.05*sin(p.y*5.+t)+.03*sin(p.x*11.+t)+.10*(k.y+.4);d=U(d,vec2(bx(k,vec3(.40-k.y*.30,.50,.022),.02)*.68,11.));d=U(d,vec2(max(bx(k,vec3(.42-k.y*.30,.52,.032),.02),-k.y-.44)*.68+step(-.44,k.y)*.05,5.));
      d=U(d,vec2(length(q-vec3(.215,.085,.165))-.038,5.));`+'d=U(d,sword(p,.86,.105));'}};
  const SRC=k=>()=>{const o=OUT[k],fc=o.face!==0;return BEASTB.LIB+RIG+`
const vec3 EC=vec3(.138,-.035,.292);
#define ER .078
vec2 map(vec3 p){p.y-=OY;vec3 q=vec3(abs(p.x),p.yz),h=p-vec3(0,.50,0);vec2 d=vec2(9.,0.);
  /* 頭：頭顱＋下巴＋耳朵＋小鼻子 */
  ${fc?`float s=sm(el(h-vec3(0,.045,-.01),vec3(.350,.335,.335)),el(h-vec3(0,-.150,.055),vec3(.245,.170,.235)),.12);${k===14?'s=sm(s,el(vec3(q.x-.345,h.y+.055,h.z+.01),vec3(.045,.080,.055)),.03);':''}${o.mask?'':'s=sm(s,el(h-vec3(0,-.105,.336),vec3(.021,.025,.028)),.03);'}d=vec2(s,1.);
  ${o.mask?'d=U(d,vec2(max(sm(el(h-vec3(0,.045,-.01),vec3(.362,.347,.350)),el(h-vec3(0,-.150,.060),vec3(.262,.185,.258)),.12),h.y+.095-.10*q.x*q.x*4.),11.));':''}
  vec3 e=vec3(q.x,h.yz)-EC;e.xz=rot(-.30)*e.xz;d=U(d,vec2(el(e,vec3(ER,ER*1.30,ER*.52)),2.));d=U(d,vec2(cap(e,vec3(-ER*1.0,ER*1.02,.030),vec3(ER*.92,ER*1.08,.016),.013,.017),3.));
  d=U(d,vec2(cap(e,vec3(-ER*.95,ER*${k===11?'1.95':'1.62'},.045),vec3(ER*.82,ER*${k===11?'1.95':'2.08'},.018),.017,.013),4.));`:''}
  d=U(d,vec2(cap(p,vec3(0,.02,-.01),vec3(0,.22,0),.095,.090),${o.wide?'6.':'1.'}));
  /* 軀幹：胸、腰、骨盆 */
  float tb=el(p-vec3(0,-.07,0),vec3(${o.wide?'.305,.235,.235':o.slim?'.240,.220,.170':'.265,.225,.185'}));tb=sm(tb,cap(p,vec3(0,-.16,0),vec3(0,-.32,0),${o.wide?'.225,.225':o.slim?'.160,.165':'.180,.185'}),.10);
  tb=sm(tb,el(p-vec3(0,-.375,0),vec3(${o.wide?'.255,.135,.205':'.210,.120,.165'})),.08);d=U(d,vec2(tb,${o.torso}.));
  ${o.skirt?`{float y=-p.y-.30;float r=.215+max(0.,y)*.42+.012*sin(atan(p.z,p.x)*9.);float sk=max(abs(length(p.xz*vec2(1.,1.18))-r)-.018,max(-y,y-${o.skirt.toFixed(2)}));sk=max(sk,-(abs(p.x)-.022)-9.*step(p.z,0.));d=U(d,vec2(sk*.75,${k===11?9:8}.));}`:''}
  d=U(d,vec2(tor((p-vec3(0,-.305,0))*vec3(1.,.62,1.16),${o.wide?'.245':'.205'},.028)*.85,${o.wide?'5':'15'}.));d=U(d,vec2(bx(p-vec3(0,-.305,${o.wide?'.232':'.200'}),vec3(.048,.040,.018),.012),5.));
  /* 腿、靴 */
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;float lg=sm(cap(p,HP[i],KN[i],${o.wide?'.130,.108':'.112,.092'}),cap(p,KN[i],AN[i],${o.wide?'.108,.092':'.090,.070'}),.04);d=U(d,vec2(lg,${o.leg}.));
    vec3 f=p-AN[i];f.xz=rot(s*.16)*f.xz;float bt=sm(cap(f,vec3(0,.13,-.005),vec3(0,.0,.0),${o.wide?'.112,.098':'.102,.088'}),el(f-vec3(0,-.018,.075),vec3(.092,.062,.150)),.06);bt=max(bt,-f.y-.062);d=U(d,vec2(bt,${o.boot}.));d=U(d,vec2(tor(f-vec3(0,.135,-.005),${o.wide?'.108':'.098'},.018),${o.wide||o.boss?'5':'15'}.));
    /* 手臂、手 */
    float am=sm(cap(p,SH[i],EB[i],${o.wide?'.105,.088':o.slim?'.086,.070':'.094,.076'}),cap(p,EB[i],WR[i],${o.wide?'.088,.078':o.slim?'.068,.054':'.074,.058'}),.035);d=U(d,vec2(am,${o.arm}.));
    vec3 cf=mix(EB[i],WR[i],.55);d=U(d,vec2(cap(p,cf,WR[i],${o.wide?'.098,.092':'.082,.074'}),${o.boss?5:o.wide?6:9}.));
    float g=${o.chest?'.30':`i==0?1.:${o.shield?'1.':'.45'}`};d=U(d,vec2(hand(p,WR[i],HD[i],HN[i],HT[i],g)*.9,${o.glove}.));}
  ${o.x}
  return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0025,-.0025);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){pose();
  ${o.hold?`if(A<.5){float w=.05*sin(t);EB[0]=vec3(-.375,-.165,.03+w*.5);WR[0]=vec3(-.415,-.215+w*.4,.215+w);grip(0,vec3(-.10,-.15,1.),vec3(1.,0.,0.),vec3(-.30,.95,.10+w));}
  else{EB[0]=vec3(-.475,.045,.075);WR[0]=vec3(-.635,.150,.165);grip(0,vec3(-.80,.45,.35),vec3(.2,.0,1.),vec3(.06,1.,.05));}`:''}
  ${o.shield?`EB[1]=vec3(.42,-.175,.04);WR[1]=vec3(.345,-.21,.225);grip(1,vec3(-.75,-.05,.45),vec3(-.4,0.,-.9),vec3(0.,1.,.1));`:''}
  ${o.chest?`for(int i=0;i<2;i++){float s=i==0?-1.:1.;EB[i]=vec3(s*.365,-.175,.055);WR[i]=vec3(s*.325,-.265,.245);grip(i,vec3(-s*.05,-.05,1.),vec3(-s,0.,0.),vec3(0.,1.,.05));}`:''}
  vec2 u=v*${EXT.toFixed(2)};vec3 rd=normalize(vec3(0,-.20,-1.)),up=normalize(cross(vec3(1,0,0),rd)),ro=vec3(u.x,0,0)+up*(u.y-.02)-rd*3.;
  float ds=1.4,id=0.;bool hit=false;for(int i=0;i<120;i++){vec2 h=map(ro+rd*ds);if(h.x<.0022){hit=true;id=h.y;break;}ds+=h.x*.85;if(ds>4.8)break;}
  if(!hit){gl_FragColor=vec4(0);return;}
  vec3 p=ro+rd*ds,n=nor(p),w=p-vec3(0,OY,0),h=w-vec3(0,.50,0),l=normalize(vec3(-.50,.76,.55)),bl=normalize(vec3(.8,.25,-.45)),al=vec3(1);float gl=.3,po=45.,met=0.,emi=0.,sss=0.;
  if(id<1.5){al=vec3(1.,.79,.63);float f=step(.05,h.z);al=mix(al,vec3(1.,.50,.44),.50*S(.085,.02,length(vec2(abs(h.x)-.205,(h.y+.150)*1.35)))*f);al=mix(al,vec3(1.,.60,.48),.35*S(.05,.0,length(h.xy-vec2(0,-.105)))*f);
    /* 嘴：畫在皮膚上 */{float my=h.y+.205-${k===14?'.9':'1.6'}*h.x*h.x+${k===14?'.12*h.x':'.0'};float m=S(.011,.004,abs(my))*S(.066,.052,abs(h.x))*f;al=mix(al,vec3(.42,.12,.12),m);}sss=.6;gl=.12;}
  else if(id<2.5){vec3 e=vec3(abs(h.x),h.yz)-EC;e.xz=rot(-.30)*e.xz;float sd=sign(h.x);vec2 g=e.xy/ER;g.x+=.06;g.y+=.06;float r=length(g*vec2(1.,.80));al=vec3(1.,1.,.98)*mix(.70,1.,S(1.15,.3,g.y));vec3 ic=${o.iris};vec3 ir=mix(ic*.35,ic*1.45+.06,S(.6,-.8,g.y));al=mix(al,ir,S(.74,.66,r));al=mix(al,ic*.14,S(.09,.0,abs(r-.70)));al=mix(al,vec3(.02,.02,.05),S(.40,.33,r));
    vec2 z=vec2(g.x*sd,g.y);float hl=S(.27,.19,length(z-vec2(-.24,.42)))+.75*S(.15,.09,length(z-vec2(.24,-.40)));al=mix(al,vec3(1),min(hl,1.));emi=min(hl,1.);gl=.7;po=120.;}
  else if(id<3.5){al=vec3(.055,.045,.075);gl=.4;}
  else if(id<4.5){al=${o.hair};al*=.80+.32*ns(vec3(h.x*38.,h.y*5.,h.z*30.));float bd=S(.07,.0,abs(h.y-.17-.05*sin(h.x*30.)));al+=al*bd*.55;gl=.25;sss=.3;}
  else if(id<5.5){al=vec3(1.,.77,.20);met=1.;}
  else if(id<6.5){al=${k===12?'mix(vec3(.60,.66,.80),C,.30)':k===14?'vec3(.92,.94,1.)':'vec3(.74,.80,.92)'};al*=.90+.16*ns(w*9.);met=.9;}
  else if(id<7.5){al=${k===12?'vec3(.20,.52,1.)':'vec3(.95,.10,.22)'};gl=1.6;po=90.;sss=.6;}
  else if(id<8.5){al=${k===14?'vec3(.97,.93,.86)':'C*.92'};al*=.84+.26*ns(w*22.);gl=.05;sss=.2;${k===10?'if(w.z>0.&&w.y<.0){vec2 z=vec2(abs(w.x),abs(w.y+.13));float c=min(z.x*2.2+z.y*.9-.082,z.y*2.2+z.x*.9-.070)*.45;al=mix(al,vec3(1.,.90,.58),S(.006,.0,c));}':''}${k===12?'al=mix(al,al*.62,S(.02,.0,abs(ns(w*7.)-.5)));gl=.55;':''}}
  else if(id<9.5){al=vec3(.50,.29,.15)*(.78+.42*ns(w*13.));gl=.30;}
  else if(id<10.5){al=vec3(.60,.35,.16)*(.72+.45*ns(w*vec3(6.,34.,6.)));${k===13?'al*=1.-.45*S(.010,.0,abs(fract(w.y*13.)-.5)*.077);':''}gl=.25;}
  else if(id<11.5){al=${k===13?'C*vec3(1.35,.55,.62)+vec3(.22,.0,.02)':'vec3(.86,.11,.17)'};al*=.80+.30*ns(w*vec3(18.,9.,18.));gl=.07;sss=.3;}
  else if(id<12.5){vec2 z=A>.5&&w.x<-.3?vec2(atan(w.z,w.y-.04)*2.2,w.x*32.):vec2(atan(w.z,w.x)*13.,w.y*32.);z.x+=floor(z.y)*.5;vec2 g=fract(z)-.5;al=vec3(.66,.72,.84)*mix(.35,1.05,S(.16,.05,abs(length(g)-.33)));gl=.5;}
  else if(id<13.5){al=${k===12?'vec3(1.,.72,.25)':'vec3(.35,.85,1.)'};emi=1.;}
  else if(id<14.5){al=${k===14?'vec3(.20,.25,.46)':k===13?'C*.52+.03':k===11?'vec3(.36,.27,.20)':'vec3(.22,.26,.42)'};al*=.80+.34*ns(w*20.);gl=.06;}
  else{al=vec3(.34,.20,.12)*(.80+.38*ns(w*15.));gl=.38;}
  float ao=1.;for(int i=1;i<5;i++){float q=.045*float(i);ao-=max(0.,q-map(p+n*q).x)*1.7/float(i);}ao=clamp(ao,.30,1.);
  float sh=1.;{float s=.03;for(int i=0;i<18;i++){float q=map(p+l*s).x;sh=min(sh,9.*q/s);s+=clamp(q,.025,.15);if(sh<.02||s>1.5)break;}sh=clamp(sh,0.,1.);}
  float nl=dot(n,l),df=mix(max(0.,nl)*sh,(nl*.5+.5)*mix(.58,1.,sh),.42+sss*.35);
  vec3 c=al*(df*vec3(1.18,1.10,.98)*1.12+ao*mix(vec3(.18,.16,.28),vec3(.40,.44,.60),n.y*.5+.5));c+=al*al*sss*S(.45,.0,abs(nl))*.28*ao;
  vec3 r=reflect(rd,n);if(met>0.){float e=S(-.75,.0,r.y)*.42+S(.25,.55,r.y+.25*r.x)*.80+S(.14,.0,abs(r.y+.45))*.25;bool gd=id<5.5;vec3 ml=mix(gd?al*vec3(.80,.62,.46):al*vec3(.42,.46,.60),al*1.08+.05,clamp(e,0.,1.));c=ml*(.46+e*(gd?.95:.62))*mix(.50,1.,ao*(sh*.4+.6))+vec3(1.,.96,.88)*pow(max(0.,dot(r,l)),40.)*1.1*sh;}
  else c+=gl*(pow(max(0.,dot(n,normalize(l-rd))),po)*sh+S(.82,.90,dot(r,l))*.35*sh);
  float fr=pow(1.-max(0.,-dot(rd,n)),3.);c+=fr*mix(vec3(.45,.55,1.),al,.30)*(.42+.50*max(0.,dot(n,bl)))*ao;
  c*=mix(.58,1.,S(.0,.28,-dot(rd,n)));c=mix(c,al*1.1,clamp(emi,0.,1.));
  c=c/(1.+c*.18)*1.13;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`};
  const AT={};
  return{FR,EXT,get(k,col,px,atk){const id=[k,col,atk?1:0].join();return AT[id]||(AT[id]=BAKE.strip(atk?1:FR,px||200,(i,s)=>BAKE.run('hero'+k,SRC(k),s,s,{C:BAKE.rgb(col),t:atk?1.2:i/FR*Math.PI*2,A:atk?1:0,L:1})))}}})();
