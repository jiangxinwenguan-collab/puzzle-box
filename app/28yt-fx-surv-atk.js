/* ===== 怪物倖存者：招式特效重做 =====
   每種招式先用著色器算成一串連續影格（火焰會翻滾、刀光有拉絲、閃電會分岔），遊戲中只貼圖，所以比原本一堆柔光點還省。
   哪把武器在身上或在升級卡上才開始算；還沒算好、或手機不支援時，退回 28ys 的舊畫法。 */
const SVFX=(()=>{
  const P2=Math.PI*2,add=SOLID.add,glow=(...a)=>BAKE.glow(...a),old=Object.assign({},GX14.sv),{txt}=GX9.U;
  /* 配色：外緣、主色、內焰（最裡面一律燒到白） */
  const PAL={fire:['#8a1804','#ff6a10','#ffd860'],hell:['#5a0038','#ff2048','#ffb060'],star:['#5a22d8','#ff9a28','#ffe890'],gala:['#1a30d8','#8a5aff','#cfe8ff'],ice:['#0a3ac0','#36aaff','#d0f6ff'],elec:['#2a22e0','#4a9aff','#d8f0ff'],gold:['#8a3800','#ffae20','#fff0a0'],blood:['#5a0018','#ff1a4a','#ffb8c8'],steel:['#1a4a9a','#6ab8ff','#f0faff'],leaf:['#0a5a20','#3ad860','#e0ffc0'],void:['#2a0a7a','#8a4aff','#e8d0ff'],pink:['#6a0060','#ff3da0','#ffc8f0'],water:['#0a3a9a','#20b8e8','#c8fbff']};
  const LIB=`uniform float k;uniform float t;uniform float sd;uniform vec3 C0,C1,C2;
#define S smoothstep
float h(vec2 p){p=fract(p*vec2(.1031,.1137)+sd*.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return n1(p)*.5+n1(p*2.03+7.1)*.26+n1(p*4.1+3.3)*.14+n1(p*8.2+1.7)*.10;}
/* x 方向每 q 格重複，拿來做接得起來的循環 */
float np(vec2 p,float q){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,q),b=mod(i.x+1.,q);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);}
float fp(vec2 p,float q){return np(p,q)*.52+np(p*2.+vec2(0.,5.),q*2.)*.28+np(p*4.+vec2(0.,9.),q*4.)*.20;}
vec3 pal(float x){vec3 c=mix(vec3(0.),C0,S(0.,.28,x));c=mix(c,C1,S(.18,.55,x));c=mix(c,C2,S(.5,.82,x));return mix(c,vec3(1.),S(.8,1.15,x));}
void em(vec3 c){c=clamp(c,0.,1.);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}
#define TA 6.28318
`;
  const SH={
    /* 爆炸：火球往外翻、從中間燒空、留下煙、噴火星 */
    boom:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p);vec2 d=p/max(r,.001);float e=1.-pow(1.-k,3.);float R=mix(.24,.80,e);
      float q=S(.22,.78,fb(p*3.0-d*e*1.7+sd)),q2=S(.2,.8,fb(p*6.0-d*e*2.6+9.));float bl=fb(vec2(cos(atan(p.y,p.x)),sin(atan(p.y,p.x)))*2.2+sd*2.);float body=S(R,R-.40,r+(q-.5)*.42+(bl-.5)*.75);
      float hole=S(.0,.75,r+.25)*k*1.5;float ht=body*(1.45-k*1.35)*(.38+1.05*q2)-hole*(1.1-q)*.9;ht=max(ht,0.);
      float a=atan(p.y,p.x)/TA*26.;float id=floor(a);float z=h(vec2(id,3.)),z2=h(vec2(id,8.));float dst=(.34+.62*z)*e;float an=abs(fract(a)-.5)*r*.24;float sp=S(.020,.0,an)*S(.17*(1.-k)+.03,.0,abs(r-dst))*(1.-k)*step(.25,z2);
      float rg=S(.05*(1.-k)+.006,.0,abs(r-mix(.2,.95,e)))*(1.-k)*(1.-k);
      vec3 c=pal(ht)+pal(.75)*sp*1.6+C2*rg*.8+C1*exp(-r*r*7.)*(1.-k)*(1.-k)*.7;float sm=S(R+.05,R-.55,r+(q-.5)*.5+(bl-.5)*.5)*S(.15,.5,k)*(1.-S(.5,.95,k))*.34*(.4+q2);
      c*=S(1.,.86,r);c=clamp(c,0.,1.);float al=max(max(c.r,max(c.g,c.b)),sm*S(1.,.8,r));gl_FragColor=vec4(c+vec3(.10,.07,.07)*max(0.,al-max(c.r,max(c.g,c.b))),al);}`,
    /* 飛行的火球、星光：頭在右邊，尾巴往左燒 */
    comet:`void main(){vec2 p=vec2(v.x,-v.y);float s=t/TA;float u=clamp((.52-p.x)/1.45,0.,1.);float w=.34*pow(1.-u,.65);float q=fp(vec2(p.x*2.+s*4.,p.y*3.2+sd),4.),q2=fp(vec2(p.x*3.+s*6.,p.y*7.+4.),6.);
      float y=p.y+(q-.5)*.50*u;float hd=length((p-vec2(.52,0.))*vec2(1.,1.));float ta=S(w,w*.1,abs(y))*S(.86,.52,p.x)*pow(1.-u,.7);
      float ht=ta*(.42+.95*q2)*(1.15-u*.4);ht=max(ht,S(.33,.04,hd+(q2-.5)*.10)*1.25);float ln=S(.05,.0,abs(y+(q2-.5)*.1))*(1.-u)*step(p.x,.6);
      vec3 c=pal(ht+ln*.35)+C1*exp(-hd*hd*9.)*.55;em(c*S(1.,.88,abs(p.y))*S(-1.,-.86,p.x)*S(1.,.9,p.x));}`,
    /* 刀光：從上往下掃的月牙，外緣利、內側拉絲 */
    slash:`void main(){vec2 p=vec2(v.x,-v.y);vec2 q=(p-vec2(-1.02,0.))*vec2(1.,1.72);float r=length(q),a=atan(q.y,q.x);float e=1.-pow(1.-min(1.,k*1.5),2.6);float ld=mix(-.85,1.02,e);float bk=S(ld-1.9*(1.-k*.45),ld,a)*S(ld+.03,ld-.05,a);
      float R=1.86-.10*a*a;float th=.95*pow(bk,1.2)*(1.-k*.55);float x=(R-r)/max(th,.02);float st=np(vec2(r*17.,a*1.6),64.)*.6+np(vec2(r*41.,a*2.4+3.),64.)*.4;
      float b=S(-.015,.02,R-r)*S(1.,.0,x);float ht=b*bk*(.30+.85*st)*(1.15-x*.55);ht+=S(.055,.0,abs(R-r-.03))*bk*1.05;ht*=1.-S(.55,1.,k);
      em((pal(ht)+C1*exp(-pow((R-r)*3.6,2.))*bk*.30*(1.-k))*S(1.,.93,max(abs(p.x),abs(p.y))));}`,
    /* 命中：放射光芒＋光圈 */
    hit:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),e=1.-pow(1.-k,2.6);float a=atan(p.y,p.x)/TA*15.+sd;float id=mod(floor(a),15.);float z=h(vec2(id,2.));float L=(.35+.6*z)*(.45+.55*e);float an=abs(fract(a)-.5);
      float ray=S(.42*(1.-r/max(L,.01)),.0,an)*S(L,L*.3,r)*S(e*.75*L-.15,e*.75*L+.12,r);float core=S(.40*(1.-k),.0,r);float rg=S(.06*(1.-k)+.008,.0,abs(r-e*.72))*(1.-k);
      em(pal((ray*1.05+core*1.3+rg*.65)*(1.-k*k))*S(1.,.85,r));}`,
    /* 切痕 */
    cut:`void main(){vec2 p=vec2(v.x,-v.y);float e=1.-pow(1.-k,3.);p.y+=.10*p.x*p.x-.05;float w=.13*(1.-k)*pow(max(0.,1.-p.x*p.x/(.25+.75*e)),1.3);float b=S(w,w*.15,abs(p.y))*step(.002,w);float g=exp(-pow(p.y*9.,2.))*S(1.,.1,abs(p.x))*(1.-k);float q=h(floor(p*22.));float sp=step(.95,q)*S(.5*e+.1,.0,abs(p.y))*S(.95,.2,abs(p.x))*(1.-k);em(pal(b*1.2+g*.35+sp*.7));}`,
    /* 碎冰 */
    shat:`float dm(vec2 p,vec2 s){p=abs(p)/s;return p.x+p.y;}void main(){vec2 p=vec2(v.x,-v.y);float e=1.-pow(1.-k,2.4);float o=0.,l=0.;for(int i=0;i<11;i++){float f=float(i),z=h(vec2(f,4.)),a=f*.571+z*.4+sd,d=(.22+.62*z)*e;vec2 c=vec2(cos(a),sin(a));vec2 q=p-c*d;q=vec2(dot(q,c),dot(q,vec2(-c.y,c.x)));float s=(.12+.13*z)*(1.-k*.65);float m=dm(q,vec2(s,s*.42));o=max(o,S(1.,.86,m)*(q.y>0.?.55:.92));l=max(l,S(.10,.0,abs(m-.95)));}
      float r=length(p);vec3 c=pal(o*.95)+C2*l*.6+C1*exp(-r*r*9.)*(1.-k)+C2*S(.05,.0,abs(r-e*.8))*(1.-k)*.5;em(c*(1.-S(.6,1.,k)));}`,
    /* 打在地上的電弧 */
    elec:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),A=atan(p.y,p.x);float o=0.;for(int i=0;i<8;i++){float f=float(i),z=h(vec2(f,floor(k*8.)));float a=f*.785+z*.9+(n1(vec2(r*7.+f*5.,floor(k*8.)*3.))-.5)*1.1;float d=abs(mod(A-a+3.14159,TA)-3.14159)*r;float L=(.45+.5*z)*(.5+.5*k);o+=(.012/(d+.010))*S(L,L*.5,r);}
      float g=exp(-r*r*8.);em((pal(o*.62)+C1*g*.8*(1.-k)+vec3(1.)*exp(-r*r*50.)*(1.-k))*(1.-S(.55,1.,k))*S(1.,.8,r));}`,
    /* 一圈冰刺往外冒 */
    nova:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),e=1.-pow(1.-k,2.2);float a=atan(p.y,p.x)/TA*30.;float z=h(vec2(floor(a),6.));float an=abs(fract(a)-.5);float R=.86*e;float L=(.10+.22*z)*(1.-k*.4);float x=(r-(R-L))/L;float sp=step(0.,x)*S(.5*(1.-x),.5*(1.-x)-.12,an)*step(x,1.);float q=fb(p*7.);
      float ht=sp*(.55+.5*step(.5,fract(a)))+S(.10,.0,abs(r-R+L))*.65*q+S(R,R*.35,R-r+R*.0)*0.;ht+=S(.35,.0,abs(r-R*.8))*q*.35;em(pal(ht)*(1.-S(.45,1.,k))*S(1.,.93,r));}`,
    /* 魔法水面：會流動的光紋＋符文圈 */
    pool:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),a=atan(p.y,p.x);vec2 o=vec2(cos(t),sin(t))*.35;float q=fb(p*3.+o),w=pow(1.-abs(2.*fb(p*3.6+o.yx+q*1.6+4.)-1.),9.)+.6*pow(1.-abs(2.*fb(p*5.5-o+q)-1.),11.);
      float in_=S(.86,.78,r);float ht=in_*(.17+w*.75)*(.55+.45*r);float R1=S(.028,.0,abs(r-.86+(q-.5)*.03))*1.05;float seg=a/TA*24.+t/TA*2.;float g=h(vec2(mod(floor(seg),24.),1.));vec2 c=vec2(fract(seg)-.5,(r-.69)*8.);float ru=step(max(abs(c.x)*1.5,abs(c.y)),.5)*(step(abs(abs(c.x)-.2*g),.07)+step(abs(c.y-(g-.5)*.6),.12));
      float R2=S(.012,.0,abs(r-.77))+S(.012,.0,abs(r-.61));em(pal(ht+R1+R2*.55+min(ru,1.)*.62)+C1*exp(-pow((r-.86)*9.,2.))*.4*S(1.,.93,r));}`,
    /* 往上竄的火舌 */
    tongue:`void main(){vec2 p=vec2(v.x,-v.y);float u=(.85-p.y)/1.75;float s=t/TA;float q=fp(vec2(p.y*1.5+s*3.,p.x*2.2+sd),3.),q2=fp(vec2(p.y*2.5+s*5.,p.x*5.+2.),5.);float x=p.x+(q-.5)*.9*u;float w=.46*pow(max(0.,1.-u),.8)*S(-.02,.22,u);float ht=S(w,w*.05,abs(x))*(1.25-u*.9)*(.5+.8*q2);em(pal(ht)*step(0.,u)*S(1.,.7,abs(p.x)));}`,
    /* 火環：繞圈燒 */
    aura:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),a=atan(p.y,p.x)/TA+.5,s=t/TA;float q=fp(vec2(a*12.+s*2.,r*4.),12.),q2=fp(vec2(a*24.-s*3.,r*9.+3.),24.);float x=r-.78;float o=S(.17*q+.03,.0,x)*step(0.,x)+S(-.34,.0,x)*step(x,0.);float ht=o*o*(.30+1.0*q2)*(.5+q)+S(.022,.0,abs(x))*.85;ht*=S(.99,.93,r);float sw=pow(np(vec2(a*6.+s*2.,r*3.),6.),3.);em(pal(ht+sw*.20*S(.78,.3,r)*S(.0,.4,r)));}`,
    /* 會自轉的小行星＋星環 */
    globe:`void main(){vec2 p=vec2(v.x,-v.y);float c=cos(.42),s=sin(.42);vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);float R=.50,r=length(p);vec3 col=vec3(0.);float al=0.;vec2 e=vec2(q.x,q.y*3.3);float er=length(e);float rg=S(.62,.66,er)*S(.97,.93,er)*(.55+.45*sin(er*60.));vec3 rc=mix(C1,C2,S(.6,.95,er))*(.8+.5*rg);
      float back=step(q.y,0.);if(rg*back>.05){col=rc*rg*.7;al=rg*.8;}if(r<R){float z=sqrt(R*R-r*r);vec3 N=vec3(p,z)/R;float lon=atan(q.x,z)/TA+t/TA;float b=fp(vec2(lon*4.,q.y*9.+1.),4.);vec3 bs=mix(C0*1.3,C1,S(.3,.62,b));bs=mix(bs,C2,S(.62,.8,b));float L=max(0.,dot(N,normalize(vec3(-.5,-.65,.6))));bs=bs*(.28+1.05*L)+pow(L,18.)*.9+C2*pow(1.-N.z,3.)*.75;col=mix(col,bs,S(R,R-.03,r));al=max(al,S(R,R-.03,r));}
      if(rg*(1.-back)>.05){col=mix(col,rc,rg);al=max(al,rg);}vec3 g=C1*exp(-max(0.,r-R)*7.)*.45*S(1.,.7,r)*step(R-.02,r);col+=g*(1.-al);al=max(al,max(g.r,max(g.g,g.b)));gl_FragColor=vec4(min(col,1.)*1.,al);gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(al));}`,
    /* 旋轉殘影：兩道弧，頭亮尾淡 */
    spin:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),a=mod(atan(p.y,p.x),3.14159)/3.14159;float b=pow(a,2.6);float st=np(vec2(r*22.,1.),99.)*.6+np(vec2(r*47.,3.),99.)*.4;float w=S(.22,.60,r)*S(.96,.90,r);float ht=b*w*(.18+.75*st)+S(.045,.0,abs(r-.90))*b*.95;em(pal(ht));}`,
    /* 繞身殘影：貼在 r=.86 的軌道上 */
    trail:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),a=-atan(p.y,p.x);float u=a/2.3;float on=step(0.,u)*step(u,1.);float w=.115*pow(1.-u,.7);float q=np(vec2(r*46.,a*2.),99.);float x=abs(r-.86);em(pal(on*S(w,.0,x)*pow(1.-u,1.3)*(.35+.75*q))+C1*on*exp(-pow(x*13.,2.))*pow(1.-u,1.6)*.5);}`,
    /* 怪物消散：煙＋發光的邊 */
    puff:`void main(){vec2 p=vec2(v.x,-v.y);float r=length(p),e=1.-pow(1.-k,2.);vec2 d=p/max(r,.001);float q=fb(p*3.-d*e*1.2+vec2(sd,k*1.2)),q2=fb(p*7.+k*2.);float R=mix(.34,.80,e);float b=S(R,R-.38,r+(q-.5)*.6);float th=k*1.05;float m=S(th-.02,th+.10,q*.75+q2*.35);float ed=S(.13,.0,abs(q*.75+q2*.35-th-.05))*b;float al=b*m*(.72-.3*k);vec3 c=mix(vec3(.10,.07,.16),C0*.75+.12,q2)*al+pal(.70)*ed*(1.-k)*1.05+pal(.95)*S(.42*(1.-k*2.6),.0,r)*step(k,.38);c=min(c,1.);al=max(al,max(c.r,max(c.g,c.b)));gl_FragColor=vec4(c,al)*S(1.,.85,r);}`,
    /* 落雷：一條主幹＋三條分岔（畫布比例 1:3） */
    bolt:`float wig(float y,float s){return (n1(vec2(y*5.,s))-.5)*.75+(n1(vec2(y*14.,s+9.))-.5)*.30+(n1(vec2(y*34.,s+4.))-.5)*.12;}
      void main(){vec2 p=vec2(v.x,-v.y);float y=(p.y+1.)*.5;float en=S(1.,.80,y);float x0=wig(y,sd)*en;float d=abs(p.x-x0)*.333;float o=.0060/(d+.0022)*.9+exp(-d*26.)*.45;
      for(int i=0;i<3;i++){float f=float(i),ys=.16+.24*f+.1*h(vec2(f,2.)),L=.16+.13*h(vec2(f,5.)),u=(y-ys)/L;float sg=h(vec2(f,7.))>.5?1.:-1.;float xs=wig(ys,sd)*S(1.,.8,ys);float xb=xs+sg*u*.62+(wig(y,sd+20.+f)-wig(ys,sd+20.+f))*.7;float db=abs(p.x-xb)*.333;o+=step(0.,u)*step(u,1.)*(1.-u)*(.0026/(db+.0022)+exp(-db*40.)*.16);}
      em(pal(o*.85)*S(1.,.72,abs(p.x))*S(.0,.10,y));}`,
    /* 飛刀拖尾 */
    streak:`void main(){vec2 p=vec2(v.x,-v.y);float u=(p.x+1.)*.5;float w=.75*pow(u,.8);float q=np(vec2(p.y*7.+8.,u*2.),99.);float b=S(w,.0,abs(p.y));em(pal(b*pow(u,1.7)*(.35+.6*q)+S(.12,.0,abs(p.y))*pow(u,2.4)*.7)*S(1.,.94,p.x));}`};
  /* 名稱：[著色器, 影格數, 解析度, 是否循環] */
  const DEF={boom:['boom',18,176],comet:['comet',12,112,1],slash:['slash',12,176],hit:['hit',9,72],cut:['cut',8,80],shat:['shat',10,88],elec:['elec',8,112],nova:['nova',14,176],pool:['pool',14,176,1],tongue:['tongue',12,56,1],aura:['aura',16,192,1],globe:['globe',16,80,1],spin:['spin',1,112],trail:['trail',1,224],puff:['puff',12,104]};
  const ST=new Map();
  const uni=(pl,o)=>{const C=PAL[pl].map(BAKE.rgb);return Object.assign({C0:C[0],C1:C[1],C2:C[2],sd:3,k:0,t:0},o)};
  /* 要一串影格：第一次要的時候排進背景慢慢算；算完才回傳 */
  function get(nm,pl){const id=nm+pl;let s=ST.get(id);if(!s){const [sh,n,px,lp]=DEF[nm];s=BAKE.strip(n,px,(i,w)=>BAKE.run('sva'+sh,LIB+SH[sh],w,w,uni(pl,{k:n>1?i/(n-1):0,t:lp?i/n*P2:0})));ST.set(id,s);SOLID.need(s)}return s.done>=s.n&&!s.fail?s:null}
  function wide(nm,pl,w,h,sd){const id=nm+pl+sd;let s=ST.get(id);if(!s){s={v:null,step(){const r=BAKE.run('sva'+nm,LIB+SH[nm],w,h,uni(pl,{sd}));if(r){s.v=BAKE.can(w,h);s.v.getContext('2d').drawImage(r,0,0)}return false}};ST.set(id,s);BAKE.QJ.push(s)}return s.v}
  /* 貼一格：u 是 0～1 的進度 */
  const one=(c,s,u,x,y,w,h,rot,al)=>{const im=s.im[Math.max(0,Math.min(s.n-1,u*s.n|0))];if(!im)return;const g=c.globalAlpha;if(al!==undefined)c.globalAlpha=g*Math.max(0,Math.min(1,al));if(rot){c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}else c.drawImage(im,x-w/2,y-h/2,w,h);c.globalAlpha=g};
  const loop=(c,s,t,x,y,w,h,rot,al)=>one(c,s,((t%1)+1)%1,x,y,w,h,rot,al);
  /* ---------- 兵器本體：一次畫好 ---------- */
  const BD=new Map();
  function body(k,sz,f){let v=BD.get(k);if(!v){v=BAKE.can(sz*4);const q=v.getContext('2d');q.scale(4,4);q.translate(sz/2,sz/2);q.lineJoin=q.lineCap='round';f(q);BD.set(k,v)}return v}
  const lin=(q,x0,y0,x1,y1,...C)=>{const g=q.createLinearGradient(x0,y0,x1,y1);C.forEach((k,i)=>g.addColorStop(i/(C.length-1),k));return g};
  const poly=(q,P,f,s,w)=>{q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fillStyle=f;q.fill();if(s){q.lineWidth=w||1;q.strokeStyle=s;q.stroke()}};
  const knifeB=ev=>body('kn'+ev,44,q=>{const A=ev?['#fffbe0','#ffd25a','#a86808']:['#ffffff','#b8d4ee','#4a6c92'];poly(q,[[20,0],[8,-5],[-6,-4.4],[-6,4.4],[8,5]],'#0c1424','#0c1424',2);poly(q,[[19,0],[8,-4.4],[-6,-3.8],[-6,0]],lin(q,0,-5,0,0,A[1],A[0]));poly(q,[[19,0],[8,4.4],[-6,3.8],[-6,0]],lin(q,0,0,0,5,A[1],A[2]));q.fillStyle='#ffffffcc';q.fillRect(-4,-1,17,.8);
    q.beginPath();q.roundRect(-9,-7.5,3.6,15,1.6);q.fillStyle=lin(q,0,-7,0,7,'#fff0a0','#d08a10','#7a4400');q.fill();q.lineWidth=1;q.strokeStyle='#1a0c04';q.stroke();q.beginPath();q.roundRect(-18,-2.5,9,5,1.6);q.fillStyle=lin(q,0,-3,0,3,'#a8562a','#4a1c0a');q.fill();q.stroke();q.beginPath();q.arc(-19,0,2.6,0,7);q.fillStyle=ev?'#ff4a6a':'#4ac8ff';q.fill();q.stroke()});
  const axeB=ev=>body('ax'+ev,72,q=>{if(ev){/* 死神鐮刀 */q.beginPath();q.moveTo(-4,30);q.quadraticCurveTo(-1,0,-6,-26);q.lineWidth=6;q.strokeStyle='#120818';q.stroke();q.lineWidth=3.4;q.strokeStyle=lin(q,-6,0,0,0,'#7a5a9a','#2a1a3a');q.stroke();
        q.beginPath();q.moveTo(-9,-26);q.bezierCurveTo(12,-34,32,-20,32,8);q.bezierCurveTo(24,-10,10,-16,-6,-15);q.closePath();q.fillStyle=lin(q,0,-30,14,-4,'#f4e8ff','#a868ff','#3a1070');q.fill();q.lineWidth=1.8;q.strokeStyle='#120818';q.stroke();q.beginPath();q.moveTo(-4,-15.6);q.bezierCurveTo(12,-16,25,-9,31.4,6);q.lineWidth=1.6;q.strokeStyle='#ffffff';q.stroke();q.beginPath();q.arc(-6,-21,4,0,7);q.fillStyle='#ff4a9a';q.fill();q.lineWidth=1.2;q.strokeStyle='#120818';q.stroke();return}
      q.beginPath();q.roundRect(-3,-27,6,56,3);q.fillStyle=lin(q,-3,0,3,0,'#c88a4a','#8a5024','#4a2408');q.fill();q.lineWidth=1.6;q.strokeStyle='#1a0c06';q.stroke();q.fillStyle='#e8d8b0';for(let i=0;i<3;i++)q.fillRect(-3,14+i*4,6,1.8);
      for(const s of[1,-1]){q.save();q.scale(s,1);q.beginPath();q.moveTo(2,-19);q.quadraticCurveTo(12,-21,20,-30);q.quadraticCurveTo(33,-13,20,5);q.quadraticCurveTo(12,-5,2,-7);q.closePath();q.fillStyle=lin(q,4,-10,27,-14,'#4a5a72','#8aa2bc','#eaf4ff');q.fill();q.lineWidth=1.8;q.strokeStyle='#0c1424';q.stroke();q.beginPath();q.moveTo(20,-28);q.quadraticCurveTo(31,-13,20,3);q.lineWidth=2;q.strokeStyle='#ffffff';q.stroke();q.beginPath();q.moveTo(6,-16.5);q.quadraticCurveTo(13,-18,18,-23);q.lineWidth=1.2;q.strokeStyle='#ffffff88';q.stroke();q.restore()}
      q.beginPath();q.roundRect(-5,-21,10,16,2.5);q.fillStyle=lin(q,-5,0,5,0,'#ffe08a','#d8921a','#8a5000');q.fill();q.lineWidth=1.3;q.strokeStyle='#1a0c06';q.stroke();q.beginPath();q.arc(0,-13,2.8,0,7);q.fillStyle='#ff4a3a';q.fill();q.stroke()});
  const boomB=ev=>body('bo'+ev,56,q=>{const P=()=>{q.beginPath();q.moveTo(-22,13);q.quadraticCurveTo(-17,-12,0,-17);q.quadraticCurveTo(17,-12,22,13);q.quadraticCurveTo(19,18,14,14);q.quadraticCurveTo(10,-3,0,-6);q.quadraticCurveTo(-10,-3,-14,14);q.quadraticCurveTo(-19,18,-22,13);q.closePath()};P();q.lineWidth=3.4;q.strokeStyle='#1a0c04';q.stroke();q.fillStyle=ev?lin(q,0,-17,0,16,'#fffbd8','#ffd040','#c07008'):lin(q,0,-17,0,16,'#ffd08a','#d8782a','#7a3208');q.fill();q.save();P();q.clip();q.fillStyle=ev?'#6a8aff':'#f4e8d0';for(const s of[-1,1]){q.save();q.translate(s*18,8);q.rotate(s*.3);q.fillRect(-7,-2,14,3);q.fillRect(-7,3,14,1.6);q.restore()}q.beginPath();q.moveTo(-20,8);q.quadraticCurveTo(-15,-11,0,-14.6);q.quadraticCurveTo(15,-11,20,8);q.lineWidth=1.8;q.strokeStyle='#ffffffbb';q.stroke();q.restore();q.beginPath();q.arc(0,-11,3.4,0,7);q.fillStyle=ev?'#5a9aff':'#ff4a3a';q.fill();q.lineWidth=1.2;q.strokeStyle='#1a0c04';q.stroke()});
  const shardB=ev=>body('sh'+ev,40,q=>{poly(q,[[18,0],[4,-6.5],[-13,-2.6],[-16,0],[-13,2.6],[4,6.5]],'#0a4aa0','#0a2a6a',1.6);poly(q,[[18,0],[4,-6.5],[2,-1]],'#ffffff');poly(q,[[4,-6.5],[-13,-2.6],[2,-1]],'#a8e8ff');poly(q,[[18,0],[2,-1],[4,6.5]],ev?'#a8b8ff':'#6accff');poly(q,[[2,-1],[-13,-2.6],[-16,0],[-13,2.6],[4,6.5]],ev?'#5a6aff':'#2a90e8');q.beginPath();q.moveTo(18,0);q.lineTo(2,-1);q.lineTo(-15,0);q.lineWidth=.8;q.strokeStyle='#ffffffcc';q.stroke()});
  const put=(c,im,x,y,z,rot)=>{c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-z/2,-z/2,z,z);c.restore()};
  /* 哪種招式打中，就噴哪種火花、用哪種顏色 */
  const HK={wand:['hit','star',36],wandE:['hit','gala',42],knife:['cut','steel',44],axe:['cut','steel',58],whip:['cut','blood',54],boom:['hit','gold',36],orb:['hit','void',36],fire:['hit','fire',40],mine:['hit','gold',40],aura:['hit','fire',24],bolt:['hit','elec',36],holy:['hit','water',26],ice:['shat','ice',44]};
  const NEED={wand:[['comet','star'],['hit','star']],wandE:[['comet','gala'],['hit','gala']],knife:[['cut','steel']],axe:[['spin','steel'],['cut','steel']],axeE:[['spin','void']],bolt:[['elec','elec'],['hit','elec']],holy:[['pool','water'],['hit','water']],orb:[['globe','void'],['trail','void'],['hit','void']],orbE:[['globe','gold'],['trail','gold']],boom:[['spin','gold'],['hit','gold']],whip:[['slash','steel'],['cut','blood']],whipE:[['slash','blood']],aura:[['aura','fire'],['tongue','fire'],['hit','fire']],auraE:[['aura','pink'],['tongue','pink']],fire:[['comet','fire'],['boom','fire'],['hit','fire']],fireE:[['comet','hell'],['boom','hell'],['pool','hell'],['tongue','fire']],ice:[['shat','ice'],['nova','ice']],mine:[['boom','gold'],['hit','gold']],mineE:[['comet','fire'],['boom','fire']]};
  const WN=new Set();
  function want(k,ev){for(const q of ev?[k,k+'E']:[k]){if(WN.has(q))continue;WN.add(q);(NEED[q]||[]).forEach(z=>get(z[0],z[1]));if(q==='bolt')for(let i=0;i<5;i++)wide('bolt','elec',128,384,i*7+2);if(q==='knife')wide('streak','steel',192,48,3);if(q==='knifeE')wide('streak','gold',192,48,3);if(q==='ice')wide('streak','ice',192,48,3)}
    if(!WN.has('*')){WN.add('*');get('puff','void');get('puff','fire');get('hit','gold');get('boom','fire')}}
  const sv={
    want(R,W,EV,UN,cs){for(const k in W)want(k,EV[k]);if(UN.halo){want('orb',1);want('boom',1)}if(UN.blizz){want('bolt',1);want('ice',1)}if(cs)cs.forEach(q=>q.t==='w'&&want(q.k,W[q.k]>=5))},
    shot(R,c,b,x,y){const s=get('comet',b.ev?'gala':'star');if(!s)return old.shot(R,c,b,x,y);const a=Math.atan2(b.vy,b.vx),z=b.ev?66:56,t=performance.now()/420;add(c,()=>{loop(c,s,t+b.x*.01,x-Math.cos(a)*z*.26,y-Math.sin(a)*z*.26,z,z*.8,a);BAKE.flare(c,x,y,15+4*Math.sin(t*20),b.ev?'#a8b8ff':'#ffd070',.6,t*3)})},
    dagger(R,c,x,y,a,g){const s=wide('streak',g?'gold':'steel',192,48,3);if(s)add(c,()=>{c.save();c.translate(x,y);c.rotate(a);c.drawImage(s,-64,-8,72,16);c.restore()});put(c,knifeB(g?1:0),x,y,34,a)},
    shard(R,c,x,y,a,ev){const s=wide('streak','ice',192,48,3);if(s)add(c,()=>{c.save();c.translate(x,y);c.rotate(a);c.drawImage(s,-48,-9,54,18);c.restore();glow(c,x,y,17,'#4ac0ff',.7)});put(c,shardB(ev?1:0),x,y,ev?32:27,a)},
    axe(R,c,x,y,rot,r,ev){const s=get('spin',ev?'void':'steel'),z=r*(ev?4.1:4.4);if(s)add(c,()=>{one(c,s,0,x,y,z*1.12,z*1.12,rot-1.2,ev?.5:.9);glow(c,x,y,r*1.9,ev?'#8a4aff':'#5a9aff',ev?.2:.35)});put(c,axeB(ev?1:0),x,y,z,rot)},
    boomer(R,c,x,y,rot,ev,vx,vy){const s=get('spin','gold'),z=ev?58:44;add(c,()=>{for(let i=1;i<6;i++)glow(c,x-vx*.014*i,y-vy*.014*i,z*.42-i*2.4,ev?'#ffd040':'#ff9a30',.34-i*.05);if(s)one(c,s,0,x,y,z*1.35,z*1.35,rot-.6)});put(c,boomB(ev?1:0),x,y,z,rot)},
    slash(R,c,x,y,s){const S=get('slash',s.ev?'blood':'steel');if(!S)return old.slash(R,c,x,y,s);const u=1-s.l/s.l0,w=s.w*1.12,h=s.h*2.9;c.save();c.translate(x,y);c.scale(s.s,1);add(c,()=>{one(c,S,u,w*.5-4,0,w,h);one(c,S,u,w*.5-4,0,w,h,0,.55);if(s.ev)one(c,S,Math.max(0,u-.14),w*.44,4,w*.82,h*.7,0,.8)});c.restore()},
    fireball(R,c,x,y,vx,vy,t,ev,mini){const s=get('comet',ev?'hell':'fire');if(!s)return old.fireball(R,c,x,y,vx,vy,t,ev,mini);const a=Math.atan2(vy,vx),z=mini?56:ev?132:104,ux=Math.cos(a),uy=Math.sin(a);for(let i=5;i>1;i--)glow(c,x-ux*i*z*.15,y-uy*i*z*.15,z*.2,'#1a0c0a',.30);const X=x-ux*z*.24,Y=y-uy*z*.24;c.save();loop(c,s,t*2.4+vx*.01,X,Y,z,z*.9,a);add(c,()=>{glow(c,x,y,z*.62,ev?'#ff2048':'#ff6a10',.45);loop(c,s,t*2.4+.5,X,Y,z,z*.8,a,.6)});c.restore()},
    mine(R,c,x,y,t,arm){old.mine(R,c,x,y,t,arm);if(arm)return;const u=(t*.8)%1;add(c,()=>{c.save();c.globalAlpha=(1-u)*.55;c.strokeStyle='#ff5a3a';c.lineWidth=2.4*(1-u)+.4;c.beginPath();c.ellipse(x,y+3,8+u*26,(8+u*26)*.6,0,0,7);c.stroke();c.restore()})},
    orb(R,c,x,y,a,ev,cx,cy,r){const p=ev?'gold':'void',s=get('globe',p),q=get('trail',p);if(!s)return old.orb(R,c,x,y,a,ev,cx,cy,r);const D=r/.86*2,t=performance.now()/1000,z=ev?56:48;add(c,()=>{if(q)one(c,q,0,cx,cy,D,D,a);glow(c,x,y,z*.72,ev?'#ffb020':'#8a4aff',.5)});loop(c,s,t*.7+a*.02,x,y,z,z)},
    aura(R,c,x,y,r,t,ev){const s=get('aura',ev?'pink':'fire'),f=get('tongue',ev?'pink':'fire');if(!s)return old.aura(R,c,x,y,r,t,ev);const D=r/.78*2;add(c,()=>{loop(c,s,t*.7,x,y+4,D,D*.7);loop(c,s,t*.7+.5,x,y+4,D,D*.7,0,.45);if(f)for(let i=0;i<10;i++){const a=i*.6283+t*.55,z=22+7*Math.sin(i*2.7+t*3);loop(c,f,t*1.7+i*.13,x+Math.cos(a)*r*.97,y+4+Math.sin(a)*r*.68-z*.36,z,z*1.15,0,.95)}})},
    holy(R,c,h,x,y,t){const F=h.fire,s=get('pool',F?'hell':'water');if(!s)return old.holy(R,c,h,x,y,t);const age=h.l0-h.l,g=Math.min(1,age/.2),e=1-Math.pow(1-g,3),r=h.r*e,a=Math.min(1,h.l*2.2),D=r/.86*2,/* 進化版會好幾圈疊在一起，壓淡才看得到怪 */m=h.fol?.34:F?.42:.85;add(c,()=>{glow(c,x,y,r*1.25,F?'#ff3a10':'#1a90ff',a*.3*m);loop(c,s,t*.55+h.r*.1,x,y,D,D*.62,0,a*m);
        if(F){const f=get('tongue','fire');if(f)for(let i=0;i<9;i++){const b=i*2.4+h.r,d=r*(.2+(i*37%10)/13),z=28+8*Math.sin(i*3+t*4);loop(c,f,t*1.8+i*.17,x+Math.cos(b)*d,y+Math.sin(b)*d*.6-z*.4,z,z*1.35,0,a)}}
        else{/* 聖光柱：邊緣一圈往上升的光 */for(let i=0;i<14;i++){const u=(t*.9+i*.137)%1,b=i*2.4+h.r,d=r*(.2+(i*37%10)/12),px=x+Math.cos(b)*d,py=y+Math.sin(b)*d*.6,L=16+20*u;c.save();c.globalAlpha=a*(1-u)*.9;c.translate(px,py-u*34);c.scale(.13,1);c.drawImage(BAKE.dot(i%3?'#6ae8ff':'#ffffff'),-L,-L,L*2,L*2);c.restore()}}
        if(age<.34){const u=age/.34,q=get('hit','water');if(q)one(c,q,u,x,y-6,h.r*2.3,h.r*1.7);c.save();c.globalAlpha=1-u;c.translate(x,y-h.r*.9);c.scale(.16,1);c.drawImage(BAKE.dot(F?'#ffb060':'#a8f4ff'),-h.r*1.5,-h.r*1.5,h.r*3,h.r*3);c.restore()}})},
    drawBolt(R,c,z,ox,oy){const x=z.x+ox,y=z.y+oy,u=1-z.l/.3;if(z.sd===undefined)z.sd=Math.random()*5|0;const i=(z.sd+(u*5|0))%5,s=wide('bolt','elec',128,384,i*7+2),e=get('elec','elec');if(!s)return old.drawBolt(R,c,z,ox,oy);const fl=u<.16?1:u<.28?.55:u<.5?1:1-(u-.5)*1.7,H=300,W=H/3*1.12;add(c,()=>{c.save();c.globalAlpha=Math.max(0,fl);c.translate(x,y+3);if(i%2)c.scale(-1,1);c.drawImage(s,-W/2,-H,W,H);c.restore();glow(c,x,y-4,92,'#3a7aff',Math.max(0,fl)*.45);glow(c,x,y-4,24,'#ffffff',Math.max(0,fl)*.8);if(e)one(c,e,u,x,y+3,112,74)})},
    drawFX(R,c,ox,oy){const L=R.FX,V=[];for(const f of L){const x=f.x+ox,y=f.y+oy;if(x>-90&&x<490&&y>BGY-90&&y<BGY+BGH+90)V.push([f,x,y,Math.max(0,Math.min(.999,1-f.l/f.m))])}
      /* 有煙的先正常蓋上去 */
      for(const [f,x,y,q] of V){if(f.k==='die'){const s=get('puff',f.h==='fire'||f.h==='mine'||f.h==='aura'?'fire':'void');const z=f.r*5.6;if(s)one(c,s,q,x,y-q*8,z,z,f.r+x*.0)}else if(f.k==='boom'){const s=get('boom',f.h||'fire')||get('boom','fire');if(s){const D=f.r*2.75;one(c,s,q,x,y-f.r*.12,D,D*.86,0,1)}}}
      add(c,()=>{for(const [f,x,y,q] of V){
        if(f.k==='sp'){const K=HK[f.h],s=K&&get(K[0],K[1])||get('hit','gold');if(s){const z=(K?K[2]:32)*(f.cr?1.6:1);one(c,s,q,x,y,z,z,f.a);if(f.cr)one(c,s,q,x,y,z*.7,z*.7,f.a+1.2)}else{glow(c,x,y,20*(1-q)+4,f.c,1-q)}}
        else if(f.k==='die'){glow(c,x,y,f.r*2.4,f.c,(1-q)*.55);if(f.h==='ice'){const s=get('shat','ice');if(s)one(c,s,q,x,y,f.r*7,f.r*7,f.r)}else if(f.h==='bolt'){const s=get('elec','elec');if(s)one(c,s,q,x,y,f.r*6,f.r*6)}for(let i=0;i<6;i++){const a=i*1.047+f.r+x*0,d=f.r*(.5+q*2.4);glow(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.7-q*16,4.5*(1-q)+1,i%2?f.c:'#ffffff',1-q)}}
        else if(f.k==='boom'){const s=get('boom',f.h||'fire')||get('boom','fire');if(s){const D=f.r*2.75;one(c,s,q,x,y-f.r*.12,D,D*.86,0,.35);glow(c,x,y,f.r*2.1,f.c,(1-q)*(1-q)*.55);if(q<.12)glow(c,x,y,f.r*1.1,'#ffffff',.8*(1-q/.12))}else{const r=f.r*(.4+Math.sqrt(q)*.75);glow(c,x,y,r*1.5,f.c,(1-q)*.8)}}
        else if(f.k==='nova'){const s=get('nova','ice');if(s){one(c,s,q,x,y,f.r*2.2,f.r*1.5);glow(c,x,y,f.r,'#4ac0ff',(1-q)*.35)}}
        else if(f.k==='cast'){const s=get('hit',f.h);if(s)one(c,s,q,x,y,f.r,f.r,f.a)}
        else if(f.k==='ring'){const e=1-Math.pow(1-q,2);c.strokeStyle=f.c;for(const [w,a] of[[16,.22],[6,.7],[1.8,1]]){c.globalAlpha=(1-q)*a;c.lineWidth=w*(1-q)+.6;c.beginPath();c.ellipse(x,y,f.r*(.25+e*.75),f.r*(.25+e*.75)*.62,0,0,7);c.stroke()}c.globalAlpha=1;glow(c,x,y,f.r*.9,f.c,(1-q)*(1-q)*.4)}}});
      for(const [f,x,y,q] of V)if(f.k==='n'){const p=q<.18?1+(1-q/.18)*.7:1;c.globalAlpha=Math.min(1,(1-q)*2.2);txt(c,`${f.v}`,x,y-q*24,(f.cr?19:13)*p,f.cr?'#ffe066':'#fff6d8');c.globalAlpha=1}}};
  Object.assign(GX14.sv,sv);
  return{get,one,want,ST}})();
