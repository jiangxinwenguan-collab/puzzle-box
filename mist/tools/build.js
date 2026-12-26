#!/usr/bin/env node
/* 晨霧旅團 建置工具（不用裝任何套件，Node 18+）。和益智合輯的 tools/build.js 完全分開。
 *
 *   node mist/tools/build.js                 改完任何檔案都要跑：重算指紋，寫進 mist/index.html 和 mist/sw.js
 *   node mist/tools/build.js --check         只檢查指紋是不是最新（CI 用）
 *   node mist/tools/build.js --bundle 檔.html 接成單檔 html（測試用；--test 會多開測試要用的入口）
 *
 * 程式放在 mist/src/<層>/*.js，照「檔名」排序（不看資料夾）接成一整段執行；資料夾只是分層：
 *   base 基底工具、world 地形與城鎮資料、rules 數值與存檔、play 玩法、view 畫面、ui 介面、actor 人偶、app 開機
 * mist/assets/ 放大圖、模型、材質：進遊戲用到才下載，網址用 MIST_URL('檔名') 拿，會自動帶指紋並存進離線快取。
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), P = f => path.join(ROOT, f);
const rd = f => fs.readFileSync(P(f)), h = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12);
const walk = d => fs.existsSync(P(d)) ? fs.readdirSync(P(d), { withFileTypes: true }).flatMap(e => e.name[0] === '.' ? [] : e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]) : [];
const STATIC = ['index.html', 'manifest.webmanifest', 'title.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const srcFiles = () => { const l = walk('src').filter(f => f.endsWith('.js')), n = l.map(f => path.basename(f)); const dup = n.find((x, i) => n.indexOf(x) !== i); if (dup) throw new Error('檔名重複：' + dup);
  return l.sort((a, b) => path.basename(a) < path.basename(b) ? -1 : 1); };
const put = (s, tag, js) => { const re = new RegExp('/\\*' + tag + '\\*/[\\s\\S]*?/\\*' + tag + '_END\\*/'); if (!re.test(s)) throw new Error('找不到 ' + tag); return s.replace(re, () => `/*${tag}*/${js}/*${tag}_END*/`); };
const table = l => JSON.stringify(Object.fromEntries(l), null, 0).replace(/,"/g, ',\n "');

function make() {
  const src = srcFiles(), assets = walk('assets').sort();
  for (const f of ['index.html', 'sw.js', ...src]) if (/^(<{7}|>{7})( |$)/m.test(rd(f).toString())) throw new Error(f + ' 裡有合併衝突標記，請先清掉');
  const code = src.map(f => rd(f).toString()).join('');
  try { new (require('vm').Script)(code); } catch (e) { throw new Error('程式接起來有語法錯誤：' + e.message + '\n' + String(e.stack).split('\n').slice(0, 3).join('\n').slice(0, 400)); }
  const html = put(rd('index.html').toString(), 'SRC', `const SRC=${JSON.stringify(src.map(f => [f, h(rd(f))]))},ASSETS=${JSON.stringify(Object.fromEntries(assets.map(f => [f.slice(7), h(rd(f))])))};`);
  const core = STATIC.map(f => [f, f === 'index.html' ? h(html) : h(rd(f))]).concat(src.map(f => [f, h(rd(f))]));
  let sw = put(rd('sw.js').toString(), 'FILES', `const FILES=${table(core)};`); sw = put(sw, 'ASSETS', `const ASSETS=${table(assets.map(f => [f, h(rd(f))]))};`);
  return { html, sw, src, assets, code };
}
const [, , arg, out, test] = process.argv;
try {
  const m = make();
  if (arg === '--check') { if (m.html !== rd('index.html').toString() || m.sw !== rd('sw.js').toString()) throw new Error('旅團的指紋不是最新的：請執行 node mist/tools/build.js 後再提交'); console.log('OK，旅團的指紋都是最新的'); }
  else if (arg === '--bundle') {
    let code = m.code; if (test === '--test') code += '\nwindow.__E1=s=>eval(s);\n';
    const data = Object.fromEntries(m.assets.map(f => [f.slice(7), (/\.webp$/.test(f) ? 'data:image/webp' : 'data:application/octet-stream') + ';base64,' + rd(f).toString('base64')]));
    const a = m.html.indexOf('<script id="loader">'), b = m.html.indexOf('</script>', a) + 9;
    let s = m.html.slice(0, a) + `<script>window.MIST_URL=(d=>f=>d[f])(${JSON.stringify(data)})</script>\n<script>` + code.replace(/<\/script/g, '<\\/script') + '</script>' + m.html.slice(b);
    s = s.replace(/url\(title\.webp\)/g, 'url(data:image/webp;base64,' + rd('title.webp').toString('base64') + ')').replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n?/g, '');
    fs.writeFileSync(out, s); console.log('已輸出單檔', out);
  } else { fs.writeFileSync(P('index.html'), m.html); fs.writeFileSync(P('sw.js'), m.sw); console.log(`旅團：${m.src.length} 個程式檔、${m.assets.length} 個素材，指紋已更新（程式 ${(m.code.length / 1048576).toFixed(1)} MB）`); }
} catch (e) { console.error(e.message); process.exit(1); }
