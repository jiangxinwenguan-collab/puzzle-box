/* 益智合輯・連線對戰（星蛇大亂鬥）
   1. 好友房間：房主開房拿到 5 碼房號，朋友輸入房號（或點邀請連結）加入，2–8 人同場即時對戰。
      用 PeerJS 免費公用伺服器只做「牽線」，遊戲資料走手機之間的 WebRTC 直連；房主的手機負責算整場遊戲。
   2. 非同步對戰：今日挑戰（每天同一張地圖、90 秒）＋影子賽（朋友的成績連結裡帶著他的走位，可以跟影子比）。
      成績與影子都塞在分享連結裡，不需要伺服器；今日好友榜存在自己手機。
   需要 index.html 匯出的 window.PBX。離線時只有連線功能不能用，其他照常。 */
(()=>{
const P=window.PBX;if(!P)return;
const {arena,D,PX,beep,play,levels,serpent,hyp,clamp,inR,rng,pattern,JOY}=P;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- 存檔 ---------- */
const NK='puzzlebox.net';
const nLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(NK))}catch(e){}s=s&&typeof s==='object'?s:{};s.nm=typeof s.nm==='string'?s.nm:'';s.daily=s.daily||{};s.board=s.board||{};return s};
const nSave=s=>{try{localStorage.setItem(NK,JSON.stringify(s))}catch(e){}};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const hsh=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const myName=()=>nLoad().nm||'';
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,8);

/* ---------- 共用：星蛇對戰模擬（房主與今日挑戰都用它） ---------- */
const WW=1400,SPC=7;
const FC=['#ffd447','#5ee07a','#3ad0ff','#ff9fd2','#ff9f40','#b06bff'];
const COLS=[['#5ee07a','#c8ffd0'],['#ff5a6e','#ffb0b8'],['#3ad0ff','#b0ecff'],['#ffd447','#fff0a0'],['#b06bff','#e0c0ff'],['#ff9f40','#ffd8a8'],['#ff7ad9','#ffc8ee'],['#4f7bff','#b8c8ff'],
  ['#f4f4f4','#9aa7c0'],['#2ec4b6','#a8f0e8'],['#e07a5f','#f8c8b8'],['#a3b18a','#dde5c8'],['#8a4bd0','#c8a0ff'],['#f2cc8f','#fff0d0']];
const BOTN=['咕嚕','啾啾','阿肥','小捲','嘶嘶','毛毛','翠翠','焰焰','布丁','麻糬','豆花','湯圓'];
const BEH={wander:'亂逛',coward:'膽小',hunter:'獵人'};
const BOTMIX=[['wander',0],['coward',1],['hunter',1],['wander',1],['coward',0],['hunter',2],['wander',2]];
const rad=len=>7+Math.min(9,len/14);

function Sim(seed,o){
  const R=rng(seed>>>0),S=[],F=[];let fid=1,left=o.T;
  const out={fa:[],fr:[],ev:[]};
  const food=(x,y,v,ci)=>{const f={id:fid++,x:Math.round(x),y:Math.round(y),v:v||1,ci:ci==null?Math.floor(Math.random()*FC.length):ci};F.push(f);out.fa.push(f)};
  for(let i=0;i<340;i++){const f={id:fid++,x:Math.round(30+R()*(WW-60)),y:Math.round(30+R()*(WW-60)),v:R()<.1?2:1,ci:Math.floor(R()*FC.length)};F.push(f)}
  const place=(s,rr)=>{let best=[WW/2,WW/2],bd=-1;for(let k=0;k<10;k++){const x=150+rr()*(WW-300),y=150+rr()*(WW-300);let d=1e9;for(const q of S)if(q!==s&&q.alive)d=Math.min(d,hyp(q.x-x,q.y-y));if(d>bd){bd=d;best=[x,y]}}
    s.x=best[0];s.y=best[1];s.a=rr()*6.283;s.pts=[];for(let i=0;i<s.len*1.2;i++)s.pts.push([s.x-Math.cos(s.a)*i*SPC,s.y-Math.sin(s.a)*i*SPC]);s.alive=1;s.prot=s.human?2.5:0;s.acc=0;s.boost=0;s.respawn=null};
  const add=a=>{const s={id:a.id,nm:a.nm,ci:a.ci,len:a.len||10,base:a.len||10,kills:0,peak:a.len||10,human:!!a.human,beh:a.beh||'',tier:a.tier||0,sk:a.sk||1,turn:a.human?5.2:[2.8,3.8,4.6][a.tier||0],rg:[180,320,480][a.tier||0],think:0,tx:0,ty:0,inp:{a:null,b:0},noRe:!!a.noRe};place(s,R);S.push(s);return s};
  const steer=(s,ta,dt)=>{let d=ta-s.a;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.a+=clamp(d,-s.turn*dt,s.turn*dt)};
  function kill(v,by){
    v.alive=0;for(let i=0;i<v.pts.length;i+=2){const p=v.pts[i];food(p[0]+(Math.random()-.5)*10,p[1]+(Math.random()-.5)*10,2,FC.indexOf(COLS[v.ci%COLS.length][0])<0?0:FC.indexOf(COLS[v.ci%COLS.length][0]))}
    let g=0;if(by){by.kills++;g=Math.ceil(v.len*.35);by.len+=g;by.peak=Math.max(by.peak,by.len)}
    out.ev.push(['k',by?by.id:0,v.id,g]);
    v.len=v.base;if(!v.noRe)v.respawn=v.human?3:4;if(o.onKill)o.onKill(v,by)}
  function step(dt){
    left-=dt;
    for(const s of S){
      if(!s.alive){if(s.respawn!=null&&!s.gone&&(s.respawn-=dt)<=0)place(s,Math.random);continue}
      if(s.prot>0)s.prot-=dt;
      if(s.human){if(s.inp.a!=null)steer(s,s.inp.a,dt);s.boost=!!s.inp.b&&s.len>8}
      else{
        if((s.think-=dt)<=0){s.think=s.beh==='wander'?.6:.25;let best=-1;s.tx=s.x+Math.cos(s.a)*100;s.ty=s.y+Math.sin(s.a)*100;s.boost=0;
          for(const f of F){const d=Math.abs(f.x-s.x)+Math.abs(f.y-s.y);if(d<s.rg){const v=f.v/(d+30);if(v>best){best=v;s.tx=f.x;s.ty=f.y}}}
          for(const q of S)if(q!==s&&q.alive){const d=hyp(q.x-s.x,q.y-s.y);
            if(q.len>s.len){if(s.beh==='coward'&&d<220){s.tx=s.x-(q.x-s.x)*2;s.ty=s.y-(q.y-s.y)*2;s.boost=s.len>9;break}
              for(let i=0;i<q.pts.length;i+=4){const p=q.pts[i];if(Math.abs(p[0]-s.x)<55&&Math.abs(p[1]-s.y)<55){s.tx=s.x-(p[0]-s.x)*3;s.ty=s.y-(p[1]-s.y)*3;break}}}
            else if(s.beh==='hunter'&&q.len<s.len*.9&&d<s.rg&&!(q.prot>0)&&(o.T-left)>8){s.tx=q.x+Math.cos(q.a)*60;s.ty=q.y+Math.sin(q.a)*60;s.boost=d<170&&s.len>14;break}}
          if(s.x<70)s.tx=s.x+200;if(s.x>WW-70)s.tx=s.x-200;if(s.y<70)s.ty=s.y+200;if(s.y>WW-70)s.ty=s.y-200}
        steer(s,Math.atan2(s.ty-s.y,s.tx-s.x),dt)}
      const sp=(s.boost?190:105)*s.sk*(1+Math.min(.25,s.len/400));
      if(s.boost){s.acc+=dt*2.2;if(s.acc>=1){s.acc--;s.len--;const p=s.pts[s.pts.length-1];if(p)food(p[0],p[1],1,FC.indexOf(COLS[s.ci%COLS.length][0])<0?0:FC.indexOf(COLS[s.ci%COLS.length][0]))}}
      s.x+=Math.cos(s.a)*sp*dt;s.y+=Math.sin(s.a)*sp*dt;
      if(s.x<8||s.y<8||s.x>WW-8||s.y>WW-8){s.x=clamp(s.x,8,WW-8);s.y=clamp(s.y,8,WW-8);s.a+=Math.PI*.6}
      const h=s.pts[0];if(hyp(s.x-h[0],s.y-h[1])>=SPC)s.pts.unshift([s.x,s.y]);while(s.pts.length>s.len*1.2)s.pts.pop();
      const r=rad(s.len)+(s.human?6:4);
      for(let i=F.length-1;i>=0;i--){const f=F[i];const dx=f.x-s.x,dy=f.y-s.y;if(Math.abs(dx)<r&&Math.abs(dy)<r&&hyp(dx,dy)<r){F.splice(i,1);out.fr.push(f.id);s.acc-=f.v*.35;while(s.acc<0){s.acc+=1;s.len++}s.peak=Math.max(s.peak,s.len);if(s.onEat)s.onEat()}}}
    for(const s of S){if(!s.alive)continue;const r1=rad(s.len);
      for(const q of S){if(q===s||!q.alive)continue;const r2=rad(q.len);if(Math.abs(q.x-s.x)>q.pts.length*SPC+40||Math.abs(q.y-s.y)>q.pts.length*SPC+40)continue;
        for(let i=0;i<q.pts.length;i+=2){const p=q.pts[i];if(Math.abs(p[0]-s.x)<r1+r2&&Math.abs(p[1]-s.y)<r1+r2&&hyp(p[0]-s.x,p[1]-s.y)<(r1+r2)*.8){
          if(q.len<s.len*.95){if(!(q.prot>0))kill(q,s)}else if(s.len<q.len*.95&&!(s.prot>0))kill(s,q);
          break}}
        if(!s.alive)break}}
    if(F.length<320&&Math.random()<.5)food(30+Math.random()*(WW-60),30+Math.random()*(WW-60));
  }
  return{S,F,out,add,step,get left(){return left},flush(){const r={fa:out.fa.splice(0),fr:out.fr.splice(0),ev:out.ev.splice(0)};return r}};
}

/* ---------- 共用：畫面 ---------- */
function drawWorld(c,cam,snakes,foods,meId,ghost){
  const z=cam.z;D.rr(c,0,0,400,640,0,'#0b1020');c.save();c.translate(200-cam.x*z,330-cam.y*z);c.scale(z,z);
  c.fillStyle=pattern(c,'serpbg',90,78,(x,w,h)=>{x.fillStyle='#101830';x.fillRect(0,0,w,h);x.strokeStyle='#1f2c4f';x.lineWidth=2;const hx=(cx,cy)=>{x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;x.lineTo(cx+Math.cos(a)*24,cy+Math.sin(a)*24)}x.closePath();x.stroke()};hx(22,26);hx(67,65);hx(67,-13);x.fillStyle='#ffffff10';x.beginPath();x.arc(22,26,8,0,7);x.fill()});
  c.fillRect(0,0,WW,WW);c.lineWidth=10;c.strokeStyle='#ff5a6e88';c.strokeRect(0,0,WW,WW);
  const vx0=cam.x-220/z,vx1=cam.x+220/z,vy0=cam.y-350/z,vy1=cam.y+330/z;
  for(const f of foods){if(f.x<vx0||f.x>vx1||f.y<vy0||f.y>vy1)continue;const r=f.v>1?5:3.2,p=1+Math.sin((f.id%17)+performance.now()/250)*.2,col=FC[f.ci]||FC[0];c.globalAlpha=.25;D.ci(c,f.x,f.y,r*2.2*p,col);c.globalAlpha=1;D.ci(c,f.x,f.y,r*p,col)}
  const me=snakes.find(s=>s.id===meId);
  const all=ghost&&ghost.pts.length?[...snakes,ghost]:snakes;
  for(const s of all){if(!s.alive||!s.pts.length)continue;const r=rad(s.len),C=s.ghost?['#ffffff','#bfe3ff']:COLS[s.ci%COLS.length];c.globalAlpha=s.ghost?.32:s.prot>0?.55+.25*Math.sin(performance.now()/90):1;
    for(let i=s.pts.length-1;i>=0;i--){const p=s.pts[i];if(p[0]<vx0-20||p[0]>vx1+20||p[1]<vy0-20||p[1]>vy1+20)continue;D.ci(c,p[0],p[1],r*(i>s.pts.length-6?.7+.3*(s.pts.length-i)/6:1),(i>>1)%3?C[0]:C[1])}
    if(s.boost){const a=c.globalAlpha;c.globalAlpha=a*.35;D.ci(c,s.x,s.y,r*1.8,C[1]);c.globalAlpha=a}
    const ex=Math.cos(s.a),ey=Math.sin(s.a);D.ci(c,s.x,s.y,r*1.1,C[0]);
    for(const k of[-1,1]){const px=s.x+ex*r*.35-ey*r*.5*k,py=s.y+ey*r*.35+ex*r*.5*k;D.ci(c,px,py,r*.38,'#fff');D.ci(c,px+ex*r*.12,py+ey*r*.12,r*.2,s.beh==='hunter'?'#c00':'#111')}
    if(!s.ghost&&s.human&&s.id!==meId)D.ci(c,s.x,s.y-r-24,3,'#fff');
    c.globalAlpha=s.ghost?.7:1;
    const col=s.ghost?'#bfe3ff':s.id===meId?'#fff':!me?'#dfeaf7':s.len<me.len*.95?'#9be7a0':s.len>me.len*1.05?'#ff8fa3':'#ffd447';
    D.tx(c,`${s.nm} ${s.len}`,s.x,s.y-r-12,Math.max(11,10/z),col);c.globalAlpha=1}
  c.restore()}
function drawHud(c,snakes,meId,left,extra){
  const rk=snakes.filter(s=>!s.gone).sort((a,b)=>b.len-a.len).slice(0,6);D.rr(c,10,8,196,20+rk.length*16,12,'#0a1222cc');
  rk.forEach((s,i)=>D.tx(c,`${i+1}. ${s.nm}${s.human&&s.id!==meId?' ●':''} ${s.len}`,20,22+i*16,12,s.id===meId?'#5ee07a':s.human?'#9be7ff':'#dfeaf7','left'));
  D.rr(c,300,8,90,40,12,'#0a1222cc');D.tx(c,`${Math.ceil(Math.max(0,left))} 秒`,345,22,16,left<15?'#ff8fa3':'#ffcf8a');D.tx(c,extra||'',345,40,11,'#bfe3ff')}
/* 搖桿＋多指衝刺：跟單機星蛇一樣，第一指轉向，另一指點畫面任何地方衝刺 */
function pad(A,el){
  const TS={st:null,bo:null};let boost=false;
  const tp=e=>{const cv=el.querySelector('canvas'),r=cv.getBoundingClientRect(),sc=r.width/400,ext=arenaH(el)-640;return[(e.clientX-r.left)/sc,(e.clientY-r.top)/sc-ext]};
  el.addEventListener('pointerdown',e=>{const [x,y]=tp(e);if(!TS.st)TS.st={id:e.pointerId,sx:x,sy:y,x,y};else if(TS.bo==null)TS.bo=e.pointerId});
  el.addEventListener('pointermove',e=>{if(TS.st&&TS.st.id===e.pointerId){const [x,y]=tp(e);TS.st.x=x;TS.st.y=y}});
  const pu=e=>{if(TS.st&&TS.st.id===e.pointerId){TS.st=null;TS.bo=null}if(TS.bo===e.pointerId)TS.bo=null};
  el.addEventListener('pointerup',pu);el.addEventListener('pointercancel',pu);
  return{read(meA){let a=null;const t=TS.st;if(t){const dx=t.x-t.sx,dy=t.y-t.sy;if(hyp(dx,dy)>8)a=Math.atan2(dy,dx)}boost=TS.bo!=null;return{a,b:boost?1:0}},
    draw(c){if(boost){D.rr(c,140,600,120,26,13,'#0a1222cc');D.tx(c,'衝刺中',200,613,13,'#5ee07a')}
      const t=TS.st;if(t){c.save();c.globalAlpha=.5;c.beginPath();c.arc(t.sx,t.sy,32,0,7);c.lineWidth=3;c.strokeStyle='#ffffff55';c.stroke();const dx=t.x-t.sx,dy=t.y-t.sy,d=Math.min(32,hyp(dx,dy))/(hyp(dx,dy)||1);D.ci(c,t.sx+dx*d,t.sy+dy*d,13,'#ffffff');c.restore()}}}}
/* 客戶端：從快照補出平滑的蛇身 */
function trailTo(s,x,y){if(!s.pts.length||hyp(x-s.pts[0][0],y-s.pts[0][1])>90){s.pts=[];for(let i=0;i<s.len*1.2;i++)s.pts.push([x-Math.cos(s.a)*i*SPC,y-Math.sin(s.a)*i*SPC])}
  s.x=x;s.y=y;const h=s.pts[0];if(hyp(x-h[0],y-h[1])>=SPC)s.pts.unshift([x,y]);while(s.pts.length>s.len*1.2)s.pts.pop();while(s.pts.length<s.len*1.2&&s.pts.length){const t=s.pts[s.pts.length-1];s.pts.push([t[0],t[1]])}}
const camFollow=(cam,me,dt)=>{if(!me)return;cam.x+=(me.x-cam.x)*Math.min(1,dt*6);cam.y+=(me.y-cam.y)*Math.min(1,dt*6);cam.z+=(clamp(1.15-me.len/260,.55,1.1)-cam.z)*Math.min(1,dt*1.5)};
const toScr=(cam,x,y)=>[(x-cam.x)*cam.z+200,(y-cam.y)*cam.z+330];

/* 讓連線模式走原本的遊戲畫面（返回鍵、標題、背景都一樣） */
const testT=()=>+(localStorage.getItem('puzzlebox.netT')||0);
const mkGame=(name,start,net)=>Object.assign(Object.create(serpent),{name,start:net?(n,el,ui)=>{const rs=$('reset');if(rs)rs.hidden=true;const c=start(n,el,ui),d=c.destroy;c.destroy=()=>{if(rs)rs.hidden=false;d()};return c}:start});

/* ================= 好友房間 ================= */
const NET={peer:null,host:false,code:'',conns:new Map(),conn:null,players:[],bots:4,state:'idle',myId:0,nextId:2,game:null,lastRank:null,msg:''};
const CODECH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from({length:5},()=>CODECH[Math.floor(Math.random()*CODECH.length)]).join('');
const peerId=code=>'pbx-serp-'+code;
let peerLib=null;
function loadPeer(){if(window.Peer)return Promise.resolve();if(peerLib)return peerLib;
  peerLib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>window.Peer?ok():no(new Error('lib'));s.onerror=()=>{peerLib=null;no(new Error('lib'))};document.head.appendChild(s)});return peerLib}
const peerOpt=()=>{const o={debug:0};try{const x=JSON.parse(localStorage.getItem('puzzlebox.peerhost')||'null');if(x&&typeof x==='object')Object.assign(o,x)}catch(e){}return o};
const errText=e=>{const t=e&&e.type;return t==='peer-unavailable'?'找不到這個房號，可能打錯或房主已經離開':t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'?'連不上連線伺服器，請確認手機有網路':t==='browser-incompatible'?'這個瀏覽器不支援連線對戰':t==='unavailable-id'?'房號撞號了，請再按一次開房':'連線出了問題，請再試一次'};

function sendAll(m){for(const c of NET.conns.values())if(c.open)try{c.send(m)}catch(e){}}
function roomMsg(){return{t:'room',code:NET.code,players:NET.players.map(p=>[p.id,p.nm,p.ci]),bots:NET.bots,playing:NET.state==='playing'}}
function pushRoom(){sendAll(roomMsg());panel()}
function leave(silent){
  const g=NET.game;NET.game=null;if(g&&g.stopLocal)g.stopLocal();
  try{if(NET.conn)NET.conn.close()}catch(e){}try{for(const c of NET.conns.values())c.close()}catch(e){}
  try{if(NET.peer)NET.peer.destroy()}catch(e){}
  Object.assign(NET,{peer:null,host:false,code:'',conn:null,players:[],state:'idle',myId:0,nextId:2,lastRank:null});NET.conns=new Map();
  if(!silent)panel()}
async function createRoom(){
  const nm=myName();if(!nm){if(window.META)META.askName();return panel('menu','先取個暱稱吧')};
  NET.state='connecting';panel();
  try{await loadPeer()}catch(e){NET.state='idle';return panel('menu','連線元件下載失敗，請確認有網路')}
  const tryOpen=k=>{const code=newCode();const pr=new Peer(peerId(code),peerOpt());NET.peer=pr;
    pr.on('open',()=>{if(NET.peer!==pr)return;/* 重連成功也會再來一次：房間還在，不能把名單清掉 */if(NET.host&&NET.code===code){if(NET.state==='room')pushRoom();return}Object.assign(NET,{host:true,code,state:'room',myId:1,nextId:2,players:[{id:1,nm,ci:0}]});panel()});
    pr.on('connection',c=>hostConn(c));
    const redo=()=>{if(NET.peer===pr&&!pr.destroyed&&pr.disconnected){try{pr.reconnect()}catch(e){}setTimeout(redo,3000)}};pr.on('disconnected',()=>setTimeout(redo,300));
    pr.on('error',e=>{if(NET.peer!==pr)return;if(e.type==='unavailable-id'&&k<3){pr.destroy();return tryOpen(k+1)}if(NET.state==='connecting'){leave(true);panel('menu',errText(e))}else NET.msg=errText(e)})};
  tryOpen(0)}
function hostConn(c){
  c.on('data',m=>{if(!m||typeof m!=='object')return;
    if(m.t==='hi'){if(c.pid){c.send({t:'you',id:c.pid});pushRoom();return}if(NET.players.length>=8){c.send({t:'full'});setTimeout(()=>c.close(),300);return}
      const used=new Set(NET.players.map(p=>p.ci));let ci=0;while(used.has(ci))ci++;
      const p={id:NET.nextId++,nm:cleanName(m.nm)||'玩家',ci,conn:c};c.pid=p.id;NET.players.push(p);NET.conns.set(p.id,c);
      c.send({t:'you',id:p.id});pushRoom();beep(880,0.1,'sine',0.06)}
    else if(m.t==='in'&&NET.game&&NET.game.sim){const s=NET.game.sim.S.find(q=>q.id===c.pid);if(s){s.inp.a=typeof m.a==='number'?m.a:null;s.inp.b=m.b?1:0}}});
  c.on('close',()=>dropPlayer(c.pid));c.on('error',()=>dropPlayer(c.pid))}
function dropPlayer(id){if(!id||!NET.host)return;const i=NET.players.findIndex(p=>p.id===id);if(i<0)return;const p=NET.players[i];NET.players.splice(i,1);NET.conns.delete(id);
  if(NET.game&&NET.game.sim){const s=NET.game.sim.S.find(q=>q.id===id);if(s){s.alive=0;s.gone=1}}
  JOY.pop&&NET.state==='playing'&&JOY.pop(`${p.nm} 離開了`,'#9aa7c0');pushRoom()}
async function joinRoom(code){
  const nm=myName();if(!nm){if(window.META)META.askName();return panel('menu','先取個暱稱吧')};
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==5)return panel('menu','房號是 5 個英文或數字');
  NET.state='connecting';panel();
  try{await loadPeer()}catch(e){NET.state='idle';return panel('menu','連線元件下載失敗，請確認有網路')}
  const pr=new Peer(peerOpt());NET.peer=pr;let tm=0;
  pr.on('open',()=>{const c=pr.connect(peerId(code),{reliable:true,serialization:'json'});NET.conn=c;
    tm=setTimeout(()=>{if(NET.state==='connecting'){leave(true);panel('menu','兩支手機連不起來，請再試一次。還是不行的話，兩邊連同一個 Wi-Fi，或換成行動網路')}},16000);
    /* 等房主回覆才算進房，沒回就再打一次招呼 */c.on('open',()=>{NET.code=code;const f=()=>{if(NET.conn!==c||NET.state!=='connecting'||!c.open){clearInterval(hi);return}c.send({t:'hi',nm})},hi=setInterval(f,1500);f()});
    c.on('data',m=>{if(NET.conn!==c)return;if(m&&m.t==='you')clearTimeout(tm);guestData(m)});
    c.on('close',()=>{if(NET.conn===c){const was=NET.state;leave(true);if(was!=='idle'){if(NET.game==null&&curPlaying())P.levels(serpent);panel('menu',was==='connecting'?'兩支手機連不起來，請再試一次':'房主離開了，房間已關閉')}}})});
  pr.on('error',e=>{if(NET.peer!==pr)return;clearTimeout(tm);leave(true);panel('menu',errText(e))})}
const curPlaying=()=>$('play')&&$('play').classList.contains('on');
function guestData(m){if(!m||typeof m!=='object')return;
  if(m.t==='you')NET.myId=m.id;
  else if(m.t==='full'){leave(true);panel('menu','房間已經滿 8 人了')}
  else if(m.t==='room'){NET.players=m.players.map(([id,nm,ci])=>({id,nm,ci}));NET.bots=m.bots;if(NET.state!=='playing')NET.state=m.playing?'wait':'room';panel()}
  else if(m.t==='go'){startGuest(m)}
  else if(m.t==='s'&&NET.game&&NET.game.snap)NET.game.snap(m)
  else if(m.t==='end'){if(NET.game&&NET.game.over)NET.game.over(m.rk);else{NET.lastRank=m.rk;NET.state='room';panel()}}}

/* 房主開打 */
function startHost(){
  if(!NET.host||NET.state!=='room')return;
  const seed=Math.floor(Math.random()*1e9),T=testT()||120;
  const sim=Sim(seed,{T});
  NET.players.forEach(p=>sim.add({id:p.id,nm:p.nm,ci:p.ci,human:1}));
  const used=new Set(NET.players.map(p=>p.ci));let ci=0;
  const names=[...BOTN].sort(()=>Math.random()-.5);
  for(let i=0;i<NET.bots;i++){while(used.has(ci))ci++;used.add(ci);const [b,t]=BOTMIX[i%BOTMIX.length];sim.add({id:100+i,nm:`${BEH[b]}・${names[i]}`,ci,beh:b,tier:t,len:[6,10,14][t]+Math.floor(Math.random()*4)})}
  sim.flush();
  const roster=sim.S.map(s=>[s.id,s.nm,s.ci,s.human?1:0,s.beh]);
  sendAll({t:'go',T,roster,F:sim.F.map(f=>[f.id,f.x,f.y,f.v,f.ci])});
  NET.state='playing';hidePanel();
  NET.rematch=true;play(mkGame('星蛇・好友房',(n,el,ui)=>hostGame(el,sim,T),1),0);NET.rematch=false}
function hostGame(el,sim,T){
  const cam={x:WW/2,y:WW/2,z:1};let sendT=0,ended=false;const me=()=>sim.S.find(s=>s.id===1);
  const g={sim};NET.game=g;
  const A=arena(el,{update(dt){
      const m=me(),inp=pd.read();if(m){m.inp.a=inp.a;m.inp.b=inp.b}
      sim.step(dt);camFollow(cam,m,dt);
      if((sendT-=dt)<=0){sendT=1/15;const f=sim.flush();
        sendAll({t:'s',l:Math.round(sim.left*10)/10,S:sim.S.map(s=>[s.id,Math.round(s.x),Math.round(s.y),Math.round(s.a*100),s.len,s.alive?1:0,s.boost?1:0,s.kills,s.prot>0?1:0,s.gone?1:0]),fa:f.fa.map(q=>[q.id,q.x,q.y,q.v,q.ci]),fr:f.fr,ev:f.ev});
        events(f.ev,sim.S,1,cam)}
      if(!ended&&sim.left<=0){ended=true;const rk=rank(sim.S);sendAll({t:'end',rk});finish(rk)}},
    draw(c){drawWorld(c,cam,sim.S,sim.F,1);drawHud(c,sim.S,1,sim.left,`房號 ${NET.code}`);pd.draw(c);if(A.t<4)D.tx(c,'按住拖曳轉向；綠色名字比你短可以吃！',200,500,13,'#fff')}});
  const pd=pad(A,el);
  function finish(rk){A.done=true;NET.game=null;NET.state='room';NET.lastRank=rk;resultFx(rk);setTimeout(()=>{panel();pushRoom()},900)}
  g.stopLocal=()=>A.stop();
  return{destroy(){A.stop();if(NET.game===g){NET.game=null;if(!NET.rematch)leave(true)}}}}
const rank=S=>S.filter(s=>!s.gone).sort((a,b)=>b.len-a.len).map(s=>[s.id,s.nm,s.len,s.kills,s.human?1:0,s.ci]);
function events(ev,S,meId,cam){for(const [k,by,v,g] of ev){if(k!=='k')continue;const B=S.find(s=>s.id===by),V=S.find(s=>s.id===v);
  if(by===meId&&V){const [sx,sy]=toScr(cam,V.x,V.y);PX.burst(sx,sy,COLS[V.ci%COLS.length][0],30,260,4);JOY.pop(`吞掉 ${V.nm}！`,COLS[V.ci%COLS.length][0],`+${g} 節`);beep(1320,0.2,'sine',0.07)}
  else if(v===meId){JOY.pop(`被 ${B?B.nm:'撞'} 吞掉了`,'#ff8fa3','3 秒後復活，長度重來');beep(160,0.4,'sawtooth',0.06)}}}
function resultFx(rk){const pos=rk.findIndex(r=>r[0]===NET.myId)+1;if(pos===1){FX_conf();[660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09))}else beep(440,0.2,'sine',0.06)}
const FX_conf=()=>{try{P.FX&&P.FX.confetti(['#5ee07a','#ffd166','#fff','#4cc9f0'])}catch(e){}};

/* 朋友端：收快照畫畫面、送操作 */
function startGuest(m){
  const view=new Map(),food=new Map();
  m.roster.forEach(([id,nm,ci,hu,beh])=>view.set(id,{id,nm,ci,human:!!hu,beh,len:10,x:WW/2,y:WW/2,a:0,pts:[],alive:1,boost:0,kills:0,prot:0,f:null,t:null,t0:0}));
  m.F.forEach(([id,x,y,v,ci])=>food.set(id,{id,x,y,v,ci}));
  NET.state='playing';hidePanel();
  NET.rematch=true;play(mkGame('星蛇・好友房',(n,el,ui)=>guestGame(el,view,food,m.T),1),0);NET.rematch=false}
function guestGame(el,view,food,T){
  const cam={x:WW/2,y:WW/2,z:1};let left=T,sendT=0,lastIn='',ended=false;const g={};NET.game=g;
  g.snap=m=>{left=m.l;const now=performance.now();
    for(const [id,x,y,a,len,al,b,k,pr,gone] of m.S){const s=view.get(id);if(!s)continue;s.len=len;s.boost=b;s.kills=k;s.prot=pr;s.gone=gone;
      if(!al){s.alive=0;s.pts=[];continue}if(!s.alive){s.alive=1;s.pts=[];s.f=null}
      const tgt=[x,y,a/100];s.f=s.t?[s.x,s.y,s.a]:tgt;s.t=tgt;s.t0=now}
    for(const [id,x,y,v,ci] of m.fa)food.set(id,{id,x,y,v,ci});for(const id of m.fr)food.delete(id);
    events(m.ev,[...view.values()],NET.myId,cam)};
  g.over=rk=>{ended=true;A.done=true;NET.game=null;NET.state='room';NET.lastRank=rk;resultFx(rk);setTimeout(panel,900)};
  const A=arena(el,{update(dt){
      left-=dt;const now=performance.now();
      for(const s of view.values()){if(!s.alive||!s.t)continue;const k=Math.min(1.25,(now-s.t0)/(1000/15));
        let da=s.t[2]-s.f[2];while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;s.a=s.f[2]+da*Math.min(1,k);
        trailTo(s,s.f[0]+(s.t[0]-s.f[0])*k,s.f[1]+(s.t[1]-s.f[1])*k)}
      const me=view.get(NET.myId);camFollow(cam,me&&me.alive?me:null,dt);
      const inp=pd.read(),key=(inp.a==null?'n':inp.a.toFixed(2))+inp.b;
      if((sendT-=dt)<=0||key!==lastIn){if(sendT<=0||key!==lastIn){sendT=.1;lastIn=key;try{NET.conn&&NET.conn.open&&NET.conn.send({t:'in',a:inp.a,b:inp.b})}catch(e){}}}},
    draw(c){const S=[...view.values()];drawWorld(c,cam,S,food.values(),NET.myId);drawHud(c,S,NET.myId,left,`房號 ${NET.code}`);pd.draw(c);
      const me=view.get(NET.myId);if(me&&!me.alive&&!ended)D.tx(c,'復活中…',200,300,20,'#ff8fa3');if(A.t<4)D.tx(c,'按住拖曳轉向；綠色名字比你短可以吃！',200,500,13,'#fff')}});
  const pd=pad(A,el);g.stopLocal=()=>A.stop();
  return{destroy(){A.stop();if(NET.game===g){NET.game=null;if(!NET.rematch)leave(true)}}}}

/* ================= 今日挑戰＋影子賽 ================= */
const DT=90,GS=.25;

const dailySeed=d=>hsh('serpent-daily|'+d);
/* 影子編碼：每 0.25 秒一筆 x/6、y/6、長度（2 bytes） */
const b64u={enc(u8){let s='';for(let i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}};
function packRun(h,smp){const hb=new TextEncoder().encode(JSON.stringify(h)),u=new Uint8Array(2+hb.length+smp.length*4);u[0]=hb.length>>8;u[1]=hb.length&255;u.set(hb,2);let o=2+hb.length;
  for(const [x,y,l] of smp){u[o++]=clamp(Math.round(x/6),0,255);u[o++]=clamp(Math.round(y/6),0,255);const L=clamp(l|0,0,65535);u[o++]=L>>8;u[o++]=L&255}return b64u.enc(u)}
function unpackRun(t){try{const u=b64u.dec(t),n=(u[0]<<8)|u[1];if(n<2||n>400||u.length<2+n)return null;const h=JSON.parse(new TextDecoder().decode(u.subarray(2,2+n)));
  if(!h||typeof h!=='object'||!/^\d{4}-\d\d-\d\d$/.test(h.d)||typeof h.s!=='number')return null;const smp=[];for(let o=2+n;o+3<u.length;o+=4)smp.push([u[o]*6,u[o+1]*6,(u[o+2]<<8)|u[o+3]]);
  if(smp.length>DT/GS+8)return null;h.n=cleanName(h.n)||'朋友';h.s=clamp(h.s|0,0,9999);h.k=clamp(h.k|0,0,999);return{h,smp}}catch(e){return null}}
function addBoard(d,e){const s=nLoad();const b=s.board[d]=s.board[d]||[];const i=b.findIndex(x=>x.n===e.n);if(i>=0){if(b[i].s>=e.s)return false;b.splice(i,1)}b.push(e);b.sort((a,b2)=>b2.s-a.s);b.length=Math.min(b.length,30);
  const ks=Object.keys(s.board).sort();while(ks.length>7)delete s.board[ks.shift()];nSave(s);return true}

function startDaily(ghostRun){
  const d=ghostRun?ghostRun.h.d:today();
  hidePanel();
  play(mkGame(ghostRun?`星蛇・影子賽`:'星蛇・今日挑戰',(n,el,ui)=>dailyGame(el,ui,d,ghostRun)),0)}
function dailyGame(el,ui,d,gr){
  const sim=Sim(dailySeed(d),{T:testT()||DT});const R=rng(dailySeed(d)^0x5bd1e995);
  const me=sim.add({id:1,nm:myName()||'你',ci:0,human:1,noRe:true});
  const names=[...BOTN];for(let i=names.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[names[i],names[j]]=[names[j],names[i]]}
  BOTMIX.forEach(([b,t],i)=>sim.add({id:100+i,nm:`${BEH[b]}・${names[i]}`,ci:i+1,beh:b,tier:t,len:[6,10,14][t]+Math.floor(R()*4)}));
  sim.flush();
  const cam={x:me.x,y:me.y,z:1},smp=[];let st=0,over=false;
  const ghost=gr?{id:-1,ghost:1,nm:`影子・${gr.h.n}`,ci:0,len:10,x:0,y:0,a:0,pts:[],alive:1}:null;
  const A=arena(el,{update(dt){
      const inp=pd.read();me.inp.a=inp.a;me.inp.b=inp.b;sim.step(dt);const f=sim.flush();events(f.ev,sim.S,1,cam);camFollow(cam,me.alive?me:null,dt);
      const t=(testT()||DT)-sim.left;if(t>=st){smp.push([me.x,me.y,me.alive?me.len:0]);st+=GS}
      if(ghost){const i=t/GS,i0=Math.min(gr.smp.length-1,Math.floor(i)),i1=Math.min(gr.smp.length-1,i0+1),k=i-Math.floor(i),a=gr.smp[i0],b=gr.smp[i1];
        if(!a||!a[2]){ghost.alive=0}else{ghost.alive=1;ghost.len=a[2];const nx=a[0]+((b[2]?b[0]:a[0])-a[0])*k,ny=a[1]+((b[2]?b[1]:a[1])-a[1])*k;if(hyp(nx-ghost.x,ny-ghost.y)>.5)ghost.a=Math.atan2(ny-ghost.y,nx-ghost.x);trailTo(ghost,nx,ny)}}
      if(!over&&(!me.alive||sim.left<=0)){over=true;A.done=true;setTimeout(()=>dailyEnd(d,me,smp,gr,ui),me.alive?200:900);if(!me.alive){const [sx,sy]=toScr(cam,me.x,me.y);PX.burst(sx,sy,'#5ee07a',40,300,5)}}},
    draw(c){drawWorld(c,cam,sim.S,sim.F,1,ghost);
      drawHud(c,sim.S,1,sim.left,ghost?`影子 ${ghost.alive?ghost.len:'出局'}`:`最長 ${me.peak}`);pd.draw(c);
      if(A.t<4)D.tx(c,gr?`跟 ${gr.h.n} 的影子比：最長 ${gr.h.s} 節`:'今日挑戰：90 秒、只有一條命，比誰最長',200,500,13,'#fff')}});
  const pd=pad(A,el);
  return{destroy:A.stop}}
function dailyEnd(d,me,smp,gr,ui){
  const s=nLoad(),prev=s.daily[d]||null,score=me.peak,nb=!prev||score>prev.s;
  if(nb){s.daily[d]={s:score,k:me.kills,g:packRun({v:1,d,n:myName()||'神秘玩家',s:score,k:me.kills},smp)};const ks=Object.keys(s.daily).sort();while(ks.length>7)delete s.daily[ks.shift()];nSave(s)}
  if(nb||gr&&score>gr.h.s){FX_conf();[660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09))}else beep(440,0.2,'sine',0.06);
  panel('daily',{d,score,kills:me.kills,nb,prev:prev&&prev.s,gr:gr&&gr.h,run:gr||null});
  if(nb&&d===today()){const m=nLoad().daily[d];lbPost(d,{n:myName(),s:m.s,k:m.k,g:m.g}).then(()=>lbMount($('netlb2'),d))}}


/* ================= 全部玩家排行榜（Firebase 即時資料庫，用 REST 直接讀寫，不用裝套件） =================
   資料放在 /serp/<日期>/<玩家隨機 id>：{n 暱稱, s 最長節數, k 吞蛇數, g 影子連結, t 伺服器時間}。
   資料庫規則限制格式與大小、只能往上改成績；沒設定網址時整個排行榜自動隱藏。 */
const LBURL='https://puzzle-box-rank-default-rtdb.asia-southeast1.firebasedatabase.app';
const lbUrl=()=>{try{const x=localStorage.getItem('puzzlebox.lburl');if(x&&/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.firebasedatabase\.app\/?$/.test(x))return x.replace(/\/$/,'')}catch(e){}return LBURL};
/* 只有正式網站上的真人玩家能寫正式排行榜，自動測試不寫（同 app/27-core.js 的 lbCanWrite） */
const lbCanWrite=()=>lbUrl()!==LBURL||(!navigator.webdriver&&/^(puzzle\.jiangxinlab\.com|jiangxinwenguan-collab\.github\.io)$/.test(location.hostname));
const pid=()=>{const s=nLoad();if(!/^[a-z0-9]{12}$/.test(s.pid||'')){s.pid=Array.from({length:12},()=>'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random()*36)]).join('');nSave(s)}return s.pid};
const LB={cache:{},busy:{}};
/* 防作弊第 1 層（資料庫規則也會擋）：90 秒內不可能超過 LBMAX 節；同一人一分鐘最多上傳一次；一定要附走位影子 */
const LBMAX=400;
async function lbReport(d,id,btn){const u=lbUrl();if(!u||!lbCanWrite()||id===pid())return;const s=nLoad();s.rep=s.rep||{};if(s.rep[d+'/'+id]){btn.textContent='已檢舉';return}
  if(!confirm('檢舉這筆成績？3 個人檢舉就會先隱藏，等管理員確認。'))return;
  try{const r=await fetch(`${u}/rep/${d}/${id}/${pid()}.json`,{method:'PUT',headers:{'Content-Type':'application/json'},body:'true'});
    if(r.ok||r.status===401){s.rep[d+'/'+id]=1;const ks=Object.keys(s.rep);while(ks.length>200)delete s.rep[ks.shift()];nSave(s);btn.textContent='已檢舉';btn.disabled=true;delete LB.cache[d]}}catch(e){btn.textContent='失敗'}}
async function lbFetch(d,force){const u=lbUrl();if(!u)return null;const c=LB.cache[d];if(c&&!force&&Date.now()-c.at<60000)return c.list;
  if(LB.busy[d])return LB.busy[d];
  LB.busy[d]=(async()=>{try{const r=await fetch(`${u}/serp/${d}.json?orderBy=${encodeURIComponent('"s"')}&limitToLast=50`,{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json()||{};
    const [rep,ban]=await Promise.all([fetch(`${u}/rep/${d}.json`,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null),fetch(`${u}/ban.json`,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)]);
    /* 防作弊第 3 層：黑名單直接拿掉；3 人以上檢舉先隱藏，等管理員處理 */
    const nRep=id=>rep&&rep[id]&&typeof rep[id]==='object'?Object.keys(rep[id]).length:0;
    const list=Object.entries(j).filter(([k,v])=>v&&typeof v.s==='number'&&v.s<=LBMAX&&!(ban&&ban[k])&&nRep(k)<3).map(([k,v])=>({id:k,n:cleanName(v.n)||'玩家',s:v.s|0,k:v.k|0,g:typeof v.g==='string'?v.g:''})).sort((a,b)=>b.s-a.s);
    LB.cache[d]={at:Date.now(),list};return list}catch(e){return c?c.list:null}finally{LB.busy[d]=null}})();return LB.busy[d]}
async function lbPost(d,e){if(window.META){if(!META.nickOk())await META.nickCheck();if(!META.nickOk())return false}
  const u=lbUrl();if(!u||!lbCanWrite()||d!==today()||!(e.s>0&&e.s<=LBMAX)||!e.g||e.g.length<40)return false;
  try{const r=await fetch(`${u}/serp/${d}/${pid()}.json`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({n:META.nickClean(myName()),s:e.s|0,k:e.k|0,g:e.g||'',t:{'.sv':'timestamp'}})});
    if(r.ok){delete LB.cache[d];return true}}catch(e){}return false}
function lbHtml(list,d){if(!lbUrl())return'';const me=pid();
  if(list===null)return`<p class="dxp">連不上排行榜（需要網路）。</p>`;if(!list)return`<p class="dxp">排行榜載入中…</p>`;
  if(!list.length)return`<p class="dxp">今天還沒有人上榜，打一場就是第一名！</p>`;
  const i=list.findIndex(x=>x.id===me);
  return`<ul>${list.slice(0,10).map((r,k)=>`<li class="${r.id===me?'me':''}">${k<3?['🥇','🥈','🥉'][k]:k+1+'.'} ${esc(r.n)}${r.id===me?'（你）':''}<b>${r.s} 節</b>${r.id!==me&&r.g?` <button class="b" style="flex:0 0 auto;height:30px;padding:0 10px;font-size:12px" data-k="ghost" data-g="${esc(r.g)}">比影子</button>`:''}${r.id!==me?` <button class="b" style="flex:0 0 auto;height:30px;padding:0 8px;font-size:12px;background:#3a2430;color:#ffb0b8" data-k="report" data-d="${esc(d)}" data-id="${esc(r.id)}" ${nLoad().rep&&nLoad().rep[d+'/'+r.id]?'disabled':''} aria-label="檢舉 ${esc(r.n)} 的成績">${nLoad().rep&&nLoad().rep[d+'/'+r.id]?'已檢舉':'檢舉'}</button>`:''}</li>`).join('')}</ul>
    <p class="dxp" style="margin:2px 4px">${i>=0?`你今天第 ${i+1} 名，共 ${list.length}${list.length>=50?'+':''} 人上榜`:nLoad().daily[d]?'你今天還沒擠進前 50 名':'打一場今日挑戰就能上榜'}</p>`}
/* 排行榜區塊：先畫「載入中」，抓到資料再補上 */
function lbMount(el,d){if(!el)return;el.innerHTML=lbHtml(LB.cache[d]?LB.cache[d].list:undefined,d);lbFetch(d).then(l=>{if(el.isConnected)el.innerHTML=lbHtml(l,d)})}

/* ================= 分享與收連結 ================= */
const baseUrl=()=>location.origin+location.pathname;
async function share(url,text){try{if(navigator.share){await navigator.share({title:'益智合輯・星蛇大亂鬥',text,url});return'已開啟分享'}}catch(e){if(e&&e.name==='AbortError')return''}
  try{await navigator.clipboard.writeText(text+' '+url);return'連結已複製，貼給朋友就好'}catch(e){}prompt('複製這個連結給朋友',url);return''}
function readHash(){
  const h=location.hash;if(!/^#(room|g)=/.test(h))return;
  const [k,v]=h.slice(1).split('=');history.replaceState(null,'',location.pathname+location.search);
  if(k==='room'){P.levels(serpent);panel('menu',null,v)}
  else{const r=unpackRun(v||'');P.levels(serpent);if(!r)return panel('menu','這個挑戰連結壞掉了');
    if(r.h.d===today())addBoard(r.h.d,{n:r.h.n,s:r.h.s,k:r.h.k,g:v});
    panel('invite',r)}}

/* ================= 面板 UI ================= */
const css=`#netp{position:fixed;inset:0;z-index:60;display:none;align-items:flex-end;justify-content:center;background:#050a14b0}
#netp.on{display:flex}
#netp .nc{width:min(460px,100%);max-height:88vh;overflow:auto;background:linear-gradient(180deg,#1b2a48,#111c33);border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px #000a;color:var(--uink,#eaf4ff)}
#netp h2{margin:0 0 4px;font-size:20px}#netp p{margin:6px 0;font-size:13px;line-height:1.6;color:var(--udim,#8fa6c4)}
#netp .row{display:flex;gap:8px;margin:10px 0}#netp input{flex:1;min-width:0;height:44px;border-radius:12px;border:1px solid #2c4570;background:#0f1a2b;color:#fff;font-size:17px;padding:0 12px}
#netp .code{font:900 40px ui-monospace,monospace;letter-spacing:8px;text-align:center;margin:8px 0;color:#9be7ff}
#netp button.b{flex:1;height:46px;border-radius:14px;border:0;font-weight:800;font-size:15px;background:#2c4570;color:#eaf4ff}
#netp button.p{background:linear-gradient(180deg,#7ef09a,#3fbf62);color:#08200f}#netp button.y{background:linear-gradient(180deg,#ffe08a,#f5b83d);color:#2a1a08}
#netp button:disabled{opacity:.45}
#netp ul{list-style:none;margin:8px 0;padding:0}#netp li{display:flex;align-items:center;gap:8px;padding:8px 6px;border-top:1px solid #ffffff12;font-size:15px}#netp li i{width:14px;height:14px;border-radius:50%;flex:none}
#netp li b{margin-left:auto;font-variant-numeric:tabular-nums}#netp li small{color:var(--udim,#8fa6c4);font-size:12px}#netp li.me{color:#7ef09a}
#netp .err{color:#ff8fa3}#netp .x{float:right;background:none;border:0;color:#8fa6c4;font-size:26px;line-height:1;padding:0 4px}
#netp .st{display:flex;align-items:center;gap:10px;justify-content:center;margin:6px 0}#netp .st button{width:40px;height:40px;border-radius:12px;border:0;background:#2c4570;color:#fff;font-size:20px}
#netsec ul{list-style:none;margin:4px 0 6px;padding:0}#netsec li{display:flex;align-items:center;gap:8px;padding:7px 4px;border-top:1px solid #ffffff10;font-size:13px}#netsec li b{margin-left:auto}#netsec li.me{color:#7ef09a}#netsec li button{height:30px;padding:0 10px;border-radius:10px;border:0;background:#2c4570;color:#eaf4ff;font-size:12px;font-weight:700;flex:none}
#netsec .nb{display:flex;align-items:center;gap:8px;padding:7px 4px;border-top:1px solid #ffffff10;font-size:13px}#netsec .nb b{margin-left:auto}#netsec .nb button{height:30px;padding:0 10px;border-radius:10px;border:0;background:#2c4570;color:#eaf4ff;font-size:12px;font-weight:700}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const box=document.createElement('div');box.id='netp';box.innerHTML='<div class="nc"></div>';document.body.appendChild(box);
box.addEventListener('click',e=>{if(e.target===box&&(NET.state==='idle'||view==='daily'||view==='invite'))hidePanel()});
let view='menu',arg=null,err='',preCode='';
function hidePanel(){box.classList.remove('on')}
function panel(v,a,code){
  if(v!==undefined){view=v;arg=a;err=typeof a==='string'?a:'';if(code)preCode=code}
  const nc=box.firstChild;let h='';
  const close='<button class="x" data-k="close" aria-label="關閉">×</button>';
  const dot=ci=>`<i style="background:${COLS[ci%COLS.length][0]}"></i>`;
  if(view==='daily'||view==='invite'){h=view==='daily'?dailyHtml(arg):inviteHtml(arg)}
  else if(NET.state==='connecting')h=`<h2>連線中…</h2><p>正在連上連線伺服器，大約幾秒鐘。</p><div class="row"><button class="b" data-k="leave">取消</button></div>`;
  else if(NET.state==='idle'){
    h=`${close}<h2>好友房間</h2><p>開一個房間，把房號或邀請連結傳給朋友，2–8 人同場比誰最長。需要網路；房主的手機負責算整場，建議訊號好的人開房。</p>
      <div class="row"><input id="nnm" maxlength="8" readonly placeholder="你的暱稱" value="${esc(myName())}" title="暱稱在首頁右上角修改"></div>
      <div class="row"><button class="b p" data-k="create">開新房間</button></div>
      <div class="row"><input id="ncode" maxlength="5" placeholder="朋友給的 5 碼房號" autocapitalize="characters" autocomplete="off" value="${esc(preCode)}" style="text-transform:uppercase;letter-spacing:4px"><button class="b y" data-k="join" style="flex:0 0 96px">加入</button></div>
      ${err?`<p class="err">${esc(err)}</p>`:''}`}
  else{
    const rk=NET.lastRank;
    h=`<h2>${NET.host?'你的房間':'已加入房間'}</h2><div class="code">${esc(NET.code)}</div>
      ${NET.host?`<div class="row"><button class="b" data-k="invite">邀請朋友（分享連結）</button></div>`:''}
      ${rk?`<p><b style="color:#ffd166">上一場結果</b></p><ul>${rk.map((r,i)=>`<li class="${r[0]===NET.myId?'me':''}">${i+1}. ${dot(r[5])}${esc(r[1])}${r[4]?'':' <small>電腦</small>'}<b>${r[2]} 節・吞 ${r[3]}</b></li>`).join('')}</ul>`:''}
      <p>玩家 ${NET.players.length} / 8</p><ul>${NET.players.map(p=>`<li class="${p.id===NET.myId?'me':''}">${dot(p.ci)}${esc(p.nm)}${p.id===1?' <small>房主</small>':''}</li>`).join('')}</ul>
      ${NET.host?`<p>再加幾條電腦蛇一起亂鬥：</p><div class="st"><button data-k="bm">−</button><b>${NET.bots} 條</b><button data-k="bp">＋</button></div>
        <div class="row"><button class="b p" data-k="start">${rk?'再來一場':'開始對戰'}（120 秒）</button></div>`
        :`<p>${NET.state==='wait'?'這場正在進行，下一場就能加入。':'等房主按開始…'}</p>`}
      ${NET.msg?`<p class="err">${esc(NET.msg)}</p>`:''}
      <div class="row"><button class="b" data-k="leave">離開房間</button></div>`}
  nc.innerHTML=h;box.classList.add('on');if(view==='daily'&&arg&&$('netlb2'))lbMount($('netlb2'),arg.d)}
function boardHtml(d,meScore){const s=nLoad(),b=(s.board[d]||[]).slice(),mine=s.daily[d];const rows=b.map(e=>({...e,me:0}));if(mine)rows.push({n:(myName()||'你')+'（你）',s:mine.s,k:mine.k,me:1});rows.sort((a,c)=>c.s-a.s);
  if(!rows.length)return'<p class="dxp">還沒有好友成績。打完後按「分享成績」傳給朋友，他們點開就能跟你的影子比。</p>';
  return`<ul>${rows.slice(0,10).map((r,i)=>`<li class="${r.me?'me':''}">${i+1}. ${esc(r.n)}<b>${r.s} 節</b>${!r.me&&r.g?` <button class="b" style="flex:0 0 auto;height:30px;padding:0 10px;font-size:12px" data-k="ghost" data-g="${esc(r.g)}">比影子</button>`:''}</li>`).join('')}</ul>`}
function dailyHtml(a){const s=nLoad(),mine=s.daily[a.d];
  return`<button class="x" data-k="close" aria-label="關閉">×</button><h2>${a.gr?(a.score>a.gr.s?`贏過 ${esc(a.gr.n)} 的影子！`:a.score===a.gr.s?'跟影子平手！':`差 ${a.gr.s-a.score} 節追上 ${esc(a.gr.n)}`):a.nb?'今日新紀錄！':'挑戰結束'}</h2>
    <p>這次最長 <b style="color:#7ef09a">${a.score} 節</b>、吞掉 ${a.kills} 條蛇${mine?`，今天最佳 ${mine.s} 節`:''}。每天地圖都不一樣，明天再來。</p>
    ${lbUrl()&&a.d===today()?`<p><b style="color:#9be7ff">全部玩家排行</b>（${a.d}）</p><div id="netlb2">${lbHtml(LB.cache[a.d]?LB.cache[a.d].list:undefined,a.d)}</div>`:''}
    <p><b style="color:#ffd166">今日好友榜</b>（${a.d}）</p>${boardHtml(a.d)}
    ${a.d===today()?`<div class="row"><input id="nnm" maxlength="8" readonly placeholder="你的暱稱" value="${esc(myName())}" title="暱稱在首頁右上角修改"></div><div class="row"><button class="b y" data-k="sharerun">分享成績給朋友</button></div>`:''}
    <div class="row"><button class="b p" data-k="again">再挑戰一次</button><button class="b" data-k="lobby">回大廳</button></div>`}
function inviteHtml(r){return`<button class="x" data-k="close" aria-label="關閉">×</button><h2>${esc(r.h.n)} 向你挑戰！</h2>
    <p>${esc(r.h.n)} 在 ${r.h.d} 的今日挑戰長到 <b style="color:#ffd166">${r.h.s} 節</b>、吞掉 ${r.h.k} 條蛇。走位錄成了半透明影子，在同一張地圖比比看。${r.h.d===today()?'成績已加進你的今日好友榜。':''}</p>
    <div class="row"><button class="b p" data-k="race">跟影子比賽</button></div><div class="row"><button class="b" data-k="close">先不要</button></div>`}
box.addEventListener('click',async e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
  beep(660,0.06);
  if(k==='close'){if(NET.state==='idle'||view==='daily'||view==='invite'){view='menu';hidePanel()}}
  else if(k==='create')createRoom();
  else if(k==='join'){preCode=($('ncode')||{}).value||'';joinRoom(preCode)}
  else if(k==='leave'){leave(true);view='menu';err='';panel();if(curPlaying())P.levels(serpent)}
  else if(k==='bm'){NET.bots=Math.max(0,NET.bots-1);pushRoom()}
  else if(k==='bp'){NET.bots=Math.min(8-NET.players.length+4,NET.bots+1);pushRoom()}
  else if(k==='start')startHost();
  else if(k==='invite'){const m=await share(`${baseUrl()}#room=${NET.code}`,`來星蛇大亂鬥跟我對戰！房號 ${NET.code}`);NET.msg=m;panel();NET.msg=''}
  else if(k==='again'){view='menu';startDaily(arg&&arg.run||null)}
  else if(k==='lobby'){view='menu';hidePanel();P.levels(serpent)}
  else if(k==='sharerun'){const s=nLoad(),m=s.daily[today()];if(!m)return;const r=unpackRun(m.g);if(r&&myName()&&r.h.n!==myName()){r.h.n=myName();m.g=packRun(r.h,r.smp);nSave(s)}
    const t=await share(`${baseUrl()}#g=${m.g}`,`我在星蛇大亂鬥今日挑戰長到 ${m.s} 節，敢來跟我的影子比嗎？`);if(t){b.textContent=t}}
  else if(k==='ghost'){const r=unpackRun(b.dataset.g);if(r){view='menu';startDaily(r)}}
  else if(k==='report')lbReport(b.dataset.d,b.dataset.id,b);
  else if(k==='race'){const r=arg;view='menu';startDaily(r)}});

/* ================= 掛進星蛇大廳 ================= */
const L0=serpent.lobby;
serpent.lobby=function(pg,go,bx,run){L0.call(serpent,pg,go,bx,run);
  const s=nLoad(),d=today(),mine=s.daily[d];
  const ic1='<path d="M12 24a4 4 0 100-8 4 4 0 000 8zm16 0a4 4 0 100-8 4 4 0 000 8zM6 31c1-4 4-6 6-6s5 2 6 6m4 0c1-4 4-6 6-6s5 2 6 6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  const ic2='<path d="M20 9l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#fff"/>';
  bx.insertAdjacentHTML('afterbegin',`<section class="chap" id="netsec"><h3><div><span style="color:#3ad0ff">連線對戰</span>跟朋友一起玩</div></h3><div class="dxh">
    <button class="dxb" data-net="room" style="--hc:#3ad0ff"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#3ad0ff"/>${ic1}</svg><b>好友房間</b><small>${NET.state!=='idle'&&NET.code?`房間 ${esc(NET.code)} 進行中`:'開房給房號，2–8 人即時對戰'}</small></button>
    <button class="dxb" data-net="daily" style="--hc:#ffd447"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#ffd447"/>${ic2}</svg><b>今日挑戰</b><small>${mine?`今天最佳 ${mine.s} 節`:'每天一張新地圖、90 秒一條命'}</small></button></div>
    ${lbUrl()?`<p class="dxp" style="margin:4px 4px 2px"><b style="color:#9be7ff">今日全部玩家排行</b></p><div id="netlb"></div>`:''}
    <p class="dxp" style="margin:4px 4px 2px"><b style="color:#ffd166">今日好友榜</b></p>${boardHtml(d)}</section>`);
  lbMount(bx.querySelector('#netlb'),d);
  const sec=bx.querySelector('#netsec');
  sec.addEventListener('click',e=>{const b=e.target.closest('[data-net],[data-k]');if(!b)return;e.stopPropagation();beep(660,0.06);
    if(b.dataset.net==='room')panel(NET.state==='idle'?'menu':view==='daily'||view==='invite'?'menu':undefined);
    else if(b.dataset.net==='daily')startDaily(null);
    else if(b.dataset.k==='ghost'){const r=unpackRun(b.dataset.g);if(r)startDaily(r)}
    else if(b.dataset.k==='report')lbReport(b.dataset.d,b.dataset.id,b)})};
window.addEventListener('hashchange',readHash);
setTimeout(readHash,300);
window.__NET={NET,lbFetch,lbPost,Sim,packRun,unpackRun,startDaily,createRoom,joinRoom,startHost,panel,leave,addBoard};
})();
