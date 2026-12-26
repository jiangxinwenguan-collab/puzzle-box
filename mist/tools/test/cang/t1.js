// 進蒼原：每個聚落、居民名單、逐一檢查各頁
const L=require('../tools/mg.js');
L.run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
 console.log(await p.evaluate(()=>{SET(34,'gate');const g=J('ML').C.POI.gA;G.tele_(g[0],g[1]-6);LD();return INF()+' '+J('MW').on+G.npc.filter(n=>n.t>13).map(n=>'\n'+[n.t,n.n,n.jb,n.x|0,n.z|0,J('ML').free(n.x,n.z)]).join('')}));await shot('a0.jpg');
 for(let i=0;i<6;i++){await p.evaluate(i=>{const t=G.QH.at(i);G.S.tv[6+i]=1;const n=G.npc.find(n=>n.t===14+i),f=J('MN').front(n);G.tele_(f[0],f[1]);G.cam.yaw=n.f0+Math.PI*0+3.14;for(let k=0;k<30;k++)st(1/20);G.area=G.big=null;G.toast=[]},i);await shot('a'+(i+1)+'.jpg')}
 console.log(await p.evaluate(()=>G.npc.filter(n=>n.t>13).map(n=>{G.say=null;G.P.st='';const f=J('MN').front(n);G.tele_(f[0],f[1]);st(.3);const nr=G.near&&G.near.n;G.talk(n);const m=document.querySelector('.mst');const o=[n.n,nr===n.n,m?m.querySelector('main').textContent.slice(0,60)+'|'+[...m.querySelectorAll('main button:not([disabled])')].map(x=>x.textContent).slice(0,4):'無頁'].join(' ');m&&m.querySelector('.x').click();return o}).join('\n')));
 console.log('ERR',[...new Set(errs)].slice(0,6))},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
