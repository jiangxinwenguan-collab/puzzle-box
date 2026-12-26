const {go,sheet}=require('./lib.js');go(async(p,shot)=>{const n=[];
 const hi=async(s,y,d,pi,day,f)=>{await p.evaluate(([s,y,d,pi,day])=>{const q=eval('('+s+')');go(q[0],q[1],y,day);G.cam.d=d;G.cam.pi=pi;G.eye=null;G.v3},[s,y,d,pi,day]);n.push(f);await p.evaluate(([d,pi,y])=>{G.cam.d=d;G.cam.pi=pi;G.cam.yaw=y},[d,pi,y]);await shot(f)};
 await hi("[tw('jing').x,tw('jing').z+5]",.3,70,.5,.2,'g0.jpg');await hi("[60,2700]",2,60,.45,.2,'g1.jpg');await hi("[-20,2230]",3.0,60,.35,.2,'g2.jpg');await hi("[J('ML.T.dock')[1].x,J('ML.T.dock')[1].z]",1.2,45,.5,.85,'g3.jpg');
 // boat
 await p.evaluate(()=>{const d=J('ML.T.dock')[0];go(d.x,d.z,0,.3);G.QH.ride(1);st(12);G.big=G.area=null});await shot('g4.jpg');n.push('g4.jpg');
 console.log(await p.evaluate(()=>{const b=G.P.boat;return JSON.stringify([b.D[b.D.length-1],b.s,J('ML.T.dock').map(d=>d.n)])}));
 // monsters line-up
 await p.evaluate(()=>{const z=G.P.boat;G.P.boat=null;go(100,2700,0,.25);G.mons=[];const y=G.cam.yaw=0;G.packs=[];['tanuki','parasol','pcrab','ink','lion'].forEach((k,i)=>{const m=G.mon(k,G.P.x-3+i*1.5,G.P.z-1.8-(i%2)*1.3,1,{al:1});m.f=0;m.hidden=0;m.st='idle';m.wf=null;m.wt=99});G.P.die=0;G.cam.d=7});
 await p.evaluate(()=>{G.mons.forEach(m=>{m.al=1;if(m.k==='parasol')m.um=1})});await shot('g5.jpg');n.push('g5.jpg');
 // boss
 await p.evaluate(()=>{const b=J('ML.POI.b5');go(b[0]+1,b[1]+10,0,.82);st(2.6);G.big=null;G.cam.yaw=0});await shot('g6.jpg');n.push('g6.jpg');
 await p.evaluate(()=>{J('MUI.open')(G,'map')});await shot('g7.jpg');n.push('g7.jpg');
 console.log(await p.evaluate(()=>{const m=G.mons.find(m=>m.B);return JSON.stringify([m&&m.st,m&&m.shd,m&&m.hp,G.P.hp])}));
 sheet(n,4,'G.jpg')},{lit:1});
