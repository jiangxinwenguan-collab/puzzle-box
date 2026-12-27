/* 萌獸推城的大本營：一座島的大地圖，二十四座城，從海邊往火山口打。先攻哪座自己挑 */
(()=>{const {T,E}=XK,{add,glow,card}=BK,W=4,RW=6,TH=[0,1,5,4,2,3],NM=['草原','海灣','菇林','古道','雪原','熔岩'],CN=['露珠','風車','麥浪','白沙','貝殼','燈塔','鹽田','紫傘','螢火','苔蘚','月圈','星盤','方尖','石柱','古井','霜牙','雪松','冰鏡','白峰','焦岩','赤爐','灰燼','火口','黑曜'],IS=['晨曦島','長尾島','月牙島','雙子島','龍骨島'];
/* 島嶼地圖的畫面：地形、六種風格的城堡、佈景都先算好，之後每格只貼圖 */
const PMAP=(()=>{const {glow,add,spr}=BK,LV=[8,6,18,32,46,58];
/* ---------- 地形：斜著往下看的立體島。每一列城是一種地形，越往北越高，交界是懸崖 ----------
   P 放 24 座城的地面座標（每列兩個 vec4），VC 是火山口。畫面 y ＝ 地面 y － 高度 */
const SRC=()=>SOLID.LIB+BK.LIB+`uniform float H,Y0,SH,SD;uniform vec4 P[12];uniform vec2 VC;
float lev(float r){return r<.5?${LV[0]}.:r<1.5?${LV[1]}.:r<2.5?${LV[2]}.:r<3.5?${LV[3]}.:r<4.5?${LV[4]}.:${LV[5]}.;}
/* x 離海岸多遠、y 台地高度、z 哪一種地形、w 離最近的城多遠 */
vec4 fld(vec2 p){vec2 q=p+16.*(vec2(ns(vec3(p*.032,SD)),ns(vec3(p*.032,SD+9.)))-.5)+4.*(vec2(ns(vec3(p*.12,SD)),ns(vec3(p*.12,SD+5.)))-.5);float d1=999.,d2=999.,r1=0.,r2=0.,m=0.;
for(int r=0;r<6;r++){float d=999.;for(int j=0;j<2;j++){vec4 a=P[r*2+j];float x=length(q-a.xy),y=length(q-a.zw);d=min(d,min(x,y));m+=exp(-.05*x)+exp(-.05*y);}float f=float(r);if(d<d1){d2=d1;r2=r1;d1=d;r1=f;}else if(d<d2){d2=d;r2=f;}}
float w=S(-5.,5.,d2-d1);return vec4(43.+log(m)/.05+30.*(ns(vec3(p*.021,SD+20.))-.5),mix((lev(r1)+lev(r2))*.5,lev(r1),w),r1,d1);}
float hgt(vec2 p){vec4 f=fld(p);if(f.x<0.)return -1.;float h=f.y*S(-1.,f.z<1.5?26.:7.,f.x);
if(f.z<.5)h+=6.*S(20.,46.,f.w)*ns(vec3(p*.045,SD+2.));
if(f.z>3.5){vec3 v=vo(p*.036+SD);float c=1.-S(.0,.62,v.x);h+=(f.z>4.5?20.:30.)*c*(.75+.5*v.z)*S(24.,42.,f.w)*S(4.,16.,f.x)*(.8+.4*ns(vec3(p*.10,3.)));}
float q=length((p-VC)*vec2(1.,1.2));if(q<56.){float a=atan(p.y-VC.y,p.x-VC.x),c=pow(1.-q/56.,1.25)*70.*(.93+.07*sin(a*9.+2.*ns(vec3(p*.06,1.))));h=mix(h,max(h,${LV[5]}.+min(c,46.)-20.*S(13.,4.,q)),S(56.,46.,q));}
return h;}
void main(){vec2 s=vec2((v.x*.5+.5)*400.,Y0+(.5-v.y*.5)*SH);
/* 從最靠近鏡頭的地面往後找，第一個擋住這個點的就是看到的地方 */
float a=s.y,b=s.y+126.,h=0.;bool hit=false;for(int i=0;i<74;i++){h=hgt(vec2(s.x,b));if(b-h<=s.y&&h>0.){hit=true;break;}b-=1.75;if(b<a)break;}
vec3 c;if(!hit){float d=-fld(s).x;float dd=max(d,0.);c=mix(vec3(.30,.80,.78),vec3(.09,.42,.62),S(0.,34.,dd));c=mix(c,vec3(.05,.24,.44),S(24.,110.,dd));c+=.05*(fb(vec3(s*vec2(.014,.03),4.))-.5);
float wv=ns(vec3(s*.07,2.))*5.;c=mix(c,vec3(.93,.99,1.),.85*S(2.6,.6,abs(dd-1.5)));c=mix(c,vec3(.9,.99,1.),.40*S(1.6,.2,abs(dd-10.-wv)));c=mix(c,vec3(.9,.99,1.),.20*S(1.4,.2,abs(dd-21.-wv*1.4)));
float sh=0.;for(int i=1;i<9;i++){float t=float(i)*6.;sh=max(sh,S(0.,7.,hgt(s+vec2(-.62,.38)*t)-t*.75));}c*=1.-.34*sh;}
else{float lo=b,hi=b+1.75;for(int i=0;i<5;i++){float m=(lo+hi)*.5;if(m-hgt(vec2(s.x,m))<=s.y)lo=m;else hi=m;}vec2 p=vec2(s.x,lo);h=hgt(p);vec4 f=fld(p);
vec2 e=vec2(1.5,0.);float hx=hgt(p+e.xy)-hgt(p-e.xy),hy=hgt(p+e.yx)-hgt(p-e.yx);vec3 n=normalize(vec3(-hx,-hy,3.));float fl=S(.50,.80,n.z);
float g=fb(vec3(p*.045,1.)),k=ns(vec3(p*.55,5.)),k2=fb(vec3(p*.012,SD));vec3 t,r;
if(f.z<.5){t=mix(vec3(.34,.62,.20),vec3(.62,.82,.30),S(.3,.7,g));vec3 u=vo(p*.030+3.);t=mix(t,mix(vec3(.90,.78,.34),vec3(.74,.84,.36),step(.8,u.z))*(.9+.14*step(.5,fract((p.x*.6+p.y)*.16))),S(.05,.10,u.y)*step(.62,u.z)*S(26.,34.,f.w)*S(14.,22.,f.x)*.85);r=vec3(.62,.46,.30);t=mix(vec3(.95,.86,.60),t,S(5.,11.,f.x+4.*g));}
else if(f.z<1.5){t=mix(vec3(.90,.76,.48),vec3(.99,.90,.66),g);t*=.97+.05*sin(p.y*.55+6.*fb(vec3(p*.03,3.)));t=mix(t,mix(vec3(.46,.70,.30),vec3(.66,.82,.38),g),S(.52,.60,k2+.12*g)*S(16.,24.,f.x));r=vec3(.80,.62,.40);}
else if(f.z<2.5){t=mix(vec3(.16,.42,.38),vec3(.34,.66,.50),S(.3,.7,g));t=mix(t,vec3(.52,.40,.62),.55*S(.52,.64,k2+.1*g));vec3 u=vo(p*.13);t=mix(t,mix(vec3(.6,1.,.85),vec3(1.,.7,.9),step(.93,u.z)),S(.13,.07,u.x)*step(.84,u.z)*.8);r=vec3(.30,.30,.38);}
else if(f.z<3.5){t=mix(vec3(.72,.56,.36),vec3(.90,.78,.52),g);vec3 u=vo(p*.075);float pv=S(.52,.60,fb(vec3(p*.020,SD+4.))+.05);t=mix(t,mix(vec3(.70,.66,.60),vec3(.88,.84,.76),u.z)*mix(.70,1.,S(.02,.12,u.y)),pv);t=mix(t,vec3(.56,.64,.32),(1.-pv)*.6*S(.55,.68,k2));r=vec3(.66,.44,.30);}
else if(f.z<4.5){t=mix(vec3(.80,.89,.98),vec3(1.),S(.3,.6,g));r=vec3(.46,.54,.68);fl=S(.34,.62,n.z);}
else{t=mix(vec3(.24,.17,.18),vec3(.42,.29,.26),g);r=vec3(.26,.18,.19);}
/* 岩壁：一層一層的岩紋 */float st=ns(vec3(p.x*.03,h*.42,1.))*.6+.4*ns(vec3(p.x*.16,h*.12,3.));r*=.72+.62*st;t*=.96+.08*k;c=mix(r,t,fl);
float em=0.;if(f.z>4.5){float cr=vo(p*.030+.35*fb(vec3(p*.035,2.))).y;em=S(.075,.0,cr)*S(22.,30.,f.w)*S(3.,10.,f.x);float q=length((p-VC)*vec2(1.,1.2));if(q<56.){float an=atan(p.y-VC.y,p.x-VC.x);em=max(em*S(30.,56.,q),S(.30,.12,abs(sin(an*1.5+.6+.5*ns(vec3(p*.06,2.)))))*step(0.,p.y-VC.y+4.)*S(60.,40.,q));em=max(em,S(12.,9.,q));}}
/* 光與影：太陽在左上 */vec3 L=normalize(vec3(-.62,-.38,.75));float nl=max(0.,dot(n,L)),sh=0.;for(int i=1;i<11;i++){float q=float(i)*5.;sh=max(sh,S(0.,6.,hgt(p+vec2(-.62,-.38)*q)-h-q*.72));}
float ao=0.;for(int i=0;i<6;i++){float an=float(i)*1.047;ao+=S(2.,20.,hgt(p+vec2(cos(an),sin(an))*8.)-h);}ao=1.-ao*.075;
c*=(vec3(1.16,1.08,.94)*nl*(1.-.62*sh)*1.02+vec3(.34,.40,.50))*ao;c+=vec3(1.,.96,.8)*pow(1.-fl,2.)*nl*.05;c=mix(c,mix(vec3(1.,.30,.05),vec3(1.,.86,.36),em*em),S(.05,.7,em));
c=mix(c,vec3(.96,.88,.68),S(3.,.5,f.x)*step(f.z,1.5)*.6);}
c=mix(c,vec3(.62,.80,.94),.16*S(H*.45,0.,s.y));c=c/(1.+c*.10)*1.07;c+=(h1(dot(s,vec2(1.3,7.1)))-.5)*.010;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
/* ---------- 城堡：每種地形一座。C 是屋頂顏色（紅＝敵人、藍＝我方），編號 1 石牆 2 屋頂 3 飾邊 4 木頭 5 發光 6 白 7 特別 ---------- */
const PRE=`float cy(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.))-.012;}
float co(vec3 p,float r,float h){return max(dot(vec2(length(p.xz),p.y-h),normalize(vec2(h,r))),-p.y)-.01;}
/* 圓塔：半徑、塔高、屋頂高 */
vec2 tw(vec3 p,float r,float h,float k){vec2 d=vec2(cy(p-vec3(0.,h*.5,0.),r,h*.5),1.);d=U(d,vec2(cy(p-vec3(0.,h,0.),r*1.18,.035),3.));d=U(d,vec2(co(p-vec3(0.,h+.04,0.),r*1.36,k),2.));d=U(d,vec2(length(p-vec3(0.,h+.05+k,0.))-.045,3.));return d;}
/* 城牆：有垛口 */
float wl(vec3 p,vec3 b){float d=bx(p,b,.015);float t=max(bx(p-vec3(0.,b.y+.04,0.),vec3(b.x,.06,b.z),.01),.055-abs(fract((p.x+p.z)*4.5)-.5)*.22);return min(d,t);}
vec2 gate(vec2 d,vec3 p){d=U(d,vec2(max(bx(p,vec3(.12,.17,.04),.02),length(vec2(p.x,max(p.y-.05,0.)))-.12),4.));return d;}
`;
const CS=[/* 0 風車農莊 */[`vec3 q=vec3(abs(p.x),p.yz);vec2 d=vec2(wl(p-vec3(0.,-.62,.10),vec3(.62,.16,.34)),1.);d=gate(d,p-vec3(0.,-.62,.46));d=U(d,tw(q-vec3(.60,-.80,.40),.15,.42,.26));vec3 w=p-vec3(0.,-.60,-.14);d=U(d,vec2(cy(w-vec3(0.,.42,0.),.30-.10*w.y,.44),1.));d=U(d,vec2(co(w-vec3(0.,.88,0.),.36,.42),2.));d=U(d,vec2(cy(w-vec3(0.,.86,0.),.29,.03),3.));vec3 g=p-vec3(0.,.22,.30);d=U(d,vec2(length(g)-.075,3.));g.xy=rot(t*.25+.35)*g.xy;for(int i=0;i<4;i++){g.xy=vec2(-g.y,g.x);d=U(d,vec2(bx(g-vec3(0.,.34,.02),vec3(.018,.34,.015),.005),4.));d=U(d,vec2(bx(g-vec3(.075,.40,.02),vec3(.075,.25,.010),.005),6.));}return d;`,'#f0dfc0',8],
/* 1 燈塔港 */[`vec3 q=vec3(abs(p.x),p.yz);vec2 d=vec2(wl(p-vec3(.10,-.64,.12),vec3(.58,.14,.34)),1.);d=gate(d,p-vec3(.16,-.64,.48));d=U(d,tw(p-vec3(.60,-.80,.38),.15,.46,.28));d=U(d,tw(p-vec3(.50,-.80,-.18),.17,.66,.30));vec3 w=p-vec3(-.28,-.80,0.);d=U(d,vec2(cy(w-vec3(0.,.58,0.),.25-.07*w.y,.58),6.));d=U(d,vec2(cy(w-vec3(0.,1.18,0.),.24,.03),3.));d=U(d,vec2(cy(w-vec3(0.,1.30,0.),.13,.10),5.));d=U(d,vec2(co(w-vec3(0.,1.42,0.),.23,.24),2.));return d;`,'#f2d6a4',1],
/* 2 蘑菇屋 */[`vec2 d=vec2(cap(p,vec3(0.,-.80,0.),vec3(0.,-.10,0.),.36,.26)-.01*ns(p*9.),1.);vec3 w=p-vec3(0.,.02,0.);d=U(d,vec2(max(el(w,vec3(.74,.62,.74)),-w.y-.02+.10*length(w.xz)),2.));d=U(d,vec2(max(el(w-vec3(0.,.0,0.),vec3(.66,.10,.66)),w.y-.02),6.));vec3 s=p-vec3(.62,-.44,.34);d=U(d,vec2(cap(s,vec3(0.,-.36,0.),vec3(0.),.13,.10),1.));d=U(d,vec2(max(el(s,vec3(.30,.26,.30)),-s.y),2.));s=p-vec3(-.62,-.58,.40);d=U(d,vec2(cap(s,vec3(0.,-.24,0.),vec3(0.),.10,.08),1.));d=U(d,vec2(max(el(s,vec3(.22,.20,.22)),-s.y),2.));d=gate(d,p-vec3(0.,-.60,.36));return d;`,'#f4ead6',1],
/* 3 古神殿 */[`vec2 d=vec2(bx(p-vec3(0.,-.74,0.),vec3(.78,.07,.56),.02),1.);d=U(d,vec2(bx(p-vec3(0.,-.62,0.),vec3(.68,.07,.47),.02),1.));vec3 q=vec3(abs(p.x),p.y,p.z);float c=9.;for(int i=0;i<3;i++)c=min(c,cy(q-vec3(.10+.24*float(i),-.18,.36),.062-.008*sin(atan(p.z-.36,q.x-.10-.24*float(i))*8.),.38));d=U(d,vec2(c,1.));d=U(d,vec2(bx(p-vec3(0.,-.20,-.10),vec3(.52,.38,.28),.02),1.));d=U(d,vec2(bx(p-vec3(0.,.24,.06),vec3(.68,.055,.44),.02),3.));vec3 r=p-vec3(0.,.30,.06);d=U(d,vec2(max(dot(vec2(q.x,r.y-.44),normalize(vec2(.44,.74))),max(abs(r.z)-.46,-r.y))-.01,2.));d=U(d,vec2(length(p-vec3(0.,.46,.54))-.09,5.));d=U(d,vec2(bx(p-vec3(0.,-.28,.20),vec3(.13,.28,.03),.02),4.));return d;`,'#e8d8b4',1],
/* 4 冰雪堡 */[`vec3 q=vec3(abs(p.x),p.yz);vec2 d=vec2(wl(p-vec3(0.,-.60,.12),vec3(.58,.18,.34)),1.);d=gate(d,p-vec3(0.,-.62,.48));d=U(d,tw(q-vec3(.56,-.80,.38),.16,.56,.44));d=U(d,tw(q-vec3(.34,-.80,-.12),.17,.96,.50));d=U(d,tw(p-vec3(0.,-.80,.02),.22,1.12,.66));for(int i=0;i<3;i++){float f=float(i);vec3 g=q-vec3(.74+.08*f,-.80,.10-.2*f);g.xy=rot(-.25-.2*f)*g.xy;d=U(d,vec2(max(abs(g.x)+abs(g.z)-.09+.12*max(g.y-.25,0.),abs(g.y)-.55+.1*f)*.7,7.));}return d;`,'#d4e6f8',1],
/* 5 熔岩堡 */[`vec3 q=vec3(abs(p.x),p.yz);vec2 d=vec2(wl(p-vec3(0.,-.56,.12),vec3(.62,.22,.36)),1.);d=gate(d,p-vec3(0.,-.60,.50));d=U(d,tw(q-vec3(.60,-.80,.40),.18,.62,.40));vec3 w=p-vec3(0.,-.80,-.05);float k=max(abs(w.x),abs(w.z));k=max(k,(abs(w.x)+abs(w.z))*.75);d=U(d,vec2(max(k-.36+.08*w.y,abs(w.y-.62)-.62)*.85,1.));d=U(d,vec2(bx(w-vec3(0.,1.22,0.),vec3(.36,.05,.36),.02),3.));d=U(d,vec2(co(w-vec3(0.,1.26,0.),.34,.40),2.));vec3 h=vec3(abs(w.x),w.yz)-vec3(.36,1.24,.2);d=U(d,vec2(cap(h,vec3(0.),vec3(.16,.34,.0),.08,.012),3.));d=U(d,vec2(el(p-vec3(0.,.10,.29),vec3(.13,.17,.06)),5.));return d;`,'#5e4c58',1]];
const MAT=k=>`if(id<1.5){vec2 u=vec2(atan(p.z,p.x)*3.+p.x*2.,p.y*8.);u.x+=mod(floor(u.y),2.)*.5;vec2 f=abs(fract(u)-.5);float g=max(S(.42,.5,f.x),S(.36,.5,f.y));m=M(C2*(.86+.22*h1(dot(floor(u),vec2(3.,7.))))*(1.-.30*g),.8,0.,.10,.10);${k===2?'m.al=C2*(.86+.2*ns(vec3(p.x*18.,p.y*3.,p.z*18.)));':''}vec2 w=vec2(fract(atan(p.z,p.x)*1.27+.5)-.5,fract(p.y*2.6)-.5);if(S(.13,.09,abs(w.x))*S(.24,.20,abs(w.y))*step(-.42,p.y)>.5){m.al=vec3(1.,.80,.36);m.em=.85;}${k===5?'float v=S(.05,.0,abs(fb(p*3.+4.)-.5));m.al=mix(m.al,vec3(1.,.45,.08),v);m.em=max(m.em,v);':''}}
else if(id<2.5){m=M(C*(.84+.26*fract(p.y*7.)),.45,0.,.15,.12);${k===2?'vec2 u=vec2(atan(p.z,p.x)*1.9,p.y*5.);m.al=mix(C,vec3(1.,.97,.9),S(.30,.24,length(fract(u)-.5))*step(.35,h1(dot(floor(u),vec2(3.,7.)))));':''}${k===4?'m.al=mix(m.al,vec3(1.),S(.10,.45,n.y+.3*ns(p*9.)-.2));':''}}
else if(id<3.5)m=M(${k===5?'vec3(.86,.62,.34)':'vec3(1.,.82,.40)'},.3,.55,0.,.12);else if(id<4.5)m=M(vec3(.52,.32,.17)*(.7+.6*wood(p.yx*vec2(6.,2.))),.6,0.,.05,.05);else if(id<5.5)m=M(${k===5?'vec3(1.,.46,.10)':'vec3(1.,.90,.52)'},.2,0.,.2,1.1);else if(id<6.5)m=M(${k===1?'mix(vec3(.98,.96,.92),C,step(.5,fract(p.y*2.4+.2)))':'vec3(.98,.95,.88)'},.6,0.,.3,.10);else m=M(vec3(.62,.86,1.),.08,0.,.8,.16);`;
const RED='#d0384c',BLU='#2f86f2';
const city=(k,mine)=>SOLID.strip('pcity'+k,CS[k][0],MAT(k),CS[k][2],150,{C:mine?BLU:RED,C2:CS[k][1],light:'day',ext:1.16,cy:.18,tilt:.42,k:.78,steps:100,pre:PRE});
/* ---------- 佈景 ---------- */
const PR=[()=>[[TOY6.tree(0,0),10],[TOY6.tree(0,0),13],[TOY6.bush(),7]],()=>[[TOY4.palm(),13],[TOY4.palm(),10],[BK.decoS('shl',0),7]],()=>[[BK.decoS('mus',0),10],[BK.decoS('mus',1),12],[BK.decoS('mus',2),9]],()=>[[BK.decoS('col',0),11],[TOY6.bush(),6],[BK.decoS('col',0),9]],()=>[[TOY4.pine(),12],[TOY4.pine(),15],[BK.decoS('ice',0),9]],()=>[[BK.decoS('lav',0),9],[BK.decoS('lav',0),7]]];
let cur=null;
/* pos：24 座城的畫面座標。回傳 {im 地形＋佈景, done 0～1, step()} */
const get=(key,H,pos,edges,sd)=>{if(cur&&cur.key===key)return cur;const G=pos.map((p,i)=>[p[0],p[1]+LV[i/4|0]]),vc=[(G[21][0]+G[22][0])/2,Math.min(G[21][1],G[22][1])-40],W=800,HH=Math.round(H*2),SHP=80,n=Math.ceil(HH/SHP),base=BAKE.can(W,HH),x=base.getContext('2d');
  const o=cur={key,im:null,done:0,vc:[vc[0],vc[1]-LV[5]-30]};let i=0,items=null,k=0;const fail=()=>{o.fail=1;o.done=1};
  const seg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy),0,1);return hyp(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
  const scatter=()=>{const r=srnd(sd*57+5),L=[];for(let q=0;q<4200&&L.length<150;q++){const g=[14+r()*372,60+r()*(H+20)];let d1=999,d2=999,r1=0;for(let j=0;j<24;j++){const d=hyp(g[0]-G[j][0],g[1]-G[j][1]),w=j/4|0;if(w===r1)d1=Math.min(d1,d);else if(d<d1){d2=d1;d1=d;r1=w}else d2=Math.min(d2,d)}
      if(d1<27||d1>43||d2-d1<17||hyp(g[0]-vc[0],g[1]-vc[1])<60)continue;const s=[g[0],g[1]-LV[r1]];if(edges.some(e=>seg(s,[pos[e[0]][0],pos[e[0]][1]+14],[pos[e[1]][0],pos[e[1]][1]+14])<10)||pos.some(c=>Math.abs(c[0]-s[0])<27&&s[1]>c[1]-34&&s[1]<c[1]+42)||L.some(z=>hyp(z.x-s[0],z.y-s[1])<(r()<.6?9:15)))continue;const A=PR[r1](),v=A[Math.floor(r()*A.length)];L.push({x:s[0],y:s[1],im:v[0],r:v[1]*(.85+r()*.3)})}return L.sort((a,b)=>a.y-b.y)};
  o.step=()=>{if(o.done>=1)return;if(i<n){const y=i*SHP,s=BAKE.run('pmap',SRC,W,SHP,{H,Y0:y/2,SH:SHP/2,SD:sd*2.3+1.4,P:G.flat(),VC:vc});if(!s)return fail();x.drawImage(s,0,y);i++;o.done=i/n*.7;return}
    if(!items){x.setTransform(2,0,0,2,0,0);/* 山路 */for(const [w,col] of [[7.5,'#3a281a50'],[5,'#a8845480'],[3.4,'#f4e2b4']])edges.forEach(([a,b])=>path(x,pos[a],pos[b],w,col));items=scatter();return}
    const T0=performance.now();while(k<items.length&&performance.now()-T0<12){const q=items[k];if(q.im.done<1&&!q.im.fail){q.im.step();if(!q.im.at(0)){k++;continue}}SOLID.shadow(x,q.x+q.r*.25,q.y+1,q.r*.95,q.r*.42,.5);q.im.at(0)&&x.drawImage(q.im.at(0),q.x-q.r,q.y-q.r*1.62,q.r*2,q.r*2);k++}o.done=.7+.3*k/Math.max(1,items.length);if(k>=items.length){o.im=base;o.done=1}};
  return o};
const path=(c,a,b,w,col,dash,off)=>{const x0=a[0],y0=a[1]+14,x1=b[0],y1=b[1]+14,mx=(x0+x1)/2+(y1-y0)*.10,my=(y0+y1)/2-(x1-x0)*.10;c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;if(dash){c.setLineDash(dash);c.lineDashOffset=off||0}c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1,y1);c.stroke();if(dash)c.setLineDash([])};
return{get,city,path}})();
HB.wrap('push',{place:'島嶼地圖',world:1,coin:'王國金',upT:'靈獸學校',up:[['atk','靈獸特訓','靈獸攻擊 +3%',10,80,1],['tower','加固高塔','我方塔體力 +250',10,60,0],['gold','錢長得快','賺錢速度 +5%',8,90,3],['call','快速召集','靈獸冷卻 -4%',6,120,5]],
  prog:s=>s.w?`${IS[(s.i|0)%5]}・占領 ${Object.keys(s.o||{}).length}/24 城`:'',title:s=>s.m&&s.m.nm||'攻城戰',
  win(s,k){const m=s.m;s.o=s.o||{};const f=!s.o[m.id+1];s.o[m.id+1]=1;const g=30+Object.keys(s.o).length*5+(m.boss?40:0)+k*8;s.c+=g;if(f)s.w=(s.w|0)+1;const nu=BK.PUSHU.filter(u=>u.n<=top(s)&&u.n>top({w:(s.w|0)-1})&&f)[0];return{t:'城打下來了！',p:`收入 ${g}，占領 ${Object.keys(s.o).length}／24 城${nu?`。${nu.nm}願意加入你`:''}`,b:'回地圖'}},
  lose(s){s.c+=10;return{p:'這座城先放著也可以，去打別座城賺錢、訓練靈獸再回來'}},
  home(H){const s=H.st,A=H.A;s.o=s.o||{};const V=(s.i|0),EC5=['#ff7a3a','#4ab0ff','#5ccf5a','#ffd54a','#a878ff'];const r=rng(V*991+17),N=[];for(let y=0;y<RW;y++)for(let x=0;x<W;x++)N.push({x:66+x*89+(r()-.5)*26+(y%2?9:-9),v:(r()-.5)*18+Math.sin(x*2.1+y*1.7+V)*9,y,c:x,e:Math.floor(r()*5),b:y===5?x===1||x===2:r()<.16&&y>0});
    const P=i=>[clamp(N[i].x,56,344),A.H-122-N[i].y*(A.H-122-158)/(RW-1)+N[i].v];const nb=i=>{const {y,c}=N[i],l=[];if(c)l.push(i-1);if(c<W-1)l.push(i+1);if(y)l.push(i-W);if(y<RW-1)l.push(i+W);return l};let ED=null,Q0=0;const mine=i=>!!s.o[i+1],can=i=>!mine(i)&&(N[i].y===0||nb(i).some(mine));const all=()=>N.every((_,i)=>mine(i));
    const info=i=>{const q=N[i],th=TH[q.y],n=Math.min(480,V*20+q.y*3+(q.c>1?1:0)+(q.b?2:0));H.open({t:`${CN[i]}城`,h:148,draw(c,x,y,w,t){BK.spr(PMAP.city(q.y,0),c,t*4,x+72,y+58,62);const ks=[q.e,q.e+5<10?[0,1,2,3,4,0,1,2,3,4].lastIndexOf(q.e):q.e];XK.beast(c,x+150,y+76,42,ks[0],t,0);XK.beast(c,x+190,y+73,46,q.e===2?5:q.e===1?6:q.e===0?7:q.e===3?8:9,t,0);T(c,`守軍多是「${BK.EN5[q.e]}」`,x+228,y+26,14,'#fff',null,'left');T(c,`地形：${NM[q.y]}`,x+228,y+50,13,'#aab6d4',null,'left');T(c,q.b?'有頭目坐鎮':'沒有頭目',x+228,y+74,13,q.b?'#ff9a8a':'#aab6d4',null,'left');T(c,'帶克制的靈獸去，會輕鬆很多',200,y+130,13.5,'#dfe6fa')},btns:[['先不要',0,H.close],['出兵',1,()=>H.go({n,sd:V*100+i+1,th,e:q.e,boss:q.b,top:top(s),id:i,nm:`${CN[i]}城`})]]})};
    return{info:()=>`${IS[V%5]}・${N.filter((_,i)=>mine(i)).length}／24 城`,tip:()=>all()?'整座島都是你的了':'點發亮的城出兵，相鄰的城才打得到',btns:()=>[['靈獸學校',0,H.ups],all()?['航向下一座島',1,()=>{s.i=V+1;s.o={};s.c+=300;H.save();play(H.g,0)},1.3]:null],
      draw(c,t){const H_=A.H,ps=N.map((_,i)=>P(i));if(!ED)ED=N.flatMap((_,i)=>nb(i).filter(j=>j>i).map(j=>[i,j]));const M=SOLID.on()?PMAP.get(V+'|'+Math.round(H_),H_,ps,ED,V%5):null;SOLID.on()&&SOLID.warm(4);
        const g=c.createLinearGradient(0,0,0,H_);g.addColorStop(0,'#1c6a94');g.addColorStop(1,'#0f4a74');c.fillStyle=g;c.fillRect(0,0,400,H_);
        if(M&&M.done<1){M.step();T(c,IS[V%5],200,H_*.42,24,'#fff');T(c,'攤開地圖…',200,H_*.42+32,14,'#cfe4f4');BK.bar(c,90,H_*.42+54,220,10,M.done,'#e6b84c');return}
        if(M&&M.im){c.drawImage(M.im,0,0,400,H_);/* 看地圖的時候先把會出戰的靈獸算好，開打就不用等 */if(!Q0){Q0=1;BK.PUSHU.forEach((u,i)=>{if(u.n<=top(s)&&i<8)SOLID.need(BST.S(u.k,160))})}}else{/* 沒有顯示卡：簡單畫法 */c.fillStyle='#e8d49a';c.beginPath();c.roundRect(10,96,380,H_-176,60);c.fill();c.fillStyle='#6fae4a';c.beginPath();c.roundRect(18,104,364,H_-196,54);c.fill();ED.forEach(([i,j])=>PMAP.path(c,ps[i],ps[j],4,'#f4e2b4'))}
        /* 海面閃光 */for(let i=0;i<14;i++){const y=(i*137)%H_,x=i%2?6+(i*7)%18:394-(i*5)%18,a=Math.sin(t*1.3+i*2);if(a>0){c.globalAlpha=a*.5;c.fillStyle='#eaffff';c.fillRect(x-5+Math.sin(t+i)*3,y,10,1.4)}}c.globalAlpha=1;
        /* 火山口冒煙 */if(M&&M.im){const [vx,vy]=M.vc;add(c,()=>glow(c,vx,vy+6,26,'#ff6a1a',.5+.2*Math.sin(t*2.3)));for(let i=0;i<4;i++){const u=(t*.13+i*.25)%1,z=9+u*24;c.globalAlpha=Math.sin(u*3.14)*.5;c.drawImage(BK.puff('#8a7478',i%3),vx+u*26-z+Math.sin(t+i*2)*3,vy-u*46-z,z*2,z*2)}c.globalAlpha=1}
        /* 路：打下來的是金色，正要打的有光點在走 */ED.forEach(([i,j])=>{const a=mine(i),b=mine(j);if(a&&b)PMAP.path(c,ps[i],ps[j],3.4,'#ffc93c');else if(a!==b){const q=a?[i,j]:[j,i];PMAP.path(c,ps[q[0]],ps[q[1]],3.6,'#ffffff',[.1,9],-t*16)}});
        const f=N.map((_,i)=>i).filter(can)[0],w=f===undefined?undefined:nb(f).find(mine);
        N.map((_,i)=>i).sort((a,b)=>ps[a][1]-ps[b][1]).forEach(i=>{const [x,y]=ps[i],q=N[i],m=mine(i),ok=can(i),R=(q.b?33:28)*(ok?1.1:1);
          if(ok){const u=(t*.7+i*.13)%1;c.strokeStyle='#fff3b8';c.lineWidth=2.4;c.globalAlpha=1-u;c.beginPath();c.ellipse(x,y+14,28+u*14,12+u*6,0,0,7);c.stroke();c.globalAlpha=.9;c.beginPath();c.ellipse(x,y+14,29,12.5,0,0,7);c.stroke();c.fillStyle='#ffe27a38';c.fill();c.globalAlpha=1}
          BK.shadow(c,x+5,y+16,R*.9,R*.34,.7);if(!BK.spr(PMAP.city(q.y,m),c,t*4+i,x,y-6-(ok?Math.abs(Math.sin(t*2.4+i))*2:0),R))HB.node(c,x,y,15,m?'#2f86f2':'#d0384c');
          if(ok){const ay=y-R*[1.05,1.32,1.12,.95,1.4,1.3][q.y]-Math.abs(Math.sin(t*3+i))*5;c.fillStyle='#ffd23a';c.strokeStyle='#5a3010';c.lineWidth=1.8;c.lineJoin='round';c.beginPath();c.moveTo(x-7,ay-9);c.lineTo(x+7,ay-9);c.lineTo(x,ay);c.closePath();c.stroke();c.fill()}
          /* 屬性徽章：看得到守軍怕什麼 */if(!m){const bx=x+R*.72,by=y-R*.72,z=ok?8.5:6;c.fillStyle='#0b1120';c.beginPath();c.arc(bx,by,z+1.6,0,7);c.fill();c.fillStyle=EC5[q.e];c.beginPath();c.arc(bx,by,z,0,7);c.fill();if(ok)T(c,BK.EN5[q.e],bx,by+.5,10.5,'#1a1020')}
          if(ok||m){c.fillStyle=ok?'#fff4d0':'#1d4f96';c.beginPath();c.roundRect(x-19,y+24,38,17,8.5);c.fill();T(c,CN[i],x,y+33,12,ok?'#5a3010':'#fff')}});
        /* 雲影與雲 */for(let i=0;i<3;i++){const x=((t*(5+i*2)+i*190)%620)-110,y=H_*(.13+.24*i),z=52+i*8;c.globalAlpha=.13;c.drawImage(BK.softS,x-z*1.1+16,y+22,z*2.2,z*.8);c.globalAlpha=.5;c.drawImage(BK.puff('#ffffff',i%3),x-z,y-z*.4,z*2,z*.8);c.globalAlpha=1}
        /* 我方小隊站在最前線 */if(f!==undefined){const [x,y]=w!==undefined?ps[w]:[(ps[0][0]+ps[1][0])/2,(ps[0][1]+ps[1][1])/2+8],h=k=>Math.abs(Math.sin(t*3.2+k))*3;const o=w!==undefined?33:11;XK.beast(c,x-o,y+4-h(1),26,1,t,0);XK.beast(c,x+o,y+8-h(0),27,0,t,0)}},
      down(x,y){for(let i=0;i<24;i++){const [a,b]=P(i);if(hyp(x-a,y-b)<32&&can(i)){info(i);return}}},bot(){const l=N.map((_,i)=>i).filter(can);if(l.length)info(l[0])}}}});
const top=s=>Math.round((s.w|0)*1.5)+1;
})();
