#!/usr/bin/env node
/* 益智合輯 建置工具（不用裝任何套件，Node 18+）
 *
 * 程式本體放在 app/*.js（照檔名順序接起來＝一整支程式，跟以前 index.html 裡那一大段 <script> 完全一樣）。
 * 改完任何檔案後一定要跑：  node tools/build.js
 *   → 重算每個檔案的指紋，寫進 index.html 的 APP_FILES 和 sw.js 的 FILES。
 *     iPhone 更新時只會重新下載指紋有變的檔案，沒變的直接沿用舊快取。
 *
 * 其他用法：
 *   node tools/build.js --check          只檢查指紋是不是最新（CI 用，不對就失敗）
 *   node tools/build.js --bundle out.html 把 app/*.js 塞回一個單檔 html（測試用，跟拆檔前一樣）
 *   node tools/build.js --split           把舊的單檔 index.html 拆成 app/*.js（只在合併舊分支時用）
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, f));
const wr = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const h = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
/* 除了 app/*.js 之外也要離線快取的檔案（index.html 一定要第一個） */
const STATIC = ['index.html', 'net.js', 'acct-slot.js', 'manifest.webmanifest', 'pad.html', 'tv.html', 'peerjs.min.js', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
/* 首頁預覽圖：poster/<遊戲id>.webp，清單寫進 app/19a-posters.js */
const POSTER_JS = 'app/19a-posters.js';
const posters = () => fs.existsSync(path.join(ROOT, 'poster')) ? fs.readdirSync(path.join(ROOT, 'poster')).filter(f => f.endsWith('.webp')).sort() : [];
const LOADER_OPEN = '<script id="apploader">', MAIN_OPEN = '<script>\n';

function appFiles() {
  return fs.readdirSync(path.join(ROOT, 'app')).filter(f => f.endsWith('.js')).sort().map(f => 'app/' + f);
}

/* 整套華服：cos/編號-名字.js，遊戲裡穿到、看到才下載（sw.js 照樣先存好，離線也能用） */
function cosFiles() {
  return fs.readdirSync(path.join(ROOT, 'cos')).filter(f => /^\d+-.*\.js$/.test(f)).sort().map(f => [parseInt(f, 10), 'cos/' + f]);
}

/* 寫實賽車用的實拍材質、天空、樹木圖：tex/*.webp，進遊戲才下載（sw.js 會先存好，離線也能玩） */
function texFiles() {
  const d = path.join(ROOT, 'tex');
  return fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.webp')).sort() : [];
}

/* 遊戲音樂與音效：snd/*.mp3，進那款遊戲才載入（sw.js 會先存好，離線也有聲音） */
function sndFiles() {
  const d = path.join(ROOT, 'snd');
  return fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.mp3')).sort() : [];
}

function loaderScript(list) {
  /* 先跑 acct-slot.js（換帳號時把整份存檔換好），再依序抓完所有檔案、接成一段，用一個 <script> 執行（行為跟原本單一大段程式完全相同），再載入 net.js */
  return `${LOADER_OPEN}
/* APP_FILES：由 node tools/build.js 自動產生，不要手改 */
const APP_FILES=${JSON.stringify(list)};
window.COS_FILES=${JSON.stringify(Object.fromEntries(cosFiles().map(([n, f]) => [n, [f, h(rd(f))]])))};
window.TEX_FILES=${JSON.stringify(Object.fromEntries(texFiles().map(f => [f, h(rd('tex/' + f))])))};
window.SND_FILES=${JSON.stringify(Object.fromEntries(sndFiles().map(f => [f, h(rd('snd/' + f))])))};
/* 載入畫面：第一次開要抓兩百多個檔（約 4 MB），慢網路要一分鐘以上，所以要有進度；抓不到自動重抓，再不行給重試鈕（抓好的不用重抓） */
(()=>{const s0=document.currentScript;
/* 第一次開（還沒有離線快取）：立體人偶（app/29zy*，約兩成大小）等首頁出來後再抓，先用平面人物頂著。之後每次都一起載入 */
const FIRST=!(navigator.serviceWorker&&navigator.serviceWorker.controller),isLate=x=>FIRST&&x[0].indexOf('app/29zy')===0;
const LIST=[['acct-slot.js','${h(rd('acct-slot.js'))}'],...APP_FILES.filter(x=>x[0]!=='net.js'&&!isLate(x))],LATE=APP_FILES.filter(isLate);
const got=new Map(),live=new Set();let last=Date.now(),box=null,busy=false,stop=false,slot=false,t0=0,timer=0,watch=0;
const BTN='margin-top:12px;padding:10px 24px;border:0;border-radius:999px;background:#2f6fe0;color:#fff;font:inherit;font-weight:700';
const ui=()=>{if(box)return box;box=document.createElement('div');box.id='boot';box.setAttribute('role','status');
  box.style.cssText='position:fixed;left:20px;right:20px;top:34%;max-width:360px;margin:0 auto;z-index:99999;padding:20px;border-radius:18px;background:#172640;color:#e8f0ff;font:16px/1.6 -apple-system,sans-serif;text-align:center;box-shadow:0 8px 30px #0008';
  document.body.appendChild(box);return box};
const draw=()=>{if(!busy)return;const n=got.size,p=Math.floor(n/LIST.length*100);ui();
  if(!box.firstChild||box.firstChild.id!=='bootT')box.innerHTML='<b id="bootT">遊戲下載中</b><div style="height:10px;margin:12px 0 6px;border-radius:9px;background:#0c1628;overflow:hidden"><div id="bootB" style="height:100%;width:0;background:linear-gradient(90deg,#ffd166,#ff6fae)"></div></div><div id="bootP"></div><div id="bootS" style="font-size:14px;color:#a9bddf"></div>';
  box.querySelector('#bootB').style.width=p+'%';box.querySelector('#bootP').textContent=p+'%';
  box.querySelector('#bootS').textContent=Date.now()-t0>8000?'網路比較慢。第一次要下載約 4 MB，請先不要關掉。':'第一次開啟要等一下，下次就快了。'};
const fail=(msg,detail,again)=>{busy=false;clearTimeout(timer);clearInterval(watch);ui().innerHTML='';
  const d=document.createElement('div');d.textContent=msg;box.appendChild(d);
  if(detail){const e=document.createElement('div');e.style.cssText='margin-top:6px;font-size:12px;color:#8ea3c6;word-break:break-all';e.textContent=detail;box.appendChild(e)}
  const b=document.createElement('button');b.style.cssText=BTN;b.textContent='重試';b.onclick=again;box.appendChild(b)};
/* 一個檔抓一次；收到任何資料都算「還在動」 */
const once=async(f,v,n)=>{const c=new AbortController();live.add(c);
  try{const r=await fetch(f+'?h='+v+(n?'&r='+n:''),{signal:c.signal,cache:n?'reload':'default'});
    if(!r.ok||/text.html/.test(r.headers.get('content-type')||''))throw new Error(f+' '+r.status);
    if(!r.body||!r.body.getReader)return await r.text();
    const rd=r.body.getReader(),a=[];for(;;){const x=await rd.read();if(x.done)break;a.push(x.value);last=Date.now()}
    return await new Response(new Blob(a)).text()}
  finally{live.delete(c)}};
/* 第一次開（還沒有離線快取）：抓好一個就收一個，中途重新整理、關掉再開都不用重抓。收不進去就算了 */
let kept=null;
const keep=async()=>{try{if(navigator.serviceWorker&&!navigator.serviceWorker.controller&&window.caches)kept=await Promise.race([caches.open('pbboot'),new Promise(ok=>setTimeout(ok,1500,null))])}catch(e){}};
const get=async([f,v])=>{const key=f+'?h='+v;
  if(kept)try{const r=await kept.match(key);if(r){got.set(f,await r.text());last=Date.now();draw();return}}catch(e){}
  for(let n=0;;n++){try{const t=await once(f,v,n);got.set(f,t);if(kept)kept.put(key,new Response(t,{headers:{'content-type':'application/javascript; charset=utf-8'}})).catch(()=>{});last=Date.now();draw();return}
  catch(e){if(stop||n>=4)throw new Error(f+'（'+(e&&e.name==='AbortError'?'太久沒回應':e&&e.message||e)+'）');await new Promise(ok=>setTimeout(ok,1000+n*2000));/* 手機網路常斷一下，單一檔案最多抓五次 */;last=Date.now()}}};
const run=async()=>{busy=true;stop=false;t0=last=Date.now();if(box)draw();else timer=setTimeout(draw,400);
  /* 全部連線 20 秒都沒收到東西＝卡住了，中斷後重抓 */
  watch=setInterval(()=>{if(Date.now()-last>20000){last=Date.now();live.forEach(c=>c.abort())}if(box)draw()},1000);
  if(!kept)await keep();
  const todo=LIST.filter(x=>!got.has(x[0]));let i=0;
  try{await Promise.all(Array.from({length:24},async()=>{while(!stop&&i<todo.length)await get(todo[i++])}));
    if(!slot){const s=document.createElement('script');s.textContent=got.get('acct-slot.js');s0.after(s);slot=!!window.SLOT}
    if(!slot)throw new Error('瀏覽器不讓網頁存檔（可能開了無痕模式，或封鎖了網站資料）')
    await SLOT.boot()}
  catch(e){console.error(e);stop=true;live.forEach(c=>c.abort());return fail(got.size<LIST.length?'遊戲檔案沒有下載完整，請確認網路後按重試。抓好的部分不用重抓。':'遊戲開不起來，請按重試。還是不行的話，把這個畫面截圖傳給分享給你的人。',(e&&e.message||'')+'　'+got.size+'/'+LIST.length,run)}
  clearTimeout(timer);clearInterval(watch);
  /* 程式執行時出錯不會跑到 catch，另外接起來，才不會停在空白首頁 */
  if(LATE.length)window.__av3wait={};
  let err='';const on=e=>{err=err||e.message||'error'};addEventListener('error',on);
  const s=document.createElement('script');s.textContent=LIST.slice(1).map(x=>got.get(x[0])).join('');s0.after(s);
  removeEventListener('error',on);busy=false;
  const c=document.getElementById('cards');
  if(err&&!(c&&c.children.length))return fail('開啟時發生錯誤，請按重試。還是不行的話，把這個畫面截圖傳給分享給你的人。',err,()=>location.reload());
  if(box){box.remove();box=null}
  const n=document.createElement('script');n.src='net.js?h='+APP_FILES.find(x=>x[0]==='net.js')[1];s.after(n);
  if(LATE.length)late(s)};
/* 晚載的部分：抓不到就隔一陣子再抓，首頁和遊戲照常能玩 */
const late=async after=>{stop=false;const w=window.__av3wait;let i=0;last=Date.now();
  const guard=setInterval(()=>{if(Date.now()-last>20000){last=Date.now();live.forEach(c=>c.abort())}},1000);
  try{const todo=LATE.filter(x=>!got.has(x[0]));await Promise.all(Array.from({length:6},async()=>{while(i<todo.length)await get(todo[i++])}))}
  catch(e){console.warn(e);stop=true;clearInterval(guard);setTimeout(()=>late(after),15000);return}
  clearInterval(guard);
  const s=document.createElement('script');s.textContent=LATE.map(x=>got.get(x[0])).join('');after.after(s);
  delete window.__av3wait;
  if(window.__av3ready)window.__av3ready();if(w&&w.open)w.open()};
run()})();
</script>`;
}

function build(check) {
  // 合併衝突標記混進 sw.js 會讓整個離線快取裝不起來（v126 發生過），先擋下
  for (const f of ['sw.js', 'index.html', 'net.js', ...appFiles()]) {
    if (/^(<{7}|>{7})( |$)/m.test(rd(f).toString())) { console.error(f + ' 裡有合併衝突標記，請先清掉'); process.exit(1); }
  }
  try { new (require('vm').Script)(rd('sw.js').toString(), { filename: 'sw.js' }); } catch (e) { console.error('sw.js 語法錯誤：' + e.message); process.exit(1); }
  const pics = posters().map(f => [f, h(rd('poster/' + f))]);
  const pj = rd(POSTER_JS).toString().replace(/\/\*POSTERS\*\/[\s\S]*?\/\*POSTERS_END\*\//, '/*POSTERS*/const POSTERS=' + JSON.stringify(Object.fromEntries(pics.map(([f, v]) => [f.slice(0, -5), v]))) + ';/*POSTERS_END*/');
  if (pj !== rd(POSTER_JS).toString()) {
    if (check) { console.error('預覽圖清單不是最新的：請執行 node tools/build.js 後再提交'); process.exit(1); }
    wr(POSTER_JS, pj);
  }
  const list = appFiles().map(f => [f, h(rd(f))]);
  list.push(['net.js', h(rd('net.js'))]);
  let html = rd('index.html').toString();
  const a = html.indexOf(LOADER_OPEN), b = html.indexOf('</script>', a) + 9;
  if (a < 0) throw new Error('index.html 找不到 apploader');
  html = html.slice(0, a) + loaderScript(list) + html.slice(b);
  const files = {};
  for (const f of STATIC) files[f] = f === 'index.html' ? h(Buffer.from(html)) : h(rd(f));
  for (const [f, v] of list) if (f.startsWith('app/')) files[f] = v;
  for (const [f, v] of pics) files['poster/' + f] = v;
  for (const [, f] of cosFiles()) files[f] = h(rd(f));
  for (const f of texFiles()) files['tex/' + f] = h(rd('tex/' + f));
  for (const f of sndFiles()) files['snd/' + f] = h(rd('snd/' + f));
  let sw = rd('sw.js').toString();
  sw = sw.replace(/\/\*FILES\*\/[\s\S]*?\/\*FILES_END\*\//, '/*FILES*/const FILES=' + JSON.stringify(files, null, 0).replace(/,"/g, ',\n "') + ';/*FILES_END*/');
  if (check) {
    const ok = html === rd('index.html').toString() && sw === rd('sw.js').toString();
    if (!ok) { console.error('指紋不是最新的：請執行 node tools/build.js 後再提交'); process.exit(1); }
    console.log('OK，指紋都是最新的'); return;
  }
  wr('index.html', html); wr('sw.js', sw);
  console.log(`已更新 ${list.length} 個程式檔的指紋（index.html ${(html.length / 1024).toFixed(0)} KB）`);
}

function bundle(out) {
  let html = rd('index.html').toString();
  const a = html.indexOf(LOADER_OPEN), b = html.indexOf('</script>', a) + 9;
  const code = appFiles().map(f => rd(f).toString()).join('');
  const cos = 'window.COS_FILES=' + JSON.stringify(Object.fromEntries(cosFiles().map(([n, f]) => [n, { src: rd(f).toString() }]))).replace(/<\//g, '<\\/') + ';\nwindow.TEX_DATA=' + JSON.stringify(Object.fromEntries(texFiles().map(f => [f, 'data:image/webp;base64,' + rd('tex/' + f).toString('base64')]))) + ';\nwindow.SND_DATA=' + JSON.stringify(Object.fromEntries(sndFiles().map(f => [f, rd('snd/' + f).toString('base64')]))) + ';\n';
  /* 單檔版（測試、試玩用）沒有換帳號的時間點，只載入 acct-slot.js 的介面 */
  html = html.slice(0, a) + MAIN_OPEN + rd('acct-slot.js') + '</script>\n' + MAIN_OPEN + cos + code + '</script>\n<script src="net.js"></script>' + html.slice(b);
  fs.writeFileSync(out, html);
  console.log('已輸出單檔', out);
}

/* 拆檔：在「/* ==== 標題」或 /*XXX_START*\/ 這類段落開頭切開，小段落併在一起（每檔約 40KB 起跳；「/* 3 選卡對決」這種編號標題也算段落開頭） */
function split() {
  let html = rd('index.html').toString();
  const a = html.indexOf('\n' + MAIN_OPEN) + 1;
  const b = html.indexOf('</script>\n<script src="net.js"></script>', a);
  if (a <= 0 || b < 0) throw new Error('index.html 不是單檔格式');
  const code = html.slice(a + MAIN_OPEN.length, b);
  const lines = code.split('\n').map((l, i, arr) => i < arr.length - 1 ? l + '\n' : l);
  const isHead = l => /^\/\* *={3,}/.test(l) || /^\/\* \d+ \S/.test(l) || /^\/\*[A-Z0-9]+_START/.test(l) || /^\/\*KCORE\*\/$/.test(l.trim());
  const chunks = []; let cur = [], size = 0;
  for (const l of lines) {
    if (isHead(l) && size >= 40000) { chunks.push(cur); cur = []; size = 0; }
    cur.push(l); size += Buffer.byteLength(l);
  }
  if (cur.length) chunks.push(cur);
  const dir = path.join(ROOT, 'app');
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f)); else fs.mkdirSync(dir);
  chunks.forEach((c, i) => {
    const txt = c.join('');
    const ids = [...txt.matchAll(/^const \w+=\{id:'(\w+)'/gm)].map(m => m[1]);
    const name = ids.length ? ids.slice(0, 3).join('-') + (ids.length > 3 ? '-etc' : '') : 'core';
    fs.writeFileSync(path.join(dir, String(i + 1).padStart(2, '0') + '-' + name + '.js'), txt);
  });
  if (appFiles().map(f => rd(f).toString()).join('') !== code) throw new Error('拆檔後內容不一致');
  html = html.slice(0, a) + LOADER_OPEN + '</script>' + html.slice(b + '</script>\n<script src="net.js"></script>'.length);
  wr('index.html', html);
  console.log(`拆成 ${chunks.length} 個檔`);
  build(false);
}

const arg = process.argv[2];
if (arg === '--split') split();
else if (arg === '--bundle') bundle(process.argv[3] || 'bundle.html');
else build(arg === '--check');
