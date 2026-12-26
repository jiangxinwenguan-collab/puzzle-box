// 龜背島：找每個城鎮旁邊、不跟別的船撞在一起的空地（結果抄進 26w4zm 的 PORT）
const {run}=require('../tools/mg.js');
run({width:390,height:760},1,async p=>{await require('../isle/lib.js')(p);
 const r=await p.evaluate(()=>{SET(75,'end',undefined,'sword');const S=G.S,I=G.QH.I,o=[];S.tp=0;for(let k=0;k<12;k++){S.found[k]=1;S.tow[k]=1}G.re();let n=900;for(const [on,k,ts] of[[1,'Q',[1,2,5]],[2,'C',[1,2]],[3,'J',[2,3]],[4,'X',[2,3]],[5,'F',[1,3]],[6,'Y',[1,4]]]){for(const t of ts){const T=J('ML')[k].TOWN[t];if(!T)continue;G.tele_(T.x,T.z+6);LD();I.st[n]={on,o:k,ti:t};const s=I.t2.spot(n);o.push([on,k,t,T.n,s.map(v=>+v.toFixed(1)),Math.hypot(s[0]-T.x,s[1]-T.z).toFixed(0),T.r]);delete I.st[n];n++}}return o});
 r.forEach(q=>console.log(JSON.stringify(q)))},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
