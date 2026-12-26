/* ===== 晨霧旅團：玩家自己的視角 MVIEW =====
   存檔 mist.view（每台手機各記各的，因為螢幕大小不同）：
   {z 遠近倍數, p 高低（加在平常的俯角上）, zb 打王時自己調過的遠近, bo 打王自動拉遠, fw 鏡頭跟著走路方向轉（預設不轉）, up 上半邊單指拖曳轉視角, tip 提示過了}
   遠近分兩段算：K×z 是玩家的倍數，G.cam.d 是遊戲看情況（打架、打王）調的基本距離。 */
const MVIEW=(()=>{
const KEY='mist.view',cl=(v,a,b)=>v<a?a:v>b?b:v,B=10.8,K=1.28,Z=[.5,1.9],PI=[-.30,.62],D=()=>({z:1,p:0,zb:0,bo:1,fw:0,up:1});
let Q=null;
const cfg=()=>{if(Q)return Q;let q=null;try{q=JSON.parse(localStorage.getItem(KEY))}catch(e){}/* 以前「鏡頭遠近」選過近或遠的，照樣偏近、偏遠 */const o=MD.S?MD.S.zm:1;Q=Object.assign(D(),q||{z:o===0?.72:o===2?1.3:1});Q.z=cl(+Q.z||1,...Z);Q.p=cl(+Q.p||0,...PI);Q.zb=Q.zb?cl(+Q.zb||1,...Z):0;return Q};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(Q))}catch(e){}};
const boss=G=>!!(G.boss||G.TI&&G.TI.on);let hold=0;
/* 遊戲自己想要的距離（還沒乘玩家的倍數） */
const want=(G,f)=>{const q=cfg(),b=boss(G);if(b&&q.zb)return B*q.zb/q.z;if(!q.bo)return B;const t=b?(G.TI&&G.TI.on?15:17):f?12.4:B;/* 玩家本來就拉得比這還遠，就不再往外拉 */return q.z>1?Math.max(B,t/q.z):t};
const mul=()=>K*cfg().z;
/* 兩指縮放：k 是要變成現在的幾倍 */
const zoom=(G,k)=>{const q=cfg();if(boss(G)){const n=cl((q.zb||G.cam.d*q.z/B)*k,...Z);q.zb=n;G.cam.d=B*n/q.z}else{const n=cl(q.z*G.cam.d/B*k,...Z);q.z=n;G.cam.d=B}};
const turn=(G,dx,dy)=>{const q=cfg();G.cam.yaw-=dx*.012;q.p=cl(q.p+dy*.005,...PI);hold=G.t+4};
const held=G=>G.t<hold&&hold-G.t<5||!cfg().fw;
/* 切換固定／跟著轉；回傳切完是不是跟著轉 */const follow=()=>{const q=cfg();q.fw=q.fw?0:1;hold=0;save();return!!q.fw};
/* 轉到角色背後，只轉這一次 */const behind=G=>{G.cam.yaw=G.P.f+Math.PI;hold=G.t+4};
/* ---------- 不要鑽進房子 ----------
   房子和城牆的高度照模型算一次。擋在中間的會自己變透明，這裡只管鏡頭本身：先抬高看過去，太高的牆才往前靠。 */
const TOP={};const top=q=>{const r=q[7];if(!r)return-99;let h=TOP[r[0]];if(h===undefined){h=0;const m=/^(.*?)(\d+)$/.exec(r[0]);try{const d=MW.proto(m[1],+m[2]).n.D;for(let i=1;i<d.length;i+=10)if(d[i]>h)h=d[i]}catch(e){h=5}TOP[r[0]]=h}return r[1]+h*r[2]};
const over=(x,z,m)=>{let t=-99;const L=MW.cols(x,z);if(L)for(const q of L){let hit;const dx=x-q[0],dz=z-q[1];if(q[2])hit=q[2]>1.2&&Math.hypot(dx,dz)<q[2]+m;else{const s=q[5],c=q[6];hit=Math.abs(dx*c-dz*s)<q[3]+m&&Math.abs(dx*s+dz*c)<q[4]+m}if(hit){const h=q[7]?top(q):q[2]?MW.H(q[0],q[1])+7:-99;if(h>t)t=h}}return t};
let up=0,near=1,lt=0;
/* at 看的點、yw 方向、pi 俯角、d 距離 → [俯角, 距離] */
const clear=(G,at,yw,pi,d,jump)=>{const s=Math.sin(yw),c=Math.cos(yw);let need=pi,soft=pi;const n=Math.max(4,Math.ceil(d/1.6)),L=d*Math.cos(pi);for(let i=1;i<=n;i++){const u=L*i/n,x=at[0]+s*u,z=at[2]+c*u,g=MW.H(x,z)+.9,t=over(x,z,.5)+.6;if(g>at[1])need=Math.max(need,Math.atan2(g-at[1],u));if(t>at[1]){const a=Math.atan2(t-at[1],u);if(u>L-2.2)need=Math.max(need,a);else soft=Math.max(soft,a)}}
 let w=Math.max(need,Math.min(soft,pi+.22)),k=1;if(w>1.25){/* 抬到底還是過不去：靠近一點 */w=1.25;for(let e=.9;e>.3;e-=.1){const u=L*e;if(at[1]+Math.tan(Math.max(pi,.5))*u>Math.max(over(at[0]+s*u,at[2]+c*u,.5)+.6,MW.H(at[0]+s*u,at[2]+c*u)+.9)){k=e;w=Math.max(pi,.5);break}}}
 const dt=cl(G.t-lt,0,.1);lt=G.t;const a=w-pi;if(jump){up=a;near=k}else{up+=(a-up)*(1-Math.exp(-dt*(a>up?7:2)));near+=(k-near)*(1-Math.exp(-dt*(k<near?9:2)))}return[pi+up,d*near]};
const pitch=pi=>cl(pi+cfg().p,.05,1.3);
/* ---------- 手指 ---------- 
   下半邊單指＝走路；上半邊單指＝轉視角；一指走路時，另一指拖空白處＝轉視角；兩指一起放＝縮放 */
const area=(y,H)=>cfg().up&&y<H*.42;
const pinch=(a,b)=>{const m=q=>Math.hypot(q.x-q.sx,q.y-q.sy)<10;return a.rot&&b.up||m(a)&&Math.abs(b.t-a.t)<300};
const tip=G=>{const q=cfg();if(q.tip)return;q.tip=1;save();G.say_('上半邊拖曳轉視角，兩指拉開或捏合調遠近','#cfe8ff',15)};
/* ---------- 設定頁 ---------- */
const deg=()=>Math.round((.42+cfg().p)*57.3),pct=()=>Math.round(cfg().z*100);
const page=()=>{const q=cfg(),R=(k,n,v,a,b,s,l,r,t)=>`<div class="gqr"><b>${n}</b><i class="vv" data-vv="${k}">${t}</i><input type="range" data-v="${k}" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${n}"><small class="vr"><span>${l}</span><span>${r}</span></small></div>`,T=(k,n,d)=>`<div class="c"><div><b>${n}</b><small>${d}</small></div><button data-a="vw" data-k="${k}" class="${q[k]?'on':''}">${q[k]?'開':'關'}</button></div>`;
 return R('z','距離',q.z,Z[0],Z[1],.01,'近','遠',pct()+'%')+R('p','高度',q.p,PI[0],PI[1],.01,'低，看得到天空','高，往下看',deg()+' 度')+'<div style="height:12px"></div>'+T('bo','打王時自動拉遠','已經拉得很遠就不會再動。打王時自己捏合過，下次打王就照那個距離'+(q.zb?'（現在 '+Math.round(q.zb*100)+'%）':''))+T('fw','鏡頭跟著走路方向轉',q.fw?'自己轉過以後，會先停 4 秒':'現在是固定的，只有你自己轉才會動')+T('up','上半邊單指拖曳轉視角','關掉的話，整個畫面都能拖著走路，走路時用另一隻手指轉視角')+'<div class="row"><button data-a="vw" data-k="clr">全部還原</button></div>'};
const set=(G,k)=>{const q=cfg();if(k==='clr'){Q=Object.assign(D(),{tip:q.tip});G.cam.d=B}else q[k]=q[k]?0:1;save()};
/* 拉桿一拖就看得到，不重畫整頁 */
const bind=(el,G)=>el.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.v;if(k!=='z'&&k!=='p')return;const q=cfg(),v=+e.target.value;if(k==='z'){q.z=cl(v,...Z)}else q.p=cl(v,...PI);const o=el.querySelector(`[data-vv="${k}"]`);if(o)o.textContent=k==='z'?pct()+'%':deg()+' 度';save()});
const brief=()=>{const q=cfg();return`${q.fw?'跟著走路轉':'固定不轉'}，距離 ${pct()}%，高度 ${deg()} 度。遊戲中兩指捏合也能調`};
const CSS='.mst .vv{float:right;font-style:normal;font-size:15px;color:#cfe8ff}.mst input[type=range]{display:block;width:100%;height:44px;margin:0;accent-color:#7fe0b0;touch-action:pan-y}.mst .vr{display:flex!important;justify-content:space-between;margin-top:-6px}';
return{follow,behind,cfg,save,want,mul,zoom,turn,held,clear,pitch,area,pinch,tip,page,set,bind,brief,CSS,boss,over,/* 換帳號或還原時重讀 */reload(){Q=null}}})();
