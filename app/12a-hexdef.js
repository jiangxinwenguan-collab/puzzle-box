/* 六角塔防（規則）。畫面在 28yk2-fx-hexdef.js，大廳（夜晚、地圖、指揮官、出戰砲塔）在 26zg-free-explore.js。
   - 一局 20 波（NW），第 5、10、15、20 波有首領；打完第 20 波可以收工，也可以接著打無盡。
   - 射程：rg 是 1 級的射程、up 是每級加多少，依用途拉開（近 74～長弓 230）。塔位會往旁邊的路靠（lay 裡的 near），近的塔才打得到，放哪一格也才有差。
   - 單數波打完挑一個強化（PERK），打完首領選一條路（ROAD）。第 6 波起同一段裡的波次會洗牌，每局不同。
   - 地圖依手機實際高度排：lay(H) 算出道路和 15 個塔位，塔位一定離開路面。怪物走的距離 e.d 是 0～PL，跟螢幕高矮無關。
   - 買塔：下面三張卡挑一張，再點（或直接拖到）空格放下；也可以先點空格再挑卡。放在同種 1 級塔上會直接合成。
   - 操作狀態都在 U（拖曳、挑卡、選取），換波、跳選單、手指被系統中斷時一律 U.clr()，塔不會停在半空中。
   - 難度旋鈕在 HEXB；試玩程式直接呼叫 _t().sim(dt)。 */
const HEXT=[
  {n:'直射塔',c:'#18a4f4',r:'單體速射',d:'出手快，最會打破護盾',cd:.6,dm:1,rg:108,up:11,aim:1,ub:0},
  {n:'炸彈塔',c:'#ff8a14',r:'範圍爆炸',d:'炸一整群，打不到會飛的',cd:1.15,dm:.84,rg:135,up:13,aim:1,gnd:1,ub:0},
  {n:'火箭塔',c:'#ff3448',r:'直線穿透',d:'一發打穿整排，放在路的盡頭最強',cd:1,dm:.86,rg:165,up:15,aim:1,ub:0},
  {n:'寒霜塔',c:'#58d4ff',r:'範圍減速',d:'幾乎沒傷害，範圍內全部走不快',cd:1.1,dm:.18,rg:74,up:8,ub:0},
  {n:'閃電塔',c:'#a86bff',r:'連鎖跳電',d:'電一隻會跳到旁邊好幾隻',cd:1.05,dm:1.05,rg:88,up:9,aim:1,ub:0},
  {n:'毒霧塔',c:'#62cc2a',r:'持續中毒',d:'護盾鐵甲都擋不住，打不到會飛的',cd:1.3,dm:.7,rg:80,up:8,aim:1,gnd:1,ub:15},
  {n:'長弓塔',c:'#4668f0',r:'超遠狙擊',d:'專打血最厚的，射穿鐵甲，打首領加倍',cd:2,dm:2.25,rg:230,up:22,aim:1,ub:35},
  {n:'戰鼓塔',c:'#f0509a',r:'幫隊友加速',d:'自己不打，圈內的塔出手變快',cd:9,dm:0,rg:112,up:10,sup:1,ub:65},
  {n:'旋風塔',c:'#22c8a4',r:'把怪吹回去',d:'快到終點的怪會被往回推',cd:3.4,dm:.6,rg:74,up:8,ub:105},
  {n:'聚寶塔',c:'#ffb81a',r:'多賺金幣',d:'每波發錢，圈內打倒的怪掉更多金幣',cd:9,dm:0,rg:84,up:8,sup:1,ub:150}],HEXDK=[0,1,2,3,4],
 /* 射程分四段：0 近、1 中、2 遠、3 超遠。塔卡、選塔面板、大廳都用這個字 */
 HEXRT=r=>r<95?0:r<130?1:r<200?2:3,HEXRN=['近','中','遠','超遠'];

/* 怪物：hp、sp 是倍數；tip 是第一次出現前的預告。b 是首領 */
const HEXM=[
  {n:'火尾狐',hp:1,sp:1},
  {n:'急腳鹿',hp:.55,sp:1.75,gap:.7,tip:'跑很快，用寒霜拖住'},
  {n:'潮龜兵',hp:1,sp:.9,sh:2,tip:'護盾擋掉前幾下，直射最會打'},
  {n:'果凍泥',hp:1.15,sp:.9,sp2:1,tip:'打倒會裂成兩隻'},
  {n:'偷錢鬼',hp:1.9,sp:1.3,thief:1,tip:'漏掉會偷你的錢，打倒掉一大包'},
  {n:'雷翼蝠',hp:.75,sp:1.05,fly:1,gap:.8,tip:'會飛！炸彈和毒霧打不到'},
  {n:'日冕獅',hp:1.7,sp:.8,heal:1,gap:1.4,tip:'會幫旁邊的補血，先打牠'},
  {n:'飄飄鬼',hp:.9,sp:1,ghost:1,tip:'會隱身，寒霜能讓牠現形'},
  {n:'泥石怪',hp:1.7,sp:.72,arm:1,gap:1.3,tip:'鐵甲擋小傷害，用長弓、火箭或毒霧'},
  {n:'影爪狼',hp:1.2,sp:.95,rage:1,tip:'血剩一半會狂奔'},
  {n:'夜夢魘',hp:3,sp:.6,summon:1,gap:3,tip:'一直叫小鬼出來'},
  {n:'小火鬼',hp:.3,sp:1.15,gap:.34,tip:'一大群，用範圍攻擊'},
  {n:'冰晶鰻',hp:1.1,sp:1.1,icy:1,tip:'不怕冷也吹不動'},
  {n:'熔岩獸',hp:2,sp:.75,jam:1,gap:2,tip:'會讓附近的塔當機'},
  {n:'果凍大王',b:1,hp:1,sp:.55,split4:1,tip:'打倒會裂成四隻'},
  {n:'石甲巨人',b:1,hp:.9,sp:.5,arm:1,sh:6,reg:1,tip:'護盾會自己長回來，要一直打'},
  {n:'幽靈女王',b:1,hp:.8,sp:.5,ghost:1,summon:1,tip:'會隱身，還會叫小鬼'},
  {n:'熔岩巨龍',b:1,hp:.58,sp:.45,jam:2,rage:1,tip:'一次癱瘓好幾座塔，血少會衝刺'}];
/* 每一波：[怪物, 隻數]… */
const HEXW=[[[0,7]],[[0,5],[1,4]],[[2,4],[0,5]],[[3,5],[1,4]],[[0,5],[14,1]],
  [[5,7],[0,4]],[[11,16],[4,1]],[[6,2],[2,4],[0,5]],[[8,4],[1,6]],[[2,5],[15,1]],
  [[7,6],[0,6]],[[9,6],[5,6]],[[12,6],[3,6],[4,1]],[[10,1],[8,4],[1,6]],[[11,12],[16,1]],
  [[13,2],[2,7],[6,2]],[[5,11],[7,5]],[[9,8],[12,5],[8,3]],[[10,2],[13,2],[3,7],[4,2]],[[9,4],[5,5],[17,1]]];
/* 三張地圖。V 路線（最後一點接城門）、P 塔位；y 用 0～1 表示（0 最上面那條路、1 最下面） */
const HEXMAP=[
  {n:'林間古道',d:'四個彎，最好守',k:1,ub:0,V:[[-34,0],[352,0],[352,.286],[48,.286],[48,.572],[352,.572],[352,.858],[78,.858]],G:[52,.858],
    P:[[42,.143],[125,.143],[208,.143],[291,.143],[109,.429],[192,.429],[275,.429],[358,.429],[42,.715],[125,.715],[208,.715],[291,.715],[134,1],[216,1],[298,1]]},
  {n:'黃沙棧道',d:'三條直路，火箭最好用',k:.92,ub:50,V:[[40,-.2],[40,1],[200,1],[200,0],[360,0],[360,.9]],G:[360,.95],
    P:[.05,.29,.53,.77].flatMap(y=>[[92,y],[148,y]]).concat([.22,.46,.7,.94].flatMap(y=>[[252,y],[308,y]])).filter((_,i)=>i!==15)},
  {n:'雪夜迴廊',d:'一路繞進中心，遠射吃香',k:1.02,ub:130,V:[[-34,0],[360,0],[360,1],[40,1],[40,.32],[255,.32],[255,.66],[178,.66]],G:[150,.66],
    P:[[42,.16],[108,.16],[174,.16],[240,.16],[306,.16],[308,.44],[308,.64],[92,.49],[150,.49],[208,.49],[86,.66],[100,.83],[166,.83],[232,.83],[298,.83]]}];
const hexdef={id:'hexdef',cat:'act',name:'六角塔防',color:'#b388ff',desc:'守住城門一整夜，一共二十波。從三張塔卡挑一座，自己決定放在哪一格，把兩座同種同級的拖在一起合成更強的。怪物有會飛的、會隱身的、有鐵甲的，要用對塔才打得動。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M26 22L34 17L42 22V32L34 37L26 32Z" fill="#b388ff"/><path d="M42 40L50 35L58 40V50L50 55L42 50Z" fill="#b388ff"/><text x="34" y="29" font-size="9" font-weight="700" text-anchor="middle" fill="#2a0f14">2</text><circle cx="20" cy="52" r="6" fill="#ff6f61"/>',
  start(n,el,ui){const XA={},fc=FREE.run('hexdef');if(fc)n=24;const nE=fc?6:AE(n),TT=HEXT,PL=1500,NW=20,MI=fc?fc.mp|0:n%3,NT=fc?fc.nt|0:0,pk=k=>PK('hexdef',k);
    const dk=fc&&fc.dk&&fc.dk.length>2?fc.dk:n<3?[0,1,3]:HEXDK;
    const O=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('puzzlebox.hexopt'))||{}}catch(e){}return{sp:[1,2,3].includes(o.sp)?o.sp:1,rg:o.rg?1:0}})(),svO=()=>{try{localStorage.setItem('puzzlebox.hexopt',JSON.stringify(O))}catch(e){}};
    /* ---------- 地圖 ---------- */
    const S=Array.from({length:15},(_,i)=>({i,x:0,y:0,lv:0,cd:0,t:0,v:0,md:0,bf:0})),G={H:0};
    const safe=(()=>{const d=document.createElement('i');d.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-bottom)';document.body.appendChild(d);const h=d.getBoundingClientRect().height;d.remove();return h})();
    function lay(H){if(G.H===H)return;G.H=H;const w=el.getBoundingClientRect().width||400;G.sb=safe?Math.min(26,safe*400/w*.7):4;G.shop=H-G.sb-80;const y0=98,bt=G.shop-32-(MI===1?6:0),s=(bt-y0)/3.5,C=36;
      const mp=HEXMAP[MI],yy=t=>y0+(bt-y0)*t,V=mp.V.map(([x,t])=>[x,yy(t)]),NV=V.length,q=G.pc=[];let sl=0,a=V[0];
      for(let i=1;i<V.length;i++){const b=V[i],z=V[i+1],l=hyp(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],e=z?[b[0]-u[0]*C,b[1]-u[1]*C]:b,m=hyp(e[0]-a[0],e[1]-a[1]);q.push({a,b:e,s:sl,l:m});sl+=m;
        if(z){const k=hyp(z[0]-b[0],z[1]-b[1]),v=[(z[0]-b[0])/k,(z[1]-b[1])/k],c=[e[0]+v[0]*C,e[1]+v[1]*C];q.push({c,r:C,u:[-v[0],-v[1]],v:u,s:sl,l:C*Math.PI/2});sl+=C*Math.PI/2;a=[b[0]+v[0]*C,b[1]+v[1]*C]}}
      G.len=sl;G.gate=[mp.G[0],yy(mp.G[1])];G.k=Math.pow(s/150,.7);
      G.at=p=>{let i=q.length-1;while(i>0&&q[i].s>p)i--;const o=q[i],t=p-o.s;if(o.a)return[o.a[0]+(o.b[0]-o.a[0])*t/o.l,o.a[1]+(o.b[1]-o.a[1])*t/o.l];const w=t/o.r,x=Math.cos(w),y=Math.sin(w);return[o.c[0]+(o.u[0]*x+o.v[0]*y)*o.r,o.c[1]+(o.u[1]*x+o.v[1]*y)*o.r]};
      G.pts=[];for(let p=34;p<sl;p+=8)G.pts.push(G.at(p));
      G.path=c=>{c.beginPath();c.moveTo(V[0][0],V[0][1]);for(let i=1;i<NV-1;i++)c.arcTo(V[i][0],V[i][1],V[i+1][0],V[i+1][1],C);c.lineTo(V[NV-1][0],V[NV-1][1])};
      mp.P.forEach(([x,t],i)=>{S[i].x=x;S[i].y=yy(t)+2});
      /* 離路太遠的塔位往上或往下靠，一上一下錯開；靠過去沒有路就換另一邊 */const nd=(x,y)=>{let m=1e9;for(const p of G.pts)m=Math.min(m,hyp(p[0]-x,p[1]-y));return m},T0=Math.max(50,s*.36);
      S.forEach((q,i)=>{if(i>=mp.P.length||nd(q.x,q.y)<=T0)return;for(const d of i%2?[1,-1]:[-1,1])for(let k=1;k<s*.4;k++)if(nd(q.x,q.y+d*k)<=T0){q.y+=d*k;return}});G.st=V[0]}
    /* 會飛的不走路：從入口繞一個弧直接飛向城門 */const at=e=>{const u=Math.max(0,Math.min(1,e.d/PL));if(!e.M.fly){const p=G.at(u*G.len);return[p[0]+(e.ox||0),p[1]+(e.oy||0)]}const [a,b]=G.st,[x,y]=G.gate,k=Math.sin(u*Math.PI),w=MI===1?-150:150;return[a+(x-a)*u+w*k*(MI===2?.5:1)+Math.sin(u*17+(e.ph||0))*12,Math.max(70,b)+(y-Math.max(70,b))*u+(e.oy||0)*2-10]},near=(x,y,r)=>{let b=null,bd=r;for(const s of S){const d=hyp(s.x-x,s.y-y);if(d<bd){bd=d;b=s}}return b};
    /* ---------- 狀態 ---------- */
    const MD={rate:1,dmg:1,rg:0,aoe:1,slow:0,gold:1,sp:1,hp:1,int:0},PF={},ST={kill:0,by:TT.map(()=>0),boss:0,cut:0};let coins=30+pk('coin')*8,price=10,lives=10+pk('lives')*2,E=[],shots=[],wave=0,waves=fc?1e9:Math.min(16,4+Math.floor(nE/5)),wt=9,Q=[],qt=0,won=0,ask=null,askT=0,askR=0,asked=0,extra=0;
    if(fc){if(fc.cm===0)coins+=30;if(fc.cm===1)lives+=5;if(fc.cm===2)MD.rate=.85;if(fc.cm===3)MD.dmg=1.25;if(fc.cm===4)MD.aoe=1.5,MD.rg=12;if(NT>=5)lives=Math.max(4,lives-3)}
    /* 每局的波次：第 6 波起，同一段裡的四波洗牌 */
    const WV=HEXW.slice();for(const a of[5,10,15]){const q=shuffle(Math.random,WV.slice(a,a+4));for(let i=0;i<4;i++)WV[a+i]=q[i]}
    const plan=w=>{if(WV[w-1])return WV[w-1];const L=[];for(const k of shuffle(Math.random,[0,1,2,3,5,6,7,8,9,10,11,12,13]).slice(0,3))L.push([k,k===10||k===13||k===6?2+Math.floor(w/12):k===11?14:5+Math.floor(w/6)]);if(w%5===0)L.push([14+(w/5-1)%4,1]);if(w%4===0)L.push([4,2]);return WV[w-1]=L};
    const rg=(t,lv)=>(TT[t].rg+(lv-1)*TT[t].up+pk('range')*8+MD.rg)*G.k,base=lv=>2**(lv-1)*1.6*MD.dmg,cover=(s,r)=>{let k=0;for(const p of G.pts)if(hyp(p[0]-s.x,p[1]-s.y)<r)k++;return k};
    const auto=t=>S.filter(s=>!s.lv).sort((a,b)=>cover(b,rg(t,1))-cover(a,rg(t,1)))[0];
    /* 三張塔卡：不重複，至少一張會打人的 */
    const shop=[-1,-1,-1],roll=i=>{let L=dk.filter(t=>!shop.includes(t));if(!shop.some((t,j)=>j!==i&&t>=0&&t!==3&&!TT[t].sup)){const q=L.filter(t=>t!==3&&!TT[t].sup);if(q.length)L=q}shop[i]=L.length?pick(Math.random,L):dk[0]};[0,1,2].forEach(roll);
    /* 強化：[名稱, 說明, 圖示, 效果, 綁定的塔] 綁塔的每局只會拿到一次，沒帶那種塔就不會出現 */
    const PERK=[['快速裝填','全塔出手快 18%','閃電',()=>MD.rate*=.85],['強化彈藥','全塔傷害 +25%','炸彈',()=>MD.dmg*=1.25],['鷹眼','全塔射程 +14','眼睛',()=>MD.rg+=14],['戰利品','馬上拿 45 金幣','金幣',()=>coins+=45],['修補城牆','生命 +4','盾',()=>lives+=4],['砍價','買塔便宜 12 金','錢袋',()=>price=Math.max(6,price-12)],['大範圍','爆炸、跳電、毒霧大 25%','火焰',()=>MD.aoe*=1.25],['生利息','每波結束多拿存款的一成','錢袋',()=>MD.int+=.1],
      ['雙管直射','直射塔一次打兩隻','箭',0,0],['火海','炸過的地方繼續燒','火焰',0,1],['重型火箭','火箭塔傷害 +50%，打得更寬','火箭',0,2],['急凍','寒霜有機會把怪凍住','雪花',0,3],['高壓電','閃電多跳三隻','閃電',0,4],['傳染','中毒的倒下會傳給旁邊','毒',0,5],['神準','長弓每三箭有一箭三倍','弓箭',0,6],['戰歌','戰鼓也加傷害 25%','鼓',0,7],['颶風','被吹過的怪頭暈走不快','風',0,8],['聚寶盆','聚寶塔賺的錢多六成','金幣',0,9]];
    /* 打完首領選路：[名稱, 說明, 圖示, 效果] 第一個永遠是平安路 */
    const ROAD=[['走大路','什麼事都沒有，拿 25 金幣','盾',()=>coins+=25],['抄小路','怪走快 15%，金幣多三成五','金幣',()=>{MD.sp*=1.15;MD.gold*=1.35}],['穿過濃霧','射程少 14，傷害 +40%','眼睛',()=>{MD.rg-=14;MD.dmg*=1.4}],['血月夜','怪血多 25%，馬上再挑兩個強化','火焰',()=>{MD.hp*=1.25;extra=2}],['空襲警報','之後每波多一群蝙蝠，生命 +6','弓箭',()=>{MD.bat=(MD.bat|0)+3;lives+=6}],['賭一把','生命少 3，拿 90 金幣','錢袋',()=>{lives=Math.max(1,lives-3);coins+=90}]];
    const open_=(k,t,L)=>{ask={k,t,L};askT=A.t;askR=performance.now();U.clr();U.sel=null;U.t=-1};
    const askPerk=()=>open_('perk',`第 ${wave} 波守住了，挑一個強化`,shuffle(Math.random,PERK.filter(q=>q[4]===undefined||dk.includes(q[4])&&!PF[q[4]]&&S.some(s=>s.lv&&s.t===q[4]))).slice(0,3)),askRoad=()=>open_('road','首領倒下了，接下來走哪條路？',[ROAD[0],...shuffle(Math.random,ROAD.slice(1)).slice(0,2)]),
      askWin=()=>open_('win','天亮了，城門守住了！',[['收工','結算今晚的成績','盾',()=>finish()],['繼續無盡','怪會越來越強，看能撐多久','火焰',()=>{wt=6}]]);
    const choose=i=>{const q=ask.L[i];if(!q)return;const k=ask.k;ask=null;if(q[4]!==undefined)PF[q[4]]=1;else q[3]();beep(880,.1);if(k!=='win')JOY.pop(q[0],'#ffd166',q[1]);if(extra>0&&k!=='win'){extra--;askPerk()}if(!ask&&!A.done)snap()};
    const gw=()=>Math.pow(HEXB.g1,wave)*Math.pow(HEXB.g2,Math.max(0,wave-12))*Math.pow(HEXB.g3,Math.max(0,wave-NW));
    const say=(s,t,c)=>PX.txt(s.x,s.y-40,t,c||'#fff',13);
    /* ---------- 操作 ---------- */
    const U={buy:-1,drag:null,mv:0,hov:null,sel:null,want:null,btn:'',t:0,clr(){U.buy=-1;U.drag=U.hov=U.want=null;U.mv=0;U.btn=''}};
    const fits=(s,t,lv,from)=>s&&s!==from&&(!s.lv||s.lv===lv&&s.t===t&&lv<6||!!from);
    const put=(i,s)=>{const t=shop[i];if(coins<price){PX.txt(200,G.shop-16,`還差 ${price-coins} 金幣`,'#ffb0a0',15);beep(180,.08);return false}if(!fits(s,t,1))return false;
      if(s.lv){s.lv=2;s.gr=A.t;JOY.pop('合成 2 級','#ffd166',TT[t].n);beep(800,.12)}else{Object.assign(s,{lv:1,t,cd:0,v:0,md:t===6?1:0,ang:undefined});beep(600,.06)}s.v+=price;s.pt=A.t;coins-=price;price+=4;roll(i);U.clr();U.sel=null;return true};
    const drop=(a,b)=>{if(b.lv&&b.lv===a.lv&&b.t===a.t&&a.lv<6){b.lv++;b.v+=a.v;b.pt=b.gr=A.t;a.lv=0;beep(800,.12);say(b,`${b.lv} 級！`,'#ffd166');U.sel=b}
      else{const q=['lv','t','v','md','cd','ang'];q.forEach(k=>{[a[k],b[k]]=[b[k],a[k]]});b.pt=A.t;beep(560,.06);if(a.lv&&a.lv===b.lv&&a.t!==b.t)say(b,'種類不同，換位置','#ffcf8a');if(a.lv&&a.lv===6&&b.lv===6&&a.t===b.t)say(b,'已經最高級','#ffcf8a');U.sel=b}};
    const R={eye:()=>[256,6,66,34],spd:()=>[328,6,64,34],card:i=>[8+i*129.5,G.shop+4,125,72],md:()=>[258,G.shop+12,64,56],sell:()=>[328,G.shop+12,58,56],sk:i=>[30,G.H/2-150+i*106,340,94],next:()=>[70,46,260,30]},on=(x,y,r)=>inR(x,y,r);
    const A=arena(el,{tall:1,
      down(x,y){lay(A.H);U.t=A.t;if(ask)return;U.btn=on(x,y,R.eye())?'eye':on(x,y,R.spd())?'spd':idle()&&on(x,y,R.next())?'next':'';if(U.btn)return;
        if(y>G.shop){if(U.sel){U.btn=on(x,y,R.md())?'md':on(x,y,R.sell())?'sell':'';return}
          const i=[0,1,2].findIndex(i=>on(x,y,R.card(i)));if(i<0)return;if(U.want){put(i,U.want);return}U.btn=U.buy===i?'off':'';U.buy=i;U.hov=null;return}
        const s=near(x,y,38);if(U.buy>=0){U.hov=s;return}if(s&&s.lv){U.drag=s;U.mv=0}},
      move(x,y){if(ask)return;if(U.buy>=0){U.hov=y<G.shop?near(x,y,46):null;return}if(U.drag){if(!U.mv&&hyp(x-A.ptr.sx,y-A.ptr.sy)>12)U.mv=1;U.hov=U.mv?near(x,y,46):null}},
      up(x,y,dx,dy,cancel){
        if(cancel){U.clr();return}
        if(ask){/* 選單跳出來之前就按下的那一下不算 */if(U.t>=askT&&performance.now()-askR>420){const i=ask.L.findIndex((_,i)=>on(x,y,R.sk(i))&&on(A.ptr.sx,A.ptr.sy,R.sk(i)));if(i>=0)choose(i)}return}
        const b=U.btn;U.btn='';
        if(b==='eye'){O.rg^=1;svO();beep(520,.05);return}if(b==='spd'){O.sp=O.sp%3+1;svO();beep(440+O.sp*120,.06);return}
        if(b==='next'){if(idle())call();return}
        if(b==='md'&&U.sel){U.sel.md=(U.sel.md+1)%3;beep(560,.05);return}
        if(b==='sell'&&U.sel){if(U.sl!==U.sel){U.sl=U.sel;return}const g=Math.floor(U.sel.v*.6);coins+=g;PX.txt(U.sel.x,U.sel.y-20,'+'+g,'#ffd166',15);U.sel.lv=0;U.sel=U.sl=null;beep(300,.1);return}
        if(U.buy>=0){const h=U.hov;U.hov=null;if(h){if(!put(U.buy,h)&&h.lv)say(h,'這格有塔了','#ffb0a0')}else if(b==='off')U.clr();else if(y<G.shop&&hyp(x-A.ptr.sx,y-A.ptr.sy)>40&&A.ptr.sy>G.shop)U.clr();return}
        if(U.drag){const a=U.drag,h=U.hov,m=U.mv;U.clr();U.sl=null;if(!m){U.sel=U.sel===a?null:a;beep(620,.04);return}if(h&&h!==a)drop(a,h);return}
        if(y<G.shop){const s=near(x,y,36);U.sel=null;U.sl=null;U.want=s&&!s.lv&&U.want!==s?s:null}else if(U.sel&&hyp(dx,dy)<12)U.sl=null},
      update(dt){lay(A.H);if(U.drag&&(!A.ptr.down||!U.drag.lv))U.clr();if(U.sel&&!U.sel.lv)U.sel=null;if(ask)return;for(let i=0;i<O.sp&&!ask&&!A.done;i++)sim(dt)},
      draw(c){lay(A.H);const o={x:XA,G,S,E,at,U,R,O,shots,wave,waves,lives,coins,price,shop,ask,rg,PF,NW,MI,NT,wt,idle:idle(),nx:wave<waves&&idle()?plan(wave+1):null,seen,base,MD,fits,fc,lf:Q.length+E.length,sl:U.sl&&U.sl===U.sel,stat:s=>stat(s)};if(typeof HEXFX!=='undefined'&&HEXFX.on())HEXFX.draw(c,A,o);else flat(c,o)}
    });const seen=(()=>{try{return JSON.parse(localStorage.getItem('puzzlebox.hexseen'))||{}}catch(e){return{}}})();
    const stat=s=>{const T=TT[s.t],l=s.lv,r=Math.round(rg(s.t,l)),rw=HEXRN[HEXRT(T.rg)],f=v=>v<10?v.toFixed(1):String(Math.round(v)),cd=(T.cd*(1-.06*pk('rate'))*MD.rate/(1+s.bf)).toFixed(1);return s.t===7?`出手快 ${Math.round(drum(l)*100)}%・範圍 ${rw} ${r}`:s.t===9?`每波 ${Math.round(gold(l)*(PF[9]?1.6:1))} 金・範圍 ${rw} ${r}`:s.t===3?`減速 ${Math.round(slow(l)*100)}%・範圍 ${rw} ${r}`:s.t===8?`推 ${push(l)}・每 ${cd} 秒・範圍 ${rw} ${r}`:`傷害 ${f(base(l)*T.dm*(s.t===5?4:1))}・每 ${cd} 秒・射程 ${rw} ${r}`};
    /* ---------- 一格時間 ---------- */
    const drum=l=>.15+.07*l,gold=l=>Math.round(4*1.75**(l-1)),slow=l=>Math.min(.75,.32+.05*l),push=l=>40+12*l,pay=(x,y,g)=>{coins+=g;PX.txt(x,y-14,'+'+g,'#ffd166',14)};
    const idle=()=>!Q.length&&!E.length&&wave<waves&&!A.done,call=()=>{const g=Math.max(0,Math.ceil(wt));if(wave&&g){coins+=g;PX.txt(200,92,`提早開打 +${g}`,'#ffd166',15)}wt=0;beep(660,.08)};
    /* o：p 穿護盾、a 穿鐵甲、sn 一下打掉護盾、t 哪種塔打的 */
    function hurt(e,d,o){if(e.hp<=0)return;o=o||{};if(e.sh>0&&!o.p){e.sh-=o.sn?5:1;e.shT=0;const q=at(e);PX.txt(q[0],q[1]-26,'擋','#9be7ff',12);return}if(e.ar&&!o.a)d=Math.max(d*.3,d-e.ar);if(o.t>=0)ST.by[o.t]+=Math.min(d,e.hp);e.hp-=d}
    const make=(k,d,o)=>{const M=HEXM[k],h=Math.max(1,Math.round((M.b?(26+wave*13)*HEXB.boss:(2+wave*1.5+nE*.6)*HEXB.hp*(Math.random()<.12?1.8:1))*M.hp*HEXMAP[MI].k*(fc?gw():1)*MD.hp*(1+HEXB.nt*NT*Math.min(1,.2+wave/10))*(o&&o.k||1))),e={M,k,d:d||0,hp:h,mhp:h,sp:54*M.sp*MD.sp*(1+.02*NT)*(1+Math.max(0,wave-NW)*.015),boss:M.b,sh:M.sh?M.sh+(M.b?0:Math.floor(wave/6)):0,ar:M.arm?h*(M.b?.004:.05):0,gold:!M.b&&!(o&&o.k)&&Math.random()<.05,ct:Math.random()*2,ph:Math.random()*6,oy:M.b?0:(Math.random()-.5)*8,ox:M.b?0:(Math.random()-.5)*6};if(o&&o.k)e.sm=1;E.push(e);return e};
    function spawnWave(){snap();wave++;const L=plan(wave).slice();if(MD.bat)L.push([5,MD.bat]);if(NT>=3&&wave>5&&wave%3===0)L.push([4,1]);qt=0;Q=[];let t=.6;L.forEach(([k,c])=>{const M=HEXM[k],m=M.b?1:Math.round(c*(1+.04*NT)*(wave>NW?1+(wave-NW)*.03:1));for(let i=0;i<m;i++){Q.push([t,k]);t+=M.gap||.92}t+=.5;if(!seen[k]){seen[k]=1;try{localStorage.setItem('puzzlebox.hexseen',JSON.stringify(seen))}catch(e){}}});
      const b=L.find(q=>HEXM[q[0]].b);if(b)JOY.pop(HEXM[b[0]].n+'來了！','#ff6f61',HEXM[b[0]].tip);else PX.txt(200,G.H*.42,wave===NW+1?'無盡開始':`第 ${wave} 波`,'#ffe6a8',22)}
    /* 每守住一波就先記進大廳（最高波數、經驗），中途離開也不會白打；snap 是「接著打」用的存檔，記在每波開始之前 */
    const bank=w=>{if(!fc)return;const s=FREE.of('hexdef');s.best=Math.max(s.best|0,w);s.at=s.at||{};s.at[fc.cm]=Math.max(s.at[fc.cm]|0,w);const g=w-(fc.cr|0);if(g>0){fc.xp=(fc.xp|0)+g;s.xp=(s.xp|0)+g;fc.cr=w}FREE.sv()};
    const snap=f=>{if(!fc||fc.fin||A.done||lives<=0||!wave&&!S.some(s=>s.lv)||!idle()||ask&&f!==1)return;const s=FREE.of('hexdef');s.run={__v:Date.now(),nm:fc.nm,cm:fc.cm,mp:MI,nt:NT,dk,cr:fc.cr|0,xp:fc.xp|0,b0:fc.b0|0,wave,coins,price,lives,MD,PF,ST,WV,shop:shop.slice(),won,S:S.map(s=>s.lv?[s.lv,s.t,s.v,s.md]:0)};FREE.sv()};
    const dropRun=()=>{if(fc){const s=FREE.of('hexdef');s.run={__v:Date.now()};FREE.sv()}};
    function waveEnd(){asked=wave;bank(wave);S.forEach(s=>{if(s.lv&&s.t===9)pay(s.x,s.y-20,Math.round(gold(s.lv)*(PF[9]?1.6:1)))});if(MD.int){const g=Math.min(40,Math.floor(coins*MD.int));if(g)pay(200,120,g)}wt=wave<3?7:6;U.clr();
      if(wave>=waves)return;if(fc&&wave===NW){won=1;const s=FREE.of('hexdef');s.nt=Math.max(s.nt|0,NT+1);s.wins=(s.wins|0)+1;askWin();snap(1)}else if(wave%5===0)askRoad();else if(wave%2===1)askPerk();if(!ask)snap()}
    const finish=()=>{dropRun();const w=lives>0?wave:wave-1,top=ST.by.indexOf(Math.max(...ST.by)),all=ST.by.reduce((a,b)=>a+b,0)||1;if(fc){fc.sc=[w];fc.won=won;fc.boss=ST.boss;return A.end(ui,!!won,won?(lives>=8?3:lives>=4?2:1)+(wave>NW?1:0)>3?3:Math.max(1,(lives>=8?3:lives>=4?2:1)):0,`守住 ${w} 波・打倒 ${ST.kill} 隻・最能打的是${TT[top].n}（${Math.round(ST.by[top]/all*100)}%）`,won?'':'城門被攻破了')}};
    function sim(dt){
      if(wave>asked&&!Q.length&&!E.length&&wave<=waves){if(!fc&&wave>=waves)return A.end(ui,true,lvStars(lives,9,5),`剩 ${lives} 條命`);waveEnd();if(ask)return}
      if(idle()){if(wave||S.some(s=>s.lv))wt-=dt;if(wt<=0)spawnWave()}
      qt+=dt;while(Q.length&&Q[0][0]<=qt)make(Q.shift()[1]);
      for(const e of E.slice()){const M=e.M;e.ct+=dt;
        if(M.heal&&e.ct>=2){e.ct=0;E.forEach(o=>{if(o!==e&&o.hp>0&&Math.abs(o.d-e.d)<80)o.hp=Math.min(o.mhp,o.hp+o.mhp*.16)});const q=at(e);PX.ring(q[0],q[1],'#7dff8a',46)}
        if(M.ghost)e.fd=e.rv>0?0:(e.ct%4>2.4?1:0);if(e.rv>0)e.rv-=dt;
        if(M.summon&&(e.st=(e.st||0)+dt)>(M.b?5:4.5)){e.st=0;for(let i=0;i<2;i++)make(11,Math.max(0,e.d-14-i*14),{k:1});const q=at(e);PX.ring(q[0],q[1],'#c89aff',40)}
        if(M.reg&&(e.shT=(e.shT||0)+dt)>6&&e.sh<=0){e.sh=M.sh;e.shT=0;const q=at(e);PX.ring(q[0],q[1],'#9be7ff',60)}
        if(M.jam&&(e.st=(e.st||0)+dt)>(M.b?4.2:3.6)){const q=at(e),L=S.filter(s=>s.lv&&!(s.jam>0)&&hyp(s.x-q[0],s.y-q[1])<(M.b?190:110)).sort((a,b)=>hyp(a.x-q[0],a.y-q[1])-hyp(b.x-q[0],b.y-q[1])).slice(0,M.b?3:1);if(L.length){e.st=0;L.forEach(s=>{s.jam=M.b?2.8:2.4;shots.push({k:'jam',x1:q[0],y1:q[1],x2:s.x,y2:s.y,l:.35,m:.35})});beep(120,.12,'sawtooth',.03)}}
        if(e.pt>0){e.pt-=dt;const d=e.pd*dt;ST.by[5]+=Math.min(d,Math.max(0,e.hp));e.hp-=d}if(e.bt>0){e.bt-=dt;ST.by[1]+=e.bd*dt;e.hp-=e.bd*dt}
        if(e.fz>0){e.fz-=dt;continue}if(e.slow>0)e.slow-=dt;
        if(e.bk>0){const m=Math.min(e.bk,260*dt);e.bk-=m;e.d=Math.max(0,e.d-m)}else e.d+=e.sp*(M.rage&&e.hp<e.mhp*.5?(M.b?1.7:2):1)*(e.slow>0?1-(e.boss?e.sk*.5:e.sk):1)*dt;
        if(e.d>=PL&&e.hp>0){e.out=1;if(M.thief){const g=Math.min(coins,20+wave*3);coins-=g;PX.txt(G.gate[0]+30,G.gate[1]-40,`被偷 ${g} 金幣！`,'#ffb0a0',16)}else lives-=e.boss?wave>=NW?99:5:1;beep(140,.15,'sine',.06);shots.push({k:'leak',x2:G.gate[0],y2:G.gate[1],l:.4,m:.4})}}
      for(const s of S){s.bf=0;if(s.jam>0)s.jam-=dt;if(!s.lv||TT[s.t].sup)continue;for(const q of S)if(q.lv&&q.t===7&&!(q.jam>0)&&hyp(q.x-s.x,q.y-s.y)<rg(7,q.lv))s.bf=Math.max(s.bf,drum(q.lv))}
      for(const s of S){if(!s.lv||TT[s.t].sup||s.jam>0)continue;s.cd-=dt*(1+s.bf);if(s.cd>0)continue;fire(s)}
      for(const e of E.slice()){if(e.hp>0||e.out||e.dd)continue;e.dd=1;ST.kill++;if(e.boss)ST.boss++;const M=e.M,[x,y]=at(e);let b=0;for(const q of S)if(q.lv&&q.t===9&&!(q.jam>0)&&hyp(q.x-x,q.y-y)<rg(9,q.lv))b=Math.max(b,(.2+.1*q.lv)*(PF[9]?1.6:1));pay(x,y,Math.max(1,Math.round((M.b?14+wave*2:(1.4+wave*.22)*Math.min(2,Math.max(.35,M.hp)))*(M.thief?5:1)*(e.sm?.4:1)*(e.gold?4:1)*(1+.15*pk('bounty'))*MD.gold*HEXB.gold*(1+b))));if(e.gold)PX.ring(x,y,'#ffd166',40);PX.burst(x,y,'#ff9f80',e.boss?26:8,120,2.5);
        if(PF[5]&&e.pt>0)for(const o of E)if(o!==e&&o.hp>0&&!o.M.fly){const q=at(o);if(hyp(q[0]-x,q[1]-y)<60){o.pd=Math.max(o.pt>0?o.pd:0,e.pd);o.pt=3}}
        if(M.sp2&&!e.sm)for(let q=0;q<2;q++)make(3,Math.max(0,e.d-q*18),{k:.4});if(M.split4)for(let q=0;q<4;q++)make(3,Math.max(0,e.d-q*22),{k:1.3})}
      shots=shots.filter(s=>(s.l-=dt)>0);E=E.filter(e=>e.hp>0&&!e.out);
      if(lives<=0){lives=0;if(fc)return finish();A.end(ui,false,0,`撐到第 ${wave} / ${waves} 波`,'防線被突破')}}
    function fire(s){const t=s.t,T=TT[t],r=rg(t,s.lv),L=[];for(const e of E){if(e.hp<=0||e.fd&&t!==3||T.gnd&&e.M.fly)continue;const p=at(e),d=hyp(p[0]-s.x,p[1]-s.y);if(d<r)L.push([e,p,d])}if(!L.length)return;
      /* 0 打最前面 1 打血最多 2 打最近 */const f=s.md===1?q=>q[0].hp:s.md===2?q=>-q[2]:q=>q[0].d;let b=L[0];for(const q of L)if(t===5&&(q[0].pt>.6)!==(b[0].pt>.6)?b[0].pt>.6:f(q)>f(b))b=q;
      let D=base(s.lv)*T.dm;const [e,p]=b,x=p[0],y=p[1],ex=(k,o)=>shots.push(Object.assign({k,x1:s.x,y1:s.y,x2:x,y2:y,lv:s.lv,s},o));s.cd=T.cd*(1-.06*pk('rate'))*MD.rate;s.fa=A.t;if(T.aim)s.ang=Math.atan2(y-s.y+8,x-s.x);
      const P7=PF[7]&&s.bf>0?1.25:1;D*=P7;
      if(t===0){hurt(e,D,{t});ex(0,{l:.09,m:.09});if(PF[0]&&L.length>1){const w=L.filter(q=>q!==b).sort((a,c)=>f(c)-f(a))[0];hurt(w[0],D*.8,{t});ex(0,{l:.09,m:.09,x2:w[1][0],y2:w[1][1]})}}
      else if(t===1){const R=42*MD.aoe;hurt(e,D,{t});for(const o of E)if(o!==e&&o.hp>0&&!o.M.fly){const q=at(o);if(hyp(q[0]-x,q[1]-y)<R){hurt(o,D*.7,{t});if(PF[1]){o.bd=D*.35;o.bt=2.5}}}ex(1,{l:.3,m:.3,r:R})}
      else if(t===2){const a=Math.atan2(y-s.y,x-s.x),z=r+60,ca=Math.cos(a),sa=Math.sin(a);if(PF[2])D*=1.5;hurt(e,D,{t,a:1});for(const o of E)if(o!==e&&o.hp>0){const q=at(o),vx=q[0]-s.x,vy=q[1]-s.y,al=vx*ca+vy*sa;if(al>0&&al<z&&Math.abs(-vx*sa+vy*ca)<(PF[2]?26:17))hurt(o,D*.9,{t,a:1})}ex(2,{l:.22,m:.22,x2:s.x+ca*z,y2:s.y+sa*z})}
      else if(t===3){for(const [o] of L){hurt(o,D,{p:1,a:1,t});o.rv=1.4;if(o.M.icy)continue;o.sk=Math.max(o.slow>0?o.sk:0,slow(s.lv));o.slow=1.3;if(PF[3]&&!o.boss&&Math.random()<.16)o.fz=.9}ex(3,{l:.45,m:.45,r})}
      else if(t===4){const P=[[s.x,s.y-26],p],H=new Set([e]);let q=p,d=D;hurt(e,d,{t});for(let k=0;k<2+Math.ceil(s.lv/2)+(PF[4]?3:0);k++){let n=null,nd=72*MD.aoe,np;for(const o of E){if(H.has(o)||o.hp<=0)continue;const w=at(o),z=hyp(w[0]-q[0],w[1]-q[1]);if(z<nd){nd=z;n=o;np=w}}if(!n)break;d*=.82;hurt(n,d,{t});H.add(n);P.push(np);q=np}ex(4,{l:.2,m:.2,P})}
      else if(t===5){const R=30*MD.aoe;for(const o of E)if(o.hp>0&&!o.M.fly){const q=at(o);if(hyp(q[0]-x,q[1]-y)<R){o.pd=Math.max(o.pt>0?o.pd:0,D);o.pt=4}}ex(5,{l:.9,m:.9,r:R})}
      else if(t===6){s.sn=(s.sn|0)+1;hurt(e,D*(e.boss?2:1)*(PF[6]&&s.sn%3===0?3:1),{sn:1,a:1,t});ex(6,{l:.22,m:.22})}
      else if(t===8){for(const [o] of L){hurt(o,D,{p:1,t});if(o.M.icy)continue;o.bk=Math.max(o.bk||0,push(s.lv)*(o.boss?.2:o.M.fly?1.5:1));if(PF[8]){o.sk=Math.max(o.slow>0?o.sk:0,.45);o.slow=1.6}}ex(8,{l:.6,m:.6,r})}}
    /* ---------- 沒有立體繪圖的裝置用的簡單畫面 ---------- */
    function flat(c,o){c.fillStyle='#3f7a3a';c.fillRect(0,0,400,G.H);c.lineJoin='round';[[46,'#5a4a3a'],[38,'#b88c5e']].forEach(([w,k])=>{G.path(c);c.lineWidth=w;c.strokeStyle=k;c.stroke()});
      const hx=(x,y,R,f)=>{c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+R*Math.cos(i*1.0472),y+R*.8*Math.sin(i*1.0472));c.closePath();c.fillStyle=f;c.fill()},tw=(x,y,t,lv)=>{hx(x,y,27,shade(TT[t].c,-.4));hx(x,y-4,21,TT[t].c);D.tx(c,TT[t].n[0],x,y-5,15,'#fff');D.tx(c,'★'.repeat(lv),x,y+15,8,'#ffd166')},ring=(s,t,lv)=>{c.beginPath();c.arc(s.x,s.y,rg(t,lv),0,7);c.fillStyle=TT[t].c+'30';c.fill();c.strokeStyle=TT[t].c;c.lineWidth=2;c.stroke()};
      S.forEach(s=>{hx(s.x,s.y,27,'#7a8494');if(s.lv&&!(U.drag===s&&U.mv))tw(s.x,s.y,s.t,s.lv)});E.forEach(e=>{const [x,y]=at(e);D.ci(c,x,y-6,e.boss?22:12,e.gold?'#ffd166':e.slow>0?'#8ad8ff':'#ff6f61');D.tx(c,Math.ceil(e.hp),x,y-26,11,'#fff')});
      shots.forEach(s=>{if(s.x1!==undefined)D.ln(c,s.x1,s.y1-6,s.x2,s.y2,2,'#fff3b0')});if(O.rg)S.forEach(s=>s.lv&&ring(s,s.t,s.lv));if(U.sel)ring(U.sel,U.sel.t,U.sel.lv);
      const g=U.buy>=0?[shop[U.buy],1]:U.drag&&U.mv?[U.drag.t,U.drag.lv]:null;if(g){if(U.hov)ring(U.hov,...g);if(A.ptr.down)tw(A.ptr.x,A.ptr.y-24,...g)}
      D.tx(c,`生命 ${lives}　金幣 ${coins}　第 ${wave} 波`,12,23,14,'#fff','left');D.btn(c,...R.eye(),'射程','#2a3558','#fff');D.btn(c,...R.spd(),'×'+O.sp,'#2a3558','#fff');
      if(idle())D.btn(c,...R.next(),`下一波：${plan(wave+1).map(q=>HEXM[q[0]].n).join('、')}`,'#2a3558','#fff');
      if(U.sel){D.rr(c,8,G.shop+4,384,72,12,'#141b33');D.tx(c,`${TT[U.sel.t].n} ${U.sel.lv} 級`,20,G.shop+26,15,'#fff','left');D.tx(c,stat(U.sel),20,G.shop+50,11,'#ccd','left');D.btn(c,...R.md(),['最前','最厚','最近'][U.sel.md],'#2a3558','#fff');D.btn(c,...R.sell(),U.sl===U.sel?'確定拆':'拆掉','#5a2a3a','#fff')}
      else shop.forEach((t,i)=>D.btn(c,...R.card(i),`${TT[t].n} ${price}`,coins>=price?TT[t].c:'#2a3558','#fff'));
      if(ask){c.fillStyle='#000b';c.fillRect(0,0,400,G.H);D.tx(c,ask.t,200,G.H/2-180,19,'#ffe6a8');ask.L.forEach((q,i)=>{const r=R.sk(i);D.rr(c,...r,14,'#3a2a70');D.tx(c,q[0],200,r[1]+34,18,'#fff');D.tx(c,q[1],200,r[1]+62,13,'#ddd')})}}
    lay(A.H);const rs=fc&&fc.rs;if(rs){wave=asked=rs.wave;coins=rs.coins;price=rs.price;lives=rs.lives;won=rs.won;Object.assign(MD,rs.MD);Object.assign(PF,rs.PF);Object.assign(ST,rs.ST);WV.length=0;WV.push(...rs.WV);rs.shop.forEach((t,i)=>shop[i]=t);rs.S.forEach((q,i)=>{if(q)Object.assign(S[i],{lv:q[0],t:q[1],v:q[2],md:q[3]})});fc.cr=rs.cr;fc.xp=rs.xp;fc.b0=rs.b0|0;fc.rs=null;wt=9}
    /* 切走 App、關網頁：兩波之間離開就記現在的樣子，打到一半離開就回到這波開打前 */const bye=()=>{U.clr();snap()};if(fc&&!rs){fc.cr=fc.xp=0;fc.b0=FREE.of('hexdef').best|0};document.addEventListener('visibilitychange',bye);addEventListener('pagehide',bye);
    if(!rs)for(let q=0;q<pk('start');q++){const t=dk.find(t=>!TT[t].sup&&t!==3)|0,s=auto(t);if(s)Object.assign(s,{lv:1,t,v:0})}
    return{destroy(){bye();document.removeEventListener('visibilitychange',bye);removeEventListener('pagehide',bye);A.stop()},_t:()=>({S,get E(){return E},make,U,O,G,shop,R,A,sim,put,drop,rg,cover,auto,get c(){return coins},set c(v){coins=v},get p(){return price},get w(){return wave},get lv(){return lives},get ask(){return ask},choose,call,idle,PF,MD,ST,get won(){return won},stat}),
      gift(){if(A.done)return'';const t=pick(Math.random,dk.filter(t=>!TT[t].sup&&t!==3)),s=auto(t);if(s)Object.assign(s,{lv:2,t,v:price,md:t===6?1:0,cd:0,pt:A.t});coins+=20;return s?`空投一座 2 級${TT[t].n}，再送 20 金幣`:'送你 20 金幣'}};
  }};
/* 難度旋鈕：怪物血量、每波成長、首領、金幣 */
const HEXB={hp:.585,g1:1.075,g2:1.012,g3:1.09,boss:.82,gold:1.75,nt:.12};
