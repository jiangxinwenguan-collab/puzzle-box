// 進金砂：每個聚落截圖、居民名單、逐一打開各頁
const L=require('../tools/mg.js');
L.run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
 console.log(await p.evaluate(()=>{SET(56,'end');const g=J('ML').X.POI.gA;G.S.boss[8]=G.S.boss[9]=1;G.tele_(g[0]+8,g[1]);LD();return INF()+' '+J('MW').on}));
 console.log(await p.evaluate(()=>{const n=G.npc.filter(n=>n.t>25);return n.length+n.map(n=>'\n'+[n.t,n.n,n.jb,n.x|0,n.z|0,J('ML').free(n.x,n.z)]).join('')}));await shot('a0.jpg');
 if(process.env.S)for(let i=0;i<6;i++){await p.evaluate(i=>{const n=G.npc.find(n=>n.t===26+i),f=J('MN').front(n);G.tele_(f[0],f[1]);LD();G.cam.yaw=n.f0+3.14;for(let k=0;k<30;k++)st(1/20);G.area=G.big=null;G.toast=[]},i);await shot('a'+(i+1)+'.jpg')}
 console.log(await p.evaluate(()=>G.npc.filter(n=>n.t>25).map(n=>{try{G.say=null;G.P.st='';const f=J('MN').front(n);G.tele_(f[0],f[1]);st(.3);const nr=G.near&&G.near.n;G.talk(n);const m=document.querySelector('.mst');const o=[n.n,nr===n.n,m?m.querySelector('main').textContent.slice(0,70)+'|'+[...m.querySelectorAll('main button:not([disabled])')].map(x=>x.textContent).slice(0,4):'無頁'].join(' ');m&&m.querySelector('.x').click();return o}catch(e){return n.n+' 壞 '+e.message}}).join('\n')));
 console.log('ERR',[...new Set(errs)].slice(0,6))},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e.message.slice(0,1500));process.exit(1)});
