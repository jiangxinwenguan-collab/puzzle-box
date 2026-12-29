/* ===== 怪物倖存者：地面重做 =====
   以前是同一塊 480 的貼圖一直重複；現在照世界座標一格一格算（240×240 一格），走到哪都不一樣，有道路、空地、材質變化。
   每格只算一次就存起來，遊戲中只貼圖。小裝飾也在存之前一起蓋上去，所以不花效能。 */
const SVG0=(()=>{
  /* g：地面種類；P：暗底、亮底、道路、點綴；e：發光色；st：直的路（室內） */
  const TH={
    grass:{g:0,P:['#2f4c22','#648a3a','#7a6446','#9a9484']},grave:{g:0,P:['#2a2c3c','#484c60','#4e4648','#7a7888']},forest:{g:0,P:['#16301f','#33592f','#463a28','#5c5a48']},bamboo:{g:0,P:['#263e22','#557a3a','#8a7a5c','#aaa48e']},hallow:{g:0,P:['#2c1c38','#543458','#4a3034','#7a5a50']},jurassic:{g:0,P:['#1c3a1a','#4a7a28','#5e4428','#6e6a50']},dream:{g:0,P:['#3a3a7c','#7a68b8','#b08ac0','#e0c8f0']},
    snow:{g:1,P:['#7c94b8','#dfeaf6','#a4b8d0','#8ac4ec']},snowfest:{g:1,P:['#7484ac','#e4e8f4','#b89aa0','#9ad0ec']},fjord:{g:1,P:['#3c5a78','#a8c6da','#6c8698','#3c9cc8']},
    dungeon:{g:2,P:['#2c2a30','#56525a','#5a2228','#4a6a3a'],st:1},temple:{g:2,P:['#4a302c','#8a6050','#a02c28','#e0a040'],st:1},sun:{g:2,P:['#6a4e28','#b08c4c','#1c6a72','#e8b840'],st:1},
    desert:{g:3,P:['#94703c','#dcb670','#b89a68','#8a6c48']},arena:{g:3,P:['#7c5c3c','#c09a68','#9a8a74','#7a2420']},
    cyber:{g:4,P:['#141a2c','#2c3654','#1c2238','#e8b030'],e:'#28d0ff',st:1},ufo:{g:4,P:['#14242a','#30505a','#1a2e34','#7ae04a'],e:'#5affa0',st:1},steam:{g:4,P:['#2e2620','#6a5038','#3c3028','#d89a3a'],e:'#ff8a2a',st:1},
    pixel:{g:5,P:['#1c2458','#34449a','#8a6ad0','#ff6ab0'],e:'#5af0ff'},
    museum:{g:6,P:['#6e6660','#d4cabc','#7a1c30','#d8aa50'],st:1},casino:{g:6,P:['#3a1030','#8a2448','#1c5a40','#e8b84a'],st:1},
    volcano:{g:7,P:['#241a1a','#54403a','#3a2e2c','#7a5a48'],e:'#ff6a14'},mine:{g:7,P:['#2a2438','#5a4e70','#463c50','#8a7aa8'],e:'#9a5aff'},abyss:{g:7,P:['#160e28','#3c2a5a','#241a3a','#6a4a98'],e:'#d040ff'},
    reef:{g:8,P:['#1c5a6c','#c8b88a','#7a9a94','#1a6a5a'],e:'#9affff'},sky:{g:9,P:['#6a8ec8','#f4f8ff','#e8dcc0','#e0b050']},
    library:{g:10,P:['#4a2c1a','#8a5a34','#7a1c2c','#e0b050'],st:1},harbor:{g:10,P:['#4a3a2a','#9a7c58','#2c5a78','#d8c8a0'],st:1},
    candy:{g:11,P:['#c87a98','#ffc8dc','#6a3a22','#e8b070']},moon:{g:12,P:['#4a4c56','#a4a6ae','#6e7078','#c8cad0']}};
  const FS=k=>()=>`uniform vec2 O;uniform vec3 P0,P1,P2,P3,EM;
#define S smoothstep
#if TH==1
#define ICE .50
#else
#define ICE .64
#endif
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hh(vec2 p){return vec2(h(p),h(p+vec2(37.,17.)));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
const mat2 RM=mat2(.8,.6,-.6,.8);
float f3(vec2 p){float a=n(p)*.55;p=RM*p*2.03+5.;a+=n(p)*.29;p=RM*p*2.1+3.;return a+n(p)*.16;}
/* 不規則石塊：x 離縫多遠、y 編號、z 離中心多遠 */
vec3 vo(vec2 p){vec2 i=floor(p),f=fract(p),mg,mr;float md=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=.5+.36*(hh(i+g)*2.-1.),r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}id=h(i+mg+9.);float e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=mg+vec2(float(x),float(y)),o=.5+.36*(hh(i+g)*2.-1.),r=g+o-f;vec2 q=r-mr;if(dot(q,q)>.0001)e=min(e,dot(.5*(mr+r),normalize(q)));}return vec3(e,id,sqrt(md));}
/* 道路：負的在路上 */
#if ST
float rd(vec2 p){vec2 q=abs(mod(p+vec2(400.,470.)+vec2(0.,60.),vec2(800.,940.))-vec2(400.,470.));return min(q.x,q.y)-34.;}
vec2 rc(vec2 p){vec2 w=mod(p+vec2(400.,530.),vec2(800.,940.))-vec2(400.,470.);return abs(w.x)<abs(w.y)?vec2(w.x,p.y):vec2(w.y,p.x);}
#else
float rd(vec2 p){float x=p.x+80.*sin(p.y/230.)+26.*sin(p.y/83.+1.),y=p.y+90.*sin(p.x/260.+2.)+24.*sin(p.x/90.);return min(abs(mod(x+430.,860.)-430.),abs(mod(y+560.,980.)-490.))-25.-9.*n(p/38.);}
#endif
float bev(float d,float w){return S(0.,w,d);}
/* 地毯：中間圖樣、金邊 */
#if ST
vec3 rug(vec2 p,out float hi){vec2 r=rc(p);float x=abs(r.x);vec2 q=vec2(r.x,mod(r.y,44.)-22.);float d=abs(q.x)+abs(q.y);vec3 c=P2*(.80+.22*n(p*.9)+.10*sin(r.y*2.6));c=mix(c,P2*.55,S(1.,0.,abs(d-15.)-1.6));c=mix(c,P3*.85,S(1.,0.,abs(d-11.)-.7));c=mix(c,P3*.7,S(1.2,0.,d-4.));float b=S(1.,0.,abs(x-27.)-1.4)+S(1.,0.,abs(x-31.6)-.5);c=mix(c,P3*(.75+.25*sin(r.y*1.6)),min(b,1.));hi=2.2-.5*S(.3,.8,n(p*1.3));return c;}
#endif
float ht(vec2 p){float r=rd(p);
#if K==0
  float a=f3(p/150.),b=S(.60,.645,a+(f3(p/14.)-.5)*.17),g=S(-4.,5.,r+(f3(p/12.)-.5)*1.5*11.)*(1.-b);vec3 v=vo(p/17.);float on=S(4.,-7.,r);return f3(p/70.)*15.+g*(4.2+f3(p/11.)*2.6)+on*bev(v.x,.17)*3.2*step(.22,v.y)+(1.-g)*n(p/5.)*.7;
#elif K==1
  float d=f3(p/120.)*52.+f3(p/34.)*7.;float on=S(12.,-10.,r+(n(p/12.)-.5)*9.);return d-on*7.+on*f3(p/9.)*4.;
#elif K==2
  vec2 z=vec2(58.,40.);float ro=floor(p.y/z.y);vec2 q=vec2(p.x+h(vec2(ro,3.))*58.,p.y);vec2 f=mod(q,z);vec2 id=floor(q/z);float t=h(id);if(t>.55&&t<.8){f.x=mod(f.x,29.);z.x=29.;}vec2 e=min(f,z-f);float d=min(e.x,e.y)+(n(p/4.)-.5)*1.5-S(9.,2.,length(e))*2.;float br=S(.64,.70,f3(p/80.)+(h(id+4.)-.5)*.3);if(r<0.)return 6.5+(r>-1.6?1.5:0.);return bev(d-1.2,3.)*(4.6-br*3.6)+h(id)*2.2*S(0.,4.,d)+f3(p/13.)*2.2+br*n(p/5.)*2.;
#elif K==3
  float w=f3(p/170.);float s=fract((p.y+46.*sin(p.x/150.+w*5.))/92.+w*1.6);float dn=s<.78?s/.78:(1.-s)/.22;float rp=sin((p.y+p.x*.25)/3.4+f3(p/40.)*16.);vec3 v=vo(p/30.);float on=S(4.,-10.,r)*step(.36,v.y);
#if TH==1
  dn*=.12;rp*=.5;
#endif
  return mix(dn*17.+rp*.55,8.+bev(v.x,.10)*4.4,on*S(.36,.46,n(p/33.)+.15));
#elif K==4
  vec2 z=vec2(96.,72.);vec2 id=floor(p/z),f=mod(p,z);float t=h(id);if(t<.34){f.x=mod(f.x,48.);z.x=48.;}else if(t<.6){f.y=mod(f.y,36.);z.y=36.;}vec2 e=min(f,z-f);float d=min(e.x,e.y);float o=bev(d-1.,2.2)*3.2;o+=S(2.4,1.2,length(e-vec2(6.5)))*1.5;if(t>.84)o-=S(.2,.5,abs(fract(f.y/7.)-.5))*2.6*S(9.,11.,d);if(t>.70&&t<.84)o+=S(12.,13.5,d)*1.8;if(r<0.){vec2 c=rc(p);return 1.2+bev(abs(abs(c.x)-20.)-1.,1.5)*2.+(abs(mod(c.y,24.)-12.)<1.?-.8:0.);}return o+n(p/3.)*.3;
#elif K==5
  vec2 q=floor(p/5.)*5.;float g=step(0.,rd(q)+(h(q)-.5)*8.);vec2 b=mod(p,5.);return g*5.+S(0.,1.,min(b.x,b.y))*.45+step(.72,f3(q/70.))*3.;
#elif K==6
  if(r<0.)return 4.;vec2 f=mod(p,64.);vec2 e=min(f,64.-f);return bev(min(e.x,e.y)-.4,1.2)*1.3;
#elif K==7
  vec2 w=p+(vec2(f3(p/45.),f3(p/45.+9.))-.5)*34.;vec3 v=vo(w/52.),v2=vo(w/19.+4.);float on=S(6.,-12.,r);float pl=bev(v.x,.13)*(8.+7.*v.y)+bev(v2.x,.10)*2.2;return mix(pl,5.+f3(p/9.)*3.,on*.85)+f3(p/16.)*4.5;
#elif K==8
  vec3 v=vo(p/32.);float on=S(2.,-8.,r)*step(.3,v.y);float rp=sin((p.y*1.05+p.x*.35)/4.6+f3(p/38.)*17.);return mix(f3(p/80.)*22.+rp*.8,12.+bev(v.x,.09)*5.,on);
#elif K==9
  float a=0.;for(int k=0;k<3;k++){float s=k==0?86.:k==1?41.:19.;vec2 w=p+(vec2(n(p/s),n(p/s+7.))-.5)*s*.5;vec2 i=floor(w/s),f=fract(w/s);float m=1.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float R=.62+.35*h(i+g+4.);float d=length(g+.2+.6*hh(i+g)-f)/R;m+=exp(9.*sqrt(max(0.,1.-d*d))*R)-1.;}a+=log(m)/9.*s*(k==2?.6:1.);}vec2 f=mod(p,34.);vec2 e=min(f,34.-f);return r<0.?26.+bev(min(e.x,e.y)-.6,1.8)*2.:a*.42;
#elif K==10
  if(r<0.){return 4.6;}float ro=floor(p.y/27.);float x=p.x+h(vec2(ro,1.))*190.;float L=150.;vec2 f=vec2(mod(x,L),mod(p.y,27.));vec2 e=min(f,vec2(L,27.)-f);float id=h(vec2(floor(x/L),ro));return bev(min(e.x,e.y)-.5,1.8)*2.8+id*1.3+n(vec2(x/34.,p.y/1.9))*1.1-S(1.9,1.1,length(e-vec2(6.,7.)))*1.2;
#elif K==11
  float a=f3(p/130.),b=S(.60,.62,a),g=S(-3.,4.,r+6.*sin(p.x/13.+sin(p.y/17.)*2.)*n(p/20.))*(1.-b);vec2 z=vec2(27.);vec2 f=mod(p,z),e=min(f,z-f);float d=min(e.x,e.y);float ch=bev(d-1.4,4.5)*4.;float on=S(3.,-3.,r);return g*(9.+f3(p/50.)*12.)+(1.-g)*mix(n(p/3.)*.8+f3(p/12.)*3.,ch,on);
#else
  float o=f3(p/90.)*20.+f3(p/15.)*3.;for(int k=0;k<3;k++){float s=k==0?190.:k==1?74.:27.;vec2 i=floor(p/s),f=fract(p/s);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float z=h(i+g+float(k)*7.);if(z<.45)continue;vec2 c=g+.25+.5*hh(i+g+3.);float R=(.16+.24*fract(z*7.3));float q=length((f-c)*vec2(1.,1.12))/R;o+=(-(1.-min(q*q,1.))*.42+exp(-pow((q-1.)*4.5,2.))*.17)*R*s*.75;}}vec2 tr=vec2(abs(abs(r+20.)-9.),p.x+p.y);o-=S(4.,3.,tr.x)*(1.2+.8*sin(tr.y*1.1))*step(r,4.);return o;
#endif
}
void main(){vec2 p=O+vec2(v.x*.5+.5,.5-v.y*.5)*240.;float e=.75,h0=ht(p);vec2 dh=vec2(h0-ht(p+vec2(e,0.)),h0-ht(p+vec2(0.,e)))/e;float r=rd(p);
  vec3 N=normalize(vec3(dh*.62,1.));vec3 Lg=normalize(vec3(-.52,-.62,.72));float df=max(0.,dot(N,Lg))/.72*.80,sp=pow(max(0.,dot(normalize(Lg+vec3(0.,0.,1.)),N)),36.);
  vec3 c=P1,em=vec3(0.);float ks=.04,mo=f3(p/210.+4.);
#if K==0
  float a=f3(p/150.),nb=(f3(p/12.)-.5)*1.5,b=S(.60,.645,a+(f3(p/14.)-.5)*.17),re=r+nb*11.,g=S(-1.5,2.5,re)*(1.-b);vec3 u=vo(p/22.);vec3 gr=mix(P0,P1,S(.25,.75,mo*.55+f3(p/46.)*.45));gr*=.88+.18*u.y+.12*S(.55,.1,u.z);gr=mix(gr,P1*vec3(1.22,1.12,.8),S(.62,.78,f3(p/60.+8.))*.55);vec3 so=P2*(.72+.5*f3(p/13.));vec3 w=vo(p/17.);float on=S(4.,-7.,r)*step(.22,w.y);so=mix(so,mix(P3*.78,P3*1.12,w.y)*(.86+.22*n(p/3.)),on*S(.03,.12,w.x));so*=mix(1.,.62,S(9.,0.,re)*step(-9.,-abs(re))*(1.-on*.5));c=mix(so,gr,g);c*=mix(1.,.78,S(5.,.0,abs(re-3.))*g*.0);
#elif K==1
  float on=S(12.,-10.,r+(n(p/12.)-.5)*9.);c=mix(P0,P1,S(.18,.70,f3(p/120.)*.6+df*.45));c=mix(c,P2*(.85+.3*f3(p/11.)),on*.75);float ic=S(ICE,ICE+.04,f3(p/105.+20.))*(1.-on);vec3 v0=vo((p+n(p/20.)*20.)/44.);c=mix(c,P3*(.75+.4*f3(p/25.))+S(.03,.0,v0.x)*.35,ic*.8);ks=mix(.05,.5,ic);c+=.5*step(.9965,h(floor(p*1.4)))*(1.-on);
#elif K==2
  vec2 z=vec2(58.,40.);float ro=floor(p.y/z.y);vec2 q=vec2(p.x+h(vec2(ro,3.))*58.,p.y);vec2 f=mod(q,z);vec2 id=floor(q/z);float t=h(id);if(t>.55&&t<.8){id.x+=floor(f.x/29.)*.37;f.x=mod(f.x,29.);z.x=29.;}vec2 ee=min(f,z-f);float d=min(ee.x,ee.y)+(n(p/4.)-.5)*1.5-S(9.,2.,length(ee))*2.;float br=S(.64,.70,f3(p/80.)+(h(floor(q/vec2(58.,40.))+4.)-.5)*.3);c=mix(P0,P1,.25+.5*h(id+7.)+.25*mo)*(.80+.32*f3(p/12.));vec3 v0=vo(p/21.+h(id)*9.);c*=1.-.45*S(.035,.0,v0.x)*step(.72,h(id+2.));vec3 so=P0*.62*(.8+.5*f3(p/9.));c=mix(so,c,S(.2,1.8,d)*(1.-br*.75));
#if TH==0
  c=mix(c,P3*(.55+.5*n(p/3.)),S(.52,.66,f3(p/64.+30.))*(S(6.,0.,d)*.8+.25));
#elif TH==2
  c=mix(c,P3*.9,step(.9,h(id+5.))*S(1.2,.4,abs(length(f-z*.5)-10.))*.8);
#endif
  if(r<0.){float hi;c=rug(p,hi);}c*=mix(1.,.6,S(7.,0.,r)*step(0.,r));ks=.09;
#elif K==3
  c=mix(P0,P1,.30+.62*df)*(.93+.12*n(p/2.));c=mix(c,P1*1.05,S(.55,.8,mo)*.35);vec3 w=vo(p/30.);float on=S(4.,-10.,r)*step(.36,w.y)*S(.36,.46,n(p/33.)+.15);c=mix(c,mix(P2,P3,w.y*.6)*(.8+.35*f3(p/9.)),on*S(.02,.06,w.x));
#if TH==1
  c=mix(c,P3*(.7+.4*n(p/4.)),S(.72,.78,f3(p/54.+50.))*.35);vec2 am=mod(p+vec2(300.,340.),vec2(600.,680.))-vec2(300.,340.);float al=length(am);c=mix(c,vec3(.93,.86,.74)*.9,(S(2.6,1.4,abs(al-150.))+S(1.8,.8,abs(al-138.)))*S(.25,.5,n(p/6.))*.75);
#endif
#elif K==4
  vec2 z=vec2(96.,72.);vec2 id=floor(p/z),f=mod(p,z);float t=h(id);vec2 i2=id;if(t<.34){i2.x+=floor(f.x/48.)*.3;f.x=mod(f.x,48.);z.x=48.;}else if(t<.6){i2.y+=floor(f.y/36.)*.3;f.y=mod(f.y,36.);z.y=36.;}vec2 ee=min(f,z-f);float d=min(ee.x,ee.y);c=mix(P0,P1,.35+.5*h(i2+3.))*(.86+.24*f3(p/20.));c*=mix(.4,1.,S(.2,1.8,d));c=mix(c,c*.55,step(.70,t)*step(t,.84)*S(14.5,12.5,d)*S(10.,12.,d));
  c=mix(c,P0*.5,S(.62,.74,f3(p/28.+11.))*.35);if(t>.93)em+=EM*(S(1.5,.4,abs(d-17.))+.12*S(17.,30.,d));if(t>.60&&t<.70){float s=S(1.2,.4,abs(f.y-36.))+S(3.4,2.6,abs(length(f-vec2(14.,36.))-2.));em+=EM*min(s,1.)*.8;}
  if(r<0.){vec2 q=rc(p);float x=abs(q.x);c=P2*(.95+.25*n(p/4.));if(x>21.)c=mix(P0*.55,P3*.85,step(.5,fract((q.x+q.y)/17.)))*(.85+.2*n(p/3.));em+=EM*(S(1.6,.3,abs(x-13.))+.35*exp(-abs(x-13.)*.35));em+=EM*S(1.5,.5,abs(x-abs(mod(q.y,60.)-30.)*.5+2.))*step(x,9.)*.7;}ks=.45;
#elif K==5
  vec2 q=floor(p/5.)*5.;float ro=rd(q)+(h(q)-.5)*8.;float g=step(0.,ro);float m=f3(q/70.);float s=floor((f3(q/38.)*.8+h(q)*.2)*4.)/3.;c=mix(P0,P1,s);c=mix(c,P1*1.35,step(.72,m));c=mix(c,P2*(.62+.38*floor(h(q+3.)*3.)/2.),1.-g);c=mix(c,P0*.55,step(ro,5.)*g);float fl=step(.988,h(q+8.))*g;c=mix(c,P3,fl);em+=EM*step(.994,h(q+1.))*g*.7;ks=.0;
#elif K==6
  vec2 id=floor(p/64.),f=mod(p,64.);float ck=mod(id.x+id.y,2.);float ve=S(.030,.0,abs(f3(p/36.+ck*30.)-.5))*.7+S(.016,.0,abs(f3(p/20.+60.)-.5))*.35;vec3 A=mix(P1,P1*.86,f3(p/50.)),B=mix(P0,P0*1.25,f3(p/40.));c=mix(A,B,ck);c=mix(c,mix(P0*1.15,P1*.95,ck),ve*.55);vec2 e2=min(f,64.-f);
#if TH==1
  c=mix(P1,P1*.72,ck)*(.85+.2*n(p*.8));{vec2 q=f-32.;float a=atan(q.y,q.x),l=length(q);c=mix(c,P3*.9,S(1.2,.2,abs(l-17.-4.*cos(a*4.)))*.8);c=mix(c,P0*1.3,S(1.,.0,l-6.));}
#endif
  float cr=length(min(e2,64.));c=mix(c,P3*.8,S(1.,.0,abs(e2.x+e2.y-9.)-.6)*.9+S(1.,0.,e2.x+e2.y-4.));c*=mix(.5,1.,S(.1,1.4,min(e2.x,e2.y)));vec2 md=mod(p+vec2(128.,160.),vec2(512.,640.))-vec2(256.,320.);float l=length(md),an=atan(md.y,md.x);if(l<78.){float st=step(l,30.+34.*abs(cos(an*4.)));c=mix(P1*.95,P2*1.1,st)*(.88+.2*f3(p/30.));c=mix(c,P3,S(1.,0.,abs(l-30.-34.*abs(cos(an*4.)))-1.));c=mix(c,P3*.95,S(1.,0.,abs(l-74.)-2.5)+S(1.,0.,abs(l-22.)-1.));c=mix(c,P3*1.05,S(1.,0.,l-12.));}
  if(r<0.){float hi;c=rug(p,hi);}else c+=.10*S(.45,.75,f3(vec2(p.x+p.y,p.y-p.x)*vec2(.004,.02)))*vec3(1.,.97,.9);c*=mix(1.,.65,S(6.,0.,r)*step(0.,r));ks=.22;
#elif K==7
  vec2 w=p+(vec2(f3(p/45.),f3(p/45.+9.))-.5)*34.;vec3 u=vo(w/52.),u2=vo(w/19.+4.);float on=S(6.,-12.,r);c=mix(P0,P1,.30+.55*u.y*S(.0,.25,u.x)+.2*mo)*(.78+.4*f3(p/10.));c=mix(c,P2*(.85+.4*f3(p/7.)),on*.8);c=mix(c,P3*.9,S(.70,.80,f3(p/50.+40.))*.35);float gl=S(.46,.66,f3(p/130.+15.));float cr=S(.075,.0,u.x)*(1.-on);c*=mix(1.,.35,cr);em+=EM*(cr*cr*.80+.20*exp(-u.x*11.)*(1.-on))*gl+mix(EM,vec3(1.),.4)*S(.026,.0,u.x)*gl*(1.-on)*.22;em+=EM*S(.03,.0,u2.x)*gl*gl*.25*(1.-on);ks=.10;
#elif K==8
  vec3 w=vo(p/32.);float on=S(2.,-8.,r)*step(.3,w.y);c=mix(P1*.80,P1*1.04,S(.3,.7,f3(p/30.)))*(.94+.10*n(p/1.6));float k=S(.54,.62,f3(p/95.+70.)+(n(p/10.)-.5)*.10);c=mix(c,P3*(.7+.7*f3(p/12.)),k*.85*(1.-on));c=mix(c,P2*(.75+.4*w.y)*(.85+.3*f3(p/8.)),on*S(.02,.05,w.x));c=mix(c,P0,.38+.22*S(.35,.7,mo));float cz=pow(1.-abs(2.*f3(p/52.+f3(p/80.)*1.6)-1.),12.);em+=EM*cz*.26;
#elif K==9
  c=mix(P0,P1,S(16.,44.,h0)*.72+df*.36);c=mix(c,vec3(1.,.93,.88),S(.6,.8,mo)*.18);if(r<0.){vec2 id=floor(p/34.),f=mod(p,34.),q=min(f,34.-f);c=P2*(.86+.16*h(id))*(.93+.1*f3(p/14.));c=mix(c,P3,S(1.,0.,abs(q.x+q.y-24.)-1.)*step(.5,mod(id.x+id.y,2.)));c*=mix(.62,1.,S(.2,1.6,min(q.x,q.y)));if(r>-3.5)c=P3*(.9+.2*df);ks=.2;}else c*=mix(.72,1.,S(0.,14.,r));c*=.90;
#elif K==10
  float ro=floor(p.y/27.),x=p.x+h(vec2(ro,1.))*190.,L=150.;vec2 f=vec2(mod(x,L),mod(p.y,27.)),q=min(f,vec2(L,27.)-f);float id=h(vec2(floor(x/L),ro));float w=f3(vec2(x/70.+id*20.,p.y/7.));float gr=.5+.5*sin(w*26.+p.y*.55);c=mix(P0,P1,.28+.30*gr+.40*id)*(.88+.22*n(vec2(x/22.,p.y/1.3)));c*=mix(.35,1.,S(.1,1.5,min(q.x,q.y)));c*=1.-.5*S(1.9,1.1,length(q-vec2(6.,7.)));
#if TH==1
  c=mix(c,vec3(.42,.52,.50)*.8,S(.6,.75,f3(p/60.+5.))*.4);
#endif
  if(r<0.){float hi;c=rug(p,hi);}c*=mix(1.,.6,S(7.,0.,r)*step(0.,r));ks=.16;
#elif K==11
  float a=f3(p/130.),b=S(.60,.62,a),re=r+6.*sin(p.x/13.+sin(p.y/17.)*2.)*n(p/20.),g=S(-1.,1.5,re)*(1.-b);vec3 fr=mix(P0,P1,S(.2,.8,mo*.6+df*.4));vec2 z=vec2(27.),f=mod(p,z);vec2 ee=min(f,z-f);vec3 bi=P3*(.80+.35*f3(p/10.))*(1.-.35*S(2.4,1.2,length(mod(p,vec2(23.))-11.5)));vec3 co=P2*(.9+.25*f3(p/30.));float on=S(1.,-1.,r);vec3 lo=mix(bi,co,on);lo*=mix(1.,.6,S(6.,0.,re)*step(0.,8.-abs(re)));c=mix(lo,fr,g);ks=mix(.08,.42,max(g,on));vec2 sc=p/11.,si=floor(sc),sf=fract(sc)-.5;float sz=h(si+2.);if(sz>.86&&g>.5&&r>4.){float an=sz*90.;sf-=(hh(si)-.5)*.3;sf=mat2(cos(an),sin(an),-sin(an),cos(an))*sf;sf.x-=clamp(sf.x,-.17,.17);float dd=length(sf);vec3 kc=.55+.45*cos(vec3(0.,2.1,4.2)+sz*130.);if(dd<.10)c=kc*(1.05-dd*4.);else c*=mix(.72,1.,S(.10,.17,dd));}
#else
  c=mix(P0,P1,.18+.70*df*.8+.2*(mo-.5))*(.90+.16*n(p/2.));c=mix(c,P2,step(r,4.)*S(-44.,-30.,r)*.25);c+=.35*step(.9975,h(floor(p*1.2)));
#endif
  c=c*(.34+.80*df)*vec3(1.04,1.,.95)+c*vec3(.10,.13,.20)*.7+sp*ks*vec3(1.,.97,.9)+em;c=c/(1.+c*.12);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
  const KT={temple:1,sun:2,arena:1,casino:1,harbor:1,fjord:1};
  const N=240;
  function tile(k,cx,cy,px){const m=TH[k]||TH.grass,t=KT[k]||0,P=m.P.map(BAKE.rgb);return BAKE.run('svg'+m.g+'_'+t+(m.st||0),()=>`#define K ${m.g}\n#define TH ${t}\n#define ST ${m.st||0}\n`+FS()(),px,px,{O:[cx*N,cy*N],P0:P[0],P1:P[1],P2:P[2],P3:P[3],EM:BAKE.rgb(m.e||'#000000')})}
  return{TH,tile,N}})();
