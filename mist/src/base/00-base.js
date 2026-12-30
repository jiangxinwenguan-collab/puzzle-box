/* ===== 晨霧旅團：基底 =====
   旅團自己的一套小工具，不靠合輯。這裡只有七樣東西：
   MSAVE 存檔要放哪一格／S3 向量矩陣／clamp、rng／beep 音效／XK 畫字／arena＋QG 畫布與每一格的迴圈／AV 主角底稿。
   （2026-12-26 從益智合輯 app/ 的 01、03、13、26b、29-core 抄出來，之後兩邊各改各的。） */

/* ---------- 存檔 ----------
   mist.save＝沒登入的進度；mist.save.<帳號編號>＝合輯登入過的那個帳號的進度。兩份各自獨立，不會合併。
   帳號只「讀」合輯的 puzzlebox.sync.own，不寫；合輯的存檔（puzzlebox.*）一律不碰。 */
const MSAVE=(()=>{const L=localStorage,GUEST='mist.save',rd=k=>{try{return JSON.parse(L.getItem(k))}catch(e){return null}};
let own=null;try{own=rd('puzzlebox.sync.own')}catch(e){}if(own&&(!own.u||own.u==='*'))own=null;
const key=GUEST+(own?'.'+own.u:''),asked='mist.asked.'+(own?own.u:'');
/* 試玩頁的舊進度（合輯正式版從來沒有這個鍵） */
try{if(!own&&!L.getItem(GUEST)&&L.getItem('puzzlebox.mist'))L.setItem(GUEST,L.getItem('puzzlebox.mist'))}catch(e){}
const ok=s=>!!(s&&s.v===1&&s.lv>0);
return{key,own,ok,read:()=>rd(key),
  /* 登入了，但這個帳號還沒有進度，手機上卻有一份沒登入時玩的 → 要問本人 */
  orphan(){if(!own||L.getItem(key)||L.getItem(asked))return null;const s=rd(GUEST);return ok(s)&&s.t?s:null},
  claim(yes){if(yes){L.setItem(key,L.getItem(GUEST));L.removeItem(GUEST);L.removeItem(GUEST+'.bak')}L.setItem(asked,'1')},
  /* 換手機、換圖示時用：整份存檔匯出／匯入 */
  dump:()=>JSON.stringify({app:'mist',t:Date.now(),save:rd(key)}),
  load(txt){let o=null;try{o=JSON.parse(txt)}catch(e){}if(!o||o.app!=='mist'||!ok(o.save))throw new Error('這不是旅團的存檔');const old=L.getItem(key);if(old)L.setItem(key+'.before',old);L.setItem(key,JSON.stringify(o.save))}}})();

/* ---------- 向量、4x4 矩陣（column-major） ---------- */
const S3=(()=>{
  const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
    dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
    len:a=>Math.hypot(a[0],a[1],a[2]),nrm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
  const M={
    id(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},
    mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
    T(x,y,z){const m=M.id();m[12]=x;m[13]=y;m[14]=z;return m},
    S(x,y,z){const m=M.id();m[0]=x;m[5]=y===undefined?x:y;m[10]=z===undefined?x:z;return m},
    R(ax,a){const [x,y,z]=V.nrm(ax),c=Math.cos(a),s=Math.sin(a),t=1-c,m=M.id();
      m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m},
    P(fov,asp,n,f){const t=1/Math.tan(fov/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m},
    xp(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]},
    xv(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]},
    /* 法向量矩陣：左上 3x3 的反轉置 */
    nm(m){const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10],A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,det=a*A+b*B+c*C||1;
      return[A/det,B/det,C/det,-(b*i-c*h)/det,(a*i-c*g)/det,-(a*h-b*g)/det,(b*f-c*e)/det,-(a*f-c*d)/det,(a*e-b*d)/det]},
    /* 由多個變換串起來：chain(T,R,S) = T*R*S */
    ch(...ms){return ms.reduce((a,b)=>M.mul(a,b))}
  };
  return{V,M}})();

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* 固定種子的亂數：同一個種子每次都長出同一片地圖，不能改 */
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- 音效 ---------- */
const MSND={ac:null,off:false};try{MSND.off=localStorage.getItem('mist.mute')==='1'}catch(e){}
function beep(f,dur=0.08,type='triangle',vol=0.07,delay=0){if(MSND.off)return;
  try{const ac=MSND.ac=MSND.ac||new(window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
    o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+0.02)}catch(e){}}

/* ---------- 畫布上的字 ---------- */
const XK={
  T(c,s,x,y,z,f,st,al){c.font=`800 ${z}px -apple-system,"PingFang TC",system-ui,sans-serif`;c.textAlign=al||'center';c.textBaseline='middle';if(st){c.lineWidth=Math.max(2.5,z*.22);c.lineJoin='round';c.strokeStyle=st;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)},
  para(c,s,x,y,w,z,f,lh,al){c.font=`700 ${z}px -apple-system,"PingFang TC",system-ui,sans-serif`;c.textAlign=al||'left';c.textBaseline='middle';c.fillStyle=f;let l='',k=0;lh=lh||z*1.45;
  for(const ch of String(s)){if(ch==='\n'||(l&&c.measureText(l+ch).width>w&&!'，。、！？」）'.includes(ch))){c.fillText(l,x,y+k++*lh);l=ch==='\n'?'':ch}else l+=ch}if(l)c.fillText(l,x,y+k++*lh);return k*lh}};

/* ---------- 畫布與每一格的迴圈 ----------
   邏輯座標寬 400、高 640～928（長螢幕多出來的高度給畫面）。h：update(秒)、draw(畫布)，hd 用手機原生解析度。
   QG：連續掉格時把畫布解析度往下調；畫質分級另外在 26w0。 */
const QG={q:1,ema:16.7,n:0,cd:0,last:0,tick(ts,refit){const d=ts-this.last;this.last=ts;if(d>200||d<=0){this.n=0;return}this.ema+=(Math.min(d,60)-this.ema)*.08;if(this.cd>0){this.cd--;return}if(++this.n>24&&this.ema>25&&this.q>.55){this.q=Math.max(.55,this.q*(this.ema>45?.55:.8));this.cd=40;this.n=0;this.ema=16.7;refit()}},
  dpr(hd){const b=Math.min(hd?3:2,window.devicePixelRatio||1);return Math.max(Math.min(b,1),b*this.q)}};
function arena(el,h){el.innerHTML='<canvas class="cv"></canvas>';const cv=el.firstChild,ctx=cv.getContext('2d'),W=400,H0=640;let sc=1,raf=0,last=0,alive=true,H=H0;QG.q=1;QG.n=0;QG.ema=16.7;
  const fit=()=>{const r=el.getBoundingClientRect(),d=QG.dpr(h.hd);if(!r.width||!r.height)return;sc=Math.max(.1,Math.min(r.width/W,r.height/H0));const e=Math.max(0,Math.min(288,r.height/sc-641));H=H0+(e<8?0:e);
    cv.style.width=W*sc+'px';cv.style.height=H*sc+'px';cv.width=Math.round(W*sc*d);cv.height=Math.round(H*sc*d);ctx.setTransform(sc*d,0,0,sc*d,0,0)};
  const show=()=>{ctx.clearRect(0,0,W,H);h.draw(ctx)};
  /* 大小變了畫布會被清空，馬上補畫一次，才不會閃一下黑 */fit();const ro=new ResizeObserver(()=>{fit();if(last&&alive)show()});ro.observe(el);
  const tick=ts=>{if(!alive)return;QG.tick(ts,fit);const dt=Math.min(.04,(ts-(last||ts))/1000);last=ts;A.t+=dt;h.update(dt);if(!alive)return;show();raf=requestAnimationFrame(tick)};
  const A={W,get H(){return H},t:0,done:false,h,stop(){alive=false;cancelAnimationFrame(raf);ro.disconnect()}};raf=requestAnimationFrame(tick);return A}

/* ---------- 主角底稿 ----------
   人偶引擎（actor/29zy*）吃「外型資料＋顏色表」。旅團的人物都用可愛版（ch:1），造型由 cv、裝備決定，底稿固定用這一份就好。 */
const AV=(()=>{
  const HERO={"fs":8,"ea":0,"sk":1,"ey":22,"ec":14,"br":13,"bc":-1,"ns":12,"mo":18,"lp":0,"mk":0,"bl":1,"fh":0,"fc":-1,"hf":19,"hb":16,"hc":28,"h2":10,"hs":0,"ht":0,"htc":15,"gl":0,"glc":4,"er":0,"nk":0,"nkc":5,"tp":9,"tc1":9,"tc2":0,"pt":0,"bt":1,"bc1":17,"bc2":0,"bp":0,"sh":0,"sc1":5,"sc2":0,"bk":0,"bkc":5,"hd":0,"bd":0,"po":0,"gd":0,"cs":0,"wh":50,"ww":50,"wd":50,"wn":50,"wj":50,"ws":50,"wb":50,"wa":50,"wy":50,"wr":50,"we":50,"wm":50,"wk":50,"wp":50,"wu":50,"wl":50,"wc":50,"wg":50,"wf":50,"qr":50,"qw":50,"qh":50,"qt":50,"qb":50,"fw":50,"fl":50,"fo":50,"fk":50,"fj":50,"fn":50,"fz":50,"rz":50,"ro":50,"ez":50,"eo":50,"eg":50,"ep":50,"eu":50,"et":50,"ei":50,"by":50,"ba":50,"bw":50,"bn":50,"bg":50,"ni":50,"nw":50,"nz":50,"ny":50,"mw":50,"my":50,"mt":50,"mc":50},
  LOOK={"sk":"#fcd8bc","hc":"#426292","h2":"#f0d080","hsp":"","CLO":["#f4f4f4","#d0d2dc","#9a9aa8","#4a4a58","#1e1e28","#c1121f","#ff4d6d","#ff8fab","#ffc2d4","#ff7a2a","#ffb703","#ffe066","#8ac926","#2a9d4a","#1b5e3a","#4cc9f0","#3a86ff","#1d3a8a","#14213d","#7b2cbf","#c77dff","#e6c8ff","#8a5a2e","#c8a070","#eadcc0","#5a3a1e","#2ec4b6","#a8ece4","#ffd6a5","#b5838d"],"eyec":"#b0681e","lip":"#d0606a","bcol":"#2e4566","fcol":"#426292"};
  const norm=a=>{const o=Object.assign({},HERO);if(a)for(const k in HERO)if(Number.isInteger(a[k]))o[k]=a[k];return o},look=()=>LOOK,on=()=>!!(window.AV3&&AV3.ok());
  return{norm,look,mine:()=>norm(),
    /* 任意姿勢＋角度，直接畫進現成的畫布；fit 固定鏡頭遠近 */
    poseTo(a,P,ang,into,w,h,fit,ss,x){a=norm(a);if(x&&x.cs)a.cs=x.cs;if(x&&x.cb)a.cb=1;if(x&&x.ch){a.ch=1;for(const k of['cv','nc','hd','ex','chs','chc','cey','cof','cbd','csk','lk','gx'])if(x[k]!==undefined)a[k]=x[k]}return on()?AV3.render(a,LOOK,Object.assign({pose:P,ang,into,w,h,fit:fit||1.12,ss:ss||2},x)):null},
    poseShot(a,P,ang,mo){a=norm(a);return on()?AV3.sprite(a,P,0,ang,0,LOOK,AV3.fit(a,LOOK,mo||'walk','full')):null}}})();
/* 人偶程式裡查得到合輯的招牌動作和華服清單；旅團用不到，給空的 */
window.AVACT=[];window.COS_FILES={};window.COS_DYE={};window.COS_B=id=>id;
