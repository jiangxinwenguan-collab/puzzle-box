// 小遊戲：射箭、冰釣、滑翔、賽馬自動玩一次並截圖
const L=require('../tools/mg.js');
L.run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
 await p.evaluate(()=>{SET(36,'end');const g=J('ML').C.POI.gA;G.tele_(g[0],g[1]-6);LD();const t=G.QH.at(0);G.tele_(t.x+2,t.z+9);for(let k=0;k<60;k++)st(1/20);G.S.auto=1;G.P.man=0;G.tq=[]});
 const go=async(k,n,skip,wait)=>{console.log(k,await p.evaluate(([k,skip])=>{const t=G.QH.at({arch:0,race:1,fish:3,glide:4}[k]);G.tele_(t.x+2,t.z+9);for(let i=0;i<50;i++)st(1/20);G.big=null;G.toast=[];G.S.gold=1000;G.QH.C.t[k]();for(let i=0;i<skip;i++)st(1/20);const m=G.QH.C.t.m;return JSON.stringify([G.P.x|0,G.P.z|0,+G.P.y.toFixed(1),m])},[k,skip]));await shot(n+'0.jpg');
  console.log(await p.evaluate(([k,wait])=>{const m=G.QH.C.t.m;let i=0,far=0;for(;i<wait&&(G.QH.C.t.m||G.QH.C.rc);i++){st(1/20);const q=G.QH.C.t.m;if(q&&q.m==='fish'&&!q.done&&(q.ph===1||q.ph===2&&Math.abs(.5+.5*Math.sin(q.t*(2.1+q.k*.5))-q.c)<q.z*.4))G.QH.C.t.pull()}st(.05);return JSON.stringify([i/20,G.S.gold|0,G.S.can,G.toast.map(q=>q.s),G.big&&G.big.a+G.big.b,G.P.x|0,G.P.z|0])},[k,wait]));await shot(n+'1.jpg')};
 await go('arch','g',46,900);await go('fish','h',60,1500);await go('glide','i',70,1000);await go('race','j',130,5200);
 console.log('ERR',[...new Set(errs)].slice(0,6))},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
