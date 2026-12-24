/* ===== 彎道流星：比賽本體 ===== */
(()=>{const {V,M,mb,rgb,lerp,sm,wrap,ENV,TAU,T2,pill,rbtn}=RK,{HW,WL,DS,KT,RV,PN,at,pos}=RC;
const VM=33,CS=['#5ae0ff','#ffc83a','#ff6ad0'],CT=[.4,.95,1.6],CB=[.55,1.1,1.8];/* 甩尾三段：顏色、要甩多久（一般彎道約 1 秒）、加速幾秒 */
const IT=[{n:'泡泡盾',c:'#6ad8ff',d:'擋一次攻擊'},{n:'黏黏果醬',c:'#c04ad8',d:'丟在後面讓人打滑'},{n:'追蹤彗星',c:'#ff7a3a',d:'追擊前一名'},{n:'牽引繩',c:'#6adc7a',d:'把自己拉向前一名'},{n:'三連氮氣',c:'#ffd35a',d:'連續三次加速'},{n:'流星護體',c:'#ff8ad8',d:'五秒無敵又加速'}];
const itemArt=(c,k,x,y,r)=>{c.save();c.translate(x,y);c.scale(r/20,r/20);c.lineWidth=2;c.lineJoin=c.lineCap='round';c.strokeStyle='#1a1430';
  if(k===0){const g=c.createRadialGradient(-5,-6,1,0,0,15);g.addColorStop(0,'#fff');g.addColorStop(.5,'#9aeaff');g.addColorStop(1,'#3a9ad8');c.fillStyle=g;c.beginPath();c.arc(0,0,14,0,7);c.fill();c.stroke();c.strokeStyle='#ffffffcc';c.beginPath();c.arc(0,0,9,3.6,4.8);c.stroke()}
  else if(k===1){c.fillStyle='#e8c8f0';c.beginPath();c.roundRect(-9,-8,18,20,5);c.fill();c.stroke();c.fillStyle='#b03ad0';c.beginPath();c.roundRect(-7,-1,14,11,4);c.fill();c.fillStyle='#ffd35a';c.beginPath();c.roundRect(-11,-14,22,8,3);c.fill();c.stroke()}
  else if(k===2){c.fillStyle='#ffd35a';c.beginPath();c.moveTo(-15,12);c.quadraticCurveTo(-6,-2,5,-8);c.lineTo(9,-3);c.quadraticCurveTo(0,8,-15,12);c.fill();c.fillStyle='#ff6a2a';c.beginPath();c.arc(6,-5,8.5,0,7);c.fill();c.stroke();c.fillStyle='#ffd0a0';c.beginPath();c.arc(4,-8,2.6,0,7);c.fill()}
  else if(k===3){c.strokeStyle='#1a1430';c.lineWidth=7;c.beginPath();c.arc(0,2,9,.2,5.2);c.stroke();c.strokeStyle='#6adc7a';c.lineWidth=4;c.beginPath();c.arc(0,2,9,.2,5.2);c.stroke();c.fillStyle='#e8f0ff';c.strokeStyle='#1a1430';c.lineWidth=2;c.beginPath();c.moveTo(3,-14);c.lineTo(14,-7);c.lineTo(4,-1);c.closePath();c.fill();c.stroke()}
  else if(k===4){[-8,0,8].forEach((a,i)=>{c.fillStyle=['#ff9a3a','#ffd35a','#ff9a3a'][i];c.beginPath();c.moveTo(a-3,-14);c.lineTo(a+5,-14);c.lineTo(a+1,-3);c.lineTo(a+6,-3);c.lineTo(a-4,13);c.lineTo(a-1,2);c.lineTo(a-6,2);c.closePath();c.fill();c.lineWidth=1.4;c.stroke()})}
  else{c.fillStyle='#ff8ad8';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?6.5:15;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(-3,-4,2.6,0,7);c.fill()}c.restore()};
const PV=[{n:'泡泡開場',d:'起跑就有一個泡泡盾',c:'#6ad8ff',k:0},{n:'軌道達人',d:'踩流星軌加速更久',c:'#ffd35a',k:3},{n:'接力高手',d:'甩尾後再噴一次更容易',c:'#ff8ad8',k:4}];
const drift={id:'drift',wing:'sandbox',cat:'act',name:'彎道流星',color:'#ff5a7a',
 desc:'3D 甩尾賽車。車子會自動往前開，手指左右拖曳轉彎；拖得夠深就會甩尾，甩越久火花顏色越高級，放開手指就噴射。甩尾會在路上留下流星軌，下一圈踩上去會加速，對手也能搶。用集氣放氮氣、撿道具箱、跟在別人後面吸尾流。第二圈賽道會變：捷徑打開、落石、積水。跑進前三名就過關。',
 icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#2a3458"/><path d="M8 60C30 58 50 46 60 8h8v60H8z" fill="#4a5270"/><path d="M12 64C36 60 56 46 64 14" fill="none" stroke="#5ae0ff" stroke-width="3"/><path d="M20 67C44 62 62 50 68 24" fill="none" stroke="#ffc83a" stroke-width="3"/><g transform="rotate(-38 38 38)"><rect x="27" y="22" width="22" height="34" rx="7" fill="#ff4a5a" stroke="#1a1430" stroke-width="2"/><rect x="22" y="26" width="6" height="10" rx="2" fill="#1a1430"/><rect x="48" y="26" width="6" height="10" rx="2" fill="#1a1430"/><rect x="22" y="44" width="6" height="10" rx="2" fill="#1a1430"/><rect x="48" y="44" width="6" height="10" rx="2" fill="#1a1430"/><circle cx="38" cy="40" r="6" fill="#fff"/><rect x="25" y="53" width="26" height="5" rx="2" fill="#ffd35a"/></g>',
 start(n,el,ui){
  const T=RC.track(n),N=T.N,th=T.th,env=ENV[th.e],LAPS=2,TOT=N*LAPS,r=rng(n*53+7),up=k=>PK('drift',k);let asst=RK.opt('drift','as',1),mesh=null,ph='pre',kt=clamp(RK.opt('drift','kt',0),0,5),pv=clamp(RK.opt('drift','pv',0),0,2),spin=0;
  const cleared=Math.max(n,RK.opt('drift','mx',0)),spec=()=>KT[kt];
  /* 理想秒數：依彎道估算，給獎牌用 */
  let par=0;for(let i=0;i<N;i++){const k=Math.max(...[0,2,4].map(q=>Math.abs(T.K[(i+q)%N])));par+=DS/(VM*1.05*(1-Math.min(.2,k*3.2)))}par=(par*LAPS+1.2)*(n<2?1:lerp(.97,.92,Math.min(1,n/150)));
  const mk=(o)=>Object.assign({s:0,lap:0,lat:0,x:0,z:0,y:0,h:0,v:0,vy:0,air:0,da:0,dr:0,ch:0,lv:0,bt:0,bl:0,gas:0,rb:0,sl:0,slb:0,it:-1,ic:0,sh:0,sp:0,st:0,inv:0,sc:null,fin:0,ft:0,wob:0,wr:0,hop:0,tow:0,pad:-1,emo:0,prog:0,trip:0},o);
  const me=mk({me:1,nm:'你',c:'#ff4a5a'}),sk0=clamp(.14+AE(n)*.0072,0,.9),rn=n<3?5:7;/* 對手技術 0~1：越後面越會過彎 */
  const bots=RV.slice(0,rn).map((q,i)=>mk({nm:q.n,c:q.c,q,p:n<8?(i===0?3:0):q.p,sk:clamp(sk0+(i-(rn-1)/2)*-.055+(r()-.5)*.03,.02,.97),ln:(r()-.5)*7,off:0,th:r()*7,ut:0,mist:3+r()*6,mb:0}));
  const all=[me,...bots];let gridP=Math.min(all.length-1,n<3?2:5);{const o=bots.slice();o.splice(gridP,0,me);o.forEach((R,k)=>{const s=-4-k*2.6;R.s=s+N;R.lap=-1;R.lat=k%2?2.6:-2.6;place(R)})}
  function place(R){const p=pos(T,R.s,R.lat),a=at(T,R.s);R.x=p[0];R.y=p[1];R.z=p[2];R.h=a.h}
  const RL=new Float32Array(N*10).fill(-99),RO=new Uint8Array(N*10);/* 流星軌：最後畫上去的時間、是誰畫的 */
  const LV={};let t=0,cd=0,rev=0,hold=false,fg=null,st=0,deep=0,relT=-9,msgs=[],fin=0,ended=false,shake=0,cam=null,lead=1,skid=[],jams=[],mis=[],evt=0,boxT=T.box.map(()=>[0,0,0,0]),maxC=0,cntD=0,topB=0,hitN=0,rec=[],cutOpen=false,keys={},warn=0,fov=74,camYaw=0,slow=0;
  const say=(s,c='#ffffff',z=22)=>{const o=msgs.find(m=>m.s===s);if(o){o.t=1.4;return}msgs.push({s,c,z,t:1.4});if(msgs.length>3)msgs.shift()};
  const prog=R=>R.sc?R.lap*N+lerp(T.cut.a,T.cut.b,R.sc.u):R.lap*N+R.s,rank=R=>R.fin||1+all.filter(o=>o!==R&&(o.fin||prog(o)>prog(R))).length;
  /* 影子：這一關自己的最快紀錄 */
  const GK='puzzlebox.racegh';let gho=null;try{gho=(JSON.parse(localStorage.getItem(GK)||'{}')||{})['d'+n]||null}catch(e){}
  const saveGhost=()=>{try{const g=JSON.parse(localStorage.getItem(GK)||'{}')||{};g['d'+n]=rec;const k=Object.keys(g);if(k.length>24)delete g[k.find(q=>q!=='d'+n)];localStorage.setItem(GK,JSON.stringify(g))}catch(e){}};
  /* ---- 加速 ---- */
  const boost=(R,d,l,src)=>{R.bt=Math.max(R.bt,d);R.bl=Math.max(l||0,R.bt>0?R.bl:0);R.v=Math.max(R.v,VM*(R.me?1.05:1));if(R.me){fxBoost(l||0);beep([520,660,880][l||0],.16,'sawtooth',.035);beep([780,990,1320][l||0],.2,'sine',.05,.04)}};
  const fxBoost=l=>{const v=A.v;if(!v)return;const b=back(me);for(let i=0;i<14+l*8;i++)v.spawn({p:[b[0]+(Math.random()-.5),b[1]+.3,b[2]+(Math.random()-.5)],v:[(Math.random()-.5)*7-Math.sin(me.h)*8,Math.random()*4,(Math.random()-.5)*7-Math.cos(me.h)*8],c:CS[l],s:.28,l:.5,add:1,g:2,k:i%3?0:4})};
  const back=R=>[R.x-Math.sin(R.h+R.da)*2.2,R.y+.4,R.z-Math.cos(R.h+R.da)*2.2];
  const hitK=(R,why,by)=>{if(R.inv>0||R.st>0||R.fin)return false;if(R.sh){R.sh=0;R.inv=.8;if(R.me){say('泡泡盾擋住了！','#6ad8ff');beep(700,.15)}if(A.v)A.v.boom([R.x,R.y+1,R.z],'#9aeaff',16,6,.25);return false}
    R.sp=.95;R.inv=2;R.v*=.35;R.bt=0;R.dr=0;R.ch=0;R.lv=0;if(R.me){hitN++;shake=.5;say(why,'#ff8a7a');beep(150,.35,'sawtooth',.07)}if(A.v)A.v.boom([R.x,R.y+.8,R.z],['#ffd35a','#ff7a3a','#ffffff'],20,8,.3);if(by===me&&!R.me){say('打中 '+R.nm+'！','#ffd35a');me.gas=Math.min(2,me.gas+.2);me.emo=1}return true};
  const give=(R)=>{const k=rank(R),m=all.length,p=k/m,q=(R.me?Math.random():r());let i;if(k===1)i=q<.5?0:1;else if(p<.45)i=q<.25?0:q<.5?1:q<.85?2:3;else if(p<.8)i=q<.35?2:q<.65?3:q<.9?4:0;else i=q<.3?3:q<.62?4:q<.9?5:2;return i};
  const use=R=>{const k=R.it;if(k<0||R.fin||R.sp>0)return;R.it=-1;if(R.me){beep(900,.08);beep(1200,.1,'sine',.05,.06)}
    if(k===0){R.sh=1;if(R.me)say('泡泡盾張開','#6ad8ff',18)}else if(k===1){const b=R.sc?null:1;if(b)jams.push({s:R.s-2.2,l:R.lat,o:R,t:0,y:0})}
    else if(k===2){const a=all.filter(o=>o!==R&&!o.fin&&prog(o)>prog(R)).sort((a,b)=>prog(a)-prog(b))[0];if(a){mis.push({o:R,g:a,p:prog(R)+1.5,l:R.lat,t:0,h:1.2});if(R.me)say('彗星追擊 '+a.nm,'#ff9a5a',18)}else R.it=2}
    else if(k===3){const a=all.filter(o=>o!==R&&!o.fin&&prog(o)>prog(R)).sort((a,b)=>prog(a)-prog(b))[0];R.tow=1.9;R.tg=a||null;if(R.me)say(a?'抓住 '+a.nm+' 了！':'牽引加速','#6adc7a',18)}
    else if(k===4){R.trip=3;boost(R,.9,1);R.trip=2;R.trT=1.1}else{R.st=5;if(R.me)say('流星護體！','#ff8ad8',24)}};
  /* ---- 玩家：世界座標的駕駛手感 ---- */
  function drive(R,dt){const S=spec(),q=at(T,R.s);let s0=clamp(st,-1,1);const spd=clamp(R.v/VM,0,1.4);
    let vm=VM*(1+(S.sp-3)*.014+up('spd')*.012);const off=!R.sc&&Math.abs(R.lat)>HW+.4&&R.air<=0;
    if(R.st>0)vm*=1.22;if(R.bt>0)vm*=1.36;else if(R.rb>0)vm*=1.14;if(R.tow>0)vm*=1.24;if(R.slb>0)vm*=1.12;if(off&&R.st<=0&&R.bt<=0)vm*=.62;
    if(R.sp>0){R.sp-=dt;vm*=.35;s0*=.3;R.wob+=dt*13}else R.wob=0;
    const ac=R.v<vm?(R.bt>0||R.tow>0||R.st>0?46:R.v<VM*.5?19:12):-(off?34:R.v>vm*1.15?16:9);R.v+=clamp(vm-R.v,-Math.abs(ac)*dt,Math.abs(ac)*dt);
    /* 轉向：淺拖＝轉彎，深拖＝甩尾 */
    const wet=R.wr>0;const deepNow=Math.abs(s0)>.72&&R.v>15&&R.sp<=0&&R.air<=0;deep=deepNow?deep+dt:0;
    if(!R.dr&&deep>.07){R.dr=Math.sign(s0);R.ch=0;R.lv=0;cntD++;if(R.me)beep(240,.06,'square',.03)}
    /* 手指位置先經過方向盤的慣性，再變成轉向 */R.sf=(R.sf||0)+clamp(s0-(R.sf||0),-dt*6.5,dt*6.5);s0=R.sf;let yaw;if(R.dr){const k=clamp(s0*R.dr,-1,1);yaw=R.dr*lerp(.18,1.92+S.gr*.03+up('grip')*.04,(k+1)/2)*(wet?.72:1);R.v-=R.v*.035*dt*(k>.6?1.6:1);const tda=R.dr*lerp(.06,.25,(k+1)/2);R.da+=(-tda-R.da)*Math.min(1,dt*3.6);
      R.ch+=dt*(.55+.6*Math.max(0,k))*(1+(S.ga-3)*.02)*(off?.3:1);const l=R.ch>CT[2]?3:R.ch>CT[1]?2:R.ch>CT[0]?1:0;if(l>R.lv){R.lv=l;maxC=Math.max(maxC,l);beep([440,587,784][l-1],.12,'triangle',.06);const w=side(R,-R.dr);A.v&&A.v.boom(w,CS[l-1],14,5,.22,{k:4})}
      R.gas=Math.min(2,R.gas+dt*(.15+S.ga*.022+up('gas')*.02)*(1+.4*Math.max(0,k)));
      if(!off&&R.v>16&&R.air<=0&&!R.sc)lay(R)}
    else{yaw=s0*(.93+S.gr*.05+up('grip')*.04)*(wet?.55:1);R.da+=(-s0*.035-R.da)*Math.min(1,dt*4)}
    /* 沒轉彎時幫忙對準路的方向 */
    if(asst){const al=R.sc?T.cut.h:at(T,R.s+2.5).h,df=wrap(al-R.h);if(!R.dr){const f=1-sm(.04,.3,Math.abs(s0));yaw-=clamp(df*3.2,-1.15,1.15)*f+(Math.sign(df)===-Math.sign(s0)?clamp(df,-.4,.4)*(1-f):0)}}
    if(R.tow>0){R.tow-=dt;const g=R.tg;if(g&&!g.fin){if(prog(g)-prog(R)<2.2)R.tow=0}}
    R.yr=(R.yr||0)+(yaw-(R.yr||0))*Math.min(1,dt*11);R.h-=R.yr*dt*Math.min(1,.35+spd);const px=R.x,pz=R.z;R.x+=Math.sin(R.h)*R.v*dt;R.z+=Math.cos(R.h)*R.v*dt;
    /* 投影回賽道 */
    if(R.sc){const c=T.cut,dx=Math.sin(c.h),dz=Math.cos(c.h),ex=R.x-T.X[c.a],ez=R.z-T.Z[c.a];let u=(ex*dx+ez*dz)/c.d,d=ex*-dz+ez*dx;if(Math.abs(d)>4.7){const o=Math.sign(d)*4.7-d;R.x+=-dz*o;R.z+=dx*o;d+=o;R.h+=clamp(wrap(c.h-R.h),-2,2)*dt*4;R.v*=1-dt*.8}
      R.sc.u=u;R.sc.d=d;R.y=lerp(T.Y[c.a],T.Y[c.b],clamp(u,0,1))+.03;if(u>.9){R.s=c.b-(1-u)*c.d/DS*.4;proj(R,14);if(Math.abs(R.lat)<HW+1||u>1){R.sc=null;R.cutN=(R.cutN||0)+1;say('抄捷徑成功！','#ffd35a',24);boost(R,.5,1)}}else if(u<.02){R.s=c.a;R.sc=null;proj(R,14)}}
    else{const ps=R.s;proj(R,7);if(R.s-ps>N/2){R.lap--}else if(ps-R.s>N/2){R.lap++;onLap(R)}
      if(T.cut&&cutOpen&&!R.sc){const c=T.cut,ds=R.s-c.a;if(ds>-4&&ds<12){const dx=Math.sin(c.h),dz=Math.cos(c.h),ex=R.x-T.X[c.a],ez=R.z-T.Z[c.a],u=(ex*dx+ez*dz)/c.d,d=ex*-dz+ez*dx;if(u>HW/c.d*.8&&Math.abs(d)<4.6&&Math.abs(R.lat)>HW-.5){R.sc={u,d};beep(660,.1)}}}
      if(!R.sc&&Math.abs(R.lat)>WL-1){const s=Math.sign(R.lat),o=R.lat-s*(WL-1);const a=at(T,R.s);R.x+=Math.cos(a.h)*o;R.z-=Math.sin(a.h)*o;R.lat=s*(WL-1);const inn=wrap(a.h-R.h),im=Math.abs(Math.sin(inn));R.wy=(R.wy||0)+(clamp(inn*5,-2.2,2.2)-(R.wy||0))*Math.min(1,dt*14);R.h+=R.wy*dt;R.wl=.1;if(R.v>14)R.v-=R.v*Math.min(1.6,im*1.8)*dt;if(im>.25&&R.inv<=0){R.v*=1-(im<.42?.03:Math.min(.24,.03+(im-.42)*.5));shake=Math.max(shake,im*.4);beep(110,.12,'square',.05);if(R.dr&&im>.4){R.dr=0;R.ch=0;R.lv=0}R.inv=Math.max(R.inv,.25)}if(A.v&&Math.random()<.7)A.v.spawn({p:[R.x-Math.cos(a.h)*s*.9,R.y+.5,R.z+Math.sin(a.h)*s*.9],v:[(Math.random()-.5)*5,2+Math.random()*3,(Math.random()-.5)*5],c:'#ffd880',s:.12,l:.35,add:1,g:9})}
      const gy=at(T,R.s).y+(Math.abs(R.lat)>HW?-.02:0);R.vy-=26*dt;R.y+=R.vy*dt;if(R.y<=gy){if(R.vy<-7&&A.v){A.v.boom([R.x,gy+.2,R.z],'#d8c8a8',10,4,.4,{add:0,a:.5})}R.y=gy;R.vy=Math.max(0,(at(T,R.s+1).y-at(T,R.s).y)/DS*R.v*.6);R.air=0}else if(R.y>gy+.5)R.air+=dt}
    if(R.wl>0)R.wl-=dt;else R.wy=0}
  const side=(R,s)=>{const a=R.h+R.da;return[R.x-Math.sin(a)*1.26-Math.cos(a)*s*.84,R.y+.15,R.z-Math.cos(a)*1.26+Math.sin(a)*s*.84]};
  const proj=(R,w)=>{let bi=0,b=1e9;const i0=Math.round(R.s);for(let q=-w;q<=w;q++){const i=((i0+q)%N+N)%N,a=R.x-T.X[i],c=R.z-T.Z[i],d=a*a+c*c;if(d<b){b=d;bi=i}}const h=T.H[bi],a=R.x-T.X[bi],c=R.z-T.Z[bi];R.s=((bi+(a*Math.sin(h)+c*Math.cos(h))/DS)%N+N)%N;R.lat=-(a*Math.cos(h)-c*Math.sin(h))};
  const cell=l=>clamp(Math.floor((l+HW)/1.4),0,9);
  const lay=R=>{const i=Math.floor(R.s)%N,c=cell(R.lat);RL[i*10+c]=t;RO[i*10+c]=all.indexOf(R)+1};
  const rail=(R,dt)=>{if(R.sc||Math.abs(R.lat)>HW)return;const i=Math.floor(R.s)%N,c=cell(R.lat);let ok=0;for(const q of R.me?[c-1,c,c+1]:[c])if(q>=0&&q<10&&RL[i*10+q]>-9&&t-RL[i*10+q]>5)ok=1;if(ok){if(R.rb<=0&&R.me){beep(988,.08,'sine',.04);R.rn=(R.rn||0)+1;if(R.rn===1)say('踩上流星軌，加速！','#9be7ff',20)}R.rb=.35+(R.me&&pv===1?.3:0)+(R.me?up('rail')*.1:0);if(R.me)R.gas=Math.min(2,R.gas+dt*.12)}};
  const onLap=R=>{if(R.lap===1){if(!cutOpen){cutOpen=true;T.hz.forEach(h=>h.on=t);if(A.v)A.t0=t}if(R.me){say('最後一圈！','#ffd35a',30);beep(784,.12);beep(988,.12,'sine',.06,.12);beep(1318,.2,'sine',.06,.24);if(T.cut)A.after(1.4,()=>say('捷徑打開了！','#6adc7a',24));else if(T.hz.length)A.after(1.4,()=>say(T.hz[0].k?'下雨積水了，小心打滑':'小心落石！','#ffb07a',22))}}
    if(R.lap>=LAPS&&!R.fin){R.fin=++fin;R.ft=t;if(R.me)finish()}};
  const finish=()=>{const p=me.fin,md=RK.medal(me.ft,par),nb=RK.best('drift',n,me.ft);if(nb)saveGhost();slow=1;say(p===1?'冠軍！':`第 ${p} 名`,p===1?'#ffd35a':'#ffffff',44);if(p<=3){RK.setOpt('drift','mx',Math.max(n+1,RK.opt('drift','mx',0)));[523,659,784,1047].forEach((f,i)=>beep(f,.2,'triangle',.07,i*.1))}
    A.after(2.2,()=>{const x=`${RK.fmt(me.ft)}${md<4?'・'+RK.MED[md][0]+(md<3?'':''):''}${nb?'・新紀錄':''}`;if(p<=3)A.win(p===1?3:2,`第 ${p} 名・${x}`);else A.lose(`第 ${p} 名`,`${x}。跑進前三名就過關，多甩尾、踩流星軌`)})};
  /* ---- 對手：沿著賽道座標跑，技術決定過彎快慢 ---- */
  function bot(R,dt){const P=prog(R),mp=prog(me),fr=clamp(mp/TOT,0,1);
    /* 依跟玩家的距離微調技術，最後兩成路程就不再調 */
    const w=1-sm(.72,.88,fr),gap=(P-mp)*DS,ti=bots.indexOf(R),want=[38,16,4,-6,-20,-40,-60][ti]*(1-fr*.6);R.off+=((clamp((want-gap)/90,-1,1)*.3)*w-R.off)*Math.min(1,dt*1.5);
    const sk=clamp(R.sk+R.off,0,1.05);const a1=at(T,R.s+3),a2=at(T,R.s+9),kk=Math.max(Math.abs(a1.k),Math.abs(a2.k)*.9);let vm=VM*(.925+.145*sk)*(1-Math.min(.24,kk*4.6)*(1-.62*sk));
    if(R.fin)vm*=.6;const cr=Math.abs(a1.k)>.02&&R.v>18;if(cr){if(!R.dr){R.dr=-Math.sign(a1.k);R.ch=0}R.ch+=dt*(R.p===3?1.25:.85)*(.6+.5*sk);R.lv=R.ch>CT[2]?3:R.ch>CT[1]?2:R.ch>CT[0]?1:0;if(R.air<=0&&!R.sc&&R.p===3)lay(R)}else if(R.dr){if(R.lv){R.bt=Math.max(R.bt,CB[R.lv-1]*.55);R.bl=R.lv-1}R.dr=0;R.ch=0;R.lv=0}
    if(R.bt>0)vm*=1.13;if(R.rb>0)vm*=1.06;if(R.st>0)vm*=1.18;if(R.tow>0){vm*=1.16;R.tow-=dt}if(R.sp>0){R.sp-=dt;vm*=.35;R.wob+=dt*13}else R.wob=0;if(R.wr>0)vm*=.93;
    R.mist-=dt;if(R.mist<0){R.mist=5+r()*9;if(r()>sk+.1)R.mb=.8}if(R.mb>0){R.mb-=dt;vm*=.8}
    R.v+=clamp(vm-R.v,-24*dt,(R.v<VM*.5?19:14)*dt);
    if(R.sc){R.sc.u+=R.v*dt/T.cut.d;const u=R.sc.u,c=T.cut,p=T.cq(clamp(u,0,1),R.sc.d,0);R.x=p[0];R.y=p[1]+.03;R.z=p[2];R.h+=wrap(c.h-R.h)*Math.min(1,dt*8);R.da*=.9;if(u>=.95){R.sc=null;R.s=c.b;R.lat=clamp(R.sc?0:0,-4,4)}return}
    /* 走線：彎內側、閃障礙、擋路、撿箱 */
    let tl=R.ln*.45;const k3=at(T,R.s+8).k;tl+=clamp(-k3*150,-4.6,4.6);/* k>0 左彎，內側是左（負） */
    if(R.p===2){const d=P-mp;if(d>1&&d<14)tl=lerp(tl,me.lat,.85)}
    const rs=T.box.map(b=>((b-R.s)%N+N)%N);const bi=rs.findIndex(d=>d<16);if(bi>=0&&R.it<0)tl=[-4.8,-1.6,1.6,4.8][ti%4];
    if(cutOpen)T.hz.forEach(h=>{const d=((h.i-R.s)%N+N)%N;if(d<13&&Math.abs(h.l-tl)<2.6)tl=h.l+(h.l>0?-3.2:3.2)});jams.forEach(j=>{const d=((j.s-R.s)%N+N)%N;if(d<9&&Math.abs(j.l-tl)<1.8&&sk>.35)tl=j.l+(tl>j.l?2.4:-2.4)});
    for(const o of all){if(o===R)continue;const d=prog(o)-P;if(d>0&&d<4.5&&Math.abs(o.lat-R.lat)<2&&o.v<R.v+1)tl+=(R.lat>o.lat?1:-1)*3}
    tl=clamp(tl,-HW+1.1,HW-1.1);R.lw=(R.lw||0)+(clamp((tl-R.lat)*.8,-1,1)*Math.min(5.5,2+R.v*.12)-(R.lw||0))*Math.min(1,dt*3.5);R.lat+=R.lw*dt;
    const q=at(T,R.s),ds=R.v*dt/DS/Math.max(.6,1+q.k*R.lat);const ps=R.s;R.s+=ds;
    if(T.cut&&cutOpen&&R.lap>=1&&!R.fin&&ps<T.cut.a&&R.s>=T.cut.a&&(R.p===1||r()<.12)){R.sc={u:0,d:clamp(R.lat*.4,-3,3)};R.s=T.cut.a;return}
    if(R.s>=N){R.s-=N;R.lap++;onLap(R)}
    const p=pos(T,R.s,R.lat),b=at(T,R.s);R.x=p[0];R.z=p[2];R.y=p[1];const vh=b.h-Math.atan2(R.lw,Math.max(8,R.v));R.h+=wrap(vh-R.h)*Math.min(1,dt*9);const td=R.dr?-R.dr*.2:0;R.da+=(td-R.da)*Math.min(1,dt*3.2);
    R.ut-=dt;if(R.it>=0&&R.ut<0&&!R.fin&&R.sp<=0){const d=(P-mp)*DS;if(R.it===1?all.some(o=>o!==R&&P-prog(o)>1&&P-prog(o)<10):R.it===2?!(mis.some(m=>m.g===me)&&all.filter(o=>prog(o)>P).sort((a,b)=>prog(a)-prog(b))[0]===me):1)use(R)}}
  function common(R,dt){['bt','rb','slb','inv','st','wr','ic'].forEach(k=>{if(R[k]>0){R[k]-=dt;if(R[k]<0)R[k]=0}});if(R.bt<=0)R.bl=0;if(R.trip>0){R.trT-=dt;if(R.trT<=0){R.trip--;R.trT=1.1;boost(R,.9,1)}}
    if(R.fin&&R.me)return;rail(R,dt);
    /* 吸尾流 */let f=0;if(!R.sc)for(const o of all)if(o!==R&&!o.sc){const d=(prog(o)-prog(R))*DS;if(d>3&&d<15&&Math.abs(o.lat-R.lat)<1.7&&o.v>18)f=1}if(f&&R.v>20){R.sl+=dt;if(R.sl>.85){R.sl=0;R.slb=1.1;if(R.me){say('吸尾流加速','#c8e8ff',18);beep(620,.12,'sine',.05)}}}else R.sl=Math.max(0,R.sl-dt*2);
    if(R.sc)return;const i=R.s;
    T.pad.forEach((p,k)=>{let d=Math.abs(p.i-i);d=Math.min(d,N-d);if(d<1.6&&Math.abs(p.l-R.lat)<1.7&&R.pad!==k){R.pad=k;boost(R,.8,0);A.after(1.5,()=>{R.pad=-1})}});
    T.box.forEach((b,q)=>{let d=Math.abs(b-i);d=Math.min(d,N-d);if(d<.9)[-4.8,-1.6,1.6,4.8].forEach((l,k)=>{if(boxT[q][k]<=0&&Math.abs(l-R.lat)<1.35){boxT[q][k]=3.5;const p=pos(T,b,l,1);if(A.v&&near(p,60))A.v.boom(p,['#ff8ad8','#6ad8ff','#ffd35a'],14,6,.22,{k:4});if(R.it<0&&R.ic<=0){R.nx=give(R);R.ic=R.me?.9:.3;if(R.me)beep(1046,.1)}}})});
    if(R.ic<=0&&R.nx!==undefined&&R.nx!==null){R.it=R.nx;R.nx=null;R.ut=1.5+r()*3;if(R.me){beep(1318,.12);if(n<3)say(IT[R.it].n+'：'+IT[R.it].d,IT[R.it].c,17)}}
    if(cutOpen)T.hz.forEach(h=>{let d=Math.abs(h.i-i);d=Math.min(d,N-d);if(h.k===0){if(t-h.on>1.1&&d<1.1&&Math.abs(h.l-R.lat)<1.9)hitK(R,'撞到落石')}else if(d<2.4&&Math.abs(h.l-R.lat)<2.6){if(R.wr<=0&&R.me){say('積水打滑！','#9ad8ff',18)}R.wr=.7;if(A.v&&R.v>12&&near([R.x,R.y,R.z],50))for(let q=0;q<2;q++)A.v.spawn({p:[R.x,R.y+.2,R.z],v:[(Math.random()-.5)*7,3+Math.random()*3,(Math.random()-.5)*7],c:'#c8ecff',s:.2,l:.45,g:12,a:.7})}});
    for(const j of jams){if(j.o===R&&j.t<1)continue;let d=Math.abs(((j.s%N)+N)%N-i);d=Math.min(d,N-d);if(d<.8&&Math.abs(j.l-R.lat)<1.4){j.x=1;hitK(R,'踩到黏黏果醬',j.o)}}
    if(R.st>0)for(const o of all)if(o!==R&&Math.abs(prog(o)-prog(R))<1.3&&Math.abs(o.lat-R.lat)<1.9)hitK(o,'被流星撞飛',R)}
  const near=(p,d)=>cam&&Math.hypot(p[0]-cam[0],p[2]-cam[2])<d;
  /* 車跟車推擠 */
  const bump=()=>{for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++){const p=all[a],q=all[b];if(p.sc||q.sc)continue;const dx=q.x-p.x,dz=q.z-p.z,hh=at(T,p.s).h,sn=Math.sin(hh),cs=Math.cos(hh),lo=dx*sn+dz*cs,la=dz*sn-dx*cs,ol=4.1-Math.abs(lo),ow=1.96-Math.abs(la);if(ol>0&&ow>0&&Math.abs(p.y-q.y)<1.5){const sd=ow<ol*.9,o=Math.min(.12,(sd?ow:ol)*.5),g=Math.sign(sd?la:lo)||1;[[p,-1],[q,1]].forEach(([R,s])=>{const m=o*s*g;if(R.me){R.x+=sd?-cs*m:sn*m;R.z+=sd?sn*m:cs*m}else if(sd)R.lat=clamp(R.lat+m,-HW,HW);else R.s+=m/DS});if(!sd){const b=g>0?p:q,f=g>0?q:p;if(b.v>f.v)b.v+=(f.v-b.v)*.12}if((p.me||q.me)&&A.t-evt>.35){evt=A.t;beep(170,.07,'square',.04);shake=Math.max(shake,.16);if(A.v)A.v.boom([(p.x+q.x)/2,p.y+.6,(p.z+q.z)/2],'#ffe0a0',7,4,.14)}}}};
  function sim(dt){t+=dt;
    for(const R of all){if(R.me){if(R.fin){R.v=Math.max(12,R.v-9*dt);R.s+=R.v*dt/DS;if(R.s>=N)R.s-=N;R.lat*=1-dt;const p=pos(T,R.s,R.lat);R.x=p[0];R.y=p[1];R.z=p[2];R.h+=wrap(at(T,R.s).h-R.h)*Math.min(1,dt*6);R.da=Math.sin(t*2)*.3;R.dr=0}else drive(R,dt)}else bot(R,dt);common(R,dt)}
    bump();boxT.forEach(b=>b.forEach((x,k)=>{if(x>0)b[k]=x-dt}));jams.forEach(j=>j.t+=dt);jams=jams.filter(j=>!j.x&&j.t<40);
    warn=0;for(const m of mis){m.t+=dt;const tp=prog(m.g),d=tp-m.p;m.p+=Math.min(d,(VM*1.75)*dt/DS);m.l+=(m.g.lat-m.l)*Math.min(1,dt*3);if(m.g===me&&!me.fin)warn=Math.max(warn,clamp(1-d*DS/70,.15,1));if(d<.9||m.t>9){m.x=1;if(m.g===me&&(me.dr&&me.ch>.12)){say('甩尾閃過彗星！','#ffd35a',24);me.gas=Math.min(2,me.gas+.35);boost(me,.5,1);const p=[me.x,me.y+1,me.z];A.v&&A.v.boom(p,'#ff9a4a',20,9,.25)}else if(m.t<9)hitK(m.g,'被彗星打中',m.o)}}mis=mis.filter(m=>!m.x);
    const rk=rank(me);if(rk!==lead&&!me.fin&&t>2.5){if(rk<lead&&rk===1)say('衝上第一名！','#ffd35a',26);lead=rk}
    if(!me.fin&&Math.floor(t*5)!==Math.floor((t-dt)*5))rec.push(Math.round(me.x*10)/10,Math.round(me.z*10)/10,Math.round(me.h*100)/100)}
  /* ---- 放開手指：依火花噴射 ---- */
  const release=()=>{if(me.dr){if(me.lv&&(LV[me.lv]=(LV[me.lv]||0)+1)){boost(me,CB[me.lv-1]*(1+up('gas')*.04),me.lv-1);relT=t;topB++}me.dr=0;me.ch=0;me.lv=0}st=0;deep=0};
  const gasGo=()=>{if(ph!=='run'||me.fin||me.sp>0)return;if(me.gas>=1){me.gas-=1;boost(me,2.1,2);say('氮氣全開！','#ff8ad8',22)}else beep(180,.06)};
  const start=()=>{ph='cd';cd=0;RK.setOpt('drift','kt',kt);RK.setOpt('drift','pv',pv);me.c=spec().c;if(pv===0)me.sh=1;A.v&&buildMe();beep(660,.1)};
  const btnR=()=>({gas:[352,A.H-64,34],it:[352,A.H-150,29]});
  const inC=(q,b)=>Math.hypot(q.x-b[0],q.y-b[1])<b[2]+12;
  let MM={};const A=RK.open(el,ui,{
    down(q){if(ph==='pre'){preTap(q);return}if(ph==='cd'){hold=true;fg=q;return}const b=btnR();if(inC(q,b.gas)){q.b=1;gasGo();return}if(inC(q,b.it)){q.b=1;use(me);return}if(fg&&A.fingers.has(fg.id))return;fg=q;q.ox=q.x;
      if(t-relT<.42+(pv===2?.25:0)&&relT>0){boost(me,.45+(pv===2?.15:0),Math.max(0,me.bl));relT=-9;say('接力噴！','#9be7ff',20)}},
    move(q){if(q!==fg||ph!=='run')return;const d=q.x-q.ox;if(Math.abs(d)>74)q.ox=q.x-Math.sign(d)*74;st=clamp((q.x-q.ox)/70,-1,1)},
    up(q){if(ph==='cd'){hold=false;return}if(q===fg){fg=null;release()}},
    update(dt){A.q&&A.q.length&&runQ();if(ph==='pre'){spin+=dt;return}if(ph==='cd'){cd+=dt;rev=clamp(rev+(hold||keys.g?dt*.62:-dt*.75),0,1);const k=Math.floor(cd/.85);if(k!==A.ck&&k<4){A.ck=k;beep(k===3?880:440,k===3?.4:.15,'square',.05)}if(cd>=2.55){ph='run';const g=rev>.55&&rev<.82;if(g){boost(me,1.2,2);say('完美起步！','#ffd35a',30)}else if(rev>=.93){me.sp=.5;say('引擎空轉了','#ff8a7a')}else say('出發！','#ffffff',34);hold=false;if(fg)fg.ox=fg.x}hum(rev);return}
      const kb=(keys.r?1:0)-(keys.l?1:0);if(kb){keys.k=Math.min(1,(keys.k||.45)+dt*1.9);st=kb*keys.k}else if(keys.k){keys.k=0;release()}
      if(!A.man){let q=slow&&A.t<0?.4:1;for(let left=dt*q;left>1e-4;){const h=Math.min(left,1/60);sim(h);left-=h}}
      msgs.forEach(m=>m.t-=dt);msgs=msgs.filter(m=>m.t>0);shake=Math.max(0,shake-dt*1.4);emit(dt);A.v&&A.v.stepP(dt);hum()},
    draw3,hud});
  A.q=[];A.after=(d,f)=>A.q.push([A.t+d,f]);const runQ=()=>{const g=A.q.filter(z=>A.t>=z[0]);if(g.length){A.q=A.q.filter(z=>A.t<z[0]);g.forEach(z=>z[1]())}};A.win=(s,x)=>A.end(ui,true,s,x);A.lose=(a,b)=>A.end(ui,false,0,b,a);
  const hum=r=>{if(ph==='cd')RK.hum.set(60+r*150,.03);else RK.hum.set(62+me.v*3.4+(me.dr?14:0)+(me.bt>0?30:0),me.fin?0:.028)};
  const kd=e=>{const k=e.key,d=e.type==='keydown';if(k==='ArrowLeft'||k==='a')keys.l=d;else if(k==='ArrowRight'||k==='d')keys.r=d;else if(k===' '||k==='ArrowUp'){if(ph==='cd')keys.g=d;else if(d&&!e.repeat){if(ph==='pre')start();else gasGo()}}else if((k==='Shift'||k==='ArrowDown')&&d&&!e.repeat)use(me);else return;e.preventDefault()};addEventListener('keydown',kd);addEventListener('keyup',kd);
  /* ---- 3D ---- */
  function buildMe(){const v=A.v,S=spec(),k=up('spd')+up('grip')+up('gas');const o=XC.make(kt,S.c,S.c2,k>=6?3:k>=3?2:k>=1?1:0);me.m=v.up(o.b);me.g=v.up(o.g);me.H=o.H;me.w=v.up(XC.wheel(S.c2));me.dv=v.up(RC.driver('me',S.c,S.c))}
  function build(){const v=A.v,W=RC.world(T);mesh={ch:W.ch.map(c=>({r:v.up(c.r),p:v.up(c.p),i:c.i})),gm:W.gm.map(g=>({m:v.up(g.m),x:g.x,z:g.z})),wtr:W.wtr&&v.up(W.wtr),cut:T.cutM&&v.up(T.cutM)};
    bots.forEach((b,i)=>{const kk=[1,2,3,4,0,5,3][i];const o=XC.make(kk,b.c,i%2?'#ffffff':'#ffe9b0',n>=150?2:n>=40?1:0);b.m=v.up(o.b);b.g=v.up(o.g);b.H=o.H;b.w=v.up(XC.wheel(b.c));b.dv=v.up(RC.driver(b.q.t,b.c,b.q.f))});buildMe();
    const bx=mb();bx.mat(7);const e=.62;[['+',1],['-',-1]].forEach(()=>{});bx.box(0,0,0,e*2,e*2,e*2,'#8ad8ff');bx.mat(4);[-1,1].forEach(a=>[-1,1].forEach(b=>{bx.box(a*e,b*e,0,.1,.1,e*2.1,'#ffffff').box(a*e,0,b*e,.1,e*2.1,.1,'#ffffff').box(0,a*e,b*e,e*2.1,.1,.1,'#ffffff')}));mesh.box=v.up(bx);mesh.wl=v.up(XC.wheelLo());
    const qm=mb();qm.mat(4);qm.torus(0,.16,0,.2,.075,'#ffd35a','z',14,6).box(0,-.12,0,.13,.2,.13,'#ffd35a').ball(0,-.36,0,.09,.09,.09,'#ffd35a',7);mesh.qm=v.up(qm);
    const jm=mb();jm.mat(7).lathe(0,0,0,[[1.35,0],[1.2,.16],[.7,.28],[1e-3,.32]],'#a83ad0',16).ball(.7,.12,.7,.35,.18,.35,'#c05ae8',8).ball(-.8,.1,.4,.4,.18,.3,'#c05ae8',8).ball(-.2,.3,-.3,.22,.12,.2,'#e8a0ff',8);mesh.jam=v.up(jm);
    const rk=mb(),R=rng(5);for(let i=0;i<5;i++)rk.mat(5).ball((R()-.5)*1.4,.7+R()*.4,(R()-.5)*1.4,1+R()*.4,.9+R()*.3,1+R()*.3,RC.leaf?['#8a7a6a','#9a8a78','#7a6c5e'][i%3]:'#888888',7);mesh.rock=v.up(rk);
    const gt=mb();gt.mat(8);[-1,1].forEach(s=>gt.cyl(s*4.6,1.6,0,.22,3.2,'#7a4a2a','y',undefined,8));for(let i=0;i<3;i++)gt.box(0,.6+i*.8,0,9,.34,.16,i%2?'#ffffff':'#e8483a');mesh.gate=v.up(gt);
    const pd=mb();pd.mat(4);for(let k=0;k<3;k++){const z=k*1.25-1.7;pd.quad([-1.5,.05,z],[0,.05,z+1],[0,.05,z+1.55],[-1.5,.05,z+.55],['#5af0ff','#ffd35a','#ff8ad8'][k],[0,1,0]).quad([1.5,.05,z],[1.5,.05,z+.55],[0,.05,z+1.55],[0,.05,z+1],['#5af0ff','#ffd35a','#ff8ad8'][k],[0,1,0])}mesh.pad=v.up(pd);
    const pl=mb();pl.mat(3).lathe(0,.03,0,[[3,0],[1e-3,.01]],'#5a90b8',20);mesh.pud=v.up(pl)}
  const slope=R=>R.sc?0:Math.atan(at(T,R.s).sl);
  /* 底盤貼著路面；車身另外用彈簧做側傾、點頭，輪子不跟著歪 */
  const kartM=R=>M.ch(M.T(R.x,R.y,R.z),M.R([0,1,0],R.h+R.da+(R.sp>0?R.wob:0)),M.R([1,0,0],-slope(R)*Math.cos(R.da)+(R.air>.1?clamp(-R.vy*.02,-.2,.2):0)));
  const sway=(R,dt)=>{const yr=dt>0?clamp(wrap(R.h-(R.ph===undefined?R.h:R.ph))/dt,-2.5,2.5):0,ac=dt>0?clamp((R.v-(R.pv===undefined?R.v:R.pv))/dt,-30,30):0;if(dt>0){R.ph=R.h;R.pv=R.v}const k=Math.min(1,dt*5);R.ro=(R.ro||0)+(clamp(yr*.03*Math.min(1,R.v/18),-.055,.055)-(R.ro||0))*k;R.pi=(R.pi||0)+(clamp(-ac*.0016,-.03,.04)-(R.pi||0))*k;const w=R.me?(R.sf||0)*-.3+R.da*-.5:yr*.18+R.da*-.6;R.ws=(R.ws||0)+(clamp(w,-.45,.45)-(R.ws||0))*Math.min(1,dt*9)};
  function drawK(R,sh){const v=A.v,m0=kartM(R),jt=Math.sin(A.t*31+R.lat)*.0035*Math.min(1,R.v/10),m=M.ch(m0,M.T(0,jt+.02,0),M.R([0,0,1],R.ro||0),M.R([1,0,0],R.pi||0)),gl=R.st>0?.35+.25*Math.sin(A.t*20):0,o=R.st>0?{glow:gl,tint:[1+.3*Math.sin(A.t*9),1+.3*Math.sin(A.t*9+2),1+.3*Math.sin(A.t*9+4)]}:R.inv>0&&R.sp<=0&&R.hitF&&Math.sin(A.t*40)>.3&&!sh?{glow:.4}:null;v.draw(R.m,m,o);
    if(!sh){XC.seat(v,m,R.dv,R.H,o,(R.ro||0)*-1.5,(R.ws||0)*.6);R.wa=(R.wa||0)+R.v*.016/XC.WR}XC.WP.forEach(([x,z,f])=>{let w=M.ch(m0,M.T(x,XC.WR,z));if(f)w=M.mul(w,M.R([0,1,0],R.ws||0));v.draw(sh||!R.me&&cam&&Math.hypot(R.x-cam[0],R.z-cam[2])>17?mesh.wl:R.w,M.ch(w,M.R([1,0,0],R.wa||0)))});if(sh)v.draw(R.g,m)}
  const glassK=R=>{const m=M.ch(kartM(R),M.T(0,.02,0),M.R([0,0,1],R.ro||0),M.R([1,0,0],R.pi||0));A.v.draw(R.g,m,{a:.62});if(R.v>4&&!R.fin&&R.pi>.012)[-1,1].forEach(s=>{const a=R.h+R.da;A.v.dot([R.x-Math.sin(a)*2.2-Math.cos(a)*s*.5,R.y+.66,R.z-Math.cos(a)*2.2+Math.sin(a)*s*.5],.42,0,'#ff3030',.7,1)})};
  function emit(dt){const v=A.v;if(!v||!cam)return;for(const R of all){if(Math.hypot(R.x-cam[0],R.z-cam[2])>70)continue;
      if(R.dr&&R.v>12&&R.air<=0){[-1,1].forEach(s=>{const w=side(R,s);if(R.lv&&Math.random()<.85)v.spawn({p:w,v:[(Math.random()-.5)*5-Math.sin(R.h)*3,1.5+Math.random()*3.5,(Math.random()-.5)*5-Math.cos(R.h)*3],c:CS[R.lv-1],s:.1+R.lv*.035,l:.32,add:1,g:9,k:Math.random()<.4?4:0});if(Math.random()<.4)v.spawn({p:w,v:[(Math.random()-.5)*1.5,.8,(Math.random()-.5)*1.5],c:R.wr?'#c8ecff':'#ffffff',s:.35,gr:1.6,l:.55,a:.22})});if(R===me||Math.hypot(R.x-me.x,R.z-me.z)<40)[-1,1].forEach(s=>{const w=side(R,s);const q=R['sk'+s];if(q&&Math.hypot(q[0]-w[0],q[2]-w[2])<3){skid.push([q,w,A.t]);if(skid.length>260)skid.shift()}R['sk'+s]=w})}else{R['sk-1']=R.sk1=null}
      if(R.bt>0||R.tow>0||R.st>0)for(const s of[-.5,.5]){const a=R.h+R.da,b=[R.x-Math.sin(a)*2.25-Math.cos(a)*s,R.y+.34,R.z-Math.cos(a)*2.25+Math.sin(a)*s];v.spawn({p:b,v:[-Math.sin(a)*3+Math.sin(R.h)*R.v*.75,Math.random()*.7,-Math.cos(a)*3+Math.cos(R.h)*R.v*.75],c:Math.random()<.4?'#ffffff':CS[R.bl]||'#ffc83a',s:.3,gr:-1,l:.2,add:1})}
      if(!R.sc&&Math.abs(R.lat)>HW+.4&&R.v>8&&Math.random()<.6)v.spawn({p:side(R,Math.random()<.5?1:-1),v:[(Math.random()-.5)*3,2+Math.random()*2,(Math.random()-.5)*3],c:th.g,s:.25,gr:.6,l:.5,g:8,a:.8})}
    if(th.lava&&Math.random()<.5)v.spawn({p:[cam[0]+(Math.random()-.5)*50,1+Math.random()*4,cam[2]+(Math.random()-.5)*50],v:[0,2+Math.random()*2,0],c:'#ff9a3a',s:.09,l:2,add:1});
    else if(th.e==='snow')for(let i=0;i<3;i++)v.spawn({p:[cam[0]+(Math.random()-.5)*40+Math.sin(camYaw)*18,cam[1]+7,cam[2]+(Math.random()-.5)*40+Math.cos(camYaw)*18],v:[1,-4,.5],c:'#ffffff',s:.07,l:2.4,k:1,a:.85});
    else if(th.e==='dusk'&&Math.random()<.35)v.spawn({p:[cam[0]+(Math.random()-.5)*40+Math.sin(camYaw)*18,cam[1]+6,cam[2]+(Math.random()-.5)*40+Math.cos(camYaw)*18],v:[1.5,-1.6,.8],c:['#e8502a','#f09a3a'][Math.random()*2|0],s:.13,l:4,k:1})}
  function draw3(v){if(!mesh)build();const D=RQ_SHOT;let eye,look,fv=74;
    if(ph==='pre'){const a=spin*.45+2.5,f=[me.x,me.y+.9,me.z],R=6.2;eye=[f[0]+Math.sin(a)*R,f[1]+1.2,f[2]+Math.cos(a)*R];look=[f[0],f[1]-1.15,f[2]];fv=62;cam=eye;camYaw=a+Math.PI}
    else{const dt=Math.min(.05,A.t-(A.lt||A.t));if(ph==='cd'&&cd<1.4&&!A.fly){}camYaw+=wrap(me.h+me.da*.15-camYaw)*Math.min(1,dt*5);if(A.lt===undefined||A.fst){camYaw=me.h;A.fst=0}
      const fl=ph==='cd'?1-sm(0,1.7,cd):0,win=me.fin?sm(0,1.4,t-me.ft):0;const yw=camYaw+fl*2.4+win*2.6,ds=lerp(7,6.2,win)+fl*4+(me.bt>0?.9:0),hg=2.7+fl*2.2-win*1.3;fov+=((me.bt>0||me.st>0?86:74+clamp(me.v/VM-.7,0,.4)*6)-fov)*Math.min(1,dt*5);fv=lerp(fov,60,win);
      const gy=me.y;A.cy=A.cy===undefined?gy:A.cy+(gy-A.cy)*Math.min(1,dt*10);const sx=(Math.random()-.5)*shake*.7,sy=(Math.random()-.5)*shake*.7;eye=[me.x-Math.sin(yw)*ds+sx,A.cy+hg+sy,me.z-Math.cos(yw)*ds];for(const R of all)sway(R,dt);const la=7*(1-win)*(1-fl);look=[me.x+Math.sin(yw)*la,A.cy+1.15+(la?0:.1),me.z+Math.cos(yw)*la];cam=eye}
    A.lt=A.t;if(D){eye=D.eye;look=D.look;fv=D.fov||60;cam=eye}
    const fz=[me.x+Math.sin(camYaw)*(ph==='pre'?0:17),me.y,me.z+Math.cos(camYaw)*(ph==='pre'?0:17)],vis=(x,z,m)=>{const a=x-eye[0],b=z-eye[2],f=V.nrm(V.sub(look,eye));return a*f[0]+b*f[2]>-m&&a*a+b*b<(env.far+40)*(env.far+40)};
    v.shadow(fz,ph==='pre'?14:34,env,()=>{for(const c of mesh.ch){if(Math.hypot(T.X[c.i]-fz[0],T.Z[c.i]-fz[2])<85){v.draw(c.p);v.draw(c.r)}}for(const R of all)if(Math.hypot(R.x-fz[0],R.z-fz[2])<42)drawK(R,1)});
    v.begin(eye,look,fv,env,A.cr=(A.cr||0)+((ph==='run'?(me.sf||0)*.014:0)-(A.cr||0))*.08);
    for(const g of mesh.gm)if(vis(g.x,g.z,100))v.draw(g.m);if(mesh.wtr)v.draw(mesh.wtr);if(mesh.cut)v.draw(mesh.cut);
    for(const c of mesh.ch)if(vis(T.X[c.i],T.Z[c.i],62)){v.draw(c.r);v.draw(c.p)}
    const up=[0,1,0];T.pad.forEach(p=>{const a=at(T,p.i),q=pos(T,p.i,p.l,.02);v.draw(mesh.pad,M.ch(M.T(...q),M.R(up,a.h),M.R([1,0,0],-Math.atan(a.sl))),{glow:.2+.3*Math.sin(A.t*8)})});
    T.box.forEach((b,i)=>[-4.8,-1.6,1.6,4.8].forEach((l,k)=>{if(boxT[i][k]>0)return;const p=pos(T,b,l,1.15+Math.sin(A.t*2.4+k)*.13);if(!vis(p[0],p[2],3))return;const m=M.ch(M.T(...p),M.R(up,A.t*1.5+k));v.draw(mesh.qm,M.ch(M.T(...p),M.R(up,Math.atan2(eye[0]-p[0],eye[2]-p[2])),M.S(1.35)));v.late=v.late||[];v.late.push([m,k])}));
    if(T.cut){const c=T.cut,u=cutOpen?clamp((t-(A.t0||0))/1.2,0,1):0;[[0+HW/c.d*1.5,0],[1-HW/c.d*1.5,1]].forEach(([q])=>{if(u<1){const p=T.cq(q,0,-u*4);v.draw(mesh.gate,M.ch(M.T(...p),M.R(up,c.h)))}})}
    if(cutOpen)T.hz.forEach(h=>{const p=pos(T,h.i,h.l,0);if(!vis(p[0],p[2],5))return;if(h.k===0){const f=clamp((t-h.on)/1.1,0,1),y=(1-f)*(1-f)*26;v.draw(mesh.rock,M.ch(M.T(p[0],p[1]+y,p[2]),M.R([1,0,.3],(1-f)*5+h.i)));if(f<1)v.flat(p[0],p[1]+.06,p[2],2.4,2.4,0,3,'#ff5a3a',.8,.5)}else v.draw(mesh.pud,M.T(p[0],p[1],p[2]),{a:clamp((t-h.on)/1.5,0,1)*.8})});
    jams.forEach(j=>{const p=pos(T,j.s,j.l,0),s=Math.min(1,j.t*5);v.draw(mesh.jam,M.ch(M.T(...p),M.S(s)))});
    /* 自己的影子車 */
    if(gho&&ph==='run'&&!me.fin){const f=t*5-1,i=Math.floor(f),u=f-i;if(i>=0&&(i+1)*3+2<gho.length){const a=i*3,x=lerp(gho[a],gho[a+3],u),z=lerp(gho[a+1],gho[a+4],u),h=gho[a+2]+wrap(gho[a+5]-gho[a+2])*u;const R={x,z,s:me.s};if(Math.hypot(x-me.x,z-me.z)<150){let b=1e9,y=0;for(let q=0;q<N;q+=2){const e=(T.X[q]-x)**2+(T.Z[q]-z)**2;if(e<b){b=e;y=T.Y[q]}}v.late=v.late||[];v.gh=M.ch(M.T(x,y,z),M.R(up,h))}else v.gh=null}else v.gh=null}else v.gh=null;
    for(const R of all)if(R===me||vis(R.x,R.z,4))drawK(R);
    /* 地面貼花：流星軌、胎痕、車底影 */
    const i0=Math.floor(me.s);for(let d=-8;d<62;d++){const i=((i0+d)%N+N)%N;for(let c=0;c<10;c++){const w=RL[i*10+c];if(w<-9)continue;const old=t-w>5,o=RO[i*10+c],l=-HW+.7+c*1.4,a=pos(T,i,l-.42,.05),b=pos(T,i,l+.42,.05),e=pos(T,i+1,l+.42,.05),f=pos(T,i+1,l-.42,.05),pl=.55+.35*Math.sin(A.t*7-i*.5);v.q4(a,b,e,f,2,old?(o===1?'#5ae0ff':'#ffb84a'):'#ffffff',old?.34*pl+.12:.1,1);if(old){const m=pos(T,i+.5,l,.35+.2*Math.sin(A.t*4+i));if(i%3===0&&d<30)v.dot(m,.16,4,o===1?'#c8f4ff':'#ffe8b0',.8*pl,1)}}}
    skid.forEach(([a,b,k])=>{const al=.42*(1-(A.t-k)/7);if(al<=0)return;const d=V.nrm(V.sub(b,a)),s=[d[2]*.16,0,-d[0]*.16];v.q4([a[0]-s[0],a[1]-.09,a[2]-s[2]],[a[0]+s[0],a[1]-.09,a[2]+s[2]],[b[0]+s[0],b[1]-.09,b[2]+s[2]],[b[0]-s[0],b[1]-.09,b[2]-s[2]],2,'#14141c',al,0)});
    for(const R of all){v.flat(R.x,(R.sc?R.y:at(T,R.s).y)+.05,R.z,1.3,2.45,R.h+R.da,0,'#000010',.6,0);if(R.sh){v.dot([R.x,R.y+1,R.z],1.7,3,'#9aeaff',.17,1);v.dot([R.x,R.y+1,R.z],1.7,0,'#5ac8ff',.09,1)}if(R.st>0)v.dot([R.x,R.y+1,R.z],2.8,0,['#ff8ad8','#ffd35a','#6ad8ff'][Math.floor(A.t*8)%3],.5,1);if(R.lv&&R.dr)[-1,1].forEach(s=>v.dot(side(R,s),.55+R.lv*.12+Math.random()*.15,0,CS[R.lv-1],.75,1));if(R.tow>0&&R.tg)v.line([R.x,R.y+.7,R.z],[R.tg.x,R.tg.y+.7,R.tg.z],.12,'#8affa0',.9,1);
      if(R.sp>0)for(let i=0;i<3;i++){const a=A.t*7+i*2.1;v.dot([R.x+Math.cos(a)*.8,R.y+2.5,R.z+Math.sin(a)*.8],.22,4,'#ffe07a',1,1)}}
    mis.forEach(m=>{const s=((m.p%N)+N)%N,p=pos(T,s,m.l,1);v.dot(p,1.1,0,'#ff7a2a',.8,1);v.dot(p,.5,0,'#fff0c0',1,1);v.dot(p,.9,4,'#ffd880',1,1);A.v.spawn({p,v:[0,.4,0],c:Math.random()<.5?'#ff7a2a':'#ffd35a',s:.45,gr:-.8,l:.4,add:1})});
    v.flush();for(const R of all)if(R===me||vis(R.x,R.z,4))glassK(R);if(ph==='pre'){const a=me.h;v.me([me.x+Math.cos(a)*1.75+Math.sin(a)*.5,me.y,me.z-Math.sin(a)*1.75+Math.cos(a)*.5],1.72,Math.atan2(eye[0]-me.x,eye[2]-me.z),'idle',A.t*.35)}v.drawP();v.flush();(v.late||[]).forEach(([m,k])=>v.draw(mesh.box,m,{a:.5,glow:.25,tint:[[1,.8,1.2],[.8,1.1,1.2],[1.2,1.1,.7],[.9,1.2,.9]][k]}));if(v.gh)v.draw(me.m,v.gh,{a:.32,glow:.5,tint:[.8,1.2,1.6]});v.late=[]}
  /* ---- 介面 ---- */
  const mmp=(()=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,T.X[i]);x1=Math.max(x1,T.X[i]);z0=Math.min(z0,T.Z[i]);z1=Math.max(z1,T.Z[i])}const s=1/Math.max(x1-x0,z1-z0);return(x,z)=>[.5-(x-(x0+x1)/2)*s,.5-(z-(z0+z1)/2)*s]})();
  const mini=(c,x,y,w)=>{const P=(a,b)=>{const q=mmp(a,b);return[x+q[0]*w,y+q[1]*w]};c.lineJoin='round';for(const [lw,col] of[[8,'#0a1222b0'],[4.5,'#ffffffd8']]){c.lineWidth=lw;c.strokeStyle=col;c.beginPath();for(let i=0;i<N;i+=4)c.lineTo(...P(T.X[i],T.Z[i]));c.closePath();c.stroke()}if(T.cut){c.setLineDash([4,3]);c.lineWidth=2.5;c.strokeStyle=cutOpen?'#6adc7a':'#ffffff60';c.beginPath();c.moveTo(...P(T.X[T.cut.a],T.Z[T.cut.a]));c.lineTo(...P(T.X[T.cut.b],T.Z[T.cut.b]));c.stroke();c.setLineDash([])}const g=P(T.X[0],T.Z[0]);c.fillStyle='#ffd35a';c.fillRect(g[0]-4,g[1]-1.5,8,3);if(ph!=='pre')all.slice().reverse().forEach(R=>{const p=P(R.x,R.z);c.fillStyle='#0a1222';c.beginPath();c.arc(p[0],p[1],R.me?6.5:4.5,0,7);c.fill();c.fillStyle=R.me?'#ffd35a':R.c;c.beginPath();c.arc(p[0],p[1],R.me?5:3.3,0,7);c.fill()})};
  const lockd=i=>cleared<KT[i].un;
  function preTap(q){const y=A.H-292;if(inR(q.x,q.y,[14,118,172,38])){asst=asst?0:1;RK.setOpt('drift','as',asst);beep(520,.05);return}if(inR(q.x,q.y,[14,158,172,38])){RK.setOpt('rk','eco',RK.eco()?0:1);beep(520,.05);return}if(inR(q.x,q.y,[8,y-170,60,120])){kt=(kt+5)%6;swap();return}if(inR(q.x,q.y,[332,y-170,60,120])){kt=(kt+1)%6;swap();return}for(let i=0;i<3;i++)if(inR(q.x,q.y,[14+i*126,y+120,120,74])){pv=i;beep(620,.05);return}if(inR(q.x,q.y,[60,A.H-84,280,64])){if(lockd(kt)){beep(170,.1);say2='過到第 '+KT[kt].un+' 關就能開這台車';return}start()}}
  let say2='';const swap=()=>{say2='';beep(520,.05);buildMe()};
  function preHud(c){const y=A.H-292,S=spec();const g=c.createLinearGradient(0,y-60,0,A.H);g.addColorStop(0,'#0a122200');g.addColorStop(.22,'#0a1222d8');g.addColorStop(1,'#0a1222f4');c.fillStyle=g;c.fillRect(0,y-60,400,A.H-y+60);
    pill(c,14,14,172,58);T2(c,th.n,100,34,18);T2(c,`${T.L|0} 公尺・${LAPS} 圈`,100,56,13,'#b8c8e0');c.save();c.fillStyle='#0a1222a0';c.beginPath();c.roundRect(286,14,100,100,16);c.fill();mini(c,298,26,76);c.restore();
    RK.tog(c,14,120,172,'轉向輔助',asst);RK.tog(c,14,160,172,'省電畫質',RK.eco());const b=RK.best('drift',n);if(b){pill(c,14,80,172,30);T2(c,'最快 '+RK.fmt(b)+(RK.medal(b,par)<4?'・'+RK.MED[RK.medal(b,par)][0]:''),100,96,14,RK.medal(b,par)<4?RK.MED[RK.medal(b,par)][1]:'#ffffff')}
    [[38,-1],[362,1]].forEach(([x,s])=>{c.fillStyle='#0a1222b0';c.beginPath();c.arc(x,y-110,24,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=4;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-s*4,y-119);c.lineTo(x+s*5,y-110);c.lineTo(x-s*4,y-101);c.stroke()});
    T2(c,S.n,200,y+2,24);T2(c,lockd(kt)?`過到第 ${S.un} 關解鎖`:S.d,200,y+28,14,lockd(kt)?'#ff9a8a':'#b8c8e0');[['極速',S.sp],['抓地',S.gr],['集氣',S.ga]].forEach(([k,x],i)=>{const X=20+i*126;T2(c,k,X,y+56,13,'#b8c8e0',null,'left');for(let j=0;j<5;j++){c.fillStyle=j<x?S.c:'#ffffff22';c.beginPath();c.roundRect(X+32+j*15,y+51,12,10,3);c.fill()}});
    T2(c,'帶一個專長',20,y+94,14,'#ffffff',null,'left');PV.forEach((p,i)=>{const X=14+i*126,Y=y+112;c.fillStyle=pv===i?'#2a3c64':'#172640';c.beginPath();c.roundRect(X,Y,120,76,14);c.fill();c.lineWidth=pv===i?3:1;c.strokeStyle=pv===i?p.c:'#ffffff20';c.stroke();itemArt(c,p.k,X+22,Y+21,13);T2(c,p.n,X+40,Y+21,14,'#ffffff',null,'left');XK.para(c,p.d,X+10,Y+45,104,11.5,'#b8c8e0',16)});
    const ok=!lockd(kt);c.fillStyle=ok?'#ffc93c':'#4a5670';c.beginPath();c.roundRect(60,A.H-80,280,56,18);c.fill();T2(c,say2||'出發',200,A.H-51,say2?15:22,ok?'#2a1a08':'#d0d8e8',null)}
  function hud(c){if(ph==='pre'){preHud(c);return}const H=A.H,rk=rank(me);
    if((me.bt>0||me.st>0)&&!me.fin){c.save();c.globalAlpha=.5;c.strokeStyle='#ffffff';for(let i=0;i<16;i++){const a=i/16*TAU+Math.random()*.3,q=210+Math.random()*60;c.lineWidth=1+Math.random()*2;c.beginPath();c.moveTo(200+Math.cos(a)*q,H*.48+Math.sin(a)*q*1.5);c.lineTo(200+Math.cos(a)*(q+90),H*.48+Math.sin(a)*(q+90)*1.5);c.stroke()}c.restore()}
    if(warn&&!me.fin){const p=.35+.35*Math.sin(A.t*18);const g=c.createLinearGradient(0,H,0,H-150);g.addColorStop(0,`rgba(255,70,40,${p*warn})`);g.addColorStop(1,'rgba(255,70,40,0)');c.fillStyle=g;c.fillRect(0,H-150,400,150);T2(c,'後方彗星！甩尾閃開',200,H-196,19,'#ffd0a0')}
    /* 名次、圈數、時間 */
    if(!me.fin){const col=rk===1?'#ffd35a':rk<=3?'#9be7ff':'#ffffff';T2(c,String(rk),44,52,62,col,'#0a1222');T2(c,'／'+all.length,72,66,17,'#ffffff','#0a1222','left');pill(c,14,92,104,46);T2(c,`第 ${clamp(me.lap+1,1,LAPS)}／${LAPS} 圈`,66,105,14);T2(c,RK.fmt(Math.max(0,t)),66,124,15,'#ffe9b0')}
    c.fillStyle='#0a122290';c.beginPath();c.roundRect(290,12,98,98,16);c.fill();mini(c,302,24,74);
    /* 前三名小表 */
    if(ph==='run'&&!me.fin){const L=all.slice().sort((a,b)=>(a.fin||99)-(b.fin||99)||prog(b)-prog(a)).slice(0,3);L.forEach((R,i)=>{const y=126+i*22;c.fillStyle=R.me?'#ffc93cdd':'#0a122290';c.beginPath();c.roundRect(304,y,84,19,9);c.fill();c.fillStyle=R.c;c.beginPath();c.arc(315,y+9.5,5,0,7);c.fill();T2(c,`${i+1} ${R.nm}`,325,y+10,12,R.me?'#2a1a08':'#ffffff',null,'left')})}
    if(ph==='cd'){const k=3-Math.floor(cd/.85),u=(cd/.85)%1;c.save();c.translate(200,H*.3);c.scale(1.5-u*.5,1.5-u*.5);T2(c,String(Math.max(1,k)),0,0,84,'#ffffff','#0a1222');c.restore();/* 轉速表 */
      const cx=200,cy=H-120,R=74;c.fillStyle='#0a1222d0';c.beginPath();c.arc(cx,cy,R+12,0,7);c.fill();const an=q=>Math.PI*(.8+1.4*q);[[0,.55,'#5a6a88'],[.55,.82,'#5ae07a'],[.82,.93,'#ffc83a'],[.93,1,'#ff5a4a']].forEach(([a,b,k2])=>{c.lineWidth=13;c.lineCap='butt';c.strokeStyle=k2;c.beginPath();c.arc(cx,cy,R-4,an(a),an(b));c.stroke()});for(let i=0;i<=10;i++){const a=an(i/10);c.lineWidth=2;c.strokeStyle='#ffffff90';c.beginPath();c.moveTo(cx+Math.cos(a)*(R-14),cy+Math.sin(a)*(R-14));c.lineTo(cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-20));c.stroke()}const a=an(rev+Math.sin(A.t*60)*.008*rev);c.lineWidth=5;c.lineCap='round';c.strokeStyle='#ff6a5a';c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*(R-12),cy+Math.sin(a)*(R-12));c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(cx,cy,8,0,7);c.fill();T2(c,'按住催油，停在綠色',cx,cy+44,14);return}
    if(me.fin){msgs.forEach((m,i)=>T2(c,m.s,200,H*.26+i*40,m.z,m.c));return}
    /* 甩尾集氣條 */
    if(me.dr){const p=clamp(me.ch/CT[2],0,1),x=110,y=H*.66,w=180;pill(c,x-6,y-6,w+12,24,'#0a1222b8');CT.forEach((q,i)=>{const a=i?CT[i-1]/CT[2]:0,b=q/CT[2];c.fillStyle='#ffffff1c';c.fillRect(x+w*a+1,y,w*(b-a)-2,12);if(p>a){c.fillStyle=CS[i];c.fillRect(x+w*a+1,y,w*(Math.min(p,b)-a)-1,12)}});if(me.lv)T2(c,['小噴','大噴','流星噴'][me.lv-1]+'・放開',200,y-20,16,CS[me.lv-1])}
    /* 手指轉向提示 */
    if(fg&&fg.ox!==undefined){const y=clamp(fg.y,H*.6,H-40),x=clamp(fg.ox,80,320);c.save();c.globalAlpha=.55;c.lineWidth=14;c.lineCap='round';c.strokeStyle='#0a1222';c.beginPath();c.moveTo(x-70,y);c.lineTo(x+70,y);c.stroke();c.lineWidth=8;c.strokeStyle='#ffffff50';c.stroke();[-1,1].forEach(s=>{c.strokeStyle=me.dr===s?CS[Math.max(0,me.lv-1)]:'#ffc83a90';c.beginPath();c.moveTo(x+s*50,y);c.lineTo(x+s*70,y);c.stroke()});c.globalAlpha=.9;c.fillStyle=me.dr?CS[Math.max(0,me.lv-1)]:'#ffffff';c.beginPath();c.arc(x+st*70,y,14,0,7);c.fill();c.restore()}
    const b=btnR();rbtn(c,...b.gas,me.gas>=1?'#ff5ab0':'#5a6480',me.gas>=1,me.gas>=1?1:me.gas,(c,x,y,r)=>{itemArt(c,4,x,y-3,r*.62);if(me.gas>=1)T2(c,'×'+Math.floor(me.gas),x+r*.62,y+r*.62,15)});rbtn(c,...b.it,me.it>=0?IT[me.it].c:'#3a4664',me.it>=0,undefined,(c,x,y,r)=>{if(me.ic>0&&me.nx!=null)itemArt(c,Math.floor(A.t*14)%6,x,y,r*.7);else if(me.it>=0)itemArt(c,me.it,x,y,r*.74);else T2(c,'道具',x,y,13,'#c0cce0',null)});
    /* 時速 */pill(c,14,H-60,88,40,'#0a1222b0');T2(c,String(Math.round(me.v*5.4)),52,H-39,23,me.bt>0?CS[me.bl]:'#ffffff',null);T2(c,'km',88,H-36,11,'#a8b8d0',null);
    msgs.forEach((m,i)=>{const u=clamp((1.4-m.t)*7,0,1);c.save();c.globalAlpha=clamp(m.t*3,0,1);c.translate(200,Math.max(H*.24,222)+i*32);c.scale(.6+.4*u+Math.sin(u*Math.PI)*.2,.6+.4*u+Math.sin(u*Math.PI)*.2);T2(c,m.s,0,0,m.z,m.c);c.restore()});
    if(n<3&&t<14&&!topB){const y=H*.78;T2(c,cntD?'放開手指就會噴射！':'手指往旁邊拖深一點，就會甩尾',200,H*.72,17,'#ffe9b0')}}
  /* ---- 自動試玩：會看路甩尾，skill 0~1 ---- */
  const auto=(q=.7)=>{if(ph!=='run'||me.fin){st=0;return}const L=me.sc?null:at(T,me.s+5+me.v*.1),tl=clamp(-(L?L.k:0)*120,-4,4),p=me.sc?T.cq(Math.min(1,me.sc.u+14/T.cut.d),0):pos(T,me.s+5.5+me.v*.12,tl),want=Math.atan2(p[0]-me.x,p[2]-me.z),e=-wrap(want-me.h);let tgt=clamp(e*3.4,-1,1);const kf=me.sc?0:Math.max(...[4,8,12].map(d=>Math.abs(at(T,me.s+d).k)));
    const a8=me.sc?{k:0}:at(T,me.s+5);
    if(me.dr){const k=clamp(.05+e*me.dr*4,-1,1);if((e*me.dr<-.16)||(kf<.014&&e*me.dr<.1)){release();return}st=me.dr*k}else{if(Math.abs(a8.k)>.024&&q>.35&&-Math.sign(a8.k)*tgt>.05)st=-Math.sign(a8.k);else st=clamp(tgt,-.68,.68)}
    if(me.gas>=1&&kf<.014&&q>.3)gasGo();if(me.it>=0&&A.t%3<.02)use(me)};
  const RQ_SHOT=null;
  return{destroy(){removeEventListener('keydown',kd);removeEventListener('keyup',kd);A.stop()},gift(){if(ph!=='run'||me.fin)return'';me.gas=Math.min(2,me.gas+1);return'氮氣加滿一格'},giftAt:[14,24],_every:.05,
    _bot(){if(ph==='pre')start();auto(.7)},_A:A,
    /* 無畫面快轉整場，回傳名次與時間 */
    _sim(q=.7,o={}){if(ph==='pre'){ph='run';me.sh=0}else ph='run';const nv=A.v;A.v=null;let k=0;while(!me.fin&&k<60*220){auto(q);sim(1/60);A.t+=1/60;runQ();k++}A.v=nv;return{rank:me.fin,t:+me.ft.toFixed(1),par:+par.toFixed(1),hit:hitN,dr:cntD,ch:maxC,LV,rail:me.rn||0,cut:me.cutN||0,L:T.L,gap:bots.map(b=>Math.round(prog(me)-prog(b))).sort((a,b)=>a-b).slice(0,4)}},_G:()=>({T,me,bots,all,get ph(){return ph},start,set st(x){st=x},sim,release,get t(){return t},auto,use,set cutOpen(x){cutOpen=x},mis,jams,spec})}}};
GROW.DEF.drift=[['引擎系','#ff5a7a',[['spd','高轉引擎','極速提高，車尾會變'],['grip','賽道輪胎','過彎更靈活']]],['集氣系','#5ae0ff',[['gas','雙渦輪','甩尾集氣更快、噴更久'],['rail','星軌輪框','踩流星軌加速更久']]]];
XK.add(drift,'night',161,[['d','車子會自己往前開，手指左右拖曳就能轉彎'],['h','拖深一點會甩尾，火花藍、金、粉三段，放開手指就噴射'],['g','甩過的路會留下流星軌，下一圈踩上去會加速'],['s','右下角放氮氣和道具；後方有彗星時，甩尾可以閃開'],['w','第二圈會打開捷徑或出現落石、積水。跑進前三名過關']]);
})();
