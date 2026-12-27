/* 彈珠夜市的規則核心（不碰畫面，可以用 node 快轉試玩）
   - 彈珠沿格子中心直走：三角板轉彎、攤位和障礙彈回來，離開盤面就進外圈水管繞回入口
   - 攤位的撥桿伸到隔壁格（或外圈水管），彈珠經過就算撞一下，撞滿次數出餐
   - 盤內連撞不回水管，出的餐會越來越大份 */
const PNC=(()=>{
const DX=[0,1,0,-1],DY=[-1,0,1,0],G=.78;/* 方向：0 上 1 右 2 下 3 左；G＝水管離盤面多遠 */
/* 攤位：need 撞幾下出一次餐、dmg 餵飽多少、p 價錢、un 贏幾場解鎖 */
const SH={
  saus:{n:'香腸攤',need:1,dmg:9,p:10,un:0,c:'#e8603a',d:'一次一根，專挑最前面的客人',e3:'一次兩根',e5:'一次三根'},
  boba:{n:'珍奶攤',need:2,dmg:4,p:12,un:0,c:'#b07a4a',d:'噴出五顆珍珠，散開來打',e3:'多三顆珍珠',e5:'再多四顆珍珠'},
  corn:{n:'爆米花攤',need:3,dmg:15,p:14,un:0,c:'#ffb83a',d:'丟進人群裡炸開，一群一起吃',e3:'爆炸更大圈',e5:'炸完再炸一次'},
  cut:{n:'雞排攤',need:3,dmg:11,p:14,un:0,c:'#d8923a',d:'雞排飛出去再飛回來，沿路都吃到',e3:'雞排變大片',e5:'一次兩片'},
  ball:{n:'貢丸攤',need:4,dmg:13,p:14,un:0,c:'#c8a08a',d:'大貢丸一路滾上去，把客人往後推',e3:'推得更遠',e5:'貢丸變巨大'},
  tofu:{n:'臭豆腐攤',need:3,dmg:7,p:14,un:1,c:'#7ab84a',d:'留下一團香味，站在裡面會一直飽',e3:'香味留更久',e5:'香味範圍更大'},
  haw:{n:'糖葫蘆攤',need:3,dmg:20,p:14,un:2,c:'#e83a5a',d:'一整串直直穿過去，整排都吃到',e3:'串得更寬',e5:'一次兩串'},
  ice:{n:'剉冰攤',need:4,dmg:8,p:14,un:3,c:'#6ac8f0',d:'冰到頭痛，一群客人走超慢',e3:'冰更久',e5:'直接冰住一下'},
  cat:{n:'招財貓',need:4,dmg:0,p:16,un:5,c:'#ffd84a',d:'不出餐，出餐時招來零錢',e3:'零錢變多',e5:'還會補一點櫃台'},
  pop:{n:'跳跳糖攤',need:4,dmg:15,p:16,un:7,c:'#b06aff',d:'從一張嘴跳到下一張嘴',e3:'多跳三個人',e5:'再多跳四個人'},
  tea:{n:'青草茶攤',need:6,dmg:0,p:16,un:9,c:'#4aa87a',d:'喝一杯消消氣，修好一點櫃台',e3:'修更多',e5:'加一層護墊擋一次拍桌'},
  moc:{n:'麻糬攤',need:3,dmg:9,p:16,un:4,c:'#ffb0c8',d:'QQ 的麻糬在場上亂彈，碰到誰就黏誰一口',e3:'彈更久',e5:'一次兩顆'},
  ring:{n:'套圈圈攤',need:4,dmg:12,p:16,un:12,c:'#ff7ac0',d:'套住最前面的客人，拉回後面去',e3:'一次套兩個',e5:'一次套三個'}};
const KS=Object.keys(SH),MUL=[0,1,2.15,4.6,9.8,21],MAXL=5;
/* 客人：hp 倍率、v 速度、c 零錢、a 拍桌力道 */
const EN={
  pup:{n:'小饞',hp:1,v:.52,c:1,a:1,r:.42,t:'肚子咕嚕叫，看到什麼都想吃'},
  run:{n:'衝衝',hp:.55,v:1.05,c:1,a:1,r:.36,t:'怕賣完，用跑的'},
  big:{n:'大胃',hp:3.4,v:.34,c:3,a:2,r:.68,t:'要吃三倍才會飽'},
  pick:{n:'挑食鬼',hp:1.5,v:.5,c:2,a:1,r:.44,t:'同一家連吃兩口就嫌膩，換一家餵才有效'},
  umb:{n:'撐傘客',hp:1.3,v:.46,c:2,a:1,r:.46,t:'雨傘會擋掉前四份，從天上丟的擋不到'},
  cutq:{n:'插隊王',hp:1.2,v:.4,c:2,a:1,r:.44,t:'每隔幾秒就往前插隊'},
  trio:{n:'疊羅漢',hp:1.9,v:.42,c:2,a:2,r:.56,t:'餵飽了才發現是三個人疊在一起'},
  far:{n:'大嗓門',hp:1.4,v:.5,c:2,a:1,r:.46,rg:6.6,t:'站得老遠就開始喊，隔空也會吵到櫃台'},
  thief:{n:'賴帳仔',hp:1.1,v:.78,c:3,a:0,r:.4,t:'不拍桌，但會摸走零錢就跑'},
  b0:{n:'大胃王冠軍',hp:20,v:.2,c:20,a:4,r:1.15,boss:1,t:'餓到一半會叫粉絲來助陣'},
  b1:{n:'美食評論家',hp:18,v:.21,c:20,a:4,r:1.05,boss:1,t:'會給攤位貼負評，彈珠撞三下才撕得掉'},
  b2:{n:'網紅直播主',hp:17,v:.24,c:20,a:4,r:1.05,boss:1,t:'閃光燈一閃，彈珠會慢下來'},
  b3:{n:'愛轉板的阿伯',hp:19,v:.21,c:20,a:4,r:1.1,boss:1,t:'嘴上說幫忙，手一直去轉你的三角板'}};
/* 夜市：盤面大小、入口 [邊,第幾格]、障礙、出沒的客人 */
const VN=[
  {n:'河堤夜市',w:5,h:5,door:[3,2],ob:[],lan:[[2,2]],pool:['pup','run','big'],rule:'第一次擺攤的好地方'},
  {n:'廟口夜市',w:5,h:5,door:[3,1],ob:[[1,3],[3,1]],lan:[[2,2],[2,3]],pool:['pup','big','cutq','umb'],rule:'有香爐擋路，可以花錢請人搬走'},
  {n:'後站夜市',w:6,h:4,door:[0,1],ob:[[4,2]],lan:[[2,1],[3,2]],pool:['pup','run','trio','thief'],rule:'火車每隔一陣子經過，水管會變超快',ev:'train'},
  {n:'海邊夜市',w:5,h:5,door:[1,3],ob:[[0,0],[2,2]],lan:[[1,2],[3,1]],pool:['pup','umb','far','pick','run'],rule:'海風一吹，客人會被推著往前衝',ev:'wind'},
  {n:'山城夜市',w:5,h:5,door:[2,2],ob:[],pt:[[0,1],[4,3]],lan:[[2,1],[2,2]],pool:['pup','big','cutq','trio','pick'],rule:'盤上有兩個地下道，彈珠會從另一頭出來'},
  {n:'月光夜市',w:6,h:5,door:[3,2],ob:[[2,0],[3,4],[5,2]],lan:[[2,2],[3,2],[1,3]],pool:['pup','thief','far','trio','pick','umb','big'],rule:'月亮躲起來的時候，客人會看不清楚',ev:'moon'}];
/* 三選一的加料；mx 最多拿幾次 */
const PK={
  dmg:{n:'加量不加價',d:'每份餐多 18%',mx:9},
  ball:{n:'多一顆彈珠',d:'馬上多一顆彈珠',mx:3},
  wax:{n:'彈珠上蠟',d:'盤內速度快 18%',mx:4},
  oil:{n:'水管上油',d:'水管速度快 25%',mx:4},
  combo:{n:'連撞手感',d:'盤內連撞加成更高',mx:4},
  sell:{n:'全額退費',d:'收掉攤位拿回全部的錢',mx:1},
  merge:{n:'合成紅包',d:'每合成一次拿 5 元',mx:2},
  cheap:{n:'老闆算便宜',d:'買東西打 85 折',mx:3},
  corner:{n:'角間店面',d:'四個角落的攤位多 70%',mx:2},
  near:{n:'鄰居相挺',d:'隔壁每有一家不同的攤位多 8%',mx:3},
  tap:{n:'拍桌練習',d:'拍桌次數多一次、回得更快',mx:2},
  luck:{n:'老闆多送的',d:'有 12% 機會一次出兩份',mx:4},
  glue:{n:'地板黏黏的',d:'客人走路慢 9%',mx:4},
  fix:{n:'櫃台加固',d:'修好 8 點，上限多 4 點',mx:9},
  spicy:{n:'加辣',d:'吃到的人會再飽一下，多 20%',mx:3},
  boss:{n:'大胃剋星',d:'對頭目多 35%',mx:3},
  tip:{n:'小費罐',d:'每波收攤多拿 8 元',mx:3},
  tri:{n:'板子送你',d:'拿到兩塊二級三角板',mx:3}};
const clampN=(v,a,b)=>v<a?a:v>b?b:v;
const mul32=s=>{let h=s>>>0;return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* ---------- 盤面 ----------
   格子內容：null 空、{k:'tri',l,o} 三角板（o＝實心的角：0 左上 1 右上 2 右下 3 左下）、
   {k:攤位,l,a:撥桿方向位元} 、{k:'ob'} 障礙、{k:'pt'} 地下道 */
const OPEN=[[1,2],[3,2],[3,0],[1,0]];/* 三角板開口的兩邊 */
const at=(B,x,y)=>x<0||y<0||x>=B.w||y>=B.h?undefined:B.g[y*B.w+x];
/* 往 d 走會不會被這格擋住 */
const solid=(q,d)=>!q||q.k==='pt'?false:q.k==='tri'?!OPEN[q.o].includes((d+2)%4):true;
const per=B=>2*(B.w+B.h+4*G);
/* 盤邊某一格對應的水管位置（順時針，從左上角開始） */
const railS=(B,side,i)=>{const L=B.w+2*G,M=B.h+2*G;return side===0?G+i+.5:side===1?L+G+i+.5:side===2?L+M+G+(B.w-1-i)+.5:L+M+L+G+(B.h-1-i)+.5};
const railXY=(B,s)=>{const L=B.w+2*G,M=B.h+2*G,P=per(B);s=((s%P)+P)%P;if(s<L)return[s-G,-G];s-=L;if(s<M)return[B.w+G,s-G];s-=M;if(s<L)return[B.w+G-s,B.h+G];s-=L;return[-G,B.h+G-s]};
const doorCell=B=>{const [s,i]=B.door;return s===0?[i,0]:s===1?[B.w-1,i]:s===2?[i,B.h-1]:[0,i]};
const hasArm=(q,d)=>q&&q.a!==undefined&&(q.a>>d&1);
/* 水管上的撥桿：[位置, 格子編號] */
const railArms=B=>{const R=[];for(let y=0;y<B.h;y++)for(let x=0;x<B.w;x++){const q=B.g[y*B.w+x];if(!q||q.a===undefined)continue;[[0,y===0,x],[1,x===B.w-1,y],[2,y===B.h-1,x],[3,x===0,y]].forEach(([d,e,i])=>{if(e&&hasArm(q,d))R.push([railS(B,d,i),y*B.w+x])})}return R};

/* 彈珠：mode r 在水管、m 在盤內走一段 */
const mkBall=(B,s)=>({m:'r',s,run:0,x:0,y:0,v:1,e:1,cb:0});
/* 走 dist 這麼遠（單位：格），撞到東西呼叫 hit(格子編號, 彈珠, 種類) */
function move(B,b,dist,hit,back){let guard=40;
  while(dist>1e-9&&guard--){
    if(b.m==='r'){const P=per(B),ds=railS(B,B.door[0],B.door[1]);let gap=((ds-b.s)%P+P)%P;if(gap<1e-6)gap=b.run<.01?P:0;const go=Math.min(dist,gap);
      for(const [q,i] of B.ra){const g=((q-b.s)%P+P)%P;if(g>1e-9&&g<=go+1e-9)hit(i,b,'rail')}
      b.s=(b.s+go)%P;b.run+=go;dist-=go;[b.x,b.y]=railXY(B,b.s);
      if(go>=gap-1e-9){const [cx,cy]=doorCell(B),d=(B.door[0]+2)%4;b.m='m';b.d=d;b.c=[cx-DX[d],cy-DY[d]];b.x0=b.x;b.y0=b.y;b.from=1;b.v=1;b.cb=0;b.e=1;plan(B,b)}
      continue}
    const L=Math.hypot(b.x1-b.x0,b.y1-b.y0),left=L-b.u,go=Math.min(dist,left);b.u+=go;dist-=go;const k=L?b.u/L:1;b.x=b.x0+(b.x1-b.x0)*k;b.y=b.y0+(b.y1-b.y0)*k;
    if(b.u>=L-1e-9)arrive(B,b,hit,back)}
  return b}
/* 從現在的位置決定下一段；b.c 是所在格（從入口進來時是盤外那格） */
function plan(B,b){const nx=b.c[0]+DX[b.d],ny=b.c[1]+DY[b.d],q=at(B,nx,ny);b.u=0;b.x0=b.x;b.y0=b.y;
  if(q===undefined){/* 走出盤面 */const side=b.d,i=side%2===0?b.c[0]:b.c[1];b.out=railS(B,side,i);[b.x1,b.y1]=railXY(B,b.out);b.k='out';return}
  if(solid(q,b.d)){b.x1=nx+.5-DX[b.d]*.66;b.y1=ny+.5-DY[b.d]*.66;b.k='hit';b.hi=ny*B.w+nx;return}
  b.x1=nx+.5;b.y1=ny+.5;b.k='cell';b.n=[nx,ny]}
function arrive(B,b,hit,back){
  if(b.k==='out'){b.m='r';b.s=b.out;b.run=0;b.x=b.x1;b.y=b.y1;back&&back(b);b.cb=0;b.v=1;b.e=1;return}
  if(b.k==='hit'){hit(b.hi,b,'face');b.d=(b.d+2)%4;b.u=0;b.x0=b.x1;b.y0=b.y1;
    if(b.from&&(b.c[0]<0||b.c[1]<0||b.c[0]>=B.w||b.c[1]>=B.h)){/* 一進門就撞到，直接退回水管 */b.out=railS(B,B.door[0],B.door[1]);[b.x1,b.y1]=railXY(B,b.out);b.k='out';return}
    b.x1=b.c[0]+.5;b.y1=b.c[1]+.5;b.k='cell';b.n=b.c;return}
  b.c=b.n;b.from=0;b.x=b.x1;b.y=b.y1;const [x,y]=b.c,i=y*B.w+x;
  for(let d=0;d<4;d++){const q=at(B,x+DX[d],y+DY[d]);if(q&&hasArm(q,(d+2)%4))hit((y+DY[d])*B.w+x+DX[d],b,'arm')}
  const q=B.g[i];
  if(q&&q.k==='tri'){const o=OPEN[q.o],inn=(b.d+2)%4;b.d=o[0]===inn?o[1]:o[0];if(q.l>1)b.v=Math.min(2.2,b.v*(q.l>2?1.35:1.22));b.e=Math.min(3,Math.max(b.e,q.l));hit(i,b,'tri')}
  else if(q&&q.k==='pt'){const j=B.g.findIndex((z,m)=>z&&z.k==='pt'&&m!==i);if(j>=0){b.c=[j%B.w,Math.floor(j/B.w)];b.x=b.c[0]+.5;b.y=b.c[1]+.5;hit(j,b,'pt')}}
  plan(B,b)}
const TC=2;/* 轉一次彎，連撞多算兩下 */const SPI=5.6,SPR=13;/* 每秒幾格：盤內、水管 */
/* 一圈會怎麼走：回傳路線點、每家撞幾下、花幾秒 */
function lap(B,P){P=P||{};B.ra=railArms(B);const b=mkBall(B,railS(B,B.door[0],B.door[1]));b.run=9;const H={},pts=[];let T=0,n=0,inn=0,cb=0;const wax=1+.18*(P.wax|0),oil=1+.25*(P.oil|0);
  const cs=.20+.06*(P.combo|0);let done=false;const hit=(i,q,w)=>{const z=B.g[i];if(w==='tri'){cb+=TC;return}if(!z||z.k==='ob'||z.k==='tri'||z.k==='pt')return;const c=w==='rail'?0:cb++;const h=H[i]||(H[i]=[0,0]);const u=w==='rail'?1:q.e;h[0]+=u;h[1]+=u*(1+Math.min(cs*c,3.4+.5*(P.combo|0)));n+=u;if(w!=='rail')inn+=u};
  let g=700;while(!done&&g--){const v=b.m==='r'?SPR*oil:SPI*wax*b.v,dt=.03;const m0=b.m;move(B,b,v*dt,hit,()=>{cb=0});T+=dt;if(b.m==='m'||m0==='m')pts.push([b.x,b.y]);if(m0==='m'&&b.m==='r')b.home=1;if(b.home&&b.m==='m')done=true;if(b.home&&b.run>per(B)-.35)done=true}
  return{pts,H,T,n,inn}}

/* ---------- 一場營業 ---------- */
class Core{
  constructor(o){this.o=o;this.vn=VN[o.v|0];this.D=o.D||0;this.R=mul32(o.sd||1);this.ev=[];this.t=0;this.rec=o.rec||{};this.deck=o.deck&&o.deck.length?o.deck:['saus','boba','corn','cut','ball'];this.end=o.endless?1e9:10;
    const v=this.vn;this.B={w:v.w,h:v.h,door:v.door,g:Array(v.w*v.h).fill(null),ra:[]};v.ob.forEach(([x,y])=>this.B.g[y*v.w+x]={k:'ob'});(v.pt||[]).forEach(([x,y])=>this.B.g[y*v.w+x]={k:'pt'});
    this.P={};this.mhp=20+(o.hp|0)*2;this.hp=this.mhp;this.pad=0;this.c=38+(o.cash|0)*5;this.w=0;this.nb=1;this.bb=0;this.ph='shop';this.fed=0;this.rr=0;this.maxCb=0;this.perf=0;this.tch=this.tmax();this.E=[];this.S=[];this.Z=[];this.balls=[];this.hist=[];this.dmgBy={};this.give=[];
    if(o.save)this.load(o.save);else{const [cx,cy]=doorCell(this.B),d=(v.door[0]+2)%4,x=cx+DX[d]*2,y=cy+DY[d]*2;/* 開場先送一家香腸攤，擺在彈珠會經過的地方 */this.B.g[y*v.w+x]={k:this.deck.includes('saus')?'saus':this.deck[0],l:1,a:v.door[0]%2?1:2};this.roll()}}
  tmax(){return 3+(this.o.tap|0)+(this.P.tap|0)}
  save(){const s={g:this.B.g,P:this.P,mhp:this.mhp,hp:this.hp,pad:this.pad,c:this.c,w:this.w,nb:this.nb,bb:this.bb,fed:this.fed,of:this.of,maxCb:this.maxCb,pk:this.pks||0,give:this.give,sd:Math.floor(this.R()*1e9)};return JSON.parse(JSON.stringify(s))}
  load(s){s=JSON.parse(JSON.stringify(s));this.B.g=s.g;['P','mhp','hp','pad','c','w','nb','bb','fed','of','maxCb','give'].forEach(k=>this[k]=s[k]);this.pks=s.pk||null;this.R=mul32(s.sd||1);if(this.pks)this.ph='perk'}
  /* ----- 進貨 ----- */
  price(q){const b=q.k==='tri'?5:SH[q.k].p,l=q.l>1?1.85**(q.l-1):1;return Math.max(1,Math.round(b*l*(1-.15*(this.P.cheap|0))))}
  roll(){const r=this.R,L=[];let nt=0;for(let i=0;i<3;i++){let q;const hi=this.w>=4&&r()<.10+.02*this.w?2:1;if(r()<(nt?.16:.40)){q={k:'tri',l:hi,o:Math.floor(r()*4)};nt++}else{const k=this.deck[Math.floor(r()*this.deck.length)];q={k,l:hi,a:this.arms(r)}}L.push(q)}this.of=L}
  /* 撥桿：多半一根，運氣好兩根 */arms(r){const d=Math.floor(r()*4);return 1<<d|(r()<.28?1<<((d+(r()<.5?2:1))%4):0)}
  rrCost(){return 3+this.rr*2}
  reroll(){const p=this.rrCost();if(this.c<p)return false;this.c-=p;this.rr++;this.hist=[];this.roll();return true}
  ballCost(){return Math.round(45*Math.pow(1.9,this.bb))}
  buyBall(){const p=this.ballCost();if(this.c<p||this.nb>=7)return false;this.snap();this.c-=p;this.bb++;this.nb++;return true}
  snap(){this.hist.push(JSON.stringify([this.B.g,this.c,this.of,this.nb,this.bb,this.give]));if(this.hist.length>30)this.hist.shift()}
  undo(){const h=this.hist.pop();if(!h)return false;[this.B.g,this.c,this.of,this.nb,this.bb,this.give]=JSON.parse(h);this.gb=null;return true}
  can(a,b){return a&&b&&a.k===b.k&&a.l===b.l&&a.l<(a.k==='tri'?3:MAXL)}
  /* 從商店（{s:i}）、贈品（{f:i}）或盤上（{b:i}）放到第 j 格 */
  src(z){return z.s!==undefined?this.of[z.s]:z.f!==undefined?this.give[z.f]:this.B.g[z.b]}
  put(z,j){const q=this.src(z),t=this.B.g[j];if(!q||z.b===j)return'';if(t&&(t.k==='ob'||t.k==='pt'))return'';const m=this.can(q,t);if(t&&!m&&z.b===undefined)return'full';
    if(z.s!==undefined&&this.c<this.price(q))return'poor';this.snap();
    if(z.s!==undefined){this.c-=this.price(q);this.of[z.s]=null}else if(z.f!==undefined)this.give.splice(z.f,1);else this.B.g[z.b]=m?null:t||null;
    if(m){t.l++;/* 兩家的撥桿都留著 */if(t.a!==undefined)t.a|=q.a;this.c+=5*(this.P.merge|0);return'merge'}
    this.B.g[j]=q;return'put'}
  rot(j){const q=this.B.g[j];if(!q||q.k==='ob'||q.k==='pt')return false;this.snap();this.spin(q);return true}
  spin(q){if(q.k==='tri')q.o=(q.o+1)%4;else q.a=(q.a<<1&15)|(q.a>>3)}
  back(q){const b=q.k==='tri'?5:SH[q.k].p;return Math.max(1,Math.round(b*Math.pow(2,q.l-1)*(this.P.sell?1:.6)*(1-.15*(this.P.cheap|0))))}
  sell(j){const q=this.B.g[j];if(!q||q.k==='ob'||q.k==='pt')return 0;this.snap();const p=this.back(q);this.c+=p;this.B.g[j]=null;return p}
  obCost(){return 18+this.w*3}
  clearOb(j){if(this.B.g[j]&&this.B.g[j].k==='ob'&&this.c>=this.obCost()){this.snap();this.c-=this.obCost();this.B.g[j]=null;return true}return false}
  /* ----- 出餐威力 ----- */
  pow(i,q){const P=this.P;let m=MUL[q.l]*(1+.10*(this.rec[q.k]|0))*(1+.04*(this.o.atk|0))*(1+.18*(P.dmg|0));const x=i%this.B.w,y=Math.floor(i/this.B.w);if(P.corner&&(x===0||x===this.B.w-1)&&(y===0||y===this.B.h-1))m*=1+.7*P.corner;if(this.lan(i))m*=1.6;if(P.near){const s=new Set();for(let d=0;d<4;d++){const z=at(this.B,x+DX[d],y+DY[d]);if(z&&SH[z.k]&&z.k!==q.k)s.add(z.k)}m*=1+.08*P.near*s.size}return m}
  lan(i){return(this.vn.lan||[]).some(([x,y])=>y*this.B.w+x===i)}
  /* ----- 開始一波 ----- */
  list(w){const n=Math.round((7+w*1.9)*(this.vn.w>5?1.05:1)),L=[],r=mul32((this.o.sd||1)*31+w*977),pool=this.vn.pool,boss=w%5===4;
    for(let i=0;i<n;i++){const m=Math.min(pool.length,1+Math.floor((w+1)*.7+(this.D>1?1:0)+r()*.6));let k=pool[Math.floor(Math.pow(r(),1.25)*m)];L.push(k)}
    if(boss){L.length=Math.round(n*.62);L.splice(Math.floor(L.length*.35),0,'b'+((this.o.v|0)+Math.floor(w/5)*2+(this.o.heat|0))%4)}return L}
  hpOf(w){return 34*Math.pow(1.5,Math.min(w,14))*Math.pow(1.2,Math.max(0,w-14))*(1+.2*this.D*Math.min(1,.2+w*.1))*(this.vn.ev==='wind'||!this.o.v?.9:this.vn.ev==='moon'?1.35:1)}
  start(){if(this.ph!=='shop')return;this.ph='fight';this.hist=[];this.wt=0;this.tch=this.tmax();this.trt=0;this.tilt=0;this.warn=0;this.turbo=0;this.slow=0;this.q=this.list(this.w);this.nq=this.q.length;this.gap=clampN(1.9-this.w*.07,.75,2)*(this.vn.w>5?.95:1);this.sp=.4;this.E=[];this.S=[];this.Z=[];this.balls=[];this.B.ra=railArms(this.B);this.B.g.forEach(q=>{if(q){delete q.n;delete q.bad;delete q.or}});
    const ds=railS(this.B,...this.B.door),P=per(this.B);for(let i=0;i<this.nb;i++){const b=mkBall(this.B,((ds-2-i*P/this.nb)%P+P)%P);b.run=1;[b.x,b.y]=railXY(this.B,b.s);this.balls.push(b)}this.evT=8}
  spawn(k,x,y,hk){const e=EN[k],hp=this.hpOf(this.w)*e.hp*(hk||1);const z={k,e,x:x===undefined?.8+this.R()*8.4:x,y:y===undefined?-.4:y,hp,mx:hp,v:e.v*(1+.012*Math.min(20,this.w)+.012*Math.min(20,this.D)),r:e.r,at:0,sl:0,st:0,kb:0,t:this.R()*9,um:k==='umb'?4:0,cd:3+this.R(),last:'',ph:0,id:this.nid=(this.nid|0)+1};this.E.push(z);return z}
  hurt(e,d,k,o){if(e.hp<=0)return;o=o||{};if(e.um>0&&!o.top){e.um--;this.ev.push({t:'umb',e});if(e.um===0)this.ev.push({t:'umbx',e});return}if(e.k==='pick'){if(e.last===k){d*=.3;if(!e.bo||this.t-e.bo>.8){e.bo=this.t;this.ev.push({t:'bored',e})}}e.last=k}if(e.e.boss)d*=1+.35*(this.P.boss|0);if(this.P.spicy&&!o.dot)d*=1+.2*this.P.spicy;
    e.hp-=d;e.hit=.12;this.dmgBy[k]=(this.dmgBy[k]||0)+Math.min(d,d+Math.min(0,e.hp));this.ev.push({t:'hurt',e,d,k,dot:o.dot});if(e.hp<=0)this.full(e)}
  full(e){this.fed++;this.c+=e.e.c;this.ev.push({t:'full',e});if(e.k==='trio')for(let i=-1;i<2;i++)this.spawn('run',clampN(e.x+i*.7,.5,9.5),e.y-.2,.6)}
  /* ----- 彈珠撞到 ----- */
  hit(i,b,w){const q=this.B.g[i];if(!q)return;if(w==='tri'){b.cb+=TC;this.ev.push({t:'tri',i,l:q.l});return}if(w==='pt'){this.ev.push({t:'pt',i});return}if(q.k==='ob'||q.k==='tri'){this.ev.push({t:'tok',i,b});return}
    b.lh=this.t;b.li=i;if(q.bad){q.bad--;this.ev.push({t:'peel',i,done:!q.bad});return}const u=w==='rail'?1:b.e;if(w!=='rail')b.cb++;if(b.cb>this.maxCb)this.maxCb=b.cb;q.n=(q.n|0)+u;this.ev.push({t:'hit',i,b,cb:b.cb,w});while(q.n>=SH[q.k].need){q.n-=SH[q.k].need;this.serve(i,q,this.cmb(w==='rail'?0:b.cb))}}
  cmb(cb){return 1+Math.min((.20+.06*(this.P.combo|0))*Math.max(0,cb-1),3.4+.5*(this.P.combo|0))}
  front(n){return this.E.filter(e=>e.hp>0&&e.y>-.2&&!(e.hid)).sort((a,b)=>b.y-a.y).slice(0,n)}
  crowd(rad){let best=null,bs=-1;const L=this.E.filter(e=>e.hp>0&&e.y>0);for(const e of L){let s=0;for(const f of L)if(Math.hypot(e.x-f.x,e.y-f.y)<rad+f.r)s+=1+(f.e.boss?2:0)+f.y*.08;if(s>bs){bs=s;best=e}}return best}
  serve(i,q,cm,free){const k=q.k,l=q.l,m=this.pow(i,q)*cm,d=SH[k].dmg*m,x=((i%this.B.w)+.5)/this.B.w*10,y=10.3,e3=l>=3,e5=l>=5;let tm=1;if(this.P.luck&&this.R()<.12*this.P.luck)tm=2;this.ev.push({t:'serve',i,k,l,cm,free,tm});
    for(let z=0;z<tm;z++){const dl=.16+z*.14,S=o=>this.S.push(Object.assign({k,x,y,i,dl,d,l,t:0},o));
      if(k==='saus'){const n=e5?3:e3?2:1;for(let j=0;j<n;j++)S({j,dl:dl+j*.07,d:d/(n===1?1:n*.78),v:13})}
      else if(k==='boba'){const n=e5?12:e3?8:5;for(let j=0;j<n;j++){S({j,dl:dl+j*.05,d:d*5/n*(e3?1.15:1),v:12,sp:(j-(n-1)/2)*.9/n*5})}}
      else if(k==='corn')S({lob:1,rad:e3?2:1.5,d:d,two:e5?1:0});
      else if(k==='ice')S({lob:1,rad:e3?2.1:1.8,fz:e3?3.6:2.4,stp:e5?1:0});
      else if(k==='tofu')S({lob:1,rad:e5?2.1:1.5,dur:e3?5:3.4});
      else if(k==='cut')for(let j=0;j<(e5?2:1);j++)S({bo:1,w:e3?1:.72,dl:dl+j*.3,v:11,j});
      else if(k==='ball')S({rl:1,w:e5?1.5:.95,v:5.2,pu:e3?1.6:1});
      else if(k==='haw')for(let j=0;j<(e5?2:1);j++)S({pi:1,w:e3?.85:.55,v:17,dl:dl+j*.12,j});
      else if(k==='pop')S({ch:e5?11:e3?7:4,v:15,seen:[]});
      else if(k==='moc')for(let j=0;j<(e5?2:1);j++)S({mo:1,v:9,dur:e3?4.2:2.8,dl:dl+j*.15,j});
      else if(k==='ring')for(let j=0;j<(e5?3:e3?2:1);j++)S({rg:1,j,v:14,dl:dl+j*.08});
      else if(k==='cat'){const g=Math.max(1,Math.round((l<2?1:l<3?2:l<4?4:l<5?7:12)*Math.min(1.6,cm)));this.c+=g;this.ev.push({t:'coin',i,g});if(e5&&this.hp<this.mhp)this.hp=Math.min(this.mhp,this.hp+.5)}
      else if(k==='tea'){const g=(l<2?.6:l<3?1:l<4?1.8:l<5?2.6:4)*Math.min(1.5,cm);if(this.hp<this.mhp){this.hp=Math.min(this.mhp,this.hp+g);this.ev.push({t:'heal',i,g})}if(e5&&this.pad<3){this.pad++;this.ev.push({t:'pad',i})}}}}
  /* 拍桌：任何地方點一下。拍在彈珠剛好碰到攤位的瞬間＝神拍 */
  tap(){if(this.ph!=='fight'||this.tilt>0)return'';if(this.tch<1){if(this.warn>0){this.tilt=1.6;this.warn=0;this.ev.push({t:'tilt'});return'tilt'}this.warn=1.4;this.ev.push({t:'warn'});return'warn'}this.tch--;let hitI=-1;
    for(const b of this.balls){if(b.lh!==undefined&&this.t-b.lh<.13){hitI=b.li;break}const nx=this.peek(b);if(nx>=0){hitI=nx;break}}
    this.turbo=.9;if(hitI>=0){const q=this.B.g[hitI];if(q&&SH[q.k]&&!q.bad){this.perf++;this.serve(hitI,q,1.6,1);this.ev.push({t:'perf',i:hitI});return'perf'}}this.ev.push({t:'tap'});return'tap'}
  peek(b){let r=-1;const c=Object.assign({},b,{c:b.c&&b.c.slice(),n:b.n&&b.n.slice()});move(this.B,c,this.bv(c)*.11,(i,_,w)=>{const q=this.B.g[i];if(r<0&&q&&SH[q.k]&&w!=='tri')r=i});return r}
  bv(b){const P=this.P;let v=b.m==='r'?SPR*(1+.25*(P.oil|0))*(this.train>0?1.9:1):SPI*(1+.18*(P.wax|0))*b.v;if(this.turbo>0)v*=1.9;if(this.slow>0)v*=.5;return this.tilt>0?0:v}
  /* ----- 每一格時間 ----- */
  step(dt){if(this.ph!=='fight')return;this.t+=dt;this.wt+=dt;for(const k of['turbo','slow','tilt','warn','train','wind','moon'])if(this[k]>0)this[k]-=dt;if(this.tilt<=0){this.trt+=dt*(1+.3*(this.P.tap|0));if(this.trt>2.6){this.trt=0;if(this.tch<this.tmax())this.tch++}}if(this.tch>=this.tmax())this.trt=0;
    const V=this.vn.ev;if(V){this.evT-=dt;if(this.evT<=0){if(V==='train'){this.train=4;this.evT=15}else if(V==='wind'){this.wind=2;this.evT=13}else{this.moon=4;this.evT=14}this.ev.push({t:V})}}
    for(const b of this.balls){let left=dt;for(let k=0;k<3&&left>0;k++){const m=b.m,v=this.bv(b);if(!v)break;const h=left/ (m==='r'?1:1);move(this.B,b,v*h,(i,q,w)=>this.hit(i,q,w),()=>{});left=0}}
    /* 客人進場 */
    if(this.q.length){this.sp-=dt;if(this.sp<=0||!this.E.length&&this.sp<this.gap*.55){this.spawn(this.q.shift());this.sp=this.gap*(.7+this.R()*.6)}}
    const gl=1-.09*(this.P.glue|0);
    for(const e of this.E){if(e.hp<=0)continue;e.t+=dt;if(e.hit>0)e.hit-=dt;if(e.st>0){e.st-=dt;continue}if(e.sl>0)e.sl-=dt;if(e.kb>0){const m=Math.min(e.kb,dt*5);e.y=Math.max(.1,e.y-m);e.kb-=m;continue}e.hid=this.moon>0&&!e.e.boss;
      if(e.y<(e.e.rg||9.5-e.r*.4)){let v=e.v*gl*(e.sl>0?.4:1)*(this.wind>0?1.55:1);e.y+=v*dt;if(e.k==='cutq'){e.cd-=dt;if(e.cd<=0){e.cd=3.4;e.y=Math.min(9.3,e.y+1.2);this.ev.push({t:'jump',e})}}}
      else if(e.k==='thief'){const g=Math.min(this.c,6);this.c-=g;e.hp=0;e.gone=1;this.ev.push({t:'steal',e,g})}
      else{e.at-=dt;if(e.at<=0){e.at=1.5;if(this.pad>0){this.pad--;this.ev.push({t:'padx',e})}else{this.hp-=e.e.a;this.ev.push({t:'bang',e,a:e.e.a});if(this.hp<=0){this.hp=0;this.ph='lose';this.ev.push({t:'lose'});return}}}}
      if(e.e.boss)this.bossT(e,dt)}
    /* 客人不要疊在一起 */
    const L=this.E;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.8;if(Math.abs(dx)>m||Math.abs(dy)>m)continue;const d=Math.hypot(dx,dy)||.01;if(d<m){const p=(m-d)*.5,ux=dx/d||(i%2?1:-1),wa=b.r/(a.r+b.r);a.x-=ux*p*wa*2*dt*8;b.x+=ux*p*(1-wa)*2*dt*8}}for(const e of L)e.x=clampN(e.x,e.r,10-e.r);
    this.shots(dt);this.E=this.E.filter(e=>e.hp>0);
    if(!this.q.length&&!this.E.length){this.ph='clear';this.S=[];const g=10+this.w*2+8*(this.P.tip|0);this.c+=g;this.ev.push({t:'clear',g})}}
  bossT(e,dt){const u=e.hp/e.mx;if(e.k==='b0'){if(e.ph<2&&u<(e.ph?.33:.66)){e.ph++;for(let i=0;i<3;i++)this.spawn('run',1+i*4,Math.max(0,e.y-1.2),.8);this.ev.push({t:'boss',e,s:'粉絲來助陣！'})}return}
    e.cd-=dt;if(e.cd>0||e.y<.8)return;e.cd=e.k==='b2'?8:7;
    if(e.k==='b1'){const L=this.B.g.map((q,i)=>q&&SH[q.k]&&!q.bad?i:-1).filter(i=>i>=0);if(L.length>1){const i=L[Math.floor(this.R()*L.length)];this.B.g[i].bad=3;this.ev.push({t:'bad',i,e});this.ev.push({t:'boss',e,s:'這家普普，一顆星！'})}}
    else if(e.k==='b2'){this.slow=2.6;this.ev.push({t:'flash',e});this.ev.push({t:'boss',e,s:'大家看這邊！'})}
    else if(e.k==='b3'){const L=this.B.g.map((q,i)=>q&&q.k==='tri'&&q.or===undefined?i:-1).filter(i=>i>=0);if(L.length){const i=L[Math.floor(this.R()*L.length)],q=this.B.g[i];q.or=q.o;q.ort=5;q.o=(q.o+1)%4;this.ev.push({t:'twist',i});this.ev.push({t:'boss',e,s:'這塊要這樣擺啦！'})}}}
  boom(x,y,r,d,k,o){for(const e of this.E.slice())if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<r+e.r*.7){this.hurt(e,d,k,{top:1});if(o)o(e)}}
  shots(dt){for(const q of this.B.g)if(q&&q.or!==undefined){q.ort-=dt;if(q.ort<=0){q.o=q.or;delete q.or}}
    const live=e=>e&&e.hp>0;
    for(const s of this.S){if(s.dl>0){s.dl-=dt;continue}s.t+=dt;const k=s.k;
      if(k==='saus'||s.rg){if(!live(s.e)){const F=this.front(3);s.e=F[Math.min(s.j|0,F.length-1)];if(!s.e){s.y-=s.v*dt;if(s.y<-1)s.x9=1;continue}}const dx=s.e.x-s.x,dy=s.e.y-s.y,d=Math.hypot(dx,dy),m=s.v*dt;s.a=Math.atan2(dy,dx);if(d<m+s.e.r*.5){s.x9=1;if(s.rg){const e=s.e;this.hurt(e,s.d,k);if(live(e)){e.kb=e.e.boss?1:3.4;e.st=.25;this.ev.push({t:'ring',e})}}else this.hurt(s.e,s.d,k)}else{s.x+=dx/d*m;s.y+=dy/d*m}}
      else if(k==='boba'){if(s.vx===undefined){const F=this.front(6),e=F.length?F[Math.floor(this.R()*F.length)]:null,tx=(e?e.x:5)+s.sp*.45,ty=e?e.y:3,d=Math.hypot(tx-s.x,ty-s.y)||1;s.vx=(tx-s.x)/d*s.v;s.vy=(ty-s.y)/d*s.v}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<.1&&s.vx<0||s.x>9.9&&s.vx>0)s.vx*=-1;if(s.y<-.6)s.x9=1;for(const e of this.E)if(live(e)&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+.16){this.hurt(e,s.d,k);s.x9=1;break}}
      else if(s.lob){if(s.tx===undefined){const e=this.crowd(s.rad);if(!e){s.t=0;s.wait=(s.wait||0)+dt;if(s.wait>2)s.x9=1;continue}s.x0=s.x;s.y0=s.y;s.tx=e.x;s.ty=Math.min(9.4,e.y+e.v*.4);s.t=0}const u=Math.min(1,s.t/.5);s.x=s.x0+(s.tx-s.x0)*u;s.y=s.y0+(s.ty-s.y0)*u;s.z=Math.sin(u*Math.PI);if(u>=1){s.x9=1;if(k==='corn'){this.boom(s.tx,s.ty,s.rad,s.d,k);this.ev.push({t:'boom',x:s.tx,y:s.ty,r:s.rad});if(s.two)this.Z.push({k:'corn2',x:s.tx,y:s.ty,r:s.rad,d:s.d*.6,t:.4})}
          else if(k==='ice'){this.boom(s.tx,s.ty,s.rad,s.d,k,e=>{e.sl=Math.max(e.sl,s.fz*(e.e.boss?.5:1));if(s.stp&&!e.e.boss)e.st=.9});this.ev.push({t:'ice',x:s.tx,y:s.ty,r:s.rad})}
          else{this.Z.push({k:'tofu',x:s.tx,y:s.ty,r:s.rad,d:s.d,t:s.dur,n:0});this.ev.push({t:'tofu',x:s.tx,y:s.ty,r:s.rad})}}}
      else if(s.bo){if(s.tx===undefined){const F=this.front(3),e=F.length?F[Math.min(s.j,F.length-1)]:null;const a=e?Math.atan2(e.y-s.y,e.x-s.x):-1.57;s.vx=Math.cos(a);s.vy=Math.sin(a);s.tx=1;s.h=new Set()}const u=s.t/1.5,v=s.v*Math.cos(Math.min(1,u)*Math.PI);s.x+=s.vx*v*dt;s.y+=s.vy*v*dt;if(u>=.5&&!s.r2){s.r2=1;s.h=new Set()}if(u>=1.02)s.x9=1;for(const e of this.E)if(live(e)&&!s.h.has(e.id)&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+s.w){s.h.add(e.id);this.hurt(e,s.d*(s.r2?.7:1),k)}}
      else if(s.mo){if(s.vx===undefined){const e=this.front(1)[0],a=(e?Math.atan2(e.y-s.y,e.x-s.x):-1.57)+(this.R()-.5)*.5+s.j*.5;s.vx=Math.cos(a)*s.v;s.vy=Math.sin(a)*s.v;s.in=0;s.h=new Map()}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<9.4)s.in=1;if(s.x<.3){s.x=.3;s.vx=Math.abs(s.vx)}if(s.x>9.7){s.x=9.7;s.vx=-Math.abs(s.vx)}if(s.y<.2){s.y=.2;s.vy=Math.abs(s.vy)}if(s.in&&s.y>9.6){s.y=9.6;s.vy=-Math.abs(s.vy)}if(s.t>s.dur)s.x9=1;for(const e of this.E)if(live(e)&&!(s.h.get(e.id)>s.t)&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+.32){s.h.set(e.id,s.t+.5);this.hurt(e,s.d,k);const a=Math.atan2(s.y-e.y,s.x-e.x)+(this.R()-.5)*.8;s.vx=Math.cos(a)*s.v;s.vy=Math.sin(a)*s.v}}
      else if(s.rl||s.pi){if(s.vx===undefined){/* 找人最多的那一直排 */let bx=s.x,bs=-1;for(let x=.6;x<=9.4;x+=.4){let n=0;for(const e of this.E)if(live(e)&&Math.abs(e.x-x)<s.w+e.r*.6)n+=1+(e.e.boss?1.5:0)+e.y*.05;if(n>bs){bs=n;bx=x}}s.x=bx+(s.j?(s.j%2?.9:-.9):0);s.vx=0;s.h=new Set()}s.y-=s.v*dt;if(s.y<(s.rl?1:-1))s.x9=1;for(const e of this.E)if(live(e)&&!s.h.has(e.id)&&Math.abs(e.x-s.x)<s.w+e.r*.6&&Math.abs(e.y-s.y)<.5+e.r){s.h.add(e.id);this.hurt(e,s.d,k);if(s.rl&&live(e))e.kb=Math.max(e.kb,(e.e.boss?.35:1.3)*s.pu)}}
      else if(s.ch!==undefined){if(!live(s.e)||s.seen.includes(s.e.id)){let b=null,bd=1e9;for(const e of this.E)if(live(e)&&e.y>-.2&&!s.seen.includes(e.id)){const d=Math.hypot(e.x-s.x,e.y-s.y)-(s.seen.length?0:e.y*2);if(d<bd){bd=d;b=e}}if(!b||s.seen.length&&bd>4.2){s.x9=1;continue}s.e=b}const dx=s.e.x-s.x,dy=s.e.y-s.y,d=Math.hypot(dx,dy),m=s.v*dt;if(d<m+.2){s.x=s.e.x;s.y=s.e.y;s.seen.push(s.e.id);this.ev.push({t:'zap',x:s.x,y:s.y});this.hurt(s.e,s.d*Math.pow(.92,s.seen.length-1),k);if(--s.ch<=0)s.x9=1}else{s.x+=dx/d*m;s.y+=dy/d*m}}
      else s.x9=1}
    this.S=this.S.filter(s=>!s.x9);
    for(const z of this.Z){z.t-=dt;if(z.k==='tofu'){z.n+=dt;if(z.n>.4){z.n-=.4;for(const e of this.E.slice())if(live(e)&&Math.hypot(e.x-z.x,e.y-z.y)<z.r+e.r*.5)this.hurt(e,z.d*.4,'tofu',{top:1,dot:1})}}else if(z.t<=0){this.boom(z.x,z.y,z.r,z.d,'corn');this.ev.push({t:'boom',x:z.x,y:z.y,r:z.r})}}
    this.Z=this.Z.filter(z=>z.t>0)}
  /* 擺攤時彈珠照跑，只看路線、不出餐 */
  idle(dt,cb){if(this.ph!=='shop')return;const B=this.B;B.ra=railArms(B);if(!this.gb){this.gb=mkBall(B,railS(B,...B.door)-2);this.gb.run=1}const b=this.gb,v=b.m==='r'?SPR*.7:SPI*.85*b.v;move(B,b,v*dt,(i,q,w)=>cb&&cb(i,w),()=>{})}
  /* 一波結束 → 換商店；第 1、3、5…波後挑一樣加料 */
  next(){if(this.ph!=='clear')return;this.w++;this.balls=[];this.Z=[];this.rr=0;this.B.g.forEach(q=>{if(q){if(q.or!==undefined){q.o=q.or;delete q.or}delete q.bad;q.n=0}});if(this.w>=this.end){this.ph='win';return}this.roll();if(this.w%2===1){const r=this.R,L=Object.keys(PK).filter(k=>(this.P[k]|0)<PK[k].mx&&!(k==='ball'&&this.nb>=7)&&!(k==='fix'&&this.hp>this.mhp*.8&&this.w<4));const o=[];while(o.length<3)o.push(L.splice(Math.floor(r()*L.length),1)[0]);this.pks=o;this.ph='perk'}else this.ph='shop'}
  perk(i){const k=this.pks[i];this.P[k]=(this.P[k]|0)+1;if(k==='ball')this.nb++;else if(k==='fix'){this.mhp+=4;this.hp=Math.min(this.mhp,this.hp+8)}else if(k==='tri')for(let j=0;j<2;j++)this.give.push({k:'tri',l:2,o:j*2+1});this.pks=null;this.ph='shop';return k}
  lap(){return lap(this.B,this.P)}
  /* 估計每秒能餵多少（電腦試玩和提示用） */
  rate(){const L=lap(this.B,this.P);let s=0;for(const i in L.H){const q=this.B.g[i],z=SH[q.k],W={saus:1,boba:3.6,corn:2.2,cut:2.2,ball:2,tofu:3,haw:1.8,ice:2.4,pop:2.6,ring:1.6,moc:2.6}[q.k]||0;s+=L.H[i][1]/z.need*z.dmg*W*this.pow(+i,q);if(q.k==='cat')s+=L.H[i][1]/z.need*6*(1+this.w*.6);if(q.k==='tea')s+=L.H[i][1]/z.need*(this.hp<this.mhp*.7?14:3)*(1+this.w)}
    return s/L.T*this.nb}}
/* 電腦老闆：sk 0～1，越高越會擺 */
const bot=(C,sk,R)=>{R=R||Math.random;if(C.ph==='perk'){const pr=['ball','dmg','merge','cheap','luck','wax','near','spicy','oil','combo','tip'];let b=0,bs=99;C.pks.forEach((k,i)=>{const s=pr.indexOf(k)<0?50:pr.indexOf(k);if(s<bs){bs=s;b=i}});C.perk(R()<sk?b:Math.floor(R()*3));return}
  const N=C.B.g.length;for(let turn=0;turn<14;turn++){const base=C.rate();let best=null,bv=base*1.02+.01;const src=[];C.of.forEach((q,i)=>q&&C.price(q)<=C.c&&src.push({s:i}));C.give.forEach((q,i)=>src.push({f:i}));if(R()<sk)C.B.g.forEach((q,i)=>q&&q.k!=='ob'&&q.k!=='pt'&&R()<.6&&src.push({b:i}));
    for(const z of src){for(let j=0;j<N;j++){if(R()>.25+.75*sk)continue;const sv=JSON.stringify([C.B.g,C.c,C.of,C.give]),h=C.hist.length;const r=C.put(z,j);if(r==='put'||r==='merge'){const rots=r==='put'?(R()<.35+sk*.65?4:1):1;for(let q=0;q<rots;q++){if(q)C.spin(C.B.g[j]);let v=C.rate();if(r==='merge')v*=1.05;if(z.b!==undefined)v*=.985;if(v>bv){bv=v;best=[z,j,q]}}}[C.B.g,C.c,C.of,C.give]=JSON.parse(sv);C.hist.length=Math.min(C.hist.length,h)}}
    if(best){C.put(best[0],best[1]);for(let q=0;q<best[2];q++)C.spin(C.B.g[best[1]]);continue}
    if(C.nb<7&&C.c>=C.ballCost()&&C.ballCost()<170){C.buyBall();continue}
    if(C.rr<4&&C.c>=C.rrCost()+12){C.reroll();continue}break}
  C.start()};
return{SH,KS,EN,VN,PK,Core,lap,railXY,railS,railArms,per,doorCell,DX,DY,OPEN,G,MUL,MAXL,bot,SPI,SPR}})();
