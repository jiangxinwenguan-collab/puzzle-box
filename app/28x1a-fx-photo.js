/* ===== 遊戲中精緻畫面：實拍級物件圖 PHO =====
   棋子、方塊、道具用 Blender（真的木頭、陶瓷、黃銅、玻璃）先算成去背小圖，併成 scene/s-*.webp；產圖程式在 tools/scene3d/sheets.py。
   各遊戲照舊呼叫 SOLID.strip：這個造型有登記就貼圖，沒登記就照原本的立體畫法。圖抓不到（離線又沒存過）也退回原本畫法。
   登記表（28x1b…，自動產生）：PHO.reg({圖檔名:{p:一格邊長,w:一列幾格,k:{造型:[第幾格,共幾格,1＝可換色]}}})。
   造型的寫法是 strip 的第一個參數；同一個造型有好幾種時寫「參數/id」或「參數/#顏色」，先找得到細的就用細的。
   可換色的造型佔兩格：第一格是明暗（乘上顏色），第二格是反光和其他零件（再疊上去）。 */
const PHO=(()=>{
  const T={},IM={};
  const reg=m=>{for(const f in m){const s=m[f];for(const k in s.k){const [i,n,d]=s.k[k];T[k]={f,p:s.p,w:s.w,i,n,d}}}};
  const url=f=>'scene/'+f+'.webp?h='+window.SCN_FILES[f];
  const img=f=>{let q=IM[f];if(!q){q=IM[f]={ok:false,bad:!(window.SCN_FILES||{})[f],t:performance.now()};if(q.bad)return q;const i=new Image();i.onload=()=>{q.ok=true;q.im=i};i.onerror=()=>{q.bad=true;setTimeout(()=>{delete IM[f]},20000)};i.src=url(f)}return q};
  const find=(k,o)=>T[k+'/'+o.id]||T[k+'/'+o.C]||T[k];
  const cut=(e,i)=>{const c=BAKE.can(e.p);c.getContext('2d').drawImage(IM[e.f].im,i%e.w*e.p,(i/e.w|0)*e.p,e.p,e.p,0,0,e.p,e.p);return c};
  /* 換色：明暗 × 顏色，再疊反光 */
  const dye=(e,j,C)=>{const a=cut(e,e.i+j*2),c=BAKE.can(e.p),x=c.getContext('2d');x.drawImage(a,0,0);x.globalCompositeOperation='multiply';x.fillStyle=C;x.fillRect(0,0,e.p,e.p);x.globalCompositeOperation='destination-in';x.drawImage(a,0,0);x.globalCompositeOperation='lighter';x.drawImage(cut(e,e.i+j*2+1),0,0);return c};
  const MEM=new Map();
  /* 一個造型的第 j 格（已換好色）；還沒下載好回傳 null */
  const cell=(k,j,C)=>{const e=T[k];if(!e||!img(e.f).ok)return null;const id=k+'|'+j+'|'+(e.d?C:'');let c=MEM.get(id);if(!c){if(MEM.size>600)MEM.clear();c=e.d?dye(e,j,C||'#ffffff'):cut(e,e.i+j);MEM.set(id,c)}return c};
  /* 跟 BAKE.strip 一樣的用法 */
  function photo(e,k,n,px,C,alt){let fb=null;const late=()=>{const q=img(e.f);return q.bad||(!q.ok&&performance.now()-q.t>2500)},F=()=>fb||(fb=alt());
    const S={n,px,get done(){return IM[e.f]&&IM[e.f].ok?n:late()?F().done:0},get im(){return Array.from({length:n},(_,i)=>S.at(i))},
      step:()=>!img(e.f).ok&&late()?F().step():false,
      at(f){if(img(e.f).ok)return cell(k,Math.floor((((f|0)%n)+n)%n*e.n/n),C);return late()?F().at(f):null},
      draw(c,f,x,y,w,h){if(!img(e.f).ok&&late())return F().draw(c,f,x,y,w,h);const a=S.at(f);if(!a)return false;c.drawImage(a,x,y,w,h);return true}};
    return S}
  const AT=new Map(),raw=SOLID.strip;
  SOLID.strip=(key,map,mat,n,px,o)=>{o=o||{};const e=find(key,o);if(!e)return raw(key,map,mat,n,px,o);const k=Object.keys(T).find(q=>T[q]===e),id=key+'|'+(o.id||'')+'|'+(o.C||'');let s=AT.get(id);if(!s)AT.set(id,s=photo(e,k,n,px,o.C,()=>raw(key,map,mat,n,px,o)));return s};
  /* 直接貼：中心 (x,y)、半徑 r。還沒下載好回傳 false */
  const draw=(c,k,x,y,r,C,j)=>{const a=cell(k,j||0,C);if(!a)return false;c.drawImage(a,x-r,y-r,r*2,r*2);return true};
  /* 給網頁元件用：把造型變成 CSS 變數（--名字），全部備妥後在 <html> 加上 cls；沒下載到就維持原本樣式 */
  const DONE={};
  const vars=(cls,m)=>{if(DONE[cls])return;DONE[cls]=1;const L=Object.entries(m).map(([n,a])=>[n,...[].concat(a)]);let t=0;
    (function go(){if(L.every(a=>T[a[1]]&&img(T[a[1]].f).ok)){Promise.all(L.map(([n,k,C,j])=>new Promise(r=>cell(k,j||0,C).toBlob(b=>{document.documentElement.style.setProperty('--'+n,`url(${URL.createObjectURL(b)})`);r()})))).then(()=>document.documentElement.classList.add(cls));return}
      if(t++<200)setTimeout(go,150);else DONE[cls]=0})()};
  /* 打碎：把一格造型沿著歪斜的裂縫切成 3×3 塊，回傳 [{im,x,y,r}]（位置與大小以造型半徑為 1） */
  const SM=new WeakMap();
  const shards=im=>{let L=SM.get(im);if(L)return L;L=[];const N=3,w=im.width,P=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)P.push([(i/N+(i%N?(Math.random()-.5)*.17:0))*w,(j/N+(j%N?(Math.random()-.5)*.17:0))*w]);
    const z=Math.ceil(w*.56);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i,Q=[P[k],P[k+1],P[k+N+2],P[k+N+1]],cx=(Q[0][0]+Q[1][0]+Q[2][0]+Q[3][0])/4,cy=(Q[0][1]+Q[1][1]+Q[2][1]+Q[3][1])/4,c=BAKE.can(z),x=c.getContext('2d');x.translate(z/2-cx,z/2-cy);x.beginPath();Q.forEach(q=>x.lineTo(...q));x.closePath();x.save();x.clip();x.drawImage(im,0,0);x.restore();x.globalCompositeOperation='source-atop';x.lineWidth=w*.03;x.strokeStyle='rgba(0,0,0,.35)';x.stroke();L.push({im:c,x:cx/w*2-1,y:cy/w*2-1,r:z/w})}
    SM.set(im,L);return L};
  /* 從原地裂開、往外飛、掉下去 */
  const smash=(fx,im,x,y,r,g)=>shards(im).forEach(s=>{const k=r*(2.2+Math.random()*2.4);fx.add({k:'im',im:s.im,x:x+s.x*r,y:y+s.y*r,vx:s.x*k+(Math.random()-.5)*r*2,vy:s.y*k*.8-r*(2.4+Math.random()*2),g:g||r*24,r:s.r*r,rt:0,w:(Math.random()-.5)*11,l:.55+Math.random()*.3})});
  return{reg,cell,draw,img,vars,smash,has:k=>!!T[k]}})();
