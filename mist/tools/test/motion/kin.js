// 量走跑：膝角、骨盆起伏、離地滑動、鞋底高度
require('./pg.js').go(()=>{const o=[],J=AV3_.moves.job,PR=AV3_.moves.pro,HD={sword:[90,3],mage:[91,5],guard:[92,20],blade:[93,21],star:[94,22],weave:[95,23]};const LNo=cv=>(AVD3.H.j.m.ulL[1]-AVD3.H.j.m.ftL[1])*AV3_.chibi.shape(cv).ll;const JG0=PR.JG;
const row=(n,f,cv,hd,L)=>{const N=40,F=[];for(let i=0;i<N;i++)F.push([f(i/N),sk(f(i/N),cv,hd)]);const LN=LNo(cv);const st=F.map(([P,q],i)=>{const K=P.K,l=K[13]<.13&&true;return q});const hip=F.map(([P,q])=>q.hip[1]);
 // 支撐腳＝規劃的著地相位
 const G=n.includes('walk')?.60:null;const d=L.d,kn=[];let sl=0,cl=0;for(let i=0;i<N;i++){const p=(i/N)%1;if(p<d)kn.push(F[i][1].kR);const K=F[i][0].K;const e=Math.hypot(K[22]*LN-(F[i][1].fR[2]-F[0][1].fR[2]+K[22]*0)-0);const want=F[i][0].K[21]*LN,got=F[i][1].fR[1];cl=Math.max(cl,Math.abs(F[i][1].fR[1]-F[0][1].fR[1]-(want-F[0][0].K[21]*LN)))}
 o.push(n+' 著地腿膝 '+kn.map(v=>v.toFixed(0)).join(',')+' | 骨盆起伏/腿長 '+((Math.max(...hip)-Math.min(...hip))/LN).toFixed(3)+' 腳搆不到 '+(cl/LN).toFixed(3)+' 肘L '+Math.min(...F.map(q=>q[1].eL)).toFixed(0)+'~'+Math.max(...F.map(q=>q[1].eL)).toFixed(0)+' 肘R '+Math.min(...F.map(q=>q[1].eR)).toFixed(0)+'~'+Math.max(...F.map(q=>q[1].eR)).toFixed(0))};
for(const j in HD){const[hd,cv]=HD[j];row(j+' walk',t=>J[j].walk(t,hd),cv,hd,{d:.60});for(const g of[.1,.6,1]){PR.JG=g;const w=j==='mage'||j==='star'?g*.85:j==='weave'?g*.9:g;row(j+' jog'+g,t=>J[j].jog(t,hd),cv,hd,{d:.42-.13*w})}}
for(const g of[0,.01,.5,1])o.push('g'+g+' L'+PR.gaitL(g).toFixed(2)+' T'+PR.gaitT(g).toFixed(2)+' V'+PR.gaitV(g).toFixed(2));
for(const j in HD){const[hd,cv]=HD[j];for(const m in J[j].T){if(/walk|jog|roll|down/.test(m)||typeof J[j][m]!=='function')continue;let mn=999,s=0,mx=0;for(let i=0;i<24;i++){const q=sk(J[j][m](i/24,hd),cv,hd),k=Math.min(q.kL,q.kR);mn=Math.min(mn,k);mx=Math.max(mx,k);s+=k}o.push(j+' '+m+' 較直腿 '+mn.toFixed(0)+' avg '+(s/24).toFixed(0)+' max '+mx.toFixed(0))}}
return o.join('\n')}).then(console.log)
