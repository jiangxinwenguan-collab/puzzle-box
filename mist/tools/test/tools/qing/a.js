const {run}=require('../mg.js');const ex=process.argv[2]||'';
run({width:390,height:844},1,async(p,shot,errs)=>{
 const t0=Date.now();
 console.log(await p.evaluate(()=>{const S=G.S;S.lv=30;S.q=J('MD.Q0');S.tow.splice(0,5,1,1,1,1,1);S.boss.splice(0,5,1,1,1,1,1);S.job='sword';S.gear=[0,1,2,3].map(i=>J(`MD.roll(29,4,3,${i})`));S.up=[12,12,12,12];G.re();return JSON.stringify({load:G.load,pow:G.ST().pow,ln:G.ln,npc:G.npc.length})}));
 const l=await p.evaluate(()=>{const t=performance.now();G.QH.cross(J('ML.POI.ferry')[0]+5,J('ML.POI.ferry')[1]-5);G.fastload=0;const T=[];while(G.load<1&&T.length<3000){const a=performance.now();G.update(.03);T.push([G.ln,Math.round(performance.now()-a)])}const m={};T.forEach(([n,d])=>m[n]=(m[n]||0)+d);return JSON.stringify({ms:Math.round(performance.now()-t),m,x:G.P.x,z:G.P.z,on:J('MW.on')})});console.log(l);
 for(const [i,n,yaw,f] of [[0,'ferry',2.2],[1,'bai',.6],[2,'jing',.3],[3,'mo',-.4],[4,'shi',1],[5,'zhu',.5],[6,'dao',.2]]){
  if(i)await p.evaluate(([i,n])=>{const t=J('ML.TOWN').find(t=>t.k===n);G.tele_(t.x+3,t.z+12);const Z=G.Z;for(let k=0;k<40;k++)Z.stream(G.P.x,G.P.z,6)},[i,n]);
  await p.evaluate(yaw=>{G.S.auto=0;G.S.day=.2;G.Z.day=.2;st(1.5);G.cam.yaw=yaw;st(.2)},yaw);await shot('t'+i+'.jpg')}
 console.log((Date.now()-t0)/1000);
},{nobuild:!!process.env.NB}).catch(e=>console.log(e));
