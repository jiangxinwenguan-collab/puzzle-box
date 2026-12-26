const N=['g0','g1','g2','g3','g4','g5'],T=[.5,16,14,16,14,26];
require('./mg.js').run({width:390,height:844},1,async(p,shot,errs)=>{for(let i=0;i<6;i++){console.log(JSON.stringify(await p.evaluate(s=>{st(s);const S=G.S;return{q:S.q,lv:S.lv,x:[G.P.x|0,G.P.z|0],goal:G.goal&&G.goal.k,pets:S.pets.length,f:G.fight}},T[i])));await p.evaluate(()=>{for(let i=0;i<4;i++)shot(st(.033))});await shot(N[i]+'.jpg')}
await p.context().browser().contexts();},{nobuild:process.argv[2]==='n'})
