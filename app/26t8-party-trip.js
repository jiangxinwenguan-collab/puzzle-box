/* ===== 聚會房間帶大家去玩有自己房間的遊戲（假裝我不在、星蛇、彎道流星、旋風桌球） =====
   房主選好按開始 → 分桌（超過一桌上限就分成幾桌）→ 每桌的桌長開好那款遊戲的房間，把房號回報（tc）→ 同桌的人自動加入。
   聚會房間的連線一直留著。桌長關掉遊戲房間，那一桌就結束；全部桌都結束，大家自動回聚會房間。
   N.trip＝{n 第幾趟,gid,g:[{h 桌長,m:[人],c 房號（''準備中、'-'結束）}],o:[這次休息的人]}，跟著房間狀態一起送，所以斷線或晚到的人也接得上。 */
(()=>{const{N,EXT}=PT;
/* n 個人、一桌最多 m 人：盡量平均。兩人一桌的，多的一個先休息 */
const tables=PT.tables=(n,m)=>{if(m===2)return Array(n>>1).fill(2);const k=Math.max(1,Math.ceil(n/m));return Array.from({length:k},(_,i)=>Math.floor(n/k)+(i<n%k?1:0))};
const table=PT.myTable=()=>N.trip&&N.trip.g.find(x=>x.m.includes(N.id))||null;
let rest=[];/* 上次休息的人，這次先上 */
PT.goTrip=()=>{if(!N.host||N.playing)return;const e=EXT[N.gid],on=N.pl.filter(p=>p.on).map(p=>p.id);if(on.length<2){N.msg='至少要兩個人才能一起過去';PT.push();return}
  const o=e.max===2?[...on].sort((a,b)=>rest.includes(b)-rest.includes(a)||(a===b?0:Math.random()-.5)):on,g=[];let i=0;for(const s of tables(o.length,e.max)){const m=o.slice(i,i+s);i+=s;/* 房主在哪桌就當那桌的桌長 */g.push({h:m.includes(1)?1:m[0],m,c:''})}
  rest=o.slice(i);N.msg='';N.playing=true;N.trip={n:Date.now(),gid:N.gid,g,o:rest};PT.push()};
/* 桌長回報房號 */
PT.onTrip=(id,m)=>{const t=N.trip;if(!N.host||!t||m.n!==t.n||!/^([A-Z0-9]{5}|-)$/.test(m.c||''))return;const x=t.g.find(x=>x.h===id);if(!x||x.c===m.c)return;x.c=m.c;if(t.g.every(x=>x.c==='-')){N.trip=null;N.playing=false}PT.push()};
const tell=c=>{const m={t:'tc',n:N.trip.n,c};if(N.host)PT.onTrip(1,m);else PT.toHost(m)};
const ON=id=>$(id).classList.contains('on');
/* 收掉遊戲那邊，回聚會房間 */
const back=()=>{if(ROOM.st!=='idle')ROOM.leave();const p=$('netp');if(p)p.classList.remove('on');levels(PT.GM('party'))};
/* 這支手機現在跟到哪：n 第幾趟、c 加入過的房號、up 桌長的房間開好了、try 重試 */
let me=null,rt=0;
const tick=()=>{if(N.st!=='room'){if(N.st==='idle')me=null;return}
  const t=N.trip;if(!t){if(me){me=null;if(!(ON('levels')&&curG===PT.GM('party')))back()}return}
  const x=table();if(!x)return;const k=EXT[t.gid].k,now=Date.now();
  if(!me||me.n!==t.n)me={n:t.n,c:'',up:0,k:0,at:0};if(me.out)return;
  if(x.c==='-'){if(!me.out){me.out=1;back()}return}
  if(x.h===N.id){/* 桌長 */
    if(ROOM.st==='room'||ROOM.st==='play'){if(ROOM.host&&INV.kind(ROOM.code)===k){me.up=1;if(x.c!==ROOM.code&&now-me.at>1500){me.at=now;tell(ROOM.code)}}return}
    if(ROOM.st!=='idle')return;
    if(me.up){me.out=1;tell('-');back();return}
    if(now-me.at<2500)return;if(me.k++>=3){me.out=1;const e=ROOM.err;tell('-');back();toastR(e||'房間開不起來，請再試一次');return}
    me.at=now;INV.mk[k]()}
  else{if(!x.c)return;if(ROOM.code===x.c&&!ROOM.re)me.in=1;
    /* 自己按了遊戲房間的「離開」：回聚會房間（回首頁的就不拉他） */if(me.in&&ROOM.st==='idle'&&!ROOM.err){me.out=1;if(ON('levels')&&curG!==PT.GM('party'))back();return}
    if(ROOM.st!=='idle'){if(ROOM.code===x.c||ROOM.st==='conn'||ROOM.re)me.c=x.c;if(ROOM.st==='conn'||ROOM.code===x.c)return}
    if(me.c!==x.c){me.c=x.c;me.k=0;me.at=now;INV.go(k,x.c);return}
    /* 沒進去（那邊剛好在比賽、一時連不起來）：還停在大廳就再試；自己離開的就不拉他 */
    if(ROOM.err&&ROOM.st==='idle'&&ON('levels')&&curG!==PT.GM('party')&&now-me.at>6000&&(/比賽/.test(ROOM.err)||me.k<3)){me.k++;me.at=now;INV.go(k,x.c)}}};
setInterval(tick,400);
/* 自己先回聚會房間；桌長回來，整桌一起回來 */
PT.tripOut=()=>{const x=table();if(x&&x.h===N.id&&x.c!=='-'){me=me||{n:N.trip.n};me.out=1;tell('-')}else if(me)me.out=1;back()};
/* 又想回去玩 */
PT.tripBack=()=>{const x=table();if(!x||x.c==='-')return;if(ROOM.st!=='idle'&&ROOM.code===x.c){levels(GAMES.find(g=>g.id===N.trip.gid));return}me=null;tick()};
/* 整頁重開後按「回到剛才那局」：遊戲那邊接回去的同時，聚會房間也悄悄接回來 */
const r0=ROOM.resume;ROOM.resume=s=>{r0(s);if(N.st!=='idle'||!PT.can())return;const h=PT.oldHost();if(h&&h.trip)PT.resume();else if(PT.oldGuest())PT.rejoin()};
})();
