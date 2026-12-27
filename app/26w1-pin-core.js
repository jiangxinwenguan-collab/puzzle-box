/* 彈珠砲台的規則核心（不碰畫面，可以用 node 快轉試玩）
   - 彈珠從綠色出口進盤，沿格子中心直走；彈板轉彎、武器把它彈回來，離開盤面就進外圈水管，順時針繞回出口
   - 武器的撥桿伸到隔壁格或水管，彈珠經過就充能，充滿就開火；彈珠越快，一次充越多
   - 同款同級合成升一級，兩邊的撥桿都留著 */
const PNC=(()=>{
const DX=[0,1,0,-1],DY=[-1,0,1,0],G=.5;/* 方向：0 上 1 右 2 下 3 左；G＝水管中心離盤面多遠（水管緊貼盤面） */
/* 武器：need 要充多少、dmg 傷害、p 價錢、ch 第幾關解鎖、hp 是大範圍係數（估每秒傷害用） */
const SH={
  gun:{n:'單管砲',need:2,dmg:2.6,p:30,ch:1,c:'#ffb03a',w:1,d:'一次一發，瞄準最前面的敵人'},
  bomb:{n:'炸彈砲',need:6,dmg:3.2,p:35,ch:1,c:'#ff6a3a',w:3,d:'丟進怪堆裡爆炸'},
  log:{n:'尖刺滾木',need:6,dmg:2.8,p:35,ch:1,c:'#c8843a',w:3.4,d:'從它那一直排往上滾，沿路輾過去'},
  boom:{n:'迴力鏢',need:5,dmg:2.2,p:35,ch:2,c:'#ffd04a',w:2.9,d:'飛出去再飛回來，兩趟都會打到'},
  twin:{n:'雙管砲',need:3,dmg:2.1,p:35,ch:3,c:'#ffc05a',w:2,d:'一次兩發'},
  fire:{n:'噴火器',need:6,dmg:.9,p:35,ch:3,c:'#ff7a2a',w:5,d:'往前噴一道火，被燒到會繼續掉血'},
  ice:{n:'冰凍砲',need:7,dmg:1.6,p:35,ch:4,c:'#7ad8ff',w:3.2,d:'把一小群敵人凍在原地'},
  mis:{n:'追蹤飛彈',need:6,dmg:3,p:40,ch:4,c:'#ff5a5a',w:3,d:'三枚飛彈各自追一個敵人'},
  kun:{n:'貫穿飛刀',need:4,dmg:2.6,p:35,ch:5,c:'#b8c8e0',w:2.4,d:'一把飛刀直直穿過去'},
  quick:{n:'連射砲',need:4,dmg:.8,p:35,ch:6,c:'#ffe06a',w:7,d:'一口氣連射八發小子彈'},
  poi:{n:'毒氣瓶',need:8,dmg:.75,p:40,ch:7,c:'#8ae03a',w:9,d:'砸出一灘毒，站在裡面一直扣血'},
  zap:{n:'電擊塔',need:4,dmg:2.2,p:35,ch:8,c:'#5ac8ff',w:3,d:'電流連續跳三個敵人'},
  tri3:{n:'三管砲',need:4,dmg:2.1,p:40,ch:9,c:'#ffa04a',w:3,d:'一次三發'},
  rock:{n:'碎裂石',need:6,dmg:2.4,p:40,ch:10,c:'#b89a7a',w:3.6,d:'砸中後碎成六塊，往旁邊飛'},
  spk:{n:'刺球',need:8,dmg:2.2,p:40,ch:11,c:'#b8d84a',w:5,d:'在戰場上一直彈來彈去'},
  disc:{n:'雙旋刃',need:7,dmg:1.8,p:40,ch:12,c:'#d8e0f0',w:5,d:'兩片旋刀左右散開，撞牆彈回來'},
  glue:{n:'黏膠砲',need:7,dmg:.8,p:35,ch:13,c:'#ffd86a',w:2,d:'一灘黏膠，踩到就黏住'},
  weak:{n:'軟弱彈',need:5,dmg:1.6,p:35,ch:14,c:'#ff7ab0',w:2.4,d:'打到的敵人攻擊力最多少一半'},
  inv:{n:'反轉磁鐵',need:7,dmg:1.2,p:40,ch:15,c:'#d84a5a',w:2.2,d:'讓敵人倒著走五秒，頭目無效'},
  fix:{n:'修牆機',need:12,dmg:0,p:40,ch:16,c:'#6ae0a0',w:0,d:'不攻擊，充滿就修一點城牆'},
  mine:{n:'地雷',need:5,dmg:5,p:40,ch:17,c:'#8a94a8',w:2.4,d:'在城牆前面埋地雷，最多十顆'},
  gem:{n:'寶石機',need:12,dmg:0,p:45,ch:18,c:'#c07aff',w:0,d:'不攻擊，充滿就生出寶石'},
  hole:{n:'黑洞',need:11,dmg:1.6,p:45,ch:19,c:'#8a5aff',w:3,d:'把一群敵人吸進去、送回起點，頭目無效'},
  mark:{n:'引爆記號',need:5,dmg:2.2,p:40,ch:21,c:'#ff4a8a',w:3.4,d:'做記號的敵人倒下時會爆炸'}};
/* 英雄：一場帶一位，站在城牆左邊，頭像轉一圈就自動放技能。cd 秒數、ch 第幾關開放 */
const HR={
  eng:{n:'老鐵',t:'鐵匠',k:'架護欄',cd:19,ch:1,c:'#ff9a3a',d:'在怪堆前面架兩座鐵護欄，把怪物卡住'},
  ice:{n:'霜霜',t:'雪人教練',k:'急凍',cd:20,ch:3,c:'#7ad8ff',d:'往最擠的地方丟大雪球，一大片都結冰'},
  gun:{n:'阿轟',t:'煙火師',k:'齊射',cd:18,ch:6,c:'#ff5a5a',d:'六發大煙火砸進怪堆'},
  doc:{n:'補丁婆婆',t:'裁縫',k:'補牆',cd:20,ch:9,c:'#6ae0a0',d:'把城牆縫好幾點，再多一層擋傷害的布'},
  mag:{n:'磁力博士',t:'發明家',k:'彈珠加速',cd:18,ch:13,c:'#c07aff',d:'幾秒內所有彈珠都跑得飛快，充能更多'},
  roo:{n:'雞伯',t:'養雞的',k:'放大雞',cd:21,ch:17,c:'#ffd04a',d:'放一隻大公雞橫衝過去，把怪物往回撞'}};
const HK=Object.keys(HR);
const KS=Object.keys(SH),MUL=[0,1,1.9,3.7,7.3,14.5],MAXL=5,BLV=5;
/* 敵人：hp 倍率、v 速度、a 打牆傷害、g 掉寶石機率、x 經驗、rg 站多遠就開始丟東西 */
const EN={
  sl:{n:'小綠怪',hp:1,v:.50,a:.5,r:.31,g:.36,x:1,t:'數量最多，成群往城牆擠'},
  rn:{n:'衝鋒怪',hp:1.1,v:.95,a:.5,r:.31,g:.42,x:1,t:'跑得很快，常常最先到牆邊'},
  tk:{n:'獠牙怪',hp:3,v:.42,a:1,r:.41,g:.75,x:2,t:'皮厚一點，打牆也比較痛'},
  gh:{n:'投石怪',hp:2,v:.46,a:.5,r:.35,g:.75,x:2,rg:6.4,t:'站在遠處就開始丟石頭'},
  bg:{n:'大塊頭',hp:14,v:.30,a:2,r:.66,g:1,gn:5,x:6,t:'走得慢，血非常多'},
  b0:{n:'霸王怪',hp:75,v:.20,a:1,r:1.05,g:1,gn:30,x:20,boss:1,t:'沒有特別招式，就是很耐打'},
  b1:{n:'重砲怪',hp:80,v:.20,a:3,r:1.0,g:1,gn:30,x:20,rg:5.6,boss:1,t:'遠遠地開砲，一發三點'},
  b2:{n:'千眼怪',hp:85,v:.21,a:2,r:1.0,g:1,gn:30,x:20,boss:1,t:'走一段就叫一批小怪出來'},
  b3:{n:'岩石巨怪',hp:105,v:.17,a:4,r:1.12,g:1,gn:30,x:20,boss:1,t:'最硬、打牆最痛'}};
/* 盤面：[寬,高,出口[邊,第幾格],不能放的格子,減速格]。照原作 4×4 到 6×6 */
const BD=[
  [5,5,[3,2],[],[]],[4,4,[0,2],[],[]],[6,4,[3,1],[],[]],[4,5,[3,1],[[2,3]],[]],
  [5,5,[3,1],[[2,2],[3,3]],[]],[6,4,[3,0],[[3,1],[2,2]],[]],[5,5,[0,2],[],[[1,2],[3,2]]],[6,5,[3,2],[[1,1]],[]],
  [4,4,[3,1],[],[[2,2]]],[6,6,[3,2],[[2,3],[4,1]],[]],[5,4,[2,2],[[0,0]],[[3,1]]],[6,5,[1,3],[[4,2],[1,3]],[[2,1]]]];
/* 六個地區，每區四關；every 關卡：幾波、頭目 */
const AR=['青草原','珊瑚灘','冰湖','熔岩谷','星石遺跡','巨菇林'],NC=24;
const VN=Array.from({length:NC},(_,i)=>{const b=BD[i%12],a=Math.floor(i/4);return{n:`${AR[a]} ${i%4+1}`,a,w:b[0],h:b[1],door:b[2],no:b[3],sl:b[4],wv:i<1?5:i<3?6:i<8?8:10,D:i,boss:'b'+(i<2?0:i%4),pool:i<1?['sl','rn']:i<2?['sl','rn','tk']:i<4?['sl','rn','tk','bg']:['sl','rn','tk','gh','bg']}});
/* 打怪升級三選一：多半是數值，有些只對某一種武器 */
const PK={
  dmg:{n:'全部傷害 +15%',mx:9},ball:{n:'彈珠 +1',mx:2},spd:{n:'彈珠速度 +12%',mx:4},crit:{n:'爆擊率 +8%',mx:5},cdm:{n:'爆擊傷害 +50%',mx:4},
  area:{n:'爆炸範圍 +20%',mx:3},boss:{n:'對頭目傷害 +35%',mx:3},gem:{n:'寶石掉落 +20%',mx:4},heal:{n:'修好 6 點城牆',mx:9},wall:{n:'城牆上限 +5',mx:4},
  slow:{n:'敵人走慢 8%',mx:4},shop:{n:'武器打 9 折',mx:3},rr:{n:'重抽便宜 1 顆',mx:3},ric:{n:'子彈彈跳機率 +15%',mx:4},hcd:{n:'英雄技能快 15%',mx:3},clr:{n:'清掉一個打叉的格子',mx:2},tri:{n:'送兩塊 2 級彈板',mx:3}};
const pkN=k=>k[1]===':'?(k[0]==='w'?`${SH[k.slice(2)].n}傷害 +35%`:`${SH[k.slice(2)].n}打 75 折`):PK[k].n;
const clampN=(v,a,b)=>v<a?a:v>b?b:v;
const mul32=s=>{let h=s>>>0;return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* ---------- 盤面 ----------
   格子內容：null 空、{k:'tri',l,o} 彈板（o＝實心的角：0 左上 1 右上 2 右下 3 左下）、{k:武器,l,a:撥桿方向位元}
   B.no 不能放東西的格子、B.sl 減速格，彈珠都過得去 */
const OPEN=[[1,2],[3,2],[3,0],[1,0]];/* 彈板開口的兩邊 */
const at=(B,x,y)=>x<0||y<0||x>=B.w||y>=B.h?undefined:B.g[y*B.w+x];
/* 往 d 走會不會被這格擋住 */
const solid=(q,d)=>!q?false:q.k==='tri'?!OPEN[q.o].includes((d+2)%4):true;
const per=B=>2*(B.w+B.h+4*G);
/* 盤邊某一格對應的水管位置（順時針，從左上角開始） */
const railS=(B,side,i)=>{const L=B.w+2*G,M=B.h+2*G;return side===0?G+i+.5:side===1?L+G+i+.5:side===2?L+M+G+(B.w-1-i)+.5:L+M+L+G+(B.h-1-i)+.5};
const railXY=(B,s)=>{const L=B.w+2*G,M=B.h+2*G,P=per(B);s=((s%P)+P)%P;if(s<L)return[s-G,-G];s-=L;if(s<M)return[B.w+G,s-G];s-=M;if(s<L)return[B.w+G-s,B.h+G];s-=L;return[-G,B.h+G-s]};
const doorCell=B=>{const [s,i]=B.door;return s===0?[i,0]:s===1?[B.w-1,i]:s===2?[i,B.h-1]:[0,i]};
const hasArm=(q,d)=>q&&q.a!==undefined&&(q.a>>d&1);
/* 水管上的撥桿：[位置, 格子編號] */
const railArms=B=>{const R=[];for(let y=0;y<B.h;y++)for(let x=0;x<B.w;x++){const q=B.g[y*B.w+x];if(!q||q.a===undefined)continue;[[0,y===0,x],[1,x===B.w-1,y],[2,y===B.h-1,x],[3,x===0,y]].forEach(([d,e,i])=>{if(e&&hasArm(q,d))R.push([railS(B,d,i),y*B.w+x,d])})}return R};

/* 彈珠：m＝r 在水管、m 在盤內；e 是目前球速（充能倍率），碰彈板就變成彈板上的速度，回到綠色出口才重設 */
const EV=l=>1+.5*l;
const mkBall=(B,s)=>({m:'r',s,run:0,x:0,y:0,e:1,sw:1});
function move(B,b,dist,hit){let guard=60;
  while(dist>1e-9&&guard--){
    if(b.m==='r'){const P=per(B),ds=railS(B,B.door[0],B.door[1]);let gap=((ds-b.s)%P+P)%P;if(gap<1e-6)gap=b.run<.01?P:0;const go=Math.min(dist,gap);
      for(const [q,i,d] of B.ra){const g=((q-b.s)%P+P)%P;if(g>1e-9&&g<=go+1e-9)hit(i,b,'rail',d)}
      b.s=(b.s+go)%P;b.run+=go;dist-=go;[b.x,b.y]=railXY(B,b.s);
      if(go>=gap-1e-9){const [cx,cy]=doorCell(B),d=(B.door[0]+2)%4;b.m='m';b.d=d;b.c=[cx-DX[d],cy-DY[d]];b.x0=b.x;b.y0=b.y;b.from=1;b.sw=1;b.e=1;plan(B,b)}
      continue}
    const L=Math.hypot(b.x1-b.x0,b.y1-b.y0),left=L-b.u,go=Math.min(dist,left);b.u+=go;dist-=go;const k=L?b.u/L:1;b.x=b.x0+(b.x1-b.x0)*k;b.y=b.y0+(b.y1-b.y0)*k;
    if(b.u>=L-1e-9)arrive(B,b,hit)}
  return b}
function plan(B,b){const nx=b.c[0]+DX[b.d],ny=b.c[1]+DY[b.d],q=at(B,nx,ny);b.u=0;b.x0=b.x;b.y0=b.y;
  if(q===undefined){const side=b.d,i=side%2===0?b.c[0]:b.c[1];b.out=railS(B,side,i);[b.x1,b.y1]=railXY(B,b.out);b.k='out';return}
  if(solid(q,b.d)){b.x1=nx+.5-DX[b.d]*.62;b.y1=ny+.5-DY[b.d]*.62;b.k='hit';b.hi=ny*B.w+nx;return}
  b.x1=nx+.5;b.y1=ny+.5;b.k='cell';b.n=[nx,ny]}
function arrive(B,b,hit){
  if(b.k==='out'){b.m='r';b.s=b.out;b.run=0;b.sw=1;b.x=b.x1;b.y=b.y1;for(const [q,i,d] of B.ra)if(Math.abs(q-b.s)<1e-6)hit(i,b,'rail',d);return}
  if(b.k==='hit'){hit(b.hi,b,'face');b.d=(b.d+2)%4;b.u=0;b.x0=b.x1;b.y0=b.y1;
    if(b.from&&(b.c[0]<0||b.c[1]<0||b.c[0]>=B.w||b.c[1]>=B.h)){/* 一進門就撞到，直接退回水管 */b.out=railS(B,B.door[0],B.door[1]);[b.x1,b.y1]=railXY(B,b.out);b.k='out';return}
    b.x1=b.c[0]+.5;b.y1=b.c[1]+.5;b.k='cell';b.n=b.c;return}
  b.c=b.n;b.from=0;b.x=b.x1;b.y=b.y1;const [x,y]=b.c,i=y*B.w+x,q=B.g[i];b.sw=B.sl&&B.sl.includes(i)?.5:1;
  /* 彈板跟撥桿同一格也算數；先換成彈板的速度再充能 */
  if(q&&q.k==='tri'){const o=OPEN[q.o],inn=(b.d+2)%4;b.d=o[0]===inn?o[1]:o[0];b.e=EV(q.l);hit(i,b,'tri')}
  for(let d=0;d<4;d++){const z=at(B,x+DX[d],y+DY[d]);if(z&&hasArm(z,(d+2)%4))hit((y+DY[d])*B.w+x+DX[d],b,'arm',(d+2)%4)}
  plan(B,b)}
const SPI=8,SPR=20,spOf=(b,P)=>(b.m==='r'?SPR:SPI)*(.55+.45*b.e)*b.sw*(1+.12*(P.spd|0));
/* 一圈會怎麼走：路線點、每家充多少、花幾秒 */
function lap(B,P){P=P||{};B.ra=railArms(B);const b=mkBall(B,railS(B,B.door[0],B.door[1]));const H={},pts=[];let T=0,n=0,inn=0,done=false,home=0;
  move(B,b,1e-7,()=>{});b.m='m';{const [cx,cy]=doorCell(B),d=(B.door[0]+2)%4;[b.x,b.y]=railXY(B,railS(B,B.door[0],B.door[1]));b.d=d;b.c=[cx-DX[d],cy-DY[d]];b.from=1;b.e=1;b.sw=1;plan(B,b)}
  const hit=(i,q,w)=>{const z=B.g[i];if(!z||z.k==='tri'||w==='face')return;H[i]=(H[i]||0)+q.e;n+=q.e;if(w!=='rail')inn+=q.e};
  let g=900;while(!done&&g--){const dt=.02,m0=b.m;if(home&&b.m==='r'){const Pp=per(B),gap=((railS(B,B.door[0],B.door[1])-b.s)%Pp+Pp)%Pp,sp=spOf(b,P);if(gap<=sp*dt+1e-6){T+=gap/sp;move(B,b,Math.max(0,gap-1e-5),hit);done=true;break}}move(B,b,spOf(b,P)*dt,hit);T+=dt;pts.push([b.x,b.y]);if(m0==='m'&&b.m==='r')home=1}
  return{pts,H,T,n,inn}}

/* ---------- 一場戰鬥 ---------- */
class Core{
  constructor(o){this.o=o;this.vn=VN[o.v|0];this.D=o.D===undefined?this.vn.D:o.D;this.R=mul32(o.sd||1);this.ev=[];this.t=0;this.rec=o.rec||{};this.deck=o.deck&&o.deck.length?o.deck:['gun','bomb','log'];this.end=o.endless?1e9:this.vn.wv;
    const v=this.vn,id=([x,y])=>y*v.w+x;this.B={w:v.w,h:v.h,door:v.door,g:Array(v.w*v.h).fill(null),ra:[],no:v.no.map(id),sl:v.sl.map(id)};
    this.P={};this.mhp=20+(o.hp|0)*3;this.hp=this.mhp;this.c=150+(o.cash|0)*8;this.w=0;this.nb=1;this.bb=0;this.ph='shop';this.fed=0;this.xp=0;this.lv=1;this.E=[];this.S=[];this.Z=[];this.balls=[];this.hist=[];this.dmgBy={};this.give=[];this.q=[];this.W=[];this.hk=HR[o.hero]?o.hero:null;this.hl=o.hl|0;this.hc=6;this.sd=0;this.mg=0;
    if(o.save)this.load(o.save);else this.roll(1)}
  save(){const s={g:this.B.g,P:this.P,mhp:this.mhp,hp:this.hp,c:this.c,w:this.w,nb:this.nb,bb:this.bb,fed:this.fed,xp:this.xp,lv:this.lv,of:this.of,give:this.give,no:this.B.no,hc:this.hc,sh:this.sd,sd:Math.floor(this.R()*1e9)};return JSON.parse(JSON.stringify(s))}
  load(s){s=JSON.parse(JSON.stringify(s));this.B.g=s.g;['P','mhp','hp','c','w','nb','bb','fed','xp','lv','of','give'].forEach(k=>this[k]=s[k]);if(s.no)this.B.no=s.no;if(s.hc!==undefined)this.hc=s.hc;this.sd=s.sh||0;this.R=mul32(s.sd||1)}
  /* ----- 商店 ----- */
  price(q){if(q.k==='tri')return 5;return Math.max(5,Math.round(SH[q.k].p*(1-.1*(this.P.shop|0))*(this.P['c:'+q.k]?.75:1)))}
  /* 一次三件：武器撥桿只有一根、彈板四種方向隨機，買了不能轉 */
  roll(first){const r=this.R,L=[],A=this.deck.filter(k=>SH[k].w);/* 第一次開店只出會打人的武器 */const dk=(this.w>1||!A.length)?this.deck:A;for(let i=0;i<3;i++){const tri=first?i===2:r()<.42;L.push(tri?{k:'tri',l:1,o:Math.floor(r()*4)}:{k:first&&i===0?this.deck.includes('gun')?'gun':this.deck[0]:dk[Math.floor(r()*dk.length)],l:1,a:1<<Math.floor(r()*4)})}if(!first&&L.every(q=>q.k==='tri'))L[1]={k:dk[Math.floor(r()*dk.length)],l:1,a:1<<Math.floor(r()*4)};this.of=L}
  rrCost(){return Math.max(1,5-(this.P.rr|0))}
  reroll(){const p=this.rrCost();if(this.c<p)return false;this.c-=p;this.hist=[];this.roll();return true}
  ballCost(){return Math.round(100*Math.pow(1.6,this.bb)/5)*5}
  buyBall(){const p=this.ballCost();if(this.c<p||this.nb>=8)return false;this.snap();this.c-=p;this.bb++;this.nb++;return true}
  snap(){this.hist.push(JSON.stringify([this.B.g,this.c,this.of,this.nb,this.bb,this.give]));if(this.hist.length>40)this.hist.shift()}
  undo(){const h=this.hist.pop();if(!h)return false;[this.B.g,this.c,this.of,this.nb,this.bb,this.give]=JSON.parse(h);this.gb=null;return true}
  can(a,b){return!!(a&&b)&&a.k===b.k&&a.l===b.l&&a.l<MAXL}
  /* 從商店（{s:i}）、贈品（{f:i}）或盤上（{b:i}）放到第 j 格 */
  src(z){return z.s!==undefined?this.of[z.s]:z.f!==undefined?this.give[z.f]:this.B.g[z.b]}
  put(z,j){const q=this.src(z),t=this.B.g[j];if(!q||z.b===j)return'';if(this.B.no.includes(j))return'no';const m=this.can(q,t);if(t&&!m&&z.b===undefined)return'full';
    if(z.s!==undefined&&this.c<this.price(q))return'poor';this.snap();
    if(z.s!==undefined){this.c-=this.price(q);this.of[z.s]=null}else if(z.f!==undefined)this.give.splice(z.f,1);else this.B.g[z.b]=m?null:t||null;
    if(m){t.l++;/* 兩邊的撥桿都留著 */if(t.a!==undefined)t.a|=q.a;return'merge'}
    this.B.g[j]=q;return'put'}
  back(q){return Math.max(1,Math.round((q.k==='tri'?5:SH[q.k].p)*Math.pow(2,q.l-1)*.5))}
  sell(j){const q=this.B.g[j];if(!q)return 0;this.snap();const p=this.back(q);this.c+=p;this.B.g[j]=null;return p}
  /* ----- 威力 ----- */
  pow(q){const P=this.P;return MUL[q.l]*(1+.12*(this.rec[q.k]|0))*(1+.15*(P.dmg|0))*(1+.35*(P['w:'+q.k]|0))}
  /* ----- 一波敵人 ----- */
  list(w){const v=this.vn,r=mul32((this.o.sd||1)*31+w*977),n=Math.round(Math.min(240,(w?22:14)+w*19+Math.min(20,this.D)*2.2*Math.min(1,w*.16))),L=[],last=w%v.wv===v.wv-1;
    for(let i=0;i<n;i++){const u=r();let k='sl';if(u<.20+.01*w)k='rn';else if(u<.20+.05*Math.min(8,w)&&v.pool.includes('tk'))k='tk';if(v.pool.includes('gh')&&w>1&&r()<.09)k='gh';L.push(k)}
    if(v.pool.includes('bg')&&w>1)for(let i=0;i<1+Math.floor((w-1)/2);i++)L.splice(Math.floor(r()*L.length),0,'bg');
    if(last)L.splice(Math.floor(L.length*.4),0,this.o.endless?'b'+Math.floor(w/v.wv)%4:v.boss);return L}
  hpOf(w){return (w>1?.44:w?.38:.17)*Math.pow(1.68,Math.min(w,10))*Math.pow(1.2,Math.max(0,w-10))*(1+.15*this.D*Math.min(1,w*w*.028))}
  start(){if(this.ph!=='shop')return;this.ph='fight';this.hist=[];this.wt=0;this.q=this.list(this.w);this.nq=this.q.length;this.gap=clampN(16/this.nq,.09,.7);this.sp=.3;this.E=[];this.S=[];this.Z=[];this.W=[];this.mg=0;this.hc=Math.min(this.hc,8);this.balls=[];this.B.ra=railArms(this.B);this.B.g.forEach(q=>{if(q)delete q.n});
    const ds=railS(this.B,...this.B.door),P=per(this.B);for(let i=0;i<this.nb;i++){const b=mkBall(this.B,((ds-1-i*P/this.nb)%P+P)%P);b.run=1;[b.x,b.y]=railXY(this.B,b.s);this.balls.push(b)}}
  left(){return this.q.length+this.E.length}
  spawn(k,x,y,m){const e=EN[k],hp=this.hpOf(this.w)*e.hp*(m||1);const z={k,e,x:x===undefined?.4+this.R()*9.2:x,y:y===undefined?-.4-this.R()*.8:y,hp,mx:hp,v:e.v*(.88+this.R()*.24)*(1+.008*Math.min(24,this.D)),r:e.r,at:.3,fr:0,gl:0,iv:0,bn:0,wk:1,kb:0,t:this.R()*9,cd:4,id:this.nid=(this.nid|0)+1};this.E.push(z);return z}
  hurt(e,d,k,dot){if(e.hp<=0)return;const P=this.P;let cr=0;if(!dot&&this.R()<.05+.08*(P.crit|0)){cr=1;d*=2+.5*(P.cdm|0)}if(e.e.boss)d*=1+.35*(P.boss|0);const real=Math.min(d,e.hp);e.hp-=d;e.hit=.12;this.dmgBy[k]=(this.dmgBy[k]||0)+real;this.dn=(this.dn||0)+real;this.ev.push({t:'hurt',e,d,k,dot,cr});if(e.hp<=0)this.die(e)}
  die(e){this.fed++;let g=0;const pr=e.e.g*(1+.2*(this.P.gem|0));if(e.e.gn)g=Math.round(e.e.gn*(1+.2*(this.P.gem|0)));else{g=Math.floor(pr);if(this.R()<pr-g)g++}this.c+=g;this.xp+=e.e.x;this.ev.push({t:'die',e,g});
    if(e.mk){const d=e.mk;e.mk=0;this.Z.push({k:'mk',x:e.x,y:e.y,r:1.25*this.ar(),d,t:.12})}
    while(this.xp>=this.xpN()){this.xp-=this.xpN();this.lv++;this.up=(this.up|0)+1}}
  xpN(){return Math.round(36*Math.pow(1.32,this.lv-1))}
  ar(){return 1+.2*(this.P.area|0)}
  /* 升級：戰鬥暫停，三選一 */
  offer(){const r=this.R,on=[...new Set(this.B.g.filter(q=>q&&q.k!=='tri').map(q=>q.k))],L=Object.keys(PK).filter(k=>(this.P[k]|0)<PK[k].mx&&!(k==='heal'&&this.hp>this.mhp-3)&&!(k==='ball'&&this.nb>=8)&&!(k==='ball'&&r()<.5)&&!(k==='clr'&&!this.B.no.length)&&!(k==='hcd'&&!this.hk));on.filter(k=>SH[k].w).forEach(k=>L.push('w:'+k));this.deck.forEach(k=>{if(!this.P['c:'+k]&&r()<.35)L.push('c:'+k)});const o=[];while(o.length<3&&L.length)o.push(L.splice(Math.floor(r()*L.length),1)[0]);this.pks=o;this.ph='perk'}
  perk(i){const k=this.pks[i];this.P[k]=(this.P[k]|0)+1;if(k==='ball'){this.nb++;const b=mkBall(this.B,railS(this.B,...this.B.door)-1);b.run=1;this.balls.push(b)}else if(k==='wall'){this.mhp+=5;this.hp+=5}else if(k==='clr')this.B.no=this.B.no.slice(1);else if(k==='heal')this.hp=Math.min(this.mhp,this.hp+6);else if(k==='tri')for(let j=0;j<2;j++)this.give.push({k:'tri',l:2,o:Math.floor(this.R()*4)});this.pks=null;this.up--;this.ph='fight';return k}
  /* ----- 英雄技能 ----- */
  hcd(){return this.hk?HR[this.hk].cd*(1-.15*(this.P.hcd|0))*(1-.01*this.hl):1}
  hw(){return 1+.10*this.hl}
  /* 值不值得現在放：不要對著空地放（原作玩家抱怨最多的一點） */
  want(){const n=this.E.length;if(!n)return false;const f=this.front(1)[0];if(!f)return false;const bs=this.E.some(e=>e.e.boss&&e.y>1.5);if(this.hk==='doc')return this.hp<this.mhp*.7||f.y>7.5;if(this.hk==='mag')return n>10||bs;return bs||n>7&&f.y>2.8||f.y>7}
  /* 牆要倒了才放、或玩家自己點頭像，都走這裡 */
  cast(){if(!this.hk||this.hc>0||this.ph!=='fight'||!this.front(1).length)return false;const k=this.hk,p=this.hw(),h=this.hpOf(this.w),o={t:'cast',k};this.hc=this.hcd();
    if(k==='eng'){const e=this.crowd(1.6),y=clampN(e.y+1.1,3,8.7);[-1.15,1.15].forEach(d=>{const x=clampN(e.x,2.3,7.7)+d,H=9*p;this.W.push({x,y,w:1.05,hp:H,mx:H,t:15,bt:.25})});o.x=e.x;o.y=y}
    else if(k==='ice'){const e=this.crowd(2.4);o.x=e.x;o.y=e.y;this.boom(e.x,e.y,2.9*this.ar(),h*.8*p,'hero',e=>e.fr=Math.max(e.fr,e.e.boss?1.2*p:2.8*p))}
    else if(k==='gun'){for(let i=0;i<6;i++)this.S.push({k:'hgun',x:.7,y:9.6,i:-1,dl:.35+i*.16,d:h*1.7*p,l:1,t:0,lob:1,r:1.25*this.ar()})}
    else if(k==='doc'){const g=2.5*p;this.hp=Math.min(this.mhp,this.hp+g);this.sd=Math.max(this.sd,3*p);o.g=g}
    else if(k==='mag')this.mg=5.5*p;
    else if(k==='roo'){const f=this.front(1)[0];this.S.push({k:'hroo',ck:1,x:-1.2,y:clampN(f.y,2.5,8.4),v:8.5,w:1.25,d:h*1.5*p,l:1,t:0,dl:.3,i:-1,h:new Set()})}
    this.ev.push(o);return true}
  /* 打到城牆：先扣布，再扣牆 */
  bang(e,a){const u=Math.min(this.sd,a);this.sd-=u;const d=a-u;this.hp-=d;this.ev.push({t:'bang',e,a:d,u});if(this.hp<=0){this.hp=0;this.ph='lose';this.ev.push({t:'lose'});return true}return false}
  /* ----- 充能與開火 ----- */
  hit(i,b,w,d){const q=this.B.g[i];if(!q)return;if(w==='tri'){this.ev.push({t:'tri',i,l:q.l});return}if(w==='face'){this.ev.push({t:'tok',i});return}
    q.n=(q.n||0)+b.e;this.ev.push({t:'hit',i,d,e:b.e});const nd=SH[q.k].need;while(q.n>=nd-1e-6){/* 場上沒有敵人就先存著 */if(SH[q.k].w&&!this.front(1).length){q.n=nd;return}q.n-=nd;this.fire(i,q)}}
  front(n){const L=[];for(const e of this.E)if(e.hp>0&&e.y>1.2)L.push(e);return L.sort((a,b)=>b.y-a.y).slice(0,n)}
  crowd(rad){let best=null,bs=-1;const L=this.E,m=L.length,st=Math.max(1,Math.floor(m/36));for(let a=Math.floor(this.R()*st);a<m;a+=st){const e=L[a];if(e.hp<=0||e.y<1.2)continue;let s=0;for(const f of L)if(f.hp>0&&Math.abs(e.x-f.x)<rad&&Math.abs(e.y-f.y)<rad)s+=1+(f.e.boss?5:0);s*=1+e.y*.06;if(s>bs){bs=s;best=e}}return best||this.front(1)[0]}
  fire(i,q){const k=q.k,l=q.l,d=SH[k].dmg*this.pow(q),x=((i%this.B.w)+.5)/this.B.w*10,y=10.4,A=this.ar();this.ev.push({t:'fire',i,k,l});const S=(dl,o)=>this.S.push(Object.assign({k,x,y,i,dl:.1+dl,d,l,t:0},o));
    if(k==='gun'||k==='twin'||k==='tri3'){const n=k==='gun'?1:k==='twin'?2:3;for(let j=0;j<n;j++)S(j*.05,{b:1,j,v:17})}
    else if(k==='quick')for(let j=0;j<8;j++)S(j*.055,{b:1,j:j%3,v:19,sp:(this.R()-.5)*.8});
    else if(k==='weak')S(0,{b:1,j:0,v:14});else if(k==='mark')for(let j=0;j<2;j++)S(j*.08,{b:1,j,v:15});
    else if(k==='mis')for(let j=0;j<3;j++)S(j*.09,{ho:1,j,v:7,a:-1.57+(j-1)*.7});
    else if(k==='bomb'||k==='ice'||k==='poi'||k==='glue'||k==='rock'||k==='inv'||k==='hole')S(0,{lob:1,r:{bomb:1.25,ice:1.2,poi:1.35,glue:1.35,rock:.75,inv:1.2,hole:1.3}[k]*A});
    else if(k==='log')S(0,{rl:1,w:.95,v:4.6,x});
    else if(k==='kun')S(0,{pi:1,w:.34,v:19});
    else if(k==='boom')S(0,{bo:1,w:.55,v:12});
    else if(k==='fire')for(let j=0;j<7;j++)S(j*.06,{fl:1,w:.42,v:9,dur:.62});
    else if(k==='zap')S(0,{zp:1});
    else if(k==='spk')S(0,{mo:1,v:9,dur:4.6,w:.34});
    else if(k==='disc')for(let j=0;j<2;j++)S(0,{mo:1,v:8,dur:3.2,w:.42,sd:j?1:-1});
    else if(k==='mine'){const L=this.Z.filter(z=>z.k==='mine');if(L.length>=10)L[0].t=0;S(0,{mn:1,tx:.6+this.R()*8.8,ty:7.6+this.R()*1.5})}
    else if(k==='fix'){const g=(.5+.35*l)*(1+.12*(this.rec.fix|0));if(this.hp<this.mhp){this.hp=Math.min(this.mhp,this.hp+g);this.ev.push({t:'heal',i,g})}}
    else if(k==='gem'){const g=Math.floor((1+l)*(1+.12*(this.rec.gem|0))+this.R());this.c+=g;this.ev.push({t:'coin',i,g})}}
  /* ----- 每一格時間 ----- */
  step(dt){if(this.ph!=='fight')return;if(this.up>0){this.offer();return}this.t+=dt;this.wt+=dt;this.dw=(this.dw||0)+dt;if(this.dw>1){this.dps=(this.dps||0)*.5+(this.dn||0)/this.dw*.5;this.dn=0;this.dw=0}
    for(const b of this.balls)move(this.B,b,spOf(b,this.P)*dt*(this.mg>0?1.8:1),(i,q,w,d)=>this.hit(i,q,w,d));
    if(this.mg>0)this.mg-=dt;if(this.hk){if(this.hc>0)this.hc-=dt;else if(this.want())this.cast()}for(const b of this.W){b.t-=dt;if(b.bt>0)b.bt-=dt}this.W=this.W.filter(b=>b.t>0&&b.hp>0||(this.ev.push({t:'wx',x:b.x,y:b.y}),0));
    this.sp-=dt;while(this.q.length&&this.sp<=0&&this.E.length<150){this.spawn(this.q.shift());this.sp+=this.gap*(.6+this.R()*.8)}if(this.sp<0)this.sp=0;
    const gl=1-.08*(this.P.slow|0);
    for(const e of this.E){if(e.hp<=0)continue;e.t+=dt;if(e.hit>0)e.hit-=dt;if(e.bn>0){e.bn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>.5){e.bt-=.5;this.hurt(e,e.bd,'fire',1);if(e.hp<=0)continue}}if(e.fr>0){e.fr-=dt;continue}if(e.gl>0){e.gl-=dt;continue}if(e.iv>0){e.iv-=dt;e.y=Math.max(-.3,e.y-e.v*gl*dt*1.3);continue}
      /* 被護欄擋住就先打護欄 */if(this.W.length){const b=this.W.find(b=>Math.abs(b.x-e.x)<b.w+e.r*.4&&e.y<b.y&&e.y>b.y-.3-e.r);if(b){e.at-=dt;if(e.at<=0){e.at=1.5;b.hp-=e.e.a;b.bt=.25}continue}}
      if(e.y<(e.e.rg||9.55-e.r*.5))e.y+=e.v*gl*dt*(e.y<2.6?2.4:1);/* 剛出場走快一點，別擠在畫面最上緣 */
      else{e.at-=dt;if(e.at<=0){e.at=1.5;if(this.bang(e,e.e.a*e.wk))return}}
      if(e.k==='b2'&&e.y>1){e.cd-=dt;if(e.cd<=0){e.cd=5;for(let i=0;i<6;i++)this.spawn('sl',clampN(e.x+(this.R()-.5)*3,.4,9.6),Math.max(0,e.y-.6+this.R()));this.ev.push({t:'call',e})}}}
    /* 敵人不要疊在一起：先依 y 排序，只比附近的 */
    const L=this.E;L.sort((a,b)=>a.y-b.y);for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length;j++){const b=L[j],dy=b.y-a.y;if(dy>1.6)break;const m=(a.r+b.r)*.82;if(dy>m)continue;const dx=b.x-a.x;if(dx>m||dx<-m)continue;const D=Math.hypot(dx,dy)||.01;if(D<m){const p=(m-D)*5*dt,ux=Math.abs(dx)<.02?(i%2?1:-1):dx/D,wa=b.r/(a.r+b.r);a.x-=ux*p*wa*2;b.x+=ux*p*(1-wa)*2;a.y-=dy/D*p*wa}}a.x=clampN(a.x,a.r,10-a.r)}
    this.shots(dt);this.E=this.E.filter(e=>e.hp>0);
    if(!this.q.length&&!this.E.length&&!(this.up>0)){this.ph='clear';this.S=[];const g=45+this.w*5;this.c+=g;this.ev.push({t:'clear',g})}}
  boom(x,y,r,d,k,o){for(const e of this.E.slice())if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<r+e.r*.6){this.hurt(e,d,k);if(o&&e.hp>0)o(e)}}
  land(s){const k=s.k,x=s.tx,y=s.ty,b=e=>!e.e.boss,p=1+.15*(s.l-1);this.ev.push({t:'land',k,x,y,r:s.r});
    if(k==='bomb')this.boom(x,y,s.r,s.d,k);else if(k==='hgun')this.boom(x,y,s.r,s.d,'hero');
    else if(k==='ice')this.boom(x,y,s.r,s.d,k,e=>e.fr=Math.max(e.fr,(b(e)?1.7:.4)*p));
    else if(k==='inv')this.boom(x,y,s.r,s.d,k,e=>{if(b(e))e.iv=5});
    else if(k==='hole'){this.boom(x,y,s.r,s.d,k,e=>{if(b(e)){this.ev.push({t:'suck',e,x,y,ex:e.x,ey:e.y});e.y=-.3-this.R();e.x=.6+this.R()*8.8}})}
    else if(k==='rock'){this.boom(x,y,s.r,s.d,k);for(let j=0;j<6;j++){const a=j/6*6.283+this.R();this.S.push({k,x,y,dl:0,d:s.d*.5,l:s.l,t:0,sh:1,vx:Math.cos(a)*8,vy:Math.sin(a)*8,dur:.42,w:.2,h:new Set()})}}
    else this.Z.push({k,x,y,r:s.r,d:s.d,t:k==='poi'?4:4.5,n:0})}
  shots(dt){const live=e=>e&&e.hp>0,near=(s,w,f)=>{for(const e of this.E){if(e.hp<=0)continue;const dx=e.x-s.x,dy=e.y-s.y,m=w+e.r;if(dx<m&&dx>-m&&dy<m&&dy>-m&&dx*dx+dy*dy<m*m)if(f(e))return true}return false};
    const N=this.S.length;for(let q=0;q<N;q++){const s=this.S[q];if(s.dl>0){s.dl-=dt;continue}s.t+=dt;const k=s.k;
      if(s.b||s.ho){if(!live(s.e)){const F=this.front(s.ho?14:5);s.e=F[s.ho?Math.floor(this.R()*F.length):Math.min(s.j|0,F.length-1)]}
        if(s.b){if(s.vx===undefined){if(!s.e){s.x9=1;continue}const D=Math.hypot(s.e.x-s.x,s.e.y-s.y)||1,tt=D/s.v,ty=s.e.y+(s.e.y<9?s.e.v*tt:0),tx=s.e.x+(s.sp||0),D2=Math.hypot(tx-s.x,ty-s.y)||1;s.vx=(tx-s.x)/D2*s.v;s.vy=(ty-s.y)/D2*s.v}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<-1||s.x<-.5||s.x>10.5)s.x9=1;near(s,.12,e=>{s.x9=1;/* 彈跳：再飛向旁邊一隻 */if(!s.rc&&this.P.ric&&this.R()<.15*this.P.ric){const f=this.E.find(f=>f!==e&&f.hp>0&&f.y>0&&Math.hypot(f.x-e.x,f.y-e.y)<2.6);if(f)this.S.push({k,x:e.x,y:e.y,i:-1,dl:0,d:s.d,l:s.l,t:0,b:1,v:s.v,j:0,e:f,rc:1})}if(k==='weak')e.wk=Math.max(.5,e.wk-.25);if(k==='mark')e.mk=s.d*1.3;this.hurt(e,s.d,k);return 1})}
        else{if(s.e){const w=Math.atan2(s.e.y-s.y,s.e.x-s.x);let da=((w-s.a+3.1416)%6.2832+6.2832)%6.2832-3.1416;s.a+=clampN(da,-6*dt,6*dt)}s.v=Math.min(13,s.v+9*dt);s.x+=Math.cos(s.a)*s.v*dt;s.y+=Math.sin(s.a)*s.v*dt;if(s.t>4||!s.e&&s.t>1)s.x9=1;near(s,.16,e=>{s.x9=1;this.ev.push({t:'land',k,x:s.x,y:s.y,r:.6});this.hurt(e,s.d,k);return 1})}}
      else if(s.lob){if(s.tx===undefined){const e=this.crowd(s.r);if(!e){s.x9=1;continue}s.x0=s.x;s.y0=s.y;s.tx=e.x;s.ty=Math.min(9.4,e.y+(e.fr>0?0:e.v*.4));s.t=0}const u=Math.min(1,s.t/.48);s.x=s.x0+(s.tx-s.x0)*u;s.y=s.y0+(s.ty-s.y0)*u;s.z=Math.sin(u*Math.PI);if(u>=1){s.x9=1;this.land(s)}}
      else if(s.ck){s.x+=s.v*dt;if(s.x>11.4)s.x9=1;near(s,s.w,e=>{if(!s.h.has(e.id)){s.h.add(e.id);this.hurt(e,s.d,'hero');if(e.hp>0)e.y=Math.max(.3,e.y-(e.e.boss?.7:2.6))}})}
      else if(s.mn){if(s.x0===undefined){s.x0=s.x;s.y0=s.y}const u=Math.min(1,s.t/.4);s.x=s.x0+(s.tx-s.x0)*u;s.y=s.y0+(s.ty-s.y0)*u;s.z=Math.sin(u*Math.PI);if(u>=1){s.x9=1;this.Z.push({k:'mine',x:s.tx,y:s.ty,r:1.1*this.ar(),d:s.d,t:999})}}
      else if(s.zp){/* 連跳三個 */const P=[[s.x,s.y]];let e=this.front(6);e=e[Math.floor(this.R()*e.length)];const seen=new Set();for(let j=0;j<3&&e;j++){seen.add(e);P.push([e.x,e.y]);this.hurt(e,s.d,k);let b=null,bd=2.6;for(const f of this.E)if(live(f)&&!seen.has(f)&&f.y>-.1){const D=Math.hypot(f.x-e.x,f.y-e.y);if(D<bd){bd=D;b=f}}e=b}this.ev.push({t:'zap',p:P,i:s.i});s.x9=1}
      else if(s.bo){if(s.vx===undefined){const e=this.crowd(1),a=e?Math.atan2(e.y-s.y,e.x-s.x):-1.57;s.vx=Math.cos(a);s.vy=Math.sin(a);s.h=new Set()}const u=s.t/1.5,c=Math.cos(Math.min(1,u)*Math.PI),v=s.v*c,b=Math.sin(u*Math.PI*2)*3;s.x+=(s.vx*v-s.vy*b)*dt;s.y+=(s.vy*v+s.vx*b)*dt;if(u>=.5&&!s.r2){s.r2=1;s.h.clear()}if(u>=1.02)s.x9=1;near(s,s.w,e=>{if(!s.h.has(e.id)){s.h.add(e.id);this.hurt(e,s.d,k)}})}
      else if(s.mo){if(s.vx===undefined){const a=s.sd?-1.57+s.sd*.85:-1.57+(this.R()-.5)*1.2;s.vx=Math.cos(a)*s.v;s.vy=Math.sin(a)*s.v;s.h=new Map()}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<9.4)s.in=1;if(s.x<.3){s.x=.3;s.vx=Math.abs(s.vx)}if(s.x>9.7){s.x=9.7;s.vx=-Math.abs(s.vx)}if(s.y<.2){s.y=.2;s.vy=Math.abs(s.vy)}if(s.in&&s.y>9.5){s.y=9.5;s.vy=-Math.abs(s.vy)}if(s.t>s.dur)s.x9=1;near(s,s.w,e=>{if(!(s.h.get(e.id)>s.t)){s.h.set(e.id,s.t+.45);this.hurt(e,s.d,k)}})}
      else if(s.rl||s.pi){if(!s.h){s.h=new Set();if(s.pi){const e=this.crowd(.6);const D=e?Math.hypot(e.x-s.x,e.y-s.y)||1:1;s.vx=e?(e.x-s.x)/D*s.v:0;s.vy=e?(e.y-s.y)/D*s.v:-s.v}else{s.vx=0;s.vy=-s.v}}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<-1||s.x<-1||s.x>11)s.x9=1;if(s.rl){for(const e of this.E)if(e.hp>0&&!s.h.has(e.id)&&Math.abs(e.x-s.x)<s.w+e.r*.5&&Math.abs(e.y-s.y)<.3+e.r){s.h.add(e.id);this.hurt(e,s.d,k);if(live(e)&&!e.e.boss)e.y=Math.max(0,e.y-.1)}}else near(s,s.w,e=>{if(!s.h.has(e.id)){s.h.add(e.id);this.hurt(e,s.d,k)}})}
      else if(s.fl){if(s.vx===undefined){const e=this.front(1)[0],a=(e?Math.atan2(e.y-s.y,e.x-s.x):-1.57)+(this.R()-.5)*.3;s.vx=Math.cos(a)*s.v;s.vy=Math.sin(a)*s.v;s.h=new Set()}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>s.dur)s.x9=1;near(s,s.w+s.t*.5,e=>{if(!s.h.has(e.id)){s.h.add(e.id);this.hurt(e,s.d,k);e.bn=2;e.bd=s.d*.5}})}
      else if(s.sh){s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>s.dur)s.x9=1;near(s,s.w,e=>{if(!s.h.has(e.id)){s.h.add(e.id);this.hurt(e,s.d,k);s.x9=1;return 1}})}
      else s.x9=1}
    this.S=this.S.filter(s=>!s.x9);
    for(const z of this.Z){z.t-=dt;if(z.k==='poi'){z.n+=dt;if(z.n>.4){z.n-=.4;for(const e of this.E.slice())if(live(e)&&Math.hypot(e.x-z.x,e.y-z.y)<z.r+e.r*.4)this.hurt(e,z.d,'poi',1)}}
      else if(z.k==='glue'){for(const e of this.E)if(live(e)&&!e.gd&&!e.e.boss&&Math.hypot(e.x-z.x,e.y-z.y)<z.r){e.gl=2.2;e.gd=1;this.hurt(e,z.d,'glue')}}
      else if(z.k==='mine'){for(const e of this.E)if(live(e)&&Math.hypot(e.x-z.x,e.y-z.y)<.34+e.r){z.t=0;this.ev.push({t:'land',k:'mine',x:z.x,y:z.y,r:z.r});this.boom(z.x,z.y,z.r,z.d,'mine');break}}
      else if(z.k==='mk'&&z.t<=0){this.ev.push({t:'land',k:'mark',x:z.x,y:z.y,r:z.r});this.boom(z.x,z.y,z.r,z.d,'mark')}}
    this.Z=this.Z.filter(z=>z.t>0)}
  /* 擺放時彈珠照跑，只看路線、不開火 */
  idle(dt,cb){if(this.ph!=='shop')return;const B=this.B;B.ra=railArms(B);if(!this.gb){this.gb=mkBall(B,railS(B,...B.door)-1);this.gb.run=1}const b=this.gb;move(B,b,spOf(b,this.P)*dt*.8,(i,q,w,d)=>cb&&cb(i,w,d))}
  next(){if(this.ph!=='clear')return;this.w++;this.balls=[];this.Z=[];this.B.g.forEach(q=>{if(q)delete q.n});if(this.w>=this.end){this.ph='win';return}this.roll();this.ph='shop'}
  lap(){return lap(this.B,this.P)}
  /* 估計每秒傷害 */
  rate(){const L=lap(this.B,this.P);let s=0;for(const i in L.H){const q=this.B.g[i],z=SH[q.k];s+=z.w?L.H[i]/z.need*z.dmg*z.w*this.pow(q):0;if(this.val){if(q.k==='gem')s+=L.H[i]/z.need*(this.w<2?0:4)*(1+this.w);if(q.k==='fix')s+=L.H[i]/z.need*(this.hp<this.mhp*.7?9:2)*(1+this.w)}}
    if(this.val){const st=new Set(L.pts.map(p=>Math.floor(p[0])+','+Math.floor(p[1])));s+=st.size*L.T*.12*(1+this.w*.5)}
    return s/L.T*this.nb}}
/* 電腦玩家：sk 0～1，越高越會擺。買來的東西一樣不能轉 */
const bot=(C,sk,R)=>{R=R||Math.random;if(C.ph==='perk'){const pr=k=>k[0]==='w'?6:({ball:9,dmg:8,crit:7,gem:6.5,spd:7.5,shop:5,cdm:4,heal:C.hp<C.mhp*.5?10:3}[k]||2);let b=0;if(R()<sk)C.pks.forEach((k,i)=>{if(pr(k)>pr(C.pks[b]))b=i});else b=Math.floor(R()*C.pks.length);C.perk(b);return}
  C.val=1;const N=C.B.g.length;for(let turn=0;turn<26;turn++){const base=C.rate();let best=null,bv=base*1.01+.01;const src=[];C.of.forEach((q,i)=>q&&C.price(q)<=C.c&&src.push({s:i}));C.give.forEach((q,i)=>src.push({f:i}));C.B.g.forEach((q,i)=>q&&R()<sk*.7&&src.push({b:i}));
    for(const z of src)for(let j=0;j<N;j++){if(R()>.12+.88*sk)continue;const sv=JSON.stringify([C.B.g,C.c,C.of,C.give]),h=C.hist.length;const r=C.put(z,j);if(r==='put'||r==='merge'){let v=C.rate();if(z.b!==undefined)v*=.98;if(v>bv){bv=v;best=[z,j]}}[C.B.g,C.c,C.of,C.give]=JSON.parse(sv);C.hist.length=Math.min(C.hist.length,h)}
    if(best){C.put(best[0],best[1]);continue}
    if(C.w&&C.nb<8&&C.c>=C.ballCost()&&C.ballCost()<=C.c*1.01&&base>0){C.buyBall();continue}
    if(C.c>=C.rrCost()+34&&(C.nb>3||R()<.6)){C.reroll();continue}break}
  C.val=0;C.start()};
return{HR,HK,SH,KS,EN,VN,AR,NC,PK,pkN,Core,lap,railXY,railS,railArms,per,doorCell,DX,DY,OPEN,G,MUL,MAXL,EV,bot,SPI,SPR}})();
