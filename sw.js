const C='puzzlebox-v116';
/* FILES：檔案 → 內容指紋，由 node tools/build.js 自動產生，不要手改。
   更新時只下載指紋有變的檔案，沒變的從舊快取直接搬過來。 */
/*FILES*/const FILES={"index.html":"582203bfa3b2",
 "net.js":"7835b76a26e1",
 "manifest.webmanifest":"4a38a523fc93",
 "icon-180.png":"3dfdb1c6d943",
 "icon-192.png":"ec261cefa90c",
 "icon-512.png":"beb2aeb4c3b8",
 "app/01-light-blocks-water.js":"5525de083edb",
 "app/02-knot-match-merge-etc.js":"5b1d494ae77a",
 "app/03-crowd.js":"721e24bd4fe3",
 "app/04-hole.js":"8d0df5b2952a",
 "app/05-draft-plane-paint.js":"e29a79d7c6e1",
 "app/06-gears-archery-kings.js":"44ca9522260d",
 "app/07-slide-survivor.js":"cf2913b0f534",
 "app/08-blast.js":"3fdf6900e73a",
 "app/09-core.js":"c75a643b062d",
 "app/10-bag.js":"ef46c043913a",
 "app/11-bounce.js":"c04654b01da4",
 "app/12-conveyor-hexdef-sudoku-etc.js":"bbf1e21ae3ae",
 "app/13-mine-link-tiles-etc.js":"4ac4526abdd5",
 "app/14-bus-hexa-mmk-etc.js":"fb524f392a50",
 "app/15-serpent-lord.js":"6858b888518a",
 "app/16-ballx.js":"4912f229254d",
 "app/17-core.js":"e29138f7129e",
 "app/18-core.js":"7c5620c251da",
 "app/19-core.js":"1c2d895ce13e",
 "app/20-jinnang.js":"e8890c04f022",
 "app/21-brawl.js":"16664ab5a222",
 "app/22-crown-nono-arrow-etc.js":"510af2770dcc",
 "app/23-tangram-brew-trio-etc.js":"3af107193caf",
 "app/24-pixshot-sand-bubble-etc.js":"c962f5b16614",
 "app/25-rail-fab-pin.js":"c2e5de8b3a7b",
 "app/26-ring-fly-roll-etc.js":"833afd69829e",
 "app/26b-new43-kit.js":"75d303765258",
 "app/26c-new43-logic.js":"6f95c911c7af",
 "app/26d-new43-logic2.js":"5d4fdb999f8c",
 "app/26e-new43-space.js":"7b6d2159242f",
 "app/26f-new43-picture.js":"e40f1f77bc01",
 "app/26g-new43-match.js":"de77aec2f9a8",
 "app/26h-new43-match2.js":"145a88e2b357",
 "app/26i-new43-cards.js":"af3e8463b6f2",
 "app/26j-new43-rogue.js":"1a5c13f3d7eb",
 "app/26k-new43-tactic.js":"d87caee0e005",
 "app/26l-new43-land.js":"54f3e3f75e17",
 "app/26m-new43-table.js":"16dbdc417789",
 "app/26n-new43-action.js":"7561cb9087ef",
 "app/26o-new43-action2.js":"3a565110e38b",
 "app/26p-new43-action3.js":"953af69ccba5",
 "app/27-core.js":"aa149c0964bd",
 "app/28-core.js":"e7c043669745",
 "app/28t-fx-bake.js":"c7847c855a3d",
 "app/28u-fx-gems.js":"cbe3ad48392e",
 "app/28v-fx-monsters.js":"cdd42756ed07",
 "app/28va-fx-slime.js":"7e7e1618d40f",
 "app/28vb-fx-beasts.js":"df77bfd9d77f",
 "app/28vc-fx-heroes.js":"43f9d1bea0db",
 "app/28w-fx-mmk.js":"7c5288d097d4",
 "app/28x1-fx-solid.js":"733d93b94a7c",
 "app/28x2-fx-sweets.js":"62686375182b",
 "app/28x3-fx-beasts.js":"b4f8cd4726c0",
 "app/28x4-fx-balls.js":"2f1773deb7a1",
 "app/28x5-fx-light-water.js":"a8914a0d0c70",
 "app/28y-mastery.js":"805ce2061db7",
 "app/28y1-fx-stage.js":"696c09c28225",
 "app/28y2-fx-toys.js":"77fb01810957",
 "app/28y3-fx-toygames.js":"fe6b08c9d6f7",
 "app/28y4-fx-toys2.js":"525db7ec4493",
 "app/28y5-fx-toygames2.js":"0d058d86b49f",
 "app/28y6-fx-toys3.js":"7eca8eff3667",
 "app/28y7-fx-toygames3.js":"adeb5d16ddba",
 "app/28z-avatar-acts.js":"3bac3ef545eb",
 "app/28za-search.js":"e4839bbcb79b",
 "app/28zb-costume-list.js":"88fb5835f36b",
 "app/29-core.js":"1889e96e17cf",
 "app/29x-avatar-art.js":"94a7e782a9ab",
 "app/29y-avatar-hair.js":"7f003a26ff32",
 "app/29z-avatar-body.js":"cb82765bbbd0",
 "app/29zx-avatar-acc.js":"ae8711a0d7c9",
 "app/29zy1-avatar3-data.js":"b8d11bc85f35",
 "app/29zy2-avatar3-core.js":"42b7814115c3",
 "app/29zy3-avatar3-face.js":"de6fb037cdc2",
 "app/29zy4-avatar3-hair.js":"1fcbdac98e96",
 "app/29zy5-avatar3-body.js":"48fa807624d3",
 "app/29zy6-avatar3-acc.js":"cea583b9c682",
 "app/29zy7-avatar3-cloth.js":"66f65ff86d0d",
 "app/29zy8-avatar3-shape.js":"75c72e665496",
 "app/29zy9-avatar3-pinch.js":"806114a138f8",
 "app/29zy9a-avatar3-luxe.js":"3faa81c1b37f",
 "app/29zy9b-avatar3-costumes.js":"56b3d30fe002",
 "app/29zy9c-avatar3-tailor.js":"43e053e21531",
 "app/29zz-avatar-engine.js":"582dd916d2e3",
 "app/29zza-costume-ui.js":"e3c9349dfbd1",
 "app/29zzz-clean-ui.js":"ddfa14923f48",
 "app/30-share-url.js":"1c9facdc51ee",
 "cos/01-ming-ma-mian.js":"d2a079b9ce16",
 "cos/02-furisode.js":"ae9bea8dcccc",
 "cos/03-agbada.js":"a199a5da5b0d",
 "cos/04-sherwani.js":"cc7835cf147e",
 "cos/05-star-gown.js":"57b701f16d1a",
 "cos/06-sun-raiment.js":"2a222205986f",
 "cos/13-tang-ruqun.js":"de0bc014560a",
 "cos/14-beizi.js":"afa222163315",
 "cos/15-quju.js":"6a532b48ac73",
 "cos/16-wei-jin.js":"feaf849de4fe",
 "cos/18-yukata.js":"da6bc6efb1ac",
 "cos/19-haori-hakama.js":"8182cda8aee3",
 "cos/21-hanbok.js":"2f8aa9de32c1",
 "cos/23-seonbi.js":"7d7c0f7e5c91",
 "cos/25-thai-silk.js":"574f13aa7d1e",
 "cos/26-ngu-than.js":"37cb1be35b33",
 "cos/27-terno.js":"462010133de3",
 "cos/29-sari.js":"4c519b2a5aee",
 "cos/30-deel.js":"0b009e0714b7",
 "cos/32-safavid.js":"c83fd7ff1c0c",
 "cos/33-habesha.js":"a2e528683e9a",
 "cos/37-highland.js":"f22a02eef597",
 "cos/39-flamenco.js":"eb6bb0c700a9",
 "cos/40-dirndl.js":"3947185e1ce8",
 "cos/41-greek.js":"53090ff51295",
 "cos/43-poblana.js":"9b9161ab8b47",
 "cos/44-flapper.js":"360037e94981"};/*FILES_END*/
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,12);
const sum=async buf=>hex(await crypto.subtle.digest('SHA-256',buf));
async function oldCopy(f,v){
  /* 舊快取裡同一個檔，內容指紋一樣就直接沿用，不重新下載 */
  for(const k of await caches.keys()){if(k===C)continue;
    const r=await (await caches.open(k)).match(f);if(!r)continue;
    const buf=await r.arrayBuffer();
    if(await sum(buf)===v)return new Response(buf,{headers:r.headers})}
  return null}
async function grab(f,v){
  for(let i=0;i<3;i++){
    /* 第一次用一般網址；GitHub 剛發布時可能拿到舊檔，指紋對不上就加參數再抓 */
    const res=await fetch(new Request(i?f+'?t='+Date.now():f,{cache:'reload'}));
    if(!res.ok)throw new Error(f+' '+res.status);
    const buf=await res.clone().arrayBuffer();
    if(await sum(buf)===v)return res;
    await new Promise(r=>setTimeout(r,1500*(i+1)))}
  throw new Error(f+' 指紋不符')}
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(C);
  await Promise.all(Object.entries(FILES).map(async([f,v])=>{
    if(await c.match(f))return;/* 上次裝到一半已抓好的 */
    const r=await oldCopy(f,v)||await grab(f,v);await c.put(f,r)}));
})());self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  /* 首頁網址（…/ 或 …/index.html）一律用快取裡同一份 index.html，不再分開存兩份 */
  const home=u.pathname===new URL('./',self.registration.scope).pathname;
  const req=home?'index.html':e.request;
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&!home){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match('index.html'))))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
