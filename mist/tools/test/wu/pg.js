// 居民選單、無燈套穿在身上、睡著的王：node pg.js
require('../tools/mg.js').run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
await p.evaluate(()=>{SET(80,'end',undefined,'sword');for(let i=0;i<23;i++)G.S.boss[i]=1;G.S.wu.st=[1,1,1,1,1,1];const g=J('ML').W.POI.gA;G.tele_(g[0],g[1]+10);LD();window.GO_=jb=>{const n=G.npc.find(n=>n.jb===jb),f=J('MN').front(n);G.tele_(f[0],f[1]);LD();G.toast=[];G.big=G.area=null;return n}});
let i=0;for(const k of['lampx','guardx','echox','nightx']){await p.evaluate(k=>{G.talk(GO_(k))},k);await shot('p'+(i++)+'.jpg');await p.evaluate(()=>{const x=document.querySelector('.mst .x');x&&x.click()})}
await p.evaluate(()=>{G.tele_(4,42924);LD();G.cam.yaw=0;for(let i=0;i<40;i++)st(1/20);G.toast=[];G.big=G.area=null;window.shot()});await shot('p4.jpg');
console.log(await p.evaluate(()=>{const D=J('MD');return JSON.stringify({set:(D.SET||D.SETS||[]).map&&(D.SET||D.SETS||[]).map(s=>s.n),g:G.S.gear[0]})}));
console.log(errs)},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
