/* ===== 遊戲中精緻畫面（十）：舞台 STG =====
   早期遊戲用網頁元件（svg、div）畫。這裡在底下鋪一張畫布畫立體畫面，原本的元件變透明、只留點擊判定，規則完全不動。 */
const STG=(()=>{
  function mount(el,o){/* o.hide：要變透明的元件；o.svg：棋盤（取座標用）；o.draw(c,S)：每格畫面 */
    if(!SOLID.on())return null;
    const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;border-radius:inherit';el.insertBefore(cv,el.firstChild);
    [...el.children].forEach(q=>{if(q!==cv){if(getComputedStyle(q).position==='static')q.style.position='relative';q.style.zIndex=1}});(o.hide||[]).forEach(q=>q.style.opacity=0);
    const c=cv.getContext('2d'),S={c,t:0,dt:0,w:0,h:0,s:0,x:0,y:0,fx:SOLID.fx(),st:null,k:'',
      /* 元件在畫布上的位置（不受縮放影響） */
      box(q){const r=q.getBoundingClientRect(),b=cv.getBoundingClientRect(),k=(cv.clientWidth||1)/(b.width||1);return[(r.left-b.left)*k,(r.top-b.top)*k,r.width*k,r.height*k]},
      /* 場景用 400 寬的座標算，換位置才重算 */
      scene(key,body,u){const z=400/S.w,k=key+[S.x,S.y,S.s,S.w,S.h].map(q=>q.toFixed(1)).join();if(k!==S.k){S.k=PLT.wait(k)?'':k;S.st=SOLID.scene(k,S.h*z,body,Object.assign({GR:[S.x*z,S.y*z,S.s*z,0]},u?u(z):null))}if(S.st)c.drawImage(S.st,0,0,S.w,S.h);else{c.fillStyle='#141a30';c.fillRect(0,0,S.w,S.h)}}};
    let last=0,dead=false;
    function frame(now){if(dead||!cv.isConnected){dead=true;return}requestAnimationFrame(frame);S.dt=last?Math.min(.05,(now-last)/1000):0;last=now;S.t+=S.dt;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
      const D=Math.min(2,window.devicePixelRatio||1);if(w!==S.w||h!==S.h||S.D!==D){S.w=w;S.h=h;S.D=D;cv.width=w*D;cv.height=h*D}
      if(o.svg){const m=o.svg.getScreenCTM(),r=cv.getBoundingClientRect(),k=w/(r.width||1);if(!m||!m.a)return;S.s=m.a*k*(o.unit||100);S.u=m.a*k;S.x=(m.e-r.left)*k;S.y=(m.f-r.top)*k}
      SOLID.warm(5);c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';o.draw(c,S);S.fx.draw(c,S.dt)}
    requestAnimationFrame(frame);
    return{S,fx:S.fx,destroy(){dead=true}}}
  const spr=(s,c,f,x,y,r,rot)=>{const q=SOLID.need(s);if(!q.at(0))return false;if(rot){c.save();c.translate(x,y);c.rotate(rot);q.draw(c,f||0,-r,-r,r*2,r*2);c.restore()}else q.draw(c,f||0,x-r,y-r,r*2,r*2);return true};
  /* 刻進去的字：上緣暗、下緣亮 */
  const CT=new Map();function carve(c,txt,x,y,sz,col,o){o=o||{};const k=[txt,Math.round(sz),col,o.hi,o.up].join('|');let q=CT.get(k);if(!q){if(CT.size>240)CT.clear();const w=Math.ceil(sz*(String(txt).length*.68+.8)),h=Math.ceil(sz*1.5);q=BAKE.can(w*2,h*2);const g=q.getContext('2d');g.scale(2,2);g.textAlign='center';g.textBaseline='middle';g.font=`900 ${sz}px system-ui,-apple-system,sans-serif`;const e=Math.max(.8,sz*.035),X=w/2,Y=h/2+sz*.04;
      if(o.up){g.fillStyle='rgba(0,0,0,.55)';g.fillText(txt,X+e,Y+e*2);g.fillStyle=o.hi||'#fff';g.fillText(txt,X-e*.6,Y-e);g.fillStyle=col;g.fillText(txt,X,Y)}
      else{g.fillStyle=o.hi||'rgba(255,255,255,.65)';g.fillText(txt,X+e*.5,Y+e*1.3);g.fillStyle='rgba(0,0,0,.6)';g.fillText(txt,X-e*.4,Y-e);g.fillStyle=col;g.fillText(txt,X,Y)}q._w=w;q._h=h;CT.set(k,q)}
    c.drawImage(q,x-q._w/2,y-q._h/2,q._w,q._h)}
  const GI={};function glyph(c,col,x,y,s,ink){const k=col+(ink||'');let i=GI[k];if(!i){i=GI[k]=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-12 -12 24 24">${glySvg(col,1).replace(/#0b0f1ecc/g,ink||'#1a1030')}</svg>`)}if(i.complete&&i.naturalWidth)c.drawImage(i,x-s,y-s,s*2,s*2)}
  /* 材質都用得到的旋鈕：RO 粗糙、ME 金屬、SS 透光、WD 木紋、EM 自發光 */
  const K='uniform float RO,ME,SS,WD,EM;';
  /* 場景共用：格子座標、圓角框距離 */
  const G=(W,H)=>`uniform vec4 GR;const vec2 GN=vec2(${W}.,${H}.);
float rb(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float bd(vec2 p,float m,float r){return rb(p-GR.xy-GN*GR.z*.5,GN*GR.z*.5+m,r);}
float cl(vec2 p,float m,float r,out vec2 id){vec2 q=(p-GR.xy)/GR.z;id=floor(q);if(q.x<0.||q.y<0.||q.x>=GN.x||q.y>=GN.y)return 9.;return rb((fract(q)-.5)*GR.z,vec2(GR.z*.5-m),r);}
const vec3 LK=vec3(-.4903,-.6080,.6246);
vec3 lit(vec3 a,vec3 n,float am,float sp,float pw){return a*(am+(1.38-am)*max(0.,dot(n,LK)))+sp*pow(max(0.,dot(n,normalize(LK+vec3(0.,0.,1.)))),pw);}
vec3 plank(vec2 p,float w,vec3 a,vec3 b){float i=floor(p.x/w),j=abs(fract(p.x/w)-.5);float g=wood(vec2(p.y*.0085+i*3.7,p.x*.05));vec3 c=mix(a,b,g);c*=.86+.28*h1(i+3.);return c*mix(1.,.3,S(.5-1.1/w,.5,j));}
`;
  return{mount,spr,carve,glyph,K,G}})();
