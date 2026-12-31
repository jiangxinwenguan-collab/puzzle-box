/* 發佈用的程式包：app/*.js（給人看的原始碼）→ pack/*.js（給手機下載的）
 *
 *   1. 每個檔各自去註解、去空白、縮短函式「裡面」的變數名。最外層的名字（遊戲、共用工具）和物件欄位名都不動，
 *      所以存檔欄位、連線訊息、window.XXX 都跟原始碼一樣。
 *   2. tools/lazy.json 列的大函式，本體搬到 pack/b*.js（純文字），原地留一個一行的小函式；第一次被叫到才組起來。
 *      執行順序完全沒變，只是「還沒用到的內容」晚一點才讀。首頁只要 pack/a*.js 就能出來，b 在背景補齊。
 *      沒列在 lazy.json 的函式一律照舊放在 a，所以新程式不列也不會壞，只是首頁會慢一點點。
 *      清單用 node tools/lazy-scan.js 重新產生。
 *   3. 一百多個小檔併成十幾包，切點寫在 STARTS，固定不動，改一款遊戲只有那一包會變。
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const { minify } = require('./vendor/terser.js'), acorn = require('./vendor/acorn.js');
const ROOT = path.join(__dirname, '..'), VER = 'p1';
const sha = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12);
const STARTS = ['01-', '04-', '07-', '13-', '17-', '21-', '26b-', '26i-', '26q-', '26s-race-bst1', '26s-race-rush1', '26t0', '26v-', '26w0', '26za', '28t-', '28y1', '28yf', '28yo', '28z-', '29-core', '29zz-'];
/* 立體人偶：不在共用區塊裡，自成一包 */
const isC = f => f.startsWith('29zy');

const parse = s => acorn.parse(s, { ecmaVersion: 2023, ranges: true });
const kids = n => { const o = []; for (const k in n) { if (k === 'range' || k === 'type') continue; const v = n[k]; if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') o.push(x); } else if (v && typeof v.type === 'string') o.push(v); } return o.sort((a, b) => a.start - b.start || b.end - a.end); };
const isFn = n => /Function/.test(n.type);
/* 走過所有函式；once＝所在的範圍整支程式只會跑一次（最外層，或馬上執行的 (()=>{...})()） */
function fns(ast) {
  const out = [];
  const go = (n, p, path, once) => {
    if (isFn(n)) {
      const iife = p && p.type === 'CallExpression' && p.callee === n && !n.async && !n.generator;
      if (n.type === 'FunctionDeclaration') path = [...path, n.id.name];
      out.push({ n, p, once, iife, key: path.join('.') || '?' });
      once = once && iife;
    } else if (/^(For|While|DoWhile)/.test(n.type)) once = false;
    else if ((n.type === 'Property' || n.type === 'MethodDefinition' || n.type === 'PropertyDefinition') && !n.computed) path = [...path, String(n.key.name || n.key.value)];
    else if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') path = [...path, n.id.name];
    else if (n.type === 'ClassDeclaration') path = [...path, n.id.name];
    else if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed) path = [...path, '=' + n.left.property.name];
    else if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier') path = [...path, '=' + n.left.name];
    for (const c of kids(n)) go(c, n, path, once);
  };
  go(ast, null, [], true);
  const seen = {};
  for (const f of out) { const k = f.key; seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) f.key = k + '#' + seen[k]; }
  return out;
}
/* 哪些函式「可以」搬走（要不要搬看 lazy.json） */
const movable = (f, src) => f.once && !f.iife && !(f.n.type === 'FunctionExpression' && f.n.id) && !f.n.generator && !['get', 'set', 'constructor'].includes(f.p && f.p.kind) && !/\bsuper\b|new\.target/.test(src.slice(f.n.start, f.n.end)) && !(f.n.type === 'ArrowFunctionExpression' && /\barguments\b/.test(src.slice(f.n.start, f.n.end)));

/* 幾個檔的切點落在樣板字串中間，要接起來才是完整程式 */
function units(files) {
  const out = []; let buf = '', g = [];
  const last = files.filter(f => f < '29-core.jt').pop();
  for (const f of files) {
    let s = fs.readFileSync(path.join(ROOT, 'app', f)).toString();
    if (f === files[0]) { if (s[0] !== '{') throw new Error(f + ' 開頭應該是 {'); s = s.slice(1); }
    if (f === last) { const e = s.trimEnd(); if (!e.endsWith('}')) throw new Error(f + ' 結尾應該是 }'); s = e.slice(0, -1); }
    buf += s; g.push(f);
    try { parse(buf); } catch (e) { if (f === files[files.length - 1]) throw new Error(g.join('+') + ' 語法錯誤：' + e.message); if (g.length > 6) throw new Error(g[0] + ' 附近語法錯誤：' + e.message); continue; }
    out.push({ name: g[0], src: buf, close: f === last }); buf = ''; g = [];
  }
  return out;
}

async function mini(u) {
  const dir = path.join(os.tmpdir(), 'puzzlebox-min'), f = path.join(dir, VER + sha(u.src) + '.js');
  try { return fs.readFileSync(f).toString(); } catch (e) {}
  const r = await minify(u.src, { compress: false, mangle: true, ecma: 2020 });
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f + process.pid, r.code); fs.renameSync(f + process.pid, f);
  return r.code;
}

/* 回傳 { a:[{file,buf}], b:[…], c:[…] } */
async function pack() {
  const files = fs.readdirSync(path.join(ROOT, 'app')).filter(f => f.endsWith('.js')).sort();
  const lz = JSON.parse(fs.readFileSync(path.join(__dirname, 'lazy.json')).toString());
  const A = STARTS.map(() => ''), B = STARTS.map(() => []), C = []; let miss = 0;
  for (const u of units(files)) {
    let code = await mini(u);
    if (code.includes('\u0001')) throw new Error(u.name + ' 裡有 \\u0001，會跟分隔符號撞');
    if (isC(u.name)) { C.push(code); continue; }
    let g = 0; STARTS.forEach((s, i) => { if (u.name >= s) g = i; });
    const want = new Set(lz[u.name] || []);
    if (want.size) {
      const F = fns(parse(u.src)), M = fns(parse(code));
      if (F.length !== M.length || F.some((f, i) => f.n.type !== M[i].n.type || f.n.params.length !== M[i].n.params.length)) throw new Error(u.name + ' 壓縮前後函式對不起來');
      let o = '', pos = 0;
      F.forEach((f, i) => {
        if (!want.has(f.key)) return; want.delete(f.key);
        const m = M[i], { n } = m; if (!movable(m, code) || n.start < pos) return;
        const id = g * 1000 + B[g].length; if (B[g].length > 998) throw new Error('一包超過 999 個');
        const t = code.slice(n.start, n.end), e = `$LZ[${id}]||$LZ(${id},$LZs=>eval($LZs))`; let body, stub;
        if (n.type === 'ArrowFunctionExpression') { body = t; stub = `(...$LZa)=>(${e})(...$LZa)`; }
        else {
          const method = m.p && (m.p.type === 'MethodDefinition' || m.p.method);
          /* 宣告式函式要拿掉名字：留著的話，裡面提到自己會變成「搬走的這份」，不是外面那個（例如 bMon.raw） */
          body = method ? (n.async ? 'async ' : '') + 'function' + t : (n.async ? 'async ' : '') + 'function' + t.slice(n.id ? n.id.end - n.start : t.indexOf('('));
          const head = method ? '' : 'function ' + (n.id ? n.id.name : '');
          stub = `${head}(){return(${e}).apply(this,arguments)}`;
        }
        B[g].push(body); o += code.slice(pos, n.start) + (/\w$/.test(code.slice(0, n.start)) && !/^[(]/.test(stub) ? ' ' : '') + stub; pos = n.end;
      });
      code = o + code.slice(pos); miss += want.size;
    }
    A[g] += code + (u.close ? '\n}' : '') + '\n';
  }
  A[0] = '{' + A[0];
  const nm = i => String(i).padStart(2, '0');
  const b = B.map((l, i) => ({ file: `pack/b${nm(i)}.txt`, body: l.join('\u0001') }));
  /* 首頁包和背景包要是同一版：每個背景包開頭寫自己的指紋，讀進來時核對 */
  b.forEach(x => { x.v = sha(x.body); x.buf = Buffer.from(x.v + '\u0001' + x.body); });
  if (miss) console.log(`提醒：lazy.json 有 ${miss} 個函式已改名或移除（不影響功能；要更新請跑 node tools/lazy-scan.js）`);
  return { a: A.map((s, i) => ({ file: `pack/a${nm(i)}.js`, buf: Buffer.from(s) })), b, c: [{ file: 'pack/c00.js', buf: Buffer.from(C.join('\n')) }] };
}
module.exports = { pack, units, fns, movable, parse, isC, ROOT };
