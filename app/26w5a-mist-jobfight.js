/* ===== 晨霧旅團（六之二）：各職業怎麼打 MJF =====
   燈芯、舉盾、蓄力、元素反應、詠唱、法陣，以及轉職試打。26w5 開場時綁進去。 */
const MJF={bind(G,C){const {TAU,wrap,lerp}=MG,{H}=MW,R=Math.random,hyp=Math.hypot,{P,S,v,dist,ang,alive,nearest,hurtMon,heal,ring,slash,snd,num,say,big,mon,react,zap,dodge,tele}=C,is=MJ.is,k_=()=>G.ST().sk*(MJ.ml()>=6?1.1:1)*(inD()?1.15:1),adv=()=>MJ.nova()===2,/* 站在星域裡 */inD=()=>G.dom&&hyp(G.dom.x-P.x,G.dom.z-P.z)<G.dom.r;
const EC=['#ff8a4a','#9ad8ff','#ffe45a'];G.runes=[];
Object.assign(P,{wk:0,bl:0,blt:9,hold:0,chg:0,wall:0,firm:0,cast:null,still:0,shT:0,rd:0,kk:1,kr:1});
const cool=i=>MD.SK[i].cd*G.ST().cdr*(MJ.ml()>=3?.95:1);G.cool=cool;
const spark=(x,y,z,c,n,s=4)=>{if(v)for(let j=0;j<n;j++){const a=R()*TAU;v.spawn({p:[x,y,z],v:[Math.cos(a)*s*R(),1+R()*s*.7,Math.sin(a)*s*R()],c:Array.isArray(c)?c[j%c.length]:c,s:.17,k:4,add:1,l:.6,dr:2,g:2})}};
const each=(x,z,r,f)=>{let c=0;for(const m of G.mons)if(alive(m)&&hyp(m.x-x,m.z-z)<r+m.r){f(m);c++}return c};
/* ---------- 打多遠、站多遠 ---------- */
const rng=()=>is('mage')?8:is('sword','blade')?2.5:P.man?2.3:1.75,keep=()=>is('mage')?[6.6,3.4]:is('sword','blade')?[2.1,.35]:[1.55,.35];
const wick=n=>{if(!is('sword')||P.wk>=3)return;P.wk=Math.min(3,P.wk+n);snd(880+P.wk*160,.1,'sine',.05);spark(P.x,P.y+1.4,P.z,'#ffd880',6,2)};
/* 放劍士技能時用掉燈芯 */const burn=()=>{const n=is('sword')?P.wk:0,u=MJ.ml()>=10?1.5:1;P.wk=0;P.kk=1+.25*n*u;P.kr=1+.10*n*u;if(n)num(P.x,P.y+2.4,P.z,'燈芯 '+n,'#ffd880',1)};
/* ---------- 元素反應：前後兩種不同才有 ---------- */
const PAIR={'01':['蒸騰','#ffd0e0'],'12':['碎冰','#c8f0ff'],'02':['雷爆','#ffd070']};
const elem=(m,e,k)=>{const o=m.le,ok=o!==undefined&&o!==e&&G.t-m.lt<8;if(ok){const q=PAIR[[o,e].sort().join('')],b=k_()*k*(MJ.ml()>=10?1.3:1);m.le=undefined;m.burn=0;react(m,q[0],q[1]);spark(m.x,m.y+.8,m.z,[EC[o],EC[e],'#ffffff'],16,7);G.sh=Math.max(G.sh,.35);
   if(o+e===1){ring(m.x,m.z,3.8,q[1]);each(m.x,m.z,3.6,x=>hurtMon(x,1.7*b,{nc:1,el:-1,kb:3}))}else if(o+e===3)hurtMon(m,2.9*b,{el:-1,stun:1.4});else{ring(m.x,m.z,3,q[1]);hurtMon(m,1.5*b,{nc:1,el:-1});zap(m,3,1.0*b,0)}}
  else{m.le=e;m.lt=G.t}return ok};
/* 法師傷害：先看反應再打 */const cast1=(m,e,d,o={})=>{elem(m,e,P.kk);if(m.dead)return;hurtMon(m,d*k_()*P.kk,Object.assign({el:e,eb:.01},o));if(!m.dead){if(e===0)m.burn=4;if(e===1)m.slow=Math.max(m.slow,3)}};
const fall=(x,z,e,d,r)=>{G.fx.push({k:'fall',x,z,t:0,l:.4,c:EC[e]});ring(x,z,r,EC[e],.4);spark(x,H(x,z)+.4,z,[EC[e],'#ffffff'],6);each(x,z,r,m=>cast1(m,e,d));snd(500+R()*400,.08,'triangle',.03)};
const rune=(x,z,e)=>{G.runes.push({x,z,e,t:0,tk:.3,l:14});while(G.runes.length>(adv()&&is('mage','weave')?4:3))G.runes.shift();ring(x,z,2,EC[e],.4)};
/* ---------- 普攻 ---------- */
function attack(m){if(P.acd>0||P.bl||P.hold||P.cast)return true;P.f=ang(P,m);
  if(is('mage')){P.mc=((P.mc|0)+1)%3;const b3=P.mc===0;P.at={i:0,t:0,T:.60,h:0,mg:1,hf:.40,n:P.an2=(P.an2|0)^1};P.acd=(is('mage','weave')?.56:.72)*(P.rage>0?.75:1);P.an='atk';P.ant=0;P.at.fn=()=>{if(m.dead)return;snd(900,.06,'sine',.04);G.shots.push({x:P.x+Math.sin(P.f)*.6,z:P.z+Math.cos(P.f)*.6,y:P.y+1.25,to:m,v:19,k:b3?MD.tl(0,4)?2:1.5:1.2,c:G.ST().el!==undefined?MX.EL[G.ST().el].c:'#d0b0ff',t:0,own:1});third(m,b3)};return true}
  if(is('sword','blade')){P.f=ang(P,m);swing(0);return true}
  return false}
/* 第三下的裝備效果：套裝震地、詞綴劍光 */const third=(m,b)=>{if(!b)return;if(MX.has4(3)&&!m.dead){ring(m.x,m.z,3.4,'#ff9a5a',.5);each(m.x,m.z,3.2,q=>hurtMon(q,.9,{nc:1,el:0,eb:26}))}if(MD.aff('chain'))C.wave(P.f,.8,9)};
/* 大劍：s 是蓄力段數 */
function swing(s){const D=[1.75,2.7,4.2,6.4,9.8][s],r=3.3+s*.45,w=1.5+s*.12;P.hold=0;P.chg=0;P.at={n:P.an2=(P.an2|0)^1,i:s>1?2:P.sd_?1:0,t:0,T:.62+s*.07,h:0,bg:s,hf:.36,m:nearest(5),lg:s>1?.65:.45};P.sd_=!P.sd_;P.acd=(.86+s*.10)*(P.rage>0?.75:1);P.an='big';P.ant=0;const m0=nearest(r);P.at.fn=()=>{slash(P.f,r,w,.9,['#ffd8b0','#ffc080','#ffa060','#fff0a0','#ffffff'][s],{t:.10,l:.34,tilt:.3,vt:s>1});if(s>0&&adv()&&is('sword','blade'))P.yx=5;if(s>2&&adv()&&is('sword','blade'))/* 曉天劍聖：劍氣自己往前飛 */C.wave(P.f,s>3?3.4:1.8,s>3?17:12);snd(300-s*40,.14,'sawtooth',.05);let c=0;for(const q of G.mons)if((alive(q)||q.k==='wild'&&!(q.dz>0))&&!q.dead&&dist(q,P)<r+q.r&&Math.abs(wrap(ang(P,q)-P.f))<w+.2){hurtMon(q,D,{kb:4+s*2});
<<<<<<< /tmp/mist-xj3Nzh/o
c++}if(c){G.hit=.07+Math.min(3,s)*.025;
=======
c++}if(c){G.hit=.07+s*.025;
>>>>>>> /tmp/mist-xj3Nzh/t
G.sh=Math.max(G.sh,.18+s*.14);wick(s?s:.5)}if(m0)third(m0,s>1||(P.mc=((P.mc|0)+1)%3)===0);if(s>2){const x=P.x+Math.sin(P.f)*3,z=P.z+Math.cos(P.f)*3;ring(x,z,3.4,'#ffd080');G.fx.push({k:'crack',x,z,f:P.f,r:3.2,t:0,l:.8})}}}
const stage=()=>P.chg>2.05&&adv()?4:P.chg>1.35?3:P.chg>.75?2:P.chg>.32?1:0;
/* ---------- 右下大按鈕：盾、蓄、閃 ---------- */
const down=()=>{if(P.die||P.st==='talk'||G.say)return;if(is('sword','guard')){P.man=Math.max(P.man,2);P.bh=1;raise()}else if(is('sword','blade')){P.man=Math.max(P.man,2);if(P.st===''&&!P.at){P.hold=1;P.chg=0}P.tap=1}else G.dodgeBtn()};
const up=ms=>{if(is('sword','guard')){P.bh=0;return}if(is('sword','blade')){if(ms<190){P.hold=0;P.chg=0;G.dodgeBtn()}else release();P.tap=0}};
const raise=()=>{if(P.bl||P.st!==''||P.bcd>0)return;P.bl=1;P.blt=0;P.at=null;const m=nearest(7);if(m)P.f=ang(P,m);snd(420,.08,'triangle',.05)};
const release=()=>{if(!P.hold)return;const m=P.aimM||nearest(6);if(m)P.f=ang(P,m);swing(stage())};
/* ---------- 被打到時：回傳剩下的傷害，-1 代表完全擋掉 ---------- */
/* 擋下來的都記著，三次就能還回去 */const keepB=d=>{if(!adv()||!is('sword','guard')||S.lv<MJ.LV4)return;P.rv=Math.min(3,(P.rv||0)+1);P.rvd=(P.rvd||0)+d;if(P.rv===3&&!P.rvs){P.rvs=1;num(P.x,P.y+2.8,P.z,'可以反擊了','#ffb070',1.1);snd(740,.14,'triangle',.06)}};
function guard(d,t){const m=t&&t.m;if(P.cw>0){keepB(d);ring(P.x,P.z,6,'#fff0b0',.4);num(P.x,P.y+2.2,P.z,'擋下','#fff0b0',1.1);snd(990,.12,'triangle',.05);each(P.x,P.z,7.5,x=>hurtMon(x,(x===m?2.4:1.0)*k_()*P.cwk,{el:-1,kb:6}));return-1}if(P.wall>0||P.bl)keepB(d);
  if(P.wall>0){P.wall=Math.max(.01,P.wall-.5);ring(P.x,P.z,5,'#ffe9a0',.4);num(P.x,P.y+2.2,P.z,'反彈','#ffe08a',1.2);snd(990,.14,'triangle',.06);each(P.x,P.z,7,x=>hurtMon(x,(x===m?2.8:1.3)*k_()*P.wkk,{el:-1,kb:4}));return-1}
  if(P.bl){if(P.blt<.32){P.blt=9;S.pf++;if(m)MX.rs(m.k,1);num(P.x,P.y+2.3,P.z,'完美格擋','#ffe08a',1.3);G.ts=.3;G.slo=.32;G.sh=.35;P.inv=.35;wick(1);P.cnt=.4;P.an='counter';P.ant=0;slash(P.f,4,2.6,.9,'#fff0a8',{l:.3});ring(P.x,P.z,4.4,'#ffe08a',.45);snd(1175,.16,'triangle',.07);snd(1568,.2,'sine',.05,.05);each(P.x,P.z,4.6,x=>hurtMon(x,2.6*G.ST().sk,{kb:5,stun:1.1}));return-1}num(P.x,P.y+2.1,P.z,'擋住','#c8d8f0',.9);snd(260,.08,'triangle',.05);return d*.28}
  if(P.cast){const c=P.cast;P.cast=null;P.st='';P.sk[c.i]=cool(c.i)*.4;num(P.x,P.y+2.4,P.z,'詠唱中斷','#ffb0b0',1)}
  if(P.hold&&P.chg>.2){if(P.firm>0)num(P.x,P.y+2.4,P.z,'不退','#ffc080',1);else{P.chg=0;num(P.x,P.y+2.4,P.z,'蓄力中斷','#ffb0b0',1)}}
  if(P.firm>0)d*=.6;else if(P.hold)d*=.75;return d}
/* ---------- 技能 ---------- */
const NEED=[5,13,13,6.2,10,99,11,99,8,9,13,5,99,13,11,99,99,99,99,99,7,11,14,99,99],SOLO=[5,7,12,15,16,17,18,19,23,24],CT={6:.65,3:.65,4:.65,13:3,14:1,22:1.2,23:.6};
function skill(i){if(P.sk[i]>0||P.die||P.st!==''||!MJ.list().includes(i)||P.cast)return false;const m=P.aimM&&dist(P.aimM,P)-P.aimM.r<NEED[i]?P.aimM:nearest(NEED[i]),solo=SOLO.includes(i);if(!m&&!solo&&!P.man)return false;
  if(i===16&&G.runes.length<3){if(P.man)say('再走一段，還差 '+(3-G.runes.length)+' 個法陣','#c8f0e8');return false}if(i===17&&!G.runes.length){if(P.man)say('要先有法陣才能換位','#c8f0e8');return false}
  if(i===20&&!((P.rv||0)>2)){if(P.man)say('再擋下 '+(3-(P.rv||0))+' 次才能反擊','#ffd0a0');return false}if(i===21&&!(P.buff>0||P.yx>0)){if(P.man)say('先驚險閃過，或砍出一刀蓄力斬，才能用一線天','#ffd0a0');return false}if(i===24&&!(G.runes.length&&P.lastS!==undefined)){if(P.man)say('要先有法陣，也放過一招元素法術','#c8f0e8');return false}
  P.at=null;P.bl=0;P.hold=0;P.hn=0;if(m)P.f=ang(P,m);P.tm=m;
  if(is('mage','star')&&CT[i]){if(P.still){P.still=0;num(P.x,P.y+2.4,P.z,'瞬發','#c8d8ff',1)}else{P.cast={i,t:0,T:CT[i]*(inD()?.5:1)};P.st='cast';P.t=0;P.an='cast';P.ant=0;snd(330,.3,'sine',.04);return true}}
  if(i===7||i===19)keepB(G.ST().hp*.05);if(i===21)P.yx=0;fire(i);return true}
function fire(i){const m=P.tm&&!P.tm.dead?P.tm:nearest(NEED[i]);P.tm=m;P.sk[i]=cool(i);P.si=i;P.t=0;P.hn=0;P.an='s'+i;P.ant=0;P.kk=1;P.kr=1;if(m)P.f=ang(P,m);
  if(i<3||i===7||i===8||i===10||i===11||i===19||i===20)burn();if(is('mage','star')){P.kk=1.8;P.kr=1.25}if(is('mage','weave'))P.kk=1;
  if(MX.has2(0)&&MX.has4(0))heal(G.ST().hp*.08);const n=[392,523,659,740,880,494,440,587,392,523,294,349,440,988,622,784,880,740,587,659,196,1047,880,523,740][i];snd(n,.2,'triangle',.06);snd(n*2,.24,'sine',.04,.05);
  /* 織紋術士邊走邊放，不進入定住的狀態 */if(is('mage','weave')){P.sf={i,t:0,hn:0};P.st='';return}
  P.st='skill';if(i===2){const d=m?Math.max(0,Math.min(10,dist(m,P)-m.r*.6)):5;P.x0=P.x;P.z0=P.z;P.x1=P.x+Math.sin(P.f)*d;P.z1=P.z+Math.cos(P.f)*d;P.inv=.6}if(i===8)P.inv=.5;if(i===21){P.inv=.7;const d=m?dist(m,P)+m.r+2:8;P.x0=P.x;P.z0=P.z;P.dl=d}}
const LEN={6:.75,3:.8,4:.8,7:.4,8:.42,9:.5,10:1.0,11:.72,12:.4,13:.5,14:.7,15:.3,19:.7,20:.9,21:.5,22:.6,23:.7},AT={6:.40,3:.40,4:.40,7:.12,8:.02,9:.2,10:.55,11:.26,12:.1,13:.12,14:.35,15:.1,16:.12,17:.02,18:.05,19:.15,20:.35,21:.17,22:.15,23:.12,24:.05};
/* 26w5 的 skillStep 先問這裡；回傳 true 表示已處理 */
function step(dt){const i=P.si;if(i<3)return false;if(i===8){const s=17*dt;const [x,z]=MW.step(P.x,P.z,Math.sin(P.f)*s,Math.cos(P.f)*s,.36);P.x=x;P.z=z;P.hs=P.hn?P.hs:new Set();P.hn=1;each(P.x,P.z,1.6,m=>{if(P.hs.has(m))return;P.hs.add(m);hurtMon(m,2.3*k_()*P.kk,{kb:7,stun:1.2});G.sh=Math.max(G.sh,.3);wick(.5)});if(P.t>.40)P.st='';return true}
  if(i===21&&!P.hn&&P.dl>0){/* 穿過去 */const s=Math.min(P.dl,52*dt),[x,z]=MW.step(P.x,P.z,Math.sin(P.f)*s,Math.cos(P.f)*s,.36);P.dl-=s;P.x=x;P.z=z}
  if(!P.hn&&P.t>AT[i]){P.hn=1;go(i)}if(P.t>LEN[i])P.st='';return true}
function go(i){const m=P.tm&&!P.tm.dead?P.tm:nearest(NEED[i]),K=P.kk,Q=P.kr,k=k_();if([3,4,6].includes(i))P.lastS=i;
  if(i===19){P.cw=6;P.cwk=K;ring(P.x,P.z,6.5,'#fff0b0',.8);ring(P.x,P.z,3,'#ffffff',.5);spark(P.x,P.y+.5,P.z,['#fff0b0','#ffd070','#ffffff'],26,7);G.sh=Math.max(G.sh,.4);each(P.x,P.z,6,q=>hurtMon(q,1.6*k*K,{kb:9,el:-1}));return}
  if(i===20){const u=Math.min(8,(P.rvd||0)/G.ST().hp*14),D=(7+u)*k*K;P.rv=0;P.rvd=0;P.rvs=0;G.sh=1;G.hit=.10;for(const[r,c]of[[8,'#ff9a5a'],[5.5,'#ffd070'],[3,'#ffffff']])ring(P.x,P.z,r*Q,c,.7);for(let j=0;j<10;j++){const a=j/10*TAU;G.fx.push({k:'crack',x:P.x+Math.sin(a)*3.4,z:P.z+Math.cos(a)*3.4,f:a,r:3,t:0,l:.9})}spark(P.x,P.y+.6,P.z,['#ff7a3a','#ffd070','#ffffff'],40,10);snd(82,.5,'sawtooth',.09);each(P.x,P.z,8*Q,q=>hurtMon(q,D,{kb:10,el:0,eb:60,stun:1.2}));return}
  if(i===21){const x0=P.x0,z0=P.z0,dx=P.x-x0,dz=P.z-z0,L=hyp(dx,dz)||1;G.sh=.7;G.hit=.10;G.ts=.4;G.slo=.25;G.fx.push({k:'beam',x:x0,z:z0,f:P.f,L:L+2,w:.5,t:0,l:.45,c:'#ffe0b0'});slash(P.f+3.1,5,2.8,.9,'#ffffff',{l:.35});for(const q of G.mons)if(alive(q)){const u=Math.max(0,Math.min(1,((q.x-x0)*dx+(q.z-z0)*dz)/(L*L)));if(hyp(q.x-x0-dx*u,q.z-z0-dz*u)<2.2+q.r)hurtMon(q,9.8*k,{kb:3,stun:1.4})}snd(1400,.2,'triangle',.06);C.wave(P.f,2.2,12);return}
  if(i===22){G.star3={n:3,t:0,w:1.5};if(P.man||!S.auto)say('點地上，大星就掉在那裡','#fff0a8',18);return}
  if(i===23){G.dom={x:P.x,z:P.z,r:5.6,t:0,l:10,k:0};ring(P.x,P.z,5.6,'#c8c0ff',.8);spark(P.x,P.y+.3,P.z,['#c8c0ff','#fff0a8'],24,5);return}
  if(i===24){const j=P.lastS,e={6:0,3:1,4:2}[j];snd(1175,.3,'sine',.06);for(const q of G.runes){ring(q.x,q.z,3.4,EC[e],.6);spark(q.x,H(q.x,q.z)+.5,q.z,[EC[e],'#ffffff'],12,6);if(e===1)G.fx.push({k:'ice',x:q.x,z:q.z,r:3,t:0,l:1,sd:R()*9});if(e===2){const L=G.mons.filter(m=>alive(m)&&hyp(m.x-q.x,m.z-q.z)<8).slice(0,4);for(const m of L){G.fx.push({k:'zap',a:[q.x,H(q.x,q.z)+1.6,q.z],b:[m.x,m.y+.9,m.z],t:0,l:.34,c:'#fff0a0'});cast1(m,2,1.8)}}else each(q.x,q.z,e?4:3.4,m=>cast1(m,e,e?1.7:2.3,{kb:2}))}G.sh=Math.max(G.sh,.4);return}
  if(i===6){const f=P.f,L=m?dist(m,P):9;G.shots.push({x:P.x+Math.sin(f)*.8,z:P.z+Math.cos(f)*.8,y:P.y+1.2,f,v:17,L:Math.max(1,L),ball:1,own:1,c:EC[0],t:0,kk:K,r:3*Q});if(is('mage','weave'))rune(P.x,P.z,0)}
  else if(i===3){const r=6*Q;ring(P.x,P.z,r,'#c8f0ff',.6);ring(P.x,P.z,r*.6,'#ffffff',.45);G.fx.push({k:'ice',x:P.x,z:P.z,r:r*.85,t:0,l:1.1,sd:R()*9});each(P.x,P.z,r,q=>cast1(q,1,1.7,{eb:62,kb:2}));spark(P.x,P.y+.3,P.z,['#ffffff','#a8e4ff'],18,6);G.sh=Math.max(G.sh,.3);if(is('mage','weave'))rune(P.x,P.z,1)}
  else if(i===4){if(m){const L=[m];let a=m;while(L.length<5+(Q>1?2:0)){const b=G.mons.filter(q=>alive(q)&&!L.includes(q)&&dist(q,a)<7).sort((x,y)=>dist(x,a)-dist(y,a))[0];if(!b)break;L.push(b);a=b}let p=[P.x,P.y+1.6,P.z];L.forEach((q,j)=>{const b=[q.x,q.y+.9,q.z];G.fx.push({k:'zap',a:p,b,t:0,l:.34,c:'#fff0a0'});p=b;cast1(q,2,j?1.5:2.1)});G.sh=Math.max(G.sh,.25)}if(is('mage','weave'))rune(P.x,P.z,2)}
  else if(i===7){P.wall=3.6+(K-1)*2;P.wkk=K;ring(P.x,P.z,3,'#ffe9a0',.6);spark(P.x,P.y+1,P.z,['#ffe9a0','#ffffff'],14)}
  else if(i===9){P.leaf=6;heal(G.ST().hp*.10);ring(P.x,P.z,8,'#ffd890',.7);each(P.x,P.z,8.5,q=>{q.ag=1;if(!q.B&&q.k!=='wild'){const a=ang(q,P),d=Math.max(0,dist(q,P)-1.6);q.kx=Math.sin(a)*d*6;q.kz=Math.cos(a)*d*6}hurtMon(q,.6*k,{el:-1})})}
  else if(i===10){const L=15*Q,W=1.5*Q;G.sh=.9;G.hit=.09;G.fx.push({k:'beam',x:P.x,z:P.z,f:P.f,L,w:.42*Q,t:0,l:.4,c:'#ffd890'});for(let j=1;j<6;j++)G.fx.push({k:'crack',x:P.x+Math.sin(P.f)*j*2.7,z:P.z+Math.cos(P.f)*j*2.7,f:P.f,r:3,t:0,l:1});for(const q of G.mons)if(alive(q)){const dx=q.x-P.x,dz=q.z-P.z,y=dx*Math.sin(P.f)+dz*Math.cos(P.f),e=dx*Math.cos(P.f)-dz*Math.sin(P.f);if(y>-1&&y<L+q.r&&Math.abs(e)<W+q.r)hurtMon(q,6.2*k*K,{kb:6,stun:1})}snd(98,.35,'sawtooth',.08)}
  else if(i===11){const r=5*Q;slash(P.f,r,3.1,.9,'#ffc080',{l:.36});slash(P.f+3.1,r,3.1,.9,'#ffe0a0',{l:.36});G.sh=Math.max(G.sh,.5);G.hit=.06;if(each(P.x,P.z,r,q=>hurtMon(q,3.4*k*K,{kb:8})))wick(1)}
  else if(i===12){P.firm=6;ring(P.x,P.z,2.6,'#ffb070',.6);spark(P.x,P.y+1,P.z,['#ffb070','#ffe0a0'],14)}
  else if(i===13)G.rainS={n:0,t:0};
  else if(i===14){const x=m?m.x:P.x,z=m?m.z:P.z,r=7*Q;ring(x,z,r,'#c0c8ff',.8);if(v)for(let j=0;j<22;j++){const a=R()*TAU,q=r*Math.sqrt(R());v.spawn({p:[x+Math.cos(a)*q,H(x,z)+.5,z+Math.sin(a)*q],v:[0,.2,0],c:'#c8d0ff',s:1.4,gr:.4,a:.3,l:3,k:8})}each(x,z,r,q=>{q.slow=5.5;hurtMon(q,.9*k*K,{el:-1})})}
  else if(i===15){P.still=1;ring(P.x,P.z,1.8,'#c8d8ff',.5);spark(P.x,P.y+1.9,P.z,'#dfe8ff',10,2)}
  else if(i===16)tri(k*K);
  else if(i===17){let b=G.runes[0];for(const q of G.runes)if(hyp(q.x-P.x,q.z-P.z)>hyp(b.x-P.x,b.z-P.z))b=q;const x=P.x,z=P.z;[[x,z],[b.x,b.z]].forEach(([a,c])=>{ring(a,c,2.8,'#8af0d8',.5);spark(a,H(a,c)+.8,c,['#8af0d8','#ffffff'],10);each(a,c,2.8,q=>hurtMon(q,1.3*k,{el:-1,kb:3}))});P.x=b.x;P.z=b.z;P.y=H(b.x,b.z);b.x=x;b.z=z;b.t=0;P.inv=Math.max(P.inv,.6)}
  else if(i===18){P.shd=2;P.shT=10;ring(P.x,P.z,2.2,'#8af0d8',.6)}}
/* 三個法陣連成三角形，裡面和邊上全部爆開 */
function tri(k){const r=G.runes.slice(),n=r.length;if(n<3)return;if(n>3)k*=1.25;/* 照順時針排好，四個就連成方形 */{const cx=r.reduce((a,q)=>a+q.x,0)/n,cz=r.reduce((a,q)=>a+q.z,0)/n;r.sort((a,b)=>Math.atan2(a.x-cx,a.z-cz)-Math.atan2(b.x-cx,b.z-cz))}const s=(a,b,m)=>(b.x-a.x)*(m.z-a.z)-(b.z-a.z)*(m.x-a.x),sg=(a,b,m)=>{const dx=b.x-a.x,dz=b.z-a.z,u=Math.max(0,Math.min(1,((m.x-a.x)*dx+(m.z-a.z)*dz)/(dx*dx+dz*dz||1)));return hyp(m.x-a.x-dx*u,m.z-a.z-dz*u)};let c=0;for(const m of G.mons){if(!alive(m))continue;const E=r.map((q,j)=>s(q,r[(j+1)%n],m)),ins=E.every(q=>q>=0)||E.every(q=>q<=0);if(ins||Math.min(...r.map((q,j)=>sg(q,r[(j+1)%n],m)))<2+m.r){c++;elem(m,r[c%n].e,P.kk);if(!m.dead)hurtMon(m,6.2*k,{el:-1,kb:4})}}
  for(let j=0;j<n;j++){const a=r[j],b=r[(j+1)%n];G.fx.push({k:'zap',a:[a.x,H(a.x,a.z)+.5,a.z],b:[b.x,H(b.x,b.z)+.5,b.z],t:0,l:.6,c:'#8af0d8'});ring(a.x,a.z,3,'#8af0d8',.6);spark(a.x,H(a.x,a.z)+.5,a.z,['#8af0d8','#ffffff',EC[a.e]],12,6)}G.sh=.7;G.hit=.06;snd(1318,.25,'triangle',.06);G.runes=[]}
/* ---------- 每一格 ---------- */
/* 流星列：點哪裡掉哪裡，不點就自己找目標 */
const drop3=(x,z)=>{const q=G.star3;if(!q)return;q.w=1.5;const O=P.kk;ring(x,z,4.6,'#fff0a8',.7);G.fx.push({k:'fall',x,z,t:0,l:.5,c:'#fff0a8'});G.fx.push({k:'fall',x:x+.5,z:z+.4,t:0,l:.55,c:'#ffffff'});P.kk=1.8;each(x,z,4.6,m=>{elem(m,q.n%3,1);if(!m.dead)hurtMon(m,5.2*k_(),{el:q.n%3,kb:4,stun:.8})});P.kk=O;spark(x,H(x,z)+.5,z,['#fff0a8','#c8c0ff','#ffffff'],30,9);G.fx.push({k:'crack',x,z,f:R()*6,r:3,t:0,l:1});G.sh=.8;snd(110,.3,'sawtooth',.07);snd(1320,.3,'sine',.05);if(--q.n<=0)G.star3=null};
G.tapS=(x,y)=>{if(!G.star3||P.die)return false;let b=null,e=1e9;for(let i=-14;i<15;i++)for(let j=-14;j<15;j++){if(i*i+j*j>200)continue;const X=P.x+i,Z=P.z+j,s=v.scr([X,H(X,Z),Z],G.A.H);if(!s)continue;const d=hyp(s[0]-x,s[1]-y);if(d<e){e=d;b=[X,Z]}}if(!b||e>40)return false;drop3(b[0],b[1]);return true};
function tick(dt,moved,fight){if(P.yx>0)P.yx-=dt;P.cw=Math.max(0,(P.cw||0)-dt);if(P.cw>0)heal(G.ST().hp*.03*dt+1);{const q=G.star3;if(q){q.t+=dt;q.w-=dt*(P.man>0||!S.auto?.45:1.4);if(q.w<=0){const L=G.mons.filter(m=>alive(m)&&dist(m,P)<15);if(L.length){let b=L[0],n=0;for(const m of L){const c=L.filter(o=>dist(o,m)<4.6).length+(m.B?3:0);if(c>n){n=c;b=m}}drop3(b.x,b.z)}else if(q.t>9)G.star3=null}}const d=G.dom;if(d){d.t+=dt;d.k-=dt;if(d.k<=0){d.k=.8;each(d.x,d.z,d.r,m=>{m.slow=Math.max(m.slow,1.2);hurtMon(m,.35*k_(),{nc:1,el:-1,quiet:1})})}if(d.t>d.l||!is('mage','star'))G.dom=null}}P.wall=Math.max(0,P.wall-dt);P.firm=Math.max(0,P.firm-dt);P.blt+=dt;P.bcd=Math.max(0,(P.bcd||0)-dt);P.cnt=Math.max(0,(P.cnt||0)-dt);if(P.shT>0){P.shT-=dt;if(P.shT<=0)P.shd=0}
  if(P.bl){if(P.bh)P.man=Math.max(P.man,1);else if(P.blt>.42&&!(P.ba>0)){P.bl=0;P.bcd=.18}P.ba=Math.max(0,(P.ba||0)-dt);if(P.st!==''||P.die)P.bl=0}
  if(P.hold){if(P.tap)P.man=Math.max(P.man,1);const a=stage();P.chg+=dt*(P.firm>0?1.5:1);const b=stage();if(b>a){snd(440+b*220,.1,'triangle',.05);ring(P.x,P.z,.8+b*.4,['','#ffd8b0','#ffb070','#fff0a0','#ffffff'][b],.3)}if(P.st!==''||P.die){P.hold=0;P.chg=0}}
  if(P.cast){const c=P.cast;c.t+=dt;if(R()<.6)spark(P.x+(R()-.5)*1.4,P.y+.3,P.z+(R()-.5)*1.4,'#b8c8ff',1,1.5);if(c.mv>.18){P.cast=null;P.st='';P.sk[c.i]=1;num(P.x,P.y+2.4,P.z,'停止詠唱','#c8d2e0',.9)}else if(c.t>=c.T){P.cast=null;P.st='';fire(c.i);P.t=Math.max(0,AT[c.i]-.12)}}
  if(P.sf){P.sf.t+=dt;if(!P.sf.hn&&P.sf.t>.22){P.sf.hn=1;go(P.sf.i)}if(P.sf.t>.62)P.sf=null}
  if(is('mage','weave')){if(fight){P.rd+=moved;if(P.rd>4.5){P.rd=0;P.re=((P.re||0)+1)%3;rune(P.x,P.z,P.re)}}else P.rd=0}else if(G.runes.length)G.runes=[];
  for(const r of G.runes){r.t+=dt;r.tk-=dt;if(r.tk<=0){r.tk=.6;each(r.x,r.z,2,m=>hurtMon(m,.42*k_(),{nc:1,el:r.e,eb:.01,quiet:1}))}}G.runes=G.runes.filter(r=>r.t<r.l&&hyp(r.x-P.x,r.z-P.z)<30);
  const q=G.rainS;if(q){q.t-=dt;if(q.t<=0){q.t=.14;const L=G.mons.filter(m=>alive(m)&&dist(m,P)<14),m=L.length&&R()<.72?L[R()*L.length|0]:null,a=R()*TAU,d=2+R()*8;P.kk=1.8;fall(m?m.x+(R()-.5):P.x+Math.cos(a)*d,m?m.z+(R()-.5):P.z+Math.sin(a)*d,q.n%3,1.5,2.4);G.sh=Math.max(G.sh,.2);if(++q.n>17)G.rainS=null}}
  trial(dt)}
/* 焰球碰到人或飛到底就炸開 */
const boomS=s=>{const y=H(s.x,s.z);ring(s.x,s.z,s.r,'#ffb060',.45);spark(s.x,y+.8,s.z,['#ff8a4a','#ffe08a','#ffffff'],22,7);G.sh=Math.max(G.sh,.3);snd(150,.2,'sawtooth',.05);const o=P.kk;P.kk=s.kk;each(s.x,s.z,s.r,m=>cast1(m,0,2.3,{kb:3}));P.kk=o};
function shot(s,dt){if(!s.ball)return false;s.x+=Math.sin(s.f)*s.v*dt;s.z+=Math.cos(s.f)*s.v*dt;s.L-=s.v*dt;s.y=lerp(s.y,H(s.x,s.z)+.9,dt*5);if(v)v.spawn({p:[s.x,s.y,s.z],v:[0,.6,0],c:R()<.5?'#ff9a4a':'#ffe08a',s:.32,l:.35,add:1});if(s.L<=0||G.mons.some(m=>alive(m)&&hyp(m.x-s.x,m.z-s.z)<m.r+.5)){s.end=1;boomS(s)}return true}
/* ---------- 自動時的打法 ---------- */
const use=(i,t,c,d)=>{if(is('mage','star')&&CT[i]&&!P.still&&(G.dg||i===13&&MJ.eq().includes(15)))return false;const bigM=t.B||t.E||t.hp>G.ST().atk*3.2,w=P.wk;switch(i){case 0:return(c>1||bigM)&&d<2.8&&(!is('sword')||w>=1||c>2);case 1:return d<9&&d>.6&&(!is('sword')||w>=1||d>4);case 2:return d<9&&(bigM||c>2);
  case 6:return t.le!==0&&d<10&&!(P.still&&P.sk[13]<=0);case 3:return t.le!==1&&d<5.6;case 4:return t.le!==2&&d<9.5;
  case 7:return!!G.dg||(t.B&&P.hp<G.ST().hp*.7);case 8:return d>1.5&&d<6.5;case 9:return P.hp<G.ST().hp*.6||c>2;
  case 10:return d<10&&(bigM||c>1);case 11:return d<3.4&&(c>1||bigM);case 12:return bigM&&d<4;
  case 13:return(P.still||c>1||bigM)&&(P.still||!G.dg);case 14:return c>1||t.B;case 15:return MJ.eq().includes(13)?P.sk[13]<=0&&(c>1||bigM):bigM;case 16:return true;case 17:return d<2.4&&P.hp<G.ST().hp*.6;case 18:return P.hp<G.ST().hp*.75||(t.B||t.E);case 19:return!!G.dg||c>2||P.hp<G.ST().hp*.6;case 20:return(P.rv||0)>2&&d<6;case 21:return(P.buff>0||P.yx>0)&&d<10;case 22:return c>1||bigM;case 23:return(bigM||c>1)&&d<11&&!G.dom;case 24:return G.runes.length>=3&&P.lastS!==undefined&&(c>1||bigM)}return false};
/* 回傳要走的方向，或 null 交還一般走法 */
function auto(tg,dg){if(is('sword','guard')&&dg&&dg.T-dg.t<.9){const lf=dg.T-dg.t,at=dg.skip?.40:.22;if(lf<at&&!P.bl&&P.bcd<=0){raise();P.ba=lf+.08}return P.bl||!tg?[0,0,0]:0/* 不躲，站著等擋 */}
  if(is('sword','blade')&&tg&&P.st===''&&!P.at&&P.acd<=0){const d=dist(tg,P)-tg.r;if(d<3.1){if(!P.hold){P.hold=1;P.chg=0;P.want=tg.B||tg.E||tg.hp>G.ST().atk*4?(adv()?4:3):tg.hp>G.ST().atk*1.8?2:1}if(stage()>=P.want||dg&&dg.T-dg.t<.5&&stage()>0)release()}else if(P.hold&&d>4.5&&stage()>0)release()}
  if(P.cast&&!(dg&&dg.T-dg.t<.35))return[0,0,0];
  if(is('mage')&&tg&&!dg){const d=dist(tg,P)-tg.r,f=ang(P,tg);if(is('mage','weave')&&d<7.5){G.wS=G.wS||1;if(R()<.004||G.stuck>.25){G.wS*=-1;G.stuck=0}const a=f+G.wS*(d<4?2.0:d>6?1.0:1.5);return[Math.sin(a),Math.cos(a),.8]}if(d<3&&!P.cast)return[-Math.sin(f),-Math.cos(f),.9]}
  return undefined}
/* ---------- 試打與試煉 ---------- */
function begin(job,rt){const J=MJ.JOB[job],L=J.sk.concat(rt?J.rt[rt].sk:[]);G.pre={hp:P.hp,x:P.x,z:P.z};MJ.try_({job,rt:rt||'',eq:rt?J.rt[rt].sk.slice(0,2).concat(J.sk[0]):J.sk.slice(),t:0,w:-1,wd:.8,n:0,L});clear();G.re();P.hp=G.ST().hp;big(rt?J.rt[rt].n+'的試煉':'試打 '+J.n,rt?'打倒三波敵人就算通過':'放開來打，隨時可以結束','#ffe08a');const s=G.S.auto;P.man=s?Math.max(P.man,2.5):0}
const clear=()=>{G.mons=[];G.tele=[];G.shots=[];G.runes=[];G.rainS=null;G.boss=null;G.cat=null;G.goal=null;G.path=null;G.packs.forEach(p=>{p.on=0;p.used=0});G.wild.forEach(w=>w.on=0);P.sk.fill(0);G.star3=G.dom=null;Object.assign(P,{cw:0,rv:0,rvd:0,rvs:0,st:'',at:null,wk:0,bl:0,hold:0,chg:0,cast:null,sf:null,wall:0,firm:0,still:0,shd:0,leaf:0,bh:0,tap:0,acd:0})};G.jclear=clear;
const put=(k,n,o={})=>{for(let j=0;j<n;j++){let x=P.x,z=P.z;for(let q=0;q<30;q++){const a=R()*TAU,d=6+R()*3.5,X=P.x+Math.cos(a)*d,Z=P.z+Math.sin(a)*d,[px,pz]=MW.push(X,Z,1);if(H(X,Z)>.6&&Math.abs(H(X,Z)-P.y)<1.8&&hyp(px-X,pz-Z)<.2){x=X;z=Z;break}}const m=mon(k,x,z,Math.max(1,S.lv-1+(o.lv||0)),{ag:1,st:'chase',tr:1,ev:1,al2:1});m.hx=P.x;m.hz=P.z;m.mhp=m.hp=m.mhp*(o.hp||1);m.atk*=MJ.T.rt?.7:.5;if(o.E){m.E=[o.E];m.s=1.35;m.r*=1.3}}};
function trial(dt){const t=MJ.T;if(!t)return;t.t+=dt;const n=G.mons.filter(m=>m.tr&&!m.dead).length;if(!t.rt){if(n<3){t.wd-=dt;if(t.wd<=0){t.wd=.9;put(t.n%4===3?'golem':'slime',t.n%4===3?1:3-n,{hp:1.3});t.n++}}if(t.t>60)end(1);return}
  if(n)return;t.wd-=dt;if(t.wd>0)return;t.w++;t.wd=1.1;if(t.w===0)put('beetle',3);else if(t.w===1){put('golem',1);put('beetle',3)}else if(t.w===2){put('golem',1,{hp:4,E:'swift',lv:1});say('最後一波：精英','#ffd35a',18)}else end(1)}
function end(win){const t=MJ.T;if(!t)return;const b=MJ.book(t.job);if(t.rt)b.t[t.rt]=win?2:Math.max(1,b.t[t.rt]|0);else b.tr=1;MJ.try_(null);clear();G.re();P.die=0;P.hp=G.ST().hp;if(G.pre){P.x=G.pre.x;P.z=G.pre.z;P.y=H(P.x,P.z)}MD.save();big(t.rt?(win?'通過試煉':'試煉結束'):'試打結束',t.rt&&!win?'沒過也沒關係，可以馬上再來':'','#ffe08a');G.jobT=1.4}
/* ---------- 畫在地上的東西 ---------- */
function draw(v){const t=G.t;for(const r of G.runes){const a=Math.min(1,r.t*4,(r.l-r.t)*1.5),y=H(r.x,r.z)+.08;v.flat(r.x,y,r.z,2,t*.6,3,EC[r.e],.85*a,.8);v.flat(r.x,y,r.z,1.25,-t*.9,3,EC[r.e],.7*a,.8);v.flat(r.x,y,r.z,1.9,0,0,EC[r.e],.22*a,.9);for(let j=0;j<3;j++){const w=t*.6+j*TAU/3;v.dot([r.x+Math.cos(w)*1.6,y+.25,r.z+Math.sin(w)*1.6],.22,4,'#ffffff',.8*a,1,w)}}
  if(G.runes.length>2)for(let j=0;j<G.runes.length;j++){const a=G.runes[j],b=G.runes[(j+1)%G.runes.length];v.line([a.x,H(a.x,a.z)+.2,a.z],[b.x,H(b.x,b.z)+.2,b.z],.10,'#8af0d8',.45+.2*Math.sin(t*5),1)}
  const arc=(r,w,h,c,a)=>{for(let j=0;j<10;j++){const p=q=>P.f-w+2*w*q/10,A=p(j),B=p(j+1),e=.55+.45*Math.sin(Math.PI*(j+.5)/10);v.q4([P.x+Math.sin(A)*r,P.y+.1,P.z+Math.cos(A)*r],[P.x+Math.sin(A)*r,P.y+h,P.z+Math.cos(A)*r],[P.x+Math.sin(B)*r,P.y+h,P.z+Math.cos(B)*r],[P.x+Math.sin(B)*r,P.y+.1,P.z+Math.cos(B)*r],7,c,a*e,.8)}};
  if(P.wall>0)arc(1.7,1.25,2.3,'#ffe08a',Math.min(.8,P.wall)*(.75+.15*Math.sin(t*9)));if(P.bl)arc(.95,.85,1.6,P.blt<.32?'#fff4c0':'#a8c8ff',P.blt<.32?.95:.5);
  if(P.cw>0){/* 一整圈的城牆，上面一排小燈 */const a=Math.min(.85,P.cw),y=P.y;for(let j=0;j<20;j++){const p=j/20*TAU+t*.25,q=(j+1)/20*TAU+t*.25,r=2.5,s=[P.x+Math.sin(p)*r,P.z+Math.cos(p)*r],e=[P.x+Math.sin(q)*r,P.z+Math.cos(q)*r],h=j%2?1.5:1.95;v.q4([s[0],y+.05,s[1]],[s[0],y+h,s[1]],[e[0],y+h,e[1]],[e[0],y+.05,e[1]],7,'#ffe9a0',a*(.62+.18*Math.sin(t*6+j)),.8);if(j%2===0)v.dot([s[0],y+2.2,s[1]],.55,0,'#ffd070',.9*a,1)}v.flat(P.x,y+.08,P.z,2.7,t*.4,3,'#ffe9a0',.6*a,.8)}
  {const d=G.dom;if(d){const a=Math.min(1,d.t*3,(d.l-d.t)*1.2),y=H(d.x,d.z)+.09;v.flat(d.x,y,d.z,d.r,t*.12,3,'#b8b0ff',.75*a,.8);v.flat(d.x,y,d.z,d.r*.62,-t*.2,3,'#fff0a8',.6*a,.8);v.flat(d.x,y,d.z,d.r*1.05,0,0,'#5a4ac8',.32*a,.7);for(let j=0;j<12;j++){const w=j*2.4,r=d.r*(.25+.7*((j*37)%12)/12);v.dot([d.x+Math.sin(w+t*.1)*r,y+.3+.25*Math.sin(t*2+j),d.z+Math.cos(w+t*.1)*r],.34,4,j%3?'#dfe8ff':'#fff0a8',.9*a,1,t+j)}}}
  if(G.star3)for(let j=0;j<G.star3.n;j++){const a=t*1.6+j*TAU/3;v.dot([P.x+Math.sin(a)*1.3,P.y+2.6+.15*Math.sin(t*3+j),P.z+Math.cos(a)*1.3],.85,4,'#fff0a8',1,1,t*2)}
  if((P.rv||0)>0&&is('sword','guard'))for(let j=0;j<P.rv;j++)v.dot([P.x+(j-1)*.34,P.y+2.15,P.z],.34+(P.rv>2?.08*Math.sin(t*9):0),0,'#ff9a4a',.95,1);
  /* 轉生的人腳下有一圈光，進階之後變兩圈 */{const n=MJ.nova();if(n&&!P.boat&&!P.die){const c=n>1?{guard:'#ffe08a',blade:'#ff9a6a',star:'#a8b8ff',weave:'#8af0d8'}[MJ.cur().rt]:'#fff0c8',y=H(P.x,P.z)+.07,a=n>1?.55:.34;if(P.y-y<.6){v.flat(P.x,y,P.z,n>1?1.05:.8,t*.35,3,c,a,.8);if(n>1)v.flat(P.x,y,P.z,.66,-t*.5,3,'#ffffff',a*.7,.8)}}}
  if(P.hold&&P.chg>.1){const s=stage(),c=['#ffe8d0','#ffd8b0','#ffb070','#fff0a0','#ffffff'][s];v.dot([P.x,P.y+1.1,P.z],.8+s*.5+.1*Math.sin(t*20),0,c,.25+.15*s,1);if(s>2)v.dot([P.x+.3,P.y+1.7,P.z],.7,4,'#ffffff',.9,1,t*6)}
  if(P.cast){const u=P.cast.t/P.cast.T;v.flat(P.x,H(P.x,P.z)+.1,P.z,1+u*.9,t,3,'#a8b8ff',.9,.8);v.flat(P.x,H(P.x,P.z)+.1,P.z,1+u*.5,-t*1.4,3,'#ffffff',.6,.8);v.dot([P.x,P.y+2.2,P.z],.4+u*.9,4,'#c8d4ff',.9,1,t*2)}
  if(P.still)v.dot([P.x+Math.cos(t*2)*.8,P.y+1.7,P.z+Math.sin(t*2)*.8],.4,4,'#dfe8ff',.95,1,t);if(P.shd>0)v.dot([P.x,P.y+.95,P.z],1.7,3,'#8af0d8',.45+.08*Math.sin(t*5),.6);
  for(let j=0;j<Math.floor(P.wk)&&is('sword');j++){const a=t*1.8+j*TAU/3;v.dot([P.x+Math.cos(a)*.75,P.y+1.0,P.z+Math.sin(a)*.75],.32,0,'#ffb050',.8,1);v.dot([P.x+Math.cos(a)*.75,P.y+1.0,P.z+Math.sin(a)*.75],.16,1,'#fff2c0',1,1)}
  for(const m of G.mons)if(!m.dead&&m.le!==undefined&&G.t-m.lt<8&&is('mage'))v.dot([m.x,m.y+(m.hv||0)+2.1*m.s,m.z],.34,4,EC[m.le],.95,1,t*2)}
Object.assign(G,{btnDown:down,btnUp:up,jtry:begin,jend:end,jdraw:draw,elC:EC,jstage:stage});
return{attack,skill,step,tick,guard,auto,use,rng,keep,shot,wick,burn,end,raise}}};
