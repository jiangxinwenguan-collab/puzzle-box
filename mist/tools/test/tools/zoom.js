// node zoom.js 前綴 寬 高 場景
const [,,pre,W=390,H=844,only='0,1,2,3',zm='1']=process.argv;
require('./mg.js').run({width:+W,height:+H},2,async(p,shot,errs)=>{
 await p.evaluate(zm=>{const M=J('MJ'),S=G.S;S.zm=zm;G.say=null;S.lv=20;S.q=11;S.tow=[1,1,1,1,1];G.lit=[1,1,1,1,1];S.day=.2;M.set('sword');S.auto=0;S.pets=[];S.team=[];G.mkPets();G.re();G.packs=[];G.wild=[];G.evT=1e9;G.wbT=1e9;S.tip={el:1,elite:1,wx:1,pot:1,set:1,wb:1};S.lr=99;S.found=[1,1,1,1,1];J("MX").ach();G.toast=[];G.big=null;G.area=null;G.P.man=1e9;S.rt.sword='guard'},+zm);
 const go=async(js,n)=>{await p.evaluate(js);await p.evaluate(()=>{for(let k=0;k<20;k++){st(1/30);G.toast=[];G.big=null;G.area=null;shot()}});await shot(pre+n+'.jpg')};
 if(only.includes('0'))await go(()=>{G.tele_(J('MW').POI.camp[0]+1,J('MW').POI.camp[1]+3);G.cam.yaw=.5;st(3)},0);
 if(only.includes('1'))await go(()=>{const c=J('MW').POI.camp;G.tele_(c[0]+16,c[1]+16);G.cam.yaw=.4;window.L=[[2.4,1.6],[3.4,2.6],[4.6,1.1],[3.6,.4]].map(([d,a])=>{const m=G.mon('slime',G.P.x+Math.sin(a)*d,G.P.z+Math.cos(a)*d,12,{tr:1,ev:1,al:1});m.mhp=m.hp=1e7;return m});G.fight=1;st(2.4);G.btnDown&&0},1);
 if(only.includes('2'))await go(()=>{G.mons=[];const t=J('MW').TOW[1];G.tele_(t[0]+14,t[1]+10);G.cam.yaw=.8;st(3)},2);
 if(only.includes('3'))await go(()=>{const t=J('MW').TOW[2];G.tele_(t[0]+9,t[1]+9);G.cam.yaw=.8;st(3)},3);
 console.log(await p.evaluate(()=>{const v=G.v3||{};return JSON.stringify([G.cam.d,G.cam.pi,v.tx/v.ty])}))
});
