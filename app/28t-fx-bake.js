/* ===== 遊戲中精緻畫面（一）：立體烘圖機 =====
   用顯示卡（WebGL）把立體寶石、魔物、敵人、場景先算成圖片，遊戲中只貼圖，所以不吃效能。
   手機不支援 WebGL 時 BAKE.ok() 會是 false，各遊戲自動用回原本的畫法。
   全部自己寫的光線追蹤／距離場著色器，沒有搬任何外部套件的程式碼。 */
const BAKE=(()=>{
  let cv=null,gl=null,buf=null,progs=new Map(),bad=0;
  const VS='attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
  function init(){
    if(gl)return true;if(bad>2)return false;
    try{cv=document.createElement('canvas');cv.width=cv.height=256;
      gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});
      if(!gl){bad=9;return false}
      const pf=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!pf||!pf.precision){gl=null;bad=9;return false}
      cv.addEventListener('webglcontextlost',()=>{gl=null;progs=new Map();KT=new Map();HT.clear();tx1=null;bad++});
      buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      return true}catch(e){gl=null;bad=9;return false}}
  function prog(key,src){let p=progs.get(key);if(p!==undefined)return p;
    const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost()){console.warn('fx shader',key,gl.getShaderInfoLog(o));return null}return o};
    const a=mk(gl.VERTEX_SHADER,VS),b=mk(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;\n'+(typeof src==='function'?src():src));
    p=null;if(a&&b){p=gl.createProgram();gl.attachShader(p,a);gl.attachShader(p,b);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))p=null;else p._u={}}
    progs.set(key,p);return p}
  /* 畫一張 w×h 的圖，回傳畫布（要立刻 drawImage 走，下一次 run 會蓋掉）；失敗回傳 null */
  /* 正在倒的房子每格都用同一張牆面：hold 的畫布只上傳一次，最多留 12 張 */const HT=new Map();let tx1=null,KT=new Map();/* 貼圖：uniform 給一張畫布就會上傳（同時只用一張） */
  /* many：{n,at}，同一個物件的 n 個姿勢橫排一次畫完，只換 at(i) 給的數值；w 是一格的寬 */
  function run(key,src,w,h,u,many){const w1=w;if(many)w*=many.n;
    if(!init())return null;const p=prog(key,src);if(!p||!gl)return null;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const loc=k=>k in p._u?p._u[k]:(p._u[k]=gl.getUniformLocation(p,k));
    let un=1;const tmp=[];for(const k in u){const val=u[k],l=loc(k);if(!l)continue;
      if(val&&val.getContext){if(val.hold){let t=HT.get(val);gl.activeTexture(gl.TEXTURE0);if(t){HT.delete(val);HT.set(val,t);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l,0);continue}if(HT.size>11){const [o,q]=HT.entries().next().value;gl.deleteTexture(q);HT.delete(o)}tx1=gl.createTexture();HT.set(val,tx1)}
        if(!tx1){tx1=gl.createTexture()}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,val);for(const [q,z] of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,q,z);if(val.hold)tx1=null;gl.uniform1i(l,0);continue}
      if(val&&val.keep){/* 一直會用到的圖：只上傳一次；keep＝2 要縮小細節圖 */let t=KT.get(val);gl.activeTexture(gl.TEXTURE0+un);if(!t){t=gl.createTexture();KT.set(val,t);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,val);if(val.keep>1)gl.generateMipmap(gl.TEXTURE_2D);for(const [q,z] of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_MIN_FILTER,val.keep>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,q,z)}else gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l,un++);continue}
      if(val&&val.naturalWidth){/* 圖檔：用完就丟；邊長是 2 的次方的細紋圖可以重複鋪 */const t=gl.createTexture(),r=val.naturalWidth===val.naturalHeight&&!(val.naturalWidth&val.naturalWidth-1)?gl.REPEAT:gl.CLAMP_TO_EDGE;tmp.push(t);gl.activeTexture(gl.TEXTURE0+un);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,val);for(const [q,z] of[[gl.TEXTURE_WRAP_S,r],[gl.TEXTURE_WRAP_T,r],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,q,z);gl.uniform1i(l,un++);continue}
      if(typeof val==='number')gl.uniform1f(l,val);else if(val.length===2)gl.uniform2fv(l,val);else if(val.length===3)gl.uniform3fv(l,val);else gl.uniform4fv(l,val)}
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(many)for(let i=0;i<many.n;i++){const q=many.at(i);for(const k in q)gl.uniform4fv(loc(k),q[k]);gl.viewport(i*w1,0,w1,h);gl.drawArrays(gl.TRIANGLES,0,3)}else gl.drawArrays(gl.TRIANGLES,0,3);tmp.forEach(t=>gl.deleteTexture(t));if(un>1)gl.activeTexture(gl.TEXTURE0);
    return gl&&!gl.isContextLost()?cv:null}
  const can=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
  const rgb=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
  /* 連續影格圖集：一次只算一格，算好的先用，沒算好的用最近的那格，不會卡住畫面 */
  function strip(n,px,shot){const S={n,px,done:0,im:Array(n).fill(null),
      step(){if(S.done>=n)return false;const i=S.done,s=shot(i,px*2);if(!s){S.done=n;S.fail=!S.im[0];return false}
        const c=can(px),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,px,px);S.im[i]=c;S.done++;return true},
      at(f){if(!S.im[0]){if(S.fail)return null;S.step();if(!S.im[0])return null}f=((f%n)+n)%n;if(S.done<n)return S.im[0];return S.im[f|0]},
      /* 兩格交疊，慢動作也順 */
      draw(c,f,x,y,w,h){const a=S.at(f);if(!a)return false;c.drawImage(a,x,y,w,h);if(S.done>=n){const k=f-Math.floor(f);if(k>.08){const g=c.globalAlpha;c.globalAlpha=g*k;c.drawImage(S.at(f+1),x,y,w,h);c.globalAlpha=g}}return true}};
    return S}
  const QJ=[];/* 背景慢慢烘的工作：每幀最多花 6 毫秒 */
  const work=ms=>{const t0=performance.now();while(QJ.length&&performance.now()-t0<(ms||6)){if(!QJ[0].step())QJ.shift()}return QJ.length};
  /* 柔光點（疊加發光用），每個顏色快取一張 */
  const GL=new Map();
  function dot(col){let c=GL.get(col);if(!c){c=can(64);const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),[r,gg,b]=rgb(col).map(q=>Math.round(q*255));
      for(let i=0;i<=8;i++){const t=i/8,a=Math.pow(1-t,2.4);g.addColorStop(t,`rgba(${r},${gg},${b},${a.toFixed(3)})`)}x.fillStyle=g;x.fillRect(0,0,64,64);GL.set(col,c)}return c}
  const glow=(c,x,y,r,col,a)=>{const g=c.globalAlpha;c.globalAlpha=g*Math.min(1,a===undefined?1:a);c.drawImage(dot(col),x-r,y-r,r*2,r*2);c.globalAlpha=g};
  /* 震波：外緣利、往內慢慢淡的一圈 */
  const WV=new Map();
  function wave(c,x,y,r,col,a){let s=WV.get(col);if(!s){s=can(128);const q=s.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64),[R,G,B]=rgb(col).map(v=>Math.round(v*255));
      for(const[t,o,w]of[[.3,0,0],[.62,.12,0],[.8,.42,.1],[.87,1,.85],[.905,.8,.4],[.95,.16,0],[1,0,0]])g.addColorStop(t,`rgba(${[R,G,B].map(v=>Math.round(v+(255-v)*w)).join()},${o})`);q.fillStyle=g;q.fillRect(0,0,128,128);WV.set(col,s)}
    const g=c.globalAlpha;r/=.87;c.globalAlpha=g*Math.max(0,Math.min(1,a));c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=g}
  /* 火星：中間燒白、往飛的反方向拖尾 */
  const SK=new Map();
  function spark(c,p,r,col){let s=SK.get(col);if(!s){s=can(48);const q=s.getContext('2d'),[R,G,B]=rgb(col).map(v=>Math.round(v*255)),g=q.createRadialGradient(24,24,0,24,24,24),m=w=>[R,G,B].map(v=>Math.round(v+(255-v)*w)).join();
      g.addColorStop(0,`rgba(${m(.92)},1)`);g.addColorStop(.2,`rgba(${m(.6)},1)`);g.addColorStop(.4,`rgba(${m(.05)},.95)`);g.addColorStop(.55,`rgba(${m(-.25)},.55)`);g.addColorStop(1,`rgba(${m(0)},0)`);q.fillStyle=g;q.fillRect(0,0,48,48);SK.set(col,s)}
    const v=Math.hypot(p.vx,p.vy),R=r*2.2,k=Math.min(4,v*.022/(r+.5));if(k<.35){c.drawImage(s,p.x-R,p.y-R,R*2,R*2);return}
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx));c.drawImage(s,-R*(1+k*1.6),-R*.8,R*(2+k*1.6),R*1.6);c.restore()}
  /* 四角星芒 */
  const FL=new Map();
  function flare(c,x,y,r,col,a,rot){let s=FL.get(col);if(!s){s=can(96);const q=s.getContext('2d');q.translate(48,48);q.globalCompositeOperation='lighter';
      for(let k=0;k<2;k++){q.save();q.rotate(k*Math.PI/2);q.scale(1,.07);q.drawImage(dot(col),-48,-48,96,96);q.drawImage(dot('#ffffff'),-38,-38,76,76);q.restore()}q.drawImage(dot('#ffffff'),-9,-9,18,18);FL.set(col,s)}
    const g=c.globalAlpha;c.globalAlpha=g*Math.max(0,Math.min(1,a));if(rot){c.save();c.translate(x,y);c.rotate(rot);c.drawImage(s,-r,-r,r*2,r*2);c.restore()}else c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=g}
  return{run,ok:init,can,rgb,strip,work,QJ,dot,glow,flare,wave,spark}})();

/* ---------- 寶石：真的光線折射（進入→內部反彈→射出），紅綠藍分開折射所以會有彩虹火光 ---------- */
const GEMB=(()=>{
  const nz=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)};
  /* 一圈切面：az 起始方位、cnt 面數、R 腰圍半徑、z 腰線高、s 斜度（法線往上的比例，負的是底部） */
  const ring=(cnt,az,R,z,s)=>Array.from({length:cnt},(_,i)=>{const a=az+i*2*Math.PI/cnt,n=nz([Math.cos(a),Math.sin(a),s]);return[...n,n[0]*Math.cos(a)*R+n[1]*Math.sin(a)*R+n[2]*z]});
  const P=Math.PI,G=.04;
  const CUT=[
    [...ring(8,P/8,.9,G,.62),...ring(8,0,.93,G,1.05),...ring(8,P/8,.84,G+.03,1.9),...ring(8,0,.93,-G,-.92),...ring(8,P/8,.86,-G-.03,-1.25),[0,0,1,.33]],
    [...ring(4,P/4,.68,G,.55),...ring(4,P/4,.6,G+.12,1.5),...ring(4,0,.93,G,1.3),...ring(4,P/4,.68,-G,-.95),...ring(4,0,.86,-G,-1.5),[0,0,1,.38]],
    [...ring(4,0,.76,G,.4),...ring(4,0,.7,G+.14,1.1),...ring(4,0,.6,G+.24,2.6),...ring(4,P/4,.94,G,.5),...ring(4,P/4,.86,G+.14,1.4),...ring(4,0,.76,-G,-.7),...ring(4,0,.62,-G-.2,-1.6),...ring(4,P/4,.94,-G,-1.1),[0,0,1,.4]],
    [...ring(3,-P/2,.5,G,.55),...ring(3,-P/2,.44,G+.12,1.5),...ring(3,P/2,.93,G,.7),...ring(3,P/2,.78,G+.1,1.9),...ring(3,-P/2,.5,-G,-.8),...ring(3,P/2,.8,-G,-1.3),...ring(3,-P/2,.36,-.26,-2),[0,0,1,.38]],
    [...ring(6,0,.8,G,.5),...ring(6,0,.72,G+.14,1.4),...ring(6,P/6,.88,G,1.7),...ring(6,0,.8,-G,-1.0),...ring(6,P/6,.84,-G,-1.6),[0,0,1,.4]],
    null];
  const star=(()=>{const R=1.0,r=.52,h=.42,a=P/5,A=[0,0,h],B=[R,0,0],C=[r*Math.cos(a),r*Math.sin(a),0];
    const pl=z=>{const u=B.map((q,i)=>q-(i===2?z:A[i])),w=C.map((q,i)=>q-(i===2?z:A[i]));let n=nz([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]);if(n[2]*z<0)n=n.map(q=>-q);return[...n,n[2]*z]};
    return[pl(h),pl(-h*.9),[0,-1,0,0],[-Math.sin(a),Math.cos(a),0,0],[0,0,1,h*.82]]})();
  CUT[5]=star;
  const SRC=k=>()=>`#define N ${CUT[k].length}
uniform vec4 P[N];uniform vec3 C;uniform vec2 T;
${k===5?'#define STAR':''}
mat3 M;
/* 攝影棚環境：上方大柔光箱、側邊條燈、下方暗，對比高切面才會閃 */
vec3 env(vec3 d){
  float t=smoothstep(-.6,1.,d.y);vec3 c=mix(vec3(.05,.05,.10),vec3(.50,.56,.72),t*t);
  c+=vec3(1.9,1.8,1.65)*smoothstep(.80,.90,dot(d,normalize(vec3(-.45,.72,.55))));
  c+=vec3(1.1,1.2,1.4)*smoothstep(.93,.97,dot(d,normalize(vec3(.75,.25,.6))));
  c+=vec3(.9)*smoothstep(.10,.03,abs(d.x*.8+d.z*.35-.25))*smoothstep(-.2,.5,d.y);
  c+=vec3(.6,.55,.8)*smoothstep(.12,.02,abs(d.y+.55))*step(0.,d.z);
  return c;}
#ifdef STAR
/* 星形：把座標摺進十分之一扇形，扇形是凸的就能追光 */
void fold(inout vec3 p,inout vec3 d,out float ang,out float mir){float s=1.2566371,a=atan(p.y,p.x)-1.5707963;float k=floor(a/s+.5);ang=k*s+1.5707963;float c=cos(ang),q=sin(ang);
  p.xy=vec2(c*p.x+q*p.y,-q*p.x+c*p.y);d.xy=vec2(c*d.x+q*d.y,-q*d.x+c*d.y);mir=p.y<0.?-1.:1.;p.y*=mir;d.y*=mir;}
vec3 unf(vec3 d,float ang,float mir){d.y*=mir;float c=cos(ang),q=sin(ang);d.xy=vec2(c*d.x-q*d.y,q*d.x+c*d.y);return d;}
#endif
float inside(vec3 o,vec3 d,out vec3 n){float t=9.;n=vec3(0,0,1);for(int i=0;i<N;i++){float b=dot(P[i].xyz,d);if(b>1e-4){float q=(P[i].w-dot(P[i].xyz,o))/b;if(q<t){t=q;n=P[i].xyz;}}}return max(t,0.);}
float A0;float M0;
vec3 wd(vec3 d){
#ifdef STAR
  d=unf(d,A0,M0);
#endif
  return M*d;}
float tr(vec3 p,vec3 d,vec3 n,float ior,vec3 pick,vec3 ab){
  vec3 r=refract(d,n,1./ior);float e=0.,w=1.;vec3 o=p-n*.001;float L=0.;
  for(int b=0;b<5;b++){vec3 m;float t=inside(o,r,m);L+=t;o+=r*t;vec3 x=refract(r,-m,ior);
    bool wall=false;
#ifdef STAR
    wall=abs(m.z)<.001;
#endif
    float f=dot(x,x)<.01||wall?1.:.12+.88*pow(1.-abs(dot(x,m)),5.);
    if(f<.99){vec3 q=wd(x);float back=.55+.45*q.z;e+=w*(1.-f)*dot(env(vec3(q.xy,abs(q.z))),pick)*exp(-dot(ab,pick)*L)*(q.z<0.?.8:1.);}
    w*=f;if(w<.03)break;r=reflect(r,m);o-=m*.001;}
  return e+w*.22*exp(-dot(ab,pick)*L);}
void main(){
  float a=T.x,b=T.y;mat3 rx=mat3(1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)),ry=mat3(cos(b),0,-sin(b),0,1,0,sin(b),0,cos(b));M=ry*rx;
  vec3 o=vec3(v*1.08,3.),d=vec3(0,0,-1);
  /* 轉到寶石座標（反轉置） */
  o=o*M;d=d*M;
  float t0=0.,t1=9.;vec3 n=vec3(0,0,1);
#ifdef STAR
  { /* 先估正面高度的位置再摺 */ vec3 q=o+d*(-(o.z-.16)/d.z);vec3 dd=d;fold(q,dd,A0,M0);o=q-dd*3.;d=dd;}
#endif
  for(int i=0;i<N;i++){float b2=dot(P[i].xyz,d),q=(P[i].w-dot(P[i].xyz,o))/(abs(b2)<1e-5?1e-5:b2);
    if(abs(b2)<1e-5){if(dot(P[i].xyz,o)>P[i].w)t1=-1.;}else if(b2<0.){if(q>t0){t0=q;n=P[i].xyz;}}else t1=min(t1,q);}
  if(t0>t1){gl_FragColor=vec4(0);return;}
#ifdef STAR
  if(abs(n.z)<.001)n=P[0].xyz;
#endif
  vec3 p=o+d*t0;vec3 ab=(1.-C)*(1.-C)*3.2+.05;
  vec3 c=vec3(tr(p,d,n,1.70,vec3(1,0,0),ab),tr(p,d,n,1.76,vec3(0,1,0),ab),tr(p,d,n,1.83,vec3(0,0,1),ab));
  c=c*mix(vec3(1.),C*1.5,.55)*1.25+C*C*.34;
  vec3 R=wd(reflect(d,n));float f=.06+.94*pow(1.-max(0.,-dot(d,n)),5.);c=mix(c,env(R)*1.05,min(f*1.5,.75));
  /* 切面稜線的細亮邊 */
  float e2=9.;for(int i=0;i<N;i++){vec3 m=P[i].xyz;if(dot(m,n)<.9995&&dot(m,d)<0.){float g=(P[i].w-dot(m,p))/max(.12,length(m-n*dot(m,n)));e2=min(e2,g);}}
  c+=(C*.5+.5)*.34*smoothstep(.022,.0,e2);
  /* 外框壓暗，貼在深色格子上輪廓才清楚 */
  c*=mix(.62,1.,smoothstep(0.,.10,t1-t0));
#ifdef STAR
  c=c*1.35+C*.2;
#endif
  c=c/(1.+c*.32)*1.22;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.18);
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
  /* 彩虹寶石：肥皂泡薄膜的虹彩球，裡面有流動的光 */
  const ORB=`uniform float t;
vec3 hue(float h){return .5+.5*cos(6.28318*(h+vec3(0.,.33,.67)));}
void main(){vec2 p=v*1.12;float r=dot(p,p);if(r>1.){gl_FragColor=vec4(0);return;}
  vec3 n=vec3(p,sqrt(1.-r));float s=sin(t),c=cos(t);
  vec3 q=n*2.2;for(int i=0;i<4;i++){q+=.55*sin(q.yzx*1.7+vec3(s,c,s*c*2.)+float(i));}
  float w=.5+.5*sin(q.x+q.y+q.z);
  vec3 col=hue(w*.9+n.z*.55+.12*s)*(.35+.75*w);col=mix(col,vec3(.05,.03,.12),smoothstep(.55,.0,w)*.65);
  float f=pow(1.-n.z,2.2);col+=hue(n.y*.5+n.x*.35+.1*c)*f*1.15;
  vec3 h=normalize(vec3(-.42,.62,.75));col+=vec3(1.4)*smoothstep(.955,.985,dot(n,h));col+=vec3(.7)*smoothstep(.02,.0,abs(length(n.xy-vec2(.1,-.12))-.72))*smoothstep(.2,-.6,n.y);
  col+=vec3(1.,.95,.85)*pow(max(0.,1.-length(p-vec2(.12*s,.12*c))*1.6),4.)*.9;
  gl_FragColor=vec4(clamp(col,0.,1.),1.)*smoothstep(1.,.96,r);}`;
  const F=20,PX=112,AT={};
  const tilt=i=>{const a=i/F*2*P;return[Math.sin(a)*.2-.06,Math.cos(a)*.24]};
  return{F,PX,
    gem(k,col){const id=k+col;return AT[id]||(AT[id]=BAKE.strip(F,PX,(i,s)=>BAKE.run('gem'+k,SRC(k),s,s,{'P[0]':new Float32Array(CUT[k].flat()),C:BAKE.rgb(col),T:tilt(i)})))},
    orb(){return AT.orb||(AT.orb=BAKE.strip(F,PX,(i,s)=>BAKE.run('orb',ORB,s,s,{t:i/F*2*P})))}}})();
