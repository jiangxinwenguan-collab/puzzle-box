/* ===== 領主遠征：八個國家、兵種、國策、年號 =====
   lord.start() 拿到 fc.w={r:[規則],tr:[兵種],po:[國策],k:國王名字} 時，用 LWAR.make(w,ctx) 取得每個國家自己的打法。
   ctx 是一包 getter／setter（ax、cnt、d、A、lv、R、hurt），這裡不直接碰畫面以外的存檔。 */
const LWAR=(()=>{
  /* 名字、從第幾座城開始、規則、說明、國王、打下國都得到的兵種 */
  const NA=[['家鄉平原',0,[],'走進划算的門，攻下城堡','橡木大公',null,'#5a8a3a'],
    ['河谷國',12,['river'],'整條路變成河：門會左右漂，水流會把隊伍推走','老船王','sail','#2a7aa8'],
    ['夜雀國',28,['night'],'摸黑行軍：門靠近才看得到，巡邏隊可以繞過去不打','夜雀女公','scout','#3a3a78'],
    ['石盾國',48,['oil'],'城牆厚、會倒熱油：攻城時看紅圈左右閃','石盾老將','shield','#7a7068'],
    ['草原汗國',72,['cav'],'騎兵一排排衝過來，找空出來的那條路鑽過去','草原可汗','horse','#a8863a'],
    ['機關城邦',100,['flip'],'門上的數字會左右互換，看準時間再進去','齒輪城主','sap','#8a5a3a'],
    ['三河同盟',130,['ally','river'],'路上可以和盟軍結盟，選哪一支會改變後面的打法','三河盟主','medic','#2a8a7a'],
    ['雲上國',160,['storm'],'大風推人、落雷打地，看到光圈就離開','雲上天師','bow','#6a8ad8']];
  const TR={foot:['步兵','最普通，沒有缺點','⚑'],sail:['水兵','水流和大風幾乎推不動'],scout:['斥候','遠遠就看得到門，巡邏隊比較難發現你'],shield:['盾兵','陷阱、熱油、落雷的損失減半'],horse:['騎兵','打路上的敵軍少損失三成，攻城多花一成'],sap:['工兵','攻城前先挖掉兩成守軍'],medic:['醫護兵','每打完一隊敵軍，救回三成傷兵'],bow:['弓隊','一路走一路射，前面的敵軍會慢慢變少']};
  const PO={start:['屯田','出發多 8 個人'],gate:['名將','加號的門多給一成五'],horn:['雙號角','援軍號角可以吹兩次'],trap:['探路','每一仗前兩個陷阱不會受傷'],tax:['商路','勝仗的稅收加倍'],keep:['鐵誓','輸一場不會斷連勝，每 5 場可以用一次'],coin:['撿寶','路上的金幣變三倍'],giant:['屠龍','巨人和國王少三成兵力'],vet:['老兵','上一仗剩下的人，一成跟來（最多 40 人）'],merc:['傭兵','到城門前，隊伍再多一成二'],last:['背水','剩不到 15 人時，戰力變兩倍']};
  const RN={river:'急流',night:'夜行',oil:'熱油',cav:'騎兵衝鋒',flip:'換位門',ally:'結盟',storm:'風雷'};
  const AL=[['弩車','接下來兩隊敵軍先少四成'],['修士','之後的損失救回三成'],['戰象','攻城時守軍少三成']];
  const LANE=[112,200,288];
  function make(w,q){const has=k=>w.r.includes(k),tr=k=>w.tr.includes(k),po=k=>w.po.includes(k),S=q.lv.S,R=rng(q.n*733+w.r.length*91+(w.sd|0)),t=()=>q.A.t;
    /* ---- 路上多放的東西 ---- */
    const add=[];
    if(has('cav')){for(let i=S.length-1;i>=0;i--)if(S[i].t==='saw'||S[i].t==='log')S[i]={t:'cav',y:S[i].y,fr:Math.floor(R()*3)};S.forEach((s,i)=>{if(s.t==='gate'&&i>1&&R()<.5)add.push({t:'cav',y:s.y+130,fr:Math.floor(R()*3)})})}
    if(has('river'))S.forEach((s,i)=>{if(i&&R()<.6)add.push({t:'flow',y:s.y-120,dir:R()<.5?-1:1})});
    if(has('ally')){const g=S.filter(s=>s.t==='gate');[1,Math.floor(g.length/2)+1].forEach((k,j)=>{if(!g[k])return;const a=(j+Math.floor(R()*3))%3;add.push({t:'gate',al:1,y:g[k].y+125,o:[['盟',AL[a][0]],['盟',AL[(a+1)%3][0]]]})})}
    S.push(...add);S.sort((a,b)=>a.y-b.y);
    if(has('night'))S.forEach(s=>{if(s.t==='foe'){s.pt=1;s.ph=R()*6}});
    let ally={},zs=[],zt=1.2,gust=0,gN=3.5,trapN=po('trap')?2:0,lost=0;
    /* 受傷：盾兵減半、探路擋掉、修士救回 */
    const hurt=(f,x,why)=>{if(trapN>0){trapN--;PX.txt(q.ax,430,'探路避開了','#a8ffb0',17);return 0}if(tr('shield'))f*=.5;if(ally.修士)f*=.7;return q.hurt(f,x,why)};
    const zone=(dt,gap,n,r)=>{zt-=dt;if(zt<=0){zt=gap;const L=LANE.slice().sort(()=>R()-.5);/* 一定有一圈落在玩家附近，也一定留一條路 */const near=LANE.reduce((a,b)=>Math.abs(b-q.ax)<Math.abs(a-q.ax)?b:a);zs.push({x:near,t:.95,r});for(const x of L)if(x!==near&&zs.filter(z=>z.t>.9).length<n)zs.push({x,t:.95,r})}
      for(const z of zs){const o=z.t;z.t-=dt;if(o>0&&z.t<=0){const hit=Math.abs(q.ax-z.x)<r-4;PX.burst(z.x,q.zy,z.k||'#ff8a3a',16,190,3);beep(140,.14,'sawtooth',.05);if(hit)hurt(.11,z.x,'被打中')}}zs=zs.filter(z=>z.t>-.35)};
    return{has,tr,po,zs:()=>zs,ally:()=>ally,
      side:s=>q.ax<200+(s.dx||0)?0:1,
      /* 起跑：兵力加成 */
      begin(c){if(po('start'))c+=8;if(po('vet')&&w.vet)c+=Math.min(40,Math.floor(w.vet*.1));return c},
      pow(p){return po('last')&&q.cnt<15?p*2:p},
      gate(s,c,o){if(s.al){const a=AL.find(a=>a[0]===o[1]);ally[o[1]]=2;JOY.pop(`和${o[1]}結盟`,'#8affd0',a[1]);return c}if(po('gate')&&o[0]==='+')c+=Math.round(o[1]*.15);return c},
      /* 遇到敵軍：回傳 false＝繞過去了 */
      foe(s){if(s.pt){const px=200+Math.sin(t()*1.1+s.ph)*92;if(Math.abs(px-q.ax)>(tr('scout')?46:68)){PX.txt(q.ax,420,'溜過去了！','#b8c8ff',20);beep(980,.08);s.n=0;return false}JOY.pop('被發現了！','#ff8a7a')}let m=1;if(tr('horse'))m*=.7;if(ally.弩車>0){ally.弩車--;m*=.6;PX.txt(q.ax,410,'弩車齊射！','#8affd0',20)}s.n*=m;s.e=s.n;lost=q.cnt;return true},
      won(){if(tr('medic')&&lost>q.cnt){const b=Math.round((lost-q.cnt)*.3);if(b>0){q.cnt+=b;PX.txt(q.ax,400,`救回 ${b} 人`,'#a8ffb0',19)}}},
      siege(G){if(tr('sap')){G*=.8;PX.txt(200,250,'工兵挖倒城牆','#ffcf8a',19)}if(ally.戰象){G*=.7;PX.txt(200,280,'戰象撞門！','#8affd0',20)}if(tr('horse'))G*=1.1;if(po('merc')){const b=Math.round(q.cnt*.12);q.cnt+=b;PX.txt(q.ax,390,`傭兵 +${b}`,'#ffe27a',20)}zt=.7;return G},
      slow(f){return f.giant&&w.k?7:f.siege&&has('oil')?5.5:1},
      giant:g=>g*(w.k?1.5:1)*(po('giant')?.7:1),
      run(dt){const calm=tr('sail')?.22:1;q.zy=500;
        for(const s of S){if(s.t==='gate'){if(has('river')&&!s.done)s.dx=Math.sin(t()*.9+s.y*.01)*42;if(has('flip')&&!s.al&&!s.done&&s.y-q.d<520){s.fl=(s.fl===undefined?1.5:s.fl)-dt;if(s.fl<=0){s.fl=1.5;s.o.reverse();beep(600,.04,'square',.03)}}if(has('night'))s.hide=!s.done&&s.y-q.d>(tr('scout')?330:190)}
          else if(s.t==='flow'){const u=Math.abs(q.d-s.y);if(u<80)q.ax=clamp(q.ax+s.dir*135*calm*dt,78,322)}
          else if(s.t==='foe'&&s.pt&&!s.done)s.px=Math.sin(t()*1.1+s.ph)*92;
          else if(s.t==='cav'&&!s.hit&&q.d>=s.y-10){s.hit=1;const k=LANE.findIndex((x,i)=>i!==s.fr&&Math.abs(x-q.ax)<46);if(k>=0)hurt(.2,LANE[k],'被騎兵衝散了');else PX.txt(q.ax,430,'閃過！','#a8ffb0',17)}}
        if(tr('bow')){const s=S.find(s=>s.t==='foe'&&!s.done&&s.y-q.d<430&&s.n>1);if(s){s.n-=s.n*.16*dt;s.e=s.n;if(Math.random()<dt*7)PX.burst(200+(s.px||0)+(Math.random()-.5)*60,Math.max(60,500-(s.y-q.d)),'#ffe27a',2,60,2)}}
        if(has('storm')){if(gust){gN-=dt;q.ax=clamp(q.ax+gust*95*calm*dt,78,322);if(gN<=0){gust=0;gN=3.2}}else if((gN-=dt)<=0){gust=Math.random()<.5?-1:1;gN=2.2;PX.txt(200,330,gust<0?'大風往左吹':'大風往右吹','#d8ecff',18)}if(q.d<q.lv.L-260){zone(dt,2.9,1,50);zs.forEach(z=>z.k='#d8ecff')}}
        else if(zs.length)zone(0,9,0,54)},
      fight(dt,f){q.zy=500;if(f.siege&&(has('oil')||f.giant&&w.k)&&f.n>0)zone(dt,f.giant?1.15:1.35,f.giant?2:1,52);else if(zs.length)zs=zs.filter(z=>(z.t-=dt)>-.3)},
      /* ---- 畫：door 前後景 ---- */
      under(c,sy){for(const s of S){const y=sy(s.y);if(s.t==='flow'){if(y<-120||y>740)continue;c.save();c.beginPath();c.rect(62,y-80,276,160);c.clip();c.fillStyle='rgba(40,150,230,.34)';c.fillRect(62,y-80,276,160);c.strokeStyle='rgba(220,248,255,.85)';c.lineWidth=3;for(let k=0;k<5;k++)for(let j=0;j<4;j++){const x=62+((j*80+k*37+t()*150*s.dir)%320+320)%320-20,yy=y-64+k*32;c.beginPath();c.moveTo(x-8*s.dir,yy-7);c.lineTo(x+6*s.dir,yy);c.lineTo(x-8*s.dir,yy+7);c.stroke()}c.restore()}
          else if(s.t==='cav'&&!s.hit){const g=s.y-q.d;if(g>560||g<-20)continue;LANE.forEach((x,i)=>{if(i===s.fr)return;const a=.20+.14*Math.sin(t()*12);c.fillStyle=`rgba(255,60,40,${a})`;c.fillRect(x-42,80,84,430);const yy=500-g*1.35;for(let k=0;k<4;k++){const X=x-21+(k%2)*42,Y=yy-(k>>1)*30;if(Y>20)LWAR.horse(c,X,Y,t()*13+k)}});SP.glow(c,LANE[s.fr],500,44,'#8affb0',.3)}}
        for(const z of zs){const a=clamp(z.t/.95,0,1),y=q.zy||500;if(z.t>0){c.fillStyle=`rgba(255,70,40,${.16+.3*(1-a)})`;c.beginPath();c.ellipse(z.x,y,z.r,z.r*.62,0,0,7);c.fill();c.lineWidth=3;c.strokeStyle=z.k||'#ffb04a';c.beginPath();c.ellipse(z.x,y,z.r*a+6,(z.r*a+6)*.62,0,0,7);c.stroke()}else{c.save();c.globalAlpha=1+z.t/.35;if(z.k){c.strokeStyle='#f4fbff';c.lineWidth=5;c.beginPath();c.moveTo(z.x+30,0);let x=z.x;for(let k=1;k<7;k++){x=z.x+(k<6?(k%2?-18:16):0);c.lineTo(x,y*k/6)}c.stroke()}else{c.fillStyle='#c8701a';c.fillRect(z.x-22,y-190,44,180);c.fillStyle='#ffb04a';c.fillRect(z.x-12,y-190,20,180)}c.restore()}}},
      over(c,AH){if(has('night')){const x=q.ax,g=c.createRadialGradient(x,470,60,x,430,tr('scout')?400:285);g.addColorStop(0,'rgba(6,8,34,0)');g.addColorStop(.55,'rgba(6,8,34,.45)');g.addColorStop(1,'rgba(6,8,34,.90)');c.fillStyle=g;c.fillRect(0,-AH,400,640+AH*2)}
        if(has('storm')&&gust){c.strokeStyle='rgba(230,245,255,.5)';c.lineWidth=2;for(let k=0;k<12;k++){const x=((k*71+t()*420*gust)%460+460)%460-30,y=(k*53)%560+40;c.beginPath();c.moveTo(x,y);c.lineTo(x-46*gust,y+4);c.stroke()}}
        const tx=w.r.map(k=>RN[k]).concat(w.tr.filter(k=>k!=='foot').map(k=>TR[k][0]),Object.keys(ally).filter(k=>ally[k]>0));if(tx.length){const s=tx.join('・'),W=Math.min(376,s.length*13+24);D.rr(c,12,52-Math.max(0,AH),W,22,8,'#0a1222b8');D.tx(c,s,12+W/2,63.5-Math.max(0,AH),12.5,'#dff0ff')}}}}
  return{NA,TR,PO,RN,AL,make,LANE,PWR:.85,FIT:{river:.5,night:.62,oil:.4,cav:.5,flip:.55,ally:.55,storm:.30},fit(w){return Math.min(...w.r.map(k=>this.FIT[k]))*(w.r.length>1?.8:1)*(w.k?.72:1)}}})();
/* 衝鋒的騎兵：一匹馬加一個人，簡單的側面剪影有光影 */
LWAR.horse=(c,x,y,ph)=>{const b=Math.sin(ph)*3;c.save();c.translate(x,y+b);c.fillStyle='#0005';c.beginPath();c.ellipse(0,18-b,16,5,0,0,7);c.fill();c.lineWidth=1.6;c.strokeStyle='#1c1210';const e=(a,d,w,h,f,r)=>{c.fillStyle=f;c.beginPath();c.ellipse(a,d,w,h,r||0,0,7);c.fill();c.stroke()};[-6,6].forEach((q,i)=>{c.fillStyle='#4a2a18';c.fillRect(q-2.5,8+Math.sin(ph+i*3)*4,5,10)});e(0,2,10,13,'#8a5230');e(0,13,6.5,8,'#a8683e');e(0,19,4.2,4,'#c89068');c.fillStyle='#2a160c';c.fillRect(-1.6,-4,3.2,14);e(0,-8,7.5,8,'#c02a2e');e(0,-17,5.5,5.5,'#e8b890');c.fillStyle='#7a1a1e';c.beginPath();c.arc(0,-19,6,Math.PI,0);c.fill();c.stroke();c.strokeStyle='#d8dce8';c.lineWidth=2.4;c.beginPath();c.moveTo(9,-14);c.lineTo(9,24);c.stroke();c.restore()};
