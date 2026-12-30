/* ===== 晨霧旅團（六之四）：裝備 → 人物造型 MGL =====
   從裝備名稱看出地區（前綴）和款式（後綴），套裝看 it.set；造型本身畫在 29zy9k。
   加新國家：把 PRE 新的那組前綴照順序補進下面的 PX，29zy9k 補配色和頭飾；沒補到的會用第一組，不會出錯。
   存檔：S.lk[部位]＝鎖住的造型（沒有就是照身上的裝備）、S.nh＝1 不戴頭飾、S.wjob＝1 穿職業原本的衣服（只有武器和護符照裝備）、S.glow 極光嶼織的發光披風（三種光）。 */
const MGL=(()=>{
const PX=['木紋 新芽 晨露 草編','霧燈 苔石 林影 螢火','櫻瓣 湖心 漣漪 花見','赤岩 風蝕 夕焰 沙鳴','霜牙 鏡雪 冰稜 極光','青竹 墨玉 河燈 煙雨','長風 草海 黑曜 鷹羽','日紋 沙海 琉璃 鹽晶','橡葉 玫瑰 騎士 獵月','符石 峽灣 爐火 雪犬','翠玉 鼓紋 藤影 可可','褪色 燈芯 霧絲 舊都'].map(s=>s.split(' ')),
 SX=[['長劍','輕劍','闊劍','長杖','木杖','晶杖'],['旅衣','皮甲','斗篷'],['短靴','旅鞋','長靴'],['墜飾','指環','鈴鐺']];
/* 一件裝備長什麼樣子 */const of=it=>{if(!it)return null;const o={t:0,v:0,s:0,r:it.r|0};if(it.e!==undefined)o.e=it.e;if(it.set!==undefined){o.t=10+it.set;return o}const p=(it.n||'').slice(0,2);PX.forEach((L,i)=>{const k=L.indexOf(p);if(k>=0){/* 10～19 給套裝用了，第 10 區以後從 40 開始 */o.t=i>9?i+30:i;o.v=k}});const s=SX[it.s].findIndex(q=>(it.n||'').endsWith(q));o.s=s<0?0:s%3;return o};
/* 主角的外型 S.look＝{g:'m' 男生｜沒有就是女生, hs 髮型, hc 髮色, ey 眼睛, sk 膚色}。選外型的畫面還沒做，目前只有試玩頁會改 */const who=()=>MD.S.look;
const lk=()=>{const S=MD.S;return S.lk&&typeof S.lk==='object'?S.lk:S.lk={}};
/* 現在四個部位的造型。x：試穿用，{部位:裝備} */const cur=x=>[0,1,2,3].map(i=>x&&x[i]?of(x[i]):lk()[i]||of(MD.S.gear[i]));
const make=(q,nh)=>{if(MD.S.wjob)q=[q[0],null,null,q[3]];const [w,b,f,c]=q,cap=MD.S.cap&&MD.S.cap.on?1:0,full=q.every(z=>z&&z.t>9&&z.t<40&&z.t===q[0].t)?1:0,gl=MD.S.glow&&MD.S.glow.on?MD.S.glow.c:0,Y=MD.S.yan,dy=Y&&Y.on>=0&&Y.sw&&Y.sw[Y.on]?Y.sw[Y.on].c:0,o={w,b,f,c,full,nh:nh?1:0,cap,gl,dy};o.wk=JSON.stringify(w);o.k=JSON.stringify([b,f,c,full,o.nh,cap,gl,dy]);return o};
let k0='',g0=null,rs=0;
/* 畫主角時每次都會問：沒變就用上次的 */const gx=()=>{const S=MD.S,q=cur(),k=JSON.stringify(q)+(S.nh?1:0)+(S.wjob?'j':'')+(S.cap&&S.cap.on?1:0)+(S.glow&&S.glow.on?'g'+S.glow.c:'')+(S.yan&&S.yan.on>=0&&S.yan.sw[S.yan.on]?S.yan.sw[S.yan.on].c:'');if(k!==k0){k0=k;g0=make(q,S.nh);rs=1}return g0};
/* 剛換裝：把雙手握劍的那一份也先做好，打到一半才不會頓 */const warm=(cv,hd)=>{if(!rs)return;rs=0;const g=g0;setTimeout(()=>{try{if(g!==g0||hd>93||!AV3_.gl)return;const a=AV3.PRE[0].a,T=AV.look(AV.norm(a));AV3_.chibi.build(Object.assign(AV.norm(a),{ch:1,cv,hd,gx:g,gr:'LR'}),T,{})}catch(e){}},350)};
const name=i=>{const q=lk()[i];return q&&q.n};
const lock=i=>{const S=MD.S,L=lk();if(L[i]){delete L[i];return 0}if(!S.gear[i])return-1;L[i]=Object.assign(of(S.gear[i]),{n:S.gear[i].n});return 1};
const lockAll=()=>{const L=lk(),on=[0,1,2,3].some(i=>L[i]);for(let i=0;i<4;i++)if(on)delete L[i];else lock(i);return!on};
/* ---------- 裝備頁的人物：拖一下可以轉，畫面關掉就停 ---------- */
let ang=-18;
function show(cv,x){const W=300,H=250,t0=performance.now(),g=x?make(cur(x),MD.S.nh):gx();let last=ang,dv=0;cv.style.touchAction='pan-y';let px=null;cv.onpointerdown=e=>{px=e.clientX;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(px===null)return;ang+=(e.clientX-px)*.8;px=e.clientX};cv.onpointerup=cv.onpointercancel=()=>{px=null};
 const one=()=>{const L=MFG.look(),c=MJ.cur(),J=AV3_.moves.job,j=J[c.rt]||J[c.job]||J.sword,t=(performance.now()-t0)/1000;dv+=((ang-last)*-.02-dv)*.3;last=ang;const P=Object.assign({},j.idle(t/j.T.idle%1,L.hd));if(t%3.7<.13)P.ex='blink';AV.poseTo(AV3.PRE[0].a,P,ang,cv,W,H,1.12,2,{view:'cb',z:(L.z||.94)*.9,ch:1,cv:L.cv,hd:L.hd,rim:.5,gx:g,lk:who(),sway:{s:[[dv,.02,-.07-.03*Math.sin(t),.012],[.55,.42,t*4,1.3]],h:[[dv*.6,.01,-.05,.005],[.72,.42,t*4,1.3]]}})};
 const go=()=>{if(!cv.isConnected)return;if(!document.hidden)one();setTimeout(go,50)};one();setTimeout(go,50)}
return{who,of,cur,make,gx,warm,lock,lockAll,lk,name,show,PX}})();
