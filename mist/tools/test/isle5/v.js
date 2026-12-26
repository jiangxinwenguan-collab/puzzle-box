// 兩座島的樣子：node v.js
const {run}=require('../tools/mg.js');
run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
 await p.evaluate(()=>{SET(54,'end',undefined,'sword');const S=G.S;S.tp=0;S.auto=0;for(let k=0;k<11;k++)S.boss[k]=1;for(const k of[5,6,7,8])S.found[k]=1;G.re();window.U=G.QH.I.Z5;window.E=S.isl;U.fd=20813;E.btl=31;window.at=(u,v,y,w)=>{const M=J('MI'),L=M.L[M.here];G.P.x=L.x+u;G.P.z=L.z+v;G.P.y=J('MW').H(G.P.x,G.P.z);G.P.hop=null;G.P.st='';G.cam.yaw=y;Object.assign(G.cam,{x:G.P.x,z:G.P.z,y:G.P.y});G.eye=null;for(let i=0;i<20;i++){G.mons.length=0;G.cam.yaw=y;st(1/30)}G.area=null;G.big=null}});
 const s=async(n,f)=>{await p.evaluate(f);await p.waitForTimeout(400);await shot('v5_'+n+'.jpg')};
 await p.evaluate(()=>SAIL(11));
 await s(0,()=>at(U.A.STL[1][0],U.A.STL[1][1]+3,0));await s(1,()=>at(U.A.BLW[0],U.A.BLW[1]+6,0));await s(2,()=>{U.sp=.05;at(U.A.BLW[0],U.A.BLW[1],0);for(let i=0;i<10;i++)st(1/30)});await s(3,()=>{U.up=null;G.P.air=0;at(U.A.EYE[0][0]*.72,U.A.EYE[0][1]+4,0)});await s(4,()=>{U.newI();at(U.itc[0],U.itc[1]+3,0)});
 await p.evaluate(()=>SAIL(12));
 await s(5,()=>at(4,5,0));await s(6,()=>at(U.N.ROCK[0]+3,U.N.ROCK[1]+2,1.57));await s(7,()=>{G.mkPets&&0;at(-6,2,0)});
},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
