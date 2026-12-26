/* ===== 晨霧旅團（六之二之二）：弓手、刺客、鈴歌師、機關匠怎麼打 MJ4 =====
   招式編號 25～68。每職一個專屬的東西：弓手的滿弓、刺客的暮印、鈴歌師的曲子、機關匠的零件與爐溫。
   26w5a 開場時綁進去，遇到這四職就先問這裡；機關和飛行物的樣子在 26w5c2。 */
const MJ4={
/* 招式：[動作名, 動作第幾成打中, 幾秒後生效, 整招幾秒, 要多近才放, 沒目標也能放] */
A:{25:['shoot',.38,.24,.60,17],26:['rain',.45,.38,.85,14],27:['back',.38,.20,.62,13],28:['shoot',.38,.55,1.15,24],29:['quick',.38,.12,.35,20],30:['calm',.5,.10,.30,99,1],
31:['put',.45,.20,.45,11,1],32:['put',.45,.20,.45,9,1],33:['put',.45,.20,.45,10,1],34:['vanish',.4,.10,.24,11],35:['flurry',.5,.08,.62,4.4],36:['burst',.45,.22,.50,11],
37:['vanish',.4,.12,.32,99,1],38:['put',.45,.15,.40,99,1],39:['sw2',.38,.24,.55,5],40:['burst',.45,.15,.40,99,1],41:['throw_',.38,.18,.45,11],42:['vanish',.4,.10,.28,99,1],
43:['sing',.4,.35,.80,99,1],44:['boom',.44,.26,.62,6],45:['n0',.42,.18,.45,13],46:['sing',.4,.30,.90,99,1],47:['sing',.4,.20,.60,99,1],48:['sing',.4,.35,.80,10],
49:['ring',.45,.34,.80,5],50:['roll5',.5,.06,.66,5.5],51:['burst',.45,.12,.35,99,1],52:['put',.45,.20,.42,12,1],53:['put',.45,.20,.42,8,1],54:['throw_',.38,.18,.42,13],
55:['put',.45,.30,.60,99,1],56:['put',.45,.20,.45,11,1],57:['put',.45,.20,.45,14],58:['slam',.5,.10,1.75,5],59:['put',.45,.25,.55,99,1],60:['put',.45,.20,.50,99,1],
61:['calm',.5,.10,.35,99,1],62:['put',.45,.25,.55,13],63:['vanish',.4,.12,1.45,10],64:['vanish',.4,.12,.32,99,1],65:['sing',.4,.30,.80,99,1],66:['burst',.45,.15,.40,99,1],67:['put',.45,.20,.50,99,1],68:['put',.45,.20,.50,99,1]},
SONG:[['快板','三個高音','#fff0a0'],['回春','三個中音','#a8f0b0'],['震地','三個低音','#ffb070'],['合奏','高中低都有','#ffb0d8'],['變奏','混在一起','#c8d8ff']],
mine:()=>{const j=MJ.cur().job;return j==='bow'||j==='dusk'||j==='bell'||j==='gear'},
/* 打得遠的：手勢和站位都照遠的算 */far:()=>{const{job:j,rt:r}=MJ.cur();return j==='bow'||r==='leaf'||j==='bell'&&r!=='fist'||r==='turret'},
/* 能按住拉弓 */draw:()=>MJ.is('bow')&&!MJ.is('bow','trapb'),
bind(G,C,K){const {TAU,wrap,lerp}=MG,{H}=MW,R=Math.random,hyp=Math.hypot,{P,S,v,dist,ang,alive,nearest,hurtMon,heal,ring,slash,snd,num,say,big,zap}=C,{each,spark,k_,cool,adv,third}=K,is=MJ.is,A=MJ4.A,ml=()=>MJ.ml(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
Object.assign(P,{cm:0,cmT:0,riv:0,bk:0,hid:0,psn:0,orb:0,lf:5,nt:[],gong:0,anti:0,peal:0,bub:0,prt:3,ht:0,ohe:0,frg:0,lok:0,nx:null});
Object.assign(G,{trp:[],dum:null,smk:null,lfs:[],mec:[],cars:[],pull:null,choir:null,sch:[],petK:1});
const fA=()=>P.f,fwd=(d,f=P.f)=>[P.x+Math.sin(f)*d,P.z+Math.cos(f)*d],hp=()=>G.ST().hp,later=(t,fn)=>G.sch.push([t,fn]),rage=()=>(P.rage>0?.75:1);
/* 被鷹眼標到的多三成 */const D=(m,k,o)=>{if(!m||m.dead)return 0;return hurtMon(m,k*(m.eye>0?1.3:1)*(P.frg>0&&is('gear','forge')?1.3:1),o)};
const area=(x,z,r,k,o)=>each(x,z,r,m=>D(m,k,o)),boom=(x,z,r,k,c,o={})=>{ring(x,z,r,c[0],.45);spark(x,H(x,z)+.6,z,c,16,6);G.sh=Math.max(G.sh,.22);snd(150,.18,'sawtooth',.045);return area(x,z,r,k,Object.assign({kb:3},o))};
/* 最擠的地方 */const crowd=(far,r)=>{let b=null,n=0;const L=G.mons.filter(m=>alive(m)&&m.k!=='wild'&&dist(m,P)<far);for(const m of L){const c=L.filter(q=>dist(q,m)<r).length+(m.B?2:0);if(c>n){n=c;b=m}}return b};
/* ---------- 飛行物：s.j4 是種類 ---------- */
const fly=(j4,f,k,o={})=>{const s=Object.assign({j4,x:P.x+Math.sin(f)*.6,z:P.z+Math.cos(f)*.6,y:P.y+1.55,f,v:27,L:15,k,r:.45,hit:new Set(),pc:0,c:'#e8ffd8',t:0,own:1},o);G.shots.push(s);return s};
const home=(s,dt)=>{const m=s.to;if(!m||m.dead||s.hit.has(m))return;const a=ang(s,m),d=wrap(a-s.f);if(Math.abs(d)<1.5)s.f+=clamp(d,-dt*s.tn,dt*s.tn)};
function shot(s,dt){if(!s.j4)return false;if(s.tn)home(s,dt);const l=s.v*dt;s.x+=Math.sin(s.f)*l;s.z+=Math.cos(s.f)*l;s.L-=l;s.y=lerp(s.y,H(s.x,s.z)+1.1,Math.min(1,dt*5));if(v&&R()<.6)v.spawn({p:[s.x,s.y,s.z],c:s.c,s:.10+(s.bg||0)*.12,l:.28,add:1});
 for(const m of G.mons)if(alive(m)&&!s.hit.has(m)&&hyp(m.x-s.x,m.z-s.z)<s.r+m.r){s.hit.add(m);if(s.sp){s.end=1;boom(s.x,s.z,s.sp,s.k,[s.c,'#ffffff','#ffb060'],{pet:s.pet,nc:s.pet,el:s.el});return true}D(m,s.k*(1+s.hit.size*(s.up||0)-(s.up||0)),{kb:s.kb===undefined?1.2:s.kb,pet:s.pet,nc:s.pet,stun:s.stun,el:s.el});if(s.fn)s.fn(m);if(s.pc>0)s.pc--;else{s.end=1;return true}}
 if(s.L<=0){s.end=1;if(s.sp)boom(s.x,s.z,s.sp,s.k,[s.c,'#ffffff','#ffb060'],{pet:s.pet,nc:s.pet})}return true}
/* ==================== 弓手 ==================== */
const SW=()=>[.58,ml()>=10?.98:.86],sweet=()=>P.chg>=SW()[0]&&P.chg<=SW()[1],
 mul=m=>is('bow','farb')?1+Math.min(.75,Math.max(0,dist(m,P)-3)*.085):1;
/* 放一箭：full 是滿弓 */
function arrow(f,full,m,kk=1){const t=m||{x:P.x+Math.sin(f)*8,z:P.z+Math.cos(f)*8,r:.5},far=is('bow','farb'),q=mul(t),cal=P.cmT>0?1+.5*P.cm:1,k=(full?3.05:1.15)*q*cal*kk;
 fly('arw',f,k,{to:m||null,tn:full?(m&&m.eye>0?6:1.2):3.2,v:full?38:28,L:far?21:16,pc:full?5:0,up:0,bg:full,c:full?'#fff4b0':'#d8f8c0',kb:full?3:1});
 if(full){snd(1180,.10,'triangle',.06);snd(1760,.16,'sine',.045,.04);G.sh=Math.max(G.sh,.16);num(P.x,P.y+2.3,P.z,'滿弓','#fff0a0',1);S.pb=(S.pb|0)+1;if(adv()&&far)for(const s of[-1,1])fly('arw',f+s*.16,.9*q*kk,{v:34,L:18,c:'#c8e8ff'});if(MX.has4(3)&&m)third(m,1)}else snd(760,.06,'triangle',.045)}
function loose(){if(!P.hold)return;const c=P.chg,full=sweet()||P.riv>0,m=P.aimM||nearest(rng()+1);P.hold=0;P.chg=0;if(m)P.f=ang(P,m);P.at={t:.2,T:.52,h:1,hf:.38,cl:['shoot',.38],n:P.an2=(P.an2|0)^1};P.acd=.26*rage();arrow(P.f,full,m,full?1:.7+.5*Math.min(1,c/.6));if(!full&&c>SW()[1])num(P.x,P.y+2.3,P.z,'晚了一點','#c8d2e0',.85)}
const trap=(x,z,k='b',o={})=>{G.trp.push(Object.assign({k,x,z,t:0,l:16,arm:.45},o));while(G.trp.length>14)G.trp.shift()};
const blow=(q,d)=>{if(q.go)return;q.go=1;q.fz=d};
/* ==================== 刺客 ==================== */
/* 站在牠背後嗎 */const behind=m=>P.bk>0||Math.abs(wrap(ang(m,P)-(m.f||0)))>1.9||m.stun>0;
const mark=(m,n)=>{if(!m||m.dead)return;m.mk=Math.min(5,(m.mk||0)+n);m.mkt=9;if(m.mk===5&&!m.mk5){m.mk5=1;snd(880,.10,'sine',.05)}};
/* 一刀 */const stab=(m,k,o)=>{const b=behind(m),h=P.hid>0;let q=k*(b?1.35:1)*(is('dusk','moon')?1.75:is('dusk','leaf')?1.6:1);if(h){q*=4.4;P.hid=0;P.inv=Math.min(P.inv,.15);G.sh=.45;G.hit=.07;num(m.x,m.y+2.5,m.z,'出月','#d8d0ff',1.3);slash(P.f,3,2.4,.9,'#c8c0ff',{l:.3})}else if(b&&!m.bks){m.bks=1;num(m.x,m.y+2.4,m.z,'背刺','#e8b0ff',.9);later(.8,()=>{m.bks=0})}D(m,q,Object.assign({kb:.6},o,h?{lg:1}:{}));mark(m,b?(adv()&&is('dusk','moon')?3:2):1);if(P.psn>0)poison(m)};
const poison=m=>{m.pz=Math.min(6,(m.pz||0)+1);m.pzt=5};
const LM=()=>adv()&&is('dusk','leaf')?7:5;
const leafOut=(f,m)=>{P.lf--;G.lfs.push({x:P.x+Math.sin(f)*.6,z:P.z+Math.cos(f)*.6,f,st:0,L:m?Math.min(10,dist(m,P)+2.2):8.5,t:0,hit:new Set(),sp:R()*6})};
const back1=q=>{if(q.st===1){q.st=2;q.hit=new Set()}};
/* ==================== 鈴歌師 ==================== */
const songK=()=>(ml()>=10?1.3:1)*(adv()&&is('bell','song')?1.5:1);
/* 靈獸一起上：每隻打一下 */
const petsHit=(k,m)=>{const L=S.pets.filter((q,i)=>S.team.includes(i)),lv=q=>(.42+Math.min(S.lv,q.lv)*.006)*(1+.2*(q.st||0));L.forEach((q,i)=>later(.10+i*.16,()=>{const o=G.pets[i]||P,t=m&&!m.dead?m:nearest(13);if(!t)return;if(o!==P){o.act=1;o.f=ang(o,t)}fly('nte',ang(o,t),k*lv(q),{x:o.x,z:o.z,y:(o.y||P.y)+1,to:t,tn:9,v:17,L:16,c:(MD.PET[q.k]||{}).c||'#ffd0e8',pet:1,el:MX.PE[q.k],bg:.6})}))};
function song(n,again){const k=songK()*k_(),t=nearest(9);P.ls=n;const q=MJ4.SONG[n];num(P.x,P.y+2.7,P.z,(again?'再來：':'')+q[0],q[2],1.35);[[784,988,1175],[523,659,784],[262,330,196],[523,784,1046],[440,554,659]][n].forEach((f,i)=>snd(f,.22,'triangle',.05,i*.09));ring(P.x,P.z,3.4,q[2],.55);S.sg=(S.sg|0)+1;
 if(is('bell','fist'))gong(1);
 if(n===0){P.fast=Math.max(P.fast,4*songK());P.rage=Math.max(P.rage||0,4*songK())}else if(n===1){heal(hp()*.09*songK());spark(P.x,P.y+.6,P.z,['#a8f0b0','#ffffff'],14,3)}else if(n===2){boom(P.x,P.z,5,1.9*k,['#ffb070','#ffe0a0'],{kb:7,stun:.8})}else if(n===3){petsHit((is('bell','fist')?.8:1.2)*k,t);if(t)D(t,.9*k,{})}else{if(t){zap(t,3,.9*k,0);D(t,1.1*k,{})}}}
const play1=(n)=>{P.nt.push(n);if(P.nt.length<3)return;const a=P.nt.slice();P.nt=[];later(.14,()=>song(a.every(q=>q===a[0])?a[0]:new Set(a).size===3?3:4))};
/* 自動時想湊哪一首 */const plan=()=>{const n=P.nt,c=G.mons.filter(m=>alive(m)&&m.ag&&dist(m,P)<5).length;if(!n.length)P.wS=P.hp<hp()*.62?1:c>2?2:P.rage>0||!(is('bell','fist'))?3:0;return P.wS===3?[0,1,2].find(q=>!n.includes(q)):P.wS};
const GM=()=>adv()&&is('bell','fist')?4:3,gong=n=>{if(P.gong<GM()){P.gong=Math.min(GM(),P.gong+n);spark(P.x,P.y+1.2,P.z,'#ffd070',5,2)}};
/* ==================== 機關匠 ==================== */
const MMX=()=>adv()&&is('gear','turret')?4:3,MK=()=>(ml()>=10?1.3:1)*k_(),PMX=8;
const build=(k,x,z,o={})=>{if(!(H(x,z)>.3)){x=P.x;z=P.z}const L=G.mec.filter(q=>!q.big);if(L.length>=MMX())G.mec.splice(G.mec.indexOf(L[0]),1);const q=Object.assign({k,x,z,lv:1,t:0,l:26,cd:.5,f:P.f},o);G.mec.push(q);ring(x,z,1.4,'#ffd890',.4);spark(x,H(x,z)+.4,z,['#ffd890','#c8d0d8'],10,3);snd(300,.08,'square',.03);return q};
const nearM=(x,z,r)=>{let b=null,e=r;for(const q of G.mec)if(!q.big){const d=hyp(q.x-x,q.z-z);if(d<e){e=d;b=q}}return b};
const tune=q=>{q.l=Math.max(q.l,q.t+20);if(q.lv<3&&P.prt>0){P.prt--;q.lv++;q.up=.5;num(q.x,H(q.x,q.z)+1.9,q.z,'升到 '+q.lv+' 級','#ffe08a',1);snd(620+q.lv*140,.1,'triangle',.05);spark(q.x,H(q.x,q.z)+.8,q.z,'#ffe08a',10,3)}};
const heat=n=>{if(P.lok>0||P.ohe>0)return;P.ht=Math.min(100,P.ht+n);if(P.ht>=100){P.ohe=adv()?1.5:3;P.ht=0;num(P.x,P.y+2.5,P.z,'過熱！','#ff8050',1.3);snd(140,.4,'sawtooth',.06)}},hk=()=>(1+P.ht/85)*(P.lok>0?1.15:1);
/* ==================== 普攻 ==================== */
const rng=()=>{const{job:j,rt:r}=MJ.cur();return j==='bow'?(r==='farb'?12:r==='trapb'?7.5:9.5):j==='dusk'?(r==='leaf'?7:1.5):j==='bell'?(r==='fist'?1.3:6.8):r==='turret'?8.5:r==='forge'?2.5:1.8},
 keep=()=>{const{job:j,rt:r}=MJ.cur();return j==='bow'?(r==='farb'?[10.5,5.5]:r==='trapb'?[6,3.4]:[8,4.2]):j==='dusk'?(r==='leaf'?[5.6,3.2]:[1.15,.2]):j==='bell'?(r==='fist'?[1.0,.2]:[5.6,3.2]):r==='turret'?[7,3.6]:r==='forge'?[2.1,.35]:[1.55,.35]};
const face=m=>{P.f=ang(P,m)},step=(cl,T,hf,acd,fn,o={})=>{P.at=Object.assign({t:0,T,h:0,hf,cl,n:P.an2=(P.an2|0)^1,fn},o);P.acd=acd*rage();P.an='atk';P.ant=0};
function attack(m){if(P.acd>0||P.hold||P.ohe>0)return true;face(m);const{job:j,rt:r}=MJ.cur(),f=P.f,q=m.dead===false&&!m.hp?null:m;/* 沒有對象時傳進來的是假目標 */
 if(j==='bow'){if(r==='trapb'){P.mc=((P.mc|0)+1)%3;const b=P.mc===0;step(['shoot',.34],.30,.30,.29,()=>{fly('blt',P.f+(R()-.5)*.05,b?1.15:.78,{to:q,tn:4,v:30,L:12.5,c:'#ffe0a8'});snd(980,.04,'square',.022);if(q)third(q,b)},{mg:1});return true}
  step(['quick',.38],.42,.36,.46,()=>arrow(P.f,P.riv>0,q,P.riv>0?.85:1),{mg:1});return true}
 if(j==='dusk'){if(r==='leaf'){if(P.lf<1){if(G.lfs.every(l=>l.st!==1))return true;const l=G.lfs.find(l=>l.st===1);back1(l);P.acd=.3;return true}step(['throw_',.38],.30,.32,.30,()=>{leafOut(P.f,q);snd(1250,.05,'triangle',.03)},{mg:1});return true}
  P.cb=G.t-(P.lt||0)<1?((P.cb|0)+1)%3:0;P.lt=G.t;const i=P.cb;step(['sw'+i,.38],i===2?.40:.30,.34,i===2?.42:.29,()=>{let n=0;slash(P.f,2.2,1.1,1,i===2?'#ffb0e0':'#e0c8ff',{tilt:i?-.5:.5,l:.18});for(const x of G.mons)if((alive(x)||x.k==='wild'&&!(x.dz>0)&&!x.dead)&&dist(x,P)<2.2+x.r&&Math.abs(wrap(ang(P,x)-P.f))<1.2){stab(x,i===2?1.05:.68);n++}if(n){snd(720+i*90,.05,'triangle',.05);if(q)third(q,i===2)}});return true}
 if(j==='bell'){const n=P.nx!==null&&P.nx!==undefined?P.nx:plan();P.nx=null;P.ntl=n;const hz=[784,523,330][n],c=['#fff0a0','#a8f0b0','#ffb070'][n];
  if(r==='fist'){P.cb=((P.cb|0)+1)%3;const i=P.cb;step(['sw'+i,.36],.28,.34,.28,()=>{let h=0;for(const x of G.mons)if((alive(x)||x.k==='wild'&&!(x.dz>0)&&!x.dead)&&dist(x,P)<2.0+x.r&&Math.abs(wrap(ang(P,x)-P.f))<1.0){D(x,.66,{kb:.8});h++}ring(P.x+Math.sin(P.f)*1.3,P.z+Math.cos(P.f)*1.3,P.peal>0?3.2:.9,c,.25);if(P.peal>0)area(P.x+Math.sin(P.f)*1.3,P.z+Math.cos(P.f)*1.3,3.2,.55*k_(),{nc:1});snd(hz,.12,'triangle',.05);if(h){play1(n);if(q)third(q,i===2)}});return true}
  step(['n'+n,.42],.46,.38,r==='song'?.52:.44,()=>{snd(hz,.22,'triangle',.05);snd(hz*2.01,.3,'sine',.03);play1(n);fly('nte',P.f,r==='song'?.75:1.0,{to:q,tn:6,v:16,L:10,c,kb:n===2?3:1})},{mg:1});return true}
 if(r==='turret'){step(['shoot',.36],.62,.34,.92,()=>{fly('bal',P.f,1.45,{to:q,tn:1.6,v:17,L:11,sp:1.6,bg:1,c:'#ffd070',r:.5});G.sh=Math.max(G.sh,.12);snd(170,.12,'sawtooth',.05);part(.22)},{mg:1});return true}
 if(r==='forge'){P.cb=((P.cb|0)+1)%2;const i=P.cb;step(['sw'+i,.38],.62,.36,.78,()=>{const n=hits(3.2,1.5,1.75*hk(),{kb:5,el:P.frg>0?0:undefined});slash(P.f,3.2,1.5,.9,P.ht>60?'#ff7a3a':'#ffc080',{l:.3});snd(200,.12,'sawtooth',.05);if(n){heat(13);G.hit=.06;G.sh=Math.max(G.sh,.24);if(q)third(q,i)}});return true}
 P.cb=((P.cb|0)+1)%3;const i=P.cb;step(['sw'+i,.38],.46,.36,.50,()=>{const n=hits(2.5,1.25,i===2?1.5:1.0,{kb:3});slash(P.f,2.6,1.2,.9,'#ffd890',{l:.26});snd(320,.08,'square',.03);if(n)part(.4);const[x,z]=fwd(1.4),b=nearM(x,z,2.2);if(b)tune(b);if(q&&n)third(q,i===2)});return true}
const hits=(r,w,k,o)=>{let n=0;for(const q of G.mons)if((alive(q)||q.k==='wild'&&!(q.dz>0)&&!q.dead)&&dist(q,P)<r+q.r&&Math.abs(wrap(ang(P,q)-P.f))<w){D(q,k,o);n++}return n},part=c=>{if(R()<c&&P.prt<PMX){P.prt++;if(v)v.spawn({p:[P.x,P.y+1.6,P.z],v:[0,2,0],c:'#ffd890',s:.22,l:.6,k:4,add:1})}};
/* ==================== 招式 ==================== */
const NO={31:0};function ready(i){if(i===36&&!G.mons.some(m=>alive(m)&&m.mk>0&&dist(m,P)<11))return'還沒有暮印，先砍幾刀';if(i===40&&!G.lfs.some(l=>l.st===1))return'地上沒有飛刃';if(i===52||i===53){if(P.prt<1)return'沒有零件了，打怪會掉'}if(i===55&&!G.mec.some(q=>!q.big))return'要先擺機關';if(i===67&&!G.mec.length)return'要先擺機關';if(i===49&&P.gong<1)return'還沒有存到鐘聲';if(i===58&&P.ht<15)return'爐子還不夠熱';if(i===59&&P.ht<10&&!(P.ohe>0))return'爐子是冷的';if(i===65&&P.ls===undefined)return'還沒唱過曲子';return NO[i]}
function skill(i){const a=A[i],c=P.aimM&&dist(P.aimM,P)-P.aimM.r<a[4]?P.aimM:nearest(a[4]);if(!c&&!a[5]&&!P.man)return false;const n=ready(i);if(n){if(P.man)say(n,'#ffe0b0',16);return false}if(P.ohe>0&&i!==59)return false;P.at=null;P.hold=0;P.chg=0;P.hn=0;if(c)P.f=ang(P,c);P.tm=c;P.kk=1;P.kr=1;P.sk[i]=cool(i);P.si=i;P.t=0;P.an='s'+i;P.ant=0;P.st='skill';P.j4n=0;if(MX.has2(0)&&MX.has4(0))heal(hp()*.08);const f=[523,587,659,740,784,880][i%6];snd(f,.2,'triangle',.05);snd(f*2,.24,'sine',.035,.05);
 if(i===27){P.inv=Math.max(P.inv,.5)}if(i===34||i===63)P.inv=Math.max(P.inv,.45);if(i===63)P.inv=1.5;return true}
/* 每一格：回傳 true 表示這四職的招式處理好了 */
function stepS(dt){const i=P.si,a=A[i];if(!a)return false;
 if(i===27){/* 往後跳 */const s=Math.max(0,.45-P.t)*24*dt,[x,z]=MW.step(P.x,P.z,-Math.sin(P.f)*s,-Math.cos(P.f)*s,.36);P.x=x;P.z=z}
 if(i===50&&P.t<.5){const s=5.4*dt,m=P.tm;if(!m||m.dead||dist(m,P)>1+m.r){const[x,z]=MW.step(P.x,P.z,Math.sin(P.f)*s,Math.cos(P.f)*s,.36);P.x=x;P.z=z}}
 if(!P.hn&&P.t>a[2]){P.hn=1;go(i)}
 if(P.hn&&(i===35||i===50||i===58||i===63))multi(i);
 if(P.t>a[3]){P.st='';if(i===58){P.ht=0}}return true}
function multi(i){const n=P.j4n,k=k_(),m=P.tm&&!P.tm.dead?P.tm:P.tm=nearest(i===63?12:6);
 if(i===35&&n<5&&P.t>.08+n*.10){P.j4n++;if(m&&dist(m,P)<4.4+m.r){stab(m,.72*k);snd(800+n*80,.05,'triangle',.05)}const[x,z]=fwd(1.3);spark(x,P.y+1,z,'#f0c0ff',4,4)}
 else if(i===50&&n<5&&P.t>.06+n*.11){P.j4n++;const c=hits(2.4,1.3,.80*k,{kb:.5}),t=n%3;if(c&&n<3)play1(P.wS===1||P.wS===2||P.wS===0?P.wS:t);if(P.peal>0)area(...fwd(1.2),3,.5*k,{nc:1});snd([523,659,784][t],.1,'triangle',.05);const[x,z]=fwd(1.4);ring(x,z,1,'#ffc080',.2)}
 else if(i===58&&n<5&&P.t>.28+n*.335){P.j4n++;const u=P.ht/100,[x,z]=fwd(1.8);G.sh=Math.max(G.sh,.5);G.hit=.05;boom(x,z,3.4+u,(1.5+3.2*u)*k,['#ff7a3a','#ffd070','#ffffff'],{el:0,eb:26,kb:2});G.fx.push({k:'crack',x,z,f:R()*6,r:2.6,t:0,l:.8})}
 else if(i===63&&n<10&&P.t>.12+n*.125){P.j4n++;const t=n%3===2&&G.mons.filter(q=>alive(q)&&dist(q,P)<9)[R()*3|0]||m;if(t&&!t.dead){const w=n*2.4,x=t.x+Math.sin(w)*(t.r+.9),z=t.z+Math.cos(w)*(t.r+.9);if(MW.walk(x,z)){P.x=x;P.z=z}P.f=ang(P,t);G.fx.push({k:'zap',a:[t.x-Math.sin(w)*2,t.y+1.6,t.z-Math.cos(w)*2],b:[t.x+Math.sin(w)*2,t.y+.6,t.z+Math.cos(w)*2],t:0,l:.25,c:'#c8b8ff'});D(t,1.05*k,{});mark(t,1);snd(900+n*50,.05,'triangle',.05)}}}
function go(i){const k=k_(),m=P.tm&&!P.tm.dead?P.tm:nearest(A[i][4]),tx=m?m.x:fwd(4)[0],tz=m?m.z:fwd(4)[1];
 switch(i){
 case 25:fly('arw',P.f,2.3*k*(m?mul(m):1),{v:36,L:20,pc:12,up:.12,r:.8,bg:1,c:'#c8ffa0',kb:3});G.sh=Math.max(G.sh,.2);break;
 case 26:{const c=crowd(14,3.6)||m,x=c?c.x:tx,z=c?c.z:tz;ring(x,z,3.8,'#a8e080',.8);for(let j=0;j<9;j++)later(.28+j*.09,()=>{const a=R()*TAU,r=3.2*Math.sqrt(R()),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;G.fx.push({k:'fall',x:X,z:Z,t:0,l:.22,c:'#d8ffb0'});area(X,Z,1.9,.72*k,{kb:.5});snd(700+R()*300,.04,'triangle',.02)});break}
 case 27:arrow(P.f,1,m,.85*k);break;
 case 28:{const d=m?dist(m,P):10;G.fx.push({k:'beam',x:P.x,z:P.z,f:P.f,L:24,w:.34,t:0,l:.55,c:'#fff0b0'});fly('arw',P.f,6.6*k*(m?mul(m):1),{to:m,tn:7,v:46,L:26,pc:3,up:-.2,r:.8,bg:2,c:'#fff4c0',kb:6,stun:1.2});G.sh=.6;G.hit=.06;snd(110,.3,'sawtooth',.06);if(d>10)num(P.x,P.y+2.5,P.z,'夠遠','#c8e8ff',1);break}
 case 29:{const L=G.mons.filter(q=>alive(q)&&dist(q,P)<20).sort((a,b)=>(b.B?1e9:b.hp)-(a.B?1e9:a.hp)).slice(0,3);for(const q of L){q.eye=10;ring(q.x,q.z,1.2+q.r,'#a8d8ff',.6)}break}
 case 30:P.cmT=8;P.cm=.4;ring(P.x,P.z,2,'#c8d8f0',.6);break;
 case 31:{const n=adv()&&is('bow','trapb')?4:3,f=m?ang(P,m):P.f,d=m?Math.min(7,dist(m,P)*.7):4,X=P.x+Math.sin(f)*d,Z=P.z+Math.cos(f)*d;for(let j=0;j<n;j++){const a=f+j/n*TAU;trap(X+Math.sin(a)*1.7,Z+Math.cos(a)*1.7,'b',{k_:k*(n>3?1.2:1)})}snd(420,.1,'square',.03);break}
 case 32:{const f=m?ang(P,m):P.f,d=m?Math.min(4,dist(m,P)*.55):3,X=P.x+Math.sin(f)*d,Z=P.z+Math.cos(f)*d;trap(X,Z,'w',{a:[X+Math.cos(f)*3.4,Z-Math.sin(f)*3.4],b:[X-Math.cos(f)*3.4,Z+Math.sin(f)*3.4],n:6,l:12,arm:.15,k_:k,hs:new Set()});break}
 case 33:{const f=m?ang(P,m):P.f,d=m?Math.min(6,dist(m,P)*.8):4;G.dum={x:P.x+Math.sin(f)*d,z:P.z+Math.cos(f)*d,t:0,l:7,n:0,k:k,f};ring(G.dum.x,G.dum.z,2,'#f0d060',.5);break}
 case 34:{if(!m)break;const f=(m.f===undefined?ang(P,m):m.f)+Math.PI,x=m.x+Math.sin(f)*(m.r+.95),z=m.z+Math.cos(f)*(m.r+.95),ok=MW.walk(x,z)&&Math.abs(H(x,z)-P.y)<3.5;spark(P.x,P.y+.9,P.z,['#8a6ab0','#3a3050'],10,3);if(ok){P.x=x;P.z=z;P.y=H(x,z)}P.f=ang(P,m);P.bk=1.8;if(!m.B)m.stun=Math.max(m.stun||0,.5);stab(m,1.2*k);snd(1100,.08,'triangle',.05);break}
 case 36:{let n=0;for(const q of G.mons)if(alive(q)&&q.mk>0&&dist(q,P)<11){const c=q.mk;q.mk=0;q.mk5=0;n+=c;later(R()*.10,()=>{if(q.dead)return;G.fx.push({k:'zap',a:[q.x-.9,q.y+1.9,q.z],b:[q.x+.9,q.y+.3,q.z],t:0,l:.3,c:'#ff80c0'});G.fx.push({k:'zap',a:[q.x+.9,q.y+1.9,q.z],b:[q.x-.9,q.y+.3,q.z],t:0,l:.3,c:'#ff80c0'});D(q,(.80*c+(c>4?1.3*(ml()>=10?1.3:1):0))*k,{kb:2});spark(q.x,q.y+.9,q.z,['#ff80c0','#c890e8'],6+c*2,5)})}if(n)num(P.x,P.y+2.4,P.z,'引爆 '+n+' 印','#ff9ad0',1.1);G.sh=Math.max(G.sh,.15+n*.03);snd(262,.3,'sawtooth',.05);break}
 case 37:P.hid=3;P.inv=Math.max(P.inv,3);P.bk=3;spark(P.x,P.y+1,P.z,['#a8a0ff','#282040'],22,4);G.tele=G.tele.filter(t=>t.m&&t.m.B);break;
 case 38:G.smk={x:P.x,z:P.z,r:4.6,t:0,l:6.5,k:0};spark(P.x,P.y+.4,P.z,['#b8b0c8','#8a84a0'],26,6);break;
 case 39:if(m){const u=m.hp/m.mhp,lo=u<(m.B?.25:.4);P.f=ang(P,m);slash(P.f,3.4,2,.9,lo?'#ff4a7a':'#ffb0c8',{l:.34,vt:1});G.hit=.07;stab(m,(lo?6.6:3.0)*k);if(lo)num(m.x,m.y+2.7,m.z,'處決','#ff6a8a',1.3);if(m.dead){P.sk[39]=.6;P.hid=Math.max(P.hid,.01)}}break;
 case 40:{let n=0;for(const l of G.lfs)if(l.st===1){back1(l);n++}if(n)num(P.x,P.y+2.4,P.z,n+' 片回來了','#c0f0a0',1);snd(1320,.2,'triangle',.05);break}
 case 41:{const L=G.mons.filter(q=>alive(q)&&dist(q,P)<11&&Math.abs(wrap(ang(P,q)-P.f))<1).sort((a,b)=>dist(a,P)-dist(b,P)).slice(0,4);for(const q of L){G.fx.push({k:'zap',a:[P.x,P.y+1.1,P.z],b:[q.x,q.y+.8,q.z],t:0,l:.4,c:'#e8fff0'});if(!q.B){const f=ang(q,P),d=Math.max(0,dist(q,P)-2);q.kx=Math.sin(f)*d*6;q.kz=Math.cos(f)*d*6}D(q,1.1*k,{stun:.9});mark(q,1)}break}
 case 42:P.psn=8;ring(P.x,P.z,1.8,'#90d060',.6);break;
 case 43:heal(hp()*.20*songK());ring(P.x,P.z,4,'#ffe0a0',.8);spark(P.x,P.y+.5,P.z,['#ffe0a0','#a8f0b0','#ffffff'],24,4);for(const p of G.pets)p.cd=Math.min(p.cd,.2);break;
 case 44:boom(P.x,P.z,5.4,2.4*k,['#ffd070','#ffffff'],{kb:9,stun:.8});ring(P.x,P.z,3,'#ffffff',.4);snd(330,.5,'triangle',.07);break;
 case 45:petsHit(1.9*k*(is('bell','song')?1.5:1),m);break;
 case 46:G.choir={t:0,n:0,k};big('大合唱','今天沒有人走音，只有一隻','#ffe8b0');break;
 case 47:P.bub=hp()*.38;P.bubT=9;ring(P.x,P.z,2.2,'#fff0c0',.7);break;
 case 48:{const n=each(P.x,P.z,9,q=>{if(q.B)q.slow=Math.max(q.slow,5);else{q.stun=Math.max(q.stun||0,3.6);q.slp=3.6}D(q,.5*k,{nc:1,kb:0})});ring(P.x,P.z,9,'#b0c0ff',.9);if(n)num(P.x,P.y+2.5,P.z,'晚安','#c8d0ff',1.2);break}
 case 49:{const n=P.gong;P.gong=0;const[x,z]=fwd(1.8);G.sh=.5+n*.1;G.hit=.08;boom(x,z,3.2+n*.7,(1.4+1.35*n)*k,['#ffd070','#ffffff','#ff9a5a'],{kb:6,stun:.5+.3*n});for(let j=1;j<=n;j++)later(j*.13,()=>ring(x,z,2+j*1.6,'#ffe8a8',.5));snd(196,.7,'triangle',.09);snd(392,.6,'sine',.05,.03);num(x,P.y+2.6,z,'噹'+'——'.slice(0,1+n/2|0),'#ffe08a',1.4);break}
 case 51:P.anti=6;ring(P.x,P.z,1.9,'#f0b080',.6);break;
 case 52:{P.prt--;const f=m?ang(P,m):P.f,d=m&&dist(m,P)>4?2.4:1.6;build('gun',P.x+Math.sin(f)*d,P.z+Math.cos(f)*d);break}
 case 53:{P.prt--;const f=m?ang(P,m):P.f,d=m?Math.min(3,dist(m,P)*.6):2;build('pad',P.x+Math.sin(f)*d,P.z+Math.cos(f)*d);break}
 case 54:{const c=m||{x:tx,z:tz},b=nearM(c.x,c.z,5);if(b){const x=b.x,z=b.z,l=b.lv;G.mec.splice(G.mec.indexOf(b),1);later(.12,()=>boom(x,z,4.2,(2.6+1.3*l)*MK(),['#ffa050','#ffe08a','#ffffff'],{kb:5,stun:.6}));num(x,H(x,z)+2,z,'引爆','#ffb070',1.2);P.prt=Math.min(PMX,P.prt+1)}else fly('bal',P.f,2.1*k,{to:m,tn:2,v:18,L:12,sp:2.4,bg:.8,c:'#ffa060'});break}
 case 55:{const L=G.mec.filter(q=>!q.big);let n=0,x=0,z=0;for(const q of L){n+=q.lv;x+=q.x;z+=q.z}x/=L.length;z/=L.length;for(const q of L)spark(q.x,H(q.x,q.z)+.6,q.z,'#fff0a0',10,4);G.mec=[];const b=build('gun',x,z,{big:1,lv:Math.max(3,n),l:15});b.up=.8;big('砲城','所有零件都想當砲管','#fff0a0');break}
 case 56:G.pull={x:tx,z:tz,t:0,l:5,k:0};ring(tx,tz,5.5,'#a0c0ff',.8);break;
 case 57:G.cars.push({x:P.x,z:P.z,f:P.f,t:0,to:m,k});break;
 case 58:break;
 case 59:{const h=P.ohe>0?100:P.ht;heal(hp()*(.05+h*.0026));P.ht=0;P.ohe=0;ring(P.x,P.z,3,'#c8f0ff',.6);spark(P.x,P.y+.6,P.z,['#ffffff','#c8f0ff'],26,4);snd(900,.5,'sawtooth',.02);break}
 case 60:P.frg=8;heat(20);spark(P.x,P.y+1.2,P.z,['#ffb050','#ffffff'],18,5);snd(1400,.1,'triangle',.06);snd(1400,.1,'triangle',.06,.18);break;
 case 61:P.riv=5;ring(P.x,P.z,2.4,'#fff0c0',.7);break;
 case 62:{const L=G.mons.filter(q=>alive(q)&&dist(q,P)<14).slice(0,8);L.forEach((q,j)=>{trap(q.x,q.z,'b',{arm:0,k_:1.35*k});blow(G.trp[G.trp.length-1],.35+j*.10)});for(const q of G.trp)if(!q.go&&q.k==='b')blow(q,.9);break}
 case 64:P.orb=8;P.orbT=0;break;
 case 65:for(let j=0;j<3;j++)later(.1+j*.75,()=>song(P.ls,1));break;
 case 66:P.peal=8;ring(P.x,P.z,4,'#ffe090',.7);break;
 case 67:G.mec.forEach((q,a)=>{for(let j=0;j<8;j++)later(.1+j*.13+a*.03,()=>{q.k==='gun'?fire(q,1.1):boom(q.x,q.z,2.6,.8*MK(),['#90d8e0','#ffffff'],{kb:5})})});G.sh=.4;break;
 case 68:P.lok=6;P.ohe=0;P.ht=100;ring(P.x,P.z,3,'#ff9040',.7);break;}}
/* 砲台打一發 */
const fire=(q,k=1)=>{let m=null,e=q.big?14:9.5;for(const x of G.mons)if(alive(x)&&x.k!=='wild'){const d=hyp(x.x-q.x,x.z-q.z)-x.r;if(d<e){e=d;m=x}}if(!m)return false;q.f=ang(q,m);q.kick=1;const s=fly('bal',q.f,(q.big?1.35+.07*q.lv:.42+.19*q.lv)*(is('gear','turret')?1.35:1)*MK()*k,{x:q.x+Math.sin(q.f)*.6,z:q.z+Math.cos(q.f)*.6,y:H(q.x,q.z)+(q.big?1.7:1.0),to:m,tn:4,v:20,L:q.big?16:12,c:q.big?'#fff0a0':'#ffd890',bg:q.big?1.4:.3});if(q.big)s.sp=1.9;s.pet=0;snd(q.big?140:420,.07,'square',.022);return true};
/* ==================== 每一格 ==================== */
let was='';
function tick(dt,moved,fight){const{job:j,rt:r}=MJ.cur(),key=j+r;if(key!==was){was=key;clear()}if(!MJ4.mine())return;
 for(const q of G.sch)q[0]-=dt;const go_=G.sch.filter(q=>q[0]<=0);if(go_.length){G.sch=G.sch.filter(q=>q[0]>0);go_.forEach(q=>q[1]())}
 for(const n of['cmT','riv','bk','hid','psn','orb','anti','peal','ohe','frg','lok','bubT'])if(P[n]>0)P[n]=Math.max(0,P[n]-dt);if(!(P.bubT>0))P.bub=0;G.petK=r==='song'?1.35:j==='bell'?1.25:1;
 for(const m of G.mons){if(m.dead){if(!m.j4d){m.j4d=1;if(j==='gear'&&dist(m,P)<16)part(m.B||m.E?1:.75)}continue}if(m.eye>0)m.eye-=dt;if(m.mkt>0){m.mkt-=dt;if(m.mkt<=0){m.mk=0;m.mk5=0}}if(m.pzt>0){m.pzt-=dt;m.pzk=(m.pzk||.5)-dt;if(m.pzk<=0){m.pzk=.5;hurtMon(m,.13*m.pz*k_(),{nc:1,el:3,eb:4,quiet:1});if(v)v.spawn({p:[m.x,m.y+1,m.z],v:[0,1,0],c:'#a0e070',s:.2,l:.6,k:4})}if(m.pzt<=0)m.pz=0}if(m.slp>0)m.slp-=dt}
 if(j==='bow'){if(P.hold){if(P.tap)P.man=Math.max(P.man,1);const a=sweet(),w=nearest(rng()+2);if(w)P.f=ang(P,w);P.chg+=dt*(P.rage>0?1.3:1);if(!a&&sweet()){snd(1320,.06,'sine',.06);spark(P.x+Math.sin(P.f)*.7,P.y+1.2,P.z+Math.cos(P.f)*.7,'#ffffff',7,3)}if(P.st!==''||P.die){P.hold=0;P.chg=0}}
  if(P.cmT>0)P.cm=moved>.02?Math.max(0,P.cm-dt*1.5):Math.min(1,P.cm+dt*.45);
  for(const q of G.trp){q.t+=dt;if(q.go){q.fz-=dt;if(q.fz<=0){q.end=1;boom(q.x,q.z,2.7,2.7*(q.k_||1),['#ffb060','#ffe8a0','#ffffff'],{kb:4,stun:.5});for(const o of G.trp)if(o!==q&&o.k==='b'&&!o.go&&hyp(o.x-q.x,o.z-q.z)<5)blow(o,.14)}continue}if(q.t<q.arm)continue;for(const m of G.mons){if(!alive(m)||m.k==='wild')continue;if(q.k==='b'){if(hyp(m.x-q.x,m.z-q.z)<1.1+m.r){blow(q,.02);break}}else if(!q.hs.has(m)){const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],u=clamp(((m.x-q.a[0])*dx+(m.z-q.a[1])*dz)/(dx*dx+dz*dz),0,1);if(hyp(m.x-q.a[0]-dx*u,m.z-q.a[1]-dz*u)<.45+m.r){q.hs.add(m);D(m,1.3*(q.k_||1),{stun:1.8});if(m.B)m.slow=Math.max(m.slow,3);num(m.x,m.y+2.3,m.z,'絆倒','#ffe0a0',1);if(--q.n<=0){q.end=1;break}}}}if(q.t>q.l)q.end=1}G.trp=G.trp.filter(q=>!q.end);
  const d=G.dum;if(d){d.t+=dt;d.n-=dt;if(d.n<=0){d.n=.55;d.hit=1;each(d.x,d.z,8,m=>{if(m.B||m.k==='wild')return;const f=ang(m,d),l=Math.max(0,dist(m,d)-1.4);m.kx=Math.sin(f)*Math.min(5,l*3);m.kz=Math.cos(f)*Math.min(5,l*3);m.stun=Math.max(m.stun||0,.60);m.f=f;m.act=1})}d.hit=Math.max(0,(d.hit||0)-dt*4);if(d.t>d.l){G.dum=null;boom(d.x,d.z,4.2,3.0*d.k,['#f0d060','#ffb060','#ffffff'],{kb:5})}}}
 if(j==='dusk'){if(r==='leaf'){for(const l of G.lfs){l.t+=dt;if(l.st===1){if(l.t>(P.hp>0?3.2:1)||hyp(l.x-P.x,l.z-P.z)<1.2){back1(l)}continue}if(l.st===2)l.f=Math.atan2(P.x-l.x,P.z-l.z);const s=(l.st?26:22)*dt;l.x+=Math.sin(l.f)*s;l.z+=Math.cos(l.f)*s;for(const m of G.mons)if((alive(m)||m.k==='wild'&&!(m.dz>0)&&!m.dead)&&!l.hit.has(m)&&hyp(m.x-l.x,m.z-l.z)<.6+m.r){l.hit.add(m);stab(m,l.st?.92:.72)}if(l.st===0){l.L-=s;if(l.L<=0){l.st=1;l.t=0}}else if(hyp(l.x-P.x,l.z-P.z)<.9||l.t>9){l.end=1;P.lf=Math.min(LM(),P.lf+1)}}G.lfs=G.lfs.filter(l=>!l.end);if(!G.lfs.length&&P.lf<LM())P.lf=LM();
   if(P.orb>0){P.orbT-=dt;if(P.orbT<=0){P.orbT=.34;area(P.x,P.z,3.2,.62*k_(),{nc:1,kb:0})}}}
  const s=G.smk;if(s){s.t+=dt;s.k-=dt;if(s.k<=0){s.k=.5;each(s.x,s.z,s.r,m=>{m.slow=Math.max(m.slow,1)})}if(v&&R()<.7){const a=R()*TAU,q=s.r*Math.sqrt(R());v.spawn({p:[s.x+Math.cos(a)*q,H(s.x,s.z)+.5,s.z+Math.sin(a)*q],v:[0,.3,0],c:'#a8a0b8',s:1.5,gr:.5,a:.34,l:1.6,k:8})}if(s.t>s.l)G.smk=null}}
 if(j==='bell'){const c=G.choir;if(c){c.t+=dt;if(c.t>.35+c.n*.42){const L=S.pets,q=L[c.n%L.length],m=G.mons.filter(m=>alive(m)&&m.k!=='wild'&&dist(m,P)<14);snd([523,659,784,988,784,659][c.n%6],.2,'triangle',.05);if(q&&m.length){const t=m[R()*m.length|0],a=c.n*1.3;fly('nte',ang(P,t),(.70+Math.min(S.lv,q.lv)*.009)*(1+.2*(q.st||0))*c.k*songK(),{x:P.x+Math.sin(a)*2.4,z:P.z+Math.cos(a)*2.4,y:P.y+2,to:t,tn:9,v:18,L:18,c:(MD.PET[q.k]||{}).c||'#ffe0a0',pet:1,bg:1,sp:2})}if(++c.n>17)G.choir=null}}}
 if(j==='gear'){if(!fight&&P.ht>0&&!(P.lok>0))P.ht=Math.max(0,P.ht-dt*9);else if(P.ht>0&&!(P.lok>0))P.ht=Math.max(0,P.ht-dt*2);if(P.lok>0)P.ht=100;else if(P.ht>=100)P.ht=70;if(P.ohe>0){P.acd=Math.max(P.acd,.05);if(v&&R()<.6)v.spawn({p:[P.x+(R()-.5)*.6,P.y+1.4,P.z],v:[0,1.6,0],c:'#e8e8f0',s:.7,gr:.8,a:.4,l:.9,k:8});if(adv()){P.oht=(P.oht||0)-dt;if(P.oht<=0){P.oht=.35;area(P.x,P.z,3.4,.8*k_(),{el:0,nc:1});ring(P.x,P.z,3.4,'#ff8a4a',.3)}}}
  P.prT=(P.prT||0)+dt;if(P.prT>7&&P.prt<2){P.prT=0;P.prt++}
  for(const q of G.mec){q.t+=dt;q.cd-=dt;q.kick=Math.max(0,(q.kick||0)-dt*5);q.up=Math.max(0,(q.up||0)-dt);if(q.k==='gun'){if(q.cd<=0)q.cd=fire(q)?(q.big?.62:1.05-.12*q.lv):.3}else{if(q.cd<=0){let h=0;each(q.x,q.z,1.3+.2*q.lv,m=>{if(m.k==='wild')return;h=1;if(!m.B){const f=ang(P,m);m.kx=Math.sin(f)*13;m.kz=Math.cos(f)*13}D(m,(1.0+.4*q.lv)*MK(),{stun:1})});if(hyp(P.x-q.x,P.z-q.z)<1&&P.mv>.4){P.fast=Math.max(P.fast,2.2);h=1}if(h){q.cd=1.3;q.kick=1;snd(520,.12,'sine',.05)}}}if(q.t>q.l||hyp(q.x-P.x,q.z-P.z)>34)q.end=1}G.mec=G.mec.filter(q=>!q.end);
  const u=G.pull;if(u){u.t+=dt;u.k-=dt;if(u.k<=0){u.k=.3;each(u.x,u.z,7,m=>{if(m.B||m.k==='wild')return;const f=ang(m,u),d=Math.max(0,dist(m,u)-.8);m.kx=Math.sin(f)*Math.min(7,d*3);m.kz=Math.cos(f)*Math.min(7,d*3);m.slow=Math.max(m.slow,.8)})}if(u.t>u.l){G.pull=null;boom(u.x,u.z,3.2,1.6*MK(),['#a0c0ff','#ffffff'])}}
  for(const c of G.cars){c.t+=dt;if(!c.to||c.to.dead)c.to=nearest(16);if(c.to)c.f+=clamp(wrap(ang(c,c.to)-c.f),-dt*7,dt*7);const[x,z]=MW.step(c.x,c.z,Math.sin(c.f)*9*dt,Math.cos(c.f)*9*dt,.3);c.x=x;c.z=z;if(v&&R()<.5)v.spawn({p:[c.x,H(c.x,c.z)+.2,c.z],c:'#e8d8c0',s:.3,a:.4,l:.4,k:8});if(c.t>4||c.to&&dist(c,c.to)<.7+c.to.r){c.end=1;boom(c.x,c.z,3.6,3.6*MK(),['#ff8a60','#ffe08a','#ffffff'],{kb:6,stun:.8})}}G.cars=G.cars.filter(c=>!c.end)}}
function clear(){G.trp=[];G.dum=G.smk=G.pull=G.choir=null;G.lfs=[];G.mec=[];G.cars=[];G.sch=[];G.petK=1;Object.assign(P,{cm:0,cmT:0,riv:0,bk:0,hid:0,psn:0,orb:0,lf:LM(),nt:[],gong:0,anti:0,peal:0,bub:0,bubT:0,prt:4,ht:0,ohe:0,frg:0,lok:0})}
/* 被打到：回傳剩下的傷害 */
function guard(d,t){const m=t&&t.m;if(P.bub>0){const a=Math.min(P.bub,d);P.bub-=a;d-=a;num(P.x,P.y+2.2,P.z,'光幕','#fff0c0',.9);if(P.bub<=0){P.bubT=0;boom(P.x,P.z,4,1.4*k_(),['#fff0c0','#ffffff'],{kb:6})}if(d<=0)return-1}
 if(P.anti>0){gong(1);if(m)D(m,1.8*k_(),{nc:1});ring(P.x,P.z,2.4,'#f0b080',.3);snd(294,.3,'triangle',.05);d*=.65}if(G.smk&&hyp(P.x-G.smk.x,P.z-G.smk.z)<G.smk.r){if(R()<.55){num(P.x,P.y+2.2,P.z,'沒打到','#d8d0e8',.9);return-1}d*=.7}if(P.hold&&P.chg>.15&&!is('bow','farb'))P.chg=Math.min(P.chg,.2);return d}
/* ==================== 自動 ==================== */
function use(i,t,c,d){const B=t.B||t.E||t.hp>G.ST().atk*3.2;switch(i){case 25:return d<14&&(c>1||B);case 26:return c>1||B;case 27:return d<3.2;case 28:return B&&d>3;case 29:return B&&!(t.eye>0);case 30:return B&&d>5;case 31:return d<9;case 32:return d<7&&c>0&&!t.B;case 33:return c>1||P.hp<hp()*.5;
 case 34:return d>1.6||!behind(t);case 35:return d<3&&(B||c>1);case 36:return(t.mk||0)>=5||G.mons.filter(m=>alive(m)&&m.mk>2&&dist(m,P)<11).length>1;case 37:return B&&d<6||P.hp<hp()*.45;case 38:return P.hp<hp()*.6||c>2;case 39:return d<3.2&&(t.hp/t.mhp<(t.B?.25:.4)||t.B&&P.hid>0);
 case 40:return P.lf<2&&G.lfs.filter(l=>l.st===1).length>2;case 41:return!t.B&&d>4&&c<2||c>2;case 42:return B;case 43:return P.hp<hp()*.58;case 44:return c>1&&d<4.5||B&&d<3;case 45:return B||c>1;case 46:return B||c>2;case 47:return P.hp<hp()*.75||t.B;case 48:return c>2||P.hp<hp()*.4&&!t.B;
 case 49:return P.gong>=GM()&&d<4;case 50:return d<4.5&&(B||c>1);case 51:return!!G.dg||t.B;case 52:return d<11&&(G.mec.filter(q=>!q.big).length<MMX());case 53:return P.prt>2&&d<4&&!t.B&&!G.mec.some(q=>q.k==='pad');case 54:return!G.mec.some(q=>!q.big&&q.t<q.l*.6)&&(B||c>1);
 case 55:return(t.B||c>2)&&G.mec.filter(q=>!q.big).length>=2&&!G.mec.some(q=>q.big);case 56:return c>1&&!G.pull;case 57:return B||c>1;case 58:return P.ht>72&&d<3.6;case 59:return P.ohe>0||P.ht>50&&P.hp<hp()*.5;case 60:return B&&d<4;
 case 61:return B;case 62:return c>1||B;case 63:return B&&d<8;case 64:return c>1||B;case 65:return P.ls!==undefined&&(P.ls!==1||P.hp<hp()*.6)&&(B||c>1);case 66:return B||c>2;case 67:return G.mec.length>1&&(B||c>1);case 68:return B&&P.ht>40}return false}
/* 回傳要走的方向，或 undefined 交還一般走法 */
function auto(tg,dg){if(!tg)return undefined;const{job:j,rt:r}=MJ.cur(),d=dist(tg,P)-tg.r,f=ang(P,tg);
 if(MJ4.draw()&&P.st===''&&!P.at&&P.acd<=0&&d<rng()){if(!P.hold){P.hold=1;P.chg=0;/* 自動偶爾會放太早，自己抓才會每次都滿弓 */P.want=R()<.72?SW()[0]+.05:SW()[0]*.8}else if(P.chg>=P.want||dg&&dg.T-dg.t<.35)loose()}
 if(dg&&dg.T-dg.t<.8&&!dg.skip)return undefined;
 if(r==='forge'&&P.ohe>0)return[-Math.sin(f),-Math.cos(f),.9];
 const K=keep();if(MJ4.far()&&d<K[1]&&!P.at){if(P.hold&&d<3)loose();/* 太近就往後斜著退 */G.jS=G.jS||1;if(G.stuck>.25){G.jS*=-1;G.stuck=0}let a=f+Math.PI+G.jS*.8;const dry=a=>{const x=P.x+Math.sin(a)*2.4,z=P.z+Math.cos(a)*2.4;return MW.walk(x,z)&&H(x,z)>.5};if(!dry(a)){a=f+Math.PI-G.jS*.8;if(!dry(a)){a=f+G.jS*1.5;if(!dry(a))a=f-G.jS*1.5}}return[Math.sin(a),Math.cos(a),j==='bow'&&P.hold?.7:.95]}
 if((r==='trapb'||r==='leaf')&&d<rng()){G.jS=G.jS||1;if(R()<.006||G.stuck>.25){G.jS*=-1;G.stuck=0}const a=f+G.jS*1.45;return[Math.sin(a),Math.cos(a),.75]}
 /* 刺客：繞到牠後面 */if(j==='dusk'&&r!=='leaf'&&d<2.2&&!behind(tg)&&!P.at&&tg.st==='wind'){G.jS=G.jS||1;const a=f+G.jS*1.5;return[Math.sin(a),Math.cos(a),1]}
 return undefined}
/* 手勢：往上揮高音、橫的中音、往下低音 */const flick=(dx,dy)=>{if(is('bell'))P.nx=Math.abs(dy)<Math.abs(dx)*.8?1:dy<0?0:2};
return G.J4={rng,keep,attack,skill,step:stepS,tick,shot,guard,use,auto,clear,loose,flick,sweet,SW,behind,LM,GM,MMX,song,build,get key(){return was}}}};
