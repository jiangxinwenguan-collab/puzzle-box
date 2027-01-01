/* ===== 遊戲中精緻畫面：實景底圖 PLT =====
   scene/*.webp 是用 Blender（Cycles）把實拍材質、真的光影先算好的場景圖，產圖程式在 tools/scene3d/。
   SOLID.scene 算場景時，盤面外圍（或整張）換成實景底圖，盤面的影子照樣落在上面；盤面本身再加一層實拍材質的細紋。
   圖還沒下載好就先等一下；抓不到（離線又沒快取）就退回原本算出來的場景，遊戲照玩。
   加一款：在 TAB 加一行 [場景代號規則, {f:檔名, m:盤面範圍（GLSL，負的是盤面內）, d:細紋, ds:細紋大小, dk:細紋強度}]；沒有 m 就是整張換掉；a:1 是從上面整張貼，不上下各貼一半（中間看得到底圖的遊戲用，才不會有接縫）；沒有 f 就是不換底圖、只加細紋（w＝哪裡要加、o＝跟著捲動的位移）。 */
const PLT=(()=>{
  const IM={},url=f=>'scene/'+f+(f.includes('.')?'':'.webp')+((window.SCN_FILES||{})[f]?'?h='+SCN_FILES[f]:'');
  const img=f=>{let q=IM[f];if(!q){q=IM[f]={ok:false,bad:false,t:performance.now()};const i=new Image();i.onload=()=>{q.ok=true;q.im=i};i.onerror=()=>{q.bad=true;setTimeout(()=>{delete IM[f]},20000)};i.src=url(f);q.el=i}return q};
  /* 每款遊戲：[[場景代號開頭, 設定],…]。盤面範圍可用 GR（格子左上角與格寬）、B0、B1（外框位置） */
  const BD=(m,r)=>`bd(p,${m}.,${r}.)`,BO=(m,r)=>`bo(p,${m}.,${r}.)`,GB='length(max(abs(p-GR.xy-GN*GR.z*.5)-GN*GR.z*.5+3.,0.))-12.',RB=(b,m,r)=>`rb(p-${b}.xy-${b}.zw*.5,${b}.zw*.5+${m}.,${r}.)`;
  const TAB={
light:[['lt',{f:'study',g:.68,m:GB,d:'slate',dk:.5}]],
blocks:[['blk',{f:'bench',m:'min(bd(p,13.,20.),rb(p-vec2(TR.x+TR.z*.5+clamp(floor((p.x-TR.x)/TR.w),0.,2.)*TR.w,TR.y),vec2(TR.z*.5,B1.x*.5),14.))',d:'wood'}]],
merge:[['mrg',{f:'tea',m:BD(14,20),d:'stone',dk:.4}]],
park:[['prk',{f:'asphalt',m:BD(8,10),d:'stone'}]],
box:[['wh',{f:'depot',m:BD(3,4),d:'stone'}]],
tiles:[['tl',{f:'felt',g:.34,m:BD(16,16),d:'dwood'}]],
mine:[['mn',{f:'garden',m:BD(12,12),d:'soil',dk:.5}]],
hexa:[['hx',{f:'marble'}]],
pipe:[['pp',{f:'boiler',g:.6,m:BD(11,14),d:'metal',dk:.5}]],
sudoku:[['sd',{f:'library',m:'min(bd(p,11.,12.),rb(p-vec2(B1.x+B1.z*.5,B1.y+B1.w*.5),vec2(B1.z,B1.w)*.5+8.,14.))',d:'dwood'}]],
stroke:[['sk',{f:'temple',m:BD(4,16),d:'rock',dk:.3}]],
link:[['nl',{f:'sewing',g:1.5,m:BD(13,18),d:'linen'}]],
knot:[['kn',{f:'ship'}]],
lumen:[['lu',{f:'observ',g:.62,m:BD(12,20),d:'slate'}]],
crown:[['cr',{f:'velvet',g:.62,m:BD(14,18),d:'felt'}]],
nono:[['nn',{f:'alchemy',g:.85,m:RB('B0',11,13),d:'stone',dk:.45}]],
loop:[['lp',{f:'garden',m:BD(13,12),d:'sand',dk:.5}]],
tangram:[['tn',{f:'atelier',m:'min('+RB('B0',10,14)+','+RB('B1',10,14)+')',d:'felt'}]],
brew:[['bw',{f:'alchemy',m:'min('+RB('B0',4,10)+','+BD(10,14)+')',d:'stone',dk:.4}]],
trio:[['tr',{f:'felt',g:.34,m:'min('+RB('B0',0,16)+','+RB('B1',0,16)+')',d:'felt'}]],
hue:[['hu',{f:'leavesfall',m:RB('B0',13,14),d:'dwood'}]],
tents:[['tn',{f:'camp',m:BO(9,16),d:'grass',dk:.5}]],
akari:[['ak',{f:'lantern',m:BD(10,8),d:'stone'}]],
takuzu:[['tz',{f:'milky',m:BD(14,16),d:'slate'}]],
plots:[['pl',{f:'farm',m:BD(12,5),d:'soil',dk:.5}]],
skyline:[['sk',{f:'snowtown',m:BO(8,12),d:'stone',dk:.4}]],
kakuro:[['kk',{f:'egypt',m:BD(12,8),d:'sand'}]],
hexcell:[['hx',{f:'flower'}]],
nuri:[['nk',{d:'grass',dk:.5}]],
domino:[['dm',{f:'oaktable',m:BO(10,12),d:'felt'}]],
codebox:[['cb',{f:'vault',m:RB('B0',11,13),d:'felt'}]],
iceslide:[['ic',{f:'snow',m:BD(4,14),d:'snow',dk:.35}]],
hellpush:[['hl',{d:'rock',dk:.5}]],
jellychain:[['jl',{f:'candy',m:BD(13,20)}]],
sweetdrop:[['candy',{f:'marble',g:1.08,a:1}]],
dyecarpet:[['cp',{f:'parquet',m:BD(8,5),d:'linen'}]],
twinlink:[['tw',{f:'teahouse',m:'ob(p,16.,14.)',d:'felt'}]],
jigsaw:[['jg',{f:'jig',m:'min(bq(p,B0,13.,6.),bq(p,B1,7.,12.))',d:'wood',dk:.4}]],
darkchess:[['dk',{f:'teahouse',m:BD(12,9),d:'wood'}]],
bombcave:[['bo',{f:'rockcave',m:BD(9,7),d:'stone',dk:.5}]],
gridmechs:[['mech',{f:'steel',m:BD(8,10),d:'grass',dk:.5}]],
rushkitchen:[['kitc',{f:'kitchen',m:'bq(p,vec4(GR.xy,GR.zz*7.),2.,4.)',d:'marble'}]],
hexlands:[['hexl',{d:'linen',dk:.5}]],
pegquest:[['peg',{f:'casino',m:'bq(p,B0,11.,6.)',d:'felt'}]],
pegs:[['peg',{f:'library',m:'ln(p-vec2(200.,H*.5))-R0'}]],
rail:[['rail',{f:'tinker',m:'bq(p,vec4(GR.xy,vec2(400.-2.*GR.x)),12.,10.)',d:'grass',dk:.6}]],
/* 下面只加實拍細紋、不換底圖（場景本來就完整的） */
brawl:[['brr',{d:'grass',ds:120,dk:.5}]],
bubble:[['lab',{d:'rock',dk:.45}]],
bus:[['bu',{d:'stone',ds:130,dk:.55}]],
conveyor:[['kt',{d:'wood',dk:.5}]],
draft:[['dft',{d:'wood',dk:.55}]],
crowd:[['crw',{d:'stone',dk:.5}]],
ballx:[['blx',{d:'sand',dk:.6}]],
bag:[['bgb',{d:'rock',dk:.5}],['brg',{d:'stone',dk:.5}]],
bounce:[['bnc',{d:'slate',dk:.55}]],
fab:[['fab',{d:'stone',ds:200,dk:.55}]],
gears:[['ger',{d:'stone',dk:.5}]],
gardenline:[['gard',{d:'grass',ds:130,dk:.7}]],
hexdef:[['hx0',{d:'grass',ds:130,dk:.55}]],
hole:[['hgd',{d:'stone',ds:180,dk:.4}]],
jokerhand:[['jk',{d:'felt',dk:.6}]],
lord:[['ldr',{d:'stone',dk:.5}]],
metro:[['met',{d:'linen',ds:110,dk:.5}]],
paint:[['pnt',{d:'wood',dk:.5}]],
pin:[['pin',{d:'metal',dk:.5}]],
pinfort:[['bkpf',{d:'grass',ds:130,dk:.6}]],
pixshot:[['pix',{d:'rock',dk:.6}]],
sand:[['sand',{d:'rock',dk:.5}]],
drip:[['drp',{d:'rock',dk:.5}]],
serpent:[['spf',{d:'grass',ds:140,dk:.55}]],
shelf:[['sf',{d:'dwood',dk:.6}]],
water:[['herb',{d:'dwood',dk:.6}]],
starpool:[['pool',{d:'felt',dk:.6}]],
islandtown:[['isle',{d:'grass',dk:.4}]],
dicearena:[['dice',{d:'wood',dk:.45}]],
slotrent:[['slot',{d:'leather',dk:.5}]],
maze:[['bkpit',{d:'rock',dk:.5}]],
tricity:[['bkplz',{d:'stone',dk:.5}]],
pawn:[['bkpww',{d:'wood',dk:.5}]],
cover:[['bkroof',{d:'wood',dk:.35}]],
roll:[['tk',{d:'wood',dk:.5}]],
ring:[['rg',{d:'metal',dk:.45}]],
screw:[['scb',{d:'metal',dk:.4}]],
diver:[['bkdv',{d:'rock',ds:150,dk:1,w:'step(ed(vec2(p.x,p.y+B0.x)),0.)',o:'vec2(0.,B0.x)'}]],
bigtwo:[['b2',{d:'felt',ds:120,dk:.6}]],
spotdiff:[['sp',{d:'plaster',dk:.5}]],
blast:[['blst',{f:'bund'}]]
  };
  const find=key=>{const l=TAB[CURID];if(l)for(const [k,o] of l)if(key.startsWith(k))return o.off?null:o;return null};
  /* 回傳 null＝這個場景沒有底圖；{wait}＝還在下載；{bad}＝抓不到；其餘＝可以用 */
  const st=o=>{if(!(window.SCN_FILES||{})[o.f||'d-'+o.d])return'bad';const a=img(o.f||'d-'+o.d),b=o.d?img('d-'+o.d):null;if(a.bad||(b&&b.bad))return'bad';if(a.ok&&(!b||b.ok))return'ok';return performance.now()-a.t>6000?'bad':'wait'};
  const of=key=>{const o=find(key);if(!o)return null;const s=st(o);return s==='ok'?o:s==='wait'?{wait:1}:null};
  const wait=key=>{const o=find(key);return!!o&&st(o)==='wait'};
  /* DOM 遊戲的背景：el 換成實景底圖，上面蓋一層 dim（0～1，越大越暗，字才清楚）；fr＝木框牌桌（四邊用九宮格拉開，框不會變形） */
  const TP={desk90:1,desktop:1,party:1,tatami:1,teahouse:1};
  const css=(el,f,dim,fr)=>{if(!el||!(window.SCN_FILES||{})[f])return;const q=img(f),go=()=>{if(!q.ok||!el.isConnected)return;el.classList.add(fr?'plf':'plb');el.style.cssText+=fr?`;border-image:url(${url(f)}) 46 fill / 22px / 0 stretch`:`;background:linear-gradient(rgba(10,12,26,${dim}),rgba(10,12,26,${dim*.8})),url(${url(f)}) ${TP[f]?'top':'center'}/cover`};if(q.ok)go();else q.el.addEventListener('load',go)};
  /* 立體遊戲用：四張灰階細紋併成一張圖的四個色版（只做一次） */
  const PK={},pack=l=>PK[l]||(PK[l]=Promise.all(l.map(f=>new Promise((r,j)=>{if(!(window.SCN_FILES||{})['d-'+f])return j();const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=url('d-'+f)}))).then(a=>{const w=a[0].naturalWidth,d=new Uint8Array(w*w*4),c=document.createElement('canvas');c.width=c.height=w;const x=c.getContext('2d',{willReadFrequently:true});a.forEach((i,k)=>{x.drawImage(i,0,0,w,w);const q=x.getImageData(0,0,w,w).data;for(let n=0;n<w*w;n++)d[n*4+k]=q[n*4]});return{w,d}}).catch(()=>{delete PK[l];return null}));
  /* 直接畫在畫布上的場景：疊一層實拍細紋（overlay，中間灰＝不變）。t 是細紋檔、s 是一張鋪多大、a 是強度、ox/oy 跟著鏡頭移動 */
  const PA={},tex=(c,t,x,y,w,h,s,a,ox,oy)=>{const f='d-'+t;if(!(window.SCN_FILES||{})[f])return;const q=img(f);if(!q.ok)return;let g=PA[t];if(!g){g=PA[t]=document.createElement('canvas');g.width=g.height=256;g.getContext('2d').drawImage(q.im,0,0,256,256)}const p=c.createPattern(g,'repeat'),k=(s||160)/256;c.save();c.globalCompositeOperation='overlay';c.globalAlpha*=a===undefined?.7:a;c.translate(ox||0,oy||0);c.scale(k,k);c.fillStyle=p;c.fillRect((x-(ox||0))/k,(y-(oy||0))/k,w/k,h/k);c.restore()};
  /* 盤面本身不是場景著色器畫的遊戲：整個舞台的背景換成實景底圖 */
  const SB={match:['jewel',.12]},stage=id=>{const e=document.getElementById('stage'),q=SB[id];e.style.removeProperty('background');if(!q||!(window.SCN_FILES||{})[q[0]])return;const u=`linear-gradient(rgba(10,12,26,${q[1]}),rgba(10,12,26,${q[1]})),url(${url(q[0])}) top/cover`,i=img(q[0]),go=()=>{if(i.ok&&CURID===id)e.style.setProperty('background',u,'important')};if(i.ok)go();else i.el.addEventListener('load',go)};
  document.head.insertAdjacentHTML('beforeend','<style>#stage .grid8.m3{background:linear-gradient(#141a34e0,#0c1024e8);border-radius:16px;box-shadow:0 0 0 2px #e8c27a,0 0 0 9px #3a2014,0 0 0 10px #c8985a88,0 16px 34px 8px #000a}</style>');
  const rd=(...l)=>l.every(f=>{if(!(window.SCN_FILES||{})[f])return true;const q=img(f);return q.ok||q.bad||performance.now()-q.t>4000});
  const src=(body,o)=>!o.f?`uniform sampler2D DT;
${body}
vec3 plt(vec2 p){float e=texture2D(DT,(p${o.o?'+'+o.o:''})/${(o.ds||160).toFixed(1)}).r*2.;return scn(p)*mix(1.,e,${(o.dk||.6).toFixed(2)}${o.w?'*'+o.w:''});}`:`uniform sampler2D PT,DT;
${o.m?body:''}
${o.m?`float pm_(vec2 p){return ${o.m};}`:''}
vec3 plt(vec2 p){float PH=900.,k=max(1.,H/PH);vec2 q=vec2((p.x-200.)/k+200.,${o.a?'p.y/k':'p.y<H*.5?p.y/k:PH-(H-p.y)/k'});
  vec3 b=texture2D(PT,vec2(q.x/400.,q.y/PH)).rgb${o.g?`*${o.g.toFixed(2)}`:''};
${o.m?`  float d=pm_(p);if(d>1.)return b*mix(.36,1.,S(-4.,26.,pm_(p-vec2(5.,11.))));
  vec3 c=scn(p);${o.d?`float e=texture2D(DT,p/${(o.ds||160).toFixed(1)}).r*2.;c*=mix(1.,e,${(o.dk||.6).toFixed(2)});`:''}
  return mix(c,b*mix(.36,1.,S(-4.,26.,pm_(p-vec2(5.,11.)))),S(-.7,.7,d));`:'  return b;'}}`;
  const uni=o=>{const u=o.f?{PT:IM[o.f].im}:{};if(o.d)u.DT=IM['d-'+o.d].im;return u};
  /* 首頁開著沒事時，慢慢把底圖先抓好，之後離線也有；省流量模式就不抓 */
  const warm=async()=>{try{const n=navigator.connection;if(n&&(n.saveData||/2g/.test(n.effectiveType||'')))return;if(!window.caches||!navigator.serviceWorker||!navigator.serviceWorker.controller)return;
      for(const f in window.SCN_FILES||{}){if(await caches.match(url(f)))continue;await fetch(url(f));await new Promise(r=>setTimeout(r,400))}}catch(e){}};
  setTimeout(warm,25000);
  return{img,url,of,wait,css,pack,tex,rd,stage,src,uni}})();
