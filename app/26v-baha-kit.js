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
return{LIB,scene,bar,card,btn,nums,add,glow,beam,shadow,st,spr,banner,shoot}})();
