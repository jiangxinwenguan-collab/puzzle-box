const {go,sheet}=require('./lib.js');go(async(p,shot)=>{const n=[];
 for(const [i,k] of ['tanuki','parasol','pcrab','ink','lion','koiK'].entries()){await p.evaluate(k=>{document.querySelectorAll('.pp').forEach(e=>e.remove());const im=document.createElement('img');im.className='pp';im.src=J('MDRAW.photo')(G,k);im.style.cssText='position:fixed;left:0;top:0;width:390px;height:390px;z-index:99999';document.body.appendChild(im)},k);await p.waitForTimeout(80);await p.screenshot({path:'/tmp/mist/o/h'+i+'.jpg',type:'jpeg',clip:{x:0,y:0,width:390,height:390}});n.push('h'+i+'.jpg')}
 await p.evaluate(()=>document.querySelectorAll('.pp').forEach(e=>e.remove()));
 sheet(n,3,'H.jpg');const m=[];
 await p.evaluate(()=>{const d=J('ML.T.dock')[1];go(d.x,d.z,1.2,.3);G.cam.d=45;G.cam.pi=.5});await shot('h7.jpg');m.push('h7.jpg');
 await p.evaluate(()=>{const b=J('ML.POI.b5');go(b[0],b[1]+16,.3,.3);G.cam.d=50;G.cam.pi=.5;});await shot('h8.jpg');m.push('h8.jpg');
 for(const [j,cv,lk] of [[0,6,{}],[1,8,{}],[2,9,{}],[3,2,{}],[4,7,{}],[5,4,{}]]){} 
 await p.evaluate(()=>{const q=tw('dao');go(q.x+3,q.z+10,0,.25);const L=G.npc.filter(n=>n.t>4);[6,8,9,2,7,1].forEach((cv,i)=>{L[i].cv=cv;L[i].tx=null;L[i].x=G.P.x-5+i*2;L[i].z=G.P.z-3;L[i].t=0;L[i].f=0});for(let k=0;k<12;k++){st(.2);shot()}G.cam.d=8});await shot('h9.jpg');m.push('h9.jpg');sheet(m,3,'I.jpg')},{lit:1});
