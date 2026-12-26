// 上岸看看：node b.js 島 [圖名]
const {run}=require('../tools/mg.js'),i=+process.argv[2];
run({width:390,height:760},1,async(p,shot,errs)=>{await require('./lib.js')(p);const r=await p.evaluate(i=>{try{SET(28,'isle',i>2?0:i);SAIL(i);return INF()+JSON.stringify(G.npc.filter(n=>n.t>10).map(n=>[n.n,n.t,n.x|0,n.z|0]))+[G.packs.length,G.nodes.length,G.chests.length]}catch(e){return e.stack}},i);console.log(r);await shot('b'+i+'_0.jpg');
 await p.evaluate(()=>{G.big=null;G.toast=[];MUI_=J('MUI');MUI_.open(G,'dock');});await shot('b'+i+'_1.jpg');await p.evaluate(()=>{MUI_.open(G,'map')});await shot('b'+i+'_2.jpg');await p.evaluate(()=>{MUI_.open(G,'inlay')});await shot('b'+i+'_3.jpg');console.log('ERR',errs)},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
