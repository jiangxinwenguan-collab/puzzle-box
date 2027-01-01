const pg=require('../test/motion/pg.js');
/* 匯出骨架給 hero.py：node rig.js '{"tw":.58,"ts":.75,"ll":.6,"al":.67,"hd":1.12,"nl":-.045}' rig.json（數字照 29zy9m 的 VAR） */
const OUT=require('path').resolve(process.argv[3]);
const SHP=JSON.parse(process.argv[2]);
pg.go(SHP=>{Object.assign(AV3_.chibi.VAR[24],SHP);const J=AVD3.H.j.m,B=AV3_.body,P=Object.assign({},B.poseOf('show',0,0)),S=B.skel('m',AV3_.chibi.shape(24),P,0),o={J,BI:B.BI,B:[...S.B],j:{}};
const at=(b,p)=>[0,1,2].map(k=>{const i=b*12+k*4;return S.B[i]*p[0]+S.B[i+1]*p[1]+S.B[i+2]*p[2]+S.B[i+3]});for(const k in B.BI)if(J[k])o.j[k]=at(B.BI[k],J[k]);
for(const s of'LR')for(const e of['e','i','p','th','f1','f2'])if(J[e+s]&&!o.j[e+s])o.j[e+s]=at(B.BI['ha'+s],J[e+s]);
const C=[0,J.head[1]+.152,J.head[2]-.036];o.C=at(B.BI.head,C);o.hd=SHP.hd;
return o},SHP,{nobuild:true}).then(o=>{require('fs').writeFileSync(OUT,JSON.stringify(o));console.log(Object.keys(o.BI).join());for(const k in o.j)console.log(k,o.j[k].map(v=>v.toFixed(3)).join(' '));console.log('C',o.C,o.J);process.exit()})
