/* 巴哈熱門玩法 10 款：共用工具 BK（底圖、血條、飄字、特效、卡片） */
const BK=(()=>{const {T,mk,E}=XK;const mem=new Map();
/* 底圖共用：起伏函式 hh → 打光；vo 是碎石格 */
const LIB=`float rb(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 vo(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,k=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=h2(i+g)*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;k=h1(dot(i+g,vec2(3.1,7.7)));}else if(d<b)b=d;}return vec3(a,b-a,k);}
const vec3 LD=vec3(-.45,-.62,.64);
vec3 li(vec3 a,vec3 n,float s,float w){return a*(.42+.86*max(0.,dot(n,LD)))+s*pow(max(0.,dot(n,normalize(LD+vec3(0.,0.,1.)))),w);}
`;
const scene=(c,A,key,body,u)=>{const im=SOLID.on()&&SOLID.scene('bk'+key,A.H,LIB+body,u);if(im)c.drawImage(im,0,0,400,A.H);else XK.bg(c,A);return!!im};
/* 血條：dly 是延遲掉的白色段 */
const bar=(c,x,y,w,h,u,col,dly)=>{c.fillStyle='#080c18cc';c.beginPath();c.roundRect(x,y,w,h,h/2);c.fill();if(dly>u){c.fillStyle='#fff';c.beginPath();c.roundRect(x+1,y+1,Math.max(0,(w-2)*clamp(dly,0,1)),h-2,h/2);c.fill()}if(u>0){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(col,.35));g.addColorStop(1,shade(col,-.2));c.fillStyle=g;c.beginPath();c.roundRect(x+1,y+1,Math.max(h-2,(w-2)*clamp(u,0,1)),h-2,h/2);c.fill()}};
/* 乾淨卡片：素色深底、細邊 */
const card=(c,x,y,w,h,o)=>{o=o||{};c.fillStyle=o.f||'#161d2fee';c.beginPath();c.roundRect(x,y,w,h,o.r===undefined?12:o.r);c.fill();c.lineWidth=o.on?2.5:1;c.strokeStyle=o.on?(o.on===true?'#f2f5ff':o.on):'#ffffff1f';c.stroke()};
/* 主按鈕（金）／次按鈕（深） */
const btn=(c,x,y,w,h,s,main,z)=>{c.fillStyle=main?'#e6b84c':'#2a3450';c.beginPath();c.roundRect(x,y,w,h,12);c.fill();T(c,s,x+w/2,y+h/2+1,z||17,main?'#2a1c04':'#eef2ff')};
/* 飄字：同一場各自一份 */
const nums=()=>{const L=[];return{add(x,y,s,col,z,o){if(L.length>46)L.shift();L.push(Object.assign({x:x+(Math.random()-.5)*16,y,s:String(s),c:col||'#fff',z:z||18,l:.9,m:.9,vx:(Math.random()-.5)*30},o||{}))},draw(c,dt){for(const q of L){q.l-=dt;q.x+=q.vx*dt;const u=1-q.l/q.m;const y=q.y-38*E.out(clamp(u*1.4,0,1)),k=u<.14?.6+u/.14*.6:1.2-Math.min(.2,(u-.14)*1.4);c.globalAlpha=clamp(q.l*3,0,1);T(c,q.s,q.x,y,q.z*k,q.c,'#120a1c')}c.globalAlpha=1;for(let i=L.length;i--;)if(L[i].l<=0)L.splice(i,1)}}};
const add=(c,f)=>{const o=c.globalCompositeOperation;c.globalCompositeOperation='lighter';f();c.globalCompositeOperation=o};
const glow=(c,x,y,r,col,a)=>{if(typeof BAKE!=='undefined'&&BAKE.glow)BAKE.glow(c,x,y,r,col,a);else SP.glow(c,x,y,r,col,a)};
/* 光束：中心白、外圈色 */
const beam=(c,x0,y0,x1,y1,w,col,a)=>add(c,()=>{c.lineCap='round';[[1.9,.22],[1.15,.5],[.42,1]].forEach(([k,q],i)=>{c.globalAlpha=a*q;c.strokeStyle=i===2?'#ffffff':col;c.lineWidth=w*k;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()});c.globalAlpha=1});
const shadow=(c,x,y,rx,ry,a)=>SOLID.on()?SOLID.shadow(c,x,y,rx*1.2,ry*1.2,a||.6):SP.shadow(c,x,y,rx,ry,(a||.6)*.6);
const st=(k,f)=>{let v=mem.get(k);if(!v)mem.set(k,v=f());return v};
const spr=(s,c,f,x,y,r,rot,sx,sy)=>{if(!SOLID.on())return false;const q=SOLID.need(s);if(!q.at(0))return false;c.save();c.translate(x,y);if(rot)c.rotate(rot);if(sx)c.scale(sx,sy||sx);q.draw(c,q.done>=q.n?f||0:0,-r,-r,r*2,r*2);c.restore();return true};
/* 關卡開始前的小結標題 */
const banner=(c,s,sub,u,y)=>{if(u<=0||u>=1)return;const a=clamp(Math.min(u,1-u)*6,0,1);c.globalAlpha=a;c.fillStyle='#0a0f1ed8';c.fillRect(0,y-34,400,68);T(c,s,200-(1-E.out(clamp(u*3,0,1)))*80,y-(sub?9:0),25,'#fff');if(sub)T(c,sub,200+(1-E.out(clamp(u*3,0,1)))*80,y+18,13.5,'#c4cee6');c.globalAlpha=1};
const shoot=(c,x,y,r,col)=>add(c,()=>{glow(c,x,y,r*2.6,col,.9);c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*.55,0,7);c.fill()});
/* 地面材質（俯視）：晨光草原、潮汐淺灘、冰湖、熔岩、星圖石板、菇林。[起伏函式, 上色] */

const GND=[[`float hh(vec2 p){return .55*fb(vec3(p*.045,1.))+.35*ns(vec3(p.x*.9,p.y*.22,2.))+.4*S(.16,.05,vo(p*.030).x)*step(.72,vo(p*.030).z);}`,`vec3 v=vo(p*.030);c=mix(vec3(.10,.34,.14),vec3(.42,.70,.26),fb(vec3(p*.05,1.)))*(.78+.4*ns(vec3(p.x*.9,p.y*.22,2.)));vec3 fl=v.z>.9?vec3(1.,.82,.25):v.z>.81?vec3(1.,.55,.72):vec3(.96,.97,1.);c=mix(c,fl,S(.13,.09,v.x)*step(.72,v.z));c=mix(c,vec3(1.,.75,.2),S(.05,.03,v.x)*step(.72,v.z));float r=length((p-vec2(200.,H*.45))*vec2(1.,.9));c=mix(c,vec3(.72,.66,.52)*(.75+.4*vo(p*.05).x),S(8.,0.,abs(r-118.)-9.)*.75*S(.05,.16,vo(p*.05).y));`],
[`float hh(vec2 p){float s=S(-.05,.05,fb(vec3(p*.008,4.))-.47);return mix(.5*fb(vec3(p*.06,1.))+.16*sin(p.y*.35+3.*fb(vec3(p*.02,3.))),.30*ns(vec3(p*.05,2.)),s)+.5*S(.24,.1,vo(p*.022).x)*step(.86,vo(p*.022).z);}`,`float s=S(-.02,.03,fb(vec3(p*.008,4.))-.47);vec3 sa=mix(vec3(.78,.62,.40),vec3(.98,.87,.62),fb(vec3(p*.06,1.)));vec3 w=mix(vec3(.10,.58,.68),vec3(.36,.86,.84),fb(vec3(p*.02,7.)));float ca=S(.10,.0,vo(p*.045+.3*sin(p.yx*.05)).y);w+=ca*vec3(.35,.5,.45);c=mix(sa,w,s);c=mix(c,vec3(1.),.8*S(.028,.0,abs(fb(vec3(p*.008,4.))-.455)));vec3 v=vo(p*.022);c=mix(c,v.z>.93?vec3(1.,.42,.38):vec3(.96,.90,.82),S(.17,.13,v.x)*step(.86,v.z));`],
[`float hh(vec2 p){vec3 v=vo(p*.016+.3*vec2(ns(vec3(p*.03,1.)),ns(vec3(p*.03,5.))));return .35*S(.0,.05,v.y)+.10*fb(vec3(p*.05,2.));}`,`vec3 v=vo(p*.016+.3*vec2(ns(vec3(p*.03,1.)),ns(vec3(p*.03,5.))));c=mix(vec3(.24,.52,.78),vec3(.70,.90,.98),.35*v.z+.65*fb(vec3(p*.02,3.)));c=mix(vec3(.92,.98,1.),c,S(.0,.035,v.y));vec3 bb=vo(p*.07);c=mix(c,vec3(.95,1.,1.),.5*S(.16,.10,abs(bb.x-.12))*step(.8,bb.z)*.6);float sn=S(.52,.66,fb(vec3(p*.014,9.)));c=mix(c,vec3(.93,.96,1.),sn*.85);`],
[`float hh(vec2 p){vec3 v=vo(p*.020+.4*fb(vec3(p*.03,2.)));return .75*S(.0,.16,v.y)+.35*fb(vec3(p*.07,1.));}`,`vec3 v=vo(p*.020+.4*fb(vec3(p*.03,2.)));c=mix(vec3(.13,.09,.10),vec3(.36,.25,.23),fb(vec3(p*.05,1.)));float l=S(.13,.0,v.y)*S(.35,.6,fb(vec3(p*.010,6.))+.12);e=l*mix(vec3(1.,.22,.03),vec3(1.,.82,.30),S(.07,.0,v.y));`],
[`float hh(vec2 p){vec2 g=abs(fract(p/50.)-.5);return .4*S(.5,.46,max(g.x,g.y))+.08*fb(vec3(p*.06,2.));}`,`vec2 i=floor(p/50.);float k=mod(i.x+i.y,2.);float vn=S(.05,.0,abs(fb(vec3(p*.016,i.x))-.5));c=mix(vec3(.16,.17,.36),vec3(.30,.30,.54),k)*(.85+.3*fb(vec3(p*.04,3.)))+vn*.10;float r=length(p-vec2(200.,H*.45)),a=atan(p.y-H*.45,p.x-200.);float g=S(2.2,.4,abs(r-120.))+S(1.6,.4,abs(r-132.))+S(2.,.4,abs(r-62.))+S(2.2,.5,abs(r*cos(mod(a+.3927,.7854)-.3927)-88.))*step(r,120.);c=mix(c,vec3(.98,.82,.46),min(1.,g)*.8);e=vec3(.6,.7,1.)*step(.985,h1(dot(floor(p*.4),vec2(3.1,7.7))))*.35;`],
[`float hh(vec2 p){vec3 v=vo(p*.026);return .6*fb(vec3(p*.05,1.))+.5*S(.30,.0,v.x)*step(.70,v.z);}`,`vec3 v=vo(p*.026);c=mix(vec3(.12,.16,.20),vec3(.22,.42,.32),fb(vec3(p*.045,1.)));c=mix(c,vec3(.34,.24,.20),.7*S(.52,.66,fb(vec3(p*.018,5.))));float cp=S(.27,.24,v.x)*step(.70,v.z);vec3 mc=v.z>.88?vec3(.28,.78,.92):v.z>.79?vec3(.92,.36,.62):vec3(.98,.62,.30);float dd=S(.20,.14,length(fract(p*.13)-.5))*step(.5,h1(dot(floor(p*.13),vec2(5.,3.))));c=mix(c,mix(mc,vec3(1.,.96,.88),dd*.8),cp);e=mc*(cp*.25+.35*S(.55,.2,v.x)*step(.70,v.z)*(1.-cp));`]];
/* 中文斷行：標點不放行首、數字不拆開 */
const wrap=(s,n)=>{const L=[];let q='';for(const w of s.match(/[0-9]+|[^0-9]/g)||[]){if(q.length+w.length>n&&!/[，。！？、；：」』）]/.test(w)){L.push(q);q=''}q+=w}if(q)L.push(q);return L};
const tip=(A,s)=>A.tip(s||'\u2002');return{wrap,EN5:['火','水','木','光','暗'],tip,GND,LIB,scene,bar,card,btn,nums,add,glow,beam,shadow,st,spr,banner,shoot}})();
