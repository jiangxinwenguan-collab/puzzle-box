/* ===== 共用畫面立體化：過關、選關、獎勵 =====
   外框照 29zzz 的乾淨規則（素色、不放底圖），只把「東西」做成立體：星星、獎勵小物、關卡鈕、獎牌、星盒。
   沒有 WebGL 時整段不動，維持原本的樣子。 */
const FUI=(()=>{
  const S=SOLID,on=()=>S.on(),P2=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),memo={},st=(k,f)=>memo[k]||(memo[k]=f()),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- 造型 ---------- */
  const STAR=[`p.xz=rot(A)*p.xz;vec2 q=vec2(abs(p.x),p.y);vec2 a=vec2(.809,-.588),b=vec2(-.809,-.588);q-=2.*max(dot(a,q),0.)*a;q-=2.*max(dot(b,q),0.)*b;q.x=abs(q.x);q.y-=.80;vec2 e=.50*vec2(.588,.809)-vec2(0.,1.);float h=clamp(dot(q,e)/dot(e,e),0.,.80);float d=length(q-e*h)*sign(q.y*e.x-q.x*e.y);
    float z=abs(p.z);float o=max(d+.03,(z-.10-.52*clamp(-d,0.,.36))*.86);float r=max(d,z-.13);float n=max(abs(d+.045)-.034,z-.185);vec2 w=vec2(o*.8-.03,0.);w=U(w,vec2(n-.018,1.));return vec2(w.x*.72,w.y);`,
    `float f=S(-.9,.9,p.y+p.x*-.3);if(id<.5)m=M(mix(C*vec3(1.,.82,.7),min(C*1.15+.06,vec3(1.)),f),.16,.22,.25,.16);else m=M(mix(C,vec3(1.,.95,.74),.42),.18,.35,.15,.22);`];
  const star=k=>st('st'+k,()=>S.strip('fustar',STAR[0],STAR[1],k?1:18,k?120:200,{light:k?'night':'hall',ext:1.08,k:.8,steps:110,id:'k'+k,C:['#ffb41c','#313a5e'][k],u:(i,n)=>({A:i/n*Math.PI+(k?.0:0)})}));
  /* 關卡鈕：圓鼓的寶石扣，外圈金屬 */
  const NODE=[`float r=length(p.xy);vec2 o=vec2(length(vec2(r-.74,p.z))-.13,1.);o=U(o,vec2(el(p-vec3(0.,0.,-.04),vec3(.74,.74,.30)),0.));return o;`,
    `if(id<.5){m=M(mix(C*.72,C,S(-.7,.7,p.y)),.16,.0,.25,.10);}else m=M(C2,.24,.80,0.,.0);`];
  const node=k=>st('nd'+k,()=>S.strip('funode',NODE[0],NODE[1],1,120,{light:'studio',ext:.92,k:.85,id:'k'+k,C:['#2f3a62','#3f6bd0','#ffb51c'][k],C2:['#58648e','#c9d6f2','#fff0b0'][k]}));
  /* 獎牌：緞帶＋圓牌，中間星星；C 牌面 */
  const MED=[`vec3 q=p-vec3(0.,-.16,0.);float r=length(q.xy);vec2 o=vec2(disc(q,.62,.10,.05),0.);o=U(o,vec2(length(vec2(r-.60,abs(q.z)-.08))-.065,0.));float a=atan(q.x,q.y),s=mod(a+.6283,1.2566)-.6283;vec2 e=r*vec2(sin(s),cos(s));float d=dot(e-vec2(0.,.40),normalize(vec2(sign(e.x)*.80,.60)));d=max(d,-1.);o.x=min(o.x,max(d*.8,abs(q.z-.10)-.07)-.02);
    vec3 b=vec3(abs(p.x),p.yz);b.xy-=vec2(.27,.62);b.xy=rot(-.42)*b.xy;o=U(o,vec2(bx(b,vec3(.17,.34,.035),.02)-.005,b.x>.05||b.x<-.05?2.:3.));o.x*=.75;return o;`,
    `if(id<.5){float q=S(.0,.02,p.z-.13);m=M(mix(C*.82,min(C*1.2+.05,vec3(1.)),q),.24,.40,.12,.16);}else if(id<2.5)m=M(C2,.6,0.,.2,0.);else m=M(vec3(.98,.95,.88),.6,0.,.2,0.);`];
  const MC=[['#c9763a','#3a8a5a'],['#d4dcec','#3a68c8'],['#ffc22e','#d0303c'],['#b8f0f4','#7a4ad0'],['#ff9fe0','#3a2a9a']];
  const med=k=>st('md'+k,()=>S.strip('fumed',MED[0],MED[1],1,120,{light:'hall',ext:1.02,k:.8,steps:110,id:'k'+k,C:MC[k][0],C2:MC[k][1]}));
  /* 星盒：圓角寶盒，金邊、正面大星；A 蓋子打開 */
  const BOX=[`vec3 q=p-vec3(0.,-.26,0.);vec2 o=vec2(max(bx(q,vec3(.72,.40,.52),.09),-bx(q-vec3(0.,.22,0.),vec3(.60,.42,.40),.05)),0.);o=U(o,vec2(bx(vec3(abs(q.x)-.66,abs(q.y)-.34,q.z),vec3(.085,.085,.55),.035),1.));o=U(o,vec2(bx(vec3(abs(q.x)-.66,q.y,abs(q.z)-.47),vec3(.085,.42,.085),.035),1.));o=U(o,vec2(bx(vec3(q.x,q.y+.34,q.z),vec3(.74,.085,.55),.035),1.));
    vec3 s=q-vec3(0.,-.02,.55);float a=atan(s.x,s.y),r=length(s.xy),t=mod(a+.6283,1.2566)-.6283;vec2 e=r*vec2(sin(t),cos(t));float d=dot(e-vec2(0.,.26),normalize(vec2(sign(e.x)*.80,.60)));o=U(o,vec2(max(d*.8,abs(s.z)-.05)-.02,1.));
    vec3 l=p-vec3(0.,.16,-.50);l.yz=rot(A*1.75)*l.yz;l-=vec3(0.,.0,.50);float c=length(vec2(l.y*1.35,l.z))-.54;float lid=max(max(c,-l.y),abs(l.x)-.72);lid=max(lid,-max(max(length(vec2(l.y*1.35,l.z))-.44,-l.y-.1),abs(l.x)-.62));o=U(o,vec2(lid-.02,0.));float lr=max(max(abs(c)-.035,-l.y),min(abs(abs(l.x)-.66),abs(l.x))-.075)-.02;o=U(o,vec2(lr,1.));o=U(o,vec2(bx(vec3(l.x,l.y-.02,l.z-.52),vec3(.76,.055,.05),.02),1.));
    o=U(o,vec2(bx(q-vec3(0.,-.16,0.),vec3(.60,.08,.40),.02),3.));return vec2(o.x*.68,o.y);`,
    `if(id<.5)m=M(mix(C*.6,C,S(-.7,.6,p.y)),.18,.10,.12,.03);else if(id<1.5)m=M(vec3(1.,.74,.26),.22,.42,.1,.14);else m=M(vec3(1.,.86,.45),.5,0.,.0,A*2.);`];
  const BC={obs:'#4a5cf0',alc:'#c23a8a',clo:'#d0702a',san:'#2a9a6a',sea:'#7a4ae0'};
  const box=(k,s)=>st('bx'+k+(s||''),()=>S.strip('fubox',BOX[0],BOX[1],s?1:8,s?120:230,{light:'hall',ext:1.22,cy:.06,tilt:.36,k:.85,steps:120,id:'k'+k,C:BC[k]||BC.obs,u:(i,n)=>({A:s?0:i/(n-1)})}));
  /* ---------- 工具 ---------- */
  /* 不在遊戲裡的時候沒有人幫忙烘圖，這裡自己排；每格最多 7 毫秒 */
  const wait=[];let wr=0;const pump=()=>{wr=0;const t0=performance.now();for(const w of wait){const s=w[0];while(s.done<s.n&&performance.now()-t0<8&&s.step());if(performance.now()-t0>=8)break}for(let i=wait.length;i--;){const w=wait[i];if(w[0].done>=w[0].n){wait.splice(i,1);try{w[1](w[0])}catch(e){}}else if(--w[2]<0)wait.splice(i,1)}if(wait.length)wr=requestAnimationFrame(pump)};
  const ready=(s,f)=>{if(s.done>=s.n){f(s);return}wait.push([s,f,900]);if(!wr)wr=requestAnimationFrame(pump)};
  const cvs=(w,h,k)=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;c.style.width=w+'px';c.style.height=h+'px';return c};
  const DPR=()=>Math.min(2.5,window.devicePixelRatio||1);
  /* 小圖示（奇物、貼紙…）鼓起來打光 */
  const emo=(e,z)=>PUFF('ui'+e,128,(c,n)=>{c.font=`${n*.74}px "Apple Color Emoji","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#dfe6ff';c.fillText(e,n/2,n*.54)},{h:.8});
  const put=(i,im,z)=>{const c=cvs(z,z,2);c.className='f3';c.getContext('2d').drawImage(im,0,0,c.width,c.height);i.textContent='';i.appendChild(c)};
  document.body.insertAdjacentHTML('beforeend',`<style id="filmui">
i canvas.f3{display:block;margin:0 auto;filter:drop-shadow(0 2px 2px #0006)}
.mcu i{flex:none}.mcg i{height:38px;display:grid;place-items:center}
#ov .card .stars.f{height:104px;margin:2px 0 4px;letter-spacing:0;font-size:0}#ov .card .stars.f span{display:none}
.stars.f canvas{display:block;margin:0 auto}
#ocard .row{position:sticky;bottom:-26px;z-index:2;background:var(--k-card);padding:10px 0 14px;margin-bottom:-4px}
.hero .ic.ph{width:84px;height:105px;overflow:hidden}.hero .ic.ph img{width:100%;height:100%;object-fit:cover;display:block}.hero:has(.ph){grid-template-columns:84px minmax(0,1fr);row-gap:10px}.hero:has(.ph) #lvhow{margin-top:-46px;align-self:start}
.hero:has(.ph) .ic{grid-row:span 2}.hero:has(.ph) #lvhow{margin:0;grid-column:2}
.fn .nd2{background:var(--n0) center/112% no-repeat!important;text-shadow:0 1px 2px #0009}.fn .nd2.done{background-image:var(--n1)!important;color:#fff}.fn .nd2.cur{background-image:var(--n2)!important;text-shadow:none}.fn .nd2:disabled{opacity:.5}.fn .nd2 .flag{background:var(--k-card);padding:0 6px;border-radius:8px;text-shadow:none;z-index:2}
.mal div>i.md,.mlb div>b.md{background:var(--md) center/contain no-repeat!important;color:transparent!important;width:36px;height:36px;border-radius:0;overflow:hidden}.mlb div>b.md{width:32px;height:32px;margin:-3px}.mal div:not(.on)>i.md{filter:grayscale(1) brightness(.62)}
.mboxr button.bx{flex-direction:row;gap:4px;justify-content:flex-start;padding:4px 8px 4px 4px;flex-wrap:nowrap}.mboxr button.bx canvas{flex:none}.mboxr button.bx span{display:flex;flex-direction:column;align-items:flex-start;text-align:left}
#fbx{position:fixed;inset:0;z-index:85;display:none;flex-direction:column;align-items:center;justify-content:center;background:#0b0e1cf2;color:var(--k-ink)}#fbx.on{display:flex}#fbx canvas{width:min(100vw,460px);height:min(118vw,543px,72dvh);object-fit:contain}
#fbx h3{margin:0 0 4px;font-size:24px}#fbx p{margin:0;color:var(--k-dim);font-size:13.5px;text-align:center;padding:0 24px;line-height:1.5}#fbx button{margin-top:16px;min-width:180px;min-height:48px;border-radius:14px;background:var(--k-gold);color:var(--k-goldink);font-weight:800;font-size:16px}
#fbx .tx{opacity:0;transform:translateY(8px);transition:.35s;text-align:center}#fbx.end .tx{opacity:1;transform:none}
.ri img.rp{position:absolute;inset:5px;width:calc(100% - 10px);height:calc(100% - 10px);border-radius:50%;object-fit:cover}
</style>`);
  /* 乾淨介面的樣式會自己搬到最後面，這份要再排到它後面 */
  {const f=()=>setTimeout(()=>document.body.appendChild($('filmui')),0);document.readyState==='complete'?f():(f(),addEventListener('load',f))}
  /* ---------- 過關星星：一顆顆轉著飛進來，落定時爆光 ---------- */
  const pr=()=>{if(on()){ready(star(0),()=>{});ready(star(1),()=>{})}};
  let sraf=0;
  function stars(el,n){cancelAnimationFrame(sraf);const old=el.querySelector('canvas');if(old)old.remove();el.classList.remove('f');if(!on())return;
    const A=star(0),B=star(1),go=()=>{if(!el.isConnected||el.hidden)return;el.classList.add('f');const K=DPR(),W=296,H=104,cv=cvs(W,H,K),c=cv.getContext('2d');el.appendChild(cv);const X=[62,148,234],Y=[58,50,58],R=[41,50,41],fx=S.fx(),hit=[0,0,0];let t0=performance.now(),lt=t0;
      const lp=()=>{if(!cv.isConnected||!$('ov').classList.contains('on')&&performance.now()-t0>900)return;const now=performance.now(),t=(now-t0)/1000,dt=Math.min(.05,(now-lt)/1000);lt=now;c.setTransform(K,0,0,K,0,0);c.clearRect(0,0,W,H);
        for(let k=0;k<3;k++){c.globalAlpha=k<n?cl(1-(t-.1-k*.28)*4,0,.9):.9;if(c.globalAlpha>0)B.draw(c,0,X[k]-R[k]*.92,Y[k]-R[k]*.92,R[k]*1.84,R[k]*1.84);c.globalAlpha=1}
        for(let k=0;k<n;k++){const q=calm?1:cl((t-.12-k*.28)/.46,0,1);if(!q)continue;const e=1-Math.pow(1-q,3),ov=q<1?0:Math.exp(-(t-.58-k*.28)*7)*Math.sin((t-.58-k*.28)*22)*.10,z=R[k]*(2.5-1.5*e+ov)*1.0,w=q>=1?((t-k*.35-1.6)%5.2):9,sp=q<1?(1-e)*1.5:w>0&&w<.9?.5-.5*Math.cos(Math.min(1,w/.9)*Math.PI):0,f=((Math.round(sp*A.n)%A.n)+A.n)%A.n;
          S.shadow(c,X[k],Y[k]+R[k]*.86,R[k]*.8,7,.5*e);c.globalAlpha=Math.min(1,q*2.4);A.draw(c,f,X[k]-z,Y[k]-z+(1-e)*18,z*2,z*2);c.globalAlpha=1;
          if(q>=1&&!hit[k]){hit[k]=1;if(!calm){fx.add({k:'flash',x:X[k],y:Y[k],r:62,c:'#ffdf8a',l:.42});fx.add({k:'ring',x:X[k],y:Y[k],r:56,c:'#fff0c0',l:.42});fx.spray(X[k],Y[k],16,190,['#ffd166','#fff6d8','#ffb02a'],{g:240})}}
          if(q>=1){const g=(t*.5+k*.33)%1.7;if(g<.5)S.add(c,()=>BAKE.flare(c,X[k]-R[k]*.30,Y[k]-R[k]*.34,R[k]*.62*Math.sin(g/.5*Math.PI),'#fff8e0',Math.sin(g/.5*Math.PI),g*2))}}
        fx.draw(c,dt);if(t<14)sraf=requestAnimationFrame(lp)};lp()};
    /* 圖還沒烘好就先用原本的平面星星，不讓玩家等 */
    if(A.done>=A.n&&B.done>=B.n)go();else{let late=0;setTimeout(()=>late=1,1500);ready(B,()=>ready(A,()=>{if(!late)go()}))}}
  /* 開局幾秒後先偷偷烘好，過關時馬上有 */
  {const p0=play;let tm=0;play=function(){const r=p0.apply(this,arguments);clearTimeout(tm);tm=setTimeout(pr,3500);return r}}
  {const w0=ui.win;ui.win=function(s,t){pr();if(on())$('os').style.cssText='min-height:108px;display:flex;align-items:center;justify-content:center';const r=w0.apply(this,arguments);setTimeout(()=>{const el=$('os');if(!el.hidden)stars(el,el.querySelectorAll('span.on').length)},470);return r}}
  /* ---------- 結算、收藏、季節、排行：畫面一更新就把小圖示換成立體 ---------- */
  const TN={銅:0,銀:1,金:2,白金:3,星耀:4},JOB=[];let jr=0;
  const run=()=>{jr=0;const t=performance.now();while(JOB.length&&performance.now()-t<8)try{JOB.shift()()}catch(e){}if(JOB.length)jr=requestAnimationFrame(run)};
  const job=(f,first)=>{first?JOB.unshift(f):JOB.push(f);if(!jr)jr=requestAnimationFrame(run)};
  const mdu={},medal=(el,k)=>ready(med(k),s=>{if(!mdu[k]){const c=BAKE.can(120);s.draw(c.getContext('2d'),0,0,0,120,120);mdu[k]=`url(${c.toDataURL()})`}el.style.setProperty('--md',mdu[k]);el.classList.add('md')});
  function deco(root){if(!on()||!root)return;
    root.querySelectorAll('.mcu>i,.mcg button>i,.mpass div>i,#modes>button>i').forEach(i=>{const e=i.textContent.trim();if(!e||i.firstElementChild)return;const z=i.closest('.mcg')?38:i.closest('.mpass')?24:i.closest('#modes')?32:34;job(()=>{if(i.isConnected&&!i.firstElementChild)put(i,emo(e),z)})});
    root.querySelectorAll('.mal div>i').forEach(i=>{const k=TN[i.textContent.trim()];if(k!==undefined&&!i.classList.contains('md'))job(()=>i.isConnected&&medal(i,k))});
    root.querySelectorAll('.mlb>div>b').forEach((b,i)=>{if(i<3&&!b.classList.contains('md'))medal(b,[2,1,0][i])});
    root.querySelectorAll('.mboxr button[data-box]').forEach(b=>{if(b.classList.contains('bx'))return;const s=document.createElement('span');while(b.firstChild)s.appendChild(b.firstChild);const c=cvs(54,54,2);b.append(c,s);b.classList.add('bx');ready(box(b.dataset.box.slice(0,3),1),x=>x.draw(c.getContext('2d'),0,0,0,108,108))})}
  const watch=id=>{const el=$(id);if(!el)return;let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;deco(el)})}).observe(el,{childList:true,subtree:true});deco(el)};
  /* ---------- 首頁「最近玩過」的小圓圖也用遊戲預覽圖 ---------- */
  {const h0=home;const sw=()=>$('recent').querySelectorAll('[data-go]').forEach(b=>{const v=b.querySelector('svg.gi'),g=v&&GAMES.find(x=>x.id===b.dataset.go);if(g)v.outerHTML=`<img class="po rp" alt="" decoding="async" src="${LUX.poster(g)}">`});
    home=function(){const r=h0.apply(this,arguments);sw();return r};sw()}
  /* ---------- 選關：遊戲大圖、立體關卡鈕 ---------- */
  {const L0=levels;let nd=0;levels=function(g){const r=L0.apply(this,arguments);const ic=$('lvic');
      ic.innerHTML=`<img alt="" src="${LUX.poster(g)}">`;ic.classList.add('ph');
      if(on()){if(!nd){nd=1;Promise.all([0,1,2].map(k=>new Promise(f=>ready(node(k),f)))).then(a=>{a.forEach((s,k)=>{const c=BAKE.can(120);s.draw(c.getContext('2d'),0,0,0,120,120);$('lv').style.setProperty('--n'+k,`url(${c.toDataURL()})`)});$('lv').classList.add('fn')})}deco($('levels'))}
      return r}}
  /* ---------- 開獎：星盒打開、東西飛出來；點亮星座也用同一個舞台 ---------- */
  document.body.insertAdjacentHTML('beforeend','<div id="fbx" role="dialog" aria-modal="true"><canvas width="920" height="1086"></canvas><div class="tx"><h3></h3><p></p><button type="button">收下</button></div></div>');
  const fb=$('fbx'),fc=fb.querySelector('canvas'),fq=fc.getContext('2d');let fr=0;
  const shut=()=>{cancelAnimationFrame(fr);fb.classList.remove('on','end')};
  /* o：{sp 立體物件, big 是星星不是盒子, items:[{e,n,c}], t 標題, d 說明} */
  function reveal(o){if(!on()||calm)return;const s=o.sp,N=o.items.length;fb.classList.remove('end');fb.classList.add('on');fb.querySelector('h3').textContent=o.t;fb.querySelector('p').textContent=o.d||'';let t0=0,lt=0,fx=S.fx(),pop=0,skip=0;fq.setTransform(1,0,0,1,0,0);fq.clearRect(0,0,920,1086);
    const T1=o.big?.7:1.0,TE=T1+.55+N*.16;fb.onclick=e=>{if(e.target.tagName==='BUTTON'||fb.classList.contains('end'))shut();else skip=1};
    const lp=()=>{if(!fb.classList.contains('on'))return;const now=performance.now();if(!t0)t0=lt=now;if(skip){skip=0;t0=Math.min(t0,now-TE*1000)}const t=(now-t0)/1000,dt=Math.min(.05,(now-lt)/1000);lt=now;const c=fq;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,460,543);
      const X=230,Y=o.big?250:372,op=cl((t-T1)/.35,0,1),dr=cl(t/.45,0,1),dy=(1-dr*dr)*-420+(dr>=1?-Math.abs(Math.sin((t-.45)*11))*26*Math.exp(-(t-.45)*8):0),sk=t>.6&&t<T1?Math.sin(t*70)*.05*(t-.6)*2.5:0,C=o.c||'#ffd166';
      if(op){S.add(c,()=>{c.save();c.translate(X,Y-30);for(let i=0;i<14;i++){const a=i/14*P2+t*.16,w=.07+.03*Math.sin(i*2.4+t);if(!o.big&&Math.sin(a)>.25)continue;const L=430,g=c.createRadialGradient(0,0,20,0,0,L);g.addColorStop(0,C);g.addColorStop(1,'#0000');c.globalAlpha=op*.26*(.7+.3*Math.sin(i*1.7+t*1.3));c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,L,a-w,a+w);c.fill()}c.restore();BAKE.glow(c,X,Y-30,230,C,op*.75)})}
      if(!o.big)S.shadow(c,X,Y+96,150,26,.7*dr);
      c.save();c.translate(X,Y+dy+(o.big?0:90));c.rotate(sk);const z=o.big?Math.min(1,.25+dr)*(108+6*Math.sin(t*2)):150*(1+.06*Math.sin(op*Math.PI));const f=o.big?(op<1?Math.floor(t*22)%s.n:0):Math.min(s.n-1,Math.round((1-Math.pow(1-op,2))*(s.n-1)));s.draw(c,f,-z,o.big?-z:-z-90,z*2,z*2);c.restore();
      if(op&&!o.big)S.add(c,()=>{c.save();c.translate(X,Y+26);c.scale(1,.34);BAKE.glow(c,0,0,128,'#ffd98a',op*(.85+.15*Math.sin(t*5)));c.restore();BAKE.glow(c,X,Y+10,70,'#fff2c8',op*.7)});
      if(op&&!pop){pop=1;fx.add({k:'flash',x:X,y:Y-40,r:260,c:C,l:.6});fx.add({k:'ring',x:X,y:Y-40,r:230,c:'#fff4d0',l:.7});fx.spray(X,Y-40,60,420,[C,'#ffffff','#ffd166'],{g:260,l:1.1});beep(784,.12,'sine',.06);beep(1175,.2,'sine',.06,.1)}
      if(!o.big){const cols=N>3?2:N;o.items.forEach((q,i)=>{const u=cl((t-T1-.12-i*.16)/.5,0,1);if(!u)return;const e=1-Math.pow(1-u,3),row=N>3?i>>1:0,k=N>3?i%2:i,tx=X+(k-(cols-1)/2)*(N>3?170:140),ty=(N>3?70:120)+row*132+(N===3&&k===1?-34:0),x=X+(tx-X)*e,y=(Y-20)+(ty-Y+20)*e-Math.sin(e*Math.PI)*50+Math.sin(t*2+i)*4*u,R=(N>3?38:46)*(.35+.65*e+.12*Math.sin(u*Math.PI));
        S.add(c,()=>BAKE.glow(c,x,y,R*2.1,q.c,.75*u));c.drawImage(emo(q.e),x-R*1.25,y-R*1.25,R*2.5,R*2.5);
        if(u>=1){if(!q.h){q.h=1;fx.spray(x,y,12,170,[q.c,'#ffffff'],{});beep(660+i*160,.1,'sine',.05)}c.globalAlpha=cl((t-T1-.62-i*.16)*4,0,1);c.font='700 15px system-ui,"PingFang TC","Noto Sans TC",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#0b0e1c';c.strokeText(q.n,x,y+R+24);c.fillStyle='#f2f4fb';c.fillText(q.n,x,y+R+24);if(q.r){c.font='600 12px system-ui,"PingFang TC","Noto Sans TC",sans-serif';c.strokeText(q.r,x,y+R+41);c.fillStyle=q.c;c.fillText(q.r,x,y+R+41)}c.globalAlpha=1}})}
      fx.draw(c,dt);if(t>TE+.2)fb.classList.add('end');if(t<40)fr=requestAnimationFrame(lp)};
    ready(s,()=>{cancelAnimationFrame(fr);lp()})}
  const chips=el=>[...el.querySelectorAll('.mcu')].map(m=>({e:m.dataset.e||m.querySelector('i').textContent.trim(),n:m.querySelector('b').textContent,r:m.querySelector('small').textContent.split('・')[0],c:m.style.getPropertyValue('--rc').trim()||'#ffd166'}));
  /* 原本的按鈕照常處理獎勵，這裡只在處理完之後補演出 */
  $('mbody').addEventListener('click',e=>{if(!on())return;const b=e.target.closest('[data-box],#mzpk,#mrest');if(!b||b.disabled)return;const id=b.dataset.box,rs=b.id==='mrest',nm=rs?b.textContent.replace('點亮',''):'';
    setTimeout(()=>{if(rs){if($('mrest')===b)return;reveal({big:1,sp:star(0),items:[],t:`${nm}點亮了！`,d:'天文台又修復一階，星塵加成變高了。'});return}
      const o=$(id?'mboxo':'mzo'),it=o?chips(o):[];if(it.length)reveal({sp:box(id?id.slice(0,3):'sea'),items:it,t:id?'開到了奇物碎片':'開到了季節貼紙',d:'已經收進收藏裡了。',c:it.some(x=>x.r==='傳說')?'#ffd166':it.some(x=>x.r==='史詩')?'#c77dff':'#8fd0ff'})},0)},true);
  ['orw','mbody','modes'].forEach(watch);
  return{on,star,node,med,box,emo,stars,reveal}})();
