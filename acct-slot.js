/* ===== 帳號各自的存檔（在所有遊戲程式之前執行） =====
   localStorage 裡永遠只放「現在這一份」進度，其他帳號的整份收在 IndexedDB。
   換帳號＝記下要換成誰（GO）→ 重新整理 → 這裡在遊戲還沒讀存檔前，把整份換掉。兩份只會互換，絕不合併。
   puzzlebox.sync.own＝這一份是誰的 {u:帳號編號,e:Email,cl:1 雲端舊檔確定是同一人}；沒有＝還沒有主人（沒登入過的玩家）。
   換到一半斷掉：GO.ph=1 代表舊的已經收好，下次開啟會接著做完。 */
window.SLOT=(()=>{
const OWN='puzzlebox.sync.own',GO='puzzlebox.sync.go',GUEST='guest',L=localStorage,P=Storage.prototype,raw={set:P.setItem,del:P.removeItem};
/* 跟著帳號走的鍵：所有遊戲存檔（含最早期的 zheguang.v1）＋雲端連結狀態；登入資料和測試設定留在這支手機 */
const mine=k=>k==='zheguang.v1'||(k.startsWith('puzzlebox.')&&!/^puzzlebox\.(sync\.(acct|nonce|own|go|cid)|lburl|peerhost|netT)$/.test(k));
const js=k=>{try{return JSON.parse(L.getItem(k))}catch(e){return null}};
const put=(k,v)=>raw.set.call(L,k,typeof v==='string'?v:JSON.stringify(v)),del=k=>raw.del.call(L,k);
const take=()=>{const d={};for(let i=0;i<L.length;i++){const k=L.key(i);if(mine(k))d[k]=L.getItem(k)}return d};
const idb=()=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('手機的儲存空間沒有回應')),8000);let r;try{r=indexedDB.open('puzzlebox-slots',1)}catch(e){clearTimeout(t);return no(e)}
  r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{clearTimeout(t);ok(r.result)};r.onerror=()=>{clearTimeout(t);no(r.error||new Error('手機不讓網頁存檔'))}});
const tx=async(mode,f)=>{const db=await idb();try{return await new Promise((ok,no)=>{const t=db.transaction('s',mode),q=f(t.objectStore('s'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||new Error('存檔寫不進去'))})}finally{db.close()}};
const get=k=>tx('readonly',s=>s.get(k)),save=(k,v)=>tx('readwrite',s=>{s.put(v,k)});
let me=L.getItem(OWN)||'',err='';
/* 換好帳號後，還開著的舊分頁不能再把舊帳號的進度寫進來 */
const ok=k=>!mine(String(k))||(L.getItem(OWN)||'')===me;
P.setItem=function(k,v){if(this===L&&!ok(k))return;return raw.set.call(this,k,v)};
P.removeItem=function(k){if(this===L&&!ok(k))return;return raw.del.call(this,k)};
addEventListener('storage',e=>{if((e.key===OWN||e.key===GO)&&(L.getItem(OWN)||'')!==me&&!js(GO))location.reload()});
async function boot(){const g=js(GO);if(!g||!g.to)return;
  try{
    if(g.ph!==1){const o=js(OWN),id=o?o.u:GUEST,d=take();
      if(o&&o.u===g.to.u){del(GO);return}
      const rec={d,t:Date.now(),o:o||(g.res?{r:g.res}:null)};await save(id,rec);
      const bk=await get(id);if(!bk||JSON.stringify(bk.d)!==JSON.stringify(d))throw new Error('進度沒有收好');
      put(GO,{...g,ph:1})}
    const src=(g.from&&await get(g.from))||await get(g.to.u);
    /* 從這裡開始，localStorage 裡的舊進度已經有一份收好的 */
    put(OWN,'{"u":"*"}');Object.keys(take()).forEach(del);
    if(src)for(const k in src.d)put(k,src.d[k]);
    if(g.from){await save(g.to.u,{d:src.d,t:Date.now(),o:g.to});await save('claimed-'+g.to.u,src);await tx('readwrite',s=>{s.delete(g.from)})}
    put(OWN,g.to);del(GO)}
  catch(e){console.error(e);err=e&&e.message||'換帳號失敗';
    /* localStorage 還沒開始換就失敗：取消，留在原本那份。已經在換：不能讓遊戲用半份存檔開起來，保留 GO 等下次接著做 */
    if(L.getItem(OWN)==='{"u":"*"}')throw e;del(GO)}
  me=L.getItem(OWN)||''}
/* 登入後決定進度歸誰。回傳 'ok' 已經是這個帳號、'go' 要重新整理、{ask} 要先問本人 */
async function pick(u,e,ans){const o=js(OWN),to={u,e};if(o&&o.u===u)return'ok';
  const go=x=>{put(GO,{to,...x});return'go'};
  if(await get(u))return go();
  const cur=!o,g=cur?null:await get(GUEST);
  if(cur){const ce=(L.getItem('puzzlebox.sync.cloud')||'').toLowerCase(),on=L.getItem('puzzlebox.sync.on');
    if(!Object.keys(take()).length)return claim(to);
    if(ce&&ce!==e)return go({res:ce});
    if(!ce&&on&&ans===undefined)return{ask:'cloud'};
    if(ans===false)return go();
    return claim(ce===e?{...to,cl:1}:to)}
  if(!g)return go();
  const r=g.o&&g.o.r;if(r)return r===e?go({from:GUEST,to:{...to,cl:1}}):go();
  if(ans===undefined)return{ask:'guest'};
  return ans?go({from:GUEST}):go()}
/* 認領目前這份：先留一份不會再動的備份，再掛上名字 */
async function claim(to){const d=take();if(Object.keys(d).length)await save('claimed-'+to.u,{d,t:Date.now(),o:null});put(OWN,to);me=L.getItem(OWN);return'ok'}
const info=async k=>{const r=k==='guest'?await get(GUEST):{d:take()};let nm='';try{nm=JSON.parse(r.d['puzzlebox.net']).nm||''}catch(e){}return{nm}};
const backup=async u=>get('claimed-'+u);
return{boot,pick,info,backup,mine,own:()=>js(OWN),err:()=>err}})();
