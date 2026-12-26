const {go,sheet}=require('./lib.js');go(async(p,shot)=>{const V=[['bai',3,14,2.5],['jing',3,14,.3],['jing',-30,40,2.4],['mo',4,16,-.4],['shi',2,20,1],['dao',3,14,3]];const n=[];
 for(const [i,[t,x,z,y]] of V.entries()){await p.evaluate(([t,x,z,y])=>{const q=tw(t);go(q.x+x,q.z+z,y)},[t,x,z,y]);n.push('b'+i+'.jpg');await shot('b'+i+'.jpg')}
 const W=[['竹海',"[-880,1950]",1],['湖',"[-150,2895]",.1],['石峰',"[-150,2150]",2.5],['茶山',"[640,2860]",1],['梯田',"[100,2700]",2],['橋',"J('ML.T.br').map(b=>[b.x+4,b.z+9])[3]",.4]];
 for(const [i,[t,s,y]] of W.entries()){await p.evaluate(([s,y])=>{const q=J(s);go(q[0],q[1],y)},[s,y]);n.push('c'+i+'.jpg');await shot('c'+i+'.jpg')}
 sheet(n,6,'B.jpg')},{lit:1});
