/* ===== 遊戲中精緻畫面（三十六）：立體浮雕 RLF =====
   把原本用畫布畫的平面角色（背包戰鬥、怪物倖存者的魔物與道具）整隻轉成立體：
   吃掉黑色描邊、每個部位各自鼓起來、重新打光、加上毛皮或岩石的細紋。原本的畫法完全不用改。 */
const RLF=(()=>{
  const FS=()=>SOLID.LIB+`uniform sampler2D TX;uniform float R,TY,SD,KP,RF;
float mk(vec4 c){return c.a*S(.05,.13,length(c.rgb-vec3(.102,.063,.125)));}
void main(){vec2 u=vec2(v.x*.5+.5,.5-v.y*.5);vec4 c=texture2D(TX,u);if(c.a<.02){gl_FragColor=vec4(0.);return;}
  float k=mk(c),sw=0.;vec3 sc=vec3(0.);for(int i=0;i<30;i++){float f=float(i)+.5;vec2 o=sqrt(f/30.)*RF*vec2(cos(f*2.39996),sin(f*2.39996));vec4 q=texture2D(TX,u+o);float w=mk(q);sc+=q.rgb*w;sw+=w;}
  float th=S(.6,3.,sw);vec3 b=mix(mix(c.rgb,sc/max(sw,.01),th),c.rgb,k);
  vec2 g=vec2(0.);float oc=0.,wt=0.;for(int i=0;i<90;i++){float f=float(i)+.5,r=f/90.;vec2 d=vec2(cos(f*2.39996),sin(f*2.39996));vec4 q=texture2D(TX,u+d*r*R);float m=mk(q);float w=1.-r*.55;g-=d*(m*w+.55*texture2D(TX,u+d*r*R*1.7).a*r);oc+=m*w;wt+=w;}
  oc/=wt;g=g/wt*2.35*KP;vec3 P=vec3(u*9.,SD);
  if(TY>.5&&TY<1.5){vec2 fd=normalize(g+vec2(.05,.35));vec2 e=vec2(dot(u,vec2(-fd.y,fd.x)),dot(u,fd));float a=ns(vec3(e*vec2(150.,26.),SD)),z=ns(vec3(e*vec2(90.,15.),SD+4.));g+=vec2(-fd.y,fd.x)*(a-.5)*.75+.4*(z-.5);b*=.80+.40*a*z*1.6;}
  else if(TY>1.5&&TY<2.5){float a=fb(P*2.2),z=ns(P*7.);g+=1.1*vec2(fb(P*2.2+vec3(.12,0.,0.))-a,fb(P*2.2+vec3(0.,.12,0.))-a)*6.*.55+(z-.5)*.25;b*=.72+.5*a;b*=mix(.55,1.,S(.0,.05,abs(fb(P*.8+7.)-.5)));}
  else{float a=ns(P*4.),z=ns(P*11.);g+=vec2(a-.5,ns(P*4.+9.)-.5)*.22+(z-.5)*.10;b*=.90+.16*a;}
  vec3 N=normalize(vec3(g,1.-.35*min(1.,length(g))));vec3 L=normalize(vec3(-.50,-.72,.62));float nl=dot(N,L),df=max(0.,nl),wr=max(0.,nl*.6+.4);vec3 H=normalize(L+vec3(0.,0.,1.));float sh=TY>1.5&&TY<2.5?18.:TY>.5&&TY<1.5?14.:60.;float sp=pow(max(0.,dot(N,H)),sh)*(TY<.5?.75:.20);float rm=pow(1.-max(0.,N.z),2.2);
  vec3 a=pow(b,vec3(2.));float ao=mix(.42,1.,S(.15,.75,oc))*mix(mix(1.,.38,th),1.,k);
  vec3 col=a*(df*vec3(1.75,1.62,1.42)+wr*vec3(.22,.20,.24)+vec3(.16,.19,.30)*(.6-.4*N.y))*ao+a*a*.35*wr;col+=sp*vec3(1.,.95,.85)*ao+rm*max(0.,N.x*.8+N.y*.25+.15)*vec3(.30,.42,.75)*.75;
  float lu=dot(b,vec3(.3,.59,.11));col=mix(col,a*1.35,S(.93,1.,min(b.r,min(b.g,b.b)))*.55);col=pow(col/(1.+col*.16),vec3(.5));float al=c.a;gl_FragColor=vec4(clamp(col,0.,1.)*al,al);}`;
  const M=new Map();
  /* 畫一次平面圖，轉成 n×n 立體圖。畫的時候把影子和光暈收起來，光暈另外記位置，播放時再疊上去 */
  function bake(n,f,o){o=o||{};const p=BAKE.can(n),c=p.getContext('2d'),G=[],g0=SP.glow,s0=SP.shadow;SP.shadow=()=>{};SP.glow=(q,x,y,r,col,a)=>{if(q!==c)return g0.call(SP,q,x,y,r,col,a);const m=c.getTransform();G.push([m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,r*Math.hypot(m.a,m.b),col.slice(0,7),(a||.6)*c.globalAlpha])};
    try{f(c,n)}finally{SP.glow=g0;SP.shadow=s0}
    let v=null;const s=BAKE.run('rlf',FS,n,n,{TX:p,R:o.r||.075,TY:o.ty||0,SD:o.sd||0,RF:o.rf||(o.r||.075)*.42,KP:o.k||1,C:[1,1,1],C2:[1,1,1],t:0,A:0,L:1});if(s){v=BAKE.can(n);v.getContext('2d').drawImage(s,0,0)}return{im:v||p,G}}
  /* 有快取的單張（道具圖示用） */
  const one=(key,n,f,o)=>{let v=M.get(key);if(!v){if(M.size>150)M.delete(M.keys().next().value);v=bake(n,f,o);M.set(key,v)}return v};
  /* 會動的：一輪 F 格，一格一格慢慢烤，還沒烤好就用最近的一格；最多留 K 種 */
  const AN=new Map();function anim(key,n,F,f,o,K){let a=AN.get(key);if(a){AN.delete(key);AN.set(key,a);return a}a={L:[],n,F,bk:0,get(i){i=((i|0)%F+F)%F;if(a.L[i])return a.L[i];const now=performance.now();if(!a.L.length||now-a.bk>45){a.bk=now;a.L[i]=bake(n,(c)=>f(c,n,i/F),o);return a.L[i]}for(let k=1;k<F;k++){const q=a.L[(i-k+F)%F];if(q)return q}return a.L[0]}};AN.set(key,a);while(AN.size>(K||6))AN.delete(AN.keys().next().value);return a}
  return{bake,one,anim,mute:null}})();
