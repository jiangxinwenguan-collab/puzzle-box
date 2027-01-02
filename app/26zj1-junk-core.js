/* ===== 破銅爛鐵小隊：規則（不含畫面，可以在 node 單獨跑自動玩家調平衡） =====
   JKC.base() 新存檔；JKC.make(S) → W，W.step(dt) 往前走；畫面要演的事丟進 W.ev（畫面拿走就清掉）。
   S 是整份存檔：裝備只記款式、稀有度、等級、詞條品相，能力全部由 aff()／stat() 算出來，改數值不用改存檔。 */
const JKC=(()=>{const M=JKM,D=JKD,{EK,AF,AK,SL,BS,RR,UN,SE,HR,SY,EN,AR,TR,RC}=D,R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[R()*a.length|0],HI={};HR.forEach((h,i)=>HI[h.k]=i);
/* eye 正在看說明的那一件，不要在眼前被拆掉；ex 深夜加班拿到的牌 */const T={eye:0,ex:null};const G=l=>Math.pow(1.075,l),GH=s=>Math.pow(1.17,s),GA=s=>Math.pow(1.13,s),GC=s=>Math.pow(1.125,s);
const base=()=>({v:1,c:0,p:0,fe:0,feT:0,tk:3,lv:1,xp:0,st:0,best:0,top:0,rb:0,rc:0,ro:null,hs:[1,1,1,0,0,0,0,0],tm:[0,1,2],eq:HR.map(()=>[0,0,0,0,0,0]),ta:HR.map(()=>[-1,-1,-1]),sl:[0,0,0,0,0,0],bag:[],id:1,tr:{},fu:{},fs:{},kl:{},bx:AR.map(()=>0),ct:{},md:{},dq:null,tot:0,o:{f:1,push:1,ae:0,sp:1,ult:1},rt:null,tm_:0,seen:{},kb:0,arT:0,sg:{},bf:null,ro_:[],ch:[],rc2:0,stk:{},al:HR.map(()=>0),ex:[],nb:0,ms:0});
const tl=(S,k)=>S.tr[k]|0,rc=S=>RC[S.rc]||RC[0],bagN=S=>80+20*tl(S,'bag'),slots=S=>3+(S.top>=8?1:0)+(tl(S,'slot5')?1:0);
/* ---------- 裝備 ---------- */
const baseOf=i=>BS[i.s][i.b],imgOf=i=>baseOf(i)[0],nameOf=i=>i.u!==undefined?UN[i.u][2]:i.t!==undefined?SE[i.t][0]+'・'+baseOf(i)[1]:baseOf(i)[1];
const pw=l=>1+Math.min(l,260)*.0115,aff=(i,a)=>{const q=AF[a[0]];return q[1]*(.45+.55*a[1]/100)*pw(i.l)};
const mainOf=i=>{const m=SL[i.s].main,g=G(i.l)*RR[i.r][3],o={};for(const k in m)o[k]=m[k]*g*(k==='atkF'?9:k==='hpF'?78:7);return o};
const qual=i=>i.a.length?Math.round(i.a.reduce((s,a)=>s+a[1],0)/i.a.length):50;
/* 詞條品相：中間最多，滿分很少 */const rq=()=>cl(Math.round(100*(1-Math.pow(R(),.62)*.95)),1,100);
function roll(S,l,o){o=o||{};l=Math.max(1,Math.round(l));const s=o.s===undefined?R()*6|0:o.s;let r=o.r,u=o.u,t;if(u!==undefined)r=6;if(r===undefined){const mf=(o.mf||0)/100,un=1+.25*tl(S,'uni');let w=RR.map((q,i)=>l<q[5]?0:q[4]*(i<2?1:1+mf*(i<4?.5:1))*(i>4?un:1)*(o.lk?[.2,.5,1.3,2,3,3,3][i]:1)),x=R()*w.reduce((a,b)=>a+b,0);for(r=0;r<6&&(x-=w[r])>0;r++);}
  const it={i:S.id++,s,b:0,r,l,a:[]};if(r===6){if(u===undefined){const L=UN.map((q,i)=>i).filter(i=>UN[i][0]===s);const nw=L.filter(i=>!S.fu[i]);u=nw.length&&R()<.65?pick(nw):pick(L)}it.u=u;it.s=UN[u][0];it.b=BS[it.s].findIndex(q=>q[0]===UN[u][1])}else it.b=R()*BS[s].length|0;if(r===5)it.t=o.t===undefined?R()*SE.length|0:o.t;
  const P=SL[it.s].ai.slice();for(let n=RR[r][2];n-->0&&P.length;){let w=P.map(i=>AF[i][2]),x=R()*w.reduce((a,b)=>a+b,0),j=0;while(j<P.length-1&&(x-=w[j])>0)j++;it.a.push([P[j],Math.max(rq(),r>3?30:1)]);P.splice(j,1)}return it}
const scrap=i=>Math.max(1,Math.round([1,2,5,14,40,40,60][i.r]*(1+i.l*.035))),sell=i=>Math.round(3*GC(i.l)*[1,1.3,1.8,2.6,4,4,5][i.r]);
/* ---------- 角色能力 ---------- */
const add=(m,o,k=1)=>{for(const a in o)m[a]=(m[a]||0)+o[a]*k};
const taOf=(S,h,t)=>{const v=S.ta[h][t],o=[];if(v>=0)o.push(v%3);if(v>=3&&tl(S,'tal')>t)o.push((v/3|0)-1);return o};/* 學了第二招：v＝第一招＋3×(第二招＋1) */
const TL=[5,18,40];
/* 貼紙：每個人只有前一張（回爐 15 次後兩張）有效 */const stMx=S=>S.rb>=15?2:1,stOn=(S,eq,i)=>{let n=0;for(const q of eq)if(q&&q.x!==undefined){if(q===i)return n<stMx(S);n++}return false};
const rip=(S,it)=>{const c=Math.round(200+S.best*6);if(it.u===undefined||S.p<c)return 0;const j=S.bag.indexOf(it);if(j<0)return 0;S.p-=c;S.bag.splice(j,1);S.stk[it.u]=(S.stk[it.u]|0)+1;return 1},ripC=S=>Math.round(200+S.best*6),stick=(S,it,u)=>{if(it.u!==undefined||!S.stk[u])return 0;if(it.x!==undefined)S.stk[it.x]=(S.stk[it.x]|0)+1;if(--S.stk[u]<1)delete S.stk[u];it.x=+u;return 1};
/* 怪癖：第 41 站起每段一條，101 站起兩條，301 站起三條；每次回爐換一批。岔路的險路多一條，加碼的整路都有 */
const segK=(S,a)=>{const q=S.sg[a];return q?q.o[q.c][1]:0},areaI=(S,st)=>{const a=st/10|0,q=S.sg[a];return q?q.o[q.c][0]:arB(S,a)};
/* 每次回爐重新洗牌（第一趟照原本的順序）：hs 是看回爐次數固定的亂數，同一趟重來結果一樣 */
const hs=(S,a,k)=>{let h=Math.imul(a+1,2654435761)^Math.imul(S.rb+1,1597334677)^Math.imul(k+1,3812015801);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return(h^h>>>16)>>>0};
const shuf=(S,l,rb)=>{const P=[0,1,2,3,4,5,6,7,8,9],s={rb};if(rb)for(let i=9;i>0;i--){const j=hs(s,l*16+i,1)%(i+1);[P[i],P[j]]=[P[j],P[i]]}return P};
function arB(S,a){const P=shuf(S,a/10|0,S.rb);if(S.rb&&a<10&&P[0]===shuf(S,0,S.rb-1)[0])[P[0],P[5]]=[P[5],P[0]];return P[a%10]}
/* 這一趟這個地方怕什麼、不怕什麼 */const aO=(S,i)=>{if(!S.rb)return AR[i];const w=hs(S,i,2)%5,r=(w+1+hs(S,i,3)%4)%5;return Object.assign({},AR[i],{w:EK[w],r:EK[r]})},arO=(S,st)=>aO(S,areaI(S,st));
/* 頭目這一趟多會的一招 */const BK=AR.map(a=>a.b[0]),bs2=(S,a,k)=>{if(!S.rb)return null;const L=BK.filter(x=>x!==k);return L[hs(S,a,4)%L.length]};
function quirks(S,st){const a=st/10|0,n=(st<(S.rb?10:40)?0:st<100?1:st<300?2:3)+(segK(S,a)===1?1:0),o=S.ch.slice(),P=M.QK.map((q,i)=>i);let h=(a*2654435761+S.rb*40503+17)>>>0;for(let i=0;i<n;i++){h=(h*1103515245+12345)>>>0;let j=(h>>>8)%P.length;while(o.includes(P[j]))j=(j+1)%P.length;o.push(P[j])}return o}
function fork(S,a){if(S.rb<1||S.sg[a])return;const c=(a-1)*10,p=areaI(S,c),A=[arB(S,a)].filter(x=>x!==p),o=[];while(A.length<3){const x=R()*10|0;if(x!==p&&!A.includes(x))A.push(x)}const K=[1,2,3,4];o.push([A[0],0]);for(let i=1;i<3;i++)o.push([A[i],K.splice(R()*K.length|0,1)[0]]);S.sg[a]={o,c:0}}
function mods(S,h,eq,tm){tm=tm||S.tm;eq=eq||S.eq[h];const m={};for(const k in D.ST)m[k]=0;add(m,rc(S)[2]);if(S.rc2&&S.rb>=12)add(m,RC[S.rc2][2]);if(T.ex)add(m,T.ex);if(S.bf)add(m,S.bf.m);
  const sc={};for(let s=0;s<6;s++){const i=eq[s];if(!i)continue;const k=(1+.1*S.sl[s])*Math.pow(1.25,S.sl[s]/25|0),q=mainOf(i);for(const a in q)m[a]+=q[a]*k;add(m,baseOf(i)[2]);i.a.forEach(a=>m[AF[a[0]][0]]+=aff(i,a));if(i.u!==undefined)add(m,UN[i.u][4]);if(i.x!==undefined&&stOn(S,eq,i))add(m,UN[i.x][4]);if(i.t!==undefined)sc[i.t]=(sc[i.t]|0)+1}
  for(const t in sc){if(sc[t]>1)add(m,SE[t][1]);if(sc[t]>3)add(m,SE[t][3])}m._sc=sc;
  for(let t=0;t<3;t++)if(S.lv>=TL[t])for(const v of taOf(S,h,t))add(m,HR[h].ta[t][v][2]);
  const on=k=>tm.includes(HI[k]);for(const y of SY)if(on(y[0])&&on(y[1]))add(m,y[3]);
  /* 整隊吃的 */for(const j of tm)if(j>=0&&S.lv>=TL[2]&&HR[j].k==='medi'&&taOf(S,j,2).includes(1))m.dm+=22;
  m.gold+=35*tl(S,'gold');m.mf+=14*tl(S,'mf');m.exp+=35*tl(S,'exp');m.cdr+=3*tl(S,'cd');m.ult+=30*tl(S,'ult');return m}
function stat(S,h,eq,tm){tm=tm||S.tm;const m=mods(S,h,eq,tm),q=HR[h].b,g=Math.pow(1.03,S.lv-1),P=Math.pow(1.22,tl(S,'pow')),T=Math.pow(1.16,tl(S,'tou')),n=tm.filter(x=>x>=0),el=HR[h].el,solo=m.xSolo?Math.max(0,slots(S)-n.length):0;
  const s={m,el,lv:S.lv,hp:(q[1]*g+m.hpF)*Math.max(.2,1+m.hp/100+solo*.4)*T,def:(q[2]*g+m.defF)*(1+m.def/100)*T};
  s.atk=(q[0]*g+m.atkF)*(1+m.atk/100)*P;if(m.xDefAtk)s.atk+=s.def*m.xDefAtk/100*P/T;if(m.xHpAtk)s.atk+=s.hp*m.xHpAtk/100/T*P*.4;
  s.spd=q[3]*Math.max(.3,1+m.spd/100);s.crit=5+m.crit;s.cdmg=60+m.cdmg+(m.xOverCrit?Math.max(0,s.crit-100)*m.xOverCrit:0);s.cdr=1/(1+Math.max(-.4,m.cdr/100));
  s.dm=m.dm+(m.xJunk?m.mf*m.xJunk/100:0)+(m.xBook?m.xBook*(S.lv/10|0):0)+(m.xClock?Math.max(0,m.spd)*m.xClock/100:0);if(m.xHot)s.dm+=m.xHot*new Set(n.map(j=>HR[j].el)).size;
  s.mul=(1+(m.xMul||0)/100)*(1+solo*(m.xSolo||0)/100);s.best=Math.max(...EK.map(k=>m[k]));s.dodge=Math.min(60,m.dodge);s.block=Math.min(70,m.block);return s}
/* 估戰力：配裝建議、戰力數字都用這個；ro 決定看重輸出還是耐打 */
const ROW={坦:.9,打:.28,補:.5,輔:.4,控:.38,召:.5};
function power(S,h,eq,tm){const s=stat(S,h,eq,tm),m=s.m,cr=Math.min(1,s.crit/100),em=m.xAllEl?s.best:m[s.el];let d=s.atk*s.spd*(1+m.multi/100)*(1+cr*s.cdmg/100)*(1+(s.dm+em+m.skd*.35+m.aoe*.3+m.boss*.22+m.ult*.15)/100)*s.mul*(1+(1/s.cdr-1)*.4),e=s.hp*(1+s.def/(28*G(S.lv*.9)))*(1+m.leech*.04+m.reg*.06)/(1-s.dodge/130)/(1-s.block/170)*(1+m.thorn/1600);
  const ro=HR[h].ro;if(ro==='補'){d*=1+m.heal/150}for(let k=0;k<6;k++){const q_=eq||S.eq[h],i=q_[k],u=i&&(i.u!==undefined?i.u:i.x!==undefined&&stOn(S,q_,i)?i.x:undefined);if(u!==undefined){d*=UN[u][6][0];e*=UN[u][6][1]}}const sc=m._sc;for(const t in sc)if(sc[t]>3)d*=1.3;
  return Math.pow(d,1)*Math.pow(e*.12,ROW[ro])*(1+(m.mf+m.gold*.3+m.exp*.3)/2500)}
const pwr=(S,h)=>Math.pow(power(S,h),1/(1+ROW[HR[h].ro])),team=S=>S.tm.reduce((a,h)=>h<0?a:a+Math.pow(power(S,h),1/(1+ROW[HR[h].ro])),0);
/* 換上後戰力差幾 %（縮成一般人看得懂的尺度） */
const gain=(S,h,it)=>{const e=S.eq[h].slice(),a=power(S,h,e);e[it.s]=it;return(Math.pow(power(S,h,e)/a,1/(1+ROW[HR[h].ro]))-1)*100};
/* 背包裡哪些是「有人換上會變強」的 */
function ups(S){const o=[];for(const h of S.tm)if(h>=0){const P0=power(S,h);for(const it of S.bag){const c=S.eq[h][it.s];if(c&&c.k)continue;const e=S.eq[h].slice();e[it.s]=it;const g=power(S,h,e)/P0;if(g>1.012)o.push([h,it,(Math.pow(g,1/(1+ROW[HR[h].ro]))-1)*100])}}return o}
function wear(S,h,it){const o=S.eq[h][it.s],j=S.bag.indexOf(it);if(j>=0)S.bag.splice(j,1);S.eq[h][it.s]=it;it.n=0;if(o)S.bag.push(o);return o}
function off(S,h,s){const o=S.eq[h][s];if(o){S.eq[h][s]=0;S.bag.push(o)}}
/* 一鍵換好：每次挑進步最多的那一件，換到沒有更好的為止；鎖住的不動 */
function best(S,hs){let n=0;for(let t=0;t<40;t++){const L=ups(S).filter(q=>!hs||hs.includes(q[0]));if(!L.length)break;L.sort((a,b)=>b[2]-a[2]);const u=new Set,w=new Set;for(const[h,it]of L){const k=h*9+it.s;if(u.has(k)||w.has(it))continue;u.add(k);w.add(it);wear(S,h,it);n++}}return n}
/* ---------- 花費 ---------- */
const slC=l=>14*Math.pow(1.17,l)*(1+l*.06),lvX=l=>26*Math.pow(1.128,l)*(1+l*.05),trC=(S,k)=>{const q=TR[k];return Math.round(q[3]*Math.pow(q[4],tl(S,k)))},trMx=(S,k)=>TR[k][2]&&tl(S,k)>=TR[k][2];
const rrC=it=>Math.round((6+it.l*.9)*[1,1.4,2,3,5,5,6][it.r]*Math.pow(1.35,it.w|0)),upC=it=>Math.round((18+it.l*2.2)*[1,2,4,9][it.r]),mkC=S=>Math.round(20+S.best*2.4),fgC=S=>Math.round(260+S.best*14);
/* 重敲一條：可以選一條詞條換掉；翻新：稀有度升一級、多一條 */
function reroll(S,it,j){const c=rrC(it);if(S.p<c)return 0;S.p-=c;it.w=(it.w|0)+1;const P=SL[it.s].ai.filter(x=>!it.a.some((a,k)=>k!==j&&a[0]===x)),o=it.a[j];it.a[j]=[pick(P),Math.max(20,rq())];return o}
function polish(S,it){const c=upC(it);if(it.r>3||S.p<c)return 0;S.p-=c;it.r++;const P=SL[it.s].ai.filter(x=>!it.a.some(a=>a[0]===x));it.a.push([pick(P),Math.max(25,rq())]);return 1}
/* ---------- 回爐 ---------- */
const feK=S=>1+.25*S.ch.length,feOf=b=>b<20?0:Math.floor(Math.pow((b-8)/8,1.75)*Math.pow(1.012,b));
function rebirth(S,keep,r,r2,ch){const g=Math.round(feOf(S.best)*feK(S)),n=base();S.fe+=g;S.feT+=g;S.rb++;S.rc=r|0;S.rc2=r2|0;S.ch=S.rb>10||S.rb>=10&&ch?(ch||[]).slice(0,3):[];S.sg={};S.bf=null;const K=[];const all=[...S.bag,...S.eq.flat().filter(Boolean)];for(const i of keep)if(all.includes(i)&&K.length<2+2*tl(S,'keep'))K.push(i);let p=0;for(const i of all)if(!K.includes(i))p+=scrap(i)*.5;S.p+=Math.round(p);S.st=Math.floor(S.best*.08*tl(S,'start'));S.c=S.st?Math.round(80*GC(S.st)):0;S.lv=Math.max(1,Math.floor(S.st*.8));S.xp=0;S.best=S.st;S.eq=HR.map(()=>[0,0,0,0,0,0]);S.bag=K;K.forEach(i=>i.n=0);S.sl=n.sl.slice();S.rt=null;S.ro=null;S.arT=0;return g}
const recipes=S=>{if(!S.ro){const L=RC.map((x,i)=>i).slice(1),o=[];while(o.length<3+tl(S,'rec'))o.push(L.splice(R()*L.length|0,1)[0]);S.ro=o}return S.ro};
/* ---------- 走路打怪 ---------- */
function make(S,opt){opt=opt||{};const W={S,ev:[],en:[],hs:[],sm:[],t:0,wv:0,st:S.st,ph:'walk',wt:.4,x:0,fail:0,ok:0,bx:opt.bx||null,cat:null,ct:25+R()*30,rk:0,rg:0,rx:0,ri:0,rT:0,buff:{},ro:null,rr:null,rw:70+R()*60,am:0},E=(k,o)=>{if(W.ev.length<400)W.ev.push(Object.assign({k},o))};W.emit=E;const L0=()=>W.lvl();
  const PX=[150,116,84,52,22];
  const NT=!!opt.nt;W.nt=NT;W.nw=0;W.cs=[];W.sp=NT||!!W.bx;const ar=()=>W.bx?AR[W.bx.i]:NT?aO(S,(W.a0+(W.nw/5|0))%10):arO(S,W.st),lvl=()=>W.bx?W.bx.i*3+6+W.bx.t*11:NT?Math.max(5,S.best*.8)+W.nw*2.2:W.st;W.a0=R()*10|0;W.qk=[];let Q={},rk=0;const qset=()=>{W.qk=W.bx?[]:NT?W.qn||[]:quirks(S,W.st);rk=W.sp?0:segK(S,W.st/10|0);Q={};for(const i of W.qk)Q[M.QK[i][0]]=1};W.qset=qset;W.ar=ar;W.lvl=lvl;
  /* 從存檔重新讀能力（換裝備、升級之後），血量照比例 */
  function sync(){qset();T.ex=W.ex||null;const o={};W.hs.forEach(h=>o[h.h]=h);W.hs=S.tm.filter(h=>h>=0).slice(0,slots(S)).map((h,i)=>{const s=stat(S,h),q=o[h]||{h,hpR:1,en:30,at:R(),sk:2+R()*2,sh:0,b:{},c:0,hard:0,kill:0,fv:0,drn:0},r=q.mx?q.hp/q.mx:1;return Object.assign(q,{s,m:s.m,k:HR[h].k,mx:s.hp,hp:s.hp*r,x:PX[i],i})});T.ex=null}W.sync=sync;
  const fill=()=>W.hs.forEach(h=>{h.hp=h.mx;h.dead=0;h.sh=0;h.nd=h.m.xNoDie?1:0;h.lf=h.m.xLife?1:0;h.kill=0;h.hard=0});
  const live=()=>W.en.filter(e=>!e.dead),hl=()=>W.hs.filter(h=>!h.dead),has=k=>W.hs.some(h=>!h.dead&&h.m[k]),sum=k=>W.hs.reduce((a,h)=>a+(h.m[k]||0),0);
  function spawn(){const a=ar(),L=lvl(),last=W.bx||NT||W.wv===4,bs=NT?W.nw%5===4:last&&(W.bx||W.st%10===9),n=(bs?(W.bx?0:2):last?5:3+(R()*3|0))*(Q.crowd&&!W.bx?2:1),H=GH(L)*58*(rk===2?1.2:1)*(Q.rush?.75:1),A=GA(L)*7.2;
    const mk=(k,o)=>{const q=o&&o.boss?[o.n,1,1,20]:EN[k],e=Object.assign({id:W.id=(W.id|0)+1,k,n:q[0],mh:H*q[1],atk:A*q[2],sp:q[3]*(Q.rush?1.9:1),rg:q[4]|0,tr:q[5],x:400+R()*50,w:Q.swap?EK[(W.wv+W.nw)%5]:a.w,r:Q.swap?EK[(W.wv+W.nw+2)%5]:a.r,at:.5+R(),bu:0,bt:0,bd:0,wet:0,stun:0,diz:0,dent:0,sl:1,z:R()},o);e.hp=e.mh;if(W.hs.some(h=>h.m.xSlip))e.stun=Math.max(...W.hs.map(h=>h.m.xSlip||0)),e.slip=1;W.en.push(e);return e};W.mk=mk;
    for(let i=0;i<n;i++){const k=pick(a.en),el=!bs&&R()<.045+.0004*Math.min(100,L)+(rk===4?.16:0);const e=mk(k,{x:395+i*(Q.crowd?15:26)+R()*14});if(Q.crowd){e.mh*=.5;e.hp=e.mh}if(Q.shell)e.shl=4;if(el){e.el=1;e.mh*=3.6;e.hp=e.mh;e.atk*=1.5;e.n='大隻的'+e.n}}
    if(bs){const two=!W.sp&&W.st>=200,BB=[a.b];if(two)BB.push(AR[(BK.indexOf(a.b[0])+1+(W.st/10|0)%8)%10].b);BB.forEach((b,i)=>{const e=mk(b[0],{boss:1,x:405+i*34,n:b[1]});e.mh*=(W.bx?34:NT?9:13)*(two?.6:1);e.hp=e.mh;e.atk*=2.1*(two?.7:1);e.cast=6+i*3.5;if(!W.bx)e.k2=bs2(S,NT?100+W.nw:(W.st/10|0)+i*50,b[0]);if(Q.shell)e.shl=12;if(!i)E('boss',{e,n:two?BB.map(x=>x[1]).join('、'):b[1],s:e.k2&&!two?'這次還會「'+M.BA[e.k2][0]+'」':''})})}
    if(W.am&&!bs){for(let i=0;i<W.am;i++){const e=mk(pick(a.en),{x:430+i*40});e.el=1;e.mh*=3;e.hp=e.mh;e.atk*=1.4;e.n='大隻的'+e.n}W.am=0}}
  const mini=e=>{for(let i=0;i<2;i++){const q=Object.assign({},e,{id:++W.id,mh:e.mh*.28,atk:e.atk*.5,x:e.x+i*16,mini:1,el:0,dead:0,bu:0,wet:0,stun:.3,dent:0,shl:0,z:R()});q.hp=q.mh;W.en.push(q)}};
  /* 打一下。o：el 屬性、sk 技能、ul 絕招、ao 範圍、ba 普攻、sm 小螺絲、cr 一定暴擊、ec 已經是回聲 */
  function hit(h,e,mu,o){if(!e||e.dead)return 0;o=o||{};if(Q.fog&&!o.ao&&R()<.3){E('fog',{e});return 0}const s=h.s,m=h.m,el=o.el||s.el;let dm=s.dm+(m.xAllEl?s.best:m[el]||0)+(o.sk?m.skd:0)+(o.ul?m.ult:0)+(o.ao?m.aoe:0)+(e.boss?m.boss:0);
    if(m.xKill)dm+=Math.min(50,h.kill*m.xKill);if(m.xStand)dm+=Math.min(60,W.wT*m.xStand);if(m.xFull&&h.hp>=h.mx*.995)dm+=m.xFull;if(m.xFirst&&e.hp>=e.mh*.999)dm+=m.xFirst;if(m.xLast)dm+=m.xLast/Math.max(1,live().length);if(m.xRate)dm+=m.xRate*live().length;if(m.xGrump)dm+=m.xGrump*(1-h.hp/h.mx);if(m.xOdd&&(W.st+1)%2)dm+=m.xOdd;if(m.xMetal&&el==='fire')dm+=m.xMetal*e.dent;if(e.dent>9){if(m.xHard5)dm+=45;if(m.xMaster)dm+=m.xMaster}if(W.buff.care>0)dm+=W.buff.careV;
    let d=s.atk*mu*Math.max(.1,1+dm/100)*s.mul;if(W.buff.song>0)d*=1.28;if(m.xDrill&&o.ba){if(h.dt===e.id)h.dn=Math.min(20,h.dn+1);else{h.dt=e.id;h.dn=0}d*=1+h.dn*m.xDrill/100}
    d*=1+e.dent*(.02*(1+(m.xDentP||0)/100));if(el===e.w)d*=1.4+(m.xWeak||0)/100;else if(el===e.r)d*=.65;
    let cr=s.crit+(W.buff.songC>0&&W.buff.song>0?W.buff.songC:0)>R()*100||o.cr||m.xThaw&&e.wet>0;if(o.sm&&!m.xBossy)cr=0;if(cr){d*=1+s.cdmg/100;if(m.xHomer&&R()*100<m.xHomer){d*=2.5;E('homer',{e})}if(m.xCritCd)h.sk-=m.xCritCd;if(m.xFever){h.fv=Math.min(50,h.fv+m.xFever);h.fvT=5}for(const q of W.hs)if(q.m.xGala&&q!==h)q.en+=q.m.xGala}
    d*=.94+R()*.12;if(Q.line&&!e.boss&&e!==front())d*=.4;if(W.buff.hot>0&&el==='fire')d*=2;if(h.b.nail>0&&!o.re)dent(h,e,1);if(m.xExec&&e.hp<e.mh*.2){if(e.boss)d*=2;else d=Math.max(d,e.hp+1)}
    /* 狀態 */if(el==='wat'||m.xWetHit&&o.ba){if(!o.ec)e.wet=6}if(el==='fire'&&e.wet>0&&!o.re&&(o.sk||o.ul||o.ba&&R()<.3)){e.wet=0;steam(h,e)}if(el==='ele'&&e.wet>0&&!o.re&&!o.ec&&(o.ba?R()<.4:1))leak(h,e,mu);
    if(el==='phy'&&(o.ba?R()<.35:1)&&!o.sm||m.xDentHit||m.xCrack&&el==='snd')dent(h,e,1);if(el==='fire'&&(o.sk||o.ul||m.xBurnHit)||m.xBurnHit&&o.ba)burn(h,e,o.ba?1:0);if(el==='snd'&&R()<(e.boss?.05:.12)){e.diz=3}
    if(m.xStatic&&R()*100<m.xStatic)e.stun=Math.max(e.stun,e.boss?.15:.7);
    dmg(h,e,d,{cr,el,o});if(m.leech)heal(h,h,d*m.leech/100*(o.ao?.3:1),1);
    return d}
  function dmg(h,e,d,x){if(e.dead)return;if(e.shl>0&&!(x.o&&x.o.bu)){e.shl--;e.fl=.1;E('shell',{e});return}if(e.lid>0)d*=.2;else if(e.opn>0)d*=1.6;if(e.gho>0)d*=.25;if(e.bs>0){const a=Math.min(e.bs,d*(e.k==='gene'&&x.el==='snd'?2:1));e.bs-=a;if(e.bs<=0){e.doom=0;e.zap=0;e.stun=2;E('brk',{e})}d=Math.max(0,d-a)}e.hp-=d;h.sum=(h.sum||0)+d;W.dps=(W.dps||0)+d;e.fl=.12;E('hit',{e,d,cr:x.cr,el:x.el,h,tg:x.tg,q:x.o||{}});if(e.hp<=0)die(h,e)}
  const dent=(h,e,n)=>{e.dent=Math.min(20+(h.m.xDentMax||0),e.dent+n)};
  const burn=(h,e,n)=>{const mx=10+(h.m.xBurnMax||0);e.bu=Math.min(mx,e.bu+(n||1));e.bt=5;e.bh=h;e.bd=Math.max(e.bd*.9,h.s.atk*.13*(1+(h.s.dm+(h.m.xAllEl?h.s.best:h.m.fire))/100)*h.s.mul*(1+(h.m.xBurnD||0)/100))};
  /* 濕＋熱：炸一圈蒸氣。濕＋電：漏電，跳到旁邊 */
  function steam(h,e){const k=1+Math.max(sum('xSteam')/100,0);E('steam',{e});for(const q of live())if(Math.abs(q.x-e.x)<90)dmgE(h,q,1.5*k,'fire','蒸氣爆')}
  function leak(h,e,mu){const n=2+(h.m.xArc||0),k=1+sum('xLeak')/100,L=live().filter(q=>q!==e).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x)).slice(0,n);let p=e;if(!L.length)dmgE(h,e,.5*Math.min(3,mu)*k,'ele','漏電');for(const q of L){E('arc',{a:p,e:q});dmgE(h,q,.55*Math.min(3,mu)*k,'ele','漏電');p=q}}
  function dmgE(h,e,mu,el,tg){if(e.dead)return;let d=h.s.atk*mu*(1+(h.s.dm+(h.m.xAllEl?h.s.best:h.m[el])+h.m.aoe)/100)*h.s.mul*(1+e.dent*.02)*(el===e.w?1.4:el===e.r?.65:1);if(h.s.crit>R()*100)d*=1+h.s.cdmg/100;dmg(h,e,d,{el,tg,o:{ao:1}})}
  const aoe=(h,mu,o,L)=>{(L||live()).forEach(e=>hit(h,e,mu,Object.assign({ao:1},o)));const ec=h.m.xEcho;if(ec&&!o.ec&&R()*100<Math.min(80,ec)){E('echo',{h});W.q.push([.22,()=>aoe(h,mu*.8,Object.assign({},o,{ec:1}))])}};W.q=[];
  function die(h,e){if(e.dead)return;if(Q.rev&&!e.rv&&!e.mini&&!e.boss&&!(e.bu>0||e.wet>0)){e.rv=1;e.hp=e.mh*.35;e.stun=2.2;E('rev',{e});return}e.dead=.001;h.kill++;W.rk++;S.tot++;S.kl[e.k]=(S.kl[e.k]|0)+1;ct('kill');if(e.boss)ct('boss');if(Q.split&&!e.mini&&!e.boss)mini(e);if(rk===3&&!e.mini){S.p+=Math.round(1+L0()*.05)}if(h.m.xLate)h.sk-=h.m.xLate;if(e.bu>0){if(h.m.xBrk||has('xBrk'))W.hs.forEach(q=>heal(h,q,q.mx*.04,1));if(has('xSpread'))live().sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x)).slice(0,2).forEach(q=>{q.bu=Math.max(q.bu,e.bu);q.bt=5;q.bd=Math.max(q.bd,e.bd);q.bh=e.bh})}
    if(e.tr==='burst')for(const q of hl())hurt(q,e.atk*.8,e,1);
    const L=lvl(),g=(1+sum('gold')/100/W.hs.length)*GC(L)*(e.boss?14:e.el?4:e.mini?.25:1)*(.85+R()*.3)*2.2,x=(1+sum('exp')/100/W.hs.length)*Math.pow(1.118,L)*(e.boss?12:e.el?4:e.mini?.25:1)*2;gain_(g,x);E('die',{e,g});
    const mf=mfA();let n=0;if(W.sp||e.mini)return;const p=(.05+(e.el?.95:0))*(1+mf/260)*(rk===3?.5:1)/(Q.crowd?2:1);if(e.boss)n=2+(R()<.5?1:0);else if(R()<p)n=1;for(let i=0;i<n;i++)drop(roll(S,L+1+R()*2,{mf,lk:e.boss||e.el}),e);
    if((S.tot%320)===0){S.tk++;E('tick',{e})}}
  const mfA=()=>W.hs.length?Math.max(...W.hs.map(h=>h.m.mf))*.5+sum('mf')/W.hs.length*.5+(rk===1?80:rk===4?40:0):0;W.mf=mfA;
  function gain_(g,x){S.c+=g;S.xp+=x;W.rg+=g;W.rx+=x;ct('gold',g);let u=0;while(S.xp>=lvX(S.lv)){S.xp-=lvX(S.lv);S.lv++;u=1}if(u){sync();E('lv',{})}}W.gain=gain_;
  /* 撿到東西：照設定的門檻自動拆，但會讓人變強的一定留下 */
  function drop(it,e){W.ri++;ct('loot');const nw=take(S,it);E('drop',{it,e,nw});return nw}W.drop=drop;
  function heal(h,t,v,q){if(t.dead)return 0;if(Q.cold)v*=.5;const a=Math.min(v,t.mx-t.hp);t.hp+=a;const ov=v-a;if(ov>0&&h.m.xOver&&!q)shield(t,ov);if(!q&&v>t.mx*.01)E('heal',{h:t,v});return v}
  const shield=(t,v)=>{t.sh=Math.min(t.mx*1.2,t.sh+v*(1+(t.m.xShd||0)/100)*(Q.cold?1.5:1));E('sh',{h:t})};
  function hurt(h,v,e,ao){if(h.dead||W.ph!=='fight'&&!ao)return;const m=h.m;if(W.buff.start>0&&m.xStart||W.buff.inv>0)return;if(R()*100<h.s.dodge){E('miss',{h});if(m.xDodgeSpd)h.b.ds=3;return}
    const K=30*Math.pow(1.088,lvl());let d=v*K/(K+h.s.def*(1+(m.xHard?h.hard*m.xHard/100:0)));if(m.xHard)h.hard=Math.min(40,h.hard+1);if(m.xRed)d*=1-m.xRed/100;if(m.xFrag)d*=1+m.xFrag/100;if(m.xOdd&&!((W.st+1)%2))d*=.75;if(m.xSpare)d*=Math.pow(1-m.xSpare/100,W.sm.length);
    let bl=0;if(R()*100<h.s.block){d*=.4;bl=1;if(m.xRipo&&e)hit(h,e,m.xRipo/100,{el:'phy'})}if(m.thorn&&e&&!ao){dmg(h,e,h.s.def*m.thorn/100*(1+h.s.dm/200)*(1+m.phy/200)*Math.pow(1.22/1.16,tl(S,'pow')),{el:'phy',tg:'反彈'})}
    if(h.sh>0){const a=Math.min(h.sh,d);h.sh-=a;d-=a}h.hp-=d;h.hf=.15;h.en+=Math.min(8,d/h.mx*60);E('hurt',{h,d,bl});
    if(h.hp<=0){if(h.lf){h.lf=0;h.hp=h.mx;E('save',{h});return}const nd=W.hs.find(q=>!q.dead&&q.m.xNoDie);if(nd&&!h.nU){h.nU=1;h.hp=1;shield(h,h.mx*.15);E('save',{h});return}h.hp=0;h.dead=1;h.sh=0;E('down',{h});ct('down')}}
  const front=()=>{const L=live();let b=null;for(const e of L)if(!b||e.x<b.x)b=e;return b},low=n=>hl().sort((a,b)=>a.hp/a.mx-b.hp/b.mx).slice(0,n||1);
  const care=()=>{const v=Math.max(0,...W.hs.map(h=>h.m.xCare||0));if(v){W.buff.care=5;W.buff.careV=v}};
  const en_=m=>(1+(m.xEn||0)/100)*(Q.dark?.5:1);
  /* 普攻 */
  function atk(h){const f=front();if(!f)return false;const m=h.m,rg=HR[h.h].rg;if(!rg&&f.x-h.x>150)return false;h.c++;h.an=.3;E('atk',{h,e:f});const one=()=>{const k=h.k,o={ba:1};
      if(k==='boom'){aoe(h,.5,o)}else if(k==='kett'){const L=live().sort((a,b)=>a.x-b.x).slice(0,m.xPour?2:1);L.forEach(e=>hit(h,e,1,o))}else if(k==='tele'){const L=live().sort((a,b)=>a.x-b.x).slice(0,3);L.forEach((e,i)=>{if(i)E('arc',{a:L[i-1],e});hit(h,e,(i?.5:1)*(m.xSlap&&h.c%3===0?m.xSlap:1),o)})}else if(k==='medi')hit(h,f,.8,o);else hit(h,f,1,o)};
    one();if(Q.spike&&!rg)h.hp=Math.max(1,h.hp-h.mx*.022);if(R()*100<m.multi)W.q.push([.12,one]);if(m.multi>100&&R()*100<m.multi-100)W.q.push([.2,one]);
    if(m.xLady&&h.c%15===0){hl().forEach(q=>heal(h,q,q.mx*m.xLady/100));care()}if(m.xDuck&&h.c%9===0){E('duck',{h});aoe(h,m.xDuck,{el:'wat'})}if(m.xChime&&h.c%12===0){E('ring',{h});aoe(h,m.xChime,{el:'snd'})}if(m.xPull)live().forEach(e=>{if(!e.boss)e.x+=(f.x+18-e.x)*.35});h.en+=3.2*en_(m);return true}
  /* 每隻頭目自己的招 */
  function bossAct(e,A,dt){let k=e.k;const all=v=>{for(const h of hl())hurt(h,A*v,e,1)};
    if(e.doom>0&&(e.doom-=dt)<=0){e.bs=0;e.an=.8;E('cast',{e,n:'噹！'});all(1.9)}
    if(e.oven>0){e.oven-=dt;if(e.wet>0){e.oven=0;E('brk',{e,t:'熄了'})}else if((e.ot=(e.ot||0)+dt)>.5){e.ot=0;all(.13)}}
    if(e.zap>0&&(e.zt=(e.zt||0)+dt)>1){e.zt=0;E('zap',{e});all(.24)}
    for(const q of['lid','opn','gho'])if(e[q]>0)e[q]-=dt;if(e.lid<=0&&e.lid>-9){e.lid=-10;e.opn=4;E('brk',{e,t:'打開了'})}
    if(e.wind>0&&(e.wind-=dt)<=0){e.an=.8;E('cast',{e,n:''});hl().slice(0,2).forEach((h,i)=>{hurt(h,A*(i?1:1.6),e,1);if(!i)h.frz=1.2})}
    if(e.eatT>0&&(e.eatT-=dt)<=0){const L=live().filter(q=>q.fd===e.id);if(L.length){L.forEach(q=>q.dead=.3);e.hp=Math.min(e.mh,e.hp+e.mh*.035*L.length);e.atk*=1.12;E('brk',{e,t:'吃掉了'})}}
    if((e.cast-=dt)>0)return;e.cast=8;if(e.k2&&(e.cn=(e.cn|0)+1)%2===0)k=e.k2;const nm=M.BA[k][0];
    if(k==='clock'){e.doom=5;e.bs=e.mh*(W.bx?.035:.06);E('tell',{e,n:nm})}else if(k==='stove'){e.oven=5;e.wet=0;E('cast',{e,n:nm});all(.3)}else if(k==='dking'||k==='furn'){E('tell',{e,n:nm});all(.35);if(live().length<9)for(let i=0;i<(k==='furn'?2:3);i++){const q=W.mk(k==='furn'?'tyre':'duck',{x:e.x+30+i*18});q.mini=1;q.mh*=.8;q.hp=q.mh;if(k==='furn')q.fd=e.id}if(k==='furn')e.eatT=6}
    else if(k==='aircon'){E('cast',{e,n:nm});all(.5);const L=hl().filter(h=>HR[h.h].el!=='fire');if(L.length){const h=pick(L);h.frz=2.5;E('icy',{h})}}else if(k==='cat'){e.gho=2;e.an=.8;E('tell',{e,n:nm});const L=hl();for(const h of L.slice(-2))hurt(h,A*1.3,e,1)}
    else if(k==='gene'){e.bs=e.mh*(W.bx?.03:.05);e.zap=1;e.zt=0;E('tell',{e,n:nm})}else if(k==='press'){E('cast',{e,n:nm});const h=hl()[0];if(h){h.sh*=.5;hurt(h,A*2.4*Math.max(.3,1-e.dent*.035),e,1)}all(.3)}
    else if(k==='chest'){e.lid=3;E('tell',{e,n:nm});all(.5)}else if(k==='bull'){e.wind=1.3;E('tell',{e,n:nm})}}
  const scr=(h,T)=>{const mx=3+(h.m.xMore|0);if(W.sm.length>=mx+(T?4:0)){W.sm.sort((a,b)=>a.t-b.t)[0].t=16;return}W.sm.push({h,t:16,at:R()*.5,x:h.x+34+R()*40,z:R()});E('scr',{})};
  function skill(h){const m=h.m,k=h.k,f=front();if(!f)return false;const L=live().sort((a,b)=>a.x-b.x);let o={sk:1};const al=S.rb>=7&&S.al[h.h];E('skill',{h,n:al?M.AL[k][1][0]:HR[h.h].sk[0]});h.an=.5;
    if(al)altSk(h,L,o);else if(k==='bin'){const v=h.mx*.24;shield(h,v);h.b.taunt=6;if(m.xShare)hl().forEach(q=>q!==h&&shield(q,v*m.xShare/100));if(m.xLid){E('lid',{h});aoe(h,m.xLid,o)}}
    else if(k==='micro')aoe(h,2.6,o,L.slice(0,3+(m.xSpin|0))),L.slice(0,3+(m.xSpin|0)).forEach(e=>burn(h,e,3));
    else if(k==='medi'){const v=h.s.atk*3.4*(1+m.heal/100);low(m.xMulti?2:1).forEach(q=>{heal(h,q,v);if(m.xStim)q.b.stim=6});care();if(m.xClean){hit(h,f,m.xClean,{sk:1,el:'wat'})}if(m.xTea)hit(h,f,3.4*(1+m.heal/100)*m.xTea/100,{sk:1})}
    else if(k==='boom'){W.buff.song=6+(m.xSong|0);W.buff.songC=m.xSongC|0;W.buff.choir=m.xChoir|0;E('song',{h});aoe(h,1.1,o);if(m.xNoise)live().forEach(e=>e.diz=6)}
    else if(k==='kett'){E('pour',{h});aoe(h,1.9,o);if(m.xBoil)live().forEach(e=>burn(h,e,m.xBoil));if(m.xWarm){hl().forEach(q=>heal(h,q,q.mx*m.xWarm/100*(1+m.heal/100)));care()}}
    else if(k==='alarm'){const n=8+(m.xRing|0);for(let i=0;i<n;i++)W.q.push([i*.07,()=>hit(h,f.dead?front():f,.8,o)])}
    else if(k==='tele'){const go=()=>{const r=m.xNews?0:R()*3|0;if(r===0){const t=L.slice().sort((a,b)=>b.hp-a.hp)[0];E('news',{h,e:t});hit(h,t,7*(1+(m.xNews||0)/100),o)}else if(r===1){E('show',{h});hl().forEach(q=>q.en+=18)}else{E('snow',{h});aoe(h,2.4,o);live().forEach(e=>e.sl=.6)}};go();if(m.xRerun&&R()*100<m.xRerun)W.q.push([.5,go])}
    else if(k==='tool')scr(h);
    if(m.xSkSh)shield(h,h.mx*m.xSkSh/100);h.en+=9*en_(m);h.sk=(al?M.AL[k][1][1]:HR[h.h].sk[1])*h.s.cdr;if(m.xRefund&&R()*100<m.xRefund)h.sk=.3;return true}
  function ult(h,man){if(h.dead||h.en<100||!front())return false;const m=h.m,k=h.k,o={ul:1},b=man?1.35:1;h.en=0;h.an=.8;const al=S.rb>=7&&S.al[h.h],pi=S.rb>=4?mate(h):null;E('ult',{h,man,n:al?M.AL[k][2][0]:HR[h.h].ul[0],c:pi&&pi[1].en>=100?1:0});ct('ult');if(pi&&pi[1].en>=100){const p=pi[1];p.en=0;p.an=.8;ultFn(p,b);E('combo',{h,p,i:pi[0]});ct('combo');combo(pi[0],h,p,b)}ultFn(h,b);if(k!=='boom')W.lu=h;
    W.hs.forEach(q=>{if(q!==h&&q.m.xEncore)q.en+=q.m.xEncore});return true}
  const mate=h=>{for(let i=0;i<SY.length;i++){const y=SY[i],o=y[0]===h.k?y[1]:y[1]===h.k?y[0]:0;if(o){const p=W.hs.find(q=>q.k===o&&!q.dead);if(p&&(p.en>=100||W.hs.length<3))return[i,p]}}return null},hasMate=h=>S.rb>=4&&SY.some(y=>(y[0]===h.k||y[1]===h.k)&&W.hs.some(q=>!q.dead&&q!==h&&(q.k===y[0]||q.k===y[1])));
  const frz=(e,t)=>e.stun=Math.max(e.stun,e.boss?t*.35:t),rise=(v)=>W.hs.forEach(q=>{if(q.dead){q.dead=0;q.hp=q.mx*v;E('up',{h:q})}});
  function altSk(h,L,o){const k=h.k,f=front();
    if(k==='bin'){L.forEach(e=>{if(!e.boss)e.x=Math.min(e.x,f.x+20+e.z*20)});aoe(h,3,o);shield(h,h.mx*.06*Math.min(6,L.length))}
    else if(k==='micro'){L.forEach(e=>{burn(h,e,2);hit(h,e,.7*e.bu,{sk:1,ao:1});E('steam',{e})})}
    else if(k==='medi'){const d=hit(h,f,5*(1+h.m.heal/200),o);f.diz=4;low().forEach(q=>heal(h,q,h.s.atk*3*(1+h.m.heal/100)));care();return d}
    else if(k==='boom'){hl().filter(q=>q!==h).sort((a,b)=>b.sk-a.sk).slice(0,2).forEach(q=>{q.sk=0;E('idea',{h:q})});aoe(h,.9,o)}
    else if(k==='kett')L.slice().sort(()=>R()-.5).slice(0,4).forEach(e=>{hit(h,e,2,o);frz(e,1.5);E('ice',{e})});
    else if(k==='alarm'){const e=L.slice().sort((a,b)=>b.hp-a.hp)[0];bomb(h,e,4,11)}
    else if(k==='tele')L.forEach((e,i)=>{E('arc',{a:i?L[i-1]:{x:h.x,z:.5,k:e.k},e});hit(h,e,1.8*(1+.25*i),{sk:1,ao:1})});
    else if(k==='tool')for(let i=0;i<12;i++)W.q.push([i*.06,()=>{const l=live();if(l.length){const e=pick(l);hit(h,e,.7,o);if(!e.dead)dent(h,e,1)}}])}
  const bomb=(h,e,t,mu)=>{e.bm=t;W.q.push([t,()=>{const x=e.dead?front():e;if(x){E('boomb',{e:x});hit(h,x,mu,{sk:1})}}])};
  function combo(i,h,p,b){const A=h.s.atk>p.s.atk?h:p,u={ul:1};
    if(i===0){aoe(A,8*b,{ul:1,el:'phy'});for(let n=0;n<5;n++)scr(A,1)}else if(i===1)for(let n=0;n<3;n++)W.q.push([.25*n+.1,()=>{const e=front();if(e){steam(A,e);live().forEach(x=>dmgE(A,x,2*b,'fire','壓力鍋'))}}]);
    else if(i===2){live().forEach(e=>e.wet=6);for(let n=0;n<10;n++)W.q.push([n*.1,()=>{const l=live();if(l.length){const e=pick(l);E('news',{h:A,e,q:1});hit(A,e,3*b,{ul:1,el:'ele',re:1})}}])}else if(i===3){W.buff.song=12;hl().forEach(q=>q.en+=40)}
    else if(i===4)live().forEach(e=>{frz(e,4);e.diz=6});else if(i===5){W.buff.inv=4;hl().forEach(q=>heal(A,q,q.mx*.4))}else if(i===6)for(let n=0;n<12;n++)W.q.push([n*.08,()=>{const e=front();if(e)hit(A,e,1.8*b,{ul:1,el:'fire',cr:1})}]);
    else if(i===7){hl().forEach(q=>heal(A,q,q.mx*.6));W.buff.care=8;W.buff.careV=Math.max(W.buff.careV||0,40)}else if(i===8){for(let n=0;n<6;n++)scr(A,1);W.sm.forEach(q=>q.el=1);W.buff.rush=10}else if(i===9){hl().forEach(q=>{q.sk=0;q.b.slp=6})}
    else if(i===10){const e=front();if(e){hit(A,e,16*b,u);if(!e.dead){dent(A,e,10);burn(A,e,6)}}}else if(i===11){aoe(A,5*b,{ul:1,el:'snd'});for(let n=0;n<5;n++)scr(A,1);W.buff.rush=10}}
  function ultFn(h,b){const m=h.m,k=h.k,o={ul:1},al=S.rb>=7&&S.al[h.h];
    if(al){if(k==='bin'){const f=front();if(f){dent(h,f,40);hit(h,f,15*b,o)}}else if(k==='micro'){live().forEach(e=>burn(h,e,20));W.buff.hot=8*b}else if(k==='medi'){rise(.5);hl().forEach(q=>{heal(h,q,q.mx*.3*b);if(q!==h)q.en+=50});care()}else if(k==='boom'){const l=W.lu;if(l&&!l.dead&&W.hs.includes(l)&&l!==h){E('echo',{h});ultFn(l,b)}else aoe(h,5*b,o)}else if(k==='kett')live().forEach(e=>{hit(h,e,5*b,{ul:1,ao:1});frz(e,3);E('ice',{e})});else if(k==='alarm')live().slice(0,8).forEach(e=>bomb(h,e,2,8*b));else if(k==='tele'){rise(.8);hl().forEach(q=>{if(q.hp<q.mx*.8)q.hp=q.mx*.8});aoe(h,4*b,o)}else if(k==='tool')h.b.nail=8*b;return}
    if(k==='bin'){aoe(h,6*b,o);live().forEach(e=>{dent(h,e,5+(m.xSpill?5:0));if(m.xSpill)e.stun=Math.max(e.stun,e.boss?.6:2)})}
    else if(k==='micro'){const go=q=>live().forEach(e=>hit(h,e,6*b*q*(1+e.bu*.07),{ul:1,ao:1}));go(1);if(m.xDing)W.q.push([.55,()=>{E('ding',{h});go(m.xDing/100)}])}
    else if(k==='medi'){W.hs.forEach(q=>{if(q.dead){q.dead=0;q.hp=q.mx*.5;E('up',{h:q})}heal(h,q,h.s.atk*5*b*(1+m.heal/100))});care();if(m.xTea)aoe(h,5*b*m.xTea/100,o)}
    else if(k==='boom'){aoe(h,5*b,o);live().forEach(e=>e.stun=Math.max(e.stun,e.boss?.6:2))}
    else if(k==='kett'){live().forEach(e=>{e.wet=6;hit(h,e,2*b,{ul:1,ao:1,el:'wat'});hit(h,e,2*b,{ul:1,ao:1,el:'fire'});e.sl=.6});hl().forEach(q=>heal(h,q,q.mx*.15*(1+m.heal/100)));care();if(m.xRefill){h.sk=0;h.b.rf=8}}
    else if(k==='alarm'){live().forEach(e=>e.stun=Math.max(e.stun,e.boss?1.2:3));h.b.snz=6*b}
    else if(k==='tele')live().forEach(e=>{const w=e.wet>0;hit(h,e,5.5*b,{ul:1,ao:1});if(w)e.stun=Math.max(e.stun,e.boss?.7:2.5)});
    else if(k==='tool'){for(let i=0;i<4;i++)scr(h,1);W.buff.rush=10*b}
  }
  W.ult=i=>W.hs[i]&&W.ph==='fight'&&ult(W.hs[i],1);
  /* 貓小偷：揹著袋子跑過去，點到牠就把東西吐出來 */
  W.catHit=()=>{const c=W.cat;if(!c||c.hit)return 0;c.hit=1;ct('cat');const L=Math.max(1,S.best),g=GC(L)*40*(1+.5*tl(S,'cat'));gain_(g,0);const n=1+(R()<.3+.12*tl(S,'cat')?1:0);E('catg',{g});for(let i=0;i<n;i++)drop(roll(S,L+2,{mf:mfA()+60+40*tl(S,'cat'),lk:1}),{x:c.x,k:'cat'});if(R()<.25){S.tk++;E('tick',{e:{x:c.x}})}return 1};
  /* 路上的小事：40 秒沒選就當作 B。自動玩家亂選 */
  const rdOk=o=>{const c=o[2];return!c||!(c.c&&S.c<rdC(c.c))&&!(c.p&&S.p<rdP(c.p))&&!(c.tk&&S.tk<c.tk)},rdC=v=>Math.round(GC(Math.max(1,S.best))*v),rdP=v=>Math.round((20+S.best*2.4)*v);W.rdC=rdC;W.rdP=rdP;W.rdOk=rdOk;
  function road(){const n=M.RE.length,L=[];for(let i=0;i<n;i++)if(!S.ro_.includes(i))L.push(i);const i=pick(L);S.ro_.push(i);if(S.ro_.length>9)S.ro_.shift();W.ro={i,t:40};W.rr=null;E('road',{i});if(opt.auto)W.road(R()*2|0)}
  W.road=j=>{const q=W.ro;if(!q)return 0;const e=M.RE[q.i],o=e[3+j];if(!rdOk(o)){if(opt.auto)return W.road(1);return 0}const c=o[2]||{};if(c.c)S.c-=rdC(c.c);if(c.p)S.p-=rdP(c.p);if(c.tk)S.tk-=c.tk;
    const hp=o[3]&&W.hs.some(h=>HR[h.h].el===o[3]),w=o[4].map((x,i)=>x[0]*(hp&&!i?2.5:1));let x=R()*w.reduce((a,b)=>a+b,0),i=0;while(i<w.length-1&&(x-=w[i])>0)i++;const f=o[4][i][2],g=[];W.ro=null;W.rw=150+R()*110;ct('road');
    if(f.c){const v=rdC(f.c);S.c+=v;g.push(['c',v])}if(f.p){const v=rdP(f.p);S.p+=v;g.push(['p',v])}if(f.tk){S.tk+=f.tk;g.push(['tk',f.tk])}if(f.it)for(let n=0;n<(f.n||1);n++){const it=roll(S,Math.max(1,S.best)+1+R()*2,{mf:mfA()+f.it,lk:1}),k=drop(it,{x:330,k:''});g.push(['it',it,k])}
    if(f.bf){S.bf={n:f.bf[0],m:f.bf[1],l:f.bf[2]};g.push(['bf',f.bf[2]]);sync()}if(f.am){W.am=f.am;g.push(['am',f.am])}if(f.hp)hl().forEach(h=>h.hp=Math.min(h.hp,h.mx*f.hp));if(f.en){hl().forEach(h=>h.en=Math.min(100,h.en+f.en));g.push(['en',f.en])}
    if(f.sl){const s=R()*6|0;S.sl[s]+=f.sl;g.push(['sl',s,f.sl]);sync()}if(f.cat)W.ct=0;W.rr={i:q.i,s:o[4][i][1],g,t:9};E('roadr',{s:o[4][i][1]});return 1};W.roadGo=road;
  function next(win){if(W.bx){W.over=win?1:-1;W.ph='over';E(win?'bxw':'bxl',{});return}
    if(NT){if(!win){W.over=1;W.ph='over';E('ntl',{});return}W.nw++;ct('nt');W.en=[];W.hs.forEach(h=>{if(h.dead){h.dead=0;h.hp=h.mx*.25}else h.hp=Math.min(h.mx,h.hp+h.mx*.3)});deal();return}
    if(win){ct('stop');W.ok++;if(S.bf&&--S.bf.l<1)S.bf=null;const c=S.st;if(c+1>S.best){S.best=c+1;if(S.best>S.top)S.top=S.best;for(let i=0;i<8;i++)if(!S.hs[i]&&S.best>=HR[i].un){S.hs[i]=1;const fr=S.tm.length<slots(S);if(fr)S.tm.push(i);E('join',{h:i})}E('best',{s:S.best});
        /* 第一次到：給一張清運單；前面幾站保證有東西 */if(c%10===9){S.tk++;fork(S,(c+1)/10|0);E('area',{a:arO(S,c+1),r:(c+1)/100|0,q:quirks(S,c+1)})}if(c===2&&!S.rb)drop(roll(S,4,{r:2}),{x:330,k:''});if(c===9&&!S.rb)drop(roll(S,12,{u:UN.findIndex(u=>u[1]==='pan')}),{x:330,k:''})}
      if(c%10===9){fork(S,(c+1)/10|0);if(S.rb&&!(c+1<S.best))E('fork',{})}const canGo=S.o.push&&(!W.fail||W.ok>=W.fail);if(canGo){S.st=c+1;if(W.fail&&S.st>W.fs)W.fail=0;W.ok=0}}
    else{W.fs=S.st;W.fail=Math.min(12,(W.fail||1)*2);W.ok=0;ct('fail');E('lose',{});if(S.o.push&&S.st>0)S.st--}
    W.st=S.st;W.wv=0;W.en=[];W.sm=[];W.ph='walk';W.wt=win?.7:1.6;sync();fill();W.hs.forEach(h=>{h.nU=0;if(!win)h.en*=.5});W.buff.start=0;E('stop',{s:S.st})}
  /* 深夜加班：每波挑一張牌；每三波多一條怪癖 */
  function deal(){if(W.nw%3===0&&(W.qn||[]).length<6){const P=M.QK.map((q,i)=>i).filter(i=>!(W.qn||[]).includes(i));const q=pick(P);W.qn=[...(W.qn||[]),q];E('quirk',{i:q})}const P=M.CD.map((c,i)=>i).filter(i=>S.rb>=M.CD[i][4]&&W.cs.filter(x=>x===i).length<M.CD[i][3]);W.pk=[];while(W.pk.length<3&&P.length)W.pk.push(P.splice(R()*P.length|0,1)[0]);W.ph='pick';E('pick',{})}
  W.take=i=>{if(W.ph!=='pick'||!W.pk.includes(i))return;W.cs.push(i);W.ex=W.ex||{};add(W.ex,M.CD[i][2]);W.pk=null;sync();W.ph='walk';W.wt=.8};
  const ct=(k,n=1)=>count(S,k,n);
  W.goto=s=>{S.st=cl(s,0,S.best);W.fail=0;W.ok=0;W.st=S.st;W.wv=0;W.en=[];W.sm=[];W.ph='walk';W.wt=.5;sync();fill()};
  function step(dt){if(W.over||W.ph==='pick')return;W.t+=dt;W.rT+=dt;/* 每分鐘收成，離線收穫用 */if(W.rT>=60&&!W.sp){const a={k:W.rk/W.rT,g:W.rg/W.rT,x:W.rx/W.rT,n:W.ri/W.rT,s:S.st};S.rt=S.rt&&Math.abs(S.rt.s-a.s)<4?{k:(S.rt.k+a.k)/2,g:(S.rt.g+a.g)/2,x:(S.rt.x+a.x)/2,n:(S.rt.n+a.n)/2,s:a.s}:a;W.rT=W.rk=W.rg=W.rx=W.ri=0}
    for(const q of W.q)q[0]-=dt;const qn=W.q.filter(q=>q[0]<=0);if(qn.length){W.q=W.q.filter(q=>q[0]>0);qn.forEach(q=>q[1]())}
    for(const k in W.buff)if(k!=='careV'&&k!=='songC'&&k!=='choir')W.buff[k]-=dt;
    if(!W.sp){if(W.cat){W.cat.x+=dt*(W.cat.hit?260:95)*W.cat.d;if(W.cat.x<-40||W.cat.x>440)W.cat=null}else if((W.ct-=dt*(1+.25*tl(S,'cat'))*(rk===2?3.5:1))<0){W.ct=70+R()*50;const d=R()<.5?1:-1;W.cat={x:d>0?-30:430,d};E('cat',{})}}
    if(!W.sp){if(W.ro){if((W.ro.t-=dt)<0)W.road(1)}else if(W.rr){if((W.rr.t-=dt)<0)W.rr=null}else if(S.top>=5&&(W.rw-=dt)<0)road()}
    if(W.ph==='walk'){W.x+=dt*120;W.wt-=dt;for(const h of W.hs){if(!h.dead)h.hp=Math.min(h.mx,h.hp+h.mx*dt*.12)}if(W.wt<=0){if(W.wv===0&&!(NT&&W.nw)){fill();W.buff.start=6}W.ph='fight';W.wT=0;spawn()}return}
    W.wT+=dt;const L=live();if(!L.length){W.ph='walk';W.wv++;W.wt=1;W.hs.forEach(h=>{if(h.sh>0)h.sh*=.7});if(W.wv>4||W.sp)next(1);return}
    if(Q.mend&&(W.md=(W.md||0)+dt)>1){W.md=0;if(L.length>1)for(const e of L)if(!(e.bu>0)&&e.hp<e.mh){e.hp=Math.min(e.mh,e.hp+e.mh*(e.boss?.006:.025));if(R()<.4)E('mend',{e})}}
    if(W.bx&&(W.bx.T-=dt)<=0){next(0);return}
    const rgn=has('xRegen')?1:0,ps=W.hs.some(h=>!h.dead&&h.m.xSoak)?W.hs.find(h=>h.m.xSoak).m.xSoak:0,stk=W.hs.find(h=>!h.dead&&h.m.xStink);
    for(const h of W.hs){if(h.dead)continue;for(const k in h.b)h.b[k]-=dt;if(h.an>0)h.an-=dt;if(h.hf>0)h.hf-=dt;if(h.fvT>0&&(h.fvT-=dt)<=0)h.fv=0;const m=h.m;h.hp=Math.min(h.mx,h.hp+h.mx*(m.reg+rgn)/100*dt);if(h.frz>0){h.frz-=dt;continue}if(m.xCroi){h.cr=(h.cr||4)-dt;if(h.cr<0){h.cr=4;heal(h,h,h.mx*m.xCroi/100)}}if(m.xIdea){h.id=(h.id||8)-dt;if(h.id<0){h.id=8;const q=pick(hl());q.sk=0;E('idea',{h:q})}}
      let sp=h.s.spd*(1+(h.b.stim>0?22:0)/100+(h.b.ds>0?m.xDodgeSpd:0)/100+h.fv/100+(h.b.rf>0?.3:0))*(h.b.snz>0?2:1)*(h.b.slp>0?1.5:1)*(h.b.nail>0?3:1);if((h.at-=dt*sp)<=0)h.at=atk(h)?1:.12;
      h.en+=dt*2.6*en_(m);h.sk-=dt*(Q.dark?1.25:1)*(W.buff.song>0&&W.buff.choir>0?1.3:1);
      if(h.k==='medi'){const q=low()[0];if(m.xER&&q.hp<q.mx*.3&&!(h.er>W.t)){h.sk=0;h.er=W.t+4}if(h.sk<=0&&(q.hp<q.mx*.88||m.xClean||m.xTea||m.xStim))skill(h)}else if(h.sk<=0)skill(h);
      if(h.en>=100){h.en=100;if(S.o.ult||opt.auto){const g=live();if(h.k==='medi'?(W.hs.some(q=>q.dead)||low()[0].hp<low()[0].mx*.45):(g.length>2||g.some(e=>e.boss||e.el)||h.fu>5)&&(!hasMate(h)||mate(h)||h.fu>20)){ult(h);h.fu=0}else h.fu=(h.fu||0)+dt}}}
    for(const q of W.sm){q.t-=dt;if((q.at-=dt*(W.buff.rush>0?2:1)*(1+q.h.m.spd/300))<=0){q.at=.85;const e=front();if(e&&!q.h.dead){hit(q.h,e,.62*(1+(q.h.m.xScD||0)/100),{sm:1,el:q.h.m.xScE||q.el?'ele':'phy'});q.hop=.2;if(q.h.m.xFix){const l=low()[0];l&&heal(q.h,l,q.h.s.atk*q.h.m.xFix/100,1)}}}if(q.hop>0)q.hop-=dt;if(q.t<=0&&q.h.m.xPop)aoe(q.h,q.h.m.xPop,{sk:1})}W.sm=W.sm.filter(q=>q.t>0);
    for(const e of W.en){if(e.dead){e.dead+=dt;continue}if(e.fl>0)e.fl-=dt;if(e.bt>0){e.bt-=dt;e.bk=(e.bk||0)+dt;if(e.bk>.5){e.bk=0;const d=e.bd*e.bu*.5*(e.w==='fire'?1.4:e.r==='fire'?.65:1)*(1+e.dent*.02);dmg(e.bh,e,d,{el:'fire',o:{bu:1}});if(e.dead)continue}if(e.bt<=0)e.bu=0,e.bd=0}e.wet-=dt;e.diz-=dt;if(e.bm>0)e.bm-=dt;if(e.stun>0){e.stun-=dt;e.wind=0;continue}
      const tg0=hl();if(!tg0.length)break;const ta=tg0.find(h=>h.b.taunt>0),f=ta||tg0[0];let sl=e.sl*(ps&&e.wet>0?.75:1),t=f;const stopX=e.tr==='dive'&&!ta?tg0[tg0.length-1].x+24:f.x+(e.boss?74:38)+e.z*26+(e.rg?95+e.z*30:0);if(e.x>stopX+2){e.x-=e.sp*dt*2*sl;if(e.x>stopX+30)continue}
      if(e.tr==='dive'&&!ta)t=tg0[tg0.length-1];else if(e.rg&&!ta)t=e.tt&&!e.tt.dead?e.tt:(e.tt=pick(tg0));
      const rage=1+Math.pow(Math.max(0,W.wT-(e.boss?26:16))*.12,2),A=e.atk*rage*(e.diz>0?.8:1)*(ps&&e.wet>0?1-ps/100:1)*(stk&&!e.rg?1-stk.m.xStink/100:1);
      if((e.at-=dt*sl)<=0){e.at=e.boss?1.5:1.7;e.an=.3;E('eat',{e,h:t});hurt(t,A,e)}if(e.an>0)e.an-=dt;
      if(e.boss)bossAct(e,A,dt)}
    W.en=W.en.filter(e=>!e.dead||e.dead<.5);if(W.en.length>40)W.en.splice(0,W.en.length-40);if(!hl().length)next(0)}
  W.step=step;W.live=live;W.front=front;if(W.bx)W.bx.T=60;sync();fill();return W}
/* 收進背包：回傳 1 留下、0 拆掉 */
function take(S,it){if(it.u!==undefined){const f=!S.fu[it.u];S.fu[it.u]=Math.max(S.fu[it.u]|0,qual(it));if(f){it.n=2;S.bag.push(it);trim(S);return 1}}if(it.t!==undefined)S.fs[it.t+'_'+it.s]=1;
  let g=it.r>S.o.f;if(!g)for(const h of S.tm)if(h>=0&&!(S.eq[h][it.s]&&S.eq[h][it.s].k)&&gain(S,h,it)>.8){g=1;break}if(!g){S.p+=scrap(it);return 0}it.n=1;S.bag.push(it);trim(S);return S.bag.includes(it)?1:0}
/* 背包滿了：先拆最弱的，鎖住、傳家寶最後才動 */
function trim(S){const M=bagN(S);while(S.bag.length>M){let b=-1,v=1e99;S.bag.forEach((i,j)=>{if(i.k||i.i===T.eye)return;const q=i.r*30+i.l+(i.r>4?200:0);if(q<v){v=q;b=j}});if(b<0)break;S.p+=scrap(S.bag[b]);S.bag.splice(b,1)}}
/* 一次拆掉：rar 以下、沒鎖、沒人用得到 */
function junk(S,rar){const U=new Set(ups(S).map(q=>q[1]));let n=0,p=0;S.bag=S.bag.filter(i=>{if(i.k||i.r>rar||U.has(i))return true;n++;p+=scrap(i);return false});S.p+=p;return[n,p]}
/* ---------- 離線 ---------- */
function offline(S,now){const r=S.rt,mx=(10+2*tl(S,'offh'))*3600,t=Math.min(mx,(now-(S.tm_||now))/1000);if(!r||t<120)return null;const ef=.4+.12*tl(S,'off'),g=r.g*t*ef,x=r.x*t*ef,k=Math.floor(r.k*t*ef),n=Math.min(2500,Math.floor(r.n*t*ef)),p0=S.p,l0=S.lv,kp=[],mf=S.tm.reduce((a,h)=>h<0?a:Math.max(a,mods(S,h).mf),0);S.c+=g;S.xp+=x;while(S.xp>=lvX(S.lv)){S.xp-=lvX(S.lv);S.lv++}S.tot+=k;const tk=Math.min(6,k/220|0);S.tk+=tk;
  for(let i=0;i<n;i++){const it=roll(S,r.s+1+R()*2,{mf});if(take(S,it))kp.push(it)}count(S,'kill',k);count(S,'loot',n);count(S,'gold',g);return{t,g,x,k,n,p:S.p-p0,lv:S.lv-l0,tk,kp:kp.filter(i=>S.bag.includes(i)).sort((a,b)=>b.r-a.r)}}
/* ---------- 派遣 ---------- */
const exOut=S=>S.ex.flatMap(q=>q.h),exFit=(j,hs)=>hs.reduce((a,h)=>a+(HR[h].el===M.JB[j][2]?1:0)+(HR[h].ro===M.JB[j][3]?1:0),0);
function exGo(S,j,hs,t,now){if(S.ex.length>1||!hs.length||hs.some(h=>!S.hs[h]||S.tm.includes(h)||exOut(S).includes(h)))return 0;S.ex.push({j,h:hs.slice(0,2),t:now,l:M.JH[t]*36e5,z:t});return 1}
function exGet(S,i,now){const q=S.ex[i];if(!q||now-q.t<q.l)return null;S.ex.splice(i,1);const h=q.l/36e5,f=1+.35*exFit(q.j,q.h)+.3*(q.h.length-1),k=M.JB[q.j][4],o=[];o.p=Math.round((20+S.top*2)*h*f*(k==='p'?3:1));S.p+=o.p;if(k==='tk'){o.tk=Math.max(1,Math.round(h*.45*f));S.tk+=o.tk}if(k==='fe'){o.fe=Math.max(1,Math.round(h*.5*f*Math.pow(1+S.top/60,1.5)));S.fe+=o.fe;S.feT+=o.fe}if(k==='set')for(let n=Math.max(1,Math.round(h*.3*f));n-->0;)o.push(roll(S,S.best+2,{r:5}));if(k==='uni'&&R()<Math.min(1,h*.06*f))o.push(roll(S,S.best+2,{r:6}));if(k==='uni'&&!o.length)o.push(roll(S,S.best+2,{r:4}));o.forEach(x=>take(S,x));count(S,'send');return o}
/* 深夜加班的報酬：破紀錄才有鐵心，其他每次都有 */
function ntEnd(S,n){const o={n,p:Math.round(n*(12+S.top*1.2)),tk:n/8|0,fe:0,it:[]};for(let i=S.nb+1;i<=n;i++)o.fe+=Math.round(2+i*.8);S.fe+=o.fe;S.feT+=o.fe;if(n>S.nb)S.nb=n,o.rec=1;S.p+=o.p;S.tk+=o.tk;if(n>=5)o.it.push(roll(S,S.best+2,{r:n>=10?5:4}));if(n>=15&&R()<.35)o.it.push(roll(S,S.best+2,{r:6}));o.it.forEach(x=>take(S,x));count(S,'night');return o}
/* ---------- 清運 ---------- */
function bxWin(S,i,t){const q=D.BX[i],L=i*3+6+t*11,o=[],f=S.bx[i]<=t;if(f){S.bx[i]=t+1;const fe=Math.round(1+t*1.5+i*.3);S.fe+=fe;S.feT+=fe;o.fe=fe}const nw=q.u.filter(u=>!S.fu[u]);if(f&&nw.length&&R()<.17||R()<.05+.03*tl(S,'uni'))o.push(roll(S,L+2,{u:nw.length?pick(nw):pick(q.u)}));o.push(roll(S,L+2,{r:5}));o.push(roll(S,L+2,{r:3+(R()<.35?1:0)}));o.p=Math.round(30+L*6);S.p+=o.p;o.forEach(it=>take(S,it));count(S,'haul');return o}
/* ---------- 委託、成就 ---------- */
const DQ=[['kill',300,'打倒 300 隻'],['kill',800,'打倒 800 隻'],['stop',25,'走完 25 站'],['stop',60,'走完 60 站'],['loot',30,'撿 30 件東西'],['ult',40,'放 40 次絕招'],['boss',3,'打倒 3 隻頭目'],['haul',2,'清運 2 件大型廢棄物'],['cat',2,'抓到貓小偷 2 次'],['forge',5,'敲敲打打 5 次'],['slup',20,'補強 20 次']],DY=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const daily=S=>{const d=DY();if(!S.dq||S.dq.d!==d){const L=DQ.map((q,i)=>i),o=[];while(o.length<3){const i=L.splice(R()*L.length|0,1)[0];if(!o.some(j=>DQ[j][0]===DQ[i][0]))o.push(i)}S.dq={d,q:o,c:{},g:[]}}return S.dq};
function count(S,k,n=1){S.ct[k]=(S.ct[k]||0)+n;const d=daily(S);d.c[k]=(d.c[k]||0)+n}
const MD=[['nb',[5,10,16,24,34,50],'自願加班','深夜加班最多撐幾波'],['combo',[5,60,400,2000,8000,3e4],'默契','放過幾次合體絕招'],['send',[3,15,50,150,400,1000],'跑腿','派遣回來幾次'],['top',[10,30,60,100,160,240],'走得很遠','最遠走到第幾站'],['kill',[200,3000,3e4,2e5,1e6,5e6],'打打打','打倒幾隻'],['boss',[3,20,80,300,1000,3000],'專治大隻的','打倒幾隻頭目'],['loot',[50,500,4000,2e4,1e5,5e5],'撿破爛','撿過幾件'],['rb',[1,3,8,15,30,60],'回爐重造','回爐幾次'],['uni',[3,10,20,30,40,46],'傳家之寶','找到幾種傳家寶'],['haul',[3,15,50,150,400,1000],'清運大隊','清運幾次'],['cat',[3,15,50,150,400,1000],'貓的天敵','抓到貓小偷幾次'],['ult',[50,500,3000,15000,6e4,2e5],'大絕不用錢','放過幾次絕招'],['forge',[10,60,250,1000,4000,12000],'敲敲打打','改造幾次'],['down',[5,50,300,1500,5000,2e4],'插頭又掉了','倒下過幾次'],['perf',[1,3,8,20,40,80],'全新未拆','撿過幾件品相 90 以上的老件或更好']];
const mdv=(S,k)=>k==='top'?S.top:k==='rb'?S.rb:k==='nb'?S.nb:k==='uni'?Object.keys(S.fu).length:S.ct[k]||0,mdR=[2,5,12,30,70,150];
return{arO,aO,bs2,base,make,roll,aff,mainOf,nameOf,imgOf,baseOf,qual,scrap,sell,stat,mods,power,pwr,team,gain,ups,wear,off,best,slC,lvX,trC,trMx,rrC,upC,mkC,fgC,reroll,polish,feOf,rebirth,recipes,take,trim,junk,offline,bxWin,daily,DQ,MD,mdv,mdR,count,tl,bagN,slots,TL,taOf,HI,pw,T,quirks,areaI,segK,fork,rip,ripC,stick,stMx,stOn,exGo,exGet,exOut,exFit,ntEnd,feK}})();
