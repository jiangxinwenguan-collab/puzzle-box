// 選職業頁、招式頁、稻草人
require('./mg.js').run({width:390,height:844},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
 await p.evaluate(()=>{SET(12,'boss',5,'sword');G.S.job='';G.S.rt={};G.re();LD();for(const m of G.mons)m.dead=1;G.mons=[];G.packs=[]});await p.evaluate(()=>J('MUI').open(G,'job'));await p.waitForTimeout(900);await p.screenshot({path:'/tmp/mist/o/p0.png'});await p.mouse.move(200,600);await p.mouse.wheel(0,900);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/mist/o/p1.png'});
 for(const[i,j]of[[2,'bow'],[3,'gear']]){await p.evaluate(j=>{J('MUI').close(G);SET(30,'boss',5,j);J('MUI').open(G,'job')},j);await p.waitForTimeout(700);await p.screenshot({path:'/tmp/mist/o/p'+i+'.png'})}
 await p.evaluate(()=>{J('MUI').close(G);G.panel=null;SET(30,'boss',5,'bow');G.S.rt.bow='trapb';G.re();st(.2);G.J4.clear();G.dum=null;G.P.f=1.6;G.P.man=99;G.cam.yaw=0;G.mons=[];G.skill(33);for(let i=0;i<24;i++)st(1/24);shot()});await p.screenshot({path:'/tmp/mist/o/p4.png'});
 console.log('ERR',[...new Set(errs)].slice(0,5))},{nobuild:process.env.NB});
