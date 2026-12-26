const {run}=require('../mg.js');
exports.go=(fn,o={})=>run({width:390,height:844},o.dpr||1,async(p,shot,errs)=>{
 await p.evaluate(o=>{const S=G.S;S.lv=o.lv||30;S.q=J('MD.Q0');S.tow.splice(0,5,1,1,1,1,1);if(o.lit)S.tow.splice(5,3,1,1,1);S.boss.splice(0,5,1,1,1,1,1);J(`MJ.set('${o.job||'sword'}')`);S.gear=[0,1,2,3].map(i=>J(`MD.roll(${o.lv||29},4,3,${i})`));S.up=[14,14,14,14];S.gold=9000;S.pot=3;S.days=o.days||0;G.re();G.say=null;G.P.st='';G.QH.cross(J('ML.POI.ferry')[0]+5,J('ML.POI.ferry')[1]-5);G.fastload=1;st(.1);st(.1);if(o.lit)for(const i of [5,6,7])G.lit[i]=1;
  window.go=(x,z,yaw,day=.2)=>{G.tele_(x,z);for(let k=0;k<40;k++)G.Z.stream(G.P.x,G.P.z,6);G.S.auto=0;G.Z.day=day;G.Z.w=null;G.wx={k:0,t:99};st(1.2);G.cam.yaw=yaw;st(.15);G.big=null;G.area=null;G.toast=[]};window.tw=n=>J('ML.TOWN').find(t=>t.k===n)},o);
 await fn(p,shot,errs)},{nobuild:!!process.env.NB}).catch(e=>console.log(e));
exports.sheet=(n,c,out)=>require('child_process').execSync(`python3 -c "
from PIL import Image
im=[Image.open('/tmp/mist/o/'+f) for f in '${n.join(',')}'.split(',')]
w,h=im[0].size
W=Image.new('RGB',(w*${c},h*((len(im)+${c}-1)//${c})))
for i,m in enumerate(im): W.paste(m,(i%${c}*w,i//${c}*h))
W.save('/tmp/mist/o/${out}')"`);
