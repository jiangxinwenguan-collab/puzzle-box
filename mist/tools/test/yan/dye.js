// 染過的上衣：node dye.js
require('../tools/mg.js').run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
await p.evaluate(()=>{SET(73,'end',undefined,'sword');const g=J('ML').Y.POI.gA;G.tele_(g[0],g[1]+10);LD();G.S.yan.sw=[{c:'#4fae5a',n:'綠色',s:88},{c:'#d83a8a',n:'桃紅',s:40}];G.S.auto=0;G.packs=[];G.mons=[]});
for(const c of[-1,0,1]){console.log(await p.evaluate(async c=>{G.S.yan.on=c;for(let i=0;i<60;i++){st(1/20);if(i%6===0)window.shot();await new Promise(r=>setTimeout(r,60))}G.cam.d=5;G.cam.yaw=G.P.f;st(.05);window.shot();return JSON.stringify(J('MGL').gx()).slice(0,300)},c));await shot('d'+(c+1)+'.jpg')}console.log(errs)},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
