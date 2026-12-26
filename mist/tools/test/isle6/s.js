// 兩座島的出發點放哪裡、進不進得去：node s.js
const {run}=require('../tools/mg.js');
run({width:390,height:760},1,async(p,shot,errs)=>{await require('../isle/lib.js')(p);
 console.log(await p.evaluate(()=>{SET(66,'end',undefined,'sword');const S=G.S;S.tp=0;for(let k=0;k<19;k++)S.boss[k]=1;for(const k of[5,6,7,8,9])S.found[k]=1;S.frost.aura=1;G.re();const o=[],I=G.QH.I,F=J('ML').F.TOWN;for(const i of[13,14]){const T=F[I.st[i].ti];G.tele_(T.x,T.z);LD();st(.5);o.push(T.n,[T.x,T.z,T.r],J('MW').on,I.t2.spot(i).map(q=>+q.toFixed(1)))}
  /* 鯨灣鎮：找靠海的岸邊 */const T=F[2],c=[];for(let a=0;a<48;a++)for(let r=8;r<T.r+50;r+=1.5){const x=T.x+Math.sin(a/48*6.283)*r,z=T.z+Math.cos(a/48*6.283)*r,y=J('MW').H(x,z);if(y<1.0){const X=T.x+Math.sin(a/48*6.283)*(r-5),Z=T.z+Math.cos(a/48*6.283)*(r-5),X2=T.x+Math.sin(a/48*6.283)*(r+14),Z2=T.z+Math.cos(a/48*6.283)*(r+14);let ok=1;for(let q=0;q<8;q++)if(!J('ML').free(X+Math.sin(q*.785)*2.6,Z+Math.cos(q*.785)*2.6))ok=0;c.push([a,r|0,+J('MW').H(X,Z).toFixed(1),+J('MW').H(X2,Z2).toFixed(1),ok,X|0,Z|0]);break}}o.push(c.filter(q=>q[4]&&q[3]<0));
  o.push(J('MW').T.dockF);for(const i of[13,14]){SAIL(i);st(.6);o.push(INF())}return JSON.stringify(o)}));
},{nobuild:true}).then(()=>process.exit(),e=>{console.log(e);process.exit(1)});
