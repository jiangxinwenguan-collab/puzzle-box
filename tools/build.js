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
(()=>{const s0=document.currentScript;
const get=([f,v])=>fetch(f+'?h='+v).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.text()});
const fail=e=>{console.error(e);const d=document.createElement('div');d.style.cssText='position:fixed;inset:auto 16px 40px;z-index:99999;padding:14px;border-radius:14px;background:#172640;color:#e8f0ff;font:16px/1.5 -apple-system,sans-serif;text-align:center';d.innerHTML='遊戲檔案沒有載入完整。<br>請連上網路後重新開啟。<br><button style="margin-top:8px;padding:8px 18px;border:0;border-radius:999px;background:#2f6fe0;color:#fff;font:inherit" onclick="location.reload()">重新載入</button>';document.body.appendChild(d)};
Promise.all([get(['acct-slot.js','${h(rd('acct-slot.js'))}']).then(t=>{const s=document.createElement('script');s.textContent=t;s0.after(s);return SLOT.boot()}),...APP_FILES.filter(x=>x[0]!=='net.js').map(get)]).then(([,...parts])=>{
  const s=document.createElement('script');s.textContent=parts.join('');s0.after(s);
  const n=document.createElement('script');n.src='net.js?h='+APP_FILES.find(x=>x[0]==='net.js')[1];s.after(n);
}).catch(fail)})();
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
