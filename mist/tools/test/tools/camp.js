require('./mg.js').run({width:390,height:844},2,async(p,shot,errs)=>{
 await p.evaluate(()=>{const M=J('MJ'),S=G.S;G.say=null;S.lv=20;S.q=11;S.tow=[1,1,1,1,1];G.lit=[1,1,1,1,1];M.set('sword');S.auto=0;S.pets=[];S.team=[];G.mkPets();G.re();G.packs=[];G.wild=[];G.evT=1e9;G.wbT=1e9;S.tip={el:1,elite:1,wx:1,pot:1,set:1,wb:1};S.lr=99;S.found=[1,1,1,1,1];J("MX").ach();G.toast=[];G.big=null;G.area=null;G.P.man=1e9});
 for(const [i,yaw] of [[0,0],[1,.6],[2,2.2],[3,.4],[4,.4],[5,.4],[6,.4]]){const r=await p.evaluate(([i,yaw])=>{const q=G.npc[i];G.tele_(q.x+1.3,q.z+.9);G.cam.yaw=yaw;G.cam.d=Math.min(G.cam.d,6);st(1.5);for(let k=0;k<30;k++){st(1/30);G.toast=[];G.big=null;G.area=null;shot()}return q.n+' '+!!q.tx},[i,yaw]);console.log(r);await shot('c_'+i+'.jpg')}
 console.log('ms',await p.evaluate(()=>{const o={};for(const cv of[13,14]){AV3_.reset&&0;let t=performance.now();J('MFG').warm(cv);o['warm'+cv]=performance.now()-t}return JSON.stringify(o)}));
});
