// 生物和冰花放大看：node z.js
const {run}=require('../tools/mg.js');
run({width:640,height:640},1,async(p,shot)=>{await require('../isle/lib.js')(p);
 await p.evaluate(()=>{SET(66,'end',undefined,'sword');G.S.pets=[{k:'zlam',r:0,lv:66,xp:0,st:3},{k:'zlam',r:1,lv:66,xp:0,st:3}];G.S.team=[0,1];G.re();window.U=G.QH.I.Z6;SAIL(13);const L=J('MI').L[13];G.P.x=L.x;G.P.z=L.z+72;G.P.y=J('MW').H(G.P.x,G.P.z);G.QH.I.Z6.T.calm=1;U.calm=99});
 const s=async(n,L)=>{await p.evaluate(L=>{G.cam.yaw=0;for(let i=0;i<15;i++){G.mons.length=0;st(1/30)}G.area=null;G.big=null;L.forEach((q,i)=>{const m=G.mon('gotz',G.P.x+(i-(L.length-1)/2)*3.4,G.P.z+1.6,66,{m:q[0],s:q[1],sg:q[2]});m.st='wait';m.stun=99;m.f=.5;m.al=1});const st0=U.T;G.P.x+=0;st(1/60)},L);await p.waitForTimeout(200);await shot('z6_'+n+'.jpg')};
 await s(0,[['gotz',2.2],['clud',2.2],['hexs',2.2]]);await s(1,[['gotK',2.4],['hexs',2.2,1]]);
 await p.evaluate(()=>{SAIL(14);G.S.team=[];G.re();G.S.isl.own=1;const L=J('MI').L[14],b=U.A.BED[2];G.P.x=L.x+b[0];G.P.z=L.z+b[1]-1.6;for(let i=0;i<60;i++){G.cam.yaw=0;st(1/30)}G.area=null;G.big=null});await shot('z6_2.jpg');
},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
