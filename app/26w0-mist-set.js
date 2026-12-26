/* ===== 晨霧旅團：畫質設定 MLX =====
   存檔 puzzlebox.sync.mistgq：{m:'auto'|'eco'|'std'|'fine'|'max', c:{res,sh,gr,fx,fps} 玩家手動指定的項目}
   自動：照手機實際張數一階一階調，但玩家手動指定的項目不會動；選了固定等級就完全不自動改，只提醒。
   MLX.now() → 這一格要用的值。 */
const MLX=(()=>{
/* 每一項的選項：[名稱, 值] */
const O={res:[['低',1.25],['中',2],['高',2.5],['原生',3]],sh:[['關',0],['普通',1],['柔和',2],['完整',3]],gr:[['稀疏',0],['普通',1],['茂密',2],['最密',3]],fx:[['關',0],['基本',1],['精緻',2],['完整',3]],df:[['關',0],['淡',1],['明顯',2]],fps:[['30',30],['60',60],['不限',0]]};
const N={res:['解析度','越高越清楚，也最吃力'],sh:['陰影','選柔和，影子邊緣比較自然；選完整，遠處也有影子'],gr:['草的密度','草多，畫面更滿'],fx:['光影特效','基本：岩石紋理、發光。精緻：加流動的霧、角落陰影、光束。完整：最細'],df:['鏡頭模糊','前面和後面糊一點，畫面像小模型；主角附近永遠清楚。光影特效關掉時沒有作用'],fps:['每秒張數','30 比較省電、不燙；60 比較順']};
const PRE={eco:{res:0,sh:0,gr:0,fx:0,df:0,fps:0},std:{res:1,sh:1,gr:1,fx:1,df:1,fps:1},fine:{res:2,sh:2,gr:2,fx:2,df:2,fps:1},max:{res:3,sh:3,gr:3,fx:3,df:2,fps:2}};
const MN=[['auto','自動'],['eco','省電'],['std','標準'],['fine','精緻'],['max','極致']];
const TX={auto:'先從標準開始，跑得順就慢慢往上加，不順就往下降。你自己指定的項目不會被改。',eco:'最省電、最不燙，適合舊手機或快沒電的時候。',std:'大部分手機都適合。',fine:'岩石、草、霧、光影都打開，建議近三年的手機。',max:'全部開到最高，用手機原生解析度。手機會比較熱、比較耗電。'};
/* 自動的階梯：每一階只多開一兩樣 */
const LAD=[{res:0,sh:0,gr:0,fx:0,df:0,fps:1},{res:0,sh:1,gr:0,fx:0,df:0,fps:1},{res:1,sh:1,gr:1,fx:0,df:0,fps:1},{res:1,sh:1,gr:1,fx:1,df:1,fps:1},{res:1,sh:2,gr:1,fx:1,df:1,fps:1},{res:1,sh:2,gr:2,fx:2,df:2,fps:1},{res:2,sh:2,gr:2,fx:2,df:2,fps:1},{res:2,sh:3,gr:3,fx:2,df:2,fps:1},{res:3,sh:3,gr:3,fx:3,df:2,fps:1}];
let A={i:3,cap:LAD.length-1,ema:16.7,n:0,ok:0,bad:0,last:0,tip:0,fps:60,acc:0,cnt:0,dn:0,pe:0,lk:0,i0:3,wt:120000},old=false;
/* 每台手機各記各的（puzzlebox.sync 開頭的不會跟著雲端存檔跑到別台），換帳號時照樣分開 */const KEY='puzzlebox.sync.mistgq';let Q=null;
const cfg=()=>{if(Q)return Q;try{Q=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!Q||!MN.some(m=>m[0]===Q.m))Q={m:MD.S&&MD.S.eco?'eco':'auto',c:{},i:3};Q.c=Q.c||{};for(const k in Q.c)if(!O[k]||!O[k][Q.c[k]])delete Q.c[k];return Q},put=()=>{try{localStorage.setItem(KEY,JSON.stringify(Q))}catch(e){}};
const idx=()=>{const q=cfg(),b=q.m==='auto'?LAD[A.i]:PRE[q.m]||PRE.std;return Object.assign({},b,q.c)};
const now=()=>{const x=idx(),o={};for(const k in O)o[k]=O[k][Math.min(O[k].length-1,x[k])][1];o.aa=o.fx>2&&o.res>=3?2:4;o.i=x;return o};
/* 舊 iPhone 或螢幕不到三倍的，解析度不會超過螢幕 */const scale=()=>Math.min(window.devicePixelRatio||1,now().res);
const lo=()=>now().fx<1&&now().res<2,eco=()=>{const q=cfg();return q.m==='eco'||now().fps===30&&!now().fx};
/* 每一格量一次實際間隔。d 毫秒；回傳要跟玩家說的話 */
function tick(ts){const d=ts-A.last;A.last=ts;if(d>400||d<=0){A.n=0;return}A.acc+=d;A.cnt++;if(A.acc>1000){A.fps=Math.round(A.cnt*1000/A.acc);A.acc=A.cnt=0}
 A.ema+=(Math.min(d,90)-A.ema)*.06;if(++A.n<50)return;const q=cfg(),tg=now().fps===30||A.lk?34:17.5;
 if(q.m!=='auto'){A.bad=A.ema>tg*1.55?A.bad+d:Math.max(0,A.bad-d*2);if(A.bad>9000&&!A.tip){A.tip=1;return'現在大約每秒 '+Math.round(1000/A.ema)+' 張，想更順可以到設定調低畫質'}return}
 /* 自動：連續不順 1.5 秒就降一階，並記住這一階太重；順了 7 秒再往上試 */
 if(A.ema>tg*1.35){A.ok=0;A.bad+=d;if(A.bad>1500){
   /* 手機開了低耗電模式時，系統固定一秒 30 張，再怎麼降都一樣：降到底還停在 33 毫秒，就把畫質還回去 */
   if(A.dn>1&&!A.i&&A.ema>30&&A.ema<36&&!A.lk){A.lk=1;A.i=A.i0;A.cap=LAD.length-1;A.dn=0;reset();return}
   if(A.i>0){if(!A.dn)A.i0=A.i;A.dn++;A.pe=A.ema;A.cap=Math.max(0,A.i-1);A.i=A.ema>tg*2.6?Math.max(0,A.i-2):A.i-1;q.i=A.i;put();reset()}else A.bad=0}}
 else{A.bad=Math.max(0,A.bad-d);if(A.ema<tg*1.12)A.ok+=d;if(A.ok>7000){A.dn=0;if(A.i<A.cap){A.i++;q.i=A.i;put();reset()}/* 順了很久，再給上一階一次機會 */else if(A.ok>A.wt&&A.cap<LAD.length-1){A.cap++;A.wt*=3;A.ok=0}}}}
const reset=()=>{A.n=0;A.ok=0;A.bad=0;A.ema=16.7};
const begin=()=>{const q=cfg();A=Object.assign(A,{i:Math.min(LAD.length-1,Math.max(0,q.i===undefined?3:q.i)),cap:LAD.length-1,tip:0,last:0,dn:0,lk:0,wt:120000});reset()};
const set=(k,v)=>{const q=cfg();if(k==='m'){q.m=v;q.c={};A.cap=LAD.length-1;A.tip=0}else if(k==='clr')q.c={};else{if(q.c[k]===v)delete q.c[k];else q.c[k]=v;A.tip=0}reset();put()};
/* 設定頁：整塊畫質選項 */
const page=()=>{const q=cfg(),x=idx(),on=Object.keys(q.c).length,B=(a,k,v,t,c)=>`<button data-a="gq" data-k="${k}" data-v="${v}" class="${a?'on':''}${c||''}">${t}</button>`;
 return`<div class="gq">${MN.map(([k,n])=>B(q.m===k,'m',k,n)).join('')}</div><p><small>${TX[q.m]}${q.m==='auto'?'　現在：'+['最省','很省','省','標準','標準加','精緻','精緻加','很高','極致'][A.i]:''}</small></p>`+
 Object.keys(O).map(k=>`<div class="gqr"><b>${N[k][0]}${q.c[k]!==undefined?'<i>手動</i>':''}</b><div class="gq">${O[k].map((o,i)=>B(x[k]===i,k,i,o[0])).join('')}</div><small>${N[k][1]}</small></div>`).join('')+
 `<p><small>現在每秒約 <span data-fps>${A.fps}</span> 張。改了馬上看得到，畫面就在這一頁後面。${on?'':'點任何一項就會固定住，不會被自動調整改掉。'}</small></p>`+(on?`<div class="row"><button data-a="gq" data-k="clr">取消手動，照上面的等級</button></div>`:'')};
const brief=()=>{const q=cfg(),n=Object.keys(q.c).length;return MN.find(m=>m[0]===q.m)[1]+(q.m==='auto'?'，照手機跑得順不順調整':'')+(n?`，另外手動調了 ${n} 項`:'')};
const CSS='.mst.half{top:46%!important;border-radius:20px 20px 0 0;box-shadow:0 -6px 24px #0008}.mst.half nav{display:none}.mst .gq{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin:6px 0}.mst .gq button{min-height:44px;padding:6px 2px;font-size:15px;white-space:nowrap}.mst .gqr{margin:14px 0 0}.mst .gqr b{font-size:16px}.mst .gqr b i{font-style:normal;font-size:12px;font-weight:600;margin-left:8px;padding:2px 7px;border-radius:8px;background:#3a4c74;color:#dfe8ff}.mst .gqr small{display:block;opacity:.75}';
return{O,PRE,LAD,MN,now,idx,cfg,scale,lo,eco,tick,begin,set,page,brief,CSS,get old(){return old},set old(v){old=v},get A(){return A}}})();
