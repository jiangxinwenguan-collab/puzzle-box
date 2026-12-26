const L=require('../tools/mg.js');
L.run({width:390,height:844},1,async(p,shot,errs)=>{
 const S=async(n)=>{await shot(n)};
 const r=await p.evaluate(()=>{const S=G.S;S.lv=20;S.q=6;S.gold=9000;S.ore=99;S.amber=50;S.tow.splice(0,5,1,1,1,1,1);G.say=null;G.P.st='';G.S.auto=0;G.re();const c=J('MW.POI.camp');G.tele_(c[0]+1,c[1]+9);G.cam.yaw=0;st(2);G.big=null;G.toast=[];return G.npc.map((n,i)=>[i,n.n,n.jb,n.t,+n.x.toFixed(1),+n.z.toFixed(1)].join(' ')).join('\n')});console.log(r);
 await shot('c0');await p.evaluate(()=>{G.cam.yaw=Math.PI;st(1)});await shot('c1');
 // 每位居民：按鈕、頁面
 const t=await p.evaluate(()=>{const o=[];const D=[];for(const n of G.npc){if(n.t>4)continue;const f=J('MN').front(n);G.tele_(f[0],f[1]);st(.3);const near=G.near===n;G.say=null;G.talk(n);const m=document.querySelector('.mst');if(!m){o.push(n.n+' near '+near+' 對話 '+(G.say?G.say.n:'無'));G.say=null;continue}const h=[...m.querySelectorAll('h4')].map(x=>x.textContent.slice(0,12)).join('|'),b=[...m.querySelectorAll('main button:not([disabled])')].map(x=>x.textContent).join(',').slice(0,60);o.push([n.n,'near',near,'nav',!!m.querySelector('nav'),h,b].join(' '));m.querySelector('.x').click()}return o.join('\n')});console.log(t);
 console.log(errs);
},{nobuild:!!process.env.NB}).catch(e=>console.log(e));
