/* 開機到存檔走一遍：標題 → 出發 → 自動冒險一分鐘 → 設定頁按「回標題」→ 繼續旅行，進度要在。截圖 title.jpg、play.jpg、set.jpg、back.jpg */
const A=require('assert');require('./tools/mg.js').run({width:390,height:844},2,async(p,shot,errs)=>{const pic=f=>p.screenshot({path:require('./tools/mg.js').OUT+'/o/'+f,type:'jpeg',quality:88});
await p.evaluate(()=>{let k=0;while(G.jobs&&G.jobs.length&&k++<1500)st(1/20)});
const r=await p.evaluate(()=>{for(let i=0;i<60;i++){G.say=null;st(1,1/20)}return[G.S.lv,G.S.play,Math.round(G.P.x),Math.round(G.P.z),G.load]});console.log('自動冒險後',r);A.ok(r[1]>30&&r[4]===1);await shot('play.jpg');
await p.evaluate(()=>{J('MUI').open(G,'set')});await p.waitForTimeout(200);await p.evaluate(()=>{document.querySelector('[data-a=home]').scrollIntoView()});await pic('set.jpg');
await p.click('[data-a=home]');A.equal(await p.evaluate(()=>MIST_APP.run),null);A.equal(await p.textContent('#go'),'繼續旅行');await pic('back.jpg');
const s=await p.evaluate(()=>JSON.parse(localStorage.getItem('mist.save')));A.ok(Math.abs(s.x-r[2])<1&&s.lv===r[0],'位置和等級要存下來');
await p.click('#go');A.ok(await p.evaluate(()=>{const g=MIST_APP.run._G;return Math.abs(g.P.x-JSON.parse(localStorage.getItem('mist.save')).x)<1}));A.deepEqual(errs,[]);console.log('開機到存檔 OK')}).catch(e=>{console.error(e);process.exit(1)});
