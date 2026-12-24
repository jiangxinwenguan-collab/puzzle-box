/* ===== 群島小鎮：自由經營 =====
   小鎮一直留著：買建築、搬家、拆掉重來都可以，靠鄰居關係拉高繁榮度，繁榮度決定收入。
   小鎮升級會開放新建築和新的島；沒有時間限制，也不會輸。原本一關一關的玩法在 26l，只剩每週變奏會用到。 */
(()=>{const {IB,bArt}=XK.isl,{E,T,mk,panel}=XK,ID='islandtown',O='#22162e';const G=GAMES.find(g=>g.id===ID),old=G.start;
const COST={小屋:20,麥田:24,伐木場:34,廣場:40,果園:48,市場:64,噴泉:56,磨坊:78,漁港:96,教堂:170,礦坑:150,燈塔:230};
const UNL={小屋:1,麥田:1,伐木場:1,廣場:1,市場:2,果園:2,磨坊:3,漁港:3,噴泉:4,教堂:5,燈塔:6,礦坑:7},KS=Object.keys(COST).sort((a,b)=>UNL[a]-UNL[b]);
/* 每座島：名字、外形種子、小鎮幾級開放、礦石多寡 */
const ISL=[['晨光島',11,1,3],['椰影島',29,4,4],['白沙島',57,6,3],['霧岬島',83,8,7],['珊瑚島',131,10,4],['星落島',177,12,6]];
const TT=['無人小島','小漁村','炊煙村','熱鬧聚落','港邊小鎮','花園小鎮','觀光小鎮','山海之城','燈火之城','群島商會','珊瑚首府','星光群島'];
const NEED=[0,0,40,110,220,380,600,900,1280,1750,2300,2950,3700];const need=l=>l<NEED.length?NEED[l]:3700+(l-12)*800+(l-12)*(l-12)*30;const title=l=>l<TT.length?TT[l]:`星光群島 ${l-10} 期`;
const fresh=()=>({__v:1,gold:110+Math.min(1200,prog(G).stars*2),lv:1,top:0,isles:[[]],cur:0,t:Date.now(),wish:null,wn:0,made:0});
const get=()=>{const s=FREE.of(ID);if(!s.town||!s.town.isles)s.town=fresh();return s.town};
/* 島的樣子：由種子決定，座標用 -1～1（跟畫面大小無關） */
const SHP={};const shp=i=>SHP[i]||(SHP[i]=(()=>{const [nm,sd,,rk]=ISL[i],r=rng(sd*113+41),ph=[...Array(5)].map(()=>[r()*6.28,.05+r()*.09]),rad=a=>1+ph.reduce((s,[p,k],j)=>s+Math.sin(a*(j+2)+p)*k,0)-.12,sh=(u,v)=>1-hyp(u,v)/rad(Math.atan2(v,u)),trees=[],rocks=[];
  for(let k=0;k<9+i%3;k++){const a=r()*6.28,q=r()*.75,u=Math.cos(a)*q,v=Math.sin(a)*q;for(let j=0;j<5;j++){const x=u+(r()-.5)*.25,y=v+(r()-.5)*.17;if(sh(x,y)>.12)trees.push([x,y,13+r()*7])}}
  for(let k=0;k<rk;k++){const a=r()*6.28,q=.25+r()*.5,u=Math.cos(a)*q,v=Math.sin(a)*q;if(sh(u,v)>.15)rocks.push([u,v,13+r()*6])}return{nm,sd,ph,rad,sh,trees,rocks}})());
/* 影響範圍固定用 184×236 的島來算，不同手機分數才會一樣 */
const RX=184,RY=236,dst=(a,b,k)=>hyp((a[1]-b[1])*RX,(a[2]-b[2])*RY*k);
const trLeft=(i,L)=>shp(i).trees.filter(q=>!L.some(b=>dst([0,q[0],q[1]],b,1.3)<IB[b[0]].s*1.1));
/* 一棟建築在這裡的分數；ps 是跟鄰居的加減分（自己喜歡鄰居、鄰居喜歡自己都算） */
function val(i,L,k,u,v,self){const d=IB[k],me=[k,u,v],S=shp(i);let s=d.b,ps=[];if(d.tree)s+=Math.round(trLeft(i,L).filter(q=>dst(me,[0,q[0],q[1]],1.25)<d.r).length*d.tree);if(d.rock)s+=S.rocks.filter(q=>dst(me,[0,q[0],q[1]],1.25)<d.r).length*d.rock;const own=s;let o=0,mine=0;
  L.forEach((b,j)=>{if(j===self)return;const q=dst(me,b,1.25);let w=0;const a=d.near[b[0]];if(a&&q<d.r){w+=a;mine+=a}const e=IB[b[0]].near[k];if(e&&q<IB[b[0]].r){w+=e;o+=e}if(w)ps.push([j,w])});return{v:own+mine+o,own:own+mine,ps}}
const pros=(i,L)=>Math.max(0,L.reduce((s,b,j)=>s+val(i,L,b[0],b[1],b[2],j).own,0));
const okAt=(i,L,k,u,v,self)=>{const d=IB[k],S=shp(i),s=S.sh(u,v),me=[k,u,v];if(d.shore?s<.03||s>.2:s<.1)return false;return!L.some((b,j)=>j!==self&&dst(me,b,1.35)<(IB[b[0]].s+d.s)*.92)&&!S.rocks.some(q=>k!=='礦坑'&&dst(me,[0,q[0],q[1]],1.3)<q[2]*.7+d.s*.7)};
const total=t=>t.isles.reduce((s,L,i)=>s+pros(i,L),0);
const count=(t,k)=>t.isles.reduce((s,L)=>s+L.filter(b=>b[0]===k).length,0);
const price=(t,k)=>{const n=count(t,k);const a=t.isles.reduce((s,L)=>s+L.length,0);return Math.round(COST[k]*(1+n*.18+n*n*.015)*(1+a*.025)/2)*2};
const rate=P=>14*Math.sqrt(P);/* 每分鐘金幣 */
const isleN=lv=>ISL.filter(q=>q[2]<=lv).length;
/* 居民心願 */
const WHO=['老漁夫','麵包師傅','郵差','小學老師','木匠','花店老闆','釣客','退休船長','畫家','鐘錶匠'];
const mkWish=t=>{const r=rng(t.wn*977+5),U=KS.filter(k=>UNL[k]<=t.lv),who=WHO[Math.floor(r()*WHO.length)];if(r()<.45){const k=U[Math.floor(r()*U.length)],n=count(t,k)+1+(COST[k]<60&&r()<.5?1:0);return{who,k:'own',a:k,n,g:Math.round(price(t,k)*(n-count(t,k))*.7+20)}}
  const P=U.flatMap(a=>Object.entries(IB[a].near).filter(([b,w])=>w>=3&&U.includes(b)&&b!==a).map(([b])=>[a,b]));const [a,b]=P[Math.floor(r()*P.length)]||['小屋','廣場'],now=nearN(t,a,b);return{who,k:'near',a,b,n:now+1+(r()<.4?1:0),g:Math.round(price(t,a)*.9+price(t,b)*.3+20)}};
const nearN=(t,a,b)=>t.isles.reduce((s,L)=>s+L.filter(x=>x[0]===a&&L.some(y=>y[0]===b&&dst(x,y,1.25)<IB[a].r)).length,0);
const wishN=(t,w)=>w.k==='own'?count(t,w.a):nearN(t,w.a,w.b),wishT=w=>w.k==='own'?`想看到 ${w.n} 座${w.a}`:`想要 ${w.n} 座${w.a}蓋在${w.b}旁邊`;
/* 離開的時候照樣有收入，最多算 8 小時 */
const away=t=>{const m=Math.min(480,Math.max(0,(Date.now()-t.t)/60000));return m<2?0:Math.floor(rate(total(t))*m*.5)};

function town(el,ui){const X3={},t=get();let L=t.isles[t.cur],S=shp(t.cur),pg=0,sel='',pick=-1,drag=null,gh=null,shown=0,P=0,PI=0,tr=[],acc=0,sv=0,last=null,coins=[],cn=6,ppl=[],msg=['',-9],lvT=0,born=[],won=false,cx=0;
  const cy=()=>(A.H-120)/2+44,Ry=()=>Math.min(290,(A.H-120)/2-62),Rx=184,XY=(u,v)=>[200+u*Rx,cy()+v*Ry()],UV=(x,y)=>[(x-200)/Rx,(y-cy())/Ry()];
  const save=()=>{const s=FREE.of(ID);if(s.town!==t&&s.town&&s.town.__v>t.__v)return;t.t=Date.now();s.town=t;FREE.sv()};
  const calc=()=>{PI=pros(t.cur,L);P=total(t);tr=trLeft(t.cur,L).map(q=>[...q]);t.top=Math.max(t.top,P)};
  const say=s=>{msg=[s,A.t]};const earn=g=>{t.gold+=g;t.__v+=g};
  const folk=()=>{ppl=[];const n=Math.min(9,Math.floor(L.filter(b=>b[0]==='小屋').length*.8)+(L.length>2?1:0));for(let i=0;i<n;i++)ppl.push({i:i+t.cur*3,u:0,v:0,to:null,w:R0()*2,s:0,f:1,nw:1})};const R0=Math.random;
  const go=i=>{t.cur=i;L=t.isles[i]||(t.isles[i]=[]);S=shp(i);pick=-1;gh=null;drag=null;born=[];coins=[];calc();folk();save()};
  const levelUp=()=>{if(won||P<need(t.lv+1))return;const o0=isleN(t.lv);t.lv++;const nw=KS.filter(k=>UNL[k]===t.lv),g=60+t.lv*40;earn(g);const isl=isleN(t.lv)>o0;if(isl&&!t.isles[o0])t.isles[o0]=[];save();won=true;lvT=A.t;JOY.pop(`升級：${title(t.lv)}`,'#ffd166');FX.confetti&&FX.confetti(['#ffd166','#fff','#5ad0d8']);
    A.after(1.5,()=>A.win(3,`繁榮度 ${P}・獎金 ${g} 金幣${nw.length?`・開放${nw.join('、')}`:''}${isl?`・新的島「${ISL[o0][0]}」可以上岸了`:''}`))};
  const check=()=>{calc();if(t.wish&&wishN(t,t.wish)>=t.wish.n){const w=t.wish;earn(w.g);t.wn++;t.wish=mkWish(t);JOY.pop(`${w.who}很開心！`,'#ff9ad0');PX.txt(200,110,`謝禮 +${w.g}`,'#ffe27a',24);beep(880,.2)}save();levelUp()};
  const buy=(k,x,y)=>{const [u,v]=UV(x,y);let c=price(t,k);const free=k==='小屋'&&R0()<Math.min(.5,PK(ID,'more')*.08);if(free)c=0;if(t.gold<c){say(`還差 ${c-Math.floor(t.gold)} 金幣`);beep(180,.08);return}t.gold-=c;const q=val(t.cur,L,k,u,v),b0=t.top;L.push([k,+u.toFixed(4),+v.toFixed(4)]);t.made++;born[L.length-1]=A.t;last={c};folkAdd();ui.moves(t.made);
    PX.txt(x,y-44,(q.v>=0?'繁榮 +':'繁榮 ')+q.v,q.v>=12?'#ffe27a':q.v<0?'#ff7a7a':'#fff',q.v>=12?24:19);PX.burst(x,y,'#fff6d0',14,130,2.8);beep(380+Math.min(20,Math.max(0,q.v))*30,.14);if(free)say('工坊贈屋，這間不用錢');calc();if(t.top>b0){const g=(t.top-b0)*2;earn(g);A.after(.35,()=>PX.txt(x,y-20,`開幕 +${g}`,'#ffd166',16))}if(q.v>=18)JOY.pop('絕佳地點！','#5ad0d8');check()};
  const folkAdd=()=>{const n=ppl.length;folk0=ppl;folk();ppl.forEach((p,i)=>{if(i<n)ppl[i]=folk0[i]})};let folk0=null;
  const PP=()=>Math.ceil(KS.length/5),row=()=>KS.slice(pg*5,pg*5+5),slot=i=>[72+i*64,A.H-44];
  const near=(x,y)=>{let b=-1,bd=30;L.forEach((q,i)=>{const [X,Y]=XY(q[1],q[2]),d=hyp(X-x,(Y-6-y));if(d<bd){bd=d;b=i}});return b};
  const upd=(x,y)=>{y-=34;const [u,v]=UV(x,y),k=drag.k,self=drag.mv===undefined?-1:drag.mv;const q=val(t.cur,L,k,u,v,self);let ok=okAt(t.cur,L,k,u,v,self),V=q.v;if(self>=0)V-=val(t.cur,L,L[self][0],L[self][1],L[self][2],self).v;gh={k,x,y,ok,v:V,ps:q.ps.map(([j,w])=>{const [a,b]=XY(L[j][1],L[j][2]);return[{x:a,y:b},w]})}};
  const best=ks=>{let b=null;ks.forEach(k=>{for(let i=0;i<220;i++){const a=R0()*6.28,q=IB[k].shore?.85*S.rad(a)+R0()*.1:Math.sqrt(R0())*S.rad(a)*.9,u=Math.cos(a)*q,v=Math.sin(a)*q;if(!okAt(t.cur,L,k,u,v))continue;const w=val(t.cur,L,k,u,v).v/Math.pow(price(t,k),.6);if(!b||w>b.w){const [x,y]=XY(u,v);b={w,k,x,y}}}});return b};
  const can=()=>KS.filter(k=>UNL[k]<=t.lv&&price(t,k)<=t.gold);
  const A=mk(el,ui,{update(dt){const g=rate(P)/60*dt;t.gold+=g;t.__v+=g;shown+=(P-shown)*Math.min(1,dt*6);sv+=dt;if(sv>8){sv=0;save()}
      /* 居民散步：在建築之間走來走去 */ppl.forEach(p=>{if(p.nw){const b=L[Math.floor(R0()*L.length)];if(b){p.u=b[1];p.v=b[2]+.05}p.nw=0}if(p.w>0){p.w-=dt;return}if(!p.to){const b=L[Math.floor(R0()*L.length)];if(!b)return;p.to=[b[1]+(R0()-.5)*.12,b[2]+.06+R0()*.03]}const a=(p.to[0]-p.u)*Rx,b=(p.to[1]-p.v)*Ry(),d=hyp(a,b),st=dt*17;if(d<2){p.to=null;p.w=1+R0()*4;return}p.f=a<0?-1:1;p.u+=a/d*st/Rx;p.v+=b/d*st/Ry();p.s+=dt*7});
      /* 居民送的謝禮：點泡泡收下 */cn-=dt;if(cn<0&&L.length>2&&coins.length<3&&!won){cn=9+R0()*9;const j=Math.floor(R0()*L.length);if(!coins.some(q=>q.j===j))coins.push({j,t:A.t,g:Math.max(4,Math.round(rate(P)*.22))})}
      const w=t.wish;A.tip(A.t-msg[1]<2.6?msg[0]:drag?`${drag.k}：${Object.entries(IB[drag.k].near).filter(z=>z[1]>1).map(z=>'喜歡'+z[0]).slice(0,3).join('、')||'到處都可以'}${IB[drag.k].tree?'、樹林':''}${IB[drag.k].shore?'，要蓋在海邊':''}${IB[drag.k].rock?'、岩石':''}`:pick>=0?`${L[pick][0]}：可以搬家或拆掉`:!L.length?'把下面的建築拖到島上':w?`${w.who}${wishT(w)}（${Math.min(w.n,wishN(t,w))}/${w.n}）`:'')},
    draw(c){const G8=GX8.on(),R_=Ry(),B=L.map((b,j)=>{const [x,y]=XY(b[1],b[2]),dy=(1-E.bounce(clamp((A.t-(born[j]===undefined?-9:born[j]))/.35,0,1)))*40;return drag&&drag.mv===j?null:{k:b[0],x,y,s:IB[b[0]].s,dy,old:()=>bArt(c,b[0],x,y-dy,IB[b[0]].s)}}).filter(Boolean),n0=need(t.lv),n1=need(t.lv+1);
      const pk=pick>=0&&!drag?L[pick]:null;let g2=gh&&{...gh,r:IB[gh.k].r,s:IB[gh.k].s,no:IB[gh.k].shore?'要蓋在海邊':'這裡不能蓋',old:()=>bArt(c,gh.k,gh.x,gh.y-5,IB[gh.k].s,gh.ok?1:.5)};
      const o={x:X3,sd:9000+t.cur,ph:S.ph,sf:1,cy:cy(),Rx,Ry:R_,rad:S.rad,trees:tr.map(q=>[...XY(q[0],q[1]),q[2]]),rocks:S.rocks.map(q=>[...XY(q[0],q[1]),q[2]]),B,gh:g2,sc:Math.round(shown),u:(shown-n0)/(n1-n0),st:`${t.lv} 級・${n1}`,
        extra:ppl.filter(p=>!p.nw).map(p=>{const [x,y]=XY(p.u,p.v);return[y,()=>FIG(c,x,y,25,XK.look(p.i),{pose:p.to&&p.w<=0?'walk':'idle',face:p.f,ph:p.to&&p.w<=0?Math.floor(p.s)%2:0})]}),
        inv:row().map((k,i)=>{const [x,y]=slot(i),lk=UNL[k]>t.lv,p=price(t,k);return{k,x,y:y-4,w:62,lock:lk?`${UNL[k]} 級`:0,sub:lk?'':p,poor:!lk&&p>t.gold,on:drag&&drag.k===k&&drag.mv===undefined,old:()=>bArt(c,k,x,y-2,13)}})};
      if(G8)GX8.isle(c,A,o);else plain(c,o);
      if(pk){const [x,y]=XY(pk[1],pk[2]);c.save();c.translate(x,y);c.scale(1,.8);c.lineWidth=2.4;c.strokeStyle='#fffbe0';c.setLineDash([8,6]);c.lineDashOffset=-A.t*16;c.beginPath();c.arc(0,0,IB[pk[0]].r,0,7);c.stroke();c.restore();const q=val(t.cur,L,pk[0],pk[1],pk[2],pick);q.ps.forEach(([j,w])=>{const [a,b]=XY(L[j][1],L[j][2]);T(c,(w>0?'+':'')+w,a,b-32,15,w>0?'#b0ffc4':'#ffb0a8',O)});T(c,`${pk[0]} ${q.v>=0?'+':''}${q.v}`,x,y-IB[pk[0]].s*2.3,16,'#fff',O)}
      dusk(c,B);coins.forEach(q=>{const b=L[q.j];if(!b)return;const [x,y0]=XY(b[1],b[2]),y=y0-44+Math.sin(A.t*3+q.j)*3,e=E.back(clamp((A.t-q.t)/.3,0,1));c.save();c.translate(x,y);c.scale(e,e);c.fillStyle='#fffaf0';c.strokeStyle=O;c.lineWidth=2;c.beginPath();c.arc(0,0,16,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-5,14);c.lineTo(0,23);c.lineTo(6,14);c.fill();XK.OB.draw(c,'金幣',0,0,22);c.restore()});
      /* 金幣與收入 */panel(c,10,58,150,34,'#12303c',12);XK.OB.draw(c,'金幣',28,75,24);T(c,Math.floor(t.gold),46,75,18,'#ffe27a',0,'left');T(c,`+${Math.round(rate(P))}/分`,154,76,12.5,'#d8f0f4',0,'right');const nI=isleN(t.lv);if(nI>1){panel(c,226,58,164,34,'#12303c',12);T(c,S.nm,308,75,16,'#fff');T(c,'‹',242,74,24,t.cur?'#ffe27a':'#ffffff40');T(c,'›',374,74,24,t.cur<nI-1?'#ffe27a':'#ffffff40')}
      T(c,'‹',22,A.H-46,28,pg?'#ffe9b0':'#ffffff30');T(c,'›',378,A.H-46,28,pg<PP()-1?'#ffe9b0':'#ffffff30')},
    down(x,y){if(won)return;if(y>A.H-88){if(x<40){pg=Math.max(0,pg-1);beep(480,.04);return}if(x>360){pg=Math.min(PP()-1,pg+1);beep(480,.04);return}const i=row().findIndex((k,i)=>Math.abs(slot(i)[0]-x)<32);if(i<0)return;const k=row()[i];pick=-1;if(UNL[k]>t.lv){say(`小鎮 ${UNL[k]} 級開放${k}`);beep(180,.06);return}if(price(t,k)>t.gold){say(`${k}要 ${price(t,k)} 金幣，還差 ${Math.ceil(price(t,k)-t.gold)}`);beep(180,.06);return}drag={k};beep(480,.04);return}
      if(y<96&&x>226&&isleN(t.lv)>1){if(x<308&&t.cur)go(t.cur-1);else if(x>=308&&t.cur<isleN(t.lv)-1)go(t.cur+1);beep(520,.05);return}
      const ci=coins.findIndex(q=>{const b=L[q.j];if(!b)return 0;const [X,Y]=XY(b[1],b[2]);return hyp(X-x,Y-44-y)<26});if(ci>=0){const q=coins[ci],b=L[q.j],[X,Y]=XY(b[1],b[2]);earn(q.g);coins.splice(ci,1);PX.txt(X,Y-50,'+'+q.g,'#ffe27a',20);PX.burst(X,Y-44,'#ffd166',14,150,2.8);beep(880,.12);return}
      const j=near(x,y);if(j>=0){pick=j;gh=null;drag={k:L[j][0],mv:j,wait:1,sx:x,sy:y};beep(460,.04)}else pick=-1},
    move(x,y){if(!drag)return;if(drag.wait){if(hyp(x-drag.sx,y-drag.sy)<14)return;drag.wait=0}if(y<A.H-96||drag.mv!==undefined)upd(x,y)},
    up(){const d=drag,g=gh;drag=null;gh=null;if(!d||d.wait)return;if(!g)return;if(!g.ok){beep(180,.06);say(IB[d.k].shore?`${d.k}要蓋在海邊`:'這裡不能蓋');return}if(d.mv!==undefined){const [u,v]=UV(g.x,g.y);L[d.mv][1]=+u.toFixed(4);L[d.mv][2]=+v.toFixed(4);born[d.mv]=A.t;pick=d.mv;last=null;beep(520,.1);check()}else buy(g.k,g.x,g.y)}});
  A.btn({r:()=>[120,A.H-130,160,36],label:()=>pick>=0&&L[pick]?`拆掉，退 ${Math.floor(price(t,L[pick][0])*.5)} 金幣`:'',col:'#a8505a',z:14,fn:()=>{const k=L[pick][0];t.gold+=Math.floor(price(t,k)*.5);const [x,y]=XY(L[pick][1],L[pick][2]);PX.burst(x,y,'#d8c8a8',20,150,3.4);L.splice(pick,1);born=[];coins=[];pick=-1;last=null;folk();check()},hide:()=>pick<0||!!drag});
  /* 沒有顯示卡時的簡單畫法 */
  const plain=(c,o)=>{D.rr(c,0,0,400,A.H,0,'#3a9ad0');[[1.08,'#8ae0dc'],[1,'#f2e2ac'],[.93,'#9ccf72']].forEach(([k,f])=>{c.fillStyle=f;c.beginPath();for(let i=0;i<=60;i++){const a=i/60*6.283,q=o.rad(a)*k;c.lineTo(200+Math.cos(a)*o.Rx*q,o.cy+Math.sin(a)*o.Ry*q)}c.fill()});const Q=[...o.trees.map(q=>[q[1],()=>{D.ci(c,q[0],q[1]-q[2]*.7,q[2]*.55,'#3f8c46');c.fillStyle='#7a4a24';c.fillRect(q[0]-1.5,q[1]-4,3,5)}]),...o.rocks.map(q=>[q[1],()=>XK.OB.draw(c,'石頭',q[0],q[1]-q[2]*.4,q[2]*2)]),...o.B.map(b=>[b.y,b.old]),...o.extra];if(o.gh){const g=o.gh;c.fillStyle=g.ok?'#ffffff28':'#ff4a4a22';c.beginPath();c.ellipse(g.x,g.y,g.r,g.r*.8,0,0,7);c.fill();Q.push([g.y,g.old])}Q.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
    if(o.gh){const g=o.gh;if(g.ok)g.ps.forEach(([b,w])=>T(c,(w>0?'+':'')+w,b.x,b.y-30,15,w>0?'#a0ffb8':'#ff9a9a',O));T(c,g.ok?(g.v>=0?'+':'')+g.v:g.no,g.x,g.y-60,18,g.ok?'#fff':'#ff9a9a',O)}
    panel(c,10,10,380,42,'#1c4a5a',13);D.rr(c,96,26,196,11,5,'#0006');D.rr(c,98,28,192*clamp(o.u,0,1),7,3,'#ffe27a');T(c,o.sc,54,32,20,'#fff');T(c,o.st,342,32,14,'#ffe9a0');panel(c,8,A.H-84,384,76,'#2a3a4a',14);o.inv.forEach(z=>{c.save();if(z.lock||z.poor)c.globalAlpha=.45;z.old();c.restore();T(c,z.lock||z.k,z.x,A.H-30,12,'#d8f0f4');if(!z.lock)T(c,z.sub,z.x,A.H-15,12,z.poor?'#ff9a9a':'#ffe27a')})};
  /* 跟著現在的時間：傍晚偏橘、晚上偏藍，房子會亮燈 */
  const dusk=(c,B)=>{const h=new Date().getHours()+new Date().getMinutes()/60,nt=h<5||h>=20?1:h>=18?(h-18)/2:h<6.5?(6.5-h)/1.5:0;if(nt<=0)return;const y1=A.H-90;c.save();c.beginPath();c.rect(0,54,400,y1-54);c.clip();c.globalCompositeOperation='multiply';c.globalAlpha=.42*Math.min(1,nt*1.4);c.fillStyle=nt<.55?'#ffb07a':'#5a68c0';c.fillRect(0,54,400,y1-54);c.globalCompositeOperation='lighter';c.globalAlpha=nt*.55;B.forEach(b=>{if(!'小屋教堂市場燈塔漁港'.includes(b.k))return;SP.glow(c,b.x,b.y-b.s*.3,b.s*(b.k==='燈塔'?4:2.1),'#ffb84a',.8)});c.restore()};
  const aw=away(t);if(!t.wish)t.wish=mkWish(t);if(aw>0){earn(aw)}t.t=Date.now();calc();folk();shown=P;ui.moves(t.made);if(aw>0)A.after(.6,()=>{JOY.pop('歡迎回來',"#5ad0d8");PX.txt(200,A.H*.4,`小鎮幫你賺了 ${aw}`,'#ffe27a',22)});save();A.after(.8,levelUp);
  return{destroy(){save();A.stop()},undo(){if(!last||!L.length||won)return;t.gold+=last.c;L.pop();last=null;pick=-1;folk();calc();save();beep(300,.08)},hint(){if(won)return;const b=best(can());if(!b){say('金幣不夠，先收居民的謝禮，或等一下收入');return}pg=Math.floor(KS.indexOf(b.k)/5);drag={k:b.k};upd(b.x,b.y+34);drag=null;say(`把${b.k}蓋在這裡很划算`);A.after(2.6,()=>{if(!drag)gh=null})},
    gift(){if(won)return'';const g=Math.max(20,Math.round(rate(P)*.5));earn(g);return`漂來寶箱，${g} 金幣`},_K:()=>({won}),_A:A,_every:.2,_t:t,_bot(){if(won)return;t.gold+=0;while(coins.length){earn(coins[0].g);coins.shift()}if(L.length>46&&t.cur<isleN(t.lv)-1)go(t.cur+1);const b=best(can());if(b)buy(b.k,b.x,b.y);else if(R0()<.02&&t.cur<isleN(t.lv)-1)go(t.cur+1)},_s:()=>({P,gold:t.gold|0,lv:t.lv,n:L.length,wn:t.wn})}}
G.start=(n,el,ui)=>FREE.run(ID)?town(el,ui):old(n,el,ui);
/* 大廳 */
FREE.add(ID,{desc:'在一片群島上慢慢蓋出自己的小鎮。每種建築都有喜歡和討厭的鄰居，蓋對位置繁榮度就會往上衝，收入也跟著變多。小鎮會一直留著，隨時可以搬家、拆掉重來；人不在的時候，居民也會繼續幫你賺金幣。小鎮升級會開放新建築和新的島。',
  prog:s=>s.town&&s.town.made?`${title(s.town.lv)}・繁榮 ${total(s.town)}`:'',
  stat:s=>{const t=get();return[[t.lv,'小鎮等級'],[total(t),'繁榮度'],[count2(t),'建築']]},
  main:s=>[FREE.of(ID).town&&count2(get())?'回小鎮':'開始蓋小鎮',()=>FREE.go(ID,{nm:'我的小鎮'})],
  art:(c,a,w,h)=>{const t=get();if(a==='map')return map(c,t,t.cur,w,h);if(a[0]==='i')return map(c,t,+a.slice(1),w,h);D.rr(c,0,0,w,h,10,'#2c6a7c');bArt(c,a,w/2,h*.66,w*.27)},
  html:s=>{const t=get(),P=total(t),n1=need(t.lv+1),n0=need(t.lv),aw=away(t),cN=isleN(t.lv),nx=KS.filter(k=>UNL[k]===t.lv+1);return FREE.sec(title(t.lv),`每分鐘 ${Math.round(rate(P))} 金幣`,`<div class="flbig">${FREE.cv('map',340,190)}</div><p>${t.wish?`${t.wish.who}${wishT(t.wish)}，謝禮 ${t.wish.g} 金幣。`:'島上還沒有人，先蓋幾間小屋吧。'}${aw?`<br>你不在的時候賺了 ${aw} 金幣，進去就會入帳。`:''}</p><div class="bar"><i style="width:${clamp((P-n0)/(n1-n0),0,1)*100}%"></i></div><p>繁榮度到 ${n1} 升級${nx.length?`，開放${nx.join('、')}`:''}</p>`)+
    FREE.sec('我的群島',`${cN}／${ISL.length} 座`,`<div class="flc">${ISL.map(([nm,,lv],i)=>i<cN?`<button data-f="isle:${i}"${i===t.cur?' class="on"':''}>${FREE.cv('i'+i,88,58)}<b>${nm}</b><small>${(t.isles[i]||[]).length} 棟</small></button>`:`<button disabled><b>${nm}</b><small>小鎮 ${lv} 級開放</small></button>`).join('')}</div>`)+
    FREE.sec('建築圖鑑','誰喜歡誰',KS.map(k=>`<div class="flr"${UNL[k]>t.lv?' style="opacity:.5"':''}>${FREE.cv(k,60,60)}<span><b>${k}</b><small>${likes(k)}</small></span><em>${UNL[k]>t.lv?UNL[k]+' 級開放':count(t,k)+' 座'}</em></div>`).join(''))},
  click:(k,v)=>{if(k==='isle'){const t=get();t.cur=+v;FREE.sv();FREE.go(ID,{nm:'我的小鎮'})}},
  after:()=>({t:'小鎮升級了',ob:['繼續蓋']})});
const count2=t=>t.isles.reduce((s,L)=>s+L.length,0);
const likes=k=>{const d=IB[k],a=[],b=[];Object.entries(d.near).forEach(([q,w])=>(w>1?a:w<-1?b:[]).push(q));if(d.tree)a.push('樹林');if(d.rock)a.push('岩石');return`${d.shore?'蓋在海邊。':''}喜歡${a.join('、')||'安靜'}${b.length?`；太靠近${b.join('、')}會扣分`:''}`};
const map=(c,t,i,w,h)=>{const S=shp(i),L=t.isles[i]||[],g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#48b8d8');g.addColorStop(1,'#2478ae');c.fillStyle=g;c.fillRect(0,0,w,h);const k=w/400,X=u=>w/2+u*w*.42,Y=v=>h/2+v*h*.42;[[1.1,'#9ae8e288'],[1,'#f4e4b0'],[.92,'#96cc68']].forEach(([q,f])=>{c.fillStyle=f;c.beginPath();for(let j=0;j<=60;j++){const a=j/60*6.283,e=S.rad(a)*q;c.lineTo(X(Math.cos(a)*e),Y(Math.sin(a)*e))}c.fill()});
  [...trLeft(i,L).map(q=>[q[1],()=>{D.ci(c,X(q[0]),Y(q[1])-5*k,7*k,'#3f8c46');D.ci(c,X(q[0])-1.5*k,Y(q[1])-7*k,4*k,'#5ab85a')}]),...L.map(b=>[b[2],()=>bArt(c,b[0],X(b[1]),Y(b[2]),IB[b[0]].s*k*1.15)])].sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]())};
XK.town={get,total,need};
})();
