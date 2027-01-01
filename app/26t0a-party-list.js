/* ===== 線上房間列表（聚會房間）：誰都看得到，點了就進；有密碼的先問密碼 =====
   資料庫 pub/<房號>：房名、房主、遊戲、人數、有沒有鎖。密碼不在裡面，由房主的手機自己核對。
   pubk/<房號>：房主的鑰匙，誰都讀不到；每次寫 pub 都要同時交出同一把鑰匙，別人就改不了、刪不掉這一列。規則在 tools/db-rules.json。
   房主每 15 秒報一次，50 秒沒消息就不列；2 分鐘沒消息的任何人都能清掉。 */
const PLIST=(()=>{const LIVE=50000,OLD=150000,NOW={'.sv':'timestamp'};
const base=()=>{try{const x=localStorage.getItem('puzzlebox.lburl');if(x&&/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.firebasedatabase\.app\/?$/.test(x))return x.replace(/\/$/,'')}catch(e){}return'https://puzzle-box-rank-default-rtdb.asia-southeast1.firebasedatabase.app'};
/* 跟排行榜一樣：只有正式網址上的真人會寫進正式資料庫 */
const mayPut=()=>!/\/\/puzzle-box-rank-default-rtdb\./.test(base())||!navigator.webdriver&&/^(puzzle\.jiangxinlab\.com|jiangxinwenguan-collab\.github\.io)$/.test(location.hostname);
const patch=o=>mayPut()?fetch(base()+'/.json',{method:'PATCH',body:JSON.stringify(o)}).then(r=>r.ok,()=>false):Promise.resolve(false);
/* 依序送：剛關房就不會被慢到的那次報平安又寫回來 */let q=Promise.resolve();const line=f=>q=q.then(f,f);
const put=(code,k,r)=>line(()=>patch({['pub/'+code]:{...r,t:NOW},['pubk/'+code]:{k,t:NOW}})),del=(code,k)=>line(()=>patch({['pub/'+code]:null,['pubk/'+code]:{k,t:0}}));
/* 手機時鐘可能不準：時間對得上，或看到它還在更新，都算活著 */const at={};
const list=async()=>{const r=await fetch(base()+'/pub.json',{cache:'no-store'});if(!r.ok)throw new Error(r.status);const j=await r.json()||{},n=Date.now(),L=[],top=Math.max(0,...Object.values(j).map(x=>+x.t||0));
  for(const c in j){const x=j[c],a=at[c]||(at[c]={t:x.t,at:0});if(a.t!==x.t){a.t=x.t;a.at=n}if(n-a.at<LIVE||Math.abs(n-x.t)<LIVE)L.push({...x,code:c});else if(top-x.t>OLD&&n-x.t>OLD)patch({['pub/'+c]:null,['pubk/'+c]:null})}return L.sort((a,b)=>b.t-a.t)};
const watch=cb=>{let on=true,busy=false;const f=async()=>{if(!on||busy||document.hidden)return;busy=true;let l=null;try{l=await list()}catch(e){}busy=false;if(on)cb(l)};const t=setInterval(f,4000);f();return()=>{on=false;clearInterval(t)}};
return{put,del,watch}})();
