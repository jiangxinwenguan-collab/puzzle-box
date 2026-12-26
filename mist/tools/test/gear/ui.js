
require('../tools/mg.js').run({width:390,height:844},1,async(p,shot,errs)=>{
 await p.evaluate(()=>{const S=G.S;G.say=null;S.lv=20;S.q=11;S.tow=[1,1,1,1,0];J('MJ').set('sword');S.auto=0;const R=J('MD').roll;const mk=(s,n,r,set)=>{const g=R(18,1,1,s);g.r=r;g.n=n;g.s=s;delete g.e;if(set!==undefined)g.set=set;else delete g.set;return g};window.mk=mk;S.gear=[mk(0,'木紋長劍',0),mk(1,'木紋旅衣',0),mk(2,'木紋短靴',0),mk(3,'木紋墜飾',0)];S.bag=[mk(1,'櫻瓣斗篷',3),mk(0,'黑曜闊劍',3),mk(2,'霜牙長靴',2)];G.re();st(.1)});
 const names=await p.evaluate(()=>Object.keys(J('MUI')||{}));console.log(names);
 const ck=async s=>{await p.evaluate(s=>{const b=document.querySelector(s);if(!b)throw Error('no '+s);b.click()},s);await p.waitForTimeout(900)};
 const ss=f=>p.screenshot({path:'/tmp/mist/o/'+f,type:'jpeg',quality:85});
 await p.evaluate(()=>J('MUI').open(G,'bag'));await p.waitForTimeout(1200);await ss('u1.jpg');
 console.log(await p.evaluate(()=>[...document.querySelectorAll('.mst [data-a]')].map(b=>b.dataset.a+':'+b.textContent).join(' ')));
 await ck('[data-a=tryon][data-i="0"]');await ss('u2.jpg');
 await ck('[data-a=eq][data-i="0"]');await ck('[data-a=lk][data-i="1"]');await ss('u3.jpg');
 console.log(await p.evaluate(()=>JSON.stringify([G.S.lk,G.S.gear[1].n,G.S.bag.map(x=>x.n)])));
 await ck('[data-a=nh]');console.log(await p.evaluate(()=>{const i=G.S.bag.findIndex(x=>x.s===1);return i}));
 await ck('[data-a=eq][data-i="'+await p.evaluate(()=>G.S.bag.findIndex(x=>x.s===1))+'"]');await ss('u4.jpg');
 console.log(await p.evaluate(()=>{J('MD').save();const s=JSON.parse(localStorage.getItem('mist.save'));return JSON.stringify([s.lk,s.nh,s.gear[1].n,J('MGL').cur()])}));
 await p.evaluate(()=>J('MUI').open(G,'job'));await p.waitForTimeout(900);await ss('u5.jpg');
},{nobuild:1});
