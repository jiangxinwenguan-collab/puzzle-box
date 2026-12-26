// 重新點燈動畫、轉生後數值、選單：node c.js 路線 圖名
const {run}=require('../tools/mg.js'),[,,rt,nm]=process.argv,jb={guard:'sword',blade:'sword',star:'mage',weave:'mage'}[rt];
run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);const I=()=>p.evaluate(()=>{const T=G.ST(),S=G.S;return JSON.stringify({lv:S.lv,rn:S.rn,q:S.q,n:G.quest().n,job:J('MJ').name(),nova:J('MJ').nova(),sl:J('MJ').slots(),hp:T.hp|0,atk:T.atk|0,pow:T.pow,tp:S.tp,tal:S.tal,am:S.amber,xp:S.xp,cap:J('MJ').CAP,sk:S.sk||S.eq||0,say:G.say&&G.say.L[G.say.i]})});
 await p.evaluate(([jb,rt])=>{SET(60,'reborn',undefined,jb);const S=G.S;S.rt[jb]=rt;S.jb[jb]={x:0,l:10,tr:1,t:{},r:[rt],ad:1};S.kill={slime:412,wolf:200};S.pf=231;S.play=52000;S.tal=[8,8,8];G.re();G.P.hp=G.ST().hp;const c=J('MW').POI.camp;G.tele_(c[0]+1,c[1]+3);LD()},[jb,rt]);
 console.log(await I());await p.evaluate(()=>J('MUI').serve(G,G.npc[0]));await shot(nm+'0.jpg');await p.evaluate(()=>{J('MUI').close(G);G.QH.R.t.ceremony()});
 let k=1;for(const t of[2,7,13,16.6,18,22]){await p.evaluate(t=>{let n=0;while(G.QH.R.t.cer&&G.QH.R.t.cer.t<t&&n++<900)st(1/30)},t);await shot(nm+(k++)+'.jpg')}
 await p.evaluate(()=>{let n=0;while(G.QH.R.t.cer&&n++<300)st(1/30);for(n=0;n<20;n++)st(1/20)});await shot(nm+'7.jpg');console.log(await I());
 for(const l of[5,18,40,60]){console.log(await p.evaluate(l=>{G.say=null;G.P.st='';const S=G.S;let n=0;while(S.lv<l&&n++<100)G.xp(J('MD').need(S.lv));return S.lv},l),await I())}
 console.log('ERR',[...new Set(errs)].slice(0,5))},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
