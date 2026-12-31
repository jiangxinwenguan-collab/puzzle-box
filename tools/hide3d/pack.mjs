/* 把烘好的場景放進 hide/（檔名帶指紋），並更新 app/26y-hide-files.js 的清單
   用法：node tools/hide3d/pack.mjs <烘焙輸出資料夾>   （底下有 body.bin、m0/、m1/…） */
import fs from'fs';import path from'path';import crypto from'crypto';
/* 後面加 --add：只加、只換這個資料夾裡有的場景，其他場景和檔案都留著 */
const ADD=process.argv.includes('--add'),src=process.argv[2],root=path.join(import.meta.dirname,'../..'),out=path.join(root,'hide'),F={},keep=new Set();fs.mkdirSync(out,{recursive:true});
const put=(f,k)=>{const b=fs.readFileSync(path.join(src,f)),h=crypto.createHash('sha256').update(b).digest('hex').slice(0,10),e=path.extname(f),n=`${k}-${h}${e}`;fs.writeFileSync(path.join(out,n),b);keep.add(n);return[n,b.length]};
const list=path.join(root,'app/26y-hide-files.js');if(ADD){const w={};new Function('window',fs.readFileSync(list,'utf8'))(w);Object.assign(F,w.HIDE_FILES)}
const body=put('body.bin','body');for(const m of fs.readdirSync(src).filter(x=>/^m\d+s?$/.test(x)).sort()){const o={f:{},z:{}},N={geo:'geo.bin',lm:'lm.webp',env:'env.webp',ad:'ad.webp',an:'an.webp',bd:'bd.webp',bn:'bn.webp'};[o.f.body,o.z.body]=body;for(const k in N)[o.f[k],o.z[k]]=put(m+'/'+N[k],m+k);/* 手機用的縮小版（mk_low.py 做的） */if(fs.existsSync(path.join(src,m,'low.json'))){o.l={f:{},z:{},s:JSON.parse(fs.readFileSync(path.join(src,m,'low.json'),'utf8'))};for(const k of['lm','ad','an','bd','bn'])[o.l.f[k],o.l.z[k]]=put(m+'/'+k+'-low.webp',m+k+'s')}F[m]=o}
if(ADD)for(const m in F)for(const o of[F[m],F[m].l||{f:{}}])for(const k in o.f)keep.add(o.f[k]);
for(const f of fs.readdirSync(out))if(!keep.has(f))fs.unlinkSync(path.join(out,f));
fs.writeFileSync(path.join(root,'app/26y-hide-files.js'),`/* 假裝我不在：場景檔清單，由 tools/hide3d/pack.mjs 產生，不要手改 */\nwindow.HIDE_FILES=${JSON.stringify(F)};\n`);
for(const m in F)console.log(m,(Object.values(F[m].z).reduce((a,b)=>a+b)/1048576).toFixed(2),'MB');
