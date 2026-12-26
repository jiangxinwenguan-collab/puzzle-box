const {run}=require('../tools/mg.js');run({width:390,height:844},1,async(p,shot,errs)=>{
 for(let k=0;k<6;k++)console.log(await p.evaluate(()=>{const S=G.S;S.auto=1;const t0=performance.now();let n=0;while(performance.now()-t0<13000){st(1/20);n++;if(G.say&&G.say.t>1)G.talkNext();if(document.querySelector('.mst')){const w=document.querySelector('.mst header b').textContent;document.querySelector('.mst .x').click();return'面板跳出 '+w+' q'+S.q}}return [ 'play',S.play|0,'lv',S.lv,'q',S.q,G.quest().n,'job',S.job,'die',G.P.die].join(' ')}));
 console.log(errs)},{nobuild:true}).catch(e=>console.log(e))
