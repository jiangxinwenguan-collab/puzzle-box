#!/usr/bin/env node
/* 重新產生 tools/lazy.json（哪些大函式首頁用不到、可以晚點再載）
 *   node tools/lazy-scan.js        需要 Playwright（雲端環境已內建）
 * 做法：用原始碼真的把首頁打開（新玩家、老玩家、立體人偶還沒到，各一次；切分類、搜尋、滑到底），記下執行過的函式；
 *      沒執行過、又超過 600 字的就列進清單。清單只影響快慢，不影響對錯：萬一列錯，被叫到時會當場補讀。
 *      加新遊戲、或 build 提醒很多函式改名時再跑就好。
 */
const fs = require('fs'), path = require('path'), http = require('http');
const { units, fns, movable, parse, isC, ROOT } = require('./pack.js'), MIN = 600;
const { chromium } = require('playwright');
const rd = f => fs.readFileSync(path.join(ROOT, f)).toString();
(async () => {
  const U = units(fs.readdirSync(path.join(ROOT, 'app')).filter(f => f.endsWith('.js')).sort());
  let code = '/*SCAN*/{'; for (const u of U) { u.at = code.length; code += u.src; if (u.close) code += '}'; code += '\n'; }
  let html = rd('index.html'); const a = html.indexOf('<script id="apploader">'), b = html.indexOf('</script>', a) + 9, ld = html.slice(a, b);
  const maps = ld.split('\n').filter(l => /^window\.\w+_FILES=/.test(l)).join('\n');
  html = html.slice(0, a) + '<script src="acct-slot.js"></script><script>' + maps + '</script><script src="SCAN.js"></script><script src="net.js"></script>' + html.slice(b);
  const T = { js: 'application/javascript; charset=utf-8', html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };
  const sv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; const x = p.split('.').pop();
    const buf = p === 'index.html' ? html : p === 'SCAN.js' ? code : p.includes('..') || !fs.existsSync(path.join(ROOT, p)) ? null : fs.readFileSync(path.join(ROOT, p));
    r.writeHead(buf === null ? 404 : 200, { 'content-type': T[x] || 'application/octet-stream' }); r.end(buf || ''); });
  await new Promise(ok => sv.listen(0, ok));
  const used = new Uint8Array(code.length), br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const cx = await br.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await cx.route(u => u.hostname !== 'localhost', r => r.abort());
  for (let k = 0; k < 3; k++) {
    /* 第三次：立體人偶還沒載好的時候（第一次開），首頁用平面人物頂著 */
    if (k === 2) { for (const u of U) if (isC(u.name)) code = code.slice(0, u.at) + ' '.repeat(u.src.length) + code.slice(u.at + u.src.length); }
    const p = await cx.newPage(), c = await cx.newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.startPreciseCoverage', { callCount: true, detailed: false });
    await p.goto('http://localhost:' + sv.address().port + '/'); await p.waitForFunction(() => window.META && window.PBX && document.querySelectorAll('#cards *').length > 5, null, { timeout: 60000 }); await p.waitForTimeout(6000);
    if (k === 2) await p.evaluate(() => { for (let i = 0; i < 80; i++) for (const po of ['idle', 'walk', 'act:' + i % 100]) { try { AV.sprite(AV.norm(AV.rand() || {}), po, 0, 0, i % 2 ? 0 : 20); } catch (e) {} } AV.close(); });
    await p.evaluate(async () => { const w = t => new Promise(r => setTimeout(r, t)), n = document.querySelector('#mnmin'); if (n) { n.value = '測試'; document.querySelector('#mnmgo').click(); await w(1500); } if (window.AV) AV.close();
      for (const t of document.querySelectorAll('#tabs button')) { t.click(); await w(300); } PBX.home(); await w(300);
      const h = document.querySelector('#home'); for (let y = 0; y < 6000; y += 700) { (h || document.scrollingElement).scrollTop = y; scrollTo(0, y); await w(150); }
      const q = document.querySelector('input[type=search]'); if (q) { q.value = '球'; q.dispatchEvent(new Event('input', { bubbles: true })); await w(500); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); } await w(1000); });
    const r = await c.send('Profiler.takePreciseCoverage'), s = r.result.find(x => /SCAN\.js/.test(x.url));
    for (const f of s.functions) if (f.ranges[0].count) used[f.ranges[0].startOffset] = 1;
    await p.close();
  }
  await br.close(); sv.close();
  const out = {}; let n = 0, sz = 0;
  for (const u of U) { if (isC(u.name)) continue; let end = 0; const l = [];
    for (const f of fns(parse(u.src))) { const { start, end: e } = f.n; if (start < end || !movable(f, u.src) || e - start < MIN) continue;
      /* 方法的起點 V8 算在名字上，不是括號上 */
      const s0 = f.p && (f.p.method || f.p.type === 'MethodDefinition') ? f.p.start : start; if (used[u.at + s0] || used[u.at + start]) continue; l.push(f.key); end = e; n++; sz += e - start; }
    if (l.length) out[u.name] = l; }
  fs.writeFileSync(path.join(__dirname, 'lazy.json'), '{\n' + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n');
  console.log(`${n} 個函式可以晚點載，共 ${(sz / 1024).toFixed(0)} KB（原始碼）。接著跑 node tools/build.js`);
})();
