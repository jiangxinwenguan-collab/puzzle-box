const {go,sheet}=require('./lib.js');go(async(p,shot)=>{const n=[];
 const W=[["tw('dao')",3,14,3,.2],["tw('jing')",-30,-52,.3,.2],["tw('bai')",3,14,.6,.2],["{x:100,z:2700}",0,0,2,.2],["{x:200,z:2760}",0,0,.4,.62],["{x:J('ML.T.dock')[1].x,z:J('ML.T.dock')[1].z}",0,0,2.4,.85],["{x:J('ML.POI.tw5')[0],z:J('ML.POI.tw5')[1]}",0,6,.2,.1],["{x:-60,z:2160}",0,0,1.2,.3]];
 for(const [i,[s,x,z,y,d]] of W.entries()){await p.evaluate(([s,x,z,y,d])=>{const q=eval('('+s+')');go(q.x+x,q.z+z,y,d)},[s,x,z,y,d]);n.push('f'+i+'.jpg');await shot('f'+i+'.jpg')}
 sheet(n,4,'F.jpg')},{lit:1});
