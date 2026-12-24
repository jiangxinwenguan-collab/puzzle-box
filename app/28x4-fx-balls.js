/* ===== 遊戲中精緻畫面（八）：珠子、玻璃球、撞球 =====
   ORB5 五行靈珠、ZBL 龍珠祭、BUB 泡泡煉晶、MRB 跳珠獨星、POOL 星夜撞球。規則都在各遊戲檔，這裡只負責畫。 */
const ORB5=(()=>{
  /* 圖案：平面距離場，浮在玻璃珠裡面 */
  const G=[
    `vec2 g=q;float yy=g.y+.20,k=clamp(yy/.86,0.,1.);float w=yy<0.?.40*sqrt(max(0.,1.-yy*yy/.137)):.40*pow(1.-k,.72)*(1.+.25*k);float ox=.13*sin(k*4.4)-.02;float f=(abs(g.x-ox)-w)*.75;f=max(f,-g.y-.56);float w3=.20*sqrt(max(0.,1.-pow((g.y-.02)/.24,2.)));f=min(f,(abs(g.x+.33-.10*S(.0,.24,g.y))-w3*.62*step(g.y,.26))*.75);float y2=g.y+.34,k2=clamp(y2/.44,0.,1.);float i2=(abs(g.x-ox*.6)-(y2<0.?.20*sqrt(max(0.,1.-y2*y2/.040)):.20*pow(1.-k2,.8)))*.75;`,
    `vec2 g=q;float f=length(g-vec2(0.,-.14))-.36;f=min(f,max(abs(g.x)-.36*(1.-S(-.05,.64,g.y))*.95,abs(g.y-.24)-.38));float i2=abs(length(g-vec2(0.,-.14))-.22)-.03;i2=max(i2,max(g.y+.14,g.x));`,
    `vec2 g=q;g=vec2(g.x+g.y,g.y-g.x)*.7071;float w=.34*sqrt(max(0.,1.-g.y*g.y*3.2));float f=abs(g.x+.06)-w;f=max(f,abs(g.y)-.56);f=min(f,max(abs(g.x)-.03,abs(g.y+.58)-.14));float i2=min(abs(g.x)-.018,max(abs(fract(g.y*6.-abs(g.x)*5.)-.5)-.12,-9.)*.12);`,
    `float a=atan(q.y,q.x),r=length(q);float f=r-(.40+.17*abs(cos(a*4.))*step(.0,cos(a*8.)+.2)+.05*cos(a*8.));float i2=abs(r-.27)-.025;`,
    `float f=max(length(q)-.52,-(length(q-vec2(.24,.10))-.42));vec2 g=q-vec2(.20,.12);float a=atan(g.y,g.x);f=min(f,length(g)-(.13+.075*cos(a*5.-1.57)));float i2=9.;`,
    `vec2 g=q;g.y+=.04;g.x=abs(g.x);float f=length(g-vec2(.21,.17))-.25;vec2 k=g-vec2(.0,-.44);float w=max((k.x*.80-k.y*.60),k.y-.62);f=min(f,max(w,g.x+g.y*.0-.45));f=max(f,-9.);float i2=length(g-vec2(.28,.26))-.07;`,
    `vec2 g=q;g.x=abs(g.x);float f=length((g-vec2(0.,.10))*vec2(1.,1.06))-.42;f=min(f,max(abs(g.x)-.23,abs(g.y+.36)-.17));f=max(f,-(length((g-vec2(.18,.06))*vec2(1.,.85))-.115));f=max(f,-(max(abs(g.x)*1.4+g.y*.8+.10,-g.y-.24)));f=max(f,-max(abs(g.x-.09)-.018,g.y+.34));float i2=9.;`];
  const COL=['#ff4a26','#2a8cff','#34c04e','#ffc21e','#9a48f0','#ff6fb4','#59607a'],LITE=['vec3(1.,.90,.55)','vec3(.88,.97,1.)','vec3(.90,1.,.66)','vec3(1.,.98,.80)','vec3(.96,.84,1.)','vec3(1.,.92,.96)','vec3(.93,.95,1.)'];
  /* 解析式玻璃球：外層折射、裡面霧光流動、中間浮雕圖案、表面窗光 */
  const SRC=k=>()=>SOLID.LIB+`float icon(vec2 q){${G[k]}return f;}float inn(vec2 q){${G[k]}return i2;}
void main(){vec2 p=v*1.06;float r=dot(p,p);if(r>1.){gl_FragColor=vec4(0.);return;}vec3 n=vec3(p,sqrt(1.-r));vec3 rf=refract(vec3(0.,0.,-1.),n,.72);
  vec2 q=(p+rf.xy*.30)*1.10;float s=sin(t),c=cos(t);
  vec3 w=vec3(q*1.7,.3);w+=.45*sin(w.yzx*2.1+vec3(s,c,s*c));float fg=fb(w*1.5+3.);
  vec3 col=mix(C*.20,C*.95,S(.15,1.,(1.-r)*.75+fg*.45));col=mix(col,C*1.45+.08,S(.52,.80,fg)*.55*(1.-r*.5));
  vec2 sh=q-vec2(.035,-.055);col*=1.-.55*S(.05,-.05,icon(sh));
  float f=icon(q),e=.012;vec2 g=vec2(icon(q+vec2(e,0.))-f,icon(q+vec2(0.,e))-f)/e;float in0=S(.012,-.012,f);
  float bev=S(-.085,0.,f);vec3 nn=normalize(vec3(g*bev*1.1,1.));float df=.62+.55*dot(nn,normalize(vec3(-.5,.7,.6)));
  float sw=S(.16,.0,abs(q.x*.8+q.y*.6-(fract(t/TAU)*3.4-1.7)));
  vec3 ic=${LITE[k]}*df+vec3(.35)*pow(max(0.,dot(nn,normalize(vec3(-.4,.6,.8)))),24.)+sw*.35;ic=mix(ic,C*.72+.05,S(.012,-.012,inn(q))*.75);
  col=mix(col,ic,in0);
  /* 底部聚光、邊緣反光、窗光 */
  col+=C*1.3*S(.55,1.,sqrt(r))*S(.1,-.9,dot(p,vec2(-.55,.83)))*.75;
  float fr=pow(1.-n.z,3.2);col=mix(col,C*.35+vec3(.30,.32,.42),fr*.55);col*=mix(.55,1.,S(1.,.86,r));
  vec3 h=reflect(vec3(0.,0.,-1.),n);float win=S(.90,.93,dot(h,normalize(vec3(-.55,.72,.42))));win*=.75+.25*S(.0,.02,abs(h.x*.8+h.y*.6-.0));col+=win*vec3(1.,.99,.97)*.80;
  col+=vec3(.5)*S(.985,.992,dot(h,normalize(vec3(.72,-.55,.42))));
  col+=vec3(1.)*S(.10,.0,abs(length(p-vec2(-.02,-.03))-.90))*S(.2,.95,dot(normalize(p+1e-4),vec2(-.6,.8)))*.30;
  col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.12);gl_FragColor=vec4(clamp(col,0.,1.),1.)*S(1.,.965,r);}`;
  const F=12,AT={},S=k=>AT[k]||(AT[k]=BAKE.strip(F,132,(i,s)=>BAKE.run('orb5'+k,SRC(k),s,s,{C:BAKE.rgb(COL[k]),t:i/F*Math.PI*2})));
  function draw(c,x,y,R,k,a){if(!SOLID.on()||!COL[k])return false;const s=SOLID.need(S(k));if(!s.at(0))return false;const E=R*1.08,g=c.globalAlpha;if(a!==undefined)c.globalAlpha=a;
    if(R>12)SOLID.shadow(c,x,y+R*.86,R*.86,R*.30,.55);s.draw(c,(performance.now()/2600+x*.0021+y*.0034)*F,x-E,y-E,E*2,E*2);if(a!==undefined)c.globalAlpha=g;return true}
  /* 戰場：黃昏山頂的石造祭壇，E0 是敵人腳下的高度，B0 是珠盤上緣 */
  const ARN=`vec3 scn(vec2 p){float E=B0.x,Y=B0.y;float k=p.y/E;vec3 c=mix(vec3(.07,.06,.20),vec3(.52,.24,.42),S(.0,1.,k));c=mix(c,vec3(1.,.56,.34),S(.55,1.05,k)*.75);c+=vec3(.42,.20,.40)*(fb(vec3(p*vec2(.007,.019),2.))-.35)*1.1*S(.0,.6,k);
  float st=step(.9972,h1(dot(floor(p*.9),vec2(1.7,9.1))));c+=st*(1.-k)*vec3(.9,.95,1.);vec2 m=p-vec2(200.,E*.70);float md=length(m);c=mix(c,vec3(1.,.90,.70),S(62.,60.,md)*.85);c+=vec3(1.,.55,.30)*exp(-max(md-60.,0.)*.022)*.45;
  for(int i=0;i<4;i++){float f=float(i);float h=E*(.72+.075*f)-(48.-f*9.)*(fb(vec3(p.x*(.012+.005*f)+f*7.,f,1.))*1.7-.55);float a=S(-1.,1.5,p.y-h);vec3 q=mix(vec3(.50,.26,.44),vec3(.10,.07,.17),f/3.);q=mix(q,vec3(.95,.52,.40),.30*S(26.,0.,p.y-h)*(1.-f*.22));c=mix(c,q,a);}
  /* 圓形石台 */vec2 u=(p-vec2(200.,E))/vec2(196.,46.);float r=length(u);if(r<1.12&&p.y>E-52.){float a=atan(u.y,u.x);float jn=S(.0,.018,abs(fract(a/TAU*18.+step(.72,r)*.5)-.5)-.0);float rn=min(abs(r-.72),abs(r-.40));vec3 q=mix(vec3(.26,.22,.34),vec3(.46,.38,.48),fb(vec3(u*7.,1.)));float e=abs(fract(a/TAU*18.+step(.72,r)*.5)-.5);q*=mix(.5,1.,S(.0,.03,.5-e)*S(.0,.012,rn));q*=1.15-.45*r;q+=vec3(.9,.45,.30)*.22*S(.3,-1.,u.y);
    float g=S(.022,.0,abs(r-.56))+S(.030,.0,abs(r-.56-.05*sign(sin(a*12.))))*.6*step(.2,abs(sin(a*12.)));q+=vec3(.55,.42,1.)*g*.75+vec3(.40,.25,.9)*.20*S(.30,.0,abs(r-.56));c=mix(c,q,S(1.,.985,r));if(r>1.)c*=mix(.45,1.,S(1.,1.12,r));}
  if(p.y>E){float w=S(1.,1.02,r);vec2 b=p/vec2(54.,27.);b.x+=mod(floor(b.y),2.)*.5;vec2 f=fract(b),i=floor(b);vec2 z=min(f,1.-f)*vec2(54.,27.);float e=min(z.x,z.y);vec3 q=mix(vec3(.13,.10,.20),vec3(.21,.17,.30),h1(dot(i,vec2(3.7,9.1))))*(.7+.55*fb(vec3(p*.05,3.)));q*=mix(.35,1.,S(.3,3.,e));q+=vec3(.12,.09,.16)*S(5.,2.,z.y)*step(f.y,.5)*S(.5,3.,e);q*=mix(.35,1.,S(0.,44.,(p.y-E)-46.*sqrt(max(0.,1.-pow((p.x-200.)/196.,2.)))));q*=1.-.45*S(Y-40.,H,p.y);c=mix(c,q,w);}
  return c;}`;
  const bg=(c,H,E,B)=>{const s=SOLID.on()&&SOLID.scene('arena'+Math.round(E),H,ARN,{B0:[E,B,0,0]});if(!s)return false;c.drawImage(s,0,0,400,H);return true};
  return{draw,S,COL,bg}})();

/* ---------- 龍珠祭：玉石珠，陽刻金紋，沿著軌道滾 ---------- */
const ZBL=(()=>{
  const COL=['#e8283e','#1f7ff0','#f0b414','#27a848','#8f3fe0','#f4701a'];
  const PAT=['float f=abs(length(a)-.40)-.075;f=min(f,length(a)-.14);','float f=abs(a.y-.26*sin(a.x*4.6))-.075;f=min(f,abs(abs(a.y-.26*sin(a.x*4.6))-.30)-.035);','float g=atan(a.y,a.x);float f=length(a)-(.34+.20*cos(g*5.));','float f=min(max(abs(a.x)-.10,abs(a.y)-.56),max(abs(a.y)-.10,abs(a.x)-.56));f=min(f,abs(length(a)-.58)-.03);','vec2 b=abs(a);float f=abs(max(b.x,b.y)-.40)-.065;f=min(f,max(b.x,b.y)-.15);','float f=abs(max(abs(a.x)*.866+a.y*.5,-a.y)-.27)-.065;f=min(f,length(a)-.10);'];
  /* 影格＝滾動角度；用正面光烘，受光另外疊，方向才不會跟著珠子轉。
     六色×24 格一次算完、放在同一張圖（最下面一排是反光和影子），整串珠子都從同一張圖貼，手機才不會卡 */
  const F=24,Q=96;
  const SRC=()=>SOLID.LIB+`float pat(vec2 a,float k){${PAT.map((q,k)=>`if(k<${k}.5){${q}return f;}`).join('')}return 9.;}
uniform vec3 K0,K1,K2,K3,K4,K5;
vec4 one(vec2 g0,vec2 ce);
void main(){vec2 g0=vec2((v.x*.5+.5)*24.,(.5-v.y*.5)*6.),ce=floor(g0);vec4 s=vec4(0.);for(int i=0;i<4;i++){float f=float(i);s+=one(g0+(vec2(mod(f,2.),floor(f*.5))-.5)*.5/96.,ce);}gl_FragColor=s*.25;}
vec4 one(vec2 g0,vec2 ce){/**/float k=ce.y,T0=-ce.x/24.*TAU;vec3 CC=k<.5?K0:k<1.5?K1:k<2.5?K2:k<3.5?K3:k<4.5?K4:K5;
  vec2 p=((g0-ce)*2.-1.)*vec2(1.,-1.)*1.06;float r=dot(p,p);if(r>1.)return vec4(0.);vec3 n=vec3(p,sqrt(1.-r)),q=n;q.xz=rot(T0)*q.xz;
  float md=ns(q*3.1)+.5*ns(q*6.7);vec3 col=mix(CC*.62,CC*1.12,S(.35,1.15,md));col=mix(col,CC*.35,S(.05,.0,abs(fb(q*2.2+5.)-.5))*.5);
  /* 六面各有一個紋章 */vec3 a=abs(q);vec2 u=a.x>a.y&&a.x>a.z?q.yz/a.x:a.y>a.z?q.zx/a.y:q.xy/a.z;float e=.02,f=pat(u,k),in0=S(.03,-.03,f);vec2 g=vec2(pat(u+vec2(e,0.),k)-f,pat(u+vec2(0.,e),k)-f)/e;
  float rim=S(.10,.02,abs(f));vec3 gold=vec3(1.,.80,.36)*(.72+.45*dot(normalize(g+1e-4),vec2(-.6,.75))*rim+.12*ns(q*20.));gold+=vec3(.55,.5,.35)*S(.035,.0,abs(f+.012))*S(.0,.9,dot(normalize(g+1e-4),vec2(-.6,.75)));
  col*=1.-.55*S(.12,.0,f)*(1.-in0);col+=CC*.35*S(.62,.80,fb(q*4.+9.))*(1.-in0);col=mix(col,gold,in0);
  col*=.74+.44*n.z;col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.10);return vec4(clamp(col,0.,1.),1.)*S(1.,.975,r);}`;
  let AT;const atlas=()=>{if(AT!==undefined)return AT;const im=SOLID.on()&&BAKE.run('zblA',SRC,F*Q,6*Q,Object.fromEntries(COL.map((q,i)=>['K'+i,BAKE.rgb(q)])));if(!im)return AT=null;
    AT=BAKE.can(F*Q,7*Q);const x=AT.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,F*Q,6*Q);x.save();x.translate(0,6*Q);x.scale(Q/128,Q/128);over(x);x.restore();SOLID.shadow(x,Q*2.5,Q*6.5,Q*.48,Q*.48,.6);return AT};
  const over=x=>{x.save();x.beginPath();x.arc(64,64,59.5,0,7);x.clip();let g=x.createRadialGradient(42,36,6,64,64,64);g.addColorStop(0,'#ffffff66');g.addColorStop(.35,'#ffffff00');g.addColorStop(.62,'#02040c22');g.addColorStop(1,'#02040c98');x.fillStyle=g;x.fillRect(0,0,128,128);g=x.createRadialGradient(78,100,4,78,100,40);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,128,128);
    x.save();x.translate(41,33);x.rotate(-.6);x.fillStyle='#ffffffe0';x.beginPath();x.ellipse(0,0,13,6,0,0,7);x.fill();x.restore();x.lineWidth=4;x.strokeStyle='#b8ffd866';x.beginPath();x.arc(64,64,55,.35,1.35);x.stroke();x.restore()};
  const shade1=(c,x,y,rx,ry)=>{const a=atlas();if(a)c.drawImage(a,Q*2,Q*6,Q,Q,x-rx,y-ry,rx*2,ry*2)};
  function ball(c,x,y,R,k,roll,dir,pw){const im=SOLID.on()&&atlas();if(!im)return false;const E=R*1.07,W=E*2,f=((roll/6.2832%1)+1)%1*F,i=f|0,u=f-i,Y=k*Q;
    c.translate(x,y);c.rotate(dir||0);c.drawImage(im,i%F*Q,Y,Q,Q,-E,-E,W,W);if(u>.08){const g=c.globalAlpha;c.globalAlpha=g*u;c.drawImage(im,(i+1)%F*Q,Y,Q,Q,-E,-E,W,W);c.globalAlpha=g}c.rotate(-(dir||0));c.drawImage(im,0,6*Q,Q,Q,-E,-E,W,W);c.translate(-x,-y);
    if(pw){const t=performance.now()/1000,cl={bomb:'#ff7a2a',slow:'#6ad8ff',back:'#ffd23a',aim:'#ffffff'}[pw];SOLID.add(c,()=>BAKE.glow(c,x,y,R*(1.9+.25*Math.sin(t*6)),cl,.75));c.fillStyle='#120a1cd8';c.beginPath();c.arc(x,y,R*.66,0,7);c.fill();c.lineWidth=1.4;c.strokeStyle=cl;c.stroke();icon(c,pw,x,y,R*.40,cl)}return true}
  /* 特殊珠的圖示：爆、慢、退、瞄 */
  function icon(c,k,x,y,r,cl){c.save();c.translate(x,y);c.strokeStyle=c.fillStyle=cl;c.lineWidth=r*.34;c.lineCap=c.lineJoin='round';c.beginPath();
    if(k==='bomb'){for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.48:r*1.12;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()}
    else if(k==='slow'){for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(-Math.cos(a)*r,-Math.sin(a)*r);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.stroke()}
    else if(k==='back'){[0,r*.85].forEach(d=>{c.moveTo(d,-r*.75);c.lineTo(d-r*.8,0);c.lineTo(d,r*.75)});c.stroke()}
    else{c.arc(0,0,r*.68,0,7);c.moveTo(0,-r*1.1);c.lineTo(0,-r*.35);c.moveTo(0,r*1.1);c.lineTo(0,r*.35);c.moveTo(-r*1.1,0);c.lineTo(-r*.35,0);c.moveTo(r*1.1,0);c.lineTo(r*.35,0);c.stroke()}c.restore()}
  /* 小蟾蜍：坐在蓮花座上的圓滾滾玩具蟾蜍。身體、眼睛、蓮花各只算一張圖，
     臉（眼、嘴、腮紅）用畫布畫，會跟著瞄準方向轉過去看，所以不用烘一整圈角度 */
  const o1={light:'studio',edge:.74,k:.8,steps:80};
  const SEAT=()=>SOLID.strip('zseat',`float a=atan(p.y,p.x),r=length(p.xy);vec2 d=vec2(el(p-vec3(0.,0.,-.30),vec3(.62,.62,.16)),2.);
      for(int j=0;j<2;j++){float f=float(j),n=10.,w=TAU/n,b=mod(a+f*w*.5+w*.5,w)-w*.5;vec3 q=vec3(r*cos(b),r*sin(b),p.z);q-=vec3(.70-f*.10,0.,-.34+f*.13);q.xz=rot(.30+f*.16)*q.xz;float wd=.21*(1.-.30*S(.0,.32,q.x));d=U(d,vec2(el(q,vec3(.30,wd,.075)),1.+f*.1));}return d;`,
    `float r=length(p.xy);if(id<1.5){float a=atan(p.y,p.x),w=TAU/10.,b=mod(a+(id>1.05?w*.5:0.)+w*.5,w)-w*.5;m.al=mix(vec3(1.,.38,.60),vec3(1.,.91,.94),S(1.,.58,r));float vn=S(.55,1.,cos(b*74.))*S(.45,.75,r);m.al*=1.-vn*vec3(.05,.17,.12);m.al=mix(m.al,vec3(1.,.97,.98),S(.018,.004,abs(b))*S(.96,.6,r)*.6);n+=(vec3(ns(p*30.),ns(p*30.+4.),0.)-.5)*.07;m.ro=.36;m.ss=.5;}else{m.al=vec3(1.,.84,.42);m.ro=.5;m.ss=.3;}`,1,320,Object.assign({ext:1.06},o1));
  const BODY=()=>SOLID.strip('zbody',`vec3 q=vec3(abs(p.x),p.yz);float s=el(p-vec3(0.,-.22,.0),vec3(.68,.54,.46));s=sm(s,el(p-vec3(0.,.16,.06),vec3(.66,.44,.46)),.18);
      s=sm(s,el(q-vec3(.44,-.68,.24),vec3(.24,.13,.20)),.05);for(int i=0;i<3;i++){float f=float(i)-1.;s=sm(s,length(q-vec3(.44+f*.15,-.75+abs(f)*.03,.38))-.085,.04);}
      s=sm(s,cap(q,vec3(.60,-.20,.22),vec3(.30,-.40,.50),.11,.105),.06);return vec2(s,1.);`,
    `vec3 q=vec3(abs(p.x),p.yz);float g=p.y*.5+.5;m.al=mix(vec3(.24,.74,.42),vec3(.42,.88,.50),g);float arm=cap(q,vec3(.60,-.20,.22),vec3(.30,-.40,.50),.11,.105);
      float by=length((p.xy-vec2(0.,-.42))/vec2(.46,.34));m.al=mix(m.al,vec3(1.,.96,.80),S(1.04,.94,by)*S(.0,.12,p.z)*S(.015,.05,arm)*S(-.66,-.60,p.y));
      float sp=min(length((p.xy-vec2(-.47,.28)))-.075,min(length(p.xy-vec2(.50,.22))-.06,min(length(p.xy-vec2(.36,.36))-.045,length(p.xy-vec2(-.33,.40))-.04)));m.al=mix(m.al,vec3(.16,.62,.38),S(.012,-.012,sp)*.75);float bl=S(1.04,.94,by)*S(.0,.12,p.z);/* 皮膚：細顆粒、邊緣加深 */float gr=fb(p*7.);m.al*=.90+.20*gr;m.al*=1.-.10*bl*S(.75,1.,sin(p.y*46.+p.x*p.x*9.));m.al=mix(m.al,m.al*vec3(.50,.78,.66),S(.55,.0,n.z)*.7);n+=(vec3(ns(p*34.),ns(p*34.+4.),ns(p*34.+8.))-.5)*.13;m.ro=.25;m.ss=.42;m.em=.34*bl;`,1,320,Object.assign({ext:1.06},o1));
  const EYE=()=>SOLID.strip('zeye',`vec2 d=vec2(el(p-vec3(0.,.02,-.25),vec3(.92,.92,.80)),1.);return U(d,vec2(length(p-vec3(0.,.0,.14))-.72,2.));`,
    `if(id<1.5){m.al=vec3(.36,.82,.45)*(.90+.2*fb(p*4.));n+=(vec3(ns(p*14.),ns(p*14.+4.),ns(p*14.+8.))-.5)*.10;m.ro=.25;m.ss=.45;}else{m.al=vec3(1.);m.ro=.25;m.em=.35;}`,1,120,Object.assign({ext:1.06},o1,{edge:.86}));
  const one=s=>s.at(0);
  /* 黑眼珠：大大的、兩點亮光；sh 0～1 閉眼 */
  function pupil(c,x,y,r,lx,ly,sh,col){if(sh>.6){c.strokeStyle=col;c.lineWidth=r*.26;c.lineCap='round';c.beginPath();c.arc(x,y-r*.1,r*.55,.35,2.79);c.stroke();return}
    const X=x+lx*r*.26,Y=y+ly*r*.24,R=r*.66;c.drawImage(iris(col),X-R,Y-R,R*2,R*2)}
  /* 虹膜：深色瞳孔、下半圈透光、兩點亮光，先畫成大圖再貼 */
  const IR={};function iris(col){if(IR[col])return IR[col];const v=IR[col]=BAKE.can(56),q=v.getContext('2d'),w=col==='#22303c'?['#0e2a24','#2f9a62','#c8ff9a']:['#2a0f1c','#a8481e','#ffd070'];q.scale(56/128,56/128);q.beginPath();q.ellipse(64,64,54,60,0,0,7);q.clip();let g=q.createLinearGradient(0,4,0,124);g.addColorStop(0,w[0]);g.addColorStop(.5,w[0]);g.addColorStop(1,w[1]);q.fillStyle=g;q.fillRect(0,0,128,128);g=q.createRadialGradient(64,112,2,64,104,46);g.addColorStop(0,w[2]);g.addColorStop(.55,w[1]);g.addColorStop(1,w[1]+'00');q.fillStyle=g;q.fillRect(0,0,128,128);q.fillStyle=w[0];q.beginPath();q.ellipse(64,60,31,36,0,0,7);q.fill();q.lineWidth=8;q.strokeStyle='#120a14';q.beginPath();q.ellipse(64,64,53,59,0,0,7);q.stroke();q.fillStyle='#fff';q.beginPath();q.ellipse(45,38,18,20,-.3,0,7);q.fill();q.beginPath();q.arc(84,88,8.5,0,7);q.fill();q.globalAlpha=.7;q.beginPath();q.arc(90,48,5,0,7);q.fill();return v}
  const blink=(t,k)=>{const q=(t+k)%3.7;return q<.13||(q>.3&&q<.4&&(t|0)%2===0)?1:0};
  const E0=46;
  const sq2=(c,x,y,sq,t,f)=>{const b=Math.sin(t*2.6)*.018,u=sq*.13;c.save();c.translate(x,y+34);c.scale(1+u-b,1-u+b);c.translate(-x,-y-34);f();c.restore()};
  function frog(c,x,y,ang,sq,t,dang){if(!SOLID.on())return false;const seat=one(SEAT()),body=one(BODY()),eye=one(EYE());if(!seat||!body||!eye)return false;const lx=Math.cos(ang),ly=Math.sin(ang);
    SOLID.shadow(c,x+3,y+11,54,50,.55);c.drawImage(seat,x-50,y-45,100,100);
    sq2(c,x,y,sq,t,()=>{c.drawImage(body,x-E0,y-E0,E0*2,E0*2);const fx=x+lx*5.5,fy=y+ly*4;
      /* 腮紅 */c.fillStyle='#ff8fa8a0';[-1,1].forEach(s=>{c.beginPath();c.ellipse(fx+s*20,fy-3,5.4*(1+s*lx*.18),3.4,0,0,7);c.fill()});
      /* 嘴：平常微笑，吐珠時張成小圓 */c.strokeStyle='#1c5a44';c.lineWidth=2;c.lineCap='round';if(sq>.25){c.fillStyle='#8a2f45';c.beginPath();c.ellipse(fx+lx*2,fy-2,3+sq*3.4,2.4+sq*4,0,0,7);c.fill();c.stroke()}else{c.beginPath();c.moveTo(fx-7,fy-5);c.quadraticCurveTo(fx-3.5,fy-.6,fx,fy-4);c.quadraticCurveTo(fx+3.5,fy-.6,fx+7,fy-5);c.stroke()}
      /* 眼睛 */const sh=blink(t,0);[-1,1].forEach(s=>{const ex=fx+s*15,ey=fy-22,r=12.5;c.drawImage(eye,ex-r,ey-r,r*2,r*2);if(sh){c.fillStyle='#62d480';c.beginPath();c.arc(ex,ey,r*.8,0,7);c.fill()}pupil(c,ex,ey,r*.80,lx,ly,sh,'#22303c')});
      /* 快輸時冒汗 */if(dang>.15){const u=(t*1.1)%1;c.globalAlpha=1-u*u;c.fillStyle='#8fdcff';c.beginPath();c.arc(x+31,y-24+u*13,3.4,0,7);c.moveTo(x+27.9,y-25+u*13);c.lineTo(x+31,y-32+u*13);c.lineTo(x+34.1,y-25+u*13);c.fill();c.globalAlpha=1}});return true}
  /* 肚子前捧著下一顆珠子，跟身體一起彈 */
  const held=(c,x,y,sq,t,f)=>{c.imageSmoothingQuality='medium';sq2(c,x,y,sq,t,f);c.imageSmoothingQuality='low'};
  /* 小龍：圓臉寶寶龍，正面張嘴等珠子滾進來；只有嘴巴開合 5 格，每關共用 */
  const DRG=[`vec3 q=vec3(abs(p.x),p.yz);float o=.10+A*.17;float s=el(p-vec3(0.,.10,.0),vec3(.62,.54,.50));s=sm(s,el(q-vec3(.26,-.18,.12),vec3(.40,.30+A*.05,.38)),.16);s=sm(s,el(p-vec3(0.,-.30-A*.14,.10),vec3(.44,.24,.34)),.12);
      s=sm(s,el(q-vec3(.10,-.02,.50),vec3(.15,.11,.13)),.10);s=sx(s,-(length(q-vec3(.09,.0,.64))-.030),.02);
      s=sx(s,-el(p-vec3(0.,-.30-A*.07,.48),vec3(.34,o,.40)),.05);vec2 d=vec2(s,1.);
      d=U(d,vec2(el(p-vec3(0.,-.36-A*.20,.24),vec3(.20,.07,.18)),6.));d=U(d,vec2(el(q-vec3(.20,-.30-A*.07+o*.80,.41),vec3(.045,.065,.045)),5.));
      d=U(d,vec2(sm(cap(q,vec3(.26,.52,-.02),vec3(.36,.80,-.04),.085,.065),cap(q,vec3(.33,.68,-.03),vec3(.49,.74,-.02),.06,.045),.04),4.));
      float m0=9.;for(int i=0;i<5;i++){float f=float(i),a=.95-f*.48;m0=sm(m0,length(q-vec3(cos(a)*.66,sin(a)*.58+.02,-.20))-(.19-.012*f),.05);}m0=sm(m0,length(p-vec3(0.,.62,-.05))-.14,.05);d=U(d,vec2(m0,7.));return d;`,
     `if(id<1.5){vec3 q=vec3(abs(p.x),p.yz);m.al=mix(vec3(.96,.34,.30),vec3(1.,.52,.42),S(-.3,.6,p.y));float mz=length((vec2(q.x,p.y)-vec2(0.,-.24-A*.06))/vec2(.50,.34+A*.05));float mu=S(1.04,.96,mz)*S(.05,.2,p.z);/* 額頭小鱗片 */vec2 sc=p.xy*vec2(9.,8.);sc.x+=mod(floor(sc.y),2.)*.5;vec2 sf=fract(sc)-vec2(.5,.95);float sd=length(sf*vec2(1.,.9));m.al*=1.-.24*S(.10,.0,abs(sd-.62))*S(-.05,.25,p.y);m.al=mix(m.al,vec3(1.,.72,.50),S(.45,.0,sd-.25)*.16*S(-.05,.25,p.y));m.al*=.92+.16*fb(p*8.);m.al=mix(m.al,vec3(1.,.93,.80),mu);m.em=.32*mu;m.al=mix(m.al,m.al*vec3(.80,.52,.52),S(.5,.0,n.z)*.5);n+=(vec3(ns(p*32.),ns(p*32.+4.),0.)-.5)*.09;
      float in0=el(p-vec3(0.,-.30-A*.07,.48),vec3(.34,.10+A*.17,.40));m.al=mix(m.al,vec3(.48,.10,.16),S(.012,-.006,in0));m.em*=1.-S(.012,-.006,in0);m.ro=.25;m.ss=.4;}else if(id<4.5){m.al=mix(vec3(1.,.68,.22),vec3(1.,.90,.50),S(.5,.85,p.y));m.al*=1.-.20*S(.5,1.,sin(p.y*70.));m.ro=.2;m.ss=.4;}else if(id<5.5){m.al=vec3(1.);m.ro=.2;}else if(id<6.5){m.al=vec3(1.,.50,.58);m.ro=.3;m.ss=.4;}else{m.al=mix(vec3(1.,.70,.28),vec3(1.,.90,.55),S(-.5,.6,p.y));float ma=atan(p.y,p.x);m.al*=1.-.17*S(.45,1.,sin(ma*42.+length(p.xy)*16.));m.ro=.42;m.ss=.55;}`];
  const NJ=5,DR=()=>SOLID.strip('zdrg',DRG[0],DRG[1],NJ,288,Object.assign({ext:1.0,u:i=>({A:i/(NJ-1)})},o1));
  function dragon(c,x,y,a,dang,t,o){if(!SOLID.on())return false;const s=DR();if(!one(s))return false;const E=43;let X=x+Math.cos(a)*12,Y=y+Math.sin(a)*12;/* 終點離蟾蜍太近時往外挪，兩隻才不會疊在一起 */const ox=X-o[0],oy=Y-o[1],od=Math.hypot(ox,oy)||1;if(od<86){X=o[0]+ox/od*86;Y=o[1]+oy/od*86}X=clamp(X,E-8,408-E);Y=clamp(Y,E-4,BGH+4-E);
    SOLID.shadow(c,X+3,Y+9,52,48,.55);if(dang>0)SOLID.add(c,()=>BAKE.glow(c,X,Y,56+dang*16,'#ffb04a',dang*(.5+.2*Math.sin(t*8))));
    const f=clamp(.22+dang*.65+Math.sin(t*2.4)*.16,0,1)*(NJ-1),i=s.done<s.n?0:Math.round(f),hop=Math.abs(Math.sin(t*(2.2+dang*4)))*(1+dang*2.4);
    c.drawImage(s.im[i],X-E,Y-E-hop,E*2,E*2);const lx=-Math.cos(a),ly=-Math.sin(a),sh=blink(t,1.6);[-1,1].forEach(k=>{const ex=X+k*13.6,ey=Y-hop-12;if(!sh){c.fillStyle='#fff';c.beginPath();c.ellipse(ex,ey,7.7,8.4,0,0,7);c.fill()}pupil(c,ex,ey,9,lx,ly,sh,'#3a1c28');c.fillStyle='#ff7f96a0';c.beginPath();c.ellipse(X+k*21.5,Y-hop-1,4.4,3,0,0,7);c.fill()});return true}
  /* 場地：叢林神殿石板，軌道是挖進去的石槽（逐點算高低差再打光） */
  const TMP=`vec3 slab(vec2 p,out float hh){vec2 q=p/46.;q.x+=mod(floor(q.y),2.)*.5+.13*sin(floor(q.y)*3.);vec2 i=floor(q),f=fract(q);vec2 b=min(f,1.-f);float e=min(b.x,b.y)*46.;float r=h1(dot(i,vec2(3.1,17.7)));hh=S(.5,5.,e)*(.7+.3*r)+.28*fb(vec3(p*.05,r*9.))+.08*ns(vec3(p*.5,1.));return vec3(e,r,0.);}
float fine(vec2 p){return .10*ns(vec3(p*1.5,3.))+.07*ns(vec3(p*3.1,8.));}
float H1(vec2 p){float h;slab(p,h);return h+fine(p);}
vec3 scn(vec2 p){float h;vec3 s=slab(p,h);h+=fine(p);float e=.5;vec2 g=vec2(H1(p+vec2(e,0.))-h,H1(p+vec2(0.,e))-h)/e*.8;vec3 n=normalize(vec3(-g*3.4,1.));float df=max(0.,dot(n,normalize(vec3(-.55,-.65,.62))));
  vec3 c=mix(vec3(.20,.25,.24),vec3(.40,.42,.37),s.y)*(.7+.6*fb(vec3(p*.03,4.)));float ms=S(.50,.70,fb(vec3(p*.022,2.))+.18*S(6.,0.,s.x));c=mix(c,mix(vec3(.10,.26,.12),vec3(.34,.56,.19),.55*ns(vec3(p*.35,2.))+.45*ns(vec3(p*1.7,5.))),ms*.85);c*=mix(.28,1.,S(.0,3.5,s.x));c*=.35+1.05*df;
  /* 樹葉漏光 */float lf=S(.50,.68,fb(vec3(p*.011+3.,7.)));c*=mix(vec3(.62,.78,.80),vec3(1.35,1.28,1.02),lf);
  /* 邊緣的葉影 */vec2 u=(p-vec2(200.,H*.5))/vec2(200.,H*.5);float ed=max(abs(u.x),abs(u.y));for(int i=0;i<26;i++){float f=float(i);float a=h1(f)*TAU;vec2 o=vec2(200.,H*.5)+vec2(cos(a)*(225.+20.*h1(f+3.)),sin(a)*(H*.5+22.*h1(f+5.)));o=clamp(o,vec2(-18.),vec2(418.,H+18.));vec2 w=rot(-a+3.14159+(h1(f+8.)-.5)*1.5)*(p-o);float L0=70.+50.*h1(f+1.),x=w.x/L0;float wd=15.*sin(clamp(x,0.,1.)*3.1416)*(1.-x*.3);float l=S(.4,-.4,abs(w.y)-wd)*step(0.,x)*step(x,1.);vec2 ws=rot(-a+3.14159+(h1(f+8.)-.5)*1.5)*(p-o-vec2(6.,9.));float xs=ws.x/L0;float ls=S(7.,-5.,abs(ws.y)-15.*sin(clamp(xs,0.,1.)*3.1416))*step(0.,xs)*step(xs,1.);c*=1.-.45*ls;vec3 k=mix(vec3(.06,.26,.13),vec3(.22,.55,.22),h1(f+2.))*(.75+.4*S(0.,-6.,w.y))*(1.-.35*S(1.,.3,abs(w.y)))*(.93+.14*ns(vec3(w*vec2(.5,2.6),f)))*(.8+.2*S(.42,.5,abs(fract(x*9.-abs(w.y)*.06)-.5)));c=mix(c,k,l);}
  return c;}`;
  /* 場地＋軌道：照手機原生解析度算，分成小段，每張畫面只做幾毫秒，算完才開始玩。
     形狀只跟 k（六種路線）和高度有關，留最近兩份，重玩或下一輪直接用 */
  const HD=()=>Math.min(3,Math.max(2,window.devicePixelRatio||1)),TKS=[];let JB=null,okAll=false,covA=0,covT=0;
  const SCN=()=>SOLID.LIB+`uniform float H;uniform vec4 B0;${TMP}
void main(){vec2 p=vec2((v.x*.5+.5)*400.,B0.x+(.5-v.y*.5)*B0.y);vec3 c=scn(p);c=c/(1.+c*.12)*1.08;c+=(h1(dot(p,vec2(1.3,7.1)))-.5)*.012;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
  function* build(Z,H,ky){const q=HD(),W=Math.round(400*q),h=Math.round(H*q),o=BAKE.can(W,h),x=o.getContext('2d');
    const bh=Math.round(100*q);for(let y=0;y<h;y+=bh){const n=Math.min(bh,h-y),im=BAKE.run('zscn',SCN,W,n,{H,B0:[y/q,n/q,0,0]});if(!im)return null;x.drawImage(im,0,y);yield}
    /* 先用 1 單位的粗格記下最近的是軌道哪一點，細的距離每個像素再算 */
    const L=Math.floor(Z.tot),PX_=new Float32Array(L+1),PY_=new Float32Array(L+1);for(let i=0;i<=L;i++){const p=Z.at(i);PX_[i]=p[0];PY_[i]=p[1]}
    const GW=402,GH=Math.ceil(H)+2,NI=new Int16Array(GW*GH).fill(-1),ND=new Float32Array(GW*GH).fill(24*24);
    for(let i=0;i<=L;i++){const a=PX_[i],b=PY_[i],x0=Math.max(0,Math.ceil(a-24)),x1=Math.min(GW-1,Math.floor(a+24)),y0=Math.max(0,Math.ceil(b-24)),y1=Math.min(GH-1,Math.floor(b+24));for(let v=y0;v<=y1;v++){const dy=(v-b)*(v-b);for(let u=x0,j=v*GW+x0;u<=x1;u++,j++){const d=(u-a)*(u-a)+dy;if(d<ND[j]){ND[j]=d;NI[j]=i}}}if(i%600===599)yield}
    yield;
    const sm=(p,q2,v)=>{v=(v-p)/(q2-p);v=v<0?0:v>1?1:v;return v*v*(3-2*v)};let bd,bs,bx,by,bl;
    const near=(i,X,Y)=>{for(let k=i>0?i-1:0;k<=i&&k<L;k++){const ax=PX_[k],ay=PY_[k],ex=PX_[k+1]-ax,ey=PY_[k+1]-ay;let t=((X-ax)*ex+(Y-ay)*ey)/(ex*ex+ey*ey||1);t=t<0?0:t>1?1:t;const dx=X-ax-ex*t,dy=Y-ay-ey*t,d=dx*dx+dy*dy;if(d<bd){bd=d;bs=k+t;bx=dx;by=dy;bl=ex*dy-ey*dx}}};
    /* 平滑雜訊表：石頭、木頭的細紋 */const NZ=new Float32Array(4096);let sd=12345;for(let i=0;i<4096;i++){sd=(sd*16807)%2147483647;NZ[i]=sd/2147483647}
    const ns=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,r=(u,v)=>NZ[(u*57+v*131)&4095],u=f*f*(3-2*f),v=g*g*(3-2*g);return(r(i,j)*(1-u)+r(i+1,j)*u)*(1-v)+(r(i,j+1)*(1-u)+r(i+1,j+1)*u)*v};
    const RB=32,tc=BAKE.can(W,RB),tx=tc.getContext('2d',{willReadFrequently:true});let T0=performance.now();
    for(let y=0;y<h;y+=RB){const im=tx.createImageData(W,RB),a=im.data;
      for(let r=0;r<RB&&y+r<h;r++){const Y=(y+r+.5)/q,gy=Math.floor(Y);for(let u=0,j=r*W*4;u<W;u++,j+=4){const X=(u+.5)/q,gx=Math.floor(X),n0=NI[gy*GW+gx],n1=NI[(gy+1)*GW+gx+1];if(n0<0&&n1<0)continue;bd=1e9;if(n0>=0)near(n0,X,Y);if(n1>=0&&n1!==n0)near(n1,X,Y);const d=Math.sqrt(bd);if(d>22)continue;const nx0=bx/(d||1),ny0=by/(d||1);
        if(d>18.75){/* 石槽外的影子 */a[j+3]=255*.62*(1-sm(18.6,22,d))*(nx0+ny0>-.5?1:.4);continue}
        const lat=bl<0?-d:d,sg=bs/24,id=Math.floor(sg),jd=Math.min(sg-id,1-sg+id)*24,tone=.90+.18*((id*37%11)/11);let dh,br,R,G,B,sp,gw;
        if(d>13){/* 圓邊：砂岩，中間一道金線 */const k=(d-15.8)/2.8;dh=-k*1.2;br=1;const g=ns(bs*.9,lat*.9+40)*.6+ns(bs*2.3,lat*2.3)*.4;R=222;G=184;B=118;br*=.80+.36*g;const gl=1-sm(.35,.75,Math.abs(d-15.9));R+=(255-R)*gl;G+=(214-G)*gl;B+=(96-B)*gl;dh+=gl*(d-15.9)*1.6;sp=.30+.5*gl}
        else{/* 木槽：順著軌道的木紋 */const k=d/13;dh=k*k*1.05;const w=ns(bs*.05+id*3.7,lat*.55+id*9)*5+lat*.9,g=.5+.5*Math.sin(w*2.6),f=ns(bs*.22+id*5,lat*3.4);br=(.64+.30*k)*(.78+.20*g+.26*f);R=164;G=120;B=74;sp=.08}
        /* 接縫：深線＋旁邊一點亮邊 */const jn=sm(.15,.75,jd);br*=.42+.58*jn;br*=1+.18*(1-sm(.8,1.7,jd))*jn;br*=.62+.38*sm(.0,1.1,Math.abs(d-13));
        const vx=-dh*nx0,vy=-dh*ny0,nn=1/Math.sqrt(vx*vx+vy*vy+1),lt=Math.max(0,(vx*-.55+vy*-.65+.62)*nn),hs=Math.pow(Math.max(0,(vx*-.32+vy*-.38+.87)*nn),26)*sp*220*jn,m=(.36+.92*lt)*br*tone;
        a[j]=R*m+hs;a[j+1]=G*m+hs*.92;a[j+2]=B*m+hs*.7;a[j+3]=255*(1-sm(18.15,18.75,d))}}
      tx.clearRect(0,0,W,RB);tx.putImageData(im,0,0);x.drawImage(tc,0,y);if(performance.now()-T0>7){yield;T0=performance.now()}}
    /* 起點的洞 */const [hx,hy]=Z.at(0);x.scale(q,q);const gg=x.createRadialGradient(hx,hy,3,hx,hy,20);[[0,'#050304'],[.72,'#0a0605'],[.76,'#4a3216'],[.82,'#a87c3c'],[.89,'#f4d088'],[.95,'#b88844'],[1,'#7a562400']].forEach(k=>gg.addColorStop(...k));x.fillStyle=gg;x.beginPath();x.arc(hx,hy,20,0,7);x.fill();return{ky,k:ky.split('|')[0],o}}
  const PRE=()=>[SEAT(),BODY(),EYE(),DR()];
  /* 每張畫面做一點。回傳場地圖；undefined＝還在準備，null＝這支手機算不出來 */
  function warm(Z,H,k){if(!AT)atlas();const ky=k+'|'+H;let hit=TKS.find(q=>q.ky===ky);const pre=PRE().find(s=>s.done<s.n);
    if(!hit&&(!JB||JB.ky!==ky))JB={ky,g:build(Z,H,ky)};
    if(pre)pre.step();else if(!hit){const t0=performance.now();do{const r=JB.g.next();if(r.done){hit=r.value||{ky,k:k+'',o:null};TKS.push(hit);if(TKS.length>2)TKS.shift();JB=null;break}}while(performance.now()-t0<4)}
    const old=hit||TKS.find(q=>q.k===k+'');okAll=!pre&&!!old;return okAll?old.o:undefined}
  const ready=()=>okAll;
  const bakeAll=()=>{atlas();PRE().forEach(s=>{while(s.step());})};
  /* 準備中的底色，好了就淡出 */
  function cover(c,H,on){const t=performance.now();if(on)covA=1;else if(covA>0)covA=Math.max(0,covA-Math.min(60,t-covT)/280);covT=t;if(covA<=0)return;const g=c.globalAlpha;c.globalAlpha=covA;c.fillStyle='#12241c';c.fillRect(0,0,400,H);c.globalAlpha=g}
  return{ball,frog,dragon,COL,shadow:shade1,warm,ready,cover,bakeAll,held}})();

/* ---------- 泡泡煉晶：封著元素的玻璃球 ---------- */
const BUB=(()=>{
  const INN=[/* 火 */`w.y-=t/TAU*2.;float f=fb(vec3(w.x*2.4,w.y*1.6,w.z*2.4));e=S(.42,.80,f+.35*(.2-q.y)-dot(q.xz,q.xz)*.5);`,/* 氣泡 */`e=.12*fb(w*2.);for(int j=0;j<5;j++){float g=float(j);vec3 o=vec3(sin(g*2.4)*.45,mod(g*.37+t/TAU,1.)*1.5-.75,cos(g*3.1)*.4);e+=S(.13+.03*g*.5,.05,length(q-o))*.9;}`,/* 星核 */`float a=atan(q.y,q.x)+t*.2*0.;float r=length(q);e=S(.65,.0,r)*.7+S(.05,.0,abs(q.x*q.y)*4.)*S(.8,.1,r)*.9+S(.05,.0,abs(q.z)*2.)*0.;`,/* 旋葉 */`float a=atan(q.z,q.x)+q.y*3.6+t;e=S(.35,.95,sin(a*2.))*S(.85,.35,length(q))*.95;`,/* 星雲 */`q.xz=rot(t)*q.xz;float a=atan(q.z,q.x)-length(q.xz)*4.5;e=S(.2,1.,sin(a*2.))*S(.24,.0,abs(q.y+.25*q.x))*S(.95,.1,length(q))*1.6+step(.988,hs(floor(q*9.)))*.8;`,/* 閃電 */`float b=q.x+.30*sin(q.y*5.+t)+.14*sin(q.y*13.-t*2.);e=S(.11,.0,abs(b)+abs(q.z)*.25)*1.2+S(.09,.0,abs(q.x-.35+.25*sin(q.y*6.-t*2.))+abs(q.z-.2)*.4)*.7;`];
  const SRC=k=>()=>SOLID.LIB+`void main(){vec2 p=v*1.05;float r=dot(p,p);if(r>1.){gl_FragColor=vec4(0.);return;}vec3 n=vec3(p,sqrt(1.-r)),rd=refract(vec3(0.,0.,-1.),n,.75);float L1=-2.*dot(n,rd);vec3 ac=vec3(0.);float al=0.;
  for(int i=0;i<14;i++){vec3 q=n+rd*L1*(float(i)+.5)/14.;vec3 w=q;float e=0.;${INN[k%6]}ac+=mix(C,vec3(1.),clamp(e*.55,0.,.8))*e*.19;}
  vec3 K=pow(C,vec3(1.7));vec3 col=K*(.30+.45*(1.-r))+ac*mix(vec3(1.),K,.35)*1.2;col+=K*1.5*S(.35,1.,sqrt(r))*S(.2,-.9,dot(p,vec2(-.5,.86)));
  float fr=pow(1.-n.z,2.6);col=mix(col,C*.55+vec3(.18,.22,.32),fr*.55);col*=mix(.50,1.,S(1.,.84,r));vec3 h=reflect(vec3(0.,0.,-1.),n);
  float wn=S(.915,.935,dot(h,normalize(vec3(-.55,.70,.45))));wn*=1.-.8*S(.03,.0,abs(h.x+.55))*0.;col+=wn*.92;col+=vec3(.55)*S(.982,.99,dot(h,normalize(vec3(.70,-.60,.40))));
  col+=(.5+.5*cos(TAU*(n.z*1.3+vec3(0.,.33,.67))))*fr*.16;gl_FragColor=vec4(clamp(col,0.,1.),1.)*S(1.,.96,r);}`;
  const F=16,AT={},S=(k,col)=>AT[k+col]||(AT[k+col]=BAKE.strip(F,96,(i,s)=>BAKE.run('bub'+k%6,SRC(k),s,s,{C:BAKE.rgb(col),t:i/F*Math.PI*2})));
  function ball(c,x,y,R,k,col,bomb){if(!SOLID.on())return false;const s=SOLID.need(S(k,col));if(!s.at(0))return false;const E=R*1.03,t=performance.now()/1000;s.draw(c,(t*.38+x*.004+y*.007)*F,x-E,y-E,E*2,E*2);
    if(bomb){SOLID.add(c,()=>{BAKE.glow(c,x,y,R*(1.9+.3*Math.sin(t*9)),'#ff9a3a',.8);BAKE.flare(c,x,y,R*1.7,'#ffd166',.9,t)});c.save();c.translate(x,y);c.rotate(t*2);c.strokeStyle='#fff2c0';c.lineWidth=2.2;for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,R+2.5,i*1.571+.2,i*1.571+1.1);c.stroke()}c.restore()}return true}
  /* 煉金室：石拱、藥架、兩側燭光 */
  const LAB=`float bot(vec2 p,float w,float h){vec2 q=vec2(abs(p.x),p.y);float b=length(vec2(q.x,max(abs(q.y+h*.35)-h*.18,0.)))-w;float nk=max(q.x-w*.32,abs(q.y-h*.10)-h*.32);return min(b,nk);}
vec3 brk(vec2 p,out float hh){vec2 q=p/vec2(52.,26.);q.x+=mod(floor(q.y),2.)*.5;vec2 i=floor(q),f=fract(q),b=min(f,1.-f)*vec2(52.,26.);float e=min(b.x,b.y),r=h1(dot(i,vec2(5.3,11.9)));hh=S(.5,5.,e)*(.7+.35*r)+.35*fb(vec3(p*.06,r*7.));return vec3(e,r,0.);}
vec3 scn(vec2 p){float h,h2_;vec3 s=brk(p,h);float hx,hy;brk(p+vec2(1.,0.),hx);brk(p+vec2(0.,1.),hy);vec3 n=normalize(vec3(-(hx-h)*3.,-(hy-h)*3.,1.));vec3 L1=normalize(vec3(28.-p.x,H*.42-p.y,90.)),L2=normalize(vec3(372.-p.x,H*.42-p.y,90.));float d1=length(p-vec2(28.,H*.42)),d2=length(p-vec2(372.,H*.42));
  vec3 al=mix(vec3(.17,.20,.34),vec3(.27,.29,.44),s.y)*mix(.35,1.,S(0.,3.,s.x));vec3 c=al*(.42+.30*n.z);c+=al*vec3(1.,.56,.24)*2.6*(max(0.,dot(n,L1))*exp(-d1*.011)+max(0.,dot(n,L2))*exp(-d2*.011));
  /* 中間的拱窗：深藍夜光 */vec2 q=p-vec2(200.,H*.40);float ar=q.y<0.?length(q*vec2(1.,.92))-128.:abs(q.x)-128.;if(ar<14.&&p.y<H*.80){if(ar>0.){float e=ar/14.;c=mix(vec3(.62,.60,.72),vec3(.20,.20,.32),e)*(.55+.45*S(-1.,1.,dot(normalize(q),vec2(-.5,-.8))))*(.85+.3*fb(vec3(p*.08,3.)));}else{float k=p.y/(H*.8);c=mix(vec3(.035,.05,.17),vec3(.10,.17,.40),S(0.,.75,k));c=mix(c,vec3(.42,.30,.50),S(.62,1.02,k)*.8);
    c+=vec3(.16,.22,.42)*pow(fb(vec3(p.x*.009+p.y*.004,p.y*.02,2.)),2.)*1.1;vec2 sg=floor(p*.5);float sr=h1(dot(sg,vec2(1.7,9.1)));c+=step(.985,sr)*S(1.1,.2,length(fract(p*.5)-.5)*2.4)*(.3+.7*h1(sr*9.))*(1.-k*.7);
    vec2 mp=p-vec2(262.,H*.50);float ml=length(mp);float cr=S(25.,23.5,ml)*(.86-.25*fb(vec3(mp*.13,4.)));c+=vec3(.55,.62,.85)*exp(-ml*.022)*.42;c=mix(c,vec3(1.,.97,.86)*cr,S(25.,23.5,ml));
    /* 遠山與尖塔 */float m1=H*.70-22.*fb(vec3(p.x*.022,1.,1.))+8.;c=mix(c,vec3(.15,.15,.33),S(-1.,1.,p.y-m1));float tw=1e3;for(int i=0;i<7;i++){float f=float(i),x0=92.+f*36.+9.*h1(f*3.),w=7.+6.*h1(f+5.),top=H*(.655+.075*h1(f+1.));float X=abs(p.x-x0);float b=max(X-w,top-p.y);float rf=max(X*1.9-(p.y-top+w*2.2)*.9,p.y-top-1.);rf=max(X-(w+3.)*clamp((p.y-top+w*2.6)/(w*2.6),0.,1.),max(p.y-top,top-w*2.6-p.y));tw=min(tw,min(b,rf));
      vec2 wn=vec2(p.x-x0,mod(p.y-top-8.,15.)-5.);float lit=S(1.,-.5,max(abs(wn.x)-1.8,abs(wn.y)-2.8))*step(top+4.,p.y)*step(.35,h1(f*7.+floor((p.y-top-8.)/15.)));tw=min(tw,1e3);c+=vec3(1.5,.95,.4)*lit*.0;if(b<0.&&lit>.0)k=2.+lit;}
    c=mix(c,vec3(.055,.06,.16),S(.8,-.8,tw)*.95);if(k>2.)c+=vec3(1.3,.8,.30)*(k-2.)*.8;
    /* 鉛條窗格 */float lx=min(abs(q.x+43.),abs(q.x-43.)),ly=abs(mod(q.y,78.)-39.);float ld=min(lx,ly);c*=mix(.45,1.,S(0.,7.,ld));c=mix(c,vec3(.10,.10,.16)+.22*S(1.6,.2,abs(ld-.6)),S(2.6,1.7,ld));c*=mix(.4,1.,S(0.,-22.,ar));}}
  /* 窗台 */if(abs(p.x-200.)<152.&&p.y>H*.80&&p.y<H*.80+11.)c=mix(vec3(.60,.58,.70),vec3(.18,.18,.28),(p.y-H*.80)/11.)*(.8+.3*fb(vec3(p*.09,1.)));if(abs(p.x-200.)<152.&&p.y>=H*.80+11.)c*=mix(.4,1.,S(0.,16.,p.y-H*.80-11.));
  /* 藥架 */for(int j=0;j<2;j++){float yy=H*(.66+.17*float(j));if(p.y>yy-3.&&p.y<yy+7.&&ar>14.*step(p.y,H*.8)-20.*step(H*.8,p.y)){float g=wood(vec2(p.x*.02,p.y*.12));c=mix(vec3(.26,.13,.07),vec3(.56,.32,.16),g)*(1.3-.9*S(yy-3.,yy+7.,p.y));}
    for(int i=0;i<10;i++){float f=float(i)+float(j)*10.;vec2 o=vec2(22.+float(i)*39.5+6.*h1(f),yy-3.);if(p.y<H*.8&&abs(o.x-200.)<150.)continue;float w=8.+5.*h1(f+2.),hh=26.+16.*h1(f+7.);vec2 z=vec2(p.x-o.x,-(p.y-o.y+hh*.53+w*.35));float b=bot(z,w,hh);vec3 k=.5+.5*cos(TAU*(h1(f+4.)+vec3(0.,.33,.67)));if(b<1.){float in0=S(1.,-1.,b);vec3 g=k*(.18+.65*S(hh*.0,-hh*.45,z.y))+.10;g+=S(.35,.10,abs(z.x/w+.45))*S(-hh*.75,0.,z.y)*.35;g*=.7+.4*S(w,-w,z.x);c=mix(c,g,in0*.92);}c+=k*.12*exp(-max(b,0.)*.10);}}
  /* 地面 */if(p.y>H*.905){float g=wood(vec2(p.x*.013,p.y*.05));c=mix(vec3(.12,.07,.09),vec3(.34,.20,.16),g)*(.55+.6*exp(-abs(p.x-200.)*.006));c*=mix(1.6,1.,S(H*.905,H*.913,p.y));}
  c*=1.-.35*S(120.,0.,p.y);c+=vec3(1.,.55,.20)*(exp(-d1*.05)+exp(-d2*.05))*.8;c+=vec3(1.,.92,.62)*(exp(-d1*.22)+exp(-d2*.22));return c;}`;
  const bg=(c,y,H)=>{const s=SOLID.on()&&SOLID.scene('lab',H,LAB);if(!s)return false;c.drawImage(s,0,y,400,H);return true};
  /* 砲台：黃銅底座＋會轉的砲管 */
  const GUN=[`vec3 q=p;float s=max(length(vec2(length(p.xz)-.0,0.))-.24,abs(p.y-.42)-.42)-.02;vec2 d=vec2(max(s,-(length(p.xz)-.165)),5.);d=U(d,vec2(length(vec2(length(p.xz)-.25,p.y-.84))-.055,5.));d=U(d,vec2(length(vec2(length(p.xz)-.25,p.y-.50))-.040,4.));d=U(d,vec2(length(vec2(length(p.xz)-.26,p.y-.20))-.05,5.));d=U(d,vec2(length(p)-.36,4.));return d;`,`m.al=id>4.5?vec3(1.,.72,.30):vec3(.32,.38,.62);m.me=1.;m.ro=id>4.5?.22:.3;m.al*=.85+.2*ns(p*9.);`],
        BASE=[`float a=atan(p.y,p.x);vec2 d=vec2(max(disc(p,.92,.20,.06),-(disc(p,.52,.4,.03))),4.);float g=length(p.xy)-.90-.07*S(-.3,.3,cos(a*16.));d=U(d,vec2(max(g*.8,abs(p.z+.05)-.12)-.01,5.));d=U(d,vec2(length(vec2(length(p.xy)-.56,p.z-.20))-.06,5.));float b=(fract(a/TAU*8.)-.5)*TAU/8.;vec2 r=vec2(cos(b),sin(b))*length(p.xy);d=U(d,vec2(length(vec3(r-vec2(.74,0.),p.z-.20))-.055,6.));return d;`,`m.al=id<4.5?vec3(.26,.30,.50):id<5.5?vec3(1.,.70,.28):vec3(1.,.90,.62);m.me=1.;m.ro=id<4.5?.35:.22;m.al*=.8+.3*fb(p*5.);`];
  function gun(c,x,y,ang,kick,glow){if(!SOLID.on())return false;const b=SOLID.strip('bubbase',BASE[0],BASE[1],1,200,{light:'lab',ext:1.05,k:.7}).at(0),g=SOLID.strip('bubgun',GUN[0],GUN[1],1,200,{light:'lab',ext:1.05,k:.8}).at(0);if(!b||!g)return false;
    SOLID.shadow(c,x,y+26,60,22,.6);c.save();c.beginPath();c.rect(x-70,y-90,140,136);c.clip();c.save();c.translate(x,y+8);c.scale(1,.62);c.rotate(ang*.8);c.drawImage(b,-50,-50,100,100);c.restore();c.restore();
    c.save();c.translate(x,y);c.rotate(ang+Math.PI/2);c.translate(0,kick*9);c.drawImage(g,-53,-53,106,106);c.restore();SOLID.add(c,()=>BAKE.glow(c,x,y,46,glow,.5));return true}
  return{ball,bg,gun,S}})();

/* ---------- 跳珠獨星：貓眼玻璃彈珠＋木雕棋盤 ---------- */
const MRB=(()=>{
  const SRC=()=>SOLID.LIB+`uniform vec3 CB;void main(){vec2 p=v*1.05;float r=dot(p,p);if(r>1.){gl_FragColor=vec4(0.);return;}vec3 n=vec3(p,sqrt(1.-r)),rd=refract(vec3(0.,0.,-1.),n,.70);float L1=-2.*dot(n,rd);vec3 ac=vec3(0.);float al=0.;
  for(int i=0;i<18;i++){vec3 q=n+rd*L1*(float(i)+.5)/18.;q.yz=rot(.5)*q.yz;q.xz=rot(t)*q.xz;q.xy=rot(.35)*q.xy;float tw=q.y*2.3;q.xz=rot(tw)*q.xz;float rr=length(q.xz);
    float a=S(.13,.05,abs(q.z))*S(.62,.42,abs(q.x))*S(.92,.70,abs(q.y));float b=S(.10,.04,abs(q.x))*S(.50,.34,abs(q.z))*S(.88,.66,abs(q.y));vec3 k=mix(C,vec3(1.),S(.10,.0,abs(abs(q.x)-.36))*.6);float o=max(a,b)*.55;ac+=(1.-al)*o*mix(k,CB,b*(1.-a))*(.65+.5*q.y);al+=(1.-al)*o;}
  vec3 gl=mix(vec3(.60,.74,.80),C,.42);vec3 col=gl*(.22+.35*(1.-r))*(1.-al*.8)+ac*1.25;col+=gl*1.2*S(.30,1.,sqrt(r))*S(.15,-.95,dot(p,vec2(-.5,.86)));float fr=pow(1.-n.z,2.8);col=mix(col,gl*.6+.18,fr*.55);col*=mix(.5,1.,S(1.,.85,r));
  vec3 h=reflect(vec3(0.,0.,-1.),n);float w=S(.91,.93,dot(h,normalize(vec3(-.52,.72,.46))));vec2 g=vec2(dot(h,normalize(vec3(.8,.6,0.))),0.);w*=1.-.85*S(.035,.015,abs(g.x));col+=w*vec3(1.,.96,.88);col+=vec3(1.,.8,.5)*.45*S(.975,.988,dot(h,normalize(vec3(.66,-.6,.45))));gl_FragColor=vec4(clamp(col,0.,1.),1.)*S(1.,.96,r);}`;
  const COL=['#ff4fa4','#18a8f0','#ffb81e','#3cc85a','#8f5cf6','#ff7a24'],CB=['#ffffff','#e8fbff','#ff6a2a','#fff27a','#ffd0ff','#fff0c0'];const F=16,AT={},S=k=>AT[k]||(AT[k]=BAKE.strip(F,120,(i,s)=>BAKE.run('mrb',SRC,s,s,{C:BAKE.rgb(COL[k]),CB:BAKE.rgb(CB[k]),t:i/F*Math.PI*2})));
  function ball(c,x,y,R,k,lift,roll){if(!SOLID.on())return false;const s=SOLID.need(S(k));if(!s.at(0))return false;const E=R*1.04;SOLID.shadow(c,x+R*.12+lift*.35,y+R*.62+lift*1.05,R*(1.02+lift*.012),R*(.62+lift*.006),.62-Math.min(.25,lift*.012));SOLID.add(c,()=>BAKE.glow(c,x+R*.30+lift*.3,y+R*.80+lift,R*.62,COL[k],.55));s.draw(c,(roll+k*.17+1)*F,x-E,y-E-lift,E*2,E*2);return true}
  /* 棋盤：整塊木頭車出來的圓盤，洞是真的凹下去 */
  const BRD=`uniform float R0,Q,BR;uniform vec4 M0,M1;float bit(float w,float i){return mod(floor(w/pow(2.,i)),2.);}
float hole(vec2 i){if(i.x<0.||i.y<0.||i.x>6.||i.y>6.)return 0.;float w=i.y<1.?M0.x:i.y<2.?M0.y:i.y<3.?M0.z:i.y<4.?M0.w:i.y<5.?M1.x:i.y<6.?M1.y:M1.z;return bit(w+.5,i.x);}
float ln(vec2 u){u=pow(abs(u)+.001,vec2(3.4));return pow(u.x+u.y,.2941);}
float hg(vec2 p){vec2 u=p-vec2(200.,H*.5);float r=ln(u);float h=S(R0,R0-7.,r)*7.;h-=3.4*S(4.5,0.,abs(r-R0*.935));h-=2.*S(2.2,0.,abs(r-R0*.972));vec2 g=u/Q+3.5;vec2 i=floor(g);if(hole(i)>.5){float d=length(fract(g)-.5)*Q,rr=Q*.37;h-=S(rr+2.4,rr-1.,d)*2.+max(0.,rr*rr-d*d)/rr*.72;h+=1.1*S(3.,0.,abs(d-rr-2.2));}return h;}
vec3 scn(vec2 p){float y=p.y/H;/* 桌面 */vec2 tb=vec2(p.y*.0085+floor(p.x/66.7)*3.7,p.x*.05);float g=wood(tb);vec3 c=mix(vec3(.13,.065,.04),vec3(.33,.18,.095),g);float jn=abs(fract(p.x/66.7)-.5);c*=mix(1.,.35,S(.485,.5,jn));vec2 u=p-vec2(200.,H*.5);float lp=exp(-dot(u-vec2(-50.,-90.),u-vec2(-50.,-90.))/62000.);c*=.42+1.05*lp;float r=ln(u);float sd=ln(u-vec2(9.,15.));c*=mix(.25,1.,S(R0-6.,R0+26.,sd));
  vec3 bk=c;if(r<R0+1.){float e=.8,h=hg(p);vec3 n=normalize(vec3(-(hg(p+vec2(e,0.))-h)/e,-(hg(p+vec2(0.,e))-h)/e,1.));vec3 L0=normalize(vec3(-.50,-.62,.72));float df=max(0.,dot(n,L0));vec2 wp=vec2(u.x*.013+.3*sin(u.y*.02),u.y*.030);float w=wood(wp+BR*4.);vec3 a=mix(mix(vec3(.42,.20,.09),vec3(.80,.50,.25),w),mix(vec3(.50,.32,.12),vec3(.92,.70,.34),w),BR);
    vec2 q=u/Q+3.5;vec2 i=floor(q);float in0=0.;if(hole(i)>.5){float d=length(fract(q)-.5)*Q;in0=S(Q*.37+1.,Q*.37-2.,d);a*=mix(1.,.52,in0);}
    float ri=S(3.6,1.8,abs(r-R0*.935));vec3 gd=vec3(1.,.74,.32);a=mix(a,gd,ri);
    c=a*(.24+1.02*df)*(.72+.5*lp);float sp=pow(max(0.,dot(n,normalize(L0+vec3(0.,0.,1.)))),mix(38.,16.,ri));c+=sp*mix(vec3(.30,.24,.16),gd*.9,ri)*(1.-in0*.6);
    /* 周圍一圈銅釘 */float an=atan(u.y,u.x)/TAU*28.;vec2 z=vec2((fract(an)-.5)*TAU*R0*.972/28.,r-R0*.972);float dn=length(z);if(dn<3.4){vec2 er=u/r,et=vec2(-er.y,er.x);vec3 m=normalize(vec3(et*z.x+er*z.y,sqrt(max(0.,11.6-dn*dn))));c=gd*(.18+.95*max(0.,dot(m,L0)));c+=.5*pow(max(0.,m.z),20.)*.5;}
   c=mix(c,bk,S(R0-.6,R0+.6,r));}return c;}`;
  function board(c,H,q,hole,brass){if(!SOLID.on())return false;const w=[0,0,0,0,0,0,0];hole.forEach((v,i)=>{if(v)w[(i/7)|0]+=1<<(i%7)});const s=SOLID.scene('peg'+w.join('.')+'|'+(brass?1:0)+'|'+Math.round(q*10),H,BRD,{R0:q*3.96,Q:q,BR:brass?1:0,M0:w.slice(0,4),M1:[w[4],w[5],w[6],0]});if(!s)return false;c.drawImage(s,0,0,400,H);return true}
  return{ball,board,COL,S}})();

/* ---------- 星夜撞球：球會真的滾，號碼跟著轉 ---------- */
const POOL=(()=>{
  const PC=['#ffffff','#ffc81e','#2a5ad8','#e0342a','#7a3ab8','#ff7a1e','#1e9a4a','#8a2a2a','#1a1a22','#ffc81e','#2a5ad8','#e0342a','#7a3ab8','#ff7a1e','#1e9a4a','#8a2a2a'];
  const NM=new Map();const num=i=>{let a=NM.get(i);if(!a){const s=40,cv=BAKE.can(s),x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,s,s);x.fillStyle='#000';x.font=`900 ${i>9?25:30}px -apple-system,system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(i,s/2,s/2+1.5);const d=x.getImageData(0,0,s,s).data;a=new Uint8Array(s*s);for(let k=0;k<a.length;k++)a[k]=d[k*4];NM.set(i,a)}return a};
  const SH=new Map();/* 每種尺寸的受光表 */function lit(n){let L=SH.get(n);if(L)return L;const N=n*n;L={n,nx:new Float32Array(N),ny:new Float32Array(N),nz:new Float32Array(N),d:new Float32Array(N),s:new Float32Array(N),g:new Float32Array(N),a:new Float32Array(N)};const R=n/2-.5;
    for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const u=(x+.5-n/2)/R,v=(y+.5-n/2)/R,r=Math.hypot(u,v);L.a[i]=clamp((1.02-r)*R,0,1);const q=Math.min(r,.999),k=r>.999?.999/r:1,nx=u*k,ny=v*k,nz=Math.sqrt(1-q*q);L.nx[i]=nx;L.ny[i]=ny;L.nz[i]=nz;
      const df=Math.max(0,nx*-.38+ny*-.52+nz*.765);L.d[i]=(.26+.86*df)*(.62+.38*Math.min(1,nz*2.4));/* 反射方向上的長方形吊燈 */const hx=2*nz*nx,hy=2*nz*ny,hz=2*nz*nz-1;const e=(a,b,z)=>{z=clamp((z-a)/(b-a),0,1);return z*z*(3-2*z)};L.s[i]=hz>-.2?.95*e(.30,.24,Math.abs(hx+.42))*e(.17,.11,Math.abs(hy+.58)):0;L.g[i]=e(.45,1,ny)*Math.pow(1-nz,1.2)*.55}
    SH.set(n,L);return L}
  /* 用球的轉向矩陣 M（欄＝球座標軸在畫面上的方向）逐點貼色 */
  function paint(cv,i,M,n){const L=lit(n),x=cv.getContext('2d'),im=x.createImageData(n,n),o=im.data,C=BAKE.rgb(PC[i]||'#ffffff').map(v=>v*255),IV=[250,244,228],T0=i?num(i):null;
    for(let k=0,j=0;k<n*n;k++,j+=4){const a=L.a[k];if(!a)continue;const nx=L.nx[k],ny=L.ny[k],nz=L.nz[k],qx=M[0]*nx+M[1]*ny+M[2]*nz,qy=M[3]*nx+M[4]*ny+M[5]*nz,qz=M[6]*nx+M[7]*ny+M[8]*nz;let r,g,b;const st=i>8?Math.abs(qy)<.56:i>0;if(st){r=C[0];g=C[1];b=C[2]}else{r=IV[0];g=IV[1];b=IV[2]}
      if(i>8){const e=clamp((Math.abs(Math.abs(qy)-.56))*14,0,1);if(e<1){const m=.5+(Math.abs(qy)<.56?.5:-.5)*e;r=IV[0]+(C[0]-IV[0])*m;g=IV[1]+(C[1]-IV[1])*m;b=IV[2]+(C[2]-IV[2])*m}}
      if(i&&(qz>.80||qz<-.80)){const w=clamp((Math.abs(qz)-.865)*26+.5,0,1);if(w>0){const u=(qz>0?qx:-qx)/.52,v=qy/.52;let t=255;const X=(u*.5+.5)*40|0,Y=(v*.5+.5)*40|0;if(X>=0&&Y>=0&&X<40&&Y<40)t=T0[Y*40+X];const z=20+t*.9;r+=(z-r)*w;g+=(z-g)*w;b+=(z-b)*w}}
      else if(!i&&(Math.abs(qx)>.965||Math.abs(qy)>.965||Math.abs(qz)>.965)){r=220;g=50;b=50}
      const d=L.d[k],s=L.s[k]*255,gr=L.g[k];o[j]=Math.min(255,r*d+s+18*gr);o[j+1]=Math.min(255,g*d+s+120*gr);o[j+2]=Math.min(255,b*d+s*.94+70*gr);o[j+3]=a*255}
    x.putImageData(im,0,0)}
  const mul=(M,ux,uy,th)=>{/* 往 (ux,uy) 滾 th：畫面座標的旋轉乘在右邊 */const c=Math.cos(th),s=Math.sin(th),o=new Array(9);for(let r=0;r<3;r++){const a=M[r*3],b=M[r*3+1],z=M[r*3+2],al=a*ux+b*uy;const u2=al*c+z*s,z2=z*c-al*s;o[r*3]=a+(u2-al)*ux;o[r*3+1]=b+(u2-al)*uy;o[r*3+2]=z2}return o};
  const init=i=>{let M=[1,0,0,0,1,0,0,0,1];M=mul(M,Math.cos(i*2.4),Math.sin(i*2.4),.35+(i%4)*.16);return M};
  const ST=new WeakMap(),IC=new Map();
  function ball(c,b,R,rolling){const n=Math.round(R*2*2.4);let s=ST.get(b);if(!s){s={cv:BAKE.can(n),M:b._m||init(b.i),x:b.x,y:b.y,dirty:1};ST.set(b,s)}const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy);if(d>.05){if(d<60){s.M=mul(s.M,dx/d,dy/d,d/R);b._m=s.M}s.x=b.x;s.y=b.y;s.dirty=1}if(s.dirty){paint(s.cv,b.i,s.M,n);s.dirty=0}
    const v=Math.hypot(b.vx||0,b.vy||0);if(v>260){const g=c.globalAlpha;for(let k=3;k>0;k--){c.globalAlpha=g*.13*(4-k)/2;c.drawImage(s.cv,b.x-R-b.vx*k*.006,b.y-R-b.vy*k*.006,R*2,R*2)}c.globalAlpha=g}
    c.drawImage(s.cv,b.x-R,b.y-R,R*2,R*2);return true}
  const shade0=(c,b,R)=>{/* 影子往離吊燈遠的方向偏 */const ux=(b.x-200)/200,uy=(b.y-300)/300;SOLID.shadow(c,b.x+R*.22+ux*R*.45,b.y+R*.34+uy*R*.45,R*1.25,R*1.15,.72)};
  function icon(c,i,x,y,R){const n=Math.round(R*2*2.6),k=i+'|'+n;let a=IC.get(k);if(!a){a=BAKE.can(n);paint(a,i,mul([1,0,0,0,1,0,0,0,1],.6,.8,.12),n);IC.set(k,a)}c.drawImage(a,x-R,y-R,R*2,R*2);return true}
  /* 球桌：絨布、木框、皮袋、吊燈光 */
  const TBL=`uniform vec4 T4;uniform float PQ;float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float pk(vec2 p,out float r0){float d=99.;r0=18.5;for(int i=0;i<6;i++){float f=float(i);float yy=floor(f/2.);float xx=mod(f,2.)*2.-1.;vec2 o=vec2(T4.x+T4.z*.5+xx*(T4.z*.5+(yy==1.?8.:3.)),T4.y+T4.w*.5+(yy-1.)*(T4.w*.5+3.));float r=yy==1.?17.:18.5;float q=length(p-o)-r;if(q<d){d=q;r0=r;}}return d;}
vec3 scn(vec2 p){vec2 ce=T4.xy+T4.zw*.5,u=p-ce;/* 酒館地板 */float bd=floor(p.x/50.);float g=wood(vec2(p.y*.009+bd*2.3,p.x*.045));vec3 c=mix(vec3(.10,.055,.05),vec3(.30,.17,.11),g);c*=mix(1.,.3,S(.47,.5,abs(fract(p.x/50.)-.5)));float d0=rb(u-vec2(6.,16.),T4.zw*.5+27.,22.);c*=mix(.18,1.,S(-10.,34.,d0));c*=.75+.35*exp(-abs(u.x)*.004);
  float dr=rb(u,T4.zw*.5+26.,20.),df=rb(u,T4.zw*.5,3.);vec3 L0=normalize(vec3((ce-vec2(0.,60.)-p)*.0045,1.));float lp=exp(-dot(u*vec2(1.,.62)+vec2(0.,26.),u*vec2(1.,.62)+vec2(0.,26.))/42000.);
  if(dr<0.){/* 木框 */bool vr=abs(u.x)/(T4.z*.5+26.)*1.0>abs(u.y)/(T4.w*.5+26.)&&abs(u.x)>T4.z*.5+2.;vec2 w=vr?vec2(p.y*.011,p.x*.10):vec2(p.x*.011+5.,p.y*.10);float a=wood(w);vec3 k=mix(vec3(.26,.10,.045),vec3(.62,.31,.14),a);float e=-dr,q=S(0.,5.,e)*S(-1.,4.,df-7.);vec2 gd=normalize(vec2(dFx_(dr,u)));k*=.55+.75*q;float ed=S(6.,0.,e);vec2 nn=normalize(u/(T4.zw*.5));float li=dot(normalize(vec2(rb(u+vec2(1.,0.),T4.zw*.5+26.,20.)-dr,rb(u+vec2(0.,1.),T4.zw*.5+26.,20.)-dr)+1e-4),vec2(-.6,-.8));k+=ed*li*vec3(.42,.26,.14);k+=vec3(.55,.38,.22)*S(2.2,.0,abs(df-15.5))*.28*(.5+lp);c=k*(.62+.85*lp);
    /* 珍珠鑽點 */vec2 h=abs(u);vec2 z=vec2(9.);if(h.x>T4.z*.5+8.){float m=fract((u.y/T4.w+.5)*8.+.5)-.5,j=floor((u.y/T4.w+.5)*8.+.5);if(j>.5&&j<7.5&&abs(j-4.)>.5)z=vec2(h.x-T4.z*.5-16.,m*T4.w/8.);}else if(h.y>T4.w*.5+8.){float m=fract((u.x/T4.z+.5)*4.+.5)-.5,j=floor((u.x/T4.z+.5)*4.+.5);if(j>.5&&j<3.5)z=vec2(h.y-T4.w*.5-16.,m*T4.z/4.);}float dm=abs(z.x)+abs(z.y);c=mix(c,vec3(.98,.95,.88)*(.8+.3*sin(z.x*2.+z.y)),S(4.6,3.6,dm));}
  if(df<9.){/* 庫邊 */float w=ns(vec3(p*1.6,1.))*.5+ns(vec3(p.x*3.1,p.y*3.1,2.))*.5;vec3 f=vec3(.045,.40,.255)*(.82+.30*w)*(.86+.22*fb(vec3(p*.02,3.)));f*=.36+1.25*lp;
    if(df>0.){float k=df/9.;vec2 n2=normalize(vec2(rb(u+vec2(1.,0.),T4.zw*.5,3.)-df,rb(u+vec2(0.,1.),T4.zw*.5,3.)-df)+1e-4);f*=mix(.95,1.55,k)*(1.+.35*dot(n2,vec2(-.4,-.8))*-1.);f+=vec3(.10,.22,.16)*S(.8,1.,k)*(.4+lp);}else{f*=mix(.46,1.,S(0.,-11.,df-3.*S(.2,-.4,dot(normalize(u),vec2(.6,.8)))));
      float ln=S(1.1,.3,abs(p.y-(T4.y+T4.w*.76)));f=mix(f,vec3(.75,.90,.80),ln*.32);float sp=min(length(p-vec2(200.,T4.y+T4.w*.3)),length(p-vec2(200.,T4.y+T4.w*.76)));f=mix(f,vec3(.80,.92,.84),S(2.8,2.,sp)*.6);}c=f;}
  float r0,pd=pk(p,r0);if(pd<5.5&&dr<4.){if(pd>0.){float k=pd/5.5;vec3 b=vec3(1.,.72,.32);c=b*(.35+.9*S(1.,.0,abs(k-.5)*2.))*(.7+.6*lp);}else{float k=S(-r0,0.,pd);c=mix(vec3(.008,.008,.012),vec3(.13,.075,.05),k*k*k);c+=vec3(.20,.12,.07)*S(-3.5,-.5,pd)*S(.0,.6,fract(atan(p.y-ce.y,p.x-ce.x)*30.))*.3;}}
  return c;}`.replace('vec2 gd=normalize(vec2(dFx_(dr,u)));','');
  function table(c,H,T,pn){if(!SOLID.on())return false;const s=SOLID.scene('pool'+Math.round(T.y)+'.'+Math.round(T.h),H,TBL,{T4:[T.x,T.y,T.w,T.h]});if(!s)return false;c.drawImage(s,0,0,400,H);return true}
  let CU=null;function cue(c,d){if(!SOLID.on())return false;if(!CU){CU=BAKE.can(920,56);const x=CU.getContext('2d');x.scale(4,4);const seg=(a,b,w0,w1,cs)=>{const g=x.createLinearGradient(0,7-w1,0,7+w1);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));x.fillStyle=g;x.beginPath();x.moveTo(a,7-w0);x.lineTo(b,7-w1);x.lineTo(b,7+w1);x.lineTo(a,7+w0);x.fill()};
      seg(0,3,2,2,['#7ad0ff','#2f7fd0','#1a4a80']);seg(3,9,2,2.1,['#fffaf0','#e8dcc0','#9a8a68']);seg(9,140,2.1,3.7,['#fff0c8','#e8b870','#b87a34','#7a4a18']);seg(140,144,3.7,3.8,['#fff2b8','#d8a03a','#7a5010']);seg(144,196,3.8,4.7,['#a85a3a','#5a1c14','#2a0806']);seg(196,200,4.7,4.8,['#fff2b8','#d8a03a','#7a5010']);seg(200,227,4.8,5.2,['#6a6a7a','#22222c','#08080c']);seg(227,230,5.2,5,['#fff','#c8c8d0','#666']);
      x.strokeStyle='#e8c07066';x.lineWidth=.5;for(let i=0;i<13;i++){x.beginPath();x.moveTo(146+i*4,3);x.lineTo(149+i*4,11);x.moveTo(149+i*4,3);x.lineTo(146+i*4,11);x.stroke()}}
    c.drawImage(CU,d,-7,230,14);return true}
  return{ball,shade:shade0,icon,table,cue,init}})();
