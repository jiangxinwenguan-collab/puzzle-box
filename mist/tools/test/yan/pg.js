// 選單和染過的衣服：node pg.js
require('../tools/mg.js').run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
await p.evaluate(()=>{SET(73,'end',undefined,'sword');for(let i=0;i<21;i++)G.S.boss[i]=1;const g=J('ML').Y.POI.gA;G.tele_(g[0],g[1]+10);LD();G.S.yan.sw=[{c:'#4fae5a',n:'綠色',s:88},{c:'#8a4ac0',n:'紫色',s:40}];window.GO_=jb=>{const n=G.npc.find(n=>n.jb===jb&&n.t>48),f=J('MN').front(n);G.tele_(f[0],f[1]);LD();G.toast=[];G.big=G.area=null;return n}});
let i=0;for(const k of['stepx','dyex','medix']){await p.evaluate(k=>{G.talk(GO_(k))},k);await shot('p'+(i++)+'.jpg');await p.evaluate(()=>document.querySelector('.mst .x').click())}
for(const c of[0,1]){await p.evaluate(async c=>{G.S.yan.on=c;for(let i=0;i<40;i++){st(1/20);if(i%8===0)window.shot();await new Promise(r=>setTimeout(r,30))}G.big=null;G.toast=[];window.shot()},c);await shot('p'+(i++)+'.jpg')}
await p.evaluate(()=>{const g=J('ML').Y.POI.b20;G.tele_(g[0]-4,g[1]+2);LD();G.cam.yaw=0;for(let i=0;i<30;i++)st(1/20);window.shot()});await shot('p5.jpg');console.log(errs)},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
