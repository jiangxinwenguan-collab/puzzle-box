/* ===== 遊戲中精緻畫面（九）：折光的雷射光學台、倒水分色的玻璃試管 =====
   兩款都是原本用網頁元件畫的，這裡只換畫面：規則、點擊判定留在 app/01。 */
/* ---------- 折光：黃銅光學台＋真的會發光的雷射 ---------- */
const LITE=(()=>{
  const MIR=[`float a=t*.5;p.xy=rot(a)*p.xy;float f=bx(p,vec3(.86,.18,.19),.06);float g=bx(p-vec3(0.,0.,.03),vec3(.79,.115,.19),.02);vec2 o=vec2(max(f,-g),0.);o=U(o,vec2(bx(p-vec3(0.,0.,-.02),vec3(.79,.12,.16),.02),1.));vec3 q=p;q.x=abs(q.x)-.86;o=U(o,vec2(disc(q,.21,.22,.05),2.));o=U(o,vec2(disc(p-vec3(0.,0.,.02),.20,.21,.04),2.));o=U(o,vec2(disc(p-vec3(0.,0.,.22),.11,.05,.03),3.));return o;`,
    `if(id<.5){m=M(C,.30,.45,0.,0.);}else if(id<1.5){vec2 q=rot(t*.5)*p.xy;float b=S(.10,.0,abs(fract(q.x*1.3+q.y*2.+.2)-.5));m=M(mix(vec3(.55,.80,1.),vec3(1.),b),.05,.35,0.,.55+b*.35);}else if(id<2.5){m=M(C,.24,.4,0.,0.);}else m=M(C2,.12,.1,.5,.55);`];
  const GEM=[`p.xz=rot(t)*p.xz;vec3 q=abs(p);float a=atan(q.z,q.x);a=mod(a,1.0472)-.5236;vec2 r=length(q.xz)*vec2(cos(a),abs(sin(a)));float cr=dot(vec2(r.x,p.y),normalize(vec2(1.,.62)))-.50;float dn=dot(vec2(r.x,-p.y),normalize(vec2(1.,.62)))-.50;return vec2(max(max(cr,dn),r.x-.52),0.);`,
    `float f=pow(1.-abs(n.z),1.5);float c=.5+.5*sin(p.x*9.+p.y*7.+n.x*6.)*sin(p.y*11.-n.y*5.);m=M(mix(C,vec3(1.),.12+.35*c*L),.06,.12,.9,.10+L*(.55+.35*c));m.al=mix(m.al,C2,f*.5);`];
  const EM=[`p.xy=rot(-t)*p.xy;float b=disc(p-vec3(0.,0.,-.12),.86,.12,.05);vec3 q=p;float an=atan(q.y,q.x);float k=.7854;an=mod(an+k*.5,k)-k*.5;vec3 z=vec3(length(q.xy)*vec2(cos(an),sin(an))-vec2(.73,0.),q.z-.02);vec2 o=vec2(b,0.);o=U(o,vec2(length(z)-.065,1.));o=U(o,vec2(cap(p-vec3(0.,0.,.16),vec3(-.34,0.,0.),vec3(.38,0.,0.),.33,.27),2.));vec3 w=p-vec3(0.,0.,.16);float rr=length(w.yz);for(int i=0;i<3;i++){float x0=-.22+.2*float(i);o=U(o,vec2(length(vec2(w.x-x0,rr-.33+.02*float(i)))-.05,1.));}o=U(o,vec2(max(length(vec2(rr-.24,0.))-.08,abs(w.x-.66)-.13)-.02,1.));o=U(o,vec2(length((w-vec3(.70,0.,0.))*vec3(1.3,1.,1.))-.19,3.));o=U(o,vec2(el(w-vec3(-.02,0.,.24),vec3(.17,.11,.10)),3.));return o;`,
    `if(id<.5){float w=S(.02,.0,abs(length(p.xy)-.60));m=M(mix(vec3(.42,.46,.66),vec3(1.,.76,.36),w),.4,.45,0.,0.);}else if(id<1.5)m=M(vec3(.95,.70,.32),.22,.95,0.,0.);else if(id<2.5)m=M(vec3(1.,.72,.34),.24,.8,0.,0.);else m=M(vec3(1.,.90,.62),.1,0.,.5,1.25);`];
  const WAL=[`float b=bx(p-vec3(0.,0.,-.1),vec3(.90,.90,.34),.13);float i=bx(p-vec3(0.,0.,.26),vec3(.60,.60,.10),.05);vec3 q=vec3(abs(p.xy)-.71,p.z-.23);vec2 o=vec2(max(b,-i),0.);o=U(o,vec2(bx(p-vec3(0.,0.,.02),vec3(.60,.60,.16),.02),1.));o=U(o,vec2(length(q)-.085,2.));return o;`,
    `if(id<.5){float w=fb(p*6.);m=M(mix(vec3(.15,.13,.22),vec3(.25,.22,.34),w),.42,.75,0.,0.);}else if(id<1.5){float d=S(.0,.06,abs(fract((p.x+p.y)*2.2)-.5)-.22);m=M(mix(vec3(.72,.42,.14),vec3(.09,.08,.13),d)*(.7+.4*fb(p*8.)),.6,.2,0.,0.);}else m=M(vec3(.8,.62,.36),.25,.95,0.,0.);`];
  const POR=[`vec2 o=vec2(ring(p-vec3(0.,0.,.05),.80,.115),0.);float an=mod(atan(p.y,p.x)+.3927,.7854)-.3927;vec3 z=vec3(length(p.xy)*vec2(cos(an),sin(an))-vec2(.80,0.),p.z-.14);o=U(o,vec2(el(z,vec3(.10,.07,.07)),1.));o=U(o,vec2(disc(p-vec3(0.,0.,-.16),.78,.05,.02),2.));return o;`,
    `if(id<.5)m=M(vec3(.62,.60,.84),.28,.9,0.,0.);else if(id<1.5)m=M(C,.1,0.,.6,.9);else{float r=length(p.xy),a=atan(p.y,p.x);float w=fb(vec3(cos(a+r*5.-t)*2.2,sin(a+r*5.-t)*2.2,r*3.));vec3 c=mix(vec3(.05,.02,.16),C,S(.35,.75,w));c=mix(c,vec3(1.),S(.30,.0,r)*.85+S(.62,.85,w)*.4);m=M(c*mix(.5,1.,S(.8,.2,r)),1.,0.,0.,1.1);}`];
  const PRS=[`p.xy=rot(-t)*p.xy;p.xy=vec2(-p.y,p.x);vec3 q=p;q.x=abs(q.x);float f=max(dot(q.xy-vec2(0.,.78),normalize(vec2(.88,.52))),-q.y-.55);float h=max(f+max(0.,q.z)*.42,abs(q.z)-.42)-.02;return vec2(h*.85,0.);`,
    `float k=dot(p.xy,vec2(.8,.6))*1.6+n.x*.5;vec3 rb=.5+.5*cos(TAU*(k+vec3(0.,.33,.67)));m=M(mix(vec3(.75,.88,1.),rb,.45),.05,.15,.8,.34);`];
  const N=48,o={light:'night',ext:1.08,k:.8};
  const S={m:()=>SOLID.strip('ltmir',MIR[0],MIR[1],N,128,{...o,C:'#ffc765',C2:'#ff5a68'}),f:()=>SOLID.strip('ltmir',MIR[0],MIR[1],N,128,{...o,id:'f',C:'#8fa0c4',C2:'#5a6a90'}),h:()=>SOLID.strip('ltmir',MIR[0],MIR[1],N,128,{...o,id:'h',C:'#7fe0a0',C2:'#3cffa0'}),
    g:()=>SOLID.strip('ltgem',GEM[0],GEM[1],20,128,{light:'night',ext:1.0,k:.7,id:'0',C:'#7a4a78',C2:'#c08ad0',u:i=>({t:i/20*Math.PI/3,L:0})}),G:()=>SOLID.strip('ltgem',GEM[0],GEM[1],20,128,{light:'studio',ext:1.0,k:.7,id:'1',C:'#ff6a3c',C2:'#ffe27a',u:i=>({t:i/20*Math.PI/3,L:1})}),
    e:()=>SOLID.strip('ltem',EM[0],EM[1],4,200,{...o,ext:1.05}),w:()=>SOLID.strip('ltwal',WAL[0],WAL[1],1,160,{...o,ext:1.0}),p:()=>SOLID.strip('ltpor',POR[0],POR[1],20,128,{...o,ext:1.0,C:'#a070ff'}),s:()=>SOLID.strip('ltprs',PRS[0],PRS[1],4,160,{...o,ext:1.05})};
  /* 天文台的木桌＋星盤刻線，格子是嵌進去的石板 */
  const BG=`uniform vec4 GR;uniform vec2 GN;
float sl(vec2 p,out vec2 id){vec2 q=(p-GR.xy)/GR.z;id=floor(q);if(q.x<0.||q.y<0.||q.x>=GN.x||q.y>=GN.y)return -9.;vec2 f=abs(fract(q)-.5)*GR.z-GR.z*.455+5.;return -(length(max(f,0.))+min(max(f.x,f.y),0.)-5.);}
float hh(vec2 p){vec2 i;float d=sl(p,i);vec2 c=GR.xy+GN*GR.z*.5,h=GN*GR.z*.5+9.;vec2 q=abs(p-c)-h+12.;float f=length(max(q,0.))+min(max(q.x,q.y),0.)-12.;float b=S(1.5,-3.,f)*5.;b-=S(-6.,-8.,f)*2.6;return b+S(0.,2.6,d)*2.2+(d>0.?fb(vec3(p*.10,h1(dot(i,vec2(3.,7.)))*9.))*.55:0.);}
vec3 scn(vec2 p){vec2 c0=GR.xy+GN*GR.z*.5;float g=wood(vec2(p.y*.010+floor(p.x/80.)*3.1,p.x*.045));vec3 c=mix(vec3(.055,.045,.085),vec3(.16,.115,.15),g);c*=mix(.4,1.,S(.0,.012,.5-abs(fract(p.x/80.)-.5)));
  vec2 u=p-c0;float r=length(u);for(int i=0;i<3;i++){float R0=GR.w+18.+float(i)*22.;float l=S(1.2,.3,abs(r-R0));c=mix(c,vec3(.62,.45,.22),l*.55);}
  float an=atan(u.y,u.x)/TAU*72.;c=mix(c,vec3(.62,.45,.22),S(.10,.05,abs(fract(an)-.5))*S(GR.w+17.,GR.w+19.,r)*S(GR.w+28.,GR.w+26.,r)*.6);
  float h=hh(p),e=.7;vec3 n=normalize(vec3(-(hh(p+vec2(e,0.))-h)/e,-(hh(p+vec2(0.,e))-h)/e,1.));vec2 q=abs(u)-GN*GR.z*.5-9.+12.;float f=length(max(q,0.))+min(max(q.x,q.y),0.)-12.;c*=mix(.35,1.,S(-4.,26.,length(max(abs(u-vec2(5.,10.))-GN*GR.z*.5,0.))));
  vec3 L0=normalize(vec3(-.5,-.62,.72));float df=max(0.,dot(n,L0));vec2 i;float d=sl(p,i);
  if(f<0.){vec3 br=mix(vec3(.50,.33,.13),vec3(.86,.62,.28),wood(p*.02));vec3 a=f>-7.5?br:vec3(.045,.05,.09);float k=h1(dot(i,vec2(3.,7.)));if(d>0.)a=mix(vec3(.15,.18,.31),vec3(.22,.25,.41),k*.6+.5*fb(vec3(p*.045,k*20.)))*(1.-.35*S(.62,.5,abs(fb(vec3(p*.05,k*33.))-.5)*14.)*.6);vec3 cc=a*(.30+1.0*df);float sp=pow(max(0.,dot(n,normalize(L0+vec3(0.,0.,1.)))),30.);cc+=sp*(f>-7.5?vec3(.7,.5,.25):vec3(.10,.12,.19));c=mix(cc,c,S(-.7,.3,f));}
  c*=.72+.5*exp(-dot(u+vec2(60.,90.),u+vec2(60.,90.))/52000.);return c;}`;
  function mount(el,svg,L,cells,ori){
    if(!SOLID.on())return null;
    Object.keys(S).forEach(k=>{if('gGmfew'.includes(k)||cells.some(c=>c.t==={p:'P',s:'S'}[k]))SOLID.need(S[k]())});
    const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;border-radius:inherit';el.insertBefore(cv,svg);svg.style.opacity=0;svg.style.position='relative';svg.style.zIndex=1;
    const c=cv.getContext('2d'),fx=SOLID.fx(),{W,H}=L,ang=cells.map(q=>q.rot*90),lit=new Map();let segs=[],last=0,t=0,kick=0,w=0,h=0,dead=false,st=null,stK='',ends=[],rb=false,win=0;
    const map=()=>{const m=svg.getScreenCTM(),r=cv.getBoundingClientRect(),k=(cv.clientWidth||1)/(r.width||1);return m?{s:m.a*k,x:(m.e-r.left)*k,y:(m.f-r.top)*k}:null};
    function frame(now){if(dead||!cv.isConnected){dead=true;return}requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;kick*=Math.exp(-dt*5);win=Math.max(0,win-dt);
      const cw=cv.clientWidth,ch=cv.clientHeight,m=map();if(!cw||!m||!m.s)return;const D=Math.min(2,window.devicePixelRatio||1);if(cw!==w||ch!==h){w=cw;h=ch;cv.width=cw*D;cv.height=ch*D}
      const s=m.s*100,P=(x,y)=>[m.x+x*m.s,m.y+y*m.s];SOLID.warm(5);c.setTransform(D,0,0,D,0,0);
      /* 場景用 400 寬的座標算，換算回實際大小 */const z=400/cw,key=[m.x,m.y,s,cw,ch].map(q=>q.toFixed(1)).join();if(key!==stK||!st){stK=key;st=SOLID.scene('lt'+key,ch*z,BG.replace('uniform vec2 GN;',`const vec2 GN=vec2(${W}.,${H}.);`),{GR:[m.x*z,m.y*z,s*z,Math.hypot(W,H)*s*z/2]})}
      if(st)c.drawImage(st,0,0,cw,ch);else{c.fillStyle='#141a30';c.fillRect(0,0,cw,ch)}
      const im=(k,f,x,y,r)=>{const q=S[k]();return q.draw(c,f,x-r,y-r,r*2,r*2)};
      const rain=i=>`hsl(${(i*47+t*90)%360|0} 95% 62%)`;
      /* 影子 */cells.forEach((q,i)=>{if(!q.t||q.t==='.')return;const [x,y]=P(i%W*100+50,((i/W)|0)*100+50);if(q.t==='W')SOLID.shadow(c,x+s*.05,y+s*.09,s*.60,s*.60,.8);else if(q.t==='M'){c.save();c.translate(x+s*.05,y+s*.10);c.rotate((ang[i]-45)*Math.PI/180);SOLID.shadow(c,0,0,s*.52,s*.13,.85);c.restore()}else SOLID.shadow(c,x+s*.05,y+s*.12,s*.40,s*.36,.7)});
      cells.forEach((q,i)=>{if(q.t!=='W')return;const [x,y]=P(i%W*100+50,((i/W)|0)*100+50);im('w',0,x,y,s*.46)});
      cells.forEach((q,i)=>{if(q.t==='P'){const [x,y]=P(i%W*100+50,((i/W)|0)*100+50);im('p',t*9,x,y,s*.45);SOLID.add(c,()=>BAKE.glow(c,x,y,s*.62,'#a070ff',.45+.12*Math.sin(t*3+i)))}});
      /* 光束：外圍光暈、色光、白熱核心，再加沿著光跑的亮點 */
      const col='#ffb347',wob=1+.08*Math.sin(t*31)+.05*Math.sin(t*47)+kick*.6;SOLID.add(c,()=>{c.lineCap='round';c.lineJoin='round';
        segs.forEach((g,si)=>{const pts=g.map(v=>P(v[0],v[1]));const line=(lw,cl,a)=>{c.globalAlpha=a;c.lineWidth=lw;c.strokeStyle=cl;c.beginPath();pts.forEach((v,k)=>k?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.stroke()};
          const k0=rb?rain(si):col;line(s*.46*wob,rb?k0:'#ff7a1e',.09);line(s*.27*wob,rb?k0:'#ff8a2a',.16);line(s*.14*wob,k0,.42);line(s*.075*wob,rb?'#ffffff':'#ffe2a0',.9);line(s*.032,'#ffffff',1);c.globalAlpha=1;
          let off=(t*s*3.2)%(s*.9);for(let k=1;k<pts.length;k++){const [a,b]=pts[k-1],[e,f]=pts[k],l=Math.hypot(e-a,f-b);if(l<1)continue;for(;off<l;off+=s*.9)BAKE.glow(c,a+(e-a)*off/l,b+(f-b)*off/l,s*.20,'#fff4d0',.9);off-=l;if(k<pts.length-1){BAKE.glow(c,e,f,s*.42*wob,rb?k0:'#ffc060',.85);BAKE.flare(c,e,f,s*.34,'#fff0c0',.6,t*.7+k)}}})});
      ends.forEach(v=>{const [x,y]=P(v[0],v[1]);SOLID.add(c,()=>{BAKE.glow(c,x,y,s*.34*wob,'#ffae48',1);BAKE.glow(c,x,y,s*.13,'#ffffff',1)});if(Math.random()<dt*26){const a=Math.atan2(-v[3],-v[2])+(Math.random()-.5)*2.4,q=s*(.6+Math.random()*1.5);fx.add({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,g:s*3,r:s*.022,c:Math.random()<.5?'#ffd98a':'#ff9a4a',l:.25+Math.random()*.35})}});
      cells.forEach((q,i)=>{const [x,y]=P(i%W*100+50,((i/W)|0)*100+50);
        if(q.t==='M'){const d=q.rot*90-ang[i];ang[i]+=d*Math.min(1,dt*15);const k=q.hint?'h':q.fixed?'f':'m';let f=((ang[i]-45)%180+180)%180/180*N;f%=N;
          const st1=S[k](),up=st1.done>=st1.n||SOLID.need(st1)&&0;/* 還沒烘完就先拿第一張轉角度頂著 */if(!up&&(st1.at(0)||S.m().at(0))){c.save();c.translate(x,y);c.rotate((ang[i]-45)*Math.PI/180);(st1.at(0)?st1:S.m()).draw(c,0,-s*.5,-s*.5,s,s);c.restore()}else if(!im(k,f,x,y,s*.50)){c.save();c.translate(x,y);c.rotate((ang[i]-45)*Math.PI/180);c.fillStyle='#e8f2ff';c.fillRect(-s*.4,-s*.06,s*.8,s*.12);c.restore()}
          if(q.on)SOLID.add(c,()=>{c.save();c.translate(x,y);c.rotate((ang[i]-45)*Math.PI/180);c.globalAlpha=.55*wob;c.lineCap='round';c.lineWidth=s*.035;c.strokeStyle='#ffe9b8';c.beginPath();c.moveTo(-s*.30,0);c.lineTo(s*.30,0);c.stroke();c.restore();BAKE.glow(c,x,y,s*.22,'#fff2cc',.9)})}
        else if(q.t==='G'){const L1=lit.get(i)||0,on=q.lit?1:0,v=L1+(on-L1)*Math.min(1,dt*7);lit.set(i,v);const bob=Math.sin(t*2+i)*s*.02;SOLID.add(c,()=>{BAKE.glow(c,x,y,s*(.5+.35*v),v>.5?'#ff8a3c':'#b060c0',.25+.6*v)});im(v>.5?'G':'g',t*(v>.5?7:2.5)+i*3,x,y+bob,s*.42*(1+.12*Math.sin(Math.min(1,v)*Math.PI)));
          if(v>.05)SOLID.add(c,()=>{BAKE.glow(c,x,y+bob,s*.30,'#ffe9a0',v*.55);BAKE.flare(c,x-s*.08,y-s*.12+bob,s*(.34+.08*Math.sin(t*5+i)),'#fff6d0',v,t*.4)});if(v>.6&&Math.random()<dt*5)fx.add({x:x+(Math.random()-.5)*s*.5,y:y+(Math.random()-.3)*s*.4,vy:-s*.35,r:s*.02,c:'#ffd98a',l:.8})}
        else if(q.t==='E'){im('e',L.ed,x,y,s*.50);SOLID.add(c,()=>{const e=[1,0,-1,0][L.ed],f=[0,1,0,-1][L.ed];BAKE.glow(c,x+e*s*.32,y+f*s*.32,s*.34*wob,'#ffc46a',1);BAKE.glow(c,x+e*s*.32,y+f*s*.32,s*.13,'#ffffff',1)})}
        else if(q.t==='S'){im('s',q.sd,x,y,s*.47);SOLID.add(c,()=>BAKE.glow(c,x,y,s*.4,'#c8e4ff',.45))}});
      fx.draw(c,dt)}
    requestAnimationFrame(q=>{last=q;frame(q)});
    return{set(a,l){segs=a;kick=1;const on=new Set();a.forEach(g=>g.forEach((v,k)=>{if(k&&k<g.length-1)on.add(((v[1]/100)|0)*W+((v[0]/100)|0))}));cells.forEach((q,i)=>{q.on=on.has(i);const was=q.lit;q.lit=l.has(i);if(q.t==='G'&&q.lit&&!was&&w){const m=map();if(m){const x=m.x+(i%W*100+50)*m.s,y=m.y+(((i/W)|0)*100+50)*m.s,s=m.s*100;fx.add({k:'flash',x,y,r:s*1.1,c:'#ffb060',l:.45});fx.add({k:'ring',x,y,r:s*.95,c:'#ffe2a0',l:.5});fx.spray(x,y,16,s*2.6,['#ffd98a','#ff8a4a','#ffffff'],{r:s*.03})}}});
      ends=a.map(g=>{const e=g[g.length-1],b=g[g.length-2]||e,d=Math.hypot(e[0]-b[0],e[1]-b[1])||1;return[e[0],e[1],(e[0]-b[0])/d,(e[1]-b[1])/d]}).filter(e=>Math.abs((e[0]%100+100)%100-50)>2||Math.abs((e[1]%100+100)%100-50)>2)},rainbow(){rb=true},destroy(){dead=true}}}
  return{mount,S}})();
/* ---------- 倒水分色：厚玻璃試管、會折射的液體、藥草店木架 ---------- */
const TUB=(()=>{
  const PX=8,PT=12,TW=54,TH=162;/* 畫布比試管大一圈，管口和光暈才放得下 */
  const h2=q=>{const v=BAKE.rgb(q);return v},mixc=(a,b,k)=>{const A=h2(a),B=h2(b);return'#'+A.map((v,i)=>Math.round((v+(B[i]-v)*k)*255).toString(16).padStart(2,'0')).join('')};
  const PC=new Map(),pal=q=>{let v=PC.get(q);if(!v){v={d:mixc(q,'#180830',.52),m:mixc(q,'#301050',.14),l:mixc(q,'#ffffff',.42),w:mixc(q,'#ffffff',.72)};PC.set(q,v)}return v};
  /* 玻璃：把試管當成真的圓管算反光，輸出透明圖疊在液體前面 */
  let GL,BK;const gsrc=back=>()=>SOLID.LIB+`uniform vec2 SZ;void main(){vec2 p=vec2(v.x*.5,-v.y*.5)*SZ;float R=25.5,cy=${(TH/2-26.5).toFixed(1)};float dx=abs(p.x);float d=p.y<cy?dx-R:length(vec2(p.x,p.y-cy))-R;float top=${(-TH/2+1).toFixed(1)};d=max(d,top-p.y);float a=0.;vec3 c=vec3(0.);
  float x=p.x/R;float yy=p.y>cy?(p.y-cy)/R:0.;vec3 n=vec3(x,-yy,sqrt(max(0.,1.-x*x-yy*yy)));float cov=S(.6,-.6,d);
  ${back?`c=mix(vec3(.10,.16,.24),vec3(.30,.42,.52),S(-1.,1.,-x)*.6+.2*S(.8,1.,abs(x)));a=.42*cov;c+=vec3(.8,.9,1.)*S(.86,.97,length(vec2(x,yy)))*.35;`
  :`float e=length(vec2(x,yy));float rim=S(.80,.985,e);vec3 g=vec3(.80,.93,1.);a=rim*.62;c=g*(.35+.75*S(-.2,1.,-x*.7+n.y*.6))*a;float inn=S(.025,.0,abs(e-.885));c+=g*inn*.30;a=max(a,inn*.25);
    /* 左邊的長窗反光、右邊細的一條、管底的亮弧 */float yv=(p.y-top)/${TH}.;float w1=S(.050,.035,abs(x+.56))*S(.07,.11,yv)*S(.80,.70,yv);w1*=1.-.8*S(.012,.006,abs(yv-.36));float w2=S(.022,.010,abs(x-.68))*S(.10,.2,yv)*S(.84,.6,yv);float w3=S(.050,.0,abs(e-.76))*S(.55,.9,dot(normalize(vec2(x,yy)+.0001),vec2(.55,.83)))*step(cy,p.y);
    c+=vec3(1.)*(w1*.62+w2*.40+w3*.55);a=max(a,w1*.62+w2*.40+w3*.55);`}
  gl_FragColor=vec4(c,a)*cov;
  ${back?'':`/* 管口：厚厚的一圈玻璃 */vec2 q=vec2(p.x,p.y-top-1.);float o=length(q/vec2(29.,6.2)),i=length((q-vec2(0.,.2))/vec2(23.,3.7));float rg=S(1.02,.96,o)*S(.94,1.02,i);float hl=S(.5,1.,sin(atan(q.y*4.,q.x)*2.+1.2)*.5+.5);vec3 gc=vec3(.55,.70,.82)*.65+vec3(1.)*hl*.55+vec3(.3)*S(0.,5.,q.y);gl_FragColor=mix(gl_FragColor,vec4(gc,1.)*.93,rg);`}}`;
  const mk=b=>{const w=(TW+PX*2)*3,h=(TH+PT*2)*3,s=BAKE.run('tube'+(b?1:0),gsrc(b),w,h,{SZ:[TW+PX*2,TH+PT*2],C:[1,1,1],C2:[1,1,1]});if(!s)return null;const c=BAKE.can(w,h);c.getContext('2d').drawImage(s,0,0);return c};
  const CK=[`float d=max(length(p.xz)-.60-.10*p.y,abs(p.y)-.62)-.05;return vec2(d,0.);`,`float w=fb(p*vec3(7.,9.,7.)),h=S(.62,.72,fb(p*11.+4.));m=M(mix(vec3(.58,.36,.18),vec3(.86,.64,.38),w)*(1.-h*.55),.85,0.,.1,0.);`];
  const cork=()=>SOLID.strip('tcork',CK[0],CK[1],1,120,{light:'tavern',ext:.85,tilt:.42}).at(0);
  let hq=null;
  function paint(cv,sg,psi,amp,ph,o,PLY,area,UN,wv){if(!GL){GL=mk(0);BK=mk(1)}
    const D=Math.min(2.5,window.devicePixelRatio||1),CW=TW+PX*2,CH=TH+PT*2;if(cv.width!==Math.round(CW*D)){cv.width=Math.round(CW*D);cv.height=Math.round(CH*D);cv.style.cssText=`width:${CW}px;height:${CH}px;left:${-PX}px;top:${-PT}px`}
    const g=cv.getContext('2d');g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,CW,CH);g.translate(PX,PT);
    if(o.sel||o.full)SOLID.add(g,()=>{g.globalAlpha=1});
    g.drawImage(BK,-PX,-PT,CW,CH);
    let tot=0;sg.forEach(q=>tot+=q.a);const sx=Math.sin(psi),cy=Math.cos(psi);
    if(tot>1e-3){g.save();g.beginPath();PLY.forEach((p,k)=>k?g.lineTo(p[0]+TW/2,p[1]+TH/2):g.moveTo(p[0]+TW/2,p[1]+TH/2));g.closePath();g.clip();
      const lvl=v=>{let lo=-TH,hi=TH;for(let k=0;k<20;k++){const m=(lo+hi)/2;if(area(PLY,sx,cy,m)/UN>v)lo=m;else hi=m}return(lo+hi)/2};let c2=0;const tops=sg.map(q=>lvl(c2+=q.a));
      /* 液面在管子裡的左右端：沿著重力座標切一刀 */const chord=s=>{let a=1e9,b=-1e9;for(let k=0;k<PLY.length;k++){const p=PLY[k],q=PLY[(k+1)%PLY.length],u=p[0]*sx+p[1]*cy-s,w=q[0]*sx+q[1]*cy-s;if((u>=0)!==(w>=0)){const f=u/(u-w),X=p[0]+(q[0]-p[0])*f,Y=p[1]+(q[1]-p[1])*f,x=X*cy-Y*sx;a=Math.min(a,x);b=Math.max(b,x)}}return a>b?[-22,22]:[a,b]};
      g.save();g.transform(cy,-sx,sx,cy,TW/2,TH/2);
      const n=sg.length-1;for(let k=n;k>=0;k--){const top=tops[k],bt=k?tops[k-1]:TH/2+30,A=k===n?amp:amp*.35,q=pal(sg[k].c),[a,b]=chord(top),m=(a+b)/2,r=Math.max(1.2,(b-a)/2),ry=Math.max(.7,Math.min(5.2,r*.2)*Math.max(.35,cy));
        /* 這一層：上緣是往下彎的弧（從正面看圓管） */const gr=g.createLinearGradient(0,top-2,0,Math.max(top+20,Math.min(bt,TH/2)+4));gr.addColorStop(0,q.l);gr.addColorStop(.14,sg[k].c);gr.addColorStop(.62,q.m);gr.addColorStop(1,mixc(sg[k].c,q.d,.45));g.fillStyle=gr;g.beginPath();g.moveTo(-95,TH);g.lineTo(-95,top+wv(-95,A,ph));g.lineTo(a,top+wv(a,A,ph));for(let i=1;i<10;i++){const x=a+(b-a)*i/10,u=(x-m)/r;g.lineTo(x,top+ry*Math.sqrt(Math.max(0,1-u*u))+wv(x,A,ph))}g.lineTo(b,top+wv(b,A,ph));g.lineTo(95,top+wv(95,A,ph));g.lineTo(95,TH);g.closePath();g.fill();
        if(k<n){g.strokeStyle=q.w;g.globalAlpha=.55;g.lineWidth=1.1;g.beginPath();g.ellipse(m,top,r,ry,0,.12,Math.PI-.12);g.stroke();g.globalAlpha=.22;g.fillStyle='#000';g.beginPath();g.ellipse(m,top+1.5,r,ry+2.4,0,0,Math.PI);g.ellipse(m,top+.5,r,ry,0,Math.PI,0,true);g.fill();g.globalAlpha=1}
        else{/* 最上面看得到液面 */const y=top+wv(m,A,ph)*.6,e=g.createLinearGradient(a,0,b,0);e.addColorStop(0,q.l);e.addColorStop(.35,q.w);e.addColorStop(1,sg[k].c);g.fillStyle=e;g.beginPath();g.ellipse(m,y,r,ry,wv(b,A,ph)*.012,0,7);g.fill();g.strokeStyle='#ffffffb8';g.lineWidth=1.2;g.beginPath();g.ellipse(m,y,r-1,ry-.6,0,.2,Math.PI-.2);g.stroke();
          if(amp>.4){g.strokeStyle='#ffffff90';for(let i=0;i<2;i++){const u=((ph*.22+i*.5)%1+1)%1;g.globalAlpha=(1-u)*Math.min(1,amp*.5);g.beginPath();g.ellipse(m,y,r*u*.9,ry*u*.9,0,0,7);g.stroke()}g.globalAlpha=1}}
        /* 氣泡 */if(sg[k].h){g.fillStyle='#8fa4d0';g.globalAlpha=.7;g.font='900 17px system-ui';g.textAlign='center';for(let i=0;i<Math.round(sg[k].a);i++)g.fillText('?',m,top+(i+.5)*(Math.min(bt,TH/2)-top)/Math.max(1,Math.round(sg[k].a))+8);g.globalAlpha=1}
        else if(bt-top>8){const hgt=Math.min(bt,TH/2-6)-top-6;for(let i=0;i<4+(amp>.3?5:0);i++){const sd=Math.sin((i+1)*37.7+k*11.3+o.i*5.1),u=((o.t*(.10+.07*Math.abs(sd))*(amp>.3?3:1)+Math.abs(sd)*7.3)%1),x=m+Math.sin(i*2.4+k+o.i)*r*.62+Math.sin(o.t*2+i)*1.2,y=top+ry+hgt*(1-u),z=.8+1.3*Math.abs(Math.sin(i*5.7+o.i));g.globalAlpha=.75*Math.min(1,u*6,(1-u)*6);g.strokeStyle='#ffffffc0';g.lineWidth=.7;g.beginPath();g.arc(x,y,z,0,7);g.stroke();g.fillStyle='#ffffff';g.fillRect(x-z*.45,y-z*.5,z*.5,z*.5)}g.globalAlpha=1}}
      g.restore();
      /* 圓管的明暗：兩側深、偏右有一道透過來的亮光 */if(!hq){hq=BAKE.can(108,8);const z=hq.getContext('2d'),e=z.createLinearGradient(0,0,108,0);e.addColorStop(.06,'rgba(12,4,30,.62)');e.addColorStop(.2,'rgba(12,4,30,.10)');e.addColorStop(.36,'rgba(255,255,255,.16)');e.addColorStop(.52,'rgba(255,255,255,0)');e.addColorStop(.70,'rgba(255,255,255,.26)');e.addColorStop(.80,'rgba(255,255,255,.05)');e.addColorStop(.95,'rgba(12,4,30,.58)');z.fillStyle=e;z.fillRect(0,0,108,8)}
      g.drawImage(hq,0,0,TW,TH);const bt=g.createRadialGradient(TW*.58,TH-13,1,TW*.58,TH-13,20);bt.addColorStop(0,'rgba(255,255,255,.42)');bt.addColorStop(1,'rgba(255,255,255,0)');if(psi*psi<.3){g.fillStyle=bt;g.fillRect(0,TH-40,TW,40)}
      g.restore()}
    if(o.cork||o.full){const k=cork();if(k){const u=o.cork?0:o.full;g.globalAlpha=o.cork?1:Math.min(1,u*1.4);g.drawImage(k,TW/2-25,-19-(o.cork?0:(1-u)*26),50,50);g.globalAlpha=1}}
    g.drawImage(GL,-PX,-PT,CW,CH);
    if(o.full)SOLID.add(g,()=>{const x=TW*.5+Math.sin(o.t*1.3+o.i)*15,y=TH*.5+Math.sin(o.t*.9+o.i*2)*50;BAKE.flare(g,x,y,15,'#fff4c8',(.5+.5*Math.sin(o.t*3+o.i))*.9,o.t*.4)});
    if(o.sel){g.globalCompositeOperation='destination-over';for(const [w,a] of [[9,.16],[5,.3],[2.4,.9]]){g.strokeStyle='#ffd98a';g.globalAlpha=a;g.lineWidth=w;g.beginPath();g.roundRect(0,0,TW,TH,[6,6,27,27]);g.stroke()}g.globalAlpha=1;g.globalCompositeOperation='source-over'}}
  /* 藥草店背景：木牆、窗光、模糊的藥瓶；架子依試管排數畫 */
  const BG=`uniform vec4 R0,R1;float rowy(int i){return i==0?R0.x:i==1?R0.y:i==2?R0.z:i==3?R0.w:i==4?R1.x:R1.y;}
vec3 scn(vec2 p){float pl=floor(p.x/57.2);vec2 w=vec2(p.y*.0075+pl*4.3,p.x*.05);float g=wood(w);vec3 c=mix(vec3(.10,.065,.075),vec3(.27,.175,.15),g);float j=abs(fract(p.x/57.2)-.5);c*=mix(1.,.28,S(.478,.5,j));c+=vec3(.10,.07,.05)*S(.47,.455,j)*S(.44,.455,j);
  /* 斜斜灑進來的窗光 */vec2 q=mat2(1.,.0,.42,1.)*(p-vec2(30.,H*.02));float lw=S(0.,26.,q.x)*S(250.,215.,q.x)*S(H*.78,H*.5,p.y);lw*=1.-.75*S(9.,5.,abs(mod(q.x,80.)-40.));lw*=1.-.75*S(8.,4.,abs(mod(p.y,110.)-55.));c*=.62+1.15*lw*vec3(1.05,.86,.62);
  for(int i=0;i<14;i++){float f=float(i);vec2 o=vec2(h1(f+2.)*400.,h1(f*3.+5.)*H*.5);float r=9.+16.*h1(f+8.);float d=length(p-o);vec3 k=.5+.5*cos(TAU*(h1(f*1.7)+vec3(0.,.33,.67)));c+=mix(k,vec3(1.,.7,.35),.6)*S(r,r-2.5,d)*(.035+.05*S(r-5.,r,d));}
  for(int i=0;i<6;i++){float y=rowy(i);if(y<1.)continue;/* 架上的陰影、背板藥草影 */float u=p.y-y;c*=1.-.55*S(-70.,0.,u)*step(u,2.)*.8;c*=1.-.65*S(46.,14.,u)*step(14.,u);
    if(u>-6.&&u<16.){float gg=wood(vec2(p.x*.012+float(i)*5.,p.y*.055));vec3 a=mix(vec3(.30,.16,.08),vec3(.66,.40,.20),gg);float t0=S(1.,-1.,u);a*=mix(mix(.95,.42,S(0.,16.,u)),1.25,t0);a+=vec3(.55,.36,.18)*S(1.6,.2,abs(u-.6))*.7;c=mix(c,a,S(-6.,-5.,u)*S(16.,15.3,u));}}
  c*=1.-.45*S(160.,330.,length((p-vec2(200.,H*.45))*vec2(1.,.72)));return c;}`;
  /* 前擋板：試管底部插在後面 */
  const FR=`vec3 scn(vec2 p){float u=p.y/H;float g=wood(vec2(p.x*.014+2.,p.y*.05));vec3 a=mix(vec3(.36,.19,.09),vec3(.76,.47,.23),g)*mix(1.12,.5,u);a+=vec3(.7,.48,.25)*S(1.8,.2,abs(p.y-1.4))*.8;float x=abs(fract((p.x-20.)/360.*4.)-.5)*90.;vec2 n=vec2(x-0.,p.y-H*.52);float d=length(n);if(d<4.5){vec3 m=normalize(vec3(n,sqrt(max(0.,20.-d*d))));a=vec3(1.,.74,.34)*(.25+.9*max(0.,dot(m,normalize(vec3(-.5,-.6,.7)))))+pow(max(0.,dot(m,normalize(vec3(-.3,-.4,.9)))),30.)*.6;}else a*=mix(.55,1.,S(4.5,7.,length(n-vec2(.8,1.5))));return a;}`;
  function back(el,box){const cv=document.createElement('canvas'),fr=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;border-radius:inherit';fr.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;border-radius:inherit';el.insertBefore(cv,box);el.appendChild(fr);let key='';
    return{fr,sync(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!box.children.length)return;const r=cv.getBoundingClientRect(),b=box.getBoundingClientRect(),k=w/(r.width||1),ys=[...new Set([...box.children].map(q=>q.offsetTop+q.offsetHeight))].slice(0,6).map(y=>(b.top-r.top)*k+y*b.height/box.offsetHeight*k),k2=[w,h,...ys].map(q=>Math.round(q)).join();if(k2===key||PLT.wait('herb'))return;key=k2;
      const D=Math.min(2,window.devicePixelRatio||1),z=400/w;[cv,fr].forEach(q=>{q.width=w*D;q.height=h*D});const c=cv.getContext('2d'),f=fr.getContext('2d');f.scale(D,D);c.scale(D,D);const Y=ys.map(y=>(y-1)*z);while(Y.length<8)Y.push(0);
      const s=SOLID.scene('herb'+k2,h*z,BG,{R0:Y.slice(0,4),R1:Y.slice(4,8)});if(s)c.drawImage(s,0,0,w,h);const p=SOLID.scene('herbf',18,FR);if(p)ys.forEach(y=>{f.drawImage(p,0,y-3,w,18*w/400)})}}}
  /* 倒水：有厚度、有亮邊的水柱，落點水花和漣漪 */
  function pour(g,x0,y0,x1,y1,w,col,side,t,fx,dt){const q=pal(col),n=16,L=[],R=[];for(let i=0;i<=n;i++){const u=i/n,y=y0+(y1-y0)*u,x=x0+(x1-x0)*(1-Math.pow(1-u,2.4)),k=w*(.62-.22*Math.sqrt(u)+.05*Math.sin(u*13-t*30))+.4;L.push([x-k,y]);R.push([x+k,y])}
    g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));R.reverse().forEach(p=>g.lineTo(p[0],p[1]));g.closePath();const e=g.createLinearGradient(x1-w*.6,0,x1+w*.6,0);e.addColorStop(0,q.d);e.addColorStop(.25,col);e.addColorStop(.5,q.w);e.addColorStop(.7,col);e.addColorStop(1,q.d);g.fillStyle=e;g.fill();
    g.beginPath();g.ellipse(x0,y0,w*.75,w*.5,0,0,7);g.fillStyle=q.l;g.fill();g.fillStyle=q.w;g.globalAlpha=.8;g.beginPath();g.ellipse(x1,y1,w*1.5,w*.5,0,0,7);g.fill();g.globalAlpha=1;
    if(Math.random()<dt*46)fx.add({k:'drop',x:x1,y:y1-1,vx:(Math.random()-.5)*62,vy:-50-Math.random()*70,g:420,r:1+Math.random()*1.5,c:Math.random()<.4?q.l:col,l:.3})}
  const CSS='.tubes.x3{position:relative;z-index:4!important;padding:26px 8px 22px;gap:40px 15px;background:none!important;border-radius:0}.tubes.x3 .tube{background:none!important;box-shadow:none!important;border:0}.tubes.x3 .tube::before,.tubes.x3 .tube::after{display:none!important}';
  return{on:()=>SOLID.on(),paint,back,pour,css(){if(!document.getElementById('tubx3')){const s=document.createElement('style');s.id='tubx3';s.textContent=CSS;document.head.appendChild(s)}},pal}})();
