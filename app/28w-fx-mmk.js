/* ===== 遊戲中精緻畫面（四）：魔物合成堡 =====
   規則在 app/14，這裡負責畫：森林戰場場景、立體魔物／冒險者、果凍融合、各屬性攻擊光效。
   MKX.on() 是 false（不支援 WebGL）時 app/14 會走原本的畫法。 */
const MKX=(()=>{
  const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),rgb=BAKE.rgb;
  let OK=null;const on=()=>OK===null?(OK=BAKE.ok()&&!!scene0()):OK;
  /* ---------- 場景：夜晚森林＋石板路＋城牆，一次算好 ---------- */
  const TOP=288,SCNSRC=`uniform vec2 R;
#define S(a,b,x) smoothstep(a,b,x)
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+37.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+11.3;a*=.5;}return s;}
/* 圓角石頭：回傳 高度, 編號 */
vec2 stone(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g)*.62+.19;float d=length(g+o-f);if(d<a){b=a;a=d;id=i+g;}else b=min(b,d);}return vec2(S(.03,.30,b-a),h1(id+3.1));}
float road(vec2 p){float w=150.+14.*sin(p.y*.021)+22.*(fb(p*.022)-.5);return S(12.,-10.,abs(p.x-200.)-w);}
float hgt(vec2 p){float r=road(p);vec2 s=stone(p/25.+.25*vec2(ns(p*.03),ns(p*.03+9.)));float g=fb(p*.09)*.55+ns(p*vec2(.55,.28))*.30;return mix(g,.35+s.x*(.62+.3*s.y)+ns(p*.5)*.10,r);}
/* 牆：x 牆面磚高度 */
vec3 brick(vec2 p,vec2 b){p/=b;float r=floor(p.y);p.x+=mod(r,2.)*.5+h1(vec2(r,4.))*.2;vec2 i=vec2(floor(p.x),r),f=fract(p);vec2 q=min(f,1.-f)*b;float e=S(.4,4.2,min(q.x,q.y));return vec3(e,h1(i),f.y);}
void main(){
  vec2 p=vec2((v.x*.5+.5)*400.,(.5-v.y*.5)*928.-288.);vec3 c;
  /* 森林外圍 y<0：月夜、三層樹影、薄霧 */
  if(p.y<14.){
    float k=(p.y+288.)/302.;vec3 sky=mix(vec3(.05,.06,.19),vec3(.20,.17,.42),k);sky+=vec3(.20,.12,.30)*fb(p*vec2(.008,.018)+3.)*k;
    float st=h1(floor(p*1.1));sky+=S(.9968,1.,st)*(1.-k)*vec3(.9,.95,1.);
    vec2 m=(p-vec2(292.,-58.))*1.35;float md=length(m);float disc=S(33.,31.6,md);float cr=fb(m*.09+4.);sky=mix(sky,vec3(1.,.95,.80)*(.80+.30*cr)*(.86+.14*dot(normalize(vec3(m,26.)),vec3(-.4,-.4,.8))),disc);
    sky+=(1.-disc)*vec3(.75,.68,.95)*(exp(-(md-32.)*.030)*.42+exp(-(md-32.)*.009)*.16);
    c=sky;
    for(int i=0;i<4;i++){float f=float(i);float ba=-40.+f*15.,sc=.046-.007*f,x=p.x*sc+f*7.3;float id=floor(x),u=fract(x)-.5;float H=(40.+26.*h1(vec2(id,f)));float yy=(p.y-(ba-H*.55))/H;
      float tri=.0;float wv=.44*yy+.07*(1.-fract(yy*5.))*step(0.,yy);tri=S(.03,-.03,abs(u+.10*(h1(vec2(id,f+8.))-.5))-wv)*step(0.,yy);tri=max(tri,S(-2.,3.,p.y-ba-H*.34));
      /* 中間讓出路 */ float gap=S(24.+f*30.,44.+f*36.,abs(p.x-200.)+6.*sin(p.y*.09+f));tri*=mix(1.,gap,step(.5,f));
      vec3 tc=mix(vec3(.20,.19,.44),vec3(.035,.075,.105),f/3.);tc+=vec3(.16,.18,.30)*(.5+.5*sin(u*9.+yy*22.))*S(.9,.1,yy)*(.55-f*.1);tc+=vec3(.10,.12,.2)*S(.0,-.25,u)*(1.-f/4.)*.5;c=mix(c,tc,tri);
      c=mix(c,vec3(.36,.34,.66),.22*S(ba-6.,ba+30.,p.y)*(1.-f*.25));}
  }
  float gy=S(-8.,14.,p.y+10.*(fb(p*.04)-.5));
  if(p.y>-60.&&p.y<366.){
    float e=.9;float h=hgt(p);vec2 g=vec2(hgt(p+vec2(e,0))-h,hgt(p+vec2(0,e))-h)/e;float r=road(p);
    vec3 n=normalize(vec3(-g*mix(2.6,4.6,r),1.));vec3 l=normalize(vec3(.50,-.62,.62));float df=max(0.,dot(n,l));float sp=pow(max(0.,dot(n,normalize(l+vec3(0,0,1)))),26.);
    vec2 s=stone(p/25.+.25*vec2(ns(p*.03),ns(p*.03+9.)));
    vec3 gr=mix(vec3(.05,.17,.13),vec3(.13,.33,.17),fb(p*.05+2.));gr=mix(gr,vec3(.20,.40,.20),S(.58,.8,ns(p*vec2(.6,.22))));
    vec3 ro=mix(vec3(.23,.22,.34),vec3(.41,.37,.48),s.y);ro=mix(ro,vec3(.18,.30,.21),S(.52,.70,fb(p*.035+5.))*.65);ro*=mix(.30,1.,S(.0,.5,s.x));
    vec3 q=mix(gr,ro,r);q*=.34+1.18*df;q+=sp*vec3(.55,.60,.95)*mix(.10,.42,r);
    /* 樹蔭漏下來的月光 */
    float mo=S(.46,.66,fb(p*.013+vec2(1.7,4.)));q*=mix(vec3(.62,.64,.88),vec3(1.12,1.10,1.18),mo);
    /* 路邊小花 */
    vec2 fi=floor(p/9.),fp=fract(p/9.)-.5-(h2(fi)-.5)*.5;float fh=h1(fi+6.);float fl=step(.93,fh)*(1.-r);float fd=length(fp);q=mix(q,mix(vec3(1.,.62,.80),vec3(.72,.66,1.),step(.965,fh)),fl*S(.21,.13,fd));q=mix(q,vec3(1.,.92,.55),fl*S(.08,.04,fd));
    q*=mix(.72,1.,S(0.,70.,p.x)*S(400.,330.,p.x));q=mix(q,vec3(.22,.21,.46),S(70.,-30.,p.y)*.55);
    q*=1.-.55*S(318.,352.,p.y);
    c=p.y<14.?mix(c,q,gy):q;}
  /* 城牆：垛口、牆面、頂面受月光 */
  float mx=mod(p.x+4.,44.);bool mer=mx<30.;float ty=mer?338.:352.;
  if(p.y>ty){vec3 b=brick(p-vec2(0,ty),vec2(31.,14.));float n=fb(p*.12);vec3 w=mix(vec3(.34,.30,.47),vec3(.50,.44,.62),b.y)*(.80+.4*n);w*=mix(.34,1.,b.x);w+=vec3(.22,.22,.34)*S(.30,.02,b.z)*b.x;
    float d=p.y-ty;if(d<9.){w=mix(vec3(.62,.58,.80),vec3(.72,.68,.90),n)*(mer&&(mx<2.||mx>28.)?.6:1.);w*=mix(1.12,.86,d/9.);}else w*=mix(.62,1.,S(9.,15.,d));
    w*=mix(1.,.52,S(372.,405.,p.y));w=mix(w,vec3(.18,.32,.22),S(.60,.74,fb(p*.045+8.))*.55*step(9.,d));c=w;}
  /* 城內：深色大石板，暖光 */
  if(p.y>404.){vec2 q=p-vec2(0,404.);vec3 b=brick(q,vec2(58.,34.));float n=fb(p*.07);vec3 w=mix(vec3(.13,.11,.21),vec3(.19,.16,.28),b.y)*(.75+.5*n);w*=mix(.45,1.,b.x);w+=vec3(.08,.07,.14)*S(.14,.0,b.z)*b.x;
    w*=1.+.35*S(180.,20.,abs(p.x-200.)*.6+abs(p.y-490.));w*=mix(.35,1.,S(0.,22.,q.y));w*=mix(1.,.45,S(560.,640.,p.y));c=w;}
  c=c/(1.+c*.12)*1.08;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
  let SC=null;function scene0(){if(SC)return SC;const s=BAKE.run('mmkscn',SCNSRC,800,1856,{R:[800,1856]});if(!s)return null;SC=BAKE.can(800,1856);SC.getContext('2d').drawImage(s,0,0);return SC}
  /* ---------- 圖集 ---------- */
  const MC=['#ff6f61','#8ac926','#4cc9f0','#ffd166','#f8961e','#ff8a3c'];
  const EN={soldier:[10,'#4c7fd0'],scout:[11,'#6fae2e'],tank:[12,'#7d8fd8'],thief:[13,'#6a5a9a'],boss:[14,'#ff4d6d']};
  const monS=(k,lv,atk)=>k===1?SLIMB.get(MC[1],lv,168,atk):BEASTB.get(k,MC[k],lv,168,atk),foeS=(k,atk)=>HEROB.get(EN[k][0],EN[k][1],k==='boss'?248:176,atk);
  const need=s=>{if(s.done<s.n&&!s.q){s.q=1;BAKE.QJ.push(s)}return s};
  function shadow(c,x,y,rx,ry,a){const g=c.globalAlpha;c.globalAlpha=g*a;c.drawImage(shd(),x-rx,y-ry,rx*2,ry*2);c.globalAlpha=g}
  let SH=null;function shd(){if(!SH){SH=BAKE.can(64);const x=SH.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#000');g.addColorStop(.55,'#000a');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64)}return SH}
  const add=(c,f)=>{const o=c.globalCompositeOperation;c.globalCompositeOperation='lighter';f();c.globalCompositeOperation=o};
  /* 一隻魔物：q=壓扁彈性（正=扁），a=攻擊剩餘時間 */
  function mon(c,t,lv,x,y,tm,a,o){o=o||{};if(!on())return false;const k=o.fz?5:t,R=o.fz?(12+lv*1.7)*1.02:t===1?15.6+lv*1.2:(15.6+lv*1.1)*(t===3&&lv<4?1.12:1),E=MONB.ext(k)*R,SA=monS(k,lv,1),S=a>0&&SA.im[0]?SA:monS(k,lv);/* 攻擊姿勢還沒烘好就先用平常的，不臨時卡一下 */need(S);need(SA);if(!S.at(0))return false;
    const br=Math.sin(tm*3.1+x*.7+y)*.018,q=(o.q||0)+br-(a>0?.10:0),w=E*2*(1+q*.8),h=E*2*(1-q),fly=t===2||t===3?3+Math.sin(tm*2.4+x)*2:0,by=y+R*1.02;
    shadow(c,x,by-1,R*(1.05-fly*.03),R*.30,.55);
    if(lv>=4||o.fz)add(c,()=>{BAKE.glow(c,x,y,R*(2.1+.15*Math.sin(tm*3)),lv===5?'#ffd166':MC[k],lv===5?.55:.4)});
    S.draw(c,(tm*(t===1&&!o.fz?.8:1.15)+x*.013+y*.02)*S.n,x-w/2,by+E*.02-fly-h*.5-E*(1.02-q)*.5-(a>0?3:0),w,h);
    if(o.hot>0)add(c,()=>{c.globalAlpha=Math.min(1,o.hot);for(let i=0;i<2;i++)S.draw(c,0,x-w/2,by+E*.02-fly-h*.5-E*(1.02-q)*.5,w,h);c.globalAlpha=1});
    return true}
  function foe(c,e,tm){if(!on())return false;const R=e.R*(e.kind==='boss'?1.35:1.68),S=foeS(e.kind,0),SA=foeS(e.kind,1);need(S);need(SA);if(!S.at(0))return false;
    const x=e.x,y=e.y,E=R*1.62,in0=clamp((y+20)/34,0,1);if(in0<=0)return true;c.save();c.globalAlpha=in0;
    shadow(c,x,y+R*.92,R*.75,R*.24,.6);
    if(e.kind==='boss'){add(c,()=>BAKE.glow(c,x,y,R*2.2,'#ff4d6d',.38+.1*Math.sin(tm*4)));if(e.ch>5.5)add(c,()=>{for(let i=1;i<4;i++)BAKE.glow(c,x,y-i*12,R*1.3,'#ff9f40',.4/i)})}
    const at=e.atk&&Math.sin(tm*9+e.ph)>0,s=at&&SA.im[0]?SA:S,sq=e.fl>0?.10:0,dy=at?3:0,w=E*2*(1+sq),h=E*2*(1-sq);
    const px=x-w/2,py=y+dy-h/2-E*.03+E*sq,f=(tm*(e.kind==='scout'||e.kind==='thief'?1.9:1.2)*(e.slow>0?.5:1)+e.ph)*HEROB.FR;
    s.draw(c,f,px,py,w,h);
    if(e.fl>0)add(c,()=>{c.globalAlpha=in0*Math.min(1,e.fl*9);s.draw(c,f,px,py,w,h);s.draw(c,f,px,py,w,h);c.globalAlpha=in0});
    if(e.slow>0){/* 結霜：冰藍疊色＋腳邊冰晶 */add(c,()=>{c.globalAlpha=in0*.26;c.drawImage(tint(s,'#3aa8ff'),px,py,w,h);c.globalAlpha=in0;BAKE.glow(c,x,y+R*.7,R*1.1,'#4cc9f0',.55)});for(let i=0;i<4;i++){const a=-1.15+i*.75;ice(c,x+a*R*.72,y+R*(.92-Math.abs(a)*.16),R*(.34-.07*Math.abs(a)),a*.35)}}
    c.restore();
    if(e.hp<e.mhp){const w2=R*1.7,bx=x-w2/2,by=y-R*(e.kind==='boss'?1.5:1.4)-5;c.fillStyle='#0a0614c0';c.beginPath();c.roundRect(bx-1.5,by-1.5,w2+3,7,3.5);c.fill();const p=clamp(e.hp/e.mhp,0,1);if(p>0){c.fillStyle=e.kind==='boss'?'#ff4d6d':p>.5?'#8fdc4a':p>.25?'#ffc14a':'#ff6f61';c.beginPath();c.roundRect(bx,by,Math.max(4,w2*p),4,2);c.fill();c.fillStyle='#ffffff66';c.fillRect(bx+2,by+.6,Math.max(0,w2*p-4),1)}}
    return true}
  const TN=new Map();function tint(s,col){const im=s.at(0);let r=TN.get(im);if(!r){r=BAKE.can(im.width);const x=r.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,r.width,r.width);TN.set(im,r)}return r}
  function ice(c,x,y,h,rot){c.save();c.translate(x,y);c.rotate(rot||0);c.beginPath();c.moveTo(0,-h*1.5);c.lineTo(h*.38,-h*.5);c.lineTo(h*.22,h*.3);c.lineTo(-h*.22,h*.3);c.lineTo(-h*.38,-h*.5);c.closePath();const g=c.createLinearGradient(-h*.4,-h,h*.4,h*.3);g.addColorStop(0,'#f4fdff');g.addColorStop(.5,'#8fdcff');g.addColorStop(1,'#3a8fe0');c.fillStyle=g;c.fill();c.beginPath();c.moveTo(0,-h*1.5);c.lineTo(h*.05,-h*.4);c.lineTo(-h*.38,-h*.5);c.closePath();c.fillStyle='#ffffffb0';c.fill();c.restore()}
  /* ---------- 果凍：兩團黏液之間會牽出一段脖子（變形球的外切貝茲曲線） ---------- */
  function goo(c,x1,y1,r1,x2,y2,r2,col,a){
    const d=Math.hypot(x2-x1,y2-y1),mx=(r1+r2)*3.4;c.save();c.globalAlpha=a===undefined?1:a;c.beginPath();
    c.arc(x1,y1,r1,0,TAU);c.closePath();c.moveTo(x2+r2,y2);c.arc(x2,y2,r2,0,TAU);
    if(d>Math.abs(r1-r2)&&d<mx){const v=.5*(1-d/mx)+.26,ac=q=>Math.acos(clamp(q,-1,1));let u1=0,u2=0;if(d<r1+r2){u1=ac((r1*r1+d*d-r2*r2)/(2*r1*d));u2=ac((r2*r2+d*d-r1*r1)/(2*r2*d))}
      const g=Math.atan2(y2-y1,x2-x1),m=ac((r1-r2)/d),A1=g+u1+(m-u1)*v,B1=g-u1-(m-u1)*v,A2=g+Math.PI-u2-(Math.PI-u2-m)*v,B2=g-Math.PI+u2+(Math.PI-u2-m)*v;
      const P=(x,y,r,q)=>[x+Math.cos(q)*r,y+Math.sin(q)*r],a1=P(x1,y1,r1,A1),b1=P(x1,y1,r1,B1),a2=P(x2,y2,r2,A2),b2=P(x2,y2,r2,B2);
      const D2=Math.min(v*2.4,Math.hypot(a1[0]-a2[0],a1[1]-a2[1])/(r1+r2))*Math.min(1,d*2/(r1+r2)),h1=r1*D2,h2=r2*D2,H=Math.PI/2;
      const p1=P(a1[0],a1[1],h1,A1-H),p2=P(a2[0],a2[1],h2,A2+H),p3=P(b2[0],b2[1],h2,B2-H),p4=P(b1[0],b1[1],h1,B1+H);
      c.moveTo(...a1);c.bezierCurveTo(...p1,...p2,...a2);c.lineTo(...b2);c.bezierCurveTo(...p3,...p4,...b1);c.closePath()}
    const X=(x1+x2)/2,Y=(y1+y2)/2,RR=d/2+Math.max(r1,r2),g=c.createRadialGradient(X-RR*.25,Y-RR*.45,RR*.05,X,Y,RR*1.05);g.addColorStop(0,shade(col,.62));g.addColorStop(.42,shade(col,.12));g.addColorStop(.82,shade(col,-.22));g.addColorStop(1,shade(col,.25));
    c.fillStyle=g;c.shadowColor=col;c.shadowBlur=14;c.fill('nonzero');c.shadowBlur=0;
    /* 果凍的濕亮反光 */
    c.globalAlpha*=.85;[[x1,y1,r1],[x2,y2,r2]].forEach(([x,y,r])=>{c.fillStyle='#ffffffcc';c.beginPath();c.ellipse(x-r*.34,y-r*.46,r*.26,r*.13,-.55,0,TAU);c.fill();c.fillStyle='#ffffff40';c.beginPath();c.ellipse(x+r*.1,y+r*.55,r*.45,r*.16,0,0,TAU);c.fill()});c.restore()}
  /* ---------- 特效層：每場一份 ---------- */
  function fx(){
    const P=[],L=[],SEEN=new Map(),ZS=new WeakSet(),q=()=>QG.q<.75?.5:1;let decals=[];
    const pt=o=>{if(P.length<300*q())P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:0,r:4,c:'#ffffff',l:.5},o,{m:o.l||.5}))};
    const lay=o=>L.push(Object.assign({l:.4},o,{m:o.l||.4}));
    const spray=(x,y,n,v,cs,o)=>{n*=q();for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(.3,1)*v;pt(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rand(.25,.6),r:rand(1.6,4),c:cs[i%cs.length],dr:3},o||{}))}};
    const F={
      hit(t,x,y,lv,fz){
        if(fz){lay({k:'burst',x,y,R:48,c:'#ff7a2c',l:.42});lay({k:'shock',x,y,R:54,c:'#ffb35c',l:.4});spray(x,y,20,240,['#ffd166','#ff7a3c','#ff4d2c'],{g:260});decals.push({k:'lava',x,y,r:34,l:2.2,m:2.2,s:Math.random()*9})}
        else if(t===0){lay({k:'burst',x,y,R:20+lv*3,c:'#ff8a3c',l:.26});spray(x,y,7,150,['#ffd166','#ff7a3c'],{g:160})}
        else if(t===1){const R=34+lv*2;lay({k:'splash',x,y,R,c:'#8ac926',l:.5,n:9,s:Math.random()*9});spray(x,y,8,170,['#d6ff6a','#8ac926'],{g:420,bl:1,r:3.2});decals.push({k:'acid',x,y,r:R*.72,l:1.3,m:1.3,s:Math.random()*9})}
        else if(t===2){lay({k:'frost',x,y,R:24+lv*3,l:.5,s:Math.random()*3});for(let i=0;i<7*q();i++){const a=rand(0,TAU),v=rand(50,150);pt({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rand(.3,.55),r:rand(3,5.5),ic:1,rt:a,g:120,dr:2})}}
        else{lay({k:'burst',x,y,R:18,c:'#ffd166',l:.24});spray(x,y,6,130,['#ffd166','#fff3b0'])}},
      die(e){const x=e.x,y=e.y,b=e.k==='boss';lay({k:'burst',x,y,R:b?80:24,c:'#b79bff',l:b?.7:.34});
        for(let i=0;i<(b?22:4);i++)pt({x:x+rand(-9,9),y:y+rand(-9,6),vx:rand(-50,50),vy:rand(-90,-20),l:rand(.8,1.15),r:rand(3,5),c:i%3?'#b79bff':'#e9dcff',soul:1});
        for(let i=0;i<(b?16:5)*q();i++)pt({x,y:y+8,vx:rand(-60,60),vy:rand(-40,-5),l:rand(.4,.8),r:rand(6,12),smoke:1,c:'#6d5f8f',dr:2})},
      merge(m,x,y,col,lv,tw){lay({k:'shock',x,y,R:tw?76:50,c:col,l:.5,dl:.17});if(lv>=4||tw)lay({k:'rays',x,y,R:tw||lv===5?84:62,c:lv===5?'#ffd166':col,l:.9,dl:.15});
        for(let i=0;i<(tw?18:11)*q();i++){const a=i/11*TAU+rand(-.2,.2),v=rand(90,190);pt({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:520,l:rand(.4,.65),r:rand(2.4,5),c:col,jel:1,dl:.17})}
        spray(x,y,10,180,['#ffffff',col],{dl:.17})},
      summon(x,y,col){lay({k:'circle',x,y:y+12,R:32,c:col,l:.6});for(let i=0;i<9;i++)pt({x:x+rand(-20,20),y:y+rand(4,18),vy:rand(-120,-50),l:rand(.35,.7),r:rand(1.6,3.4),c:i%2?col:'#ffffff'})},
      gift(x,y){lay({k:'rays',x,y,R:60,c:'#ffd166',l:.9});spray(x,y,16,170,['#ffd166','#fff3b0'],{g:200})},
      coin(x,y){for(let i=0;i<4;i++)pt({x:x+rand(-6,6),y,vx:rand(-40,40),vy:rand(-130,-70),g:320,l:.55,r:3,c:'#ffd166',tw:1})},
      wall(x,y){spray(x,y,5,100,['#c9b8ff','#ffffff'],{g:300});pt({x,y,vy:-20,l:.5,r:11,smoke:1,c:'#8a7fb0'})},
      boom(x,y,R){lay({k:'burst',x,y,R:R*1.1,c:'#ff8a3c',l:.5});lay({k:'shock',x,y,R:R*1.15,c:'#ffd166',l:.45});spray(x,y,18,260,['#ffd166','#ff7a3c'],{g:300});decals.push({k:'lava',x,y,r:R*.7,l:2.2,m:2.2,s:Math.random()*9})},
      seal(x,y){lay({k:'circle',x,y:y+10,R:36,c:'#ff4d6d',l:.9});spray(x,y,10,120,['#ff4d6d'])},
      meteors(){for(let i=0;i<12;i++){const x=rand(40,360),y=rand(70,325);lay({k:'met',x,y,l:.55+i*.055,at:.42,c:'#ff8a3c'})}},
      update(dt,G){dt=Math.max(0,dt);
        /* 彈道消失＝命中，在那裡放命中光效（不用改規則） */
        for(const p of G.P){SEEN.set(p,1);const x=PX2(p),y=PY2(p),k=dt*60*q();
          if(p.t===0||p.lv&&p.sp===2.2){for(let i=0;i<1.6*k;i++)pt({x:x+rand(-2,2),y:y+rand(-2,2),vx:rand(-18,18),vy:rand(10,60),l:rand(.16,.34),r:rand(2.4,5)+p.lv*.4,c:Math.random()<.5?'#ff8a3c':'#ffd166',fire:1})}
          else if(p.t===1){if(Math.random()<.35*k)pt({x,y,vy:30,g:300,l:.4,r:rand(1.6,3),c:'#a8e04a',jel:1})}
          else if(p.t===2){if(Math.random()<.7*k)pt({x:x+rand(-3,3),y:y+rand(-3,3),vx:rand(-12,12),vy:rand(6,30),l:rand(.3,.55),r:rand(1.4,2.6),c:'#bfefff',tw:1})}
          else if(Math.random()<.4*k)pt({x,y,l:.3,r:2.4,c:'#ffe9a8',tw:1})}
        for(const p of SEEN.keys())if(p.done||!G.P.includes(p)){SEEN.delete(p);F.hit(p.t,p.tx,p.ty,p.lv,p.sp===2.2)}
        for(const z of G.Z)if(!ZS.has(z)){ZS.add(z);z.sd=Math.random()*99;lay({k:'burst',x:z.x2,y:z.y2,R:22,c:'#ffd166',l:.24});spray(z.x2,z.y2,6,190,['#fff7d0','#ffd166'],{stk:1})}
        for(let i=P.length-1;i>=0;i--){const p=P[i];if(p.dl>0){p.dl-=dt;continue}p.l-=dt;if(p.l<=0){P.splice(i,1);continue}
          if(p.soul&&p.l<p.m*.72){const k=1-p.l/(p.m*.72);p.vx+=(122-p.x)*dt*30*k;p.vy+=(598-p.y)*dt*30*k;p.vx*=1-5*dt;p.vy*=1-5*dt}
          const d=Math.max(0,1-p.dr*dt);p.vx*=d;p.vy=p.vy*d+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
        for(let i=L.length-1;i>=0;i--){const f=L[i];if(f.dl>0){f.dl-=dt;continue}f.l-=dt;if(f.k==='met'&&!f.hit&&f.l<f.at){f.hit=1;f.l=.38;f.m=.38;F.boom(f.x,f.y,26)}if(f.l<=0)L.splice(i,1)}
        decals.forEach(d=>d.l-=dt);decals=decals.filter(d=>d.l>0).slice(-14)},
      ground(c,tm){for(const d of decals){const k=Math.min(1,d.l/d.m*2);c.save();c.translate(d.x,d.y+6);c.scale(1,.62);
          if(d.k==='acid'){c.globalAlpha=k*.72;c.beginPath();for(let i=0;i<=14;i++){const a=i/14*TAU,r=d.r*(.82+.18*Math.sin(a*3+d.s)+.05*Math.sin(tm*5+a*5));i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(r,0)}c.closePath();const g=c.createRadialGradient(-d.r*.2,-d.r*.3,1,0,0,d.r);g.addColorStop(0,'#e2ff7a');g.addColorStop(.6,'#7ec41e');g.addColorStop(1,'#3f7a10');c.fillStyle=g;c.fill();c.lineWidth=1.6;c.strokeStyle='#d6ff6a';c.stroke();
            for(let i=0;i<4;i++){const u=Math.abs(tm*1.3+i*.27+d.s)%1,a=i*2.1+d.s;c.globalAlpha=k*(1-u)*.9;c.beginPath();c.arc(Math.cos(a)*d.r*.5,Math.sin(a)*d.r*.45,1+u*4.5,0,TAU);c.lineWidth=1.2;c.strokeStyle='#f4ffc8';c.stroke()}}
          else{/* 焦黑坑洞，中間還紅熱，邊緣有餘燼 */c.globalAlpha=k*.8;c.drawImage(shd(),-d.r*1.25,-d.r*1.25,d.r*2.5,d.r*2.5);c.globalCompositeOperation='lighter';c.globalAlpha=1;for(let i=0;i<6;i++){const a=i*2.4+d.s,r=d.r*(.18+.09*i),f=.7+.3*Math.sin(tm*6+i*2);BAKE.glow(c,Math.cos(a)*r,Math.sin(a)*r,d.r*(.42-.04*i),i%2?'#ff4d1c':'#ff8a3c',k*k*.8*f)}for(let i=0;i<6;i++){const a=i*1.7+d.s*3,r=d.r*(.55+.4*((i*.37)%1));BAKE.glow(c,Math.cos(a)*r,Math.sin(a)*r,3.4,'#ffd166',k*(.5+.5*Math.sin(tm*9+i)))}BAKE.glow(c,0,0,d.r*.95,'#ff5a1c',k*k*.7)}
          c.restore()}},
      shots(c,G,tm){for(const p of G.P){const x=PX2(p),y=PY2(p),x0=PX2(p,-.05),y0=PY2(p,-.05),an=Math.atan2(y-y0,x-x0),r=4+p.lv,fz=p.sp===2.2;
          if(p.t===0||fz){add(c,()=>{const R=fz?r*1.9:r;BAKE.glow(c,x,y,R*5.4,'#ff5a1c',.55);for(let i=5;i>0;i--)BAKE.glow(c,x-Math.cos(an)*R*i*.62,y-Math.sin(an)*R*i*.62,R*(2-.24*i),i>2?'#ff5a1c':'#ff9a3c',.85-i*.1);BAKE.glow(c,x,y,R*2.1,'#ffd166',1);BAKE.glow(c,x,y,R*1.25,'#ffffff',1)})}
          else if(p.t===1){add(c,()=>BAKE.glow(c,x,y,r*3.4,'#8ac926',.6));const w=Math.sin(tm*22+p.sx)*.14;c.save();c.translate(x,y);c.rotate(an);c.scale(1.18+w,.9-w);const R=r+3,g=c.createRadialGradient(-R*.2,-R*.4,R*.1,0,0,R*1.05);g.addColorStop(0,'#f4ffc8');g.addColorStop(.45,'#a4e02e');g.addColorStop(.85,'#5a9a12');g.addColorStop(1,'#d6ff6a');c.fillStyle=g;c.beginPath();c.moveTo(-R*1.7,0);c.quadraticCurveTo(-R*.7,-R,0,-R);c.arc(0,0,R,-Math.PI/2,Math.PI/2);c.quadraticCurveTo(-R*.7,R,-R*1.7,0);c.fill();c.fillStyle='#ffffffd0';c.beginPath();c.ellipse(-R*.1,-R*.45,R*.34,R*.16,-.2,0,TAU);c.fill();c.restore()}
          else if(p.t===2){add(c,()=>{BAKE.glow(c,x,y,r*4,'#4cc9f0',.7);for(let i=1;i<6;i++)BAKE.glow(c,x-Math.cos(an)*r*i*.9,y-Math.sin(an)*r*i*.9,r*(1.7-i*.22),'#8fdcff',.6-i*.09)});ice(c,x-Math.cos(an)*r*.8,y-Math.sin(an)*r*.8,r*1.55,an+Math.PI/2)}
          else{add(c,()=>BAKE.glow(c,x,y,r*3.2,'#ffd166',.6));const s=Math.cos(tm*16+p.sx);c.save();c.translate(x,y);c.scale(Math.max(.18,Math.abs(s)),1);SP.coin(c,0,0,r+1.5);c.restore();if(s>.9)add(c,()=>BAKE.flare(c,x,y-2,r*2.6,'#ffd166',.9))}}
        /* 閃電：主幹＋分岔，三層粗細做出光暈 */
        if(G.Z.length)add(c,()=>{for(const z of G.Z){const k=Math.min(1,z.l/.1),B=[bolt(z.x1,z.y1,z.x2,z.y2,16)],m=B[0][B[0].length*.45|0];const a=Math.atan2(z.y2-z.y1,z.x2-z.x1)+rand(-.9,.9);B.push(bolt(m[0],m[1],m[0]+Math.cos(a)*34,m[1]+Math.sin(a)*34,8));
            [[15,'#ff9f2c',.16],[7,'#ffc93c',.5],[2.6,'#fffbe6',1]].forEach(([w,cl,al])=>B.forEach((b,j)=>{c.globalAlpha=k*al*(j?.7:1);c.lineWidth=w*(j?.55:1);c.strokeStyle=cl;c.lineJoin=c.lineCap='round';c.beginPath();b.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}));c.globalAlpha=1;BAKE.glow(c,z.x2,z.y2,34,'#ffd166',k*.9)}})},
      top(c,tm){
        for(const p of P)if(p.smoke&&!(p.dl>0)){const k=p.l/p.m;c.globalAlpha=k*.30;const R=p.r*(2.2-k);c.drawImage(BAKE.dot(p.c),p.x-R,p.y-R,R*2,R*2)}
        for(const p of P)if((p.jel||p.bl||p.ic)&&!(p.dl>0)){const k=p.l/p.m;c.globalAlpha=Math.min(1,k*2.5);if(p.ic)ice(c,p.x,p.y,p.r,p.rt+p.l*6);else{const R=p.r*(.5+k*.5);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,R,0,TAU);c.fill();c.fillStyle='#ffffffc0';c.beginPath();c.arc(p.x-R*.3,p.y-R*.35,R*.32,0,TAU);c.fill()}}
        c.globalAlpha=1;
        add(c,()=>{for(const p of P){if(p.smoke||p.jel||p.bl||p.ic||p.dl>0)continue;const k=p.l/p.m;
            if(p.soul){BAKE.glow(c,p.x,p.y,p.r*3,p.c,Math.min(1,k*3)*.9);BAKE.glow(c,p.x,p.y,p.r*1.1,'#ffffff',Math.min(1,k*3));for(let i=1;i<4;i++)BAKE.glow(c,p.x-p.vx*.016*i,p.y-p.vy*.016*i,p.r*(2.2-i*.4),p.c,.4)}
            else if(p.stk){c.globalAlpha=k;c.strokeStyle=p.c;c.lineWidth=p.r*.5;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.06,p.y-p.vy*.06);c.stroke();c.globalAlpha=1}
            else BAKE.glow(c,p.x,p.y,p.r*(p.fire?1.2+k*1.3:1.2+k),p.c,Math.min(1,k*(p.fire?1.1:1.8))*(p.tw?.6+.4*Math.sin(p.l*38):1))}
          for(const f of L){if(f.dl>0)continue;const k=Math.max(0,f.l/f.m),e=1-k,o=1-Math.pow(1-e,3);
            if(f.k==='burst'){BAKE.glow(c,f.x,f.y,f.R*(.8+o*.9),f.c,k);BAKE.glow(c,f.x,f.y,f.R*.5*k+2,'#ffffff',k*.85);BAKE.flare(c,f.x,f.y,f.R*(1.2+o*.8),f.c,k*k,f.R)}
            else if(f.k==='shock'){c.globalAlpha=k*.9;c.beginPath();c.ellipse(f.x,f.y,f.R*o,f.R*o*.8,0,0,TAU);c.lineWidth=8*k+.5;c.strokeStyle=f.c+'99';c.stroke();c.lineWidth=2.4*k+.3;c.strokeStyle='#ffffff';c.stroke();c.globalAlpha=1}
            else if(f.k==='splash'){for(let i=0;i<f.n;i++){const a=i/f.n*TAU+f.s,r=f.R*o*(.7+.3*Math.sin(i*4+f.s));BAKE.glow(c,f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.75-Math.sin(e*Math.PI)*9,7*k+2,'#c6f26b',k)}BAKE.glow(c,f.x,f.y,f.R*(1.2),'#8ac926',k*.9);BAKE.glow(c,f.x,f.y,f.R*.4,'#f4ffc8',k)}
            else if(f.k==='frost'){BAKE.glow(c,f.x,f.y,f.R*1.3,'#4cc9f0',k*.9);c.save();c.translate(f.x,f.y);c.rotate(f.s);c.globalAlpha=k;c.strokeStyle='#dff8ff';c.lineCap='round';for(let i=0;i<6;i++){c.rotate(TAU/6);const r=f.R*o;c.lineWidth=2.2*k+.4;c.beginPath();c.moveTo(r*.15,0);c.lineTo(r,0);[.5,.75].forEach(u=>{c.moveTo(r*u,0);c.lineTo(r*(u+.18),r*.18);c.moveTo(r*u,0);c.lineTo(r*(u+.18),-r*.18)});c.stroke()}c.restore()}
            else if(f.k==='rays'){c.save();c.translate(f.x,f.y);c.rotate(e*.9);const a=Math.sin(Math.min(1,e*1.25)*Math.PI);c.globalAlpha=a*.75;for(let i=0;i<10;i++){c.rotate(TAU/10);const r=f.R*(i%2?1:.72)*(.6+o*.5),g=c.createLinearGradient(0,0,0,-r);g.addColorStop(0,f.c);g.addColorStop(1,f.c+'00');c.fillStyle=g;c.beginPath();c.moveTo(-2,0);c.lineTo(-r*.13,-r);c.lineTo(r*.13,-r);c.lineTo(2,0);c.fill()}c.restore();BAKE.glow(c,f.x,f.y,f.R*.7,f.c,a*.8)}
            else if(f.k==='circle'){const R=f.R*(.55+o*.45);c.save();c.translate(f.x,f.y);c.scale(1,.42);c.globalAlpha=Math.min(1,k*1.6);c.strokeStyle=f.c;c.lineWidth=2.6;c.beginPath();c.arc(0,0,R,0,TAU);c.moveTo(R*.74,0);c.arc(0,0,R*.74,0,TAU);c.stroke();c.rotate(e*2.4);c.lineWidth=1.6;c.strokeStyle='#ffffff';c.beginPath();for(let i=0;i<=5;i++){const a=i*2*TAU/5;i?c.lineTo(Math.cos(a)*R*.74,Math.sin(a)*R*.74):c.moveTo(R*.74,0)}c.stroke();c.restore();BAKE.glow(c,f.x,f.y,R*1.1,f.c,k*.7);
              const g=c.createLinearGradient(0,f.y,0,f.y-58);g.addColorStop(0,f.c+'aa');g.addColorStop(1,f.c+'00');c.globalAlpha=k*.7;c.fillStyle=g;c.fillRect(f.x-R*.72,f.y-58,R*1.44,58);c.globalAlpha=1}
            else if(f.k==='met'&&!f.hit){const u=clamp((f.l-f.at)/.42,0,1);if(u<1){const X=f.x+u*120,Y=f.y-u*330;for(let i=9;i>0;i--)BAKE.glow(c,X+i*5,Y-i*13,17-i*1.35,i>4?'#ff3c1c':'#ff8a3c',.95-i*.07);BAKE.glow(c,X,Y,26,'#ff8a3c',1);BAKE.glow(c,X,Y,12,'#ffffff',1);BAKE.glow(c,f.x,f.y,30*(1-u),'#ff5a1c',.7)}}}})},
      drop:()=>{P.length=L.length=0}};
    const PX2=(p,o)=>p.sx+(p.tx-p.sx)*(p.p+(o||0)),PY2=(p,o)=>{const k=p.p+(o||0);return p.sy+(p.ty-p.sy)*k-(p.t===1?Math.sin(clamp(k,0,1)*Math.PI)*60:0)};
    function bolt(x1,y1,x2,y2,w){const n=Math.max(4,Math.hypot(x2-x1,y2-y1)/15|0),L=Math.hypot(x2-x1,y2-y1)||1,o=[[x1,y1]];for(let i=1;i<n;i++){const k=i/n,j=rand(-w,w)*Math.sin(k*Math.PI);o.push([x1+(x2-x1)*k-(y2-y1)/L*j,y1+(y2-y1)*k+(x2-x1)/L*j])}o.push([x2,y2]);return o}
    return F}
  /* ---------- 場景動態：火把、薄霧、螢火蟲、法陣 ---------- */
  function back(c,tm,G){const s=scene0();c.drawImage(s,0,-TOP,400,928);
    /* 路口薄霧 */c.save();for(let i=0;i<4;i++){c.globalAlpha=.20+.05*Math.sin(tm*.7+i);const x=((tm*7+i*140)%560)-80;c.drawImage(BAKE.dot('#8f8ad6'),x-120,-48+i*9,240,74)}c.restore();
    add(c,()=>{for(let i=0;i<9;i++){const x=(i*47+20+Math.sin(tm*.5+i*2)*22)%400,y=30+(i*71)%290+Math.cos(tm*.63+i)*16,a=Math.max(0,Math.sin(tm*1.6+i*1.9));BAKE.glow(c,x,y,8,'#c6f26b',a*.7);BAKE.glow(c,x,y,2.2,'#ffffff',a)}});
    [26,374].forEach((x,i)=>torch(c,x,352,tm+i*3))}
  function torch(c,x,y,tm){c.fillStyle='#2a1c18';c.beginPath();c.roundRect(x-3,y-2,6,24,2);c.fill();c.fillStyle='#8a6a3a';c.fillRect(x-5,y-3,10,5);const f=.85+.15*Math.sin(tm*13)*Math.sin(tm*7.3);add(c,()=>{BAKE.glow(c,x,y-6,78*f,'#ff8a3c',.42);for(let i=0;i<6;i++){const u=Math.abs(tm*1.7+i/6)%1;BAKE.glow(c,x+Math.sin(tm*5+i*2)*3*u,y-5-u*24,10*(1-u)+2,u<.35?'#ffd166':'#ff7a2c',(1-u)*.95)}BAKE.glow(c,x,y-7,7,'#ffffff',.9)})}
  /* 魔物站的石台（快取），亮=可以合成 */
  let PAD=null;function pad(c,x,y,hot,tm){if(!PAD){PAD=BAKE.can(160,116);const q=PAD.getContext('2d');q.scale(2,2);q.translate(40,29);const g=q.createLinearGradient(0,-25,0,25);g.addColorStop(0,'#5a4f80');g.addColorStop(1,'#2c2546');q.fillStyle='#0a0614aa';q.beginPath();q.roundRect(-36,-22,72,49,12);q.fill();q.fillStyle=g;q.beginPath();q.roundRect(-36,-25,72,49,12);q.fill();
      const i=q.createRadialGradient(0,4,4,0,4,38);i.addColorStop(0,'#3b3260');i.addColorStop(1,'#231d3b');q.fillStyle=i;q.beginPath();q.roundRect(-33,-22,66,43,10);q.fill();q.strokeStyle='#a99be022';q.lineWidth=1.2;q.beginPath();q.ellipse(0,8,24,9,0,0,TAU);q.moveTo(17,8);q.ellipse(0,8,17,6,0,0,TAU);q.stroke();q.strokeStyle='#c9bcff40';q.lineWidth=1;q.beginPath();q.moveTo(-26,-24.5);q.lineTo(26,-24.5);q.stroke()}
    c.drawImage(PAD,x-40,y-29,80,58);if(hot){const a=.6+.4*Math.sin(tm*8);add(c,()=>{BAKE.glow(c,x,y+4,46,'#ffd166',.55*a)});c.lineWidth=2;c.strokeStyle=`rgba(255,214,110,${a})`;c.beginPath();c.roundRect(x-35,y-24,70,47,11);c.stroke()}}
  /* 星階：小寶石點 */
  function pips(c,x,y,lv){const g=lv===5?'#ffd166':'#e9e2ff';for(let k=0;k<lv;k++){const px=x-(lv-1)*4.6+k*9.2;c.fillStyle='#0a0614';c.beginPath();c.arc(px,y,4.6,0,TAU);c.fill();SP.star(c,px,y,4.1,g)}}
  const glass=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle='#0d0a1ecc';c.fill();c.lineWidth=1;c.strokeStyle='#ffffff1c';c.stroke()};
  /* 進遊戲先把會用到的圖排進烘圖工作 */
  function warm(){if(!on())return;for(let k=0;k<5;k++)need(monS(k,1));for(const k in EN)need(foeS(k,0));for(const k in EN)need(foeS(k,1));for(let k=0;k<5;k++)need(monS(k,1,1));for(let k=0;k<5;k++)need(monS(k,3));need(monS(5,1))}
  /* 每幀烘一點圖；手機比較慢時，烘一次就休息幾幀，畫面不會一直卡 */
  let rest=0;const work=()=>{if(rest>0){rest--;return}if(!BAKE.QJ.length)return;const t0=performance.now();BAKE.work(5);const e=performance.now()-t0;rest=e>12?Math.min(12,Math.round(e/8)):0};
  return{on,mon,foe,goo,fx,back,pad,pips,glass,warm,work,MC}})();
