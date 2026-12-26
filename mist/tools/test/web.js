/* 用真的網址結構測：合輯在 /、旅團在 /mist/。查離線能不能開、兩邊快取會不會互刪、帳號進度有沒有分開、匯出匯入。 */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),A=require('assert'),R=path.join(__dirname,'../../..');
const TY={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/json','.jpg':'image/jpeg'};let swap={};
const sv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';if(swap[f]){r.writeHead(200,{'content-type':TY[path.extname(f)]});r.end(swap[f]);return}const p=path.join(R,f);if(!p.startsWith(R)||!fs.existsSync(p)){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)});
(async()=>{await new Promise(k=>sv.listen(0,k));const U='http://localhost:'+sv.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),x=await b.newContext({viewport:{width:390,height:844}});await x.addInitScript(()=>{window.__swtest=1});const p=await x.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
const ready=()=>p.waitForFunction(()=>window.MIST_APP,null,{timeout:30000}),keys=()=>p.evaluate(async()=>{const o={};for(const k of await caches.keys())o[k]=(await(await caches.open(k)).keys()).length;return o});
const till=async f=>{for(let i=0;i<120;i++){if(await p.evaluate(f))return;await p.waitForTimeout(250)}throw new Error('等太久 '+f)};
/* 合輯的快取裝起來（用很小的假檔案表，只測它的清理規則） */
const sw=fs.readFileSync(R+'/sw.js','utf8').replace(/\/\*FILES\*\/[\s\S]*?\/\*FILES_END\*\//,'const FILES={};');const bump=n=>swap['/sw.js']=sw.replace(/puzzlebox-v\d+/,'puzzlebox-v'+n);bump(900);swap['/blank.html']='<title>合輯</title>';
await p.goto(U+'/blank.html');const reg=()=>p.evaluate(async()=>{const r=await navigator.serviceWorker.register('/sw.js');await r.update();await new Promise(k=>setTimeout(k,1500))});await reg();
await p.goto(U+'/mist/');await ready();await till(async()=>{const r=await navigator.serviceWorker.getRegistration('/mist/');return r&&r.active&&r.scope.endsWith('/mist/')});console.log('旅團裝好',await keys());
await p.goto(U+'/blank.html');bump(901);await reg();let k=await keys();console.log('合輯更新後',k);A.ok(k['puzzlebox-v901']!==undefined&&!('puzzlebox-v900'in k)&&k['mist-v1']>80,'合輯更新不可以刪掉旅團的快取');
/* 旅團改版：合輯的快取要留著 */
const f0=fs.readFileSync(R+'/mist/sw.js','utf8');swap['/mist/sw.js']=f0.replace("C='mist-v1'","C='mist-v2'");await p.goto(U+'/mist/');await ready();await till(async()=>{const k=await caches.keys();return k.includes('mist-v2')&&!k.includes('mist-v1')});k=await keys();console.log('旅團更新後',k);A.ok('puzzlebox-v901'in k);await till(()=>!document.getElementById('upd').hidden);
/* 離線 */
await x.setOffline(true);await p.goto(U+'/mist/');await ready();A.equal(await p.textContent('#go'),'出發');console.log('離線開得起來');await x.setOffline(false);
/* 帳號 */
const lv=n=>JSON.stringify({v:1,lv:n,t:Date.now()});await p.evaluate(s=>{localStorage.clear();localStorage.setItem('mist.how','1');localStorage.setItem('mist.save',s);localStorage.setItem('puzzlebox.mist2','x')},lv(7));await p.reload();await ready();A.match(await p.textContent('#sub'),/^7 級/);
await p.evaluate(()=>localStorage.setItem('puzzlebox.sync.own','{"u":"111","e":"a"}'));await p.reload();await ready();A.equal(await p.textContent('#go'),'出發');await p.click('#go');A.match(await p.textContent('#sheet'),/7 級/);await p.click('[data-y]');A.ok(await p.evaluate(()=>!localStorage.getItem('mist.save')&&JSON.parse(localStorage.getItem('mist.save.111')).lv===7));
await p.evaluate(()=>{MIST_APP.quit();localStorage.setItem('puzzlebox.sync.own','{"u":"222","e":"b"}')});await p.reload();await ready();A.equal(await p.textContent('#go'),'出發');A.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('mist.save.111')).lv===7));console.log('帳號分開');
/* 匯出、匯入、合輯存檔沒被動到 */
await p.click('#opt');await p.setInputFiles('#sheet input',{name:'a.json',mimeType:'application/json',buffer:Buffer.from('{"app":"x"}')});await p.waitForFunction(()=>/不是旅團/.test(document.getElementById('msg').textContent));
await p.setInputFiles('#sheet input',{name:'a.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'mist',save:JSON.parse(lv(33))}))});await p.waitForFunction(()=>/完成/.test(document.getElementById('msg').textContent));A.match(await p.textContent('#sub'),/^33 級/);
const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=out]')]);A.equal(JSON.parse(fs.readFileSync(await d.path())).save.lv,33);A.equal(await p.evaluate(()=>localStorage.getItem('puzzlebox.mist2')),'x');console.log('匯出匯入 OK');
A.deepEqual(er,[]);await b.close();sv.close();console.log('全部通過')})().catch(e=>{console.error(e);process.exit(1)});
